import type { N5Answer, N5Script } from "../../shared/n5/contracts";
import { UNITS, type UnitSource } from "../src/n5/curriculum";
import { STUDY_UNITS } from "../src/n5/study";
import { CONTENT_VERSION, COURSE_ID, STUDY_TRACK_ID, TRACK_ID, episodeIdFor, lessonById, lessonIdFor, type TrackId } from "../src/n5/course";
import { render } from "../src/n5/text";

export { CONTENT_VERSION, COURSE_ID, STUDY_TRACK_ID, TRACK_ID };
const sources = (track: TrackId): UnitSource[] => (track === TRACK_ID ? UNITS : STUDY_UNITS);
export const LESSON_ID = lessonIdFor(1);
export const EPISODE_ID = episodeIdFor(1);

/** The authored choice text, which by convention is the first source choice. */
export function correctText(unit: number, questionId: string, script: N5Script, track: TrackId = TRACK_ID): string {
  const source = sources(track)[unit - 1].questions.find((q) => q.id === questionId)!;
  return source.en ? source.choices[0] : render(source.choices[0])[script];
}

/**
 * Answer oracle independent of the grader's private keys: it finds the shuffled
 * public choice whose rendered text matches the authored correct text.
 */
export function correctAnswers(script: N5Script = "romaji", unit = 1, track: TrackId = TRACK_ID): N5Answer[] {
  const lesson = lessonById(lessonIdFor(unit, track))!;
  return lesson.questions.map((q) => q.kind === "choice"
    ? { questionId: q.id, value: q.choices.find((c) => c.text[script] === correctText(unit, q.id, script, track))!.id }
    : { questionId: q.id, value: render(sources(track)[unit - 1].writing.find((w) => w.id === q.id)!.references[0])[script] });
}
