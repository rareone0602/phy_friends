/*
 * Physics: what goes on moving after a friend has moved, and a friend lifted, dropped, spun and rolled.
 *
 *   const terry = new PhyFriends.physics.Body('terry', { x: -300 });
 *   terry.grab({ x: 40, up: 420 }); terry.drop(); terry.flick(900); terry.leap(200); terry.roll(1);
 *   terry.step(dt); scene.draw({ terry: terry.actor });
 *
 * Optional, and so not in load.js: a page that wants it has a tag for it after that one. It says what happens to a friend
 * (its `mode`, and whether it is `dizzy`); what the friend feels about that is for the page to say.
 *
 * motion.js poses a scene as a function of time, and this file steps one through it. Whatever is loose is a
 * weight on a spring in the set, chasing the place on the friend where it would rest, so that a start, a stop, a turn
 * and a fall all reach it without a speed being measured anywhere. Every step has one length and every spring moves by
 * its exact solution, so nothing blows up, and the same handling gives the same frames. Units, seconds and degrees.
 */
(function (PF) {
  'use strict';
  const { RAD, clamp, mix, smooth, add, dot, cross, quat, unturn, Frame } = PF.space;
  const { blend, layer, hang, spring, G } = PF.motion;
  const { MIDDLE, WAIST, NECK } = PF.PIVOTS;
  const STEP = 1 / 120;
  const HANG = 130; // From the scruff to the weight of a friend that hangs by it.
  const PAPER = 40; // Between the outlines of two strangers (FWIENDS.md).
  const DIZZY = 1.7; // Seconds.
  const SPARE = 375; // Degrees a second that a roll has left over at the highest point of the friend's outline, if nothing slowed it.

  // The loose parts: how fast each swings, how soon it stops, how freely it gives, and the most it bends.
  const LOOSE = {
    ear: { hz: 2.7, ring: 0.24, give: 0.9, most: 32 },
    lobe: { hz: 2, ring: 0.2, give: 1.5, most: 46 }, // A plush ear is heavy.
    tail: { hz: 1.6, ring: 0.24, give: 0.8, most: 36 },
    head: { hz: 4.2, ring: 0.4, give: 1.1, most: 17 },
    feet: { hz: 1.9, ring: 0.3, give: 0.7, most: 30 }, // Only while they hang.
  };

  /** The weights of one friend, or those of the parts named in `only`; `give` is how much more freely they hang than most. */
  class Loose {
    constructor(id, { give = 1, only = null } = {}) {
      const { ears, tail, kind } = PF.specs[id], plush = ears?.kind === 'lobe', ear = LOOSE[plush ? 'lobe' : 'ear'];
      const [root, tip] = plush ? [ears.base.at, add(ears.lobe.at, [0, ears.lobe.r[1], 0], -1)] : [ears?.at || [48, -58], ears?.tip || [66, -146]];
      const path = tail?.path || PF.TAILS[tail?.kind || 'bushy'].path, far = path.reduce((a, b) => (Math.hypot(...b) > Math.hypot(...a) ? b : a));
      const side = (s) => ({ ...ear, speed: [0, 0, 0], root: [root[0] * s, root[1], root[2] ?? -8], arm: [(tip[0] - root[0]) * s, tip[1] - root[1], -8] });
      this.plush = plush;
      this.out = Math.sign(far[0]) || 1; // The side its tail lies on.
      this.parts = kind === 'block' ? {} : { // Each with its root and, from there, its loose end.
        head: { ...LOOSE.head, speed: [0, 0, 0], root: NECK, arm: [0, -72, 84] }, feet: { ...LOOSE.feet, speed: [0, 0, 0], root: [0, 116, 0], arm: [0, 60, 0] },
        ...(tail !== null && { tail: { ...LOOSE.tail, speed: [0, 0, 0], root: [0, 114, -30], arm: far } }), ...(ears && { earL: side(1), earR: side(-1) }),
      };
      for (const [name, part] of Object.entries(this.parts)) if (only && !only.includes(name)) delete this.parts[name]; else part.give *= give;
    }

    /** Moves the weights on for a friend in `pose`, with the origin of its space at `place`, and returns how far each part is behind. */
    step(dt, place, pose) {
      const trunk = new Frame(undefined, place).child(pose.q, MIDDLE).child(pose.lean || {}, WAIST, [0, pose.crouch || 0, 0]);
      const felt = PF.face.feelings(pose).head, own = pose.head || {}, behind = {};
      const nod = (by = {}) => trunk.child(Object.fromEntries(['pitch', 'yaw', 'roll'].map((k) => [k, (by[k] || 0) + (felt[k] || 0) + (own[k] || 0)])), NECK);
      let head = nod();
      for (const [name, part] of Object.entries(this.parts)) {
        const { root, arm, hz, ring, give, most } = part, frame = name.startsWith('ear') ? head : trunk, goal = frame.at(add(root, arm));
        part.at ||= goal.slice();
        for (let i = 0; i < 3; i++) [part.at[i], part.speed[i]] = spring(part.at[i], part.speed[i], goal[i], dt, hz, ring);
        const off = unturn(frame.m, add(part.at, goal, -1)), soft = (v) => most * Math.tanh((v * give) / most);
        const [pitch, yaw, roll] = cross(arm, off).map((v) => soft(v / dot(arm, arm) / RAD)); // The turn about its root that would take it there.
        behind[name] = { pitch, yaw, roll, off: off.map(soft), press: soft(off[1] / Math.hypot(...arm) / RAD) };
        if (name === 'head') head = nod(behind.head);
      }
      return behind;
    }

    /** What that adds to a pose, `k` of it. Feet on the ground stay there, since `limp` is how far they hang. */
    pose({ head, tail, feet, earL, earR }, pose, k, limp) {
      const turned = ({ pitch, yaw, roll }) => ({ pitch: pitch * k, yaw: yaw * k, roll: roll * k });
      const plus = (a = [], b) => b.map((v, i) => (a[i] || 0) + v * k), was = (side) => [].concat(pose.ears?.[side] ?? 0);
      // An ear leans out by its droop and back by its pitch, and what presses on it from above spreads it; a plush one, drooping, leans in.
      const ear = (e, side) => [(this.plush ? -side : side) * e.roll + 0.5 * e.press, e.pitch];
      return layer(...[pose, head && { head: turned(head) }, tail && { tail: turned(tail) }, earL && { ears: { L: plus(was('L'), ear(earL, 1)), R: plus(was('R'), ear(earR, -1)) } },
        feet && limp > 0 && { legs: { L: plus(pose.legs?.L, [feet.off[0] * limp, 0, feet.off[2] * limp, 0]), R: plus(pose.legs?.R, [-feet.off[0] * limp, 0, feet.off[2] * limp, 0]) } }].filter(Boolean));
    }
  }

  /**
   * The ears and the tail of a friend whose way through a film is known, as a pose at any time, to be laid over its own. `way(t)`
   * is { x, up, z, pose }, as for a scene, or has the turn alone, as `q`. The springs are stepped through it from 0, once and only as
   * far as it has been asked for, and every frame is kept. So the film may be shot in any order, and they swing on after a landing.
   */
  function loosen(id, way, { give = 1 } = {}) {
    const loose = new Loose(id, { give, only: ['tail', 'earL', 'earR'] }), kept = [], { sit, stand } = PF.GROUND, DOWN = 400;
    const swung = (t) => {
      const { x, up = 0, z = 0, q, pose = { stand: 1, q } } = way(t), own = pose.q ? pose : { ...pose, q: quat.from(pose) };
      return loose.pose(loose.step(STEP, [x, -up - mix(sit, stand, pose.stand || 0), z], own), {}, 1, 0);
    };
    return (t) => {
      const at = Math.max(0, t) / STEP, i = Math.floor(at), { up = 0, q, pose } = way(t);
      while (kept.length < i + 2) kept.push(swung(kept.length * STEP));
      const upright = quat.rows(pose?.q || q || quat.from(pose))[1][1]; // The ground holds up a tail, but only of a friend that is the right way up.
      return layer(blend(kept[i], kept[i + 1], at - i), loose.parts.tail ? { tail: { floor: Math.max(0, up) + DOWN * (1 - upright) } } : {});
    };
  }

  // Curled up to roll: the paws and the feet drawn in, the ears laid back and the tail against its side.
  const TUCK = { arms: { L: [24, 112, 44], R: [24, 112, 44] }, legs: { L: [-5, -5, 2, 12], R: [-5, -5, 2, 12] }, ears: { L: [4, 46], R: [4, 46] }, head: { pitch: -9 } };

  /**
   * One friend with a weight. `actor` is what `Scene.draw` takes, and `act` is a pose for whatever it does itself.
   * It stands, hangs, falls or rolls (its `mode`), and `face` is the way it turns when it is let be.
   * A `calm` one, for a reader who asks for less motion, hangs straight and has nothing loose.
   */
  class Body {
    constructor(id, { x = 0, up = 0, yaw = 0, sits = true, calm = false } = {}) {
      const house = PF.specs[id].kind !== 'block', { ground } = PF.specs[id];
      Object.assign(this, { id, house, sits, calm, face: yaw, act: {}, mode: up ? 'falls' : 'stands', time: 0, owed: 0, landed: -1 });
      Object.assign(this, { x, up, z: 0, yaw, pitch: 0, tilt: 0, stand: sits && !up ? 0 : 1, sunk: 0, tuck: 0, limp: 0 });
      this.v = { x: 0, up: 0, z: 0, yaw: 0, pitch: 0, tilt: 0, stand: 0, sunk: 0, tuck: 0, limp: 0 };
      const { box } = PF.figure(id, { yaw, stand: sits ? 0 : 1 });
      this.reach = [box[0], box[2]]; // How far it goes to the left and the right at rest, fur and all.
      this.reels = -DIZZY;
      this.middle = house ? MIDDLE : [0, ground - 60, 0];
      this.scruff = house ? [0, 54, -34] : [0, -22, 0];
      this.loose = new Loose(id);
      this.curl = house ? { ...TUCK, tail: { roll: -26 * this.loose.out, floor: 0 } } : {};
      this.settle(0);
    }

    get ground() { return this.house ? mix(PF.GROUND.sit, PF.GROUND.stand, this.stand) : PF.specs[this.id].ground; }
    get origin() { return [this.x, -this.up - this.ground, this.z]; }
    get actor() { return { friend: this.id, x: this.x, up: this.up, z: this.z, pose: this.pose }; }
    get dizzy() { return this.time < this.reels + DIZZY; } // After a roll, or more than one turn where it stands.
    get still() {
      const slow = (v, most) => Math.abs(v) < most;
      return this.mode === 'stands' && !this.mood && !this.leaps && this.time > this.landed + 1 && Object.values(this.v).every((v) => slow(v, 0.2))
        && Object.values(this.loose.parts).every(({ speed }) => speed.every((v) => slow(v, 1)));
    }

    // ---- What may be done to it

    /** Takes it by the scruff. It hangs from `hand`, { x, up }, and goes where that is moved; with a `z` it swings towards us too. */
    grab(hand) {
      const at = this.held();
      this.hand = { z: at[2], ...hand };
      this.gap = add(at, this.grip(), -1); // Between the hand and the scruff, until the one has closed on the other.
      this.weight = add(at, quat.rows(this.pose.q).map((row) => row[1]), HANG);
      this.swung = [this.v.x, 0, 0];
      this.mode = 'hangs'; this.since = this.time; this.leaps = null;
    }
    drop() {
      if (this.mode !== 'hangs') return;
      this.mode = 'falls';
      Object.assign(this.v, { x: clamp(this.swung[0], -900, 900), up: clamp(-this.swung[1], -900, 600), tilt: clamp(this.v.tilt, -400, 400) });
    }
    /** Spins it where it stands, by so many degrees a second; it comes round to face its own way. */
    flick(speed) { if (this.mode !== 'rolls') { this.v.yaw += speed; this.spun = this.yaw; } }
    leap(by) { const long = 0.36 + Math.abs(by) / 2400; if (this.mode === 'stands') this.leaps = { at: this.time + 0.14, v: { x: by / long, up: (G * long) / 2 } }; }
    /** Rolls it once over along the ground, to the viewer's right (1) or left (-1). */
    roll(way) {
      if (this.mode !== 'stands') return;
      this.mode = 'rolls'; this.v.yaw = 0; this.leaps = null;
      this.wheel = { ...this.outline(), way, at: 0, speed: 0 };
    }
    feel(name, seconds, strength = 1) { this.mood = { name, strength, from: this.time, to: this.time + seconds }; }

    // ---- How it moves

    grip() { const { x, up, z } = this.hand, low = (this.house ? PF.GROUND.sit : this.ground) - this.scruff[1]; return [x, -Math.max(up, low), z]; } // No lower than it sits.
    /** Where its scruff is in the set, y down. */
    held() { return new Frame(undefined, this.origin).child(this.pose.q, this.middle).at(add(this.scruff, [0, this.house ? this.pose.crouch : 0, 0])); }
    to(name, goal, dt, hz, ring) { [this[name], this.v[name]] = spring(this[name], this.v[name], goal, dt, hz, ring); }

    /**
     * The friend as a wheel, which is no circle: `h(a)` is the height of its middle above the ground once it has
     * rolled `a` degrees on whatever solid sticks out, `top` the most of that, and `far` the ground that one turn covers.
     */
    outline() {
      const { solids } = PF.figure(this.id, { yaw: this.yaw, ...this.curl }), [cx, cy] = this.middle;
      const list = Array.from({ length: 360 }, (_, a) => { const s = Math.sin(a * RAD), c = Math.cos(a * RAD); return solids.reduce((h, [x, y, r]) => Math.max(h, (x - cx) * s + (y - cy) * c + r), 0); });
      const h = (a) => { const at = ((a % 360) + 360) % 360, i = Math.floor(at); return mix(list[i], list[(i + 1) % 360], at - i); };
      return { h, top: Math.max(...list), far: list.reduce((a, b) => a + b) * RAD };
    }

    step(dt) {
      this.owed += Math.min(dt, 0.1); // Nobody catches up after a stall.
      for (; this.owed > STEP - 1e-9; this.owed -= STEP) { this.time += STEP; this[this.mode](STEP); this.settle(STEP); }
      return this;
    }

    stands(dt) {
      this.to('stand', this.sits && (this.stand < 0.5 || this.time > this.landed + 0.5) ? 0 : 1, dt, 1.9, 0.8);
      this.to('tilt', 0, dt, 2.4, 0.4); this.to('pitch', 0, dt, 2.4, 0.4);
      if (this.leaps && this.time > this.leaps.at) {
        Object.assign(this.v, this.leaps.v);
        this.leaps = null; this.mode = 'falls';
      }
    }

    hangs(dt) {
      this.gap = this.gap.map((v) => v * Math.exp(-dt / 0.07));
      const hand = add(this.grip(), this.gap), was = this.weight, tilt = this.tilt;
      // The weight falls as if it were free, and is then put back at its distance from the hand. It never swings over the top.
      const fallen = add(was, add(this.swung.map((v) => v * Math.exp(-dt * 0.6)), [0, G * dt, 0]), dt);
      const [x, y, z] = this.calm ? [0, HANG, 0] : add(fallen, hand, -1), wide = Math.hypot(x, z), low = Math.max(y, wide * 0.42, 1), size = Math.hypot(wide, low);
      this.weight = add(hand, [x, low, z], HANG / size);
      this.swung = add(this.weight, was, -1).map((v) => v / dt);
      this.tilt = Math.atan2(-x, low) / RAD; this.pitch = Math.atan2(z, Math.hypot(x, low)) / RAD;
      this.v.tilt = (this.tilt - tilt) / dt;
      this.to('stand', 1, dt, 2.4, 0.7); this.to('limp', 1, dt, 3, 0.8);
      this.stand = clamp(this.stand, 0, (this.scruff[1] - hand[1] - PF.GROUND.sit) / (PF.GROUND.stand - PF.GROUND.sit)); // The legs unfold as there is room for them.
      const off = add(hand, this.held(), -1);
      this.x += off[0]; this.up -= off[1]; this.z += off[2];
    }

    falls(dt) {
      this.v.up -= G * dt; this.up += this.v.up * dt; this.x += this.v.x * dt;
      this.to('tilt', 0, dt, 2.2, 0.6); this.to('pitch', 0, dt, 2.2, 0.6); this.to('z', 0, dt, 3, 0.9);
      if (this.up > 0 || this.v.up > 0) return;
      const hit = -this.v.up; // From high up it sinks on its feet, and then leaves the ground once more, a little.
      if (hit > 700 && !this.calm) this.leaps = { at: this.time + 0.16, v: { x: 0, up: Math.min(340, hit * 0.27) } };
      this.up = 0; this.landed = this.time; this.v.sunk += hit * 0.34; this.v.up = this.v.x = 0; this.mode = 'stands';
    }

    rolls(dt) {
      const { wheel } = this, { h, way, top } = wheel, size = (a) => 80 ** 2 + h(a) ** 2, before = wheel.at, full = 360 * way;
      this.to('stand', 0, dt, 2.6, 0.8);
      if (!wheel.off) { // It rocks back first, and then goes fast enough to get over its ears with some to spare,
        wheel.at = -12 * way * this.tuck ** 2;
        if (this.tuck > 0.97) Object.assign(wheel, { off: true, speed: way * Math.hypot(Math.sqrt((2 * G * (top - h(before))) / size(before)) / RAD, SPARE) });
      } else if (Math.abs(wheel.at) < 335) { // slower on the way up them and faster on the way down.
        wheel.speed -= ((G * (h(before + 1) - h(before - 1))) / (2 * RAD) / size(before) / RAD) * dt;
        if (Math.abs(before) > 200) wheel.speed *= Math.exp(-dt * 1.6);
        wheel.at += wheel.speed * dt;
      } else { // On its feet again, it rocks on them until it is still.
        wheel.round ||= this.reels = this.time;
        [wheel.at, wheel.speed] = spring(before, wheel.speed, full, dt, 1.15, 0.26);
        if (Math.abs(wheel.at - full) < 1 && Math.abs(wheel.speed) < 14) { wheel.at = full; this.tilt = 0; this.mode = 'stands'; this.landed = this.time; }
      }
      this.x += h((before + wheel.at) / 2) * (wheel.at - before) * RAD; // Without slipping.
      this.up = this.mode === 'rolls' ? h(wheel.at) - h(0) : 0;
    }

    /** What goes on however it is held: turning, sinking and springing back, limbs going limp, and what is loose. */
    settle(dt) {
      const { v } = this, high = this.mode === 'falls' || this.mode === 'hangs';
      if (Math.abs(v.yaw) > 330) { this.yaw += v.yaw * dt; v.yaw *= Math.exp(-dt * 1.5); } else {
        const round = this.face + 360 * Math.round((this.yaw + v.yaw * 0.3 - this.face) / 360);
        this.to('yaw', round, dt, 0.85, 0.5);
        if (Math.abs(round - this.spun) > 500 && Math.abs(v.yaw) < 200) { this.reels = this.time; this.spun = undefined; }
      }
      this.to('sunk', this.leaps ? 16 : high ? -6 : 0, dt, 2.7, 0.3);
      this.to('tuck', this.mode === 'rolls' ? 1 : 0, dt, 2.8, 0.85);
      if (this.mode !== 'hangs') this.to('limp', 0, dt, 2.6, 0.8);
      const s = this.time - this.since, dangle = this.calm ? 0 : 0.45 * smooth(0.5, 1.2, s), paw = 3 * dangle * Math.sin(s * 4.5); // At its ease: the feet go to and fro.
      const sunk = clamp(this.sunk, -12, 28), stand = clamp(this.stand, 0, 1), { mood, wheel } = this;
      const limbs = this.limp <= 0.01 ? {} : !this.house ? { arms: { L: -24 + 2 * paw, R: -24 - 2 * paw } } : { ...hang(s, { squirm: dangle, beat: 4.5 }), crouch: 0, arms: { L: { to: [30, 92 + paw, 40], k: 0.8 }, R: { to: [30, 92 - paw, 40], k: 0.8 } } };
      const pose = layer(blend(blend({}, limbs, clamp(this.limp, 0, 1)), this.curl, clamp(this.tuck, 0, 1)), {
        q: quat.from({ yaw: this.yaw, pitch: this.pitch, roll: this.mode === 'rolls' ? wheel.at : this.tilt }),
        stand, crouch: sunk * stand, squash: sunk * 0.0016 * (2 - stand),
        tail: { floor: this.mode === 'rolls' ? 0 : this.up }, // The ground holds up the tail.
      }, this.act);
      if (mood) {
        Object.assign(pose, { feel: mood.name, strength: mood.strength * smooth(mood.from, mood.from + 0.16, this.time) * (1 - smooth(mood.to - 0.3, mood.to, this.time)) });
        if (this.time > mood.to) this.mood = null;
      }
      this.pose = this.calm ? pose : this.loose.pose(this.loose.step(dt, this.origin, pose), pose, 1 - clamp(this.tuck, 0, 1), clamp(this.limp, 0, 1));
    }
  }

  /** The least there may be between the middles of two at rest, `b` to the right of `a`. What moves needs more. */
  const apart = (a, b) => a.reach[1] - b.reach[0] + (PF.cast.know(a.id, b.id) ? 0 : PAPER);

  PF.physics = { G, STEP, LOOSE, Loose, Body, loosen, apart };
})(globalThis.PhyFriends);
