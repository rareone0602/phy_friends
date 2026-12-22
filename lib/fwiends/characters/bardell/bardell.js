/*
 * BarDell, a maple syrup puppy. Colors, hair and ears from examples/icon.jpg; the body, its markings, the amber eyes
 * and the pale brows from sheet.png; the tail from sheet.png and sticker.jpg. His hair is a crimson flame over longer
 * locks of orange-red, with a curl on the crown that hooks over to his left. The cream rises to the tops of his eyes, so
 * that each amber eye sits on one color, and the tan of his forehead comes down between them.
 */
PhyFriends.define('bardell', {
  palette: {
    fur: '#f8e8d3', cream: '#f0d7bf', iris: '#d9840f', gold: '#fcc02c', amber: '#fbab42', blush: '#fabdb4', crimson: '#c5283b',
    flame: '#e3573e', lick: '#e3573e', tan: '#edb16b', choc: '#674129',
  },
  // A high crown under the mop, on the house's two parts.
  head: { c: [0, -21, 0], r: [85, 72, 72], lower: { out: 1.1, w: 0.9, h: 0.36, y: 0.58, k: 0.09, tuck: 0.05, chin: 2 } },
  eyes: { at: [34, 6], size: [15, 34], low: 'gold', split: 0.06, stroke: 'choc' },
  mouth: { at: [0, 28], ink: 'choc' },
  blush: { at: [56, 29], size: [22, 12.5], tilt: 8 },
  marks: [
    // The tan of his forehead runs down between his eyes.
    { half: [[0, -90], [110, -80], [120, -34], [84, -12], [58, -13], [36, -17], [22, -11], [13, 2], [0, 10]], fill: 'tan' },
    // The pale brows of sheet.png and sticker.jpg, which show over the fringe.
    { on: 'fringe', points: [[26, -24, 1], [38, -33], [55, -35, 1], [50, -30.5, 1], [54, -26, 1], [40, -25.5]], fill: 'cream', pair: true },
    // The cream of his chest and belly. The rest of his trunk is tan, from the shoulders over his back to the root of the tail.
    { on: 'body', half: [[0, 24], [20, 40], [26, 60], [33, 78, 1], [29, 86], [36, 100, 1], [32, 110], [34, 126], [22, 135], [0, 138]], fill: 'cream' },
    // The third stripe of each upper arm is a short one, on the outer side.
    { on: 'arm', t: 0.54, turn: 40, points: [[-6, 0, 1], [3, -1.8], [15, -2.2], [15, 2.2], [3, 1.6]], fill: 'choc' },
    // The side of the tail towards his body, from the root: tan, amber and crimson.
    { on: 'tail', t: 0.44, turn: -90, points: [[-46, 26], [46, 26], [38, -4, 1], [25, 0, 1], [12, -30, 1], [0, -8, 1], [-13, -28, 1], [-25, 0, 1], [-38, -4, 1]], fill: 'tan' },
    { on: 'tail', t: 0.57, turn: -90, points: [[-46, 26], [46, 26], [52, -14, 1], [34, 3, 1], [17, -26, 1], [3, -4, 1], [-15, -28, 1], [-32, 1, 1], [-50, -16, 1]], fill: 'amber' },
    { on: 'tail', t: 0.74, turn: -90, points: [[-56, 24], [56, 24], [55, -12, 1], [38, 3, 1], [20, -30, 1], [3, -8, 1], [-16, -32, 1], [-36, 1, 1], [-53, -14, 1]], fill: 'crimson' },
    // The crimson over his feet while they point at us.
    { on: 'foot', when: 'sit', points: [[8, 84], [96, 84], [96, 112], [72, 107, 1], [65, 113], [58, 107, 1], [51, 114], [44, 107, 1], [37, 113], [30, 107, 1], [8, 112]], fill: 'crimson' },
  ],
  ears: {
    at: [52, -60], tip: [88, -148], w: 86, face: 15, round: 0.7, crisp: 0.5, fill: 'choc', inner: 'amber', inset: 0.36,
    fluff: { fill: 'fur', to: 0.46, teeth: 2, inset: 0.36 },
  },
  // A mop in two layers, each with a hem of its own, lock for lock as in icon.jpg: crimson over longer orange-red. One
  // broad lock falls between the eyes, off to his left, and one hangs past the outside of each eye. Either side of the
  // broad one the forehead shows. The last points go round the back.
  hair: {
    fill: 'crimson', proud: 5, skirt: 0, flare: 0,
    hem: { line: [[-90, -30, 1], [-68, -39, 1], [-47, -28, 1], [-35.5, -47], [-26, -68, 1], [-22.5, -56], [-18.5, -43, 1], [-14, -57, 1], [-7.5, -38], [0.5, -27, 1], [2.5, -35, 1], [13, -25, 1], [18, -46], [23, -67, 1], [24.5, -57], [25, -46, 1], [34.5, -63, 1], [46.5, -48], [53, -28, 1], [66, -40, 1],
      [84, -36, 1], [92, -42, 1], [112, -20], [124, -10, 1], [130, -24, 1], [150, -6], [160, 4, 1], [166, -10, 1], [184, 2], [196, 10, 1], [202, -8, 1], [218, -4], [230, 2, 1], [236, -18, 1], [250, -20], [260, -16, 1]] },
    coat: [{ y: -44, n: 3, len: 14, r: 13, from: 112, down: 0.4 }, { y: -32, n: 4, len: 14, r: 13, from: 80, down: 0.7 }],
  },
  tufts: [
    // The crimson of the mop shows again behind the last orange-red lock, over the cheek.
    { path: [[64, 0, -12], [82, 4, -18], [96, 13, -25]], r: [13, 10, 1.5], fill: 'crimson', pair: true },
    // The cream cheek under it, in three spikes.
    { path: [[60, 12, -14], [82, 15, -20], [102, 23, -28]], r: [17, 11, 1], pair: true },
    { path: [[56, 24, -16], [76, 31, -23], [95, 43, -31]], r: [16, 10, 1], pair: true },
    { path: [[44, 34, -20], [59, 42, -28], [73, 53, -37]], r: [13, 9, 1], pair: true },
  ],
  fur: { head: { from: 112 }, body: { len: 0.7 } },
  extras: [
    // The orange-red flicks out at the temples, past the round of the head, and the crimson above it (a horn). Its
    // color has a name of its own, so that no edge is drawn where it grows out of the fringe.
    { on: 'head', name: 'flick', path: [[75, -15, -4], [92, -9, -8], [107, 3, -12]], r: [13, 10, 1.2], fill: 'lick', pair: true, step: -6.5 },
    { on: 'head', name: 'fringe', wrap: 'head', key: 109, fill: 'flame', proud: 2.5, skirt: 0, flare: 0,
      hem: { line: [[-84, -2, 1], [-66, -7, 1], [-60, 5], [-52.5, 15, 1], [-47.5, -6, 1], [-32, -20], [-19, -39, 1], [-12, -19], [3, -1, 1], [5, -8, 1], [12, -3, 1], [13.5, -18, 1], [18, -19, 1], [21.5, -37, 1], [28, -26], [38.5, -13, 1], [47.5, -7, 1], [53, 15, 1], [60, 5], [66, -7, 1],
        [84, -2, 1], [92, -8, 1], [108, 10], [120, 20, 1], [126, 4, 1], [142, 22], [154, 32, 1], [160, 14, 1], [178, 30], [190, 38, 1], [196, 18, 1], [212, 26], [224, 32, 1], [230, 10, 1], [246, 14], [256, 16, 1], [264, -6, 1]] } },
  ],
  horns: [
    // The curl on the crown.
    { path: [[-14, -84, 0], [-27, -103, 2], [-24, -123, 5], [-8, -134, 9], [10, -131, 13]], r: [9, 10, 10, 8, 1], fill: 'crimson' },
    // A lock of the mop out over his right ear, and one that stands on the left of the crown.
    { path: [[-30, -78, 4], [-50, -92, 6], [-70, -98, 6]], r: [18, 11, 1.5], name: 'hair', fill: 'crimson' },
    { path: [[14, -78, 4], [26, -99, 6], [36, -118, 6]], r: [20, 12, 1.5], name: 'hair', fill: 'crimson' },
    { path: [[66, -50, 0], [84, -47, -4], [100, -39, -8]], r: [16, 10, 1.2], name: 'hair', fill: 'crimson', pair: true },
  ],
  neck: { fill: 'fur', hem: { n: 9, front: 78, back: 72, depth: 9 }, r: [32, 18, 32] },
  body: { fill: 'tan' },
  // Tan shoulders, chocolate stripes on the upper arm, and amber flames over the chocolate paws.
  arms: {
    fill: 'cream', r: [10, 11.5],
    zones: [{ from: 0, to: 0.16, fill: 'tan' }, { from: 0.23, to: 0.31, fill: 'choc' }, { from: 0.38, to: 0.46, fill: 'choc' },
      { from: 0.72, to: 0.9, fill: 'amber', teeth: 3 }, { from: 0.86, fill: 'choc', teeth: 3 }],
  },
  legs: { fill: 'cream', r: [15.5, 13], zones: [{ from: 0.56, to: 0.8, fill: 'crimson', teeth: 3, grow: 1 }, { from: 0.76, fill: 'choc', teeth: 3 }] },
  // Forepaws and hind feet are one color, so the feet stand out to the side, clear of the paws. The shoulder is far out
  // because a seated foreleg is drawn in under the chest: raised arms start beside the ruff.
  sit: { shoulder: [60, 76, 8], elbow: [22, 92, 26], hand: [15, 117, 38], knee: [46, 109, 18], ankle: [52, 120, 38], foot: { c: [52, 118, 38], r: [18.5, 15, 17] } },
  // The crimson, the amber and the tan lie on the side towards the body, in that order from the tip, and lick back
  // towards the root like flames (marks). The cream of the outer side climbs nearly to the point.
  tail: {
    fill: 'cream',
    path: [[0, 0, 0], [40, 2, -22], [80, -8, -28], [106, -42, -24], [106, -84, -18], [123, -125, -12]], r: [10, 23, 33, 33, 20, 1.5],
    plume: { from: 0.45, to: 0.72, rings: 3, n: 5, len: 0.8 },
    zones: [{ from: 0.83, fill: 'crimson', teeth: 3, bite: 0.8 }],
    tufts: [{ t: 0.4, to: [46, 14, 0], r: 15 }],
  },
});
