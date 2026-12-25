/*
 * The frame that the films and the toys share: a sheet to draw on, the controls under it, the credits, and the way to the next piece.
 *
 * A piece is a script beside its page. It says what it is and how it is drawn on a sheet of any size, so that its own page (`page`) and the page of
 * all the pieces (index.html, `contents`) draw the same thing, both of them live:
 *
 *   Pieces.define('desk', { verb, who, marks, fit, from, light, controls, hand }, (stage) => ({ scene, duration, rest, keys, seek, choose }));
 *
 * verb   What its button says.
 * who    Whom it may be drawn with, one at a time; a film, which has a cast of its own, says `cast` instead.
 * marks  What the box is called that shows its workings, if it has any. `stage.marks()` says whether they are asked for.
 * fit    For a piece that stands on the page's own rules: how many units have to fit `across` and `over` the ground, how many rules lie `under`
 *        it, and its `shape`, tall for wide. A film has none: it is 1280 by 720 of its own units, in a panel.
 * light  'own' for one that brings its own day and night.
 * hand   What a toy does in the reader's hand on its own page, in place of the slider of a film: `Pieces.round` for one to look round.
 *
 * `seek(t)` draws it at a moment, `rest` is the moment it waits at, and `choose(id)` puts somebody else in it and returns what that changes.
 * `?film` is the sheet alone, for `tools/render.py film`, which looks for the global `film`; `?who=yuda` is that of another friend.
 */
