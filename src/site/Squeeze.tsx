// A short line of sauce inside a box: on the sausage being built, under an order. The box is one unit wide
// (y goes down in the same unit); `path` is where the hand goes in it.
import { useEffect, useRef } from 'react';
import { paint, pieces, SAUCES, squeeze, touches, type Point, type SauceName } from '../lib/mustard';
import { calm } from './ui';

export function Squeeze({ path, radius, sauce = 'yellow', ratio, className, seed = 1 }: { path: Point[]; /** half its width, in box widths */ radius: number; sauce?: SauceName; ratio: number; className?: string; seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null); const shown = useRef(''); const key = JSON.stringify([path, radius, sauce, seed]);
  useEffect(() => {
    const c = ref.current; if (!c) return; let raf = 0;
    const run = (move: boolean) => {
      cancelAnimationFrame(raf); const w = c.clientWidth; if (!w) return; const dpr = Math.min(2, window.devicePixelRatio || 1); const W = Math.round(w * dpr), H = Math.round((w * dpr) / ratio);
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const ctx = c.getContext('2d'); if (!ctx) return; ctx.clearRect(0, 0, W, H);
      const scale = W / 1000; const beads = squeeze(path.map((p) => ({ x: p.x * 1000, y: p.y * 1000, turn: (p.turn ?? 2.1) * radius * 1000, fat: p.fat })), radius * 1000, seed); const n = beads.length / 4; const size = 128 / scale; const map = pieces(beads, size);
      const draw = (from: number, to: number) => { for (const [k, runs] of map) { if (!touches(runs, from, to)) continue; const [cx, cy] = k.split(',').map(Number) as [number, number]; if (cx < 0 || cy < 0 || cx * 128 >= W || cy * 128 >= H) continue; paint(ctx, beads, runs, to, cx * size, cy * size, 128, 128, scale, SAUCES[sauce], radius * 1000, 0.42, cx * 128, cy * 128); } };
      if (!move || calm()) { draw(0, n); return; }
      const t0 = performance.now(); let was = 0;
      const tick = (now: number) => { const q = Math.min(1, (now - t0) / 620); const to = Math.max(2, Math.round(n * (1 - (1 - q) ** 1.6))); if (to !== was) { draw(was - 3, to); was = to; } if (q < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    };
    run(shown.current !== '' ? shown.current !== key : true); shown.current = key; let w = c.clientWidth;
    const watch = new ResizeObserver(() => { if (c.clientWidth !== w) { w = c.clientWidth; run(false); } }); watch.observe(c);
    return () => { cancelAnimationFrame(raf); watch.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ratio]);
  return <canvas ref={ref} className={className} aria-hidden="true" style={{ aspectRatio: String(ratio) }} />;
}
