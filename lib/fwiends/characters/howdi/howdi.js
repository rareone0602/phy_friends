/*
 * Howdi, a sky-blue wolf with a navy mop. Colors from the color bar of examples/IMG_3308.png; hair and eyes also from
 * IMG_9372.png and the crayon drawing, which all replace the older ref.jpg. The navy is a step lighter
 * and the ice blue a step deeper than on the bar, so that both hold on paper.
 */
PhyFriends.define('howdi', {
  palette: {
    fur: '#74c8ff', ice: '#cfeafa', white: '#eceff3', iris: '#1f78dc', blush: '#ffc0c3',
    navy: '#2c4588', belly: '#a7deff', glow: '#5cc0f0',
  },
  eyes: { at: [33, 3], size: [15, 34], low: 'glow', split: 0.24 },
  blush: { at: [54, 27], size: [23, 13] }, // The pink of the bar, lightened, as in phy's approved drawing.
  marks: [
    { half: [[0, 8], [14, 10], [30, -12], [50, -14], [72, -2, 1], [70, 8], [94, 14, 1], [81, 26], [94, 40, 1], [60, 60], [0, 70]], fill: 'ice' },
    { on: 'body', half: [[0, 50], [24, 60], [28, 92], [20, 122], [0, 138]], fill: 'belly' },
  ],
  // The owner asked for the navy band to run from edge to edge, with a sky-blue tip above it. The white inside ends under it.
  ears: {
    at: [52, -50], tip: [94, -138], w: 64, face: 12, round: 0.6, bend: 0.06, fill: 'fur',
    zones: [{ from: 0.52, to: 0.72, fill: 'navy' }],
    fluff: { fill: 'white', inset: 0.3, to: 0.56, teeth: 2 },
  },
  hair: {
    fill: 'navy', proud: 8, flare: 7,
    hem: { tips: [[-74, 4, -34], [-52, -20, -40], [-30, -24, -38], [2, 10, -36], [27, -18, -40], [50, -22, -36], [74, 2, -30]], depth: 20, back: 34 },
  },
  horns: [
    { path: [[8, -72, 4], [2, -100, 8], [-22, -120, 12]], r: [20, 14, 1.5], fill: 'navy' },
    { path: [[22, -70, 0], [34, -92, 2], [28, -112, 6]], r: [16, 10, 1.5], fill: 'navy' },
    { path: [[-26, -66, 10], [-48, -84, 14], [-66, -84, 16]], r: [16, 10, 1.5], fill: 'navy' },
    { path: [[-66, -34, 8], [-88, -36, 8], [-104, -24, 8]], r: [17, 11, 1.5], fill: 'navy' },
    { path: [[66, -34, 8], [88, -38, 8], [104, -29, 8]], r: [17, 11, 1.5], fill: 'navy' },
    { path: [[74, -10, -8], [90, -8, -8], [100, 4, -8]], r: [13, 9, 1.5], fill: 'navy', pair: true },
  ],
  extras: [ // Locks down the back of the head.
    { on: 'head', name: 'lock', path: [[38, -54, -46], [56, -20, -68], [52, 18, -82]], r: [16, 16, 1], fill: 'navy', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[-2, -62, -48], [2, -22, -86], [-6, 24, -96]], r: [17, 19, 1], fill: 'navy' },
  ],
  tufts: [
    { path: [[72, 14, -8], [92, 14, -8], [108, 24, -8]], r: [15, 10, 1.5], pair: true },
    { path: [[66, 30, -8], [82, 38, -8], [92, 51, -8]], r: [14, 9, 1.5], pair: true },
  ],
  neck: { fill: 'ice', hem: { n: 9, front: 97, back: 85, depth: 15 }, r: [42, 20, 35] },
  sit: { elbow: [32, 91, 26], hand: [17, 119, 38], knee: [42, 112, 20], ankle: [47, 117, 34], foot: { c: [49, 119, 38], r: [18, 14, 16] } },
  arms: { zones: [{ from: 0.76, fill: 'ice', teeth: 3 }] },
  legs: { zones: [{ from: 0.58, fill: 'ice', teeth: 3 }] },
  tail: {
    zones: [{ from: 0.56, fill: 'ice', teeth: 4 }],
    tufts: [{ t: 0.86, to: [-28, -12, 4], r: 13, fill: 'ice' }, { t: 0.7, to: [33, -28, 0], r: 16, fill: 'ice' }, { t: 0.46, to: [40, 4, 0], r: 14 }],
  },
});
