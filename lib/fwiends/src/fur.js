/*
 * Fur: rows of locks that grow out of a solid, each a flame of fur with a sharp tip.
 *
 * A lock stands on its solid in head space, so it needs no rule for a turn: at the outline it shows as a point,
 * coming round to face us it foreshortens into the coat of its own color, and going behind it is hidden. None
 * grows on the front of a face, so a muzzle stays smooth from the side while the cheek, the nape and the back
 * of the head are shaggy. Terry is a plush toy: `fur: false` in his spec leaves all of this out. A friend whose
 * coat is its own, sleek or shaggy, says so part by part (`tuned`).
 */
(function (PF) {
  'use strict';
  const { RAD, add, dot, cross, unit, Frame, times } = PF.space;
  const { pt } = PF.contour;
  const DOWN = [0, 1, 0];
  const SUNK = 5; // How deep a lock is rooted.

  /** One lock as { d, box }, or null where it points at us; its path is wound as a tube's is: `r` half its width at the root, bowed outwards, its tip bent towards `drop`. */
  function lock(frame, root, dir, { len, r, drop = 0.1 }) {
    const at = (k, sag) => frame.at(add(add(root, dir, len * k), DOWN, len * sag));
    const a = at(0, 0), m = at(0.55, 0), t = at(1, drop);
    const dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy);
    if (d < 1) return null;
    const u = (-dy / d) * r, v = (dx / d) * r, p = (x, y) => pt([x, y]);
    return {
      d: `M${p(a[0] + u, a[1] + v)}Q${p(m[0] + u * 0.62, m[1] + v * 0.62)} ${p(t[0], t[1])}Q${p(m[0] - u * 0.62, m[1] - v * 0.62)} ${p(a[0] - u, a[1] - v)}Z`,
      box: [Math.min(a[0], m[0], t[0]) - r, Math.min(a[1], m[1], t[1]) - r, Math.max(a[0], m[0], t[0]) + r, Math.max(a[1], m[1], t[1]) + r],
    };
  }

  /**
   * The rows of one part of a coat as a friend wears them: the house's, none (`false`), rows of its own, or the
   * house's with `len` and `r` as multiples of theirs and `from`, `down`, `back` and `n` in place of theirs.
   */
  const tuned = (rows, own) => (own === false ? [] : Array.isArray(own) ? own : !own ? rows
    : rows.map((row) => ({ ...row, ...own, len: row.len * (own.len ?? 1), r: row.r * (own.r ?? 1) })));

  /**
   * The rows of a coat: { y, n, len, r, from, down }, with n locks a side between `from` degrees round and the back,
   * each row half a step on from the last, as shingles are. `at(lon, y)` is the surface they grow on, as
   * { s, p }: where on the unit sphere, and the point. Returns { s, root, dir, len, r }; the two sides are alike.
   */
  function coat(rows, at) {
    return rows.flatMap(({ y, n, len, r, from = 64, down = 0.4, back = 0.35 }, j) => {
      const step = (180 - from) / n;
      return times(n * 2, (k) => {
        const i = k >> 1, lon = (from + step * (i + (j % 2 ? 0.75 : 0.25))) * (k % 2 ? -1 : 1), a = lon * RAD;
        const { s, p } = at(lon, typeof y === 'function' ? y(lon) : y), dir = unit([Math.sin(a), down, Math.cos(a) - back]);
        const long = len * (1 + 0.18 * Math.sin(i * 2.4 + j * 1.7)); // No two neighbors alike.
        return { s, root: add(add(p, dir, -SUNK), s, -r * Math.hypot(...cross(dir, s))), dir, len: long + SUNK, r }; // One that lies along the surface is rooted deeper, so that its base never shows.
      });
    });
  }

  /**
   * The locks round a tail, which point along it: `n` in each ring from `from` on, as long and wide as the tail there
   * is thick, times `len` and `r`. None grows where it is thinner than `least`. Each is { t, tip, d }: its place along the tail,
   * its point in the picture and its path.
   */
  function plume(tube, frame, { from = 0.52, to = 0.9, rings = 4, n = 5, len: long = 1, r: broad = 1, least = 6 } = {}) {
    const out = [], flat = new Frame(), [x, z] = [0, 2].map((i) => frame.m.map((row) => row[i]));
    for (let j = 0; j < rings; j++) {
      const t = from + (to - from) * (j / Math.max(1, rings - 1)), { c, r, axis } = tube.at(t);
      if (r < least) continue;
      const e1 = unit(add(z, axis, -dot(z, axis))), e2 = unit(add(x, axis, -dot(x, axis)));
      for (let i = 0; i < n; i++) {
        const a = ((i + (j % 2) / 2) / n) * 2 * Math.PI, out3 = unit(add([e1[0] * Math.cos(a), e1[1] * Math.cos(a), e1[2] * Math.cos(a)], e2, Math.sin(a)));
        if (Math.abs(out3[2]) > 0.78) continue; // It lies within the outline.
        const root = add(c, out3, r * 0.72), dir = unit(add(axis, out3, 0.5)), len = r * long * (0.86 + 0.16 * Math.sin(i * 2.4 + j * 1.9));
        const one = lock(flat, root, dir, { len, r: r * 0.46 * broad, drop: 0 });
        if (one) out.push({ t, tip: add(root, dir, len), ...one });
      }
    }
    return out;
  }

  PF.fur = { lock, tuned, coat, plume };
})(globalThis.PhyFriends);
