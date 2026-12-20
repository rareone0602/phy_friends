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
 * and the turn passes through it without a jump. A part that changes its face as it turns (an ear showing its back,
 * a paw or a tail pointing the other way) turns as a card does, through edge-on.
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
  // draws it. A limb or a tail that points the other way in the next quarter turns through edge-on halfway there,
  // never thinner than its share of itself: `card` for an ear, `paw` for a paw or a foot, `tail` for a tail. What
  // lies behind the friend side-on and over it from behind (the tail, what lies on its back) comes over it `behind`
  // degrees past side-on, where the least of it lies over the friend.
  // A friend tipped toward the viewer (pitch, degrees) is drawn tipped at most `tip` degrees, approaching it softly:
  // it shortens up and down (by `squash` of what a solid would) about the middle of its figure, and its layers slide
  // by their depth (PhyFriends.DEPTH) as a nod slides them, `nod` of the head's height at most.
  const TIP = { tip: 50, squash: 0.4, nod: 0.45 };
  const TURNAROUND = { exit: 25, splay: 45, glasses: 25, eyesOverHair: 60, hairUnder: 0.04, card: 0.22, paw: 0.5, tail: 0.12, behind: 2 };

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
    const model = {
      right, left, back: C.turnOf(spec, 180), T,
      head: volume(spec.head || {}, T.head), body: spec.body ? volume(C.bodyHeight(spec).body, T.body) : null,
      eye: C.eyesOf(spec), mop: !!spec.hair && C.isMop(spec, T),
    };
    models.set(spec, model);
    return model;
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
    if (!shows) return { x: limb(pin || Math.sign(off)), k: 0, shows: false, hide, u, d, limb };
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

  // A mark on a volume, from x0 to x1 at height y, turned: its plane, bent toward the house's (house, a plane, or
  // undefined where the house hides it), with the share it takes from the house.
  function markPlane(V, x0, x1, y, fr, side, house, back = false) {
    // A mark that reaches past the volume's outline (a face wider than the head at its height, as cheek tufts make it)
    // is placed by its part on the surface, and what reaches past rides with it.
    const R = V ? V.R(y) : 0;
    if (R >= 1 && x0 < R && x1 > -R) { x0 = Math.max(x0, -0.95 * R); x1 = Math.min(x1, 0.95 * R); }
    const [a, b] = pinned(surf(V, x0, y, fr, back), surf(V, x1, y, fr, back)), solid = planeThrough(x0, x1, a.x, b.x);
    if (!house) return { ...solid, shows: a.shows || b.shows, w: 0 };
    const [a90, b90] = pinned(surf(V, x0, y, side, back), surf(V, x1, y, side, back)), solidSide = planeThrough(x0, x1, a90.x, b90.x);
    const w = share(fr);
    return { t: bent(solid.t, solidSide.t, house.t, w), k: bent(solid.k, solidSide.k, house.k, w), shows: a.shows || b.shows || w > 0.02, w };
  }

  // ---------------------------------------------------------- A free turn

  function make(spec, facing, pitch = 0) {
    const M = modelOf(spec), fr = frameOf(facing), { f, a, h } = fr, side = sideOf(f), turn = f > 0 ? M.right : M.left;
    const T = M.T, eye = M.eye, head = M.head, body = M.body;
    const inArcB = a > 90, wB = inArcB ? Math.cos(a * DEG) ** 2 : 0;  // Past side-on: the back's share.
    // The tip as drawn, softly held within TIP.tip; how far it shortens the figure (ky) and the ears (earK); the nod.
    const P = TIP.tip * Math.tanh((pitch || 0) / TIP.tip) * DEG, ky = 1 - TIP.squash * (1 - Math.cos(P));
    const nod = Math.sin(P) * TIP.nod * 2 * (C.extentOf(spec.head || {}).y1 - C.extentOf(spec.head || {}).y0) / 2, earK = Math.cos(P * 0.8);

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
      return { x: bent(p.x, p90.x, houseX, w), k: bent(p.k, p90.k, houseX === undefined ? undefined : 1, w) };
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
    // A card between two keys: its turn and its width each taken between theirs, the width never thinner than
    // TURNAROUND.card of the narrower key's, so that an ear seen edge-on still shows as a sliver of itself.
    const cardBetween = (k0, k1, u, dip = 1) => {
      const phi = k0.phi + wrap(k1.phi - k0.phi) * u, raw = lerp(k0.sigma, k1.sigma, u) * dip, least = TURNAROUND.card * Math.min(Math.abs(k0.sigma), Math.abs(k1.sigma));
      const sigma = Math.abs(raw) >= least ? raw : (raw < 0 || (raw === 0 && k1.sigma < 0) ? -least : least);
      return [Math.cos(phi) * sigma, Math.sin(phi) * sigma, -Math.sin(phi), Math.cos(phi)];
    };

    // The figure: the limbs of the front view and of the side-on one (or, past side-on, of the side-on one and the
    // back's, which is the front's mirrored), mixed number by number; and each limb's swing, which way a pose swings it
    // on the page, changing over halfway, where the limb is drawn in toward its root as one pointing at the viewer is.
    const mirrorFigure = fig => {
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
        // The card turns from one quarter's drawing to the next's, through edge-on where they face opposite ways; its
        // root swings round on the head (on its surface, or behind it for an ear drawn behind the head), bent toward
        // the house's side-on place.
        const d = S === 'L' ? 1 : -1, bx = d * ear.base[0], by = ear.base[1], u = inArcB ? wB : h;
        const keys = tw => [earKey(ear, S, inArcB, false, tw), inArcB ? earKey(ear, S, false, true, tw) : earKey(ear, S, true, false, tw)];
        const sideKey = earKey(ear, S, true, false);
        const x = bent(rootX(bx, by, fr, !ear.over, head), rootX(bx, by, side, !ear.over, head), sideKey.x, h);
        // The far ear turns edge-on halfway to side-on, where it begins to show its back, as the house draws it there.
        const dip = S === fr.far && !inArcB ? Math.abs(Math.cos(2 * a * DEG)) : 1;
        const [k0, k1] = keys(0), sigma = lerp(k0.sigma, k1.sigma, u);
        const flipped = inArcB && Math.sign(sigma) !== Math.sign(sideKey.sigma);
        return {
          ...ear, back: S === fr.far ? a > 45 : flipped, over: earOver(S, ear.over),
          place: twitch => {
            const [a0, b0, c0, d0] = cardBetween(...keys(twitch || 0), u, dip);
            return `matrix(${[a0, b0, c0 * earK, d0 * earK].map(num).join(' ')} ${num(x)} ${num(by)})`;
          },
        };
      },
      earBack(S) { const ear = S === 'R' ? { ...C.earsOf(spec), ...((C.earsOf(spec) || {}).right || {}) } : C.earsOf(spec); return !!ear && this.ear(S, ear).back; },

      extra(x, layer, group) {
        const under = !!x.under, planed = layer === 'base' || layer === 'hair' || layer === 'face' || layer === 'blush' || layer === 'body' || layer === 'scarf';
        if (group === 'frontal') return a < TURNAROUND.glasses ? { show: true, under, move: '' } : { show: false };
        if (!planed) {
          // On the ears, the paws, the feet, the tail or the ground: it rides its part, but a mark that faces forward
          // shows only on an ear that shows its inside.
          if (group === 'forward' && /^ear[LR]$/.test(layer) && this.earBack(layer.slice(-1))) return { show: false };
          return { show: true, under, move: '' };
        }
        const onLayer = layer === 'base' ? headPlane : layer === 'body' || layer === 'scarf' ? bodyPlane : layer === 'blush' ? faceMark : layer === 'face' ? layers.patch : null;
        const V = layer === 'body' || layer === 'scarf' ? body : head;
        const e = C.extentOf(x), houseOwn = C.extraPlane(spec, turn, x, layer, group);
        const housePlane = houseOwn === C.HIDDEN ? undefined : houseOwn || turn.planes[C.LAYER_PLANES[layer]] || { t: 0, k: 1 };
        const backMark = group === 'back';
        let own;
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
          // On a mop, which turns over into its mirror image three quarters of the way round, it narrows to nothing
          // there, so that it turns over unseen.
          const narrow = (!housePlane && hairShare > 0 ? 1 - hairShare : 1) * (M.mop ? 1 - symBy : 1);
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
        return { show: true, under: backMark ? false : under, lit: backMark, move: Math.abs(move.t) < 1e-6 && Math.abs(move.k - 1) < 1e-6 ? '' : matrixOf(move) };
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
        const [bx, by] = tail.base, s90 = C.turnOf(spec, f > 0 ? 90 : 270), x90 = -f * T.tailRoot * T.body * C.reachAt(C.bodyHeight(spec).body, by);
        const x3 = rootX(bx, by, fr, true, body), x3side = rootX(bx, by, side, true, body), x180 = -bx * T.tail, x3back = rootX(bx, by, frameOf(180), true, body);
        const wBack = inArcB ? wB : 0;
        const x = x3 + h * (x90 - x3side) + wBack * (x180 - x3back);
        const o0 = bx < 0 ? -1 : 1, o90 = -f, o180 = -o0, [from, to, u] = inArcB ? [o90, o180, (a - 90) / 90] : [o0, o90, a / 90];
        const flip = from === to ? from : from * Math.cos(Math.PI * u);
        void s90;
        return { ...tail, base: [x, by], flip: Math.abs(flip) < TURNAROUND.tail ? TURNAROUND.tail * (flip < 0 ? -1 : 1) : flip };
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

  PF.free.install(make);
  PF.turnaround = { make, frameOf, surf, TIP, TURNAROUND };
  return PF.turnaround;
});
