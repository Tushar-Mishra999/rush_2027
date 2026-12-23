/*
 * The starburst portal in the opening: one shape shared by the drawn star and the hole
 * that is cut through the tunnel, so the two always line up.
 */
const SPIKES = 18;
const VALLEY = 0.74;

export const starPoints = Array.from({ length: SPIKES * 2 }, (_, i) => {
  const a = (i / (SPIKES * 2)) * Math.PI * 2 - Math.PI / 2;
  const r = i % 2 ? VALLEY + ((i * 5) % 4) * 0.015 : 0.88 + ((i * 7) % 5) * 0.03;
  return [+(Math.cos(a) * r).toFixed(4), +(Math.sin(a) * r).toFixed(4)];
});

/*
 * Tracks for jumping through the portal: [element, keyframes, start, end], start/end in 0..1.
 * `grow` is how large the letters get as they fly past.
 * ScrollMotion ties them to scroll; Intro plays them on a timer where there is no scroll motion.
 */
export function portalTracks(front, grow = 3.4) {
  const W = front.clientWidth, H = front.clientHeight;
  const star = front.querySelector('.in-star');
  const rx = star.offsetWidth / 2, ry = star.offsetHeight / 2;
  const end = (Math.hypot(W / 2 / rx, H / 2 / ry) / VALLEY) * 1.08;
  const hole = (s) => {
    const pts = starPoints.map(([x, y]) => `${(W / 2 + x * rx * s).toFixed(1)}px ${(H / 2 + y * ry * s).toFixed(1)}px`);
    return `polygon(evenodd,0px 0px,${W}px 0px,${W}px ${H}px,0px ${H}px,0px 0px,${pts.join(',')},${pts[0]},0px 0px)`;
  };
  const ease = 'cubic-bezier(.6,0,.75,.6)';
  const tracks = [
    [front, [{ clipPath: hole(0), easing: ease }, { clipPath: hole(end) }], 0.1, 1],
    [star, [{ transform: 'scale(1)', easing: ease }, { transform: `scale(${end / 0.9})` }], 0.1, 1],
    [front, [{ visibility: 'visible' }, { visibility: 'hidden', offset: 0.9 }, { visibility: 'hidden' }], 1, 1.02],
  ];
  front.querySelectorAll('.in-l').forEach((el, i) => {
    const side = i - 1.5;
    tracks.push([el, [
      { transform: 'none', opacity: 1, easing: 'cubic-bezier(.5,0,.8,.6)' },
      { opacity: 1, offset: 0.75 },
      { transform: `translate(${side * W * 0.42}px,${(i % 2 ? 1 : -1) * H * 0.5}px) rotate(${side * 22}deg) scale(${grow})`, opacity: 0 },
    ], 0.04 * i, 0.62 + 0.04 * i]);
  });
  front.querySelectorAll('.in-fly').forEach((el) => {
    const dx = el.offsetLeft + el.offsetWidth / 2 - W / 2, dy = el.offsetTop + el.offsetHeight / 2 - H / 2;
    tracks.push([el, [
      { transform: 'none', opacity: 1, easing: 'cubic-bezier(.5,0,.8,.6)' },
      { opacity: 1, offset: 0.7 },
      { transform: `translate(${dx * 1.5}px,${dy * 1.5}px) scale(2)`, opacity: 0 },
    ], 0, 0.45]);
  });
  return tracks;
}
