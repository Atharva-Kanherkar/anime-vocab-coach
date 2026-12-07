import { describe, expect, it } from "vitest";
import { STUDY_UNITS } from "./study";
import type { N5Text } from "../../../shared/n5/contracts";
import { CLIPS, LESSONS, LESSON_IDS, TRACK_ID, courseOutline, publicLesson, type PrivateLesson } from "./course";
import { KANJI_DAYS } from "./kanji";
import { validScript } from "./domain";
import { render } from "./text";
import { courseRomajiWords } from "./tutor";

const KANA = /[ぁ-ゖァ-ヺ]/;
const KANJI = /[一-鿿㐀-䶿]/;
const kinds = LESSONS.map((l) => l.kind);

const pad = (n: number) => String(n).padStart(2, "0");
const days = (from: number, to: number) => LESSONS.slice(from - 1, to);

describe("N5 course map", () => {
  it("is 41 one-hour days: kana and conversation, then grammar with kanji, then the mock", () => {
    expect(LESSONS).toHaveLength(41);
    expect(LESSONS.length).toBe(STUDY_UNITS.length);
    expect(LESSONS.map((l) => l.unit)).toEqual(Array.from({ length: 41 }, (_, i) => i + 1));
    expect(LESSONS.map((l) => l.id)).toEqual(LESSONS.map((l) => `n5-day-${pad(l.unit)}`));
    expect(kinds.slice(0, 20)).toEqual(Array(20).fill("kana"));
    expect(kinds.slice(20, 40)).toEqual(Array(20).fill("study"));
    expect(kinds.at(-1)).toBe("final");
    expect(LESSONS.every((l) => l.trackId === TRACK_ID)).toBe(true);
    const outline = courseOutline();
    expect(outline.trackId).toBe(TRACK_ID);
    expect(outline.units.map((u) => u.lessonId)).toEqual(LESSON_IDS);
    expect(outline.availableLessons).toEqual(LESSON_IDS);
    expect(outline.units.every((u) => u.episode === null)).toBe(true);
  });

  it("teaches a few kana a day: hiragana on days 1 to 13, katakana on days 14 to 19", () => {
    const single = (l: PrivateLesson) => l.vocabulary.filter((v) => v.group === "kana" && [...v.text.kana].length === 1).map((v) => v.text.kana);
    for (const l of days(1, 9)) expect(single(l).length, l.id).toBeLessThanOrEqual(6);
    for (const l of days(1, 20)) expect(single(l).length, l.id).toBeLessThanOrEqual(12);
    for (const l of days(1, 13)) expect(single(l).join("")).toMatch(/^[ぁ-ゖ]*$/);
    for (const l of days(14, 19)) expect(single(l).join("")).toMatch(/^[ァ-ヺ]+$/);
    const hiragana = new Set(days(1, 9).flatMap(single));
    expect(hiragana.size).toBe(46);
    const katakana = new Set(days(14, 18).flatMap(single));
    expect(katakana.size).toBe(45); // all but ヲ, which is never used
    for (const l of days(1, 20)) {
      expect(l.vocabulary.filter((v) => v.group === "kana").length, l.id).toBeGreaterThanOrEqual(6);
      expect(l.vocabulary.filter((v) => !v.group).length, l.id).toBeGreaterThanOrEqual(8);
      expect(l.questions.filter((q) => q.group === "kana")).toHaveLength(6);
    }
  });

  it("teaches the N5 kanji about five a day on days 21 to 40, and nowhere else", () => {
    const kanji = (l: PrivateLesson) => l.vocabulary.filter((v) => v.group === "kanji").map((v) => v.text.kana);
    for (const l of days(21, 40)) {
      expect(kanji(l).length, l.id).toBeGreaterThanOrEqual(4);
      expect(kanji(l).length, l.id).toBeLessThanOrEqual(6);
      expect(l.questions.filter((q) => q.kind === "choice" && q.group === "kanji")).toHaveLength(3);
      expect(l.notes.filter((n) => n.group === "kanji")).toHaveLength(1);
    }
    const all = LESSONS.flatMap(kanji);
    expect(all).toHaveLength(102);
    expect(new Set(all).size).toBe(102);
    expect(KANJI_DAYS.flatMap((d) => d.rows.map(([k]) => k))).toEqual(all);
    for (const l of [...days(1, 20), LESSONS[40]]) expect(kanji(l)).toEqual([]);
    for (const l of days(21, 41)) expect(l.vocabulary.some((v) => v.group === "kana") || l.notes.some((n) => n.group === "kana") || l.questions.some((q) => q.group === "kana")).toBe(false);
  });

  it("reads only kana already taught, day by day", () => {
    const learned = new Set<string>();
    for (const [index, unit] of STUDY_UNITS.slice(0, 20).entries()) {
      const block = unit.kana!;
      for (const note of block.notes) for (const row of note.table?.rows ?? []) for (const cell of row) for (const c of cell) if (KANA.test(c)) learned.add(c);
      for (const [src] of block.cards) if ([...src].length === 1) learned.add(src);
      const japanese = [
        ...block.cards.map(([src]) => src), ...block.notes.flatMap((n) => (n.examples ?? []).map(([src]) => src)),
        ...block.questions.flatMap((q) => [...(q.ja ? [q.ja] : []), ...(q.audio ? [q.audio] : []), ...(q.en ? [] : q.choices)]),
      ];
      for (const text of japanese) for (const c of text) if (KANA.test(c)) expect(learned.has(c), `day ${index + 1}: ${c} in ${text}`).toBe(true);
    }
  });

  it("keeps lesson, objective and grammar ids unique, and links lessons in order", () => {
    expect(new Set(LESSON_IDS).size).toBe(LESSONS.length);
    const grammar = LESSONS.flatMap((l) => l.grammar.map((g) => g.id));
    expect(new Set(grammar).size).toBe(grammar.length);
    const units = new Set(LESSONS.map((l) => `s${pad(l.unit)}`));
    for (const lesson of LESSONS) for (const q of lesson.questions) {
      expect(q.objectiveId).toMatch(/^s\d\d-(vocabulary|grammar|reading|listening|writing|kana|kanji)$/);
      expect(units.has(q.objectiveId.slice(0, 3)), q.objectiveId).toBe(true);
    }
    LESSONS.forEach((lesson, i) => {
      const pub = publicLesson(lesson, "romaji");
      expect(pub.previousLessonId).toBe(LESSONS[i - 1]?.id ?? null);
      expect(pub.nextLessonId).toBe(LESSONS[i + 1]?.id ?? null);
      expect(pub).toMatchObject({ episodeId: null, episode: null, watchLinks: [], summary: null, summarySource: null });
    });
  });
});

