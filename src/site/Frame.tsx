// The frame of every public page. At the top the pages are said in one sentence, with the links in it. On a
// phone they stand at the bottom under the thumb, the order at their end; on a wide screen the order keeps
// to the lower right corner. The mustard line belongs to the frame too: one line per page, top to bottom.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MODE_NOTICES, type MenuItem } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { asUsual } from '../lib/dishes';
import { demo, isSimulated } from '../lib/engine';
import { phone, price } from '../lib/format';
import { isBundledPicture, itemImage } from '../lib/images';
import { Link, navigate } from '../lib/router';
import { cart, forgetMyOrders, menu } from '../lib/store';
import { DishWindow } from './DishWindow';
import { Line, Stop } from './Line';
import { OrderDialog } from './Order';
import { calm, UiContext, type Ui } from './ui';

/**
 * Demo and preview only: what this website is, in the engine's words, at the foot of every page.
 * Nothing sits over the website itself (docs/DEMO-PRESENTATION.md): the checkout says it again above
 * "Place order". Callers branch on the build-time constant, so production never contains it.
 */
function DemoNotice() {
  const n = MODE_NOTICES[__RESTAURANT_MODE__ === 'demo' ? 'demo' : 'preview'];
  return <p><strong>{n.title}.</strong> {n.body}</p>;
}

/** Pages where the order is already the whole page: the order button is not needed there. */
const ORDER_PAGES = ['/cart', '/checkout'];
/** Pages the long line runs down. The others have their own (an order on its way) or none. */
const LINED = ['/', '/menu', '/the-line', '/visit'];
const SITE_IMAGES = ['hero.image', 'story.image', 'visit.image'];

