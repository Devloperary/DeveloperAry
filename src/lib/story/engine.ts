import { STEPS, type Theme } from "@/config/story";
import { backOut, clamp, css, curve, hex, lerp, mix, smooth, type Keys } from "./math";

export type Font = (px: number) => string;

export type Geo = {
  W: number; H: number; phone: boolean; cx: number; cap: number;
  sunAngle: number; heroR: number; dia: number; ox: number; wordL: number; wordR: number; cover: number;
  ky: number; core: number; globe: number; token: number;
  ringW: number; ringH: number; ringR: number; ringY: number;
  arc: [number, number][]; arcR: number; horizon: number; year: number;
  about: [number, number, number]; tile: number;
};

export type Blast = { pre: number; t: number; on: number; dx: number; dy: number; scale: number };
export type Sun = { x: number; y: number; r: number };
export type Frame = {
  P: number; time: number; theme: Theme; blast: Blast;
  line: [number, number] | null; hero: boolean; still: boolean;
  /** Where the sun lands on the Contact cord, in px from the top */
  land: number;
};

export const FOV = { phone: 66, wide: 48 };
export const BURST_AT = 8.45;
export const STEP_AT = [12.8, 13.8, 14.8];

export function measure(ctx: CanvasRenderingContext2D, W: number, H: number, font: Font): Geo {
  const phone = W < 700, cx = W / 2;
  const width = (text: string) => { ctx.font = font(100); return ctx.measureText(text).width; };
  ctx.font = font(200);
  const cap = ctx.measureText("W").actualBoundingBoxAscent / 200;
  const a = width("W") / cap / 100, b = width("RK") / cap / 100, gap = 0.07;
  const total = a + b + 1 + gap * 2;
  const dia = Math.min(0.38 * H, (W - (phone ? 24 : 80)) / total);
  const sunAngle = phone ? 0.2 : 0.16;
  const fov = phone ? FOV.phone : FOV.wide;
  const ringW = phone ? W * 0.75 : Math.min(W * 0.5, H * 0.73);
  return {
    W, H, phone, cx, cap, sunAngle,
    heroR: ((Math.tan(sunAngle) / Math.tan((fov * Math.PI) / 360)) * H) / 2,
    dia, ox: cx - (total * dia) / 2 + (a + gap + 0.5) * dia,
    wordL: -0.5 - gap - a, wordR: 0.5 + gap, cover: Math.hypot(W, H) * 0.54,
    ky: phone ? H * 0.452 : H * 0.5,
    core: phone ? W * 0.215 : H * 0.205,
    globe: phone ? W * 0.36 : H * 0.32,
    token: phone ? W * 0.138 : clamp(H * 0.108, 44, 96),
    ringW, ringH: ringW * 0.67, ringR: ringW * 1.75, ringY: phone ? H * 0.32 : H * 0.36,
    arc: phone
      ? [[0.27 * W, 0.54 * H], [0.5 * W, 0.27 * H], [0.72 * W, 0.18 * H]]
      : [[0.3 * W, 0.58 * H], [0.52 * W, 0.3 * H], [0.78 * W, 0.24 * H]],
    arcR: phone ? W * 0.2 : Math.min(H * 0.17, W * 0.12),
    horizon: phone ? 0.6 * H : 0.655 * H,
    year: Math.min(0.6 * H, ((W - (phone ? 24 : 96)) / width("2024")) * 90),
    about: phone ? [cx, H * 0.215, W * 0.245] : [W * 0.74, H * 0.49, Math.min(H * 0.28, W * 0.2)],
    // Must match the tile size in Contact.tsx
    tile: Math.min(phone ? Math.min(W * 0.18, 70) : clamp(W * 0.075, 84, 124), H * 0.15) / 2,
  };
}

export function blastAt(P: number, burst: number, time: number, still: boolean): Blast {
  const pre = smooth(0, 0.2, burst);
  const t = clamp((burst - 0.2) / 0.8, 0, 1);
  const on = smooth(7.1, 7.75, P) * (1 - smooth(11.3, 11.6, P));
  let shake = 0;
  if (!still && burst > 0.02 && burst < 0.2) shake = pre * 2.2;
  else if (!still && t > 0 && t < 0.22) shake = (1 - t / 0.22) * 8;
  const small = lerp(0.36 + 0.06 * Math.sin(time * 2.2) * (1 - pre), 0.52, pre);
  return {
    pre, t, on,
    dx: shake * (Math.random() * 2 - 1) * on,
    dy: shake * (Math.random() * 2 - 1) * on,
    scale: lerp(1, lerp(small, 1, t > 0 ? backOut(t * 1.7) : 0), on),
  };
}

