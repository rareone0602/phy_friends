/*
 * Blocks: the one figure outside the house body plan. A block mascot is a few boxes with square eyes;
 * it squashes whole, never stands or sits, and shows no feelings beyond a greeting.
 */
(function (PF) {
  'use strict';
  const { Frame } = PF.space;
  const { hull, openPath, line } = PF.contour;

  PF.block = function block(spec, pose) {
    const ink = PF.inks(spec.palette), items = [], ground = spec.ground;
    const squash = (pose.breath || 0) * 0.012 + (pose.squash || 0);
    const root = new Frame().child({ yaw: pose.yaw, pitch: pose.pitch, roll: pose.roll }, [0, ground - 60, 0]);
    const at = ([x, y, z]) => root.at([x * (1 + squash * 0.5), ground + (y - ground) * (1 - squash), z]);
    const paint = (key, color, points, soft = 3, edge = color) => {
      const d = `M${points.map(PF.contour.pt).join('L')}Z`;
      items.push({ key, fill: ink(color), line: ink(edge), width: soft, d });
    };
    for (const { at: [x, y, z = 0], size: [w, h, depth], fill = 'fur' } of spec.boxes) {
      const [a, b, c] = [w / 2, h / 2, depth / 2];
      const corner = (i, j, k) => at([x + a * i, y + b * j, z + c * k]);
      const all = [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [-1, 1].map((k) => corner(i, j, k))));
      const key = root.at([x, y, z])[2] * 0.01;
      paint(key, `${fill}Shade`, hull(all), 3, fill); // The sides, in the one shade with a lit edge, and the face towards us over them.
      const front = root.view[2] >= 0 ? 1 : -1;
      if (Math.abs(root.view[2]) > 0.04) paint(key, fill, [corner(-1, -1, front), corner(1, -1, front), corner(1, 1, front), corner(-1, 1, front)]);
    }
    const face = spec.boxes[0], z = (face.at[2] || 0) + face.size[2] / 2 + 0.5;
    if (root.view[2] > 0.04) {
      for (const side of [-1, 1]) {
        const { at: [ex, ey], size: [w, h] } = spec.eyes, look = pose.look || [0, 0];
        const x = ex * side + look[0] * 5, y = ey + look[1] * 4, tall = Math.max(0.12, 1 - (pose.blink || 0)) * h;
        if (pose.feel === 'happy') {
          const curve = [[x - w * 0.62, y + 4, z], [x, y - 6, z], [x + w * 0.62, y + 4, z]].map(at);
          items.push({ key: 5, line: ink(spec.eyes.fill || 'iris'), width: 5.6, d: openPath([...line(curve[0], curve[1]), ...line(curve[1], curve[2]), curve[2]]) });
        } else {
          const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => at([x + (w / 2) * i, y + (tall / 2) * j, z]));
          paint(5, spec.eyes.fill || 'iris', corners, 1.5);
        }
      }
    }
    items.sort((p, q) => p.key - q.key);
    return { items: items.map(({ key, ...item }) => item), ground };
  };
})(globalThis.PhyFriends);
