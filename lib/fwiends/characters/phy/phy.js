/*
 * phy, a tuxedo eevee, the host. Colors from examples/icon.png, markings from examples/ref.png.
 * The white is deepened a little so that it holds on paper.
 */
PhyFriends.define('phy', {
  palette: {
    fur: '#8a7674', white: '#f5ede6', iris: '#a8bd4e', blush: '#f7bfae',
    dark: '#6e5c5b', inner: '#f8b9a6', plum: '#55404a',
  },
  head: { r: [82, 70, 73] },
  eyes: { at: [33, 1], size: [14, 33], stroke: 'plum' },
  blush: { at: [55, 27], size: [26, 14] },
  marks: [
    { half: [[0, -48, 1], [5, -27], [15, -5], [34, 12], [58, 10], [80, 15], [88, 34], [62, 64], [0, 78]], fill: 'white' },
    // Cookie crumbs on the ruff and the tail.
    { on: 'neck', shape: 'diamond', at: [-17, 82], size: [15, 17], tilt: 14, fill: 'fur' },
    { on: 'neck', shape: 'oval', at: [6, 76], size: [8, 7], fill: 'fur' },
    { on: 'neck', shape: 'diamond', at: [22, 88], size: [10, 11], tilt: 30, fill: 'fur' },
    { on: 'neck', shape: 'diamond', at: [2, 84], size: [14, 15], tilt: 20, turn: 150, fill: 'fur' },
    { on: 'tail', shape: 'diamond', t: 0.64, turn: 14, size: [17, 19], tilt: 20, fill: 'fur' },
    { on: 'tail', shape: 'oval', t: 0.76, turn: -32, size: [9, 9], fill: 'fur' },
    { on: 'tail', shape: 'diamond', t: 0.66, turn: 200, size: [16, 18], fill: 'fur' },
  ],
  ears: {
    at: [48, -54], tip: [92, -138], w: 54, face: 14, round: 0.7, bend: 0.1, fill: 'fur', inner: 'inner', inset: 0.3,
    zones: [{ from: 0.64, fill: 'dark' }],
    tufts: [{ t: 0.9, x: 0.6, to: [24, -4], r: 10, fill: 'dark' }, { t: 0.72, x: 1, to: [20, 7], r: 8, fill: 'dark' }],
  },
  tufts: [
    { path: [[10, -68, 0], [4, -96, 6], [-24, -100, 10]], r: [18, 14, 1.5] },
    { path: [[-18, -70, 16], [-44, -80, 24], [-66, -64, 28]], r: [11, 11, 1.5], fill: 'dark' },
    { path: [[74, 12, -10], [92, 14, -10], [104, 26, -10]], r: [14, 10, 1.5], pair: true },
  ],
  neck: { fill: 'white', hem: { n: 9, front: 106, back: 90, depth: 13 }, r: [44, 21, 36] },
  arms: { zones: [{ from: 0.6, fill: 'white', teeth: 3 }] },
  legs: { foot: 'white' },
  tail: {
    zones: [{ from: 0.42, fill: 'white', teeth: 4 }],
    tufts: [{ t: 0.82, to: [-30, -16, 4], r: 13, fill: 'white' }, { t: 0.55, to: [38, 2, 0], r: 13, fill: 'white' }],
  },
});
