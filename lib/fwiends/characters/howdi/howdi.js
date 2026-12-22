/*
 * Howdi, a sky-blue wolf. Colors from the color bar of examples/IMG_3308.png; hair and eyes also from
 * IMG_9372.png and the crayon drawing, which all replace the older ref.jpg. The navy is a step lighter
 * and the ice blue a step deeper than on the bar, so that both hold on paper.
 */
PhyFriends.define('howdi', {
  palette: {
    fur: '#78cbff', ice: '#d3ecf9', iris: '#2b56b8', blush: '#f9a9b0',
    navy: '#2c4588', belly: '#a8dfff', glow: '#5fb0f5',
  },
  eyes: { at: [33, 3], size: [14, 33], low: 'glow', split: 0.2 },
  blush: { at: [56, 27] },
  marks: [
    { half: [[0, 8], [14, 10], [30, -12], [50, -14], [72, -2, 1], [70, 8], [92, 14, 1], [80, 26], [90, 40, 1], [58, 60], [0, 70]], fill: 'ice' },
    { on: 'body', half: [[0, 50], [22, 60], [25, 92], [18, 122], [0, 138]], fill: 'belly' },
  ],
  // The owner asked for the navy band to run from edge to edge, with a sky-blue tip above it.
  ears: {
    at: [52, -50], tip: [94, -138], w: 60, face: 12, round: 0.55, bend: 0.06, fill: 'fur',
    zones: [{ from: 0.5, to: 0.72, fill: 'navy' }],
    fluff: { fill: 'ice', inset: 0.3, to: 0.59, teeth: 0 },
  },
  hair: {
    fill: 'navy', proud: 8, flare: 7,
    hem: { tips: [[-74, 4, -34], [-52, -20, -38], [-30, -24, -36], [2, 10, -34], [27, -18, -38], [50, -22, -36], [74, 2, -30]], depth: 20, back: 34 },
  },
  horns: [
    { path: [[8, -72, 4], [2, -100, 8], [-22, -120, 12]], r: [20, 14, 1.5], fill: 'navy' },
    { path: [[22, -70, 0], [34, -92, 2], [28, -112, 6]], r: [16, 10, 1.5], fill: 'navy' },
    { path: [[-26, -66, 10], [-48, -84, 14], [-66, -84, 16]], r: [16, 10, 1.5], fill: 'navy' },
    { path: [[-66, -34, 8], [-88, -36, 8], [-104, -24, 8]], r: [17, 11, 1.5], fill: 'navy' },
    { path: [[66, -34, 8], [88, -38, 8], [104, -29, 8]], r: [17, 11, 1.5], fill: 'navy' },
    { path: [[74, -10, -8], [90, -8, -8], [100, 4, -8]], r: [13, 9, 1.5], fill: 'navy', pair: true },
  ],
  tufts: [
    { path: [[72, 14, -8], [92, 14, -8], [106, 24, -8]], r: [15, 10, 1.5], pair: true },
    { path: [[66, 30, -8], [82, 38, -8], [90, 50, -8]], r: [14, 9, 1.5], pair: true },
  ],
  neck: { fill: 'ice', hem: { n: 9, front: 100, back: 84, depth: 14 }, r: [42, 20, 35] },
  arms: { zones: [{ from: 0.7, fill: 'ice', teeth: 3 }] },
  legs: { zones: [{ from: 0.62, fill: 'ice', teeth: 3 }] },
  tail: {
    zones: [{ from: 0.56, fill: 'ice', teeth: 4 }],
    tufts: [{ t: 0.86, to: [-28, -12, 4], r: 13, fill: 'ice' }, { t: 0.7, to: [33, -28, 0], r: 16, fill: 'ice' }],
  },
});
