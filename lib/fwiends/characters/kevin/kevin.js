/*
 * K3V1N, an ice-blue cat. Colors from the color bar of examples/sheet.png, the eyes from image.png and
 * the forehead mark from mark.png. The ice blue and its teal are a step deeper than the bar's, to hold on paper.
 * The owner's decisions: the mark reads one way and is never mirrored, and each eye has two colors, the right
 * blue over mint and the left orange over yellow.
 */
PhyFriends.define('kevin', {
  palette: {
    fur: '#9ee8fa', mop: '#9ee8fa', white: '#e9f1f5', blush: '#fcbdd2', teal: '#4db5ca', pink: '#fcaac8', yellow: '#fdff3b',
    blue: '#054dec', mint: '#94fcb7', orange: '#fd8004', ink: '#55749f',
  },
  eyes: { at: [34, 4], size: [15.5, 35], split: 0.02, R: { fill: 'blue', low: 'mint' }, L: { fill: 'orange', low: 'yellow' } },
  blush: { at: [56, 30], size: [23, 12.5], tilt: -6 },
  mouth: { at: [0, 27], ink: 'ink', fill: 'pinkShade', tongue: 'pink' },
  marks: [
    // The white muzzle comes up to a low peak between the eyes, with a point of the ice blue down either side of it, as in
    // by_yuda.png. It arches over each eye as its white and slopes from there to the cheek, which ends in shingles.
    { half: [[0, 3, 1], [7, 7], [15.5, 13, 1], [20.5, 4], [22, -8], [27, -17], [35, -20], [44, -16], [53, -8], [64, -1], [81, 1, 1], [72, 9], [85, 16, 1], [75, 23], [83, 31, 1], [74, 38], [66, 45, 1], [50, 48.5], [34, 51.5], [0, 53]], fill: 'white' },
    // Behind, the mop hangs in locks over the fur of the nape, which is in its shade.
    { turn: 180, half: [[0, -10], [60, -10], [64, 6], [78, 14, 1], [68, 20], [74, 32, 1], [61, 37], [48, 43], [34, 48], [0, 51]], fill: 'furShade' },
    // Two white dots for brows, as in every picture.
    { shape: 'oval', at: [30, -36], size: [13, 12], fill: 'white', pair: true },
    // The mark, in the proportions of mark.png: two uprights joined by a diagonal, and a bar across both.
    { shape: 'line', at: [0, -37], points: [[-9.4, -18.8, 1], [-9.4, 7.7, 1], [9, -10.3, 1], [9, 18.6, 1]], width: 3.2, fill: 'yellow' },
    { shape: 'line', at: [0, -37], points: [[-16.8, 0], [17.8, 0]], width: 3.2, fill: 'yellow' },
    // The white bib on the ruff, and the white belly under it.
    { on: 'neck', half: [[0, 38], [23, 42], [26, 56], [29, 68, 1], [21, 72, 1], [18, 84, 1], [9, 81, 1], [0, 94, 1]], fill: 'white' },
    { on: 'body', half: [[0, 50], [18, 58], [20, 74], [25, 94], [22, 110], [12, 123], [0, 132, 1]], fill: 'white' },
    // Two yellow crescents round the outside of each thigh, thick at the side, their points turned down before and behind.
    { on: 'body', when: 'sit', turn: 90, at: [0, 81], points: [[-55, 20, 1], [-30, 0], [0, -7], [30, 0], [55, 20, 1], [28, 11], [0, 5], [-28, 11]], fill: 'yellow', pair: true },
    { on: 'body', when: 'sit', turn: 90, at: [0, 100.5], points: [[-44, 14, 1], [-26, 0], [0, -5], [26, 0], [44, 14, 1], [24, 9], [0, 5], [-24, 9]], fill: 'yellow', pair: true },
    { on: 'body', when: 'stand', turn: 90, at: [0, 101], points: [[-42, 13, 1], [-26, -2], [0, -8], [26, -2], [42, 13, 1], [24, 9], [0, 4], [-24, 9]], fill: 'yellow', pair: true },
    { on: 'leg', when: 'stand', t: 0.4, turn: 90, points: [[-24, 9, 1], [-12, -2], [0, -5], [12, -2], [24, 9, 1], [12, 5], [0, 3.5], [-12, 5]], fill: 'yellow' },
    // A teal spot on the outside of each shoulder. Seated, the ruff covers the place.
    { on: 'arm', when: 'stand', shape: 'oval', t: 0.24, turn: 60, size: [15, 19], fill: 'teal' },
    // The pink pads the sheet prints beside him: whole on the soles, and the toes' under the edge of a forepaw.
    { on: 'foot', when: 'sit', shape: 'oval', at: [49, 123], size: [16, 10], fill: 'pink' },
    ...[[39, 113], [49, 109], [59, 113]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7], fill: 'pink' })),
    ...[[9.5, 124, 25], [16, 126, 0], [22.5, 124, -25]].map(([x, y, tilt]) => ({ on: 'hand', when: 'sit', shape: 'oval', at: [x, y], size: [5.4, 3.6], tilt, fill: 'pink' })),
    ...[[39, 114.5, 25], [46, 117, 0], [53, 114.5, -25]].map(([x, y, tilt]) => ({ on: 'hand', when: 'stand', shape: 'oval', at: [x, y], size: [6, 3.6], tilt, fill: 'pink' })),
    ...[[14, 181.5], [22, 183], [30, 181.5]].map((at) => ({ on: 'foot', when: 'stand', shape: 'pill', at, size: [2.2, 8], fill: 'whiteShade' })), // Between his toes.
  ],
  ears: {
    at: [48, -52], tip: [84, -148], w: 86, face: 14, round: 0.7, crisp: 0.45, fill: 'fur', inner: 'white', inset: 0.17,
    fluff: { fill: 'pink', inset: 0.36, to: 1, teeth: 0 },
    zones: [{ from: 0.7, fill: 'teal' }],
    tufts: [ // Locks of the mop over the pink, and over either end of its white rim.
      { t: 0.2, x: -0.4, to: [27, -16], r: 12 }, { t: 0.09, x: 0.36, to: [18, -20], r: 11 },
      { t: 0.14, x: -0.8, to: [6, -15], r: 8 }, { t: 0.03, x: 0.8, to: [9, -20], r: 8 },
    ],
  },
  tufts: [
    // The cheek fur, fanned out as on the sheet: two bold locks a side and a small one under them.
    { path: [[62, -10, -12], [85, -7, -16], [105, 4, -20]], r: [20, 13, 1], pair: true },
    { path: [[62, 12, -14], [85, 18, -20], [104, 30, -26]], r: [18, 12, 1], pair: true },
    { path: [[50, 28, -16], [68, 38, -24], [83, 50, -32]], r: [15, 10, 1], pair: true },
    // Behind, the ends of the mop flick out over the nape.
    { path: [[60, -2, -36], [75, 8, -48], [87, 22, -58]], r: [18, 12, 1], pair: true },
    { path: [[28, 0, -52], [36, 12, -68], [42, 26, -80]], r: [18, 12, 1], pair: true },
  ],
  // A cap that covers the roots of the ears. It has a color name of its own, so that no edge is drawn where it ends
  // on the fur: in every picture the two are one coat.
  hair: {
    fill: 'mop', proud: 2, flare: 1,
    hem: { sym: true, tips: [[0, -80, -82], [28, -66, -67], [52, -36, -40], [78, -22, -26], [104, -10, -14], [128, 18, 4], [152, 27, 12]], back: 30, depth: 14 },
  },
  horns: [
    // The crown, brushed over to his right in two locks, as in gurumin1.png.
    { path: [[24, -72, -4], [15, -98, -2], [-9, -124, 0]], r: [21, 15, 1] },
    { path: [[0, -74, 2], [-18, -94, 4], [-45, -108, 4]], r: [19, 13, 1] },
    // The long lock of the mop that sweeps out over his right temple, and only there.
    { path: [[-62, -48, 0], [-84, -40, -12], [-108, -24, -30]], r: [20, 14, 1.2], fill: 'mop' },
  ],
  fur: { head: false, hair: false, body: false },
  neck: { fill: 'teal', hem: { n: 9, front: 74, back: 74, depth: 8 }, r: [35, 16, 31], spread: 0.1, flare: 0 },
  sit: { hip: [32, 114, 2], knee: [44, 116, 20], ankle: [48, 118, 32], foot: { c: [49, 118, 38], r: [18, 14, 15] } },
  arms: { zones: [{ from: 0.58, to: 0.7, fill: 'teal' }, { from: 0.7, fill: 'white' }] },
  legs: { zones: [{ from: 0.63, to: 0.88, fill: 'teal' }, { from: 0.88, fill: 'white' }] },
  tail: {
    path: [[0, 0, 0], [38, 4, -20], [78, -8, -30], [108, -36, -26], [120, -78, -18], [108, -114, -10]], r: [8, 21, 32, 31, 17, 1],
    zones: [{ from: 0.54, fill: 'white', teeth: 4, grow: 2 }],
    plume: { from: 0.7, to: 0.9, rings: 3 },
    tufts: [{ t: 0.68, to: [32, -32, 0], r: 17, fill: 'white' }, { t: 0.8, to: [-20, -34, 0], r: 13, fill: 'white' }],
  },
});
