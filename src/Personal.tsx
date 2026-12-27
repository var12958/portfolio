import { useState } from "react";
import { profile as p, projects } from "./content";
import { branches } from "./skills";
import "@fontsource/kalam/latin-400.css";
import "@fontsource/kalam/latin-700.css";
import "./personal.css";
export function Personal() {
  const [tab, set] = useState(0);
  return (
    <div className="personal">
      <small>
        varun@workspace:~$ whoami <b>▍</b>
      </small>
      <h1>{p.name}</h1>
      <div className="links">
        {[
          "Overview",
          "Education",
          "Journey",
          "Interests",
          "Beyond Code",
          "Connect",
        ].map((n, i) => (
          <button key={n} aria-pressed={tab === i} onClick={() => set(i)}>
            {n}
          </button>
        ))}
      </div>
      {
        [
          <p>
            I'm Varun, an Integrated M.Sc. Artificial Intelligence and Machine
            Learning student at Coimbatore Institute of Technology. I enjoy
            understanding how systems work, experimenting with data and building
            software that solves real problems.
            <br />
            <br />I like moving between disciplines, from data science and
            software engineering to quantitative research. Learning
            independently gives me room to try an idea and turn it into a
            working product.
          </p>,
          <p>{p.education}</p>,
          <p>
            I started my integrated degree at CIT in 2024. My projects take me
            from studying network traffic in MOBILESHIELD to building an agent
            that works with code in BEAST. At INNOVISION 2.0, LICENSEIT earned
            second place.
          </p>,
          <p>
            Artificial intelligence, data science, software engineering and
            quantitative research.
            <br />
            <br />
            {p.research}
          </p>,
          <p>
            {p.experience}
            <br />
            <br />I enjoy figuring out how a team can break a problem down,
            learn what’s missing and turn a plan into an event.
          </p>,
          <div className="links">
            {Object.entries(p.links).map(([n, u]) => (
              <a key={n} href={u}>
                {n === "Email" ? u.slice(7) : n} ↗
              </a>
            ))}
            <a download href={Object.values(p.resumes)[0]}>
              Download résumé
            </a>
          </div>,
        ][tab]
      }
    </div>
  );
}
export function MapView({
  index,
  set,
  open,
}: {
  index: number;
  set: (n: number) => void;
  open: (n: string) => void;
}) {
  const item = branches[index];
  return (
    <div className="notes">
      {item ? (
        <>
          <button onClick={() => set(-1)}>← Back to all skills</button>
          <button
            className="rubber"
            onClick={() => set(-1)}
            aria-label="Erase selection"
          >
            Eraser
          </button>
          <h2>{item[0]}</h2>
          <div className="writing">
            {item[2].split(", ").map((s, i) => (
              <span style={{ animationDelay: i * 50 + "ms" }} key={s}>
                {s}
              </span>
            ))}
          </div>
          <h3>
            {item[3].length
              ? "Applied in"
              : "Coursework · Artificial Neural Networks"}
          </h3>
          {item[3].map(
            (name) =>
              projects.some((i) => i.name === name) && (
                <button
                  key={name}
                  className="paperLink"
                  onClick={() => open(name)}
                >
                  {name} ↗
                </button>
              ),
          )}
        </>
      ) : (
        <>
          <h2>Varun’s tech stack</h2>
          <div className="choices">
            {branches.map(([n, s], i) => (
              <button className="mapChoice" key={n} onClick={() => set(i)}>
                {n}
                <small>{s}</small>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
