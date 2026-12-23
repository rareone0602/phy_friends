/*
 * Balls: the soft solids a friend is made of, and the colored regions that live on their surface.
 *
 * A ball is an ellipsoid with, on a head, cheeks, a jaw and a muzzle of its own, or a whole lower part: a second
 * ellipsoid grown together with the first, so that the face is two solids that meet at a bend. Everything painted on it
 * (a face mask, a stripe, hair, a hem) is a region of its surface, so a turn is one projection:
 * nothing is ever mirrored or redrawn, and what goes behind the horizon is cut there. The horizon of an
 * ellipsoid is a great circle; that of a sculpted head, whose snout stands out past it, is searched for.
 */
(function (PF) {
  'use strict';
  const { RAD, clamp, mix, mix3, smooth, add, dot, cross, unit, times } = PF.space;
  const { hull, inside, outline, flipped, spline, quad } = PF.contour;
  const HORIZON_STEP = 7 * RAD;
  const LON_UNITS = 1.4; // Units of outline per degree of longitude, for even sampling.
  const CHEEK = 0.42; // The height of the widest part of a face, as a share of the radius below the middle.
  const SNOUT = { out: 0.06, w: 0.32, h: 0.26, y: 0.36, blunt: 0 }; // What a `muzzle` given as an object leaves out.
  const LOWER = { out: 1.12, w: 0.7, h: 0.3, y: 0.5, k: 0.1, tuck: 0.06, chin: 1.6 }; // What a `lower` leaves out.
  const RIM_STEPS = 96, RIM_FROM = 40 * RAD, RIM_BY = 10 * RAD; // Where the horizon of a sculpted head is looked for,
  const RIM_AT = times(12, (i) => [Math.sin(RIM_FROM + i * RIM_BY), Math.cos(RIM_FROM + i * RIM_BY)]);
  const HANGS = 0.45; // How far up what hangs from a neck faces.
  const BEND_STEPS = 160; // and at how many angles on a head of two parts, whose outline turns a corner.
  // The search asks for some two thousand points of a head in every figure, so it works in plain numbers and leaves
  // each point here, in the ball's frame or as it shows in the picture, out from the ball's middle.
  const P = new Float64Array(3);

  const spin = (s, degrees) => {
    const c = Math.cos(degrees * RAD), k = Math.sin(degrees * RAD);
    return [s[0] * c + s[2] * k, s[1], -s[0] * k + s[2] * c];
  };

  const CELLS = 512;
  const read = (table, y) => { const x = (y + 1) * (CELLS / 2), i = x < 0 ? 0 : x > CELLS ? CELLS : x | 0; return table[i] + (table[i + 1] - table[i]) * (x - i); };

  /** The greater of two sizes, rounded where they are within `k` of one another. */
  const blend = (a, b, k) => { const near = k - Math.abs(a - b); return Math.max(a, b) + (k > 0 && near > 0 ? (near * near) / (4 * k) : 0); };

  class Ball {
    /**
     * `ref` is the ball a spec's coordinates were written for, where a pose has since moved this one. `taper` narrows
     * it towards the top, a rice ball's shoulders, and `flat` squares off its lower half, so that it sits broad.
     * `cheeks` widen it at `cheekY`, `jaw` narrows it from there down, or with less than 0 fills it out, and `muzzle`
     * is how far the nose stands out, as a share of the depth, or a whole snout as
     * { out, w, h, y, blunt }, half as wide and as high as `w` and `h` say and `blunt` from a cone (0) to a box (1).
     * `lower` is the second solid of a head of two, { out, w, h, y, k, tuck, chin }: its radii `w`, `h` and `out` are
     * shares of the head's, `y` is the height of its middle, `k` how softly the two meet, `tuck` how far the cranium
     * draws in above it, and `chin` how full it is from its middle down to the chin (2 is round).
     * What is laid out on its surface turns with it, so `kept`, a map, holds that for the next ball of the same shape.
     */
    constructor(frame, { c, r, cheeks = 0, cheekY = CHEEK, jaw = 0, muzzle = 0, taper = 0, flat = 0, lower = null, ref = null }, kept = new Map()) {
      const snout = typeof muzzle === 'object' && muzzle ? { ...SNOUT, ...muzzle } : null;
      Object.assign(this, { kept, frame, c, r, cheeks, cheekY, jaw, snout, muzzle: snout ? snout.out : muzzle || 0, taper, flat, lower: lower && { ...LOWER, ...lower }, ref: ref || { c, r } });
      this.sculpted = Boolean(snout || lower || jaw || cheekY !== CHEEK || (muzzle && taper) || muzzle > 0.1);
      this.rimSteps = lower ? BEND_STEPS : RIM_STEPS;
      this.table = null;
      if (this.sculpted) { if (!kept.has('table')) kept.set('table', this.tabled()); this.table = kept.get('table'); }
      const w = frame.view;
      this.pole = unit([w[0] / r[0], w[1] / r[1], w[2] / r[2]]);
      this.e1 = unit(cross(this.pole, [0.03, 1, 0.02])); // Two axes across it, from which angles round it are counted.
      this.e2 = cross(this.pole, this.e1);
    }

    /** How much wider than an ellipsoid the ball is at a height: chibi heads are widest at the cheeks. */
    widen(sy) {
      const up = (sy - this.cheekY) / 0.42;
      let wide = this.cheeks ? 1 + this.cheeks * Math.exp(-up * up) : 1;
      if (this.taper) wide *= 1 - this.taper * Math.max(0, (1 - sy) / 2) ** 1.6;
      return this.jaw ? wide * (1 - this.jaw * this.below(sy)) : wide;
    }

    /** How far down the jaw a height is: 0 at the cheeks and above, 1 at the chin. */
    below(sy) { return smooth(this.cheekY - CHEEK, 1, sy); }

    /** How much of its depth the ball has at a height: a jaw draws in, or fills out, from the side too, by half as much. */
    deep(sy) { return this.jaw ? 1 - 0.5 * this.jaw * this.below(sy) : 1; }

    /** How much fuller than round the lower half is at a height. */
    full(sy) {
      if (!this.flat || sy <= 0) return 1;
      const a = Math.min(sy, 0.985), n = 2 + this.flat;
      return (1 - a ** n) ** (1 / n) / Math.sqrt(1 - a * a);
    }
    /** How wide the ball is at a height, as a share of an ellipsoid. A sculpted head, which is asked for it all the time, has it in a table. */
    girth(sy) { return this.table ? read(this.table.girth, sy) : this.measured(sy); }
    measured(sy) {
      const wide = this.widen(sy) * this.full(sy), round = this.lower ? Math.sqrt(1 - sy * sy) : 0;
      return round > 1e-3 ? blend(wide * round, this.lower.w * this.bulge(0, sy), this.lower.k * round) / round : wide;
    }

    /** What of a sculpted head goes by the height alone, at `CELLS` heights. */
    tabled() {
      const at = (f) => Float64Array.from({ length: CELLS + 2 }, (_, i) => f(Math.min(1, (2 * i) / CELLS - 1)));
      return { girth: at((y) => this.measured(y)), top: at((y) => this.deep(y) * (this.lower ? 1 - this.tucked(y) : 1)) };
    }

    /** How much the cranium of a head of two parts has drawn in at a height, as it closes above the lower one. */
    tucked(sy) { const { y, h, tuck } = this.lower, seam = y - h * 0.8; return tuck * smooth(seam - 0.4, seam, sy) * (1 - smooth(y, 1, sy)); }

    /**
     * How much of its radius the lower part has at a place of the front view, given in shares of the head's radii: 0
     * beside it. Its upper half is `h` high, and its lower half runs back to the chin of the head, whatever its height.
     */
    bulge(x, y) {
      const { w, h, y: middle, chin } = this.lower, n = y > middle ? chin : 2, across = x / w, down = Math.abs((y - middle) / (y > middle ? 1 - middle : h));
      const left = 1 - across * across - (n === 2 ? down * down : down ** n);
      return left <= 0 ? 0 : n === 2 ? Math.sqrt(left) : left ** (1 / n);
    }

    /** The depth of the front of a head of two parts, as a share of its radius. */
    front(x, y, z, wide) {
      const top = read(this.table.top, y) * z;
      return mix(top, blend(top, this.lower.out * this.bulge(x * wide, y), this.lower.k), smooth(0, 0.3, z)); // The sides are the head's own.
    }

    /** Leaves in P how far from the middle the surface is over a point of the unit sphere, lifted by `lift` units. */
    out(x, y, z, lift) {
      const { r, snout } = this, wide = this.girth(y);
      let nose = 0;
      if (snout && z > 0) nose = snout.out * Math.exp(-(((x / snout.w) ** 2 + ((y - snout.y) / snout.h) ** 2) ** (1 + snout.blunt))) * z;
      else if (this.muzzle && z > 0) nose = this.muzzle * Math.exp(-(x * x) / 0.1 - ((y - 0.36) ** 2) / 0.07) * z;
      P[0] = (r[0] * wide + lift) * x;
      P[1] = (r[1] + lift) * y;
      P[2] = (this.lower && z > 0 ? r[2] * this.front(x, y, z, wide) + lift * z : (r[2] * this.deep(y) + lift) * z) + r[2] * nose;
    }

    /** The point of the surface over a point of the unit sphere, lifted by `lift` units. */
    place(s, lift = 0) {
      this.out(s[0], s[1], s[2], lift);
      const { c } = this;
      return [c[0] + P[0], c[1] + P[1], c[2] + P[2]];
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
    facing(s) {
      if (!this.sculpted) return dot(unit([s[0] / this.r[0], s[1] / this.r[1], s[2] / this.r[2]]), this.frame.view);
      return dot(this.normal(s), this.frame.view); // The flank of a snout leans its own way.
    }

    /** Which way the surface of a sculpted head leans at `s`. */
    normal(s) {
      const a = unit(cross(s, Math.abs(s[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = cross(s, a), p = this.place(s);
      const [u, v] = [a, b].map((way) => add(this.place(unit(add(s, way, 0.01))), p, -1));
      return unit(cross(u, v));
    }

    /** The horizon of the ellipsoid, `angle` round the pole that faces us. */
    circle(angle) {
      const { e1, e2 } = this, c = Math.cos(angle), s = Math.sin(angle);
      return [e1[0] * c + e2[0] * s, e1[1] * c + e2[1] * s, e1[2] * c + e2[2] * s];
    }

    /**
     * How near the pole the horizon lies at an angle round it, as a cosine: 0 on an ellipsoid. On a sculpted head it is
     * where the way from the pole to the far side shows furthest out, so a snout that stands past the cheek is its outline.
     */
    rim(angle) {
      if (!this.sculpted) return 0;
      const n = this.rimSteps;
      if (!this.rims) {
        const best = []; // The places looked at go by tens of degrees, and at every fourth angle: the others begin from the better of the two beside them.
        for (let i = 0; i < n; i += 4) best[i] = this.furthest((i / n) * 2 * Math.PI);
        this.rims = times(n, (i) => {
          const angle = (i / n) * 2 * Math.PI, c = Math.cos(angle), s = Math.sin(angle), a = best[i - (i % 4)], b = best[(i - (i % 4) + 4) % n];
          let from = a;
          if (a !== b && i % 4) { const reach = (t) => { this.along(c, s, Math.sin(t), Math.cos(t)); return P[0] * P[0] + P[1] * P[1]; }; if (reach(b) > reach(a)) from = b; }
          from = this.climb(c, s, from, RIM_BY / 2);
          return Math.cos(this.lower ? from : this.climb(c, s, from, RIM_BY / 8)); // That of two parts is looked for again, below.
        });
        if (this.lower) this.rims = this.squared(this.rims);
      }
      const x = (((angle / (2 * Math.PI)) % 1) + 1) % 1 * n, i = Math.floor(x) % n;
      return mix(this.rims[i], this.rims[(i + 1) % n], x - Math.floor(x));
    }

    /** Which of a few ways round from the pole shows furthest out at an angle. */
    furthest(angle) {
      const c = Math.cos(angle), s = Math.sin(angle);
      let best = 0, far = -1;
      for (let i = 0; i < RIM_AT.length; i++) { this.along(c, s, RIM_AT[i][0], RIM_AT[i][1]); const d = P[0] * P[0] + P[1] * P[1]; if (d > far) { far = d; best = i; } }
      return RIM_FROM + best * RIM_BY;
    }

    /** Leaves in P where a point shows that is `t` round from the pole (as `sin` and `cos`) at an angle (as `c` and `s`). */
    along(c, s, sin, cos) {
      const { pole, e1, e2 } = this, a = this.frame.m[0], b = this.frame.m[1], u = c * sin, v = s * sin;
      this.out(e1[0] * u + e2[0] * v + pole[0] * cos, e1[1] * u + e2[1] * v + pole[1] * cos, e1[2] * u + e2[2] * v + pole[2] * cos, 0);
      const x = a[0] * P[0] + a[1] * P[1] + a[2] * P[2];
      P[1] = b[0] * P[0] + b[1] * P[1] + b[2] * P[2];
      P[0] = x;
    }

    /**
     * The way round from the pole, near `t`, that shows furthest out: from the middle, or, given `x` and `y`, that way.
     * It is the top of the curve through three places `step` apart, or the higher end of them.
     */
    climb(c, s, t, step, x = null, y = null) {
      const reach = (to) => { this.along(c, s, Math.sin(to), Math.cos(to)); return x === null ? Math.sqrt(P[0] * P[0] + P[1] * P[1]) : P[0] * x + P[1] * y; };
      const before = reach(t - step), here = reach(t), after = reach(t + step), bow = before + after - 2 * here;
      if (here < before || here < after || bow > -1e-9) return before > after ? t - step : after > here ? t + step : t;
      return t + (step * (before - after)) / (2 * bow);
    }

    /** The same horizon, taken square to the outline it draws and not out from its middle: a bend runs nearly along the way out. */
    squared(rims) {
      const n = rims.length, x = [], y = [], angle = (i) => (i / n) * 2 * Math.PI;
      rims.forEach((near, i) => { this.along(Math.cos(angle(i)), Math.sin(angle(i)), Math.sqrt(1 - near * near), near); x.push(P[0]); y.push(P[1]); });
      return rims.map((near, i) => {
        const a = (i + n - 1) % n, b = (i + 1) % n, u = y[b] - y[a], v = x[a] - x[b], c = Math.cos(angle(i)), s = Math.sin(angle(i));
        if (Math.abs(x[i] * u + y[i] * v) > 0.995 * Math.sqrt((x[i] * x[i] + y[i] * y[i]) * (u * u + v * v))) return near; // The way out is square to it already.
        return Math.cos(this.climb(c, s, this.climb(c, s, Math.acos(near), 0.12, u, v), 0.03, u, v));
      });
    }

    /** The horizon, `angle` round the pole. What lies `round` the ball, as hair does, keeps the ellipsoid's. */
    horizon(angle, round = false) {
      const s = this.circle(angle), near = round ? 0 : this.rim(angle), out = Math.sqrt(1 - near * near);
      return near ? add([s[0] * out, s[1] * out, s[2] * out], this.pole, near) : s;
    }

    /** How far a point of the unit sphere is on our side of the horizon; less than 0 is behind it. */
    ahead(s, round = false) { return dot(s, this.pole) - (this.sculpted && !round ? this.rim(this.angleOf(s)) : 0); }

    /** The outline of the whole ball as we see it, run round the same way as a tube's, so that a tuft and its head make one shape. */
    silhouette(lift = 0) {
      const n = this.sculpted ? this.rimSteps : Math.max(24, Math.round((this.r[0] + this.r[1]) / 2.6));
      const rim = times(n, (i) => this.frame.at(this.place(this.horizon((-i / n) * 2 * Math.PI), lift)));
      if (this.sculpted || !this.taper || Math.abs(this.frame.view[1]) < 0.02) return rim;
      // Seen from above or below, a rice ball's broad base stands out past the horizon of the ellipsoid.
      for (const sy of [-0.6, -0.2, 0.3, 0.6, 0.8, 0.92]) for (let i = 0; i < 20; i++) {
        const round = Math.sqrt(1 - sy * sy), a = i * 18 * RAD;
        rim.push(this.frame.at(this.place([round * Math.sin(a), sy, round * Math.cos(a)], lift)));
      }
      return wound(hull(rim), -1);
    }

    /** How near to us the ball comes over a point of the picture, or -Infinity beside it. */
    depth([x, y]) {
      const { c, r, frame: { m: [e, f, v], t } } = this;
      let a = 0, b = 0, k = -1;
      for (let i = 0; i < 3; i++) { const p = (e[i] * (x - t[0]) + f[i] * (y - t[1]) - v[i] * t[2] - c[i]) / r[i], q = v[i] / r[i]; a += q * q; b += p * q; k += p * p; }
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
     * `place(s)`, and is `round` the ball rather than on it if it is a wrap. With `far`, the part on the
     * far side is returned instead, as seen through the ball.
     */
    clip(region, far = false) {
      const show = (p) => this.frame.at(p);
      const whole = [], runs = [];
      for (const loop of region.loops) {
        const d = loop.map(({ s }) => (far ? -1 : 1) * this.ahead(s, region.round)), n = loop.length;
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
      const outer = runs.length ? this.join(region, runs) : region.covers(this.horizon(0.4, region.round)) ? [this.horizonArc(region, 0, 2 * Math.PI)] : [];
      return outer.length ? [...outer.map((l) => wound(l, 1)), ...whole.map((l) => wound(l, -1))] : whole.map((l, i) => wound(l, i ? -1 : 1));
    }

    angleOf(s) { return Math.atan2(dot(s, this.e2), dot(s, this.e1)); }

    horizonArc(region, from, to) {
      const n = Math.max(1, Math.ceil(Math.abs(to - from) / (this.lower ? (2 * Math.PI) / BEND_STEPS : HORIZON_STEP)));
      return times(n, (i) => this.frame.at(region.place(this.horizon(mix(from, to, (i + 0.5) / n), region.round))));
    }

    /** Closes the visible runs of a region's outline along the arcs of the horizon that it covers. */
    join(region, runs) {
      const TURN = 2 * Math.PI;
      const ends = runs.flatMap((run, r) => run.ends.map((angle, side) => ({ angle, run: r, side }))).sort((a, b) => a.angle - b.angle);
      const next = new Map(); // From one end of a run, along the horizon, to the end of a run.
      const until = (i) => (i + 1 < ends.length ? ends[i + 1].angle : ends[0].angle + TURN), long = ends.map(({ angle }, i) => until(i) - angle), widest = long.indexOf(Math.max(...long));
      const covered = region.covers(this.horizon(ends[widest].angle + long[widest] / 2, region.round)); // Each end is a crossing, so every other arc is covered. The widest is the surest to say which.
      ends.forEach((a, i) => {
        const b = ends[(i + 1) % ends.length], to = until(i);
        if (((i - widest) % 2 === 0) !== covered) return;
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

    /** The visible runs of a line across the surface, as points in view space. A ring that stands off it is a lens: it is flat, and shows past the horizon. */
    stroke(mark, { flip = false, lift = 0 } = {}) {
      const ring = mark.shape === 'ring';
      let points = ring ? outline({ ...mark, shape: 'oval' }) : outlineOfLine(mark);
      if (ring) points = [...points, points[0]];
      if (flip) points = points.map(([x, y]) => [-x, y]);
      const turn = (mark.turn || 0) * (flip ? -1 : 1), runs = [];
      const radius = (this.r[0] + this.r[1] + this.r[2]) / 3, past = ring ? -Math.sqrt(1 - (radius / (radius + lift)) ** 2) : 0;
      const over = (p) => this.place(spin(this.under(p), turn), lift);
      let run = null, set = over;
      if (ring && lift) {
        const x = flip ? -mark.at[0] : mark.at[0], y = mark.at[1], [w, h] = mark.size, [l, r, t, b] = [[x - w / 2, y], [x + w / 2, y], [x, y - h / 2], [x, y + h / 2]].map(over);
        set = (p) => l.map((_, i) => (l[i] + r[i] + t[i] + b[i]) / 4 + ((p[0] - x) / w) * (r[i] - l[i]) + ((p[1] - y) / h) * (b[i] - t[i]));
      }
      for (const p of points) {
        const s = spin(this.under(p), turn);
        if (this.ahead(s) < past) { run = null; continue; }
        if (!run) runs.push((run = []));
        run.push(this.frame.at(set(p)));
      }
      return runs;
    }

    /**
     * A wrap: hair, a hem, a band. It lies between an upper and a lower edge, each a function of
     * longitude, and stands `proud` of the ball. Below the ball's equator it hangs like a curtain by
     * `skirt` (0 follows the ball, 1 falls straight), widening by `spread` for each unit it falls. The
     * tips of its locks stand out by `flare`. What hangs from the neck faces outwards and up, and with `steep` (less than 1)
     * hardly less so at its hem: seen from below, all but the front of a ruff lies behind the trunk that comes out of it.
     */
    wrap({ hem, top = null, proud = 0, skirt = 0, flare = 0, spread = 0, steep = 1 }) {
      const { c, r } = this, ref = this.ref;
      const up = steep < 1 ? HANGS : 0;
      const facing = (sy, a) => { const y = sy * (sy > 0 ? steep : 1 - up) - up, round = Math.sqrt(1 - y * y); return [round * Math.sin(a), y, round * Math.cos(a)]; };
      const height = (s) => { const y = s[1] + up; return ref.c[1] + ref.r[1] * (y <= 0 ? y / (1 - up) : up && y > steep ? Infinity : Math.min(1, y / steep)); }; // What faces further down than it does is below its hem.
      const point = (lon, y, tip = 0) => {
        const raw = (y - ref.c[1]) / ref.r[1], sy = clamp(raw, -1, 0.95), round = Math.sqrt(1 - sy * sy) * this.full(sy);
        const wide = this.widen(sy), hang = sy > 0 ? mix(round, 1, skirt) : round;
        const lift = proud * (sy > 0 ? 1 : round) + flare * tip * tip + spread * Math.max(0, y - ref.c[1]), a = lon * RAD;
        return {
          s: facing(sy, a),
          p: [
            c[0] + (r[0] * wide * hang + lift) * Math.sin(a),
            c[1] + r[1] * raw + proud * Math.min(0, sy),
            c[2] + (r[2] * this.deep(sy) * hang + lift) * Math.cos(a),
          ],
        };
      };
      // Where a mark drawn in the front view falls on the cloth, `turn` degrees round, and back again.
      const reach = (y) => Math.max(1, point(90, y).p[0] - c[0]);
      const under = ([x, y], turn, lift) => {
        const at = point(turn + Math.asin(clamp(x / reach(y), -1, 1)) / RAD, y);
        return { s: at.s, p: add(at.p, [at.s[0], 0, at.s[2]], lift) };
      };
      const edges = [hem, top].filter((e) => e !== null).map(edge), [low, high] = edges.map(raised);
      const covers = (s) => {
        const lon = Math.atan2(s[0], s[2]) / RAD, y = height(s);
        return above(low, lon, y) && !(high && above(high, lon, y));
      };
      return {
        round: true,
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
          return { round: true, loops: [loop], covers: unrolled, place: (s) => point(Math.atan2(s[0], s[2]) / RAD, height(s)).p };
        },
      };
    }
  }

  /** A closed outline run round one way or the other, so that a hole in a shape stays a hole. */
  const wound = (loop, way) => {
    let area = 0;
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) area += loop[j][0] * loop[i][1] - loop[i][0] * loop[j][1];
    return area * way < 0 ? loop.slice().reverse() : loop;
  };

  const outlineOfLine = (mark) => {
    const tilt = (mark.tilt || 0) * RAD, [x, y] = mark.at || [0, 0], c = Math.cos(tilt), s = Math.sin(tilt);
    return spline(mark.points, true).map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
  };

  const ROUND = 360 * LON_UNITS;
  /** All of the unrolled surface that lies above an edge, as a polygon. */
  const raised = (e) => [...e, [e[0][0] + ROUND, e[0][1]], [e[0][0] + ROUND, -1e4], [e[0][0], -1e4]];
  /** Whether a point of the unrolled surface lies in it. */
  function above(polygon, lon, y) {
    const from = polygon[0][0];
    return inside(polygon, [from + ((((lon * LON_UNITS - from) % ROUND) + ROUND) % ROUND), y]);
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
    if (typeof e === 'number') return times(72, (i) => [(-180 + i * 5) * LON_UNITS, e, 0]);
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
      tips = times(e.n, (i) => (i - (e.n - 1) / 2) * (360 / e.n)).map((lon) => [lon, drop(lon)]);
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

  PF.Ball = Object.assign(Ball, { HANGS });
})(globalThis.PhyFriends);
