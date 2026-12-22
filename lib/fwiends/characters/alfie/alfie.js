/*
 * Alfie, a coral tabby cat. Colors from the color bar on examples/sheet.jpg, with the round glasses of
 * glasses.png and envelope.png. The white is deepened a little so that it holds on paper.
 */
PhyFriends.define('alfie', {
  palette: {
    fur: '#fb8a6c', white: '#f3eeee', iris: '#cf7f1a', blush: '#fdb3a6', red: '#d2583b', black: '#3a3236',
  },
  eyes: { at: [33, 3], size: [14, 32], stroke: 'black' },
  blush: { at: [60, 32], size: [22, 11] },
  marks: [
    { half: [[0, -34, 1], [10, -10], [26, 8], [50, 14], [72, 14], [96, 22], [90, 46], [60, 76], [0, 82]], fill: 'white' },
    { shape: 'oval', at: [24, -26], size: [14, 11], tilt: 20, pair: true, fill: 'white' },
    { shape: 'oval', at: [0, -59], size: [10, 20], fill: 'red' }, // The mark on the forehead: a petal, a dot, two crescents.
    { shape: 'oval', at: [0, -42.5], size: [8, 8], fill: 'red' },
    { points: [[24, -67, 1], [13, -63], [9, -55], [13, -47], [24, -43, 1], [18, -55]], pair: true, fill: 'red' },
    { shape: 'ring', at: [34, 4], size: [47, 49], width: 3.6, lift: 3, pair: true, fill: 'black' },
    { shape: 'line', points: [[-10.5, 2], [0, -3], [10.5, 2]], width: 3.6, lift: 3, fill: 'black' },
    { shape: 'line', points: [[57.5, 0], [74, -5], [96, -8]], width: 3.6, lift: 3, pair: true, fill: 'black' },
    { points: [[60, 12, 1], [76, 9, 1], [68, 23, 1]], pair: true, fill: 'red' },
    { on: 'neck', half: [[0, 46], [30, 50], [33, 74], [26, 96, 1], [15, 90], [0, 114, 1]], fill: 'white' },
    { on: 'body', half: [[0, 50], [22, 60], [24, 96], [14, 122], [0, 132]], fill: 'white' },
    { on: 'body', shape: 'stripe', at: [40, 100], size: [26, 9], tilt: 168, pair: true, fill: 'red' },
    { on: 'body', shape: 'stripe', at: [38, 116], size: [24, 9], tilt: 158, pair: true, fill: 'red' },
    { on: 'leg', shape: 'leaf', t: 0.46, turn: 14, size: [9, 24], tilt: 90, fill: 'red' },
  ],
  ears: { at: [50, -52], tip: [86, -138], w: 64, face: 16, round: 0.65, fill: 'red', back: 'fur', inner: 'white', inset: 0.38 },
  tufts: [
    { path: [[4, -70, 8], [2, -94, 12], [22, -106, 12]], r: [17, 13, 1.5] },
    { path: [[14, -68, 12], [34, -82, 16], [50, -78, 18]], r: [12, 9, 1.5] },
    { path: [[74, 6, -10], [92, 6, -10], [104, 14, -10]], r: [14, 10, 1.5], pair: true },
    { path: [[68, 30, -8], [86, 36, -8], [98, 48, -8]], r: [14, 10, 1.5], fill: 'white', pair: true },
  ],
  neck: { fill: 'fur', hem: { n: 9, front: 106, back: 90, depth: 13 }, r: [44, 21, 36] },
  arms: { zones: [{ from: 0.55, fill: 'white', teeth: 3 }] },
  legs: { zones: [{ from: 0.72, fill: 'red' }], foot: 'white' },
  tail: { zones: [{ from: 0.66, fill: 'white', teeth: 4 }], tufts: [{ t: 0.84, to: [-28, -14, 4], r: 13, fill: 'white' }, { t: 0.56, to: [52, -14, 0], r: 17 }] },
});
