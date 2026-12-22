/*
 * tanyuan, a tan dog with a messy white mop streaked with red, one folded ear and a red mark on each cheek. Colors
 * from examples/ramen.jpg, helped by bust.jpg; the hoodie, its pale hood and its drawstrings from hoodie.jpg. The
 * whites are deepened a little so that they hold on paper: a warm one for the muzzle, the brows and the feet, and a
 * cooler one, a step down, for the mop and the root of the tail.
 */
PhyFriends.define('tanyuan', {
  palette: {
    fur: '#eab07a', white: '#f4ebe2', hair: '#e8e3e8', iris: '#c84033', blush: '#f7aca0', inner: '#a57857', red: '#bd5647',
    hoodie: '#6a859c', rib: '#4f6378', hood: '#c9ced8',
  },
  eyes: { at: [33, 3], size: [15, 33] },
  blush: { at: [43, 36], size: [20, 12] }, // On the white, inside the cheek mark.
  marks: [
    { half: [[0, 6], [14, 13], [26, 23], [44, 25], [60, 36], [74, 38], [98, 28], [92, 48], [60, 76], [0, 82]], fill: 'white' },
    { shape: 'oval', at: [33, -25], size: [21, 14], tilt: -10, pair: true, fill: 'white' },
    { points: [[50, 22, 1], [70, 19, 1], [63, 35, 1]], pair: true, fill: 'red' },
    // The streaks: long jagged strands that lie along the locks, no two alike.
    { on: 'hair', points: [[4, -76, 1], [17, -58], [9, -48, 1], [13, -24, 1], [-7, -46], [1, -56, 1]], fill: 'red' },
    { on: 'hair', points: [[-34, -74, 1], [-38, -52], [-54, -30, 1], [-51, -54]], fill: 'red' },
    { on: 'hair', points: [[36, -72, 1], [54, -50], [57, -24, 1], [43, -46]], fill: 'red' },
    { on: 'hair', turn: 122, points: [[-10, -50, 1], [-7, -28], [6, -2, 1], [6, -30]], fill: 'red' },
    { on: 'hair', turn: -122, points: [[9, -46, 1], [4, -28], [-8, -4, 1], [-5, -32]], fill: 'red' },
    { on: 'hair', turn: 180, points: [[-22, -66, 1], [-12, -46], [-18, -20, 1], [-27, -44]], fill: 'red' },
    { on: 'hair', turn: 180, points: [[20, -64, 1], [33, -42], [27, -10, 1], [18, -38]], fill: 'red' },
    { on: 'coat', shape: 'pill', at: [11, 92], size: [5, 30], tilt: -4, pair: true, fill: 'white' },
  ],
  // His right ear stands. The left folds over: a broad round dome that rolls forward.
  ears: {
    at: [52, -54], w: 60, face: 14, round: 0.7, fill: 'fur', inner: 'inner', inset: 0.28,
    R: { tip: [82, -134] },
    L: { tip: [70, -130], round: 0.9, fold: { at: 0.6, drop: 46, out: 15, forward: 22, spread: 1 } },
  },
  tufts: [
    { path: [[72, 30, -6], [92, 33, -6], [106, 42, -6]], r: [13, 9, 1.5], fill: 'white', pair: true },
    { path: [[62, 42, -6], [78, 50, -6], [90, 62, -6]], r: [13, 9, 1.5], fill: 'white', pair: true },
  ],
  hair: {
    fill: 'hair', proud: 8, flare: 7,
    hem: { tips: [[-78, 20, -16], [-58, 2, -46], [-34, -38, -52], [-9, -10, -34], [6, 4, -52], [34, -38, -46], [58, 2, -16], [78, 20, 4]], depth: 22, back: 42 },
  },
  horns: [
    { path: [[8, -76, 6], [16, -104, 6], [6, -126, 2]], r: [17, 11, 1], fill: 'hair' },
    { path: [[-20, -72, 6], [-28, -96, 8], [-48, -106, 6]], r: [16, 10, 1], fill: 'hair' },
    { path: [[28, -70, 6], [40, -90, 6], [38, -104, 6]], r: [12, 7, 1], fill: 'hair' },
    { path: [[84, -18, 4], [104, -24, 0], [122, -16, -6]], r: [13, 10, 1], fill: 'hair', pair: true },
    { path: [[86, 8, 4], [104, 13, -2], [117, 27, -8]], r: [12, 9, 1], fill: 'hair', pair: true },
  ],
  extras: [ // Locks down the back of the head.
    { on: 'head', name: 'lock', path: [[36, -54, -46], [54, -22, -70], [48, 16, -84]], r: [16, 15, 1], fill: 'hair', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[0, -62, -48], [2, -22, -86], [-4, 26, -96]], r: [17, 18, 1], fill: 'hair' },
  ],
  neck: { kind: 'roll', fill: 'hood', r: 13 },
  body: { fill: 'rib' }, // Under the hoodie's ribbed hem.
  coat: { fill: 'hoodie', hem: 130, bands: [{ from: 121, to: 130, fill: 'rib' }] },
  sit: { elbow: [38, 90, 24], hand: [16, 118, 42], knee: [42, 112, 20], ankle: [48, 117, 34], foot: { c: [49, 119, 38], r: [18, 14, 16] } },
  arms: { fill: 'hoodie', r: [13, 14.5], zones: [{ from: 0.64, to: 0.76, fill: 'rib', grow: 1 }, { from: 0.76, fill: 'fur' }] },
  legs: { foot: 'white', zones: [{ from: 0.55, fill: 'white' }] },
  tail: { // White at the root.
    fill: 'hair', zones: [{ from: 0.4, fill: 'fur', teeth: 4 }],
    tufts: [{ t: 0.6, to: [44, -12, 0], r: 15, fill: 'fur' }, { t: 0.84, to: [-30, -14, 4], r: 13, fill: 'fur' }],
  },
});
