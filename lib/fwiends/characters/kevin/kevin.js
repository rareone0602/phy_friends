/*
 * K3V1N, an ice-blue cat. Colors from the color bar of examples/sheet.png, the eyes from image.png and
 * the forehead mark from mark.png. The owner's decisions: the mark reads one way and is never mirrored,
 * and each eye has two colors, the right blue over mint and the left orange over yellow.
 */
PhyFriends.define('kevin', {
  palette: {
    fur: '#a0e7fa', mop: '#a0e7fa', white: '#e9f1f5', blush: '#fcbdd2', teal: '#5cbdd4', pink: '#fcaac8', yellow: '#fcf032',
    blue: '#0b4eea', mint: '#86f3b0', orange: '#fd8208',
  },
  eyes: { at: [34, 4], size: [15.5, 35], split: 0.02, R: { fill: 'blue', low: 'mint' }, L: { fill: 'orange', low: 'yellow' } },
  blush: { at: [57, 30], size: [24, 13], tilt: -6 },
  marks: [
    // The ice blue comes down to a point between the eyes, and the white ends in shingles on the cheek.
    { half: [[0, 12, 1], [12, -4], [27, -16], [43, -16], [58, -3, 1], [68, 0], [81, 9, 1], [76, 17], [86, 27, 1], [77, 34], [82, 44, 1], [66, 58], [0, 78]], fill: 'white' },
    // Behind, the fur comes down to the ruff.
    { turn: 180, half: [[0, -5], [81, 0], [80, 26], [62, 42], [30, 49], [0, 51]], fill: 'fur' },
    { shape: 'oval', at: [32, -34], size: [11.5, 10.5], fill: 'white', pair: true },
    // The mark, in the proportions of mark.png: two uprights joined by a diagonal, and a bar across both.
    { shape: 'line', at: [0, -36], points: [[-10.5, -21, 1], [-10.5, 8.6, 1], [9.5, -11.4, 1], [9.5, 20, 1]], width: 3.4, fill: 'yellow' },
    { shape: 'line', at: [0, -36], points: [[-19, 0], [19, 0]], width: 3.4, fill: 'yellow' },
    // The ruff is white in front, and so are the chest and the belly.
    { on: 'neck', half: [[0, 38], [16, 42], [20, 57], [26, 74, 1], [18, 75, 1], [14, 87, 1], [7, 81, 1], [0, 95, 1]], fill: 'white' },
    { on: 'body', half: [[0, 50], [19, 60], [22, 88], [13, 106], [0, 116, 1]], fill: 'white' },
    // Two yellow crescents on the outside of each thigh.
    { on: 'body', when: 'sit', points: [[62, 66, 1], [52, 76], [32, 88, 1], [54, 90], [66, 81, 1]], fill: 'yellow', pair: true },
    { on: 'body', when: 'sit', points: [[68, 87, 1], [57, 95], [40, 102, 1], [58, 106], [70, 100, 1]], fill: 'yellow', pair: true },
    { on: 'body', when: 'stand', points: [[61, 104, 1], [51, 113], [30, 119, 1], [52, 121], [62, 113, 1]], fill: 'yellow', pair: true },
    { on: 'leg', when: 'stand', shape: 'stripe', t: 0.44, turn: 58, size: [30, 9], tilt: 180, fill: 'yellow' },
    // The pink pads the sheet prints beside him.
    { on: 'foot', when: 'sit', shape: 'oval', at: [47, 123], size: [16, 10], fill: 'pink' },
    ...[[37, 113], [47, 109], [57, 113]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7], fill: 'pink' })),
  ],
  ears: {
    at: [46, -52], tip: [81, -147], w: 72, face: 14, round: 0.62, fill: 'fur', inner: 'white', inset: 0.17,
    fluff: { fill: 'pink', inset: 0.36, to: 1, teeth: 0 },
    zones: [{ from: 0.72, fill: 'teal' }],
  },
  tufts: [
    // Three points of cheek fur a side, fanned out as on the sheet.
    { path: [[74, -2, -4], [92, -1, -6], [109, 3, -6]], r: [14, 9, 1.2], pair: true },
    { path: [[72, 16, -4], [90, 21, -6], [108, 29, -6]], r: [14, 9.5, 1.2], pair: true },
    { path: [[62, 32, -4], [76, 40, -6], [90, 51, -6]], r: [13, 9, 1.2], pair: true },
  ],
  // A cap that covers the roots of the ears. It has a color name of its own, so that no edge is drawn where it ends
  // on the fur: in every picture the two are one coat.
  hair: {
    fill: 'mop', proud: 2, flare: 1,
    hem: { sym: true, tips: [[0, -72, -74], [30, -60, -62], [58, -40, -44], [90, -28, -34], [122, -26]], back: -26, depth: 8 },
  },
  // The crown, brushed over to his right.
  horns: [
    { path: [[21, -66, 0], [22, -88, 0], [9, -109, 0]], r: [15, 9.5, 1] },
    { path: [[5, -68, 6], [-5, -92, 8], [-27, -111, 8]], r: [18, 11, 1] },
  ],
  neck: { fill: 'teal', hem: { n: 9, front: 73, back: 77, depth: 9 }, r: [35, 16, 31], spread: 0.1, flare: 0 },
  arms: { zones: [{ from: 0.58, to: 0.72, fill: 'teal' }, { from: 0.72, fill: 'white' }] },
  legs: { zones: [{ from: 0.62, to: 0.88, fill: 'teal' }, { from: 0.88, fill: 'white' }] },
  tail: {
    path: [[0, 0, 0], [38, 6, -20], [76, -6, -30], [110, -32, -26], [121, -86, -18]], r: [8, 21, 31, 25, 2],
    zones: [{ from: 0.52, fill: 'white', teeth: 4 }],
    tufts: [{ t: 0.7, to: [30, -34, 0], r: 15, fill: 'white' }],
  },
});
