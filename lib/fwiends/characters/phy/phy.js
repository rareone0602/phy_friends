/*
 * phy, a tuxedo eevee, the host. Colors from examples/icon.png, markings from examples/ref.png and, for the body,
 * examples/front.png, walking.png and curled-happy.png: a white blaze, tall ears whose dark tips fold outward under a
 * pale streak, a crest of two locks with a pale edge each, a pale belly, and a coat of cookies and cream: dark crumbs
 * on the ruff and on the big marbled tail, which has a dark cookie with one cream chip for its base.
 * The limbs do not match: phy's left foreleg is pale all the way up and the left hind foot is dark, while the right
 * foreleg is dark down to a white paw and the right hind foot wears a white sock.
 */
PhyFriends.define('phy', {
  palette: {
    fur: '#8c7979', white: '#f5ede6', iris: '#a3b549', glow: '#d3d35c', blush: '#f9c3b2', ink: '#2b1a22',
    dark: '#705d60', inner: '#f9bcaa', marble: '#dabbb1', cream: '#efe2d8', crumb: '#655053',
  },
  // A slim face, as in icon.png and front.png: a smooth round crown over soft cheeks that draw in to a small round chin,
  // and a cat's short snout. phy's decision: slimmer than the house's head.
  head: { r: [73, 68, 70], cheeks: 0.06, cheekY: 0.4, jaw: 0.1, flat: 0.36, muzzle: { out: 0.1, w: 0.32, h: 0.24, y: 0.42, blunt: 0.3 } },
  // Green over yellow, as in every picture with open eyes.
  eyes: { at: [29.5, 1], size: [15, 34], low: 'glow', split: 0.24, stroke: 'ink' },
  mouth: { at: [0, 25.5], ink: 'dark' },
  blush: { at: [47, 27], size: [23, 14], tilt: -6 },
  marks: [
    // The blaze, a narrow peak that widens into soft cheeks. They go on round the side, under their tufts.
    // It goes just past the chin: with less, fur shows there when the head tips back, and with more, white shows from behind.
    { half: [[0, -42, 1], [3.5, -26], [9.5, -7], [19, 11], [34, 18], [46, 15], [57, 15], [67, 18], [73, 25], [73, 33], [63, 41], [47, 48], [0, 57]], fill: 'white' },
    // The pale belly, as in curled-happy.png.
    { on: 'body', half: [[0, 60], [20, 74], [27, 92, 1], [23, 97], [28, 107, 1], [23, 112], [24, 121, 1], [14, 129], [0, 132]], fill: 'white' },
    // Cookie crumbs, no two alike. On the ruff, as in icon.png: a big one, two dots beside it and a triangle under it,
    { on: 'neck', at: [-17, 73], points: [[-10, -6, 1], [2, -12, 1], [10, -3, 1], [7, 9, 1], [-4, 12, 1]], fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [7, 77], size: [5, 5], fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [15, 71], size: [4.5, 4.5], fill: 'crumb' },
    { on: 'neck', at: [2, 91], points: [[-8, -4, 1], [7, -6, 1], [0, 6, 1]], fill: 'crumb' },
    // and more round its sides.
    { on: 'neck', at: [25, 85], points: [[-5, -3, 1], [2, -5, 1], [5, 2, 1], [-1, 5, 1]], fill: 'crumb' },
    { on: 'neck', at: [36, 72], points: [[-6, -6, 1], [5, -7, 1], [6, 5, 1], [-3, 8, 1]], fill: 'crumb' },
    { on: 'neck', at: [-38, 82], points: [[-4, -7, 1], [3, -5, 1], [5, 5, 1], [-3, 7, 1]], fill: 'crumb' },
    { on: 'neck', turn: 108, at: [0, 76], points: [[-7, -5, 1], [3, -8, 1], [8, 2, 1], [0, 8, 1], [-7, 5, 1]], fill: 'crumb' },
    { on: 'neck', turn: -112, at: [0, 74], points: [[-6, -5, 1], [5, -6, 1], [7, 4, 1], [-3, 7, 1]], fill: 'crumb' },
    { on: 'neck', turn: 165, at: [0, 74], points: [[-8, -4, 1], [1, -8, 1], [8, -1, 1], [4, 7, 1], [-6, 6, 1]], fill: 'crumb' },
    // On the tail, all the way round: a chip on the cookie, then a small crumb, a big one where marble meets cream, and a small one.
    { on: 'tail', t: 0.35, turn: 4, points: [[-6, -4, 1], [2, -7, 1], [7, 1, 1], [0, 7, 1], [-6, 4, 1]], fill: 'white' },
    { on: 'tail', t: 0.56, turn: -8, points: [[-5, -4, 1], [3, -6, 1], [6, 2, 1], [-2, 6, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.64, turn: 32, points: [[-11, -8, 1], [2, -13, 1], [12, -4, 1], [9, 10, 1], [-7, 11, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.76, turn: 27, points: [[-5, -4, 1], [2, -6, 1], [6, 1, 1], [0, 6, 1], [-5, 4, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.3, turn: 190, points: [[-6, -4, 1], [2, -7, 1], [7, 1, 1], [0, 7, 1], [-6, 4, 1]], fill: 'white' },
    { on: 'tail', t: 0.64, turn: 175, points: [[-11, -8, 1], [2, -13, 1], [12, -4, 1], [9, 10, 1], [-7, 11, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.76, turn: 210, points: [[-5, -4, 1], [2, -6, 1], [6, 1, 1], [0, 6, 1], [-5, 4, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.68, turn: 110, points: [[-7, -5, 1], [3, -8, 1], [8, 2, 1], [0, 8, 1], [-7, 5, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.66, turn: -122, points: [[-7, -5, 1], [3, -8, 1], [8, 2, 1], [0, 8, 1], [-7, 5, 1]], fill: 'crumb' },
    // The soles, as in icon.png: white, the dark left foot's too, with a gray heel and a pink pad. phy's decision: the pads stay.
    { on: 'footL', when: 'sit', shape: 'oval', at: [51, 117], size: [32, 26], fill: 'white' },
    { on: 'foot', when: 'sit', at: [51, 128], points: [[-15, -3, 1], [-8, -1], [-4, -5, 1], [1, -1], [6, -4, 1], [15, -3, 1], [14, 12], [-14, 12]], fill: 'fur' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 116], size: [15, 13], fill: 'inner' },
  ],
  ears: {
    at: [38, -54], tip: [76, -148], w: 68, face: 14, round: 0.95, fill: 'fur', inner: 'inner', inset: 0.3,
    fluff: { fill: 'innerShade', inset: 0.3, to: 0.34, teeth: 0 },
    zones: [{ from: 0.68, fill: 'dark' }],
    tufts: [
      // Two round lobes of fur that reach into the pink from its lower edge.
      { t: 0.32, x: -0.52, to: [17, -5], r: 14, fill: 'fur' }, { t: 0.13, x: -0.45, to: [16, 1], r: 12, fill: 'fur' }, { t: 0.22, x: -0.75, to: [3, 0], r: 11, fill: 'fur' },
      // The tip folds outward in two round lobes, under a pale streak.
      { t: 0.9, x: 0.2, to: [31, 3], r: 18, fill: 'dark' }, { t: 0.965, x: 2, to: [6, 2], r: 8.5, fill: 'dark' },
      { t: 0.72, x: 0.7, to: [19, 19], r: 14, fill: 'dark' }, { t: 0.665, x: 1.08, to: [4, 5], r: 8, fill: 'dark' },
      { t: 0.66, x: -0.82, to: [-11, 22], r: 5, fill: 'marble' }, { t: 0.66, x: -0.82, to: [9, -14], r: 5, fill: 'marble' },
    ],
  },
  tufts: [
    // The crest: a round lock that stands and one that lies over the right temple, each dark over a pale edge. The two
    // of a pair share a root, so that they change sides together and the pale one never shows whole.
    { path: [[2, -68, 0], [-10, -88, 2], [-31, -104, 4]], r: [24, 21, 7], fill: 'marble' },
    { path: [[2, -68, 0], [0, -88, 2], [-20, -104, 4]], r: [28, 23, 8], fill: 'dark' },
    { path: [[12, -58, 14], [10, -70, 14], [2, -80, 12]], r: [30, 22, 10] },
    { path: [[-9, -58, 38], [-34, -65, 34], [-57, -46, 26]], r: [12, 13, 5], fill: 'marble' },
    { path: [[-9, -58, 38], [-29, -58, 37], [-50, -40, 30]], r: [14, 13, 5], zones: [{ from: 0.34, fill: 'dark', teeth: 2, bite: 0.35 }] },
    // The cheeks: one plump dark lobe at the height of the eyes, and the white cheek's own round tuft under it.
    { path: [[51, 8, -8], [73, 4, -13], [89, 5, -18]], r: [19, 16, 8.5], pair: true },
    { path: [[45, 28, 17], [59, 31, 9], [71, 35, -2]], r: [14, 13, 7], fill: 'white', pair: true },
    // The nape: a soft fold behind them.
    { path: [[30, 15, -42], [39, 26, -51], [43, 34, -55]], r: [19, 14, 7.5], pair: true },
  ],
  // Smooth but for its lobes. phy's decision: the fur at the sides stays, since without it the whole face is out of balance.
  fur: { head: false, body: { len: 0.7, r: 1.3 } },
  neck: { // A cloud of a ruff: round lobes, the widest in front.
    fill: 'white', trim: { fill: 'marble', width: 6 }, c: [0, 72, 2], r: [62, 38, 45], skirt: 0.6, flare: 0, spread: 0.05,
    hem: { line: [[0, 111], [16, 109], [27, 100, 1], [38, 106], [52, 103], [63, 93, 1], [76, 99], [92, 97], [104, 87, 1], [118, 94], [134, 92], [146, 84, 1], [160, 92], [180, 92]], sym: true },
  },
  arms: { r: [10, 12.5], zones: [{ from: 0.78, fill: 'white', teeth: 3, bite: 0.3 }], L: { fill: 'marble', zones: [{ from: 0.5, fill: 'white', teeth: 3 }] } },
  legs: { foot: 'white', zones: [{ from: 0.75, fill: 'white', teeth: 3 }], L: { foot: 'fur', zones: [] } },
  // The forepaws rest between the hind feet, which point at us at either side, as in examples/sketch.jpg.
  // The shoulder is far out because a seated foreleg is drawn in under the chest: it ends up at 43, so raised arms start at the ruff's sides.
  sit: { shoulder: [130, 70, 10], elbow: [31, 95, 32], hand: [17, 119, 46], knee: [46, 109, 18], ankle: [50, 117, 32], foot: { c: [51, 117, 38], r: [20, 17, 15] } },
  standing: { shoulder: [41, 70, 4], elbow: [50, 92, 8], hand: [53, 115, 14] },
  tail: { // Dark, marble, cream, and marble again under the white tip, as in ref.png.
    path: [[0, 0, 0], [42, 1, -10], [84, -16, -12], [106, -60, -8], [105, -110, -4], [92, -172, 0]], r: [10, 25, 35, 35, 28, 2],
    fill: 'crumb', zones: [{ from: 0.46, fill: 'marble', teeth: 5, grow: 2 }, { from: 0.61, fill: 'cream', teeth: 4, grow: 3 }, { from: 0.84, fill: 'marble', teeth: 4, grow: 3 }, { from: 0.92, fill: 'white', teeth: 3, grow: 3 }],
    plume: { from: 0.56, to: 0.86, rings: 2, n: 4, len: 0.6, r: 1.6 },
    tufts: [
      { t: 0.5, to: [32, -20, 0], r: 18, fill: 'marble' }, { t: 0.7, to: [30, -30, 0], r: 18, fill: 'cream' },
      { t: 0.8, to: [25, -34, 0], r: 16, fill: 'cream' }, { t: 0.7, to: [-28, -20, 0], r: 17, fill: 'cream' },
    ],
  },
  // The two round tufts at either side of the ruff.
  extras: [
    { on: 'body', path: [[46, 66, 0], [64, 64, -2], [78, 61, -4]], r: [14, 11, 5.5], fill: 'white', pair: true, key: 28 },
    { on: 'body', path: [[48, 80, 0], [62, 82, -2], [73, 83, -4]], r: [13, 10, 5], fill: 'white', pair: true, key: 27 },
  ],
});
