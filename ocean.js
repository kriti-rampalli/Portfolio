/* Animated background: beach at sunset (light) and a deep-sea dive (dark). */
(() => {
const c = document.createElement('canvas'); c.id = 'sea'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
const x = c.getContext('2d'), TAU = Math.PI * 2;
let W, H;
const size = () => { const r = devicePixelRatio || 1; W = innerWidth; H = innerHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); };
size(); addEventListener('resize', size);

const R = (a, b) => a + Math.random() * (b - a);
const cl = v => Math.max(0, Math.min(1, v));
const ease = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));
let mx = -999, my = -999, rip = [], puffs = [], ink = [], last = 0, hz = 0, shore = 0, p = 0;
const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
addEventListener('pointermove', e => {
  mx = e.clientX; my = e.clientY;
  const n = performance.now();
  if (isDark() || n - last < 160) return;
  last = n;
  if (my < hz) puffs.push({ x: mx, y: my, t: n, s: R(.35, .6) });
  else if (my < shore - 12) rip.push({ x: mx, y: my, t: n });
});
document.documentElement.addEventListener('pointerleave', () => { mx = my = -999; });

/* ---------- drawing helpers ---------- */
const grad = (y0, y1, stops) => { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const blend = (stops, t) => { const n = stops.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i; return 'rgb(' + stops[i].map((v, j) => Math.round(v + (stops[i + 1][j] - v) * f)) + ')'; };
const wave = (y, a, len, sp, t, fill) => { x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W + 12; i += 12) x.lineTo(i, y + Math.sin(i / len + t * sp) * a + Math.sin(i / (len * .43) - t * sp * 1.6) * a * .45); x.lineTo(W, H); x.fillStyle = fill; x.fill(); };
const dot = (a, b, r, f) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fillStyle = f; x.fill(); };
const oval = (a, b, rx, ry, f, rot = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, rot, 0, TAU); x.fillStyle = f; x.fill(); };
const line = (pts, w, k) => { x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.lineWidth = w; x.strokeStyle = k; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
const glow = (a, b, r, rgb, al) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(' + rgb + ',' + al + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); };

/* ---------- light: sunset beach ---------- */
function cloud(a, b, s, al) { x.save(); x.globalAlpha = al; x.beginPath(); [[0, 0, 22], [22, -10, 26], [48, -2, 20], [24, 6, 24]].forEach(([dx, dy, r]) => { x.moveTo(a + (dx + r) * s, b + dy * s); x.arc(a + dx * s, b + dy * s, r * s, 0, TAU); }); x.fillStyle = '#FFF6EC'; x.fill(); x.restore(); }
const clouds = Array.from({ length: 9 }, (_, i) => ({ x: i / 9 + R(0, .08), y: R(.08, .6), s: R(.45, .95), v: R(4, 11), z: R(.1, .35) }));
const stars = Array.from({ length: 40 }, () => ({ x: Math.random(), y: R(0, .4), r: R(.6, 1.7) }));
const crabs = Array.from({ length: 5 }, (_, i) => ({ x: (i + .5) / 5 * innerWidth, row: R(.3, .8), v: R(14, 30) * (i % 2 ? 1 : -1), s: R(.75, 1.1), k: R(0, 9), pause: 0 }));
function crab(a, b, s, t, moving) {
  x.save(); x.translate(a, b); x.scale(s, s);
  const w = moving ? Math.sin(t * 14) : 0;
  for (const d of [-1, 1]) {
    for (let k = 0; k < 3; k++) { const o = w * (k % 2 ? 2.5 : -2.5); line([[d * 9, k * 3 - 2], [d * (18 + k), k * 5 - 5 + o], [d * (21 + k * 2), k * 6 + 3 + o]], 2.4, '#B9482F'); }
    line([[d * 10, -5], [d * 17, -12]], 3, '#B9482F');
    x.beginPath(); x.moveTo(d * 18, -14); x.arc(d * 18, -14, 6, -1.2 + (d < 0 ? 3.14 : 0), 4.2 + (d < 0 ? 3.14 : 0)); x.fillStyle = '#E0694A'; x.fill();
    line([[d * 4, -7], [d * 5, -13]], 2, '#B9482F'); dot(d * 5, -14, 2.6, '#fff'); dot(d * 5, -14, 1.4, '#1F3A5F');
  }
  oval(0, 0, 13, 9, '#E0694A'); x.restore();
}
function sunset(t, dt, ms) {
  hz = H * (.6 - .08 * p);
  shore = H * (.855 - .045 * Math.sin(p * Math.PI * 3)) + Math.sin(t * .7) * H * .018;
  x.fillStyle = grad(0, hz, [[0, blend([[255, 217, 168], [251, 184, 160], [201, 170, 205]], p)], [.65, blend([[251, 192, 170], [246, 162, 140], [230, 164, 180]], p)], [1, blend([[244, 165, 130], [240, 138, 112], [236, 160, 140]], p)]]);
  x.fillRect(0, 0, W, H);
  x.globalAlpha = cl((p - .6) / .35); stars.forEach(s => dot(s.x * W, s.y * H, s.r * (1 + .3 * Math.sin(t * 2 + s.x * 20)), '#FFFDF6')); x.globalAlpha = 1;
  const sx = W * .5, sy = hz - 90 + p * 190;
  glow(sx, sy, 340, '255,215,160', .75 * (1 - p * .5));
  x.save(); x.beginPath(); x.rect(0, 0, W, hz); x.clip(); dot(sx, sy, 58, blend([[255, 238, 196], [255, 190, 130], [244, 130, 110]], p)); x.restore();
  clouds.forEach(k => { const y = ((k.y * H - p * H * k.z * 2) % (hz - 30) + hz - 30) % (hz - 30) + 20; cloud((k.x * W + t * k.v + p * W * k.z) % (W + 160) - 80, y, k.s, .72); });
  puffs = puffs.filter(q => ms - q.t < 1600);
  puffs.forEach(q => { const a = (ms - q.t) / 1600; cloud(q.x - 12, q.y - a * 18, q.s * (.6 + a * .5), (1 - a) * .9); });
  x.fillStyle = grad(hz, H, [[0, blend([[201, 142, 158], [196, 128, 150], [150, 125, 165]], p)], [.5, blend([[169, 163, 194], [160, 146, 186], [143, 142, 184]], p)], [1, '#BFC4D6']]);
  x.fillRect(0, hz, W, H - hz);
  for (let i = 0; i < 22; i++) { const y = hz + 4 + i * i * .42, w = (40 + i * 8) * (.7 + .3 * Math.sin(t * 1.7 + i * 2.1)) * (1 - p * .5); x.fillStyle = 'rgba(255,226,190,' + (.75 - i * .03) * (1 - p * .6) + ')'; x.fillRect(sx - w / 2 + Math.sin(t + i) * 14, y, w, 2 + i * .08); }
  wave(hz + H * .07, 6, 90, .8, t + p * 9, 'rgba(130,140,180,.28)');
  wave(hz + H * .15, 9, 130, -.9, t + p * 14, 'rgba(120,150,185,.30)');
  wave(shore - 9, 9, 150, .6, t + p * 18, 'rgba(255,250,242,.85)');
  wave(shore, 9, 150, .6, t + p * 18, '#FBDCC2');
  rip = rip.filter(r => ms - r.t < 1300);
  rip.forEach(r => { const a = (ms - r.t) / 1300; x.beginPath(); x.ellipse(r.x, r.y, 8 + a * 50, (8 + a * 50) * .3, 0, 0, TAU); x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,250,240,' + (1 - a) * .7 + ')'; x.stroke(); });
  const lo = H * .885 + 14, hi = H - 14;
  crabs.forEach(k => {
    const y = lo + (hi - lo) * k.row, dx = k.x - mx;
    let v = k.v;
    if (Math.hypot(dx, y - my) < 90) { v = (dx >= 0 ? 1 : -1) * 110; k.v = Math.abs(k.v) * Math.sign(v); }
    else if (k.pause > 0) { k.pause -= dt; v = 0; }
    else if (Math.random() < dt * .15) k.pause = R(.6, 2);
    k.x += v * dt;
    if (k.x < 20) { k.x = 20; k.v = Math.abs(k.v); }
    if (k.x > W - 20) { k.x = W - 20; k.v = -Math.abs(k.v); }
    crab(k.x, y, k.s, t + k.k, v !== 0);
  });
}

/* ---------- dark: deep-sea dive ---------- */
/* Pushes a creature away from the cursor, then lets it drift home. */
function shy(o, hx, hy, radius, force, dt) {
  const cx = hx + o.ox, cy = hy + o.oy, d = Math.hypot(cx - mx, cy - my);
  let scare = 0;
  if (d < radius) { scare = 1 - d / radius; o.vx += (cx - mx) / (d || 1) * force * scare * dt; o.vy += (cy - my) / (d || 1) * force * scare * dt; }
  o.vx -= o.ox * .7 * dt; o.vy -= o.oy * .7 * dt;
  const drag = Math.pow(.18, dt);
  o.vx *= drag; o.vy *= drag; o.ox += o.vx * dt; o.oy += o.vy * dt;
  o.fear = ease(o.fear, scare, scare > o.fear ? 4 : 1.2, dt);
  return [hx + o.ox, hy + o.oy];
}
/* "beat" is a running animation clock, so speeding up never makes a creature jump. */
const mk = o => Object.assign({ ox: 0, oy: 0, vx: 0, vy: 0, fear: 0, ph: R(0, 9), beat: R(0, 9) }, o);
const jellies = [[.09, 0, 1.15, '143,240,224'], [.91, .07, .85, '200,160,240'], [.82, -.1, .5, '143,240,224'], [.07, .4, .7, '200,160,240'], [.93, .62, 1, '143,240,224']].map(([fx, d, s, rgb]) => mk({ fx, d, s, rgb }));
const fish = [.22, .64].flatMap((d, g) => Array.from({ length: 14 }, (_, i) => mk({ d, g, i })));
const squidO = mk({}), angO = mk({ dir: 1 }), whaleO = mk({});
/* Plankton: "drift" ones float everywhere; "deep" ones fade in as you descend and gather low down. */
const density = Math.max(.55, Math.min(1.3, innerWidth * innerHeight / 750000)); // fewer on phones
const plankton = [
  ...Array.from({ length: Math.round(300 * density) }, () => mk({ x: Math.random(), y: Math.random(), r: R(.5, 2), s: R(.2, 1), from: -1 })),
  ...Array.from({ length: Math.round(450 * density) }, () => mk({ x: Math.random(), y: 1 - Math.pow(Math.random(), 1.9) * .75, r: R(.5, 2.1), s: R(.2, 1), from: R(.2, .85), deep: true }))
];
const bubbles = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), r: R(2, 6), s: R(.3, 1) }));
const at = d => H * .45 + (d - p) * H * 2.6;

