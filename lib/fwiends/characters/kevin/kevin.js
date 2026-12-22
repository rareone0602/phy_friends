/*
 * K3V1N, an ice-blue cat. Colors from the color bar of examples/sheet.png, the eyes from image.png and
 * the forehead mark from mark.png. The owner's decisions: the mark reads one way and is never mirrored,
 * and each eye has two colors, the right blue over mint and the left orange over yellow.
 */
PhyFriends.define('kevin', {
  palette: {
    fur: '#a3e6f8', white: '#e9eff5', blush: '#fbb9cf', teal: '#5cbdd4', pink: '#fca8c7', yellow: '#f7e52c',
    blue: '#1450e4', mint: '#74e3a0', orange: '#f98212', sun: '#f6d91e',
  },
  eyes: { at: [33, 4], size: [15, 33], split: 0.04, R: { fill: 'blue', low: 'mint' }, L: { fill: 'orange', low: 'sun' } },
  blush: { at: [56, 30] },
  marks: [
    // The ice blue comes down to a point between the eyes.
    { half: [[0, 12, 1], [12, -5], [28, -17], [44, -17], [59, -3, 1], [74, -2], [100, 14, 1], [94, 24], [114, 36, 1], [94, 44], [98, 58, 1], [60, 68], [0, 74]], fill: 'white' },
    { shape: 'oval', at: [30, -31], size: [11, 10], fill: 'white', pair: true },
    { shape: 'line', at: [0, -34], points: [[-9, -19, 1], [-9, 8, 1], [9, -10, 1], [9, 19, 1]], width: 4, fill: 'yellow' },
    { shape: 'line', at: [0, -34], points: [[-17, 0], [18, 0]], width: 4, fill: 'yellow' },
    { on: 'neck', half: [[0, 40], [20, 50], [24, 78], [17, 93], [0, 96]], fill: 'white' },
    { on: 'body', half: [[0, 50], [18, 60], [21, 98], [11, 119], [0, 127]], fill: 'white' },
    // Two yellow crescents on the outside of each thigh; seated, they show on his flanks.
    { on: 'leg', when: 'stand', shape: 'stripe', t: 0.24, turn: 60, size: [34, 11], tilt: 180, fill: 'yellow' },
    { on: 'leg', when: 'stand', shape: 'stripe', t: 0.5, turn: 60, size: [28, 9], tilt: 180, fill: 'yellow' },
    { on: 'body', when: 'sit', shape: 'stripe', at: [0, 84], turn: 82, size: [40, 11], tilt: 170, fill: 'yellow', pair: true },
    { on: 'body', when: 'sit', shape: 'stripe', at: [-14, 101], turn: 82, size: [30, 10], tilt: 170, fill: 'yellow', pair: true },
    // The pink pads the sheet prints beside him.
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 122], size: [17, 12], fill: 'pink' },
    ...[[41, 109], [51, 105], [61, 109]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7.5], fill: 'pink' })),
  ],
  ears: {
    at: [49, -50], tip: [86, -144], w: 68, face: 16, round: 0.5, fill: 'fur', inner: 'white', inset: 0.18,
    fluff: { fill: 'pink', inset: 0.38, to: 1, teeth: 0 },
    zones: [{ from: 0.72, fill: 'teal' }],
  },
  hair: {
    fill: 'fur', proud: 5, flare: 5,
    hem: { sym: true, tips: [[0, -57, -68], [32, -44, -54], [64, 2, -20], [92, 28]], depth: 16, back: 42 },
  },
  tufts: [
    { path: [[82, 8, -6], [94, 9, -8], [109, 20, -8]], r: [13, 10, 1.5], pair: true },
    { path: [[76, 28, -6], [88, 33, -8], [98, 45, -8]], r: [12, 9, 1.5], pair: true },
  ],
  horns: [
    { path: [[8, -70, 4], [-8, -94, 8], [-35, -100, 10]], r: [18, 13, 1.5] },
    { path: [[20, -70, 0], [30, -90, 2], [46, -95, 2]], r: [14, 9, 1.5] },
  ],
  // The ruff is dark at the nape and white in front.
  neck: { fill: 'teal', hem: { n: 9, front: 89, back: 80, depth: 10 }, r: [33, 18, 31], spread: 0.1, flare: 0 },
  arms: { zones: [{ from: 0.5, to: 0.68, fill: 'teal' }, { from: 0.68, fill: 'white' }] },
  legs: { zones: [{ from: 0.68, to: 0.84, fill: 'teal' }, { from: 0.84, fill: 'white' }] },
  sit: { hand: [14, 114, 41], ankle: [46, 116, 32], foot: { c: [51, 115, 40], r: [20, 18, 15] } },
  tail: {
    zones: [{ from: 0.56, fill: 'white', teeth: 4 }],
    tufts: [{ t: 0.84, to: [-30, -14, 4], r: 13, fill: 'white' }, { t: 0.68, to: [33, -26, 0], r: 15, fill: 'white' }],
  },
});
