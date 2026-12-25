'use client';

import { useEffect, useRef, useState } from 'react';
import { site, events, eventCategories, categoryColors } from '@/config/site';
import { asset, photoSet } from '@/lib/assets';

function countFor(cat) {
  return cat === 'All' ? events.length : events.filter((e) => e.category === cat).length;
}

function EventCard({ ev, animate, delay }) {
  return (
    <a
      className={animate ? 'ec pop-in' : 'ec'}
      href={site.links.register}
      style={{ '--tint': ev.tint, animationDelay: animate ? `${delay}s` : undefined }}
    >
      <div className="bub bubble">{ev.line}</div>
      <div className="ph">
        {ev.icon ? (
          <div className="ico"><img src={asset(`${ev.icon}.webp`)} loading="lazy" alt="" /></div>
        ) : (
          <>
            <img {...photoSet(ev.image, '(max-width:600px) 72vw, 300px')} loading="lazy" alt={`${ev.name} at a past RUSH`} />
            <div className="tint" />
          </>
        )}
        <span className="num">#{ev.number}</span>
        <span className="cat">{ev.category}</span>
      </div>
      <div className="body">
        <div className="nm">{ev.name}</div>
        <div className="chips">
          <span>Team size: {ev.teamSize}</span>
          <span>Prize: {ev.prize}</span>
        </div>
        <span className="reg">Register →</span>
      </div>
    </a>
  );
}

export default function Events() {
  const [filter, setFilter] = useState('All');
  const changed = useRef(false);
  const trackRef = useRef(null);

  // After a filter change, re-measure the sideways scroll and jump back to the start of the section.
  useEffect(() => {
    if (!changed.current) return;
    if (window.rushRebuild) window.rushRebuild();
    const top = trackRef.current.getBoundingClientRect().top + window.scrollY;
    if (window.scrollY > top + 10) window.scrollTo({ top, behavior: 'smooth' });
  }, [filter]);

  const pick = (cat) => {
    changed.current = true;
    setFilter(cat);
  };

  const shown = events.filter((e) => filter === 'All' || e.category === filter);

  return (
    <section id="events" className="ev-track" ref={trackRef} style={{ borderBlock: '4px solid var(--k)' }}>
      <div className="ev-stage burst">
        <div className="wrap" style={{ width: '100%', display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 18 }}>
          <div>
            <span className="caption" style={{ background: '#fff' }}>Chapter 3</span>
            <h2 className="h2 ink print" style={{ fontSize: 84, color: 'var(--y)', marginTop: 10 }}>PICK YOUR ARENA</h2>
          </div>
          <div className="cats" role="tablist" aria-label="Filter events">
            {eventCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filter === cat}
                className={filter === cat ? 'tab on' : 'tab'}
                style={{ '--bg': categoryColors[cat] }}
                onClick={() => pick(cat)}
              >
                {cat} · {countFor(cat)}
              </button>
            ))}
          </div>
        </div>
        <div className="strip" id="strip">
          {shown.map((ev, i) => (
            <EventCard key={`${filter}-${ev.number}`} ev={ev} animate={changed.current} delay={i * 0.05} />
          ))}
        </div>
        <div className="ev-bar" aria-hidden="true"><div /></div>
      </div>
    </section>
  );
}
