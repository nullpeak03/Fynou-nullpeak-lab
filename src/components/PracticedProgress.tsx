"use client";

import { usePracticed } from "@/lib/progress";

/** Local-only completion bar derived from the device's practiced_sims list. */
export default function PracticedProgress({ codes }: { codes: string[] }) {
  const { ids } = usePracticed();
  const done = codes.filter((code) => ids.includes(code)).length;
  const pct = codes.length ? Math.round((done / codes.length) * 100) : 0;
  return (
    <div className="practiced-progress" title={`${done} of ${codes.length} marked practiced on this device`}>
      <div className="pp-track" aria-hidden="true">
        <div className="pp-fill" style={{ width: `${pct}%` }} />
      </div>
      <span>{done}/{codes.length} practiced</span>
    </div>
  );
}
