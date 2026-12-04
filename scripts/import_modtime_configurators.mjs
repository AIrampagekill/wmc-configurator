#!/usr/bin/env node
/**
 * Import the currently published Mod Time visual configurator library.
 * Run from any directory: node scripts/import_modtime_configurators.mjs
 * Component assets stay separate from the WMC catalogue and its photo whitelist.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LIBRARY_URL = "https://www.modtimecreations.com/cdn/shop/t/26/assets/modtime-configurator-library.js?v=46100622847671427291794320699";
const PAGE_URL = "https://www.modtimecreations.com/pages/custom-luxury-watches?view=graphikai-configurator";
const EXPECTED_IDS = [
  "aqua-configurator-nh35",
  "cubiko-configurator-nh35",
  "dateiko-configurator-8285",
  "gmt-mariner-configurator-nh34-35",
  "justiko-configurator-nh35",
  "ladyjust-configurator-nh05",
  "nautiko-configurator-nh35",
  "royal-chrono-configurator-vk63",
  "royal-configurator-nh35",
  "santeiko-configurator-nh35",
  "seitona-configurator-vk63",
  "skydiko-configurator-nh35",
  "speed-configurator-vk63",
  "master-configurator-nh35",
  "mariner-ym-configurator-nh35",
  "skx-diver-42mm",
];
const CONCURRENCY = 12;
const USER_AGENT = "Mozilla/5.0 (compatible; WMCConfiguratorImporter/1.0)";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function normalizedPartName(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/configurator/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function partFamily(part) {
  const name = normalizedPartName(part.name);
  if (/\bcase\b/.test(name)) return "case";
  if (/\bbracelet\b|\bbracelets\b|\bstrap\b|\bband\b/.test(name)) return "bracelet";
  if (/\bbezel\b/.test(name)) return "bezel";
  return null;
}

function answersShownBySource(part) {
  const answers = Array.isArray(part.answers) ? part.answers : [];
  const hideEmptyStrapImages = normalizedPartName(part.name) === "strap" && answers.some((answer) => answer.image);
  return hideEmptyStrapImages ? answers.filter((answer) => answer.image) : answers;
}

function sourceImageUrl(image, modelId, partId, answerId) {
  if (!image) return null;
  assert(["asset", "url"].includes(image.type) && typeof image.value === "string", `Unexpected image descriptor in ${modelId}/${partId}/${answerId}`);
  const url = new URL(image.value, LIBRARY_URL);
  assert(url.protocol === "https:" && url.hostname === "www.modtimecreations.com", `Unapproved source image host: ${url.href}`);
  return url.href;
}

function extensionFor(url) {
  const extension = path.extname(new URL(url).pathname).toLowerCase();
  assert([".png", ".webp", ".jpg", ".jpeg", ".gif"].includes(extension), `Unsupported source image extension: ${extension || "(none)"}`);
  return extension;
}

function validImageSignature(bytes) {
  return (
    (bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") ||
    bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ||
    (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) ||
    bytes.subarray(0, 6).toString("ascii").startsWith("GIF8")
  );
}

async function fetchBytes(url) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(60000),
      });
      assert(response.ok, `HTTP ${response.status} for ${url}`);
      return {
        bytes: Buffer.from(await response.arrayBuffer()),
        contentType: response.headers.get("content-type") ?? "",
      };
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
  throw lastError;
}

async function mapLimit(items, limit, callback) {
  const results = new Array(items.length);
  let nextIndex = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const index = nextIndex;
      nextIndex += 1;
      if (index >= items.length) return;
      results[index] = await callback(items[index], index);
    }
  });
  await Promise.all(workers);
  return results;
}

async function loadLibrary() {
  const { bytes } = await fetchBytes(LIBRARY_URL);
  const code = bytes.toString("utf8");
  assert(code.startsWith("window.ModtimeVisualLibrary="), "Official asset no longer has the expected library assignment");
  const context = { window: {} };
  vm.runInNewContext(code, context, { timeout: 5000, filename: "modtime-configurator-library.js" });
  const models = context.window.ModtimeVisualLibrary?.models;
  assert(Array.isArray(models), "Official source does not expose ModtimeVisualLibrary.models");
  const ids = models.map((model) => model.id);
  assert(models.length === EXPECTED_IDS.length, `Expected 16 models; source returned ${models.length}`);
  assert(EXPECTED_IDS.every((id, index) => ids[index] === id), "Official model IDs/order changed; review before importing");

  for (const model of models) {
    assert(typeof model.title === "string" && Array.isArray(model.parts), `Malformed model ${model.id}`);
    assert(model.layerAssetsApproved === true, `Source has not approved component images for ${model.id}`);
    assert(Array.isArray(model.excludedPartIds ?? []), `Malformed excludedPartIds in ${model.id}`);
    assert(Array.isArray(model.variants) && model.variants.length === 0, `Source variant matrix changed for ${model.id}; inspect before importing`);
    assert(!Array.isArray(model.logicRules) || model.logicRules.length === 0, `Source rules changed for ${model.id}; update importer before importing`);
    const partIds = new Set(model.parts.map((part) => part.id));
    assert(partIds.size === model.parts.length, `Duplicate part ID in ${model.id}`);
    for (const excludedId of model.excludedPartIds ?? []) assert(partIds.has(excludedId), `Unknown excluded part ${excludedId} in ${model.id}`);
    const answerIds = new Set();
    for (const part of model.parts) {
      assert(typeof part.id === "string" && typeof part.name === "string" && Number.isFinite(Number(part.position)), `Malformed part in ${model.id}`);
      assert(Array.isArray(part.answers) && part.answers.length > 0, `Empty answer group ${model.id}/${part.id}`);
      for (const answer of part.answers) {
        assert(typeof answer.id === "string" && typeof answer.name === "string", `Malformed answer in ${model.id}/${part.id}`);
        assert(!answerIds.has(answer.id), `Duplicate answer ID ${answer.id} in ${model.id}`);
        answerIds.add(answer.id);
      }
    }
  }
  return models;
}

async function main() {
  const sourceModels = await loadLibrary();
  const assetRecords = [];
  const imagePathByKey = new Map();
  const activePartCount = sourceModels.reduce((sum, model) => sum + model.parts.filter((part) => !(model.excludedPartIds ?? []).includes(part.id)).length, 0);
  const visibleAnswerCount = sourceModels.reduce((sum, model) => sum + model.parts
    .filter((part) => !(model.excludedPartIds ?? []).includes(part.id))
    .reduce((partSum, part) => partSum + answersShownBySource(part).length, 0), 0);

  for (const model of sourceModels) {
    const excluded = new Set(model.excludedPartIds ?? []);
    for (const part of model.parts) {
      if (excluded.has(part.id)) continue;
      for (const answer of answersShownBySource(part)) {
        const url = sourceImageUrl(answer.image, model.id, part.id, answer.id);
        if (!url) continue;
        const extension = extensionFor(url);
        const relativePath = `/assets/modtime-configurators/${model.id}/${part.id}/${answer.id}${extension}`;
        const key = `${model.id}/${part.id}/${answer.id}`;
        imagePathByKey.set(key, relativePath);
        assetRecords.push({ key, url, relativePath });
      }
    }
  }

  const recordsByUrl = new Map();
  for (const record of assetRecords) {
    recordsByUrl.set(record.url, [...(recordsByUrl.get(record.url) ?? []), record]);
  }
  const assets = [...recordsByUrl.entries()].map(([url, records]) => ({ url, records }));
  let totalBytes = 0;
  const failures = [];
  await mapLimit(assets, CONCURRENCY, async ({ url, records }, index) => {
    try {
      const existingTargets = records.map((record) => path.join(ROOT, "client/public", record.relativePath.slice(1)));
      if (existingTargets.every(existsSync)) return;
      const { bytes, contentType } = await fetchBytes(url);
      assert(contentType.toLowerCase().startsWith("image/"), `Expected image content at ${url}; got ${contentType}`);
      assert(validImageSignature(bytes), `Invalid image signature at ${url}`);
      for (const [recordIndex, record] of records.entries()) {
        const target = existingTargets[recordIndex];
        if (existsSync(target)) continue;
        await mkdir(path.dirname(target), { recursive: true });
        const temporary = `${target}.part`;
        await writeFile(temporary, bytes);
        const { rename } = await import("node:fs/promises");
        await rename(temporary, target);
      }
      totalBytes += bytes.byteLength;
    } catch (error) {
      failures.push({ url, error: error instanceof Error ? error.message : String(error) });
    }
    if ((index + 1) % 50 === 0 || index + 1 === assets.length) {
      console.log(`Component images ${index + 1}/${assets.length}; ${Math.round(totalBytes / 1024 / 1024)} MiB`);
    }
  });
  if (failures.length) {
    for (const failure of failures) console.error(`FAILED ${failure.url}: ${failure.error}`);
    throw new Error(`${failures.length} component images failed validation/download`);
  }

  const sourceData = {
    sourcePage: PAGE_URL,
    sourceLibraryAsset: LIBRARY_URL,
    sourceNote: "Source snapshot only; empty variant arrays do not confirm purchasability or unrestricted component compatibility.",
    models: sourceModels,
  };
  const runtimeModels = sourceModels.map((model) => {
    const parts = model.parts.filter((part) => !(model.excludedPartIds ?? []).includes(part.id));
    const families = new Map();
    for (const part of parts) {
      const family = partFamily(part);
      if (family) families.set(family, [...(families.get(family) ?? []), part.id]);
    }
    const exclusivePartGroups = Object.fromEntries([...families.entries()].filter(([, ids]) => ids.length > 1));
    const defaults = {};
    const questions = parts.map((part) => {
      const answers = answersShownBySource(part);
      const configuredDefault = answers.find((answer) => answer.id === part.defaultAnswerId) ?? answers[0];
      assert(configuredDefault, `No valid source default for ${model.id}/${part.id}`);
      defaults[part.id] = configuredDefault.id;
      return {
        id: part.id,
        name: part.name,
        inputType: part.inputType ?? "radio",
        options: answers.map((answer) => {
          const key = `${model.id}/${part.id}/${answer.id}`;
          const relativePath = imagePathByKey.get(key) ?? null;
          return {
            id: answer.id,
            name: answer.name,
            image: relativePath,
            thumb: relativePath,
          };
        }),
      };
    });
    const layerOrder = [...parts]
      .sort((a, b) => {
        const zA = Number(a.position) + (normalizedPartName(a.name) === "bezel" ? 100 : 0);
        const zB = Number(b.position) + (normalizedPartName(b.name) === "bezel" ? 100 : 0);
        return zA - zB || Number(a.position) - Number(b.position);
      })
      .map((part) => part.id);
    return {
      id: `modtime-${model.id}`,
      sourceModelId: model.id,
      sourceBrand: "Mod Time Creations",
      family: model.title,
      title: model.title,
      sourceUrl: `${PAGE_URL}&family=${encodeURIComponent(model.id)}`,
      layerOrder,
      defaults,
      logicRules: [],
      questions,
      exclusivePartGroups,
      integratedCaseBezel: model.integratedCaseBezel === true,
      previewOnly: model.previewOnly === true,
    };
  });

  const sourcePath = path.join(ROOT, "client/src/lib/modtime-configurators.json");
  const runtimePath = path.join(ROOT, "client/src/lib/modtime-configurators-runtime.json");
  const indexPath = path.join(ROOT, "client/src/lib/modtime-configurators-index.json");
  const runtimeIndex = runtimeModels.map(({ id, sourceModelId, sourceBrand, family, title, sourceUrl, previewOnly }) => ({
    id, sourceModelId, sourceBrand, family, title, sourceUrl, previewOnly,
  }));
  await writeFile(sourcePath, `${JSON.stringify(sourceData, null, 2)}\n`, "utf8");
  await writeFile(runtimePath, `${JSON.stringify({ models: runtimeModels }, null, 2)}\n`, "utf8");
  await writeFile(indexPath, `${JSON.stringify(runtimeIndex, null, 2)}\n`, "utf8");
  console.log(`Imported ${runtimeModels.length} families, ${activePartCount} active groups, ${visibleAnswerCount} source-visible answers, ${assetRecords.length} local answer-image paths from ${assets.length} unique source images (${Math.round(totalBytes / 1024 / 1024)} MiB downloaded this run).`);
  console.log(`Raw source: ${path.relative(ROOT, sourcePath)}`);
  console.log(`Runtime: ${path.relative(ROOT, runtimePath)}`);
  console.log(`Chooser index: ${path.relative(ROOT, indexPath)}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : error);
  process.exitCode = 1;
});
