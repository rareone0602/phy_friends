// By the scruff (demo/scruff/): every fwiend on its own patch of rule, to be picked up by the scruff, swung and set
// down, with the library's lift (lib/fwiends/src/lift.js) on a live stage (lib/fwiends/src/live.js).
//
// Each friend is held by an invisible hand at its scruff, over its own patch of ground: the hand keeps to the friend's
// slot, and the swing to as far as keeps it clear of its neighbours, so that no friend is carried over or swung into
// another, strangers keeping a strip of paper between them (FWIENDS.md, "who knows whom"). Dragged, the hand follows
// the pointer within the slot; clicked, tapped, or
// given Enter or Space, the friend is lifted to hang a little over its ground, or, if it hangs, set down; the arrow
// keys push one that hangs. "lift them all" lifts every friend, one after another in a quick wave, and puts them all
// down again. Let go of, a friend that was not hanging is carried back over its ground and set down from the height at
// which the others hang, so that every landing is a small one, on its feet. A friend swings about its scruff as the
// hand moves (PhyFriends.lift.pendulum), and its shadow, hatched in pencil on its ground, shrinks and fades the higher
// it is held. Picked up, it starts, then blushes and looks away while it hangs; swung hard for a while, it grows
// dizzy; set down, it lands, sits down, and thinks about it (…). Claude shows none of it (E.fits).
//
// Under reduced motion, or with "keep still" ticked, nothing swings, paddles or falls: a friend picked up hangs
// straight below the pointer, a click lifts or sets it down in a cut, and its feelings change only its face.
//
// For screenshots: ?lift=all (or a list of names, ?lift=howdi,claude) starts with those friends hanging; ?swing=<deg>
// holds each of them at a swing of up to that many degrees either way, seeded by its name, and stops their pendulums;
// ?px=..&py=.. fixes the pointer, which also stops the idle motion, as on the gallery.
(function () {
  'use strict';

  const PF = PhyFriends, L = PF.lift, A = PF.anim, E = PF.emotion;
  const params = new URLSearchParams(location.search);

  // How fast the hand closes on where it is going (radians a second, critically damped): following the pointer, and
  // carrying a friend about by itself.
  const HAND = { follow: 28, carry: 10 };
  // A friend lifted by a click hangs with its feet `clear` head units over its ground; it is set down when its hand is
  // within `near` px of there and slower than `slow` px a second.
  const HANG = { clear: 76, near: 2, slow: 40 };
  // A press becomes a drag once the pointer has moved `distance` px or been held `seconds`; a shorter one is a click.
  const PRESS = { distance: 6, seconds: 0.2 };
  const UNFOLD = 7;                         // How fast the legs unfold as a friend is picked up (a share a second, eased).
  const WAVE = { lift: 0.05, drop: 0.06 };  // Seconds between one friend and the next when all are lifted or put down.
  const PUSH = { click: 0.9, key: 1.6 };    // A lift's start of a swing, and an arrow key's push, in radians a second.
  // A friend swung harder than `energy` (radians) for `after` seconds in all grows dizzy, and gets over it once its swing
  // has stayed under `calm` for `settle` seconds.
  const DIZZY = { energy: 0.35, after: 1.2, calm: 0.12, settle: 1.5 };
  // The hand keeps over the friend's own slot: `side` of a box either way past the slot's room beside the box, and its
  // feet at most `top` rules under the top of the room above it. The swing goes no further than `swing` radians, which
  // keeps a friend's feet and tail over its slot.
  const KEEP = { side: 0.1, top: 0.5, swing: 0.5 };
  const FALL_STRAIGHTEN = 14;               // How fast a falling friend's swing straightens (a share a second).
  // The shadow: its scale halves `half` rules up, never below `least`; it shows over the first `fade` px off the ground.
  const SHADOW = { half: 2.5, least: 0.4, fade: 8, strokes: 22 };
  // Each friend's ground, as the gallery draws its own: in the ground line's viewBox units, seeded.
  const GROUND = { width: 200, height: 12, inset: 6, y: 6.5, wobble: 1.6, step: 50 };
  // The ground gives under a landing, as the gallery's does: `depth` px, a `period` and a `decay` in seconds, settled
  // after `settle`, over `width` of the box either side of the friend's middle.
  const GIVE = { depth: 3, period: 0.3, decay: 0.09, settle: 0.4, width: 0.34, step: 4 };

  const random = PF.rng(5);  // Seeded, so that every visit draws the same grounds and shadows.
  const reducedMotion = PF.live.still;
  PF.live.keepStill(document.querySelector('.still input'));
  const announcer = document.querySelector('.announcer');
  const rule = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--L'));

  const names = PF.cast.names();
  const frozen = params.has('swing') ? Number(params.get('swing')) : null;
  const startLifted = new Set((params.get('lift') || '').split(',').flatMap(name => (name === 'all' ? names : [name])));
  const stage = PF.live.stage({
    root: document.querySelector('.stage'), margin: 64, reducedMotion, announcer,
    pointer: params.has('px') ? { x: +params.get('px'), y: +params.get('py') } : null,
    beforeFrame: step, busy: () => friends.some(isMoving), canDoze: () => !friends.some(f => f.phase !== 'rest'),
  });
  const list = document.querySelector('.troupe');
  const friends = names.map((name, index) => addFriend(name, index));
  let held = null, lastStep = null;  // The friend the pointer holds, and the stage time of the last step.
  showDraft();
  listCredits(document.querySelector('.credits'));
  wireControls();
  for (const f of friends) if (startLifted.has(f.name)) liftUp(f, { at: 0, quiet: true, cut: true });
  stage.start();

  // ---- The friends

  // Adds a friend's slot: its box (a button), its ground, its shadow and its name, mounted on the stage.
  function addFriend(name, index) {
    const label = PF.cast.friend(name).name, spec = PF.get(name);
    const slot = document.createElement('li'), box = document.createElement('div'), written = document.createElement('p');
    slot.className = 'friend';
    slot.dataset.friend = name;
    Object.assign(box, { className: 'rig', tabIndex: 0 });
    box.setAttribute('role', 'button');
    box.setAttribute('aria-pressed', 'false');
    box.setAttribute('aria-label', `pick up ${label}`);
    written.className = 'name hand';
    written.textContent = label;
    slot.append(box, written);
    list.appendChild(slot);
    const f = {
      name, label, spec, index, slot, box,
      friend: stage.add(box, name, { label, bg: 'page', index, interactive: false }),
      wanted: 'down',           // Where it is to be: on the ground, or hanging.
      phase: 'rest',            // rest, aloft (in the hand), falling or landing.
      up: 0,                    // How far its legs have unfolded, from 0 (seated) to 1 (hanging).
      hand: { x: 0, y: 0, vx: 0, vy: 0 },  // Where its scruff is in its box, px, and how fast it goes.
      target: null,             // Where the hand is going, px in the box.
      swing: L.pendulum(spec, { limit: KEEP.swing }),
      kick: L.kicks(spec),
      dropOnArrival: false, fall: 0, landedAt: -Infinity, landing: L.landing(spec), at: 0,
      shyAt: Infinity, wild: 0, tame: 0, dizzy: false, quiet: false,
      ground: drawGround(slot), shadow: drawShadow(slot),
    };
    f.friend.carry = t => carried(f, t);
    f.friend.watch = () => (held && held !== f ? held.friend : null);
    listen(f);
    return f;
  }

  // Where a friend's scruff is in its box (px) when it sits, when it stands, and where the hand holds it to hang.
  function places(f) {
    const width = f.box.offsetWidth, k = width / PF.STANDING_BOX;
    const seat = L.scruffInBox(f.spec, width, {}), up = L.scruffInBox(f.spec, width, hangPose(f, 1));
    return { k, seat, up, hang: { x: up.x, y: up.y - HANG.clear * k } };
  }

  // The fields of the hang that move the scruff in its box: how far up the friend is, and its stretched legs.
  function hangPose(f, up) {
    return { rise: up, crouch: L.LIFT.hang.crouch * up };
  }

  // The pose laid over the friend: its hang while aloft or falling, its landing until it has sat down, else nothing.
  function carried(f, t) {
    if (f.phase === 'rest') return null;
    if (f.phase === 'landing') return f.landing(t - f.landedAt);
    return L.hang(f.spec, { up: f.up, angle: f.swing.angle, speed: f.swing.speed, t: t - f.at, kick: frozen === null ? f.kick : null, still: stage.reduced });
  }

  // Whether a friend needs every frame drawn: while it is carried, falls, lands, or its hand or swing has yet to settle.
  function isMoving(f) {
    if (f.phase === 'rest') return stage.seconds - f.landedAt < GIVE.settle + 1.5;
    if (f.phase !== 'aloft') return true;
    if (stage.reduced || frozen !== null) return f.held || !!f.target && distanceToTarget(f) > 0.5;
    return true;
  }

  function distanceToTarget(f) {
    return f.target ? Math.hypot(f.target.x - f.hand.x, f.target.y - f.hand.y) : 0;
  }

  // ---- Picking up and setting down

  // Lifts a friend to hang over its ground. quiet leaves out its mark, as when every friend is lifted at once; cut
  // puts it there at once, as reduced motion does.
  function liftUp(f, { at = stage.seconds, quiet = false, cut = false } = {}) {
    f.wanted = 'up';
    f.dropOnArrival = false;
    const p = places(f);
    pickUp(f, { at, quiet });
    f.target = { ...p.hang };
    if (cut || stage.reduced) {
      Object.assign(f.hand, { ...p.hang, vx: 0, vy: 0 });
      f.up = 1;
    }
    if (frozen !== null) {
      const seeded = PF.rng(PF.hash(`swing ${f.name}`))() * 2 - 1;
      Object.assign(f.swing, { angle: (frozen * seeded * Math.PI) / 180, speed: 0 });
    } else if (!stage.reduced) {
      f.swing.push((f.index % 2 ? 1 : -1) * PUSH.click * (0.6 + 0.4 * PF.rng(PF.hash(`push ${f.name}`))()));
    }
    updateButton(f);
  }

  // Takes a friend into the hand at its scruff, from wherever it is: it starts, then goes shy while it hangs.
  function pickUp(f, { at = stage.seconds, quiet = false } = {}) {
    if (f.phase === 'aloft') return;
    const p = places(f);
    if (f.phase === 'rest' || f.phase === 'landing') {
      const from = f.phase === 'rest' ? 0 : Math.min(1, Math.max(0, f.landing(stage.seconds - f.landedAt).rise ?? 0));
      Object.assign(f.hand, { x: p.seat.x, y: p.seat.y - (p.seat.y - p.up.y) * from, vx: 0, vy: 0 });
      f.up = from;
      Object.assign(f.swing, { angle: 0, speed: 0 });
    }
    Object.assign(f, { phase: 'aloft', at, wild: 0, tame: 0, dizzy: false, quiet });
    f.slot.classList.add('aloft');
    if (f.friend.feel('surprised', { at, held: false, mark: !quiet })) f.shyAt = at + E.react('surprised').duration * 0.8;
    if (!quiet) say(`${f.label} is picked up by the scruff.`);
  }

  // Sets a friend down: it is carried back over its ground to the height at which the friends hang, and let go there.
  function setDown(f, { quiet = false } = {}) {
    f.wanted = 'down';
    f.quiet = quiet;
    if (f.phase !== 'aloft') return updateButton(f);
    f.target = { ...places(f).hang };
    f.dropOnArrival = true;
    updateButton(f);
  }

  // Lets go of a friend: it falls from where it is, its swing straightening, and lands on its ground.
  function letGo(f) {
    if (stage.reduced) return settle(f, { landed: false });
    Object.assign(f, { phase: 'falling', fall: 0, target: null, dropOnArrival: false });
  }

  // The friend's feet touch its ground: it lands, the ground giving under it, and sits down.
  function land(f, t) {
    Object.assign(f, { phase: 'landing', landedAt: t, up: 1 });
    Object.assign(f.swing, { angle: 0, speed: 0 });
    f.friend.calm(t);
    f.dizzy = false;
  }

  // The friend sits on its ground again, at rest, and thinks about what happened.
  function settle(f, { landed = true } = {}) {
    const p = places(f);
    Object.assign(f, { phase: 'rest', up: 0, target: null, dropOnArrival: false, shyAt: Infinity });
    Object.assign(f.hand, { x: p.seat.x, y: p.seat.y, vx: 0, vy: 0 });
    Object.assign(f.swing, { angle: 0, speed: 0 });
    f.slot.classList.remove('aloft');
    f.box.style.transform = '';
    f.friend.calm(stage.seconds);
    f.friend.feel('thoughtful', { held: false, mark: !f.quiet });
    if (!landed) f.landedAt = -Infinity;
    if (!f.quiet) say(stage.reduced ? `${f.label} is put down.` : `${f.label} lands and sits down.`);
    updateButton(f);
  }

  // ---- The frame

  // Moves every friend on to stage time t, before the stage poses them: the hand, the swing, a fall, a landing, the
  // feelings that follow from them, and where each box, shadow and ground is drawn.
  function step(t) {
    const dt = lastStep === null ? 0 : Math.min(0.05, Math.max(0, t - lastStep));
    lastStep = t;
    for (const f of friends) {
      if (f.phase === 'aloft') stepAloft(f, t, dt);
      else if (f.phase === 'falling') stepFalling(f, t, dt);
      else if (f.phase === 'landing' && t - f.landedAt >= f.landing.duration) settle(f);
      if (f.phase !== 'rest') place(f);
      drawShadowAt(f);
      drawGiving(f, t);
    }
  }

  function stepAloft(f, t, dt) {
    const p = places(f), still = stage.reduced || frozen !== null;
    if (f.target) {
      // The hand keeps over the friend's slot, never takes the scruff lower than where the feet would stand on the
      // friend's own ground, nor so high that its ears would reach out of the room above it.
      const width = f.box.offsetWidth, side = (f.slot.clientWidth - width) / 2 + KEEP.side * width;
      const floor = L.scruffInBox(f.spec, width, hangPose(f, f.up)).y;
      const ceiling = p.up.y - (parseFloat(getComputedStyle(f.slot).paddingTop) - KEEP.top * rule());
      const goal = { x: Math.max(p.seat.x - side, Math.min(p.seat.x + side, f.target.x)), y: Math.max(ceiling, Math.min(f.target.y, floor)) };
      const vx0 = f.hand.vx, vy0 = f.hand.vy;
      if (stage.reduced && !f.held) Object.assign(f.hand, { ...goal, vx: 0, vy: 0 });
      else follow(f.hand, goal, f.held ? HAND.follow : HAND.carry, dt);
      if (dt > 0 && !still) f.swing.step(dt, (f.hand.vx - vx0) / dt / p.k, (f.hand.vy - vy0) / dt / p.k);
    }
    f.up = stage.reduced ? 1 : f.up + (1 - f.up) * (1 - Math.exp(-UNFOLD * dt));
    if (f.up > 0.999) f.up = 1;
    feelTheSwing(f, t, dt);
    if (f.dropOnArrival && !f.held && distanceToTarget(f) < HANG.near && Math.hypot(f.hand.vx, f.hand.vy) < HANG.slow) letGo(f);
  }

  // A falling friend drops under gravity (the lift's), its swing straightening, until its feet are on its ground.
  function stepFalling(f, t, dt) {
    const p = places(f);
    f.fall += L.LIFT.g * p.k * dt;
    f.hand.y += f.fall * dt;
    f.swing.angle *= Math.exp(-FALL_STRAIGHTEN * dt);
    f.swing.speed = 0;
    const stand = L.scruffInBox(f.spec, f.box.offsetWidth, hangPose(f, 1));
    if (f.hand.y >= stand.y) {
      f.hand.y = stand.y;
      land(f, t);
    }
  }

  // A critically damped step of the hand toward the goal, at rate w (radians a second), over dt seconds.
  function follow(hand, goal, w, dt) {
    if (!(dt > 0)) return;
    const e = Math.exp(-w * dt);
    for (const [x, v] of [['x', 'vx'], ['y', 'vy']]) {
      const offset = hand[x] - goal[x], c = hand[v] + w * offset;
      hand[x] = goal[x] + (offset + c * dt) * e;
      hand[v] = (c - w * (offset + c * dt)) * e;
    }
  }

  // The feelings a hang stirs: shy once the start is over; dizzy after a hard swing, and shy again once it calms.
  function feelTheSwing(f, t, dt) {
    if (!f.friend.fits) return;
    const energy = f.swing.energy;
    f.wild = energy > DIZZY.energy ? f.wild + dt : f.wild;
    f.tame = energy < DIZZY.calm ? f.tame + dt : 0;
    if (!f.dizzy && f.wild >= DIZZY.after && !stage.reduced) {
      f.dizzy = true;
      f.shyAt = Infinity;
      f.friend.feel('dizzy', { at: t, mark: !f.quiet });
      say(E.describe('dizzy', f.label));
    } else if (f.dizzy && f.tame >= DIZZY.settle) {
      Object.assign(f, { dizzy: false, wild: 0, shyAt: t });
    }
    if (t >= f.shyAt) {
      f.shyAt = Infinity;
      f.friend.feel('shy', { at: t, mark: false });
    }
  }

  // Draws the friend's box where its hand holds it, turned by its swing about its scruff.
  function place(f) {
    const pose = f.phase === 'landing' ? { rise: 1, crouch: 0 } : hangPose(f, f.up);
    const s = L.scruffInBox(f.spec, f.box.offsetWidth, pose);
    const dx = f.phase === 'landing' ? 0 : f.hand.x - s.x, dy = f.phase === 'landing' ? 0 : Math.min(0, f.hand.y - s.y);
    f.box.style.transformOrigin = `${s.x}px ${s.y}px`;
    f.box.style.transform = L.transform({ dx, dy, angle: f.phase === 'landing' ? 0 : f.swing.angle });
    f.lifted = { dx, height: -dy };
  }

  // ---- Grounds and shadows

  // Traces the friend's patch of rule in pencil, as the gallery does.
  function drawGround(slot) {
    const start = random() * GROUND.inset, end = GROUND.width - random() * GROUND.inset, d = wobblyLine(start, end, GROUND.y);
    slot.insertAdjacentHTML('beforeend',
      `<svg class="ground" viewBox="0 0 ${GROUND.width} ${GROUND.height}" preserveAspectRatio="none" aria-hidden="true">` +
      `<path d="${d}" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`);
    const svg = slot.lastElementChild;
    return { svg, path: svg.firstElementChild, d, points: null, giving: false };
  }

  // A shadow under the friend, for while it is off the ground: an oval of pencil strokes, each a little uneven, rising to
  // the right as the friends' own pencil does.
  function drawShadow(slot) {
    const w = 100, h = 12, strokes = [];
    for (let i = 0; i < SHADOW.strokes; i++) {
      const x = 4 + (i + random() * 0.6) * (w - 8) / SHADOW.strokes, reach = Math.sqrt(Math.max(0, 1 - ((x - w / 2) / (w / 2)) ** 2));
      const half = (h / 2 - 1) * reach * (0.8 + random() * 0.3), lean = 2.5 + random();
      strokes.push(`M${(x - lean).toFixed(1)} ${(h / 2 + half).toFixed(1)}L${(x + lean).toFixed(1)} ${(h / 2 - half).toFixed(1)}`);
    }
    slot.insertAdjacentHTML('beforeend',
      `<svg class="shadow" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">` +
      `<path d="${strokes.join('')}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`);
    return slot.lastElementChild;
  }

  // The shadow shows once the friend is off its ground, under it, smaller and fainter the higher it is.
  function drawShadowAt(f) {
    const up = f.phase === 'aloft' || f.phase === 'falling' ? f.lifted || { dx: 0, height: 0 } : { dx: 0, height: 0 };
    const height = Math.max(0, up.height), scale = Math.max(SHADOW.least, 1 / (1 + height / (SHADOW.half * rule())));
    const shown = Math.min(1, height / SHADOW.fade);
    const opacity = shown * scale;
    if (opacity < 0.01) {
      if (f.shadow.style.opacity !== '0') f.shadow.style.opacity = '0';
      return;
    }
    f.shadow.style.opacity = `calc(var(--shadow-opacity) * ${opacity.toFixed(3)})`;
    f.shadow.style.transform = `translateX(${up.dx.toFixed(1)}px) scale(${scale.toFixed(3)})`;
  }

  function wobblyLine(x0, x1, y) {
    const segments = Math.max(1, Math.round((x1 - x0) / GROUND.step)), points = [];
    for (let i = 0; i <= segments; i++) points.push({ x: x0 + (i * (x1 - x0)) / segments, y: y + (random() - 0.5) * GROUND.wobble });
    return PF.shapes.pathD(points, false);
  }

  // The ground dips under a landing and springs back, as on the gallery.
  function drawGiving(f, t) {
    const ground = f.ground, since = t - f.landedAt;
    if (!(since >= 0 && since < GIVE.settle) || stage.reduced) {
      if (ground.giving) ground.path.setAttribute('d', ground.d);
      ground.giving = false;
      return;
    }
    ground.points ??= pointsAlong(ground.path, GIVE.step);
    const slot = f.slot.clientWidth, middle = (f.box.offsetLeft + f.box.offsetWidth / 2) / slot * GROUND.width;
    const half = GIVE.width * f.box.offsetWidth / slot * GROUND.width;
    const depth = GIVE.depth * Math.exp(-since / GIVE.decay) * Math.sin(2 * Math.PI * since / GIVE.period);
    const bell = x => (Math.abs(x) < 1 ? Math.cos(Math.PI / 2 * x) ** 2 : 0);
    ground.path.setAttribute('d', PF.shapes.pathD(ground.points.map(p => ({ x: p.x, y: p.y + depth * bell((p.x - middle) / half) })), false));
    ground.giving = true;
  }

  function pointsAlong(path, step) {
    const length = path.getTotalLength(), points = [];
    for (let at = 0; at < length; at += step) points.push(path.getPointAtLength(at));
    points.push(path.getPointAtLength(length));
    return points.map(({ x, y }) => ({ x, y }));
  }

  // ---- Input

  // A press on a friend that moves or lasts becomes a drag by the scruff; a short one lifts the friend or sets it down.
  // Enter and Space do the same as a click, and the arrow keys push a friend that hangs.
  function listen(f) {
    let press = null;
    f.box.addEventListener('pointerdown', event => {
      if (event.button !== 0 || held) return;
      try {
        f.box.setPointerCapture(event.pointerId);  // The drag goes on wherever the pointer goes.
      } catch {
        // A pointer that has already gone up (or a synthetic one) cannot be captured; its own events still arrive.
      }
      press = { id: event.pointerId, x: event.clientX, y: event.clientY, at: event.timeStamp, dragging: false };
    });
    f.box.addEventListener('pointermove', event => {
      if (!press || event.pointerId !== press.id) return;
      const moved = Math.hypot(event.clientX - press.x, event.clientY - press.y);
      if (!press.dragging && (moved >= PRESS.distance || event.timeStamp - press.at >= PRESS.seconds * 1000)) {
        press.dragging = true;
        grab(f);
      }
      if (press.dragging) f.target = toBox(f, event.clientX, event.clientY);
    });
    const end = event => {
      if (!press || event.pointerId !== press.id) return;
      const wasDragging = press.dragging;
      press = null;
      if (wasDragging) release(f);
      else if (event.type === 'pointerup') toggle(f);
    };
    f.box.addEventListener('pointerup', end);
    f.box.addEventListener('pointercancel', end);
    f.box.addEventListener('lostpointercapture', end);
    f.box.addEventListener('contextmenu', event => event.preventDefault());
    f.box.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) toggle(f);
      } else if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && f.phase === 'aloft' && !stage.reduced && frozen === null) {
        event.preventDefault();
        f.swing.push(event.key === 'ArrowRight' ? PUSH.key : -PUSH.key);
      }
    });
  }

  // The pointer takes the friend by the scruff.
  function grab(f) {
    held = f;
    f.held = true;
    f.slot.classList.add('held');
    pickUp(f);
    f.dropOnArrival = false;
  }

  // The pointer lets go: a friend meant to hang goes back to its place in the air, and any other is set down.
  function release(f) {
    held = null;
    f.held = false;
    f.slot.classList.remove('held');
    if (f.wanted === 'up') liftUp(f, { quiet: true });
    else setDown(f);
  }

  function toggle(f) {
    if (f.wanted === 'up') setDown(f);
    else liftUp(f);
    updateAll();
  }

  // A point on the screen (client px) in the friend's box as it would lie untransformed: its slot's place, plus the
  // box's own within the slot.
  function toBox(f, x, y) {
    const slot = f.slot.getBoundingClientRect();
    return { x: x - slot.left - f.box.offsetLeft, y: y - slot.top - f.box.offsetTop };
  }

  // ---- The page

  function wireControls() {
    document.querySelector('.controls').hidden = false;
    const hint = document.querySelector('.hint');
    if (matchMedia('(hover: none)').matches) hint.textContent = hint.textContent.replace('click', 'tap');
    hint.hidden = false;
    const button = document.querySelector('.lift-all');
    button.addEventListener('click', () => {
      const up = !friends.every(f => f.wanted === 'up'), gap = stage.reduced ? 0 : 1000 * (up ? WAVE.lift : WAVE.drop);
      // Each friend is meant to be up or down at once, so that the button says so; they get there one after another.
      for (const f of friends) f.wanted = up ? 'up' : 'down';
      friends.forEach((f, i) => setTimeout(() => (up ? liftUp(f, { quiet: true }) : setDown(f, { quiet: true })), i * gap));
      say(up ? 'Everyone is picked up by the scruff.' : 'Everyone is put down.');
      updateAll();
    });
  }

  function updateButton(f) {
    const up = f.wanted === 'up';
    f.box.setAttribute('aria-pressed', String(up));
    f.box.setAttribute('aria-label', `${up ? 'put down' : 'pick up'} ${f.label}`);
  }

  // The button says what it will do next: lift them all while any is down, else put them all down.
  function updateAll() {
    const button = document.querySelector('.lift-all'), all = friends.every(f => f.wanted === 'up');
    button.setAttribute('aria-pressed', String(all));
    button.textContent = all ? 'put them all down' : 'lift them all';
  }

  // The owners' say (FWIENDS.md): a toy is a game, and until every owner shown has agreed to games, it is a draft.
  function showDraft() {
    document.querySelector('.draft').hidden = names.every(name => PF.cast.agreed(name, 'games'));
  }

  // Each friend's name as its owner writes it, and the owner's handle linking to their page, in the cast's order.
  function listCredits(credits) {
    for (const name of names) {
      const { name: written, credit } = PF.cast.friend(name);
      const item = document.createElement('li'), link = document.createElement('a');
      Object.assign(link, { href: credit.href, textContent: credit.handle });
      item.append(`${written} `, link);  // A no-break space keeps a name with its handle.
      credits.appendChild(item);
    }
  }

  function say(text) {
    stage.noteInput(null, { quiet: true });
    if (announcer) {
      announcer.textContent = '';
      setTimeout(() => { announcer.textContent = text; }, 100);
    }
  }

  // The stage's own record of the page, for screenshots and checks: each friend's phase, how far up it is and its swing.
  window.scruff = { friends, stage, state: () => friends.map(f => ({ name: f.name, phase: f.phase, wanted: f.wanted, up: f.up, angle: f.swing.angle })) };
})();
