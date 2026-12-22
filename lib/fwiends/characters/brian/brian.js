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
  // His owner asked for his own two colors: his right eye is brown-orange and his left eye blue.
  eyes: { at: [34, 5], size: [16, 35], split: -0.02, R: { fill: 'brown', low: 'amber' }, L: { fill: 'deep', low: 'blue' } },
  blush: { at: [54, 29], size: [20, 12] },
  mouth: { at: [0, 30], ink: 'bootShade' },
  marks: [
    // The cream runs down the bridge of the snout, and the pale cheeks run back past the eye and end in points inside the
    // cream tufts that frame them, as on the sheet. They stop at the side of the head and just under the chin: from behind he is all cream.
    { half: [[0, 17], [8, 15.5], [18, 10], [32, 7], [54, 5], [77, -5, 1], [78, 3], [91, 6, 1], [82, 15], [88, 24, 1], [77, 31], [76, 36, 1], [59, 44], [42, 48.5], [17, 52], [0, 53]], fill: 'white' },
    { shape: 'oval', at: [29.5, -28.5], size: [18, 12], tilt: -8, fill: 'tan', pair: true },
    { on: 'body', half: [[0, 48], [34, 60], [45, 90], [36, 114], [16, 128], [0, 132]], fill: 'white', when: 'stand' },
    { on: 'body', half: [[0, 48], [24, 60], [26, 84], [14, 100], [0, 106]], fill: 'white', when: 'sit' }, // Shorter, so that the pale paws rest on cream.
    // The tuft of the chin that hangs over the bandana on his right, one long point between two short ones.
    { on: 'neck', points: [[-28, 42], [-26, 57, 1], [-22, 53, 1], [-17, 66, 1], [-11, 53, 1], [-8, 57, 1], [-4, 42]], fill: 'white' },
    // Two folds in the bandana.
    { on: 'neck', shape: 'leaf', at: [-15, 77.5], size: [5.5, 21], tilt: -60, fill: 'greenShade' },
    { on: 'neck', shape: 'leaf', at: [13, 85], size: [5.5, 21], tilt: 47, fill: 'greenShade' },
    // The pads of his palms, a heart and its toes, on the soles, which are what a seated friend shows.
    { on: 'foot', when: 'sit', shape: 'heart', at: [50, 121], size: [15, 13], fill: 'tan' },
    ...[[41, 110], [50, 106.5], [59, 110]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [6, 7], fill: 'tan' })),
    // The partings of the toes.
    ...[19.5, 30.5].map((x) => ({ on: 'foot', when: 'stand', shape: 'line', points: [[x, 168], [x, 176], [x, 184]], width: 3, fill: 'bootShade' })),
    // The seams between the panels of the cap, none on its outline from the front, and the pink band round its foot.
    ...[32, 97, 148, 212, 263, 328].map((turn) => ({ on: 'cap', shape: 'line', points: [[0, -118], [0, -100], [0, -75]], turn, width: 2.4, fill: 'orangeShade' })),
    ...[0, 60, 120, 180, 240, 300].map((turn) => ({ on: 'cap', shape: 'line', points: [[-37, -66], [0, -66], [37, -66]], turn, width: 4.4, fill: 'pink' })),
  ],
  // Cream in front with a thin gold rim, and rust behind, as on the sheet: the cup shows its back along the inner edge.
  // They stand up and out on either side of the cap, their tips about level with its button. A deep cup gives a broad rust
  // back from the side. The narrow root (waist) keeps the two backs apart behind the cap, and is far enough back that a shy
  // tilt brings no ear over it.
  ears: {
    at: [62, -42, -17], tip: [110, -131, -30], w: 98, face: 39, cup: 1.2, round: 0.3, waist: 0.46, fill: 'gold', back: 'rust',
    inner: 'fur', inset: 0.06, fluff: { fill: 'white', inset: 0.22, to: 0.42, teeth: 4 },
  },
  tufts: [
    // A short lock at the root of the ear, as on the sheet.
    { path: [[64, -19, 0], [81, -24, -8], [98, -32, -17]], r: [13, 9, 1], pair: true },
    // A cream lock at the temple, and a broad one at the cheek with the white lying on it, as in the pictures.
    { path: [[62, -6, -14], [87, -6, -20], [108, 4, -26]], r: [20, 13, 1], pair: true },
    { path: [[60, 20, -12], [86, 26, -18], [108, 41, -24]], r: [21, 14, 1], pair: true },
    { path: [[52, 23, 18], [77, 25, 1], [98, 34, -16]], r: [12, 9, 1], pair: true, fill: 'white' },
    { path: [[46, 35, -14], [64, 43, -26], [80, 54, -38]], r: [14, 9, 1], pair: true },
  ],
  fur: { head: { from: 112 } },
  neck: { fill: 'green', hem: { line: [[0, 103, 1], [30, 84], [62, 69], [100, 64], [180, 66]], sym: true }, r: [44, 20, 36], spread: 0.1, flare: 0 },
  arms: { r: [10, 11.5], zones: [{ from: 0.74, fill: 'white', teeth: 3 }] },
  legs: { r: [15.5, 13.5], zones: [{ from: 0.42, fill: 'boot', grow: 2 }] },
  // Seated, a foreleg is drawn in under the chest and its shoulder with it, so the shoulder is far out: it ends up at 41, and raised arms start beside the bandana.
  sit: { shoulder: [128, 79, 6], hand: [17, 117, 33], elbow: [36, 92, 20], ankle: [46, 116, 36], foot: { c: [50, 116, 46], r: [20, 18, 16] } },
  standing: { shoulder: [47, 78, 3], elbow: [50, 92, 7], hand: [53, 114, 13], hip: [19, 124, 0], ankle: [23, 168, 1], foot: { c: [25, 175, 10], r: [19.5, 11.5, 23] } },
  tail: { // Out and well back, so that it sweeps behind him in profile, as on the sheet.
    path: [[0, -2, 0], [36, -1, -24], [75, -10, -40], [104, -40, -44], [110, -82, -40], [116, -126, -34]], r: [9, 22, 32, 32, 18.5, 1],
    zones: [{ from: 0.56, fill: 'white', teeth: 4, grow: 3, bite: 0.7 }],
    plume: { from: 0.6, to: 0.72, rings: 2, len: 0.85 },
  },
  extras: [
    // The white ruff under the bandana. It lies over the tops of the arms (key), as fur does, and stays hidden in front.
    { on: 'body', name: 'ruff', wrap: 'neck', fill: 'white', proud: 2, skirt: 1, flare: 4, spread: 0.25, key: 26, hem: { tips: [[0, 70], [26, 77], [46, 92], [64, 93], [86, 88], [108, 85]], sym: true, depth: 11, back: 85 } },
    { on: 'body', name: 'end', path: [[5, 66, -40], [20, 82, -48], [33, 104, -48]], r: [7, 13, 2], fill: 'green', pair: true, step: 4 },
    { on: 'body', name: 'knot', at: [0, 66, -43], r: [10, 9, 6], fill: 'green', step: 7 },
    // The cap lies under the near ear (step), and is tipped a little forward.
    { on: 'head', name: 'brim', at: [0, -58, 34], r: [52, 11.5, 44], fill: 'orange', step: -9.8 },
    { on: 'head', name: 'cap', at: [0, -86, 2], r: [65, 34, 58], tilt: 0.01, lean: -8, fill: 'orange', step: -9.6 },
    { on: 'head', name: 'button', at: [0, -120, 5], r: [9.5, 6, 9.5], fill: 'orange', step: -9.7 },
  ],
});
