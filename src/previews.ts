import { primary, order } from "./content";
export const colors = [
  "#87dbbe",
  "#72caff",
  "#ff9987",
  "#e8bf72",
  "#c4a5ff",
  "#77dbda",
  "#ffa969",
  "#b9db85",
  "#ef99b8",
];
export function sketch(c: CanvasRenderingContext2D, i: number, t: number) {
  const a = colors[i],
    k = Math.floor(t * 4) % 4;
  c.fillStyle = "#101d2b";
  c.fillRect(0, 0, 400, 200);
  c.fillStyle = a;
  c.strokeStyle = a;
  c.lineWidth = 3;
  c.font = "bold 17px monospace";
  const dot = (x: number, y: number, r: number) => {
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  if (i === 0 || i === 7) {
    const stages = i
      ? [
          "01  Dataset → Shelby",
          "02  Attach license",
          "03  Delivery receipt",
          "04  Record on Aptos",
        ]
      : [
          "$ inspect repository",
          "> plan dependencies",
          "> request approval",
          "> execute · validate",
        ];
    stages.forEach((s, j) => {
      c.fillStyle = j === k ? a : "#94a8bc";
      c.fillText(s, 28, 40 + j * 41);
    });
  }
  if (i === 1 || i === 2 || i === 4) {
    const values = i === 1 ? [77.1, 50.35] : i === 2 ? [3, 6, 4] : [24, 16, 21];
    values.forEach((v, j) => {
      const y = 49 + j * 51;
      c.fillStyle = "#cee3ed";
      c.fillText(
        i === 1
          ? ["Binary", "Multiclass"][j]
          : i === 2
            ? ["High", "Medium", "Low"][j]
            : "Game " + (j + 1),
        15,
        y,
      );
      c.fillStyle = a;
      c.fillRect(
        133,
        y - 15,
        v *
          (i === 1 ? 2 : i === 2 ? 30 : 7) *
          (i === 1 ? 1 : 0.85 + 0.15 * Math.cos(t * 6 + j)),
        16,
      );
      c.fillText(i === 1 ? v.toFixed(2) + "%" : String(v), 316, y);
    });
  }
  if (i === 3 || i === 6 || i === 5) {
    c.beginPath();
    for (let j = 0; j < 24; j++) {
      const x = 20 + j * 15,
        y = 104 + Math.sin(j * 0.46 + t * 2) * 32 + Math.cos(j * 2) * 13 - j;
      if (i === 3) {
        c.fillStyle = j % 3 ? a : "#f48883";
        c.fillRect(x, y - 22, 2, 45);
        c.fillRect(x - 4, y - 10, 10, 21);
      } else c.lineTo(x, y);
    }
    c.stroke();
    c.fillStyle = a;
    c.fillText(
      i === 3
        ? "OHLC · example"
        : i === 6
          ? "BTC · illustrative price path"
          : "00′   19′ Goal   76′ Equalizer",
      20,
      182,
    );
  }
  if (i === 8) {
    c.fillStyle = "#dcb587";
    c.fillRect(105, 5, 190, 190);
    c.fillStyle = "#1b2832";
    for (const x of [118, 282]) for (const y of [18, 182]) dot(x, y, 8);
    const d = Math.min(1, t * 1.7);
    dot(
      200 + 74 * Math.max(0, 2 * d - 1),
      100 - 74 * Math.max(0, 2 * d - 1),
      9,
    );
    c.fillStyle = "#fff";
    dot(135 + 52 * Math.min(1, d * 2), 165 - 52 * Math.min(1, d * 2), 10);
  }
}
export function show(c: CanvasRenderingContext2D, index: number, t: number) {
  const p = primary[index];
  c.fillStyle = "#091424";
  c.fillRect(0, 0, 800, 1240);
  const line = (s: string, y: number, size: number, color = "#f2f6ff") => {
    c.fillStyle = color;
    c.font = "600 " + size + "px Arial";
    c.fillText(s, 46, y, 710);
  };
  line(
    "PROJECTS     /     0" + (index + 1) + "   OF   09",
    105,
    42,
    colors[index],
  );
  line(p.name, 246, 94);
  line(p.tags[0], 330, 48);
  c.save();
  c.translate(30, 410);
  c.scale(1.85, 1.85);
  sketch(c, index, t);
  c.restore();
  line(
    index === 1 ? "Held-out accuracy" : "Illustrative demo",
    850,
    39,
    colors[index],
  );
  line("Open case study  ↗", 986, 58);
  line("‹   Prev       Pause       Next   ›", 1150, 50);
}
export const indexOf = (name: string) => order.indexOf(name);
