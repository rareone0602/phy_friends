/*
 * The sheet (index.html): everybody alive on it, its rules as strings, somebody up close, and the way out to sea.
 *
 *   #howdi       Howdi up close, to be turned any way round, stroked and greeted
 *   #run         everybody runs, on all fours (herd.js): the title leads there, and does not say so
 *   #sea         the sheet swells, and the host has the boat; #sea=howdi gives it to Howdi
 *   ?film        at sea nothing moves by itself: see helm.js
 *
 * Everybody is a picture of their own (sprite.js), drawn anew only when their pose changes and moved by the browser. One clock runs the pictures, the wave they come
 * alive in and the strings; it stops when nothing moves, so a sheet that is left alone costs nothing.
 */
(() => {
  'use strict';
  if (!document.querySelector('.friends')) return;
  const PF = globalThis.PhyFriends, RS = globalThis.RuledSea, { cast, live } = PF, { clamp, mix, smooth } = PF.space, { keyOf } = PF.paint, FRIENDS = cast.friends;
  const root = document.documentElement, $ = (selector, from = document) => from.querySelector(selector), sheet = $('.sheet'), grid = $('.friends'), announcer = $('.announcer');
  const night = matchMedia('(prefers-color-scheme: dark)'), upright = matchMedia('(max-aspect-ratio: 1/1), (max-width: 760px)'), SPEC = 'https://github.com/rareone0602/phy_friends/blob/main/lib/fwiends/characters';
  const UNITS = 64; // Of a friend, to a rule.
  const ONS = 1000 / 12; // A drawing is new at most every other frame of a film.
  const BUDGET = 7; // Milliseconds of a frame for drawing.
  const HEAVY = 20; // Milliseconds from one picture of a run to the next, where two friends are too many to run.
  const WAVE = 9; // Places a second.
  const ABOUT = 9000; // Milliseconds after the reader's last move in which the others still blink.
  const later = (ms) => new Promise((done) => { setTimeout(done, ms); });
  RS.touch = matchMedia('(pointer: coarse)').matches;
  const sound = new RS.Sound();

  // ---- How the sheet lies

  const ROW = 8; // Rules from one row to the next, as in the stylesheet.
  const size = {}; // `L` is a rule in pixels, `across` as in the stylesheet, `margin` the place of its margin line and `middle` that of each column.
  function measure() {
    const bent = sheet.style.transform; sheet.style.transform = ''; // As it lies when nobody is up close.
    const box = sheet.getBoundingClientRect(), at = grid.getBoundingClientRect(), across = upright.matches ? 3 : 7;
    Object.assign(size, { across, L: at.width / across / 5.8, margin: parseFloat(getComputedStyle(sheet).paddingLeft), left: at.left - box.left, wide: at.width, high: box.height, first: Math.round((at.top - box.top) / (at.width / across / 5.8)) + 5 });
    sheet.style.transform = bent;
  }
  const ground = (i) => size.first + Math.floor(i / size.across) * ROW; // The rule somebody sits on, from the head of the sheet,
  const column = (i) => size.left + ((i % size.across) + 0.5) * 5.8 * size.L; // and how far in.

  // ---- The crowd

  const crowd = [...grid.children].map((el, i) => ({ el, i, id: el.dataset.id, rig: $('.rig', el), canvas: document.createElement('canvas'), block: PF.specs[el.dataset.id].kind === 'block', key: '', look: [0, 0], hop: 0, bob: 0, squash: 0, was: '', shut: false }));
  /** How somebody sits when nothing happens. After dark they hold a lantern, and Claude has its laptop open. */
  const rest = (f) => (!night.matches ? {} : f.block ? { laptop: 1 } : { arms: { L: PF.lantern.arm } });
  const posed = (f, more = {}) => {
    const pose = { ...rest(f), look: f.look, ...(f.block ? {} : { head: { yaw: f.look[0] * 16, pitch: f.look[1] * -7 } }), ...(f.shut ? { blink: 1 } : {}), ...more };
    if (more.arms && pose.arms !== rest(f).arms && !f.block && night.matches && (more.arms.L.k ?? 1) < 1) pose.arms = { ...more.arms, L: { to: PF.space.mix3(PF.lantern.arm.to, more.arms.L.to, more.arms.L.k), k: 1 } };
    return pose;
  };
  const queue = new Map(), acts = new Set(); // Drawings that are due, and what moves: each is called with the time until it returns false.
  let frame = 0, alive = false;
  const run = () => { frame ||= requestAnimationFrame(tick); };
  const act = (does) => { acts.add(does); run(); };
  function want(f, pose = posed(f)) { const key = keyOf(pose); if (key === f.key) { queue.delete(f); return; } queue.set(f, [key, pose]); run(); }
  function tick(now) {
    for (const does of acts) if (does(now) === false) acts.delete(does);
    const until = performance.now() + BUDGET;
    for (const [f, [key, pose]] of queue) { queue.delete(f); f.key = key; f.sprite.draw(pose); if (performance.now() > until) break; }
    for (const f of crowd) { const y = f.hop + f.bob, way = Math.abs(y) > 0.02 || f.squash ? `translateY(${y.toFixed(2)}px) scale(${(1 + f.squash * 0.5).toFixed(3)}, ${(1 - f.squash).toFixed(3)})` : ''; if (way !== f.was) f.canvas.style.transform = f.was = way; }
    frame = acts.size || queue.size ? requestAnimationFrame(tick) : 0;
  }

  /** Draws everybody at the size they have now, one after another, and then takes the poster away. */
  let made = 0;
  async function draw() {
    const mine = ++made; measure(); size.drawn = size.L;
    const dark = night.matches;
    for (const f of crowd) {
      const canvas = document.createElement('canvas'), sprite = new PF.Sprite(canvas, f.id, { unit: size.L / UNITS, dark, holds: dark && !f.block ? PF.lantern : null });
      await sprite.ready;
      if (mine !== made) return;
      f.key = keyOf(posed(f)); sprite.draw(posed(f)); f.next = { canvas, sprite };
      await new Promise((done) => { requestAnimationFrame(() => setTimeout(done)); });
      if (mine !== made) return;
    }
    for (const f of crowd) { f.canvas.remove(); Object.assign(f, f.next); f.rig.prepend(f.canvas); f.el.style.setProperty('--ground', PF.specOf(f.id).ground ?? PF.GROUND.sit); if (f.key !== keyOf(posed(f))) want(f); }
    root.classList.add('live'); alive = true;
  }

  /** The wave they come alive in: it goes once down the sheet, and the rules ring as it passes. Everybody has two drawings for it, made before it sets out, with their arms on the way and up; the one at rest is put by as they leave it, and once they are back in it all three are let go. */
  async function wave() {
    if (live.calm()) return;
    const mine = made, stages = crowd.map(() => [null]);
    for (let i = 0; i < 2 * crowd.length;) {
      const until = performance.now() + BUDGET;
      do { const f = crowd[i >> 1]; stages[f.i].push(f.sprite.still(lifted(f, i % 2 ? 0 : -1.05))); i++; } while (i < 2 * crowd.length && performance.now() < until);
      await new Promise((done) => { requestAnimationFrame(done); });
      if (mine !== made || now.at !== 'sheet') return;
    }
    const from = performance.now(), { across } = size, late = (f) => (f.i % across) * 0.7 + Math.floor(f.i / across) * (across > 3 ? 3 : 1.4), last = Math.max(...crowd.map(late));
    act((time) => {
      const at = ((time - from) / 1000) * WAVE - 4, over = at > last + 4 || now.at !== 'sheet' || mine !== made;
      for (const f of crowd) {
        const { hop = 0, squash = 0, arms } = PF.lift(over ? 9 : at - late(f), f.id), k = arms ? arms.L.k ?? arms.L / 42 : 0, stage = k < 0.2 ? 0 : k < 0.72 ? 1 : 2;
        f.hop = -hop * (size.L / UNITS); f.squash = squash;
        if (stage !== (f.stage || 0)) {
          if (!f.stage) { stages[f.i][0] = f.sprite.still(); f.sat = f.key; }
          f.stage = stage; queue.delete(f); f.sprite.show(stages[f.i][stage]); f.key = stage ? '' : f.sat;
          if (!stage) for (const canvas of stages[f.i]) canvas.width = 0; // Its pixels go now, and not when the browser next tidies up.
        }
        if (!f.rung && at > late(f) + 1.2) { f.rung = true; if (f.i % across === (across > 3 ? 3 : 1)) pluck(ground(f.i), column(f.i), 0.35, true); }
      }
      if (over) for (const f of crowd) f.rung = false;
      return !over;
    });
  }
  const lifted = (f, u) => { const { hop, squash, ...pose } = PF.lift(u, f.id); return posed(f, pose); };

  // The others look at the reader's hand, and blink for as long as somebody is there.
  let hand = null, about = -1e9, gazing = false, blinks = 0;
  function gaze() {
    about = performance.now();
    blinks ||= setTimeout(blink, 900);
    if (gazing || !alive || now.at !== 'sheet') return;
    gazing = true; let drawn = 0;
    act((time) => {
      if (time - drawn < ONS) return true;
      drawn = time;
      const box = sheet.getBoundingClientRect(), { L } = size;
      for (const f of crowd) {
        const dx = hand ? (hand[0] - box.left - column(f.i)) / L : 0, dy = hand ? (hand[1] - box.top) / L - ground(f.i) + 3 : 0, near = hand ? 1 - smooth(6, 10, Math.hypot(dx, dy)) : 0, step = (v) => Math.round(clamp(v, -1, 1) * near * 4) / 4;
        f.look = [step(dx / 5), step(dy / 5)]; want(f);
      }
      if (time - about < 250) return true;
      return gazing = false;
    });
  }
  function blink() {
    blinks = 0;
    if (performance.now() - about > ABOUT || live.calm() || document.hidden || now.at !== 'sheet') return;
    const f = crowd[Math.floor(Math.random() * crowd.length)];
    if (!acts.size) { f.shut = true; want(f); setTimeout(() => { f.shut = false; want(f); }, 120); }
    blinks = setTimeout(blink, 350 + Math.random() * 900);
  }

  /** Whoever is pointed at gives a small hop. */
  function perk(f) {
    if (f.perks || !alive || now.at !== 'sheet' || live.calm()) return;
    f.perks = true; const from = performance.now();
    act((time) => { const t = clamp((time - from) / 240, 0, 1); f.hop = -0.17 * size.L * Math.sin(t * Math.PI); return f.perks = t < 1; });
  }
  for (const f of crowd) { f.rig.addEventListener('pointerenter', (event) => { if (event.pointerType !== 'touch' && !event.buttons) perk(f); }); f.rig.addEventListener('focus', () => { if (f.rig.matches(':focus-visible')) perk(f); }); }

  // ---- The rules, which are strings

  const strings = new Map(), LASTS = 1.9;
  /** Plucks a rule at `x`, so hard. It swings between its ends as a string does, and whoever sits on it goes with it. */
  function pluck(k, x, force = 1, quiet = false) {
    const { L } = size, wide = sheet.offsetWidth, last = Math.floor((size.high + 1) / L);
    if (k < 2 || k > last || live.calm()) { if (!quiet && k >= 2) sound.pluck(Math.round(clamp((k - 2) / (last - 2), 0, 1) * 20)); return; }
    if (!quiet) sound.pluck(Math.round(clamp((k - 2) / (last - 2), 0, 1) * 20));
    let string = strings.get(k);
    if (!string) {
      const dots = Math.min(2, devicePixelRatio || 1), canvas = Object.assign(document.createElement('canvas'), { className: 'string', width: Math.round(wide * dots), height: Math.round((2 * L - 1) * dots) });
      canvas.style.top = `${(k - 1) * L}px`; canvas.style.backgroundPosition = `var(--margin-x) 0, 0 ${-(k - 1) * L}px, 0 0`;
      string = { k, canvas, dots, pen: canvas.getContext('2d'), sits: crowd.filter((f) => ground(f.i) === k), ink: getComputedStyle(sheet).getPropertyValue('--rule') };
      strings.set(k, string); sheet.prepend(canvas);
      if (strings.size === 1) act(swing);
    }
    const p = clamp(x / wide, 0.04, 0.96);
    Object.assign(string, { from: performance.now(), high: Math.min(0.42 * L, 15) * force, modes: Array.from({ length: 7 }, (_, n) => (2 * Math.sin((n + 1) * Math.PI * p)) / ((n + 1) ** 2 * Math.PI ** 2 * p * (1 - p))) });
  }
  function swing(now) {
    const { L } = size, wide = sheet.offsetWidth;
    for (const string of strings.values()) {
      const { pen, dots, canvas, modes, high, sits } = string, t = (now - string.from) / 1000, done = t > LASTS;
      const bends = modes.map((a, i) => a * high * Math.cos((i + 1) * 23 * t) * Math.exp(-(2 + 1.1 * i) * Math.max(0, t)) * (1 - smooth(LASTS - 0.4, LASTS, t)));
      const at = (x) => { let y = 0; for (let n = 0; n < 7; n++) y += bends[n] * Math.sin((n + 1) * Math.PI * x / wide); return y; };
      for (const f of sits) f.bob = done ? 0 : at(column(f.i));
      if (done) { canvas.remove(); strings.delete(string.k); continue; }
      pen.setTransform(dots, 0, 0, dots, 0, 0); pen.clearRect(0, 0, wide, 2 * L);
      const own = sits.filter((f) => f.own), clear = (x) => own.some((f) => Math.abs(x - column(f.i)) < 2.75 * L);
      pen.strokeStyle = string.ink; pen.lineWidth = 1; pen.beginPath(); let down = false;
      for (let x = 0; x <= wide + 7; x += 8) { if (clear(x)) down = false; else { pen[down ? 'lineTo' : 'moveTo'](x, L - 0.5 + at(x)); down = true; } }
      pen.stroke();
      for (const f of own) { const { width, height } = f.own, left = column(f.i) - 2.9 * L, step = 4; for (let x = 0; x < 5.8 * L; x += step) pen.drawImage(f.own, (x / (5.8 * L)) * width, 0, (step / (5.8 * L)) * width, height, left + x, L / 2 - 0.5 + at(left + x), step, L); }
    }
    return strings.size > 0;
  }
  let finger = null; // Where a hand is that goes over the rules, and whether it is down.
  const ruleAt = (y) => (y - sheet.getBoundingClientRect().top + 0.5) / size.L;
  addEventListener('pointerdown', (event) => {
    if (now.at !== 'sheet' || event.button || event.target.closest('.owner, nav, footer')) return;
    sound.wake(); finger = { y: ruleAt(event.clientY), x: event.clientX, time: event.timeStamp, down: true, from: [event.clientX, event.clientY] };
  });
  addEventListener('pointermove', (event) => {
    if (now.at !== 'sheet' || !alive) return;
    const mouse = event.pointerType !== 'touch', y = ruleAt(event.clientY), was = finger, down = Boolean(event.buttons) && Boolean(was?.down);
    if (mouse) { hand = [event.clientX, event.clientY]; gaze(); }
    finger = { ...was, y, x: event.clientX, time: event.timeStamp, down };
    if (!was || !mouse) return; // A finger that moves scrolls the page.
    const fast = Math.abs(y - was.y) * size.L / Math.max(4, event.timeStamp - was.time), [a, b] = [was.y, y].sort((p, q) => p - q);
    if (!down && (fast < 0.5 || strings.size > 8)) return; // A hand that only goes by hardly touches them.
    for (let k = Math.ceil(a), n = 0; k < b && n < 6; k++, n++) pluck(k, event.clientX, down ? clamp(0.45 + fast * 0.4, 0.45, 1) : clamp(fast * 0.18, 0.08, 0.3), !down);
  }, { passive: true });
  addEventListener('pointerup', (event) => {
    if (!finger?.down) return;
    const still = Math.hypot(event.clientX - finger.from[0], event.clientY - finger.from[1]) < 7;
    if (still && now.at === 'sheet' && !event.target.closest?.('a, button')) pluck(Math.round(finger.y), event.clientX, 0.8);
    finger = event.pointerType === 'touch' ? null : { ...finger, down: false, slid: !still };
  });
  addEventListener('pointercancel', () => { finger = null; });
  root.addEventListener('pointerleave', () => { hand = null; finger = null; if (now.at === 'sheet') gaze(); });
  addEventListener('scroll', () => { about = performance.now(); if (alive && now.at === 'sheet') blinks ||= setTimeout(blink, 500); }, { passive: true });
  grid.addEventListener('click', (event) => { if (event.detail && finger?.slid && event.target.closest('.rig')) event.preventDefault(); }); // The end of a stroke over the rules is no click, and a key is one.
  for (const link of sheet.querySelectorAll('[href="#sea"]')) link.addEventListener('pointerenter', (event) => { if (event.pointerType !== 'touch' && now.at === 'sheet') pluck(Math.round(ruleAt(link.getBoundingClientRect().bottom)), event.clientX, 0.7, true); }); // The water moves for whoever thinks of putting to sea.
  grid.addEventListener('dragstart', (event) => event.preventDefault());

  // ---- Somebody up close

  const near = document.body.appendChild(Object.assign(document.createElement('section'), { className: 'near', hidden: true, innerHTML: '<div class="rig" role="button" tabindex="0"></div>'
    + '<div class="card"><h2></h2><p class="kind"></p><p><a class="whose"></a></p><div class="do"><a class="out" href="#sea">put to sea</a><button type="button" class="how" aria-pressed="false">workings</button><a class="spec" hidden>the spec</a><button type="button" class="sticker">save as a sticker</button><a class="me" href="phy.html">that\'s me</a><a class="link"></a></div></div>'
    + '<nav class="beside" aria-label="neighbours"><a></a><a></a></nav><p class="hint" aria-hidden="true"></p><button type="button" class="back">phy\'s fwiends</button>' }));
  const canonical = Object.assign(document.createElement('link'), { rel: 'canonical' }), addressOf = (id) => `https://rareone0602.github.io/phy_friends/fwiends/${FRIENDS[id].name.toLowerCase()}`; // Where a friend has a preview of their own (tools/render.py, link_page), which an address after a # cannot have.
  let rig = $('.rig', near); const card = $('.card', near), how = $('.how', near), hint = $('.hint', near);
  let painter = null; // Draws whoever runs, away from the page: from when somebody is up close, or everybody runs, until nobody does.
  let hurried = false; // Whether the reader went on before somebody had come.
  let shown = null; // Whoever is up close: { f, friend, k }, the last being how far the sheet has come, and how it lies there.
  /** Where the sheet lies `k` of the way to somebody: how much nearer, and how far it has moved. The point that keeps still is the same all the way. */
  function zoomed(k) {
    const { from, to, scale } = shown, by = scale ** k, share = scale === 1 ? k : (by - 1) / (scale - 1);
    return { by, dx: (to[0] - from[0]) * share, dy: (to[1] - from[1]) * share };
  }
  function zoom(k) {
    const { from, to, scale, f, at } = shown, { by, dx, dy } = zoomed(k), { L } = size, x = from[0] + dx, y = from[1] + dy;
    shown.k = k;
    sheet.style.transform = `translate(${dx - at[0] * (by - 1)}px, ${dy - at[1] * (by - 1)}px) scale(${by})`; // It grows about their seat, so that they keep it.
    rig.style.transform = k === 1 ? '' : `translate(${x - to[0]}px, ${y - to[1]}px) scale(${by / scale})`;
    for (const [name, value] of Object.entries({ '--apart': L * by, '--at-y': (y + 0.5 * by) % (L * by) + (k === 1 ? 0.5 : 0), '--at-x': x + (size.margin - at[0]) * by, '--head': Math.max(0, y - (ground(f.i) - 1.5) * L * by) })) near.style.setProperty(name, `${value}px`);
    for (const el of sheet.children) el.style.opacity = 1 - smooth(0, 0.62, k);
  }
  /** Goes from `a` to `b` of the way in so many milliseconds, or at once for a reader who asks for less motion, unless it is `over` before that. */
  const go = (a, b, ms, over = () => false) => new Promise((done) => {
    if (live.calm()) { zoom(b); done(); return; }
    const from = performance.now(), step = (now) => { if (over()) { done(); return; } const t = clamp((now - from) / ms, 0, 1), k = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; zoom(mix(a, b, k)); if (t < 1) requestAnimationFrame(step); else done(); };
    requestAnimationFrame(step);
  });
  /** How large a rule is up close: as large as there is room for, whichever way whoever sits on it is turned. */
  const tall = () => innerHeight >= innerWidth;
  const close = () => Math.round(tall() ? Math.min((innerWidth * 0.92) / 6.2, (innerHeight * 0.56) / 6.4) : Math.min(innerHeight / 8.2, (innerWidth * 0.56) / 6.4));
  /** The grain of whoever is looked at up close. It is made ahead: the noise itself is too slow for a drawing that opens. */
  const grained = () => { const u = close() / UNITS; return PF.paint.bake(...[408, 346].map((v) => Math.round(v * u)), PF.VIEW.run).catch(() => { /* The noise does as well, more slowly. */ }); };
  /** Where somebody is seen up close. */
  function stand(f) {
    sheet.style.transform = '';
    const seat = f.rig.getBoundingClientRect(); if (seat.top < 0 || seat.bottom > innerHeight) f.el.scrollIntoView({ block: 'center', behavior: 'instant' });
    measure();
    const box = sheet.getBoundingClientRect(), wide = innerWidth, deep = innerHeight, high = tall(), L = close();
    const at = [column(f.i), ground(f.i) * size.L], to = high ? [Math.round(wide / 2), Math.round(Math.max(L * 6.3, deep * 0.5))] : [Math.round(wide * 0.37), Math.round(deep / 2 + 2.9 * L)];
    shown = { ...shown, f, at, scale: L / size.L, from: [box.left + at[0], box.top + at[1]], to };
    const u = L / UNITS, foot = PF.specOf(f.id).ground ?? PF.GROUND.sit;
    Object.assign(rig.style, { left: `${to[0] - 152 * u}px`, top: `${to[1] - 1 - (foot + 172) * u}px`, width: `${Math.round(304 * u)}px`, height: `${Math.round(312 * u)}px`, transformOrigin: `${152 * u}px ${(foot + 172) * u}px` });
    for (const [name, value] of Object.entries({ '--wide': 408, '--high': 346, '--out': -52, '--over': -22 })) near.style.setProperty(name, `${value < 0 ? value * u : Math.round(value * u)}px`); // The drawing, which has room for a run (PF.VIEW.run).
    const line = L / Math.max(1, Math.round(L / (high || deep < 500 ? 30 : 33))), first = high ? to[1] + (deep > 640 ? line : 0) : to[1] - Math.round((deep < 500 ? 5 : 4) * L / line) * line;
    near.style.setProperty('--L', `${line}px`); near.style.setProperty('--foot', `${to[1] + Math.floor((deep - 24 - to[1]) / line) * line}px`);
    Object.assign(hint.style, high ? { left: '24px', top: `${to[1] - Math.floor((to[1] - 60) / line + 1) * line}px`, transform: '' } : { left: `${to[0]}px`, top: `${to[1]}px`, transform: 'translateX(-50%)' }); Object.assign(card.style, { left: high ? `max(24px, ${Math.round(wide / 2 - 2.6 * L)}px)` : `${Math.round(to[0] + 3.7 * L + 24)}px`, right: '20px', top: `${first}px` });
  }
  /** Names whoever sits on either side of somebody. */
  function flank(id) {
    const at = crowd.findIndex((f) => f.id === id);
    [...$('.beside', near).children].forEach((link, i) => { const { id } = crowd[(at + (i ? 1 : -1) + crowd.length) % crowd.length]; link.href = `#${id}`; link.textContent = FRIENDS[id].name; });
  }
  function fill(id) {
    const { name, species, credit } = FRIENDS[id];
    $('h2', card).textContent = name; $('.kind', card).textContent = species;
    Object.assign($('.whose', card), { textContent: credit.handle, href: credit.href });
    $('.out', card).href = `#sea=${id}`; $('.spec', card).href = `${SPEC}/${id}/${id}.js`; $('.spec', card).hidden = true;
    Object.assign($('.link', card), { textContent: 'copy a link', href: addressOf(id) });
    $('.sticker', card).hidden = !PF.STICKERS.includes(id); $('.me', card).hidden = id !== cast.host; how.setAttribute('aria-pressed', false);
    near.setAttribute('aria-label', `${name}, up close`); rig.setAttribute('aria-label', `say hi to ${name}${live.calm() ? '' : `; the arrow keys turn ${name === 'phy' ? 'them' : 'the friend'} round`}`); rig.setAttribute('aria-description', FRIENDS[id].looks);
    const block = PF.specs[id].kind === 'block'; flank(id);
    hint.textContent = [live.calm() ? '' : 'drag to turn.', block ? '' : 'stroke the head.'].join(' ').trim();
  }
  /** Draws somebody up close, alive. */
  function meet(f) {
    f.canvas.style.visibility = 'hidden';
    shown.friend = PF.live(rig, f.id, { view: PF.VIEW.run, keeps: 2500, reach: 900, announcer, painter: painter ||= new PF.Painter(), ...(night.matches && !f.block ? { holds: PF.lantern } : {}) });
    if (f.block) return;
    rig.prepend(Object.assign(document.createElement('div'), { className: 'lit' })); shown.friend.attend($('.whose', card));
  }
  const painted = async () => { for (let i = 0; i < 2; i++) await new Promise((done) => { requestAnimationFrame(done); }); }; // Somebody drawn large takes a moment, before anything moves.
  const called = (id) => { document.title = `${FRIENDS[id].name} · phy's fwiends`; canonical.href = addressOf(id); document.head.append(canonical); }; // A phone's own share button sends the canonical address.
  async function approach(id) {
    const f = crowd.find((f) => f.id === id), left = () => asked().who !== id;
    await grained(); if (left()) return;
    hurried = false; stand(f); fill(id);
    root.classList.add('held'); near.hidden = false; sheet.classList.add('zooming'); sheet.inert = true;
    meet(f); zoom(0);
    await painted();
    await go(0, 1, 620, left);
    if (shown.k < 1) return; // The reader has turned back on the way.
    $('main', sheet).style.visibility = 'hidden'; near.classList.add('there'); called(id);
    rig.focus({ preventScroll: true });
    if (!live.calm()) { painter.warm(cast.host, () => shown.friend.framed()); rehearse(f); }
  }
  /** Which way somebody's neighbour is, 1 to the right or -1, and how the one runs off and the other comes. */
  function course(was, f) {
    const n = crowd.length, way = (f.i - was.i + n) % n > n / 2 ? -1 : 1, unit = close() / UNITS, [left, right] = [shown.to[0], innerWidth - shown.to[0]].map((px) => px / unit);
    const run = PF.motion.follow(was.id, f.id, { way: -way, out: way > 0 ? left : right, back: way > 0 ? right : left, holds: night.matches ? PF.lantern : null });
    return { way, run, off: (t) => ({ ...run.off(t), free: 1 - smooth(0, 0.2, t) }), on: (t) => ({ ...run.on(t), free: smooth(0.15, 0.7, t - run.on.lands) }) }; // `free` is how much each is their own.
  }
  const FRAME = 1 / 60; // Seconds: a run is only ever seen at a multiple of it, so that what is rehearsed is what is seen.
  let drill = 0;
  /** Whoever draws them learns the runs that the reader may ask for next, the way to the right first, while the reader looks at somebody. */
  async function rehearse(f) {
    const mine = ++drill, n = crowd.length; painter.forget();
    for (const way of [1, -1]) {
      const next = crowd[(f.i + way + n) % n], { run, off, on } = course(f, next);
      for (const [{ id, block }, act, end] of [[f, off, run.gone], [next, on, run.on.rests]]) for (let i = 0, last = Math.floor(end / FRAME); i <= last; i += 16) {
        await later(0); if (mine !== drill || shown?.f !== f) return;
        const holds = night.matches && !block ? PF.lantern : null;
        painter.rehearse(id, Array.from({ length: Math.min(16, last - i + 1) }, (_, k) => { const actor = act((i + k) * FRAME); return [live.played(actor, live.idle(holds)), actor.holds || holds]; }));
      }
    }
  }
  /** The runs are others, from somebody else, in another window or with a lantern: they are learnt in a while, if nobody runs by then. */
  function again(ms) { clearTimeout(again.due); again.due = setTimeout(() => { if (shown?.k === 1 && !near.classList.contains('passing') && !live.calm()) rehearse(shown.f); }, ms); }
  /**
   * Goes along the rule to somebody's neighbour, who comes running on all fours as whoever is up close runs off, both the same way. A reader who goes on meanwhile does not wait for that:
   * the rest of the run goes by fast, and the next only slides in, as everybody does where a picture takes too long for a run.
   */
  async function pass(id) {
    const { f: was, friend: old } = shown, f = crowd.find((f) => f.id === id), moves = !live.calm(), runs = moves && !hurried && painter.ready && painter.pace < HEAVY, gone = rig, focused = document.activeElement === rig;
    hurried = false; drill++;
    rig = gone.cloneNode(false); rig.style.opacity = 0; gone.after(rig); gone.removeAttribute('tabindex'); gone.ariaHidden = true; near.classList.add('passing');
    const away = () => { old.leave(); gone.remove(); };
    if (!moves) away();
    flank(id); was.canvas.style.visibility = ''; stand(f); meet(f); zoom(1); called(id); live.tell(announcer, `${FRIENDS[id].name}, up close.`); if (focused) rig.focus({ preventScroll: true });
    const { friend } = shown, here = rig, { way, run, off, on } = course(was, f);
    if (moves) await painted();
    if (!runs) {
      const far = way * Math.min(5.8 * shown.scale * size.L, innerWidth * 0.7), how = { duration: 380, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'backwards' }; again(500);
      here.style.opacity = ''; fill(id); near.classList.remove('passing');
      if (moves) { gone.animate([{}, { transform: `translateX(${-far}px)`, opacity: 0 }], how).finished.then(away); here.animate([{ transform: `translateX(${far}px)`, opacity: 0 }, {}], how); card.animate([{ opacity: 0 }, {}], how); }
      return;
    }
    const unit = () => close() / UNITS;
    let clock = 0, last = performance.now(), quick = false;
    const passes = (time) => { if (time > last) { quick ||= asked().at !== 'near' || asked().who !== id; clock += (Math.min(50, time - last) / 1000) * (quick ? 6 : 1); last = time; } return Math.round(clock / FRAME) * FRAME; };
    const put = (el, { x, up }) => { el.style.transform = x || up ? `translate(${(x * unit()).toFixed(2)}px, ${(-up * unit()).toFixed(2)}px)` : ''; };
    card.inert = true; const faded = later(160).then(() => fill(id));
    const clear = (t) => tall() || way > 0 || shown.to[0] + (run.off(t).x - 160) * unit() > Math.max(...[...card.querySelectorAll('h2, p, a, button')].map((el) => el.getBoundingClientRect().right)); // Nobody runs over the words.
    old.play((time) => { const t = passes(time), actor = off(t); if (t > run.gone) { away(); return null; } return { ...actor, shown: () => put(gone, actor) }; });
    await Promise.all([faded, new Promise((done) => {
      let over = false; // They have come when they are seen to have.
      friend.play((time) => { const t = passes(time), actor = on(t); over = t >= run.on.rests; return !over && { ...actor, shown: () => { put(here, actor); here.style.opacity = ''; if (over || (t > run.on.lands && clear(t))) done(); } }; });
    })]);
    near.classList.remove('passing'); card.inert = false; hurried = asked().who !== id;
    again(300);
  }
  async function retreat() {
    if (!shown) return;
    const { f, friend, k } = shown;
    near.classList.remove('there'); $('main', sheet).style.visibility = ''; friend.q = [1, 0, 0, 0]; friend.spin = [0, 0, 0]; friend.hi = null; friend.play(null); friend.trace(false); live.wake();
    await go(k, 0, 460 * Math.sqrt(k));
    sheet.classList.remove('zooming'); sheet.inert = false; sheet.style.transform = ''; for (const el of sheet.children) el.style.opacity = '';
    f.canvas.style.visibility = ''; friend.leave(); painter.leave(); painter = null; near.hidden = true; root.classList.remove('held'); shown = null; document.title = "phy's fwiends"; canonical.remove();
    f.rig.focus({ preventScroll: true });
  }
  addEventListener('pointerup', () => { if (shown?.friend?.dragged) near.classList.add('handled'); });
  how.onclick = () => { const on = how.getAttribute('aria-pressed') !== 'true'; how.setAttribute('aria-pressed', on); shown.friend.trace(on); $('.spec', card).hidden = !on; };
  $('.link', card).onclick = (event) => { const link = event.currentTarget; if (!navigator.clipboard) return; event.preventDefault(); navigator.clipboard.writeText(link.href).then(() => { link.textContent = 'copied'; live.tell(announcer, 'copied'); setTimeout(() => { link.textContent = 'copy a link'; }, 2000); }, () => { location.href = link.href; }); };
  $('.sticker', card).onclick = () => PF.sticker(shown.friend);
  $('.back', near).onclick = () => home();

  // ---- Everybody at once

  let herd = null;
  /** Whatever moves on the sheet comes to rest. */
  async function hush() {
    acts.clear(); for (const [k, string] of strings) { string.canvas.remove(); strings.delete(k); } for (const f of crowd) { f.hop = f.bob = f.squash = f.stage = 0; f.look = [0, 0]; f.shut = f.perks = false; want(f); } gazing = false; run();
    while (queue.size) await later(20);
  }
  async function setOff() {
    while (!alive) await later(50); // A window that changes meanwhile has them drawn again.
    await hush();
    root.classList.add('held'); sheet.inert = true; document.title = "on the run · phy's fwiends"; live.tell(announcer, 'everybody runs.');
    const lie = () => { measure(); const { left, top } = sheet.getBoundingClientRect(), { L, margin, across } = size, bent = new DOMMatrix(getComputedStyle(sheet).transform).e; return { rule: L, margin, across, head: top + L, seats: crowd.map((f) => [left - bent + column(f.i), top + ground(f.i) * L - 0.5]) }; };
    herd = new Herd({ sheet, crowd, lie, painter: painter ||= new PF.Painter(), dark: night.matches, calm: live.calm(), lamplight: /url\("(data:[^]*)"\)/.exec(token('--lamplight'))?.[1].replaceAll('\\"', '"'), back: home });
    $('.back', herd.stage).focus({ preventScroll: true }); herd.begin();
  }
  async function comeHome() {
    await herd.end(); herd = null; painter.leave(); painter = null;
    root.classList.remove('held'); sheet.inert = false; document.title = "phy's fwiends"; resized(); $('h1 a', sheet).focus({ preventScroll: true });
  }
  { // Whoever points at the title has everybody prick up their ears, one after another.
    const title = $('h1 a', sheet), all = () => { for (const f of crowd) setTimeout(perk, (f.i % size.across) * 45 + Math.floor(f.i / size.across) * 90, f); };
    title.addEventListener('pointerenter', (event) => { if (event.pointerType !== 'touch') all(); }); title.addEventListener('focus', () => { if (title.matches(':focus-visible')) all(); });
  }

  // ---- The sea

  let helm = null;
  const ring = { image: null };
  const token = (name) => getComputedStyle(root).getPropertyValue(name).trim();
  /** How the sheet lies in the window, in rules from its margin line and its head: what the sea begins as, and what it ends as. */
  const lie = () => {
    measure();
    const box = sheet.getBoundingClientRect(), { L, across, margin, left, wide } = size, X = (x) => (x - margin) / L, seats = Object.fromEntries(crowd.map((f) => [f.id, [X(column(f.i)), ground(f.i)]]));
    return { rule: L, middle: [X(innerWidth / 2 - box.left), (innerHeight / 2 - box.top + 0.5) / L], seats, across, apart: ROW, size: RS.UNIT / UNITS, span: [X(left), X(left + wide)], dusk: night.matches, paper: { day: RS.partsOf(token('--paper')), rule: RS.partsOf(token('--rule')), margin: RS.partsOf(token('--margin')) }, write: (id) => written(id) };
  };
  /** Everything on the sheet but its rules and `id`, on a canvas as large as the window. */
  const ringed = () => { const at = /url\("(data:[^]*)"\)/.exec(token('--mark-ring'))?.[1], image = new Image(); image.src = at ? at.replaceAll('\\"', '"') : ''; return image.decode().then(() => image, () => null); };
  function written(id) {
    const dots = Math.min(2, devicePixelRatio || 1), canvas = Object.assign(document.createElement('canvas'), { width: Math.round(innerWidth * dots), height: Math.round(innerHeight * dots) }), pen = canvas.getContext('2d');
    pen.scale(dots, dots);
    for (const f of crowd) if (f.id !== id && f.sprite) { const at = f.canvas.getBoundingClientRect(); if (at.bottom > 0 && at.top < innerHeight) pen.drawImage(f.canvas, at.left, at.top, at.width, at.height); }
    if (ring.image) for (const [el, corner] of [[$('nav [aria-current]', sheet), true], [$('[data-host] b', sheet), false]]) { // The pencilled rings.
      const at = el.getBoundingClientRect(), style = getComputedStyle(el, '::after'), w = parseFloat(style.width), h = parseFloat(style.height);
      if (corner) pen.drawImage(ring.image, at.left + parseFloat(style.left), at.top + parseFloat(style.top), w, h); else pen.drawImage(ring.image, at.left + at.width / 2 - w / 2, at.top + parseFloat(style.top), w, h);
    }
    for (const link of sheet.querySelectorAll('.claim a, footer a:not(.boat)')) for (const at of link.getClientRects()) { pen.strokeStyle = getComputedStyle(root).getPropertyValue('--ink-2'); pen.lineWidth = 1.2; pen.beginPath(); pen.moveTo(at.left, at.bottom - 0.4); pen.quadraticCurveTo((at.left + at.right) / 2, at.bottom - 1.4, at.right, at.bottom - 0.3); pen.stroke(); }
    const texts = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT), range = document.createRange();
    while (texts.nextNode()) {
      const node = texts.currentNode, title = node.parentElement.closest('h1'), style = getComputedStyle(title || node.parentElement);
      if (!node.data.trim() || node.parentElement.closest('script, svg')) continue;
      pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`; pen.fillStyle = style.color; pen.textBaseline = 'alphabetic';
      if (title) { // The title leans, and has the grain of graphite.
        const box = grid.getBoundingClientRect(), m = pen.measureText(node.data), high = size.L * 2, top = sheet.getBoundingClientRect().top + parseFloat(style.top);
        pen.save(); pen.translate(box.left, top + high); pen.rotate(-Math.PI / 180); pen.filter = 'url(#graphite)'; pen.fillText(node.data, 0, -high / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2); pen.restore(); continue;
      }
      for (const word of node.data.matchAll(/\S+/g)) { // Word by word, since the browser has broken the lines.
        range.setStart(node, word.index); range.setEnd(node, word.index + word[0].length);
        const at = range.getBoundingClientRect(), m = pen.measureText(word[0]);
        if (at.bottom > 0 && at.top < innerHeight && at.width) pen.fillText(word[0], at.left, (at.top + at.bottom) / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
      }
    }
    return canvas;
  }
  /** Whoever has been met keeps the rule they have at sea. */
  function keep(ids) {
    const dots = Math.min(64, Math.round(size.L * Math.min(2, devicePixelRatio || 1)));
    const strips = helm.strips({ cell: 5.8, dots, from: crowd.map((f) => (column(f.i) - 2.9 * size.L - size.margin) / size.L) });
    for (const f of crowd) { if (!ids.has(f.id)) continue; f.el.classList.add('met'); $('.own', f.el)?.remove(); f.own = Object.assign(strips[f.i], { className: 'own' }); f.el.prepend(f.own); }
  }
  let launched = null; // What had the focus when they put to sea.
  async function putOut(id) {
    if (!alive) { await drawn; if (!alive) return false; }
    launched = document.activeElement;
    const { rig } = crowd.find((f) => f.id === id), out = () => { const at = rig.getBoundingClientRect(); return at.top < 0 || at.bottom > innerHeight; };
    if (out()) { rig.scrollIntoView({ block: 'center', behavior: live.calm() ? 'instant' : 'smooth' }); for (let n = 0; n < 24 && out(); n++) await later(50); await later(live.calm() ? 0 : 160); } // The sea begins where the boat is.
    await hush();
    ring.image = await ringed();
    root.classList.add('held');
    try { helm ||= new RS.Helm({ lie, sound, announcer, calm: live.calm(), back: home, home(ids) { keep(ids); leftSea(); } }); } catch (error) { console.warn(error); root.classList.remove('held'); const why = 'the sea needs WebGL 2, which this browser has not got.'; $('.claim', sheet).textContent = why; scrollTo(0, 0); live.tell(announcer, why); return false; }
    sheet.inert = true; document.title = "the ruled sea · phy's fwiends";
    await helm.begin(id);
    return true;
  }
  async function ashore() {
    const { mode, captain } = helm.voyage;
    if (mode !== 'sheet' && helm.met.size > 1) { measure(); keep(helm.met); } // Whoever turns back early has met them all the same.
    root.classList.remove('held'); sheet.inert = false; document.title = "phy's fwiends";
    const gone = helm.end(); resized();
    (sheet.contains(launched) ? launched : crowd[captain.i].rig).focus({ preventScroll: true });
    await gone;
  }

  // ---- Where the reader is, which is what the address says

  const now = { at: 'sheet', who: null };
  let turn = Promise.resolve(), mine = 0; // `mine` counts the steps that were taken from this page, and can be taken back.
  const named = (word = '') => crowd.find(({ id }) => [id, FRIENDS[id].name].some((name) => name.toLowerCase() === word.toLowerCase()))?.id; // As the address or as the sheet writes it.
  const asked = () => { const [name, who] = decodeURIComponent(location.hash.slice(1)).split('='); return name === 'run' ? { at: 'run', who: null } : name === 'sea' ? { at: 'sea', who: named(who) || cast.host } : named(name) ? { at: 'near', who: named(name) } : { at: 'sheet', who: null }; };
  const route = () => { turn = turn.then(async () => {
    const to = asked();
    if (to.at === now.at && to.who === now.who) return;
    if (now.at === 'near' && to.at === 'near' && shown?.k === 1) { Object.assign(now, to); await pass(to.who); return; }
    if (now.at === 'near') await retreat(); else if (now.at === 'sea') await ashore(); else if (now.at === 'run') await comeHome();
    Object.assign(now, { at: 'sheet', who: null });
    if (to.at === 'near') { Object.assign(now, to); await approach(to.who); } else if (to.at === 'run') { Object.assign(now, to); await setOff(); } else if (to.at === 'sea') { Object.assign(now, to); if (!await putOut(to.who)) { Object.assign(now, { at: 'sheet', who: null }); clean(); } }
  }).catch((error) => console.error(error)); return turn; };
  const clean = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = 'sheet'; } };
  /** Back to the sheet: by the way the reader came, or, if they came by a link, at once; and not twice. */
  function home() { if (asked().at === 'sheet') return; if (mine > 0) { mine = 0; history.back(); } else { clean(); route(); } }
  /** The voyage has ended on the sheet by itself. */
  function leftSea() { turn = turn.then(async () => { if (now.at !== 'sea') return; await ashore(); Object.assign(now, { at: 'sheet', who: null }); mine = 0; clean(); }); }
  document.addEventListener('click', (event) => { const link = event.target.closest?.('a[href^="#"]'); if (link && !event.defaultPrevented) { if (now.at !== 'sheet') { event.preventDefault(); try { history.replaceState(null, '', link.getAttribute('href')); route(); } catch { location.hash = link.getAttribute('href'); } } else mine = 1; sound.wake(); } });
  addEventListener('hashchange', route);
  addEventListener('keydown', (event) => { if (event.key === 'Escape' && now.at !== 'sheet') home(); });

  function resized() {
    if (document.querySelector('.voyage.shown')) return;
    if (herd) { herd.layout(); return; }
    if (shown?.friend) { const { k } = shown; stand(shown.f); zoom(k); again(300); } else measure();
    if (Math.abs(size.drawn - size.L) > 0.2) { clearTimeout(resized.due); resized.due = setTimeout(draw, 160); }
  }
  addEventListener('resize', resized); night.addEventListener('change', () => { if (now.at === 'run') home(); draw(); turn = turn.then(() => { if (shown?.friend) { shown.friend.leave(); meet(shown.f); again(300); } }); }); // Whoever is running gets there first.
  document.addEventListener('visibilitychange', () => sound.hush(document.hidden));

  measure();
  const drawn = draw(), begun = drawn.then(() => { if (now.at === 'sheet') { about = performance.now(); blinks ||= setTimeout(blink, 4200); return wave(); } }).then(() => later(250)).then(grained);
  route();
  globalThis.Sheet = { crowd, size, strings, now, sound, drawn, begun, pluck, wave, lie, get helm() { return helm; }, get shown() { return shown; }, get herd() { return herd; }, get busy() { return Boolean(frame); } };
})();
