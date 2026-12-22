/*
 * Terry, a yellow plush toy. Every color is from the pictures in examples/: the butter yellow is the flat fill of
 * sitting.png, the bib and the curled tail its pale cream (white in front.png), and the soles its dark felt. The art
 * has no blush; his is the house's. The green sleeves of front.png and the blue lap of soles.png are the artist's
 * underdrawing, and sitting.png, which is finished, has neither. He is stuffed, so everything is round and there are no
 * tufts of fur. His body wears the house shade of the yellow, so that his forelegs stand clear of it as columns, with
 * no line between.
 * His eyes are what he is known by: tall dark ovals, each with one upright glint, on the same side of both. They are as
 * large as leaves both on the face at 45 degrees, hardly touched by his paws when he is shy, and room for the blush, which stays
 * within x = 60 so that it does not smear round the jaw in profile. The snout is short and low, and shows from the side.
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
    hollow: '#5a4435', felt: '#5f533f', shine: '#fffaf0',
  },
  head: { c: [0, -11, 0], r: [81, 71, 74], cheeks: 0.08, cheekY: 0.36, jaw: 0.12, flat: 0.15, muzzle: { out: 0.17, w: 0.3, h: 0.22, y: 0.64 } },
  eyes: { at: [34.5, 7], size: [30, 49], shape: 'oval', shine: { fill: 'shine', at: [0.08, -0.06], size: [0.2, 0.42] } },
  nose: { at: [0, 26], shape: 'dot', size: [5, 3.4], fill: 'iris' },
  mouth: { at: [0, 38], rest: [[-6, -2.5, 1], [0, -1], [6, -2.5, 1], [0, 4], [-6, -2.5, 1]], ink: 'iris' },
  blush: { at: [50, 33], size: [17, 9] },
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
    fill: 'pale', r: [41, 20, 34], spread: 0.2,
    hem: { sym: true, line: [ // Round scallops, one of them under the chin, with sharp notches at 20 degrees and then at every 45, so that none at the side is seen edge on, as a spike.
      [0, 101], [12, 100], [20, 91, 1], [27, 99], [37, 98], [45, 86, 1], [54, 95], [68, 95], [82, 91], [90, 80, 1],
      [99, 89], [112, 90], [126, 88], [135, 77, 1], [144, 86], [158, 87], [171, 86], [180, 76, 1],
    ] },
  },
  body: { build: [1.02, 0.95, 1.04], belly: 0.16 },
  sit: { elbow: [19, 88, 24], hand: [15.5, 119, 34], ankle: [48, 116, 34], foot: { c: [53, 114, 40], r: [21, 20, 16] } },
  tail: { // A curl half as tall as the head that ends in a flick, its plane swung 35 degrees back so that the curl shows from the side too.
    fill: 'pale', r: [9, 20, 26, 22, 13, 1.5],
    path: [[0, 0, 0], [64, 1, -32], [88, -12, -44], [86, -32, -42], [74, -50, -36], [94, -72, -38]],
    coil: [[62, 0, -26], [79, 3, -38], [91, -10, -46], [90, -26, -46], [80, -35, -39], [71, -31, -32], [68, -22, -30], [71, -15, -33]],
  },
});
