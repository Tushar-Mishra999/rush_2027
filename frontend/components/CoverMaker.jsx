'use client';

import { useEffect, useRef, useState } from 'react';
import { site, coverColors, coverArt } from '@/config/site';
import { asset } from '@/lib/assets';

const W = 900, H = 1200, K = '#111';
const cache = {};
const load = (src) => (cache[src] ??= new Promise((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.crossOrigin = 'anonymous'; // see ASSET_BASE in lib/assets.js
  i.src = src;
}));

function poly(c, pts) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
}

// flatten a photo into a few ink levels so it reads as printed
function comicPhoto(img, w, h) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d');
  const s = Math.max(w / img.width, h / img.height);
  c.filter = 'contrast(1.25) saturate(1.5)';
  c.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) * 0.35, img.width * s, img.height * s);
  c.filter = 'none';
  const d = c.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    for (let k = 0; k < 3; k++) p[i + k] = Math.round(p[i + k] / 42.5) * 42.5;
  }
  c.putImageData(d, 0, 0);
  return cv;
}

async function paint(canvas, { name, color, art, photo }) {
  const font = getComputedStyle(canvas).fontFamily;
  const [logo, star] = await Promise.all([
    load(asset('logo.webp')),
    load(asset(photo ? 'wow.webp' : `${art}.webp`)),
    document.fonts.load(`100px ${font}`, 'RUSH').catch(() => {}),
  ]);
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d');
  const box = (x, y, w, h, fill) => {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
    c.lineWidth = 6;
    c.strokeStyle = K;
    c.strokeRect(x, y, w, h);
  };

  // sunburst page
  c.fillStyle = color;
  c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,.32)';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    poly(c, [[W / 2, 640], [W / 2 + Math.cos(a) * 1500, 640 + Math.sin(a) * 1500], [W / 2 + Math.cos(a + 0.12) * 1500, 640 + Math.sin(a + 0.12) * 1500]]);
    c.fill();
  }
  const dots = (x0, y0, x1, y1, r, gap, fill) => {
    c.fillStyle = fill;
    for (let y = y0, n = 0; y < y1; y += gap, n++) {
      for (let x = x0 + (n % 2 ? gap / 2 : 0); x < x1; x += gap) {
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
    }
  };
  dots(0, 0, W, H, 2.4, 14, 'rgba(17,17,17,.2)');

  // the hero panel
  const panel = [[70, 330], [840, 280], [810, 940], [100, 970]];
  c.save();
  c.translate(14, 16);
  poly(c, panel);
  c.fillStyle = K;
  c.fill();
  c.restore();
  c.save();
  poly(c, panel);
  c.fillStyle = '#fffdf5';
  c.fill();
  c.clip();
  if (photo) {
    c.drawImage(comicPhoto(photo, 780, 700), 65, 275);
    dots(60, 270, 850, 980, 1.7, 9, 'rgba(17,17,17,.28)');
  } else {
    dots(60, 270, 850, 980, 6, 26, `${color}88`);
    const s = Math.min(600 / star.width, 540 / star.height);
    c.drawImage(star, 455 - (star.width * s) / 2, 600 - (star.height * s) / 2, star.width * s, star.height * s);
  }
  c.restore();
  poly(c, panel);
  c.lineWidth = 12;
  c.lineJoin = 'round';
  c.strokeStyle = K;
  c.stroke();

  // masthead
  c.drawImage(logo, 292, 10, 320, 320);
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  box(36, 40, 190, 84, '#fff');
  c.fillStyle = '#D11C4A';
  c.font = `38px ${font}`;
  c.fillText('IIM RANCHI', 131, 70);
  c.fillStyle = K;
  c.font = `24px ${font}`;
  c.fillText('COMICS', 131, 104);
  box(36, 124, 190, 62, K);
  c.fillStyle = '#F5D11B';
  c.font = `46px ${font}`;
  c.fillText('NO.12', 131, 158);
  box(690, 40, 174, 84, '#F5D11B');
  c.fillStyle = K;
  c.font = `38px ${font}`;
  c.fillText('COMIC', 777, 68);
  c.fillText('VERSE', 777, 103);

  if (photo) c.drawImage(star, 600, 250, 270, 204);

  // the name, extruded like the title
  const text = (name.trim() || 'YOUR NAME').toUpperCase();
  let size = 230;
  c.font = `${size}px ${font}`;
  size = Math.min(size, (size * 800) / c.measureText(text).width);
  c.font = `${size}px ${font}`;
  c.save();
  c.translate(W / 2, 985);
  c.rotate(-0.05);
  c.lineJoin = 'round';
  c.strokeStyle = K;
  c.fillStyle = K;
  c.lineWidth = Math.max(12, size * 0.09);
  for (let i = 14; i >= 0; i--) {
    c.strokeText(text, i, i * 1.2);
    c.fillText(text, i, i * 1.2);
  }
  c.fillStyle = color === '#F5D11B' ? '#D11C4A' : '#F5D11B';
  c.fillText(text, 0, 0);
  c.restore();

  // footer strip
  c.fillStyle = K;
  c.fillRect(0, 1112, W, 88);
  c.fillStyle = '#fff';
  c.textAlign = 'left';
  c.font = `38px ${font}`;
  c.fillText('STARRING IN RUSH VOL. 12', 40, 1158);
  c.textAlign = 'right';
  c.fillStyle = '#4DB7FE';
  c.fillText('@RUSH_IIMR', W - 40, 1158);
  c.lineWidth = 16;
  c.strokeStyle = K;
  c.strokeRect(0, 0, W, H);
  return cv;
}

