/*
 * Terry, a yellow plush toy. Colors from examples/front.png and sitting.png: butter yellow all over, with a pale bib
 * and a pale curled tail. He is stuffed, so everything is round and there are no tufts of fur. His body wears the house
 * shade of the yellow, so that his forelegs stand clear of it as columns, with no line between.
 * The ears are from examples/turnaround.gif. Each grows out of the BACK of his head (the base, z < 0), comes up over
 * the side and folds forward to just above the eye (the lobe). From the front their tops stand well above the crown, an
 * M, and the dark inside shows as a crescent beside the cheek, where the lobe lifts off the base. The base ends above
 * the chin and keeps within the lobe's width, so that the two make one outline from every side; the hollow lies far
 * enough back (z) that the far ear's never shows beside the far eye, and far enough in (x) that none shows from behind.
 */
PhyFriends.define('terry', {
  fur: false, // A plush toy: smooth all over, on the plush build.
  palette: {
    fur: '#fadd8a', pale: '#f6e6c1', iris: '#3a302b', blush: '#f5b596',
    hollow: '#8b6547', felt: '#6b5442',
  },
  head: { c: [0, -11, 0], r: [81, 71, 74], cheeks: 0.06, flat: 0.2 },
  eyes: { at: [32, 7], size: [15, 34] },
  blush: { at: [49, 32], size: [23, 12] },
  marks: [
    { on: 'foot', when: 'sit', shape: 'oval', at: [54, 116], size: [24, 26], fill: 'felt' }, // The soles.
  ],
  ears: {
    kind: 'lobe', fill: 'fur',
    base: { at: [70, -26, -30], r: [40, 60, 39] },
    hollow: { fill: 'hollow', at: [74, 4, -18], r: [15, 22, 19], over: 10 },
    lobe: { at: [73, -44, -9], r: [38, 55, 60], over: 25 },
  },
  neck: {
    fill: 'pale', r: [38, 18, 31], spread: 0.14,
    hem: { sym: true, line: [ // Round scallops, with a sharp notch at every 45 degrees, so that none is seen edge on, as a spike.
      [0, 88, 1], [9, 95], [23, 97], [37, 94], [45, 85, 1], [53, 91], [65, 92], [80, 88], [90, 82, 1],
      [99, 87], [112, 89], [126, 87], [135, 79, 1], [144, 84], [158, 86], [171, 85], [180, 78, 1],
    ] },
  },
  body: { build: [1.02, 0.95, 1.04], belly: 0.16 },
  sit: { elbow: [19, 88, 24], hand: [15.5, 119, 34], ankle: [48, 116, 34], foot: { c: [53, 114, 40], r: [21, 20, 16] } },
  tail: { // A spiral, its plane swung 35 degrees back so that the curl shows from the side too.
    fill: 'pale', r: [8, 11, 16, 17, 17, 17, 16],
    path: [[0, 0, 0], [37, 1, -14], [73, -11, -34], [83, -23, -41], [73, -35, -34], [63, -23, -27], [67, -17, -30]],
    coil: [[50, -18, -19], [62, -11, -27], [75, -10, -36], [84, -21, -41], [79, -32, -38], [69, -31, -31], [66, -22, -30], [73, -19, -34]],
  },
});
