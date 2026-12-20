import { requireAgent } from "@/lib/brain/auth";
import { handle, json } from "@/lib/brain/http";
import { searchDocs } from "@/lib/brain/store";

export const dynamic = "force-dynamic";

/** GET /api/brain/search?q=refund policy&limit=8 */
export async function GET(req: Request) {
  return handle(async () => {
    await requireAgent(req);
    const params = new URL(req.url).searchParams;
    const limit = Math.min(Math.max(Number(params.get("limit")) || 8, 1), 20);
    return json({ results: await searchDocs(params.get("q") || "", limit) });
  });
}