globalThis.Pieces = (() => {
  'use strict';
  const { cast, space: { quat, mix } } = PhyFriends, { friends, host } = cast, NS = 'http://www.w3.org/2000/svg';
  const LIST = [ // In the order of the pages: each leads to the next, and the last to the first.
    ['ruled_sea', 'the ruled sea'], ['goes_up', 'phy goes up'], ['friends_round', 'phy has friends round'], ['relay', 'the baton is a pencil'], ['other_end', 'the other end is Howdi'],
    ['stave', 'five lines, five fwiends'], ['desk', 'the desk has a back'], ['stage', 'anybody, from any side'], ['disc', 'twelve drawings of one leap'],
  ];
  const FIVE = ['phy', 'howdi', 'yuda', 'yuanyuan', 'terry'], all = {};
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), dark = matchMedia('(prefers-color-scheme: dark)');

  const define = (name, about, make) => { all[name] = { name, ...about, make }; };
  const handle = (id) => (id === host ? 'rareone0602' : friends[id].credit.handle);
  const credit = (id) => `${friends[id].name} ${id === host ? 'is' : 'belongs to'} <a href="${friends[id].credit.href}">${handle(id)}</a>`;

  // ---- A set in the reader's hand

  /** The turn of a set for a camera that has gone `yaw` degrees round it to the right and `pitch` up. */
  const side = (yaw, pitch) => quat.from({ yaw: -yaw, pitch: -pitch });
  const VIEWS = { 'three-quarter': [-32, 16], 'eye level': [0, 0], 'from behind': [180, 14], overhead: [0, 90], underneath: [-24, -52] };
  /**
   * The `hand` of a toy that is looked round: `draw(time, q)`, with `q` for `scene.camera`. A drag turns the set as a palm turns a ball, over the top, underneath
   * and upside down, for there is no angle in it that could lock; let go of, it runs on a little. The arrow keys turn it too, and the button sends it round.
   */
  function round({ piece, plate, play, filmed, calm }) {
    const verb = play.textContent, STEP = 15; // Degrees to a key.
    let q = side(...VIEWS['three-quarter']), goal = null, spin = [0, 0, 0], held = null, going = false, time = 0, last = 0, seen = true;
    const draw = () => piece().draw(time, q), go = (on) => { going = on; play.textContent = on ? 'stop' : verb; };
    const to = (way) => { spin = [0, 0, 0]; goal = way; if (calm.matches) { q = goal; goal = null; draw(); } };
    draw();
    if (filmed) return draw;
    Object.assign(plate, { tabIndex: 0, role: 'group', ariaLabel: 'a set to look round: the arrow keys turn it' });
    plate.onpointerdown = (e) => { if (e.button) return; go(false); goal = null; spin = [0, 0, 0]; held = [e.clientX, e.clientY, e.timeStamp]; plate.setPointerCapture(e.pointerId); plate.classList.add('held'); };
    plate.onpointermove = (e) => {
      if (!held) return;
      const [dx, dy, dt] = [e.clientX - held[0], e.clientY - held[1], Math.max(8, e.timeStamp - held[2])], by = 200 / Math.min(plate.clientWidth, 700);
      held = [e.clientX, e.clientY, e.timeStamp]; q = quat.dragged(q, dx, dy, by); spin = [-dy, dx, 0].map((v, i) => mix(spin[i], (v * by) / dt, 0.5));
      if (calm.matches) draw();
    };
    plate.onpointerup = plate.onpointercancel = (e) => { if (!held) return; if (calm.matches || e.timeStamp - held[2] > 60) spin = [0, 0, 0]; held = null; plate.classList.remove('held'); };
    plate.onkeydown = (e) => { const way = { ArrowLeft: [STEP, 0], ArrowRight: [-STEP, 0], ArrowUp: [0, STEP], ArrowDown: [0, -STEP] }[e.key]; if (way) { e.preventDefault(); go(false); to(quat.dragged(goal ?? q, ...way)); } };
    const views = document.querySelector('.views');
    views.innerHTML = Object.keys(VIEWS).map((name) => `<button type="button" class="btn quiet">${name}</button>`).join(' ');
    views.onclick = ({ target }) => { if (VIEWS[target.textContent]) { go(false); to(side(...VIEWS[target.textContent])); } };
    play.onclick = () => { goal = null; go(!going); };
    new IntersectionObserver(([{ isIntersecting }]) => { seen = isIntersecting; }).observe(plate);
    requestAnimationFrame(function tick(at) {
      const ms = Math.min(100, at - (last || at)), speed = Math.hypot(...spin); last = at;
      requestAnimationFrame(tick);
      if (!seen || (calm.matches && !going)) return; // Whoever asks for less motion has it still, until they turn it.
      if (!calm.matches) time += ms / 1000;
      if (going) q = quat.mul(q, quat.about([0, 1, 0], -0.026 * ms)); // On its own axis, however it is tipped.
      else if (goal) { q = quat.slerp(q, goal, 1 - Math.exp(-ms / 140)); if (Math.hypot(...quat.log(quat.mul(goal, quat.back(q)))) < 0.05) [q, goal] = [goal, null]; } else if (!held && speed > 1e-3) { q = quat.mul(quat.about(spin, speed * ms), q); spin = spin.map((v) => v * Math.exp(-ms / 260)); }
      draw();
    });
    Object.assign(plate, { turned: () => q });
    return draw;
  }

  // ---- What a toy draws its workings with, in blue pencil

  const element = (parent, name, kind) => { const made = parent.appendChild(document.createElementNS(NS, name)); made.setAttribute('class', kind); return made; };
  const line = (points, kind = '') => `<path class="${kind}" d="M${points.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}"/>`;

  /** Puts a piece on a sheet: `sheet` is an element, and a piece that stands on the page's rules is told where the ground is and how large a unit. */
  function open(name, sheet, { rule, unit, wide = sheet.clientWidth, tall = sheet.clientHeight, marks = () => false, filmed = false } = {}) {
    const about = all[name];
    sheet.classList.add(name);
    sheet.innerHTML = '<div class="drawn"></div>';
    const piece = about.make({ host: sheet.firstChild, wide, tall, rule, unit, marks, filmed });
    if (!about.fit && !filmed) sheet.insertAdjacentHTML('beforeend', '<svg class="edge" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><path d="M-3 3C330 0 900 5 1604 2M1598-4C1600 260 1596 610 1599 905M1604 898C1100 901 520 896-4 899M3 904C0 640 5 280 1-5"/></svg>');
    if (about.light !== 'own') dark.addEventListener('change', () => { if (sheet.contains(piece.scene.svg)) for (const scene of [piece.scene, ...(piece.under ?? [])]) scene.sheet(); });
    return Object.assign(piece, piece.choose?.(host));
  }

  /** Settles once the pencils of a piece have the picture of their grain, or after three seconds without it. */
  async function ready({ scene, pencils = [scene.pencil] }) {
    await document.fonts.load('300 40px "Shantell Sans"');
    for (let i = 0; i < 60 && !pencils.every(({ defs }) => defs.querySelector('feImage')); i++) await new Promise((done) => { setTimeout(done, 50); });
  }

  /** A piece's own page: its sheet, its controls, its credits and the two pieces next to it. */
  function page(name) {
    const about = all[name], { verb, who, marks, fit, from = 0 } = about, asked = new URLSearchParams(location.search), filmed = asked.has('film');
    const plate = document.querySelector('.plate'), body = document.body, at = LIST.findIndex(([each]) => each === name);
    if (filmed) body.classList.add('film');
    plate.insertAdjacentHTML('afterend', `<p class="bar"><button type="button" class="btn play">${verb}</button>`
      + (who ? `<select class="field who" aria-label="who">${who.map((id) => `<option value="${id}">${friends[id].name}</option>`).join('')}</select>` : '')
      + (about.controls ?? '<input type="range" class="moment" min="0" step="0.005" aria-label="the moment">')
      + (marks ? `<label class="check"><input type="checkbox" class="marks">${marks}</label>` : '') + '</p><p class="found" role="status"></p>');
    const [before, after] = [LIST.at(at - 1), LIST[(at + 1) % LIST.length]], turn = ([to, title], way) => `<a rel="${way}" href="${to}.html">${title}</a>`;
    body.insertAdjacentHTML('beforeend', `<footer><p class="turn">${turn(before, 'prev')}${turn(after, 'next')}</p>`
      + '<ul><li class="credit"></li><li>drawn live by <a href="https://github.com/rareone0602/phy_friends/tree/main/lib/fwiends">their library</a></li></ul></footer>');
    const [play, moment, whom, box, found, credits] = ['.play', '.moment', '.who', '.marks', '.found', '.credit'].map((which) => document.querySelector(which));
    if (who) whom.value = who.includes(asked.get('who')) ? asked.get('who') : host;

    let piece, laid = '', now = null, playing = 0;
    /** A sheet as large as the window has room for: for a piece on the page's rules, a whole number of them tall, with the ground on one. */
    const lay = () => {
      let size = {};
      if (fit) {
        const L = parseFloat(getComputedStyle(plate).getPropertyValue('--L')), wide = plate.clientWidth, tall = filmed ? innerHeight : L * Math.max(8, Math.floor(Math.min(innerHeight * 0.64 - L, wide * fit.shape) / L)), ground = fit.ground ? tall * fit.ground : L * (Math.floor(tall / L) - fit.under) - 0.5;
        plate.style.height = `${tall}px`;
        size = { wide, tall, rule: ground, unit: Math.min((fit.ground ? tall : ground) / fit.over, wide / fit.across) };
      }
      const key = JSON.stringify(size);
      if (key === laid) return;
      laid = key;
      piece = open(name, plate, { ...size, marks: () => Boolean(box?.checked), filmed });
    };
    const seek = (t, frame = 0) => { now = t; piece.seek(t, frame); if (moment) moment.value = t; };
    const choose = () => {
      Object.assign(piece, piece.choose?.(whom.value));
      if (moment) moment.max = piece.duration;
      found.textContent = piece.found?.() ?? '';
      credits.innerHTML = (who ? [whom.value] : about.cast).map(credit).join(', ');
      if (filmed && who) { plate.querySelector('.written')?.remove(); plate.insertAdjacentHTML('beforeend', `<p class="written hand">${friends[whom.value].name} <span>${handle(whom.value)}</span></p>`); } // A sheet by itself says whose friend it is.
    };
    const stop = () => { cancelAnimationFrame(playing); playing = 0; play.textContent = verb; };
    const run = () => {
      const start = performance.now() - 1000 * (now >= piece.duration - 0.01 || now === piece.rest ? from : now);
      let last = start, frame = 0;
      const tick = (time) => {
        const t = Math.max(0, time - start) / 1000;
        frame = time - last < 25 ? frame + 1 : 0; last = time;
        seek(Math.min(t, piece.duration), frame);
        if (t < piece.duration) playing = requestAnimationFrame(tick); else stop();
      };
      play.textContent = 'stop';
      playing = requestAnimationFrame(tick);
    };
    lay(); choose();
    const redraw = about.hand?.({ piece: () => piece, plate, play, filmed, calm }) ?? (() => seek(Math.min(now, piece.duration))); // A piece that has no beginning is in the reader's hand instead.
    if (!about.hand) {
      seek(filmed ? 0 : piece.rest); // It waits on its best moment, and is played from the start.
      play.onclick = () => (playing ? stop() : run());
      moment.oninput = () => { stop(); seek(Number(moment.value)); };
    }
    const again = () => { choose(); redraw(); };
    if (whom) whom.onchange = again;
    if (box) box.onchange = again;
    if (!filmed) addEventListener('resize', () => { const was = laid; lay(); if (laid === was) redraw(); else again(); });
    globalThis.film = { fps: 30, size: [1280, 720], ready: ready(piece), part: '', keys: [], seek, get duration() { return piece.duration; }, get scene() { return piece.scene; }, ...(piece.keys && { keys: piece.keys }), ...(piece.part && { part: piece.part }) };
  }

  /** The page of all of them: each is drawn as it comes near the window, and the one that the reader is at runs on from where it was left. */
  function contents() {
    const touch = matchMedia('(hover: none)'), L = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--L'));
    const ones = [...document.querySelectorAll('.pieces a')].map((link) => { const sheet = link.querySelector('[data-piece]'); return { link, sheet, video: link.querySelector('video'), name: sheet?.dataset.piece, fit: sheet && all[sheet.dataset.piece].fit }; });
    const toys = ones.filter(({ fit }) => fit);
    /** Puts one on its sheet. The toys in a row stand on one rule, and are all to the scale of the one that has least room. */
    const lay = (one) => {
      let size = {};
      if (one.fit) {
        const row = toys.filter(({ link }) => link.offsetTop === one.link.offsetTop), unit = Math.min(...row.map(({ link, fit }) => link.clientWidth / fit.across)), rules = Math.ceil((Math.max(...row.map(({ fit }) => fit.over)) * unit) / L()), ground = rules * L() - 0.5;
        one.sheet.style.height = `${(rules + 1) * L()}px`;
        size = { wide: one.link.clientWidth, tall: (rules + 1) * L(), unit, rule: one.fit.ground ? ground - (1 - one.fit.ground) * one.fit.over * unit * 0.8 : ground };
      }
      one.piece = open(one.name, one.sheet, size);
      one.piece.seek(one.t ??= one.piece.rest);
    };
    const near = new IntersectionObserver(async (seen) => {
      for (const { target, isIntersecting } of seen) {
        const one = ones.find(({ sheet }) => sheet === target);
        if (!isIntersecting || one.piece) continue;
        near.unobserve(target);
        lay(one);
        await new Promise(requestAnimationFrame); // One at a time, so that the page can be scrolled meanwhile.
      }
    }, { rootMargin: '500px' });
    for (const one of ones) if (one.sheet) { if (one.fit) one.sheet.style.height = `${8 * L()}px`; near.observe(one.sheet); }

    let at = null, last = 0, frame = 0;
    const tick = (time) => {
      if (!at) { last = 0; return; }
      requestAnimationFrame(tick);
      const { piece } = at, dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
      last = time;
      if (!piece) return;
      at.t += dt;
      if (at.t > piece.duration + 1) at.t = 0; // It stands for a second at its end.
      piece.seek(Math.min(at.t, piece.duration), ++frame);
    };
    const go = (one) => {
      if (one === at || calm.matches) return;
      at?.video?.pause();
      const idle = !at;
      at = one;
      if (at?.piece && at.t >= at.piece.duration - 0.01) at.t = 0; // One that waits at its end begins at once.
      at?.video?.play().catch(() => {});
      if (at && idle) requestAnimationFrame(tick);
    };
    for (const one of ones) {
      one.link.addEventListener('pointerenter', ({ pointerType }) => { if (pointerType !== 'touch') go(one); });
      one.link.addEventListener('pointerleave', ({ pointerType }) => { if (pointerType !== 'touch') go(null); });
      one.link.addEventListener('focus', () => { if (one.link.matches(':focus-visible')) go(one); });
      one.link.addEventListener('blur', () => { if (at === one) go(null); });
    }
    addEventListener('scroll', () => { // Without a pointer, it is the one in the middle of the window.
      if (!touch.matches) return;
      const off = ({ link }) => { const { top, bottom } = (link.firstElementChild).getBoundingClientRect(); return Math.abs((top + bottom) / 2 - innerHeight / 2); }, first = ones.reduce((a, b) => (off(b) < off(a) ? b : a));
      go(off(first) < innerHeight * 0.4 ? first : null);
    }, { passive: true });
    let wide = innerWidth;
    addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; for (const one of ones) if (one.piece) { if (one.fit) lay(one); else one.piece.seek(Math.min(one.t, one.piece.duration)); } });
    document.querySelector('.credits').innerHTML = [...FIVE, 'claude'].map(credit).join(', ');
  }

  return { LIST, FIVE, all, define, open, page, contents, round, side, credit, handle, element, line };
})();
