/*
 * Tubes: limbs, tails, horns, curls and tufts. A tube is a spine of points with a radius at each;
 * its picture is the union of the capsules between neighboring points, which holds from any angle.
 */
(function (PF) {
  'use strict';
  const { mix, mix3, add, dot, cross, unit, clamp, RAD } = PF.space;
  const { hull, n1, pt, outline } = PF.contour;

  /** One capsule as path data, always wound the same way, so that overlapping ones fill as one shape. */
  function capsule(a, ra, b, rb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    if (d <= Math.abs(ra - rb) + 0.05) {
      const [c, r] = ra > rb ? [a, ra] : [b, rb];
      return `M${n1(c[0] - r)} ${n1(c[1])}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2 * r)} 0Z`;
    }
    const mid = Math.atan2(dy, dx), half = Math.acos((ra - rb) / d);
    const on = (c, r, angle) => pt([c[0] + r * Math.cos(angle), c[1] + r * Math.sin(angle)]);
    return `M${on(a, ra, mid + half)}L${on(b, rb, mid + half)}`
      + `A${n1(rb)} ${n1(rb)} 0 ${half > Math.PI / 2 ? 1 : 0} 0 ${on(b, rb, mid - half)}`
      + `L${on(a, ra, mid - half)}A${n1(ra)} ${n1(ra)} 0 ${half < Math.PI / 2 ? 1 : 0} 0 ${on(a, ra, mid + half)}Z`;
  }

  /** Polygon path data wound as the capsules are. */
  function solid(points) {
    let area = 0;
    points.forEach((p, i) => { const q = points[(i + 1) % points.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const list = area > 0 ? points.slice().reverse() : points;
    return `M${list.map(pt).join('L')}Z`;
  }

  class Tube {
    /** `points` are [x, y, z] in the frame; `radii` are spread evenly along them. */
    constructor(frame, points, radii, samples = 14) {
      this.frame = frame;
      const n = points.length - 1, r = [].concat(radii).slice();
      const at = (list, t) => {
        const x = t * (list.length - 1), i = Math.min(list.length - 2, Math.floor(x));
        return list.length === 1 ? list[0] : mix(list[i], list[i + 1], x - i);
      };
      const sample = (t) => {
        const x = t * n, i = Math.min(n - 1, Math.floor(x)), u = x - i;
        const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(n, i + 2)]];
        return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u
          + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u));
      };
      // A cosine ease between the given radii, so that none shows as a corner; but what ends in a point, as a lock, a
      // horn and a flame of a tail do, runs straight to it, so that the point is sharp.
      const pointed = r.length > 1 && r[r.length - 1] <= 4;
      if (pointed && r.length === 3 && r[1] <= r[0]) r[1] = Math.min(r[1], r[0] * 0.64);
      const smoothRadius = (t) => {
        const x = t * (r.length - 1), i = Math.min(r.length - 2, Math.floor(x));
        if (r.length === 1) return r[0];
        return pointed && i === r.length - 2 ? mix(r[i], 0.3, (x - i) ** 1.15) : mix(r[i], r[i + 1], pointed && r.length <= 3 ? x - i : (1 - Math.cos(Math.PI * (x - i))) / 2);
      };
      const count = n === 1 && r.length <= 2 ? 1 : samples;
      this.spine = Array.from({ length: count + 1 }, (_, i) => frame.at(sample(i / count)));
      this.r = Array.from({ length: count + 1 }, (_, i) => (count === 1 ? at(r, i) : smoothRadius(i / count)));
      this.n = count;
      const grown = (k, sign) => this.spine.map((p, i) => p[k] + sign * this.r[i]);
      this.box = [Math.min(...grown(0, -1)), Math.min(...grown(1, -1)), Math.max(...grown(0, 1)), Math.max(...grown(1, 1))];
      this.z = this.spine.reduce((sum, p) => sum + p[2], 0) / this.spine.length;
    }

    path(from = 0, grow = 0) {
      let d = '';
      for (let i = from; i < this.n; i++) d += capsule(this.spine[i], this.r[i] + grow, this.spine[i + 1], this.r[i + 1] + grow);
      return d;
    }

    /** Center, radius and axis at t. */
    at(t) {
      const x = clamp(t, 0, 1) * this.n, i = Math.min(this.n - 1, Math.floor(x));
      const axis = unit(add(this.spine[i + 1], this.spine[i], -1));
      return { c: mix3(this.spine[i], this.spine[i + 1], x - i), r: mix(this.r[i], this.r[i + 1], x - i), axis };
    }

    /** The near half of the cross-section at t, from one edge to the other, with teeth biting towards the root. */
    rim(t, grow, teeth = 0, bite = 0.55) {
      const { c, r, axis } = this.at(t), flat = Math.hypot(axis[0], axis[1]) || 1e-6;
      const side = [-axis[1] / flat, axis[0] / flat], radius = r + grow, n = teeth ? teeth * 2 : 10;
      return Array.from({ length: n + 1 }, (_, i) => {
        const a = (i / n - 0.5) * Math.PI, across = radius * Math.sin(a);
        const along = -axis[2] * radius * Math.cos(a) - (teeth && i % 2 ? r * bite : 0) - (teeth ? 0 : 0.16 * radius * Math.cos(a));
        return [c[0] + side[0] * across + axis[0] * along, c[1] + side[1] * across + axis[1] * along];
      });
    }

    /** A colored stretch of the tube, from `from` to `to` of its length. */
    zone({ from, to = 1, teeth = 0, bite, grow = 0.7 }) {
      const start = this.rim(from, grow, teeth, bite);
      const edges = (t) => { const e = this.rim(t, grow); return [e[0], e[e.length - 1]]; };
      const last = to >= 1 ? this.capStart(from) : to;
      const steps = Math.max(1, Math.ceil((last - from) * this.n)), left = [], right = [];
      for (let i = 1; i <= steps; i++) {
        const [a, b] = edges(mix(from, last, i / steps));
        left.push(a); right.push(b);
      }
      const end = to >= 1 ? [] : this.rim(to, grow);
      const d = solid([...start, ...right, ...end.reverse(), ...left.reverse()]);
      if (to < 1) return d;
      const i = Math.ceil(last * this.n), first = this.at(last);
      return d + (i > last * this.n ? capsule(first.c, first.r + grow, this.spine[i], this.r[i] + grow) : '') + this.path(i, grow);
    }

    /** Where the round capsules of an end zone may begin without bulging back over its edge. */
    capStart(from) {
      const start = this.at(from);
      for (let t = from; t < 1; t += 0.02) {
        const { c, r } = this.at(t);
        if (Math.hypot(c[0] - start.c[0], c[1] - start.c[1]) >= r * 0.95) return t;
      }
      return Math.max(from, 0.96);
    }

    /** Whether the far end points away from us so steeply that the near end hides it. */
    get recedes() {
      const a = this.spine[0], b = this.spine[this.n], flat = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return b[2] < a[2] - 6 && flat < Math.max(...this.r) * 0.9;
    }

    /**
     * A mark on the side of the tube: its outline is measured along the tube (y) and round it (x), at
     * `t` of the length and `turn` degrees round from the front. Null where it faces away.
     */
    mark(mark, flip) {
      const { c, r, axis } = this.at(mark.t ?? 0.5), m = this.frame.m;
      const front = unit(add([m[0][2], m[1][2], m[2][2]], axis, -dot([m[0][2], m[1][2], m[2][2]], axis)));
      const right = cross(axis, front), handed = dot(right, [m[0][0], m[1][0], m[2][0]]) < 0 ? -1 : 1;
      const turn = (mark.turn || 0) * (flip ? -1 : 1) * RAD;
      const points = outline({ ...mark, at: [0, 0] }).map(([x, y]) => {
        const a = turn + ((flip ? -x : x) / r), k = handed * Math.sin(a);
        const n = add([front[0] * Math.cos(a), front[1] * Math.cos(a), front[2] * Math.cos(a)], right, k);
        return { z: n[2], p: add(add(c, n, r + (mark.lift || 0)), axis, y) };
      });
      if (points.every(({ z }) => z <= 0.02)) return null;
      const shown = points.filter(({ z }) => z > -0.05).map(({ p }) => p);
      return shown.length > 2 ? shown : null;
    }
  }

  PF.Tube = Tube;
  PF.tube = { capsule, solid, hull };
})(globalThis.PhyFriends);
