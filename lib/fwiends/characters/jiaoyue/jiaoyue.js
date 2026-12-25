/*
 * jiaoyue, a lavender dog with a white face and chest, gray brow dots and a big purple tail with a white end. Color
 * standard: examples/PENUP_20261001_192151.png; the gray of the toes is from examples/work_9.png. The pale lavender,
 * blue and gray are one small step deeper than the pictures', so that they hold on paper; the ears stay darker than the
 * head, and the white stays a plain one beside the lavender.
 * Owner's and phy's wish: the beaded clip on the left ear is left out.
 */
PhyFriends.define('jiaoyue', {
  palette: {
    fur: '#dad3f1', white: '#f0eff4', iris: '#8ad6f2', blush: '#f9bed1', ear: '#c9baf0', glow: '#e1d6ff',
    inner: '#b7a3f5', purple: '#9688c6', brow: '#b4b3b8', toe: '#aaa5af', lash: '#3f3038', tongue: '#ff4360',
  },
  // Slimmer than the house's, so that the cheeks' points come no further out than in the pictures.
  head: { r: [83, 66, 69] },
  eyes: { at: [33, 4], size: [16, 35], fill: 'lash', low: 'iris', split: -0.3, stroke: 'irisShade' }, // Closed, they are the blue's, not the lash's: phy's decision.
  blush: { at: [50, 27], size: [19, 11.5] }, // The pictures draw none; phy's approved drawing gives this soft pink.
  mouth: { at: [0, 30], tongue: 'tongue' },
  marks: [
    // The lavender comes down between the eyes to a low white muzzle, and meets the white at the lashes. The white ends
    // on the cheek in points of fur, inside the lavender ones, as in the seated picture.
    { half: [[0, 8], [8, 10], [14, 13], [20, 6], [25, -5], [34, -10], [45, -6], [55, 2], [67, 6], [80, 9, 1], [74, 16], [69, 21], [77, 28, 1], [69, 30.5], [62, 32], [64, 36.5, 1], [53, 38.5], [34, 44.8], [0, 50.2]], fill: 'white' },
    { shape: 'oval', at: [36, -28.5], size: [12.8, 10.6], tilt: -32, fill: 'brow', pair: true },
    // The toes, two short strokes on each paw, as both pictures draw them.
    ...[['hand', 13], ['hand', 24], ['foot', 48], ['foot', 58]].map(([on, x]) => ({ on, when: 'sit', shape: 'line', points: [[x, 120.5], [x - 0.7, 124.5], [x, 129]], width: 2.1, fill: 'toe' })),
    ...[['hand', 45, 114, 121], ['hand', 55, 114, 121], ['foot', 17.5, 176, 184], ['foot', 26.5, 176, 184]].map(([on, x, top, end]) => ({ on, when: 'stand', shape: 'line', points: [[x, top], [x, end]], width: 2.1, fill: 'toe' })),
    { on: 'neck', half: [[0, 46], [32, 46], [40, 55], [42, 64, 1], [35, 67], [38, 80, 1], [29, 79], [24, 92, 1], [13, 87], [0, 103, 1]], fill: 'white' },
  ],
  // Broad at the root and round at the tip; inside, a pale band and then violet fur, with locks of the ear's own across it from the side of the crown, as in work_9.png.
  ears: { at: [49, -48], tip: [90, -142], w: 84, face: 18, round: 0.74, fill: 'ear', inner: 'glow', inset: 0.26, fluff: { fill: 'inner', inset: 0.42, to: 0.6, teeth: 1 },
    tufts: [{ t: 0.42, x: -0.62, to: [19, 1], r: 8 }, { t: 0.24, x: -0.62, to: [25, 5], r: 10 }] },
  tufts: [
    // The crest: locks one behind another, all swept to the viewer's right, the first the tallest.
    { path: [[-22, -56, 14], [-18, -86, 16], [1, -114, 8]], r: [27, 17, 1] },
    { path: [[7, -58, 2], [14, -84, 2], [32, -108, -6]], r: [25, 15.5, 1] },
    { path: [[29, -54, -10], [39, -76, -12], [57, -94, -20]], r: [21, 12.5, 1] },
    // Two lavender points stand out from each cheek with a small one under them, and the white ends in two of its own in front.
    { path: [[56, -18, -14], [79, -16, -18], [100, -7, -22]], r: [23, 15, 1], pair: true },
    { path: [[56, 8, -16], [79, 15, -20], [100, 29, -24]], r: [23, 15, 1], pair: true },
    { path: [[44, 26, -16], [62, 35, -20], [79, 48, -24]], r: [17, 11, 1], pair: true },
    { path: [[54, 15, 24], [69, 16, 12], [84, 20, -2]], r: [13, 8.5, 1], pair: true, fill: 'white' },
    { path: [[44, 31, 24], [58, 36, 12], [71, 44, 0]], r: [13, 8.5, 1], pair: true, fill: 'white' },
  ],
  // The ruff is lavender round the back and sides, with the white bib in front that ends in a point, as in the seated picture.
  neck: { fill: 'fur', flare: 1, spread: 0.14, skirt: 0.8, hem: { tips: [[0, 102], [32, 95], [64, 94], [98, 90], [138, 88]], sym: true, depth: 11, back: 88 }, c: [0, 58, -3], r: [49, 20, 32],
    coat: [{ y: 62, n: 5, len: 14, r: 10, from: 52, down: 0.6, back: 0 }, { y: 76, n: 5, len: 14, r: 10, from: 52, down: 0.9, back: 0 }] },
  // The forelegs stand side by side in front, between the hind feet, on the bigger paws.
  sit: { shoulder: [140, 72, -6], elbow: [26, 92, 28], hand: [18.5, 119, 42], knee: [44, 112, 18], ankle: [50, 117, 30], foot: { c: [54, 118.5, 31], r: [18, 13, 16] } },
  standing: { shoulder: [47, 70, 4], elbow: [50, 90, 8], hand: [50, 110, 14] },
  body: { build: [1.08, 1, 1.05] },
  arms: { r: [8.5, 15], paw: [16.2, 12.8, 15.4], zones: [{ from: 0.72, fill: 'white' }] },
  legs: { foot: 'white', zones: [{ from: 0.78, fill: 'white' }] },
  // It rises behind the right hip (the viewer's left), as in both pictures.
  tail: {
    fill: 'purple', path: [[0, 0, 0], [-42, 3, -18], [-85, -8, -32], [-107, -46, -30], [-113, -94, -24], [-116, -144, -14]], r: [10, 23, 32, 32, 21, 1],
    zones: [{ from: 0.6, fill: 'white', teeth: 3, grow: 3 }], plume: { from: 0.66, to: 0.9, rings: 3, n: 5 },
    tufts: [{ t: 0.25, to: [-40, 17, 0], r: 15 }, { t: 0.36, to: [-42, 12, 0], r: 17 }, { t: 0.72, to: [28, -34, 4], r: 14, fill: 'white' }, { t: 0.78, to: [-25, -30, 0], r: 12, fill: 'white' }],
  },
});
