#!/usr/bin/env node
/*
 * The checks that need no browser: the specs, the shade rule, the frame, and what must hold as a friend
 * turns. `node tools/test.js [id ...]` checks those friends; with none named, the whole cast must be there.
 */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), LIB = path.join(ROOT, 'lib/fwiends');
for (const part of ['color', 'space', 'contour', 'ball', 'fur', 'tube', 'sheet', 'face', 'order', 'figure', 'block', 'cast', 'paint', 'motion', 'run', 'physics', 'scene', 'workings', 'wave']) require(path.join(LIB, 'src', part));
require(path.join(LIB, 'characters/cast.js'));
require(path.join(LIB, 'props.js'));
const PF = globalThis.PhyFriends;

const named = process.argv.slice(2), ids = named.length ? named : PF.cast.order;
const failures = [];
let checks = 0;
const check = (ok, message) => { checks++; if (!ok) failures.push(message); };

for (const id of ids) {
  const file = path.join(LIB, 'characters', id, `${id}.js`);
  if (!fs.existsSync(file)) { check(false, `${id}: no spec`); continue; }
  try { require(file); } catch (e) { check(false, `${id}: ${e.message}`); }
}
const present = ids.filter((id) => PF.specs[id]);

const numbers = (d) => (d.match(/-?\d+(\.\d+)?/g) || []).map(Number);
/** The points of path data, as [command, x, y]: the end of each command and the corners of its curves, those that T leaves to be reflected among them. */
const pointsOf = (d) => {
  const out = [];
  for (const [, command, rest] of d.matchAll(/([MLQTA])([^MLQTAaZ]*)/g)) {
    const v = numbers(rest), [corner, end] = out.slice(-2);
    if (command === 'T') out.push([command, 2 * end[1] - corner[1], 2 * end[2] - corner[2]]);
    for (let i = command === 'A' ? 5 : 0; i + 1 < v.length; i += 2) out.push([command, v[i], v[i + 1]]);
  }
  return out;
};
/** The box of the drawn points of a figure. */
const box = (items, all = false) => {
  let [l, t, r, b] = [1e9, 1e9, -1e9, -1e9];
  for (const { d, clip } of items) {
    if (clip && !all) continue;
    for (const [, x, y] of pointsOf(d)) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  }
  return [l, t, r, b];
};
const left = (spec) => spec.eyes?.L?.fill || spec.eyes?.fill || 'iris';
const middle = (items, fill) => {
  const own = items.filter((item) => item.fill === fill);
  if (!own.length) return null;
  const [l, , r] = box([own[own.length - 1]], true);
  return (l + r) / 2;
};

