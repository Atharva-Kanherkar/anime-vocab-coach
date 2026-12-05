import type { N5Answer, N5Script } from "../../shared/n5/contracts";
import { STUDY_UNITS } from "../src/n5/study";
import { CONTENT_VERSION, COURSE_ID, TRACK_ID, lessonById, lessonIdFor } from "../src/n5/course";
import { render } from "../src/n5/text";

export { CONTENT_VERSION, COURSE_ID, TRACK_ID };
/** The first grammar unit (Numbers, time and money): 12 choices and 2 typed answers. */
export const STUDY_UNIT = 9;
export const LESSON_ID = lessonIdFor(STUDY_UNIT);
/** The first hiragana unit: choices only, always shown in kana. */
export const KANA_LESSON_ID = lessonIdFor(1);

/** The authored choice text, which by convention is the first source choice. */
export function correctText(unit: number, questionId: string, script: N5Script): string {
  const source = STUDY_UNITS[unit - 1].questions.find((q) => q.id === questionId)!;
  const lesson = lessonById(lessonIdFor(unit))!;
  // Kana units show kana in both scripts.
  return source.en ? source.choices[0] : render(source.choices[0])[lesson.kind === "kana" ? "kana" : script];
}

/**
 * Answer oracle independent of the grader's private keys: it finds the shuffled
 * public choice whose rendered text matches the authored correct text.
 */
export function correctAnswers(script: N5Script = "romaji", unit = STUDY_UNIT): N5Answer[] {
  const lesson = lessonById(lessonIdFor(unit))!;
  return lesson.questions.map((q) => q.kind === "choice"
    ? { questionId: q.id, value: q.choices.find((c) => c.text[script] === correctText(unit, q.id, script))!.id }
    : { questionId: q.id, value: render(STUDY_UNITS[unit - 1].writing.find((w) => w.id === q.id)!.references[0])[script] });
}
