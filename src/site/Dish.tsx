// A dish on the page: its picture (press it to change it), its name, what is on it, and one button for each
// size. One press puts it in the order the way it usually comes.
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { buildable, isThere } from '../lib/dishes';
import { price } from '../lib/format';
import { itemImage } from '../lib/images';
import { isCutout, isLong, Photo } from './Food';
import { slug, useUi } from './ui';

export function Buy({ item, currency, plain }: { item: MenuItem; currency: string; /** only the sizes */ plain?: boolean }) {
  const ui = useUi(); const there = isThere(item);
  if (!there) return <p className="gone">Sold out</p>;
  if (buildable(item)) { const from = Math.min(...(item.variants.length ? item.variants.filter((v) => v.available).map((v) => v.price) : [item.price ?? 0])); return <div className="buy"><button type="button" className="buy-btn" onClick={() => ui.openDish(item)}><span>Build one</span> <span className="buy-price">from {price(from, currency)}</span></button></div>; }
  const sizes = item.variants.length ? item.variants.map((v) => ({ id: v.id as string | undefined, name: v.name, price: v.price, on: v.available })) : [{ id: undefined, name: 'Add', price: item.price ?? 0, on: true }];
  return (
    <div className="buy">
      {sizes.map((s) => (
        <button key={s.id ?? 'one'} type="button" className="buy-btn" disabled={!s.on} onClick={() => ui.addDish(item, s.id)} aria-label={!s.id ? undefined : s.on ? `Add ${item.name}, ${s.name}, ${price(s.price, currency)}` : `${item.name}, ${s.name}, sold out`}>
          <span>{s.name}{!s.id && <span className="sr-only"> {item.name}, </span>}</span> <span className="buy-price">{s.on ? price(s.price, currency) : 'sold out'}</span>
        </button>
      ))}
      {!plain && (item.modifierGroups.length > 0 || item.allowInstructions) && <button type="button" className="buy-more" onClick={() => ui.openDish(item)} aria-label={`Change it: ${item.name}`}>Change it</button>}
    </div>
  );
}

/** The picture is a shortcut for the hand and the eye; the button "Change it" does the same for everybody else. */
export function DishPicture({ item, sizes, eager }: { item: MenuItem; sizes: string; eager?: boolean }) {
  const ui = useUi(); const path = itemImage(item); if (!path) return null;
  return <button type="button" className={`pic ${isLong(path) ? 'pic--long' : isCutout(path) ? 'pic--cut' : 'pic--photo'}`} tabIndex={-1} aria-hidden="true" onClick={() => ui.openDish(item)}><Photo path={path} sizes={sizes} eager={eager} /></button>;
}

export function DishWords({ item, currency, says, level: H = 'h3' }: { item: MenuItem; currency: string; says?: string; level?: 'h2' | 'h3' }) {
  return (
    <div className="words">
      <H className="dish-name" id={`d-${slug(item.name)}`}>{item.name}</H>
      {(says || item.description) && <p className="dish-text">{says || item.description}</p>}
      <Buy item={item} currency={currency} />
    </div>
  );
}
