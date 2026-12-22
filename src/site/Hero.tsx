// The first screen: one very good frank, and the hand that has just put the mustard on it. The zigzag is
// drawn between the two marks that lie on the sausage, then the same line leaves over the end and goes down.
import { useContent } from '../lib/content';
import { useDishes } from '../lib/dishes';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { menu } from '../lib/store';
import { Link } from '../lib/router';
import { Buy } from './Dish';
import { Photo } from './Food';
import { Stop } from './Line';
import { statusWords } from './StatusLine';

export function Hero() {
  const c = useContent(); const { find, menu: m } = useDishes(); const { ordering } = useReadable(menu); const pic = c.image('hero.image'); const dish = find(c.text('hero.dish')); const s = ordering && statusWords(ordering);
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="hero-dog">
        {pic && <Photo path={pic.path} alt={pic.alt} sizes="(max-width: 699px) 200vw, 104vw" eager first />}
        <Stop at="axis-a" /><Stop at="axis-b" zig={15} />
      </div>
      <div className="hero-words">
        <h1 id="hero-h" className="h-huge">{c.text('hero.title')}</h1>
        {c.text('hero.sub') && <p className="hero-sub">{c.text('hero.sub')}</p>}
      </div>
      <div className="hero-buy">
        {dish && m && <><h2 className="dish-name">{dish.name}</h2><p className="dish-text">{dish.description}</p><Buy item={dish} currency={m.currency} /></>}
        {!dish && <p><Link to="/menu" className="btn btn--big">See the menu</Link></p>}
        {s && <p className="hero-status"><strong>{s.head}.</strong> <span>{s.detail}</span></p>}
      </div>
      <Stop at="off" turn={8} /><Stop at="off-b" turn={8} />
    </section>
  );
}
