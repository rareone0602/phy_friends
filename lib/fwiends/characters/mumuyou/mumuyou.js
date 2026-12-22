/*
 * mumuyou, a white fox. Colors from the color bar of examples/sheet.png; the hair is a little deeper
 * than the bar's cream, so that it holds against white fur and paper. The owner's decisions: the right
 * eye is blue and the left is yellow, with no ring round the yellow one.
 */
PhyFriends.define('mumuyou', {
  palette: {
    fur: '#efeef3', iris: '#58b4ee', gold: '#f2c52e', blush: '#fbc0c4',
    hair: '#f8e4b0', sky: '#93d3f9', pink: '#fdacb3', salmon: '#fb9391', yellow: '#fbdc5c',
  },
  eyes: { R: { fill: 'iris' }, L: { fill: 'gold' } },
  blush: { at: [55, 26] },
  marks: [
    { shape: 'diamond', at: [-20, -29], size: [14, 18], tilt: 8, fill: 'sky' }, // Over the right eye, not in the middle.
    // The ringed mark on the left shoulder: two yellow arcs round a blue ring.
    { on: 'armL', shape: 'oval', t: 0.44, turn: 25, size: [15, 30], fill: 'yellow' },
    { on: 'armL', shape: 'oval', t: 0.44, turn: 25, size: [24, 22], fill: 'fur' },
    { on: 'armL', shape: 'oval', t: 0.44, turn: 25, size: [17, 17], fill: 'sky' },
    { on: 'armL', shape: 'oval', t: 0.44, turn: 25, size: [8, 8], fill: 'fur' },
    { on: 'armR', shape: 'oval', t: 0.5, turn: -75, size: [20, 17], fill: 'sky' }, // The right elbow.
    // The moon on the tail.
    { on: 'tail', shape: 'oval', t: 0.6, turn: 10, size: [24, 24], fill: 'yellow' },
    { on: 'tail', shape: 'oval', t: 0.62, turn: 16, size: [16, 16], fill: 'fur' },
    { on: 'tail', shape: 'oval', t: 0.66, turn: 34, size: [6, 6], fill: 'sky' },
  ],
  ears: {
    at: [48, -56], tip: [72, -144], w: 56, face: 16, round: 0.6, fill: 'sky', inner: 'pink', inset: 0.3,
    fluff: { fill: 'fur', to: 0.44 },
  },
  hair: {
    fill: 'hair', proud: 7, flare: 5,
    hem: { tips: [[-80, 34], [-56, 12, -30], [-36, -22, -56], [5, -14, -36], [18, -24, -50], [44, -8, -32], [62, 14, -16], [82, 34]], back: 34 },
  },
  tufts: [{ path: [[72, 19, -8], [91, 25, -8], [105, 38, -8]], r: [17, 12, 1.5], pair: true }],
  horns: [
    { path: [[4, -74, 4], [-10, -104, 6], [6, -130, 6], [24, -136, 6]], r: [9, 8, 6, 1.2], fill: 'hair' },
    { path: [[-24, -72, 6], [-38, -86, 8], [-54, -90, 8]], r: [13, 8, 1.2], fill: 'hair' },
    { path: [[28, -72, 6], [42, -84, 8], [56, -86, 8]], r: [13, 8, 1.2], fill: 'hair' },
  ],
  neck: { fill: 'fur', hem: { n: 7, front: 92, back: 72, depth: 10 }, r: [29, 18, 31] },
  arms: { L: { zones: [{ from: 0.74, fill: 'pink', teeth: 3 }] } },
  legs: { zones: [{ from: 0.42, fill: 'sky', teeth: 3 }] },
  tail: {
    zones: [{ from: 0.72, fill: 'salmon', teeth: 4 }],
    tufts: [{ t: 0.8, to: [-28, -18, 4], r: 13, fill: 'salmon' }, { t: 0.5, to: [38, 6, 0], r: 13 }],
  },
  // The thin tail of hair at the nape, with its red tie.
  extras: [{
    on: 'body', name: 'ponytail', step: 12, path: [[8, 44, -40], [16, 62, -50], [22, 88, -52], [14, 112, -48]], r: [7, 11, 9, 1.5],
    fill: 'hair', zones: [{ from: 0.2, to: 0.32, fill: 'salmon', grow: 1.5 }],
  }],
});
