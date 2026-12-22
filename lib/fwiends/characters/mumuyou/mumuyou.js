/*
 * mumuyou, a white fox with a messy cream mop. Blue, pinks, yellow and orange are those of the color bar of
 * examples/sheet.png. Its cream is lost on paper, so the hair has the cream of blond.png, with its shade below, and the
 * white is a step down from theirs, as gray as theirs and no bluer. The owner's decisions: the right eye is blue and the
 * left is yellow, plain, with no ring round the yellow one; both are the pictures' hues, deep enough to be seen first.
 */
PhyFriends.define('mumuyou', {
  palette: {
    fur: '#f1f0f2', iris: '#3ea4e6', gold: '#f3bf16', blush: '#fcbcc2',
    hair: '#fff1cb', sky: '#99d5f9', pink: '#fdacb3', salmon: '#fd9795', yellow: '#fee974', orange: '#ffcf7b',
  },
  // Rounder than the house's, with a high crown under the mop, as in blond.png and uniform.png.
  head: { c: [0, -25, 0], r: [84, 76, 72], lower: { out: 1.1, w: 0.9, h: 0.33, y: 0.61, k: 0.12, tuck: 0.1, chin: 2 } },
  eyes: { at: [34, 4], size: [14.5, 34], R: { fill: 'iris' }, L: { fill: 'gold' } },
  mouth: { at: [0, 28], ink: 'salmon', fill: 'salmon', tongue: 'pink' }, // As in badge.png and blond.png.
  blush: { at: [54, 27], size: [23, 13], tilt: -8 },
  marks: [
    { shape: 'oval', at: [37, -23], size: [15.5, 8], tilt: 14, fill: 'hair', pair: true }, // The cream brows of blond.png and badge.png.
    { shape: 'diamond', at: [-33, -40], size: [15, 20], tilt: 10, fill: 'sky' }, // Over the right brow, in the parting of the locks.
    // Partings in the mop, from the crown out: short strokes, as in blond.png.
    { on: 'hair', points: [[-20, -77, 1], [-44, -66], [-60, -42, 1], [-48, -63]], fill: 'hairShade' },
    { on: 'hair', points: [[-57, -47, 1], [-63, -33], [-64, -16, 1], [-60, -32]], fill: 'hairShade' },
    { on: 'hair', points: [[2, -80, 1], [-4, -62], [-4, -42, 1], [-1, -62]], fill: 'hairShade' },
    { on: 'hair', points: [[25, -78, 1], [44, -62], [54, -34, 1], [47, -60]], fill: 'hairShade' },
    { on: 'hair', points: [[59, -52, 1], [65, -36], [65, -18, 1], [62, -35]], fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [0, -34], size: [5, 60], tilt: 8, turn: 108, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [0, -34], size: [5, 60], tilt: -8, turn: -108, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [-24, -22], size: [5, 66], tilt: 12, turn: 180, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [26, -22], size: [5, 66], tilt: -12, turn: 180, fill: 'hairShade' },
    // He is white all over in every picture: only his flanks and his back lie in the shade.
    { on: 'body', when: 'sit', half: [[0, 54], [26, 64], [34, 84], [36, 110], [28, 129], [0, 132]], fill: 'fur' },
    { on: 'body', when: 'stand', half: [[0, 54], [34, 64], [48, 84], [52, 106], [42, 127], [0, 132]], fill: 'fur' },
    // The mark on the left foreleg: a blue ring between two yellow arcs.
    { on: 'armL', shape: 'oval', t: 0.46, turn: 0, size: [17, 28], fill: 'yellow' },
    { on: 'armL', shape: 'oval', t: 0.46, turn: 0, size: [28, 20], fill: 'fur' },
    { on: 'armL', shape: 'oval', t: 0.46, turn: 0, size: [15.5, 15.5], fill: 'sky' },
    { on: 'armL', shape: 'oval', t: 0.46, turn: 0, size: [8, 8], fill: 'fur' },
    // The patch at the right elbow, ragged towards the front.
    { on: 'armR', t: 0.5, turn: -62, points: [[-15, -10], [3, -12, 1], [0, -7], [9, -5, 1], [4, -1], [11, 2, 1], [4, 5], [6, 11, 1], [-3, 9], [-15, 11]], fill: 'sky' },
    // The moon on the tail, open towards the tip: yellow, then orange, then pink, with a blue dot and a salmon speck in the opening.
    { on: 'tail', shape: 'oval', t: 0.53, turn: 0, size: [35, 35], fill: 'yellow' },
    { on: 'tail', t: 0.53, turn: 0, points: [[0, 0, 1], [-17, -6, 1], [-11.6, -13.8], [0, -18], [11.6, -13.8], [17, -6, 1]], fill: 'orange' },
    { on: 'tail', t: 0.53, turn: 0, points: [[0, 0, 1], [11.4, -14, 1], [16.6, -7.4], [18.2, 0], [16, 8.8], [9, 16, 1]], fill: 'pink' },
    { on: 'tail', shape: 'oval', t: 0.555, turn: 3, size: [24, 24], fill: 'fur' },
    { on: 'tail', shape: 'oval', t: 0.615, turn: 4, size: [8, 8], fill: 'sky' },
    { on: 'tail', shape: 'oval', t: 0.66, turn: 14, size: [4, 4], fill: 'salmon' },
    { on: 'ponytail', shape: 'leaf', t: 0.66, turn: 24, size: [2.6, 24], fill: 'hairShade' },
    // The white fur round the top of each sock. Sitting, the shin above it is white all round.
    ...[0, 90, 180, 270].map((turn) => ({ on: 'leg', when: 'sit', shape: 'square', t: 0.62, turn, size: [32, 34], fill: 'fur' })),
    { on: 'foot', when: 'sit', points: [[26, 96], [70, 96], [70, 107, 1], [62, 104], [57, 111, 1], [51, 106], [46, 112, 1], [40, 105], [32, 110, 1]], fill: 'fur' },
    { on: 'foot', when: 'sit', turn: 180, points: [[33, 114, 1], [36, 108], [43, 105], [50, 104], [57, 105], [64, 108], [67, 114, 1], [61, 109], [56, 113, 1], [50, 108], [44, 113, 1], [39, 109]], fill: 'fur' },
  ],
  ears: {
    at: [53, -66], tip: [83, -151], w: 80, face: 16, round: 0.5, crisp: 0.45, fill: 'sky', inner: 'pink', inset: 0.3,
    fluff: { fill: 'fur', to: 0.42 },
  },
  // Long locks at the temples, a high parting over the right eye for the diamond, and bangs between the eyes.
  hair: {
    fill: 'hair', proud: 7, flare: 3, skirt: 0.4,
    hem: { tips: [[-156, 32, 14], [-124, 27, 8], [-94, 20, 0], [-65, 24, -12], [-48, -5, -52], [-24, -48, -64], [-10, -34, -44], [2, -14, -38], [15, -29, -56], [31, -46, -56], [48, -6, -20], [65, 23, 0], [94, 20, 6], [126, 27, 12], [156, 32, 14], [172, 36, 16]] },
  },
  horns: [ // The curl on the crown, which falls forward and to his left, and the loose ends of the mop.
    { path: [[2, -94, 2], [-10, -118, 4], [-4, -141, 10], [18, -158, 20]], r: [8, 9.5, 7, 1], fill: 'hair' },
    { path: [[-14, -90, 8], [-29, -103, 6], [-43, -110, 3]], r: [13, 8, 1], fill: 'hair' },
    { path: [[18, -92, 8], [30, -103, 6], [41, -110, 3]], r: [11, 7, 1], fill: 'hair' },
    { path: [[80, -44, 6], [94, -41, 1], [109, -44, -6]], r: [14, 9.5, 1], fill: 'hair', pair: true },
    { path: [[82, -16, 6], [97, -9, 0], [112, 2, -10]], r: [15, 10, 1], fill: 'hair', pair: true },
  ],
  // Two soft locks of white fur at each cheek, below the mop, as in blond.png and uniform.png, and shade behind them.
  tufts: [
    { path: [[60, 9, -4], [86, 15, -14], [108, 23, -24]], r: [19, 12, 1], fill: 'furShade', pair: true, key: 95 },
    { path: [[50, 24, 6], [72, 31, -8], [89, 39, -22]], r: [17, 11, 1], fill: 'furShade', pair: true, key: 95 },
    { path: [[62, 4, 0], [87, 8, -10], [110, 18, -20]], r: [19, 12, 1], pair: true },
    { path: [[50, 19, 10], [72, 25, -4], [92, 35, -18]], r: [17, 11, 1], pair: true },
  ],
  fur: { hair: false, body: { len: 0.7, r: 1.2 } }, // The mop's loose ends are the few of blond.png, above, and not a coat's rows.
  // The chest comes to a point between the forelegs, so that the mark on the left one shows.
  neck: { fill: 'fur', hem: { tips: [[0, 103, 87], [12, 95, 72], [46, 75, 62], [80, 74, 62], [112, 80]], sym: true, back: 80, depth: 12 }, r: [35, 19, 32], flare: 3, spread: 0.18 },
  arms: { L: { zones: [{ from: 0.72, fill: 'pink', teeth: 3, grow: 0 }] } },
  legs: { r: [16, 13], zones: [{ from: 0.62, fill: 'sky', teeth: 3 }] },
  // The forepaws rest between the hind feet, whose socks point at us at either side, as in examples/sitting.png.
  sit: { shoulder: [38, 70, 8], elbow: [46, 92, 28], hand: [17, 119, 46], knee: [49, 115, 24], ankle: [50, 118, 34], foot: { c: [50, 118, 38], r: [18, 15, 14] } },
  standing: { shoulder: [33, 68, 4], elbow: [48, 90, 8], hand: [53, 113, 14] },
  tail: { // On his left, as in all six pictures, with its tip up and out, cut into flames.
    path: [[0, 0, 0], [44, -2, -18], [84, -13, -26], [106, -50, -22], [120, -123, -14]], r: [9, 22, 33, 27, 1],
    zones: [{ from: 0.75, fill: 'salmon', teeth: 4 }],
    plume: false,
    tufts: [
      { t: 0.8, to: [34, -38, 0], r: 15, fill: 'salmon', over: true }, { t: 0.8, to: [-20, -30, 0], r: 13, fill: 'salmon' },
      { t: 0.56, to: [34, 4, 0], r: 15 }, { t: 0.42, to: [26, 24, 0], r: 15 },
    ],
  },
  extras: [
    // The under-locks of the mop, which show below its hem at the sides and the back.
    { on: 'head', name: 'locks', wrap: 'head', key: 109, fill: 'hairShade', proud: 5, flare: 0, skirt: 0.2,
      hem: { tips: [[-172, 45, 20], [-140, 41, 8], [-108, 20, -20], [-60, -70, -74], [0, -76, -78], [60, -70, -46], [96, 18, 6], [126, 39, 14], [157, 44, 20]] } },
    // The shade under the chin, in tufts, as the fur of the cheeks throws it.
    { on: 'body', name: 'shade', wrap: 'neck', key: 31, fill: 'furShade', proud: 2, skirt: 1, spread: 0.18, steep: 0.35, hem: { n: 11, front: 64, back: 56, depth: 6 } },
    // The long tail of hair at the nape, with its red tie, falling behind the left shoulder.
    { on: 'body', name: 'ponytail', step: 12, path: [[14, 40, -36], [46, 51, -44], [66, 67, -46], [78, 92, -42]], r: [6, 9, 13, 1],
      fill: 'hair', zones: [{ from: 0.28, to: 0.4, fill: 'salmon', grow: 1.5 }] },
  ],
});
