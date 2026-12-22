/*
 * Alfie, a coral tabby cat. Colors from the color bar on examples/sheet.jpg, with the round glasses of glasses.png and
 * envelope.png. Only the white is deepened, a little, so that it holds on paper. The white of the face rises round the
 * eyes, so that they show clear inside the lenses. The eyes are brown over gold, as in glasses.png and envelope.png.
 */
PhyFriends.define('alfie', {
  palette: {
    fur: '#fd8666', white: '#f2eceb', iris: '#85450f', glow: '#e7a443', blush: '#fcbec3', red: '#d45739', grey: '#c6c6c8', black: '#2a2a2a',
  },
  eyes: { at: [34, 4], size: [17, 35], low: 'glow', split: 0.12, stroke: 'black' },
  blush: { at: [56, 35], size: [19, 11], tilt: -8 },
  mouth: { at: [0, 27], tongue: 'blush' },
  marks: [
    // The white muzzle: a point between the brows, and cheeks with a jagged edge under their tufts.
    { half: [[0, -42, 1], [5, -27], [13, -18], [24, -18], [36, -21], [49, -17], [59, -7], [68, 1], [83, 3, 1], [75, 9], [81, 15, 1], [73, 20], [76, 27, 1], [69, 34], [61, 39.5], [48, 44.8], [35, 48.2], [18, 50.4], [0, 51.2]], fill: 'white' },
    { turn: 180, half: [[0, 45], [28, 44.5], [38, 45.4], [36, 47], [25, 48.9], [0, 50.6]], fill: 'fur' }, // From behind, no white shows under the chin.
    { shape: 'oval', at: [31, -35.5], size: [18, 12], tilt: 10, pair: true, fill: 'white' },
    // The mark on the forehead, as the sheet takes it apart: a petal that stands above two crescents, and a dot below.
    { shape: 'oval', at: [0, -70], size: [11, 22], fill: 'red' },
    { shape: 'oval', at: [0, -51], size: [10, 10], fill: 'red' },
    { points: [[29, -76, 1], [17, -72], [10.5, -61], [14, -51], [27, -46, 1], [19.5, -60]], pair: true, fill: 'red' },
    // A flick of red on each cheek, by the corner of the eye.
    { shape: 'leaf', at: [73, 16.5], size: [7, 14], tilt: 48, pair: true, fill: 'red' },
    // The glasses: a lens round each eye, a bridge between them and an arm to the side of the head.
    { shape: 'ring', at: [34, 3], size: [52, 52], width: 3.4, lift: 1.5, pair: true, fill: 'black' },
    { shape: 'line', points: [[-8, 0], [-4, -2.4], [0, -3.2], [4, -2.4], [8, 0]], width: 3.4, lift: 1.5, fill: 'black' },
    { shape: 'line', points: [[60, -1], [76, -5], [87, -8]], width: 3.4, lift: 1.5, pair: true, fill: 'black' },
    // The white of the chest and belly, with the grey fringe the sheet gives it wherever it meets the coral.
    { on: 'neck', half: [[0, 40], [29, 46], [33.6, 66], [29, 82, 1], [16, 86], [0, 100, 1]], fill: 'grey' },
    { on: 'neck', half: [[0, 40], [27, 46], [32, 66], [26, 80, 1], [14, 84], [0, 100, 1]], fill: 'white' },
    { on: 'body', half: [[0, 50], [26, 58], [31, 80, 1], [28, 86], [31, 98, 1], [25, 106], [23, 118, 1], [14, 125], [0, 136]], fill: 'grey' },
    { on: 'body', half: [[0, 50], [22, 60], [26, 96], [16, 122], [0, 134]], fill: 'white' },
    // The tabby stripes: bars that slope in from behind over the hips and thighs, and, when Alfie stands, an eye of red below them and two across each arm.
    ...[['sit', 87], ['sit', 104], ['stand', 88], ['stand', 103]].map(([when, y]) => (
      { on: 'body', when, points: [[104, y - 20, 1], [98, y - 9], [74, y + 1], [52, y + 6], [46, y + 4], [49, y], [72, y - 8]], pair: true, fill: 'red' })),
    { on: 'body', when: 'stand', points: [[31, 121, 1], [54, 111], [80, 119, 1], [54, 131]], pair: true, fill: 'red' },
    { on: 'body', when: 'stand', points: [[39, 121, 1], [54, 117.5], [69, 120, 1], [54, 124.5]], pair: true, fill: 'fur' },
    ...[0.36, 0.5].map((t) => ({ on: 'arm', when: 'stand', t, turn: 100, points: [[-14, -1], [0, -3], [15, -1, 1], [0, 2.4]], fill: 'red' })),
    // The pink pads of the soles, and four black claws to a paw. Those of the hands lie along the arm, so that on a raised hand they point away from the wrist.
    { on: 'foot', when: 'sit', points: [[52, 118], [57.6, 120], [61, 124], [58.6, 128.6], [52, 127], [45.4, 128.6], [43, 124], [46.4, 120]], fill: 'blush' },
    ...[[41.4, 118, -35], [48.2, 113.8, -10], [55.8, 113.8, 10], [62.6, 118, 35]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'oval', at: [x, y], size: [5.6, 6.2], tilt, fill: 'blush' })),
    ...[[39.6, 111.8, -45], [47, 107, -15], [57, 107, 15], [64.4, 111.8, 45]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'drop', at: [x, y], tilt, size: [3.6, 5.6], fill: 'black' })),
    ...[[13, 178.5], [19, 180.5], [25, 180.5], [31, 178.5]].map((at) => ({ on: 'foot', when: 'stand', shape: 'drop', tilt: 180, at, size: [4, 5.6], fill: 'black' })),
    ...[['sit', 11.6], ['stand', 12.6]].flatMap(([when, b]) => [[-7.8, b - 2.6], [-2.7, b], [2.7, b], [7.8, b - 2.6]].map(([x, y]) => ({ on: 'arm', when, t: 1, lift: -3, points: [[x - 1.9, y], [x + 1.9, y], [x + 1.5, y + 3], [x, y + 6, 1], [x - 1.5, y + 3]], fill: 'black' }))),
    // The white underside of the tail, which runs from the rump up its inner side and leaves the tip and the back of it coral.
    ...[[0.4, -19], [0.49, -21], [0.58, -20], [0.67, -14]].map(([t, x]) => (
      { on: 'tail', t, turn: 47, points: [[x + 7, -19], [x - 5, 9, 1], [x + 4, 7], [x + 7, 19], [16, 19], [18, 0], [16, -19]], fill: 'white' })),
  ],
  // A coral rim, a broad ring of red and a white middle, as in envelope.png, with locks of the crown over the inner corner.
  ears: {
    at: [51, -52], tip: [87, -142], w: 80, face: 15, round: 0.8, crisp: 0.25, fill: 'fur', inner: 'red', inset: 0.13,
    fluff: { fill: 'white', inset: 0.46, to: 1, teeth: 0 },
    tufts: [{ t: 0.26, x: -0.76, to: [9, -25], r: 10 }, { t: 0.08, x: -0.6, to: [22, -19], r: 12 }],
  },
  tufts: [
    // The forelock, swept to Alfie's left.
    { path: [[-20, -66, 6], [-24, -88, 8], [-14, -108, 8]], r: [17, 12, 1] },
    { path: [[-2, -66, 10], [4, -98, 12], [26, -121, 10]], r: [23, 16, 1] },
    { path: [[16, -66, 14], [34, -86, 16], [55, -94, 16]], r: [17, 12, 1] },
    // The cheeks, as in glasses.png: two bold coral locks at the temple, and under the arm of the glasses two of the white,
    // each over a coral one, so that the white ends on fur and none of it shows from behind.
    { path: [[64, -26, -8], [88, -26, -14], [108, -19, -20]], r: [19, 12, 1], pair: true },
    { path: [[66, -6, -12], [90, -2, -18], [112, 9, -24]], r: [20, 13, 1], pair: true },
    { path: [[60, 15, -20], [84, 21, -26], [107, 32, -32]], r: [21, 14, 1], pair: true },
    { path: [[50, 26, -20], [70, 35, -26], [90, 45, -32]], r: [18, 12, 1], pair: true },
    { path: [[62, 12, 4], [82, 15, -8], [100, 23, -20]], r: [16, 10.5, 1], pair: true, fill: 'white' },
    { path: [[56, 26, 2], [72, 32, -10], [87, 41, -22]], r: [14, 9, 1], pair: true, fill: 'white' },
  ],
  fur: { body: false },
  neck: { fill: 'fur', hem: { n: 7, front: 84, back: 76, depth: 10 }, r: [46, 21, 36], flare: 0 },
  body: { fill: 'fur', build: [1.04, 1, 1.05], belly: 0.04 },
  arms: { zones: [{ from: 0.56, fill: 'grey', teeth: 3, bite: 0.4 }, { from: 0.68, fill: 'white', teeth: 3, bite: 0.4 }] },
  legs: { zones: [{ from: 0.64, fill: 'red', teeth: 3 }, { from: 0.8, to: 0.99, fill: 'grey', teeth: 3, bite: 0.25 }], foot: 'white' },
  // Seated, a foreleg is drawn in under the chest and its shoulder with it, so the shoulder is far out: it ends up at 41, and raised arms start at the sides.
  sit: { shoulder: [125, 76, 6], elbow: [26, 92, 32], hand: [16, 116, 42], knee: [45, 109, 20], ankle: [51, 115, 34], foot: { c: [52, 117, 42], r: [18, 16, 14] } },
  standing: { shoulder: [44, 72, 4], elbow: [49, 91, 8], hand: [51, 112, 14] },
  // It rises behind the right hip (the viewer's left), as in glasses.png and envelope.png, and well back, so that it sweeps behind Alfie in profile, as on the sheet.
  tail: {
    path: [[0, 0, 0], [-38, 3, -28], [-74, -8, -50], [-93, -44, -58], [-92, -86, -54], [-104, -128, -44]], r: [9, 23, 33, 32, 21, 1],
    plume: { from: 0.34, to: 0.86, rings: 5, n: 5, len: 1.15, r: 0.95 },
  },
});
