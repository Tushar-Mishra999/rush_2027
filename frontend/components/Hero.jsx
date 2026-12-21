import { site, wallPanels } from '@/config/site';

const coverStickers = [
  { src: 'wow', x: '-370px', y: '-27vh', r: '-12deg', w: 190 },
  { src: 'hype', x: '350px', y: '-27vh', r: '10deg', w: 180 },
  { src: 'ball', x: '-530px', y: '-130px', r: '-10deg', w: 150 },
  { src: 'masks', x: '520px', y: '-30px', r: '-8deg', w: 170 },
];

function Panel({ panel }) {
  const [left, top, width, height] = panel.box;
  const clip = `polygon(${panel.quad.split(' ').map((p) => p.split(',').map((n) => `${n}%`).join(' ')).join(',')})`;
  const style = { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, clipPath: clip };
  const outline = (
    <svg className="ol" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={panel.quad} />
    </svg>
  );

  if (panel.sticker) {
    return (
      <div className="pn pop" style={{ ...style, background: panel.bg }}>
        <div className="rays" />
        <div className="ddd" />
        <img className="st" src={`/assets/${panel.sticker}.webp`} alt="" aria-hidden="true" />
        {outline}
      </div>
    );
  }
  const src = `/assets/photos/${panel.photo}.webp`;
  return (
    <div className="pn photo" style={style}>
      <img className="ph bw" src={src} alt={panel.alt} />
      <img className="ph col" src={src} alt="" />
      {outline}
    </div>
  );
}

export default function Hero() {
  return (
    <header id="top" className="hero-track">
      <div className="stage">
        {/* cover page (under the book's front cover) */}
        <div className="cover">
          <div className="page">
            <div className="page-bg burst" />
            {coverStickers.map((s) => (
              <img
                key={s.src}
                className="stk"
                src={`/assets/${s.src}.webp`}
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
            <div className="cl barcode"><i />RUSH-012 · DATES DROPPING SOON</div>
            <div className="hero-col">
              <img className="hero-logo" src="/assets/logo.webp" alt="RUSH" />
              <div className="badge">
                <span style={{ color: 'var(--r)' }}>COMIC</span>
                <span style={{ color: 'var(--b)', marginLeft: 12 }}>VERSE</span>
              </div>
              <div className="hero-rise" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                <p className="tag">{site.tagline}</p>
                <div className="ctas">
                  <a className="btn" href={site.links.ambassador} style={{ background: 'var(--g)' }}>Campus Ambassador</a>
                  <a className="btn main" href={site.links.register}>Register Now</a>
                  <a className="btn" href="#events" style={{ background: '#fff' }}>Explore Events</a>
                </div>
              </div>
            </div>
            <div className="clouds" aria-hidden="true" />
          </div>
        </div>

        {/* the book's front cover: a comic wall of photos */}
        <div className="book" id="book">
          <div className="front">
            <div className="wall">
              {wallPanels.map((p, i) => (
                <Panel key={i} panel={p} />
              ))}
            </div>
            <div className="cloth" aria-hidden="true" />
            <div className="light" aria-hidden="true" />
            <div className="vig" aria-hidden="true" />
            <div className="curl" aria-hidden="true" />
          </div>
        </div>
      </div>
    </header>
  );
}
