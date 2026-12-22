/*
 * Balls: the soft solids a friend is made of, and the colored regions that live on their surface.
 *
 * A ball is an ellipsoid with, on a head, a little extra cheek and muzzle. Everything painted on it
 * (a face mask, a stripe, hair, a hem) is a region of its surface, so a turn is one projection:
 * nothing is ever mirrored or redrawn, and what goes behind the horizon is cut there.
 */
(function (PF) {
  'use strict';
  const { RAD, clamp, mix, mix3, add, dot, cross, unit } = PF.space;
  const { hull, inside, outline, flipped, spline, quad } = PF.contour;
  const HORIZON_STEP = 7 * RAD;
  const LON_UNITS = 1.4; // Units of outline per degree of longitude, for even sampling.

  const spin = (s, degrees) => {
    const c = Math.cos(degrees * RAD), k = Math.sin(degrees * RAD);
    return [s[0] * c + s[2] * k, s[1], -s[0] * k + s[2] * c];
  };

  class Ball {
    /**
     * `ref` is the ball a spec's coordinates were written for, where a pose has since moved this one. `taper` narrows
     * it towards the top, a rice ball's shoulders, and `flat` squares off its lower half, so that it sits broad.
     */
    constructor(frame, { c, r, cheeks = 0, muzzle = 0, taper = 0, flat = 0, ref = null }) {
      Object.assign(this, { frame, c, r, cheeks, muzzle, taper, flat, ref: ref || { c, r } });
      const w = frame.view;
      this.pole = unit([w[0] / r[0], w[1] / r[1], w[2] / r[2]]);
    }

    /** How much wider than an ellipsoid the ball is at a height: chibi heads are widest at the cheeks. */
    widen(sy) { return (1 + this.cheeks * Math.exp(-(((sy - 0.42) / 0.42) ** 2))) * (1 - this.taper * Math.max(0, (1 - sy) / 2) ** 1.6); }

    /** How much fuller than round the lower half is at a height. */
    full(sy) {
      if (!this.flat || sy <= 0) return 1;
      const a = Math.min(sy, 0.985), n = 2 + this.flat;
      return (1 - a ** n) ** (1 / n) / Math.sqrt(1 - a * a);
    }
    girth(sy) { return this.widen(sy) * this.full(sy); }

    /** The point of the surface over a point of the unit sphere, lifted by `lift` units. */
    place(s, lift = 0) {
      const { c, r } = this, wide = this.girth(s[1]);
      const nose = this.muzzle && s[2] > 0
        ? this.muzzle * Math.exp(-(s[0] * s[0]) / 0.1 - ((s[1] - 0.36) ** 2) / 0.07) * s[2] : 0;
      return [
        c[0] + (r[0] * wide + lift) * s[0],
        c[1] + (r[1] + lift) * s[1],
        c[2] + (r[2] + lift) * s[2] + r[2] * nose,
      ];
    }

    /**
     * The point of the unit sphere under a point of the front view. Coordinates past the outline go on
     * round the side: at twice the radius they reach the back.
     */
    under([x, y]) {
      const { c, r } = this.ref;
      const sy = (y - c[1]) / r[1], sx = (x - c[0]) / (r[0] * this.girth(clamp(sy, -1, 1)));
      const reach = Math.hypot(sx, sy);
      if (reach <= 1) return [sx, sy, Math.sqrt(1 - reach * reach)];
      const angle = Math.min(reach, 1.98) * 90 * RAD, k = Math.sin(angle) / reach;
      return [sx * k, sy * k, Math.cos(angle)];
    }

    /** The surface at a longitude and a height, as { s, p }. */
    at(lon, y) {
      const sy = clamp((y - this.ref.c[1]) / this.ref.r[1], -1, 1), round = Math.sqrt(1 - sy * sy), s = [round * Math.sin(lon * RAD), sy, round * Math.cos(lon * RAD)];
      return { s, p: this.place(s) };
    }

    /** The inverse of `under`. */
    over(s) {
      const { c, r } = this.ref;
      let [sx, sy] = s;
      if (s[2] < 0) {
        const reach = Math.hypot(sx, sy) || 1e-6, wanted = Math.acos(clamp(s[2], -1, 1)) / (90 * RAD);
        sx *= wanted / reach; sy *= wanted / reach;
      }
      return [c[0] + sx * r[0] * this.girth(clamp(sy, -1, 1)), c[1] + sy * r[1]];
    }

    /** How squarely the surface at `s` faces us, from 1 (straight on) to -1 (behind). */
    facing(s) { return dot(unit([s[0] / this.r[0], s[1] / this.r[1], s[2] / this.r[2]]), this.frame.view); }

    horizon(angle) {
      const e1 = this.e1 || (this.e1 = unit(cross(this.pole, [0.03, 1, 0.02])));
      const e2 = this.e2 || (this.e2 = cross(this.pole, e1));
      return add([e1[0] * Math.cos(angle), e1[1] * Math.cos(angle), e1[2] * Math.cos(angle)], e2, Math.sin(angle));
    }

    /** The outline of the whole ball as we see it, run round the same way as a tube's, so that a tuft and its head make one shape. */
    silhouette(lift = 0) {
      const n = Math.max(24, Math.round((this.r[0] + this.r[1]) / 2.6));
      const rim = Array.from({ length: n }, (_, i) => this.frame.at(this.place(this.horizon((-i / n) * 2 * Math.PI), lift)));
      if (!this.taper || Math.abs(this.frame.view[1]) < 0.02) return rim;
      // Seen from above or below, a rice ball's broad base stands out past the horizon of the ellipsoid.
      for (const sy of [-0.6, -0.2, 0.3, 0.6, 0.8, 0.92]) for (let i = 0; i < 20; i++) {
        const round = Math.sqrt(1 - sy * sy), a = i * 18 * RAD;
        rim.push(this.frame.at(this.place([round * Math.sin(a), sy, round * Math.cos(a)], lift)));
      }
      return wound(hull(rim), -1);
    }

    /** How near to us the ball comes over a point of the picture, or -Infinity beside it. */
    depth([x, y]) {
      const o = this.frame.of([x, y, 0]), v = this.frame.view, { c, r } = this;
      let a = 0, b = 0, k = -1;
      for (let i = 0; i < 3; i++) { const p = (o[i] - c[i]) / r[i], q = v[i] / r[i]; a += q * q; b += p * q; k += p * p; }
      return b * b < a * k ? -Infinity : (Math.sqrt(b * b - a * k) - b) / a;
    }

    /**
     * The outline of what shows of this ball where it is sunk into `others`, as an ear is into the head: the
     * silhouette, and where they meet, that line. `over` lets it lie that much further over them.
     */
    showing(others, over = 0) {
      const shows = (p) => { const z = this.depth(p); return z > -Infinity && others.every((o) => o.depth(p) < z + over); };
      const [x, y] = this.frame.at(this.c), rim = this.silhouette();
      const seen = [0.96, 0.7, 0.4, 0].flatMap((k) => rim.map((p) => [mix(x, p[0], k), mix(y, p[1], k)])).filter(shows);
      if (!seen.length) return [];
      const middle = [0, 1].map((i) => seen.reduce((sum, p) => sum + p[i], 0) / seen.length);
      const far = (p) => Math.hypot(p[0] - middle[0], p[1] - middle[1]);
      const from = shows(middle) ? middle : seen.reduce((a, b) => (far(b) < far(a) ? b : a));
      return [rim.map((_, i) => {
        const angle = (i / rim.length) * 2 * Math.PI, ray = (d) => [from[0] + d * Math.cos(angle), from[1] + d * Math.sin(angle)];
        let inside = 0, step = 16;
        while (step > 0.2) if (shows(ray(inside + step))) inside += step; else step /= 2;
        return ray(inside);
      })];
    }

    /**
     * The visible part of a region, as closed outlines in view space. A region has `loops` of
     * { s, p } (where on the unit sphere, and the point in the ball's frame), `covers(s)` and
     * `place(s)`. With `far`, the part on the far side is returned instead, as seen through the ball.
     */
    clip(region, far = false) {
      const pole = far ? this.pole.map((v) => -v) : this.pole;
      const show = (p) => this.frame.at(p);
      const whole = [], runs = [];
      for (const loop of region.loops) {
        const d = loop.map(({ s }) => dot(s, pole)), n = loop.length;
        if (d.every((v) => v >= 0)) { whole.push(loop.map(({ p }) => show(p))); continue; }
        if (d.every((v) => v < 0)) continue;
        const crossing = (i, j) => {
          const t = d[i] / (d[i] - d[j]);
          const s = unit(mix3(loop[i].s, loop[j].s, t));
          return { p: mix3(loop[i].p, loop[j].p, t), angle: this.angleOf(s) };
        };
        for (let i = 0; i < n; i++) {
          if (!(d[(i + n - 1) % n] < 0 && d[i] >= 0)) continue;
          const start = crossing((i + n - 1) % n, i), points = [show(start.p)];
          let k = i;
          while (d[k % n] >= 0) { points.push(show(loop[k % n].p)); k++; }
          const end = crossing((k - 1) % n, k % n);
          points.push(show(end.p));
          runs.push({ points, ends: [start.angle, end.angle] });
        }
      }
      // What reaches the horizon is an outline, and a loop that lies whole within it is a hole: a ruff seen from below.
      const outer = runs.length ? this.join(region, runs) : region.covers(this.horizon(0.4)) ? [this.horizonArc(region, 0, 2 * Math.PI)] : [];
      return outer.length ? [...outer.map((l) => wound(l, 1)), ...whole.map((l) => wound(l, -1))] : whole.map((l, i) => wound(l, i ? -1 : 1));
    }

    angleOf(s) { this.horizon(0); return Math.atan2(dot(s, this.e2), dot(s, this.e1)); }

    horizonArc(region, from, to) {
      const n = Math.max(1, Math.ceil(Math.abs(to - from) / HORIZON_STEP));
      return Array.from({ length: n }, (_, i) => this.frame.at(region.place(this.horizon(mix(from, to, (i + 0.5) / n)))));
    }

    /** Closes the visible runs of a region's outline along the arcs of the horizon that it covers. */
    join(region, runs) {
      const TURN = 2 * Math.PI;
      const ends = runs.flatMap((run, r) => run.ends.map((angle, side) => ({ angle, run: r, side }))).sort((a, b) => a.angle - b.angle);
      const next = new Map(); // From one end of a run, along the horizon, to the end of a run.
      ends.forEach((a, i) => {
        const b = ends[(i + 1) % ends.length];
        const to = b.angle + (i + 1 === ends.length ? TURN : 0);
        if (!region.covers(this.horizon((a.angle + to) / 2))) return;
        next.set(`${a.run}:${a.side}`, { end: b, arc: [a.angle, to] });
        next.set(`${b.run}:${b.side}`, { end: a, arc: [to, a.angle] });
      });
      const used = new Set(), out = [];
      runs.forEach((_, first) => {
        if (used.has(first)) return;
        const loop = [];
        let run = first, forward = true;
        while (!used.has(run)) {
          used.add(run);
          loop.push(...(forward ? runs[run].points : runs[run].points.slice().reverse()));
          const hop = next.get(`${run}:${forward ? 1 : 0}`);
          if (!hop) break;
          loop.push(...this.horizonArc(region, ...hop.arc));
          run = hop.end.run;
          forward = hop.end.side === 0;
        }
        out.push(loop);
      });
      return out;
    }

    // ---- Regions

    /** A mark: an outline drawn in the front view, or, with `turn`, as seen from that many degrees round. */
    patch(mark, { flip = false, lift = 0 } = {}) {
      lift += 0.7; // Paint reaches a hair past the outline, so that no rim of the fur below shows round it.
      let points = outline(mark);
      if (flip) points = flipped(points);
      const turn = (mark.turn || 0) * (flip ? -1 : 1);
      const place = (s) => this.place(s, lift);
      const loop = points.map((p) => { const s = spin(this.under(p), turn); return { s, p: place(s) }; });
      return { loops: [loop], place, covers: (s) => inside(points, this.over(spin(s, -turn))) };
    }

    /** The visible runs of a line across the surface, as points in view space. A ring that stands off it, as a lens does, shows past the horizon. */
    stroke(mark, { flip = false, lift = 0 } = {}) {
      const ring = mark.shape === 'ring';
      let points = ring ? outline({ ...mark, shape: 'oval' }) : outlineOfLine(mark);
      if (ring) points = [...points, points[0]];
      if (flip) points = points.map(([x, y]) => [-x, y]);
      const turn = (mark.turn || 0) * (flip ? -1 : 1), runs = [];
      const radius = (this.r[0] + this.r[1] + this.r[2]) / 3, past = ring ? -Math.sqrt(1 - (radius / (radius + lift)) ** 2) : 0;
      let run = null;
      for (const p of points) {
        const s = spin(this.under(p), turn);
        if (dot(s, this.pole) < past) { run = null; continue; }
        if (!run) runs.push((run = []));
        run.push(this.frame.at(this.place(s, lift)));
      }
      return runs;
    }

    /**
     * A wrap: hair, a hem, a band. It lies between an upper and a lower edge, each a function of
     * longitude, and stands `proud` of the ball. Below the ball's equator it hangs like a curtain by
     * `skirt` (0 follows the ball, 1 falls straight), widening by `spread` for each unit it falls. The
     * tips of its locks stand out by `flare`. What hangs faces outwards and hardly down, so with `steep` (less than 1)
     * the far half of a ruff stays the far half seen from below, where the trunk comes out in front of it.
     */
    wrap({ hem, top = null, proud = 0, skirt = 0, flare = 0, spread = 0, steep = 1 }) {
      const { c, r } = this, ref = this.ref;
      const facing = (sy, a) => { const y = sy > 0 ? sy * steep : sy, round = Math.sqrt(1 - y * y); return [round * Math.sin(a), y, round * Math.cos(a)]; };
      const height = (s) => ref.c[1] + ref.r[1] * (s[1] > 0 ? Math.min(1, s[1] / steep) : s[1]);
      const point = (lon, y, tip = 0) => {
        const raw = (y - ref.c[1]) / ref.r[1], sy = clamp(raw, -1, 0.95), round = Math.sqrt(1 - sy * sy) * this.full(sy);
        const wide = this.widen(sy), hang = sy > 0 ? mix(round, 1, skirt) : round;
        const lift = proud * (sy > 0 ? 1 : round) + flare * tip * tip + spread * Math.max(0, y - ref.c[1]), a = lon * RAD;
        return {
          s: facing(sy, a),
          p: [
            c[0] + (r[0] * wide * hang + lift) * Math.sin(a),
            c[1] + r[1] * raw + proud * Math.min(0, sy),
            c[2] + (r[2] * hang + lift) * Math.cos(a),
          ],
        };
      };
      // Where a mark drawn in the front view falls on the cloth, `turn` degrees round, and back again.
      const reach = (y) => Math.max(1, point(90, y).p[0] - c[0]);
      const under = ([x, y], turn, lift) => {
        const at = point(turn + Math.asin(clamp(x / reach(y), -1, 1)) / RAD, y);
        return { s: at.s, p: add(at.p, [at.s[0], 0, at.s[2]], lift) };
      };
      const edges = [hem, top].filter((e) => e !== null).map(edge);
      const covers = (s) => {
        const lon = Math.atan2(s[0], s[2]) / RAD, y = height(s);
        return above(edges[0], lon, y) && !(edges[1] && above(edges[1], lon, y));
      };
      return {
        loops: edges.map((e) => e.map(([u, y, tip]) => point(u / LON_UNITS, y, tip))),
        place: (s) => point(Math.atan2(s[0], s[2]) / RAD, height(s)).p,
        covers,
        at: (lon, y) => point(lon, y),
        /** A mark on the cloth, as `patch` is on the ball. */
        patch(mark, { flip = false, lift = 0.7 } = {}) {
          const drawn = outline(mark), points = flip ? flipped(drawn) : drawn, turn = (mark.turn || 0) * (flip ? -1 : 1);
          const loop = points.map((p) => under(p, turn, lift));
          const unrolled = (s) => {
            const lon = Math.atan2(s[0], s[2]) - turn * RAD, y = height(s);
            return Math.cos(lon) > 0 && inside(points, [reach(y) * Math.sin(lon), y]);
          };
          return { loops: [loop], covers: unrolled, place: (s) => point(Math.atan2(s[0], s[2]) / RAD, height(s)).p };
        },
      };
    }
  }

  /** A closed outline run round one way or the other, so that a hole in a shape stays a hole. */
  const wound = (loop, way) => {
    let area = 0;
    loop.forEach(([x, y], i) => { const [u, v] = loop[(i + 1) % loop.length]; area += x * v - u * y; });
    return area * way < 0 ? loop.slice().reverse() : loop;
  };

  const outlineOfLine = (mark) => {
    const tilt = (mark.tilt || 0) * RAD, [x, y] = mark.at || [0, 0], c = Math.cos(tilt), s = Math.sin(tilt);
    return spline(mark.points, true).map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
  };

  /** Whether a point of the unrolled surface lies above an edge. */
  function above(e, lon, y) {
    const from = e[0][0], u = from + ((((lon * LON_UNITS - from) % (360 * LON_UNITS)) + 360 * LON_UNITS) % (360 * LON_UNITS));
    return inside([...e, [e[0][0] + 360 * LON_UNITS, e[0][1]], [e[0][0] + 360 * LON_UNITS, -1e4], [from, -1e4]], [u, y]);
  }

  const mirroredEnds = (list) => [...list.filter((p) => p[0] > 0.01).map(([lon, ...rest]) => [-lon, ...rest]).reverse(), ...list];
  /** The same for tips, whose notch belongs to the gap after them: the mirror of a gap lies before its tip. */
  const mirroredTips = (tips) => [...tips.map(([lon, y], i) => [-lon, y, i ? tips[i - 1][2] : undefined]).filter((p) => p[0] < -0.01).reverse(), ...tips];

  /**
   * An edge all the way round, as points [longitude units, y, how near a tip] from one longitude to the
   * same one a turn later. Written as a height, as { line: [[lon, y], ...] } (smooth), as
   * { tips: [[lon, y, notch?], ...], depth, back } (locks of hair, with the notch after each) or as
   * { n, front, back, depth } (n even spikes). `sym` mirrors what is given for lon >= 0.
   */
  function edge(e) {
    if (typeof e === 'number') return Array.from({ length: 72 }, (_, i) => [(-180 + i * 5) * LON_UNITS, e, 0]);
    if (e.line) {
      const l = (e.sym ? mirroredEnds(e.line) : e.line).map(([lon, y, c]) => [lon * LON_UNITS, y, c]);
      const turn = 360 * LON_UNITS, last = l[l.length - 1], first = l[0];
      const curve = spline([[last[0] - turn, last[1], last[2]], ...l, [first[0] + turn, first[1], first[2]]], true);
      return curve.filter((p) => p[0] >= first[0] - 1e-6 && p[0] < first[0] + turn - 1e-6).map(([u, y]) => [u, y, 0]);
    }
    const depth = e.depth ?? 14;
    let tips;
    if (e.n) {
      const drop = (lon) => mix(e.back, e.front, ((1 + Math.cos(lon * RAD)) / 2) ** 1.6);
      tips = Array.from({ length: e.n }, (_, i) => (i - (e.n - 1) / 2) * (360 / e.n)).map((lon) => [lon, drop(lon)]);
    } else {
      tips = e.sym ? mirroredTips(e.tips) : e.tips.slice();
      const from = tips[tips.length - 1][0], gap = tips[0][0] + 360 - from;
      const n = Math.max(0, Math.round(gap / 32) - 1);
      const behind = e.back ?? tips[tips.length - 1][1];
      for (let i = 1; i <= n; i++) tips.push([from + (gap * i) / (n + 1), behind]);
    }
    const notch = (a, b) => [(a[0] + b[0]) / 2, a[2] ?? Math.min(a[1], b[1]) - depth];
    const out = [];
    tips.forEach((tip, i) => {
      const last = tips[(i + tips.length - 1) % tips.length], after = tips[(i + 1) % tips.length];
      const a = notch([last[0] - (i === 0 ? 360 : 0), last[1], last[2]], tip);
      const b = notch(tip, [after[0] + (i === tips.length - 1 ? 360 : 0), after[1]]);
      const side = (n, from, to, rising) => quad(
        [from[0] * LON_UNITS, from[1]], [mix(n[0], tip[0], 0.06) * LON_UNITS, mix(n[1], tip[1], 0.62)], [to[0] * LON_UNITS, to[1]],
      ).map((p, k, all) => [p[0], p[1], rising ? k / all.length : 1 - k / all.length]);
      out.push(...side(a, a, tip, true), ...(e.soft ? [] : [[tip[0] * LON_UNITS, tip[1], 1]]), ...side(b, tip, b, false)); // The tip twice, which keeps it sharp.
    });
    return out;
  }

  PF.Ball = Ball;
})(globalThis.PhyFriends);
