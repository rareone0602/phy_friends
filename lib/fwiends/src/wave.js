/*
 * A leap, shared out along a line of friends, a moment each: a Mexican wave.
 *
 *   PhyFriends.leap(u)    the leap `u` places after the crest has passed (before it, u < 0)
 *   PhyFriends.lift(u)    the same from where one sits: the arms go up, and the feet leave the rule a little
 *
 * Both are functions of the place alone and keep nothing, so a wave that stops leaves everybody at the moment they had come to.
 */
(function (PF) {
  'use strict';
  const { clamp, mix, smooth, RAD } = PF.space;
  const UP = 2.15; // Places on either side of the crest at which the feet leave the ground and come back to it.
  const HIGH = 60; // How high the feet are at the crest, in head units,
  const LEGS = PF.GROUND.stand - PF.GROUND.sit; // over what a friend gains by standing up.
  const HANDS = [103, 4, 12]; // Where the hands are thrown up to, clear of the cheeks.
  const ENDS = 4; // Places from the crest beyond which nobody has begun, or everybody is done.
  const PACE = 7; // Places a second.

  /** How high the feet are at `u`. */
  const height = (u) => HIGH * Math.max(0, 1 - (u / UP) ** 2);
  const turned = (u) => -360 * smooth(-2.4, -0.6, u);
  const bump = (from, to, u) => Math.sin(clamp((u - from) / (to - from), 0, 1) * Math.PI);

  /** The leap at `u`: a pose, with `rise`, how far above its place the friend is. */
  function leap(u) {
    if (Math.abs(u) >= ENDS) return {};
    const d = 0.05, rate = (f) => ((f(u + d) - f(u - d)) / (2 * d)) * PACE;
    const s = smooth(-2.5, -1.3, u) * (1 - smooth(1.3, 2.35, u)), arm = { to: HANDS, k: smooth(-2.1, -0.7, u) * (1 - smooth(1.5, 2.5, u)) };
    const air = smooth(0, HIGH, height(u)) * s, leg = [4 * s, -5 * air, 0, -22 * air]; // The toes hang.
    const open = smooth(-1.6, -0.6, u) * (1 - smooth(0.9, 1.5, u)), smile = smooth(1.2, 1.7, u) * (1 - smooth(3, 3.8, u));
    const { ears, tail } = PF.motion.trail([0, -rate(height), 0], [0, rate(turned) * RAD, 0]); // The ears and the tail are held back by the air,
    const whips = 13 * smooth(-2.2, -1, u) * (1 - smooth(2.6, ENDS, u)); // and a wave runs out along the tail.
    return {
      ears, tail: { ...tail, wave: whips, phase: 0.42 * u, floor: height(u) },
      rise: height(u) + LEGS * s, stand: s, yaw: turned(u) % 360, roll: 7 * Math.sin(clamp(u / UP, -1, 1) * Math.PI) * s,
      squash: 0.055 * bump(-3.5, -2.2, u) + 0.1 * bump(1.95, 2.9, u) - 0.028 * bump(2.9, 3.7, u), // It gives before the leap and on landing.
      arms: { L: arm, R: arm }, legs: { L: leg, R: leg }, look: [0, 0],
      feel: [[{ mouth: 'open', blush: 1.25, ears: -4 }, open], ['pleased', smile]],
    };
  }

  /** The leap where there is no room for one: seated, the arms go up and the feet leave the rule a little. */
  function lift(u) {
    if (Math.abs(u) >= ENDS) return {};
    const k = smooth(-1.8, -0.4, u) * (1 - smooth(1, 2.4, u)), hop = 26 * Math.max(0, 1 - (u / 1.3) ** 2), arm = { to: HANDS, k };
    return { hop, arms: { L: arm, R: arm }, feel: [[{ mouth: 'open', blush: 1.25, ears: -4 }, k]], tail: { wave: 13 * k, phase: 0.42 * u, floor: hop }, squash: 0.05 * bump(-2.4, -1.3, u) + 0.05 * bump(1.3, 2.2, u) };
  }
  const blockLift = (u) => { const { hop = 0, squash = 0, arms } = lift(u), up = 42 * (arms?.L.k || 0); return { hop, squash, arms: { L: up, R: up } }; };

  Object.assign(PF, { leap, lift: (u, id) => (PF.specOf(id)?.kind === 'block' ? blockLift : lift)(u) });
})(globalThis.PhyFriends);
