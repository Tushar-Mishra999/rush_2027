'use client';

import { useEffect, useRef, useState } from 'react';

const TOTAL = 7600;
const EXIT = 900;

export default function IntroScreen() {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [done, setDone] = useState(false);
  const stopped = useRef(false);

  useEffect(() => {
    const start = performance.now();
    document.body.classList.add('rush-intro-open');
    let frame;
    const tick = (now) => {
      if (stopped.current) return;
      const next = Math.min(100, Math.round(((now - start) / TOTAL) * 100));
      setProgress(next);
      if (next >= 100) {
        stopped.current = true;
        setLeaving(true);
        window.setTimeout(() => {
          setDone(true);
          document.body.classList.remove('rush-intro-open');
        }, EXIT);
      } else {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.body.classList.remove('rush-intro-open');
    };
  }, []);

  const skip = () => {
    if (leaving || done) return;
    stopped.current = true;
    setLeaving(true);
    window.setTimeout(() => {
      setDone(true);
      document.body.classList.remove('rush-intro-open');
    }, EXIT);
  };

  if (done) return null;

  return (
    <section className={`rush-intro kinetic${leaving ? ' is-leaving' : ''}`} aria-label="RUSH 2027 opening sequence">
      <div className="ki-noise" />
      <div className="ki-rays" />
      <div className="ki-scan" />
      <div className="ki-topline"><span>IIM RANCHI PRESENTS</span><span>VOL. 12 / 2027</span></div>

      <div className="ki-flash ki-flash-a" />
      <div className="ki-flash ki-flash-b" />
      <div className="ki-photo ki-photo-one"><img src="/assets/photos/rock-singer.webp" alt="" /></div>
      <div className="ki-photo ki-photo-two"><img src="/assets/photos/futsal.webp" alt="" /></div>
      <div className="ki-photo ki-photo-three"><img src="/assets/photos/dj.webp" alt="" /></div>
      <div className="ki-photo ki-photo-four"><img src="/assets/photos/volleyball-men.webp" alt="" /></div>

      <img className="ki-sticker ki-wow" src="/assets/wow.webp" alt="" />
      <img className="ki-sticker ki-boom" src="/assets/boom.webp" alt="" />
      <img className="ki-sticker ki-hype" src="/assets/hype.webp" alt="" />
      <img className="ki-arrow" src="/assets/whoosh.webp" alt="" />

      <div className="ki-center">
        <div className="ki-kicker"><i /> THE COUNTDOWN TO CHAOS <i /></div>
        <div className="ki-logo-wrap"><img src="/assets/logo.webp" alt="RUSH" className="ki-logo" /></div>
        <div className="ki-title"><span>COMIC</span><b>VERSE</b></div>
        <div className="ki-subtitle">THREE DAYS. FIFTEEN EVENTS. ONE UNIVERSE.</div>
        <div className="ki-loader">
          <div className="ki-loader-meta"><span>LOADING THE VERSE</span><strong>{String(progress).padStart(2, '0')}%</strong></div>
          <div className="ki-track"><div className="ki-fill" style={{ width: `${progress}%` }} /><span className="ki-track-glint" /></div>
          <div className="ki-loader-foot"><span>ASSEMBLING THE HYPE</span><span>PLEASE STAND BY <b>✦</b></span></div>
        </div>
      </div>

      <div className="ki-bottom"><span>YOUR WORLD IS ABOUT TO GET LOUDER</span><button type="button" onClick={skip}>SKIP <b>↗</b></button></div>
      <div className="ki-corner ki-corner-left">RUSH<br />012</div>
      <div className="ki-corner ki-corner-right">NEXT<br />PAGE →</div>
    </section>
  );
}
