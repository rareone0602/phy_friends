/*
 * Howdi, a sky-blue wolf with a navy mop. Colors from the color bar of examples/IMG_3308.png; hair and eyes also from
 * IMG_9372.png and the crayon drawing, which all replace the older ref.jpg. The navy is a step lighter
 * and the ice blue a step deeper than on the bar, so that both hold on paper.
 */
PhyFriends.define('howdi', {
  palette: {
    fur: '#6ec7ff', ice: '#cbe9fc', white: '#eceff3', iris: '#1b69cf', blush: '#ffc0c3',
    navy: '#263c80', belly: '#a7deff', glow: '#62c8f4',
  },
  eyes: { at: [33, 4], size: [16, 35], low: 'glow', split: 0.27 },
  blush: { at: [55, 28], size: [23, 13] }, // The pink of the bar, lightened, as in phy's approved drawing.
  marks: [
    { half: [[0, 8], [14, 10], [30, -14], [50, -16], [70, -4, 1], [71, 7], [96, 13, 1], [82, 25], [91, 39, 1], [57, 52], [0, 57]], fill: 'ice' },
    { on: 'body', half: [[0, 50], [22, 60], [27, 92], [20, 122], [0, 138]], fill: 'belly' },
    // The pink paw pads of IMG_9372.png, on the soles.
    { on: 'foot', when: 'sit', shape: 'oval', at: [55, 123], size: [15, 10], fill: 'blush' },
    ...[[46, 114], [54, 111], [62, 114]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [6, 6.5], fill: 'blush' })),
  ],
  // The owner asked for the navy band to run from edge to edge, with a sky-blue tip above it. The white inside is one
  // point that ends in the lower half of the band, so that the band stays whole above it.
  ears: {
    at: [60, -46], tip: [98, -148], w: 80, face: 14, round: 0.66, fill: 'fur',
    zones: [{ from: 0.61, to: 0.77, fill: 'navy' }],
    inner: 'white', inset: 0.5,
  },
  // The mop: a tall lock on the crown, one either side of it, a spike out over each ear, one down each temple and a long
  // one between the eyes. Its gaps are high, so that the forehead shows. The last tips go round the back.
  hair: {
    fill: 'navy', proud: 6, flare: 3,
    hem: { tips: [[-98, -20, -34], [-70, -7, -38], [-44, -15, -48], [-19, -29, -48], [3, 6, -48], [24, -27, -48], [45, -15, -38], [70, -7, -34], [98, -20, -30], [126, 0, -18], [150, 14, -4], [178, 21, 4], [206, 14, -4], [234, 0, -26]], depth: 20 },
  },
  horns: [
    { path: [[6, -62, 4], [2, -102, 8], [-16, -138, 10]], r: [32, 20, 1.5], fill: 'navy' },
    { path: [[32, -62, 6], [44, -88, 8], [52, -112, 8]], r: [24, 15, 1.5], fill: 'navy' },
    { path: [[-30, -62, 10], [-48, -84, 12], [-64, -98, 14]], r: [24, 15, 1.5], fill: 'navy' },
    { path: [[-58, -48, 14], [-84, -48, 14], [-108, -60, 14]], r: [24, 15, 1.5], fill: 'navy' },
    { path: [[58, -48, 14], [84, -47, 14], [108, -57, 14]], r: [24, 15, 1.5], fill: 'navy' },
  ],
  neck: { fill: 'ice', hem: { n: 11, front: 94, back: 84, depth: 12 }, r: [36, 20, 33] },
  sit: { elbow: [38, 90, 20], hand: [16, 119, 38], knee: [44, 111, 18], ankle: [50, 118, 32], foot: { c: [52, 120, 36], r: [18, 13, 16] } },
  arms: { zones: [{ from: 0.82, fill: 'ice', teeth: 3 }] },
  legs: { zones: [{ from: 0.6, fill: 'ice', teeth: 3 }] },
  // It rises clear of the cheek, and rests on the ground.
  tail: {
    path: [[0, 0, 0], [40, -4, -20], [80, -8, -30], [109, -30, -26], [122, -66, -20], [138, -106, -12]], r: [8, 20, 28, 26, 17, 1.5],
    zones: [{ from: 0.62, fill: 'ice', teeth: 3 }],
  },
});
