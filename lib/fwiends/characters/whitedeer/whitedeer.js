/*
 * WhiteDeer, an ocean deer. Color standard: the flat fills of examples/IMG_8961.PNG, with the pale blues
 * deepened by one step together so that they hold on paper.
 * Owner's wish: he wears the white sailor suit and the sailor hat with its gold anchor; no paintbrush.
 */
PhyFriends.define('whitedeer', {
  palette: {
    fur: '#b6dcf4', white: '#eaeef7', iris: '#48b0f4', blush: '#f6bcc4',
    glow: '#7ee2fa', antler: '#3c8af7', inner: '#7ccbf4', paw: '#7cc0f1', spot: '#93cbf4',
    navy: '#365daa', scarf: '#1a326d', gold: '#e0b440',
  },
  eyes: { at: [34, 6], size: [16, 35], fill: 'iris', low: 'glow', split: 0.1 },
  blush: { at: [57, 29], tilt: 8 },
  marks: [
    // The white face, parted by a blaze of fur that narrows to the nose, and the spot over his left eye, on its edge.
    { half: [[0, 23, 1], [6, -4], [13, -28], [30, -40], [52, -34], [71, -12], [78, 9], [77.5, 24], [61, 40], [36, 50], [0, 54]], fill: 'white' },
    // The fringe, one broad lock swept over his right brow; it stops short of the blaze, so that the white parts the two.
    { points: [[-88, -76], [-15, -76], [-15, -46, 1], [-18, -32], [-24, -18, 1], [-40, -28], [-60, -31, 1], [-66, -21], [-74, -9, 1], [-84, -20], [-96, -30]], fill: 'fur' },
    { shape: 'oval', at: [39, -37], size: [27, 14], tilt: -8, fill: 'spot' },
    // The pink pads of his palms, and the cleft of each hoof.
    { on: 'hand', when: 'sit', shape: 'oval', at: [24, 119], size: [12, 9], fill: 'blush' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [16.5, 111], size: [5, 5.5], fill: 'blush' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [24, 109], size: [5, 5.5], fill: 'blush' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [31.5, 111], size: [5, 5.5], fill: 'blush' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [55, 125], size: [6, 15], fill: 'pawShade' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [22, 180], size: [6, 13], fill: 'pawShade' },
    // Seated, his foot below the hem of the shirt is in the navy too.
    { on: 'body', when: 'sit', half: [[0, 112], [66, 110], [66, 146], [0, 156]], fill: 'navy' },
    // The hat's ribbon: two forked ends that flutter before his left ear, drawn as seen from that side.
    { on: 'side', turn: 60, points: [[10.4, -76, 1], [23.5, -76, 1], [33.4, -58], [35.5, -42], [40.6, -22, 1], [31.4, -25, 1], [22.7, -14, 1], [17.7, -38], [16.1, -56]], fill: 'scarf' },
    { on: 'side', turn: 60, points: [[8.5, -75, 1], [20.5, -76, 1], [12.3, -54], [4.6, -30], [6, -2, 1], [-3.8, -7, 1], [-13.3, 2, 1], [-12.1, -30], [-2.7, -54]], fill: 'scarf' },
    // The anchor on the hat.
    { on: 'badge', shape: 'ring', at: [-19, -98], size: [6.5, 6.5], width: 2.8, fill: 'gold' },
    { on: 'badge', shape: 'line', at: [-19, -87], points: [[0, -7], [0, 10]], width: 3.4, fill: 'gold' },
    { on: 'badge', shape: 'line', at: [-19, -87], points: [[-5, -3], [5, -3]], width: 3, fill: 'gold' },
    { on: 'badge', shape: 'line', at: [-19, -87], points: [[-10, 2], [-6.5, 8.5], [0, 11], [6.5, 8.5], [10, 2]], width: 3.4, fill: 'gold' },
  ],
  // Broad leaves, tipped well out, with a tuft of fur in his left one.
  ears: {
    at: [62, -42], tip: [120, -110], w: 88, face: 8, round: 0.62, waist: 0.5, fill: 'fur', inner: 'inner', inset: 0.32,
    L: { fluff: { fill: 'fur', to: 0.3 } },
  },
  tufts: [
    { path: [[70, -8, -8], [92, -4, -8], [112, 8, -8]], r: [18, 12, 1.2], pair: true },
    { path: [[68, 18, -8], [88, 25, -8], [106, 41, -8]], r: [18, 12, 1.2], pair: true },
  ],
  horns: [
    // Each antler is a beam that leans out and up, with a tine low on its outside and a fork on its inside at the top.
    // Their keys, and the hat's, place them under the ears (107), so that the near ear stands before the hat in profile.
    { path: [[47, -97, -10], [54, -114, -10], [51, -154, -12]], r: [9.2, 9.2, 8.2], fill: 'antler', pair: true, key: 106.1 },
    { path: [[50, -98, -10], [70, -110, -12], [83, -132, -15]], r: [8.2, 8.2, 7.2], fill: 'antler', pair: true, key: 106.1 },
    { path: [[54, -120, -10], [38, -130, -6], [28, -145, -4]], r: [7.8, 7.8, 6.8], fill: 'antler', pair: true, key: 106.1 },
  ],
  // The sailor collar, open in a V over his chest and square on his back.
  // Its ball is as tall as the collar is long, or the stripe would break where it goes round the side.
  neck: {
    fill: 'navy', r: [40, 40, 34], top: 36,
    hem: { line: [[0, 95, 1], [42, 77], [95, 73], [130, 92, 1], [180, 94]], sym: true },
    bands: [
      { from: 36, to: { line: [[0, 80, 1], [34, 58], [90, 40], [180, 40]], sym: true }, fill: 'fur' }, // The neck, bare in the V.
      { from: { line: [[0, 86, 1], [42, 69], [95, 65], [128, 84, 1], [180, 86]], sym: true }, to: { line: [[0, 89.5, 1], [42, 72], [95, 68], [129, 88, 1], [180, 90]], sym: true }, fill: 'white' },
    ],
  },
  body: { fill: 'fur' },
  // The long shirt, with a navy stripe over its navy hem. The hem ends above the foot of the body (131.5), or its edge is
  // lost from the side; the body's own navy goes on below it.
  coat: {
    fill: 'white', proud: 5, skirt: 0.62, hem: 131,
    bands: [{ from: 114.5, to: 117.5, fill: 'navy' }, { from: 121, to: 131, fill: 'navy' }],
  },
  arms: { fill: 'white', r: [12.5, 13, 12.5], zones: [{ from: 0.4, to: 0.6, fill: 'navy', grow: 1.5 }, { from: 0.46, to: 0.51, fill: 'white', grow: 1.7 }, { from: 0.6, fill: 'fur' }, { from: 0.86, fill: 'paw' }] },
  // A tucked foreleg draws its shoulder in by four fifths, so it is set far out, and low, to leave the collar clear when he waves.
  sit: { shoulder: [62, 82, 6], elbow: [29, 90, 30], hand: [24, 114, 46], knee: [44, 110, 22], ankle: [51, 114, 36], foot: { c: [55, 116, 42], r: [18, 16, 14] } },
  legs: { zones: [{ from: 0.55, fill: 'paw' }] },
  // A deer's short flag, clear of his left hip: pale blue along the top, and shaggy white below and round the outside.
  tail: {
    fill: 'white', path: [[0, 0, 0], [30, 4, -12], [56, -8, -16], [66, -52, -12]], r: [9, 17, 18, 2],
    tufts: [{ t: 0.1, to: [44, -20, 4], r: 15, fill: 'fur', over: true }, { t: 0.3, to: [42, -46, 4], r: 15, fill: 'fur', over: true },
      { t: 0.35, to: [39, -14, 4], r: 13, fill: 'fur', over: true }],
  },
  extras: [
    // The hat: a dome of cloth laid over a ball that is not drawn, with a ribbon round its foot; the anchor is on the ball.
    { on: 'head', name: 'dome', at: [-3, -68, 0], r: [65, 50, 63], tilt: -9 },
    { on: 'head', name: 'hat', wrap: 'dome', hem: -57, proud: 0, key: 106.4, fill: 'white', bands: [{ from: -65, to: -57, fill: 'scarf' }] },
    { on: 'head', name: 'badge', at: [-3, -68, 0], r: [65, 50, 63], tilt: -9, key: 106.5 },
    // What the ribbon's ends lie on: a ball just round the head, not drawn, so that they follow its side in a turn.
    { on: 'head', name: 'side', at: [0, -19, 0], r: [88, 78, 78], key: 106.6 },
    // The neckerchief: a knot at the collar's point and two ends that part below it.
    { on: 'body', path: [[0, 95, 43], [-5, 103, 46], [-11, 115, 45]], r: [4, 6.5, 1.2], fill: 'scarf', step: 1 },
    { on: 'body', path: [[0, 95, 43], [5, 102, 46], [12, 112, 45]], r: [4, 6.5, 1.2], fill: 'scarf', step: 1 },
    { on: 'body', at: [0, 93, 44], r: [6.5, 5.5, 5], fill: 'scarf', step: 2 },
  ],
});
