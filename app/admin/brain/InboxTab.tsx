"use client";
import { useState } from "react";
import { api, when, inputClass, textareaClass, primaryBtn, dangerBtn, type Proposal } from "./api";

export function InboxTab({ proposals, reload }: { proposals: Proposal[]; reload: () => Promise<void> }) {
  if (!proposals.length) {
    return (
      <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
        <i className="fa-solid fa-inbox text-gray-300 text-5xl mb-4 block"></i>
        <h3 className="font-semibold text-gray-700 text-lg mb-1">Nothing waiting</h3>
        <p className="text-gray-500 text-sm">When an agent suggests a change or can&apos;t answer a question, it shows up here.</p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {proposals.map((p) => <ProposalCard key={p.id} p={p} reload={reload} />)}
    </div>
  );
}

function ProposalCard({ p, reload }: { p: Proposal; reload: () => Promise<void> }) {
  const isGap = p.kind === "gap";
  const [path, setPath] = useState(p.path || "faq/");
  const [title, setTitle] = useState(p.title || "");
  const [content, setContent] = useState(isGap ? "" : p.content || "");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);

  const stale = !isGap && p.current_version !== null && p.base_version !== null && p.base_version !== p.current_version;

  async function review(action: "approve" | "reject") {
    setBusy(true);
    setError("");
    try {
      await api("PATCH", "/api/brain/admin/proposals", { id: p.id, action, path, title, content, note });
      await reload();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        {isGap ? (
          <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-1 rounded-full">
            <i className="fa-solid fa-circle-question mr-1"></i>Knowledge gap{p.occurrences > 1 ? ` × ${p.occurrences}` : ""}
          </span>
        ) : (
          <span className="text-xs font-semibold bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
            <i className="fa-solid fa-pen mr-1"></i>{p.current_version ? "Change" : "New document"}
          </span>
        )}
        <span className="text-xs text-gray-500">from <b className="text-gray-700">{p.agent_id}</b> · {when(p.created_at)}</span>
      </div>

      {isGap ? (
        <>
          <p className="font-semibold text-gray-900 mb-1">&ldquo;{p.content}&rdquo;</p>
          <p className="text-sm text-gray-500 mb-4">{p.reason}</p>
        </>
      ) : (
        <p className="text-sm text-gray-600 mb-4"><b>Why:</b> {p.reason}</p>
      )}

      {stale && (
        <div className="mb-3 text-sm bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-3 py-2">
          The document changed after the agent read it (agent saw v{p.base_version}, now v{p.current_version}).
          Check the current version before approving.
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-3 mb-3">
        <label className="text-xs font-semibold text-gray-500">
          Save to (path)
          <input className={`${inputClass} mt-1`} value={path} onChange={(e) => setPath(e.target.value)} placeholder="faq/refunds.md" />
        </label>
        <label className="text-xs font-semibold text-gray-500">
          Title
          <input className={`${inputClass} mt-1`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Refund policy" />
        </label>
      </div>
      <label className="text-xs font-semibold text-gray-500 block mb-3">
        {isGap ? "Your answer (this becomes the document)" : "Content (edit before approving if needed)"}
        <textarea className={`${textareaClass} mt-1`} rows={isGap ? 6 : 14} value={content} onChange={(e) => setContent(e.target.value)} />
      </label>

      {!isGap && p.current_content && (
        <div className="mb-3">
          <button className="text-xs text-purple-600 font-semibold" onClick={() => setShowCurrent(!showCurrent)}>
            {showCurrent ? "Hide" : "Show"} current version (v{p.current_version})
          </button>
          {showCurrent && (
            <pre className="mt-2 bg-gray-50 border border-gray-200 rounded-lg p-3 text-[13px] whitespace-pre-wrap max-h-80 overflow-auto">
              {p.current_content}
            </pre>
          )}
        </div>
      )}

      <input className={`${inputClass} mb-3`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note to the agent (optional)" />

      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
      <div className="flex gap-2">
        <button className={primaryBtn} disabled={busy} onClick={() => review("approve")}>
          <i className="fa-solid fa-check mr-1"></i>{isGap ? "Save answer" : "Approve"}
        </button>
        <button className={dangerBtn} disabled={busy} onClick={() => review("reject")}>
          <i className="fa-solid fa-xmark mr-1"></i>{isGap ? "Dismiss" : "Reject"}
        </button>
      </div>
    </div>
  );
}