for (const id of present) {
  const spec = PF.specs[id], source = fs.readFileSync(path.join(LIB, 'characters', id, `${id}.js`), 'utf8');
  const colors = Object.entries(spec.palette), house = spec.kind !== 'block';
  check((spec.fur === false) === (id === 'terry'), `${id}: every friend has fur but Terry, who is a plush toy`);
  check(colors.length <= 14, `${id}: ${colors.length} colors in the palette`);
  for (const [name, hex] of colors) {
    check(/^#[0-9a-f]{6}$/.test(hex), `${id}: ${name} is not a lower-case hex color: ${hex}`);
    check(!/Shade$/.test(name), `${id}: ${name} sets a shade by hand`);
    check(source.split(new RegExp(`['"]${name}(Shade)?['"]`)).length > 1 || ['fur', 'iris', 'blush'].includes(name), `${id}: ${name} is never used`);
  }
  check(!/#[0-9a-f]{3,8}/i.test(source.slice(source.indexOf('}', source.indexOf('palette')))), `${id}: a color outside the palette`);

  const poses = [{}, { stand: 1 }, { stand: 0.5 }, { blink: 1 }, { head: { yaw: 25, pitch: 10 }, look: [1, -1] }];
  for (let yaw = -180; yaw <= 180; yaw += 15) poses.push({ yaw }, { yaw, stand: 1 });
  if (house) for (const feel of Object.keys(PF.face.FEELINGS)) poses.push({ feel }, { feel, stand: 1 }, { feel, yaw: 40 });
  else for (const yaw of [0, 45, 62]) poses.push({ yaw, laptop: 0.5 }, { yaw, laptop: 1, arms: { L: 16, R: -16 } }, { yaw, feel: 'happy' });
  for (const pose of poses) {
    const label = `${id} ${JSON.stringify(pose)}`;
    try {
      const { items, ground, box: round } = PF.figure(id, pose);
      check(items.length > 5 && items.every(({ d }) => !/NaN|undefined|Infinity/.test(d)), `${label}: a broken path`);
      const [l, t, r, b] = box(items);
      check(l > -152 && r < 152 && t > -172, `${label}: leaves its frame (${[l, t, r, b].map(Math.round)})`);
      check(Math.abs(b - ground) < 9, `${label}: stands at ${Math.round(b)}, not on its ground at ${ground}`);
      if (!pose.feel) check(round[0] < l + 6 && round[2] > r - 6, `${label}: is wider than its box (${[l, r].map(Math.round)} in ${[round[0], round[2]].map(Math.round)})`); // The mark of a feeling is outside it.
    } catch (e) { check(false, `${label}: ${e.message}`); }
  }

  // A turn is smooth: two degrees move no edge of the friend by more than a few units.
  let last = null;
  for (let yaw = 0; yaw <= 360; yaw += 2) {
    const now = box(PF.figure(id, { yaw }).items);
    if (last) check(now.every((v, i) => Math.abs(v - last[i]) < 9), `${id}: jumps between ${yaw - 2} and ${yaw} degrees (${last.map(Math.round)} to ${now.map(Math.round)})`);
    last = now;
  }

  // So is a tumble, by its own axis or any other, and no way round leaves a broken path. A named end of a turn is the
  // picture itself: the same orientation written as angles or as a quaternion draws the same.
  if (house) {
    const { quat } = PF.space;
    for (const axis of [[1, 0, 0], [0.4, 0.3, 1]]) {
      last = null;
      for (let deg = 0; deg <= 360; deg += 2) {
        const { items } = PF.figure(id, { stand: 1, q: quat.mul(quat.from({ yaw: 40 }), quat.about(axis, deg)) }), now = box(items);
        check(!items.some(({ d }) => /NaN|undefined|Infinity/.test(d)), `${id}: a broken path ${deg} degrees round ${axis}`);
        if (last) check(now.every((v, i) => Math.abs(v - last[i]) < 14), `${id}: jumps ${deg} degrees round ${axis} (${last.map(Math.round)} to ${now.map(Math.round)})`);
        last = now;
      }
    }
    const angles = { yaw: 50, pitch: -35, roll: 20 }, drawn = (pose) => PF.figure(id, pose).items.map(({ d }) => d).join();
    check(drawn(angles) === drawn({ q: quat.from(angles) }), `${id}: angles and their quaternion draw differently`);
    // A page reads all of this in every frame: a shape or an edge written many times over shows here first.
    for (const pose of [{}, { stand: 1, yaw: 50 }, { yaw: -90 }]) {
      const { items } = PF.figure(id, pose), clips = new Set(items.map(({ clip }) => clip || '')), long = [...items.map(({ d }) => d), ...clips].reduce((sum, d) => sum + d.length, 0);
      check(long < 220e3, `${id}: ${Math.round(long / 1e3)} KB of path data for one drawing`);
    }
    // From above the head hides the feet, and from below the feet are in front of it.
    const order = (pitch) => { const { items } = PF.figure(id, { stand: 1, pitch }), ink = PF.inks(spec.palette), eye = items.findIndex(({ fill }) => fill === ink(left(spec))); return [eye, items.length]; };
    check(order(50)[0] < order(50)[1] - 6, `${id}: from below, the face is painted over the body`);
  }

  // Eyes keep their own color, each its own, when they close to a line: never an ink's, nor a lash's, which has no hue.
  const hued = (hex) => PF.toOklch(hex)[1] > 0.05, ink = PF.inks(spec.palette);
  const own = [spec.eyes.L, spec.eyes.R].map((side) => { const e = { fill: 'iris', ...spec.eyes, ...side }, all = [e.fill, e.low].filter(Boolean).map(ink); return (all.some(hued) ? all.filter(hued) : all).flatMap((c) => [c, PF.shadeOf(c)]); });
  for (const pose of [{ blink: 1 }, ...(house ? ['happy', 'laugh', 'sleepy', 'dizzy'] : ['happy']).map((feel) => ({ feel }))]) {
    const lines = PF.figure(id, pose).items.filter((item) => item.eye && item.line);
    check(lines.length === 2 && lines.every(({ line }, i) => own[i].includes(line)), `${id} ${JSON.stringify(pose)}: closed eyes of another color (${lines.map(({ line }) => line)})`);
  }

  // A turn is never a mirror image: two-colored eyes keep their sides through every angle that shows both.
  const [one, other] = [left(spec), spec.eyes?.R?.fill || spec.eyes?.fill || 'iris'];
  if (house && one !== other) {
    for (const yaw of [-45, -30, 0, 30, 45]) {
      const { items } = PF.figure(id, { yaw }), ink = PF.inks(spec.palette);
      const [l, r] = [middle(items, ink(one)), middle(items, ink(other))];
      check(l !== null && r !== null && r < l, `${id}: the eyes change sides at ${yaw} degrees`);
    }
  }
}

// A friend with a weight: thrown about, spun, let fall and rolled, it stays whole and on the ground, comes to rest, and
// goes the same way however often it is drawn.
for (const id of present) {
  const handle = (fps, look = () => {}) => {
    const body = new PF.physics.Body(id), plan = [[0.25, () => body.grab({ x: 0, up: 420 })], [0.75, () => { body.hand.x = 300; }], [1, () => { body.hand.x = -300; }], [1.75, () => body.drop()], [3, () => body.flick(1400)], [6, () => body.leap(250)], [7.5, () => body.roll(-1)]];
    for (let i = 0; i < 13 * fps; i++) { while (plan.length && plan[0][0] <= i / fps) plan.shift()[1](); body.step(1 / fps); look(body, i); }
    return body;
  };
  let from = 0;
  const end = handle(60, (body, i) => {
    if (i === 449) from = body.x;
    if (i % 5) return;
    const { items, ground } = PF.figure(id, body.pose), label = `${id} ${body.mode} after ${(i / 60).toFixed(2)} s`;
    check(!items.some(({ d }) => /NaN|undefined|Infinity/.test(d)), `${label}: a broken path`);
    check(!body.pose.feel, `${label}: feels ${body.pose.feel}, which nobody gave it`);
    const over = body.up + ground - box(items)[3]; // It rolls on its solids, and its fur gives.
    check(body.mode === 'stands' ? Math.abs(over) < 9 : body.mode === 'rolls' ? Math.abs(over) < 11 : over > -9, `${label}: ${Math.round(over)} units off the ground`);
  });
  check(end.still, `${id}: is not at rest five seconds after a roll`);
  check(Math.abs(from - end.x - end.wheel.far) < 3, `${id}: rolled ${Math.round(from - end.x)} units on an outline ${Math.round(end.wheel.far)} round`);
  check(Math.abs(handle(24).x - end.x) < 0.5, `${id}: goes elsewhere at 24 frames a second than at 60`);
}

// A friend in the air falls freely. The middle of its mass, taken from the solids that are drawn, keeps to one parabola under the
// one gravity, and it turns at one speed from the push to the landing; on the ground its feet roll over the spots they stand on, and none
// of those slides. When it has landed, what hangs loose swings on past where it rests, and then is still.
/** A friend at a time of its way, with where its limbs are. */
const stoodOn = (id, way) => (t) => { const actor = way(t); return { ...actor, up: actor.up || 0, z: way.deep?.(t) ?? actor.z ?? 0, ...PF.stance(id, actor.pose) }; };
/** The spot of a sole that is lowest, and where such a spot is in the set: across, over the ground and near. */
const lowest = ({ soles }, name) => { const { frame: { m }, r } = soles[name], size = Math.hypot(...r.map((v, i) => v * m[1][i])); return r.map((v, i) => (v * v * m[1][i]) / size); };
const spotAt = ({ x, up, z, ground, soles }, name, by) => { const { frame, c } = soles[name], p = frame.at(c.map((v, i) => v + by[i])); return [x + p[0], up + ground - p[1], z + p[2]]; };
/** How far the spot that a foot stood on has gone since, and how far the feet slide in all, at the most, on a way from one time to another. */
const slid = (was, now, name) => { const by = lowest(was, name), [a, b] = [was, now].map((one) => spotAt(one, name, by)); return Math.hypot(b[0] - a[0], b[2] - a[2]); };
const slides = (stood, from, to) => { const all = Array.from({ length: 41 }, (_, i) => stood(from + ((to - from) * i) / 40)); return Math.max(...['L', 'R'].map((name) => all.slice(1).reduce((sum, now, i) => sum + slid(all[i], now, name), 0))); };
for (const id of present) {
  const { flight, G } = PF.motion, { quat } = PF.space, house = PF.specs[id].kind !== 'block', START = 1, FAR = 420;
  const both = (p) => ({ L: p, R: p }), shape = house ? { arms: both([40, 104, 44]), legs: both([0, -28, 24, 10]), head: { pitch: -14 } } : {};
  const jump = flight(id, { at: START, to: FAR, rise: 170, yaw: 50, spin: [[-1, 0, 0.55], 360], shape }), long = jump.lands - START;
  const seen = (t) => {
    const { x, up, pose } = jump(t), { parts, ground, at } = PF.figure(id, pose), sum = [0, 0, 0], feet = ['footL', 'footR'].map((name) => parts[name]?.ball).filter(Boolean);
    for (const name of ['head', 'body', 'handL', 'handR', 'footL', 'footR']) if (parts[name]?.ball) { const { ball } = parts[name], w = ball.r[0] * ball.r[1] * ball.r[2], c = ball.frame.at(ball.c); sum[0] += w * c[0]; sum[1] += w * c[1]; sum[2] += w; }
    const [mx, my] = house ? [sum[0] / sum[2], sum[1] / sum[2]] : at.mass;
    return { x: x + mx, high: up + ground - my, q: pose.q, low: up + ground - Math.max(...feet.flatMap((ball) => ball.silhouette().map(([, y]) => y))) };
  };
  const N = 24, air = Array.from({ length: N + 1 }, (_, i) => seen(START + 1e-6 + ((long - 2e-6) * i) / N)), [a, b] = [air[0], air[N]];
  const off = Math.max(...air.map(({ x, high }, i) => { const u = i / N; return Math.hypot(x - (a.x + (b.x - a.x) * u), high - (a.high + (b.high - a.high) * u + (G / 2) * long * long * u * (1 - u))); }));
  check(off < 1, `${id}: the middle of its mass leaves its free fall by ${off.toFixed(1)} units`);
  const speeds = air.slice(1).map(({ q }, i) => (Math.hypot(...quat.log(quat.mul(q, quat.back(air[i].q)))) * N) / long), [least, most] = [Math.min(...speeds), Math.max(...speeds)];
  check(least > 300 && most / least < 1.01, `${id}: turns at ${Math.round(least)} to ${Math.round(most)} degrees a second in the air`);
  if (!house) continue;
  check(air.every(({ low }) => low > -1), `${id}: a foot goes through the ground in the air`);
  for (const [from, to] of [[START - 0.6, START], [jump.lands, jump.rests]]) {
    const stood = Array.from({ length: 13 }, (_, i) => seen(from + ((to - from) * i) / 12)), slip = slides(stoodOn(id, jump), from, to);
    check(slip < 1 && stood.every(({ low }) => Math.abs(low) < 1.5), `${id}: its feet slide by ${slip.toFixed(1)} units, or leave the ground, from ${from.toFixed(2)} s`);
  }
  const hung = PF.physics.loosen(id, jump), late = hung(jump.lands + 0.4), swings = (get) => { // The peaks after the landing, each on the other side of rest from the last.
    const peaks = []; let peak = 0;
    for (let t = jump.lands; t < jump.lands + 2.5; t += 1 / 60) { const v = get(hung(t)); if (v * peak < 0) { peaks.push(Math.abs(peak)); peak = 0; } if (Math.abs(v) > Math.abs(peak)) peak = v; }
    return peaks.filter((v) => v > 1).length;
  };
  if (PF.specs[id].ears !== null) check(swings(({ ears }) => ears.L[1]) >= 2, `${id}: its ears do not swing past their rest after a landing`);
  if (PF.specs[id].tail !== null) check(swings(({ tail }) => tail.pitch) >= 2, `${id}: its tail does not swing past its rest after a landing`);
  const still = hung(jump.lands + 5), again = PF.physics.loosen(id, jump);
  check(Math.abs(still.ears?.L[1] ?? 0) < 0.5 && Math.abs(still.tail?.pitch ?? 0) < 0.5, `${id}: still swings five seconds after a landing`);
  again(START);
  check(JSON.stringify(again(jump.lands + 0.4)) === JSON.stringify(late), `${id}: hangs differently when a film is shot in another order`);
}

// An arm that reaches, waves or holds is no noodle: with all that its shoulder gives, it is never much longer than at rest.
// Whoever holds something is moved by the hand, which stays where that is; the ground has none of the weight once the feet have left it.
const lengthOf = ({ spine }) => spine.slice(1).reduce((sum, p, i) => sum + Math.hypot(...p.map((v, k) => v - spine[i][k])), 0);
for (const id of present.filter((id) => PF.specs[id].kind !== 'block')) {
  const arm = (side, pose) => lengthOf(PF.figure(id, { stand: 1, ...pose }).parts[`arm${side}`].tube);
  for (const side of ['L', 'R']) for (const to of [...Object.keys(PF.ARMS), [103, 4, 12], [104, -46, 34], [80, -80, 20], [40, 104, 44], [200, 60, 0]]) for (const pose of [{}, { head: { pitch: 28, yaw: 20 } }]) {
    const long = arm(side, { ...pose, arms: { [side]: { to } } }) / arm(side, pose);
    check(long < 1.55, `${id}: arm ${side} stretches to ${long.toFixed(2)} times its length on its way to ${to}`);
  }
  const drift = (t) => [60 * PF.space.smooth(1, 4, t), 140 * PF.space.smooth(1, 3, t)], held = PF.motion.hold(id, { at: 1, lets: 3.4, drift }), { at, lifts, lets, lands } = held;
  let [off, long] = [0, 0];
  for (let i = 0; i <= 30; i++) {
    const t = at + ((lets - at) * i) / 30, { x, up, pose } = held(t), { ground, at: { handR: [hx, hy] }, parts } = PF.figure(id, pose), [px, py] = held.held(t);
    off = Math.max(off, Math.hypot(x + hx - px, up + ground - hy - py)); long = Math.max(long, lengthOf(parts.armR.tube) / arm('R'));
  }
  check(off < 0.01 && long < 1.55, `${id}: holds on with a hand ${off.toFixed(2)} units off, at the end of an arm of ${long.toFixed(2)} times its length`);
  const slip = slides(stoodOn(id, held), at - 0.6, lifts);
  check(slip < 1, `${id}: its feet slide by ${slip.toFixed(1)} units as it goes up on its toes`);
  check(held(at).weight === 1 && held(lifts + 0.01).weight === 0 && lands > lets && held(lands).weight === 1, `${id}: hangs in the air with weight on the ground, or stands with none`);
}

// What is clearly nearer covers what is behind it, however a friend is turned and tilted and with a hand up or not. So parts change places
// only where they are about as near as each other, and none of them pops. (A tail goes before or behind the head as a whole.)
const LIMB = /^(arm|leg)[LR]$/;
for (const id of present.filter((id) => PF.specs[id].kind !== 'block')) {
  let [all, wrong, worst] = [0, 0, ['nothing', 0]];
  for (let yaw = -180; yaw < 180; yaw += 45) for (const pitch of [-35, 0, 35]) for (const arms of [{}, { R: { to: 'hold' } }]) {
    const layers = PF.figure(id, { stand: 1, yaw, pitch, arms }).layers.filter(({ n, name }) => n && /^(head|body|tail|(arm|hand|leg|foot)[LR])$/.test(name));
    layers.forEach((low, i) => layers.slice(i + 1).forEach((over) => {
      if ((low.body === over.body && !LIMB.test(low.body)) || [low.name, over.name].sort().join() === 'head,tail') return;
      const found = PF.order.ahead(low, over);
      if (!found) return;
      all += found.area;
      if (found.by > 24) { wrong += found.area; if (found.area > worst[1]) worst = [`${over.name} over ${low.name} at yaw ${yaw}, pitch ${pitch}`, found.area]; }
    }));
  }
  check(wrong < all * 0.01, `${id}: ${((100 * wrong) / all).toFixed(1)}% of what its parts share is covered by the one behind, such as ${worst[0]}`);
}

// A string goes over the arm and the ear of whoever holds it, and under the paw that is closed on it.
for (const id of present.filter((id) => PF.specs[id].kind !== 'block')) for (const yaw of [0, 10, 20]) {
  const thread = PF.figure({ palette: { fur: '#6b6470' }, body: null, eyes: null, blush: null, ground: 0, head: { c: [0, -150, 0], r: [40, 40, 40], cheeks: 0, muzzle: 0 }, extras: [{ on: 'head', path: [[0, -110, 0], [0, -55, 0], [0, 0, 0]], r: [1.5, 1.5], fill: 'fur' }] });
  const figure = PF.figure(id, { stand: 1, yaw, head: { pitch: 20 }, arms: { R: { to: 'hold' } } }), drawn = PF.order.among(figure, [{ figure: thread, place: 'handR', at: figure.at.handR, scale: [1, 1, 1] }]);
  let n = 0; const places = {}; for (const { name, n: many } of figure.layers) (places[name] ||= []).push(...figure.items.slice(n, n += many).map((item) => drawn.indexOf(item)));
  const string = drawn.findLastIndex(({ by }) => by), over = (name) => !places[name]?.length || string > Math.max(...places[name]);
  check(string > 0 && string < Math.min(...places.handR) && over('armR') && over('earR'), `${id}: the string in its hand is over the paw, or behind the arm or the ear, at yaw ${yaw}`);
}

// On foot: whoever gets up leans until its weight is over its feet, and only then do the legs push; a foot that is down does not slide until it is
// lifted, whether its friend sets off, goes on, stops, turns, stands up or sits down; and what it carries is between its paws, in front of all that it wears.
/** How far a foot that is down slides at the most in a walk, how far it is off the ground, and how low the lowest of those in the air goes. */
function footing(id, way) {
  const stood = stoodOn(id, way), { steps } = way;
  let [slip, off, low] = [0, 0, 1e9];
  steps.forEach(({ side, lifts, lands }, i) => {
    const name = side > 0 ? 'L' : 'R', until = steps.slice(i + 1).find((step) => step.side === side)?.lifts ?? lands + 0.3, N = Math.max(8, Math.ceil((until - lands) * 60)), air = stood((lifts + lands) / 2);
    low = Math.min(low, spotAt(air, name, lowest(air, name))[1]);
    let far = 0, was = stood(lands + 1e-6);
    for (let n = 1; n <= N; n++) {
      const now = stood(lands + 1e-6 + ((until - lands - 2e-6) * n) / N);
      far += slid(was, now, name); off = Math.max(off, Math.abs(spotAt(was, name, lowest(was, name))[1])); was = now;
    }
    slip = Math.max(slip, far);
  });
  return { slip, off, low };
}
for (const id of present.filter((id) => PF.specs[id].kind !== 'block')) {
  const TAKES = 3.1, wide = 33, UP = [0.4, 1.4], DOWN = [5.7, 6.7], keys = [[0, { x: -150, yaw: 32, sits: true }], [UP[0], {}], [UP[1], { sits: false }], [2.6, { x: 40, yaw: 66 }], [3.7, {}], [DOWN[0], { x: -150, yaw: -26 }], [DOWN[1], { sits: true }]];
  const way = PF.motion.walk(id, keys, { takes: { at: TAKES, up: 67, wide } }), { steps } = way;
  const stood = stoodOn(id, way), { slip, off, low } = footing(id, way);
  check(slip < 0.5 && off < 1.6, `${id}: a foot that is down slides by ${slip.toFixed(2)} units, or is ${off.toFixed(2)} off the ground`); // Seated, a foot rests a hair above the ground, where its spec has it.
  for (const [x, z] of [[20, 160], [-110, -120]]) { // Towards the reader and away, for a camera that goes round.
    const over = PF.motion.walk(id, [[0, { x: 0, z: 0 }], [2.4, { x, z, yaw: 0 }]]), { slip } = footing(id, over), end = over(2.4), way = over(1.2).pose.yaw - Math.atan2(x, z) / (Math.PI / 180);
    check(slip < 0.5 && Math.hypot(end.x - x, end.z - z) < 8 && Math.abs(Math.sin((way * Math.PI) / 360)) < 0.01, `${id}: slides by ${slip.toFixed(2)} units on its way to ${x}, ${z}, does not face it, or ends at ${end.x.toFixed(0)}, ${end.z.toFixed(0)}`);
  }
  check(low > 5, `${id}: a foot goes to its next place only ${low.toFixed(1)} units over the ground`);

  const leg = (pose, name) => lengthOf(PF.figure(id, pose).parts[`leg${name}`].tube), rest = leg({ stand: 1 }, 'L');
  const legs = Math.max(...Array.from({ length: 40 }, (_, i) => { const t = i < 16 ? UP[1] + i * 0.075 : 3.7 + (i - 16) * 0.0833, { pose } = way(t); return Math.max(leg(pose, 'L'), leg(pose, 'R')) / rest; }));
  check(legs < 1.5, `${id}: a leg stretches to ${legs.toFixed(2)} times its length on a step`);

  // Rising: how high the trunk is, how far it leans, and where the middle of the mass is along the feet, from the heel (0) to the toes (1).
  const seen = ([from, to]) => Array.from({ length: 51 }, (_, i) => {
    const t = from + ((to - from) * i) / 50, now = stood(t), { pose, x, z, mass, ground, soles } = now, ahead = [Math.sin((pose.yaw * Math.PI) / 180), Math.cos((pose.yaw * Math.PI) / 180)], along = (px, pz) => px * ahead[0] + pz * ahead[1];
    const feet = ['L', 'R'].map((name) => { const p = soles[name].frame.at(soles[name].c); return along(x + p[0], z + p[2]); }), long = soles.L.r[2], heel = Math.min(...feet) - long, toes = Math.max(...feet) + long;
    return { t, high: ground - (pose.crouch || 0) - PF.GROUND.sit, pitch: pose.lean.pitch, over: (along(x + mass[0], z + mass[2]) - heel) / (toes - heel) };
  });
  const rise = seen(UP), sits = seen(DOWN).reverse(), all = PF.GROUND.stand - PF.GROUND.sit;
  for (const [name, list] of [['gets up', rise], ['sits down', sits]]) {
    const off = list.findIndex(({ high }) => high > 3), least = Math.min(...list.slice(off).map(({ over }) => over)), most = Math.max(...list.slice(off).map(({ over }) => over)), leans = Math.min(...list.map(({ pitch }) => pitch));
    check(leans < -12 && list[off].pitch < -8, `${id}: ${name} without leaning (${leans.toFixed(0)} degrees, and ${list[off].pitch.toFixed(0)} as it leaves its seat)`);
    check(least > 0 && most < 1, `${id}: ${name} with its weight beside its feet, ${least.toFixed(2)} to ${most.toFixed(2)} of the way from heel to toes`);
  }
  check(rise[17].high < all * 0.03 && Math.max(...rise.map(({ high }) => high)) > all + 3, `${id}: rises from the first moment, or does not push past where it stands`);
  check(steps.filter(({ lifts }) => lifts < UP[1]).every(({ lands }) => lands < rise.find(({ high }) => high > all * 0.1).t), `${id}: pushes before both feet are under it`);

  let [near, far, long, back] = [1e9, -1e9, 0, 1e9];
  const wrong = [], cup = PF.figure('cup'), { at: { mass: middle } } = cup, clay = cup.layers.find(({ box: [l, , r] }) => r - l > wide - 1);
  for (let i = 0; i <= 16; i++) {
    const t = TAKES + ((DOWN[1] + 0.2 - TAKES) * i) / 16, { x, pose } = way(t), thing = way.thing(t), { parts, ground, frame } = PF.figure(id, pose), at = [thing.x - x, ground - thing.up, thing.z];
    for (const side of ['L', 'R']) {
      const { ball } = parts[`hand${side}`], [hx, hy, hz] = ball.frame.at(ball.c), gap = Math.hypot(hx - at[0], hz - at[2]) - ball.r[0] - wide / 2;
      near = Math.min(near, gap - Math.abs(hy - at[1])); far = Math.max(far, gap + Math.abs(hy - at[1]));
      long = Math.max(long, lengthOf(parts[`arm${side}`].tube) / lengthOf(PF.figure(id, { stand: pose.stand }).parts[`arm${side}`].tube));
    }
    if (t > TAKES + 0.8) { const [, y, z] = frame.of(at); for (const { body, depth } of PF.figure(id, { stand: pose.stand }).layers) if (body === 'trunk' && depth) for (const dx of [-8, 0, 8]) for (const dy of [-12, 0, 12]) back = Math.min(back, z - wide / 2 - depth(dx, y + dy)); }
    if (i % 4) continue;
    // Whichever way it is turned, what is clearly nearer than the cup is painted over it, and what is clearly behind it under it.
    for (const more of [0, 90, 180, 270]) {
      const round = PF.figure(id, { ...pose, yaw: pose.yaw + more }), [c, s] = [Math.cos((more * Math.PI) / 180), Math.sin((more * Math.PI) / 180)], by = [at[0] * c + at[2] * s, at[1], at[2] * c - at[0] * s].map((v, k) => v - middle[k]);
      const drawn = PF.order.among(round, [{ figure: cup, at: by, scale: [1, 1, 1] }]), its = drawn.map((item, k) => (item.by ? k : -1)).filter((k) => k >= 0);
      const { box: [l, top, r, b], depth } = clay, moved = { box: [l + by[0], top + by[1], r + by[0], b + by[1]], depth: (u, v) => by[2] + depth(u - by[0], v - by[1]) };
      let n = 0;
      for (const layer of round.layers) {
        const own = round.items.slice(n, n += layer.n).map((item) => drawn.indexOf(item)), found = own.length && PF.order.ahead(layer, moved);
        if (found && Math.abs(found.by) > 24 && found.area > 60 && (found.by > 0 ? Math.max(...own) < Math.min(...its) : Math.min(...own) > Math.max(...its))) wrong.push(`the ${layer.name} at ${t.toFixed(2)} s and ${more} degrees`);
      }
    }
  }
  check(near > -1.6 && far < 0.1, `${id}: its paws are ${near.toFixed(1)} to ${far.toFixed(1)} units off what they carry`);
  check(long < 1.55, `${id}: an arm stretches to ${long.toFixed(2)} times its length to carry a cup`);
  check(back > -1, `${id}: what it carries goes ${(-back).toFixed(1)} units into its chest`);
  check(!wrong.length, `${id}: the cup is on the wrong side of ${wrong[0]}, and ${wrong.length - 1} more`);
}

// Nor does hair at the back of a head show on the cheeks of whoever looks up. (These two wear its color nowhere else.)
const inside = ({ d }, [x, y]) => { // Whether a point is in a shape, as near as the corners of its curves tell.
  let n = 0;
  for (const loop of d.split(/(?=M)/).map(pointsOf)) loop.forEach(([, ax, ay], i) => { const [, bx, by] = loop[(i + 1) % loop.length]; if (ay <= y !== by <= y && ((bx - ax) * (y - ay)) / (by - ay) + ax > x) n += by > ay ? 1 : -1; });
  return n !== 0;
};
for (const id of ['howdi', 'bardell'].filter((id) => present.includes(id))) for (const pitch of [20, 28, 36, 44]) {
  const { items, parts: { head: { ball } } } = PF.figure(id, { stand: 1, head: { pitch } }), { fill } = PF.specs[id].hair, ink = PF.inks(PF.specs[id].palette), hair = [ink(fill), ink(`${fill}Shade`)];
  const shown = [[60, 30], [60, 42], [70, 36]].flatMap(([lon, y]) => [ball.at(lon, y), ball.at(-lon, y)]).map(({ p }) => items.findLast((item) => item.fill && !item.clip && inside(item, ball.frame.at(p))));
  check(!shown.some((item) => item && hair.includes(item.fill)), `${id}: the hair at the back of its head shows on its cheeks at a pitch of ${pitch}`);
}

// The sculpting fields: every one of them, on friends that belong to nobody, from any side and with any feeling.
if (!named.length || named.includes(PF.cast.host)) {
  const { Ball, space: { Frame } } = PF, palette = { fur: '#8b97a8', white: '#efeef3', iris: '#c98a1f', blush: '#f0b9b3', ink: '#33313a' };
  const mask = { half: [[0, 2, 1], [16, 4], [34, 16], [62, 14], [88, 4], [100, 30], [70, 80], [0, 84]], fill: 'white' };
  const snouted = {
    palette, marks: [mask],
    head: { r: [82, 67, 74], cheeks: 0.06, cheekY: 0.2, jaw: 0.4, taper: 0.15, flat: 0.3, muzzle: { out: 0.4, w: 0.36, h: 0.3, y: 0.46, blunt: 0.6 } },
    eyes: { at: [34, 0], size: [22, 28], shape: 'keen', tilt: 10, lid: 0.15, brow: 'ink', shine: 'white', low: 'blush', L: { shape: 'almond' } },
    nose: { at: [0, 13], shape: 'triangle', fill: 'ink' }, mouth: { rest: 'cat' },
    fur: { head: { len: 1.3, r: 1.1, from: 72, n: 6 }, body: false, tail: { len: 1.2, rings: 3 } },
    ears: { crisp: 0.6 }, body: { taper: 0.2, flat: 0.5 }, arms: { paw: [14, 11, 15], tuck: 0.3 },
  };
  const jowly = {
    palette, hair: { fill: 'white', hem: { tips: [[0, -20], [40, -12], [80, 20]], sym: true } },
    head: { cheeks: 0.12, cheekY: 0.6, jaw: -0.25, taper: -0.1, muzzle: 0.2 },
    eyes: { shape: 'droop', size: [22, 28], tilt: -8, lid: 0.4, R: { shape: 'round' }, L: { shape: 'oval' } },
    nose: { at: [8, 14], shape: 'dot', pair: true }, mouth: { rest: [[-12, -3], [0, 2], [12, -3]] },
    fur: { head: [{ y: 10, n: 3, len: 14, r: 10, from: 80 }], hair: { len: 0.6 } }, tail: { kind: 'slim', plume: { from: 0.4, len: 2 } },
  };
  const stepped = {
    palette, marks: [mask], tail: { plume: false },
    head: { r: [76, 69, 73], cheeks: 0.02, muzzle: 0, lower: { out: 1.1, w: 1.05, h: 0.34, y: 0.62, k: 0.05, tuck: 0.32, chin: 1.4 } },
    eyes: { at: [29, -6] },
  };
  for (const [name, spec] of Object.entries({ snouted, jowly, stepped })) {
    const poses = [{ blink: 0.4 }, { blink: 1 }, { pitch: 40 }, { pitch: -40, yaw: 30 }, { look: [1, -1], yaw: 50 }];
    for (let yaw = -180; yaw < 180; yaw += 15) poses.push({ yaw }, { yaw, stand: 1 });
    for (const feel of Object.keys(PF.face.FEELINGS)) for (const strength of [0.2, 0.6, 1]) poses.push({ feel, strength }, { feel, strength, yaw: 45 });
    for (const pose of poses) {
      const { items, ground } = PF.figure(spec, pose), [l, t, r, b] = box(items), label = `${name} ${JSON.stringify(pose)}`;
      check(items.every(({ d, fill, line }) => d && !/NaN|undefined|Infinity/.test(d) && (fill || line)), `${label}: a broken path`);
      check(l > -152 && r < 152 && t > -172 && (pose.pitch || Math.abs(b - ground) < 9), `${label}: leaves its frame or its ground (${[l, t, r, b].map(Math.round)})`);
    }
    for (const turn of [(deg) => ({ yaw: deg }), (deg) => ({ stand: 1, q: PF.space.quat.about([0.4, 0.3, 1], deg) })]) for (let deg = 0, last = null; deg <= 360; deg += 2) {
      const now = box(PF.figure(spec, turn(deg)).items);
      if (last) check(now.every((v, i) => Math.abs(v - last[i]) < 12), `${name}: jumps at ${deg} degrees of a turn (${last.map(Math.round)} to ${now.map(Math.round)})`);
      last = now;
    }

    // The horizon of a sculpted head is its true outline: nothing of its surface, nor of a mask on it, shows outside.
    const shape = { c: [0, -15, 0], r: [86, 67, 74], flat: 0.5, ...spec.head };
    for (const yaw of [0, 30, 45, 60, 75, 90, 120, 180]) for (const pitch of [0, 25, -25]) {
      const ball = new Ball(new Frame().child({ yaw, pitch }), shape), rim = ball.silhouette();
      const out = (p, by) => !PF.contour.inside(rim, p) && rim.every(([ax, ay], i) => { // Further than `by` from every edge.
        const [bx, end] = rim[(i + 1) % rim.length], [u, v] = [bx - ax, end - ay], t = PF.space.clamp(((p[0] - ax) * u + (p[1] - ay) * v) / (u * u + v * v || 1), 0, 1);
        return Math.hypot(p[0] - ax - t * u, p[1] - ay - t * v) > by;
      });
      const skin = Array.from({ length: 24 * 13 }, (_, i) => ball.frame.at(ball.at((i % 24) * 15, -80 + 10.5 * Math.floor(i / 24)).p));
      check(!skin.some((p) => out(p, 2.5)), `${name}: the head stands out past its outline at ${yaw}, ${pitch}`);
      check(!ball.clip(ball.patch(mask)).flat().some((p) => out(p, 3.5)), `${name}: a mask stands out past the head at ${yaw}, ${pitch}`);
    }
    const ball = new Ball(new Frame(), shape);
    for (const p of [[0, 10], [33, 2], [-60, 25], [20, 45], [70, -30], [100, 20]]) check(Math.hypot(...ball.over(ball.under(p)).map((v, i) => v - p[i])) < 0.5, `${name}: a mark at ${p} does not land there`);
  }
  // A snout stands out in profile by as much as it says, and a number is still a muzzle.
  const nose = (muzzle) => Math.max(...new Ball(new Frame().child({ yaw: 90 }), { c: [0, 0, 0], r: [80, 70, 70], muzzle }).silhouette().map(([x]) => x));
  check(nose({ out: 0.4, y: 0.2 }) > 88 && Math.abs(nose(0.08) - nose({ out: 0.08 })) < 1, 'a snout does not show in profile');

  // A head of two parts bends in between them, side on and half round, and one that has no lower part does not.
  const bend = (yaw, lower) => {
    const rim = new Ball(new Frame().child({ yaw }), { c: [0, -15, 0], r: [76, 69, 73], cheeks: 0.02, lower }).silhouette().filter(([x, y]) => x > 0 && y > -50 && y < 40).sort((a, b) => a[1] - b[1]).map(([x]) => x);
    return Math.max(...rim.map((x, i) => Math.min(Math.max(...rim.slice(0, i + 1)), Math.max(...rim.slice(i))) - x));
  };
  for (const [yaw, deep] of [[40, 4], [72, 8], [90, 8]]) check(bend(yaw, stepped.head.lower) > deep && bend(yaw, null) < 0.5, `a head of two parts bends in by ${bend(yaw, stepped.head.lower).toFixed(1)} at ${yaw} degrees`);
  // It is the house's head, and a snout of a spec's own takes the place of the lower part.
  const lower = (head) => PF.figure({ palette, head }).parts.head.ball.lower;
  check(lower() && lower({ r: [73, 58, 62] }) && !lower({ muzzle: 0.2 }) && !lower({ lower: null }), 'the house head is not of two parts, or a snout does not replace the lower one');
  // Its far cheek leaves no blush at the tip of the lower part, where it would pass for a nose.
  const blushes = (yaw) => PF.figure(stepped, { yaw }).items.filter(({ fill }) => fill === palette.blush).length;
  check(blushes(0) === 2 && blushes(50) === 1 && blushes(-90) === 1, 'the far blush stands at the tip of a lower part');

  // A tilt lifts the outer corner of both eyes; what is not asked for is not drawn; and each part of the coat goes by itself.
  const top = (side, tilt) => { const ball = new Ball(new Frame(), { c: [0, 0, 0], r: [80, 70, 70] }), v = numbers(PF.face.eye(ball, { shape: 'almond', size: [30, 20], tilt }, side, {}, (c) => (c === 'iris' ? '#000000' : c))[0].d); let best = [0, 1e9]; for (let i = 0; i < v.length; i += 2) if (v[i + 1] < best[1]) best = [v[i], v[i + 1]]; return best[0] * side - 33; };
  for (const side of [1, -1]) check(top(side, 20) > 3 && top(side, -30) < 0, `the tilt of the eye on side ${side} is not mirrored`);
  const drawn = (spec, pose) => PF.figure({ palette, ...spec }, pose).items, plain = drawn({}).length, size = (spec) => drawn(spec).reduce((sum, { d }) => sum + d.length, 0);
  check(drawn({ nose: {} }).length === plain + 1 && drawn({ mouth: { rest: 'cat' } }).length === plain + 1, 'a nose or a mouth at rest is drawn where none is asked for, or not where it is');
  for (const feel of Object.keys(PF.face.FEELINGS)) check(drawn({ mouth: { rest: 'cat' } }, { feel }).length - drawn({}, { feel }).length === (PF.face.feelings({ feel }).mouth === 'none' ? 1 : 0), `${feel}: the mouth at rest does not make way`);
  for (const part of ['head', 'body', 'tail']) check(size({ fur: { [part]: false } }) < size({}), `fur: { ${part}: false } leaves its locks`);
  check(JSON.stringify(drawn({ fur: {}, eyes: { shape: 'pill' }, head: { jaw: 0, cheekY: 0.42 } })) === JSON.stringify(drawn({})), 'the house\'s own values, written out, draw something else');
}

// A prop has no body, and grows no fur.
for (const [id, spec] of Object.entries(PF.specs)) if (spec.body === null) check(PF.figure(id).items.length === PF.figure({ ...spec, fur: false }).items.length, `${id}: a prop with fur`);

// A block's arm reaches the point it is given if it can, and never grows into a trunk; its joints turn what is hung on
// them; and its marks show on the face they are on and on no other.
if (PF.specs.claude) {
  const spec = PF.specs.claude, hand = (to, more) => { const { at, frame } = PF.figure('claude', { yaw: 35, ...more, arms: { L: to } }); return frame.of(at.handL); };
  check(hand([125, 25, 35]).every((v, i) => Math.abs(v - [125, 25, 35][i]) < 1), 'claude: its hand is not where it was put');
  check(hand(30)[1] < hand(0)[1] - 15 && Math.abs(hand({ to: 30, k: 0.5 })[1] - hand(15)[1]) < 1e-6, 'claude: an arm does not rise by its degrees, or by a share of them');
  const { at: [x, y], size: [w] } = spec.boxes.find(({ arm }) => arm), far = Math.hypot(...PF.space.add(hand([400, 0, 0]), [Math.abs(x) - w / 2, y, 0], -1));
  check(far < w * 1.6, `claude: an arm of ${w} stretches to ${Math.round(far)}`);
  const eyes = (pose) => PF.figure('claude', pose).items.filter(({ fill }) => fill === spec.palette.iris).map(({ d }) => box([{ d }])).map(([, t, , b]) => b - t);
  check(eyes({ wink: 0.5 })[1] < eyes({})[1] - 5 && eyes({ wink: -0.5 })[0] < eyes({})[0] - 5 && eyes({ wink: -0.5 })[1] === eyes({})[1], 'claude: a wink is of the wrong eye');
}
{
  const ink = '#33313a', lid = { at: [0, 70, -30], size: [80, 54, 4], joint: 'lid', pivot: [0, 97, -30], marks: [{ line: [[-20, 0], [20, 0]], fill: 'ink' }, { side: -1, shape: 'oval', size: [20, 20], fill: 'ink' }] };
  const prop = { kind: 'block', ground: 103, palette: { fur: '#a9a5a0', ink }, boxes: [{ at: [0, 100, 0], size: [80, 6, 60], axis: 1 }, lid] };
  const top = (open) => box(PF.figure(prop, { joints: { lid: { pitch: open } } }).items)[1], marks = (yaw) => PF.figure(prop, { yaw }).items.filter(({ fill, line }) => (fill || line) === ink);
  check(Math.abs(top(0) - top(90)) > 30, 'a block: its joint does not turn');
  check(marks(0).length === 1 && !marks(0)[0].fill && marks(180).length === 1 && marks(180)[0].fill === ink && !marks(90).length, 'a block: a mark shows on the wrong face');
  const { at, items } = PF.figure(prop, { yaw: 30 });
  check(at.lid && at.crown && items.every(({ d }) => !/NaN|undefined/.test(d)), 'a block without a face is not whole');
}

// Whole poses keyed: they pass through their keys, and one without a turn or a strength of its own is at rest. A leap
// begins and ends at rest, and feelings and blinks come and go.
{
  const { poses, blend, moods, blinks, arc, leap, hang } = PF.motion, at = poses([0, { head: { yaw: 10 } }], [1, { stand: 1, feel: 'happy' }]);
  check(at(0).head.yaw === 10 && at(1).stand === 1 && at(1).feel === 'happy' && Math.abs(at(0.5).stand - 0.5) < 0.01, 'poses: the keys are not passed through');
  const turn = poses([0, {}], [1, { q: PF.space.quat.from({ yaw: 90 }), strength: 0.5 }])(0.5);
  check(Math.abs(Math.hypot(...turn.q) - 1) < 1e-9 && turn.strength > 0.6, 'poses: a pose with no turn or strength of its own is not taken as at rest');
  check(Math.abs(blend({ arms: { L: 10 } }, { arms: { L: 40 } }, 0.5).arms.L.to - 25) < 1e-9, 'blend: the angles of a block\'s arms do not mix');
  const jump = leap(1, 2, { stand: 1, crouch: 7 });
  check(!Object.keys(jump(0.5)).length && jump(1.5).crouch === 7 && !Object.keys(jump(2.5)).length, 'leap: not at rest at its ends, or not in its shape between them');
  check(arc(0.5, 1, 2, 80) === 0 && arc(1.5, 1, 2, 80) === 80 && arc(2.5, 1, 2, 80) === 0, 'arc: not on the ground before and after');
  const felt = moods(1.08, [[0, 'happy'], [1, 'dizzy']], -1), shares = Object.fromEntries(felt.feel);
  check(Math.abs(shares.happy + shares.dizzy - 1) < 1e-9 && shares.dizzy > 0.4 && felt.mark.side === -1 && !moods(-1, [[0, 'happy']]).mark.k, 'moods: one feeling does not cross the next');
  const { steady } = PF.motion, line = steady((t) => [3 * t, 4])(2), step = steady((t) => (t < 0 ? 0 : 1), 0.4);
  check(Math.abs(line[0] - 6) < 1e-9 && Math.abs(line[1] - 4) < 1e-9 && step(-0.5) === 0 && Math.abs(step(0) - 0.5) < 0.1 && step(0.5) === 1, 'steady: an even way is not kept, or a jump is not spread over the time it is given');
  check(blinks(1) === 0 && blinks(1.075, 0.2, 1) === 1 && blinks(1.5, 0.2, 1) === 0, 'blinks: the eyes do not shut and open');
  check(hang(0.2, { squirm: 1, beat: 4 }).legs.L[2] !== hang(0.2, { squirm: 1 }).legs.L[2], 'hang: the feet have one beat only');
}

// A tail gives way to the ground, and a place in the picture and in the friend's own space are one another's inverse.
{
  const spec = { palette: { fur: '#8b97a8', iris: '#c98a1f', blush: '#f0b9b3' } }, low = (tail) => Math.max(...PF.figure(spec, { stand: 1, tail }).parts.tail.tube.spine.map(([, y]) => y));
  check(low({ roll: 80 }) > PF.GROUND.stand + 10 && low({ roll: 80, floor: 0 }) <= PF.GROUND.stand, 'a tail goes through the floor');
  const { frame, solids, box: [l, t, r, b] } = PF.figure(spec, { yaw: 30, lean: { roll: 12 }, crouch: 9 });
  check(frame.of(frame.at([10, 20, 30])).every((v, i) => Math.abs(v - [10, 20, 30][i]) < 1e-9), 'frame: `of` does not undo `at`');
  check(solids.length > 100 && solids.every(([x, y, w]) => x - w > l - 9 && x + w < r + 9 && y - w > t - 9 && y + w < b + 9), 'the solids of a friend are not within its box');
}

// A wave runs along a tail only where it is asked for, and never into the ground; a plate that is `deep` has an edge from
// the side and is its outline from the front.
{
  const palette = { fur: '#8b97a8', iris: '#c98a1f', blush: '#f0b9b3' }, { whip } = PF.motion, shapes = (spec, pose) => PF.figure(spec, pose).items.map(({ d }) => d).join();
  const tip = (tail) => PF.figure({ palette }, { tail }).parts.tail.tube.spine, drop = (spine) => Math.max(...spine.map(([, y]) => y));
  check(shapes({ palette }, {}) === shapes({ palette }, { tail: { ...whip(-1), phase: 0.3 } }), 'whip: a tail with no wave is not at rest');
  const [up, down] = [0.05, 0.55].map((phase) => tip({ wave: 16, phase }).pop());
  check(Math.hypot(up[0] - down[0], up[1] - down[1]) > 20 && whip(3).wave < 0.1, 'whip: the end of a tail does not wave, or never stops');
  for (let phase = 0; phase < 1; phase += 0.1) check(drop(tip({ wave: 16, phase, floor: 0 })) <= Math.max(PF.GROUND.sit, drop(tip({}))), `whip: a tail goes through the floor at ${phase}`);
  const wing = (deep) => ({ palette: { ...palette, web: '#145f7f' }, extras: [{ on: 'body', at: [40, 60, -30], shape: 'oval', size: [60, 40], fill: 'web', deep }] });
  const wide = (deep, yaw) => { const [l, , r] = box(PF.figure(wing(deep), { yaw }).items.filter(({ fill }) => fill === '#145f7f' || fill === PF.shadeOf('#145f7f'))); return r - l; };
  check(shapes(wing(0), {}) === shapes(wing(8), {}) && wide(0, 90) < 0.5 && wide(8, 90) > 7, 'a deep plate has no edge from the side, or shows it from the front');
}

// A scene, on as much of a document as it needs: the camera, who covers whom, what a friend is held by, and lines on the sheet.
{
  const node = () => {
    const own = {}, n = {
      children: [], get childElementCount() { return n.children.length; }, get firstElementChild() { return n.children[0]; }, get lastElementChild() { return n.children[n.children.length - 1]; },
      set innerHTML(text) { n.children = (text.match(/<[a-z]+/gi) || []).map(node); }, appendChild: (c) => { c.parentNode = n; n.children.push(c); return c; },
      insertBefore: (c, at) => { n.children.splice(n.children.indexOf(c), 1); n.children.splice(n.children.indexOf(at), 0, c); }, remove: () => n.parentNode.children.splice(n.parentNode.children.indexOf(n), 1),
      getAttribute: (k) => own[k] ?? null, setAttribute: (k, v) => { own[k] = String(v); }, removeAttribute: (k) => { delete own[k]; },
    };
    return n;
  };
  globalThis.document = { createElementNS: node };
  const scene = Object.assign(Object.create(PF.Scene.prototype), { width: 1000, height: 600, rule: 500, unit: 0.8, focus: 1200, actors: {}, camera: {}, set: node(), ground: node(), id: 'test' });
  const friend = { palette: { fur: '#8b97a8', iris: '#c98a1f', blush: '#f0b9b3' } }, placed = (name) => scene.actors[name].getAttribute('transform').match(/-?[\d.]+/g).map(Number);
  const near = (p, q) => p.every((v, i) => Math.abs(v - q[i]) < 0.02);
  check(near(Object.values(scene.at({ x: 100, up: 50 })), [580, 460, 0.8]), 'scene: a point is not where it was without a camera');
  scene.camera = { x: 100, up: 50, zoom: 2 };
  check(near(Object.values(scene.at({ x: 100, up: 50 })), [500, 500, 1.6]) && near(Object.values(scene.at({ x: 110, up: 50 })), [516, 500, 1.6]), 'scene: the camera does not look at its point');
  scene.camera = {};
  const { at, ground, frame } = PF.figure(friend), hold = frame.at([10, 20, 30]), line = [{ line: '#33313a', width: 3, d: 'M0 0L10 10' }];
  scene.draw({ a: { friend, x: 0 }, b: { friend, x: 0, pin: 'crown', over: -5 }, c: { friend, x: 0, pin: [10, 20, 30], z: -900 }, line: { items: line, z: -950 } });
  check(['line', 'c', 'b', 'a'].every((name, i) => scene.set.children[i] === scene.actors[name]), 'scene: the wrong friend is in front');
  check(near(placed('a'), [500, 500 - ground * 0.8, 0.8, 0.8]) && near([500 - at.crown[0] * 0.8, 500 - at.crown[1] * 0.8], placed('b')), 'scene: a friend does not stand on its feet, or hang from its crown');
  const [x, y, k] = placed('c'), there = scene.at({ x: 0, z: -900 });
  check(near([x + hold[0] * k, y + hold[1] * k], [there.x, there.y]), 'scene: a friend is not held by a point of its own');
  check(scene.actors.line.lastElementChild.children[0].getAttribute('d') === line[0].d && scene.actors.line.getAttribute('transform') === null, 'scene: a line is not drawn where it says');
  const { figure } = scene.actors.a;
  scene.draw({ a: { friend, x: 40, pose: {} } });
  check(scene.actors.a.figure === figure && scene.set.children.length === 1, 'scene: a friend that only moves is drawn again, or one that left is still there');
  scene.draw({ a: { friend, x: 40, pose: { squash: 0.1 } } });
  check(near(placed('a'), [532, 500 - ground * 0.72, 0.84, 0.72]), 'scene: a friend that is squashed leaves the ground');
  // Its contact is under it, shorter as it leaves the ground and gone before it is a hand's breadth up; the ground may be higher, or have none.
  scene.actors = {}; scene.set = node();
  const strokes = (actor) => { scene.draw({ a: { friend, x: 40, ...actor } }); return [...(scene.ground.getAttribute('d') || '').matchAll(/M([-\d.]+) ([-\d.]+)l([-\d.]+) ([-\d.]+)/g)].map((m) => m.slice(1).map(Number)); };
  const pressed = (list) => list.reduce((sum, [, , dx, dy]) => sum + Math.hypot(dx, dy), 0), down = strokes({ pose: { stand: 1 } }), [l, , r] = PF.figure(friend, { stand: 1, tail: { roll: 0 } }).box;
  check(down.length > 5 && down.every(([sx, sy]) => sx > 532 + l * 0.8 && sx < 532 + r * 0.8 && Math.abs(sy - 500) < 2), 'scene: the contact of a friend is not under it, on the ground');
  const lifted = [0, 6, 12, 18, 24].map((up) => pressed(strokes({ up, pose: { stand: 1 } })));
  check(lifted.every((v, i) => !i || v < lifted[i - 1] || v === 0) && lifted[4] === 0, `scene: a contact does not fade as a friend leaves the ground (${lifted.map(Math.round)})`);
  check(pressed(strokes({ up: 60, floor: 60, pose: { stand: 1 } })) > lifted[0] * 0.8 && !strokes({ floor: null }).length, 'scene: a contact is not on the floor it is given');

  // A camera that goes round has one rotation for the ground, the friends and the props. So whatever stands on a spot of the ground is drawn on it from every side, seated or on its feet.
  const VIEWS = [0, 40, 90, 135, 180, 230, 305].flatMap((yaw) => [-18, 0, 20, 48].map((pitch) => ({ x: 10, up: 60, z: 40, yaw, pitch, zoom: 1.2 })));
  const onSheet = (name, [px, py]) => { const [left, top, wide, tall] = placed(name); return [left + px * wide, top + py * tall]; };
  scene.actors = {}; scene.set = node();
  for (const id of present) {
    let [off, worst] = [0, ''];
    for (const pose of [{}, { stand: 1, yaw: 25 }]) for (const camera of VIEWS) {
      const { soles, ground } = PF.specs[id].kind === 'block' ? { soles: {}, ground: PF.figure(id).ground } : PF.stance(id, pose), place = { x: -30, z: 24 };
      scene.camera = camera; scene.draw({ [id]: { ...place, pose } });
      const spots = [[[0, ground, 0], PF.space.turn(scene.view, [0, ground, 0])], ...Object.entries(soles).map(([name, { frame, c, r }]) => { const { ball } = scene.actors[id].figure.parts[`foot${name}`], sole = [c[0], c[1] + r[1], c[2]]; return [frame.at(sole), ball.frame.at(sole)]; })];
      for (const [[x, y, z], drawn] of spots) {
        const there = scene.at({ x: place.x + x, up: ground - y, z: place.z + z }), [sx, sy] = onSheet(id, drawn), far = Math.hypot(sx - there.x, sy - there.y) / there.k;
        if (far > off) [off, worst] = [far, `yaw ${camera.yaw}, pitch ${camera.pitch}`];
      }
    }
    check(off < 0.02, `${id}: stands ${off.toFixed(3)} units off its spot of the ground at ${worst}`);
  }
  // Its contact goes round with it: every stroke starts on the ground beside its feet.
  scene.actors = {}; scene.set = node();
  for (const camera of VIEWS.filter(({ pitch }) => pitch)) {
    scene.camera = camera;
    const from = strokes({ z: 30, tail: null, pose: { stand: 1 } }), { x, y, k } = scene.at({ x: 40, z: 30 }), [[a, , b], [c, , d]] = scene.view, by = a * d - b * c;
    const spots = from.map(([sx, sy]) => [(sx - x) / k, (sy - y) / k]).map(([u, v]) => [(u * d - v * b) / by, (v * a - u * c) / by]), wide = Math.max(...spots.map(([across]) => Math.abs(across))), deep = Math.max(...spots.map(([, near]) => Math.abs(near)));
    check(from.length > 5 && wide < 50 && deep < 50, `scene: ${from.length} strokes of a contact, up to ${wide.toFixed(0)} units across and ${deep.toFixed(0)} deep from whoever stands there, at yaw ${camera.yaw}, pitch ${camera.pitch}`);
  }

  // A camera with a quaternion has no pole to lock at. It is the one with two angles wherever that has any, and dragged right over the top, on underneath and round, along the
  // page, down it and across, every degree of the hand is one of the set, whoever stands there stays on their spot, and nothing jumps or is lost from one step to the next.
  const { quat } = PF.space, round = (a, b) => Math.hypot(...quat.log(quat.mul(b, quat.back(a)))), least = 1e-6;
  for (const [yaw, pitch] of [[0, 0], [40, 20], [135, -18], [200, 89.9], [20, -90]]) {
    const [plain, turned] = [{ yaw, pitch }, { q: quat.from({ yaw: -yaw, pitch: -pitch }) }].map((camera) => { scene.camera = camera; return scene.view.flat(); });
    check(plain.every((v, i) => Math.abs(v - turned[i]) < least), `scene: a camera at yaw ${yaw}, pitch ${pitch} is another with a quaternion`);
  }
  const STEP = 3, ROOM = { x: [-150, 150], z: [-120, 120] }, standing = present.filter((id) => PF.specs[id].kind !== 'block');
  for (const id of standing.slice(0, 1)) for (const from of [0, 90, -90, 180]) for (const [name, dx, dy] of [['across', 1, 0], ['down', 0, 1], ['aslant', 0.6, -0.8]]) {
    let q = quat.from({ pitch: -from }), was = null, sees = 0;
    Object.assign(scene, { actors: {}, set: node(), paper: ROOM, floor: node() });
    for (let deg = 0; deg <= 360; deg += STEP) {
      scene.camera = { q, up: 90 }; scene.draw({ [id]: { x: 20, z: 10, pose: { stand: 1 } }, desk: { on: [id], z: 104 } });
      const { figure, attributes } = scene.actors[id], where = scene.at({ x: 20, z: 10 }), spot = onSheet(id, PF.space.turn(scene.view, [0, figure.ground, 0])), up = -scene.view[2][1], now = [...spot, ...['head', 'handL', 'handR', 'footL', 'footR'].flatMap((part) => onSheet(id, figure.at[part]))];
      const drawn = `${scene.laid}${scene.ground.getAttribute('d')}${scene.actors[id].getAttribute('transform')}`;
      check(!/NaN|Infinity|undefined/.test(drawn) && now.every(Number.isFinite), `scene: something is not drawn ${deg} degrees ${name} from a pitch of ${from}`);
      check(Math.hypot(spot[0] - where.x, spot[1] - where.y) < 0.02, `scene: ${id} leaves its spot ${deg} degrees ${name} from a pitch of ${from}`);
      check(Math.abs(up) < 1e-6 || scene.laid.includes('stroke-dasharray') === up < 0, `scene: the paper shows its wrong side ${deg} degrees ${name} from a pitch of ${from}`);
      if (was) check(now.every((v, i) => Math.abs(v - was[i]) < 200 * 0.8 * (STEP * Math.PI / 180) * 1.2), `scene: ${id} jumps ${Math.max(...now.map((v, i) => Math.abs(v - was[i]))).toFixed(1)} pixels ${deg} degrees ${name} from a pitch of ${from}`);
      const next = quat.dragged(q, dx, dy, STEP), back = quat.dragged(next, -dx, -dy, STEP);
      check(Math.abs(round(q, next) - STEP) < least && round(q, back) < least, `quat: a drag ${name} at ${deg} degrees from a pitch of ${from} turns it ${round(q, next)} degrees, not ${STEP}`);
      was = now; q = next; sees += up > 0;
    }
    check(name === 'across' || (sees > 40 && sees < 80), `scene: ${name} from a pitch of ${from}, the set does not go right round`);
  }
  scene.paper = null;

  // And so does the sheet of paper, corner by corner.
  Object.assign(scene, { paper: { x: [-100, 120], z: [-60, 90], every: 30 }, floor: node(), camera: VIEWS[5] });
  scene.draw({});
  const edge = numbers(scene.laid.match(/d="([^"]*)Z"/)[1]), corners = [[-100, -60], [120, -60], [120, 90], [-100, 90]].flatMap(([x, z]) => { const p = scene.at({ x, z }); return [p.x, p.y]; });
  check(edge.length === 8 && edge.every((v, i) => Math.abs(v - corners[i]) < 0.06), 'scene: the sheet of paper does not lie on the ground');
  scene.paper = null;

  // All the way round a friend, from above and from below, whatever is nearer is over the rest. At a desk, where paws lie on things and legs are under them, next to
  // nothing is covered by what is behind it; and a thing that stands clear of a friend changes places with each part of it where the two are as near as each other.
  for (const id of ['phy', 'howdi', 'yuda', 'yuanyuan', 'terry'].filter((id) => present.includes(id))) {
    /** Goes round, and says how much of what the friend shares with the things is the wrong way round, and by how many units in the worst pair of any size. */
    const round = (step, pitches, pose, things) => {
      let [all, wrong, most, worst] = [0, 0, 0, 'nothing'];
      const names = Object.keys(things);
      for (const pitch of pitches) for (let yaw = 0; yaw < 360; yaw += step) {
        scene.camera = { yaw, pitch };
        scene.draw({ [id]: { pose }, ...Object.fromEntries(names.map((name) => [name, { on: [id], floor: null, ...things[name] }])) });
        const group = scene.actors[id], layers = PF.order.merged(group.figure, group.things).filter(({ items }) => items.length), whose = ({ body }) => (body === 'holder' ? null : names[parseInt(body, 10)]);
        layers.forEach((low, i) => layers.slice(i + 1).forEach((over) => {
          const found = whose(low) !== whose(over) && PF.order.ahead(low, over);
          if (!found) return;
          all += found.area;
          if (found.by > 3) wrong += found.area;
          if (found.area > 60 && found.by > most) [most, worst] = [found.by, `the ${whose(over) || over.name} over the ${whose(low) || low.name} at yaw ${yaw}, pitch ${pitch}`];
        }));
      }
      return { share: (100 * wrong) / all, most, worst };
    };
    const desk = round(15, [-18, 0, 20, 45], { arms: { L: { to: [46, 70, 66] }, R: { to: [36, 71, 70] } } }, { desk: { z: 104 }, books: { x: -94, up: 50, z: 104 }, lamp: { x: 112, up: 50, z: 92 }, cup: { x: 50, up: 50, z: 98, pose: { yaw: -50 } } });
    check(desk.share < 0.3, `${id}: at a desk, ${desk.share.toFixed(2)}% of what it and the things share is covered by the one behind, such as ${desk.worst}`);
    const beside = round(5, [-16, 12, 40], { stand: 1 }, { books: { x: 100, up: 30 } });
    check(beside.most < 8, `${id}: what stands beside it changes places with it ${beside.most.toFixed(1)} units late: ${beside.worst}`);
    if (process.env.SAY) console.log(id, desk, beside);
  }

  // The ruled sea (index.html#sea): everybody in the cast has a boat, in colors of their own palette, and a line in a hand that nobody else has.
  if (present.includes('phy')) {
    for (const file of ['sea.js', 'fleet.js']) require(path.join(ROOT, 'pieces/ruled_sea', file));
    const { FLEET, HANDS } = globalThis.RuledSea, fleet = Object.entries(FLEET);
    check(Object.keys(FLEET).sort().join() === [...PF.cast.order].sort().join(), 'ruled sea: the fleet is not the cast');
    check(new Set(fleet.map(([, { hand }]) => hand)).size === fleet.length && fleet.every(([, { hand }]) => HANDS.includes(hand)), 'ruled sea: two friends have one hand, or a hand is unknown');
    for (const id of present) check([FLEET[id]?.ink, FLEET[id]?.sheet].every((name) => PF.specOf(id).palette[name]), `ruled sea: a color of ${id}'s boat is not in the palette`);
  }

  // `pieces/goes_up.js`, a film with five friends in it, by the measures of a body and of one camera, run with as much of a page as it needs.
  // Whoever has no foot on the ground is on a flight or a hold; there the mass falls freely and the friend turns at one speed; a foot that is down stays where it is, no arm is drawn out,
  // whoever stands is drawn on their spot of the paper, and strangers keep a strip of it between them.
  if (present.includes('phy')) { // Once, however the friends are shared out among runs of this file.
    for (const id of ['yuda', 'yuanyuan', 'howdi', 'terry']) if (!PF.specs[id]) require(path.join(LIB, 'characters', id, `${id}.js`));
    const { Scene, motion: { G }, space: { quat, mix } } = PF, any = () => ({ ...node(), style: {}, classList: { add() {} }, getBoundingClientRect: () => ({ width: 1280, height: 720 }), addEventListener() {} });
    PF.Scene = function (host, options) { return Object.assign(Object.create(Scene.prototype), { focus: 1200, actors: {}, camera: {}, set: node(), ground: node(), floor: node(), id: 'film', sheet() {} }, options); };
    Object.assign(globalThis.document, { getElementById: any, createElement: any, body: any(), fonts: { ready: new Promise(() => {}) } });
    require(path.join(LIB, 'src/physics.js')); require(path.join(LIB, 'props.js'));
    let make;
    globalThis.Pieces = { define(name, about, how) { make = how; }, handle: () => '' };
    require(path.join(ROOT, 'pieces/goes_up.js'));
    const { cast, taken, scene, seek, duration } = make({ host: any() }), say = (...words) => { if (process.env.SAY) console.log(...words); };
    PF.Scene = Scene;

    for (const [id, one] of Object.entries(cast)) {
      const ways = one.moves.keys?.map(([, way]) => way) ?? [one.moves], at = stoodOn(id, (t) => taken(one, t)), middle = ({ x, up, z, ground, mass }) => [x + mass[0], up + ground - mass[1], z + mass[2]];
      const falls = ways.filter(({ lands }) => lands).map(({ at, lets = at, lands }) => [lets, lands]), hangs = ways.filter(({ lifts }) => lifts).map(({ lifts, lets }) => [lifts, lets]);
      for (const [from, to] of falls) {
        const N = 24, long = to - from, seen = Array.from({ length: N + 1 }, (_, i) => at(from + 1e-6 + ((long - 2e-6) * i) / N)), path = seen.map(middle), [a, b] = [path[0], path[N]];
        const off = Math.max(...path.map((p, i) => Math.hypot(...p.map((v, k) => v - mix(a[k], b[k], i / N) - (k === 1 ? (G / 2) * long * long * (i / N) * (1 - i / N) : 0)))));
        const speeds = seen.slice(1).map(({ pose }, i) => (Math.hypot(...quat.log(quat.mul(pose.q, quat.back(seen[i].pose.q)))) * N) / long), [least, most] = [Math.min(...speeds), Math.max(...speeds)];
        say(id, `in the air from ${from.toFixed(2)} to ${to.toFixed(2)} s, ${off.toFixed(4)} units off a free fall, turning at ${least.toFixed(1)} to ${most.toFixed(1)} degrees a second`);
        check(off < 0.01, `film: the middle of ${id} leaves its free fall by ${off.toFixed(2)} units after ${from.toFixed(2)} s`);
        check(most < 1 || most / least < 1.001, `film: ${id} turns at ${least.toFixed(0)} to ${most.toFixed(0)} degrees a second in the air`);
      }
      const down = (now, name) => Math.abs(spotAt(now, name, lowest(now, name))[1]) < 0.35, gone = { L: 0, R: 0 };
      let [slip, adrift, was, under] = [0, null, at(0), 0];
      for (let i = 1; i <= duration * 60; i++) {
        const t = i / 60, now = at(t), on = ['L', 'R'].filter((name) => down(now, name));
        for (const name of ['L', 'R']) { gone[name] = on.includes(name) && down(was, name) ? gone[name] + slid(was, now, name) : 0; slip = Math.max(slip, gone[name]); under = Math.min(under, spotAt(now, name, lowest(now, name))[1]); }
        if (now.pose.stand > 0.99 && !on.length && ![...falls, ...hangs].some(([from, to]) => t > from - 0.02 && t < to + 0.02)) adrift ??= t;
        was = now;
      }
      say(id, `a foot that is down slides by ${slip.toFixed(2)} units at the most`);
      check(slip < 1, `film: a foot of ${id} that is down slides by ${slip.toFixed(2)} units`);
      check(under > -1.6, `film: a foot of ${id} goes ${(-under).toFixed(1)} units through the paper`);
      check(adrift === null, `film: ${id} has no foot on the ground at ${adrift?.toFixed(2)} s, and neither leaps nor hangs`);
    }

    // As it is drawn, ten times a second.
    const names = Object.keys(cast), arm = ({ parts }, side) => lengthOf(parts[`arm${side}`].tube), ROUND = Array.from({ length: 48 }, (_, i) => [Math.cos((i * Math.PI) / 24), Math.sin((i * Math.PI) / 24)]);
    const reach = Object.fromEntries(names.map((id) => [id, 0])); let [off, near, pair, flat] = [0, 1e9, '', null];
    for (let i = 0; i <= duration * 10; i++) {
      seek(i / 10);
      if (!scene.camera.yaw && !scene.camera.pitch) flat ??= i / 10;
      const outlines = {};
      for (const id of names) {
        const { figure } = scene.actors[id], [left, top, wide, tall] = scene.actors[id].getAttribute('transform').match(/-?[\d.]+/g).map(Number), now = stoodOn(id, (t) => taken(cast[id], t))(i / 10);
        const rest = arm(PF.figure(id, { stand: now.pose.stand }), 'L');
        for (const side of ['L', 'R']) reach[id] = Math.max(reach[id], arm(figure, side) / rest);
        for (const name of ['L', 'R']) {
          const by = lowest(now, name), [x, up, z] = spotAt(now, name, by), { ball } = figure.parts[`foot${name}`], [px, py] = ball.frame.at(now.soles[name].c.map((v, k) => v + by[k])), there = scene.at({ x, up, z });
          if (Math.abs(up) < 0.35) off = Math.max(off, Math.hypot(left + px * wide - there.x, top + py * tall - there.y) / there.k);
        }
        outlines[id] = figure.items.filter(({ clip }) => !clip).flatMap(({ d }) => pointsOf(d)).map(([, x, y]) => [(left + x * wide) / wide, (top + y * tall) / wide]);
      }
      names.forEach((a, n) => names.slice(n + 1).filter((b) => !PF.cast.know(a, b)).forEach((b) => {
        // The widest strip of paper that lies straight between them.
        const [p, q] = [outlines[a], outlines[b]], gap = Math.max(...ROUND.map(([u, v]) => {
          let [far, first] = [-1e9, 1e9];
          for (const [x, y] of p) far = Math.max(far, x * u + y * v);
          for (const [x, y] of q) first = Math.min(first, x * u + y * v);
          return first - far;
        }));
        if (gap < near) [near, pair] = [gap, `${a} and ${b} at ${i / 10} s`];
      }));
    }
    say('all', `${off.toFixed(4)} units off the paper; arms of ${names.map((id) => `${id} ${reach[id].toFixed(2)}`).join(', ')} times their length; ${near.toFixed(1)} units between ${pair}`);
    check(flat === null, `film: the camera sees the floor from the side at ${flat} s, and so not as it sees the friends`);
    check(off < 0.05, `film: a foot is drawn ${off.toFixed(2)} units off the spot of the paper that it is on`);
    for (const id of names) check(reach[id] < 1.55, `film: an arm of ${id} stretches to ${reach[id].toFixed(2)} times its length`);
    check(near >= 40, `film: ${near.toFixed(0)} units between strangers, ${pair}`);
  }
  delete globalThis.document;
}

// A foot on the ground stays where it was put: what the gait takes a planted foot back is what the friend goes forward.
{
  const { gait } = PF.motion;
  for (const down of [0.36, 0.55]) for (let gone = 0; gone < 100; gone += 1) {
    const [a, b] = [gait(gone, { stride: 100, down }).legs, gait(gone + 1, { stride: 100, down }).legs];
    for (const side of ['L', 'R']) if (a[side][1] === 0 && b[side][1] === 0) check(Math.abs(b[side][2] - a[side][2] + 1) < 1e-6, `gait: a planted foot slides at ${gone}`);
  }
}

// A friend up close is turned by hand as a ball is, and has no pole to lock at: all the way round, along the page, down it and across, from upright, from above, from below and from
// upside down, every step of the hand turns it as far, and it is whole.
for (const id of present) {
  const { quat } = PF.space, STEP = 15;
  for (const from of [0, 90, -90, 180]) for (const [name, dx, dy] of [['across', 1, 0], ['down', 0, 1], ['aslant', 0.6, -0.8]]) {
    let q = quat.from({ pitch: from }), broken = null, uneven = null;
    for (let deg = 0; deg < 360; deg += STEP) {
      const { items } = PF.figure(id, { q }), next = quat.dragged(q, dx, dy, STEP), by = Math.hypot(...quat.log(quat.mul(next, quat.back(q))));
      if (items.length < 5 || items.some(({ d }) => /NaN|undefined|Infinity/.test(d))) broken ??= deg;
      if (Math.abs(by - STEP) > 1e-6) uneven ??= deg;
      q = next;
    }
    check(broken === null, `${id}: is not whole ${broken} degrees ${name} from a pitch of ${from}`);
    check(uneven === null, `${id}: a drag ${name} turns it unevenly at ${uneven} degrees from a pitch of ${from}`);
  }
}

// The sheet (index.html): whatever anybody does at their place on it, by day or with a lantern, whoever sits beside them keeps a strip of paper clear of it, and nobody reaches the
// names of the row above, which take the first two rules of a row and leave the foot of the second empty. A place is 5.8 rules wide and a row 7 high on a phone and 8 elsewhere, and a rule is 64 units, whatever the size of the window.
{
  const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), rule = Number(page.match(/--unit: calc\(var\(--L\) \/ (\d+)\)/)[1]), wide = Number(page.match(/repeat\(var\(--across\), calc\(var\(--L\) \* ([\d.]+)\)\)/)[1]) * rule;
  check(wide === 5.8 * 64, `index.html: a place is ${wide} units wide`);
  const reached = {};
  /** How far a friend ever reaches to the left, up and to the right of the spot they sit on. */
  const reach = (id) => (reached[id] ||= (() => {
    const block = PF.specs[id].kind === 'block', lantern = { L: PF.lantern.arm }, all = [];
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) all.push(...[{}, block ? { laptop: 1 } : { arms: lantern }].map((more) => ({ look: [x, y], ...(block ? {} : { head: { yaw: x * 16, pitch: y * -7 } }), ...more })));
    for (let u = -4; u <= 4; u += 0.25) all.push(PF.lift(u, id));
    return all.reduce(([l, t, r], { hop = 0, squash = 0, ...pose }) => {
      const figure = PF.figure(id, pose), held = pose.arms === lantern && PF.holding({ friend: id, pose }, figure, PF.lantern, 'lantern'); let [a, b, c] = box(figure.items);
      check(figure.items.every(({ d }) => !/NaN|undefined|Infinity/.test(d)), `${id}: a broken path on the sheet`);
      if (held) { const [l, , r] = box(held.figure.items); a = Math.min(a, held.at[0] + l * held.scale[0]); c = Math.max(c, held.at[0] + r * held.scale[0]); }
      return [Math.min(l, a * (1 + squash * 0.5)), Math.min(t, (b - figure.ground) - hop), Math.max(r, c * (1 + squash * 0.5))];
    }, [0, 0, 0]);
  })());
  for (const id of present) {
    const next = PF.cast.order[PF.cast.order.indexOf(id) + 1], [, top, right] = reach(id);
    if (process.env.SAY) console.log(id, reach(id).map(Math.round).join(' '));
    check(-top < 5.2 * rule, `${id}: reaches the names of the row above, ${Math.round(-top)} units up`);
    if (!next) continue;
    if (!PF.specs[next]) require(path.join(LIB, 'characters', next, `${next}.js`));
    const gap = wide - right + reach(next)[0];
    if (process.env.SAY) console.log(`  ${Math.round(gap)} units to ${next}`);
    check(gap >= 40, `${id} and ${next}: ${Math.round(gap)} units apart on the sheet`);
  }
}

