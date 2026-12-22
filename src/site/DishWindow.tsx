import { useEffect, useRef } from 'react';
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { buildable } from '../lib/dishes';
import { Make } from './Make';

export function Close({ onClick }: { onClick(): void }) {
  return <button type="button" className="close" aria-label="Close" onClick={onClick}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" /></svg></button>;
}

/** One dish and its choices, over the page. */
export function DishWindow({ item, currency, onClose }: { item: MenuItem; currency: string; onClose(did: boolean): void }) {
  const ref = useRef<HTMLDialogElement>(null); const did = useRef(false);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className={`window${buildable(item) ? ' window--build' : ''}`} aria-labelledby="dish-h" onClose={() => onClose(did.current)} onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}>
      <Close onClick={() => ref.current?.close()} />
      <Make item={item} currency={currency} onDone={() => { did.current = true; ref.current?.close(); }}
        head={<><h2 id="dish-h" className="h-big">{item.name}</h2>{item.description && <p className="dish-text">{item.description}</p>}</>} />
    </dialog>
  );
}
