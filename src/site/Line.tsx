// The mustard line. The page says where it goes: empty <Stop> elements, placed by the stylesheet at every
// width, are the points the hand passes. This reads where they are, squeezes one line through all of them,
// and paints only the part near the window. It never listens to the pointer, never moves the page, and with
// reduced motion it is simply there, finished.
import { useEffect, useRef, type CSSProperties, type RefObject } from 'react';
import { paint, pieces, SAUCES, squeeze, touches, zigzag, type Beads, type Point } from '../lib/mustard';
import { calm } from './ui';

/**
 * One point of the route. `zig`: from the stop before to this one the hand goes from side to side, that many
 * times. `turn`: how wide it turns here (in line widths). `fat`: how much is left here.
 */
export function Stop({ at, zig, turn, fat, style }: { at: string; zig?: number; turn?: number; fat?: number; style?: CSSProperties }) {
  return <i className={`stop stop--${at}`} aria-hidden="true" data-stop={at} data-zig={zig} data-turn={turn} data-fat={fat} style={style} />;
}

const PIECE = 256; // one canvas is this many units square
interface Squeezed { beads: Beads; radius: number; map: Map<string, [number, number][]>; /** the lowest point reached by each bead */ low: Float32Array; stops: number[] }

/** Reads the stops inside `scope` and squeezes the line through them. */
function route(scope: HTMLElement): Squeezed | null {
  const box = scope.getBoundingClientRect(); const pts: Point[] = []; const marks: { x: number; y: number }[] = [];
  let radius = 0;
  for (const el of scope.querySelectorAll<HTMLElement>('[data-stop]')) {
    if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') continue; // not on this width
    const r = el.getBoundingClientRect(); const p: Point = { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
    // The stylesheet decides how thick the line is, once, for the whole page.
    if (!radius) radius = parseFloat(getComputedStyle(scope).getPropertyValue('--bead')) || 9;
    const zig = Number(el.dataset.zig); const last = pts[pts.length - 1];
    if (zig && last) {
      const reach = Math.hypot(p.x - last.x, p.y - last.y) * Number(el.dataset.fat ?? 0.036); pts.pop();
      pts.push(...zigzag(last, p, zig, reach).map((q) => ({ ...q, turn: radius * 2.1 })));
    } else pts.push({ ...p, turn: el.dataset.turn ? Number(el.dataset.turn) * radius : 1e4, fat: el.dataset.fat && !zig ? Number(el.dataset.fat) : undefined });
    marks.push(pts[pts.length - 1]!);
  }
  if (pts.length < 2) return null;
  const beads = squeeze(pts, radius, 3, 1.5); const n = beads.length / 4; const low = new Float32Array(n);
  for (let i = 0, y = -1e9; i < n; i++) { y = Math.max(y, beads[i * 4 + 1]!); low[i] = y; }
  // Which bead passes each stop: looked for in order, so a line that comes back near itself is not confused.
  const stops: number[] = []; let from = 0;
  for (const m of marks) { let best = from, d = 1e9; for (let i = from; i < n; i++) { const e = Math.hypot(beads[i * 4]! - m.x, beads[i * 4 + 1]! - m.y); if (e < d) { d = e; best = i; } else if (e > d + radius * 60) break; } stops.push(best); from = best; }
  return { beads, radius, map: pieces(beads, PIECE), low, stops };
}

/**
 * `reach`: squeeze as far as that stop, for a line that means something (an order on its way).
 * Without it the line keeps just ahead of the reader.
 */
export function Line({ scope, reach, dep }: { scope: RefObject<HTMLElement | null>; reach?: number; /** anything that moves the stops */ dep?: unknown }) {
  const host = useRef<HTMLDivElement>(null); const goal = useRef(reach); goal.current = reach; const wake = useRef<() => void>(() => {}); const out = useRef(0);
  useEffect(() => {
    const el = scope.current, layer = host.current; if (!el || !layer) return;
    let s: Squeezed | null = null; let raf = 0, settle = 0, before = 0, dead = false; const cells = new Map<string, HTMLCanvasElement>();
    const still = calm();
    const target = () => {
      if (!s) return 0; const n = s.beads.length / 4;
      if (goal.current !== undefined) return goal.current < 0 ? 0 : Math.min(n, (s.stops[Math.min(goal.current, s.stops.length - 1)] ?? 0) + 2);
      if (still) return n;
      const y = window.innerHeight * 0.78 - el.getBoundingClientRect().top; let a = 0, b = n;
      while (a < b) { const m = (a + b) >> 1; if (s.low[m]! <= y) a = m + 1; else b = m; }
      return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 ? n : a;
    };
    /** Repaints what changed between two bead counts, and any piece that is new near the window. */
    const draw = (from: number, to: number, fresh: boolean) => {
      if (!s) return; const box = el.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1); const side = Math.round(PIECE * dpr);
      const y0 = Math.floor((-box.top - 260) / PIECE), y1 = Math.floor((window.innerHeight - box.top + 260) / PIECE);
      for (const [key, c] of cells) { const cy = Number(key.split(',')[1]); if (cy < y0 - 3 || cy > y1 + 3) { c.width = 0; c.remove(); cells.delete(key); } }
      for (const [key, runs] of s.map) {
        const [cx, cy] = key.split(',').map(Number) as [number, number]; if (cy < y0 || cy > y1) continue;
        let c = cells.get(key); const isNew = !c;
        if (!c) { c = document.createElement('canvas'); c.width = side; c.height = side; c.style.cssText = `left:${cx * PIECE}px;top:${cy * PIECE}px`; layer.append(c); cells.set(key, c); }
        if (!isNew && !fresh && !touches(runs, from, to)) continue;
        const ctx = c.getContext('2d'); if (ctx) paint(ctx, s.beads, runs, out.current, cx * PIECE, cy * PIECE, side, side, side / PIECE, SAUCES.yellow, s.radius);
      }
    };
    /** The hand moves on, never faster than a hand; what already lies above the window is just there. */
    const tick = (now: number) => {
      raf = 0; if (!s || dead) return; const to = target(); const dt = Math.min(64, now - (before || now - 16)); before = now; const was = out.current; let next = was;
      if (still) next = to;
      else if (to > was) {
        const step = s.beads[7]! - s.beads[3]! || 1; const top = -el.getBoundingClientRect().top; let seen = was; while (seen < to && s.beads[seen * 4 + 1]! < top - 40) seen++;
        const left = (to - seen) * step; next = Math.min(to, seen + Math.max(1, Math.ceil((dt * (1.1 + left / 420)) / step)));
      } else if (goal.current !== undefined) next = to; // an order that went back (a cancelled one): said at once
      if (next !== was) { out.current = next; draw(Math.min(was, next) - 3, next, false); } else draw(1, 0, false);
      layer.dataset.out = next >= to ? 'done' : 'going';
      if (next < to) raf = requestAnimationFrame(tick); else before = 0;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
    wake.current = go;
    let w = 0, h = 0;
    const lay = () => {
      const n = s ? s.beads.length / 4 : 0; const part = n ? out.current / n : 0; s = route(el); w = el.offsetWidth; h = el.offsetHeight;
      for (const c of cells.values()) c.remove(); cells.clear(); if (!s) return;
      // A new width keeps the line as far along as it was.
      out.current = still ? target() : Math.min(s.beads.length / 4, Math.max(goal.current === undefined && n ? Math.min(target(), Math.round(part * (s.beads.length / 4))) : 0, 0));
      layer.dataset.beads = String(s.beads.length / 4); draw(0, out.current, true); go();
    };
    const later = () => { window.clearTimeout(settle); settle = window.setTimeout(() => { if (!dead) lay(); }, 60); };
    // One change (a longer name, a note at the top) is followed in the same frame, so the line is never seen on a word; a window being dragged is followed when it rests.
    let last = -1e9; const follow = () => { const now = performance.now(); if (now - last > 250) lay(); else later(); last = now; };
    lay();
    const watch = new ResizeObserver(() => { if (el.offsetWidth !== w || el.offsetHeight !== h) follow(); }); watch.observe(el);
    void document.fonts?.ready.then(later);
    window.addEventListener('scroll', go, { passive: true }); window.addEventListener('resize', later);
    return () => { dead = true; cancelAnimationFrame(raf); window.clearTimeout(settle); watch.disconnect(); window.removeEventListener('scroll', go); window.removeEventListener('resize', later); for (const c of cells.values()) c.remove(); };
  }, [scope, dep]);
  useEffect(() => { wake.current(); }, [reach]);
  return <div ref={host} className="mustard" aria-hidden="true" />;
}
