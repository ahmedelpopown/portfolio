/**
 * The hero character: a small robot head drawn with plain 2D canvas and a
 * hand-rolled perspective projection (no WebGL, no Three.js — this stays smooth
 * on a mid-range Android).
 *
 * It leans toward the pointer, the eyes follow it, and it flares on click.
 * Colours come from the CSS variables --accent-rgb and --body-rgb, so the
 * theme switcher recolours the head too.
 */

type Vec3 = [number, number, number];
type Projected = [number, number, number, number]; // x, y, z, perspective scale

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function readRgb(variable: string, fallback: [number, number, number]): [number, number, number] {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  const parts = raw.split(",");
  if (parts.length !== 3) return fallback;
  const out: [number, number, number] = [
    parseInt(parts[0], 10) || fallback[0],
    parseInt(parts[1], 10) || fallback[1],
    parseInt(parts[2], 10) || fallback[2],
  ];
  return out;
}

export type RobotHead = {
  /** Pointer position, each axis normalised to -1..1. */
  setPointer: (x: number, y: number) => void;
  /** Click / tap reaction. */
  pulse: () => void;
  /** Re-read the theme colours after a theme change. */
  refreshColors: () => void;
  /** Recompute canvas size and mesh density (call on resize). */
  resize: () => void;
  /** Pause the loop when the hero scrolls out of view or the tab is hidden. */
  setVisible: (visible: boolean) => void;
  destroy: () => void;
};

