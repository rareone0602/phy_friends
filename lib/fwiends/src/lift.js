/*!
 * phy_friends/lift: a friend picked up by the scruff of its neck.
 *
 * A friend is held by its scruff (scruffOf): the point about which its head tilts (rig.neck), raised as far as its
 * pose raises its head and carried as far as its squash stretches it; a friend whose head is its body, as Claude's
 * is, by the middle of its top edge. Held there, it hangs limp, as a kitten held by the scruff does (hang()): its feet
 * leave the ground as its legs unfold out of its seat and hang together, its paws droop in front of its chest, its
 * body is drawn long by its own weight and its tail hangs down. It swings about the
 * scruff as a damped pendulum (pendulum()) driven by how the hand that holds it moves, its head staying a little
 * more upright than the rest and its loose parts trailing the swing, and now and then it paddles its feet (kicks()).
 * Set down, it lands (landing()): it squashes onto its feet, its legs giving, and sits down.
 *
 * Only the parts of the house figure move. A friend that never stands (Claude) keeps its shape: it swings as one
 * block, and lands with a squash of the whole. How a friend feels about being picked up is the page's to add, with
 * lib/fwiends/src/emotion.js, which gives a friend that shows no feelings none; lib/fwiends/src/carry.js does all of it
 * for the friends of a live stage, carried anywhere on a page.
 *
 * Every number is in head units, seconds and degrees, as a pose's are, but for the pendulum's angle, in radians,
 * with 0 hanging straight down and a positive angle swinging the feet to the viewer's right. A page turns the friend
 * by the pendulum's angle about its scruff (transform()), and lays hang()'s pose over the friend's own.
 *
 * Example:
 *
 *   const L = PhyFriends.lift, spec = PhyFriends.get('howdi');
 *   const swing = L.pendulum(spec);
 *   swing.step(1 / 60, handAccelerationX, handAccelerationY);   // Head units a second squared, y down.
 *   rig.setPose(PhyFriends.anim.sample(L.hang(spec, { up: 1, angle: swing.angle, speed: swing.speed, t })));
 *
 * Loads as a classic script after lib/fwiends/src/phyfriends.js and lib/fwiends/src/anim.js (PhyFriends.lift).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const PF = require('./phyfriends.js');
    require('./anim.js');
    module.exports = factory(PF);
  } else factory(root.PhyFriends);
})(typeof self !== 'undefined' ? self : this, function (PF) {
  'use strict';

  const A = PF.anim;
  const DEG = 180 / Math.PI;

  // grip: how far below the top edge a friend without a neck is held. g: the fall's and the swing's gravity, the
  // weight's (anim.INERTIA.g), so that a friend falls and swings as it hops. reach: the pendulum's length as a share
  // of the distance from the scruff to the feet hanging below it. zeta: the swing's damping ratio, so that it swings
  // past its rest a few times and is still within about four seconds (calm motion, STYLE.md §3). swing: the most it
  // swings either way (radians). step: the integration's step (seconds).
  const LIFT = Object.freeze({
    grip: 10, g: A.INERTIA.g, reach: 1, zeta: 0.1, swing: 1.2, step: 1 / 240,
    // The hang, once fully up, limp as a kitten held by the scruff: the legs stretched past their reach (crouch) and
    // hanging together, the arms hanging in front of the chest with the paws drooping (arm, elbow), the body drawn
    // long by its own weight (squash, as a pose's) and the tail hanging down (tail).
    hang: Object.freeze({ crouch: -4, arm: -14, elbow: -30, leg: 0, squash: 0.14, tail: -30 }),
    // How far the head stays upright against the swing (a share of the angle), and how far each loose part trails
    // it, in degrees for each radian a second the friend swings at: the legs and arms swing out on the side the
    // friend swings away from, and the ears and the tail with them. The ears' and the tail's are scaled by their
    // length against the house's (anim.massesOf), so that short ears, Claude's arms among them, barely move.
    trail: Object.freeze({ head: 0.3, legs: 2.2, arms: 2.6, ears: 3, tail: 4 }),
    // The paddling: a bout every `every` seconds or so (from, to), each `steps` paddles over `seconds`, a foot lifting
    // `height` head units and its leg swinging out `kick` degrees at each.
    kicks: Object.freeze({ every: Object.freeze([2.5, 5.5]), steps: 4, seconds: 0.8, height: 9, kick: 9 }),
  });

  // Where a friend is held, in head units, for a pose: its neck raised as far as the pose raises its head, or, for a
  // friend that never stands (its head is its body), the middle of its head's top edge, LIFT.grip below it; either
  // carried as far as the pose's squash stretches the figure about its ground (PhyFriends.stretchOf).
  function scruffOf(specOrName, pose = {}) {
    const spec = PF.get(specOrName), stand = PF.standFor(spec), ground = PF.groundOf(spec);
    const [sx, sy] = PF.stretchOf(stand, pose.squash || 0);
    const [x, y] = stand ? PF.neckOf(spec) : [0, topOf(spec.head) + LIFT.grip];
    const raised = y - PF.riseOf(spec, pose);
    return { x: x * sx, y: sy === 1 ? raised : ground - (ground - raised) * sy };
  }

  // The fields of the hang that move the scruff in the friend's box, `up` of the way up: how far the friend has
  // risen, its legs stretched, and its body drawn long. A friend that never stands keeps its shape.
  function hangPose(specOrName, up = 1) {
    if (!PF.standFor(PF.get(specOrName))) return {};
    const u = Math.max(0, Math.min(1, up)), H = LIFT.hang;
    return { rise: u, crouch: H.crouch * u, squash: H.squash * u };
  }

  // The top of a head's outline: its ellipse's, or its nodes' highest point.
  function topOf(head) {
    if (head && Array.isArray(head.nodes) && head.nodes.length) return Math.min(...head.nodes.map(node => node[1]));
    return ((head && head.cy) || 0) - ((head && head.ry) || 0);
  }

  // Where a friend's scruff is once it hangs fully up, and how long its pendulum is: LIFT.reach of the way from there
  // down to its feet, which hang where they stood (PhyFriends.groundOf), since the rig raises the head and not the feet.
  function lengthOf(specOrName) {
    const spec = PF.get(specOrName);
    return LIFT.reach * (PF.groundOf(spec) - scruffOf(spec, hangPose(spec, 1)).y);
  }

  // A damped pendulum for a friend held by its scruff, starting at `angle` (radians) and `speed` (radians a second),
  // that swings no further than `limit` either way (LIFT.swing unless a page keeps it closer). step(dt, ax, ay) moves it on by dt seconds while the hand that holds it accelerates by (ax, ay), in head units a
  // second squared with y down: in the hand's frame, gravity less the hand's acceleration pulls the friend's weight
  // toward hanging, so that a hand that sets off to the right leaves the feet behind to the left, and one that stops
  // swings them on past it. It is stepped at a fixed step (LIFT.step), and dt is split into whole steps, the rest
  // carried to the next call, so that the same hand moves it the same way however often a page draws.
  function pendulum(specOrName, { angle = 0, speed = 0, limit = LIFT.swing } = {}) {
    const length = lengthOf(specOrName), w = Math.sqrt(LIFT.g / length), damping = 2 * LIFT.zeta * w;
    const most = Math.min(LIFT.swing, Math.max(0, limit));
    let owed = 0;
    const self = {
      angle, speed, length,
      // The angular frequency (radians a second) at which it swings.
      frequency: w,
      step(dt, ax = 0, ay = 0) {
        if (!(dt > 0)) return self;
        owed += Math.min(dt, 0.25);  // A stall (a tab in the background) is skipped rather than caught up.
        while (owed >= LIFT.step) {
          owed -= LIFT.step;
          const accel = -((LIFT.g - ay) * Math.sin(self.angle) + ax * Math.cos(self.angle)) / length - damping * self.speed;
          self.speed += accel * LIFT.step;
          self.angle += self.speed * LIFT.step;
          if (Math.abs(self.angle) > most) {
            self.angle = Math.sign(self.angle) * most;
            self.speed = 0;
          }
        }
        return self;
      },
      // A push from the side, of `speed` radians a second, as from the keyboard.
      push(by) {
        self.speed += by;
        return self;
      },
      // How lively the swing is: its energy as the angle it would reach from rest, in radians.
      get energy() {
        return Math.acos(Math.max(-1, Math.min(1, Math.cos(self.angle) - (self.speed * self.speed) / (2 * w * w))));
      },
    };
    return self;
  }

  // The partial pose of a friend hanging by its scruff, to lay over its own: `up` of the way up (0 seated on the
  // ground, 1 hanging), swinging at `angle` and `speed` (pendulum()), at time t on its clock, for its paddling
  // (kicks(), given as `kick`, a function of t). Under `still` (reduced motion) it hangs without swinging or paddling.
  function hang(specOrName, { up = 1, angle = 0, speed = 0, t = 0, kick = null, still = false } = {}) {
    const spec = PF.get(specOrName), stands = !!PF.standFor(spec), H = LIFT.hang, T = LIFT.trail, m = A.massesOf(spec);
    const u = Math.max(0, Math.min(1, up)), p = {};
    if (stands) {
      Object.assign(p, {
        rise: u, crouch: H.crouch * u, squash: H.squash * u, tail: H.tail * u,
        armL: H.arm * u, armR: H.arm * u, elbowL: H.elbow * u, elbowR: H.elbow * u, legL: H.leg * u, legR: H.leg * u,
      });
    }
    if (still) return p;
    // A friend swinging to the right leaves its loose parts behind to the left: the left leg, arm and ear swing out,
    // and the right ones in. Its head turns back toward upright about its neck.
    const lag = speed * u;
    if (lag && m.ears) A.combine(p, { earL: T.ears * m.ears * lag, earR: -T.ears * m.ears * lag });
    if (stands) {
      A.combine(p, {
        tilt: T.head * angle * DEG * u,
        legL: T.legs * lag, legR: -T.legs * lag, armL: T.arms * lag, armR: -T.arms * lag,
        // A tail on the viewer's left (its free side the right) swings outward, further left, as the friend swings right.
        tail: (PF.freeSide(spec) === 'R' ? 1 : -1) * T.tail * m.tail * lag,
      });
      if (kick) A.combine(p, kick(t), u);
    }
    return p;
  }

  // A friend's paddling while it hangs: a function of time on its clock giving the partial pose of its feet, seeded by
  // its name so that every friend paddles at times of its own and the same each visit. A bout comes every so often
  // (LIFT.kicks.every), the feet paddling in turn, each rising and falling as the square of a sine so that it starts and
  // ends at rest. A friend that never stands has no feet to paddle, and gets nothing.
  function kicks(specOrName) {
    const spec = PF.get(specOrName), K = LIFT.kicks;
    if (!PF.standFor(spec)) return () => ({});
    const random = PF.rng(PF.hash(`lift ${spec.name || ''}`)), starts = [];
    const next = () => (starts.length ? starts.at(-1) : 0) + K.every[0] + random() * (K.every[1] - K.every[0]);
    return t => {
      if (!(t >= 0)) return {};
      while (!starts.length || starts.at(-1) <= t) starts.push(next());
      let k = starts.length - 1;
      while (k > 0 && starts[k] > t) k--;
      const since = t - starts[k];
      if (starts[k] > t || since >= K.seconds) return {};
      const s = (since / K.seconds) * K.steps, q = Math.sin(Math.PI * s), lift = q * q, left = Math.floor(s) % 2 === 0;
      return left ? { stepL: K.height * lift, legL: K.kick * lift } : { stepR: K.height * lift, legR: K.kick * lift };
    };
  }

  // How long a friend takes to fall `height` head units, from rest.
  function fallSeconds(height) {
    return Math.sqrt(2 * Math.max(0, height) / LIFT.g);
  }

  // A friend landing from its hang, from the moment its feet touch the ground (t = 0), to lay over its own pose in
  // place of hang()'s: it squashes onto its feet, its legs giving under it, springs back, and sits down, its paws
  // tucking in as it goes, to end seated as it started (rise 0). A friend that never stands squashes whole and springs
  // back. Its duration is the landing's.
  function landing(specOrName) {
    const spec = PF.get(specOrName), H = LIFT.hang;
    if (!PF.standFor(spec)) {
      return A.track({ squash: [[0, 0], [0.07, -0.12, 'out'], [0.2, 0.04], [0.34, -0.012], [0.48, 0]] }, { duration: 0.48 });
    }
    return A.track({
      rise: [[0, 1], [0.42, 1], [1.0, 0, 'inOut'], [1.2, 0]],
      crouch: [[0, H.crouch], [0.07, 14, 'out'], [0.24, -1], [0.38, 0]],
      squash: [[0, H.squash], [0.07, -0.09, 'out'], [0.2, 0.025], [0.36, 0], [0.5, -0.012], [0.84, 0.01],
        [1.02, -0.05, 'in'], [1.12, 0.012, 'out'], [1.2, 0]],
      armL: [[0, H.arm], [0.1, 14], [0.32, 6], [0.62, 10], [0.95, 0]],
      armR: [[0, H.arm], [0.1, 14], [0.32, 6], [0.62, 10], [0.95, 0]],
      elbowL: [[0, H.elbow], [0.4, -6], [0.9, 0]],
      elbowR: [[0, H.elbow], [0.4, -6], [0.9, 0]],
      legL: [[0, H.leg], [0.2, 0]],
      legR: [[0, H.leg], [0.2, 0]],
      tail: [[0, H.tail], [0.3, -4], [0.9, 6, 'out'], [1.08, -2], [1.2, 0]],
      earL: [[0, 0], [0.08, 10, 'out'], [0.3, -3], [0.5, 0], [0.98, 6], [1.2, 0]],
      earR: [[0, 0], [0.09, 9, 'out'], [0.32, -3], [0.52, 0], [1.0, 5], [1.2, 0]],
      headY: [[0, 0], [0.08, 4], [0.25, -1], [0.4, 0], [1.0, 2], [1.2, 0]],
    }, { duration: 1.2 });
  }

  // The CSS transform that turns a friend's box by the pendulum's angle about its scruff and carries the scruff by
  // (dx, dy) pixels: the scruff is at (x, y) pixels in the box, its transform-origin. A positive angle swings the
  // feet to the right, so the box turns the other way on screen. It carries the box by translate3d, which gives the
  // hanging friend, redrawn every frame, a layer of its own: the browser moves it there without painting the page
  // under it again.
  function transform({ dx = 0, dy = 0, angle = 0 } = {}) {
    return `translate3d(${round(dx)}px, ${round(dy)}px, 0) rotate(${round(-angle * DEG)}deg)`;
  }
  const round = v => Math.round(v * 100) / 100;

  // Where a friend's scruff is in its box, in pixels: its box shows the friend through its standing view
  // (PhyFriends.standingView), `width` pixels wide, and the pose raises the scruff with the head.
  function scruffInBox(specOrName, width, pose = {}) {
    const spec = PF.get(specOrName), view = PF.standingView(spec), s = scruffOf(spec, pose), k = width / view.w;
    return { x: (view.x + s.x) * k, y: (view.y + s.y) * k };
  }

  const api = { LIFT, scruffOf, hangPose, lengthOf, pendulum, hang, kicks, fallSeconds, landing, transform, scruffInBox };
  if (PF) PF.lift = api;
  return api;
});
