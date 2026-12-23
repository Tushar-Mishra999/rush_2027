'use client';

import { useEffect, useRef } from 'react';
import { introWalls } from '@/config/site';
import { createIntroGL } from '@/lib/introGL';
import { portalTracks, starPoints } from '@/lib/introPortal';
import { asset, photoSet } from '@/lib/assets';

/*
 * The opening. Four comic panels slam in spelling R-U-S-H, split apart onto a moving
 * tunnel of fest photos, and a starburst portal leads through to the cover page.
 *  - the timed part is plain CSS (globals.css, "OPENING"), so it starts before the JS loads
 *  - this component flies the tunnel, follows the cursor and handles skipping
 *  - phones and upright tablets draw the tunnel and portal on a canvas instead (lib/introGL.js)
 *  - on laptop screens ScrollMotion ties the jump to scroll; elsewhere it waits for a tap or swipe
 */
const LETTERS = ['R', 'U', 'S', 'H'];
const RINGS = 4;
const POPS = ['boom', 'wow', 'hype', 'whoosh', 'champions'];
const OPEN_AT = 1700; // ms: panels split and the tunnel shows
const DONE_AT = 3500; // ms: everything has landed
const JUMP = 1000; // ms: length of the jump where it isn't tied to scroll
const stickers = ['wow', 'hype', 'ball', 'masks', 'boom', 'sparkle'];
const points = starPoints.map((p) => p.join(',')).join(' ');

function Wall({ ring, side, panels }) {
  return (
    <div className={`in-wall ${side}`} data-ring={ring} data-side={side}>
      {panels.map((p) => (
        <div
          key={p.quad}
          className={p.sticker ? 'in-pn pop' : 'in-pn'}
          style={{ '--tint': p.tint, clipPath: `polygon(${p.quad.split(' ').map((q) => q.split(',').map((n) => `${n}%`).join(' ')).join(',')})` }}
        >
          <div className="in-pic" style={{ left: `${p.box[0]}%`, top: `${p.box[1]}%`, width: `${p.box[2]}%`, height: `${p.box[3]}%` }}>
            {p.sticker ? <img className="st" src={asset(`${p.sticker}.webp`)} loading="lazy" alt="" /> : <img className="ph" {...photoSet(p.photo, '600px')} loading="lazy" alt="" />}
          </div>
        </div>
      ))}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {panels.map((p) => <polygon key={p.quad} points={p.quad} />)}
      </svg>
    </div>
  );
}

