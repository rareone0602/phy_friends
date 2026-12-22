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
  eyes: { at: [33, 4], size: [16, 35], fill: 'lash', low: 'iris', split: -0.3, stroke: 'arc' },
  blush: { at: [57, 29], size: [24, 13] }, // The pictures draw none; phy's approved drawing gives this soft pink.
  mouth: { at: [0, 30], tongue: 'tongue' },
  marks: [
    // The lavender comes down between the eyes to a low white muzzle, and meets the white at the lashes.
    { half: [[0, 8], [8, 10], [14, 13], [20, 6], [25, -5], [34, -10], [45, -7], [54, 4], [70, 4, 1], [63, 16], [62, 22], [76, 31, 1], [64, 42], [54, 50], [0, 57]], fill: 'white' },
    { shape: 'oval', at: [30, -29], size: [15, 11], tilt: -32, fill: 'brow', pair: true },
    // The toes, two short strokes on each paw, as both pictures draw them.
    ...[['hand', 12], ['hand', 22], ['foot', 45], ['foot', 55]].map(([on, x]) => ({ on, when: 'sit', shape: 'line', points: [[x, 121], [x, 130]], width: 2.6, fill: 'toe' })),
    ...[['hand', 42, 112, 119], ['hand', 50, 112, 119], ['foot', 17.5, 176, 184], ['foot', 26.5, 176, 184]].map(([on, x, top, end]) => ({ on, when: 'stand', shape: 'line', points: [[x, top], [x, end]], width: 2.6, fill: 'toe' })),
    { on: 'neck', half: [[0, 50], [33, 50], [43, 62], [40, 82, 1], [28, 78], [21, 92, 1], [12, 86], [0, 102, 1]], fill: 'white' },
  ],
  // Broad at the root and round at the tip; inside, a pale band and then ragged violet fur, as in both pictures.
  ears: { at: [50, -50], tip: [90, -140], w: 82, face: 20, round: 0.78, fill: 'ear', inner: 'glow', inset: 0.28, fluff: { fill: 'inner', inset: 0.44, to: 0.58 } },
  tufts: [
    // Three broad locks on the crown, all swept to the viewer's right, and two big ones that hang from each cheek.
    { path: [[-34, -58, 6], [-31, -84, 9], [-17, -109, 10]], r: [24, 16, 7, 1] },
    { path: [[-9, -60, 6], [-4, -84, 9], [10, -108, 10]], r: [24, 16, 7, 1] },
    { path: [[15, -58, 4], [20, -80, 8], [34, -99, 9]], r: [22, 15, 6, 1] },
    { path: [[58, -20, -8], [82, -17, -9], [106, -5, -10]], r: [26, 19, 9, 1], pair: true },
    { path: [[56, 10, -8], [82, 17, -9], [107, 33, -10]], r: [28, 21, 10, 1], pair: true },
  ],
  // The ruff is lavender round the back and sides, with the white bib in front that ends in a point, as in the seated picture.
  neck: { fill: 'fur', flare: 1, spread: 0.14, skirt: 0.8, hem: { tips: [[0, 102], [32, 95], [64, 94], [98, 90], [138, 88]], sym: true, depth: 11, back: 88 }, c: [0, 58, -3], r: [49, 20, 32] },
  // The forelegs stand side by side in front, between the hind feet.
  sit: { elbow: [26, 92, 28], hand: [17, 119, 38], knee: [42, 112, 20], ankle: [47, 117, 34], foot: { c: [50, 120, 36], r: [17, 13, 16] } },
  body: { build: [1.1, 1, 1.05] },
  arms: { r: [12, 15], zones: [{ from: 0.74, fill: 'white' }] },
  legs: { foot: 'white', zones: [{ from: 0.78, fill: 'white' }] },
  // It rises behind the right hip (the viewer's left), as in both pictures.
  tail: {
    fill: 'purple', path: [[0, 0, 0], [-48, 2, -20], [-90, -28, -29], [-106, -78, -25], [-110, -116, -20], [-112, -152, -14]], r: [9, 24, 33, 30, 18, 1.5],
    zones: [{ from: 0.62, fill: 'white', teeth: 3, grow: 3 }],
    tufts: [{ t: 0.25, to: [-40, 17, 0], r: 15 }, { t: 0.36, to: [-42, 12, 0], r: 17 }, { t: 0.72, to: [28, -34, 4], r: 14, fill: 'white' }, { t: 0.78, to: [-25, -30, 0], r: 12, fill: 'white' }],
  },
});
