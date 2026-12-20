import { requireAdmin, validAgentId } from "@/lib/brain/auth";
import { BrainError, handle, json, optInt, readJson, str } from "@/lib/brain/http";
import { LIMITS, createDecision, updateDecision } from "@/lib/brain/store";

export const dynamic = "force-dynamic";

/** POST { agent_id: "<id>" | "all", title, body? } → an instruction agents receive at their next check-in. */
export async function POST(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const body = await readJson(req);
    const target = body.agent_id === "all" ? "all" : validAgentId(body.agent_id);
    const decisions = await createDecision(
      target,
      str(body.title, "title", { max: LIMITS.title, required: true }),
      str(body.body, "body", { max: LIMITS.decisionBody }),
      "admin",
    );
    return json({ decisions }, 201);
  });
}

/** PATCH { id, status: "cancelled" | "open" } */
export async function PATCH(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const body = await readJson(req);
    const id = optInt(body.id, "id");
    if (id === null) throw new BrainError(400, `"id" is required.`);
    const decision = await updateDecision(id, null, str(body.status, "status", { max: 20, required: true }), "");
    return json({ decision });
  });
}
