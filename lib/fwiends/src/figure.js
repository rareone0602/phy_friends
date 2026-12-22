/*
 * The figure: a spec and a pose in, a list of flat shapes out, back to front.
 *
 *   PhyFriends.figure('terry', { yaw: 45, stand: 1, feel: 'happy' }).items
 *     -> [{ fill, d } or { line, width, d }, ...]
 *
 * It holds the house body plan (one skeleton that sits and stands), the order in which parts cover one
 * another, and the rules for the one shade: bodies wear it, ears of the head's own color wear it, and
 * wherever a part lies over another of its own color a narrow edge of it is left on the one beneath.
 * It touches no document, so it runs in Node as it does on a page.
 */
(function (PF) {
  'use strict';
  const { mix, mix3, add, dot, unit, Frame, rotation, turn } = PF.space;
  const { closedPath, openPath } = PF.contour;
  const { Ball, Tube, Ear, plate, face } = PF;

  // One skeleton, seated and standing. Joints are those of the friend's left side; x changes sign on the right.
  const SIT = {
    ground: 133, body: { c: [0, 92, -4], r: [44, 44, 38] },
    shoulder: [30, 67, 12], elbow: [35, 90, 26], hand: [18, 110, 42],
    hip: [24, 110, 2], knee: [37, 111, 26], ankle: [36, 117, 42], foot: { c: [36, 117, 48], r: [17, 16, 14] },
    tail: [0, 112, -34],
  };
  const STAND = {
    ground: 186, body: { c: [0, 92, -2], r: [38, 49, 34] },
    shoulder: [29, 66, 4], elbow: [43, 87, 8], hand: [46, 108, 14],
    hip: [18, 124, 0], knee: [20, 146, 3], ankle: [21, 168, 2], foot: { c: [22, 175, 9], r: [17, 11, 21] },
    tail: [0, 116, -28],
  };
  const HEAD = { c: [0, -10, 0], r: [84, 71, 74], cheeks: 0.05, muzzle: 0.07 };
  const NECK = { c: [0, 58, 2], r: [40, 20, 34] };
  const PIVOT = [0, 48, -4]; // The head turns on the neck.
  const LAG = 18; // Degrees the head stays behind the body in profile, so that a flat face side on keeps its eye in view.

  // Where a feeling puts the hands, as [elbow, hand] on the left.
  const ARMS = {
    up: [[56, 70, 14], [88, 44, 16]],
    half: [[46, 78, 20], [55, 62, 34]],
    cheeks: [[50, 78, 38], [52, 50, 60]],
    chest: [[38, 86, 34], [12, 82, 52]],
  };

  // Tails by habit, as offsets from the hip, with a radius along each.
  const TAILS = {
    bushy: { path: [[0, 0, 0], [34, 6, -20], [68, -8, -30], [92, -44, -26], [92, -92, -18]], r: [8, 19, 28, 25, 4] },
    slim: { path: [[0, 0, 0], [28, 10, -20], [58, 6, -28], [76, -22, -26], [72, -52, -20]], r: [8, 8, 7.5, 6.5, 5] },
    curl: { path: [[0, 0, 0], [36, 4, -16], [70, -10, -20], [76, -46, -16], [50, -54, -12], [46, -32, -10]], r: [9, 15, 17, 15, 11, 5] },
    dragon: { path: [[0, 0, 0], [26, 12, -20], [58, 14, -30], [84, -6, -28], [94, -38, -22]], r: [17, 15, 11, 7, 2.5] },
    puff: { path: [[0, 0, 0], [22, -8, -14], [36, -22, -16]], r: [8, 15, 9] },
  };

  const specs = {};

  /** Registers a friend. The cast says who it belongs to; the spec says only how it is drawn. */
  function define(id, spec) { specs[id] = { id, ...spec }; }
  const specOf = (x) => { const s = typeof x === 'string' ? specs[x] : x; if (!s) throw new Error(`no friend named "${x}"`); return s; };

  const EDGE = 4; // Units of shade left round a part that lies on its own color.
  const last = (list) => list[list.length - 1];

  /** The box round some outlines, as [left, top, right, bottom]. */
  const boxOf = (loops) => {
    const box = [1e9, 1e9, -1e9, -1e9];
    for (const loop of loops) for (const [x, y] of loop) {
      if (x < box[0]) box[0] = x;
      if (y < box[1]) box[1] = y;
      if (x > box[2]) box[2] = x;
      if (y > box[3]) box[3] = y;
    }
    return box;
  };
  const joined = (a, b) => (a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b);
  const meets = (a, b) => a[0] - EDGE < b[2] && b[0] < a[2] + EDGE && a[1] - EDGE < b[3] && b[1] < a[3] + EDGE;

  const lerpBall = (a, b, t) => ({ c: mix3(a.c, b.c, t), r: mix3(a.r, b.r, t) });
  const pairOf = (part) => ({ L: part && { ...part, ...part.L }, R: part && { ...part, ...part.R } });

  class Builder {
    constructor(spec, pose) {
      this.spec = spec;
      this.ink = PF.inks(spec.palette);
      this.items = [];
      this.layers = [];
      this.feeling = typeof pose.feel === 'object' ? pose.feel : face.FEELINGS[pose.feel || 'plain'];
      if (!this.feeling) throw new Error(`no feeling named "${pose.feel}"`);
      this.pose = pose;
      this.root = new Frame().child({ yaw: pose.yaw, pitch: pose.pitch, roll: pose.roll }, [0, 60, 0]);
      const t = pose.stand || 0, breath = pose.breath || 0, build = spec.body?.build || [1, 1, 1];
      this.joint = (name) => mix3(SIT[name], STAND[name], t);
      this.standing = t;
      this.bodyBall = lerpBall(SIT.body, STAND.body, t);
      this.bodyBall.r = this.bodyBall.r.map((r, i) => r * build[i] * (i === 1 ? 1 + breath * 0.012 : 1));
      this.bodyRef = { c: SIT.body.c, r: SIT.body.r.map((r, i) => r * build[i]) };
      const h = this.feeling.head || {}, own = pose.head || {};
      const angles = ['yaw', 'pitch', 'roll'].map((k) => (h[k] || 0) * (pose.strength ?? 1) + (own[k] || 0));
      const side = Math.sin((pose.yaw || 0) * (Math.PI / 180));
      this.headFrame = this.root.child({ yaw: angles[0] - LAG * side * Math.abs(side), pitch: angles[1], roll: angles[2] }, PIVOT, [0, -1.4 * breath, 0]);
      const rest = t < 0.5 ? 'sit' : 'stand';
      this.rest = t < 0.5 ? SIT : STAND;
      this.marks = {};
      for (const mark of [].concat(spec.marks || []).filter(({ when }) => !when || when === rest)) for (const on of [].concat(mark.on || 'head')) (this.marks[on] ||= []).push(mark);
    }

    // ---- Paint

    /** Starts a part: shapes that grow out of one another, and so show no edge between them. */
    part(name, key) {
      this.current = { name, key, colors: new Set(), outline: '', edge: null, box: null };
      this.layers.push(this.current);
    }

    /** Paints a region of the current part. A `solid` one is part of its outline; the rest lie within it. */
    fill(key, color, d, box, solid = false) {
      if (!d) return;
      const { current } = this;
      if (solid) { current.outline += d; current.box = joined(current.box, box); }
      current.colors.add(color);
      this.items.push({ key, color, part: current, box, fill: this.ink(color), d });
    }
    loops(key, color, loops, solid) { this.fill(key, color, loops.map(closedPath).join(''), boxOf(loops), solid); }
    raw(key, items) { for (const item of items) if (item.d) this.items.push({ key, ...item }); }

    /**
     * The edges of shade between neighbors of one color: under each part, on every lower part that
     * shows its color. Each edge follows straight after what it falls on, so markings stay clean above it.
     */
    contacts() {
      this.items = this.items.flatMap((item) => {
        if (!item.part || item.color.endsWith('Shade')) return [item];
        const over = this.layers.filter((up) => up !== item.part && up.key > item.key && up.outline && up.joins !== item.part.name && item.part.joins !== up.name && up.colors.has(item.color) && meets(up.box, item.box));
        const shade = this.ink(`${item.color}Shade`);
        return [item, ...over.map((up) => ({ key: item.key, order: item.order, fill: shade, line: shade, width: EDGE * 2, d: up.edge || up.outline, clip: item.d }))];
      });
    }

    /** A part's marks, painted straight after it. `side` is 1 or -1 for one of a pair. */
    decorate(name, key, side = 0) {
      const { ball, tube, cloth, lift = 0 } = this.parts[name] || {};
      const own = this.marks[name] || [], shared = side ? this.marks[name.slice(0, -1)] || [] : [];
      const each = (mark, flip) => {
        if (tube) {
          const points = tube.mark(mark, flip);
          if (points) this.loops(key, mark.fill, [points]);
        } else if (cloth) {
          this.loops(key, mark.fill, ball.clip(cloth.patch(mark, { flip, lift: 0.7 + (mark.lift || 0) })));
        } else if (mark.shape === 'line' || mark.shape === 'ring') {
          for (const run of ball.stroke(mark, { flip, lift: lift + (mark.lift || 0) })) {
            this.items.push({ key, line: this.ink(mark.fill), width: mark.width || 3, d: openPath(run) });
          }
        } else this.loops(key, mark.fill, ball.clip(ball.patch(mark, { flip, lift: lift + (mark.lift || 0) })));
      };
      for (const mark of own) { each(mark, false); if (mark.pair) each(mark, true); }
      for (const mark of shared) each(mark, side < 0);
    }

    /** A ball or a tube is a part of its own unless it `joins` the current one. */
    ball(name, key, color, frame, shape, side = 0, joins = false) {
      const ball = new Ball(frame, shape);
      if (!joins) this.part(name, key);
      this.parts[name] = { ball };
      if (color) this.loops(key, color, [ball.silhouette()], true);
      this.decorate(name, key, side);
      return ball;
    }

    tube(name, key, part, frame, points, radii, side = 0, joins = false) {
      const tube = new Tube(frame, points, radii), zones = part.zones || [];
      const paint = (z) => this.fill(key, z.fill, tube.zone(z), tube.box);
      this.parts[name] = { tube };
      if (!joins) this.part(name, key);
      if (tube.recedes) zones.filter((z) => (z.to ?? 1) >= 1).forEach(paint);
      this.fill(key, part.fill, tube.path(), tube.box, true);
      zones.filter((z) => !(tube.recedes && (z.to ?? 1) >= 1)).forEach(paint);
      this.decorate(name, key, side);
      return tube;
    }

    /** A lock grows out of what lies under it, so it shows its edge only from part way to its tip. */
    grown(tube) { this.current.edge = tube.path(Math.round(tube.n * 0.45)); }

    /** Hair, a ruff or a garment: a wrap of `ball`, with its trim under its edge and its far side behind. */
    wrap(name, key, part, ball, farKey) {
      const shape = { proud: part.proud ?? 5, skirt: part.skirt ?? 0.6, flare: part.flare ?? 0, spread: part.spread ?? 0, top: part.top ?? null };
      const region = (hem, top = shape.top) => ball.wrap({ ...shape, hem, top });
      const paint = (k, color, r, far) => this.loops(k, color, ball.clip(r, far), true);
      if (farKey !== null) {
        this.part(`${name} far`, farKey);
        paint(farKey, `${part.trim ? part.trim.fill : part.fill}Shade`, region(part.hem), true);
      }
      this.part(name, key);
      if (part.trim) {
        paint(key, part.trim.fill, region(part.hem));
        paint(key, part.fill, region(raised(part.hem, part.trim.width)));
      } else paint(key, part.fill, region(part.hem));
      for (const band of part.bands || []) paint(key, band.fill, region(band.to, band.from));
      this.parts[name] = { ball, cloth: region(part.hem) };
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
      this.items.forEach((item, i) => { item.order = i; });
      this.contacts();
      this.items.sort((a, b) => a.key - b.key || a.order - b.order);
      const ground = this.standing ? mix(SIT.ground, STAND.ground, this.standing) : SIT.ground;
      return { items: this.items.map(({ fill, line, width, d, clip }) => ({ fill, line, width, d, clip })), ground: spec.ground ?? ground };
    }

    body() {
      const { spec } = this, b = spec.body || {};
      const ball = this.ball('body', 0, b.fill || 'furShade', this.root, { ...this.bodyBall, ref: this.bodyRef });
      if (spec.coat) this.wrap('coat', 1, { top: null, proud: 4, skirt: 0.75, ...spec.coat }, ball, null);
    }

    limbs() {
      const { spec, root, feeling, pose } = this;
      const arms = pairOf(spec.arms || {}), legs = pairOf(spec.legs || {});
      const own = pose.arms || {};
      for (const [name, side] of [['L', 1], ['R', -1]]) {
        const at = (p) => [p[0] * side, p[1], p[2]];
        const arm = { fill: 'fur', r: [11, 12.5], ...arms[name] }, leg = { fill: 'fur', r: [16, 14.5], ...legs[name] };

        const wanted = own[name] || (feeling.arms && { to: feeling.arms, k: pose.strength ?? 1 });
        let elbow = this.joint('elbow'), hand = this.joint('hand');
        if (wanted) { const [e, h] = ARMS[wanted.to]; elbow = mix3(elbow, e, wanted.k); hand = mix3(hand, h, wanted.k); }
        const joints = [this.joint('shoulder'), elbow, hand].map(at);
        const z = turn(root.m, add(joints[1], joints[2]))[2] / 2;
        const lifted = hand[1] < 72 && z > 8;
        const key = lifted ? 160 : z > 0 ? 12 + z * 0.1 : -12 + z * 0.1;
        this.tube(`arm${name}`, key, arm, root, joints, arm.r, side);
        this.ball(`hand${name}`, key, arm.hand || (arm.zones ? last(arm.zones).fill : arm.fill), root, { c: joints[2], r: [13.2, 12.6, 13.2], ref: { c: at(this.rest.hand), r: [13.2, 12.6, 13.2] } }, side, true);

        const foot = lerpBall(SIT.foot, STAND.foot, this.standing);
        const walk = (pose.stride || 0) * side;
        const step = (p, k) => add(at(p), [0, -Math.max(0, walk) * 7 * k, walk * 15 * k]);
        const bones = [step(this.joint('hip'), 0), step(this.joint('knee'), 0.5), step(this.joint('ankle'), 1)];
        const c = step(foot.c, 1), lz = turn(root.m, c)[2];
        const legKey = this.standing > 0.5 ? -8 + lz * 0.1 : lz > 0 ? 9 + lz * 0.1 : -9 + lz * 0.1;
        this.tube(`leg${name}`, legKey, leg, root, bones, leg.r, side);
        this.ball(`foot${name}`, legKey, leg.foot || (leg.zones ? last(leg.zones).fill : leg.fill), root, { c, r: foot.r, ref: { c: at(this.rest.foot.c), r: this.rest.foot.r } }, side, true);
      }
    }

    tail() {
      if (this.spec.tail === null) return;
      const part = { kind: 'bushy', fill: 'fur', ...this.spec.tail }, shape = { ...TAILS[part.kind], ...part };
      const hip = this.joint('tail'), wag = rotation({ yaw: this.pose.wag || 0 });
      const points = shape.path.map((p) => add(hip, turn(wag, p)));
      const away = turn(this.root.m, [0, 0, -1])[2];
      const probe = new Tube(this.root, points, shape.r, 6);
      const key = probe.z * 1.5 + 55 * Math.max(-1, Math.min(1, away * 4 - 0.4));
      const tufts = (part.tufts || []).map((tuft) => {
        const t = tuft.t ?? 0.9, x = t * (points.length - 1), i = Math.min(points.length - 2, Math.floor(x));
        const base = mix3(points[i], points[i + 1], x - i), tip = add(base, tuft.to);
        return { tuft, tube: new Tube(this.root, [base, mix3(base, tip, 0.55), tip], [tuft.r || 9, (tuft.r || 9) * 0.62, 1.2], 5) };
      });
      const paint = ({ tuft, tube }) => this.fill(key, tuft.fill || part.fill, tube.path(), tube.box, true);
      this.part('tail', key);
      tufts.filter(({ tuft }) => !tuft.over).forEach(paint);
      this.tube('tail', key, { ...part, zones: shape.zones }, this.root, points, shape.r, 0, true);
      tufts.filter(({ tuft }) => tuft.over).forEach(paint);
    }

    neck() {
      const part = this.spec.neck;
      if (part.kind === 'roll') { // A thick roll of cloth, such as a hood lying down: its near half, round the neck.
        const { r = 11, at = [0, 62, 0], wide = [41, 35] } = part;
        const face = Math.atan2(this.root.m[2][0], this.root.m[2][2]);
        const points = Array.from({ length: 9 }, (_, i) => {
          const a = face + ((i / 8) - 0.5) * Math.PI * 1.12;
          return [at[0] + wide[0] * Math.sin(a), at[1] + (part.sag || 5) * Math.cos(a), at[2] + wide[1] * Math.cos(a)];
        });
        this.tube('neck', 30, part, this.root, points, [r * 0.8, r, r * 1.05, r, r * 0.8]);
        return;
      }
      const shape = { ...NECK, ...(part.r && { r: part.r }), ...(part.c && { c: part.c }) };
      const lift = this.bodyBall.r[1] - this.bodyRef.r[1];
      const ball = new Ball(this.root, { ...shape, c: add(shape.c, [0, lift * 0.1, 0]), ref: shape });
      this.wrap('neck', 30, { proud: 1, skirt: 1, flare: 3, spread: 0.32, ...part }, ball, -14);
    }

    head() {
      const { spec, feeling, pose, headFrame: frame } = this, k = pose.strength ?? 1;
      const shape = { ...HEAD, ...spec.head }, color = shape.fill || 'fur';
      const ball = new Ball(frame, shape);
      this.parts.head = { ball };
      const outward = (p) => dot(unit([0, 1, 2].map((i) => (p[i] - shape.c[i]) / shape.r[i] ** 2)), frame.view);
      const visible = (p) => outward(p) > 0;
      this.onHead = (p) => outward(p) > -0.2; // What sits on the crown, such as a hat, lies over it from every side.

      this.ears(frame, color, visible, (feeling.ears || 0) * k + (pose.ears || 0));
      this.part('head', 100);
      for (const tuft of spec.tufts || []) this.sprout(tuft, visible, { front: 103, behind: 95 }, color, true);
      this.loops(100, color, [ball.silhouette()], true);
      this.decorate('head', 104);
      const blush = spec.blush === undefined ? {} : spec.blush;
      if (blush) {
        const strength = 1 + ((feeling.blush || 1) - 1) * k, [w, h] = blush.size || [25, 13];
        const mark = { at: [54, 25], fill: 'blush', ...blush, size: [w * Math.sqrt(strength), h * Math.sqrt(strength)] };
        for (const flip of [false, true]) this.loops(105, mark.fill, ball.clip(ball.patch(mark, { flip })));
      }
      const eyes = pairOf(spec.eyes || {}), mode = k > 0.5 ? feeling.eyes : 'open';
      const look = [0, 1].map((i) => (feeling.look ? feeling.look[i] * k : 0) + (pose.look ? pose.look[i] : 0));
      if (spec.eyes !== null) {
        this.raw(106, face.eye(ball, eyes.L, 1, { mode, blink: pose.blink, look }, this.ink));
        this.raw(106, face.eye(ball, eyes.R, -1, { mode, blink: pose.blink, look }, this.ink));
      }
      if (k > 0.5) this.raw(106, face.mouth(ball, pose.mouth || feeling.mouth, spec.mouth || {}, this.ink));
      if (spec.hair) this.wrap('hair', 110, { proud: 6, flare: 4, skirt: 0.55, ...spec.hair }, ball, 88);
      for (const horn of spec.horns || []) this.sprout(horn, visible, { front: 114, behind: 92 }, color);
      if (feeling.mark && k > 0.8) this.raw(200, face.sign(feeling.mark, add(frame.at([0, -10, 0]), [114, -62, 0]).slice(0, 2)));
    }

    ears(frame, headColor, visible, droop) {
      if (!this.spec.ears) return;
      const pair = pairOf(this.spec.ears);
      for (const [name, side] of [['L', 1], ['R', -1]]) {
        const e = { at: [48, -58], tip: [66, -146], fill: `${headColor}Shade`, ...pair[name] };
        if (e.none) continue;
        const flip = ([x, y, z = -8]) => [x * side, y, z];
        const root = flip(e.at), axis = add(flip([...e.tip.slice(0, 2), e.tip[2] ?? -16]), root, -1);
        const sway = droop * side * (e.kind === 'pad' ? -0.3 : 1); // A hanging ear swings away from the face.
        const tip = add(root, turn(rotation({ roll: sway }), axis));
        const front = visible(root), key = front ? 107 : 90;
        if (e.kind === 'pad') { // A stuffed ear: a flattened ball hung from its root.
          const mid = mix3(root, tip, 0.5), long = Math.hypot(...axis) / 2, { thick = 15, w = 60, tilt = 0 } = e;
          const lean = Math.atan2(axis[0], axis[1]) * (180 / Math.PI);
          const hung = frame.child({ yaw: tilt * side, roll: -lean }, mid);
          const near = dot(unit([mid[0] / 84, 0, mid[2] / 74]), frame.view); // It hangs outside the head until it is well behind it.
          this.ball(`ear${name}`, near > -0.5 ? 112 : 90, e.fill, hung, { c: mid, r: [thick, long, w / 2] }, side);
          continue;
        }
        this.part(`ear${name}`, key);
        const ear = new Ear(frame, side, { ...e, root, tip });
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
          this.fill(key, tuft.fill || e.fill, point.path(), point.box, true);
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
        const tube = this.tube(part.name || 'sprout', key, { fill: color, ...part }, this.headFrame, points, part.r || [10, 7, 1.5], 0, joins);
        if (!joins) this.grown(tube);
        if (joinsHair) this.current.joins = 'hair'; // A lock of the same hair shows no edge on it.
      }
    }

    /**
     * Anything else, `on` the head or the body: a ball { at, r }, a tube { path, r }, a plate (an
     * outline { at, face, lean }) or a wrap of a named ball. Its root decides whether it lies over or behind.
     */
    extra(part) {
      const head = part.on === 'head', frame = head ? this.headFrame : this.root;
      const visible = (p) => (head ? this.onHead(p) : turn(this.root.m, add(p, [0, 0, part.z0 || 0]))[2] > 0);
      const keys = head ? { front: 116, behind: 89 } : { front: 24, behind: -16 };
      for (const side of part.pair ? [1, -1] : [1]) {
        const flip = ([x, y, z = 0]) => [x * side, y, z];
        const root = flip(part.at || (part.path && part.path[0]) || [0, 0, 0]);
        const key = part.key ?? (visible(root) ? keys.front : keys.behind) + (part.step || 0);
        const name = part.name ? part.name + (part.pair ? (side > 0 ? 'L' : 'R') : '') : 'extra';
        if (part.wrap) this.wrap(name, part.key ?? (head ? 116 : 2), part, this.parts[part.wrap].ball, null);
        else if (part.path) {
          const tube = this.tube(name, key, part, frame, part.path.map(flip), part.r, part.pair ? side : 0);
          if (head) this.grown(tube);
        } else if (part.r) {
          const tipped = part.tilt ? frame.child({ roll: part.tilt * side, pitch: part.lean || 0 }, root) : frame;
          this.ball(name, key, part.fill, tipped, { c: root, r: part.r }, part.pair ? side : 0);
        } else {
          this.part(name, key);
          this.loops(key, part.fill, [plate(frame, part, side < 0)], true);
          last(this.items).width = part.thick ?? 4;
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

  function figure(friend, pose = {}) {
    const spec = specOf(friend);
    return spec.kind === 'block' ? PF.block(spec, pose) : new Builder(spec, pose).build();
  }

  Object.assign(PF, { define, figure, specs, specOf, TAILS, ARMS, GROUND: { sit: SIT.ground, stand: STAND.ground } });
})(globalThis.PhyFriends);
