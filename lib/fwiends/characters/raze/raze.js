/*
 * Raze, a dark-teal dragon. Colors from the color bar on examples/IMG_2574.jpg; his owner asked for the
 * clothes of examples/IMG_2575.jpg: a short-sleeved teal hoodie and white headphones round the neck. The
 * dark fur is lifted so that its shade does not read as black.
 */
PhyFriends.define('raze', {
  palette: {
    fur: '#2c5e73', iris: '#42c8ee', lav: '#b08cf9', teal: '#1690b0', cyan: '#4fcdf0', purple: '#7f68dc',
    hood: '#1b7391', gray: '#8b9ca3', white: '#efeef3',
  },
  eyes: { at: [33, 3], size: [14, 32], L: { fill: 'lav' } },
  blush: null,
  mouth: { ink: 'white' },
  marks: [
    { shape: 'triangle', at: [-58, 28], size: [18, 17], fill: 'teal' },
    { shape: 'pill', at: [-43, 28], size: [6, 17], tilt: 14, fill: 'teal' },
    { shape: 'triangle', at: [58, 28], size: [18, 17], fill: 'purple' },
    { shape: 'pill', at: [43, 28], size: [6, 17], tilt: -14, fill: 'purple' },
    { on: 'coat', shape: 'pill', at: [13, 88], size: [5.5, 26], tilt: -5, pair: true, fill: 'gray' },
    { on: 'legR', shape: 'diamond', t: 0.4, turn: -10, size: [18, 24], fill: 'teal' },
    { on: 'tail', shape: 'leaf', t: 0.84, turn: 10, size: [8, 30], fill: 'cyan' },
    { on: 'legL', shape: 'diamond', t: 0.4, turn: 10, size: [18, 24], fill: 'purple' },
    { on: 'phone', shape: 'oval', at: [44, 72], size: [9, 18], turn: 90, fill: 'hood' },
  ],
  ears: {
    at: [48, -54], tip: [74, -152], w: 54, face: 18, round: 0.35, fill: 'fur', inset: 0.42,
    R: { inner: 'teal', zones: [{ from: 0.7, fill: 'teal' }] },
    L: { inner: 'purple', zones: [{ from: 0.7, fill: 'purple' }] },
  },
  tufts: [
    { path: [[74, 6, -12], [94, 4, -12], [106, 12, -12]], r: [14, 9, 1.5], pair: true },
    { path: [[66, 30, -12], [84, 36, -12], [96, 48, -12]], r: [14, 9, 1.5], pair: true },
  ],
  hair: {
    fill: 'teal', proud: 7, flare: 4,
    hem: { tips: [[-64, -24, -46], [-40, -30, -46], [-16, -18, -42], [17, 4, -42], [38, -20, -38], [56, -8, -34], [78, 14, -20]], depth: 18, back: -14 },
  },
  horns: [
    { path: [[8, -74, 14], [34, -98, 14], [62, -98, 10]], r: [17, 11, 1], fill: 'teal' },
    { path: [[40, -62, 12], [66, -76, 12], [88, -68, 8]], r: [15, 9, 1], fill: 'teal' },
    { path: [[-4, -74, -14], [6, -96, -24], [26, -104, -34]], r: [15, 9, 1], fill: 'teal' },
    { path: [[12, -64, 48], [27, -46, 56], [29, -22, 64], [16, 4, 74]], r: [9, 12, 10, 1], fill: 'cyan' }, // The lock that falls over his left eye.
  ],
  extras: [
    { on: 'head', name: 'horn', path: [[-26, -54, 40], [-30, -80, 48], [-28, -112, 44]], r: [12, 10, 1.5], fill: 'cyan' },
    { on: 'body', name: 'phone', step: 10, at: [44, 72, 22], r: [9, 17, 15], fill: 'white', pair: true },
    { on: 'body', name: 'pad', step: 9, at: [34, 73, 25], r: [8, 14, 12], fill: 'gray', pair: true },
    { on: 'body', name: 'band', step: 10, path: [[3, 62, -50], [36, 62, -34], [50, 66, 0], [46, 68, 18]], r: 5, fill: 'white', pair: true },
  ],
  neck: { kind: 'roll', fill: 'hood', r: 12 },
  coat: { fill: 'hood', hem: 124, bands: [{ from: 118, to: 124, fill: 'gray' }] },
  arms: { fill: 'hood', r: [12, 14], zones: [{ from: 0.56, fill: 'fur' }] },
  tail: {
    kind: 'slim', fill: 'fur', path: [[0, 0, 0], [32, 8, -20], [70, 6, -28], [102, -18, -26], [113, -64, -20]], r: [13, 12, 11, 9, 15, 15, 2],
    zones: [{ from: 0.36, to: 0.42, fill: 'teal' }, { from: 0.47, to: 0.53, fill: 'purple' }, { from: 0.64, fill: 'teal', teeth: 3, grow: 2 }],
    tufts: [{ t: 0.76, to: [26, -20, 0], r: 13, fill: 'teal' }, { t: 0.74, to: [-22, -26, 0], r: 13, fill: 'teal' }],
  },
});
