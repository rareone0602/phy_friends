/*
 * Terry, a yellow plush toy. Colors from examples/front.png and sitting.png: butter yellow all over, with a pale bib
 * and a pale curled tail. He is stuffed, so everything is round and there are no tufts of fur. His body wears the house
 * shade of the yellow, so that his forelegs stand clear of it as columns, with no line between.
 * The ears are from examples/turnaround.gif. Each grows out of the BACK of his head (the base, z < 0), comes up over
 * the side and folds forward to just above the eye (the lobe). From the front their tops stand well above the crown, an
 * M, and the dark inside shows as a crescent beside the cheek, where the lobe lifts off the base. The base ends above
 * the chin and keeps within the lobe's width, so that the two make one outline from every side; the hollow lies far
 * enough back (z) that the far ear's never shows beside the far eye.
 */
PhyFriends.define('terry', {
  fur: false, // A plush toy: smooth all over, on the plush build.
  palette: {
    fur: '#fadd8a', pale: '#f5e9cb', iris: '#3a302b', blush: '#f5b596',
    hollow: '#8b6547', felt: '#6b5442',
  },
  head: { r: [79, 71, 74], cheeks: 0.05 },
  eyes: { at: [32, 7], size: [15, 34] },
  blush: { at: [52, 33], size: [23, 12] },
  marks: [
    { on: 'foot', when: 'sit', shape: 'oval', at: [54, 116], size: [24, 26], fill: 'felt' }, // The soles.
  ],
  ears: {
    kind: 'lobe', fill: 'fur',
    base: { at: [66, -8, -33], r: [33, 45, 39] },
    hollow: { fill: 'hollow', at: [77, 3, -18], r: [16, 23, 22], over: 5 },
    lobe: { at: [73, -44, -9], r: [38, 55, 60], over: 25 },
  },
  neck: {
    fill: 'pale', r: [38, 18, 31], spread: 0.14,
    hem: { sym: true, line: [ // Round scallops, with a sharp notch between each two.
      [0, 93], [12, 92], [20, 82, 1], [29, 91], [49, 90], [58, 80, 1], [67, 89], [85, 88], [94, 79, 1], [102, 88], [120, 87], [128, 77, 1],
      [136, 86], [154, 85], [162, 76, 1], [171, 85], [180, 85],
    ] },
  },
  body: { build: [1.02, 1, 1.04], belly: 0.16 },
  sit: { elbow: [19, 88, 24], hand: [14, 119, 34], ankle: [48, 116, 34], foot: { c: [52, 114, 40], r: [21, 20, 16] } },
  tail: { // A spiral, its plane swung 35 degrees back so that the curl shows from the side too.
    fill: 'pale', r: [8, 13, 15, 15, 15, 14, 12, 11],
    path: [[0, 0, 0], [30, 8, -16], [63, 0, -29], [76, -14, -38], [73, -35, -37], [58, -44, -26], [45, -31, -17], [54, -20, -22]],
    coil: [[68, -14, -33], [71, -25, -35], [65, -36, -31], [53, -36, -22], [47, -24, -18], [51, -14, -21], [59, -13, -27], [62, -20, -29]],
  },
});
