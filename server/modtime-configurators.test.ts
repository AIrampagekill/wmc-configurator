import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  activePartValueKey,
  COMPONENT_CONFIGURATOR_CHOICES,
  defaultsForConfigurator,
  isQuestionActive,
  loadModtimeConfigurators,
  MODDY_CONFIGURATORS,
  MODTIME_CONFIGURATOR_INDEX,
  valuesAfterComponentOptionChange,
  type ModdyConfiguratorModel,
  type ModdyQuestion,
} from "../client/src/lib/moddy-configurators";

const modtimeModelsPromise = loadModtimeConfigurators();

async function modtimeModel(sourceModelId: string): Promise<ModdyConfiguratorModel> {
  const model = (await modtimeModelsPromise).find((item) => item.sourceModelId === sourceModelId);
  if (!model) throw new Error(`Missing Mod Time family: ${sourceModelId}`);
  return model;
}

function questionByName(model: ModdyConfiguratorModel, name: string): ModdyQuestion {
  const question = model.questions.find((item) => item.name === name);
  if (!question) throw new Error(`${model.id} has no question named ${name}`);
  return question;
}

describe("Mod Time source-backed configurators", () => {
  it("keeps the six legacy records archived and exposes only 16 distinct Mod Time IDs", () => {
    expect(MODDY_CONFIGURATORS).toHaveLength(6);
    expect(MODTIME_CONFIGURATOR_INDEX).toHaveLength(16);
    expect(COMPONENT_CONFIGURATOR_CHOICES).toHaveLength(16);
    expect(new Set(COMPONENT_CONFIGURATOR_CHOICES.map((model) => model.id)).size).toBe(16);
  });

  it.each(MODTIME_CONFIGURATOR_INDEX)("$family uses only local image paths from its source answers", async (choice) => {
    const model = await modtimeModel(choice.sourceModelId ?? "");
    expect(choice.sourceBrand).toBe("Mod Time Creations");
    expect(model.questions.length).toBeGreaterThan(0);
    expect(model.layerOrder.every((id) => model.questions.some((question) => question.id === id))).toBe(true);
    for (const question of model.questions) {
      for (const option of question.options) {
        if (option.image) {
          expect(option.image.startsWith("/assets/modtime-configurators/")).toBe(true);
          expect(existsSync(path.join(process.cwd(), "client/public", option.image.slice(1)))).toBe(true);
        }
      }
    }
  });

  it("switches only the active source alternative and round-trips it through the share payload", async () => {
    const model = await modtimeModel("dateiko-configurator-8285");
    const values = defaultsForConfigurator(model);
    const caseIds = model.exclusivePartGroups?.case;
    expect(caseIds).toHaveLength(3);
    const alternativeCase = model.questions.find((question) => question.id === caseIds?.[1]);
    expect(alternativeCase).toBeDefined();
    const alternativeAnswer = alternativeCase!.options[0];
    const switched = valuesAfterComponentOptionChange(model, values, alternativeCase!.id, alternativeAnswer.id);

    expect(switched[activePartValueKey("case")]).toBe(alternativeCase!.id);
    expect(isQuestionActive(model, alternativeCase!.id, switched)).toBe(true);
    expect(caseIds?.filter((id) => isQuestionActive(model, id, switched))).toEqual([alternativeCase!.id]);
    expect(defaultsForConfigurator(model, JSON.stringify(switched))[activePartValueKey("case")]).toBe(alternativeCase!.id);
  });

  it("resets AQUA's bezel only when its integrated case changes", async () => {
    const model = await modtimeModel("aqua-configurator-nh35");
    const caseQuestion = questionByName(model, "Case");
    const bezel = questionByName(model, "Bezel");
    const initial = defaultsForConfigurator(model);
    const visibleBezel = bezel.options.find((option) => option.image);
    expect(model.integratedCaseBezel).toBe(true);
    expect(visibleBezel).toBeDefined();

    const changed = valuesAfterComponentOptionChange(model, {
      ...initial,
      [bezel.id]: visibleBezel!.id,
    }, caseQuestion.id, caseQuestion.options[1].id);
    const sourceReset = bezel.options.find((option) => !option.image)
      ?? bezel.options.find((option) => option.id === model.defaults[bezel.id])
      ?? bezel.options[0];
    expect(changed[bezel.id]).toBe(sourceReset.id);
  });

  it("resets the Mariner Y-M magnifier for source-named date-less dials", async () => {
    const model = await modtimeModel("mariner-ym-configurator-nh35");
    const dial = model.questions.find((question) => question.id === "QUESTION-8rhi84");
    const magnifier = questionByName(model, "Magnifying Glass");
    const dateLessDial = dial?.options.find((option) => /without date/i.test(option.name));
    const withoutMagnifier = magnifier.options.find((option) => !option.image);
    const withMagnifier = magnifier.options.find((option) => option.image);
    expect(dateLessDial).toBeDefined();
    expect(withoutMagnifier).toBeDefined();
    expect(withMagnifier).toBeDefined();

    const changed = valuesAfterComponentOptionChange(model, {
      ...defaultsForConfigurator(model),
      [magnifier.id]: withMagnifier!.id,
    }, dial!.id, dateLessDial!.id);
    expect(changed[magnifier.id]).toBe(withoutMagnifier!.id);
  });

  it("retains the four source-marked preview-only families without promoting them to purchasable", async () => {
    const models = await modtimeModelsPromise;
    expect(models.filter((model) => model.previewOnly).map((model) => model.sourceModelId)).toEqual([
      "speed-configurator-vk63",
      "master-configurator-nh35",
      "mariner-ym-configurator-nh35",
      "skx-diver-42mm",
    ]);
  });
});
