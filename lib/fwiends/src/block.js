/*
 * Blocks: figures made of boxes, outside the house body plan. The mascot is one, a few boxes with soft corners, two tall
 * eyes and a blush; it squashes whole, never stands or sits, and shows no feelings: it raises its arms at a greeting or a start.
 * Its head is its body, so all of it turns with the head, feet on the ground. A pose may also move an arm (`arms: { L: degrees }`,
 * or a point for the hand, as a house friend's), `wink` (1 its left eye, -1 its right), and set a `laptop` before it (0 is
 * put away, 1 is open). A prop with corners, such as a ruler, is a block too.
 *
 *   { kind: 'block', ground, palette, soft, boxes: [{ at, size, fill, axis, soft, arm, joint, pivot, marks }, { path, r, fill }], eyes, blush, laptop }
 *
 * A box is lit on the two faces across its `axis` (2, front and back, unless given) and in the one shade on the rest. One
 * with a `joint` turns about its `pivot` by the angles that `pose.joints` has under that name, and is found by the name
 * among the places. Its `marks` are outlines, or a `line`, on one lit face (`side` 1 the front, -1 the back). `soft` is
 * how round the corners are: the mascot's 0.17, and a prop's 0.06; a box with 1 of its own is a round one, such as a cup. With a
 * `taper` its back face is that share as wide, as a lampshade's is. One with a `path` is a tube along it, `r` thick, for a handle or a leg.
 * The boxes of a prop cover one another by how near they are; the mascot's keep the order of their middles.
 */