describe.each(LESSONS.map((l) => [l.id, l] as const))("lesson %s", (_id, lesson) => {
  const choices = lesson.questions.filter((q) => q.kind === "choice");
  const writing = lesson.questions.filter((q) => q.kind === "production");

  it("has about an hour of teaching and assessment", () => {
    expect(lesson.notes.length).toBeGreaterThanOrEqual(1);
    for (const note of lesson.notes) expect(note.body.length + (note.table ? 1 : 0)).toBeGreaterThanOrEqual(1);
    for (const g of lesson.grammar) expect(g.examples.length).toBeGreaterThanOrEqual(2);
    expect(lesson.grammar.length).toBeGreaterThanOrEqual(1);
    expect(lesson.grammar.length).toBeLessThanOrEqual(4);
    expect(lesson.vocabulary.length).toBeGreaterThanOrEqual(10);
    expect(lesson.vocabulary.length).toBeLessThanOrEqual(36);
    expect(choices).toHaveLength(lesson.kind === "final" ? 20 : lesson.kind === "kana" ? 12 : 15);
    if (lesson.kind === "final") expect(writing).toHaveLength(3);
    else if (lesson.kind === "kana") expect(writing).toHaveLength(2);
    else expect(writing.length).toBeGreaterThanOrEqual(2);
    expect(writing.length).toBeLessThanOrEqual(3);
    expect(lesson.dialogue.length).toBeGreaterThanOrEqual(4);
    expect(lesson.dialogue.length).toBeLessThanOrEqual(6);
    expect(lesson.speaking.prompts.length).toBeGreaterThanOrEqual(2);
    for (const v of lesson.vocabulary) if (v.group === "kanji") expect(v.text.kana).toMatch(/^[一-鿿]+$/);
  });

  it("has unique ids and exactly one correct, distinct choice per question", () => {
    expect(new Set(lesson.questions.map((q) => q.id)).size).toBe(lesson.questions.length);
    expect(new Set(lesson.vocabulary.map((v) => v.id)).size).toBe(lesson.vocabulary.length);
    expect(lesson.vocabulary.every((v) => v.id.length > 0)).toBe(true);
    for (const q of choices) {
      expect(q.choices).toHaveLength(3);
      expect(q.choices.map((c) => c.id)).toEqual(["a", "b", "c"]);
      expect(q.choices.filter((c) => c.id === q.correctOption)).toHaveLength(1);
      for (const script of ["romaji", "kana"] as const) expect(new Set(q.choices.map((c) => c.text[script].toLowerCase())).size).toBe(3);
      if (q.skill === "listening") expect(q.audio).toMatch(/^[0-9a-f]{16}$/);
      if (q.choiceLanguage === "en") for (const c of q.choices) expect(KANA.test(c.text.romaji)).toBe(false);
    }
    for (const w of writing) expect(w.references.length).toBeGreaterThanOrEqual(1);
  });

  it("does not always put the correct answer in the same position", () => {
    expect(new Set(choices.map((q) => q.correctOption)).size).toBeGreaterThan(1);
  });

  it("shows kana of the day in kana in both display settings, with no kanji", () => {
    const texts: N5Text[] = [];
    for (const v of lesson.vocabulary) if (v.group === "kana") { texts.push(v.text, v.meaning); expect(validScript(v.text.kana, "kana"), v.text.kana).toBe(true); }
    for (const n of lesson.notes) if (n.group === "kana") texts.push(n.heading, ...n.body, ...(n.table ? [...n.table.head, ...n.table.rows.flat()] : []), ...(n.trap ? [n.trap] : []), ...n.examples.map((e) => e.text));
    for (const q of lesson.questions) if (q.group === "kana" && q.kind === "choice") {
      texts.push(q.prompt, q.explanation, ...(q.text ? [q.text] : []), ...(q.transcript ? [q.transcript] : []), ...q.choices.map((c) => c.text));
      if (q.choiceLanguage === "ja") for (const c of q.choices) expect(validScript(c.text.kana, "kana")).toBe(true);
    }
    for (const text of texts) {
      expect(text.romaji, text.kana).toBe(text.kana);
      expect(KANJI.test(text.kana), text.kana).toBe(false);
    }
    const pub = publicLesson(lesson, "romaji");
    expect(pub.vocabulary.map((v) => v.group)).toEqual(lesson.vocabulary.map((v) => v.group));
    expect((pub.notes ?? []).map((n) => n.group)).toEqual(lesson.notes.map((n) => n.group));
  });

  it.each(["romaji", "kana"] as const)("keeps everything else in %s, and its English free of the other script", (script) => {
    const final = lesson.kind === "final";
    const japanese: string[] = [];
    // Kanji may appear only in kanji of the day and the mock test.
    const english: { text: string; kanji: boolean }[] = [];
    const say = (text: N5Text) => japanese.push(text[script]);
    const tell = (text: string, kanji = final) => english.push({ text, kanji });
    for (const v of lesson.vocabulary) {
      if (v.group === "kana") continue;
      if (v.group !== "kanji") say(v.text);
      tell(v.meaning[script], final || v.group === "kanji");
    }
    for (const n of lesson.notes) {
      if (n.group === "kana") continue;
      const ok = final || n.group === "kanji";
      for (const t of [n.heading, ...n.body, ...(n.table ? [...n.table.head, ...n.table.rows.flat()] : []), ...(n.trap ? [n.trap] : [])]) tell(t[script], ok);
      for (const e of n.examples) { say(e.text); tell(e.english, ok); }
    }
    for (const g of lesson.grammar) { tell(g.title[script]); tell(g.explanation[script]); for (const e of g.examples) { say(e.text); tell(e.english); } }
    for (const d of lesson.dialogue) { say(d.text); tell(d.english); }
    say(lesson.speaking.opener.text); tell(lesson.speaking.opener.english); tell(lesson.speaking.goal[script]);
    for (const p of lesson.speaking.prompts) tell(p[script]);
    for (const q of lesson.questions) {
      if (q.group === "kana") continue;
      const ok = final || q.group === "kanji";
      tell(q.prompt[script], ok);
      if (q.kind === "production") { q.references.forEach(say); continue; }
      tell(q.explanation[script], ok);
      if (q.text) say(q.text);
      if (q.transcript) say(q.transcript);
      for (const c of q.choices) if (q.choiceLanguage === "ja") say(c.text); else tell(c.text[script], ok);
    }
    const pub = publicLesson(lesson, script);
    tell(pub.title); tell(pub.canDo); tell(pub.hook);
    for (const text of japanese) expect(validScript(text, script), text).toBe(true);
    const romajiWords = courseRomajiWords();
    for (const { text, kanji } of english) {
      if (!kanji) expect(KANJI.test(text), text).toBe(false);
      if (script === "romaji") expect(KANA.test(text), text).toBe(false);
      else expect(text.toLowerCase().split(/[^a-z']+/).filter((w) => romajiWords.has(w)), text).toEqual([]);
    }
  });
});

describe("audio clips", () => {
  it("registers every clip referenced by a lesson, with kana-only speech", () => {
    const referenced = new Set<string>();
    for (const lesson of LESSONS) {
      for (const v of lesson.vocabulary) referenced.add(v.audio);
      for (const g of lesson.grammar) for (const e of g.examples) referenced.add(e.audio);
      for (const d of lesson.dialogue) referenced.add(d.audio);
      for (const n of lesson.notes) for (const e of n.examples) referenced.add(e.audio);
      referenced.add(lesson.speaking.opener.audio);
      for (const q of lesson.questions) if (q.kind === "choice" && q.audio) referenced.add(q.audio);
    }
    for (const id of referenced) {
      expect(CLIPS.has(id), id).toBe(true);
      expect(validScript(CLIPS.get(id)!, "kana")).toBe(true);
      expect(CLIPS.get(id)).not.toContain(" ");
    }
    expect(CLIPS.size).toBe(referenced.size);
  });

  it("never reuses a vocabulary clip id for a listening question", () => {
    const vocabulary = new Set(LESSONS.flatMap((l) => l.vocabulary.map((v) => v.audio)));
    const examples = new Set(LESSONS.flatMap((l) => [...l.dialogue.map((d) => d.audio), ...l.grammar.flatMap((g) => g.examples.map((e) => e.audio))]));
    for (const lesson of LESSONS) for (const q of lesson.questions) if (q.kind === "choice" && q.audio) {
      expect(vocabulary.has(q.audio)).toBe(false);
      expect(examples.has(q.audio)).toBe(false);
    }
  });

  it("speaks the same kana the learner reads, and a kanji card speaks its reading", () => {
    expect(CLIPS.get(LESSONS[0].vocabulary[0].audio)).toBe(render("あ").kana);
    const kanji = LESSONS[20].vocabulary.find((v) => v.group === "kanji")!;
    expect(kanji.text.kana).toBe("一");
    expect(CLIPS.get(kanji.audio)).toBe("いち");
    expect(kanji.meaning).toEqual({ romaji: "one · ichi", kana: "one · いち" });
  });
});
