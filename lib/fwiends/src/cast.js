/*
 * The cast: who each friend belongs to, which media its owner has agreed to, and who knows whom.
 * The data is lib/fwiends/characters/cast.js; this file only answers questions about it.
 */
(function (PF) {
  'use strict';
  const cast = {
    host: null, friends: {}, order: [],
    define({ host, friends, know = [], optIn = {} }) {
      Object.assign(cast, { host, friends, order: Object.keys(friends), pairs: new Set(know.map((pair) => [...pair].sort().join('+'))), optIn });
    },
    /** Whether the owner of a friend has agreed to a medium: 'gallery' (anything on the page) or 'video'. */
    agreed: (id, medium) => Boolean(cast.friends[id]?.agreed.includes(medium)),
    /** Whether two friends may stand side by side and talk: the host knows everyone. */
    know: (a, b) => a === cast.host || b === cast.host || cast.pairs.has([a, b].sort().join('+')),
    /** Whether two friends may touch or compete: they know each other, and the owner of each has agreed to it with the other. */
    mayTouch: (a, b) => a !== b && cast.know(a, b) && lets(a, b) && lets(b, a),
  };
  const lets = (id, other) => cast.optIn[id] === 'anybody' || Boolean(cast.optIn[id]?.includes(other));
  PF.cast = cast;
})(globalThis.PhyFriends);
