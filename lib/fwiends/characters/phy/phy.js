/*
 * phy, a tuxedo eevee, the host. Colors from examples/icon.png, markings from examples/ref.png and, for the body,
 * examples/front.png, walking.png and curled-happy.png: a white blaze, tall ears whose dark tips fold outward under a
 * pale streak, a crest of two locks with a pale edge each, a pale belly, and a coat of cookies and cream: dark crumbs
 * on the mane and on the big marbled tail, which has a dark cookie with one cream chip for its base.
 * The limbs do not match: phy's left foreleg is pale all the way up and the left hind foot is dark, while the right
 * foreleg is dark down to a white paw and the right hind foot wears a white sock.
 */
PhyFriends.define('phy', {
  palette: {
    fur: '#8c7979', white: '#f5ede6', iris: '#a3b549', glow: '#d3d35c', blush: '#f9c3b2',
    dark: '#705d60', inner: '#f9bcaa', marble: '#dabbb1', cream: '#efe2d8', crumb: '#655053',
  },
  // A small cat's head, half as wide again as it is high, on the house's two parts. phy's decision: slimmer than the house's.
  head: { c: [0, -14, 0], r: [73, 58, 62] },
  // Green over yellow, as in every picture with open eyes. Closed, they stay that green, phy's decision; its shade would be lost on the fur.
  eyes: { at: [30.5, 1], size: [15, 33], low: 'glow', split: 0.24, stroke: 'iris' },
  mouth: { at: [0, 23], ink: 'dark' },
  blush: { at: [47, 23], size: [21, 12.5], tilt: -8 },
  marks: [
    // The blaze, a narrow peak that widens into soft cheeks. They go on round the side, under their tufts.
    // It goes just past the chin: with less, fur shows there when the head tips back, and with more, white shows from behind.
    { half: [[0, -39, 1], [3.5, -24], [9.5, -7], [20, 9], [34, 14], [46, 11], [57, 11], [64, 14], [66, 20], [63, 26], [58, 31], [50, 37], [34, 42], [0, 46]], fill: 'white' },
    // The pale belly, as in curled-happy.png.
    { on: 'body', half: [[0, 60], [20, 74], [27, 92, 1], [23, 97], [28, 107, 1], [23, 112], [24, 121, 1], [14, 129], [0, 132]], fill: 'white' },
    // Cookie crumbs, no two alike. On the bib, as in icon.png: a big one, two dots beside it and a triangle under it,
    { on: 'neck', at: [-17, 72], points: [[-10, -6, 1], [2, -12, 1], [11, -4, 1], [7, 9, 1], [-5, 11, 1]], fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [6, 77], size: [6, 6], fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [14, 70], size: [5, 5], fill: 'crumb' },
    { on: 'neck', at: [2, 92], points: [[-8, -5, 1], [7, -6, 1], [0, 6, 1]], fill: 'crumb' },
    // more round its sides and its back,
    { on: 'neck', at: [27, 83], points: [[-6, -3, 1], [2, -6, 1], [6, 2, 1], [-1, 6, 1]], fill: 'crumb' },
    { on: 'neck', at: [-39, 82], points: [[-6, -7, 1], [4, -6, 1], [6, 5, 1], [-4, 7, 1]], fill: 'crumb' },
    { on: 'neck', turn: 100, at: [0, 74], points: [[-8, -5, 1], [3, -9, 1], [9, 2, 1], [0, 9, 1], [-8, 5, 1]], fill: 'crumb' },
    { on: 'neck', turn: -124, at: [0, 70], points: [[-7, -6, 1], [6, -7, 1], [8, 5, 1], [-3, 8, 1]], fill: 'crumb' },
    { on: 'neck', turn: 168, at: [0, 74], points: [[-9, -5, 1], [1, -10, 1], [10, -1, 1], [5, 8, 1], [-7, 7, 1]], fill: 'crumb' },
    // and on the lobes: a dark one by the left cheek, as in front.png and walking.png, and one behind on the right.
    { on: 'maneL', t: 0.72, turn: 0, points: [[-9, -8, 1], [6, -9, 1], [10, 4, 1], [-4, 9, 1]], fill: 'crumb' },
    { on: 'scruffR', t: 0.62, turn: -78, points: [[-8, -7, 1], [5, -9, 1], [9, 4, 1], [-3, 9, 1]], fill: 'crumb' },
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
  // An eevee's mane, big and all the way round. phy's decision: phy comes from Eevee, so the mane is fuller than it was.
  neck: { // The white bib in front of its lobes (extras).
    fill: 'white', trim: { fill: 'marble', width: 6 }, c: [0, 65, 4], r: [51, 33, 43], skirt: 0.62, flare: 0, spread: 0.06,
    hem: { line: [[0, 108], [10, 105], [18, 98], [23, 89, 1], [31, 96], [43, 99], [55, 95], [63, 84, 1], [74, 93], [88, 95], [101, 91], [109, 82, 1], [120, 91], [135, 93], [148, 90], [156, 83, 1], [168, 92], [180, 94]], sym: true },
  },
  // An arm wears the mane's cream at its shoulder, which shows only when it is raised: it comes out from between the lobes.
  arms: { fill: 'cream', r: [10, 11.5], paw: [12.6, 11.2, 12.8], zones: [{ from: 0.52, fill: 'fur', teeth: 3 }, { from: 0.8, fill: 'white', teeth: 3, bite: 0.3 }], L: { zones: [{ from: 0.52, fill: 'marble', teeth: 3 }, { from: 0.78, fill: 'white', teeth: 3, bite: 0.3 }] } },
  legs: { foot: 'white', zones: [{ from: 0.75, fill: 'white', teeth: 3 }], L: { foot: 'fur', zones: [] } },
  // The forepaws rest between the hind feet, which point at us at either side, as in examples/sketch.jpg.
  // The shoulder is far out because a seated foreleg is drawn in under the chest: it ends up at 55, so raised arms start at the mane's sides.
  sit: { shoulder: [190, 70, 10], elbow: [31, 95, 32], hand: [18, 120, 44], knee: [46, 109, 18], ankle: [50, 117, 32], foot: { c: [52, 118, 38], r: [20, 15.5, 15] } },
  standing: { shoulder: [54, 70, 6], elbow: [56, 95, 8], hand: [58, 119, 14] },
  tail: { // Dark, marble, cream, and marble again under the white tip, as in ref.png.
    path: [[0, -6, 0], [42, -6, -12], [84, -24, -14], [107, -66, -10], [101, -110, -4], [70, -142, 0]], r: [10, 25, 36, 38, 30, 2],
    fill: 'crumb', zones: [{ from: 0.46, fill: 'marble', teeth: 5, grow: 2 }, { from: 0.65, fill: 'cream', teeth: 4, grow: 3 }, { from: 0.84, fill: 'marble', teeth: 4, grow: 3 }, { from: 0.92, fill: 'white', teeth: 3, grow: 3 }],
    plume: false, // One smooth round, as in every picture, but for the tufts below.
    tufts: [
      { t: 0.5, to: [32, -20, 0], r: 18, fill: 'marble' }, { t: 0.7, to: [30, -30, 0], r: 18, fill: 'cream' },
      { t: 0.8, to: [25, -34, 0], r: 16, fill: 'cream' }, { t: 0.7, to: [-28, -20, 0], r: 17, fill: 'cream' },
    ],
  },
  // The mane behind the bib: two rows of plump lobes all the way round, the lower ones in the gaps of the upper, each cream over a marble edge.
  extras: [
    ...[
      [[[46, 58, 5], [58, 58, 6], [77, 58, 6]], [20, 19, 9.5], 'mane'],
      [[[33, 59, -23], [41, 61, -30], [50, 64, -39]], [20, 18, 9.5]],
      [[[6, 60, -34], [8, 62, -44], [9, 67, -55]], [18, 17, 9]],
      [[[33, 62, 31], [40, 64, 37], [47, 68, 44]], [18, 16, 8]],
      [[[44, 75, 15], [55, 79, 18], [70, 86, 22]], [17, 15, 8]],
      [[[42, 72, -11], [53, 76, -15], [67, 82, -21]], [17, 15, 8]],
      [[[21, 74, -30], [27, 79, -39], [33, 87, -52]], [17, 15, 8], 'scruff'],
      [[[23, 80, 38], [27, 86, 45], [32, 96, 52]], [14, 13, 7]],
    ].flatMap(([path, r, name]) => [
      { on: 'body', path: path.map(([x, y, z]) => [x, y + 4, z]), r, fill: 'marble', pair: true, step: -2 },
      { on: 'body', path, r, name, fill: 'cream', pair: true },
    ]),
  ],
});
