import type { CSSProperties } from 'react';
import { zigzag, type SauceName } from '../lib/mustard';
import type { Built } from '../lib/dishes';
import { picture, shape } from '../lib/images';
import { Squeeze } from './Squeeze';

export function Photo({ path, alt = '', sizes, eager, first, className, w }: { path: string; alt?: string; sizes: string; eager?: boolean; first?: boolean; className?: string; w?: number }) {
  const p = picture(w ? { path, w } : { path }); if (!p) return null;
  return (
    <picture className={className}>
      {p.avifSrcSet && <source type="image/avif" srcSet={p.avifSrcSet} sizes={sizes} />}
      <img {...shape({ path })} src={p.src} srcSet={p.srcSet} sizes={sizes} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} decoding="async" draggable={false} />
    </picture>
  );
}
/** The starter's cut-outs lie on the page itself; a photograph the owner uploads keeps its own edges. */
export const isCutout = (path: string) => /photos\/.*\.png$/.test(path);
/** The long ones (everything in a bun) are 9:4. */
export const isLong = (path: string) => /photos\/(dog-|hero)/.test(path);

const RATIO = 9 / 4;
/** Where each sauce runs: one alone goes down the middle, more share the width. */
const LANES: Record<number, { y: number; reach: number }[]> = { 1: [{ y: 0.204, reach: 0.021 }], 2: [{ y: 0.192, reach: 0.017 }, { y: 0.221, reach: 0.017 }], 3: [{ y: 0.182, reach: 0.013 }, { y: 0.206, reach: 0.013 }, { y: 0.23, reach: 0.013 }] };
const run = (y: number, reach: number, first: number) => zigzag({ x: 0.17, y }, { x: 0.83, y }, 15, reach, first);

/** One made to order, from its layers; the sauce goes on last, from one end to the other. */
export function Dog({ dog, sizes, eager }: { dog: Built; sizes: string; eager?: boolean }) {
  const lanes = LANES[dog.sauces.length] ?? [];
  return (
    <span className="dog" aria-hidden="true">
      {dog.layers.map((l) => <Photo key={l} path={l} sizes={sizes} eager={eager} className="dog-layer" />)}
      {dog.sauces.map((s: SauceName, i) => <Squeeze key={s} className="dog-layer" ratio={RATIO} sauce={s} radius={dog.sauces.length > 1 ? 0.0066 : 0.0082} seed={i + 2} path={run(lanes[i]!.y, lanes[i]!.reach, i % 2 ? -1 : 1)} />)}
    </span>
  );
}

/** A plain length of mustard: under a total, beside a heading. One turn for everything in the order. */
export function Squiggle({ turns, className, style }: { turns: number; className?: string; style?: CSSProperties }) {
  const n = Math.max(5, Math.min(21, turns));
  return <span className={`squiggle ${className ?? ''}`} style={style} aria-hidden="true"><Squeeze ratio={10} radius={0.0115} path={zigzag({ x: 0.025, y: 0.046 }, { x: 0.975, y: 0.046 }, n, 0.026)} /></span>;
}
