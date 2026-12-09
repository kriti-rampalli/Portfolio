/* Ocean scenes for the project pages. Set <body data-scene="dawn|cove|sonar|shells|harbor">.
   Each scene has a light and a dark version, tied to scroll, and reacts to the cursor. */
(() => {
const SC = document.body.dataset.scene || 'dawn';
const c = document.createElement('canvas'); c.id = 'sea'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
const x = c.getContext('2d'), TAU = Math.PI * 2;
let W, H;
const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); };
size(); addEventListener('resize', size);

const R = (a, b) => a + Math.random() * (b - a), cl = v => Math.max(0, Math.min(1, v));
const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
let mx = -999, my = -999, lastMove = -1e9, p = 0, pings = [];
addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; const n = performance.now(); if (n - lastMove > 380) pings.push({ x: mx, y: my, t: n }); lastMove = n; });
document.documentElement.addEventListener('pointerleave', () => { mx = my = -999; });

/* ---------- helpers ---------- */
const grad = (y0, y1, st) => { const g = x.createLinearGradient(0, y0, 0, y1); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const blend = (st, t) => { t = cl(t); const n = st.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i; return 'rgb(' + st[i].map((v, j) => Math.round(v + (st[i + 1][j] - v) * f)) + ')'; };
const dot = (a, b, r, f) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fillStyle = f; x.fill(); };
const oval = (a, b, rx, ry, f, rot = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, rot, 0, TAU); x.fillStyle = f; x.fill(); };
const line = (pts, w, k) => { x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.lineWidth = w; x.strokeStyle = k; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
const glow = (a, b, r, rgb, al) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(' + rgb + ',' + al + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); };
const wave = (y, a, len, sp, t, f) => { x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W + 12; i += 12) x.lineTo(i, y + Math.sin(i / len + t * sp) * a + Math.sin(i / (len * .43) - t * sp * 1.6) * a * .45); x.lineTo(W, H); x.fillStyle = f; x.fill(); };
function cloud(a, b, s, al, col) { x.save(); x.globalAlpha = al; x.beginPath(); [[0, 0, 22], [22, -10, 26], [48, -2, 20], [24, 6, 24]].forEach(([dx, dy, r]) => { x.moveTo(a + (dx + r) * s, b + dy * s); x.arc(a + dx * s, b + dy * s, r * s, 0, TAU); }); x.fillStyle = col || '#FFF6EC'; x.fill(); x.restore(); }
/* creatures: pushed away from the cursor, then drift home */
function shy(o, hx, hy, radius, force, dt) {
  const cx = hx + o.ox, cy = hy + o.oy, d = Math.hypot(cx - mx, cy - my); let s = 0;
  if (d < radius) { s = 1 - d / radius; o.vx += (cx - mx) / (d || 1) * force * s * dt; o.vy += (cy - my) / (d || 1) * force * s * dt; }
  o.vx -= o.ox * .7 * dt; o.vy -= o.oy * .7 * dt; const dr = Math.pow(.18, dt); o.vx *= dr; o.vy *= dr; o.ox += o.vx * dt; o.oy += o.vy * dt;
  o.fear = ease(o.fear, s, s > o.fear ? 4 : 1.2, dt); return [hx + o.ox, hy + o.oy];
}
const mk = o => Object.assign({ ox: 0, oy: 0, vx: 0, vy: 0, fear: 0, ph: R(0, 9), beat: R(0, 9) }, o);
const density = Math.max(.5, Math.min(1.2, innerWidth * innerHeight / 750000));
const plank = Array.from({ length: Math.round(170 * density) }, () => mk({ x: Math.random(), y: Math.random(), r: R(.5, 1.9), s: R(.2, 1) }));
function plankton(t, dt, rgbHalo, rgbCore, base) {
  plank.forEach(o => {
    const hx = o.x * W + Math.sin(t * o.s + o.ph) * 16, hy = ((o.y * H - t * 5 * o.s - p * H * 1.4 * o.s) % H + H) % H, q = shy(o, hx, hy, 100, 900, dt), a = (base + p * .3 + o.fear * .5);
    dot(q[0], q[1], o.r * 3, 'rgba(' + rgbHalo + ',' + a * .15 + ')'); dot(q[0], q[1], o.r, 'rgba(' + rgbCore + ',' + a + ')');
  });
}
const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() * .62, r: R(.5, 1.7), p: R(0, 9) }));
function starfield(t, al) { x.globalAlpha = al; stars.forEach(s => dot(s.x * W, s.y * H, s.r * (1 + .3 * Math.sin(t * 2 + s.p)), '#F4FFFC')); x.globalAlpha = 1; }
function ripples(ms, rgb, flat) { pings = pings.filter(q => ms - q.t < 1500); pings.forEach(q => { const a = Math.max(0, (ms - q.t) / 1500); x.beginPath(); x.ellipse(q.x, q.y, 8 + a * 60, (8 + a * 60) * flat, 0, 0, TAU); x.lineWidth = 1.5; x.strokeStyle = 'rgba(' + rgb + ',' + (1 - a) * .6 + ')'; x.stroke(); }); }

