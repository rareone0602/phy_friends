/*
 * Fruit, a navy-blue wolf with a royal-blue mop between two cyan horns, and small bat wings. The design is that of
 * examples/sitting.png, the color standard; the navy, the dark reds, the light blue of the tail and the blush are those of
 * moon.png, which are lighter, so that they stay legible on paper. The back is that of moon.png and spoon.png, and so are
 * the ear tips, of the mask's color.
 */
PhyFriends.define('fruit', {
  palette: {
    fur: '#283e74', mask: '#8da9b2', iris: '#791718', blush: '#e0a2b0',
    hair: '#3550e2', horn: '#23fbfd', inner: '#42d3d6', red: '#6a0b0c', stripe: '#1890dc',
    paw: '#1c6996', tip: '#3965a2', gold: '#c9c73a', wing: '#0298b7',
  },
  // Broad across the cheeks, where the ruff starts. The bend is as low as the nose of icon.png, so that the navy ends just over it.
  head: { r: [88, 68, 72], cheeks: 0.06, lower: { out: 1.12, w: 0.9, h: 0.34, y: 0.62, k: 0.11, tuck: 0.1, chin: 2.2 } },
  body: { fill: 'fur' }, // One navy from head to foot; its shade would read as black.
  eyes: { at: [33.5, 4], size: [15.5, 34], low: 'gold', split: 0.28 },
  blush: { at: [55, 28], size: [19, 11.5], tilt: -6 },
  mouth: { at: [0, 31.5], ink: 'furShade', fill: 'wing', tongue: 'inner' }, // Teal inside, with a cyan tongue.
  // The owner asked to leave out the small dark-red marks under the eyes.
  marks: [
    // The navy comes down between the eyes to where the nose would be. The pale rises round each eye, higher than in the
    // pictures, since dark red does not show on navy, and falls away to the cheek. Its three points go well past the outline and the
    // gaps between them stop well short of it: an edge that runs along the outline is cut in two as the head tips.
    { half: [[0, 6], [8, 2], [16, -7], [25, -13], [38, -13.5], [52, -9], [66, -4], [79, -1], [99, 6, 1], [84, 12], [96, 19, 1], [79, 25], [90, 33, 1], [70, 38], [54, 44.5], [34, 48.5], [0, 50.5]], fill: 'mask' },
    { points: [[36, -11], [43, -12], [49, -9.5], [52, -4], [48, 0], [37, 1]], fill: 'gold', pair: true }, // It peeps out behind the outer corner of each eye.
    { shape: 'oval', at: [25, -34], size: [16, 13], tilt: -12, fill: 'hair', pair: true },
    // The chest, a lightning bolt of two points down each side, edged in dark red as the owner asked.
    { on: 'body', half: [[0, 36], [23, 40, 1], [19, 60, 1], [32, 74, 1], [19, 87, 1], [31, 97, 1], [9, 133, 1], [9, 138, 1], [0, 138]], fill: 'red' },
    { on: 'body', half: [[0, 36], [18, 40, 1], [13.5, 61, 1], [26, 74, 1], [13, 87, 1], [25, 98, 1], [4.5, 132, 1], [4.5, 138, 1], [0, 138]], fill: 'mask' },
    // The back: a blue diamond between the wings, and a dark red line from it round each flank to the tail.
    { on: 'body', shape: 'line', points: [[2, 88], [42, 93], [10, 124]], width: 4, turn: 180, fill: 'red', pair: true },
    { on: 'body', shape: 'diamond', at: [0, 82], size: [18, 18], turn: 180, fill: 'stripe' },
    // Two diamonds on each hip, the lower one smaller.
    ...[['sit', 95, 88, 14, 18], ['sit', 116, 105, 10, 13], ['stand', 50, 114, 17, 21], ['stand', 72, 124, 11, 14]].map(([when, turn, y, ...size]) => (
      { on: 'body', when, shape: 'diamond', at: [0, y], size, turn, fill: 'stripe', pair: true })),
    { on: 'arm', shape: 'diamond', t: 0.24, turn: 58, size: [14, 17], fill: 'stripe' },
    { on: 'arm', shape: 'diamond', t: 0.24, turn: 58, size: [7, 9], fill: 'red' },
    // Three cyan claws to a paw. Those of the hands lie along the arm, so that on a raised hand they point away from the wrist.
    ...[-7, 0, 7].map((x) => ({ on: 'arm', t: 1, lift: -2, points: [[x - 2.2, 8], [x + 2.2, 8], [x + 2.2, 14], [x, 16.5], [x - 2.2, 14]], fill: 'horn' })),
    ...[[45, 125], [54, 126.5], [63, 125]].map((at) => ({ on: 'foot', when: 'sit', shape: 'pill', at, size: [4, 7], fill: 'horn' })),
    ...[[13, 179], [22, 180], [31, 179]].map((at) => ({ on: 'foot', when: 'stand', shape: 'pill', at, size: [4, 6], fill: 'horn' })),
    // The pads of moon.png, under the feet: they show only from below.
    ...[['sit', 56, 133], ['stand', 22, 186]].flatMap(([when, x, y]) => [[0, 2.4, 13, 2.2, 'inner'], [-10, 0.9, 5, 1.8, 'inner'], [10, 0.9, 5, 1.8, 'inner'], [-3.8, 0.4, 5, 1.2, 'horn'], [3.8, 0.4, 5, 1.2, 'horn']]
      .map(([dx, dy, w, h, fill]) => ({ on: 'foot', when, shape: 'oval', at: [x + dx, y + dy], size: [w, h], fill }))),
  ],
  ears: {
    at: [58, -46], tip: [101, -139], w: 74, face: 15, round: 0.6, fill: 'fur',
    zones: [{ from: 0.62, to: 0.71, fill: 'red' }, { from: 0.71, fill: 'mask' }],
    inner: 'inner', inset: 0.46, // A broad navy margin parts it from the horn.
    fluff: { fill: 'horn', inset: 0.56, to: 0.2 },
  },
  // The mop is a crown of spiky locks between the horns, whose jagged edge stops above the brow dots.
  hair: { fill: 'hair', proud: 2, flare: 0, hem: { tips: [[-46, -60, -72], [-24, -45, -64], [1, -33, -62], [22, -46, -66], [42, -58, -74], [72, -80, -84], [180, -84, -84], [288, -80, -81]] } },
  horns: [
    // Two folds of the nape, here and not among the tufts so that from behind they lie over the ends of the pale cheeks.
    { path: [[50, 8, -44], [72, 9, -38], [81, 11, -34]], r: [14, 12, 9.5], pair: true },
    { path: [[46, 24, -42], [66, 26, -37], [74, 28, -32]], r: [13, 12, 9.5], pair: true },
    { path: [[6, -68, 6], [11, -104, 6], [21, -139, 6]], r: [24, 15, 1.2], fill: 'hair' },
    { path: [[-6, -70, 10], [-10, -100, 11], [-8, -128, 12]], r: [20, 12, 1.2], fill: 'hair' },
    { path: [[-16, -68, 10], [-28, -92, 12], [-36, -114, 14]], r: [18, 11, 1.2], fill: 'hair' },
    { path: [[20, -66, 8], [31, -94, 9], [41, -119, 10]], r: [16, 10, 1.2], fill: 'hair' },
    // The forelocks stand out over the brow, as in moon.png.
    { path: [[-8, -74, 40], [-14, -74, 62], [-27, -62, 86]], r: [14, 10, 1.2], fill: 'hair' },
    { path: [[10, -72, 42], [9, -66, 62], [3, -47, 82]], r: [14, 10, 1.2], fill: 'hair' },
    { path: [[41, -60, 24], [45, -78, 22], [49, -97, 19], [53, -117, 15]], r: [13.2, 11.8, 7.6, 1.2], fill: 'horn', pair: true },
  ],
  tufts: [
    // The navy of the jaw in three straight spikes, and the pale cheeks in three of their own before them.
    { path: [[64, -8, -14], [88, -7, -18], [110, -3, -24]], r: [20, 12, 1], pair: true },
    { path: [[62, 12, -20], [86, 18, -26], [108, 27, -32]], r: [18, 11, 1], pair: true },
    { path: [[48, 28, -18], [68, 39, -24], [84, 52, -30]], r: [17, 10, 1], pair: true },
    { path: [[61, 7, 17], [79, 7, 3], [95, 9, -13]], r: [10.5, 8, 1], fill: 'mask', pair: true },
    { path: [[59, 20, 17], [77, 23, 2], [92, 30, -15]], r: [11, 8, 1], fill: 'mask', pair: true },
    { path: [[53, 31, 17], [66, 36, 5], [77, 43, -8]], r: [11, 8, 1], fill: 'mask', pair: true },
  ],
  fur: { head: { from: 116 }, hair: false, body: false },
  // The forelegs slant in to the paws and leave the chest bare, so that its red edge shows, as in sitting.png.
  sit: {
    shoulder: [39, 70, 6], elbow: [35, 95, 32], hand: [24, 116.5, 42], hip: [32, 113, 0], knee: [51, 97, 14], ankle: [55, 117, 31], foot: { c: [54, 121, 36], r: [18, 12, 15] },
  },
  standing: { shoulder: [34, 67, 2], elbow: [49, 86, 4], hand: [54, 107, 10], knee: [20, 138, 3] },
  arms: { r: [9.5, 11], tuck: 0, zones: [{ from: 0.62, to: 0.84, fill: 'stripe', teeth: 3 }, { from: 0.76, fill: 'paw', teeth: 3 }] },
  // Two stripes round each ankle, as the owner asked, both below the knee (0.5), where the shin is straight.
  legs: { zones: [{ from: 0.53, to: 0.62, fill: 'stripe' }, { from: 0.71, to: 0.8, fill: 'stripe' }, { from: 0.8, fill: 'paw' }] },
  // The tail goes back as well as out, so that it shows behind him in profile, as in moon.png: one smooth brush with a
  // few long flames to its end.
  tail: {
    path: [[0, 0, 0], [36, 5, -30], [74, -2, -50], [101, -38, -54], [105, -84, -46], [94, -128, -36]], r: [9, 18, 29, 33, 25, 1.5],
    zones: [{ from: 0.52, fill: 'tip', teeth: 3 }], plume: false,
    tufts: [{ t: 0.6, to: [36, -22, 0], r: 17, fill: 'tip' }, { t: 0.78, to: [28, -34, 0], r: 15, fill: 'tip' }, { t: 0.72, to: [-30, -26, 0], r: 15, fill: 'tip' }],
  },
  extras: [
    // The wings stand out from behind the shoulders and back: a dark red bone, a membrane cut in scallops, and pale fingers to its points.
    { on: 'body', name: 'wing', at: [16, 72, -34], face: 26, points: [[0, -8, 1], [50, -33], [105, -54, 1], [97, -38], [104, -22, 1], [89, -22], [81, -8, 1], [66, -9], [54, 5, 1], [36, 0], [12, 12, 1]], fill: 'wing', pair: true, thick: 2, deep: 6 },
    ...[[104, -22], [81, -8], [54, 5]].map(([x, y]) => (
      { on: 'body', at: [16, 72, -34], face: 26, points: [[x * 0.3, y * 0.3 - 5, 1], [x - 1, y - 2.4, 1], [x - 1.8, y + 0.4, 1]], fill: 'mask', pair: true, step: 0.5, thick: 0.6, lift: 3 })),
    { on: 'body', name: 'arch', path: [[16, 64, -34], [61, 39, -56], [110, 18, -80]], r: [3.6, 3.2, 1.6], fill: 'red', pair: true, step: 1 },
  ],
});