function sunAt(P: number, g: Geo, blast: Blast, land: number): Sun {
  const { cx, H, arc, about } = g;
  const ln = Math.log;
  const stops = [[12.65, 0], [12.95, 0], [13.65, 1], [13.95, 1], [14.65, 2], [15.1, 2]] as const;
  const x: Keys = [
    [1.42, cx], [1.95, g.ox], [2.15, g.ox], [3, cx], [11.75, cx],
    ...stops.map(([p, i]) => [p, arc[i][0]] as const),
    [15.8, about[0]], [16.5, about[0]], [17.1, cx],
  ];
  const y: Keys = [
    [7.1, H / 2], [7.75, g.ky], [11.75, g.ky],
    ...stops.map(([p, i]) => [p, arc[i][1]] as const),
    [15.8, about[1]], [16.5, about[1]], [17.1, land],
  ];
  const r: Keys = [
    [1.42, ln(g.heroR)], [1.95, ln(g.dia / 2)], [2.15, ln(g.dia / 2)], [3, ln(g.cover)],
    [7.1, ln(g.cover)], [7.75, ln(g.core)], [11.75, ln(g.core)], [12.65, ln(g.arcR)],
    [15.1, ln(g.arcR)], [15.8, ln(about[2])], [16.5, ln(about[2])], [17.1, ln(g.tile)],
  ];
  return {
    x: curve(P, x) + blast.dx,
    y: curve(P, y) + blast.dy,
    r: Math.exp(curve(P, r)) * blast.scale,
  };
}

const STARS = Array.from({ length: 170 }, () => ({
  x: Math.random(), y: Math.random(), r: 0.5 + Math.random() ** 6 * 1.4,
  a: 0.15 + Math.random() * 0.4, p: Math.random() * 6.3, s: 1 + Math.random() * 2,
}));
const SPARKS = Array.from({ length: 100 }, () => ({
  a: Math.random() * Math.PI * 2, v: 0.35 + Math.random() * 0.85,
  w: 1 + Math.random() * 2.4, c: Math.random(),
}));

