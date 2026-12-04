import source from "./moddy-configurators-runtime.json";
import modtimeIndex from "./modtime-configurators-index.json";

export interface ModdyOption {
  id: string;
  name: string;
  image: string | null;
  thumb: string | null;
}

export interface ModdyQuestion {
  id: string;
  name: string;
  inputType: string;
  options: ModdyOption[];
}

export interface ModdyLogicRule {
  whenQuestionId: string;
  whenOptionIds: string[];
  thenQuestionId: string;
  hide?: boolean;
  forceId?: string;
  blockIds?: string[];
  onlyIds?: string[];
}

export interface ModdyQuestionState {
  hidden: boolean;
  forcedId?: string;
  availableOptionIds: string[];
}

export interface ModdyConfiguratorModel {
  id: string;
  family: string;
  title: string;
  sourceUrl: string;
  sourceBrand?: string;
  sourceModelId?: string;
  layerOrder: string[];
  defaults: Record<string, string>;
  logicRules: ModdyLogicRule[];
  questions: ModdyQuestion[];
  exclusivePartGroups?: Record<string, string[]>;
  integratedCaseBezel?: boolean;
  previewOnly?: boolean;
}

export const MODDY_CONFIGURATORS = source.models as unknown as ModdyConfiguratorModel[];
export interface ModdyConfiguratorChoice {
  id: string;
  sourceModelId?: string;
  sourceBrand?: string;
  family: string;
  title: string;
  sourceUrl?: string;
  previewOnly?: boolean;
}

export const MODTIME_CONFIGURATOR_INDEX = modtimeIndex as ModdyConfiguratorChoice[];
export const COMPONENT_CONFIGURATOR_CHOICES: ModdyConfiguratorChoice[] = MODTIME_CONFIGURATOR_INDEX;

export async function loadModtimeConfigurators(): Promise<ModdyConfiguratorModel[]> {
  const runtime = await import("./modtime-configurators-runtime.json");
  return (runtime.default as unknown as { models: ModdyConfiguratorModel[] }).models;
}

export function activePartValueKey(family: string) {
  return `__active_${family}`;
}

export function alternativeGroupForQuestion(model: ModdyConfiguratorModel, questionId: string) {
  for (const [family, questionIds] of Object.entries(model.exclusivePartGroups ?? {})) {
    const index = questionIds.indexOf(questionId);
    if (index >= 0) return { family, index, total: questionIds.length };
  }
  return undefined;
}

export function isQuestionActive(model: ModdyConfiguratorModel, questionId: string, values: Record<string, string>) {
  const group = alternativeGroupForQuestion(model, questionId);
  return !group || values[activePartValueKey(group.family)] === questionId;
}

const QUESTION_LABELS: Record<string, string> = {
  Case: "Корпус",
  Bezel: "Безель",
  Bracelet: "Браслет",
  Strap: "Ремешок",
  Dial: "Циферблат",
  Hands: "Стрелки",
  "Second Hand": "Секундная стрелка",
  "Second Hands": "Секундные стрелки",
  "Subdial Hands": "Стрелки субциферблатов",
  "Magnifying Glass": "Увеличительное стекло даты",
  Date: "Дата",
  Size: "Размер",
  "Size (mm)": "Размер, мм",
  "Chrono Hand": "Стрелка хронографа",
};

interface MutableQuestionState {
  hidden: boolean;
  forceIds: Set<string>;
  onlyIds?: Set<string>;
  blockedIds: Set<string>;
}

function makeQuestionState(): MutableQuestionState {
  return { hidden: false, forceIds: new Set(), blockedIds: new Set() };
}

export function questionStatesForConfigurator(
  model: ModdyConfiguratorModel,
  values: Record<string, string>,
): Record<string, ModdyQuestionState> {
  const mutable = new Map(model.questions.map((question) => [question.id, makeQuestionState()]));

  for (const rule of model.logicRules ?? []) {
    if (!rule.whenOptionIds.includes(values[rule.whenQuestionId])) continue;
    const effect = mutable.get(rule.thenQuestionId);
    if (!effect) continue;

    effect.hidden ||= Boolean(rule.hide);
    if (rule.forceId) effect.forceIds.add(rule.forceId);
    if (rule.blockIds) rule.blockIds.forEach((id) => effect.blockedIds.add(id));
    if (rule.onlyIds) {
      const onlyIds = new Set(rule.onlyIds);
      effect.onlyIds = effect.onlyIds
        ? new Set([...effect.onlyIds].filter((id) => onlyIds.has(id)))
        : onlyIds;
    }
  }

  return Object.fromEntries(model.questions.map((question) => {
    const effect = mutable.get(question.id)!;
    const conflictingForces = effect.forceIds.size > 1;
    const forcedId = effect.forceIds.size === 1 ? [...effect.forceIds][0] : undefined;
    const availableOptionIds = conflictingForces
      ? []
      : question.options
        .filter((option) => !effect.onlyIds || effect.onlyIds.has(option.id))
        .filter((option) => !effect.blockedIds.has(option.id))
        .filter((option) => !forcedId || option.id === forcedId)
        .map((option) => option.id);
    return [question.id, { hidden: effect.hidden, forcedId, availableOptionIds }];
  }));
}

