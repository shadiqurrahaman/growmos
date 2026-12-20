import { requireAdmin } from "@/lib/brain/auth";
import { BrainError, handle, json, optInt, readJson, str, tagList } from "@/lib/brain/http";
import { LIMITS, deleteDoc, docHistory, getDoc, writeDoc } from "@/lib/brain/store";

export const dynamic = "force-dynamic";

/** GET ?path=… → the document and its version history. */
export async function GET(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const path = new URL(req.url).searchParams.get("path");
    if (!path) throw new BrainError(400, `"path" is required.`);
    return json({ doc: await getDoc(path), history: await docHistory(path) });
  });
}

/** PUT { path, title, content, tags?, reason?, expected_version? } → create or replace. */
export async function PUT(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const body = await readJson(req);
    const doc = await writeDoc({
      path: str(body.path, "path", { max: 200, required: true }),
      title: str(body.title, "title", { max: LIMITS.title, required: true }),
      content: str(body.content, "content", { max: LIMITS.content, required: true }),
      tags: tagList(body.tags),
      by: "admin",
      reason: str(body.reason, "reason", { max: LIMITS.reason }),
      expectedVersion: optInt(body.expected_version, "expected_version"),
    });
    return json({ doc });
  });
}

/** DELETE ?path=… → removes the document (kept in history). */
export async function DELETE(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const path = new URL(req.url).searchParams.get("path");
    if (!path) throw new BrainError(400, `"path" is required.`);
    return json(await deleteDoc(path, "admin"));
  });
}
