#!/usr/bin/env node
/*
 * The checks that need no browser: the specs, the shade rule, the frame, and what must hold as a friend
 * turns. `node tools/test.js [id ...]` checks those friends; with none named, the whole cast must be there.
 */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), LIB = path.join(ROOT, 'lib/fwiends');
for (const part of ['color', 'space', 'contour', 'ball', 'tube', 'sheet', 'face', 'figure', 'block', 'cast', 'paint']) require(path.join(LIB, 'src', part));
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
const box = (items) => {
  let [l, t, r, b] = [1e9, 1e9, -1e9, -1e9];
  for (const { d, clip } of items) {
    if (clip) continue;
    for (const [, command, rest] of d.matchAll(/([MLQA])([^MLQAaZ]*)/g)) {
      const v = numbers(rest);
      for (let i = command === 'A' ? 5 : 0; i + 1 < v.length; i += 2) {
        l = Math.min(l, v[i]); r = Math.max(r, v[i]); t = Math.min(t, v[i + 1]); b = Math.max(b, v[i + 1]);
      }
    }
  }
  return [l, t, r, b];
};
const middle = (items, fill) => {
  const own = items.filter((item) => item.fill === fill);
  if (!own.length) return null;
  const [l, , r] = box([own[own.length - 1]]);
  return (l + r) / 2;
};

for (const id of present) {
  const spec = PF.specs[id], source = fs.readFileSync(path.join(LIB, 'characters', id, `${id}.js`), 'utf8');
  const colors = Object.entries(spec.palette), house = spec.kind !== 'block';
  const lines = source.split('\n').length;
  check(lines <= 200, `${id}: ${lines} lines; a spec is about 100`);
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

  // A turn is never a mirror image: two-colored eyes keep their sides through every angle that shows both.
  const [left, right] = [spec.eyes?.L?.fill || spec.eyes?.fill || 'iris', spec.eyes?.R?.fill || spec.eyes?.fill || 'iris'];
  if (house && left !== right) {
    for (const yaw of [-45, -30, 0, 30, 45]) {
      const { items } = PF.figure(id, { yaw }), ink = PF.inks(spec.palette);
      const [l, r] = [middle(items, ink(left)), middle(items, ink(right))];
      check(l !== null && r !== null && r < l, `${id}: the eyes change sides at ${yaw} degrees`);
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
