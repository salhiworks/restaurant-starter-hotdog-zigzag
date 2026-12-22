// What every page can ask of the frame: open the order, open a dish, put one straight into the order.
import { createContext, useContext, useEffect, useState } from 'react';
import type { MenuItem } from '@profitstudio/restaurant-engine';

export interface Ui {
  openOrder(): void;
  openDish(item: MenuItem): void;
  /** One press: the dish as it usually comes, in this size; when something has to be decided, the dish opens. */
  addDish(item: MenuItem, variantId?: string): void;
  /** Says that something went into the order (the order button answers). */
  added(name: string): void;
}
export const UiContext = createContext<Ui | null>(null);
export function useUi(): Ui {
  const ui = useContext(UiContext);
  if (!ui) throw new Error('useUi outside <Frame>');
  return ui;
}

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const slug = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function useMedia(query: string): boolean {
  const [on, setOn] = useState(() => window.matchMedia(query).matches);
  useEffect(() => { const m = window.matchMedia(query); const f = () => setOn(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [query]);
  return on;
}
