'use client';

import { useEffect, useState } from 'react';
import { site } from '@/config/site';

const START = Date.parse(site.dates.start), END = Date.parse(site.dates.end);

// null until mounted: the page is prerendered, so the server's clock would be stale
function useNow() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    let t;
    const tick = () => {
      setNow(Date.now());
      t = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    tick();
    return () => clearTimeout(t);
  }, []);
  return now;
}

function phase(now) {
  if (now === null || now < START) return 'before';
  return now < END ? 'live' : 'after';
}

// small burst on the cover page
export function CoverCountdown() {
  const now = useNow();
  const p = phase(now);
  if (p === 'after') return null;
  const days = now === null ? '--' : Math.floor((START - now) / 864e5); // same rounding as the big clock
  const text = days === 0 ? 'FINAL HOURS!' : `${days} ${days === 1 ? 'DAY' : 'DAYS'} TO GO`;
  return (
    <a className="cl cd-chip" href="#countdown">
      <b>{p === 'live' ? 'ON NOW!' : text}</b>
      <span>{site.dates.label}</span>
    </a>
  );
}

// an all-day calendar entry the visitor can save
function saveDate() {
  const { icsStart, icsEnd, label } = site.dates;
  const esc = (s) => s.replace(/([,;\\])/g, '\\$1');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RUSH//Vol 12//EN', 'BEGIN:VEVENT',
    'UID:rush-vol-12@iimranchi.ac.in', `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;VALUE=DATE:${icsStart}`, `DTEND;VALUE=DATE:${icsEnd}`,
    `SUMMARY:${esc(`RUSH ${site.volume}: ${site.theme}`)}`, `LOCATION:${esc('IIM Ranchi, Jharkhand')}`,
    `DESCRIPTION:${esc(`${label}. ${site.contact.email}`)}`, 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'rush-vol-12.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default function Countdown() {
  const now = useNow();
  const p = phase(now);
  const left = now === null ? null : Math.max(0, Math.ceil((START - now) / 1000));
  const units = [
    ['Days', left === null ? null : Math.floor(left / 86400)],
    ['Hours', left === null ? null : Math.floor(left / 3600) % 24],
    ['Minutes', left === null ? null : Math.floor(left / 60) % 60],
    ['Seconds', left === null ? null : left % 60],
  ];
  const title = { before: 'THE CLOCK IS TICKING', live: 'RUSH IS ON!', after: "THAT'S A WRAP!" }[p];

  return (
    <section id="countdown" className="cd">
      <div className="cd-rays" aria-hidden="true" />
      <div className="wrap">
        <span className="caption slam">{{ before: 'Meanwhile, time is running out...', live: 'This is not a drill...', after: 'The end... for now' }[p]}</span>
        <h2 className="h2 ink print cd-h">{title}</h2>
        {p === 'before' && (
          <div className="cd-row" role="timer" aria-label={`Countdown to RUSH, ${site.dates.label}`}>
            {units.map(([name, n], i) => {
              const text = n === null ? '--' : String(n).padStart(2, '0');
              return (
                <div className={`cd-u u${i} slam`} key={name}>
                  <div className="cd-n"><b key={text}>{text}</b></div>
                  <span>{n === 1 ? name.slice(0, -1) : name}</span>
                </div>
              );
            })}
          </div>
        )}
        <div className="cd-foot slam">
          <strong>{site.dates.label}</strong>
          {p === 'before' && <button type="button" className="btn" onClick={saveDate}>Save the date</button>}
          {p !== 'after' && <a className="btn" href={site.links.register} style={{ background: '#fff' }}>Register Now</a>}
        </div>
      </div>
    </section>
  );
}
