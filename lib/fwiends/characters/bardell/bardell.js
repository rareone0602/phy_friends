/*
 * BarDell, a maple syrup puppy. Colors from examples/icon.jpg; the body, its markings and the amber
 * eyes from sheet.png. The hair is a crimson flame over lower locks of orange-red.
 */
PhyFriends.define('bardell', {
  palette: {
    fur: '#f5e4cb', iris: '#a9560f', amber: '#fbaa3a', blush: '#f9b9ac', crimson: '#c6293c',
    flame: '#e25f45', tan: '#ebaa66', choc: '#6a452c',
  },
  eyes: { fill: 'iris', low: 'amber', split: 0.1, stroke: 'choc' },
  blush: { at: [54, 28] },
  marks: [
    { half: [[0, -90], [110, -80], [120, -10], [70, 3], [0, 5]], fill: 'tan' },
    { on: 'arm', shape: 'pill', t: 0.34, size: [5.5, 34], tilt: 90, turn: 40, fill: 'choc' },
    { on: 'arm', shape: 'pill', t: 0.5, size: [5.5, 30], tilt: 90, turn: 45, fill: 'choc' },
  ],
  ears: {
    at: [48, -54], tip: [76, -142], w: 68, face: 15, round: 0.65, fill: 'choc', inner: 'amber', inset: 0.32,
    fluff: { fill: 'fur', to: 0.5 },
  },
  hair: {
    fill: 'crimson', proud: 7, flare: 5, trim: { fill: 'flame', width: 17 },
    hem: { tips: [[-76, 32], [-54, 12, -26], [-24, -22, -42], [-4, -6, -34], [14, -12, -42], [50, 10, -28], [74, 34]], back: 34 },
  },
  tufts: [{ path: [[72, 19, -8], [91, 25, -8], [105, 38, -8]], r: [17, 12, 1.5], pair: true }],
  horns: [
    { path: [[4, -72, 4], [-10, -98, 6], [2, -122, 8], [32, -122, 8]], r: [12, 14, 11, 1.5], fill: 'crimson' },
    { path: [[-26, -70, 6], [-42, -84, 8], [-60, -88, 8]], r: [15, 9, 1.5], fill: 'crimson' },
    { path: [[30, -70, 6], [46, -80, 8], [64, -80, 8]], r: [15, 9, 1.5], fill: 'crimson' },
  ],
  neck: { fill: 'fur', hem: { n: 7, front: 88, back: 74, depth: 9 }, r: [30, 18, 31] },
  arms: { zones: [{ from: 0, to: 0.24, fill: 'tan' }, { from: 0.66, to: 0.86, fill: 'amber', teeth: 3 }, { from: 0.8, fill: 'choc', teeth: 3 }] },
  legs: { zones: [{ from: 0.3, to: 0.62, fill: 'crimson', teeth: 3 }, { from: 0.58, fill: 'choc', teeth: 3 }] },
  tail: {
    zones: [{ from: 0.62, to: 0.82, fill: 'amber', teeth: 4 }, { from: 0.78, fill: 'crimson', teeth: 4 }],
    tufts: [{ t: 0.84, to: [-28, -16, 4], r: 13, fill: 'crimson' }, { t: 0.5, to: [38, 4, 0], r: 13 }],
  },
});
