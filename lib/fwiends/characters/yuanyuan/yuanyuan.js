/*
 * YuanYuan, a white cat with lavender hair. Face and hair from examples/icon.png, the color standard;
 * the body, the tail and the ankle cord from 2507.png and the yukata from 2508.png.
 * The white is deepened a little so that it holds on paper.
 */
PhyFriends.define('yuanyuan', {
  palette: {
    fur: '#f7ebe6', hair: '#a6a4c8', iris: '#97423a', blush: '#ffb3a4',
    glow: '#dd8f88', pink: '#f7c6bf', navy: '#575b84', pale: '#b9c8ea', red: '#c2524d',
  },
  eyes: { at: [33, 4], size: [15, 33], low: 'glow', split: 0.3 },
  blush: { at: [57, 27], size: [25, 14] },
  marks: [
    // The strands of the cord.
    ...[-150, -100, -50, 0, 50, 100, 150].map((turn) => ({ on: 'legR', shape: 'pill', t: 0.7, turn, size: [5.5, 26], tilt: 32, lift: 4.5, fill: 'fur' })),
    { shape: 'oval', at: [28, -28], size: [16, 16], fill: 'pink', pair: true },
    { on: 'coat', points: [[-26, 50, 1], [26, 50, 1], [-2, 90, 1]], fill: 'fur' },
    { on: 'coat', points: [[-34, 50, 1], [-22, 50, 1], [6, 86, 1], [-2, 94, 1]], fill: 'pale' },
    { on: 'coat', points: [[22, 50, 1], [34, 50, 1], [-6, 100, 1], [-10, 90, 1]], fill: 'pale' },
    ...[[-35, 121], [-18, 114], [0, 121], [18, 114], [35, 121]].flatMap((at) => [0, 180].map((turn) => ({ on: 'coat', shape: 'oval', at, turn, size: [8, 8], fill: 'pale' }))),
    ...[[0.14, 20], [0.36, -25], [0.36, 65], [0.2, 130], [0.42, 170]].map(([t, turn]) => ({ on: 'arm', shape: 'oval', t, turn, size: [8, 8], fill: 'pale' })),
  ],
  ears: {
    at: [54, -46], tip: [96, -112], w: 62, face: 16, round: 0.5, fill: 'hair', inner: 'pink', inset: 0.22,
    fluff: { fill: 'fur', inset: 0.42, to: 0.5 },
  },
  hair: {
    fill: 'hair', proud: 7, flare: 4,
    hem: { sym: true, tips: [[0, -24, -64], [38, -28, -44], [68, 18, -8]], depth: 18, back: 29 },
  },
  // The curl on his crown.
  horns: [
    { path: [[6, -74, 0], [26, -96, 2], [24, -128, 4], [-4, -142, 6], [-26, -124, 8], [-16, -106, 8]], r: [9, 10, 13, 13, 9, 2], fill: 'hair' },
    { path: [[74, -32, 8], [90, -34, 8], [105, -22, 8]], r: [15, 11, 1.5], fill: 'hair', pair: true },
    { path: [[85, -3, 8], [92, -1, 8], [102, 10, 8]], r: [8, 8, 1.5], fill: 'hair', pair: true },
  ],
  tufts: [
    { path: [[70, 20, -6], [92, 20, -6], [106, 28, -6]], r: [14, 9, 1.5], pair: true },
    { path: [[62, 36, -6], [80, 42, -6], [90, 54, -6]], r: [13, 8, 1.5], pair: true },
  ],
  coat: { fill: 'navy', hem: 130, proud: 5, skirt: 0.85 },
  arms: { fill: 'navy', r: [13, 15], zones: [{ from: 0.66, fill: 'fur' }] },
  // A red and white cord round his right ankle.
  legs: { R: { foot: 'fur', zones: [{ from: 0.58, to: 0.86, fill: 'red', grow: 4.5 }] } },
  tail: { path: [[0, 0, 0], [36, 8, -18], [72, -4, -28], [92, -40, -26], [84, -84, -18]], r: [9, 12, 14, 15, 9] },
  extras: [
    { on: 'body', name: 'sash', wrap: 'body', top: 92, hem: 108, proud: 6.5, skirt: 0.82, fill: 'pale' },
    { on: 'body', name: 'bow', at: [19, 86, -46], r: [19, 13, 8], tilt: -20, fill: 'pale', pair: true },
    { on: 'body', name: 'bowTail', path: [[4, 96, -46], [14, 108, -48], [21, 118, -46]], r: [5, 7, 7], fill: 'pale', pair: true },
    { on: 'body', name: 'knot', at: [0, 90, -53], r: [8, 8, 5], fill: 'pale', step: 1 },
  ],
});
