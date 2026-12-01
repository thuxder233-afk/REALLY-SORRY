/* ==========================================================
   NAVYA — a little universe made with love ♡
   script.js  (vanilla JS, no dependencies, no build step)
   Sections:
     0. Config  — edit memories / messages here
     1. Helpers
     2. Kitten & flower art (SVG generators)
     3. FX engine (canvas particles)
     4. Intro (loader, sky, envelope)
     5. Scroll (progress, reveals, moods)
     6. Gallery + modal
     7. Kitten world + promises
     8. Special interactions (A–E)
     9. Boot
   ========================================================== */
(() => {
  'use strict';

  /* ---------------------------------------------------------
     0. CONFIG
     To use your own pictures: put image files in
     assets/illustrations/ and set `photo` below, e.g.
       photo: 'assets/illustrations/first-time.jpg'
     Leave '' to keep the cute placeholder.
     --------------------------------------------------------- */
  const CONFIG = {
    memories: [
      { title: 'Mundhu ninnu notice chesina roju',        photo: '', note: 'Photo ikkada vasthundhi ♡' },
      { title: 'Modati saari maatladukunnappudu',         photo: '', note: 'Photo ikkada vasthundhi ♡' },
      { title: 'October 14 — 10:47 AM',                   photo: '', note: 'Ee time naaku special ♡' },
      { title: 'Mana chinna chinna conversations',        photo: '', note: 'Photo ikkada vasthundhi ♡' },
      { title: 'Manam kalisina kshanaalu',                photo: '', note: 'Photo ikkada vasthundhi ♡' },
      { title: 'Nenu inka gurthupettukunna chinna memories', photo: '', note: 'Photo ikkada vasthundhi ♡' }
    ],

    garden: [
      { kitten: 'g1', cap: 'Chinni heart',            msg: 'Ee heart nee kosam ♡' },
      { kitten: 'g2', cap: 'Nidra pothunna…',         msg: 'Shhh… sweet dreams Navyaaa' },
      { kitten: 'g3', cap: 'Chandamama kindha',       msg: 'Manam iddharam, nuvvu comfortable ga undu ♡' },
      { kitten: 'g4', cap: 'Oka love letter',         msg: 'Ee letter nee kosam, nijamga ♡' },
      { kitten: 'g5', cap: 'Butterflies tho aata',    msg: 'Nuvvu navvithe chaalu, naaku ade happy' },
      { kitten: 'g6', cap: 'Heart box lo',            msg: 'Surprise! Hehe ♡' },
      { kitten: 'g7', cap: 'Puvvula madhya',          msg: 'Nee kosam konni puvvulu ✿' },
      { kitten: 'g8', cap: 'Chukkalni choostunna',    msg: 'Chukkalu antha andham ga unnayi… nee laage ✦' }
    ],

    stars: [
      { x: 14, y: 30, text: 'Ninnu first time notice chesina moment… naaku ippatiki gurthu undhi.' },
      { x: 34, y: 66, text: 'Manam modati saari maatladukunna roju ♡' },
      { x: 52, y: 26, text: 'October 14 — 10:47 AM. Aa time naaku special eh.' },
      { x: 68, y: 62, text: 'Mana chinna chinna conversations anni naaku gurthunnayi.' },
      { x: 84, y: 28, text: 'Manam kalisina kshanaalu… ippatiki nenu smile chesthaanu.' },
      { x: 92, y: 70, text: 'Chinna chinna memories… avi naaku chaaala value.' }
    ],

    kittenSurprise: [
      'Meow! Navyaaa, nuvvu smile cheyyi once ♡',
      'Hehe… nenu nee kosam ikkade wait chesthunna!',
      'Nuvvu comfortable ga undu, ala undu chaalu ♡',
      'Take your time Navyaaa, hurry em ledhu.',
      'Nuvvu ela unna adhi perfect eh ♡'
    ],

    heartMessages: [
      'Naa feelings genuine eh ♡',
      'Nuvvu comfortable ga undu Navyaaa.',
      'Nee space, nee decisions… anni important.',
      'Nee time teesuko, hurry ledhu ♡',
      'Naa feelings ni nenu responsible ga handle chesthaanu.',
      'Nuvvu happy ga undadam naaku chaalu ♡'
    ],

    flowerMessages: {
      some: 'Inka konni puvvulu unnayi ✿',
      all: 'Anni puvvulu bloom ayyaayi… nee kosam ♡'
    }
  };

  /* ---------------------------------------------------------
     1. HELPERS
     --------------------------------------------------------- */
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /** Center of an element in viewport coordinates (used for keyboard activations). */
  function centerOf(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  /** Pointer position from an event, falling back to element center. */
  function pointOf(ev, el) {
    return (ev && ev.clientX) ? { x: ev.clientX, y: ev.clientY } : centerOf(el);
  }
  function restart(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth; // force reflow so the animation can replay
    el.classList.add(cls);
  }

  /* ---------------------------------------------------------
     2. KITTEN & FLOWER ART (original SVG)
     --------------------------------------------------------- */
  const HEART = 'M0 10 C-22 -4 -12 -22 0 -10 C12 -22 22 -4 0 10Z';
  const LINE = '#E3C3CE';
  const FUR = {
    white:  { fur: '#FFFFFF' },
    cream:  { fur: '#FFF1E0' },
    orange: { fur: '#F6C08E', stripe: '#E5995A' },
    grey:   { fur: '#DCD5E6', stripe: '#B9AECB' },
    pink:   { fur: '#F7D9DF', stripe: '#E7B1C0' }
  };

  function star4(x, y, s, c, d = 0) {
    return `<path class="k-twinkle" style="--d:${d}s" d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="${c}"/>`;
  }
  function flowerG(x, y, r, c, d = 0) {
    let petals = '';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      petals += `<circle cx="${(Math.cos(a) * r * .9).toFixed(1)}" cy="${(Math.sin(a) * r * .9).toFixed(1)}" r="${(r * .7).toFixed(1)}" fill="${c}"/>`;
    }
    return `<g class="k-float" style="--d:${d}s"><g transform="translate(${x} ${y})">${petals}<circle r="${(r * .55).toFixed(1)}" fill="#EBD8B8"/></g></g>`;
  }
  function butterflyG(x, y, c, d = 0) {
    return `<g class="k-fly" style="--d:${d}s"><g transform="translate(${x} ${y})">
      <ellipse class="k-wl" cx="-6" cy="-3" rx="7" ry="5" fill="${c}" transform="rotate(-20 -6 -3)"/>
      <ellipse class="k-wl" cx="-5" cy="3" rx="5" ry="3.5" fill="${c}" opacity=".8"/>
      <ellipse class="k-wr" cx="6" cy="-3" rx="7" ry="5" fill="${c}" transform="rotate(20 6 -3)"/>
      <ellipse class="k-wr" cx="5" cy="3" rx="5" ry="3.5" fill="${c}" opacity=".8"/>
      <rect x="-1" y="-6" width="2" height="12" rx="1" fill="#9F6378"/></g></g>`;
  }

  /** Inner markup of a sitting kitten (viewBox 0 0 200 200). */
  function kittenG(o = {}) {
    const f = o.fur || '#fff';
    const stripe = o.stripe || null;
    const acc = o.acc || null;
    const sleep = !!o.sleep;
    const up = acc === 'stars';
    const tilt = o.tilt || (sleep ? -9 : (up ? 5 : 0));
    let s = '';

    if (acc === 'pillow') {
      s += `<rect x="26" y="164" width="148" height="32" rx="16" fill="#E9E1F5" stroke="${LINE}" stroke-width="2"/>
            <path d="M42 180 h116" stroke="#fff" stroke-width="2.5" stroke-dasharray="1 9" stroke-linecap="round"/>`;
    }
    // tail
    s += `<g class="k-tail">
            <path d="M142 168 C188 166 192 122 170 112" fill="none" stroke="${LINE}" stroke-width="18" stroke-linecap="round"/>
            <path d="M142 168 C188 166 192 122 170 112" fill="none" stroke="${f}" stroke-width="14" stroke-linecap="round"/>
          </g>`;
    // body + paws
    s += `<ellipse cx="100" cy="150" rx="46" ry="38" fill="${f}" stroke="${LINE}" stroke-width="2"/>
          <ellipse cx="82" cy="184" rx="15" ry="9" fill="${f}" stroke="${LINE}" stroke-width="2"/>
          <ellipse cx="118" cy="184" rx="15" ry="9" fill="${f}" stroke="${LINE}" stroke-width="2"/>`;

    // head group
    s += `<g transform="rotate(${tilt} 100 130)">
      <path d="M60 82 L56 38 L90 62Z" fill="${f}" stroke="${f}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M140 82 L144 38 L110 62Z" fill="${f}" stroke="${f}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M60 82 L56 38 L90 62Z" fill="none" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M140 82 L144 38 L110 62Z" fill="none" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M64 70 L62 50 L78 62Z" fill="#F3C9D4"/>
      <path d="M136 70 L138 50 L122 62Z" fill="#F3C9D4"/>
      <ellipse cx="100" cy="98" rx="45" ry="38" fill="${f}" stroke="${LINE}" stroke-width="2"/>`;
    if (stripe) {
      s += `<path d="M100 62 v11 M89 64 l3 9 M111 64 l-3 9" stroke="${stripe}" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    const ey = up ? 93 : 100;
    if (sleep) {
      s += `<path d="M76 101 q8 7 16 0 M108 101 q8 7 16 0" stroke="#5B4650" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    } else {
      s += `<g class="k-eyes"><ellipse cx="82" cy="${ey}" rx="5.5" ry="7" fill="#5B4650"/><ellipse cx="118" cy="${ey}" rx="5.5" ry="7" fill="#5B4650"/>
            <circle cx="${up ? 84 : 80.5}" cy="${ey - 2.5}" r="2" fill="#fff"/><circle cx="${up ? 120 : 116.5}" cy="${ey - 2.5}" r="2" fill="#fff"/></g>`;
    }
    s += `<ellipse cx="68" cy="112" rx="8" ry="5.5" fill="#F3C9D4" opacity=".75"/>
          <ellipse cx="132" cy="112" rx="8" ry="5.5" fill="#F3C9D4" opacity=".75"/>
          <path d="M96 108 h8 l-4 5Z" fill="#E58FA6" stroke="#E58FA6" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M100 113 q-5 7 -11 3 M100 113 q5 7 11 3" stroke="#B9808F" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M52 104 l-14 -3 M52 111 l-15 2 M148 104 l14 -3 M148 111 l15 2" stroke="${LINE}" stroke-width="1.8" stroke-linecap="round"/>
    </g>`;

    // accessories (drawn in front)
    switch (acc) {
      case 'heart':
        s += `<g transform="translate(100 152) scale(1.35)"><path class="k-pulse" d="${HEART}" fill="#F08FAE" stroke="#E27795" stroke-width="1.2" stroke-linejoin="round"/></g>
              <ellipse cx="80" cy="154" rx="11" ry="8" fill="${f}" stroke="${LINE}" stroke-width="2"/>
              <ellipse cx="120" cy="154" rx="11" ry="8" fill="${f}" stroke="${LINE}" stroke-width="2"/>`;
        break;
      case 'letter':
        s += `<g transform="translate(70 138)"><rect width="60" height="40" rx="4" fill="#fff" stroke="#DFA9B9" stroke-width="2"/>
              <path d="M2 3 L30 24 L58 3" fill="none" stroke="#DFA9B9" stroke-width="2" stroke-linejoin="round"/>
              <g transform="translate(30 26) scale(.4)"><path d="${HEART}" fill="#F08FAE"/></g></g>
              <ellipse cx="72" cy="150" rx="10" ry="7" fill="${f}" stroke="${LINE}" stroke-width="2"/>
              <ellipse cx="128" cy="150" rx="10" ry="7" fill="${f}" stroke="${LINE}" stroke-width="2"/>`;
        break;
      case 'butterflies':
        s += butterflyG(38, 66, '#E9E1F5', 0) + butterflyG(162, 56, '#F3C9D4', 1.2) + butterflyG(150, 112, '#EBD8B8', 2.4);
        break;
      case 'flowers':
        s += flowerG(34, 60, 9, '#F3C9D4', 0) + flowerG(170, 48, 8, '#E9E1F5', 1) + flowerG(28, 132, 7, '#EBD8B8', 2)
           + flowerG(172, 120, 10, '#DFA9B9', .6) + flowerG(100, 20, 7, '#F3C9D4', 1.6);
        break;
      case 'stars':
        s += star4(34, 40, 9, '#EBD8B8', 0) + star4(166, 32, 11, '#F3C9D4', .8) + star4(100, 12, 7, '#E9E1F5', 1.6) + star4(176, 96, 6, '#EBD8B8', 2.2);
        break;
      case 'box':
        s += `<g transform="translate(100 186) scale(3.7)"><path d="${HEART}" fill="#F3C9D4" stroke="#DFA9B9" stroke-width=".6" stroke-linejoin="round"/>
              <path d="M-9 -8 q9 6 18 0" fill="none" stroke="#fff" stroke-width=".7" opacity=".7"/></g>
              <ellipse cx="68" cy="140" rx="12" ry="8" fill="${f}" stroke="${LINE}" stroke-width="2"/>
              <ellipse cx="132" cy="140" rx="12" ry="8" fill="${f}" stroke="${LINE}" stroke-width="2"/>`;
        break;
      default: break;
    }
    if (sleep) {
      s += `<text class="k-zzz" x="150" y="58" font-family="Georgia,serif" font-size="22" fill="#B9AECB">z</text>
            <text class="k-zzz" style="animation-delay:1s" x="164" y="40" font-family="Georgia,serif" font-size="16" fill="#B9AECB">z</text>`;
    }
    return s;
  }

  const svgWrap = (inner, vb = '0 0 200 200', label = '') =>
    `<svg class="kitten" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} style="--d:${(Math.random() * -4).toFixed(2)}s">${inner}</svg>`;

  const kittenSvg = o => svgWrap(kittenG(o));

  function pairSvg() {
    const stars = star4(28, 30, 7, '#EBD8B8', 0) + star4(292, 44, 8, '#F3C9D4', 1) + star4(70, 12, 5, '#fff', 2) + star4(250, 14, 6, '#EBD8B8', .5);
    return svgWrap(`
      <circle cx="160" cy="46" r="36" fill="#EBD8B8" opacity=".3"/>
      <circle cx="160" cy="46" r="25" fill="#F7E8C9"/>
      <circle cx="152" cy="40" r="4" fill="#EBD8B8" opacity=".8"/><circle cx="170" cy="54" r="3" fill="#EBD8B8" opacity=".8"/>
      ${stars}
      <g transform="translate(16 62) scale(.72)">${kittenG({ ...FUR.white, tilt: 6 })}</g>
      <g transform="translate(304 62) scale(-.72 .72)">${kittenG({ ...FUR.orange, tilt: 6 })}</g>`, '0 0 320 220');
  }

  function jarSvg() {
    return svgWrap(`
      <g transform="translate(-26 0)">${kittenG({ ...FUR.cream, acc: null })}</g>
      <ellipse cx="86" cy="150" rx="12" ry="8" fill="#FFF1E0" stroke="${LINE}" stroke-width="2" transform="translate(-26 0)"/>
      <rect x="120" y="116" width="62" height="70" rx="16" fill="rgba(255,255,255,.5)" stroke="#CDBBE0" stroke-width="2.5"/>
      <rect x="126" y="104" width="50" height="14" rx="6" fill="#EBD8B8" stroke="#D8C095" stroke-width="2"/>
      <path d="M130 128 v40" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
      <g class="k-drop"><g transform="translate(152 158) scale(1.1)"><path class="k-pulse" d="${HEART}" fill="#F08FAE"/></g></g>`);
  }

  /** Map data-kitten names to generators */
  const PRESETS = {
    intro:    () => kittenSvg({ ...FUR.white, acc: 'heart' }),
    pop1:     () => kittenSvg({ ...FUR.orange }),
    pop2:     () => kittenSvg({ ...FUR.white, acc: 'heart' }),
    pop3:     () => kittenSvg({ ...FUR.grey }),
    sleeper:  () => kittenSvg({ ...FUR.orange, sleep: true }),
    pair:     pairSvg,
    jar:      jarSvg,
    g1:       () => kittenSvg({ ...FUR.white, acc: 'heart' }),
    g2:       () => kittenSvg({ ...FUR.orange, acc: 'pillow', sleep: true }),
    g3:       () => svgWrap(`<g transform="translate(100 20) scale(.6)">${star4(0, 0, 0, '#fff')}</g><g transform="translate(24 30) scale(.76)">${kittenG({ ...FUR.grey, tilt: 6 })}</g><circle cx="150" cy="30" r="16" fill="#F7E8C9"/><circle cx="150" cy="30" r="24" fill="#EBD8B8" opacity=".3"/>`),
    g4:       () => kittenSvg({ ...FUR.cream, acc: 'letter' }),
    g5:       () => kittenSvg({ ...FUR.pink, acc: 'butterflies' }),
    g6:       () => kittenSvg({ ...FUR.white, acc: 'box' }),
    g7:       () => kittenSvg({ ...FUR.orange, acc: 'flowers' }),
    g8:       () => kittenSvg({ ...FUR.grey, acc: 'stars' }),
    promise1: () => kittenSvg({ ...FUR.white, acc: 'heart' }),
    promise2: () => kittenSvg({ ...FUR.orange, acc: 'flowers' }),
    promise3: () => kittenSvg({ ...FUR.cream, acc: 'letter' }),
    promise4: () => kittenSvg({ ...FUR.grey, acc: 'stars' }),
    promise5: () => kittenSvg({ ...FUR.pink, acc: 'heart' }),
    surprise: () => kittenSvg({ ...FUR.cream, acc: 'butterflies' }),
    final:    () => kittenSvg({ ...FUR.white, acc: 'letter' })
  };

  function renderKittens(root = document) {
    $$('[data-kitten]', root).forEach(el => {
      if (el.dataset.rendered) return;
      const make = PRESETS[el.dataset.kitten];
      if (make) { el.innerHTML = make(); el.dataset.rendered = '1'; }
    });
  }

  /* ---------------------------------------------------------
     3. FX ENGINE — one lightweight canvas for everything
     (hearts, petals, bubbles, butterflies, shooting stars,
      sparkles, click bursts). Pauses when the tab is hidden.
     --------------------------------------------------------- */
  const FX = (() => {
    const cv = $('#fx');
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    let items = [];       // ambient + burst particles share one list
    let running = false, last = 0, mode = 'intro', shootTimer = 4;
    const COL = {
      heart: ['#F3C9D4', '#DFA9B9', '#F0A5BD', '#E9D4EE'],
      petal: ['#F5CBD6', '#EBB5C4', '#F7D6DE', '#DFA9B9'],
      spark: ['#FFFFFF', '#FFF2CF', '#EBD8B8'],
      wing:  ['#E9E1F5', '#F3C9D4', '#EBD8B8']
    };
    const small = () => W < 560;
    const target = () => ({
      heart:  mode === 'intro' ? 9 : (small() ? 10 : 18),
      petal:  mode === 'night' ? 26 : (mode === 'main' ? (small() ? 7 : 12) : 0),
      bubble: mode === 'main' ? (small() ? 4 : 8) : 0,
      fly:    mode === 'main' ? (small() ? 2 : 3) : 0
    });

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(kind, fresh) {
      const p = { kind, life: 0, max: Infinity, phase: rand(0, 6.28), ox: rand(0, W) };
      p.x = p.ox;
      if (kind === 'heart') {
        Object.assign(p, { y: fresh ? rand(0, H) : H + 20, vy: -rand(22, 52), s: rand(5, 11), a: rand(.35, .7), amp: rand(10, 24), c: pick(COL.heart), rot: rand(-.3, .3) });
      } else if (kind === 'petal') {
        Object.assign(p, { y: fresh ? rand(0, H) : -20, vy: rand(20, 42), s: rand(6, 10), a: rand(.5, .85), amp: rand(18, 40), c: pick(COL.petal), rot: rand(0, 6.28), vr: rand(-1.4, 1.4) });
      } else if (kind === 'bubble') {
        Object.assign(p, { y: fresh ? rand(0, H) : H + 30, vy: -rand(10, 24), s: rand(6, 18), a: rand(.25, .5), amp: rand(6, 14) });
      } else if (kind === 'fly') {
        const dir = Math.random() < .5 ? 1 : -1;
        Object.assign(p, { x: dir > 0 ? -30 : W + 30, y: rand(H * .15, H * .75), by: 0, vx: dir * rand(22, 38), s: rand(7, 10), c: pick(COL.wing), amp: rand(18, 34) });
        p.by = p.y;
      }
      items.push(p);
    }

    function burst(x, y, opts = {}) {
      if (reduced) return;
      const { n = 10, type = 'mix' } = opts;
      for (let i = 0; i < n; i++) {
        const kind = type === 'mix' ? pick(['heart', 'heart', 'spark', 'petal']) : type;
        const ang = rand(-Math.PI * 0.95, -Math.PI * 0.05);
        const sp = rand(60, 190);
        items.push({
          kind: 'b-' + kind, x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          s: kind === 'spark' ? rand(3, 7) : rand(6, 12), life: 0, max: rand(.9, 1.7),
          rot: rand(0, 6.28), vr: rand(-4, 4), c: pick(COL[kind] || COL.heart), phase: 0
        });
      }
      start();
    }

    function shoot() {
      if (W < 10) return;
      items.push({ kind: 'shoot', x: rand(W * .2, W), y: rand(0, H * .35), vx: -rand(380, 560), vy: rand(170, 260), life: 0, max: .9, s: rand(70, 120) });
    }

    /* ---- draw helpers ---- */
    function heart(x, y, s, rot, c, a) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a; ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(0, s * .35);
      ctx.bezierCurveTo(-s * 1.1, -s * .3, -s * .5, -s, 0, -s * .35);
      ctx.bezierCurveTo(s * .5, -s, s * 1.1, -s * .3, 0, s * .35);
      ctx.fill(); ctx.restore();
    }
    function petal(x, y, s, rot, c, a) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a; ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(0, 0, s * .55, s, 0, 0, 6.283); ctx.fill(); ctx.restore();
    }
    function sparkle(x, y, s, rot, c, a) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a; ctx.fillStyle = c;
      ctx.shadowColor = c; ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s);
      ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s);
      ctx.fill(); ctx.restore();
    }
    function bubble(x, y, r, a) {
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.strokeStyle = 'rgba(223,169,185,.8)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - r * .35, y - r * .35, r * .18, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    function butterfly(x, y, s, c, t, dir) {
      const flap = Math.abs(Math.sin(t * 9)) * .75 + .25;
      ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.globalAlpha = .85; ctx.fillStyle = c;
      for (const side of [-1, 1]) {
        ctx.save(); ctx.scale(side * flap, 1);
        ctx.beginPath(); ctx.ellipse(s * .8, -s * .35, s * .9, s * .6, -.4, 0, 6.283); ctx.fill();
        ctx.beginPath(); ctx.ellipse(s * .6, s * .5, s * .6, s * .42, .4, 0, 6.283); ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1; ctx.fillStyle = '#9F6378'; ctx.fillRect(-1, -s * .6, 2, s * 1.3);
      ctx.restore();
    }

    function tick(now) {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, .05); last = now;
      ctx.clearRect(0, 0, W, H);

      // keep ambient populations topped up (not under reduced motion)
      if (!reduced) {
        const want = target();
        const have = { heart: 0, petal: 0, bubble: 0, fly: 0 };
        for (const p of items) if (have[p.kind] !== undefined) have[p.kind]++;
        for (const k in want) if (have[k] < want[k] && Math.random() < dt * 2) spawn(k, false);
        if (mode !== 'intro') {
          shootTimer -= dt;
          if (shootTimer <= 0) { shoot(); shootTimer = rand(6, 11); }
        }
      }

      const out = [];
      for (const p of items) {
        p.life += dt;
        switch (p.kind) {
          case 'heart':
            p.y += p.vy * dt; p.x = p.ox + Math.sin(p.life * 1.1 + p.phase) * p.amp;
            heart(p.x, p.y, p.s, p.rot, p.c, p.a * Math.min(1, p.y / 120)); if (p.y > -20) out.push(p); break;
          case 'petal':
            p.y += p.vy * dt; p.x = p.ox + Math.sin(p.life * .9 + p.phase) * p.amp; p.rot += p.vr * dt;
            petal(p.x, p.y, p.s, p.rot, p.c, p.a); if (p.y < H + 20) out.push(p); break;
          case 'bubble':
            p.y += p.vy * dt; p.x = p.ox + Math.sin(p.life * .8 + p.phase) * p.amp;
            bubble(p.x, p.y, p.s, p.a); if (p.y > -30) out.push(p); break;
          case 'fly':
            p.x += p.vx * dt; p.y = p.by + Math.sin(p.life * 1.4 + p.phase) * p.amp;
            butterfly(p.x, p.y, p.s, p.c, p.life, p.vx > 0 ? 1 : -1);
            if (p.x > -40 && p.x < W + 40) out.push(p); break;
          case 'shoot': {
            p.x += p.vx * dt; p.y += p.vy * dt;
            const k = 1 - p.life / p.max;
            const len = Math.hypot(p.vx, p.vy), ux = p.vx / len, uy = p.vy / len;
            const g = ctx.createLinearGradient(p.x, p.y, p.x - ux * p.s, p.y - uy * p.s);
            g.addColorStop(0, `rgba(255,255,255,${.9 * k})`); g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - ux * p.s, p.y - uy * p.s); ctx.stroke();
            if (p.life < p.max) out.push(p); break;
          }
          default: { // bursts: b-heart / b-spark / b-petal
            p.vy += 150 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
            const a = Math.max(0, 1 - p.life / p.max);
            if (p.kind === 'b-heart') heart(p.x, p.y, p.s, p.rot * .1, p.c, a);
            else if (p.kind === 'b-petal') petal(p.x, p.y, p.s * .7, p.rot, p.c, a);
            else sparkle(p.x, p.y, p.s, p.rot, p.c, a);
            if (p.life < p.max) out.push(p);
          }
        }
      }
      items = out;
      requestAnimationFrame(tick);
    }

    function start() { if (running || document.hidden) return; running = true; last = performance.now(); requestAnimationFrame(tick); }
    function stop() { running = false; }

    function init() {
      resize();
      let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
      document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
      if (!reduced) { for (let i = 0; i < 6; i++) spawn('heart', true); }
      start();
    }

    return { init, burst, setMode: m => { mode = m; }, getMode: () => mode };
  })();

  /** Convenience: burst from an event or element. */
  const love = (ev, el, opts) => { const p = pointOf(ev, el); FX.burst(p.x, p.y, opts); };

  /* ---------------------------------------------------------
     4. INTRO — loader, starry sky, envelope
     --------------------------------------------------------- */
  function buildSky() {
    const sky = $('#sky');
    const n = window.innerWidth < 560 ? 55 : 110;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const st = document.createElement('i');
      st.className = 'star';
      st.style.cssText = `left:${rand(0, 100).toFixed(1)}%;top:${rand(0, 100).toFixed(1)}%;--s:${rand(1.5, 3.6).toFixed(1)}px;--t:${rand(2.5, 6).toFixed(1)}s;--d:${rand(-6, 0).toFixed(1)}s`;
      frag.appendChild(st);
    }
    sky.appendChild(frag);
  }

  async function runLoader() {
    const loader = $('#loader');
    const fonts = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, wait(2200)]) : Promise.resolve();
    await Promise.all([wait(reduced ? 300 : 1600), fonts]);
    loader.classList.add('done');
    setTimeout(() => loader.remove(), 900);
  }

  function initIntro() {
    const btn = $('#openBtn'), env = $('#envelope'), heartOut = $('#heartOut');
    const intro = $('#intro'), story = $('#story');
    let opened = false;

    btn.addEventListener('click', async (ev) => {
      if (opened) return; opened = true;
      btn.disabled = true;
      const k = reduced ? 0.15 : 1;
      env.classList.add('open');
      await wait(700 * k);
      heartOut.classList.add('fly');
      const c = centerOf(env);
      FX.burst(c.x, c.y, { n: 14, type: 'heart' });
      intro.classList.add('opened');
      await wait(1700 * k);
      FX.burst(window.innerWidth / 2, window.innerHeight * .8, { n: 18, type: 'mix' });

      // cinematic hand-off to the story
      story.hidden = false;
      document.body.classList.remove('locked');
      window.scrollTo(0, 0);
      FX.setMode('main');
      intro.classList.add('leaving');
      initScroll();   // observers need the story to be visible
      await wait(1300 * k);
      intro.hidden = true;
      const h = $('#letter h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    });
  }

  /* ---------------------------------------------------------
     5. SCROLL — progress bar, reveals, background moods
     --------------------------------------------------------- */
  let scrollReady = false;
  function initScroll() {
    if (scrollReady) return; scrollReady = true;

    // stagger index for line-by-line writing
    $$('.reveal-lines').forEach(box => $$('p', box).forEach((p, i) => p.style.setProperty('--i', i)));

    // progress bar
    const bar = $('#progressBar');
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();

    // reveal on enter
    const targets = $$('.reveal, .reveal-lines, .write');
    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach(t => t.classList.add('in'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: .2, rootMargin: '0px 0px -8% 0px' });
      targets.forEach(t => io.observe(t));
    }

    // soft background transitions between sections
    const layer = $('#bgLayer');
    if ('IntersectionObserver' in window) {
      const mood = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          layer.style.backgroundColor = e.target.dataset.mood || '';
          FX.setMode(e.target.id === 'final' ? 'night' : 'main');
        });
      }, { threshold: .4 });
      $$('.sec').forEach(s => mood.observe(s));
    }
  }

  /* ---------------------------------------------------------
     6. GALLERY + MODAL
     --------------------------------------------------------- */
  const heartIcon = '<svg viewBox="-24 -24 48 40" aria-hidden="true"><path d="M0 10 C-22 -4 -12 -22 0 -10 C12 -22 22 -4 0 10Z" fill="#DFA9B9"/></svg>';

  function photoMarkup(m) {
    return m.photo
      ? `<img src="${m.photo}" alt="${m.title}" loading="lazy" decoding="async">`
      : `<span class="ph-empty">${heartIcon}<small>Photo ikkada vasthundhi ♡</small></span>`;
  }
  /** If a photo path is wrong, quietly fall back to the placeholder (no broken images). */
  function guardImages(root) {
    $$('img', root).forEach(img => img.addEventListener('error', () => {
      const holder = document.createElement('span');
      holder.className = 'ph-empty'; holder.innerHTML = `${heartIcon}<small>Photo ikkada vasthundhi ♡</small>`;
      img.replaceWith(holder);
    }, { once: true }));
  }

  function buildGallery() {
    const grid = $('#polaroids');
    const modal = $('#modal'), mPhoto = $('#modalPhoto'), mCap = $('#modalCap'), mNote = $('#modalNote'), mClose = $('#modalClose');
    let opener = null;

    CONFIG.memories.forEach((m, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'polaroid';
      b.style.setProperty('--r', `${(i % 2 ? 1 : -1) * (1.2 + (i % 3) * 1.1)}deg`);
      b.setAttribute('aria-label', `${m.title} — pedhadi ga chudu`);
      b.innerHTML = `<span class="tape"></span><span class="ph">${photoMarkup(m)}</span><span class="hand pcap">${m.title}</span>`;
      guardImages(b);
      b.addEventListener('click', (ev) => {
        opener = b;
        mPhoto.innerHTML = photoMarkup(m); guardImages(mPhoto);
        mCap.textContent = m.title; mNote.textContent = m.note || '';
        modal.hidden = false; mClose.focus();
        love(ev, b, { n: 8, type: 'heart' });
      });
      if (finePointer) b.addEventListener('pointerenter', () => { const c = centerOf(b); FX.burst(c.x, c.y - 30, { n: 3, type: 'heart' }); });
      grid.appendChild(b);
    });

    const close = () => { modal.hidden = true; if (opener) opener.focus(); };
    mClose.addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });
  }

  /* ---------------------------------------------------------
     7. KITTEN WORLD + PROMISES
     --------------------------------------------------------- */
  function buildKittenWorld() {
    const grid = $('#kittenGrid');
    CONFIG.garden.forEach(g => {
      const t = document.createElement('button');
      t.type = 'button'; t.className = 'k-tile';
      t.setAttribute('aria-label', `${g.cap} — kitten ni tap cheyyi`);
      t.innerHTML = `<span class="bubble" role="status"></span><span class="kt-art">${PRESETS[g.kitten]()}</span><span class="cap">${g.cap}</span>`;
      const bubble = $('.bubble', t), art = $('.kitten', t);
      let timer;
      t.addEventListener('click', (ev) => {
        restart(art, 'hop');
        bubble.textContent = g.msg; bubble.classList.add('show');
        clearTimeout(timer); timer = setTimeout(() => bubble.classList.remove('show'), 2800);
        love(ev, t, { n: 12, type: 'mix' });
      });
      grid.appendChild(t);
    });
  }

  function initPromises() {
    $$('.promise').forEach(card => {
      const art = $('.kitten', card);
      const go = (ev) => { restart(art, 'hop'); love(ev, card, { n: 9, type: 'heart' }); };
      card.addEventListener('click', go);
      card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      if (finePointer) card.addEventListener('pointerenter', () => restart(art, 'hop'));
    });
  }

  /* ---------------------------------------------------------
     8. SPECIAL INTERACTIONS
     --------------------------------------------------------- */
  // A. Secret letter
  function initSecretLetter() {
    const btn = $('#secretBtn'), card = $('#secretCard');
    btn.addEventListener('click', (ev) => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      card.classList.toggle('open', open);
      card.setAttribute('aria-hidden', String(!open));
      if (open) love(ev, btn, { n: 12, type: 'heart' });
    });
  }

  // B. Memory stars
  function initMemoryStars() {
    const sky = $('#starSky'), cap = $('#starCaption');
    CONFIG.stars.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mstar'; b.textContent = '✦';
      b.style.cssText = `left:${s.x}%;top:${s.y}%;--d:${(i * -0.7).toFixed(1)}s`;
      b.setAttribute('aria-label', `Memory star ${i + 1}`);
      b.addEventListener('click', (ev) => {
        b.classList.add('seen');
        cap.textContent = s.text;
        love(ev, b, { n: 8, type: 'spark' });
      });
      sky.appendChild(b);
    });
  }

  // C. Flower garden
  function flowerSvg(color) {
    let petals = '';
    for (let i = 0; i < 6; i++) {
      petals += `<ellipse cx="30" cy="12" rx="8.5" ry="13" fill="${color}" transform="rotate(${i * 60} 30 26)"/>`;
    }
    return `<svg viewBox="0 0 60 96" aria-hidden="true">
      <path class="stem" d="M30 30 C28 56 32 74 30 94" stroke="#B9D4B0" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M30 70 q-14 -2 -16 -14 q14 0 16 14Z" fill="#CBE3C2"/>
      <g class="petals">${petals}<circle cx="30" cy="26" r="7" fill="#EBD8B8"/><circle cx="30" cy="26" r="3" fill="#fff" opacity=".6"/></g>
    </svg>`;
  }
  function initFlowers() {
    const row = $('#flowerRow'), cap = $('#flowerCaption');
    const colors = ['#F3C9D4', '#E9E1F5', '#DFA9B9', '#EBD8B8', '#F3C9D4', '#E9E1F5', '#DFA9B9'];
    const flowers = colors.map((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'flower';
      b.setAttribute('aria-label', `Puvvu ${i + 1}`); b.setAttribute('aria-pressed', 'false');
      b.innerHTML = flowerSvg(c);
      b.addEventListener('click', (ev) => {
        const on = !b.classList.contains('bloom');
        b.classList.toggle('bloom', on);
        b.setAttribute('aria-pressed', String(on));
        if (on) love(ev, b, { n: 9, type: 'petal' });
        const count = flowers.filter(f => f.classList.contains('bloom')).length;
        cap.textContent = count === flowers.length ? CONFIG.flowerMessages.all : (count ? CONFIG.flowerMessages.some : 'Puvvulni tap cheyyi, bloom avuthayi ✿');
      });
      row.appendChild(b);
      return b;
    });
  }

  // D. Kitten surprise
  function initKittenSurprise() {
    const box = $('#surprise'), q = $('#surpriseBtn'), msg = $('#surpriseMsg'), art = $('.kitten', box);
    let i = -1;
    const next = (ev) => {
      i = (i + 1) % CONFIG.kittenSurprise.length;
      msg.textContent = CONFIG.kittenSurprise[i];
      restart(art, 'hop');
      love(ev, box, { n: 10, type: 'mix' });
    };
    q.addEventListener('click', (ev) => { box.classList.add('open'); next(ev); });
    box.addEventListener('click', (ev) => { if (box.classList.contains('open') && ev.target !== q) next(ev); });
  }

  // E. Interactive heart
  function initBigHeart() {
    const btn = $('#bigHeart'), cap = $('#heartCaption');
    let i = -1;
    btn.addEventListener('click', (ev) => {
      restart(btn, 'tap');
      i = (i + 1) % CONFIG.heartMessages.length;
      cap.textContent = CONFIG.heartMessages[i];
      love(ev, btn, { n: 16, type: 'heart' });
    });
    btn.addEventListener('animationend', () => btn.classList.remove('tap'));
  }

  // Desktop-only soft glowing cursor + subtle sparkle trail
  function initCursor() {
    if (!finePointer || reduced) return;
    const glow = $('#glow'); let lastT = 0;
    window.addEventListener('pointermove', e => {
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      const now = performance.now();
      if (now - lastT > 90 && !document.body.classList.contains('locked')) {
        lastT = now; FX.burst(e.clientX, e.clientY, { n: 1, type: 'spark' });
      }
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     9. BOOT
     --------------------------------------------------------- */
  function boot() {
    renderKittens();
    buildSky();
    buildGallery();
    buildKittenWorld();
    initPromises();
    initSecretLetter();
    initMemoryStars();
    initFlowers();
    initKittenSurprise();
    initBigHeart();
    initCursor();
    FX.init();
    initIntro();
    runLoader();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
