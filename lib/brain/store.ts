import type postgres from "postgres";
import { ensureBrain } from "./schema";
import { BrainError } from "./http";
import { newKey, type Agent } from "./auth";

type Tx = postgres.TransactionSql;

/** Serialises doc writes so revs are committed in order (see schema.ts). */
const DOC_WRITE_LOCK = 4_242_001;

// ── Types ─────────────────────────────────────────────────────────────────

export type DocSummary = {
  path: string;
  title: string;
  tags: string[];
  version: number;
  rev: number;
  updated_by: string;
  updated_at: string;
};
export type Doc = DocSummary & { content: string };

export type Proposal = {
  id: number;
  agent_id: string;
  kind: "change" | "gap";
  path: string | null;
  title: string | null;
  content: string | null;
  reason: string;
  base_version: number | null;
  occurrences: number;
  status: "pending" | "approved" | "rejected";
  review_note: string | null;
  applied_path: string | null;
  reviewed_at: string | null;
  created_at: string;
};

export type Decision = {
  id: number;
  agent_id: string;
  title: string;
  body: string;
  status: "open" | "acked" | "done" | "cancelled";
  result: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export const LIMITS = {
  title: 200,
  content: 100_000,
  reason: 2_000,
  question: 2_000,
  summary: 2_000,
  decisionBody: 10_000,
  result: 5_000,
};

// ── Paths ─────────────────────────────────────────────────────────────────

const DOC_PATH = /^[a-z0-9][a-z0-9-]*(\/[a-z0-9][a-z0-9-]*){0,3}\.md$/;

/** "Services/GTM Engineering" → "services/gtm-engineering.md". Throws if still invalid. */
export function normalizePath(input: unknown): string {
  if (typeof input !== "string" || !input.trim()) throw new BrainError(400, `"path" is required.`);
  let p = input.trim().toLowerCase().replace(/\\/g, "/").replace(/^\/+/, "").replace(/\s+/g, "-");
  if (!p.endsWith(".md")) p += ".md";
  if (!DOC_PATH.test(p)) {
    throw new BrainError(
      400,
      `Invalid path "${input}". Use up to 4 folders of lowercase letters, digits and dashes, e.g. "services/gtm-engineering.md".`,
    );
  }
  return p;
}

// ── Events ────────────────────────────────────────────────────────────────

async function logEvent(tx: Tx, actor: string, type: string, summary: string, data?: unknown) {
  await tx`
    INSERT INTO brain_events (actor, type, summary, data)
    VALUES (${actor}, ${type}, ${summary.slice(0, 500)}, ${data === undefined ? null : tx.json(data as postgres.JSONValue)})
  `;
}

export async function recentEvents(limit = 50) {
  const sql = await ensureBrain();
  return sql`SELECT id, actor, type, summary, created_at FROM brain_events ORDER BY id DESC LIMIT ${limit}`;
}

// ── Docs ──────────────────────────────────────────────────────────────────

export async function listDocs(prefix = ""): Promise<DocSummary[]> {
  const sql = await ensureBrain();
  const like = prefix ? `${prefix.toLowerCase().replace(/[%_\\]/g, "\\$&")}%` : "%";
  return sql<DocSummary[]>`
    SELECT path, title, tags, version, rev::int AS rev, updated_by, updated_at
    FROM brain_docs WHERE NOT deleted AND path LIKE ${like}
    ORDER BY path
  `;
}

export async function getDoc(path: string): Promise<Doc | null> {
  const sql = await ensureBrain();
  const rows = await sql<Doc[]>`
    SELECT path, title, content, tags, version, rev::int AS rev, updated_by, updated_at
    FROM brain_docs WHERE path = ${normalizePath(path)} AND NOT deleted
  `;
  return rows[0] ?? null;
}

export async function docHistory(path: string, limit = 20) {
  const sql = await ensureBrain();
  return sql`
    SELECT id, version, title, content, deleted, changed_by, reason, created_at
    FROM brain_doc_history WHERE path = ${normalizePath(path)}
    ORDER BY id DESC LIMIT ${limit}
  `;
}

/** Docs changed after `since` (a rev), oldest first, including deletions. */
export async function changesSince(since: number, limit = 200) {
  const sql = await ensureBrain();
  const rows = await sql<(Doc & { deleted: boolean })[]>`
    SELECT path, title, content, tags, version, rev::int AS rev, deleted, updated_by, updated_at
    FROM brain_docs WHERE rev > ${since}
    ORDER BY rev ASC LIMIT ${limit + 1}
  `;
  const more = rows.length > limit;
  const page = more ? rows.slice(0, limit) : rows;
  const cursor = page.length ? page[page.length - 1].rev : since;
  return {
    cursor,
    more,
    docs: page.map((d) =>
      d.deleted
        ? { path: d.path, deleted: true, rev: d.rev }
        : { path: d.path, title: d.title, content: d.content, tags: d.tags, version: d.version, rev: d.rev,
            updated_by: d.updated_by, updated_at: d.updated_at },
    ),
  };
}

export async function searchDocs(query: string, limit = 8) {
  const q = query.trim().slice(0, 300);
  if (!q) throw new BrainError(400, `"q" is required.`);
  const sql = await ensureBrain();
  const rows = await sql`
    SELECT path, title, version,
           ts_rank(search, query) AS score,
           ts_headline('english', content, query, 'MaxFragments=2, MaxWords=35, MinWords=12, FragmentDelimiter=" … "') AS snippet
    FROM brain_docs, websearch_to_tsquery('english', ${q}) AS query
    WHERE NOT deleted AND search @@ query
    ORDER BY score DESC LIMIT ${limit}
  `;
  if (rows.length) return rows;

  // Fallback for words full-text search drops (short words, codes, names).
  const like = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
  return sql`
    SELECT path, title, version, 0 AS score, left(content, 240) AS snippet
    FROM brain_docs
    WHERE NOT deleted AND (title ILIKE ${like} OR content ILIKE ${like})
    ORDER BY updated_at DESC LIMIT ${limit}
  `;
}

type WriteInput = {
  path: string;
  title: string;
  content: string;
  tags?: string[];
  by: string;
  reason?: string;
  /** If given, the write fails with 409 when the doc's version differs. 0 = must not exist yet. */
  expectedVersion?: number | null;
};

async function writeDocTx(tx: Tx, input: WriteInput) {
  const path = normalizePath(input.path);
  if (!input.title.trim()) throw new BrainError(400, `"title" is required.`);
  if (!input.content.trim()) throw new BrainError(400, `"content" is required.`);
  if (input.content.length > LIMITS.content) throw new BrainError(400, "Content is too long (max 100,000 characters).");

  await tx`SELECT pg_advisory_xact_lock(${DOC_WRITE_LOCK})`;
  const [current] = await tx<{ version: number; deleted: boolean }[]>`
    SELECT version, deleted FROM brain_docs WHERE path = ${path} FOR UPDATE
  `;
  if (input.expectedVersion !== undefined && input.expectedVersion !== null) {
    const actual = current && !current.deleted ? current.version : 0;
    if (actual !== input.expectedVersion) {
      throw new BrainError(409, `"${path}" changed since you read it (now version ${actual}). Read it again and retry.`);
    }
  }

  const tags = input.tags ?? [];
  const [doc] = await tx<DocSummary[]>`
    INSERT INTO brain_docs (path, title, content, tags, version, rev, deleted, updated_by, updated_at)
    VALUES (${path}, ${input.title.trim()}, ${input.content}, ${tags}, 1, nextval('brain_rev_seq'), false, ${input.by}, NOW())
    ON CONFLICT (path) DO UPDATE SET
      title = EXCLUDED.title, content = EXCLUDED.content, tags = EXCLUDED.tags,
      version = brain_docs.version + 1, rev = EXCLUDED.rev, deleted = false,
      updated_by = EXCLUDED.updated_by, updated_at = NOW()
    RETURNING path, title, tags, version, rev::int AS rev, updated_by, updated_at
  `;
  await tx`
    INSERT INTO brain_doc_history (path, version, title, content, changed_by, reason)
    VALUES (${path}, ${doc.version}, ${doc.title}, ${input.content}, ${input.by}, ${input.reason || null})
  `;
  await logEvent(tx, input.by, "doc_updated", `${current && !current.deleted ? "Updated" : "Created"} ${path} (v${doc.version})`);
  return doc;
}

export async function writeDoc(input: WriteInput) {
  const sql = await ensureBrain();
  return sql.begin((tx) => writeDocTx(tx, input));
}

export async function deleteDoc(pathInput: string, by: string, reason?: string) {
  const path = normalizePath(pathInput);
  const sql = await ensureBrain();
  return sql.begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(${DOC_WRITE_LOCK})`;
    const [doc] = await tx<{ version: number; title: string }[]>`
      UPDATE brain_docs SET deleted = true, version = version + 1, rev = nextval('brain_rev_seq'),
        updated_by = ${by}, updated_at = NOW()
      WHERE path = ${path} AND NOT deleted
      RETURNING version, title
    `;
    if (!doc) throw new BrainError(404, `No document at "${path}".`);
    await tx`
      INSERT INTO brain_doc_history (path, version, title, content, deleted, changed_by, reason)
      VALUES (${path}, ${doc.version}, ${doc.title}, '', true, ${by}, ${reason || null})
    `;
    await logEvent(tx, by, "doc_deleted", `Deleted ${path}`);
    return { path, deleted: true };
  });
}

/** Creates the given docs only where no doc (live or deleted) exists at that path yet. */
export async function seedDocs(docs: { path: string; title: string; content: string; tags: string[] }[]) {
  const sql = await ensureBrain();
  const existing = new Set((await sql<{ path: string }[]>`SELECT path FROM brain_docs`).map((r) => r.path));
  const created: string[] = [];
  for (const d of docs) {
    if (existing.has(d.path)) continue;
    await writeDoc({ ...d, by: "seed", reason: "Starter knowledge imported from the website", expectedVersion: 0 });
    created.push(d.path);
  }
  return { created, skipped: docs.length - created.length };
}

// ── Proposals (agents suggest, the admin approves) ─────────────────────────

export async function proposeChange(agentId: string, input: {
  path: string; title: string; content: string; reason: string; base_version: number | null;
}) {
  const path = normalizePath(input.path);
  if (!input.content.trim()) throw new BrainError(400, `"content" is required.`);
  if (input.content.length > LIMITS.content) throw new BrainError(400, "Content is too long (max 100,000 characters).");
  const sql = await ensureBrain();
  return sql.begin(async (tx) => {
    const [p] = await tx<{ id: number }[]>`
      INSERT INTO brain_proposals (agent_id, kind, path, title, content, reason, base_version)
      VALUES (${agentId}, 'change', ${path}, ${input.title}, ${input.content}, ${input.reason}, ${input.base_version})
      RETURNING id
    `;
    await logEvent(tx, agentId, "proposal_created", `Suggested a change to ${path}: ${input.reason}`);
    return { id: p.id, status: "pending" as const };
  });
}

/** A question the knowledge base couldn't answer. Repeats of the same pending question are counted, not duplicated. */
export async function reportGap(agentId: string, question: string, context: string) {
  const sql = await ensureBrain();
  return sql.begin(async (tx) => {
    const [existing] = await tx<{ id: number; occurrences: number }[]>`
      UPDATE brain_proposals SET occurrences = occurrences + 1, updated_at = NOW()
      WHERE id = (
        SELECT id FROM brain_proposals
        WHERE kind = 'gap' AND status = 'pending' AND lower(content) = lower(${question})
        ORDER BY id LIMIT 1
      )
      RETURNING id, occurrences
    `;
    if (existing) return { id: existing.id, status: "pending" as const, occurrences: existing.occurrences };

    const [p] = await tx<{ id: number }[]>`
      INSERT INTO brain_proposals (agent_id, kind, content, reason)
      VALUES (${agentId}, 'gap', ${question}, ${context || "No answer in the knowledge base."})
      RETURNING id
    `;
    await logEvent(tx, agentId, "gap_reported", `Knowledge gap: ${question}`);
    return { id: p.id, status: "pending" as const, occurrences: 1 };
  });
}

export async function listProposals(opts: { status?: string; agentId?: string; limit?: number } = {}) {
  const sql = await ensureBrain();
  const limit = opts.limit ?? 100;
  return sql<(Proposal & { current_version: number | null; current_content: string | null })[]>`
    SELECT p.*, d.version AS current_version, d.content AS current_content
    FROM brain_proposals p
    LEFT JOIN brain_docs d ON d.path = p.path AND NOT d.deleted
    WHERE (${opts.status ?? null}::text IS NULL OR p.status = ${opts.status ?? null})
      AND (${opts.agentId ?? null}::text IS NULL OR p.agent_id = ${opts.agentId ?? null})
    ORDER BY p.id DESC LIMIT ${limit}
  `;
}

export async function reviewProposal(id: number, action: "approve" | "reject", edits: {
  path?: string; title?: string; content?: string; note?: string;
}) {
  const sql = await ensureBrain();
  return sql.begin(async (tx) => {
    const [p] = await tx<Proposal[]>`SELECT * FROM brain_proposals WHERE id = ${id} FOR UPDATE`;
    if (!p) throw new BrainError(404, "Suggestion not found.");
    if (p.status !== "pending") throw new BrainError(409, `This suggestion was already ${p.status}.`);

    if (action === "reject") {
      await tx`
        UPDATE brain_proposals SET status = 'rejected', review_note = ${edits.note || null},
          reviewed_at = NOW(), updated_at = NOW()
        WHERE id = ${id}
      `;
      await logEvent(tx, "admin", "proposal_rejected", `Rejected suggestion #${id} from ${p.agent_id}`);
      return { id, status: "rejected" as const };
    }

    // Approve: the admin's edited version wins over what the agent sent.
    const path = edits.path || p.path;
    const content = edits.content ?? p.content ?? "";
    if (!path) throw new BrainError(400, "Choose where to save the answer (a document path).");
    if (!content.trim()) throw new BrainError(400, "Write the answer before approving.");
    const title = edits.title || p.title || path.split("/").pop()!.replace(/\.md$/, "").replace(/-/g, " ");

    const doc = await writeDocTx(tx, {
      path, title, content, by: `admin (suggested by ${p.agent_id})`,
      reason: p.kind === "gap" ? `Answers: ${p.content}` : p.reason,
    });
    await tx`
      UPDATE brain_proposals SET status = 'approved', review_note = ${edits.note || null},
        applied_path = ${doc.path}, reviewed_at = NOW(), updated_at = NOW()
      WHERE id = ${id}
    `;
    await logEvent(tx, "admin", "proposal_approved", `Approved suggestion #${id} from ${p.agent_id} → ${doc.path} (v${doc.version})`);
    return { id, status: "approved" as const, doc };
  });
}

