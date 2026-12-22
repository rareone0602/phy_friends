/*
 * WeiWei, an orange fox. Head and colors from examples/IMG_7740.jpg, which wins wherever it differs from
 * 148.png; the body, limbs, paws, pads and tail from 148.png. The owner's decisions: white hair and white brows,
 * and each eye has two colors, the right blue over mint and the left brown over yellow.
 * The close-up's hair is a cool gray white over a pure white muzzle, so there are two whites here, a step apart and
 * each deep enough for paper: a warm one for the muzzle and brows, and a cool one for the hair and the ruff. The
 * orange tufts reach past the white ones, as in both pictures, so that the cheeks end on orange and not on paper.
 */
PhyFriends.define('weiwei', {
  palette: {
    fur: '#f58d42', white: '#f6e9e3', hair: '#e2e0e9', blush: '#f2a197', pink: '#ee8a84', pad: '#ec938f', peach: '#fbcda8',
    blue: '#2348dc', mint: '#86e0a2', brown: '#8a4508', yellow: '#f5dc2c',
  },
  eyes: { at: [34, 2], size: [17, 37], split: 0.02, R: { fill: 'blue', low: 'mint' }, L: { fill: 'brown', low: 'yellow' } },
  blush: { at: [54, 32], size: [24, 13] },
  marks: [
    // The orange dips to the nose between two white cheeks, whose tufts end on the orange that frames them.
    { half: [[0, 25], [12, 22], [30, 14], [52, 10], [68, 6], [84, 1, 1], [79, 14], [95, 21, 1], [82, 28], [92, 40, 1], [74, 44], [60, 58], [0, 68]], fill: 'white' },
    { shape: 'oval', at: [38, -26], size: [16, 10], tilt: -12, fill: 'white', pair: true },
    // Partings that sweep down from the crown, so that the mop reads as locks and not as a cap.
    { on: 'hair', points: [[-16, -58, 1], [-46, -44], [-60, -2, 1], [-53, -40]], fill: 'hairShade' },
    { on: 'hair', points: [[20, -58, 1], [47, -44], [61, -2, 1], [54, -40]], fill: 'hairShade' },
    // The soles: a pad and three toe beans; and smaller ones on the palms.
    { on: 'foot', when: 'sit', shape: 'oval', at: [55, 122], size: [17, 13], fill: 'pad' },
    ...[[44, 111, -20], [55, 107, 0], [66, 111, 20]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'oval', at: [x, y], size: [7, 8], tilt, fill: 'pad' })),
    ...[['sit', 15, 118], ['stand', 46, 108]].flatMap(([when, x, y]) => [[0, 3, 10, 7.5], [-7, -4, 4.5, 5], [0, -6.5, 4.5, 5], [7, -4, 4.5, 5]]
      .map(([dx, dy, ...size]) => ({ on: 'hand', when, shape: 'oval', at: [x + dx, y + dy], size, fill: 'pad' }))),
    // Partings in the ruff, up from the gaps in its hem.
    { on: 'neck', points: [[-8, 70, 1], [-9, 82], [-14, 94, 1], [-13, 82]], fill: 'hairShade' },
    { on: 'neck', points: [[13, 74, 1], [17, 84], [14, 94, 1], [12, 84]], fill: 'hairShade' },
  ],
  ears: {
    at: [50, -52], tip: [82, -146], w: 72, face: 16, round: 0.5, fill: 'fur', inner: 'pink', inset: 0.28,
    tufts: [{ t: 0.18, x: 0.8, to: [18, 9], r: 9 }],
  },
  hair: {
    fill: 'hair', proud: 8, flare: 6,
    hem: { tips: [[-100, -2, -22], [-63, 24, -32], [-46, -14, -60], [-3, 5, -34], [9, -12, -60], [46, -14, -32], [63, 24, -22], [100, -2]], depth: 18, back: 40 },
  },
  tufts: [
    { path: [[72, 6, -8], [94, 5, -8], [111, 12, -8]], r: [14, 11, 1.5], pair: true },
    { path: [[72, 20, -8], [94, 24, -8], [111, 34, -8]], r: [15, 11, 1.5], pair: true },
    { path: [[64, 32, -6], [82, 41, -6], [97, 55, -6]], r: [15, 11, 1.5], pair: true },
    { path: [[66, 18, -4], [82, 19, -4], [97, 25, -4]], r: [10, 7, 1.5], pair: true, fill: 'white' },
    { path: [[58, 30, -4], [74, 35, -4], [88, 45, -4]], r: [12, 8, 1.5], pair: true, fill: 'white' },
  ],
  horns: [
    { path: [[38, -64, 8], [64, -78, 8], [90, -80, 6]], r: [18, 14, 7, 1], fill: 'hair' },
    { path: [[-40, -62, 8], [-66, -72, 10], [-92, -65, 12]], r: [18, 14, 7, 1], fill: 'hair' },
    { path: [[-20, -72, 4], [-36, -94, 6], [-60, -102, 6]], r: [21, 16, 8, 1], fill: 'hair' },
    { path: [[2, -74, 0], [9, -102, 2], [-10, -130, 6]], r: [25, 21, 12, 1], fill: 'hair' },
    { path: [[24, -72, 0], [40, -94, 0], [45, -115, 0]], r: [20, 15, 8, 1], fill: 'hair' },
  ],
  extras: [ // Locks down the back of the head, and the points of the ruff on his shoulders.
    { on: 'head', name: 'lock', path: [[40, -52, -46], [58, -18, -66], [54, 22, -78]], r: [16, 16, 1], fill: 'hair', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[4, -60, -48], [-2, -20, -86], [4, 32, -92]], r: [17, 19, 1], fill: 'hair' },
    { on: 'body', key: 30, path: [[38, 62, 4], [56, 67, 4], [73, 78, 4]], r: [13, 9, 1.5], fill: 'hair', pair: true },
    { on: 'body', key: 30, path: [[38, 74, 6], [54, 83, 6], [66, 97, 6]], r: [13, 9, 1.5], fill: 'hair', pair: true },
  ],
  neck: { fill: 'hair', hem: { tips: [[0, 110, 90], [30, 102, 84], [62, 96, 78], [96, 92, 76]], sym: true, back: 104, depth: 20 }, r: [44, 22, 37], flare: 5, spread: 0.18 },
  body: { fill: 'fur' },
  sit: { elbow: [25, 92, 30], hand: [15, 118, 42], knee: [44, 112, 20], ankle: [52, 116, 34], foot: { c: [55, 117, 38], r: [19, 16, 15] } },
  arms: { zones: [{ from: 0.6, fill: 'peach', teeth: 3 }] },
  legs: { zones: [{ from: 0.5, fill: 'peach', teeth: 3 }] },
  tail: {
    path: [[0, 0, 0], [40, -3, -20], [80, -10, -30], [100, -34, -28], [105, -66, -22], [117, -101, -14]], r: [8, 20, 29, 30, 23, 1.5],
    zones: [{ from: 0.54, fill: 'peach', teeth: 4 }],
    tufts: [{ t: 0.8, to: [-26, -28, 0], r: 15, fill: 'peach' }, { t: 0.66, to: [36, -24, 0], r: 17, fill: 'peach' }, { t: 0.5, to: [46, -10, 0], r: 17 }],
  },
});
