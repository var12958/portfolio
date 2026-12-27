import * as T from "three";
export type Paint = (c: CanvasRenderingContext2D) => void;
export function paint(w: number, h: number, fn: Paint) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  fn(el.getContext("2d")!);
  const t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function ink(
  c: CanvasRenderingContext2D,
  t: string,
  x: number,
  y: number,
  size: number,
  color = "#fff",
  weight = 500,
  mono = false,
) {
  c.fillStyle = color;
  c.font =
    weight + " " + size + "px " + (mono ? "Consolas,monospace" : "Arial");
  c.fillText(t, x, y);
}
export function panel(
  title: string,
  sub: string,
  bg = "#202938",
  accent = "#6fe8d4",
  dark = false,
) {
  return paint(768, 444, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, 768, 444);
    c.fillStyle = accent;
    c.fillRect(46, 65, 70, 9);
    ink(c, sub, 46, 142, 28, dark ? "#424953" : accent, 600, true);
    ink(
      c,
      title,
      44,
      266,
      Math.min(73, 1150 / title.length),
      dark ? "#151d28" : "#fff",
      700,
    );
    ink(
      c,
      "VARUN U S      /      CIT",
      48,
      386,
      22,
      dark ? "#545562" : "#abc1d4",
      500,
      true,
    );
  });
}
export function desktop(image?: HTMLImageElement) {
  return paint(1600, 900, (c) => {
    c.fillStyle = "#10223c";
    c.fillRect(0, 0, 1600, 900);
    if (image) c.drawImage(image, 0, 0, 1600, 900);
    const g = c.createLinearGradient(0, 0, 1250, 0);
    g.addColorStop(0, "#061224a6");
    g.addColorStop(1, "#06122400");
    c.fillStyle = g;
    c.fillRect(0, 0, 1600, 900);
    ink(c, ">_", 115, 248, 78, "#ffa477", 700, true);
    ink(c, "VARUN U S", 107, 428, 154, "#fff", 700);
    ink(c, "Engineer. Researcher. Builder.", 116, 523, 55, "#f3f7ff");
    c.fillStyle = "#ffad85";
    c.beginPath();
    c.roundRect(116, 626, 423, 107, 54);
    c.fill();
    ink(c, "Open desktop   ↗", 162, 695, 42, "#151d28", 600);
  });
}
export const editor = () =>
  paint(750, 1100, (c) => {
    c.fillStyle = "#101927";
    c.fillRect(0, 0, 750, 1100);
    ink(c, "●  ●  ●    BEAST   /   workflow", 45, 71, 31, "#81b7ff", 600, true);
    [
      "# Simulated workflow",
      "",
      "def run(task):",
      "    repo = inspect_repo()",
      "    plan = agent.plan(",
      "        task, repo",
      "    )",
      "    if approve(plan):",
      "        execute(plan)",
      "        validate()",
      "",
      "────────────────────────",
      "TESTS   /   résumé snapshot",
      "",
      "551 passed   ·   91% cover",
      "",
      "> Open BEAST  _",
    ].forEach((l, i) =>
      ink(
        c,
        l,
        46,
        155 + 53 * i,
        34,
        ["#93b1c7", "#f5b383", "#b49bff", "#89d7ea", "#e9edfb"][i % 5],
        500,
        true,
      ),
    );
  });
