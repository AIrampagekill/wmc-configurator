# Mod Time Creations configurator reference (checked 2026-12-03)

## Sources checked

Interactive page: https://www.modtimecreations.com/pages/custom-luxury-watches?view=graphikai-configurator
Live data asset loaded by that page: https://www.modtimecreations.com/cdn/shop/t/26/assets/modtime-configurator-library.js?v=46100622847671427291794320699
Active configurator logic: https://www.modtimecreations.com/cdn/shop/t/26/assets/modtime-configurator.js?v=71900806760745966501794320700

The page declares `data-visual-library="true"`, loads the `window.ModtimeVisualLibrary` from the current library asset, and runtime inspection confirmed the selector contains the same 16 model IDs. The library has 16 models, 123 raw parts, and 1,134 answer options. One source-listed part (`QUESTION-7mhcia`) is excluded for SANTEIKO by `excludedPartIds`; the active part set therefore has 122 groups and 1,129 displayed answers. Of these, 1,109 have component image URLs. Image URLs resolve to `www.modtimecreations.com`; the image displayed per answer is declared directly by that family's source record. The old `mariowatches-configurator-data.js` asset has only 12 records and is not the source of the current 16-family library.

## Confirmed families

The active selector shows: AQUA · NH35; CUBIKO · NH35; DATEIKO · 8285; GMT/MARINER · NH34/35; JUSTIKO · NH35; LADYJUST · NH05; NAUTIKO · NH35 / NH38 Open Heart; ROYAL CHRONO · VK63; ROYAL · NH35; SANTEIKO · NH35; SEITONA · VK63; SKYDIKO · NH35; SPEED · VK63; MASTER · NH35; MARINER / Y-M · NH35; 42 MM SKX Diver. Their unique source IDs appear as the object `id` values in the asset. Keep these distinct from similarly named WMC or Moddy’s family entries.

Four models are flagged `previewOnly` in the source library: SPEED, MASTER, MARINER / Y-M, and 42 MM SKX Diver. The library has zero `variants` and zero `logicRules` across all 16 entries. It does not provide a purchase-availability matrix or general cross-group compatibility rules. Do not interpret this as proof that every combination can be built, and do not infer Kazakhstan price or inventory.

## Behaviors explicitly implemented in the active source JS

When multiple source parts normalize to the same component family (`case`, `bracelet`, or `bezel`), the live configurator makes only one such part active for the preview at a time. Clicking an option in another part switches which part in that family is active. This matters to DATEIKO, JUSTIKO, LADYJUST, SEITONA, and SKYDIKO, which list multiple alternative case or bracelet groups; the options should not be treated as simultaneously installed.

For records with `integratedCaseBezel: true` (AQUA and NAUTIKO), changing a case resets the bezel to the first no-image bezel option when one exists, otherwise to the bezel default. The active script also resets a magnifier to its no-image option for selected date-less dial IDs in GMT/MARINER, MARINER / Y-M, or 42 MM SKX Diver when the exact referenced group and condition exist; in the current source library, the explicit named "Without Date" conditions occur in MARINER / Y-M. Implement these source-specific conditions only, without broadening them to other families.

The page's purchase path retains a separate manual-save mode when there is no source variant. WMC should send these component-reference builds to its own WhatsApp inquiry and ask for technical compatibility, price, Kazakhstan inventory, and timing confirmation before any order. They must not enter the existing WMC VK63 cart/order flow.

## Source-image boundary

Use only the image URL attached to the exact answer record in the current `ModtimeVisualLibrary`. Keep component images local to the configurator in WMC; do not add them to the catalog photo whitelist or use them as catalog product photos. If an answer has no source image, keep it as a text option rather than inventing a substitute.
