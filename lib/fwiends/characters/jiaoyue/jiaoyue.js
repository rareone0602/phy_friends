/*
 * jiaoyue, a lavender dog with a white face and chest, gray brow dots and a big purple tail with a white end. Color
 * standard: examples/PENUP_20261001_192151.png; the closed eyes are from examples/work_9.png. The pale lavender, blue
 * and gray are deepened so that they hold on paper, and the white is a cool one, tinted with the fur's own hue, so that
 * it stands off the warm paper.
 * Owner's and phy's wish: the beaded clip on the left ear is left out.
 */
PhyFriends.define('jiaoyue', {
  palette: {
    fur: '#d6caf1', white: '#e8e5f6', iris: '#66bfec', blush: '#f8bcd0', ear: '#bdaeea',
    inner: '#a18fe4', purple: '#8d7bc8', brow: '#a4a2b0', lash: '#4e3c50', tongue: '#ff4360',
  },
  head: { r: [85, 71, 74], cheeks: 0.08 },
  eyes: { at: [33, 6], size: [17, 35], fill: 'lash', low: 'iris', split: -0.26, stroke: 'lash' },
  blush: { at: [57, 33], size: [23, 13] }, // The pictures draw none; phy's approved drawing gives this soft pink.
  mouth: { at: [0, 30], tongue: 'tongue' },
  marks: [
    { half: [[0, 10], [11, 5], [20, -7], [36, -16], [54, -11], [74, 4, 1], [72, 12], [85, 16, 1], [73, 27], [69, 39, 1], [41, 53], [0, 61]], fill: 'white' },
    { shape: 'oval', at: [31, -35], size: [16, 12], tilt: -24, fill: 'brow', pair: true },
    // The toes, two short strokes on each paw, as both pictures draw them.
    ...[['hand', 12], ['hand', 22], ['foot', 45], ['foot', 55]].map(([on, x]) => ({ on, when: 'sit', shape: 'line', points: [[x, 123], [x, 129]], width: 2.6, fill: 'whiteShade' })),
    { on: 'neck', half: [[0, 54], [32, 54], [40, 70], [36, 86, 1], [28, 82], [20, 98, 1], [13, 92], [0, 104, 1]], fill: 'white' },
  ],
  // Broad at the root and round at the tip, with ragged fur in the opening, as in both pictures.
  ears: { at: [50, -50], tip: [90, -140], w: 82, face: 20, round: 0.78, fill: 'ear', inner: 'inner', inset: 0.36, fluff: { fill: 'ear', to: 0.3 } },
  tufts: [
    { path: [[-28, -62, 8], [-36, -80, 12], [-42, -94, 14]], r: [20, 14, 7, 1] },
    { path: [[-12, -64, 8], [-12, -88, 12], [-4, -110, 14]], r: [22, 16, 8, 1] },
    { path: [[8, -64, 8], [16, -84, 12], [30, -104, 14]], r: [24, 18, 8, 1] },
    { path: [[28, -62, 6], [40, -78, 10], [56, -90, 12]], r: [19, 14, 7, 1] },
    { path: [[60, -10, -8], [82, -9, -10], [98, -12, -12]], r: [22, 15, 8, 1], pair: true },
    { path: [[60, 4, -8], [86, 8, -8], [110, 10, -10]], r: [25, 18, 9, 1], pair: true },
    { path: [[58, 22, -8], [78, 32, -8], [95, 43, -8]], r: [24, 16, 8, 1], pair: true },
  ],
  // The ruff is lavender round the back and sides, with the white bib in front that ends in a point, as in the seated picture.
  neck: { fill: 'fur', flare: 1, spread: 0.14, skirt: 0.8, hem: { tips: [[0, 103], [30, 98], [62, 95], [98, 90], [138, 88]], sym: true, depth: 11, back: 88 }, c: [0, 58, -3], r: [49, 20, 32] },
  // The forelegs stand side by side in front, between the hind feet.
  sit: { elbow: [26, 92, 28], hand: [17, 119, 38], knee: [42, 112, 20], ankle: [47, 117, 34], foot: { c: [50, 120, 36], r: [17, 13, 16] } },
  body: { build: [1.1, 1, 1.05] },
  arms: { r: [12, 15], zones: [{ from: 0.74, fill: 'white' }] },
  legs: { foot: 'white', zones: [{ from: 0.78, fill: 'white', teeth: 3 }] },
  // It rises behind the right hip (the viewer's left), as in both pictures.
  tail: {
    fill: 'purple', path: [[0, 0, 0], [-40, 0, -20], [-79, -14, -29], [-101, -58, -25], [-100, -112, -18]], r: [9, 22, 32, 31, 12],
    zones: [{ from: 0.7, fill: 'white', teeth: 4, grow: 3.5 }],
    tufts: [{ t: 0.4, to: [-34, 20, 0], r: 22 }, { t: 0.52, to: [-42, 6, 0], r: 22 }, { t: 0.78, to: [34, -26, 4], r: 15, fill: 'white' },
      { t: 0.84, to: [-24, -36, 0], r: 20, fill: 'white' }, { t: 0.95, to: [2, -36, 0], r: 17, fill: 'white' }],
  },
});
