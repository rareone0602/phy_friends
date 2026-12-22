/*
 * K3V1N, an ice-blue cat. Colors from the color bar of examples/sheet.png, the eyes from image.png and
 * the forehead mark from mark.png. The owner's decisions: the mark reads one way and is never mirrored,
 * and each eye has two colors, the right blue over mint and the left orange over yellow.
 */
PhyFriends.define('kevin', {
  palette: {
    fur: '#adeffd', mop: '#adeffd', white: '#e9f1f5', blush: '#fcbdd2', teal: '#80cfe0', pink: '#fcaac8', yellow: '#fdff3b',
    blue: '#054dec', mint: '#94fcb7', orange: '#fd8004',
  },
  eyes: { at: [34, 4], size: [15.5, 35], split: 0.02, R: { fill: 'blue', low: 'mint' }, L: { fill: 'orange', low: 'yellow' } },
  blush: { at: [57, 31], size: [24, 13], tilt: -6 },
  marks: [
    // The white muzzle comes up to a point between the eyes, runs round each eye as its white, and ends in shingles on
    // the cheek; the ice blue comes down on either side of the point and outside the eyes.
    { half: [[0, 3, 1], [8, 11], [16, 15], [21, 13, 1], [21, 0], [25, -12], [34, -18], [43, -12], [48, 0], [49, 12, 1], [60, 13], [80, 17, 1], [74, 25], [84, 33, 1], [75, 38], [79, 47, 1], [64, 58], [0, 78]], fill: 'white' },
    // Behind, the fur comes down to the ruff.
    { turn: 180, half: [[0, -5], [81, 0], [80, 26], [62, 42], [30, 49], [0, 51]], fill: 'fur' },
    { shape: 'oval', at: [28, -33], size: [12, 11], fill: 'white', pair: true },
    // The mark, in the proportions of mark.png: two uprights joined by a diagonal, and a bar across both.
    { shape: 'line', at: [0, -36], points: [[-8.2, -16.4, 1], [-8.2, 6.7, 1], [7.8, -9, 1], [7.8, 16.2, 1]], width: 3.2, fill: 'yellow' },
    { shape: 'line', at: [0, -36], points: [[-14.5, 0], [15.6, 0]], width: 3.2, fill: 'yellow' },
    // The ruff is teal behind, ice blue at the sides and white in front, and so are the chest and the belly.
    { on: 'neck', turn: 180, half: [[0, 30], [40, 34], [30, 48, 1], [40, 55], [30, 63, 1], [40, 72], [31, 85, 1], [25, 76], [18, 87, 1], [12, 77], [6, 88, 1], [0, 79, 1]], fill: 'teal' },
    { on: 'neck', half: [[0, 38], [15, 42], [19, 57], [24, 72, 1], [17, 74, 1], [14, 87, 1], [7, 81, 1], [0, 95, 1]], fill: 'white' },
    { on: 'body', half: [[0, 50], [16, 58], [17, 74], [24, 94], [21, 110], [11, 123], [0, 132, 1]], fill: 'white' },
    // Two yellow crescents round the outside of each thigh, their points turned down and in, before and behind.
    { on: 'body', when: 'sit', points: [[62, 77], [48, 80], [31, 93, 1], [48, 93], [62, 89], [76, 93], [92, 93, 1], [76, 80]], fill: 'yellow', pair: true },
    { on: 'body', when: 'sit', points: [[62, 98], [52, 100], [38, 110, 1], [52, 111], [62, 108], [74, 111], [86, 110, 1], [74, 100]], fill: 'yellow', pair: true },
    ...[0, 180].map((turn) => ({ on: 'body', when: 'stand', turn, points: [[66, 102], [48, 108], [26, 127, 1], [47, 122], [66, 110]], fill: 'yellow', pair: true })),
    { on: 'leg', when: 'stand', t: 0.48, turn: 80, points: [[0, -7], [-13, -2], [-25, 6, 1], [-12, 5], [0, 3], [12, 5], [25, 6, 1], [13, -2]], fill: 'yellow' },
    // A teal spot on the outside of each shoulder.
    ...[['sit', 0.32, 70, 15], ['stand', 0.22, 40, 20]].map(([when, t, turn, long]) => ({ on: 'arm', when, shape: 'oval', t, turn, size: [14, long], fill: 'teal' })),
    // The pink pads the sheet prints beside him, four paws of them.
    { on: 'foot', when: 'sit', shape: 'oval', at: [47, 123], size: [16, 10], fill: 'pink' },
    ...[[37, 113], [47, 109], [57, 113]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7], fill: 'pink' })),
    { on: 'hand', when: 'sit', shape: 'oval', at: [16, 121], size: [10, 7], fill: 'pink' },
    ...[[9, 114.5], [16, 112], [23, 114.5]].map((at) => ({ on: 'hand', when: 'sit', shape: 'oval', at, size: [4.5, 5], fill: 'pink' })),
    // Standing, his palms are turned down, and their pads show under the edge of the paw.
    ...[[39, 114.5, 25], [46, 117, 0], [53, 114.5, -25]].map(([x, y, tilt]) => ({ on: 'hand', when: 'stand', shape: 'oval', at: [x, y], size: [6, 3.6], tilt, fill: 'pink' })),
  ],
  ears: {
    at: [46, -52], tip: [81, -147], w: 72, face: 14, round: 0.62, fill: 'fur', inner: 'white', inset: 0.17,
    fluff: { fill: 'pink', inset: 0.36, to: 1, teeth: 0 },
    zones: [{ from: 0.72, fill: 'teal' }],
    tufts: [{ t: 0.2, x: -0.4, to: [27, -16], r: 10 }, { t: 0.08, x: 0.42, to: [19, -19], r: 10.5 }], // Locks of the mop over the pink.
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
  horns: [
    // The crown, brushed over to his right.
    { path: [[21, -66, 0], [22, -88, 0], [9, -109, 0]], r: [15, 9.5, 1] },
    { path: [[5, -68, 6], [-5, -92, 8], [-27, -111, 8]], r: [18, 11, 1] },
  ],
  body: { fill: 'fur' },
  neck: { fill: 'fur', hem: { n: 9, front: 73, back: 77, depth: 9 }, r: [35, 16, 31], spread: 0.1, flare: 0 },
  arms: { zones: [{ from: 0.58, to: 0.7, fill: 'teal' }, { from: 0.7, fill: 'white' }] },
  legs: { zones: [{ from: 0.63, to: 0.88, fill: 'teal' }, { from: 0.88, fill: 'white' }] },
  tail: {
    path: [[0, 0, 0], [38, 6, -20], [76, -6, -30], [110, -32, -26], [121, -86, -18]], r: [8, 21, 31, 25, 2],
    zones: [{ from: 0.58, fill: 'white', teeth: 4 }],
    tufts: [{ t: 0.7, to: [30, -34, 0], r: 15, fill: 'white' }],
  },
});
