/*
 * WhiteDeer, an ocean deer. Color standard: the flat fills of examples/IMG_8961.PNG, with the pale blue
 * fur deepened a little so that it holds on paper.
 * Owner's wish: he wears the white sailor suit and the sailor hat with its gold anchor; no paintbrush.
 */
PhyFriends.define('whitedeer', {
  palette: {
    fur: '#b9dcf4', white: '#e6ecf5', iris: '#3c9fe6', blush: '#f6bcc4',
    glow: '#78dcf6', antler: '#3c88f0', inner: '#82c8f3', paw: '#82bff0',
    navy: '#3a60ae', scarf: '#263f7c', gold: '#dcae3e',
  },
  eyes: { at: [33, 4], size: [14, 32], fill: 'iris', low: 'glow', split: 0.1 },
  blush: { at: [55, 28], tilt: 8 },
  marks: [
    // The white face, split by a blaze of fur, and the spot over his left eye, on its edge.
    { half: [[0, 20, 1], [9, -2], [20, -24], [42, -32], [66, -14], [85, 20], [56, 54], [0, 67]], fill: 'white' },
    { shape: 'oval', at: [38, -31], size: [27, 14], tilt: -8, fill: 'inner' },
    // The pink pads of his palms, and the cleft of each hoof.
    { on: 'hand', when: 'sit', shape: 'oval', at: [23, 119], size: [12, 9], fill: 'blush' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [15.5, 111], size: [5, 5.5], fill: 'blush' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [23, 109], size: [5, 5.5], fill: 'blush' },
    { on: 'hand', when: 'sit', shape: 'oval', at: [30.5, 111], size: [5, 5.5], fill: 'blush' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [54, 125], size: [6, 15], fill: 'pawShade' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [22, 180], size: [6, 13], fill: 'pawShade' },
    // The anchor on the hat.
    { on: 'hat', shape: 'ring', at: [-19, -93], size: [6, 6], width: 2.6, fill: 'gold' },
    { on: 'hat', shape: 'line', at: [-19, -83], points: [[0, -7], [0, 9]], width: 3.2, fill: 'gold' },
    { on: 'hat', shape: 'line', at: [-19, -83], points: [[-9, 2], [-6, 8], [0, 10], [6, 8], [9, 2]], width: 3.2, fill: 'gold' },
  ],
  // Broad leaves, tipped well out, with a tuft of fur in his left one.
  ears: {
    at: [62, -40], tip: [125, -108], w: 70, face: 8, round: 0.85, waist: 0.5, fill: 'fur', inner: 'inner', inset: 0.3,
    L: { fluff: { fill: 'fur', to: 0.3 } },
  },
  tufts: [
    { path: [[72, -2, -10], [90, 0, -10], [106, 8, -10]], r: [15, 12, 2], pair: true },
    { path: [[66, 22, -8], [84, 28, -8], [98, 40, -8]], r: [15, 12, 2], pair: true },
  ],
  horns: [
    // Each antler is a stout beam that leans out, with a tine low on its outside and a fork on its inside at the top.
    { path: [[46, -79, -8], [54, -108, -10], [54, -152, -10]], r: [9, 9.5, 8.5], fill: 'antler', pair: true },
    { path: [[50, -92, -10], [70, -106, -10], [80, -126, -10]], r: [8, 8.5, 7.5], fill: 'antler', pair: true },
    { path: [[54, -118, -10], [40, -128, -10], [32, -144, -10]], r: [7.5, 8, 7], fill: 'antler', pair: true },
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
  arms: { fill: 'white', r: [13.5, 12.5], zones: [{ from: 0.4, to: 0.6, fill: 'navy', grow: 1.5 }, { from: 0.46, to: 0.51, fill: 'white', grow: 1.7 }, { from: 0.6, fill: 'fur' }], hand: 'paw' },
  sit: { hand: [23, 114, 44], knee: [44, 110, 22], ankle: [50, 114, 36], foot: { c: [54, 116, 42], r: [18, 16, 14] } },
  legs: { zones: [{ from: 0.55, fill: 'paw' }] },
  // A deer's short flag: pale blue above, with a white underside cut into tufts.
  tail: {
    fill: 'white', path: [[0, 0, 0], [30, 2, -14], [60, -12, -20], [78, -48, -16]], r: [9, 18, 20, 2], zones: [{ from: 0, to: 0.24, fill: 'fur' }],
    tufts: [{ t: 0.5, to: [38, 4, 0], r: 13, fill: 'white' }, { t: 0.2, to: [38, -14, 0], r: 15, fill: 'fur', over: true }, { t: 0.42, to: [30, -44, 0], r: 15, fill: 'fur', over: true }],
  },
  extras: [
    // The hat: a soft crown, and a ribbon with two tails, which lies round the head itself, so that it holds from below.
    { on: 'head', name: 'hat', at: [-4, -80, 1], r: [66, 23, 60], tilt: -8, fill: 'white' },
    { on: 'head', name: 'brim', wrap: 'hat', top: -72, hem: -65, proud: 0, skirt: 0.95, fill: 'white' },
    {
      on: 'head', name: 'ribbon', wrap: 'head', key: 117, proud: 2.5, fill: 'scarf',
      top: { line: [[-90, -53], [0, -62], [90, -71], [180, -62]] }, hem: { line: [[-90, -41], [0, -50], [90, -59], [180, -50]] },
    },
    { on: 'head', path: [[55, -56, 10], [72, -34, 14], [74, -10, 16], [70, 6, 16]], r: [3, 5, 7, 1.5], fill: 'scarf', step: 1 },
    { on: 'head', path: [[55, -56, 6], [80, -40, 8], [91, -18, 8], [95, 0, 8]], r: [3, 5, 7, 1.5], fill: 'scarf', step: 1 },
    // The neckerchief.
    { on: 'body', path: [[0, 92, 40], [-7, 102, 45], [-12, 117, 46]], r: [4, 6.5, 2], fill: 'scarf', step: 1 },
    { on: 'body', path: [[0, 92, 40], [9, 101, 45], [16, 114, 46]], r: [4, 6.5, 2], fill: 'scarf', step: 1 },
    { on: 'body', at: [0, 92, 42], r: [6.5, 5.5, 5], fill: 'scarf', step: 2 },
  ],
});
