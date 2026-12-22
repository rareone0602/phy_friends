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
  eyes: { at: [34, 4], size: [16.5, 34], low: 'glow', split: 0.2, stroke: 'black' },
  blush: { at: [54, 38], size: [22, 12], tilt: 8 },
  marks: [
    { half: [[0, -37, 1], [8, -20], [20, -17], [40, -20], [56, -10], [66, 8], [84, 18], [84, 34], [54, 45], [28, 56], [0, 60]], fill: 'white' },
    { shape: 'oval', at: [27, -30], size: [17, 12], tilt: 10, pair: true, fill: 'white' },
    // The mark on the forehead: a petal over a dot, between two crescents.
    { shape: 'oval', at: [0, -63], size: [11, 20], fill: 'red' },
    { shape: 'oval', at: [0, -45], size: [9, 9], fill: 'red' },
    { points: [[27, -71, 1], [15, -66], [10, -57], [14, -48], [26, -43, 1], [19, -56]], pair: true, fill: 'red' },
    // The glasses: a lens round each eye, a bridge between them and an arm to the side of the head.
    { shape: 'ring', at: [34, 4], size: [48, 50], width: 3.6, lift: 3, pair: true, fill: 'black' },
    { shape: 'line', points: [[-10, 2], [0, -3], [10, 2]], width: 3.6, lift: 3, fill: 'black' },
    { shape: 'line', points: [[58, 0], [73, -4], [84, -6]], width: 3.6, lift: 3, pair: true, fill: 'black' },
    { points: [[62, 13, 1], [79, 10, 1], [71, 26, 1]], pair: true, fill: 'red' },
    { on: 'neck', half: [[0, 46], [27, 50], [30, 66], [24, 79, 1], [13, 76], [0, 91, 1]], fill: 'white' },
    { on: 'body', half: [[0, 50], [22, 60], [24, 96], [14, 122], [0, 132]], fill: 'white' },
    // The tabby stripes on the hips and thighs, and the pink pads of the soles.
    { on: 'body', shape: 'stripe', at: [46, 82], size: [30, 9], tilt: 166, pair: true, fill: 'red' },
    { on: 'body', shape: 'stripe', at: [48, 97], size: [34, 9], tilt: 166, pair: true, fill: 'red' },
    { on: 'leg', shape: 'leaf', t: 0.43, turn: 14, size: [10, 26], tilt: 90, fill: 'red' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 119], size: [16, 12], fill: 'blush' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [42, 109], size: [6, 6.5], fill: 'blush' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 107], size: [6, 6.5], fill: 'blush' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [60, 109], size: [6, 6.5], fill: 'blush' },
    // The white of the underside of the tail. It leaves the tip coral, and a rim that keeps its outline on paper.
    { on: 'tail', t: 0.6, turn: 22, points: [[-36, -44, 1], [-26, -24], [-29, -12, 1], [-17, -13], [-20, 7, 1], [-8, 1], [-7, 24, 1], [3, 9], [8, 28, 1], [15, 6], [15, -16], [0, -38]], fill: 'white' },
  ],
  // A coral rim, a red lining and a white middle, as in glasses.png.
  ears: {
    at: [51, -50], tip: [88, -134], w: 78, face: 15, round: 0.8, fill: 'fur', inner: 'red', inset: 0.2,
    fluff: { fill: 'white', inset: 0.46, to: 1, teeth: 0 },
  },
  // The forelock, and shaggy cheeks that sweep out and back.
  tufts: [
    { path: [[-2, -68, 8], [-6, -94, 12], [6, -113, 12], [30, -121, 10]], r: [22, 18, 10, 1] },
    { path: [[14, -68, 12], [36, -86, 16], [62, -90, 18]], r: [15, 12, 1] },
    { path: [[68, -14, -8], [88, -21, -16], [107, -31, -28]], r: [17, 11, 1], pair: true },
    { path: [[72, 6, -8], [93, 5, -16], [113, 4, -28]], r: [17, 11, 1], pair: true },
    { path: [[68, 25, 6], [86, 29, -10], [105, 34, -28]], r: [16, 11, 1], fill: 'white', pair: true },
    { path: [[54, 38, 6], [70, 46, -8], [85, 56, -22]], r: [15, 10, 1], fill: 'white', pair: true },
  ],
  neck: { fill: 'fur', hem: { n: 9, front: 82, back: 79, depth: 10 }, r: [38, 19, 33] },
  body: { build: [1.26, 1, 1.12], belly: 0.08 },
  arms: { zones: [{ from: 0.66, fill: 'white', teeth: 3, bite: 0.4 }] },
  legs: { zones: [{ from: 0.74, fill: 'red', teeth: 3 }], foot: 'white' },
  sit: { shoulder: [28, 67, 14], elbow: [26, 92, 32], hand: [16, 116, 42], knee: [45, 107, 20], ankle: [51, 114, 34], foot: { c: [53, 116, 42], r: [19, 17, 14] } },
  tail: {
    path: [[0, 0, 0], [42, 4, -14], [84, -8, -20], [105, -44, -16], [106, -84, -12], [122, -122, -8]], r: [9, 23, 34, 33, 21, 1],
    tufts: [{ t: 0.76, to: [-30, -20, 4], r: 15 }, { t: 0.64, to: [35, -26, 0], r: 17 }, { t: 0.46, to: [48, -6, 0], r: 17 }],
  },
});