// ── Decisions (instructions for agents) ───────────────────────────────────

export async function createDecision(target: string, title: string, body: string, by: string) {
  const sql = await ensureBrain();
  return sql.begin(async (tx) => {
    const agentIds = target === "all"
      ? (await tx<{ id: string }[]>`SELECT id FROM brain_agents WHERE active`).map((a) => a.id)
      : (await tx<{ id: string }[]>`SELECT id FROM brain_agents WHERE id = ${target}`).map((a) => a.id);
    if (!agentIds.length) throw new BrainError(400, target === "all" ? "There are no active agents yet." : `No agent "${target}".`);

    const created = [];
    for (const agentId of agentIds) {
      const [d] = await tx<Decision[]>`
        INSERT INTO brain_decisions (agent_id, title, body, created_by)
        VALUES (${agentId}, ${title}, ${body}, ${by}) RETURNING *
      `;
      created.push(d);
    }
    await logEvent(tx, by, "decision_created", `Decision for ${target}: ${title}`);
    return created;
  });
}

export async function agentDecisions(agentId: string) {
  const sql = await ensureBrain();
  return sql<Decision[]>`
    SELECT * FROM brain_decisions
    WHERE agent_id = ${agentId} AND status IN ('open', 'acked')
    ORDER BY id
  `;
}

