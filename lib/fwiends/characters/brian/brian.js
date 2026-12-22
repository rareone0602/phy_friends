/*
 * Brian, a cream fox in a newsboy cap. Colors from the circles on examples/sheet.png, the color
 * standard; proportions also from the two small standing pictures. The cream and the white are deepened
 * a little so that they hold on paper.
 */
PhyFriends.define('brian', {
  palette: {
    fur: '#fddca8', white: '#f9ebd3', down: '#fdf2de', blush: '#f9ae96', brow: '#d8a271',
    brown: '#8f5526', amber: '#dd8a42', deep: '#2b7fa6', blue: '#57bbde',
    rust: '#c8641d', orange: '#f5801f', pink: '#f0718c', green: '#6fa68a', boot: '#8b6d4c',
  },
  head: { cheeks: 0.07 },
  // His owner asked for his own two colors: his right eye is brown-orange and his left eye blue.
  eyes: { at: [34, 5], size: [17, 36], split: 0.06, R: { fill: 'brown', low: 'amber' }, L: { fill: 'deep', low: 'blue' } },
  blush: { at: [58, 30], size: [24, 13] },
  marks: [
    // The cream runs down the bridge of the nose. The pale cheeks sweep up past the eyes and reach round the side
    // low down, so that the locks of the jaw are pale with cream ones behind them, as on the sheet.
    { half: [[0, 24], [10, 20], [22, 9], [40, 3], [60, -1], [79, -8, 1], [76, 5, 1], [92, 9, 1], [88, 21, 1], [103, 28, 1], [90, 42], [62, 54], [0, 59]], fill: 'white' },
    { shape: 'oval', at: [27, -27], size: [18, 13], tilt: -10, fill: 'brow', pair: true },
    { on: 'body', half: [[0, 48], [28, 60], [31, 88], [20, 114], [0, 127]], fill: 'white', when: 'stand' },
    { on: 'body', half: [[0, 48], [24, 60], [26, 84], [14, 100], [0, 106]], fill: 'white', when: 'sit' }, // Shorter, so that the pale paws rest on cream.
    // Two folds in the bandana.
    { on: 'neck', shape: 'leaf', at: [-20, 78], size: [7, 32], tilt: -60, fill: 'greenShade' },
    { on: 'neck', shape: 'leaf', at: [17, 86], size: [7, 28], tilt: 48, fill: 'greenShade' },
    // The seams between the panels of the cap, and the pink band round its foot.
    ...[30, 90, 150, 210, 270, 330].map((turn) => ({ on: 'cap', shape: 'line', points: [[0, -120], [0, -100], [0, -76]], turn, width: 2.5, fill: 'orangeShade' })),
    ...[0, 60, 120, 180, 240, 300].map((turn) => ({ on: 'cap', shape: 'line', points: [[-37, -66], [0, -66], [37, -66]], turn, width: 5, fill: 'pink' })),
  ],
  // Cream in front and rust behind, as on the sheet: the cup shows its back along the inner edge. The down
  // is a color of its own, so that the head leaves no gray edge on it. The narrow root (waist) keeps the two
  // backs apart behind the cap, and it stands far enough back that a shy tilt does not bring an ear over the cap.
  ears: {
    at: [65, -45, -17], tip: [104, -141, -25], w: 98, face: 50, cup: 1.1, round: 0.3, waist: 0.5, fill: 'fur', back: 'rust',
    fluff: { fill: 'down', inset: 0.24, to: 0.46 },
  },
  tufts: [
    { path: [[76, -4, -12], [92, -5, -18], [107, 2, -22]], r: [14, 9, 2], pair: true },
    { path: [[76, 17, -12], [91, 21, -18], [106, 31, -22]], r: [14, 9, 2], pair: true },
  ],
  neck: { fill: 'green', hem: { line: [[0, 106, 1], [32, 90], [66, 77], [104, 70], [180, 70]], sym: true }, r: [45, 20, 36], spread: 0.1, flare: 0 },
  arms: { zones: [{ from: 0.5, fill: 'white', teeth: 3 }] },
  legs: { zones: [{ from: 0.42, fill: 'boot', grow: 2 }] },
  sit: { hand: [17, 117, 33], elbow: [36, 92, 20], ankle: [46, 116, 36], foot: { c: [50, 116, 46], r: [20, 18, 16] } },
  tail: {
    path: [[0, 0, 0], [36, 0, -26], [72, -12, -38], [100, -46, -38], [121, -104, -30]], r: [9, 22, 31, 26, 2],
    zones: [{ from: 0.5, fill: 'white', teeth: 4 }],
    tufts: [{ t: 0.93, to: [1, -30, 2], r: 12, fill: 'white' }],
  },
  extras: [
    { on: 'body', name: 'end', path: [[5, 66, -40], [20, 82, -48], [33, 104, -48]], r: [7, 13, 2], fill: 'green', pair: true },
    { on: 'body', name: 'knot', at: [0, 66, -43], r: [10, 9, 6], fill: 'green', step: 1 },
    // The cap lies under the near ear (step), and is tipped a little forward.
    { on: 'head', name: 'brim', at: [0, -57, 36], r: [56, 12, 46], fill: 'orange', step: -9.8 },
    { on: 'head', name: 'cap', at: [0, -85, 2], r: [71, 35, 62], tilt: 0.01, lean: -8, fill: 'orange', step: -9.6 },
    { on: 'head', name: 'button', at: [0, -120, 6], r: [10, 6, 10], fill: 'orange', step: -9.7 },
  ],
});
