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
    fur: '#f58d3e', white: '#f5f0ec', hair: '#ebedf3', ruff: '#ebedf3', mist: '#d8dce7', blush: '#f6b8a6', pink: '#ee837d', pad: '#e5999b', peach: '#fbd0a9',
    blue: '#1f42de', mint: '#9cebae', brown: '#8c4320', yellow: '#f3ea2c', ink: '#54282a',
  },
  head: { c: [0, -18, 0], r: [86, 68, 71] },
  eyes: { at: [34, 2], size: [16, 36], split: 0.02, R: { fill: 'blue', low: 'mint' }, L: { fill: 'brown', low: 'yellow' } },
  mouth: { at: [0, 26], ink: 'ink', fill: 'pink', tongue: 'pinkShade' },
  blush: { at: [47, 31.5], size: [18, 10.5] },
  marks: [
    // The orange ends in a level line behind the lower third of the eyes, a little higher over the nose.
    { half: [[0, 11], [16, 13], [34, 14], [58, 14], [79, 13, 1], [77, 20], [73.5, 28], [66.5, 35], [53, 42.5], [37, 47], [18, 50.2], [0, 51]], fill: 'white' },
    { shape: 'oval', at: [35, -27], size: [16, 10], tilt: 12, fill: 'white', pair: true },
    // Partings at the back of the mop, up from the gaps of its hem. Those in front are among the extras.
    ...[[120, -8, 28, 10], [150, -6, 44, 7], [180, 4, 34, 3], [210, -4, 42, -7], [240, -8, 28, -10]].map(([turn, y, long, tilt]) => ({ on: 'hair', shape: 'leaf', turn, at: [0, y], size: [3.6, long], tilt, fill: 'hairShade' })),
    // The soles: a pad of two lobes and four toe beans. The palms show three, towards the fingertips when an arm hangs.
    { on: 'foot', when: 'sit', points: [[55, 116.5], [61, 118.5], [64.5, 123], [62, 128.5], [58, 129], [55, 126.5], [52, 129], [48, 128.5], [45.5, 123], [49, 118.5]], fill: 'pad' },
    ...[[42.5, 116, -35], [50.5, 110.5, -10], [59.5, 110.5, 10], [67.5, 116, 35]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'oval', at: [x, y], size: [6, 7.5], tilt, fill: 'pad' })),
    ...[['sit', 15, 118, 1], ['stand', 46, 105.5, -1]].flatMap(([when, x, y, up]) => [[0, 3, 11, 7.5], [-7, -4, 4.8, 5.4], [0, -6.5, 4.8, 5.4], [7, -4, 4.8, 5.4]]
      .map(([dx, dy, ...size]) => ({ on: 'hand', when, shape: 'oval', at: [x + dx, y + dy * up], size, fill: 'pad' }))),
    // Four white claws to a paw. A seated friend shows his soles and palms, and none.
    ...[[38, 114.6], [43.3, 117.4], [48.7, 117.4], [54, 114.6]].map((at) => ({ on: 'hand', when: 'stand', shape: 'drop', tilt: 180, at, size: [3.6, 5], fill: 'ruff' })),
    ...[[13, 178.5], [19, 180.5], [25, 180.5], [31, 178.5]].map((at) => ({ on: 'foot', when: 'stand', shape: 'drop', tilt: 180, at, size: [4, 5.6], fill: 'hair' })),
    // The shade under his chin, the orange throat where the ruff opens, and the partings of the ruff.
    { on: 'neck', half: [[0, 44], [40, 44, 1], [31, 54], [17, 57], [9, 64], [0, 69, 1]], fill: 'hairShade' },
    { on: 'neck', half: [[0, 44], [15, 44, 1], [11, 52], [0, 63, 1]], fill: 'furShade' },
    { on: 'neck', points: [[-8, 72, 1], [-9, 83], [-10, 94, 1], [-12, 83]], fill: 'hairShade' },
    { on: 'neck', points: [[9, 74, 1], [12.5, 84], [10, 94, 1], [9.5, 84]], fill: 'hairShade' },
  ],
  ears: {
    at: [54, -54], tip: [95, -148], w: 82, face: 16, round: 0.55, crisp: 0.55, fill: 'fur', inner: 'pink', inset: 0.24,
    tufts: [{ t: 0.17, x: 0.8, to: [20, 4], r: 7 }, { t: 0.05, x: 0.8, to: [21, 13], r: 8 }],
  },
  // The mop of the close-up: from a peak on the crown a broad lock falls between the eyes and ends in two points, a short
  // one sweeps out over either brow, and a long one, forked, hangs before each ear on to the white of the cheek.
  hair: {
    fill: 'hair', trim: { fill: 'mist', width: 2.4 }, proud: 5.5, flare: 0, skirt: 0.65,
    hem: { line: [
      [-79, 14], [-72, 36, 1], [-55, 21, 1], [-46, 31, 1], [-49, 12], [-47, -4], [-39, -17, 1], [-30, -33], [-21, -52, 1],
      [-13, -26], [-8, 1, 1], [-2, -16, 1], [5, 6, 1], [9.5, -15], [15, -34], [21, -52, 1],
      [32, -37], [40, -12], [47, 10], [52, 34, 1], [55, 17, 1], [70, 27, 1], [78, 8], [84, -8, 1],
      [91, 6], [102, 15, 1], [112, 10], [120, 5, 1], [125, 18], [135, 28, 1], [143, 23], [150, 14, 1], [156, 26], [166, 36, 1], [174, 30], [180, 19, 1],
      [186, 30], [196, 35, 1], [204, 26], [210, 14, 1], [217, 23], [226, 28, 1], [234, 18], [240, 5, 1], [248, 10], [258, 15, 1], [267, 6], [274, -8, 1],
    ] },
  },
  tufts: [
    { path: [[64, -6, -16], [86, -2, -22], [107, 10, -28]], r: [18, 12, 1], pair: true },
    { path: [[62, 15, -22], [86, 23, -28], [108, 38, -34]], r: [18, 12, 1], pair: true }, // The mane, longer than the white, which it frames in front and hides from behind.
    { path: [[50, 28, -20], [70, 39, -26], [88, 53, -34]], r: [16, 11, 1], pair: true },
    { path: [[60, 26, 34], [80, 27, 8], [98, 33, -14]], r: [12, 8, 1], pair: true, fill: 'white' },
    { path: [[46, 32, 26], [64, 40, 6], [79, 51, -12]], r: [12, 8, 1], pair: true, fill: 'white' },
  ],
  horns: [ // The peak of the crown, and a flick over either ear: his right one turns down and his left one up.
    { path: [[4, -74, 2], [6, -98, 4], [-10, -132, 4]], r: [26, 15, 1], fill: 'hair' },
    { path: [[32, -70, 0], [48, -88, 0], [72, -108, -2]], r: [19, 11, 1], fill: 'hair' },
    { path: [[-26, -72, 0], [-42, -87, 0], [-67, -100, -2]], r: [19, 11, 1], fill: 'hair' },
    { path: [[-62, -52, 10], [-86, -56, 8], [-114, -48, 2]], r: [16, 10, 1], fill: 'hair' },
    { path: [[64, -48, 10], [88, -52, 8], [115, -66, 2]], r: [16, 10, 1], fill: 'hair' },
  ],
  extras: [ // The edges of the broad lock and of the two beside it, up to the peak, as the close-up draws them.
    { on: 'head', name: 'parting', path: [[-29, -50, 67], [-25, -66, 57], [-13, -84, 38]], r: [0.5, 1.6, 0.4], fill: 'hairShade' },
    { on: 'head', name: 'parting', path: [[29, -50, 67], [27, -66, 57], [18, -84, 38]], r: [0.5, 1.6, 0.4], fill: 'hairShade' },
    { on: 'head', name: 'parting', path: [[-60, -17, 60], [-60, -36, 58], [-48, -56, 52]], r: [0.5, 1.6, 0.4], fill: 'hairShade' },
    { on: 'head', name: 'parting', path: [[69, 0, 53], [70, -22, 52], [58, -46, 48]], r: [0.5, 1.6, 0.4], fill: 'hairShade' },
  ],
  neck: { // A V of locks to the middle of his chest, with two rows of the coat's locks over his shoulders.
    fill: 'hair', hem: { tips: [[0, 104, 92], [21, 100, 84], [44, 94, 76], [74, 88, 71]], sym: true, back: 98, depth: 18 }, c: [0, 68, 3], r: [58, 36, 40], skirt: 0.45, flare: 3, spread: 0.04,
    coat: [{ y: 62, n: 5, len: 18, r: 11, from: 48, down: 0.3, back: 0 }, { y: 76, n: 5, len: 17, r: 11, from: 54, down: 0.7, back: 0 }],
  },
  // The mop is smooth down to its own points, as in the close-up; the orange mane behind his cheeks is shaggy, as in 148.png.
  fur: { hair: false },
  body: { fill: 'fur' },
  // Seated, the library draws a foreleg in under the chest and its shoulder with it: 112 leaves it near the ruff's edge.
  sit: { shoulder: [112, 72, 8], elbow: [25, 92, 30], hand: [15, 118, 42], knee: [44, 112, 20], ankle: [52, 116, 34], foot: { c: [55, 117, 38], r: [19, 16, 15] } },
  standing: { shoulder: [36, 68, 4] },
  // An arm wears the ruff's white at its shoulder, so that a raised one comes out from between the locks. That white has a
  // name of its own, so that no edge is drawn where the two are one coat; the claws of that hand share it.
  arms: { fill: 'ruff', zones: [{ from: 0.28, fill: 'fur', teeth: 3 }, { from: 0.56, fill: 'peach', teeth: 3, bite: 0.35 }] },
  legs: { zones: [{ from: 0.76, fill: 'peach' }] },
  tail: {
    path: [[0, 0, 0], [40, 0, -20], [82, -10, -30], [105, -46, -26], [113, -94, -20], [98, -132, -12]], r: [8, 21, 32, 32, 22, 1.5],
    zones: [{ from: 0.5, fill: 'peach' }],
    tufts: [
      // The orange ends in three flames, the longest in the middle, with the peach down both sides, as the sheet shows it from above.
      { t: 0.42, to: [12, -54, 2], r: 19, over: true }, { t: 0.4, to: [36, -28, 2], r: 14, over: true }, { t: 0.42, to: [-16, -30, 2], r: 14, over: true },
      { t: 0.76, to: [-20, -34, 0], r: 13, fill: 'peach' }, { t: 0.7, to: [32, -28, 0], r: 15, fill: 'peach' },
    ],
  },
});
