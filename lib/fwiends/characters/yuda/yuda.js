/*
 * Yuda, a slate-blue wolf. Colors from examples/icon.png, the color standard; the body, the bandana and
 * the tail from waving.png and card.png, the eyes from teacup.png. The owner keeps this design, not the later one of
 * bandana.png.
 */
PhyFriends.define('yuda', {
  palette: {
    fur: '#6c7ba7', white: '#e9ebf4', iris: '#46569a', blush: '#9fd6f2', glow: '#52a8e4',
    inner: '#88d5dd', edge: '#9dbfe6', cyan: '#8ae6f6', band: '#94a1d9', lilac: '#c1bff0',
  },
  eyes: { at: [33, 5], size: [15, 32], low: 'glow', split: 0.2 },
  blush: { at: [56, 29], size: [25, 13] }, // Soft sky blue: the owner's choice over the peach of the pictures.
  mouth: { fill: 'iris', tongue: 'inner' }, // Cyan inside, as in waving.png.
  marks: [
    // The white rises to a point between the eyes, with a line of light blue along its top, and ends in shingles on the cheek.
    { half: [[0, -43, 1], [15, -13, 1], [32, -23], [52, -14], [61, -3, 1], [74, -11], [104, 3, 1], [98, 12], [124, 22, 1], [100, 32], [108, 47, 1], [80, 56], [48, 67], [0, 74]], fill: 'edge' },
    { half: [[0, -36, 1], [15, -7, 1], [32, -18], [52, -9], [61, 3, 1], [74, -5], [97, 7, 1], [92, 14], [116, 23, 1], [94, 32], [101, 45, 1], [77, 55], [47, 65], [0, 72]], fill: 'white' },
    { shape: 'oval', at: [29, -37], size: [19, 16], tilt: 14, fill: 'white', pair: true },
    { on: 'body', half: [[0, 48], [24, 60], [29, 92], [21, 124], [0, 138]], fill: 'white' },
  ],
  ears: { at: [50, -46], tip: [92, -134], w: 74, face: 16, round: 0.35, fill: 'fur', inner: 'inner', inset: 0.32, fluff: { fill: 'fur', inset: 0.3, to: 0.26 } },
  tufts: [
    // The crest leans to his right, with a smaller spike beside it.
    { path: [[8, -66, 0], [2, -98, 6], [-30, -116, 10]], r: [27, 19, 1.5] },
    { path: [[24, -68, 0], [36, -90, 2], [31, -110, 6]], r: [16, 10, 1.5] },
    { path: [[64, -34, -4], [86, -38, -4], [102, -26, -4]], r: [17, 11, 1.5], pair: true },
    { path: [[85, -6, -6], [97, -4, -8], [111, 9, -10]], r: [12, 10, 1.5], pair: true },
    { path: [[80, 21, 4], [90, 25, 4], [103, 37, 4]], r: [13, 9, 1.5], pair: true, fill: 'white' },
  ],
  neck: { fill: 'cyan', hem: { line: [[0, 104, 1], [38, 87], [80, 77], [120, 72], [180, 70]], sym: true }, r: [41, 20, 35], spread: 0.06, flare: 0 },
  arms: { zones: [{ from: 0.54, fill: 'white', teeth: 3 }] },
  legs: { zones: [{ from: 0.52, fill: 'white', teeth: 3 }] },
  sit: { hand: [16, 113, 41], ankle: [44, 116, 34], foot: { c: [48, 115, 42], r: [20, 18, 15] } },
  tail: {
    path: [[0, 0, 0], [34, 1, -20], [68, -14, -30], [92, -48, -26], [92, -96, -18]], r: [9, 20, 29, 27, 3],
    zones: [{ from: 0.42, fill: 'band', teeth: 4 }, { from: 0.62, fill: 'lilac', teeth: 4 }],
    tufts: [{ t: 0.86, to: [-32, -12, 4], r: 13, fill: 'lilac' }, { t: 0.68, to: [33, -27, 0], r: 16, fill: 'lilac' }, { t: 0.5, to: [38, 0, 0], r: 13, fill: 'band' }],
  },
  extras: [ // The bandana is knotted at the left of his neck, and its two ends stand out there.
    { on: 'body', name: 'endUp', path: [[38, 62, 4], [62, 58, 0], [90, 50, -4]], r: [6, 13, 2], fill: 'cyan', step: 7 },
    { on: 'body', name: 'endDown', path: [[38, 64, 4], [58, 74, 2], [80, 92, 0]], r: [6, 13, 2], fill: 'cyan', step: 7.5 },
    { on: 'body', name: 'knot', at: [41, 64, 6], r: [9, 9, 9], fill: 'cyan', step: 8 },
  ],
});
