import { useState, useRef, useEffect } from "react";
import { profile as p, projects } from "./content";
const pages: Record<string, string> = {
  whoami: p.name,
  about: p.about,
  education: p.education,
  skills: Object.values(p.skills).join("\n"),
  projects: projects.map((i) => i.name + " — " + i.summary).join("\n"),
  achievements: p.awards.join("\n"),
  experience: p.experience,
  research: p.research,
  github: p.links.GitHub,
  linkedin: p.links.LinkedIn,
  resume: Object.values(p.resumes).join("\n"),
  contact: p.links.Email,
};
const commands = [
  "help",
  ...Object.keys(pages),
  "ls",
  "cd",
  "cat",
  "clear",
  "exit",
];
export function Terminal({ exit }: { exit: () => void }) {
  const [log, set] = useState("Workspace terminal · Type help to begin.\n"),
    [line, input] = useState(""),
    [dir, cd] = useState(""),
    history = useRef<string[]>([]),
    index = useRef(0),
    box = useRef<HTMLPreElement>(null);
  useEffect(() => {
    box.current!.scrollTop = box.current!.scrollHeight;
  }, [log]);
  const matches = commands.filter((c) => line && c.startsWith(line));
  return (
    <form
      className="terminal"
      onSubmit={(e) => {
        e.preventDefault();
        const [cmd, arg = ""] = line.trim().toLowerCase().split(/\s+/);
        let out = Object.hasOwn(pages, cmd)
          ? pages[cmd]
          : "Unknown command. Try help.";
        if (cmd === "help")
          out = commands.join("  ") + "\nTry cd projects, then cat . or cd ..";
        if (cmd === "exit") return exit();
        if (cmd === "ls")
          out = dir ? pages[dir] : Object.keys(pages).join("  ");
        if (cmd === "cd") {
          if (["..", "/", ""].includes(arg) || Object.hasOwn(pages, arg)) {
            cd(Object.hasOwn(pages, arg) ? arg : "");
            out = "";
          } else out = "Unknown section";
        }
        if (cmd === "cat") {
          const name = arg === "." || !arg ? dir : arg;
          out = Object.hasOwn(pages, name)
            ? pages[name]
            : "Choose a section with ls";
        }
        set(
          cmd === "clear"
            ? ""
            : log + "~/" + dir + " $ " + line + "\n" + out + "\n",
        );
        index.current = history.current.push(line);
        input("");
      }}
    >
      <pre ref={box}>{log}</pre>
      <label>
        ~/{dir} ${" "}
        <input
          autoFocus
          aria-label="Command"
          value={line}
          onChange={(e) => input(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Tab" && matches.length && !e.shiftKey) {
              e.preventDefault();
              input(matches[0] + " ");
            }
            if (["ArrowUp", "ArrowDown"].includes(e.key)) {
              e.preventDefault();
              index.current = Math.max(
                0,
                Math.min(
                  history.current.length,
                  index.current + (e.key === "ArrowUp" ? -1 : 1),
                ),
              );
              input(history.current[index.current] || "");
            }
          }}
        />
      </label>
      <small>{matches.join(" · ")}</small>
    </form>
  );
}