function jelly(a, b, s, t, beat, rgb, fear) {
  const q = Math.sin(beat), w = 26 * s * (1 + q * .1), h = 24 * s * (1 - q * .1);
  glow(a, b, 70 * s, rgb, .28 + fear * .25);
  for (let k = -3; k <= 3; k++) { const pts = []; for (let j = 0; j <= 9; j++) pts.push([a + k * w / 4 + Math.sin(t * 1.4 - j * .5 + k) * j * .6 * s, b + j * 7 * s]); line(pts, 1.3 * s, 'rgba(' + rgb + ',.55)'); }
  x.beginPath(); x.moveTo(a - w, b); x.bezierCurveTo(a - w, b - h * 1.5, a + w, b - h * 1.5, a + w, b); x.quadraticCurveTo(a, b - h * .25, a - w, b); x.fillStyle = 'rgba(' + rgb + ',.5)'; x.fill();
  oval(a, b - h * .55, w * .4, h * .28, 'rgba(255,255,255,.35)');
}
function angler(a, b, t, beat, dir, fear) {
  x.save(); x.translate(a, b); x.scale(1.15 * dir, 1.15);
  const lx = 62, ly = -34 + Math.sin(t * 2) * 4, lit = 1 - fear * .85, tail = Math.sin(beat) * 6;
  glow(lx, ly, 90, '255,236,150', .5 * lit);
  x.beginPath(); x.moveTo(-38, 0); x.lineTo(-66, -20 + tail); x.lineTo(-60, 0); x.lineTo(-66, 20 + tail); x.fillStyle = '#12384A'; x.fill();
  oval(0, 0, 46, 32, '#1B4A5E');
  x.beginPath(); x.moveTo(48, -4); x.lineTo(8, 6); x.lineTo(42, 22); x.fillStyle = '#020B12'; x.fill();
  for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(43 - i * 8, -3 + i * 2); x.lineTo(40 - i * 8, 8 + i); x.lineTo(36 - i * 8, -1 + i * 2); x.moveTo(38 - i * 7, 21 - i * 3.5); x.lineTo(36 - i * 7, 10 - i * 2); x.lineTo(32 - i * 7, 18 - i * 3); x.fillStyle = '#E6F7FA'; x.fill(); }
  dot(16, -12, 6 + fear * 2, '#D9FBF4'); dot(17, -12, 2.6, '#04141F');
  x.beginPath(); x.moveTo(6, -30); x.quadraticCurveTo(36, -66, lx, ly); x.lineWidth = 2; x.strokeStyle = '#4A8797'; x.stroke();
  x.globalAlpha = .35 + .65 * lit; dot(lx, ly, 5, '#FFF3B0'); x.restore();
}
function squid(a, b, t, fear, lean) {
  x.save(); x.translate(a, b); x.rotate(-.35 + lean); x.scale(1.2, 1.2);
  for (let k = -4; k <= 4; k++) { const pts = [], len = Math.abs(k) === 4 ? 17 : 11, spread = .7 * (1 - fear * .8); for (let j = 0; j <= len; j++) pts.push([k * 4 + Math.sin(t * 2 - j * .5 + k) * j * .9 * (1 - fear * .6) + k * j * spread, 24 + j * 8]); line(pts, Math.abs(k) === 4 ? 2.5 : 4, 'rgba(214,108,140,.7)'); }
  x.beginPath(); x.moveTo(0, -74); x.bezierCurveTo(30, -40, 26, 0, 18, 28); x.lineTo(-18, 28); x.bezierCurveTo(-26, 0, -30, -40, 0, -74); x.fillStyle = 'rgba(224,116,146,.82)'; x.fill();
  oval(-20, -52, 16, 8, 'rgba(224,116,146,.6)', -.7); oval(20, -52, 16, 8, 'rgba(224,116,146,.6)', .7);
  for (const d of [-10, 10]) { dot(d, 14, 6, '#F4EFF2'); dot(d, 14, 3, '#04141F'); }
  x.restore();
}
function whale(a, b) { x.save(); x.translate(a, b); x.scale(1.1, 1.1); x.fillStyle = 'rgba(2,22,34,.45)'; x.beginPath(); x.moveTo(-130, -12); x.bezierCurveTo(-130, -46, -20, -46, 40, -18); x.quadraticCurveTo(90, -2, 120, -6); x.lineTo(152, -30); x.lineTo(142, 0); x.lineTo(154, 28); x.lineTo(118, 8); x.bezierCurveTo(40, 34, -90, 34, -128, 14); x.fill(); x.restore(); }
function seafloor(t) {
  const rise = cl((p - .78) / .22);
  if (!rise) return;
  const base = H + 110 - rise * 150;
  wave(base, 16, 170, 0, 0, '#07202C'); wave(base + 26, 10, 90, 0, 2, '#04141D');
  for (let i = 0; i < 14; i++) {
    const a = (i + .4) / 14 * W, len = 30 + (i * 37 % 50);
    const root = base + Math.sin(a / 170) * 16 + Math.sin(a / 73.1) * 7.2; // height of the floor at this spot
    const near = cl(1 - Math.hypot(a - mx, root - len / 2 - my) / 110), pts = [];
    for (let j = 0; j <= 6; j++) pts.push([a + Math.sin(t * 1.4 + i + j * .6) * j * 1.8 + (a > mx ? 1 : -1) * near * j * j * .7, root + 5 - j * len / 6 * (1 - near * .45)]);
    line(pts, 4, i % 3 ? 'rgba(31,122,140,.8)' : 'rgba(160,110,170,.75)'); dot(pts[6][0], pts[6][1], 3, 'rgba(143,240,224,.9)');
  }
}
function dive(t, dt) {
  x.fillStyle = grad(0, H, [[0, blend([[24, 104, 134], [8, 48, 70], [3, 18, 30], [1, 8, 14]], p)], [1, blend([[8, 52, 76], [4, 26, 42], [1, 10, 18], [0, 3, 6]], p)]]);
  x.fillRect(0, 0, W, H);
  const sunY = -p * H * 3;
  glow(W * .5, sunY, H * .75, '150,245,230', .28 * cl(1 - p * 3));
  const ra = .14 * cl(1 - p * 2.2);
  if (ra > 0) for (let i = 0; i < 7; i++) { const bx = W * (i + .5) / 7 + Math.sin(t * .35 + i * 1.9) * 50; x.fillStyle = grad(sunY, sunY + H * 1.1, [[0, 'rgba(130,240,230,' + ra + ')'], [1, 'rgba(130,240,230,0)']]); x.beginPath(); x.moveTo(bx - 20, sunY); x.lineTo(bx + 30, sunY); x.lineTo(bx + 170, sunY + H * 1.1); x.lineTo(bx + 20, sunY + H * 1.1); x.fill(); }
  const wy = at(.05) - H * .25;
  if (wy > -80 && wy < H + 80) { const q = shy(whaleO, W + 220 - (t * 14 + 500) % (W + 460), wy, 170, 500, dt); whale(q[0], q[1]); }
  fish.forEach(f => {
    const dir = f.g ? -1 : 1, run = (t * 34 + f.i * 23 + (f.i % 3) * 11 + f.g * 400) % (W + 500) - 250, hx = dir > 0 ? run : W - run, hy = at(f.d) + H * .22 + (f.i % 5) * 14 + Math.sin(t * 2 + f.i) * 5;
    if (hy < -60 || hy > H + 60) return;
    const q = shy(f, hx, hy, 110, 2200, dt), face = Math.abs(f.vx) > 40 ? Math.sign(f.vx) : dir;
    oval(q[0], q[1], 7, 3, 'rgba(143,240,224,.65)'); x.beginPath(); x.moveTo(q[0] - 6 * face, q[1]); x.lineTo(q[0] - 13 * face, q[1] - 4); x.lineTo(q[0] - 13 * face, q[1] + 4); x.fill();
  });
  plankton.forEach(o => {
    const show = cl((p - o.from) / .15);
    if (!show) return;
    const hx = o.x * W + Math.sin(t * o.s + o.ph) * 18;
    const hy = o.deep ? o.y * H + Math.sin(t * o.s * .8 + o.ph) * 12 : ((o.y * H - t * 6 * o.s - p * H * 2 * o.s) % H + H) % H;
    const q = shy(o, hx, hy, 100, 900, dt), a = (.18 + p * .45 + o.fear * .5) * show;
    dot(q[0], q[1], o.r * 3, 'rgba(94,234,212,' + a * .15 + ')'); dot(q[0], q[1], o.r, 'rgba(170,255,240,' + a + ')');
  });
  bubbles.forEach(b => { const y = ((b.y * H - t * 38 * b.s - p * H * 3 * b.s) % H + H) % H; x.beginPath(); x.arc(b.x * W + Math.sin(t * 2 * b.s + b.y * 9) * 9, y, b.r, 0, TAU); x.lineWidth = 1; x.strokeStyle = 'rgba(200,245,250,' + .35 * (1 - p * .6) + ')'; x.stroke(); });
  jellies.forEach(j => {
    const hy = at(j.d) + Math.sin(t * .5 + j.ph) * 18;
    if (hy < -150 || hy > H + 100) return;
    const q = shy(j, j.fx * W + Math.sin(t * .25 + j.ph) * 14, hy, 150, 550, dt);
    j.beat += dt * (1.7 + j.fear * 1.6);
    jelly(q[0], q[1], j.s, t + j.ph, j.beat, j.rgb, j.fear);
  });
  const sy = at(.46);
  if (sy > -250 && sy < H + 250) {
    const was = squidO.fear, q = shy(squidO, W * .9 + Math.sin(t * .3) * 25, sy + Math.sin(t * .7) * 18, 190, 1900, dt);
    if (squidO.fear > .2 && was <= .2) ink.push({ x: q[0], y: q[1] + 20, t });
    squid(q[0], q[1], t, squidO.fear, cl(Math.abs(squidO.vx) / 300) * Math.sign(squidO.vx) * .6);
  }
  ink = ink.filter(i => t - i.t < 2.5);
  ink.forEach(i => { const a = (t - i.t) / 2.5; for (let k = 0; k < 5; k++) glow(i.x + Math.cos(k * 1.3) * a * 50, i.y + Math.sin(k * 1.3) * a * 36, 26 + a * 40, '20,6,30', .6 * (1 - a)); });
  const ay = at(.93) + H * .2;
  if (ay < H + 150) {
    const q = shy(angO, W * .1 + Math.sin(t * .25) * 30, ay + Math.sin(t * .6) * 14, 190, 1300, dt);
    if (Math.abs(angO.vx) > 30) angO.dir = Math.sign(angO.vx); else if (angO.fear < .05) angO.dir = 1;
    angO.beat += dt * (3 + angO.fear * 7);
    angler(q[0], q[1], t, angO.beat, angO.dir, angO.fear);
  }
  seafloor(t);
}

/* ---------- loop ---------- */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let prev = 0;
function frame(ms) {
  const t = still ? 0 : ms / 1000, dt = still ? 0 : Math.max(0, Math.min(.05, (ms - prev) / 1000));
  prev = ms;
  const goal = cl(scrollY / Math.max(1, document.documentElement.scrollHeight - H));
  p = still ? goal : ease(p, goal, 7, dt);
  if (isDark()) dive(t, dt); else sunset(t, dt, ms);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- project tiles: rise into view, tilt on hover ---------- */
if (!still && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('hide'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('#projects .proj').forEach(el => {
    el.classList.add('hide'); io.observe(el);
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.transform = 'perspective(900px) rotateY(' + ((e.clientX - r.left) / r.width - .5) * 5 + 'deg) rotateX(' + -((e.clientY - r.top) / r.height - .5) * 5 + 'deg)'; });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}
})();
