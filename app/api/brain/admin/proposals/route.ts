import { requireAdmin } from "@/lib/brain/auth";
import { BrainError, handle, json, optInt, readJson, str } from "@/lib/brain/http";
import { LIMITS, reviewProposal } from "@/lib/brain/store";

export const dynamic = "force-dynamic";

/** PATCH { id, action: "approve" | "reject", path?, title?, content?, note? } */
export async function PATCH(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const body = await readJson(req);
    const id = optInt(body.id, "id");
    if (id === null) throw new BrainError(400, `"id" is required.`);
    if (body.action !== "approve" && body.action !== "reject") {
      throw new BrainError(400, `"action" must be approve or reject.`);
    }
    const result = await reviewProposal(id, body.action, {
      path: str(body.path, "path", { max: 200 }) || undefined,
      title: str(body.title, "title", { max: LIMITS.title }) || undefined,
      content: typeof body.content === "string" ? str(body.content, "content", { max: LIMITS.content }) : undefined,
      note: str(body.note, "note", { max: LIMITS.reason }) || undefined,
    });
    return json(result);
  });
}
