/**
 * The N5 course, day by day, about an hour each. Day numbers come from position here,
 * so moving a day renumbers it. The learner already knows the old course's units 1-5
 * (in romaji), so nothing below re-teaches them.
 *
 * Days 1-20 teach a few kana and one everyday conversation each. Days 21-40 teach the
 * N5 grammar and words, each with about five kanji of the day. Day 41 is the mock test.
 */
import type { UnitSource } from "./curriculum";
import { DAYS } from "./days";
import { KANJI_DAYS } from "./kanji";
import { STUDY_A } from "./study-a";
import { STUDY_B } from "./study-b";
import { STUDY_C } from "./study-c";
import { FOOD, HOME, PEOPLE, VERBS, WEATHER } from "./words";

const [numbers, verbs, adjectives, particles, teForm] = STUDY_A;
const [plain, wants, time, comparing, reasons, questions] = STUDY_B;
const [giving, town, reading, listening, final] = STUDY_C;

const GRAMMAR_DAYS: UnitSource[] = [
  numbers, verbs, FOOD, adjectives, HOME, particles, teForm, PEOPLE, plain, // 21-29
  wants, town, time, WEATHER, comparing, reasons, questions, giving, VERBS, // 30-38
  reading, listening, // 39-40
];
if (GRAMMAR_DAYS.length !== KANJI_DAYS.length) throw new Error("Every grammar day needs its kanji of the day");

export const STUDY_UNITS: readonly UnitSource[] = [
  ...DAYS, // 1-20: kana of the day + an everyday conversation
  ...GRAMMAR_DAYS.map((unit, i) => ({ ...unit, kanji: KANJI_DAYS[i] })), // 21-40
  final, // 41
];
