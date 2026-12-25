/*
 * Sheets: ears, which are cups open to the front, and flat plates (wings, bows, brims).
 */
(function (PF) {
  'use strict';
  const { mix, add, dot, cross, unit, rotation, turn, times } = PF.space;
  const { hull, outline, flipped, thinned } = PF.contour;
  const ROWS = 9;

  /**
   * An ear: a half-cone standing on the head from `root` to `tip`, `w` wide at the root, open towards
   * `face` degrees outward, `cup` deep (as a share of its width). `round` runs from 0 (a triangle) to 1
   * (an oval), `crisp` straightens its sides to a sharp tip, `waist` narrows the root as a leaf's, and `bend` curves the tip outward.
   */
  class Ear {
    constructor(frame, side, e) {
      const { root, tip, w = 40, face = 18, cup = 0.5, round = 0.35, waist = 0, bend = 0, crisp = 0 } = e;
      Object.assign(this, { frame, side, e, half: w / 2, cup, round, waist, bend, crisp });
      this.root = root;
      const axis = add(tip, root, -1);
      this.h = Math.hypot(...axis);
      this.up = unit(axis);
      const open = turn(rotation({ yaw: face * side }), [0, 0, 1]);
      this.out = unit(add(open, this.up, -dot(open, this.up)));
      this.across = cross(this.up, this.out);
      if (this.across[0] * side < 0) this.across = this.across.map((v) => -v);
      this.open = dot(this.out, frame.view) > 0;
    }

    width(b) {
      const e = 1 + this.round, soft = Math.max(0, 1 - b ** e) ** (1 / e), straight = (1 - b) * (1 + 0.5 * b);
      return this.half * mix(soft, straight, this.crisp) * (1 - this.waist * (1 - b) ** 2);
    }

    /** A point of the ear: b from the root to the tip, x across (1 is outward), z behind the opening. */
    point(b, x, z = 0) {
      const { root, up, across, out } = this, k = this.h * b, w = x + this.bend * k * b;
      return this.frame.at([root[0] + up[0] * k + across[0] * w + out[0] * z, root[1] + up[1] * k + across[1] * w + out[1] * z, root[2] + up[2] * k + across[2] * w + out[2] * z]);
    }

    /** The whole ear between two heights, seen from here. */
    body(from = 0, to = 1, grow = 0) {
      const chunks = this.bend ? 4 : 1;
      return times(chunks, (c) => {
        const points = [];
        for (let j = 0; j <= ROWS; j++) {
          const b = mix(from, to, Math.sin((mix(c, c + 1, j / ROWS) / chunks) * Math.PI / 2));
          const w = this.width(b) + (b < 1 ? grow : 0);
          for (let k = 0; k <= 6; k++) {
            const a = (k / 6) * Math.PI;
            points.push(this.point(b, w * Math.cos(a), -w * this.cup * 2 * Math.sin(a)));
          }
        }
        return hull(points);
      });
    }

    /** The opening, inset by `inset` of its width, its top edge ending in `teeth` points; null when it faces away. */
    opening(inset = 0, from = 0, to = 1, teeth = 0) {
      if (!this.open) return null;
      const rows = times(ROWS + 1, (j) => mix(from, to, Math.sin((j / ROWS) * Math.PI / 2)));
      const at = (b, x) => this.point(b * (1 - inset * 0.7) + inset * 0.12, x * this.width(b) * (1 - inset));
      const top = [];
      for (let i = 1; i < teeth * 2; i++) {
        const x = i / teeth - 1, p = at(i % 2 ? to + 0.24 - 0.12 * Math.abs(x) : to + 0.02, x);
        top.push(p, p); // Twice, which keeps the point sharp.
      }
      return [...rows.map((b) => at(b, -1)), ...top, ...rows.map((b) => at(b, 1)).reverse()];
    }

    /** A flap folded over at `at` of the height: rows of points from the crease, which is round, to its tip. */
    flap({ at, drop, out = 8, forward = 14, spread = 1.05 }, from = 0) {
      const crease = this.width(at) * spread, points = [], ROLL = 0.24;
      for (let j = 0; j <= ROWS * 2; j++) {
        const c = mix(from || -ROLL, 1, j / (ROWS * 2)), w = crease * (c < 0 ? Math.sqrt(1 - (c / ROLL) ** 2) : Math.max(0, 1 - c ** 2.4) ** 0.6);
        const b = [0, 1, 2].map((i) => this.root[i] + this.up[i] * this.h * at + this.across[i] * this.bend * this.h * at * at);
        const center = [b[0] + out * this.side * c, b[1] + drop * c, b[2] + forward * Math.sin(Math.max(0, Math.min(1, c * 1.4)) * Math.PI / 2)];
        for (const x of [-w, w]) for (const z of [0, -4]) points.push(this.frame.at(add(add(center, this.across, x), this.out, z)));
      }
      return hull(points);
    }
  }

  /**
   * A flat plate: an outline placed at `at`, turned `face` degrees outward and leaning back by `lean`. It is `deep` from
   * front to back, so that from the front it is its outline and no more, and from the side it has an edge. What is
   * painted on such a plate has a `lift`, half as much, and lies on whichever side of it faces us.
   * Returns its near `face` and, where the `edge` shows, the outlines that make that up.
   */
  function plate(frame, spec, flip) {
    const side = flip ? -1 : 1;
    const { at: [x, y, z], face = 0, lean = 0, deep = 0, lift = deep / 2 } = spec;
    const r = rotation({ yaw: face * side, pitch: lean }), near = dot(turn(r, [0, 0, 1]), frame.view) < 0 ? -lift : lift;
    const points = outline({ ...spec, at: spec.offset || [0, 0] });
    const shown = (flip ? flipped(points) : points).map(([a, b]) => frame.at(add([x * side, y, z + near], turn(r, [a, b, 0]))));
    const back = frame.m.map((row) => -2 * near * row[2]), far = ([a, b]) => [a + back[0], b + back[1]];
    if (!deep || Math.hypot(back[0], back[1]) < 0.3) return { face: shown };
    // The far side, and what each stretch of the outline that faces one way sweeps over from there to the near one.
    const rim = thinned(shown).filter((p, i, all) => { const [x, y] = all[(i || all.length) - 1]; return Math.hypot(p[0] - x, p[1] - y) > 1e-6; }), n = rim.length;
    const edge = [rim.map(far)], way = (i) => { const p = rim[i % n], q = rim[(i + 1) % n]; return Math.sign((q[0] - p[0]) * back[1] - (q[1] - p[1]) * back[0]); };
    const first = Math.max(0, rim.findIndex((_, i) => way(i) !== way(i + n - 1)));
    for (let i = first, run = [rim[first]]; i < first + n; i++) {
      run.push(rim[(i + 1) % n]);
      if (way(i) === way(i + 1) && i < first + n - 1) continue;
      edge.push([...run, ...run.map(far).reverse()]);
      run = [rim[(i + 1) % n]];
    }
    return { face: shown, edge };
  }

  Object.assign(PF, { Ear, plate });
})(globalThis.PhyFriends);
