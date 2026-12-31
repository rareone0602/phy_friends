/*
 * On all fours: a friend that runs, as an animal does, in bounds.
 *
 *   PhyFriends.motion.bound(1.3, { yaw: 66 })                      the pose 1.3 bounds into a run that has no beginning and no end
 *   PhyFriends.motion.run('phy', { at: 1, from: 0, to: 900 })      a whole run, from one seat to the next: { x, up, pose } at any time
 *
 * A bound is the hind feet, a flight at full stretch, the forefeet, and a flight with all four gathered under it. A foot that has come down
 * stays where it is on the ground while the friend goes on over it, so it does not slide. In the two flights the body falls freely, and in
 * between the feet give it what it needs for the next. Like all of motion.js this is a function of time that keeps nothing. Claude, who has no
 * knees, springs off all four of its feet. One bound is as the next, so that what has been drawn of it can be drawn again.
 */
(function (PF) {
  'use strict';
  const { RAD, clamp, mix, mix3, smooth, quat } = PF.space, { G, blend, layer, spring, whip } = PF.motion;
  const BEAT = 0.6, STRIDE = 290; // Seconds and units of a bound.
  const HIND = 0.22, FORE = 0.58, OFF = 0.8; // Of a bound: the hind feet have left the ground, the forefeet come down, and have left it.
  const LEAD = 0.04; // How much later one of a pair of feet comes down than the other.
  const ACROSS = 66; // Degrees that whoever goes along a sheet is turned: short of a profile, so that the face stays in view,
  const FACE = 20; // and how much less the head is.
  const LIFTS = { hind: 20, fore: 28 }; // How high the feet go.
  const LEG = 38, SWING = 28; // How long Claude's legs are, and how far they swing.
  const TIPS = [42, 78, -10]; // Degrees that a foot is tipped on to its toes as it leaves, in the air behind, and as it reaches for the ground.

  /** From p to q in a time of 1, with these speeds at the ends. */
  const hermite = (s, p, q, v, w) => p + s * v + s * s * (3 * (q - p) - 2 * v - w) + s ** 3 * (2 * (p - q) + v + w);
  const wave = (p, crest) => Math.cos(2 * Math.PI * (p - crest)), part = (p) => p - Math.floor(p);
  /** How high the body is over where it is as a foot comes down or leaves: two flights, and what the legs give in between. */
  function height(p, beat) {
    const flight = (from, to) => { const s = (p - from) * beat; return (G / 2) * s * ((to - from) * beat - s); }, speed = (long) => (G / 2) * long * beat; // Up as it leaves, and down as it lands.
    const stance = (from, to, before, after) => hermite((p - from) / (to - from), 0, 0, -speed(before) * (to - from) * beat, speed(after) * (to - from) * beat);
    return p < HIND ? stance(0, HIND, 1 - OFF, FORE - HIND) : p < FORE ? flight(HIND, FORE) : p < OFF ? stance(FORE, OFF, FORE - HIND, 1 - OFF) : flight(OFF, 1);
  }
  /**
   * A foot `p` after it came down, which stays down for `down`: how far it is ahead of its place under the body, how high, and how far tipped on to its toes. One that `kicks`, a hind
   * foot, flies out behind at first, so that the leg is seen at full stretch.
   */
  function foot(p, down, stride, lift, kicks) {
    const reach = (stride * down) / 2;
    if (p < down) return [reach - stride * p, 0, TIPS[0] * smooth(0.45 * down, down, p) ** 2];
    const s = (p - down) / (1 - down), speed = -stride * (1 - down);
    return [hermite(s, -reach, reach, (kicks ? 1.1 : 0.6) * speed, 0.6 * speed), lift * Math.sin(Math.PI * s ** (kicks ? 0.5 : 1)), s < 0.24 ? mix(TIPS[0], TIPS[1], smooth(0, 0.24, s)) : mix(mix(TIPS[1], TIPS[2], smooth(0.24, 0.8, s)), 0, smooth(0.86, 1, s))];
  }

  /**
   * The pose `gone` bounds into a run, on all fours: `gone` is the way gone over the `stride`, so the feet hold at any speed. It goes the way it
   * faces along the sheet, to the viewer's right if its `yaw` is above 0. A bound takes `beat` seconds, which says how high it goes.
   */
  function bound(gone, { yaw = ACROSS, stride = STRIDE, beat = BEAT } = {}) {
    const p = part(gone), way = Math.sign(yaw) || 1, down = HIND - LEAD, legs = {}, paws = {}, { ground, foot: { r }, ankle, foot: { c } } = PF.FOURS;
    for (const [name, side] of [['L', 1], ['R', -1]]) {
      const late = side === way ? 0 : LEAD, [hind, fore] = [[0, LIFTS.hind], [FORE, LIFTS.fore]].map(([from, lift]) => foot(part(p - from - (from ? LEAD - late : late)), down, stride, lift, !from));
      const own = ([far, up]) => [Math.cos(yaw * RAD) * far * way * side, -up, Math.sin(yaw * RAD) * far * way]; // The way along the sheet, for a friend that is turned.
      const over = (tip, [, ry, rz]) => Math.hypot(ry * Math.cos(tip * RAD), rz * Math.sin(tip * RAD)) - ry; // How much higher the middle of a foot is on its toes.
      const [x, y, z] = own(hind), tip = hind[2], [dy, dz] = [c[1] - ankle[1], c[2] - ankle[2]], a = -tip * RAD; // It turns about its ankle, and its middle has to come where it is wanted.
      legs[name] = [x, y - over(tip, r) + dy - (dy * Math.cos(a) - dz * Math.sin(a)), z + dz - (dy * Math.sin(a) + dz * Math.cos(a)), -tip];
      const [px, py, pz] = own(fore); paws[name] = [px, py, pz, -fore[2]];
    }
    const rock = 9 * wave(p, 0.27), arch = 18 * wave(p, 0.4), loose = wave(p, 0.62); // Nose up off the hind feet and down on to the forefeet; long in the one flight and round in the other.
    return {
      fours: 1, yaw, crouch: -height(p, beat), lean: { yaw: 2.5 * wave(p, 0.1), pitch: rock, roll: 1.5 * wave(p, 0.9) * way }, arch, head: { yaw: -FACE * way, pitch: -0.72 * rock - 0.75 * arch },
      ears: { L: [7 + 7 * loose, 16 + 11 * wave(p, 0.5)], R: [7 + 7 * wave(p, 0.65), 16 + 11 * wave(p, 0.53)] }, // What is loose comes after.
      tail: { floor: 0, roll: 12 * wave(p, 0.4), yaw: 5 * wave(p, 0.2), wave: 9, phase: p }, legs, paws,
    };
  }

  /** The same for Claude, which has four short legs and no knees: it springs off all of them at once, twice to a bound, and they swing back under it for as long as they are down. */
  function hops(gone, { yaw = ACROSS, stride = STRIDE, beat = BEAT } = {}) {
    const way = Math.sign(yaw) || 1, own = 0.62 * yaw, h = part(2 * gone), down = (4 * LEG * Math.sin(SWING * RAD)) / stride, s = clamp((h - down) / (1 - down), 0, 1), low = clamp(h / down, 0, 1), long = ((1 - down) * beat) / 2;
    const far = h < down ? 1 - 2 * low : -Math.cos(Math.PI * s), swing = Math.asin(far * Math.sin(SWING * RAD)) / RAD, leg = quat.about([Math.sin(own * RAD) * way, 0, -Math.cos(own * RAD) * way], swing);
    return {
      yaw: own, roll: -5 * way * Math.sin(2 * Math.PI * s), hop: (G / 2) * long * long * s * (1 - s) - LEG * (1 - Math.cos(swing * RAD)), squash: 0.11 * Math.sin(low * Math.PI) - 0.05 * Math.sin(s * Math.PI),
      arms: { L: 26 * Math.sin(s * Math.PI), R: 26 * Math.sin(s * Math.PI) }, joints: { legs: leg },
    };
  }

  const READY = 0.24, SETTLES = 0.9; // Seconds in which it gets ready, and in which all that is loose comes to rest.
  const TO_MOUTH = [6, 34, 74]; // Where a paw takes what the mouth shall carry, or has carried.
  const SLOW = 0.35; // Of its speed, that it sets off and lands with.
  /**
   * A run from one seat to another, as a function of time: { x, up, pose }, an actor for a scene. It looks where it is going and sinks, and at `at`
   * it springs up on to all fours; then come as many bounds as the way takes, and out of the last flight it comes down seated, at `to`, facing us.
   * `act(t)` is what it does of its own accord meanwhile. What it `holds` in its paw, a lantern say, goes in its mouth for as long as it has no paw
   * free, and is among what the actor `holds`. `run.at`, `lands` and `rests` are when it sets off, when it sits and when it has settled.
   */
  function run(id, { at = 0, from = 0, to, yaw = ACROSS, beat = BEAT, act = () => ({}), holds = null }) {
    const way = Math.sign(to - from) || 1, far = Math.abs(to - from), hop = 1 - OFF, n = Math.max(1, Math.round(far / STRIDE - hop)), whole = n + hop, stride = far / whole;
    const block = PF.specOf(id).kind === 'block', going = block ? hops : bound, long = (2 * hop * beat) / (1 + SLOW); // The first flight and the last, in which it gathers speed and loses it.
    const lands = at + 2 * long + (n - hop) * beat, gain = (s) => (SLOW * s + ((1 - SLOW) * s * s) / (2 * long)) / beat;
    const gone = (t) => { const s = clamp(t - at, 0, lands - at), left = lands - at - s; return s < long ? gain(s) : left < long ? whole - gain(left) : hop + (s - long) / beat; }; // In bounds, from its seat.
    return Object.assign((t) => {
      const s = t - at, left = lands - t, g = gone(t), k = Math.min(smooth(0, long, s), smooth(0, long, left)), u = clamp(Math.min(s, left) / long, 0, 1);
      const ready = smooth(-READY, -0.06, s) * (1 - smooth(0, 0.08, s)), sat = t - lands, ahead = smooth(-READY, -0.06, s) * (1 - smooth(0.02, 0.26, sat)), down = sat > 0 ? spring(0, 2.1, 0, sat, 2.5, 0.34)[0] : 0, flop = sat > 0 ? spring(0, 260, 0, sat, 2.2, 0.28)[0] : 0;
      const seat = block ? { squash: 0.08 * ready + down } : {
        squash: 0.12 * ready + down - (s > 0 && s < long ? 0.07 * Math.sin(Math.PI * u) : 0), lean: { pitch: -7 * ready, roll: way * (0.2 * flop - 6 * ready) }, // Back before it goes, and on when it has come.
        head: { yaw: 24 * way * ahead, pitch: 5 * ready - 0.3 * flop, roll: 0.35 * way * flop }, look: [0.5 * way * ahead, 0], ears: { L: [0.5 * flop, 10 * ready], R: [0.5 * flop, 10 * ready] }, tail: { ...whip(sat, { by: 14 }), floor: 0 },
      };
      const runs = going(g - hop, { yaw: yaw * way, stride, beat });
      if (u < 1) Object.assign(runs, block ? { hop: u * hops(left < long ? n - hop : 0, { stride, beat }).hop } : { crouch: 0 }); // The first flight and the last are its own, and longer.
      const { hop: rises = 0, joints, ...pose } = blend(seat, runs, k);
      if (!block) { // It turns sooner than it leans, or its tail would be out of sight behind it for long.
        const turned = smooth(0, 0.65 * long, Math.min(s, left));
        pose.yaw = runs.yaw * turned; pose.head.yaw = mix(seat.head.yaw, runs.head.yaw, turned);
      }
      if (joints) pose.joints = { legs: quat.slerp([1, 0, 0, 0], runs.joints.legs, k) };
      const place = { x: from + stride * g * way, up: rises + (s > 0 && left > 0 && u < 1 ? (G / 2) * long * long * u * (1 - u) : 0) };
      if (!holds || block) return { ...place, pose: layer(pose, act(t)) };
      // A paw brings the thing to the mouth, and fetches it from there: how far that paw is from the mouth, how much the mouth has it, and how much the paw is there for it.
      const free = Math.max(1 - smooth(-READY, -0.07, s), smooth(0.2, 0.42, sat)), mouth = smooth(-0.07, 0, s) * (1 - smooth(0.13, 0.2, sat)), paw = clamp(smooth(0.02, 0.13, sat) + 1 - smooth(0, 0.08, s), 0, 1);
      if (paw) pose.arms = { L: { to: mix3(TO_MOUTH, holds.arm.to, free), k: paw } };
      return { ...place, pose: layer(pose, act(t)), holds: { ...holds, on: ['friend', 'handL', 'mouth', mouth], pose: { roll: way * (9 * k * wave(g, 0.35) - 0.35 * flop) } } };
    }, { at, lands, rests: lands + SETTLES, stride, long });
  }

  const APART = 371; // Units between two that run one after the other: as far as they sit apart on the sheet.
  /**
   * One leaves a seat at 0 and another comes to it, both the same way along one rule and as fast, so that they never pass each other. `off` is the run
   * of whoever gets up, `way` being 1 to the right, until it is `out` units off and out of sight, at `gone`; `on` is that of whoever comes, from `back`
   * units off on the other side.
   */
  function follow(first, second, { way = 1, out, back, holds = null }) {
    const WIDE = 200, bounds = (far) => (Math.ceil(far / STRIDE) + 1 - OFF) * STRIDE, at = READY, behind = (back + WIDE) - (at / BEAT) * STRIDE; // Nobody reaches further than `WIDE`.
    const apart = Math.max(APART, behind), from = bounds(apart), off = run(first, { at, to: way * bounds(out + WIDE + STRIDE), holds }), on = run(second, { at: at - ((from - apart) * BEAT) / STRIDE, from: -way * from, to: 0, holds });
    return { off, on, gone: at + ((out + WIDE) / STRIDE + 0.2) * BEAT };
  }

  const STEPS = 18; // Drawings of a bound that is drawn once and shown again and again: one to every other frame of a film.
  const RISES = [-0.02, 0.045, 0.09, 0.135], LANDS = [-0.135, -0.09, -0.045, 0.03, 0.09, 0.16, 0.26, 0.4, 0.6]; // Seconds from setting off, and from landing.
  /** Everything of a run to the right that takes a drawing, for one of many, who runs for as long as they like: how they get up, a bound, and how they sit down. Each is { t, pose, up, holds }. */
  function drawings(id, { holds = null, act } = {}) {
    const go = run(id, { to: (4 + 1 - OFF) * STRIDE, holds, act }), at = (t) => ({ t, ...go(t) });
    return { rises: RISES.map(at), bound: Array.from({ length: STEPS }, (_, i) => at(go.long + (1 + i / STEPS) * BEAT)), lands: LANDS.map((t) => ({ ...at(go.lands + t), t })), long: go.long };
  }

  const ROOM = { left: 177, right: 131, top: 195, ground: 133, under: 15 }; // Units that anybody takes who runs to the right: about their middle, over it and down to the ground, and under that.
  const DRIFT = 12; // Units by which each of many gains on the others, and falls back.
  /**
   * Where `count` of them run, `across` abreast, all of them in sight in a window of `wide` by `deep` pixels, below its first `head`: { unit, rule, places: [[x, ground]] }, all in pixels, with so many
   * to a unit and to a rule, which is `rule` of the sheet or near it. Everybody keeps their row and their column, a place apart. In an upright window they run in the gaps of the row before them.
   */
  function formation({ across, count, wide, deep, head = 0, rule }) {
    const rows = Math.ceil(count / across), loose = across < 5, pitch = loose ? 354 : 376, columns = across - 1 + (loose ? 0.5 : 0), sides = ROOM.left + ROOM.right + 2 * DRIFT + 8, ends = ROOM.top + ROOM.ground + ROOM.under;
    const unit = Math.min(wide / (columns * APART + sides), (deep - head) / ((rows - 1) * pitch + ends)), spread = (room, least, most) => clamp(room, least, most);
    const apart = spread((wide / unit - sides) / columns, APART, 520), down = Math.round(spread(((deep - head) / unit - ends) / (rows - 1), pitch, 512) * unit), left = (wide - (columns * apart + sides) * unit) / 2 + (ROOM.left + DRIFT + 4) * unit, first = head + (deep - head - (rows - 1) * down - ends * unit) / 2 + (ROOM.top + ROOM.ground) * unit;
    return { unit, rule: down / Math.max(1, Math.round(down / rule)), places: Array.from({ length: count }, (_, i) => { const row = Math.floor(i / across); return [left + ((i % across) + (loose && row % 2 ? 0.5 : 0)) * apart * unit, Math.round(first) + row * down]; }) };
  }

  Object.assign(PF.motion, { bound, run, follow, drawings, formation, PACE: { BEAT, STRIDE, STEPS, OFF, DRIFT } });
})(globalThis.PhyFriends);
