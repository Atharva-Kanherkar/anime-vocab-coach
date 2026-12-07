/**
 * Source shapes for the N5 course days in ./days.ts, ./study-*.ts, ./words.ts and ./kanji.ts.
 *
 * Every Japanese string uses the source notation in ./text.ts and renders to romaji
 * or kana: spaces between phrases, _ between words, ^ before a name. Example
 * sentences, dialogues and questions are original practice material. The content
 * is unreviewed: no Japanese educator has signed it off yet.
 *
 * In a choice question, the first choice is correct; the builder shuffles
 * choices deterministically.
 */
export type Skill = "vocabulary" | "grammar" | "reading" | "listening";
/**
 * kana: days 1-20, a few new kana (see KanaBlock) plus an everyday conversation.
 * study: a grammar or word day, with kanji of the day (see KanjiBlock).
 * final: the mock test.
 */
export type UnitKind = "kana" | "study" | "final";
export interface ChoiceSource {
  id: string; skill: Skill; prompt: string; choices: string[]; explain: string;
  /** Japanese shown with the prompt (reading passages, "what does X mean?"). */
  ja?: string;
  /** Japanese played as audio; its transcript is revealed only in review. */
  audio?: string;
  /** Choices are English rather than Japanese. */
  en?: boolean;
  /** Objective override, e.g. a cumulative item reviewing an earlier unit. */
  objective?: string;
}
export interface WritingSource { id: string; prompt: string; references: string[]; objective?: string }
/** A longer teaching note: English with embedded kana, an optional table, examples and a trap. */
export interface NoteSource {
  heading: string;
  body: string[];
  table?: { head: string[]; rows: string[][] };
  examples?: [src: string, english: string][];
  /** A common wrong belief, then the correction. */
  trap?: string;
}
/**
 * Kana of the day. Every part shows kana whatever the learner's display setting, and
 * romaji appears only as a pronunciation guide in English text. Japanese here uses
 * only kana taught on this day or earlier.
 */
export interface KanaBlock {
  notes: NoteSource[];
  cards: [src: string, meaning: string][];
  questions: ChoiceSource[];
}
export type KanjiRow = [kanji: string, meaning: string, readings: string, word: string];
/**
 * Kanji of the day. Kanji may appear in this block's English-side text (prompts,
 * meanings, notes, English choices); its Japanese stays in the learner's script.
 * A card is [reading, meaning, kanji]: it shows the kanji, plays the reading, and
 * its meaning adds the reading.
 */
export interface KanjiBlock {
  body: string[];
  rows: KanjiRow[];
  trap?: string;
  cards: [src: string, meaning: string, kanji: string][];
  questions: ChoiceSource[];
  writing: WritingSource[];
}
export interface UnitSource {
  title: string;
  canDo: string;
  vocabulary: [src: string, meaning: string][];
  grammar: { title: string; explanation: string; examples: [src: string, english: string][] }[];
  dialogue: [speaker: "A" | "B", src: string, english: string][];
  questions: ChoiceSource[];
  writing: WritingSource[];
  speaking: { goal: string; opener: [src: string, english: string]; prompts: string[]; casual?: boolean };
  kind: UnitKind;
  /** Detailed teaching notes shown before the words. */
  notes?: NoteSource[];
  kana?: KanaBlock;
  kanji?: KanjiBlock;
}

export const P = (id: string, skill: Skill, prompt: string, choices: string[], explain: string, extra: Partial<ChoiceSource> = {}): ChoiceSource =>
  ({ id, skill, prompt, choices, explain, ...extra });
export const W = (id: string, prompt: string, references: string[], objective?: string): WritingSource => ({ id, prompt, references, ...(objective ? { objective } : {}) });
