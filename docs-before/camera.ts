import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Mesh,
  PlaneGeometry,
  MeshBasicMaterial,
  TextureLoader,
  SRGBColorSpace,
  Group,
} from "three";
export function camera(
  canvas: HTMLCanvasElement,
  quality: string,
  initial: number,
  ready: () => void,
) {
  const gl = new WebGLRenderer({ canvas, alpha: true }),
    scene = new Scene(),
    cam = new PerspectiveCamera(),
    loader = new TextureLoader();
  const step = Math.PI / 3,
    width = 2 * Math.tan(step / 2),
    height = (width * 941) / 1672;
  const planes = new Map<number, Mesh<PlaneGeometry, MeshBasicMaterial>>();
  let dead = false,
    frame = 0,
    position = initial,
    target = initial,
    focus = [50, 50, 1],
    start = 0,
    from = initial,
    old = focus,
    next = focus,
    slow = 0,
    last = 0;
  const auto = quality === "Auto";
  let ratio = Math.min(
    devicePixelRatio,
    { Low: 0.75, Medium: 1, High: 1.5, Ultra: 2 }[quality] ??
      (navigator.hardwareConcurrency < 6 ? 1 : 1.5),
  );
  function resize() {
    let w = canvas.clientWidth,
      h = canvas.clientHeight;
    gl.setPixelRatio(ratio);
    gl.setSize(w, h, false);
    cam.aspect = w / h;
    cam.fov =
      (360 / Math.PI) * Math.atan(Math.min(height, width / cam.aspect) / 2);
    draw();
  }
  function draw() {
    cam.rotation.y = (2 - position) * step;
    cam.zoom = focus[2];
    cam.updateProjectionMatrix();
    const k = 1 - 1 / cam.zoom;
    cam.projectionMatrix.elements[8] =
      (focus[0] / 100 - 0.5) * width * k * cam.projectionMatrix.elements[0];
    cam.projectionMatrix.elements[9] =
      (0.5 - focus[1] / 100) * height * k * cam.projectionMatrix.elements[5];
    gl.render(scene, cam);
  }
  function load(i: number) {
    if (i < 0 || i > 4 || planes.has(i)) return;
    const wall = new Group();
    wall.rotation.y = (2 - i) * step;
    scene.add(wall);
    const plane = new Mesh(
      new PlaneGeometry(width + 0.0001, height),
      new MeshBasicMaterial({ color: 0x191510 }),
    );
    plane.position.z = -1;
    wall.add(plane);
    planes.set(i, plane);
    const low = quality === "Low" || (auto && innerWidth < 600);
    loader.load("/" + i + (low ? "-low" : "") + ".webp", (map) => {
      if (dead) {
        map.dispose();
        return;
      }
      map.colorSpace = SRGBColorSpace;
      plane.material.map = map;
      plane.material.color.set(0xffffff);
      plane.material.needsUpdate = true;
      draw();
      if (i === initial) {
        ready();
        load(i - 1);
        load(i + 1);
      }
    });
  }
  function animate(now: number) {
    if (auto && last && now - last > 29 && ++slow >= 4 && ratio > 0.76) {
      ratio = Math.max(0.65, ratio * 0.72);
      slow = 0;
      resize();
    }
    last = now;
    const t = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 1
      : Math.min(1, Math.max(0, (now - start) / (target === from ? 520 : 820)));
    const ease = t * t * (3 - 2 * t);
    position = from + (target - from) * ease;
    focus = old.map((n, i) => n + (next[i] - n) * ease);
    draw();
    if (t < 1) frame = requestAnimationFrame(animate);
    else {
      load(target - 1);
      load(target + 1);
    }
  }
  resize();
  load(initial);
  window.addEventListener("resize", resize);
  return {
    move(i: number, to = [50, 50, 1]) {
      cancelAnimationFrame(frame);
      load(i);
      last = 0;
      from = position;
      old = focus;
      next = to;
      target = i;
      start = performance.now();
      frame = requestAnimationFrame(animate);
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      planes.forEach((p) => {
        p.geometry.dispose();
        p.material.map?.dispose();
        p.material.dispose();
      });
      gl.dispose();
    },
  };
}
