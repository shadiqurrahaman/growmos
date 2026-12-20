import { getDB } from "@/lib/db";

/**
 * Brain tables live in the same Neon database as the site, under a `brain_`
 * prefix. Migrations are idempotent and run once per server process.
 *
 * Change tracking: every write to brain_docs takes a new `rev` from
 * brain_rev_seq while holding a transaction-level advisory lock, so writes
 * commit in rev order. An agent that remembers the highest rev it has seen
 * can ask for "everything after rev N" and never miss a change.
 */
let ready: Promise<void> | null = null;

export async function ensureBrain() {
  const sql = getDB();
  if (!ready) {
    ready = migrate(sql).catch((err) => {
      ready = null; // retry on the next request
      throw err;
    });
  }
  await ready;
  return sql;
}

async function migrate(sql: ReturnType<typeof getDB>) {
  await sql`CREATE SEQUENCE IF NOT EXISTS brain_rev_seq`;

  await sql`
    CREATE TABLE IF NOT EXISTS brain_agents (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      key_hash TEXT NOT NULL UNIQUE,
      key_prefix TEXT NOT NULL,
      active BOOLEAN NOT NULL DEFAULT true,
      last_seen_at TIMESTAMPTZ,
      last_checkin_at TIMESTAMPTZ,
      last_report JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS brain_docs (
      path TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      tags TEXT[] NOT NULL DEFAULT '{}',
      version INTEGER NOT NULL DEFAULT 1,
      rev BIGINT NOT NULL,
      deleted BOOLEAN NOT NULL DEFAULT false,
      updated_by TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      search TSVECTOR GENERATED ALWAYS AS (
        setweight(to_tsvector('english', title), 'A') ||
        setweight(to_tsvector('english', replace(replace(path, '/', ' '), '-', ' ')), 'B') ||
        setweight(to_tsvector('english', content), 'C')
      ) STORED
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS brain_docs_rev_idx ON brain_docs (rev)`;
  await sql`CREATE INDEX IF NOT EXISTS brain_docs_search_idx ON brain_docs USING GIN (search)`;

  await sql`
    CREATE TABLE IF NOT EXISTS brain_doc_history (
      id BIGSERIAL PRIMARY KEY,
      path TEXT NOT NULL,
      version INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      deleted BOOLEAN NOT NULL DEFAULT false,
      changed_by TEXT NOT NULL,
      reason TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS brain_doc_history_path_idx ON brain_doc_history (path, id DESC)`;

  await sql`
    CREATE TABLE IF NOT EXISTS brain_proposals (
      id SERIAL PRIMARY KEY,
      agent_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      path TEXT,
      title TEXT,
      content TEXT,
      reason TEXT NOT NULL,
      base_version INTEGER,
      occurrences INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'pending',
      review_note TEXT,
      applied_path TEXT,
      reviewed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS brain_proposals_status_idx ON brain_proposals (status, id DESC)`;

  await sql`
    CREATE TABLE IF NOT EXISTS brain_decisions (
      id SERIAL PRIMARY KEY,
      agent_id TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open',
      result TEXT,
      created_by TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS brain_decisions_agent_idx ON brain_decisions (agent_id, status)`;

  await sql`
    CREATE TABLE IF NOT EXISTS brain_events (
      id BIGSERIAL PRIMARY KEY,
      actor TEXT NOT NULL,
      type TEXT NOT NULL,
      summary TEXT NOT NULL,
      data JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS brain_events_created_idx ON brain_events (id DESC)`;
}
