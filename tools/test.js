#!/usr/bin/env node
/*
 * The checks that need no browser: the specs, the shade rule, the frame, and what must hold as a friend
 * turns. `node tools/test.js [id ...]` checks those friends; with none named, the whole cast must be there.
 */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), LIB = path.join(ROOT, 'lib/fwiends');
for (const part of ['color', 'space', 'contour', 'ball', 'fur', 'tube', 'sheet', 'face', 'figure', 'block', 'cast', 'paint', 'motion', 'scene', 'workings', 'wave']) require(path.join(LIB, 'src', part));
require(path.join(LIB, 'characters/cast.js'));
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
      const { items, ground } = PF.figure(id, pose);
      check(items.length > 5 && items.every(({ d }) => !/NaN|undefined|Infinity/.test(d)), `${label}: a broken path`);
      const [l, t, r, b] = box(items);
      check(l > -152 && r < 152 && t > -172, `${label}: leaves its frame (${[l, t, r, b].map(Math.round)})`);
      check(Math.abs(b - ground) < 9, `${label}: stands at ${Math.round(b)}, not on its ground at ${ground}`);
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
require(path.join(LIB, 'props.js'));
for (const [id, spec] of Object.entries(PF.specs)) if (spec.body === null) check(PF.figure(id).items.length === PF.figure({ ...spec, fur: false }).items.length, `${id}: a prop with fur`);

// A foot on the ground stays where it was put: what the gait takes a planted foot back is what the friend goes forward.
{
  const { gait } = PF.motion;
  for (const down of [0.36, 0.55]) for (let gone = 0; gone < 100; gone += 1) {
    const [a, b] = [gait(gone, { stride: 100, down }).legs, gait(gone + 1, { stride: 100, down }).legs];
    for (const side of ['L', 'R']) if (a[side][1] === 0 && b[side][1] === 0) check(Math.abs(b[side][2] - a[side][2] + 1) < 1e-6, `gait: a planted foot slides at ${gone}`);
  }
}

// The wave on the gallery: at every whole place, where it may stop, a friend shows its face; no leap reaches the label
// above; and whoever sit next to one another, strangers or not, keep a strip of paper between them all the way.
{
  const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), place = Number(page.match(/--unit: calc\(var\(--cell\) \/ (\d+)\)/)[1]);
  const pose = (id, u) => (PF.specs[id].kind === 'block' ? PF.blockLeap : PF.leap)(u), BAND = 6, seen = {};
  /** How far a friend reaches to either side, band by band of its height, at a moment of the leap. */
  const reach = (id, u) => (seen[`${id} ${u}`] ||= (() => {
    const { rise = 0, share, ...rest } = pose(id, u), left = {}, right = {};
    for (const { d, clip } of PF.figure(id, rest).items) {
      if (clip) continue;
      let last = null;
      for (const [command, x, high] of pointsOf(d)) {
        const y = high - rise, from = last && command !== 'M' ? last : [x, y], n = Math.max(1, Math.ceil(Math.abs(y - from[1]) / BAND));
        for (let k = 1; k <= n; k++) {
          const at = from[0] + ((x - from[0]) * k) / n, band = Math.round((from[1] + ((y - from[1]) * k) / n) / BAND);
          left[band] = Math.min(left[band] ?? 1e9, at); right[band] = Math.max(right[band] ?? -1e9, at);
        }
        last = [x, y];
      }
    }
    return { left, right };
  })());
  for (const id of present) {
    const next = PF.cast.order[PF.cast.order.indexOf(id) + 1];
    for (let u = -4; u <= 5; u += 0.25) {
      const { rise = 0, share, ...rest } = pose(id, u), { items } = PF.figure(id, rest);
      check(items.every(({ d }) => !/NaN|undefined|Infinity/.test(d)), `${id}: a broken path ${u} places after the crest`);
      check(box(items)[1] - rise > -290, `${id}: leaps into the label above, ${u} places after the crest`);
      if (Number.isInteger(u)) check(Math.cos(((rest.yaw || 0) * Math.PI) / 180) > 0.4, `${id}: the wave can stop on its back, ${u} places after the crest`);
      if (!next) continue;
      if (!PF.specs[next]) require(path.join(LIB, 'characters', next, `${next}.js`));
      const { right } = reach(id, u), { left } = reach(next, u - 1);
      const gap = Math.min(...Object.keys(right).flatMap((band) => [-1, 0, 1].map((by) => place + (left[+band + by] ?? 1e9) - right[band])));
      check(gap >= 40, `${id} and ${next}: ${Math.round(gap)} units apart, ${u} places after the crest`);
    }
  }
}

// English files hold no CJK text (CLAUDE.md, rule 7). Escapes, so that this file holds none either.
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
