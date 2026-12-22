/*
 * tanyuan, a tan dog with a messy white mop streaked with red, one folded ear, white round his eyes and a red mark on
 * each cheek and across the bridge of his nose, in a hoodie and shorts. Colors are the flat fills of examples/ramen.jpg,
 * helped by bust.jpg; the hoodie, its pale hood, its drawstrings and the pads are from hoodie.jpg, and the shorts from
 * badminton.jpg. His white is one white, as in every picture, deepened a little so that it holds on paper, as the pads
 * are to hold on the white.
 */
PhyFriends.define('tanyuan', {
  palette: {
    fur: '#eab27f', white: '#eae8ee', iris: '#d04a3a', blush: '#f7a496', inner: '#aa7d5c', red: '#c45c4c',
    hoodie: '#698296', rib: '#4b5c6c', hood: '#d9d9da', pad: '#f3bfba', shorts: '#4b4a52',
  },
  eyes: { at: [34, 3], size: [15, 33] },
  mouth: { at: [0, 29] },
  blush: { at: [53, 33], size: [23, 10] }, // Under the cheek mark, which stands out of it.
  marks: [
    // White from the muzzle up round each eye; the tan comes down between them to the nose, and down each temple.
    { half: [[0, 14], [9, 14.5], [18, 20, 1], [19, 4], [22, -10], [34, -19], [47, -11], [52, 2], [52, 16], [60, 27], [76, 30], [92, 25], [108, 30], [110, 44], [92, 56], [56, 61], [28, 62], [0, 62]], fill: 'white' },
    { shape: 'oval', at: [37, -33], size: [21, 12.5], tilt: 6, pair: true, fill: 'white' },
    { points: [[-12, -0.6, 1], [0, -3], [12, -0.6, 1], [0, 0.2]], fill: 'red' }, // Across the bridge of the nose, as in all six pictures.
    { points: [[46, 28, 1], [63, 14, 1], [61, 32, 1]], pair: true, fill: 'red' },
    // The streaks: long jagged strands that lie along the locks, no two alike.
    { on: 'hair', points: [[17, -78, 1], [7, -48, 1], [14, -49, 1], [4, -20, 1], [2, -39, 1], [-5, -38, 1], [2, -72, 1]], fill: 'red' },
    { on: 'hair', points: [[-46, -74, 1], [-60, -50], [-75, -10, 1], [-71, -48]], fill: 'red' },
    { on: 'hair', points: [[54, -70, 1], [66, -47, 1], [70, -52, 1], [76, -26], [73, 2, 1], [68, -30, 1], [62, -34, 1]], fill: 'red' },
    { on: 'hair', turn: -118, points: [[8, -60, 1], [0, -34, 1], [5, -35, 1], [-5, -4, 1], [-7, -28, 1], [-13, -29, 1]], fill: 'red' },
    { on: 'sideL', t: 0.5, turn: 18, points: [[4, -15, 1], [5, -2], [0, 14, 1], [-1, 0]], fill: 'red' },
    { on: 'sideR', t: 0.46, turn: -14, points: [[-4, -16, 1], [-6, -2], [0, 15, 1], [1, 1]], fill: 'red' },
    { on: 'lockL', t: 0.36, turn: 150, points: [[-6, -24, 1], [2, -6], [5, 22, 1], [-4, 4]], fill: 'red' },
    { on: 'lockR', t: 0.62, turn: 215, points: [[6, -20, 1], [5, 0], [-5, 20, 1], [-2, -2]], fill: 'red' },
    { on: 'nape', t: 0.66, turn: 190, points: [[-6, -18, 1], [2, -2], [6, 20, 1], [-3, 4]], fill: 'red' },
    // The pads of his palms (hoodie.jpg, poster.jpg), on the soles, which are what he shows when he sits.
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 124.5], size: [13, 8], fill: 'pad' },
    ...[[41, 119], [47.5, 114.5], [55.5, 114.5], [62, 119]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [5, 5.6], fill: 'pad' })),
    // The white underside of the tail, with a ragged edge: two marks, since a mark is straight and the tail is not.
    { on: 'tail', t: 0.42, turn: -90, lift: 4, points: [[-34, -30], [22, -34], [36, -24, 1], [25, -10], [40, 2, 1], [27, 12], [36, 34, 1], [16, 34], [-24, 34], [-38, 20, 1], [-28, 6], [-42, -12, 1]], fill: 'white' },
    { on: 'tail', t: 0.68, turn: -90, lift: 3, points: [[-24, -46], [22, -46], [36, -26, 1], [22, -14], [30, 8, 1], [12, 12], [2, 44, 1], [-12, 18], [-28, 14, 1], [-20, -8], [-36, -20, 1]], fill: 'white' },
    { on: 'leg', t: 0.62, turn: 92, points: [[-15, -7.5, 1], [17, -7.5, 1], [16, 5], [8, 16, 1], [2, 9], [-6, 18, 1], [-12, 6]], fill: 'fur' }, // Tan down the outside, as in badminton.jpg.
    // His white throat where the sides of the hood part, with the tan of his neck beside it, as in bust.jpg and hoodie.jpg.
    { on: 'neck', points: [[-17, 44, 1], [17, 44, 1], [0, 77, 1]], fill: 'white' },
    { on: 'neck', points: [[20, 44, 1], [13, 44, 1], [10, 54], [5, 69, 1], [14, 57]], fill: 'fur' },
    { on: 'neck', points: [[23, 73, 1], [38, 66], [50, 57, 1], [40, 70]], pair: true, fill: 'hoodShade' }, // A fold in it.
    { on: 'hoodDown', turn: 180, points: [[-31, 72, 1], [0, 80], [31, 72, 1], [22, 86], [0, 92], [-22, 86]], fill: 'hoodShade' }, // Its mouth, behind.
  ],
  // His right ear stands, with white fluff in it as in bust.jpg. The left folds over: a broad round dome that rolls forward.
  ears: {
    at: [54, -52], w: 68, face: 14, round: 0.8, fill: 'fur', inner: 'inner', inset: 0.28, fluff: { fill: 'white', to: 0.34 },
    R: { tip: [84, -136] },
    L: { at: [60, -56], tip: [82, -138], w: 58, round: 1, fill: 'furShade', fluff: null, fold: { at: 0.64, drop: 70, out: 20, forward: 26, spread: 1.06, fill: 'fur' } },
  },
  tufts: [
    // Soft white locks at each corner of the jaw, under the hair, as in bust.jpg and ramen.jpg.
    { path: [[66, 18, -6], [90, 21, -12], [108, 35, -18]], r: [18, 14, 1], fill: 'white', pair: true },
    { path: [[52, 34, 4], [72, 45, -2], [88, 59, -8]], r: [18, 11, 1], fill: 'white', pair: true },
  ],
  fur: { head: false, hair: false }, // The mop covers his head; under it are only the white locks of his cheeks.
  // Sharp locks: one long one between the eyes, short ones beside it, and high gaps, in which his white brows show whole.
  hair: {
    fill: 'white', proud: 7, flare: 6,
    hem: { tips: [[-104, 3, -14], [-84, 10, -14], [-62, 12, -58], [-31, -46, -66], [-9, -20, -38], [3, -12, -66], [28, -46, -64], [60, 16, -12], [84, 10, -12], [104, 3, -14]], depth: 22, back: 40 },
  },
  horns: [
    { path: [[24, -84, 0], [28, -106, -2], [30, -126, -6]], r: [11, 9, 1], fill: 'red' }, // Red behind the cowlick, as in hoodie.jpg and bust.jpg.
    { path: [[-34, -78, 0], [-46, -96, 0], [-62, -110, -2]], r: [13, 11, 1], fill: 'white' },
    { path: [[-6, -84, 0], [-12, -102, 2], [-26, -120, 0]], r: [15, 12, 1], fill: 'white' },
    { path: [[14, -84, 0], [18, -108, 0], [11, -136, -4]], r: [15, 12, 1], fill: 'white' },
    { path: [[38, -78, 0], [48, -94, 0], [51, -112, -4]], r: [13, 11, 1], fill: 'white' },
    // Out over each ear's root and down each side.
    { path: [[-70, -50, -4], [-92, -54, -6], [-117, -46, -10]], r: [19, 13, 1], fill: 'white' },
    { name: 'sideR', path: [[-76, -26, -4], [-96, -14, -6], [-110, 12, -10]], r: [18, 12, 1], fill: 'white' },
    { path: [[72, -44, -4], [94, -46, -6], [120, -34, -10]], r: [19, 13, 1], fill: 'white' },
    { name: 'sideL', path: [[78, -20, -4], [96, -6, -6], [107, 22, -10]], r: [18, 12, 1], fill: 'white' },
  ],
  extras: [
    // Locks down the back of the head.
    { on: 'head', name: 'lock', path: [[36, -54, -46], [54, -22, -70], [48, 16, -84]], r: [16, 15, 1], fill: 'white', pair: true },
    { on: 'head', name: 'nape', step: 1, path: [[0, -62, -48], [2, -22, -86], [-4, 26, -96]], r: [17, 18, 1], fill: 'white' },
    { on: 'body', name: 'hoodDown', at: [0, 82, -28], r: [40, 30, 20], fill: 'hood' }, // The hood lies down his back.
    { on: 'body', name: 'string', path: [[8, 82, 38], [11, 94, 45], [13, 108, 47]], r: 2.6, fill: 'white', pair: true }, // Over his sleeves when he sits.
  ],
  // The hood lies round his neck, its two sides meeting in a point under the chin, as in hoodie.jpg.
  neck: { fill: 'hood', hem: { line: [[0, 92, 1], [28, 82], [60, 74], [100, 71], [180, 76]], sym: true }, r: [45, 20, 36], spread: 0.22, flare: 0, proud: 4 },
  body: { fill: 'shorts' }, // Dark shorts under the hoodie, as in badminton.jpg.
  coat: { fill: 'hoodie', hem: 122, skirt: 0, proud: 4, bands: [{ from: 113, to: 122, fill: 'rib' }] },
  // Seated, a foreleg is drawn in under the chest and its shoulder with it, so the shoulder is far out: it ends up at 39.
  sit: { shoulder: [118, 72, 8], hand: [15, 119, 42], knee: [44, 115, 18], ankle: [48, 121, 32], foot: { c: [49, 121, 38], r: [19, 11.5, 16] } },
  standing: { shoulder: [38, 74, 3], elbow: [50, 92, 6], hand: [53, 113, 12] },
  arms: { fill: 'hoodie', r: [13, 14.5], zones: [{ from: 0.7, to: 0.86, fill: 'rib', grow: 1 }, { from: 0.86, fill: 'fur' }] },
  legs: { fill: 'shorts', r: [17.5, 17.5, 13.5, 12], zones: [{ from: 0.46, fill: 'white', grow: 1.2 }] },
  tail: { // White at the root and along its inner side.
    path: [[0, 0, 0], [35, 1, -20], [72, -12, -30], [100, -50, -26], [104, -112, -18]], r: [8, 18, 28, 25, 3],
    fill: 'white', zones: [{ from: 0.34, fill: 'fur', teeth: 4 }],
    tufts: [
      { t: 0.56, to: [46, 0, 0], r: 18, fill: 'fur' }, { t: 0.74, to: [38, -24, 0], r: 16, fill: 'fur' },
    ],
  },
});