/* ================= DAWN (Aurora): sunrise over the sea / northern lights ================= */
const gulls = Array.from({ length: 6 }, () => mk({ fx: Math.random(), fy: R(.1, .38), s: R(.7, 1.2), v: R(14, 30) }));
function gull(a, b, s, t, ph, fear) { const w = Math.sin(t * (5 + fear * 9) + ph) * 7 * s; line([[a - 14 * s, b - w], [a, b + 2 * s], [a + 14 * s, b - w]], 2.2 * s, 'rgba(31,58,95,.7)'); }
function dawnLight(t, dt, ms) {
  const hz = H * .62, sp = cl(p * 1.15);
  x.fillStyle = grad(0, hz, [[0, blend([[132, 120, 178], [255, 214, 170]], sp)], [.6, blend([[238, 152, 164], [255, 198, 152]], sp)], [1, blend([[250, 176, 146], [255, 226, 172]], sp)]]); x.fillRect(0, 0, W, H);
  const sx = W * .5, sy = hz + 60 - sp * hz * .68;
  glow(sx, sy, 460, '255,225,170', .35 + .5 * sp);
  x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * .24 + Math.sin(t * .3 + i) * .02; x.fillStyle = grad(sy, sy - H, [[0, 'rgba(255,236,190,' + .16 * sp + ')'], [1, 'rgba(255,236,190,0)']]); x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + Math.cos(a - .05) * H * 1.4, sy + Math.sin(a - .05) * H * 1.4); x.lineTo(sx + Math.cos(a + .05) * H * 1.4, sy + Math.sin(a + .05) * H * 1.4); x.fill(); } x.restore();
  x.save(); x.beginPath(); x.rect(0, 0, W, hz); x.clip(); dot(sx, sy, 56, blend([[255, 200, 150], [255, 244, 210]], sp)); x.restore();
  for (let i = 0; i < 6; i++) cloud(((i / 6) * W + t * (5 + i) + p * 80) % (W + 200) - 100, H * (.12 + (i * .07) % .3), .5 + (i % 3) * .25, .55, 'rgb(255,232,214)');
  x.fillStyle = grad(hz, H, [[0, blend([[222, 160, 160], [248, 200, 160]], sp)], [.5, blend([[170, 150, 190], [160, 190, 205]], sp)], [1, 'rgb(150,180,205)']]); x.fillRect(0, hz, W, H - hz);
  for (let i = 0; i < 24; i++) { const y = hz + 4 + i * i * .4, w = (30 + i * 9) * (.7 + .3 * Math.sin(t * 1.7 + i * 2.1)) * (.4 + sp * .8); x.fillStyle = 'rgba(255,240,205,' + (.7 - i * .028) * (.3 + sp * .7) + ')'; x.fillRect(sx - w / 2 + Math.sin(t + i) * 12, y, w, 2 + i * .08); }
  wave(hz + H * .1, 7, 110, .7, t, 'rgba(150,170,205,.28)'); wave(hz + H * .2, 10, 150, -.8, t, 'rgba(120,160,195,.3)'); wave(hz + H * .31, 12, 170, .6, t, 'rgba(255,248,238,.4)');
  gulls.forEach(g => { const hx = (g.fx * W + t * g.v) % (W + 80) - 40, hy = g.fy * H + Math.sin(t * .6 + g.ph) * 12 - p * 50, q = shy(g, hx, hy, 140, 900, dt); gull(q[0], q[1], g.s, t, g.ph, g.fear); });
  ripples(ms, '255,250,240', .3);
}
function curtain(y0, amp, rgb, t, k, al, boost) {
  for (let i = 0; i <= W; i += 6) { const f = i / W, top = y0 + Math.sin(f * 5 + t * .35 + k) * amp + Math.sin(f * 13 - t * .6 + k) * amp * .3, h = (110 + 90 * Math.sin(f * 3 + k + t * .25)) * (.55 + boost), near = cl(1 - Math.abs(i - mx) / 260) * (my > 0 ? 1 : 0);
    const g = x.createLinearGradient(0, top, 0, top + h); g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(.35, 'rgba(' + rgb + ',' + al * (1 + near * .8) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(i, top, 7, h); }
}
let shoot = null;
function dawnDark(t, dt, ms) {
  const hz = H * .66, boost = .35 + p * .75;
  x.fillStyle = grad(0, hz, [[0, '#021019'], [1, blend([[6, 38, 56], [10, 60, 78]], p)]]); x.fillRect(0, 0, W, H); starfield(t, 1 - p * .3);
  if (!shoot && Math.random() < dt * .08) shoot = { x: R(.2, .9) * W, y: R(.05, .25) * H, t }; if (shoot) { const a = (t - shoot.t) / .9; if (a > 1) shoot = null; else line([[shoot.x - a * 240, shoot.y + a * 90], [shoot.x - a * 240 + 50, shoot.y + a * 90 - 19]], 2, 'rgba(230,255,250,' + (1 - a) + ')'); }
  x.save(); x.globalCompositeOperation = 'lighter'; curtain(hz * .3, 40, '94,234,212', t, 0, .2, boost); curtain(hz * .38, 55, '143,240,224', t, 2, .15, boost); curtain(hz * .28, 36, '170,140,240', t, 4.5, .12, boost); x.restore();
  x.fillStyle = grad(hz, H, [[0, '#06303f'], [1, '#02101a']]); x.fillRect(0, hz, W, H - hz);
  x.save(); x.beginPath(); x.rect(0, hz, W, H - hz); x.clip(); x.translate(0, 2 * hz); x.scale(1, -1); x.globalAlpha = .3; x.globalCompositeOperation = 'lighter'; curtain(hz * .3, 40, '94,234,212', t, 0, .2, boost); curtain(hz * .38, 55, '143,240,224', t, 2, .15, boost); x.restore();
  for (let i = 0; i < 14; i++) { const y = hz + 8 + i * i * 1.6, a = .22 * (1 - i / 14); line([[0, y], [W, y]], 1, 'rgba(143,240,224,' + a * .35 + ')'); }
  plankton(t, dt, '94,234,212', '170,255,240', .25); ripples(ms, '143,240,224', .3);
}

/* ================= COVE (Study Pod): kelp forest and a gathering school ================= */
const kelp = Array.from({ length: 19 }, (_, i) => ({ x: (i + R(.1, .9)) / 19, h: R(.45, .95), ph: R(0, 9), w: R(5, 10), l: i % 3 }));
const school = Array.from({ length: 26 }, (_, i) => mk({ a: R(0, TAU), r: R(10, 70), i }));
function kelpDraw(t, night, dt) {
  const base = H + 6; kelp.forEach(k => {
    const len = H * (.35 + .5 * k.h * (.75 + p * .35)), pts = [], ax = k.x * W;
    for (let j = 0; j <= 14; j++) { const f = j / 14, y = base - f * len; let px = ax + Math.sin(t * .8 + k.ph + f * 3) * f * 26 + Math.sin(t * .35 + k.ph) * f * 10; const d = Math.hypot(px - mx, y - my); if (d < 150) px += (px - mx) / (d || 1) * (150 - d) * .45 * f; pts.push([px, y]); }
    const col = night ? (k.l === 0 ? 'rgba(14,78,92,.95)' : k.l === 1 ? 'rgba(20,110,120,.8)' : 'rgba(10,60,80,.9)') : (k.l === 0 ? 'rgba(46,140,126,.88)' : k.l === 1 ? 'rgba(80,170,150,.8)' : 'rgba(30,110,120,.9)');
    line(pts, k.w, col); for (let j = 3; j < 14; j += 3) { const q = pts[j]; oval(q[0] + (j % 2 ? 9 : -9), q[1], 9, 3.4, col, j % 2 ? -.5 : .5); }
    if (night) dot(pts[14][0], pts[14][1], 4, 'rgba(143,240,224,.95)'), glow(pts[14][0], pts[14][1], 26, '94,234,212', .35);
  });
}
function fishSchool(t, dt, night) {
  const cx = W * (.5 + Math.sin(t * .13) * .28), cy = H * (.28 + p * .5) + Math.sin(t * .31) * 40;
  school.forEach(f => { f.a += dt * (.5 + f.i % 4 * .1); const hx = cx + Math.cos(f.a) * f.r * 2.2, hy = cy + Math.sin(f.a * 1.3) * f.r * .9, q = shy(f, hx, hy, 130, 2200, dt), dir = Math.sin(f.a + 1.57) > 0 ? 1 : -1, face = Math.abs(f.vx) > 40 ? Math.sign(f.vx) : dir;
    const col = night ? 'rgba(143,240,224,.8)' : 'rgb(244,150,110)'; if (night) glow(q[0], q[1], 16, '94,234,212', .22); oval(q[0], q[1], 8, 3.5, col); x.beginPath(); x.moveTo(q[0] - 7 * face, q[1]); x.lineTo(q[0] - 14 * face, q[1] - 4.5); x.lineTo(q[0] - 14 * face, q[1] + 4.5); x.fill(); dot(q[0] + 4 * face, q[1] - 1, 1.1, night ? '#04141F' : '#1F3A5F'); });
}
function shafts(t, rgb, al) { x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const bx = W * (i + .4) / 8 + Math.sin(t * .3 + i * 2) * 60; x.fillStyle = grad(0, H, [[0, 'rgba(' + rgb + ',' + al * (.7 + .3 * Math.sin(t + i)) + ')'], [1, 'rgba(' + rgb + ',0)']]); x.beginPath(); x.moveTo(bx - 14, 0); x.lineTo(bx + 34, 0); x.lineTo(bx + 190 - p * 60, H); x.lineTo(bx + 20 - p * 60, H); x.fill(); } x.restore(); }
function bubbles(t, rgb) { for (let i = 0; i < 18; i++) { const s = .4 + (i % 5) * .12, y = ((1 - ((i * .137 + t * .03 * s + p * .4) % 1)) * H), xx = (i * 79 % 100) / 100 * W + Math.sin(t * s + i) * 10; x.beginPath(); x.arc(xx, y, 2 + i % 4, 0, TAU); x.lineWidth = 1; x.strokeStyle = 'rgba(' + rgb + ',.35)'; x.stroke(); } }
function coveLight(t, dt, ms) {
  x.fillStyle = grad(0, H, [[0, blend([[150, 220, 214], [88, 180, 196]], p)], [.6, blend([[88, 180, 196], [42, 130, 160]], p)], [1, blend([[44, 128, 150], [20, 90, 120]], p)]]); x.fillRect(0, 0, W, H);
  shafts(t, '255,250,220', .2); bubbles(t, '255,255,255'); x.fillStyle = grad(H * .9, H, [[0, 'rgba(250,215,180,0)'], [1, 'rgba(250,215,180,.85)']]); x.fillRect(0, H * .9, W, H * .1);
  kelpDraw(t, false, dt); fishSchool(t, dt, false); ripples(ms, '255,255,255', 1);
}
function coveDark(t, dt, ms) {
  x.fillStyle = grad(0, H, [[0, blend([[8, 54, 76], [4, 30, 46]], p)], [1, blend([[3, 24, 38], [1, 9, 16]], p)]]); x.fillRect(0, 0, W, H);
  shafts(t, '120,235,225', .07); bubbles(t, '170,245,250'); plankton(t, dt, '94,234,212', '170,255,240', .22);
  kelpDraw(t, true, dt); fishSchool(t, dt, true); ripples(ms, '143,240,224', 1);
}

