// PracVerse v4: The Living Textbook Edition. Scroll-scrubbed + interactive labs with anime.js v4.
import { animate, createTimeline, stagger } from 'https://cdn.jsdelivr.net/npm/animejs@4/+esm';

window.__pvReady = true;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduced) document.body.classList.add('reduced');
const SVGNS = 'http://www.w3.org/2000/svg';

/* ------------------------------------------------------------
   1. The Living Volume: scroll-scrubbed 3D textbook timeline
   ------------------------------------------------------------ */
const stage = $('#stage'), book = $('#book'), zoom = $('#zoom'), trails = $('#trails');
const P = { trainer: $('#pTrainer'), jet: $('#pJet'), paper1: $('#pPaper1'), paper2: $('#pPaper2'), drone: $('#pDrone') };
let tl = null;

function build() {
  if (tl) tl.revert();
  const vw = innerWidth, vh = innerHeight;
  const W = book.offsetWidth / 2, H = book.offsetHeight;
  const mobile = vw < 720;
  const k = mobile ? 0.82 : 0.76;
  const Wk = W * k, Hk = H * k, by = mobile ? -H * 0.1 : 0;
  const R = (fx, fy) => ({ x: Wk * fx, y: by - Hk / 2 + fy * Hk });

  const org = { trainer: R(0.5, 0.42), jet: R(0.45, 0.2), paper1: R(0.8, 0.86), paper2: R(0.75, 0.86), drone: { x: 0, y: by + Hk * 0.1 } };
  let fin;
  if (mobile) {
    const gx = Math.min(vw * 0.27, 105), y1 = by + Hk / 2 + 62, y2 = y1 + 92;
    fin = { trainer: { x: gx, y: y1 }, jet: { x: -gx, y: y1 }, drone: { x: -gx * 0.85, y: y2 }, paper1: { x: gx * 0.85, y: y2 } };
  } else {
    const sx = Wk + (vw / 2 - Wk) / 2;
    fin = { trainer: { x: sx, y: -Hk * 0.2 }, jet: { x: -sx, y: -Hk * 0.2 }, drone: { x: -sx, y: Hk * 0.27 }, paper1: { x: sx, y: Hk * 0.25 } };
  }
  fin.paper2 = { x: vw * 0.62, y: -vh * 0.75 };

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

  tl.set(book, { x: -W / 2, y: 0, rotateX: 18, rotateY: -28, rotateZ: 2, scale: 0.9 }, 0)
    .set('#cover', { rotateY: 0, translateZ: 1 }, 0)
    .set(zoom, { x: 0, scale: 1 }, 0)
    .set(Object.values(P), { x: 0, y: 0, opacity: 0, rotate: 0 }, 0)
    .set('.prop-tag', { opacity: 0 }, 0)
    .set('#paperFade', { opacity: 0 }, 0);

  tl.add('.c1', { opacity: [1, 0], y: [0, -18], duration: 500 }, 1400)
    .add('.c2', { opacity: [0, 1], y: [18, 0], duration: 600 }, 2300)
    .add('.c2', { opacity: [1, 0], y: [0, -18], duration: 500 }, 4700)
    .add('.c3', { opacity: [0, 1], y: [18, 0], duration: 600 }, 5300)
    .add('.c3', { opacity: [1, 0], y: [0, -18], duration: 500 }, 8300)
    .add('#cue', { opacity: [1, 0], duration: 400 }, 300);

  tl.add(book, { rotateX: [18, 7], rotateY: [-28, 0], rotateZ: [2, 0], scale: [0.9, 1], duration: 2000, ease: 'inOutQuad' }, 300);

  const O = 2200, OD = 2400;
  tl.add('#cover', { rotateY: [0, -180], duration: OD, ease: 'inOutCubic' }, O)
    .add(book, { x: [-W / 2, 0], duration: OD, ease: 'inOutCubic' }, O)
    .add('#shadeF', { opacity: [0, 0.45], duration: OD / 2, ease: 'inQuad' }, O)
    .add('#shadeB', { opacity: [0.5, 0], duration: OD / 2, ease: 'outQuad' }, O + OD / 2)
    .add('#cast', { opacity: [0, 0.5], duration: OD * 0.4 }, O)
    .add('#cast', { opacity: [0.5, 0], duration: OD * 0.5 }, O + OD * 0.45)
    .add('.toc ol li', { opacity: [0, 1], x: [-8, 0], duration: 500, delay: stagger(60) }, O + OD * 0.7)
    .add('#diag .d-plane path', { strokeDashoffset: [1, 0], duration: 700, delay: stagger(90) }, 3300)
    .add('#diag .d-force path', { strokeDashoffset: [1, 0], duration: 500, delay: stagger(110) }, 3900)
    .add('#diag text', { opacity: [0, 1], duration: 300, delay: stagger(110) }, 4200)
    .add('#folds path', { strokeDashoffset: [1, 0], duration: 600, delay: stagger(120) }, 4100);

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
  tl.add('.prop-tag', { opacity: [0, 1], duration: 450, delay: stagger(90) }, 6500)
    .add(trails, { opacity: [1, 0], duration: 900 }, 7600);

  const Z = 8400, s = mobile ? 7 : 5.5;
  tl.add(Object.values(P), { opacity: 0, duration: 600 }, Z)
    .add(book, { scale: [k, 1], y: [by, 0], duration: 700 }, Z)
    .add(zoom, { x: [0, -s * W / 2], scale: [1, s], duration: 1500, ease: 'inCubic' }, Z + 200)
    .add('#paperFade', { opacity: [0, 1], duration: 500, ease: 'linear' }, Z + 1200)
    .add({}, { duration: 300 }, Z + 1700);

  render(true);
}