export function createRobotHead(canvas: HTMLCanvasElement): RobotHead {
  const context2d = canvas.getContext("2d");
  if (!context2d) throw new Error("This browser does not support 2D canvas.");
  const ctx = context2d;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let unit = 1; // shortest side, used to scale everything

  let accent: [number, number, number] = [255, 106, 31];
  let body: [number, number, number] = [84, 71, 58];

  let vertices: Vec3[] = [];
  let faces: number[][] = [];
  let ring: number[] = [];

  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let yaw = 0;
  let pitch = 0;
  let eyeX = 0;
  let eyeY = 0;
  let blink = 0;
  let nextBlink = 1800;
  let pulseAmount = 0;

  let visible = true;
  let scale = 1;
  let alpha = 1;

  let raf = 0;
  let last = 0;

  const glow = document.createElement("canvas");

  function buildGlow() {
    glow.width = glow.height = 128;
    const g = glow.getContext("2d");
    if (!g) return;
    const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, `rgba(${accent[0]},${accent[1]},${accent[2]},1)`);
    rg.addColorStop(0.28, `rgba(${accent[0]},${accent[1]},${accent[2]},.38)`);
    rg.addColorStop(1, `rgba(${accent[0]},${accent[1]},${accent[2]},0)`);
    g.clearRect(0, 0, 128, 128);
    g.fillStyle = rg;
    g.fillRect(0, 0, 128, 128);
  }

  function headPoint(x: number, y: number, z: number): Vec3 {
    const t = (y + 1) / 2;
    const x2 = x * 0.95 * (0.84 + 0.16 * t);
    const y2 = y * 1.02;
    let z2 = z * (0.88 + 0.12 * t);
    z2 = z2 > 0 ? z2 * 0.93 : z2 * 1.01;
    return [x2, y2, z2];
  }

  /** Build the head mesh: a sphere pushed into a slightly boxy head shape. */
  function buildMesh() {
    const viewport = window.innerWidth;
    dpr = Math.min(window.devicePixelRatio || 1, viewport < 700 ? 1.5 : 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    unit = Math.min(width, height);

    const small = viewport < 700;
    const U = small ? 14 : 20; // around
    const L = small ? 10 : 14; // up and down
    const e = 0.48;
    const sp = (a: number) => Math.sign(a) * Math.pow(Math.abs(a), e);

    vertices = [];
    for (let j = 0; j <= L; j++) {
      const v = (j / L) * Math.PI;
      const sv = Math.sin(v);
      const cv = Math.cos(v);
      for (let i = 0; i <= U; i++) {
        const u = (i / U) * Math.PI * 2;
        vertices.push(headPoint(sp(sv * Math.cos(u)), sp(cv), sp(sv * Math.sin(u))));
      }
    }

    const id = (i: number, j: number) => j * (U + 1) + i;
    faces = [];
    for (let j = 0; j < L; j++) {
      for (let i = 0; i < U; i++) {
        const a = id(i, j);
        const b = id(i + 1, j);
        const c = id(i + 1, j + 1);
        const d = id(i, j + 1);
        if (j === 0) faces.push([a, c, d]);
        else if (j === L - 1) faces.push([a, b, c]);
        else faces.push([a, b, c, d]);
      }
    }

    const count = small ? 64 : 120;
    ring = [];
    for (let k = 0; k < count; k++) ring.push((k / count) * Math.PI * 2);
  }

  function rotate(p: Vec3, cy: number, sy: number, cp: number, sp2: number): Vec3 {
    const x = p[0] * cy + p[2] * sy;
    const z = -p[0] * sy + p[2] * cy;
    const y = p[1] * cp - z * sp2;
    const z2 = p[1] * sp2 + z * cp;
    return [x, y, z2];
  }

  function project(r: Vec3, cx: number, cy: number, sc: number): Projected {
    const s = 3.6 / (4.9 - r[2]);
    return [cx + r[0] * s * sc, cy - r[1] * s * sc, r[2], s];
  }

  function faceColour(n: Vec3, y: number): string {
    let lx = -0.4;
    let ly = 0.62;
    let lz = 0.68;
    const ln = Math.sqrt(lx * lx + ly * ly + lz * lz);
    lx /= ln;
    ly /= ln;
    lz /= ln;
    let d = n[0] * lx + n[1] * ly + n[2] * lz;
    if (d < 0) d = 0;
    const amb = 0.15 + 0.17 * (0.5 + 0.5 * n[1]);
    const base = amb + 0.88 * Math.pow(d, 0.85);
    let r = base * body[0];
    let g = base * body[1];
    let b = base * body[2];
    const rim = Math.pow(Math.max(0, 1 - Math.abs(n[2])), 3);
    r += accent[0] * rim * 0.66;
    g += accent[1] * rim * 0.66;
    b += accent[2] * rim * 0.66;
    const oc = 0.74 + 0.26 * (0.5 + 0.5 * y);
    const ri = Math.min(255, Math.floor(r * oc));
    const gi = Math.min(255, Math.floor(g * oc));
    const bi = Math.min(255, Math.floor(b * oc));
    return `rgb(${ri},${gi},${bi})`;
  }

  function pathOf(pts: Projected[]) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  function roundPoly(pts: Projected[], radius: number) {
    ctx.beginPath();
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const v1x = p1[0] - p0[0];
      const v1y = p1[1] - p0[1];
      const v2x = p2[0] - p1[0];
      const v2y = p2[1] - p1[1];
      const l1 = Math.hypot(v1x, v1y) || 1;
      const l2 = Math.hypot(v2x, v2y) || 1;
      const rr = Math.min(radius, l1 * 0.45, l2 * 0.45);
      const ax = p1[0] - (v1x / l1) * rr;
      const ay = p1[1] - (v1y / l1) * rr;
      const bx = p1[0] + (v2x / l2) * rr;
      const by = p1[1] + (v2y / l2) * rr;
      if (i === 0) ctx.moveTo(ax, ay);
      else ctx.lineTo(ax, ay);
      ctx.quadraticCurveTo(p1[0], p1[1], bx, by);
    }
    ctx.closePath();
  }

  function draw(now: number) {
    if (!width) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const small = width < 700;
    let cx = width * (small ? 0.5 : 0.735);
    let cy = height * (small ? 0.27 : 0.315);
    const sc = unit * (small ? 0.3 : 0.265) * scale;

    const t = now / 1000;
    const idleYaw = Math.sin(t * 0.42) * 0.11;
    const idlePitch = Math.sin(t * 0.31 + 1.2) * 0.05;
    const yw = yaw + idleYaw;
    const pt = pitch + idlePitch;
    const cyw = Math.cos(yw);
    const syw = Math.sin(yw);
    const cpt = Math.cos(pt);
    const spt = Math.sin(pt);
    cy += Math.sin(t * 0.9) * unit * 0.008;

    ctx.globalAlpha = alpha;

    const glowRadius = sc * 2.3;
    ctx.globalAlpha = alpha * 0.16;
    ctx.drawImage(glow, cx - glowRadius, cy - glowRadius, glowRadius * 2, glowRadius * 2);
    ctx.globalAlpha = alpha;

    // orbit ring, split into the half behind the head and the half in front
    const ringAngle = t * 0.22;
    const tilt = 1.15;
    const back: Projected[] = [];
    const front: Projected[] = [];
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i] + ringAngle;
      const rp: Vec3 = [Math.cos(a) * 1.62, Math.sin(a) * 1.62 * Math.cos(tilt), Math.sin(a) * 1.62 * Math.sin(tilt)];
      const q = project(rp, cx, cy, sc);
      (q[2] < 0 ? back : front).push(q);
    }

    const drawRing = (arr: Projected[]) => {
      ctx.fillStyle = "rgba(244,239,232,.26)";
      ctx.beginPath();
      for (let i = 0; i < arr.length; i++) {
        if (i % 9 === 0) continue;
        const q = arr[i];
        ctx.moveTo(q[0] + 1.1 * q[3], q[1]);
        ctx.arc(q[0], q[1], 1.1 * q[3], 0, 6.2832);
      }
      ctx.fill();
      ctx.fillStyle = `rgba(${accent[0]},${accent[1]},${accent[2]},.55)`;
      ctx.beginPath();
      for (let i = 0; i < arr.length; i += 9) {
        const q = arr[i];
        ctx.moveTo(q[0] + 1.9 * q[3], q[1]);
        ctx.arc(q[0], q[1], 1.9 * q[3], 0, 6.2832);
      }
      ctx.fill();
    };

    drawRing(back);

    // head: painter's algorithm, far faces first
    const projected = vertices.map((p) => project(rotate(p, cyw, syw, cpt, spt), cx, cy, sc));
    const sorted = faces
      .map((f) => {
        let z = 0;
        for (let k = 0; k < f.length; k++) z += projected[f[k]][2];
        return { f, z: z / f.length };
      })
      .sort((a, b) => a.z - b.z);

    for (let fi = 0; fi < sorted.length; fi++) {
      if (sorted[fi].z < 0) continue;
      const f = sorted[fi].f;
      const A = vertices[f[0]];
      const B = vertices[f[1]];
      const C = vertices[f[2]];
      const ux = B[0] - A[0];
      const uy = B[1] - A[1];
      const uz = B[2] - A[2];
      const vx = C[0] - A[0];
      const vy = C[1] - A[1];
      const vz = C[2] - A[2];
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= nl;
      ny /= nl;
      nz /= nl;
      let yc = 0;
      for (let k = 0; k < f.length; k++) yc += vertices[f[k]][1];
      yc /= f.length;
      const pts = f.map((idx) => projected[idx]);
      pathOf(pts);
      ctx.fillStyle = faceColour([nx, ny, nz], yc);
      ctx.fill();
    }

    // face plate
    const vz0 = 0.93;
    const plate: Projected[] = (
      [
        [-0.72, 0.38, vz0],
        [0.72, 0.38, vz0],
        [0.72, -0.14, vz0],
        [-0.72, -0.14, vz0],
      ] as Vec3[]
    ).map((p) => project(rotate(p, cyw, syw, cpt, spt), cx, cy, sc));

    roundPoly(plate, sc * 0.09);
    const plateGrad = ctx.createLinearGradient(plate[0][0], plate[0][1], plate[2][0], plate[2][1]);
    plateGrad.addColorStop(0, "rgba(7,6,5,.98)");
    plateGrad.addColorStop(1, "rgba(22,17,14,.98)");
    ctx.fillStyle = plateGrad;
    ctx.fill();
    ctx.strokeStyle = `rgba(${accent[0]},${accent[1]},${accent[2]},.42)`;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.save();
    roundPoly(plate, sc * 0.09);
    ctx.clip();
    const shine = ctx.createLinearGradient(plate[0][0], plate[0][1], plate[2][0], plate[2][1]);
    shine.addColorStop(0, "rgba(255,255,255,.085)");
    shine.addColorStop(0.55, "rgba(255,255,255,.012)");
    shine.addColorStop(1, "rgba(255,255,255,.03)");
    ctx.fillStyle = shine;
    ctx.fillRect(plate[0][0] - 40, plate[0][1] - 40, 900, 700);
    ctx.restore();

    // vents under the plate
    for (let v = 0; v < 3; v++) {
      const y0 = -0.24 - v * 0.085;
      const a = project(rotate([-0.3, y0, vz0], cyw, syw, cpt, spt), cx, cy, sc);
      const b = project(rotate([0.3, y0, vz0], cyw, syw, cpt, spt), cx, cy, sc);
      ctx.strokeStyle = `rgba(${accent[0]},${accent[1]},${accent[2]},${(0.3 - v * 0.07).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }

    // eyes
    const eyeRadius = 0.145 * (1 - blink * 0.95);
    const eyes: [number, number][] = [
      [-0.31, 0.12],
      [0.31, 0.12],
    ];
    eyes.forEach((e) => {
      const q = project(rotate([e[0], e[1], 0.95], cyw, syw, cpt, spt), cx, cy, sc);
      const r = eyeRadius * sc * q[3];
      const gw = r * (2.5 + 1.1 * pulseAmount);
      ctx.drawImage(glow, q[0] - gw, q[1] - gw, gw * 2, gw * 2);
      ctx.fillStyle = `rgba(${accent[0]},${accent[1]},${accent[2]},1)`;
      ctx.beginPath();
      ctx.ellipse(q[0], q[1], r, r * (1 - blink * 0.88), 0, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = "rgba(10,7,6,.96)";
      ctx.beginPath();
      ctx.ellipse(q[0] + eyeX * r * 0.78, q[1] + eyeY * r * 0.78, r * 0.42, r * 0.42 * (1 - blink * 0.85), 0, 0, 6.2832);
      ctx.fill();
      if (blink < 0.5) {
        ctx.fillStyle = "rgba(255,248,240,.85)";
        ctx.beginPath();
        ctx.arc(q[0] - r * 0.26, q[1] - r * 0.3, r * 0.16, 0, 6.2832);
        ctx.fill();
      }
    });

    // antenna
    const antennaBase = project(rotate([0, 1, 0], cyw, syw, cpt, spt), cx, cy, sc);
    const antennaTip = project(rotate([0, 1.42, 0], cyw, syw, cpt, spt), cx, cy, sc);
    ctx.strokeStyle = "rgba(244,239,232,.26)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(antennaBase[0], antennaBase[1]);
    ctx.lineTo(antennaTip[0], antennaTip[1]);
    ctx.stroke();
    const aw = 9 + 5 * pulseAmount;
    ctx.drawImage(glow, antennaTip[0] - aw, antennaTip[1] - aw, aw * 2, aw * 2);
    ctx.fillStyle = `rgba(${accent[0]},${accent[1]},${accent[2]},1)`;
    ctx.beginPath();
    ctx.arc(antennaTip[0], antennaTip[1], 3.2 + 2.4 * pulseAmount, 0, 6.2832);
    ctx.fill();

    drawRing(front);
    ctx.globalAlpha = 1;
  }

  function scrollProgress() {
    const vh = window.innerHeight;
    return clamp((window.scrollY || 0) / (vh * 0.9), 0, 1);
  }

  function frame(now: number) {
    const dt = Math.min(50, now - last);
    last = now;

    pointerX = lerp(pointerX, pointerTargetX, 0.055);
    pointerY = lerp(pointerY, pointerTargetY, 0.055);
    yaw += (pointerX * 0.34 - yaw) * 0.08 * (dt / 16.7);
    pitch += (pointerY * 0.22 - pitch) * 0.08 * (dt / 16.7);
    eyeX += (pointerX * 0.55 - eyeX) * 0.16 * (dt / 16.7);
    eyeY += (pointerY * 0.5 - eyeY) * 0.16 * (dt / 16.7);

    if (now > nextBlink) {
      blink = 1;
      nextBlink = now + 2400 + Math.random() * 3400;
    }
    if (blink > 0) {
      blink -= dt / 170;
      if (blink < 0) blink = 0;
    }
    if (pulseAmount > 0) {
      pulseAmount -= dt / 430;
      if (pulseAmount < 0) pulseAmount = 0;
    }

    const hp = scrollProgress();
    scale = 1 + hp * 0.42;
    alpha = clamp(1 - hp * 1.2, 0, 1);

    if (visible && alpha > 0.01) draw(now);

    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (reducedMotion) {
      draw(performance.now());
      return;
    }
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  accent = readRgb("--accent-rgb", accent);
  body = readRgb("--body-rgb", body);
  buildGlow();
  buildMesh();
  start();

  return {
    setPointer(x, y) {
      pointerTargetX = x;
      pointerTargetY = y;
    },
    pulse() {
      pulseAmount = 1;
    },
    refreshColors() {
      accent = readRgb("--accent-rgb", accent);
      body = readRgb("--body-rgb", body);
      buildGlow();
      if (reducedMotion) draw(performance.now());
    },
    resize() {
      buildMesh();
      if (reducedMotion) draw(performance.now());
    },
    setVisible(next) {
      visible = next;
      if (reducedMotion) return;
      if (next) start();
      else stop();
    },
    destroy() {
      stop();
    },
  };
}
