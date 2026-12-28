import { useRef, useEffect, useState } from "react";
import {
  primary,
  projects,
  paths,
  repository,
  url,
  type Project,
} from "./content";
import { sketch, colors, indexOf } from "./previews";
import "./gallery.css";
export function Preview({ name }: { name: string }) {
  const ref = useRef<HTMLCanvasElement>(null),
    i = indexOf(name);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    let frame = 0;
    const render = (t: number) => sketch(c, i, t);
    render(0.35);
    const el = ref.current!;
    const start = () => {
      if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
      const born = performance.now();
      cancelAnimationFrame(frame);
      function tick(now: number) {
        const t = (now - born) / 2400;
        render(Math.min(t, 0.999));
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    };
    el.addEventListener("pointerenter", start);
    el.addEventListener("click", start);
    el.addEventListener("focus", start);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerenter", start);
      el.removeEventListener("click", start);
      el.removeEventListener("focus", start);
    };
  }, [i]);
  return (
    <figure>
      <canvas
        ref={ref}
        width="400"
        height="200"
        role="button"
        tabIndex={0}
        aria-label={"Replay " + name + " preview"}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.currentTarget.click();
          }
        }}
      />
      <figcaption>
        {i === 1 ? "Held-out accuracy" : "Illustration · tap to replay"}
      </figcaption>
    </figure>
  );
}
export function Gallery({
  domain,
  q,
  all,
  open,
}: {
  domain: string;
  q: string;
  all: boolean;
  open?: (n: string) => void;
}) {
  const [path, set] = useState("");
  const matches = (i: Project) =>
    Object.values(i).join(" ").toLowerCase().includes(q.toLowerCase()) &&
    (domain === "All" || i.tags.includes(domain));
  const list = primary.filter(
    (i) => matches(i) && (!path || paths[path].includes(i.name)),
  );
  const extras = projects.filter((i) => !i.primary && matches(i));
  const link = (i: Project) => (
    <a
      className="row"
      href={url(i)}
      key={i.name}
      onClick={(e) => {
        if (open && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          open(i.name);
        }
      }}
    >
      {i.name} ↗
    </a>
  );
  return (
    <>
      {all && (
        <div className="links careers">
          {["", ...Object.keys(paths)].map((n) => (
            <button key={n} aria-pressed={n === path} onClick={() => set(n)}>
              {n || "All career paths"}
            </button>
          ))}
        </div>
      )}
      <p aria-live="polite">
        {list.length} of {primary.length} primary projects
      </p>
      <div className="gallery">
        {list.map((i) => (
          <section
            key={i.name}
            style={{ borderTopColor: colors[indexOf(i.name)] }}
          >
            <Preview name={i.name} />
            <small>{i.tags[0]}</small>
            {link(i)}
            <p>{i.summary}</p>
            <small>{i.stack}</small>
            {repository(i) ? (
              <a target="_blank" rel="noreferrer" href={repository(i)!}>
                GitHub ↗
              </a>
            ) : (
              <span>Repository unavailable</span>
            )}
          </section>
        ))}
      </div>
      {!!extras.length && !path && (
        <section>
          <h3>More Projects & Experiments</h3>
          {extras.map(link)}
        </section>
      )}
    </>
  );
}
export function Quant() {
  const [days, set] = useState(1),
    [cost, fee] = useState(10),
    [prob, predict] = useState(60);
  return (
    <section>
      <h3>Research notebook</h3>
      <div className="links">
        {[1, 5, 10].map((n) => (
          <button key={n} aria-pressed={days === n} onClick={() => set(n)}>
            {n} day forecast
          </button>
        ))}
      </div>
      <p>
        Each of five stocks has a {days}-day target. Purging excludes
        overlapping labels before each advancing test window.
      </p>
      <pre>
        Train → Purge → Calibrate → Test → Advance\n
        {["Train", "  Train", "    Train"]
          .map((s) => s + " ░ " + days + "d")
          .join("\n")}
      </pre>
      <h3>Seven model families</h3>
      <p>
        Logistic Regression improved Brier score in four comparisons. Per-model
        scores and horizon breakdowns are unavailable.
      </p>
      {[
        "Brier improvement",
        "Net outperformance",
        "Significant after Holm",
      ].map((s, i) => (
        <p key={s}>
          {s} · {[4, 1, 0][i]}/15
          <meter max={15} value={[4, 1, 0][i]} />
        </p>
      ))}
      <h3>Illustrative sensitivity calculator</h3>
      <label>
        Forecast probability {prob}%{" "}
        <input
          type="range"
          value={prob}
          onChange={(e) => predict(+e.target.value)}
        />
      </label>
      <p>
        Brier loss for a positive outcome is{" "}
        {((1 - prob / 100) ** 2).toFixed(3)}. Calibration fits the probability
        mapping on held-out observations.
      </p>
      <label>
        One-way friction {cost} basis points{" "}
        <input
          type="range"
          value={cost}
          onChange={(e) => fee(+e.target.value)}
        />
      </label>
      <p>
        One entry and exit reduce gross performance by approximately{" "}
        {((cost * 2) / 100).toFixed(2)} percentage points at fixed notional. The
        research compared delayed long-only trades against buy-and-hold.
      </p>
    </section>
  );
}
