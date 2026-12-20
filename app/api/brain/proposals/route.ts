import { requireAgent } from "@/lib/brain/auth";
import { BrainError, handle, json, optInt, readJson, str } from "@/lib/brain/http";
import { LIMITS, listProposals, proposeChange, reportGap } from "@/lib/brain/store";

export const dynamic = "force-dynamic";

/**
 * POST /api/brain/proposals
 *   { kind: "change", path, title, content, reason, base_version? }  → suggest a document change
 *   { kind: "gap", question, context? }                              → report a missing answer
 * Nothing goes live until the admin approves it at /admin/brain.
 */
export async function POST(req: Request) {
  return handle(async () => {
    const agent = await requireAgent(req);
    const body = await readJson(req);

    if (body.kind === "gap") {
      const result = await reportGap(
        agent.id,
        str(body.question, "question", { max: LIMITS.question, required: true }),
        str(body.context, "context", { max: LIMITS.reason }),
      );
      return json(result, 201);
    }
    if (body.kind === "change") {
      const result = await proposeChange(agent.id, {
        path: str(body.path, "path", { max: 200, required: true }),
        title: str(body.title, "title", { max: LIMITS.title, required: true }),
        content: str(body.content, "content", { max: LIMITS.content, required: true }),
        reason: str(body.reason, "reason", { max: LIMITS.reason, required: true }),
        base_version: optInt(body.base_version, "base_version"),
      });
      return json(result, 201);
    }
    throw new BrainError(400, `"kind" must be "change" or "gap".`);
  });
}

/** GET /api/brain/proposals?status=pending → this agent's own suggestions. */
export async function GET(req: Request) {
  return handle(async () => {
    const agent = await requireAgent(req);
    const status = new URL(req.url).searchParams.get("status") || undefined;
    const proposals = await listProposals({ agentId: agent.id, status, limit: 50 });
    return json({
      proposals: proposals.map((p) => ({
        id: p.id, kind: p.kind, path: p.path, status: p.status, occurrences: p.occurrences,
        applied_path: p.applied_path, review_note: p.review_note, created_at: p.created_at, reviewed_at: p.reviewed_at,
      })),
    });
  });
}
