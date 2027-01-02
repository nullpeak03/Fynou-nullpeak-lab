import { CURRICULUM_DATA } from "./curriculum-data";

export interface CurriculumEntry {
  number: string;
  title: string;
  level: "section" | "subtopic";
  simulation: boolean;
  slug: string;
  cdc_pages?: string;
  teacher_tip?: string;
}
export interface CurriculumChapter {
  id: string;
  number: number;
  title: string;
  entries: CurriculumEntry[];
}
export interface CurriculumUnit {
  id: string;
  number: number;
  title: string;
  chapters: CurriculumChapter[];
}
export interface Curriculum {
  class: string;
  subject: string;
  units: CurriculumUnit[];
}

export const CURRICULUM = CURRICULUM_DATA as unknown as Curriculum;

/** Chapter 1 leaf numbers that have a live /simulations/[id] page. */
export const LIVE_SIMULATION_IDS = new Set([
  "1.1.1", "1.2", "1.3.1", "1.4.1", "1.5", "1.6", "1.7.1", "1.7.2", "1.7.3",
]);

export function isLiveSimulation(number: string): boolean {
  return LIVE_SIMULATION_IDS.has(number);
}

export interface CurriculumLocation {
  unit: CurriculumUnit;
  chapter: CurriculumChapter;
  entry: CurriculumEntry;
}

/** Find a leaf/section by its textbook number anywhere in the tree. */
export function findByNumber(number: string): CurriculumLocation | null {
  for (const unit of CURRICULUM.units) {
    for (const chapter of unit.chapters) {
      const entry = chapter.entries.find((e) => e.number === number);
      if (entry) return { unit, chapter, entry };
    }
  }
  return null;
}

export function chapterSimulationCount(chapter: CurriculumChapter): number {
  return chapter.entries.filter((e) => e.simulation).length;
}
