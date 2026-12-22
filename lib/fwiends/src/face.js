/*
 * The face: eyes, blush and mouth, and the feelings that move them.
 *
 * A feeling is a small table of changes to the pose. It draws nothing of its own except the mouth and
 * one pencil mark beside the head, so it works for every friend without a line in its spec.
 */
(function (PF) {
  'use strict';
  const { mix, smooth, add, unit, turn } = PF.space;
  const { SHAPES, closedPath, openPath, spline } = PF.contour;

  /** eyes, mouth, blush (strength), ears (degrees of droop), arms, head (angles), look, mark. */
  // `curious` and `dizzy` answer something that happens; nobody is either by nature.
  const FEELINGS = {
    plain: {},
    happy: { eyes: 'arc', mouth: 'open', blush: 1.25, ears: -4, arms: 'up', head: { roll: 4, pitch: 3 } },
    pleased: { eyes: 'arc', mouth: 'cat', blush: 1.25, ears: -3 }, // A smile, with the face alone.
    laugh: { eyes: 'squeeze', mouth: 'open', blush: 1.35, ears: 4, arms: 'chest', head: { roll: -5, pitch: 6 } },
    surprised: { eyes: 'wide', mouth: 'o', ears: -9, arms: 'half', head: { pitch: 4 }, mark: 'bang' },
    sleepy: { eyes: 'shut', mouth: 'none', ears: 8, head: { roll: 5, pitch: -7 }, mark: 'doze' },
    shy: { eyes: 'small', mouth: 'wavy', blush: 1.7, ears: 16, arms: 'cheeks', head: { roll: -5, pitch: -7, yaw: -8 }, look: [-0.9, 0.7] },
    sad: { eyes: 'half', mouth: 'frown', ears: 20, head: { pitch: -9 }, look: [0, 0.8], mark: 'drop' },
    curious: { eyes: 'wide', ears: -7, head: { roll: 9, pitch: 5 }, mark: 'ask' },
    dizzy: { eyes: 'swirl', mouth: 'wavy', ears: 13, mark: 'swirl' },
    fond: { eyes: 'arc', mouth: 'cat', blush: 1.5, ears: 2, arms: 'chest', head: { roll: 6 }, mark: 'heart' },
  };

  const INK = '#5a4046', MOUTH = '#8d4a50', TONGUE = '#ee9c98';

  const none = { eyes: 'open', k: 0, mouth: 'none', blush: 1, ears: 0, arms: [], head: {}, look: [0, 0], mark: null };

  /**
   * What a pose feels, as one table: `feel` is a name or a table with `strength`, or a list of [name, strength] that
   * cross one another. What can be mixed is; the eyes, the mouth and the mark are the strongest feeling's.
   */
  function feelings({ feel = 'plain', strength = 1 }) {
    const all = (Array.isArray(feel) ? feel : [[feel, strength]]).map(([name, k]) => {
      const f = typeof name === 'object' ? name : FEELINGS[name];
      if (!f) throw new Error(`no feeling named "${name}"`);
      return { ...f, k };
    }).filter(({ k }) => k > 0);
    if (!all.length) return none;
    const sum = (read) => all.reduce((total, f) => total + (read(f) || 0) * f.k, 0), main = all.reduce((a, b) => (b.k > a.k ? b : a));
    return {
      eyes: main.eyes || 'open', k: main.k, mouth: main.mouth || 'none', mark: main.mark || null,
      blush: 1 + sum((f) => (f.blush || 1) - 1), ears: sum((f) => f.ears), look: [0, 1].map((i) => sum((f) => f.look?.[i])),
      head: { yaw: sum((f) => f.head?.yaw), pitch: sum((f) => f.head?.pitch), roll: sum((f) => f.head?.roll) },
      arms: all.filter((f) => f.arms).map(({ arms, k }) => ({ to: arms, k })),
    };
  }

  const LINES = { arc: 1, shut: 1, squeeze: 1, swirl: 1 }; // Eyes that are a line. The lids close on the way to one.
  const SIZES = { wide: [1.12, 1.1], small: [1, 0.8] };
  const spiral = (r, side, turns = 2.1) => Array.from({ length: 27 }, (_, i) => {
    const a = (i / 26) * turns * 2 * Math.PI;
    return [side * r * (0.08 + 0.92 * i / 26) * Math.cos(a), r * (0.08 + 0.92 * i / 26) * Math.sin(a)];
  });

  /** The eye on one side (1 is the friend's left, to the viewer's right) as paint items. `k` is how far it is in its mode. */
  function eye(ball, e, side, { mode = 'open', k = 1, blink = 0, look = [0, 0] }, ink) {
    const [w0, h0] = e.size || [13, 32], [x, y] = e.at || [33, 2];
    const { frame } = ball, s = ball.under([side * x + look[0] * 4.5, y + look[1] * 3.5]);
    const facing = ball.facing(s), away = smooth(0.02, 0.36, facing);
    if (away < 0.04) return [];
    // The eye lies on the face: its width and its height foreshorten, though less than they should, to stay an eye.
    const n = unit([0, 1, 2].map((i) => s[i] / ball.r[i])), along = turn(frame.m, unit([0, 1, -0.3 * n[1] * n[2]])); // Upright on the face, whichever way the cheek leans.
    const across = turn(frame.m, unit([n[2], 0, -n[0]])), [lu, lv] = [Math.hypot(across[0], across[1]), Math.hypot(along[0], along[1])];
    const upright = smooth(-0.25, 0.25, lv - lu), wide = mix(0.52, 1, lu) * away ** upright, tall = mix(0.52, 1, lv) * away ** (1 - upright);
    const v = lv > 0.05 ? [along[0] / lv, along[1] / lv] : [across[1] / lu, -across[0] / lu], u = [v[1], -v[0]];
    const hand = lu > 0.05 && u[0] * across[0] + u[1] * across[1] < 0 ? -1 : 1;
    const c = frame.at(ball.place(s));
    const put = ([a, b]) => [c[0] + a * wide * hand * u[0] + b * tall * v[0], c[1] + a * wide * hand * u[1] + b * tall * v[1]];
    const line = (points, width) => ({ line: ink(e.stroke || lineColor(e, ink)), width, d: openPath(points.map(put)) });

    if (LINES[mode]) {
      if (k <= 0.5) blink = Math.max(blink, smooth(0.12, 0.5, k));
      else if (mode === 'arc') return [line(spline([[-w0 * 0.72, 5], [0, -7], [w0 * 0.72, 5]], true), 6)];
      else if (mode === 'squeeze') return [line([[side * 8, -8], [side * -6, 0], [side * 8, 8]], 5.2)];
      else if (mode === 'swirl') return [line(spiral(w0 * 0.98, side), 3.4)];
    }
    if (blink > 0.86 || (mode === 'shut' && k > 0.5)) return [line(spline([[-w0 * 0.72, 3], [0, 8], [w0 * 0.72, 3]], true), 5)];

    const [gw, gh] = (SIZES[mode] || [1, 1]).map((g) => mix(1, g, k));
    const w = w0 * gw, h = Math.max(w * 0.5, h0 * gh * (1 - blink * 0.86));
    const lid = mode === 'half' ? -h * mix(0.5, 0.12, k) : -h;
    const pill = SHAPES.pill([w, h]).map(([a, b]) => [a, Math.max(b, lid)]);
    const items = [{ fill: ink(e.fill || 'iris'), d: closedPath(pill.map(put)) }];
    if (e.low && h > w) {
      const split = h * (e.split ?? 0.06);
      items.push({ fill: ink(e.low), d: closedPath(pill.map(([a, b]) => put([a, Math.max(b, split + Math.abs(a) * 0.12)]))) });
    }
    return items;
  }

  // Closed eyes are thin lines, so a pale iris takes its shade there.
  const lineColor = (e, ink) => {
    const name = e.fill || 'iris';
    return PF.lightnessOf(ink(name)) > 0.7 ? PF.shadeOf(ink(name)) : name;
  };

  /** The mouth of a feeling, drawn on the head's surface below the eyes; `size` opens it. */
  function mouth(ball, kind, spec, ink, size = 1) {
    if (!kind || kind === 'none' || size < 0.1) return [];
    const grown = (points) => points.map(([a, b, c]) => [a * size, b * size, c]);
    const [x, y] = spec.at || [0, 25], color = ink(spec.ink || INK);
    const lines = {
      cat: [[-10, -2], [-5.5, 3], [0, -1, 1], [5.5, 3], [10, -2]],
      wavy: [[-9, 1], [-4.5, -2], [0, 1], [4.5, -2], [9, 1]],
      frown: [[-7, 4], [0, -1], [7, 4]],
      smile: [[-7, -1], [0, 4], [7, -1]],
    };
    if (lines[kind]) return ball.stroke({ points: grown(lines[kind]), at: [x, y] }).map((run) => ({ line: color, width: 3, d: openPath(run) }));
    const paint = (mark, fill) => ball.clip(ball.patch(mark)).map((loop) => ({ fill, d: closedPath(loop) }));
    if (kind === 'o') return paint({ at: [x, y + 1], size: [8 * size, 10 * size] }, ink(spec.fill || MOUTH));
    return [
      ...paint({ at: [x, y], half: grown([[0, -4], [7, -5.5], [10.5, -4.5], [7.5, 6], [0, 9.5]]) }, ink(spec.fill || MOUTH)),
      ...paint({ at: [x, y], half: grown([[0, 1.8], [5.2, 3.6], [4.2, 7], [0, 8.8]]) }, ink(spec.tongue || TONGUE)),
    ];
  }

  /** A pencil mark beside the head, in the picture: the whole vocabulary of a friend without lines. */
  function sign(kind, [x, y], size = 1) {
    const lead = '#6b6470', at = ([a, b]) => [x + a * size, y + b * size];
    const strokes = (width, ...lines) => lines.map((l) => ({ line: lead, width: width * size, d: openPath(l.map(at)) }));
    const shape = (fill, name, box, [dx, dy] = [0, 0]) => [{ fill, d: closedPath(SHAPES[name](box).map(([a, b]) => at([a + dx, b + dy]))) }];
    if (kind === 'bang') return [...strokes(5, [[-7, -16], [-3, 0]], [[8, -14], [6, 0]]), ...strokes(5.4, [[-2, 8], [-1.8, 8.6]], [[5, 8], [5, 8.6]])];
    if (kind === 'ask') return [...strokes(4.6, spline([[-8, -12], [0, -19], [8, -12], [1, -3], [0, 3]], true)), ...strokes(5.2, [[0.4, 11], [0.6, 11.6]])];
    if (kind === 'swirl') return strokes(3.4, spiral(16, 1, 2.4));
    if (kind === 'doze') return [...strokes(3.4, [[-8, 4], [2, 3], [-8, 15], [3, 14]]), ...strokes(3, [[8, -12], [15, -13], [8, -4], [16, -5]])];
    if (kind === 'heart') return shape('#f0a3a0', 'heart', [21, 19]);
    if (kind === 'drop') return shape('#a9cfe6', 'drop', [11, 17], [-14, 34]);
    return [];
  }

  PF.face = { FEELINGS, feelings, eye, mouth, sign };
})(globalThis.PhyFriends);