export function visibleQuestionsForConfigurator(
  model: ModdyConfiguratorModel,
  values: Record<string, string>,
): ModdyQuestion[] {
  const states = questionStatesForConfigurator(model, values);
  return model.questions.filter((question) => !states[question.id]?.hidden);
}

export function normalizeConfiguratorValues(
  model: ModdyConfiguratorModel,
  rawValues: Record<string, string>,
): Record<string, string> {
  const values: Record<string, string> = Object.fromEntries(model.questions.map((question) => {
    const defaultId = model.defaults[question.id];
    const firstId = question.options[0]?.id ?? "";
    const selectedId = rawValues[question.id];
    return [
      question.id,
      typeof selectedId === "string" && question.options.some((option) => option.id === selectedId)
        ? selectedId
        : question.options.some((option) => option.id === defaultId) ? defaultId : firstId,
    ];
  }));

  for (const [family, questionIds] of Object.entries(model.exclusivePartGroups ?? {})) {
    const key = activePartValueKey(family);
    const requestedId = rawValues[key];
    values[key] = typeof requestedId === "string" && questionIds.includes(requestedId)
      ? requestedId
      : questionIds[0] ?? "";
  }

  // Rules may be chained: repeat until all triggered forced/limited values have settled.
  for (let pass = 0; pass <= model.questions.length; pass += 1) {
    const states = questionStatesForConfigurator(model, values);
    let changed = false;

    for (const question of model.questions) {
      const state = states[question.id];
      const currentId = values[question.id];
      if (!state || state.availableOptionIds.length === 0) continue;
      if (state.availableOptionIds.includes(currentId)) continue;

      const defaultId = model.defaults[question.id];
      const nextId = state.forcedId && state.availableOptionIds.includes(state.forcedId)
        ? state.forcedId
        : state.availableOptionIds.includes(defaultId) ? defaultId : state.availableOptionIds[0];
      if (nextId !== currentId) {
        values[question.id] = nextId;
        changed = true;
      }
    }

    if (!changed) break;
  }

  return values;
}

export function questionLabel(name: string) {
  return QUESTION_LABELS[name] ?? name;
}

export function defaultsForConfigurator(
  model: ModdyConfiguratorModel,
  raw?: string | null,
): Record<string, string> {
  const values: Record<string, string> = Object.fromEntries(
    model.questions.map((question) => {
      const defaultId = model.defaults[question.id];
      const firstId = question.options[0]?.id ?? "";
      return [question.id, question.options.some((option) => option.id === defaultId) ? defaultId : firstId];
    }),
  );

  if (raw) {
    try {
      const shared = JSON.parse(raw) as unknown;
      if (typeof shared === "object" && shared !== null && !Array.isArray(shared)) {
        const sharedValues = shared as Record<string, unknown>;
        for (const question of model.questions) {
          const answerId = sharedValues[question.id];
          if (typeof answerId === "string" && question.options.some((option) => option.id === answerId)) {
            values[question.id] = answerId;
          }
        }
        for (const [family, questionIds] of Object.entries(model.exclusivePartGroups ?? {})) {
          const key = activePartValueKey(family);
          const questionId = sharedValues[key];
          if (typeof questionId === "string" && questionIds.includes(questionId)) values[key] = questionId;
        }
      }
    } catch {
      // Invalid share data safely falls back to source defaults.
    }
  }

  return normalizeConfiguratorValues(model, values);
}

export function valuesAfterComponentOptionChange(
  model: ModdyConfiguratorModel,
  rawValues: Record<string, string>,
  changedQuestionId: string,
  answerId: string,
): Record<string, string> {
  const values = normalizeConfiguratorValues(model, { ...rawValues, [changedQuestionId]: answerId });
  const activeGroup = alternativeGroupForQuestion(model, changedQuestionId);
  if (activeGroup) values[activePartValueKey(activeGroup.family)] = changedQuestionId;

  const changedQuestion = model.questions.find((question) => question.id === changedQuestionId);
  const normalizedName = changedQuestion?.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (model.integratedCaseBezel && normalizedName === "case") {
    const bezel = model.questions.find((question) => question.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() === "bezel");
    if (bezel) {
      const reset = bezel.options.find((option) => !option.image)
        ?? bezel.options.find((option) => option.id === model.defaults[bezel.id])
        ?? bezel.options[0];
      if (reset) values[bezel.id] = reset.id;
    }
  }

  const sourceModelId = model.sourceModelId;
  const hasSourceDateLessReset = ["gmt-mariner-configurator-nh34-35", "mariner-ym-configurator-nh35", "skx-diver-42mm"].includes(sourceModelId ?? "");
  if (hasSourceDateLessReset && changedQuestionId === "QUESTION-8rhi84") {
    const selectedDial = changedQuestion?.options.find((option) => option.id === answerId);
    const dateLessBySourceId = /^mt-review-dial-(0[1-8]|12|14)$/.test(answerId);
    const dateLessBySourceName = sourceModelId === "mariner-ym-configurator-nh35" && /without date/i.test(selectedDial?.name ?? "");
    if (dateLessBySourceId || dateLessBySourceName) {
      const magnifier = model.questions.find((question) => question.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() === "magnifying glass");
      const withoutMagnifier = magnifier?.options.find((option) => !option.image);
      if (magnifier && withoutMagnifier) values[magnifier.id] = withoutMagnifier.id;
    }
  }

  return normalizeConfiguratorValues(model, values);
}
