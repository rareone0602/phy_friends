/*
 * K3V1N, an ice-blue cat. Colors from the color bar of examples/sheet.png, the eyes from image.png and
 * the forehead mark from mark.png. The owner's decisions: the mark reads one way and is never mirrored,
 * and each eye has two colors, the right blue over mint and the left orange over yellow.
 */
PhyFriends.define('kevin', {
  palette: {
    fur: '#a5e8f8', white: '#f0f1f5', blush: '#fbb9cf', teal: '#7cccdf', pink: '#fca8c7', yellow: '#f8e82a',
    blue: '#1450e4', mint: '#74e3a0', orange: '#f98212', sun: '#f6d91e',
  },
  eyes: { size: [14, 33], split: 0.04, R: { fill: 'blue', low: 'mint' }, L: { fill: 'orange', low: 'sun' } },
  blush: { at: [56, 28] },
  marks: [
    { half: [[0, 18], [14, 20], [22, 2], [40, -4], [62, 2], [84, 20], [90, 40], [60, 66], [0, 80]], fill: 'white' },
    { shape: 'oval', at: [31, -28], size: [11, 11], fill: 'white', pair: true },
    { shape: 'line', at: [0, -30], points: [[-8, -17, 1], [-8, 7, 1], [8, -9, 1], [8, 17, 1]], width: 4, fill: 'yellow' },
    { shape: 'line', at: [0, -30], points: [[-15, 0], [16, 0]], width: 4, fill: 'yellow' },
    { on: 'neck', half: [[0, 40], [20, 50], [22, 80], [12, 104], [0, 120]], fill: 'white' },
    { on: 'body', half: [[0, 50], [16, 60], [18, 98], [9, 119], [0, 127]], fill: 'white' },
    { on: 'leg', shape: 'stripe', t: 0.3, turn: 50, size: [34, 13], tilt: 180, fill: 'yellow' },
    { on: 'leg', shape: 'stripe', t: 0.58, turn: 55, size: [28, 10], tilt: 180, fill: 'yellow' },
  ],
  ears: {
    at: [48, -54], tip: [80, -146], w: 60, face: 16, round: 0.5, fill: 'fur', inner: 'white', inset: 0.16,
    fluff: { fill: 'pink', inset: 0.36, to: 1, teeth: 0 },
    zones: [{ from: 0.74, fill: 'teal' }],
  },
  hair: {
    fill: 'fur', proud: 5, flare: 6,
    hem: { tips: [[-88, 28], [-64, -2, -40], [-40, -26, -62], [-14, -50, -68], [18, -50, -66], [42, -26, -50], [66, 0, -34], [90, 28]], back: 42 },
  },
  tufts: [
    { path: [[74, 10, -8], [92, 10, -8], [105, 19, -8]], r: [14, 11, 1.5], pair: true },
    { path: [[72, 26, -8], [88, 32, -8], [96, 42, -8]], r: [13, 9, 1.5], pair: true },
  ],
  horns: [
    { path: [[8, -72, 4], [-8, -94, 8], [-34, -98, 10]], r: [17, 12, 1.5] },
    { path: [[18, -72, 0], [28, -88, 2], [44, -92, 2]], r: [13, 8, 1.5] },
  ],
  neck: { fill: 'teal', hem: { n: 9, front: 90, back: 76, depth: 10 }, r: [32, 18, 31] },
  arms: { zones: [{ from: 0.5, to: 0.7, fill: 'teal' }, { from: 0.7, fill: 'white' }] },
  legs: { zones: [{ from: 0.7, to: 0.84, fill: 'teal' }, { from: 0.84, fill: 'white' }] },
  tail: {
    zones: [{ from: 0.6, fill: 'white', teeth: 4 }],
    tufts: [{ t: 0.84, to: [-28, -14, 4], r: 13, fill: 'white' }, { t: 0.52, to: [38, 4, 0], r: 13 }],
  },
});
