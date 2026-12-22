/*
 * Terry, a yellow plush toy. Colors from examples/front.png and sitting.png: butter yellow all over, with a pale bib
 * and a pale curled tail. He is stuffed, so everything is round and there are no tufts of fur.
 * The ears are from examples/turnaround.gif. Each grows out of the BACK of his head (the base, z < 0), comes up over
 * the side and folds forward to just above the eye (the lobe). From the front their tops stand above the crown, an M,
 * and the dark inside shows beside the cheek, where the lobe lifts off the base.
 */
PhyFriends.define('terry', {
  fur: false, // A plush toy: smooth all over, on the plush build.
  palette: {
    fur: '#f8dc8a', pale: '#f3ead4', iris: '#3a302b', blush: '#f5b596',
    hollow: '#8b6547', felt: '#6b5442',
  },
  head: { r: [79, 71, 74], cheeks: 0.05 },
  eyes: { at: [32, 5], size: [15, 33] },
  blush: { at: [52, 31], size: [23, 12] },
  marks: [
    { on: 'foot', when: 'sit', shape: 'oval', at: [54, 116], size: [24, 26], fill: 'felt' }, // The soles.
  ],
  ears: {
    kind: 'lobe', fill: 'fur',
    base: { at: [79, 3, -32], r: [26, 50, 46] },
    hollow: { fill: 'hollow', at: [76, 10, 4], r: [12, 20, 15], over: 5 },
    lobe: { at: [74, -40, -10], r: [37, 53, 64], over: 25 },
  },
  neck: { fill: 'pale', hem: { n: 11, front: 90, back: 82, depth: 8 }, r: [38, 18, 33] },
  body: { fill: 'fur', build: [1.02, 1, 1.04], belly: 0.16 },
  sit: { elbow: [19, 88, 24], hand: [14, 119, 34], ankle: [48, 116, 34], foot: { c: [52, 114, 40], r: [21, 20, 16] } },
  tail: {
    fill: 'pale', path: [[0, 0, 0], [28, 8, -16], [56, 2, -22], [68, -22, -20], [52, -42, -16], [34, -28, -14]], r: [8, 14, 17, 17, 14, 8],
    coil: [[66, 4, -20], [76, -22, -18], [54, -40, -16], [38, -24, -14], [50, -10, -14], [58, -22, -14]],
  },
});
