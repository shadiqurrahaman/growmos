import { requireAgent } from "@/lib/brain/auth";
import { BrainError, handle, json, optInt } from "@/lib/brain/http";
import { changesSince, getDoc, listDocs } from "@/lib/brain/store";

export const dynamic = "force-dynamic";

/**
 * GET /api/brain/docs?path=services/gtm-engineering.md  → one document
 * GET /api/brain/docs?since=42                          → changes after rev 42
 * GET /api/brain/docs?prefix=services/                  → list (no content)
 */
export async function GET(req: Request) {
  return handle(async () => {
    await requireAgent(req);
    const params = new URL(req.url).searchParams;

    const path = params.get("path");
    if (path) {
      const doc = await getDoc(path);
      if (!doc) throw new BrainError(404, `No document at "${path}".`);
      return json({ doc });
    }
    if (params.has("since")) {
      return json(await changesSince(optInt(params.get("since"), "since") ?? 0));
    }
    return json({ docs: await listDocs(params.get("prefix") || "") });
  });
}