let current = 0, lastT = performance.now();
window.__pv = { get progress() { return current; } };
const nav = $('#nav'), rail = $('#folioRail');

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
  const solid = pastHero || (!reduced && current > 0.93);
  nav.classList.toggle('solid', solid);
  rail.classList.toggle('visible', pastHero);
  render(false);
  requestAnimationFrame(frame);
}

/* ------------------------------------------------------------
   2. Margin Folio Rail Observer
   ------------------------------------------------------------ */
function initFolioRail() {
  const links = $$('a[data-ch]', rail);
  const chapters = links.map(a => document.getElementById(a.dataset.ch)).filter(Boolean);
  const update = () => {
    const mid = innerHeight * 0.35;
    let activeId = chapters[0]?.id;
    for (const ch of chapters) {
      if (ch.getBoundingClientRect().top <= mid) activeId = ch.id;
    }
    links.forEach(a => a.classList.toggle('active', a.dataset.ch === activeId));
  };
  addEventListener('scroll', update, { passive: true });
  update();
}

/* ------------------------------------------------------------
   3. Interactive Plate 1.1: Live Aerodynamics Bench
   ------------------------------------------------------------ */
function initAeroLab() {
  const thrustR = $('#thrustRange'), pitchR = $('#pitchRange');
  const thrustOut = $('#thrustOut'), pitchOut = $('#pitchOut');
  const craft = $('#aeroCraft'), status = $('#aeroStatus'), formula = $('#aeroFormula');
  const vLift = $('#vecLift'), vWeight = $('#vecWeight'), vThrust = $('#vecThrust'), vDrag = $('#vecDrag');
  const airflowPaths = $$('#airflow path');
  const presets = $$('.preset-pills .pill');
  const launchBtn = $('#aeroLaunchBtn');

  let craftOffsetY = 0;

  function setVec(group, dir, len) {
    const line = $('line', group), poly = $('polygon', group), txt = $('text', group);
    if (dir === 'up') {
      line.setAttribute('y2', -16 - len);
      poly.setAttribute('points', `-5,${-12 - len} 0,${-24 - len} 5,${-12 - len}`);
      txt.setAttribute('y', -12 - len);
    } else if (dir === 'down') {
      line.setAttribute('y2', 18 + len);
      poly.setAttribute('points', `-5,${14 + len} 0,${26 + len} 5,${14 + len}`);
      txt.setAttribute('y', 22 + len);
    } else if (dir === 'right') {
      line.setAttribute('x2', 78 + len);
      poly.setAttribute('points', `${74 + len},-5 ${86 + len},0 ${74 + len},5`);
      txt.setAttribute('x', 82 + len * 0.5);
    } else if (dir === 'left') {
      line.setAttribute('x2', -78 - len);
      poly.setAttribute('points', `${-74 - len},-5 ${-86 - len},0 ${-74 - len},5`);
      txt.setAttribute('x', -86 - len);
    }
  }

  function updatePhysics() {
    const thrust = +thrustR.value;
    const pitch = +pitchR.value;
    thrustOut.textContent = `${thrust}%`;
    pitchOut.textContent = `${pitch >= 0 ? '+' : ''}${pitch}°`;

    const stalled = pitch > 15;
    const speedFactor = thrust / 100;
    const liftFactor = stalled ? 0.35 * speedFactor : Math.max(0.2, speedFactor * (0.75 + (pitch + 8) / 28));
    const weight = 52;
    const liftLen = Math.round(28 + liftFactor * 52);
    const thrustLen = Math.round(24 + speedFactor * 64);
    const dragLen = Math.round(20 + (stalled ? 55 : (Math.abs(pitch) * 1.9 + speedFactor * 30)));

    setVec(vLift, 'up', liftLen);
    setVec(vWeight, 'down', weight);
    setVec(vThrust, 'right', thrustLen);
    setVec(vDrag, 'left', dragLen);

    craftOffsetY = stalled ? 26 : Math.max(-34, Math.min(28, (weight - liftLen) * 0.8));
    craft.setAttribute('transform', `translate(320 ${135 + craftOffsetY}) rotate(${-pitch})`);

    const dur = Math.max(0.45, 2.2 - speedFactor * 1.5);
    airflowPaths.forEach(p => { p.style.animationDuration = `${dur.toFixed(2)}s`; });

    const netLift = ((liftLen - weight) / 10).toFixed(1);
    const airspeed = (4 + speedFactor * 16 - (stalled ? 6 : 0)).toFixed(1);
    status.classList.toggle('warn', stalled || liftLen < weight - 6);

    if (stalled) {
      status.textContent = `STALL WARNING · Airflow separated (${pitch}°)`;
      formula.textContent = `Angle of attack > 15° · Lift drops below Weight`;
    } else if (liftLen > weight + 5) {
      status.textContent = `CLIMBING · +${netLift} m/s · ${airspeed} m/s`;
      formula.textContent = `L = ½ρv²SC_L · Lift > Weight & Thrust > Drag`;
    } else if (liftLen < weight - 5) {
      status.textContent = `DESCENDING · ${netLift} m/s · ${airspeed} m/s`;
      formula.textContent = `Lift < Weight · Increase Throttle or Pitch`;
    } else {
      status.textContent = `STEADY CRUISE · Level flight · ${airspeed} m/s`;
      formula.textContent = `Equilibrium · Lift ≈ Weight & Thrust ≈ Drag`;
    }
  }

  const presetMap = {
    climb: { thrust: 78, pitch: 8 },
    cruise: { thrust: 45, pitch: 0 },
    stall: { thrust: 45, pitch: 18 },
  };
  presets.forEach(btn => btn.addEventListener('click', () => {
    presets.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const p = presetMap[btn.dataset.preset];
    thrustR.value = p.thrust;
    pitchR.value = p.pitch;
    updatePhysics();
  }));

  [thrustR, pitchR].forEach(el => el.addEventListener('input', () => {
    presets.forEach(b => b.classList.remove('active'));
    updatePhysics();
  }));

  launchBtn.addEventListener('click', () => {
    const pitch = +pitchR.value;
    const stalled = pitch > 15;
    const targetY = stalled ? 210 : Math.max(46, 135 + craftOffsetY - 42);
    const state = { x: 320, y: 135 + craftOffsetY };
    animate(state, {
      x: [320, 560],
      y: [135 + craftOffsetY, targetY],
      duration: 1100,
      ease: 'inOutCubic',
      onUpdate: () => craft.setAttribute('transform', `translate(${state.x.toFixed(1)} ${state.y.toFixed(1)}) rotate(${-pitch})`),
      onComplete: () => {
        const back = { x: 80, y: 140 };
        animate(back, {
          x: 320,
          y: 135 + craftOffsetY,
          duration: 850,
          ease: 'outCubic',
          onUpdate: () => craft.setAttribute('transform', `translate(${back.x.toFixed(1)} ${back.y.toFixed(1)}) rotate(${-pitch})`),
        });
      },
    });
  });

  updatePhysics();
}

