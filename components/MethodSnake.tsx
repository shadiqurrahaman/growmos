/**
 * 5-step methodology drawn as a winding ribbon (SVG), with feathers at the
 * start, an arrowhead at the end, one colour per step, and short captions
 * (title + timing) that alternate below / above each curve. Captions are a real <ol> positioned over
 * the drawing, so screen readers get the steps in order; the SVG is decorative.
 *
 * Geometry (viewBox 1000 x 440): curve centres sit at x = 180, 340, 500, 660,
 * 820; top curves centre on y = 200, bottom curves on y = 250, radius 80.
 * The short 50-unit runs between curves keep the ribbon low; it scales with
 * the container width.
 */
export type SnakeStep = { num: string; title: string; when: string; deliver: string };

const COLORS = ["#E8562A", "#3B8BC2", "#9DB52B", "#F29A0E", "#1FA383"];

const SEGMENTS = [
  "M100 172 L100 250 A80 80 0 0 0 260 250 L260 224",
  "M260 226 L260 200 A80 80 0 0 1 420 200 L420 226",
  "M420 224 L420 250 A80 80 0 0 0 580 250 L580 224",
  "M580 226 L580 200 A80 80 0 0 1 740 200 L740 226",
  "M740 224 L740 250 A80 80 0 0 0 900 250 L900 150",
];

// Where each step's number sits (on the outermost point of its curve).
const NUMBER_AT: [number, number][] = [[180, 330], [340, 120], [500, 330], [660, 120], [820, 330]];
// Caption anchor (x in viewBox units) and side.
const CAPTIONS: { x: number; side: "below" | "above" }[] = [
  { x: 180, side: "below" },
  { x: 340, side: "above" },
  { x: 500, side: "below" },
  { x: 660, side: "above" },
  { x: 820, side: "below" },
];

export default function MethodSnake({ steps }: { steps: SnakeStep[] }) {
  return (
    <div className="snake">
      <svg className="snake__svg" viewBox="0 0 1000 440" aria-hidden="true" focusable="false">
        <defs>
          <filter id="snakeShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#0f172a" floodOpacity="0.16" />
          </filter>
        </defs>
        <g filter="url(#snakeShadow)">
          {/* tail feathers */}
          <polygon points="77,176 123,176 123,124 100,146 77,124" fill={COLORS[0]} />
          <polygon points="77,106 100,128 123,106 123,86 100,108 77,86" fill={COLORS[0]} />
          {SEGMENTS.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={COLORS[i]} strokeWidth="46" strokeLinecap="butt" />
          ))}
          {/* arrowhead */}
          <polygon points="862,154 938,154 900,86" fill={COLORS[4]} />
        </g>
        {NUMBER_AT.map(([x, y], i) => (
          <text key={i} x={x} y={y} className="snake__num" textAnchor="middle" dominantBaseline="central">
            {steps[i]?.num}
          </text>
        ))}
      </svg>

      <ol className="snake__captions">
        {steps.map((s, i) => (
          <li
            key={s.num}
            className={`snake__cap snake__cap--${CAPTIONS[i].side}`}
            style={{ left: `${CAPTIONS[i].x / 10}%`, ["--c" as string]: COLORS[i] }}
          >
            <h3><span className="sr-only">Step {s.num}: </span>{s.title}</h3>
            <span className="snake__when">{s.when}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
