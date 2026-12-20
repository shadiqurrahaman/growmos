"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Hero multi-view dashboard preview. Four tabs, each a lightweight HTML/SVG
 * mini-dashboard (no screenshots, so it stays crisp and loads instantly).
 * Figures are illustrative sample data and are labelled as such.
 */

type Metric = { label: string; value: string; note: string };
type View = {
  id: string;
  tab: string;
  icon: string;
  title: string;
  metrics: Metric[];
  chartTitle: string;
  chartDelta: string;
  chart:
    | { kind: "lines"; a: number[]; b: number[]; aLabel: string; bLabel: string }
    | { kind: "bars"; values: number[]; labels: string[] }
    | { kind: "funnel"; steps: { label: string; value: number }[] }
    | { kind: "stock"; rows: { sku: string; pct: number; days: number }[] };
  sources: string[];
};

const views: View[] = [
  {
    id: "ads",
    tab: "Ads & Profit",
    icon: "fa-solid fa-bullseye",
    title: "Ads & Profit · last 30 days",
    metrics: [
      { label: "Ad spend", value: "$18.4k", note: "Meta + Google" },
      { label: "Net profit", value: "$27.9k", note: "+22% vs last month" },
      { label: "Profit ROAS", value: "2.5x", note: "after COGS & refunds" },
    ],
    chartTitle: "Ad spend vs. net profit",
    chartDelta: "+22%",
    chart: {
      kind: "lines",
      a: [42, 44, 43, 47, 46, 49, 50, 52],
      b: [30, 36, 34, 45, 50, 58, 63, 72],
      aLabel: "Ad spend",
      bLabel: "Net profit",
    },
    sources: ["M", "G", "S"],
  },
  {
    id: "sales",
    tab: "Sales & CRM",
    icon: "fa-solid fa-handshake",
    title: "Sales pipeline · this month",
    metrics: [
      { label: "New leads", value: "1,284", note: "WhatsApp + web" },
      { label: "First reply", value: "6 sec", note: "AI agent, 24/7" },
      { label: "Win rate", value: "31%", note: "+7 pts vs last month" },
    ],
    chartTitle: "Lead to customer funnel",
    chartDelta: "398 won",
    chart: {
      kind: "funnel",
      steps: [
        { label: "Leads", value: 1284 },
        { label: "Qualified", value: 702 },
        { label: "Booked", value: 455 },
        { label: "Won", value: 398 },
      ],
    },
    sources: ["W", "H", "n8n"],
  },
  {
    id: "finance",
    tab: "Finance",
    icon: "fa-solid fa-sack-dollar",
    title: "Finance · rolling 6 months",
    metrics: [
      { label: "Revenue", value: "$142.6k", note: "bank-verified" },
      { label: "Gross margin", value: "46%", note: "after shipping" },
      { label: "Cash on hand", value: "$86.2k", note: "updated daily" },
    ],
    chartTitle: "Monthly net profit",
    chartDelta: "+31%",
    chart: {
      kind: "bars",
      values: [14, 17, 16, 21, 24, 28],
      labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    },
    sources: ["Bq", "PBI", "dbt"],
  },
  {
    id: "inventory",
    tab: "Inventory",
    icon: "fa-solid fa-boxes-stacked",
    title: "Inventory · live stock",
    metrics: [
      { label: "SKUs tracked", value: "312", note: "3 warehouses" },
      { label: "Low-stock alerts", value: "7", note: "reorder suggested" },
      { label: "Days of cover", value: "38", note: "target 30 to 45" },
    ],
    chartTitle: "Top sellers · stock remaining",
    chartDelta: "2 at risk",
    chart: {
      kind: "stock",
      rows: [
        { sku: "Classic Tee · Black", pct: 18, days: 6 },
        { sku: "Everyday Tote", pct: 46, days: 21 },
        { sku: "Linen Shirt · Sand", pct: 12, days: 4 },
        { sku: "Canvas Sneaker", pct: 74, days: 48 },
      ],
    },
    sources: ["Sh", "Sf", "Mb"],
  },
];

const AUTOPLAY_MS = 6000;
const W = 320;
const H = 110;

