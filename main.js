// PracVerse v3: the class textbook edition. Scroll-scrubbed with anime.js v4.
import { animate, createTimeline, stagger } from 'https://cdn.jsdelivr.net/npm/animejs@4/+esm';

window.__pvReady = true;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduced) document.body.classList.add('reduced');
const SVGNS = 'http://www.w3.org/2000/svg';

/* ------------------------------------------------------------
   The volume: one timeline (10 000 units), scrubbed by scroll
   ------------------------------------------------------------ */
const stage = $('#stage'), book = $('#book'), zoom = $('#zoom'), trails = $('#trails');
const P = { trainer: $('#pTrainer'), jet: $('#pJet'), paper1: $('#pPaper1'), paper2: $('#pPaper2'), drone: $('#pDrone') };
let tl = null;

function build() {
  if (tl) tl.revert();
  const vw = innerWidth, vh = innerHeight;
  const W = book.offsetWidth / 2, H = book.offsetHeight;
  const mobile = vw < 720;
  const k = mobile ? 0.82 : 0.76;            // the book steps back while the aircraft leave it
  const Wk = W * k, Hk = H * k, by = mobile ? -H * 0.1 : 0;
  const R = (fx, fy) => ({ x: Wk * fx, y: by - Hk / 2 + fy * Hk });   // point on the right page

  // where each aircraft starts (on the page) and where it ends up
  const org = { trainer: R(0.5, 0.42), jet: R(0.45, 0.2), paper1: R(0.8, 0.86), paper2: R(0.75, 0.86), drone: { x: 0, y: by + Hk * 0.1 } };
  let fin;
  if (mobile) {
    const gx = Math.min(vw * 0.27, 105), y1 = by + Hk / 2 + 62, y2 = y1 + 92;
    fin = { trainer: { x: gx, y: y1 }, jet: { x: -gx, y: y1 }, drone: { x: -gx * 0.85, y: y2 }, paper1: { x: gx * 0.85, y: y2 } };
  } else {
    const sx = Wk + (vw / 2 - Wk) / 2;
    fin = { trainer: { x: sx, y: -Hk * 0.2 }, jet: { x: -sx, y: -Hk * 0.2 }, drone: { x: -sx, y: Hk * 0.27 }, paper1: { x: sx, y: Hk * 0.25 } };
  }
  fin.paper2 = { x: vw * 0.62, y: -vh * 0.75 };   // this one glides away off screen

  // each flight: rise off the page, arc through a high point, settle
  const plan = {
    trainer: { dir: 1, t: 5200, rise: 650, d1: 700, d2: 700, s: [0.45, 0.75, 1], up: -14, trail: true },
    jet:     { dir: -1, t: 5450, rise: 650, d1: 700, d2: 700, s: [0.4, 0.7, 1], up: 12, trail: true },
    paper1:  { dir: 1, t: 5350, rise: 600, d1: 600, d2: 800, s: [0.3, 0.75, 1], up: -10, trail: true },
    paper2:  { dir: 1, t: 5750, rise: 600, d1: 900, d2: 1300, s: [0.3, 0.7, 0.85], up: -16, trail: false },
    drone:   { dir: 1, t: 5400, rise: 800, d1: 600, d2: 700, s: [0.4, 0.8, 1], up: 0, trail: false },
  };
  trails.innerHTML = '';
  const routes = {};
  for (const n in plan) {
    const o = org[n], f = fin[n];
    const r = { x: o.x, y: o.y - Hk * (n === 'drone' ? 0.3 : 0.1) };
    const m = n === 'drone'
      ? { x: (r.x + f.x) / 2, y: r.y - Hk * 0.05 }
      : { x: (r.x + f.x) / 2, y: Math.min(r.y, f.y) - Hk * (n.startsWith('paper') ? 0.15 : 0.16) };
    routes[n] = { o, r, m, f };
    if (plan[n].trail) {
      const c = { x: 2 * m.x - (r.x + f.x) / 2, y: 2 * m.y - (r.y + f.y) / 2 };
      const p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('d', `M${r.x} ${r.y} Q${c.x} ${c.y} ${f.x} ${f.y}`);
      p.setAttribute('pathLength', '1');
      p.dataset.n = n;
      trails.append(p);
    }
  }

  tl = createTimeline({ autoplay: false, defaults: { ease: 'inOutSine' } });

  // the closed book, turned to show its thickness
  tl.set(book, { x: -W / 2, y: 0, rotateX: 18, rotateY: -28, rotateZ: 2, scale: 0.9 }, 0)
    .set('#cover', { rotateY: 0, translateZ: 1 }, 0)
    .set(zoom, { x: 0, scale: 1 }, 0)
    .set(Object.values(P), { x: 0, y: 0, opacity: 0, rotate: 0 }, 0)
    .set('#paperFade', { opacity: 0 }, 0);

  // captions
  tl.add('.c1', { opacity: [1, 0], y: [0, -18], duration: 500 }, 1400)
    .add('.c2', { opacity: [0, 1], y: [18, 0], duration: 600 }, 2300)
    .add('.c2', { opacity: [1, 0], y: [0, -18], duration: 500 }, 4700)
    .add('.c3', { opacity: [0, 1], y: [18, 0], duration: 600 }, 5300)
    .add('.c3', { opacity: [1, 0], y: [0, -18], duration: 500 }, 8300)
    .add('#cue', { opacity: [1, 0], duration: 400 }, 300);

  // turn the book to face the reader
  tl.add(book, { rotateX: [18, 7], rotateY: [-28, 0], rotateZ: [2, 0], scale: [0.9, 1], duration: 2000, ease: 'inOutQuad' }, 300);

  // open the cover, with light and shadow following it
  const O = 2200, OD = 2400;
  tl.add('#cover', { rotateY: [0, -180], duration: OD, ease: 'inOutCubic' }, O)
    .add(book, { x: [-W / 2, 0], duration: OD, ease: 'inOutCubic' }, O)
    .add('#shadeF', { opacity: [0, 0.45], duration: OD / 2, ease: 'inQuad' }, O)
    .add('#shadeB', { opacity: [0.5, 0], duration: OD / 2, ease: 'outQuad' }, O + OD / 2)
    .add('#cast', { opacity: [0, 0.5], duration: OD * 0.4 }, O)
    .add('#cast', { opacity: [0.5, 0], duration: OD * 0.5 }, O + OD * 0.45)
    .add('.toc ol li', { opacity: [0, 1], x: [-8, 0], duration: 500, delay: stagger(60) }, O + OD * 0.7)
    // the textbook figure draws itself
    .add('#diag .d-plane path', { strokeDashoffset: [1, 0], duration: 700, delay: stagger(90) }, 3300)
    .add('#diag .d-force path', { strokeDashoffset: [1, 0], duration: 500, delay: stagger(110) }, 3900)
    .add('#diag text', { opacity: [0, 1], duration: 300, delay: stagger(110) }, 4200)
    .add('#folds path', { strokeDashoffset: [1, 0], duration: 600, delay: stagger(120) }, 4100);

  // the book steps back; the aircraft lift off the page and fly
  tl.add(book, { scale: [1, k], y: [0, by], duration: 900, ease: 'inOutQuad' }, 4600)
    .add('#diag .d-plane', { opacity: [1, 0.25], duration: 400 }, 5200)
    .add('#folds', { opacity: [1, 0.3], duration: 400 }, 5350);
  for (const n in plan) {
    const el = P[n], c = plan[n], { o, r, m, f } = routes[n], d = c.dir;
    tl.add(el, { x: [o.x, r.x], y: [o.y, r.y], scaleX: [d * c.s[0] * 0.6, d * c.s[0]], scaleY: [c.s[0] * 0.6, c.s[0]], opacity: [0, 1], rotate: [0, c.up * 0.5], duration: c.rise, ease: 'outCubic' }, c.t)
      .add(el, { x: [r.x, m.x], y: [r.y, m.y], scaleX: [d * c.s[0], d * c.s[1]], scaleY: [c.s[0], c.s[1]], rotate: [c.up * 0.5, c.up], duration: c.d1, ease: 'inSine' }, c.t + c.rise)
      .add(el, { x: [m.x, f.x], y: [m.y, f.y], scaleX: [d * c.s[1], d * c.s[2]], scaleY: [c.s[1], c.s[2]], rotate: [c.up, n === 'paper2' ? c.up : 0], duration: c.d2, ease: 'outSine' }, c.t + c.rise + c.d1);
    if (c.trail) tl.add(trails.querySelector(`[data-n="${n}"]`), { strokeDashoffset: [1, 0], duration: c.d1 + c.d2, ease: 'inOutSine' }, c.t + c.rise);
  }
  tl.add(trails, { opacity: [1, 0], duration: 900 }, 7600);

  // into the page: the aircraft recede and the reader enters the chapter
  const Z = 8400, s = mobile ? 7 : 5.5;
  tl.add(Object.values(P), { opacity: 0, duration: 600 }, Z)
    .add(book, { scale: [k, 1], y: [by, 0], duration: 700 }, Z)
    .add(zoom, { x: [0, -s * W / 2], scale: [1, s], duration: 1500, ease: 'inCubic' }, Z + 200)
    .add('#paperFade', { opacity: [0, 1], duration: 500, ease: 'linear' }, Z + 1200)
    .add({}, { duration: 300 }, Z + 1700);

  render(true);
}

