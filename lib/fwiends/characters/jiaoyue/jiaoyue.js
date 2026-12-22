/*
 * jiaoyue, a lavender dog. Color standard: examples/PENUP_20261001_192151.png, with the pale lavender,
 * blue and gray deepened a little so that they hold on paper; the closed eyes are from examples/work_9.png.
 * Owner's and phy's wish: the beaded clip on the left ear is left out.
 */
PhyFriends.define('jiaoyue', {
  palette: {
    fur: '#dcd2ee', white: '#f0eff4', iris: '#64b6e6', ear: '#c5b5e9',
    inner: '#ab95e4', purple: '#9080c4', brow: '#b4b2bc', lash: '#4e3c50',
  },
  eyes: { at: [33, 1], size: [15, 34], fill: 'lash', low: 'iris', split: -0.26, stroke: 'lash' },
  blush: null, // None in the owner's pictures.
  marks: [
    { half: [[0, 8], [11, 3], [20, -10], [36, -18], [54, -12], [68, 5], [94, 5], [90, 34], [62, 64], [0, 78]], fill: 'white' },
    { shape: 'oval', at: [29, -37], size: [16, 11], tilt: -16, fill: 'brow', pair: true },
  ],
  ears: { at: [50, -50], tip: [88, -142], w: 76, face: 20, round: 0.6, fill: 'ear', inner: 'inner', inset: 0.36 },
  tufts: [
    { path: [[-20, -66, 6], [-30, -86, 10], [-30, -102, 12]], r: [17, 9, 1.5] },
    { path: [[-2, -68, 8], [0, -90, 12], [8, -110, 14]], r: [18, 10, 1.5] },
    { path: [[18, -66, 6], [26, -84, 10], [42, -94, 12]], r: [17, 9, 1.5] },
    { path: [[68, -8, -8], [92, -2, -10], [111, 0, -12]], r: [19, 9.5, 1.5], pair: true },
    { path: [[68, 16, -8], [86, 27, -8], [104, 39, -8]], r: [18, 9.5, 1.5], pair: true },
  ],
  neck: { fill: 'white', hem: { n: 9, front: 97, back: 84, depth: 12 }, r: [42, 20, 35] },
  arms: { zones: [{ from: 0.74, fill: 'white', teeth: 3 }] },
  legs: { foot: 'white' },
  tail: {
    fill: 'purple', path: [[0, 0, 0], [38, 6, -20], [78, -8, -30], [104, -50, -26], [104, -108, -18]], r: [9, 22, 31, 28, 3],
    zones: [{ from: 0.68, fill: 'white', teeth: 3, grow: 2 }],
    tufts: [{ t: 0.5, to: [47, 12, 0], r: 18 }, { t: 0.8, to: [37, -22, 4], r: 15, fill: 'white' }],
  },
});