export async function listDecisions(limit = 100) {
  const sql = await ensureBrain();
  return sql<Decision[]>`
    SELECT * FROM brain_decisions
    ORDER BY (status IN ('open', 'acked')) DESC, id DESC LIMIT ${limit}
  `;
}

/** Agents may ack or finish their own decisions; the admin (agentId null) may also cancel. */
export async function updateDecision(id: number, agentId: string | null, status: string, result: string) {
  const allowed = agentId ? ["acked", "done"] : ["cancelled", "open"];
  if (!allowed.includes(status)) throw new BrainError(400, `"status" must be one of: ${allowed.join(", ")}.`);
  const sql = await ensureBrain();
  return sql.begin(async (tx) => {
    const [d] = await tx<Decision[]>`
      UPDATE brain_decisions SET status = ${status}, result = COALESCE(${result || null}, result), updated_at = NOW()
      WHERE id = ${id} AND (${agentId}::text IS NULL OR agent_id = ${agentId})
      RETURNING *
    `;
    if (!d) throw new BrainError(404, "Decision not found.");
    await logEvent(tx, agentId ?? "admin", "decision_updated",
      `Decision #${id} (${d.title}) → ${status}${result ? `: ${result}` : ""}`);
    return d;
  });
}

// ── Agents ────────────────────────────────────────────────────────────────