/* ================= SONAR (Health Display): instrument sweep over water ================= */
const blips = Array.from({ length: 18 }, () => ({ a: R(0, TAU), r: R(.12, .95), v: R(-.05, .05), seen: 0 }));
function sonar(t, dt, ms, dark) {
  const ink = dark ? '94,234,212' : '31,58,95', hot = dark ? '170,255,240' : '232,112,80';
  if (dark) x.fillStyle = grad(0, H, [[0, blend([[4, 44, 64], [2, 22, 34]], p)], [1, '#010a12']]); else x.fillStyle = grad(0, H, [[0, blend([[214, 232, 236], [246, 214, 196]], p)], [1, blend([[198, 222, 232], [226, 196, 190]], p)]]);
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { const y0 = ((i / 9 * H * 1.2 - p * H * .7) % (H * 1.2) + H * 1.2) % (H * 1.2) - H * .1; x.beginPath(); for (let k = 0; k <= W; k += 14) { const y = y0 + Math.sin(k / 170 + i * 1.7 + t * .2) * 26 + Math.sin(k / 61 + i) * 7; k ? x.lineTo(k, y) : x.moveTo(k, y); } x.lineWidth = 1; x.strokeStyle = 'rgba(' + ink + ',.11)'; x.stroke(); }
  const cx = W * .62, cy = H * (.5 - p * .06), Rr = Math.min(W, H) * .62;
  for (let k = 1; k <= 5; k++) { x.beginPath(); x.arc(cx, cy, Rr * k / 5, 0, TAU); x.lineWidth = k === 5 ? 1.6 : 1; x.strokeStyle = 'rgba(' + ink + ',' + (k === 5 ? .3 : .14) + ')'; x.stroke(); }
  for (let d = 0; d < 360; d += 5) { const a = d / 360 * TAU, l = d % 30 ? 6 : 14; line([[cx + Math.cos(a) * Rr, cy + Math.sin(a) * Rr], [cx + Math.cos(a) * (Rr - l), cy + Math.sin(a) * (Rr - l)]], 1, 'rgba(' + ink + ',.3)'); }
  line([[cx - Rr, cy], [cx + Rr, cy]], 1, 'rgba(' + ink + ',.1)'); line([[cx, cy - Rr], [cx, cy + Rr]], 1, 'rgba(' + ink + ',.1)');
  const sw = (t * .7 + p * 6) % TAU; for (let i = 0; i < 46; i++) { x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, Rr, sw - (i + 1) * .028, sw - i * .028); x.fillStyle = 'rgba(' + (dark ? '94,234,212' : '244,150,110') + ',' + (.22 * (1 - i / 46)) + ')'; x.fill(); } line([[cx, cy], [cx + Math.cos(sw) * Rr, cy + Math.sin(sw) * Rr]], 1.6, 'rgba(' + (dark ? '170,255,240' : '232,112,80') + ',.7)');
  blips.forEach(b => { b.a += b.v * dt; const bx = cx + Math.cos(b.a) * b.r * Rr, by = cy + Math.sin(b.a) * b.r * Rr, diff = ((sw - b.a) % TAU + TAU) % TAU; if (diff < .06) b.seen = 1; b.seen = Math.max(0, b.seen - dt * .33); let k = b.seen; pings.forEach(q => { const age = Math.max(0, (ms - q.t) / 1500), d = Math.hypot(bx - q.x, by - q.y); if (Math.abs(d - age * 220) < 24) k = 1; });
    if (k > .02) { glow(bx, by, 26, hot, .5 * k); dot(bx, by, 3.2, 'rgba(' + hot + ',' + k + ')'); x.beginPath(); x.arc(bx, by, 9 + (1 - k) * 12, 0, TAU); x.lineWidth = 1; x.strokeStyle = 'rgba(' + hot + ',' + k * .6 + ')'; x.stroke(); } });
  pings = pings.filter(q => ms - q.t < 1500); pings.forEach(q => { const a = Math.max(0, (ms - q.t) / 1500); x.beginPath(); x.arc(q.x, q.y, a * 220, 0, TAU); x.lineWidth = 1.5; x.strokeStyle = 'rgba(' + ink + ',' + (1 - a) * .5 + ')'; x.stroke(); });
  if (dark) plankton(t, dt, '94,234,212', '170,255,240', .12);
}

