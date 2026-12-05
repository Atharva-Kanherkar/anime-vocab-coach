import { describe, expect, it } from "vitest";
import { STUDY_UNITS } from "./study";
import { CLIPS, LESSONS, LESSON_IDS, TRACK_ID, courseOutline, publicLesson } from "./course";
import { validScript } from "./domain";
import { render } from "./text";
import { courseRomajiWords } from "./tutor";

const KANA = /[ぁ-ゖァ-ヺ]/;
const KANJI = /[一-鿿㐀-䶿]/;
const kinds = LESSONS.map((l) => l.kind);

describe("N5 course map", () => {
  it("is one ordered course: kana first, then grammar and words, kanji, and the exam", () => {
    expect(LESSONS).toHaveLength(34);
    expect(LESSONS.length).toBe(STUDY_UNITS.length);
    expect(LESSONS.map((l) => l.unit)).toEqual(Array.from({ length: 34 }, (_, i) => i + 1));
    expect(LESSONS.map((l) => l.id)).toEqual(LESSONS.map((l) => `n5-study-u${String(l.unit).padStart(2, "0")}`));
    expect(kinds.slice(0, 8)).toEqual(Array(8).fill("kana"));
    expect(kinds.slice(26, 31)).toEqual(Array(5).fill("kanji"));
    expect(kinds.at(-1)).toBe("final");
    expect(kinds.filter((k) => k === "study")).toHaveLength(20);
    expect(LESSONS.every((l) => l.trackId === TRACK_ID)).toBe(true);
    const outline = courseOutline();
    expect(outline.trackId).toBe(TRACK_ID);
    expect(outline.units.map((u) => u.lessonId)).toEqual(LESSON_IDS);
    expect(outline.availableLessons).toEqual(LESSON_IDS);
    expect(outline.units.every((u) => u.episode === null)).toBe(true);
  });

  it("teaches hiragana before katakana, and both before any grammar unit", () => {
    expect(LESSONS.slice(0, 6).every((l) => l.title.startsWith("Hiragana"))).toBe(true);
    expect(LESSONS.slice(6, 8).every((l) => l.title.startsWith("Katakana"))).toBe(true);
    expect(LESSONS.findIndex((l) => l.kind === "study")).toBe(8);
  });

  it("reads only kana already taught in units 1 to 5", () => {
    const learned = new Set<string>();
    for (const [index, unit] of STUDY_UNITS.slice(0, 5).entries()) {
      for (const note of unit.notes ?? []) for (const row of note.table?.rows ?? []) for (const cell of row) for (const c of cell) if (KANA.test(c)) learned.add(c);
      for (const [src] of unit.vocabulary) if ([...src].length === 1) learned.add(src);
      const japanese = [
        ...unit.vocabulary.map(([src]) => src), ...unit.grammar.flatMap((g) => g.examples.map(([src]) => src)),
        ...unit.questions.flatMap((q) => [...(q.ja ? [q.ja] : []), ...(q.audio ? [q.audio] : []), ...(q.en ? [] : q.choices)]),
      ];
      for (const text of japanese) for (const c of text) if (KANA.test(c)) expect(learned.has(c), `unit ${index + 1}: ${c} in ${text}`).toBe(true);
    }
  });

  it("keeps lesson, objective and grammar ids unique, and links lessons in order", () => {
    expect(new Set(LESSON_IDS).size).toBe(LESSONS.length);
    const grammar = LESSONS.flatMap((l) => l.grammar.map((g) => g.id));
    expect(new Set(grammar).size).toBe(grammar.length);
    for (const lesson of LESSONS) for (const q of lesson.questions) expect(q.objectiveId).toMatch(/^s\d\d-/);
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

  it("has the planned amount of teaching and assessment for its kind", () => {
    expect(lesson.notes.length).toBeGreaterThanOrEqual(1);
    for (const note of lesson.notes) expect(note.body.length + (note.table ? 1 : 0)).toBeGreaterThanOrEqual(1);
    for (const g of lesson.grammar) expect(g.examples.length).toBeGreaterThanOrEqual(2);
    expect(lesson.grammar.length).toBeGreaterThanOrEqual(1);
    expect(lesson.grammar.length).toBeLessThanOrEqual(4);
    expect(lesson.vocabulary.length).toBeGreaterThanOrEqual(10);
    expect(lesson.vocabulary.length).toBeLessThanOrEqual(30);
    expect(choices).toHaveLength(lesson.kind === "final" ? 20 : 12);
    expect(writing).toHaveLength(lesson.kind === "final" ? 3 : lesson.kind === "kana" ? 0 : 2);
    if (lesson.kind === "study" || lesson.kind === "final") {
      expect(lesson.dialogue.length).toBeGreaterThanOrEqual(4);
      expect(lesson.dialogue.length).toBeLessThanOrEqual(6);
      expect(lesson.speaking.prompts.length).toBeGreaterThanOrEqual(2);
    }
    if (lesson.kind === "kanji") for (const v of lesson.vocabulary) expect(v.text.kana).toMatch(/^[一-鿿]+$/);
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

  it.runIf(lesson.kind === "kana")("shows kana in both display settings, with no kanji", () => {
    const romaji = publicLesson(lesson, "romaji");
    const kana = publicLesson(lesson, "kana");
    expect({ ...romaji, script: "kana" }).toEqual(kana);
    expect(JSON.stringify(kana)).not.toMatch(KANJI);
    for (const text of [...kana.vocabulary.map((v) => v.reading), ...kana.dialogue.map((d) => d.text), ...kana.grammar.flatMap((g) => g.examples.map((e) => e.text))])
      expect(validScript(text, "kana"), text).toBe(true);
  });

  it.runIf(lesson.kind !== "kana").each(["romaji", "kana"] as const)("keeps learner-facing Japanese in %s and English free of the other script", (script) => {
    const pub = publicLesson(lesson, script);
    const japanese = [
      ...(lesson.kind === "kanji" ? [] : pub.vocabulary.map((v) => v.reading)), ...pub.grammar.flatMap((g) => [g.example, ...g.examples.map((e) => e.text)]),
      ...pub.dialogue.map((d) => d.text), pub.speaking.opener.text, ...(pub.notes ?? []).flatMap((n) => n.examples.map((e) => e.text)),
      ...pub.questions.flatMap((q) => [...(q.text ? [q.text] : []), ...(q.choiceLanguage === "ja" ? q.choices!.map((c) => c.text) : [])]),
      ...lesson.questions.flatMap((q) => (q.kind === "production" ? q.references.map((r) => r[script]) : q.transcript ? [q.transcript[script]] : [])),
    ];
    for (const text of japanese) expect(validScript(text, script), text).toBe(true);
    const english = [
      pub.title, pub.canDo, pub.hook, pub.speaking.goal, ...pub.speaking.prompts, pub.speaking.opener.english,
      ...pub.vocabulary.map((v) => v.meaning), ...pub.grammar.flatMap((g) => [g.title, g.explanation, ...g.examples.map((e) => e.english)]),
      ...pub.dialogue.map((d) => d.english), ...pub.questions.map((q) => q.prompt),
      ...pub.questions.flatMap((q) => (q.choiceLanguage === "en" ? q.choices!.map((c) => c.text) : [])),
      ...lesson.questions.flatMap((q) => (q.kind === "choice" ? [q.explanation[script]] : [])),
      ...(pub.notes ?? []).flatMap((n) => [n.heading, ...n.body, ...(n.table ? [...n.table.head, ...n.table.rows.flat()] : []), ...(n.trap ? [n.trap] : []), ...n.examples.map((e) => e.english)]),
    ];
    // Kanji units and the mock test kanji in English-side text; everything else is kanji-free.
    const kanjiAllowed = lesson.kind === "kanji" || lesson.kind === "final";
    const romajiWords = courseRomajiWords();
    for (const text of english) {
      if (!kanjiAllowed) expect(KANJI.test(text), text).toBe(false);
      if (script === "romaji") expect(KANA.test(text), text).toBe(false);
      else expect(text.toLowerCase().split(/[^a-z']+/).filter((w) => romajiWords.has(w)), text).toEqual([]);
    }
    if (!kanjiAllowed) expect(JSON.stringify(pub)).not.toMatch(KANJI);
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
    const kanji = LESSONS.find((l) => l.kind === "kanji")!.vocabulary[0];
    expect(kanji.text.kana).toBe("一");
    expect(CLIPS.get(kanji.audio)).toBe("いち");
    expect(kanji.meaning).toEqual({ romaji: "one · ichi", kana: "one · いち" });
  });
});
