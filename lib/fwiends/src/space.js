/*
 * Space: vectors, rotations and frames.
 *
 * Head space, used everywhere: the origin is between the eyes, x runs to the viewer's right, y runs
 * down and z runs towards the viewer, for a friend facing us. One unit is about 1/160 of a head.
 * A frame is a rotation (three rows) and an offset; the picture is the first two coordinates.
 */
(function (PF) {
  'use strict';

  const RAD = Math.PI / 180;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const smooth = (lo, hi, v) => { const t = clamp((v - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t); };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };

  /** Degrees. Yaw > 0 turns the face to the viewer's right, pitch > 0 lifts it, roll > 0 tips it clockwise. */
  function rotation({ yaw = 0, pitch = 0, roll = 0 } = {}) {
    const [cy, sy, cp, sp, cr, sr] = [yaw, pitch, roll].flatMap((a) => [Math.cos(a * RAD), Math.sin(a * RAD)]);
    const turned = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]];
    const lifted = [turned[0], add([0, cp, 0], turned[2], -sp), add([0, sp, 0], turned[2], cp)];
    return [
      add([cr * lifted[0][0], cr * lifted[0][1], cr * lifted[0][2]], lifted[1], -sr),
      add([sr * lifted[0][0], sr * lifted[0][1], sr * lifted[0][2]], lifted[1], cr),
      lifted[2],
    ];
  }

  const turn = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
  const unturn = (m, v) => [0, 1, 2].map((i) => m[0][i] * v[0] + m[1][i] * v[1] + m[2][i] * v[2]);

  class Frame {
    constructor(m = rotation(), t = [0, 0, 0]) { this.m = m; this.t = t; }
    at(p) { return add(turn(this.m, p), this.t); }
    /** The direction towards the viewer, in this frame's own coordinates. */
    get view() { return this.m[2]; }
    /** A child frame turned by `angles` about `pivot` (a point in this frame) and then moved by `shift`. */
    child(angles, pivot = [0, 0, 0], shift = [0, 0, 0]) {
      const r = rotation(angles);
      const m = this.m.map((row) => unturn(r, row));
      const back = turn(r, pivot);
      return new Frame(m, this.at([0, 1, 2].map((i) => pivot[i] - back[i] + shift[i])));
    }
  }

  Object.assign(PF, { space: { RAD, clamp, mix, mix3, smooth, add, dot, cross, unit, rotation, turn, unturn, Frame } });
})(globalThis.PhyFriends = globalThis.PhyFriends || {});
