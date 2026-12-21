'use client';

import { useEffect } from 'react';

/*
 * Scroll-driven motion for the whole page (laptop-sized screens only):
 *  - the opening comic wall flies apart and the cover page settles in behind it
 *  - the events strip slides sideways while the section is pinned
 *  - panels slam in, headings "print" in, stickers drift
 * Also handles the colour-spotlight on wall photos and the nav reveal.
 * Uses paused Web Animations whose currentTime follows a smoothed scroll value.
 */
export default function ScrollMotion() {
  useEffect(() => {
    const root = document.documentElement;
    const nav = document.getElementById('nav');
    const hero = document.querySelector('.hero-track');
    const rm = matchMedia('(prefers-reduced-motion: reduce)');
    let anims = [];
    let sy = scrollY;
    let running = false;
    let raf = 0;
    let rt = 0;

    const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
    const q = (s) => Array.from(document.querySelectorAll(s));
    // positions are read against a smoothed scroll value, so motion glides instead of snapping
    const top = (el) => el.getBoundingClientRect().top + (scrollY - sy);
    const pin = (el) => () => -top(el) / Math.max(1, el.offsetHeight - innerHeight);
    const cover = (el) => () => (innerHeight - top(el)) / (innerHeight + el.offsetHeight);
    const entryAt = (el, a) => (a * el.offsetHeight) / (innerHeight + el.offsetHeight);
    const add = (el, kf, prog, a, b) => {
      if (!el) return;
      const an = el.animate(kf, { duration: 1000, fill: 'both' });
      an.pause();
      anims.push({ an, prog, a, b, el });
    };
    const EO = 'cubic-bezier(.22,.9,.3,1)';

    function update() {
      for (const x of anims) {
        const a = typeof x.a === 'object' ? entryAt(x.el, x.a.entry) : x.a;
        x.an.currentTime = clamp((x.prog() - a) / (x.b - a)) * 999;
      }
      const past = root.classList.contains('motion') ? sy > hero.offsetHeight - innerHeight * 1.02 : sy > innerHeight * 0.9;
      nav.classList.toggle('show', past);
    }

    function build() {
      anims.forEach((x) => x.an.cancel());
      anims = [];
      const evTrack = document.querySelector('.ev-track');
      const strip = document.querySelector('.strip');
      const on = !rm.matches && innerHeight <= 1300 && innerWidth > 900 && !!Element.prototype.animate;
      root.classList.toggle('motion', on);
      if (!on) {
        evTrack.style.height = '';
        strip.style.marginLeft = '';
        update();
        return;
      }
      const H = pin(hero);
      const E = pin(evTrack);

      // camera pushes through the comic wall: panels part outward and past you, the cover settles in behind
      const wall = document.querySelector('.wall');
      const cw = wall.clientWidth / 2, ch = wall.clientHeight / 2, maxd = Math.hypot(cw, ch);
      q('.pn').forEach((el, i) => {
        const dx = el.offsetLeft + el.offsetWidth / 2 - cw;
        const dy = el.offsetTop + el.offsetHeight / 2 - ch;
        const d = Math.hypot(dx, dy) / maxd;
        const k = 1.25 + d * 0.6, rot = (i % 2 ? 1 : -1) * (3 + ((i * 7) % 9)), st = 0.006 + (1 - d) * 0.03;
        add(el, [
          { transform: 'none', opacity: 1, easing: 'cubic-bezier(.5,0,.3,1)' },
          { opacity: 1, offset: 0.72 },
          { transform: `translate(${dx * k}px,${dy * k}px) rotate(${rot}deg) scale(1.65)`, opacity: 0 },
        ], H, st, st + 0.24);
      });
      add(document.querySelector('.front'), [{ backgroundColor: 'rgba(245,240,230,1)' }, { backgroundColor: 'rgba(245,240,230,0)' }], H, 0.01, 0.12);
      q('.cloth,.light,.vig,.curl').forEach((el) => add(el, [{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], H, 0, 0.06));
      add(document.querySelector('.page'), [{ transform: 'scale(.84)', easing: EO }, { transform: 'none' }], H, 0.02, 0.3);
      add(document.querySelector('.page-bg'), [
        { transform: 'scale(1.25)', easing: EO },
        { transform: 'scale(1)', offset: 0.35, easing: 'linear' },
        { transform: 'scale(1.1) rotate(1.5deg)' },
      ], H, 0.02, 1);
      add(document.querySelector('.hero-logo'), [{ transform: 'translateY(14vh) scale(1.3)', easing: EO }, { transform: 'none' }], H, 0.22, 0.54);
      q('.stk').forEach((el, i) => {
        const end = getComputedStyle(el).transform;
        add(el, [
          { transform: 'translate(-50%,calc(-50% + 3vh)) scale(.12)', opacity: 0, easing: EO },
          { opacity: 1, offset: 0.3 },
          { transform: end, opacity: 1 },
        ], H, 0.3 + i * 0.04, 0.54 + i * 0.04);
      });
      add(document.querySelector('.hero-rise'), [{ transform: 'translateY(60px)', opacity: 0, easing: EO }, { transform: 'none', opacity: 1 }], H, 0.46, 0.7);
      q('.cl').forEach((el, i) => {
        const end = getComputedStyle(el).transform;
        add(el, [
          { transform: 'scale(1.9) rotate(-12deg)', opacity: 0, easing: EO },
          { opacity: 1, offset: 0.4 },
          { transform: end === 'none' ? 'none' : end, opacity: 1 },
        ], H, 0.52 + i * 0.05, 0.7 + i * 0.05);
      });

      // events strip slides sideways, only as far as the visible cards need
      const vw = root.clientWidth;
      strip.style.marginLeft = '0';
      const dist = Math.max(0, strip.scrollWidth - vw);
      evTrack.style.height = `${innerHeight + dist + (dist ? 300 : 0)}px`;
      document.querySelector('.ev-bar').style.visibility = dist ? 'visible' : 'hidden';
      if (dist) {
        add(strip, [{ transform: 'none' }, { transform: `translateX(${-dist}px)` }], E, 0.04, 0.96);
        add(document.querySelector('.ev-bar>div'), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], E, 0.04, 0.96);
      } else {
        strip.style.marginLeft = `${Math.max(0, (vw - strip.scrollWidth) / 2)}px`;
      }

      // panels land, headings print in, stickers drift
      q('.slam').forEach((el) => {
        const i = Array.prototype.indexOf.call(el.parentNode.children, el) % 6;
        let base = getComputedStyle(el).transform;
        base = base === 'none' ? 'none' : base;
        add(el, [
          { transform: 'translateY(70px) rotate(-4deg) scale(.9)', opacity: 0, easing: EO },
          { opacity: 1, offset: 0.5 },
          { transform: base, opacity: 1 },
        ], cover(el), { entry: i * 0.05 }, 0.24 + i * 0.035);
      });
      q('.ink.print').forEach((el) => {
        add(el, [
          { clipPath: 'inset(0 100% 0 0)', textShadow: '-12px 0 #D11C4A,12px 3px #4DB7FE', easing: EO },
          { clipPath: 'inset(0 0% 0 0)', textShadow: '-6px 0 #D11C4A,7px 2px #4DB7FE', offset: 0.55 },
          { clipPath: 'inset(0 0% 0 0)', textShadow: '4px 4px 0 #111' },
        ], cover(el), { entry: 0.2 }, 0.36);
      });
      q('.px').forEach((el) => add(el, [{ translate: '0 110px' }, { translate: '0 -110px' }], cover(el), 0, 1));
      q('.stamp').forEach((el) => add(el, [{ scale: '2.6', opacity: 0, easing: EO }, { scale: '1', opacity: 1 }], cover(el), { entry: 0.3 }, 0.42));
      sy = scrollY;
      update();
    }

    function loop() {
      const d = scrollY - sy;
      sy += Math.abs(d) < 0.5 ? d : d * 0.14;
      update();
      if (Math.abs(scrollY - sy) > 0.3) raf = requestAnimationFrame(loop);
      else running = false;
    }
    const onScroll = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    const onResize = () => {
      clearTimeout(rt);
      rt = setTimeout(build, 150);
    };

    // wall photos: colour spreads from where the cursor enters
    const panels = q('.pn.photo');
    const onPointer = (e) => {
      const p = e.currentTarget, r = p.getBoundingClientRect();
      p.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      p.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    };
    panels.forEach((p) => p.addEventListener('pointermove', onPointer));

    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onResize);
    rm.addEventListener?.('change', build);
    window.rushRebuild = build;
    // Build right away (layout doesn't depend on images), then re-measure once everything has loaded.
    build();
    if (document.readyState !== 'complete') addEventListener('load', build);

    return () => {
      panels.forEach((p) => p.removeEventListener('pointermove', onPointer));
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onResize);
      removeEventListener('load', build);
      rm.removeEventListener?.('change', build);
      cancelAnimationFrame(raf);
      clearTimeout(rt);
      anims.forEach((x) => x.an.cancel());
      anims = [];
      root.classList.remove('motion');
      if (window.rushRebuild === build) delete window.rushRebuild;
    };
  }, []);

  return null;
}