// On all fours: a foot that is down is where it was put and on the ground, both ways, and nobody but for its claws goes through it. A run begins and ends as its friend sits. When one goes
// to a neighbour on the sheet, the two run one after the other and keep a strip of paper between them, in a window of any width and with a lantern, and each stays within its drawing.
{
  const { bound, run, follow } = PF.motion, { run: VIEW } = PF.VIEW, STRIDE = 290, CLAWS = 9, near = (a, b, by) => Math.abs(a - b) <= by;
  const low = ({ parts, ground }, name) => { const { frame, c, r } = parts[name].ball; return frame.at(c)[1] + Math.hypot(...r.map((v, i) => v * frame.m[1][i])) - ground; };
  for (const id of present) {
    if (PF.specs[id].kind === 'block') continue;
    let [slip, off, sunk, broken] = [0, 0, 0, false];
    for (const way of [1, -1]) {
      const spots = {};
      for (let i = 0; i < 40; i++) {
        const gone = i / 40, figure = PF.figure(id, bound(gone, { yaw: 66 * way, stride: STRIDE })), lowest = Math.max(...figure.layers.map(({ box }) => box[3])) - figure.ground;
        sunk = Math.max(sunk, lowest); broken ||= figure.items.some(({ d }) => /NaN|undefined|Infinity/.test(d));
        for (const [name, from] of [['foot', 0.04], ['hand', 0.62]]) for (const side of ['L', 'R']) {
          if (gone < from || gone > from + 0.13) continue; // Both of a pair are down.
          const x = figure.parts[name + side].ball.frame.at(figure.parts[name + side].ball.c)[0] + way * STRIDE * gone, first = (spots[name + side] ??= x);
          slip = Math.max(slip, Math.abs(x - first)); off = Math.max(off, Math.abs(low(figure, name + side)));
        }
      }
    }
    if (process.env.SAY) console.log(`${id} on all fours: a foot slides ${slip.toFixed(2)}, is ${off.toFixed(2)} off the ground, and ${sunk.toFixed(1)} goes through it`);
    check(slip < 0.5 && off < 1.5, `${id}: on all fours a foot that is down slides ${slip.toFixed(1)} units and is ${off.toFixed(1)} off the ground`);
    check(sunk < CLAWS, `${id}: on all fours ${sunk.toFixed(0)} units of it go through the ground`);
    check(!broken, `${id}: a broken path on all fours`);
  }
  const reach = (id, { x, up, pose, holds }) => {
    const figure = PF.figure(id, pose); let [l, t, r, b] = box(figure.items);
    if (holds) { const held = PF.holding({ friend: id, pose }, figure, holds, 'lantern'), [m, , n] = box(held.figure.items); l = Math.min(l, held.at[0] + m * held.scale[0]); r = Math.max(r, held.at[0] + n * held.scale[0]); }
    return { x, l, r, inside: l > VIEW[0] && r < VIEW[0] + VIEW[2] && t > VIEW[1] && b < VIEW[1] + VIEW[3], shown: up > -5 };
  };
  const { order } = PF.cast;
  for (const id of present) {
    const i = order.indexOf(id);
    for (const [other, way] of [[order[(i + 1) % order.length], -1], [order[(i + order.length - 1) % order.length], 1]]) {
      if (!PF.specs[other]) require(path.join(LIB, 'characters', other, `${other}.js`));
      let [least, when, inside] = [1e9, 0, true];
      for (const [out, back, holds] of [[215, 215, null], [310, 530, PF.lantern]]) {
        const { off, on, gone } = follow(id, other, { way, out, back, holds });
        for (let t = 0; t < on.lands + 0.1; t += 1 / 14) {
          const b = reach(other, on(t)), a = t < gone && reach(id, off(t)); inside &&= b.inside && b.shown && (!a || (a.inside && a.shown));
          if (!a) continue;
          const gap = way > 0 ? a.x + a.l - (b.x + b.r) : b.x + b.l - (a.x + a.r);
          if (gap < least) [least, when] = [gap, t];
        }
        const a = reach(id, off(gone)), b = reach(other, on(0));
        check(way * a.x + (way > 0 ? a.l : -a.r) > out && -way * b.x - (way > 0 ? b.r : -b.l) > back, `${id} and ${other}: one of them is in sight as the run begins or ends`);
      }
      if (process.env.SAY) console.log(`  ${Math.round(least)} units from ${id} to ${other}, who runs after`);
      check(least >= 40, `${id} and ${other}: ${Math.round(least)} units apart as they run, at ${when.toFixed(2)} s`);
      check(inside, `${id} and ${other}: a run goes beyond its drawing`);
    }
    let [far, at, was, rose] = [0, 0, null, 0]; // From one frame to the next nothing jumps: no limb, and no rise.
    const house = PF.specs[id].kind !== 'block', middle = ({ spine }) => { const x = (spine.length - 1) / 2; return PF.space.mix3(spine[Math.floor(x)], spine[Math.ceil(x)], 0.5); };
    for (const to of [700, -700]) for (let t = 0.7, go = run(id, { at: 1, from: 0, to }); t < go.lands + 0.3; t += 1 / 60) {
      rose = Math.max(rose, Math.abs(go(t + 0.001).up - go(t).up));
      const now = house && Object.fromEntries(Object.entries(PF.figure(id, go(t).pose).parts).filter(([name]) => /^(arm|leg)[LR]$/.test(name)).map(([name, { tube }]) => [name, middle(tube)]));
      if (now && was) for (const name in now) { const by = Math.hypot(now[name][0] - was[name][0], now[name][1] - was[name][1]); if (by > far) [far, at] = [by, t - 1]; }
      was = t + 1 / 60 < go.lands + 0.3 ? now : null;
    }
    if (process.env.SAY) console.log(`${id}: in a frame of a run a limb goes ${far.toFixed(0)} units at the most, at ${at.toFixed(2)} s, and in a thousandth of a second it rises ${rose.toFixed(2)}`);
    check(far < 26 && rose < 1, `${id}: a limb jumps ${far.toFixed(0)} units ${at.toFixed(2)} s into a run, or its friend ${rose.toFixed(1)} up or down`);
    const whole = run(id, { at: 1, from: 0, to: 700 }), moves = (t) => { let most = 0; JSON.stringify(whole(t).pose, (name, v) => { if (typeof v === 'number' && name !== 'phase') most = Math.max(most, Math.abs(v)); return v; }); return most; };
    check(moves(0) === 0 && near(whole(0).x, 0, 1e-9) && near(whole(whole.lands).x, 700, 1e-9) && moves(whole.lands + 3) < 0.05, `${id}: a run does not begin and end where and as its friend sits`);
  }
}

