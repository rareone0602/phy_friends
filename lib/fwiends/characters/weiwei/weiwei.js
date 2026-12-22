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
    fur: '#f58d42', white: '#f6ece7', hair: '#e9e8f0', blush: '#f2a197', pink: '#ee8a84', pad: '#ec938f', peach: '#fbcda8',
    blue: '#2348dc', mint: '#86e0a2', brown: '#8a4508', yellow: '#f5dc2c',
  },
  eyes: { at: [34, 2], size: [16, 36], split: 0.02, R: { fill: 'blue', low: 'mint' }, L: { fill: 'brown', low: 'yellow' } },
  blush: { at: [51, 33], size: [23, 12] },
  marks: [
    // The orange dips to the nose between two white cheeks, whose tufts end on the orange that frames them.
    { half: [[0, 25], [13, 21], [32, 13], [56, 9], [78, 5], [98, 3, 1], [86, 15], [99, 25, 1], [84, 31], [91, 42, 1], [74, 46], [56, 52], [0, 60]], fill: 'white' },
    { shape: 'oval', at: [35, -27], size: [16, 10], tilt: 12, fill: 'white', pair: true },
    // The soles: a pad and three toe beans; and smaller ones on the palms.
    { on: 'foot', when: 'sit', shape: 'oval', at: [55, 122], size: [17, 13], fill: 'pad' },
    ...[[44, 111, -20], [55, 107, 0], [66, 111, 20]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'oval', at: [x, y], size: [7, 8], tilt, fill: 'pad' })),
    ...[['sit', 15, 118], ['stand', 46, 108]].flatMap(([when, x, y]) => [[0, 3, 10, 7.5], [-7, -4, 4.5, 5], [0, -6.5, 4.5, 5], [7, -4, 4.5, 5]]
      .map(([dx, dy, ...size]) => ({ on: 'hand', when, shape: 'oval', at: [x + dx, y + dy], size, fill: 'pad' }))),
    // The shade under his chin, which parts the white muzzle from the white ruff, and the partings of the ruff.
    { on: 'neck', half: [[0, 46], [36, 46, 1], [30, 56], [16, 61], [0, 62]], fill: 'hairShade' },
    { on: 'neck', points: [[-9, 74, 1], [-10, 84], [-15, 94, 1], [-14, 83]], fill: 'hairShade' },
    { on: 'neck', points: [[14, 72, 1], [18, 82], [15, 91, 1], [13, 82]], fill: 'hairShade' },
  ],
  ears: {
    at: [53, -54], tip: [89, -147], w: 74, face: 16, round: 0.5, fill: 'fur', inner: 'pink', inset: 0.28,
    tufts: [{ t: 0.18, x: 0.8, to: [18, 9], r: 9 }],
  },
  hair: {
    fill: 'hair', proud: 5, flare: 1.5, skirt: 0.35,
    hem: { tips: [[-100, 2, -20], [-64, 23, -13], [-47, -11, -62], [-3, 4, -34], [10, -14, -62], [47, -11, -13], [64, 23, -20], [100, 2]], depth: 18, back: 40 },
  },
  tufts: [
    { path: [[72, 6, -8], [94, 5, -8], [111, 12, -8]], r: [14, 11, 1.5], pair: true },
    { path: [[72, 20, -8], [94, 24, -8], [111, 34, -8]], r: [15, 11, 1.5], pair: true },
    { path: [[64, 32, -6], [82, 41, -6], [97, 55, -6]], r: [15, 11, 1.5], pair: true },
    { path: [[64, 19, 10], [82, 20, 3], [97, 26, -4]], r: [6, 7, 1.5], pair: true, fill: 'white' },
    { path: [[56, 31, 10], [74, 36, 3], [88, 46, -4]], r: [7, 8, 1.5], pair: true, fill: 'white' },
  ],
  horns: [ // The crown: a cowlick between two locks, and a flick to either side in front of the ears.
    { path: [[-40, -58, 10], [-62, -74, 10], [-84, -78, 10]], r: [18, 14, 7, 1], fill: 'hair' },
    { path: [[40, -58, 10], [60, -78, 10], [82, -88, 10]], r: [18, 14, 7, 1], fill: 'hair' },
    { path: [[-22, -66, 2], [-38, -92, 2], [-54, -112, 0]], r: [22, 17, 8, 1], fill: 'hair' },
    { path: [[26, -66, 2], [42, -92, 2], [50, -114, 0]], r: [22, 16, 8, 1], fill: 'hair' },
    { path: [[2, -70, 2], [8, -102, 2], [-4, -130, 4]], r: [28, 23, 12, 1], fill: 'hair' },
  ],
  extras: [ // Partings that sweep down from the crown, so that the mop reads as locks and not as a cap; and locks down the back.
    { on: 'head', name: 'parting', path: [[-24, -79, 34], [-45, -56, 51], [-55, -20, 60]], r: [0.5, 3.2, 2.8, 0.5], fill: 'hairShade' },
    { on: 'head', name: 'parting', path: [[28, -78, 34], [48, -55, 51], [56, -20, 60]], r: [0.5, 3.2, 2.8, 0.5], fill: 'hairShade' },
    { on: 'head', name: 'lock', path: [[40, -52, -46], [53, -18, -62], [47, 20, -72]], r: [16, 16, 1], fill: 'hair', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[4, -60, -48], [-2, -20, -86], [4, 32, -92]], r: [17, 19, 1], fill: 'hair' },
  ],
  neck: { // A V of locks to the middle of his chest, with two rows of the coat's locks over his shoulders.
    fill: 'hair', hem: { tips: [[0, 112, 92], [24, 103, 82], [50, 91, 72], [82, 84, 68]], sym: true, back: 98, depth: 20 }, r: [48, 22, 37], flare: 4, spread: 0.2,
    coat: [{ y: 64, n: 5, len: 16, r: 10, from: 56, down: 0.4, back: 0 }, { y: 76, n: 5, len: 15, r: 10, from: 56, down: 0.8, back: 0 }],
  },
  body: { fill: 'fur' },
  // Seated, the library draws a foreleg in under the chest and its shoulder with it: 112 leaves it at the ruff's edge, so that a raised arm does not cross the ruff.
  sit: { shoulder: [112, 72, 8], elbow: [25, 92, 30], hand: [15, 118, 42], knee: [44, 112, 20], ankle: [52, 116, 34], foot: { c: [55, 117, 38], r: [19, 16, 15] } },
  standing: { shoulder: [36, 68, 4] },
  arms: { zones: [{ from: 0.74, fill: 'peach', teeth: 3 }] },
  legs: { zones: [{ from: 0.62, fill: 'peach', teeth: 3 }] },
  tail: {
    path: [[0, 0, 0], [42, -2, -20], [84, -14, -30], [104, -48, -28], [111, -92, -22], [116, -138, -12]], r: [8, 20, 30, 32, 24, 1.5],
    zones: [{ from: 0.5, fill: 'peach', teeth: 4, grow: 0.8 }],
    tufts: [{ t: 0.8, to: [-22, -34, 0], r: 13, fill: 'peach' }, { t: 0.74, to: [30, -30, 0], r: 15, fill: 'peach' }],
  },
});
