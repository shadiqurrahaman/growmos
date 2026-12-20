"use client";
import { useState } from "react";
import {
  api, when, inputClass, textareaClass, primaryBtn, secondaryBtn, dangerBtn,
  type AgentRow, type Decision, type EventRow,
} from "./api";

// ── Decisions ─────────────────────────────────────────────────────────────

const STATUS_STYLE: Record<Decision["status"], string> = {
  open: "bg-blue-100 text-blue-700",
  acked: "bg-amber-100 text-amber-800",
  done: "bg-green-100 text-green-700",
  cancelled: "bg-gray-100 text-gray-500",
};

export function DecisionsTab({ decisions, agents, reload }: { decisions: Decision[]; agents: AgentRow[]; reload: () => Promise<void> }) {
  const [target, setTarget] = useState("all");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function create() {
    setBusy(true);
    setError("");
    try {
      await api("POST", "/api/brain/admin/decisions", { agent_id: target, title, body });
      setTitle("");
      setBody("");
      await reload();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function cancel(id: number) {
    await api("PATCH", "/api/brain/admin/decisions", { id, status: "cancelled" });
    await reload();
  }

  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-5 h-fit">
        <h3 className="font-bold text-gray-900 mb-1">New decision</h3>
        <p className="text-xs text-gray-500 mb-4">An instruction the agent receives at its next check-in.</p>
        <select className={`${inputClass} mb-3`} value={target} onChange={(e) => setTarget(e.target.value)}>
          <option value="all">All active agents</option>
          {agents.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.id})</option>)}
        </select>
        <input className={`${inputClass} mb-3`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Pause the e-commerce campaign" />
        <textarea className={`${textareaClass} mb-3`} rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Details (optional)" />
        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
        <button className={primaryBtn} disabled={busy || !title.trim()} onClick={create}>
          <i className="fa-solid fa-paper-plane mr-1"></i> Send
        </button>
      </div>

      <div className="space-y-3">
        {!decisions.length && <p className="text-sm text-gray-500">No decisions yet.</p>}
        {decisions.map((d) => (
          <div key={d.id} className="bg-white rounded-2xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLE[d.status]}`}>{d.status}</span>
              <span className="text-xs text-gray-500">for <b className="text-gray-700">{d.agent_id}</b> · {when(d.created_at)}</span>
              {(d.status === "open" || d.status === "acked") && (
                <button className="ml-auto text-xs text-red-600 font-semibold" onClick={() => cancel(d.id)}>Cancel</button>
              )}
            </div>
            <p className="font-semibold text-gray-900">{d.title}</p>
            {d.body && <p className="text-sm text-gray-600 whitespace-pre-wrap mt-1">{d.body}</p>}
            {d.result && <p className="text-sm text-green-700 mt-2"><i className="fa-solid fa-reply mr-1"></i>{d.result}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Agents ────────────────────────────────────────────────────────────────

export function AgentsTab({ agents, reload }: { agents: AgentRow[]; reload: () => Promise<void> }) {
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [newKey, setNewKey] = useState<{ id: string; key: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await reload();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const create = () => run(async () => {
    setNewKey(await api<{ id: string; key: string }>("POST", "/api/brain/admin/agents", { id, name, description }));
    setId("");
    setName("");
    setDescription("");
  });

  const act = (agentId: string, action: "rotate" | "disable" | "enable") => run(async () => {
    if (action === "rotate" && !confirm(`Make a new key for ${agentId}? The old key stops working immediately.`)) return;
    const r = await api<{ id: string; key?: string }>("PATCH", "/api/brain/admin/agents", { id: agentId, action });
    if (r.key) setNewKey({ id: r.id, key: r.key });
  });

  const origin = typeof window === "undefined" ? "" : window.location.origin;

  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-6">
      <div className="space-y-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="font-bold text-gray-900 mb-1">Add an agent</h3>
          <p className="text-xs text-gray-500 mb-4">Each agent (or Claude Code) gets its own key, so you can turn one off without touching the others.</p>
          <input className={`${inputClass} mb-3`} value={id} onChange={(e) => setId(e.target.value.toLowerCase())} placeholder="id, e.g. outreach" />
          <input className={`${inputClass} mb-3`} value={name} onChange={(e) => setName(e.target.value)} placeholder="Name, e.g. Outreach Agent" />
          <input className={`${inputClass} mb-3`} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What it does (optional)" />
          <button className={primaryBtn} disabled={busy || !id || !name} onClick={create}>
            <i className="fa-solid fa-plus mr-1"></i> Create and show key
          </button>
          {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
        </div>

        {newKey && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5">
            <p className="font-bold text-amber-900 mb-1">Key for {newKey.id}. Copy it now: it won&apos;t be shown again.</p>
            <code className="block bg-white border border-amber-200 rounded-lg p-2 text-xs break-all mb-3 select-all">{newKey.key}</code>
            <p className="text-xs text-amber-900 font-semibold mb-1">Claude Code:</p>
            <code className="block bg-white border border-amber-200 rounded-lg p-2 text-[11px] break-all mb-3 select-all">
              {`claude mcp add --transport http --scope user growmos-brain ${origin}/api/brain/mcp --header "Authorization: Bearer ${newKey.key}"`}
            </code>
            <p className="text-xs text-amber-900 font-semibold mb-1">Other agents (check-in):</p>
            <code className="block bg-white border border-amber-200 rounded-lg p-2 text-[11px] break-all select-all">
              {`POST ${origin}/api/brain/checkin  Authorization: Bearer <key>`}
            </code>
            <button className={`${secondaryBtn} mt-3`} onClick={() => setNewKey(null)}>I saved it</button>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {!agents.length && <p className="text-sm text-gray-500">No agents yet. Add your outreach agent and Claude Code.</p>}
        {agents.map((a) => (
          <div key={a.id} className={`bg-white rounded-2xl border border-gray-200 p-4 ${a.active ? "" : "opacity-60"}`}>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`w-2 h-2 rounded-full ${a.active ? "bg-green-500" : "bg-gray-400"}`}></span>
              <span className="font-semibold text-gray-900">{a.name}</span>
              <span className="text-xs text-gray-400">{a.id} · key {a.key_prefix}…</span>
              <div className="ml-auto flex gap-2">
                <button className={secondaryBtn} disabled={busy} onClick={() => act(a.id, "rotate")}>New key</button>
                <button className={a.active ? dangerBtn : secondaryBtn} disabled={busy} onClick={() => act(a.id, a.active ? "disable" : "enable")}>
                  {a.active ? "Disable" : "Enable"}
                </button>
              </div>
            </div>
            {a.description && <p className="text-sm text-gray-500 mt-1">{a.description}</p>}
            <p className="text-xs text-gray-500 mt-2">
              Last check-in: <b>{when(a.last_checkin_at)}</b> · last seen {when(a.last_seen_at)}
            </p>
            {a.last_report?.summary && (
              <p className="text-sm text-gray-700 mt-2 bg-gray-50 rounded-lg px-3 py-2">
                <i className="fa-solid fa-message mr-1 text-gray-400"></i>{a.last_report.summary}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Activity ──────────────────────────────────────────────────────────────

export function ActivityTab({ events }: { events: EventRow[] }) {
  if (!events.length) return <p className="text-sm text-gray-500">No activity yet.</p>;
  return (
    <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
      {events.map((e) => (
        <div key={e.id} className="px-5 py-3 flex items-start gap-3 text-sm">
          <span className="text-xs text-gray-400 w-24 shrink-0 pt-0.5">{when(e.created_at)}</span>
          <span className="font-semibold text-gray-700 w-28 shrink-0 truncate">{e.actor}</span>
          <span className="text-gray-600">{e.summary}</span>
        </div>
      ))}
    </div>
  );
}
