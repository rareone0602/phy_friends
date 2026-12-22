/*
 * Terry, a yellow plush toy. Colors from examples/front.png and sitting.png: butter yellow all over,
 * with a pale bib and a pale curled tail. He is stuffed, so his ears are pads, dark on the inside, and
 * he has no tufts of fur.
 */
PhyFriends.define('terry', {
  palette: {
    fur: '#f6dc8c', pale: '#f1e9d6', iris: '#3f3530', blush: '#f3b48c',
    flap: '#6b5648', felt: '#4d423e',
  },
  head: { r: [80, 72, 74], cheeks: 0.06 },
  eyes: { at: [31, 6], size: [16, 33] },
  blush: { at: [53, 30] },
  marks: [
    { shape: 'oval', at: [0, 24], size: [38, 34], turn: 84, fill: 'flap', pair: true }, // Under the ear.
    { on: 'foot', when: 'sit', shape: 'oval', at: [36, 118], size: [21, 22], fill: 'felt' }, // The soles.
  ],
  ears: { kind: 'pad', at: [46, -70, -14], tip: [90, 26, -24], fill: 'fur', w: 78, thick: 27 },
  neck: { fill: 'pale', hem: { n: 11, front: 90, back: 82, depth: 8 }, r: [38, 18, 33] },
  tail: { kind: 'curl', fill: 'pale' },
  extras: [{ on: 'body', name: 'swirl', path: [[74, 88, -44], [70, 72, -42], [56, 70, -40], [52, 84, -38]], r: [8, 9, 8, 4], fill: 'pale' }],
});