/* ------------------------------------------------------------
   4. Interactive Plate 2.1: 4-Stage Drone Workbench
   ------------------------------------------------------------ */
function initWorkbench() {
  const tabs = $$('.step-tab');
  const panels = $$('.bpanel');
  const partBtns = $$('.part-btn');
  const drone = $('#benchDrone');
  const guides = $('#flightGuides');
  const modeLabel = $('#benchModeLabel');
  const telemetry = $('#benchTelemetry');
  const codeBox = $('#codeBox code');
  const langPills = $$('.lang-switch .pill');
  const optObs = $('#optObstacle'), optVoice = $('#optVoice');
  const runBtn = $('#runFlightBtn'), voiceBtn = $('#voiceByeBtn'), log = $('#flightLog');

  const fitted = new Set();
  let lang = 'python';
  let airborne = false;

  function syncPartsUI() {
    partBtns.forEach(btn => {
      const id = btn.dataset.toggle;
      const on = fitted.has(id);
      btn.classList.toggle('fitted', on);
      $('.p-state', btn).textContent = on ? 'Fitted' : 'Fit';
      const svgPart = $(`.dpart[data-part="${id}"]`, drone);
      if (svgPart) svgPart.classList.toggle('fitted', on);
    });
    telemetry.textContent = `${fitted.size} / 4 components fitted`;
    $('#repParts').textContent = fitted.size === 4 ? '4 / 4 subsystems verified' : `${fitted.size} / 4 fitted (auto-completed in flight)`;
  }

  function fitAll() {
    ['frame', 'motors', 'fc', 'ai'].forEach(p => fitted.add(p));
    syncPartsUI();
  }

  function renderCode() {
    const obs = optObs.checked;
    const voc = optVoice.checked;
    if (lang === 'python') {
      codeBox.textContent =
`from pracverse import Drone, VisionAI

drone = Drone(stabilize=True)
drone.takeoff(height_m=1.5)
${obs ? 'if VisionAI.obstacle_ahead():\n    drone.climb_over(clearance_m=0.8)\n' : '# direct flight (no obstacle check)\n'}drone.hover(target="Pad B")
${voc ? 'VisionAI.on_voice("bye", lambda: drone.land())' : 'drone.land_after(seconds=4)'}`;
    } else {
      codeBox.textContent =
`[WHEN]  Flight Test Started
  ├─ [TAKEOFF] to 1.5 metres
${obs ? '  ├─ [IF] Vision AI detects obstacle → [CLIMB +0.8m]\n' : '  ├─ [FLY] straight forward\n'}  ├─ [MOVE] to Landing Pad B
${voc ? '  └─ [ON VOICE] "bye" → [LAND SAFELY]' : '  └─ [WAIT] 4s → [LAND]'}`;
    }
    $('#repCode').textContent = `${lang === 'python' ? 'Python' : 'Blocks'} · ${obs ? 'Obstacle' : 'Direct'}${voc ? ' + Voice AI' : ''}`;
  }

  function switchStep(step) {
    tabs.forEach(t => {
      const act = t.dataset.step === step;
      t.classList.toggle('active', act);
      t.setAttribute('aria-selected', act);
    });
    panels.forEach(p => p.classList.toggle('active', p.dataset.panel === step));

    if (step === 'fly') {
      fitAll();
      guides.setAttribute('opacity', '1');
      modeLabel.textContent = 'Live Flight Cage';
      telemetry.textContent = 'Pad A · Ready for takeoff';
      drone.setAttribute('transform', 'translate(120 242) scale(0.55)');
    } else {
      guides.setAttribute('opacity', '0');
      drone.setAttribute('transform', 'translate(260 154) scale(1)');
      $$('.dpart', drone).forEach(d => d.classList.remove('flying'));
      airborne = false;
      voiceBtn.disabled = true;
      modeLabel.textContent = step === 'build' ? 'Assembly Blueprint' : step === 'code' ? 'Mission Logic' : 'Student Folio';
      syncPartsUI();
    }
  }

  partBtns.forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.toggle;
    if (fitted.has(id)) fitted.delete(id); else fitted.add(id);
    syncPartsUI();
  }));
  $('#fitAllBtn').addEventListener('click', fitAll);
  $('#toCodeBtn').addEventListener('click', () => { fitAll(); switchStep('code'); });
  $('#toFlyBtn').addEventListener('click', () => switchStep('fly'));
  $('#toPresentBtn').addEventListener('click', () => switchStep('present'));
  tabs.forEach(t => t.addEventListener('click', () => switchStep(t.dataset.step)));

  langPills.forEach(p => p.addEventListener('click', () => {
    langPills.forEach(x => x.classList.remove('active'));
    p.classList.add('active');
    lang = p.dataset.lang;
    renderCode();
  }));
  [optObs, optVoice].forEach(c => c.addEventListener('change', renderCode));

  function appendLog(msg, cls = '') {
    const d = document.createElement('div');
    if (cls) d.className = cls;
    d.textContent = msg;
    log.append(d);
    log.scrollTop = log.scrollHeight;
  }

  runBtn.addEventListener('click', () => {
    if (airborne) return;
    airborne = true;
    runBtn.disabled = true;
    voiceBtn.disabled = true;
    log.innerHTML = '';
    $$('.dpart', drone).forEach(d => d.classList.add('flying'));
    appendLog('> Arming 4 brushless motors · Gyro calibrated', 'ok');
    telemetry.textContent = 'ALT 1.5m · AIRBORNE';

    const obs = optObs.checked;
    const voc = optVoice.checked;
    const state = { x: 120, y: 242 };

    animate(state, {
      y: 116,
      duration: 650,
      ease: 'outCubic',
      onUpdate: () => drone.setAttribute('transform', `translate(${state.x.toFixed(1)} ${state.y.toFixed(1)}) scale(0.55)`),
      onComplete: () => {
        appendLog(obs ? '> VisionAI: Obstacle pylon detected → climbing +0.8m' : '> Flying direct heading to Pad B', obs ? 'warn' : '');
        animate(state, {
          x: [120, 244, 405],
          y: [116, obs ? 74 : 155, 120],
          duration: 1300,
          ease: 'inOutQuad',
          onUpdate: () => drone.setAttribute('transform', `translate(${state.x.toFixed(1)} ${state.y.toFixed(1)}) scale(0.55)`),
          onComplete: () => {
            if (voc) {
              appendLog('> Hovering over Pad B. Waiting for voice command "bye"...', 'ok');
              telemetry.textContent = 'HOVER · LISTENING';
              voiceBtn.disabled = false;
            } else {
              appendLog('> Timer complete → Auto-landing on Pad B.', 'ok');
              landDrone(state);
            }
          },
        });
      },
    });
  });

  function landDrone(state) {
    voiceBtn.disabled = true;
    animate(state, {
      y: 242,
      duration: 750,
      ease: 'inOutQuad',
      onUpdate: () => drone.setAttribute('transform', `translate(${state.x.toFixed(1)} ${state.y.toFixed(1)}) scale(0.55)`),
      onComplete: () => {
        $$('.dpart', drone).forEach(d => d.classList.remove('flying'));
        airborne = false;
        runBtn.disabled = false;
        telemetry.textContent = 'LANDED · PAD B';
        appendLog('> Touchdown confirmed. Session flight complete.', 'ok');
        $('#repFly').textContent = 'Cleared pylon & voice-landed on Pad B';
      },
    });
  }

  voiceBtn.addEventListener('click', () => {
    if (!airborne) return;
    appendLog('> Mic heard "bye" (98.4% confidence) → Landing...', 'warn');
    landDrone({ x: 405, y: 120 });
  });

  syncPartsUI();
  renderCode();
}

