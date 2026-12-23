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

  prop('stool', {
    kind: 'block', palette: { wood: '#dcbf94' },
    boxes: [
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({ path: [[x * 22, -44, z * 20], [x * 29, -3, z * 26]], r: 3.6, fill: z > 0 ? 'wood' : 'woodShade' })),
      { at: [0, -46, 0], size: [78, 8, 70], axis: 1, soft: 1, fill: 'wood' },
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
