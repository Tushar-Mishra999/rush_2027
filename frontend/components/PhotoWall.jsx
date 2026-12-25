'use client';

import { wallPanels } from '@/config/site';
import { asset, photoSet } from '@/lib/assets';

const track = (e) => {
  const p = e.currentTarget, r = p.getBoundingClientRect();
  p.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
  p.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
};

function Panel({ panel }) {
  const [left, top, width, height] = panel.box;
  const clip = `polygon(${panel.quad.split(' ').map((p) => p.split(',').map((n) => `${n}%`).join(' ')).join(',')})`;
  const pic = panel.photo && photoSet(panel.photo, `(max-width:900px) ${panel.photo === 'dj' ? 72 : 45}vw, ${Math.round(width * 1.1)}vw`);
  return (
    <div
      className={panel.sticker ? 'pn pop' : 'pn photo'}
      style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, clipPath: clip, background: panel.bg }}
      onPointerMove={panel.sticker ? undefined : track}
    >
      {panel.sticker ? (
        <>
          <div className="rays" />
          <img className="st" src={asset(`${panel.sticker}.webp`)} loading="lazy" alt="" />
        </>
      ) : (
        <>
          <img className="ph bw" {...pic} alt={panel.alt} loading="lazy" />
          <img className="ph col" {...pic} alt="" loading="lazy" />
        </>
      )}
      <svg className="ol" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polygon points={panel.quad} />
      </svg>
    </div>
  );
}

// A page of past-fest photos. ScrollMotion flies the panels into place; colour spreads from the cursor.
export default function PhotoWall() {
  return (
    <section id="flashback" className="fw">
      <div className="wrap fw-head">
        <div>
          <span className="caption slam">Meanwhile, at a past RUSH...</span>
          <h2 className="h2 ink print" style={{ fontSize: 72, color: 'var(--g)', marginTop: 14 }}>FLASHBACK</h2>
        </div>
        <p className="fw-hint slam">Hover a panel to bring it back in colour.</p>
      </div>
      <div className="fw-wall">
        {wallPanels.map((p) => <Panel key={p.quad + p.box} panel={p} />)}
      </div>
    </section>
  );
}
