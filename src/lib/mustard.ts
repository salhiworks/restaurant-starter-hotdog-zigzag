// Mustard, squeezed. A line is a row of round beads close together; where the hand slows (at a turn, at
// the start, at the end) the bead gets fatter. Every pixel is then lit like a real wet bead: which part
// of the tube it lies on gives its slope, the slope gives the shade, the window's reflection and the
// darker foot. No picture is used, so the line can go wherever the page needs it, at any size.
//
// Plain arithmetic on a small piece of canvas at a time: no WebGL, no filters, the same in every browser.

export interface Point { x: number; y: number; /** how wide the turn is */ turn?: number; /** thickness here, 1 = as asked */ fat?: number }
/** x, y, radius, and the distance from the start, four numbers per bead. */
export type Beads = Float32Array;
export interface Sauce { ramp: [number, number, number][]; gloss: number; bump: number }

const hex = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
/** Dark foot, shaded side, body, lit side, and the glow just before the reflection. */
export const SAUCES = {
  yellow: { ramp: ['#7d4a00', '#bb7d00', '#e3a900', '#f8c51a', '#ffe06a'].map(hex), gloss: 1, bump: 1 },
  brown: { ramp: ['#4e2a06', '#85530f', '#b27a22', '#cd9a3f', '#e5c27c'].map(hex), gloss: 0.8, bump: 2.1 },
  ketchup: { ramp: ['#4d0503', '#8e0f0a', '#b91a12', '#d2321f', '#ee7a5e'].map(hex), gloss: 1.15, bump: 0.7 },
  mayo: { ramp: ['#8d7c5c', '#cfc19c', '#ede3c6', '#faf4df', '#fffdf4'].map(hex), gloss: 0.85, bump: 1 },
  crema: { ramp: ['#7a3511', '#bb5e25', '#dd8544', '#eea467', '#fbd0a3'].map(hex), gloss: 0.95, bump: 0.9 },
} satisfies Record<string, Sauce>;
export type SauceName = keyof typeof SAUCES;

// ---- smooth noise ------------------------------------------------------------------------------
const TABLE = (() => { const t = new Float32Array(4096); let s = 77; for (let i = 0; i < t.length; i++) { s = (s * 16807) % 2147483647; t[i] = s / 1073741823.5 - 1; } return t; })();
const at2 = (ix: number, iy: number) => TABLE[(ix * 57 + iy * 131) & 4095]!;
function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = at2(ix, iy), b = at2(ix + 1, iy), c = at2(ix, iy + 1), d = at2(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy;
}

