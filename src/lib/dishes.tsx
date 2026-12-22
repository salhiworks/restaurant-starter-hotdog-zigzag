// What the website knows about the menu beyond the engine's data: how to find a dish by its name, and what
// each choice looks like when a customer builds one. Nothing here decides a price or a rule. A name this
// file does not know (a new topping, a renamed bun) is simply not drawn; it is still listed and sold.
import type { Menu, MenuItem } from '@profitstudio/restaurant-engine';
import { createItemSelection } from '@profitstudio/restaurant-engine/storefront';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useCallback, useMemo } from 'react';
import type { SauceName } from './mustard';
import { menu } from './store';

const fold = (s: string) => s.trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/\s+/g, ' ');
export const allItems = (m: Menu | null | undefined): MenuItem[] => (m?.categories ?? []).flatMap((c) => c.items);
export function useDishes() {
  const { menu: m } = useReadable(menu); const by = useMemo(() => new Map(allItems(m).map((i) => [fold(i.name), i])), [m]);
  return { menu: m, find: useCallback((name: string) => by.get(fold(name)) ?? null, [by]) };
}

/** Photographed layers, all in one 9:4 frame, and the order they go on in. */
const LAYER: Record<string, { file: string; z: number; kind: 'bun' | 'sausage' | 'top' }> = {
  'soft bun': { file: 'layer-bun', z: 0, kind: 'bun' }, 'gluten-free bun': { file: 'layer-bun', z: 0, kind: 'bun' }, 'poppy seed bun': { file: 'layer-bun-poppy', z: 0, kind: 'bun' }, 'pretzel bun': { file: 'layer-bun-pretzel', z: 0, kind: 'bun' },
  'dill pickle spear': { file: 'layer-pickle', z: 1, kind: 'top' }, tomato: { file: 'layer-tomato', z: 2, kind: 'top' },
  'natural casing frank': { file: 'layer-frank', z: 3, kind: 'sausage' }, bratwurst: { file: 'layer-brat', z: 3, kind: 'sausage' }, polish: { file: 'layer-polish', z: 3, kind: 'sausage' }, 'hot link': { file: 'layer-hotlink', z: 3, kind: 'sausage' }, 'chicken and apple': { file: 'layer-chicken', z: 3, kind: 'sausage' }, 'plant sausage': { file: 'layer-plant', z: 3, kind: 'sausage' },
  chili: { file: 'layer-chili', z: 4, kind: 'top' }, sauerkraut: { file: 'layer-kraut', z: 5, kind: 'top' }, slaw: { file: 'layer-slaw', z: 6, kind: 'top' }, 'griddled onions': { file: 'layer-griddled', z: 7, kind: 'top' }, cheddar: { file: 'layer-cheddar', z: 8, kind: 'top' }, 'green relish': { file: 'layer-relish', z: 9, kind: 'top' }, 'raw onion': { file: 'layer-onion', z: 10, kind: 'top' }, 'potato chips': { file: 'layer-chips', z: 11, kind: 'top' }, 'pickled jalapenos': { file: 'layer-jalapeno', z: 12, kind: 'top' }, 'sport peppers': { file: 'layer-sport', z: 13, kind: 'top' },
};
const SAUCE: Record<string, SauceName> = { 'yellow mustard': 'yellow', 'brown mustard': 'brown', ketchup: 'ketchup', mayo: 'mayo', 'chipotle mayo': 'crema' };
export interface Built { layers: string[]; sauces: SauceName[] }
/** The dog these options make, from the bun up; null when there is no sausage among them to draw. */
export function built(options: string[]): Built | null {
  const l = options.map((o) => LAYER[fold(o)]).filter((x) => !!x); if (!l.some((x) => x.kind === 'sausage')) return null;
  return { layers: [...new Map(l.map((x) => [x.file, x])).values()].sort((a, b) => a.z - b.z).map((x) => `photos/${x.file}.png`), sauces: options.map((o) => SAUCE[fold(o)]).filter((x) => !!x).slice(0, 3) };
}
/** A dish whose sausage the customer chooses can be drawn while it is made. */
export const buildable = (item: MenuItem) => item.modifierGroups.some((g) => g.options.filter((o) => LAYER[fold(o.name)]?.kind === 'sausage').length > 1);

/** The dish as it usually comes: the choices the menu marks as usual, in this size. Null when something still has to be decided. */
export function asUsual(item: MenuItem, variantId?: string) {
  const s = createItemSelection(item); if (variantId) s.chooseVariant(variantId); else if (item.variants.length) { const v = item.variants.find((x) => x.available); if (v) s.chooseVariant(v.id); }
  return s.confirm();
}
export const isThere = (item: MenuItem) => item.available && (item.variants.length === 0 || item.variants.some((v) => v.available));
