/*
 * BarDell, a maple syrup puppy. Colors from examples/icon.jpg; the body, its markings and the amber eyes from
 * sheet.png. His hair is a crimson flame over longer locks of orange-red, with a curl on the crown that hooks over to
 * his left. The cream rises to the tops of his eyes, so that each amber eye sits on one color, and the tan of his
 * forehead shows above.
 */
PhyFriends.define('bardell', {
  palette: {
    fur: '#f8e8d3', cream: '#f0d7bf', iris: '#d9840f', gold: '#fcc02c', amber: '#fbab42', blush: '#fabdb4', crimson: '#c5283b',
    flame: '#e3573e', tan: '#edb16b', choc: '#674129',
  },
  eyes: { at: [34, 6], size: [15, 34], low: 'gold', split: 0.06, stroke: 'choc' },
  blush: { at: [57, 29], size: [26, 14], tilt: 8 },
  marks: [
    // The tan of his forehead runs down between his eyes.
    { half: [[0, -90], [110, -80], [120, -34], [74, -10], [46, -15], [24, -13], [14, 4], [0, 13]], fill: 'tan' },
    // The tan of his shoulders goes on over his back and flanks to the root of the tail.
    { on: 'body', turn: 180, half: [[0, 10], [56, 24], [66, 62], [70, 96], [60, 122], [0, 130]], fill: 'tan' },
    { on: 'body', shape: 'oval', at: [48, 54], size: [34, 20], tilt: 38, fill: 'tan', pair: true },
    // The third stripe of each upper arm is a short one, on the outer side.
    { on: 'arm', t: 0.61, turn: 60, points: [[-8, 0, 1], [0, -2.2], [12, -2.4], [12, 2.4], [0, 1.6]], fill: 'choc' },
    // The crimson over his feet while they point at us.
    { on: 'foot', when: 'sit', points: [[8, 84], [96, 84], [96, 112], [72, 107, 1], [65, 113], [58, 107, 1], [51, 114], [44, 107, 1], [37, 113], [30, 107, 1], [8, 112]], fill: 'crimson' },
  ],
  ears: {
    at: [51, -50], tip: [85, -140], w: 82, face: 15, round: 0.6, fill: 'choc', inner: 'amber', inset: 0.4,
    fluff: { fill: 'fur', to: 0.48, teeth: 2, inset: 0.4 },
  },
  // A thick mop: one broad lock falls between the eyes, the side locks hang level past the edge of the face, where a
  // single lock would show as a thread, and the locks of his coat are few and broad, and sweep down.
  hair: {
    fill: 'crimson', proud: 8, flare: 2, trim: { fill: 'flame', width: 21 },
    hem: { tips: [[-108, 26, 2], [-84, 6, -6], [-49, 17, -48], [3, 2, -12], [14, -3, -48], [46, 14, -6], [84, 6, 2], [108, 26]], back: 32, depth: 20 },
    coat: [{ y: -46, n: 4, len: 14, r: 13, from: 84, down: 0.4 }, { y: -30, n: 4, len: 16, r: 11, from: 88, down: 0.6 }],
  },
  tufts: [
    // The crimson of the mop shows again behind the last orange-red lock, over the cheek.
    { path: [[80, 0, 2], [89, 4, -6], [101, 12, -14]], r: [11, 8, 1.5], fill: 'crimson', pair: true },
    { path: [[70, 17, -6], [88, 20, -6], [105, 23, -8]], r: [15, 10, 1.5], pair: true },
    { path: [[68, 28, -6], [86, 35, -6], [102, 43, -8]], r: [15, 10, 1.5], pair: true },
    { path: [[58, 36, -4], [74, 46, -4], [88, 56, -6]], r: [14, 9, 1.5], pair: true },
  ],
  // The curl leans forward as it hooks, so that it is a curl from the side too.
  horns: [
    { path: [[-10, -70, 2], [-25, -92, 0], [-19, -115, 6], [13, -117, 16]], r: [9, 12.5, 11.5, 1.5], fill: 'crimson' },
    { path: [[-26, -70, 6], [-46, -86, 8], [-66, -92, 8]], r: [16, 10, 1.5], name: 'hair', fill: 'crimson' },
    { path: [[20, -70, 6], [34, -88, 8], [47, -103, 8]], r: [16, 10, 1.5], name: 'hair', fill: 'crimson' },
  ],
  neck: { fill: 'fur', hem: { n: 7, front: 74, back: 70, depth: 9 }, r: [30, 18, 31] },
  body: { fill: 'creamShade' },
  // Tan shoulders, chocolate stripes on the upper arm, and amber flames over the chocolate paws.
  arms: {
    fill: 'cream',
    zones: [{ from: 0, to: 0.2, fill: 'tan' }, { from: 0.27, to: 0.35, fill: 'choc' }, { from: 0.42, to: 0.5, fill: 'choc' },
      { from: 0.77, to: 0.95, fill: 'amber', teeth: 3 }, { from: 0.94, fill: 'choc', teeth: 3 }],
  },
  legs: { fill: 'cream', zones: [{ from: 0.42, to: 0.72, fill: 'crimson', teeth: 3, grow: 1 }, { from: 0.66, fill: 'choc', teeth: 3 }] },
  // Forepaws and hind feet are one color, so the feet stand out to the side, clear of the paws.
  sit: { hand: [15, 117, 38], knee: [44, 113, 18], ankle: [52, 120, 38], foot: { c: [52, 118, 38], r: [18.5, 15, 17] } },
  // The crimson, the amber and the tan lie on the side towards the body, in that order from the tip, and lick back
  // towards the root like flames; a cream lock climbs the outer side nearly to the point.
  tail: {
    fill: 'cream',
    path: [[0, 0, 0], [42, 2, -22], [84, -12, -28], [109, -50, -24], [109, -100, -16]], r: [10, 22, 31, 28, 3],
    zones: [{ from: 0.86, fill: 'crimson' }],
    tufts: [{ t: 0.5, to: [46, 14, 0], r: 15 }, { t: 0.68, to: [34, -46, 0], r: 15, over: true },
      { t: 0.55, to: [-44, 14, 0], r: 15, fill: 'tan', over: true }, { t: 0.62, to: [-22, 44, 0], r: 15, fill: 'tan', over: true },
      { t: 0.74, to: [-36, 38, 0], r: 17, fill: 'amber', over: true }, { t: 0.72, to: [-14, 46, 0], r: 15, fill: 'amber', over: true },
      { t: 0.88, to: [-30, 40, 0], r: 15, fill: 'crimson', over: true }, { t: 0.84, to: [-12, 38, 0], r: 14, fill: 'crimson', over: true }],
  },
});