// ---- the hand ----------------------------------------------------------------------------------
/** Follows the points with rounded turns and gives every bead its thickness. `radius` is half the line's width. */
/** `drift`: how far a long pull wanders from the straight line, in line widths. */
export function squeeze(points: Point[], radius: number, seed = 0, drift = 0): Beads {
  const pts = points.filter((p, i) => i === 0 || Math.hypot(p.x - points[i - 1]!.x, p.y - points[i - 1]!.y) > 0.5);
  if (pts.length < 2) return new Float32Array(0);
  // 1. Straight runs joined by curves.
  const path: { x: number; y: number; fat: number }[] = []; const slow: { at: number; much: number }[] = []; let length = 0;
  const push = (x: number, y: number, fat: number) => { const l = path[path.length - 1]; if (l) length += Math.hypot(x - l.x, y - l.y); path.push({ x, y, fat }); };
  push(pts[0]!.x, pts[0]!.y, pts[0]!.fat ?? 1);
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1]!, b = pts[i]!, c = pts[i + 1]!; const la = Math.hypot(b.x - a.x, b.y - a.y), lc = Math.hypot(c.x - b.x, c.y - b.y);
    const ux = (a.x - b.x) / la, uy = (a.y - b.y) / la, vx = (c.x - b.x) / lc, vy = (c.y - b.y) / lc;
    const t = Math.min(b.turn ?? radius * 2.4, la * 0.5, lc * 0.5); const fat = b.fat ?? 1;
    const p0x = b.x + ux * t, p0y = b.y + uy * t, p3x = b.x + vx * t, p3y = b.y + vy * t; const k = 0.42;
    const c1x = b.x + ux * t * k, c1y = b.y + uy * t * k, c2x = b.x + vx * t * k, c2y = b.y + vy * t * k;
    push(p0x, p0y, fat); const before = length;
    const n = Math.max(6, Math.ceil(t / (radius * 0.2)));
    for (let j = 1; j <= n; j++) { const q = j / n, r = 1 - q; push(r * r * r * p0x + 3 * r * r * q * c1x + 3 * r * q * q * c2x + q * q * q * p3x, r * r * r * p0y + 3 * r * r * q * c1y + 3 * r * q * q * c2y + q * q * q * p3y, fat); }
    // A tight turn is where the hand waits: the sharper it is, the more mustard is left there.
    const sharp = (1 + (ux * vx + uy * vy)) / 2; const tight = Math.min(1, (radius * 5) / Math.max(1, t));
    slow.push({ at: (before + length) / 2, much: (0.1 + 0.32 * sharp) * (0.35 + 0.65 * tight) });
  }
  const e = pts[pts.length - 1]!; push(e.x, e.y, e.fat ?? 1);
  // 2. Beads at even distances, fatter where the hand was slow, never quite even in between.
  const step = Math.max(0.8, radius * 0.2); const count = Math.max(2, Math.floor(length / step)); const out = new Float32Array(count * 4);
  let seg = 1, walked = 0, near = 0;
  for (let i = 0; i < count; i++) {
    const s = (i / (count - 1)) * length;
    while (seg < path.length - 1 && walked + dist(path[seg - 1]!, path[seg]!) < s) { walked += dist(path[seg - 1]!, path[seg]!); seg++; }
    const a = path[seg - 1]!, b = path[seg]!; const l = dist(a, b) || 1; const q = Math.min(1, Math.max(0, (s - walked) / l)); const u = s / radius;
    let r = 1 + 0.055 * noise(u * 0.16 + seed, 3.1) + 0.035 * noise(u * 0.55 + seed, 9.7);
    while (near < slow.length - 1 && slow[near]!.at < s - radius * 6) near++;
    for (let j = near; j < slow.length && slow[j]!.at < s + radius * 6; j++) { const d = (s - slow[j]!.at) / (radius * 1.7); r += slow[j]!.much * Math.exp(-d * d); }
    const st = s / (radius * 1.5), en = (length - s) / (radius * 1.6);
    r += 0.3 * Math.exp(-st * st) + 0.2 * Math.exp(-en * en);
    const off = drift && l > radius * 3 ? drift * radius * noise(u * 0.055 + seed, 40.3) * Math.min(1, Math.min(s - walked, l - s + walked) / (radius * 9)) / l : 0; out[i * 4] = a.x + (b.x - a.x) * q - (b.y - a.y) * off; out[i * 4 + 1] = a.y + (b.y - a.y) * q + (b.x - a.x) * off; out[i * 4 + 2] = radius * r * (a.fat + (b.fat - a.fat) * q); out[i * 4 + 3] = s;
  }
  return out;
}
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(b.x - a.x, b.y - a.y);

/** The zigzag along something long: from one end to the other, turning `turns` times, `reach` to each side. */
export function zigzag(a: Point, b: Point, turns: number, reach: number, first = 1): Point[] {
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; const nx = -dy / l, ny = dx / l; const out: Point[] = [];
  for (let i = 0; i <= turns; i++) {
    const wob = 0.07 * noise(i * 1.7, 4.4), q = Math.min(1, Math.max(0, (i + (i && i < turns ? wob * 2 : 0)) / turns)); const side = (i % 2 ? -1 : 1) * first * reach * (1 + 0.12 * noise(i * 2.3, 8.2));
    out.push({ x: a.x + dx * q + nx * side, y: a.y + dy * q + ny * side });
  }
  return out;
}

// ---- the light ---------------------------------------------------------------------------------
const LIGHT = unit(-0.5, -0.78, 0.72), SIDE = unit(0.78, -0.5, 0), UP = cross(LIGHT, SIDE), FILL = unit(0.6, 0.7, 0.5);
function unit(x: number, y: number, z: number): [number, number, number] { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; }
function cross(a: number[], b: number[]): [number, number, number] { return unit(a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!); }
const soft = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const PAD = 2.2; // how far the shadow reaches, in radii
let zs = new Float32Array(0), seg = new Int32Array(0), sh = new Float32Array(0);
/**
 * Paints one square piece of the line into `ctx`, which must be w × h device pixels.
 * `x`, `y` is the piece's corner in the line's own units, `scale` the device pixels per unit, `upTo` how many beads are out,
 * `ox`, `oy` where the piece goes on the canvas.
 */
