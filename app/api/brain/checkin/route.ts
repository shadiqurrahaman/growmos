import { requireAgent } from "@/lib/brain/auth";
import { BrainError, handle, json, optInt, readJson, str } from "@/lib/brain/http";
import { LIMITS, checkin } from "@/lib/brain/store";

export const dynamic = "force-dynamic";

/**
 * POST /api/brain/checkin  (Authorization: Bearer <agent key>)
 * Body: { since?: number, summary?: string, metrics?: object, gaps?: [{ question, context? }] }
 * Returns docs changed after `since`, the new `cursor` to send next time,
 * open decisions for this agent, and its recently reviewed suggestions.
 */
export async function POST(req: Request) {
  return handle(async () => {
    const agent = await requireAgent(req);
    const body = await readJson(req);

    const metrics = body.metrics ?? null;
    if (metrics !== null && (typeof metrics !== "object" || Array.isArray(metrics))) {
      throw new BrainError(400, `"metrics" must be an object.`);
    }
    if (metrics && JSON.stringify(metrics).length > 4000) throw new BrainError(400, `"metrics" is too large (max 4 KB).`);

    const rawGaps = body.gaps ?? [];
    if (!Array.isArray(rawGaps) || rawGaps.length > 20) throw new BrainError(400, `"gaps" must be a list of at most 20 items.`);
    const gaps = rawGaps.map((g: { question?: unknown; context?: unknown }) => ({
      question: str(g?.question, "gaps[].question", { max: LIMITS.question, required: true }),
      context: str(g?.context, "gaps[].context", { max: LIMITS.reason }),
    }));

    return json(await checkin(agent, {
      since: optInt(body.since, "since") ?? 0,
      summary: str(body.summary, "summary", { max: LIMITS.summary }),
      metrics: metrics as Record<string, unknown> | null,
      gaps,
    }));
  });
}