/* ------------------------------------------------------------
   5. Programs Filter + Enquiry Prefill
   ------------------------------------------------------------ */
function initPrograms() {
  const filters = $$('.prog-filter .pill');
  const rows = $$('.prow.selectable');
  const roleSel = $('#f-role'), msgBox = $('#f-msg');

  filters.forEach(f => f.addEventListener('click', () => {
    filters.forEach(x => x.classList.remove('active'));
    f.classList.add('active');
    const who = f.dataset.filter;
    rows.forEach(r => r.classList.toggle('hidden', who !== 'all' && r.dataset.who !== who));
  }));

  function selectRow(r) {
    rows.forEach(x => x.classList.remove('selected'));
    r.classList.add('selected');
    if (roleSel && r.dataset.role) roleSel.value = r.dataset.role;
    if (msgBox && r.dataset.prog) {
      msgBox.value = `We would like to enquire about the "${r.dataset.prog}" program for our students.`;
    }
    $('#correspondence').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }

  rows.forEach(r => {
    r.addEventListener('click', () => selectRow(r));
    r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectRow(r); } });
  });
}

/* ------------------------------------------------------------
   6. Interactive Learning Companion Evolution (Chapter IV)
   ------------------------------------------------------------ */
function initCompanion() {
  const pills = $$('.comp-steps .pill');
  const stages = $$('#compSvg .cstage');
  const desc = $('#compDesc');
  const copy = {
    '1': 'Stage I · Paper Glider: Students start with tactile physics—folding wings, testing lift and drag, and building intuition before touching circuits.',
    '2': 'Stage II · Wired Frame: As they master components and logic, their companion gains a frame, motors, and live sensor wiring.',
    '3': 'Stage III · AI Autopilot: Training voice and vision models unlocks autonomous flight and obstacle avoidance in real lab tests.',
    '4': 'Stage IV · Showcase Pilot: By year-end, every child presents a working project to parents and receives a rubric-backed progress report.',
  };
  pills.forEach(p => p.addEventListener('click', () => {
    pills.forEach(x => x.classList.remove('active'));
    p.classList.add('active');
    const s = p.dataset.stage;
    stages.forEach(g => g.classList.toggle('active', g.dataset.cs === s));
    desc.textContent = copy[s];
  }));
}