export function Frame({ path, children }: { path: string; children: ReactNode }) {
  const { itemCount, lines } = useReadable(cart); const { menu: m, ordering } = useReadable(menu); const c = useContent();
  const usesBundled = useMemo(() => !isSimulated && (SITE_IMAGES.some((id) => isBundledPicture(c.image(id)?.path)) || (m?.categories ?? []).some((cat) => cat.items.some((i) => isBundledPicture(itemImage(i))))), [c, m]);
  const name = c.text('brand.name'); const place = c.text('brand.place');
  // A display estimate from the engine's own line estimates; checkout shows the engine's quote.
  const estimate = useMemo(() => lines.reduce((n, l) => n + l.display.unitEstimate * l.quantity, 0), [lines]);
  const [orderOpen, setOrderOpen] = useState(false); const [dish, setDish] = useState<MenuItem | null>(null); const [said, setSaid] = useState(''); const [toast, setToast] = useState('');
  const button = useRef<HTMLButtonElement>(null); const site = useRef<HTMLDivElement>(null);

  const openOrder = useCallback(() => { if (location.pathname === '/checkout') { navigate('/cart'); return; } setOrderOpen(true); }, []); // checkout re-quotes when it opens again
  /** The order button gives a small nod; screen readers hear what went in. */
  const added = useCallback((what: string) => {
    setSaid(''); requestAnimationFrame(() => setSaid(`${what} added to your order.`));
    if (!calm()) button.current?.animate([{ transform: 'none' }, { transform: 'translateY(-10px)', offset: 0.35 }, { transform: 'translateY(2px)', offset: 0.75 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  }, []);
  const openDish = useCallback((item: MenuItem) => setDish(item), []);
  const addDish = useCallback((item: MenuItem, variantId?: string) => { const line = asUsual(item, variantId); if (!line) { setDish(item); return; } cart.add(line); added(item.name); }, [added]);
  const ui = useMemo<Ui>(() => ({ openOrder, openDish, addDish, added }), [openOrder, openDish, addDish, added]);

  // Demo and preview: the demo back to its fixture, in this browser only. Production folds it away.
  const resetDemo = __RESTAURANT_MODE__ !== 'production' ? () => {
    if (!demo || !confirm('Reset the demo? Orders and changes made in this browser are removed.')) return;
    demo.reset(); cart.clear(); forgetMyOrders(); void menu.load(); navigate('/'); document.getElementById('main')?.focus({ preventScroll: true });
    setToast('The demo is reset.'); window.setTimeout(() => setToast(''), 4500);
  } : undefined;
  useEffect(() => { setOrderOpen(false); setDish(null); }, [path]);

  const a = ordering?.business.address; const links = c.list('footer.links').map((x) => x.link as { href: string; label?: string } | null).filter((l): l is { href: string; label?: string } => !!l);
  const items = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`; const build = c.text('home.build');
  const go = (to: string, long: string, short: string) => <Link key={to} to={to} aria-current={path === to ? 'page' : undefined}><span className="nav-long">{long}</span><span className="nav-short">{short}</span></Link>;
  const lined = LINED.includes(path);
  return (
    <UiContext.Provider value={ui}>
      <div className="site" ref={site} data-page={path === '/' ? 'home' : path.slice(1)}>
        <a className="skip" href="#main">Skip to content</a>
        <header className="top">
          <Link to="/" className="brand" aria-label={`${name}, home`}>{name}</Link>
          <nav aria-label="Pages">
            {go('/menu', 'See the menu', 'Menu')}<i>, </i>
            {build && <><Link to="/#build" className="nav-build"><span className="nav-long">build your own</span><span className="nav-short">Build</span></Link><i>, </i></>}
            {go('/the-line', 'read about it', 'About')}<i>, </i>{go('/visit', 'find us', 'Find us')}<i>, or </i>{go('/track', 'track an order', 'Track')}<i>.</i>
          </nav>
        </header>
        {!ORDER_PAGES.includes(path) && (
          <button type="button" ref={button} className="order-btn" onClick={openOrder} aria-haspopup="dialog" data-full={itemCount > 0 || undefined} aria-label={itemCount ? `Order${m ? `, ${price(estimate, m.currency)}` : ''}, ${items}` : 'Order, empty'}>
            <span>Order</span>{itemCount > 0 && m && ' '}{itemCount > 0 && m && <span className="order-sum">{price(estimate, m.currency)}</span>}
          </button>
        )}
        {lined && <Line scope={site} dep={`${path}${m ? m.categories.length : ''}`} />}
        <main id="main" tabIndex={-1}>{children}</main>

        <footer className="foot">
          {lined && <><Stop at="foot-in" turn={6} /><Stop at="foot-a" /><Stop at="foot-b" zig={9} /></>}
          <p className="foot-end h-big">{c.text('footer.end')}</p>
          <div className="foot-where">
            {place && <p><strong>{place}</strong></p>}
            {a && <address>{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{[a.locality, a.region].filter(Boolean).join(', ')} {a.postcode}</address>}
            <p className="foot-links">{ordering?.business.phone && <a href={`tel:${ordering.business.phone}`}>{phone(ordering.business.phone)}</a>}
              {links.map((l, i) => <a key={i} href={l.href} rel="noopener">{l.label || l.href.replace(/^(mailto|tel):/, '')}</a>)}</p>
          </div>
          <div className="foot-small">
            {c.text('footer.note') && <p>{c.text('footer.note')}</p>}
            {__RESTAURANT_MODE__ !== 'production' && <DemoNotice />}
            {/* The bundled pictures are AI illustrations. The demo and preview always say so; a live
                site says so quietly only while it still shows one of them. */}
            {isSimulated ? <p>The food and the shop are AI illustrations made for this demo.</p> : usesBundled && <p>Illustrative food pictures made with AI.</p>}
            <p className="foot-links">
              <Link to="/admin">{__RESTAURANT_MODE__ === 'demo' ? 'Demo dashboard' : 'Restaurant dashboard'}</Link>
              {__RESTAURANT_MODE__ !== 'production' && <button type="button" onClick={resetDemo}>{MODE_NOTICES.demo.reset}</button>}
            </p>
          </div>
        </footer>

        <OrderDialog open={orderOpen} onClose={() => setOrderOpen(false)} />
        {dish && m && <DishWindow key={dish.id} item={dish} currency={m.currency} onClose={(did) => { setDish(null); if (did) added(dish.name); }} />}
        <p className="sr-only" role="status" aria-live="polite">{said}</p>
        <div className="toast-region" role="status" aria-live="polite">{toast && <p className="toast">{toast}</p>}</div>
      </div>
    </UiContext.Provider>
  );
}
