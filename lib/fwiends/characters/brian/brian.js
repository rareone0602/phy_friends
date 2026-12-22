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
  eyes: { at: [34, 5], size: [18, 37], split: 0.06, R: { fill: 'brown', low: 'amber' }, L: { fill: 'deep', low: 'blue' } },
  blush: { at: [58, 30], size: [24, 13] },
  marks: [
    // The cream runs down the bridge of the nose; the pale cheeks sweep up past the eyes.
    { half: [[0, 24], [10, 20], [22, 9], [40, 3], [58, 0], [76, -7, 1], [72, 10], [84, 18, 1], [78, 30], [92, 42, 1], [78, 54], [57, 64], [0, 72]], fill: 'white' },
    { shape: 'oval', at: [27, -27], size: [18, 13], tilt: -10, fill: 'brow', pair: true },
    { on: 'body', half: [[0, 48], [28, 60], [31, 88], [20, 114], [0, 127]], fill: 'white', when: 'stand' },
    { on: 'body', half: [[0, 48], [24, 60], [26, 84], [14, 100], [0, 106]], fill: 'white', when: 'sit' }, // Shorter, so that the pale paws rest on cream.
    // The seams between the panels of the cap, and the pink band round its foot.
    ...[30, 90, 150, 210, 270, 330].map((turn) => ({ on: 'cap', shape: 'line', points: [[0, -124], [0, -104], [0, -80]], turn, width: 2.5, fill: 'orangeShade' })),
    ...[0, 60, 120, 180, 240, 300].map((turn) => ({ on: 'cap', shape: 'line', points: [[-36, -70], [0, -70], [36, -70]], turn, width: 6, fill: 'pink' })),
  ],
  // Cream in front and rust behind, as on the sheet: the cup shows its back along the inner edge. The down
  // is a color of its own, so that the head leaves no gray edge on it.
  ears: {
    at: [58, -44], tip: [104, -138], w: 80, face: 46, cup: 0.78, round: 0.5, fill: 'fur', back: 'rust',
    fluff: { fill: 'down', inset: 0.3, to: 0.5 },
  },
  tufts: [
    { path: [[78, 2, -6], [92, 3, -8], [103, 11, -8]], r: [14, 10, 2], pair: true },
    { path: [[76, 20, -4], [90, 25, -6], [101, 36, -6]], r: [15, 10, 2], pair: true },
    { path: [[62, 36, 0], [75, 42, -2], [83, 52, -2]], r: [14, 9, 2], fill: 'white', pair: true },
  ],
  neck: { fill: 'green', hem: { line: [[0, 108, 1], [30, 91], [62, 75], [100, 68], [180, 68]], sym: true }, r: [40, 20, 35], spread: 0.06, flare: 0 },
  arms: { zones: [{ from: 0.5, fill: 'white', teeth: 3 }] },
  legs: { zones: [{ from: 0.42, fill: 'boot', grow: 2 }] },
  sit: { hand: [17, 117, 33], elbow: [36, 92, 20], ankle: [46, 116, 36], foot: { c: [50, 116, 46], r: [20, 18, 16] } },
  tail: {
    path: [[0, 0, 0], [36, -2, -26], [72, -11, -40], [102, -36, -39], [122, -76, -32]], r: [9, 21, 30, 25, 2],
    zones: [{ from: 0.52, fill: 'white', teeth: 4 }],
    tufts: [{ t: 0.7, to: [-10, -22, 4], r: 14, fill: 'white' }, { t: 0.64, to: [33, -14, 0], r: 16, fill: 'white' }],
  },
  extras: [
    { on: 'body', name: 'end', path: [[5, 66, -40], [20, 82, -48], [33, 104, -48]], r: [7, 13, 2], fill: 'green', pair: true },
    { on: 'body', name: 'knot', at: [0, 66, -43], r: [10, 9, 6], fill: 'green', step: 1 },
    // The cap lies under the near ear (step), and is tipped a little forward.
    { on: 'head', name: 'brim', at: [0, -60, 36], r: [53, 12, 46], fill: 'orange', step: -9.8 },
    { on: 'head', name: 'cap', at: [0, -88, 2], r: [66, 37, 60], tilt: 0.01, lean: -8, fill: 'orange', step: -9.6 },
    { on: 'head', name: 'button', at: [0, -124, 6], r: [11, 6, 10], fill: 'orange', step: -9.7 },
  ],
});