(function (PF) {
  'use strict';
  const { Frame, RAD, add, clamp, cross, dot, mix3, unit, quat } = PF.space;
  const { Tube } = PF, { SHAPES, hull, openPath, outline } = PF.contour, { slab, flat, balls, sorted } = PF.order;

  // The outline of a box from the front: a superellipse, so its edges are bowed a little and its corners soft.
  const outlines = {}, bowedBy = (soft) => (outlines[soft] ||= Array.from({ length: 48 }, (_, i) => {
    const a = ((i + 0.5) / 48) * 2 * Math.PI, bow = (v) => Math.sign(v) * Math.abs(v) ** soft;
    return [bow(Math.cos(a)), bow(Math.sin(a))];
  }));
  const RISE = { happy: 26, laugh: 20, fond: 14, surprised: 34 }; // Degrees the arms rise.
  const LONGEST = 1.5; // Times its own length that an arm may stretch to reach: it is a stub, and no trunk.
  const EDGE = 1.5; // Half the line round a box.

  /** The box round points, with the line round them. */
  const grown = (points) => { const [xs, ys] = [0, 1].map((i) => points.map((p) => p[i])); return [Math.min(...xs) - EDGE, Math.min(...ys) - EDGE, Math.max(...xs) + EDGE, Math.max(...ys) + EDGE]; };

  /** The rotation that takes one direction to another by the shortest way. */
  const aim = (from, to) => {
    const axis = cross(from, to), angle = Math.atan2(Math.hypot(...axis), dot(from, to)) / RAD;
    return quat.about(angle > 179.9 ? [0, 1, 0] : axis, angle);
  };

  PF.block = function block(spec, pose, view) {
    const ink = PF.inks(spec.palette), items = [], parts = {}, places = {}, solids = [], { ground, eyes, blush } = spec, k = pose.strength ?? 1;
    const softness = spec.soft ?? (eyes ? 0.17 : 0.06), bowed = bowedBy(softness), squash = (pose.breath || 0) * 0.012 + (pose.squash || 0);
    const root = new Frame(view).child(pose.q || pose, [0, ground - 60, 0]).child({ yaw: pose.head?.yaw || 0 });
    const at = ([x, y, z]) => root.at([x * (1 + squash * 0.5), ground + (y - ground) * (1 - squash), z]);
    let layer = null; // What is painted now: { name, box, depth }, as a figure has them.
    const draw = (item) => items.push({ layer, ...item });
    const paint = (key, color, points, edge = color) => draw({ key, fill: ink(color), line: ink(edge), width: 2 * EDGE, d: `M${points.map(PF.contour.pt).join('L')}Z` });
    const solid = (name, depth, key, color, points, edge) => { layer = { name, box: grown(points), depth }; for (const [x, y] of points) solids.push([x, y, EDGE]); paint(key, color, points, edge); };

    /** One box and its marks: `on` places a point of its own on the figure, and `from` is the point whose depth it is drawn at. */
    const box = ({ at: c, size, fill = 'fur', axis = 2, marks = [], joint, soft, taper = 1 }, on = (p) => p, from = on([c[0], c[1], c[2] || 0]), name = joint || 'box') => {
      const [u, v] = [[1, 2], [0, 2], [0, 1]][axis], round = Math.min(5, size[axis] / 2), bowed = bowedBy(soft ?? softness);
      const point = (i, j, out) => { const p = [c[0], c[1], c[2] || 0]; p[u] += i; p[v] += j; p[axis] += out; return at(on(p)); };
      const cap = (side, inset = 0, wide = side < 0 ? taper : 1) => bowed.map(([i, j]) => point((size[u] / 2 - inset) * wide * i, (size[v] / 2 - inset) * wide * j, (size[axis] / 2 - round + inset) * side));
      const facing = (point(0, 0, 100)[2] - point(0, 0, 0)[2]) / 100, front = facing >= 0 ? 1 : -1; // How squarely the first lit face is towards us.
      const key = root.at(from)[2] * 0.01, near = cap(front), far = cap(-front), sides = hull([...near, ...far, ...cap(front, round), ...cap(-front, round)]);
      parts[`box${Object.keys(parts).length}`] = { box: { near, far } };
      const middle = at(on([c[0], c[1], c[2] || 0])), half = [0, 1, 2].map((i) => add(at(on([0, 1, 2].map((k) => (c[k] || 0) + (k === i ? size[i] / 2 : 0)))), middle, -1));
      solid(name, slab(middle, half, (soft ?? softness) < 0.9 ? null : axis), key, `${fill}Shade`, sides, fill); // The sides, in the one shade with a lit edge, and the face towards us over them.
      if (Math.abs(facing) > 0.04) paint(key, fill, near);
      for (const { side = 1, ...mark } of marks) {
        if (side * facing < 0.04) continue;
        const put = ([i, j]) => point(i, j, side * (size[axis] / 2 + 0.5));
        if (mark.line) draw({ key, line: ink(mark.fill), width: mark.width || 3, d: openPath(mark.line.map(put)) });
        else { paint(key, mark.fill, outline(mark).map(put)); items[items.length - 1].width = 1; }
      }
    };

    /** A tube, in its color and with no lit face. */
    const tube = ({ path, r, fill = 'fur' }) => {
      const limb = new Tube(root, path, r), all = limb.spine.map(([x, y, z], i) => [x, y, z, limb.r[i]]);
      parts[`box${Object.keys(parts).length}`] = { tube: limb };
      layer = { name: 'tube', box: limb.box, depth: balls(all) };
      for (const [x, y, , w] of all) solids.push([x, y, w]);
      draw({ key: limb.z * 0.01, fill: ink(fill), d: limb.path() });
    };

    /** An arm turns about its shoulder, by degrees or towards a point of the figure, given as for its left, for which it may stretch. */
    const arm = (b) => {
      const side = Math.sign(b.at[0]), name = side > 0 ? 'L' : 'R', [w, h, depth] = b.size, own = pose.arms?.[name] ?? 0;
      const { to, k: share = 1 } = own.to === undefined ? { to: own } : own, reaches = Array.isArray(to);
      const shoulder = [b.at[0] - side * (w / 2), b.at[1], b.at[2] || 0], rise = (RISE[pose.feel] || 0) * k + (reaches ? 0 : to * share);
      let limb = new Frame().child({ roll: -side * rise }, shoulder), long = w;
      if (reaches) {
        const way = mix3(add(limb.at(add(shoulder, [side * w, 0, 0])), shoulder, -1), add([to[0] * side, to[1], to[2] || 0], shoulder, -1), share);
        long = clamp(Math.hypot(...way), w, w * LONGEST);
        limb = new Frame().child(aim([side, 0, 0], unit(way)), shoulder);
      }
      box({ ...b, at: [shoulder[0] + side * (long / 2), shoulder[1], shoulder[2]], size: [long, h, depth] }, (p) => limb.at(p), reaches ? undefined : shoulder.map((v, i) => (i ? v : b.at[0])), `hand${name}`); // One that only rises keeps its place among the rest.
      places[`hand${name}`] = at(limb.at(add(shoulder, [side * long, 0, 0])));
    };

    let skin = 0; // How many of the items are the first box, which has the face.
    for (const b of spec.boxes) {
      if (b.arm) arm(b);
      else if (b.path) tube(b);
      else if (b.joint) {
        const limb = new Frame().child(pose.joints?.[b.joint] || {}, b.pivot);
        box(b, (p) => limb.at(p));
        places[b.joint] = at(limb.at(b.at));
      } else box(b);
      skin ||= items.length;
    }
    if (pose.laptop) { // Two slabs, hinged at the far edge: the lid lies shut on the base and opens past upright.
      const { width: w, near, far, fill } = spec.laptop, open = Math.min(1, pose.laptop) * 105 * RAD, long = far - near;
      const board = (color, edges, key) => { const points = edges.flatMap(([y, z]) => [at([-w / 2, ground - y, z]), at([w / 2, ground - y, z])]); solid('laptop', flat(points), key, color, hull(points)); };
      const lid = (up, along) => [8 + along * Math.sin(open) + up * Math.cos(open), far - along * Math.cos(open) + up * Math.sin(open)];
      const key = (z) => root.at([0, ground, z])[2] * 0.01;
      board(`${fill}Shade`, [[0, near], [0, far], [8, near], [8, far]], key((near + far) / 2));
      board(fill, [lid(0, 0), lid(0, long), lid(5, 0), lid(5, long)], key(far));
    }
    const { at: [x, y, z = 0], size: [, high, deep] } = spec.boxes.find(({ size }) => size) || { at: spec.boxes[0].path[0], size: [0, 0, 0] };
    if (eyes && root.view[2] > 0.04) {
      ({ layer } = items[0]);
      const { key } = items[0], others = items.splice(skin), look = pose.look || [0, 0], shut = (side) => Math.max(pose.blink || 0, side * (pose.wink || 0));
      for (const side of [-1, 1]) {
        const on = (part, shape, by = [0, 0]) => shape.map(([i, j]) => at([part.at[0] * side + by[0] + i, part.at[1] + by[1] + j, z + deep / 2 + 0.5]));
        const w = eyes.size[0] / 2, by = [look[0] * w, look[1] * 6];
        const arc = (y, bow) => draw({ key, eye: true, line: ink('iris'), width: 6.5, d: openPath(on(eyes, [[-w * 1.3, y], [0, bow], [w * 1.3, y]], by)) });
        if (blush) paint(key, 'blush', on(blush, SHAPES.oval(blush.size)));
        if (pose.feel === 'happy' && k > 0.5) arc(5, -7);
        else if (shut(side) > 0.86) arc(0, 4);
        else { paint(key, 'iris', on(eyes, bowed.map(([i, j]) => [i * w, j * (1 - shut(side) * 0.86) * eyes.size[1] / 2]), by)); items[items.length - 1].eye = true; }
      }
      items.push(...others); // The face has the body's own place, so whatever is as near or nearer covers it.
    }
    items.sort((p, q) => p.key - q.key);
    Object.assign(places, { mass: at([x, y, z]), head: at([x, y, z]), crown: at([x, y - high / 2, z]) });
    let layers = [], last = null; // Runs of items of one solid.
    for (const { key, layer: own, ...item } of items) { if (own !== last) layers.push({ ...own, body: layers.length, firm: true, items: [] }); last = own; layers[layers.length - 1].items.push(item); }
    if (!eyes) layers = sorted(layers); // The solids of a prop lie one before another as they are; one with a face keeps its places.
    return { items: layers.flatMap(({ items }) => items), layers: layers.map(({ items, ...layer }) => ({ ...layer, n: items.length })), ground, at: places, frame: root, parts, solids, box: grown(solids) };
  };
})(globalThis.PhyFriends);
