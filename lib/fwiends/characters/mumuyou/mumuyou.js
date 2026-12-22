/*
 * mumuyou, a white fox with a messy cream mop. Colors from the color bar of examples/sheet.png; the white
 * is warmed and deepened a step, and the cream too, so that both hold on paper and against each other. The
 * owner's decisions: the right eye is blue and the left is yellow, with no ring round the yellow one.
 */
PhyFriends.define('mumuyou', {
  palette: {
    fur: '#f1e8e8', iris: '#4aa6e8', gold: '#edb51f', blush: '#fbb9bf',
    hair: '#f7e1ab', sky: '#8accf7', pink: '#fca6ae', salmon: '#fa8f90', yellow: '#fad64e',
  },
  eyes: { R: { fill: 'iris' }, L: { fill: 'gold' } },
  blush: { at: [55, 27], size: [25, 13] },
  marks: [
    { shape: 'diamond', at: [-23, -29], size: [16, 21], tilt: 8, fill: 'sky' }, // Over the right eye, in the parting of the locks.
    // Partings in the mop, from the crown out.
    { on: 'hair', shape: 'leaf', at: [-46, -52], size: [5, 32], tilt: 24, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [40, -40], size: [5, 26], tilt: -26, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [0, -26], size: [5, 44], tilt: 8, turn: 75, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [0, -26], size: [5, 44], tilt: -8, turn: -75, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [-24, -12], size: [6, 58], tilt: -14, turn: 180, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [26, -12], size: [6, 58], tilt: 14, turn: 180, fill: 'hairShade' },
    // The mark on the left shoulder: a blue ring between two yellow arcs.
    { on: 'armL', shape: 'oval', t: 0.42, turn: 25, size: [17, 34], fill: 'yellow' },
    { on: 'armL', shape: 'oval', t: 0.42, turn: 25, size: [26, 25], fill: 'fur' },
    { on: 'armL', shape: 'oval', t: 0.42, turn: 25, size: [19, 19], fill: 'sky' },
    { on: 'armL', shape: 'oval', t: 0.42, turn: 25, size: [9, 9], fill: 'fur' },
    { on: 'armR', shape: 'oval', t: 0.5, turn: -75, size: [22, 19], fill: 'sky' }, // The right elbow.
    // The moon on the tail, open towards the tip, with a blue star in it.
    { on: 'tail', shape: 'oval', t: 0.54, turn: 8, size: [32, 32], fill: 'yellow' },
    { on: 'tail', shape: 'oval', t: 0.57, turn: 14, size: [22, 22], fill: 'fur' },
    { on: 'tail', shape: 'oval', t: 0.62, turn: 26, size: [8, 8], fill: 'sky' },
  ],
  ears: {
    at: [48, -56], tip: [74, -146], w: 60, face: 16, round: 0.6, fill: 'sky', inner: 'pink', inset: 0.3,
    fluff: { fill: 'fur', to: 0.4 },
  },
  hair: {
    fill: 'hair', proud: 7, flare: 7,
    hem: { tips: [[-84, 34, 4], [-62, 16, -28], [-43, -12, -62], [9, -8, -42], [25, -24, -46], [43, -2, -34], [62, 18, -10], [84, 34, 12]], back: 36, depth: 20 },
  },
  tufts: [
    { path: [[74, 12, -8], [93, 15, -8], [108, 25, -8]], r: [14, 10, 1.5], pair: true },
    { path: [[68, 30, -8], [84, 36, -8], [96, 49, -8]], r: [13, 9, 1.5], pair: true },
  ],
  horns: [ // The curl on the crown and the loose ends of the mop.
    { path: [[2, -74, 4], [-12, -104, 6], [2, -132, 6], [26, -140, 6]], r: [9, 8, 6, 1], fill: 'hair' },
    { path: [[-22, -70, 6], [-38, -86, 8], [-58, -90, 8]], r: [14, 9, 1], fill: 'hair' },
    { path: [[26, -70, 6], [42, -84, 8], [60, -86, 8]], r: [14, 9, 1], fill: 'hair' },
    { path: [[78, -34, -4], [94, -20, -6], [108, -14, -8]], r: [13, 9, 1], fill: 'hair', pair: true },
    { path: [[80, -12, -8], [95, 0, -12], [103, 15, -14]], r: [13, 9, 1], fill: 'hair', pair: true },
  ],
  neck: { fill: 'fur', hem: { n: 7, front: 94, back: 76, depth: 11 }, r: [31, 18, 31] },
  arms: { L: { zones: [{ from: 0.64, fill: 'pink', teeth: 3 }] } },
  legs: { zones: [{ from: 0.42, fill: 'sky', teeth: 3 }] },
  tail: {
    zones: [{ from: 0.72, fill: 'salmon', teeth: 4 }],
    tufts: [{ t: 0.8, to: [-26, -22, 4], r: 13, fill: 'salmon' }, { t: 0.5, to: [38, 6, 0], r: 13 }],
  },
  // The long tail of hair at the nape, with its red tie, falling behind the left shoulder.
  extras: [{
    on: 'body', name: 'ponytail', step: 12, path: [[12, 44, -40], [32, 62, -50], [46, 90, -50], [44, 124, -42]], r: [8, 12, 11, 1],
    fill: 'hair', zones: [{ from: 0.2, to: 0.32, fill: 'salmon', grow: 1.5 }],
  }],
});
