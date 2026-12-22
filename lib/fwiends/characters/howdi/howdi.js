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
    { half: [[0, 8], [14, 10], [30, -14], [50, -16], [70, -4, 1], [71, 7], [96, 13, 1], [82, 25], [91, 39, 1], [57, 57], [0, 65]], fill: 'ice' },
    { on: 'body', half: [[0, 50], [22, 60], [27, 92], [20, 122], [0, 138]], fill: 'belly' },
    // The pink paw pads of IMG_9372.png, on the soles.
    { on: 'foot', when: 'sit', shape: 'oval', at: [55, 123], size: [15, 10], fill: 'blush' },
    ...[[46, 114], [54, 111], [62, 114]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [6, 6.5], fill: 'blush' })),
  ],
  // The owner asked for the navy band to run from edge to edge, with a sky-blue tip above it. The white inside ends under it.
  ears: {
    at: [54, -46], tip: [98, -146], w: 74, face: 12, round: 0.55, bend: 0.05, fill: 'fur',
    zones: [{ from: 0.61, to: 0.75, fill: 'navy' }],
    fluff: { fill: 'white', inset: 0.25, to: 0.46, teeth: 2 },
  },
  // The mop: a tall lock on the crown, one either side of it, a spike out over each ear, and a long lock between the eyes.
  hair: {
    fill: 'navy', proud: 8, flare: 6,
    hem: { tips: [[-88, -16, -34], [-65, -10, -42], [-42, -17, -46], [-21, -28, -46], [4, 11, -46], [25, -25, -46], [46, -15, -42], [67, -8, -34], [88, -16, -34]], depth: 20, back: 26 },
  },
  horns: [
    { path: [[8, -70, 4], [4, -104, 8], [-16, -134, 10]], r: [26, 17, 1.5], fill: 'navy' },
    { path: [[28, -68, 6], [40, -88, 8], [48, -112, 8]], r: [18, 12, 1.5], fill: 'navy' },
    { path: [[-24, -68, 10], [-44, -84, 14], [-62, -100, 16]], r: [19, 13, 1.5], fill: 'navy' },
    { path: [[-56, -46, 14], [-82, -46, 14], [-104, -58, 14]], r: [22, 14, 1.5], fill: 'navy' },
    { path: [[56, -46, 14], [82, -44, 14], [106, -52, 14]], r: [22, 14, 1.5], fill: 'navy' },
    { path: [[66, -28, 4], [86, -24, 4], [104, -11, 4]], r: [18, 12, 1.5], fill: 'navy', pair: true },
  ],
  extras: [ // Locks down the back of the head.
    { on: 'head', name: 'lock', path: [[38, -54, -46], [56, -20, -68], [50, 14, -84]], r: [16, 16, 1], fill: 'navy', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[-2, -62, -48], [2, -22, -86], [-6, 24, -96]], r: [17, 19, 1], fill: 'navy' },
  ],
  tufts: [
    { path: [[70, 10, -8], [94, 8, -8], [112, 16, -8]], r: [16, 10, 1.5], pair: true },
    { path: [[66, 28, -8], [86, 35, -8], [100, 48, -8]], r: [15, 9, 1.5], pair: true },
  ],
  neck: { fill: 'ice', hem: { n: 11, front: 95, back: 82, depth: 17 }, r: [38, 20, 33] },
  sit: { elbow: [38, 90, 20], hand: [16, 119, 38], knee: [44, 111, 18], ankle: [50, 118, 32], foot: { c: [52, 120, 36], r: [18, 13, 16] } },
  arms: { zones: [{ from: 0.8, fill: 'ice', teeth: 3 }] },
  legs: { zones: [{ from: 0.6, fill: 'ice', teeth: 3 }] },
  tail: {
    path: [[0, 0, 0], [40, 6, -20], [80, 0, -30], [107, -28, -28], [112, -64, -22], [126, -106, -14]], r: [8, 20, 28, 27, 20, 1.5],
    zones: [{ from: 0.56, fill: 'ice', teeth: 4 }],
    tufts: [{ t: 0.76, to: [-17, -28, 0], r: 12, fill: 'ice' }, { t: 0.66, to: [27, -30, 0], r: 16, fill: 'ice' }],
  },
});
