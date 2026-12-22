/*
 * Terry, a yellow plush toy. Every color is from the pictures in examples/: the butter yellow is the flat fill of
 * sitting.png, the bib and the curled tail its pale cream (white in front.png), and the soles its dark felt. The art
 * has no blush; his is the house's. The green sleeves of front.png and the blue lap of soles.png are the artist's
 * underdrawing, and sitting.png, which is finished, has neither. He is stuffed, so everything is round and there are no
 * tufts of fur. His body wears the house shade of the yellow, so that his forelegs stand clear of it as columns, with
 * no line between.
 * The ears are fitted to the eight views of examples/turnaround.gif. Each grows out of the BACK of his head (the base,
 * z < 0), comes up over the side and folds forward as far as the eye (the lobe). From the front their tops stand a
 * little above the crown, an M, and the base comes down almost to the chin; the dark inside shows as a wedge under the
 * lobe, level with the eye. Base and lobe are equally wide, so that the two make one outline from every side, and the
 * hollow stays shallow enough (`over`) that none shows from behind.
 */
PhyFriends.define('terry', {
  fur: false, // A plush toy: smooth all over, on the plush build.
  palette: {
    fur: '#ffe690', pale: '#f8ecca', iris: '#3a302b', blush: '#f5b596',
    hollow: '#5a4435', felt: '#5f533f',
  },
  // Terry's owner shaped this face: round and full, with no jaw and no snout. It stays as they left it.
  head: { c: [0, -11, 0], r: [81, 71, 74], cheeks: 0.06, flat: 0.2 },
  eyes: { at: [32, 7], size: [15, 34] },
  blush: { at: [49, 32], size: [23, 12] },
  marks: [
    { on: 'foot', when: 'sit', shape: 'oval', at: [54, 116], size: [24, 32], fill: 'felt' }, // The soles. His palms have pads too (paws.png), but a paw at rest hides them, and the rig never turns one up.
  ],
  ears: {
    kind: 'lobe', fill: 'fur',
    base: { at: [67, -22, -27], r: [43, 66, 46] },
    hollow: { fill: 'hollow', at: [77, 2, -11], r: [14, 23, 13], over: 13 },
    lobe: { at: [70, -44, 0], r: [39, 50, 60], over: 20 },
  },
  neck: {
    fill: 'pale', r: [38, 18, 31], spread: 0.14,
    hem: { sym: true, line: [ // Round scallops, one of them under the chin, with sharp notches at 20 degrees and then at every 45, so that none at the side is seen edge on, as a spike.
      [0, 98], [12, 97], [20, 92, 1], [27, 96], [37, 95], [45, 87, 1], [54, 92], [68, 92], [82, 88], [90, 81, 1],
      [99, 86], [112, 87], [126, 85], [135, 78, 1], [144, 83], [158, 84], [171, 83], [180, 77, 1],
    ] },
  },
  body: { build: [1.02, 0.95, 1.04], belly: 0.16 },
  sit: { elbow: [19, 88, 24], hand: [15.5, 119, 34], ankle: [48, 116, 34], foot: { c: [53, 114, 40], r: [21, 20, 16] } },
  tail: { // A spiral half as tall as the head, its plane swung 35 degrees back so that the curl shows from the side too.
    fill: 'pale', r: [9, 22, 23, 23, 23],
    path: [[0, 0, 0], [76, -6, -36], [87, -20, -44], [76, -34, -36], [65, -20, -28]],
    coil: [[62, 0, -26], [79, 3, -38], [91, -10, -46], [90, -26, -46], [80, -35, -39], [71, -31, -32], [68, -22, -30], [71, -15, -33]],
  },
});