export function paint(ctx: CanvasRenderingContext2D, beads: Beads, ranges: [number, number][], upTo: number, x: number, y: number, w: number, h: number, scale: number, sauce: Sauce, radius: number, shadow = 0.4, ox = 0, oy = 0) {
  const n = w * h; if (zs.length < n) { zs = new Float32Array(n); seg = new Int32Array(n); sh = new Float32Array(n); }
  zs.fill(0, 0, n); seg.fill(-1, 0, n); sh.fill(0, 0, n);
  for (const [from, to] of ranges) for (let i = Math.max(1, from); i < Math.min(to, upTo); i++) {
    const j = i * 4; const ax = (beads[j - 4]! - x) * scale, ay = (beads[j - 3]! - y) * scale, ar = beads[j - 2]! * scale; const bx = (beads[j]! - x) * scale, by = (beads[j + 1]! - y) * scale, br = beads[j + 2]! * scale;
    const R = Math.max(ar, br), reach = R * PAD; const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - reach)), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + reach)), y0 = Math.max(0, Math.floor(Math.min(ay, by) - reach)), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by) + reach));
    if (x0 > x1 || y0 > y1) continue;
    const dx = bx - ax, dy = by - ay, ll = dx * dx + dy * dy || 1; const sx = R * 0.24, sy = R * 0.42;
    for (let py = y0; py <= y1; py++) for (let px = x0, k = py * w + x0; px <= x1; px++, k++) {
      let ex = px + 0.5 - ax, ey = py + 0.5 - ay; let q = (ex * dx + ey * dy) / ll; q = q < 0 ? 0 : q > 1 ? 1 : q; let gx = ex - dx * q, gy = ey - dy * q; const r = ar + (br - ar) * q; const d2 = gx * gx + gy * gy; const rr = (r + 0.7) * (r + 0.7);
      if (d2 < rr) { const z = r * r - d2 + 4 * r; if (z > zs[k]!) { zs[k] = z; seg[k] = i; } }
      if (shadow > 0 && i % 3 === 1) { ex -= sx; ey -= sy; q = (ex * dx + ey * dy) / ll; q = q < 0 ? 0 : q > 1 ? 1 : q; gx = ex - dx * q; gy = ey - dy * q; const v = Math.sqrt(gx * gx + gy * gy) / r; if (v < 1.7) { const s = 1 - soft(0.55, 1.7, v); if (s > sh[k]!) sh[k] = s; } }
    }
  }
  const last = Math.min(upTo, beads.length / 4) - 1; const img = ctx.createImageData(w, h), d = img.data; const ramp = sauce.ramp;
  for (let k = 0, o = 0; k < n; k++, o += 4) {
    const i = seg[k]!; const under = sh[k]! * shadow;
    if (i < 0) { if (under > 0) { d[o] = 26; d[o + 1] = 26; d[o + 2] = 30; d[o + 3] = under * 255; } continue; }
    const j = i * 4; const ax = (beads[j - 4]! - x) * scale, ay = (beads[j - 3]! - y) * scale, bx = (beads[j]! - x) * scale, by = (beads[j + 1]! - y) * scale; const px = (k % w) + 0.5, py = ((k / w) | 0) + 0.5;
    const dx = bx - ax, dy = by - ay, ll = dx * dx + dy * dy || 1; let q = ((px - ax) * dx + (py - ay) * dy) / ll; q = q < 0 ? 0 : q > 1 ? 1 : q;
    const r = (beads[j - 2]! + (beads[j + 2]! - beads[j - 2]!) * q) * scale; const gx = px - ax - dx * q, gy = py - ay - dy * q; const v = Math.hypot(gx, gy);
    const cover = Math.min(1, Math.max(0, r + 0.5 - v));
    // The skin is never perfectly even: long soft swellings and a fine grain bend the reflection.
    const e = Math.min(beads.length / 4 - 1, i + 1) * 4, f0 = Math.max(0, i - 2) * 4; let tx = (beads[j]! - beads[f0]!) * (1 - q) + (beads[e]! - beads[j - 4]!) * q, ty = (beads[j + 1]! - beads[f0 + 1]!) * (1 - q) + (beads[e + 1]! - beads[j - 3]!) * q; const l1 = Math.hypot(tx, ty) || 1; tx /= l1; ty /= l1; const su = (beads[j - 1]! + (beads[j + 3]! - beads[j - 1]!) * q) / radius, sv = (gx * -ty + gy * tx) / r; const b = sauce.bump;
    // Along the line the skin is smooth: only the way across it gives the slope. The two ends are round.
    const tip = i <= 1 || i >= last; let nx = tip ? gx / r : -ty * sv, ny = tip ? gy / r : tx * sv; const l = Math.hypot(nx, ny); if (l > 0.995) { nx *= 0.995 / l; ny *= 0.995 / l; }
    const h1 = noise(su * 0.75, sv * 1.1 + 20), h2 = noise(su * 0.75 + 0.35, sv * 1.1 + 20), h3 = noise(su * 0.75, sv * 1.1 + 20.35), g1 = noise(su * 3.1, sv * 3.4 + 50), g2 = noise(su * 3.1, sv * 3.4 + 53);
    const ds = ((h2 - h1) * 0.3 + g1 * 0.035) * b, dv = ((h3 - h1) * 0.2 + g2 * 0.035) * b; nx += -(ds * tx - dv * ty); ny += -(ds * ty + dv * tx);
    const m = nx * nx + ny * ny; let nz = Math.sqrt(Math.max(0.01, 1 - m)); const norm = 1 / Math.sqrt(m + nz * nz); nx *= norm; ny *= norm; nz *= norm;
    const lit = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]; const fill = nx * FILL[0] + ny * FILL[1] + nz * FILL[2];
    const foot = soft(0, 0.62, nz); // light does not get under the edge
    let t = (0.2 + 0.68 * Math.max(0, lit * 0.8 + 0.2) + 0.13 * Math.max(0, fill)) * (0.54 + 0.46 * foot) * 4.1; t = Math.min(3.999, Math.max(0, t)); const c = t | 0, f = t - c; const A = ramp[c]!, B = ramp[c + 1]!;
    let cr = A[0] + (B[0] - A[0]) * f, cg = A[1] + (B[1] - A[1]) * f, cb = A[2] + (B[2] - A[2]) * f;
    // A window in the reflection: a long soft-edged rectangle, brighter in its middle, plus a dim one opposite.
    const rx = 2 * nz * nx, ry = 2 * nz * ny, rz = 2 * nz * nz - 1; const face = rx * LIGHT[0] + ry * LIGHT[1] + rz * LIGHT[2];
    if (face > 0) { const wa = Math.abs(rx * SIDE[0] + ry * SIDE[1] + rz * SIDE[2]), wb = Math.abs(rx * UP[0] + ry * UP[1] + rz * UP[2]); const win = (1 - soft(0.5, 0.86, wa)) * (1 - soft(0.1, 0.27, wb)); const halo = soft(0.72, 1, face) * 0.16; const g = Math.min(1, (win * 0.86 + halo) * sauce.gloss); cr += (255 - cr) * g; cg += (252 - cg) * g; cb += (240 - cb) * g; }
    // And the long lamp over the counter: one bright streak that runs along the line whichever way it goes, broken where the skin swells.
    if (!tip) { const lt = LIGHT[0] * tx + LIGHT[1] * ty; let px1 = LIGHT[0] - lt * tx, py1 = LIGHT[1] - lt * ty; const pl = Math.hypot(px1, py1, LIGHT[2]); px1 /= pl; py1 /= pl; const rt = rx * tx + ry * ty; const qx = rx - rt * tx, qy = ry - rt * ty; const ql = Math.hypot(qx, qy, rz) || 1; const near = (qx * px1 + qy * py1 + (rz * LIGHT[2]) / pl) / ql; const g = soft(0.9, 0.985, near) * (0.34 + 0.5 * soft(-0.25, 0.45, noise(su * 0.21, 71.3))) * sauce.gloss; cr += (255 - cr) * g; cg += (250 - cg) * g; cb += (226 - cb) * g; }
    const back = rx * FILL[0] + ry * FILL[1] + rz * FILL[2]; if (back > 0.9) { const g = soft(0.9, 0.985, back) * 0.2 * sauce.gloss; cr += (255 - cr) * g; cg += (236 - cg) * g; cb += (190 - cb) * g; }
    const alpha = cover + under * (1 - cover); const mix = cover / (alpha || 1); d[o] = cr * mix + 26 * (1 - mix); d[o + 1] = cg * mix + 26 * (1 - mix); d[o + 2] = cb * mix + 30 * (1 - mix); d[o + 3] = alpha * 255;
  }
  ctx.putImageData(img, ox, oy);
}

// ---- pieces ------------------------------------------------------------------------------------
/** Which beads (and their shadows) touch which square of `size` units: "column,row" → runs of beads. */
export function pieces(beads: Beads, size: number): Map<string, [number, number][]> {
  const map = new Map<string, [number, number][]>();
  for (let i = 0; i < beads.length / 4; i++) {
    const x = beads[i * 4]!, y = beads[i * 4 + 1]!, r = beads[i * 4 + 2]! * PAD + 2;
    for (let cy = Math.floor((y - r) / size); cy <= Math.floor((y + r) / size); cy++) for (let cx = Math.floor((x - r) / size); cx <= Math.floor((x + r) / size); cx++) {
      const key = `${cx},${cy}`; const runs = map.get(key); const run = runs?.[runs.length - 1];
      if (run && run[1] >= i) run[1] = i + 2; else if (runs) runs.push([i, i + 2]); else map.set(key, [[i, i + 2]]);
    }
  }
  return map;
}
/** Is any part of these runs between two bead counts? */
export const touches = (runs: [number, number][], from: number, to: number) => runs.some(([a, b]) => b >= from && a <= to);