/* ================= SHELLS (Tape Dispenser): spiral shells drifting in a tide pool / the deep ================= */
const shells = Array.from({ length: 11 }, (_, i) => mk({ x: Math.random(), y: Math.random(), z: [.5, .9, 1.35][i % 3], rot: R(0, TAU), spin: R(-.25, .25), v: R(5, 14) }));
function nautilus(a, b, s, rot, dark, fear, t) {
  const bb = .1255, A = 62 * s / Math.exp(4 * Math.PI * bb), P = th => [A * Math.exp(bb * th) * Math.cos(th), A * Math.exp(bb * th) * Math.sin(th)];
  x.save(); x.translate(a, b); x.rotate(rot);
  if (dark) glow(0, 0, 90 * s, '94,234,212', .16 + fear * .25);
  x.beginPath(); for (let th = 0; th <= 4 * Math.PI; th += .12) { const q = P(th); th ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); } for (let th = 4 * Math.PI; th >= 0; th -= .12) { const q = P(th - TAU); x.lineTo(q[0], q[1]); } x.closePath();
  x.fillStyle = dark ? grad(-60 * s, 60 * s, [[0, 'rgba(20,100,120,.92)'], [1, 'rgba(8,48,70,.95)']]) : grad(-60 * s, 60 * s, [[0, 'rgb(253,226,206)'], [1, 'rgb(244,165,130)']]); x.fill();
  x.lineWidth = 1.4; x.strokeStyle = dark ? 'rgba(143,240,224,.75)' : 'rgba(31,58,95,.55)'; x.stroke();
  for (let th = 2 * Math.PI; th < 4 * Math.PI; th += .42) { const i = P(th - TAU), o = P(th); line([i, o], 1, dark ? 'rgba(143,240,224,.45)' : 'rgba(31,58,95,.3)'); }
  if (dark) { const o = P(4 * Math.PI); for (let k = -3; k <= 3; k++) line([[o[0], o[1]], [o[0] + 10 * s, o[1] + k * 5 * s + Math.sin(t * 2 + k) * 4], [o[0] + 22 * s, o[1] + k * 8 * s + Math.sin(t * 2.4 + k) * 7]], 1.6, 'rgba(143,240,224,.55)'); }
  x.restore();
}
function shellsLight(t, dt, ms) {
  x.fillStyle = grad(0, H, [[0, blend([[253, 230, 210], [248, 214, 200]], p)], [.5, 'rgb(246,212,198)'], [1, blend([[200, 226, 232], [168, 208, 222]], p)]]); x.fillRect(0, 0, W, H);
  x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { x.beginPath(); for (let k = 0; k <= W; k += 16) { const y = (i + .5) / 16 * H + Math.sin(k / 90 + t * .5 + i * 1.3) * 22 + Math.sin(k / 37 - t * .4 + i) * 8; k ? x.lineTo(k, y) : x.moveTo(k, y); } x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.1)'; x.stroke(); } x.restore();
  shellLayer(t, dt, false); ripples(ms, '255,255,255', .35);
}
function shellsDark(t, dt, ms) {
  x.fillStyle = grad(0, H, [[0, blend([[6, 48, 68], [3, 26, 40]], p)], [1, blend([[3, 22, 34], [1, 8, 14]], p)]]); x.fillRect(0, 0, W, H);
  plankton(t, dt, '94,234,212', '170,255,240', .2); shellLayer(t, dt, true); ripples(ms, '143,240,224', .35);
}
function shellLayer(t, dt, dark) {
  shells.slice().sort((a, b) => a.z - b.z).forEach(o => { const hx = ((o.x * W + t * o.v * o.z) % (W + 240) + W + 240) % (W + 240) - 120, hy = ((o.y * H - p * H * .9 * o.z) % (H + 200) + H + 200) % (H + 200) - 100 + Math.sin(t * .4 + o.ph) * 14, q = shy(o, hx, hy, 150 * o.z, 1100, dt); o.rot += (o.spin + o.fear * 2.2 * Math.sign(o.spin || 1)) * dt; x.globalAlpha = o.z < 1 ? .7 : 1; nautilus(q[0], q[1], o.z, o.rot, dark, o.fear, t); x.globalAlpha = 1; });
}

