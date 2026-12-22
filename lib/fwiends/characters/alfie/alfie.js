/*
 * Alfie, a coral tabby cat. Colors from the color bar on examples/sheet.jpg, with the round glasses of glasses.png and
 * envelope.png. The white is deepened a little so that it holds on paper, and the red so that it parts from the shade
 * of the coral. The white of the face rises round the eyes, so that they show clear inside the lenses. The amber of the
 * eyes glows gold below, as in the pictures.
 */
PhyFriends.define('alfie', {
  palette: {
    fur: '#fb8a6c', white: '#f2e7e1', iris: '#a9610a', glow: '#dc9730', blush: '#fdb3a6', red: '#bf4629', black: '#3a3236',
  },
  eyes: { at: [34, 4], size: [16.5, 34], low: 'glow', split: 0.14, stroke: 'black' },
  blush: { at: [53, 38], size: [21, 11], tilt: 8 },
  marks: [
    // The white muzzle: a point between the brows, and cheeks cut into tufts that end on the coral behind them.
    { half: [[0, -40, 1], [6, -22], [18, -15], [38, -18], [54, -10], [64, 4], [79, 9, 1], [75, 17], [88, 24, 1], [78, 31], [84, 42, 1], [66, 46], [34, 54], [0, 57]], fill: 'white' },
    { shape: 'oval', at: [28, -33], size: [17, 11.5], tilt: 10, pair: true, fill: 'white' },
    // The mark on the forehead: a petal over a dot, between two crescents.
    { shape: 'oval', at: [0, -66], size: [10, 20], fill: 'red' },
    { shape: 'oval', at: [0, -49], size: [8.5, 8.5], fill: 'red' },
    { points: [[27, -74, 1], [15, -69], [10, -60], [14, -51], [26, -46, 1], [19, -59]], pair: true, fill: 'red' },
    // A flick of red on each cheek, by the corner of the eye.
    { points: [[63, 17, 1], [70, 16], [77, 12, 1], [75, 20], [68, 26, 1]], pair: true, fill: 'red' },
    // The glasses: a lens round each eye, a bridge between them and an arm to the side of the head.
    { shape: 'ring', at: [34, 3], size: [52, 51], width: 3.6, lift: 1.5, pair: true, fill: 'black' },
    { shape: 'line', points: [[-8, 1], [0, -2.5], [8, 1]], width: 3.6, lift: 1.5, fill: 'black' },
    { shape: 'line', points: [[60, -1], [74, -5], [90, -8]], width: 3.6, lift: 1.5, pair: true, fill: 'black' },
    { on: 'neck', half: [[0, 40], [27, 46], [32, 66], [26, 80, 1], [14, 84], [0, 100, 1]], fill: 'white' },
    { on: 'body', half: [[0, 50], [22, 60], [26, 96], [16, 122], [0, 134]], fill: 'white' },
    // The tabby stripes on the hips and thighs, and the pink pads of the soles.
    { on: 'body', when: 'sit', shape: 'stripe', at: [58, 87], size: [30, 9], tilt: 166, pair: true, fill: 'red' },
    { on: 'body', when: 'sit', shape: 'stripe', at: [64, 101], size: [32, 9], tilt: 166, pair: true, fill: 'red' },
    { on: 'body', when: 'stand', shape: 'stripe', at: [48, 108], size: [30, 8], tilt: 166, pair: true, fill: 'red' },
    { on: 'body', when: 'stand', shape: 'stripe', at: [42, 121], size: [28, 8], tilt: 166, pair: true, fill: 'red' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 120], size: [15, 11], fill: 'blush' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [42, 110], size: [6, 6.5], fill: 'blush' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 108], size: [6, 6.5], fill: 'blush' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [60, 110], size: [6, 6.5], fill: 'blush' },
    // The white of the underside of the tail. It leaves the tip coral, and a rim that keeps its outline on paper.
    { on: 'tail', t: 0.6, turn: 8, points: [[-10, -46, 1], [-17, -14], [-13, 14], [-6, 42, 1], [-1, 20], [4, 34, 1], [7, 10], [12, 20, 1], [13, -10], [6, -34]], fill: 'white' },
  ],
  // A coral rim, a red lining and a white middle, as in glasses.png.
  ears: {
    at: [51, -52], tip: [88, -138], w: 78, face: 15, round: 0.8, fill: 'fur', inner: 'red', inset: 0.2,
    fluff: { fill: 'white', inset: 0.46, to: 1, teeth: 0 },
  },
  // The forelock, swept to Alfie's left.
  tufts: [
    { path: [[-20, -66, 6], [-24, -88, 8], [-14, -108, 8]], r: [17, 12, 1] },
    { path: [[-2, -66, 10], [4, -98, 12], [26, -121, 10]], r: [23, 16, 1] },
    { path: [[16, -66, 14], [34, -86, 16], [55, -94, 16]], r: [17, 12, 1] },
  ],
  neck: { fill: 'fur', hem: { n: 9, front: 86, back: 79, depth: 10 }, r: [38, 19, 32], flare: 0 },
  body: { fill: 'fur', build: [1.16, 1, 1.1], belly: 0.06 },
  arms: { zones: [{ from: 0.66, fill: 'white', teeth: 3, bite: 0.4 }] },
  legs: { zones: [{ from: 0.64, fill: 'red', teeth: 3 }], foot: 'white' },
  sit: { shoulder: [28, 67, 14], elbow: [26, 92, 32], hand: [16, 116, 42], knee: [45, 109, 20], ankle: [51, 115, 34], foot: { c: [52, 117, 42], r: [18, 16, 14] } },
  tail: {
    path: [[0, 0, 0], [42, 4, -14], [84, -8, -20], [105, -44, -16], [108, -82, -12], [126, -118, -8]], r: [9, 23, 34, 33, 20, 1],
    tufts: [{ t: 0.64, to: [35, -26, 0], r: 17 }, { t: 0.46, to: [48, -6, 0], r: 17 }],
  },
});