/* scroll → timeline, smoothed and frame-rate independent */
let current = 0, lastT = performance.now();
window.__pv = { get progress() { return current; } };   // read-only, for testing
const nav = $('#nav');
function progress() {
  const max = stage.offsetHeight - innerHeight;
  return max <= 0 ? 1 : Math.min(1, Math.max(0, (scrollY - stage.offsetTop) / max));
}
function render(force) {
  if (!tl) return;
  if (reduced) { tl.seek(7600); return; }
  const target = progress(), t = performance.now(), dt = Math.min(1, (t - lastT) / 1000); lastT = t;
  current = force ? target : current + (target - current) * (1 - Math.exp(-dt * 7));
  if (Math.abs(target - current) < 0.0003) current = target;
  tl.seek(current * tl.duration);
}
function frame() {
  const docMax = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.transform = `scaleX(${docMax > 0 ? scrollY / docMax : 0})`;
  const pastHero = scrollY > stage.offsetTop + stage.offsetHeight - innerHeight * 1.05;
  nav.classList.toggle('solid', pastHero || (!reduced && current > 0.93));
  render(false);
  requestAnimationFrame(frame);
}

/* ------------------------------------------------------------
   Chapters: headings rise line by line, the rest fades up
   ------------------------------------------------------------ */
function splitWords(el) {
  const out = [];
  const wrap = (text, tag) => text.split(/(\s+)/).forEach(w => {
    if (!w) return;
    if (/^\s+$/.test(w)) { out.push(' '); return; }
    const inner = tag ? `<${tag}>${w}</${tag}>` : w;
    out.push(`<span class="mask" style="display:inline-block;vertical-align:top"><span style="display:inline-block">${inner}</span></span>`);
  });
  el.childNodes.forEach(n => {
    if (n.nodeType === 3) wrap(n.textContent);
    else wrap(n.textContent, n.tagName.toLowerCase());
  });
  el.setAttribute('aria-label', el.textContent);
  el.innerHTML = out.join('');
  $$('.mask', el).forEach(m => m.setAttribute('aria-hidden', 'true'));
}

