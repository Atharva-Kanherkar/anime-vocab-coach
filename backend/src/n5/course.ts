import type { N5CardGroup, N5Course, N5Lesson, N5Script, N5Skill, N5Text } from "../../../shared/n5/contracts";
import type { ChoiceSource, NoteSource, UnitSource, WritingSource } from "./curriculum";
import { STUDY_UNITS } from "./study";
import { clipId, render, renderInline, speechText } from "./text";

export const COURSE_ID = "n5-foundations";
/** course-3: one-hour days, a little kana or kanji every day. Attempts on course-2 content are retired. */
export const CONTENT_VERSION = "course-3";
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
/** Kana of the day (always shown in kana) or kanji of the day. Unset for the day's main content. */
export type CardGroup = N5CardGroup;
export interface PrivateChoice {
  id: string; kind: "choice"; skill: N5Skill; objectiveId: string; prompt: Inline;
  text?: N5Text; audio?: string; transcript?: N5Text; choiceLanguage: "ja" | "en";
  choices: { id: string; text: N5Text }[]; correctOption: string; explanation: Inline; group?: CardGroup;
}
export interface PrivateProduction { id: string; kind: "production"; skill: "writing"; objectiveId: string; prompt: Inline; references: N5Text[]; group?: CardGroup }
export type PrivateQuestion = PrivateChoice | PrivateProduction;
export interface PrivateNote {
  heading: Inline; body: Inline[]; table?: { head: Inline[]; rows: Inline[][] };
  examples: (Spoken & { english: string })[]; trap?: Inline; group?: CardGroup;
}
export interface PrivateLesson {
  id: string; trackId: TrackId; unit: number; kind: UnitSource["kind"]; title: string; canDo: Inline;
  notes: PrivateNote[];
  /** Kanji cards show the kanji as text and add the reading to the meaning. */
  vocabulary: { id: string; text: N5Text; meaning: Inline; audio: string; group?: CardGroup }[];
  grammar: { id: string; title: Inline; explanation: Inline; examples: (Spoken & { english: string })[] }[];
  dialogue: (Spoken & { speaker: "A" | "B"; english: string })[];
  questions: PrivateQuestion[];
  speaking: { goal: Inline; opener: Spoken & { english: string }; prompts: Inline[]; casual: boolean };
}

const pad = (n: number) => String(n).padStart(2, "0");
export const lessonIdFor = (day: number) => `n5-day-${pad(day)}`;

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

type Renderers = ReturnType<typeof renderers>;
/** Kana of the day shows kana whatever the display setting; everything else follows it. */
function renderers(kanaOnly: boolean) {
  const ja = (text: N5Text): N5Text => (kanaOnly ? { romaji: text.kana, kana: text.kana } : text);
  return {
    ja,
    inline: (text: string) => ja(renderInline(text)),
    said: (src: string, seed?: string): Spoken => { const s = spoken(src, seed); return { ...s, text: ja(s.text) }; },
  };
}
const PLAIN = renderers(false);
const KANA_ONLY = renderers(true);
const tag = (group?: CardGroup) => (group ? { group } : {});
const KANJI_HEAD = ["kanji", "meaning", "readings", "in a word"];

