/**
 * The N5 course, in order. Unit numbers come from position here, so moving a unit
 * renumbers it. The learner already knows the old course's units 1-5 (in romaji), so
 * nothing below re-teaches them: units 1-8 teach the scripts by reading those words.
 */
import type { UnitSource } from "./curriculum";
import { KANA } from "./kana";
import { KANJI } from "./kanji";
import { STUDY_A } from "./study-a";
import { STUDY_B } from "./study-b";
import { STUDY_C } from "./study-c";
import { FOOD, HOME, PEOPLE, VERBS, WEATHER } from "./words";

const [numbers, verbs, adjectives, particles, teForm] = STUDY_A;
const [plain, wants, time, comparing, reasons, questions] = STUDY_B;
const [giving, town, reading, listening, final] = STUDY_C;

export const STUDY_UNITS: readonly UnitSource[] = [
  ...KANA, // 1-8: hiragana and katakana from scratch
  numbers, verbs, FOOD, adjectives, HOME, particles, teForm, PEOPLE, plain, // 9-17
  wants, town, time, WEATHER, comparing, reasons, questions, giving, VERBS, // 18-26
  ...KANJI, // 27-31
  reading, listening, final, // 32-34
];
