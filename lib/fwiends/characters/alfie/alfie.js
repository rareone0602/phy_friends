/*
 * Alfie, a coral tabby cat. Colors from the color bar on examples/sheet.jpg, with the round glasses of glasses.png and
 * envelope.png. Only the white is deepened, a little, so that it holds on paper. The white of the face rises round the
 * eyes, so that they show clear inside the lenses. The eyes are brown over gold, as in glasses.png and envelope.png.
 */
PhyFriends.define('alfie', {
  palette: {
    fur: '#fd8666', white: '#f2eceb', iris: '#85450f', glow: '#e7a443', blush: '#fcbec3', red: '#d45739', grey: '#c6c6c8', black: '#2a2a2a',
  },
  // A round cat's face, broad at the eyes, with a short muzzle and a flat chin, as in glasses.png and the side view of the sheet.
  head: { cheeks: 0.07, cheekY: 0.3, jaw: 0.08, flat: 0.55, muzzle: { out: 0.21, w: 0.18, h: 0.18, y: 0.53, blunt: 0.1 } },
  // Big and round, with the one catchlight that glasses.png and envelope.png draw. It sits high, so that a sad eye's lid hides all of it.
  eyes: { at: [34, 3], size: [26.8, 34], shape: 'oval', low: 'glow', split: 0.17, stroke: 'black', shine: { fill: 'white', at: [0.04, -0.285], size: [0.3, 0.22] } },
  blush: { at: [51, 33], size: [18, 10], tilt: 8 },
  // All three pictures have the small dark nose and the smile of a cat.
  nose: { at: [0, 17.5], shape: 'triangle', size: [9.5, 6.5] },
  mouth: { at: [0, 27], tongue: 'blush', rest: [[-12, -2.6], [-10, 0], [-7, 1.6], [-4, 1.4], [-1.6, 0], [0, -2, 1], [1.6, 0], [4, 1.4], [7, 1.6], [10, 0], [12, -2.6]] },
  marks: [
    // The white muzzle: a point between the brows, and cheeks cut into tufts that end on the coral behind them.
    { half: [[0, -40, 1], [6, -22], [18, -15], [38, -18], [54, -10], [64, 4], [86, 7, 1], [84, 13], [103, 17, 1], [94, 25], [96, 31, 1], [82, 36], [83, 43, 1], [62, 46], [34, 50], [0, 52]], fill: 'white' },
    { shape: 'oval', at: [28, -33], size: [16, 11], tilt: 10, pair: true, fill: 'white' },
    // The mark on the forehead, as the sheet takes it apart: a petal that stands above two crescents, and a dot below.
    { shape: 'oval', at: [0, -69], size: [9.5, 20], fill: 'red' },
    { shape: 'oval', at: [0, -49.5], size: [9.5, 9.5], fill: 'red' },
    { points: [[26, -73, 1], [15, -69], [9.5, -60], [13.5, -51], [25, -46, 1], [18, -59]], pair: true, fill: 'red' },
    // A flick of red on each cheek, by the corner of the eye.
    { points: [[63, 17, 1], [70, 16], [77, 12, 1], [75, 20], [68, 26, 1]], pair: true, fill: 'red' },
    // The glasses: a lens round each eye, a bridge between them and an arm to the side of the head.
    { shape: 'ring', at: [34, 3], size: [48, 48], width: 3.3, lift: 1.5, pair: true, fill: 'black' },
    { shape: 'line', points: [[-10, 1], [-5, -1.6], [0, -2.5], [5, -1.6], [10, 1]], width: 3.3, lift: 1.5, fill: 'black' },
    { shape: 'line', points: [[58, -1], [74, -5], [90, -9]], width: 3.3, lift: 1.5, pair: true, fill: 'black' },
    // The white of the chest and belly, with the grey fringe the sheet gives it wherever it meets the coral.
    { on: 'neck', half: [[0, 40], [29, 46], [33.6, 66], [29, 82, 1], [16, 86], [0, 100, 1]], fill: 'grey' },
    { on: 'neck', half: [[0, 40], [27, 46], [32, 66], [26, 80, 1], [14, 84], [0, 100, 1]], fill: 'white' },
    { on: 'body', half: [[0, 50], [26, 58], [31, 80, 1], [28, 86], [31, 98, 1], [25, 106], [23, 118, 1], [14, 125], [0, 136]], fill: 'grey' },
    { on: 'body', half: [[0, 50], [22, 60], [26, 96], [16, 122], [0, 134]], fill: 'white' },
    // The tabby stripes: bars that slope in from behind over the hips and thighs, an eye of red below them when Alfie stands, and two across each arm.
    ...[['sit', 87], ['sit', 104], ['stand', 88], ['stand', 103]].map(([when, y]) => (
      { on: 'body', when, points: [[104, y - 20, 1], [98, y - 9], [74, y + 1], [52, y + 6], [46, y + 4], [49, y], [72, y - 8]], pair: true, fill: 'red' })),
    ...[0.1, 0.38].map((t) => ({ on: 'leg', when: 'sit', t, turn: -130, points: [[-22, 0, 1], [0, -3.4], [15, -2.6], [18, 0], [15, 2.6], [0, 3.4]], fill: 'red' })),
    { on: 'body', when: 'stand', points: [[31, 121, 1], [54, 111], [80, 119, 1], [54, 131]], pair: true, fill: 'red' },
    { on: 'body', when: 'stand', points: [[39, 121, 1], [54, 117.5], [69, 120, 1], [54, 124.5]], pair: true, fill: 'fur' },
    ...[0.36, 0.5].map((t) => ({ on: 'arm', t, turn: 100, points: [[-14, -1], [0, -3], [15, -1, 1], [0, 2.4]], fill: 'red' })),
    // The pink pads of the soles, and four black claws to a paw. Those of the hands lie along the arm, so that on a raised hand they point away from the wrist.
    { on: 'foot', when: 'sit', points: [[52, 118], [57.6, 120], [61, 124], [58.6, 128.6], [52, 127], [45.4, 128.6], [43, 124], [46.4, 120]], fill: 'blush' },
    ...[[40.6, 117.6, -35], [48, 112.8, -10], [56, 112.8, 10], [63.4, 117.6, 35]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'oval', at: [x, y], size: [5.6, 6.2], tilt, fill: 'blush' })),
    ...[[38.4, 110.8, -50], [46.6, 105, -15], [57.4, 105, 15], [65.6, 110.8, 50]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'drop', at: [x, y], tilt, size: [3.8, 6.4], fill: 'black' })),
    ...[[13, 178.5], [19, 180.5], [25, 180.5], [31, 178.5]].map((at) => ({ on: 'foot', when: 'stand', shape: 'drop', tilt: 180, at, size: [4, 5.6], fill: 'black' })),
    ...[['sit', 11.6], ['stand', 12.6]].flatMap(([when, b]) => [[-7.8, b - 2.6], [-2.7, b], [2.7, b], [7.8, b - 2.6]].map(([x, y]) => ({ on: 'arm', when, t: 1, lift: -3, points: [[x - 1.9, y], [x + 1.9, y], [x + 1.5, y + 3], [x, y + 6, 1], [x - 1.5, y + 3]], fill: 'black' }))),
    // The white underside of the tail, which runs from the rump up its inner side and leaves the tip and the back of it coral.
    { on: 'tail', t: 0.33, turn: 5, points: [[8, -34, 1], [-8, -10], [-15, 14], [-10, 28], [30, 28], [38, 0], [30, -20]], fill: 'white' },
    { on: 'tail', t: 0.46, turn: 5, points: [[-13, -24], [-24, -4, 1], [-15, -2], [-21, 18, 1], [-10, 20], [32, 26], [40, 0], [34, -22]], fill: 'white' },
    { on: 'tail', t: 0.6, turn: 5, points: [[-13, -26], [-22, -4, 1], [-13, -5], [-17, 16, 1], [-8, 13], [-9, 32, 1], [-1, 26], [3, 50, 1], [13, 30], [27, 6], [34, -26]], fill: 'white' },
  ],
  // Red to the outer edge with a white middle, and coral only along the side towards the crown, as on the sheet and in glasses.png.
  ears: {
    at: [51, -52], tip: [88, -138], w: 78, face: 15, round: 0.8, fill: 'red', back: 'fur',
    fluff: { fill: 'white', inset: 0.5, to: 1, teeth: 0 },
    tufts: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ t: 0.14 + i * 0.075, x: -0.76, to: [6, -11, -2], r: 10 - i * 0.9, fill: 'fur' })), // Short ones in a row, which stay on the edge as the ear droops.
  },
  // Shaggy at the cheeks, as in glasses.png. The white tufts are the front two of the lower rows, and those behind them are coral, as the back of the sheet has it.
  fur: { head: [
    { y: -38, n: 4, len: 13, r: 12, down: 0.1 }, { y: -19, n: 4, len: 17, r: 12, down: 0.2 }, { y: 0, n: 5, len: 20, r: 11, down: 0.25 },
    { y: 18, n: 5, len: 21, r: 11, from: 60, down: 0.35 }, { y: 34, n: 4, len: 18, r: 11, from: 64, down: 0.6 },
  ] },
  // The forelock, swept to Alfie's left.
  tufts: [
    { path: [[-20, -66, 6], [-24, -88, 8], [-14, -108, 8]], r: [17, 12, 1] },
    { path: [[-2, -66, 10], [4, -98, 12], [26, -121, 10]], r: [23, 16, 1] },
    { path: [[16, -66, 14], [34, -86, 16], [55, -94, 16]], r: [17, 12, 1] },
  ],
  neck: { fill: 'fur', hem: { n: 9, front: 86, back: 79, depth: 10 }, r: [38, 19, 32], flare: 0 },
  body: { fill: 'fur', build: [1.16, 1, 1.1], belly: 0.06 },
  arms: { zones: [{ from: 0.56, fill: 'grey', teeth: 3, bite: 0.4 }, { from: 0.68, fill: 'white', teeth: 3, bite: 0.4 }] },
  legs: { zones: [{ from: 0.64, fill: 'red', teeth: 3 }, { from: 0.8, to: 0.99, fill: 'grey', teeth: 3, bite: 0.25 }], foot: 'white' },
  sit: { shoulder: [28, 67, 14], elbow: [26, 92, 32], hand: [16, 116, 42], knee: [45, 109, 20], ankle: [51, 115, 34], foot: { c: [52, 117, 42], r: [18, 16, 14] } },
  // It rises behind the right hip (the viewer's left), as in glasses.png and envelope.png.
  tail: {
    path: [[0, 0, 0], [-42, 4, -14], [-82, -8, -20], [-103, -44, -16], [-106, -84, -12], [-122, -126, -8]], r: [9, 23, 33, 32, 21, 1],
    plume: { from: 0.34, to: 0.86, rings: 5, n: 5, len: 1.15, r: 0.95 },
  },
});
