/**
 * Portal hierarchy adapter (spec 07).
 * The verified flat `data/curriculum.yml` (CURRICULUM) is the single source of
 * truth; this module derives the nested Class → Subject → Unit → Chapter →
 * Topic → Simulation model used by the /simulations/class/... routes and the
 * client-side search index. No data is duplicated by hand.
 */
import { CURRICULUM, LIVE_SIMULATION_IDS, type CurriculumChapter } from "./curriculum";
import { CHAPTER_ONE } from "./simulations";

export type PortalStatus = "live" | "building" | "planned" | "soon";

export interface PortalSim {
  code: string;
  title: string;
  formula?: string;
  status: PortalStatus;
  href: string;
  cdcPages?: string;
  teacherTip?: string;
  topicCode: string;
  topicTitle: string;
}
export interface PortalTopic {
  code: string;
  title: string;
  sims: PortalSim[];
}
export interface PortalChapter {
  slug: string;
  number: number;
  title: string;
  status: PortalStatus;
  unitNumber: number;
  topics: PortalTopic[];
  sims: PortalSim[];
  liveCount: number;
  simCount: number;
  href: string;
}
export interface PortalUnit {
  slug: string;
  number: number;
  title: string;
  status: PortalStatus;
  chapters: PortalChapter[];
  href: string;
}
export interface PortalSubject {
  slug: string;
  label: string;
  status: PortalStatus;
  units: PortalUnit[];
  href: string;
}
export interface PortalClass {
  slug: string;
  label: string;
  board: string;
  status: PortalStatus;
  blurb: string;
  subjects: PortalSubject[];
  href: string;
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const GRADE = "grade-12";
const SUBJECT = "physics";
const subjectHref = `/simulations/class/${GRADE}/${SUBJECT}`;

function chapterStatus(number: number): PortalStatus {
  if (number === 1) return "live";
  if (number === 2) return "building";
  return "planned";
}

function buildTopics(chapter: CurriculumChapter, chapterSlug: string, unitSlug: string): {
  topics: PortalTopic[];
  sims: PortalSim[];
} {
  const parentTitle = new Map<string, string>();
  for (const e of chapter.entries) {
    if (e.level === "section" && !e.simulation) parentTitle.set(e.number, e.title);
  }

  const topics: PortalTopic[] = [];
  const topicIndex = new Map<string, PortalTopic>();
  const sims: PortalSim[] = [];

  for (const e of chapter.entries) {
    if (!e.simulation) continue;
    const parts = e.number.split(".");
    const topicCode = parts.length === 3 ? `${parts[0]}.${parts[1]}` : e.number;
    let topicTitle: string;
    if (parts.length === 2) {
      topicTitle = e.title; // section-level leaf (1.2, 1.5, 1.6)
    } else {
      topicTitle = parentTitle.get(topicCode) ?? topicCode;
    }

    let topic = topicIndex.get(topicCode);
    if (!topic) {
      topic = { code: topicCode, title: topicTitle, sims: [] };
      topicIndex.set(topicCode, topic);
      topics.push(topic);
    }

    const live = LIVE_SIMULATION_IDS.has(e.number);
    const chapterHref = `/simulations/class/${GRADE}/${SUBJECT}/${unitSlug}/${chapterSlug}`;
    const sim: PortalSim = {
      code: e.number,
      title: e.title,
      formula: CHAPTER_ONE.find((s) => s.id === e.number)?.formula,
      status: live ? "live" : "planned",
      href: live ? `/simulations/${e.number}` : chapterHref,
      cdcPages: e.cdc_pages,
      teacherTip: e.teacher_tip,
      topicCode,
      topicTitle,
    };
    topic.sims.push(sim);
    sims.push(sim);
  }
  return { topics, sims };
}

const units = CURRICULUM.units.map((u) => {
  const unitSlug = `unit-${u.number}-${slugify(u.title)}`;
  const unitHref = `${subjectHref}/${unitSlug}`;
  const chapters: PortalChapter[] = u.chapters.map((c) => {
    const chapterSlug = `ch-${c.number}-${slugify(c.title)}`;
    const href = `${unitHref}/${chapterSlug}`;
    const { topics, sims } = buildTopics(c, chapterSlug, unitSlug);
    return {
      slug: chapterSlug,
      number: c.number,
      title: c.title,
      status: chapterStatus(c.number),
      unitNumber: u.number,
      topics,
      sims,
      liveCount: sims.filter((s) => s.status === "live").length,
      simCount: sims.length,
      href,
    };
  });
  const unit: PortalUnit = {
    slug: unitSlug,
    number: u.number,
    title: u.title,
    status: u.number === 1 ? "live" : "planned",
    chapters,
    href: unitHref,
  };
  return unit;
});

const physicsSubject: PortalSubject = {
  slug: SUBJECT,
  label: "Physics",
  status: "live",
  units,
  href: subjectHref,
};

export const PORTAL_CLASSES: PortalClass[] = [
  {
    slug: GRADE,
    label: "Grade 12 (+2)",
    board: "NEB · CDC",
    status: "live",
    blurb: "Full NEB Grade 12 Physics — 5 units, 25 chapters, 186 mapped subtopics.",
    subjects: [physicsSubject],
    href: `/simulations/class/${GRADE}`,
  },
  {
    slug: "grade-11",
    label: "Grade 11 (+2)",
    board: "NEB · CDC",
    status: "soon",
    blurb: "Grade 11 Physics is next on the roadmap after the Grade 12 portal.",
    subjects: [],
    href: `/simulations/class/grade-11`,
  },
];

export function getPortalClass(slug: string): PortalClass | undefined {
  return PORTAL_CLASSES.find((c) => c.slug === slug);
}
export function getSubject(classSlug: string, subjectSlug: string): PortalSubject | undefined {
  return getPortalClass(classSlug)?.subjects.find((s) => s.slug === subjectSlug);
}
export function getUnit(classSlug: string, subjectSlug: string, unitSlug: string): PortalUnit | undefined {
  return getSubject(classSlug, subjectSlug)?.units.find((u) => u.slug === unitSlug);
}
export function getChapter(
  classSlug: string,
  subjectSlug: string,
  unitSlug: string,
  chapterSlug: string,
): PortalChapter | undefined {
  return getUnit(classSlug, subjectSlug, unitSlug)?.chapters.find((c) => c.slug === chapterSlug);
}

export interface SearchEntry {
  code: string;
  title: string;
  formula?: string;
  topicTitle: string;
  chapterTitle: string;
  unitTitle: string;
  status: PortalStatus;
  href: string;
}

/** Flat, serialisable index for the 100% client-side offline search. */
export const PORTAL_SEARCH_INDEX: SearchEntry[] = units.flatMap((u) =>
  u.chapters.flatMap((c) =>
    c.sims.map((s) => ({
      code: s.code,
      title: s.title,
      formula: s.formula,
      topicTitle: s.topicTitle,
      chapterTitle: c.title,
      unitTitle: u.title,
      status: s.status,
      href: s.href,
    })),
  ),
);
