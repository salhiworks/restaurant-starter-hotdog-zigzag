// The whole menu. What comes in a bun lies left and right of one lane, and the mustard runs down that lane,
// ducking under each of them in turn. Sides and drinks stand in cups along the same line.
import { useReadable } from '@profitstudio/restaurant-engine/react';
import type { MenuCategory } from '@profitstudio/restaurant-engine';
import { useContent } from '../lib/content';
import { buildable, useDishes } from '../lib/dishes';
import { itemImage } from '../lib/images';
import { menu } from '../lib/store';
import { DishPicture, DishWords } from './Dish';
import { isLong } from './Food';
import { Stop } from './Line';
import { StatusLine } from './StatusLine';
import { slug } from './ui';

/** Categories whose dishes are mostly long pictures run along the lane; the rest stand together. */
const long = (cat: MenuCategory) => cat.items.filter((i) => { const p = itemImage(i); return !!p && isLong(p); }).length * 2 >= cat.items.length;

export function MenuPage() {
  const { ordering, error } = useReadable(menu); const { menu: m } = useDishes(); const c = useContent();
  const jump = (id: string) => { const h = document.getElementById(id); h?.scrollIntoView({ block: 'start' }); h?.focus({ preventScroll: true }); };
  const cats = m?.categories.filter((x) => x.items.length) ?? [];
  // On a phone the line changes edge under every long dish, also from one part of the menu to the next: this is the edge it is on after each of them.
  let side = 'left'; const sides = new Map<string, string>(); const heads = new Map<string, string>();
  for (const x of cats) { heads.set(x.id, side); if (long(x)) for (const i of x.items) { side = side === 'left' ? 'right' : 'left'; sides.set(i.id, side); } else side = 'left'; }
  return (
    <div className="menu">
      <header className="menu-top">
        <h1 className="h-huge">Menu</h1>
        <div>
          {ordering && <StatusLine status={ordering} />}
          {c.on('notice.show') && <p className="notice" role="note">{c.text('notice.text')}</p>}
          {cats.length > 1 && <nav className="menu-jump" aria-label="Parts of the menu">{cats.map((x) => <button key={x.id} type="button" onClick={() => jump(slug(x.name))}>{x.name}</button>)}</nav>}
        </div>
      </header>
      {!m && (error ? <p className="lead" role="alert">The menu did not load. Reload the page, or call us.</p> : <p className="lead" role="status">Loading the menu…</p>)}
      {cats.map((cat, n) => {
        const one = cat.items.length === 1 && cat.items[0] && buildable(cat.items[0]);
        return (
          <section key={cat.id} className={`cat ${one ? 'cat--one' : long(cat) ? 'cat--long' : 'cat--cups'}`} aria-labelledby={slug(cat.name)}>
            <div className="cat-head" data-side={heads.get(cat.id)}>{!long(cat) && <Stop at="cat-in" turn={13} />}<h2 id={slug(cat.name)} className="h-big" tabIndex={-1}>{cat.name}</h2>{cat.description && <p className="lead">{cat.description}</p>}</div>
            <ul>
              {cat.items.map((i) => (
                <li key={i.id} className="item" data-side={sides.get(i.id)} data-pic={!!itemImage(i) || undefined} data-gone={!i.available || undefined}>
                  <Stop at="item-in" turn={9} /><DishPicture item={i} sizes={long(cat) ? '(max-width: 699px) 96vw, 44vw' : '(max-width: 699px) 40vw, 18vw'} eager={n < 2} /><Stop at="item-out" turn={9} />
                  <DishWords item={i} currency={m!.currency} /><Stop at="item-end" turn={13} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
