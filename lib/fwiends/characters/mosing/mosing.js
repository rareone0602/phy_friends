/*
 * mosing, a black dragon. Colors from the paw prints of examples/33_20240310124429.png. The charcoal is lifted so that
 * its shade does not read as black, the white deepened so that it holds on paper, and the green and the cyan toned.
 * The owner's decision: the right eye is green and the left is amber.
 */
PhyFriends.define('mosing', {
  palette: { fur: '#403f46', white: '#ebeef4', green: '#12c447', amber: '#eeab06', blush: '#f2a9b4', cyan: '#1fe0f7' },
  eyes: { at: [34, 7], size: [17, 37], R: { fill: 'green' }, L: { fill: 'amber' } },
  blush: { at: [54, 33], size: [24, 13], tilt: 8 },
  marks: [
    // The white muzzle, with a point of charcoal between the eyes.
    { half: [[0, 17, 1], [14, 7], [27, -5], [44, -9], [60, -4], [76, 5, 1], [71, 13], [84, 19, 1], [76, 27], [86, 36, 1], [74, 42], [58, 58], [0, 70]], fill: 'white' },
    { shape: 'oval', at: [34, -28], size: [20, 13], tilt: -10, fill: 'cyan', pair: true },
    { shape: 'diamond', at: [0, -32], size: [13, 18], fill: 'white' },
    { on: 'body', half: [[0, 60], [16, 70], [16, 100], [7, 118], [0, 128, 1]], fill: 'white' },
    // The scar on the back, with its two stitches.
    { on: 'body', shape: 'line', at: [6, 86], points: [[-20, 16], [3, 2], [17, -16]], width: 4, turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [-3, 95], points: [[-4, -5], [4, 4]], width: 2.8, turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [7, 88], points: [[-4, -5], [4, 4]], width: 2.8, turn: 180, fill: 'cyan' },
    // The stripes of the hips, one on the body and one on each thigh.
    { on: 'body', shape: 'stripe', at: [41, 92], size: [46, 14], tilt: 168, pair: true, fill: 'cyan' },
    { on: 'leg', shape: 'stripe', t: 0.42, turn: 50, size: [40, 14], tilt: 176, fill: 'cyan' },
    // Claws: a row for the seated foot and one for the standing foot.
    { on: 'foot', when: 'sit', shape: 'diamond', at: [42, 125], size: [6.5, 10], fill: 'cyan' },
    { on: 'foot', when: 'sit', shape: 'diamond', at: [51, 127], size: [6.5, 10], fill: 'cyan' },
    { on: 'foot', when: 'sit', shape: 'diamond', at: [60, 124], size: [6.5, 10], fill: 'cyan' },
    { on: 'foot', when: 'stand', shape: 'diamond', at: [13, 179], size: [6, 9], fill: 'cyan' },
    { on: 'foot', when: 'stand', shape: 'diamond', at: [22, 181], size: [6, 9], fill: 'cyan' },
    { on: 'foot', when: 'stand', shape: 'diamond', at: [31, 179], size: [6, 9], fill: 'cyan' },
  ],
  ears: {
    at: [50, -48], tip: [92, -146], w: 80, face: 16, round: 0.72, fill: 'fur', inner: 'cyan', inset: 0.36,
    fluff: { fill: 'white', to: 0.36 }, zones: [{ from: 0.84, fill: 'cyan' }], tufts: [{ t: 0.1, x: 0.8, to: [16, 8], r: 11 }],
  },
  hair: {
    fill: 'fur', proud: 6, flare: 2,
    hem: { tips: [[-86, 28], [-62, -20, -38], [-34, -40, -56], [-10, -46, -58], [14, -48, -60], [38, -42, -54], [64, -20, -38], [88, 28]], back: 50, depth: 18 },
  },
  tufts: [
    { path: [[72, -10, -10], [90, -13, -10], [108, -9, -10]], r: [15, 10, 1], pair: true },
    { path: [[72, 9, -8], [92, 10, -8], [113, 21, -8]], r: [16, 11, 1], pair: true },
    { path: [[70, 27, -8], [87, 34, -8], [101, 49, -8]], r: [15, 10, 1], pair: true },
  ],
  horns: [
    // A mop of spikes, more of them down the back of the head, and two horns that rise out of it and lean in.
    { path: [[-6, -68, 8], [-11, -90, 9], [-21, -108, 10]], r: [16, 9, 1] },
    { path: [[4, -70, 2], [5, -98, 2], [-3, -124, 2]], r: [17, 10, 1] },
    { path: [[12, -68, -2], [16, -88, -2], [24, -106, -2]], r: [14, 8, 1] },
    { path: [[40, -60, 0], [54, -76, 0], [70, -80, 0]], r: [16, 9, 1], pair: true },
    { path: [[0, -58, -46], [2, -72, -68], [0, -72, -92]], r: [20, 13, 1] },
    { path: [[22, -24, -60], [28, -22, -82], [34, -10, -100]], r: [22, 14, 1], pair: true },
    { path: [[16, 14, -58], [20, 24, -78], [22, 40, -92]], r: [20, 13, 1], pair: true },
    { path: [[31, -70, 12], [36, -98, 8], [29, -131, 2]], r: [11, 9.5, 6, 1], fill: 'cyan', pair: true },
  ],
  neck: { fill: 'white', hem: { n: 11, front: 103, back: 72, depth: 16 }, r: [44, 21, 36], flare: 4 },
  body: { fill: 'fur' },
  arms: { zones: [{ from: 0.62, to: 0.76, fill: 'cyan' }], hand: 'fur' },
  // His paws and feet are one color, so the feet sit further out, clear of the paws.
  sit: { hand: [15, 117, 42], knee: [42, 110, 22], ankle: [48, 114, 36], foot: { c: [51, 116, 42], r: [18, 16, 14] } },
  // It rises behind his right hip, as on the sheet, with two rings and a crest of cyan flames up the outside of its tip.
  tail: {
    kind: 'dragon', path: [[0, 0, 0], [-36, 2, -20], [-76, 0, -26], [-108, -22, -26], [-106, -60, -26]], r: [16, 21, 23, 19, 2],
    zones: [{ from: 0.5, to: 0.56, fill: 'cyan' }, { from: 0.63, to: 0.69, fill: 'cyan' }],
    tufts: [
      { t: 0.74, to: [-32, -12, 0], r: 14, fill: 'cyan' }, { t: 0.83, to: [-31, -28, 0], r: 15, fill: 'cyan' },
      { t: 0.9, to: [-20, -40, 0], r: 11, fill: 'cyan' },
    ],
  },
});
