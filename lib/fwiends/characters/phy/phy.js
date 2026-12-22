/*
 * phy, a tuxedo eevee, the host. Colors from examples/icon.png, markings from examples/ref.png: a white blaze, tall
 * ears whose dark tips fold outward, a crest of two locks with a pale band each, and a coat of cookies and cream:
 * dark crumbs on the ruff, the forepaws and the big marbled tail, which has a dark cookie with one cream chip for its base.
 * The white is deepened a little so that it holds on paper.
 */
PhyFriends.define('phy', {
  palette: {
    fur: '#8c7979', white: '#f2e8df', iris: '#a3b549', blush: '#fbbfae', ink: '#2b1a22',
    dark: '#6d5a5c', inner: '#f9bcaa', marble: '#dcc2b8', crumb: '#5f4d50',
  },
  head: { r: [82, 70, 73] },
  eyes: { at: [33, 1], size: [15, 34], stroke: 'ink' },
  blush: { at: [55, 28], size: [26, 14] },
  marks: [
    // The blaze and the muzzle, whose cheeks end in scallops of fur. It stops under the chin, so none of it shows from behind.
    { half: [[0, -48, 1], [5, -27], [15, -6], [33, 12], [50, 14, 1], [61, 7], [72, 13, 1], [80, 15], [84, 25, 1], [85, 38], [60, 60], [0, 68]], fill: 'white' },
    // Cookie crumbs, no two alike: on the ruff,
    { on: 'neck', at: [-10, 80], points: [[-10, -7, 1], [2, -11, 1], [11, -3, 1], [7, 9, 1], [-7, 9, 1]], fill: 'crumb' },
    { on: 'neck', at: [15, 72], points: [[-6, -3, 1], [1, -6, 1], [6, 0, 1], [2, 6, 1], [-5, 4, 1]], fill: 'crumb' },
    { on: 'neck', at: [24, 87], points: [[-6, 3, 1], [1, -6, 1], [6, 4, 1]], fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [8, 84], size: [5, 5], fill: 'crumb' },
    { on: 'neck', at: [-33, 86], points: [[-5, -4, 1], [4, -6, 1], [6, 3, 1], [-3, 6, 1]], fill: 'crumb' },
    { on: 'neck', turn: 108, at: [0, 76], points: [[-7, -5, 1], [3, -8, 1], [8, 2, 1], [0, 8, 1], [-7, 5, 1]], fill: 'crumb' },
    { on: 'neck', turn: -112, at: [0, 74], points: [[-6, -5, 1], [5, -6, 1], [7, 4, 1], [-3, 7, 1]], fill: 'crumb' },
    { on: 'neck', turn: 165, at: [0, 74], points: [[-8, -4, 1], [1, -8, 1], [8, -1, 1], [4, 7, 1], [-6, 6, 1]], fill: 'crumb' },
    // on the forepaws,
    { on: 'handL', when: 'sit', shape: 'diamond', at: [20, 116], size: [7, 6], tilt: 20, fill: 'crumb' },
    { on: 'handR', when: 'sit', shape: 'triangle', at: [-13, 118], size: [8, 7], tilt: 200, fill: 'crumb' },
    // and on the tail, all the way round.
    { on: 'tail', t: 0.35, turn: 4, points: [[-6, -4, 1], [2, -7, 1], [7, 1, 1], [0, 7, 1], [-6, 4, 1]], fill: 'white' },
    { on: 'tail', t: 0.62, turn: 34, points: [[-11, -8, 1], [2, -13, 1], [12, -4, 1], [9, 10, 1], [-7, 11, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.56, turn: -8, points: [[-5, -4, 1], [3, -6, 1], [6, 2, 1], [-2, 6, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.76, turn: 30, points: [[-6, 5, 1], [0, -7, 1], [7, 5, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.87, turn: 12, shape: 'oval', size: [6, 6], fill: 'crumb' },
    { on: 'tail', t: 0.3, turn: 190, points: [[-6, -4, 1], [2, -7, 1], [7, 1, 1], [0, 7, 1], [-6, 4, 1]], fill: 'white' },
    { on: 'tail', t: 0.64, turn: 175, points: [[-11, -8, 1], [2, -13, 1], [12, -4, 1], [9, 10, 1], [-7, 11, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.76, turn: 215, points: [[-6, 5, 1], [0, -7, 1], [7, 5, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.68, turn: 110, points: [[-7, -5, 1], [3, -8, 1], [8, 2, 1], [0, 8, 1], [-7, 5, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.66, turn: -122, points: [[-7, -5, 1], [3, -8, 1], [8, 2, 1], [0, 8, 1], [-7, 5, 1]], fill: 'crumb' },
    // A pad under each hind foot, as in icon.png.
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 119], size: [14, 12], fill: 'inner' },
  ],
  ears: {
    at: [46, -50], tip: [87, -141], w: 62, face: 14, round: 0.8, fill: 'fur', inner: 'inner', inset: 0.34,
    fluff: { fill: 'innerShade', inset: 0.34, to: 0.36, teeth: 0 },
    zones: [{ from: 0.68, fill: 'dark' }],
    tufts: [
      { t: 0.22, x: -0.62, to: [23, -10], r: 11, fill: 'fur' }, { t: 0.06, x: -0.5, to: [21, -3], r: 10, fill: 'fur' },
      { t: 0.74, x: 0.75, to: [16, 17], r: 11, fill: 'dark' }, { t: 0.88, x: 0.3, to: [31, 5], r: 13, fill: 'dark' },
    ],
  },
  tufts: [
    { path: [[8, -66, 4], [-7, -90, 9], [-28, -108, 13]], r: [20, 18, 1.5], fill: 'marble' },
    { path: [[16, -62, 14], [4, -89, 12], [-28, -108, 14]], r: [28, 19, 1.5], zones: [{ from: 0.46, fill: 'dark', teeth: 3, bite: 0.7 }] },
    { path: [[-18, -66, 36], [-38, -73, 34], [-60, -50, 36]], r: [11, 11, 1.5], fill: 'marble' },
    { path: [[4, -56, 42], [-25, -65, 41], [-58, -47, 40]], r: [13, 12, 1.5], zones: [{ from: 0.38, fill: 'dark', teeth: 2, bite: 0.9 }] },
    { path: [[70, 0, -10], [89, 0, -10], [103, 12, -10]], r: [15, 11, 2], pair: true },
    { path: [[68, 18, -12], [85, 22, -12], [95, 35, -12]], r: [14, 10, 1.5], pair: true },
    { path: [[62, 30, 8], [77, 33, 6], [88, 39, 4]], r: [12, 9, 2], fill: 'white', pair: true },
  ],
  neck: { fill: 'white', trim: { fill: 'marble', width: 5 }, hem: { n: 9, front: 100, back: 88, depth: 12 }, r: [49, 22, 39], flare: 5, spread: 0.16 },
  arms: { r: [10, 12.5], zones: [{ from: 0.76, fill: 'white', teeth: 3 }] },
  legs: { foot: 'white', zones: [{ from: 0.75, fill: 'white', teeth: 3 }] },
  // The forepaws rest between the hind feet, which point at us at either side, as in examples/sketch.jpg.
  sit: { shoulder: [41, 70, 10], elbow: [31, 95, 32], hand: [17, 119, 46], knee: [46, 109, 18], ankle: [50, 117, 32], foot: { c: [51, 118, 38], r: [18, 15, 14] } },
  standing: { shoulder: [41, 70, 4], elbow: [49, 90, 8], hand: [51, 111, 14] },
  tail: {
    path: [[0, 0, 0], [42, 1, -10], [84, -16, -12], [106, -60, -8], [105, -110, -4], [92, -172, 0]], r: [10, 25, 35, 35, 28, 2],
    fill: 'crumb', zones: [{ from: 0.46, fill: 'marble', teeth: 5, grow: 2 }, { from: 0.61, fill: 'white', teeth: 4, grow: 3 }],
    tufts: [
      { t: 0.5, to: [38, -24, 0], r: 16, fill: 'marble' }, { t: 0.7, to: [36, -36, 0], r: 16, fill: 'white' },
      { t: 0.8, to: [30, -40, 0], r: 14, fill: 'white' }, { t: 0.7, to: [-34, -24, 0], r: 15, fill: 'white' },
    ],
  },
});
