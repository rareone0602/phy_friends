/*
 * The figure: a spec and a pose in, a list of flat shapes out, back to front.
 *
 *   PhyFriends.figure('terry', { yaw: 45, stand: 1, feel: 'happy' }).items
 *     -> [{ fill, d } or { line, width, d }, ...]
 *   PhyFriends.figure('terry').parts   the solids they were drawn from, by name (workings.js)
 *
 * With them come its `ground`, where its parts are (`at`), the `frame` of its trunk, the `box` round all of it, and its
 * `solids`: circles [x, y, r] whose hull is the friend without its locks of fur, which is what it rests and rolls on.
 * `PhyFriends.stance('terry', pose)` says only where its weight and its feet are, and draws nothing.
 *
 * It holds the house body plan (one skeleton that sits and stands), the order in which parts cover one
 * another, and the rules for the one shade: bodies wear it, ears of the head's own color wear it, and
 * wherever a part lies over another of its own color a narrow edge of it is left on the one beneath.
 * It touches no document, so it runs in Node as it does on a page.
 */
(function (PF) {
  'use strict';
  const { RAD, mix, mix3, clamp, smooth, add, dot, unit, Frame, rotation, turn, unturn, times } = PF.space;
  const { boxOf, closedPath, openPath } = PF.contour;
  const { Ball, Tube, Ear, plate, face, fur, order, tube: { solid } } = PF;

  // One skeleton, seated and standing. Joints are those of the friend's left side; x changes sign on the right.
  const SIT = {
    ground: 133, body: { c: [0, 82, -4], r: [69, 51, 44], taper: 0.65, flat: 0.8 }, // A rice ball.
    shoulder: [30, 67, 12], elbow: [35, 90, 26], hand: [18, 110, 42],
    hip: [24, 110, 2], knee: [37, 111, 26], ankle: [36, 117, 42], foot: { c: [36, 117, 48], r: [17, 16, 14] },
    tail: [0, 112, -34],
  };
  const STAND = {
    ground: 186, body: { c: [0, 92, -2], r: [48, 50, 37], taper: 0.4, flat: 0.8 },
    shoulder: [29, 66, 4], elbow: [43, 87, 8], hand: [46, 108, 14],
    hip: [18, 124, 0], knee: [20, 146, 3], ankle: [21, 168, 2], foot: { c: [22, 175, 9], r: [17, 11, 21] },
    tail: [0, 116, -28],
  };
  /*
   * And on all fours. The trunk leans forward from the rump by `lean` and gives way at the chest by `bend`, so that the neck, with what is round it,
   * still looks ahead; `down` and `back` are how far the rump has gone, and `neck` how far the head is moved on the trunk. The paws and the feet are given
   * where they stand on the ground. The tail goes `tail` degrees round behind, from a root moved by `tuck`, and `thigh` is how thick a hind leg is at the hip.
   */
  const FOURS = {
    ground: 133, body: { c: [0, 90, -2], r: [45, 64, 40], taper: 0.16, flat: 0.2 }, lean: -74, bend: 52, down: -39, back: -52, neck: [0, 10, 20], tail: 70, tuck: [-26, 12],
    shoulder: [29, 72, 12], hand: [24, 0, 50], hip: [25, 112, 4], ankle: [29, 116, -66], foot: { c: [29, 122, -60], r: [18, 11, 19.5] }, thigh: 25,
  };
  const CHEST = [0, 84, -4]; // Where the trunk gives way.
  const FORELEG = [32, 30], HINDLEG = [26, 28]; // How long their bones are.
  const HEAD = { c: [0, -10, 0], r: [84, 71, 74], cheeks: 0.05, muzzle: 0.07 };

  /*
   * A friend with fur, which is every one but a plush toy (`fur: false`), has the house's own head and coat: a wide,
   * plump head of two parts, a round cranium and, from the height of the nose down, the cheeks and a soft muzzle, so
   * that the outline bends in between them side on; forelegs that stand straight between the hind feet, big ears
   * with straight sides, a plume of a tail well out to the side, and locks (fur.js) wherever its outline is fur: on the
   * head a few broad ones, from the lower cheek round to the nape. The rice ball of a body is everyone's. A spec may
   * give any of them a shape of its own (ARCHITECTURE.md, "Sculpting"): these are where it starts from.
   */
  const FURRY = {
    head: { c: [0, -16, 0], r: [87, 67, 71], cheeks: 0.04, flat: 0, muzzle: 0, lower: { out: 1.1, w: 0.9, h: 0.36, y: 0.56, k: 0.12, tuck: 0.1, chin: 2 } },
    limbs: { hand: [16, 117, 42], knee: [42, 112, 20], ankle: [46, 117, 32], foot: { c: [47, 118, 38], r: [18, 14, 15] } }, // Seated.
  };
  const COAT = {
    head: [{ y: 4, n: 3, len: 20, r: 17, from: 98, down: 0.45 }, { y: 26, n: 3, len: 20, r: 17, from: 88, down: 0.7 }], // Behind the face: the crown and the temples are smooth.
    hair: [{ y: -44, n: 4, len: 13, r: 12, from: 82 }, { y: -20, n: 4, len: 15, r: 12, from: 82 }],
    body: [{ y: 74, n: 3, len: 18, r: 10, from: 82, down: 0.9 }, { y: 97, n: 3, len: 18, r: 10, from: 80, down: 0.8 }],
  };
  const NECK = { c: [0, 58, 2], r: [40, 20, 34] };
  const PIVOT = [0, 48, -4]; // The head turns on the neck,
  const MIDDLE = [0, 6, 0]; // the whole friend about the middle of its mass, which is mostly head (within 12 units for all of the cast, standing),
  const WAIST = [0, 118, -4]; // and the trunk leans from the hips.
  const LAG = 18; // Degrees the head stays behind the body in profile, so that a flat face side on keeps its eye in view.
  const RIPPLE = 0.8; // Waves that run along a tail at a time.

  const REACH = 1.42, LONGEST = 1.5; // How far a hand goes from its shoulder, and how long the arm is on its way there, as shares of the arm at rest.
  const SHRUG = 18; // Units that the shoulder gives towards what the hand reaches for.
  const CLEAR = 0.8; // Of the radius of a paw is kept out of the head.

  // Where a feeling or a pose puts the hands, as [elbow, hand] on the left. The one that holds is beside the head, with a string or a branch in it.
  const ARMS = {
    hold: [[80, 36, 14], [104, -6, 26]],
    up: [[56, 70, 14], [88, 44, 16]],
    half: [[46, 78, 20], [55, 62, 34]],
    cheeks: [[50, 78, 38], [52, 50, 60]],
    chest: [[38, 86, 34], [12, 82, 52]],
  };

  // Tails by habit, as offsets from the hip, with a radius along each.
  const TAILS = {
    bushy: { path: [[0, 0, 0], [34, 4, -14], [68, -12, -24], [92, -44, -24], [100, -100, -18]], r: [8, 20, 29, 25, 3] },
    slim: { path: [[0, 0, 0], [28, 10, -20], [58, 6, -28], [76, -22, -26], [72, -52, -20]], r: [8, 8, 7.5, 6.5, 5] },
    curl: { path: [[0, 0, 0], [36, 4, -16], [70, -10, -20], [76, -46, -16], [50, -54, -12], [46, -32, -10]], r: [9, 15, 17, 15, 11, 5] },
    dragon: { path: [[0, 0, 0], [26, 12, -20], [58, 14, -30], [84, -6, -28], [94, -38, -22]], r: [17, 15, 11, 7, 2.5] },
    puff: { path: [[0, 0, 0], [22, -8, -14], [36, -22, -16]], r: [8, 15, 9] },
  };

  const specs = {}, TINTS = new WeakMap(), KEPT = new WeakMap(); // What does not change from one figure of a friend to the next.

  /** Registers a friend. The cast says who it belongs to; the spec says only how it is drawn. */
  function define(id, spec) { specs[id] = { id, ...spec }; }
  const specOf = (x) => { const s = typeof x === 'string' ? specs[x] : x; if (!s) throw new Error(`no friend named "${x}"`); return s; };

  const WOUND = 'wound'; // A solid that is wound as a tube is, so that two in one path fill as one.
  const EDGE = 2.6; // Units of shade left round a part that lies on its own color.
  const PILE = 7; // Units that the coat of a head stands off it with a weight on it.
  const last = (list) => list[list.length - 1];
  const keep = (map, name, make) => map.get(name) ?? map.set(name, make()).get(name);
  const sides = (make) => [make(false), make(true)]; // Something as it is given, and its mirror image.

  const NOWHERE = [1e9, 1e9, -1e9, -1e9], holding = (boxes) => boxes.reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]); // The box round boxes.
  const meets = (a, b) => a[0] - EDGE < b[2] && b[0] < a[2] + EDGE && a[1] - EDGE < b[3] && b[1] < a[3] + EDGE;

  const lerpBall = (a, b, t) => ({ c: mix3(a.c, b.c, t), r: mix3(a.r, b.r, t) });
  /**
   * The middle joint of a limb of two bones from `a` to `c`, bent towards `pole`. A limb asked to reach
   * further than it is long stretches, as a plush one does.
   */
  function bend(a, c, [l1, l2], pole) {
    const reach = add(c, a, -1), d = Math.hypot(...reach), dir = unit(reach);
    if (d >= l1 + l2) return add(a, reach, l1 / (l1 + l2));
    const x = clamp((d * d + l1 * l1 - l2 * l2) / (2 * d || 1), -l1, l1);
    return add(add(a, dir, x), unit(add(pole, dir, -dot(pole, dir))), Math.sqrt(Math.max(0, l1 * l1 - x * x)));
  }
  /** Joints [root, middle, end] with the end moved to `to`: the middle moves as much as a bent limb's would. */
  function reached([root, middle, end], to, pole, from = root) {
    const bones = [Math.hypot(...add(middle, root, -1)), Math.hypot(...add(end, middle, -1))];
    return [from, add(add(middle, bend(from, to, bones, pole)), bend(root, end, bones, pole), -1), to];
  }

  const lengthOf = (a, b, c) => Math.hypot(...add(b, a, -1)) + Math.hypot(...add(c, b, -1)); // The length of a limb.
  const pairOf = (part) => ({ L: part && { ...part, ...part.L }, R: part && { ...part, ...part.R } });

  class Builder {
    constructor(spec, pose, view) {
      this.spec = spec;
      this.ink = PF.inks(spec.palette);
      this.layers = []; // What is painted, each a stretch of one part: { part, key, body, box, items, depth } (order.js).
      this.solids = [];
      this.box = NOWHERE;
      this.feeling = face.feelings(pose);
      this.pose = pose;
      // Three frames: the friend on its feet, the trunk that leans and sinks over them, and the head on the trunk.
      this.stage = new Frame(view).child(pose.q || pose, MIDDLE);
      const fours = this.fours = pose.fours || 0, lean = pose.lean || {};
      this.root = this.stage.child(fours ? { ...lean, pitch: (lean.pitch || 0) + FOURS.lean * fours } : lean, WAIST, [0, (pose.crouch || 0) + FOURS.down * fours, FOURS.back * fours]);
      this.leaning = ((pose.lean?.pitch || 0) + FOURS.lean) * fours;
      const t = pose.stand || 0, breath = pose.breath || 0, build = spec.body?.build || [1, 1, 1];
      this.furry = spec.fur !== false && spec.body !== null; // A prop has no body, and grows no fur.
      const sit = { ...SIT, ...(this.furry && FURRY.limbs), ...spec.sit }, stand = { ...STAND, ...spec.standing }; // A friend built another way moves a joint or two.
      this.builds = [sit, stand];
      this.joint = (name) => mix3(sit[name], stand[name], t);
      this.foot = lerpBall(lerpBall(sit.foot, stand.foot, t), FOURS.foot, fours);
      this.standing = t;
      const seat = SIT.body, tall = STAND.body, { taper, flat } = spec.body || {};
      this.bodyBall = { ...lerpBall(seat, tall, t), taper: taper ?? mix(seat.taper, tall.taper, t), flat: flat ?? mix(seat.flat, tall.flat, t), cheeks: spec.body?.belly || 0 };
      if (fours) Object.assign(this.bodyBall, lerpBall(this.bodyBall, FOURS.body, fours), { taper: mix(this.bodyBall.taper, FOURS.body.taper, fours), flat: mix(this.bodyBall.flat, FOURS.body.flat, fours) });
      this.bodyBall.r = this.bodyBall.r.map((r, i) => r * build[i] * (i === 1 ? 1 + breath * 0.012 : 1));
      this.bodyRef = { c: seat.c, r: seat.r.map((r, i) => r * build[i]) };
      this.coat = Object.fromEntries(Object.entries(COAT).map(([part, rows]) => [part, this.furry ? fur.tuned(rows, spec.fur?.[part]) : []]));
      this.headShape = { ...HEAD, ...(this.furry && FURRY.head), ...(spec.head?.muzzle && { lower: null }), ...spec.head }; // A snout of its own takes the place of the house's lower part.
      const { head } = this.feeling, own = pose.head || {}, side = -this.root.view[0];
      const angle = (k) => (head[k] || 0) + (own[k] || 0);
      this.headFrame = this.spine(PIVOT[1]).child({ yaw: angle('yaw') - LAG * side * Math.abs(side), pitch: angle('pitch') - (FOURS.lean + FOURS.bend) * fours, roll: angle('roll') }, PIVOT, [0, -1.4 * breath, 0].map((v, i) => v + FOURS.neck[i] * fours));
      if (spec.body !== null) this.bones = { L: this.limb('L', 1), R: this.limb('R', -1) };
      this.marks = {};
      for (const mark of [].concat(spec.marks || [])) for (const on of [].concat(mark.on || 'head')) (this.marks[on] ||= []).push(mark);
    }

    get ground() { return this.spec.ground ?? mix(mix(SIT.ground, STAND.ground, this.standing), FOURS.ground, this.fours); }

    /** The frame of the trunk at a height on it: on all fours it is bent, the more the nearer the neck. */
    spine(y) { const k = this.fours * clamp((CHEST[1] + 30 - y) / 18, 0, 1); return k ? this.root.child({ pitch: (FOURS.bend + (this.pose.arch || 0)) * k }, CHEST) : this.root; }

    /** A point of the trunk, or on all fours the nearest over it at which something `r` thick is clear of the ground. */
    above(frame, p, r) { const low = this.fours && this.stage.of(frame.at(p))[1] + r - this.ground; return low > 0 ? add(p, unturn(frame.m, turn(this.stage.m, [0, -low, 0]))) : p; }

    /** Where the limbs of one side are: the joints of the arm and of the leg, on the trunk; the paw's radii; and the middle `c` of the foot, in its own frame, `heel`. */
    limb(name, side) {
      const { spec, root, stage, feeling, pose, foot } = this, at = (p) => [p[0] * side, p[1], p[2]], own = pose.arms && pose.arms[name], part = { ...spec.arms, ...spec.arms?.[name] };
      // The feeling places the arm, and then the pose: at a named place or a point, all of the way or part of it.
      const [sat, stood] = this.builds.map((build) => ['shoulder', 'elbow', 'hand'].map((j) => at(build[j]))), tuck = part.tuck ?? (this.furry && Math.abs(sat[2][0]) < 30 ? 0.8 : 0);
      let arm = sat.map((p, i) => mix3(mix3(p, [sat[2][0] + (2 - i) * 2 * side, p[1], p[2] + (i ? 0 : 8)], tuck), stood[i], this.standing)); // Seated, a foreleg in front stands straight under the chest.
      const paw = part.paw || (this.furry ? [12.8, mix(10.8, 12.4, this.standing), 13.2] : [13.2, 12.6, 13.2]);
      const { fours } = this, into = (v) => unturn(root.m, turn(stage.m, v)); // A direction of the stage, on the trunk.
      const [px = 0, py = 0, pz = 0, lifted = 0] = pose.paws?.[name] || [], natural = mix(lengthOf(...arm), FORELEG[0] + FORELEG[1], fours);
      if (fours) {
        const from = root.of(this.spine(FOURS.shoulder[1]).at(at(FOURS.shoulder))), to = root.of(stage.at(add(at([FOURS.hand[0], FOURS.ground - paw[1], FOURS.hand[2]]), [px * side, py, pz])));
        arm = arm.map((p, i) => mix3(p, [from, bend(from, to, FORELEG, into([0, 0, -1])), to][i], fours));
      }
      for (const { to, k = 1 } of [...feeling.arms, ...(own ? [own.to ? own : { to: own }] : [])]) {
        if (typeof to === 'string') { const [e, h] = ARMS[to].map(at); arm = [arm[0], mix3(arm[1], e, k), mix3(arm[2], h, k)]; } else arm = reached(arm, mix3(arm[2], at(to), k), [0.6 * side, 0.5, -0.6]);
      }
      arm = this.strained(arm, natural, paw[0] * CLEAR);

      // The feet stay where they stand while the trunk moves, unless the pose moves them: [outward, down, forward, toes up, toes out, sole down].
      const [dx, dy, dz, toes = 0, out = 0, flat = 0] = (pose.legs && pose.legs[name]) || [0, 0, 0], by = [dx * side, dy, dz], rest = ['hip', 'knee', 'ankle'].map((j) => at(this.joint(j)));
      if (fours) rest[2] = mix3(rest[2], at(FOURS.ankle), fours);
      const heel = (out ? stage.child({ yaw: out * side }, add(rest[2], by)) : stage).child({ pitch: toes }, add(rest[2], by));
      const sole = root.of(heel.at(add(rest[2], by))), hip = at(FOURS.hip);
      const ahead = [0.35 * side, 0, 1]; // Where the knee goes: ahead of the trunk, and once that leans, ahead of the friend.
      let leg = reached(rest, sole, fours ? mix3(ahead, into(ahead), Math.min(1, 4 * fours)) : ahead);
      if (fours) leg = leg.map((p, i) => mix3(p, [hip, bend(hip, sole, HINDLEG, into([0.5 * side, -0.3, 1])), sole][i], fours));
      const palm = fours ? root.child({ pitch: lifted - this.leaning }, arm[2]) : root;
      return { arm, natural, paw, palm, leg, heel, c: add(at(foot.c), by), stands: Math.max(this.standing, flat, fours) >= 0.5 };
    }

    /**
     * An arm that is asked for more than it has, `natural` units long at rest: the shoulder gives, the arm stretches as a plush one does
     * and no more, and the hand stops short of where it was sent. The paw, `wide` units round, stays out of the head.
     */
    strained([shoulder, elbow, hand], natural, wide) {
      const { headFrame, root, headShape: { c, r } } = this, away = add(hand, shoulder, -1);
      const from = add(shoulder, unit(away), SHRUG * smooth(natural, natural * 1.9, Math.hypot(...away)));
      let to = hand;
      for (let i = 0; i < 4; i++) {
        const p = add(headFrame.of(root.at(to)), c, -1), out = Math.hypot(...p.map((v, k) => v / (r[k] + wide)));
        if (out < 1) to = root.of(headFrame.at(add(c, p, 1 / out)));
        const reach = add(to, from, -1), d = Math.hypot(...reach);
        if (d > natural * REACH) to = add(from, reach, (natural * REACH) / d); else if (out >= 1) break;
      }
      const middle = mix3(from, to, 0.5), bow = add(add(elbow, add(mix3(shoulder, hand, 0.5), middle, -1), -1), middle, -1), most = Math.sqrt((natural * LONGEST) ** 2 - Math.hypot(...add(to, from, -1)) ** 2) / 2;
      return [from, add(middle, bow, Math.min(1, most / Math.hypot(...bow))), to];
    }

    /** The middle of its mass in the picture: that of the head, the trunk, the paws and the feet, each counting for its volume. Fur, ears and a tail weigh next to nothing. */
    mass() {
      const { headFrame, root, headShape: head, bodyBall: body, foot, bones } = this, all = [0, 0, 0, 0];
      const weigh = (frame, c, [a, b, d]) => { const w = a * b * d; frame.at(c).forEach((v, i) => { all[i] += v * w; }); all[3] += w; };
      weigh(headFrame, head.c, head.r);
      if (bones) { weigh(root, body.c, body.r); for (const { arm, paw, heel, c } of [bones.L, bones.R]) { weigh(root, arm[2], paw); weigh(heel, c, foot.r); } }
      return [0, 1, 2].map((i) => all[i] / all[3]);
    }

    /** How much nearer to us than the middle of the body a point of the trunk is. */
    ahead(p) { return dot(this.root.view, [p[0], p[1] - 92, p[2]]); }

    // ---- Paint

    /**
     * Starts a part: shapes that grow out of one another, and so show no edge between them. Its `body` is what it is built on, whose
     * parts lie over one another by their keys, and `depth` says how near it is over a point of the picture; a tube says so itself.
     */
    part(name, key, body, depth = null) {
      this.current = { name, key, body, depth, colors: new Set(), outline: '', layers: {}, own: null }; // `own` are the edges of a lock that shows no other.
    }
    /** The layer of the current part that has a key. `edges` are its outline in stretches, as { d, box }, and `balls` what is solid in it. */
    layer(key, depth = this.current.depth) {
      const { current } = this, { body, layers } = current;
      if (!layers[key]) this.layers.push(layers[key] = { part: current, key, body, depth, apart: current.apart, goes: current.goes, rooted: body !== 'trunk' && body !== 'head', box: NOWHERE, items: [], edges: [], balls: [] });
      return layers[key];
    }

    /** Paints a region of the current part. A `solid` one is part of its outline, and may give that in stretches; the rest lie within it. */
    fill(key, color, d, box, solid = false, edges = [{ d, box }]) {
      if (!d) return;
      const { current } = this, layer = this.layer(key), before = last(layer.items);
      if (solid) { current.outline += d; layer.edges.push(...edges); this.box = holding([this.box, box]); }
      layer.box = holding([layer.box, box]);
      if (solid === WOUND && before?.solid === WOUND && before.color === color && !before.coat) { // One shape with the last.
        before.d += d; before.box = holding([before.box, box]);
        return;
      }
      current.colors.add(color);
      layer.items.push({ color, solid, box, fill: this.ink(color), d });
    }
    /** The same for closed outlines. A solid one rests on what it is drawn as, and `pile` units further out for a coat. */
    loops(key, color, loops, solid = false, pile = 0) {
      const edges = solid ? [] : null; let d = ''; for (const loop of loops) d += closedPath(loop, edges);
      this.fill(key, color, d, loops.length === 1 ? boxOf(loops[0]) : boxOf(loops.flat()), solid, edges);
      if (solid) for (const loop of loops) for (const [x, y] of loop) this.solids.push([x, y, pile]);
    }
    /** Shapes of one color, given as { d, box }, in one path. */
    together(key, color, list) { this.fill(key, color, list.map(({ d }) => d).join(''), holding(list.map((one) => one.box)), WOUND, list); }
    /** The same for a tube, which is solid. */
    solid(key, color, tube) { const edges = []; this.fill(key, color, tube.path(0, 0, edges), tube.box, WOUND, edges); this.rests(key, tube); }
    rests(key, { spine, r }) {
      const { balls } = this.layer(key);
      let from = null; // Of those that lie deep in one another a few say as much.
      spine.forEach(([x, y, z], i) => {
        this.solids.push([x, y, r[i]]);
        if (!from || i === spine.length - 1 || Math.hypot(x - from[0], y - from[1], z - from[2]) > Math.max(5, r[i] * 0.8)) balls.push(from = [x, y, z, r[i]]);
      });
    }
    /** Shapes that are drawn already, such as those of a face, which lies within the `box` of what it is on. */
    raw(key, items, box = NOWHERE) { const layer = this.layer(key); layer.box = holding([layer.box, box]); layer.items.push(...items.filter(({ d }) => d)); }

    /**
     * The edges of shade between neighbors of one color: round each part, on every lower part that
     * shows its color. Each edge follows straight after what it falls on, so markings stay clean above it.
     * It is a line round what comes near, all the parts in one path: what lies within the line is covered by them.
     */
    contacts() {
      const wearing = {}; // The layers of the parts that show each color, with how high they lie.
      this.layers.forEach((layer, high) => { if (layer.edges.length) for (const color of layer.part.colors) (wearing[color] ||= []).push([layer, high]); });
      this.layers.forEach((layer, low) => {
        const { part } = layer;
        layer.items = layer.items.flatMap((item) => {
          if (!item.color || item.coat || item.color.endsWith('Shade')) return [item];
          const lines = new Map(); // By width.
          for (const [{ part: up, box, edges }, high] of wearing[item.color] || []) {
            if (up === part || high <= low || !meets(box, item.box) || up.joins === part.name || part.joins === up.name) continue;
            let d = '';
            for (const edge of up.own || edges) if (meets(edge.box, item.box)) d += edge.d;
            const width = EDGE * 2 * Math.min(up.shown ?? 1, part.shown ?? 1);
            if (d) lines.set(width, (lines.get(width) || '') + d);
          }
          return [item, ...Array.from(lines, ([width, d]) => ({ line: this.ink(`${item.color}Shade`), width, d, clip: item.d }))];
        });
      });
    }

    /** The ball of a part. What was laid out on the part's last ball is kept for as long as its shape stays the same: a head's always does. */
    ballOf(name, frame, shape) {
      const all = KEPT.get(this.spec) || KEPT.set(this.spec, {}).get(this.spec), key = JSON.stringify(shape);
      if (all[name]?.key !== key) all[name] = { key, kept: new Map() };
      return new Ball(frame, shape, all[name].kept);
    }

    /** The marks that a part wears in this pose, its own and those of its pair. A foot flat on the ground shows no sole, though its friend hardly stands. */
    worn(name, side) {
      const stands = side && name.startsWith('foot') ? this.bones[name.slice(-1)].stands : this.standing >= 0.5, rest = stands ? 'stand' : 'sit';
      return [name, side && name.slice(0, -1)].map((name) => (this.marks[name] || []).filter(({ when }) => !when || when === rest));
    }

    /** A part's marks, painted straight after it. `side` is 1 or -1 for one of a pair. */
    decorate(name, key, side = 0) {
      const { ball, tube, cloth, lift = 0 } = this.parts[name] || {}, [own, shared] = this.worn(name, side);
      const each = (mark, flip) => {
        if (tube) {
          const points = tube.mark(mark, flip);
          if (points) this.loops(key, mark.fill, [points]);
        } else if (cloth) {
          this.loops(key, mark.fill, ball.clip(keep(cloth.kept, mark, () => sides((flip) => cloth.patch(mark, { flip, lift: 0.7 + (mark.lift || 0) })))[flip ? 1 : 0]));
        } else if (mark.shape === 'line' || mark.shape === 'ring') {
          for (const run of ball.stroke(mark, { flip, lift: lift + (mark.lift || 0) })) {
            this.layer(key).items.push({ line: this.ink(mark.fill), width: mark.width || 3, d: openPath(run) });
          }
        } else this.loops(key, mark.fill, ball.clip(keep(ball.kept, mark, () => sides((flip) => ball.patch(mark, { flip, lift: lift + (mark.lift || 0) })))[flip ? 1 : 0]));
      };
      for (const mark of own) { each(mark, false); if (mark.pair) each(mark, true); }
      for (const mark of shared) each(mark, side < 0);
    }

    /**
     * Some of the locks of a coat, on the current part: those that grow `far` behind it, those of its own color that
     * face us, which lie `under` its marks, or those that face us in the color of the mark they grow from, `over` it.
     */
    locks(which, key, coat, frame, tints, color) {
      const byColor = {};
      coat.forEach(({ s, root, dir, len, r }, i) => {
        const facing = dot(frame.view, s);
        if (!tints[i] || which !== (facing < 0 ? 'far' : tints[i] === color ? 'under' : 'over') || (tints[i] === color ? Math.abs(facing) : -facing) > 0.65) return; // Those of the coat's own color show only near its outline.
        const one = fur.lock(frame, root, dir, { len, r });
        if (one) (byColor[tints[i]] ||= []).push(one);
      });
      for (const [name, list] of Object.entries(byColor)) {
        this.together(key, name, list);
        last(this.layer(key).items).coat = true;
      }
    }

    /** What color each lock of a coat takes: that of the last mark its root lies under, or none where `bare(lock)`. It holds in every pose, so it is worked out once for a friend. */
    tints(name, coat, ball, color, bareOf = () => () => false) {
      const kept = TINTS.get(this.spec) || TINTS.set(this.spec, {}).get(this.spec);
      return (kept[name] ||= (() => {
        const bare = bareOf(), patches = (this.marks[name] || []).filter(({ shape, when }) => shape !== 'line' && shape !== 'ring' && when !== 'stand')
          .flatMap((mark) => [false, true].filter((flip) => !flip || mark.pair).map((flip) => ({ fill: mark.fill, covers: ball.patch(mark, { flip }).covers })));
        return coat.map((lock) => (bare(lock) ? null : patches.reduce((c, { fill, covers }) => (covers(lock.s) ? fill : c), color)));
      })());
    }

    /** A ball or a tube is a part of its own, on a `body`, unless it joins the current one (null). */
    ball(name, key, color, frame, shape, side = 0, body = null, coat = null) {
      const ball = this.ballOf(name, frame, shape);
      if (body) this.part(name, key, body);
      const layer = this.layer(key); // A paw is a layer of its own in the part of its arm.
      layer.depth ||= order.ellipsoid(frame, shape);
      layer.name ||= name;
      this.parts[name] = { ball };
      if (color) this.loops(key, color, [ball.silhouette()], WOUND);
      if (coat) coat();
      this.decorate(name, key, side);
      return ball;
    }

    tube(name, key, part, frame, points, radii, side = 0, body = null) {
      const zones = part.zones || [], marked = zones.length || this.worn(name, side).flat().length;
      const tube = new Tube(frame, points, radii, marked ? 14 : 0); // What is painted along it lies where it does by the finest lengths.
      const paint = (z) => { const { d, box } = tube.zone(z); this.fill(key, z.fill, d, box); };
      this.parts[name] = { tube };
      if (body) this.part(name, key, body);
      if (tube.recedes) zones.filter((z) => (z.to ?? 1) >= 1).forEach(paint);
      this.solid(key, part.fill, tube);
      zones.filter((z) => !(tube.recedes && (z.to ?? 1) >= 1)).forEach(paint);
      this.decorate(name, key, side);
      return tube;
    }

    /** A lock grows out of what lies under it, so it shows its edge only from part way to its tip. */
    grown(tube) { this.current.own = []; tube.path(Math.round(tube.n * 0.45), 0, this.current.own); }

    /** A wrap as it is laid out on its ball: the cloth, what of it shows above its trim, its bands, and its locks with the color each is worn in. */
    cut(part, ball) {
      const { hem, top = null, proud = 5, skirt = 0.6, flare = 0, spread = 0, steep, trim, bands = [] } = part;
      const region = (hem, from = top, slope = steep) => ball.wrap({ proud, skirt, flare, spread, hem: this.furry ? hem : { ...hem, soft: true }, top: from, steep: slope });
      const under = region(hem, top, 1), coat = part.coat ? fur.coat(part.coat, under.at) : [], worn = coat.map(({ s }) => (under.covers(s) ? part.fill : null));
      if (steep) for (const lock of coat) lock.s = unit([lock.s[0], -Ball.HANGS * Math.hypot(lock.s[0], lock.s[2]), lock.s[2]]); // Its locks lie before or behind the trunk as it does.
      return { cloth: Object.assign(region(hem), { kept: new Map() }), above: trim && region(raised(hem, trim.width)), bands: bands.map((band) => region(band.to, band.from)), coat, worn };
    }

    /** Hair, a ruff or a garment: a wrap of `ball` on a `body`, with its trim under its edge and its far side behind. `own` is the spec's name for it. */
    wrap(name, key, part, ball, farKey, body, own = part) {
      const { cloth, above, bands, coat, worn } = keep(ball.kept, own, () => this.cut(part, ball));
      const paint = (k, color, r, far) => this.loops(k, color, ball.clip(r, far), true);
      const { proud = 5 } = part, near = order.ellipsoid(ball.frame, ball, proud), behind = order.ellipsoid(ball.frame, ball, proud, true);
      if (farKey !== null) {
        this.part(`${name} far`, farKey, body, behind);
        paint(farKey, `${part.trim ? part.trim.fill : part.fill}Shade`, cloth, true);
      }
      this.part(name, key, body, body === 'trunk' ? order.both(near, order.ellipsoid(this.root, this.bodyBall, proud)) : near); // What hangs from the neck lies on the chest.
      if (part.coat) {
        if (farKey !== null) this.layer(farKey, behind);
        this.locks('far', farKey ?? key, coat, ball.frame, worn, part.fill);
      }
      if (part.trim) {
        paint(key, part.trim.fill, cloth);
        paint(key, part.fill, above);
      } else paint(key, part.fill, cloth);
      bands.forEach((band, i) => paint(key, part.bands[i].fill, band));
      if (part.coat) this.locks('under', key, coat, ball.frame, worn, part.fill);
      this.parts[name] = { ball, cloth };
      this.decorate(name, key);
    }

    // ---- Parts

    build() {
      this.parts = {};
      const { spec } = this;
      if (spec.body !== null) {
        this.body(); this.limbs(); this.tail();
        if (spec.neck) this.neck();
      }
      this.head();
      for (const extra of spec.extras || []) this.extra(extra);
      for (const layer of this.layers) if (layer.balls.length) layer.depth = order.balls(layer.balls);
      this.layers = order.sorted(this.layers.sort((a, b) => a.key - b.key));
      this.contacts();
      const clean = ({ fill, line, width, d, clip, eye }) => (eye ? { fill, line, width, d, clip, eye } : { fill, line, width, d, clip }); // An `eye` says so, for a set where the eyes are seen before the rest.
      return {
        items: this.layers.flatMap(({ items }) => items.map(clean)), layers: this.layers.map(({ part, name = part.name, body, box, depth, items, over = [] }) => ({ name, body, box, depth, n: items.length, over: Array.from(over, ([low, sure]) => [this.layers.indexOf(low), sure]) })),
        ground: this.ground, at: this.places(), frame: this.root, parts: this.parts, box: this.box, solids: this.solids,
      };
    }

    /** Where things are in the picture, as [x, y, nearness]: to hang a friend by, or something on it. */
    places() {
      const { headFrame, root, spec } = this, { c, r } = this.headShape, out = { mass: this.mass() };
      for (const [name, frame, p] of [['head', headFrame, c], ['crown', headFrame, [c[0], c[1] - r[1], c[2]]], ['mouth', headFrame, [c[0], c[1] + r[1] * 0.62, c[2] + r[2] * 0.8]], ['scruff', this.spine(54), [0, 54, -34]], ['seat', root, [0, 136, 0]]]) out[name] = frame.at(p);
      for (const name of ['handL', 'handR', 'footL', 'footR']) if (this.parts[name]) { const { ball } = this.parts[name]; out[name] = ball.frame.at(ball.c); }
      for (const { name } of spec.extras || []) if (name && this.parts[name]?.tube) out[name] = last(this.parts[name].tube.spine); // The loose end.
      return out;
    }

    body() {
      const { spec } = this, b = spec.body || {};
      const shape = { ...this.bodyBall, ref: this.bodyRef }, color = b.fill || 'furShade';
      this.part('body', 0, 'trunk', order.ellipsoid(this.root, this.bodyBall));
      const bare = !this.furry || spec.coat, solid = this.ballOf('body', this.root, shape), coat = bare ? [] : keep(solid.kept, 'coat', () => fur.coat(this.coat.body, (lon, y) => solid.at(lon, y)));
      const tints = this.tints('body', coat, solid, color);
      this.layer(0).whole = true;
      const locks = (which) => this.locks(which, 0, coat, this.root, tints, color);
      locks('far');
      const ball = this.ball('body', 0, color, this.root, shape, 0, null, () => locks('under'));
      locks('over');
      if (spec.coat) this.wrap('coat', 1, { top: null, proud: 4, skirt: 0.75, ...spec.coat }, ball, null, 'trunk', spec.coat);
    }

    limbs() {
      const { spec, root, foot } = this, arms = pairOf(spec.arms || {}), legs = pairOf(spec.legs || {});
      for (const [name, side] of [['L', 1], ['R', -1]]) {
        const arm = { fill: 'fur', r: [11, 12.5], ...arms[name] }, leg = { fill: 'fur', r: [16, 14.5], ...legs[name] }, { arm: joints, paw, palm, leg: bones, heel, c, stands } = this.bones[name], [paws, sole] = [this.standing >= 0.5, stands].map((stands) => this.builds[+stands]);
        const at = (p) => [p[0] * side, p[1], p[2]], hand = joints[2], under = mix(9, -10, this.standing); // A leg lies along the trunk when it sits, and comes out from under it when it stands.
        this.tube(`arm${name}`, 18, arm, root, joints, arm.r, side, `arm${name}`); // Under a ruff, as its top is, and the paw over one.
        this.ball(`hand${name}`, 34, arm.hand || (arm.zones ? last(arm.zones).fill : arm.fill), palm, { c: hand, r: paw, ref: { c: at(paws.hand), r: paw } }, side); // Over the arm, and over what it holds.
        this.tube(`leg${name}`, under, leg, root, bones, this.fours ? [mix(leg.r[0], FOURS.thigh, this.fours), ...leg.r.slice(1)] : leg.r, side, `leg${name}`);
        this.ball(`foot${name}`, under + 1, leg.foot || (leg.zones ? last(leg.zones).fill : leg.fill), heel, { c, r: foot.r, ref: { c: at(sole.foot.c), r: sole.foot.r } }, side);
      }
    }

    tail() {
      if (this.spec.tail === null) return;
      const part = { kind: 'bushy', fill: 'fur', ...this.spec.tail }, shape = { ...TAILS[part.kind], ...part };
      // A plume starts at the side of the rump, as far out as the frame leaves room for, and so stands clear of the body.
      const plume = this.furry && Math.max(...shape.r) >= 16;
      if (plume && part.path) shape.path = part.path.map(([x, y, z]) => [x, y, z * 0.7]);
      const rump = this.joint('tail').map((v, i) => (plume && i === 2 ? v + 14 : v));
      const far = Math.max(...shape.path.map(([x, , z], i) => Math.hypot(x, z + rump[2]) + shape.r[Math.min(i, shape.r.length - 1)] * 0.75));
      const out = plume ? Math.sign(last(shape.path)[0]) * clamp(134 - far, 0, 30) : 0;
      const { fours, root, stage } = this, hip = add(rump, [out * (1 - fours), 0, 0]), side = Math.sign(last(shape.path)[0]), rooted = fours ? add(hip, [FOURS.tuck[0] * side * fours, FOURS.tuck[1] * fours, 0]) : hip, frame = fours ? root.child({ yaw: side * FOURS.tail * fours, pitch: -this.leaning }, hip) : root, { yaw = 0, pitch = 0, roll = 0, wave = 0, phase = 0, floor = Infinity } = typeof this.pose.tail === 'object' ? this.pose.tail : { yaw: this.pose.tail };
      if (fours) shape.path = shape.path.map((p) => (p[0] * side < 0 ? mix3(p, [0, p[1], 0], fours) : p)); // One that sets out on the other side would come round to the front.
      // It bends along its length: the tip goes further than the root, and later if whoever moves it says so. A `wave` runs
      // out along it and grows on the way, so that the tip whips.
      const swung = (p, t) => {
        const k = mix(0.5, 1.2, t), whip = wave && wave * t * Math.sin(2 * Math.PI * (phase - RIPPLE * t));
        return add(rooted, turn(rotation({ yaw: yaw * k + 0.6 * whip, pitch: pitch * k, roll: roll * k + whip }), p));
      };
      // It gives way to the ground, `floor` under the feet: no part of it goes below that, or below where the drawing has it at rest.
      const under = (fours ? hip[1] + this.ground - stage.of(root.at(hip))[1] : mix(SIT.ground, STAND.ground, this.standing) - (this.pose.crouch || 0)) + floor, still = shape.path.map((p) => add(rooted, p));
      const lie = (p, rest, r) => [p[0], Math.min(p[1], Math.max(under - r, rest[1])), p[2]];
      const points = shape.path.map((p, i) => { const t = i / (shape.path.length - 1); return lie(swung(p, t), still[i], shape.r[Math.round(t * (shape.r.length - 1))]); });
      const away = -(fours ? stage : root).view[2];
      const probe = new Tube(frame, points, shape.r, 6);
      const near = (probe.z - this.root.at([0, 92, 0])[2]) * 1.5 + 55 * Math.max(-1, Math.min(1, away * 4 - 0.4));
      const key = near > 130 ? near : Math.min(80, near); // Its place where nothing tells it from the rest: over the trunk from behind, and not in among the head's fur, ears and hair.
      const tufts = (part.tufts || []).map((tuft) => {
        const t = tuft.t ?? 0.9, x = t * (points.length - 1), i = Math.min(points.length - 2, Math.floor(x));
        const base = mix3(points[i], points[i + 1], x - i), tip = lie(add(base, tuft.to), add(mix3(still[i], still[i + 1], x - i), tuft.to), 0);
        return { tuft, tube: new Tube(frame, [base, mix3(base, tip, 0.55), tip], [tuft.r || 9, (tuft.r || 9) * 0.62, 1.2], 5) };
      });
      const paint = ({ tuft, tube }) => this.solid(key, tuft.fill || part.fill, tube);
      this.part('tail', key, 'tail');
      Object.assign(this.current, { apart: 'head', goes: 'trunk' }); // Before the whole head or behind it, never in among its face, ears and hair.
      const wish = part.plume ?? this.spec.fur?.tail, shaggy = this.furry && (wish ?? plume); // A thick tail has them, and any other that asks.
      if (shaggy) { // Locks towards its tip, under its zones and its own tufts.
        const zoneAt = (t) => (shape.zones || []).reduce((c, z) => (t >= z.from && t <= (z.to ?? 1) ? z.fill : c), part.fill);
        const full = new Tube(frame, points, shape.r), byColor = {}, locks = fur.plume(full, frame, wish ? { least: 3, ...wish } : {});
        for (const one of locks) (byColor[zoneAt(one.t)] ||= []).push(one);
        for (const [color, list] of Object.entries(byColor)) this.together(key, color, list);
        if (locks.length) this.box = holding([this.box, boxOf(locks.map(({ tip }) => tip))]);
      }
      tufts.filter(({ tuft }) => !tuft.over).forEach(paint);
      this.tube('tail', key, { ...part, zones: shape.zones }, frame, points, shape.r);
      tufts.filter(({ tuft }) => tuft.over).forEach(paint);
      if (part.coil) this.raw(key, [{ line: this.ink(`${part.fill}Shade`), width: 4, d: openPath(new Tube(frame, part.coil.map((p) => lie(swung(p, 6 / 7), add(rooted, p), 0)), part.coil.map(() => 1)).spine) }]); // The turns of a curled one.
    }

    neck() {
      const part = this.spec.neck;
      if (part.kind === 'roll') { // A thick roll of cloth, such as a hood lying down: its near half, round the neck.
        const { r = 11, at = [0, 62, 0], wide = [41, 35] } = part;
        const chest = this.spine(at[1]), face = Math.atan2(chest.m[2][0], chest.m[2][2]);
        const points = times(9, (i) => {
          const a = face + ((i / 8) - 0.5) * Math.PI * 1.12;
          return [at[0] + wide[0] * Math.sin(a), at[1] + (part.sag || 5) * Math.cos(a), at[2] + wide[1] * Math.cos(a)];
        });
        this.tube('neck', 30, part, chest, points, [r * 0.8, r, r * 1.05, r, r * 0.8], 0, 'trunk');
        return;
      }
      const shape = { ...NECK, ...(part.r && { r: part.r }), ...(part.c && { c: part.c }) }, ruff = this.furry && part.hem.n;
      if (ruff) shape.r = [shape.r[0] * 0.92, shape.r[1], shape.r[2]]; // The shoulders of the rice ball show on either side of it.
      const lift = this.bodyBall.r[1] - this.bodyRef.r[1];
      const ball = this.ballOf('neck', this.spine(shape.c[1]), { ...shape, c: add(shape.c, [0, lift * 0.1, 0]), ref: shape });
      // A ruff is fur, and has locks above those of its hem; a bandana is cloth.
      const { front, back } = part.hem, row = (k) => (lon) => mix(60, mix(back, front, ((1 + Math.cos(lon * RAD)) / 2) ** 1.6), k);
      const coat = ruff ? [{ y: row(0.3), n: 6, len: 11, r: 9, from: 40, down: 1, back: 0 }, { y: row(0.62), n: 6, len: 11, r: 9, from: 40, down: 1.2, back: 0 }] : null;
      this.wrap('neck', 30, { steep: 0.35, proud: 1, skirt: 1, flare: 3, spread: this.furry ? 0.2 : 0.32, coat, ...part }, ball, -14, 'trunk', part);
    }

    head() {
      const { spec, feeling, pose, headFrame: frame } = this, { k } = feeling;
      const shape = this.headShape, color = shape.fill || 'fur';
      const ball = this.ballOf('head', frame, shape);
      this.parts.head = { ball };
      const normal = (p) => unit([0, 1, 2].map((i) => (p[i] - shape.c[i]) / shape.r[i] ** 2)), outward = (p) => dot(normal(p), frame.view);
      const visible = (p) => outward(p) > 0;
      const upright = (p) => outward(p) > (normal(p)[1] < -0.9 ? -0.08 : 0); // A tuft on the crown is near the horizon all the way round, and must not go behind it with each sway.
      this.onHead = (p) => outward(p) > -0.2; // What sits on the crown, such as a hat, lies over it from every side.

      this.ears(frame, color, visible);
      const skin = order.ellipsoid(frame, shape, this.furry ? PILE : 0), { lower, c, r } = ball; // The lower part of the head stands out past the cranium.
      this.part('head', 100, 'head', lower ? order.both(skin, order.ellipsoid(frame, { c: [c[0], c[1] + r[1] * lower.y, c[2]], r: [r[0] * lower.w, r[1] * (1 - lower.y), r[2] * lower.out] })) : skin);
      for (const tuft of spec.tufts || []) this.sprout(tuft, upright, { front: 103, behind: 95 }, color, true);
      const coat = keep(ball.kept, 'coat', () => fur.coat(this.coat.head, (lon, y) => ball.at(lon, y))), tints = this.tints('head', coat, ball, color, () => this.taken(ball));
      this.layer(100).whole = true;
      this.layer(96, order.ellipsoid(frame, shape, PILE, true));
      this.locks('far', 96, coat, frame, tints, color);
      this.loops(100, color, [ball.silhouette()], WOUND, this.furry ? PILE : 0);
      this.locks('under', 100, coat, frame, tints, color);
      this.decorate('head', 104);
      this.locks('over', 104, coat, frame, tints, color);
      const blush = spec.blush === undefined ? {} : spec.blush;
      if (blush) {
        const strength = feeling.blush * (pose.blush ?? 1), [w, h] = blush.size || [25, 13];
        const mark = { at: [54, 25], fill: 'blush', ...blush };
        for (const flip of [false, true]) {
          const s = ball.under([mark.at[0] * (flip ? -1 : 1), mark.at[1]]), n = shape.lower ? ball.normal(s) : unit([0, 1, 2].map((i) => s[i] / shape.r[i]));
          const shown = shape.lower ? smooth(-0.45, -0.15, Math.sign(s[0]) * frame.view[0]) : 1; // The far one narrows away before it comes to the tip of a lower part, where it would pass for a nose.
          if (shown < 0.02) continue;
          const wide = shown * w * Math.sqrt(strength) * Math.min(1, n[2] / Math.max(0.1, ball.facing(s))); // Seen from the side it is no wider than from the front.
          this.loops(105, mark.fill, ball.clip(ball.patch({ ...mark, size: [wide, h * Math.sqrt(strength)] }, { flip })));
        }
      }
      if (spec.eyes !== null) {
        const eyes = pairOf(spec.eyes || {}), look = [0, 1].map((i) => feeling.look[i] + (pose.look ? pose.look[i] : 0));
        const clip = this.current.outline; // An eye going round the side is cut at the edge of the face.
        for (const [e, side] of [[eyes.L, 1], [eyes.R, -1]]) this.raw(106, face.eye(ball, e, side, { mode: feeling.eyes, k, blink: pose.blink, look }, this.ink).map((item) => ({ ...item, clip, eye: true })), this.layer(100).box);
      }
      if (spec.nose) this.raw(106, face.nose(ball, spec.nose, this.ink));
      // A mouth at rest makes way for that of a feeling, and stays for one that has none.
      const lips = spec.mouth || {}, felt = pose.mouth || feeling.mouth, rests = lips.rest && !pose.mouth && (felt === 'none' || k < 0.3);
      if (rests) this.raw(106, face.mouth(ball, lips.rest, lips, this.ink, felt === 'none' ? 1 : 1 - k / 0.3));
      else this.raw(106, face.mouth(ball, felt, lips, this.ink, pose.mouth ? 1 : clamp((k - 0.3) / 0.4, 0, 1)));
      if (spec.hair) this.wrap('hair', 110, { proud: 6, flare: 4, skirt: 0.55, coat: this.coat.hair.length ? this.coat.hair : null, ...spec.hair }, ball, 88, 'head', spec.hair);
      for (const horn of spec.horns || []) this.sprout(horn, visible, { front: 114, behind: 92 }, color);
      const { k: shown = clamp((k - 0.6) / 0.3, 0, 1), side = 1 } = pose.mark || {};
      this.part('mark', 200, 'head');
      if (feeling.mark && shown > 0.05) this.raw(200, face.sign(feeling.mark, add(frame.at([0, -10, 0]), [114 * side, -62, 0]).slice(0, 2), shown));
    }

    /** Where the head's own coat leaves off: under the hair, and where the spec has a tuft of its own. */
    taken(ball) {
      const { hair, tufts = [], horns = [] } = this.spec, cap = hair && ball.wrap({ hem: hair.hem });
      const own = [...tufts, ...horns].flatMap(({ path, pair }) => (pair ? [1, -1] : [1]).map((side) => path.slice(0, 2).map(([x, y, z = 0]) => [x * side, y, z])));
      return ({ s, root }) => (cap && cap.covers(s)) || own.some(([a, b]) => Math.min(Math.hypot(...add(a, root, -1)), Math.hypot(...add(mix3(a, b, 0.5), root, -1))) < 13);
    }

    ears(frame, headColor, visible) {
      if (!this.spec.ears) return;
      const pair = pairOf(this.spec.ears), own = this.pose.ears || 0;
      for (const [name, side] of [['L', 1], ['R', -1]]) {
        const e = { at: [48, -58], tip: [66, -146], w: 40, round: 0.35, fill: `${headColor}Shade`, ...pair[name] };
        if (e.none) continue;
        // Broad at the root, with straight sides to a sharp tip, but for a round ear, a folded one and a deer's leaf. An
        // ear that says how `crisp` it is has the width and the height that it says, too.
        const crisp = e.crisp ?? (this.furry && !e.fold && !e.waist ? 1 - e.round ** 2 : 0), more = e.crisp === undefined ? crisp : 0;
        Object.assign(e, { crisp, w: e.w * (1 + 0.24 * more) });
        const flip = ([x, y, z = -8]) => [x * side, y, z], long = Math.min(1 + 0.1 * more, Math.max(1, (152 + e.at[1]) / (e.at[1] - e.tip[1])));
        const root = flip(e.at), reach = add(flip([...e.tip.slice(0, 2), e.tip[2] ?? -16]), root, -1), axis = reach.map((v) => v * long);
        const [down, back = 0] = [].concat(own[name] ?? (typeof own === 'number' ? own : 0)), droop = this.feeling.ears + down;
        const tip = add(root, turn(rotation({ roll: droop * side, pitch: back }), axis));
        const front = visible(root), key = front ? 107 : 90;
        if (e.kind === 'lobe') { // A plush ear grown out of the back of the head, which comes up and folds forward over its side.
          const on = frame.child({ roll: -droop * side * 0.5, pitch: back * 0.6 }, flip(e.base.at)), near = side * frame.view[0];
          const [base, hollow, lobe] = [e.base, e.hollow, e.lobe].map(({ at, r }) => new Ball(on, { c: flip(at), r })), { head } = this.parts;
          this.parts[`ear${name}`] = { ball: lobe };
          const grow = (part, key, fill, ball, others, over) => { // All of it behind the head, and what shows over that.
            const loops = ball.showing(others, over);
            this.part(part + name, key + near * 0.4, 'head', order.ellipsoid(ball.frame, ball));
            if (!loops.length) return;
            this.loops(90, fill, [ball.silhouette()]);
            this.loops(key + near * 0.4, fill, loops, true);
          };
          grow('base', 101, e.fill, base, [head.ball]);
          Object.assign(this.current, { joins: `ear${name}`, shown: smooth(0.35, 0.8, Math.abs(frame.view[2])) }); // Side on, it runs into the head.
          grow('hollow', 102, e.hollow.fill, hollow, [head.ball, base], e.hollow.over);
          grow('ear', 112, e.fill, lobe, [head.ball], e.lobe.over);
          continue;
        }
        const ear = new Ear(frame, side, { ...e, root, tip });
        this.part(`ear${name}`, key, 'head', order.balls(times(6, (i) => { const b = (i + 0.5) / 6, wide = ear.width(b), deep = wide * ear.cup; return [...ear.point(b, 0, -deep), Math.max(wide, ear.h / 8), deep]; })));
        this.parts[`ear${name}`] = { ear };
        const top = e.fold ? e.fold.at : 1;
        this.loops(key, e.back || e.fill, ear.body(0, top), true);
        if (e.back && ear.open) this.loops(key, e.fill, [ear.opening(0, 0, top)]);
        const zones = (list = []) => list.forEach((z) => this.loops(key, z.fill, ear.body(z.from, Math.min(top, z.to ?? 1), 0.6)));
        zones(e.zones);
        if (e.inner && ear.open) this.loops(key, e.inner, [ear.opening(e.inset ?? 0.34, 0, top)]);
        if (e.fluff && ear.open) this.loops(key, e.fluff.fill, [ear.opening(e.fluff.inset ?? 0.3, 0, e.fluff.to ?? 0.42, e.fluff.teeth ?? 3)]);
        for (const tuft of e.tufts || []) { // Points of fur along the ear: from height `t`, `to` [out, up] beyond it.
          const b = tuft.t ?? 0.85, base = ear.point(b, ear.width(b) * (tuft.x ?? 0.5) * (ear.across[0] * side < 0 ? -1 : 1));
          const [ox, oy, oz = 0] = tuft.to, end = add(base, turn(frame.m, [ox * side, oy, oz]));
          const flat = new Frame();
          const point = new Tube(flat, [base, mix3(base, end, 0.5), end], [tuft.r || 11, (tuft.r || 11) * 0.72, 1.5], 5);
          this.solid(key, tuft.fill || e.fill, point);
        }
        if (e.fold) {
          this.loops(key, e.fold.fill || e.fill, [ear.flap(e.fold)], true);
          if (e.fold.tip) this.loops(key, e.fold.tip.fill, [ear.flap(e.fold, e.fold.tip.from)]);
        }
      }
    }

    /** A horn, curl or tuft: a tube from a root on the head, given in front-view coordinates with a depth. */
    sprout(part, visible, keys, color, joins = false) {
      for (const side of part.pair ? [1, -1] : [1]) {
        const points = part.path.map(([x, y, z = 0]) => [x * side, y, z]);
        const key = part.key ?? (visible(points[0]) ? keys.front : keys.behind);
        const joinsHair = !joins && this.spec.hair && (part.fill || color) === this.spec.hair.fill;
        const tube = this.tube(part.name || 'sprout', key, { fill: color, ...part }, this.headFrame, points, part.r || [10, 7, 1.5], 0, joins ? null : 'head');
        if (!joins) this.grown(tube);
        if (joinsHair) this.current.joins = 'hair'; // A lock of the same hair shows no edge on it.
      }
    }

    /**
     * Anything else, `on` the head or the body: a ball { at, r }, a tube { path, r }, a plate (an
     * outline { at, face, lean }) or a wrap of a named ball. Its root decides whether it lies over or behind.
     */
    extra(part) {
      const head = part.on === 'head', body = head ? 'head' : 'trunk', frame = head ? this.headFrame : this.spine((part.at || part.path?.[0] || CHEST)[1]);
      const visible = (p) => (head ? this.onHead(p) : this.ahead(p) > 0);
      const keys = head ? { front: 116, behind: 89 } : { front: 24, behind: -16 };
      for (const side of part.pair ? [1, -1] : [1]) {
        const flip = ([x, y, z = 0]) => [x * side, y, z];
        const root = flip(part.at || (part.path && part.path[0]) || [0, 0, 0]);
        const key = part.key ?? (visible(root) ? keys.front : keys.behind) + (part.step || 0);
        const name = part.name ? part.name + (part.pair ? (side > 0 ? 'L' : 'R') : '') : 'extra';
        if (part.wrap) { const { ball } = this.parts[part.wrap]; this.wrap(name, part.key ?? (!head ? 2 : visible(ball.c) ? 116 : 89), part, ball, null, body); }
        else if (part.path) {
          const path = part.path.map((p, i) => (head ? flip(p) : this.above(frame, flip(p), part.r[Math.min(i, part.r.length - 1)])));
          const tube = this.tube(name, key, part, frame, path, part.r, part.pair ? side : 0, body);
          if (head) this.grown(tube);
        } else if (part.r) {
          const tipped = part.tilt ? frame.child({ roll: part.tilt * side, pitch: part.lean || 0 }, root) : frame;
          this.ball(name, key, part.fill, tipped, { c: root, r: part.r }, part.pair ? side : 0, body);
        } else {
          const { face, edge } = plate(frame, part, side < 0);
          this.part(name, key, body, order.flat(face));
          if (edge) this.fill(key, `${part.fill}Shade`, edge.map(solid).join(''), boxOf(edge.flat()), true, []); // Its shade parts it from its neighbors already.
          this.loops(key, part.fill, [face], true);
          last(this.layer(key).items).width = part.thick ?? 4;
        }
      }
    }
  }

  /** The same edge, `by` units higher: the cloth above a trim. */
  function raised(hem, by) {
    if (typeof hem === 'number') return hem - by;
    if (hem.line) return { ...hem, line: hem.line.map(([lon, y, c]) => [lon, y - by, c]) };
    if (hem.n) return { ...hem, front: hem.front - by, back: hem.back - by };
    return { ...hem, back: hem.back === undefined ? undefined : hem.back - by, tips: hem.tips.map(([lon, y, n]) => [lon, y - by, n === undefined ? undefined : n - by * 0.6]) };
  }

  /** A friend in a pose, for a camera that has the set turned by `view`, the rows of a rotation (`space.rotation`), or for one that looks straight at it. */
  function figure(friend, pose = {}, view = undefined) {
    const spec = specOf(friend);
    return spec.kind === 'block' ? PF.block(spec, pose, view) : new Builder(spec, pose, view).build();
  }

  /**
   * Where the weight of a friend is in a pose, and what it stands on: its `mass` and its `ground`. But for a block, there are its hands too; its foot
   * at rest, and the frame that its feet stand in (`stage`); its trunk's (`root`), with an `arm` at rest on it as { shoulder, hand, long, paw }; and its `soles`, each foot as it is, { frame, c, r }.
   */
  function stance(friend, pose = {}) {
    const spec = specOf(friend);
    if (spec.kind === 'block') { const { at, ground } = PF.block(spec, pose); return { mass: at.mass, ground }; }
    const body = new Builder(spec, pose);
    const [handL, handR] = [body.bones.L, body.bones.R].map(({ arm }) => body.root.at(arm[2]));
    const { L, R } = body.bones, sole = ({ heel, c }) => ({ frame: heel, c, r: body.foot.r });
    return {
      mass: body.mass(), ground: body.ground, handL, handR, stage: body.stage, foot: body.foot, ankle: body.joint('ankle'), root: body.root,
      arm: { shoulder: body.joint('shoulder'), hand: body.joint('hand'), long: L.natural, paw: L.paw }, soles: { L: sole(L), R: sole(R) },
    };
  }

  Object.assign(PF, { define, figure, stance, specs, specOf, TAILS, ARMS, PIVOTS: { MIDDLE, WAIST, NECK: PIVOT }, FOURS, GROUND: { sit: SIT.ground, stand: STAND.ground } });
})(globalThis.PhyFriends);
