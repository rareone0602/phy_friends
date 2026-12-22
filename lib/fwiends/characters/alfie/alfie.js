/*
 * Alfie, a coral tabby cat. Colors from the color bar on examples/sheet.jpg, with the round glasses of glasses.png and
 * envelope.png. The white is deepened a little so that it holds on paper, and the red so that it parts from the shade
 * of the coral. The white of the face rises round the eyes, so that they show clear inside the lenses.
 */
PhyFriends.define('alfie', {
  palette: {
    fur: '#fb8a6c', white: '#f0e7e4', iris: '#b86f08', blush: '#fdb3a6', red: '#bf4629', black: '#3a3236',
  },
  eyes: { at: [34, 3], size: [14, 32], stroke: 'black' },
  blush: { at: [54, 39], size: [22, 11], tilt: 10 },
  marks: [
    { half: [[0, -37, 1], [8, -20], [20, -17], [40, -20], [56, -10], [66, 8], [84, 18], [86, 38], [56, 57], [0, 69]], fill: 'white' },
    { shape: 'oval', at: [27, -30], size: [17, 11], tilt: 14, pair: true, fill: 'white' },
    // The mark on the forehead: a petal over a dot, between two crescents.
    { shape: 'oval', at: [0, -63], size: [11, 20], fill: 'red' },
    { shape: 'oval', at: [0, -45], size: [9, 9], fill: 'red' },
    { points: [[27, -71, 1], [15, -66], [10, -57], [14, -48], [26, -43, 1], [19, -56]], pair: true, fill: 'red' },
    // The glasses: a lens round each eye, a bridge between them and an arm to the side of the head.
    { shape: 'ring', at: [34, 4], size: [48, 50], width: 3.6, lift: 3, pair: true, fill: 'black' },
    { shape: 'line', points: [[-10, 2], [0, -3], [10, 2]], width: 3.6, lift: 3, fill: 'black' },
    { shape: 'line', points: [[58, 0], [74, -5], [96, -8]], width: 3.6, lift: 3, pair: true, fill: 'black' },
    { points: [[62, 13, 1], [79, 10, 1], [71, 26, 1]], pair: true, fill: 'red' },
    { on: 'neck', half: [[0, 46], [30, 50], [33, 74], [26, 96, 1], [15, 90], [0, 114, 1]], fill: 'white' },
    { on: 'body', half: [[0, 50], [22, 60], [24, 96], [14, 122], [0, 132]], fill: 'white' },
    // The tabby stripes on the hips and thighs, and the pink pads of the soles.
    { on: 'body', shape: 'stripe', at: [40, 98], size: [30, 11], tilt: 168, pair: true, fill: 'red' },
    { on: 'body', shape: 'stripe', at: [38, 115], size: [27, 10], tilt: 158, pair: true, fill: 'red' },
    { on: 'leg', shape: 'leaf', t: 0.43, turn: 14, size: [10, 26], tilt: 90, fill: 'red' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 119], size: [16, 12], fill: 'blush' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [42, 109], size: [6, 6.5], fill: 'blush' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 107], size: [6, 6.5], fill: 'blush' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [60, 109], size: [6, 6.5], fill: 'blush' },
    // The white of the underside of the tail, which leaves its tip coral.
    { on: 'tail', t: 0.6, turn: 38, points: [[-4, 40, 1], [-17, 16], [-13, 0, 1], [-19, -14], [-11, -26, 1], [-6, -46, 1], [12, -22], [18, 8], [12, 30]], fill: 'white' },
  ],
  ears: { at: [50, -52], tip: [87, -138], w: 70, face: 16, round: 0.7, fill: 'red', back: 'fur', inner: 'white', inset: 0.4 },
  tufts: [
    { path: [[2, -70, 8], [2, -96, 12], [24, -110, 12]], r: [18, 14, 1.5] },
    { path: [[14, -68, 12], [36, -84, 16], [54, -82, 18]], r: [13, 10, 1.5] },
    { path: [[74, 2, -10], [92, 2, -10], [106, 9, -10]], r: [14, 10, 1.5], pair: true },
    { path: [[72, 17, -10], [90, 20, -10], [103, 31, -10]], r: [12, 9, 1.5], pair: true },
    { path: [[66, 34, -8], [82, 41, -8], [92, 53, -8]], r: [13, 9, 1.5], fill: 'white', pair: true },
  ],
  neck: { fill: 'fur', hem: { n: 9, front: 106, back: 90, depth: 13 }, r: [44, 21, 36] },
  arms: { zones: [{ from: 0.55, fill: 'white', teeth: 3 }] },
  legs: { zones: [{ from: 0.74, fill: 'red', teeth: 3 }], foot: 'white' },
  sit: { hand: [16, 116, 42], knee: [42, 110, 22], ankle: [48, 114, 36], foot: { c: [51, 116, 42], r: [18, 16, 14] } },
  tail: { tufts: [{ t: 0.84, to: [-30, -14, 4], r: 14 }, { t: 0.56, to: [50, -12, 0], r: 16 }] },
});
