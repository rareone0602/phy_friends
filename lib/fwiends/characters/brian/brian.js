/*
 * Brian, a cream fox in a newsboy cap. Colors from the circles on examples/sheet.png, the color
 * standard; proportions also from the two small standing pictures. The cream and the white are deepened
 * a little so that they hold on paper.
 */
PhyFriends.define('brian', {
  palette: {
    fur: '#fbdba6', white: '#f6ead6', blush: '#f9b795', brow: '#d8a977',
    brown: '#8f5526', amber: '#d78844', deep: '#2b7fa6', blue: '#57bbde',
    rust: '#c8641d', orange: '#f5801f', pink: '#f0718c', green: '#6fa68a', boot: '#8b6d4c',
  },
  // His right eye is brown-orange and his left eye blue.
  eyes: { at: [33, 4], size: [16, 34], split: 0.12, R: { fill: 'brown', low: 'amber' }, L: { fill: 'deep', low: 'blue' } },
  blush: { at: [57, 28] },
  marks: [
    { half: [[0, 14], [16, 14], [30, 10], [50, 12], [74, 2, 1], [74, 16], [94, 22, 1], [80, 34], [88, 48, 1], [57, 60], [0, 70]], fill: 'white' },
    { shape: 'oval', at: [27, -27], size: [18, 12], tilt: -10, fill: 'brow', pair: true },
    { on: 'body', half: [[0, 48], [22, 60], [26, 92], [18, 122], [0, 136]], fill: 'white' },
    // The seams between the panels of the cap.
    ...[0, 60, 120, 180, 240, 300].map((turn) => ({ on: 'cap', shape: 'line', points: [[0, -124], [0, -104], [0, -80]], turn: turn + 30, width: 2.5, fill: 'orangeShade' })),
  ],
  ears: {
    at: [64, -40], tip: [116, -112], w: 68, face: 34, round: 0.45, fill: 'rust', inner: 'fur', inset: 0.24,
    fluff: { fill: 'white', inset: 0.42, to: 0.56 },
  },
  tufts: [
    { path: [[85, -6, -6], [97, -5, -8], [110, 6, -8]], r: [12, 10, 1.5], pair: true },
    { path: [[79, 23, -4], [90, 27, -6], [102, 39, -6]], r: [13, 9, 1.5], pair: true },
  ],
  neck: { fill: 'green', hem: { line: [[0, 105, 1], [38, 88], [80, 77], [120, 72], [180, 70]], sym: true }, r: [42, 20, 35], spread: 0.06, flare: 0 },
  arms: { zones: [{ from: 0.56, fill: 'white', teeth: 3 }] },
  legs: { zones: [{ from: 0.42, fill: 'boot', grow: 2 }] },
  sit: { hand: [15, 113, 41], ankle: [44, 116, 34], foot: { c: [48, 115, 42], r: [20, 18, 15] } },
  tail: {
    r: [9, 21, 29, 27, 4],
    zones: [{ from: 0.46, fill: 'white', teeth: 4 }],
    tufts: [{ t: 0.84, to: [-30, -12, 4], r: 14, fill: 'white' }, { t: 0.62, to: [33, -26, 0], r: 17, fill: 'white' }],
  },
  extras: [
    { on: 'body', name: 'end', path: [[5, 66, -40], [20, 82, -48], [33, 104, -48]], r: [7, 13, 2], fill: 'green', pair: true },
    { on: 'body', name: 'knot', at: [0, 66, -43], r: [10, 9, 6], fill: 'green', step: 1 },
    { on: 'head', name: 'brim', at: [0, -59, 36], r: [55, 11, 46], fill: 'orangeShade' },
    { on: 'head', name: 'cap', at: [0, -91, 2], r: [71, 37, 62], fill: 'orange' },
    { on: 'head', name: 'band', wrap: 'cap', top: -74, hem: -68, proud: 1, skirt: 0, fill: 'pink' },
    { on: 'head', name: 'button', at: [0, -128, 2], r: [12, 6, 11], fill: 'orange' },
  ],
});
