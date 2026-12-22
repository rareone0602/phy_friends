/*
 * The cast: who each friend belongs to, which media its owner has agreed to, and who knows whom.
 * The data is lib/fwiends/characters/cast.js; this file only answers questions about it.
 */
(function (PF) {
  'use strict';
  const cast = {
    host: null, friends: {}, order: [],
    define({ host, friends, know = [], optIn = [] }) {
      const has = (pairs) => new Set(pairs.map((pair) => [...pair].sort().join('+')));
      Object.assign(cast, { host, friends, order: Object.keys(friends), pairs: has(know), touching: has(optIn) });
    },
    /** Whether the owner of a friend has agreed to a medium: 'gallery' (anything on the page) or 'video'. */
    agreed: (id, medium) => Boolean(cast.friends[id]?.agreed.includes(medium)),
    /** Whether two friends may stand side by side and talk: the host knows everyone. */
    know: (a, b) => a === cast.host || b === cast.host || cast.pairs.has([a, b].sort().join('+')),
    mayTouch: (a, b) => cast.touching.has([a, b].sort().join('+')),
  };
  PF.cast = cast;
})(globalThis.PhyFriends);
