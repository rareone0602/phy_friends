/*!
 * phy_friends/turnaround: a friend turned through any angle, and tipped toward or away from the viewer.
 *
 * The core turns a friend a quarter at a time (PhyFriends.TURN): toward the viewer, side-on and away. A pose's `yaw`
 * (degrees, added to its quarter turn) and `pitch` (degrees, + tips its top toward the viewer) turn it through every
 * angle between, which this module draws as a free turn (PhyFriends.turnFor): an object that answers for the angle at
 * each place where a quarter turn decides something.
 *
 * Between the quarters, each part of a friend lies on a model of its head and body as two round volumes, each as deep
 * as the house draws it side-on (TURN.head, TURN.body), so that it turns as a solid thing does: a mark on the face
 * slides round the head and goes behind it at its edge, foreshortening as it goes, and an ear or a paw swings round on
 * a circle. Near each side-on view the parts bend into the house's own drawing of it (the cheats that read better
 * than the solid: one eye, the face brought forward), so that every quarter is drawn exactly as the core draws it,
 * and the turn passes through it without a jump. A part that changes its face as it turns turns through edge-on: a
 * paw as a card does, and an ear, a horn or a tail as a plush, round thing does, keeping most of its width there and
 * drawn symmetric, so that it turns over into its mirror image unseen.
 *
 * Loads as a classic script after phyfriends.js (PhyFriends.turnaround), or through require().
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./phyfriends.js'));
  else factory(root.PhyFriends);
})(typeof self !== 'undefined' ? self : this, function (PF) {
  'use strict';

  const C = PF.free.core, DEG = Math.PI / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const num = v => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 1000) / 1000);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

  // The numbers of a free turn. A front mark that goes behind the head past the side-on view leaves the house's
  // drawing of it over at least `exit` degrees, so that nothing the side-on view shows vanishes at once. An ear's
  // card turns `splay` degrees out from facing forward, so that the far one shows its back side-on, as the house
  // draws it. A part that points the other way in the next quarter turns through edge-on halfway there; from side-on
  // to behind, the near ear turns over at `over[0]` degrees round and the far one at `over[1]`, so that one of them
  // always shows its own shape. An ear, a horn
  // and a tail are plush, round things rather than cards: edge-on, one still shows `card` of its width (an ear or a
  // horn) or `tail` (a tail), and a paw or a foot `paw`; a tail straightens there, but one bent more than `coil`
  // degrees round keeps more of its curl, and a spiral (twice that) all of it. What lies behind the friend side-on and over it from behind
  // (the tail, what lies on its back) comes over it `behind` degrees past side-on, where the least of it lies over the
  // friend. Glasses ring the eyes and narrow with them, the near lens once the far eye is narrower than `glasses` of
  // its width, so that both are gone as the far one goes behind the head; a mark that faces forward on an ear is gone
  // once the ear shows less than `mark` of its inside; and anything else drawn only facing the viewer (soles) narrows to
  // nothing over `frontal` degrees.
  // A friend tipped toward the viewer (pitch, degrees) is drawn tipped at most `tip` degrees, approaching it softly:
  // it shortens up and down (by `squash` of what a solid would) about the middle of its figure, and its layers slide
  // by their depth (PhyFriends.DEPTH) as a nod slides them, `nod` of the head's height at most.
  const TIP = { tip: 50, squash: 0.4, nod: 0.45 };
  const TURNAROUND = { exit: 25, splay: 45, over: [120, 150], glasses: 0.4, mark: 0.3, frontal: 25, eyesOverHair: 60, hairUnder: 0.04, card: 0.65, paw: 0.5, tail: 0.6, coil: 150, behind: 2 };

  // ------------------------------------------------------------ The angle

  // Where a turn lies: f, the side it turns toward (1, the viewer's right, for 0 to 180 degrees; -1 beyond); a, how
  // far round from facing the viewer (0 to 180); its cosine and sine; and h, the house's share at that angle
  // (sin² a: all of it side-on, none facing the viewer or away).
  function frameOf(facing) {
    const th = ((facing % 360) + 360) % 360, f = th <= 180 ? 1 : -1, a = f > 0 ? th : 360 - th, r = a * DEG;
    return { th, f, a, c: Math.cos(r), s: Math.sin(r), h: Math.sin(r) ** 2, near: f > 0 ? 'L' : 'R', far: f > 0 ? 'R' : 'L' };
  }
  const sideOf = f => frameOf(f > 0 ? 90 : 270);

  // ------------------------------------------------------------ The model

  // A spec's model: its two volumes (the head, and the body at its standing height), each a stack of ellipses whose
  // half-width at height y is the outline's reach there (R) and whose depth is `k` of it; and the core's quarter
  // turns, which it is kept with (a change of TURN or of the figure makes new ones, and so a new model).
  const models = new WeakMap();
  function modelOf(spec) {
    const right = C.turnOf(spec, 90), left = C.turnOf(spec, 270), kept = models.get(spec);
    if (kept && kept.right === right && kept.left === left) return kept;
    const T = right.T, volume = (shape, k) => {
      const memo = new Map();
      const R = y => { const key = Math.round(y * 4); if (!memo.has(key)) memo.set(key, Math.max(0, C.reachAt(shape, key / 4))); return memo.get(key); };
      return { shape, k, R };
    };
    const leans = {};
    const model = {
      turns: new Map(), looks: new Map(), marks: headMarks(spec), height: C.extentOf(spec.head || {}),
      right, left, back: C.turnOf(spec, 180), T,
      head: volume(spec.head || {}, T.head), body: spec.body ? volume(C.bodyHeight(spec).body, T.body) : null,
      eye: C.eyesOf(spec), mop: !!spec.hair && C.isMop(spec, T),
      // The sides (-1, 1) a horn or an antler stands on.
      horns: new Set((spec.extras || []).filter(x => C.turnGroupOf(x) === 'ears').map(x => { const e = C.extentOf(x); return Math.sign(e.x0 + e.x1); })),
      earLean: (S, ear) => (S in leans ? leans[S] : (leans[S] = earLean(spec, S, ear))),
    };
    models.set(spec, model);
    return model;
  }
  // An ear's middle line (x = lean y, in its own space): through its root and the middle of what it is drawn as, its
  // outline and what rides it outside it (Terry's lobe), each by its size.
  function earLean(spec, S, ear) {
    const L = ear.length || 0, w = ear.width || 0;
    let area = w * L / 2, ax = area * (ear.lean || 0) / 3, ay = -area * L / 3;
    for (const x of spec.extras || []) {
      if (x.clip || (x.on !== 'ears' && x.on !== `ear${S}`) || C.turnGroupOf(x) === 'forward') continue;
      const e = C.extentOf(x), A = 0.7 * Math.max(0, (e.x1 - e.x0) * (e.y1 - e.y0));
      area += A; ax += A * (e.x0 + e.x1) / 2; ay += A * (e.y0 + e.y1) / 2;
    }
    return ay < -1e-6 ? ax / ay : 0;
  }

  // A plush card (an ear, a horn) between two keys, each a turn (phi) and a width (sigma, negative where it is
  // mirrored), at u, its width taken down by dip: its turn, which way it faces (sign), how wide its keys are there
  // (span), how much it faces the viewer (facing: 1 at a key, 0 edge-on) and how wide a round thing of that depth is
  // then (wide, never less than `depth`). It turns over into its mirror image edge-on, where it is symmetric.
  function plush(k0, k1, u, dip, depth) {
    const raw = lerp(k0.sigma, k1.sigma, u) * dip, span = lerp(Math.abs(k0.sigma), Math.abs(k1.sigma), u);
    const facing = span > 1e-9 ? clamp(Math.abs(raw) / span, 0, 1) : 1;
    return {
      phi: k0.phi + wrap(k1.phi - k0.phi) * u, sign: raw < 0 || (raw === 0 && k1.sigma < 0) ? -1 : 1, span, facing,
      wide: Math.sqrt(facing ** 2 + depth ** 2 * (1 - facing ** 2)),
    };
  }
  // Its matrix: as wide as it is, its middle line (x = lean y) swung round onto its root by how far it faces away (as
  // the middle of a round thing turning about its root is), then shortened along itself by ky and turned by phi.
  function plushMatrix(p, lean, ky = 1) {
    const s = p.sign * p.span, sh = (p.facing - p.wide) * lean, cs = Math.cos(p.phi), sn = Math.sin(p.phi);
    return [cs * s * p.wide, sn * s * p.wide, cs * s * sh - sn * ky, sn * s * sh + cs * ky];
  }
  // An ear's own outline as a plush card shows it: its two sides bent alike as it turns edge-on, so that it is
  // symmetric there, and its inside and its stripes narrowing and straightening as they go round out of sight.
  function earShape(ear, p) {
    const f = p.facing, b1 = ear.b1 ?? -12, b2 = ear.b2 ?? -12, mid = (b1 + b2) / 2, q = f / p.wide;
    const out = { b1: mid + (b1 - mid) * f, b2: mid + (b2 - mid) * f };
    if (ear.inner) out.inner = q < 0.03 ? null : { ...ear.inner, width: (ear.inner.width ?? ear.width) * q };
    if (ear.stripes) {
      out.stripes = ear.stripes.map(s => {
        const span = s.span && [(s.span[0] + s.span[1]) / 2, (s.span[1] - s.span[0]) / 2];
        return { ...s, a: (s.a || 0) * f, ...(span ? { span: [span[0] * f - span[1], span[0] * f + span[1]] } : {}) };
      });
    }
    return out;
  }

  // Where a point of a volume's surface (front-view x0 at height y; on its back for `back`) is at a frame: its x,
  // how far it is foreshortened along x there (k: 0 once it has gone behind), whether it shows, and the angle past
  // side-on at which it goes behind (hide). A point outside the volume's outline rides its edge, as a card would; a
  // hidden one rides the edge on the side `pin` (1, the edge its +x side turns toward; -1) or else the nearest.
  function surf(V, x0, y, fr, back = false, pin = 0) {
    const R = V ? V.R(y) : 0, { c, s, f } = fr;
    if (R < 1) return { x: x0 * c, k: Math.abs(c), shows: true, hide: 180 };
    const Rz = V.k * R, over = Math.abs(x0) > R ? (Math.abs(x0) - R) * Math.sign(x0) : 0;
    const u0 = Math.asin(clamp(x0 / R, -1, 1)), u = back ? Math.PI - u0 : u0;
    // The normal's toward-the-viewer part is A sin u + B cos u, which shows the point while u lies within a quarter
    // turn of d.
    const A = -f * s / R, B = c / Rz, d = Math.atan2(A, B), off = wrap(u - d), shows = Math.abs(off) < Math.PI / 2 - 1e-9;
    const at = v => R * Math.sin(v) * c + f * Rz * Math.cos(v) * s;
    const hide = Math.atan2(Math.cos(u) / Rz, f * Math.sin(u) / R) / DEG;
    // A hidden point rides the edge nearest it; a mark pins it to the edge it crosses instead (pinned).
    const limb = side => at(d + side * Math.PI / 2);
    if (!shows) return { x: limb(pin || Math.sign(off)) + over * c, k: 0, shows: false, hide, u, d, limb };
    const du = R * Math.cos(u) * c - f * Rz * Math.sin(u) * s, dx = R * Math.cos(u0) * (back ? -1 : 1);
    return { x: at(u) + over * c, k: Math.abs(dx) < 1e-6 ? Math.abs(c) : clamp(du / dx, 0, 3), shows: true, hide: hide < 0 ? hide + 360 : hide, u, d, limb };
  }
  // The two ends of a mark, its hidden ends on the edge it goes behind: the one the mark crosses from its shown end,
  // or, where it is hidden whole, the one nearest its middle, so that it never spans the volume from edge to edge.
  function pinned(a, b) {
    if (a.shows === b.shows && a.shows) return [a, b];
    if (a.u === undefined || b.u === undefined) return [a, b];
    // Along the mark, u runs from a's to b's without wrapping round (through the front, or through the back).
    if (a.shows !== b.shows) {
      const [vis, hid] = a.shows ? [a, b] : [b, a], fixed = { ...hid, x: hid.limb(Math.sign(hid.u - vis.u) || 1) };
      return a.shows ? [a, fixed] : [fixed, b];
    }
    const mid = (a.u + b.u) / 2, side = Math.sign(wrap(mid - a.d)) || 1;
    return [{ ...a, x: a.limb(side) }, { ...b, x: b.limb(side) }];
  }

  // The house's share of a front mark at a frame: h up to side-on, then less, so that it has left the house's drawing
  // TURNAROUND.exit degrees past it, on its way behind.
  function share(fr) {
    if (fr.a <= 90) return fr.h;
    return fr.h * (1 - smooth((fr.a - 90) / TURNAROUND.exit));
  }
  // A value of a point that the house draws side-on (house; undefined where it does not show it): the solid's, bent
  // toward the house's by its share, both at this frame and side-on.
  const bent = (solid, solidSide, house, w) => (house === undefined ? solid : solid + w * (house - solidSide));

  // A plane (x -> t + k x) through two points of a mark, from x0 to x1 on its own, x0' to x1' turned.
  function planeThrough(x0, x1, p0, p1) {
    const k = Math.abs(x1 - x0) < 1e-6 ? 1 : (p1 - p0) / (x1 - x0);
    return { t: p0 - k * x0, k };
  }
  const matrixOf = ({ t, k }) => `matrix(${num(k)} 0 0 1 ${num(t)} 0)`;
  // The plane that moves a mark from its layer's plane (on) onto its own (own).
  const relative = (own, on) => (Math.abs(on.k) < 1e-6 ? { t: 0, k: 1 } : { t: (own.t - on.t) / on.k, k: own.k / on.k });

  // A side patch may close off the drawing, with a straight edge beyond the clip. Only its inner contour is a
  // boundary on the surface. In profile we see its front edge, from behind its reflection. Join the two around
  // the near side instead of reversing a single plane through zero width, which would expose the closing edge.
  function sidePatch(x, e, V, fr, house, on) {
    if (!x.nodes || !x.clip || !e.side || !V) return null;
    const outer = e.side < 0 ? e.x0 : e.x1, radius = V.shape.rx;
    if (!(Math.abs(outer) > radius) || x.nodes.length < 4) return null;
    const nodes = PF.shapes.shapeNodes(x);
    const cut = nodes.findIndex((p, i) => p.x === outer && nodes[(i + 1) % nodes.length].x === outer);
    if (cut < 0) return null;
    const draw = (t, k, as = {}) => ({ show: true, under: !!x.under, move: matrixOf(relative({ t, k }, on)), as: { symBy: 0, ...as } });
    if (!house) {
      // On the far side the inner contour goes behind the outline. The outside stays past the clip.
      const sign = fr.a > 90 ? -1 : 1;
      return draw(sign * e.side * fr.s * radius, sign);
    }
    if (fr.a <= 90) return null;
    const edge = nodes.slice(cut + 1).concat(nodes.slice(0, cut + 1)).slice(1, -1);
    const u = fr.c ** 2, beyond = Math.abs(outer) + Math.max(...edge.map(p => Math.abs(p.x)));
    const front = edge.map(p => ({ ...p, x: house.at(p.x) + fr.f * beyond * u }));
    const rear = edge.map((p, i) => ({ ...p, x: -p.x - fr.f * beyond * (1 + fr.c), b: edge[i - 1]?.b || 0 })).reverse();
    // Bow the join around the cheek while both edges are in view. At either end the original cut is exact.
    const bow = 56 * u * (1 - u) * fr.f * Math.sign(edge[0].y - edge[edge.length - 1].y);
    front[front.length - 1].b = bow;
    rear[rear.length - 1].b = bow;
    return draw(0, 1, { round: 0, nodes: front.concat(rear) });
  }

  // A mark on a volume, from x0 to x1 at height y, turned: its plane, bent toward the house's (house, a plane, or
  // undefined where the house hides it), with the share it takes from the house.
  function markPlane(V, x0, x1, y, fr, side, house, back = false) {
    // A mark that reaches past the volume's outline (a face wider than the head at its height, as cheek tufts make it)
    // is placed by its part on the surface, and what reaches past rides with it.
    const R = V ? V.R(y) : 0;
    if (R >= 1 && x0 < R && x1 > -R) { x0 = Math.max(x0, -0.95 * R); x1 = Math.min(x1, 0.95 * R); }
    const [a, b] = pinned(surf(V, x0, y, fr, back), surf(V, x1, y, fr, back));
    let solid = planeThrough(x0, x1, a.x, b.x);
    // Past side-on, a mark on the front narrows into the edge it goes behind (its outer end), and has gone into it
    // `exit` degrees on, rather than lingering there as a sliver of itself until the friend faces away.
    const fade = !back && fr.a > 90 ? 1 - smooth((fr.a - 90) / TURNAROUND.exit) : 1;
    if (fade < 1) { const xa = Math.abs(a.x) > Math.abs(b.x) ? x0 : x1, at = solid.t + solid.k * xa, k = solid.k * fade; solid = { t: at - k * xa, k }; }
    if (!house) return { ...solid, shows: a.shows || b.shows, w: 0 };
    const [a90, b90] = pinned(surf(V, x0, y, side, back), surf(V, x1, y, side, back)), solidSide = planeThrough(x0, x1, a90.x, b90.x);
    const w = share(fr);
    return { t: bent(solid.t, solidSide.t, house.t, w), k: bent(solid.k, solidSide.k, house.k, w), shows: a.shows || b.shows || w > 0.02, w };
  }

  // ---------------------------------------------------------- A free turn

  function project(spec, facing, pitch, M) {
    const fr = frameOf(facing), { f, a, h } = fr, side = sideOf(f), turn = f > 0 ? M.right : M.left;
    const T = M.T, eye = M.eye, head = M.head, body = M.body;
    const inArcB = a > 90, wB = inArcB ? Math.cos(a * DEG) ** 2 : 0;  // Past side-on: the back's share.
    // The tip as drawn, softly held within TIP.tip; how far it shortens the figure (ky) and the ears (earK); the nod.
    const P = TIP.tip * Math.tanh((pitch || 0) / TIP.tip) * DEG, ky = 1 - TIP.squash * (1 - Math.cos(P));
    const nod = Math.sin(P) * TIP.nod * (M.height.y1 - M.height.y0), earK = Math.cos(P * 0.8);

    // The layers of the head and the body. A volume keeps its outline and is as wide as its depth turned shows it
    // (sqrt(cos² + k² sin²)), mirrored once it has turned past three quarters of the way round, as the back is.
    const volumeK = k => Math.sqrt(fr.c ** 2 + (k * fr.s) ** 2) * (a > 135 ? -1 : 1);
    const headPlane = { t: 0, k: volumeK(T.head) }, bodyPlane = { t: 0, k: volumeK(T.body) };
    // The face's patch and the face's own plane (where the blush's extras lie) are marks on the head.
    const faceShape = spec.face ? { cx: spec.face.cx || 0, cy: spec.face.cy || 0, rx: spec.face.rx ?? 50 } : null;
    const patch = faceShape ? markPlane(head, faceShape.cx - faceShape.rx, faceShape.cx + faceShape.rx, faceShape.cy, fr, side, turn.planes.patch) : null;
    const eyeSpan = eye ? eye.x + eye.w : 40, eyeY = eye ? eye.y : 0;
    const faceMark = markPlane(head, -eyeSpan, eyeSpan, eyeY, fr, side, turn.planes.face);
    const layers = { head: headPlane, body: bodyPlane, patch: patch || faceMark, face: faceMark };

    // A small front mark at (x, y) on the head (an eye, a cheek, the mouth): where it is and how far it is
    // foreshortened, bent toward where the house puts it side-on (houseX; undefined where it hides it), which keeps
    // its shape there.
    const spot = (x, y, houseX) => {
      const p = surf(head, x, y, fr), p90 = surf(head, x, y, side), w = houseX === undefined ? 0 : share(fr);
      const fade = 1 - smooth((a - 90) / TURNAROUND.exit);
      return { x: bent(p.x, p90.x, houseX, w), k: fade * bent(p.k, p90.k, houseX === undefined ? undefined : 1, w) };
    };
    const nearSide = x => Math.sign(x) === -f;

    // The ears: each a card on the head, its root swung round with the head and its face turned `splay` out from
    // forward, so that the far one turns edge-on and shows its back before side-on, and the near one after.
    const earKey = (ear, S, sideOn, back, twitch = 0) => {
      // As earPlace draws it: translate(x, y) rotate(-a) for the left ear, and rotate(a) scale(-1 1) for the right,
      // narrowed side-on; and from behind, mirrored, as the back is. Each is a turn (phi) of the card and its width
      // (sigma, negative where it is mirrored), which turn into each other as a card does.
      const d = S === 'L' ? 1 : -1;
      let angle = ear.angle, narrow = 1, x = d * ear.base[0];
      if (sideOn) {
        x = turn.planes.ears.at(d * ear.base[0]);
        angle = Math.abs(ear.angle) > 90 ? ear.angle : ear.angle * T.earTilt;
        narrow = T.earWidth;
      }
      const r = (S === 'L' ? -(angle + twitch) : angle + twitch) * DEG, m = S === 'L' ? 1 : -1;
      return back ? { phi: -r, sigma: -m * narrow, x: -x } : { phi: r, sigma: m * narrow, x };
    };
    // An ear's plush card at this frame, between the keys of the quarters either side: the far one turns edge-on
    // halfway to side-on (dip), where it begins to show its back, as the house draws it there. From side-on to behind,
    // each turns over at its own angle (TURNAROUND.over), its way between the keys bent (u to a power) to cross there.
    const earCard = (S, ear, twitch = 0) => {
      const k0 = earKey(ear, S, inArcB, false, twitch), k1 = inArcB ? earKey(ear, S, false, true, twitch) : earKey(ear, S, true, false, twitch);
      let u = inArcB ? wB : h;
      if (inArcB && k0.sigma * k1.sigma < 0 && u > 0 && u < 1) {
        const cross = Math.abs(k0.sigma) / (Math.abs(k0.sigma) + Math.abs(k1.sigma)), at = Math.cos(TURNAROUND.over[S === fr.near ? 0 : 1] * DEG) ** 2;
        u **= Math.log(cross) / Math.log(at);
      }
      return plush(k0, k1, u, S === fr.far && !inArcB ? Math.abs(Math.cos(2 * a * DEG)) : 1, TURNAROUND.card);
    };
    const earOf = S => { const ears = C.earsOf(spec); return ears && (S === 'R' ? { ...ears, ...(ears.right || {}) } : ears); };

    // The figure: the limbs of the front view and of the side-on one (or, past side-on, of the side-on one and the
    // back's, which is the front's mirrored), mixed number by number; and each limb's swing, which way a pose swings it
    // on the page, changing over halfway, where the limb is drawn in toward its root as one pointing at the viewer is.
    const mirrorFigure = fig => {
      if (M.mirror) return M.mirror;
      const out = JSON.parse(JSON.stringify(fig));
      for (const S of ['L', 'R']) {
        const arm = out.arms[S], leg = out.legs[S];
        arm.shoulder[0] = -arm.shoulder[0]; arm.angle = -(arm.angle || 0);
        leg.hip[0] = -leg.hip[0]; leg.spread = -(leg.spread || 0);
        const sa = out.seat.arms[S], sl = out.seat.legs[S];
        if (sa && sa.shoulder) sa.shoulder[0] = -sa.shoulder[0];
        if (sa && sa.angle !== undefined) sa.angle = -sa.angle;
        if (sl && sl.spread !== undefined) sl.spread = -sl.spread;
        if (out.seat.paw[S]) out.seat.paw[S].cx = -out.seat.paw[S].cx;
        if (out.seat.foot[S]) out.seat.foot[S].cx = -out.seat.foot[S].cx;
      }
      M.mirror = out;
      return out;
    };
    const mixed = (A, B, u) => {
      if (Array.isArray(A)) return A.map((v, i) => mixed(v, B[i], u));
      if (typeof A === 'number') return typeof B === 'number' ? lerp(A, B, u) : A;
      if (A && typeof A === 'object') {
        const out = {};
        for (const k in A) out[k] = k in B ? mixed(A[k], B[k], u) : A[k];
        for (const k in B) if (!(k in out)) out[k] = B[k];
        return out;
      }
      return u < 0.5 ? A : B;
    };
    const figures = new WeakMap();
    function figure(stand) {
      if (figures.has(stand)) return figures.get(stand);
      const sideFig = C.turnedFigure(stand, turn), { forward, ...sideOwn } = sideFig;
      const fig = inArcB ? mixed(sideOwn, mirrorFigure(stand), wB) : mixed(stand, sideOwn, h);
      const swing = {}, squeeze = {}, mirror = {};
      for (const [S, d] of [['L', 1], ['R', -1]]) {
        const w0 = d, w90 = -f, w180 = -d, [from, to, u] = inArcB ? [w90, w180, (a - 90) / 90] : [w0, w90, a / 90];
        swing[S] = u < 0.5 ? from : to;
        squeeze[`arm${S}`] = from === to ? 1 : Math.abs(Math.cos(Math.PI * u));
        // The paw and the foot keep their own mirror side-on, and are mirrored from behind: they turn edge-on on the way.
        const m0 = d, m180 = -d;
        const m = inArcB ? lerp(m0, m180, wB) : m0;
        mirror[`paw${S}`] = mirror[`foot${S}`] = Math.abs(m) >= TURNAROUND.paw ? m : (m < 0 ? -1 : 1) * TURNAROUND.paw;
      }
      const out = { ...stand, ...fig, lift: stand.lift, ground: stand.ground, tuck: stand.tuck, swing, squeeze, mirror };
      delete out.forward;
      figures.set(stand, out);
      return out;
    }

    // The order of the head's layers: the ears behind the head (the far one first) or over it, the hair under the head
    // from behind, then the head, the face and what lies on it, and the hair; the near eye over the hair side-on.
    // Which way the tail points (its sign) and how far it is foreshortened: it points the other way where the next
    // quarter has it, turning through edge-on halfway there.
    const tailFlip = bx => {
      const o0 = bx < 0 ? -1 : 1, o90 = -f, o180 = -o0, [from, to, u] = inArcB ? [o90, o180, (a - 90) / 90] : [o0, o90, a / 90];
      return from === to ? from : from * Math.cos(Math.PI * u);
    };
    const hairMode = !spec.hair ? 'over' : M.mop || !inArcB || M.back.hair === 'over' ? 'over' : hairUnderNow() ? 'under' : 'over';
    function hairUnderNow() {
      // A forelock or a crest goes under the head, as the house draws it from behind, once its middle, where it lies on
      // the head (no higher than a quarter of the way down from the crown), has gone round behind the head.
      if (a < 90 + TURNAROUND.exit) return false;
      const e = C.extentOf(spec.hair), hd = C.extentOf(spec.head || {}), y = Math.max((e.y0 + e.y1) / 2, hd.y0 + 0.25 * (hd.y1 - hd.y0));
      return !surf(head, (e.x0 + e.x1) / 2, y, fr).shows;
    }
    // An ear drawn over the head facing the viewer goes behind it once its root has swung round past the head's edge
    // on the far side, and comes back over it from behind; the near one stays over it.
    const earOver = (S, over) => {
      if (!over) return false;
      if (S === fr.near) return true;
      return a < 45 || a > 150;
    };

    // Three quarters of the way round, where the volumes turn over into the back's mirror image, their outlines (and
    // a mop's) are drawn symmetric, so that the mirroring does not show; they come back to their own over `exit`.
    const symBy = 1 - smooth(Math.abs(a - 135) / TURNAROUND.exit);
    // Where a point of the hair goes, and how much of the house's side-on drawing it takes there.
    const hairShare = M.mop && !inArcB ? h : hairMode === 'under' ? 0 : share(fr);
    function hairX(x, y) {
      if (!a) return x;  // A point on the near rim is still on its own side at zero.
      if (M.mop) {
        // A mop is a cap on the head, as wide as the head turned.
        return bent(x * headPlane.k, x * T.head, turn.hairAt(y, x).at(x), hairShare);
      }
      // A forelock gone under the head turns on round it, to the back's place (the front's mirrored).
      if (hairMode === 'under') return rootX(x, y, fr, false, head);
      // A point of the hair gone behind the head waits at its edge toward the far side, where the rest of it went.
      const p = surf(head, x, y, fr, false, f), p90 = surf(head, x, y, side, false, f);
      return bent(p.x, p90.x, turn.hairAt(y, x).at(x), hairShare);
    }

    return {
      free: true, f, near: fr.near, far: fr.far, T, yaw: fr.th, angle: a,
      quarter: null, back: false,
      // The trim of the head's tufts in front, the tail over everything from behind, and the props behind the friend.
      symBy, hairSym: M.mop,
      trimBy: h, tailOver: a > 90 + TURNAROUND.behind, propsBehind: a > 90, hairMode,
      planes: {
        head: { t: 0, k: Math.abs(headPlane.k) }, body: { t: 0, k: Math.abs(bodyPlane.k) },
        patch: { t: layers.patch.t, k: Math.max(0.05, Math.abs(layers.patch.k)) }, face: { t: faceMark.t, k: Math.max(0.05, Math.abs(faceMark.k)) },
      },
      layer: name => (layers[name] ? matrixOf(layers[name]) : ''),
      shows: name => !layers[name] || (layers[name].shows !== false && Math.abs(layers[name].k) > 0.02),

      eye(x) {
        if (!eye) return { x, k: 1 };
        return spot(x, eye.y, nearSide(x) ? turn.planes.face.at(x) : undefined);
      },
      eyeShows(S) { return !eye || this.eye(S === 'L' ? -eye.x : eye.x).k > 0.04; },
      cheek(x) { return spot(x, spec.blush ? spec.blush.y : 0, nearSide(x) ? turn.cheek(x) : undefined).x; },
      cheekK(x) { return spot(x, spec.blush ? spec.blush.y : 0, nearSide(x) ? turn.cheek(x) : undefined).k; },
      cheekShows(S) { const bx = spec.blush ? spec.blush.x : 0; return this.cheekK(S === 'L' ? -bx : bx) > 0.04; },
      mouth(m) {
        const mx = m.x || 0, my = m.y ?? 22, p = spot(mx, my, turn.planes.face.at(mx));
        if (p.k < 0.04) return null;
        return `translate(${num(p.x)} ${num(my)}) scale(${num(p.k)} 1) translate(${num(-mx)} ${num(-my)})`;
      },
      chin() { return inArcB && a > 95 ? matrixOf({ t: 0, k: Math.cos(a * DEG) }) : null; },

      hair: hairX,
      // Whether the hair, placed point by point, is drawn mirrored (so that the bends of its outline turn the other way).
      hairFlip() {
        if (!spec.hair) return false;
        if (M.mop) return headPlane.k < 0;
        const e = C.extentOf(spec.hair), mid = (e.y0 + e.y1) / 2;
        return hairMode === 'under' && hairX(e.x1, mid) < hairX(e.x0, mid);
      },
      hairCenter() { return hairX(spec.hair.cx || 0, spec.hair.cy || 0); },

      ear(S, ear) {
        // The card turns from one quarter's drawing to the next's, through edge-on where they face opposite ways, and
        // shows its back past there; its root swings round on the head (on its surface, or behind it for an ear drawn
        // behind the head), bent toward the house's side-on place.
        const d = S === 'L' ? 1 : -1, bx = d * ear.base[0], by = ear.base[1];
        const sideKey = earKey(ear, S, true, false), p = earCard(S, ear), lean = M.earLean(S, ear);
        const x = bent(rootX(bx, by, fr, !ear.over, head), rootX(bx, by, side, !ear.over, head), sideKey.x, h);
        const flipped = inArcB && p.sign !== Math.sign(sideKey.sigma);
        return {
          ...ear, ...(p.facing < 1 - 1e-9 ? earShape(ear, p) : {}), back: S === fr.far ? a > 45 : flipped, over: earOver(S, ear.over),
          place: twitch => `matrix(${plushMatrix(twitch ? earCard(S, ear, twitch) : p, lean, earK).map(num).join(' ')} ${num(x)} ${num(by)})`,
        };
      },
      earBack(S) { const ear = earOf(S); return !!ear && this.ear(S, ear).back; },

      extra(x, layer, group, mark) {
        const under = !!x.under, planed = layer === 'base' || layer === 'hair' || layer === 'face' || layer === 'blush' || layer === 'body' || layer === 'scarf';
        if (group === 'frontal') return this.frontal(x, layer, under);
        if (!planed) {
          // On the ears, the paws, the feet, the tail or the ground: it rides its part, but a mark that faces forward
          // shows only on an ear that shows its inside, narrowing about its middle as the ear turns it out of sight.
          if (group === 'forward' && /^ear[LR]$/.test(layer)) {
            const S = layer.slice(-1), p = earCard(S, earOf(S)), q = clamp((p.facing / p.wide - TURNAROUND.mark) / (1 - TURNAROUND.mark), 0, 1);
            if (this.earBack(S) || q < 0.03) return { show: false };
            const e = C.extentOf(x), c = (e.x0 + e.x1) / 2;
            return { show: true, under, move: q < 1 - 1e-9 ? matrixOf({ t: c * (1 - q), k: q }) : '' };
          }
          return { show: true, under, move: '' };
        }
        const onLayer = layer === 'base' ? headPlane : layer === 'body' || layer === 'scarf' ? bodyPlane : layer === 'blush' ? faceMark : layer === 'face' ? layers.patch : null;
        const V = layer === 'body' || layer === 'scarf' ? body : head;
        const e = mark ? mark.extent : C.extentOf(x), houseOwn = mark ? mark[f] : C.extraPlane(spec, turn, x, layer, group);
        const housePlane = houseOwn === C.HIDDEN ? undefined : houseOwn || turn.planes[C.LAYER_PLANES[layer]] || { t: 0, k: 1 };
        let own, as;
        if (group === 'sides' && onLayer) {
          const patch = sidePatch(x, e, V, fr, housePlane, onLayer);
          if (patch) return patch;
          as = { symBy: 0 };
        }
        const backMark = group === 'back';
        if (group === 'ears') return this.horn(x, e, housePlane, layer === 'hair' ? { t: 0, k: 1 } : onLayer || { t: 0, k: 1 }, under);
        if (layer === 'hair') {
          // On the hair: where the hair's own points go. A mark there that faces forward (brows, a crest's front) goes
          // behind the head as the face does.
          // Side-on, it lies where the house puts it (keeping at least part of its width), which the hair's own points
          // are bent toward as the hair is.
          const solid = planeThrough(e.x0, e.x1, hairX(e.x0, e.y), hairX(e.x1, e.y));
          const at90 = planeThrough(e.x0, e.x1, turn.hairAt(e.y, e.x0).at(e.x0), turn.hairAt(e.y, e.x1).at(e.x1));
          // One that the house hides side-on (a lock on the far side) narrows to nothing about its middle on the way.
          const fix = housePlane && hairShare > 0 ? { t: (housePlane.t - at90.t) * hairShare, k: (housePlane.k - at90.k) * hairShare } : { t: 0, k: 0 };
          const forward = group === 'face' || group === 'front' || group === 'forward';
          const shows = !forward || surf(head, e.x0, e.y, fr).shows || surf(head, e.x1, e.y, fr).shows || share(fr) > 0.02;
          own = { t: solid.t + fix.t, k: solid.k + fix.k, shows };
          // On a mop, which turns over into its mirror image three quarters of the way round, it turns over unseen: one
          // across the middle (a cap) is drawn symmetric there, as the mop is, and one to one side narrows to nothing.
          const across = e.x0 < 0 && e.x1 > 0 && Math.min(-e.x0, e.x1) > 0.2 * (e.x1 - e.x0);
          if (M.mop && across && symBy > 0) as = symmetricAs(x, symBy, 0);
          // Forward marks above the crown have no surface normal to take them out of view.
          const fade = forward ? 1 - smooth((a - 90) / TURNAROUND.exit) : 1;
          const narrow = fade * (!housePlane && hairShare > 0 ? 1 - hairShare : 1) * (M.mop && !across ? 1 - symBy : 1);
          if (narrow < 1) {
            const c = (e.x0 + e.x1) / 2, at = own.t + own.k * c, k = own.k * narrow;
            own = { t: at - k * c, k, shows };
          }
        } else if (!group && e.x0 < 0 && e.x1 > 0) {
          // A mark that rides its part across the middle (a neck, a ruff round the cheeks) turns with the part itself.
          return { show: true, under, move: '' };
        } else if (backMark && outside(V, e)) {
          // What lies on the back but reaches wholly past the outline (a wing) is a card through the volume's middle:
          // behind its part facing the viewer, then over it from behind, the far one once it has come round to the edge.
          const p90 = housePlane, solid = { t: 0, k: fr.c }, k0 = { t: 0, k: 0 };
          own = p90 ? { t: bent(solid.t, k0.t, p90.t, h), k: bent(solid.k, k0.k, p90.k, h) } : solid;
          const nearMark = Math.sign(e.x0 + e.x1) === -f, over = inArcB && (nearMark || a > 180 - TURNAROUND.exit / 2);
          if (Math.abs(own.k) < 0.02) return { show: false };
          const move = relative(own, onLayer || { t: 0, k: 1 });
          return { show: true, under: over ? false : under, lit: over, move: matrixOf(move) };
        } else if (backMark) {
          // What lies on the back is a mark on the volume's back, over its part once it has come a little past side-on
          // and any of it shows; until then it lies where the view facing the viewer has it (under its part, or over
          // it), on its way to the house's side-on place.
          own = markPlane(V, e.x0, e.x1, e.y, fr, side, housePlane, true);
          if (!own.shows || a < 90 + TURNAROUND.behind) {
            if (a >= 90 + TURNAROUND.behind) return { show: false };
            const p90 = housePlane || { t: 0, k: 1 }, card = { t: lerp(0, p90.t, h), k: lerp(1, p90.k, h) }, move = relative(card, onLayer || { t: 0, k: 1 });
            return { show: true, under, move: matrixOf(move) };
          }
        } else {
          // A mark on one side (an eye patch) wraps round it: from behind, the house draws it on the back, as the
          // front's mirror, so past side-on it lies on the volume's back.
          const wraps = inArcB && (group === 'sides' || !group);
          own = markPlane(V, e.x0, e.x1, e.y, fr, side, housePlane, wraps);
        }
        if (!own.shows || Math.abs(own.k) < 0.02) return { show: false };
        const on = layer === 'hair' ? { t: 0, k: 1 } : onLayer || { t: 0, k: 1 };
        const move = relative(own, on);
        return { show: true, under: backMark ? false : under, lit: backMark, move: Math.abs(move.t) < 1e-6 && Math.abs(move.k - 1) < 1e-6 ? '' : matrixOf(move), ...(as ? { as } : {}) };
      },
      horn(x, e, housePlane, on, under) {
        // A horn or an antler stands on the head as an ear does, a plush card on its root: the root swings round with
        // the head, bent toward the house's side-on place, and the card turns through edge-on, drawn symmetric about its
        // middle there: the near one between side-on and behind, the far one on its way to side-on, as the far ear
        // does, so that side-on it is the near one's twin, standing where the near one stands, behind it and the head,
        // where the house leaves it out. A far one without a twin to stand behind sinks behind the head instead.
        const c = (e.x0 + e.x1) / 2, yr = e.y1, S = c < 0 ? 'L' : 'R', far = S === fr.far, k90 = housePlane ? housePlane.k : T.earWidth;
        const twin = far && M.horns.has(-Math.sign(c)), side90 = { phi: 0, sigma: twin ? -k90 : k90 };
        const p = plush(inArcB ? side90 : { phi: 0, sigma: 1 }, inArcB ? { phi: 0, sigma: -1 } : side90, inArcB ? wB : h, 1, TURNAROUND.card);
        const X = bent(rootX(c, yr, fr, false, head), rootX(c, yr, side, false, head), turn.planes.ears.at(twin ? -c : c), h), k = p.sign * p.span * p.wide;
        const sink = far && !twin ? smooth(1 - Math.abs(a - 90) / TURNAROUND.exit) * (e.y1 - e.y0 + 2) : 0;
        if (sink >= e.y1 - e.y0 + 1) return { show: false };
        const move = `matrix(${num(k / on.k)} 0 0 1 ${num((X - k * c - on.t) / on.k)} ${num(sink)})`;
        return { show: true, under: under || (far && a > 45 && a < 150), move, ...(p.facing < 1 - 1e-9 ? { as: symmetricAs(x, 1 - p.facing, c) } : {}) };
      },
      frontal(x, layer, under) {
        // Glasses ring the eyes: each lens and what reaches out from it rides its eye and narrows with it, the far one
        // into the edge of the head; the near one narrows about its middle once the far eye is narrow, and the bridge
        // draws in toward it, so that they are gone together. The far arm, beyond its lens, goes round behind the head,
        // drawn in toward the lens over `frontal` degrees. Anything else drawn only facing the viewer (soles) narrows
        // about its middle on the way to side-on. The house draws neither side-on or from behind.
        if (inArcB) return { show: false };
        const e = C.extentOf(x), onLayer = layer === 'base' ? headPlane : layer === 'blush' ? faceMark : layer === 'face' ? layers.patch : null;
        if (!eye || !onLayer) {
          const q = 1 - smooth(a / TURNAROUND.frontal), c = (e.x0 + e.x1) / 2;
          return q < 0.03 ? { show: false } : { show: true, under, move: q < 1 - 1e-9 ? matrixOf({ t: c * (1 - q), k: q }) : '' };
        }
        const xf = f * eye.x, xn = -xf, F = this.eye(xf), N = this.eye(xn), g = smooth((F.k - 0.04) / (TURNAROUND.glasses - 0.04));
        if (F.k < 0.04) return { show: false };
        const lens = xs => (Math.sign(xs) === Math.sign(xf) ? v => F.x + F.k * (v - xf) : v => N.x + N.k * g * (v - xn));
        let own;
        if (e.x0 < 0 && e.x1 > 0) {
          // The bridge: its near end on the near lens, its far end on the far one, drawn in toward the near end.
          const [vn, vf] = Math.sign(e.x0) === Math.sign(xn) ? [e.x0, e.x1] : [e.x1, e.x0], pn = lens(vn)(vn), pf = lens(vf)(vf);
          own = planeThrough(vn, vf, pn, pn + g * (pf - pn));
        } else {
          const c = (e.x0 + e.x1) / 2, m = lens(c), farArm = Math.sign(c) === Math.sign(xf) && Math.abs(c) > eye.x + eye.w;
          const root = Math.abs(e.x0) < Math.abs(e.x1) ? e.x0 : e.x1, tip = root === e.x0 ? e.x1 : e.x0;
          own = farArm ? planeThrough(root, tip, m(root), m(root) + (m(tip) - m(root)) * (1 - smooth(a / TURNAROUND.frontal))) : planeThrough(e.x0, e.x1, m(e.x0), m(e.x1));
        }
        if (Math.abs(own.k) < 0.02) return { show: false };
        return { show: true, under, move: matrixOf(relative(own, onLayer)) };
      },

      figure,
      armSlots(over, up) {
        // The far arm goes behind the body a little way round, where little of it lies over the body, and the arms are
        // drawn far one first from there; standing, from behind, both hang beside the body (over it, under the head):
        // the near one a little past side-on, the far one once it has come round from behind the body to its edge.
        const far = `arm${fr.far}`, near = `arm${fr.near}`, early = a < TURNAROUND.exit / 2;
        const behind = new Set(over.has(far) || early ? [] : [far]), beside = new Set();
        if (inArcB) {
          if (up > 0) {
            behind.clear();
            if (a > 90 + TURNAROUND.exit / 2) beside.add(near);
            if (!over.has(far)) (a > 180 - TURNAROUND.exit / 2 ? beside : behind).add(far);
          } else if (a > 90 + TURNAROUND.exit && !over.has(near)) behind.add(near);
        }
        return { behind, beside, arms: early ? ['armL', 'armR'] : [far, near] };
      },
      legs: () => (a < TURNAROUND.exit / 2 ? ['legL', 'legR'] : [`leg${fr.far}`, `leg${fr.near}`]),
      footFront: n => (n === `leg${fr.near}` ? a < 90 + TURNAROUND.exit : a < 30),
      tail(tail) {
        // The root swings round the body and bends toward the house's side-on and back places; the tail points the
        // other way where the next quarter has it, turning through edge-on halfway there.
        const [bx, by] = tail.base, x90 = -f * T.tailRoot * T.body * C.reachAt(C.bodyHeight(spec).body, by);
        const x3 = rootX(bx, by, fr, true, body), x3side = rootX(bx, by, side, true, body), x180 = -bx * T.tail, x3back = rootX(bx, by, frameOf(180), true, body);
        const wBack = inArcB ? wB : 0;
        const x = x3 + h * (x90 - x3side) + wBack * (x180 - x3back);
        const flip = tailFlip(bx), out = flip < 0 ? -1 : 1, facing = Math.abs(flip);
        if (facing >= 1 - 1e-9) return { ...tail, base: [x, by], flip: out };
        // Turning, it is plush, a round thing, straightened as it turns edge-on (tailShape): one that stands up keeps
        // `tail` of its width there, its middle swung round over its root (as an ear's is, plush); one that lies along
        // the ground points at the viewer there, drawn in toward its root until it is as long as it is wide, and over
        // it; and one between, between the two. One that turns edge-on over the friend, from behind, draws in toward its
        // root as one lying along the ground does, a round tuft rather than a stroke across the back.
        const wide = Math.sqrt(facing ** 2 + TURNAROUND.tail ** 2 * (1 - facing ** 2)), mid = tailMiddle(this.tailShape(tail));
        const least = clamp((tail.width || 0) / Math.max(1, tail.length || 0), 0.25, 1), long = Math.sqrt(facing ** 2 + least ** 2 * (1 - facing ** 2));
        // Over the friend, it draws in until it is as long as it is wide edge-on (`tail` of its width).
        const over = a > 90 + TURNAROUND.behind, tuft = clamp(TURNAROUND.tail * (tail.width || 0) / Math.max(1, tail.length || 0), 0.25, 1);
        const short = Math.sqrt(facing ** 2 + tuft ** 2 * (1 - facing ** 2));
        return {
          ...tail, base: [x, by], flip: out * wide,
          place: wag => {
            // In front of the back the tuft pivots upright as it points at us. Its axis and its tip then cross
            // together, instead of the angle reversing while the tuft still leans to one side.
            const angle = (tail.angle || 0) + (wag || 0);
            if (over) return `translate(${num(x)} ${num(by)}) rotate(${num(angle * flip)}) matrix(${num(out * wide)} 0 0 1 0 0) scale(1 ${num(short)})`;
            const r = out * angle * DEG, turned = (u, v) => [u * Math.cos(r) - v * Math.sin(r), u * Math.sin(r) + v * Math.cos(r)];
            const [sx, sy] = turned(out * mid[0], mid[1]), lies = sx * sx / (sx * sx + sy * sy + 1e-9), k = lerp(1, long, lies);
            const [ax, ay] = turned(out * mid[0], mid[1] * k), w = lerp(wide, 1, lies);
            // Its middle (ax, ay) goes to facing ax: by a shear about its root as it stands up, and by sliding over it.
            const shear = ay < -1 ? (1 - lies) * (facing - w) * clamp(ax / ay, -1.5, 1.5) : 0, slide = (facing - w) * ax - shear * ay;
            return `translate(${num(x)} ${num(by)}) matrix(${num(w)} 0 ${num(shear)} 1 ${num(slide)} 0) rotate(${num(r / DEG)})${out < 0 ? ' scale(-1 1)' : ''}${k < 1 - 1e-9 ? ` scale(1 ${num(k)})` : ''}`;
          },
        };
      },
      // The tail's own shape: its curl and its bend straighten as it turns edge-on, where it turns over into its mirror
      // image, so that it does so unseen; but a spiral keeps its curl (TURNAROUND.coil), rather than unrolling into a
      // stick.
      tailShape(tail) {
        const facing = Math.abs(tailFlip(tail.base[0]));
        if (facing >= 1 - 1e-9) return tail;
        const by = lerp(facing, 1, clamp(Math.abs(tail.bend || 0) / TURNAROUND.coil - 1, 0, 1));
        return { ...tail, curl: (tail.curl || 0) * by, bend: (tail.bend || 0) * by };
      },
      headOrder(isOver) {
        const ears = [fr.far, fr.near].map(S => ({ k: `ear${S}`, over: earOver(S, isOver(S)) }));
        const hairUnder = hairMode === 'under' ? ['hair'] : [], hairOver = hairUnder.length ? [] : ['hair'];
        const eyesLate = a > TURNAROUND.eyesOverHair;
        return [...ears.filter(e => !e.over).map(e => e.k), ...hairUnder, 'base', 'earLfront', 'earRfront', ...ears.filter(e => e.over).map(e => e.k),
          'face', 'blush', ...(eyesLate ? [] : ['eyes']), 'mouth', ...hairOver, ...(eyesLate ? ['eyes'] : [])];
      },
      pitch: P / DEG, nod,
      root: cy => (Math.abs(ky - 1) < 1e-6 ? '' : `translate(0 ${num(cy)}) scale(1 ${num(ky)}) translate(0 ${num(-cy)})`),
    };
  }

  // An extra drawn part of the way (by) to symmetric about x = c: an outline point by point (symmetric), an ellipse by
  // coming upright onto that line.
  function symmetricAs(x, by, c) {
    if (x.kind === 'ellipse') return { cx: lerp(x.cx || 0, c, by), rot: (x.rot || 0) * (1 - by) };
    return x.polys ? null : { symBy: by, symAt: c };
  }

  // The middle of a tail, in its own space: its spine (as the core bends it) weighed by its width along it.
  function tailMiddle(tail) {
    const L = tail.length || 0, taper = tail.taper ?? 0.3, root = tail.root ?? 0.8, curl = tail.curl || 0, bend = (tail.bend || 0) * DEG, N = 40;
    let x = 0, y = 0, mx = 0, my = 0, total = 0;
    for (let i = 1; i <= N; i++) {
      const u = (i - 0.5) / N, t = bend * u * u, w = Math.max(0.05, 1 - taper * u * u) * Math.max(0.05, 1 - root * (1 - u) ** 2);
      x += Math.sin(t) * L / N; y -= Math.cos(t) * L / N;
      mx += w * (x + curl * u * u); my += w * y; total += w;
    }
    return total ? [mx / total, my / total] : [0, -L / 2];
  }

  // Whether a mark (its extent) lies wholly past a volume's outline at its height, on one side.
  const outside = (V, e) => { const R = V ? V.R(e.y) : 0; return R >= 1 && (e.x0 >= 0.95 * R || e.x1 <= -0.95 * R); };

  // Where a root on a volume's surface at (x0, y) lies at a frame, swung round with it without being hidden: on its
  // front, or its back for `back`, or riding the edge of the outline beyond it.
  function rootX(x0, y, fr, back, V) {
    const R = V ? V.R(y) : 0;
    if (!V || R < 1) return x0 * fr.c;
    const Rz = V.k * R, u0 = Math.asin(clamp(x0 / R, -1, 1)), u = back ? Math.PI - u0 : u0, over = Math.abs(x0) > R ? (Math.abs(x0) - R) * Math.sign(x0) : 0;
    return R * Math.sin(u) * fr.c + fr.f * Rz * Math.cos(u) * fr.s + over * fr.c;
  }

  // Each model lives as long as its quarter turns. Reuse the angle for every pose at that angle.
  // The bound also applies to films sampled at arbitrary angles, with no rounding of their keys.
  const LOOK = Object.freeze({ yaw: 27, pitch: 10, restYaw: 21, restPitch: 7, step: 0.5, depth: 4.3, restDepth: 5 });
  const fits = spec => C.stands(PF.get(spec));
  function make(spec, facing, pitch = 0) {
    if (!C.stands(spec)) return null;
    const M = modelOf(spec), key = `${facing}:${pitch}`;
    if (!M.turns.has(key)) {
      if (M.turns.size >= 32) M.turns.delete(M.turns.keys().next().value);
      M.turns.set(key, project(spec, facing, pitch, M));
    }
    return M.turns.get(key);
  }

  // A seated or standing figure looking out from the paper. Keep the paws, the scarf and the tail root
  // where they are. In this arc both eyes and the fronts of both ears stay in view. The same nodes can
  // draw every angle, including zero. Only the head and hair change outline, together with their clips.
  make.head = (spec, p) => {
    const yaw = clamp(p.headYaw || 0, -LOOK.yaw, LOOK.yaw), pitch = clamp(p.headPitch || 0, -LOOK.pitch, LOOK.pitch);
    const head = atYaw(spec, yaw), M = modelOf(spec);
    const angle = TIP.tip * Math.tanh(pitch / TIP.tip) * DEG;
    return { ...head, nod: Math.sin(angle) * TIP.nod * (M.height.y1 - M.height.y0), length: num(Math.cos(angle * 0.8)) };
  };
  function atYaw(spec, yaw) {
    const M = modelOf(spec), key = yaw;
    if (M.looks.has(key)) return M.looks.get(key);
    const projection = make(spec, yaw), turn = Object.create(projection);
    turn.looking = true;
    // These points are queried several times per pose. Their projections depend only on yaw.
    for (const name of ['eye', 'cheek', 'cheekK', 'ear']) {
      const memo = new Map();
      turn[name] = (key, value) => {
        if (!memo.has(key)) memo.set(key, projection[name](key, value));
        return memo.get(key);
      };
    }
    const seed = part => PF.hash(`${spec.name || ''}/${part}`), marks = {}, outlines = {};
    const { shapeD } = PF.shapes;
    if (spec.head) outlines['look-base'] = shapeD(C.trimmed(spec.head, turn), seed('base'));
    if (spec.hair) outlines['look-hair'] = shapeD(C.bentHair({ spec, turn, seed }), seed('hair'));
    for (const mark of M.marks) {
      const { part, piece, name, group } = mark;
      const m = turn.extra(piece, part, group, mark);
      marks[name] = m.show ? (part === 'blush' ? turn.layer('face') : '') + (m.move || '') : 'scale(0)';
    }
    const mouth = turn.mouth(spec.mouth || {});
    const head = {
      turn,
      place(t, paths, par) {
        t.body = t.scarf = par(PF.DEPTH.body);
        for (const ear of ['earL', 'earR', 'earLfront', 'earRfront']) if (t[ear] && this.length !== 1) t[ear] += ` scale(1 ${this.length})`;
        t.base = turn.layer('head');
        t.face += ' ' + turn.layer('patch');
        t.mouth += ' ' + mouth;
        Object.assign(t, marks);
        Object.assign(paths, outlines);
      },
    };
    if (M.looks.size >= 112) M.looks.delete(M.looks.keys().next().value);
    M.looks.set(key, head);
    return head;
  }

  function headMarks(spec) {
    const marks = [];
    (spec.extras || []).forEach((x, i) => {
      for (const part of x.on === 'ears' ? ['earL', 'earR'] : [x.on]) {
        if (!/^(base|face|blush|hair|earL|earR)$/.test(part)) continue;
        C.turnedPieces(x, true).forEach((piece, j) => {
          const group = C.turnGroupOf(piece);
          const side = facing => C.extraPlane(spec, C.turnOf(spec, facing), piece, part, group);
          const planed = !part.startsWith('ear');
          marks.push({ part, piece, group, name: `mark-${part}-${i}-${j}`, extent: C.extentOf(piece),
            1: planed && side(90), '-1': planed && side(270) });
        });
      }
    });
    return marks;
  }

  // A live <use> is cloned on every breath, even when hidden. Keep a second indexed drawing
  // under the pencil instead, with the original clips, and let the sheet's CSS show it.
  make.paper = (svg, index, drawing) => {
    const sheet = svg.querySelector('use.pf-cutout');
    if (!sheet) return null;
    const copy = svg.querySelector('[id$="-drawing"]').cloneNode(true);
    // Interior ink contributes nothing to the outline.
    copy.querySelectorAll('[data-pf="eyes"], [data-pf="mouth"], [clip-path]').forEach(n => n.remove());
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    copy.setAttribute('class', 'pf-cutout');
    copy.setAttribute('style', sheet.getAttribute('style'));
    const paper = index(copy);
    copy.querySelectorAll('[data-pf]').forEach(n => n.removeAttribute('data-pf'));
    sheet.replaceWith(copy);
    // Most of the work is finding what changed. Index the paper as copies of the moving pencil
    // parts so that an idle pose makes that comparison only once for both drawings.
    for (const field of ['copies', 'outlines']) {
      for (const [name, nodes] of Object.entries(paper[field])) drawing[field][name].push(...nodes);
    }
    drawing.toggles.push(...paper.toggles);
    drawing.links.push(...paper.links);
    return paper.parts;
  };

  PF.free.install(make);
  PF.turnaround = { make, fits, frameOf, surf, TIP, TURNAROUND, LOOK };
  return PF.turnaround;
});