export async function listAgents() {
  const sql = await ensureBrain();
  return sql`
    SELECT id, name, description, key_prefix, active, last_seen_at, last_checkin_at, last_report, created_at
    FROM brain_agents ORDER BY created_at
  `;
}

export async function createAgent(id: string, name: string, description: string) {
  const sql = await ensureBrain();
  const { key, hash, prefix } = newKey();
  return sql.begin(async (tx) => {
    const rows = await tx`
      INSERT INTO brain_agents (id, name, description, key_hash, key_prefix)
      VALUES (${id}, ${name}, ${description || null}, ${hash}, ${prefix})
      ON CONFLICT (id) DO NOTHING RETURNING id
    `;
    if (!rows[0]) throw new BrainError(409, `An agent with id "${id}" already exists.`);
    await logEvent(tx, "admin", "agent_created", `Added agent ${id}`);
    return { id, key };
  });
}

export async function rotateAgentKey(id: string) {
  const sql = await ensureBrain();
  const { key, hash, prefix } = newKey();
  return sql.begin(async (tx) => {
    const rows = await tx`UPDATE brain_agents SET key_hash = ${hash}, key_prefix = ${prefix} WHERE id = ${id} RETURNING id`;
    if (!rows[0]) throw new BrainError(404, `No agent "${id}".`);
    await logEvent(tx, "admin", "key_rotated", `New key for ${id}; the old key stopped working`);
    return { id, key };
  });
}

