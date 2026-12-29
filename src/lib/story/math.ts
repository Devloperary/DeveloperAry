export type Keys = ReadonlyArray<readonly [number, number]>;
export type Rgb = [number, number, number];

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const backOut = (t: number) => {
  const u = clamp(t, 0, 1) - 1;
  return 1 + 2.35 * u * u * u + 1.35 * u * u;
};

/** Smooth curve through [position, value] points. Flat pairs become rests. */
export function curve(p: number, k: Keys): number {
  const n = k.length - 1;
  if (p <= k[0][0]) return k[0][1];
  if (p >= k[n][0]) return k[n][1];
  let i = 0;
  while (p > k[i + 1][0]) i++;
  const slope = (j: number) =>
    j < 0 || j >= n ? 0 : (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]);
  const tangent = (j: number) => {
    const a = slope(j - 1), b = slope(j);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const h = k[i + 1][0] - k[i][0];
  const t = (p - k[i][0]) / h, q = t * t, c = q * t;
  return (2 * c - 3 * q + 1) * k[i][1] + (c - 2 * q + t) * h * tangent(i)
    + (3 * q - 2 * c) * k[i + 1][1] + (c - q) * h * tangent(i + 1);
}

export const hex = (c: string): Rgb => [
  parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16),
];
export const mix = (a: Rgb, b: Rgb, t: number): Rgb =>
  [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const css = (c: Rgb, alpha = 1) =>
  `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${alpha})`;

/** How many screens the story stays pinned */
export const SCREENS = 12.6;

/** [screens scrolled, story position]. Content gets more scroll than the moves between it. */
const SCROLL: Keys = [
  [0, 0], [2.2, 3.5], [2.6, 3.8], [3.05, 4.45], [3.45, 4.8], [3.9, 5.45], [4.3, 5.8],
  [4.75, 6.45], [5.15, 6.85], [5.75, 7.9], [6.15, 8.35], [6.35, 8.9], [7.45, 11.2],
  [8.05, 12.65], [8.45, 12.95], [8.85, 13.65], [9.25, 13.95], [9.65, 14.65],
  [10.05, 15.05], [10.55, 15.9], [11.05, 16.45], [11.6, 17.1], [12.4, 17.6],
];

export function toStory(y: number): number {
  let i = 0;
  while (i < SCROLL.length - 2 && y > SCROLL[i + 1][0]) i++;
  const a = SCROLL[i], b = SCROLL[i + 1];
  return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]), 0, 1));
}

/** Where each menu link lands, in screens */
export const STOPS = { work: 2.42, stack: 6.85, journey: 8.25, about: 10.8 } as const;
