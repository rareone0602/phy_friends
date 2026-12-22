/*
 * jiaoyue, a lavender dog with a white face and chest, gray brow dots and a big purple tail with a white end. Color
 * standard: examples/PENUP_20261001_192151.png; the brown of the closed eyes and the gray of the toes are from
 * examples/work_9.png. The pale lavender, blue and gray are one small step deeper than the pictures', so that they hold
 * on paper; the ears stay darker than the head, and the white stays a plain one beside the lavender.
 * Owner's and phy's wish: the beaded clip on the left ear is left out.
 */
PhyFriends.define('jiaoyue', {
  palette: {
    fur: '#dfdaf3', white: '#efeef3', iris: '#8ad6f2', blush: '#f9bed1', ear: '#cfc1f2', glow: '#e3d8ff',
    inner: '#beacf8', purple: '#9688c6', brow: '#bbbabd', toe: '#a29da6', lash: '#3f3038', arc: '#5a3336', tongue: '#ff4360',
  },
  // Broad at the cheeks under a soft brow, then in to a small round chin, with a short low snout, as in both pictures.
  head: { r: [86, 67, 74], cheeks: 0.07, cheekY: 0.26, jaw: 0.12, taper: 0.05, flat: 0.42, muzzle: { out: 0.38, w: 0.34, h: 0.27, y: 0.5, blunt: 0.5 } },
  eyes: { at: [33, 4], size: [16, 35], fill: 'lash', low: 'iris', split: -0.3, stroke: 'arc' },
  blush: { at: [51, 26], size: [20, 11.5] }, // The pictures draw none; phy's approved drawing gives this soft pink.
  mouth: { at: [0, 30], tongue: 'tongue' },
  marks: [
    // The lavender comes down between the eyes to a low white muzzle, and meets the white at the lashes. The white goes on
    // round the cheek in points of fur, which show from the side.
    { half: [[0, 8], [8, 10], [14, 13], [20, 6], [25, -5], [34, -10], [45, -7], [54, 4], [70, 4, 1], [68, 11], [85, 13, 1], [79, 21], [97, 29, 1], [86, 36], [92, 47, 1], [58, 53], [0, 58]], fill: 'white' },
    { shape: 'oval', at: [33, -29], size: [15, 11], tilt: -32, fill: 'brow', pair: true },
    // The toes, two short strokes on each paw, as both pictures draw them.
    ...[['hand', 12], ['hand', 22], ['foot', 45], ['foot', 55]].map(([on, x]) => ({ on, when: 'sit', shape: 'line', points: [[x, 121], [x, 130]], width: 2.6, fill: 'toe' })),
    ...[['hand', 42, 112, 119], ['hand', 50, 112, 119], ['foot', 17.5, 176, 184], ['foot', 26.5, 176, 184]].map(([on, x, top, end]) => ({ on, when: 'stand', shape: 'line', points: [[x, top], [x, end]], width: 2.6, fill: 'toe' })),
    { on: 'neck', half: [[0, 48], [30, 48], [37, 56], [45, 66, 1], [37, 67], [42, 80, 1], [31, 77], [25, 92, 1], [13, 85], [0, 101, 1]], fill: 'white' },
  ],
  // Broad at the root and round at the tip; inside, a pale band and then ragged violet fur, as in both pictures.
  ears: { at: [50, -50], tip: [90, -140], w: 82, face: 20, round: 0.78, fill: 'ear', inner: 'glow', inset: 0.28, fluff: { fill: 'inner', inset: 0.44, to: 0.6 } },
  tufts: [
    // Three broad locks on the crown, all swept to the viewer's right.
    { path: [[-36, -58, 6], [-31, -84, 9], [-14, -108, 10]], r: [26, 19, 9, 1] },
    { path: [[-8, -60, 6], [-1, -85, 9], [15, -107, 10]], r: [26, 19, 9, 1] },
    { path: [[17, -58, 4], [24, -80, 8], [40, -97, 9]], r: [23, 16, 7, 1] },
    // Two big lavender points stand out from each cheek, and under them the white ends in two smaller ones, in front.
    // They are rooted far enough back that the far eye is clear of them at 45 degrees.
    { path: [[56, -24, -14], [82, -22, -18], [107, -12, -22]], r: [26, 18, 8, 1], pair: true },
    { path: [[56, 2, -14], [84, 7, -18], [111, 20, -22]], r: [27, 19, 9, 1], pair: true },
    { path: [[52, 22, 10], [76, 27, 4], [98, 38, -2]], r: [17, 12, 1], pair: true, fill: 'white' },
    { path: [[46, 32, 16], [64, 41, 11], [80, 54, 6]], r: [17, 13, 1], pair: true, fill: 'white' },
  ],
  // The ruff is lavender round the back and sides, with the white bib in front that ends in a point, as in the seated picture.
  neck: { fill: 'fur', flare: 1, spread: 0.14, skirt: 0.8, hem: { tips: [[0, 102], [32, 95], [64, 94], [98, 90], [138, 88]], sym: true, depth: 11, back: 88 }, c: [0, 58, -3], r: [49, 20, 32],
    coat: [{ y: 62, n: 5, len: 14, r: 10, from: 52, down: 0.6, back: 0 }, { y: 76, n: 5, len: 14, r: 10, from: 52, down: 0.9, back: 0 }] },
  // The forelegs stand side by side in front, between the hind feet.
  sit: { elbow: [26, 92, 28], hand: [17, 119, 38], knee: [42, 112, 20], ankle: [47, 117, 34], foot: { c: [52, 120, 33], r: [17, 12.6, 16] } },
  fur: { head: { from: 74 } },
  body: { build: [1.1, 1, 1.05] },
  arms: { r: [12, 15], paw: [14.4, 12, 14], zones: [{ from: 0.74, fill: 'white' }] },
  legs: { foot: 'white', zones: [{ from: 0.78, fill: 'white' }] },
  // It rises behind the right hip (the viewer's left), as in both pictures.
  tail: {
    fill: 'purple', path: [[0, 0, 0], [-48, 2, -20], [-90, -28, -29], [-106, -78, -25], [-110, -116, -20], [-112, -152, -14]], r: [9, 24, 33, 30, 18, 1.5],
    zones: [{ from: 0.62, fill: 'white', teeth: 3, grow: 3 }],
    tufts: [{ t: 0.25, to: [-40, 17, 0], r: 15 }, { t: 0.36, to: [-42, 12, 0], r: 17 }, { t: 0.72, to: [28, -34, 4], r: 14, fill: 'white' }, { t: 0.78, to: [-25, -30, 0], r: 12, fill: 'white' }],
  },
});
