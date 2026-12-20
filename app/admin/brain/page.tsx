"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, type Overview } from "./api";
import { InboxTab } from "./InboxTab";
import { KnowledgeTab } from "./KnowledgeTab";
import { DecisionsTab, AgentsTab, ActivityTab } from "./OtherTabs";

type Tab = "inbox" | "knowledge" | "decisions" | "agents" | "activity";

export default function BrainAdmin() {
  const [tab, setTab] = useState<Tab>("inbox");
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      setData(await api<Overview>("GET", "/api/brain/admin"));
      setError("");
    } catch (err) {
      setError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    api<Overview>("GET", "/api/brain/admin").then(
      (d) => { if (!cancelled) setData(d); },
      (err: Error) => { if (!cancelled) setError(err.message); },
    );
    return () => { cancelled = true; };
  }, []);

  const tabs: { id: Tab; label: string; icon: string; badge?: number }[] = [
    { id: "inbox", label: "Inbox", icon: "fa-inbox", badge: data?.counts.pending },
    { id: "knowledge", label: "Knowledge", icon: "fa-book", badge: data?.counts.docs },
    { id: "decisions", label: "Decisions", icon: "fa-flag", badge: data?.counts.open_decisions },
    { id: "agents", label: "Agents", icon: "fa-robot", badge: data?.agents.length },
    { id: "activity", label: "Activity", icon: "fa-clock-rotate-left" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
            <i className="fa-solid fa-brain text-white text-sm"></i>
          </div>
          <div>
            <h1 className="font-bold text-gray-900">GrowMos Brain</h1>
            <p className="text-xs text-gray-500">Company knowledge every agent reads. Agents suggest, you approve.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={reload} className="text-gray-500 hover:text-gray-700 text-sm px-3 py-2 rounded-lg hover:bg-gray-100">
            <i className="fa-solid fa-rotate mr-1"></i> Refresh
          </button>
          <Link href="/admin/dashboard" className="text-gray-500 hover:text-gray-700 text-sm px-3 py-2 rounded-lg hover:bg-gray-100">
            <i className="fa-solid fa-arrow-left mr-1"></i> Blog dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-center gap-1 bg-white rounded-lg border border-gray-200 p-1 mb-6 w-fit flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors flex items-center gap-2 ${
                tab === t.id ? "bg-purple-600 text-white" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <i className={`fa-solid ${t.icon}`}></i>
              {t.label}
              {!!t.badge && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === t.id ? "bg-white/20" : "bg-gray-100"}`}>
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
            <i className="fa-solid fa-circle-exclamation mr-2"></i>{error}
          </div>
        )}

        {!data ? (
          !error && (
            <div className="text-center py-16 text-gray-500">
              <i className="fa-solid fa-spinner fa-spin text-purple-600 text-2xl mb-3 block"></i>Loading…
            </div>
          )
        ) : (
          <>
            {tab === "inbox" && <InboxTab proposals={data.proposals} reload={reload} />}
            {tab === "knowledge" && <KnowledgeTab docs={data.docs} reload={reload} />}
            {tab === "decisions" && <DecisionsTab decisions={data.decisions} agents={data.agents} reload={reload} />}
            {tab === "agents" && <AgentsTab agents={data.agents} reload={reload} />}
            {tab === "activity" && <ActivityTab events={data.events} />}
          </>
        )}
      </div>
    </div>
  );
}
