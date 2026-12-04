#!/usr/bin/env python3
"""Refresh Moddy's configurator source data and local component assets.

Run from any directory: python3 scripts/import_moddy_configurators.py
This script does not edit supplier catalogue data or the catalog photo whitelist.
"""
from __future__ import annotations

import json
import re
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urlparse
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
SOURCE_ROOT = "https://www.moddys-watches.com"
COLLECTION_URL = f"{SOURCE_ROOT}/collections/configurator"
MODELS = [
    ("seitona", "Seitona", "new-daytona-2"),
    ("seikomariner", "Seikomariner", "new-master-4"),
    ("nautiko", "Nautiko", "new-nautiko-2"),
    ("seikojust", "Seikojust", "new-datejust-4"),
    ("seikonaut", "Seikonaut", "new-seikonaut-2"),
    ("seikoak", "Seikoak", "royal-oak-configurator-1"),
    ("santeiko", "Santeiko", "santos-configurator-1"),
]
USER_AGENT = "Mozilla/5.0 (compatible; SeitonaConfiguratorImporter/1.0)"


def fetch_bytes(url: str) -> tuple[bytes, str]:
    request = Request(url, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=45) as response:
        return response.read(), response.headers.get("Content-Type", "")


def fetch_text(url: str) -> str:
    content, _ = fetch_bytes(url)
    return content.decode("utf-8", errors="replace")


def extract_page_data(url: str) -> tuple[dict, list, str]:
    html = fetch_text(url)
    payload_texts = []
    for script in re.findall(r"<script[^>]*>(.*?)</script>", html, re.S):
        if not script.startswith("self.__next_f.push("):
            continue
        try:
            payload = json.loads(script[len("self.__next_f.push(") :].strip()[:-1])
        except (json.JSONDecodeError, IndexError):
            continue
        if isinstance(payload, list) and len(payload) > 1 and isinstance(payload[1], str):
            text = payload[1]
            if '"questions":' in text and "ANSWER-" in text:
                payload_texts.append(text)
    if not payload_texts:
        raise RuntimeError(f"No configurator questions found in {url}")

    text = max(payload_texts, key=len)
    decoder = json.JSONDecoder()
    catalog_pos = text.find('"catalog":')
    questions_pos = text.find('"questions":')
    if catalog_pos < 0 or questions_pos < 0:
        raise RuntimeError(f"Missing catalog or questions object in {url}")
    catalog, _ = decoder.raw_decode(text[catalog_pos + len('"catalog":') :])
    questions, _ = decoder.raw_decode(text[questions_pos + len('"questions":') :])
    if not isinstance(catalog, dict) or not isinstance(questions, list) or not questions:
        raise RuntimeError(f"Invalid configurator data in {url}")
    return catalog, questions, html


def source_audit(catalog: dict, questions: list, html: str) -> dict:
    field_sets = [set(catalog)]
    option_names = set()
    option_field_names = set()
    for question in questions:
        field_sets.append(set(question))
        for option in question.get("options", []):
            field_sets.append(set(option))
            option_field_names.update(option)
            if isinstance(option.get("name"), str):
                option_names.add(option["name"].strip().lower())

    all_fields = sorted(set().union(*field_sets))
    availability_fields = [
        field for field in all_fields
        if re.search(r"avail|stock|compat|disable|condition|depend|rule", field, re.I)
    ]
    disabled_buttons = []
    disabled_option_buttons = []
    for match in re.finditer(r"<button\b([^>]*)>(.*?)</button>", html, re.S | re.I):
        attrs, body = match.groups()
        if not re.search(r"\sdisabled(?:\s|=|>)", attrs, re.I):
            continue
        text = re.sub(r"<[^>]+>", " ", body)
        text = re.sub(r"\s+", " ", text).strip()
        label_match = re.search(r'aria-label="([^"]+)"', attrs, re.I)
        aria_label = label_match.group(1) if label_match else None
        entry = {"text": text, "ariaLabel": aria_label}
        disabled_buttons.append(entry)
        if text.lower() in option_names or (aria_label and aria_label.lower() in option_names):
            disabled_option_buttons.append(entry)

    return {
        "dataFieldNames": all_fields,
        "availabilityOrCompatibilityFieldNames": availability_fields,
        "optionFieldNames": sorted(option_field_names),
        "disabledServerRenderedButtons": disabled_buttons,
        "disabledOptionButtons": disabled_option_buttons,
        "note": "Audit covers embedded catalog/questions and initial server-rendered HTML only. Retained logicRules are applied as published constraints; absence of rules does not establish unrestricted compatibility.",
    }


def local_asset_path(model_id: str, question_id: str, answer_id: str, kind: str, url: str) -> str:
    suffix = Path(urlparse(url).path).suffix.lower() or ".webp"
    marker = "-thumb" if kind == "thumb" else ""
    return f"/assets/moddy-configurators/{model_id}/{question_id}/{answer_id}{marker}{suffix}"


def valid_image_signature(content: bytes) -> bool:
    return content.startswith((b"RIFF", b"\x89PNG", b"\xff\xd8", b"GIF8"))


def download_asset(url: str, relative_path: str) -> tuple[str, int]:
    target = ROOT / "client/public" / relative_path.lstrip("/")
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.is_file() and target.stat().st_size:
        return relative_path, target.stat().st_size

    last_error: Exception | None = None
    for attempt in range(3):
        try:
            content, content_type = fetch_bytes(url)
            if not content_type.lower().startswith("image/") or not valid_image_signature(content):
                raise ValueError(f"Expected an image, got {content_type!r}")
            temporary = target.with_suffix(target.suffix + ".part")
            temporary.write_bytes(content)
            temporary.replace(target)
            return relative_path, len(content)
        except (OSError, URLError, ValueError) as error:
            last_error = error
            time.sleep(0.5 * (attempt + 1))
    raise RuntimeError(f"Could not download {url}: {last_error}")


