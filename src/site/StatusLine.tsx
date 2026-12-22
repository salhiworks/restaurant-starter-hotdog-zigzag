import type { OrderingStatus } from '@profitstudio/restaurant-engine';
import { timeIn } from '../lib/format';

/** Hours that end at midnight usually go on into the next day: the end of the day is no closing time. */
const midnight = (at: string, tz: string) => { const t = timeIn(at, tz); return ['1200', '000', '0000', '2400'].includes(t.replace(/\D/g, '')) && !/p/i.test(t); };

/** Whether orders are taken right now and how long they take. The engine decides every fact; this only phrases them. */
export function statusWords(s: OrderingStatus): { tone: 'open' | 'wait' | 'off'; head: string; detail: string } {
  const tz = s.timeZone;
  const pickup = s.methods.pickup.enabled ? `Pickup in about ${s.methods.pickup.prepMinutes}\u00a0min` : null;
  const delivery = s.methods.delivery.enabled ? `${pickup ? 'delivery' : 'Delivery'} in about ${s.methods.delivery.prepMinutes}\u00a0min` : null;
  if (s.mode === 'off') return { tone: 'off', head: 'No online orders', detail: 'Call us, or come to the counter.' };
  if (s.mode === 'paused') return { tone: 'wait', head: 'Orders paused', detail: `${s.pauseMessage || 'The flat-top is full.'}${s.pauseUntil ? ` Back around ${timeIn(s.pauseUntil, tz)}.` : ''}` };
  if (s.openNow) return { tone: 'open', head: 'Taking orders', detail: `${[pickup, delivery].filter(Boolean).join(', ')}${s.currentWindowEnds && !midnight(s.currentWindowEnds, tz) ? `, until ${timeIn(s.currentWindowEnds, tz)}` : ''}.` };
  return { tone: 'wait', head: 'Closed right now', detail: s.nextOpenAt ? `Opens ${timeIn(s.nextOpenAt, tz, true)}.${s.scheduling.daysAhead > 0 || s.scheduling.laterToday ? ' You can order ahead.' : ''}` : 'Closed for now.' };
}

export function StatusLine({ status }: { status: OrderingStatus }) {
  const w = statusWords(status);
  return <p className={`status ${w.tone}`} role="status"><strong>{w.head}.</strong> <span className="status-detail">{w.detail}</span></p>;
}
