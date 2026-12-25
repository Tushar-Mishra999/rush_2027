import { CoverCountdown } from '@/components/Countdown';
import Intro from '@/components/Intro';
import { site } from '@/config/site';
import { asset } from '@/lib/assets';

const coverStickers = [
  { src: 'wow', x: '-370px', y: '-27vh', r: '-12deg', w: 190 },
  { src: 'hype', x: '350px', y: '-27vh', r: '10deg', w: 180 },
  { src: 'ball', x: '-530px', y: '-130px', r: '-10deg', w: 150 },
  { src: 'masks', x: '520px', y: '-30px', r: '-8deg', w: 170 },
];

export default function Hero() {
  return (
    <header id="top" className="hero-track">
      <div className="stage">
        {/* cover page (behind the opening) */}
        <div className="cover">
          <div className="page">
            <div className="page-bg burst" />
            {coverStickers.map((s) => (
              <img
                key={s.src}
                className="stk"
                src={asset(`${s.src}.webp`)}
                loading="lazy"
                alt=""
                aria-hidden="true"
                style={{ '--x': s.x, '--y0': s.y, '--r': s.r, width: s.w }}
              />
            ))}
            <div className="cl pub">
              <div className="p1">IIM RANCHI<small>COMICS</small></div>
              <div className="p2">No.12</div>
            </div>
            <div className="cl starb"><b>3 DAYS<br />15 EVENTS<br />ONE VERSE</b></div>
            <div className="cl banner">15 EVENTS INSIDE!</div>
            <div className="cl shout bubble">PROSHOW REVEAL SOON!</div>
            <div className="cl barcode"><i />RUSH-012 · {site.dates.label.toUpperCase()}</div>
            <CoverCountdown />
            <div className="hero-col">
              <img className="hero-logo" src={asset('logo.webp')} fetchPriority="high" alt="RUSH" />
              <div className="badge">
                <span style={{ color: 'var(--r)' }}>COMIC</span>
                <span style={{ color: 'var(--b)', marginLeft: 12 }}>VERSE</span>
              </div>
              <div className="hero-rise" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                <p className="tag">{site.tagline}</p>
                <div className="ctas">
                  <a className="btn" href={site.links.ambassador} data-soon="Campus Ambassador details coming soon!" style={{ background: 'var(--g)' }}>Campus Ambassador</a>
                  <a className="btn main" href={site.links.register}>Register Now</a>
                  <a className="btn" href="#events" style={{ background: '#fff' }}>Explore Events</a>
                </div>
              </div>
            </div>
            <div className="clouds" aria-hidden="true" />
          </div>
        </div>

        {/* the opening: a flight through the comic, ending in a portal onto the cover page */}
        <Intro />
      </div>
    </header>
  );
}
