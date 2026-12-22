/*
 * BarDell, a maple syrup puppy. Colors from examples/icon.jpg; the body, its markings and the amber eyes from
 * sheet.png. His hair is a crimson flame over longer locks of orange-red, with a curl on the crown that hooks over to
 * his left. The cream rises to the tops of his eyes, so that each amber eye sits on one color, and the tan of his
 * forehead shows above.
 */
PhyFriends.define('bardell', {
  palette: {
    fur: '#f8e8d2', cream: '#f2dac1', iris: '#b4600c', amber: '#f9a336', blush: '#f9b9ac', crimson: '#c6293c',
    flame: '#e4593f', tan: '#ebaa66', choc: '#6a432a',
  },
  eyes: { at: [34, 6], size: [15, 34], low: 'amber', split: 0.04, stroke: 'choc' },
  blush: { at: [57, 29], size: [26, 14], tilt: 8 },
  marks: [
    { half: [[0, -90], [110, -80], [120, -34], [74, -10], [40, -13], [0, -10]], fill: 'tan' },
  ],
  ears: {
    at: [51, -50], tip: [85, -140], w: 82, face: 15, round: 0.6, fill: 'choc', inner: 'amber', inset: 0.32,
    fluff: { fill: 'fur', to: 0.46, teeth: 2 },
  },
  // A thick mop: one broad lock falls between the eyes, and the side locks kick out over the cheeks.
  hair: {
    fill: 'crimson', proud: 9, flare: 5, trim: { fill: 'flame', width: 20 },
    hem: { tips: [[-107, 32, -4], [-56, 13, -50], [-4, 1, -20], [12, -7, -50], [42, -3, -22], [66, 18, -4], [109, 32]], back: 34, depth: 20 },
  },
  tufts: [
    { path: [[70, 12, -6], [88, 14, -6], [106, 15, -8]], r: [15, 10, 1.5], pair: true },
    { path: [[68, 24, -6], [86, 31, -6], [104, 38, -8]], r: [15, 10, 1.5], pair: true },
    { path: [[58, 36, -4], [72, 46, -4], [86, 58, -6]], r: [14, 9, 1.5], pair: true },
  ],
  // The curl leans forward as it hooks, so that it is a curl from the side too.
  horns: [
    { path: [[7, -72, 2], [-10, -95, 0], [-3, -121, 6], [33, -121, 18]], r: [9, 13.5, 12, 1.5], fill: 'crimson' },
    { path: [[-26, -70, 6], [-46, -86, 8], [-66, -92, 8]], r: [16, 10, 1.5], name: 'hair', fill: 'crimson' },
    { path: [[28, -70, 6], [44, -86, 8], [60, -101, 8]], r: [16, 10, 1.5], name: 'hair', fill: 'crimson' },
  ],
  neck: { fill: 'fur', hem: { n: 7, front: 90, back: 76, depth: 11 }, r: [32, 18, 31] },
  body: { fill: 'cream' },
  // Orange shoulders, two chocolate stripes on the upper arm, and amber flames over the chocolate paws.
  arms: {
    fill: 'cream',
    zones: [{ from: 0, to: 0.24, fill: 'amber' }, { from: 0.32, to: 0.4, fill: 'choc' }, { from: 0.48, to: 0.56, fill: 'choc' },
      { from: 0.74, to: 0.95, fill: 'amber', teeth: 3 }, { from: 0.94, fill: 'choc', teeth: 3 }],
  },
  legs: { fill: 'cream', zones: [{ from: 0.28, to: 0.7, fill: 'crimson', teeth: 3, grow: 1 }, { from: 0.66, fill: 'choc', teeth: 3 }] },
  // His paws and feet are one color, so he holds his paws together on his tummy, clear of the crimson cuffs of his feet.
  sit: { elbow: [37, 88, 24], hand: [14.5, 99, 46], knee: [41, 109, 24], ankle: [54, 117, 38], foot: { c: [55, 119, 44], r: [19, 14, 15] } },
  // The crimson and orange of its tip lie on the side towards the body and lick back towards the root like flames; the
  // outer side is cream nearly to the point.
  tail: {
    fill: 'cream',
    path: [[0, 0, 0], [42, 2, -22], [84, -12, -28], [109, -50, -24], [109, -100, -16]], r: [10, 22, 31, 28, 3],
    zones: [{ from: 0.86, fill: 'crimson' }],
    tufts: [{ t: 0.5, to: [46, 14, 0], r: 15 }, { t: 0.84, to: [-36, -8, 4], r: 13, fill: 'crimson' },
      { t: 0.72, to: [-40, 44, 0], r: 21, fill: 'amber', over: true }, { t: 0.72, to: [-10, 48, 0], r: 19, fill: 'amber', over: true },
      { t: 0.84, to: [-32, 42, 0], r: 21, fill: 'crimson', over: true }, { t: 0.84, to: [-3, 44, 0], r: 18, fill: 'crimson', over: true },
      { t: 0.72, to: [31, -40, 0], r: 15 }],
  },
});
