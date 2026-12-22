/*
 * K3V1N, an ice-blue cat. Colors from the color bar of examples/sheet.png, the eyes from image.png and
 * the forehead mark from mark.png. The owner's decisions: the mark reads one way and is never mirrored,
 * and each eye has two colors, the right blue over mint and the left orange over yellow.
 */
PhyFriends.define('kevin', {
  palette: {
    fur: '#adeffd', mop: '#adeffd', white: '#e9f1f5', blush: '#fcbdd2', teal: '#80cfe0', pink: '#fcaac8', yellow: '#fdff3b',
    blue: '#054dec', mint: '#94fcb7', orange: '#fd8004', navy: '#1b3580', brown: '#7a430c', ink: '#55749f',
  },
  // A cat's head: broad and low, fullest under the eyes, with a shallow chin and a short round muzzle.
  head: { r: [86, 67, 74], cheeks: 0.07, cheekY: 0.36, jaw: 0.05, flat: 0.42, muzzle: { out: 0.2, w: 0.29, h: 0.22, y: 0.52, blunt: 0.25 } },
  // Tall and square-shouldered, set low on the face, each under a heavy lash of its own dark, with one catchlight on the
  // same side of both, as on the sheet.
  eyes: {
    at: [36, 5], size: [24, 41], shape: 'round', lid: 0.05, split: 0.06, shine: { fill: 'white', at: [0.16, -0.2], size: [0.38, 0.15] },
    R: { fill: 'blue', low: 'mint', brow: { fill: 'navy', lift: -4.6, long: 25.5, tilt: -6, width: 6 } },
    L: { fill: 'orange', low: 'yellow', brow: { fill: 'brown', lift: -4.6, long: 25.5, tilt: -6, width: 6 } },
  },
  blush: { at: [57, 33], size: [21, 12], tilt: -6 },
  // A speck of a nose and a small cat's mouth, from by_yuda.png and the little one in gurumin1.png.
  nose: { at: [0, 17], shape: 'triangle', size: [8, 5.5], fill: 'ink' },
  mouth: { at: [0, 28], ink: 'ink', fill: 'pinkShade', tongue: 'pink', rest: [[-8, -1.6], [-4.4, 2.2], [0, -0.8, 1], [4.4, 2.2], [8, -1.6]] },
  marks: [
    // The white muzzle comes up to a point between the eyes, runs round each eye as its white, and ends in shingles on
    // the cheek; the ice blue comes down on either side of the point and outside the eyes.
    { half: [[0, 2, 1], [9, 10], [17, 15], [20, 11, 1], [20, -4], [25, -16], [36, -21], [47, -16], [52, -3], [53, 14, 1], [62, 16], [80, 20, 1], [75, 27], [84, 36, 1], [75, 41], [77, 50, 1], [62, 58], [0, 78]], fill: 'white' },
    // Behind, the fur comes down to the ruff, and from the side its edge is cut into points where it meets the white cheek.
    { turn: 180, half: [[0, -5], [80, 0], [79, 18], [92, 28, 1], [71, 31], [85, 40, 1], [52, 43], [30, 49], [0, 51]], fill: 'fur' },
    // Where the locks of the mop part, all swept one way: two that leaned together would read as closed eyes.
    ...[[6, -46], [44, -26], [-30, -14], [16, 8]].map(([x, y]) => ({ on: 'hair', turn: 180, points: [[x - 12, y - 13, 1], [x - 8, y + 3], [x + 5, y + 14, 1], [x - 4, y + 2]], fill: 'mopShade' })),
    // Two white dots for brows, ringed as in gurumin1.png so that they hold on so pale a blue.
    { shape: 'oval', at: [30, -34], size: [14, 13], fill: 'white', pair: true },
    { shape: 'ring', at: [30, -34], size: [14, 13], width: 1.8, fill: 'teal', pair: true },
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
    ...[['sit', 0.3, 100, 15], ['stand', 0.22, 40, 20]].map(([when, t, turn, long]) => ({ on: 'arm', when, shape: 'oval', t, turn, size: [14, long], fill: 'teal' })),
    // The pink pads the sheet prints beside him, four paws of them.
    { on: 'foot', when: 'sit', shape: 'oval', at: [47, 123], size: [16, 10], fill: 'pink' },
    ...[[37, 113], [47, 109], [57, 113]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7], fill: 'pink' })),
    { on: 'hand', when: 'sit', shape: 'oval', at: [16, 121], size: [10, 7], fill: 'pink' },
    ...[[9, 114.5], [16, 112], [23, 114.5]].map((at) => ({ on: 'hand', when: 'sit', shape: 'oval', at, size: [4.5, 5], fill: 'pink' })),
    // Standing, his palms are turned down, and their pads show under the edge of the paw.
    ...[[14, 181.5], [22, 183], [30, 181.5]].map((at) => ({ on: 'foot', when: 'stand', shape: 'pill', at, size: [2.2, 8], fill: 'whiteShade' })), // Between his toes.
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
    { path: [[74, 0, -4], [88, 2, -6], [101, 9, -6]], r: [13, 9, 1.2], pair: true },
    { path: [[72, 16, -4], [86, 21, -6], [98, 31, -6]], r: [13, 9, 1.2], pair: true },
    { path: [[62, 32, -4], [74, 40, -6], [85, 50, -6]], r: [12, 8, 1.2], pair: true },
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
    // The long lock of the mop that sweeps out over his right temple, and only there.
    { path: [[-64, -46, 0], [-86, -31, -14], [-112, -7, -38]], r: [22, 17, 1.2] },
  ],
  fur: { head: { len: 0.7, r: 0.9, from: 74 }, body: { len: 0.8 } }, // A cat's short coat, so that the cheeks and the mop are the points seen.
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
