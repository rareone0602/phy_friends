/*
 * mumuyou, a white fox with a messy cream mop. Blue, pinks, yellow and orange are those of the color bar of
 * examples/sheet.png. Its cream is lost on paper, so the hair has the cream of blond.png, one color throughout, and the
 * white is a step down from theirs, as gray as theirs and no bluer. The owner's decisions: the right eye is blue and the
 * left is yellow, plain, with no ring round the yellow one; both are the pictures' hues, deep enough to be seen first.
 */
PhyFriends.define('mumuyou', {
  palette: {
    fur: '#f1f0f2', iris: '#3ea4e6', gold: '#f3bf16', blush: '#fcbcc2',
    hair: '#fff1cb', sky: '#99d5f9', pink: '#fdacb3', salmon: '#fd9795', yellow: '#fee974', orange: '#ffcf7b',
  },
  // A fox's head: broad at a high cheekbone and drawn in to a shallow bowl of a chin, as in sitting.png and uniform.png,
  // with the pointed snout of the profiles of sheet.png.
  head: { r: [85, 67, 74], cheeks: 0.05, cheekY: 0.24, jaw: 0.17, taper: 0.04, flat: 0.34, muzzle: { out: 0.36, w: 0.29, h: 0.26, y: 0.54, blunt: 0.3 } },
  // Tall, full ovals, as in sitting.png, each in its one color.
  eyes: { at: [34, 1], size: [21, 36], shape: 'round', R: { fill: 'iris' }, L: { fill: 'gold' } },
  // The small pink nose of every picture, over the salmon line of uniform.png's smile.
  nose: { at: [0, 19.5], shape: 'triangle', size: [12, 8.5], fill: 'salmon' },
  mouth: { at: [0, 31.5], rest: [[-10, -2.4], [-6.5, 0.8], [-2.5, -0.2], [2.5, 0.8], [6.5, 1.2], [10, -2.4]], ink: 'salmon', fill: 'salmon', tongue: 'pink' }, // As in badge.png and blond.png.
  blush: { at: [55, 21], size: [20, 12.5], tilt: -6 },
  marks: [
    { shape: 'oval', at: [36, -26], size: [15, 7.5], tilt: 14, fill: 'hair', pair: true }, // The cream brows of blond.png and badge.png.
    { shape: 'diamond', at: [-37.5, -43], size: [14, 19], tilt: 8, fill: 'sky' }, // Over the right brow, in the parting of the locks.
    // Partings in the mop, from the crown out: short strokes, as in blond.png.
    { on: 'hair', points: [[-18, -80, 1], [-46, -65], [-62, -38, 1], [-50, -62]], fill: 'hairShade' },
    { on: 'hair', points: [[-76, -40, 1], [-83, -24], [-82, -4, 1], [-80, -24]], fill: 'hairShade' },
    { on: 'hair', points: [[2, -72, 1], [-3, -56], [-2, -38, 1], [0, -56]], fill: 'hairShade' },
    { on: 'hair', points: [[26, -78, 1], [44, -60], [53, -32, 1], [47, -59]], fill: 'hairShade' },
    { on: 'hair', points: [[68, -50, 1], [78, -28], [79, -6, 1], [75, -28]], fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [0, -30], size: [5, 60], tilt: 8, turn: 108, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [0, -30], size: [5, 60], tilt: -8, turn: -108, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [-24, -18], size: [5, 66], tilt: 12, turn: 180, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [26, -18], size: [5, 66], tilt: -12, turn: 180, fill: 'hairShade' },
    // The mark on the left foreleg: a blue ring between two yellow arcs.
    { on: 'armL', shape: 'oval', t: 0.52, turn: 0, size: [17, 28], fill: 'yellow' },
    { on: 'armL', shape: 'oval', t: 0.52, turn: 0, size: [28, 20], fill: 'fur' },
    { on: 'armL', shape: 'oval', t: 0.52, turn: 0, size: [15.5, 15.5], fill: 'sky' },
    { on: 'armL', shape: 'oval', t: 0.52, turn: 0, size: [8, 8], fill: 'fur' },
    // The patch at the right elbow, ragged towards the front.
    { on: 'armR', t: 0.5, turn: -62, points: [[-15, -10], [3, -12, 1], [0, -7], [9, -5, 1], [4, -1], [11, 2, 1], [4, 5], [6, 11, 1], [-3, 9], [-15, 11]], fill: 'sky' },
    // The moon on the tail, open towards the tip: yellow, then orange, then pink, with a blue dot and a salmon speck in the opening.
    { on: 'tail', shape: 'oval', t: 0.53, turn: 0, size: [35, 35], fill: 'yellow' },
    { on: 'tail', t: 0.53, turn: 0, points: [[0, 0, 1], [-17, -6, 1], [-11.6, -13.8], [0, -18], [11.6, -13.8], [17, -6, 1]], fill: 'orange' },
    { on: 'tail', t: 0.53, turn: 0, points: [[0, 0, 1], [11.4, -14, 1], [16.6, -7.4], [18.2, 0], [16, 8.8], [9, 16, 1]], fill: 'pink' },
    { on: 'tail', shape: 'oval', t: 0.555, turn: 3, size: [24, 24], fill: 'fur' },
    { on: 'tail', shape: 'oval', t: 0.615, turn: 4, size: [8, 8], fill: 'sky' },
    { on: 'tail', shape: 'oval', t: 0.66, turn: 14, size: [4, 4], fill: 'salmon' },
    // The white fur round the top of each sock.
    { on: 'foot', when: 'sit', points: [[26, 96], [70, 96], [70, 107, 1], [62, 104], [57, 111, 1], [51, 106], [46, 112, 1], [40, 105], [32, 110, 1]], fill: 'fur' },
    { on: 'foot', when: 'sit', turn: 180, points: [[33, 114, 1], [36, 108], [43, 105], [50, 104], [57, 105], [64, 108], [67, 114, 1], [61, 109], [56, 113, 1], [50, 108], [44, 113, 1], [39, 109]], fill: 'fur' },
  ],
  ears: {
    at: [54, -54], tip: [84, -136], w: 80, face: 16, round: 0.5, crisp: 0.45, fill: 'sky', inner: 'pink', inset: 0.3,
    fluff: { fill: 'fur', to: 0.42 },
  },
  hair: {
    fill: 'hair', proud: 12, flare: 8,
    hem: { tips: [[-168, 40, -4], [-146, 25, -2], [-121, 35, -10], [-90, 10, -12], [-70, 17, -14], [-60, -5, -68], [-13, -39, -50], [3, -19, -46], [16, -34, -60], [50, -5, -26], [68, 13, -12], [90, 9, -12], [108, 28, -4], [131, 36, -4], [155, 24, -2], [174, 32, -4]] },
  },
  horns: [ // The curl on the crown, which falls forward and to his left, and the loose ends of the mop.
    { path: [[4, -80, 2], [-8, -101, 4], [-3, -125, 11], [18, -144, 23]], r: [8, 9, 6.5, 1], fill: 'hair' },
    { path: [[-12, -78, 10], [-24, -90, 8], [-36, -98, 5]], r: [12, 7, 1], fill: 'hair' },
    { path: [[20, -80, 8], [31, -90, 6], [40, -99, 3]], r: [10, 6, 1], fill: 'hair' },
    { path: [[78, -40, -4], [95, -37, -6], [110, -40, -8]], r: [14, 9, 1], fill: 'hair', pair: true },
    { path: [[80, -14, -8], [97, -9, -10], [113, -4, -12]], r: [14, 10, 1], fill: 'hair', pair: true },
  ],
  // Two long locks of white fur at each cheek, below the mop, as in scarf.png and uniform.png.
  tufts: [
    { path: [[64, 15, 0], [90, 18, -4], [114, 30, -8]], r: [17, 12, 1.5], pair: true },
    { path: [[52, 31, 8], [76, 41, 4], [95, 56, 0]], r: [16, 11, 1.5], pair: true },
  ],
  // The chest comes to a point between the forelegs, so that the mark on the left one shows.
  neck: { fill: 'fur', hem: { tips: [[0, 103, 87], [12, 95, 72], [46, 75, 62], [80, 74, 62], [112, 80]], sym: true, back: 80, depth: 12 }, r: [35, 19, 32], flare: 3, spread: 0.18 },
  arms: { L: { zones: [{ from: 0.75, fill: 'pink', teeth: 3 }] } },
  body: { fill: 'fur' }, // White all over in every picture.
  legs: { r: [16, 13], zones: [{ from: 0.62, fill: 'sky', teeth: 3 }] },
  // The forepaws rest between the hind feet, whose socks point at us at either side, as in examples/sitting.png.
  sit: { shoulder: [38, 70, 8], elbow: [46, 92, 28], hand: [17, 119, 46], knee: [49, 115, 24], ankle: [50, 118, 34], foot: { c: [50, 118, 38], r: [18, 15, 14] } },
  tail: { // On his left, as in all six pictures, with its tip up and out.
    path: [[0, 0, 0], [44, -2, -18], [86, -14, -26], [111, -50, -22], [121, -114, -14]], r: [9, 22, 33, 30, 2],
    zones: [{ from: 0.75, fill: 'salmon', teeth: 4 }],
    tufts: [{ t: 0.82, to: [24, -20, 0], r: 12, fill: 'salmon' }],
  },
  extras: [
    // The under-locks of the mop, which show below its hem at the sides and the back.
    { on: 'head', name: 'locks', wrap: 'head', key: 109, fill: 'hair', proud: 8, flare: 9,
      hem: { tips: [[-157, 49, 10], [-133, 44, 10], [-110, 30, -46], [-60, -70, -74], [0, -76, -78], [60, -70, -46], [112, 34, 10], [120, 42, 10], [143, 48, 10], [165, 43, 10], [183, 49, 10]] } },
    // The long tail of hair at the nape, with its red tie, falling behind the left shoulder.
    { on: 'body', name: 'ponytail', step: 12, path: [[12, 44, -38], [42, 50, -44], [72, 57, -42], [103, 70, -34]], r: [7, 11, 11, 1],
      fill: 'hair', zones: [{ from: 0.36, to: 0.47, fill: 'salmon', grow: 1.5 }] },
  ],
});
