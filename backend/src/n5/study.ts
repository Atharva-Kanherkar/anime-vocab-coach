/** The anime-free N5 study track: original practice units in the same notation as the Your Lie in April track. */
import type { UnitSource } from "./curriculum";
import { STUDY_A } from "./study-a";
import { STUDY_B } from "./study-b";
import { STUDY_C } from "./study-c";

export const STUDY_UNITS: UnitSource[] = [...STUDY_A, ...STUDY_B, ...STUDY_C];
