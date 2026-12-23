/*
 * Order: what covers what. Everything drawn is a list of layers, each the picture of one solid or of what lies on one,
 * and each knows how near to us it is over any point of the picture.
 *
 *   PhyFriends.order.sorted(layers)            back to front
 *   PhyFriends.order.among(figure, things)     the items of a figure, and of what it holds, back to front
 *
 * A layer is { body, box, depth(x, y) }. Layers of one `body` (a head and all that is on it, a trunk and its clothes)
 * grow out of one another, so they come in the order they were built in and keep it. Two layers of different
 * bodies, or a limb and the paw at its end, are compared where their pictures overlap, and the nearer covers the other. The same holds for the layers of two
 * figures, so a string may lie over an arm and under the paw at the end of it.
 */
(function (PF) {
  'use strict';
  const { clamp } = PF.space;
  const GRID = 5, COARSE = 3, SMALL = 900; // Two layers are compared at so many places across and down what they share of the picture, and at fewer if that is less than SMALL square units.
  const SURE = 12; // Units by which one has to be nearer, on average, to go against the order they were given in.
  const WHOLE = 1e6; // At stake where the order is that of whole bodies.
  const CLEAR = 24; // Units past that from which on there is no doubt at all.
  const MOST = SURE + CLEAR; // No one place counts for more units than this, so none that comes or goes at an edge turns the order over by itself.

  // How near a solid is over a point of the picture: `depth(x, y)`, or -Infinity beside it.

  /** An ellipsoid of a frame, `by` units larger. One that is `hollow` is the far side alone. */
  function ellipsoid({ m: [e, f, v], t }, { c, r }, by = 0, hollow = false) {
    const s = r.map((k) => 1 / (k + by)), [q, u, w] = [v, e, f].map((row) => row.map((k, i) => k * s[i])), o = c.map((k, i) => (e[i] * t[0] + f[i] * t[1] + v[i] * t[2] + k) * s[i]), a = q[0] * q[0] + q[1] * q[1] + q[2] * q[2];
    return (x, y) => {
      const i = u[0] * x + w[0] * y - o[0], j = u[1] * x + w[1] * y - o[1], k = u[2] * x + w[2] * y - o[2], b = i * q[0] + j * q[1] + k * q[2], under = b * b - a * (i * i + j * j + k * k - 1);
      return under < 0 ? -Infinity : ((hollow ? -Math.sqrt(under) : Math.sqrt(under)) - b) / a;
    };
  }

  /** A row of balls, [x, y, z, radius] in the picture, such as those along a limb. One that is flat has how `deep` it is as a fifth. */
  const balls = (list) => {
    const all = Float64Array.from(list.flatMap(([x, y, z, r, deep = r]) => [x, y, z, 1 / (r * r), deep]));
    return (x, y) => {
      let near = -Infinity;
      for (let i = 0; i < all.length; i += 5) {
        const dx = x - all[i], dy = y - all[i + 1], left = 1 - (dx * dx + dy * dy) * all[i + 3];
        if (left <= 0) continue;
        near = Math.max(near, all[i + 2] + all[i + 4] * Math.sqrt(left));
      }
      return near;
    };
  };

  /** A flat outline of points in the picture: its plane, over all of the outline's box. */
  function flat(points) {
    const c = [0, 1, 2].map((i) => points.reduce((sum, p) => sum + p[i], 0) / points.length);
    let xx = 1, yy = 1, xy = 0, xz = 0, yz = 0; // Seen edge on, it is as near as its middle.
    for (const p of points) { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2]; xx += x * x; yy += y * y; xy += x * y; xz += x * z; yz += y * z; }
    const by = xx * yy - xy * xy, u = (xz * yy - yz * xy) / by, v = (yz * xx - xz * xy) / by;
    return (x, y) => c[2] + u * (x - c[0]) + v * (y - c[1]);
  }

  /** A box about the middle `c`, with half of each of its sides, as [x, y, z] in the picture. */
  function slab(c, [a, b, d]) {
    const { cross, dot } = PF.space, faces = [cross(b, d), cross(d, a), cross(a, b)], of = dot(a, faces[0]) || 1e-9;
    return (x, y) => {
      let near = Infinity, back = -Infinity;
      for (const [u, v, w] of faces) { // Between two faces of a pair a line towards us is within the box, and goes along them if it is square to neither.
        const at = (u * (x - c[0]) + v * (y - c[1]) - w * c[2]) / of, by = w / of;
        if (Math.abs(by) < 1e-9) { if (Math.abs(at) > 1) return -Infinity; continue; }
        near = Math.min(near, Math.max((1 - at) / by, (-1 - at) / by)); back = Math.max(back, Math.min((1 - at) / by, (-1 - at) / by));
      }
      return near < back ? -Infinity : near;
    };
  }

  /** Two solids grown together. */
  const both = (one, other) => (x, y) => Math.max(one(x, y), other(x, y));

  const meet = (a, b) => a.box[0] + 1 < b.box[2] && b.box[0] + 1 < a.box[2] && a.box[1] + 1 < b.box[3] && b.box[1] + 1 < a.box[3];

  /**
   * How much nearer `a` is than `b` where both are, on average, and how much of the picture that is, as { by, area }; null where they
   * do not meet. The root of a limb, sunk into the trunk, counts like the rest of it: without it the few places round it would decide, and
   * the order would jump as each of them came and went.
   */
  function ahead(a, b) {
    if (!a.depth || !b.depth || !meet(a, b)) return null;
    const left = Math.max(a.box[0], b.box[0]), top = Math.max(a.box[1], b.box[1]), wide = Math.min(a.box[2], b.box[2]) - left, tall = Math.min(a.box[3], b.box[3]) - top;
    const grid = wide * tall < SMALL ? COARSE : GRID;
    let sum = 0, n = 0;
    for (let i = 0; i < grid; i++) for (let j = 0; j < grid; j++) {
      const x = left + ((i + 0.5) / grid) * wide, y = top + ((j + 0.5) / grid) * tall, p = a.depth(x, y);
      if (p === -Infinity) continue;
      const q = b.depth(x, y);
      if (q > -Infinity) { sum += clamp(p - q, -MOST, MOST); n++; }
    }
    return n ? { by: sum / n, area: (n / grid / grid) * wide * tall } : null;
  }

  /**
   * The layers back to front. They are given in the order they have where nothing tells them apart. What lies `apart` from a body, as
   * a tail does from a head, is before all of it or behind all of it, and goes before it with the body that it `goes` with: the layer that is the `whole` of each says.
   * Which of two goes over the other is settled for the pairs one after another, by how much of the picture is at stake and how clear
   * the difference is, and one that would go against those before it is dropped. So what is in doubt gives way, and nothing else moves with it.
   */
  function sorted(layers) {
    const wholes = new Map(), pairs = []; // Each pair as [what is at stake, the lower, the upper].
    for (const layer of layers) if (layer.whole) wholes.set(layer.body, layer);
    layers.forEach((layer, j) => {
      for (let i = 0; i < j; i++) {
        const low = layers[i];
        if (!meet(low, layer)) continue;
        const sure = low.body === layer.body && !layer.rooted ? Infinity : surely(layer, low, wholes);
        pairs.push(sure < 0 ? [-sure, j, i] : [sure, i, j]);
      }
    });
    pairs.sort((a, b) => b[0] - a[0]);
    const words = Math.ceil(layers.length / 32), under = layers.map(() => new Uint32Array(words)), has = (j, i) => under[j][i >> 5] & (1 << (i & 31)); // All that lies under each, directly or not.
    for (const [, i, j] of pairs) {
      if (has(j, i) || has(i, j)) continue;
      for (let k = 0; k < layers.length; k++) if (k === j || has(k, j)) {
        for (let w = 0; w < words; w++) under[k][w] |= under[i][w];
        under[k][i >> 5] |= 1 << (i & 31);
      }
    }
    const height = under.map((row, j) => { let n = 0; for (let i = 0; i < layers.length; i++) if (has(j, i)) n++; return n; }); // More lies under a layer than under any of those.
    return layers.map((_, j) => j).sort((a, b) => height[a] - height[b] || a - b).map((j) => layers[j]);
  }

  /** How surely a layer goes over a `low` one of another body, which was given before it: what is at stake, below 0 where it goes under it. */
  function surely(layer, low, wholes) {
    const one = layer.apart === low.body ? layer : low.apart === layer.body ? low : null, its = one && wholes.get(one.apart);
    if (its) {
      const other = one === layer ? low : layer, shared = other.key < its.key ? ahead(one, other)?.area || 0 : WHOLE; // The layers under the whole are on the far side of it.
      one.first ??= !(ahead(one, its)?.by > SURE || ahead(wholes.get(one.goes), its)?.by > SURE);
      return one.first !== (one === layer) ? shared : -shared;
    }
    const found = ahead(layer, low), limb = low.rooted !== layer.rooted && (low.rooted ? layer : low).body === 'trunk'; // A limb grows out of its trunk, and is seldom clear of it.
    return found ? found.area * clamp((found.by + SURE * (limb ? 2 : 1)) / CLEAR, -1, 1) : 0;
  }

  /**
   * The items of a figure with what it holds drawn among them. Each thing is { figure, place, at: [x, y, z], scale: [across, down, deep] }: where the
   * thing's own space lies in the figure's, and the name of the part that holds it. That part covers it where neither is clearly nearer, as a paw does a string.
   */
  function among({ items, layers }, things) {
    const stretches = (list, from) => { let n = 0; return list.map((layer) => ({ ...layer, items: from.slice(n, n += layer.n) })); };
    const own = stretches(layers, items).map((layer) => ({ ...layer, body: 'holder' })), given = own.slice();
    things.forEach(({ figure, place, at: [x, y, z], scale: [across, down, deep] }, i) => {
      const by = `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${across.toFixed(4)} ${down.toFixed(4)})`, grip = given.findIndex(({ name }) => name === place);
      const thing = stretches(figure.layers, figure.items).map(({ box: [l, t, r, b], depth, items }) => ({
        body: i, box: [x + l * across, y + t * down, x + r * across, y + b * down], items: items.map((item) => ({ ...item, by })),
        depth: depth && ((u, v) => z + deep * depth((u - x) / across, (v - y) / down)),
      }));
      given.splice(grip < 0 ? given.length : grip, 0, ...thing);
    });
    return sorted(given).flatMap(({ items }) => items);
  }

  PF.order = { ellipsoid, balls, flat, slab, both, ahead, sorted, among };
})(globalThis.PhyFriends);
