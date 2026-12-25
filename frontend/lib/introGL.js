import { asset, photo } from '@/lib/assets';
import { starPoints } from '@/lib/introPortal';

/*
 * The opening's tunnel, starburst and portal for phones and upright tablets, drawn on one canvas.
 * The laptop version builds the tunnel from large 3D layers and cuts the portal through all of
 * them; phones can't repaint that in time and show blank or torn pieces. Here the four walls are
 * painted once into textures and the graphics chip does the rest, so every frame is cheap.
 * Returns null where WebGL is missing; Intro.jsx then keeps the regular tunnel.
 */
const SIZE = 1024; // texture size, a power of two so it can be smoothed at a distance
const DEPTH = 620; // same camera distance and ring length as the regular tunnel
const L = 1100;
const RINGS = 4;
const SPREAD = 1.24; // walls sit a little outside the screen edges
const VALLEY = 0.74;

const VERT = `
attribute vec2 p; attribute vec2 t;
uniform vec4 m; uniform vec2 half_; uniform vec3 star; uniform mediump float mode;
varying vec2 uv;
void main(){
  uv = t;
  if (mode < .5) {            // wall: m = corner a (x,y) and corner b (x,y); p.x picks one, p.y is depth
    vec2 q = mix(m.xy, m.zw, p.x);
    float w = (${DEPTH}. - p.y) / ${DEPTH}.;
    gl_Position = vec4(q.x / half_.x, -q.y / half_.y, 0., w);
  } else if (mode < 1.5) {    // whole screen
    gl_Position = vec4(p, 0., 1.);
  } else {                    // star: m.xy = radii, star = scale, cos, sin
    vec2 q = p * m.xy * star.x;
    q = vec2(q.x * star.y - q.y * star.z, q.x * star.z + q.y * star.y);
    gl_Position = vec4(q.x / half_.x, -q.y / half_.y, 0., 1.);
  }
}`;
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D tex; uniform mediump float mode; uniform vec4 color; uniform vec2 res; uniform vec3 fx;
varying vec2 uv;
float hash(float n){ return fract(sin(n * 12.9898) * 437.585); }
void main(){
  if (mode < .5) { gl_FragColor = vec4(texture2D(tex, uv).rgb, 1.); return; }
  if (mode < 1.5) {           // glow at the far end, speed lines round the edge. fx = cover, line strength, jitter
    vec2 q = gl_FragCoord.xy / res - .5;
    float r = length(q) / .46;
    float a = r < .42 ? mix(1., .75, clamp((r - .22) / .2, 0., 1.)) : .75 * clamp((1. - r) / .58, 0., 1.);
    a = max(a, fx.x);
    vec3 c = mix(vec3(1., .965, .839), vec3(1., .941, .706), (1. - fx.x) * clamp((r - .22) / .5, 0., 1.));
    float k = (atan(q.y, q.x) / 6.28319 + .5) * 72. + fx.z;
    float seg = floor(k), f = abs(fract(k) - .5);
    float line = step(.62, hash(mod(seg, 72.))) * smoothstep(.17, .1, f) * smoothstep(.36, .62, length(q)) * fx.y;
    float o = a + line * (1. - a);
    gl_FragColor = vec4(mix(c * a, vec3(.067), line), max(o, line));
    return;
  }
  vec3 c = color.rgb;
  if (fx.x > .5) {            // halftone on the white of the star
    vec2 d = (fract(uv / vec2(.03, .05)) - .5) * vec2(.03, .05) / vec2(.005, .0085);
    c = mix(c, vec3(.82, .11, .29), .3 * (1. - smoothstep(.8, 1.3, length(d))));
  }
  gl_FragColor = vec4(c * color.a, color.a);
}`;

const photoOf = (src) => new Promise((done) => {
  const img = new Image();
  img.onload = () => done(img);
  img.onerror = () => done(null);
  img.crossOrigin = 'anonymous'; // needed when the pictures come from an outside host
  img.src = src;
});

// one wall, painted flat: tinted photos, sticker panels, halftone dots, ink outlines
function paintWall(cv, panels, pics, W, H) {
  const c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#F5F0E6';
  c.fillRect(0, 0, SIZE, SIZE);
  c.setTransform(SIZE / W, 0, 0, SIZE / H, 0, 0);
  const dot = document.createElement('canvas');
  dot.width = dot.height = 9;
  const d = dot.getContext('2d');
  d.fillStyle = 'rgba(17,17,17,.42)';
  d.arc(4.5, 4.5, 1.9, 0, 7);
  d.fill();
  const dots = c.createPattern(dot, 'repeat');
  for (const p of panels) {
    const pts = p.quad.split(' ').map((q) => q.split(',').map(Number));
    const outline = () => {
      c.beginPath();
      pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo']((x / 100) * W, (y / 100) * H));
      c.closePath();
    };
    const [x, y, w, h] = [p.box[0] * W, p.box[1] * H, p.box[2] * W, p.box[3] * H].map((n) => n / 100);
    const fill = (style, op = 'source-over') => {
      c.globalCompositeOperation = op;
      c.fillStyle = style;
      c.fillRect(x, y, w, h);
      c.globalCompositeOperation = 'source-over';
    };
    const pic = pics[p.sticker || p.photo];
    c.save();
    outline();
    c.clip();
    fill(p.tint);
    if (p.sticker) {
      c.fillStyle = 'rgba(255,255,255,.34)';
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2, R = w + h;
        c.beginPath();
        c.moveTo(x + w / 2, y + h / 2);
        c.lineTo(x + w / 2 + Math.cos(a) * R, y + h / 2 + Math.sin(a) * R);
        c.lineTo(x + w / 2 + Math.cos(a + 0.12) * R, y + h / 2 + Math.sin(a + 0.12) * R);
        c.fill();
      }
      if (pic) {
        const s = Math.min((w * 0.84) / pic.width, (h * 0.9) / pic.height, 360 / pic.width);
        c.drawImage(pic, x + (w - pic.width * s) / 2, y + (h - pic.height * s) / 2, pic.width * s, pic.height * s);
      }
    } else if (pic) {
      const s = Math.max(w / pic.width, h / pic.height);
      c.drawImage(pic, x + (w - pic.width * s) / 2, y + (h - pic.height * s) / 2, pic.width * s, pic.height * s);
      fill('#808080', 'saturation'); // black and white...
      fill('#dedede', 'color-burn'); // ...then darker darks and brighter lights...
      fill('#5c5c5c', 'color-dodge');
      fill(p.tint, 'multiply'); // ...then ink
    }
    fill(dots);
    c.restore();
    outline();
    c.lineWidth = 9;
    c.lineJoin = 'round';
    c.strokeStyle = '#111';
    c.stroke();
  }
}

export function createIntroGL(front, walls) {
  const cv = document.createElement('canvas');
  cv.className = 'in-gl';
  cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: true, antialias: true, depth: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const u = {};
  ['m', 'half_', 'star', 'mode', 'tex', 'color', 'res', 'fx'].forEach((n) => { u[n] = gl.getUniformLocation(prog, n); });

  // geometry: a screen quad, a star fan, and one strip that is rewritten for every wall
  const buffer = (data, usage) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), usage || gl.STATIC_DRAW);
    return b;
  };
  const fan = [0, 0, 0, 0];
  [...starPoints, starPoints[0]].forEach(([x, y]) => fan.push(x, y, x, y));
  const starBuf = buffer(fan);
  const screenBuf = buffer([-1, -1, 0, 0, 1, -1, 0, 0, -1, 1, 0, 0, 1, 1, 0, 0]);
  const at = { p: gl.getAttribLocation(prog, 'p'), t: gl.getAttribLocation(prog, 't') };
  gl.enableVertexAttribArray(at.p);
  gl.enableVertexAttribArray(at.t);
  const use = (b) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.vertexAttribPointer(at.p, 2, gl.FLOAT, false, 16, 0);
    gl.vertexAttribPointer(at.t, 2, gl.FLOAT, false, 16, 8);
  };
  // p.x: which corner, p.y: depth; t: texture position. Matches how the regular walls are turned.
  const uvOf = {
    left: (far, side) => [far, side],
    right: (far, side) => [1 - far, side],
    top: (far, side) => [side, far],
    floor: (far, side) => [side, 1 - far],
  };
  const names = Object.keys(uvOf);
  const wallBuf = {};
  // one buffer per wall and ring offset isn't needed: depth is baked for ring 0 and shifted per draw
  names.forEach((n) => { wallBuf[n] = gl.createBuffer(); });

  const tex = {};
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  names.forEach((n) => {
    tex[n] = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex[n]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([245, 240, 230, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  });

  let W = 1, H = 1, rx = 1, ry = 1, dead = false, pics = null, paintedFor = '';
  const paint = document.createElement('canvas');
  paint.width = paint.height = SIZE;

  // one wall per frame, so painting never holds up the animation
  function paintAll() {
    const key = W > H ? 'wide' : 'tall';
    if (!pics || paintedFor === key) return;
    paintedFor = key;
    const todo = names.slice();
    const next = () => {
      if (dead || !todo.length || paintedFor !== key) return;
      const n = todo.shift();
      const side = n === 'left' || n === 'right';
      paintWall(paint, walls[n], pics, side ? L : W * SPREAD, side ? H * SPREAD : L);
      gl.bindTexture(gl.TEXTURE_2D, tex[n]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paint);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      requestAnimationFrame(next);
    };
    next();
  }

  function resize() {
    W = front.clientWidth || innerWidth;
    H = front.clientHeight || innerHeight;
    const star = front.querySelector('.in-star');
    rx = star.offsetWidth / 2;
    ry = star.offsetHeight / 2;
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    const w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    paintAll();
  }

  const drawStar = (scale, turn, rgba, dots) => {
    gl.uniform3f(u.star, scale, Math.cos(turn), Math.sin(turn));
    gl.uniform4f(u.color, ...rgba);
    gl.uniform3f(u.fx, dots ? 1 : 0, 0, 0);
    gl.drawArrays(gl.TRIANGLE_FAN, 0, starPoints.length + 2);
  };

  /*
   * z: distance flown. open: 0 before the panels split, 1 after. star: size and turn of the starburst.
   * lines: speed line strength. hole: 0 = closed, 1 = the portal has swallowed the screen.
   */
  function draw({ z, open, star, turn, lines, jitter, hole }) {
    if (dead) return;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.disable(gl.BLEND);
    gl.clearColor(1, 0.965, 0.839, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.half_, W / 2, H / 2);
    gl.uniform2f(u.res, cv.width, cv.height);
    if (open) {
      gl.uniform1f(u.mode, 0);
      const near = ((z % L) + L) % L, x = (W * SPREAD) / 2, y = (H * SPREAD) / 2;
      const corner = { left: [-x, -y, -x, y], right: [x, -y, x, y], top: [-x, -y, x, -y], floor: [-x, y, x, y] };
      for (let ring = RINGS - 1; ring >= 0; ring--) {
        const front_ = near - L * ring + 1, back = front_ - L - 2;
        for (const n of names) {
          const v = [];
          for (const [far, side] of [[0, 0], [0, 1], [1, 0], [1, 1]]) v.push(side, far ? back : front_, ...uvOf[n](far, side));
          gl.bindBuffer(gl.ARRAY_BUFFER, wallBuf[n]);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STREAM_DRAW);
          use(wallBuf[n]);
          gl.bindTexture(gl.TEXTURE_2D, tex[n]);
          gl.uniform4f(u.m, ...corner[n]);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(u.mode, 1);
    gl.uniform3f(u.fx, open ? 0 : 1, lines, jitter);
    use(screenBuf);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (star > 0) {
      const end = (Math.hypot(W / 2 / rx, H / 2 / ry) / VALLEY) * 1.08;
      const s = star * (1 + (end / 0.9 - 1) * hole);
      const ink = Math.min(9, rx * 0.036) / ((rx + ry) / 2); // outline width; the spikes' edges are slanted, so it reads thinner
      gl.uniform1f(u.mode, 2);
      gl.uniform4f(u.m, rx, ry, 0, 0);
      use(starBuf);
      drawStar(s + ink, turn, [0.067, 0.067, 0.067, 1]);
      drawStar(s - ink, turn, [0.961, 0.82, 0.106, 1]);
      drawStar(s * 0.87 + ink, turn, [0.067, 0.067, 0.067, 1]);
      drawStar(s * 0.87 - ink, turn, [1, 0.992, 0.961, 1], true);
      if (hole > 0) {
        gl.disable(gl.BLEND);
        drawStar(end * hole, 0, [0, 0, 0, 0]);
      }
    }
  }

  const list = Object.values(walls).flat();
  const need = [...new Set(list.map((p) => p.sticker || p.photo))];
  Promise.all(need.map((n) => photoOf(list.some((p) => p.photo === n) ? photo(n, 480) : asset(`${n}.webp`)))).then((imgs) => {
    if (dead) return;
    pics = Object.fromEntries(need.map((n, i) => [n, imgs[i]]));
    paintAll();
  });

  front.querySelector('.in-shake').prepend(cv);
  resize();
  return {
    canvas: cv,
    draw,
    resize,
    destroy() {
      if (dead) return;
      dead = true;
      cv.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext(); // hand the graphics memory back
    },
  };
}
