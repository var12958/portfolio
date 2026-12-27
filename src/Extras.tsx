import { useState } from "react";
import { profile } from "./content";
export function Demo({ name }: { name: string }) {
  const [index, set] = useState(0);
  if (name === "MEDICARE")
    return (
      <>
        <h3>Synthetic queue demo</h3>
        <p>Fictional cases with preassigned priorities. No model inference.</p>
        {["A03 · High", "A01 · Medium", "A02 · Low"].slice(index).map((s) => (
          <pre key={s}>{s}</pre>
        ))}
        <button onClick={() => set((index + 1) % 4)}>
          {index === 3 ? "Reset" : "Mark first case seen"}
        </button>
      </>
    );
  if (name === "Statistella")
    return (
      <>
        <h3>Illustrative basketball data</h3>
        <button onClick={() => set(1 - index)}>
          {index ? "Show points" : "Show rebounds"}
        </button>
        {(index ? [9, 12, 7] : [24, 16, 21]).map((n, i) => (
          <p key={i}>
            Game {i + 1} · {n}
            <meter value={n} max={30} />
          </p>
        ))}
      </>
    );
  if (name === "MatchPulse" || name === "LICENSEIT") {
    const match = name === "MatchPulse";
    const steps = match
      ? ["00′  Kickoff · 0–0", "19′  Home goal · 1–0", "76′  Equalizer · 1–1"]
      : [
          "Store dataset on Shelby",
          "Attach license terms",
          "Issue a receipt for delivery",
          "Log the receipt on Aptos",
        ];
    return (
      <>
        <h3>{match ? "Simulated match" : "Access tracking"}</h3>
        <pre>{steps.slice(0, index + 1).join("\n↓\n")}</pre>
        <button onClick={() => set((index + 1) % steps.length)}>
          {index === steps.length - 1 ? "Restart" : "Next step"}
        </button>
      </>
    );
  }
  return null;
}
export function Proof({ title }: { title: string }) {
  const record = records.find((r) => r.title === title);
  const link = record?.linkedinPostUrl;
  return (
    <div className="links">
      {record?.certificateImage && (
        <a href={record.certificateImage}>Preview certificate</a>
      )}
      <a target="_blank" rel="noreferrer" href={link || profile.links.LinkedIn}>
        {link ? "View original LinkedIn post" : "Visit LinkedIn profile"} ↗
      </a>
    </div>
  );
}
import data from "./achievements.json";
import { z } from "zod";
const records = z
  .array(
    z.object({
      title: z.string(),
      linkedinPostUrl: z
        .url()
        .refine((s) =>
          /^https:\/\/(www\.)?linkedin\.com\/(posts|feed\/update)\//.test(s),
        )
        .nullable(),
      certificateImage: z.string().nullable(),
    }),
  )
  .parse(data);
