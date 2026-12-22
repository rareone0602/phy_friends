/*
 * WeiWei, an orange fox. Head and colors from examples/IMG_7740.jpg, which wins wherever it differs from
 * 148.png; the body, limbs, paws, pads and tail from 148.png. The owner's decisions: white hair and white brows,
 * and each eye has two colors, the right blue over mint and the left brown over yellow.
 * The close-up's hair is a cool gray white over a pure white muzzle, so there are two whites here, a step apart and
 * each deep enough for paper: a warm one for the muzzle and brows, and a cool one for the hair and the ruff. As in
 * the close-up the cheeks end in white tufts below one of orange; the orange mane of 148.png lies behind them.
 */
PhyFriends.define('weiwei', {
  palette: {
    fur: '#f58d3e', white: '#f3ecea', hair: '#e6e9ef', blush: '#f6b8a6', pink: '#ee837d', pad: '#e5999b', peach: '#fbd0a9',
    blue: '#1f42de', mint: '#9cebae', brown: '#8c4320', yellow: '#f3ea2c', ink: '#54282a',
  },
  // Wide at the white cheeks and narrowing to a small chin, with a fox's snout: short from the front, a clear point from the side.
  head: { r: [86, 67, 74], cheeks: 0.07, cheekY: 0.3, jaw: 0.26, taper: 0.04, flat: 0.26, muzzle: { out: 0.32, w: 0.36, h: 0.3, y: 0.46, blunt: 0.5 } },
  // Tall and round, the two colors meeting at the middle, with the catchlight of both pictures. No lash: over a closed eye it
  // would read as a dark brow, and his brows are white.
  eyes: {
    at: [35, 0], size: [28, 38], shape: 'round', split: 0,
    shine: { fill: 'white', at: [-0.2, -0.27], size: [0.3, 0.18] },
    R: { fill: 'blue', low: 'mint' }, L: { fill: 'brown', low: 'yellow' },
  },
  // The nose sits where the orange meets the white. He grins with his tongue showing in both pictures, so he does at rest.
  nose: { at: [0, 12], shape: 'triangle', size: [12, 8.5], fill: 'ink' },
  mouth: { at: [0, 27], rest: 'open', ink: 'ink', fill: 'pink', tongue: 'pinkShade' },
  blush: { at: [50, 31], size: [19, 11] },
  marks: [
    // The orange ends in a level line behind the lower third of the eyes, a little higher over the nose.
    { half: [[0, 11], [16, 13], [34, 14], [58, 13], [80, 10], [93, 8, 1], [88, 18], [93, 26, 1], [86, 33], [88, 42, 1], [74, 48], [56, 53], [0, 60]], fill: 'white' },
    { shape: 'oval', at: [35, -27], size: [16, 10], tilt: 12, fill: 'white', pair: true },
    // The soles: a pad of two lobes and four toe beans. The palms show three, towards the fingertips when an arm hangs.
    { on: 'foot', when: 'sit', points: [[55, 116.5], [61, 118.5], [64.5, 123], [62, 128.5], [58, 129], [55, 126.5], [52, 129], [48, 128.5], [45.5, 123], [49, 118.5]], fill: 'pad' },
    ...[[42.5, 116, -35], [50.5, 110.5, -10], [59.5, 110.5, 10], [67.5, 116, 35]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'oval', at: [x, y], size: [6, 7.5], tilt, fill: 'pad' })),
    ...[['sit', 15, 118, 1], ['stand', 46, 105.5, -1]].flatMap(([when, x, y, up]) => [[0, 3, 11, 7.5], [-7, -4, 4.8, 5.4], [0, -6.5, 4.8, 5.4], [7, -4, 4.8, 5.4]]
      .map(([dx, dy, ...size]) => ({ on: 'hand', when, shape: 'oval', at: [x + dx, y + dy * up], size, fill: 'pad' }))),
    // Four white claws to a paw. A seated friend's forepaws have none: there they would be lost among the points of the ruff.
    ...[[38, 114.6], [43.3, 117.4], [48.7, 117.4], [54, 114.6]].map((at) => ({ on: 'hand', when: 'stand', shape: 'drop', tilt: 180, at, size: [3.6, 5], fill: 'hair' })),
    ...[[13, 178.5], [19, 180.5], [25, 180.5], [31, 178.5]].map((at) => ({ on: 'foot', when: 'stand', shape: 'drop', tilt: 180, at, size: [4, 5.6], fill: 'hair' })),
    ...[[38.6, 111, -55], [49, 104, -15], [61, 104, 15], [71.4, 111, 55]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'drop', at: [x, y], tilt, size: [4, 5], fill: 'hair' })),
    // The shade under his chin, the orange throat where the ruff opens, and the partings of the ruff.
    { on: 'neck', half: [[0, 46], [36, 46, 1], [30, 55], [16, 58], [0, 58]], fill: 'hairShade' },
    { on: 'neck', half: [[0, 44], [22, 44, 1], [18, 54], [0, 59]], fill: 'furShade' },
    { on: 'neck', points: [[-9, 74, 1], [-10, 84], [-15, 94, 1], [-14, 83]], fill: 'hairShade' },
    { on: 'neck', points: [[14, 72, 1], [18, 82], [15, 91, 1], [13, 82]], fill: 'hairShade' },
  ],
  ears: {
    at: [53, -54], tip: [88, -146], w: 80, face: 16, round: 0.5, crisp: 0.7, fill: 'fur', inner: 'pink', inset: 0.24,
    tufts: [{ t: 0.18, x: 0.8, to: [18, 9], r: 9 }, { t: 0.24, x: -0.5, to: [16, -9], r: 9 }],
  },
  // The two short locks of the fringe end above the brows, which show white on the orange, as in the close-up. One long lock hangs
  // in front of each ear; behind it the mop is short, so that the side of him shows the orange over the white cheek, and an orange nape.
  hair: {
    fill: 'hair', proud: 5, flare: 1.5, skirt: 0.35,
    hem: { tips: [[-112, 2, -14], [-88, -8, -24], [-64, 40, 6], [-50, 24, -44], [-36, -38, -58], [-7, 5, -14], [5, 10, -60], [38, -38, -44], [52, 20, -4], [66, 36, -26], [88, -8, -14], [112, 2]], depth: 18, back: 22 },
  },
  tufts: [
    { path: [[72, 4, -10], [93, 4, -12], [110, 11, -14]], r: [14, 11, 1.5], pair: true },
    { path: [[72, 21, -30], [93, 24, -30], [110, 33, -30]], r: [15, 11, 1.5], pair: true }, // From behind, these two hide the white ones.
    { path: [[62, 34, -30], [80, 42, -30], [95, 56, -30]], r: [15, 11, 1.5], pair: true },
    { path: [[72, 21, 12], [92, 24, 10], [109, 33, 8]], r: [15, 11, 1.5], pair: true, fill: 'white' },
    { path: [[62, 34, 16], [80, 42, 12], [95, 56, 8]], r: [15, 11, 1.5], pair: true, fill: 'white' },
  ],
  horns: [ // The crown of the close-up is smooth: one low cowlick, and a flick to either side in front of the ears.
    { path: [[-42, -58, 12], [-66, -68, 13], [-93, -63, 14]], r: [16, 10, 6, 1], fill: 'hair' },
    { path: [[42, -58, 12], [66, -73, 12], [92, -79, 11]], r: [17, 11, 7, 1], fill: 'hair' },
    { path: [[20, -64, 2], [16, -86, 2], [-10, -99, 4]], r: [28, 15, 1.5], fill: 'hair' },
  ],
  extras: [ // Partings that sweep down from the crown, so that the mop reads as locks and not as a cap; and locks down the back.
    { on: 'head', name: 'parting', path: [[-24, -79, 34], [-41, -62, 48], [-50, -44, 56]], r: [0.5, 3.2, 2.8, 0.5], fill: 'hairShade' },
    { on: 'head', name: 'parting', path: [[28, -78, 34], [44, -61, 48], [51, -44, 56]], r: [0.5, 3.2, 2.8, 0.5], fill: 'hairShade' },
    { on: 'head', name: 'lock', path: [[40, -52, -46], [53, -22, -62], [50, 8, -70]], r: [16, 16, 1], fill: 'hair', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[4, -60, -48], [-2, -24, -84], [4, 18, -88]], r: [17, 19, 1], fill: 'hair' },
  ],
  neck: { // A V of locks to the middle of his chest, with two rows of the coat's locks over his shoulders.
    fill: 'hair', hem: { tips: [[0, 112, 92], [24, 103, 82], [50, 91, 72], [82, 84, 68]], sym: true, back: 98, depth: 20 }, r: [48, 22, 37], flare: 4, spread: 0.2,
    coat: [{ y: 64, n: 5, len: 16, r: 10, from: 56, down: 0.4, back: 0 }, { y: 76, n: 5, len: 15, r: 10, from: 56, down: 0.8, back: 0 }],
  },
  // The mop is smooth down to its own points, as in the close-up; the orange mane behind his cheeks is shaggy, as in 148.png.
  fur: { hair: false, head: { from: 80, len: 1.2, r: 1.15 } },
  body: { fill: 'fur' },
  // Seated, the library draws a foreleg in under the chest and its shoulder with it: 112 leaves it at the ruff's edge, so that a raised arm does not cross the ruff.
  sit: { shoulder: [112, 72, 8], elbow: [25, 92, 30], hand: [15, 118, 42], knee: [44, 112, 20], ankle: [52, 116, 34], foot: { c: [55, 117, 38], r: [19, 16, 15] } },
  standing: { shoulder: [36, 68, 4] },
  arms: { zones: [{ from: 0.42, fill: 'peach' }] },
  legs: { zones: [{ from: 0.76, fill: 'peach' }] },
  tail: {
    path: [[0, 0, 0], [42, -2, -20], [84, -14, -30], [104, -48, -28], [111, -92, -22], [116, -138, -12]], r: [8, 20, 30, 32, 24, 1.5],
    zones: [{ from: 0.46, fill: 'peach' }],
    tufts: [
      { t: 0.8, to: [-22, -34, 0], r: 13, fill: 'peach' }, { t: 0.74, to: [30, -30, 0], r: 15, fill: 'peach' },
      { t: 0.44, to: [2, -66, 2], r: 28, over: true }, // The orange runs on along the middle to a point, with peach down both sides.
    ],
  },
});
