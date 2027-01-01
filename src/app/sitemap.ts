import type { MetadataRoute } from "next";
import { CHAPTER_ONE } from "@/lib/simulations";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://fynou-nullpeak-lab.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/simulations`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/curriculum`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/resources`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
  const simulations: MetadataRoute.Sitemap = CHAPTER_ONE.map((sim) => ({
    url: `${BASE_URL}/simulations/${sim.id}`,
    changeFrequency: "monthly",
    priority: 0.9,
  }));
  return [...staticRoutes, ...simulations];
}