function build(unit: UnitSource, index: number): PrivateLesson {
  const number = index + 1;
  const id = lessonIdFor(number);
  const u = `s${pad(number)}`;
  const choice = (q: ChoiceSource, r: Renderers, objective: string, group?: CardGroup): PrivateChoice => {
    const order = shuffle(q.choices.map((choice, i) => ({ choice, i })), `${id}:${q.id}`);
    const choices = order.map((entry, i) => ({
      id: "abcd"[i],
      text: q.en ? { romaji: entry.choice, kana: entry.choice } : r.ja(render(entry.choice)),
      correct: entry.i === 0,
    }));
    // Listening clips are salted per question, so their ids never match a vocabulary clip.
    const audio = q.audio ? r.said(q.audio, `listen:${id}:${q.id}:${q.audio}`) : undefined;
    return {
      id: q.id, kind: "choice", skill: q.skill, objectiveId: q.objective ?? objective, prompt: r.inline(q.prompt),
      ...(q.ja ? { text: r.ja(render(q.ja)) } : {}),
      ...(audio ? { audio: audio.audio, transcript: audio.text } : {}),
      choiceLanguage: q.en ? "en" : "ja",
      choices: choices.map(({ id: choiceId, text }) => ({ id: choiceId, text })),
      correctOption: choices.find((c) => c.correct)!.id,
      explanation: r.inline(q.explain),
      ...tag(group),
    };
  };
  const production = (w: WritingSource, objective: string, group?: CardGroup): PrivateProduction => ({
    id: w.id, kind: "production", skill: "writing", objectiveId: w.objective ?? objective, prompt: PLAIN.inline(w.prompt),
    references: w.references.map((ref) => render(ref)), ...tag(group),
  });
  const note = (n: NoteSource, r: Renderers, group?: CardGroup): PrivateNote => ({
    heading: r.inline(n.heading), body: n.body.map(r.inline),
    ...(n.table ? { table: { head: n.table.head.map(r.inline), rows: n.table.rows.map((row) => row.map(r.inline)) } } : {}),
    examples: (n.examples ?? []).map(([src, english]) => ({ ...r.said(src), english })),
    ...(n.trap ? { trap: r.inline(n.trap) } : {}),
    ...tag(group),
  });
  const { kana, kanji } = unit;
  const notes = [
    ...(kana?.notes ?? []).map((n) => note(n, KANA_ONLY, "kana")),
    ...(unit.notes ?? []).map((n) => note(n, PLAIN)),
    ...(kanji ? [note({ heading: `Kanji of the day: ${kanji.rows.map(([k]) => k).join(" ")}`, body: kanji.body, table: { head: KANJI_HEAD, rows: kanji.rows.map((row) => [...row]) }, ...(kanji.trap ? { trap: kanji.trap } : {}) }, PLAIN, "kanji")] : []),
  ];
  // Cards in display order: kana of the day, the day's words, kanji of the day.
  const cards: { src: string; meaning: string; written?: string; group?: CardGroup }[] = [
    ...(kana?.cards ?? []).map(([src, meaning]) => ({ src, meaning, group: "kana" as const })),
    ...unit.vocabulary.map(([src, meaning]) => ({ src, meaning })),
    ...(kanji?.cards ?? []).map(([src, meaning, written]) => ({ src, meaning, written, group: "kanji" as const })),
  ];
  const vocabulary = cards.map((card, i) => {
    const s = spoken(card.src);
    // Ids come from the real romaji, even where the card shows kana or kanji. Two cards can
    // romanise alike (ハ reads wa like the particle は, as does ワ); the later one gets a suffix.
    const romaji = slug(s.text.romaji);
    const clash = cards.slice(0, i).some((other) => slug(render(other.src).romaji) === romaji);
    const base = { id: clash ? `${romaji}-${i + 1}` : romaji, audio: s.audio, ...tag(card.group) };
    // A kanji card shows the kanji, plays its reading, and adds the reading to the meaning.
    if (card.written) return { ...base, text: { romaji: card.written, kana: card.written }, meaning: { romaji: `${card.meaning} · ${s.text.romaji}`, kana: `${card.meaning} · ${s.text.kana}` } };
    return { ...base, text: (card.group === "kana" ? KANA_ONLY : PLAIN).ja(s.text), meaning: { romaji: card.meaning, kana: card.meaning } };
  });
  const questions: PrivateQuestion[] = [
    ...(kana?.questions ?? []).map((q) => choice(q, KANA_ONLY, `${u}-kana`, "kana")),
    ...unit.questions.map((q) => choice(q, PLAIN, `${u}-${q.skill}`)),
    ...(kanji?.questions ?? []).map((q) => choice(q, PLAIN, `${u}-kanji`, "kanji")),
    ...unit.writing.map((w) => production(w, `${u}-writing`)),
    ...(kanji?.writing ?? []).map((w) => production(w, `${u}-kanji`, "kanji")),
  ];
  return {
    id, trackId: TRACK_ID, unit: number, kind: unit.kind, title: unit.title, canDo: PLAIN.inline(unit.canDo),
    notes, vocabulary,
    grammar: unit.grammar.map((g, i) => ({ id: `${u}-g${i + 1}`, title: PLAIN.inline(g.title), explanation: PLAIN.inline(g.explanation),
      examples: g.examples.map(([src, english]) => ({ ...PLAIN.said(src), english })) })),
    dialogue: unit.dialogue.map(([speaker, src, english]) => ({ ...PLAIN.said(src), speaker, english })),
    questions,
    speaking: { goal: PLAIN.inline(unit.speaking.goal), opener: { ...PLAIN.said(unit.speaking.opener[0]), english: unit.speaking.opener[1] }, prompts: unit.speaking.prompts.map(PLAIN.inline), casual: unit.speaking.casual ?? false },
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
  kana: "About an hour: a few new kana, then an everyday conversation to learn, drill, practise and speak.",
  study: "About an hour: notes, words and grammar, kanji of the day, then practice and speaking.",
  final: "The last day: a mock of every part of the N5 test.",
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
      ...tag(n.group),
    })),
    vocabulary: lesson.vocabulary.map((v) => ({ id: v.id, reading: v.text[script], meaning: v.meaning[script], audio: v.audio, ...tag(v.group) })),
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
