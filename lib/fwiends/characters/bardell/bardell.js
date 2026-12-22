/*
 * BarDell, a maple syrup puppy. Colors from examples/icon.jpg; the body, its markings and the amber eyes from
 * sheet.png. His hair is a crimson flame over longer locks of orange-red, with a curl on the crown that hooks over to
 * his left. The cream rises to the tops of his eyes, so that each amber eye sits on one color, and the tan of his
 * forehead shows above.
 */
PhyFriends.define('bardell', {
  palette: {
    fur: '#f5e4cb', iris: '#c06a0c', amber: '#f59d2a', blush: '#f9b9ac', crimson: '#c6293c',
    flame: '#e25f45', tan: '#ebaa66', choc: '#6a452c',
  },
  eyes: { at: [33, 4], size: [14, 32], low: 'amber', split: 0, stroke: 'choc' },
  blush: { at: [55, 28], tilt: 8 },
  marks: [
    { half: [[0, -90], [110, -80], [120, -34], [74, -10], [40, -13], [0, -10]], fill: 'tan' },
  ],
  ears: {
    at: [48, -54], tip: [80, -142], w: 72, face: 15, round: 0.62, fill: 'choc', inner: 'amber', inset: 0.34,
    fluff: { fill: 'fur', to: 0.46, teeth: 2 },
  },
  hair: {
    fill: 'crimson', proud: 7, flare: 4, trim: { fill: 'flame', width: 21 },
    hem: { tips: [[-80, 36, -22], [-47, 3, -52], [-9, -2, -24], [10, -11, -52], [45, 3, -22], [80, 38]], back: 40 },
  },
  tufts: [
    { path: [[72, 14, -8], [90, 17, -8], [106, 26, -8]], r: [14, 10, 1.5], pair: true },
    { path: [[68, 30, -8], [84, 36, -8], [96, 48, -8]], r: [14, 10, 1.5], pair: true },
  ],
  horns: [
    { path: [[4, -72, 4], [-10, -98, 6], [2, -122, 8], [34, -121, 8]], r: [12, 14, 11, 1.5], fill: 'crimson' },
    { path: [[-26, -70, 6], [-46, -84, 8], [-66, -86, 8]], r: [15, 10, 1.5], fill: 'crimson' },
    { path: [[28, -70, 6], [44, -84, 8], [58, -97, 8]], r: [15, 10, 1.5], fill: 'crimson' },
  ],
  neck: { fill: 'fur', hem: { n: 7, front: 88, back: 76, depth: 9 }, r: [31, 18, 31] },
  // Tan shoulders, two chocolate stripes on the upper arm, and amber flames over the chocolate paws.
  arms: {
    zones: [{ from: 0, to: 0.2, fill: 'tan' }, { from: 0.29, to: 0.37, fill: 'choc' }, { from: 0.45, to: 0.53, fill: 'choc' },
      { from: 0.7, to: 0.9, fill: 'amber', teeth: 3 }, { from: 0.86, fill: 'choc', teeth: 3 }],
  },
  legs: { zones: [{ from: 0.3, to: 0.66, fill: 'crimson', teeth: 3 }, { from: 0.6, fill: 'choc', teeth: 3 }] },
  // His paws and feet are one color, so the feet sit further out, clear of the paws.
  sit: { hand: [15, 117, 42], knee: [42, 110, 22], ankle: [48, 114, 36], foot: { c: [51, 116, 42], r: [18, 16, 14] } },
  // The crimson and orange of its tip lie on the side towards the body; a lock of cream runs up the outer side.
  tail: {
    zones: [{ from: 0.56, to: 0.78, fill: 'amber', teeth: 4 }, { from: 0.72, fill: 'crimson', teeth: 4 }],
    tufts: [{ t: 0.84, to: [-30, -16, 4], r: 14, fill: 'crimson' }, { t: 0.5, to: [38, 4, 0], r: 13 }, { t: 0.55, to: [44, -62, 0], r: 18, over: true }],
  },
});
