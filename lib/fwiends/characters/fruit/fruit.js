/*
 * Fruit, a navy-blue wolf with cyan horns and small wings. The design is that of examples/sitting.png, the
 * color standard; the navy, the dark reds, the light blue of the tail and the blush are those of moon.png, which are
 * lighter, so that they stay legible on paper. The back is that of moon.png and spoon.png, and so are the ear tips, of
 * the mask's color. The eyes, the nose and the resting mouth are those of icon.png, the short snout that of moon.png.
 */
PhyFriends.define('fruit', {
  palette: {
    fur: '#283e74', mask: '#8da9b2', iris: '#791718', blush: '#c2a3a8',
    hair: '#3550e2', horn: '#23fbfd', inner: '#42d3d6', red: '#6a0b0c', stripe: '#1890dc',
    paw: '#1c6996', tip: '#3965a2', gold: '#c9c73a', wing: '#0298b7', star: '#f3edf2',
  },
  body: { fill: 'fur' }, // One navy from head to foot; its shade would read as black.
  head: { r: [86, 67, 74], cheeks: 0.07, cheekY: 0.24, jaw: 0.2, taper: 0.06, flat: 0.4, muzzle: { out: 0.32, w: 0.3, h: 0.27, y: 0.45, blunt: 0.4 } },
  // A heavy lid under a dark lash, and red over gold. The white star of his eyes is one round spot.
  eyes: {
    at: [36, 0], size: [31, 39], shape: 'round', tilt: 5, lid: 0.2, low: 'gold', split: 0.24, stroke: 'furShade',
    shine: { fill: 'star', at: [-0.04, -0.04], size: [0.36, 0.28] },
    brow: { fill: 'furShade', lift: -9, long: 36, width: 5.5 },
  },
  blush: { at: [50, 28], size: [18, 8] },
  nose: { at: [0, 17.5], shape: 'triangle', size: [12, 8], fill: 'furShade' },
  mouth: { at: [0, 31.5], ink: 'furShade', fill: 'wing', tongue: 'inner', rest: [[-12, -2.5], [-6.5, 1], [0, -1.5, 1], [6.5, 1], [12, -2.5]] }, // Teal inside, with a cyan tongue.
  // The owner asked to leave out the small dark-red marks under the eyes.
  marks: [
    // The navy comes down over the brow and the top of each eye to the nose; the pale mask ends in three points of fur.
    { half: [[0, 15.5], [8, 12.5], [17, 3], [27, -4], [44, -5], [60, 1], [86, -5, 1], [85, 8], [98, 18, 1], [80, 28], [88, 40, 1], [58, 42], [0, 52.4]], fill: 'mask' },
    { points: [[40, -14], [52, -19], [66, -15, 1], [62, -6], [51, 3, 1], [44, -6]], fill: 'gold', pair: true }, // Over the outer corner of each eye.
    { shape: 'oval', at: [25, -34], size: [17, 14], tilt: -12, fill: 'hair', pair: true },
    // The chest, a lightning bolt of two points down each side, edged in dark red as the owner asked.
    { on: 'body', half: [[0, 36], [23, 40, 1], [19, 60, 1], [32, 74, 1], [19, 87, 1], [31, 97, 1], [9, 133, 1], [9, 138, 1], [0, 138]], fill: 'red' },
    { on: 'body', half: [[0, 36], [18, 40, 1], [13.5, 61, 1], [26, 74, 1], [13, 87, 1], [25, 98, 1], [4.5, 132, 1], [4.5, 138, 1], [0, 138]], fill: 'mask' },
    // The back: a blue diamond between the wings, and a dark red line from it round each flank to the tail.
    { on: 'body', shape: 'line', points: [[2, 88], [42, 93], [10, 124]], width: 4, turn: 180, fill: 'red', pair: true },
    { on: 'body', shape: 'diamond', at: [0, 82], size: [18, 18], turn: 180, fill: 'stripe' },
    // Two diamonds on each hip, the lower one smaller.
    ...[['sit', 104, 99, 15, 18], ['sit', 116, 118, 10, 12], ['stand', 50, 114, 17, 21], ['stand', 72, 124, 11, 14]].map(([when, turn, y, ...size]) => (
      { on: 'body', when, shape: 'diamond', at: [0, y], size, turn, fill: 'stripe', pair: true })),
    { on: 'arm', shape: 'diamond', t: 0.29, turn: 16, size: [16, 19], fill: 'stripe' },
    { on: 'arm', shape: 'diamond', t: 0.29, turn: 16, size: [8, 10], fill: 'red' },
    // Three cyan claws to a paw. Those of the hands lie along the arm, so that on a raised hand they point away from the wrist.
    ...[-7.5, 0, 7.5].map((x) => ({ on: 'arm', t: 1, lift: -2, points: [[x - 2, 9], [x + 2, 9], [x + 2, 15.5], [x, 17.5], [x - 2, 15.5]], fill: 'horn' })),
    ...[[47, 126], [56, 127], [65, 126]].map((at) => ({ on: 'foot', when: 'sit', shape: 'pill', at, size: [4, 7], fill: 'horn' })),
    ...[[13, 179], [22, 180], [31, 179]].map((at) => ({ on: 'foot', when: 'stand', shape: 'pill', at, size: [4, 6], fill: 'horn' })),
    // The pads of moon.png, under the feet: they show only from below.
    ...[['sit', 56, 133], ['stand', 22, 186]].flatMap(([when, x, y]) => [[0, 2.4, 13, 2.2, 'inner'], [-10, 0.9, 5, 1.8, 'inner'], [10, 0.9, 5, 1.8, 'inner'], [-3.8, 0.4, 5, 1.2, 'horn'], [3.8, 0.4, 5, 1.2, 'horn']]
      .map(([dx, dy, w, h, fill]) => ({ on: 'foot', when, shape: 'oval', at: [x + dx, y + dy], size: [w, h], fill }))),
  ],
  ears: {
    at: [58, -48], tip: [98, -130], w: 66, face: 16, round: 0.7, fill: 'fur',
    zones: [{ from: 0.58, to: 0.68, fill: 'red' }, { from: 0.68, fill: 'mask' }],
    inner: 'inner', inset: 0.38, // It runs up over the band into the gray tip.
    fluff: { fill: 'horn', inset: 0.52, to: 0.2 },
  },
  hair: { fill: 'hair', proud: 5, flare: 0, hem: { tips: [[-44, -58], [-18, -48], [5, -39], [34, -54]], depth: 11, back: -82 } },
  horns: [
    // The forelocks stand out over the brow, as in moon.png.
    { path: [[-6, -70, 44], [-12, -70, 68], [-26, -58, 92]], r: [16, 11, 1.5], fill: 'hair' },
    { path: [[10, -64, 46], [10, -55, 66], [2, -38, 82]], r: [16, 11, 1.5], fill: 'hair' },
    { path: [[4, -76, 4], [4, -102, 6], [-18, -122, 10]], r: [20, 14, 1.5], fill: 'hair' },
    { path: [[-14, -74, 8], [-25, -93, 13], [-38, -108, 15]], r: [15, 10, 1.5], fill: 'hair' },
    { path: [[17, -74, 6], [28, -91, 8], [32, -109, 8]], r: [14, 9.5, 2], fill: 'hair' },
    { path: [[37, -64, 24], [41, -81, 21], [45, -99, 17], [51, -119, 13]], r: [15, 14.5, 10, 1.5], fill: 'horn', pair: true },
  ],
  tufts: [ // The navy of the jaw, behind the pale cheeks.
    { path: [[62, 20, -16], [82, 33, -18], [99, 45, -20]], r: [16, 10, 1.5], pair: true },
    { path: [[46, 36, -14], [60, 50, -16], [71, 62, -18]], r: [15, 9, 1.5], pair: true },
  ],
  fur: { head: { len: 1.3, r: 1.2 } }, // The big points of his cheeks.
  // The forelegs stand apart and the feet lie outside them, so that the red edge of the chest and the ankles show, as in sitting.png.
  sit: {
    shoulder: [36, 68, 8], elbow: [36, 91, 33], hand: [32, 117, 38], hip: [34, 112, 2], knee: [50, 94, 14], ankle: [55, 117, 31], foot: { c: [56, 121, 36], r: [18, 12, 15] },
  },
  standing: { shoulder: [34, 67, 2], elbow: [49, 86, 4], hand: [54, 107, 10], knee: [20, 138, 3] },
  arms: { zones: [{ from: 0.64, to: 0.86, fill: 'stripe', teeth: 3 }, { from: 0.79, fill: 'paw', teeth: 3 }] },
  // Two stripes round each ankle, as the owner asked, both below the knee (0.5), where the shin is straight.
  legs: { zones: [{ from: 0.53, to: 0.62, fill: 'stripe' }, { from: 0.71, to: 0.8, fill: 'stripe' }, { from: 0.8, fill: 'paw' }] },
  // The tail goes back as well as out, so that it shows behind him in profile, as in moon.png.
  tail: {
    path: [[0, 0, 0], [32, 6, -28], [68, -2, -50], [94, -34, -56], [103, -76, -50], [94, -120, -40]], r: [8, 21, 29, 28, 19, 1.5],
    zones: [{ from: 0.54, fill: 'tip', teeth: 4 }],
    tufts: [{ t: 0.68, to: [33, -30, 0], r: 15, fill: 'tip' }],
  },
  extras: [
    { on: 'body', name: 'wing', at: [14, 76, -36], face: 14, points: [[0, 0, 1], [44, -18], [92, -40, 1], [89, -24], [93, -8, 1], [77, -9], [70, 8, 1], [55, 2], [44, 14, 1], [14, 12, 1]], fill: 'wing', pair: true, thick: 5 },
    // The pale fingers of the wing.
    ...[[[40, -14], [89, -11]], [[30, -9], [67, 3]], [[20, -4], [42, 9]]].map(([[a, b], [c, d]]) => (
      { on: 'body', at: [14, 76, -36], face: 14, points: [[a, b, 1], [c, d - 1.5, 1], [c - 1, d + 1.5, 1]], fill: 'mask', pair: true, step: 0.5 })),
    { on: 'body', name: 'arch', path: [[14, 76, -37], [56, 58, -46], [104, 36, -58]], r: [3.5, 3.5, 2], fill: 'red', pair: true, step: 1 },
  ],
});
