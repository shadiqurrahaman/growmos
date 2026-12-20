import { NextResponse } from "next/server";

/** An error whose message is safe to show to the caller. */
export class BrainError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const NO_STORE = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}) {
  return NextResponse.json(data, { status, headers: { ...NO_STORE, ...extraHeaders } });
}

/** Runs a route body and turns thrown errors into JSON responses. */
export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof BrainError) {
      return json({ error: err.message }, err.status);
    }
    console.error("[brain]", err);
    return json({ error: "Internal error" }, 500);
  }
}

const MAX_BODY_BYTES = 256 * 1024;

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T> {
  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) throw new BrainError(413, "Request body is too large (max 256 KB).");
  if (!text.trim()) return {} as T;
  try {
    const parsed = JSON.parse(text);
    if (parsed === null || typeof parsed !== "object") throw new Error("not an object");
    return parsed as T;
  } catch {
    throw new BrainError(400, "Request body must be a JSON object.");
  }
}

// ── Small input validators ────────────────────────────────────────────────

export function str(value: unknown, field: string, opts: { max: number; required?: boolean }): string {
  if (value === undefined || value === null || value === "") {
    if (opts.required) throw new BrainError(400, `"${field}" is required.`);
    return "";
  }
  if (typeof value !== "string") throw new BrainError(400, `"${field}" must be a string.`);
  const trimmed = value.trim();
  if (opts.required && !trimmed) throw new BrainError(400, `"${field}" is required.`);
  if (trimmed.length > opts.max) throw new BrainError(400, `"${field}" is too long (max ${opts.max} characters).`);
  return trimmed;
}

export function optInt(value: unknown, field: string): number | null {
  if (value === undefined || value === null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(n) || n < 0) throw new BrainError(400, `"${field}" must be a whole number.`);
  return n;
}

export function tagList(value: unknown): string[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new BrainError(400, `"tags" must be a list of strings.`);
  const tags = value
    .map((t) => (typeof t === "string" ? t.trim().toLowerCase() : ""))
    .filter((t) => /^[a-z0-9][a-z0-9-]{0,39}$/.test(t));
  return Array.from(new Set(tags)).slice(0, 20);
}
