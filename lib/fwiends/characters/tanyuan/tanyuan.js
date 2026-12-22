/*
 * tanyuan, a tan dog with a messy white mop streaked with red, one folded ear and a red mark on each cheek. Colors
 * from examples/ramen.jpg, helped by bust.jpg; the hoodie, its pale hood and its drawstrings from hoodie.jpg. His
 * white is one white, as in every picture, deepened a little so that it holds on paper.
 */
PhyFriends.define('tanyuan', {
  palette: {
    fur: '#eab07a', white: '#eae8ee', iris: '#c84033', blush: '#f7aca0', inner: '#a57857', red: '#bd5647',
    hoodie: '#6a859c', rib: '#4f6378', hood: '#d3d5db',
  },
  eyes: { at: [34, 4], size: [15, 33] },
  blush: { at: [42, 35], size: [19, 11] }, // On the white, inside the cheek mark.
  marks: [
    { half: [[0, 13], [14, 15], [27, 24], [44, 27], [58, 37], [74, 35], [90, 29], [88, 42], [66, 54], [40, 62], [0, 66]], fill: 'white' },
    { shape: 'oval', at: [33, -27], size: [18, 12], tilt: 8, pair: true, fill: 'white' },
    { points: [[51, 28, 1], [69, 17, 1], [66, 31, 1]], pair: true, fill: 'red' }, // Short of the cheek's fur, which would take its red.
    // The streaks: long jagged strands that lie along the locks, no two alike.
    { on: 'hair', points: [[17, -61, 1], [8, -42, 1], [14, -42, 1], [5, -8, 1], [3, -33, 1], [-4, -32, 1], [4, -58, 1]], fill: 'red' },
    { on: 'hair', points: [[-50, -62, 1], [-46, -47], [-54, -22, 1], [-58, -43]], fill: 'red' },
    { on: 'hair', points: [[43, -62, 1], [54, -47], [56, -24, 1], [47, -43]], fill: 'red' },
    { on: 'crownR', t: 0.36, turn: 12, points: [[-3, -13, 1], [4, -2], [2, 11, 1], [-3, 0]], fill: 'red' },
    { on: 'cowlick', t: 0.36, turn: 16, points: [[4, -13, 1], [5, 0], [0, 12, 1], [-1, 0]], fill: 'red' },
    { on: 'sideL', t: 0.5, turn: 18, points: [[4, -15, 1], [5, -2], [0, 14, 1], [-1, 0]], fill: 'red' },
    { on: 'sideR', t: 0.46, turn: -14, points: [[-4, -16, 1], [-6, -2], [0, 15, 1], [1, 1]], fill: 'red' },
    { on: 'lockL', t: 0.36, turn: 150, points: [[-6, -24, 1], [2, -6], [5, 22, 1], [-4, 4]], fill: 'red' },
    { on: 'lockR', t: 0.62, turn: 215, points: [[6, -20, 1], [5, 0], [-5, 20, 1], [-2, -2]], fill: 'red' },
    { on: 'nape', t: 0.66, turn: 190, points: [[-6, -18, 1], [2, -2], [6, 20, 1], [-3, 4]], fill: 'red' },
    // The white underside of the tail, with a ragged edge.
    { on: 'tail', t: 0.6, turn: -90, lift: 1, points: [[-28, -60], [22, -60], [26, -34], [42, -16, 1], [28, -4], [36, 20, 1], [16, 28], [4, 52, 1], [-16, 30], [-34, 14, 1], [-22, -8], [-36, -26, 1]], fill: 'white' },
    { on: 'neck', points: [[-14, 48, 1], [14, 48, 1], [0, 79, 1]], fill: 'hoodShade' }, // The inside of the hood, where its two sides part.
  ],
  // His right ear stands, with white fluff in it as in bust.jpg. The left folds over: a broad round dome that rolls forward.
  ears: {
    at: [52, -54], w: 62, face: 14, round: 0.74, fill: 'fur', inner: 'inner', inset: 0.28, fluff: { fill: 'white', to: 0.34 },
    R: { tip: [80, -132] },
    L: { at: [66, -56], tip: [79, -138], round: 1, fill: 'furShade', fluff: null, fold: { at: 0.56, drop: 74, out: 18, forward: 26, spread: 1.12, fill: 'fur' } },
  },
  tufts: [
    { path: [[70, 26, -6], [86, 30, -6], [97, 38, -6]], r: [11, 8, 1.5], fill: 'white', pair: true },
    { path: [[62, 38, -6], [75, 45, -6], [84, 55, -6]], r: [11, 8, 1.5], fill: 'white', pair: true },
  ],
  hair: {
    fill: 'white', proud: 7, flare: 6,
    hem: { tips: [[-98, 26, 4], [-74, 16, -36], [-43, -7, -57], [-27, -45, -56], [-10, -10, -32], [4, 5, -56], [26, -44, -57], [43, -9, -36], [74, 16, 4], [98, 26, 10]], depth: 22, back: 40 },
  },
  horns: [
    { name: 'crownR', path: [[-34, -66, 6], [-42, -90, 6], [-51, -112, 4]], r: [16, 9, 1], fill: 'white' },
    { path: [[-10, -72, 6], [-13, -100, 8], [-9, -127, 6]], r: [18, 11, 1], fill: 'white' },
    { name: 'cowlick', path: [[16, -72, 6], [27, -98, 6], [36, -119, 2]], r: [17, 10, 1], fill: 'white' },
    { path: [[72, -42, 2], [92, -46, -3], [111, -44, -8]], r: [16, 10, 1], fill: 'white', pair: true },
    { name: 'sideL', path: [[80, -18, 2], [94, -4, -3], [101, 27, -8]], r: [14, 9, 1], fill: 'white' },
    { name: 'sideR', path: [[-80, -18, 2], [-94, -4, -3], [-101, 27, -8]], r: [14, 9, 1], fill: 'white' },
  ],
  extras: [
    // Locks down the back of the head.
    { on: 'head', name: 'lock', path: [[36, -54, -46], [54, -22, -70], [48, 16, -84]], r: [16, 15, 1], fill: 'white', pair: true },
    { on: 'head', name: 'nape', step: 1, path: [[0, -62, -48], [2, -22, -86], [-4, 26, -96]], r: [17, 18, 1], fill: 'white' },
    { on: 'body', name: 'hoodDown', at: [0, 76, -32], r: [36, 26, 16], fill: 'hood' }, // The hood lies down his back.
    { on: 'body', name: 'string', path: [[8, 78, 40], [11, 92, 45], [13, 106, 47]], r: 2.6, fill: 'white', pair: true }, // Over his sleeves when he sits.
  ],
  // The hood lies round his neck, its two sides meeting in a point under the chin, as in hoodie.jpg.
  neck: { fill: 'hood', hem: { line: [[0, 93, 1], [28, 85], [58, 80], [100, 75], [180, 77]], sym: true }, r: [44, 20, 36], spread: 0.1, flare: 0, proud: 3 },
  body: { fill: 'rib' }, // Under the hoodie's ribbed hem.
  coat: { fill: 'hoodie', hem: 130, bands: [{ from: 121, to: 130, fill: 'rib' }] },
  sit: { hand: [15, 119, 42], knee: [44, 115, 18], ankle: [48, 121, 32], foot: { c: [49, 121, 38], r: [19, 11.5, 16] } },
  arms: { fill: 'hoodie', r: [13, 14.5], zones: [{ from: 0.74, to: 0.87, fill: 'rib', grow: 1 }, { from: 0.87, fill: 'fur' }] },
  legs: { r: [15, 12], foot: 'white', zones: [{ from: 0.55, fill: 'white' }] },
  tail: { // White at the root and along its inner side.
    path: [[0, 0, 0], [35, 1, -20], [72, -12, -30], [100, -50, -26], [104, -112, -18]], r: [8, 18, 28, 25, 3],
    fill: 'white', zones: [{ from: 0.4, fill: 'fur', teeth: 4 }],
    tufts: [
      { t: 0.56, to: [46, 0, 0], r: 18, fill: 'fur' }, { t: 0.74, to: [38, -24, 0], r: 16, fill: 'fur' },
    ],
  },
});
