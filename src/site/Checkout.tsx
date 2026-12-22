import { cloneElement, useEffect, useRef, useState, type FormEvent, type ReactElement } from 'react';
import { MODE_NOTICES, trackingPath, type PaymentMethodCode } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { money, timeIn } from '../lib/format';
import { Link, navigate } from '../lib/router';
import { cart, checkout, menu, rememberOrder } from '../lib/store';
import { LinePicture } from './Order';
import { StatusLine } from './StatusLine';
import { Totals } from './Summary';
import { Squiggle } from './Food';
import { useMedia } from './ui';

// The checkout. The engine quotes the order when it opens and again when it is placed; this page only asks
// for what it needs and shows what the engine answers.
const PAY_LABEL: Record<PaymentMethodCode, string> = { cash: 'Cash', card_in_person: 'Card, in person' };
// Fictional details for the demo only (555-01xx numbers are reserved for fiction).
const SAMPLE = { name: 'Robin Sample', phone: '+1 414 555 0171', email: 'robin@example.com', line1: '318 Rowboat Lane', line2: 'Apt 3', notes: 'Back stairs' };

export function Checkout() {
  const st = useReadable(checkout);
  const c = useReadable(cart);
  const { ordering } = useReadable(menu);
  const [form, setForm] = useState({ name: '', phone: '', email: '', line1: '', line2: '', notes: '', note: '', pay: '' as PaymentMethodCode | '' });
  const trap = useRef<HTMLInputElement>(null);
  const errRef = useRef<HTMLDivElement>(null);
  // On a phone the order sits above the form as one line that opens; beside it on a wide screen.
  const narrow = useMedia('(max-width: 979px)');
  const [open, setOpen] = useState(false);

  const done = (code: string, token: string) => { rememberOrder(code, token); navigate(trackingPath(token, '/order-placed')); };
  useEffect(() => {
    checkout.reset();
    void checkout.recover().then((r) => { if (r) done(r.code, r.trackingToken); else void checkout.refreshQuote(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const acted = useRef(false);
  useEffect(() => { if (st.error && acted.current) errRef.current?.focus(); }, [st.error]);

  if (!c.lines.length && st.phase !== 'placing') {
    return (
      <div className="plain">
        <h1 className="h-big">Checkout</h1>
        <p className="lead">Your order is empty.</p>
        <p><Link to="/menu" className="btn btn--big">See the menu</Link></p>
      </div>
    );
  }
  const q = st.quote;
  const method = q?.method ?? c.fulfillment.method;
  const pays = (ordering?.paymentMethods ?? []).filter((p) => p[method]);
  const pay = form.pay || pays[0]?.code;
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const bad = (path: string) => st.fields[path];
  const tz = ordering?.timeZone ?? 'UTC';
  // Paused or off: the status line under the title says so; under the button it is said quietly.
  const refused = !!st.error && !!ordering && !ordering.accepting && st.error.error.code === ordering.refusal;
  const when = q ? (q.asap ? `${q.method === 'pickup' ? 'ready' : 'there'} around ${timeIn(q.estimatedReadyAt, tz)}` : `for ${timeIn(q.requestedAt ?? q.estimatedReadyAt, tz, true)}`) : null;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    acted.current = true;
    const r = await checkout.submit({
      customer: { name: form.name, phone: form.phone, email: form.email || null },
      deliveryAddress: method === 'delivery' ? { line1: form.line1, line2: form.line2 || null, notes: form.notes || null } : null,
      note: form.note,
      paymentMethod: pay ?? null,
    }, trap.current?.value);
    if (r) done(r.code, r.trackingToken);
  };
  return (
    <div className="checkout">
      <form className="co-form" onSubmit={submit} noValidate aria-describedby={st.error ? 'co-err' : undefined}>
        <h1 className="h-big">Checkout</h1>
        {ordering && !ordering.accepting && <StatusLine status={ordering} />}
        {q && when && <p className="lead">{`${q.method === 'pickup' ? 'Pickup at the counter' : `Delivery${q.zone ? ` to ${q.zone.name}` : ''}`}, ${when}.`}</p>}
        {__RESTAURANT_MODE__ !== 'production' && <p><button type="button" className="text-btn" onClick={() => setForm((f) => ({ ...f, ...SAMPLE, pay: f.pay }))}>Fill in sample details</button></p>}
        <fieldset>
          <legend className="group-name">You</legend>
          <Field label="Name" error={bad('customer.name')}><input value={form.name} onChange={set('name')} autoComplete="name" required maxLength={80} /></Field>
          <div className="two">
            <Field label="Phone" hint="Only about this order." error={bad('customer.phone')}><input value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" required /></Field>
            <Field label="Email" optional={!ordering?.customer.emailRequired} error={bad('customer.email')}><input value={form.email} onChange={set('email')} autoComplete="email" type="email" required={ordering?.customer.emailRequired} /></Field>
          </div>
        </fieldset>
        {method === 'delivery' && (
          <fieldset>
            <legend className="group-name">Where to</legend>
            <Field label="Street address" error={bad('deliveryAddress.line1')}><input value={form.line1} onChange={set('line1')} autoComplete="address-line1" required /></Field>
            <div className="two">
              <Field label="Apartment, suite" optional error={bad('deliveryAddress.line2')}><input value={form.line2} onChange={set('line2')} autoComplete="address-line2" /></Field>
              <Field label="Directions for the driver" optional error={bad('deliveryAddress.notes')}><input value={form.notes} onChange={set('notes')} /></Field>
            </div>
          </fieldset>
        )}
        <fieldset>
          <legend className="group-name">Payment</legend>
          <p className="hint">You pay when you {method === 'pickup' ? 'pick up' : 'receive'} your order. Nothing is charged online.</p>
          {pays.map((p) => <label key={p.code} className="opt opt--row"><input type="radio" name="pay" checked={pay === p.code} onChange={() => setForm((f) => ({ ...f, pay: p.code }))} /><span>{PAY_LABEL[p.code]}</span></label>)}
          {bad('paymentMethod') && <p className="problem">{bad('paymentMethod')}</p>}
        </fieldset>
        <Field label="Note for the kitchen" optional error={bad('note')}><textarea value={form.note} onChange={set('note')} rows={2} maxLength={500} /></Field>
        {checkout.honeypot && <div className="hp" aria-hidden="true"><label>Leave this empty<input ref={trap} type="text" {...checkout.honeypot} defaultValue="" /></label></div>}
        <div ref={errRef} tabIndex={-1} id="co-err" role={st.error ? 'alert' : undefined}>
          {st.error && <p className={refused ? 'fine' : 'problem'}>{st.priceChanged ? 'The price changed since you opened checkout. Check the new total, then place the order again.' : st.error.message}</p>}
        </div>
        <div className="co-submit">
          {/* Demo and preview: what placing this order does, said where it is placed (docs/DEMO-PRESENTATION.md). */}
          {__RESTAURANT_MODE__ !== 'production' && (
            <p className="co-demo" id="co-demo" role="note">
              {__RESTAURANT_MODE__ === 'demo'
                ? <><strong>Demo order.</strong> No restaurant receives it and nothing is charged; it stays in this browser.</>
                : <><strong>{MODE_NOTICES.preview.title}.</strong> {MODE_NOTICES.preview.body}</>}
            </p>
          )}
          <button type="submit" className="btn btn--big co-place" aria-describedby={__RESTAURANT_MODE__ !== 'production' ? 'co-demo' : undefined} disabled={st.phase === 'placing' || st.phase === 'quoting' || !q}>
            <span>{st.phase === 'placing' ? 'Placing your order…' : 'Place order'}</span>{q && st.phase !== 'placing' && <span>{money(q.total, q.currency)}</span>}
          </button>
        </div>
      </form>

      <aside className="summary" aria-labelledby="sum">
        <h2 id="sum" className="summary-title">
          {narrow ? (
            <button type="button" aria-expanded={open} aria-controls="summary-body" onClick={() => setOpen((v) => !v)}>
              <span>Your order</span><span>{q ? money(q.total, q.currency) : `${c.itemCount}`}</span>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7l6 6 6-6" /></svg>
            </button>
          ) : 'Your order'}
        </h2>
        <div id="summary-body" hidden={narrow && !open}>
          {st.phase === 'quoting' && !q && <p role="status">Checking prices…</p>}
          <ul className="lines">
            {q
              ? q.lines.map((l, i) => <Line key={i} q={l.quantity} name={l.name} size={l.variantName} options={l.options.map((o) => o.name)} total={money(l.lineTotal, q.currency)} />)
              : st.phase !== 'quoting' && c.lines.map((l) => <Line key={l.key} q={l.quantity} name={l.display.name} size={l.display.variantName} options={l.display.options} total={ordering ? money(l.display.unitEstimate * l.quantity, ordering.currency) : ''} />)}
          </ul>
          <Squiggle turns={(q ? q.lines.reduce((n, l) => n + l.quantity, 0) : c.itemCount) * 2 + 7} />
          {q && <Totals q={q} />}
          <Link to="/cart" className="text-btn">Change your order</Link>
        </div>
      </aside>
    </div>
  );
}

/** One line of an order that can no longer be changed here: its picture, what is in it, what it costs. */
export function Line({ q, name, size, options, total }: { q: number; name: string; size: string | null; options: string[]; total: string }) {
  return (
    <li className="line line--said">
      <LinePicture name={name} options={options} />
      <div className="line-words"><p className="line-name">{q} × {name}{size && <small>, {size}</small>}</p>{options.length > 0 && <p className="line-more">{options.join(', ')}</p>}</div>
      <p className="line-total">{total}</p>
    </li>
  );
}

let seq = 0;
function Field({ label, hint, optional, error, children }: { label: string; hint?: string; optional?: boolean; error?: string; children: ReactElement<Record<string, unknown>> }) {
  const [id] = useState(() => `f${++seq}`);
  const describedBy = [hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}{optional && <span className="field-opt"> (optional)</span>}</label>
      {cloneElement(children, { id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && <p id={`${id}-h`} className="hint">{hint}</p>}
      {error && <p id={`${id}-e`} className="problem">{error}</p>}
    </div>
  );
}
