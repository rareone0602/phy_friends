/*
 * tanyuan, a tan dog. Colors from examples/ramen.jpg, helped by bust.jpg; the hoodie from hoodie.jpg. The
 * white is deepened a little so that it holds on paper.
 */
PhyFriends.define('tanyuan', {
  palette: {
    fur: '#eab27f', white: '#efeef3', iris: '#cf4f45', blush: '#fbb9ae', inner: '#aa7d5c', red: '#c65a4d',
    hoodie: '#6d879d', rib: '#526579', hood: '#dcdde2',
  },
  eyes: { at: [33, 3], size: [15, 33] },
  blush: { at: [58, 32], size: [25, 12] },
  marks: [
    { half: [[0, 4], [14, 12], [24, 22], [44, 22], [66, 26], [96, 20], [92, 44], [60, 76], [0, 82]], fill: 'white' },
    { shape: 'oval', at: [33, -23], size: [20, 13], tilt: -10, pair: true, fill: 'white' },
    { points: [[48, 15, 1], [70, 13, 1], [57, 30, 1]], pair: true, fill: 'red' },
    { on: 'hair', points: [[2, -72, 1], [16, -54], [6, -48, 1], [10, -26, 1], [-10, -48], [0, -54, 1]], fill: 'red' },
    { on: 'hair', points: [[-40, -66, 1], [-46, -44], [-60, -30, 1], [-56, -52]], fill: 'red' },
    { on: 'hair', points: [[42, -62, 1], [56, -46], [58, -24, 1], [46, -42]], fill: 'red' },
    { on: 'spike', shape: 'leaf', t: 0.36, size: [7, 21], fill: 'red' },
    { on: 'hair', turn: 150, points: [[-10, -40, 1], [6, -14], [4, 14, 1], [-10, -10]], fill: 'red' },
    { on: 'hair', turn: 205, points: [[-10, -30, 1], [8, -6], [0, 22, 1], [-8, 0]], fill: 'red' },
    { on: 'coat', shape: 'pill', at: [12, 94], size: [5, 26], tilt: -4, pair: true, fill: 'white' },
  ],
  ears: {
    at: [52, -54], w: 54, face: 14, round: 0.75, fill: 'fur', inner: 'inner', inset: 0.28,
    R: { tip: [84, -130] },
    L: { tip: [80, -132], fold: { at: 0.6, drop: 48, out: 12, forward: 20, spread: 1 } },
  },
  tufts: [{ path: [[70, 34, -8], [88, 38, -8], [100, 48, -8]], r: [14, 10, 1.5], fill: 'white', pair: true }],
  hair: {
    fill: 'white', proud: 8, flare: 7,
    hem: { tips: [[-78, 22, -16], [-58, 4, -44], [-33, -37, -52], [-9, -10, -34], [6, 4, -52], [33, -37, -44], [58, 4, -16], [78, 22, 4]], depth: 22, back: 46 },
  },
  horns: [
    { path: [[8, -76, 6], [16, -104, 6], [6, -126, 2]], r: [17, 11, 1], fill: 'white' },
    { path: [[-20, -72, 6], [-28, -96, 8], [-48, -106, 6]], r: [16, 10, 1], fill: 'white' },
    { path: [[28, -70, 6], [40, -90, 6], [38, -104, 6]], r: [12, 7, 1], fill: 'white' },
    { name: 'spike', path: [[86, -16, 4], [104, -22, 0], [122, -14, -6]], r: [12, 10, 1], fill: 'white', pair: true },
    { path: [[88, 12, 4], [104, 18, -2], [116, 34, -8]], r: [11, 9, 1], fill: 'white', pair: true },
  ],
  extras: [ // Locks down the back of the head.
    { on: 'head', name: 'lock', path: [[36, -54, -46], [52, -22, -72], [44, 14, -86]], r: [16, 15, 1], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[0, -62, -48], [2, -22, -86], [-4, 24, -98]], r: [17, 18, 1], fill: 'white' },
  ],
  neck: { kind: 'roll', fill: 'hood', r: 13 },
  coat: { fill: 'hoodie', hem: 126, bands: [{ from: 118, to: 126, fill: 'rib' }] },
  arms: { fill: 'hoodie', r: [13, 14.5], zones: [{ from: 0.66, to: 0.78, fill: 'rib', grow: 1 }, { from: 0.78, fill: 'fur' }] },
  legs: { foot: 'white' },
  tail: { fill: 'white', zones: [{ from: 0.4, fill: 'fur', teeth: 4 }], tufts: [{ t: 0.6, to: [44, -12, 0], r: 15, fill: 'fur' }, { t: 0.84, to: [-30, -14, 4], r: 13, fill: 'fur' }] }, // White at the root.
});