export async function setAgentActive(id: string, active: boolean) {
  const sql = await ensureBrain();
  return sql.begin(async (tx) => {
    const rows = await tx`UPDATE brain_agents SET active = ${active} WHERE id = ${id} RETURNING id`;
    if (!rows[0]) throw new BrainError(404, `No agent "${id}".`);
    await logEvent(tx, "admin", active ? "agent_enabled" : "agent_disabled", `${active ? "Enabled" : "Disabled"} agent ${id}`);
    return { id, active };
  });
}

// ── Check-in ──────────────────────────────────────────────────────────────

export type CheckinInput = {
  since: number;
  summary: string;
  metrics: Record<string, unknown> | null;
  gaps: { question: string; context: string }[];
};

/** One call per schedule tick: report status, send gaps, receive changed docs and open decisions. */
export async function checkin(agent: Agent, input: CheckinInput) {
  const sql = await ensureBrain();

  if (input.summary || input.metrics) {
    const report = { summary: input.summary || null, metrics: input.metrics, at: new Date().toISOString() };
    await sql.begin(async (tx) => {
      await tx`UPDATE brain_agents SET last_report = ${tx.json(report as postgres.JSONValue)} WHERE id = ${agent.id}`;
      if (input.summary) await logEvent(tx, agent.id, "report", input.summary, input.metrics ?? undefined);
    });
  }
  await sql`UPDATE brain_agents SET last_checkin_at = NOW() WHERE id = ${agent.id}`;

  const gapResults = [];
  for (const gap of input.gaps) gapResults.push(await reportGap(agent.id, gap.question, gap.context));

  const changes = await changesSince(input.since);
  const decisions = await agentDecisions(agent.id);
  const reviewed = await sql`
    SELECT id, kind, path, status, applied_path, review_note, reviewed_at FROM brain_proposals
    WHERE agent_id = ${agent.id} AND status <> 'pending' AND reviewed_at > NOW() - INTERVAL '7 days'
    ORDER BY reviewed_at DESC LIMIT 20
  `;

  return {
    agent: agent.id,
    server_time: new Date().toISOString(),
    cursor: changes.cursor,
    more: changes.more,
    docs: changes.docs,
    decisions,
    reviewed_suggestions: reviewed,
    gaps: gapResults,
  };
}

// ── Admin overview ────────────────────────────────────────────────────────

export async function overview() {
  const sql = await ensureBrain();
  const [counts] = await sql<{ docs: number; pending: number; open_decisions: number }[]>`
    SELECT
      (SELECT count(*)::int FROM brain_docs WHERE NOT deleted) AS docs,
      (SELECT count(*)::int FROM brain_proposals WHERE status = 'pending') AS pending,
      (SELECT count(*)::int FROM brain_decisions WHERE status IN ('open', 'acked')) AS open_decisions
  `;
  return {
    counts,
    agents: await listAgents(),
    proposals: await listProposals({ status: "pending" }),
    decisions: await listDecisions(),
    docs: await listDocs(),
    events: await recentEvents(),
  };
}
