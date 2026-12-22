import { useContent } from '../lib/content';
import type { ImageValue } from '@profitstudio/restaurant-engine';
import { Link } from '../lib/router';
import { Photo } from './Food';
import { Stop } from './Line';

export function Story() {
  const c = useContent(); const pic = c.image('story.image'); const parts = c.list('story.parts');
  return (
    <div className="story">
      <header className="story-top"><h1 className="h-huge">{c.text('story.title')}</h1><p className="lead">{c.text('story.intro')}</p></header>
      <div className="story-steel"><Stop at="steel-a" />{pic && <Photo path={pic.path} alt={pic.alt} w={pic.w} sizes="100vw" eager />}<Stop at="steel-b" turn={6} /></div>
      <ol className="story-parts">{parts.map((p, i) => { const img = p.image as ImageValue | null | undefined; return <li key={i}><Stop at="part" turn={9} />{img && <div className="part-pic"><Photo path={img.path} alt={img.alt} w={img.w} sizes="(max-width: 699px) 80vw, 44vw" /></div>}<h2 className="h-mid">{String(p.title ?? '')}</h2><p>{String(p.text ?? '')}</p><Stop at="part-b" turn={9} /></li>; })}</ol>
      <div className="story-end"><Link to="/menu" className="btn btn--big">See the menu</Link><Stop at="story-end" turn={13} /></div>
    </div>
  );
}
