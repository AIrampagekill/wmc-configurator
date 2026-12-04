import { describe, expect, it } from "vitest";
import {
  defaultsForConfigurator,
  MODDY_CONFIGURATORS,
  normalizeConfiguratorValues,
  questionStatesForConfigurator,
  visibleQuestionsForConfigurator,
  type ModdyConfiguratorModel,
  type ModdyQuestion,
} from "../client/src/lib/moddy-configurators";

function modelById(id: string): ModdyConfiguratorModel {
  const model = MODDY_CONFIGURATORS.find((item) => item.id === id);
  if (!model) throw new Error(`Missing configurator: ${id}`);
  return model;
}

function questionByName(model: ModdyConfiguratorModel, name: string): ModdyQuestion {
  const question = model.questions.find((item) => item.name === name);
  if (!question) throw new Error(`${model.id} has no question named ${name}`);
  return question;
}

function optionId(question: ModdyQuestion, name: string): string {
  const option = question.options.find((item) => item.name === name);
  if (!option) throw new Error(`${question.name} has no option named ${name}`);
  return option.id;
}

describe("Moddy configurator source rules", () => {
  it.each(MODDY_CONFIGURATORS)("$family retains valid rule references", (model) => {
    expect(Array.isArray(model.logicRules)).toBe(true);
    for (const rule of model.logicRules) {
      const trigger = model.questions.find((question) => question.id === rule.whenQuestionId);
      const target = model.questions.find((question) => question.id === rule.thenQuestionId);
      expect(trigger, `${model.id}: trigger question ${rule.whenQuestionId}`).toBeDefined();
      expect(target, `${model.id}: target question ${rule.thenQuestionId}`).toBeDefined();
      expect(rule.whenOptionIds.length).toBeGreaterThan(0);
      for (const id of rule.whenOptionIds) {
        expect(trigger?.options.some((option) => option.id === id), `${model.id}: trigger option ${id}`).toBe(true);
      }
      for (const id of [rule.forceId, ...(rule.blockIds ?? []), ...(rule.onlyIds ?? [])].filter(Boolean) as string[]) {
        expect(target?.options.some((option) => option.id === id), `${model.id}: target option ${id}`).toBe(true);
      }
    }
  });

  it.each(MODDY_CONFIGURATORS)("$family source defaults remain valid in every published rule branch", (model) => {
    const triggerIds = new Set(model.logicRules.map((rule) => rule.whenQuestionId));
    const scenarios = [...triggerIds].flatMap((questionId) => {
      const trigger = model.questions.find((question) => question.id === questionId)!;
      return trigger.options.map((option) => ({ questionId, answerId: option.id }));
    });
    const defaults = defaultsForConfigurator(model);
    scenarios.unshift(...[...triggerIds].map((questionId) => ({ questionId, answerId: defaults[questionId] })));

    for (const scenario of scenarios) {
      const values = normalizeConfiguratorValues(model, {
        ...defaults,
        [scenario.questionId]: scenario.answerId,
      });
      const states = questionStatesForConfigurator(model, values);
      for (const question of model.questions) {
        const state = states[question.id];
        expect(state.availableOptionIds.length, `${model.id}/${question.name} has an available option`).toBeGreaterThan(0);
        expect(state.availableOptionIds, `${model.id}/${question.name} normalized selection`).toContain(values[question.id]);
      }
    }
  });

  it("Seikomariner hides and forces the magnifier choice for skeleton and Arabic-black dials", () => {
    const model = modelById("seikomariner");
    const dial = questionByName(model, "Dial");
    const magnifier = questionByName(model, "Magnifying Glass");
    const values = normalizeConfiguratorValues(model, {
      ...defaultsForConfigurator(model),
      [dial.id]: optionId(dial, "Skeleton Silver"),
    });
    const state = questionStatesForConfigurator(model, values)[magnifier.id];

    expect(state.hidden).toBe(true);
    expect(values[magnifier.id]).toBe(optionId(magnifier, "Without Magnifier"));
    expect(state.availableOptionIds).toEqual([optionId(magnifier, "Without Magnifier")]);
    expect(visibleQuestionsForConfigurator(model, values).some((question) => question.id === magnifier.id)).toBe(false);
  });

  it("Nautiko blocks steel bracelets that do not match the selected case", () => {
    const model = modelById("nautiko");
    const caseQuestion = questionByName(model, "Case");
    const bracelet = questionByName(model, "Bracelet");
    const blocked = optionId(bracelet, "Steel Rose Gold");
    const values = normalizeConfiguratorValues(model, {
      ...defaultsForConfigurator(model),
      [caseQuestion.id]: optionId(caseQuestion, "Silver"),
      [bracelet.id]: blocked,
    });
    const state = questionStatesForConfigurator(model, values)[bracelet.id];

    expect(state.availableOptionIds).not.toContain(blocked);
    expect(values[bracelet.id]).not.toBe(blocked);
  });

  it("Seikojust forces the source-listed no-magnifier date when a restricted dial is selected", () => {
    const model = modelById("seikojust");
    const dial = questionByName(model, "Dial");
    const date = questionByName(model, "Date");
    const values = normalizeConfiguratorValues(model, {
      ...defaultsForConfigurator(model),
      [dial.id]: optionId(dial, "Arabic Special Black"),
    });
    const state = questionStatesForConfigurator(model, values)[date.id];
    const withoutMagnifier = optionId(date, "Without magnifier");

    expect(values[date.id]).toBe(withoutMagnifier);
    expect(state.forcedId).toBe(withoutMagnifier);
    expect(state.availableOptionIds).toEqual([withoutMagnifier]);
  });

  it("Seikoak limits chrono dials, forces a silver chrono hand, and hides it on non-chrono cases", () => {
    const model = modelById("seikoak");
    const caseQuestion = questionByName(model, "Case");
    const dial = questionByName(model, "Dial");
    const chronoHand = questionByName(model, "Chrono Hand");
    const chronoValues = normalizeConfiguratorValues(model, {
      ...defaultsForConfigurator(model),
      [caseQuestion.id]: optionId(caseQuestion, "Chrono Silver"),
    });
    const chronoStates = questionStatesForConfigurator(model, chronoValues);

    expect(dial.options.filter((option) => chronoStates[dial.id].availableOptionIds.includes(option.id)).map((option) => option.name)).toEqual([
      "Black Chrono",
      "Blue Chrono",
      "Panda Chrono",
      "Green Chrono",
    ]);
    expect(chronoValues[chronoHand.id]).toBe(optionId(chronoHand, "Silver"));

    const standardValues = normalizeConfiguratorValues(model, {
      ...chronoValues,
      [caseQuestion.id]: optionId(caseQuestion, "Silver"),
    });
    const standardStates = questionStatesForConfigurator(model, standardValues);
    expect(standardStates[chronoHand.id].hidden).toBe(true);
    expect(visibleQuestionsForConfigurator(model, standardValues).some((question) => question.id === chronoHand.id)).toBe(false);
  });

  it("Santeiko forces the strap that matches the selected case", () => {
    const model = modelById("santeiko");
    const caseQuestion = questionByName(model, "Case");
    const strap = questionByName(model, "Strap");
    const values = normalizeConfiguratorValues(model, {
      ...defaultsForConfigurator(model),
      [caseQuestion.id]: optionId(caseQuestion, "Silver"),
    });

    expect(values[strap.id]).toBe(optionId(strap, "Silver"));
    expect(questionStatesForConfigurator(model, values)[strap.id].availableOptionIds).toEqual([values[strap.id]]);
  });

  it("Seikonaut has no imported rule constraints and does not invent any", () => {
    const model = modelById("seikonaut");
    const values = defaultsForConfigurator(model);
    const states = questionStatesForConfigurator(model, values);

    expect(model.logicRules).toEqual([]);
    for (const question of model.questions) {
      expect(states[question.id].availableOptionIds).toEqual(question.options.map((option) => option.id));
    }
  });
});
