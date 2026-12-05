import { describe, expect, it } from "vitest";
import type { N5LessonProgress } from "../../../../shared/n5/contracts";
import { SECTIONS, completedSteps, localStepsKey, parseLocalSteps, sectionIndex, stepsFor, unitLabel, unitPercent } from "./steps";

const progress = (p: Partial<N5LessonProgress>): N5LessonProgress => ({ lessonId: "l", status: "not_started", bestPercent: null, watched: false, speaking: "not_started", heard: [], ...p });

describe("unit steps", () => {
  it("has no watch step, and kana and kanji units stop after practice", () => {
    expect(stepsFor("study")).toEqual(["learn", "drill", "practice", "speak"]);
    expect(stepsFor("final")).toEqual(["learn", "drill", "practice", "speak"]);
    expect(stepsFor("kana")).toEqual(["learn", "drill", "practice"]);
    expect(stepsFor("kanji")).toEqual(["learn", "drill", "practice"]);
  });
  it("combines server progress with this browser's study marks", () => {
    expect([...completedSteps("study", undefined, [])]).toEqual([]);
    expect([...completedSteps("study", progress({}), ["learn"])]).toEqual(["learn"]);
    expect(completedSteps("study", progress({}), ["drill"])).toEqual(new Set(["drill", "learn"]));
    // An old watch observation no longer counts as a step.
    expect(completedSteps("study", progress({ watched: true }), [])).toEqual(new Set());
    expect(completedSteps("kana", progress({ status: "practised" }), [])).toEqual(new Set(["learn", "practice"]));
    expect(completedSteps("study", progress({ status: "passed", speaking: "practice_only" }), [])).toEqual(new Set(["learn", "practice", "speak"]));
    expect(completedSteps("study", progress({ status: "in_progress" }), [])).toEqual(new Set());
  });
  it("reports percent of the unit's own steps", () => {
    expect(unitPercent("study", new Set(["learn", "drill"]))).toBe(50);
    expect(unitPercent("kana", new Set(["learn", "drill", "practice"]))).toBe(100);
    expect(unitPercent("kanji", new Set(["learn"]))).toBe(33);
  });
  it("keeps only learn and drill from untrusted storage", () => {
    expect(parseLocalSteps('["learn","drill","practice","learn"]')).toEqual(["learn", "drill"]);
    for (const bad of [null, "", "{", '{"a":1}', "x".repeat(201), "[1,2]"]) expect(parseLocalSteps(bad)).toEqual([]);
    expect(localStepsKey("a:b", "c")).not.toBe(localStepsKey("a", "b:c"));
  });
  it("covers all 34 units with exactly one section each, kana first", () => {
    const covered = SECTIONS.flatMap((s) => Array.from({ length: s.range[1] - s.range[0] + 1 }, (_, i) => s.range[0] + i));
    expect(covered).toEqual(Array.from({ length: 34 }, (_, i) => i + 1));
    expect([1, 8, 9, 17, 18, 26, 27, 31, 32, 34, 99].map((u) => sectionIndex(u))).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 4]);
    expect(SECTIONS[0].title).toBe("Hiragana and katakana");
  });
  it("labels units by kind", () => {
    expect(unitLabel({ kind: "kana" })).toBe("Kana");
    expect(unitLabel({ kind: "study" })).toBe("Study unit");
    expect(unitLabel({ kind: "kanji" })).toBe("Kanji");
    expect(unitLabel({ kind: "final" })).toBe("Final · mock JLPT N5");
  });
});
