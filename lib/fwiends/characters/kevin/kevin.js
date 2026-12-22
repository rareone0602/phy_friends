/*
 * K3V1N, an ice-blue cat. Colors from the color bar of examples/sheet.png, the eyes from image.png and
 * the forehead mark from mark.png. The owner's decisions: the mark reads one way and is never mirrored,
 * and each eye has two colors, the right blue over mint and the left orange over yellow.
 */
PhyFriends.define('kevin', {
  palette: {
    fur: '#a3e6f8', white: '#e9eff5', blush: '#fbb9cf', teal: '#5cbdd4', pink: '#fca8c7', yellow: '#fdec1f',
    blue: '#1450e4', mint: '#7cebaa', orange: '#fb7f0c', sun: '#fbe122',
  },
  eyes: { at: [34, 5], size: [17, 36], split: 0.03, R: { fill: 'blue', low: 'mint' }, L: { fill: 'orange', low: 'sun' } },
  blush: { at: [58, 31], size: [24, 13] },
  marks: [
    // The ice blue comes down to a point between the eyes.
    { half: [[0, 12, 1], [12, -5], [28, -17], [44, -17], [59, -3, 1], [74, -2], [98, 12, 1], [92, 22], [106, 34, 1], [92, 42], [96, 56, 1], [60, 68], [0, 74]], fill: 'white' },
    { shape: 'oval', at: [32, -30], size: [12, 11], fill: 'white', pair: true },
    // The mark, in the proportions of mark.png: two uprights joined by a diagonal, and a bar across both.
    { shape: 'line', at: [0, -35], points: [[-11, -22, 1], [-11, 9, 1], [10, -12, 1], [10, 21, 1]], width: 3.6, fill: 'yellow' },
    { shape: 'line', at: [0, -35], points: [[-20, 0], [20, 0]], width: 3.6, fill: 'yellow' },
    { on: 'neck', turn: 180, half: [[0, 41], [20, 46], [31, 56], [34, 72], [33, 88, 1], [25, 77], [19, 91, 1], [10, 79], [0, 93, 1]], fill: 'teal' },
    { on: 'body', when: 'stand', half: [[0, 50], [18, 60], [21, 98], [11, 117], [0, 126, 1]], fill: 'white' },
    { on: 'body', when: 'sit', half: [[0, 50], [19, 60], [21, 84], [12, 97], [0, 104, 1]], fill: 'white' },
    // Two yellow crescents on the outside of each thigh. Seated, the one by the hip is short, to stay off the inner side.
    { on: 'leg', when: 'stand', shape: 'stripe', t: 0.24, turn: 60, size: [34, 11], tilt: 180, fill: 'yellow' },
    { on: 'leg', when: 'stand', shape: 'stripe', t: 0.5, turn: 60, size: [28, 9], tilt: 180, fill: 'yellow' },
    { on: 'leg', when: 'sit', shape: 'stripe', t: 0.32, turn: 92, size: [28, 10], tilt: 180, fill: 'yellow' },
    { on: 'leg', when: 'sit', shape: 'stripe', t: 0.54, turn: 70, size: [42, 10], tilt: 180, fill: 'yellow' },
    // The pink pads the sheet prints beside him.
    { on: 'foot', when: 'sit', shape: 'oval', at: [55, 123], size: [16, 10.5], fill: 'pink' },
    ...[[45, 112], [55, 108], [65, 112]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7.5], fill: 'pink' })),
  ],
  ears: {
    at: [49, -50], tip: [86, -144], w: 68, face: 16, round: 0.5, fill: 'fur', inner: 'white', inset: 0.18,
    fluff: { fill: 'pink', inset: 0.38, to: 1, teeth: 0 },
    zones: [{ from: 0.72, fill: 'teal' }],
  },
  hair: {
    fill: 'fur', proud: 3, flare: 2,
    hem: { sym: true, tips: [[15, -62, -76], [38, -49, -64], [60, -33, -50], [84, -14, -26], [112, 24]], back: 44 },
  },
  tufts: [
    // Three points of cheek fur a side, fanned out as on the sheet.
    { path: [[74, -2, -4], [92, -1, -6], [109, 3, -6]], r: [14, 9, 1.2], pair: true },
    { path: [[72, 16, -4], [90, 21, -6], [108, 29, -6]], r: [14, 9.5, 1.2], pair: true },
    { path: [[62, 32, -4], [76, 40, -6], [90, 51, -6]], r: [13, 9, 1.2], pair: true },
  ],
  horns: [
    { path: [[8, -70, 4], [-8, -94, 8], [-35, -100, 10]], r: [18, 13, 1.5] },
    { path: [[20, -70, 0], [30, -90, 2], [46, -95, 2]], r: [14, 9, 1.5] },
  ],
  // The ruff is dark at the nape and white in front.
  neck: { fill: 'white', hem: { n: 9, front: 88, back: 80, depth: 12 }, r: [34, 18, 31], spread: 0.1, flare: 0 },
  arms: { zones: [{ from: 0.5, to: 0.68, fill: 'teal' }, { from: 0.68, fill: 'white' }] },
  legs: { zones: [{ from: 0.7, to: 0.84, fill: 'teal' }, { from: 0.84, fill: 'white' }] },
  sit: { shoulder: [27, 67, 12], elbow: [31, 88, 26], hand: [17, 113, 42], hip: [28, 104, 2], knee: [50, 97, 16], ankle: [55, 114, 30], foot: { c: [55, 117, 40], r: [18, 16, 15] } },
  tail: {
    path: [[0, 0, 0], [38, 6, -20], [76, -6, -30], [106, -36, -26], [122, -88, -18]], r: [8, 20, 30, 26, 2],
    zones: [{ from: 0.58, fill: 'white', teeth: 4 }],
    tufts: [{ t: 0.8, to: [-22, -32, 4], r: 12, fill: 'white' }, { t: 0.66, to: [34, -30, 0], r: 15, fill: 'white' }],
  },
});
