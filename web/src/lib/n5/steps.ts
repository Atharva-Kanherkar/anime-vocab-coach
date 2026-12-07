import type { N5Course, N5LessonProgress } from "../../../../shared/n5/contracts";

/** The steps of a day, in order: about an hour in all. */
export type StepId = "learn" | "drill" | "practice" | "speak";
export const STEP_INFO: Record<StepId, { label: string; minutes: number; blurb: string }> = {
  learn: { label: "Learn", minutes: 20, blurb: "Today's kana or kanji, then notes, phrases with audio, grammar and a model conversation" },
  drill: { label: "Drill", minutes: 10, blurb: "Quick recognition rounds with instant feedback" },
  practice: { label: "Practice", minutes: 20, blurb: "Graded quiz plus short typed answers" },
  speak: { label: "Speak", minutes: 10, blurb: "A short conversation with Haru, your AI partner" },
};
/** What to do on each step, and why it sits where it does. Shown on the step and in the course guide. */
export const STEP_GUIDE: Record<StepId, { todo: string; why: string }> = {
  learn: {
    todo: "Start with today's kana or kanji: say each one aloud and write it on paper. Then read the notes, flip each phrase card and play its audio, and read the grammar and the model conversation. Press “I've studied these” when you're done.",
    why: "You can't recall what you never took in. A few focused minutes here make every later step faster.",
  },
  drill: {
    todo: "Answer quick rounds of questions on today's cards. Run it again until you get them all right, and once more tomorrow before the next day.",
    why: "Recalling a word or a kana, not just reading it, is what makes it stick.",
  },
  practice: {
    todo: "Take the graded quiz and write the short answers. Score 80% to pass; every answer is explained and you can retake it.",
    why: "Testing a little later checks what actually stuck, not what you just read.",
  },
  speak: {
    todo: "Have a short conversation with Haru, your AI partner. Hold the mic to talk, or type. Speak at least three replies aloud for it to count.",
    why: "Speaking is the hardest skill, so it comes last, once you've heard and used the words.",
  },
};
export type UnitKind = N5Course["units"][number]["kind"];
const ALL_STEPS: readonly StepId[] = ["learn", "drill", "practice", "speak"];
/** Every day has all four steps; the kind only changes what Learn teaches. */
const KIND_STEPS: Record<UnitKind, readonly StepId[]> = { kana: ALL_STEPS, study: ALL_STEPS, final: ALL_STEPS };
export function stepsFor(kind: UnitKind): StepId[] {
  return [...KIND_STEPS[kind]];
}

export interface Section { title: string; range: readonly [number, number] }
export const SECTIONS: readonly Section[] = [
  { title: "Hiragana and everyday Japanese", range: [1, 13] },
  { title: "Katakana and more conversations", range: [14, 20] },
  { title: "Grammar and words, with kanji", range: [21, 29] },
  { title: "Saying more, with kanji", range: [30, 38] },
  { title: "Reading, listening and the mock test", range: [39, 41] },
];
export function sectionIndex(unit: number): number {
  const index = SECTIONS.findIndex((s) => unit >= s.range[0] && unit <= s.range[1]);
  return index === -1 ? SECTIONS.length - 1 : index;
}
const KIND_LABEL: Record<UnitKind, string> = { kana: "Kana + conversation", study: "Study + kanji", final: "Final · mock JLPT N5" };
/** The short line under a day's title. */
export function unitLabel(unit: Pick<N5Course["units"][number], "kind">): string {
  return KIND_LABEL[unit.kind];
}

/** Learn and drill completion lives in this browser; the server owns practice and speaking. */
export function localStepsKey(ownerId: string, lessonId: string): string {
  return `avc:n5:steps:v1:${encodeURIComponent(ownerId)}:${encodeURIComponent(lessonId)}`;
}
export function parseLocalSteps(raw: string | null): StepId[] {
  if (!raw || raw.length > 200) return [];
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? [...new Set(value.filter((s): s is StepId => s === "learn" || s === "drill"))] : [];
  } catch {
    return [];
  }
}
export function readLocalSteps(ownerId: string, lessonId: string): StepId[] {
  try {
    return parseLocalSteps(localStorage.getItem(localStepsKey(ownerId, lessonId)));
  } catch {
    return [];
  }
}
export function markLocalStep(ownerId: string, lessonId: string, step: "learn" | "drill"): void {
  try {
    const steps = readLocalSteps(ownerId, lessonId);
    if (!steps.includes(step)) localStorage.setItem(localStepsKey(ownerId, lessonId), JSON.stringify([...steps, step]));
  } catch {
    /* progress display only */
  }
}

/** Which steps are done, from server progress plus this browser's learn/drill marks. */
export function completedSteps(kind: UnitKind, progress: N5LessonProgress | undefined, local: StepId[]): Set<StepId> {
  const done = new Set<StepId>();
  const practised = progress?.status === "passed" || progress?.status === "practised";
  if (local.includes("drill")) done.add("drill");
  // Reaching a later step means the earlier study happened, even on another device.
  if (local.includes("learn") || done.has("drill") || practised) done.add("learn");
  if (practised) done.add("practice");
  if (progress && progress.speaking !== "not_started") done.add("speak");
  return done;
}

export function unitPercent(kind: UnitKind, done: Set<StepId>): number {
  const steps = stepsFor(kind);
  return Math.round((steps.filter((s) => done.has(s)).length / steps.length) * 100);
}
