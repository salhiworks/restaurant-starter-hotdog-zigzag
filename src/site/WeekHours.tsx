// The week's opening hours, read from the restaurant's dashboard (Settings → Hours): never typed into
// the website, so the page and the ordering rules always agree.
import { Fragment } from 'react';
import { closureOn, isoWeekday, weekSchedule, type DayWindow } from '@profitstudio/restaurant-engine';
import { useHours } from '@profitstudio/restaurant-engine/react';
import { site } from '../content/site';
import { client, demo } from '../lib/engine';

const subscribe = demo ? (listener: () => void) => demo!.subscribe(listener) : undefined;
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
function clock(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  // A no-break space keeps the hour and its AM or PM on one line.
  return new Date(Date.UTC(2026, 0, 5, h, m)).toLocaleTimeString(site.locale, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).replace(/[ \u202f](?=[AaPp]\.?[Mm]\.?$)/, '\u00a0');
}
const range = (w: DayWindow) => (w.allDay ? 'Open 24 hours' : `${clock(w.opens)} – ${clock(w.closes)}`);
const date = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(site.locale, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

export function WeekHours() {
  const h = useHours(client, { subscribe });
  if (h.status !== 'ready') return null; // no hours rather than wrong ones
  const { hours } = h; const today = isoWeekday(hours.today); const closedToday = closureOn(hours, hours.today);
  return (
    <div className="week">
      <h2 id="hours" className="h-mid">Hours</h2>
      <table aria-labelledby="hours">
        <tbody>
          {weekSchedule(hours.opening).map((d) => {
            const shut = d.weekday === today && !!closedToday; const windows = shut ? [] : d.windows;
            return (
              <tr key={d.weekday} aria-current={d.weekday === today ? 'date' : undefined}>
                <th scope="row">{DAYS[d.weekday - 1]}</th>
                <td className="week-time">{windows.length ? windows.map((w, i) => <Fragment key={i}>{i > 0 && ', '}<span>{range(w)}</span></Fragment>) : shut ? 'Closed today' : 'Closed'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {hours.closures.length > 0 && <p>Closed {hours.closures.map((c) => (c.startsOn === c.endsOn ? date(c.startsOn) : `${date(c.startsOn)} – ${date(c.endsOn)}`)).join('; ')}.</p>}
    </div>
  );
}