function linePath(values: number[], max: number): string {
  const step = W / (values.length - 1);
  return values
    .map((v, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)},${(H - (v / max) * (H - 10)).toFixed(1)}`)
    .join(" ");
}

function Chart({ chart }: { chart: View["chart"] }) {
  if (chart.kind === "lines") {
    const max = Math.max(...chart.a, ...chart.b) * 1.05;
    const b = linePath(chart.b, max);
    return (
      <>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${chart.aLabel} and ${chart.bLabel} trend`}>
          <defs>
            <linearGradient id="dashFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4ade80" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} className="hero-platform__gridline" x1="0" x2={W} y1={H * g} y2={H * g} />
          ))}
          <path d={`${b} L${W},${H} L0,${H} Z`} fill="url(#dashFill)" />
          <path d={linePath(chart.a, max)} className="dash-line dash-line--muted" />
          <path d={b} className="dash-line dash-line--good" />
        </svg>
        <div className="dash-legend">
          <span><i className="dash-swatch dash-swatch--muted"></i>{chart.aLabel}</span>
          <span><i className="dash-swatch dash-swatch--good"></i>{chart.bLabel}</span>
        </div>
      </>
    );
  }
  if (chart.kind === "bars") {
    const max = Math.max(...chart.values) * 1.1;
    const bw = W / chart.values.length;
    return (
      <svg viewBox={`0 0 ${W} ${H + 18}`} role="img" aria-label="Monthly net profit bars">
        {chart.values.map((v, i) => {
          const h = (v / max) * H;
          return (
            <g key={chart.labels[i]}>
              <rect
                x={i * bw + bw * 0.22}
                y={H - h}
                width={bw * 0.56}
                height={h}
                rx="5"
                className={i === chart.values.length - 1 ? "dash-bar dash-bar--hi" : "dash-bar"}
              />
              <text x={i * bw + bw / 2} y={H + 14} textAnchor="middle" className="dash-axis">
                {chart.labels[i]}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }
  if (chart.kind === "funnel") {
    const max = chart.steps[0].value;
    return (
      <ul className="dash-funnel">
        {chart.steps.map((s) => (
          <li key={s.label}>
            <span className="dash-funnel__label">{s.label}</span>
            <span className="dash-funnel__track">
              <span className="dash-funnel__fill" style={{ width: `${(s.value / max) * 100}%` }} />
            </span>
            <span className="dash-funnel__value">{s.value.toLocaleString("en-US")}</span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="dash-stock">
      {chart.rows.map((r) => {
        const tone = r.days <= 7 ? "risk" : r.days <= 25 ? "watch" : "ok";
        return (
          <li key={r.sku}>
            <span className="dash-stock__sku">{r.sku}</span>
            <span className="dash-funnel__track">
              <span className={`dash-stock__fill dash-stock__fill--${tone}`} style={{ width: `${r.pct}%` }} />
            </span>
            <span className={`dash-stock__days dash-stock__days--${tone}`}>{r.days}d</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function HeroDashboardTabs() {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!autoplay) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % views.length), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [autoplay]);

  const select = (i: number, focus = false) => {
    setAutoplay(false);
    setIndex(i);
    if (focus) tabRefs.current[i]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); select((index + 1) % views.length, true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); select((index - 1 + views.length) % views.length, true); }
    if (e.key === "Home") { e.preventDefault(); select(0, true); }
    if (e.key === "End") { e.preventDefault(); select(views.length - 1, true); }
  };

  const view = views[index];

  return (
    <div className="dash-tabs" onMouseEnter={() => setAutoplay(false)}>
      <div className="dash-tabs__list" role="tablist" aria-label="Dashboard views" onKeyDown={onKeyDown}>
        {views.map((v, i) => (
          <button
            key={v.id}
            ref={(el) => { tabRefs.current[i] = el; }}
            type="button"
            role="tab"
            id={`dash-tab-${v.id}`}
            aria-controls={`dash-panel-${v.id}`}
            aria-selected={i === index}
            tabIndex={i === index ? 0 : -1}
            className={`dash-tabs__tab${i === index ? " is-active" : ""}`}
            onClick={() => select(i)}
          >
            <i className={v.icon} aria-hidden="true"></i>
            <span>{v.tab}</span>
          </button>
        ))}
      </div>

      <div
        className="dash-tabs__panel"
        role="tabpanel"
        id={`dash-panel-${view.id}`}
        aria-labelledby={`dash-tab-${view.id}`}
        key={view.id}
      >
        <div className="hero-platform__header">
          <div>
            <span className="hero-platform__eyebrow">GrowMos profit OS</span>
            <strong>{view.title}</strong>
          </div>
          <span className="hero-platform__status"><i></i> Synced 2 min ago</span>
        </div>

        <div className="hero-platform__metrics">
          {view.metrics.map((m) => (
            <div key={m.label}>
              <span>{m.label}</span>
              <strong>{m.value}</strong>
              <small>{m.note}</small>
            </div>
          ))}
        </div>

        <div className="hero-platform__chart">
          <div className="hero-platform__chart-head">
            <span>{view.chartTitle}</span>
            <strong>{view.chartDelta}</strong>
          </div>
          <Chart chart={view.chart} />
        </div>

        <div className="hero-platform__footer">
          <span>Sample data · illustrative</span>
          <div className="hero-platform__stack" aria-hidden="true">
            {view.sources.map((s) => <span key={s}>{s}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}
