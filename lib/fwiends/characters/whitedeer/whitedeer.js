/*
 * WhiteDeer, an ocean deer. Color standard: the flat fills of examples/IMG_8961.PNG, with the pale blues
 * deepened by one step together so that they hold on paper.
 * Owner's wish: he wears the white sailor suit and the sailor hat with its gold anchor; no paintbrush.
 */
PhyFriends.define('whitedeer', {
  palette: {
    fur: '#b6dcf4', white: '#e7edf7', iris: '#42a8f0', blush: '#f6bcc4',
    glow: '#7ee2fa', antler: '#3c8af7', inner: '#7ccbf4', paw: '#7cc0f1', spot: '#93cbf4',
    navy: '#365daa', scarf: '#1f3873', gold: '#e0b440',
  },
  eyes: { at: [34, 6], size: [16, 35], fill: 'iris', low: 'glow', split: 0.1 },
  blush: { at: [57, 29], tilt: 8 },
  marks: [
    // The white face, parted by a blaze of fur that narrows to the nose, and the spot over his left eye, on its edge.
    { half: [[3, 19, 1], [7, -6], [13, -28], [30, -40], [52, -34], [71, -12], [78, 9], [77.5, 24], [63.5, 40], [49, 49.5], [0, 61.4]], fill: 'white' },
    // The fringe, swept over his right brow; it stops short of the blaze, so that the white parts the two.
    { points: [[-80, -76], [-14, -76], [-14, -46, 1], [-17, -30], [-22, -15, 1], [-31, -25], [-47, -30, 1], [-52, -20], [-61, -5, 1], [-69, -18], [-88, -30]], fill: 'fur' },
    { shape: 'oval', at: [39, -37], size: [27, 14], tilt: -8, fill: 'spot' },
    // The pink pads of his palms, and the cleft of each hoof.
    { on: 'hand', when: 'sit', shape: 'oval', at: [22, 119], size: [12, 9], fill: 'blush' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [14.5, 111], size: [5, 5.5], fill: 'blush' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [22, 109], size: [5, 5.5], fill: 'blush' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [29.5, 111], size: [5, 5.5], fill: 'blush' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [55, 125], size: [6, 15], fill: 'pawShade' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [22, 180], size: [6, 13], fill: 'pawShade' },
    // The underside of the shirt, below its hem.
    { on: 'body', half: [[0, 116], [66, 112], [66, 146], [0, 156]], fill: 'navy' },
    // The anchor on the hat.
    { on: 'badge', shape: 'ring', at: [-19, -98], size: [6.5, 6.5], width: 2.8, fill: 'gold' },
    { on: 'badge', shape: 'line', at: [-19, -87], points: [[0, -7], [0, 10]], width: 3.4, fill: 'gold' },
    { on: 'badge', shape: 'line', at: [-19, -87], points: [[-5, -3], [5, -3]], width: 3, fill: 'gold' },
    { on: 'badge', shape: 'line', at: [-19, -87], points: [[-10, 2], [-6.5, 8.5], [0, 11], [6.5, 8.5], [10, 2]], width: 3.4, fill: 'gold' },
  ],
  // Broad leaves, tipped well out, with a tuft of fur in his left one.
  ears: {
    at: [62, -38], tip: [126, -107], w: 72, face: 8, round: 0.7, waist: 0.5, fill: 'fur', inner: 'inner', inset: 0.3,
    L: { fluff: { fill: 'fur', to: 0.3 } },
  },
  tufts: [
    { path: [[72, -6, -10], [90, -2, -10], [107, 9, -10]], r: [15, 9, 1.2], pair: true },
    { path: [[70, 20, -8], [86, 27, -8], [101, 41, -8]], r: [15, 9, 1.2], pair: true },
  ],
  horns: [
    // Each antler is a beam that leans out and up, with a tine low on its outside and a fork on its inside at the top.
    // Their keys, and the hat's, place them under the ears (107), so that the near ear stands before the hat in profile.
    { path: [[43, -86, -8], [54, -110, -10], [50, -156, -12]], r: [8.5, 8.5, 7.5], fill: 'antler', pair: true, key: 106.1 },
    { path: [[50, -98, -10], [70, -110, -12], [82, -132, -15]], r: [7.5, 7.5, 6.5], fill: 'antler', pair: true, key: 106.1 },
    { path: [[54, -120, -10], [38, -130, -6], [28, -147, -4]], r: [7, 7, 6], fill: 'antler', pair: true, key: 106.1 },
  ],
  // The sailor collar, open in a V over his chest and square on his back.
  // Its ball is as tall as the collar is long, or the stripe would break where it goes round the side.
  neck: {
    fill: 'navy', r: [40, 40, 34], top: { line: [[0, 80, 1], [34, 58], [90, 40], [180, 40]], sym: true },
    hem: { line: [[0, 95, 1], [42, 77], [95, 73], [130, 92, 1], [180, 94]], sym: true },
    bands: [{ from: { line: [[0, 86, 1], [42, 69], [95, 65], [128, 84, 1], [180, 86]], sym: true }, to: { line: [[0, 89.5, 1], [42, 72], [95, 68], [129, 88, 1], [180, 90]], sym: true }, fill: 'white' }],
  },
  body: { fill: 'fur' },
  // The long shirt, open at the neck, with a navy stripe over its navy hem.
  coat: {
    fill: 'white', proud: 7, skirt: 1, top: { line: [[0, 88, 1], [38, 68], [95, 57], [180, 57]], sym: true }, hem: { line: [[0, 135.5], [90, 130], [180, 134.5]], sym: true },
    bands: [
      { from: { line: [[0, 118], [90, 113], [180, 117]], sym: true }, to: { line: [[0, 121], [90, 116], [180, 120]], sym: true }, fill: 'navy' },
      { from: { line: [[0, 124.5], [90, 119.5], [180, 123.5]], sym: true }, to: { line: [[0, 135.5], [90, 130], [180, 134.5]], sym: true }, fill: 'navy' },
    ],
  },
  arms: { fill: 'white', r: [12.5, 13, 12.5], zones: [{ from: 0.4, to: 0.6, fill: 'navy', grow: 1.5 }, { from: 0.46, to: 0.51, fill: 'white', grow: 1.7 }, { from: 0.6, fill: 'fur' }], hand: 'paw' },
  sit: { shoulder: [33, 71, 6], elbow: [29, 90, 30], hand: [22, 114, 46], knee: [44, 110, 22], ankle: [51, 114, 36], foot: { c: [55, 116, 42], r: [18, 16, 14] } },
  legs: { zones: [{ from: 0.55, fill: 'paw' }] },
  // A deer's short flag: pale blue above, with a white underside that ends in tufts.
  tail: {
    fill: 'fur', path: [[0, 0, 0], [30, 2, -14], [58, -10, -20], [74, -48, -16]], r: [9, 14, 14, 2],
    tufts: [
      { t: 0.3, to: [26, 16, -2], r: 18, fill: 'white' }, { t: 0.5, to: [33, 7, -2], r: 18, fill: 'white' },
      { t: 0.68, to: [30, -9, -2], r: 17, fill: 'white' }, { t: 0.84, to: [15, -27, -2], r: 11, fill: 'white' },
    ],
  },
  extras: [
    // The hat: a dome of cloth laid over a ball that is not drawn, with a ribbon round its foot; the anchor is on the ball.
    { on: 'head', name: 'dome', at: [-3, -68, 0], r: [64, 45, 62], tilt: -9 },
    { on: 'head', name: 'hat', wrap: 'dome', hem: -57, proud: 0, key: 106.4, fill: 'white', bands: [{ from: -65, to: -57, fill: 'scarf' }] },
    { on: 'head', name: 'badge', at: [-3, -68, 0], r: [64, 45, 62], tilt: -9, key: 106.5 },
    // The ribbon's two ends, beside his left ear.
    { on: 'head', path: [[60, -68, 10], [70, -44, 14], [71, -14, 18]], r: [2.5, 4, 4.5], fill: 'scarf', step: 1 },
    { on: 'head', path: [[60, -68, 6], [78, -48, 8], [86, -20, 10]], r: [2.5, 4, 4.5], fill: 'scarf', step: 1 },
    // The fur in the shirt's neckline, over the shoulders and under the collar, and the neckerchief.
    { on: 'body', at: [0, 66, 35], points: [[-20, -7, 1], [20, -7, 1], [0, 19, 1]], fill: 'fur', key: 29 },
    { on: 'body', path: [[0, 94, 42], [-5, 103, 47], [-9, 117, 49]], r: [3, 5.5, 1.2], fill: 'scarf', step: 1 },
    { on: 'body', path: [[0, 94, 42], [5, 102, 47], [10, 113, 49]], r: [3, 5.5, 1.2], fill: 'scarf', step: 1 },
    { on: 'body', at: [0, 93, 44], r: [6, 5, 5], fill: 'scarf', step: 2 },
  ],
});
