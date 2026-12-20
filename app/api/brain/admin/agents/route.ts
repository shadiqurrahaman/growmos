import { requireAdmin, validAgentId } from "@/lib/brain/auth";
import { BrainError, handle, json, readJson, str } from "@/lib/brain/http";
import { createAgent, rotateAgentKey, setAgentActive } from "@/lib/brain/store";

export const dynamic = "force-dynamic";

/** POST { id, name, description? } → creates an agent and returns its key (shown once). */
export async function POST(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const body = await readJson(req);
    const result = await createAgent(
      validAgentId(body.id),
      str(body.name, "name", { max: 80, required: true }),
      str(body.description, "description", { max: 500 }),
    );
    return json(result, 201);
  });
}

/** PATCH { id, action: "rotate" | "disable" | "enable" } */
export async function PATCH(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const body = await readJson(req);
    const id = validAgentId(body.id);
    switch (body.action) {
      case "rotate": return json(await rotateAgentKey(id));
      case "disable": return json(await setAgentActive(id, false));
      case "enable": return json(await setAgentActive(id, true));
      default: throw new BrainError(400, `"action" must be rotate, disable or enable.`);
    }
  });
}