// Visitors put themselves on the cover and save it. Everything stays in the browser.
export default function CoverMaker() {
  const canvas = useRef(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState(coverColors[0].value);
  const [art, setArt] = useState(coverArt[0].src);
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    paint(canvas.current, { name, color, art, photo }).then((cv) => {
      if (!live) return;
      canvas.current.getContext('2d').drawImage(cv, 0, 0);
    }).catch(() => {});
    return () => { live = false; };
  }, [name, color, art, photo]);

  const onFile = (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { setPhoto(img); setError(''); URL.revokeObjectURL(url); };
    img.onerror = () => { setError("That file didn't open as a photo. Try a JPG or PNG."); URL.revokeObjectURL(url); };
    img.src = url;
  };

  const save = () => canvas.current.toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `rush-vol-12-${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'cover'}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');

  return (
    <section id="cover" className="cm burst">
      <div className="wrap cm-grid">
        <div className="cm-side">
          <span className="caption slam" style={{ background: '#fff' }}>This chapter is yours...</span>
          <h2 className="h2 ink print" style={{ fontSize: 72, color: 'var(--y)', marginTop: 14 }}>STAR ON THE COVER</h2>
          <div className="cm-form slam">
            <label className="cm-l" htmlFor="cm-name">Hero name</label>
            <input id="cm-name" type="text" maxLength={14} placeholder="Your name" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
            <div className="cm-l" id="cm-art">Cover art</div>
            <div className="cm-row" role="group" aria-labelledby="cm-art">
              {coverArt.map((a) => (
                <button key={a.src} type="button" className="cm-art" aria-label={a.label} aria-pressed={!photo && art === a.src} onClick={() => { setPhoto(null); setArt(a.src); }}>
                  <img src={asset(`${a.src}.webp`)} loading="lazy" alt="" />
                </button>
              ))}
              <label className={photo ? 'cm-up on' : 'cm-up'}>
                {photo ? 'Change photo' : 'Use my photo'}
                <input type="file" accept="image/*" onChange={onFile} />
              </label>
            </div>
            {error && <p className="cm-err" role="alert">{error}</p>}
            <div className="cm-l" id="cm-col">Ink</div>
            <div className="cm-row" role="group" aria-labelledby="cm-col">
              {coverColors.map((x) => (
                <button key={x.value} type="button" className="cm-sw" aria-label={x.label} aria-pressed={color === x.value} style={{ background: x.value }} onClick={() => setColor(x.value)} />
              ))}
            </div>
            <div className="cm-row cm-go">
              <button type="button" className="btn main" onClick={save}>Download cover</button>
              <a className="btn" href={site.links.register} style={{ background: '#fff' }}>Register Now</a>
            </div>
            <p className="cm-note">Your photo stays on your device. Nothing is uploaded.</p>
          </div>
        </div>
        <div className="cm-out slam">
          <canvas ref={canvas} width={W} height={H} role="img" aria-label="Preview of your comic cover" />
        </div>
      </div>
    </section>
  );
}
