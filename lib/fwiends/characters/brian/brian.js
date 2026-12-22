/*
 * Brian, a cream fox in a newsboy cap. Colors from the circles on examples/sheet.png, the color
 * standard, as they are but for two: the cream is a step deeper, so that through the pencil it comes out as
 * its circle, and the white too, so that it holds on paper. The tan is both his brows and his pads. The blush, which
 * the sheet leaves out, is the peach of the sticker set (examples/3189383-*).
 */
PhyFriends.define('brian', {
  palette: {
    fur: '#ffe1ac', white: '#fcedd3', blush: '#fdc295', tan: '#d8a977', gold: '#ffc35d',
    brown: '#875529', amber: '#d78844', deep: '#3786a1', blue: '#57bbde',
    rust: '#c95f13', orange: '#f6760a', pink: '#f96b8b', green: '#6fa68a', boot: '#8b6d4c',
  },
  // A fox's face as the sheet has it from the side: a broad, low head, a jaw drawn in to the chin, and a short snout whose
  // tip is high, just under the eyes.
  head: { r: [86, 67, 74], cheeks: 0.08, cheekY: 0.3, jaw: 0.2, taper: 0.05, flat: 0.36, muzzle: { out: 0.32, w: 0.3, h: 0.27, y: 0.43, blunt: 0.25 } },
  // His owner asked for his own two colors: his right eye is brown-orange and his left eye blue.
  // Tall irises, dark over light, with one catchlight. The sheet's lash is left out: it stays up when the
  // eyes close, and over them, under his tan brows, it reads as a second pair.
  eyes: {
    at: [32.5, -0.5], size: [26.5, 39], shape: 'oval', tilt: 3, lid: 0.1, split: 0.08,
    shine: { fill: 'white', at: [-0.16, -0.14], size: [0.32, 0.2] },
    R: { fill: 'brown', low: 'amber' }, L: { fill: 'deep', low: 'blue' },
  },
  blush: { at: [50, 28], size: [16, 9] },
  // The rust nose of the sheet, and its wide, level smile, which turns up at the ends.
  nose: { at: [0, 16.5], shape: 'triangle', size: [12.5, 9], fill: 'rust' },
  mouth: { at: [0, 30], ink: 'bootShade', rest: [[-19, -3.4], [-14, 0.2], [-7, 1.2], [0, -1.8, 1], [7, 1.2], [14, 0.2], [19, -3.4]] },
  marks: [
    // The cream runs down the bridge to the nose, and the pale cheeks run back past the eye and end in points inside the
    // cream tufts that frame them, as on the sheet. They stop at the side of the head: from behind he is nearly all cream.
    { half: [[0, 17], [8, 15.5], [18, 10], [32, 7], [54, 5], [79, -5, 1], [75, 5, 1], [87, 8, 1], [79, 18, 1], [87, 27, 1], [75, 35, 1], [76, 45, 1], [60, 52], [0, 60]], fill: 'white' },
    { shape: 'oval', at: [27, -31], size: [19, 12], tilt: -8, fill: 'tan', pair: true },
    { on: 'body', half: [[0, 48], [28, 60], [31, 88], [20, 114], [0, 127]], fill: 'white', when: 'stand' },
    { on: 'body', half: [[0, 48], [24, 60], [26, 84], [14, 100], [0, 106]], fill: 'white', when: 'sit' }, // Shorter, so that the pale paws rest on cream.
    // The tuft of the chin that hangs over the bandana on his right, one long point between two short ones.
    { on: 'neck', points: [[-29, 42], [-27, 57, 1], [-23, 54, 1], [-17, 68, 1], [-11, 54, 1], [-7, 58, 1], [-4, 42]], fill: 'white' },
    // Two folds in the bandana.
    { on: 'neck', shape: 'leaf', at: [-20, 78], size: [7, 32], tilt: -60, fill: 'greenShade' },
    { on: 'neck', shape: 'leaf', at: [17, 86], size: [7, 28], tilt: 48, fill: 'greenShade' },
    // The pads of his palms, a heart and its toes, on the soles, which are what a seated friend shows.
    { on: 'foot', when: 'sit', shape: 'heart', at: [50, 121], size: [15, 13], fill: 'tan' },
    ...[[41, 110], [50, 106.5], [59, 110]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [6, 7], fill: 'tan' })),
    // The partings of the toes.
    ...[17.5, 26.5].map((x) => ({ on: 'foot', when: 'stand', shape: 'line', points: [[x, 168], [x, 176], [x, 184]], width: 2.6, fill: 'bootShade' })),
    // The seams between the panels of the cap, and the pink band round its foot.
    ...[30, 90, 150, 210, 270, 330].map((turn) => ({ on: 'cap', shape: 'line', points: [[0, -120], [0, -100], [0, -76]], turn, width: 2.5, fill: 'orangeShade' })),
    ...[0, 60, 120, 180, 240, 300].map((turn) => ({ on: 'cap', shape: 'line', points: [[-37, -66], [0, -66], [37, -66]], turn, width: 5, fill: 'pink' })),
  ],
  // Cream in front with a thin gold rim, and rust behind, as on the sheet: the cup shows its back along the inner edge.
  // They stand out to the sides, with their tips below the top of the cap, as in nearly every picture with the cap on. The narrow
  // root (waist) keeps the two backs apart behind it, and is far enough back that a shy tilt brings no ear over the cap.
  ears: {
    at: [66, -38, -17], tip: [118, -112, -25], w: 98, face: 50, cup: 1.1, round: 0.3, waist: 0.5, fill: 'gold', back: 'rust',
    inner: 'fur', inset: 0.06, fluff: { fill: 'white', inset: 0.24, to: 0.46 },
  },
  tufts: [
    { path: [[76, -4, -12], [92, -5, -18], [107, 2, -22]], r: [14, 9, 2], pair: true },
    { path: [[76, 17, -12], [91, 21, -18], [106, 31, -22]], r: [14, 9, 2], pair: true },
    { path: [[62, 34, -10], [76, 40, -16], [89, 51, -20]], r: [13, 9, 2], pair: true },
  ],
  // None of his coat starts on the face, so that at 45 degrees no lock stands out beside the far eye.
  fur: { head: { from: 84, len: 1.1 } },
  neck: { fill: 'green', hem: { line: [[0, 106, 1], [32, 90], [66, 77], [104, 70], [180, 70]], sym: true }, r: [45, 20, 36], spread: 0.1, flare: 0 },
  arms: { zones: [{ from: 0.5, fill: 'white', teeth: 3 }] },
  legs: { zones: [{ from: 0.42, fill: 'boot', grow: 2 }] },
  // Seated, a foreleg is drawn in under the chest and its shoulder with it, so the shoulder is far out: raised arms clear the bandana.
  sit: { shoulder: [118, 71, 8], hand: [17, 117, 33], elbow: [36, 92, 20], ankle: [46, 116, 36], foot: { c: [50, 116, 46], r: [20, 18, 16] } },
  standing: { shoulder: [39, 70, 4] },
  tail: { // Out and well back, so that it sweeps behind him in profile, as on the sheet.
    path: [[0, 0, 0], [35, 1, -28], [71, -10, -46], [101, -45, -50], [122, -104, -42]], r: [9, 22, 31, 26, 2],
    zones: [{ from: 0.5, fill: 'white', teeth: 4 }],
    tufts: [{ t: 0.93, to: [1, -30, 2], r: 12, fill: 'white' }],
  },
  extras: [
    // The white ruff under the bandana, which shows at the shoulders and the nape. In front it stays hidden, over a white belly.
    { on: 'body', name: 'ruff', wrap: 'neck', fill: 'white', proud: 0, skirt: 1, flare: 4, spread: 0.2, hem: { tips: [[14, 82], [36, 87], [58, 97], [80, 95]], sym: true, depth: 9, back: 89 } },
    { on: 'body', name: 'end', path: [[5, 66, -40], [20, 82, -48], [33, 104, -48]], r: [7, 13, 2], fill: 'green', pair: true },
    { on: 'body', name: 'knot', at: [0, 66, -43], r: [10, 9, 6], fill: 'green', step: 1 },
    // The cap lies under the near ear (step), and is tipped a little forward.
    { on: 'head', name: 'brim', at: [0, -57, 36], r: [56, 12, 46], fill: 'orange', step: -9.8 },
    { on: 'head', name: 'cap', at: [0, -85, 2], r: [71, 35, 62], tilt: 0.01, lean: -8, fill: 'orange', step: -9.6 },
    { on: 'head', name: 'button', at: [0, -120, 6], r: [10, 6, 10], fill: 'orange', step: -9.7 },
  ],
});
