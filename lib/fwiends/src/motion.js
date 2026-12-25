/*
 * Motion: what a scene needs between one pose and the next. Everything here is a function of time and
 * keeps nothing, so a film can be shot in any order and a page can be dragged back and forth.
 *
 *   const { track, turns, poses, during, walk, relay, flight, gaze, blend } = PhyFriends.motion;
 *   const x = track([0, -400], [1.2, 0, 'out']);          // numbers or lists of numbers, eased into each key
 *   const jump = flight('phy', { at: 1, to: 400, rise: 170, yaw: 60, spin: [[1, 0, 0], -360], shape });  // a somersault
 *   scene.draw({ phy: jump(t) });
 *
 * Whoever is in the air falls freely: the middle of the mass goes along a parabola, under one gravity, and the body turns
 * at the one speed it left the ground with. So a somersault is a `flight`, which gets its spin from the push of the legs
 * and loses it in the landing; `turns` is for a friend with its feet on something, and never spins one up in mid-air.
 * Whoever holds on to something is moved by the hand: `hold` keeps the feet where they are for as long as they reach the ground,
 * hangs the friend from what lifts it, and lets it fall, as a flight does, from wherever and however fast it was going.
 * Whoever is on its feet goes by its steps: `walk` gives each a place on the floor, keeps the foot there, and puts the body over the two. It gets up and sits
 * down by the same rule, with its weight over its feet before they push. `gait` is for a run or a skip that is going on already.
 * Each of these is a whole movement with an end; `relay` hands a friend from one to the next.
 * What hangs loose has to be stepped through a film once: `PhyFriends.physics.loosen`.
 */
