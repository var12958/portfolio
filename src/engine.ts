import { show } from "./previews";
import { books, branchFor, hitBranch, drawMap } from "./skills";
import * as T from "three";
import { build, step } from "./room";
import { panel } from "./art";
import { awards, drives, labels } from "./objects";
export function engine(
  canvas: HTMLCanvasElement,
  quality: string,
  initial: number,
  select: (id: string) => void,
  tip: HTMLElement,
  onSlide: (name: string, paused: boolean) => void,
) {
  const low = ["Low", "Battery Saver"].includes(quality),
    auto = quality === "Auto",
    gl = new T.WebGLRenderer({
      canvas,
      antialias: !low && !auto,
      powerPreference: "high-performance",
    });
  const context = gl.getContext(),
    debug = context.getExtension("WEBGL_debug_renderer_info");
  const software =
    !!debug &&
    /swiftshader|llvmpipe|software|warp/i.test(
      context.getParameter(debug.UNMASKED_RENDERER_WEBGL),
    );
  const limited = software || low;
  canvas.dataset.economy = String(limited);
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(42, 1, 1, 620),
    ray = new T.Raycaster();
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  let dead = false,
    dirty = true,
    zone = initial,
    position = initial,
    start = 0,
    from = initial,
    hover = "",
    focus = "",
    frame = 0,
    last = 0,
    slow = 0,
    minute = -1,
    pressed = -1,
    pressTime = 0,
    light = 1;
  const resting = () =>
    Math.min(
      devicePixelRatio,
      {
        Low: 1,
        "Battery Saver": 1,
        Balanced: 1.5,
        Medium: 1.5,
        High: 2,
        Ultra: 2.5,
      }[quality] ?? (innerWidth < 800 ? 2.5 : 1.6),
    );
  let ratio = resting();
  let slideIndex = Math.floor(Math.random() * drives.length),
    paused = reduce(),
    elapsed = 0,
    lastPaint = -1;
  function stepSlide(change: number) {
    if (change === 0) paused = !paused;
    else {
      slideIndex = (slideIndex + change + drives.length) % drives.length;
      elapsed = 0;
      paused = true;
    }
    lastPaint = -1;
  }
  const data = build(scene, low, () => (dirty = true));
  if (limited) {
    const cheap = new Map<T.MeshStandardMaterial, T.MeshLambertMaterial>();
    scene.traverse((m) => {
      if (m instanceof T.Mesh && m.material instanceof T.MeshStandardMaterial) {
        const s = m.material;
        if (!cheap.has(s))
          cheap.set(
            s,
            new T.MeshLambertMaterial({
              color: s.color,
              map: s.map,
              opacity: s.opacity,
              transparent: s.transparent,
            }),
          );
        m.material = cheap.get(s);
      }
    });
  }
  const { zones, roots, slots, display, idle, fans, drops } = data;
  let framed = "";
  let lastBranch = -1,
    mark = 0,
    fonts = false;
  Promise.all(
    [400, 700].map((w) => document.fonts.load(w + " 35px Kalam")),
  ).then(() => {
    fonts = true;
    dirty = true;
  });
  const born = performance.now(),
    intro = !sessionStorage.getItem("introduced");
  sessionStorage.setItem("introduced", "1");
  const current = (g: T.Object3D) => g.parent === zones[zone];
  const smooth = (x: number) => x * x * (3 - 2 * x);
  let selected = -1,
    progress = 0,
    dir = 0,
    zoom = 0;
  const target = new T.Vector3(),
    aim = new T.Vector3();
  const draw = () => {
    const a = (2 - position) * step;
    data.accent.position
      .set(-52, 76, -125)
      .applyAxisAngle(new T.Vector3(0, 1, 0), a);
    const aspect = cam.aspect;
    const vertical = Math.max(
      Math.min(44, (2 * Math.atan(0.67 / aspect) * 180) / Math.PI),
      (2 * Math.atan(0.56 / aspect) * 180) / Math.PI,
    );
    cam.fov = Math.min(77, Math.max(39, vertical)) - zoom * 10;
    cam.position
      .set(0, 57 + Math.sin(position * Math.PI) * 1.8, aspect < 0.9 ? 4 : 0)
      .applyAxisAngle(new T.Vector3(0, 1, 0), a);
    const n = Math.floor(position),
      heights = [43, 43, 25, 38, 41];
    aim
      .set(
        0,
        T.MathUtils.lerp(heights[n], heights[Math.min(4, n + 1)], position - n),
        -158,
      )
      .applyAxisAngle(new T.Vector3(0, 1, 0), a)
      .lerp(target, zoom * 0.67);
    if (framed === "About Me") {
      const center = new T.Vector3(-58.2, 13, -148.2);
      cam.position.lerp(
        center
          .clone()
          .addScaledVector(
            new T.Vector3(0.356, 0.159, 0.92),
            Math.max(53, 48 / aspect),
          ),
        zoom,
      );
      aim.lerp(center, zoom);
      cam.fov = T.MathUtils.lerp(cam.fov, 34, zoom);
    }
    if (framed === "Whiteboard") {
      aim.lerp(target, zoom);
      cam.fov = T.MathUtils.lerp(
        cam.fov,
        Math.max(29, Math.min(70, 48 / aspect)),
        zoom,
      );
    }
    if (aspect < 0.8 && zone === 2 && zoom === 0)
      cam.fov = Math.min(72, cam.fov);
    cam.lookAt(aim);
    cam.updateProjectionMatrix();
    zones.forEach(
      (g, i) =>
        (g.visible = Math.abs(position - i) < (aspect < 1 ? 1.1 : 1.55)),
    );
    gl.render(scene, cam);
    canvas.dataset.calls = String(gl.info.render.calls);
    canvas.dataset.textures = String(gl.info.memory.textures);
    dirty = false;
  };
  function resize() {
    if (position === zone) ratio = resting();
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    gl.setPixelRatio(
      Math.min(ratio, Math.sqrt((software ? 1750000 : 8800000) / (w * h))),
    );
    gl.setSize(w, h, false);
    cam.aspect = w / h;
    dirty = true;
  }
  function pick(x: number, y: number) {
    if (Math.abs(position - zone) > 0.02) return "";
    ray.setFromCamera(
      new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
      cam,
    );
    for (const hit of ray.intersectObjects(roots.filter(current), true)) {
      if (
        hit.object instanceof T.Mesh &&
        hit.object.material.depthWrite === false
      )
        continue;
      if (hit.object === data.vertical && hit.uv && hit.uv.y < 0.17)
        return hit.uv.x < 0.33
          ? "Previous preview"
          : hit.uv.x > 0.67
            ? "Next preview"
            : "Toggle rotation";
      let o: T.Object3D | null = hit.object;
      while (o && !o.name) o = o.parent;
      if (hit.object === data.surface && hit.uv)
        return hitBranch(hit.uv.x, hit.uv.y);
      if (o) return o.name;
    }
    return "";
  }
  function highlight(x: number, y: number) {
    hover = pick(x, y);
    tip.hidden = !hover;
    canvas.style.cursor = hover ? "pointer" : "grab";
    if (hover) {
      tip.textContent =
        (labels[hover] || hover) +
        (branchFor(hover) >= 0 ? " · Explore skills" : "") +
        (zone === 3 && drives.includes(hover) ? " · Load project" : "");
      tip.style.left =
        Math.max(8, Math.min(x + 14, innerWidth - tip.offsetWidth - 10)) + "px";
      tip.style.top = Math.max(6, y - tip.offsetHeight - 16) + "px";
    }
  }
  const clear = () => {
    hover = "";
    tip.hidden = true;
  };
  function move(i: number, id = "") {
    clear();
    if (zone !== i) {
      start = performance.now();
      from = position;
      zone = i;
    }
    focus = id;
    if (id) framed = id;
    const r = roots.find((o) => current(o) && o.name === id);
    if (r) {
      r.getWorldPosition(target);
      if (target.y < 2)
        target.y = [
          "Desktop",
          "Showcase",
          "Hardware",
          "Projects",
          "Contact",
        ].includes(id)
          ? 33
          : 6;
    } else focus = "";
    dirty = true;
  }
  function lighting(l: number, on: boolean) {
    light = l;
    data.light.intensity = on ? 8200 : 0;
    data.bulb.color.set(on ? 0xffedbc : 0x4a4840);
    data.sky.intensity = [1.4, 1.05, 2.55][l];
    data.sun.intensity = [1.3, 0.86, 2][l];
    data.sun.color.set([0xffc590, 0xc4d7ff, 0xfff3da][l]);
    data.city.color.set([0xeeb190, 0xb3bcdf, 0xffffff][l]);
    data.fill.intensity = l === 2 ? 1900 : 4200;
    drops.forEach((d) => (d.visible = l === 1));
    gl.shadowMap.enabled = on && !limited && quality !== "Medium";
    data.light.castShadow = gl.shadowMap.enabled;
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    dirty = true;
  }
  function eject() {
    if (selected >= 0) {
      dir = -1;
      const m = display.material as T.MeshBasicMaterial;
      if (m.map !== idle) m.map?.dispose();
      m.map = idle;
      canvas.dataset.drive = "returning";
      dirty = true;
    }
  }
  function load(name: string) {
    const i = drives.indexOf(name);
    if (zone !== 3 || i < 0 || selected !== -1) return false;
    selected = i;
    dir = 1;
    progress = 0;
    clear();
    canvas.dataset.drive = "loading";
    return true;
  }
  function key(e: KeyboardEvent) {
    if (e.key === "Escape" && dir === 1) eject();
    if (
      e.key.length !== 1 ||
      document.querySelector("dialog[open]") ||
      reduce()
    )
      return;
    if (pressed >= 0) data.press(pressed, 2.42);
    pressed = e.key === " " ? 63 : e.key.charCodeAt(0) % 58;
    pressTime = performance.now();
  }
  function tick(now: number) {
    if (dead) return;
    frame = requestAnimationFrame(tick);
    const dt = Math.min(120, now - last);
    if (
      document.hidden ||
      (!dirty &&
        !dir &&
        position === zone &&
        dt < (low ? 120 : 65) &&
        !hover &&
        Math.abs(zoom - (focus ? 1 : 0)) < 0.01 &&
        pressed < 0 &&
        now - born > 2200)
    )
      return;
    const reduced = reduce();
    if (zone === 2 && !document.querySelector("dialog[open]")) {
      const playing =
        !paused &&
        !hover.includes("preview") &&
        hover !== "Showcase" &&
        hover !== "Toggle rotation";
      if (playing) elapsed += Math.min(1000, now - last);
      if (elapsed >= 8000) {
        slideIndex = (slideIndex + 1) % drives.length;
        elapsed = 0;
        lastPaint = -1;
      }
      if (
        lastPaint < 0 ||
        (playing && elapsed - lastPaint > (limited ? 950 : 180))
      ) {
        const c = data.reel.image.getContext("2d")!;
        show(c, slideIndex, (elapsed % 4000) / 4000);
        if (paused) {
          c.fillStyle = "#091424";
          c.fillRect(0, 1050, 800, 190);
          c.fillStyle = "#fff";
          c.font = "bold 50px Arial";
          c.fillText("‹   Prev       Play       Next   ›", 46, 1150);
        }
        data.reel.needsUpdate = true;
        lastPaint = elapsed;
        dirty = true;
        canvas.dataset.showcase = drives[slideIndex];
        onSlide(drives[slideIndex], paused);
      }
    }
    if (
      auto &&
      !reduced &&
      position !== zone &&
      dt > 32 &&
      ++slow >= 4 &&
      ratio > 0.67
    ) {
      ratio = Math.max(0.62, ratio * 0.75);
      resize();
      slow = 0;
    }
    last = now;
    if (position !== zone) {
      position =
        from +
        (zone - from) * smooth(reduced ? 1 : Math.min(1, (now - start) / 820));
      dirty = true;
    }
    const end = focus ? 1 : 0;
    if (zoom !== end) {
      zoom = T.MathUtils.damp(zoom, end, 9, dt / 1000);
      if (reduced || Math.abs(zoom - end) < 0.005) zoom = end;
      dirty = true;
    }
    if (pressed >= 0) {
      const t = Math.min(1, (now - pressTime) / 210);
      data.press(pressed, 2.42 - 0.9 * Math.sin(Math.PI * t));
      if (t === 1) pressed = -1;
      dirty = true;
    }
    if (
      Math.abs(position - 2) < 0.7 &&
      !reduced &&
      !focus &&
      !limited &&
      !document.querySelector("dialog[open]")
    ) {
      fans.forEach((f) => (f.rotation.z = now * 0.002));
      if (light === 1)
        drops.forEach((d, i) => {
          d.position.y =
            15 +
            ((100000000 + 100 * i + 43 * i - now * (0.004 + (i % 4) * 0.002)) %
              100);
        });
      dirty = true;
    }
    if (zone === 4 && minute !== new Date().getMinutes()) {
      minute = new Date().getMinutes();
      const m = data.mobile.material as T.MeshBasicMaterial;
      m.map?.dispose();
      m.map = data.clock();
      dirty = true;
    }
    if (zone === 0) {
      const next = branchFor(hover);
      if (fonts || next !== lastBranch || mark < 1) {
        if (next !== lastBranch) mark = 0;
        lastBranch = next;
        mark = reduced ? 1 : Math.min(1, mark + dt / 175);
        drawMap(data.map.image.getContext("2d")!, next, mark);
        data.map.needsUpdate = true;
        dirty = true;
        fonts = false;
      }
    }
    if (zone === 2 && data.cursor) {
      const visible = reduced || Math.floor(now / 700) % 2 === 0;
      if (visible !== data.cursor.visible) {
        data.cursor.visible = visible;
        dirty = true;
      }
    }
    roots.forEach((g) => {
      if (selected >= 0 && g === slots[selected].g) return;
      const active =
        current(g) &&
        (g.name === hover ||
          focus === g.name ||
          (!reduced &&
            intro &&
            ["Desktop", "Showcase", "Terminal"][
              Math.floor((now - born) / 560)
            ] === g.name));
      const dist = active
        ? awards.includes(g.name)
          ? focus
            ? 35
            : 5
          : drives.includes(g.name) && zone === 3
            ? 6
            : books.includes(g.name) || g.name === "Skills"
              ? 4
              : 1.3
        : 0;
      const dest = g.userData.base.z + dist;
      if (Math.abs(dest - g.position.z) > 0.01) {
        g.position.z = reduced
          ? dest
          : T.MathUtils.damp(g.position.z, dest, 18, dt / 1000);
        dirty = true;
        g.traverse((o) => {
          if (o.userData.page)
            o.rotation.z = (g.position.z - g.userData.base.z) * 0.44;
          if (
            o instanceof T.Mesh &&
            o.material instanceof T.MeshBasicMaterial &&
            o.material.map &&
            o.material.depthWrite
          )
            o.material.color.setScalar(active ? 1.3 : 1);
        });
      }
    });
    if (selected >= 0 && dir) {
      const s = slots[selected];
      progress = T.MathUtils.clamp(
        progress + (reduced ? dir : (dir * dt) / 1350),
        0,
        1,
      );
      const p = progress,
        slide = smooth(Math.min(1, p / 0.23)),
        travel = smooth(T.MathUtils.clamp((p - 0.23) / 0.57, 0, 1)),
        seat = smooth(Math.max(0, (p - 0.8) / 0.2));
      s.g.position.copy(s.start);
      s.g.position.z += slide * 18;
      s.g.position.lerp(new T.Vector3(8, 30, -142), travel);
      s.g.position.y += Math.sin(Math.PI * travel) * 23 - seat * 11;
      s.g.rotation.y = Math.sin(travel * Math.PI) * -0.27;
      s.g.rotation.x = Math.sin(travel * Math.PI) * -0.16;
      s.led.color.set(p > 0.88 ? 0x76ffbe : 0x64747c);
      dirty = true;
      if (p === 1 && dir > 0) {
        dir = 0;
        canvas.dataset.drive = s.name;
        (display.material as T.MeshBasicMaterial).map = panel(
          s.name,
          "CONNECTED   /   SSD",
        );
        select(s.name);
      } else if (!p && dir < 0) {
        selected = -1;
        dir = 0;
        canvas.dataset.drive = "empty";
      }
    }
    if (auto && position === zone && now - start > 600 && ratio < resting()) {
      ratio = resting();
      resize();
    }
    if (dirty) draw();
  }
  resize();
  lighting(1, true);
  tick(performance.now());
  window.addEventListener("resize", resize);
  window.addEventListener("keydown", key);
  return {
    move,
    stepSlide,
    currentSlide: () => drives[slideIndex],
    highlight,
    clear,
    pick,
    load,
    eject,
    lighting,
    dispose() {
      dead = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", key);
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      idle.dispose();
      data.light.dispose();
      gl.dispose();
    },
  };
}
