"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PORTAL_SEARCH_INDEX, type PortalStatus } from "@/lib/portal";

export function StatusBadge({ status }: { status: PortalStatus }) {
  const map: Record<PortalStatus, { label: string; cls: string }> = {
    live: { label: "LIVE", cls: "is-live" },
    building: { label: "BUILDING", cls: "is-building" },
    planned: { label: "PLANNED", cls: "is-planned" },
    soon: { label: "SOON", cls: "is-planned" },
  };
  const item = map[status];
  return <span className={`status-badge ${item.cls}`}>{item.label}</span>;
}

export interface Crumb {
  label: string;
  href?: string;
}

export function PortalCrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="portal-crumbs" aria-label="Portal breadcrumb">
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <span key={`${item.label}-${i}`} className="portal-crumb">
            {item.href && !last ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <b aria-current={last ? "page" : undefined}>{item.label}</b>
            )}
            {!last ? <span className="portal-crumb-sep">/</span> : null}
          </span>
        );
      })}
    </nav>
  );
}

/** 100% client-side search over all 186 entries — works offline after load. */
export function PortalSearch() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 1) return [];
    return PORTAL_SEARCH_INDEX.filter((e) =>
      [e.code, e.title, e.formula ?? "", e.topicTitle, e.chapterTitle, e.unitTitle]
        .join(" ")
        .toLowerCase()
        .includes(q),
    ).slice(0, 9);
  }, [query]);

  return (
    <div className="portal-search">
      <div className="portal-search-box">
        <span className="portal-search-icon" aria-hidden="true">⌕</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by topic, formula, or code — e.g. 1.7.3, torque, Iω"
          aria-label="Search simulations by topic, formula or code"
        />
        {query ? (
          <button type="button" className="portal-search-clear" aria-label="Clear search" onClick={() => setQuery("")}>
            ✕
          </button>
        ) : null}
      </div>
      {query.trim() ? (
        <div className="portal-search-results" role="listbox" aria-label="Search results">
          {results.length === 0 ? (
            <p className="portal-search-empty">No match — try a code like 1.5 or a word like “energy”.</p>
          ) : (
            results.map((r) => (
              <Link key={`${r.code}-${r.chapterTitle}`} href={r.href} className="portal-search-result" role="option">
                <span className="portal-search-code">{r.code}</span>
                <span className="portal-search-main">
                  <b>{r.title}</b>
                  <small>{r.unitTitle} · {r.chapterTitle}{r.formula ? ` · ${r.formula}` : ""}</small>
                </span>
                <StatusBadge status={r.status} />
              </Link>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
