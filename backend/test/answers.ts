import type { N5Answer, N5Script } from "../../shared/n5/contracts";
import { STUDY_UNITS } from "../src/n5/study";
import { CONTENT_VERSION, COURSE_ID, TRACK_ID, lessonById, lessonIdFor } from "../src/n5/course";
import { render } from "../src/n5/text";

export { CONTENT_VERSION, COURSE_ID, TRACK_ID };
/** The first grammar day (Numbers, time and money): 15 choices, 3 of them kanji of the day, and 2 typed answers. */
export const STUDY_UNIT = 21;
export const LESSON_ID = lessonIdFor(STUDY_UNIT);
/** Day 1: 6 kana choices (always shown in kana), 6 conversation choices and 2 typed answers. */
export const KANA_LESSON_ID = lessonIdFor(1);

const sources = (unit: number) => {
  const source = STUDY_UNITS[unit - 1];
  return {
    choices: [...(source.kana?.questions ?? []), ...source.questions, ...(source.kanji?.questions ?? [])],
    kana: new Set((source.kana?.questions ?? []).map((q) => q.id)),
    writing: [...source.writing, ...(source.kanji?.writing ?? [])],
  };
};

/** The authored choice text, which by convention is the first source choice. */
export function correctText(unit: number, questionId: string, script: N5Script): string {
  const { choices, kana } = sources(unit);
  const source = choices.find((q) => q.id === questionId)!;
  // Kana of the day shows kana in both scripts.
  return source.en ? source.choices[0] : render(source.choices[0])[kana.has(questionId) ? "kana" : script];
}

/**
 * Answer oracle independent of the grader's private keys: it finds the shuffled
 * public choice whose rendered text matches the authored correct text.
 */
export function correctAnswers(script: N5Script = "romaji", unit = STUDY_UNIT): N5Answer[] {
  const lesson = lessonById(lessonIdFor(unit))!;
  return lesson.questions.map((q) => q.kind === "choice"
    ? { questionId: q.id, value: q.choices.find((c) => c.text[script] === correctText(unit, q.id, script))!.id }
    : { questionId: q.id, value: render(sources(unit).writing.find((w) => w.id === q.id)!.references[0])[script] });
}