export function paint(ctx: CanvasRenderingContext2D, g: Geo, f: Frame, font: Font): Sun {
  const { P, time, theme, blast } = f;
  const { W, H } = g;
  const sun = sunAt(P, g, blast, f.land);
  const { x: sx, y: sy, r } = sun;
  ctx.clearRect(0, 0, W, H);
  const show = f.hero ? smooth(1.2, 1.42, P) : 1;
  if (show <= 0) return sun;

  const dot = (x: number, y: number, radius: number) => {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0, radius), 0, Math.PI * 2);
  };

  // Sky: night, then dawn, then day
  const dawn = smooth(12, 14.4, P), day = smooth(15.1, 15.75, P);
  const low = mix(mix(hex(theme.mid), hex(theme.dawnLow), dawn), hex(theme.dayLow), day);
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, css(mix(mix(hex(theme.top), hex(theme.dawnTop), dawn), hex(theme.dayTop), day)));
  sky.addColorStop(1, css(low));
  ctx.globalAlpha = show;
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const night = show * (1 - smooth(12.4, 13.8, P));
  if (night > 0 && !(P > 3.05 && P < 7.05)) {
    ctx.fillStyle = "#fff1de";
    for (const s of STARS) {
      ctx.globalAlpha = night * s.a * (0.75 + 0.25 * Math.sin(time * s.s + s.p)) * (1 - s.y * 0.4);
      dot(s.x * W, s.y * H, s.r);
      ctx.fill();
    }
  }

  // The sun's path in Journey
  const path = smooth(12.2, 12.8, P) * (1 - smooth(15, 15.3, P));
  if (path > 0) {
    ctx.globalAlpha = path * 0.5;
    ctx.strokeStyle = "#fff3df";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.setLineDash([2, 9]);
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 20;
      ctx.lineTo(
        curve(u, g.arc.map((p, n) => [n, p[0]] as const)),
        curve(u, g.arc.map((p, n) => [n, p[1]] as const))
      );
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // The sun
  ctx.globalAlpha = show;
  if (r < H * 0.9) {
    const charge = blast.on * blast.pre * (1 - blast.t);
    const reach = r * (2.2 + charge * 2);
    const glow = ctx.createRadialGradient(sx, sy, r * 0.85, sx, sy, reach);
    glow.addColorStop(0, css(hex(theme.sunB), 0.4 * (1 - day * 0.6) + 0.4 * charge));
    glow.addColorStop(1, css(hex(theme.sunB), 0));
    ctx.fillStyle = glow;
    dot(sx, sy, reach);
    ctx.fill();
  }
  const face = ctx.createLinearGradient(0, sy - r, 0, sy + r);
  face.addColorStop(0, theme.sunA);
  face.addColorStop(1, theme.sunB);
  ctx.fillStyle = face;
  dot(sx, sy, r);
  ctx.fill();
  const flat = smooth(2.5, 3, P) * lerp(1, 0.7, smooth(7.1, 7.5, P)) * (1 - smooth(11.7, 12.2, P));
  if (flat > 0) {
    ctx.globalAlpha = flat;
    ctx.fillStyle = theme.field;
    dot(sx, sy, r + (P < 7 ? 1 : 0));
    ctx.fill();
  }

  // Explosion
  const t = blast.t;
  if (blast.on > 0 && t > 0 && t < 1 && !f.still) {
    const e = 1 - (1 - t) ** 3;
    ctx.lineCap = "round";
    for (const s of SPARKS) {
      const d = g.core * 0.5 + e * s.v * W * 0.6, l = (1 - t) * 60 * s.v + 2;
      const c = Math.cos(s.a), n = Math.sin(s.a);
      ctx.globalAlpha = blast.on * (1 - t) ** 1.6;
      ctx.strokeStyle = s.c < 0.35 ? "#fff3e0" : s.c < 0.7 ? "#ffb52e" : theme.sunA;
      ctx.lineWidth = s.w;
      ctx.beginPath();
      ctx.moveTo(sx + c * d, sy + n * d);
      ctx.lineTo(sx + c * (d - l), sy + n * (d - l));
      ctx.stroke();
    }
    [0, 0.12].forEach((delay, i) => {
      const u = clamp((t - delay) / 0.62, 0, 1);
      if (u <= 0 || u >= 1) return;
      ctx.globalAlpha = blast.on * (1 - u) * (i ? 0.4 : 0.85);
      ctx.strokeStyle = i ? theme.sunA : "#fff3e0";
      ctx.lineWidth = (1 - u) * (i ? 5 : 11) + 0.5;
      dot(sx, sy, g.core * 0.4 + (1 - (1 - u) ** 2.4) * W * 0.6);
      ctx.stroke();
    });
    const flash = 1 - smooth(0, 0.16, t);
    if (flash > 0) {
      ctx.globalAlpha = flash * 0.4 * blast.on;
      ctx.fillStyle = "#ffe6c8";
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Line from the sun to the picked logo
  if (f.line && blast.on > 0.9) {
    const dx = f.line[0] - sx, dy = f.line[1] - sy, l = Math.hypot(dx, dy) || 1;
    const from = r + 6, to = l - g.token * 0.57 - 7;
    if (to > from) {
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = "#ffb52e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx + (dx / l) * from, sy + (dy / l) * from);
      ctx.lineTo(sx + (dx / l) * to, sy + (dy / l) * to);
      ctx.stroke();
    }
  }

  // W and RK around the sun
  const word = smooth(1.55, 1.95, P), zoom = r / (g.dia / 2);
  if (word > 0 && zoom < 6.5 && P < 3.05) {
    const d = g.dia * zoom, spread = 0.75 + 0.25 * word;
    ctx.globalAlpha = word;
    ctx.fillStyle = "#fff3df";
    ctx.textAlign = "left";
    ctx.font = font(d / g.cap);
    ctx.fillText("W", sx + g.wordL * d * spread, sy + d / 2);
    ctx.fillText("RK", sx + g.wordR * d * spread, sy + d / 2);
  }

  // Years and hills
  if (P > 12 && P < 15.8) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff3df";
    ctx.textAlign = "center";
    ctx.font = font(g.year);
    STEPS.forEach((step, i) => {
      const d = P - STEP_AT[i];
      const e = smooth(-0.5, -0.16, d) * (1 - smooth(0.16, 0.46, d));
      if (e > 0) ctx.fillText(step.year, g.cx, g.horizon + H * 0.02 + (1 - e) * g.year * 0.95);
    });
    const drop = (1 - smooth(12, 12.65, P) * (1 - smooth(15.05, 15.6, P))) * H * 0.5;
    const ridge = (base: number, k: number, shift: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, H + 2);
      for (let x = 0; x <= W + 8; x += 8) {
        const u = (x / W) * k + shift;
        ctx.lineTo(x, base - H * 0.05 * (0.5 + 0.32 * Math.sin(u * 2.1) + 0.2 * Math.sin(u * 4.7 + 1) + 0.08 * Math.sin(u * 11)));
      }
      ctx.lineTo(W + 8, H + 2);
      ctx.fill();
    };
    ridge(g.horizon + drop, 2.6, P * 0.25, css(mix(hex(theme.hill), low, 0.22)));
    ridge(g.horizon + H * 0.05 + drop, 3.4, 3 + P * 0.5, theme.hill);
  }
  ctx.globalAlpha = 1;
  return sun;
}
