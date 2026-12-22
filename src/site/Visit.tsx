import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { phone, price } from '../lib/format';
import { menu } from '../lib/store';
import { Photo } from './Food';
import { Stop } from './Line';
import { StatusLine } from './StatusLine';
import { WeekHours } from './WeekHours';

export function Visit() {
  const c = useContent(); const { ordering: o } = useReadable(menu); const pic = c.image('visit.image'); const a = o?.business.address; const zones = o?.methods.delivery.enabled ? o.methods.delivery.zones ?? [] : [];
  return (
    <div className="visit">
      <h1 className="h-huge">{c.text('visit.title')}</h1>
      <div className="visit-shop"><Stop at="shop-in" turn={6} />{pic && <Photo path={pic.path} alt={pic.alt} w={pic.w} sizes="(max-width: 899px) 100vw, 66vw" eager />}</div>
      <div className="visit-words">
        {c.text('visit.body').split(/\n\s*\n/).filter(Boolean).map((p, i) => <p key={i} className="lead">{p}</p>)}
        {a && <address>{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{[a.locality, a.region].filter(Boolean).join(', ')} {a.postcode}</address>}
        {o?.business.phone && <p><a className="text-btn" href={`tel:${o.business.phone}`}>{phone(o.business.phone)}</a></p>}
        {c.text('visit.parking') && <p>{c.text('visit.parking')}</p>}
        {o && <StatusLine status={o} />}
      </div>
      <Stop at="shop-out" turn={6} />
      <WeekHours />
      {o && zones.length > 0 && (
        <section className="zones" aria-labelledby="zones-h"><h2 id="zones-h" className="h-mid">We deliver to</h2>
          <ul>{zones.map((z) => <li key={z.id}><strong>{z.name}</strong><span>{z.fee ? price(z.fee, o.currency) : 'free'}{z.minimum ? `, from ${price(z.minimum, o.currency)}` : ''}</span></li>)}</ul></section>
      )}
    </div>
  );
}
