import { describe, expect, it } from "vitest";
import type { N5LessonProgress } from "../../../../shared/n5/contracts";
import { SECTIONS, STEP_INFO, completedSteps, localStepsKey, parseLocalSteps, sectionIndex, stepsFor, unitLabel, unitPercent } from "./steps";

const progress = (p: Partial<N5LessonProgress>): N5LessonProgress => ({ lessonId: "l", status: "not_started", bestPercent: null, watched: false, speaking: "not_started", heard: [], ...p });

describe("unit steps", () => {
  it("gives every day the same four steps, about an hour in all", () => {
    for (const kind of ["kana", "study", "final"] as const) expect(stepsFor(kind)).toEqual(["learn", "drill", "practice", "speak"]);
    stepsFor("kana").push("learn");
    expect(stepsFor("kana")).toHaveLength(4);
    const minutes = stepsFor("kana").reduce((m, s) => m + STEP_INFO[s].minutes, 0);
    expect(minutes).toBeGreaterThanOrEqual(50);
    expect(minutes).toBeLessThanOrEqual(70);
  });
  it("combines server progress with this browser's study marks", () => {
    expect([...completedSteps("study", undefined, [])]).toEqual([]);
    expect([...completedSteps("study", progress({}), ["learn"])]).toEqual(["learn"]);
    expect(completedSteps("study", progress({}), ["drill"])).toEqual(new Set(["drill", "learn"]));
    // An old watch observation no longer counts as a step.
    expect(completedSteps("study", progress({ watched: true }), [])).toEqual(new Set());
    expect(completedSteps("kana", progress({ status: "practised" }), [])).toEqual(new Set(["learn", "practice"]));
    expect(completedSteps("kana", progress({ status: "practised", speaking: "demonstrated" }), [])).toEqual(new Set(["learn", "practice", "speak"]));
    expect(completedSteps("study", progress({ status: "passed", speaking: "practice_only" }), [])).toEqual(new Set(["learn", "practice", "speak"]));
    expect(completedSteps("study", progress({ status: "in_progress" }), [])).toEqual(new Set());
  });
  it("reports percent of the day's steps", () => {
    expect(unitPercent("study", new Set(["learn", "drill"]))).toBe(50);
    expect(unitPercent("kana", new Set(["learn", "drill", "practice"]))).toBe(75);
    expect(unitPercent("final", new Set(["learn", "drill", "practice", "speak"]))).toBe(100);
  });
  it("keeps only learn and drill from untrusted storage", () => {
    expect(parseLocalSteps('["learn","drill","practice","learn"]')).toEqual(["learn", "drill"]);
    for (const bad of [null, "", "{", '{"a":1}', "x".repeat(201), "[1,2]"]) expect(parseLocalSteps(bad)).toEqual([]);
    expect(localStepsKey("a:b", "c")).not.toBe(localStepsKey("a", "b:c"));
  });
  it("covers all 41 days with exactly one section each, hiragana first", () => {
    const covered = SECTIONS.flatMap((s) => Array.from({ length: s.range[1] - s.range[0] + 1 }, (_, i) => s.range[0] + i));
    expect(covered).toEqual(Array.from({ length: 41 }, (_, i) => i + 1));
    expect([1, 13, 14, 20, 21, 29, 30, 38, 39, 41, 99].map((u) => sectionIndex(u))).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 4]);
    expect(SECTIONS[0].title).toBe("Hiragana and everyday Japanese");
  });
  it("labels days by kind", () => {
    expect(unitLabel({ kind: "kana" })).toBe("Kana + conversation");
    expect(unitLabel({ kind: "study" })).toBe("Study + kanji");
    expect(unitLabel({ kind: "final" })).toBe("Final · mock JLPT N5");
  });
});
