import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, LayoutGrid, MessageCircle, X } from "lucide-react";
import { ModdyLayers } from "./ModdyLayers";
import { ModdyOptionGroup } from "./ModdyOptionGroup";
import { OptionGroup } from "./OptionGroup";
import { PreviewStage } from "./PreviewStage";
import { WatchLayers } from "./WatchLayers";
import {
  DEFAULT_CONFIG,
  GROUPS,
  PRICE,
  encodeConfig,
  formatPrice,
  type Config,
  type OptionKey,
} from "@/lib/config";
import {
  activePartValueKey,
  alternativeGroupForQuestion,
  COMPONENT_CONFIGURATOR_CHOICES,
  defaultsForConfigurator,
  loadModtimeConfigurators,
  MODTIME_CONFIGURATOR_INDEX,
  valuesAfterComponentOptionChange,
  questionLabel,
  questionStatesForConfigurator,
  visibleQuestionsForConfigurator,
  type ModdyConfiguratorModel,
} from "@/lib/moddy-configurators";
import { IN_STOCK_PRODUCTS, type Product } from "@/lib/products";

interface ConfiguratorProps {
  config: Config;
  setConfig: (next: Config) => void;
  onAdd: (qty: number) => void;
  onAddComponent: (modelName: string, options: string[]) => void;
  modelId?: string;
  onModelChange?: (id: string) => void;
}

function defaultsFor(product?: Product, raw?: string | null) {
  const firstAvailable = product?.variants.find((variant) => variant.available);
  const defaults = Object.fromEntries((product?.options ?? []).map((option) => [
    option.name,
    firstAvailable?.selectedOptions.find((selected) => selected.name === option.name)?.value ?? option.values[0],
  ]));
  if (!product || !raw) return defaults;
  const values = { ...defaults };
  try {
    const shared = JSON.parse(raw) as Record<string, unknown>;
    for (const option of product.options) {
      const value = shared[option.name];
      if (typeof value === "string" && option.values.includes(value)) values[option.name] = value;
    }
  } catch {
    return defaults;
  }
  const isRealAvailableCombination = product.variants.some((variant) =>
    variant.available && product.options.every((option) => variant.selectedOptions.some((selected) => selected.name === option.name && selected.value === values[option.name])),
  );
  return isRealAvailableCombination ? values : defaults;
}

function valuesForModel(modelId: string, raw: string | null | undefined, configurators: ModdyConfiguratorModel[]) {
  const product = IN_STOCK_PRODUCTS.find((item) => item.id === modelId);
  if (product) return defaultsFor(product, raw);
  const configurator = configurators.find((item) => item.id === modelId);
  return configurator ? defaultsForConfigurator(configurator, raw) : {};
}

