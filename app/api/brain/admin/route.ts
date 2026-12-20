import { requireAdmin } from "@/lib/brain/auth";
import { handle, json } from "@/lib/brain/http";
import { overview } from "@/lib/brain/store";

export const dynamic = "force-dynamic";

/** GET /api/brain/admin → everything the /admin/brain page shows. */
export async function GET() {
  return handle(async () => {
    await requireAdmin();
    return json(await overview());
  });
}
