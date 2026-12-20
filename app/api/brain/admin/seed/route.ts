import { requireAdmin } from "@/lib/brain/auth";
import { handle, json } from "@/lib/brain/http";
import { starterDocs } from "@/lib/brain/seed";
import { seedDocs } from "@/lib/brain/store";

export const dynamic = "force-dynamic";

/** POST → imports starter docs from the website content. Never overwrites existing docs. */
export async function POST() {
  return handle(async () => {
    await requireAdmin();
    return json(await seedDocs(starterDocs()));
  });
}
