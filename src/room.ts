import { show, sketch, colors } from "./previews";
import { books, drawMap } from "./skills";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { paint, ink, desktop, panel } from "./art";
import { awards, drives } from "./objects";
import { projects } from "./content";
export const step = Math.PI / 3;
const black = 0x151922,
  metal = 0x404956,
  white = 0xe7e2d8;
type Surface = number | T.Material;
export function build(scene: T.Scene, low: boolean, dirty: () => void) {
  const loader = new T.TextureLoader(),
    mats = new Map<number, T.Material>(),
    roots: T.Group[] = [],
    fans: T.Group[] = [],
    keys: T.Mesh[] = [],
    drops: T.Mesh[] = [];
  const tex = (s: string) => {
    const t = loader.load("/" + s + (low ? "-low" : "") + ".webp", dirty);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const mat = (color: Surface) => {
    if (typeof color !== "number") return color;
    if (!mats.has(color))
      mats.set(
        color,
        new T.MeshStandardMaterial({
          color,
          metalness: color === metal ? 0.55 : 0.09,
          roughness: 0.63,
        }),
      );
    return mats.get(color)!;
  };
  const oak = new T.MeshStandardMaterial({ map: tex("oak"), roughness: 0.46 }),
    wall = new T.MeshStandardMaterial({ map: tex("wall") }),
    city = new T.MeshBasicMaterial({ map: tex("city"), color: 0xbac7e0 });
  const basic = (color: number) => new T.MeshBasicMaterial({ color });
  const shade = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 5, 64, 64, 64);
    g.addColorStop(0, "#000e");
    g.addColorStop(0.58, "#0008");
    g.addColorStop(1, "#0000");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const shadow = new T.MeshBasicMaterial({
    map: shade,
    transparent: true,
    depthWrite: false,
  });
  const put = <M extends T.Object3D>(
    p: T.Object3D,
    m: M,
    x: number,
    y: number,
    z: number,
  ) => {
    m.position.set(x, y, z);
    p.add(m);
    return m;
  };
  const group = (p: T.Object3D, x: number, y: number, z: number, id = "") => {
    const g = put(p, new T.Group(), x, y, z);
    g.name = id;
    if (id) roots.push(g);
    return g;
  };
  const mesh = (
    p: T.Object3D,
    geo: T.BufferGeometry,
    s: Surface,
    x: number,
    y: number,
    z: number,
  ) => put(p, new T.Mesh(geo, mat(s)), x, y, z);
  const box = (
    p: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    s: Surface,
    r = 0,
  ) =>
    mesh(
      p,
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
      s,
      x,
      y,
      z,
    );
  const cyl = (
    p: T.Object3D,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    s: Surface,
    r2 = r,
  ) => mesh(p, new T.CylinderGeometry(r, r2, h, 32), s, x, y, z);
  const face = (
    p: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    t: T.Texture,
    lit = true,
  ) =>
    mesh(
      p,
      new T.PlaneGeometry(w, h),
      lit
        ? new T.MeshBasicMaterial({ map: t })
        : new T.MeshStandardMaterial({ map: t }),
      x,
      y,
      z,
    );
  function contact(p: T.Object3D, w: number, d: number, y = 0.08) {
    mesh(p, new T.PlaneGeometry(w, d), shadow, 0, y, 0).rotation.x =
      -Math.PI / 2;
  }
  function wire(
    p: T.Object3D,
    coords: number[][],
    r = 0.35,
    s: Surface = black,
  ) {
    mesh(
      p,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          coords.map(([x, y, z]) => new T.Vector3(x, y, z)),
        ),
        18,
        r,
        7,
        false,
      ),
      s,
      0,
      0,
      0,
    );
  }
  wall.map!.offset.x = 0.15;
  wall.map!.repeat.x = 0.85;
  const sky = put(
    scene,
    new T.HemisphereLight(0xd9e4ff, 0xb0a3a1, 1.45),
    0,
    90,
    0,
  );
  const sun = put(scene, new T.DirectionalLight(0xfff0d9, 1.2), -60, 150, 65);
  const zones = Array.from({ length: 5 }, (_, i) => {
    const p = group(scene, 0, 0, 0);
    p.rotation.y = (2 - i) * step;
    p.userData.zone = i;
    const w = 224 * Math.tan(step / 2);
    box(p, 0, 39, -225, 2 * w + 2, 276, 2, wall);
    // The worktop is a mitred section of the same wraparound counter.
    const geo = new T.BoxGeometry(1, 5, 128),
      pos = geo.attributes.position;
    for (let j = 0; j < pos.count; j++)
      pos.setX(j, pos.getX(j) * 2 * (158 - pos.getZ(j)) * Math.tan(step / 2));
    box(p, 0, 142, -159, w * 2, 3, 130, metal);
    mesh(p, geo, oak, 0, -2.5, -158);
    box(p, 0, 2, -219, 253, 4, 4, black);
    box(p, 0, 4.1, -219, 252, 0.36, 3, basic(0xffb684));
    box(p, w - 3, 56, -221, 5, 170, 5, metal);
    if (i !== 2) {
      box(p, 0, 110, -205, 245, 3, 32, oak);
      box(p, 0, 108, -193, 230, 0.6, 2, basic(0xffc894));
    }
    return p;
  });
  box(scene, 0, -80, 0, 900, 2, 900, oak);

  const accent = put(
    scene,
    new T.PointLight(0xffdaaf, 6000, 175, 1.84),
    -52,
    76,
    -125,
  );
  const back = group(scene, 0, 0, 0);
  back.rotation.y = Math.PI;
  box(back, 0, 39, -224, 264, 276, 4, wall);
  box(back, 0, -3, -160, 257, 6, 128, oak);
  const home = zones[2];
  box(home, -7, 73, -221, 224, 129, 4, black);
  box(home, -7, 73, -218, 219, 123, 1, city);
  for (const x of [-71, 50]) box(home, x, 73, -216, 3, 123, 4, black);
  box(home, -7, 10, -214, 228, 4, 16, metal);
  const dropMat = new T.MeshBasicMaterial({
    color: 0xd7edff,
    transparent: true,
    opacity: 0.38,
  });
  for (let i = 0; i < (low ? 8 : 24); i++) {
    const d = mesh(
      home,
      new T.SphereGeometry(0.26, 6, 5),
      dropMat,
      -108 + ((i * 47) % 205),
      16 + ((i * 41) % 100),
      -217,
    );
    d.scale.y = 2 + (i % 5);
    drops.push(d);
  }
  const lamp = group(home, -85, 0, -157, "Desk lamp");
  contact(lamp, 32, 22);
  cyl(lamp, 0, 1, 0, 9, 2, black);
  cyl(lamp, 0, 2.3, 0, 8, 0.7, metal);
  wire(
    lamp,
    [
      [0, 2, 0],
      [-5, 28, 0],
      [-7, 45, 0],
      [2, 55, 0],
      [12, 57, 0],
    ],
    1.05,
  );
  const head = group(lamp, 14, 53, 0);
  head.rotation.z = 0.38;
  cyl(head, 0, 0, 0, 4.6, 10, black, 11);
  cyl(head, 0, 6, 0, 3, 4, metal);
  const bulb = basic(0xffdea6);
  cyl(head, 0, -5, 0, 10.6, 0.7, bulb);
  const light = put(
    home,
    new T.PointLight(0xffb464, 7200, 150, 1.85),
    -67,
    45,
    -151,
  );
  light.shadow.mapSize.set(512, 512);
  light.shadow.bias = -0.001;
  light.shadow.normalBias = 0.15;
  const fill = put(
    home,
    new T.PointLight(0x519afa, 4700, 155, 1.85),
    23,
    33,
    -139,
  );
  function monitor(
    p: T.Group,
    x: number,
    z: number,
    w: number,
    h: number,
    id: string,
    map: T.Texture,
    angle = 0,
  ) {
    const g = group(p, x, 0, z, id);
    g.rotation.y = angle;
    contact(g, w, 43);
    box(g, 0, 1, 1, w * 0.46, 1.8, 19, metal, 1);
    box(g, 0, 16, -1, 6, 32, 4, black, 1);
    box(g, 0, 36, 0, w + 2, h + 2.6, 3, black, 1.1);
    const screen = face(g, 0, 36.3, 1.56, w, h, map);
    box(g, w * 0.46, 35.4 - h / 2, 1.57, 1.1, 0.25, 0.1, basic(0x82ffee));
    wire(g, [
      [6, 16, 0],
      [8, 1, -7],
      [22, 0.55, -14],
      [36, 0.6, -28],
    ]);
    return screen;
  }
  const main = monitor(home, 0, -164, 87, 49, "Desktop", desktop());
  loader.load("/dusk" + (low ? "-low" : "") + ".webp", (t) => {
    const m = main.material as T.MeshBasicMaterial;
    m.map?.dispose();
    m.map = desktop(t.image);
    t.dispose();
    dirty();
  });
  const reel = paint(800, 1240, (c) => show(c, 0, 0));
  const vertical = monitor(home, 62, -158, 33, 51, "Showcase", reel, -0.34);
  const pc = group(home, 94, 0, -189, "Hardware");
  pc.rotation.y = -0.33;
  contact(pc, 65, 62);
  box(pc, 0, 28, 0, 34, 56, 32, black, 1);
  box(pc, 0, 28, 16.1, 31, 52, 0.4, metal);
  for (let i = 0; i < 9; i++) box(pc, -11 + i * 2, 29, 16.6, 1, 46, 0.6, black);
  for (const y of [14, 39]) {
    const f = group(pc, 3, y, 18);
    fans.push(f);
    mesh(f, new T.TorusGeometry(10, 0.55, 8, 48), basic(0x7ca7c4), 0, 0, 0);
    for (let i = 0; i < 9; i++) {
      const a = i * 0.698;
      const b = box(
        f,
        Math.sin(a) * 5.5,
        Math.cos(a) * 5.5,
        0,
        3.3,
        7,
        0.5,
        0x10131e,
        0.4,
      );
      b.rotation.z = -a + 0.42;
    }
    cyl(f, 0, 0, 0, 2.6, 2, metal).rotation.x = Math.PI / 2;
  }
  box(pc, -2, 26, 19, 25, 3, 2, black);
  box(pc, -7, 26, 20.1, 9, 0.4, 0.1, basic(0xd4e9ff));
  box(
    pc,
    0,
    28,
    21,
    32,
    54,
    0.4,
    new T.MeshStandardMaterial({
      color: 0x749bbc,
      transparent: true,
      opacity: 0.16,
      roughness: 0.13,
    }),
  );
  const matPad = box(home, 3, 0.24, -119, 98, 0.42, 37, 0x232831, 0.3);
  const kb = group(home, -4, 0.45, -119, "Terminal");
  box(kb, 0, 1, 0, 51, 2, 18, black, 1);
  const cap = new RoundedBoxGeometry(2.92, 1.45, 2.89, 1, 0.34);
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 15; col++) {
      if (row === 4 && col > 3 && col < 10) continue;
      const long = row === 4 && col === 3;
      const key = mesh(
        kb,
        long ? new RoundedBoxGeometry(22, 1.4, 2.9, 1, 0.34) : cap,
        (!row && !col) || (row === 3 && col === 14)
          ? 0xf6834a
          : col < 2 || col > 12 || row === 4
            ? metal
            : 0xcbd1d5,
        long ? -3.3 : (col - 7) * 3.32,
        2.42,
        (row - 2) * 3.3,
      );
      keys.push(key);
    }

  const caps = new T.InstancedMesh(
    cap,
    new T.MeshStandardMaterial({ roughness: 0.52 }),
    keys.length - 1,
  );
  const unit = new T.Object3D();
  function press(i: number, y: number) {
    const k = keys[i];
    k.position.y = y;
    if (i === 63) return;
    unit.position.copy(k.position);
    unit.updateMatrix();
    caps.setMatrixAt(i > 63 ? i - 1 : i, unit.matrix);
    caps.instanceMatrix.needsUpdate = true;
  }
  keys.forEach((k, i) => {
    if (i === 63) return;
    kb.remove(k);
    press(i, 2.42);
    caps.setColorAt(
      i > 63 ? i - 1 : i,
      (k.material as T.MeshStandardMaterial).color,
    );
  });
  kb.add(caps);
  const legend = face(
    kb,
    0,
    3.17,
    0,
    49.8,
    16.5,
    paint(1500, 500, (c) => {
      [
        " 1 2 3 4 5 6 7 8 9 0 - =".replaceAll(" ", ""),
        " QWERTYUIOP[]",
        " ASDFGHJKL;",
        "  ZXCVBNM,.",
      ].forEach((l, i) =>
        [...l].forEach((k, j) =>
          ink(c, k, 100 * j + 43, i * 100 + 58, 32, "#253348", 700, true),
        ),
      );
    }),
  );
  legend.material.transparent = true;
  legend.rotation.x = -Math.PI / 2;
  contact(kb, 76, 29, 0.09);
  const mouse = mesh(home, new T.SphereGeometry(1, 24, 16), black, 34, 1, -118);
  mouse.scale.set(5, 4, 8);
  box(home, 34, 4.98, -120, 0.8, 0.6, 3, metal, 0.3);
  let cursor: T.Mesh | undefined;
  function laptop(p: T.Group, x: number, z: number, id: string) {
    const g = group(p, x, 0, z, id);
    g.rotation.y = 0.37;
    contact(g, 61, 48);
    box(g, 0, 0.8, 0, 40, 1.4, 27, metal, 0.7);
    box(g, 0, 1.6, -3, 36, 0.4, 14, black);
    for (let i = 0; i < 5; i++)
      box(g, 0, 1.83, -9 + i * 2.8, 35, 0.1, 0.24, metal);
    box(g, 0, 1.55, 9, 15, 0.2, 7, 0x727985);
    const lid = group(g, 0, 13, -15);
    lid.rotation.x = -0.16;
    if (id === "About Me")
      cursor = box(lid, 12, 8, 0.65, 0.6, 1.65, 0.03, basic(0x80efd1));
    box(lid, 0, 0, 0, 40, 24, 1, black, 0.6);
    face(
      lid,
      0,
      0,
      0.6,
      38.5,
      22,
      id === "About Me"
        ? paint(768, 444, (c) => {
            c.fillStyle = "#081322";
            c.fillRect(0, 0, 768, 444);
            ink(
              c,
              "varun@workspace:~$ whoami",
              32,
              69,
              38,
              "#86ecd2",
              600,
              true,
            );
            ink(c, "VARUN U S", 31, 167, 85, "#fffaf0", 700, true);
            ink(
              c,
              "Integrated M.Sc. AI & ML",
              34,
              237,
              43,
              "#e2efff",
              600,
              true,
            );
            ink(c, "CIT · CGPA 8.02/10", 34, 301, 45, "#aacbf5", 600, true);
            ink(c, "> More about me ↗", 34, 397, 49, "#ffb083", 700, true);
          })
        : paint(768, 444, (c) => {
            c.fillStyle = "#0c1724";
            c.fillRect(0, 0, 768, 444);
            ink(c, "GitHub", 46, 99, 62, "#fff", 700);
            ink(
              c,
              "var12958   /   repositories",
              46,
              165,
              33,
              "#76dfcc",
              600,
              true,
            );
            projects.slice(0, 5).forEach((p, i) => {
              ink(
                c,
                "▸  " + p.name,
                46,
                223 + i * 45,
                31,
                "#d1e7fd",
                500,
                true,
              );
              ink(
                c,
                p.stack.split(",")[0],
                495,
                223 + i * 45,
                28,
                "#cca588",
                500,
                true,
              );
            });
          }),
    );
  }
  laptop(home, -53, -136, "About Me");
  function paper(
    p: T.Group,
    x: number,
    z: number,
    id: string,
    title: string,
    angle: number,
  ) {
    const g = group(p, x, 0, z, id);
    g.rotation.y = angle;
    contact(g, 36, 39);
    box(g, 0, 0.55, 0, 23, 1, 29, id === "Research" ? 0x4a6c70 : white, 0.3);
    const pg = group(g, -11, 1.1, 0);
    pg.userData.page = true;
    face(
      pg,
      11,
      0,
      0,
      22,
      28,
      paint(460, 600, (c) => {
        c.fillStyle = "#f3ecda";
        c.fillRect(0, 0, 460, 600);
        ink(c, title, 35, 86, 49, "#172538", 700);
        ink(c, "VARUN U S", 36, 143, 26, "#374f6a", 600, true);
        for (let i = 0; i < 16; i++) {
          c.fillStyle = "#667480";
          c.fillRect(36, 192 + i * 22, i % 4 === 3 ? 201 : 380, 5);
        }
      }),
      false,
    ).rotation.x = -Math.PI / 2;
    box(g, 8, 1.25, -12, 3, 0.15, 8, 0xe07647);
  }
  paper(home, -46, -107, "Resume", "Résumé", -0.18);
  paper(home, 60, -125, "Research", "Research", 0.18);
  function plant(p: T.Group, x: number, z: number) {
    const g = group(p, x, 0, z);
    contact(g, 33, 24);
    cyl(g, 0, 8, 0, 9, 16, 0xb6afa3, 7);
    cyl(g, 0, 16, 0, 8, 0.3, 0x201914);
    for (let i = 0; i < 23; i++) {
      const a = i * 2.4,
        r = 3 + (i % 7);
      const leaf = mesh(
        g,
        new T.SphereGeometry(1, 10, 8),
        [0x254739, 0x527044, 0x395836][i % 3],
        Math.sin(a) * r,
        21 + (i % 11),
        Math.cos(a) * r,
      );
      leaf.scale.set(2 + (i % 3), 9 + (i % 6), 0.6);
      leaf.rotation.order = "YXZ";
      leaf.rotation.y = a;
      leaf.rotation.x = 0.18 + r * 0.093;
    }
  }
  plant(home, -98, -187);
  const mug = group(home, -70, 0, -121);
  contact(mug, 23, 23);
  cyl(mug, 0, 7, 0, 6, 14, 0x798ca2, 5.8);
  cyl(mug, 0, 14.05, 0, 5.6, 0.14, 0x180e0b);
  mesh(mug, new T.TorusGeometry(4, 1, 10, 32), white, -7, 7, 0);
  const id = group(home, 48, 0.55, -107, "Education");
  id.rotation.y = -0.3;
  box(id, 0, 1, 0, 14, 1, 9, white);
  face(id, 0, 1.6, 0, 14, 8, panel("CIT", "EDUCATION")).rotation.x =
    -Math.PI / 2;
  wire(
    id,
    [
      [-6, 1, 0],
      [-9, 1, 4],
      [-13, 1, 2],
      [-7, 1, -1],
    ],
    0.61,
    0xb34834,
  );
  const stand = group(home, 85, 0, -141, "Skills");
  cyl(stand, 0, 1, 0, 9, 2, black);
  cyl(stand, 0, 16, 0, 0.9, 32, metal);
  wire(
    stand,
    [
      [-9, 17, 0],
      [-10, 28, 0],
      [0, 33, 0],
      [10, 28, 0],
      [9, 17, 0],
    ],
    1.6,
  );
  for (const x of [-9, 9]) {
    const pad = cyl(stand, x, 16, 0, 7, 5, black);
    pad.rotation.z = 1.57;
  }
  const striker = group(home, 39, 0.52, -129, "Carrom Empire");
  cyl(striker, 0, 0.5, 0, 3.1, 1, 0xffab67);
  cyl(striker, 0, 1, 0, 2.2, 0.1, 0xc54528);
  const lab = zones[3];
  const idle = panel("All projects", "SEARCH / FILTER", "#132641");
  const display = monitor(lab, 89, -184, 29, 23, "Projects", idle, 0.38);
  const rack = group(lab, 0, 0, -179);
  contact(rack, 170, 36);
  box(rack, 0, 41, -7, 137, 77, 14, metal, 2);
  for (let i = 0; i < 4; i++) box(rack, 0, 4 + i * 24, 0, 137, 1, 14, black);
  const slots = drives.map((name, i) => {
    const g = group(
      lab,
      ((i % 3) - 1) * 44,
      64 - Math.floor(i / 3) * 24,
      -174,
      name,
    );
    const color = colors[i];
    box(g, 0, 0, 0, 42, 22, 6, black, 0.75);
    box(g, 0, -11, 0, 19, 1, 3, 0xd2ae69);
    face(
      g,
      0,
      0,
      3.1,
      41,
      21,
      paint(984, 504, (c) => {
        const p = projects.find((p) => p.name === name)!;
        c.fillStyle = "#101d2b";
        c.fillRect(0, 0, 984, 504);
        c.save();
        c.translate(20, 135);
        sketch(c, i, 0.26);
        c.restore();
        ink(c, name, 40, 92, 72, "#fff", 700);
        ink(c, p.tags[0], 436, 187, 36, color, 600);
        ink(
          c,
          p.stack
            .split(",")
            .slice(0, 2)
            .join(" · ")
            .slice(0, 23)
            .replace(/ · *$/, ""),
          436,
          268,
          33,
          "#c2d6e9",
        );
        ink(c, "Open project  ↗", 436, 375, 45, color, 600);
        c.fillStyle = color;
        c.fillRect(0, 0, 9, 504);
      }),
    );
    const led = basic(0x64747c);
    box(g, 19, 9, 3.2, 1.2, 0.5, 0.3, led);
    return { g, led, start: g.position.clone(), name };
  });
  const dock = group(lab, 8, 0, -142, "Dock");
  contact(dock, 62, 28);
  box(dock, 0, 4, 0, 50, 8, 17, metal, 1.4);
  box(dock, 0, 8, 0, 43, 0.2, 7, black);
  face(
    dock,
    0,
    4,
    8.6,
    37,
    6,
    paint(740, 120, (c) => {
      c.fillStyle = "#161923";
      c.fillRect(0, 0, 740, 120);
      ink(c, "SSD  /  DOCK", 44, 80, 54, "#9fddff", 600, true);
    }),
  );
  wire(lab, [
    [8, 4, -149],
    [4, 1, -152],
    [-31, 1, -151],
    [-42, 4, -165],
  ]);

  const wallZone = zones[1];
  box(wallZone, 0, 49, -189, 181, 97, 6, oak, 2);

  const cork = paint(1024, 512, (c) => {
    c.fillStyle = "#9e7454";
    c.fillRect(0, 0, 1024, 512);
    let seed = 37;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }
    for (let j = 0; j < 160000; j++) {
      c.fillStyle = rand() > 0.5 ? "#28100240" : "#ffdb9d40";
      c.fillRect(rand() * 1024, rand() * 512, 1 + rand() * 3, rand() * 3);
    }
  });
  box(
    wallZone,
    0,
    49,
    -185,
    175,
    91,
    2,
    new T.MeshStandardMaterial({ map: cork }),
  );

  const results = [
    "Internal selection winner",
    "Second place",
    "Global Top 70",
    "Top 20 finalist",
    "Exhibition shortlist",
    "Bybit · Android",
    "Cross-chain project",
  ];
  awards.forEach((n, i) => {
    const g = group(
      wallZone,
      (i < 4 ? i - 1.5 : i - 5) * 42,
      i < 4 ? 69 : 32,
      -182,
      n,
    );
    mesh(g, new T.PlaneGeometry(58, 44), shadow, 0.6, -1, -1);
    g.rotation.z = [0.055, -0.04, 0.018, -0.07, -0.04, 0.074, 0.01][i];
    box(g, 0, 0, 0, 38, 28, 0.35, white);
    face(
      g,
      0,
      0,
      0.22,
      38,
      28,
      paint(760, 560, (c) => {
        c.fillStyle = "#efede4";
        c.fillRect(0, 0, 760, 560);
        c.fillStyle = colors[i];
        c.fillRect(0, 0, 760, 70);
        ink(
          c,
          "0" + (i + 1) + "   /   ACHIEVEMENT NOTE",
          40,
          137,
          31,
          "#465466",
          600,
          true,
        );
        const parts =
          n.length > 20
            ? n
                .replace(/ (Hackathon|AI Competition|disclosure)/, "|$1")
                .split("|")
            : [n];
        parts.forEach((l, j) =>
          ink(
            c,
            l,
            36,
            247 + j * 72,
            Math.min(68, 1150 / l.length),
            "#19243a",
            700,
          ),
        );
        ink(
          c,
          results[i],
          38,
          462,
          Math.min(47, 1250 / results[i].length),
          "#235078",
          600,
        );
      }),
      false,
    );
    cyl(g, 0, 13, 0.65, 0.9, 1.3, 0xca4221).rotation.x = 1.57;
  });
  for (let i = 0; i < 3; i++) {
    const x = -67 + i * 18;
    wire(
      wallZone,
      [
        [x, 1, -135],
        [x - 10, 1, -151],
        [x + 10, 1, -159],
        [x, 1, -135],
      ],
      0.9,
      [0xe7863a, 0x3b58ba, 0x527784][i],
    );
    face(wallZone, x, 1, -128, 13, 16, panel("CIT", "HACKATHON")).rotation.x =
      -1.57;
  }
  plant(wallZone, 72, -169);
  const study = zones[0],
    whiteboard = group(study, -22, 48, -185, "Whiteboard");
  box(whiteboard, 0, 0, 0, 132, 74, 4, metal, 1.5);
  const map = paint(2200, 1212, (c) => drawMap(c));
  const surface = face(whiteboard, 0, 0, 2.2, 129, 71, map);
  box(whiteboard, 0, -36, 4, 117, 1, 5, metal);
  for (let i = 0; i < 3; i++)
    cyl(
      whiteboard,
      -46 + i * 13,
      -34.8,
      4,
      0.65,
      11,
      [0x214358, 0xae463a, 0x206d58][i],
    ).rotation.z = 1.57;
  const eraser = group(study, 19, 14, -180, "Eraser");
  box(eraser, 0, 0, 0, 13, 3, 4, black, 0.6);
  box(eraser, 0, 1.6, 0, 13, 0.6, 4, metal);
  for (const x of [-61, 61])
    cyl(whiteboard, x, 32, 2.55, 1.25, 0.7, 0x344d56).rotation.x = 1.57;
  let offset = 48;
  books.forEach((s, i) => {
    const w = [5, 4, 6, 5, 4, 6, 4, 5, 5][i],
      h = [39, 44, 41, 37, 46, 43, 38, 42, 46][i];
    const g = group(study, offset + w / 2, 0, -166 + (i % 3) * 0.6, s);
    offset += w + 0.26;
    g.rotation.z = i === 0 ? 0.06 : 0;
    const hue = [
      "#284455",
      "#9c4a38",
      "#2c5e53",
      "#dec699",
      "#213550",
      "#57787c",
      "#8c523c",
      "#384759",
      "#246152",
    ][i];
    box(g, 0, h / 2, 0, w - 0.4, h - 0.45, 23, 0xeee6d3);
    for (const k of [-1, 1])
      box(
        g,
        (k * (w - 0.2)) / 2,
        h / 2,
        0,
        0.2,
        h,
        24,
        new T.MeshStandardMaterial({ color: hue }),
      );
    box(
      g,
      0,
      h / 2,
      12,
      w,
      h,
      0.75,
      new T.MeshStandardMaterial({ color: hue }),
      0.3,
    );
    face(
      g,
      0,
      h / 2,
      12.42,
      h,
      w,
      paint(900, 110, (c) => {
        c.fillStyle = hue;
        c.fillRect(0, 0, 900, 110);
        for (let j = 0; j < 110; j += 3) {
          c.fillStyle = "#ffffff0a";
          c.fillRect(0, j, 900, 1);
        }
        const fg = i === 3 ? "#162639" : "#f6f2e6";
        ink(c, s, 89, 74, Math.min(57, 1300 / s.length), fg, 600);
        ink(c, "0" + (i + 1), 813, 70, 36, fg, 600, true);
        c.fillStyle = fg;
        c.fillRect(48, 10, 4, 90);
        c.fillRect(61, 10, 2, 90);
        c.fillRect(780, 10, 2, 90);
      }),
      false,
    ).rotation.z = -Math.PI / 2;
  });
  paper(study, -9, -126, "Research", "Research", 0.12);
  paper(study, -49, -135, "Education", "Coursework", -0.09);
  const pcb = group(study, 29, 0, -132, "Projects");
  box(pcb, 0, 1, 0, 29, 1, 21, 0x126452);
  for (let i = 0; i < 9; i++)
    box(
      pcb,
      ((i % 3) - 1) * 8,
      2.5,
      (Math.floor(i / 3) - 1) * 5,
      5,
      2,
      3,
      i % 2 ? metal : black,
    );
  const pro = zones[4];
  laptop(pro, -46, -145, "GitHub");
  plant(pro, 79, -161);
  const phone = group(pro, 0, 0, -133, "Contact");
  contact(phone, 36, 29);
  box(phone, 0, 2, 0, 26, 4, 20, metal, 1);
  const handset = group(phone, 0, 22, 0);
  handset.rotation.x = -0.2;
  box(handset, 0, 0, 0, 20, 40, 2, black, 2);
  const clock = () =>
    paint(440, 920, (c) => {
      c.fillStyle = "#203552";
      c.fillRect(0, 0, 440, 920);
      ink(
        c,
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        75,
        260,
        110,
      );
      ink(c, "Contact", 63, 610, 85);
      ink(c, "Open links  ↗", 75, 780, 46, "#99e2e1");
    });
  const mobile = face(handset, 0, 0, 1.1, 18.6, 38, clock());
  const cv = group(pro, 31, 0, -162, "Resume");
  box(cv, 0, 16, 0, 29, 32, 3, 0xcb985f);
  face(
    cv,
    0,
    17,
    1.6,
    27,
    25,
    panel("Résumé", "PDF    /    AI & ML", "#ebe6d9", "#da7554", true),
  );
  const exp = group(pro, -8, 62, -198, "Experience");
  box(exp, 0, 0, 0, 126, 48, 2, metal);
  face(
    exp,
    0,
    0,
    1.1,
    123,
    46,
    panel("Finance Associate", "ENTREPRENEURSHIP DEVELOPMENT CELL", "#162833"),
  );
  paper(pro, 43, -117, "Research", "Notes", -0.06);

  const memo = group(home, -31, 9, -161);
  box(memo, 0, 0, 0, 15, 10, 0.15, 0xffbf64);
  memo.rotation.z = -0.09;
  face(
    memo,
    0,
    0,
    0.1,
    15,
    10,
    paint(450, 300, (c) => {
      c.fillStyle = "#f7c363";
      c.fillRect(0, 0, 450, 300);
      ink(c, "TODO", 32, 72, 50, "#403320", 700, true);
      ink(c, "[ ] test agent", 25, 158, 43, "#43392c", 600, true);
      ink(c, "[ ] push code", 25, 232, 43, "#43392c", 600, true);
    }),
    false,
  );
  const award = group(wallZone, 10, 0, -134);
  contact(award, 40, 32);
  box(award, 0, 2, 0, 22, 4, 13, black, 1);
  const brass = new T.MeshStandardMaterial({
    color: 0xdd9955,
    roughness: 0.29,
    metalness: 0.36,
  });
  cyl(award, 0, 8, 0, 2, 8, brass, 5);
  cyl(award, 0, 18, 0, 9, 13, brass, 2);
  cyl(award, 0, 24.55, 0, 8.3, 0.08, 0x613920);
  for (const x of [-1, 1])
    mesh(award, new T.TorusGeometry(4, 0.8, 10, 24), brass, x * 7, 19, 0);
  for (const parent of [study, pro, wallZone]) {
    const cup = group(
      parent,
      parent === pro ? 56 : parent === study ? -75 : 37,
      0,
      -148,
    );
    contact(cup, 23, 24);
    cyl(cup, 0, 7, 0, 6, 14, metal, 5);
    cyl(cup, 0, 14.1, 0, 5.7, 0.2, black);
    for (let j = 0; j < 8; j++) {
      const pen = cyl(
        cup,
        Math.sin(j * 2) * 3.4,
        17,
        (j % 4) - 2,
        0.55,
        14 + (j % 5),
        [0xfc7541, white, black, metal][j % 4],
      );
      pen.rotation.z = (j - 4) * 0.08;
    }
  }
  for (let j = 0; j < 14; j++) {
    box(pcb, -13 + j * 2, 2, 8, 0.6, 1, 2, brass);
    box(pcb, -13 + j * 2, 2, -8, 0.6, 1, 2, brass);
  }
  wire(study, [
    [33, 2, -142],
    [32, 1, -161],
    [21, 1, -174],
    [-2, 1, -199],
  ]);
  for (const r of roots) {
    r.userData.base = r.position.clone();
    r.traverse((o) => {
      if (o instanceof T.Mesh && !(o.geometry instanceof T.PlaneGeometry))
        o.castShadow = true;
    });
  }
  matPad.receiveShadow = true;
  for (const z of zones)
    z.children.forEach((o) => {
      if (o instanceof T.Mesh) o.receiveShadow = true;
    });

  // Batch repeated static surfaces in each local frame. Movable parts remain independent.
  scene.traverse((o) => {
    if (!(o instanceof T.Group)) return;
    const sets = new Map<T.Material, T.Mesh[]>();
    for (const m of o.children)
      if (
        m instanceof T.Mesh &&
        !(m instanceof T.InstancedMesh) &&
        m.material instanceof T.MeshStandardMaterial &&
        !m.material.map &&
        m !== keys[63] &&
        m !== matPad
      ) {
        const a = sets.get(m.material) || [];
        a.push(m);
        sets.set(m.material, a);
      }
    for (const [material, items] of sets) {
      if (items.length < 3) continue;
      const parts = items.map((m) => {
        m.updateMatrix();
        const g = m.geometry.index
          ? m.geometry.toNonIndexed()
          : m.geometry.clone();
        g.applyMatrix4(m.matrix);
        return g;
      });
      const merged = mergeGeometries(parts);
      if (merged) {
        items.forEach((m) => o.remove(m));
        const batch = mesh(o, merged, material, 0, 0, 0);
        batch.castShadow = items[0].castShadow;
      }
      parts.forEach((g) => g.dispose());
    }
  });
  return {
    map,
    surface,
    cursor,
    press,
    accent,
    zones,
    roots,
    slots,
    display,
    idle,
    reel,
    vertical,
    fans,
    keys,
    drops,
    light,
    fill,
    bulb,
    sky,
    sun,
    city,
    mobile,
    clock,
  };
}
