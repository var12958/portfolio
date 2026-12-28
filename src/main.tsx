import { Personal, MapView } from "./Personal";
import { branchFor } from "./skills";
import { createRoot } from "react-dom/client";
import { useEffect, useState, useRef } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Settings2,
  BriefcaseBusiness,
  Sunset,
  Sun,
  CloudRain,
  MoveHorizontal,
  Minus,
  Maximize2,
  X,
  User,
  Folder,
  Code,
  Book,
  Medal,
  Microscope,
  GitFork,
  FileText,
  Mail,
  SquareTerminal,
} from "lucide-react";
import { zones, apps, projects, url } from "./content";
import { Portfolio, Study } from "./Portfolio";
import { Terminal } from "./Terminal";
const icons = [
  User,
  Folder,
  Code,
  Book,
  BriefcaseBusiness,
  Medal,
  Microscope,
  GitFork,
  FileText,
  Mail,
  SquareTerminal,
  Settings2,
];
const lights = ["Evening", "Rainy night", "Daylight"];

import { objects, labels, drives, awards } from "./objects";

import { Scan, ChevronLeft, ChevronRight } from "lucide-react";
const staticPage = location.pathname.startsWith("/recruiter");
function Room() {
  const [branch, setBranch] = useState(-1);
  const [zone, setZone] = useState(2),
    [slide, setSlide] = useState("Projects"),
    [paused, setPaused] = useState(false),
    [light, setLight] = useState(1),
    [lamp, toggle] = useState(true),
    [quality, setQ] = useState("Auto"),
    [pages, stack] = useState<string[]>([]),
    [mini, minimize] = useState(false),
    [max, maximize] = useState(false),
    [, busy] = useState(false),
    [loaded, show] = useState(false),
    [focus, zoom] = useState(""),
    [explore, directory] = useState(false),
    [drive, dock] = useState(""),
    [failed, fail] = useState(false);
  const tip = useRef<HTMLSpanElement>(null),
    pending = useRef(0);
  const canvas = useRef<HTMLCanvasElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    camera = useRef<ReturnType<typeof import("./engine").engine> | null>(null);
  const page = pages.at(-1),
    active = !!page && !mini,
    Light = [Sunset, CloudRain, Sun][light];
  const drag = useRef([0, 0, 0]),
    ignore = useRef(false),
    lock = useRef(0),
    timer = useRef(0);

  function open(name: string) {
    clearTimeout(pending.current);
    directory(false);
    if (drive && !active) {
      camera.current?.eject();
      dock("");
    }
    if (name === "Desk lamp") {
      toggle((v) => !v);
      return;
    }
    stack(active ? [...pages, name] : [name]);
    minimize(false);
  }
  function select(name: string) {
    directory(false);
    if (drive) {
      close();
      return;
    }
    clearTimeout(pending.current);
    if (name === "Showcase") {
      zoom("Showcase");
      const n = camera.current?.currentSlide() || "Projects";
      pending.current = window.setTimeout(() => open(n), 320);
      return;
    }
    if (
      ["Previous preview", "Next preview", "Toggle rotation"].includes(name)
    ) {
      camera.current?.stepSlide(
        name === "Previous preview" ? -1 : name === "Next preview" ? 1 : 0,
      );
      return;
    }
    if (name === "Dock") name = "Projects";
    if (zone === 3 && drives.includes(name) && camera.current?.load(name)) {
      dock(name);
      return;
    }
    if (name === "Desk lamp") return open(name);
    const idx = branchFor(name);
    if (idx >= 0 || name === "Eraser" || name === "Whiteboard") {
      setBranch(idx);
      name = "Whiteboard";
    }
    zoom(name);
    if (!loaded || matchMedia("(prefers-reduced-motion:reduce)").matches)
      return open(name);
    clearTimeout(pending.current);
    pending.current = window.setTimeout(
      () => open(name),
      ["About Me", "Whiteboard"].includes(name)
        ? 580
        : awards.includes(name)
          ? 560
          : 320,
    );
  }
  function close() {
    clearTimeout(pending.current);
    camera.current?.eject();
    dock("");
    stack([]);
    minimize(false);
    maximize(false);
    zoom("");
  }
  function back() {
    if (pages.length > 1) stack(pages.slice(0, -1));
    else close();
  }
  function go(i: number) {
    if (
      active ||
      i < 0 ||
      i > 4 ||
      zone === i ||
      performance.now() < lock.current
    )
      return;
    lock.current = performance.now() + 360;
    close();
    directory(false);
    setZone(i);
    busy(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => busy(false),
      matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 800,
    );
  }
  useEffect(() => {
    let cancelled = false;

    show(false);
    fail(false);
    const lost = () => {
      camera.current?.dispose();
      camera.current = null;
      show(false);
      fail(true);
    };
    const el = canvas.current!;
    el.addEventListener("webglcontextlost", lost, { once: true });
    import("./engine")
      .then((m) => {
        if (cancelled) return;
        camera.current = m.engine(
          el,
          quality,
          zone,
          (name) => {
            zoom(name);
            stack([name]);
            minimize(false);
          },
          tip.current!,
          (name, stopped) => {
            setSlide(name);
            setPaused(stopped);
          },
        );
        show(true);
      })
      .catch((e) => {
        console.warn(e);
        fail(true);
      });
    return () => {
      cancelled = true;
      el.removeEventListener("webglcontextlost", lost);
      camera.current?.dispose();
      camera.current = null;
    };
  }, [quality]);
  useEffect(
    () => camera.current?.move(zone, mini ? "" : focus),
    [zone, focus, mini, loaded],
  );
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (active) return;
      if (e.key === "Escape") {
        close();
        directory(false);
      }
      if (e.key.toLowerCase() === "h") directory(!explore);
      if (e.key === "ArrowLeft") go(zone - 1);
      if (e.key === "ArrowRight") go(zone + 1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  useEffect(() => {
    if (active) {
      dialog.current?.showModal();
      dialog.current?.querySelector("main")?.scrollTo(0, 0);
      if (page !== "Terminal") dialog.current?.focus();
    } else dialog.current?.close();
  }, [page, active]);
  useEffect(() => {
    camera.current?.lighting(light, lamp);
  }, [light, lamp, loaded]);
  const wheel = useRef([0, 0]);
  return (
    <div
      className="room"
      data-ready={loaded || failed}
      data-light={light}
      onClickCapture={(e) => {
        if (ignore.current && e.detail) {
          e.preventDefault();
          e.stopPropagation();
          ignore.current = false;
        }
      }}
      onPointerDown={(e) => {
        ignore.current = false;
        drag.current = [e.clientX, e.clientY, performance.now()];
      }}
      onPointerUp={(e) => {
        const [x, y, t] = drag.current,
          dx = e.clientX - x;
        if (
          !active &&
          Math.abs(dx) >
            Math.max(
              26,
              Math.min(70, (performance.now() - t) * 0.27),
              Math.abs(e.clientY - y),
            )
        ) {
          ignore.current = true;
          go(zone + Math.sign(dx));
        }
      }}
      onWheel={(e) => {
        if (active || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        const w = wheel.current,
          now = performance.now();
        if (now - w[0] > 180) w[1] = 0;
        w[0] = now;
        if (Number.isFinite(w[1]) && Math.abs((w[1] += e.deltaX)) > 48) {
          go(zone + Math.sign(w[1]));
          w[1] = Infinity;
        }
      }}
    >
      <canvas
        ref={canvas}
        aria-label="After Hours workspace"
        onPointerMove={(e) => {
          if (!e.buttons && e.pointerType === "mouse")
            camera.current?.highlight(e.clientX, e.clientY);
        }}
        onPointerLeave={() => camera.current?.clear()}
        onClick={(e) => {
          const id = camera.current?.pick(e.clientX, e.clientY);
          if (id) select(id);
          else directory(false);
        }}
      />
      {zone === 2 && loaded && (
        <div className="mobileReel">
          <button
            onClick={() => select("Previous preview")}
            aria-label="Previous preview"
          >
            ‹
          </button>
          <button onClick={() => select("Showcase")}>{slide} ↗</button>
          <button
            onClick={() => select("Toggle rotation")}
            aria-label={paused ? "Play rotation" : "Pause rotation"}
          >
            {paused ? "▶" : "Ⅱ"}
          </button>
          <button
            onClick={() => select("Next preview")}
            aria-label="Next preview"
          >
            ›
          </button>
        </div>
      )}
      {zone === 3 && loaded && !drive && (
        <div className="mobileReel">
          <button onClick={() => select("Projects")} style={{ fontSize: 14 }}>
            Browse all {drives.length} projects ↗
          </button>
        </div>
      )}
      <span hidden className="tip" ref={tip} />
      <header>
        <button className="brand" onClick={() => go(2)}>
          <span>&gt;_</span> Varun U S
        </button>
        <a
          className="pill"
          href="/recruiter/"
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey) {
              e.preventDefault();
              open("Recruiter mode");
            }
          }}
        >
          <BriefcaseBusiness />
          Recruiter mode
        </a>
        <button
          className="explore"
          aria-expanded={explore}
          onClick={() => directory(!explore)}
        >
          <Scan />
          Explore <kbd>H</kbd>
        </button>
        <button aria-label="Settings" onClick={() => open("Settings")}>
          <Settings2 />
        </button>
      </header>
      {(explore || failed) && (
        <aside aria-label="Interactive objects">
          <strong>{zones[zone]}</strong>
          {objects[zone].map((n) => (
            <button key={n} onClick={() => select(n)}>
              {labels[n] || n}
              <ArrowUpRight />
            </button>
          ))}
        </aside>
      )}
      {!loaded && !failed && (
        <div className="loading">Preparing workspace…</div>
      )}
      {drive && !active && !mini && (
        <button className="cancel" onClick={close}>
          Cancel insertion · {drive}
        </button>
      )}
      <footer>
        <button className="lights" onClick={() => setLight((light + 1) % 3)}>
          <Light />
          {lights[light]}
        </button>
        <nav>
          <button
            aria-label="Previous zone"
            disabled={!zone}
            onClick={() => go(zone - 1)}
          >
            <ChevronLeft />
          </button>
          <div>
            <button
              className="title"
              aria-live="polite"
              onClick={() =>
                select(
                  [
                    "Whiteboard",
                    "Achievements",
                    "Desktop",
                    "Projects",
                    "Contact",
                  ][zone],
                )
              }
            >
              {zones[zone]}
            </button>
            <div className="locations">
              {["Skills", "Achievements", "Home", "Projects", "Contact"].map(
                (n, i) => (
                  <button
                    key={n}
                    aria-label={n}
                    aria-current={i === zone}
                    onClick={() => go(i)}
                  >
                    {n}
                  </button>
                ),
              )}
            </div>
          </div>
          <button
            aria-label="Next zone"
            disabled={zone === 4}
            onClick={() => go(zone + 1)}
          >
            <ChevronRight />
          </button>
        </nav>
        {mini ? (
          <button onClick={() => minimize(false)}>Restore</button>
        ) : (
          <span>
            <MoveHorizontal /> Swipe to move
          </span>
        )}
      </footer>
      <dialog
        ref={dialog}
        className={
          (max ? "max " : "") +
          (page === "Whiteboard"
            ? "markerBoard"
            : page === "About Me"
              ? "profileShell"
              : "")
        }
        onCancel={(e) => {
          e.preventDefault();
          back();
        }}
        aria-label={page}
        onClick={(e) => {
          if (e.target === dialog.current) {
            if (
              page === "Whiteboard" &&
              camera.current?.pick(e.clientX, e.clientY) === "Eraser"
            )
              setBranch(-1);
            else close();
          }
        }}
      >
        <div className="bar">
          {pages.length > 1 && (
            <button aria-label="Back" onClick={back}>
              <ArrowLeft />
            </button>
          )}
          {page === "Whiteboard" ? "Skills & Expertise" : page}
          {drive && (
            <button className="eject" onClick={close}>
              Eject
            </button>
          )}
          <button aria-label="Minimize" onClick={() => minimize(true)}>
            <Minus />
          </button>
          <button aria-label="Maximize" onClick={() => maximize(!max)}>
            <Maximize2 />
          </button>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <main>
          {page === "Whiteboard" ? (
            <MapView index={branch} set={setBranch} open={open} />
          ) : page === "About Me" ? (
            <Personal />
          ) : page === "Hardware" ? (
            <>
              <h2>Inside the workstation</h2>
              <p>Intel Core Ultra 9 285K</p>
              <p>NVIDIA RTX 5060 Ti · 16 GB</p>
              <p>32 GB RAM</p>
            </>
          ) : page === "Desktop" ? (
            <>
              <small>VARUN U S / WORKSPACE</small>
              <h1>Desktop</h1>
              <div className="grid">
                {apps.map((a, i) => {
                  const Icon = icons[i];
                  return (
                    <button key={a} onClick={() => open(a)}>
                      <Icon />
                      {a}
                    </button>
                  );
                })}
              </div>
            </>
          ) : page === "Terminal" ? (
            <Terminal exit={back} />
          ) : page === "Settings" ? (
            <>
              <h2>Lighting</h2>
              <div className="links">
                {lights.map((l, i) => (
                  <button
                    key={l}
                    aria-pressed={i === light}
                    onClick={() => setLight(i)}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <h2>Graphics</h2>
              <div className="links">
                {[
                  "Auto",
                  "High",
                  "Balanced",
                  "Battery Saver",
                  "Low",
                  "Ultra",
                ].map((q) => (
                  <button
                    key={q}
                    aria-pressed={q === quality}
                    onClick={() => setQ(q)}
                  >
                    {q}
                  </button>
                ))}
                <a href="/recruiter/">Static</a>
              </div>
            </>
          ) : (
            page && <Portfolio page={page} open={open} />
          )}
        </main>
      </dialog>
    </div>
  );
}
const item = projects.find(
  (i) => url(i) === location.pathname.replace(/\/?$/, "/"),
);
if (location.pathname.startsWith("/projects/") && !item)
  location.replace("/recruiter/#projects");
createRoot(document.getElementById("root")!).render(
  item || staticPage ? (
    <main className="static">
      <a href="/">← Workspace</a>　
      {item && <a href="/recruiter/">Recruiter mode</a>}
      {item ? <Study item={item} /> : <Portfolio />}
    </main>
  ) : (
    <Room />
  ),
);
import "./layout.css";
