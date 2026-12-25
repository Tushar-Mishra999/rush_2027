'use client';

import { useRef, useState } from 'react';
import { heroes, eventCategories } from '@/config/site';
import { asset, photo, photoSet } from '@/lib/assets';

// "Choose your hero": pick an archetype, get matched to events.
export default function HeroSelect() {
  const [at, setAt] = useState(0);
  const list = useRef(null);
  const h = heroes[at];

  const onKey = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (at + step + heroes.length) % heroes.length;
    setAt(next);
    list.current.children[next].focus();
  };

  // reuse the events section's own filter, then travel there
  const go = () => {
    document.querySelectorAll('#events .tab')[eventCategories.indexOf(h.category)]?.click();
    setTimeout(() => document.getElementById('events').scrollIntoView({ behavior: 'smooth' }), 80);
  };

  return (
    <section id="heroes" className="hs" style={{ '--hc': h.color }}>
      <div className="wrap">
        <span className="caption slam">Every story needs one...</span>
        <h2 className="h2 ink print hs-h">CHOOSE YOUR HERO</h2>
        <div className="hs-grid slam">
          <div className="hs-stage" key={h.name}>
            <div className="hs-rays" />
            <img className="hs-photo" {...photoSet(h.photo, '(max-width:900px) 72vw, 520px')} loading="lazy" alt="" />
            <span className="hs-slash" />
            <img className="hs-fx" src={asset(`${h.sticker}.webp`)} loading="lazy" alt="" />
          </div>
          <div className="hs-info" key={`${h.name}-info`} aria-live="polite">
            <h3>{h.name}</h3>
            <p>{h.line}</p>
            {Object.entries(h.stats).map(([k, v], i) => (
              <div className="hs-stat" key={k}>
                <span>{k}</span>
                <div>{Array.from({ length: 10 }, (_, n) => <i key={n} className={n < v ? 'on' : ''} style={{ '--n': n + i * 2 }} />)}</div>
              </div>
            ))}
            <div className="hs-ev">
              {h.events.map((e) => <span key={e}>{e}</span>)}
            </div>
            <button type="button" className="btn" onClick={go}>See {h.category} events</button>
          </div>
        </div>
        <div className="hs-list" role="radiogroup" aria-label="Choose your hero" ref={list} onKeyDown={onKey}>
          {heroes.map((x, i) => (
            <button
              key={x.name}
              type="button"
              role="radio"
              aria-checked={i === at}
              tabIndex={i === at ? 0 : -1}
              className={i === at ? 'on' : ''}
              style={{ '--hc': x.color }}
              onClick={() => setAt(i)}
            >
              <img src={photo(x.photo, 480)} loading="lazy" alt="" />
              <span>{x.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