export default function Intro() {
  const ref = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    const front = ref.current;
    const book = front.parentNode;
    const tunnel = front.querySelector('.in-tunnel');
    const walls = Array.from(tunnel.children, (el) => ({ el, ring: +el.dataset.ring, side: el.dataset.side }));
    const title = front.querySelector('.in-title');
    const orbit = front.querySelector('.in-orbit');
    const hero = document.querySelector('.hero-track');
    const scrolls = () => root.classList.contains('motion');
    const playing = () => scrolls() || root.classList.contains('intro');
    const clock = front.querySelector('.in-col').getAnimations()[0];
    const born = performance.now() - (Number(clock?.currentTime) || 0);
    let skipped = false, jumping = false, raf = 0, last = 0, z = 0, boost = 0, oldY = scrollY;
    let mx = 0, my = 0, px = 0, py = 0;
    let jumps = [];
    let place = {}, L = 0;
    let scene = null, jumpAt = 0, stoodIn = false;

    // where each wall sits around the camera
    function measure() {
      // ring 0 is always shown; phones hide the far rings (globals.css, "PHONES")
      const side = tunnel.querySelector('.left[data-ring="0"]'), floor = tunnel.querySelector('.floor[data-ring="0"]');
      const w = floor.offsetWidth / 2, h = side.offsetHeight / 2;
      L = side.offsetWidth - 2;
      place = {
        left: [-w, 0, 'rotateY(90deg)'],
        right: [w, 0, 'rotateY(-90deg)'],
        top: [0, -h, 'rotateX(-90deg)'],
        floor: [0, h, 'rotateX(90deg)'],
      };
    }
    // Every wall carries its own perspective instead of sharing one preserve-3d scene:
    // browsers drop pieces of touching planes when they depth-sort them near the camera.
    function fly() {
      const near = ((z % L) + L) % L;
      const ox = -px * 0.09 * innerWidth, oy = -py * 0.09 * innerHeight;
      for (const { el, ring, side } of walls) {
        const [x, y, turn] = place[side];
        el.style.transform = `translate(${ox}px,${oy}px) perspective(620px) translate3d(${x - ox}px,${y - oy}px,${near - L * (ring + 0.5)}px) ${turn}`;
      }
    }

    const age = () => (skipped ? DONE_AT + performance.now() - born : performance.now() - born);

    // land every timed entrance at once
    function land() {
      front.getAnimations({ subtree: true }).forEach((a) => {
        if (a instanceof CSSAnimation && a.effect.getComputedTiming().endTime !== Infinity) a.finish();
      });
    }
    function skip() {
      if (skipped) return;
      skipped = true;
      land();
    }

    function landed() {
      root.classList.remove('intro');
      jumps.forEach((j) => j.cancel());
      dropScene();
    }
    function dropScene() {
      root.classList.remove('intro-gl');
      scene?.destroy();
      scene = null;
    }

    // one canvas frame: same timings as the CSS version
    function paint(now, t) {
      const pop = Math.min(1, Math.max(0, (t - 1800) / 600));
      const back = pop < 1 ? 1 + 2.4 * (pop - 1) ** 3 + 1.4 * (pop - 1) ** 2 : 1; // eases in with a small overshoot
      const boil = pop < 1 || jumping ? 0 : Math.floor(now / 400) % 3;
      const p = jumping ? Math.min(1, Math.max(0, (now - jumpAt) / JUMP - 0.08) / 0.92) : 0;
      scene.draw({
        z,
        open: t >= OPEN_AT,
        star: pop > 0 ? (0.3 + 0.7 * back) * [1, 1.015, 0.99][boil] : 0,
        turn: pop < 1 ? -0.42 * (1 - back) : [0, 0.024, -0.021][boil],
        lines: t < OPEN_AT ? 0.5 : 0.17 + 0.33 * Math.max(0, 1 - (t - OPEN_AT) / 2000),
        jitter: [0, 1.4, 3.1, 0.7][Math.floor(now / 125) % 4],
        hole: p ** 2.2,
      });
      // from here the canvas carries the whole backdrop, and the page behind can get ready
      root.classList.add('intro-gl');
      if (jumping && p >= 1) landed();
    }

    // screens without scroll motion: the intro is an overlay that stays until the visitor opens it
    function jump() {
      if (jumping || scrolls() || !playing()) return;
      jumping = true;
      skip();
      boost = 2600;
      jumpAt = performance.now();
      // the canvas opens the portal itself, so only the letters and stickers are animated here
      const tracks = portalTracks(front, scene ? 2 : 3.4).filter(([el]) => !scene || (el !== front && !el.matches('.in-star')));
      jumps = tracks.map(([el, kf, a, b]) => el.animate(kf, { delay: a * JUMP, duration: (b - a) * JUMP, fill: 'both' }));
      if (!scene) jumps[0].finished.then(landed, () => {});
    }

    function frame(now) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const t = age();
      // cruise speed, plus a warp when the panels split, plus whatever the scroll adds
      const warp = t < OPEN_AT ? 1 : Math.max(0, 1 - (t - OPEN_AT) / 1900);
      const moved = scrollY - oldY;
      oldY = scrollY;
      boost = boost * Math.exp(-3 * dt) + moved * 5;
      boost = Math.max(-5000, Math.min(5000, boost));
      z += (130 + warp * warp * 4200 + boost) * dt;
      px += (mx - px) * Math.min(1, dt * 5);
      py += (my - py) * Math.min(1, dt * 5);
      if (scene && !scrolls()) {
        paint(now, t);
        stoodIn = true;
      } else {
        if (stoodIn) { // the regular tunnel was hidden until now (tablet turned sideways): measure it, don't replay its entrance
          stoodIn = false;
          measure();
          if (t > OPEN_AT) land();
        }
        fly();
      }
      title.style.transform = `perspective(1100px) rotateY(${px * 13}deg) rotateX(${-py * 11}deg)`;
      orbit.style.transform = `translate(${px * 34}px,${py * 26}px)`;
      wake();
    }
    // only runs while the opening is on screen
    function wake() {
      const seen = playing() && (!scrolls() || scrollY < (hero.offsetHeight - innerHeight) * 0.5);
      if (seen && !raf) raf = requestAnimationFrame(frame);
    }

    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      mx = (e.clientX / innerWidth) * 2 - 1;
      my = (e.clientY / innerHeight) * 2 - 1;
    };
    // clicking the tunnel throws a comic sound effect at the cursor
    let n = 0;
    const onDown = (e) => {
      if (!scrolls()) return jump();
      if (age() < DONE_AT) return skip();
      if (e.target.closest('button')) return;
      const img = new Image();
      img.src = asset(`${POPS[n++ % POPS.length]}.webp`);
      img.alt = '';
      img.className = 'in-pow';
      img.style.left = `${e.clientX}px`;
      img.style.top = `${e.clientY - front.getBoundingClientRect().top}px`;
      front.append(img);
      boost += 1500;
      const r = (n % 2 ? -1 : 1) * 10;
      img.animate([
        { transform: `translate(-50%,-50%) rotate(${r * 2}deg) scale(.4)`, opacity: 0, easing: 'cubic-bezier(.2,1.5,.4,1)' },
        { transform: `translate(-50%,-50%) rotate(${r}deg) scale(1)`, opacity: 1, offset: 0.3 },
        { transform: `translate(-50%,-50%) rotate(${r}deg) scale(1.05)`, opacity: 1, offset: 0.7 },
        { transform: `translate(-50%,-70%) rotate(${r}deg) scale(1.2)`, opacity: 0 },
      ], { duration: 850 }).onfinish = () => img.remove();
    };
    const onScroll = () => {
      if (scrollY > 4) scrolls() ? skip() : jump();
      wake();
    };
    const onResize = () => {
      measure();
      if (!jumping) scene?.resize();
      wake();
    };
    const onKey = () => (scrolls() ? skip() : jump());

    if (scrollY > 4 || location.hash) skip();
    // on a very slow connection the CSS safety net may already have put the opening away: leave it away
    const bailed = !scrolls() && getComputedStyle(book).visibility === 'hidden';
    if (!scrolls() && (skipped || bailed)) root.classList.remove('intro');
    root.classList.add('intro-ready'); // the script is running, so the safety net can stand down
    book.addEventListener('pointerdown', onDown);
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onResize);
    addEventListener('keydown', onKey);
    if (!scrolls() && playing()) {
      try {
        scene = createIntroGL(front, introWalls);
      } catch {
        scene = null;
      }
      if (!scene) root.classList.add('intro-dom'); // no canvas here: show the regular tunnel
      scene?.canvas.addEventListener('webglcontextlost', () => {
        if (!scene) return;
        dropScene();
        root.classList.add('intro-dom');
        if (jumping) landed();
      });
    }
    measure();
    wake();
    return () => {
      dropScene();
      root.classList.remove('intro-dom');
      root.classList.remove('intro-ready');
      book.removeEventListener('pointerdown', onDown);
      removeEventListener('pointermove', onMove);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onResize);
      removeEventListener('keydown', onKey);
      cancelAnimationFrame(raf);
      jumps.forEach((j) => j.cancel());
    };
  }, []);

  // land where the cover page has finished assembling
  const enter = () => {
    const hero = document.querySelector('.hero-track');
    if (document.documentElement.classList.contains('motion')) scrollTo({ top: (hero.offsetHeight - innerHeight) * 0.97, behavior: 'smooth' });
  };

  return (
    <div className="book" id="book">
      <div className="front" ref={ref}>
        <div className="in-shake">
          <div className="in-tunnel" aria-hidden="true">
            {/* furthest ring first, so nearer walls paint on top */}
            {Array.from({ length: RINGS }, (_, i) => RINGS - 1 - i).map((i) =>
              Object.entries(introWalls).map(([side, panels]) => <Wall key={side + i} ring={i} side={side} panels={panels} />),
            )}
          </div>
          <div className="in-glow" aria-hidden="true" />
          <div className="in-lines" aria-hidden="true" />

          <div className="in-star" aria-hidden="true">
            <svg viewBox="-1 -1 2 2" preserveAspectRatio="none">
              <defs>
                <pattern id="in-dots" width=".03" height=".05" patternUnits="userSpaceOnUse">
                  <ellipse cx=".015" cy=".025" rx=".005" ry=".0085" fill="#D11C4A" opacity=".3" />
                </pattern>
              </defs>
              <polygon className="a" points={points} />
              <polygon className="b" points={points} transform="scale(.87)" />
              <polygon points={points} transform="scale(.87)" fill="url(#in-dots)" />
            </svg>
          </div>

          <div className="in-cols" aria-hidden="true">
            {LETTERS.map((l, i) => <div key={l} className={`in-col c${i}`}><i /></div>)}
          </div>

          <div className="in-orbit" aria-hidden="true">
            {stickers.map((s, i) => (
              <div key={s} className={`in-stk in-fly s${i}`} style={{ '--i': i }}>
                <div><img src={asset(`${s}.webp`)} alt="" /></div>
              </div>
            ))}
          </div>

          <div className="in-title" role="img" aria-label="RUSH">
            {LETTERS.map((l, i) => (
              <span key={l} className="in-l" style={{ '--i': i }} aria-hidden="true">
                <span className={`in-slam l${i}`}><span className="in-bob">{l}</span></span>
              </span>
            ))}
          </div>

          <div className="in-cap in-fly"><span className="caption">IIM Ranchi presents</span></div>
          <div className="in-sub in-fly"><b>Enter the <em>Comic</em> <i>Verse</i></b></div>
          <div className="in-cue in-fly">
            <button type="button" className="btn" onClick={enter}>
              <span className="on-scroll">Scroll to jump in</span>
              <span className="on-tap">Tap to jump in</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v16M5 12l7 8 7-8" /></svg>
            </button>
          </div>
        </div>
        <div className="in-flash" aria-hidden="true" />
      </div>
    </div>
  );
}
