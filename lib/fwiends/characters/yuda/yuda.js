/*
 * Yuda, a slate-blue wolf. Colors from examples/icon.png, the color standard; the body, the bandana and
 * the tail from waving.png. The owner keeps this design, not the later one of bandana.png.
 */
PhyFriends.define('yuda', {
  palette: {
    fur: '#6c7ba7', white: '#efeef3', iris: '#454870', blush: '#a8d8f2',
    glow: '#5cc4ea', inner: '#88d5dd', edge: '#9dbad6', cyan: '#86dcf0', lilac: '#c6c4ee',
  },
  eyes: { at: [33, 4], size: [15, 33], low: 'glow', split: 0.24 },
  blush: { at: [56, 28], size: [26, 14] }, // Soft sky blue: the owner's choice over the peach of the pictures.
  marks: [
    { half: [[0, -20, 1], [16, -5], [28, -14], [50, -13], [74, -4], [102, 10, 1], [90, 14], [60, 10], [0, 6]], fill: 'edge' },
    { half: [[0, -12, 1], [16, 2], [28, -8], [50, -7], [73, 3], [95, 15, 1], [84, 34], [57, 60], [0, 70]], fill: 'white' },
    { shape: 'oval', at: [28, -32], size: [17, 21], tilt: 14, fill: 'white', pair: true },
    { on: 'body', half: [[0, 48], [24, 60], [27, 92], [19, 124], [0, 138]], fill: 'white' },
  ],
  ears: { at: [52, -50], tip: [88, -138], w: 60, face: 14, round: 0.35, fill: 'fur', inner: 'inner', inset: 0.34 },
  tufts: [
    { path: [[10, -68, 0], [2, -98, 6], [-26, -112, 10]], r: [24, 17, 1.5] },
    { path: [[22, -70, 0], [36, -90, 2], [32, -108, 6]], r: [16, 10, 1.5] },
    { path: [[64, -34, -4], [86, -38, -4], [102, -26, -4]], r: [17, 11, 1.5], pair: true },
    { path: [[72, -4, -10], [94, -6, -10], [110, 6, -10]], r: [16, 11, 1.5], pair: true },
    { path: [[66, 20, 14], [86, 22, 10], [100, 34, 8]], r: [14, 9, 1.5], pair: true, fill: 'white' },
  ],
  neck: { fill: 'cyan', hem: { line: [[0, 111, 1], [38, 90], [80, 78], [120, 72], [180, 70]], sym: true }, r: [41, 20, 35] },
  arms: { zones: [{ from: 0.56, fill: 'white', teeth: 3 }] },
  legs: { zones: [{ from: 0.52, fill: 'white', teeth: 3 }] },
  tail: {
    zones: [{ from: 0.5, fill: 'lilac', teeth: 4 }],
    tufts: [{ t: 0.84, to: [-30, -12, 4], r: 13, fill: 'lilac' }, { t: 0.66, to: [33, -27, 0], r: 16, fill: 'lilac' }],
  },
  extras: [ // The knot of the bandana, with its two ends.
    { on: 'body', name: 'end', path: [[5, 66, -40], [20, 82, -48], [33, 104, -48]], r: [7, 13, 2], fill: 'cyan', pair: true },
    { on: 'body', name: 'knot', at: [0, 66, -43], r: [10, 9, 6], fill: 'cyan', step: 1 },
  ],
});
