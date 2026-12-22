/*
 * mosing, a black dragon. Colors from the paw prints of examples/33_20240310124429.png. The charcoal is
 * lifted so that its shade does not read as black, and the green and the cyan are toned for paper. The
 * owner's decision: the right eye is green and the left is amber.
 */
PhyFriends.define('mosing', {
  palette: { fur: '#525158', white: '#eff2f6', green: '#22b84a', amber: '#e9a90c', blush: '#f7b3b0', cyan: '#2adcf2' },
  eyes: { size: [14, 33], R: { fill: 'green' }, L: { fill: 'amber' } },
  blush: { at: [55, 29] },
  marks: [
    { half: [[0, 14], [14, 10], [26, -4], [44, -8], [66, 0], [86, 14], [92, 36], [60, 66], [0, 80]], fill: 'white' },
    { shape: 'oval', at: [31, -27], size: [18, 11], tilt: -16, fill: 'cyan', pair: true },
    { shape: 'diamond', at: [0, -28], size: [12, 16], fill: 'white' },
    { on: 'body', half: [[0, 60], [15, 70], [17, 104], [8, 124], [0, 130]], fill: 'white' },
    // The scar on the back.
    { on: 'body', shape: 'line', at: [14, 92], points: [[-15, 13], [2, 2], [14, -13]], width: 3.6, turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [16, 94], points: [[-6, -4], [4, 5]], width: 3, turn: 180, fill: 'cyan' },
    { on: 'leg', shape: 'stripe', t: 0.2, turn: 50, size: [38, 15], tilt: 180, fill: 'cyan' },
    { on: 'leg', shape: 'stripe', t: 0.55, turn: 55, size: [32, 12], tilt: 180, fill: 'cyan' },
    // Claws: a row for the seated foot and one for the standing foot.
    { on: 'foot', when: 'sit', shape: 'diamond', at: [29, 125], size: [6, 9], fill: 'cyan' },
    { on: 'foot', when: 'sit', shape: 'diamond', at: [38, 127], size: [6, 9], fill: 'cyan' },
    { on: 'foot', when: 'sit', shape: 'diamond', at: [47, 124], size: [6, 9], fill: 'cyan' },
    { on: 'foot', when: 'stand', shape: 'diamond', at: [13, 179], size: [6, 9], fill: 'cyan' },
    { on: 'foot', when: 'stand', shape: 'diamond', at: [22, 181], size: [6, 9], fill: 'cyan' },
    { on: 'foot', when: 'stand', shape: 'diamond', at: [31, 179], size: [6, 9], fill: 'cyan' },
  ],
  ears: {
    at: [50, -52], tip: [90, -132], w: 68, face: 16, round: 0.9, fill: 'fur', inner: 'cyan', inset: 0.34,
    fluff: { fill: 'white', to: 0.46 }, zones: [{ from: 0.86, fill: 'cyan' }],
  },
  hair: {
    fill: 'fur', proud: 6, flare: 7,
    hem: { tips: [[-86, 26], [-62, -10, -36], [-34, -38, -54], [-10, -42, -56], [14, -46, -58], [38, -38, -52], [64, -10, -36], [88, 26]], back: 44 },
  },
  tufts: [
    { path: [[74, 10, -8], [92, 10, -8], [105, 19, -8]], r: [14, 11, 1.5], pair: true },
    { path: [[72, 26, -8], [88, 32, -8], [98, 42, -8]], r: [13, 9, 1.5], pair: true },
  ],
  horns: [
    { path: [[-6, -70, 6], [-20, -90, 10], [-44, -92, 12]], r: [18, 11, 1.5] },
    { path: [[0, -72, 0], [0, -94, 0], [-8, -108, 0]], r: [15, 9, 1.5] },
    { path: [[12, -72, 0], [18, -90, 0], [18, -103, 0]], r: [14, 8, 1.5] },
    { path: [[40, -62, 0], [50, -78, 0], [62, -84, 0]], r: [14, 9, 1.5], pair: true },
    { path: [[25, -73, 8], [31, -93, 6], [44, -116, 0]], r: [8, 9.5, 1.5], fill: 'cyan', pair: true },
  ],
  neck: { fill: 'white', hem: { n: 9, front: 100, back: 70, depth: 12 }, r: [36, 20, 33] },
  arms: { zones: [{ from: 0.62, to: 0.76, fill: 'cyan' }], hand: 'fur' },
  tail: {
    kind: 'dragon', path: [[0, 0, 0], [34, 8, -20], [72, 4, -30], [96, -22, -28], [86, -56, -22]], r: [17, 21, 20, 13, 2],
    tufts: [{ t: 0.42, to: [10, -34, 0], r: 11, fill: 'cyan' }, { t: 0.82, to: [24, -24, 0], r: 11, fill: 'cyan' }],
  },
});
