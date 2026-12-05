import type { N5Course, N5Lesson, N5Script, N5Skill, N5Text } from "../../../shared/n5/contracts";
import type { UnitSource } from "./curriculum";
import { STUDY_UNITS } from "./study";
import { clipId, render, renderInline, speechText } from "./text";

export const COURSE_ID = "n5-foundations";
/** course-2: one anime-free course, kana first. Attempts on course-1 content are retired. */
export const CONTENT_VERSION = "course-2";
/** The one course. Its id predates the anime track's removal and stays for stored enrolments. */
export const TRACK_ID = "n5-study";
export const TRACK_IDS = [TRACK_ID] as const;
export type TrackId = (typeof TRACK_IDS)[number];
export const TRACKS = [
  { id: TRACK_ID, title: "JLPT N5", adaptation: "Course", season: "1", status: "unreviewed_preview" },
] as const;

/** Rendered Japanese with its audio clip. */
interface Spoken { text: N5Text; audio: string }
/** English teaching text whose embedded Japanese follows the learner's script. */
export type Inline = N5Text;
export interface PrivateChoice {
  id: string; kind: "choice"; skill: N5Skill; objectiveId: string; prompt: Inline;
  text?: N5Text; audio?: string; transcript?: N5Text; choiceLanguage: "ja" | "en";
  choices: { id: string; text: N5Text }[]; correctOption: string; explanation: Inline;
}
export interface PrivateProduction { id: string; kind: "production"; skill: "writing"; objectiveId: string; prompt: Inline; references: N5Text[] }
export type PrivateQuestion = PrivateChoice | PrivateProduction;
export interface PrivateNote {
  heading: Inline; body: Inline[]; table?: { head: Inline[]; rows: Inline[][] };
  examples: (Spoken & { english: string })[]; trap?: Inline;
}
export interface PrivateLesson {
  id: string; trackId: TrackId; unit: number; kind: UnitSource["kind"]; title: string; canDo: Inline;
  notes: PrivateNote[];
  /** Kanji units show the kanji as text and add the reading to the meaning. */
  vocabulary: { id: string; text: N5Text; meaning: Inline; audio: string }[];
  grammar: { id: string; title: Inline; explanation: Inline; examples: (Spoken & { english: string })[] }[];
  dialogue: (Spoken & { speaker: "A" | "B"; english: string })[];
  questions: PrivateQuestion[];
  speaking: { goal: Inline; opener: Spoken & { english: string }; prompts: Inline[]; casual: boolean };
}

const pad = (n: number) => String(n).padStart(2, "0");
export const lessonIdFor = (unit: number) => `${TRACK_ID}-u${pad(unit)}`;

