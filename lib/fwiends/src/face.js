/*
 * The face: eyes, blush and mouth, and the feelings that move them.
 *
 * A feeling is a small table of changes to the pose. It draws nothing of its own except the mouth and
 * one pencil mark beside the head, so it works for every friend without a line in its spec.
 */
(function (PF) {
  'use strict';
  const { clamp, mix, smooth } = PF.space;
  const { SHAPES, closedPath, openPath, spline } = PF.contour;

  /** eyes, mouth, blush (strength), ears (degrees of droop), arms, head (angles), look, mark. */
  const FEELINGS = {
    plain: {},
    happy: { eyes: 'arc', mouth: 'open', blush: 1.25, ears: -4, arms: 'up', head: { roll: 4, pitch: 3 } },
    laugh: { eyes: 'squeeze', mouth: 'open', blush: 1.35, ears: 4, arms: 'chest', head: { roll: -5, pitch: 6 } },
    surprised: { eyes: 'wide', mouth: 'o', ears: -9, arms: 'half', head: { pitch: 4 }, mark: 'bang' },
    sleepy: { eyes: 'shut', mouth: 'none', ears: 8, head: { roll: 5, pitch: -7 }, mark: 'doze' },
    shy: { eyes: 'small', mouth: 'wavy', blush: 1.7, ears: 16, arms: 'cheeks', head: { roll: -5, pitch: -7, yaw: -8 }, look: [-0.9, 0.7] },
    sad: { eyes: 'half', mouth: 'frown', ears: 20, head: { pitch: -9 }, look: [0, 0.8], mark: 'drop' },
    fond: { eyes: 'arc', mouth: 'cat', blush: 1.5, ears: 2, arms: 'chest', head: { roll: 6 }, mark: 'heart' },
  };

  const INK = '#5a4046', MOUTH = '#8d4a50', TONGUE = '#ee9c98';

  /** The eye on one side (1 is the friend's left, to the viewer's right) as paint items. */
  function eye(ball, e, side, { mode = 'open', blink = 0, look = [0, 0] }, ink) {
    const [w0, h0] = e.size || [13, 32], [x, y] = e.at || [33, 2];
    const m = ball.frame.m, s = ball.under([side * x + look[0] * 4.5, y + look[1] * 3.5]);
    const facing = ball.facing(s), k = smooth(0.02, 0.36, facing) * mix(0.52, 1, clamp(facing, 0, 1));
    if (k < 0.04) return [];
    const c = ball.frame.at(ball.place(s)), up = [m[0][1], m[1][1]], len = Math.hypot(...up) || 1;
    const [ux, uy] = [up[0] / len, up[1] / len];
    const put = ([a, b]) => [c[0] + a * k * uy + b * ux, c[1] - a * k * ux + b * uy];
    const line = (points, width) => ({ line: ink(e.stroke || lineColor(e, ink)), width, d: openPath(points.map(put)) });

    if (mode === 'arc') return [line(spline([[-w0 * 0.72, 5], [0, -7], [w0 * 0.72, 5]], true), 6)];
    if (mode === 'shut' || blink > 0.86) return [line(spline([[-w0 * 0.72, 3], [0, 8], [w0 * 0.72, 3]], true), 5)];
    if (mode === 'squeeze') return [line([[-side * -8, -8], [side * -6, 0], [-side * -8, 8]], 5.2)];

    const [gw, gh] = { wide: [1.12, 1.1], small: [1, 0.8] }[mode] || [1, 1];
    const w = w0 * gw, h = Math.max(w * 0.5, h0 * gh * (1 - blink * 0.86));
    const lid = mode === 'half' ? -h * 0.12 : -h;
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

  /** The mouth of a feeling, drawn on the head's surface below the eyes. */
  function mouth(ball, kind, spec, ink) {
    if (!kind || kind === 'none') return [];
    const [x, y] = spec.at || [0, 25], color = ink(spec.ink || INK);
    const lines = {
      cat: [[-10, -2], [-5.5, 3], [0, -1, 1], [5.5, 3], [10, -2]],
      wavy: [[-9, 1], [-4.5, -2], [0, 1], [4.5, -2], [9, 1]],
      frown: [[-7, 4], [0, -1], [7, 4]],
      smile: [[-7, -1], [0, 4], [7, -1]],
    };
    if (lines[kind]) return ball.stroke({ points: lines[kind], at: [x, y] }).map((run) => ({ line: color, width: 3, d: openPath(run) }));
    const paint = (mark, fill) => ball.clip(ball.patch(mark)).map((loop) => ({ fill, d: closedPath(loop) }));
    if (kind === 'o') return paint({ at: [x, y + 1], size: [8, 10] }, ink(spec.fill || MOUTH));
    return [
      ...paint({ at: [x, y], half: [[0, -4], [7, -5.5], [10.5, -4.5], [7.5, 6], [0, 9.5]] }, ink(spec.fill || MOUTH)),
      ...paint({ at: [x, y], half: [[0, 1.8], [5.2, 3.6], [4.2, 7], [0, 8.8]] }, ink(spec.tongue || TONGUE)),
    ];
  }

  /** A pencil mark beside the head, in view space: the whole vocabulary of a friend without lines. */
  function sign(kind, [x, y]) {
    const lead = '#6b6470';
    const strokes = (width, ...lines) => lines.map((l) => ({ line: lead, width, d: openPath(l.map(([a, b]) => [x + a, y + b])) }));
    if (kind === 'bang') return [...strokes(5, [[-7, -16], [-3, 0]], [[8, -14], [6, 0]]), ...strokes(5.4, [[-2, 8], [-1.8, 8.6]], [[5, 8], [5, 8.6]])];
    if (kind === 'doze') return [...strokes(3.4, [[-8, 4], [2, 3], [-8, 15], [3, 14]]), ...strokes(3, [[8, -12], [15, -13], [8, -4], [16, -5]])];
    if (kind === 'heart') return [{ fill: '#f0a3a0', d: closedPath(SHAPES.heart([21, 19]).map(([a, b]) => [x + a, y + b])) }];
    if (kind === 'drop') return [{ fill: '#a9cfe6', d: closedPath(SHAPES.drop([11, 17]).map(([a, b]) => [x + a - 14, y + b + 34])) }];
    return [];
  }

  PF.face = { FEELINGS, eye, mouth, sign };
})(globalThis.PhyFriends);
