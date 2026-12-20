"use client";
import { useEffect, useRef, useState } from "react";
import type { DomainSlug } from "@/lib/domains";

/**
 * Interactive "impact proof" previews, one per domain. All figures are
 * illustrative sample data (labelled in the UI).
 */
export default function DomainPreview({ slug }: { slug: DomainSlug }) {
  if (slug === "online-presence") return <PresencePreview />;
  if (slug === "gtm-engineering") return <ProfitTablePreview />;
  return <WhatsAppFlowPreview />;
}

const usd = (n: number) =>
  `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

/* ───────────────────────── 01 · Online presence: profile / content / ads ───────────────────────── */

const presenceTabs = [
  { id: "profile", label: "Profile setup" },
  { id: "calendar", label: "Content calendar" },
  { id: "ads", label: "Ads & outreach" },
] as const;
type PresenceTab = (typeof presenceTabs)[number]["id"];

function PresencePreview() {
  const [tab, setTab] = useState<PresenceTab>("profile");
  return (
    <div className="dp-card">
      <div className="dp-card__top">
        <div className="dp-seg" role="radiogroup" aria-label="Preview">
          {presenceTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={tab === t.id}
              className={`dp-seg__btn${tab === t.id ? " is-active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              <span>{t.label}</span>
            </button>
          ))}
        </div>
        <span className="dp-pill dp-pill--good">
          <i className="fa-solid fa-eye" aria-hidden="true"></i>
          {tab === "profile" ? "What buyers see first" : tab === "calendar" ? "18 posts · 4 pillars · 3 platforms" : "Paid reach + direct outreach"}
        </span>
      </div>
      <div key={tab} className="dp-presence">
        {tab === "profile" && <ProfileBeforeAfter />}
        {tab === "calendar" && <ContentCalendar />}
        {tab === "ads" && <AdsOutreach />}
      </div>
      <p className="dp-foot">Sample visuals · illustrative. Your real before/after screenshots replace these once your profiles are live.</p>
    </div>
  );
}

function ProfileBeforeAfter() {
  return (
    <div className="dp-profiles">
      <figure className="dp-profile dp-profile--before">
        <figcaption><span className="dp-tag dp-tag--bad">Before</span></figcaption>
        <div className="dp-profile__head">
          <span className="dp-profile__avatar" aria-hidden="true"><i className="fa-solid fa-user"></i></span>
          <div>
            <strong>yourstore_official2</strong>
            <dl className="dp-profile__stats">
              <div><dt>posts</dt><dd>12</dd></div>
              <div><dt>followers</dt><dd>340</dd></div>
              <div><dt>following</dt><dd>1,902</dd></div>
            </dl>
          </div>
        </div>
        <p className="dp-profile__bio">Shop now!! DM for price</p>
        <ul className="dp-profile__issues">
          <li><i className="fa-solid fa-xmark" aria-hidden="true"></i> No clear offer or audience</li>
          <li><i className="fa-solid fa-xmark" aria-hidden="true"></i> No way to order or contact</li>
          <li><i className="fa-solid fa-xmark" aria-hidden="true"></i> No reviews or proof</li>
        </ul>
      </figure>

      <span className="dp-profiles__arrow" aria-hidden="true"><i className="fa-solid fa-arrow-right"></i></span>

      <figure className="dp-profile dp-profile--after">
        <figcaption><span className="dp-tag dp-tag--good">After</span></figcaption>
        <div className="dp-profile__head">
          <span className="dp-profile__avatar dp-profile__avatar--brand" aria-hidden="true">YS</span>
          <div>
            <strong>Your Store <i className="fa-solid fa-circle-check dp-profile__verified" aria-label="verified"></i></strong>
            <dl className="dp-profile__stats">
              <div><dt>posts</dt><dd>148</dd></div>
              <div><dt>followers</dt><dd>12.4k</dd></div>
              <div><dt>following</dt><dd>210</dd></div>
            </dl>
          </div>
        </div>
        <p className="dp-profile__bio">
          <span className="dp-profile__cat">Handmade leather goods</span>
          Bags built to last 10 years. Free delivery in 48h.<br />
          Rated 4.9 by 1,200+ buyers.
          <span className="dp-profile__link"><i className="fa-brands fa-whatsapp" aria-hidden="true"></i> Order on WhatsApp</span>
        </p>
        <ul className="dp-profile__highlights" aria-label="Story highlights">
          {["Reviews", "New in", "How to order", "Delivery"].map((h) => (
            <li key={h}><span aria-hidden="true"></span>{h}</li>
          ))}
        </ul>
        <div className="dp-profile__actions" aria-hidden="true"><span>Message</span><span>WhatsApp</span><span>Shop</span></div>
      </figure>
    </div>
  );
}

