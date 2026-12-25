/*
 * Props: the things that stand beside a friend. A prop is a friend with no body and no face, its ground at 0, so the
 * same solids, shade and pencil draw it: PhyFriends.figure('cake'), or an actor of a scene (src/scene.js).
 *
 * A page that wants them loads this file after load.js. Light is a pale shape, never a glow (STYLE.md §4).
 */
(function (PF) {
  'use strict';
  const prop = (id, spec) => PF.define(id, { ground: 0, body: null, eyes: null, blush: null, ...spec });
  const on = 'head';
  const plate = (fill, key, points, more) => ({ on, at: [0, 0, 0], points, fill, key, thick: 2, ...more });
  const stick = (fill, key, path, r) => ({ on, path, r, fill, key });
  const candle = (x, y, key) => [
    stick('wick', key, [[x, y, 0], [x, y - 6, 0]], [0.8, 0.8]), stick('wax', key + 1, [[x, y + 24, 0], [x, y + 2, 0]], [3.2, 3.2]),
    stick('flame', key + 2, [[x, y - 7, 0], [x + 0.5, y - 18, 0]], [4.2, 0.8]),
  ];

  prop('balloon', {
    palette: { fur: '#e7868d', string: '#6d6a63' },
    head: { c: [0, -194, 0], r: [34, 41, 34], cheeks: 0, muzzle: 0 },
    extras: [stick('string', 80, [[0, -150, 0], [3, -125, 0], [-3, -85, 0], [4, -40, 0], [0, 0, 0]], [0.8, 0.8]), stick('fur', 90, [[0, -158, 0], [0, -149, 0]], [2, 5])],
  });

  prop('lantern', { // It hangs by its ring, which is at 0.
    palette: { fur: '#fbe3a0', frame: '#6b5a48', flame: '#f3b44a' }, head: { c: [0, 33, 0], r: [15, 17, 15], cheeks: 0, muzzle: 0 },
    extras: [
      { on, at: [0, 35, 14], r: [5, 9, 3], fill: 'flame', key: 117 },
      stick('frame', 118, [[-11, 15, 0], [0, 14, 0], [11, 15, 0]], [3.2, 4.4, 3.2]), stick('frame', 118, [[-12, 50, 0], [0, 51, 0], [12, 50, 0]], [3.4, 4.6, 3.4]),
      stick('frame', 119, [[-9, 13, 0], [-6, 3, 0], [0, 0, 0], [6, 3, 0], [9, 13, 0]], [1.5, 1.5, 1.8, 1.5, 1.5]),
    ],
  });

  /** The lantern as somebody holds it (`holds`, in paint.js and sprite.js), and where the arm that carries it is. */
  PF.lantern = { friend: 'lantern', pin: [0, 0, 0], size: 1.2, on: ['friend', 'handL'], arm: { to: [82, 52, 48], k: 1 } };

  /** A balloon to hold: the end of its string is at 0, and the string, `long` units of it, hangs in a wave of `slack` units or is pulled straight. */
  PF.balloon = ({ fill = '#e58a72', long = 94, slack = 0 } = {}) => ({
    palette: { fur: fill, string: '#6b6470' }, body: null, eyes: null, blush: null, ground: 0, head: { c: [0, -long - 54, 0], r: [44, 51, 44], cheeks: 0, muzzle: 0 },
    extras: [stick('fur', 90, [[0, -long - 9, 0], [0, -long - 1, 0]], [3, 7]), stick('string', 80, [0, 1, 2, 3, 4].map((i) => [slack * [0, 1, -1, 0.7, 0][i], (-long * (4 - i)) / 4, 0]), [1.5, 1.5])],
  });

  prop('cake', { // Two layers with jam between, cream poured over the top, three candles.
    palette: { sponge: '#e5cda4', jam: '#cf9d95', cream: '#ece0ca', berry: '#c4847e', wax: '#a9bcd4', flame: '#f7d98c', wick: '#3d3c39' },
    head: { c: [0, -46, 0], r: [51, 11, 51], cheeks: 0, muzzle: 0, fill: 'cream' },
    tufts: [[-40, 8], [-24, 15], [-7, 11], [11, 17], [27, 10], [41, 7]].map(([x, long]) => ({ path: [[x, -44, 30], [x, -40 + long, 30]], r: [8, 4.5] })),
    extras: [
      plate('sponge', 60, [[-50, -46, 1], [50, -46, 1], [50, -7, 1], [30, -2], [0, 0], [-30, -2], [-50, -7, 1]]),
      plate('jam', 61, [[-50, -27, 1], [-25, -23], [0, -22], [25, -23], [50, -27, 1], [50, -20, 1], [25, -16], [0, -15], [-25, -16], [-50, -20, 1]], { thick: 0.5 }),
      ...[-38, 38].map((x) => ({ on, at: [x, -53, 0], r: [4.6, 4.6, 4.6], fill: 'berry', key: 117 })),
      ...candle(-22, -74, 118), ...candle(0, -78, 118), ...candle(22, -74, 118),
    ],
  });

  prop('cup', { // Glazed at the lip, with its handle to its own right.
    kind: 'block', palette: { clay: '#e58a63', glaze: '#f3e3cc', tea: '#8a4b2d' },
    boxes: [
      { path: [[14, -28, 0], [27, -27, 0], [30, -17, 0], [25, -9, 0], [14, -8, 0]], r: 3.4, fill: 'clay' },
      { at: [0, -17, 0], size: [33, 34, 33], axis: 1, soft: 1, fill: 'clay' },
      { at: [0, -32, 0], size: [35, 8, 35], axis: 1, soft: 1, fill: 'glaze', marks: [{ side: -1, shape: 'oval', size: [27, 27], fill: 'tea' }] },
    ],
  });

  /** A cup, or whatever else is hot, with two wisps over it at a time, `high` units of them. */
  PF.steaming = ({ palette, boxes, ...spec }, t, high = 34) => ({
    ...spec, palette: { ...palette, steam: '#b5aea6' },
    boxes: high < 4 ? boxes : [...boxes, ...[-6, 6].map((x) => ({ path: [0, 1, 2, 3, 4].map((i) => [x + 3.4 * Math.sin(i * 1.7 - t * 2.4 + x), -42 - (high * i) / 4, 3 * Math.cos(i * 1.4 - t * 2 + x)]), r: 1.5, fill: 'steam' }))],
  });

  prop('stool', {
    kind: 'block', palette: { wood: '#dcbf94' },
    boxes: [
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({ path: [[x * 22, -44, z * 20], [x * 29, -3, z * 26]], r: 3.6, fill: z > 0 ? 'wood' : 'woodShade' })),
      { at: [0, -46, 0], size: [78, 8, 70], axis: 1, soft: 1, fill: 'wood' },
    ],
  });

  prop('desk', { // A low one, for whoever sits on the floor: its top is 50 up. A sheet of paper lies on it, in the light of a lamp to its left.
    kind: 'block', palette: { wood: '#dcbf94', light: '#f1dfae', page: '#fbf9f3', ink: '#97938a' },
    boxes: [
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({ path: [[x * 118, -37, z * 38], [x * 124, -5, z * 43]], r: 5, fill: 'woodShade' })),
      { at: [0, -46, 0], size: [276, 8, 104], axis: 1, fill: 'wood', marks: [
        { side: -1, shape: 'oval', at: [92, 0], size: [84, 78], fill: 'light' },
        { side: -1, points: [[-38, -34, 1], [20, -38, 1], [22, 4, 1], [-36, 8, 1]], fill: 'page' },
        ...[-25, -16, -7].map((z) => ({ side: -1, line: [[-28, z], [12, z - 3]], fill: 'ink', width: 1.6 })),
      ] },
    ],
  });

  const book = (joint, y, fill, wide, deep, high = 12) => { // Two boards and a spine round its pages, which show on three sides.
    const one = (at, size, fill) => ({ joint, pivot: [0, 0, 0], at, size, axis: 1, fill });
    return [one([-1, y - high / 2, 0], [wide - 4, high - 4, deep - 5], 'page'), one([0, y - 1.5, 0], [wide, 3, deep], fill), one([0, y - high + 1.5, 0], [wide, 3, deep], fill), one([wide / 2 - 1.5, y - high / 2, 0], [3, high, deep], fill)];
  };
  prop('books', { // Three of them, each turned by a joint of its own: `low`, `middle` and `high`.
    kind: 'block', palette: { page: '#f3ead6', blue: '#8fa6bf', red: '#bd8078', green: '#9aa884' },
    boxes: [...book('low', 0, 'blue', 72, 52), ...book('middle', -12, 'red', 64, 48, 10), ...book('high', -22, 'green', 58, 42, 13)],
  });

  prop('pencil', { // Its point is where it stands, and it leans back over the paw that has it.
    kind: 'block', palette: { wood: '#d9a441', lead: '#3d3c39' },
    boxes: [{ path: [[-1, -4, -2], [-9, -40, -17]], r: 2.2, fill: 'wood' }, { path: [[0, -1, 0], [-1, -4.4, -2]], r: 1.3, fill: 'lead' }],
  });

  prop('lamp', { // A foot, a stem and a shade, with the light on the inside of it.
    kind: 'block', palette: { brass: '#c9ab66', shade: '#a9bcab', light: '#f7e3a4' },
    boxes: [
      { path: [[0, -9, 0], [0, -76, 0]], r: 2.6, fill: 'brass' },
      { at: [0, -4, 0], size: [36, 8, 36], axis: 1, soft: 1, fill: 'brass' },
      { at: [0, -90, 0], size: [58, 40, 58], axis: 1, soft: 1, taper: 0.52, fill: 'shade', marks: [{ shape: 'oval', size: [48, 48], fill: 'light' }] },
    ],
  });

  prop('candle', {
    palette: { wax: '#a9bcd4', flame: '#f7d98c', wick: '#3d3c39' },
    head: { c: [0, -2, 0], r: [3.2, 2, 3.2], cheeks: 0, muzzle: 0, fill: 'wax' },
    extras: candle(0, -26, 117),
  });

  prop('gramophone', { // Side-on: a wooden cabinet, a record on its turntable, a brass arm and a brass horn.
    palette: { wood: '#b07a52', record: '#3a3936', label: '#c45a4f', brass: '#d1a94e' },
    head: { c: [-6, -84, 0], r: [54, 9, 54], cheeks: 0, muzzle: 0, fill: 'record' },
    extras: [
      plate('brass', 40, [[52, -84, 1], [66, -90, 1], [20, -168], [-46, -232, 1], [-112, -170, 1], [-20, -150], [40, -104, 1]]),
      { on, at: [-78, -204, 0], shape: 'oval', size: [94, 46], tilt: -42, fill: 'brassShade', key: 41 },
      plate('wood', 60, [[-64, -74, 1], [64, -74, 1], [64, 0, 1], [-64, 0, 1]]),
      plate('woodShade', 61, [[-68, -80, 1], [68, -80, 1], [68, -71, 1], [-68, -71, 1]]),
      { on, at: [-6, -86, 0], r: [14, 3, 14], fill: 'label', key: 117 },
      stick('brass', 118, [[48, -86, 0], [44, -92, 0], [12, -88, 0]], [6, 3, 2.4]),
    ],
  });
})(globalThis.PhyFriends);