// Everybody at once (index.html#run): what is drawn of a bound is every bound, and lies within its picture; and in a window of any shape all of them are in sight, each with a strip of
// paper about them, however they drift and wherever in a bound two of them are, by day or with a lantern.
{
  const { drawings, formation, run, PACE } = PF.motion, { order } = PF.cast, [L, T, W, H] = PF.VIEW.bound, clouds = {};
  const same = (a, b) => (a && typeof a === 'object' ? Object.keys(a).every((key) => same(a[key], b[key])) : typeof a === 'number' ? Math.abs(a - b) < 1e-6 : a === b);
  /** Every spot of the paper that a friend covers at some time in a bound, one for every six units, from the ground under its middle. */
  const cloud = (id) => (clouds[id] ||= (() => {
    if (!PF.specs[id]) require(path.join(LIB, 'characters', id, `${id}.js`));
    const spots = new Map(), put = (x, y) => spots.set(`${Math.round(x / 6)} ${Math.round(y / 6)}`, [x, y]);
    for (const { pose, up, holds } of drawings(id, { holds: PF.specs[id].kind === 'block' ? null : PF.lantern }).bound) {
      const figure = PF.figure(id, pose), lift = figure.ground + up;
      for (const { d, clip } of figure.items) if (!clip) for (const [, x, y] of pointsOf(d)) put(x, y - lift);
      if (holds) { const { at, scale, figure: { items } } = PF.holding({ friend: id, pose }, figure, holds, 'lantern'), [l, t, r, b] = box(items); for (const x of [l, r]) for (const y of [t, b]) put(at[0] + x * scale[0], at[1] + y * scale[1] - lift); }
    }
    return [...spots.values()];
  })());
  const windows = [[320, 568, 3], [375, 667, 3], [390, 844, 3], [768, 1024, 5], [844, 390, 7], [1440, 900, 7]].map(([wide, deep, across]) => ({ wide, deep, across, form: formation({ across, count: order.length, wide, deep, head: 46, rule: 25 }) }));
  for (const id of present) {
    const shots = drawings(id), i = order.indexOf(id), again = run(id, { to: (9 - PACE.OFF) * PACE.STRIDE }), own = cloud(id), ground = PF.specs[id].ground ?? PF.GROUND.sit;
    check(shots.bound.every(({ pose, up }, n) => { const next = again(shots.long + (2 + n / PACE.STEPS) * PACE.BEAT); return same(pose, next.pose) && Math.abs(up - next.up) < 1e-6; }), `${id}: one bound is not as the next`);
    check(own.every(([x, y]) => x > L && x < L + W && y + ground < T + H) && shots.bound.every(({ pose }) => box(PF.figure(id, pose).items)[1] > T), `${id}: a bound goes beyond its picture`);
    for (const { wide, deep, across, form: { unit, places } } of windows) {
      const [x, y] = places[i], drift = PACE.DRIFT, where = `${wide} x ${deep}`; let [least, whom] = [1e9, ''];
      check(own.every(([a, b]) => x + (a - drift) * unit > 0 && x + (a + drift) * unit < wide && y + b * unit > 40 && y + b * unit < deep), `${id}: is not all in sight as everybody runs, in ${where}`);
      for (let j = i + 1; j < Math.min(order.length, i + across + 2); j++) {
        const [dx, dy] = [(places[j][0] - x) / unit, (places[j][1] - y) / unit]; if (Math.abs(dx) > 420) continue;
        const [a, b] = dy ? [own.filter(([, v]) => v > -150), cloud(order[j]).filter(([, v]) => v < -150)] : [own.filter(([u]) => u > 60), cloud(order[j]).filter(([u]) => u < -60)];
        for (const [p, q] of a) for (const [r, s] of b) { const far = Math.hypot(Math.max(0, Math.abs(r + dx - p) - 2 * drift), s + dy - q); if (far < least) [least, whom] = [far, order[j]]; }
      }
      if (process.env.SAY && whom) console.log(`  ${Math.round(least)} units from ${id} to ${whom} as everybody runs, in ${where}`);
      check(least >= 40 + 6, `${id} and ${whom}: ${Math.round(least)} units apart as everybody runs, in ${where}`);
    }
  }
}

