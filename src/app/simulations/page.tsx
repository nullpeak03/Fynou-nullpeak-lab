import type { Metadata } from "next";
import PortalHome from "@/components/portal/PortalHome";

export const metadata: Metadata = {
  title: "Simulation Portal · FYNOU",
  description:
    "NEB Virtual Physics Lab — search curriculum-mapped Grade 12 Physics simulations by code, formula or topic. Student and Teacher modes, no login, offline-ready.",
};

export default function SimulationsPortalPage() {
  return <PortalHome />;
}
