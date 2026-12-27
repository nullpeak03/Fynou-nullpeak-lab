-- FYNOU initial schema (Phase 0). Applied by scripts/seed.mjs.
-- Source of truth for curriculum taxonomy; app ships a static snapshot
-- of this data for offline use (docs/02-architecture.md, ADR-002).

CREATE TABLE IF NOT EXISTS curriculum_nodes (
  id          TEXT PRIMARY KEY,
  parent_id   TEXT REFERENCES curriculum_nodes(id) ON DELETE CASCADE,
  level       TEXT NOT NULL CHECK (level IN ('class','subject','unit','chapter','topic','subtopic')),
  slug        TEXT NOT NULL,
  title       TEXT NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  source_ref  TEXT,
  UNIQUE (parent_id, slug)
);

CREATE TABLE IF NOT EXISTS simulations (
  id             TEXT PRIMARY KEY,
  node_id        TEXT NOT NULL UNIQUE REFERENCES curriculum_nodes(id) ON DELETE CASCADE,
  component_key  TEXT,
  renderer       TEXT,
  version        INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_curriculum_nodes_parent ON curriculum_nodes(parent_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_curriculum_nodes_level ON curriculum_nodes(level);
