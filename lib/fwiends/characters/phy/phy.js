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
  // A small cat's head, half as wide again as it is high, on the house's two parts. phy's decision: slimmer than the house's.
  head: { c: [0, -14, 0], r: [73, 58, 62] },
  // Green over yellow, as in every picture with open eyes.
  eyes: { at: [30.5, 1], size: [15, 33], low: 'glow', split: 0.24, stroke: 'ink' },
  mouth: { at: [0, 23], ink: 'dark' },
  blush: { at: [47, 23], size: [21, 12.5], tilt: -8 },
  marks: [
    // The blaze, a narrow peak that widens into soft cheeks. They go on round the side, under their tufts.
    // It goes just past the chin: with less, fur shows there when the head tips back, and with more, white shows from behind.
    { half: [[0, -39, 1], [3.5, -24], [9.5, -7], [20, 9], [34, 14], [46, 11], [57, 11], [64, 14], [66, 20], [63, 26], [58, 31], [50, 37], [34, 42], [0, 46]], fill: 'white' },
    // The pale belly, as in curled-happy.png.
    { on: 'body', half: [[0, 60], [20, 74], [27, 92, 1], [23, 97], [28, 107, 1], [23, 112], [24, 121, 1], [14, 129], [0, 132]], fill: 'white' },
    // Cookie crumbs, no two alike. On the ruff, as in icon.png: a big one, two dots beside it and a triangle under it,
    { on: 'neck', at: [-15, 71], points: [[-9, -5, 1], [2, -10, 1], [9, -3, 1], [6, 8, 1], [-4, 10, 1]], fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [4, 73], size: [5, 5], fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [11, 68], size: [4.5, 4.5], fill: 'crumb' },
    { on: 'neck', at: [0, 85], points: [[-7, -4, 1], [6, -5, 1], [0, 5, 1]], fill: 'crumb' },
    // and more round its sides.
    { on: 'neck', at: [19, 79], points: [[-5, -3, 1], [2, -5, 1], [5, 2, 1], [-1, 5, 1]], fill: 'crumb' },
    { on: 'neck', at: [26, 64], points: [[-5, -5, 1], [4, -6, 1], [5, 4, 1], [-3, 6, 1]], fill: 'crumb' },
    { on: 'neck', at: [-28, 78], points: [[-4, -7, 1], [3, -5, 1], [5, 5, 1], [-3, 7, 1]], fill: 'crumb' },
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
    at: [40, -42], tip: [78, -140], w: 74, face: 14, round: 0.6, crisp: 0, waist: 0.12, fill: 'fur', inner: 'inner', inset: 0.3,
    fluff: { fill: 'innerShade', inset: 0.3, to: 0.34, teeth: 0 },
    zones: [{ from: 0.68, fill: 'dark' }],
    tufts: [
      // Two round lobes of fur that reach into the pink from its lower edge.
      { t: 0.32, x: -0.52, to: [17, -5], r: 14, fill: 'fur' }, { t: 0.13, x: -0.45, to: [16, 1], r: 12, fill: 'fur' }, { t: 0.22, x: -0.75, to: [3, 0], r: 11, fill: 'fur' },
      // The tip folds outward in two round lobes, under a pale streak.
      { t: 0.86, x: 0.3, to: [28, -4], r: 14, fill: 'dark' }, { t: 0.72, x: 0.7, to: [18, 14], r: 12, fill: 'dark' },
      { t: 0.66, x: -0.82, to: [-11, 22], r: 5, fill: 'marble' }, { t: 0.66, x: -0.82, to: [9, -14], r: 5, fill: 'marble' },
    ],
  },
  tufts: [
    // The crest: a round lock that stands and one that lies over the right temple, each dark over a pale edge. The two
    // of a pair share a root, so that they change sides together and the pale one never shows whole.
    { path: [[4, -58, 0], [-8, -77, 2], [-30, -94, 4]], r: [22, 18, 5], fill: 'marble' },
    { path: [[4, -58, 0], [2, -77, 2], [-19, -94, 4]], r: [26, 20, 6], fill: 'dark' },
    { path: [[12, -48, 14], [10, -60, 14], [3, -70, 12]], r: [28, 20, 9] },
    { path: [[-9, -50, 34], [-32, -56, 30], [-54, -39, 22]], r: [11, 12, 4.5], fill: 'marble' },
    { path: [[-9, -50, 34], [-27, -50, 33], [-47, -33, 26]], r: [13, 12, 4.5], zones: [{ from: 0.34, fill: 'dark', teeth: 2, bite: 0.35 }] },
    // The cheeks: one plump dark lobe at the height of the eyes, and the white cheek's own round tuft under it.
    { path: [[55, -3, -8], [73, -4, -14], [87, 2, -20]], r: [13, 11, 6], pair: true },
    { path: [[55, 14, -16], [73, 17, -22], [88, 24, -28]], r: [13, 11, 6], pair: true },
    { path: [[42, 26, -16], [58, 33, -22], [71, 41, -28]], r: [13, 10, 5.5], pair: true },
    { path: [[47, 23, 14], [59, 24, 7], [70, 27, -2]], r: [11.5, 10, 6.5], fill: 'white', pair: true },
    // The nape: a soft fold behind them.
    { path: [[28, 8, -36], [36, 19, -44], [40, 27, -48]], r: [17, 13, 7], pair: true },
  ],
  // Smooth but for its lobes. phy's decision: the fur at the sides stays, since without it the whole face is out of balance.
  fur: { head: false },
  neck: { // A cloud of a ruff: round lobes, the widest in front.
    fill: 'white', trim: { fill: 'marble', width: 6 }, c: [0, 64, 3], r: [43, 32, 37], skirt: 0.6, flare: 0, spread: 0.05,
    hem: { line: [[0, 100], [16, 98], [27, 90, 1], [38, 96], [52, 93], [63, 84, 1], [76, 90], [92, 88], [104, 79, 1], [118, 86], [134, 84], [146, 76, 1], [160, 84], [180, 84]], sym: true },
  },
  arms: { r: [9.5, 11.5], paw: [12, 10.6, 12.6], zones: [{ from: 0.78, fill: 'white', teeth: 3, bite: 0.3 }], L: { fill: 'marble', zones: [{ from: 0.5, fill: 'white', teeth: 3 }] } },
  legs: { foot: 'white', zones: [{ from: 0.75, fill: 'white', teeth: 3 }], L: { foot: 'fur', zones: [] } },
  // The forepaws rest between the hind feet, which point at us at either side, as in examples/sketch.jpg.
  // The shoulder is far out because a seated foreleg is drawn in under the chest: it ends up at 43, so raised arms start at the ruff's sides.
  sit: { shoulder: [130, 70, 10], elbow: [31, 95, 32], hand: [18, 120, 44], knee: [46, 109, 18], ankle: [50, 117, 32], foot: { c: [52, 118, 38], r: [20, 15.5, 15] } },
  standing: { shoulder: [41, 70, 4], elbow: [50, 92, 8], hand: [53, 115, 14] },
  tail: { // Dark, marble, cream, and marble again under the white tip, as in ref.png.
    path: [[0, -6, 0], [42, -6, -12], [84, -24, -14], [107, -66, -10], [101, -110, -4], [70, -142, 0]], r: [10, 25, 36, 38, 30, 2],
    fill: 'crumb', zones: [{ from: 0.46, fill: 'marble', teeth: 5, grow: 2 }, { from: 0.61, fill: 'cream', teeth: 4, grow: 3 }, { from: 0.84, fill: 'marble', teeth: 4, grow: 3 }, { from: 0.92, fill: 'white', teeth: 3, grow: 3 }],
    plume: false, // One smooth round, as in every picture, but for the tufts below.
    tufts: [
      { t: 0.5, to: [32, -20, 0], r: 18, fill: 'marble' }, { t: 0.7, to: [30, -30, 0], r: 18, fill: 'cream' },
      { t: 0.8, to: [25, -34, 0], r: 16, fill: 'cream' }, { t: 0.7, to: [-28, -20, 0], r: 17, fill: 'cream' },
    ],
  },
  // The two round tufts at either side of the ruff.
  extras: [
    { on: 'body', path: [[34, 58, 2], [48, 56, 0], [60, 54, -2]], r: [11, 9, 4.5], fill: 'white', pair: true, key: 28 },
    { on: 'body', path: [[34, 69, 2], [46, 71, 0], [56, 74, -2]], r: [10.5, 8, 4], fill: 'white', pair: true, key: 27 },
  ],
});
