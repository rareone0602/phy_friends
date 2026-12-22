/*
 * phy, a tuxedo eevee, the host. Colors from examples/icon.png, markings from examples/ref.png and, for the body,
 * examples/front.png, walking.png and curled-happy.png: a white blaze, tall ears whose dark tips fold outward under a
 * pale streak, a crest of two locks with a pale band each, a pale belly, and a coat of cookies and cream: dark crumbs
 * on the ruff and on the big marbled tail, which has a dark cookie with one cream chip for its base.
 * The limbs do not match: phy's left foreleg is pale all the way up and the left hind foot is dark, while the right
 * foreleg is dark down to a white paw and the right hind foot wears a white sock.
 */
PhyFriends.define('phy', {
  palette: {
    fur: '#8c7979', white: '#f5ede6', iris: '#a3b549', glow: '#d3d35c', blush: '#f9c3b2', ink: '#2b1a22',
    dark: '#705d60', inner: '#f9bcaa', marble: '#dabbb1', cream: '#efe2d8', crumb: '#655053',
  },
  // A wide, smooth crown with no fur at its sides, full low cheeks, a chin as round as a bowl, and a cat's short snout.
  head: { r: [84, 67, 74], cheeks: 0.07, cheekY: 0.5, jaw: 0.1, taper: 0.05, flat: 0.28, muzzle: { out: 0.18, w: 0.3, h: 0.24, y: 0.46, blunt: 0.3 } },
  // Tall and round under a soft lid, green over yellow with one white catchlight, as in front.png, walking.png and curled-happy.png.
  eyes: { at: [34.5, 0], size: [22, 36], shape: 'round', lid: 0.06, low: 'glow', split: 0.17, stroke: 'ink', shine: { fill: 'white', at: [-0.17, -0.23], size: [0.32, 0.21] } },
  // The small pink nose of front.png and walking.png, and walking.png's cat mouth.
  nose: { at: [0, 13.5], shape: 'oval', size: [10, 6.5], fill: 'innerShade' },
  mouth: { at: [0, 25.5], ink: 'dark', rest: [[-10.5, -2.5], [-9, 1.4], [-5.4, 3], [-1.8, 1.6], [0, -1.6, 1], [1.8, 1.6], [5.4, 3], [9, 1.4], [10.5, -2.5]] },
  blush: { at: [56, 27], size: [25, 13], tilt: -8 },
  marks: [
    // The blaze and the muzzle, whose cheeks end in scallops of fur.
    // It goes just past the chin: with less, fur shows there when the head tips back, and with more, white shows from behind.
    { half: [[0, -40, 1], [4, -25], [12, -5], [24, 12], [43, 17], [56, 11, 1], [68, 15], [80, 16], [82, 26], [73, 36], [58, 46], [0, 57]], fill: 'white' },
    // The pale belly, as in curled-happy.png.
    { on: 'body', half: [[0, 60], [20, 74], [27, 92, 1], [23, 97], [28, 107, 1], [23, 112], [24, 121, 1], [14, 129], [0, 132]], fill: 'white' },
    // Cookie crumbs, no two alike. On the ruff, as in icon.png: a big one, two dots beside it and a triangle under it,
    { on: 'neck', at: [-18, 73], points: [[-9, -6, 1], [1, -10, 1], [9, -4, 1], [8, 7, 1], [-4, 10, 1]], fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [7, 77], size: [5, 5], fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [15, 71], size: [4.5, 4.5], fill: 'crumb' },
    { on: 'neck', at: [-4, 88], points: [[-8, -4, 1], [5, -6, 1], [1, 5, 1]], fill: 'crumb' },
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
    at: [47, -55], tip: [87, -141], w: 68, face: 14, round: 0.92, fill: 'fur', inner: 'inner', inset: 0.34,
    fluff: { fill: 'innerShade', inset: 0.34, to: 0.36, teeth: 0 },
    zones: [{ from: 0.68, fill: 'dark' }],
    tufts: [
      { t: 0.22, x: -0.62, to: [23, -10], r: 11, fill: 'fur' }, { t: 0.06, x: -0.5, to: [21, -3], r: 10, fill: 'fur' },
      { t: 0.74, x: 0.75, to: [16, 17], r: 11, fill: 'dark' }, { t: 0.88, x: 0.3, to: [31, 5], r: 13, fill: 'dark' },
      { t: 0.64, x: -0.9, to: [-13, 25], r: 4.2, fill: 'marble' }, { t: 0.64, x: -0.9, to: [6, -9], r: 4.2, fill: 'marble' }, // The pale streak.
    ],
  },
  tufts: [
    // The crest: a pale lock, the dark one over it, and a lock of the fur that rises into the dark.
    { path: [[-13, -77, 16], [-23, -91, 14], [-37, -108, 13]], r: [16, 11, 1.5], fill: 'marble' },
    { path: [[8, -70, 12], [-4, -90, 13], [-33, -107, 15]], r: [23, 15, 1.5], fill: 'dark' },
    { path: [[23, -57, 20], [9, -73, 20], [-14, -86, 20]], r: [22, 14, 1.5] },
    { path: [[-20, -62, 34], [-44, -66, 34], [-66, -38, 36]], r: [10, 11, 1.5], fill: 'marble' },
    { path: [[-13, -58, 31], [-34, -58, 36], [-60, -36, 40]], r: [13, 11, 1.5], zones: [{ from: 0.3, fill: 'dark', teeth: 2, bite: 0.7 }] },
    // The cheeks: a round dark lobe, a small one under it, and the white cheek's own.
    { path: [[70, 2, -8], [90, 0, -16], [103, 7, -26]], r: [17, 13, 4.5], pair: true },
    { path: [[68, 18, -14], [84, 24, -20], [94, 32, -28]], r: [13, 9, 1.5], pair: true },
    { path: [[58, 31, 16], [73, 39, 8], [86, 45, 0]], r: [14, 10, 4.2], fill: 'white', pair: true },
  ],
  // Smooth but for the nape: every picture has a sleek crown and cheeks with lobes of their own.
  fur: { head: [{ y: 14, n: 2, len: 14, r: 13, from: 118, down: 0.4 }, { y: 32, n: 3, len: 14, r: 12, from: 124, down: 0.6 }] },
  neck: { fill: 'white', trim: { fill: 'marble', width: 6 }, hem: { n: 7, front: 107, back: 92, depth: 13 }, r: [58, 24, 42], flare: 7, spread: 0.16 },
  arms: { r: [10, 12.5], zones: [{ from: 0.78, fill: 'white', teeth: 3, bite: 0.3 }], L: { fill: 'marble', zones: [{ from: 0.5, fill: 'white', teeth: 3 }] } },
  legs: { foot: 'white', zones: [{ from: 0.75, fill: 'white', teeth: 3 }], L: { foot: 'fur', zones: [] } },
  // The forepaws rest between the hind feet, which point at us at either side, as in examples/sketch.jpg.
  // The shoulder is far out because a seated foreleg is drawn in under the chest: it ends up at 43, so raised arms start at the ruff's sides.
  sit: { shoulder: [130, 70, 10], elbow: [31, 95, 32], hand: [17, 119, 46], knee: [46, 109, 18], ankle: [50, 117, 32], foot: { c: [51, 118, 38], r: [18, 15, 14] } },
  standing: { shoulder: [41, 70, 4], elbow: [50, 92, 8], hand: [53, 115, 14] },
  tail: { // Dark, marble, cream, and marble again under the white tip, as in ref.png.
    path: [[0, 0, 0], [42, 1, -10], [84, -16, -12], [106, -60, -8], [105, -110, -4], [92, -172, 0]], r: [10, 25, 35, 35, 28, 2],
    fill: 'crumb', zones: [{ from: 0.46, fill: 'marble', teeth: 5, grow: 2 }, { from: 0.61, fill: 'cream', teeth: 4, grow: 3 }, { from: 0.84, fill: 'marble', teeth: 4, grow: 3 }, { from: 0.92, fill: 'white', teeth: 3, grow: 3 }],
    plume: { from: 0.56, to: 0.86, rings: 2, n: 4, len: 0.8, r: 1.4 },
    tufts: [
      { t: 0.5, to: [38, -24, 0], r: 16, fill: 'marble' }, { t: 0.7, to: [36, -36, 0], r: 16, fill: 'cream' },
      { t: 0.8, to: [30, -40, 0], r: 14, fill: 'cream' }, { t: 0.7, to: [-34, -24, 0], r: 15, fill: 'cream' },
    ],
  },
  // The two points of fur at either side of the ruff.
  extras: [
    { on: 'body', path: [[46, 66, 0], [62, 63, -2], [77, 58, -4]], r: [13, 9, 2], fill: 'white', pair: true, key: 28 },
    { on: 'body', path: [[48, 78, 0], [62, 80, -2], [75, 82, -4]], r: [13, 8, 2], fill: 'white', pair: true, key: 27 },
  ],
});
