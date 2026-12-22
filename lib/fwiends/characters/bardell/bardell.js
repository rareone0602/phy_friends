/*
 * BarDell, a maple syrup puppy. Colors, hair and ears from examples/icon.jpg; the body, its markings, the amber eyes
 * and the pale brows from sheet.png; the tail from sheet.png and sticker.jpg. His hair is a crimson flame over longer
 * locks of orange-red, with a curl on the crown that hooks over to his left. The tan of his forehead comes down behind
 * the tops of his eyes and between them to his nose, and the rest of his face is cream.
 */
PhyFriends.define('bardell', {
  palette: {
    fur: '#f8e8d3', cream: '#f0d7bf', iris: '#d9840f', gold: '#fcc02c', amber: '#fbab42', blush: '#fabdb4', crimson: '#c5283b',
    flame: '#e3573e', tan: '#edb16b', choc: '#674129',
  },
  // A puppy's face: broad and low, full at the cheeks, with a soft chin and a short, blunt snout.
  head: { r: [86, 68, 74], cheeks: 0.07, cheekY: 0.36, jaw: 0.08, taper: 0.03, flat: 0.42, muzzle: { out: 0.27, w: 0.34, h: 0.25, y: 0.46, blunt: 0.35 } },
  // Big amber eyes, gold at the foot, with one catchlight, under the level dark lid of sheet.png and sticker.jpg.
  eyes: {
    at: [35, 4], size: [25, 35], shape: 'round', lid: 0.15, low: 'gold', split: 0.1, stroke: 'choc',
    brow: { fill: 'choc', lift: -6.4, long: 28, width: 4.6 },
    shine: { fill: 'fur', at: [0.16, -0.12], size: [0.27, 0.2] },
  },
  // The small dark nose of sheet.png and sticker.jpg, and their crooked little smile, which goes up at his left.
  nose: { at: [0, 17], shape: 'triangle', size: [12, 8.5], fill: 'choc' },
  mouth: { at: [0, 28], ink: 'choc', rest: [[-8, -0.8], [-6.4, 1.8], [-3.4, 2.4], [0, -0.8, 1], [3.4, 2.4], [6.8, 1.6], [9.4, -2.8]] },
  blush: { at: [59, 27], size: [23, 13], tilt: 8 },
  marks: [
    // The tan of his forehead runs down between his eyes.
    { half: [[0, -90], [110, -80], [120, -30], [74, -5], [46, -7], [25, -4], [15, 7], [0, 15]], fill: 'tan' },
    // The pale brows of sheet.png and sticker.jpg, which show over the fringe. In cream, as the fur's own color would edge the fringe with shade.
    { on: 'fringe', points: [[29, -27, 1], [45, -39, 1], [45, -33], [57, -34, 1], [46, -25]], fill: 'cream', pair: true },
    // The tan of his shoulders goes on over his back and flanks to the root of the tail.
    { on: 'body', turn: 180, half: [[0, 10], [56, 24], [66, 62], [70, 96], [60, 122], [0, 130]], fill: 'tan' },
    { on: 'body', shape: 'oval', at: [48, 54], size: [34, 20], tilt: 38, fill: 'tan', pair: true },
    // The third stripe of each upper arm is a short one, on the outer side.
    { on: 'arm', t: 0.61, turn: 60, points: [[-8, 0, 1], [0, -2.2], [12, -2.4], [12, 2.4], [0, 1.6]], fill: 'choc' },
    // The crimson over his feet while they point at us.
    { on: 'foot', when: 'sit', points: [[8, 84], [96, 84], [96, 112], [72, 107, 1], [65, 113], [58, 107, 1], [51, 114], [44, 107, 1], [37, 113], [30, 107, 1], [8, 112]], fill: 'crimson' },
  ],
  ears: {
    at: [53, -54], tip: [88, -134], w: 84, face: 15, round: 0.7, fill: 'choc', inner: 'amber', inset: 0.4,
    fluff: { fill: 'fur', to: 0.48, teeth: 2, inset: 0.4 },
  },
  // A mop in two layers, each with a hem of its own, lock for lock as in icon.jpg: crimson over longer orange-red. One
  // broad lock falls between the eyes, off to his left, and one hangs past the outside of each eye. Either side of the
  // broad one the forehead shows. The last points go round the back.
  hair: {
    fill: 'crimson', proud: 10,
    hem: { line: [[-75, -34, 1], [-53, -42, 1], [-47, -20, 1], [-25, -56, 1], [-19, -34, 1], [-14, -46, 1], [-8, -32], [0, -19, 1], [3, -26, 1], [13, -19, 1], [19, -36], [21, -56, 1], [25, -36, 1], [31, -50, 1], [42, -40], [51, -21, 1], [57, -38, 1], [76, -32, 1],
      [92, -40, 1], [110, -14, 1], [120, -24, 1], [138, 4, 1], [150, -10, 1], [172, 10, 1], [186, -8, 1], [206, 8, 1], [218, -12, 1], [238, 0, 1], [250, -22, 1], [264, -10, 1]] },
    coat: [{ y: -44, n: 3, len: 14, r: 13, from: 112, down: 0.4 }, { y: -32, n: 4, len: 14, r: 13, from: 80, down: 0.7 }],
  },
  tufts: [
    // The crimson of the mop shows again behind the last orange-red lock, over the cheek.
    { path: [[78, -2, 2], [91, 5, -4], [101, 17, -12]], r: [10, 9, 1.5], fill: 'crimson', pair: true },
  ],
  extras: [
    { on: 'head', name: 'fringe', wrap: 'head', key: 109, fill: 'flame', proud: 9.5,
      hem: { line: [[-80, 3, 1], [-55, -1, 1], [-42, 18, 1], [-42, -4, 1], [-19, -31, 1], [-12, -12], [2, 2, 1], [5, -5, 1], [12, -1, 1], [14, -14, 1], [18, -13, 1], [21, -28, 1], [37, -12, 1], [42, 16, 1], [54, -1, 1], [80, 3, 1],
        [87, -5, 1], [96, 10], [108, 22, 1], [114, 4, 1], [126, 20], [140, 33, 1], [148, 14, 1], [160, 30], [176, 40, 1], [184, 18, 1], [196, 28], [212, 34, 1], [218, 12, 1], [230, 22], [244, 26, 1], [250, 4, 1], [259, 14], [268, 16, 1], [274, -5, 1]] } },
  ],
  // The curl leans forward as it hooks, so that it is a curl from the side too.
  horns: [
    { path: [[-13, -72, 2], [-25, -94, 2], [-14, -115, 8], [14, -116, 16]], r: [9, 11.5, 9, 1.2], fill: 'crimson' },
    { path: [[-26, -70, 6], [-46, -86, 8], [-66, -92, 8]], r: [16, 10, 1.5], name: 'hair', fill: 'crimson' },
    { path: [[20, -70, 6], [34, -88, 8], [47, -103, 8]], r: [16, 10, 1.5], name: 'hair', fill: 'crimson' },
  ],
  fur: { head: [{ y: 12, n: 5, len: 20, r: 13, from: 70, down: 0.15 }, { y: 32, n: 5, len: 18, r: 13, from: 62, down: 0.5 }] },
  neck: { fill: 'fur', hem: { n: 7, front: 74, back: 70, depth: 9 }, r: [30, 18, 31] },
  body: { fill: 'creamShade' },
  // Tan shoulders, chocolate stripes on the upper arm, and amber flames over the chocolate paws.
  arms: {
    fill: 'cream',
    zones: [{ from: 0, to: 0.2, fill: 'tan' }, { from: 0.27, to: 0.35, fill: 'choc' }, { from: 0.42, to: 0.5, fill: 'choc' },
      { from: 0.77, to: 0.95, fill: 'amber', teeth: 3 }, { from: 0.94, fill: 'choc', teeth: 3 }],
  },
  legs: { fill: 'cream', zones: [{ from: 0.42, to: 0.72, fill: 'crimson', teeth: 3, grow: 1 }, { from: 0.66, fill: 'choc', teeth: 3 }] },
  // Forepaws and hind feet are one color, so the feet stand out to the side, clear of the paws.
  sit: { hand: [15, 117, 38], knee: [44, 113, 18], ankle: [52, 120, 38], foot: { c: [52, 118, 38], r: [18.5, 15, 17] } },
  // The crimson, the amber and the tan lie on the side towards the body, in that order from the tip, and lick back
  // towards the root like flames; a cream lock climbs the outer side nearly to the point.
  tail: {
    fill: 'cream',
    path: [[0, 0, 0], [42, 2, -22], [84, -10, -28], [108, -46, -24], [115, -88, -18], [121, -124, -12]], r: [10, 22, 30, 27, 17, 1.5],
    plume: { from: 0.45, to: 0.78, rings: 3, n: 5, len: 0.9 },
    zones: [{ from: 0.74, fill: 'crimson' }],
    tufts: [{ t: 0.4, to: [46, 14, 0], r: 15 }, { t: 0.58, to: [33, -52, 0], r: 17, over: true },
      { t: 0.44, to: [-44, 14, 0], r: 15, fill: 'tan', over: true }, { t: 0.5, to: [-22, 44, 0], r: 15, fill: 'tan', over: true },
      { t: 0.6, to: [-36, 38, 0], r: 17, fill: 'amber', over: true }, { t: 0.58, to: [-14, 46, 0], r: 15, fill: 'amber', over: true },
      { t: 0.74, to: [-32, 40, 0], r: 16, fill: 'crimson', over: true }, { t: 0.72, to: [-12, 42, 0], r: 15, fill: 'crimson', over: true }],
  },
});
