/*
 * mosing, a black dragon. Colors from the paw prints of examples/33_20240310124429.png. The charcoal is lifted so that
 * its shade does not read as black, the white deepened so that it holds on paper, and the green and the cyan toned.
 * The owner's decision: the right eye is green and the left is amber.
 */
PhyFriends.define('mosing', {
  palette: { fur: '#403f46', white: '#ebeef4', green: '#10cc48', amber: '#eeab06', blush: '#f2a9b4', cyan: '#18e2fa' },
  eyes: { at: [34, 5], size: [15, 34], R: { fill: 'green' }, L: { fill: 'amber' } },
  blush: { at: [50, 34], size: [22, 12], tilt: 8 },
  marks: [
    // The white muzzle, with a point of charcoal between the eyes. It falls away outwards, so that the eyes begin on
    // the charcoal, and its cheeks end in three points.
    { half: [[0, 15, 1], [11, 6], [23, -4], [36, -6], [50, -2], [62, 5], [73, 12, 1], [67, 18], [78, 26, 1], [66, 29], [70, 33, 1], [60, 39], [47, 46], [26, 51], [0, 53]], fill: 'white' },
    { shape: 'oval', at: [38, -29], size: [21, 12], tilt: -14, fill: 'cyan', pair: true },
    { shape: 'diamond', at: [0, -35], size: [13, 20], fill: 'white' },
    // The stripe of the belly shows once he stands; seated, it was only a thin stem between the paws.
    { on: 'body', when: 'stand', half: [[0, 60], [15, 70], [16, 98], [8, 118], [0, 130, 1]], fill: 'white' },
    // The scar on the back, with its two stitches.
    { on: 'body', shape: 'line', at: [4, 88], points: [[-20, 16], [3, 2], [17, -16]], width: 4, turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [-5, 97], points: [[-4, -5], [4, 4]], width: 2.8, turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [5, 90], points: [[-4, -5], [4, 4]], width: 2.8, turn: 180, fill: 'cyan' },
    // The stripes of the hips, two blades round each side, and one on each thigh.
    { on: 'body', points: [[33, 93, 1], [48, 81], [64, 77], [78, 79, 1], [66, 87], [50, 92]], pair: true, fill: 'cyan' },
    { on: 'body', points: [[33, 112, 1], [50, 100], [63, 97], [72, 99, 1], [63, 105], [51, 111]], pair: true, fill: 'cyan' },
    { on: 'leg', when: 'stand', shape: 'stripe', t: 0.42, turn: 50, size: [40, 14], tilt: 176, fill: 'cyan' },
    // Claws: a row for the seated foot and one for the standing foot.
    { on: 'foot', when: 'sit', shape: 'diamond', at: [42, 125], size: [6.5, 10], fill: 'cyan' },
    { on: 'foot', when: 'sit', shape: 'diamond', at: [51, 127], size: [6.5, 10], fill: 'cyan' },
    { on: 'foot', when: 'sit', shape: 'diamond', at: [60, 124], size: [6.5, 10], fill: 'cyan' },
    { on: 'foot', when: 'stand', shape: 'diamond', at: [13, 179], size: [6, 9], fill: 'cyan' },
    { on: 'foot', when: 'stand', shape: 'diamond', at: [22, 181], size: [6, 9], fill: 'cyan' },
    { on: 'foot', when: 'stand', shape: 'diamond', at: [31, 179], size: [6, 9], fill: 'cyan' },
  ],
  // The lowest tuft of the cheek, behind the white.
  tufts: [{ path: [[58, 32, 6], [84, 37, -2], [100, 50, -6]], r: [17, 11, 1], pair: true }],
  ears: {
    at: [50, -48], tip: [92, -146], w: 80, face: 16, round: 0.72, fill: 'fur', inner: 'cyan', inset: 0.4,
    fluff: { fill: 'white', to: 0.2, inset: 0.5 }, zones: [{ from: 0.83, fill: 'cyan' }], tufts: [{ t: 0.07, x: 0.62, to: [21, 9], r: 13 }],
  },
  // The mop: a short fringe, high at the temples so that the coat alone makes the outline there, and long at the nape.
  hair: {
    fill: 'fur', proud: 5, flare: 2, coat: null,
    hem: { tips: [[-86, -38, -46], [-56, -32, -44], [-28, -44, -55], [-4, -51, -60], [22, -45, -44], [52, -32, -46], [86, -38]], back: 30, depth: 16 },
  },
  horns: [
    // Spikes on the crown and down the back of the head, and two horns that rise out of them and lean in.
    { path: [[-10, -66, 8], [-13, -90, 9], [-12, -114, 10]], r: [17, 10, 1] },
    { path: [[12, -66, 2], [16, -88, 2], [19, -108, 2]], r: [16, 9, 1] },
    { path: [[0, -66, 5], [1, -96, 5], [6, -127, 5]], r: [19, 12, 1] },
    { path: [[0, -58, -46], [2, -72, -68], [0, -72, -92]], r: [20, 13, 1] },
    { path: [[22, -24, -60], [28, -22, -82], [34, -10, -100]], r: [22, 14, 1], pair: true },
    { path: [[16, 14, -58], [20, 24, -78], [22, 40, -92]], r: [20, 13, 1], pair: true },
    { path: [[27, -78, 12], [30, -104, 10], [27, -128, 6], [20, -148, 2]], r: [10.5, 9, 5.5, 1], fill: 'cyan', pair: true },
    { path: [[26, -58, 16], [26, -73, 17], [21, -87, 15]], r: [18, 11.5, 1], pair: true },
  ],
  // The ruff stands out in long points over the shoulders. No lock grows on its front, whose far side would show over the back.
  neck: {
    fill: 'white', hem: { n: 11, front: 109, back: 72, depth: 16 }, r: [51, 22, 35], flare: 3,
    coat: [{ y: 54, n: 3, len: 14, r: 11, from: 72, down: 0.4, back: 0 }, { y: 66, n: 3, len: 13, r: 10, from: 72, down: 0.6, back: 0 }],
  },
  body: { fill: 'fur' },
  arms: { zones: [{ from: 0.55, to: 0.64, fill: 'cyan' }], hand: 'fur' },
  // His paws and feet are one color, so the feet sit further out, clear of the paws.
  sit: { hand: [15, 117, 42], knee: [42, 110, 22], ankle: [48, 114, 36], foot: { c: [51, 116, 42], r: [18, 16, 14] } },
  // It rises behind his right hip, as on the sheet, with two rings and a tip of cyan flames.
  tail: {
    kind: 'dragon', path: [[0, 0, 0], [-36, 2, -20], [-76, 0, -26], [-106, -24, -26], [-104, -64, -26]], r: [16, 20, 21, 17, 2],
    zones: [{ from: 0.535, to: 0.58, fill: 'cyan' }, { from: 0.655, to: 0.695, fill: 'cyan' }, { from: 0.775, fill: 'cyan', teeth: 3, bite: 0.45, grow: 2 }],
    tufts: [
      { t: 0.76, to: [-30, -14, 0], r: 13, fill: 'cyan' }, { t: 0.85, to: [-28, -28, 0], r: 13, fill: 'cyan' },
    ],
  },
});
