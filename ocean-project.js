/* Project pages: side rail (built from the page's own headings), image reveal, parallax, enlarge, flip cards. */
(() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const body = document.querySelector('.pp-body'), rail = document.getElementById('rail');
if (!body) return;

/* ---- side rail: always matches the page, nothing to maintain by hand ---- */
const secs = [...body.querySelectorAll(':scope > section')];
const label = s => {
  const e = s.querySelector('.eyebrow'), h = s.querySelector('h2,h1');
  let t = e ? e.textContent.split(' · ')[0].trim() : '';
  if (!t || t.length > 34) t = (h ? h.textContent : t).trim();
  return t;
};
secs.forEach((s, i) => { if (!s.id) s.id = i ? 'sec-' + i : 'overview'; });
const title = (body.querySelector('h1') || {}).textContent || document.title;
const next = document.querySelector('.next a.strong');
rail.innerHTML = '<p class="rt">' + title.replace(/</g, '&lt;') + '</p><ol>' +
  secs.map((s, i) => '<li><a href="#' + s.id + '">' + (i === 0 ? 'Overview' : label(s).replace(/</g, '&lt;')) + '</a></li>').join('') +
  '</ol><div class="rx"><a href="ocean.html#projects">← All projects</a>' + (next ? '<a href="' + next.getAttribute('href') + '">' + next.textContent.replace(/^Next:\s*/, 'Next: ') + '</a>' : '') + '</div>';
const links = [...rail.querySelectorAll('ol a')];
const setOn = id => links.forEach(a => { const on = a.getAttribute('href') === '#' + id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
let cur = secs[0].id; setOn(cur);
function spy() {
  const mid = innerHeight * .35; let best = secs[0].id;
  for (const s of secs) { if (s.getBoundingClientRect().top <= mid) best = s.id; }
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) best = secs[secs.length - 1].id;
  if (best !== cur) { cur = best; setOn(cur); const a = links.find(l => l.classList.contains('on')); if (a && rail.scrollHeight > rail.clientHeight) a.scrollIntoView({ block: 'nearest' }); }
}
addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy); spy();

/* ---- enlarge: any image in the page body, plus the corner button on flip cards ---- */
const lb = document.createElement('div');
lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Enlarged image');
lb.innerHTML = '<button class="x" aria-label="Close">×</button><button class="pv" aria-label="Previous image">‹</button><button class="nx" aria-label="Next image">›</button><img alt=""><p></p>';
document.body.appendChild(lb);
const lbImg = lb.querySelector('img'), lbCap = lb.querySelector('p');
let list = [], idx = 0, opener = null;
const zoomables = () => [...body.querySelectorAll('.photo img,.fig img,.phones img,figure img,.flip .front img')].filter((v, i, a) => a.indexOf(v) === i);
function show(i) {
  idx = (i + list.length) % list.length; const im = list[idx];
  lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt || '';
  const f = im.closest('figure'), fc = f && f.querySelector('figcaption'), cap = im.closest('.flip') && im.closest('.flip').querySelector('.cap');
  lbCap.textContent = (fc && fc.textContent) || (cap && cap.firstChild && cap.firstChild.textContent) || im.alt || '';
  lb.querySelector('.pv').style.display = lb.querySelector('.nx').style.display = list.length > 1 ? '' : 'none';
}
function open(im, from) { list = zoomables(); show(Math.max(0, list.indexOf(im))); opener = from || im; lb.classList.add('open'); document.documentElement.style.overflow = 'hidden'; lb.querySelector('.x').focus(); }
function close() { lb.classList.remove('open'); document.documentElement.style.overflow = ''; if (opener) opener.focus(); }
lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('x')) close(); else if (e.target.classList.contains('pv')) show(idx - 1); else if (e.target.classList.contains('nx')) show(idx + 1); });
addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(idx - 1); else if (e.key === 'ArrowRight') show(idx + 1); else if (e.key === 'Tab') { e.preventDefault(); lb.querySelector('.x').focus(); } });
zoomables().filter(im => !im.closest('.flip')).forEach(im => {
  im.classList.add('zoomable'); im.tabIndex = 0; im.setAttribute('role', 'button'); im.setAttribute('aria-label', 'Enlarge image: ' + (im.alt || 'image'));
  im.addEventListener('click', () => open(im));
  im.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(im); } });
});

/* ---- flip cards ---- */
document.querySelectorAll('.flip').forEach(f => {
  const hit = f.querySelector('.flip-hit'), zoom = f.querySelector('.flip-zoom'), again = f.querySelector('.again'), front = f.querySelector('.front'), back = f.querySelector('.back');
  const set = on => { f.classList.toggle('on', on); hit.setAttribute('aria-expanded', on); front.inert = on; back.inert = !on; if (!on) hit.focus(); };
  back.inert = true;
  hit.addEventListener('click', () => set(true));
  if (again) again.addEventListener('click', () => set(false));
  back.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  if (zoom) zoom.addEventListener('click', e => { e.stopPropagation(); const im = f.querySelector('.front img'); if (im) open(im, zoom); });
  f.querySelectorAll('.back a').forEach(a => a.addEventListener('click', () => set(false)));
});

/* ---- motion: images rise into view, photos drift slightly as you scroll ---- */
const targets = [...body.querySelectorAll('.photo,.fig,.phones,.videoframe,.flip,figure')].filter(e => !e.closest('.flip') || e.classList.contains('flip'));
const px = [...body.querySelectorAll('.photo')].filter(p => !p.closest('.flip') && p.querySelector('img'));
if (!still && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  targets.forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = (el.classList.contains('flip') ? (Array.prototype.indexOf.call(el.parentNode.children, el) * 80) : 0) + 'ms'; io.observe(el); });
  px.forEach(p => p.classList.add('px'));
  let tick = false;
  const drift = () => { tick = false; px.forEach(p => { const r = p.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return; const c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; p.style.setProperty('--py', Math.max(-1, Math.min(1, c)) * -14 + 'px'); }); };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(drift); } }, { passive: true }); drift();
}
})();
