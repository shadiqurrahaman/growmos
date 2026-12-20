// Client-side helpers and types for the /admin/brain page.

export type DocSummary = {
  path: string; title: string; tags: string[]; version: number; rev: number; updated_by: string; updated_at: string;
};
export type Doc = DocSummary & { content: string };
export type HistoryEntry = {
  id: number; version: number; title: string; content: string; deleted: boolean;
  changed_by: string; reason: string | null; created_at: string;
};
export type Proposal = {
  id: number; agent_id: string; kind: "change" | "gap"; path: string | null; title: string | null;
  content: string | null; reason: string; base_version: number | null; occurrences: number;
  status: string; created_at: string; current_version: number | null; current_content: string | null;
};
export type Decision = {
  id: number; agent_id: string; title: string; body: string; status: "open" | "acked" | "done" | "cancelled";
  result: string | null; created_by: string; created_at: string; updated_at: string;
};
export type AgentRow = {
  id: string; name: string; description: string | null; key_prefix: string; active: boolean;
  last_seen_at: string | null; last_checkin_at: string | null;
  last_report: { summary: string | null; metrics: Record<string, unknown> | null; at: string } | null;
  created_at: string;
};
export type EventRow = { id: number; actor: string; type: string; summary: string; created_at: string };
export type Overview = {
  counts: { docs: number; pending: number; open_decisions: number };
  agents: AgentRow[]; proposals: Proposal[]; decisions: Decision[]; docs: DocSummary[]; events: EventRow[];
};

/** Calls an admin endpoint; throws an Error with the server's message on failure. */
export async function api<T = unknown>(method: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

export function when(iso: string | null | undefined): string {
  if (!iso) return "never";
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 60 * 24) return `${Math.round(mins / 60)} h ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export const inputClass =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500";
export const textareaClass = `${inputClass} font-mono text-[13px] leading-relaxed`;
export const primaryBtn =
  "bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors";
export const secondaryBtn =
  "border border-gray-300 hover:bg-gray-50 disabled:opacity-50 text-gray-700 text-sm font-semibold px-4 py-2 rounded-lg transition-colors";
export const dangerBtn =
  "border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 text-sm font-semibold px-4 py-2 rounded-lg transition-colors";
