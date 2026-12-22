/*
 * mumuyou, a white fox with a messy cream mop. Colors from the color bar of examples/sheet.png; the white is
 * deepened a step towards the blue of his ears, so that it holds on warm paper and beside the cream. The owner's
 * decisions: the right eye is blue and the left is yellow, plain, with no ring round the yellow one.
 */
PhyFriends.define('mumuyou', {
  palette: {
    fur: '#e6e8f3', iris: '#3f97e4', gold: '#e8ac14', blush: '#fcb3bd',
    hair: '#fbe7b5', sky: '#8accf7', pink: '#fca6ae', salmon: '#fa8f90', yellow: '#fad64e',
  },
  eyes: { at: [34, 3], size: [16, 36], R: { fill: 'iris' }, L: { fill: 'gold' } },
  blush: { at: [56, 29], size: [26, 14] },
  marks: [
    { shape: 'diamond', at: [-25, -29], size: [17, 22], tilt: 8, fill: 'sky' }, // Over the right eye, in the parting of the locks.
    // Partings in the mop, from the crown out.
    { on: 'hair', shape: 'leaf', at: [-42, -54], size: [5, 36], tilt: 28, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [36, -48], size: [5, 34], tilt: -24, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [0, -26], size: [5, 44], tilt: 8, turn: 75, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [0, -26], size: [5, 44], tilt: -8, turn: -75, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [-24, -12], size: [6, 58], tilt: -14, turn: 180, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [26, -12], size: [6, 58], tilt: 14, turn: 180, fill: 'hairShade' },
    // The mark on the left shoulder: a blue ring between two yellow arcs.
    { on: 'armL', shape: 'oval', t: 0.45, turn: 10, size: [17, 32], fill: 'yellow' },
    { on: 'armL', shape: 'oval', t: 0.45, turn: 10, size: [26, 24], fill: 'fur' },
    { on: 'armL', shape: 'oval', t: 0.45, turn: 10, size: [18, 18], fill: 'sky' },
    { on: 'armL', shape: 'oval', t: 0.45, turn: 10, size: [9, 9], fill: 'fur' },
    { on: 'armR', shape: 'oval', t: 0.42, turn: -70, size: [22, 18], fill: 'sky' }, // Above the right elbow, clear of the blue sock when he sits.
    // The moon on the tail, open towards the tip, yellow and then pink, with a blue dot and a salmon speck in the opening.
    { on: 'tail', shape: 'oval', t: 0.48, turn: 8, size: [35, 35], fill: 'yellow' },
    { on: 'tail', t: 0.48, turn: 8, points: [[0, 0, 1], [6, -16.5, 1], [13.5, -11], [17.5, 0], [14.5, 10], [8, 15.6, 1]], fill: 'pink' },
    { on: 'tail', shape: 'oval', t: 0.51, turn: 12, size: [24, 24], fill: 'fur' },
    { on: 'tail', shape: 'oval', t: 0.57, turn: 14, size: [8, 8], fill: 'sky' },
    { on: 'tail', shape: 'oval', t: 0.61, turn: 24, size: [4, 4], fill: 'salmon' },
  ],
  ears: {
    at: [49, -54], tip: [78, -142], w: 66, face: 16, round: 0.6, fill: 'sky', inner: 'pink', inset: 0.3,
    fluff: { fill: 'fur', to: 0.4 },
  },
  hair: {
    fill: 'hair', proud: 7, flare: 9,
    hem: { tips: [[-86, 32, 6], [-65, 18, -22], [-46, -6, -66], [6, 0, -38], [17, -16, -46], [28, -26, -54], [47, 1, -26], [65, 20, -8], [86, 32, 10]], back: 38, depth: 25 },
  },
  tufts: [
    { path: [[72, 20, -2], [92, 25, -2], [109, 38, -2]], r: [15, 11, 1.5], pair: true },
    { path: [[62, 36, 2], [78, 44, 2], [89, 58, 2]], r: [14, 10, 1.5], pair: true },
  ],
  horns: [ // The curl on the crown and the loose ends of the mop.
    { path: [[2, -74, 4], [-12, -104, 6], [2, -132, 6], [28, -140, 6]], r: [9, 8, 5.5, 1], fill: 'hair' },
    { path: [[-22, -70, 6], [-38, -86, 8], [-58, -90, 8]], r: [14, 9, 1], fill: 'hair' },
    { path: [[26, -70, 6], [42, -84, 8], [60, -86, 8]], r: [14, 9, 1], fill: 'hair' },
    { path: [[78, -34, -4], [96, -22, -6], [112, -18, -8]], r: [13, 9, 1], fill: 'hair', pair: true },
    { path: [[80, -12, -8], [97, -1, -12], [108, 13, -14]], r: [13, 9, 1], fill: 'hair', pair: true },
    { path: [[34, -46, -50], [48, -34, -72], [54, -16, -88]], r: [15, 10, 1], fill: 'hair', pair: true },
  ],
  neck: { fill: 'fur', hem: { tips: [[0, 110], [23, 104], [48, 88], [80, 79], [112, 80]], sym: true, back: 80, depth: 13 }, r: [35, 19, 32], flare: 3, spread: 0.18 },
  arms: { L: { zones: [{ from: 0.64, fill: 'pink', teeth: 3 }] } },
  legs: { zones: [{ from: 0.42, fill: 'sky', teeth: 3 }] },
  // The forepaws rest between the hind feet, whose socks point at us at either side, as in examples/sitting.png.
  sit: { shoulder: [38, 70, 8], elbow: [46, 92, 28], hand: [17, 119, 46], knee: [48, 112, 14], ankle: [50, 117, 32], foot: { c: [50, 118, 38], r: [18, 15, 14] } },
  tail: {
    path: [[0, 0, 0], [40, -1, -18], [80, -12, -26], [109, -48, -22], [122, -108, -14]], r: [9, 20, 31, 28, 2],
    zones: [{ from: 0.7, fill: 'salmon', teeth: 4 }],
    tufts: [{ t: 0.76, to: [-28, -14, 4], r: 13, fill: 'salmon' }, { t: 0.8, to: [28, -14, 0], r: 12, fill: 'salmon' }, { t: 0.6, to: [42, 15, 0], r: 15 }, { t: 0.46, to: [35, 29, 0], r: 15 }],
  },
  // The long tail of hair at the nape, with its red tie, falling behind the left shoulder.
  extras: [{
    on: 'body', name: 'ponytail', step: 12, path: [[12, 44, -38], [42, 58, -46], [60, 78, -46], [62, 108, -38]], r: [8, 11, 11, 1],
    fill: 'hair', zones: [{ from: 0.32, to: 0.43, fill: 'salmon', grow: 1.5 }],
  }],
});
