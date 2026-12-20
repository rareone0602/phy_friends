/*!
 * phy_friends/orient-motions: six movements that turn a friend about all three axes (PhyFriends.orient).
 *
 * Each is a clip (PhyFriends.anim): the turn as quaternion keys (orient.track), read as the pose's yaw, pitch and
 * roll, layered with the rest of the body's movement. A friend stands for them.
 *
 *   pirouette  a hop and a whole turn on the spot with its arms out
 *   rolyPoly   a whole roll over sideways, landing dizzy: swirling eyes and a wobble that dies away
 *   somersault turned side-on, a forward flip tucked into a ball, landing with a squash, then a cheer facing the viewer
 *   puzzled    the head tilted and turned aside, one ear drooping, and back
 *   tumble     thrown up, it tumbles once over on a slanted axis, lands as a spring stands it up, dizzy, and an ear flops
 *   peek       leaning in toward the viewer to peek, and back
 *
 * Example:
 *
 *   const M = PhyFriends.orientMotions;
 *   PhyFriends.anim.play(PhyFriends.mount(el, 'phy'), M.clips.pirouette);
 *
 * Loads as a classic script after phyfriends.js and anim.js, before or after orient.js (PhyFriends.orientMotions), or
 * through require().
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const PF = require('./phyfriends.js');
    require('./anim.js'); require('./orient.js');
    module.exports = factory(PF);
  } else factory(root.PhyFriends);
})(typeof self !== 'undefined' ? self : this, function (PF) {
  'use strict';

  // orient.js may load after this file (pages load the library's files in name order), so it is looked up when a
  // movement is made.
  const A = PF.anim, I = [1, 0, 0, 0], O = new Proxy({}, { get: (_, k) => PF.orient[k] });
  const Z = [0, 0, 1], Y = [0, 1, 0];  // The viewer's axes: toward the viewer, and up.
  const stand = { stance: [[0, 'stand']] };

  // A damped wobble: amplitude a, period p seconds, dying away over `decay` seconds, from t0 to t0 + length, sampled
  // as track keys every `step` seconds.
  function wobble(a, p, decay, t0, length, step = 0.05) {
    const keys = [[0, 0]];
    for (let t = 0; t <= length + 1e-9; t += step) keys.push([t0 + t, a * Math.exp(-t / decay) * Math.sin((2 * Math.PI * t) / p), 'linear']);
    keys.push([t0 + length + step, 0, 'linear']);
    return keys;
  }

  const make = {
    // A hop and a whole turn to the viewer's right on the spot, its arms out, landing with a squash.
    pirouette: () => A.layer(
      O.track([[0, I], [0.32, I], [1.55, I, 'smooth', [Y, 360]], [2.4, I]]),
      A.track({
        ...stand,
        crouch: [[0, 0], [0.22, 9], [0.37, -3, 'out'], [1.49, -2], [1.7, 8, 'out'], [2.11, 0]],
        squash: [[0, 0], [0.22, -0.07], [0.37, 0.06, 'out'], [0.67, 0.02], [1.55, 0], [1.7, -0.1, 'out'], [2.11, 0]],
        y: [[0, 0], [0.3, 0], [0.61, -34, 'out'], [1.24, -30], [1.58, 0, 'in']],
        armL: [[0, 0], [0.22, -6], [0.48, 84, 'back'], [1.55, 84], [2.18, 0]],
        armR: [[0, 0], [0.22, -6], [0.48, 84, 'back'], [1.55, 84], [2.18, 0]],
        elbowL: [[0, 0], [0.48, -12], [1.55, -12], [2.18, 0]],
        elbowR: [[0, 0], [0.48, -12], [1.55, -12], [2.18, 0]],
        stepL: [[0, 0], [0.3, 0], [0.55, 6], [1.42, 6], [1.61, 0]],
        stepR: [[0, 0], [0.3, 0], [0.55, 6], [1.42, 6], [1.61, 0]],
        eyes: [[0, 'open'], [0.3, 'happy'], [2.05, 'open']],
        mouth: [[0, null], [0.3, 'w'], [2.18, null]],
        earL: [[0, 0], [0.48, -10, 'out'], [1.55, -6], [1.74, 10, 'out'], [2.3, 0]],
        earR: [[0, 0], [0.48, -10, 'out'], [1.55, -6], [1.74, 10, 'out'], [2.3, 0]],
        tail: [[0, 0], [0.55, 10], [1.17, -8], [1.8, 4], [2.4, 0]],
      }, { duration: 2.4 }),
    ),

    // Curled up, a whole roll over sideways (clockwise on the page), then a wobble that dies away, dizzy.
    rolyPoly: () => A.layer(
      O.track([[0, I], [0.25, I], [1.25, I, 'smooth', [Z, -360]], [3.0, I]]),
      A.track({
        ...stand,
        roll: wobble(16, 0.55, 0.5, 1.25, 1.6),
        // Lifted as it rolls, so that its ears and its tail, which reach past the middle of its figure, roll over the
        // ground rather than through it.
        y: [[0, 0], [0.28, 0], [0.45, -36, 'out'], [0.58, -58], [0.9, -50], [1.06, -28], [1.27, 0, 'in']],
        crouch: [[0, 0], [0.25, 14], [1.2, 14], [1.45, 4, 'out'], [2.2, 0]],
        squash: [[0, 0], [0.25, -0.08], [1.2, -0.06], [1.32, -0.12, 'out'], [1.6, 0.02], [2.0, 0]],
        armL: [[0, 0], [0.25, -40], [1.2, -40], [1.5, 12, 'out'], [2.6, 0]],
        armR: [[0, 0], [0.25, -40], [1.2, -40], [1.5, 12, 'out'], [2.6, 0]],
        eyes: [[0, 'open'], [0.25, 'closed'], [1.2, 'swirl'], [2.75, 'open']],
        mouth: [[0, null], [0.25, 'flat'], [1.2, 'wobble'], [2.8, null]],
        tilt: wobble(-8, 0.62, 0.6, 1.3, 1.6),
        earL: [[0, 0], [0.3, -14], [1.2, -14], [1.4, 18, 'out'], [2.0, 6], [2.8, 0]],
        earR: [[0, 0], [0.3, -14], [1.2, -14], [1.4, 12, 'out'], [2.0, 4], [2.8, 0]],
        tail: wobble(10, 0.5, 0.6, 1.25, 1.6),
      }, { duration: 3.0 }),
    ),

    // Turned side-on, a crouch, a jump and a forward flip tucked into a ball (a roll on the page, which side-on is a
    // turn about its own shoulders), a landing with a squash, then facing the viewer again, a cheer.
    somersault: () => {
      const side = O.fromAngles({ yaw: 90 });
      return A.layer(
        O.track([[0, I], [0.35, side], [0.48, side], [1.18, side, 'smooth', [Z, -360]], [1.35, side], [1.65, I]]),
        A.track({
          ...stand,
          crouch: [[0, 0], [0.4, 12], [0.5, -4, 'out'], [0.62, 12], [1.04, 12], [1.14, -2], [1.24, 12, 'out'], [1.55, 0]],
          squash: [[0, 0], [0.4, -0.08], [0.52, 0.06, 'out'], [1.12, 0], [1.24, -0.16, 'out'], [1.5, 0.03], [1.65, 0]],
          y: [[0, 0], [0.48, 0], [0.8, -74, 'out'], [0.9, -70], [1.02, -40], [1.2, 0, 'in']],
          armL: [[0, 0], [0.4, -20], [0.6, -50], [1.1, -50], [1.3, 0]],
          armR: [[0, 0], [0.4, -20], [0.6, -50], [1.1, -50], [1.3, 0]],
          eyes: [[0, 'open'], [0.5, 'closed'], [1.24, 'open'], [1.7, 'happy'], [2.6, 'open']],
          mouth: [[0, null], [0.5, 'flat'], [1.24, 'o'], [1.7, 'open'], [2.7, null]],
        }, { duration: 1.7 }),
        A.delay(A.clips.cheer, 1.6),
      );
    },

    // Puzzled: turned a little aside and tipped back, the head tilted, one ear drooping, then back.
    puzzled: () => A.layer(
      O.track([[0, I], [0.55, { yaw: -24, pitch: -10, roll: 8 }, 'out'], [1.8, { yaw: -24, pitch: -10, roll: 8 }], [2.4, I]]),
      A.track({
        ...stand,
        tilt: [[0, 0], [0.6, 14, 'back'], [1.0, 11], [1.4, 15], [1.8, 13], [2.4, 0]],
        earR: [[0, 0], [0.5, 0], [0.9, 34, 'back'], [1.8, 30], [2.3, 0]],
        earL: [[0, 0], [0.6, -6], [1.8, -4], [2.3, 0]],
        lookX: [[0, 0], [0.5, 0.35], [1.8, 0.35], [2.3, 0]],
        lookY: [[0, 0], [0.5, -0.4], [1.8, -0.4], [2.3, 0]],
        widen: [[0, 0], [0.6, 0.15], [1.8, 0.15], [2.3, 0]],
        mouth: [[0, null], [0.5, 'flat'], [2.1, null]],
        armL: [[0, 0], [0.6, 20], [1.8, 20], [2.3, 0]],
        elbowL: [[0, 0], [0.6, -60], [1.8, -60], [2.3, 0]],
        lean: [[0, 0], [0.6, -4], [1.8, -4], [2.3, 0]],
      }, { duration: 2.4 }),
    ),

    // Thrown up, it tumbles freely on a slanted axis (toward the viewer, about its own vertical and in the page) and,
    // past halfway over, a spring takes hold and carries it on round to stand the short way; it lands as it comes
    // upright, dizzy, swaying, and an ear flops.
    tumble: () => A.layer(
      A.delay(O.settle({ omega: [152, 304, -171], k: 20, c: 7.2, free: 0.7, duration: 2.8 }), 0.2),
      A.track({
        ...stand,
        y: [[0, 0], [0.2, -8], [0.72, -80, 'out'], [0.88, -78], [1.3, 0, 'in']],
        squash: [[0, 0], [0.12, -0.07], [0.24, 0.06], [1.22, 0], [1.36, -0.14, 'out'], [1.7, 0]],
        crouch: [[0, 0], [0.12, 9], [0.26, -2], [0.5, 10], [1.1, 10], [1.24, -2], [1.36, 12, 'out'], [1.8, 0]],
        roll: wobble(9, 0.6, 0.5, 1.4, 1.5),
        tilt: wobble(-7, 0.66, 0.55, 1.45, 1.5),
        eyes: [[0, 'open'], [0.2, 'squint'], [1.3, 'swirl'], [2.7, 'open']],
        mouth: [[0, null], [0.2, 'o'], [1.3, 'wobble'], [2.8, null]],
        earL: [[0, 0], [1.3, 0], [1.45, 42, 'out'], [1.65, 18], [1.85, 30], [2.1, 22], [2.6, 22], [3.0, 0]],
        earR: [[0, 0], [1.3, 0], [1.45, -8, 'out'], [1.7, 3], [2.0, 0]],
        armL: [[0, 0], [0.25, 60], [1.1, 40], [1.4, 0]],
        armR: [[0, 0], [0.25, 70], [1.1, 30], [1.4, 0]],
      }, { duration: 3.0 }),
    ),

    // Leaning in toward the viewer to peek, tipped forward and turned a little, eyes wide, and back.
    peek: () => A.layer(
      O.track([[0, I], [0.7, { yaw: 22, pitch: 26, roll: -9 }, 'out'], [1.7, { yaw: 22, pitch: 26, roll: -9 }], [2.4, I]]),
      A.track({
        ...stand,
        crouch: [[0, 0], [0.3, 6], [0.7, 2], [1.7, 2], [2.4, 0]],
        lean: [[0, 0], [0.7, -8], [1.7, -8], [2.4, 0]],
        y: [[0, 0], [0.7, -6], [1.7, -6], [2.4, 0]],
        widen: [[0, 0], [0.7, 0.3, 'back'], [1.7, 0.25], [2.2, 0]],
        lookX: [[0, 0], [0.7, -0.3], [1.7, -0.3], [2.2, 0]],
        lookY: [[0, 0], [0.7, -0.2], [1.7, -0.2], [2.2, 0]],
        blink: [[0, 0], [1.15, 0], [1.22, 1], [1.3, 0]],
        mouth: [[0, null], [0.6, 'o'], [1.8, null]],
        flush: [[0, 0], [0.8, 0.4], [1.7, 0.4], [2.3, 0]],
        earL: [[0, 0], [0.7, -10, 'back'], [1.7, -8], [2.3, 0]],
        earR: [[0, 0], [0.7, -10, 'back'], [1.7, -8], [2.3, 0]],
        armL: [[0, 0], [0.7, 30], [1.7, 30], [2.3, 0]],
        armR: [[0, 0], [0.7, 30], [1.7, 30], [2.3, 0]],
        elbowL: [[0, 0], [0.7, -70], [1.7, -70], [2.3, 0]],
        elbowR: [[0, 0], [0.7, -70], [1.7, -70], [2.3, 0]],
      }, { duration: 2.4 }),
    ),
  };

  const NAMES = Object.keys(make);
  const clips = {};
  for (const name of NAMES) Object.defineProperty(clips, name, { enumerable: true, get: () => make[name]() });

  PF.orientMotions = { make, clips, NAMES };
  return PF.orientMotions;
});
