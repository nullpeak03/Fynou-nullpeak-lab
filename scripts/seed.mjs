/**
 * FYNOU Phase 0 seed: applies db/schema.sql to Neon and seeds the
 * curriculum taxonomy from data/curriculum.yml.
 * Usage: npm run seed   (requires DATABASE_URL in .env.local)
 * Idempotent: safe to re-run (upserts by id).
 */
import { readFileSync } from "node:fs";
import pg from "pg";
import yaml from "js-yaml";

function loadDatabaseUrl() {
  try {
    const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
    const m = env.match(/^DATABASE_URL="([^"]+)"/m) || env.match(/^DATABASE_URL=(.+)$/m);
    if (m) return m[1].trim();
  } catch { /* fall through to process.env */ }
  return process.env.DATABASE_URL;
}

const databaseUrl = loadDatabaseUrl();
if (!databaseUrl) {
  console.error("DATABASE_URL not found (set it in .env.local).");
  process.exit(1);
}

const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const data = yaml.load(readFileSync(new URL("../data/curriculum.yml", import.meta.url), "utf8"));
const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");

const pool = new pg.Pool({ connectionString: databaseUrl, ssl: { rejectUnauthorized: false } });
const client = await pool.connect();

let nodeCount = 0;
let simCount = 0;

async function upsertNode({ id, parentId, level, slug, title, sortOrder, sourceRef = null }) {
  nodeCount += 1;
  await client.query(
    `INSERT INTO curriculum_nodes (id, parent_id, level, slug, title, sort_order, source_ref)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     ON CONFLICT (id) DO UPDATE SET parent_id=EXCLUDED.parent_id, level=EXCLUDED.level,
       slug=EXCLUDED.slug, title=EXCLUDED.title, sort_order=EXCLUDED.sort_order,
       source_ref=EXCLUDED.source_ref`,
    [id, parentId, level, slug, title, sortOrder, sourceRef],
  );
}

try {
  await client.query("BEGIN");
  await client.query(schema);

  await upsertNode({ id: "grade-12", parentId: null, level: "class", slug: "grade-12", title: "Grade 12", sortOrder: 1 });
  await upsertNode({ id: "physics", parentId: "grade-12", level: "subject", slug: "physics", title: "Physics", sortOrder: 1 });

  for (const unit of data.units) {
    await upsertNode({
      id: unit.id, parentId: "physics", level: "unit",
      slug: slugify(unit.title), title: unit.title, sortOrder: unit.number,
    });
    for (const chapter of unit.chapters) {
      await upsertNode({
        id: chapter.id, parentId: unit.id, level: "chapter",
        slug: slugify(chapter.title), title: chapter.title, sortOrder: chapter.number,
      });
      const orderByParent = new Map();
      const nextOrder = (parent) => {
        const n = (orderByParent.get(parent) || 0) + 1;
        orderByParent.set(parent, n);
        return n;
      };
      for (const entry of chapter.entries) {
        if (entry.level === "section") {
          const topicId = `topic-${entry.number.replaceAll(".", "-")}`;
          await upsertNode({
            id: topicId, parentId: chapter.id,
            level: entry.simulation ? "subtopic" : "topic",
            slug: entry.slug, title: entry.title,
            sortOrder: nextOrder(chapter.id), sourceRef: `CDC contents §${entry.number}`,
          });
          if (entry.simulation) {
            simCount += 1;
            await client.query(
              `INSERT INTO simulations (id, node_id, component_key, renderer) VALUES ($1,$2,NULL,NULL)
               ON CONFLICT (id) DO NOTHING`,
              [`sim-${entry.number.replaceAll(".", "-")}`, topicId],
            );
          }
        } else {
          const parentNum = entry.number.split(".").slice(0, 2).join(".");
          const topicId = `topic-${parentNum.replaceAll(".", "-")}`;
          const subId = `subtopic-${entry.number.replaceAll(".", "-")}`;
          await upsertNode({
            id: subId, parentId: topicId, level: "subtopic",
            slug: entry.slug, title: entry.title,
            sortOrder: nextOrder(topicId), sourceRef: `CDC contents §${entry.number}`,
          });
          if (entry.simulation) {
            simCount += 1;
            await client.query(
              `INSERT INTO simulations (id, node_id, component_key, renderer) VALUES ($1,$2,NULL,NULL)
               ON CONFLICT (id) DO NOTHING`,
              [`sim-${entry.number.replaceAll(".", "-")}`, subId],
            );
          }
        }
      }
    }
  }

  await client.query("COMMIT");

  const nodes = await pool.query("SELECT count(*)::int AS n FROM curriculum_nodes");
  const sims = await pool.query("SELECT count(*)::int AS n FROM simulations");
  console.log(`Seed complete: upserted ${nodeCount} nodes, ${simCount} simulation rows.`);
  console.log(`DB totals: ${nodes.rows[0].n} curriculum_nodes, ${sims.rows[0].n} simulations.`);
} catch (err) {
  await client.query("ROLLBACK").catch(() => undefined);
  console.error("Seed failed:", err.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
