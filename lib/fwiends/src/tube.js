/*
 * Tubes: limbs, tails, horns, curls and tufts. A tube is a spine of points with a radius at each;
 * its picture is the union of the capsules between neighboring points, which holds from any angle,
 * drawn as the one line that runs round them all.
 */
(function (PF) {
  'use strict';
  const { mix, mix3, add, dot, cross, unit, clamp, RAD, times } = PF.space;
  const { hull, n1, pt, outline, boxOf } = PF.contour;

  const CLOSE = 0.12; // Units within which a line may cut a corner of an outline.
  const TURN = 2 * Math.PI;
  const circle = ([x, y], radius) => { const r = n1(radius); return `M${n1(x - r)} ${n1(y)}a${r} ${r} 0 1 0 ${n1(2 * r)} 0a${r} ${r} 0 1 0 ${n1(-2 * r)} 0Z`; };

  /**
   * The union of the capsules between neighboring circles of a row, as path data that fills by the nonzero rule: out
   * along one side of the row, round its last circle and back along the other. Where the row bends, the outer side goes
   * round the circle and the inner one cuts across it, so that a tight bend or a fold leaves no hole. Where one circle
   * holds the next, as in a tube that points at us, the line ends and another begins. Its `stretches` are as closedPath's.
   */
  function row(points, radii, from = 0, stretches = null) {
    const to = points.length - 1, mid = [], half = []; // Of the capsule from each circle to the next: its direction, and how far round from it the sides touch.
    let d = '';
    for (let start = from, i = from; i <= to; i++) {
      const a = points[i], b = points[i + 1], r = radii[i], far = i < to ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 0;
      if (i < to && far > Math.abs(r - radii[i + 1]) + 0.05) {
        mid[i] = Math.atan2(b[1] - a[1], b[0] - a[0]);
        half[i] = Math.acos((r - radii[i + 1]) / far);
        continue;
      }
      if (i > start) d += along(points, radii, mid, half, start, i, stretches);
      else if (i === from || i === to || r >= Math.max(radii[i - 1], radii[i + 1])) {
        const round = circle(a, r);
        stretches?.push({ d: round, box: [a[0] - r, a[1] - r, a[0] + r, a[1] + r] });
        d += round;
      }
      start = i + 1;
    }
    return d;
  }

  /** The line round the circles from `start` to `end`, none of which holds its neighbor. */
  function along(points, radii, mid, half, start, end, stretches) {
    let d = '', line = '', from = '', at = '', lines = 0, box = null;
    const cut = () => { d += line; if (line) stretches?.push({ d: `M${from}${line}`, box }); line = ''; from = at; lines = 0; box = [1e9, 1e9, -1e9, -1e9]; };
    const reach = (x, y, by) => { box[0] = Math.min(box[0], x - by); box[1] = Math.min(box[1], y - by); box[2] = Math.max(box[2], x + by); box[3] = Math.max(box[3], y + by); };
    /** On to a place on circle `i`: straight there, or `round` it. */
    const go = (i, angle, round = false) => {
      const x = points[i][0], y = points[i][1], r = radii[i], px = x + r * Math.cos(angle), py = y + r * Math.sin(angle);
      at = pt([px, py]);
      if (!d) { cut(); d = `M${at}`; reach(px, py, 0); return; }
      line += round ? `A${n1(r)} ${n1(r)} 0 0 0 ${at}` : `L${at}`;
      if (round) reach(x, y, r); else reach(px, py, 0);
      if (++lines >= 6) { cut(); reach(px, py, 0); }
    };
    /** Round circle `i` by less than 0, in arcs of a third of a turn at the most, since the rounding of its ends moves the middle of a longer one. */
    const arc = (i, angle, by) => { const n = Math.ceil(-by / 2.1); for (let k = 1; k <= n; k++) go(i, angle + (by * k) / n, true); };
    /** Past circle `i`, from where one side touches it to where the next does, `by` further round: less than 0 is outwards. */
    const joint = (i, angle, by) => {
      const r = radii[i];
      if (Math.abs(by) * r < 4 * CLOSE) { go(i, angle + by / 2); return; }
      go(i, angle);
      if (by > 0 || r * (1 - Math.cos(by / 2)) < CLOSE) go(i, angle + by); else arc(i, angle, by);
    };
    const bend = (i) => { const by = mid[i] - mid[i - 1]; return by > Math.PI ? by - TURN : by < -Math.PI ? by + TURN : by; };
    const last = end - 1;
    go(start, mid[start] + half[start]);
    for (let i = start + 1; i < end; i++) joint(i, mid[i - 1] + half[i - 1], bend(i) + half[i] - half[i - 1]);
    go(end, mid[last] + half[last]);
    arc(end, mid[last] + half[last], -2 * half[last]);
    for (let i = last; i > start; i--) joint(i, mid[i] - half[i], half[i] - half[i - 1] - bend(i));
    go(start, mid[start] - half[start]);
    arc(start, mid[start] - half[start], 2 * half[start] - TURN);
    cut();
    return `${d}Z`;
  }

  /** Polygon path data wound as a row is, so that what overlaps fills as one shape. */
  function solid(points) {
    let area = 0;
    points.forEach((p, i) => { const q = points[(i + 1) % points.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const list = area > 0 ? points.slice().reverse() : points;
    return `M${list.map(pt).join('L')}Z`;
  }

  const corners = ([l, t, r, b]) => [[l, t], [r, b]];

  class Tube {
    /** `points` are [x, y, z] in the frame; `radii` are spread evenly along them. It is drawn in `samples` lengths, by default the more the longer it is. */
    constructor(frame, points, radii, samples = 0) {
      this.frame = frame;
      const n = points.length - 1, r = [].concat(radii).slice();
      const at = (list, t) => {
        const x = t * (list.length - 1), i = Math.min(list.length - 2, Math.floor(x));
        return list.length === 1 ? list[0] : mix(list[i], list[i + 1], x - i);
      };
      const sample = (t) => {
        const x = t * n, i = Math.min(n - 1, Math.floor(x)), u = x - i;
        const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(n, i + 2)]];
        const wa = 0.5 * u * (u * (2 - u) - 1), wb = 0.5 * (u * u * (3 * u - 5) + 2), wc = 0.5 * u * (u * (4 - 3 * u) + 1), wd = 0.5 * u * u * (u - 1);
        return [a[0] * wa + b[0] * wb + c[0] * wc + d[0] * wd, a[1] * wa + b[1] * wb + c[1] * wc + d[1] * wd, a[2] * wa + b[2] * wb + c[2] * wc + d[2] * wd];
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
      let long = 0;
      for (let i = 0; i < n; i++) long += Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1], points[i + 1][2] - points[i][2]);
      const count = n === 1 && r.length <= 2 ? 1 : samples || clamp(Math.round(long / 5), 6, 14);
      this.spine = times(count + 1, (i) => frame.at(sample(i / count)));
      this.r = times(count + 1, (i) => (count === 1 ? at(r, i) : smoothRadius(i / count)));
      this.n = count;
      this.box = this.reach();
      this.z = this.spine.reduce((sum, p) => sum + p[2], 0) / this.spine.length;
    }

    /** The box round the circles of the spine from the `from`th on, as [left, top, right, bottom]. */
    reach(from = 0, grow = 0) {
      const box = [1e9, 1e9, -1e9, -1e9];
      for (let i = from; i <= this.n; i++) {
        const [x, y] = this.spine[i], r = this.r[i] + grow;
        box[0] = Math.min(box[0], x - r); box[1] = Math.min(box[1], y - r); box[2] = Math.max(box[2], x + r); box[3] = Math.max(box[3], y + r);
      }
      return box;
    }

    path(from = 0, grow = 0, stretches = null) { return from < this.n ? row(this.spine, grow ? this.r.map((r) => r + grow) : this.r, from, stretches) : ''; }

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
      return times(n + 1, (i) => {
        const a = (i / n - 0.5) * Math.PI, across = radius * Math.sin(a);
        const along = -axis[2] * radius * Math.cos(a) - (teeth && i % 2 ? r * bite : 0) - (teeth ? 0 : 0.16 * radius * Math.cos(a));
        return [c[0] + side[0] * across + axis[0] * along, c[1] + side[1] * across + axis[1] * along];
      });
    }

    /** A colored stretch of the tube, from `from` to `to` of its length, as { d, box }. */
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
      const band = [...start, ...right, ...end.reverse(), ...left.reverse()], d = solid(band);
      if (to < 1) return { d, box: boxOf(band) };
      const i = Math.ceil(last * this.n), first = this.at(last);
      return {
        d: d + (i > last * this.n ? row([first.c, this.spine[i]], [first.r + grow, this.r[i] + grow]) : '') + this.path(i, grow),
        box: boxOf([...band, ...[-1, 1].map((k) => [first.c[0] + k * (first.r + grow), first.c[1] + k * (first.r + grow)]), ...corners(this.reach(i, grow))]),
      };
    }

    /** Where the round end of a zone may begin without bulging back over its edge. */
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
      const right = cross(axis, front), handed = dot(right, [m[0][0], m[1][0], m[2][0]]) < -1e-6 ? -1 : 1; // 0 for a tube that lies along x.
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
  PF.tube = { row, solid, hull };
})(globalThis.PhyFriends);
