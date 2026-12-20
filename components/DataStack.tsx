/**
 * 5-Stage Data & AI Pipeline: light chevrons on a dark screen inside a landscape
 * phone. Pure CSS (clip-path chevrons), no JS. On small screens the phone
 * turns portrait and the chevrons stack vertically.
 */
const stages = [
  { title: "Sources", icon: "fa-solid fa-database", light: "#dbeafe", mid: "#bfdbfe", ink: "#1e3a8a" },
  { title: "Tracking & Ingestion", icon: "fa-solid fa-arrows-rotate", light: "#cffafe", mid: "#a5f3fc", ink: "#155e75" },
  { title: "Transformation", icon: "fa-solid fa-gears", light: "#e0e7ff", mid: "#c7d2fe", ink: "#3730a3" },
  { title: "Warehouse", icon: "fa-solid fa-cube", light: "#ccfbf1", mid: "#99f6e4", ink: "#115e59" },
  { title: "BI, AI & Activation", icon: "fa-solid fa-chart-line", light: "#dcfce7", mid: "#bbf7d0", ink: "#166534" },
];

export default function DataStack() {
  return (
    <section className="pipe-section" id="data-stack" aria-labelledby="data-stack-title">
      <div className="container">
        <div className="section__header">
          <span className="section__badge">5-Stage Data &amp; AI Pipeline</span>
          <h2 id="data-stack-title" className="section__title">
            From Scattered Sources to <span className="gradient-text">Automated Decisions</span>
          </h2>
        </div>

        <div className="pipe-phone">
          <div className="pipe-phone__screen">
            <span className="pipe-phone__island" aria-hidden="true"></span>

            <span className="pipe-app__live"><i aria-hidden="true"></i> Live</span>

            <ol className="pipe-flow">
              {stages.map((s, i) => (
                <li
                  className="pipe-step"
                  key={s.title}
                  style={{ ["--light" as string]: s.light, ["--mid" as string]: s.mid, ["--ink" as string]: s.ink }}
                >
                  <span className="sr-only">Stage {i + 1}: </span>
                  <span className="pipe-step__icon" aria-hidden="true"><i className={s.icon}></i></span>
                  <span className="pipe-step__title">{s.title}</span>
                </li>
              ))}
            </ol>

            <span className="pipe-phone__home" aria-hidden="true"></span>
          </div>
        </div>
      </div>
    </section>
  );
}
