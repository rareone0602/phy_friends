/*
 * Blocks: the one figure outside the house body plan. A block mascot is a few boxes with square eyes;
 * it squashes whole, never stands or sits, and shows no feelings: it raises its arms at a greeting or a start.
 * Its head is its body, so all of it turns with the head, feet on the ground. A pose may also lift an arm (`arms: { L: degrees }`),
 * `wink`, and set a `laptop` before it (0 is put away, 1 is open).
 */
(function (PF) {
  'use strict';
  const { Frame, RAD } = PF.space;
  const { hull, openPath } = PF.contour;

  // The outline of a box from the front: a superellipse, so its edges are bowed a little and its corners soft.
  const bowed = Array.from({ length: 48 }, (_, i) => {
    const a = ((i + 0.5) / 48) * 2 * Math.PI, soft = (v) => Math.sign(v) * Math.abs(v) ** 0.17;
    return [soft(Math.cos(a)), soft(Math.sin(a))];
  });
  const RISE = { happy: 26, laugh: 20, fond: 14, surprised: 34 }; // Degrees the arms rise.

  PF.block = function block(spec, pose) {
    const ink = PF.inks(spec.palette), items = [], parts = {}, { ground } = spec, k = pose.strength ?? 1;
    const squash = (pose.breath || 0) * 0.012 + (pose.squash || 0);
    const root = new Frame().child(pose.q || pose, [0, ground - 60, 0]).child({ yaw: pose.head?.yaw || 0 });
    const at = ([x, y, z]) => root.at([x * (1 + squash * 0.5), ground + (y - ground) * (1 - squash), z]);
    const paint = (key, color, points, edge = color) => items.push({ key, fill: ink(color), line: ink(edge), width: 3, d: `M${points.map(PF.contour.pt).join('L')}Z` });
    const front = root.view[2] >= 0 ? 1 : -1, rise = (RISE[pose.feel] || 0) * k * RAD;
    for (const { at: [x, y, z = 0], size: [w, h, depth], fill = 'fur', arm } of spec.boxes) {
      const turned = arm ? -Math.sign(x) * (rise + (pose.arms?.[x > 0 ? 'L' : 'R'] || 0) * RAD) : 0, [c, s] = [Math.cos(turned), Math.sin(turned)], shoulder = arm ? x - Math.sign(x) * (w / 2) : x;
      const cap = (side, inset = 0) => bowed.map(([i, j]) => { // An arm turns about its shoulder.
        const dx = (w / 2 - inset) * i + (arm ? x - shoulder : 0), dy = (h / 2 - inset) * j;
        return at([shoulder + dx * c - dy * s, y + dx * s + dy * c, z + (depth / 2 - 5 + inset) * side]);
      });
      const key = root.at([x, y, z])[2] * 0.01, near = cap(front), ends = [front, -front].flatMap((side) => cap(side, 5));
      parts[`box${Object.keys(parts).length}`] = { box: { near, far: cap(-front) } };
      paint(key, `${fill}Shade`, hull([...near, ...cap(-front), ...ends]), fill); // The sides, in the one shade with a lit edge, and the face towards us over them.
      if (Math.abs(root.view[2]) > 0.04) paint(key, fill, near);
    }
    if (pose.laptop) { // Two slabs, hinged at the far edge: the lid lies shut on the base and opens past upright.
      const { width: w, near, far, fill } = spec.laptop, open = Math.min(1, pose.laptop) * 105 * RAD, long = far - near;
      const slab = (color, edges, key) => paint(key, color, hull(edges.flatMap(([y, z]) => [at([-w / 2, ground - y, z]), at([w / 2, ground - y, z])])));
      const lid = (up, along) => [8 + along * Math.sin(open) + up * Math.cos(open), far - along * Math.cos(open) + up * Math.sin(open)];
      const key = (z) => root.at([0, ground, z])[2] * 0.01;
      slab(`${fill}Shade`, [[0, near], [0, far], [8, near], [8, far]], key((near + far) / 2));
      slab(fill, [lid(0, 0), lid(0, long), lid(5, 0), lid(5, long)], key(far));
    }
    const face = spec.boxes[0], z = (face.at[2] || 0) + face.size[2] / 2 + 0.5;
    if (root.view[2] > 0.04) {
      const { eyes, blush } = spec, look = pose.look || [0, 0], shut = (side) => Math.max(pose.blink || 0, side > 0 ? pose.wink || 0 : 0);
      for (const side of [-1, 1]) {
        const on = (part, shape, by = [0, 0]) => shape.map(([i, j]) => at([part.at[0] * side + by[0] + i, part.at[1] + by[1] + j, z]));
        if (blush) paint(5, 'blush', on(blush, PF.contour.SHAPES.oval(blush.size)));
        const w = eyes.size[0] / 2, by = [look[0] * w, look[1] * 6];
        const tall = Math.max(0.12, 1 - shut(side)) * eyes.size[1] / 2;
        if (pose.feel === 'happy' && k > 0.5) items.push({ key: 6, line: ink('iris'), width: 6.5, d: openPath(on(eyes, [[-w * 1.3, 5], [0, -7], [w * 1.3, 5]], by)) });
        else paint(6, 'iris', on(eyes, bowed.map(([i, j]) => [i * w, j * tall]), by));
      }
    }
    items.sort((p, q) => p.key - q.key);
    return { items: items.map(({ key, ...item }) => item), ground, parts };
  };
})(globalThis.PhyFriends);
