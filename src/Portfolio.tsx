import { Gallery, Quant, Preview } from "./Gallery";
import { repository } from "./content";
import { notes } from "./notes";
import { Proof, Demo } from "./Extras";
import { useState } from "react";
import { profile as p, projects, domains, url, type Project } from "./content";
import { ArrowUpRight, Download } from "lucide-react";
function Architecture() {
  const [stage, set] = useState(0),
    [run, go] = useState(0);
  return (
    <>
      <h3>Inside BEAST</h3>
      <div className="links">
        {["Repository", "Planner", "Approval", "Tools", "Validation"].map(
          (s, i) => (
            <button key={s} aria-pressed={stage === i} onClick={() => set(i)}>
              {i + 1} · {s}
            </button>
          ),
        )}
      </div>
      <p>
        {
          [
            "Reads dependency manifests and retrieves context for the task.",
            "An LLM orders the work by dependency.",
            "The user reviews proposed actions before execution.",
            "Native tools carry out approved work.",
            "Tests feed results back into the next planning cycle.",
          ][stage]
        }
      </p>
      <pre>
        Simulated terminal · BEAST{"\n"}$ Add a parser test{"\n"}
        {
          [
            "Reading project context…",
            "Plan → add test, run suite. Awaiting approval.",
            "Approved → writing test and invoking Pytest…",
            "Validation finished. Review changes.",
          ][run]
        }
      </pre>
      <button onClick={() => go((run + 1) % 4)}>
        {["Plan task", "Approve", "Show result", "Restart"][run]}
      </button>
    </>
  );
}
export function Study({ item: i }: { item: Project }) {
  const n = notes[i.name];
  return (
    <article>
      <small>
        {i.status} · {i.tags.join(" / ")}
      </small>
      <h1>{i.name}</h1>
      <h3>{i.summary}</h3>
      {n && (
        <>
          <Preview name={i.name} />
          <h3>Problem</h3>
          <p>{n[0]}</p>
          <h3>Solution and implementation</h3>
        </>
      )}
      <p>{i.method}</p>
      {n && (
        <>
          <h3>Architecture</h3>
          <pre>{n[1]}</pre>
          <h3>Technology and methods</h3>
        </>
      )}
      <p>{i.stack}</p>
      {[i.challenge, i.architecture, i.dataset, i.ownership].map(
        (s) => s && <p key={s}>{s}</p>,
      )}
      {n && (
        <>
          <h3>Engineering decisions</h3>
          <p>{n[2]}</p>
          <h3>Evaluation</h3>
          {!i.metrics.length && <p>{n[3]}</p>}
        </>
      )}
      {i.metrics.length > 0 && (
        <>
          <small>
            {i.name === "QUANTRESEARCH"
              ? "Reported research results"
              : "Résumé snapshot"}
          </small>
          {i.metrics.map((m) => (
            <p key={m}>
              {m}
              {m.includes("accuracy") && (
                <meter min="0" max="100" value={parseFloat(m)} />
              )}
            </p>
          ))}
        </>
      )}
      <p>{i.limitations}</p>
      {i.name === "QUANTRESEARCH" && <Quant />}
      {n && (
        <>
          <h3>Possible next step</h3>
          <p>{n[4]}</p>
        </>
      )}
      <Demo name={i.name} />
      {i.repo === "BEAST" && <Architecture />}
      {i.images?.map((src) => (
        <img key={src} src={src} alt={i.name + " screenshot"} />
      ))}
      {i.demo && <a href={i.demo}>Demo</a>}
      <p>
        {repository(i) ? (
          <a href={repository(i)!} target="_blank" rel="noreferrer">
            View repository <ArrowUpRight />
          </a>
        ) : (
          "Repository unavailable"
        )}
      </p>
    </article>
  );
}
export function Portfolio({
  page = "Recruiter mode",
  open,
}: {
  page?: string;
  open?: (s: string) => void;
}) {
  const all = page === "Recruiter mode",
    [domain, choose] = useState("All"),
    [q, search] = useState("");
  const view = (name: string) => all || page === name;
  const specific = projects.find((i) => i.name === page);
  if (specific) return <Study item={specific} />;
  const relevant = (i: Project) => domain === "All" || i.tags.includes(domain);
  const stack = projects.filter(relevant).flatMap((i) => i.stack.split(", "));
  const rank = ([k, v]: string[]) =>
    +(k === domain || stack.some((s) => v.includes(s)));
  const links = (
    <div className="links">
      {Object.entries(p.links).map(([n, u]) => (
        <a key={n} href={u}>
          {n === "Email" ? u.slice(7) : n} <ArrowUpRight />
        </a>
      ))}
    </div>
  );
  return (
    <>
      {view("About Me") && (
        <>
          <small>Engineer. Researcher. Builder.</small>
          <h1>{p.name}</h1>
          <p>{p.about}</p>
          {links}
        </>
      )}
      {view("Resume") &&
        Object.entries(p.resumes).map(([n, u]) => (
          <section key={u}>
            <div className="links">
              <a href={u} target="_blank">
                {n} résumé ↗
              </a>
              <a download href={u}>
                <Download /> Download
              </a>
            </div>
            {!all && <iframe src={u} title={n} />}
          </section>
        ))}
      {view("Projects") && (
        <section id="projects">
          {all && <h2>Projects</h2>}

          <div className="links">
            <select
              aria-label="Domain"
              className={domain === "All" ? "" : "filtered"}
              value={domain}
              onChange={(e) => choose(e.target.value)}
            >
              {domains.map((d) => (
                <option key={d} value={d}>
                  {d === "All" ? "All Projects" : d}
                </option>
              ))}
            </select>
            <input
              placeholder="Search projects"
              aria-label="Search projects"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          <Gallery domain={domain} q={q} all={all} open={open} />
        </section>
      )}
      {view("Education") && (
        <section>
          <h2>Education</h2>
          <p>{p.education}</p>
        </section>
      )}
      {view("Skills") && (
        <section>
          <h2>Technical skills</h2>
          {Object.entries(p.skills)
            .sort((a, b) => rank(b) - rank(a))
            .map(([k, v]) => (
              <details key={k} open={all || undefined}>
                <summary>{k}</summary>
                <p>{v}</p>
                {projects
                  .filter(
                    (i) =>
                      i.tags.includes(k) ||
                      i.stack.split(", ").some((s) => v.includes(s)),
                  )
                  .map((i) => (
                    <a key={i.name} href={url(i)}>
                      {i.name} ↗　
                    </a>
                  ))}
              </details>
            ))}
        </section>
      )}
      {view("Achievements") && <h2>Achievements</h2>}
      {p.awards.map((a) => {
        const [name, text] = a.split("|");
        return (
          (view("Achievements") || page === name) && (
            <section key={name}>
              <small>Achievement note</small>
              <h3>{name}</h3>
              <p>{text}</p>
              <Proof title={name} />
              {text.includes("LICENSEIT") && (
                <a href="/projects/licenseit/">LICENSEIT ↗</a>
              )}
            </section>
          )
        );
      })}
      {view("Experience") && (
        <section>
          <h2>Experience</h2>
          <p>{p.experience}</p>
        </section>
      )}
      {view("Research") && (
        <section>
          <h2>Research interests</h2>
          <p>{p.research}</p>
          {p.publications.map((s) => (
            <p key={s}>{s}</p>
          ))}
        </section>
      )}
      {view("GitHub") && (
        <section>
          <h2>Open source</h2>
          <a href={p.links.GitHub}>GitHub profile ↗</a>
          <p>Selected activity · 26 December 2026</p>
          {p.activity.map((a) => (
            <a className="row" href={a.url} key={a.url}>
              {a.title}
              <small>
                {a.status} · {a.url.split("/")[4]}
              </small>
            </a>
          ))}
          <a className="row" href={p.links.GitHub + "/Tribunal"}>
            Tribunal <small>Fork</small>
          </a>
        </section>
      )}
      {view("Contact") && (
        <section>
          <h2>Contact</h2>
          {links}
        </section>
      )}
    </>
  );
}