/** clip id → kana spoken by text-to-speech. Only registered clips can ever be synthesised. */
export const CLIPS = new Map<string, string>();
function spoken(source: string, seed = source): Spoken {
  const id = clipId(seed);
  const speech = speechText(source);
  const existing = CLIPS.get(id);
  if (existing !== undefined && existing !== speech) throw new Error(`Clip collision for ${source}`);
  CLIPS.set(id, speech);
  return { text: render(source), audio: id };
}
const slug = (romaji: string) => romaji.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Seeded Fisher-Yates so choice order is stable for a content version but not "always a". */
function shuffle<T>(items: T[], seed: string): T[] {
  const out = [...items];
  let state = parseInt(clipId(seed).slice(0, 8), 16) || 1;
  for (let i = out.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    const j = state % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function build(unit: UnitSource, index: number): PrivateLesson {
  const number = index + 1;
  const id = lessonIdFor(number);
  const u = `s${pad(number)}`;
  // A kana unit teaches the script itself, so every field shows kana whatever the display setting.
  const ja = (text: N5Text): N5Text => (unit.kind === "kana" ? { romaji: text.kana, kana: text.kana } : text);
  const inline = (text: string) => ja(renderInline(text));
  const said = (src: string, seed?: string): Spoken => { const s = spoken(src, seed); return { ...s, text: ja(s.text) }; };
  const questions: PrivateQuestion[] = unit.questions.map((q) => {
    const order = shuffle(q.choices.map((choice, i) => ({ choice, i })), `${id}:${q.id}`);
    const choices = order.map((entry, i) => ({
      id: "abcd"[i],
      text: q.en ? { romaji: entry.choice, kana: entry.choice } : ja(render(entry.choice)),
      correct: entry.i === 0,
    }));
    // Listening clips are salted per question, so their ids never match a vocabulary clip.
    const audio = q.audio ? said(q.audio, `listen:${id}:${q.id}:${q.audio}`) : undefined;
    return {
      id: q.id, kind: "choice", skill: q.skill, objectiveId: q.objective ?? `${u}-${q.skill}`, prompt: inline(q.prompt),
      ...(q.ja ? { text: ja(render(q.ja)) } : {}),
      ...(audio ? { audio: audio.audio, transcript: audio.text } : {}),
      choiceLanguage: q.en ? "en" : "ja",
      choices: choices.map(({ id: choiceId, text }) => ({ id: choiceId, text })),
      correctOption: choices.find((c) => c.correct)!.id,
      explanation: inline(q.explain),
    } satisfies PrivateChoice;
  });
  for (const w of unit.writing) {
    questions.push({ id: w.id, kind: "production", skill: "writing", objectiveId: w.objective ?? `${u}-writing`, prompt: inline(w.prompt), references: w.references.map((r) => ja(render(r))) });
  }
  return {
    id, trackId: TRACK_ID, unit: number, kind: unit.kind, title: unit.title, canDo: inline(unit.canDo),
    notes: (unit.notes ?? []).map((n) => ({
      heading: inline(n.heading), body: n.body.map(inline),
      ...(n.table ? { table: { head: n.table.head.map(inline), rows: n.table.rows.map((row) => row.map(inline)) } } : {}),
      examples: (n.examples ?? []).map(([src, english]) => ({ ...said(src), english })),
      ...(n.trap ? { trap: inline(n.trap) } : {}),
    })),
    vocabulary: unit.vocabulary.map(([src, meaning, written], i, all) => {
      const s = spoken(src);
      // Ids come from the real romaji, even where the card shows kana or kanji. Two cards can
      // romanise alike (ハ as a particle-like は reads wa, as does ワ); the later one gets a suffix.
      const romaji = slug(s.text.romaji);
      const clash = all.slice(0, i).some(([other]) => slug(render(other).romaji) === romaji);
      const base = { id: clash ? `${romaji}-${i + 1}` : romaji, audio: s.audio };
      if (written) return { ...base, text: { romaji: written, kana: written }, meaning: { romaji: `${meaning} · ${s.text.romaji}`, kana: `${meaning} · ${s.text.kana}` } };
      return { ...base, text: ja(s.text), meaning: { romaji: meaning, kana: meaning } };
    }),
    grammar: unit.grammar.map((g, i) => ({ id: `${u}-g${i + 1}`, title: inline(g.title), explanation: inline(g.explanation),
      examples: g.examples.map(([src, english]) => ({ ...said(src), english })) })),
    dialogue: unit.dialogue.map(([speaker, src, english]) => ({ ...said(src), speaker, english })),
    questions,
    speaking: { goal: inline(unit.speaking.goal), opener: { ...said(unit.speaking.opener[0]), english: unit.speaking.opener[1] }, prompts: unit.speaking.prompts.map(inline), casual: unit.speaking.casual ?? false },
  };
}

export const LESSONS: readonly PrivateLesson[] = STUDY_UNITS.map(build);
export const LESSON_IDS = LESSONS.map((lesson) => lesson.id) as [string, ...string[]];
const BY_ID = new Map(LESSONS.map((lesson) => [lesson.id, lesson]));
export const MAX_QUESTIONS = Math.max(...LESSONS.map((lesson) => lesson.questions.length));

export function lessonById(id: string): PrivateLesson | undefined { return BY_ID.get(id); }
export function isTrack(id: string | null | undefined): id is TrackId { return (TRACK_IDS as readonly string[]).includes(id ?? ""); }

export function courseOutline(): N5Course {
  return {
    apiVersion: 1, courseId: COURSE_ID, contentVersion: CONTENT_VERSION, trackId: TRACK_ID,
    units: LESSONS.map((lesson) => ({
      id: `unit-${lesson.unit}`, number: lesson.unit, title: lesson.title, status: "unreviewed_preview", lessonId: lesson.id, kind: lesson.kind, episode: null,
    })),
    limitation: "Unreviewed practice course. Results are practice evidence, not a JLPT score or pass prediction.",
    availableLessons: [...LESSON_IDS],
  };
}

const HOOKS: Record<UnitSource["kind"], string> = {
  kana: "A script unit: learn the kana, drill them, then practise reading.",
  study: "Notes, words, grammar, practice and speaking.",
  kanji: "A kanji unit: learn the kanji, drill them, then practise the JLPT kanji questions.",
  final: "The last unit: a mock of every part of the N5 test.",
};

export function publicLesson(lesson: PrivateLesson, script: N5Script): N5Lesson {
  const index = LESSONS.indexOf(lesson);
  return {
    apiVersion: 1, id: lesson.id, courseId: COURSE_ID, contentVersion: CONTENT_VERSION, trackId: lesson.trackId,
    unit: lesson.unit, kind: lesson.kind, title: lesson.title, episodeId: null, episode: null,
    script, status: "unreviewed_preview",
    hook: HOOKS[lesson.kind],
    summary: null,
    summarySource: null,
    canDo: lesson.canDo[script],
    notes: lesson.notes.map((n) => ({
      heading: n.heading[script], body: n.body.map((b) => b[script]),
      ...(n.table ? { table: { head: n.table.head.map((h) => h[script]), rows: n.table.rows.map((row) => row.map((c) => c[script])) } } : {}),
      examples: n.examples.map((e) => ({ text: e.text[script], english: e.english, audio: e.audio })),
      ...(n.trap ? { trap: n.trap[script] } : {}),
    })),
    vocabulary: lesson.vocabulary.map((v) => ({ id: v.id, reading: v.text[script], meaning: v.meaning[script], audio: v.audio })),
    grammar: lesson.grammar.map((g) => ({ id: g.id, title: g.title[script], explanation: g.explanation[script], example: g.examples[0].text[script],
      examples: g.examples.map((e) => ({ text: e.text[script], english: e.english, audio: e.audio })) })),
    dialogue: lesson.dialogue.map((d) => ({ speaker: d.speaker, text: d.text[script], english: d.english, audio: d.audio })),
    watchLinks: [],
    questions: lesson.questions.map((q) => q.kind === "choice"
      ? { id: q.id, kind: "choice", skill: q.skill, objectiveId: q.objectiveId, prompt: q.prompt[script],
        ...(q.text ? { text: q.text[script] } : {}), ...(q.audio ? { audio: q.audio } : {}),
        choiceLanguage: q.choiceLanguage, choices: q.choices.map((c) => ({ id: c.id, text: c.text[script] })) }
      : { id: q.id, kind: "production", skill: "writing", objectiveId: q.objectiveId, prompt: q.prompt[script] }),
    speaking: { goal: lesson.speaking.goal[script], opener: { text: lesson.speaking.opener.text[script], english: lesson.speaking.opener.english, audio: lesson.speaking.opener.audio }, prompts: lesson.speaking.prompts.map((p) => p[script]) },
    previousLessonId: LESSONS[index - 1]?.id ?? null,
    nextLessonId: LESSONS[index + 1]?.id ?? null,
  };
}