// What is published besides the pages themselves: old addresses lead to where their pages have gone, everybody on the sheet has a page and a picture for a link to them, and a sticker is of phy only.
if (present.includes('phy')) {
  const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8'), HOME = { goes_up: '../films.html#goes_up', relay: '../films.html#relay', other_end: '../films.html', ruled_sea: '../#sea', disc: '../phy.html#disc', stage: '../#phy', desk: '../#phy', stave: '../', friends_round: '../', index: '../' };
  check(fs.readdirSync(path.join(ROOT, 'pieces')).filter((file) => file.endsWith('.html')).map((file) => file.slice(0, -5)).sort().join() === Object.keys(HOME).sort().join(), 'pieces/: an old address is missing, or there is a new one');
  for (const [name, to] of Object.entries(HOME)) {
    const stub = read(`pieces/${name}.html`), [, file, hash] = to.match(/^\.\.\/([^#]*)#?(.*)$/);
    check(stub.includes(`location.replace('${to}')`) && stub.includes(`content="0; url=${to}"`) && stub.includes(`<a href="${to}">`), `pieces/${name}.html does not lead to ${to}`);
    check(!hash || hash === 'sea' || PF.cast.order.includes(hash) || read(file).includes(`id="${hash}"`), `pieces/${name}.html: ${to} is not there`);
  }
  const sent = PF.cast.order.filter((id) => PF.cast.agreed(id, 'gallery')).map((id) => PF.cast.friends[id].name.toLowerCase());
  check(fs.readdirSync(path.join(ROOT, 'fwiends')).sort().join() === sent.flatMap((name) => [`${name}.html`, `${name}.png`]).sort().join(), 'fwiends/: not a page and a picture for everybody on the sheet, and for nobody else');
  for (const name of sent) {
    const picture = fs.readFileSync(path.join(ROOT, 'fwiends', `${name}.png`));
    check(picture.readUInt32BE(16) === 1200 && picture.readUInt32BE(20) === 630 && picture.length <= 250 * 1024, `fwiends/${name}.png: not 1200 x 630, or more than 250 KB`);
  }
  // A product choice (sticker.js), not a term of any owner's. Whoever is refused is never drawn.
  require(path.join(ROOT, 'pieces/sticker.js'));
  const saved = [];
  for (const id of PF.cast.order) PF.sticker({ id, drawing: new Proxy({}, { get() { saved.push(id); throw new Error('drawn'); } }) }).catch(() => {});
  check(saved.join() === 'phy', `sticker.js: saves a sticker of ${saved.join(', ') || 'nobody'}, and not of phy only`);
  check(fs.readdirSync(path.join(ROOT, 'posters')).sort().join() === 'tall-dark.webp,tall.webp,wide-dark.webp,wide.webp', 'posters/: something other than the four pictures of everybody');
  for (const file of fs.readdirSync(path.join(ROOT, 'posters'))) check(fs.statSync(path.join(ROOT, 'posters', file)).size <= 150 * 1024, `posters/${file}: more than 150 KB`);
}

// Touch takes a yes from both owners, each to the other, and owners who know each other.
if (present.includes('phy')) {
  const { cast } = PF, { optIn, order } = cast, pairs = order.flatMap((a) => order.map((b) => [a, b]));
  const touching = (yes) => { cast.optIn = yes; const may = pairs.filter(([a, b]) => cast.mayTouch(a, b)); cast.optIn = optIn; return may; };
  check(optIn.phy === 'anybody', 'cast.js: phy has opted in to touch');
  for (const [a, b] of touching(optIn)) check(optIn[a] && optIn[b], `cast.js: ${a} and ${b} may touch, though one of their owners has not opted in`);
  for (const [says, yes, may] of [
    ['phy alone', { phy: 'anybody' }, ''], ['a friend alone', { howdi: ['phy'] }, ''], ['two strangers', { howdi: 'anybody', yuanyuan: 'anybody' }, ''],
    ['phy and a friend', { phy: 'anybody', howdi: ['phy'] }, 'howdi+phy phy+howdi'],
    ['two who know each other, each to phy only', { phy: 'anybody', yuda: ['phy'], fruit: ['phy'] }, 'phy+fruit phy+yuda fruit+phy yuda+phy'],
  ]) {
    const got = touching(yes).map((pair) => pair.join('+')).join(' ');
    check(got === may, `cast.js: with a yes from ${says}, ${got || 'nobody'} may touch, not ${may || 'nobody'}`);
  }
}

// No file of the types below, tracked or about to be, holds CJK text, STYLE.md alone excepted. That is stricter than STYLE.md §2, which allows a page in
// Traditional Chinese where phy asks for one: the first such page needs an exception here. Escapes, so that this file holds none either.
const CJK = /[\u2e80-\u303f\u3040-\u30ff\u3100-\u312f\u31a0-\u31bf\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/;
const listed = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' }).split('\n');
for (const file of listed.filter((f) => /\.(js|ts|html|css|py|md|svg|json|sty|tex|sh|txt|mplstyle)$/.test(f) && f !== 'STYLE.md')) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) continue;
  const at = fs.readFileSync(full, 'utf8').split('\n').findIndex((line) => CJK.test(line));
  check(at < 0, `${file}:${at + 1}: CJK text`);
}
for (const file of listed) check(!/\/(examples|private)\//.test(file), `${file}: private material is listed by git`);

console.log(failures.length ? `${failures.slice(0, 40).join('\n')}\n${failures.length} of ${checks} checks failed` : `${checks} checks passed for ${present.length} friends`);
process.exit(failures.length ? 1 : 0);
