import { requireAgent } from "@/lib/brain/auth";
import { BrainError, handle, json, optInt, readJson, str } from "@/lib/brain/http";
import { LIMITS, agentDecisions, updateDecision } from "@/lib/brain/store";

export const dynamic = "force-dynamic";

/** GET /api/brain/decisions → open and acknowledged decisions for this agent. */
export async function GET(req: Request) {
  return handle(async () => {
    const agent = await requireAgent(req);
    return json({ decisions: await agentDecisions(agent.id) });
  });
}

/** PATCH /api/brain/decisions  { id, status: "acked" | "done", result? } */
export async function PATCH(req: Request) {
  return handle(async () => {
    const agent = await requireAgent(req);
    const body = await readJson(req);
    const id = optInt(body.id, "id");
    if (id === null) throw new BrainError(400, `"id" is required.`);
    const decision = await updateDecision(
      id,
      agent.id,
      str(body.status, "status", { max: 20, required: true }),
      str(body.result, "result", { max: LIMITS.result }),
    );
    return json({ decision });
  });
}
