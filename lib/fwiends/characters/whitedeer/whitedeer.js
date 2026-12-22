/*
 * WhiteDeer, an ocean deer. Color standard: the flat fills of examples/IMG_8961.PNG, with the pale blue
 * fur deepened a little so that it holds on paper.
 * Owner's wish: he wears the white sailor suit and the sailor hat with its gold anchor; no paintbrush.
 */
PhyFriends.define('whitedeer', {
  palette: {
    fur: '#b9dcf4', white: '#eff1f5', iris: '#3c9fe6', blush: '#f6bcc4',
    glow: '#78dcf6', antler: '#3c88f0', inner: '#8ecdf4', paw: '#82bff0',
    navy: '#3a60ae', scarf: '#263f7c', gold: '#dcae3e',
  },
  eyes: { at: [33, 4], size: [14, 32], fill: 'iris', low: 'glow', split: 0.1 },
  blush: { at: [55, 29] },
  marks: [
    // The white face, split by a blaze of fur, and a brow.
    { half: [[0, 20, 1], [9, -2], [20, -24], [42, -32], [66, -14], [88, 22], [60, 64], [0, 78]], fill: 'white' },
    { shape: 'oval', at: [36, -27], size: [21, 11], tilt: -10, fill: 'inner', pair: true },
    // The anchor on the hat.
    { on: 'hat', shape: 'ring', at: [-19, -89], size: [6, 6], width: 2.6, fill: 'gold' },
    { on: 'hat', shape: 'line', at: [-19, -79], points: [[0, -7], [0, 9]], width: 3.2, fill: 'gold' },
    { on: 'hat', shape: 'line', at: [-19, -79], points: [[-9, 2], [-6, 8], [0, 10], [6, 8], [9, 2]], width: 3.2, fill: 'gold' },
  ],
  ears: { at: [62, -34], tip: [132, -84], w: 58, face: 10, round: 0.6, waist: 0.4, fill: 'fur', inner: 'inner', inset: 0.3 },
  tufts: [
    { path: [[72, -2, -10], [90, 0, -10], [106, 8, -10]], r: [15, 12, 2], pair: true },
    { path: [[66, 22, -8], [84, 28, -8], [98, 40, -8]], r: [15, 12, 2], pair: true },
  ],
  horns: [
    { path: [[38, -62, -8], [50, -98, -10], [46, -146, -10]], r: [9, 9.5, 8.5], fill: 'antler', pair: true },
    { path: [[49, -110, -10], [66, -122, -10], [72, -138, -10]], r: [8, 8, 7], fill: 'antler', pair: true },
    { path: [[44, -88, -10], [28, -104, -10], [22, -122, -10]], r: [7, 7.5, 6.5], fill: 'antler', pair: true },
    // The fringe, swept over one side.
    { path: [[-52, -44, 40], [-34, -30, 66], [-4, -16, 78]], r: [15, 14, 1.5], fill: 'fur' },
    { path: [[-46, -50, 44], [-57, -30, 54], [-58, -4, 58]], r: [13, 11, 1.5], fill: 'fur' },
  ],
  neck: {
    fill: 'navy', r: [40, 20, 34],
    hem: { line: [[0, 94, 1], [42, 74], [95, 72], [130, 92, 1], [180, 94]], sym: true },
    bands: [{ from: { line: [[0, 84, 1], [42, 66], [95, 64], [128, 84, 1], [180, 86]], sym: true }, to: { line: [[0, 88, 1], [42, 69], [95, 67], [129, 88, 1], [180, 90]], sym: true }, fill: 'white' }],
  },
  body: { fill: 'fur' },
  coat: { fill: 'white', hem: 126, proud: 5, skirt: 0.85, bands: [{ from: 113, to: 116, fill: 'navy' }, { from: 119, to: 126, fill: 'navy' }] },
  arms: { fill: 'white', r: [13.5, 12.5], zones: [{ from: 0.46, to: 0.6, fill: 'navy', grow: 1.5 }, { from: 0.6, fill: 'fur' }], hand: 'paw' },
  legs: { zones: [{ from: 0.55, fill: 'paw' }] },
  tail: { fill: 'fur', path: [[0, 0, 0], [32, 2, -14], [68, -14, -18], [84, -58, -14]], r: [9, 20, 23, 2], zones: [{ from: 0.62, fill: 'white', teeth: 3, grow: 2 }] },
  extras: [
    // The hat: a soft crown, a ribbon round it with two tails.
    { on: 'head', name: 'hat', at: [-4, -72, 2], r: [62, 29, 56], tilt: -8, fill: 'white' },
    { on: 'head', name: 'brim', wrap: 'hat', top: -62, hem: -52, proud: 0, skirt: 0.9, fill: 'white' },
    { on: 'head', name: 'ribbon', wrap: 'hat', top: -55, hem: -45, proud: 1.5, skirt: 0.9, fill: 'scarf' },
    { on: 'head', path: [[55, -56, 10], [72, -34, 14], [74, -10, 16], [70, 6, 16]], r: [3, 5, 7, 1.5], fill: 'scarf', step: 1 },
    { on: 'head', path: [[55, -56, 6], [80, -40, 8], [91, -18, 8], [95, 0, 8]], r: [3, 5, 7, 1.5], fill: 'scarf', step: 1 },
    // The neckerchief.
    { on: 'body', path: [[0, 92, 40], [-7, 102, 45], [-12, 117, 46]], r: [4, 6.5, 2], fill: 'scarf', step: 1 },
    { on: 'body', path: [[0, 92, 40], [9, 101, 45], [16, 114, 46]], r: [4, 6.5, 2], fill: 'scarf', step: 1 },
    { on: 'body', at: [0, 92, 42], r: [6.5, 5.5, 5], fill: 'scarf', step: 2 },
  ],
});