/* ------------------------------------------------------------
   7. Interactive Project Blueprints (Chapter V)
   ------------------------------------------------------------ */
function initProjects() {
  const items = $$('#projList li');
  const tag = $('#piTag'), grade = $('#piGrade'), title = $('#piTitle'), desc = $('#piDesc'), skill = $('#piSkill');
  const btn = $('#piTrigger'), dyn = $('#piDynamic');

  const data = {
    voice: {
      tag: 'Project 01 · Speech & Flight', grade: 'Classes 5–12',
      title: 'AI voice-controlled drone',
      desc: 'Students train a keyword-spotting classifier and bind spoken tokens directly to flight-controller states.',
      skill: 'Concepts: Acoustics · Edge AI · Flight States',
      btn: 'Say "Bye" to Land',
      render: () => `<g id="pCraft" transform="translate(180 58)"><line x1="-32" y1="0" x2="32" y2="0" stroke="#e2c48a" stroke-width="4" stroke-linecap="round"/><circle cx="-28" cy="-4" r="14" fill="none" stroke="#86b7ff" stroke-width="1.4"/><circle cx="28" cy="-4" r="14" fill="none" stroke="#86b7ff" stroke-width="1.4"/><rect x="-12" y="-7" width="24" height="14" rx="4" fill="#0b2f8f" stroke="#e2c48a"/><circle cx="0" cy="0" r="3" fill="#56e39f"/></g><text id="pWave" x="180" y="135" text-anchor="middle" fill="#e2c48a" font-family="monospace" font-size="11">LISTENING: "hover"</text>`,
      trigger: () => {
        $('#pWave').textContent = 'VOICE DETECTED: "bye" → LANDING';
        const s = { y: 58 };
        animate(s, { y: [58, 152], duration: 900, ease: 'inOutQuad', onUpdate: () => $('#pCraft').setAttribute('transform', `translate(180 ${s.y.toFixed(1)})`) });
      },
    },
    gesture: {
      tag: 'Project 02 · Computer Vision', grade: 'Classes 6–12',
      title: 'AI gesture-controlled drone',
      desc: 'Using webcam hand-landmark detection, students map open palms, thumbs and tilts into pitch and roll commands.',
      skill: 'Concepts: Landmarks · Classification · Control',
      btn: 'Simulate Hand Tilt',
      render: () => `<g id="pCraft" transform="translate(180 95) rotate(0)"><line x1="-36" y1="0" x2="36" y2="0" stroke="#e2c48a" stroke-width="4" stroke-linecap="round"/><rect x="-13" y="-8" width="26" height="16" rx="4" fill="#0b2f8f" stroke="#e2c48a"/><circle cx="-30" cy="-5" r="13" fill="none" stroke="#56e39f" stroke-width="1.4"/><circle cx="30" cy="-5" r="13" fill="none" stroke="#56e39f" stroke-width="1.4"/></g><text id="pWave" x="180" y="146" text-anchor="middle" fill="#86b7ff" font-family="monospace" font-size="11">GESTURE: PALM LEVEL</text>`,
      trigger: () => {
        $('#pWave').textContent = 'GESTURE: TILT RIGHT → BANK +18°';
        const s = { x: 180, r: 0 };
        animate(s, { x: [180, 260, 180], r: [0, 18, 0], duration: 1200, ease: 'inOutSine', onUpdate: () => $('#pCraft').setAttribute('transform', `translate(${s.x.toFixed(1)} 95) rotate(${s.r.toFixed(1)})`) });
      },
    },
    cinema: {
      tag: 'Project 03 · Gimbal & Framing', grade: 'Classes 4–12',
      title: 'Aerial cinematography',
      desc: 'Students choreograph smooth reveal orbits, manage exposure, and fly steady cinematic lines.',
      skill: 'Concepts: Rule of Thirds · Yaw-Roll Sync · Optics',
      btn: 'Fly Reveal Shot',
      render: () => `<path d="M50 130 Q180 40 310 110" fill="none" stroke="rgba(226,196,138,.4)" stroke-dasharray="4 4"/><g id="pCraft" transform="translate(50 130)"><rect x="-14" y="-8" width="28" height="16" rx="4" fill="#0b2f8f" stroke="#e2c48a"/><polygon points="0,8 -22,42 22,42" fill="rgba(134,183,255,0.2)"/></g>`,
      trigger: () => {
        const s = { t: 0 };
        animate(s, { t: [0, 1], duration: 1300, ease: 'inOutCubic', onUpdate: () => {
          const x = 50 + 260 * s.t;
          const y = (1 - s.t) * (1 - s.t) * 130 + 2 * (1 - s.t) * s.t * 40 + s.t * s.t * 110;
          $('#pCraft').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        } });
      },
    },
    path: {
      tag: 'Project 04 · Autonomous Nav', grade: 'Classes 5–12',
      title: 'Flight-path programming',
      desc: 'Write coordinate waypoints in Python to thread through gates and clear obstacles autonomously.',
      skill: 'Concepts: Vectors · Loops · Waypoints',
      btn: 'Run Waypoint Route',
      render: () => `<rect x="120" y="94" width="14" height="70" fill="rgba(184,146,90,0.35)" stroke="#b8925a"/><rect x="230" y="34" width="14" height="72" fill="rgba(184,146,90,0.35)" stroke="#b8925a"/><path d="M40 140 L127 65 L237 132 L320 72" fill="none" stroke="rgba(86,227,159,0.45)" stroke-dasharray="4 4"/><circle cx="127" cy="65" r="4" fill="#56e39f"/><circle cx="237" cy="132" r="4" fill="#56e39f"/><circle cx="320" cy="72" r="4" fill="#e2c48a"/><g id="pCraft" transform="translate(40 140)"><rect x="-12" y="-6" width="24" height="12" rx="3" fill="#0b2f8f" stroke="#e2c48a"/></g>`,
      trigger: () => {
        const s = { x: 40, y: 140 };
        animate(s, {
          keyframes: [{ x: 127, y: 65, duration: 450 }, { x: 237, y: 132, duration: 500 }, { x: 320, y: 72, duration: 450 }],
          ease: 'inOutSine',
          onUpdate: () => $('#pCraft').setAttribute('transform', `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`),
        });
      },
    },
    delivery: {
      tag: 'Project 05 · Payload Mechanics', grade: 'Classes 6–12',
      title: 'Delivery systems',
      desc: 'Calculate release timing and centre-of-gravity shifts to drop a medical parcel squarely on target.',
      skill: 'Concepts: Centre of Gravity · Ballistics · Servos',
      btn: 'Release Payload',
      render: () => `<ellipse cx="220" cy="164" rx="28" ry="6" fill="none" stroke="#56e39f" stroke-width="1.5"/><circle cx="220" cy="164" r="4" fill="#56e39f"/><g id="pCraft" transform="translate(80 54)"><rect x="-16" y="-8" width="32" height="14" rx="4" fill="#0b2f8f" stroke="#e2c48a"/></g><rect id="pBox" x="74" y="62" width="12" height="12" fill="#b8925a" stroke="#fff"/>`,
      trigger: () => {
        const c = { x: 80 }, b = { x: 74, y: 62 };
        animate(c, { x: [80, 220, 300], duration: 1300, ease: 'linear', onUpdate: () => $('#pCraft').setAttribute('transform', `translate(${c.x.toFixed(1)} 54)`) });
        animate(b, {
          keyframes: [{ x: 214, y: 62, duration: 750, ease: 'linear' }, { x: 214, y: 152, duration: 450, ease: 'inQuad' }],
          onUpdate: () => { $('#pBox').setAttribute('x', b.x.toFixed(1)); $('#pBox').setAttribute('y', b.y.toFixed(1)); },
        });
      },
    },
    print3d: {
      tag: 'Project 06 · CAD & Additive Mfg', grade: 'Classes 3–12',
      title: '3D-printed components',
      desc: 'Students model custom propeller guards and camera mounts in CAD, slice them, and print them layer by layer.',
      skill: 'Concepts: 3D Geometry · Slicing · Tolerances',
      btn: 'Print Layer by Layer',
      render: () => `<g transform="translate(180 120)"><ellipse cx="0" cy="30" rx="76" ry="14" fill="none" stroke="rgba(226,196,138,.4)"/><g id="pLayers"><rect x="-46" y="16" width="92" height="10" rx="3" fill="#0b2f8f" stroke="#e2c48a" opacity="0.2"/><rect x="-46" y="4" width="92" height="10" rx="3" fill="#0b2f8f" stroke="#e2c48a" opacity="0.2"/><rect x="-46" y="-8" width="92" height="10" rx="3" fill="#0b2f8f" stroke="#e2c48a" opacity="0.2"/><rect x="-46" y="-20" width="92" height="10" rx="3" fill="#b8925a" stroke="#e2c48a" opacity="0.2"/></g></g>`,
      trigger: () => {
        const layers = $$('#pLayers rect');
        layers.forEach(l => l.setAttribute('opacity', '0.15'));
        animate(layers, { opacity: [0.15, 1], duration: 300, delay: stagger(220), ease: 'outQuad' });
      },
    },
  };

  let activeKey = 'voice';
  function loadProject(key) {
    activeKey = key;
    const d = data[key];
    items.forEach(li => li.classList.toggle('active', li.dataset.projId === key));
    tag.textContent = d.tag;
    grade.textContent = d.grade;
    title.textContent = d.title;
    desc.textContent = d.desc;
    skill.textContent = d.skill;
    btn.textContent = d.btn;
    dyn.innerHTML = d.render();
  }

  items.forEach(li => {
    li.addEventListener('click', () => loadProject(li.dataset.projId));
    li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loadProject(li.dataset.projId); } });
  });
  btn.addEventListener('click', () => data[activeKey].trigger());
  loadProject('voice');
}

/* ------------------------------------------------------------
   8. Editorial Reveals, Counters, Nav & Correspondence Form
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
      if (r.bottom < 0) {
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
  initFolioRail();
  initAeroLab();
  initWorkbench();
  initPrograms();
  initCompanion();
  initProjects();
  initReveals();
  initCounters();
  initNav();
  initForm();
  requestAnimationFrame(frame);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 180); });
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else boot();
