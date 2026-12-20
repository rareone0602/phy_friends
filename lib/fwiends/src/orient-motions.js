/*!
 * phy_friends/orient-motions: seven movements that turn a friend about all three axes (PhyFriends.orient).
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
 *   doubleTake a glance, a blink, then a second much closer look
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

  // The tuck stays fixed during the roll. Measure it once in head units, about the same center as
  // poseState's roll. The head rides the squashed body at the neck. The arms fold inside the outline of the
  // cheeks, belly and feet, but an ear, a horn or the end of a tail can be the only thing touching the ground.
  const TUCK = { crouch: 14, squash: -0.08, armL: -52, armR: -52, earL: 13, earR: 13, tail: -24 };
  const DEG = Math.PI / 180;
  function rollingOutline(spec) {
    const C = PF.free.core, S = PF.shapes, stand = PF.standFor(spec), ground = PF.groundOf(spec);
    if (!stand) throw new Error('phy_friends/orient-motions: a roll needs a standing figure');
    const rise = stand.lift - Math.min(stand.lift, TUCK.crouch), cy = C.spinCentre(spec, rise);
    const [sx, sy] = PF.stretchOf(stand, TUCK.squash), [nx, ny] = PF.neckOf(spec);
    const upper = (x, y) => [x * sx, ground - cy + (y - rise - ground) * sy];
    const [hx, hy] = upper(nx, ny), head = (x, y) => [x - nx + hx, y - ny + hy];
    const placed = (parent, [bx, by], angle, side = 1) => {
      const c = Math.cos(angle * DEG), s = Math.sin(angle * DEG);
      return (x, y) => parent(bx + side * (c * x - s * y), by + s * x + c * y);
    };
    const points = [], seed = part => PF.hash(`${spec.name || ''}/${part}`);
    // Sample the factory's cubic edges as well as their ends. A rounded ear often rests on a bend.
    function outline(nodes, place) {
      if (!nodes.length) return;
      const coords = S.pathD(nodes).match(/-?[\d.]+/g).map(Number);
      for (let i = 0; i + 7 < coords.length; i += 6) {
        for (let j = 0; j < 8; j++) {
          const t = j / 8, u = 1 - t;
          const at = k => u ** 3 * coords[k] + 3 * u * t * (u * coords[k + 2] + t * coords[k + 4]) + t ** 3 * coords[k + 6];
          points.push(place(at(i), at(i + 1)));
        }
      }
    }
    const tall = C.bodyHeight(spec), body = (x, y) => upper(x, tall.top + (y - tall.top) * tall.k);
    const parts = { base: head, face: head, hair: head, body, scarf: upper };
    for (const [name, shape] of [['base', spec.head], ['face', spec.face], ['hair', spec.hair], ['body', spec.body]]) {
      if (shape) outline(S.shapeNodes(shape, seed(name)), parts[name]);
    }
    const ears = C.earsOf(spec);
    for (const [key, side] of [['L', 1], ['R', -1]]) {
      if (ears) {
        const ear = side === 1 ? ears : { ...ears, ...ears.right };
        const at = placed(head, [side * ear.base[0], ear.base[1]], -ear.angle - TUCK[`ear${key}`], side);
        parts[`ear${key}`] = at;
        outline(S.earNodes(ear), at);
      }
      const leg = stand.legs[key], foot = S.outlineOf(leg.foot);
      for (let a = 0; a < 360; a += 5) {
        const [x, y] = foot.point(a);
        points.push([side * (x - leg.hip[0] - leg.spread) * sx, ground - cy + (y - leg.ankle) * sy]);
      }
    }
    const tail = spec.tail && C.tailFor(spec);
    if (tail) {
      const { base, angle } = { ...tail, ...stand.tail }, side = base[0] < 0 ? -1 : 1;
      parts.tail = placed(upper, base, angle + TUCK.tail, side);
      outline(S.tailNodes(tail, seed('tail')), parts.tail);
    }
    // Unclipped extras include antlers, locks, wings and ears drawn over a small base. A rigid tail ornament
    // turns with the tangent of the spine at its center.
    (spec.extras || []).forEach((x, i) => {
      if (x.clip || x.show || x.d) return;
      for (const part of x.on === 'ears' ? ['earL', 'earR'] : [x.on]) {
        const at = parts[part];
        if (!at) continue;
        const add = (nodes, cx, cy) => {
          if (part !== 'tail') return outline(nodes, at);
          const bend = S.tailBend(tail), [a, b] = bend(0, cy + 0.5), [c, d] = bend(0, cy - 0.5);
          const tip = placed(at, bend(cx, cy), Math.atan2(c - a, b - d) / DEG);
          outline(nodes, (u, v) => tip(u - cx, v - cy));
        };
        if (x.polys) for (const poly of x.polys) add(S.polyNodes(poly, x), poly[0], poly[1]);
        else add(S.shapeNodes(x, seed(`${part}/extra${i}`)), x.cx || 0, x.cy || 0);
      }
    });
    return { points, level: ground - cy };
  }

  // h is the distance from the center to the tangent at the lowest point. With no slip, dx = h d(roll) in
  // radians. Integrating h gives the length unrolled, including the change of contact from one ear to the next.
  // Keep a half-degree table so a seek costs the same as advancing one frame and has no accumulated drift.
  function rollPath(spec) {
    const { points, level } = rollingOutline(spec), height = [], travel = [0];
    for (let i = 0; i <= 720; i++) {
      const s = Math.sin(i * DEG / 2), c = Math.cos(i * DEG / 2);
      let h = 0;
      for (const p of points) {
        const y = p[0] * s + p[1] * c;
        if (y > h) h = y;
      }
      height.push(h);
      if (i) travel.push(travel[i - 1] + (height[i - 1] + h) * DEG / 4);
    }
    return roll => {
      const a = 2 * roll, i = Math.min(719, Math.floor(a)), u = a - i;
      const read = v => v[i] + u * (v[i + 1] - v[i]);
      return { x: read(travel), y: level - read(height) };
    };
  }

  function rolyPoly(spec = PF.find('phy') || PF.list().find(n => PF.standFor(n))) {
    if (!spec) throw new Error('phy_friends/orient-motions: load a standing figure before making a roll');
    const path = rollPath(PF.get(spec)), start = 0.45, end = 2.05;
    const turn = O.track([[0, I], [start, I], [end, I, 'smooth', [Z, -360]]]);
    const fold = (value, ...release) => [[0, 0], [start, value], [end, value], ...(release.length ? release : [[2.46, 0]])];
    const body = A.track({
      ...stand,
      crouch: fold(TUCK.crouch), armL: fold(TUCK.armL), armR: fold(TUCK.armR), tail: fold(TUCK.tail),
      lean: [[0, 0], [0.18, -8], [start, 0], [end, 0], [2.26, 11], [2.57, -7], [2.85, 3], [3.3, 0]],
      tilt: wobble(-12, 0.65, 0.55, end, 1.3),
      squash: fold(TUCK.squash, [2.15, -0.12], [2.42, 0.04], [2.7, 0]),
      earL: fold(TUCK.earL, [2.22, 29], [2.54, -9], [2.85, 6], [3.4, 0]),
      earR: fold(TUCK.earR, [2.35, -13], [2.69, 12], [3.3, 0]),
      eyes: [[0, 'open'], [0.35, 'closed'], [2.17, 'swirl'], [3.27, 'open']],
      blink: [[0, 0], [0.25, 0], [0.35, 1], [0.45, 0], [3.26, 0], [3.27, 1], [3.43, 0]],
      mouth: [[0, null], [0.32, 'flat'], [2.16, 'wobble'], [3.32, null]],
    }, { duration: 3.6 });
    // The outline already accounts for the body's weight. A second inertial layer would move the contact point.
    return Object.assign(A.clip(t => {
      const angles = turn(t), at = path(angles.roll);
      return { ...body(t), ...angles, x: at.x, y: t <= start || t >= end ? 0 : at.y };
    }, body.duration), { weighed: true });
  }

  // The center follows a parabola between takeoff and landing.
  function flight(start, end, height) {
    return A.clip(t => {
      const u = Math.max(0, (t - start) / (end - start));
      return { y: -4 * height * u * (1 - u) };
    }, end);
  }
  // Drive the loose parts from the turn in the viewer's frame. The difference of two short arcs gives a lag
  // followed by a smaller rebound. Both are sampled from the clip, so a seek gives the same drawing.
  function follow(turn, spec) {
    const mass = A.massesOf(spec);
    const q = t => O.fromAngles(turn(t));
    return A.clip(t => {
      const now = q(t), recent = q(t - 0.09), past = q(t - 0.21);
      const arc = (a, b) => O.log(O.mul(a, O.conj(b)));
      const v = arc(now, recent), prev = arc(recent, past);
      return trail(v.map((a, i) => a - 0.46 * prev[i]), mass, 11);
    }, turn.duration + 0.21);
  }

  function turning(turn, ...body) {
    return A.layer(turn, follow(turn), ...body);
  }

  const make = {
    // A hop and a whole turn to the viewer's right on the spot, its arms out, landing with a squash.
    pirouette: () => turning(
      O.track([[0, I], [0.23, { yaw: -18 }], [1.55, { yaw: 10 }, 'smooth', [Y, 388]], [1.94, I]]),
      flight(0.3, 1.58, 52),
      A.track({
        ...stand,
        crouch: [[0, 0], [0.22, 9], [0.37, -3, 'out'], [1.49, -2], [1.7, 8, 'out'], [2.11, 0]],
        squash: [[0, 0], [0.22, -0.07], [0.37, 0.06, 'out'], [0.67, 0.02], [1.55, 0], [1.7, -0.1, 'out'], [2.11, 0]],
        blink: [[0, 0], [0.18, 0], [0.3, 1], [0.39, 0], [2.04, 0], [2.05, 1], [2.18, 0]],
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

    rolyPoly,

    // Turned side-on, a crouch, a jump and a forward flip tucked into a ball (a roll on the page, which side-on is a
    // turn about its own shoulders), a landing with a squash, then facing the viewer again, a cheer.
    somersault: () => {
      const side = O.fromAngles({ yaw: 90 });
      return turning(
        O.track([[0, I], [0.35, side], [0.48, side], [1.18, side, 'smooth', [Z, -360]], [1.35, side], [1.65, I]]),
        flight(0.48, 1.2, 93),
        A.track({
          ...stand,
          crouch: [[0, 0], [0.4, 12], [0.5, -4, 'out'], [0.62, 12], [1.04, 12], [1.14, -2], [1.24, 12, 'out'], [1.55, 0]],
          squash: [[0, 0], [0.4, -0.08], [0.52, 0.06, 'out'], [1.12, 0], [1.24, -0.16, 'out'], [1.5, 0.03], [1.65, 0]],
          earL: [[0, 0], [0.42, 12], [0.6, -7], [1.11, -7], [1.25, 18], [1.52, 0]],
          earR: [[0, 0], [0.42, 12], [0.6, -7], [1.11, -7], [1.29, 12], [1.56, 0]],
          tail: [[0, 0], [0.46, -6], [0.67, -24], [1.04, -24], [1.3, 8], [1.56, 0]],
          armL: [[0, 0], [0.4, -20], [0.6, -50], [1.1, -50], [1.3, 0]],
          armR: [[0, 0], [0.4, -20], [0.6, -50], [1.1, -50], [1.3, 0]],
          eyes: [[0, 'open'], [0.5, 'closed'], [1.24, 'open'], [1.7, 'happy'], [2.6, 'open']],
          mouth: [[0, null], [0.5, 'flat'], [1.24, 'o'], [1.7, 'open'], [2.7, null]],
        }, { duration: 1.7 }),
        A.delay(A.clips.cheer, 1.6),
      );
    },

    // Puzzled: turned a little aside and tipped back, the head tilted, one ear drooping, then back.
    puzzled: () => turning(
      O.track([[0, I], [0.55, { yaw: -24, pitch: -10 }, 'out'], [1.18, { yaw: -16, pitch: -6 }], [1.8, { yaw: -25, pitch: -12 }], [2.18, I]]),
      A.track({
        ...stand,
        tilt: [[0, 0], [0.6, 20, 'back'], [1.08, 11], [1.4, 22], [1.8, 19], [2.4, 0]],
        blink: [[0, 0], [0.98, 0], [1.05, 1], [1.18, 0]],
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
    tumble: () => turning(
      A.delay(O.settle({ omega: [152, 304, -171], k: 20, c: 7.2, free: 0.7, duration: 2.58 }), 0.2),
      flight(0.2, 1.3, 99),
      A.track({
        ...stand,
        blink: [[0, 0], [0.11, 0], [0.2, 1], [0.27, 0], [2.69, 0], [2.7, 1], [2.84, 0]],
        squash: [[0, 0], [0.12, -0.07], [0.24, 0.06], [1.22, 0], [1.36, -0.14, 'out'], [1.7, 0]],
        crouch: [[0, 0], [0.12, 9], [0.26, -2], [0.5, 10], [1.1, 10], [1.24, -2], [1.36, 12, 'out'], [1.8, 0]],
        lean: wobble(13, 0.6, 0.5, 1.4, 1.5),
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
    peek: () => turning(
      O.track([[0, I], [0.7, { yaw: 22, pitch: 24 }, 'out'], [1.24, { yaw: 14, pitch: 17 }], [1.7, { yaw: 24, pitch: 26 }], [2.18, I]]),
      A.track({
        ...stand,
        crouch: [[0, 0], [0.3, 6], [0.7, 2], [1.7, 2], [2.4, 0]],
        lean: [[0, 0], [0.7, -8], [1.7, -8], [2.4, 0]],
        y: [[0, 0], [0.7, 5, 'out'], [1.24, 3], [1.7, 6], [2.18, 0]],
        tilt: [[0, 0], [0.7, -11], [1.25, -2], [1.7, -13], [2.4, 0]],
        tail: [[0, 0], [0.7, -10], [0.95, 8], [1.19, -12], [1.38, 9], [1.7, -6], [2.3, 0]],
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

    // The eyes lead each turn. The first glance is nearly over when the ears prick up for the second.
    doubleTake: () => turning(
      O.track([[0, I], [0.13, I], [0.46, { yaw: 32 }], [0.8, { yaw: -8 }], [0.94, { yaw: -8 }],
        [1.21, { yaw: 47, pitch: -9 }, 'out'], [1.53, { yaw: 34, pitch: 6 }], [2.03, { yaw: 37, pitch: 5 }], [2.48, I]]),
      A.track({
        ...stand,
        lookX: [[0, 0], [0.13, 0.9], [0.44, 0.2], [0.61, -0.55], [0.84, 0], [0.94, 1], [1.28, 0.28], [2.08, 0.4], [2.38, 0]],
        blink: [[0, 0], [0.62, 0], [0.71, 1], [0.85, 0], [1.84, 0], [1.92, 1], [2.04, 0]],
        widen: [[0, 0], [0.94, 0], [1.14, 0.38, 'back'], [1.48, 0.18], [2.14, 0.18], [2.45, 0]],
        mouth: [[0, null], [1, 'o'], [2.11, 'w'], [2.64, null]],
        crouch: [[0, 0], [0.82, 5], [0.98, 12], [1.14, 0], [1.39, 6], [1.63, 0]],
        squash: [[0, 0], [0.94, -0.065], [1.12, 0.09], [1.36, -0.045], [1.62, 0]],
        lean: [[0, 0], [0.44, 5], [0.88, -6], [1.23, 13], [1.64, 8], [2.03, 10], [2.5, 0]],
        tilt: [[0, 0], [0.48, 4], [0.91, 0], [1.21, -14], [1.68, 7], [2.1, 5], [2.58, 0]],
        earL: [[0, 0], [0.78, 11], [1.12, -17], [1.42, 8], [1.78, -4], [2.3, 0]],
        earR: [[0, 0], [0.86, 10], [1.2, -13], [1.61, 22], [1.89, 14], [2.4, 0]],
        armL: [[0, 0], [0.92, -8], [1.21, 54, 'back'], [1.66, 12], [2.4, 0]],
        armR: [[0, 0], [0.92, -8], [1.26, 66, 'back'], [1.69, 21], [2.4, 0]],
      }, { duration: 2.7 }),
    ),
  };

  // A turn loads the ears and tail by the arc they have yet to travel. In a clip the arc is known
  // on both sides of the frame. A live look has only its recent past, with no rebound.
  function trail([pitch, yaw, spin], mass, reach) {
    const ear = reach * Math.tanh((yaw - spin) * mass.ears / 44), nod = 6 * Math.tanh(pitch * mass.ears / 30);
    return { earL: ear + nod, earR: -ear + nod, tail: -9 * Math.tanh((yaw + spin) * mass.tail / 32), hair: -0.3 * ear * mass.hair };
  }

  // Neither movement sets a stance. The tail draws in before takeoff so that even the view from
  // behind fits the same place on the rule. The face returns before the first bounce of the landing.
  function twirl(spec, side = 1) {
    if (!PF.standFor(spec)) return A.rest(0);
    const spin = O.track([[0, I], [0.15, I], [0.79, I, u => u - 0.72 * Math.sin(2 * Math.PI * u) / (2 * Math.PI), [Y, side < 0 ? -360 : 360]]]);
    const body = A.track({
      squash: [[0, 0], [0.11, -0.075], [0.2, 0.055], [0.46, 0], [0.79, 0.025], [0.85, -0.07], [1.04, 0]],
      tailFold: [[0, 0], [0.15, 1], [0.79, 1], [1.04, 0]],
      eyes: [[0, 'open'], [0.12, 'happy'], [0.89, 'open']],
      mouth: [[0, null], [0.12, 'w'], [0.92, null]],
    });
    return A.weighed(A.layer(spin, flight(0.13, 0.81, 27), follow(spin, spec), body), { spec });
  }

  // The first look goes a little too far. The second finds the point again, ears catching up.
  function notice(spec, side = 1) {
    if (!PF.standFor(spec)) return A.rest(0);
    const dir = side < 0 ? -1 : 1;
    const glance = O.track([[0, I], [0.17, { yaw: dir * 14 }], [0.34, { yaw: -dir * 5, pitch: 4 }],
      [0.58, { yaw: dir * 22, pitch: -5 }], [1.05, I]]);
    const look = A.clip(t => {
      const { yaw, pitch } = glance(t);
      return { headYaw: yaw, headPitch: pitch };
    }, glance.duration);
    return A.layer(look, follow(glance, spec), A.track({ blink: [[0, 0], [0.24, 0], [0.31, 1], [0.38, 0]] }));
  }

  const NAMES = Object.keys(make);
  const clips = {};
  for (const name of NAMES) Object.defineProperty(clips, name, { enumerable: true, get: () => make[name]() });

  PF.orientMotions = { make, clips, NAMES, twirl, notice, trail };
  return PF.orientMotions;
});
