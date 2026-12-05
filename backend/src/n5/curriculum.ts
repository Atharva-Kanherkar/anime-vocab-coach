/**
 * Source shapes for the N5 course units in ./kana.ts, ./study-*.ts, ./words.ts and ./kanji.ts.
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
 * kana: teaches hiragana or katakana. Every field shows kana whatever the learner's
 * display setting, romaji appears only as a pronunciation guide in English text,
 * and there are no typed answers or speaking.
 * kanji: teaches N5 kanji. Kanji may appear in English-side text (prompts,
 * meanings, notes, English choices); Japanese sentences stay kana or romaji.
 */
export type UnitKind = "kana" | "study" | "kanji" | "final";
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
export interface UnitSource {
  title: string;
  canDo: string;
  /**
   * [src, meaning] for a word. Kanji units add the written form: [src, meaning, kanji].
   * The card then shows the kanji, plays src, and its meaning adds the reading.
   */
  vocabulary: ([src: string, meaning: string] | [src: string, meaning: string, kanji: string])[];
  grammar: { title: string; explanation: string; examples: [src: string, english: string][] }[];
  dialogue: [speaker: "A" | "B", src: string, english: string][];
  questions: ChoiceSource[];
  writing: WritingSource[];
  speaking: { goal: string; opener: [src: string, english: string]; prompts: string[]; casual?: boolean };
  kind: UnitKind;
  /** Detailed teaching notes shown before the words. */
  notes?: NoteSource[];
}

export const P = (id: string, skill: Skill, prompt: string, choices: string[], explain: string, extra: Partial<ChoiceSource> = {}): ChoiceSource =>
  ({ id, skill, prompt, choices, explain, ...extra });
export const W = (id: string, prompt: string, references: string[], objective?: string): WritingSource => ({ id, prompt, references, ...(objective ? { objective } : {}) });
