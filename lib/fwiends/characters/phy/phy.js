/*
 * phy, a tuxedo eevee, the host. Colors from examples/icon.png, markings from examples/ref.png: a white blaze, tall
 * ears whose dark tips fold outward, a crest with a pale band, and a coat of cookies and cream: dark crumbs on the
 * ruff, the paws and the marbled tail, which has a dark cookie for its base.
 * The white is deepened a little so that it holds on paper.
 */
PhyFriends.define('phy', {
  palette: {
    fur: '#8c7979', white: '#f2e8df', iris: '#a3b549', blush: '#fbbfae', ink: '#33232a',
    dark: '#6d5a5c', inner: '#f9bcaa', marble: '#dcc2b8', crumb: '#5f4d50',
  },
  head: { r: [82, 70, 73] },
  eyes: { at: [33, 1], size: [14, 33], stroke: 'ink' },
  blush: { at: [55, 27], size: [26, 14] },
  marks: [
    { half: [[0, -48, 1], [5, -27], [15, -5], [34, 12], [58, 10], [80, 15], [88, 34], [62, 64], [0, 78]], fill: 'white' },
    // Cookie crumbs, of all shapes, on the ruff, the paws and the tail.
    { on: 'neck', shape: 'diamond', at: [-17, 80], size: [18, 19], tilt: 14, fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [4, 74], size: [8, 7], fill: 'crumb' },
    { on: 'neck', shape: 'triangle', at: [21, 85], size: [13, 12], tilt: 30, fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [-2, 94], size: [7, 8], fill: 'crumb' },
    { on: 'neck', shape: 'diamond', at: [2, 82], size: [16, 16], tilt: 20, turn: 150, fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [0, 78], size: [9, 9], turn: 90, fill: 'crumb' },
    { on: 'neck', shape: 'triangle', at: [0, 80], size: [13, 12], turn: -95, fill: 'crumb' },
    { on: 'tail', shape: 'oval', t: 0.62, turn: 60, size: [30, 34], fill: 'marble' },
    { on: 'tail', shape: 'oval', t: 0.7, turn: 215, size: [30, 38], fill: 'marble' },
    { on: 'tail', shape: 'diamond', t: 0.66, turn: 8, size: [20, 22], tilt: 20, fill: 'crumb' },
    { on: 'tail', shape: 'oval', t: 0.8, turn: -28, size: [10, 10], fill: 'crumb' },
    { on: 'tail', shape: 'triangle', t: 0.84, turn: 34, size: [12, 12], fill: 'crumb' },
    { on: 'tail', shape: 'diamond', t: 0.64, turn: 190, size: [19, 21], fill: 'crumb' },
    { on: 'tail', shape: 'oval', t: 0.8, turn: 160, size: [10, 10], fill: 'crumb' },
  ],
  ears: {
    at: [46, -54], tip: [92, -136], w: 58, face: 14, round: 0.72, bend: 0.12, fill: 'fur', inner: 'inner', inset: 0.3,
    zones: [{ from: 0.66, fill: 'dark' }],
    tufts: [{ t: 0.9, x: 0.6, to: [22, 2], r: 11, fill: 'dark' }, { t: 0.74, x: 1, to: [20, 9], r: 9, fill: 'dark' }],
  },
  tufts: [
    { path: [[14, -68, 0], [2, -98, 6], [-28, -102, 10]], r: [20, 15, 1.5], zones: [{ from: 0.5, fill: 'dark' }] },
    { path: [[-16, -68, 20], [-42, -78, 28], [-62, -60, 34]], r: [12, 12, 1.5], fill: 'marble' },
    { path: [[-10, -66, 22], [-34, -72, 32], [-52, -56, 38]], r: [11, 10, 1.5], fill: 'dark' },
    { path: [[74, 8, -10], [92, 10, -10], [106, 20, -10]], r: [13, 10, 1.5], pair: true },
    { path: [[72, 24, -14], [86, 28, -14], [96, 40, -14]], r: [12, 9, 1.5], pair: true },
  ],
  neck: { fill: 'white', hem: { n: 9, front: 106, back: 90, depth: 13 }, r: [44, 21, 36] },
  arms: { zones: [{ from: 0.6, fill: 'white', teeth: 3 }] },
  legs: { foot: 'white', zones: [{ from: 0.75, fill: 'white', teeth: 3 }] },
  tail: {
    fill: 'crumb', zones: [{ from: 0.4, fill: 'white', teeth: 5 }],
    tufts: [{ t: 0.82, to: [-30, -16, 4], r: 13, fill: 'white' }, { t: 0.55, to: [38, 2, 0], r: 13, fill: 'white' }],
  },
});
