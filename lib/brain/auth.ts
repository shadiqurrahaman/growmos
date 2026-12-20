import { createHash, randomBytes } from "node:crypto";
import { getAdminFromCookie } from "@/lib/auth";
import { ensureBrain } from "./schema";
import { BrainError } from "./http";

export type Agent = {
  id: string;
  name: string;
  description: string | null;
  active: boolean;
};

const AGENT_ID = /^[a-z0-9][a-z0-9-]{1,39}$/;

export function validAgentId(id: unknown): string {
  if (typeof id !== "string" || !AGENT_ID.test(id)) {
    throw new BrainError(400, "Agent id must be 2-40 lowercase letters, digits or dashes, e.g. \"outreach\".");
  }
  return id;
}

export function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

/** A new secret key. Only its hash is stored; the key itself is shown once. */
export function newKey(): { key: string; hash: string; prefix: string } {
  const key = `gmb_${randomBytes(32).toString("base64url")}`;
  return { key, hash: hashKey(key), prefix: key.slice(0, 10) };
}

/** The calling agent, from `Authorization: Bearer <key>`. Throws 401 otherwise. */
export async function requireAgent(req: Request): Promise<Agent> {
  const header = req.headers.get("authorization") || "";
  const match = header.match(/^Bearer\s+(\S+)$/i);
  if (!match) throw new BrainError(401, "Missing API key. Send it as: Authorization: Bearer <key>");

  const sql = await ensureBrain();
  const rows = await sql<Agent[]>`
    UPDATE brain_agents SET last_seen_at = NOW()
    WHERE key_hash = ${hashKey(match[1])} AND active = true
    RETURNING id, name, description, active
  `;
  if (!rows[0]) throw new BrainError(401, "Invalid or disabled API key.");
  return rows[0];
}

/** The admin session from the existing /admin login cookie. Throws 401 otherwise. */
export async function requireAdmin(): Promise<void> {
  // The admin login falls back to built-in defaults when these are unset. Those
  // defaults are in the public source code, so refuse to serve company data.
  if (process.env.NODE_ENV === "production" && (!process.env.AUTH_SECRET || !process.env.ADMIN_PASSWORD)) {
    throw new BrainError(503, "Set AUTH_SECRET and ADMIN_PASSWORD in the Vercel environment before using the Brain.");
  }
  const admin = await getAdminFromCookie();
  if (!admin) throw new BrainError(401, "Unauthorized");
}
