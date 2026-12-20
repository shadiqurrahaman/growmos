"use client";
import { useState } from "react";
import {
  api, when, inputClass, textareaClass, primaryBtn, secondaryBtn, dangerBtn,
  type Doc, type DocSummary, type HistoryEntry,
} from "./api";

type Draft = { path: string; title: string; tags: string; content: string; reason: string; version: number | null };
const EMPTY: Draft = { path: "", title: "", tags: "", content: "", reason: "", version: null };

export function KnowledgeTab({ docs, reload }: { docs: DocSummary[]; reload: () => Promise<void> }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function open(path: string) {
    setMessage(null);
    const data = await api<{ doc: Doc | null; history: HistoryEntry[] }>("GET", `/api/brain/admin/docs?path=${encodeURIComponent(path)}`);
    if (data.doc) {
      setDraft({ path: data.doc.path, title: data.doc.title, tags: data.doc.tags.join(", "), content: data.doc.content, reason: "", version: data.doc.version });
    }
    setHistory(data.history);
  }

  async function run(fn: () => Promise<string>) {
    setBusy(true);
    setMessage(null);
    try {
      const text = await fn();
      if (text) setMessage({ ok: true, text });
      await reload();
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const save = () => run(async () => {
    if (!draft) return "";
    const { doc } = await api<{ doc: Doc }>("PUT", "/api/brain/admin/docs", {
      path: draft.path, title: draft.title, content: draft.content, reason: draft.reason,
      tags: draft.tags.split(",").map((t) => t.trim()).filter(Boolean),
      expected_version: draft.version ?? 0,
    });
    await open(doc.path);
    return `Saved ${doc.path} as version ${doc.version}. Agents get it at their next check-in.`;
  });

  const remove = () => run(async () => {
    if (!draft?.version || !confirm(`Delete ${draft.path}? Agents will remove it too. It stays in history.`)) return "";
    await api("DELETE", `/api/brain/admin/docs?path=${encodeURIComponent(draft.path)}`);
    setDraft(null);
    setHistory([]);
    return "Deleted.";
  });

  const seed = () => run(async () => {
    const r = await api<{ created: string[]; skipped: number }>("POST", "/api/brain/admin/seed");
    return r.created.length
      ? `Imported ${r.created.length} documents: ${r.created.join(", ")}.`
      : "Nothing new to import: those documents already exist.";
  });

  // Group the list by top folder.
  const groups = new Map<string, DocSummary[]>();
  for (const d of docs) {
    const folder = d.path.includes("/") ? d.path.split("/")[0] : "(top)";
    groups.set(folder, [...(groups.get(folder) || []), d]);
  }

  return (
    <div className="grid lg:grid-cols-[300px_1fr] gap-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-4 h-fit">
        <div className="flex gap-2 mb-4">
          <button className={`${primaryBtn} flex-1`} onClick={() => { setDraft({ ...EMPTY }); setHistory([]); setMessage(null); }}>
            <i className="fa-solid fa-plus mr-1"></i> New
          </button>
          <button className={secondaryBtn} disabled={busy} onClick={seed} title="Import the 3 pillars and company overview from the website">
            <i className="fa-solid fa-file-import"></i>
          </button>
        </div>
        {!docs.length && (
          <p className="text-sm text-gray-500">
            No documents yet. Click <i className="fa-solid fa-file-import"></i> to import your 3 pillars from the website.
          </p>
        )}
        {[...groups.entries()].map(([folder, items]) => (
          <div key={folder} className="mb-3">
            <div className="text-[11px] font-bold uppercase tracking-wide text-gray-400 mb-1">{folder}</div>
            {items.map((d) => (
              <button
                key={d.path}
                onClick={() => open(d.path)}
                className={`block w-full text-left px-2 py-1.5 rounded-md text-sm ${draft?.path === d.path ? "bg-purple-50 text-purple-700" : "hover:bg-gray-50 text-gray-700"}`}
              >
                <div className="font-medium truncate">{d.title}</div>
                <div className="text-[11px] text-gray-400 truncate">{d.path} · v{d.version} · {when(d.updated_at)}</div>
              </button>
            ))}
          </div>
        ))}
      </div>

      <div>
        {message && (
          <div className={`mb-4 text-sm rounded-lg px-4 py-3 border ${message.ok ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-700"}`}>
            {message.text}
          </div>
        )}
        {!draft ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300 text-gray-500 text-sm">
            Pick a document on the left, or create a new one.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="grid md:grid-cols-2 gap-3 mb-3">
              <label className="text-xs font-semibold text-gray-500">
                Path {draft.version ? <span className="font-normal">(version {draft.version})</span> : null}
                <input
                  className={`${inputClass} mt-1 ${draft.version ? "bg-gray-50" : ""}`}
                  value={draft.path}
                  readOnly={!!draft.version}
                  onChange={(e) => setDraft({ ...draft, path: e.target.value })}
                  placeholder="offers/tracking-audit.md"
                />
              </label>
              <label className="text-xs font-semibold text-gray-500">
                Title
                <input className={`${inputClass} mt-1`} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              </label>
            </div>
            <label className="text-xs font-semibold text-gray-500 block mb-3">
              Content (markdown)
              <textarea className={`${textareaClass} mt-1`} rows={20} value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} />
            </label>
            <div className="grid md:grid-cols-2 gap-3 mb-4">
              <input className={inputClass} value={draft.tags} onChange={(e) => setDraft({ ...draft, tags: e.target.value })} placeholder="Tags, comma separated" />
              <input className={inputClass} value={draft.reason} onChange={(e) => setDraft({ ...draft, reason: e.target.value })} placeholder="What changed and why (kept in history)" />
            </div>
            <div className="flex gap-2">
              <button className={primaryBtn} disabled={busy} onClick={save}><i className="fa-solid fa-floppy-disk mr-1"></i> Save</button>
              {!!draft.version && <button className={dangerBtn} disabled={busy} onClick={remove}><i className="fa-solid fa-trash mr-1"></i> Delete</button>}
            </div>

            {history.length > 0 && (
              <div className="mt-6 border-t border-gray-100 pt-4">
                <h3 className="text-sm font-bold text-gray-700 mb-2">History</h3>
                <ul className="space-y-1">
                  {history.map((h) => (
                    <li key={h.id} className="text-sm flex items-center justify-between gap-3">
                      <span className="text-gray-600">
                        <b>v{h.version}</b> {h.deleted ? "deleted" : ""} by {h.changed_by} · {when(h.created_at)}
                        {h.reason && <span className="text-gray-400"> · {h.reason}</span>}
                      </span>
                      {!h.deleted && h.version !== draft.version && (
                        <button
                          className="text-xs text-purple-600 font-semibold shrink-0"
                          onClick={() => setDraft({ ...draft, title: h.title, content: h.content, reason: `Restored v${h.version}` })}
                        >
                          Load into editor
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
