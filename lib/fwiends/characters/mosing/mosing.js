/*
 * mosing, a black dragon. Colors from the paw prints of examples/33_20240310124429.png. The charcoal is lifted so that
 * its shade does not read as black, the white deepened so that it holds on paper, and the green and the cyan toned.
 * The owner's decision: the right eye is green and the left is amber.
 */
PhyFriends.define('mosing', {
  palette: { fur: '#49484f', white: '#e6ebf1', green: '#1fb548', amber: '#e6a409', blush: '#efb0b6', cyan: '#25dcf2' },
  eyes: { at: [33, 3], size: [14, 33], R: { fill: 'green' }, L: { fill: 'amber' } },
  blush: { at: [54, 31], size: [23, 12], tilt: 8 },
  marks: [
    // The white muzzle, with a point of charcoal between the eyes.
    { half: [[0, 15], [13, 10], [25, -5], [44, -10], [66, -2], [84, 12], [88, 34], [58, 58], [0, 70]], fill: 'white' },
    { shape: 'oval', at: [33, -29], size: [20, 12], tilt: -18, fill: 'cyan', pair: true },
    { shape: 'diamond', at: [0, -32], size: [13, 18], fill: 'white' },
    { on: 'body', half: [[0, 60], [15, 70], [17, 104], [8, 124], [0, 130]], fill: 'white' },
    // The scar on the back, with its two stitches.
    { on: 'body', shape: 'line', at: [6, 86], points: [[-20, 16], [3, 2], [17, -16]], width: 4, turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [-3, 95], points: [[-4, -5], [4, 4]], width: 2.8, turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [7, 88], points: [[-4, -5], [4, 4]], width: 2.8, turn: 180, fill: 'cyan' },
    { on: 'leg', shape: 'stripe', t: 0.2, turn: 50, size: [38, 15], tilt: 180, fill: 'cyan' },
    { on: 'leg', shape: 'stripe', t: 0.55, turn: 55, size: [32, 12], tilt: 180, fill: 'cyan' },
    // Claws: a row for the seated foot and one for the standing foot.
    { on: 'foot', when: 'sit', shape: 'diamond', at: [42, 125], size: [6.5, 10], fill: 'cyan' },
    { on: 'foot', when: 'sit', shape: 'diamond', at: [51, 127], size: [6.5, 10], fill: 'cyan' },
    { on: 'foot', when: 'sit', shape: 'diamond', at: [60, 124], size: [6.5, 10], fill: 'cyan' },
    { on: 'foot', when: 'stand', shape: 'diamond', at: [13, 179], size: [6, 9], fill: 'cyan' },
    { on: 'foot', when: 'stand', shape: 'diamond', at: [22, 181], size: [6, 9], fill: 'cyan' },
    { on: 'foot', when: 'stand', shape: 'diamond', at: [31, 179], size: [6, 9], fill: 'cyan' },
  ],
  ears: {
    at: [52, -50], tip: [92, -132], w: 74, face: 16, round: 0.95, fill: 'fur', inner: 'cyan', inset: 0.38,
    fluff: { fill: 'white', to: 0.42 }, zones: [{ from: 0.87, fill: 'cyan' }],
  },
  hair: {
    fill: 'fur', proud: 6, flare: 3,
    hem: { tips: [[-86, 26], [-62, -10, -36], [-34, -42, -56], [-10, -46, -58], [14, -48, -60], [38, -42, -54], [64, -10, -36], [88, 26]], back: 46 },
  },
  tufts: [
    { path: [[74, 8, -8], [92, 8, -8], [106, 17, -8]], r: [14, 11, 1.5], pair: true },
    { path: [[72, 26, -8], [88, 32, -8], [99, 44, -8]], r: [13, 10, 1.5], pair: true },
  ],
  horns: [
    // A crown of spikes, and two horns that rise out of it and lean in.
    { path: [[-6, -70, 6], [-14, -92, 10], [-34, -104, 12]], r: [18, 11, 1.5] },
    { path: [[4, -72, 0], [6, -94, 0], [2, -110, 0]], r: [15, 9, 1.5] },
    { path: [[42, -62, 0], [54, -78, 0], [68, -84, 0]], r: [14, 9, 1.5], pair: true },
    { path: [[28, -72, 10], [32, -96, 6], [25, -124, 0]], r: [8.5, 9, 1.5], fill: 'cyan', pair: true },
  ],
  neck: { fill: 'white', hem: { n: 9, front: 100, back: 69, depth: 11 }, r: [38, 20, 34] },
  arms: { zones: [{ from: 0.58, to: 0.74, fill: 'cyan' }], hand: 'fur' },
  // His paws and feet are one color, so the feet sit further out, clear of the paws.
  sit: { hand: [15, 117, 42], knee: [42, 110, 22], ankle: [48, 114, 36], foot: { c: [51, 116, 42], r: [18, 16, 14] } },
  // It rises behind his right hip, as on the sheet, with two rings and a crest of fins down the outside of its tip.
  tail: {
    kind: 'dragon', path: [[0, 0, 0], [-34, 8, -20], [-72, 4, -30], [-98, -24, -28], [-84, -62, -22]], r: [17, 21, 20, 14, 2],
    zones: [{ from: 0.44, to: 0.5, fill: 'cyan' }, { from: 0.57, to: 0.63, fill: 'cyan' }],
    tufts: [{ t: 0.72, to: [-30, 0, 0], r: 12, fill: 'cyan' }, { t: 0.84, to: [-28, -16, 0], r: 12, fill: 'cyan' }, { t: 0.95, to: [-12, -26, 0], r: 9, fill: 'cyan' }],
  },
});
