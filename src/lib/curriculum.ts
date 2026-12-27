import { CURRICULUM_DATA } from "./curriculum-data";

export interface CurriculumEntry {
  number: string;
  title: string;
  level: "section" | "subtopic";
  simulation: boolean;
  slug: string;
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

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function simHref(unit: CurriculumUnit, chapter: CurriculumChapter, entry: CurriculumEntry): string {
  return [
    "",
    slugify(CURRICULUM.class),
    slugify(CURRICULUM.subject),
    slugify(unit.title),
    slugify(chapter.title),
    entry.slug,
  ].join("/");
}

export interface FoundSimulation {
  unit: CurriculumUnit;
  chapter: CurriculumChapter;
  entry: CurriculumEntry;
  trail: string[];
}

export function findSimulation(
  unitSlug: string,
  chapterSlug: string,
  subtopicSlug: string,
): FoundSimulation | null {
  for (const unit of CURRICULUM.units) {
    if (slugify(unit.title) !== unitSlug) continue;
    for (const chapter of unit.chapters) {
      if (slugify(chapter.title) !== chapterSlug) continue;
      for (const entry of chapter.entries) {
        if (entry.simulation && entry.slug === subtopicSlug) {
          return {
            unit,
            chapter,
            entry,
            trail: [CURRICULUM.class, CURRICULUM.subject, unit.title, chapter.title, entry.title],
          };
        }
      }
    }
  }
  return null;
}

export const TOTAL_SIMULATIONS = CURRICULUM.units.reduce(
  (sum, u) => sum + u.chapters.reduce((s, c) => s + c.entries.filter((e) => e.simulation).length, 0),
  0,
);
