/*
 * tanyuan, a tan dog with a messy white mop streaked with red, one folded ear, white round his eyes and a red mark on
 * each cheek and across the bridge of his nose. Colors are the flat fills of examples/ramen.jpg, helped by bust.jpg;
 * the hoodie, its pale hood, its drawstrings and the pads are from hoodie.jpg. His white is one white, as in every
 * picture, deepened a little so that it holds on paper, as the pads are to hold on the white.
 */
PhyFriends.define('tanyuan', {
  palette: {
    fur: '#eab27f', white: '#eae8ee', iris: '#d04a3a', blush: '#f7a496', inner: '#aa7d5c', red: '#c45c4c',
    hoodie: '#698296', rib: '#4b5c6c', hood: '#d9d9da', ink: '#463c41', glow: '#e58b80', pad: '#f3bfba',
  },
  // A young dog's face: full cheeks, a jaw that runs in to a soft chin, and a short blunt snout.
  head: { r: [86, 67, 74], cheeks: 0.06, cheekY: 0.3, jaw: 0.13, flat: 0.36, muzzle: { out: 0.27, w: 0.3, h: 0.27, y: 0.5, blunt: 0.5 } },
  // Big round irises, lighter at the foot, with one catchlight.
  eyes: {
    at: [36, 4], size: [25, 32], shape: 'oval', lid: 0.04, low: 'glow', split: 0.2,
    shine: { fill: 'white', at: [0.17, -0.16], size: [0.3, 0.22] },
  },
  // The small black nose of all six, and the short mouth of badminton.jpg, which goes up at his left as in goggles.jpg.
  nose: { at: [0, 18.5], shape: 'oval', size: [13, 8], fill: 'ink' },
  mouth: { at: [0, 32], ink: 'ink', rest: [[-6, -0.4], [-0.5, 1.6], [6.5, -1.2]] },
  blush: { at: [58, 32.5], size: [23, 7] }, // The lower edge of the blush round the cheek mark (below), which would hide the mark if it were whole. It still grows with a feeling.
  marks: [
    // White from the muzzle up round each eye; the tan comes down between them to the nose, and down each temple.
    { half: [[0, 15], [9, 15], [17, 21, 1], [16, 6], [19, -12], [36, -23], [53, -16], [61, 0], [59, 14], [61, 25], [72, 28], [92, 18], [94, 44], [82, 56], [56, 60], [28, 59], [0, 58]], fill: 'white' },
    { shape: 'oval', at: [37, -33], size: [21, 12.5], tilt: 6, pair: true, fill: 'white' },
    // The heavy dark lash of ramen.jpg, hoodie.jpg, bust.jpg and poster.jpg: it bows over the eye and is thickest at its outer end.
    { points: [[20, -4, 1], [25, -14.5], [37, -19.5], [50, -15], [56, -3], [56.5, 6, 1], [51, -4], [46, -11], [37, -14], [27, -10.5]], pair: true, fill: 'ink' },
    { points: [[-10, 8, 1], [0, 4.5], [10, 8, 1], [0, 10]], fill: 'red' }, // Across the bridge of the nose, as in all six pictures.
    { shape: 'oval', at: [58, 27], size: [27, 15], pair: true, fill: 'blush' },
    { points: [[49, 26, 1], [68, 13, 1], [66, 28, 1]], pair: true, fill: 'red' },
    // The streaks: long jagged strands that lie along the locks, no two alike.
    { on: 'hair', points: [[17, -66, 1], [9, -45, 1], [15, -46, 1], [6, -11, 1], [4, -36, 1], [-4, -35, 1], [4, -63, 1]], fill: 'red' },
    { on: 'hair', points: [[-34, -74, 1], [-46, -56], [-66, -32, 1], [-57, -56]], fill: 'red' },
    { on: 'hair', points: [[-15, -68, 1], [-16, -48], [-20, -25, 1], [-23, -48]], fill: 'red' },
    { on: 'hair', points: [[50, -68, 1], [57, -50, 1], [60, -56, 1], [64, -36], [58, -17, 1], [56, -38, 1], [51, -42, 1]], fill: 'red' },
    { on: 'earlock', t: 0.36, turn: 10, points: [[-5, -11, 1], [2, -4], [5, 9, 1], [-2, 3]], fill: 'red' },
    { on: 'crownR', t: 0.4, turn: 20, points: [[-3, -13, 1], [4, -2], [2, 11, 1], [-3, 0]], fill: 'red' },
    { on: 'sideL', t: 0.5, turn: 18, points: [[4, -15, 1], [5, -2], [0, 14, 1], [-1, 0]], fill: 'red' },
    { on: 'sideR', t: 0.46, turn: -14, points: [[-4, -16, 1], [-6, -2], [0, 15, 1], [1, 1]], fill: 'red' },
    { on: 'lockL', t: 0.36, turn: 150, points: [[-6, -24, 1], [2, -6], [5, 22, 1], [-4, 4]], fill: 'red' },
    { on: 'lockR', t: 0.62, turn: 215, points: [[6, -20, 1], [5, 0], [-5, 20, 1], [-2, -2]], fill: 'red' },
    { on: 'nape', t: 0.66, turn: 190, points: [[-6, -18, 1], [2, -2], [6, 20, 1], [-3, 4]], fill: 'red' },
    // The pads of his palms (hoodie.jpg, poster.jpg), on the soles, which are what he shows when he sits.
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 124.5], size: [13, 8], fill: 'pad' },
    ...[[41, 119], [47.5, 114.5], [55.5, 114.5], [62, 119]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [5, 5.6], fill: 'pad' })),
    // The white underside of the tail, with a ragged edge.
    { on: 'tail', t: 0.6, turn: -90, lift: 1, points: [[-28, -60], [22, -60], [26, -34], [42, -16, 1], [28, -4], [36, 20, 1], [16, 28], [4, 52, 1], [-16, 30], [-34, 14, 1], [-22, -8], [-36, -26, 1]], fill: 'white' },
    { on: 'leg', t: 0.4, turn: 95, points: [[-24, -34], [30, -34], [30, 4], [14, 14, 1], [6, 6], [-8, 16, 1], [-14, 2], [-24, 6, 1]], fill: 'fur' },
    // His white throat where the sides of the hood part, with the tan of his neck beside it, as in bust.jpg and hoodie.jpg.
    { on: 'neck', points: [[-19, 44, 1], [19, 44, 1], [0, 80, 1]], fill: 'white' },
    { on: 'neck', points: [[22, 44, 1], [11, 44, 1], [8, 57], [2, 75, 1], [13, 60]], fill: 'fur' },
  ],
  // His right ear stands, with white fluff in it as in bust.jpg. The left folds over: a broad round dome that rolls forward.
  ears: {
    at: [54, -52], w: 68, face: 14, round: 0.8, fill: 'fur', inner: 'inner', inset: 0.28, fluff: { fill: 'white', to: 0.34 },
    R: { tip: [84, -136] },
    L: { at: [60, -56], tip: [84, -142], w: 62, round: 1, fill: 'furShade', fluff: null, fold: { at: 0.69, drop: 60, out: 21, forward: 27, spread: 1.06, fill: 'fur' } },
  },
  tufts: [
    { path: [[70, 26, -6], [86, 30, -6], [97, 38, -6]], r: [11, 8, 1.5], fill: 'white', pair: true },
    { path: [[62, 38, -6], [75, 45, -6], [84, 55, -6]], r: [11, 8, 1.5], fill: 'white', pair: true },
  ],
  fur: { head: { from: 84 }, hair: { from: 112, n: 3 } }, // None on the face, where a lock would take the pink of the blush.
  // Sharp locks: one long one between the eyes, short ones beside it, and high gaps, in which his white brows show whole.
  hair: {
    fill: 'white', proud: 7, flare: 6,
    hem: { tips: [[-108, 23, 4], [-86, 19, -6], [-61, 14, -62], [-31, -40, -66], [-13, -17, -44], [2, 7, -64], [19, -38, -66], [33, -43, -62], [59, 14, -14], [84, 19, 2], [106, 23, 4]], depth: 22, back: 40 },
  },
  horns: [
    { name: 'crownR', path: [[-26, -66, 6], [-38, -90, 6], [-54, -108, 4]], r: [16, 9, 1], fill: 'white' },
    { path: [[-4, -72, 6], [-10, -94, 8], [-24, -114, 6]], r: [15, 8.5, 1], fill: 'white' },
    { name: 'cowlick', path: [[14, -72, 6], [19, -102, 6], [12, -132, 2]], r: [18, 10, 1], fill: 'white' },
    { name: 'earlock', path: [[38, -66, 6], [46, -88, 6], [46, -108, 2]], r: [14, 8, 1], fill: 'white' },
    // Out over each ear's root and down each side.
    { path: [[-70, -46, 2], [-92, -47, -3], [-115, -36, -8]], r: [14, 8, 1], fill: 'white' },
    { name: 'sideR', path: [[-76, -26, 2], [-95, -13, -3], [-111, 14, -8]], r: [15, 8.5, 1], fill: 'white' },
    { path: [[74, -36, 2], [96, -35, -3], [119, -21, -8]], r: [14, 8, 1], fill: 'white' },
    { name: 'sideL', path: [[78, -18, 2], [94, -4, -3], [107, 25, -8]], r: [15, 8.5, 1], fill: 'white' },
  ],
  extras: [
    // Locks down the back of the head.
    { on: 'head', name: 'lock', path: [[36, -54, -46], [54, -22, -70], [48, 16, -84]], r: [16, 15, 1], fill: 'white', pair: true },
    { on: 'head', name: 'nape', step: 1, path: [[0, -62, -48], [2, -22, -86], [-4, 26, -96]], r: [17, 18, 1], fill: 'white' },
    { on: 'body', name: 'hoodDown', at: [0, 76, -32], r: [36, 26, 16], fill: 'hood' }, // The hood lies down his back.
    { on: 'body', name: 'string', path: [[8, 78, 40], [11, 92, 45], [13, 106, 47]], r: 2.6, fill: 'white', pair: true }, // Over his sleeves when he sits.
  ],
  // The hood lies round his neck, its two sides meeting in a point under the chin, as in hoodie.jpg.
  neck: { fill: 'hood', hem: { line: [[0, 94, 1], [27, 85], [58, 79], [100, 75], [180, 77]], sym: true }, r: [45, 20, 36], spread: 0.22, flare: 0, proud: 3 },
  body: { fill: 'rib' }, // Under the hoodie's ribbed hem.
  coat: { fill: 'hoodie', hem: 130, bands: [{ from: 121, to: 130, fill: 'rib' }] },
  sit: { hand: [15, 119, 42], knee: [44, 115, 18], ankle: [48, 121, 32], foot: { c: [49, 121, 38], r: [19, 11.5, 16] } },
  arms: { fill: 'hoodie', r: [13, 14.5], zones: [{ from: 0.74, to: 0.87, fill: 'rib', grow: 1 }, { from: 0.87, fill: 'fur' }] },
  legs: { fill: 'white', r: [15, 12] }, // Tan down the outside, as in badminton.jpg.
  tail: { // White at the root and along its inner side.
    path: [[0, 0, 0], [35, 1, -20], [72, -12, -30], [100, -50, -26], [104, -112, -18]], r: [8, 18, 28, 25, 3],
    fill: 'white', zones: [{ from: 0.4, fill: 'fur', teeth: 4 }],
    tufts: [
      { t: 0.56, to: [46, 0, 0], r: 18, fill: 'fur' }, { t: 0.74, to: [38, -24, 0], r: 16, fill: 'fur' },
    ],
  },
});