function ModelChooser({ modelId, onChange }: { modelId: string; onChange: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const fieldId = useId();
  const normalizedSearch = search.trim().toLocaleLowerCase("ru-RU");
  const filteredConfigurators = COMPONENT_CONFIGURATOR_CHOICES.filter((model) =>
    `${model.sourceBrand ?? ""} ${model.family} ${model.title}`.toLocaleLowerCase("ru-RU").includes(normalizedSearch),
  );
  const selectedConfigurator = COMPONENT_CONFIGURATOR_CHOICES.find((model) => model.id === modelId);
  const visibleConfigurators = selectedConfigurator && !filteredConfigurators.some((model) => model.id === selectedConfigurator.id)
    ? [selectedConfigurator, ...filteredConfigurators]
    : filteredConfigurators;
  const modTimeConfigurators = visibleConfigurators.filter((model) => model.sourceBrand === "Mod Time Creations");

  return (
    <div className="mb-6 border-b border-ink/15 pb-5">
      <label htmlFor={`${fieldId}-search`} className="font-ui mb-2 block text-[11px] text-[#6b6b66]">Выберите конфигуратор</label>
      <input id={`${fieldId}-search`} type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Найти конфигуратор" className="mb-2 h-11 w-full border border-ink/20 bg-white px-3 text-[16px] outline-none focus:border-ink" />
      <select id={`${fieldId}-model`} value={modelId} onChange={(event) => onChange(event.target.value)} className="h-11 w-full border border-ink/20 bg-white px-3 text-[16px] outline-none focus:border-ink" aria-label="Выбрать конфигуратор">
        {modTimeConfigurators.length > 0 && <optgroup label={`WMC · ${modTimeConfigurators.length}`}>
          {modTimeConfigurators.map((model) => <option key={model.id} value={model.id}>{model.family}</option>)}
        </optgroup>}
      </select>
      <p className="font-ui mt-2 text-[10px] leading-4 text-[#8a8a83]">Новые семейства WMC показаны отдельно по подтверждённым группам; совместимость, цена и наличие сборок уточняются через WhatsApp. Каталог ищите отдельно ниже.</p>
    </div>
  );
}

function optionLabel(name: string) {
  if (name === "Logo") return "Логотип";
  if (name === "Size (mm)") return "Размер, мм";
  return name;
}

function optionValueLabel(name: string, value: string) {
  if (name === "Logo" && value === "S Logo") return "Логотип S";
  if (name === "Logo" && value === "No Logo") return "Без логотипа";
  return value;
}

function ModelOptions({ product, values, onChange }: { product: Product; values: Record<string, string>; onChange: (name: string, value: string) => void }) {
  if (!product.options.length) return <p className="font-ui mb-6 text-[12px] text-[#6b6b66]">Для этой модели поставщик не опубликовал настраиваемых вариантов.</p>;
  const selectedVariant = product.variants.find((variant) =>
    variant.available && product.options.every((option) =>
      variant.selectedOptions.some((selected) => selected.name === option.name && selected.value === values[option.name]),
    ),
  );
  const isAvailable = (optionName: string, value: string) => product.variants.some((variant) =>
    variant.available && variant.selectedOptions.some((selected) => selected.name === optionName && selected.value === value) &&
    variant.selectedOptions.every((selected) => selected.name === optionName || !values[selected.name] || values[selected.name] === selected.value),
  );
  return (
    <div className="mb-6">
      <h2 className="mb-1 text-[15px]">Настройте модель под себя</h2>
      <p className="font-ui mb-4 text-[11px] leading-4 text-[#6b6b66]">Выберите только те варианты и сочетания, которые опубликованы для этой модели.</p>
      {product.options.map((option) => (
        <fieldset key={option.name} className="mb-5">
          <legend className="flex w-full items-baseline justify-between gap-3 text-[13px]"><span>{optionLabel(option.name)}</span><span className="text-[#6b6b66]">{optionValueLabel(option.name, values[option.name])}</span></legend>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {option.values.map((value) => {
              const available = isAvailable(option.name, value);
              return <button key={value} type="button" disabled={!available} aria-pressed={values[option.name] === value} onClick={() => onChange(option.name, value)} className={`min-h-11 border px-2 text-[12px] transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${values[option.name] === value ? "border-ink bg-ink text-white" : "border-ink/20 hover:border-ink/50"}`}>
                {optionValueLabel(option.name, value)}
              </button>;
            })}
          </div>
        </fieldset>
      ))}
      <div className="border border-ink/15 px-3 py-3" aria-live="polite" aria-atomic="true">
        <span className="eyebrow">Выбранный вариант</span>
        <p className="mt-1 text-[14px]">{selectedVariant?.title ?? "Проверьте выбранные значения"}</p>
        <p className="font-ui mt-1 text-[10px] leading-4 text-[#8a8a83]">Фото показывает общий вид модели; выбранные значения указаны здесь.</p>
      </div>
    </div>
  );
}

function ComponentOptions({
  model,
  values,
  onChange,
  questionId,
}: {
  model: ModdyConfiguratorModel;
  values: Record<string, string>;
  onChange: (questionId: string, answerId: string) => void;
  questionId?: string;
}) {
  const states = questionStatesForConfigurator(model, values);
  const visibleQuestions = model.questions.filter((question) => !states[question.id]?.hidden);
  const questions = questionId === undefined
    ? visibleQuestions
    : visibleQuestions.filter((question) => question.id === questionId);
  return (
    <div className="mb-6">
      {questionId === undefined && (
        <>
          <h2 className="mb-1 text-[15px]">Настройте {model.family}</h2>
          <p className="font-ui mb-4 text-[11px] leading-4 text-[#6b6b66]">
            {model.logicRules.length > 0
              ? "Применяются правила сочетаний, опубликованные для этой модели. Цена, наличие и итоговая сборка подтверждаются перед заказом."
              : "Источник не указывает правила сочетаний для этой модели; совместимость сборки подтверждается перед заказом."}
          </p>
        </>
      )}
      {questions.map((question) => {
        const alternative = alternativeGroupForQuestion(model, question.id);
        return <ModdyOptionGroup
          key={question.id}
          question={question}
          value={values[question.id] ?? question.options[0]?.id ?? ""}
          availableOptionIds={states[question.id]?.availableOptionIds}
          alternativeLabel={alternative ? `Группа ${alternative.index + 1} из ${alternative.total}` : undefined}
          isActiveAlternative={alternative ? values[activePartValueKey(alternative.family)] === question.id : undefined}
          onChange={(answerId) => onChange(question.id, answerId)}
        />;
      })}
    </div>
  );
}

function componentSelectionLabels(model: ModdyConfiguratorModel, values: Record<string, string>) {
  const states = questionStatesForConfigurator(model, values);
  return model.questions
    .filter((question) => {
      const alternative = alternativeGroupForQuestion(model, question.id);
      const active = !alternative || values[activePartValueKey(alternative.family)] === question.id;
      return active && (!states[question.id]?.hidden || Boolean(states[question.id]?.forcedId));
    })
    .map((question) => {
      const option = question.options.find((item) => item.id === values[question.id]);
      const alternative = alternativeGroupForQuestion(model, question.id);
      const label = alternative ? `${questionLabel(question.name)} · группа ${alternative.index + 1}/${alternative.total}` : questionLabel(question.name);
      return option ? `${label}: ${option.name}` : null;
    })
    .filter((choice): choice is string => Boolean(choice));
}

function componentWhatsAppUrl(model: ModdyConfiguratorModel, values: Record<string, string>) {
  const choices = componentSelectionLabels(model, values);
  const message = [
    "Здравствуйте! Хочу уточнить заказ компонентной сборки WMC.",
    `Модель: ${model.family}`,
    "Конфигуратор WMC",
    ...(model.previewOnly ? ["Источник помечает модель как «только предпросмотр»; прошу проверить возможность сборки вручную."] : []),
    ...choices,
    "Пожалуйста, подтвердите техническую совместимость, цену, наличие в Казахстане и сроки."
  ].join("\n");
  return `https://wa.me/77082506510?text=${encodeURIComponent(message)}`;
}

export function Configurator({ config, setConfig, onAdd, onAddComponent, modelId = "", onModelChange }: ConfiguratorProps) {
  const [step, setStep] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [shared, setShared] = useState(false);
  const mobilePanel = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const selectionRequest = useRef(0);
  const [modTimeModels, setModTimeModels] = useState<ModdyConfiguratorModel[]>([]);
  const [modTimeLoadError, setModTimeLoadError] = useState(false);
  const componentModels = modTimeModels;
  const selectedProduct = IN_STOCK_PRODUCTS.find((product) => product.id === modelId);
  const selectedConfigurator = componentModels.find((model) => model.id === modelId);
  const isModTimePending = modelId.startsWith("modtime-") && !selectedConfigurator;
  const [selectedValues, setSelectedValues] = useState<Record<string, string>>(() => {
    const raw = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("v");
    return valuesForModel(modelId, raw, componentModels);
  });
  const visibleComponentQuestions = selectedConfigurator
    ? visibleQuestionsForConfigurator(selectedConfigurator, selectedValues)
    : [];
  const questionCount = selectedConfigurator ? visibleComponentQuestions.length : GROUPS.length;
  const activeStep = Math.min(step, Math.max(questionCount - 1, 0));
  const activeQuestion = visibleComponentQuestions[activeStep];

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("v");
    setStep(0);
    let cancelled = false;
    if (modelId.startsWith("modtime-") && !modTimeModels.some((model) => model.id === modelId)) {
      loadModtimeConfigurators().then((models) => {
        if (cancelled) return;
        setModTimeModels(models);
        setModTimeLoadError(false);
        setSelectedValues(valuesForModel(modelId, raw, models));
      }).catch(() => {
        if (!cancelled) setModTimeLoadError(true);
      });
    } else {
      setSelectedValues(valuesForModel(modelId, raw, componentModels));
    }
    return () => { cancelled = true; };
  }, [modelId, modTimeModels]);

  useEffect(() => {
    if (!selectedConfigurator) return;
    setStep((current) => Math.min(current, Math.max(visibleComponentQuestions.length - 1, 0)));
  }, [selectedConfigurator?.id, visibleComponentQuestions.length]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (selectedProduct || selectedConfigurator || isModTimePending) {
      url.searchParams.set("model", modelId);
      url.searchParams.set("v", JSON.stringify(selectedValues));
      url.searchParams.delete("cfg");
    } else {
      url.searchParams.delete("model");
      url.searchParams.delete("v");
    }
    window.history.replaceState(null, "", url.toString());
  }, [modelId, selectedValues, selectedProduct, selectedConfigurator, isModTimePending]);

  const update = (key: OptionKey, value: string) => setConfig({ ...config, [key]: value });
  const selectModel = (id: string) => {
    const request = ++selectionRequest.current;
    const applySelection = (models: ModdyConfiguratorModel[]) => {
      if (request !== selectionRequest.current) return;
      setModTimeModels(models.filter((model) => model.sourceBrand === "Mod Time Creations"));
      setModTimeLoadError(false);
      setSelectedValues(valuesForModel(id, null, models));
      setStep(0);
      const url = new URL(window.location.href);
      if (id) {
        url.searchParams.set("model", id);
        url.searchParams.delete("v");
        url.searchParams.delete("cfg");
      } else {
        url.searchParams.delete("model");
        url.searchParams.delete("v");
      }
      window.history.replaceState(null, "", url.toString());
      onModelChange?.(id);
    };
    if (id.startsWith("modtime-") && modTimeModels.length === 0) {
      loadModtimeConfigurators().then(applySelection).catch(() => {
        if (request === selectionRequest.current) setModTimeLoadError(true);
      });
    } else {
      applySelection(componentModels);
    }
  };
  const share = async () => {
    const url = new URL(window.location.href);
    if (selectedProduct || selectedConfigurator || isModTimePending) {
      url.searchParams.set("model", modelId);
      url.searchParams.set("v", JSON.stringify(selectedValues));
      url.searchParams.delete("cfg");
    } else {
      url.searchParams.set("cfg", encodeConfig(config));
      url.searchParams.delete("model");
      url.searchParams.delete("v");
    }
    window.history.replaceState(null, "", url.toString());
    try {
      await navigator.clipboard.writeText(url.toString());
    } catch {
      window.prompt("Скопируйте ссылку на конфигурацию:", url.toString());
    }
    setShared(true);
    window.setTimeout(() => setShared(false), 2200);
  };

  useEffect(() => {
    document.body.style.overflow = zoom ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [zoom]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setZoom(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (mobilePanel.current) {
      const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      window.scrollTo({ top: window.scrollY + mobilePanel.current.getBoundingClientRect().top - headerHeight - 8, behavior });
    }
  }, [step]);

  const productOptions = (product: Product) => (
    <ModelOptions product={product} values={selectedValues} onChange={(name, value) => setSelectedValues((current) => ({ ...current, [name]: value }))} />
  );
  const componentOptions = (model: ModdyConfiguratorModel, questionId?: string) => (
    <ComponentOptions model={model} values={selectedValues} onChange={(changedQuestionId, answerId) => setSelectedValues((current) => valuesAfterComponentOptionChange(model, current, changedQuestionId, answerId))} questionId={questionId} />
  );
  const modelName = selectedProduct?.name ?? selectedConfigurator?.family ?? (isModTimePending ? "Загрузка WMC" : "Конфигуратор WMC");
  const componentInquiryHref = selectedConfigurator ? componentWhatsAppUrl(selectedConfigurator, selectedValues) : undefined;

  return (
    <div id="configurator" className="border-b border-line">
      {/* Десктоп: прежняя панель выбора + сцена */}
      <div className="hidden lg:grid lg:grid-cols-[400px_minmax(0,1fr)] xl:grid-cols-[440px_minmax(0,1fr)]">
        <aside className="border-r border-line">
          <div className="sticky top-[104px] max-h-[calc(100vh-104px)] overflow-y-auto px-6 pt-6 pb-10">
            <div className="mb-6 flex items-end justify-between">
              <div><h1 className="text-[20px] leading-[1.15]">Конфигуратор</h1><p className="font-ui mt-1 text-[11px] text-[#6b6b66]">{modelName}</p></div>
              <button type="button" onClick={() => { setConfig(DEFAULT_CONFIG); selectModel(""); }} className="font-ui text-[11px] text-[#8a8a83] underline-offset-4 hover:text-ink hover:underline">Сбросить</button>
            </div>
            <ModelChooser modelId={modelId} onChange={selectModel} />
            {isModTimePending ? <p className="font-ui mb-6 text-[12px] text-[#6b6b66]">{modTimeLoadError ? "Не удалось загрузить исходные варианты. Обновите страницу и попробуйте снова." : "Загружаем исходные варианты Mod Time…"}</p> : selectedProduct ? productOptions(selectedProduct) : selectedConfigurator ? componentOptions(selectedConfigurator) : GROUPS.map((group) => (
              <OptionGroup key={group.key} group={group} value={config[group.key]} onChange={(value) => update(group.key, value)} columns={group.key === "bracelet" ? 4 : 6} />
            ))}
          </div>
        </aside>

        <div className="px-8 xl:px-14">
          <div className="sticky top-[104px] flex h-[calc(100vh-104px)] flex-col">
            <PreviewStage
              config={config}
              onZoom={() => setZoom(true)}
              onShare={share}
              shared={shared}
              onAdd={onAdd}
              productName={selectedProduct?.name ?? selectedConfigurator?.family ?? (isModTimePending ? "Загрузка семейства" : undefined)}
              productImage={selectedProduct?.image}
              productNote={isModTimePending ? (modTimeLoadError ? "Не удалось загрузить параметры из источника." : "Загружаем конфигуратор WMC.") : selectedConfigurator ? `${selectedConfigurator.sourceBrand === "Mod Time Creations" ? "Конфигуратор WMC. " : selectedConfigurator.sourceBrand ? `Источник: ${selectedConfigurator.sourceBrand}. ` : ""}${selectedConfigurator.previewOnly ? "Доступен только предпросмотр. " : ""}Совместимость, цена и наличие сборки уточняются перед заказом.` : selectedProduct ? "Статус поставщика не подтверждает остаток в Казахстане." : undefined}
              productPrice={selectedProduct?.price}
              priceLabel={selectedConfigurator ? "Цена уточняется" : isModTimePending ? "Загрузка…" : undefined}
              componentModel={selectedConfigurator}
              componentValues={selectedConfigurator ? selectedValues : undefined}
              componentInquiryHref={componentInquiryHref}
              onAddComponent={selectedConfigurator ? () => onAddComponent(selectedConfigurator.family, componentSelectionLabels(selectedConfigurator, selectedValues)) : undefined}
              canAdd={!selectedProduct && !selectedConfigurator && !isModTimePending}
            />
          </div>
        </div>
      </div>

      {/* Мобильная: прежнее превью и пошаговый выбор */}
      <div className="lg:hidden">
        <div className="container-x pt-5">
          <p className="eyebrow">Конфигуратор</p>
          <h1 className="mt-1 text-[24px] leading-tight">Соберите свою модель</h1>
          <ModelChooser modelId={modelId} onChange={selectModel} />
          <div className="relative mx-auto min-h-[360px] w-full max-w-[420px]">
            {selectedProduct?.image ? (
              <figure className="mx-auto flex h-[360px] w-full flex-col items-center justify-center">
                <img src={selectedProduct.image} alt={selectedProduct.name} loading="eager" decoding="async" className="min-h-0 w-full flex-1 object-contain" />
                <figcaption className="font-ui shrink-0 pb-2 text-center text-[10px] leading-4 text-[#8a8a83]">Фото — общий вид модели</figcaption>
              </figure>
            ) : selectedProduct ? (
              <div className="flex min-h-[360px] items-center justify-center border border-ink/10 bg-[#f6f6f4] px-8 text-center text-[15px]">{selectedProduct.name}<br />Фото модели пока не добавлено.</div>
            ) : selectedConfigurator ? (
              <ModdyLayers model={selectedConfigurator} values={selectedValues} className="mx-auto h-[360px] w-full max-w-[420px]" />
            ) : isModTimePending ? (
              <div className="flex min-h-[360px] items-center justify-center px-8 text-center text-[13px] text-[#6b6b66]">{modTimeLoadError ? "Не удалось загрузить конфигуратор." : "Загружаем исходные компоненты…"}</div>
            ) : (
              <WatchLayers config={config} className="mx-auto h-[360px] w-full max-w-[420px]" />
            )}
            <button type="button" aria-label="Увеличить демонстрацию" disabled={isModTimePending} onClick={() => setZoom(true)} className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center bg-white/80 disabled:opacity-35"><LayoutGrid className="h-4 w-4" strokeWidth={1.4} /></button>
          </div>
        </div>

        <div ref={mobilePanel} className="scroll-mt-[76px] bg-[#f6f6f4] px-5 pt-6 pb-5">
          {isModTimePending ? (
            <p className="font-ui py-8 text-center text-[12px] text-[#6b6b66]">{modTimeLoadError ? "Не удалось загрузить исходные варианты. Обновите страницу и попробуйте снова." : "Загружаем варианты WMC…"}</p>
          ) : selectedProduct ? (
            <>
              <div className="text-center text-[15px]">{selectedProduct.name}</div>
              <div className="mx-auto mt-5 max-w-[560px]">{productOptions(selectedProduct)}<p className="font-ui text-center text-[11px] text-[#6b6b66]">Наличие уточняется перед заказом.</p></div>
            </>
          ) : selectedConfigurator && activeQuestion ? (
            <>
              <div className="text-center text-[15px]">{selectedConfigurator.family}</div>
              <div className="mx-auto mt-5 max-w-[560px]">
                {componentOptions(selectedConfigurator, activeQuestion.id)}
                <p className="font-ui mb-3 text-center text-[10px] leading-4 text-[#6b6b66]">
                  {selectedConfigurator.logicRules.length > 0
                    ? "Опубликованные ограничения применяются; итоговая сборка, цена и наличие уточняются перед заказом."
                    : "Источник не указывает правила сочетаний; совместимость сборки подтверждается перед заказом."}
                </p>
              </div>
              <div className="mt-2 border-t border-ink/15 pt-3">
                <div className="mb-3 flex items-center justify-between gap-3 text-[12px] text-[#5c5c57]" aria-live="polite" aria-atomic="true">
                  <span className="flex items-center gap-2"><LayoutGrid className="h-4 w-4 shrink-0" strokeWidth={1.4} />Шаг {activeStep + 1} из {visibleComponentQuestions.length} · {questionLabel(activeQuestion.name)}</span>
                  <span className="shrink-0 tabular-nums">{Math.round(((activeStep + 1) / visibleComponentQuestions.length) * 100)}%</span>
                </div>
                <div className="mb-3 h-1 w-full bg-ink/10" role="progressbar" aria-label="Прогресс настройки часов" aria-valuemin={1} aria-valuemax={visibleComponentQuestions.length} aria-valuenow={activeStep + 1}>
                  <div className="h-full bg-forest transition-[width]" style={{ width: `${((activeStep + 1) / visibleComponentQuestions.length) * 100}%` }} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" disabled={activeStep === 0} onClick={() => setStep((current) => Math.max(0, current - 1))} className="flex min-h-11 items-center justify-center gap-2 border border-ink/20 text-[13px] disabled:cursor-not-allowed disabled:opacity-35"><ArrowLeft className="h-4 w-4" strokeWidth={1.5} />Назад</button>
                  <button type="button" onClick={() => { if (activeStep === visibleComponentQuestions.length - 1 && selectedConfigurator) onAddComponent(selectedConfigurator.family, componentSelectionLabels(selectedConfigurator, selectedValues)); else setStep((current) => Math.min(visibleComponentQuestions.length - 1, current + 1)); }} className="flex min-h-11 items-center justify-center gap-2 bg-ink text-[13px] text-white disabled:cursor-not-allowed disabled:opacity-35">{activeStep === visibleComponentQuestions.length - 1 ? "Готово" : "Далее"}<ArrowRight className="h-4 w-4" strokeWidth={1.5} /></button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="text-center"><div className="text-[15px]">{GROUPS[activeStep].label}</div><div className="mt-1 text-[13px] text-[#5c5c57]">{GROUPS[activeStep].options.find((option) => option.id === config[GROUPS[activeStep].key])?.label}</div></div>
              <div className="mx-auto mt-5 max-w-[420px] sm:max-w-[560px]"><OptionGroup group={GROUPS[activeStep]} value={config[GROUPS[activeStep].key]} onChange={(value) => update(GROUPS[activeStep].key, value)} columns={4} columnsSm={6} compact hideHeader /></div>
              <div className="mt-2 border-t border-ink/15 pt-3">
                <div className="mb-3 flex items-center justify-between gap-3 text-[12px] text-[#5c5c57]" aria-live="polite" aria-atomic="true">
                  <span className="flex items-center gap-2"><LayoutGrid className="h-4 w-4 shrink-0" strokeWidth={1.4} />Шаг {activeStep + 1} из {GROUPS.length} · {GROUPS[activeStep].label}</span>
                  <span className="shrink-0 tabular-nums">{Math.round(((activeStep + 1) / GROUPS.length) * 100)}%</span>
                </div>
                <div className="mb-3 h-1 w-full bg-ink/10" role="progressbar" aria-label="Прогресс настройки часов" aria-valuemin={1} aria-valuemax={GROUPS.length} aria-valuenow={activeStep + 1}>
                  <div className="h-full bg-forest transition-[width]" style={{ width: `${((activeStep + 1) / GROUPS.length) * 100}%` }} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" disabled={activeStep === 0} onClick={() => setStep((current) => Math.max(0, current - 1))} className="flex min-h-11 items-center justify-center gap-2 border border-ink/20 text-[13px] disabled:cursor-not-allowed disabled:opacity-35"><ArrowLeft className="h-4 w-4" strokeWidth={1.5} />Назад</button>
                  <button type="button" onClick={() => setStep((current) => Math.min(GROUPS.length - 1, current + 1))} className="flex min-h-11 items-center justify-center gap-2 bg-ink text-[13px] text-white disabled:cursor-not-allowed disabled:opacity-35" disabled={activeStep === GROUPS.length - 1}>{activeStep === GROUPS.length - 1 ? "Готово" : "Далее"}<ArrowRight className="h-4 w-4" strokeWidth={1.5} /></button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="container-x py-5">
          {selectedConfigurator && <button type="button" onClick={() => onAddComponent(selectedConfigurator.family, componentSelectionLabels(selectedConfigurator, selectedValues))} className="btn-ink mb-2 min-h-12 w-full">Добавить сборку в корзину</button>}
          {componentInquiryHref ? (
            <a href={componentInquiryHref} target="_blank" rel="noopener noreferrer" className="btn-ink flex min-h-12 w-full items-center justify-center gap-2"><MessageCircle className="h-4 w-4" />Отправить сборку в WhatsApp</a>
          ) : (
            <button type="button" onClick={() => onAdd(1)} disabled={Boolean(selectedProduct) || isModTimePending} className="btn-ink w-full disabled:cursor-not-allowed disabled:opacity-50">{selectedProduct ? "Наличие модели уточняется" : isModTimePending ? "Загрузка…" : `Добавить в корзину — ${formatPrice(PRICE)}`}</button>
          )}
          <button type="button" onClick={share} className="font-ui mt-3 min-h-11 w-full text-center text-[12px] text-[#6b6b66] underline underline-offset-4">{shared ? "Ссылка скопирована" : "Поделиться конфигурацией"}</button>
        </div>
      </div>

      {zoom && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-white animate-fade" role="dialog" aria-modal="true" aria-label={`Модель ${modelName}`}>
          <div className="container-x flex h-16 items-center justify-between border-b border-line"><span className="text-[15px]">{modelName}</span><button type="button" aria-label="Закрыть" onClick={() => setZoom(false)} className="flex h-11 w-11 items-center justify-center"><X className="h-5 w-5" strokeWidth={1.5} /></button></div>
          <div className="flex flex-1 items-center justify-center overflow-y-auto p-4">{selectedProduct?.image ? <img src={selectedProduct.image} alt={selectedProduct.name} loading="eager" decoding="async" className="h-full max-h-[720px] w-full max-w-[720px] object-contain" /> : selectedProduct ? <div className="max-w-sm text-center text-[15px]">{selectedProduct.name}<p className="font-ui mt-2 text-[12px] text-[#6b6b66]">Фотография этой модели пока не добавлена.</p></div> : selectedConfigurator ? <ModdyLayers model={selectedConfigurator} values={selectedValues} className="h-full max-h-[720px] w-full max-w-[720px]" /> : <WatchLayers config={config} className="h-full max-h-[720px] w-full max-w-[720px]" />}</div>
          <div className="safe-area-bottom container-x flex items-center justify-between gap-3 border-t border-line py-4"><span className="text-[13px] text-[#5c5c57]">{selectedConfigurator ? "Цена уточняется" : formatPrice(selectedProduct?.price ?? PRICE)}</span>{componentInquiryHref ? <a href={componentInquiryHref} target="_blank" rel="noopener noreferrer" className="btn-ink flex h-11 items-center gap-2 px-4"><MessageCircle className="h-4 w-4" />WhatsApp</a> : <button type="button" className="btn-ink h-11" disabled={Boolean(selectedProduct)} onClick={() => { setZoom(false); onAdd(1); }}>{selectedProduct ? "Наличие уточняется" : "Добавить в корзину"}</button>}</div>
        </div>
      )}
    </div>
  );
}