const pillars = {
  edu: { label: "Education", cls: "edu" },
  proof: { label: "Proof", cls: "proof" },
  offer: { label: "Offer", cls: "offer" },
  bts: { label: "Behind the scenes", cls: "bts" },
} as const;
type PillarKey = keyof typeof pillars;
const formats = {
  reel: { icon: "fa-solid fa-film", label: "Reel" },
  carousel: { icon: "fa-solid fa-images", label: "Carousel" },
  post: { icon: "fa-solid fa-image", label: "Post" },
  story: { icon: "fa-solid fa-circle-play", label: "Story" },
} as const;
type FormatKey = keyof typeof formats;

// [weekday index 0 = Mon, format, pillar]
const weekPlan: [number, FormatKey, PillarKey][] = [
  [0, "reel", "edu"],
  [2, "carousel", "proof"],
  [4, "post", "offer"],
  [5, "story", "bts"],
];
// Extra post in weeks 2 and 4 so the plan has a natural rhythm
const extraPost: [number, FormatKey, PillarKey][] = [[3, "reel", "proof"]];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function ContentCalendar() {
  let n = 0;
  return (
    <div className="dp-cal">
      <div className="dp-cal__grid" role="table" aria-label="Sample monthly content calendar">
        <div className="dp-cal__row dp-cal__row--head" role="row">
          <span role="columnheader" className="dp-cal__week">&nbsp;</span>
          {DAYS.map((d) => <span role="columnheader" key={d}>{d}</span>)}
        </div>
        {[1, 2, 3, 4].map((w) => (
          <div className="dp-cal__row" role="row" key={w}>
            <span role="rowheader" className="dp-cal__week">W{w}</span>
            {DAYS.map((d, di) => {
              const item = weekPlan.find(([day]) => day === di) ?? (w % 2 === 0 ? extraPost.find(([day]) => day === di) : undefined);
              if (!item) return <span role="cell" key={d} className="dp-cal__cell" />;
              const [, f, pl] = item;
              const delay = n++ * 70;
              return (
                <span role="cell" key={d} className="dp-cal__cell">
                  <span
                    className={`dp-cal__chip dp-cal__chip--${pillars[pl].cls}`}
                    style={{ animationDelay: `${delay}ms` }}
                    title={`${formats[f].label} · ${pillars[pl].label}`}
                  >
                    <i className={formats[f].icon} aria-hidden="true"></i>
                    <span>{formats[f].label}</span>
                  </span>
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <ul className="dp-cal__legend">
        {(Object.keys(pillars) as PillarKey[]).map((k) => (
          <li key={k}><i className={`dp-cal__dot dp-cal__dot--${pillars[k].cls}`} aria-hidden="true"></i>{pillars[k].label}</li>
        ))}
        <li className="dp-cal__platforms" aria-label="Platforms: Instagram, Facebook, LinkedIn">
          <i className="fa-brands fa-instagram" aria-hidden="true"></i>
          <i className="fa-brands fa-facebook" aria-hidden="true"></i>
          <i className="fa-brands fa-linkedin" aria-hidden="true"></i>
        </li>
      </ul>
    </div>
  );
}

const sequence = [
  { day: "Day 1", icon: "fa-brands fa-linkedin", channel: "LinkedIn", text: "Connection request with a short, personal note" },
  { day: "Day 3", icon: "fa-solid fa-envelope", channel: "Email", text: "A relevant case study and one clear question" },
  { day: "Day 6", icon: "fa-brands fa-whatsapp", channel: "WhatsApp", text: "Friendly follow-up with a booking link" },
  { day: "Day 10", icon: "fa-solid fa-envelope-open", channel: "Email", text: "Final check-in, then the lead moves to nurture" },
];

function AdsOutreach() {
  return (
    <div className="dp-ads">
      <div className="dp-ads__col">
        <span className="dp-chat__eyebrow">Paid ads · Meta</span>
        <div className="dp-ad" aria-label="Sample ad creative">
          <div className="dp-ad__head">
            <span className="dp-profile__avatar dp-profile__avatar--brand dp-ad__avatar" aria-hidden="true">YS</span>
            <div><strong>Your Store</strong><small>Sponsored</small></div>
          </div>
          <div className="dp-ad__visual">
            <span>Built to last 10 years.</span>
            <small>Free delivery in 48h</small>
          </div>
          <div className="dp-ad__cta"><span>Handmade leather bags</span><b>Order on WhatsApp</b></div>
        </div>
        <dl className="dp-kpis dp-kpis--compact dp-kpis--four">
          <div><dt>Reach</dt><dd>48.2k</dd></div>
          <div><dt>Clicks</dt><dd>1,310</dd></div>
          <div><dt>Leads</dt><dd>86</dd></div>
          <div><dt>Cost / lead</dt><dd>$4.10</dd></div>
        </dl>
      </div>
      <div className="dp-ads__col">
        <span className="dp-chat__eyebrow">Outreach sequence</span>
        <ol className="dp-seq">
          {sequence.map((s) => (
            <li key={s.day}>
              <span className="dp-seq__icon" aria-hidden="true"><i className={s.icon}></i></span>
              <div><strong>{s.day} · {s.channel}</strong><span>{s.text}</span></div>
            </li>
          ))}
        </ol>
        <dl className="dp-kpis dp-kpis--compact">
          <div><dt>Contacted</dt><dd>220</dd></div>
          <div><dt>Replies</dt><dd>41</dd></div>
          <div><dt>Calls booked</dt><dd>12</dd></div>
        </dl>
      </div>
    </div>
  );
}

/* ───────────────────────── 02 · Ad spend vs. net profit ───────────────────────── */

const channels = [
  { name: "Meta Ads", icon: "fa-brands fa-meta", spend: 9800, reported: 41200, verified: 31600, costs: 17900 },
  { name: "Google Ads", icon: "fa-brands fa-google", spend: 6200, reported: 24800, verified: 21900, costs: 12300 },
  { name: "TikTok Ads", icon: "fa-brands fa-tiktok", spend: 2400, reported: 7900, verified: 4100, costs: 2500 },
];

function ProfitTablePreview() {
  const [mode, setMode] = useState<"reported" | "verified">("verified");
  const totals = channels.reduce(
    (t, c) => ({
      spend: t.spend + c.spend,
      reported: t.reported + c.reported,
      verified: t.verified + c.verified,
      costs: t.costs + c.costs,
    }),
    { spend: 0, reported: 0, verified: 0, costs: 0 }
  );
  const gap = totals.reported - totals.verified;
  const rows = [...channels.map((c) => ({ ...c, total: false })), { name: "Total", icon: "", ...totals, total: true }];

  return (
    <div className="dp-card">
      <div className="dp-card__top">
        <div className="dp-seg" role="radiogroup" aria-label="Revenue source">
          <button type="button" role="radio" aria-checked={mode === "reported"} className={`dp-seg__btn${mode === "reported" ? " is-active" : ""}`} onClick={() => setMode("reported")}>
            <span>What ad platforms report</span>
          </button>
          <button type="button" role="radio" aria-checked={mode === "verified"} className={`dp-seg__btn${mode === "verified" ? " is-active" : ""}`} onClick={() => setMode("verified")}>
            <span>Bank-verified net profit</span>
          </button>
        </div>
        <span className={`dp-pill ${mode === "verified" ? "dp-pill--warn" : ""}`}>
          <i className="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
          Platforms over-reported revenue by {usd(gap)} ({Math.round((gap / totals.reported) * 100)}%)
        </span>
      </div>

      <div className="dp-table-wrap">
        <table className="dp-table">
          <caption className="sr-only">Ad spend compared with {mode === "reported" ? "platform-reported revenue" : "bank-verified net profit"}, last 30 days</caption>
          <thead>
            <tr>
              <th scope="col">Channel</th>
              <th scope="col">Ad spend</th>
              {mode === "reported" ? (
                <>
                  <th scope="col">Reported revenue</th>
                  <th scope="col">Reported ROAS</th>
                </>
              ) : (
                <>
                  <th scope="col">Verified revenue</th>
                  <th scope="col">COGS, shipping & refunds</th>
                  <th scope="col">Net profit</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const net = r.verified - r.costs - r.spend;
              return (
                <tr key={r.name} className={r.total ? "is-total" : undefined}>
                  <th scope="row">{r.icon && <i className={r.icon} aria-hidden="true"></i>} {r.name}</th>
                  <td>{usd(r.spend)}</td>
                  {mode === "reported" ? (
                    <>
                      <td>{usd(r.reported)}</td>
                      <td><span className="dp-good">{(r.reported / r.spend).toFixed(1)}x</span></td>
                    </>
                  ) : (
                    <>
                      <td>{usd(r.verified)}</td>
                      <td>-{usd(r.costs)}</td>
                      <td><span className={net >= 0 ? "dp-good" : "dp-bad"}>{usd(net)}</span></td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="dp-foot">
        Sample data · illustrative, last 30 days.{" "}
        {mode === "verified"
          ? "Every platform looked profitable on its own report. Reconciled with the bank, one channel was losing money."
          : "Every channel looks profitable here. Switch to bank-verified to see the real picture."}
      </p>
    </div>
  );
}

/* ───────────────────────── 03 · WhatsApp AI chat flow ───────────────────────── */

type Step =
  | { kind: "in" | "out"; text: string; time: string }
  | { kind: "event"; icon: string; text: string };

const script: Step[] = [
  { kind: "in", text: "Hi! Is the linen shirt available in medium?", time: "23:41" },
  { kind: "event", icon: "fa-solid fa-bolt", text: "AI agent replied in 4 seconds" },
  { kind: "out", text: "Hi! Yes, the Linen Shirt in Sand is in stock in M. It is $39 with delivery in 1 to 2 days. Shall I reserve one for you?", time: "23:41" },
  { kind: "in", text: "Yes please. Can I pay cash on delivery?", time: "23:42" },
  { kind: "out", text: "Of course, cash on delivery is available. Please share your name and delivery address.", time: "23:42" },
  { kind: "event", icon: "fa-solid fa-user-check", text: "Lead qualified · size M · COD" },
  { kind: "in", text: "Sara Ahmed, 12 Lake Road, Apt 4B", time: "23:43" },
  { kind: "out", text: "Thanks, Sara! Order #4821 is confirmed: 1 × Linen Shirt (M), $39, cash on delivery. Your tracking link arrives tomorrow morning.", time: "23:43" },
  { kind: "event", icon: "fa-solid fa-address-book", text: "Deal created in CRM · follow-up scheduled" },
  { kind: "event", icon: "fa-brands fa-meta", text: "Purchase sent to Meta CAPI with profit value" },
];

const STEP_MS = 1300;

function WhatsAppFlowPreview() {
  const [shown, setShown] = useState(0);
  const [started, setStarted] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);

  // Start when scrolled into view; show everything at once for reduced motion.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          if (reduced) setShown(script.length);
          else setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started || shown >= script.length) return;
    const id = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 300 : STEP_MS);
    return () => clearTimeout(id);
  }, [started, shown]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [shown]);

  const visible = script.slice(0, shown);
  const done = shown >= script.length;

  return (
    <div className="dp-card dp-chat" ref={rootRef}>
      <div className="dp-chat__phone">
        <div className="dp-chat__bar">
          <span className="dp-chat__avatar" aria-hidden="true"><i className="fa-solid fa-robot"></i></span>
          <div>
            <strong>Your Store · AI Sales Agent</strong>
            <small>{done ? "online" : "typing…"}</small>
          </div>
          <i className="fa-brands fa-whatsapp dp-chat__wa" aria-hidden="true"></i>
        </div>
        <div className="dp-chat__log" ref={logRef} aria-live="polite">
          {visible.map((s, idx) =>
            s.kind === "event" ? null : (
              <div key={idx} className={`dp-msg dp-msg--${s.kind}`}>
                <p>{s.text}</p>
                <time>{s.time}</time>
              </div>
            )
          )}
          {!done && started && <div className="dp-msg dp-msg--typing" aria-hidden="true"><span></span><span></span><span></span></div>}
        </div>
      </div>

      <div className="dp-chat__side">
        <span className="dp-chat__eyebrow">What happens automatically</span>
        <ol className="dp-events">
          {script.map((s, idx) =>
            s.kind !== "event" ? null : (
              <li key={idx} className={idx < shown ? "is-done" : undefined}>
                <i className={s.icon} aria-hidden="true"></i>
                <span>{s.text}</span>
              </li>
            )
          )}
        </ol>
        <dl className="dp-kpis dp-kpis--compact">
          <div><dt>First reply</dt><dd>4 sec</dd></div>
          <div><dt>Human time</dt><dd>0 min</dd></div>
          <div><dt>Order time</dt><dd>23:43</dd></div>
        </dl>
        <button
          type="button"
          className="dp-replay"
          onClick={() => {
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            setShown(0);
            setStarted(true);
          }}
          disabled={!done}
        >
          <i className="fa-solid fa-rotate-right" aria-hidden="true"></i> Replay conversation
        </button>
        <p className="dp-foot">Sample conversation · illustrative.</p>
      </div>
    </div>
  );
}
