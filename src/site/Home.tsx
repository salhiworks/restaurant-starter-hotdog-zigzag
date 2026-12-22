import { useEffect } from 'react';
import { useContent } from '../lib/content';
import { useDishes } from '../lib/dishes';
import { itemImage } from '../lib/images';
import { Link, onNavigate } from '../lib/router';
import { Buy, DishPicture, DishWords } from './Dish';
import { Photo } from './Food';
import { Hero } from './Hero';
import { Stop } from './Line';
import { Make } from './Make';
import { calm, slug, useUi } from './ui';

export function Home() {
  const c = useContent(); const ui = useUi(); const { menu: m, find } = useDishes();
  const dishes = c.list('home.dishes').map((x) => ({ item: find(String(x.dish ?? '')), says: String(x.says ?? '') })).filter((x) => !!x.item); const own = find(c.text('home.build')); const sides = c.list('home.sides').map((x) => find(String(x.dish ?? ''))).filter((i) => !!i);
  const shop = c.image('visit.image'), steel = c.image('story.image');
  // "Build your own" is a place on this page: come here once the menu is in.
  const ready = !!m;
  useEffect(() => {
    const to = () => { if (location.hash === '#build') document.getElementById('build')?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); };
    if (ready) to(); return onNavigate(to);
  }, [ready]);
  return (
    <>
      <Hero />
      {m && (
        <section className="along" aria-label="From the menu">
          {dishes.map(({ item, says }, i) => (
            <article key={item!.id} className={`leg leg--${i % 2 ? 'left' : 'right'}`} data-pic={!!itemImage(item!) || undefined} aria-labelledby={`d-${slug(item!.name)}`}>
              <Stop at="leg-in" turn={13} /><DishPicture item={item!} sizes="(max-width: 699px) 104vw, 62vw" /><DishWords item={item!} currency={m.currency} says={says} level="h2" /><Stop at="leg-under" /><Stop at="leg-out" turn={13} /><Stop at="leg-end" turn={13} />
            </article>
          ))}
        </section>
      )}
      {own && m && (
        <section className="build" id="build" aria-labelledby="build-h">
          <Stop at="build-in" turn={13} />
          <div className="build-paper">
            <Make item={own} currency={m.currency} inline head={<h2 id="build-h" className="h-big">{c.text('home.buildTitle')}</h2>} onDone={() => ui.added(own.name)} />
          </div>
          <Stop at="build-out" turn={13} /><Stop at="build-off" turn={13} />
        </section>
      )}
      {sides.length > 0 && m && (
        <section className="sides" aria-labelledby="sides-h">
          <h2 id="sides-h" className="h-big">{c.text('home.sidesTitle')}</h2>
          <ul>{sides.map((i) => <li key={i!.id}><Stop at="side" /><DishPicture item={i!} sizes="(max-width: 699px) 46vw, 20vw" /><h3 className="dish-name">{i!.name}</h3><Buy item={i!} currency={m.currency} plain /></li>)}</ul>
          <p><Link to="/menu" className="btn btn--big">See the whole menu</Link></p>
          <Stop at="sides-edge" turn={7} /><Stop at="sides-out" turn={13} /><Stop at="sides-off" turn={13} />
        </section>
      )}
      <section className="about">
        <Stop at="about-a" turn={13} /><Stop at="about-b" turn={13} /><Stop at="about-c" turn={13} />
        {steel && <div className="about-steel"><Photo path={steel.path} alt={steel.alt} w={steel.w} sizes="(max-width: 699px) 100vw, 64vw" /></div>}
        <div className="about-words"><h2 className="h-big">{c.text('story.title')}</h2><p className="lead">{c.text('story.intro')}</p><p><Link to="/the-line" className="text-btn">What goes into it</Link></p></div>
        {shop && <div className="about-shop"><Photo path={shop.path} alt={shop.alt} w={shop.w} sizes="(max-width: 699px) 100vw, 46vw" /></div>}
        <div className="about-visit"><h2 className="h-big">{c.text('visit.title')}</h2><p><Link to="/visit" className="text-btn">Hours and how to get here</Link></p></div>
      </section>
    </>
  );
}
