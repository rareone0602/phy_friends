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
  // Terry's owner shaped this face from the front: round and full, with no jaw. phy's decision: side on it bends in
  // softly over the muzzle, as in turnaround.gif.
  head: { c: [0, -19, 0], r: [86, 73, 74], cheeks: 0, lower: { out: 1.05, w: 0.92, h: 0.44, y: 0.58, k: 0.24, tuck: 0.1 } },
  eyes: { at: [32, 4], size: [15, 34] },
  blush: { at: [50, 28], size: [23, 12] },
  marks: [
    { on: 'foot', when: 'sit', shape: 'oval', at: [54, 116], size: [24, 32], fill: 'felt' }, // The soles. His palms have pads too (paws.png), but a paw at rest hides them, and the rig never turns one up.
  ],
  ears: {
    kind: 'lobe', fill: 'fur',
    base: { at: [70, -30, -27], r: [44, 70, 46] },
    hollow: { fill: 'hollow', at: [80, -3, -11], r: [14, 24, 13], over: 13 },
    lobe: { at: [73, -54, 0], r: [40, 56, 60], over: 20 },
  },
  neck: {
    fill: 'pale', r: [38, 18, 31], spread: 0.14,
    hem: { sym: true, line: [ // Round scallops, one of them under the chin, with sharp notches at 20 degrees and then at every 45, so that none at the side is seen edge on, as a spike.
      [0, 98], [12, 97], [20, 92, 1], [27, 96], [37, 95], [45, 87, 1], [54, 92], [68, 92], [82, 88], [90, 81, 1],
      [99, 86], [112, 87], [126, 85], [135, 78, 1], [144, 83], [158, 84], [171, 83], [180, 77, 1],
    ] },
  },
  body: { build: [0.9, 0.98, 0.95] },
  arms: { r: [9.5, 10.5], paw: [11.5, 11, 12] },
  sit: { elbow: [20, 88, 28], hand: [17, 120, 38], ankle: [48, 116, 34], foot: { c: [54, 115, 40], r: [20, 19, 16] } },
  tail: { // A spiral half as tall as the head, its plane swung 35 degrees back so that the curl shows from the side too.
    fill: 'pale', r: [9, 22, 23, 23, 23],
    path: [[0, 0, 0], [76, -6, -36], [87, -20, -44], [76, -34, -36], [65, -20, -28]],
    coil: [[62, 0, -26], [79, 3, -38], [91, -10, -46], [90, -26, -46], [80, -35, -39], [71, -31, -32], [68, -22, -30], [71, -15, -33]],
  },
});