function revealOne(el, i) {
  if (el.hasAttribute('data-split')) {
    animate($$('.mask > span', el), { y: ['105%', '0%'], duration: 900, delay: stagger(45, { start: i * 60 }), ease: 'outQuart' });
    return;
  }
  animate(el, { opacity: [0, 1], y: [26, 0], duration: 900, delay: i * 80, ease: 'outQuart', onComplete: () => { el.style.transform = ''; } });
  if (el.matches('.alloc-row')) animate($$('.bars > div', el), { scaleX: [0, 1], duration: 1100, delay: stagger(140, { start: 200 + i * 80 }), ease: 'inOutQuart' });
  if (el.matches('.runhead')) el.style.borderBottomColor = '';
}

function initReveals() {
  const splits = $$('[data-split]');
  if (!reduced) splits.forEach(splitWords);
  const els = [...$$('[data-reveal]'), ...(reduced ? [] : splits)];
  if (reduced) { els.forEach(e => e.style.opacity = 1); return; }
  splits.forEach(s => $$('.mask > span', s).forEach(sp => sp.style.transform = 'translateY(105%)'));
  $$('.bars > div').forEach(b => b.style.transform = 'scaleX(0)');
  let pending = els, queued = false;
  const check = () => {
    queued = false;
    const vh = innerHeight, now = [];
    pending = pending.filter(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0) { // already passed: show at once
        el.style.opacity = 1; el.style.transform = '';
        $$('.mask > span, .bars > div', el).forEach(x => x.style.transform = 'none');
        return false;
      }
      if (r.top < vh * 0.88) { now.push(el); return false; }
      return true;
    });
    now.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).forEach(revealOne);
    if (!pending.length) removeEventListener('scroll', onScroll);
  };
  const onScroll = () => { if (!queued) { queued = true; setTimeout(check, 60); } };
  addEventListener('scroll', onScroll, { passive: true });
  check();
}

function initCounters() {
  const nums = $$('[data-count]');
  const run = (el) => {
    const end = +el.dataset.count, suffix = el.dataset.suffix || '';
    if (reduced) return;
    const o = { v: 0 };
    animate(o, { v: end, duration: 2200, ease: 'outExpo', onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-IN') + suffix; } });
  };
  let done = false;
  const check = () => {
    if (done) return;
    const r = $('#stats').getBoundingClientRect();
    if (r.top < innerHeight * 0.85 && r.bottom > 0) { done = true; nums.forEach(run); removeEventListener('scroll', check); }
  };
  addEventListener('scroll', check, { passive: true });
  check();
}

/* nav menu + correspondence form */
function initNav() {
  const btn = $('#menuBtn'), menu = $('#menu');
  btn.addEventListener('click', () => { const o = menu.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
  $$('a', menu).forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }));
}
function initForm() {
  const f = $('#letter'), err = $('#formErr');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const miss = [];
    if (!d.name.trim()) miss.push(['f-name', 'your name']);
    if (!d.org.trim()) miss.push(['f-org', 'your school or organisation']);
    if (miss.length) { err.textContent = 'Please add ' + miss.map(m => m[1]).join(' and ') + '.'; document.getElementById(miss[0][0]).focus(); return; }
    err.textContent = '';
    const body = `Name: ${d.name}\nSchool / organisation: ${d.org}\nRole: ${d.role}\nTelephone: ${d.phone}\n\n${d.msg}`;
    location.href = `mailto:contact@pracverse.com?subject=${encodeURIComponent('Enquiry: ' + d.org)}&body=${encodeURIComponent(body)}`;
  });
}

function boot() {
  build();
  initReveals();
  initCounters();
  initNav();
  initForm();
  requestAnimationFrame(frame);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 180); });
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else boot();