/* ================= HARBOR (Pitch Film): a lighthouse and its beam ================= */
const boats = Array.from({ length: 3 }, (_, i) => mk({ fx: (i + .5) / 3, s: R(.8, 1.2), v: R(5, 11) }));
function lighthouse(lx, ly, dark) { x.fillStyle = dark ? '#031722' : '#2A3C5E'; x.beginPath(); x.moveTo(lx - 150, H + 4); x.quadraticCurveTo(lx - 90, ly + 110, lx - 22, ly + 96); x.lineTo(lx + 100, ly + 100); x.lineTo(lx + 160, H + 4); x.fill();
  x.beginPath(); x.moveTo(lx - 18, ly + 100); x.lineTo(lx - 10, ly); x.lineTo(lx + 10, ly); x.lineTo(lx + 18, ly + 100); x.fillStyle = dark ? '#0A2A3C' : '#F6E9DC'; x.fill(); for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(lx - 17 + k * .5, ly + 18 + k * 30); x.lineTo(lx + 17 - k * .5, ly + 18 + k * 30); x.lineTo(lx + 16 - k * .5, ly + 34 + k * 30); x.lineTo(lx - 16 + k * .5, ly + 34 + k * 30); x.fillStyle = dark ? '#0F3A50' : '#E0694A'; x.fill(); }
  x.fillStyle = dark ? '#0F3A50' : '#2A3C5E'; x.fillRect(lx - 14, ly - 12, 28, 12); x.beginPath(); x.moveTo(lx - 16, ly - 12); x.lineTo(lx, ly - 30); x.lineTo(lx + 16, ly - 12); x.fill(); x.fillStyle = '#FFF2B8'; x.fillRect(lx - 9, ly - 10, 18, 9); }