(function (PF) {
  'use strict';
  const { RAD, clamp, mix, smooth, add, cross, quat, turn, unturn, rotation, Frame } = PF.space;
  const G = 2600; // Units a second squared, for everybody. A friend that stands is about 330 units tall.

  const EASE = {
    soft: (u) => u * u * (3 - 2 * u), line: (u) => u, in: (u) => u * u, out: (u) => u * (2 - u),
    over: (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2, // Past the mark and back.
  };
  const between = (a, b, u) => (Array.isArray(a) ? (b.length > a.length ? b : a).map((_, i) => between(a[i] ?? 0, b[i] ?? 0, u)) : mix(a, b, u));

  /** The two keys round a time, and how far it is from one to the other. */
  function segment(keys, t) {
    if (t <= keys[0][0]) return [keys[0], keys[0], 0];
    const i = keys.findIndex(([at]) => at > t);
    if (i < 0) return [keys[keys.length - 1], keys[keys.length - 1], 0];
    return [keys[i - 1], keys[i], EASE[keys[i][2] || 'soft']((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))];
  }
  /** A value over time, from keys [time, value, ease into it]. */
  const track = (...keys) => (t) => { const [a, b, u] = segment(keys, t); return between(a[1], b[1], u); };

  /**
   * An orientation over time, from keys [time, angles, ease, spin]. A `spin` of [axis, degrees] turns the
   * friend that far about an axis of its own (x through its ears, y down its back, z out of its face) in
   * place of going to the angles by the shorter way; it may be more than a whole turn.
   */
  function turns(...keys) {
    const list = [];
    for (const [t, to, ease, spin] of keys) {
      const from = list.length ? list[list.length - 1][1] : null;
      list.push([t, spin ? quat.mul(from, quat.about(...spin)) : quat.from(to), ease, spin]);
    }
    return (t) => { const [a, b, u] = segment(list, t); return b[3] && a !== b ? quat.mul(a[1], quat.about(b[3][0], b[3][1] * u)) : quat.slerp(a[1], b[1], u); };
  }

  /** 1 from a to b, fading in and out over `fade`. */
  const during = (t, a, b, fade = 0.12) => smooth(a, a + fade, t) * (1 - smooth(b - fade, b, t));

  const wish = (arm) => (arm?.to !== undefined ? { k: 1, ...arm } : { to: arm, k: arm ? 1 : 0 });
  const plain = (v) => v && typeof v === 'object' && !Array.isArray(v), REST = { strength: 1 };

  /** Two poses crossed: numbers mix, a missing one counting as it does in a pose and a missing arm as one at rest; names change over half way. */
  function blend(a = {}, b = {}, k) {
    if (k <= 0) return a;
    if (k >= 1) return b;
    const out = {};
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const [p, r] = [a[key], b[key]], one = p ?? r;
      if (key === 'arms') {
        out.arms = {};
        for (const side of ['L', 'R']) {
          const [from, to] = [wish(p?.[side]), wish(r?.[side])], both = typeof from.to === typeof to.to && typeof from.to !== 'string'; // Two points, or a block's two angles.
          if (from.k || to.k) out.arms[side] = { to: both ? between(from.to, to.to, k) : (from.k && k < 0.5) || !to.k ? from.to : to.to, k: mix(from.k, to.k, k) };
        }
      } else if (key === 'q') out.q = quat.slerp(p || quat.from(a), r || quat.from(b), k);
      else if (key === 'feel' || typeof one === 'string') out[key] = k < 0.5 ? p : r;
      else if (typeof one === 'number') out[key] = mix(p ?? REST[key] ?? 0, r ?? REST[key] ?? 0, k);
      else if (Array.isArray(one)) out[key] = between(p ?? [], r ?? [], k);
      else if (plain(one)) out[key] = blend(p, r, k);
    }
    return out;
  }

  /** A value over time as a steady hand would follow it: the mean of `f` over `by` seconds before and after, so that a camera that goes from key to key never stops short. */
  const steady = (f, by = 0.35) => (t) => {
    const N = 6, near = Array.from({ length: 2 * N + 1 }, (_, i) => [f(t + ((i - N) / (N + 1)) * by), Math.cos(((i - N) / (N + 1)) * (Math.PI / 2)) ** 2]), all = near.reduce((sum, [, w]) => sum + w, 0);
    const mean = (read) => near.reduce((sum, [v, w]) => sum + read(v) * w, 0) / all;
    return Array.isArray(near[0][0]) ? near[0][0].map((_, k) => mean((v) => v[k])) : mean((v) => v);
  };

  /** A pose over time, from keys [time, pose, ease into it]. */
  const poses = (...keys) => (t) => { const [a, b, u] = segment(keys, t); return blend(a[1], b[1], u); };

  /** One feeling after another, from [time, name] keys: each crosses the last, and its mark shows for a moment on one `side`. */
  function moods(t, keys, side = 1) {
    const fade = (from) => smooth(from, from + 0.16, t), last = keys.filter(([from]) => t >= from).pop();
    return {
      feel: keys.map(([from, name], i) => [name, fade(from) * (keys[i + 1] ? 1 - fade(keys[i + 1][0]) : 1)]),
      mark: { side, k: last ? during(t, last[0] + 0.04, last[0] + 0.85, 0.14) : 0 },
    };
  }
  /** How far the eyes are shut, for a blink at each of the times. */
  const blinks = (t, ...times) => Math.max(0, ...times.map((at) => during(t, at, at + 0.15, 0.07)));

  /** The height of a leap from a to b. */
  const arc = (t, a, b, height) => { const u = clamp((t - a) / (b - a), 0, 1); return 4 * u * (1 - u) * height; };
  const pair = (p) => ({ L: p, R: p }), READY = { crouch: 26, lean: { pitch: -20 }, arms: pair([54, 96, -36]), head: { pitch: 18 } };
  const LAUNCH = { crouch: -10, lean: { pitch: 5 }, arms: pair([66, 16, 30]), legs: { L: [0, 10, -12, -34], R: [0, 10, -4, -34] }, head: { pitch: 8 } };
  const REACH = { arms: pair([88, 66, 10]), legs: { L: [4, 6, 10, 8], R: [4, 6, 2, 8] } };
  const LANDING = { crouch: 29, lean: { pitch: -13 }, arms: { L: [86, 86, 10], R: [86, 82, 10] }, legs: pair([8, 0, 0]), head: { pitch: 7 } };
  /** A leap from a to b as a body does it, with `shape` for what it does in the air: a pose at any time. */
  const leap = (a, b, shape) => poses([a - 0.36, {}], [a - 0.1, READY], [a + 0.04, LAUNCH], [a + 0.24, shape], [b - 0.24, shape], [b - 0.03, REACH], [b + 0.1, LANDING], [b + 0.42, {}]);

  /** A damped spring after `dt`, as [place, speed]. `ring` is its damping: 0 never stops, and just under 1 never swings past. */
  function spring(x, v, goal, dt, hz, ring) {
    const w = 2 * Math.PI * hz, d = ring * w, wd = Math.sqrt(w * w - d * d), off = x - goal;
    const e = Math.exp(-d * dt), c = Math.cos(wd * dt), s = Math.sin(wd * dt) / wd;
    return [goal + e * (off * c + (v + d * off) * s), e * (v * c - (d * v + w * w * off) * s)];
  }

  const SINK = 34, GIVE = 40; // How far the legs bend before a leap, and how far they give after it.
  const above = ({ crouch, legs, ...pose }) => pose; // From the hips up: in a flight the legs are where the ground has them.
  /** A flight by how far the mass goes up: the speed it leaves the ground with, how long the push, the air and the landing take, and how long it would all take at its speed in the air. */
  const airs = (rise, block = false) => {
    const speed = Math.sqrt(2 * G * rise), long = (2 * speed) / G, push = block ? 0 : (2 * SINK) / speed, give = block ? 0 : (2 * GIVE) / speed;
    return { speed, long, push, give, whole: push / 2 + long + give / 2 };
  };

  /** A friend in a pose, put where a `part` of it, its mass or a hand, is at [x, height] of the set, or at [x, height, z] for a camera that goes round. */
  const placed = (id, pose, [x, high, z], part = 'mass', own = PF.stance(id, pose)) => ({ x: x - own[part][0], up: high - own.ground + own[part][1], ...(z !== undefined && { z: z - own[part][2] }), pose });
  /** A foot of radii `r`, turned by the frame `m` and then by `toes`, that has been rolled over on the ground: how high its middle is, and how far that has gone, [across, near]. The spot it stands on has not slid. */
  function rolledOver([rx, ry, rz], m, toes) {
    const own = rotation({ pitch: toes }), [ox, oy, oz] = unturn(own, unturn(m, [0, 1, 0])), over = Math.hypot(ox, oz) || 1e-9, a = Math.atan2(over, oy), [ex, ez] = [ox / over, oz / over];
    const high = (a) => Math.hypot(ry * Math.cos(a), rx * ex * Math.sin(a), rz * ez * Math.sin(a)), gone = (a / 6) * (high(0) + 4 * high(a / 2) + high(a)), [dx, , dz] = turn(m, turn(own, [ex, 0, ez])), long = Math.hypot(dx, dz) || 1;
    return [high(a), [(gone * dx) / long, (gone * dz) / long]];
  }
  /** The same with both feet on the ground where they are at `rest` at `x`, their heels up by `tip` degrees, or their toes if it is less than 0. */
  function planted(id, pose, to, { x, z = 0, rest, tip = 0, part }) {
    let legs = null, place = null;
    for (let i = 0; i < 3; i++) { // The feet weigh a little too, so where they go moves the rest by a hair.
      const own = { ...pose, legs: legs || undefined }, stance = PF.stance(id, own), { stage, foot, ankle } = stance;
      place = placed(id, own, to, part, stance);
      const [, uy, uz] = unturn(stage.m, [0, -1, 0]), toes = Math.atan2(-uz, -uy) / RAD - tip, [high, [across, near]] = rolledOver(foot.r, stage.m, toes);
      legs = {};
      for (const [name, side] of [['L', 1], ['R', -1]]) {
        const own = (p) => [p[0] * side, p[1], p[2]], [px, , pz] = rest.stage.at(own(foot.c)), joint = own(ankle);
        const goal = stage.of([x + px + across - place.x, place.up + rest.ground - high, z + pz + near - (place.z ?? z)]), by = add(add(goal, joint, -1), turn(rotation({ pitch: toes }), add(own(foot.c), joint, -1)), -1);
        legs[name] = [by[0] * side, by[1], by[2], toes];
      }
    }
    return placed(id, { ...pose, legs }, to, part);
  }

  /**
   * A leap from one place to another, as a function of time: { x, up, pose }, an actor for a scene. The feet leave the ground
   * `at` a moment, `from` one x, and come down at `to`; `rise` is how far the middle of the mass goes up. Either may be [x, z], for a scene whose camera goes round,
   * and then the actor has a `z` too. The friend faces
   * `yaw` throughout and turns by `spin`, [axis, degrees] as in `turns`, and lands upright. `shape` is its pose in the air, and `act(t)` what
   * it does of its own accord meanwhile, with its face, its head and its arms.
   *
   * Everything that a body cannot do in the air it does on the ground: it sinks, the legs push it off as fast as it is to rise,
   * travel and turn, and at the other end they give until all three are used up. In between, only gravity acts. The feet
   * keep to their place for as long as they are down. `flight.at`, `lands` and `rests` are when it takes off, lands and has stopped, and
   * `flight.mass(t)` is where the middle of its mass is, as [x, height], and z if it has one.
   */
  function flight(id, { at = 0, from = 0, to = from, rise = 120, yaw = 0, spin: [axis, degrees] = [[1, 0, 0], 0], shape = {}, act = () => ({}) } = {}) {
    const block = PF.specOf(id).kind === 'block', stand = block ? {} : { stand: 1 }, facing = quat.from({ yaw }), rest = PF.stance(id, { ...stand, q: facing });
    const free = Array.isArray(from) || Array.isArray(to), [[x0, z0 = 0], [x1, z1 = 0]] = [from, to].map((p) => [].concat(p)), spot = (s) => (s > 0 ? { x: x1, z: z1 } : { x: x0, z: z0 });
    const { speed, long, push, give, whole } = airs(rise, block), short = degrees - 360 * Math.round(degrees / 360); // What a turn that is not a whole one has done before it starts.
    /** What the legs have set going goes on evenly until they stop it: how much of the way and of the turn is done, `s` after take-off. */
    const done = (s) => {
      const p = clamp(s + push, 0, push), f = clamp(s - long, 0, give);
      return ((push ? (p * p) / (2 * push) : 0) + clamp(s, 0, long) + (give ? f - (f * f) / (2 * give) : 0)) / whole;
    };
    /** How high the middle of the mass is, over where it is at rest. */
    const height = (s) => {
      if (s < -push) return -SINK * smooth(-push - 0.32, -push - 0.04, s);
      if (s < 0) return -SINK + (speed * (s + push) ** 2) / (2 * push);
      if (s < long) return speed * s - (G * s * s) / 2;
      if (s < long + give) return -speed * (s - long) + (speed * (s - long) ** 2) / (2 * give);
      return spring(-GIVE, 0, 0, s - long - give, 1.5, 0.55)[0] * (1 - smooth(1, 1.6, s - long - give));
    };
    const turned = (s) => quat.mul(facing, quat.about(axis, degrees * done(s) - short));
    const way = (s) => { const k = done(s), at = [x0 + rest.mass[0] + (x1 - x0) * k, rest.ground - rest.mass[1] + height(s)]; return free ? [...at, z0 + rest.mass[2] + (z1 - z0) * k] : at; }, mass = (t) => way(t - at);

    if (block) return Object.assign((t) => { // It has no legs to speak of, and gives as a whole.
      const s = t - at, air = s > 0 && s < long, low = air ? 0 : s <= 0 ? -height(s) * (1 - smooth(-0.07, 0, s)) : -spring(0, -speed, 0, s - long, 3, 0.35)[0];
      const pose = { ...layer(shape, act(t)), q: turned(s), squash: low / 200 };
      return air ? placed(id, pose, way(s)) : { x: spot(s).x, up: 0, ...(free && { z: spot(s).z }), pose };
    }, { at, lands: at + long, rests: at + long + 1.6, mass });

    const upper = poses([-push - 0.34, {}], [-push - 0.05, above(READY)], [0.04, above(LAUNCH)], [long * 0.3, shape], [long * 0.72, shape], [long - 0.02, above(REACH)], [long + give, above(LANDING)], [long + give + 0.5, {}]);
    const grounded = (s) => planted(id, { ...stand, ...above(layer(upper(s), act(at + s))), q: turned(s) }, way(s), { ...spot(s), rest, tip: s > 0 ? -16 * (1 - smooth(0, give * 0.8, s - long)) : 30 * smooth(-push, 0, s) ** 2 });
    const off = grounded(0).pose.legs, down = grounded(long).pose.legs, { legs: tucked = pair([0, 0, 0, 0]) } = shape;
    return Object.assign((t) => {
      const s = t - at;
      if (s <= 0 || s >= long) return grounded(s);
      const leg = (side) => between(between(off[side], tucked[side], smooth(0.02, long * 0.34, s)), down[side], smooth(long * 0.62, long, s));
      return placed(id, { ...stand, ...layer(upper(s), act(t)), q: turned(s), legs: { L: leg('L'), R: leg('R') } }, way(s));
    }, { at, lands: at + long, rests: at + long + give + 1.6, mass });
  }

  const TIPTOE = 18; // Units that the hand lifts a friend by before its feet leave the ground.
  const HANGS = { tilt: 24, hz: 0.9, ring: 0.05 }; // The lean of whoever hangs by one hand, in degrees, and how it swings about that. Its weight would have it lie on its side.
  const CLEAR = 5; // Units that the feet of whoever has just been lifted keep off the ground.
  const HELD = 0.2; // Seconds in which the pose of whoever has let go becomes that of a fall.
  /**
   * A friend that takes hold of something, is carried off by it and lets go, as a function of time: { x, up, pose, weight }, an actor for a scene.
   * It stands at `x`, and from half a second before `at` a hand, 'L' or 'R', goes up beside its head, as far as the arm goes. What it holds has
   * gone `drift(t)`, [across, up], from where it is taken, and from then on the hand is where that is, `hold.held(t)`, to the last decimal. With a `z` it stands there,
   * for a camera that goes round, and `drift` and `held` may have a third value, towards the reader.
   *
   * The body follows the hand. The feet keep to their place while it goes up on its toes, and `weight` is what share of it they still
   * carry; then it hangs from the hand and swings, from `hold.lifts` on. It lets go at the moment of the swing nearest to
   * `lets` that sets it down upright, `hold.lets`, and falls from there as it was going, with one speed of turning, to land as in a `flight`.
   * With `lets` at Infinity it never does.
   */
  function hold(id, { hand = 'R', at = 0, lets = at + 3, x = 0, z, yaw = 0, drift, squirm = 0.3, shape = REACH, act = () => ({}) }) {
    const part = `hand${hand}`, facing = quat.from({ yaw }), rest = PF.stance(id, { stand: 1, q: facing }), up = PF.ARMS.hold[1], raised = (k) => ({ arms: { [hand]: { to: up, k } } });
    const gripped = PF.stance(id, layer({ stand: 1, q: facing }, act(at), raised(1))), deepens = z !== undefined;
    const from = [x + gripped[part][0], gripped.ground - gripped[part][1], (z ?? 0) + gripped[part][2]], held = (t) => add(from, [...drift(t), 0]).slice(0, deepens ? 3 : 2);
    let lifts = at;
    while (lifts < Math.min(lets, at + 60) && drift(lifts)[1] < TIPTOE) lifts += 1 / 240;
    const tilt = (t) => (t < lifts ? [0, 0] : spring(0, 0, hand === 'R' ? HANGS.tilt : -HANGS.tilt, t - lifts, HANGS.hz, HANGS.ring));
    const posed = (t, k = 1) => layer({ stand: 1, q: quat.mul(facing, quat.about([0, 0, 1], tilt(t)[0])) }, act(t), raised(k));
    const standing = (t) => planted(id, posed(t), held(t), { x, z, rest, part, tip: 34 * smooth(0, TIPTOE, drift(t)[1]) });
    const { legs } = standing(lifts).pose;
    const hanging = (t) => { // The body swings out before it is far up, so the ground still has a say in where the feet are.
      const actor = placed(id, layer(posed(t), blend({ legs }, hang(t - lifts, { rate: tilt(t)[1], squirm, beat: 9 }), smooth(0, 0.35, t - lifts))), held(t), part), clear = CLEAR * smooth(0, 0.08, t - lifts), { stage, soles, ground } = PF.stance(id, actor.pose), free = {};
      for (const [name, side] of [['L', 1], ['R', -1]]) {
        const { frame, c, r } = soles[name], low = actor.up + ground - frame.at(c)[1] - Math.hypot(...r.map((v, i) => v * frame.m[1][i])), [out, down, forth] = unturn(stage.m, [0, Math.min(0, low - clear), 0]), [x, y, z, ...rest] = actor.pose.legs[name];
        free[name] = [x + out * side, y + down, z + forth, ...rest];
      }
      return { ...actor, pose: { ...actor.pose, legs: free } };
    };

    const aloft = (t) => {
      if (t <= at) return { x, up: 0, ...(deepens && { z }), pose: posed(t, smooth(at - 0.5, at - 0.04, t)), weight: 1 };
      return t <= lifts ? { ...standing(t), weight: 1 - smooth(0, TIPTOE, drift(t)[1]) } : { ...hanging(t), weight: 0 };
    };
    if (lets === Infinity) return Object.assign(aloft, { at, lifts, lets, held });

    /** How it would fall if it let go at a time, as a `flight` that has been going since before then. */
    const fallen = (t) => {
      const [[x1, high, z1], [x0, low, z0]] = [t, t - 1 / 240].map((t) => { const { x, up, z = 0, pose } = hanging(t), { mass, ground } = PF.stance(id, pose); return [x + mass[0], up + ground - mass[1], z + mass[2]]; });
      const across = (x1 - x0) * 240, near = (z1 - z0) * 240, v = (high - low) * 240, rise = Math.max(1, high - rest.ground + rest.mass[1] + (v * v) / (2 * G)), { speed, long, push, give, whole } = airs(rise), gone = (speed - v) / G;
      const start = x1 - rest.mass[0] - across * (gone + push / 2), deep = z1 - rest.mass[2] - near * (gone + push / 2), [degrees, rate] = tilt(t), ends = [start + across * whole, deep + near * whole];
      return { at: t - gone, from: deepens ? [start, deep] : start, to: deepens ? ends : ends[0], rise, spin: [[0, 0, 1], rate * whole], over: degrees + rate * (long - gone + give / 2) };
    };
    const over = (t) => fallen(t).over, near = Array.from({ length: 90 }, (_, i) => lets + ((i % 2 ? 1 : -1) * Math.ceil(i / 2)) / 60).filter((t) => t > lifts + 0.3); // The nearest first.
    let early = near.find((t) => over(t) * over(t + 1 / 60) <= 0), late = early + 1 / 60;
    if (early === undefined) throw new Error(`${id} does not swing upright near ${lets} s`);
    for (let i = 0; i < 16; i++) { const middle = (early + late) / 2; if (over(early) * over(middle) <= 0) late = middle; else early = middle; }
    const { over: _, ...falls } = fallen(early), fall = flight(id, { ...falls, yaw, shape, act });
    return Object.assign((t) => {
      if (t <= early) return aloft(t);
      const free = fall(t), k = smooth(early, Math.min(early + HELD, fall.lands), t);
      return { ...(k < 1 ? placed(id, { ...blend(hanging(t).pose, free.pose, k), q: free.pose.q }, fall.mass(t)) : free), weight: 1 }; // The turn is the fall's from the first.
    }, { at, lifts, lets: early, lands: fall.lands, rests: fall.rests, to: falls.to, held });
  }

  // ---- On foot

  const PACE = 46; // The longest step, in units. A leg is 44 long.
  const SWIVEL = 56; // Degrees that a friend turns with a step.
  const GOES = 66; // How far round one is that goes to the side: short of a profile, so that the face stays in view.
  const SWING = 0.8; // Of the time of a step, a foot is in the air. For the rest both are down.
  const FORTH = 20; // Units in front of where it sat that a friend stands.
  const LIFT = [7, 7], HEEL = 26, TOES = 12, LONG = 70; // How high a foot goes, at least and the further it goes; how far the heel comes up behind it, and the toes in front, for one that goes so far.
  /*
   * Getting up and sitting down, by the share of the time that has gone. `pitch` and `nod` are the trunk's and the head's; `stand` and `sinks` how far the
   * legs are out; `weight` is the share of it that the feet carry, the seat having the rest; `press` holds the hands to the floor; and `steps` is when each foot is in the air.
   */
  const RISE = {
    pitch: track([0, 0], [0.38, -19], [0.86, 2.5], [1, 0]), nod: track([0, 0], [0.34, -8], [0.7, 9], [1, 0]), stand: track([0.36, 0], [0.84, 1]), sinks: track([0.4, 0], [0.56, 5], [0.84, -6], [1, 0]),
    weight: track([0.3, 0], [0.6, 1]), press: track([0.36, 1], [0.52, 0]), heels: track([0.6, 0], [0.82, 13], [0.98, 0]), arms: track([0.4, 0], [0.62, 1], [0.95, 0]), steps: [[0.12, 0.27], [0.25, 0.4]],
  };
  const SIT = {
    pitch: track([0, 0], [0.4, -19], [0.66, -9], [0.82, 3.5], [1, 0]), nod: track([0, 0], [0.4, 9], [0.68, -5], [1, 0]), stand: track([0.04, 1], [0.62, 0]), sinks: track([0.55, 0], [0.68, 3], [0.88, 0]),
    weight: track([0.14, 1], [0.6, 0]), press: track([0.55, 0], [0.72, 1]), heels: () => 0, arms: track([0.05, 0], [0.4, 1], [0.7, 0]), steps: [[0.66, 0.8], [0.8, 0.94]],
  };
  const BENDS = { crouch: 30, pitch: -20, nod: 4, out: 15 }; // As far down as anybody goes to pick a thing up: `out` is how far over the toes the weight goes. A head so large leaves little for the back to do.
  const EASY = 1.24; // How long an arm may get, for its length at rest, before the knees bend for it.
  const HOLDS = 86; // The height on the trunk at which a thing is carried.

  /** The way gone by whoever sets off, goes on evenly and stops, as a share of all of it; the first and the last take `r` of the time each. */
  const cruise = (u, r) => { const s = (q) => q ** 3 - q ** 4 / 2, v = clamp(u, 0, 1); return (v < r ? r * s(v / r) : v < 1 - r ? v - r / 2 : 1 - r - r * s((1 - v) / r)) / (1 - r); };
  const spun = (yaw, [x, , z]) => { const c = Math.cos(yaw * RAD), s = Math.sin(yaw * RAD); return [x * c + z * s, z * c - x * s]; }; // From a friend's own space to [across, near] in the set.
  const off = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  /** How high the middle of a foot is on its toes or its heel, `tip` degrees over, and how far it has rolled forwards to get there. */
  const rocked = ([, ry, rz], tip) => { const high = (a) => Math.hypot(ry * Math.cos(a * RAD), rz * Math.sin(a * RAD)), sixth = (tip * RAD) / 6; return [high(tip), sixth * (high(0) + 4 * high(tip / 2) + high(tip))]; };

  /**
   * A friend about the house, as a function of time: { x, up, pose }, an actor for a scene. It is where the keys, [time, { x, yaw, sits }], say, and between
   * two of them it does what takes it from one to the next: it gets up, walks, turns or sits down. What a key leaves out stays as it was, and whoever gets up stands a little in front of its seat.
   * Keys may have a `z` as well, for a scene whose camera goes round: then it walks any way over the floor, facing where it goes, and is { x, z, up, pose }.
   *
   * It goes by its feet. Each step is given a place on the floor, and the foot that has come down there keeps to it, rolling from the heel to the toes, until it is lifted for the next; only then
   * is the body put over the two. The middle of its mass goes where the keys say, so whoever leans one way goes the other with the hips, and whoever sits has to
   * lean until its weight is over the feet before they can push. `walk.steps` are the steps, as { side, lifts, lands, at, yaw }.
   *
   * With `takes`, { at, up, wide }, it takes a thing in both hands at a moment, one so wide with its middle so high up in front of where it stands then, and carries it from there on. It bends as far as its arms need.
   * `walk.thing(t)` is where the middle of the thing is, { x, up, z }, for an actor `on` the friend, with the `yaw` of whoever has it or is about to. `act(t)` is a pose of the friend's own over all that.
   */
  function walk(id, keys, { act = () => ({}), takes = null } = {}) {
    const [sat, stood] = [{}, { stand: 1 }].map((pose) => PF.stance(id, pose)), { shoulder, hand } = stood.arm;
    const free = keys.some(([, { z }]) => z !== undefined), home = ({ at, yaw, sits }, side) => { const [x, , z] = (sits ? sat : stood).foot.c; return off(at, spun(yaw, [x * side, 0, z])); };
    const steps = [], parts = [];

    let here = { at: [0, 0], yaw: 0, sits: false };
    const nearest = (yaw, to) => (free ? yaw + 360 * Math.round((to - yaw) / 360) : yaw); // The same way to face, by the shorter turn.
    keys.forEach(([t1, { x, z, yaw = here.yaw, sits = here.sits }], i) => {
      yaw = nearest(yaw, here.yaw);
      const from = here, gets = from.sits - sits, [dx, dz] = spun(yaw, [0, 0, FORTH * gets]), t0 = i ? keys[i - 1][0] : t1, long = t1 - t0;
      const to = here = { at: [x ?? from.at[0] + dx, z ?? from.at[1] + dz], yaw, sits }, path = off(to.at, from.at, -1), far = Math.hypot(...path);
      const part = { t0, t1, from, to, place: () => to };
      parts.push(part);
      const step = (side, lifts, lands, { at, yaw }) => steps.push({ side, lifts, lands, at, yaw, sits });
      if (!i) for (const side of [1, -1]) step(side, -1e9, -1e9, { at: home(to, side), yaw });
      else if (gets) {
        part.moves = gets > 0 ? RISE : SIT;
        part.moves.steps.forEach(([a, b], n) => { const side = n ? 1 : -1; step(side, t0 + a * long, t0 + b * long, { at: home(to, side), yaw }); });
      } else if (far || yaw !== from.yaw) {
        const goes = nearest(far <= PACE / 2 ? yaw : free ? Math.atan2(...path) / RAD : GOES * Math.sign(path[0]), from.yaw);
        yaw = to.yaw = nearest(yaw, goes);
        const [first, then] = [goes - from.yaw, yaw - goes], [a, b] = [first, then].map((v) => Math.abs(v) / SWIVEL);
        const n = Math.max(2, Math.ceil(far / PACE + (a + b) / 2 + 0.5)), beat = long / (n + 0.4), begins = t0 + (a / 2) * beat, ends = t1 - (b / 2) * beat; // It is half round before it sets off, and turns again as it stops.
        part.place = (t) => ({ at: off(from.at, path, cruise((t - begins) / (ends - begins), Math.min(0.5, (2.4 * beat) / (ends - begins)))), yaw: from.yaw + first * smooth(t0, t0 + (a + 0.6) * beat, t) + then * smooth(t1 - (b + 0.6) * beat, t1, t), sits });
        const side = (first || then) / 60 + spun(-from.yaw, [path[0], 0, path[1]])[0] / 100 >= 0 ? 1 : -1, lifts = (k) => t0 + (0.3 + k) * beat;
        for (let k = 0; k < n; k++) { // A foot comes down half way between where the friend is then and where it is when that foot goes up again, so that neither leg has to reach further than the other.
          const lands = lifts(k) + SWING * beat, over = k < n - 2 ? blend(part.place(lands), part.place(lifts(k + 2)), 0.5) : to, s = k % 2 ? -side : side;
          step(s, lifts(k), lands, { at: home(over, s), yaw: over.yaw });
        }
      }
    });
    const falls = { L: steps.filter(({ side }) => side > 0), R: steps.filter(({ side }) => side < 0) };
    const partAt = (t) => parts.find(({ t1 }) => t < t1) || parts[parts.length - 1];

    /** Where a foot is: over which place, which way it points, how far it is tipped on to its toes and how high it is. */
    function footAt(list, t) {
      const i = list.findLastIndex(({ lifts }) => t >= lifts), now = list[i], was = list[i - 1], next = list[i + 1];
      const far = (a, b) => Math.min(1, Math.hypot(...off(a.at, b.at, -1)) / LONG), heel = (a, b, lasts) => HEEL * far(a, b) * clamp(1 - (b.lifts - t) / (0.6 * lasts), 0, 1) ** 2;
      if (was && t < now.lands) {
        const s = (t - now.lifts) / (now.lands - now.lifts), k = EASE.soft(s), size = far(was, now);
        return { at: off(was.at, off(now.at, was.at, -1), k), yaw: mix(was.yaw, now.yaw, k), tip: size * mix(HEEL, -TOES, smooth(0.05, 0.9, s)), lift: (LIFT[0] + LIFT[1] * size) * Math.sin(s * Math.PI), flat: mix(+!was.sits, +!now.sits, k) };
      }
      const strike = was ? TOES * far(was, now) * (1 - smooth(now.lands, now.lands + 0.4 * (now.lands - now.lifts), t)) : 0;
      return { at: now.at, yaw: now.yaw, tip: (next ? heel(now, next, next.lands - next.lifts) : 0) - strike, lift: 0, flat: +!now.sits };
    }

    // What it takes, and how: where that is before, how far the back bends for it, and how far in front of the chest there is room for it.
    let grip = null;
    if (takes) {
      const { at, yaw } = partAt(takes.at).place(takes.at), room = [{}, { stand: 1 }].map((pose) => { // Clear of all that is on the trunk, a ruff or a scarf as well.
        const trunk = PF.figure(id, pose).layers.filter(({ body, depth }) => body === 'trunk' && depth);
        return Math.max(...trunk.flatMap(({ depth }) => [-8, 0, 8].flatMap((x) => [70, 78, 86, 94, 102].map((y) => depth(x, y))))) + takes.wide / 2 + 1;
      });
      const [x, z] = off(at, spun(yaw, [0, 0, room[1] + 4]));
      grip = { ...takes, x, z, yaw, room, wide: takes.wide / 2 + stood.arm.paw[0] - 1, bend: 0 };
      let least = 0;
      for (let by = 0.5; by > 0.001; by /= 2) { // As little as leaves the arms easy.
        grip.bend = least + by;
        const { L, R } = solve(takes.at).pose.arms;
        if (Math.max(...[L, R].map(({ to }) => Math.hypot(...add(to, shoulder, -1)))) > EASY * stood.arm.long) least = grip.bend;
      }
    }

    /** The friend at a time, and what it carries. */
    function solve(t) {
      const part = partAt(t), { from, to, t0, t1, moves } = part, u = moves ? clamp((t - t0) / (t1 - t0), 0, 1) : 0, up = moves ? (moves === RISE ? to : from) : to, seat = moves ? (moves === RISE ? from : to) : to;
      const { at: place, yaw } = moves ? { at: up.at, yaw: mix(from.yaw, to.yaw, EASE.soft(u)) } : part.place(t), feet = { L: footAt(falls.L, t), R: footAt(falls.R, t) };
      const stand = moves ? moves.stand(u) : to.sits ? 0 : 1, weight = moves ? moves.weight(u) : stand, pose = { stand, yaw };

      // Over its steps the trunk sinks as the legs part, goes over to the foot that is down, and leans into its speeding up and slowing down; each arm goes against its own leg.
      const [ahead, aside] = [spun(yaw, [0, 0, 1]), spun(yaw, [1, 0, 0])], along = ([x, z]) => x * ahead[0] + z * ahead[1];
      let sway = 0;
      for (const { side, lifts, lands } of steps) { const k = (t - (lifts + lands) / 2) / (1.25 * (lands - lifts)); if (Math.abs(k) < 1) sway -= side * Math.cos((k * Math.PI) / 2) ** 2 * weight; }
      let own = { crouch: 0, lean: { roll: 1.6 * sway } };
      if (moves) {
        own = { crouch: moves.sinks(u), lean: { pitch: moves.pitch(u), roll: 1.6 * sway }, head: { pitch: moves.nod(u) }, arms: pair({ to: [50, 88, 40], k: moves.arms(u) }) };
        for (const side of ['L', 'R']) feet[side].tip += moves.heels(u);
      } else if (!to.sits) {
        const [l, r] = ['L', 'R'].map((s) => along(off(feet[s].at, home({ at: place, yaw, sits: false }, s === 'L' ? 1 : -1), -1))), H = 1 / 60, [a, b, c] = [-H, 0, H].map((by) => part.place(clamp(t + by, t0, t1)).at);
        const pitch = -0.5 * Math.atan(along([0, 1].map((i) => a[i] + c[i] - 2 * b[i])) / H / H / G) / RAD - 0.016 * Math.abs(along(off(c, a, -1)) / 2 / H);
        const swung = (by) => add(shoulder, turn(rotation({ pitch: by }), add(hand, shoulder, -1)));
        own = { crouch: Math.min(12, (4 * (l * l + r * r)) / PACE / PACE * 3), lean: { pitch, yaw: 0.1 * (l - r), roll: 1.6 * sway }, head: { yaw: -0.1 * (l - r), pitch: -0.5 * pitch }, arms: { L: { to: swung(-l) }, R: { to: swung(-r) } } };
      }
      let held = null, bent = 0;
      if (grip) {
        const { at } = grip, s = t - at, bend = grip.bend * smooth(-0.62, -0.08, s) * (1 - smooth(0.12, 0.72, s));
        held = { reach: smooth(-0.62, -0.2, s), open: 13 * (1 - smooth(-0.22, -0.02, s)), rise: smooth(0.06, 0.5, s), near: smooth(0.2, 0.72, s) };
        bent = bend; own = layer(own, { crouch: BENDS.crouch * bend + (s > 0.1 ? spring(0, 90, 0, s - 0.1, 1.7, 0.4)[0] : 0), lean: { pitch: BENDS.pitch * bend + 3 * held.near * stand }, head: { pitch: BENDS.nod * bend } }); // It takes the weight with its knees.
      }
      const wanted = layer(pose, own, act(t)), middle = off(off(off(place, spun(yaw, stood.mass)), aside, 5 * sway), ahead, BENDS.out * bent);

      let done = wanted, x, deep, thing = null;
      for (let i = 0; i < 3; i++) { // The limbs weigh a little too, so where they go moves the rest by a hair.
        const { mass, ground, stage, root, foot, ankle } = PF.stance(id, done);
        [x, deep] = [0, 1].map((k) => mix(seat.at[k], middle[k] - mass[2 * k], weight));
        const legs = {}, arms = { ...wanted.arms };
        for (const [name, side] of [['L', 1], ['R', -1]]) {
          const mine = (p) => [p[0] * side, p[1], p[2]], { at, yaw: toes, tip, lift, flat } = feet[name], [high, rolled] = rocked(foot.r, tip), [fx, fz] = off(at, spun(toes, [0, 0, 1]), rolled), joint = mine(ankle), out = toes - yaw;
          const goal = stage.of([fx - x, foot.c[1] + foot.r[1] - high - lift, fz - deep]), by = add(add(goal, joint, -1), turn(rotation({ yaw: out }), turn(rotation({ pitch: -tip }), add(mine(foot.c), joint, -1))), -1);
          legs[name] = [by[0] * side, by[1], by[2], -tip, out * side, flat];
          const press = moves && moves.press(u);
          if (press) { // A hand on the floor stays there, while the trunk leans over it.
            const [px, py, pz] = sat.arm.hand, [hx, hz] = off(seat.at, spun(yaw, [px * side, 0, pz]));
            arms[name] = { to: mine(root.of([hx - x, ground - sat.ground + py, hz - deep])), k: press };
          }
        }
        if (held) {
          const spot = [grip.x - x, ground - grip.up, grip.z - deep], chest = root.at([0, HOLDS, mix(...grip.room, stand)]), at = [mix(spot[0], chest[0], held.near), mix(spot[1], chest[1], held.rise), mix(spot[2], chest[2], held.near)];
          for (const [name, side] of held.reach ? [['L', 1], ['R', -1]] : []) { const [px, py, pz] = root.of(add(at, [aside[0], 0, aside[1]], side * (grip.wide + held.open))); arms[name] = { to: [px * side, py, pz], k: held.reach }; }
          thing = { x: x + at[0], up: ground - at[1], z: at[2] + (free ? deep : 0), yaw: t < grip.at ? grip.yaw : yaw };
        }
        done = { ...wanted, legs, arms };
      }
      return { x, deep, pose: done, thing };
    }
    let kept = {};
    const at = (t) => (kept.t === t ? kept : (kept = { t, ...solve(t) }));
    return Object.assign((t) => { const { x, deep, pose } = at(t); return { x, up: 0, pose, ...(free && { z: deep }) }; }, { steps: steps.filter(({ lifts }) => lifts > -1e9), thing: (t) => at(t).thing, deep: (t) => at(t).deep });
  }

  /**
   * One movement after another, from [time, actor] keys in which each actor is a `walk`, a `flight` or a `hold`: a friend in the hands of the last whose time has come.
   * Each is to begin where the one before it ends, on both feet and facing the same way, and takes over within `fade` seconds. As the feet of both are in one place, they stay there.
   */
  const relay = (...keys) => Object.assign((t) => {
    const i = Math.max(0, keys.findLastIndex(([at]) => t >= at)), [at, actor, fade = 0.24] = keys[i], now = actor(t), k = i ? smooth(at, at + fade, t) : 1;
    if (k === 1) return now;
    const was = keys[i - 1][1](t), out = { ...now, pose: blend(was.pose, now.pose, k) };
    for (const key of ['x', 'up', 'z']) if (key in now || key in was) out[key] = mix(was[key] ?? 0, now[key] ?? 0, k);
    return out;
  }, { keys });

  /** Poses laid over one another: numbers add up, and of anything else (an arm, a leg, a feeling) the last one given holds. */
  const layer = (...poses) => poses.reduce((a, b) => {
    const out = { ...a };
    for (const [key, v] of Object.entries(b)) out[key] = key === 'arms' ? { L: v?.L ?? a.arms?.L, R: v?.R ?? a.arms?.R } : typeof v === 'number' ? (a[key] || 0) + v : plain(v) && plain(a[key]) ? layer(a[key], v) : v ?? a[key];
    return out;
  }, {});

  /**
   * Walking, skipping and running, by the distance gone and not by the clock, so that a foot on the ground
   * stays where it was put. `stride` is the ground covered by a left and a right step; each foot is down
   * for `down` of that (more than half walks, less leaves the ground), and `share` fades it in and out.
   */
  function gait(gone, { stride = 110, down = 0.55, lift = 15, bounce = 16, arms = 1, share = 1 } = {}) {
    const step = (phase) => {
      const p = phase - Math.floor(phase), reach = (stride * down) / 2;
      if (p < down) return [0, 0, reach * (1 - (2 * p) / down), mix(14, 0, clamp(p / (down * 0.25), 0, 1)) - 26 * smooth(0.72 * down, down, p)];
      const s = (p - down) / (1 - down);
      return [0, -lift * Math.sin(s * Math.PI), -reach * Math.cos(s * Math.PI), mix(-26, 14, smooth(0.1, 0.9, s))];
    };
    const phase = gone / stride, half = (2 * phase) % 1, air = Math.max(0, 1 - 2 * down);
    const aloft = air ? clamp((half - 2 * down) / air, 0, 1) : 0, landed = air ? clamp(half / (2 * down), 0, 1) : half;
    const hand = (p) => { const a = 46 * Math.cos(2 * Math.PI * p) * arms * RAD; return [45 - 5 * Math.abs(Math.sin(a)), 66 + 41 * Math.cos(a), 6 - 46 * Math.sin(a)]; };
    const scale = (v) => v.map((x) => x * share), sway = Math.sin(2 * Math.PI * (phase - 0.05));
    return {
      legs: { L: scale(step(phase)), R: scale(step(phase + 0.5)) },
      arms: { L: { to: hand(phase), k: share }, R: { to: hand(phase + 0.5), k: share } }, // Each arm with the other side's leg.
      up: share * (air ? bounce * 4 * aloft * (1 - aloft) : 0),
      crouch: share * (air ? 8 * Math.sin(landed * Math.PI) : 5 * Math.cos(landed * 2 * Math.PI) - 2),
      lean: { yaw: 7 * sway * share, roll: 2.5 * sway * share },
    };
  }

  /**
   * What hangs loose is held back by the air: the pose of the ears and the tail of a friend that moves at
   * `speed` and turns at `spin` (units and radians a second, along and about its own axes). `give` is how loose.
   */
  function trail(speed, spin, { give = 1, reach = 34 } = {}) {
    const at = (point) => add(speed, cross(spin, point)), soft = (v) => reach * Math.tanh((v * give * 0.055) / reach);
    const [ex, ey, ez] = at([0, -150, -10]), [tx, ty, tz] = at([60, 90, -60]);
    return {
      ears: { L: [soft(-ey - ex), soft(ez)], R: [soft(-ey + ex), soft(ez)] },
      tail: { yaw: soft(tz * 0.8 + tx * 0.5), pitch: soft(ty * 0.4), roll: soft(-ty * 0.9) },
    };
  }

  /** The turn of the head, for a friend at `from` whose body faces `yaw`, that looks at `to`; both { x, up, z }. */
  function gaze(from, to, yaw = 0, { most = 58, open = 170 } = {}) {
    const dx = to.x - from.x, dz = (to.z || 0) - (from.z || 0) + open; // `open` keeps the face towards the reader.
    const far = Math.hypot(dx, dz), heed = smooth(0, 120, far); // Somebody straight behind, or in the same place, is nowhere to look.
    let turn = Math.atan2(dx, dz) / RAD - yaw;
    turn -= 360 * Math.round(turn / 360);
    turn = clamp(turn, -most, most) * (1 - smooth(110, 175, Math.abs(turn))) * heed;
    const rise = (Math.atan2((to.up || 0) - (from.up || 0), far) / RAD) * heed;
    return { yaw: turn, pitch: clamp(rise, -20, 28) };
  }

  /** A pendulum let go: degrees at t, dying away. */
  const swing = (t, { by = 14, every = 1.5, fades = 2.4 } = {}) => (t < 0 ? 0 : by * Math.exp(-t / fades) * Math.sin((t / every) * 2 * Math.PI));

  /** The tail of a friend that has just landed, stopped or been let go of: a wave runs out along it, `every` so many seconds, and dies away. */
  const whip = (t, { by = 18, every = 0.55, fades = 0.45 } = {}) => (t < 0 ? {} : { wave: by * smooth(0, 0.08, t) * Math.exp(-t / fades), phase: t / every });

  /** Limp in the air: the legs hang together and trail a swing of `rate` degrees a second; `squirm` paddles them, `beat` radians a second. */
  function hang(t, { rate = 0, squirm = 0, beat = 19 } = {}) {
    const trail = clamp(rate * 0.16, -16, 16), kick = (p) => Math.sin(t * beat + p) * squirm;
    const leg = (side, p) => [-3 - trail * side, 7 - 9 * Math.max(0, kick(p)), -4 + 20 * kick(p), -24 + 20 * kick(p)];
    return { legs: { L: leg(1, 0), R: leg(-1, Math.PI) }, crouch: -5, tail: { pitch: -8, roll: 22 - trail } };
  }

  PF.motion = { EASE, track, steady, turns, poses, during, moods, blinks, arc, leap, flight, hold, walk, relay, spring, blend, layer, gait, trail, gaze, swing, whip, hang, G };
})(globalThis.PhyFriends);
