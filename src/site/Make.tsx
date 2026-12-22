// Making a dish. The one a customer builds is put together from photographed layers while they choose, bun
// first and sauce last; any other dish shows its picture beside the same choices. The engine's selection
// controller checks every rule; this only shows them.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { useItemSelection } from '@profitstudio/restaurant-engine/react';
import { buildable, built } from '../lib/dishes';
import { money, price } from '../lib/format';
import { itemImage } from '../lib/images';
import { cart } from '../lib/store';
import { Dog, isCutout, isLong, Photo } from './Food';
import { calm, useMedia } from './ui';

export function Make({ item, currency, head, inline, onDone }: { item: MenuItem; currency: string; head: ReactNode; inline?: boolean; onDone(): void }) {
  const form = useRef<HTMLFormElement>(null); const uid = useId(); const sel = useItemSelection(item); const [attempt, setAttempt] = useState(0);
  const draws = buildable(item); const path = itemImage(item);
  // On a phone the one being built stays in sight and the choices come one group at a time.
  const phone = useMedia('(max-width: 699px)'); const steps = draws && phone && sel.groups.length > 2; const [step, setStep] = useState(0);
  // It opens as it usually comes (the menu's own defaults), in the first size there is.
  const set = useRef<unknown>(null);
  useEffect(() => { if (set.current === sel.selection) return; set.current = sel.selection; const v = item.variants.find((x) => x.available); if (v && !sel.variantId) sel.selection.chooseVariant(v.id); });
  // After a refused "Add", bring the first problem into view and give it focus.
  useEffect(() => { if (!attempt) return; const at = sel.groups.findIndex((g) => g.problem); if (at >= 0) setStep(at); requestAnimationFrame(() => { const el = form.current?.querySelector<HTMLElement>('.problem'); el?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); el?.focus({ preventScroll: true }); }); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const chosen = sel.groups.flatMap((g) => g.group.options.filter((o) => g.selected.includes(o.id)).map((o) => o.name));
  const dog = draws ? built(chosen) : null; const missing = attempt > 0 && item.variants.length > 0 && !sel.variantId && !!sel.problem; const total = sel.unitEstimate !== null ? sel.unitEstimate * sel.quantity : null;
  const submit = () => { const line = sel.selection.confirm(); if (!line) { setAttempt((n) => n + 1); return; } cart.add(line); if (inline) sel.selection.setQuantity(1); onDone(); };
  const sizes = item.variants.length > 0 && (
    <fieldset className="sizes" aria-invalid={missing || undefined} aria-describedby={missing ? `${uid}size` : undefined}>
      <legend className="sr-only">{draws || (path && isLong(path)) ? 'How many' : 'Size'}</legend>
      {item.variants.map((v) => (
        <label key={v.id} className="opt">
          <input type="radio" name={`${uid}v`} checked={sel.variantId === v.id} disabled={!v.available} onChange={() => sel.selection.chooseVariant(v.id)} />
          <span>{v.name}</span><span className="opt-more">{v.available ? price(v.price, currency) : 'sold out'}</span>
        </label>
      ))}
      {missing && <p id={`${uid}size`} className="problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
    </fieldset>
  );
  return (
    <form ref={form} className={`make ${draws ? 'make--build' : path ? `make--dish${isLong(path) ? '' : ' make--cup'}` : 'make--plain'}${inline ? ' make--inline' : ''}`} onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
      <div className="make-scroll">
        <div className="make-board">
          {draws && dog ? <Dog dog={dog} sizes={inline ? '(max-width: 699px) 130vw, 78vw' : '(max-width: 699px) 120vw, 1100px'} eager={!inline} />
            : path && <span className={`make-pic${isCutout(path) ? '' : ' make-pic--photo'}`}><Photo path={path} sizes="(max-width: 699px) 100vw, 640px" eager /></span>}
        </div>
        <div className="make-paper">
          <div className="make-head">{head}{draws && <p className="make-says"><span className="sr-only">On it now: </span>{chosen.join(', ')}.</p>}</div>
          {steps && <div className="steps-nav" role="group" aria-label="Choices">{sel.groups.map((g, i) => <button key={g.group.id} type="button" aria-pressed={i === step} onClick={() => setStep(i)}>{g.group.name}</button>)}</div>}
          <div className={`groups${steps ? ' groups--one' : ''}`}>
            {sel.groups.map((g, i) => (
              <fieldset key={g.group.id} hidden={steps && i !== step} className="group" data-long={g.group.options.length > 6 || undefined} aria-describedby={g.problem ? `${uid}${g.group.id}` : undefined} aria-invalid={g.problem ? true : undefined}>
                <legend><span className="group-name">{g.group.name}</span> <span className="group-rule">{g.rule}</span></legend>
                <div className="opts">
                  {g.group.options.map((o) => (
                    <label key={o.id} className="opt">
                      <input type={g.control} name={`${uid}g${g.group.id}`} checked={g.selected.includes(o.id)} disabled={!o.available || (g.control === 'checkbox' && g.group.max !== null && g.selected.length >= g.group.max && !g.selected.includes(o.id))} onChange={() => sel.selection.toggleOption(g.group.id, o.id)} />
                      <span>{o.name}</span>
                      {!o.available ? <span className="opt-more">sold out</span> : o.priceDelta ? <span className="opt-more">+{price(o.priceDelta, currency)}</span> : null}
                    </label>
                  ))}
                </div>
                {g.problem && <p id={`${uid}${g.group.id}`} className="problem" tabIndex={-1}>{g.problem}</p>}
              </fieldset>
            ))}
          </div>
          <div className="make-end">
            {item.allowInstructions && !inline && (
              <div className="field">
                <label htmlFor={`${uid}note`}>Anything else <span className="field-opt">(optional)</span></label>
                <textarea id={`${uid}note`} maxLength={200} rows={2} value={sel.instructions} onChange={(e) => sel.selection.setInstructions(e.target.value)} />
              </div>
            )}
            <div className="facts">
              {item.dietaryTags.length > 0 && <p>{item.dietaryTags.map((t) => t.label).join(', ')}</p>}
              {item.allergenInfo === 'provided'
                ? (item.allergens.length > 0
                  ? <p><strong>Allergens:</strong> {item.allergens.map((a) => `${a.label}${a.level === 'may_contain' ? ' (may contain)' : ''}`).join(', ')}</p>
                  : <p>No listed allergens.</p>)
                : <p>Allergen information not provided. Ask us before you order.</p>}
            </div>
          </div>
        </div>
      </div>
      {attempt > 0 && sel.problem && !missing && !sel.groups.some((g) => g.problem) && <p className="problem make-problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
      <div className="make-foot">
        {sizes}
        <Stepper value={sel.quantity} max={item.maxQuantity} onChange={(n) => sel.selection.setQuantity(n)} label="Quantity" />
        <button type="submit" className="btn btn--big make-add"><span>Add to order</span>{total !== null && <span>{money(total, currency)}</span>}</button>
      </div>
    </form>
  );
}

export function Stepper({ value, max, onChange, onRemove, label, of }: { value: number; max?: number; onChange(n: number): void; onRemove?(): void; label: string; of?: string }) {
  const remove = value === 1 && !!onRemove; const suffix = of ? ` ${of}` : '';
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label={remove ? `Remove${suffix}` : `One fewer${suffix}`} disabled={value <= 1 && !onRemove} onClick={() => (remove ? onRemove!() : onChange(value - 1))}>
        <svg viewBox="0 0 20 20" aria-hidden="true">{remove ? <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" /> : <path d="M4 10h12" />}</svg>
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={`One more${suffix}`} disabled={max !== undefined && value >= max} onClick={() => onChange(value + 1)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12" /></svg>
      </button>
    </div>
  );
}