let beamA = Math.PI, aimed = 0;
function beam(lx, ly, dt, t, dark) {
  const live = performance.now() - lastMove < 2800 && mx > 0; aimed = ease(aimed, live ? 1 : 0, 2, dt);
  const sweep = Math.PI + Math.sin(t * .35) * .55 - p * .1, aim = Math.atan2(my - ly, mx - lx), target = sweep + (((aim - sweep + Math.PI * 3) % TAU) - Math.PI) * aimed; beamA = target;
  const len = Math.max(W, H) * 1.6, half = .05 + .06 * (1 - aimed * .4); glow(lx, ly - 4, 150, '255,240,180', dark ? .55 : .35);
  x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(lx, ly - 4, 10, lx, ly - 4, len); g.addColorStop(0, 'rgba(255,244,190,' + (dark ? .6 : .38) + ')'); g.addColorStop(.5, 'rgba(255,236,170,' + (dark ? .18 : .1) + ')'); g.addColorStop(1, 'rgba(255,236,170,0)'); x.fillStyle = g;
  x.beginPath(); x.moveTo(lx, ly - 4); x.lineTo(lx + Math.cos(beamA - half) * len, ly - 4 + Math.sin(beamA - half) * len); x.lineTo(lx + Math.cos(beamA + half) * len, ly - 4 + Math.sin(beamA + half) * len); x.fill(); x.restore();
}
function sailboat(a, b, s, t, dark, fear) { x.save(); x.translate(a, b + Math.sin(t * 1.3 + a) * 3); x.rotate(Math.sin(t * .9 + a) * .05 + fear * .2); x.scale(s, s); x.fillStyle = dark ? '#03121c' : '#243B5E'; x.beginPath(); x.moveTo(-22, 0); x.lineTo(24, 0); x.lineTo(16, 9); x.lineTo(-14, 9); x.fill(); x.fillStyle = dark ? '#0B2D40' : '#FFF4E6'; x.beginPath(); x.moveTo(0, -4); x.lineTo(0, -38); x.lineTo(19, -4); x.fill(); x.beginPath(); x.moveTo(-3, -4); x.lineTo(-3, -30); x.lineTo(-18, -4); x.fillStyle = dark ? '#082231' : '#F4A582'; x.fill(); x.restore(); }
function harborLight(t, dt, ms) {
  const hz = H * .64, lx = W * .9, ly = H * .52 - p * 0; const dusk = cl(p * 1.1);
  x.fillStyle = grad(0, hz, [[0, blend([[252, 196, 150], [150, 120, 178]], dusk)], [.7, blend([[255, 214, 160], [238, 150, 160]], dusk)], [1, blend([[255, 232, 180], [250, 176, 140]], dusk)]]); x.fillRect(0, 0, W, H);
  const sx = W * .3, sy = hz - 40 + dusk * 70; glow(sx, sy, 380, '255,225,160', .6); x.save(); x.beginPath(); x.rect(0, 0, W, hz); x.clip(); dot(sx, sy, 48, 'rgb(255,238,190)'); x.restore();
  for (let i = 0; i < 6; i++) cloud(((i / 6) * W + t * (4 + i)) % (W + 200) - 100, H * (.1 + (i * .06) % .28), .5 + (i % 3) * .25, .6, 'rgb(255,226,206)');
  x.fillStyle = grad(hz, H, [[0, blend([[236, 176, 150], [150, 130, 175]], dusk)], [1, blend([[160, 175, 205], [120, 140, 185]], dusk)]]); x.fillRect(0, hz, W, H - hz);
  for (let i = 0; i < 18; i++) { const y = hz + 4 + i * i * .5, w = (30 + i * 12) * (.7 + .3 * Math.sin(t * 1.7 + i * 2)); x.fillStyle = 'rgba(255,236,190,' + (.55 - i * .028) + ')'; x.fillRect(sx - w / 2 + Math.sin(t + i) * 10, y, w, 2 + i * .08); }
  wave(hz + H * .09, 7, 110, .7, t, 'rgba(120,130,175,.3)'); wave(hz + H * .22, 10, 150, -.8, t, 'rgba(110,140,185,.3)');
  boats.forEach(b => { const hx = ((b.fx * W + t * b.v + p * 140) % (W + 120) + W + 120) % (W + 120) - 60, q = shy(b, hx, hz + H * .1 + b.s * 40, 140, 600, dt); sailboat(q[0], q[1], b.s, t, false, b.fear); });
  lighthouse(lx, ly, false); beam(lx, ly - 20, dt, t, false); ripples(ms, '255,250,240', .3);
  const v = x.createRadialGradient(W / 2, H / 2, H * .5, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(60,30,50,0)'); v.addColorStop(1, 'rgba(60,30,50,.22)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
}
function harborDark(t, dt, ms) {
  const hz = H * .64, lx = W * .9, ly = H * .52;
  x.fillStyle = grad(0, hz, [[0, '#020D16'], [1, blend([[8, 44, 62], [12, 62, 82]], p)]]); x.fillRect(0, 0, W, H); starfield(t, 1);
  const my2 = H * (.16 + p * .18); glow(W * .22, my2, 130, '200,235,255', .3); dot(W * .22, my2, 24, '#EAF6FF'); dot(W * .22 + 9, my2 - 5, 21, '#071C2A');
  for (let i = 0; i < 5; i++) { const a = beamA, bx = ((i / 5) * W + t * (3 + i)) % (W + 240) - 120, by = H * (.12 + (i * .06) % .3), da = Math.abs(((Math.atan2(by - (ly - 20), bx - lx) - a + Math.PI * 3) % TAU) - Math.PI), lit = cl(1 - da / .3); cloud(bx, by, .8 + (i % 3) * .3, .22 + lit * .5, lit > .3 ? 'rgb(190,225,235)' : 'rgb(20,60,80)'); }
  x.fillStyle = grad(hz, H, [[0, '#06303f'], [1, '#02101a']]); x.fillRect(0, hz, W, H - hz);
  wave(hz + H * .09, 6, 110, .7, t, 'rgba(94,234,212,.1)'); wave(hz + H * .22, 9, 150, -.8, t, 'rgba(94,234,212,.1)'); wave(hz + H * .36, 12, 180, .6, t, 'rgba(10,50,70,.5)');
  boats.forEach(b => { const hx = ((b.fx * W + t * b.v * .5 + p * 120) % (W + 120) + W + 120) % (W + 120) - 60, q = shy(b, hx, hz + H * .1 + b.s * 40, 140, 600, dt); sailboat(q[0], q[1], b.s, t, true, b.fear); });
  lighthouse(lx, ly, true); beam(lx, ly - 20, dt, t, true); plankton(t, dt, '94,234,212', '170,255,240', .1); ripples(ms, '143,240,224', .3);
}

/* ---------- loop ---------- */
const scenes = { dawn: [dawnLight, dawnDark], cove: [coveLight, coveDark], sonar: [(t, dt, ms) => sonar(t, dt, ms, false), (t, dt, ms) => sonar(t, dt, ms, true)], shells: [shellsLight, shellsDark], harbor: [harborLight, harborDark] };
const pick = scenes[SC] || scenes.dawn;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let prev = 0;
function frame(ms) {
  const t = still ? 0 : ms / 1000, dt = still ? 0 : Math.max(0, Math.min(.05, (ms - prev) / 1000)); prev = ms;
  const goal = cl(scrollY / Math.max(1, document.documentElement.scrollHeight - H)); p = still ? goal : ease(p, goal, 7, dt);
  pick[isDark() ? 1 : 0](t, dt, ms);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
