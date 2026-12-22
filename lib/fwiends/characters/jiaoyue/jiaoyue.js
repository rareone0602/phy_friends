/*
 * jiaoyue, a lavender dog with a white face and chest, gray brow dots and a big purple tail with a white end. Color
 * standard: examples/PENUP_20261001_192151.png; the closed eyes are from examples/work_9.png. The pale lavender, blue
 * and gray are deepened so that they hold on paper, and the white takes a little of the lavender, one clear step
 * lighter than the fur beside it.
 * Owner's and phy's wish: the beaded clip on the left ear is left out.
 */
PhyFriends.define('jiaoyue', {
  palette: {
    fur: '#cfc3ea', white: '#ebe6ef', iris: '#58b2e4', blush: '#f8bcd0', ear: '#b9abe6',
    inner: '#9685dc', purple: '#8573c0', brow: '#9c9aa8', lash: '#4e3c50',
  },
  head: { r: [84, 70, 74], cheeks: 0.06 },
  eyes: { at: [33, 1], size: [15, 34], fill: 'lash', low: 'iris', split: -0.26, stroke: 'lash' },
  blush: { at: [55, 28], size: [22, 12] }, // The pictures draw none; phy's approved drawing gives this soft pink.
  marks: [
    { half: [[0, 8], [11, 3], [20, -10], [36, -18], [54, -13], [74, 2, 1], [72, 10], [96, 15, 1], [84, 28], [96, 42, 1], [64, 64], [0, 78]], fill: 'white' },
    { shape: 'oval', at: [31, -36], size: [17, 12], tilt: -24, fill: 'brow', pair: true },
  ],
  // Broad at the root and round at the tip.
  ears: { at: [50, -50], tip: [90, -138], w: 80, face: 20, round: 0.78, fill: 'ear', inner: 'inner', inset: 0.38 },
  tufts: [
    { path: [[-24, -62, 8], [-38, -82, 12], [-42, -96, 14]], r: [17, 9, 1.5] },
    { path: [[-10, -66, 8], [-14, -90, 12], [-10, -110, 14]], r: [18, 10, 1.5] },
    { path: [[8, -66, 8], [16, -88, 12], [28, -104, 14]], r: [18, 10, 1.5] },
    { path: [[24, -62, 6], [38, -78, 10], [54, -82, 12]], r: [16, 9, 1.5] },
    { path: [[68, -8, -8], [92, -2, -10], [111, 0, -12]], r: [19, 9.5, 1.5], pair: true },
    { path: [[68, 16, -8], [86, 27, -8], [104, 39, -8]], r: [18, 9.5, 1.5], pair: true },
  ],
  neck: { fill: 'white', hem: { n: 9, front: 104, back: 86, depth: 14 }, r: [42, 20, 35] },
  // The forelegs stand side by side in front, between the hind feet.
  sit: { elbow: [26, 92, 28], hand: [17, 119, 38], knee: [42, 112, 20], ankle: [47, 117, 34], foot: { c: [49, 119, 38], r: [18, 14, 16] } },
  arms: { zones: [{ from: 0.66, fill: 'white', teeth: 3 }] },
  legs: { foot: 'white', zones: [{ from: 0.78, fill: 'white', teeth: 3 }] },
  // It rises behind the right hip (the viewer's left), as in both pictures.
  tail: {
    fill: 'purple', path: [[0, 0, 0], [-38, 6, -20], [-78, -8, -30], [-104, -50, -26], [-100, -108, -18]], r: [9, 22, 31, 28, 3],
    zones: [{ from: 0.62, fill: 'white', teeth: 4, grow: 2 }],
    tufts: [{ t: 0.5, to: [-45, 12, 0], r: 18 }, { t: 0.78, to: [34, -26, 4], r: 15, fill: 'white' }],
  },
});
