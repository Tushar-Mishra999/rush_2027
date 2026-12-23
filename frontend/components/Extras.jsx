'use client';

import { useEffect } from 'react';

/*
 * Small touches across the page, layered on top of what is already there:
 * reading progress and current section in the nav, numbers that count up, bars that fill,
 * ink sparks on button clicks, tapes that react to scrolling, and entrances on screens
 * where ScrollMotion is off. Nothing is hidden up front, so the page is complete without it.
 */
const INKS = ['#F5D11B', '#D11C4A', '#1ED760', '#4DB7FE'];
const OUT = 'cubic-bezier(.16,1,.3,1)';

export default function Extras() {
  useEffect(() => {
    const root = document.documentElement;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bar = document.querySelector('.nav-bar');
    const links = Array.from(document.querySelectorAll('nav.top .links a'));
    const targets = links.map((a) => document.querySelector(a.getAttribute('href')));
    const tapes = Array.from(document.querySelectorAll('.tk-run'));
    const offs = [];
    let raf = 0, lastY = scrollY, speed = 0;

    function tick() {
      raf = 0;
      const y = scrollY;
      bar.style.transform = `scaleX(${y / Math.max(1, root.scrollHeight - innerHeight)})`;
      let on = -1;
      targets.forEach((t, i) => {
        if (!t) return;
        const r = t.getBoundingClientRect();
        if (r.top < innerHeight * 0.45 && r.bottom > innerHeight * 0.3) on = i;
      });
      links.forEach((a, i) => {
        if (i === on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      if (!calm) {
        speed += (Math.min(7, Math.abs(y - lastY) / 12) - speed) * 0.12;
        lastY = y;
        tapes.forEach((t) => t.getAnimations().forEach((a) => { a.playbackRate = 1 + speed; }));
        if (speed > 0.05) raf = requestAnimationFrame(tick);
      }
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    offs.push(() => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf); });
    tick();

    // links still set to '#' in config/site.js: say so, instead of throwing the visitor to the top
    const soon = document.querySelector('.soon');
    let hide = 0;
    const onSoon = (e) => {
      const a = e.target.closest('a');
      if (!a || a.getAttribute('href') !== '#') return;
      e.preventDefault();
      soon.textContent = a.dataset.soon || 'Registrations opening soon!';
      soon.classList.add('show');
      clearTimeout(hide);
      hide = setTimeout(() => soon.classList.remove('show'), 2600);
    };
    document.addEventListener('click', onSoon);
    offs.push(() => { document.removeEventListener('click', onSoon); clearTimeout(hide); });

    if (!calm) {
      // numbers count up, bars fill, the first time they are seen
      const count = (el) => {
        const full = el.textContent, m = full.match(/^(\d+)(.*)$/);
        if (!m) return;
        const end = +m[1], t0 = performance.now();
        const step = (now) => {
          const p = Math.min(1, Math.max(0, now - t0) / 1100);
          el.textContent = p < 1 ? Math.round(end * (1 - (1 - p) ** 3)) + m[2] : full;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      const once = new IntersectionObserver((list) => {
        for (const e of list) {
          if (!e.isIntersecting) continue;
          once.unobserve(e.target);
          if (e.target.matches('.bar')) e.target.firstElementChild.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 1100, delay: 150, easing: OUT, fill: 'backwards' });
          else count(e.target);
        }
      }, { threshold: 0.6 });
      document.querySelectorAll('.mini b, .stat b, .bar').forEach((el) => once.observe(el));
      offs.push(() => once.disconnect());

      // entrances for phones and tall screens
      const enter = new IntersectionObserver((list) => {
        let n = 0;
        for (const e of list) {
          if (!e.isIntersecting) continue;
          enter.unobserve(e.target);
          if (root.classList.contains('motion') || e.boundingClientRect.top < innerHeight * 0.4) continue;
          const wipe = e.target.matches('.print');
          e.target.animate(
            wipe
              ? [{ clipPath: 'inset(-10% 100% -10% 0)' }, { clipPath: 'inset(-10% -5% -10% 0)' }]
              : [{ translate: '0 46px', rotate: '-2.5deg', scale: '.94', opacity: 0 }, { translate: '0 0', rotate: '0deg', scale: '1', opacity: 1 }],
            { duration: wipe ? 700 : 600, delay: n++ * 60, easing: OUT, fill: 'backwards' },
          );
        }
      });
      document.querySelectorAll('.slam, .print, .ec, .pn').forEach((el) => enter.observe(el));
      offs.push(() => enter.disconnect());

      // ink sparks
      const onClick = (e) => {
        if (!e.target.closest('.btn, .tab, .reg, .hs-list button, .cm button') || !e.detail) return;
        for (let i = 0; i < 12; i++) {
          const s = document.createElement('i');
          s.className = 'spark';
          s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;background:${INKS[i % 4]}`;
          document.body.append(s);
          const a = (i / 12) * Math.PI * 2 + Math.random() * 0.4, d = 50 + Math.random() * 60;
          s.animate([
            { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
            { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) rotate(${a * 90}deg) scale(.3)`, opacity: 0 },
          ], { duration: 520, easing: OUT }).onfinish = () => s.remove();
        }
      };
      document.addEventListener('click', onClick);
      offs.push(() => document.removeEventListener('click', onClick));
    }
    return () => offs.forEach((f) => f());
  }, []);

  return <div className="soon" role="status" />;
}
