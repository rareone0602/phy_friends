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
  /** The list of what `make` gives for 0, 1, 2 and on, `n` of them. Array.from does the same, several times as slowly. */
  const times = (n, make) => { const out = []; for (let i = 0; i < n; i++) out.push(make(i)); return out; };
  const unit = (a) => { const n = Math.sqrt(dot(a, a)) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };

  /** Degrees. Yaw > 0 turns the face to the viewer's right, pitch > 0 lifts it, roll > 0 tips it clockwise. */
  function rotation({ yaw = 0, pitch = 0, roll = 0 } = {}) {
    const { cos, sin } = Math, cy = cos(yaw * RAD), sy = sin(yaw * RAD), cp = cos(pitch * RAD), sp = sin(pitch * RAD), cr = cos(roll * RAD), sr = sin(roll * RAD);
    const turned = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]];
    const lifted = [turned[0], add([0, cp, 0], turned[2], -sp), add([0, sp, 0], turned[2], cp)];
    return [
      add([cr * lifted[0][0], cr * lifted[0][1], cr * lifted[0][2]], lifted[1], -sr),
      add([sr * lifted[0][0], sr * lifted[0][1], sr * lifted[0][2]], lifted[1], cr),
      lifted[2],
    ];
  }

  /*
   * Quaternions [w, x, y, z]: an orientation with no poles, for a friend that tumbles. `from` takes the same
   * angles as a pose; `mul(a, b)` is b, then a; `about` turns about an axis of the page.
   */
  const quat = {
    about(axis, degrees) { const h = degrees * RAD / 2, n = unit(axis), s = Math.sin(h); return [Math.cos(h), n[0] * s, n[1] * s, n[2] * s]; },
    mul: ([a, b, c, d], [w, x, y, z]) => [a * w - b * x - c * y - d * z, a * x + b * w + c * z - d * y, a * y - b * z + c * w + d * x, a * z + b * y - c * x + d * w],
    from: ({ yaw = 0, pitch = 0, roll = 0 }) => quat.mul(quat.about([0, 0, 1], roll), quat.mul(quat.about([1, 0, 0], pitch), quat.about([0, 1, 0], yaw))),
    back: ([w, x, y, z]) => [w, -x, -y, -z],
    /** The shorter way from a to b. */
    slerp(a, b, t) {
      let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
      const sign = d < 0 ? -1 : 1;
      d = Math.min(1, d * sign);
      const angle = Math.acos(d), s = Math.sin(angle);
      const [j, k] = s < 1e-4 ? [1 - t, t] : [Math.sin((1 - t) * angle) / s, Math.sin(t * angle) / s];
      return a.map((v, i) => v * j + b[i] * k * sign);
    },
    /** The rotation as an axis times its angle in degrees, between -180 and 180. */
    log(q) {
      const [w, ...v] = q[0] < 0 ? q.map((x) => -x) : q, s = Math.hypot(...v);
      return v.map((x) => (s < 1e-9 ? 0 : x / s * 2 * Math.atan2(s, w) / RAD));
    },
    /**
     * What a hand that goes `dx` to the right and `dy` down the page makes of an orientation, `by` degrees to a unit of that: it turns about an
     * axis that lies in the page, as a ball does under a palm. So it goes on over a pole, and every way turns it as far there as anywhere else.
     */
    dragged(q, dx, dy, by = 1) {
      const far = Math.hypot(dx, dy) * by, to = far ? quat.mul(quat.about([-dy, dx, 0], far), q) : q, size = Math.hypot(...to);
      return to.map((v) => v / size);
    },
    rows([w, x, y, z]) {
      return [
        [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
        [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
        [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
      ];
    },
  };

  const turn = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
  const unturn = (m, v) => [0, 1, 2].map((i) => m[0][i] * v[0] + m[1][i] * v[1] + m[2][i] * v[2]);

  class Frame {
    constructor(m = rotation(), t = [0, 0, 0]) { this.m = m; this.t = t; }
    at(p) { const { m, t } = this, a = m[0], b = m[1], c = m[2], x = p[0], y = p[1], z = p[2]; return [a[0] * x + a[1] * y + a[2] * z + t[0], b[0] * x + b[1] * y + b[2] * z + t[1], c[0] * x + c[1] * y + c[2] * z + t[2]]; }
    /** The point of this frame that lies at a point of the picture: the inverse of `at`. */
    of(p) { return unturn(this.m, add(p, this.t, -1)); }
    /** The direction towards the viewer, in this frame's own coordinates. */
    get view() { return this.m[2]; }
    /** A child frame turned by `angles` (or a quaternion) about `pivot` (a point in this frame) and then moved by `shift`. */
    child(angles, pivot = [0, 0, 0], shift = [0, 0, 0]) {
      const r = Array.isArray(angles) ? quat.rows(angles) : rotation(angles);
      const m = this.m.map((row) => unturn(r, row));
      const back = turn(r, pivot);
      return new Frame(m, this.at([0, 1, 2].map((i) => pivot[i] - back[i] + shift[i])));
    }
  }

  Object.assign(PF, { space: { RAD, clamp, mix, mix3, smooth, add, dot, cross, unit, times, rotation, quat, turn, unturn, Frame } });
})(globalThis.PhyFriends = globalThis.PhyFriends || {});
