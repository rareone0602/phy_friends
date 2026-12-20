/*!
 * phy_friends: a small factory for characters drawn in colored pencil.
 *
 * A character is a small data "spec": a palette plus a handful of shape
 * parameters (head, face, ears, hair, eyes, and so on). Calling
 * render(spec, {pose, view}) returns it as an SVG string. Calling
 * mount(el, spec) returns a live rig whose setPose() rewrites only a few
 * transforms, so the rig is cheap to animate or to drive from the mouse.
 *
 * Head space: the origin is between the eyes, +x points right, +y points down,
 * and the head is about 200 units wide. Angles are in degrees: 0 is right and
 * 90 is down (screen space).
 *
 * Loads as a classic <script> (window.PhyFriends) or as a CommonJS module.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PhyFriends = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VERSION = '0.1.0';
  const DEG = Math.PI / 180;
  const num = n => Math.round(n * 100) / 100;
  const rot = (x, y, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [x * c - y * s, x * s + y * c];
  };

  // ---------------------------------------------------------------- Random

  function rng(seed) { // Mulberry32 PRNG
    let a = (seed >>> 0) || 0x9e3779b9;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // The house shade (FWIENDS.md) is the single shade layer that every
  // friend shares. When a spec omits a palette role `<name>Shade`, it is derived from <name>:
  // one fixed step darker in CIELAB lightness, with its own hue at a higher chroma (x1.2, kept
  // inside the sRGB gamut). Near-whites have no hue of their own, so they shift toward lavender
  // instead, matching the artists' own shading. Every friend's shades use the same step.
  const SHADE = { dL: -10, chroma: 1.2, lavender: [2, -6], neutral: 10 };
  const shadeCache = new Map();
  function shadeOf(hex, by = SHADE) {
    const key = `${hex.toLowerCase()} ${by.dL} ${by.chroma} ${by.lavender[0]} ${by.lavender[1]} ${by.neutral}`;
    if (shadeCache.has(key)) return shadeCache.get(key);
    let h = hex.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&');
    const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const [r, g, b] = [0, 2, 4].map(k => lin(parseInt(h.slice(k, k + 2), 16) / 255));
    const f = t => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
    const fx = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), fy = f(0.2126 * r + 0.7152 * g + 0.0722 * b),
      fz = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
    const L = 116 * fy - 16 + by.dL, a0 = 500 * (fx - fy), b0 = 200 * (fy - fz);
    const C = Math.hypot(a0, b0), hue = Math.atan2(b0, a0), w = Math.max(0, 1 - C / by.neutral);
    const toRGB = c2 => {
      const A = c2 * Math.cos(hue) + by.lavender[0] * w, B = c2 * Math.sin(hue) + by.lavender[1] * w;
      const gy = (L + 16) / 116, gx = gy + A / 500, gz = gy - B / 200;
      const inv = t => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27));
      const X = inv(gx) * 0.95047, Y = inv(gy), Z = inv(gz) * 1.08883;
      const gam = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
      return [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.2040 * Y + 1.0570 * Z].map(gam);
    };
    let c2 = C * by.chroma, rgb = toRGB(c2);
    for (let i = 0; i < 30 && rgb.some(c => c < -0.002 || c > 1.002); i++) rgb = toRGB(c2 *= 0.95);
    const out = '#' + rgb.map(c => Math.max(0, Math.min(255, Math.round(c * 255))).toString(16).padStart(2, '0')).join('');
    if (shadeCache.size >= 512) shadeCache.delete(shadeCache.keys().next().value);
    shadeCache.set(key, out);
    return out;
  }
  const isHex = v => typeof v === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
  // A palette role is a color, or the name of another role (paw: 'face') or of its house shade (body: 'furShade'),
  // whose color it takes; its own house shade is then that color's.
  function withShades(palette) {
    const hexOf = (k, seen = new Set()) => {
      const v = palette[k];
      if (isHex(v)) return v;
      if (typeof v !== 'string' || seen.has(k)) return undefined;
      seen.add(k);
      if (v in palette) return hexOf(v, seen);
      const base = v.endsWith('Shade') && v.slice(0, -5);
      const hex = base && base in palette ? hexOf(base, seen) : undefined;
      return hex && shadeOf(hex);
    };
    const P = {}; // Insert each derived shade directly after its base color.
    for (const k of Object.keys(palette)) {
      const v = hexOf(k) ?? palette[k];
      P[k] = v;
      if (isHex(v) && !(`${k}Shade` in palette)) P[`${k}Shade`] = shadeOf(v);
    }
    return P;
  }

  function hash(str) { // FNV-1a
    let h = 2166136261;
    for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return h >>> 0;
  }

  // ----------------------------------------------------------- Path builder

  // Builds a closed outline through nodes {x, y, c, b}.
  //   c: True for a corner node (sharp); otherwise the curve passes through smoothly
  //      (Catmull-Rom).
  //   b: The bend of the edge leaving a corner node, in degrees. For outlines that
  //      run clockwise on screen (increasing angle), b > 0 bows the edge
  //      inward (concave) and b < 0 bows it outward (convex).
  function pathD(nodes, closed = true, tension = 1 / 6) {
    const pts = nodes.filter((n, i) => {
      const p = nodes[(i - 1 + nodes.length) % nodes.length];
      return i === 0 || Math.hypot(n.x - p.x, n.y - p.y) > 1e-3;
    });
    const n = pts.length;
    if (!n) return '';
    const P = i => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${num(pts[0].x)} ${num(pts[0].y)}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = P(i), b = P(i + 1), cx = b.x - a.x, cy = b.y - a.y, bend = (a.b || 0) * DEG;
      let h1, h2;
      if (a.c) h1 = rot(cx / 3, cy / 3, bend);
      else { const p = P(i - 1); h1 = [(b.x - p.x) * tension, (b.y - p.y) * tension]; }
      if (b.c) h2 = rot(-cx / 3, -cy / 3, -bend);
      else { const q = P(i + 2); h2 = [(a.x - q.x) * tension, (a.y - q.y) * tension]; }
      d += `C${num(a.x + h1[0])} ${num(a.y + h1[1])} ${num(b.x + h2[0])} ${num(b.y + h2[1])} ${num(b.x)} ${num(b.y)}`;
    }
    return closed ? d + 'Z' : d;
  }

  // --------------------------------------------------------------- Ellipses

  function ellipse(s) {
    const rx = s.rx ?? 50;
    return { cx: s.cx || 0, cy: s.cy || 0, rx, ry: s.ry ?? rx, rot: (s.rot || 0) * DEG };
  }
  function ellPoint(e, deg, k = 1) {
    const t = deg * DEG, [x, y] = rot(Math.cos(t) * e.rx * k, Math.sin(t) * e.ry * k, e.rot);
    return [e.cx + x, e.cy + y];
  }
  function ellNormal(e, deg) {
    const t = deg * DEG, nx = Math.cos(t) / e.rx, ny = Math.sin(t) / e.ry, l = Math.hypot(nx, ny);
    return rot(nx / l, ny / l, e.rot);
  }
  // An ellipse { cx, cy, rx, ry, rot (degrees) } as a path of two arcs.
  function ellipseD({ cx = 0, cy = 0, rx, ry, rot = 0 }) {
    const ax = rx * Math.cos(rot * DEG), ay = rx * Math.sin(rot * DEG);
    const arc = (x, y) => `A${num(rx)} ${num(ry)} ${num(rot)} 1 0 ${num(cx + x)} ${num(cy + y)}`;
    return `M${num(cx - ax)} ${num(cy - ay)}${arc(ax, ay)}${arc(-ax, -ay)}Z`;
  }
  function ellAngle(e, x, y) {
    const [u, v] = rot(x - e.cx, y - e.cy, -e.rot);
    return (Math.atan2(v / e.ry, u / e.rx) / DEG + 360) % 360;
  }

  // ---------------------------------------------------------------- Shapes

  // A rice ball (onigiri) is an ellipse squared off toward a superellipse of exponent 2 + square, which gives it
  // a broad, flat base with round corners, and narrowed toward its top until it is `taper` narrower there. Its
  // `belly` says where it narrows: with none, evenly all the way up, so that its sides run straight, as a cone's do;
  // and the more belly, the longer the sides stay full on the way up before they turn in under the chin, so that the
  // rice ball is a pear, with a round tummy low down and sloping shoulders. Its `flat` squares off its lower half
  // alone, by that much more than `square` does the whole, so that it lies flat on what it stands on under a top that
  // stays as round as it was. The house's rice ball is a soft pear: narrower under the chin, round in the belly, and
  // squared off a little all round, so that its base is broad (square 1) with no flat of its own (flat 0).
  const ONIGIRI = { square: 1, taper: 0.55, belly: 0.6, flat: 0 };
  // The outline a fluffy shape grows its tufts on: its ellipse or, with `onigiri`, a rice ball: a number (0 to 1)
  // makes the ellipse ONIGIRI's rice ball by that much (its taper, its squareness and its flat base, with the house's
  // belly), and { taper, square, belly, flat } gives the rice ball's own, each the house's unless it is given.
  // point(deg, k) is the point at angle deg (k scales it toward the center) and normal(deg) the outward normal
  // there. The angles keep their meaning (90 the bottom, 270 the top), so a shape's tufts stay where they were.
  function outlineOf(s) {
    const e = ellipse(s), g = s.onigiri || 0;
    if (!g) return { point: (deg, k = 1) => ellPoint(e, deg, k), normal: deg => ellNormal(e, deg) };
    const { taper, square, belly, flat } = typeof g === 'object'
      ? { ...ONIGIRI, ...g }
      : { ...ONIGIRI, taper: ONIGIRI.taper * g, square: ONIGIRI.square * g, flat: ONIGIRI.flat * g };
    const top = 2 / (2 + square), base = 2 / (2 + square + flat);
    const unit = deg => {
      const c = Math.cos(deg * DEG), v = Math.sin(deg * DEG), q = v > 0 ? base : top;
      const x = Math.sign(c) * Math.abs(c) ** q, y = Math.sign(v) * Math.abs(v) ** q;
      return [x * (1 - taper * Math.max(0, (1 - y) / 2) ** (1 + belly)), y];
    };
    const point = (deg, k = 1) => {
      const [x, y] = unit(deg), [u, w] = rot(x * e.rx * k, y * e.ry * k, e.rot);
      return [e.cx + u, e.cy + w];
    };
    const normal = deg => {
      const [x0, y0] = unit(deg - 0.5), [x1, y1] = unit(deg + 0.5), tx = (x1 - x0) * e.rx, ty = (y1 - y0) * e.ry;
      const l = Math.hypot(tx, ty) || 1;
      return rot(ty / l, -tx / l, e.rot);
    };
    return { point, normal };
  }
  // How far the outline of a fluffy shape (without its tufts) reaches to the right of the center line at height y.
  function reachAt(s, y) {
    const o = outlineOf(s);
    let prev = o.point(-90);
    for (let deg = -89; deg <= 90; deg++) {
      const p = o.point(deg);
      if ((prev[1] - y) * (p[1] - y) <= 0 && p[1] !== prev[1]) return prev[0] + ((p[0] - prev[0]) * (y - prev[1])) / (p[1] - prev[1]);
      prev = p;
    }
    return 0;
  }

  // Fluffy blob: an ellipse whose outline carries tufts of fur over given angle ranges.
  //   {cx, cy, rx, ry, rot, onigiri, step, fluff: [{from, to, n, len, lean, jit, depth, b1, b2, sym, seed}]}
  //   onigiri (0..1) makes the ellipse a rice ball (outlineOf), which takes more nodes (step 10, not 24).
  //   Each range places n tufts between angles from..to. Per range: len = tuft length;
  //   lean shifts the tips toward +angle (degrees); jit = randomness (0..1); depth =
  //   notch depth (0..1 of the radius); b1/b2 bend the rising/falling side of each tuft;
  //   sym mirrors the range across the vertical axis. Ranges must not overlap. A shape with `trim` (1 or -1, set by a
  //   turn: trimmed) drops the one of each mirrored pair that lies on that side, its front side-on.
  //   For sawtooth shingles, use len ~0, depth ~0.1, a lean that puts each tip near
  //   one of its valleys, and a convex long side (b ~ -15) with a straight
  //   notch (b ~ 0). A negative len pulls the tip inward (with n: 1, it flattens an arc).
  function fluffy(s, seed = 1) {
    const e = outlineOf(s), step = s.step || (s.onigiri ? 10 : 24), ranges = [];
    (s.fluff || []).forEach((fl, i) => {
      const R = rng(hash(seed) + (fl.seed ?? i) * 7919);
      const n = fl.n || 5, jit = fl.jit ?? 0.35, span = fl.to - fl.from;
      if (!span) return;
      const valleys = [0], tips = [];
      for (let k = 1; k < n; k++) valleys.push((k + (R() - 0.5) * jit * 0.6) / n);
      valleys.push(1);
      for (let k = 0; k < n; k++) tips.push({
        pos: (valleys[k] + valleys[k + 1]) / 2 + (fl.lean || 0) / span + (R() - 0.5) * jit * 0.3 / n,
        len: (fl.len ?? 8) * (1 + (R() * 2 - 1) * jit),
      });
      const r = { from: fl.from, span, valleys, tips, depth: fl.depth ?? 0.03, b1: fl.b1 ?? -8, b2: fl.b2 ?? 22 };
      const pair = fl.sym ? [r, {
        ...r, from: 180 - fl.to, b1: r.b2, b2: r.b1,
        valleys: valleys.map(v => 1 - v).reverse(),
        tips: tips.map(t => ({ ...t, pos: 1 - t.pos })).reverse(),
      }] : [r];
      // A free turn trims part of the way (trimBy, 0 to 1): the tufts on the trimmed side shrink until they go.
      const trimmed = q => fl.sym && s.trim && Math.cos((q.from + q.span / 2) * DEG) * s.trim > 0, by = s.trimBy ?? 1;
      ranges.push(...pair.filter(q => !trimmed(q) || by < 0.999).map(q => (trimmed(q) ? { ...q, depth: q.depth * (1 - by), tips: q.tips.map(t => ({ ...t, len: t.len * (1 - by) })) } : q)));
    });
    ranges.forEach(r => { r.from = ((r.from % 360) + 360) % 360; });
    ranges.sort((a, b) => a.from - b.from);

    const nodes = [];
    const smooth = (a0, a1) => {
      const m = Math.max(1, Math.round((a1 - a0) / step));
      for (let j = 1; j < m; j++) {
        const [x, y] = e.point(a0 + (j * (a1 - a0)) / m);
        nodes.push({ x, y });
      }
    };
    if (!ranges.length) {
      const m = Math.round(360 / step);
      for (let j = 0; j < m; j++) { const [x, y] = e.point((j * 360) / m); nodes.push({ x, y }); }
      return nodes;
    }
    let cursor = ranges[0].from;
    const end = cursor + 360;
    for (const r of ranges) {
      let from = r.from;
      while (from < cursor - 1e-6) from += 360;
      smooth(cursor, from);
      r.valleys.forEach((v, k) => {
        const a = from + v * r.span, inner = k > 0 && k < r.valleys.length - 1;
        const [x, y] = e.point(a, inner ? 1 - r.depth : 1);
        nodes.push({ x, y, c: true, b: k < r.tips.length ? r.b1 : 0 });
        if (k < r.tips.length) {
          const t = r.tips[k], at = from + t.pos * r.span;
          const [bx, by] = e.point(at), [nx, ny] = e.normal(at);
          nodes.push({ x: bx + nx * t.len, y: by + ny * t.len, c: true, b: r.b2 });
        }
      });
      cursor = from + r.span;
    }
    smooth(cursor, end);
    return nodes;
  }

  // Spiky tuft (hair). Tips are absolute points; a valley sits on the base
  // ellipse (scaled by `valley`) halfway between consecutive tips.
  //   {cx, cy, rx, ry, rot, valley, b1, b2, tips: [[x, y, b1, b2, v], ...]}
  //   A tip's own b1/b2 bend the edges rising to and falling from that tip; its v
  //   overrides the following valley (a scale factor, or an absolute [x, y]).
  function star(s) {
    const e = ellipse(s);
    const tips = s.tips
      .map(t => (Array.isArray(t) ? { x: t[0], y: t[1], b1: t[2], b2: t[3], v: t[4] } : { ...t }))
      .map(t => ({ ...t, a: ellAngle(e, t.x, t.y) }))
      .sort((p, q) => p.a - q.a);
    const nodes = [];
    tips.forEach((t, i) => {
      const next = tips[(i + 1) % tips.length];
      nodes.push({ x: t.x, y: t.y, c: true, b: t.b2 ?? s.b2 ?? 0 });
      let a1 = next.a;
      if (a1 <= t.a) a1 += 360;
      const v = t.v ?? s.valley ?? 0.85;
      const [vx, vy] = Array.isArray(v) ? v : ellPoint(e, (t.a + a1) / 2, v);
      nodes.push({ x: vx, y: vy, c: true, b: next.b1 ?? s.b1 ?? 0 });
    });
    return nodes;
  }

  // Converts any shape spec to nodes. Raw nodes are given as [[x, y, corner, bend], ...];
  // the optional round (0 to 0.5) softens every corner into an arc, cut at that fraction
  // of its shorter edge.
  function shapeNodes(s, seed) {
    if (s.symBy) return symmetric(shapeNodes({ ...s, symBy: 0 }, seed), s.symBy, s.symAt || 0);
    if (s.nodes) {
      const ns = s.nodes.map(n => (Array.isArray(n) ? { x: n[0], y: n[1], c: !!n[2], b: n[3] || 0 } : n));
      return s.round ? roundCorners(ns, s.round) : ns;
    }
    if (s.tips) return star(s);
    return fluffy(s, seed);
  }
  // An outline drawn part of the way (by, 0 to 1) to the mean of itself and its mirror image about x = 0 (or x = c), each
  // point taken toward the mirror of its partner (the point nearest its own mirrored angle about the outline's middle),
  // so that a free turn can mirror it unseen (turnaround.js).
  function symmetric(ns, by, c = 0) {
    const n = ns.length, cy = ns.reduce((t, p) => t + p.y, 0) / Math.max(1, n), at = ns.map(p => Math.atan2(p.y - cy, p.x - c));
    return ns.map((p, i) => {
      const want = Math.PI - at[i];
      let j = 0, best = Infinity;
      for (let m = 0; m < n; m++) { const d = Math.abs(Math.atan2(Math.sin(at[m] - want), Math.cos(at[m] - want))); if (d < best) { best = d; j = m; } }
      const q = ns[j], before = ns[(j - 1 + n) % n], u = by / 2;
      return { ...p, x: p.x + (2 * c - q.x - p.x) * u, y: p.y + (q.y - p.y) * u, b: (p.b || 0) + ((before.b || 0) - (p.b || 0)) * u, c: !!(p.c || q.c) };
    });
  }

  // Replaces each corner with two corners joined by an arc. The arc is bent by minus half
  // the turn at that corner, so it leaves along the incoming edge and arrives along the
  // outgoing one. The corner's own bend moves to the outgoing edge.
  function roundCorners(ns, r) {
    const n = ns.length;
    return ns.flatMap((v, i) => {
      if (!v.c) return [v];
      const p = ns[(i + n - 1) % n], q = ns[(i + 1) % n];
      const ax = v.x - p.x, ay = v.y - p.y, bx = q.x - v.x, by = q.y - v.y;
      const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
      if (la < 1e-6 || lb < 1e-6) return [v];
      const d = Math.min(la, lb) * r;
      const turn = Math.atan2(ax * by - ay * bx, ax * bx + ay * by) / DEG;
      return [{ x: v.x - (ax / la) * d, y: v.y - (ay / la) * d, c: true, b: -turn / 2 },
        { x: v.x + (bx / lb) * d, y: v.y + (by / lb) * d, c: true, b: v.b }];
    });
  }
  // Rounded polygons, several per shape (for crumbs or spots), given as
  // polys: [[x, y, r, sides, rot, aspect], ...]. The radius r reaches the corners, rot is
  // in degrees, and aspect < 1 squashes each polygon across its first corner (turning a
  // square into a diamond). The shape's round (default 0.2) softens the corners, and its
  // bend (default -6) bows the edges outward.
  function polyNodes(p, s) {
    const [x, y, r, n = 6, a = 0, k = 1] = p, b = s.bend ?? -6;
    return roundCorners(Array.from({ length: n }, (_, i) => {
      const [u, v] = rot(Math.cos((i * 2 * Math.PI) / n) * r, Math.sin((i * 2 * Math.PI) / n) * r * k, a * DEG);
      return { x: x + u, y: y + v, c: true, b };
    }), s.round ?? 0.2);
  }
  const shapeD = (s, seed) => s.d || (s.polys ? s.polys.map(p => pathD(polyNodes(p, s))).join('') : pathD(shapeNodes(s, seed)));

  // Ear in local space: the base is centered on the origin, and the ear points up (-y). The base is the ear's root,
  // where it meets the head, and the ear turns about it (earPlace), so an ear drawn as an extra keeps its base there.
  //   {width, length, lean, tip, b1, b2, inner: {scale, dx, dy}, stripes: [{t, w, a, b, span}]}
  //   Local +x is the side facing the top of the head. The lean moves the tip along
  //   +x, and tip > 0 rounds the tip. Stripes are bands at fraction t of the length,
  //   w thick, tilted a degrees, and bowed by b; span [x0, x1] limits a band to that
  //   local x range (the default is the full ear; the band's end is square).
  //   The inner ear is the outline scaled by `scale` and shifted by dx/dy; it may also
  //   override width/length/lean/tip/b1/b2 to get its own (e.g., slimmer) shape.
  //   Setting inner.front: true draws the inner ear in front of the head (layers
  //   earLfront / earRfront, directly after 'base'), so it can extend down over the
  //   head fur while the rest of the ear stays behind the head.
  function earNodes(ear) {
    const w = ear.width / 2, L = ear.length, lean = ear.lean || 0, r = ear.tip || 0;
    const B1 = [-w, 0], T = [lean, -L], B2 = [w, 0];
    const nodes = [{ x: B1[0], y: B1[1], c: true, b: ear.b1 ?? -12 }];
    if (r > 0) {
      const u1 = norm(T[0] - B1[0], T[1] - B1[1]), u2 = norm(B2[0] - T[0], B2[1] - T[1]);
      nodes.push({ x: T[0] - u1[0] * r, y: T[1] - u1[1] * r, c: true, b: -45 });
      nodes.push({ x: T[0] + u2[0] * r, y: T[1] + u2[1] * r, c: true, b: ear.b2 ?? -12 });
    } else nodes.push({ x: T[0], y: T[1], c: true, b: ear.b2 ?? -12 });
    nodes.push({ x: B2[0], y: B2[1], c: true, b: 0 }, { x: 0, y: w * 0.8 });
    return nodes;
  }
  function norm(x, y) { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; }

  // Tail in local space: the base is on the origin, and the tail points up (-y). It is a
  // fluffy ellipse (`fluff` angles as for any fluffy: 270 = tip, 90 = base) bent into
  // a plume.
  //   {length, width, curl, bend, taper, root, fluff}
  //   Local +x faces away from the body, and curl moves the tip that way (the spine
  //   bends as u², where u runs from 0 at the base to 1 at the tip). The taper and
  //   root values (0..1) pinch the tip end and the base end, so the plume is widest
  //   past its midpoint. The bend value (degrees) turns the spine itself, by bend·u²
  //   at the tip (+ outward, - inward), and lays the width off along the spine's
  //   normal, so the plume keeps its thickness as it curls over (curl only slides it
  //   sideways). The `blob` argument of tailNodes swaps in another ellipse spec
  //   (e.g., a tip marking) bent the same way.
  // Calling tailBend(tail) returns that mapping: (x, y) in the straight plume -> [x, y] bent.
  function tailBend(tail) {
    const L = tail.length, taper = tail.taper ?? 0.3, root = tail.root ?? 0.8, curl = tail.curl || 0;
    const bend = (tail.bend || 0) * DEG, N = 60, S = [[0, 0]];
    // Sample the bent spine in N steps per tail length, out to u = 1.2 (as far as tufts reach).
    if (bend) for (let i = 1; i <= N * 1.2; i++) {
      const a = bend * ((i - 0.5) / N) ** 2, [x, y] = S[i - 1];
      S.push([x + Math.sin(a) * L / N, y - Math.cos(a) * L / N]);
    }
    return (x, y) => {
      const u = Math.min(1.2, Math.max(0, -y / L));
      const k = Math.max(0.05, 1 - taper * u * u) * Math.max(0.05, 1 - root * (1 - Math.min(1, u)) ** 2);
      if (!bend) return [x * k + curl * u * u, y];
      const f = u * N, i = Math.min(S.length - 2, Math.floor(f)), t = f - i, a = bend * u * u;
      const sx = S[i][0] + (S[i + 1][0] - S[i][0]) * t, sy = S[i][1] + (S[i + 1][1] - S[i][1]) * t;
      return [sx + x * k * Math.cos(a) + curl * u * u, sy + x * k * Math.sin(a)];
    };
  }
  function tailNodes(tail, seed, blob) {
    const L = tail.length, bent = tailBend(tail);
    const s = blob || { cx: 0, cy: -L / 2, rx: tail.width / 2, ry: L / 2, step: tail.step, fluff: tail.fluff };
    return fluffy(s, seed).map(n => {
      const [x, y] = bent(n.x, n.y);
      return { ...n, x, y };
    });
  }
  // Returns where a rigid mark centered at (cx, cy) in the straight plume rides once the
  // tail is bent: a `translate(..) rotate(..) translate(..)` that moves the center onto
  // the bent tail and turns the mark with the spine at that point.
  function tailRide(tail, cx, cy) {
    const L = tail.length, bent = tailBend(tail);
    const u = Math.min(1.2, Math.max(0, -cy / L)), u0 = Math.max(0, Math.min(1.19, u - 0.005));
    const [ax, ay] = bent(0, -u0 * L), [bx, by] = bent(0, -(u0 + 0.01) * L), [X, Y] = bent(cx, cy);
    const turn = Math.atan2(bx - ax, ay - by) / DEG;
    return `translate(${num(X)} ${num(Y)}) rotate(${num(turn)}) translate(${num(-cx)} ${num(-cy)})`;
  }

  // ------------------------------------------------------------------ Specs

  const registry = new Map();
  // Each registered spec as its file writes it, before what it extends is laid under it, for the order of what it
  // gives (check).
  const written = new WeakMap();
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);

  function merge(a, b) {
    if (!isObj(a) || !isObj(b)) return b === undefined ? a : b;
    const out = { ...a };
    for (const k in b) out[k] = merge(a[k], b[k]);
    return out;
  }

  // Registers a spec under a name, which is its name whatever name the spec carries (a copy of another friend's, or
  // the friend it extends), so that a friend's seeds follow the name it is registered under. A spec that extends
  // another (a friend, or an abstract one: ABSTRACT) gives only where it differs from it.
  function define(name, spec) {
    let s = { name, ...spec };
    if (s.extends) { s = inherit(resolve(s.extends), s); delete s.extends; }
    s.name = name;
    registry.set(name, s);
    written.set(s, spec);
    return s;
  }
  function resolve(s) {
    if (typeof s !== 'string') return s;
    const r = registry.get(s) || ABSTRACT.get(s);
    if (!r) throw new Error(`phy_friends: unknown character "${s}"`);
    return r;
  }
  // A spec by name, or null for a name nothing defines (a film's working copy, kept under a name of its own); a spec
  // given is given back. For what can go on without the spec, such as an idle, which then takes the house's build.
  function find(s) {
    if (typeof s !== 'string') return s ?? null;
    return registry.get(s) || ABSTRACT.get(s) || null;
  }
  // A spec laid over the one it extends (merge), with its sections, and its palette's roles, in the house order
  // (ANATOMY), as a spec's file writes them.
  function inherit(base, spec) {
    const s = merge(base, spec);
    if (isObj(s.palette)) s.palette = ordered(s.palette, Object.keys(ANATOMY.roles));
    return ordered(s, ['name', ...Object.keys(ANATOMY.sections)]);
  }
  // An object with its keys in the given order, and the others after them in their own.
  function ordered(o, order) {
    const rank = k => (order.includes(k) ? order.indexOf(k) : order.length);
    return Object.fromEntries(Object.entries(o).map((entry, i) => [entry, i])
      .sort(([[a], i], [[b], j]) => rank(a) - rank(b) || i - j).map(([entry]) => entry));
  }
  // The palette role that colors a part (ANATOMY.roles): the role itself where the spec's palette gives it, else
  // `legacy`, the color that the part takes in a spec without the role (Claude's, and specs written before the roles).
  const roleOr = (spec, name, legacy) => (spec.palette && name in spec.palette ? name : legacy);

  // ---------------------------------------------------------------- Anatomy

  // Every friend drawn to the house template is made of the same parts, named the same way, so that one friend's spec
  // reads line for line against another's, and a part that a friend lacks is a decision rather than an oversight.
  // Claude, which keeps the shape of Claude Code's mascot, is the one friend outside it. check(spec) lists where a
  // spec departs from it.
  //   sections: a spec's sections, in order; each one marked true must be given, or be false where the friend has no
  //             such part (Terry has no hair). A friend that stands gives its seated paw and foot (stand.seat), or
  //             false for one that its seated drawing hides.
  //   roles:    the palette's roles, in order, each with the part that needs it ('' for every friend; null for a role
  //             that a friend may leave out). Each part takes its color from its role (the head from `head`, a hind
  //             foot from `foot`), never from a color of its own, so that the palette is the one table of a friend's
  //             colors; a role may name another role (paw: 'face') or its house shade (body: 'furShade'). The
  //             friend's other colors follow the roles.
  //   features: what an extra draws (its `feature`), grouped by where it sits, so that what friends share has one
  //             name: one friend's eyebrow dots are `brows` as much as another's.
  //   turns:    how the features turn with the friend (TURN), grouped by what they move with.
  const ANATOMY = {
    sections: {
      palette: true, head: true, face: true, ears: true, hair: true, eyes: true, blush: true, mouth: true, body: true,
      tail: true, stand: true, turn: false, extras: true, rig: true, views: false,
    },
    roles: {
      bg: '', fur: '', head: 'head', face: 'face', hair: 'hair', ear: 'ears', earRight: null, earInner: 'ears.inner',
      iris: 'eyes', irisRight: null, ink: 'mouth', blush: 'blush', tongue: 'mouth', body: 'body', tail: 'tail',
      arm: 'stand', paw: 'stand', pawRight: null, leg: 'stand', foot: 'stand',
    },
    features: {
      head: ['cheekRuff', 'neck', 'backHair', 'horns', 'antlers', 'blaze', 'brows', 'forehead', 'cheekMarks', 'eyePatch',
        'mask', 'muzzle', 'noseBand', 'glasses', 'cap', 'badge'],
      ears: ['earInner', 'earTufts', 'earFold', 'earTips', 'earLobes', 'earFront'],
      hair: ['locks', 'curl', 'crest', 'partings', 'streaks', 'lockTips', 'ponytail'],
      body: ['chest', 'belly', 'shoulders', 'armStripes', 'thighs', 'wings', 'crumbs'],
      clothes: ['bandana', 'neckerchief', 'hoodie', 'shirt', 'hem', 'hood', 'drawstrings', 'headphones', 'yukata',
        'collar', 'print', 'sash', 'bow', 'anklet', 'boots'],
      tail: ['tailTip', 'tailMarks', 'tailBase', 'tailUnderside', 'marbling'],
      limbs: ['cuffs', 'socks', 'toes', 'soles', 'hooves'],
    },
    // How the features turn with the friend (TURN): side-on, those of the face move with it, those on the front or the
    // back of the body (or of the head) go to its front or its back, those on its sides wrap round the near side, those
    // on the shoulders and the arms go with the near arm, and those that grow from the head as the ears do move with
    // the ears; from behind, those of the face and the front, and those that face forward (the insides of the ears, a
    // badge on a hat, a hoof's cleft), are hidden, those on the back are drawn over their part, and those on the sides
    // show where they are. Some are drawn only facing the viewer (frontal): soles, which face it only while the friend
    // sits, and glasses, which a turned drawing leaves out, as is the custom. Any other feature rides its part.
    turns: {
      face: ['blaze', 'brows', 'forehead', 'cheekMarks', 'eyePatch', 'mask', 'muzzle', 'noseBand'],
      front: ['chest', 'belly', 'bandana', 'neckerchief', 'collar', 'drawstrings', 'yukata', 'headphones'],
      back: ['backHair', 'ponytail', 'wings', 'bow', 'hood'],
      sides: ['thighs'],
      arms: ['shoulders', 'armStripes'],
      ears: ['horns', 'antlers'],
      forward: ['earInner', 'earTufts', 'earFront', 'badge', 'hooves'],
      frontal: ['soles', 'glasses'],
    },
    // The layers an extra may lie on (its `on`); 'ears', 'paws' and 'feet' mean both.
    layers: ['base', 'face', 'ears', 'earL', 'earR', 'hair', 'blush', 'body', 'scarf', 'tail', 'paws', 'pawL', 'pawR',
      'feet', 'footL', 'footR', 'ground'],
    // The parts of every friend's drawing that a pose moves, by the names that a mounted rig gives them (rig.parts):
    // what the code that animates a friend may rely on, whichever friend it is.
    parts: ['root', 'upper', 'head', 'base', 'face', 'earL', 'earR', 'hair', 'eyes', 'eyeL', 'eyeR', 'mouth', 'blush',
      'cheekL', 'cheekR', 'body', 'tail', 'legL', 'legR', 'footL', 'footR', 'armL', 'armR', 'pawL', 'pawR'],
    // The keys of the standing figure (stand) and of its seat, arms and legs.
    stand: {
      stand: ['seat', 'fit', 'ground', 'hips', 'arms', 'legs', 'tail'],
      seat: ['paw', 'foot', 'right', 'arms', 'legs'],
      arms: ['shoulder', 'angle', 'bend', 'length', 'width', 'taper', 'bands', 'paw', 'right'],
      legs: ['hip', 'spread', 'ankle', 'bow', 'knees', 'width', 'taper', 'bands', 'foot', 'right'],
    },
  };
  // The abstract friends, which a spec extends as a class extends an abstract one, and which are never listed: `friend`,
  // what every friend shares, and `house`, what every friend drawn to the house template shares besides (ANATOMY).
  const ABSTRACT = new Map([['friend', {
    palette: { bg: '#1c1d21' },
    eyes: { arc: 1 },  // The happy, closed and squint strokes span the whole eye.
  }]]);
  ABSTRACT.set('house', inherit(ABSTRACT.get('friend'), {
    palette: { leg: 'furShade' },  // The hind legs take the house shade, behind the forelegs and paws.
    eyes: { w: 13 },
    body: { onigiri: 1 },  // A rice ball: narrow under the chin, broad and round at the base.
    rig: { ground: 131 },  // Where the rig meets the ground (groundOf).
    // The close-up through which a friend is compared with a close-up of its reference (tools/pf.py compare).
    views: { closeup: { w: 1254, h: 1254, x: 450, y: 835, scale: 5.5, rotate: 20 } },
  }));

  // The parts whose color is a role's, by the path of their own `color` (or tongue) in a spec. The right one of a pair
  // (`right`) takes the pair's role, or its own where the palette gives one (earRight, irisRight, pawRight).
  const ROLE_COLORS = {
    'head.color': 'head', 'face.color': 'face', 'ears.color': 'ear', 'ears.right.color': 'earRight',
    'ears.inner.color': 'earInner', 'hair.color': 'hair', 'eyes.color': 'iris', 'eyes.right.color': 'irisRight',
    'mouth.color': 'ink', 'mouth.tongue': 'tongue', 'blush.color': 'blush', 'body.color': 'body', 'tail.color': 'tail',
    'stand.arms.color': 'arm', 'stand.arms.right.color': 'arm', 'stand.arms.paw.color': 'paw',
    'stand.arms.right.paw.color': 'pawRight', 'stand.legs.color': 'leg', 'stand.legs.right.color': 'leg',
    'stand.legs.foot.color': 'foot', 'stand.legs.right.foot.color': 'foot',
  };

  // Where a spec departs from the house anatomy (ANATOMY), as a list of plain sentences; empty when it keeps to it.
  function check(specOrName) {
    const spec = resolve(specOrName);
    return [checkSections, checkPalette, checkColors, checkStand, checkTurn, checkExtras].flatMap(departures => departures(spec));
  }
  const valueAt = (o, path) => path.split('.').reduce((v, k) => (v == null ? v : v[k]), o);

  // The sections: each one the house knows, the required ones given, in the house order.
  function checkSections(spec) {
    const own = written.get(spec) || spec;  // What the spec's file gives, in its order; what it extends fills the rest.
    const out = [], { sections } = ANATOMY, order = Object.keys(sections);
    const given = Object.keys(own).filter(k => k !== 'name' && k !== 'extends');
    for (const k of given) if (!(k in sections)) out.push(`"${k}" is not a section of the house anatomy`);
    for (const k of order) if (sections[k] && spec[k] === undefined) out.push(`no ${k}: give it, or false if the friend has none`);
    const known = given.filter(k => k in sections);
    if (known.join() !== order.filter(k => known.includes(k)).join()) out.push(`the sections are not in the house order (${order.join(', ')})`);
    return out;
  }

  // The palette: every role a part needs, in the house order before the friend's other colors, each naming a color.
  function checkPalette(spec) {
    const out = [], { roles } = ANATOMY, palette = spec.palette || {}, P = withShades(palette), names = Object.keys(palette);
    const needed = Object.entries(roles).filter(([, need]) => need === '' || (need && valueAt(spec, need)));
    for (const [role] of needed) if (!(role in palette)) out.push(`the palette has no ${role}`);
    const own = Object.keys((written.get(spec) || spec).palette || {});  // The palette as the spec's file writes it.
    const rolesGiven = own.filter(k => k in roles), others = own.filter(k => !(k in roles));
    if (own.join() !== [...Object.keys(roles).filter(k => rolesGiven.includes(k)), ...others].join()) {
      out.push(`the palette's roles do not come first, in the house order (${Object.keys(roles).join(', ')})`);
    }
    for (const k of names) if (!isHex(P[k])) out.push(`palette.${k} names no color ("${palette[k]}")`);
    return out;
  }

  const COLOR_KEYS = new Set(['fill', 'color', 'tongue', 'stripeColor']);
  // Walks every color reference in a spec outside its palette and views, calling visit(value, path).
  function visitColorRefs(o, visit, path = '') {
    if (Array.isArray(o)) o.forEach((v, i) => visitColorRefs(v, visit, `${path}[${i}]`));
    else if (isObj(o)) {
      for (const [k, v] of Object.entries(o)) {
        const p = path ? `${path}.${k}` : k;
        if (COLOR_KEYS.has(k)) visit(v, p);
        else if (k !== 'palette' && k !== 'views') visitColorRefs(v, visit, p);
      }
    }
  }

  // Every color the spec names is the palette's, a house shade of it, or a color written out; and each part takes its
  // role's color, not one of its own.
  function checkColors(spec) {
    const out = [], P = withShades(spec.palette || {});
    visitColorRefs(spec, (v, path) => {
      if (typeof v === 'string' && v !== 'none' && !isHex(v) && !isHex(P[v])) out.push(`${path} names no color of the palette ("${v}")`);
    });
    for (const [path, role] of Object.entries(ROLE_COLORS)) {
      if (valueAt(spec, path) !== undefined) out.push(`${path} is set: give the palette's ${role} instead`);
    }
    return out;
  }

  // The palette a render uses: the spec's colors plus the house shades that its palette roles or shape fields name.
  function paletteOf(specOrName) {
    const spec = resolve(specOrName), raw = spec.palette || {}, P = withShades(raw), used = new Set();
    for (const v of Object.values(raw)) if (typeof v === 'string') used.add(v);
    visitColorRefs(spec, v => { if (typeof v === 'string') used.add(v); });
    return Object.fromEntries(Object.entries(P).filter(([k]) => raw[k] !== undefined || used.has(k)));
  }

  // The standing figure's keys, and the seated paw and foot that it folds into.
  function checkStand(spec) {
    const out = [], s = spec.stand, keys = ANATOMY.stand;
    if (!s || !isObj(s)) return out;
    const only = (o, list, path) => o && Object.keys(o).forEach(k => list.includes(k) || out.push(`${path}.${k} is not a key of the standing figure`));
    only(s, keys.stand, 'stand');
    only(s.seat, keys.seat, 'stand.seat');
    only(s.arms, keys.arms, 'stand.arms');
    only(s.legs, keys.legs, 'stand.legs');
    for (const end of ['paw', 'foot']) {
      if (!s.seat || s.seat[end] === undefined) out.push(`stand.seat has no ${end}: give the seated ${end}, or false if the seated drawing hides it`);
    }
    return out;
  }

  // A friend's own numbers for turning are TURN's.
  function checkTurn(spec) {
    return isObj(spec.turn) ? Object.keys(spec.turn).filter(k => !(k in TURN)).map(k => `turn.${k} is not a number of the house's turn (TURN)`) : [];
  }

  // Each extra names a feature of the house's list, lies on a layer of the figure, and turns with a group of the house's
  // turns, if it names one.
  function checkExtras(spec) {
    const out = [], { features, layers, turns } = ANATOMY, all = Object.values(features).flat();
    (spec.extras || []).forEach((x, i) => {
      if (!all.includes(x.feature)) out.push(`extras[${i}] (on ${x.on}) names no feature of the house's list ("${x.feature}")`);
      if (!layers.includes(x.on)) out.push(`extras[${i}] lies on "${x.on}", which is not a layer of the figure`);
      if (x.turn !== undefined && x.turn !== 'none' && !(x.turn in turns)) out.push(`extras[${i}] turns with "${x.turn}", which is not a group of the house's turns`);
    });
    return out;
  }

  // ------------------------------------------------------------------- Rig

  // Every pose field is optional; anim.js blends the numeric fields additively.
  const POSE = {
    x: 0, y: 0,         // Whole-body offset (head units)
    squash: 0,          // Positive stretches up, negative squashes down (about the ground). A friend that stands squashes
                        // its body (SQUASH), and its head keeps its size and rides the top of the body
    tilt: 0,            // Head roll in degrees
    headX: 0, headY: 0, // Head offset from the body (head units), for nods and bobs
    turnX: 0, turnY: 0, // Head yaw and pitch, -1..1 (rendered as layer parallax)
    lookX: 0, lookY: 0, // Gaze direction, -1..1
    blink: 0,           // Eyelid closure, 0 open to 1 shut (only the open eye shape squashes)
    widen: 0,           // Eye size: positive widens (0.3 = 30% larger), negative squints
    lid: 0,             // A lid held over the open eyes, cut straight across: 0 none to 1 shut (heavy, sad or cross eyes)
    lidTilt: 0,         // The lid's slant in degrees: positive lowers its inner end (cross), negative raises it (sad)
    earL: 0, earR: 0,   // Extra outward ear rotation in degrees
    hair: 0,            // Hair sway in degrees
    tail: 0,            // Tail wag in degrees: positive swings the tip outward, negative tucks it in behind
    blush: 1,           // Blush opacity
    flush: 0,           // How far the blush spreads: 0 as drawn, 0.5 half as large again
    eyes: 'open',       // Eye state: 'open' | 'happy' | 'closed' | 'squint' | 'swirl' (eyeL / eyeR override it)
    mouth: null,        // Mouth shape: null = spec default; 'none' | 'w' | 'smile' | 'frown' | 'o' | 'v' | 'flat' | 'wobble' | 'open'
    show: null,         // The extras shown on cue: a space-separated list of their names (an extra's `show`)
    facing: 0,          // Which way the friend faces, in degrees about the vertical: 0 toward the viewer, 90 side-on to the
                        // viewer's right, 180 away, 270 side-on to the left. It snaps to the nearest of the four (TURN)
    yaw: 0,             // A turn added to facing, in degrees, through every angle between the quarters (turnaround.js)
    pitch: 0,           // A tip toward the viewer, in degrees: positive brings the top of the head forward (turnaround.js)
    roll: 0,            // A turn of the whole friend in the page, in degrees, clockwise, about the middle of its figure
    // The figure's limbs (spec.stand), on which a friend both sits and stands. A spec with stand: false always sits
    // and ignores the fields below.
    stance: 'sit',      // 'sit' | 'stand'
    rise: 0,            // How much further up than its stance (sit 0, stand 1) the friend is, the sum held to 0..1: the
                        // figure rises through every height between
    crouch: 0,          // How far the hips drop while the feet stay planted (head units); a plush leg shortens to take it up
    lean: 0,            // Upper-body lean in degrees: positive tips the head to the viewer's right. Standing, the upper body
                        // turns about the hips; seated, it turns about its seat, head and all, with its forepaws planted
    tip: 0,             // The whole standing figure's lean about its planted feet in degrees, positive to the viewer's
                        // right: the hips go with it and the legs reach back to the feet. It counts for less the lower
                        // the figure is, and for nothing while it sits
    armL: 0, armR: 0,   // Arm raise in degrees: 0 hangs at rest, 90 is held out level, 180 is straight up
    elbowL: 0, elbowR: 0, // Further bend along the arm in degrees: positive carries on the way it raises (a wave), negative curls the paw in
    legL: 0, legR: 0,   // Leg swing at the hip in degrees: positive kicks the foot outward
    stepL: 0, stepR: 0, // How far each foot is lifted off the ground (head units); the leg shortens to take it up
    over: null,         // The arms drawn whole in front, shoulder too, rather than tucked under the scarf and the head at the
                        // shoulder: 'armL', 'armR' or 'armL armR'
  };

  // Parallax depth per layer: how far each layer slides when the head turns.
  const DEPTH = { tail: -0.4, body: -0.15, earL: -0.5, earR: -0.5, face: 0.35, blush: 0.55, eyes: 0.6, mouth: 0.55, hair: 0.45 };

  // Poses laid one over another, field by field, the later over the earlier (the defaults, a view's pose, a rig's). A
  // field given as undefined counts as not given, so that it falls back to the one below rather than drawing NaN.
  function layered(...poses) {
    const out = {};
    for (const pose of poses) for (const k in pose || {}) if (pose[k] !== undefined) out[k] = pose[k];
    return out;
  }

  const LID_CLEARANCE = 2;     // How far above the eye the lid rests while it is up, in head units.
  // Where the rig meets the ground, in head units, for a spec without rig.ground: the house's (ABSTRACT), that of every
  // friend on the house template. groundOf lowers it by the drop of a taller body (bodyHeight).
  const DEFAULT_GROUND = ABSTRACT.get('house').rig.ground;
  const DEFAULT_NECK = [0, 50];  // The point about which the head tilts, for a spec without rig.neck.
  // Extras on these are drawn on both of the pair, in each one's own space.
  const BOTH = { ears: ['earL', 'earR'], paws: ['pawL', 'pawR'], feet: ['footL', 'footR'] };
  const EAR_DEFAULT = { base: [-70, -70], angle: 35, width: 60, length: 70 };
  const EYE_DEFAULT = { x: 35, y: 0, w: 14, h: 28, shape: 'pill', range: 6 };
  // A spec's ears and eyes with the defaults filled in, or null for a friend that has none (ears: false, eyes: false),
  // whose drawing keeps their parts (ANATOMY.parts) empty. A pose asks for them every frame, so each spec's are worked
  // out once (as its figure is: standFor) and shared, never to be changed by the caller.
  const once = (make, rev = null) => {
    const kept = new WeakMap();
    return spec => {
      if (Object(spec) !== spec) return make(spec);  // Not a spec to keep anything for.
      const stamp = rev ? rev() : 0, entry = kept.get(spec);
      if (!entry || entry.stamp !== stamp) {
        const value = make(spec);
        kept.set(spec, { stamp, value });
        return value;
      }
      return entry.value;
    };
  };
  const earsOf = once(spec => (spec.ears === false ? null : { ...EAR_DEFAULT, ...(spec.ears || {}) }));
  const eyesOf = once(spec => (spec.eyes === false ? null : { ...EYE_DEFAULT, ...(spec.eyes || {}) }));
  // The point about which a friend's head tilts, [x, y] in head units: its rig's neck, or the house's (DEFAULT_NECK).
  const neckOf = specOrName => { const spec = resolve(specOrName); return (spec.rig || {}).neck || DEFAULT_NECK; };
  const headColor = spec => roleOr(spec, 'head', 'fur');
  // Default tail: a bushy plume that curls up behind the left side of the body (see tailNodes).
  const TAIL_DEFAULT = {
    base: [-56, 102], angle: 55, length: 108, width: 58, curl: -50,
    fluff: [{ from: 150, to: 205, n: 2, len: 8, lean: 8, sym: true },
      { from: 216, to: 258, n: 2, len: 11, lean: 7, depth: 0.06, sym: true },
      { from: 262, to: 278, n: 1, len: 12 }],
  };

  // The standing figure: the friend's seated body, on two short legs, with two short arms hanging from its sides,
  // all in head space. Its feet touch the ground at `ground`, and the rig lifts it so that they stand on
  // rig.ground, where the seated friend's paws are: the body keeps its shape and its markings, so a friend that
  // stands up only grows its legs. Sitting is the same figure with its hips dropped and its limbs folded (seat).
  // Points given as [x, y] are measured from the center line on either side, as the eyes and blush are.
  // Arms and legs are soft hoses of a fixed length bent along a circular arc (limbArc); an arm is posed by its
  // angles, and a leg reaches for its foot, which stays planted while the hips move.
  //   seat:  the seated drawing's forepaw and hind foot, { paw, foot, right }, down to which the arms hang and into
  //          which the legs fold (standFor)
  //   fit:   any of STAND_FIT's numbers, for this friend
  //   ground, hips: where the feet touch, and the pivot of a lean (default: the hips' height on the center line)
  //   arms:  { shoulder, angle, bend, length, width, taper, color, bands, paw, right }
  //   legs:  { hip, spread, ankle, bow, knees, width, taper, color, bands, foot, right }
  //   tail:  { base, angle }, the tail's place while standing
  // `angle` is the arm's rest angle out from hanging straight down, and `bend` its rest bend (negative curls
  // the paw in), which is the way the arm hangs, and so leaves it as a pose swings it up (HANG). A leg runs from its
  // hip to an ankle `spread` farther out and `ankle` above the ground; `bow` lengthens it beyond that, so that it
  // bows out at rest; and with knees: false it never bows but shortens, as a stuffed toy's leg squashes, where
  // another would bend. Bands are sleeves, cuffs, socks and stripes: { from, to, color, grow, teeth, depth }, a
  // stretch of the limb between fractions from and to of its length, standing `grow` proud of it on each side,
  // whose upper edge may be cut into `teeth` points `depth` deep. A paw or a foot is an ellipse in its own space:
  // the origin at the end of the limb, +y carrying on along the arm (down, for a foot) and +x toward the center
  // line; the seated one (seat) rises into it. With `onigiri` ({ taper, square, belly, flat }), it is the rice ball
  // that fills the ellipse's box (outlineOf), and the seated ellipse settles into that as it rises (settledD). One
  // that the seat leaves out may be any shape. `right` holds overrides for the right side, as the ears' does. The
  // arms, paws, legs and feet take the palette's arm, paw, leg and foot (ANATOMY.roles); in a spec without those
  // roles, the arms and paws take the fur's color and the legs and feet the body's.
  // STAND_DEFAULT is the template: plush limbs, round-ended, with legs that squash rather than bend. Each limb narrows
  // toward its end (taper), so that the paw or the foot there is broader than the wrist or the ankle it sits on, as a
  // puppy's is: `width` is the limb's thickness where it leaves the body. An arm hangs in a soft curve, its paw
  // curling in toward the body's side (bend), never as a straight stick. A paw is a ball; a foot is a rice ball that
  // is its ellipse on top and flat underneath (onigiri: flat alone), so that the figure stands on its feet rather
  // than balancing on them, and whatever its owner drew on the ellipse still lies on the foot. The shapes are the
  // house's, of December 2026; the measures they are drawn at are STAND_FIT's story.
  const STAND_DEFAULT = {
    arms: { bend: -20, length: 34, width: 21, taper: 0.3, paw: { cx: 0, cy: 0, rx: 11.5, ry: 11.5 } },
    legs: { spread: 0, bow: 0, knees: false, width: 27, taper: 0.2, ankle: 13.5, foot: { cx: 0, cy: 2, rx: 15.5, ry: 10.5, onigiri: { taper: 0, square: 0, flat: 1 } } },
  };
  // Where the limbs and the ground go on a friend's body, unless its spec places them. The legs show `legs` below
  // the body's bottom, from hips `hip` of its half-width out and `hipUp` above its bottom. The shoulders sit
  // `shoulder` below its center, `inset` of an arm's width inside its outline, and each arm hangs `out` degrees
  // out from the outline below the shoulder (or from straight down, where the outline turns in), so that it runs
  // down the body's side and its paw shows past it. The figure folds its limbs as it sits: an arm with a seated paw
  // of its own (seat) hangs straight down to it from `forelegs` of the body's half-height below its center; without
  // a seated paw and foot, its feet slide out until they rest `feet` of the body's half-width out, beside its base,
  // and each arm swings in to reach for a paw resting `paws` [of the half-width out, above the ground], in front of
  // the body. A spec may change any of these for itself (stand.fit). These numbers, with the measures in
  // STAND_DEFAULT (the limbs' lengths and widths, the paw and the foot), ONIGIRI's taper and squareness, BODY's height
  // and TURN's numbers, are the ones phy chose on the tuning page (tools/tune.html) in December 2026: the even mix of
  // three bodies chosen there by eye, Terry's owner's of October 2026, which the code held until then, Fable 5.2's and
  // Gemini 4 Neon's, each number the mean of the three on its measure's nearest step. It has arms of a middling length
  // that hang from high on the body and a little out from it, and short legs set a little apart. What the tuning
  // page does not measure (ONIGIRI's belly, the limbs' tapers, the arms' bend, the foot's flat base, the seated haunch
  // and the side-on toe: HAUNCH, ROLL, TOE) is the house's. Each arm tucks under the scarf and the head for `tuck` of
  // its length from the shoulder (see render).
  const STAND_FIT = { legs: 26, hip: 0.36, hipUp: 14, shoulder: -11, inset: 0.3, out: 14, feet: 0.7, paws: [0.32, 12], forelegs: 0.05, tuck: 0.4 };
  // How tall the body of every friend that stands is, as a share of the height its own spec gives it. A taller body
  // keeps its top, under the chin, and reaches lower: it stretches downward with its markings and clothes (its
  // extras), what the spec places on it (the tail's root, and any shoulders or hips of its own) moves down with it,
  // and what rests on the ground (the seated paws and feet, the props, and the ground itself) drops as far as its
  // base does. The head stays where it is.
  const BODY = { height: 1.02 };
  // How far the body of a friend that stands squashes and stretches for each unit of the pose's squash. The figure
  // squashes about the ground, but the head keeps its size and rides the top of the body (poseState), so the body
  // takes more of it than the whole figure once did: as much more as the standing figure is tall, to the tips of its
  // ears, for the height of its body to the neck (about 2.8 for the house's figure), so that the head travels as far
  // as the top of the whole figure once did and a hop, a bounce and a landing read at least as strongly. A friend that
  // never stands (Claude) squashes whole, as it always has.
  const SQUASH = { body: 2.5 };
  // How a pose's squash scales a friend about its ground, [sx, sy]: the body of a friend that stands (`stand`, its
  // standFor()) by SQUASH.body as much, the whole of one that never stands as it is.
  function stretchOf(stand, squash = 0) {
    const gain = stand ? SQUASH.body : 1;
    return [1 - squash * gain * 0.5, stand ? Math.max(0.1, 1 + squash * gain) : 1 + squash];
  }
  // Whether a spec stands: it does unless it has stand: false or a body that is not a (fluffy) ellipse, on which the
  // limbs could not be fitted.
  function stands(spec) {
    const b = spec.body;
    return !(spec.stand === false || !b || b.nodes || b.tips || b.d || b.polys);
  }
  // A spec's body at BODY.height: how far it stretches (k) from its top (top), the ellipse it becomes (body), where a
  // point on it moves to (along), and how far its base drops (drop). A friend that never stands keeps its body.
  function bodyHeight(spec) {
    const k = BODY.height;
    if (k === 1 || !stands(spec)) return { k: 1, top: 0, body: spec.body, along: y => y, drop: 0 };
    const { cy, ry } = ellipse(spec.body), top = cy - ry;
    return { k, top, body: { ...spec.body, cy: top + ry * k, ry: ry * k }, along: y => (y > top ? top + (y - top) * k : y), drop: 2 * ry * (k - 1) };
  }
  // Where a friend's feet and seated paws touch the ground, in head units: its rig's ground, dropped with its body.
  function groundOf(specOrName) {
    const spec = resolve(specOrName);
    return ((spec.rig || {}).ground ?? DEFAULT_GROUND) + bodyHeight(spec).drop;
  }
  // Revision counters bumped whenever a shared tuning object (STAND_DEFAULT, STAND_FIT, ONIGIRI, BODY or TURN)
  // is mutated, so derived caches invalidate automatically without cloning specs.
  let standRev = 0, turnRev = 0;
  function trackTuning(obj, bump) {
    if (!obj || typeof obj !== 'object') return obj;
    for (const key of Object.keys(obj)) {
      let val = trackTuning(obj[key], bump);
      Object.defineProperty(obj, key, {
        enumerable: true, configurable: true,
        get() { return val; },
        set(next) {
          if (Object.is(val, next)) return;
          val = trackTuning(next, bump);
          bump();
        },
      });
    }
    return obj;
  }
  const bumpStand = () => { standRev++; turnRev++; };
  const bumpTurn = () => { turnRev++; };
  for (const tuning of [STAND_DEFAULT, STAND_FIT, ONIGIRI, BODY]) trackTuning(tuning, bumpStand);

  const standCache = new WeakMap();
  // The spec's standing figure with the defaults filled in, or null for a spec that never stands (stands).
  function standFor(specOrName) {
    const spec = resolve(specOrName);
    if (!stands(spec)) return null;
    const entry = standCache.get(spec);
    if (!entry || entry.rev !== standRev) {
      const value = standingFigure(spec);
      standCache.set(spec, { rev: standRev, value });
      return value;
    }
    return entry.value;
  }
  function standingFigure(spec) {
    const tall = bodyHeight(spec), s = standOnBody(spec.stand || {}, tall);
    const { cx, cy, rx, ry } = ellipse(tall.body), body = { ...tall.body, cx, cy, rx, ry };
    const F = { ...STAND_FIT, ...(s.fit || {}) }, bottom = body.cy + body.ry, fitted = fittedLimbs(body, s, F);
    const stand = {
      ground: s.ground ?? bottom + F.legs, tail: s.tail || null,
      arms: limbPair(spec, s, fitted, 'arms', roleOr(spec, 'arm', 'fur'), 'paw'),
      legs: limbPair(spec, s, fitted, 'legs', roleOr(spec, 'leg', body.color || roleOr(spec, 'body', 'chest')), 'foot'),
    };
    for (const S of ['L', 'R']) stand.legs[S] = grounded(stand.legs[S]);
    stand.hips = s.hips || [0, stand.legs.L.hip[1]];
    stand.tuck = F.tuck;
    stand.lift = stand.ground - groundOf(spec);
    stand.seat = seatFold(stand, body, s.seat || {}, F);
    return stand;
  }
  // A leg ends `ankle` above the ground, where the lower of its round end and its foot's bottom then touches it. A leg
  // that narrows toward its ankle (taper) has a smaller round end than its width gives, so an ankle set for the full
  // width, as the tuning page sets it for a thick leg, would leave the foot in the air: the ankle comes down until the
  // leg's end or the foot's bottom reaches the ground. A foot that is not an ellipse keeps the ankle it is given.
  function grounded(leg) {
    const foot = leg.foot, tall = foot.ry ?? foot.rx;
    if (leg.ankle == null || tall == null) return leg;
    const reach = Math.max((leg.width * (1 - (leg.taper || 0))) / 2, (foot.cy || 0) + tall);
    return leg.ankle > reach ? { ...leg, ankle: reach } : leg;
  }
  // The spec's stand section on its body at BODY.height (bodyHeight): the points it places on the body (shoulders,
  // hips, the tail's standing root) move along with the body, and what rests on the ground (the ground, the seated
  // paws and feet) drops with its base.
  function standOnBody(s, { along, drop }) {
    if (!drop) return s;
    const on = p => [p[0], along(p[1])], down = e => (e && e.cy !== undefined ? { ...e, cy: e.cy + drop } : e);
    const seated = x => ({ ...x, ...(x.paw ? { paw: down(x.paw) } : {}), ...(x.foot ? { foot: down(x.foot) } : {}) });
    return {
      ...s,
      ...(s.seat ? { seat: { ...seated(s.seat), ...(s.seat.right ? { right: seated(s.seat.right) } : {}) } } : {}),
      ...(s.ground != null ? { ground: s.ground + drop } : {}),
      ...(s.hips ? { hips: on(s.hips) } : {}),
      ...(s.tail && s.tail.base ? { tail: { ...s.tail, base: on(s.tail.base) } } : {}),
      ...(s.arms && s.arms.shoulder ? { arms: { ...s.arms, shoulder: on(s.arms.shoulder) } } : {}),
      ...(s.legs && s.legs.hip ? { legs: { ...s.legs, hip: on(s.legs.hip) } } : {}),
    };
  }
  // The limbs and the ground are fitted to the body (STAND_FIT) where the spec does not place them. The arm's slope is
  // measured down the outline over most of the arm's length.
  function fittedLimbs(body, s, F) {
    const arm = { ...STAND_DEFAULT.arms, ...(s.arms || {}) }, bottom = body.cy + body.ry;
    const sy = arm.shoulder ? arm.shoulder[1] : body.cy + F.shoulder, below = sy + arm.length * 0.9;
    const slope = Math.atan2(reachAt(body, below) - reachAt(body, sy), below - sy) / DEG;
    return {
      arms: { shoulder: [reachAt(body, sy) - arm.width * F.inset, sy], angle: Math.max(0, slope) + F.out },
      legs: { hip: [body.rx * F.hip, bottom - F.hipUp] },
    };
  }
  // A pair of limbs (kind 'arms' or 'legs') with their paws or feet (end): the template's, fitted to the body, then
  // the spec's own, each part in its role's color; the right one takes its `right` overrides, and the end's own role
  // (pawRight) where the palette gives one.
  function limbPair(spec, s, fitted, kind, color, end) {
    const D = STAND_DEFAULT, given = s[kind] || {}, base = { ...D[kind], ...fitted[kind], color, ...given };
    base[end] = { ...D[kind][end], color: roleOr(spec, end, given.color || color), ...(given[end] || {}) };
    // The right paw or foot takes its own role (pawRight) where the palette gives one; otherwise, like the left, its
    // pair's role (paw), and only without that the right limb's own color.
    const right = given.right || {}, own = roleOr(spec, `${end}Right`, null) || (end in (spec.palette || {}) ? null : right.color);
    const rightEnd = { ...base[end], ...(own ? { color: own } : {}), ...(right[end] || {}) };
    return { L: base, R: { ...base, ...right, [end]: rightEnd } };
  }
  // The figure folds its limbs as it sits. The seat gives the forepaw and the hind foot of the friend's seated
  // drawing (paw, foot): ellipses { cx, cy, rx, ry, rot } in head space, the left one's, with cx measured from the
  // center line, and right: { paw, foot } holding overrides for the right one. Each limb folds until its paw or
  // foot is that ellipse: the arm hangs down in front of the body to its paw, and the leg reaches its foot from
  // behind the body. A foot left out tucks under the body. Without a paw, the limbs fold toward their places in
  // STAND_FIT instead: the feet out beside the base and the paws reaching for the ground in front. `arms` and
  // `legs` override the folded limbs' numbers.
  function seatFold(stand, body, given, F) {
    const fold = { arms: {}, legs: {}, paw: {}, foot: {} };
    const floor = stand.ground - stand.lift;  // Where the seated paws touch (rig.ground)
    // A seated paw or foot with its defaults filled in, as ellipse() fills them, but with rot in degrees.
    const full = e => e && { ...e, ...ellipse(e), rot: e.rot || 0 };
    for (const S of ['L', 'R']) {
      const leg = stand.legs[S], arm = stand.arms[S], [sx, sy] = arm.shoulder, right = S === 'R' ? given.right || {} : {};
      const paw = full(given.paw && { ...given.paw, ...(right.paw || {}) }), foot = full(given.foot && { ...given.foot, ...(right.foot || {}) });
      if (paw) {
        // Seated, the arm hangs straight down in front of the body to its paw, from `forelegs` of the body's
        // half-height below its center, as a seated animal's forelegs do; one given length 0 folds into its paw.
        const width = Math.min(arm.width, 2 * Math.min(paw.rx, paw.ry));
        const length = Math.max(0, (given.arms || {}).length ?? paw.cy - (body.cy + body.ry * F.forelegs) - width / 2);
        fold.paw[S] = paw;
        fold.arms[S] = { shoulder: [paw.cx, paw.cy - length], angle: 0, bend: 0, length, width };
      } else {
        const reach = [sx - body.rx * F.paws[0], stand.ground - F.paws[1] - sy - stand.lift];
        fold.arms[S] = { angle: -Math.atan2(reach[0], reach[1]) / DEG, bend: 0 };
      }
      if (foot) {
        fold.foot[S] = foot;
        fold.legs[S] = { spread: foot.cx - leg.hip[0], ankle: floor - foot.cy, width: Math.min(leg.width, 2 * Math.min(foot.rx, foot.ry)) };
      } else fold.legs[S] = given.paw ? {} : { spread: Math.max(0, body.rx * F.feet - leg.hip[0]) };
      Object.assign(fold.arms[S], given.arms || {});
      Object.assign(fold.legs[S], given.legs || {});
    }
    fold.front = !!(fold.foot.L || fold.foot.R);  // Seated feet lie on the body, so the feet are drawn in front of it
    fold.base = body.cy + body.ry;  // Where the seated body rests on the ground, about which it leans (leanPivot)
    return fold;
  }
  // The side ('L' or 'R', the viewer's) away from a friend's tail while it stands, where a raised arm shows best: 'R'
  // for a friend without a tail.
  function freeSide(specOrName) {
    const spec = resolve(specOrName), stand = standFor(spec);
    if (!spec.tail) return 'R';
    const tail = { ...tailFor(spec), ...((stand && stand.tail) || {}) };
    return tail.base[0] > 0 ? 'L' : 'R';
  }
  // How far the rig lifts a standing friend so that its feet stand where its seated paws do.
  function standLift(specOrName) {
    const stand = standFor(specOrName);
    return stand ? stand.lift : 0;
  }
  // A figure rising does not grow straight up. Its feet come in under it first, while its hips are still down, so that
  // its weight is over them; then its hips rise; and its arms keep their seated fold, the paws going up with the body
  // rather than sliding out over the ground, until it is most of the way up, when they come down to hang at its sides.
  // Each happens over its share of the rise (RISE, from sitting at 0 to standing at 1), eased in and out. The feet
  // step in rather than slide, one after the other, the left in the first half of their share and the right in the
  // second, each lifting `step` head units at its step's middle, so that a foot on the ground never moves along it.
  // Sitting down goes the other way round: the arms come forward first, the hips sink, and the feet step out last.
  // The hips' share is one of the change's time rather than of its height (paced), and they settle into it at either
  // end: standUp and sitDown (anim.js) ease rise in and out, so a share of the height is quickest in its middle, and
  // the hips, which carry the whole upper body, would drop through it. Paced, they rise and sink no faster than they
  // did when they kept pace with the rise itself, and land on the seat softly. The tail's root, which the seated feet
  // and the hanging paws lie over, tucks in to the hips (TUCK) over the first `tuck` of the rise, as the feet start to
  // step in, and comes out again over the last, as the paws come down over it.
  const RISE = Object.freeze({ feet: [0, 0.45], hips: [0.2, 1], arms: [0.5, 1], step: 6, tuck: 0.1 });
  const risen = ([from, to], up) => {
    const u = Math.min(1, Math.max(0, (up - from) / (to - from)));
    return u * u * (3 - 2 * u);
  };
  // How far through its time a change of stance is once it has come `up` of the way: the inverse of the ease with
  // which standUp and sitDown move rise (anim.js's inOut, a cubic: 4s^3 of the way at s of the time, up to halfway,
  // and the same turned about the middle after), and the hips' share of that time.
  const paced = up => (up < 0.5 ? Math.cbrt(up / 4) : 1 - Math.cbrt(2 * (1 - up)) / 2), HIPS = RISE.hips.map(paced);
  // How far up a pose has the figure: up, from 0 sitting to 1 standing (its stance plus its rise); how far its hips
  // drop (crouch) and how far up they have come (hips, from 0 to 1); how far its limbs as a whole are folded toward
  // sitting (fold), its arms (arms) and each leg (legs: { L, R }: RISE); how far each foot is lifted in its step
  // (lifts: { L, R }); and how far its tail's root is tucked in to its hips (tuck, from 0 to 1: tailAt). Sitting is the
  // figure's hips dropped by the lift, with its limbs folded.
  function stanceFor(stand, p) {
    if (!stand) return { up: 0, crouch: 0, fold: 0, hips: 0, arms: 0, legs: { L: 0, R: 0 }, lifts: { L: 0, R: 0 }, tuck: 0 };
    const up = Math.min(1, Math.max(0, (p.stance === 'stand' ? 1 : 0) + (p.rise || 0))), hips = risen(HIPS, paced(up));
    const [from, to] = RISE.feet, mid = (from + to) / 2, steps = { L: risen([from, mid], up), R: risen([mid, to], up) };
    // A crouch, like the limbs' fields, counts for less the lower the figure is, and for nothing while it sits.
    return {
      up, crouch: Math.min(stand.lift, (p.crouch || 0) * up + stand.lift * (1 - hips)), fold: 1 - up, hips,
      arms: 1 - risen(RISE.arms, up), legs: { L: 1 - steps.L, R: 1 - steps.R },
      lifts: { L: RISE.step * Math.sin(Math.PI * steps.L), R: RISE.step * Math.sin(Math.PI * steps.R) },
      tuck: risen([0, RISE.tuck], up) * (1 - risen([1 - RISE.tuck, 1], up)),
    };
  }
  // How far a pose raises a friend's upper body (its head) above where it sits, in head units.
  function riseOf(specOrName, pose) {
    const stand = standFor(specOrName);
    return stand ? stand.lift - stanceFor(stand, layered(POSE, pose)).crouch : 0;
  }

  // A limb: a hose that leaves `base` at angle a0 (radians; 0 is +x and pi/2 is down) and turns steadily by
  // `turn` radians over its length L, as a circular arc. at(s) is the point s along it and the direction there.
  function limbArc([bx, by], a0, turn, L) {
    const k = L > 1e-6 ? turn / L : 0;
    return s => {
      const a = a0 + k * s;
      if (Math.abs(k) < 1e-6) return [bx + Math.cos(a0) * s, by + Math.sin(a0) * s, a];
      return [bx + (Math.sin(a) - Math.sin(a0)) / k, by + (Math.cos(a0) - Math.cos(a)) / k, a];
    };
  }
  // The outline of a stretch of a limb, from fraction f0 to f1 of its length L, `grow` proud of it on each
  // side. Its width runs from `width` at the base, narrowing by `taper` toward the end. An end of the limb is
  // rounded; a cut across it is square, and a cut nearer the base may be cut into `teeth` points `depth` deep. A
  // `haunch` rounds one side of the limb out in its middle, as a thigh folded over its foot does, by up to that share
  // of the lesser of the limb's width and its length: the side on its left as it runs for a positive haunch, and on
  // its right for a negative one. Its bands round out with it.
  function limbNodes(at, L, { width, taper = 0, from: f0 = 0, to: f1 = 1, grow = 0, teeth = 0, depth = 5 }, haunch = 0) {
    const half = s => (width * (1 - (L > 0 ? (taper * s) / L : 0))) / 2 + grow;
    const n = Math.max(3, Math.ceil((L * (f1 - f0)) / 6)), side = [[], []], round = Math.min(width, L) * Math.abs(haunch);
    for (let i = 0; i <= n; i++) {
      const u = f0 + ((f1 - f0) * i) / n, s = L * u, [x, y, a] = at(s), h = half(s), cut = (i === 0 && f0 > 0) || (i === n && f1 < 1);
      const swell = 4 * u * (1 - u) * round, h0 = h + (haunch > 0 ? swell : 0), h1 = h + (haunch < 0 ? swell : 0);
      side[0].push({ x: x - Math.sin(a) * h0, y: y + Math.cos(a) * h0, c: cut });
      side[1].push({ x: x + Math.sin(a) * h1, y: y - Math.cos(a) * h1, c: cut });
    }
    const cap = (s, from) => {
      const [x, y, a] = at(s), h = half(s);
      return [1, 2, 3].map(j => ({ x: x + Math.cos(a + from - (j * Math.PI) / 4) * h, y: y + Math.sin(a + from - (j * Math.PI) / 4) * h }));
    };
    const nodes = [...side[0], ...(f1 >= 1 ? cap(L * f1, Math.PI / 2) : []), ...side[1].slice().reverse()];
    if (f0 <= 0) nodes.push(...cap(0, -Math.PI / 2));
    else if (teeth > 0) {
      const [, , a] = at(L * f0), [b, e] = [side[1][0], side[0][0]];
      for (let i = 1; i < 2 * teeth; i++) {
        const u = i / (2 * teeth), tip = i % 2 ? depth : 0;
        nodes.push({ x: b.x + (e.x - b.x) * u - Math.cos(a) * tip, y: b.y + (e.y - b.y) * u - Math.sin(a) * tip, c: true });
      }
    }
    return nodes;
  }
  // An ellipse as a path: its center c, its radii, and the angle of its first axis (radians).
  function ellipseAt([cx, cy], rx, ry, a) {
    const ux = Math.cos(a) * rx, uy = Math.sin(a) * rx, arc = `A${num(rx)} ${num(ry)} ${num(a / DEG)} 1 1 `;
    return `M${num(cx + ux)} ${num(cy + uy)}${arc}${num(cx - ux)} ${num(cy - uy)}${arc}${num(cx + ux)} ${num(cy + uy)}Z`;
  }
  // A leg stretches up to STRETCH times its length before its foot leaves the ground, and bows out until its
  // chord is FOLD of its length.
  const STRETCH = 1.15, FOLD = 0.3;
  // The bend (radians) at which an arc of length L spans a chord of length c, from sin(b/2) / (b/2) = c / L.
  function bendFor(c, L) {
    const r = Math.max(FOLD, Math.min(1, c / L));
    let lo = 0, hi = 2 * Math.PI - 1e-3;
    for (let i = 0; i < 40; i++) {
      const b = (lo + hi) / 2;
      if (Math.sin(b / 2) / (b / 2) > r) lo = b; else hi = b;
    }
    return (lo + hi) / 2;
  }
  // The point of the upper body's frame about which it leans: the hips while the figure stands, and the middle of the
  // seat (where the seated body rests on the ground) once it sits, part of the way between as it folds (fold), so that
  // a seated friend leans from its seat, head and all, rather than rolling its base into the ground. Without a lean,
  // the hips, so that a pose without one is worked out exactly as it always was.
  function leanPivot(stand, lean, fold) {
    return lean && fold ? [stand.hips[0], lerp(fold, stand.hips[1], stand.seat.base)] : stand.hips;
  }
  // How far a figure folded toward sitting by `fold` plants its limbs as it leans by `lean` degrees (limbsFor): not at
  // all for a sway of PLANT[0] degrees or less, such as the idle's breath, which the upper body takes alone and which
  // so costs a seated friend no outline from frame to frame, and wholly from PLANT[1] degrees; and not at all standing.
  const PLANT = [1, 3];
  const planted = (lean, fold) => fold * Math.min(1, Math.max(0, (Math.abs(lean) - PLANT[0]) / (PLANT[1] - PLANT[0])));
  // A point of the figure (in the root's frame, before the lift) where the pose's tip puts it: turned by `tip`
  // (radians) about the ground below the hips, between the planted feet.
  function tipped(stand, [x, y], tip) {
    const [u, v] = rot(x - stand.hips[0], y - stand.ground, tip);
    return [stand.hips[0] + u, stand.ground + v];
  }
  // An arm's rest bend is the way it hangs, so it straightens out as a pose swings the arm away from hanging, and is
  // gone once the arm has swung HANG degrees: a wave, a cheer or a reach is the pose's own, whatever the hang.
  const HANG = 60;
  // How far a seated thigh rounds out over its foot (limbNodes), as a share of the leg's width; and how far a foot
  // rolls as it steps in or out on the way up or down, in degrees for each unit that the step lifts it (stanceFor).
  const HAUNCH = 0.65, ROLL = 2;
  // Every limb of the standing figure for a pose: the hose of each arm and leg ({ at, L, a, spec }), where it
  // ends, and its paw's or foot's transform. The arms hang from the upper body and are drawn in its group, which
  // leans (leanPivot), drops by crouch and tips about the feet (tipped), so they are given in its own frame, with
  // where each paw hangs at rest (rest); each leg runs from its hip, carried with the upper body, to its foot, which
  // stays planted where the leg's swing and step put it. A leg too long for that bows out, and one too short
  // stretches a little and then lifts its foot. Seated, a lean leaves the forepaws where they rest: each arm reaches
  // back to its paw from its shoulder, carried with the body, as a leg reaches for its foot (planted). A seated sway,
  // though, the arms and the legs ride as they are, and the upper body's group alone turns. The arms and each leg fold
  // toward sitting by their own shares (arms; legs, { L, R }: stanceFor), each foot lifted by its step as it goes
  // (lifts, { L, R }), and the lean by the whole figure's (fold).
  function limbsFor(stand, p, crouch = p.crouch || 0, fold = 0, arms = fold, legs = { L: fold, R: fold }, lifts = { L: 0, R: 0 }) {
    const lean = (p.lean || 0) * DEG, tip = (p.tip || 0) * DEG, [px, py] = leanPivot(stand, lean, fold);
    const k = planted(p.lean || 0, fold), legLean = lean * (1 - fold + k);
    const carry = (x, y) => {
      const [u, v] = rot(x - px, y - py, legLean), at = [px + u, py + v + crouch];
      return tip ? tipped(stand, at, tip) : at;
    };
    // A limb folded toward sitting by k: its numbers (and points) part of the way to the folded limb's.
    const folded = (limb, seat, k) => {
      if (!k) return limb;
      const out = { ...limb };
      for (const key in seat) out[key] = Array.isArray(seat[key]) ? seat[key].map((v, i) => lerp(k, limb[key][i], v)) : lerp(k, limb[key] || 0, seat[key]);
      return out;
    };
    const out = {};
    for (const [S, d] of [['L', 1], ['R', -1]]) {
      // The way a limb's pose swings it: outward facing the viewer, and forward on either side for a figure side-on; a
      // figure turned freely (turnaround.js) gives each limb its own (swing).
      const w = stand.swing ? stand.swing[S] : stand.forward ? -stand.forward : d;
      const arm = folded(stand.arms[S], stand.seat.arms[S], arms), [sx, sy] = arm.shoulder, base = [-d * sx, sy];
      const swung = p[`arm${S}`] || 0, hang = Math.max(0, 1 - Math.abs(swung) / HANG);
      const a0 = (90 + d * arm.angle + w * swung) * DEG, turn = w * (arm.bend * hang + (p[`elbow${S}`] || 0)) * DEG;
      const home = limbArc(base, (90 + d * arm.angle) * DEG, w * arm.bend * DEG, arm.length)(arm.length);
      let arc = limbArc(base, a0, turn, arm.length), span = arm.length, tilt;
      if (lean && k) {
        // The paw stays where it would be without the lean: the upper body's lean undone about its pivot. The arm
        // reaches for it as a leg does, and the paw keeps the way up it had; the further the figure is folded toward
        // sitting (and the more it leans beyond a sway), the more the arm plants its paw rather than swinging with it.
        const [ex, ey, ea] = arc(span), [u, v] = rot(ex - px, ey - py, -lean), want = [px + u, py + v];
        const c = Math.hypot(want[0] - base[0], want[1] - base[1]), chord = Math.atan2(want[1] - base[1], want[0] - base[0]);
        const reach = c > span ? Math.min(c, span * STRETCH) : span, b = c < reach ? bendFor(c, reach) : 0;
        span = lerp(k, arm.length, reach);
        arc = limbArc(base, lerp(k, a0, chord + (w * b) / 2), lerp(k, turn, -w * b), span);
        tilt = lerp(k, arc(span)[2], ea - lean) - Math.PI / 2;
      }
      out[`arm${S}`] = { at: arc, L: span, spec: arm, end: arc(span), rest: home, ...(tilt === undefined ? {} : { tilt }) };

      const leg = folded(stand.legs[S], stand.seat.legs[S], legs[S]), [hx, hy] = leg.hip, foot = leg.foot;
      const ankle = leg.ankle ?? (foot.cy || 0) + (foot.ry ?? foot.rx ?? 0);
      const rest = [-d * (hx + leg.spread), stand.ground - ankle], swing = w * (p[`leg${S}`] || 0) * DEG;
      const [ox, oy] = rot(rest[0] + d * hx, rest[1] - hy, swing);
      const hip = carry(-d * hx, hy), want = [-d * hx + ox, hy + oy - (p[`step${S}`] || 0) - lifts[S]];
      const L = Math.hypot(rest[0] + d * hx, rest[1] - hy) * (1 + (leg.bow || 0));
      const c = Math.hypot(want[0] - hip[0], want[1] - hip[1]), chord = Math.atan2(want[1] - hip[1], want[0] - hip[0]);
      // A leg bows out to its tightest (FOLD) and then shortens, so that a deep crouch never sinks the foot; a leg
      // without knees shortens at once.
      const knees = leg.knees !== false;
      const length = c > L ? Math.min(c, L * STRETCH) : knees ? Math.min(L, c / FOLD) : c, b = knees && c < length ? bendFor(c, length) : 0;
      const legArc = limbArc(hip, chord + (w * b) / 2, -w * b, length);
      // A foot that its step lifts on the way up or down rolls with it, its heel leaving first and its toes last.
      const roll = (stand.swing ? -stand.swing[S] : stand.forward || -d) * ROLL * lifts[S] * (2 * legs[S] - 1) * DEG;
      out[`leg${S}`] = { at: legArc, L: length, spec: leg, end: legArc(length), tilt: swing * 0.5 + roll };
    }
    return out;
  }

  // --------------------------------------------------------------- Turning

  // Every friend that stands also turns, as South Park's cut-out characters do: not through every angle but in quarter
  // turns (pose.facing, in degrees about the vertical): toward the viewer (0), side-on to the viewer's right (90), away
  // from the viewer (180), or side-on to the left (270). A turned friend is drawn from its own spec by the rules below,
  // never from a drawing of its own, so that it turns the same way after any change to its spec or to the house's
  // figure (STAND_FIT, ONIGIRI, BODY). Where the spatially right turn looks worse than a cheat, the cheat wins: one eye
  // side-on, glasses left out, an eye over the hair.
  // Side-on, each part of the head and the body lies on a plane that slides toward the way the friend faces and
  // narrows: a point at x facing the viewer lies at t + k·x. The face comes forward and narrows until its near eye sits
  // `eye` of the head's half-width ahead of the middle and its front edge reaches `reach` of it, and carries that eye
  // and the near cheek, which keep their shape, the mouth, and the markings of the face (ANATOMY.turns.face), which
  // come in with the head above the eyes; a small mark keeps its shape too, and one across the face (a blaze, an
  // emblem) at least `patch` of its width. The face's own patch keeps its front edge but is `patch` as wide, so that a
  // white face still reads. The far eye and cheek are hidden, as is whatever lies wholly on the far side of the center
  // line (extraPlane); a dotted mark turns dot by dot, no dot wider than it is facing the viewer. The near eye lies
  // over the hair. The head is `head` as wide, and loses the tufts in front of it. The hair bends from the head, where
  // its top lies, to the face at the eyes, so that a crown stays on the head and a fringe goes with the face, and hair
  // that covers the crown (at least `crown` of the head's width) keeps covering the side of the head (hairAt). The ears
  // close up to `ears` of their spacing, `earBack` of the head's half-width behind its middle, tilted out by only
  // `earTilt` of their angle (a folded ear keeps its fold) and `earWidth` as broad, the far one first and showing its
  // back, in its house shade where it is the head's color; horns and antlers stand with them, as broad, but for the far
  // one. The body is `body` as wide; what lies on its front (ANATOMY.turns.front) comes forward, `front` as wide
  // (`scarf` round the neck), until its front edge reaches the body's, hanging forward where it is wider than the body,
  // and what lies on its back (ANATOMY.turns.back) goes to its back. What lies on one side (ANATOMY.turns.sides, and
  // any marking of the head or the body wholly on one half) wraps round the near side, and hides on the far one; a mark
  // on the shoulder or the arm (ANATOMY.turns.arms) goes with the near arm. The limbs close up to `limbs` of their
  // spacing and hang down, the far ones behind, each arm's rest bend curling its paw forward, and swing forward for a
  // positive angle on either side; the feet point forward by `toes` of their width; seated, the forepaws come `paws` of
  // the body's half-width forward and the hind feet `feet` of it. The tail's root goes to the body's back, `tailRoot`
  // of the way out to its edge.
  // From behind, the friend is its own mirror image, as it would be turned round: the face and what lies on the front
  // are hidden, though the head keeps the outline its face gives it, as is what faces forward (ANATOMY.turns.forward);
  // what lies on the back is drawn over its part, in its own color rather than its shade for a spec with `backLit`; the
  // ears show their backs, in their house shade where they are the head's color; the arms hang behind the body while it
  // sits and beside it, under the head, once it rises; hair that covers the crown lies over the head, and a narrower
  // forelock or crest under it (`backHair` 'auto'; or 'over', 'under' or 'none'); and the tail, its root `tail` of the
  // way out from the middle of the back, is drawn over everything. Soles and glasses (ANATOMY.turns.frontal) show only
  // toward the viewer. A spec changes any of these numbers for itself (spec.turn), and an extra's own `turn` names the
  // group of ANATOMY.turns it turns with, or 'none' to ride its part as it is.
  const TURN = {
    head: 0.95, eye: 0.54, reach: 0.86, patch: 0.55, crown: 0.6, ears: 0.32, earBack: 0.13, earTilt: 0.35, earWidth: 0.75, body: 0.79,
    front: 0.55, scarf: 0.7, limbs: 0.26, toes: 0.4, paws: 0.55, feet: 0.25, tailRoot: 0.8, tail: 0.4, backHair: 'auto', backLit: false,
  };
  trackTuning(TURN, bumpTurn);
  // The quarter turn nearest a pose's facing: 0, 90, 180 or 270.
  const quarterOf = facing => ((Math.round((facing || 0) / 90) % 4) + 4) % 4 * 90;
  // A plane of a friend turned side-on: a point at x facing the viewer lies at t + k·x.
  const plane = (t, k) => ({ t, k, at: x => t + k * x });
  const SAME = plane(0, 1);
  const turnCache = new WeakMap();
  // How a spec is drawn facing `facing` (quarterOf): null while it faces the viewer, and for a friend that never stands
  // (Claude), which never turns either.
  function turnOf(spec, facing) {
    const quarter = quarterOf(facing);
    if (!quarter || !stands(spec)) return null;
    let entry = turnCache.get(spec);
    if (!entry || entry.rev !== turnRev) {
      entry = { rev: turnRev, byQuarter: {} };
      turnCache.set(spec, entry);
    }
    return entry.byQuarter[quarter] || (entry.byQuarter[quarter] = turning(spec, quarter));
  }
  // A pose may also turn a friend through any angle (yaw, in degrees, added to its quarter turn) and tip it toward or
  // away from the viewer (pitch), which lib/fwiends/src/turnaround.js draws as a free turn: an object that answers, at
  // each place below where a quarter turn decides something, for the angle between quarters (its `free` is true).
  // Without that module, for a friend that never stands, or for a yaw of whole quarter turns without a pitch, a pose
  // turns as the quarters do, so that a pose without yaw or pitch is drawn exactly as it always was.
  let freeTurn = null;
  function turnFor(spec, p) {
    const yaw = p.yaw || 0, pitch = p.pitch || 0, facing = quarterOf(p.facing) + yaw;
    if (freeTurn && stands(spec) && (Math.abs(yaw - 90 * Math.round(yaw / 90)) > 1e-6 || pitch)) return freeTurn(spec, facing, pitch);
    return turnOf(spec, facing);
  }
  // Whether a friend's hair is a mop, which covers its crown, rather than a forelock or a crest: as wide as `crown` of
  // the head's half-width.
  const isMop = (spec, T) => !!spec.hair && Math.abs(spec.hair.cx || 0) + (spec.hair.rx ?? 50) >= T.crown * ellipse(spec.head || {}).rx;
  // The turn of a spec to a quarter: its numbers (T); from behind, whether its hair lies over its head; and side-on,
  // which way it faces (f: 1 to the viewer's right), its near and far sides (L, the viewer's left facing us, is near
  // facing right), and the planes of its parts.
  function turning(spec, quarter) {
    const T = { ...TURN, ...(spec.turn || {}) };
    if (quarter === 180) return { quarter, back: true, T, hair: T.backHair === 'auto' ? (isMop(spec, T) ? 'over' : 'under') : T.backHair };
    // A friend without eyes turns as though it had the house's: its face's plane is laid out the same way.
    const f = quarter === 90 ? 1 : -1, eye = eyesOf(spec) || EYE_DEFAULT;
    const head = ellipse(spec.head || {}), face = spec.face && ellipse(spec.face);
    // The face's plane puts the near eye `eye` of the head's half-width ahead of its middle and the face's front edge
    // `reach` of it, which sets how narrow the face is.
    const faceHalf = face ? Math.abs(face.cx) + face.rx : eye.x + eye.w;
    const k = Math.min(1, Math.max(0.1, ((T.reach - T.eye) * head.rx) / (faceHalf + eye.x)));
    const facePlane = plane(f * (T.eye * head.rx + k * eye.x), k);
    // The hair bends from the head to the face: from its top, which lies on the head's plane, so that a crown stays on
    // the head, down to the eyes, below which it lies on the face's, so that a fringe or a lock beside the face goes
    // with the face; in between, on a plane part of the way from the one to the other (hairAt).
    // Hair that covers the crown (a mop) keeps covering the side of the head: outward of the near eye, it runs from where
    // the bend puts that eye's column back to its own outer edge, which stays where it is.
    const top = spec.hair ? extentOf(spec.hair).y0 : 0, headPlane = plane(0, T.head), mop = isMop(spec, T);
    const outer = spec.hair ? (f > 0 ? extentOf(spec.hair).x0 : extentOf(spec.hair).x1) : 0, column = -f * eye.x;
    const hairAt = (y, x) => {
      const u = Math.min(1, Math.max(0, (y - top) / Math.max(1, eye.y - top)));
      const bent = plane(u * facePlane.t, headPlane.k + u * (facePlane.k - headPlane.k));
      if (!mop || x === undefined || f * x >= f * column || Math.abs(column - outer) < 1) return bent;
      const hinge = (bent.at(column) - headPlane.at(outer)) / (column - outer);
      return plane(headPlane.at(outer) - hinge * outer, hinge);
    };
    // The face's patch keeps its front edge on the face's plane but is wider (`patch`), so that a white face or muzzle
    // still reads side-on; the near cheek keeps inside it.
    const patchK = Math.max(k, T.patch), patch = plane(facePlane.at(f * faceHalf) - patchK * f * faceHalf, patchK);
    const edge = patch.at(-f * faceHalf), rx = (spec.blush && spec.blush.rx) || 0;
    const cheek = x => (face ? f * Math.max(f * facePlane.at(x), f * edge + rx) : facePlane.at(x));
    const side = T.body * ellipse(bodyHeight(spec).body).rx;
    return {
      quarter, T, f, near: f > 0 ? 'L' : 'R', far: f > 0 ? 'R' : 'L', eye, hairAt, cheek,
      planes: {
        head: headPlane, face: facePlane, patch,
        ears: plane(-f * T.earBack * head.rx, T.ears), body: plane(0, T.body),
        limbs: plane(0, T.limbs), paws: plane(f * T.paws * side, T.limbs), feet: plane(f * T.feet * side, T.limbs),
      },
    };
  }
  // A fluffy shape of the head side-on, which loses the one of each mirrored pair of tufts that lies in front, where the
  // face is, so that the head's front is the plain curve of its outline (fluffy).
  const trimmed = (shape, turn) => symmetricFor(shape && shape.fluff && turn && !turn.back ? { ...shape, trim: turn.f, ...(turn.free ? { trimBy: turn.trimBy } : {}) } : shape, turn);
  // A free turn draws the head's, the body's, the face's and a mop's outlines part of the way to symmetric (symBy),
  // and an extra on the head as far as it says (its own symBy).
  const symmetricFor = (shape, turn) => (shape && turn && turn.free && turn.symBy && shape.symBy === undefined ? { ...shape, symBy: turn.symBy } : shape);
  // The plane that each layer of the figure lies on side-on (the hair bends instead: hairAt; the ears, the tail and the
  // limbs move by their numbers).
  const LAYER_PLANES = { base: 'head', face: 'patch', blush: 'face', body: 'body', scarf: 'body' };
  // The marks whose pieces turn as one: a piece of one that lies on the far side stays while another crosses the
  // center line (K3V1N's forehead glyph), where a lone far piece (a far brow) is hidden.
  const EMBLEMS = ['forehead', 'badge'];
  // The things worn on the front whose pieces turn as one, against the front edge: a neckerchief's knot and its ends.
  const KNOTS = ['neckerchief'];
  // The least share of its width that a lock or a mark on the hair keeps side-on, so that it still reads as one.
  const LOCK = 0.5;
  // The group of ANATOMY.turns an extra turns with: its own `turn`, its feature's group, or its layer's: the face's for
  // what lies on the face or the cheeks, and the front's for the scarf (a ruff or a bib); null to ride its part.
  function turnGroupOf(x) {
    if (x.turn) return x.turn === 'none' ? null : x.turn;
    const group = Object.keys(ANATOMY.turns).find(g => ANATOMY.turns[g].includes(x.feature));
    return group || (x.on === 'face' || x.on === 'blush' ? 'face' : x.on === 'scarf' ? 'front' : null);
  }
  const HIDDEN = { show: false };
  // From behind, a spec with `backLit` draws what lies on its back in a house shade (shaded facing the viewer, as it lies
  // behind the head or the body) in that color itself, since it is now in front: Teni's back hair. A free turn says
  // so of each such mark it draws over its part (lit).
  function backLit(spec, turn, x, turned) {
    const base = typeof x.fill === 'string' && x.fill.endsWith('Shade') && x.fill.slice(0, -5);
    return turn && (turn.back || (turned && turned.lit)) && turn.T.backLit && turnGroupOf(x) === 'back' && base && base in (spec.palette || {}) ? { ...x, fill: base } : x;
  }
  // The pieces in which an extra turns side-on: each dot of a dotted one (polys) on its own, so that a dot on the far
  // side hides and one on the near side wraps round where it lies; any other extra whole.
  const turnedPieces = (x, sideOn) => (sideOn && x.polys && x.polys.length > 1 ? x.polys.map(p => ({ ...x, polys: [p] })) : [x]);
  // How an extra on `layer` is drawn turned: whether it shows, whether it lies under its part, and side-on, the
  // transform that moves it from its layer's plane onto its own (extraPlane).
  function turnedExtra(spec, turn, x, layer) {
    const group = turnGroupOf(x), under = !!x.under;
    if (!turn) return { show: true, under, move: '' };
    if (turn.free) return turn.extra(x, layer, group);
    if (group === 'frontal') return HIDDEN;
    if (turn.back) return group === 'face' || group === 'front' || group === 'forward' ? HIDDEN : { show: true, under: group === 'back' ? false : under, move: '' };
    if (group === 'forward' && layer === `ear${turn.far}`) return HIDDEN;  // The far ear shows its back side-on.
    const own = extraPlane(spec, turn, x, layer, group), on = turn.planes[LAYER_PLANES[layer]] || SAME;
    if (own === HIDDEN) return HIDDEN;
    if (!own || own === on) return { show: true, under, move: '' };
    return { show: true, under, move: `matrix(${num(own.k / on.k)} 0 0 1 ${num((own.t - on.t) / on.k)} 0)` };
  }
  // The pieces of one mark: the extras of an extra's feature on its layer that lie on the same side of the center line
  // as it (side: -1, 1, or 0 for those that cross it; null for all of them), where they lie together (extentOf), and
  // whether the mark is a dotted one (`dotted`: every piece a dot, as a print's are), whose dots are shapes of their own.
  function piecesOf(spec, x, side) {
    const pieces = (spec.extras || []).flatMap(o => turnedPieces(o, true)).filter(o => o.feature === x.feature && o.on === x.on)
      .map(o => ({ ...extentOf(o), dot: !!o.polys })).filter(e => side === null || e.side === side);
    const x0 = Math.min(...pieces.map(e => e.x0)), x1 = Math.max(...pieces.map(e => e.x1));
    const y0 = Math.min(...pieces.map(e => e.y0)), y1 = Math.max(...pieces.map(e => e.y1));
    return { x0, x1, y0, y1, w: Math.max(-x0, x1), y: (y0 + y1) / 2, side, dotted: pieces.every(e => e.dot) };
  }
  // Where an extra lies side-on: its plane, null to ride its layer, or HIDDEN. What lies wholly on one side of the
  // center line (a brow, a cheek mark, a lock, a shoulder patch, a horn) is hidden on the far side; on the near side, a
  // small mark of the face keeps its shape, as the eye does, a mark on the shoulder or the arm goes with the near arm,
  // and a marking of the head or the body wraps round it where it lies (wrapAt). What crosses the line moves with its
  // group: with the face, keeping at least `patch` of its width (a blaze, an emblem); against the front edge, `front` as
  // wide (`scarf` for a ruff or a bib), hanging forward where it is wider than the body; or about the back edge, keeping
  // what it reaches past the outline. A one-sided mark on the back reaches out behind from the back edge. The pieces of
  // one mark (piecesOf) share one plane, as do all the pieces of a knot worn on the front (KNOTS).
  function extraPlane(spec, turn, x, layer, group) {
    const { planes, T, f } = turn, own = extentOf(x), crosses = own.side === 0, crossed = piecesOf(spec, x, 0).x0 < Infinity;
    const emblem = EMBLEMS.includes(x.feature) && crossed, knot = KNOTS.includes(x.feature) && group === 'front' && crossed;
    const far = own.side === f && !emblem && !knot, onHead = layer === 'base' || layer === 'hair' || layer === 'face';
    if (group === 'ears') {
      // Horns and antlers stand where the ears' plane puts their middle, `earWidth` as broad as the ears are; the far
      // one is hidden, so that they do not crowd the ears.
      if (far) return HIDDEN;
      const c = (own.x0 + own.x1) / 2;
      return plane(planes.ears.at(c) - T.earWidth * c, T.earWidth);
    }
    if (group === 'face') {
      if (far) return HIDDEN;
      // Above the eyes, where the head narrows, the face's plane comes in with it, so that a mark there stays on it.
      const narrow = Math.min(1, reachAt(spec.head, Math.min(own.y, turn.eye.y)) / Math.max(1, reachAt(spec.head, turn.eye.y)));
      const face = plane(planes.face.t * narrow, planes.face.k);
      if (crosses || emblem) {
        const all = piecesOf(spec, x, emblem ? null : 0), c = (all.x0 + all.x1) / 2, kk = Math.max(face.k, T.patch);
        return plane(face.at(c) - kk * c, kk);
      }
      const mark = piecesOf(spec, x, own.side), c = (mark.x0 + mark.x1) / 2;
      return mark.x1 - mark.x0 > 2 * turn.eye.w ? face : plane(face.at(c) - c, 1);
    }
    // Extras on the body lie inside its stretch (drawBody), so they are measured against the spec's own body.
    const outline = onHead ? spec.head : layer === 'body' ? spec.body : bodyHeight(spec).body, k = onHead ? T.head : T.body;
    if (group === 'back') {
      if (crosses) {
        const { w, y } = piecesOf(spec, x, 0), reach = reachAt(outline, y), over = Math.max(0, w - reach);
        return plane(-f * (k * reach + over - T.front * w), T.front);
      }
      const { x0, x1, y } = piecesOf(spec, x, own.side), inner = own.side > 0 ? x0 : x1;
      return plane(-f * k * reachAt(outline, y) + f * own.side * T.front * inner, -f * own.side * T.front);
    }
    const planed = layer === 'base' || layer === 'body' || layer === 'scarf';
    if (far && (planed || (layer === 'hair' && !x.clip))) return HIDDEN;
    if (group === 'arms') {
      // On the near arm's side, where the limbs' plane puts it. A marking of the body there (one clipped to it, as fur
      // is) is as narrow as the limbs close up, so that the arm hangs over it as it does facing the viewer. A mark with
      // a shape of its own (an emblem on a sleeve) keeps that shape while it is small, and a wider one is never wider
      // than a small one until the limbs' share of its width is, so that no width flips it.
      const { x0, x1 } = piecesOf(spec, x, own.side), c = (x0 + x1) / 2;
      const kk = x.clip ? planes.limbs.k : Math.max(planes.limbs.k, Math.min(1, (2 * turn.eye.w) / Math.max(1e-6, x1 - x0)));
      return plane(planes.limbs.at(c) - kk * c, kk);
    }
    if (layer === 'hair') {
      // On the bent hair (hairAt), at the mark's middle, keeping between LOCK and all of its width.
      const { x0, x1, y } = piecesOf(spec, x, emblem ? null : own.side), c = (x0 + x1) / 2, at = turn.hairAt(y, c);
      const kk = Math.min(1, Math.max(at.k, LOCK));
      return plane(at.at(c) - kk * c, kk);
    }
    if (!planed || (group && group !== 'front' && group !== 'sides')) return null;
    if (!crosses && !knot) {
      // A piece worn on the front (a lapel, a knot's end) hangs to where it meets the others, so it is measured there.
      // A dotted mark's dots are shapes of their own, so the outline that cuts one does not make a patch of the mark.
      const mark = piecesOf(spec, x, own.side);
      return wrapAt(group === 'front' ? { ...mark, y: mark.y1 } : mark, outline, k, T, f, !!x.clip && !mark.dotted);
    }
    if (group !== 'front') return null;
    // Against the front edge; a piece wider than the body there hangs forward of it rather than out behind.
    const { w } = piecesOf(spec, x, knot ? null : 0), { y } = piecesOf(spec, x, 0), width = layer === 'scarf' ? T.scarf : T.front;
    return plane(f * Math.abs(k * reachAt(outline, y) - width * w), width);
  }
  // The plane on which a mark on one side of a part (a head or a body: its outline, `k` as wide side-on) wraps round it
  // side-on, as on a round part turned a quarter: a point x out from the center line facing the viewer comes to
  // sqrt(1 - (x/R)²) of the part's half-width side-on toward its front, R being the outline's half-width at the mark's
  // height, and a point past the outline goes on round toward the back. The plane runs from where the mark's inner end
  // comes to; a patch (`patch`: a mark clipped to its part, and not a dotted one) that reaches past the outline, as one
  // over half the head or a stripe round a hip does, runs on past the back edge, so that the clip, not a straight cut,
  // ends it, and any other mark is never wider than it is facing the viewer, so that a print's dots are not stretched
  // where the outline cuts one.
  function wrapAt({ x0, x1, y, side }, outline, k, T, f, patch) {
    const R = Math.max(1, reachAt(outline, y)), D = k * R;
    const round = x => {
      const u = Math.min(2, Math.abs(x) / R);
      return u <= 1 ? f * D * Math.sqrt(1 - u * u) : -f * D * Math.sqrt(1 - (2 - u) ** 2);
    };
    const inner = side > 0 ? x0 : x1, outer = side > 0 ? x1 : x0, span = outer - inner;
    if (patch && Math.abs(outer) > R && Math.abs(span) > 1e-6) {
      const slope = (-f * (D + Math.abs(outer) - R) - round(inner)) / span;
      return plane(round(inner) - slope * inner, slope);
    }
    const slope = Math.abs(span) < 1e-6 ? T.front : Math.max(T.front, Math.min(1, (round(outer) - round(inner)) / span));
    return plane(round(inner) - slope * inner, slope);
  }
  // Where a shape lies across the figure: from x0 to x1 and y0 to y1, how far it reaches out from the center line (w),
  // the height of its middle (y), and the side of the center line it lies on (side: -1 or 1, or 0 where it crosses).
  function extentOf(x) {
    let points;
    if (x.d) points = pathPoints(x.d);
    else if (x.polys) points = x.polys.flatMap(([px, py, r]) => [[px - r, py - r], [px + r, py + r]]);
    else if (x.kind === 'ellipse') {
      const e = ellipse(x), c = Math.cos(e.rot), s = Math.sin(e.rot);
      const ex = Math.hypot(e.rx * c, e.ry * s), ey = Math.hypot(e.rx * s, e.ry * c);
      points = [[e.cx - ex, e.cy - ey], [e.cx + ex, e.cy + ey]];
    } else points = shapeNodes(x, 1).map(n => [n.x, n.y]);
    if (!points.length) points = [[0, 0]];
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs);
    const y0 = Math.min(...ys), y1 = Math.max(...ys);
    return { x0, x1, y0, y1, w: Math.max(-x0, x1), y: (y0 + y1) / 2, side: x1 < -0.5 ? -1 : x0 > 0.5 ? 1 : 0 };
  }
  // The points that an SVG path's commands end on, in absolute coordinates: enough to say where the path lies.
  function pathPoints(d) {
    const points = [], tokens = d.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || [];
    const ARGS = { m: 2, l: 2, t: 2, h: 1, v: 1, c: 6, s: 4, q: 4, a: 7, z: 0 };
    let x = 0, y = 0, start = [0, 0], command = 'M', i = 0;
    while (i < tokens.length) {
      const explicit = /[a-z]/i.test(tokens[i]);
      if (explicit) command = tokens[i++];
      const lower = command.toLowerCase(), relative = command !== command.toUpperCase(), n = ARGS[lower];
      if (n === undefined) break;
      if (lower === 'z') {
        if (!explicit) break;
        [x, y] = start;
        points.push([x, y]);
        continue;
      }
      const args = tokens.slice(i, i + n).map(Number);
      i += n;
      if (args.length < n) break;
      if (lower === 'h') x = (relative ? x : 0) + args[0];
      else if (lower === 'v') y = (relative ? y : 0) + args[0];
      else [x, y] = [(relative ? x : 0) + args[n - 2], (relative ? y : 0) + args[n - 1]];
      if (lower === 'm') { start = [x, y]; command = relative ? 'l' : 'L'; }
      points.push([x, y]);
    }
    return points;
  }
  const turnedFigures = new WeakMap();
  // Side-on, a foot that points forward by `toes` (TURN) reaches out beyond its ankle, and is longer by this share of
  // that reach, so that its toe shows a step ahead.
  const TOE = 0.6;
  // The standing figure side-on: its limbs closed up on their plane, hanging down, each arm's rest bend turned to curl
  // its paw forward, where facing the viewer it curls in, with the feet pointing forward and the seated paws and feet
  // brought forward on theirs. The figure gives a point of a pair from the center line on either side (x = -d·s, with
  // d = 1 on the left), and so does this one. Its `forward` is the way it faces (f), toward which a limb's pose then
  // swings it on either side (limbsFor).
  function turnedFigure(stand, turn) {
    if (!stand || !turn || turn.back) return stand;
    if (turn.free) return turn.figure(stand);
    let entry = turnedFigures.get(stand);
    if (!entry || entry.rev !== turnRev) {
      entry = { rev: turnRev, byQuarter: {} };
      turnedFigures.set(stand, entry);
    }
    return entry.byQuarter[turn.quarter] || (entry.byQuarter[turn.quarter] = sideOn(stand, turn));
  }
  function sideOn(stand, { planes, T, f }) {
    const move = (p, s, d) => -d * p.at(-d * s);
    const arms = {}, legs = {}, seat = { ...stand.seat, arms: {}, legs: {}, paw: {}, foot: {} };
    for (const [S, d] of [['L', 1], ['R', -1]]) {
      const arm = stand.arms[S], leg = stand.legs[S], hip = move(planes.limbs, leg.hip[0], d);
      arms[S] = { ...arm, shoulder: [move(planes.limbs, arm.shoulder[0], d), arm.shoulder[1]], angle: 0, bend: -(arm.bend || 0) };
      const reach = T.toes * (leg.foot.rx ?? 0);
      const foot = { ...leg.foot, cx: (leg.foot.cx || 0) + d * f * reach, ...(leg.foot.rx == null ? {} : { rx: leg.foot.rx + reach * TOE }) };
      legs[S] = { ...leg, hip: [hip, leg.hip[1]], spread: move(planes.limbs, leg.hip[0] + (leg.spread || 0), d) - hip, foot };
      const seatArm = stand.seat.arms[S], seatLeg = stand.seat.legs[S], paw = stand.seat.paw[S], seatFoot = stand.seat.foot[S];
      seat.arms[S] = seatArm.shoulder ? { ...seatArm, shoulder: [move(planes.paws, seatArm.shoulder[0], d), seatArm.shoulder[1]] } : { ...seatArm, angle: 0 };
      if (paw) seat.paw[S] = { ...paw, cx: move(planes.paws, paw.cx, d) };
      const spread = seatLeg.spread ?? leg.spread ?? 0;
      seat.legs[S] = { ...seatLeg, spread: move(planes.feet, leg.hip[0] + spread, d) - hip };
      if (seatFoot) seat.foot[S] = { ...seatFoot, cx: move(planes.feet, seatFoot.cx, d) };
    }
    return { ...stand, arms, legs, seat, hips: [planes.limbs.at(stand.hips[0]), stand.hips[1]], forward: f };
  }

  // One ear (side 'L' or 'R') as it stands for a turn, or null for a friend without ears.
  const rightEar = once(spec => { const ears = earsOf(spec); return ears && { ...ears, ...(ears.right || {}) }; });
  function earFor(spec, side, turn) {
    const ear = side === 'R' ? rightEar(spec) : earsOf(spec);
    if (!ear) return null;
    if (!turn || turn.back) return ear;
    if (turn.free) return turn.ear(side, ear);
    // Side-on, the ear's root moves on the ears' plane (the right one's root is given mirrored), and it stands up,
    // unless it is folded over (turned past 90 degrees), as cowosus's flap is, which keeps its fold.
    const d = side === 'L' ? 1 : -1, x = turn.planes.ears.at(d * ear.base[0]);
    const angle = Math.abs(ear.angle) > 90 ? ear.angle : ear.angle * turn.T.earTilt;
    return { ...ear, base: [d * x, ear.base[1]], angle, narrow: turn.T.earWidth };
  }
  function earPlace(ear, side, twitch) {
    if (ear.place) return ear.place(twitch);
    const [bx, by] = ear.base, a = ear.angle + twitch, narrow = ear.narrow ? ` scale(${num(ear.narrow)} 1)` : '';
    return side === 'L'
      ? `translate(${num(bx)} ${num(by)}) rotate(${num(-a)})${narrow}`
      : `translate(${num(-bx)} ${num(by)}) rotate(${num(a)}) scale(-1 1)${narrow}`;
  }
  // The tail pivots at its base and leans `angle` degrees away from the body's
  // center line (mirrored when the base is on the left, so +x stays outward).
  // A tail that sets `bend` curls through the bend instead, so it drops the default curl; a bend of 0 is set too,
  // and leaves the tail straight.
  // Its root moves down with a taller body (bodyHeight).
  // Worked out once for each spec (once), as its figure is, since a pose asks for it every frame.
  const tailFor = once(spec => {
    const tail = { ...TAIL_DEFAULT, ...(spec.tail && spec.tail.bend != null ? { curl: 0 } : {}), ...spec.tail }, { along } = bodyHeight(spec);
    return { ...tail, base: [tail.base[0], along(tail.base[1])] };
  }, () => standRev);
  function tailPlace(tail, wag) {
    if (tail.place) return tail.place(wag);
    // A free turn (turnFor) gives the tail's flip: which way it points (its sign) and how far it is foreshortened, or
    // the whole of its place (tail.place, as an ear's).
    const [bx, by] = tail.base, out = tail.flip === undefined ? (bx < 0 ? -1 : 1) : Math.sign(tail.flip) || 1;
    const squeeze = tail.flip === undefined || Math.abs(tail.flip) === 1 ? '' : ` scale(${num(Math.abs(tail.flip))} 1)`;
    return `translate(${num(bx)} ${num(by)})${squeeze} rotate(${num(out * ((tail.angle || 0) + wag))})${out < 0 ? ' scale(-1 1)' : ''}`;
  }

  // The lid is the edge of a clip over the open eye, in the eye's own units: it comes down from above the eye
  // by `lid` of the eye's height (and a little more, so that 1 shuts it) and turns about its middle, the inner
  // end (d = 1 for the left eye, -1 for the right) lowering as lidTilt grows.
  function lidPlace(eye, p, d) {
    const lid = Math.min(1, Math.max(0, p.lid || 0));
    return `translate(0 ${num(lid * (eye.h + LID_CLEARANCE))}) rotate(${num(d * (p.lidTilt || 0))} 0 ${num(-eye.h / 2 - LID_CLEARANCE)})`;
  }

  // The outline of a seated paw or foot on its way to a standing one that is a rice ball (the house's foot:
  // STAND_DEFAULT), in the seated ellipse's own frame, which the pose stretches to the standing size (limbStateFor):
  // the ellipse itself while the friend sits (f = 1), the rice ball that fills the ellipse's box once it stands
  // (f = 0), and part of the way from the one to the other in between, so that a sole settles into a foot as the leg
  // unfolds. The standing outline is asked for at every step of a walk, so it is kept.
  const stood = new Map();
  function settledD(seated, onigiri, f) {
    if (f >= 1) return ellipseD({ rx: seated.rx, ry: seated.ry, rot: seated.rot });
    const key = f > 0 ? '' : JSON.stringify([seated.rx, seated.ry, seated.rot, onigiri, ONIGIRI]);
    if (key && stood.has(key)) return stood.get(key);
    const o = outlineOf({ rx: 1, ry: 1, onigiri }), nodes = [];
    for (let deg = 0; deg < 360; deg += 10) {
      const [hx, hy] = o.point(deg), u = lerp(f, hx, Math.cos(deg * DEG)), v = lerp(f, hy, Math.sin(deg * DEG));
      const [x, y] = rot(u * seated.rx, v * seated.ry, seated.rot * DEG);
      nodes.push({ x, y });
    }
    const d = pathD(nodes);
    if (key) {
      if (stood.size > 200) stood.clear();
      stood.set(key, d);
    }
    return d;
  }

  // The pose fields that move the limbs, besides the crouch and the fold that stanceFor works out. All but the lean
  // count for less the lower the figure is (foldedPose): the lean is the upper body's, which leans from its seat too.
  const LIMB_FIELDS = ['lean', 'tip', 'armL', 'armR', 'elbowL', 'elbowR', 'legL', 'legR', 'stepL', 'stepR'];
  const limbMemo = new WeakMap();
  // The limbs' outlines (paths), the transforms of their paws and feet, each arm's tuck (its disc about the shoulder,
  // before the parallax), where each paw is (paws) and where it hangs at rest (rests) for a pose. Each arm's edge
  // (edgeL, edgeR; see drawLimbs) is the outline of the arm with its bands and its paw. A seated friend's limbs stay as
  // they are from frame to frame, so the last answer for each figure is kept and given again while its limb fields,
  // crouch and fold are unchanged.
  function limbStateFor(stand, q, at) {
    // The key is the crouch, the fold and the limb fields, compared number by number, which a pose does every frame;
    // a lean that the limbs take no part of (a seated sway: planted) is left out of it.
    const still = at.fold === 1 && !planted(q.lean || 0, 1), kept = limbMemo.get(stand);
    const value = i => (i === 0 ? at.crouch : i === 1 ? at.fold : still && i === 2 ? 0 : q[LIMB_FIELDS[i - 2]] || 0);
    if (kept && kept.key.every((v, i) => v === value(i))) return kept;
    const key = Array.from({ length: LIMB_FIELDS.length + 2 }, (_, i) => value(i));
    const all = limbsFor(stand, q, at.crouch, at.fold, at.arms, at.legs, at.lifts), seat = stand.seat, transform = {}, paths = {}, tuck = {}, paws = {}, rests = {};
    const pawFrames = {};
    for (const name in all) {
      const { at: whole, L, spec: limb, tilt } = all[name], S = name.slice(-1), end = name.startsWith('arm') ? 'paw' : 'foot';
      // A figure turned freely (turnaround.js) may foreshorten a limb toward its root (squeeze), as one pointing at the
      // viewer is: its spine is drawn in, while it keeps its width; and give its paw or foot a mirror of its own (mirror:
      // 1 as the left one, -1 as the right).
      const sq = stand.squeeze ? stand.squeeze[name] ?? 1 : 1, [rx0] = whole(0);
      const arc = sq === 1 ? whole : s => { const [px, py, pa] = whole(s); return [rx0 + (px - rx0) * sq, py, Math.atan2(Math.sin(pa), Math.cos(pa) * sq)]; };
      const [x, y, a] = arc(L);
      // A limb folded into a seated paw or foot keeps its bands inside that, so their cloth thins as it folds; an arm
      // that still shows while seated keeps its sleeves.
      const folded = seat[end][S] && !(end === 'paw' && seat.arms[S].length) ? 1 - (end === 'paw' ? at.arms : at.legs[S]) : 1;
      // The stretch of an arm that tucks under the scarf and the head: a disc about its shoulder (see render). It
      // always takes in the round end of the hose and its sleeves, with a unit to spare, which would otherwise show
      // round its edge as a ring while the arm is short, on the way up or down.
      if (end === 'paw') {
        const [bx, by] = arc(0), cuff = Math.max(0, ...(limb.bands || []).map(band => (band.grow || 0) * folded));
        tuck[S] = `translate(${num(bx)} ${num(by)}) scale(${num(Math.max(L * stand.tuck, limb.width / 2 + cuff + 1))})`;
      }
      // A leg folding toward sitting rounds into a haunch over its foot, on the side it leans out to (HAUNCH).
      const haunch = end === 'foot' ? -Math.cos(a) * HAUNCH * at.legs[S] : 0;
      paths[name] = pathD(limbNodes(arc, L, limb, haunch));
      (limb.bands || []).forEach((band, i) => {
        paths[`${name}:${i}`] = pathD(limbNodes(arc, L, { ...limb, ...band, grow: (band.grow || 0) * folded }, haunch));
      });
      const turn = tilt === undefined ? a / DEG - 90 : tilt / DEG, mirror = stand.mirror ? stand.mirror[`${end}${S}`] : S === 'R' ? -1 : 1;
      transform[`${end}${S}`] = `translate(${num(x)} ${num(y)}) rotate(${num(turn)})${mirror === 1 ? '' : ` scale(${num(mirror)} 1)`}`;
      if (end === 'paw') {
        paws[S] = [x, y];
        rests[S] = all[name].rest;
        pawFrames[S] = { x, y, turn: turn * DEG, bands: (limb.bands || []).map((band, i) => paths[`${name}:${i}`]) };
      }
    }
    // A seated paw or foot is its ellipse, drawn in its own seated frame (origin at its center, +x toward the center
    // line); as the friend rises, that frame moves, turns and stretches until the ellipse is the standing paw or foot.
    // Extras marked `sole`, which face us only while it sits, flatten toward its lower edge. A paw goes as its arm
    // folds, and a foot as its own leg does (stanceFor).
    for (const [end, kind] of [['paw', 'arms'], ['foot', 'legs']]) for (const S of ['L', 'R']) {
      const seated = seat[end][S], f = kind === 'arms' ? at.arms : at.legs[S];
      if (!seated) continue;
      const shape = stand[kind][S][end], to = ellipse(shape), rx = lerp(f, to.rx, seated.rx), ry = lerp(f, to.ry, seated.ry);
      if (shape.onigiri) paths[`${end}${S}shape`] = settledD(seated, shape.onigiri, f);
      transform[`${end}${S}seat`] = `translate(${num(lerp(f, to.cx, 0))} ${num(lerp(f, to.cy, 0))}) rotate(${num(lerp(f, to.rot / DEG, seated.rot))})` +
        ` scale(${num(rx / seated.rx)} ${num(ry / seated.ry)}) rotate(${num(-seated.rot)})`;
      const r = seated.rot * DEG, low = Math.hypot(seated.rx * Math.sin(r), seated.ry * Math.cos(r));
      transform[`${end}${S}sole`] = `translate(0 ${num(low)}) scale(1 ${num(f)}) translate(0 ${num(-low)})`;
    }
    // Each arm's edge, worked out only for a pose that draws it (edgeOf): the outline of its hose, its bands and its
    // paw, in the arm's frame, whose ellipse (the seated one on its way to the standing one, as above) is carried out of
    // the paw's frame into the arm's, as the paw's transform carries it (mirrored on the right). The paw's extras lie
    // inside its ellipse.
    const edges = {};
    const edgeOf = S => edges[S] || (edges[S] = (() => {
      const { x, y, turn, bands } = pawFrames[S], seated = seat.paw[S], to = ellipse(stand.arms[S].paw), m = stand.mirror ? stand.mirror[`paw${S}`] : S === 'R' ? -1 : 1, f = at.arms;
      const e = seated
        ? { cx: lerp(f, to.cx, 0), cy: lerp(f, to.cy, 0), rx: lerp(f, to.rx, seated.rx), ry: lerp(f, to.ry, seated.ry), rot: lerp(f, to.rot / DEG, seated.rot) * DEG }
        : to;
      const [u, v] = rot(m * e.cx, e.cy, turn), paw = ellipseAt([x + u, y + v], e.rx, e.ry, m * e.rot + turn);
      return { [`edge${S}`]: [paths[`arm${S}`], ...bands, paw].join('') };
    })());
    const state = { key, transform, paths, tuck, paws, rests, edgeOf };
    limbMemo.set(stand, state);
    return state;
  }

  // The transforms, opacities and states that a pose gives a spec's parts, and for a friend with limbs their
  // outlines (paths).
  function poseState(spec, pose) {
    const p = layered(POSE, pose), rig = spec.rig || {}, turn = turnFor(spec, p);
    const stand = turnedFigure(standFor(spec), turn), at = stanceFor(stand, p), q = foldedPose(p, at);
    const yaw = rig.turn ?? 14;
    // A free turn tipped toward the viewer (pitch) slides the layers by their depth as a nod does (nod).
    const tx = p.turnX * yaw, ty = p.turnY * yaw * 0.7 + (turn && turn.free && turn.nod ? turn.nod : 0);
    const par = z => `translate(${num(tx * z)} ${num(ty * z)})`;
    const ground = groundOf(spec);
    // A friend that stands squashes its body further (SQUASH), and its head rides the top of the body (ride), undoing the
    // squash as the root prints it.
    const [sx, sy] = stretchOf(stand, p.squash);
    const pivot = stand && leanPivot(stand, q.lean, at.fold), ride = stand && p.squash ? { neck: neckOf(spec), sx: num(sx), sy: num(sy), turn: q.lean + q.tip } : null;
    // A roll (degrees, clockwise) turns the whole friend about the middle of its figure, between the top of its head and
    // the ground, in the plane of the page; a free turn (turnFor) may add the way it tips toward the viewer (pitch).
    const roll = p.roll ? ` rotate(${num(p.roll)} 0 ${num(spinCentre(spec, stand ? stand.lift - at.crouch : 0))})` : '';
    const tipped = turn && turn.free && turn.root ? ` ${turn.root(spinCentre(spec, stand ? stand.lift - at.crouch : 0))}` : '';
    const t = {
      root: `translate(${num(p.x)} ${num(p.y)})${roll}${tipped} translate(0 ${ground}) scale(${num(sx)} ${num(sy)}) translate(0 ${-ground})` +
        (stand ? ` translate(0 ${num(-stand.lift)})` : ''),
      // The upper body of a friend with limbs (its body, arms, head and tail) leans about the hips or, seated, from its
      // seat (leanPivot), drops with crouch, all the way down while it sits, and tips with the whole figure about the
      // ground between its feet.
      upper: stand ? `${q.tip ? `rotate(${num(q.tip)} ${stand.hips[0]} ${stand.ground}) ` : ''}translate(0 ${num(at.crouch)}) rotate(${num(q.lean)} ${pivot[0]} ${pivot[1]})` : '',
      ...headTransforms(spec, p, par, turn),
    };
    if (ride) t.head = `${ridePlace(ride)} ${t.head}`;
    if (spec.tail) t.tail = `${t.upper} ${par(DEPTH.tail)} ${tailPlace(turnedTail(spec, tailAt(spec, stand, at), turn), p.tail)}`.trim();
    for (const s of ['L', 'R']) if (earFor(spec, s)?.inner?.front) t[`ear${s}front`] = t[`ear${s}`];
    const paths = {}, shade = {}, edges = {}, mouth = p.mouth || (spec.mouth && spec.mouth.shape) || 'none', over = shownBy(p.over);
    const slots = armSlots(turn, over, 1 - at.arms);
    if (stand) {
      // The slots of the arms take the body's parallax; a slot that holds no arm (armSlots), none, so that a pose
      // writes nothing to it, as it writes nothing to the tuck's discs while the arms do not tuck (tucked).
      const hung = arm => slots.behind.has(arm) || slots.beside.has(arm), body = par(DEPTH.body);
      let under = '', overall = '';
      for (const arm of slots.arms) if (!hung(arm)) { if (over.has(arm)) overall = body; else under = body; }
      t.legs = body;
      t.armsUnder = t.pawsUnder = under;
      t.armsOver = overall;
      const limbs = limbStateFor(stand, q, at);
      Object.assign(t, limbs.transform);
      Object.assign(paths, limbs.paths);
      for (const S of ['L', 'R']) t[`tuck${S}`] = at.up > 0 ? `${body} ${limbs.tuck[S]}` : '';
      // What undoes the upper body's lean, crouch and tip. The feet lie in front of the body, inside the upper body's
      // group, so they undo it; so does the tail in the arms' edge mask (drawLimbs), which is drawn in the arms' slot
      // but whose own transform carries the upper body's.
      const undo = () => `rotate(${num(-q.lean)} ${pivot[0]} ${pivot[1]}) translate(0 ${num(-at.crouch)})` +
        `${q.tip ? ` rotate(${num(-q.tip)} ${stand.hips[0]} ${stand.ground})` : ''}`;
      if (stand.seat.front) t.feet = `${undo()} ${body}`;
      let tail = null, cut = false;
      for (const S of ['L', 'R']) {
        // Each arm, once its paw is raised from where it hangs at rest, takes its paper edge (drawLimbs) by as much as
        // the paw has come up to the head, the body or the tail (EDGE.near), unless the arm hangs behind or beside the
        // body (armSlots): drawn with the arms tucked under the head ('under') or with those that `over` names ('over').
        // Each arm and its paw show their house shades by as much as the paw has come in front of the head (EDGE.over),
        // or, once raised, in front of the body or the tail, so that an arm across a body of its own color shows too,
        // however pale. A paw that hangs (as in the idle and the walk) costs only the measure against the head, and an
        // edge that is not drawn, nothing: no outline.
        const paw = stand.arms[S].paw, [x, y] = limbs.paws[S], [rx, ry] = limbs.rests[S], arm = `arm${S}`;
        const raised = hung(arm) ? 0 : Math.min(1, Math.max(0, (Math.hypot(x - rx, y - ry) - EDGE.raised[0]) / (EDGE.raised[1] - EDGE.raised[0])));
        const head = insideHead(spec, ride ? unride(ride, [x, y]) : [x, y], paw, p, turn);
        let edge = 0, onBody = 0;
        if (raised) {
          if (spec.tail && !tail) tail = turnedTail(spec, tailAt(spec, stand, at), turn);
          const rest = Math.max(insideBody(spec, [x, y], paw, turn), tail ? insideTail(tail, p.tail, [x, y], paw, turn) : -Infinity);
          edge = num(raised * ramp(EDGE.near, Math.max(head, rest)));
          onBody = raised * ramp(EDGE.over, rest);
        }
        shade[`arm${S}Shade`] = shade[`paw${S}Shade`] = num(Math.max(ramp(EDGE.over, head), onBody));
        shade[`edge${S}`] = edge;
        edges[`edge${S}`] = edge > 0 ? (over.has(arm) ? 'over' : 'under') : 'off';
        paths[`edge${S}`] = edge > 0 ? limbs.edgeOf(S)[`edge${S}`] : '';
        cut = cut || edge > 0;
      }
      // The edges take the arms' parallax while one is drawn, and their mask undoes it (drawLimbs).
      t.edges = cut ? body : '';
      t.edgeMask = cut ? par(-DEPTH.body) : '';
      if (spec.tail) t.edgeTail = cut ? `${par(-DEPTH.body)} ${undo()}` : '';
      edges.cut = cut ? 'on' : 'off';
    }
    return {
      transform: t,
      // How strongly the arms tuck under the scarf and the head (see render): not at all while the friend sits, when its
      // arms hang in front of it, nor while they keep their seated fold as it rises, and fully once they are halfway to
      // hanging at its sides (stanceFor), so that they slide under as they come down.
      opacity: { blush: num(p.blush), ...(stand ? { tuckInk: num(Math.min(1, (1 - at.arms) * 2)) } : {}), ...shade },
      // Whether the arms take the tuck at all: only once the friend has risen. Turned, where the arms hang (armSlots).
      // Whether each arm's edge is drawn, and with which arms (edgeL, edgeR: 'under', 'over' or 'off'; drawLimbs).
      state: { eyeL: p.eyeL || p.eyes, eyeR: p.eyeR || p.eyes, mouth, show: shownBy(p.show), over, tucked: at.up > 0, ...slots, ...edges },
      paths,
    };
  }

  // The height about which a friend rolls and tips (poseState): halfway between the top of its head, raised by `risen`,
  // and its ground.
  function spinCentre(spec, risen = 0) {
    const head = ellipse(spec.head || {}), top = head.cy - head.ry - risen;
    return (top + groundOf(spec)) / 2;
  }

  // The head's place while the body squashes (poseState): about the neck, it undoes the root's squash along the axes
  // that the upper body's lean and tip have turned it to, so that the head keeps its size and its neck stays where the
  // squashed body has carried it. unride takes a point of the upper body's frame to where it lies in the head's
  // undone frame, for measuring a paw against the head (insideHead).
  function ridePlace({ neck: [nx, ny], sx, sy, turn }) {
    const fine = v => Math.round(v * 1e5) / 1e5, turned = a => (turn ? ` rotate(${num(a)})` : '');
    return `translate(${nx} ${ny})${turned(-turn)} scale(${fine(1 / sx)} ${fine(1 / sy)})${turned(turn)} translate(${-nx} ${-ny})`;
  }
  function unride({ neck: [nx, ny], sx, sy, turn }, [x, y]) {
    const [u, v] = rot(x - nx, y - ny, turn * DEG), [s, w] = rot(u * sx, v * sy, -turn * DEG);
    return [nx + s, ny + w];
  }

  // A figure folded toward sitting takes only part of the pose's limb movements and its tip, and none while it sits.
  // Its lean it takes whole, since a seated friend leans from its seat (leanPivot).
  function foldedPose(p, at) {
    if (!at.fold) return p;
    const q = { ...p };
    for (const f of LIMB_FIELDS) if (f !== 'lean') q[f] = (p[f] || 0) * (1 - at.fold);
    return q;
  }

  // How far a paw at [x, y] (in the upper body's space, as limbStateFor places it) lies inside the head or the face, in
  // the paw's radii along the line from their centers: 0 with its center on their edge, -1 as it touches it from
  // outside, 1 as it lies wholly inside. The head's nod and tilt are undone first, so that the paw is measured against
  // the head where the pose has put it. Side-on, the face is where its plane puts it; from behind, the paws are behind
  // (-Infinity).
  function insideHead(spec, [x, y], paw, p, turn) {
    if (turn && turn.back) return -Infinity;
    const neck = neckOf(spec), [u, v] = rot(x - (p.headX || 0) - neck[0], y - (p.headY || 0) - neck[1], -(p.tilt || 0) * DEG);
    let inside = -Infinity;
    for (const [shape, on] of [[spec.head, 'head'], [spec.face, 'patch']]) {
      if (shape) inside = Math.max(inside, insideOf(shape, turn ? turn.planes[on] : SAME, [u + neck[0], v + neck[1]]));
    }
    return inside / pawRadius(paw);
  }
  const pawRadius = paw => Math.max(paw.rx ?? 0, paw.ry ?? paw.rx ?? 0) || 10;
  // How far inside a shape's ellipse, on its plane (TURN), a point is, along the line from the ellipse's center
  // (negative: outside).
  function insideOf(shape, { t, k }, [x, y]) {
    const flat = ellipse(shape), e = { ...flat, cx: t + k * flat.cx, rx: k * flat.rx };
    const [dx, dy] = rot(x - e.cx, y - e.cy, -e.rot), d = Math.hypot(dx / e.rx, dy / e.ry);
    return d < 1e-9 ? Infinity : Math.hypot(dx, dy) * (1 / d - 1);
  }
  // How far a paw at [x, y] lies inside the body, at BODY.height (bodyHeight), as for insideHead.
  function insideBody(spec, [x, y], paw, turn) {
    if ((turn && turn.back) || !spec.body) return -Infinity;
    return insideOf(bodyHeight(spec).body, turn ? turn.planes.body : SAME, [x, y]) / pawRadius(paw);
  }
  // How far a paw at [x, y] lies inside the tail, where the pose has put it (tail, the tail's place as tailAt and
  // turnedTail give it, and wag), as for insideHead: the plume's edge is found along its bent spine (tailBend), at its
  // width there, and the paw is measured against the nearest stretch of it. From behind, the tail lies in front.
  function insideTail(tail, wag, [x, y], paw, turn) {
    if (turn && turn.back) return -Infinity;
    const [bx, by] = tail.base, out = bx < 0 ? -1 : 1, N = 24, bent = tailBend(tail);
    const [u, v] = rot(x - bx, y - by, -out * ((tail.angle || 0) + wag) * DEG);
    let inside = -Infinity;
    for (let i = 0; i <= N; i++) {
      const along = -tail.length * i / N, [cx, cy] = bent(0, along), [ex, ey] = bent(tail.width / 2 * Math.sqrt(1 - (2 * i / N - 1) ** 2), along);
      inside = Math.max(inside, Math.hypot(ex - cx, ey - cy) - Math.hypot(out * u - cx, v - cy));
    }
    return inside / pawRadius(paw);
  }
  // An arm takes its paper edge (drawLimbs) once its paw has moved `raised` from where it hangs at rest, in head units:
  // none of it below the first and all of it from the second, so that the swing of a walk and the breath of the idle
  // never draw it. It comes in as the paw comes `near` the head, the body or the tail, in the paw's radii inside them
  // (insideHead): from a radius clear of them to touching them, so that a paw held beside a cheek of its own color is
  // cut from it too. The arm's house shade comes in as the paw comes `over` them: from touching them to half inside.
  // The edge is a lip of paper (LIP) round the arms and paws in front, taken together.
  const EDGE = { raised: [14, 20], near: [-2, -1], over: [-1, 1] };
  // Where d lies between `from` and `to`, held between 0 and 1.
  const ramp = ([from, to], d) => Math.min(1, Math.max(0, (d - from) / (to - from)));

  // Where a turned friend's arms hang (drawLimbs): behind the body (side-on, the far one, unless the pose draws it
  // whole in front; from behind, both while the friend sits, when they hang in front of it), or beside it, over the body
  // and under the scarf and the head (from behind, both once its arms have left their seated fold: `up`, from 0 folded
  // to 1 hanging, stanceFor); and the order in which they are drawn (side-on, the far one first).
  function armSlots(turn, over, up) {
    const none = new Set(), both = new Set(['armL', 'armR']);
    if (!turn) return { behind: none, beside: none, arms: ['armL', 'armR'] };
    if (turn.free) return turn.armSlots(over, up);
    if (turn.back) return { behind: up > 0 ? none : both, beside: up > 0 ? both : none, arms: ['armL', 'armR'] };
    const far = `arm${turn.far}`;
    return { behind: over.has(far) ? none : new Set([far]), beside: none, arms: [far, `arm${turn.near}`] };
  }

  // The head's transforms: its tilt and nod, and each of its layers, which slide by their depth (par) as it turns.
  // Side-on, the eyes keep their shape and move with the face's plane, and the ears stand where their own put them. A
  // friend without ears or eyes keeps their parts empty, and a pose leaves them where they are.
  function headTransforms(spec, p, par, turn) {
    const neck = neckOf(spec), eye = eyesOf(spec), earL = earFor(spec, 'L', turn), earR = earFor(spec, 'R', turn);
    const side = turn && !turn.back, free = turn && turn.free, at = free ? x => turn.eye(x).x : side ? turn.planes.face.at : x => x;
    const hc = spec.hair ? [free ? turn.hairCenter() : side ? turn.hairAt(spec.hair.cy || 0, spec.hair.cx || 0).at(spec.hair.cx || 0) : spec.hair.cx || 0, spec.hair.cy || 0] : [0, 0];
    const t = {
      head: `${p.headX || p.headY ? `translate(${num(p.headX)} ${num(p.headY)}) ` : ''}rotate(${num(p.tilt)} ${neck[0]} ${neck[1]})`,
      hair: `${par(DEPTH.hair)} rotate(${num(p.hair)} ${hc[0]} ${hc[1]})`,
    };
    if (earL) {
      t.earL = `${par(DEPTH.earL)} ${earPlace(earL, 'L', p.earL)}`;
      t.earR = `${par(DEPTH.earR)} ${earPlace(earR, 'R', p.earR)}`;
    }
    if (eye) {
      const lx = p.lookX * eye.range, ly = p.lookY * eye.range * 0.8;
      const k = Math.max(0.2, 1 + p.widen), open = `scale(${num(k)} ${num(k * Math.max(0.06, 1 - p.blink))})`;
      // A free turn foreshortens each eye as well (turnaround.js).
      const squeeze = x => (free ? ` scale(${num(turn.eye(x).k)} 1)` : '');
      t.eyeL = `translate(${num(at(-eye.x) + lx)} ${num(eye.y + ly)})${squeeze(-eye.x)}`;
      t.eyeR = `translate(${num(at(eye.x) + lx)} ${num(eye.y + ly)})${squeeze(eye.x)}`;
      t.eyeLopen = t.eyeRopen = open;
      t.lidL = lidPlace(eye, p, 1);
      t.lidR = lidPlace(eye, p, -1);
    }
    for (const k of ['body', 'face', 'blush', 'eyes', 'mouth']) t[k] = par(DEPTH[k]);
    t.scarf = t.body;
    if (spec.blush) {
      const { x: bx, y } = spec.blush, k = num(Math.max(0, 1 + p.flush));
      for (const [S, x] of [['L', cheekAt(turn, -bx)], ['R', cheekAt(turn, bx)]]) {
        const squeeze = free ? num(turn.cheekK(S === 'L' ? -bx : bx)) : 1;
        t[`cheek${S}`] = `translate(${num(x)} ${num(y)}) scale(${squeeze === 1 ? k : `${num(k * squeeze)} ${k}`}) translate(${num(-x)} ${num(-y)})`;
      }
    }
    return t;
  }

  // Where a turned friend's tail is (TURN): side-on, its root at the back of the body, and from behind, toward the middle
  // of the back.
  function turnedTail(spec, tail, turn) {
    if (!turn) return tail;
    if (turn.free) return turn.tail(tail);
    const [bx, by] = tail.base, { T } = turn;
    if (turn.back) return { ...tail, base: [bx * T.tail, by] };
    return { ...tail, base: [-turn.f * T.tailRoot * T.body * reachAt(bodyHeight(spec).body, by), by] };
  }

  // A tail's root lies on its friend's hip, a little outside the outline of the body, where the seated feet or the
  // hanging paws lie over it. While neither does, as the friend rises or sits down (stanceFor's tuck), the root draws in
  // to the nearest point of that outline and `depth` past it, so that the tail stays on the friend. A root further than
  // `reach` outside the outline as it sits is set on the head rather than the hips, and stays where it is.
  const TUCK = Object.freeze({ reach: 18, depth: 2.5 });
  // For a spec whose tail is set on its hips (TUCK), the nearest point of the outline of its body (bodyHeight, without
  // its tufts) to a point: where it is (at), the outward normal there (n), and how far outside it the point lies (out);
  // null for any other spec.
  const tuckOf = once(spec => {
    const body = bodyHeight(spec).body, { cx, cy } = ellipse(body), o = outlineOf(body);
    const rim = Array.from({ length: 180 }, (_, i) => o.point(2 * i));
    const nearest = ([x, y]) => {
      let best = null;
      for (let i = 0; i < rim.length; i++) {
        const [ax, ay] = rim[i], [bx, by] = rim[(i + 1) % rim.length], ex = bx - ax, ey = by - ay, l2 = ex * ex + ey * ey || 1;
        const s = Math.min(1, Math.max(0, ((x - ax) * ex + (y - ay) * ey) / l2)), px = ax + s * ex, py = ay + s * ey, d = Math.hypot(x - px, y - py);
        if (best && d >= best.d) continue;
        const l = Math.sqrt(l2), side = ey * (ax - cx) - ex * (ay - cy) > 0 ? 1 : -1;  // The normal that points away from the center.
        best = { d, at: [px, py], n: [(side * ey) / l, (-side * ex) / l] };
      }
      return { ...best, out: (x - best.at[0]) * best.n[0] + (y - best.at[1]) * best.n[1] };
    };
    return nearest(tailFor(spec).base).out <= TUCK.reach ? nearest : null;
  }, () => standRev);

  // Where the tail is: where the seated drawing has it, or, for a tail with a standing place of its own (stand.tail),
  // part of the way toward that place as the friend's hips rise (stanceFor); its root tucked in as far as the stance
  // has it (TUCK).
  function tailAt(spec, stand, at) {
    const seated = tailFor(spec);
    let tail = stand && stand.tail ? { ...seated, ...stand.tail } : seated;
    if (tail !== seated && at.hips < 1) {
      tail.base = seated.base.map((v, i) => lerp(at.hips, v, tail.base[i]));
      tail.angle = lerp(at.hips, seated.angle || 0, tail.angle || 0);
    }
    const nearest = at.tuck > 0 && tuckOf(spec);
    if (nearest) {
      const { n, out } = nearest(tail.base), k = at.tuck * Math.max(0, out + TUCK.depth);
      tail = { ...tail, base: [tail.base[0] - k * n[0], tail.base[1] - k * n[1]] };
    }
    return tail;
  }

  // The names in a pose's `show`, as a set.
  function shownBy(show) {
    return new Set(typeof show === 'string' ? show.split(/\s+/).filter(Boolean) : []);
  }

  // ---------------------------------------------------------------- Render

  // Portrait view: fits the whole character (ear tips ~ -145 .. paws ~ +132, tail to
  // ~ -150 at full wag) in a square, with a margin for hops and stretches.
  const DEFAULT_VIEW = { w: 512, h: 512, x: 256, y: 266, scale: 1.6, rotate: 0 };
  // The standing portrait, the view named 'stand' unless a spec has its own: the friend standing, smaller, so
  // that the ears of the taller figure stay in the square.
  const STAND_VIEW = { y: 300, scale: 1.4, pose: { stance: 'stand' } };
  let UID = 0;

  // The pencil (FWIENDS.md): every character is colored in with colored pencil and has no outline.
  // A mask over the whole drawing lets the paper show through in three ways: diagonal strokes, the
  // paper's fine tooth, and patches where the hand pressed more lightly. The mask is measured in the
  // picture's own units, not head units, because the pencil is the same size however large the
  // drawing is; the gallery draws at about one unit to the pixel. It sits outside the camera, so the
  // strokes keep their angle when a view tips the head, and it stays put while the character moves,
  // as the paper would. It is an image; a live rig swaps it for a bitmap (see pencilBitmap).
  const PENCIL = {
    angle: -40,              // The strokes rise to the right, as a right hand shades.
    margin: 0.5,             // The mask reaches this fraction of the view past each edge, for ears and tails.
    paper: '#fbf9f3',        // The paper of lib/style/site/notebook.css, laid under a character drawn on a background of its own.
    variants: 3,             // How many variants of the texture a boiling page cycles through.
    boil: 8,                 // How many times a second a page or a film redraws the texture, as hand-drawn animation boils.
  };
  // The texture's three noises, in the order in which they are mixed: the strokes, streaky noise long
  // along a stroke and fine across it; the paper's tooth; and the pressure, whose lighter patches are
  // this large. Each has a base frequency (along the stroke, across it), a number of octaves, a weight
  // in the mix and a seed ([seed of variant 0, step per variant]). The mix becomes the alpha that keeps
  // the color: slope * mix + offset.
  const PENCIL_NOISES = [
    { name: 'strokes', frequency: [0.035, 0.9], octaves: 2, weight: 0.6, seed: [11, 17] },
    { name: 'tooth', frequency: [1.2, 1.2], octaves: 1, weight: 0.25, seed: [7, 13] },
    { name: 'pressure', frequency: [0.02, 0.02], octaves: 2, weight: 0.35, seed: [4, 5] },
  ];
  const PENCIL_ALPHA = { slope: -3, offset: 2.7 };
  const pencilTextures = new Map();

  // The texture for a sheet (x, y, w, h), as an SVG image. Its filter mixes the three noises (the
  // strokes and the tooth, then the pressure) and turns the mix into an alpha that keeps most of the
  // color, so that the paper shows only in specks and streaks. The rectangle is turned to the stroke
  // angle and reaches past the sheet's farthest corner. Views of one size share one image.
  // Variant 0 is the texture every still uses; other variants reseed the noises, so that a page can
  // redraw the texture a few times a second, as hand-drawn animation does ("boil": rig.setTexture,
  // lib/fwiends/film/scene.js).
  function pencilTexture(x, y, w, h, variant = 0) {
    const box = [x, y, w, h].join(' '), key = `${box} ${variant}`;
    if (!pencilTextures.has(key)) {
      const reach = Math.hypot(Math.abs(x) + w, Math.abs(y) + h);
      const [strokes, tooth, pressure] = PENCIL_NOISES;
      const noise = ({ name, frequency: [along, across], octaves, seed: [seed, step] }) =>
        `<feTurbulence type='fractalNoise' baseFrequency='${along === across ? along : `${along} ${across}`}' ` +
        `numOctaves='${octaves}' seed='${seed + step * variant}' result='${name}'/>`;
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${box}' width='${w}' height='${h}'>` +
        `<filter id='p' x='0' y='0' width='1' height='1' color-interpolation-filters='sRGB'>` +
        PENCIL_NOISES.map(noise).join('') +
        `<feComposite in='strokes' in2='tooth' operator='arithmetic' k2='${strokes.weight}' k3='${tooth.weight}' result='grain'/>` +
        `<feComposite in='grain' in2='pressure' operator='arithmetic' k2='1' k3='${pressure.weight}' result='mix'/>` +
        `<feColorMatrix in='mix' type='matrix' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${PENCIL_ALPHA.slope} ${PENCIL_ALPHA.offset}' result='alpha'/>` +
        `<feComposite in='SourceGraphic' in2='alpha' operator='in'/></filter>` +
        `<rect x='${-reach}' y='${-reach}' width='${2 * reach}' height='${2 * reach}' fill='#fff' filter='url(#p)' transform='rotate(${PENCIL.angle})'/></svg>`;
      // Encoded, so that the render stays well-formed XML when it is saved or shown as a standalone SVG.
      pencilTextures.set(key, `data:image/svg+xml,${encodeURIComponent(svg)}`);
    }
    return pencilTextures.get(key);
  }

  // A browser draws the texture's noise again whenever the drawing under it changes, which for a live
  // rig is every frame, and on a phone that is most of the frame's work. So mount() swaps the texture
  // for a bitmap of it, made once at the density at which the rig is shown (device pixels per unit,
  // rounded up to a step) and again if the rig grows. The bitmap's noise is computed here rather than
  // drawn from the texture's filter, since Safari drew the filter into a canvas in one piece that held
  // the page up for seconds; it is computed a slice of rows at a time, no slice longer than `slice`
  // milliseconds, so that the page stays responsive meanwhile, and one bitmap at a time, in the order
  // in which they are asked for, so that the one a rig shows first arrives first. The bitmap is gray
  // on black, which masks as the white texture does, so that it can be a JPEG, which is quick to
  // encode. Rigs whose views are the same size share one bitmap per density and variant. A browser
  // that cannot make the bitmap keeps the texture.
  const BITMAP = { step: 0.5, maxDensity: 4, maxPixels: 4096, quality: 0.92, slice: 8, maxEntries: 48 };
  const LITTLE_ENDIAN = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
  // Each entry is { promise, url, evicted }, kept in least-recently-used order so that unused blob URLs can be
  // revoked once the cache grows past BITMAP.maxEntries. activeBitmapUrls counts how many live rigs show each URL,
  // so that eviction never revokes a texture currently on screen.
  const pencilBitmaps = new Map();
  const activeBitmapUrls = new Map();
  const turbulenceCache = new Map();
  let bitmapQueue = Promise.resolve();
  // For each texture image of a live rig: the variant it is to show, the density of its bitmap (0
  // until it has one), the density of the bitmap it shows, and the blob URL it currently holds.
  const textureStates = new WeakMap();

  function retainBitmapUrl(url) {
    if (url) activeBitmapUrls.set(url, (activeBitmapUrls.get(url) || 0) + 1);
  }
  function releaseBitmapUrl(image) {
    const state = textureStates.get(image);
    if (!state || !state.url) return;
    const count = (activeBitmapUrls.get(state.url) || 0) - 1;
    if (count > 0) activeBitmapUrls.set(state.url, count);
    else activeBitmapUrls.delete(state.url);
    state.url = null;
  }
  function revokeUrl(url) {
    if (url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
  }
  function evictBitmaps(limit = BITMAP.maxEntries) {
    if (pencilBitmaps.size <= limit) return;
    for (const [key, entry] of pencilBitmaps) {
      if (pencilBitmaps.size <= limit) break;
      if (entry.url && activeBitmapUrls.get(entry.url)) continue;
      pencilBitmaps.delete(key);
      entry.evicted = true;
      if (entry.url) revokeUrl(entry.url);
    }
  }
  // Releases cached pencil bitmaps that no live rig currently displays, revoking their blob URLs.
  function clearBitmaps() {
    evictBitmaps(0);
  }

  // The bitmap of a variant of the texture for a sheet (x, y, w, h) at a density, as a promise of a blob URL.
  function pencilBitmap(x, y, w, h, density, variant = 0) {
    const key = [x, y, w, h, density, variant].join(' ');
    const existing = pencilBitmaps.get(key);
    if (existing) {
      // Refresh LRU order on hit.
      pencilBitmaps.delete(key);
      pencilBitmaps.set(key, existing);
      return existing.promise;
    }
    const entry = { promise: null, url: null, evicted: false };
    const bitmap = bitmapQueue.then(() => drawBitmap(x, y, w, h, density, variant)).then(url => {
      if (entry.evicted) {
        revokeUrl(url);
        return url;
      }
      entry.url = url;
      evictBitmaps();
      return url;
    }, err => {
      if (pencilBitmaps.get(key) === entry) pencilBitmaps.delete(key);
      throw err;
    });
    entry.promise = bitmap;
    bitmapQueue = bitmap.catch(() => {});
    pencilBitmaps.set(key, entry);
    evictBitmaps();
    return bitmap;
  }

  // Computes a variant of the texture as a browser draws pencilTexture's filter: on a grid in the
  // turned rectangle's frame, a point every 1/density units, from which each pixel is then read
  // between its four nearest points. Reading the grid rather than the noise itself softens the
  // finest grain as much as the browser's drawing does.
  async function drawBitmap(x, y, w, h, density, variant) {
    const canvas = document.createElement('canvas');
    const cw = canvas.width = Math.ceil(w * density);
    const ch = canvas.height = Math.ceil(h * density);
    // A canvas kept in memory rather than on the GPU: it is only written whole and encoded, and encoding one held on a
    // busy GPU waits for every picture queued before it there, which held the page up for most of a second.
    const context = canvas.getContext('2d', { willReadFrequently: true }), pixels = context.createImageData(cw, ch);
    const [s, t, p] = PENCIL_NOISES.map(noise => {
      const tables = cachedTurbulenceTables(noise.seed[0] + noise.seed[1] * variant);
      return { lattice: tables.lattice, gradient: tables.gradient, fx: noise.frequency[0], fy: noise.frequency[1], octaves: noise.octaves, weight: noise.weight };
    });
    let sliceStart = performance.now();
    const yieldEverySlice = async () => {
      if (performance.now() - sliceStart < BITMAP.slice) return;
      await new Promise(resolve => setTimeout(resolve));
      sliceStart = performance.now();
    };
    // The rectangle's frame: `along` the strokes and `across` them, turned by PENCIL.angle from the sheet's.
    const cos = Math.cos(-PENCIL.angle * DEG), sin = Math.sin(-PENCIL.angle * DEG);
    const corners = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]];
    const alongs = corners.map(([cx, cy]) => cx * cos - cy * sin), acrosses = corners.map(([cx, cy]) => cx * sin + cy * cos);
    const firstColumn = Math.floor(Math.min(...alongs) * density) - 1, firstRow = Math.floor(Math.min(...acrosses) * density) - 1;
    const columns = Math.ceil(Math.max(...alongs) * density) + 2 - firstColumn, rows = Math.ceil(Math.max(...acrosses) * density) + 2 - firstRow;
    const grid = new Uint8ClampedArray(columns * rows), invDensity = 1 / density;
    const { slope, offset } = PENCIL_ALPHA;
    for (let row = 0; row < rows; row++) {
      await yieldEverySlice();
      const across = (firstRow + row) * invDensity, rowBase = row * columns;
      for (let column = 0; column < columns; column++) {
        const along = (firstColumn + column) * invDensity;
        let grain = s.weight * fractalNoise(s.lattice, s.gradient, s.fx, s.fy, s.octaves, along, across) +
          t.weight * fractalNoise(t.lattice, t.gradient, t.fx, t.fy, t.octaves, along, across);
        if (grain < 0) grain = 0; else if (grain > 1) grain = 1;
        let mix = grain + p.weight * fractalNoise(p.lattice, p.gradient, p.fx, p.fy, p.octaves, along, across);
        if (mix < 0) mix = 0; else if (mix > 1) mix = 1;
        let alpha = slope * mix + offset;
        if (alpha < 0) alpha = 0; else if (alpha > 1) alpha = 1;
        grid[rowBase + column] = 255 * alpha;
      }
    }
    const stepX = w / cw, stepY = h / ch, sx0 = x + 0.5 * stepX, sy0 = y + 0.5 * stepY;
    const du = stepX * cos * density, dv = stepX * sin * density;
    const words = LITTLE_ENDIAN ? new Uint32Array(pixels.data.buffer) : null;
    for (let row = 0; row < ch; row++) {
      await yieldEverySlice();
      const sheetY = sy0 + row * stepY, outRow = row * cw;
      let u = (sx0 * cos - sheetY * sin) * density - firstColumn;
      let v = (sx0 * sin + sheetY * cos) * density - firstRow;
      for (let column = 0; column < cw; column++) {
        const u0 = Math.floor(u), v0 = Math.floor(v), fu = u - u0, fv = v - v0, k = v0 * columns + u0;
        const g00 = grid[k], g10 = grid[k + 1], g01 = grid[k + columns], g11 = grid[k + columns + 1];
        const top = g00 + fu * (g10 - g00), bottom = g01 + fu * (g11 - g01);
        const value = top + fv * (bottom - top);
        if (words) {
          const byte = value <= 0 ? 0 : value >= 255 ? 255 : (value + 0.5) | 0;
          words[outRow + column] = 0xff000000 | (byte << 16) | (byte << 8) | byte;
        } else {
          const i = 4 * (outRow + column);
          pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
          pixels.data[i + 3] = 255;
        }
        u += du;
        v += dv;
      }
    }
    context.putImageData(pixels, 0, 0);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', BITMAP.quality));
    canvas.width = canvas.height = 0;  // Frees the canvas now; Safari limits the memory that canvases hold.
    if (!blob) throw new Error('the pencil texture could not be drawn as a bitmap');
    return URL.createObjectURL(blob);
  }

  // The noise of feTurbulence as the SVG 1.1 specification's reference code computes it, which the
  // browsers follow: a Perlin noise whose lattice and gradients come from a seeded Park-Miller
  // generator. Only the alpha channel, the fourth, is kept, since the texture uses no other.
  const TURBULENCE = { size: 256, offset: 4096, modulus: 2147483647, multiplier: 16807, quotient: 127773, remainder: 2836 };

  function cachedTurbulenceTables(seed) {
    if (!turbulenceCache.has(seed)) turbulenceCache.set(seed, turbulenceTables(seed));
    return turbulenceCache.get(seed);
  }

  // The lattice and the alpha channel's gradients for a seed.
  function turbulenceTables(seed) {
    const { size, modulus, multiplier, quotient, remainder } = TURBULENCE;
    const random = () => {
      seed = multiplier * (seed % quotient) - remainder * Math.trunc(seed / quotient);
      if (seed <= 0) seed += modulus;
      return seed;
    };
    seed = Math.trunc(seed);
    if (seed <= 0) seed = -(seed % (modulus - 1)) + 1;
    if (seed > modulus - 1) seed = modulus - 1;
    const lattice = new Int32Array(2 * size + 2);
    let gradient;
    for (let channel = 0; channel < 4; channel++) {  // Every channel draws its gradients, so that the generator reaches alpha's.
      gradient = new Float64Array(2 * (2 * size + 2));
      for (let i = 0; i < size; i++) {
        lattice[i] = i;
        const gx = ((random() % (2 * size)) - size) / size, gy = ((random() % (2 * size)) - size) / size;
        const length = Math.hypot(gx, gy) || 1;
        gradient[2 * i] = gx / length;
        gradient[2 * i + 1] = gy / length;
      }
    }
    for (let i = size - 1; i > 0; i--) {
      const j = random() % size;
      [lattice[i], lattice[j]] = [lattice[j], lattice[i]];
    }
    for (let i = 0; i < size + 2; i++) {
      lattice[size + i] = lattice[i];
      gradient[2 * (size + i)] = gradient[2 * i];
      gradient[2 * (size + i) + 1] = gradient[2 * i + 1];
    }
    return { lattice, gradient };
  }

  // Fractal noise at a point, from 0 to 1: octaves of noise, each at twice the frequency and half the weight.
  function fractalNoise(lattice, gradient, fx, fy, octaves, x, y) {
    let sum = 0, vx = x * fx, vy = y * fy, weight = 1;
    for (let octave = 0; octave < octaves; octave++) {
      sum += perlinNoise(lattice, gradient, vx, vy) / weight;
      vx *= 2;
      vy *= 2;
      weight *= 2;
    }
    const v = (sum + 1) * 0.5;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function perlinNoise(lattice, gradient, x, y) {
    const tx = x + TURBULENCE.offset, ty = y + TURBULENCE.offset, ix = Math.trunc(tx), iy = Math.trunc(ty);
    const bx0 = ix & 0xff, bx1 = (bx0 + 1) & 0xff, by0 = iy & 0xff, by1 = (by0 + 1) & 0xff;
    const rx0 = tx - ix, rx1 = rx0 - 1, ry0 = ty - iy, ry1 = ry0 - 1;
    const i = lattice[bx0], j = lattice[bx1];
    const b00 = 2 * lattice[i + by0], b10 = 2 * lattice[j + by0], b01 = 2 * lattice[i + by1], b11 = 2 * lattice[j + by1];
    const sx = rx0 * rx0 * (3 - 2 * rx0), sy = ry0 * ry0 * (3 - 2 * ry0);
    const n00 = rx0 * gradient[b00] + ry0 * gradient[b00 + 1];
    const n10 = rx1 * gradient[b10] + ry0 * gradient[b10 + 1];
    const n01 = rx0 * gradient[b01] + ry1 * gradient[b01 + 1];
    const n11 = rx1 * gradient[b11] + ry1 * gradient[b11 + 1];
    const top = n00 + sx * (n10 - n00);
    const bottom = n01 + sx * (n11 - n01);
    return top + sy * (bottom - top);
  }

  // The number t of the way from a to b: a figure folding or a tail moving part of the way.
  function lerp(t, a, b) {
    return a + t * (b - a);
  }

  // Gives a mounted drawing's texture a bitmap dense enough for the width (in CSS pixels) at which it is shown.
  function sharpenTexture(svg, width) {
    const image = svg.querySelector('image[data-pf-texture]'), units = svg.viewBox.baseVal.width;
    if (!image || !width || !units) return;
    const [, , w, h] = sheetOf(image), state = textureStateOf(image);
    const wanted = Math.ceil(((width / units) * (self.devicePixelRatio || 1)) / BITMAP.step) * BITMAP.step;
    const density = Math.min(wanted, BITMAP.maxDensity, BITMAP.maxPixels / Math.max(w, h));
    if (density <= state.density) return;
    state.density = density;
    showBitmap(image);
  }

  // Sets the variant of the texture that a live rig's image shows: as a bitmap where the rig has one
  // (bitmap), and otherwise as the texture itself.
  function setTextureVariant(image, variant, bitmap) {
    const state = textureStateOf(image);
    if (variant === state.variant) return;
    state.variant = variant;
    if (!bitmap) image.setAttribute('href', pencilTexture(...sheetOf(image), variant));
    else if (state.density) showBitmap(image);
  }

  // Shows the image's variant at its density once that bitmap is ready. Until then the image keeps what
  // it shows, unless it shows no bitmap at that density yet, in which case the first to arrive is shown.
  function showBitmap(image) {
    const state = textureStateOf(image), { variant, density } = state;
    pencilBitmap(...sheetOf(image), density, variant).then(url => {
      if (state.destroyed || state.density !== density || (state.variant !== variant && state.shown === density)) return;
      if (state.url !== url) {
        releaseBitmapUrl(image);
        retainBitmapUrl(url);
        state.url = url;
      }
      image.setAttribute('href', url);
      state.shown = density;
    }, () => {});  // The texture stays as it was.
  }

  function textureStateOf(image) {
    if (!textureStates.has(image)) textureStates.set(image, { variant: 0, density: 0, shown: 0, url: null, destroyed: false });
    return textureStates.get(image);
  }

  // The sheet (x, y, w, h) that a texture image covers.
  function sheetOf(image) {
    return ['x', 'y', 'width', 'height'].map(name => +image.getAttribute(name));
  }

  // How many times a drawing boiling `boil` times a second has been redrawn by t, and the pencil texture's variant
  // it shows then (0 for one that keeps still): functions of time alone, so that a film boils the same every time. A
  // redraw due on a frame falls on that frame, which the product of two rounded numbers can put a hair before it.
  const boilStep = (t, boil = PENCIL.boil) => Math.floor(t * boil + 1e-9);
  const variantAt = (t, boil = PENCIL.boil) => (boil > 0 ? boilStep(t, boil) % PENCIL.variants : 0);

  // Watches the size of every mounted drawing, and forgets a drawing once it leaves the page. A drawing that leaves the
  // page without ever having been laid out (one mounted inside display: none) has no resize to say so, so each mount
  // also forgets the drawings that were on the page and no longer are (forgetRemoved). `watched` holds whether each
  // watched drawing has been seen on the page, since one mounted off the page may yet be put on it.
  const watched = new Map();
  const textureWatch = typeof ResizeObserver === 'function' && new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      if (target.isConnected) sharpenTexture(target, contentRect.width);
      else unwatch(target);
    }
  });
  function watch(svg) {
    textureWatch.observe(svg);
    watched.set(svg, svg.isConnected);
  }
  function unwatch(svg) {
    textureWatch.unobserve(svg);
    watched.delete(svg);
    const image = svg.querySelector && svg.querySelector('image[data-pf-texture]');
    if (image) {
      const state = textureStates.get(image);
      if (state) state.destroyed = true;
      releaseBitmapUrl(image);
    }
  }
  function forgetRemoved() {
    for (const [svg, seen] of watched) {
      if (svg.isConnected) watched.set(svg, true);
      else if (seen) unwatch(svg);
    }
  }

  // A sheet of paper cut to the character's outline, for a render with a background of its own: the
  // pencil lets paper through, never the background (FWIENDS.md). It is a copy of the drawing (use) in
  // which every ink turns to paper: the drawing writes each fill and stroke as var(--pf-cut, ink)
  // (cuttable), and the copy sets --pf-cut, which its shapes inherit. Shapes without a stroke of their
  // own inherit the copy's, so a page may cut the paper wider than the outline by giving the copy a
  // stroke (CUTOUT_STYLE does). The copy draws no filter, since one more filtered copy of every friend on
  // every frame is what a page can least afford.
  function paperSheet(drawingId, className) {
    return `<use href="#${drawingId}"${className ? ` class="${className}"` : ''} style="--pf-cut:${PENCIL.paper};fill:${PENCIL.paper}"/>`;
  }

  // The region of a mask that a pose redraws every frame (the edges' and the tuck's): the part it masks and as much
  // again about it, which holds the part's strokes. A browser paints the whole of a mask's region whenever what it
  // masks changes, so a region wider than its part costs every frame for nothing: one as wide as the drawing, as
  // these were, cost a page of friends held up by the scruff half its frames.
  const PART_MASK = 'maskUnits="objectBoundingBox" x="-0.5" y="-0.5" width="2" height="2"';

  // The page's rules for the paper under a character drawn on the page (bg: 'page', class pf-cutout): hidden
  // where the page's own paper shows through the pencil, and shown on the kit's dark sheet (a page that
  // declares both schemes) and in forced colors, where it cannot (FWIENDS.md). The paper is cut a
  // pencil's width wide of the outline (CUT), as a sticker is, so that a dark friend keeps its
  // edge on the dark sheet. A raised arm is cut out of the same paper (drawLimbs).
  const CUT = 5;  // A pencil's width, in head units: the width of the stroke that cuts paper about an outline
  // The width of the stroke that cuts paper about the raised arms (drawLimbs): half the cut about the outline, so that
  // the arms read as a piece laid on the friend, with a lip of paper, rather than as a hole cut through it.
  const LIP = CUT / 2;
  const CUTOUT_STYLE = [
    `.pf-cutout { display: none; stroke: var(--pf-cut); stroke-width: ${CUT}; stroke-linejoin: round; }`,
    '@media screen and (prefers-color-scheme: dark) { :root:has(meta[name="color-scheme"][content~="dark"]) .pf-cutout { display: inline; } }',
    '@media (forced-colors: active) { .pf-cutout { display: inline; } }',
  ].join('\n');

  // Adds CUTOUT_STYLE to the page, once, before the first character drawn on it is shown.
  function addCutoutStyle() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('pf-cutout-style')) return;
    const style = document.createElement('style');
    style.id = 'pf-cutout-style';
    style.textContent = CUTOUT_STYLE;
    document.head.appendChild(style);
  }

  // Writes each fill and stroke in markup, other than none, as a property that a paper sheet (paperSheet)
  // can turn to paper. A presentation attribute would not do, since a copy keeps the attributes of what
  // it copies.
  function cuttable(markup) {
    return markup.replace(/<([a-zA-Z]+)\b([^>]*?)(\/?)>/g, (tag, name, attrs, end) => {
      let inks = '';
      const rest = attrs.replace(/\s(fill|stroke)="([^"]*)"/g, (all, property, value) => {
        if (value === 'none') return all;
        inks += `${property}:var(--pf-cut,${value});`;
        return '';
      });
      if (!inks) return tag;
      const styled = /\sstyle="/.test(rest)
        ? rest.replace(/\sstyle="([^"]*)"/, (all, style) => ` style="${style.replace(/;?$/, ';')}${inks}"`)
        : `${rest} style="${inks}"`;
      return `<${name}${styled}${end}>`;
    });
  }

  // The mask that holds the texture over a view: white keeps the color and transparent lets the paper through.
  function pencilMask(id, view) {
    const x = num(-view.w * PENCIL.margin), y = num(-view.h * PENCIL.margin);
    const w = num(view.w * (1 + 2 * PENCIL.margin)), h = num(view.h * (1 + 2 * PENCIL.margin));
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}">` +
      `<image data-pf-texture="" href="${pencilTexture(x, y, w, h)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/></mask>`;
  }

  // Content under the pencil mask. Safari masks each shape of a group on its own rather than the group
  // as drawn, so wherever the pencil lets the paper through, the shapes underneath show through too
  // (the body under a white chest, the shade layer under a face), and a boiling texture makes them
  // flicker. An isolated group inside the masked one is drawn whole first, in every browser; isolating
  // the masked group itself does not help.
  function penciled(maskId, inner) {
    return `<g mask="url(#${maskId})"><g style="isolation:isolate">${inner}</g></g>`;
  }

  const escapeAttr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Draws any SVG content (in a viewBox of 0 0 w h) in the same pencil as the characters, for props
  // that share a scene with them. Returns an SVG string.
  function pencilSVG(inner, { w, h, uid = `pf${(++UID).toString(36)}`, flat = false } = {}) {
    const id = escapeAttr(uid);
    const open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${num(w)} ${num(h)}" data-pf-uid="${id}">`;
    if (flat) return `${open}${inner}</svg>`;
    return `${open}<defs>${pencilMask(`${id}-pencil`, { w, h })}</defs>${penciled(`${id}-pencil`, inner)}</svg>`;
  }

  // The standing view: a square box `box` head units a side whose bottom edge is the friend's ground
  // (groundOf), so that friends drawn in it stand on one line at one scale. The gallery's box and a
  // scene's cut-out are 270 head units, five rules (FWIENDS.md).
  const STANDING_BOX = 270;
  function standingView(specOrName, box = STANDING_BOX) {
    return { w: box, h: box, x: box / 2, y: box - groundOf(specOrName), scale: 1, rotate: 0 };
  }

  function resolveView(spec, v, size) {
    const views = spec.views || {};
    const base = { ...DEFAULT_VIEW, ...(views.portrait || {}) };
    const named = name => views[name] || (name === 'stand' ? STAND_VIEW : {});
    const out = typeof v === 'string' ? { ...base, ...named(v) } : { ...base, ...(v || {}) };
    if (size) {
      const k = size / out.w;
      Object.assign(out, { w: size, h: Math.round(out.h * k), x: out.x * k, y: out.y * k, scale: out.scale * k });
    }
    return out;
  }

  // Eye strokes take the eye's w and h, a = the half-span as a fraction of w (eyes.arc),
  // and d = 1 for the left eye or -1 for the right ('squint' points inward: > <; 'swirl' winds
  // the other way in each eye, so that the two mirror each other).
  const EYE_STROKES = {
    happy: (w, h, a) => `M${num(-w * a)} ${num(h * 0.12)}Q0 ${num(-h * 0.42)} ${num(w * a)} ${num(h * 0.12)}`,
    closed: (w, h, a) => `M${num(-w * a)} ${num(-h * 0.08)}Q0 ${num(h * 0.3)} ${num(w * a)} ${num(-h * 0.08)}`,
    squint: (w, h, a, d) => `M${num(-d * w * a * 0.8)} ${num(-h * 0.26)}L${num(d * w * a * 0.7)} 0L${num(-d * w * a * 0.8)} ${num(h * 0.26)}`,
    swirl: (w, h, a, d) => spiralPath(SWIRL.reach * Math.max(w, h), SWIRL.turns, d),
  };
  // The swirl of a dizzy eye: how far out it winds, as a fraction of the eye's longer side, in how many turns, and
  // how thick its line is, as a fraction of the other strokes', so that its turns stay apart.
  const SWIRL = { reach: 0.4, turns: 1.75, stroke: 0.55 };
  // A spiral from the middle of the eye out to radius r, winding `turns` times: clockwise for d = 1, and mirrored for -1.
  function spiralPath(r, turns, d) {
    const steps = Math.round(turns * 16), points = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, angle = u * turns * 2 * Math.PI - Math.PI / 2, reach = r * (0.08 + 0.92 * u);
      points.push(`${num(d * reach * Math.cos(angle))} ${num(reach * Math.sin(angle))}`);
    }
    return `M${points.join('L')}`;
  }
  const MOUTHS = {
    w: s => `M${-s} ${-s * 0.3}Q${-s * 0.5} ${s * 0.7} 0 ${-s * 0.1}Q${s * 0.5} ${s * 0.7} ${s} ${-s * 0.3}`,
    smile: s => `M${-s} ${-s * 0.2}Q0 ${s * 0.9} ${s} ${-s * 0.2}`,
    frown: s => `M${-s * 0.9} ${s * 0.35}Q0 ${-s * 0.6} ${s * 0.9} ${s * 0.35}`,
    v: s => `M${-s * 0.6} ${-s * 0.3}L0 ${s * 0.4}L${s * 0.6} ${-s * 0.3}`,
    o: s => `M0 ${-s * 0.5}a${s * 0.45} ${s * 0.55} 0 1 0 0.01 0Z`,
    flat: s => `M${-s * 0.75} ${s * 0.1}Q0 ${-s * 0.05} ${s * 0.75} ${s * 0.1}`,
    wobble: s => `M${-s} ${s * 0.1}Q${-s * 0.75} ${-s * 0.35} ${-s * 0.5} ${s * 0.1}T0 ${s * 0.1}T${s * 0.5} ${s * 0.1}T${s} ${s * 0.1}`,
  };

  // A render draws the friend part by part, from the back: the tail, the legs, then the upper body (the body, the feet
  // that lie in front of it, the scarf, the head and the arms), then the props on the ground; turned away from the
  // viewer (TURN), its tail comes last. Each part has a drawer of its own, and the drawers share a context
  // (renderContext); each one adds what it defines (clips, masks, filters) to the context's defs, in the order in which
  // render calls it.
  function render(specOrName, opts = {}) {
    const ctx = renderContext(resolve(specOrName), opts), { turn } = ctx;
    const eye = eyeDrawer(ctx), mouth = drawMouth(ctx), blush = drawBlush(ctx);
    const head = drawHead(ctx, { eye, mouth, blush });
    const body = drawBody(ctx), limbs = drawLimbs(ctx);
    const upper = drawUpper(ctx, { body, head, limbs }), tail = drawTail(ctx);
    return drawSheet(ctx, opts, turn && (turn.back || turn.tailOver) ? limbs.legs + upper + tail : tail + limbs.legs + upper);
  }

  // A layer's drawing side-on, on its plane (TURN): inside the layer's group, so that the pose moves the layer as it
  // would facing the viewer.
  function onPlane(ctx, name, inner) {
    const { turn } = ctx, p = turn && turn.planes && turn.planes[name];
    if (turn && turn.free) { const m = turn.layer(name); return m ? `<g transform="${m}">${inner}</g>` : inner; }
    return p && (p.t || p.k !== 1) ? `<g transform="matrix(${num(p.k)} 0 0 1 ${num(p.t)} 0)">${inner}</g>` : inner;
  }

  // What every drawer of one render shares: the spec, its view and the state of its pose, the palette with its shades,
  // the defs, and the helpers that draw a named part, a shape in a color, and a part's extras.
  function renderContext(spec, opts) {
    const uid = escapeAttr(opts.uid || `pf${(++UID).toString(36)}`);
    const view = resolveView(spec, opts.view, opts.size);
    // A view may carry the pose its reference was drawn in; opts.pose overrides that pose.
    const pose = layered(view.pose, opts.pose);
    const st = poseState(spec, pose), turn = turnFor(spec, layered(POSE, pose));
    const P = withShades(spec.palette || {});
    const col = c => (c && P[c]) || c || '#000';
    const seed = part => hash(`${spec.name || ''}/${part}`);
    const defs = [];

    const attrs = name => {
      let a = ` data-pf="${name}"`;
      if (st.transform[name]) a += ` transform="${st.transform[name]}"`;
      if (st.opacity[name] !== undefined) a += ` opacity="${st.opacity[name]}"`;
      return a;
    };
    const g = (name, inner, id) => `<g${id ? ` id="${uid}-${id}"` : ''}${attrs(name)}>${inner}</g>`;
    const when = (key, val, inner) =>
      `<g data-pf-when="${key}=${val}"${st.state[key] === val ? '' : ' display="none"'}>${inner}</g>`;
    // An element (tag, with any other attributes in `extra`) that points at `href` only while the state's key has the
    // value given (data-pf-link), and at nothing otherwise.
    const link = (key, val, tag, href, extra = '') =>
      `<${tag} data-pf-link="${key}=${val}" data-pf-href="${href}"${String(st.state[key]) === val ? ` href="${href}"` : ''}${extra}/>`;
    // A clip is defined once for each name and outline, however many times a render asks for it.
    const clips = new Map();
    const clipUrl = (id, d, extra = '') => {
      const key = `${id}\n${d}`;
      if (!clips.has(key)) {
        defs.push(`<clipPath id="${uid}-${id}"><path d="${d}"${extra}/></clipPath>`);
        clips.set(key, `url(#${uid}-${id})`);
      }
      return clips.get(key);
    };
    // An extra that names a `show` is drawn only while the pose's show lists that name: a prop, or a
    // side of the figure that a turn reveals.
    const cue = (x, s) => (x.show ? `<g data-pf-show="${escapeAttr(x.show)}"${st.state.show.has(x.show) ? '' : ' display="none"'}>${s}</g>` : s);

    // The helpers that draw in a set of colors (paint): a shape in a color, an extra, a part's extras, and a part.
    const drawers = paint => {
      const fill = (d, c, extra = '') => `<path d="${d}" fill="${paint(c)}"${extra}/>`;
      const extraShape = (x, i, part) => {
        if (x.kind === 'ellipse') {
          const e = ellipse(x);
          return `<ellipse cx="${num(e.cx)}" cy="${num(e.cy)}" rx="${num(e.rx)}" ry="${num(e.ry)}"` +
            `${x.rot ? ` transform="rotate(${x.rot} ${num(e.cx)} ${num(e.cy)})"` : ''} fill="${paint(x.fill)}"/>`;
        }
        return fill(shapeD(part === 'base' ? trimmed(x, turn) : x, seed(`${part}/extra${i}`)), x.fill);
      };
      // A turned friend (TURN) draws an extra only where it shows, under its part or over it, and on its own plane.
      const extras = (part, clip, under, keep = () => true) => {
        const out = [];
        (spec.extras || []).forEach((x, i) => {
          // An extra on 'ears', 'paws' or 'feet' is drawn on both (the right one's space is mirrored).
          const on = BOTH[x.on] && BOTH[x.on].includes(part) ? part : x.on;
          if (on !== part || !keep(x)) return;
          for (const piece of turnedPieces(x, !!turn && !turn.back)) {
            const turned = turnedExtra(spec, turn, piece, on);
            if (!turned.show || turned.under !== under) continue;
            // A free turn may draw it otherwise (turned.as: part of the way to symmetric, as it turns over unseen).
            const drawn = turned.as ? { ...piece, ...turned.as } : piece;
            const shape = extraShape(backLit(spec, turn, drawn, turned), i, part), s = turned.move ? `<g transform="${turned.move}">${shape}</g>` : shape;
            out.push(cue(x, x.clip && clip ? `<g clip-path="${clip}">${s}</g>` : s));
          }
        });
        return out.join('');
      };
      // A part is an optional main shape plus its extras; clipped extras stay inside the main shape.
      const part = (name, shape, color) => {
        if (!shape) return extras(name, null, true) + extras(name, null, false);
        const d = shapeD(shape, seed(name));
        const clip = clipUrl(name, d);
        return extras(name, clip, true) + fill(d, shape.color || color) + extras(name, clip, false);
      };
      return { col: paint, fill, extraShape, extras, part };
    };
    // The shade in which a paw raised in front of the head, or an ear turned to show its back, is drawn: its color's
    // shade as the palette gives it (one the spec sets by hand wins over the house's), or else the house shade
    // (shadeOf). A part already in a shade stays as it is, since a color has one shade at most.
    const shades = new Map(), inShade = new Set();
    for (const k in P) if (k.endsWith('Shade') && isHex(P[k])) inShade.add(P[k]);
    const ownShade = k => (spec.palette || {})[`${k}Shade`] !== undefined;
    for (const k of Object.keys(P).sort((a, b) => ownShade(b) - ownShade(a))) {
      if (!k.endsWith('Shade') && isHex(P[k]) && isHex(P[`${k}Shade`]) && !shades.has(P[k])) shades.set(P[k], P[`${k}Shade`]);
    }
    const shaded = c => {
      const hex = col(c);
      if (!isHex(hex) || inShade.has(hex)) return hex;
      if (!shades.has(hex)) shades.set(hex, shadeOf(hex));
      return shades.get(hex);
    };
    return { spec, uid, view, st, turn, P, seed, defs, attrs, g, when, link, clipUrl, cue, ...drawers(col), shade: drawers(shaded) };
  }

  // The head: its layers from the back (the ears, the head, the inner ears that lie in front of it, any ear drawn over
  // it, then the face and what lies on it), in a group that the body's tuck mask can refer to. Side-on, each layer lies
  // on its plane (TURN). From behind, the face's layers are empty, and the hair lies under the head, or over it.
  function drawHead(ctx, { eye, mouth, blush }) {
    const { spec, g, part, turn } = ctx, free = turn && turn.free, back = !!(turn && turn.back), hair = back ? turn.hair : free ? turn.hairMode : 'over';
    const layers = {
      earL: () => drawEar(ctx, 'L'),
      earR: () => drawEar(ctx, 'R'),
      earLfront: () => drawEarFront(ctx, 'L'),
      earRfront: () => drawEarFront(ctx, 'R'),
      // From behind, the head keeps the outline its face gives it (a chin, cheek tufts), in the head's color, under it.
      base: () => g('base', (back && spec.face ? ctx.fill(shapeD(spec.face, ctx.seed('face')), headColor(spec)) : '') +
        (free && spec.face && turn.chin() ? `<g transform="${turn.chin()}">${ctx.fill(shapeD(symmetricFor(spec.face, turn), ctx.seed('face')), headColor(spec))}</g>` : '') +
        onPlane(ctx, 'head', part('base', trimmed(spec.head, turn), headColor(spec)))),
      face: () => g('face', back || (free && !turn.shows('patch')) ? '' : onPlane(ctx, 'patch', part('face', symmetricFor(spec.face, turn), 'face'))),
      blush: () => g('blush', blush + (back || (free && !turn.shows('face')) ? '' : onPlane(ctx, 'face', ctx.extras('blush', null, false)))),
      eyes: () => g('eyes', eye('L') + eye('R')),
      mouth: () => g('mouth', mouth),
      hair: () => g('hair', hair === 'none' ? '' : part('hair', bentHair(ctx), 'hair')),
    };
    // Side-on, the far ear comes first, and lies behind the head even where it is drawn over it facing the viewer.
    const side = turn && !back, isOver = S => !!earFor(spec, S)?.over && !(side && S === turn.far);
    const earsOver = over => (side ? [`ear${turn.far}`, `ear${turn.near}`] : ['earL', 'earR']).filter(k => isOver(k.slice(-1)) === over);
    // Side-on, the near eye lies over the hair, as both eyes are clear of it facing the viewer.
    const face = side ? ['face', 'blush', 'mouth'] : ['face', 'blush', 'eyes', 'mouth'];
    const hairUnder = hair === 'under' ? ['hair'] : [], hairOver = hairUnder.length ? [] : ['hair'];
    const order = free ? turn.headOrder(S => !!earFor(spec, S)?.over)
      : [...earsOver(false), ...hairUnder, 'base', 'earLfront', 'earRfront', ...earsOver(true), ...face, ...hairOver, ...(side ? ['eyes'] : [])];
    return g('head', order.map(k => layers[k]()).join(''), 'head');
  }

  // The hair side-on, bent from the head to the face (turning: hairAt), each of its points on the plane at its height.
  function bentHair({ spec, turn, seed }) {
    if (!spec.hair || !turn || turn.back) return spec.hair;
    // A free turn places each point (hair), and says where that mirrors the hair, which turns its bends the other way.
    const flip = turn.free && turn.hairFlip();
    const nodes = shapeNodes(turn.free && turn.hairSym ? symmetricFor(spec.hair, turn) : spec.hair, seed('hair')).map(n => ({ ...n, x: turn.free ? turn.hair(n.x, n.y) : turn.hairAt(n.y, n.x).at(n.x), ...(flip && n.b ? { b: -n.b } : {}) }));
    return { nodes, ...(spec.hair.color ? { color: spec.hair.color } : {}) };
  }

  // Ears. The inner ear goes in its own layer when it sits in front of the head.
  function drawInnerEar(ctx, e) {
    const k = e.inner.scale ?? 0.6, dx = e.inner.dx || 0, dy = e.inner.dy || 0;
    return ctx.fill(pathD(earNodes({ ...e, ...e.inner }).map(n => ({ ...n, x: n.x * k + dx, y: n.y * k + dy }))), e.inner.color || 'earInner');
  }
  function drawEarFront(ctx, side) {
    const e = earFor(ctx.spec, side, ctx.turn);
    return e && e.inner && e.inner.front && !backOf(ctx.turn, side) ? ctx.g(`ear${side}front`, drawInnerEar(ctx, e)) : '';
  }
  // Whether a turn shows an ear's back, and so not its inside: both ears' from behind, and the far one's side-on.
  const backOf = (turn, side) => !!turn && (turn.free ? turn.earBack(side) : turn.back || side === turn.far);
  // Turned so that an ear shows its back (backOf), an ear of the head's color takes its house shade, so that it stands
  // apart from the head rather than melting into it. A friend without ears (ears: false) keeps the ear's part empty.
  function drawEar(ctx, side) {
    const { spec, g, clipUrl, P } = ctx, e = earFor(spec, side);
    if (!e) return g(`ear${side}`, '');
    const ears = spec.ears || {}, pair = ears.color || roleOr(spec, 'ear', 'fur');
    const color = side === 'R' ? (ears.right && ears.right.color) || roleOr(spec, 'earRight', pair) : pair;
    const head = headColor(spec), asHead = (P[color] || color) === (P[head] || head);
    const { fill, extras } = backOf(ctx.turn, side) && asHead ? ctx.shade : ctx;
    const outer = earNodes(e), d = pathD(outer);
    const clip = clipUrl(`ear${side}`, d);
    const inner = e.inner && !e.inner.front && !backOf(ctx.turn, side) ? drawInnerEar(ctx, e) : '';
    const stripes = (e.stripes || []).map(s => {
      const [X0, X1] = s.span || [-e.width * 1.5, e.width * 1.5];
      const h = (s.w || 6) / 2, cy = -(s.t ?? 0.5) * e.length, b = s.b || 0;
      const nodes = [[X0, -h], [X1, -h], [X1, h], [X0, h]].map(([x, y], i) => {
        const [rx, ry] = rot(x, y, (s.a || 0) * DEG);
        return { x: rx, y: ry + cy, c: true, b: i === 0 ? b : i === 2 ? -b : 0 };
      });
      return fill(pathD(nodes), s.color || e.stripeColor || 'stripe');
    }).join('');
    // The right ear takes its own color, then its role (earRight), before the pair's, as the right eye and paw do.
    return g(`ear${side}`, extras(`ear${side}`, null, true) + fill(d, color) + (stripes && `<g clip-path="${clip}">${stripes}</g>`) +
      inner + extras(`ear${side}`, clip, false));
  }

  // Eyes. `shine` is one highlight or a list of marks drawn in order and
  // clipped to the eye, each a circle (r) or an ellipse (rx, ry): e.g., an
  // iris, then a lighter crescent visible at the bottom, then a white highlight.
  // The drawer defines the clip that the shine shares, and returns the drawer of either eye, which for a friend without
  // eyes (eyes: false) keeps the eye's part empty.
  function eyeDrawer(ctx) {
    const { spec, uid, st, col, g, when, clipUrl, defs } = ctx;
    const eye = eyesOf(spec);
    if (!eye) return side => g(`eye${side}`, '');
    let eyeClip = '';
    if (eye.shine || (eye.right && eye.right.shine)) {
      const { w, h } = eye, r = Math.min(w, h) / 2, round = eye.shape === 'dot' || eye.shape === 'round';
      eyeClip = clipUrl('eye', round
        ? `M${num(-w / 2)} 0A${num(w / 2)} ${num(h / 2)} 0 1 1 ${num(w / 2)} 0A${num(w / 2)} ${num(h / 2)} 0 1 1 ${num(-w / 2)} 0Z`
        : `M${num(-w / 2)} ${num(-h / 2 + r)}A${num(r)} ${num(r)} 0 0 1 ${num(w / 2)} ${num(-h / 2 + r)}V${num(h / 2 - r)}` +
          `A${num(r)} ${num(r)} 0 0 1 ${num(-w / 2)} ${num(h / 2 - r)}Z`);
    }
    // The eyes.right entry overrides the right eye's color and shine (for eyes of two colors). Turned (TURN), only the
    // near eye shows side-on, and neither from behind.
    return side => {
      if (ctx.turn && (ctx.turn.free ? !ctx.turn.eyeShows(side) : ctx.turn.back || side === ctx.turn.far)) return g(`eye${side}`, '');
      const e = side === 'R' && eye.right ? { ...eye, ...eye.right } : eye;
      const iris = eye.color || roleOr(spec, 'iris', 'eye');
      const c = col(side === 'R' ? (eye.right && eye.right.color) || roleOr(spec, 'irisRight', iris) : iris);
      const { w, h } = eye, tilt = (eye.tilt || 0) * (side === 'L' ? 1 : -1);
      let open;
      if (eye.shape === 'dot' || eye.shape === 'round') open = `<ellipse rx="${w / 2}" ry="${h / 2}" fill="${c}"/>`;
      else open = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${w / 2}" fill="${c}"/>`;
      if (e.shine) {
        const marks = [].concat(e.shine).map(s => {
          const x = num(s.x ?? w * 0.15), y = num(s.y ?? -h * 0.22), f = col(s.color || '#fff');
          return s.rx ? `<ellipse cx="${x}" cy="${y}" rx="${num(s.rx)}" ry="${num(s.ry ?? s.rx)}" fill="${f}"/>`
            : `<circle cx="${x}" cy="${y}" r="${num(s.r ?? w * 0.2)}" fill="${f}"/>`;
        }).join('');
        open += `<g clip-path="${eyeClip}">${marks}</g>`;
      }
      if (tilt) open = `<g transform="rotate(${tilt})">${open}</g>`;
      // Strokes for 'happy', 'closed', 'squint' and 'swirl': eyes.stroke sets the line width (a swirl's is thinner), and
      // eyes.arc sets the half-span (as a multiple of w).
      const stroke = k => `<path d="${EYE_STROKES[k](w, h, eye.arc ?? 0.9, side === 'L' ? 1 : -1)}" fill="none" stroke="${c}"` +
        ` stroke-width="${num((eye.stroke ?? w * 0.42) * (k === 'swirl' ? SWIRL.stroke : 1))}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const key = `eye${side}`;
      // The lid (pose.lid) is a clip whose edge comes down over the open eye; it widens and blinks with the eye.
      const reach = Math.max(w, h) * 2, top = -h / 2 - LID_CLEARANCE;
      defs.push(`<clipPath id="${uid}-lid${side}"><rect data-pf="lid${side}"${st.transform[`lid${side}`] ? ` transform="${st.transform[`lid${side}`]}"` : ''}` +
        ` x="${num(-reach)}" y="${num(top)}" width="${num(reach * 2)}" height="${num(reach * 2)}"/></clipPath>`);
      open = `<g clip-path="url(#${uid}-lid${side})">${open}</g>`;
      return g(key, when(key, 'open', g(`${key}open`, open)) +
        Object.keys(EYE_STROKES).map(k => when(key, k, stroke(k))).join(''));
    };
  }

  // The mouth: every shape it takes, each shown while the pose names it, and none for a friend without a mouth (mouth:
  // false). Side-on, it keeps its shape and moves with the face's plane; from behind, it is hidden (TURN).
  function drawMouth(ctx) {
    const { spec, turn } = ctx, m = spec.mouth || {};
    if (spec.mouth === false || (turn && turn.back)) return '';
    if (!turn) return mouthShapes(ctx);
    if (turn.free) { const m = turn.mouth(spec.mouth || {}); return m ? `<g transform="${m}">${mouthShapes(ctx)}</g>` : ''; }
    return `<g transform="translate(${num(turn.planes.face.at(m.x || 0) - (m.x || 0))} 0)">${mouthShapes(ctx)}</g>`;
  }
  // The roles a tongue takes its color from, the first that the palette has; without any of them, the mouth's ink.
  const TONGUES = ['tongue', 'earInner', 'blush'];
  function mouthShapes(ctx) {
    const { spec, P, col, when, fill, clipUrl } = ctx;
    const m = spec.mouth || {}, ink = m.color || roleOr(spec, 'ink', 'eye');
    return Object.keys(MOUTHS).map(k => {
      const s = m.size || 5;
      return when('mouth', k, `<path transform="translate(${m.x || 0} ${m.y ?? 22})" d="${MOUTHS[k](s)}" fill="${k === 'o' ? col(ink) : 'none'}" stroke="${col(ink)}" stroke-width="${num(s * 0.35)}" stroke-linecap="round" stroke-linejoin="round"/>`);
    }).join('') + when('mouth', 'open', (() => {
      // Open 'D' mouth: a flat-topped opening with a tongue (m.tongue, else the first of TONGUES
      // that the palette has) and, when m.fang is set, one small fang on the right.
      const s = (m.size || 5) * 1.8, D = `M${num(-s)} ${num(-0.35 * s)}Q0 ${num(-0.1 * s)} ${num(s)} ${num(-0.35 * s)}` +
        `C${num(s)} ${num(0.6 * s)} ${num(0.5 * s)} ${num(1.2 * s)} 0 ${num(1.2 * s)}C${num(-0.5 * s)} ${num(1.2 * s)} ${num(-s)} ${num(0.6 * s)} ${num(-s)} ${num(-0.35 * s)}Z`;
      const fang = m.fang ? `<path d="M${num(0.28 * s)} ${num(-0.26 * s)}L${num(0.64 * s)} ${num(-0.29 * s)}L${num(0.47 * s)} ${num(0.14 * s)}Z" fill="#fff"/>` : '';
      return `<g transform="translate(${m.x || 0} ${m.y ?? 22})">${fill(D, ink)}<g clip-path="${clipUrl('mouth', D)}">` +
        `<ellipse cx="0" cy="${num(0.9 * s)}" rx="${num(0.62 * s)}" ry="${num(0.42 * s)}" fill="${col(m.tongue || TONGUES.find(k => P[k]) || ink)}"/></g>${fang}</g>`;
    })());
  }

  // Blush. A tilt > 0 raises the outer ends (mirrored, like eyes.tilt). Turned (TURN), only the near cheek shows
  // side-on, keeping its shape, as the eye does, where the face's plane puts its middle; and neither from behind.
  function drawBlush(ctx) {
    const { spec, col, g, turn } = ctx, bl = spec.blush;
    const shows = S => !turn || (turn.free ? turn.cheekShows(S) : !turn.back && S === turn.near);
    return bl ? [-1, 1].map(sx => {
      const S = sx < 0 ? 'L' : 'R', x = cheekAt(turn, sx * bl.x);
      return g(`cheek${S}`, shows(S) ? `<ellipse cx="${num(x)}" cy="${num(bl.y)}" rx="${bl.rx}" ry="${bl.ry}"` +
        `${bl.tilt ? ` transform="rotate(${num(-sx * bl.tilt)} ${num(x)} ${num(bl.y)})"` : ''} fill="${col(bl.color || 'blush')}"/>` : '');
    }).join('') : '';
  }
  // Where the middle of a cheek at x facing the viewer is, side-on: where the face's plane puts it, but on the face.
  const cheekAt = (turn, x) => (turn && !turn.back ? turn.cheek(x) : x);  // A free turn's cheek(x) is where it puts the cheek.

  // The body with its markings and clothes (its extras), stretched downward from its top to BODY.height (bodyHeight).
  // Gives its drawing (body) and the clip of its outline (clip), to which a scarf is clipped: the stretched outline
  // (bodyTall), since the scarf is drawn outside the stretch; null for a friend without a body.
  function drawBody(ctx) {
    const { spec, uid, seed, defs, g, part, clipUrl } = ctx, { k, top } = bodyHeight(spec);
    const outline = symmetricFor(spec.body, ctx.turn), drawn = part('body', outline, roleOr(spec, 'body', 'chest')), body = inner => g('body', onPlane(ctx, 'body', inner), 'bodyPart');
    if (!spec.body) return { body: body(drawn), clip: null };
    const d = shapeD(outline, seed('body'));
    if (k === 1) return { body: body(drawn), clip: clipUrl('body', d) };
    const stretch = `matrix(1 0 0 ${num(k)} 0 ${num(top * (1 - k))})`;
    defs.push(`<clipPath id="${uid}-bodyTall"><path d="${d}" transform="${stretch}"/></clipPath>`);
    return { body: body(`<g transform="${stretch}">${drawn}</g>`), clip: `url(#${uid}-bodyTall)` };
  }

  // The limbs (standFor), on which the friend sits and stands: the legs behind the upper body, and the arms in front
  // of the head (see drawUpper). A limb is its hose, its bands, then its paw or foot, whose transform carries it to the
  // end. Gives the legs, the feet that lie in front of the body, and the arms: those under the head, bare (under),
  // then their paws, which never tuck (paws); then those that `over` names, each with its paw (over).
  function drawLimbs(ctx) {
    const { spec, uid, st, g, attrs, when, link, defs, clipUrl, turn } = ctx, stand = turnedFigure(standFor(spec), turn);
    const out = { legs: '', feet: '', behind: '', beside: '', edgesOver: '', edgesUnder: '', under: '', paws: '', over: '' };
    if (!stand) return out;
    // The raised arms are laid over the friend as one piece cut out of paper, in the idiom of the cut-out on the dark
    // sheet (CUTOUT_STYLE): under them, a copy of each arm's outline with its paw (edgeL, edgeR; limbStateFor) in the
    // paper's color, cut wider by the lip's stroke (LIP), so that an arm shows against a head or a body of its own
    // color. The edges come before every arm and paw in front of the body, so that the arms and paws cover all but the
    // rim of what they cover together: one edge round them, never one inside them, where two arms cross or two paws
    // meet. An edge is drawn only while the pose has raised its arm in front of the head, the body or the tail
    // (poseState), and only where they lie under it: its mask holds their silhouettes (mask-type alpha), moved back by
    // the parallax of the edges' group (edgeMask, and edgeTail for the tail, which is drawn outside the upper body). An
    // arm that `over` names is drawn whole in front of everything, so its edge lies with it, before the arms that
    // tuck under the head (edgesOver); the edge of one that tucks lies with them (edgesUnder), and tucks with them
    // where they tuck, under the scarf and the head at the shoulder (drawUpper).
    // A copy (use) of a part is worked out afresh whenever the part changes, which a pose does every frame, even
    // where nothing shows it, so the mask's copies point at their parts only while an edge is drawn (cut; see link).
    const copy = id => link('cut', 'on', 'use', `#${uid}-${id}`), scarf = (spec.extras || []).some(x => x.on === 'scarf') ? copy('scarf') : '';
    defs.push(`<mask id="${uid}-edge" mask-type="alpha" ${PART_MASK}>` +
      `<g${attrs('edgeMask')}>${copy('bodyPart')}${scarf}${copy('head')}</g>` +
      `${spec.tail ? `<g${attrs('edgeTail')}>${copy('tailPart')}</g>` : ''}</mask>`);
    const edges = where => g('edges', ['L', 'R'].map(S => when(`edge${S}`, where, `<g${attrs(`edge${S}`)} mask="url(#${uid}-edge)">` +
      `<path data-pf-d="edge${S}" d="${st.paths[`edge${S}`]}" fill="${PENCIL.paper}" stroke="${PENCIL.paper}" stroke-width="${LIP}" stroke-linejoin="round"/></g>`)).join(''));
    out.edgesOver = edges('over');
    out.edgesUnder = edges('under');
    // An arm and its paw are drawn twice, in the palette's colors and then in their house shades (ctx.shade), which
    // show as the paw comes in front of the head (armLShade, pawLShade; see poseState), so that a paw the color of the
    // face still shows against it, without an outline.
    const twice = (name, draw, end) => draw(ctx) + (end === 'paw' ? g(`${name}Shade`, draw(ctx.shade)) : '');
    // A paw or a foot: its shape and extras, or, where the seat gives its seated ellipse, that ellipse in its seated
    // frame (which the pose moves and stretches), with the extras that face us only while it sits (sole) in a frame
    // of their own, which flattens them as it rises. Where the standing one is a rice ball, the ellipse's outline is
    // one that the pose redraws (settledD), and the clip of its extras with it.
    const tipOf = (tip, end, S, l) => {
      const seated = stand.seat[end][S];
      if (!seated) return g(tip, twice(tip, look => look.part(tip, l[end], l[end].color), end));
      const live = l[end].onigiri ? `${tip}shape` : '', redrawn = live && ` data-pf-d="${live}"`;
      const d = live ? st.paths[live] : ellipseD({ rx: seated.rx, ry: seated.ry, rot: seated.rot }), clip = clipUrl(tip, d, redrawn);
      return g(tip, twice(tip, ({ fill, extras }) => {
        const plain = under => extras(tip, clip, under, x => !x.sole);
        const soles = extras(tip, clip, true, x => x.sole) + extras(tip, clip, false, x => x.sole);
        return g(`${tip}seat`, plain(true) + fill(d, l[end].color, redrawn) + plain(false) + g(`${tip}sole`, soles));
      }, end));
    };
    // A limb is its hose, its bands, then its paw or foot. Its `hose` alone is the hose and the bands that stop
    // short of the end, and its `end` the rest; its `bare` is the hose and all its bands, and its `tip` the paw or
    // foot alone.
    const limb = (name, end, only) => {
      const S = name.slice(-1), l = (end === 'paw' ? stand.arms : stand.legs)[S], tip = `${end}${S}`;
      const bands = (keep, { col }) => (l.bands || []).map((b, i) => (keep(b) ? `<path data-pf-d="${name}:${i}" d="${st.paths[`${name}:${i}`]}" fill="${col(b.color || l.color)}"/>` : '')).join('');
      const reaches = b => (b.to ?? 1) >= 1, hose = ({ col }) => `<path data-pf-d="${name}" d="${st.paths[name]}" fill="${col(l.color)}"/>`;
      if (only === 'hose') return g(name, twice(name, look => hose(look) + bands(b => !reaches(b), look), end));
      if (only === 'end') return bands(reaches, ctx) + tipOf(tip, end, S, l);
      if (only === 'tip') return tipOf(tip, end, S, l);
      return g(name, twice(name, look => hose(look) + bands(() => true, look), end) + (only === 'bare' ? '' : tipOf(tip, end, S, l)));
    };
    // Where the seated feet lie on the body, the feet (and the bands that reach them) are drawn in front of the body
    // and the leg hoses behind it. Turned (TURN), the far leg comes first and lies whole behind the body, as both do
    // from behind; and the arms come in the turn's order, those that hang behind or beside the body (armSlots) each
    // whole with its paw.
    const side = turn && !turn.back, front = stand.seat.front && !(turn && turn.back);
    const legs = turn && turn.free ? turn.legs() : side ? [`leg${turn.far}`, `leg${turn.near}`] : ['legL', 'legR'];
    const split = n => front && (turn && turn.free ? turn.footFront(n) : !side || n === `leg${turn.near}`);
    out.legs = g('legs', legs.map(n => (split(n) ? limb(n, 'foot', 'hose') : limb(n, 'foot'))).join(''));
    if (front) out.feet = g('feet', legs.filter(split).map(n => limb(n, 'foot', 'end')).join(''));
    const { arms, behind, beside } = st.state, hung = n => behind.has(n) || beside.has(n), whole = n => limb(n, 'paw', 'bare') + limb(n, 'paw', 'tip');
    const [over, under] = [true, false].map(o => arms.filter(n => !hung(n) && st.state.over.has(n) === o));
    out.behind = g('armsBehind', arms.filter(n => behind.has(n)).map(whole).join(''));
    out.beside = g('armsBeside', arms.filter(n => beside.has(n)).map(whole).join(''));
    out.under = g('armsUnder', under.map(n => limb(n, 'paw', 'bare')).join(''));
    out.paws = g('pawsUnder', under.map(n => limb(n, 'paw', 'tip')).join(''));
    // Two arms drawn over the head and the body come before both their paws, so that two paws clasped together lie on
    // the arms rather than one of them under the other arm.
    const clasped = over.length > 1 ? over.map(n => limb(n, 'paw', 'bare')).join('') + over.map(n => limb(n, 'paw', 'tip')).join('') : '';
    out.over = g('armsOver', clasped || over.map(whole).join(''));
    return out;
  }

  // The upper body. From the back: the body with its clothes (its extras), the feet that lie in front of it, the scarf
  // (extras on 'scarf': a ruff or a bib of fur, or a scarf, round the neck, which `clip: true` clips to the body), the
  // head, whose chin lies over the scarf and the collar, then the arms in front of all of them, as a paw raised to the
  // face comes forward of it, except at the shoulder, which tucks under the scarf and the head. Those three overlap in
  // a ring, so the arms are masked within STAND_FIT.tuck of their length of each shoulder (tuckL, tuckR) wherever the
  // scarf or the head is drawn: the mask holds their silhouettes. The paws come after the arms, unmasked, as they are
  // while the friend sits, and an arm that the pose's `over` names is drawn whole in front of everything (or, if it names
  // both, both arms and then both paws: drawLimbs). The paper edges of raised arms come before all of them, those of
  // the arms that tuck tucked with them (drawLimbs).
  function drawUpper(ctx, { body, head, limbs }) {
    const { spec, uid, st, attrs, g, link, extras, defs } = ctx, { clip } = body;
    let scarf = '', armsFront = limbs.edgesUnder + limbs.under;
    if ((spec.extras || []).some(x => x.on === 'scarf')) {
      scarf = g('scarf', onPlane(ctx, 'body', extras('scarf', clip, true) + extras('scarf', clip, false)), 'scarf');
    }
    if (limbs.under) {
      // Its copies of the scarf and the head point at them only while the arms tuck, as the mask's own edge does (link).
      const box = 'x="-1000" y="-1000" width="2000" height="2000"', ink = ` filter="url(#${uid}-ink)"`, copy = id => link('tucked', 'true', 'use', `#${uid}-${id}`, ink);
      defs.push(`<filter id="${uid}-ink"><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/></filter>` +
        `<clipPath id="${uid}-shoulders">${['L', 'R'].map(S => `<circle${attrs(`tuck${S}`)} r="1"/>`).join('')}</clipPath>` +
        `<mask id="${uid}-tuck" ${PART_MASK}><rect ${box} fill="#fff"/><g clip-path="url(#${uid}-shoulders)"${attrs('tuckInk')}>` +
        `${scarf ? copy('scarf') : ''}${copy('head')}</g></mask>`);
      // Seated, the arms hang in front of the scarf, so the mask would hide nothing; and a mask costs every frame, most
      // of all in Safari, so the arms take it only once the friend has risen (mount toggles it). Its ink fades in as
      // the friend rises (tuckInk), so that an arm crossing a bib slides under it rather than vanishing at once.
      const mask = `url(#${uid}-tuck)`;
      armsFront = `<g data-pf="tuck" data-pf-mask="${mask}"${st.state.tucked ? ` mask="${mask}"` : ''}>${limbs.edgesUnder}${limbs.under}</g>`;
    }
    return g('upper', limbs.behind + body.body + limbs.feet + limbs.beside + scarf + head + limbs.edgesOver + armsFront + limbs.paws + limbs.over);
  }

  // Tail (optional, drawn behind the body): the plume, then a tip marking (tail.tip) from `at` of its length to the end,
  // bent with the plume and clipped to it, whose edge is the house's: a row of `n` tufts `len` long pointing back toward
  // the base, `span` degrees either side of it. Its `fluff` replaces that row outright.
  function drawTail(ctx) {
    const { spec, seed, g, fill, clipUrl, extraShape, cue } = ctx;
    if (!spec.tail) return '';
    // A free turn may draw it otherwise (turn.tailShape: straightened as it turns edge-on).
    const tl = ctx.turn && ctx.turn.free ? ctx.turn.tailShape(tailFor(spec)) : tailFor(spec), d = pathD(tailNodes(tl, seed('tail'))), clip = clipUrl('tail', d);
    let tip = '';
    if (tl.tip) {
      const k = tl.tip, s = k.span ?? 40;
      tip = fill(pathD(tailNodes(tl, seed('tail/tip'), {
        cx: 0, cy: -tl.length, rx: tl.width, ry: tl.length * (1 - (k.at ?? 0.7)),
        fluff: k.fluff || [{ from: 90 - s, to: 90 + s, n: k.n ?? 3, len: k.len ?? 18, depth: 0.02, b1: 18, b2: 12, jit: 0.2 }],
      })), k.color || 'tailTip');
    }
    // Extras on 'tail' are drawn in the tail's straight local space. Fluffy extras bend
    // with the tail; the rest (raw nodes, stars, paths, ellipses) stay rigid and ride
    // along: each is moved to where the bent tail puts its center (cx, cy, or the mean
    // of its nodes; each of its polys separately) and turned with the spine at that point.
    const tx = under => (spec.extras || []).map((x, i) => {
      if (x.on !== 'tail' || !!x.under !== under) return '';
      let s;
      if (x.polys) s = x.polys.map(p => `<g transform="${tailRide(tl, p[0], p[1])}">${fill(pathD(polyNodes(p, x)), x.fill)}</g>`).join('');
      else if (x.nodes || x.tips || x.d || x.kind === 'ellipse') {
        const pts = x.nodes && x.cx === undefined ? shapeNodes(x) : null;
        const cx = pts ? pts.reduce((a, p) => a + p.x, 0) / pts.length : x.cx || 0;
        const cy = pts ? pts.reduce((a, p) => a + p.y, 0) / pts.length : x.cy || 0;
        s = `<g transform="${tailRide(tl, cx, cy)}">${extraShape(x, i, 'tail')}</g>`;
      } else s = fill(pathD(tailNodes(tl, seed(`tail/extra${i}`), x)), x.fill);
      return cue(x, x.clip ? `<g clip-path="${clip}">${s}</g>` : s);
    }).join('');
    return g('tail', tx(true) + fill(d, tl.color || roleOr(spec, 'tail', 'fur')) + (tip && `<g clip-path="${clip}">${tip}</g>`) + tx(false), 'tailPart');
  }

  // The sheet: the figure seen through the view's camera, the props on the ground, the pencil and the paper.
  function drawSheet(ctx, opts, figure) {
    const { spec, uid, view, P, g, extras, defs, turn } = ctx;
    // opts.bg: false draws no background, so that the pencil shows the page's paper. 'page' does the same, and adds a
    // sheet of paper cut to the outline (paperSheet, class pf-cutout) that a page shows only where its own paper
    // cannot show through: on the kit's dark sheet and in forced colors, where CUTOUT_STYLE also cuts it a pencil's
    // width wider. Any other value is a background, laid under a drawing that always has the sheet.
    const onPage = opts.bg === 'page';
    if (onPage && opts.injectStyle !== false) addCutoutStyle();
    const bg = opts.bg === false || onPage ? null : opts.bg || view.bg || P.bg;
    const size = opts.fluid ? '' : ` width="${num(view.w)}" height="${num(view.h)}"`;
    const cam = `translate(${num(view.x)} ${num(view.y)}) rotate(${view.rotate || 0}) scale(${num(view.scale * 1000) / 1000})`;
    // opts.pencil: false draws the flat shapes alone, for an icon too small to hold the texture or
    // for matching a flat reference picture.
    // Extras on 'ground' stand on the ground in front of the friend, in head space but outside its
    // pose: a prop it has put down stays where it is while the friend hops, squashes or moves. They drop with the
    // ground under a taller body (bodyHeight). A friend turned away from the viewer (TURN) is its own mirror image,
    // and the props in front of it lie behind it.
    const props = extras('ground', null, false), drop = bodyHeight(spec).drop, back = !!(turn && turn.back), behind = back || !!(turn && turn.free && turn.propsBehind);
    const ground = drop && props ? `<g transform="translate(0 ${num(drop)})">${props}</g>` : props, onGround = ground && g('ground', ground);
    const root = g('root', back ? `<g transform="scale(-1 1)">${figure}</g>` : figure);
    const sheet = opts.pencil !== false && (bg || onPage);
    const figured = behind ? onGround + root : root + onGround;
    let drawing = `<g id="${uid}-drawing" transform="${cam}">${sheet ? cuttable(figured) : figured}</g>`;
    if (opts.pencil !== false) {
      defs.push(pencilMask(`${uid}-pencil`, view));
      drawing = (sheet ? paperSheet(`${uid}-drawing`, onPage && 'pf-cutout') : '') + penciled(`${uid}-pencil`, drawing);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${num(view.w)} ${num(view.h)}"${size} data-pf-uid="${uid}">` +
      `<defs>${defs.join('')}</defs>` +
      (bg ? `<rect width="100%" height="100%" fill="${bg}"/>` : '') + drawing + '</svg>';
  }

  // ------------------------------------------------------------------ Mount

  function mount(el, specOrName, opts = {}) {
    const spec = resolve(specOrName);
    // A rig mounted where another was replaces it, and the drawing it replaces is watched no more.
    if (textureWatch) el.querySelectorAll('svg[data-pf-uid]').forEach(old => watched.has(old) && unwatch(old));
    el.innerHTML = render(spec, { fluid: true, ...opts });
    const svg = el.querySelector('svg'), uid = svg.getAttribute('data-pf-uid');
    const texture = svg.querySelector('image[data-pf-texture]'), view = resolveView(spec, opts.view, opts.size);
    // opts.bitmap: false keeps the texture as it is drawn in a still, for a page that must come out the
    // same every time, such as a film.
    const bitmap = !!textureWatch && opts.bitmap !== false;
    if (textureWatch) forgetRemoved();
    if (bitmap) watch(svg);
    let drawing = indexDrawing(svg), pose = { ...(opts.pose || {}) }, destroyed = false;
    const parts = { ...drawing.parts };  // Stable object exposed as rig.parts; synced in place when turning.
    // A free turn (turnFor) has no quarter to keep: every pose of one is drawn afresh ('free').
    const facingOf = p => { const t = turnFor(spec, layered(POSE, p)); return t && t.free ? 'free' : t ? t.quarter : 0; };
    const posed = () => layered(view.pose, pose);
    let currentQuarter = facingOf(posed());
    // Each quarter turn the rig has visited keeps its detached DOM nodes and indexed drawing so turning back
    // swaps nodes in place without reparsing SVG or re-querying the DOM. Invalidated if TURN or BODY.height changes.
    const quarters = new Map();
    quarters.set(currentQuarter, {
      turn: currentQuarter === 'free' ? null : turnOf(spec, currentQuarter), rev: turnRev, fragment: null,
      mask: texture ? texture.parentNode : null, drawing,
    });
    const syncParts = nextParts => {
      for (const name of Object.keys(parts)) delete parts[name];
      Object.assign(parts, nextParts);
    };
    const turnTo = nextQuarter => {
      const outgoing = quarters.get(currentQuarter);
      if (outgoing) {
        const fragment = document.createDocumentFragment();
        fragment.append(...svg.childNodes);
        outgoing.fragment = fragment;
      }
      const nextTurn = nextQuarter === 'free' ? null : turnOf(spec, nextQuarter), cached = quarters.get(nextQuarter);
      if (nextQuarter !== 'free' && cached && cached.turn === nextTurn && cached.rev === turnRev && cached.fragment) {
        if (texture && cached.mask) cached.mask.replaceChildren(texture);
        svg.replaceChildren(cached.fragment);
        cached.fragment = null;
        drawing = cached.drawing;
        syncParts(drawing.parts);
        redraw(drawing, poseState(spec, posed()));
      } else {
        const fresh = document.createElement('div');
        fresh.innerHTML = render(spec, { fluid: true, ...opts, pose, uid });
        const next = fresh.querySelector('svg'), image = next.querySelector('image[data-pf-texture]');
        const nextMask = image ? image.parentNode : null;
        if (texture && image) image.replaceWith(texture);
        svg.replaceChildren(...next.childNodes);
        drawing = indexDrawing(svg);
        syncParts(drawing.parts);
        quarters.set(nextQuarter, { turn: nextTurn, rev: turnRev, fragment: null, mask: nextMask, drawing });
      }
      currentQuarter = nextQuarter;
    };
    const rig = {
      el, svg, spec, parts, view,
      get pose() { return pose; },
      get destroyed() { return destroyed; },
      setPose(next, replace = false) {
        if (destroyed) return rig;
        const facing = facingOf(posed());
        pose = replace ? { ...next } : { ...pose, ...next };
        const nextFacing = facingOf(posed());
        if (nextFacing !== facing || nextFacing === 'free') turnTo(nextFacing);
        else redraw(drawing, poseState(spec, posed()));
        return rig;
      },
      // Shows a variant of the pencil texture (0 is a still's). A boiling page cycles through
      // PENCIL.variants of them a few times a second, as hand-drawn animation does.
      setTexture(variant) {
        if (destroyed) return rig;
        if (texture) setTextureVariant(texture, variant, bitmap);
        return rig;
      },
      // Stops watching the rig, releases its bitmap reference and cached quarter views, and removes its SVG.
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (textureWatch && watched.has(svg)) unwatch(svg);
        else if (texture) {
          const state = textureStates.get(texture);
          if (state) state.destroyed = true;
          releaseBitmapUrl(texture);
        }
        quarters.clear();
        if (svg.parentNode === el) svg.remove();
      },
    };
    return rig;
  }

  // What a pose changes in a mounted drawing, each with what it was last given, so that a pose writes only what
  // changes: a browser restyles, and may repaint, for every write. The parts (data-pf) take a transform and an
  // opacity; the toggles (data-pf-when, data-pf-show) are shown or hidden; and the outlines that a pose redraws (the
  // limbs and their bands, data-pf-d) take a path.
  function indexDrawing(svg) {
    const parts = {}, copies = {}, placed = {}, faded = {}, outlines = {}, drawn = {};
    // A name drawn more than once (an arm's paw and the paw of its shaded copy) takes the same transform and opacity
    // everywhere; rig.parts holds the first, and copies all of them.
    svg.querySelectorAll('[data-pf]').forEach(n => {
      const name = n.getAttribute('data-pf');
      (copies[name] = copies[name] || []).push(n);
      if (parts[name]) return;
      parts[name] = n;
      placed[name] = n.getAttribute('transform');
      faded[name] = n.getAttribute('opacity');
    });
    const toggle = (n, shownBy) => ({ n, shownBy, shown: !n.hasAttribute('display') });
    const toggles = [
      ...[...svg.querySelectorAll('[data-pf-when]')].map(n => {
        const [key, val] = n.getAttribute('data-pf-when').split('=');
        return toggle(n, st => st.state[key] === val);
      }),
      ...[...svg.querySelectorAll('[data-pf-show]')].map(n => {
        const name = n.getAttribute('data-pf-show');
        return toggle(n, st => st.state.show.has(name));
      }),
    ];
    svg.querySelectorAll('[data-pf-d]').forEach(n => {
      const name = n.getAttribute('data-pf-d');
      (outlines[name] = outlines[name] || []).push(n);
      drawn[name] = n.getAttribute('d');
    });
    // The elements that point at a part only in some states (data-pf-link; see render's link).
    const links = [...svg.querySelectorAll('[data-pf-link]')].map(n => {
      const [key, val] = n.getAttribute('data-pf-link').split('=');
      return { n, href: n.getAttribute('data-pf-href'), on: st => String(st.state[key]) === val, linked: n.hasAttribute('href') };
    });
    return { parts, copies, placed, faded, toggles, outlines, drawn, links };
  }

  // Gives a mounted drawing the state of a new pose (poseState), as a fresh render of that pose would draw it.
  function redraw({ parts, copies, placed, faded, toggles, outlines, drawn, links }, st) {
    for (const k in st.transform) {
      const value = st.transform[k] || null;  // An empty transform is left out, as a render leaves it out (attrs).
      if (!parts[k] || placed[k] === value) continue;
      placed[k] = value;
      for (const n of copies[k]) {
        if (value === null) n.removeAttribute('transform');
        else n.setAttribute('transform', value);
      }
    }
    for (const k in st.opacity) {
      if (!parts[k] || faded[k] === st.opacity[k]) continue;
      faded[k] = st.opacity[k];
      for (const n of copies[k]) n.setAttribute('opacity', faded[k]);
    }
    for (const t of toggles) {
      const shown = t.shownBy(st);
      if (shown === t.shown) continue;
      if ((t.shown = shown)) t.n.removeAttribute('display');
      else t.n.setAttribute('display', 'none');
    }
    for (const k in st.paths) {
      if (!outlines[k] || drawn[k] === st.paths[k]) continue;
      drawn[k] = st.paths[k];
      for (const n of outlines[k]) n.setAttribute('d', drawn[k]);
    }
    for (const l of links) {
      const on = l.on(st);
      if (on === l.linked) continue;
      if ((l.linked = on)) l.n.setAttribute('href', l.href);
      else l.n.removeAttribute('href');
    }
    if (parts.tuck && st.state.tucked !== parts.tuck.hasAttribute('mask')) {
      if (st.state.tucked) parts.tuck.setAttribute('mask', parts.tuck.getAttribute('data-pf-mask'));
      else parts.tuck.removeAttribute('mask');
    }
    restackArms(parts, st.state);
  }

  // Puts each arm and its paw where a render would draw them (drawLimbs), in the order the state gives (arms): an arm
  // hung behind or beside the body (armSlots), or one that `over` names, followed by its paw; and if `over` names both,
  // both arms and then both paws.
  function restackArms(parts, { over, behind, beside, arms }) {
    const slot = parts.armsOver, paws = arms.map(n => parts[`paw${n.slice(-1)}`]);
    if (slot && arms.every(n => over.has(n) && !behind.has(n) && !beside.has(n) && parts[n]) && paws.every(Boolean)) {
      const order = [...arms.map(n => parts[n]), ...paws];
      if (order.some((n, i) => slot.children[i] !== n)) for (const n of order) slot.appendChild(n);
      return;
    }
    for (const name of arms) {
      const S = name.slice(-1), arm = parts[name], paw = parts[`paw${S}`], first = name === arms[0];
      if (!arm || !paw) continue;
      const at = behind.has(name) ? 'armsBehind' : beside.has(name) ? 'armsBeside' : over.has(name) ? 'armsOver' : 'armsUnder';
      const whole = at !== 'armsUnder', slot = parts[at], pawSlot = whole ? slot : parts.pawsUnder;
      if (arm.parentNode !== slot) slot.insertBefore(arm, first ? slot.firstChild : null);
      const before = whole ? arm.nextSibling : first ? pawSlot.firstChild : null;
      if (paw.parentNode !== pawSlot || (whole && before !== paw)) pawSlot.insertBefore(paw, before);
    }
  }

  return {
    VERSION, POSE, DEPTH,
    define, get: resolve, find, list: () => [...registry.keys()], merge, check, ANATOMY,
    render, mount, poseState, resolveView, standingView, groundOf, STANDING_BOX, standFor, standLift, riseOf, freeSide, neckOf, stretchOf, STAND_DEFAULT, STAND_FIT, ONIGIRI, BODY, SQUASH,
    RISE, TURN, quarterOf, turnFor,
    // The hook by which lib/fwiends/src/turnaround.js draws a friend turned through any angle (turnFor), and the parts
    // of the core it draws one with.
    free: {
      install(make) { freeTurn = make || null; bumpTurn(); },
      core: { turnOf, turnedFigure, extraPlane, turnGroupOf, HIDDEN, LAYER_PLANES, earsOf, eyesOf, tailFor, reachAt, extentOf, bodyHeight, stands, spinCentre, isMop },
    },
    shapes: { pathD, fluffy, star, polyNodes, earNodes, tailNodes, tailBend, shapeNodes, shapeD, ellipse, ellPoint, ellAngle, limbArc, limbNodes, bendFor, outlineOf, reachAt, ellipseD },
    rng, hash, SHADE, shadeOf,
    // The pencil, for drawing props in the characters' texture and for redrawing it (lib/fwiends/film/scene.js).
    pencil: { settings: PENCIL, cutoutStyle: CUTOUT_STYLE, texture: pencilTexture, svg: pencilSVG, bitmap: pencilBitmap, clear: clearBitmaps, boilStep, variantAt },
    // The palette a render uses: the spec's colors plus the house shades that the spec refers to.
    palette: paletteOf,
  };
});
