/*
 * tanyuan, a tan dog with a messy white mop streaked with red, one folded ear and a red mark on each cheek. Colors
 * from examples/ramen.jpg, helped by bust.jpg; the hoodie, its pale hood and its drawstrings from hoodie.jpg. The
 * whites are deepened a little so that they hold on paper: a warm one for the muzzle, the brows and the feet, and a
 * cooler one, a step down, for the mop and the underside of the tail.
 */
PhyFriends.define('tanyuan', {
  palette: {
    fur: '#eab07a', white: '#f5e9dd', hair: '#dfe0eb', iris: '#c84033', blush: '#f7aca0', inner: '#a57857', red: '#bd5647',
    hoodie: '#6a859c', rib: '#4f6378', hood: '#c9ced8',
  },
  eyes: { at: [34, 4], size: [17, 34] },
  blush: { at: [45, 37], size: [21, 12] }, // On the white, inside the cheek mark.
  marks: [
    { half: [[0, 13], [14, 15], [27, 24], [44, 27], [58, 37], [72, 38], [86, 22], [104, 14], [96, 48], [60, 76], [0, 82]], fill: 'white' },
    { shape: 'oval', at: [34, -26], size: [21, 15], tilt: -8, pair: true, fill: 'white' },
    { points: [[52, 23, 1], [70, 19, 1], [65, 35, 1]], pair: true, fill: 'red' },
    // The streaks: long jagged strands that lie along the locks, no two alike.
    { on: 'hair', points: [[17, -57, 1], [10, -39, 1], [14, -38, 1], [2, -8, 1], [2, -28, 1], [-5, -27, 1], [5, -52, 1]], fill: 'red' },
    { on: 'hair', points: [[-49, -66, 1], [-46, -48], [-56, -22, 1], [-58, -46]], fill: 'red' },
    { on: 'hair', points: [[38, -72, 1], [50, -54], [52, -28, 1], [42, -48]], fill: 'red' },
    { on: 'cowlick', t: 0.5, turn: 22, points: [[4, -19, 1], [7, 0], [-2, 21, 1], [0, 2]], fill: 'red' },
    { on: 'sideL', t: 0.52, turn: 18, points: [[4, -17, 1], [6, -2], [-1, 16, 1], [-1, 0]], fill: 'red' },
    { on: 'sideR', t: 0.46, turn: -14, points: [[-4, -19, 1], [-7, -2], [1, 18, 1], [1, 1]], fill: 'red' },
    { on: 'lockL', t: 0.36, turn: 150, points: [[-8, -26, 1], [1, -8, 1], [-3, -7, 1], [7, 24, 1], [-5, 4, 1], [-1, 3, 1]], fill: 'red' },
    { on: 'lockR', t: 0.62, turn: 215, points: [[7, -20, 1], [5, 0], [-6, 20, 1], [-2, -2]], fill: 'red' },
    { on: 'nape', t: 0.66, turn: 190, points: [[-7, -18, 1], [2, -2], [7, 20, 1], [-3, 4]], fill: 'red' },
    // The white underside of the tail, with a ragged edge.
    { on: 'tail', t: 0.6, turn: -90, lift: 1, points: [[-28, -54], [22, -54], [26, -32], [44, -14, 1], [30, -2], [38, 18, 1], [16, 28], [0, 42, 1], [-18, 26], [-34, 12, 1], [-22, -8], [-36, -26, 1]], fill: 'hair' },
    { on: 'coat', points: [[-31, 66, 1], [31, 66, 1], [0, 95, 1]], fill: 'hood' }, // Where the two sides of the hood meet.
    { on: 'coat', shape: 'pill', at: [12, 98], size: [5, 32], tilt: -4, pair: true, fill: 'white' },
  ],
  // His right ear stands, with white fluff in it as in bust.jpg. The left folds over: a broad round dome that rolls forward.
  ears: {
    at: [52, -54], w: 62, face: 14, round: 0.7, fill: 'fur', inner: 'inner', inset: 0.28, fluff: { fill: 'white', to: 0.34 },
    R: { tip: [80, -132] },
    L: { tip: [74, -128], round: 1, fill: 'furShade', fluff: null, fold: { at: 0.5, drop: 80, out: 18, forward: 24, spread: 1, fill: 'fur' } },
  },
  tufts: [
    { path: [[72, 28, -6], [90, 33, -6], [101, 42, -6]], r: [13, 9, 1.5], fill: 'white', pair: true },
    { path: [[62, 42, -6], [76, 50, -6], [86, 61, -6]], r: [13, 9, 1.5], fill: 'white', pair: true },
  ],
  hair: {
    fill: 'hair', proud: 8, flare: 7,
    hem: { tips: [[-98, 24, 0], [-66, 16, -28], [-44, -16, -56], [-15, -24, -38], [-7, -10, -26], [2, 7, -30], [10, -18, -56], [44, -18, -28], [66, 14, 0], [98, 24, 6]], depth: 22, back: 42 },
  },
  horns: [
    { path: [[-32, -68, 6], [-36, -90, 6], [-52, -103, 4]], r: [15, 9, 1], fill: 'hair' },
    { path: [[-12, -74, 6], [-13, -98, 8], [-25, -114, 6]], r: [15, 9, 1], fill: 'hair' },
    { name: 'cowlick', path: [[9, -74, 6], [19, -102, 6], [8, -127, 2]], r: [17, 11, 1], fill: 'hair' },
    { path: [[30, -70, 6], [43, -90, 6], [45, -107, 6]], r: [13, 8, 1], fill: 'hair' },
    { path: [[72, -40, 2], [94, -34, -3], [110, -15, -8]], r: [15, 10, 1], fill: 'hair', pair: true },
    { name: 'sideL', path: [[80, -12, 2], [97, 4, -3], [103, 27, -8]], r: [15, 10, 1], fill: 'hair' },
    { name: 'sideR', path: [[-80, -12, 2], [-97, 4, -3], [-103, 27, -8]], r: [15, 10, 1], fill: 'hair' },
  ],
  extras: [
    // Locks down the back of the head.
    { on: 'head', name: 'lock', path: [[36, -54, -46], [54, -22, -70], [48, 16, -84]], r: [16, 15, 1], fill: 'hair', pair: true },
    { on: 'head', name: 'nape', step: 1, path: [[0, -62, -48], [2, -22, -86], [-4, 26, -96]], r: [17, 18, 1], fill: 'hair' },
    { on: 'body', name: 'hoodDown', at: [0, 78, -32], r: [35, 27, 16], fill: 'hood' }, // The hood lies down his back.
  ],
  neck: { kind: 'roll', fill: 'hood', r: 13 },
  body: { fill: 'rib' }, // Under the hoodie's ribbed hem.
  coat: { fill: 'hoodie', hem: 130, bands: [{ from: 121, to: 130, fill: 'rib' }] },
  sit: { elbow: [38, 90, 24], hand: [16, 118, 42], knee: [42, 112, 20], ankle: [48, 117, 34], foot: { c: [49, 119, 38], r: [18, 14, 16] } },
  arms: { fill: 'hoodie', r: [13, 14.5], zones: [{ from: 0.64, to: 0.76, fill: 'rib', grow: 1 }, { from: 0.76, fill: 'fur' }] },
  legs: { foot: 'white', zones: [{ from: 0.55, fill: 'white' }] },
  tail: { // White at the root and along its inner side.
    path: [[0, 0, 0], [36, 0, -20], [72, -11, -30], [102, -44, -26], [113, -86, -18]], r: [8, 18, 28, 25, 3],
    fill: 'hair', zones: [{ from: 0.4, fill: 'fur', teeth: 4 }],
    tufts: [
      { t: 0.56, to: [46, 0, 0], r: 18, fill: 'fur' }, { t: 0.74, to: [38, -24, 0], r: 16, fill: 'fur' },
    ],
  },
});
