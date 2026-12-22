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
/** The box of the drawn points of a figure. Arc radii are skipped by reading only the ends of each command. */
const box = (items, all = false) => {
  let [l, t, r, b] = [1e9, 1e9, -1e9, -1e9];
  for (const { d, clip } of items) {
    if (clip && !all) continue;
    for (const [, command, rest] of d.matchAll(/([MLQA])([^MLQAaZ]*)/g)) {
      const v = numbers(rest);
      for (let i = command === 'A' ? 5 : 0; i + 1 < v.length; i += 2) {
        l = Math.min(l, v[i]); r = Math.max(r, v[i]); t = Math.min(t, v[i + 1]); b = Math.max(b, v[i + 1]);
      }
    }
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
  const lines = source.split('\n').length;
  check(lines <= 200, `${id}: ${lines} lines; a spec is about 75`);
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
      for (const [, command, tail] of d.matchAll(/([MLQA])([^MLQAaZ]*)/g)) {
        const v = numbers(tail);
        for (let i = command === 'A' ? 5 : 0; i + 1 < v.length; i += 2) {
          const [x, y] = [v[i], v[i + 1] - rise], from = last && command !== 'M' ? last : [x, y], n = Math.max(1, Math.ceil(Math.abs(y - from[1]) / BAND));
          for (let k = 1; k <= n; k++) {
            const at = from[0] + ((x - from[0]) * k) / n, band = Math.round((from[1] + ((y - from[1]) * k) / n) / BAND);
            left[band] = Math.min(left[band] ?? 1e9, at); right[band] = Math.max(right[band] ?? -1e9, at);
          }
          last = [x, y];
        }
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