def main() -> None:
    extracted = []
    url_to_path: dict[str, str] = {}
    asset_sources: dict[str, str] = {}

    for model_id, family, handle in MODELS:
        page_url = f"{SOURCE_ROOT}/products/{handle}"
        catalog, raw_questions, html = extract_page_data(page_url)
        questions = []
        for raw_question in raw_questions:
            question_id = raw_question.get("id")
            if not question_id:
                raise RuntimeError(f"Question without an ID in {page_url}")
            options = []
            for raw_option in raw_question.get("options", []):
                answer_id = raw_option.get("id")
                if not answer_id:
                    raise RuntimeError(f"Option without an ID in {page_url} ({question_id})")
                option = {
                    "id": answer_id,
                    "name": raw_option.get("name"),
                    "sourceImage": raw_option.get("image"),
                    "sourceThumb": raw_option.get("thumb"),
                    "sourceFields": {key: value for key, value in raw_option.items() if key not in {"id", "name", "image", "thumb"}},
                }
                options.append(option)
                # The existing Seitona builder already uses its maintained local assets.
                if model_id != "seitona":
                    for kind, source_key in (("image", "sourceImage"), ("thumb", "sourceThumb")):
                        image_url = option.get(source_key)
                        if not image_url or image_url in url_to_path:
                            continue
                        path = local_asset_path(model_id, question_id, answer_id, kind, image_url)
                        url_to_path[image_url] = path
                        asset_sources[image_url] = path
            questions.append(
                {
                    "id": question_id,
                    "name": raw_question.get("name"),
                    "inputType": raw_question.get("inputType"),
                    "sourceFields": {key: value for key, value in raw_question.items() if key not in {"id", "name", "inputType", "options"}},
                    "options": options,
                }
            )

        extracted.append(
            {
                "id": model_id,
                "family": family,
                "title": catalog.get("title"),
                "sourceUrl": page_url,
                "sourcePrice": catalog.get("price"),
                "sourceCatalog": catalog,
                "layerOrder": catalog.get("layerOrder", []),
                "defaults": catalog.get("defaults", {}),
                "questions": questions,
                "sourceAudit": source_audit(catalog, raw_questions, html),
            }
        )
        print(f"Fetched {family}: {len(questions)} groups", flush=True)

    failures = []
    bytes_total = 0
    with ThreadPoolExecutor(max_workers=12) as executor:
        futures = {executor.submit(download_asset, url, path): url for url, path in asset_sources.items()}
        for index, future in enumerate(as_completed(futures), start=1):
            url = futures[future]
            try:
                _, size = future.result()
                bytes_total += size
            except Exception as error:
                failures.append((url, str(error)))
            if index % 50 == 0 or index == len(futures):
                print(f"Assets {index}/{len(futures)}", flush=True)
    if failures:
        for url, error in failures:
            print(f"FAILED {url}: {error}")
        raise SystemExit(f"{len(failures)} asset downloads failed")

    for model in extracted:
        for question in model["questions"]:
            for option in question["options"]:
                if model["id"] == "seitona":
                    # Seitona is rendered from client/public/assets/seitona by the existing VK63 flow.
                    option["image"] = None
                    option["thumb"] = None
                    continue
                option["image"] = url_to_path.get(option.get("sourceImage")) if option.get("sourceImage") else None
                option["thumb"] = url_to_path.get(option.get("sourceThumb")) if option.get("sourceThumb") else None
                if not option["thumb"]:
                    option["thumb"] = option["image"]

    source_data = {
        "sourceCollectionUrl": COLLECTION_URL,
        "sourceNote": "Source prices are retained for traceability only; they are not Kazakhstan prices or stock claims.",
        "models": extracted,
    }
    source_path = ROOT / "client/src/lib/moddy-configurators.json"
    source_path.write_text(json.dumps(source_data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    runtime_models = []
    for model in extracted:
        if model["id"] == "seitona":
            continue
        runtime_models.append(
            {
                "id": model["id"],
                "family": model["family"],
                "title": model["title"],
                "sourceUrl": model["sourceUrl"],
                "layerOrder": model["layerOrder"],
                "defaults": model["defaults"],
                "logicRules": model["sourceCatalog"].get("logicRules", []),
                "questions": [
                    {
                        "id": question["id"],
                        "name": question["name"],
                        "inputType": question["inputType"],
                        "options": [
                            {"id": option["id"], "name": option["name"], "image": option["image"], "thumb": option["thumb"]}
                            for option in question["options"]
                        ],
                    }
                    for question in model["questions"]
                ],
            }
        )
    runtime_path = ROOT / "client/src/lib/moddy-configurators-runtime.json"
    runtime_path.write_text(json.dumps({"models": runtime_models}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"Saved source data: {source_path}")
    print(f"Saved runtime data: {runtime_path}")
    print(f"Downloaded/verified {len(asset_sources)} unique new-family assets ({bytes_total / 1024 / 1024:.2f} MiB transferred).")
    for model in extracted:
        audit = model["sourceAudit"]
        print(
            f"{model['family']}: groups={len(model['questions'])}, "
            f"answers={sum(len(question['options']) for question in model['questions'])}, "
            f"availability/compatibility fields={audit['availabilityOrCompatibilityFieldNames']}, "
            f"disabled option buttons={audit['disabledOptionButtons']}"
        )


if __name__ == "__main__":
    main()
