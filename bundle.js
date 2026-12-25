/* Every script of the pages in one file, so that a phone asks once: python3 tools/render.py bundle writes it, and nobody edits it. */

// lib/style/site/graphite.js
/* The graphite filter, which gives a pencil line its grain and a slight wobble (STYLE.md §3): a fine
   noise cuts the stroke into specks, as graphite catches on the paper's tooth, and a coarse one bends
   it by up to 1.5px. The kit puts it over the title, the ground line and the arrow
   (filter: url(#graphite)). A browser finds that filter only in the page itself, so this script
   writes it there, out of the flow by a class of notebook.css, since a strict content security policy
   refuses an inline style. Load it first in the body, before anything is painted:

     <body>
     <script src="lib/style/site/graphite.js"></script>

   Without JavaScript the lines are drawn without their grain. */
(function () {
  'use strict';
  const FILTER = '<svg class="graphite-filter" width="0" height="0" aria-hidden="true">' +
    '<filter id="graphite" x="-2%" y="-20%" width="104%" height="140%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.1" result="grain"/>' +
    '<feComposite in="SourceGraphic" in2="grain" operator="in" result="g"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="1" seed="2" result="w"/>' +
    '<feDisplacementMap in="g" in2="w" scale="1.5" xChannelSelector="R" yChannelSelector="G"/>' +
    '</filter></svg>';
  if (document.getElementById('graphite')) return;
  (document.body || document.documentElement).insertAdjacentHTML('afterbegin', FILTER);
})();

// lib/fwiends/src/color.js
/*
 * Colors: the palette of a friend and the one shade each color may take.
 *
 * A shade is one perceptual step in OKLCH (darker, slightly richer), a little longer for dark colors,
 * whose steps are lost beside bright paper. There is no second step: asking for the shade of a shade
 * is an error.
 */
(function (PF) {
  'use strict';

  const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

  function toOklch(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [L, Math.hypot(A, B), Math.atan2(B, A)];
  }

  function toHex([L, C, h]) {
    const channels = (chroma) => {
      const A = chroma * Math.cos(h), B = chroma * Math.sin(h);
      const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
      const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
      const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
      return [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
      ];
    };
    // A color outside sRGB gives up chroma, never hue or lightness.
    let rgb = channels(C);
    for (let c = C; c > 0 && rgb.some((v) => v < -1e-4 || v > 1.0001); c -= 0.004) rgb = channels(c);
    return '#' + rgb.map((v) => Math.round(255 * toGamma(Math.min(1, Math.max(0, v)))).toString(16).padStart(2, '0')).join('');
  }

  const STEP = { light: 0.075, dark: 0.22, below: 0.55, chroma: 1.12, tint: 0.009 };

  /** The one shade of a color. A pure gray leans to violet, as a shadow on paper does. */
  function shadeOf(hex) {
    const [L, C, h] = toOklch(hex);
    const light = STEP.light + STEP.dark * Math.max(0, STEP.below - L);
    return toHex([L - light, C * STEP.chroma + STEP.tint, C < 0.004 ? -1.05 : h]);
  }

  /**
   * A color lookup for one friend: a palette name, `<name>Shade` for its shade, or a hex value from
   * the library itself (mouths and marks).
   */
  function inks(palette) {
    const cache = {};
    return function ink(name) {
      if (name[0] === '#') return name;
      if (cache[name]) return cache[name];
      let hex = palette[name];
      if (!hex && name.endsWith('Shade')) {
        const base = palette[name.slice(0, -5)];
        if (base) hex = shadeOf(base);
      }
      if (!hex) throw new Error(`no color named "${name}" in the palette`);
      return (cache[name] = hex);
    };
  }

  const lightnessOf = (hex) => toOklch(hex)[0];
  Object.assign(PF, { shadeOf, inks, lightnessOf, toOklch, toHex });
})(globalThis.PhyFriends = globalThis.PhyFriends || {});

// lib/fwiends/src/space.js
/*
 * Space: vectors, rotations and frames.
 *
 * Head space, used everywhere: the origin is between the eyes, x runs to the viewer's right, y runs
 * down and z runs towards the viewer, for a friend facing us. One unit is about 1/160 of a head.
 * A frame is a rotation (three rows) and an offset; the picture is the first two coordinates.
 */
(function (PF) {
  'use strict';

  const RAD = Math.PI / 180;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const smooth = (lo, hi, v) => { const t = clamp((v - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t); };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /** The list of what `make` gives for 0, 1, 2 and on, `n` of them. Array.from does the same, several times as slowly. */
  const times = (n, make) => { const out = []; for (let i = 0; i < n; i++) out.push(make(i)); return out; };
  const unit = (a) => { const n = Math.sqrt(dot(a, a)) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };

  /** Degrees. Yaw > 0 turns the face to the viewer's right, pitch > 0 lifts it, roll > 0 tips it clockwise. */
  function rotation({ yaw = 0, pitch = 0, roll = 0 } = {}) {
    const { cos, sin } = Math, cy = cos(yaw * RAD), sy = sin(yaw * RAD), cp = cos(pitch * RAD), sp = sin(pitch * RAD), cr = cos(roll * RAD), sr = sin(roll * RAD);
    const turned = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]];
    const lifted = [turned[0], add([0, cp, 0], turned[2], -sp), add([0, sp, 0], turned[2], cp)];
    return [
      add([cr * lifted[0][0], cr * lifted[0][1], cr * lifted[0][2]], lifted[1], -sr),
      add([sr * lifted[0][0], sr * lifted[0][1], sr * lifted[0][2]], lifted[1], cr),
      lifted[2],
    ];
  }

  /*
   * Quaternions [w, x, y, z]: an orientation with no poles, for a friend that tumbles. `from` takes the same
   * angles as a pose; `mul(a, b)` is b, then a; `about` turns about an axis of the page.
   */
  const quat = {
    about(axis, degrees) { const h = degrees * RAD / 2, n = unit(axis), s = Math.sin(h); return [Math.cos(h), n[0] * s, n[1] * s, n[2] * s]; },
    mul: ([a, b, c, d], [w, x, y, z]) => [a * w - b * x - c * y - d * z, a * x + b * w + c * z - d * y, a * y - b * z + c * w + d * x, a * z + b * y - c * x + d * w],
    from: ({ yaw = 0, pitch = 0, roll = 0 }) => quat.mul(quat.about([0, 0, 1], roll), quat.mul(quat.about([1, 0, 0], pitch), quat.about([0, 1, 0], yaw))),
    back: ([w, x, y, z]) => [w, -x, -y, -z],
    /** The shorter way from a to b. */
    slerp(a, b, t) {
      let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
      const sign = d < 0 ? -1 : 1;
      d = Math.min(1, d * sign);
      const angle = Math.acos(d), s = Math.sin(angle);
      const [j, k] = s < 1e-4 ? [1 - t, t] : [Math.sin((1 - t) * angle) / s, Math.sin(t * angle) / s];
      return a.map((v, i) => v * j + b[i] * k * sign);
    },
    /** The rotation as an axis times its angle in degrees, between -180 and 180. */
    log(q) {
      const [w, ...v] = q[0] < 0 ? q.map((x) => -x) : q, s = Math.hypot(...v);
      return v.map((x) => (s < 1e-9 ? 0 : x / s * 2 * Math.atan2(s, w) / RAD));
    },
    /**
     * What a hand that goes `dx` to the right and `dy` down the page makes of an orientation, `by` degrees to a unit of that: it turns about an
     * axis that lies in the page, as a ball does under a palm. So it goes on over a pole, and every way turns it as far there as anywhere else.
     */
    dragged(q, dx, dy, by = 1) {
      const far = Math.hypot(dx, dy) * by, to = far ? quat.mul(quat.about([-dy, dx, 0], far), q) : q, size = Math.hypot(...to);
      return to.map((v) => v / size);
    },
    rows([w, x, y, z]) {
      return [
        [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
        [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
        [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
      ];
    },
  };

  const turn = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
  const unturn = (m, v) => [0, 1, 2].map((i) => m[0][i] * v[0] + m[1][i] * v[1] + m[2][i] * v[2]);

  class Frame {
    constructor(m = rotation(), t = [0, 0, 0]) { this.m = m; this.t = t; }
    at(p) { const { m, t } = this, a = m[0], b = m[1], c = m[2], x = p[0], y = p[1], z = p[2]; return [a[0] * x + a[1] * y + a[2] * z + t[0], b[0] * x + b[1] * y + b[2] * z + t[1], c[0] * x + c[1] * y + c[2] * z + t[2]]; }
    /** The point of this frame that lies at a point of the picture: the inverse of `at`. */
    of(p) { return unturn(this.m, add(p, this.t, -1)); }
    /** The direction towards the viewer, in this frame's own coordinates. */
    get view() { return this.m[2]; }
    /** A child frame turned by `angles` (or a quaternion) about `pivot` (a point in this frame) and then moved by `shift`. */
    child(angles, pivot = [0, 0, 0], shift = [0, 0, 0]) {
      const r = Array.isArray(angles) ? quat.rows(angles) : rotation(angles);
      const m = this.m.map((row) => unturn(r, row));
      const back = turn(r, pivot);
      return new Frame(m, this.at([0, 1, 2].map((i) => pivot[i] - back[i] + shift[i])));
    }
  }

  Object.assign(PF, { space: { RAD, clamp, mix, mix3, smooth, add, dot, cross, unit, times, rotation, quat, turn, unturn, Frame } });
})(globalThis.PhyFriends = globalThis.PhyFriends || {});

// lib/fwiends/src/contour.js
/*
 * Contours: closed outlines in the plane, as dense lists of points, and their SVG path data.
 *
 * Specs name a shape and its size; the shapes are few and rounded. Free outlines are splines through
 * a handful of points, where a third element of 1 marks a sharp corner.
 */
(function (PF) {
  'use strict';
  const { mix, RAD, times } = PF.space;
  const STEP = 3; // Units between the points of an outline.

  const around = (n, f) => times(n, (i) => f((i / n) * 2 * Math.PI));
  const line = (a, b) => {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP));
    return times(n, (i) => [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)]);
  };
  const quad = (a, c, b, step = STEP) => {
    const n = Math.max(3, Math.round((Math.hypot(c[0] - a[0], c[1] - a[1]) + Math.hypot(b[0] - c[0], b[1] - c[1])) / step));
    return times(n, (i) => {
      const t = i / n, u = 1 - t;
      return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
    });
  };

  /** A closed (or open) spline through points [x, y, corner?]. */
  function spline(points, open = false) {
    const n = points.length, out = [];
    const tangent = (i, from, to) => {
      if (points[i][2] || (open && (i === 0 || i === n - 1))) return [(to[0] - from[0]) * 0.6, (to[1] - from[1]) * 0.6];
      const a = points[(i + n - 1) % n], b = points[(i + 1) % n];
      return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
    };
    for (let i = 0; i < (open ? n - 1 : n); i++) {
      const a = points[i], b = points[(i + 1) % n];
      const p = tangent(i, a, b), q = tangent((i + 1) % n, a, b);
      const steps = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP));
      if (a[2]) out.push([a[0], a[1]]); // Twice, which keeps a corner sharp in closedPath.
      for (let k = 0; k < steps; k++) {
        const t = k / steps, t2 = t * t, t3 = t2 * t;
        const [h1, h2, h3, h4] = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2];
        out.push([h1 * a[0] + h2 * p[0] + h3 * b[0] + h4 * q[0], h1 * a[1] + h2 * p[1] + h3 * b[1] + h4 * q[1]]);
      }
    }
    if (open) out.push(points[n - 1].slice(0, 2));
    return out;
  }

  const polygon = (corners) => corners.flatMap((p, i) => line(p, corners[(i + 1) % corners.length]));

  /** Every shape takes [width, height] and is centered on the origin. */
  const SHAPES = {
    oval: ([w, h]) => around(Math.max(14, Math.round((w + h) / 2)), (a) => [(w / 2) * Math.cos(a), (h / 2) * Math.sin(a)]),
    pill: ([w, h]) => {
      const r = w / 2, s = Math.max(0, h / 2 - r);
      const cap = (sign) => times(9, (i) => {
        const a = (i / 8) * Math.PI + (sign > 0 ? 0 : Math.PI);
        return [r * Math.cos(a), sign * s + r * Math.sin(a)];
      });
      return [...cap(1), ...line([-r, s], [-r, -s]), ...cap(-1), ...line([r, -s], [r, s])];
    },
    diamond: ([w, h]) => polygon([[0, -h / 2], [w / 2, 0], [0, h / 2], [-w / 2, 0]]),
    square: ([w, h]) => polygon([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]),
    triangle: ([w, h]) => polygon([[0, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]),
    // A drop: pointed at the top, round below.
    drop: ([w, h]) => spline([[0, -h / 2, 1], [w * 0.36, 0], [w * 0.42, h * 0.28], [0, h / 2], [-w * 0.42, h * 0.28], [-w * 0.36, 0]]),
    // A leaf: pointed at both ends, along y.
    leaf: ([w, h]) => [...quad([0, -h / 2], [w, 0], [0, h / 2]), ...quad([0, h / 2], [-w, 0], [0, -h / 2])],
    // A stripe that starts wide at the left and runs to a point at the right, bowed upwards.
    stripe: ([w, h]) => [...quad([-w / 2, -h / 2], [0, -h * 0.62], [w / 2, 0]), ...quad([w / 2, 0], [0, h * 0.18], [-w / 2, h / 2]), ...line([-w / 2, h / 2], [-w / 2, -h / 2])],
    crescent: ([w, h]) => [...quad([-w / 2, -h / 2], [0, h * 0.9], [w / 2, -h / 2]), ...quad([w / 2, -h / 2], [0, h * 0.1], [-w / 2, -h / 2])],
    star: ([w, h]) => spline(around(10, (a) => a).map((a, i) => {
      const r = i % 2 ? 0.52 : 1;
      return [(w / 2) * r * Math.sin(a), (-h / 2) * r * Math.cos(a), i % 2 ? 0 : 1];
    })),
    heart: ([w, h]) => spline([[0, h / 2, 1], [w * 0.46, -h * 0.02], [w * 0.3, -h * 0.46], [0, -h * 0.2, 1], [-w * 0.3, -h * 0.46], [-w * 0.46, -h * 0.02]]),
  };

  /**
   * The outline a mark describes, about its own center: a named shape, `points` (a free outline), or
   * `half` (its right half from top to bottom, mirrored about x = 0).
   */
  function outline(mark) {
    let points;
    if (mark.points) points = spline(mark.points);
    else if (mark.half) {
      const left = mark.half.filter((p) => p[0] > 0.01).map(([x, y, c]) => [-x, y, c]).reverse();
      points = spline([...mark.half, ...left]);
    } else {
      const shape = SHAPES[mark.shape || 'oval'];
      if (!shape) throw new Error(`no shape named "${mark.shape}"`);
      points = shape(mark.size);
    }
    const tilt = (mark.tilt || 0) * RAD, [x, y] = mark.at || [0, 0], c = Math.cos(tilt), s = Math.sin(tilt);
    return points.map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
  }

  const flipped = (points) => points.map(([x, y]) => [-x, y]).reverse();

  /** Whether a point lies inside a closed polygon. */
  function inside(polygon, [x, y]) {
    let hit = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const a = polygon[i], b = polygon[j];
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }

  /** The convex hull of points, always wound the same way. */
  function hull(points) {
    const sorted = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const chain = (list) => {
      const out = [];
      for (const p of list) {
        while (out.length > 1) {
          const a = out[out.length - 2], b = out[out.length - 1];
          if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 1e-6) break;
          out.pop();
        }
        out.push(p);
      }
      out.pop();
      return out;
    };
    return [...chain(sorted), ...chain(sorted.reverse())];
  }

  // ---- SVG path data

  const n1 = (v) => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };
  const TENTHS = []; // The text of every number met so far: writing them out was the costliest part of a figure.
  const text = (tenths) => (TENTHS[tenths < 0 ? -2 * tenths - 1 : 2 * tenths] ??= String(tenths / 10 || 0));
  const xy = (x, y) => (y < 0 ? text(x) + text(y) : `${text(x)} ${text(y)}`); // A minus sign parts two numbers by itself.
  const pt = (p) => xy(Math.round(p[0] * 10), Math.round(p[1] * 10));

  /**
   * The points of a dense closed outline without which it would be drawn another way: along a gentle curve one in a few
   * does, and nothing dropped lies further than `SLACK` from the line that takes its place. The points next to a corner
   * stay, since they say how closely the pencil goes round it. A sharp corner is a point given twice, and keeps both.
   */
  const SLACK = 0.08, FAR = 24; // Units, and the longest step from one point to the next.
  const cut = (a, p, b) => { const x = a[0] + b[0] - 2 * p[0], y = a[1] + b[1] - 2 * p[1]; return Math.sqrt(x * x + y * y) / 8; }; // How far from a corner `p` the pencil passes, between points `a` and `b`.
  function thinned(points) {
    const n = points.length, out = [points[0]];
    for (let from = 0, i = 1; i < n; i++) {
      const p = points[i], a = points[from], b = points[(i + 1) % n], after = points[(i + 2) % n], x = b[0] - a[0], y = b[1] - a[1], long = Math.sqrt(x * x + y * y);
      let keep = i === n - 1 || long > FAR || long < 1e-3 || cut(a, b, after) > cut(p, b, after) + SLACK
        || cut(out.length > 1 ? out[out.length - 2] : points[n - 1], a, b) > cut(points[(from + n - 1) % n], a, points[from + 1]) + SLACK;
      for (let k = from + 1; k <= i && !keep; k++) {
        const u = points[k][0] - a[0], v = points[k][1] - a[1], along = u * x + v * y;
        keep = Math.abs(u * y - v * x) > SLACK * long || along < 1e-6 || along > long * long - 1e-6;
      }
      if (keep) { out.push(points[i]); from = i; }
    }
    return out;
  }

  const STRETCH = 6; // Points in a stretch of an outline.
  /**
   * A closed path through the midpoints of a dense outline, which rounds each corner slightly, as a pencil does. Only the
   * midpoints are written (T), since each corner is the last one's reflection in the midpoint between them; each is
   * rounded to tenths from the corner as it will be read, so that no error adds up. The same line is also added to
   * `stretches`, where they are asked for, a few points at a time, as { d, box }.
   */
  function closedPath(outline, stretches = null) {
    if (outline.length < 3) return '';
    const points = thinned(outline), n = points.length, first = points[0], end = points[n - 1];
    let cx = Math.round(first[0] * 10), cy = Math.round(first[1] * 10), x = Math.round((end[0] + first[0]) * 5), y = Math.round((end[1] + first[1]) * 5);
    const x0 = x, y0 = y;
    let from = `M${xy(x, y)}Q${xy(cx, cy)} `, d = from, line = '';
    for (let i = 0, a = 0; i < n; i++) {
      const q = points[i + 1];
      if (q) { x = Math.round((cx + q[0] * 10) / 2); y = Math.round((cy + q[1] * 10) / 2); } else { x = x0; y = y0; }
      const to = xy(x, y);
      line = i > a ? `${line}T${to}` : to;
      cx = 2 * x - cx; cy = 2 * y - cy;
      if (q && i - a < STRETCH - 1) continue;
      d += a ? `T${line}` : line;
      stretches?.push({ d: from + line, box: boxOf(points, a ? a - 1 : n - 1, i + 1) });
      from = `M${to}Q${xy(cx, cy)} `; a = i + 1;
    }
    return `${d}Z`;
  }

  /** The box round points `from` to `to` of a closed outline, as [left, top, right, bottom]. */
  function boxOf(points, from = 0, to = points.length - 1) {
    const n = points.length, box = [1e9, 1e9, -1e9, -1e9];
    for (let i = from > to ? from - n : from; i <= to; i++) {
      const p = points[(i + n) % n], x = p[0], y = p[1];
      if (x < box[0]) box[0] = x;
      if (y < box[1]) box[1] = y;
      if (x > box[2]) box[2] = x;
      if (y > box[3]) box[3] = y;
    }
    return box;
  }

  const openPath = (points) => (points.length < 2 ? '' : `M${points.map(pt).join('L')}`);

  PF.contour = { STEP, SHAPES, outline, flipped, spline, quad, line, inside, hull, boxOf, thinned, closedPath, openPath, n1, pt };
})(globalThis.PhyFriends);

// lib/fwiends/src/ball.js
/*
 * Balls: the soft solids a friend is made of, and the colored regions that live on their surface.
 *
 * A ball is an ellipsoid with, on a head, cheeks, a jaw and a muzzle of its own, or a whole lower part: a second
 * ellipsoid grown together with the first, so that the face is two solids that meet at a bend. Everything painted on it
 * (a face mask, a stripe, hair, a hem) is a region of its surface, so a turn is one projection:
 * nothing is ever mirrored or redrawn, and what goes behind the horizon is cut there. The horizon of an
 * ellipsoid is a great circle; that of a sculpted head, whose snout stands out past it, is searched for.
 */
(function (PF) {
  'use strict';
  const { RAD, clamp, mix, mix3, smooth, add, dot, cross, unit, times } = PF.space;
  const { hull, inside, outline, flipped, spline, quad } = PF.contour;
  const HORIZON_STEP = 7 * RAD;
  const LON_UNITS = 1.4; // Units of outline per degree of longitude, for even sampling.
  const CHEEK = 0.42; // The height of the widest part of a face, as a share of the radius below the middle.
  const SNOUT = { out: 0.06, w: 0.32, h: 0.26, y: 0.36, blunt: 0 }; // What a `muzzle` given as an object leaves out.
  const LOWER = { out: 1.12, w: 0.7, h: 0.3, y: 0.5, k: 0.1, tuck: 0.06, chin: 1.6 }; // What a `lower` leaves out.
  const RIM_STEPS = 96, RIM_FROM = 40 * RAD, RIM_BY = 10 * RAD; // Where the horizon of a sculpted head is looked for,
  const RIM_AT = times(12, (i) => [Math.sin(RIM_FROM + i * RIM_BY), Math.cos(RIM_FROM + i * RIM_BY)]);
  const HANGS = 0.45; // How far up what hangs from a neck faces.
  const BEND_STEPS = 160; // and at how many angles on a head of two parts, whose outline turns a corner.
  // The search asks for some two thousand points of a head in every figure, so it works in plain numbers and leaves
  // each point here, in the ball's frame or as it shows in the picture, out from the ball's middle.
  const P = new Float64Array(3);

  const spin = (s, degrees) => {
    const c = Math.cos(degrees * RAD), k = Math.sin(degrees * RAD);
    return [s[0] * c + s[2] * k, s[1], -s[0] * k + s[2] * c];
  };

  const CELLS = 512;
  const read = (table, y) => { const x = (y + 1) * (CELLS / 2), i = x < 0 ? 0 : x > CELLS ? CELLS : x | 0; return table[i] + (table[i + 1] - table[i]) * (x - i); };

  /** The greater of two sizes, rounded where they are within `k` of one another. */
  const blend = (a, b, k) => { const near = k - Math.abs(a - b); return Math.max(a, b) + (k > 0 && near > 0 ? (near * near) / (4 * k) : 0); };

  class Ball {
    /**
     * `ref` is the ball a spec's coordinates were written for, where a pose has since moved this one. `taper` narrows
     * it towards the top, a rice ball's shoulders, and `flat` squares off its lower half, so that it sits broad.
     * `cheeks` widen it at `cheekY`, `jaw` narrows it from there down, or with less than 0 fills it out, and `muzzle`
     * is how far the nose stands out, as a share of the depth, or a whole snout as
     * { out, w, h, y, blunt }, half as wide and as high as `w` and `h` say and `blunt` from a cone (0) to a box (1).
     * `lower` is the second solid of a head of two, { out, w, h, y, k, tuck, chin }: its radii `w`, `h` and `out` are
     * shares of the head's, `y` is the height of its middle, `k` how softly the two meet, `tuck` how far the cranium
     * draws in above it, and `chin` how full it is from its middle down to the chin (2 is round).
     * What is laid out on its surface turns with it, so `kept`, a map, holds that for the next ball of the same shape.
     */
    constructor(frame, { c, r, cheeks = 0, cheekY = CHEEK, jaw = 0, muzzle = 0, taper = 0, flat = 0, lower = null, ref = null }, kept = new Map()) {
      const snout = typeof muzzle === 'object' && muzzle ? { ...SNOUT, ...muzzle } : null;
      Object.assign(this, { kept, frame, c, r, cheeks, cheekY, jaw, snout, muzzle: snout ? snout.out : muzzle || 0, taper, flat, lower: lower && { ...LOWER, ...lower }, ref: ref || { c, r } });
      this.sculpted = Boolean(snout || lower || jaw || cheekY !== CHEEK || (muzzle && taper) || muzzle > 0.1);
      this.rimSteps = lower ? BEND_STEPS : RIM_STEPS;
      this.table = null;
      if (this.sculpted) { if (!kept.has('table')) kept.set('table', this.tabled()); this.table = kept.get('table'); }
      const w = frame.view;
      this.pole = unit([w[0] / r[0], w[1] / r[1], w[2] / r[2]]);
      this.e1 = unit(cross(this.pole, [0.03, 1, 0.02])); // Two axes across it, from which angles round it are counted.
      this.e2 = cross(this.pole, this.e1);
    }

    /** How much wider than an ellipsoid the ball is at a height: chibi heads are widest at the cheeks. */
    widen(sy) {
      const up = (sy - this.cheekY) / 0.42;
      let wide = this.cheeks ? 1 + this.cheeks * Math.exp(-up * up) : 1;
      if (this.taper) wide *= 1 - this.taper * Math.max(0, (1 - sy) / 2) ** 1.6;
      return this.jaw ? wide * (1 - this.jaw * this.below(sy)) : wide;
    }

    /** How far down the jaw a height is: 0 at the cheeks and above, 1 at the chin. */
    below(sy) { return smooth(this.cheekY - CHEEK, 1, sy); }

    /** How much of its depth the ball has at a height: a jaw draws in, or fills out, from the side too, by half as much. */
    deep(sy) { return this.jaw ? 1 - 0.5 * this.jaw * this.below(sy) : 1; }

    /** How much fuller than round the lower half is at a height. */
    full(sy) {
      if (!this.flat || sy <= 0) return 1;
      const a = Math.min(sy, 0.985), n = 2 + this.flat;
      return (1 - a ** n) ** (1 / n) / Math.sqrt(1 - a * a);
    }
    /** How wide the ball is at a height, as a share of an ellipsoid. A sculpted head, which is asked for it all the time, has it in a table. */
    girth(sy) { return this.table ? read(this.table.girth, sy) : this.measured(sy); }
    measured(sy) {
      const wide = this.widen(sy) * this.full(sy), round = this.lower ? Math.sqrt(1 - sy * sy) : 0;
      return round > 1e-3 ? blend(wide * round, this.lower.w * this.bulge(0, sy), this.lower.k * round) / round : wide;
    }

    /** What of a sculpted head goes by the height alone, at `CELLS` heights. */
    tabled() {
      const at = (f) => Float64Array.from({ length: CELLS + 2 }, (_, i) => f(Math.min(1, (2 * i) / CELLS - 1)));
      return { girth: at((y) => this.measured(y)), top: at((y) => this.deep(y) * (this.lower ? 1 - this.tucked(y) : 1)) };
    }

    /** How much the cranium of a head of two parts has drawn in at a height, as it closes above the lower one. */
    tucked(sy) { const { y, h, tuck } = this.lower, seam = y - h * 0.8; return tuck * smooth(seam - 0.4, seam, sy) * (1 - smooth(y, 1, sy)); }

    /**
     * How much of its radius the lower part has at a place of the front view, given in shares of the head's radii: 0
     * beside it. Its upper half is `h` high, and its lower half runs back to the chin of the head, whatever its height.
     */
    bulge(x, y) {
      const { w, h, y: middle, chin } = this.lower, n = y > middle ? chin : 2, across = x / w, down = Math.abs((y - middle) / (y > middle ? 1 - middle : h));
      const left = 1 - across * across - (n === 2 ? down * down : down ** n);
      return left <= 0 ? 0 : n === 2 ? Math.sqrt(left) : left ** (1 / n);
    }

    /** The depth of the front of a head of two parts, as a share of its radius. */
    front(x, y, z, wide) {
      const top = read(this.table.top, y) * z;
      return mix(top, blend(top, this.lower.out * this.bulge(x * wide, y), this.lower.k), smooth(0, 0.3, z)); // The sides are the head's own.
    }

    /** Leaves in P how far from the middle the surface is over a point of the unit sphere, lifted by `lift` units. */
    out(x, y, z, lift) {
      const { r, snout } = this, wide = this.girth(y);
      let nose = 0;
      if (snout && z > 0) nose = snout.out * Math.exp(-(((x / snout.w) ** 2 + ((y - snout.y) / snout.h) ** 2) ** (1 + snout.blunt))) * z;
      else if (this.muzzle && z > 0) nose = this.muzzle * Math.exp(-(x * x) / 0.1 - ((y - 0.36) ** 2) / 0.07) * z;
      P[0] = (r[0] * wide + lift) * x;
      P[1] = (r[1] + lift) * y;
      P[2] = (this.lower && z > 0 ? r[2] * this.front(x, y, z, wide) + lift * z : (r[2] * this.deep(y) + lift) * z) + r[2] * nose;
    }

    /** The point of the surface over a point of the unit sphere, lifted by `lift` units. */
    place(s, lift = 0) {
      this.out(s[0], s[1], s[2], lift);
      const { c } = this;
      return [c[0] + P[0], c[1] + P[1], c[2] + P[2]];
    }

    /**
     * The point of the unit sphere under a point of the front view. Coordinates past the outline go on
     * round the side: at twice the radius they reach the back.
     */
    under([x, y]) {
      const { c, r } = this.ref;
      const sy = (y - c[1]) / r[1], sx = (x - c[0]) / (r[0] * this.girth(clamp(sy, -1, 1)));
      const reach = Math.hypot(sx, sy);
      if (reach <= 1) return [sx, sy, Math.sqrt(1 - reach * reach)];
      const angle = Math.min(reach, 1.98) * 90 * RAD, k = Math.sin(angle) / reach;
      return [sx * k, sy * k, Math.cos(angle)];
    }

    /** The surface at a longitude and a height, as { s, p }. */
    at(lon, y) {
      const sy = clamp((y - this.ref.c[1]) / this.ref.r[1], -1, 1), round = Math.sqrt(1 - sy * sy), s = [round * Math.sin(lon * RAD), sy, round * Math.cos(lon * RAD)];
      return { s, p: this.place(s) };
    }

    /** The inverse of `under`. */
    over(s) {
      const { c, r } = this.ref;
      let [sx, sy] = s;
      if (s[2] < 0) {
        const reach = Math.hypot(sx, sy) || 1e-6, wanted = Math.acos(clamp(s[2], -1, 1)) / (90 * RAD);
        sx *= wanted / reach; sy *= wanted / reach;
      }
      return [c[0] + sx * r[0] * this.girth(clamp(sy, -1, 1)), c[1] + sy * r[1]];
    }

    /** How squarely the surface at `s` faces us, from 1 (straight on) to -1 (behind). */
    facing(s) {
      if (!this.sculpted) return dot(unit([s[0] / this.r[0], s[1] / this.r[1], s[2] / this.r[2]]), this.frame.view);
      return dot(this.normal(s), this.frame.view); // The flank of a snout leans its own way.
    }

    /** Which way the surface of a sculpted head leans at `s`. */
    normal(s) {
      const a = unit(cross(s, Math.abs(s[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = cross(s, a), p = this.place(s);
      const [u, v] = [a, b].map((way) => add(this.place(unit(add(s, way, 0.01))), p, -1));
      return unit(cross(u, v));
    }

    /** The horizon of the ellipsoid, `angle` round the pole that faces us. */
    circle(angle) {
      const { e1, e2 } = this, c = Math.cos(angle), s = Math.sin(angle);
      return [e1[0] * c + e2[0] * s, e1[1] * c + e2[1] * s, e1[2] * c + e2[2] * s];
    }

    /**
     * How near the pole the horizon lies at an angle round it, as a cosine: 0 on an ellipsoid. On a sculpted head it is
     * where the way from the pole to the far side shows furthest out, so a snout that stands past the cheek is its outline.
     */
    rim(angle) {
      if (!this.sculpted) return 0;
      const n = this.rimSteps;
      if (!this.rims) {
        const best = []; // The places looked at go by tens of degrees, and at every fourth angle: the others begin from the better of the two beside them.
        for (let i = 0; i < n; i += 4) best[i] = this.furthest((i / n) * 2 * Math.PI);
        this.rims = times(n, (i) => {
          const angle = (i / n) * 2 * Math.PI, c = Math.cos(angle), s = Math.sin(angle), a = best[i - (i % 4)], b = best[(i - (i % 4) + 4) % n];
          let from = a;
          if (a !== b && i % 4) { const reach = (t) => { this.along(c, s, Math.sin(t), Math.cos(t)); return P[0] * P[0] + P[1] * P[1]; }; if (reach(b) > reach(a)) from = b; }
          from = this.climb(c, s, from, RIM_BY / 2);
          return Math.cos(this.lower ? from : this.climb(c, s, from, RIM_BY / 8)); // That of two parts is looked for again, below.
        });
        if (this.lower) this.rims = this.squared(this.rims);
      }
      const x = (((angle / (2 * Math.PI)) % 1) + 1) % 1 * n, i = Math.floor(x) % n;
      return mix(this.rims[i], this.rims[(i + 1) % n], x - Math.floor(x));
    }

    /** Which of a few ways round from the pole shows furthest out at an angle. */
    furthest(angle) {
      const c = Math.cos(angle), s = Math.sin(angle);
      let best = 0, far = -1;
      for (let i = 0; i < RIM_AT.length; i++) { this.along(c, s, RIM_AT[i][0], RIM_AT[i][1]); const d = P[0] * P[0] + P[1] * P[1]; if (d > far) { far = d; best = i; } }
      return RIM_FROM + best * RIM_BY;
    }

    /** Leaves in P where a point shows that is `t` round from the pole (as `sin` and `cos`) at an angle (as `c` and `s`). */
    along(c, s, sin, cos) {
      const { pole, e1, e2 } = this, a = this.frame.m[0], b = this.frame.m[1], u = c * sin, v = s * sin;
      this.out(e1[0] * u + e2[0] * v + pole[0] * cos, e1[1] * u + e2[1] * v + pole[1] * cos, e1[2] * u + e2[2] * v + pole[2] * cos, 0);
      const x = a[0] * P[0] + a[1] * P[1] + a[2] * P[2];
      P[1] = b[0] * P[0] + b[1] * P[1] + b[2] * P[2];
      P[0] = x;
    }

    /**
     * The way round from the pole, near `t`, that shows furthest out: from the middle, or, given `x` and `y`, that way.
     * It is the top of the curve through three places `step` apart, or the higher end of them.
     */
    climb(c, s, t, step, x = null, y = null) {
      const reach = (to) => { this.along(c, s, Math.sin(to), Math.cos(to)); return x === null ? Math.sqrt(P[0] * P[0] + P[1] * P[1]) : P[0] * x + P[1] * y; };
      const before = reach(t - step), here = reach(t), after = reach(t + step), bow = before + after - 2 * here;
      if (here < before || here < after || bow > -1e-9) return before > after ? t - step : after > here ? t + step : t;
      return t + (step * (before - after)) / (2 * bow);
    }

    /** The same horizon, taken square to the outline it draws and not out from its middle: a bend runs nearly along the way out. */
    squared(rims) {
      const n = rims.length, x = [], y = [], angle = (i) => (i / n) * 2 * Math.PI;
      rims.forEach((near, i) => { this.along(Math.cos(angle(i)), Math.sin(angle(i)), Math.sqrt(1 - near * near), near); x.push(P[0]); y.push(P[1]); });
      return rims.map((near, i) => {
        const a = (i + n - 1) % n, b = (i + 1) % n, u = y[b] - y[a], v = x[a] - x[b], c = Math.cos(angle(i)), s = Math.sin(angle(i));
        if (Math.abs(x[i] * u + y[i] * v) > 0.995 * Math.sqrt((x[i] * x[i] + y[i] * y[i]) * (u * u + v * v))) return near; // The way out is square to it already.
        return Math.cos(this.climb(c, s, this.climb(c, s, Math.acos(near), 0.12, u, v), 0.03, u, v));
      });
    }

    /** The horizon, `angle` round the pole. What lies `round` the ball, as hair does, keeps the ellipsoid's. */
    horizon(angle, round = false) {
      const s = this.circle(angle), near = round ? 0 : this.rim(angle), out = Math.sqrt(1 - near * near);
      return near ? add([s[0] * out, s[1] * out, s[2] * out], this.pole, near) : s;
    }

    /** How far a point of the unit sphere is on our side of the horizon; less than 0 is behind it. */
    ahead(s, round = false) { return dot(s, this.pole) - (this.sculpted && !round ? this.rim(this.angleOf(s)) : 0); }

    /** The outline of the whole ball as we see it, run round the same way as a tube's, so that a tuft and its head make one shape. */
    silhouette(lift = 0) {
      const n = this.sculpted ? this.rimSteps : Math.max(24, Math.round((this.r[0] + this.r[1]) / 2.6));
      const rim = times(n, (i) => this.frame.at(this.place(this.horizon((-i / n) * 2 * Math.PI), lift)));
      if (this.sculpted || !this.taper || Math.abs(this.frame.view[1]) < 0.02) return rim;
      // Seen from above or below, a rice ball's broad base stands out past the horizon of the ellipsoid.
      for (const sy of [-0.6, -0.2, 0.3, 0.6, 0.8, 0.92]) for (let i = 0; i < 20; i++) {
        const round = Math.sqrt(1 - sy * sy), a = i * 18 * RAD;
        rim.push(this.frame.at(this.place([round * Math.sin(a), sy, round * Math.cos(a)], lift)));
      }
      return wound(hull(rim), -1);
    }

    /** How near to us the ball comes over a point of the picture, or -Infinity beside it. */
    depth([x, y]) {
      const { c, r, frame: { m: [e, f, v], t } } = this;
      let a = 0, b = 0, k = -1;
      for (let i = 0; i < 3; i++) { const p = (e[i] * (x - t[0]) + f[i] * (y - t[1]) - v[i] * t[2] - c[i]) / r[i], q = v[i] / r[i]; a += q * q; b += p * q; k += p * p; }
      return b * b < a * k ? -Infinity : (Math.sqrt(b * b - a * k) - b) / a;
    }

    /**
     * The outline of what shows of this ball where it is sunk into `others`, as an ear is into the head: the
     * silhouette, and where they meet, that line. `over` lets it lie that much further over them.
     */
    showing(others, over = 0) {
      const shows = (p) => { const z = this.depth(p); return z > -Infinity && others.every((o) => o.depth(p) < z + over); };
      const [x, y] = this.frame.at(this.c), rim = this.silhouette();
      const seen = [0.96, 0.7, 0.4, 0].flatMap((k) => rim.map((p) => [mix(x, p[0], k), mix(y, p[1], k)])).filter(shows);
      if (!seen.length) return [];
      const middle = [0, 1].map((i) => seen.reduce((sum, p) => sum + p[i], 0) / seen.length);
      const far = (p) => Math.hypot(p[0] - middle[0], p[1] - middle[1]);
      const from = shows(middle) ? middle : seen.reduce((a, b) => (far(b) < far(a) ? b : a));
      return [rim.map((_, i) => {
        const angle = (i / rim.length) * 2 * Math.PI, ray = (d) => [from[0] + d * Math.cos(angle), from[1] + d * Math.sin(angle)];
        let inside = 0, step = 16;
        while (step > 0.2) if (shows(ray(inside + step))) inside += step; else step /= 2;
        return ray(inside);
      })];
    }

    /**
     * The visible part of a region, as closed outlines in view space. A region has `loops` of
     * { s, p } (where on the unit sphere, and the point in the ball's frame), `covers(s)` and
     * `place(s)`, and is `round` the ball rather than on it if it is a wrap. With `far`, the part on the
     * far side is returned instead, as seen through the ball.
     */
    clip(region, far = false) {
      const show = (p) => this.frame.at(p);
      const whole = [], runs = [];
      for (const loop of region.loops) {
        const d = loop.map(({ s }) => (far ? -1 : 1) * this.ahead(s, region.round)), n = loop.length;
        if (d.every((v) => v >= 0)) { whole.push(loop.map(({ p }) => show(p))); continue; }
        if (d.every((v) => v < 0)) continue;
        const crossing = (i, j) => {
          const t = d[i] / (d[i] - d[j]);
          const s = unit(mix3(loop[i].s, loop[j].s, t));
          return { p: mix3(loop[i].p, loop[j].p, t), angle: this.angleOf(s) };
        };
        for (let i = 0; i < n; i++) {
          if (!(d[(i + n - 1) % n] < 0 && d[i] >= 0)) continue;
          const start = crossing((i + n - 1) % n, i), points = [show(start.p)];
          let k = i;
          while (d[k % n] >= 0) { points.push(show(loop[k % n].p)); k++; }
          const end = crossing((k - 1) % n, k % n);
          points.push(show(end.p));
          runs.push({ points, ends: [start.angle, end.angle] });
        }
      }
      // What reaches the horizon is an outline, and a loop that lies whole within it is a hole: a ruff seen from below.
      const outer = runs.length ? this.join(region, runs) : region.covers(this.horizon(0.4, region.round)) ? [this.horizonArc(region, 0, 2 * Math.PI)] : [];
      return outer.length ? [...outer.map((l) => wound(l, 1)), ...whole.map((l) => wound(l, -1))] : whole.map((l, i) => wound(l, i ? -1 : 1));
    }

    angleOf(s) { return Math.atan2(dot(s, this.e2), dot(s, this.e1)); }

    horizonArc(region, from, to) {
      const n = Math.max(1, Math.ceil(Math.abs(to - from) / (this.lower ? (2 * Math.PI) / BEND_STEPS : HORIZON_STEP)));
      return times(n, (i) => this.frame.at(region.place(this.horizon(mix(from, to, (i + 0.5) / n), region.round))));
    }

    /** Closes the visible runs of a region's outline along the arcs of the horizon that it covers. */
    join(region, runs) {
      const TURN = 2 * Math.PI;
      const ends = runs.flatMap((run, r) => run.ends.map((angle, side) => ({ angle, run: r, side }))).sort((a, b) => a.angle - b.angle);
      const next = new Map(); // From one end of a run, along the horizon, to the end of a run.
      const until = (i) => (i + 1 < ends.length ? ends[i + 1].angle : ends[0].angle + TURN), long = ends.map(({ angle }, i) => until(i) - angle), widest = long.indexOf(Math.max(...long));
      const covered = region.covers(this.horizon(ends[widest].angle + long[widest] / 2, region.round)); // Each end is a crossing, so every other arc is covered. The widest is the surest to say which.
      ends.forEach((a, i) => {
        const b = ends[(i + 1) % ends.length], to = until(i);
        if (((i - widest) % 2 === 0) !== covered) return;
        next.set(`${a.run}:${a.side}`, { end: b, arc: [a.angle, to] });
        next.set(`${b.run}:${b.side}`, { end: a, arc: [to, a.angle] });
      });
      const used = new Set(), out = [];
      runs.forEach((_, first) => {
        if (used.has(first)) return;
        const loop = [];
        let run = first, forward = true;
        while (!used.has(run)) {
          used.add(run);
          loop.push(...(forward ? runs[run].points : runs[run].points.slice().reverse()));
          const hop = next.get(`${run}:${forward ? 1 : 0}`);
          if (!hop) break;
          loop.push(...this.horizonArc(region, ...hop.arc));
          run = hop.end.run;
          forward = hop.end.side === 0;
        }
        out.push(loop);
      });
      return out;
    }

    // ---- Regions

    /** A mark: an outline drawn in the front view, or, with `turn`, as seen from that many degrees round. */
    patch(mark, { flip = false, lift = 0 } = {}) {
      lift += 0.7; // Paint reaches a hair past the outline, so that no rim of the fur below shows round it.
      let points = outline(mark);
      if (flip) points = flipped(points);
      const turn = (mark.turn || 0) * (flip ? -1 : 1);
      const place = (s) => this.place(s, lift);
      const loop = points.map((p) => { const s = spin(this.under(p), turn); return { s, p: place(s) }; });
      return { loops: [loop], place, covers: (s) => inside(points, this.over(spin(s, -turn))) };
    }

    /** The visible runs of a line across the surface, as points in view space. A ring that stands off it is a lens: it is flat, and shows past the horizon. */
    stroke(mark, { flip = false, lift = 0 } = {}) {
      const ring = mark.shape === 'ring';
      let points = ring ? outline({ ...mark, shape: 'oval' }) : outlineOfLine(mark);
      if (ring) points = [...points, points[0]];
      if (flip) points = points.map(([x, y]) => [-x, y]);
      const turn = (mark.turn || 0) * (flip ? -1 : 1), runs = [];
      const radius = (this.r[0] + this.r[1] + this.r[2]) / 3, past = ring ? -Math.sqrt(1 - (radius / (radius + lift)) ** 2) : 0;
      const over = (p) => this.place(spin(this.under(p), turn), lift);
      let run = null, set = over;
      if (ring && lift) {
        const x = flip ? -mark.at[0] : mark.at[0], y = mark.at[1], [w, h] = mark.size, [l, r, t, b] = [[x - w / 2, y], [x + w / 2, y], [x, y - h / 2], [x, y + h / 2]].map(over);
        set = (p) => l.map((_, i) => (l[i] + r[i] + t[i] + b[i]) / 4 + ((p[0] - x) / w) * (r[i] - l[i]) + ((p[1] - y) / h) * (b[i] - t[i]));
      }
      for (const p of points) {
        const s = spin(this.under(p), turn);
        if (this.ahead(s) < past) { run = null; continue; }
        if (!run) runs.push((run = []));
        run.push(this.frame.at(set(p)));
      }
      return runs;
    }

    /**
     * A wrap: hair, a hem, a band. It lies between an upper and a lower edge, each a function of
     * longitude, and stands `proud` of the ball. Below the ball's equator it hangs like a curtain by
     * `skirt` (0 follows the ball, 1 falls straight), widening by `spread` for each unit it falls. The
     * tips of its locks stand out by `flare`. What hangs from the neck faces outwards and up, and with `steep` (less than 1)
     * hardly less so at its hem: seen from below, all but the front of a ruff lies behind the trunk that comes out of it.
     */
    wrap({ hem, top = null, proud = 0, skirt = 0, flare = 0, spread = 0, steep = 1 }) {
      const { c, r } = this, ref = this.ref;
      const up = steep < 1 ? HANGS : 0;
      const facing = (sy, a) => { const y = sy * (sy > 0 ? steep : 1 - up) - up, round = Math.sqrt(1 - y * y); return [round * Math.sin(a), y, round * Math.cos(a)]; };
      const height = (s) => { const y = s[1] + up; return ref.c[1] + ref.r[1] * (y <= 0 ? y / (1 - up) : up && y > steep ? Infinity : Math.min(1, y / steep)); }; // What faces further down than it does is below its hem.
      const point = (lon, y, tip = 0) => {
        const raw = (y - ref.c[1]) / ref.r[1], sy = clamp(raw, -1, 0.95), round = Math.sqrt(1 - sy * sy) * this.full(sy);
        const wide = this.widen(sy), hang = sy > 0 ? mix(round, 1, skirt) : round;
        const lift = proud * (sy > 0 ? 1 : round) + flare * tip * tip + spread * Math.max(0, y - ref.c[1]), a = lon * RAD;
        return {
          s: facing(sy, a),
          p: [
            c[0] + (r[0] * wide * hang + lift) * Math.sin(a),
            c[1] + r[1] * raw + proud * Math.min(0, sy),
            c[2] + (r[2] * this.deep(sy) * hang + lift) * Math.cos(a),
          ],
        };
      };
      // Where a mark drawn in the front view falls on the cloth, `turn` degrees round, and back again.
      const reach = (y) => Math.max(1, point(90, y).p[0] - c[0]);
      const under = ([x, y], turn, lift) => {
        const at = point(turn + Math.asin(clamp(x / reach(y), -1, 1)) / RAD, y);
        return { s: at.s, p: add(at.p, [at.s[0], 0, at.s[2]], lift) };
      };
      const edges = [hem, top].filter((e) => e !== null).map(edge), [low, high] = edges.map(raised);
      const covers = (s) => {
        const lon = Math.atan2(s[0], s[2]) / RAD, y = height(s);
        return above(low, lon, y) && !(high && above(high, lon, y));
      };
      return {
        round: true,
        loops: edges.map((e) => e.map(([u, y, tip]) => point(u / LON_UNITS, y, tip))),
        place: (s) => point(Math.atan2(s[0], s[2]) / RAD, height(s)).p,
        covers,
        at: (lon, y) => point(lon, y),
        /** A mark on the cloth, as `patch` is on the ball. */
        patch(mark, { flip = false, lift = 0.7 } = {}) {
          const drawn = outline(mark), points = flip ? flipped(drawn) : drawn, turn = (mark.turn || 0) * (flip ? -1 : 1);
          const loop = points.map((p) => under(p, turn, lift));
          const unrolled = (s) => {
            const lon = Math.atan2(s[0], s[2]) - turn * RAD, y = height(s);
            return Math.cos(lon) > 0 && inside(points, [reach(y) * Math.sin(lon), y]);
          };
          return { round: true, loops: [loop], covers: unrolled, place: (s) => point(Math.atan2(s[0], s[2]) / RAD, height(s)).p };
        },
      };
    }
  }

  /** A closed outline run round one way or the other, so that a hole in a shape stays a hole. */
  const wound = (loop, way) => {
    let area = 0;
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) area += loop[j][0] * loop[i][1] - loop[i][0] * loop[j][1];
    return area * way < 0 ? loop.slice().reverse() : loop;
  };

  const outlineOfLine = (mark) => {
    const tilt = (mark.tilt || 0) * RAD, [x, y] = mark.at || [0, 0], c = Math.cos(tilt), s = Math.sin(tilt);
    return spline(mark.points, true).map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
  };

  const ROUND = 360 * LON_UNITS;
  /** All of the unrolled surface that lies above an edge, as a polygon. */
  const raised = (e) => [...e, [e[0][0] + ROUND, e[0][1]], [e[0][0] + ROUND, -1e4], [e[0][0], -1e4]];
  /** Whether a point of the unrolled surface lies in it. */
  function above(polygon, lon, y) {
    const from = polygon[0][0];
    return inside(polygon, [from + ((((lon * LON_UNITS - from) % ROUND) + ROUND) % ROUND), y]);
  }

  const mirroredEnds = (list) => [...list.filter((p) => p[0] > 0.01).map(([lon, ...rest]) => [-lon, ...rest]).reverse(), ...list];
  /** The same for tips, whose notch belongs to the gap after them: the mirror of a gap lies before its tip. */
  const mirroredTips = (tips) => [...tips.map(([lon, y], i) => [-lon, y, i ? tips[i - 1][2] : undefined]).filter((p) => p[0] < -0.01).reverse(), ...tips];

  /**
   * An edge all the way round, as points [longitude units, y, how near a tip] from one longitude to the
   * same one a turn later. Written as a height, as { line: [[lon, y], ...] } (smooth), as
   * { tips: [[lon, y, notch?], ...], depth, back } (locks of hair, with the notch after each) or as
   * { n, front, back, depth } (n even spikes). `sym` mirrors what is given for lon >= 0.
   */
  function edge(e) {
    if (typeof e === 'number') return times(72, (i) => [(-180 + i * 5) * LON_UNITS, e, 0]);
    if (e.line) {
      const l = (e.sym ? mirroredEnds(e.line) : e.line).map(([lon, y, c]) => [lon * LON_UNITS, y, c]);
      const turn = 360 * LON_UNITS, last = l[l.length - 1], first = l[0];
      const curve = spline([[last[0] - turn, last[1], last[2]], ...l, [first[0] + turn, first[1], first[2]]], true);
      return curve.filter((p) => p[0] >= first[0] - 1e-6 && p[0] < first[0] + turn - 1e-6).map(([u, y]) => [u, y, 0]);
    }
    const depth = e.depth ?? 14;
    let tips;
    if (e.n) {
      const drop = (lon) => mix(e.back, e.front, ((1 + Math.cos(lon * RAD)) / 2) ** 1.6);
      tips = times(e.n, (i) => (i - (e.n - 1) / 2) * (360 / e.n)).map((lon) => [lon, drop(lon)]);
    } else {
      tips = e.sym ? mirroredTips(e.tips) : e.tips.slice();
      const from = tips[tips.length - 1][0], gap = tips[0][0] + 360 - from;
      const n = Math.max(0, Math.round(gap / 32) - 1);
      const behind = e.back ?? tips[tips.length - 1][1];
      for (let i = 1; i <= n; i++) tips.push([from + (gap * i) / (n + 1), behind]);
    }
    const notch = (a, b) => [(a[0] + b[0]) / 2, a[2] ?? Math.min(a[1], b[1]) - depth];
    const out = [];
    tips.forEach((tip, i) => {
      const last = tips[(i + tips.length - 1) % tips.length], after = tips[(i + 1) % tips.length];
      const a = notch([last[0] - (i === 0 ? 360 : 0), last[1], last[2]], tip);
      const b = notch(tip, [after[0] + (i === tips.length - 1 ? 360 : 0), after[1]]);
      const side = (n, from, to, rising) => quad(
        [from[0] * LON_UNITS, from[1]], [mix(n[0], tip[0], 0.06) * LON_UNITS, mix(n[1], tip[1], 0.62)], [to[0] * LON_UNITS, to[1]],
      ).map((p, k, all) => [p[0], p[1], rising ? k / all.length : 1 - k / all.length]);
      out.push(...side(a, a, tip, true), ...(e.soft ? [] : [[tip[0] * LON_UNITS, tip[1], 1]]), ...side(b, tip, b, false)); // The tip twice, which keeps it sharp.
    });
    return out;
  }

  PF.Ball = Object.assign(Ball, { HANGS });
})(globalThis.PhyFriends);

// lib/fwiends/src/fur.js
/*
 * Fur: rows of locks that grow out of a solid, each a flame of fur with a sharp tip.
 *
 * A lock stands on its solid in head space, so it needs no rule for a turn: at the outline it shows as a point,
 * coming round to face us it foreshortens into the coat of its own color, and going behind it is hidden. None
 * grows on the front of a face, so a muzzle stays smooth from the side while the cheek, the nape and the back
 * of the head are shaggy. Terry is a plush toy: `fur: false` in his spec leaves all of this out. A friend whose
 * coat is its own, sleek or shaggy, says so part by part (`tuned`).
 */
(function (PF) {
  'use strict';
  const { RAD, add, dot, cross, unit, Frame, times } = PF.space;
  const { pt } = PF.contour;
  const DOWN = [0, 1, 0];
  const SUNK = 5; // How deep a lock is rooted.

  /** One lock as { d, box }, or null where it points at us; its path is wound as a tube's is: `r` half its width at the root, bowed outwards, its tip bent towards `drop`. */
  function lock(frame, root, dir, { len, r, drop = 0.1 }) {
    const at = (k, sag) => frame.at(add(add(root, dir, len * k), DOWN, len * sag));
    const a = at(0, 0), m = at(0.55, 0), t = at(1, drop);
    const dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy);
    if (d < 1) return null;
    const u = (-dy / d) * r, v = (dx / d) * r, p = (x, y) => pt([x, y]);
    return {
      d: `M${p(a[0] + u, a[1] + v)}Q${p(m[0] + u * 0.62, m[1] + v * 0.62)} ${p(t[0], t[1])}Q${p(m[0] - u * 0.62, m[1] - v * 0.62)} ${p(a[0] - u, a[1] - v)}Z`,
      box: [Math.min(a[0], m[0], t[0]) - r, Math.min(a[1], m[1], t[1]) - r, Math.max(a[0], m[0], t[0]) + r, Math.max(a[1], m[1], t[1]) + r],
    };
  }

  /**
   * The rows of one part of a coat as a friend wears them: the house's, none (`false`), rows of its own, or the
   * house's with `len` and `r` as multiples of theirs and `from`, `down`, `back` and `n` in place of theirs.
   */
  const tuned = (rows, own) => (own === false ? [] : Array.isArray(own) ? own : !own ? rows
    : rows.map((row) => ({ ...row, ...own, len: row.len * (own.len ?? 1), r: row.r * (own.r ?? 1) })));

  /**
   * The rows of a coat: { y, n, len, r, from, down }, with n locks a side between `from` degrees round and the back,
   * each row half a step on from the last, as shingles are. `at(lon, y)` is the surface they grow on, as
   * { s, p }: where on the unit sphere, and the point. Returns { s, root, dir, len, r }; the two sides are alike.
   */
  function coat(rows, at) {
    return rows.flatMap(({ y, n, len, r, from = 64, down = 0.4, back = 0.35 }, j) => {
      const step = (180 - from) / n;
      return times(n * 2, (k) => {
        const i = k >> 1, lon = (from + step * (i + (j % 2 ? 0.75 : 0.25))) * (k % 2 ? -1 : 1), a = lon * RAD;
        const { s, p } = at(lon, typeof y === 'function' ? y(lon) : y), dir = unit([Math.sin(a), down, Math.cos(a) - back]);
        const long = len * (1 + 0.18 * Math.sin(i * 2.4 + j * 1.7)); // No two neighbors alike.
        return { s, root: add(add(p, dir, -SUNK), s, -r * Math.hypot(...cross(dir, s))), dir, len: long + SUNK, r }; // One that lies along the surface is rooted deeper, so that its base never shows.
      });
    });
  }

  /**
   * The locks round a tail, which point along it: `n` in each ring from `from` on, as long and wide as the tail there
   * is thick, times `len` and `r`. None grows where it is thinner than `least`. Each is { t, tip, d }: its place along the tail,
   * its point in the picture and its path.
   */
  function plume(tube, frame, { from = 0.52, to = 0.9, rings = 4, n = 5, len: long = 1, r: broad = 1, least = 6 } = {}) {
    const out = [], flat = new Frame(), [x, z] = [0, 2].map((i) => frame.m.map((row) => row[i]));
    for (let j = 0; j < rings; j++) {
      const t = from + (to - from) * (j / Math.max(1, rings - 1)), { c, r, axis } = tube.at(t);
      if (r < least) continue;
      const e1 = unit(add(z, axis, -dot(z, axis))), e2 = unit(add(x, axis, -dot(x, axis)));
      for (let i = 0; i < n; i++) {
        const a = ((i + (j % 2) / 2) / n) * 2 * Math.PI, out3 = unit(add([e1[0] * Math.cos(a), e1[1] * Math.cos(a), e1[2] * Math.cos(a)], e2, Math.sin(a)));
        if (Math.abs(out3[2]) > 0.78) continue; // It lies within the outline.
        const root = add(c, out3, r * 0.72), dir = unit(add(axis, out3, 0.5)), len = r * long * (0.86 + 0.16 * Math.sin(i * 2.4 + j * 1.9));
        const one = lock(flat, root, dir, { len, r: r * 0.46 * broad, drop: 0 });
        if (one) out.push({ t, tip: add(root, dir, len), ...one });
      }
    }
    return out;
  }

  PF.fur = { lock, tuned, coat, plume };
})(globalThis.PhyFriends);

// lib/fwiends/src/tube.js
/*
 * Tubes: limbs, tails, horns, curls and tufts. A tube is a spine of points with a radius at each;
 * its picture is the union of the capsules between neighboring points, which holds from any angle,
 * drawn as the one line that runs round them all.
 */
(function (PF) {
  'use strict';
  const { mix, mix3, add, dot, cross, unit, clamp, RAD, times } = PF.space;
  const { hull, n1, pt, outline, boxOf } = PF.contour;

  const CLOSE = 0.12; // Units within which a line may cut a corner of an outline.
  const TURN = 2 * Math.PI;
  const circle = ([x, y], radius) => { const r = n1(radius); return `M${n1(x - r)} ${n1(y)}a${r} ${r} 0 1 0 ${n1(2 * r)} 0a${r} ${r} 0 1 0 ${n1(-2 * r)} 0Z`; };

  /**
   * The union of the capsules between neighboring circles of a row, as path data that fills by the nonzero rule: out
   * along one side of the row, round its last circle and back along the other. Where the row bends, the outer side goes
   * round the circle and the inner one cuts across it, so that a tight bend or a fold leaves no hole. Where one circle
   * holds the next, as in a tube that points at us, the line ends and another begins. Its `stretches` are as closedPath's.
   */
  function row(points, radii, from = 0, stretches = null) {
    const to = points.length - 1, mid = [], half = []; // Of the capsule from each circle to the next: its direction, and how far round from it the sides touch.
    let d = '';
    for (let start = from, i = from; i <= to; i++) {
      const a = points[i], b = points[i + 1], r = radii[i], far = i < to ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 0;
      if (i < to && far > Math.abs(r - radii[i + 1]) + 0.05) {
        mid[i] = Math.atan2(b[1] - a[1], b[0] - a[0]);
        half[i] = Math.acos((r - radii[i + 1]) / far);
        continue;
      }
      if (i > start) d += along(points, radii, mid, half, start, i, stretches);
      else if (i === from || i === to || r >= Math.max(radii[i - 1], radii[i + 1])) {
        const round = circle(a, r);
        stretches?.push({ d: round, box: [a[0] - r, a[1] - r, a[0] + r, a[1] + r] });
        d += round;
      }
      start = i + 1;
    }
    return d;
  }

  /** The line round the circles from `start` to `end`, none of which holds its neighbor. */
  function along(points, radii, mid, half, start, end, stretches) {
    let d = '', line = '', from = '', at = '', lines = 0, box = null;
    const cut = () => { d += line; if (line) stretches?.push({ d: `M${from}${line}`, box }); line = ''; from = at; lines = 0; box = [1e9, 1e9, -1e9, -1e9]; };
    const reach = (x, y, by) => { box[0] = Math.min(box[0], x - by); box[1] = Math.min(box[1], y - by); box[2] = Math.max(box[2], x + by); box[3] = Math.max(box[3], y + by); };
    /** On to a place on circle `i`: straight there, or `round` it. */
    const go = (i, angle, round = false) => {
      const x = points[i][0], y = points[i][1], r = radii[i], px = x + r * Math.cos(angle), py = y + r * Math.sin(angle);
      at = pt([px, py]);
      if (!d) { cut(); d = `M${at}`; reach(px, py, 0); return; }
      line += round ? `A${n1(r)} ${n1(r)} 0 0 0 ${at}` : `L${at}`;
      if (round) reach(x, y, r); else reach(px, py, 0);
      if (++lines >= 6) { cut(); reach(px, py, 0); }
    };
    /** Round circle `i` by less than 0, in arcs of a third of a turn at the most, since the rounding of its ends moves the middle of a longer one. */
    const arc = (i, angle, by) => { const n = Math.ceil(-by / 2.1); for (let k = 1; k <= n; k++) go(i, angle + (by * k) / n, true); };
    /** Past circle `i`, from where one side touches it to where the next does, `by` further round: less than 0 is outwards. */
    const joint = (i, angle, by) => {
      const r = radii[i];
      if (Math.abs(by) * r < 4 * CLOSE) { go(i, angle + by / 2); return; }
      go(i, angle);
      if (by > 0 || r * (1 - Math.cos(by / 2)) < CLOSE) go(i, angle + by); else arc(i, angle, by);
    };
    const bend = (i) => { const by = mid[i] - mid[i - 1]; return by > Math.PI ? by - TURN : by < -Math.PI ? by + TURN : by; };
    const last = end - 1;
    go(start, mid[start] + half[start]);
    for (let i = start + 1; i < end; i++) joint(i, mid[i - 1] + half[i - 1], bend(i) + half[i] - half[i - 1]);
    go(end, mid[last] + half[last]);
    arc(end, mid[last] + half[last], -2 * half[last]);
    for (let i = last; i > start; i--) joint(i, mid[i] - half[i], half[i] - half[i - 1] - bend(i));
    go(start, mid[start] - half[start]);
    arc(start, mid[start] - half[start], 2 * half[start] - TURN);
    cut();
    return `${d}Z`;
  }

  /** Polygon path data wound as a row is, so that what overlaps fills as one shape. */
  function solid(points) {
    let area = 0;
    points.forEach((p, i) => { const q = points[(i + 1) % points.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const list = area > 0 ? points.slice().reverse() : points;
    return `M${list.map(pt).join('L')}Z`;
  }

  const corners = ([l, t, r, b]) => [[l, t], [r, b]];

  class Tube {
    /** `points` are [x, y, z] in the frame; `radii` are spread evenly along them. It is drawn in `samples` lengths, by default the more the longer it is. */
    constructor(frame, points, radii, samples = 0) {
      this.frame = frame;
      const n = points.length - 1, r = [].concat(radii).slice();
      const at = (list, t) => {
        const x = t * (list.length - 1), i = Math.min(list.length - 2, Math.floor(x));
        return list.length === 1 ? list[0] : mix(list[i], list[i + 1], x - i);
      };
      const sample = (t) => {
        const x = t * n, i = Math.min(n - 1, Math.floor(x)), u = x - i;
        const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(n, i + 2)]];
        const wa = 0.5 * u * (u * (2 - u) - 1), wb = 0.5 * (u * u * (3 * u - 5) + 2), wc = 0.5 * u * (u * (4 - 3 * u) + 1), wd = 0.5 * u * u * (u - 1);
        return [a[0] * wa + b[0] * wb + c[0] * wc + d[0] * wd, a[1] * wa + b[1] * wb + c[1] * wc + d[1] * wd, a[2] * wa + b[2] * wb + c[2] * wc + d[2] * wd];
      };
      // A cosine ease between the given radii, so that none shows as a corner; but what ends in a point, as a lock, a
      // horn and a flame of a tail do, runs straight to it, so that the point is sharp.
      const pointed = r.length > 1 && r[r.length - 1] <= 4;
      if (pointed && r.length === 3 && r[1] <= r[0]) r[1] = Math.min(r[1], r[0] * 0.64);
      const smoothRadius = (t) => {
        const x = t * (r.length - 1), i = Math.min(r.length - 2, Math.floor(x));
        if (r.length === 1) return r[0];
        return pointed && i === r.length - 2 ? mix(r[i], 0.3, (x - i) ** 1.15) : mix(r[i], r[i + 1], pointed && r.length <= 3 ? x - i : (1 - Math.cos(Math.PI * (x - i))) / 2);
      };
      let long = 0;
      for (let i = 0; i < n; i++) long += Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1], points[i + 1][2] - points[i][2]);
      const count = n === 1 && r.length <= 2 ? 1 : samples || clamp(Math.round(long / 5), 6, 14);
      this.spine = times(count + 1, (i) => frame.at(sample(i / count)));
      this.r = times(count + 1, (i) => (count === 1 ? at(r, i) : smoothRadius(i / count)));
      this.n = count;
      this.box = this.reach();
      this.z = this.spine.reduce((sum, p) => sum + p[2], 0) / this.spine.length;
    }

    /** The box round the circles of the spine from the `from`th on, as [left, top, right, bottom]. */
    reach(from = 0, grow = 0) {
      const box = [1e9, 1e9, -1e9, -1e9];
      for (let i = from; i <= this.n; i++) {
        const [x, y] = this.spine[i], r = this.r[i] + grow;
        box[0] = Math.min(box[0], x - r); box[1] = Math.min(box[1], y - r); box[2] = Math.max(box[2], x + r); box[3] = Math.max(box[3], y + r);
      }
      return box;
    }

    path(from = 0, grow = 0, stretches = null) { return from < this.n ? row(this.spine, grow ? this.r.map((r) => r + grow) : this.r, from, stretches) : ''; }

    /** Center, radius and axis at t. */
    at(t) {
      const x = clamp(t, 0, 1) * this.n, i = Math.min(this.n - 1, Math.floor(x));
      const axis = unit(add(this.spine[i + 1], this.spine[i], -1));
      return { c: mix3(this.spine[i], this.spine[i + 1], x - i), r: mix(this.r[i], this.r[i + 1], x - i), axis };
    }

    /** The near half of the cross-section at t, from one edge to the other, with teeth biting towards the root. */
    rim(t, grow, teeth = 0, bite = 0.55) {
      const { c, r, axis } = this.at(t), flat = Math.hypot(axis[0], axis[1]) || 1e-6;
      const side = [-axis[1] / flat, axis[0] / flat], radius = r + grow, n = teeth ? teeth * 2 : 10;
      return times(n + 1, (i) => {
        const a = (i / n - 0.5) * Math.PI, across = radius * Math.sin(a);
        const along = -axis[2] * radius * Math.cos(a) - (teeth && i % 2 ? r * bite : 0) - (teeth ? 0 : 0.16 * radius * Math.cos(a));
        return [c[0] + side[0] * across + axis[0] * along, c[1] + side[1] * across + axis[1] * along];
      });
    }

    /** A colored stretch of the tube, from `from` to `to` of its length, as { d, box }. */
    zone({ from, to = 1, teeth = 0, bite, grow = 0.7 }) {
      const start = this.rim(from, grow, teeth, bite);
      const edges = (t) => { const e = this.rim(t, grow); return [e[0], e[e.length - 1]]; };
      const last = to >= 1 ? this.capStart(from) : to;
      const steps = Math.max(1, Math.ceil((last - from) * this.n)), left = [], right = [];
      for (let i = 1; i <= steps; i++) {
        const [a, b] = edges(mix(from, last, i / steps));
        left.push(a); right.push(b);
      }
      const end = to >= 1 ? [] : this.rim(to, grow);
      const band = [...start, ...right, ...end.reverse(), ...left.reverse()], d = solid(band);
      if (to < 1) return { d, box: boxOf(band) };
      const i = Math.ceil(last * this.n), first = this.at(last);
      return {
        d: d + (i > last * this.n ? row([first.c, this.spine[i]], [first.r + grow, this.r[i] + grow]) : '') + this.path(i, grow),
        box: boxOf([...band, ...[-1, 1].map((k) => [first.c[0] + k * (first.r + grow), first.c[1] + k * (first.r + grow)]), ...corners(this.reach(i, grow))]),
      };
    }

    /** Where the round end of a zone may begin without bulging back over its edge. */
    capStart(from) {
      const start = this.at(from);
      for (let t = from; t < 1; t += 0.02) {
        const { c, r } = this.at(t);
        if (Math.hypot(c[0] - start.c[0], c[1] - start.c[1]) >= r * 0.95) return t;
      }
      return Math.max(from, 0.96);
    }

    /** Whether the far end points away from us so steeply that the near end hides it. */
    get recedes() {
      const a = this.spine[0], b = this.spine[this.n], flat = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return b[2] < a[2] - 6 && flat < Math.max(...this.r) * 0.9;
    }

    /**
     * A mark on the side of the tube: its outline is measured along the tube (y) and round it (x), at
     * `t` of the length and `turn` degrees round from the front. Null where it faces away.
     */
    mark(mark, flip) {
      const { c, r, axis } = this.at(mark.t ?? 0.5), m = this.frame.m;
      const front = unit(add([m[0][2], m[1][2], m[2][2]], axis, -dot([m[0][2], m[1][2], m[2][2]], axis)));
      const right = cross(axis, front), handed = dot(right, [m[0][0], m[1][0], m[2][0]]) < -1e-6 ? -1 : 1; // 0 for a tube that lies along x.
      const turn = (mark.turn || 0) * (flip ? -1 : 1) * RAD;
      const points = outline({ ...mark, at: [0, 0] }).map(([x, y]) => {
        const a = turn + ((flip ? -x : x) / r), k = handed * Math.sin(a);
        const n = add([front[0] * Math.cos(a), front[1] * Math.cos(a), front[2] * Math.cos(a)], right, k);
        return { z: n[2], p: add(add(c, n, r + (mark.lift || 0)), axis, y) };
      });
      if (points.every(({ z }) => z <= 0.02)) return null;
      const shown = points.filter(({ z }) => z > -0.05).map(({ p }) => p);
      return shown.length > 2 ? shown : null;
    }
  }

  PF.Tube = Tube;
  PF.tube = { row, solid, hull };
})(globalThis.PhyFriends);

// lib/fwiends/src/sheet.js
/*
 * Sheets: ears, which are cups open to the front, and flat plates (wings, bows, brims).
 */
(function (PF) {
  'use strict';
  const { mix, add, dot, cross, unit, rotation, turn, times } = PF.space;
  const { hull, outline, flipped, thinned } = PF.contour;
  const ROWS = 9;

  /**
   * An ear: a half-cone standing on the head from `root` to `tip`, `w` wide at the root, open towards
   * `face` degrees outward, `cup` deep (as a share of its width). `round` runs from 0 (a triangle) to 1
   * (an oval), `crisp` straightens its sides to a sharp tip, `waist` narrows the root as a leaf's, and `bend` curves the tip outward.
   */
  class Ear {
    constructor(frame, side, e) {
      const { root, tip, w = 40, face = 18, cup = 0.5, round = 0.35, waist = 0, bend = 0, crisp = 0 } = e;
      Object.assign(this, { frame, side, e, half: w / 2, cup, round, waist, bend, crisp });
      this.root = root;
      const axis = add(tip, root, -1);
      this.h = Math.hypot(...axis);
      this.up = unit(axis);
      const open = turn(rotation({ yaw: face * side }), [0, 0, 1]);
      this.out = unit(add(open, this.up, -dot(open, this.up)));
      this.across = cross(this.up, this.out);
      if (this.across[0] * side < 0) this.across = this.across.map((v) => -v);
      this.open = dot(this.out, frame.view) > 0;
    }

    width(b) {
      const e = 1 + this.round, soft = Math.max(0, 1 - b ** e) ** (1 / e), straight = (1 - b) * (1 + 0.5 * b);
      return this.half * mix(soft, straight, this.crisp) * (1 - this.waist * (1 - b) ** 2);
    }

    /** A point of the ear: b from the root to the tip, x across (1 is outward), z behind the opening. */
    point(b, x, z = 0) {
      const { root, up, across, out } = this, k = this.h * b, w = x + this.bend * k * b;
      return this.frame.at([root[0] + up[0] * k + across[0] * w + out[0] * z, root[1] + up[1] * k + across[1] * w + out[1] * z, root[2] + up[2] * k + across[2] * w + out[2] * z]);
    }

    /** The whole ear between two heights, seen from here. */
    body(from = 0, to = 1, grow = 0) {
      const chunks = this.bend ? 4 : 1;
      return times(chunks, (c) => {
        const points = [];
        for (let j = 0; j <= ROWS; j++) {
          const b = mix(from, to, Math.sin((mix(c, c + 1, j / ROWS) / chunks) * Math.PI / 2));
          const w = this.width(b) + (b < 1 ? grow : 0);
          for (let k = 0; k <= 6; k++) {
            const a = (k / 6) * Math.PI;
            points.push(this.point(b, w * Math.cos(a), -w * this.cup * 2 * Math.sin(a)));
          }
        }
        return hull(points);
      });
    }

    /** The opening, inset by `inset` of its width, its top edge ending in `teeth` points; null when it faces away. */
    opening(inset = 0, from = 0, to = 1, teeth = 0) {
      if (!this.open) return null;
      const rows = times(ROWS + 1, (j) => mix(from, to, Math.sin((j / ROWS) * Math.PI / 2)));
      const at = (b, x) => this.point(b * (1 - inset * 0.7) + inset * 0.12, x * this.width(b) * (1 - inset));
      const top = [];
      for (let i = 1; i < teeth * 2; i++) {
        const x = i / teeth - 1, p = at(i % 2 ? to + 0.24 - 0.12 * Math.abs(x) : to + 0.02, x);
        top.push(p, p); // Twice, which keeps the point sharp.
      }
      return [...rows.map((b) => at(b, -1)), ...top, ...rows.map((b) => at(b, 1)).reverse()];
    }

    /** A flap folded over at `at` of the height: rows of points from the crease, which is round, to its tip. */
    flap({ at, drop, out = 8, forward = 14, spread = 1.05 }, from = 0) {
      const crease = this.width(at) * spread, points = [], ROLL = 0.24;
      for (let j = 0; j <= ROWS * 2; j++) {
        const c = mix(from || -ROLL, 1, j / (ROWS * 2)), w = crease * (c < 0 ? Math.sqrt(1 - (c / ROLL) ** 2) : Math.max(0, 1 - c ** 2.4) ** 0.6);
        const b = [0, 1, 2].map((i) => this.root[i] + this.up[i] * this.h * at + this.across[i] * this.bend * this.h * at * at);
        const center = [b[0] + out * this.side * c, b[1] + drop * c, b[2] + forward * Math.sin(Math.max(0, Math.min(1, c * 1.4)) * Math.PI / 2)];
        for (const x of [-w, w]) for (const z of [0, -4]) points.push(this.frame.at(add(add(center, this.across, x), this.out, z)));
      }
      return hull(points);
    }
  }

  /**
   * A flat plate: an outline placed at `at`, turned `face` degrees outward and leaning back by `lean`. It is `deep` from
   * front to back, so that from the front it is its outline and no more, and from the side it has an edge. What is
   * painted on such a plate has a `lift`, half as much, and lies on whichever side of it faces us.
   * Returns its near `face` and, where the `edge` shows, the outlines that make that up.
   */
  function plate(frame, spec, flip) {
    const side = flip ? -1 : 1;
    const { at: [x, y, z], face = 0, lean = 0, deep = 0, lift = deep / 2 } = spec;
    const r = rotation({ yaw: face * side, pitch: lean }), near = dot(turn(r, [0, 0, 1]), frame.view) < 0 ? -lift : lift;
    const points = outline({ ...spec, at: spec.offset || [0, 0] });
    const shown = (flip ? flipped(points) : points).map(([a, b]) => frame.at(add([x * side, y, z + near], turn(r, [a, b, 0]))));
    const back = frame.m.map((row) => -2 * near * row[2]), far = ([a, b]) => [a + back[0], b + back[1]];
    if (!deep || Math.hypot(back[0], back[1]) < 0.3) return { face: shown };
    // The far side, and what each stretch of the outline that faces one way sweeps over from there to the near one.
    const rim = thinned(shown).filter((p, i, all) => { const [x, y] = all[(i || all.length) - 1]; return Math.hypot(p[0] - x, p[1] - y) > 1e-6; }), n = rim.length;
    const edge = [rim.map(far)], way = (i) => { const p = rim[i % n], q = rim[(i + 1) % n]; return Math.sign((q[0] - p[0]) * back[1] - (q[1] - p[1]) * back[0]); };
    const first = Math.max(0, rim.findIndex((_, i) => way(i) !== way(i + n - 1)));
    for (let i = first, run = [rim[first]]; i < first + n; i++) {
      run.push(rim[(i + 1) % n]);
      if (way(i) === way(i + 1) && i < first + n - 1) continue;
      edge.push([...run, ...run.map(far).reverse()]);
      run = [rim[(i + 1) % n]];
    }
    return { face: shown, edge };
  }

  Object.assign(PF, { Ear, plate });
})(globalThis.PhyFriends);

// lib/fwiends/src/face.js
/*
 * The face: eyes, nose and mouth, and the feelings that move them.
 *
 * A feeling is a small table of changes to the pose. It draws nothing of its own except the mouth and
 * one pencil mark beside the head, so it works for every friend without a line in its spec.
 */
(function (PF) {
  'use strict';
  const { RAD, mix, smooth, add, dot, unit, turn, times } = PF.space;
  const { SHAPES, closedPath, openPath, spline } = PF.contour;

  /** eyes, mouth, blush (strength), ears (degrees of droop), arms, head (angles), look, mark. */
  // Each answers something that happens; nobody is any of them by nature. `warm` is for a hand on the head, and `proud` for a thing well done.
  const FEELINGS = {
    plain: {},
    happy: { eyes: 'arc', mouth: 'open', blush: 1.25, ears: -4, arms: 'up', head: { roll: 4, pitch: 3 } },
    pleased: { eyes: 'arc', mouth: 'cat', blush: 1.25, ears: -3 }, // A smile, with the face alone.
    laugh: { eyes: 'squeeze', mouth: 'open', blush: 1.35, ears: 4, arms: 'chest', head: { roll: -5, pitch: 6 } },
    surprised: { eyes: 'wide', mouth: 'o', ears: -9, arms: 'half', head: { pitch: 4 }, mark: 'bang' },
    sleepy: { eyes: 'shut', mouth: 'none', ears: 8, head: { roll: 5, pitch: -7 }, mark: 'doze' },
    shy: { eyes: 'small', mouth: 'wavy', blush: 1.7, ears: 16, arms: 'cheeks', head: { roll: -5, pitch: -7, yaw: -8 }, look: [-0.9, 0.7] },
    sad: { eyes: 'half', mouth: 'frown', ears: 20, head: { pitch: -9 }, look: [0, 0.8], mark: 'drop' },
    curious: { eyes: 'wide', ears: -7, head: { roll: 9, pitch: 5 }, mark: 'ask' },
    dizzy: { eyes: 'swirl', mouth: 'wavy', ears: 13, mark: 'swirl' },
    fond: { eyes: 'arc', mouth: 'cat', blush: 1.5, ears: 2, arms: 'chest', head: { roll: 6 }, mark: 'heart' },
    warm: { eyes: 'arc', mouth: 'smile', blush: 1.6, ears: -5, head: { roll: 3, pitch: 3 } },
    proud: { eyes: 'shut', mouth: 'smile', blush: 1.2, ears: -8, arms: 'half', head: { pitch: 11 } },
  };

  const INK = '#5a4046', MOUTH = '#8d4a50', TONGUE = '#ee9c98';

  const none = { eyes: 'open', k: 0, mouth: 'none', blush: 1, ears: 0, arms: [], head: {}, look: [0, 0], mark: null };

  /**
   * What a pose feels, as one table: `feel` is a name or a table with `strength`, or a list of [name, strength] that
   * cross one another. What can be mixed is; the eyes, the mouth and the mark are the strongest feeling's.
   */
  function feelings({ feel = 'plain', strength = 1 }) {
    const all = (Array.isArray(feel) ? feel : [[feel, strength]]).map(([name, k]) => {
      const f = typeof name === 'object' ? name : FEELINGS[name];
      if (!f) throw new Error(`no feeling named "${name}"`);
      return { ...f, k };
    }).filter(({ k }) => k > 0);
    if (!all.length) return none;
    const sum = (read) => all.reduce((total, f) => total + (read(f) || 0) * f.k, 0), main = all.reduce((a, b) => (b.k > a.k ? b : a));
    return {
      eyes: main.eyes || 'open', k: main.k, mouth: main.mouth || 'none', mark: main.mark || null,
      blush: 1 + sum((f) => (f.blush || 1) - 1), ears: sum((f) => f.ears), look: [0, 1].map((i) => sum((f) => f.look?.[i])),
      head: { yaw: sum((f) => f.head?.yaw), pitch: sum((f) => f.head?.pitch), roll: sum((f) => f.head?.roll) },
      arms: all.filter((f) => f.arms).map(({ arms, k }) => ({ to: arms, k })),
    };
  }

  const LINES = { arc: 1, shut: 1, squeeze: 1, swirl: 1 }; // Eyes that are a line. The lids close on the way to one.
  const SIZES = { wide: [1.12, 1.1], small: [1, 0.8] };
  const spiral = (r, side, turns = 2.1) => times(27, (i) => {
    const a = (i / 26) * turns * 2 * Math.PI;
    return [side * r * (0.08 + 0.92 * i / 26) * Math.cos(a), r * (0.08 + 0.92 * i / 26) * Math.sin(a)];
  });

  const cubic = ([a, b, c, d], n = 12) => times(n, (i) => {
    const t = i / n, u = 1 - t;
    return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
  });

  /** The outlines an eye may have, [width, height] about its middle. x > 0 is outward, away from the nose. */
  const EYES = {
    pill: SHAPES.pill,
    oval: SHAPES.oval,
    round: ([w, h]) => times(28, (i) => { // Fuller than an oval.
      const a = (i / 28) * 2 * Math.PI, soft = (v) => Math.sign(v) * Math.abs(v) ** 0.78;
      return [(w / 2) * soft(Math.cos(a)), (h / 2) * soft(Math.sin(a))];
    }),
    almond: ([w, h]) => [ // Two lids that meet in soft corners, the outer one the higher.
      ...cubic([[-w * 0.5, h * 0.14], [-w * 0.42, -h * 0.56], [w * 0.2, -h * 0.72], [w * 0.5, -h * 0.16]]),
      ...cubic([[w * 0.5, -h * 0.16], [w * 0.46, h * 0.5], [-w * 0.24, h * 0.72], [-w * 0.5, h * 0.14]]),
    ],
  };
  const SLANTS = { droop: 0.2, keen: -0.2 }; // A round eye whose upper lid falls outwards or inwards, by this much of its height.

  /** An eye's outline under its upper lid, which covers `lid` of the height and bows with the eye. */
  function lidded(shape, [w, h], lid) {
    const slant = SLANTS[shape] || 0, cover = Math.min(0.46, lid + Math.abs(slant) * 0.7);
    const points = (EYES[slant ? 'round' : shape] || EYES.pill)([w, h]);
    if (!cover) return points;
    return points.map(([a, b]) => { const x = (2 * a) / w; return [a, Math.min(h / 2, Math.max(b, h * (cover - 0.5 + slant * x + 0.1 * (x * x - 0.5))))]; });
  }

  /** The eye on one side (1 is the friend's left, to the viewer's right) as paint items. `k` is how far it is in its mode. */
  function eye(ball, e, side, { mode = 'open', k = 1, blink = 0, look = [0, 0] }, ink) {
    const [w0, h0] = e.size || [13, 32], [x, y] = e.at || [33, 2];
    const { frame } = ball, s = ball.under([side * x + look[0] * 4.5, y + look[1] * 3.5]);
    const facing = ball.lower ? dot(unit([0, 1, 2].map((i) => s[i] / ball.r[i])), frame.view) : ball.facing(s), away = smooth(0.02, 0.36, facing) * (ball.sculpted ? smooth(0, 0.1, ball.ahead(s)) : 1); // The far eye goes behind a snout. On a head of two parts the eyes lie on the cranium, and the bend under them does not turn them away.
    if (away < 0.04) return [];
    // The eye lies on the face: its width and its height foreshorten, though less than they should, to stay an eye.
    const n = unit([0, 1, 2].map((i) => s[i] / ball.r[i])), along = turn(frame.m, unit([0, 1, -0.3 * n[1] * n[2]])); // Upright on the face, whichever way the cheek leans.
    const across = turn(frame.m, unit([n[2], 0, -n[0]])), [lu, lv] = [Math.hypot(across[0], across[1]), Math.hypot(along[0], along[1])];
    const upright = smooth(-0.25, 0.25, lv - lu), wide = mix(0.52, 1, lu) * away ** upright, tall = mix(0.52, 1, lv) * away ** (1 - upright);
    const v = lv > 0.05 ? [along[0] / lv, along[1] / lv] : [across[1] / lu, -across[0] / lu], u = [v[1], -v[0]];
    const hand = lu > 0.05 && u[0] * across[0] + u[1] * across[1] < 0 ? -1 : 1;
    const c = frame.at(ball.place(s));
    const own = e.shape && e.shape !== 'pill', half = own ? Math.min(w0 * 0.72, w0 / 2 + 3) : w0 * 0.72; // Closed, a wide eye is hardly wider than open.
    const lean = (e.tilt || 0) * -side * RAD, [cl, sl] = [Math.cos(lean), Math.sin(lean)]; // Outer corners up, on both sides.
    const put = ([p, q]) => {
      const [a, b] = lean ? [p * cl - q * sl, p * sl + q * cl] : [p, q];
      return [c[0] + a * wide * hand * u[0] + b * tall * v[0], c[1] + a * wide * hand * u[1] + b * tall * v[1]];
    };
    const line = (points, width, color = e.stroke || lineColor(e, ink)) => ({ line: ink(color), width, d: openPath(points.map(put)) });
    const brow = e.brow ? [browOf(e, [w0, h0], side, mode, k, line)] : [];

    if (LINES[mode]) {
      if (k <= 0.5) blink = Math.max(blink, smooth(0.12, 0.5, k));
      else if (mode === 'arc') return [line(spline([[-half, 5], [0, -7], [half, 5]], true), 6), ...brow];
      else if (mode === 'squeeze') return [line([[side * 8, -8], [side * -6, 0], [side * 8, 8]], 5.2), ...brow];
      else if (mode === 'swirl') return [line(spiral(own ? 12.7 : w0 * 0.98, side), 3.4), ...brow];
    }
    if (blink > 0.86 || (mode === 'shut' && k > 0.5)) return [line(spline([[-half, 3], [0, 8], [half, 3]], true), 5), ...brow];

    const [gw, gh] = (SIZES[mode] || [1, 1]).map((g) => mix(1, g, k));
    const w = w0 * gw, h = Math.max(w * 0.5, h0 * gh * (1 - blink * 0.86));
    let pill;
    if (own || e.lid) { // The lid of a sad eye falls further than it rests, and that of a wide one lifts.
      const rest = e.lid || 0, lid = mode === 'half' ? mix(rest, Math.max(0.38, rest + 0.12), k) : mode === 'wide' ? rest * (1 - 0.8 * k) : rest;
      pill = lidded(e.shape || 'pill', [w, h], lid).map(([a, b]) => [a * side, b]);
    } else {
      const lid = mode === 'half' ? -h * mix(0.5, 0.12, k) : -h;
      pill = SHAPES.pill([w, h]).map(([a, b]) => [a, Math.max(b, lid)]);
    }
    const items = [{ fill: ink(e.fill || 'iris'), d: closedPath(pill.map(put)) }];
    if (e.low && h > w) {
      const split = h * (e.split ?? 0.06);
      items.push({ fill: ink(e.low), d: closedPath(pill.map(([a, b]) => put([a, Math.max(b, split + Math.abs(a) * 0.12)]))) });
    }
    if (e.shine) { // One flat spot, on the same side of both eyes, as a light is. The lid takes it with it.
      const { fill, at = [-0.18, -0.24], size = [0.3, 0.2] } = typeof e.shine === 'string' ? { fill: e.shine } : e.shine;
      if (h > h0 * 0.6) items.push({ fill: ink(fill), d: closedPath(SHAPES.oval([w * size[0], h * size[1]]).map(([a, b]) => put([a + w * at[0], b + h * at[1]]))) });
    }
    return [...items, ...brow];
  }

  /** A brow, a short line over an eye, which rises and falls a little with a feeling. */
  function browOf(e, [w, h], side, mode, k, line) {
    const { fill, lift = 9, long = w * 0.9, tilt = 0, width = 4 } = typeof e.brow === 'string' ? { fill: e.brow } : e.brow;
    const y = -h / 2 - lift - ({ wide: 5, arc: 3 }[mode] || 0) * k, rise = Math.tan(tilt * RAD) * (long / 2);
    return line(spline([[-long / 2, y + rise * side], [0, y - long * 0.12], [long / 2, y - rise * side]], true), width, fill);
  }

  // Closed eyes are thin lines, so a pale iris takes its shade there.
  const lineColor = (e, ink) => {
    const name = e.fill || 'iris';
    return PF.lightnessOf(ink(name)) > 0.7 ? PF.shadeOf(ink(name)) : name;
  };

  /** A nose, on the head's surface: it goes where the muzzle takes it, and stands a little proud of its end. A `pair` is two nostrils. */
  function nose(ball, { at = [0, 15], shape = 'dot', size = shape === 'dot' ? [7, 5.5] : [12, 9], fill = INK, pair }, ink) {
    const [w, h] = size, soft = [[0, -h * 0.42], [w * 0.42, -h * 0.4], [w * 0.4, -h * 0.02], [0, h * 0.5], [-w * 0.4, -h * 0.02], [-w * 0.42, -h * 0.4]]; // A triangle, point down.
    const mark = { at, size, ...(shape === 'triangle' ? { points: soft } : { shape: shape === 'dot' ? 'oval' : shape }) };
    const layers = (flip) => [0, 1, 2, 3].flatMap((i) => ball.clip(ball.patch(mark, { flip, lift: h * 0.08 * i }))); // Four, so that it is solid from the side.
    return (pair ? [false, true] : [false]).map((flip) => ({ fill: ink(fill), d: layers(flip).map((loop) => closedPath(loop)).join('') })).filter(({ d }) => d);
  }

  /** The mouth of a feeling or at rest, a name or a line of points, drawn on the head's surface below the eyes; `size` opens it. */
  function mouth(ball, kind, spec, ink, size = 1) {
    if (!kind || kind === 'none' || size < 0.1) return [];
    const grown = (points) => points.map(([a, b, c]) => [a * size, b * size, c]);
    const [x, y] = spec.at || [0, 25], color = ink(spec.ink || INK);
    const lines = {
      cat: [[-10, -2], [-5.5, 3], [0, -1, 1], [5.5, 3], [10, -2]],
      wavy: [[-9, 1], [-4.5, -2], [0, 1], [4.5, -2], [9, 1]],
      frown: [[-7, 4], [0, -1], [7, 4]],
      smile: [[-7, -1], [0, 4], [7, -1]],
      tiny: [[-3.5, -0.5], [0, 1.4], [3.5, -0.5]],
    };
    const drawn = Array.isArray(kind) ? kind : lines[kind];
    if (drawn) return ball.stroke({ points: grown(drawn), at: [x, y] }).map((run) => ({ line: color, width: 3, d: openPath(run) }));
    const paint = (mark, fill) => ball.clip(ball.patch(mark)).map((loop) => ({ fill, d: closedPath(loop) }));
    if (kind === 'o') return paint({ at: [x, y + 1], size: [8 * size, 10 * size] }, ink(spec.fill || MOUTH));
    return [
      ...paint({ at: [x, y], half: grown([[0, -4], [7, -5.5], [10.5, -4.5], [7.5, 6], [0, 9.5]]) }, ink(spec.fill || MOUTH)),
      ...paint({ at: [x, y], half: grown([[0, 1.8], [5.2, 3.6], [4.2, 7], [0, 8.8]]) }, ink(spec.tongue || TONGUE)),
    ];
  }

  /** A pencil mark beside the head, in the picture: the whole vocabulary of a friend without lines. */
  function sign(kind, [x, y], size = 1) {
    const lead = '#6b6470', at = ([a, b]) => [x + a * size, y + b * size];
    const strokes = (width, ...lines) => lines.map((l) => ({ line: lead, width: width * size, d: openPath(l.map(at)) }));
    const shape = (fill, name, box, [dx, dy] = [0, 0]) => [{ fill, d: closedPath(SHAPES[name](box).map(([a, b]) => at([a + dx, b + dy]))) }];
    if (kind === 'bang') return [...strokes(5, [[-7, -16], [-3, 0]], [[8, -14], [6, 0]]), ...strokes(5.4, [[-2, 8], [-1.8, 8.6]], [[5, 8], [5, 8.6]])];
    if (kind === 'ask') return [...strokes(4.6, spline([[-8, -12], [0, -19], [8, -12], [1, -3], [0, 3]], true)), ...strokes(5.2, [[0.4, 11], [0.6, 11.6]])];
    if (kind === 'swirl') return strokes(3.4, spiral(16, 1, 2.4));
    if (kind === 'doze') return [...strokes(3.4, [[-8, 4], [2, 3], [-8, 15], [3, 14]]), ...strokes(3, [[8, -12], [15, -13], [8, -4], [16, -5]])];
    if (kind === 'heart') return shape('#f0a3a0', 'heart', [21, 19]);
    if (kind === 'drop') return shape('#a9cfe6', 'drop', [11, 17], [-14, 34]);
    return [];
  }

  PF.face = { FEELINGS, feelings, eye, nose, mouth, sign };
})(globalThis.PhyFriends);

// lib/fwiends/src/order.js
/*
 * Order: what covers what. Everything drawn is a list of layers, each the picture of one solid or of what lies on one,
 * and each knows how near to us it is over any point of the picture.
 *
 *   PhyFriends.order.sorted(layers)            back to front
 *   PhyFriends.order.among(figure, things)     the items of a figure, and of what it holds, back to front
 *
 * A layer is { body, box, depth(x, y) }. Layers of one `body` (a head and all that is on it, a trunk and its clothes)
 * grow out of one another, so they come in the order they were built in and keep it. Two layers of different
 * bodies, or a limb and the paw at its end, are compared where their pictures overlap, and the nearer covers the other. The same holds for the layers of two
 * figures, so a string may lie over an arm and under the paw at the end of it. A thing that no one part holds, such as a table, is not part of anybody:
 * depth alone says where it lies, and it says so before any two parts of a friend that are about as near as each other.
 */
(function (PF) {
  'use strict';
  const { clamp } = PF.space;
  const GRID = 5, COARSE = 3, SMALL = 900; // Two layers are compared at so many places across and down what they share of the picture, and at fewer if that is less than SMALL square units.
  const SURE = 12; // Units by which one has to be nearer, on average, to go against the order they were given in.
  const WHOLE = 1e6; // At stake where the order is that of whole bodies.
  const CLEAR = 24; // Units past that from which on there is no doubt at all.
  const STANDS = 8; // Times more that is at stake between a friend and a thing that no one part of it holds than between two of its parts.
  const MOST = SURE + CLEAR; // No one place counts for more units than this, so none that comes or goes at an edge turns the order over by itself.

  // How near a solid is over a point of the picture: `depth(x, y)`, or -Infinity beside it.

  /** An ellipsoid of a frame, `by` units larger. One that is `hollow` is the far side alone. */
  function ellipsoid({ m: [e, f, v], t }, { c, r }, by = 0, hollow = false) {
    const s = r.map((k) => 1 / (k + by)), [q, u, w] = [v, e, f].map((row) => row.map((k, i) => k * s[i])), o = c.map((k, i) => (e[i] * t[0] + f[i] * t[1] + v[i] * t[2] + k) * s[i]), a = q[0] * q[0] + q[1] * q[1] + q[2] * q[2];
    return (x, y) => {
      const i = u[0] * x + w[0] * y - o[0], j = u[1] * x + w[1] * y - o[1], k = u[2] * x + w[2] * y - o[2], b = i * q[0] + j * q[1] + k * q[2], under = b * b - a * (i * i + j * j + k * k - 1);
      return under < 0 ? -Infinity : ((hollow ? -Math.sqrt(under) : Math.sqrt(under)) - b) / a;
    };
  }

  /** A row of balls, [x, y, z, radius] in the picture, such as those along a limb. One that is flat has how `deep` it is as a fifth. */
  const balls = (list) => {
    const all = Float64Array.from(list.flatMap(([x, y, z, r, deep = r]) => [x, y, z, 1 / (r * r), deep]));
    return (x, y) => {
      let near = -Infinity;
      for (let i = 0; i < all.length; i += 5) {
        const dx = x - all[i], dy = y - all[i + 1], left = 1 - (dx * dx + dy * dy) * all[i + 3];
        if (left <= 0) continue;
        near = Math.max(near, all[i + 2] + all[i + 4] * Math.sqrt(left));
      }
      return near;
    };
  };

  /** A flat outline of points in the picture: its plane, over all of the outline's box. */
  function flat(points) {
    const c = [0, 1, 2].map((i) => points.reduce((sum, p) => sum + p[i], 0) / points.length);
    let xx = 1, yy = 1, xy = 0, xz = 0, yz = 0; // Seen edge on, it is as near as its middle.
    for (const p of points) { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2]; xx += x * x; yy += y * y; xy += x * y; xz += x * z; yz += y * z; }
    const by = xx * yy - xy * xy, u = (xz * yy - yz * xy) / by, v = (yz * xx - xz * xy) / by;
    return (x, y) => c[2] + u * (x - c[0]) + v * (y - c[1]);
  }

  /** A box about the middle `c`, with half of each of its sides, as [x, y, z] in the picture; or, `round` one of them (0, 1 or 2), the drum that it holds. */
  function slab(c, half, round = null) {
    const { cross, dot } = PF.space, [a, b, d] = half, of = dot(a, cross(b, d)) || 1e-9, faces = [cross(b, d), cross(d, a), cross(a, b)].map((v) => v.map((k) => k / of));
    return (x, y) => { // Along a line towards us each of the three measures goes evenly, from -1 at one face to 1 at the other: within the box all are between.
      let near = Infinity, back = -Infinity, p = 0, q = 0, o = -1;
      for (let i = 0; i < 3; i++) {
        const [u, v, by] = faces[i], at = u * (x - c[0]) + v * (y - c[1]) - by * c[2];
        if (round !== null && i !== round) { p += by * by; q += at * by; o += at * at; continue; }
        if (Math.abs(by) < 1e-9) { if (Math.abs(at) > 1) return -Infinity; continue; }
        near = Math.min(near, Math.max((1 - at) / by, (-1 - at) / by)); back = Math.max(back, Math.min((1 - at) / by, (-1 - at) / by));
      }
      if (round !== null) {
        if (p < 1e-12) { if (o > 0) return -Infinity; } else {
          const under = q * q - p * o;
          if (under < 0) return -Infinity;
          near = Math.min(near, (Math.sqrt(under) - q) / p); back = Math.max(back, (-Math.sqrt(under) - q) / p);
        }
      }
      return near < back ? -Infinity : near;
    };
  }

  /** Two solids grown together. */
  const both = (one, other) => (x, y) => Math.max(one(x, y), other(x, y));

  const meet = (a, b) => a.box[0] + 1 < b.box[2] && b.box[0] + 1 < a.box[2] && a.box[1] + 1 < b.box[3] && b.box[1] + 1 < a.box[3];

  /**
   * How much nearer `a` is than `b` where both are, on average, and how much of the picture that is, as { by, area }; null where they
   * do not meet. The root of a limb, sunk into the trunk, counts like the rest of it: without it the few places round it would decide, and
   * the order would jump as each of them came and went.
   */
  function ahead(a, b) {
    if (!a.depth || !b.depth || !meet(a, b)) return null;
    const left = Math.max(a.box[0], b.box[0]), top = Math.max(a.box[1], b.box[1]), wide = Math.min(a.box[2], b.box[2]) - left, tall = Math.min(a.box[3], b.box[3]) - top;
    const grid = wide * tall < SMALL ? COARSE : GRID;
    let sum = 0, n = 0;
    for (let i = 0; i < grid; i++) for (let j = 0; j < grid; j++) {
      const x = left + ((i + 0.5) / grid) * wide, y = top + ((j + 0.5) / grid) * tall, p = a.depth(x, y);
      if (p === -Infinity) continue;
      const q = b.depth(x, y);
      if (q > -Infinity) { sum += clamp(p - q, -MOST, MOST); n++; }
    }
    return n ? { by: sum / n, area: (n / grid / grid) * wide * tall } : null;
  }

  /**
   * The layers back to front. They are given in the order they have where nothing tells them apart. What lies `apart` from a body, as
   * a tail does from a head, is before all of it or behind all of it, and goes before it with the body that it `goes` with: the layer that is the `whole` of each says.
   * Which of two goes over the other is settled for the pairs one after another, by how much of the picture is at stake and how clear
   * the difference is, and one that would go against those before it is dropped. So what is in doubt gives way, and nothing else moves with it.
   * What each has been found to lie `over` is kept with it, and by how much, for when it is sorted again among others: they start from there, and are not compared once more.
   */
  function sorted(layers) {
    const wholes = new Map(), pairs = []; // Each pair as [what is at stake, the lower, the upper].
    for (const layer of layers) if (layer.whole) wholes.set(layer.body, layer);
    layers.forEach((layer, j) => {
      for (let i = 0; i < j; i++) {
        const low = layers[i];
        if (!meet(low, layer)) continue;
        const sure = low.over && layer.over ? (layer.over.get(low) ?? 0) : low.body === layer.body && !layer.rooted ? Infinity : surely(layer, low, wholes);
        pairs.push(sure < 0 ? [-sure, j, i] : [sure, i, j]);
      }
    });
    pairs.sort((a, b) => b[0] - a[0]);
    const words = Math.ceil(layers.length / 32), under = layers.map(() => new Uint32Array(words)), has = (j, i) => under[j][i >> 5] & (1 << (i & 31)); // All that lies under each, directly or not.
    for (const [sure, i, j] of pairs) {
      if (has(i, j)) continue;
      if (sure) (layers[j].over ||= new Map()).set(layers[i], sure);
      if (has(j, i)) continue;
      for (let k = 0; k < layers.length; k++) if (k === j || has(k, j)) {
        for (let w = 0; w < words; w++) under[k][w] |= under[i][w];
        under[k][i >> 5] |= 1 << (i & 31);
      }
    }
    const height = under.map((row, j) => { let n = 0; for (let i = 0; i < layers.length; i++) if (has(j, i)) n++; return n; }); // More lies under a layer than under any of those.
    return layers.map((_, j) => j).sort((a, b) => height[a] - height[b] || a - b).map((j) => layers[j]);
  }

  /** How surely a layer goes over a `low` one of another body, which was given before it: what is at stake, below 0 where it goes under it. */
  function surely(layer, low, wholes) {
    const one = layer.apart === low.body ? layer : low.apart === layer.body ? low : null, its = one && wholes.get(one.apart);
    if (its) {
      const other = one === layer ? low : layer, shared = other.key < its.key ? ahead(one, other)?.area || 0 : WHOLE; // The layers under the whole are on the far side of it.
      one.first ??= !(ahead(one, its)?.by > SURE || ahead(wholes.get(one.goes), its)?.by > SURE);
      return one.first !== (one === layer) ? shared : -shared;
    }
    const found = ahead(layer, low), free = layer.free || low.free, limb = low.rooted !== layer.rooted && (low.rooted ? layer : low).body === 'trunk'; // A limb grows out of its trunk, and is seldom clear of it.
    return found ? found.area * clamp((found.by + (free ? 0 : SURE * (limb ? 2 : 1))) / (free ? 1 : CLEAR), -1, 1) * (free ? STANDS : 1) : 0;
  }

  /**
   * The items of a figure with what it holds drawn among them. Each thing is { figure, place, at: [x, y, z], scale: [across, down, deep] }: where the
   * thing's own space lies in the figure's, and the name of the part that holds it. That part covers it where neither is clearly nearer, as a paw does a string;
   * with no `place` the thing stands by itself.
   */
  const among = (figure, things) => merged(figure, things).flatMap(({ items }) => items);
  /** The same as layers, back to front. */
  function merged({ items, layers }, things) {
    const stretches = (list, from) => { let n = 0; return list.map((layer) => ({ ...layer, items: from.slice(n, n += layer.n) })); };
    const own = stretches(layers, items), given = own.slice();
    for (const layer of own) Object.assign(layer, { body: 'holder', over: new Map(layer.over.map(([i, sure]) => [own[i], sure])) });
    things.forEach(({ figure, place, at: [x, y, z], scale: [across, down, deep] }, i) => {
      const by = `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${across.toFixed(4)} ${down.toFixed(4)})`, grip = given.findIndex(({ name }) => name === place);
      const thing = stretches(figure.layers, figure.items).map(({ name, firm, box: [l, t, r, b], depth, items }, n) => ({
        name, firm, free: grip < 0, body: firm ? `${i} ${n}` : i, box: [x + l * across, y + t * down, x + r * across, y + b * down], items: items.map((item) => ({ ...item, by })),
        depth: depth && ((u, v) => z + deep * depth((u - x) / across, (v - y) / down)),
      }));
      given.splice(grip < 0 ? given.length : grip, 0, ...thing);
    });
    return sorted(given);
  }

  PF.order = { ellipsoid, balls, flat, slab, both, ahead, sorted, merged, among };
})(globalThis.PhyFriends);

// lib/fwiends/src/figure.js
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
  const { RAD, mix, mix3, clamp, smooth, add, dot, unit, Frame, rotation, turn, times } = PF.space;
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
      this.root = this.stage.child(pose.lean || {}, WAIST, [0, pose.crouch || 0, 0]);
      const t = pose.stand || 0, breath = pose.breath || 0, build = spec.body?.build || [1, 1, 1];
      this.furry = spec.fur !== false && spec.body !== null; // A prop has no body, and grows no fur.
      const sit = { ...SIT, ...(this.furry && FURRY.limbs), ...spec.sit }, stand = { ...STAND, ...spec.standing }; // A friend built another way moves a joint or two.
      this.builds = [sit, stand];
      this.joint = (name) => mix3(sit[name], stand[name], t);
      this.foot = lerpBall(sit.foot, stand.foot, t);
      this.standing = t;
      const seat = SIT.body, tall = STAND.body, { taper, flat } = spec.body || {};
      this.bodyBall = { ...lerpBall(seat, tall, t), taper: taper ?? mix(seat.taper, tall.taper, t), flat: flat ?? mix(seat.flat, tall.flat, t), cheeks: spec.body?.belly || 0 };
      this.bodyBall.r = this.bodyBall.r.map((r, i) => r * build[i] * (i === 1 ? 1 + breath * 0.012 : 1));
      this.bodyRef = { c: seat.c, r: seat.r.map((r, i) => r * build[i]) };
      this.coat = Object.fromEntries(Object.entries(COAT).map(([part, rows]) => [part, this.furry ? fur.tuned(rows, spec.fur?.[part]) : []]));
      this.headShape = { ...HEAD, ...(this.furry && FURRY.head), ...(spec.head?.muzzle && { lower: null }), ...spec.head }; // A snout of its own takes the place of the house's lower part.
      const { head } = this.feeling, own = pose.head || {}, side = -this.root.view[0];
      const angle = (k) => (head[k] || 0) + (own[k] || 0);
      this.headFrame = this.root.child({ yaw: angle('yaw') - LAG * side * Math.abs(side), pitch: angle('pitch'), roll: angle('roll') }, PIVOT, [0, -1.4 * breath, 0]);
      if (spec.body !== null) this.bones = { L: this.limb('L', 1), R: this.limb('R', -1) };
      this.marks = {};
      for (const mark of [].concat(spec.marks || [])) for (const on of [].concat(mark.on || 'head')) (this.marks[on] ||= []).push(mark);
    }

    get ground() { return this.spec.ground ?? mix(SIT.ground, STAND.ground, this.standing); }

    /** Where the limbs of one side are: the joints of the arm and of the leg, on the trunk; the paw's radii; and the middle `c` of the foot, in its own frame, `heel`. */
    limb(name, side) {
      const { spec, root, stage, feeling, pose, foot } = this, at = (p) => [p[0] * side, p[1], p[2]], own = pose.arms && pose.arms[name], part = { ...spec.arms, ...spec.arms?.[name] };
      // The feeling places the arm, and then the pose: at a named place or a point, all of the way or part of it.
      const [sat, stood] = this.builds.map((build) => ['shoulder', 'elbow', 'hand'].map((j) => at(build[j]))), tuck = part.tuck ?? (this.furry && Math.abs(sat[2][0]) < 30 ? 0.8 : 0);
      let arm = sat.map((p, i) => mix3(mix3(p, [sat[2][0] + (2 - i) * 2 * side, p[1], p[2] + (i ? 0 : 8)], tuck), stood[i], this.standing)); // Seated, a foreleg in front stands straight under the chest.
      const natural = lengthOf(...arm);
      for (const { to, k = 1 } of [...feeling.arms, ...(own ? [own.to ? own : { to: own }] : [])]) {
        if (typeof to === 'string') { const [e, h] = ARMS[to].map(at); arm = [arm[0], mix3(arm[1], e, k), mix3(arm[2], h, k)]; } else arm = reached(arm, mix3(arm[2], at(to), k), [0.6 * side, 0.5, -0.6]);
      }
      const paw = part.paw || (this.furry ? [12.8, mix(10.8, 12.4, this.standing), 13.2] : [13.2, 12.6, 13.2]);
      arm = this.strained(arm, natural, paw[0] * CLEAR);

      // The feet stay where they stand while the trunk moves, unless the pose moves them: [outward, down, forward, toes up, toes out, sole down].
      const [dx, dy, dz, toes = 0, out = 0, flat = 0] = (pose.legs && pose.legs[name]) || [0, 0, 0], by = [dx * side, dy, dz], rest = ['hip', 'knee', 'ankle'].map((j) => at(this.joint(j)));
      const heel = (out ? stage.child({ yaw: out * side }, add(rest[2], by)) : stage).child({ pitch: toes }, add(rest[2], by));
      return { arm, natural, paw, leg: reached(rest, root.of(heel.at(add(rest[2], by))), [0.35 * side, 0, 1]), heel, c: add(at(foot.c), by), stands: Math.max(this.standing, flat) >= 0.5 };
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
      for (const [name, frame, p] of [['head', headFrame, c], ['crown', headFrame, [c[0], c[1] - r[1], c[2]]], ['scruff', root, [0, 54, -34]], ['seat', root, [0, 136, 0]]]) out[name] = frame.at(p);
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
        const arm = { fill: 'fur', r: [11, 12.5], ...arms[name] }, leg = { fill: 'fur', r: [16, 14.5], ...legs[name] }, { arm: joints, paw, leg: bones, heel, c, stands } = this.bones[name], [paws, sole] = [this.standing >= 0.5, stands].map((stands) => this.builds[+stands]);
        const at = (p) => [p[0] * side, p[1], p[2]], hand = joints[2], under = mix(9, -10, this.standing); // A leg lies along the trunk when it sits, and comes out from under it when it stands.
        this.tube(`arm${name}`, 18, arm, root, joints, arm.r, side, `arm${name}`); // Under a ruff, as its top is, and the paw over one.
        this.ball(`hand${name}`, 34, arm.hand || (arm.zones ? last(arm.zones).fill : arm.fill), root, { c: hand, r: paw, ref: { c: at(paws.hand), r: paw } }, side); // Over the arm, and over what it holds.
        this.tube(`leg${name}`, under, leg, root, bones, leg.r, side, `leg${name}`);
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
      const hip = add(rump, [out, 0, 0]), { yaw = 0, pitch = 0, roll = 0, wave = 0, phase = 0, floor = Infinity } = typeof this.pose.tail === 'object' ? this.pose.tail : { yaw: this.pose.tail };
      // It bends along its length: the tip goes further than the root, and later if whoever moves it says so. A `wave` runs
      // out along it and grows on the way, so that the tip whips.
      const swung = (p, t) => {
        const k = mix(0.5, 1.2, t), whip = wave && wave * t * Math.sin(2 * Math.PI * (phase - RIPPLE * t));
        return add(hip, turn(rotation({ yaw: yaw * k + 0.6 * whip, pitch: pitch * k, roll: roll * k + whip }), p));
      };
      // It gives way to the ground, `floor` under the feet: no part of it goes below that, or below where the drawing has it at rest.
      const under = mix(SIT.ground, STAND.ground, this.standing) - (this.pose.crouch || 0) + floor, still = shape.path.map((p) => add(hip, p));
      const lie = (p, rest, r) => [p[0], Math.min(p[1], Math.max(under - r, rest[1])), p[2]];
      const points = shape.path.map((p, i) => { const t = i / (shape.path.length - 1); return lie(swung(p, t), still[i], shape.r[Math.round(t * (shape.r.length - 1))]); });
      const away = -this.root.view[2];
      const probe = new Tube(this.root, points, shape.r, 6);
      const near = (probe.z - this.root.at([0, 92, 0])[2]) * 1.5 + 55 * Math.max(-1, Math.min(1, away * 4 - 0.4));
      const key = near > 130 ? near : Math.min(80, near); // Its place where nothing tells it from the rest: over the trunk from behind, and not in among the head's fur, ears and hair.
      const tufts = (part.tufts || []).map((tuft) => {
        const t = tuft.t ?? 0.9, x = t * (points.length - 1), i = Math.min(points.length - 2, Math.floor(x));
        const base = mix3(points[i], points[i + 1], x - i), tip = lie(add(base, tuft.to), add(mix3(still[i], still[i + 1], x - i), tuft.to), 0);
        return { tuft, tube: new Tube(this.root, [base, mix3(base, tip, 0.55), tip], [tuft.r || 9, (tuft.r || 9) * 0.62, 1.2], 5) };
      });
      const paint = ({ tuft, tube }) => this.solid(key, tuft.fill || part.fill, tube);
      this.part('tail', key, 'tail');
      Object.assign(this.current, { apart: 'head', goes: 'trunk' }); // Before the whole head or behind it, never in among its face, ears and hair.
      const wish = part.plume ?? this.spec.fur?.tail, shaggy = this.furry && (wish ?? plume); // A thick tail has them, and any other that asks.
      if (shaggy) { // Locks towards its tip, under its zones and its own tufts.
        const zoneAt = (t) => (shape.zones || []).reduce((c, z) => (t >= z.from && t <= (z.to ?? 1) ? z.fill : c), part.fill);
        const full = new Tube(this.root, points, shape.r), byColor = {}, locks = fur.plume(full, this.root, wish ? { least: 3, ...wish } : {});
        for (const one of locks) (byColor[zoneAt(one.t)] ||= []).push(one);
        for (const [color, list] of Object.entries(byColor)) this.together(key, color, list);
        if (locks.length) this.box = holding([this.box, boxOf(locks.map(({ tip }) => tip))]);
      }
      tufts.filter(({ tuft }) => !tuft.over).forEach(paint);
      this.tube('tail', key, { ...part, zones: shape.zones }, this.root, points, shape.r);
      tufts.filter(({ tuft }) => tuft.over).forEach(paint);
      if (part.coil) this.raw(key, [{ line: this.ink(`${part.fill}Shade`), width: 4, d: openPath(new Tube(this.root, part.coil.map((p) => lie(swung(p, 6 / 7), add(hip, p), 0)), part.coil.map(() => 1)).spine) }]); // The turns of a curled one.
    }

    neck() {
      const part = this.spec.neck;
      if (part.kind === 'roll') { // A thick roll of cloth, such as a hood lying down: its near half, round the neck.
        const { r = 11, at = [0, 62, 0], wide = [41, 35] } = part;
        const face = Math.atan2(this.root.m[2][0], this.root.m[2][2]);
        const points = times(9, (i) => {
          const a = face + ((i / 8) - 0.5) * Math.PI * 1.12;
          return [at[0] + wide[0] * Math.sin(a), at[1] + (part.sag || 5) * Math.cos(a), at[2] + wide[1] * Math.cos(a)];
        });
        this.tube('neck', 30, part, this.root, points, [r * 0.8, r, r * 1.05, r, r * 0.8], 0, 'trunk');
        return;
      }
      const shape = { ...NECK, ...(part.r && { r: part.r }), ...(part.c && { c: part.c }) }, ruff = this.furry && part.hem.n;
      if (ruff) shape.r = [shape.r[0] * 0.92, shape.r[1], shape.r[2]]; // The shoulders of the rice ball show on either side of it.
      const lift = this.bodyBall.r[1] - this.bodyRef.r[1];
      const ball = this.ballOf('neck', this.root, { ...shape, c: add(shape.c, [0, lift * 0.1, 0]), ref: shape });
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
      const head = part.on === 'head', body = head ? 'head' : 'trunk', frame = head ? this.headFrame : this.root;
      const visible = (p) => (head ? this.onHead(p) : this.ahead(p) > 0);
      const keys = head ? { front: 116, behind: 89 } : { front: 24, behind: -16 };
      for (const side of part.pair ? [1, -1] : [1]) {
        const flip = ([x, y, z = 0]) => [x * side, y, z];
        const root = flip(part.at || (part.path && part.path[0]) || [0, 0, 0]);
        const key = part.key ?? (visible(root) ? keys.front : keys.behind) + (part.step || 0);
        const name = part.name ? part.name + (part.pair ? (side > 0 ? 'L' : 'R') : '') : 'extra';
        if (part.wrap) { const { ball } = this.parts[part.wrap]; this.wrap(name, part.key ?? (!head ? 2 : visible(ball.c) ? 116 : 89), part, ball, null, body); }
        else if (part.path) {
          const tube = this.tube(name, key, part, frame, part.path.map(flip), part.r, part.pair ? side : 0, body);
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

  Object.assign(PF, { define, figure, stance, specs, specOf, TAILS, ARMS, PIVOTS: { MIDDLE, WAIST, NECK: PIVOT }, GROUND: { sit: SIT.ground, stand: STAND.ground } });
})(globalThis.PhyFriends);

// lib/fwiends/src/block.js
/*
 * Blocks: figures made of boxes, outside the house body plan. The mascot is one, a few boxes with soft corners, two tall
 * eyes and a blush; it squashes whole, never stands or sits, and shows no feelings: it raises its arms at a greeting or a start.
 * Its head is its body, so all of it turns with the head, feet on the ground. A pose may also move an arm (`arms: { L: degrees }`,
 * or a point for the hand, as a house friend's), `wink` (1 its left eye, -1 its right), and set a `laptop` before it (0 is
 * put away, 1 is open). A prop with corners, such as a ruler, is a block too.
 *
 *   { kind: 'block', ground, palette, soft, boxes: [{ at, size, fill, axis, soft, arm, joint, pivot, marks }, { path, r, fill }], eyes, blush, laptop }
 *
 * A box is lit on the two faces across its `axis` (2, front and back, unless given) and in the one shade on the rest. One
 * with a `joint` turns about its `pivot` by the angles that `pose.joints` has under that name, and is found by the name
 * among the places. Its `marks` are outlines, or a `line`, on one lit face (`side` 1 the front, -1 the back). `soft` is
 * how round the corners are: the mascot's 0.17, and a prop's 0.06; a box with 1 of its own is a round one, such as a cup. With a
 * `taper` its back face is that share as wide, as a lampshade's is. One with a `path` is a tube along it, `r` thick, for a handle or a leg.
 * The boxes of a prop cover one another by how near they are; the mascot's keep the order of their middles.
 */
(function (PF) {
  'use strict';
  const { Frame, RAD, add, clamp, cross, dot, mix3, unit, quat } = PF.space;
  const { Tube } = PF, { SHAPES, hull, openPath, outline } = PF.contour, { slab, flat, balls, sorted } = PF.order;

  // The outline of a box from the front: a superellipse, so its edges are bowed a little and its corners soft.
  const outlines = {}, bowedBy = (soft) => (outlines[soft] ||= Array.from({ length: 48 }, (_, i) => {
    const a = ((i + 0.5) / 48) * 2 * Math.PI, bow = (v) => Math.sign(v) * Math.abs(v) ** soft;
    return [bow(Math.cos(a)), bow(Math.sin(a))];
  }));
  const RISE = { happy: 26, laugh: 20, fond: 14, surprised: 34 }; // Degrees the arms rise.
  const LONGEST = 1.5; // Times its own length that an arm may stretch to reach: it is a stub, and no trunk.
  const EDGE = 1.5; // Half the line round a box.

  /** The box round points, with the line round them. */
  const grown = (points) => { const [xs, ys] = [0, 1].map((i) => points.map((p) => p[i])); return [Math.min(...xs) - EDGE, Math.min(...ys) - EDGE, Math.max(...xs) + EDGE, Math.max(...ys) + EDGE]; };

  /** The rotation that takes one direction to another by the shortest way. */
  const aim = (from, to) => {
    const axis = cross(from, to), angle = Math.atan2(Math.hypot(...axis), dot(from, to)) / RAD;
    return quat.about(angle > 179.9 ? [0, 1, 0] : axis, angle);
  };

  PF.block = function block(spec, pose, view) {
    const ink = PF.inks(spec.palette), items = [], parts = {}, places = {}, solids = [], { ground, eyes, blush } = spec, k = pose.strength ?? 1;
    const softness = spec.soft ?? (eyes ? 0.17 : 0.06), bowed = bowedBy(softness), squash = (pose.breath || 0) * 0.012 + (pose.squash || 0);
    const root = new Frame(view).child(pose.q || pose, [0, ground - 60, 0]).child({ yaw: pose.head?.yaw || 0 });
    const at = ([x, y, z]) => root.at([x * (1 + squash * 0.5), ground + (y - ground) * (1 - squash), z]);
    let layer = null; // What is painted now: { name, box, depth }, as a figure has them.
    const draw = (item) => items.push({ layer, ...item });
    const paint = (key, color, points, edge = color) => draw({ key, fill: ink(color), line: ink(edge), width: 2 * EDGE, d: `M${points.map(PF.contour.pt).join('L')}Z` });
    const solid = (name, depth, key, color, points, edge) => { layer = { name, box: grown(points), depth }; for (const [x, y] of points) solids.push([x, y, EDGE]); paint(key, color, points, edge); };

    /** One box and its marks: `on` places a point of its own on the figure, and `from` is the point whose depth it is drawn at. */
    const box = ({ at: c, size, fill = 'fur', axis = 2, marks = [], joint, soft, taper = 1 }, on = (p) => p, from = on([c[0], c[1], c[2] || 0]), name = joint || 'box') => {
      const [u, v] = [[1, 2], [0, 2], [0, 1]][axis], round = Math.min(5, size[axis] / 2), bowed = bowedBy(soft ?? softness);
      const point = (i, j, out) => { const p = [c[0], c[1], c[2] || 0]; p[u] += i; p[v] += j; p[axis] += out; return at(on(p)); };
      const cap = (side, inset = 0, wide = side < 0 ? taper : 1) => bowed.map(([i, j]) => point((size[u] / 2 - inset) * wide * i, (size[v] / 2 - inset) * wide * j, (size[axis] / 2 - round + inset) * side));
      const facing = (point(0, 0, 100)[2] - point(0, 0, 0)[2]) / 100, front = facing >= 0 ? 1 : -1; // How squarely the first lit face is towards us.
      const key = root.at(from)[2] * 0.01, near = cap(front), far = cap(-front), sides = hull([...near, ...far, ...cap(front, round), ...cap(-front, round)]);
      parts[`box${Object.keys(parts).length}`] = { box: { near, far } };
      const middle = at(on([c[0], c[1], c[2] || 0])), half = [0, 1, 2].map((i) => add(at(on([0, 1, 2].map((k) => (c[k] || 0) + (k === i ? size[i] / 2 : 0)))), middle, -1));
      solid(name, slab(middle, half, (soft ?? softness) < 0.9 ? null : axis), key, `${fill}Shade`, sides, fill); // The sides, in the one shade with a lit edge, and the face towards us over them.
      if (Math.abs(facing) > 0.04) paint(key, fill, near);
      for (const { side = 1, ...mark } of marks) {
        if (side * facing < 0.04) continue;
        const put = ([i, j]) => point(i, j, side * (size[axis] / 2 + 0.5));
        if (mark.line) draw({ key, line: ink(mark.fill), width: mark.width || 3, d: openPath(mark.line.map(put)) });
        else { paint(key, mark.fill, outline(mark).map(put)); items[items.length - 1].width = 1; }
      }
    };

    /** A tube, in its color and with no lit face. */
    const tube = ({ path, r, fill = 'fur' }) => {
      const limb = new Tube(root, path, r), all = limb.spine.map(([x, y, z], i) => [x, y, z, limb.r[i]]);
      parts[`box${Object.keys(parts).length}`] = { tube: limb };
      layer = { name: 'tube', box: limb.box, depth: balls(all) };
      for (const [x, y, , w] of all) solids.push([x, y, w]);
      draw({ key: limb.z * 0.01, fill: ink(fill), d: limb.path() });
    };

    /** An arm turns about its shoulder, by degrees or towards a point of the figure, given as for its left, for which it may stretch. */
    const arm = (b) => {
      const side = Math.sign(b.at[0]), name = side > 0 ? 'L' : 'R', [w, h, depth] = b.size, own = pose.arms?.[name] ?? 0;
      const { to, k: share = 1 } = own.to === undefined ? { to: own } : own, reaches = Array.isArray(to);
      const shoulder = [b.at[0] - side * (w / 2), b.at[1], b.at[2] || 0], rise = (RISE[pose.feel] || 0) * k + (reaches ? 0 : to * share);
      let limb = new Frame().child({ roll: -side * rise }, shoulder), long = w;
      if (reaches) {
        const way = mix3(add(limb.at(add(shoulder, [side * w, 0, 0])), shoulder, -1), add([to[0] * side, to[1], to[2] || 0], shoulder, -1), share);
        long = clamp(Math.hypot(...way), w, w * LONGEST);
        limb = new Frame().child(aim([side, 0, 0], unit(way)), shoulder);
      }
      box({ ...b, at: [shoulder[0] + side * (long / 2), shoulder[1], shoulder[2]], size: [long, h, depth] }, (p) => limb.at(p), reaches ? undefined : shoulder.map((v, i) => (i ? v : b.at[0])), `hand${name}`); // One that only rises keeps its place among the rest.
      places[`hand${name}`] = at(limb.at(add(shoulder, [side * long, 0, 0])));
    };

    let skin = 0; // How many of the items are the first box, which has the face.
    for (const b of spec.boxes) {
      if (b.arm) arm(b);
      else if (b.path) tube(b);
      else if (b.joint) {
        const limb = new Frame().child(pose.joints?.[b.joint] || {}, b.pivot);
        box(b, (p) => limb.at(p));
        places[b.joint] = at(limb.at(b.at));
      } else box(b);
      skin ||= items.length;
    }
    if (pose.laptop) { // Two slabs, hinged at the far edge: the lid lies shut on the base and opens past upright.
      const { width: w, near, far, fill } = spec.laptop, open = Math.min(1, pose.laptop) * 105 * RAD, long = far - near;
      const board = (color, edges, key) => { const points = edges.flatMap(([y, z]) => [at([-w / 2, ground - y, z]), at([w / 2, ground - y, z])]); solid('laptop', flat(points), key, color, hull(points)); };
      const lid = (up, along) => [8 + along * Math.sin(open) + up * Math.cos(open), far - along * Math.cos(open) + up * Math.sin(open)];
      const key = (z) => root.at([0, ground, z])[2] * 0.01;
      board(`${fill}Shade`, [[0, near], [0, far], [8, near], [8, far]], key((near + far) / 2));
      board(fill, [lid(0, 0), lid(0, long), lid(5, 0), lid(5, long)], key(far));
    }
    const { at: [x, y, z = 0], size: [, high, deep] } = spec.boxes.find(({ size }) => size) || { at: spec.boxes[0].path[0], size: [0, 0, 0] };
    if (eyes && root.view[2] > 0.04) {
      ({ layer } = items[0]);
      const { key } = items[0], others = items.splice(skin), look = pose.look || [0, 0], shut = (side) => Math.max(pose.blink || 0, side * (pose.wink || 0));
      for (const side of [-1, 1]) {
        const on = (part, shape, by = [0, 0]) => shape.map(([i, j]) => at([part.at[0] * side + by[0] + i, part.at[1] + by[1] + j, z + deep / 2 + 0.5]));
        const w = eyes.size[0] / 2, by = [look[0] * w, look[1] * 6];
        const arc = (y, bow) => draw({ key, eye: true, line: ink('iris'), width: 6.5, d: openPath(on(eyes, [[-w * 1.3, y], [0, bow], [w * 1.3, y]], by)) });
        if (blush) paint(key, 'blush', on(blush, SHAPES.oval(blush.size)));
        if (pose.feel === 'happy' && k > 0.5) arc(5, -7);
        else if (shut(side) > 0.86) arc(0, 4);
        else { paint(key, 'iris', on(eyes, bowed.map(([i, j]) => [i * w, j * (1 - shut(side) * 0.86) * eyes.size[1] / 2]), by)); items[items.length - 1].eye = true; }
      }
      items.push(...others); // The face has the body's own place, so whatever is as near or nearer covers it.
    }
    items.sort((p, q) => p.key - q.key);
    Object.assign(places, { mass: at([x, y, z]), head: at([x, y, z]), crown: at([x, y - high / 2, z]) });
    let layers = [], last = null; // Runs of items of one solid.
    for (const { key, layer: own, ...item } of items) { if (own !== last) layers.push({ ...own, body: layers.length, firm: true, items: [] }); last = own; layers[layers.length - 1].items.push(item); }
    if (!eyes) layers = sorted(layers); // The solids of a prop lie one before another as they are; one with a face keeps its places.
    return { items: layers.flatMap(({ items }) => items), layers: layers.map(({ items, ...layer }) => ({ ...layer, n: items.length })), ground, at: places, frame: root, parts, solids, box: grown(solids) };
  };
})(globalThis.PhyFriends);

// lib/fwiends/src/cast.js
/*
 * The cast: who each friend belongs to, which media its owner has agreed to, and who knows whom.
 * The data is lib/fwiends/characters/cast.js; this file only answers questions about it.
 */
(function (PF) {
  'use strict';
  const cast = {
    host: null, friends: {}, order: [],
    define({ host, friends, know = [], optIn = [] }) {
      const has = (pairs) => new Set(pairs.map((pair) => [...pair].sort().join('+')));
      Object.assign(cast, { host, friends, order: Object.keys(friends), pairs: has(know), touching: has(optIn) });
    },
    /** Whether the owner of a friend has agreed to a medium: 'gallery' (anything on the page) or 'video'. */
    agreed: (id, medium) => Boolean(cast.friends[id]?.agreed.includes(medium)),
    /** Whether two friends may stand side by side and talk: the host knows everyone. */
    know: (a, b) => a === cast.host || b === cast.host || cast.pairs.has([a, b].sort().join('+')),
    mayTouch: (a, b) => cast.touching.has([a, b].sort().join('+')),
  };
  PF.cast = cast;
})(globalThis.PhyFriends);

// lib/fwiends/src/paint.js
/*
 * Paint: a figure as SVG, on paper, in colored pencil.
 *
 * One pencil draws everybody. Its grain is a property of the sheet, so it keeps its size in pixels
 * whatever the size of the friend; the strokes run one way, as a hand's do. On a dark sheet the
 * same drawing is cut out of paper, with a narrow margin left round it.
 *
 * The grain is three layers of noise, which are most of the work of a picture and never change. A still has the noise
 * itself, so that its SVG stands alone; what moves is drawn through a picture of it, made once (`Pencil`).
 */
(function (PF) {
  'use strict';
  const SLANT = -40; // Degrees of the pencil strokes.
  const PAPER = '#fbf9f3';
  const { n1 } = PF.contour, { RAD, clamp } = PF.space;
  const NS = 'http://www.w3.org/2000/svg';

  /** The start of a filter over a `region`, and the noise that lets the paper through as `grain`, for a drawing at `scale` pixels per unit: the strokes, the paper's tooth, and patches where the hand pressed more lightly. */
  const opened = (id, [x, y, w, h]) => `<filter id="${id}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">`;
  const pressed = (scale) => (3 * Math.min(1, 0.62 + scale * 0.3)).toFixed(3); // A small drawing shows less of the paper's tooth.
  function noise(scale) {
    const f = (perPixel) => (perPixel * scale).toFixed(4), press = pressed(scale);
    const layer = (name, frequency, octaves, seed) => `<feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="${octaves}" seed="${seed}" result="${name}"/>`;
    return layer('lines', `${f(0.035)} ${f(0.8)}`, 2, 11) + layer('tooth', f(1.1), 1, 7) + layer('pressure', f(0.02), 2, 4)
      + '<feComposite in="lines" in2="tooth" operator="arithmetic" k2="0.6" k3="0.25" result="grain"/>'
      + '<feComposite in="grain" in2="pressure" operator="arithmetic" k2="1" k3="0.35" result="mix"/>'
      + `<feColorMatrix in="mix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -${press} ${(0.9 + 0.6 * press).toFixed(3)}" result="grain"/>`;
  }
  /** The drawing cut out of paper, as `paper`: with a margin of `cut` units round it, or none. The greater the `slope`, the harder its edge; at 4.4 or less there would be paper everywhere. */
  const paper = (cut, slope = 14, from = 'SourceGraphic') => (cut
    ? `<feGaussianBlur in="${from}" stdDeviation="${cut * 0.8}" result="soft"/><feComponentTransfer in="soft" result="shape"><feFuncA type="linear" slope="${slope}" intercept="${(0.5 - 0.1143 * slope).toFixed(3)}"/></feComponentTransfer>`
    : `<feOffset in="${from}" result="shape"/>`) + `<feFlood flood-color="${PAPER}"/><feComposite in2="shape" operator="in" result="paper"/>`;
  const over = (top) => `<feMerge><feMergeNode in="paper"/><feMergeNode in="${top}"/></feMerge></filter>`;

  /** The filter, for a drawing at `scale` pixels per unit, over a `region` of the slanted sheet. `cut` leaves a paper margin of that many units. */
  const pencilFilter = (id, scale, cut, region) => opened(id, region) + noise(scale)
    + '<feComposite in="SourceGraphic" in2="grain" operator="in" result="strokes"/>' + paper(cut) + over('strokes');

  const ASIDE = 32; // Pixels between a drawing and the picture of its grain.
  /**
   * The same, over a sheet of pixels, from a picture of the grain that lies on `box`: paper wherever a stroke lets it
   * through. The picture lies beside the drawing, one sheet down and out of sight, and the filter moves it over the drawing:
   * a picture that a filter loads for itself (`feImage`) is sent to the graphics card anew for every frame.
   */
  const bakedFilter = (id, cut, [x, y, w, h]) => {
    const box = `x="${x}" y="${y}" width="${w}" height="${h}"`;
    return `<filter id="${id}" x="${x}" y="${y}" width="${w}" height="${2 * h + ASIDE}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">`
      + `<feOffset in="SourceGraphic" ${box} result="drawing"/><feOffset in="SourceGraphic" dy="${-h - ASIDE}" ${box} result="grain"/>`
      + `<feComposite in="grain" in2="drawing" operator="atop" result="strokes"/>${cut ? paper(cut, clamp(3 * cut, 4.5, 14), 'drawing') + over('strokes') : '</filter>'}`;
  };

  /** Keeps what is made for a scale and a box; `now` is what has been made already. */
  const kept = (make) => {
    const all = {}, made = {}, keyed = (scale, box) => [scale, ...box].map((v) => v.toFixed(3)).join();
    return Object.assign((scale, box) => { const key = keyed(scale, box); return (all[key] ||= make(scale, box).then((it) => (made[key] = it))); }, { now: (scale, box) => made[keyed(scale, box)] });
  };
  /** The grain on a `box` of pixels about the middle of the sheet, for a drawing at `scale` pixels per unit, on a canvas: paper, wherever a stroke lets it through. */
  const grain = kept(async (scale, [x, y, w, h]) => {
    const reach = Math.hypot(Math.max(-x, x + w), Math.max(-y, y + h)) / scale, region = [-reach, -reach, 2 * reach, 2 * reach];
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${NS}" viewBox="${[x, y, w, h].map((v) => v / scale).join(' ')}" width="${w}" height="${h}">${opened('g', region)}${noise(scale)}<feFlood flood-color="${PAPER}"/><feComposite in2="grain" operator="out"/></filter>`
      + `<g transform="rotate(${SLANT})"><rect x="${-reach}" y="${-reach}" width="${2 * reach}" height="${2 * reach}" filter="url(#g)"/></g></svg>`)}`;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
    canvas.getContext('2d', { willReadFrequently: true }).drawImage(image, 0, 0);
    return canvas;
  });
  /** The same as an address, of a picture that is loaded already, so that a drawing is never seen without it. */
  const baked = kept(async (scale, box) => {
    const canvas = await grain(scale, box), image = new Image();
    image.src = URL.createObjectURL(await new Promise((done) => { canvas.toBlob(done); }));
    await image.decode();
    return image.src;
  });

  const dense = () => Math.min(2, globalThis.devicePixelRatio || 1);
  /** The pixels of the screen, about the middle of a drawing `w` by `h` of them, on which the picture of its grain lies: whole ones, or its grain would blur. */
  const pixelsOf = (w, h, scale, box) => [Math.floor(w / 2 + box[0] * scale) - w / 2, Math.floor(h / 2 + box[1] * scale) - h / 2, Math.ceil(box[2] * scale) + 1, Math.ceil(box[3] * scale) + 1];
  /** Makes the picture of the grain ahead, for a `Drawing` that will be `wide` by `tall` on the page. */
  function bake(wide, tall, view = VIEW.sit) { const [w, h] = [wide, tall].map((v) => v * dense()), scale = w / view[2]; return baked(scale, pixelsOf(w, h, scale, boxOf(view))); }

  /** The pencil of an SVG that moves: the noise itself until the picture of it is ready, and from then on that. */
  class Pencil {
    constructor(svg, id) {
      this.svg = svg; this.id = id; this.defs = svg.querySelector('defs'); [this.slant, this.back] = ['.pf-slant', '.pf-back'].map((name) => svg.querySelector(name));
      new ResizeObserver(() => this.set(...this.last)).observe(svg);
    }

    /**
     * Sets it for the size the SVG now has, of `wide` units, a paper margin of `cut` units and a drawing that stays within
     * `box`, about the middle of the sheet.
     */
    set(wide, cut, box) {
      this.last = [wide, cut, box];
      const { svg } = this, at = svg.getBoundingClientRect(), [w, h] = [svg.clientWidth || at.width || 160, svg.clientHeight || at.height || 160].map((v) => v * dense());
      const scale = w / wide, key = `${w.toFixed(1)} ${h.toFixed(1)} ${cut}`;
      if (key === this.key) return;
      this.key = key;
      const pixels = pixelsOf(w, h, scale, box), lay = (picture) => this.sheet(bakedFilter(this.id, cut * scale, pixels), (way) => `scale(${scale ** -way})`, picture, pixels), have = baked.now(scale, pixels);
      if (have) { clearTimeout(this.settling); lay(have); return; }
      const reach = Math.max(-box[0], -box[1], box[0] + box[2], box[1] + box[3]) * Math.SQRT2;
      this.sheet(pencilFilter(this.id, scale, cut, [-reach, -reach, 2 * reach, 2 * reach]), (way) => `rotate(${way * SLANT})`);
      clearTimeout(this.settling); // It is made when the size has stayed the same for a moment, not for each on the way to it.
      this.settling = setTimeout(() => baked(scale, pixels).then((picture) => { if (key === this.key) lay(picture); }, () => { /* The noise does as well, more slowly. */ }), 150);
    }

    /** Lays the filter on a sheet that is slanted or scaled, `turned(1)`, with the drawing turned back on it, `turned(-1)`, and the picture of its grain, if there is one, beside it. */
    sheet(filter, turned, picture = null, [x, y, w, h] = []) {
      this.defs.innerHTML = filter;
      this.grain?.remove();
      this.grain = picture && this.back.parentNode.insertBefore(document.createElementNS(NS, 'image'), this.back);
      if (picture) for (const [name, value] of Object.entries({ href: picture, x, y: y + h + ASIDE, width: w, height: h, preserveAspectRatio: 'none', 'pointer-events': 'none' })) this.grain.setAttribute(name, value);
      this.slant.setAttribute('transform', turned(1));
      this.back.setAttribute('transform', turned(-1));
    }
  }

  /** The attributes of a shape's path. A hairline of its own color, as wide as the pencil's group says, joins it to its neighbors and softens its points. */
  const attributes = (item, clip) => ({
    fill: item.fill || 'none', stroke: item.line || item.fill, 'stroke-width': item.width || null, 'clip-path': clip === null ? null : `url(#${clip})`, transform: item.by || null, d: item.d,
  });
  /** Calls `each(item, i, clip)` with the name of the clip of each shape, or null, and returns the clips, by their paths. Shapes with the same path to be cut by share one. */
  function clipped(items, id, each) {
    const clips = new Map();
    items.forEach((item, i) => {
      if (item.clip && !clips.has(item.clip)) clips.set(item.clip, `${id}-${clips.size}`);
      each(item, i, item.clip ? clips.get(item.clip) : null);
    });
    return clips;
  }
  const text = (attrs) => Object.entries(attrs).filter(([, v]) => v !== null).map(([k, v]) => `${k}="${v}"`).join(' ');

  /** The pencil's group: turned one way for the filter and back for the drawing, so that the grain slants. */
  const inPencil = (filter, inner) => `<g class="pf-slant" transform="rotate(${SLANT})"><g filter="url(#${filter})"><g class="pf-back" transform="rotate(${-SLANT})" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round">${inner}</g></g></g>`;

  const VIEW = { sit: [-152, -172, 304, 312], stand: [-152, -172, 304, 366] };

  /** As far as any friend reaches about its middle, whichever way up, from the middle of the view it is seen in; and the same on the slanted sheet. */
  const REACH = 225;
  const boxOf = ([x, y, w, h]) => [-x - w / 2 - REACH, PF.PIVOTS.MIDDLE[1] - y - h / 2 - REACH, 2 * REACH, 2 * REACH];
  function regionOf(view) {
    const [x, y, w, h] = boxOf(view), dx = x + REACH, dy = y + REACH, c = Math.cos(SLANT * RAD), s = Math.sin(SLANT * RAD);
    return [dx * c + dy * s - REACH, dy * c - dx * s - REACH, w, h];
  }

  /** A whole SVG as text, for a still. */
  function still(friend, pose = {}, { width = 256, view = VIEW[pose.stand ? 'stand' : 'sit'], dark = false, id = 'pf-still' } = {}) {
    const scale = width / view[2];
    const cx = view[0] + view[2] / 2, cy = view[1] + view[3] / 2;
    let paths = '';
    const clips = clipped(PF.figure(friend, pose).items, id, (item, i, clip) => { paths += `<path ${text(attributes(item, clip))}/>`; });
    return `<svg xmlns="${NS}" viewBox="${view.join(' ')}" width="${width}" height="${Math.round((width * view[3]) / view[2])}">`
      + `<defs>${pencilFilter(id, scale, dark ? 3 : 0, regionOf(view))}${Array.from(clips, ([d, name]) => `<clipPath id="${name}"><path d="${d}"/></clipPath>`).join('')}</defs>`
      + `<g transform="translate(${cx} ${cy})">${inPencil(id, `<g transform="translate(${-cx} ${-cy})">${paths}</g>`)}</g></svg>`;
  }

  const make = (parent, tag) => parent.appendChild(document.createElementNS(NS, tag));
  /** Gives an element the attributes that have changed. It keeps the last ones itself, since asking the document for them is slow. */
  function put(element, attrs) {
    const was = element.pfWas || {};
    for (const name in attrs) if (attrs[name] !== was[name]) { if (attrs[name] === null) element.removeAttribute(name); else element.setAttribute(name, attrs[name]); }
    element.pfWas = attrs;
  }

  /** Draws a figure's shapes into a group, with their clips in `defs`, reusing the elements of both. */
  function repaint(group, defs, items, id) {
    const paths = (group.pfPaths ||= []), cuts = (defs.pfPaths ||= []);
    const clips = clipped(items, id, (item, i, clip) => put(paths[i] ||= make(group, 'path'), attributes(item, clip)));
    let n = 0;
    for (const [d, name] of clips) { if (!cuts[n]) { const clip = make(defs, 'clipPath'); clip.id = name; cuts[n] = make(clip, 'path'); } put(cuts[n++], { d }); }
    while (paths.length > items.length) paths.pop().remove();
    while (cuts.length > n) cuts.pop().parentNode.remove();
  }

  /** A pose as a key: two poses with the same one draw the same picture, to a twentieth of a unit or a degree, or a thousandth of what goes from 0 to 1. */
  const keyOf = (pose) => JSON.stringify(pose, (_, v) => (typeof v !== 'number' ? v : Math.abs(v) <= 1 ? Math.round(v * 1000) / 1000 : Math.round(v * 20) / 20));

  /** A living drawing in an element: `draw(pose)` repaints it, reusing its paths. */
  class Drawing {
    constructor(host, friend, { view = VIEW.sit, label = '', holds = null } = {}) {
      Object.assign(this, { host, friend, view, holds }); // `holds` is a thing in its paw, as an actor of a scene has it (scene.js).
      this.id = `pf-${friend}-${(Drawing.count = (Drawing.count || 0) + 1)}`;
      const [x, y, w, h] = view, cx = x + w / 2, cy = y + h / 2;
      host.innerHTML = `<svg xmlns="${NS}" viewBox="${view.join(' ')}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>`
        + `<defs></defs><defs></defs><g transform="translate(${cx} ${cy})">${inPencil(this.id, `<g transform="translate(${-cx} ${-cy})"><g class="pf-figure"></g></g>`)}</g></svg>`;
      this.svg = host.firstElementChild;
      this.group = this.svg.querySelector('.pf-figure');
      this.pencil = new Pencil(this.svg, this.id);
      this.over = null;
      this.sheet();
    }

    /** Sets the pencil for the size and the sheet the drawing is on. Call it when either changes. */
    sheet(dark = matchMedia('(prefers-color-scheme: dark)').matches) {
      this.pencil.set(this.view[2], dark ? 3 : 0, boxOf(this.view));
    }

    draw(pose) {
      const { group } = this;
      const figure = PF.figure(this.friend, pose), { parts, at } = figure, thing = this.holds;
      const items = thing ? PF.order.among(figure, [PF.holding({ friend: this.friend, pose }, figure, thing, thing.friend)]) : figure.items;
      this.at = at; // Where its parts are.
      repaint(group, this.svg.children[1], items, this.id);
      const { hop = 0, squash = 0 } = pose, ground = PF.GROUND.sit;
      group.setAttribute('transform', hop || squash ? `translate(0 ${(-hop + ground * squash).toFixed(1)}) scale(${(1 + squash * 0.5).toFixed(3)} ${(1 - squash).toFixed(3)})` : '');
      if (!this.over) return;
      this.over.innerHTML = PF.construction(parts);
      this.over.setAttribute('transform', group.getAttribute('transform'));
    }

    /** Lays the friend's construction over its drawing, which fades beneath it, or takes it away. It shows from the next `draw`. */
    trace(on) {
      this.over?.remove();
      this.over = on ? this.svg.appendChild(document.createElementNS(NS, 'g')) : null;
      this.over?.setAttribute('class', 'pf-construction');
      this.svg.children[2].setAttribute('opacity', on ? 0.3 : 1);
    }
  }

  Object.assign(PF, { still, Drawing, VIEW, PAPER, paint: { Pencil, inPencil, repaint, keyOf, grain, bake } });
})(globalThis.PhyFriends);

// lib/fwiends/src/motion.js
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

// lib/fwiends/src/scene.js
/*
 * Scenes: several friends on one sheet, drawn by one pencil, each at its own depth.
 *
 *   const scene = new PhyFriends.Scene(host, { width: 1280, height: 720, rule: 575, unit: 0.95 });
 *   scene.draw({ phy: { x: 0, z: 40, pose }, balloon: { pin: ['string', x, up], pose } });
 *
 * The set is measured in the friends' own units: x from the middle, `up` above the front rule, and z
 * towards the reader, who is `focus` away. What is nearer is larger, lower and over the rest. `scene.camera`,
 * { x, up, zoom }, looks at another part of it.
 *
 * With a `yaw` or a `pitch`, in degrees, the camera goes round the point { x, up, z } that it looks at, to the right and up, and one
 * rotation (`scene.view`) turns the ground, the friends and the props alike. It looks from far off, through a long lens: nothing is larger
 * for being nearer, so whatever stands on a spot of the ground stays on it from every side.
 *
 *   scene.camera = { up: 90, yaw: 30, pitch: 40 };
 *
 * Two angles lock where the camera looks straight down, so one that a hand turns has `q` in their place, a quaternion: how the set is
 * turned before it. It goes over the top, underneath and upside down like any other way (`PF.space.quat`, and `Pieces.round` for a hand).
 *
 *   scene.camera = { up: 90, q: quat.mul(quat.about([-dy, dx, 0], degrees), q) };
 *
 * What somebody holds is an actor `on` a place of theirs, and is drawn among their parts, each by how near it is: a string
 * over the arm and the ear, and under the paw that is closed on it.
 *
 *   scene.draw({ phy: { x: 0, pin: 'handL', up: 300, pose }, balloon: { on: ['phy', 'handL'], pin: 'string', pose } });
 *
 * With no place, `on: ['phy']`, it is where its own x and up say, and only sorted among those parts: a cup that hands are closing on.
 *
 * `scene.paper`, { x: [left, right], z: [back, front], every, margin }, is a sheet of ruled paper on the ground, which goes round with it.
 *
 * Whoever stands on the ground has a few strokes of graphite under it, where it touches. They are drawn on the sheet, not on
 * the friend, and get shorter as it leaves: a contact, and no shadow.
 */
(function (PF) {
  'use strict';
  const { Pencil, inPencil, repaint, keyOf } = PF.paint, { smooth, rotation, quat, turn, unturn, add, cross, unit, times } = PF.space, { hull } = PF.contour;
  const NS = 'http://www.w3.org/2000/svg';
  const FALL = 0.3; // How far down the sheet a unit towards the reader comes.
  const HATCH = { apart: 5, long: 15, near: 11 }; // Units between two strokes of a contact, the longest of them, and how far off the ground the last of them goes.
  const SLOPE = [-0.77, 0.64]; // The way of the pencil, as in paint.js.
  const SOLE = 5; // How far up a round thing the ground gives way to it: its patch is as large as it is there.
  const LEVEL = rotation(); // The view of a camera that has no turn.

  /** Where a figure is held: at a place of its own by name, at a point of its trunk, or by its feet. */
  const placeOf = ({ ground, at, frame }, pin, view) => (!pin ? turn(view, [0, ground, 0]) : Array.isArray(pin) ? frame.at(pin) : at[pin]);
  /** How much wider and how much taller a pose makes a friend. A block squashes itself. */
  const squashed = (friend, { squash = 0 } = {}) => (PF.specOf(friend).kind === 'block' ? [1, 1] : [1 + squash * 0.5, 1 - squash]);

  /** A thing that an actor holds, or that is by itself among its parts, as `order.among` takes it. */
  function holding(actor, figure, { friend, pose = {}, pin, size = 1, x = 0, up = 0, z = 0, on: [, place] }, name, view = LEVEL) {
    const thing = PF.figure(friend ?? name, pose, view), own = actor.size ?? 1, deep = size / own, [wide, tall] = squashed(actor.friend, actor.pose), [across, down] = [deep / wide, deep / tall], by = placeOf(thing, pin, view);
    const at = place ? placeOf(figure, place, view) : turn(view, [(x - (actor.x || 0)) / own / wide, figure.ground - (up - (actor.up || 0)) / own / tall, (z - (actor.z || 0)) / own]);
    return { figure: thing, place, by, at: [at[0] - by[0] * across, at[1] - by[1] * down, at[2] - by[2] * deep], scale: [across, down, deep] };
  }

  /**
   * Where the solids of a figure come near the ground, part by part: each patch as points of the figure, with how far off the ground the lowest
   * of it is. `high(p)` is the height of a point.
   */
  function patches({ parts }, view, high) {
    const [right, below, forth] = [0, 1, 2].map((i) => view.map((row) => row[i])), out = [];
    const round = (n, make) => times(n, (i) => make(Math.cos((i / n) * 2 * Math.PI), Math.sin((i / n) * 2 * Math.PI)));
    for (const { ball, cloth, tube, box } of Object.values(parts)) {
      const part = [];
      if (ball && !cloth) { // A slice of an ellipsoid, a little above its lowest point.
        const { frame, c, r } = ball, way = unturn(frame.m, below).map((v, i) => v * r[i]), size = Math.hypot(...way), low = way.map((v) => v / size), on = (s) => frame.at(c.map((v, i) => v + r[i] * s[i])), off = high(on(low));
        if (off > HATCH.near) continue;
        const cos = 1 - Math.min(SOLE / size, 1), sin = Math.sqrt(1 - cos * cos), a = unit(cross(low, Math.abs(low[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = cross(low, a);
        part.push({ off, bow: SOLE, points: round(14, (u, v) => on([0, 1, 2].map((i) => low[i] * cos + (a[i] * u + b[i] * v) * sin))) });
      } else if (tube) tube.spine.forEach((p, i) => {
        const r = tube.r[i], off = high(add(p, below, r)), wide = Math.sqrt(r * r - Math.max(0, r - SOLE) ** 2);
        if (off < HATCH.near) part.push({ off, bow: SOLE, points: round(8, (u, v) => add(add(p, right, u * wide), forth, v * wide)) });
      });
      else if (box) {
        const points = [...box.near, ...box.far], off = Math.min(...points.map(high));
        if (off < HATCH.near) part.push({ off, bow: 0, points: points.filter((p) => high(p) < off + SOLE) });
      }
      if (part.length) out.push(part);
    }
    return out;
  }

  class Scene {
    constructor(host, { width, height, rule = height * 0.8, unit = 1, focus = 1200, label = '' }) {
      Object.assign(this, { width, height, rule, unit, focus, actors: {}, camera: {}, id: `pf-scene-${(Scene.count = (Scene.count || 0) + 1)}` });
      host.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 ${width} ${height}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><defs></defs>`
        + '<g class="pf-paper" fill="none" stroke-linejoin="round"></g><path class="pf-contact" fill="none" stroke="currentColor" stroke-opacity=".62" stroke-linecap="round"/>'
        + `<g transform="translate(${width / 2} ${height / 2})">${inPencil(this.id, `<g transform="translate(${-width / 2} ${-height / 2})" class="pf-set"></g>`)}</g></svg>`;
      this.svg = host.firstElementChild;
      this.set = this.svg.querySelector('.pf-set');
      this.ground = this.svg.querySelector('.pf-contact');
      this.floor = this.svg.querySelector('.pf-paper');
      this.pencil = new Pencil(this.svg, this.id);
      this.sheet();
    }

    /** Sets the pencil for the size and the sheet. Call it when either changes. */
    sheet(dark = matchMedia('(prefers-color-scheme: dark)').matches) {
      this.pencil.set(this.width, dark ? 3 * this.unit : 0, [-this.width / 2, -this.height / 2, this.width, this.height]);
    }

    /** How the set is turned for a camera that has a `q`, a `yaw` or a `pitch`, as the rows of a rotation; for one that has none, null. */
    get view() { const { q, yaw, pitch } = this.camera; return q ? quat.rows(q) : yaw === undefined && pitch === undefined ? null : rotation({ yaw: -(yaw || 0), pitch: -(pitch || 0) }); }

    /** Where a point of the set is on the sheet, and how large a unit is there; from a `view`, how near it is, too. The camera's own point is in the middle of the front rule. */
    at({ x = 0, up = 0, z = 0 }, view = this.view) {
      const { x: across = 0, up: raised = 0, z: deep = 0, zoom = 1 } = this.camera, unit = this.unit * zoom;
      if (view) { const [px, py, pz] = turn(view, [x - across, raised - up, z - deep]); return { x: this.width / 2 + px * unit, y: this.rule + py * unit, k: unit, z: pz }; }
      const near = this.focus / (this.focus - z);
      return { x: this.width / 2 + (x - across) * unit * near, y: this.rule + (z * FALL - up * near + raised) * unit, k: unit * near };
    }

    /**
     * Draws the actors named, in place of those of the last frame: { friend (its name by default), pose, x, up,
     * z, size (1) }. An actor stands on its feet at its place; with `pin: 'handL'`, the name of one of its places, or a
     * point `[x, y, z]` of its own space, that is what is held there, and the friend hangs from it. `over` is how much
     * nearer it counts as when it is decided who covers whom. With `on: [actor, place]` it is held at that place of another
     * actor, by its feet or its `pin`, and is drawn among the parts of that one; with `on: [actor]` alone it is among them at its own place. An actor of `items`, such as a line across the sheet, is
     * drawn where they say, in the sheet's own pixels. One that has not changed its pose is not drawn again. `floor` is how
     * high the ground is under an actor (0), where the strokes of its contact go; with `null` it has none. They are shorter for one that
     * has only a share of its `weight` (1) on the ground.
     */
    draw(actors) {
      if (this.paper) this.lay(this.paper);
      const held = {}; // What each actor holds.
      for (const [name, { on }] of Object.entries(actors)) if (on) (held[on[0]] ||= []).push(name);
      for (const name of Object.keys(this.actors)) if (!actors[name] || actors[name].on) { this.actors[name].remove(); delete this.actors[name]; }
      let contacts = '';
      const view = this.view, seen = view || LEVEL, near = (actor) => (view ? this.at(actor, view).z : actor.z || 0) + (actor.over || 0);
      const order = Object.entries(actors).filter(([, { on }]) => !on).sort(([, a], [, b]) => near(a) - near(b));
      order.forEach(([name, actor], i) => {
        const group = (this.actors[name] ||= this.set.appendChild(Object.assign(document.createElementNS(NS, 'g'), { innerHTML: '<defs></defs><g></g>' })));
        if (this.set.children[i] !== group) this.set.insertBefore(group, this.set.children[i]);
        const paint = (items) => repaint(group.lastElementChild, group.firstElementChild, items, `${this.id}-${name}`);
        if (actor.items) { paint(actor.items); group.pfKey = null; if (group.pfTransform) { group.removeAttribute('transform'); group.pfTransform = ''; } return; }
        const { friend = name, pose = {}, pin } = actor, things = held[name] || [], key = `${friend} ${keyOf([pose, view, ...things.map((name) => [name, actors[name], ...(actors[name].on[1] ? [] : [actor.x, actor.up, actor.z])])])}`;
        if (group.pfKey !== key) { // Somebody who keeps still is not drawn again.
          Object.assign(group, { pfKey: key, figure: PF.figure(friend, pose, seen) });
          group.things = things.map((name) => holding({ friend, ...actor }, group.figure, actors[name], name, seen));
          paint(things.length ? PF.order.among(group.figure, group.things) : group.figure.items);
        }
        const place = this.at(actor, view), by = placeOf(group.figure, pin, seen), k = place.k * (actor.size ?? 1), [wide, tall] = squashed(friend, pose).map((v) => v * k), left = place.x - by[0] * wide, top = place.y - by[1] * tall;
        const transform = `translate(${left.toFixed(2)} ${top.toFixed(2)}) scale(${wide.toFixed(4)} ${tall.toFixed(4)})`;
        if (group.pfTransform !== transform) group.setAttribute('transform', group.pfTransform = transform);
        if (actor.floor !== null) contacts += this.contact(group.figure, by, actor, [left, top, wide, tall], place.k);
        things.forEach((name, i) => { // What is by itself may stand on the ground too.
          const { figure, by, at: [x, y], scale: [across, down] } = group.things[i];
          if (!actors[name].on[1] && actors[name].floor !== null) contacts += this.contact(figure, by, actors[name], [left + x * wide, top + y * tall, across * wide, down * tall], place.k);
        });
      });
      if (contacts !== this.contacts) { this.ground.setAttribute('d', this.contacts = contacts); this.ground.setAttribute('stroke-width', (1.7 * this.unit * (this.camera.zoom || 1)).toFixed(2)); }
    }

    /** The sheet of paper on the ground: its edge, a rule `every` so many units from the back, and a margin line at an x. From below, whichever way up, one looks through it. The inks are the site's, if the page has them. */
    lay({ x: [left, right], z: [back, front], every = 24, margin = left + 60 }) {
      const line = (...points) => `M${points.map(([x, z]) => { const p = this.at({ x, z }); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join('L')}`, rules = Array.from({ length: Math.ceil((front - back) / every) - 2 }, (_, i) => back + every * (i + 2)), under = this.view?.[2][1] > 1e-9;
      const path = (ink, plain, d, more = '') => `<path d="${d}" stroke="var(--${ink}, ${plain})" ${more}/>`, k = this.unit * (this.camera.zoom || 1);
      const drawn = path('ink-3', '#97938a', `${line([left, back], [right, back], [right, front], [left, front])}Z`, under ? 'stroke-dasharray="2 6"' : 'fill="var(--paper, #fbf9f3)"') + path('rule', '#c9d8e2', rules.map((z) => line([left, z], [right, z])).join('')) + path('margin', '#e8b4ae', line([margin, back], [margin, front]));
      if (drawn !== this.laid) { this.floor.innerHTML = this.laid = drawn; this.floor.setAttribute('stroke-width', Math.min(1.6, 1.1 * k).toFixed(2)); }
    }

    /**
     * The strokes where a figure, drawn at [x, y, across, down] and held at the point `by` of it, touches the ground: for each of its solids that
     * comes near it, one every few units, from the near edge of the patch of ground that is under it, down the slope of the pencil, and the longer
     * the closer what is over it. From straight on that edge is the ground line, and the places of the strokes are the sheet's own, so that they stay where
     * they are while a friend goes over them; a camera that goes round has them go with the patch.
     */
    contact(figure, by, { up = 0, floor = 0, weight = 1 }, [left, top, wide, tall], k) {
      const { view } = this, seen = view || LEVEL, below = seen.map((row) => row[1]), dot = (p) => p[0] * below[0] + p[1] * below[1] + p[2] * below[2], held = dot(by);
      const high = (p) => up - floor + ((held - dot(p)) * tall) / k, apart = HATCH.apart * k;
      const first = view ? left + by[0] * wide : this.at({ up: floor }).x;
      let d = '';
      for (const part of patches(figure, seen, high)) {
        const list = part.map(({ off, bow, points }) => { // The patch on the sheet, from its left to its right.
          const edge = hull(points.map((p) => [left + p[0] * wide + high(p) * below[0] * k, top + p[1] * tall + high(p) * below[1] * k])), xs = edge.map(([x]) => x), [l, r] = [Math.min(...xs), Math.max(...xs)], half = Math.max((r - l) / 2, 0.8 * apart);
          return { off, bow, edge, middle: (l + r) / 2, half };
        });
        const over = {};
        for (const { off, bow, edge, middle, half } of list) for (let i = Math.ceil((middle - half - first) / apart); i <= (middle + half - first) / apart; i++) {
          const x = first + i * apart, high = off + bow * ((x - middle) / half) ** 2, y = Math.max(...edge.map(([ax, ay], j) => { // The lowest of its edge there.
            const [bx, end] = edge[(j + 1) % edge.length], u = Math.abs(bx - ax) < 1e-6 ? 0 : (x - ax) / (bx - ax);
            return u < 0 || u > 1 ? -Infinity : ay + (end - ay) * u;
          }), edge.reduce((sum, [, y]) => sum + y, 0) / edge.length);
          over[i] = over[i] ? [Math.min(over[i][0], high), Math.max(over[i][1], y)] : [high, y];
        }
        for (const i in over) {
          const [high, y] = over[i], odd = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, press = weight * (1 - smooth(0, HATCH.near, high)), long = press * HATCH.long * (0.62 + 0.38 * odd) * k;
          if (press > 0.12) d += `M${(first + (Number(i) + 0.3 * odd) * apart).toFixed(1)} ${(y + 0.8 * k).toFixed(1)}l${(SLOPE[0] * long).toFixed(1)} ${(SLOPE[1] * long).toFixed(1)}`;
        }
      }
      return d;
    }
  }

  Object.assign(PF, { Scene, holding });
})(globalThis.PhyFriends);

// lib/fwiends/src/workings.js
/*
 * Workings: the solids a friend is drawn from, in the blue pencil an illustrator lays a drawing out in.
 *
 *   PhyFriends.construction(PhyFriends.figure('phy', { yaw: 30 }).parts)   SVG paths in head space
 *
 * Each ball has its outline and two circles round it, each limb its spine, each ear its cup and each
 * box its two faces; what lies behind is dashed. They come from the pose, so they turn as the friend does.
 */
(function (PF) {
  'use strict';
  const { openPath, pt } = PF.contour;
  const STEPS = 48, LARGE = 30; // A ball smaller than this has its outline alone.

  /** A closed line on a ball, `on(angle)` of the unit sphere, cut into what faces us and what does not. */
  function round(ball, on) {
    const near = [], far = [];
    let run = null, side = null;
    for (let i = 0; i <= STEPS; i++) {
      const s = on((i / STEPS) * 2 * Math.PI), p = ball.frame.at(ball.place(s)), ahead = ball.facing(s) >= 0;
      run?.push(p);
      if (ahead !== side) (ahead ? near : far).push(run = [p]);
      side = ahead;
    }
    return [near, far];
  }

  const loop = (points) => `M${points.map(pt).join('L')}Z`;
  const path = (d, faint) => (d ? `<path fill="none" stroke="var(--blue-pencil, #1c77ad)" stroke-width="1.4" stroke-linecap="round" vector-effect="non-scaling-stroke"${faint ? ' class="pf-faint" stroke-opacity=".6" stroke-dasharray="3 4"' : ''} d="${d}"/>` : '');

  function construction(parts) {
    const near = [], far = [], seen = new Set();
    for (const [name, { ball, tube, ear, box }] of Object.entries(parts)) {
      if (ball && !seen.has(ball)) {
        seen.add(ball);
        near.push(loop(ball.silhouette()));
        if (Math.min(ball.r[0], ball.r[1]) > LARGE) {
          for (const on of [(a) => [Math.cos(a), 0, Math.sin(a)], (a) => [0, Math.sin(a), Math.cos(a)]]) {
            const [ahead, behind] = round(ball, on);
            near.push(...ahead.map(openPath));
            far.push(...behind.map(openPath));
          }
        }
      }
      if (tube && name !== 'sprout') near.push(openPath(tube.spine)); // Tufts and locks would only crowd it.
      if (ear) near.push(openPath([-ear.width(0), 0, ear.width(0)].map((x) => ear.point(x ? 0 : 1, x))));
      if (box) { near.push(loop(box.near)); far.push(loop(box.far)); }
    }
    return path(far.join(''), true) + path(near.join(''));
  }

  PF.construction = construction;
})(globalThis.PhyFriends);

// lib/fwiends/src/sprite.js
/*
 * Sprites: friends as pictures, for a crowd that is too many to keep alive as SVG.
 *
 *   const sprite = new PhyFriends.Sprite(canvas, 'terry', { unit: 0.5 });
 *   await sprite.ready;                   its grain is made
 *   sprite.draw({ blink: 1 });            a pose, in the pencil of paint.js, pixel for pixel
 *
 * A canvas is a layer of its own, so a page moves a sprite (`transform`) without drawing it again, and one that keeps still costs nothing. The pencil is
 * that of `Drawing`: the same shapes, the same picture of the grain laid over them, and on a dark sheet the same margin of paper round them.
 */
(function (PF) {
  'use strict';
  const { grain } = PF.paint, VIEW = [-200, -245, 400, 400]; // Room for paws thrown up, for antlers and for a lantern.
  const CUT = 3; // Units of paper round a drawing on a dark sheet.

  /** A transform as SVG writes it. */
  const matrix = (by) => new DOMMatrix(by.replace(/translate\(([^ )]+) ([^)]+)\)/g, 'translate($1px, $2px)').replace(/(scale|matrix)\(([^)]*)\)/g, (_, name, list) => `${name}(${list.trim().split(/[ ,]+/).join(', ')})`));

  class Sprite {
    /** `unit` is how many pixels of the page a unit of the friend takes, and `holds` a thing in its paw, as an actor of a scene has it. */
    constructor(canvas, id, { unit, dots = Math.min(3, globalThis.devicePixelRatio || 1), dark = false, holds = null }) {
      const side = Math.round(VIEW[2] * unit * dots);
      Object.assign(this, { canvas, id, dark, holds, scale: side / VIEW[2] });
      Object.assign(canvas, { width: side, height: side });
      this.pen = canvas.getContext('2d', { willReadFrequently: true }); // Hundreds of small shapes are drawn sooner here than on the graphics card.
      this.ready = grain(this.scale, [-side / 2, -side / 2, side, side]).then((picture) => { this.grain = picture; });
    }

    /** The same on a canvas of its own, to be shown later (`show`), so that what moves fast is drawn before it does. */
    still(pose) {
      const canvas = Object.assign(document.createElement('canvas'), { width: this.canvas.width, height: this.canvas.height });
      Object.create(this, { canvas: { value: canvas }, pen: { value: canvas.getContext('2d', { willReadFrequently: true }) } }).draw(pose);
      return canvas;
    }
    show(canvas) { const { pen } = this; pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, canvas.width, canvas.height); pen.drawImage(canvas, 0, 0); }

    draw(pose) {
      const { pen, canvas: { width: side }, scale: k, id, holds } = this, { hop = 0, squash = 0 } = pose, figure = PF.figure(id, pose), cuts = new Map();
      const items = holds ? PF.order.among(figure, [PF.holding({ friend: id, pose }, figure, holds, holds.friend)]) : figure.items;
      const shape = (d, by) => { const path = new Path2D(d); if (!by) return path; const moved = new Path2D(); moved.addPath(path, matrix(by)); return moved; };
      const block = PF.specOf(id).kind === 'block', [wide, tall] = block ? [k, k] : [k * (1 + squash * 0.5), k * (1 - squash)];
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, side, side);
      pen.lineJoin = pen.lineCap = 'round';
      pen.setTransform(wide, 0, 0, tall, -VIEW[0] * k, (-VIEW[1] - hop) * k + figure.ground * (k - tall));
      const paths = items.map(({ d, by }) => shape(d, by));
      if (this.dark) { pen.strokeStyle = PF.PAPER; items.forEach(({ clip, width = 1.1 }, i) => { if (!clip) { pen.lineWidth = width + 2 * CUT; pen.stroke(paths[i]); } }); }
      for (const [i, { by, clip, fill, line, width = 1.1 }] of items.entries()) {
        const path = paths[i];
        if (clip) { pen.save(); if (!cuts.has(clip)) cuts.set(clip, shape(clip, by)); pen.clip(cuts.get(clip)); }
        if (fill) { pen.fillStyle = fill; pen.fill(path); }
        pen.strokeStyle = line || fill; pen.lineWidth = width; pen.stroke(path);
        if (clip) pen.restore();
      }
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.globalCompositeOperation = 'source-atop';
      if (this.grain) pen.drawImage(this.grain, 0, 0);
      pen.globalCompositeOperation = 'source-over';
    }
  }
  Sprite.VIEW = VIEW;
  PF.Sprite = Sprite;
})(globalThis.PhyFriends);

// lib/fwiends/src/live.js
/*
 * Alive on a page: friends that blink, look at the reader's hand, say hi and can be turned round.
 *
 *   PhyFriends.live(element, 'terry')
 *   PhyFriends.live(portrait, 'phy', { reach: 4000, announcer, view })   heeds the pointer from further off, tells the
 *                                                 live region what it does, and is framed otherwise (paint.js, VIEW)
 *   PhyFriends.live(rig, 'yuda', { keeps: 2500, holds })  stays as it was turned for so many milliseconds, by hand or by the arrow keys, and has a thing in its paw
 *   friend.leave()                                it is alive no longer
 *
 * Nothing moves unless something happens: a friend at rest only blinks, and left alone for a minute and a half it nods off,
 * until the pointer comes near. A pointer that goes to and fro over its head strokes it. The first hi is a
 * hop, the second of a run a turn in the air, and the third is one too many, so it turns shyly away (Claude, who has no
 * feelings, gets out its laptop, and is neither stroked nor sleepy). Dragging a friend turns it by hand, any way round,
 * while the others hold still; let go of, it spins on, comes round to face us, and is dizzy if it was much. Where the
 * reader asks for less motion, only the face answers.
 */
(function (PF) {
  'use strict';
  const { RAD, clamp, mix, smooth, quat, unturn } = PF.space, { during, layer, whip } = PF.motion;
  const residents = new Set();
  const asked = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => asked.matches;
  const HI = { hop: 1300, twirl: 1500, shy: 2100, laptop: 3600 }; // Milliseconds each takes,
  const SAYS = { hop: ['hops', 'smiles'], twirl: ['twirls', 'smiles'], shy: ['goes shy', 'goes shy'], laptop: ['gets out its laptop and types', 'winks'] }; // and how it is told, moving and still.
  const RUN = 4500; // Milliseconds within which another hi counts as the same run.
  const DIZZY = { after: 600, lasts: 1500 }; // Degrees turned by hand, and milliseconds.
  const STROKE = { from: 190, to: 340, fades: 750 }; // Units rubbed over the head, more than going by it once covers, and the milliseconds in which they are forgotten.
  const DOZE = { after: 90000, spread: 45000, falls: 4200, perks: 1000 }; // Milliseconds left alone, up to how many more, nodding off, and waking.
  const NOD = PF.motion.track([0, 0], [0.3, 0.62], [0.4, 0.12], [0.55, 0.18], [1, 1]); // How far its head has sunk on the way: it catches itself once.
  const STILL = [1, 0, 0, 0];
  const REACH = 460; // Pixels from which a friend notices the pointer.
  const STEADY = { yaw: 0.15, pitch: 0.15, x: 0.01, y: 0.01 }; // What is less than this from where it looks already, it does not turn to: degrees, and shares of the way its eyes go.
  const STEP = 15; // Degrees that an arrow key turns it.
  const BUDGET = 7; // Milliseconds of a frame for drawing those the reader does not have in hand.

  class Resident {
    constructor(host, id, { reach = REACH, announcer = null, view, keeps = 0, holds = null } = {}) {
      Object.assign(this, { host, id, reach, announcer, keeps, let: -1e9, ends: new AbortController() }); // `let` is when it was let go of.
      this.hellos = ['hop', 'twirl', PF.specs[id].kind === 'block' ? 'laptop' : 'shy'];
      this.drawing = new PF.Drawing(host, id, { view, holds });
      this.drawing.svg.style.willChange = 'transform'; // A layer of its own: when one friend moves, only that one is rastered again.
      this.house = PF.specs[id].kind !== 'block';
      this.goal = { yaw: 0, pitch: 0, x: 0, y: 0, smile: 0, warm: 0, side: 0 }; // Where it looks, how it smiles, and a hand on its head: how much of one, and on which side.
      this.now = { ...this.goal };
      this.q = STILL; this.spin = [0, 0, 0]; this.turned = 0; // Turned by hand: how, how fast (degrees a millisecond) and how far in all.
      this.nextBlink = performance.now() + 1500 + Math.random() * 6000;
      this.hi = null; this.count = 0; this.lastHi = -1e9;
      this.rubbed = 0; this.left = performance.now(); this.lag = Math.random() * DOZE.spread; this.dozes = null; this.woke = -1e9; this.sunk = 0; // Left alone since, asleep since, awake since, and how far its head has sunk.
      this.listen();
      this.pose = {}; this.drawn = 0; this.seen = true;
      sight.observe(host);
      residents.add(this);
      this.paint();
    }

    /** Whether the reader has turned or greeted it, so that it must be drawn in every frame. */
    get inHand() { return this.held || this.q !== STILL || Boolean(this.hi); }
    /** How long it has waited to be drawn. */
    waited(time) { return this.inHand ? Infinity : time - this.drawn; }
    /** When it moves next by itself: at a blink, or when it has been left as it was turned for long enough. */
    get due() { return this.q === STILL ? this.nextBlink : Math.min(this.nextBlink, this.let + this.keeps); }

    leave() { this.ends.abort(); residents.delete(this); sight.unobserve(this.host); this.breathing?.cancel(); this.host.innerHTML = ''; }

    listen() {
      const { host, ends: { signal } } = this;
      host.addEventListener('click', () => { if (performance.now() - (this.dragged || -1e9) > 80) this.greet(); }, { signal });
      host.addEventListener('keydown', (e) => {
        const way = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[e.key];
        if (way && this.keeps && !calm()) { this.stir(); this.spin = [0, 0, 0]; this.q = quat.dragged(this.q, ...way); this.let = performance.now(); wake(); } else if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        if (!way && !e.repeat) this.greet();
      }, { signal });
      this.handle();
    }

    /** Lets it be turned by hand. */
    handle() {
      const { host, ends: { signal } } = this;
      let from = null;
      host.style.touchAction = 'pan-y'; // A finger that moves across turns the friend, and one that moves down scrolls the page, unless the page itself is held still.
      host.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY, time: e.timeStamp }; }, { signal });
      addEventListener('pointermove', (e) => {
        if (!from || calm()) return;
        const dx = e.clientX - from.x, dy = e.clientY - from.y, far = Math.hypot(dx, dy) * 0.9;
        if (!this.held && far < 6) return;
        this.held = true;
        this.stir();
        const axis = [-dy, dx, 0], dt = Math.max(8, e.timeStamp - from.time);
        if (far) this.q = quat.dragged(this.q, dx, dy, 0.9);
        this.spin = this.spin.map((v, i) => mix(v, (axis[i] * 0.9) / dt, 0.5));
        this.turned += far;
        from = { x: e.clientX, y: e.clientY, time: e.timeStamp };
        wake();
      }, { passive: true, signal });
      const drop = () => {
        if (this.held) {
          this.dragged = this.let = performance.now();
          if (this.turned > DIZZY.after) this.reels = this.dragged;
        }
        from = null; this.held = false; this.turned = 0;
        wake();
      };
      addEventListener('pointerup', drop, { signal });
      addEventListener('pointercancel', drop, { signal });
    }

    /** It looks at an element, its person's credit, say, and smiles while that is pointed at or focused. Claude smiles only to greet. */
    attend(element) {
      const start = () => { this.stir(); this.look(...middle(element.getBoundingClientRect(), 0.5), 1); this.goal.smile = PF.specs[this.id].kind === 'block' ? 0 : 1; this.fond = element; wake(); };
      const stop = () => { if (this.fond !== element) return; this.fond = null; this.rest(); wake(); };
      element.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') start(); });
      element.addEventListener('pointerleave', stop);
      element.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) start(); });
      element.addEventListener('focusout', stop);
    }

    rest() { if (!this.fond) for (const k of Object.keys(this.goal)) this.goal[k] = 0; }

    /** Shows the friend's construction over it, or no longer. */
    trace(on) { this.drawing.trace(on); this.key = null; wake(); }

    greet() {
      const now = performance.now();
      if (this.hi && now - this.hi.at < 260) return;
      this.let = -1e9; // It comes round to answer.
      this.count = now - this.lastHi < RUN ? (this.count % 3) + 1 : 1;
      this.lastHi = now;
      this.stir();
      this.hi = { at: now, kind: this.hellos[this.count - 1] };
      if (this.announcer) tell(this.announcer, `${PF.cast.friends[this.id].name} ${SAYS[this.hi.kind][calm() ? 1 : 0]}.`);
      wake();
    }

    /** Something has come near it. It wakes with a start if it was asleep. */
    stir() {
      this.left = performance.now();
      if (this.dozes === null) return;
      this.dozes = null; this.woke = this.left; this.nextBlink = this.left + 600;
      this.breathing?.cancel(); this.breathing = null;
      wake();
    }

    /** The pointer is at a place on the page: near it, or on its head, which going to and fro strokes. */
    feel(x, y) {
      const box = this.host.getBoundingClientRect(), [cx, cy] = middle(box, 0.45);
      if (Math.hypot(x - cx, y - cy) < this.reach) this.stir();
      const was = this.hand;
      this.hand = null;
      if (this.held || x < box.left || x > box.right || y > box.bottom || y < box.top - box.height) return; // A friend that leaps is above its place.
      const { view, at: { head, crown }, svg } = this.drawing, on = svg.getBoundingClientRect(), unit = on.width / view[2];
      const [u, v] = [(x - on.left) / unit + view[0] - head[0], (y - on.top) / unit + view[1] - head[1]];
      if (Math.abs(u) > 90 || v > 8 || v < crown[1] - head[1] - 45) return;
      this.hand = [u, v];
      if (was) this.rubbed = Math.min(STROKE.to * 1.3, this.rubbed + Math.hypot(u - was[0], v - was[1]));
      this.goal.side = u / 90;
    }

    look(x, y, all = 0) {
      const [cx, cy] = middle(this.host.getBoundingClientRect(), 0.45), dx = x - cx, dy = y - cy;
      const heed = Math.max(all, 1 - smooth(this.reach * 0.6, this.reach, Math.hypot(dx, dy)));
      this.aim({
        yaw: clamp(dx / 7, -26, 26) * heed, pitch: clamp(-dy / 14, -10, 10) * heed,
        x: clamp(dx / 120, -1, 1) * heed, y: clamp(dy / 120, -1, 1) * heed,
      });
    }

    /** Where its head turns (`yaw`, `pitch`) and its eyes (`x`, `y`), unless something it is fond of has them. */
    aim(goal) { if (!this.fond && Object.keys(STEADY).some((k) => Math.abs(goal[k] - this.goal[k]) >= STEADY[k])) Object.assign(this.goal, goal); }

    /** Advances to a time and returns whether anything is still moving. */
    step(time, dt) {
      const { now, goal } = this, still = calm();
      let moving = false;
      this.rubbed *= Math.exp(-dt / STROKE.fades);
      goal.warm = smooth(STROKE.from, STROKE.to, this.rubbed);
      for (const k of Object.keys(goal)) {
        const want = still && (k === 'yaw' || k === 'pitch') ? 0 : goal[k];
        now[k] = Math.abs(want - now[k]) < 0.01 ? want : mix(now[k], want, 1 - Math.exp(-dt / (k === 'x' || k === 'y' ? 60 : k === 'warm' ? 220 : 130))); // The eyes go first, then the head.
        if (now[k] !== want) moving = true;
      }
      let blink = 0;
      if (time > this.nextBlink) {
        const t = (time - this.nextBlink) / 170;
        if (t < 1) blink = Math.sin(t * Math.PI);
        else this.nextBlink = time + 2600 + Math.random() * 5200;
        moving = true;
      }
      if (this.turning(dt)) moving = true;
      if (!this.house || still) this.stir();
      if (this.drowse(time, dt)) moving = true;
      const perk = during(time - this.woke, 60, DOZE.perks, 200);
      let pose = { ...this.loose(), head: { yaw: now.yaw, pitch: now.pitch - 5 * this.sunk }, look: [now.x, now.y], blink: Math.round(blink * 20) / 20 };
      if (now.warm > 0.02 && !still) { // The head leans into the hand, the ear under it gives and the other perks up, and the tail waves.
        const k = now.warm, sway = 4 * Math.sin(time / 230), lean = now.side * k, ear = (side) => [k * (sway * side + 12 * Math.max(0, now.side * side) - 3), 0];
        pose = layer(pose, { head: { yaw: 5 * lean, roll: 6 * lean + 0.4 * k * sway }, tail: { wave: 10 * k, phase: time / 1150 } });
        pose.ears = { L: ear(1), R: ear(-1) };
        moving = true;
      }
      if (this.drawing.holds?.arm) pose.arms = { L: this.drawing.holds.arm };
      const felt = [['pleased', now.smile * (1 - now.warm)], ['warm', now.warm], ['sleepy', this.sunk], ['curious', perk]].filter(([, k]) => k > 0.02);
      if (felt.length) Object.assign(pose, { feel: felt, mark: { k: 0 } });
      const reeling = (time - this.reels) / DIZZY.lasts;
      if (reeling < 1) {
        const k = smooth(0, 0.1, reeling) * (1 - smooth(0.8, 1, reeling)), w = reeling * 13;
        Object.assign(pose, { feel: 'dizzy', strength: k, mark: {}, lean: { roll: 6 * k * Math.sin(w) } });
        pose.head = { yaw: 12 * k * Math.cos(w), roll: 12 * k * Math.sin(w) };
        moving = true;
      } else if (this.hi) {
        const t = (time - this.hi.at) / HI[this.hi.kind];
        if (t >= 1) this.hi = null; else Object.assign(pose, { mark: {} }, greeting(this.hi.kind, t, still));
        const proud = this.hi?.kind === 'twirl' && this.house && !still ? smooth(0.7, 0.78, t) : 0; // Of a turn, once it has landed.
        if (proud) pose.feel = [['happy', pose.strength * (1 - proud)], ['proud', pose.strength * proud]];
        moving = true;
      }
      this.pose = pose;
      return moving;
    }

    /** Nods off once it has been left alone for long enough, at a blink, and breathes. Returns whether its head is moving. */
    drowse(time, dt) {
      if (this.dozes === null) {
        this.sunk = this.sunk > 0.02 ? this.sunk * Math.exp(-dt / 60) : 0;
        const busy = this.fond || this.held || this.hi || this.q !== STILL || this.now.warm;
        if (!busy && time > this.nextBlink && time - this.left > DOZE.after + this.lag) this.dozes = time;
        return time - this.woke < DOZE.perks;
      }
      const t = (time - this.dozes) / DOZE.falls;
      this.sunk = NOD(t);
      this.nextBlink = Infinity;
      if (t < 1) return true;
      // The picture itself rises and falls, so that nothing is drawn while it sleeps.
      this.breathing ||= this.drawing.svg.animate({ scale: ['1 1', '1.004 1.016'] }, { duration: 2100, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
      return false;
    }

    /** Lets a friend spun by hand spin on and come round to face us. Returns whether it is still turned. */
    turning(dt) {
      if (this.held) { this.spin = this.spin.map((v) => v * Math.exp(-dt / 90)); return true; }
      if (this.q === STILL) return false;
      const speed = Math.hypot(...this.spin);
      if (speed > 1e-4) this.q = quat.mul(quat.about(this.spin, speed * dt), this.q);
      this.spin = this.spin.map((v) => v * Math.exp(-dt / 320));
      if (performance.now() - this.let < this.keeps) return speed > 1e-3;
      this.q = quat.slerp(this.q, STILL, 1 - Math.exp((-dt / 200) * (1 - smooth(0.1, 0.8, speed))));
      if (speed < 0.01 && Math.hypot(...quat.log(this.q)) < 0.3) { this.q = STILL; this.spin = [0, 0, 0]; }
      return true;
    }

    /** The turn by hand as a pose, with the ears and the tail behind it. */
    loose() {
      if (this.q === STILL) return {};
      const spin = unturn(quat.rows(this.q), this.spin).map((v) => v * 1000 * RAD);
      const { ears, tail } = PF.motion.trail([0, 0, 0], spin), whips = 16 * Math.tanh(Math.hypot(...spin) / 5);
      return { q: this.q, ears, tail: { ...tail, wave: whips, phase: performance.now() / 600 } };
    }

    paint() {
      const key = JSON.stringify(this.pose, (_, v) => (typeof v === 'number' ? Math.round(v * 20) / 20 : v));
      if (key !== this.key) { this.key = key; this.drawn = performance.now(); this.drawing.draw(this.pose); }
    }
  }

  // A friend out of sight does nothing, until it comes back into it.
  const sight = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) for (const r of residents) if (r.host === target) { r.seen = isIntersecting; r.stir(); }
    wake();
  }, { rootMargin: '80px' });

  const middle = (box, down) => [box.left + box.width / 2, box.top + box.height * down];
  /** Says something in a live region, which is emptied first, so that the same words twice are read twice. */
  function tell(region, words) {
    region.textContent = '';
    setTimeout(() => { region.textContent = words; }, 60);
  }

  /** A greeting of a kind (hop, twirl, shy or laptop) as a pose, at `t` from 0 to 1 of its time. Kept still, only the face answers. */
  function greeting(kind, t, still = false) {
    const strength = smooth(0, 0.12, t) * (1 - smooth(0.86, 1, t));
    const leap = (from, to, height) => height * Math.sin(clamp((t - from) / (to - from), 0, 1) * Math.PI);
    if (kind === 'shy') {
      const away = still ? 0 : -44 * smooth(0, 0.2, t) * (1 - smooth(0.8, 1, t));
      return { feel: 'shy', strength, yaw: away, look: [t > 0.45 && t < 0.75 ? 1 : -0.6, 0] };
    }
    if (kind === 'laptop') { // It winks, hops round to sit side-on, types, folds the laptop away and hops back.
      if (still) return { wink: during(t, 0, 0.4, 0.05), look: [0, 0] };
      const types = during(t, 0.32, 0.76, 0.02), beat = Math.sin(t * 95);
      return {
        wink: during(t, 0.01, 0.13, 0.03), yaw: 62 * (smooth(0.14, 0.24, t) - smooth(0.86, 0.96, t)), hop: leap(0.14, 0.24, 18) + leap(0.86, 0.96, 18),
        laptop: smooth(0.2, 0.32, t) * (1 - smooth(0.76, 0.86, t)), look: [0, 0.9 * during(t, 0.24, 0.84, 0.04)],
        arms: { L: 16 * types * beat, R: -16 * types * beat }, squash: 0.012 * types * Math.abs(beat),
      };
    }
    const feel = { feel: 'happy', strength, look: [0, 0] };
    if (still) return feel;
    const twirls = kind === 'twirl', lands = twirls ? 0.68 : 0.48;
    const jump = clamp((t - 0.08) / (lands - 0.08), 0, 1), hop = Math.sin(jump * Math.PI) * (twirls ? 30 : 20);
    const land = jump === 1 ? Math.max(0, 1 - (t - lands) / 0.14) : 0;
    return {
      ...feel, tail: { ...whip(((t - 0.12) * HI[kind]) / 1000, { fades: HI[kind] / 2600 }), floor: hop }, hop, squash: 0.05 * Math.sin(clamp(land, 0, 1) * Math.PI) + 0.05 * Math.sin(clamp(t / 0.08, 0, 1) * Math.PI),
      ...(twirls && { yaw: 360 * smooth(0, 1, jump) }),
    };
  }

  // One clock runs them all. It sleeps until the pointer moves or the next friend is due to blink.
  let frame = 0, timer = 0, last = 0, slow = false, heard = false;
  function wake() {
    clearTimeout(timer);
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  function tick(time) {
    const dt = Math.min(60, Math.max(1, time - last));
    last = time;
    frame = 0;
    let moving = false;
    const seen = [...residents].filter((r) => r.seen);
    for (const r of seen) if (r.step(time, dt)) moving = true;
    // Those the reader has in hand come first; the others take turns, as many in a frame as there is time for, and on a
    // slow machine, where one drawing overruns that, in every other frame.
    const from = performance.now(), budget = slow ? 0 : BUDGET;
    for (const r of seen.slice().sort((a, b) => b.waited(from) - a.waited(from) || 0)) {
      if (!r.inHand && performance.now() - from >= budget) { moving = true; break; }
      r.paint();
    }
    slow = !slow && performance.now() - from > 2 * BUDGET;
    if (moving) frame = requestAnimationFrame(tick);
    else if (seen.some((r) => r.dozes === null)) timer = setTimeout(wake, Math.max(30, Math.min(...seen.map((r) => r.due)) - performance.now()));
  }

  PF.live = function live(host, id, options) {
    if (!heard) {
      heard = true;
      addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { if (![...residents].some((r) => r.held)) for (const r of residents) { r.look(e.clientX, e.clientY); if (r.house && r.seen) r.feel(e.clientX, e.clientY); } wake(); } }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => { for (const r of residents) r.rest(); wake(); });
      const resheet = () => residents.forEach((r) => r.drawing.sheet());
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', resheet);
      addEventListener('resize', resheet);
    }
    const resident = new Resident(host, id, options);
    wake();
    return resident;
  };

  Object.assign(PF.live, { greeting, HI, DOZE, calm, wake, tell });
})(globalThis.PhyFriends);

// lib/fwiends/src/wave.js
/*
 * A leap, shared out along a line of friends, a moment each: a Mexican wave.
 *
 *   PhyFriends.leap(u)    the leap `u` places after the crest has passed (before it, u < 0)
 *   PhyFriends.lift(u)    the same from where one sits: the arms go up, and the feet leave the rule a little
 *
 * Both are functions of the place alone and keep nothing, so a wave that stops leaves everybody at the moment they had come to.
 */
(function (PF) {
  'use strict';
  const { clamp, mix, smooth, RAD } = PF.space;
  const UP = 2.15; // Places on either side of the crest at which the feet leave the ground and come back to it.
  const HIGH = 60; // How high the feet are at the crest, in head units,
  const LEGS = PF.GROUND.stand - PF.GROUND.sit; // over what a friend gains by standing up.
  const HANDS = [103, 4, 12]; // Where the hands are thrown up to, clear of the cheeks.
  const ENDS = 4; // Places from the crest beyond which nobody has begun, or everybody is done.
  const PACE = 7; // Places a second.

  /** How high the feet are at `u`. */
  const height = (u) => HIGH * Math.max(0, 1 - (u / UP) ** 2);
  const turned = (u) => -360 * smooth(-2.4, -0.6, u);
  const bump = (from, to, u) => Math.sin(clamp((u - from) / (to - from), 0, 1) * Math.PI);

  /** The leap at `u`: a pose, with `rise`, how far above its place the friend is. */
  function leap(u) {
    if (Math.abs(u) >= ENDS) return {};
    const d = 0.05, rate = (f) => ((f(u + d) - f(u - d)) / (2 * d)) * PACE;
    const s = smooth(-2.5, -1.3, u) * (1 - smooth(1.3, 2.35, u)), arm = { to: HANDS, k: smooth(-2.1, -0.7, u) * (1 - smooth(1.5, 2.5, u)) };
    const air = smooth(0, HIGH, height(u)) * s, leg = [4 * s, -5 * air, 0, -22 * air]; // The toes hang.
    const open = smooth(-1.6, -0.6, u) * (1 - smooth(0.9, 1.5, u)), smile = smooth(1.2, 1.7, u) * (1 - smooth(3, 3.8, u));
    const { ears, tail } = PF.motion.trail([0, -rate(height), 0], [0, rate(turned) * RAD, 0]); // The ears and the tail are held back by the air,
    const whips = 13 * smooth(-2.2, -1, u) * (1 - smooth(2.6, ENDS, u)); // and a wave runs out along the tail.
    return {
      ears, tail: { ...tail, wave: whips, phase: 0.42 * u, floor: height(u) },
      rise: height(u) + LEGS * s, stand: s, yaw: turned(u) % 360, roll: 7 * Math.sin(clamp(u / UP, -1, 1) * Math.PI) * s,
      squash: 0.055 * bump(-3.5, -2.2, u) + 0.1 * bump(1.95, 2.9, u) - 0.028 * bump(2.9, 3.7, u), // It gives before the leap and on landing.
      arms: { L: arm, R: arm }, legs: { L: leg, R: leg }, look: [0, 0],
      feel: [[{ mouth: 'open', blush: 1.25, ears: -4 }, open], ['pleased', smile]],
    };
  }

  /** The leap where there is no room for one: seated, the arms go up and the feet leave the rule a little. */
  function lift(u) {
    if (Math.abs(u) >= ENDS) return {};
    const k = smooth(-1.8, -0.4, u) * (1 - smooth(1, 2.4, u)), hop = 26 * Math.max(0, 1 - (u / 1.3) ** 2), arm = { to: HANDS, k };
    return { hop, arms: { L: arm, R: arm }, feel: [[{ mouth: 'open', blush: 1.25, ears: -4 }, k]], tail: { wave: 13 * k, phase: 0.42 * u, floor: hop }, squash: 0.05 * bump(-2.4, -1.3, u) + 0.05 * bump(1.3, 2.2, u) };
  }
  const blockLift = (u) => { const { hop = 0, squash = 0, arms } = lift(u), up = 42 * (arms?.L.k || 0); return { hop, squash, arms: { L: up, R: up } }; };

  Object.assign(PF, { leap, lift: (u, id) => (PF.specOf(id)?.kind === 'block' ? blockLift : lift)(u) });
})(globalThis.PhyFriends);

// lib/fwiends/characters/cast.js
/*
 * The cast: every friend's owner, how the friend is written, and who knows whom (lib/fwiends/src/cast.js).
 *
 * name     The friend's name as its owner writes it.
 * pronoun  As the owner gave it; "they" until told.
 * species  Two or three lower-case words, as the friend's label on the gallery gives them.
 * looks    What there is to see, for a reader who cannot see it.
 * credit   The owner's handle and page, as the gallery credits them.
 * agreed   What the owner has agreed to: 'gallery', anything on the phy's fwiends page, its toys and
 *          games included; and 'video', apart only because videos are published elsewhere (YouTube, say).
 * voice    true only if the owner has given the friend lines; otherwise the friend speaks in marks.
 *
 * The gallery (index.html) is written from this file as it opens, in this order, and the last page of the ruled sea keeps it.
 *
 * know lists pairs of friends whose owners know each other in real life; everyone else is a
 * stranger to everyone but the host. optIn lists pairs whose owners have both agreed to touch or
 * rivalry. Add a pair only when phy says so.
 */
PhyFriends.cast.define({
  host: 'phy',
  friends: {
    howdi: {
      name: 'Howdi', pronoun: 'he', species: 'sky-blue wolf',
      looks: 'a sky-blue wolf',
      credit: { handle: '@howdi1129', href: 'https://x.com/howdi1129' }, agreed: ['gallery', 'video'],
    },
    yuanyuan: {
      name: 'YuanYuan', pronoun: 'he', species: 'lavender-haired cat',
      looks: 'a white cat in a navy yukata, with a lavender mop, a curl on his crown, red-brown eyes and a red-and-white cord round one ankle',
      credit: { handle: '@Milk_YuanYuan', href: 'https://x.com/Milk_YuanYuan' }, agreed: ['gallery', 'video'],
    },
    phy: {
      name: 'phy', pronoun: 'they', species: 'tuxedo eevee',
      looks: 'a tuxedo eevee, with cookies-and-cream crumbs on their ruff and tail',
      credit: { handle: 'linkedin', href: 'https://www.linkedin.com/in/po-hung-yeh-6a8134116' }, agreed: ['gallery', 'video'], voice: true,
    },
    fruit: {
      name: 'Fruit', pronoun: 'he', species: 'navy-blue wolf',
      looks: 'a navy-blue wolf with small cyan horns, a spiky royal-blue mop, grey-tipped ears, red eyes, little teal bat wings and a big navy tail with a lighter blue end',
      credit: { handle: 'fb/cheekullowo', href: 'https://www.facebook.com/cheekullowo/' }, agreed: ['gallery', 'video'],
    },
    yuda: {
      name: 'Yuda', pronoun: 'he', species: 'slate-blue wolf',
      looks: 'a slate-blue wolf with white eyebrow spots and a cyan bandana',
      credit: { handle: '@YuDa_Hay', href: 'https://x.com/YuDa_Hay' }, agreed: ['gallery', 'video'],
    },
    terry: {
      name: 'Terry', pronoun: 'he', species: 'yellow plush toy',
      looks: 'a yellow plush toy with huge floppy ears, a fluffy bib and dark felt soles',
      credit: { handle: '@FreshSnails_x_6', href: 'https://x.com/FreshSnails_x_6' }, agreed: ['gallery', 'video'],
    },
    brian: {
      name: 'Brian', pronoun: 'he', species: 'cream fox',
      looks: 'a cream fox in an orange newsboy cap and a green bandana, with one amber eye and one blue',
      credit: { handle: 'fb/brian.ren.856964', href: 'https://www.facebook.com/brian.ren.856964/' }, agreed: ['gallery', 'video'],
    },
    mumuyou: {
      name: 'mumuyou', pronoun: 'he', species: 'white fox',
      looks: 'a white fox with a blond mop, sky-blue ears, a blue diamond on his forehead, one blue eye and one yellow',
      credit: { handle: 'fb/MuMuYouo', href: 'https://www.facebook.com/MuMuYouo' }, agreed: ['gallery', 'video'],
    },
    kevin: {
      name: 'K3V1N', pronoun: 'he', species: 'ice-blue cat',
      looks: 'an ice-blue cat with a yellow mark on his forehead, one eye blue over mint and the other orange over yellow, and a white-tipped tail',
      credit: { handle: '@K3V1N_V01D', href: 'https://x.com/K3V1N_V01D' }, agreed: ['gallery', 'video'],
    },
    bardell: {
      name: 'BarDell', pronoun: 'he', species: 'maple syrup puppy',
      looks: 'a cream puppy with a shaggy crimson mop and a curl on top, chocolate-brown ears and feet, amber eyes and a red-tipped tail',
      credit: { handle: 'bardell_kc', href: 'https://sites.google.com/view/bardell-kc' }, agreed: ['gallery', 'video'],
    },
    weiwei: {
      name: 'WeiWei', pronoun: 'he', species: 'orange fox',
      looks: 'an orange fox with a white mop, white eyebrows, a white muzzle and a big white ruff, pink inner ears, one eye blue over mint and the other brown over yellow, and a bushy tail with a peach end',
      credit: { handle: 'fb/Aawei1105', href: 'https://www.facebook.com/Aawei1105/' }, agreed: ['gallery', 'video'],
    },
    mosing: {
      name: 'mosing', pronoun: 'he', species: 'black dragon',
      looks: 'a black dragon with a spiky black mop, two cyan horns, big ears cyan inside and at the tips, a white diamond and cyan spots on his forehead, a white muzzle and a big white ruff, one eye green and the other amber, and a tail with cyan fins',
      credit: { handle: 'fb/furry.QAQ', href: 'https://www.facebook.com/furry.QAQ' }, agreed: ['gallery', 'video'],
    },
    yawei: {
      name: 'Yawei', pronoun: 'he', species: 'sky-blue dragon',
      looks: 'a sky-blue dragon with a big spiky white mane, two long white horns and a white crest between them, long pale grey-blue ears, dark red eyes under white spots, small teal wings with a yellow streak, and a tail banded in yellow and white with a white tuft',
      credit: { handle: 'fb/yaweithedragon', href: 'https://www.facebook.com/yaweithedragon' }, agreed: ['gallery', 'video'],
    },
    cowosus: {
      name: 'cowosus', pronoun: 'he', species: 'australian shepherd',
      looks: 'a white Australian Shepherd like a pineapple, with golden thighs scaled in orange diamonds, a ruff and tail tipped with green leaves, a lime patch round one eye, one folded ear, a red-tipped curl, a mint band across his muzzle and blue eyes, the left one orange at the bottom',
      credit: { handle: 'linktr.ee/cowosus', href: 'https://linktr.ee/cowosus' }, agreed: ['gallery', 'video'],
    },
    raze: {
      name: 'Raze', pronoun: 'he', species: 'dark-teal dragon',
      looks: 'a dark-teal dragon in a short-sleeved teal hoodie with white headphones round his neck, with one cyan horn, big ears tipped in teal and purple, a cyan fringe swept over one eye, one eye cyan and the other lavender, and a slim tail ending in a teal tuft',
      credit: { handle: 'fb/huang.alan.9279', href: 'https://www.facebook.com/huang.alan.9279/' }, agreed: ['gallery', 'video'],
    },
    tanyuan: {
      name: 'tanyuan', pronoun: 'he', species: 'tan dog',
      looks: 'a tan dog in a blue-grey hoodie, with a white mop streaked with red, red eyes and one folded ear',
      credit: { handle: '@tanyuan_UwU', href: 'https://x.com/tanyuan_UwU' }, agreed: ['gallery', 'video'],
    },
    alfie: {
      name: 'Alfie', pronoun: 'they', species: 'coral tabby cat',
      looks: 'a coral tabby cat in round glasses, with a red mark on the forehead, amber eyes and a bushy coral tail',
      credit: { handle: '@alfiecat_djq', href: 'https://x.com/alfiecat_djq' }, agreed: ['gallery', 'video'],
    },
    teni: {
      name: 'Teni', pronoun: 'he', species: 'cyan-haired glaceon',
      looks: 'a Glaceon with a cyan bob that ends in dark-teal diamonds, a curl on the crown and a diamond-tipped tail',
      credit: { handle: '@foxx_manome', href: 'https://x.com/foxx_manome' }, agreed: ['gallery', 'video'],
    },
    whitedeer: {
      name: 'WhiteDeer', pronoun: 'he', species: 'ocean deer',
      looks: 'a pale blue deer with branched blue antlers and a white face, in a sailor suit with a navy collar and neckerchief and a white sailor hat with a gold anchor',
      credit: { handle: 'fb/bai.lu.149190', href: 'https://www.facebook.com/bai.lu.149190/' }, agreed: ['gallery', 'video'],
    },
    jiaoyue: {
      name: 'jiaoyue', pronoun: 'he', species: 'lavender dog',
      looks: 'a lavender dog with a white face and chest, pale blue eyes, white paws and a big purple tail with a white end',
      credit: { handle: 'github/Louis0325', href: 'https://github.com/Louis0325' }, agreed: ['gallery', 'video'],
    },
    claude: {
      name: 'Claude', pronoun: 'it', species: 'language model',
      looks: 'the machine that drew this page, as it appears in Claude Code: a small terracotta block with two tall eyes, a stub of an arm on each side and four short legs',
      credit: { handle: '@AnthropicAI', href: 'https://x.com/AnthropicAI' }, agreed: ['gallery', 'video'],
    },
  },
  know: [['yuda', 'fruit']],
  optIn: [],
});

// lib/fwiends/characters/howdi/howdi.js
/*
 * Howdi, a sky-blue wolf with a navy mop. Colors from the color bar of examples/IMG_3308.png; hair and eyes also from
 * IMG_9372.png and the crayon drawing, which all replace the older ref.jpg. The navy is that of the hair as drawn.
 * The ice blue and the white are a step deeper than on the bar, so that both hold on paper.
 */
PhyFriends.define('howdi', {
  palette: {
    fur: '#6ec7ff', ice: '#d0edfe', white: '#eceff3', iris: '#1447b8', blush: '#ffc0c3',
    navy: '#223b7c', belly: '#a7deff', glow: '#55a2fe', pad: '#ff9ea4',
  },
  // The dark blue of the irises over their bright blue, without the pupil and the mint crescent.
  eyes: { at: [33, 4], size: [16, 35], low: 'glow', split: 0.14 },
  mouth: { at: [0, 28], ink: 'navyShade' },
  blush: { at: [51, 27], size: [19, 12] }, // The pink of the bar, lightened, as in phy's approved drawing.
  marks: [
    // The pale starts beside the eyes, not over them, and the sky blue comes down between them, as in the three newer pictures.
    { half: [[0, 8], [13, 6], [26, 1], [44, 0], [66, -2, 1], [72, 4], [87, 6], [95, 12, 1], [87, 18], [93, 28, 1], [82, 33], [76, 43, 1], [62, 47], [34, 51], [0, 54]], fill: 'ice' },
    // The short dark brows of IMG_3308.png and the crayon drawing, just under the fringe.
    { shape: 'oval', at: [32, -23.5], size: [19, 6.5], tilt: 8, fill: 'navyShade', pair: true },
    { on: 'body', half: [[0, 50], [22, 60], [27, 92], [20, 122], [0, 138]], fill: 'belly' },
    // The paw pads of IMG_9372.png, four toes and all, on the soles, in the pink of the bar.
    { on: 'foot', when: 'sit', shape: 'oval', at: [53, 123.5], size: [14, 9], fill: 'pad' },
    ...[[42.5, 117], [49, 111.5], [56.5, 111], [63, 116]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [5.4, 6.4], fill: 'pad' })),
  ],
  // The owner asked for the navy band to run from edge to edge, with a sky-blue tip above it. It crosses the middle of
  // the ear, as in every picture. The white inside is one point that ends within it, so that it stays whole above that.
  ears: {
    at: [57, -46], tip: [94, -146], w: 72, face: 14, round: 0.66, fill: 'fur',
    zones: [{ from: 0.5, to: 0.67, fill: 'navy' }],
    inner: 'white', inset: 0.58,
  },
  // The mop: a tall lock on the crown, one either side of it, a spike out over each ear, one down each temple and a long
  // one between the eyes, which sweeps to his left as in IMG_3308.png and IMG_9372.png. Its gaps are high, so that
  // the forehead shows. The last tips go round the back.
  hair: {
    fill: 'navy', proud: 6, flare: 3,
    hem: { tips: [[-98, -20, -34], [-70, -7, -38], [-44, -15, -48], [-19, -29, -48], [5, 3, -48], [27, -27, -48], [45, -15, -38], [70, -7, -34], [98, -20, -30], [126, 0, -18], [150, 14, -4], [178, 21, 4], [206, 14, -4], [234, 0, -26]], depth: 20 },
  },
  horns: [
    { path: [[6, -62, 4], [2, -102, 8], [-16, -138, 10]], r: [32, 20, 1.5], fill: 'navy' },
    { path: [[32, -62, 6], [44, -88, 8], [52, -112, 8]], r: [24, 15, 1.5], fill: 'navy' },
    { path: [[-30, -62, 10], [-48, -84, 12], [-64, -98, 14]], r: [24, 15, 1.5], fill: 'navy' },
    { path: [[-58, -48, 14], [-84, -48, 14], [-108, -60, 14]], r: [24, 15, 1.5], fill: 'navy' },
    { path: [[58, -48, 14], [84, -47, 14], [108, -57, 14]], r: [24, 15, 1.5], fill: 'navy' },
  ],
  // The cheeks, as in every picture: a bold lock of the sky blue beside the eye, and two of the pale under it.
  tufts: [
    { path: [[62, -8, -16], [85, -5, -20], [105, 5, -26]], r: [19, 12, 1], pair: true },
    { path: [[62, 12, -22], [85, 18, -28], [105, 29, -34]], r: [18, 11, 1], pair: true },
    { path: [[50, 24, -18], [70, 34, -22], [87, 46, -28]], r: [17, 10, 1], pair: true },
    { path: [[60, 12, 10], [79, 13, -2], [95, 19, -16]], r: [15, 9.5, 1], pair: true, fill: 'ice' },
    { path: [[52, 26, 16], [67, 32, 4], [80, 40, -8]], r: [14, 9, 1], pair: true, fill: 'ice' },
  ],
  fur: { head: { from: 122 }, hair: { from: 125, n: 3 } }, // The mop's own locks grow only behind, so that none breaks up its hem at the temples.
  neck: { fill: 'ice', hem: { n: 9, front: 99, back: 84, depth: 16 }, r: [36, 20, 33] },
  sit: { elbow: [38, 90, 20], hand: [16, 119, 38], knee: [44, 111, 18], ankle: [50, 118, 32], foot: { c: [51, 121, 36], r: [18, 12.5, 16] } },
  arms: { r: [9.5, 11], paw: [11.8, 10.4, 12.4], zones: [{ from: 0.75, fill: 'ice', teeth: 3 }] },
  legs: { zones: [{ from: 0.6, fill: 'ice', teeth: 3 }] },
  // On his left, as in IMG_3308.png and IMG_9372.png, with a broad pale brush of an end. It rises clear of the cheek, and
  // rests on the ground.
  tail: {
    path: [[0, -2, 0], [38, -2, -20], [78, -8, -30], [106, -32, -26], [116, -68, -20], [106, -108, -12]], r: [8, 20, 30, 29, 20, 1],
    zones: [{ from: 0.58, fill: 'ice', teeth: 3 }],
  },
});

// lib/fwiends/characters/yuanyuan/yuanyuan.js
/*
 * YuanYuan, a white cat with a mop of lavender hair and a thick curl on the crown. Head and hair from
 * examples/icon.png, the color standard; the body, the soles, the tail and the ankle cord from 2507.png, and the
 * yukata, which has no sleeves, from 2508.png.
 * The white is the icon's, deepened and cooled a little so that it still reads as white on cream paper, and the lavender
 * is the icon's with a little of the chroma that the hair has in 2507.png.
 */
PhyFriends.define('yuanyuan', {
  palette: {
    fur: '#f3edef', hair: '#a3a4cb', iris: '#97423a', blush: '#ffb6a7',
    glow: '#ebada8', pink: '#fcd6d0', flush: '#f8998b', navy: '#575a7e', pale: '#bfceef', red: '#b8514a',
  },
  // The icon's own measure: 172 wide with the hair and 146 high, on a broad, low jaw.
  head: { c: [0, -24, 0], r: [80, 70, 70], cheeks: 0.05, cheekY: 0.5, flat: 0.25, lower: { out: 1.1, w: 0.94, h: 0.3, y: 0.62, k: 0.12, tuck: 0.1, chin: 2.3 } },
  eyes: { at: [33.5, 4], size: [14, 33], low: 'glow', split: 0.3 }, // The icon's pink glow below.
  blush: { at: [53.5, 23.5], size: [21.5, 13.5] },
  marks: [
    // The two dots where eyebrows would be, in the color of the hair, as 2604.png and 2604(2).png fill them.
    { shape: 'oval', at: [28.5, -33], size: [15, 14], fill: 'hair', pair: true },
    // The three strokes across each blush. They all lean to the viewer's right, as a hand draws them, so they are no pair.
    ...[[49.4, 24, 6], [53.5, 23.5, 8.5], [57.6, 23, 6]].flatMap(([x, y, long]) => [['cheekL', x], ['cheekR', -x]].map(([on, at]) => ({ on, shape: 'pill', at: [at, y], size: [2, long], tilt: 18, fill: 'flush' }))),
    // Locks that lie over one another down the back of his head, as in 2507.png: the shade under the point of each. The
    // first two lie under a lock of `horns` that stands off the hair.
    { on: 'hair', turn: 180, points: [[-42, -26, 1], [-46, -8], [-41, 7, 1], [-30, 1], [-10, -16, 1]], fill: 'hairShade' },
    { on: 'hair', turn: 180, points: [[36, -4, 1], [37, 14], [32, 27, 1], [22, 19], [11, 7, 1]], fill: 'hairShade' },
    ...[[5, -46, 1], [33, -60, -1], [-12, 14, 1]].map(([x, y, k]) => (
      { on: 'hair', turn: 180, points: [[x + 15 * k, y - 18, 1], [x + 8 * k, y - 2], [x - 6 * k, y + 13, 1], [x - 9 * k, y + 2], [x - 13 * k, y - 10, 1], [x - 5 * k, y + 2], [x + 5 * k, y - 5]], fill: 'hairShade' })),
    // The yukata is crossed left over right, so the edge of the top panel runs on from the collar down to the hem on
    // his right, and the collar of the other panel passes under it, in shade. Never the other way: right over left is
    // how the dead are dressed. The white chest shows in the V, and the collar goes on round the back of his neck.
    { on: 'coat', points: [[-60, 26, 1], [0, 26], [60, 26, 1], [24, 50], [2, 74, 1], [-24, 52], [-60, 40, 1]], fill: 'furShade' },
    { on: 'coat', points: [[-60, 33, 1], [-22, 45], [8, 74, 1], [2, 84, 1], [-14, 76], [-32, 61], [-60, 56, 1]], fill: 'paleShade' },
    { on: 'coat', points: [[60, 33, 1], [22, 45], [5, 62], [-3, 74], [-13, 98], [-23, 130, 1], [-9, 130, 1], [1, 102], [10, 81], [19, 70], [33, 61], [60, 56, 1]], fill: 'pale' },
    { on: 'coat', turn: 180, points: [[-60, 33, 1], [-20, 33], [20, 33], [60, 33, 1], [60, 57, 1], [20, 57], [-20, 57], [-60, 57, 1]], fill: 'pale' },
    // Its print of pale dots, all the way round.
    ...[[-30, 107], [-46, 122], [4, 118], [18, 104], [32, 118], [64, 106], [70, 124], [104, 112], [140, 126], [164, 106], [-164, 124], [-138, 108], [-104, 122], [-72, 110], [41, 67], [-43, 68], [84, 66], [128, 67], [-84, 66], [-128, 67]]
      .map(([turn, y]) => ({ on: 'coat', shape: 'oval', at: [0, y], turn, size: [8, 8], fill: 'pale' })),
    // The hollow of each loop of the bow.
    { on: 'bowR', shape: 'oval', at: [-54, 71], turn: 180, size: [28, 9], fill: 'paleShade' },
    { on: 'bowL', shape: 'oval', at: [15, 76], turn: 180, size: [26, 10], fill: 'paleShade' },
    // The white strand of the cord, which is as wide sitting as standing.
    ...[-157, -112, -67, -22, 23, 68, 113, 158].flatMap((turn) => [['sit', 3.2], ['stand', 4]].map(([when, y]) => (
      { on: 'legR', when, t: 0.715, turn, points: [[0, -y, 1], [5, -y, 1], [1, y, 1], [-4, y, 1]], lift: 3, fill: 'fur' }))),
    // Pink pads under his feet.
    { on: 'foot', when: 'sit', shape: 'oval', at: [48, 122], size: [17, 12], fill: 'blush' },
    ...[[37.5, 112], [48, 108], [58.5, 112]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7.5], fill: 'blush' })),
  ],
  // Broad at the root and as far apart as the icon's, whose tips stand out past the head.
  ears: {
    at: [58, -64], tip: [104, -128], w: 100, face: 34, round: 0.5, crisp: 0.6, fill: 'hair', inner: 'pink', inset: 0.23,
    fluff: { fill: 'fur', inset: 0.42, to: 0.42 },
  },
  // The icon's fringe: a broad middle lock, a short one over each brow and a long one down past each eye, all cut to
  // points, then ragged from the cheeks to the nape. A line with corners gives them straighter sides than `tips` would.
  hair: {
    fill: 'hair', proud: 7, skirt: 0.12,
    hem: { sym: true, line: [[0, -27, 1], [8.5, -37], [16.5, -53], [28, -76, 1], [28.5, -52], [29, -29, 1], [36, -38], [43, -52, 1], [46, -20], [51, 5, 1], [59, -6, 1],
      [68, 9, 1], [76, -2, 1], [85, 14, 1], [97, 3, 1], [110, 25, 1], [122, 15, 1], [136, 38, 1], [148, 28, 1], [160, 43, 1], [170, 33, 1], [180, 44, 1]] },
  },
  fur: { head: false, hair: false }, // The tufts at his cheeks are the only fur the icon draws on his head, and the mop has locks of its own below.
  mouth: { at: [0, 23], ink: 'iris', tongue: 'glow' },
  horns: [
    // The curl: narrow where it grows, thick over the top, and back in to a point, open low on his right. It leans back.
    // Three tubes that overlap, for one alone is too coarse to look round.
    { path: [[0, -90, -5], [4, -106, -4], [6.5, -122, -4], [4, -137, -5], [-5, -147.5, -9]], r: [7, 8.5, 11, 13, 14.3], fill: 'hair' },
    { path: [[4, -137, -5], [-5, -147.5, -9], [-17, -151, -14], [-28, -146.5, -18]], r: [13, 14.3, 14, 11.5], fill: 'hair' },
    { path: [[-17, -151, -14], [-28, -146.5, -18], [-34.5, -136, -18], [-34, -126, -14], [-29, -118, -8]], r: [14, 11.5, 8, 4.5, 0.8], fill: 'hair' },
    // A jagged lock out at each side.
    { path: [[74, -26, -10], [86, -19, -10], [98, -8, -13]], r: [12, 9, 1], fill: 'hair', pair: true },
    { path: [[62, -8, -28], [82, 2, -36], [98, 13, -44]], r: [15, 10, 1], fill: 'hair', pair: true },
    // More of them round the back, as in 2507.png and 2601(2).png.
    { path: [[50, -34, -48], [62, -28, -64], [70, -16, -80]], r: [14, 10, 1], fill: 'hair', pair: true },
    { path: [[26, -26, -58], [32, -18, -75], [37, -5, -91]], r: [15, 11, 1], fill: 'hair' },
    { path: [[-20, -4, -62], [-25, 5, -78], [-29, 18, -93]], r: [15, 11, 1], fill: 'hair' },
    { path: [[48, 2, -48], [56, 9, -64], [61, 21, -77]], r: [14, 10, 1], fill: 'hair', pair: true },
  ],
  tufts: [
    { path: [[62, 12, -2], [84, 15, -5], [103, 23, -10]], r: [15, 10, 1], pair: true },
    { path: [[48, 28, 0], [63, 35, -3], [75, 45, -8]], r: [13, 8, 1], pair: true },
  ],
  body: { fill: 'navyShade' },
  coat: { fill: 'navy', hem: 131, proud: 4, skirt: 0.85 },
  arms: { fill: 'navy', r: [10, 10.5], zones: [{ from: 0.16, fill: 'fur' }] },
  // The robe lies over his thighs. A red and white cord is tied round his right ankle.
  legs: {
    fill: 'navyShade', zones: [{ from: 0.42, fill: 'fur' }], foot: 'fur', r: [15, 13.5],
    R: { zones: [{ from: 0.42, fill: 'fur' }, { from: 0.66, to: 0.82, fill: 'red', grow: 3 }] },
  },
  // The forelegs are short, so that the sash shows whole above them.
  sit: { shoulder: [22, 99, 20], elbow: [20, 108, 34], hand: [17, 119, 42], knee: [46, 90, 29], ankle: [47, 110, 31], foot: { c: [48, 118, 38], r: [19, 15.5, 15] } },
  standing: { elbow: [43, 87, 18], hand: [45, 107, 30] },
  // White to its tip, as in 2507.png and 2601(2).png, with a few points of fur along it; the end turns up as in seal.png.
  // It comes forward beside him, clear of his cheek in a turn. 2604.png and 2604(2).png give it a blue striped end.
  tail: { path: [[0, 0, 0], [42, 6, -12], [84, 1, -8], [107, -22, 4], [108, -50, 14], [122, -66, 20]], r: [8.5, 12, 14.5, 15, 13.5, 10.5], plume: { from: 0.36, to: 0.78, rings: 3, n: 5, len: 1.15, r: 1 } },
  extras: [
    // What the strokes of the blush are drawn on: a ball that touches the cheek there and leans further out than it, so
    // that the far strokes go with the far blush.
    { on: 'head', name: 'cheek', at: [-10.7, 7.5, 11.0], r: [80, 80, 80], key: 105.5, pair: true },
    // Its key puts it over his knees and under his arms, which hang a little forward for it when he stands.
    { on: 'body', name: 'sash', key: 14, wrap: 'body', top: 75, hem: 90, proud: 6, skirt: 0.85, fill: 'pale' },
    // The bow sits a little to his right, so that a loop of it shows beside him from the front.
    { on: 'body', name: 'bowR', at: [-52, 72, -40], r: [29, 12, 8], tilt: 24, fill: 'pale' },
    { on: 'body', name: 'bowL', at: [12, 76, -46], r: [26, 13, 8], tilt: -20, fill: 'pale' },
    { on: 'body', name: 'bowTailR', path: [[-22, 86, -46], [-53, 91, -47], [-82, 100, -40]], r: [5, 8, 8], fill: 'pale' },
    { on: 'body', name: 'bowTailL', path: [[-14, 86, -46], [-6, 102, -49], [-2, 116, -47]], r: [5, 7, 7], fill: 'pale' },
    { on: 'body', name: 'knot', at: [-18, 82, -51], r: [9, 9, 5], fill: 'pale', step: 1 },
  ],
});

// lib/fwiends/characters/phy/phy.js
/*
 * phy, a tuxedo eevee, the host. Colors from examples/icon.png, markings from examples/ref.png and, for the body,
 * examples/front.png, walking.png and curled-happy.png: a white blaze, tall ears whose dark tips fold outward under a
 * pale streak, a crest of two locks with a pale edge each, a pale belly, and a coat of cookies and cream: dark crumbs
 * on the mane and on the big marbled tail, which has a dark cookie with one cream chip for its base.
 * The limbs do not match: phy's left foreleg is pale all the way up and the left hind foot is dark, while the right
 * foreleg is dark down to a white paw and the right hind foot wears a white sock.
 */
PhyFriends.define('phy', {
  palette: {
    fur: '#8c7979', white: '#f5ede6', iris: '#a3b549', glow: '#d3d35c', blush: '#f9c3b2', ink: '#2b1a22',
    dark: '#705d60', inner: '#f9bcaa', marble: '#dabbb1', cream: '#efe2d8', crumb: '#655053',
  },
  // A small cat's head, half as wide again as it is high, on the house's two parts. phy's decision: slimmer than the house's.
  head: { c: [0, -14, 0], r: [73, 58, 62] },
  // Green over yellow, as in every picture with open eyes.
  eyes: { at: [30.5, 1], size: [15, 33], low: 'glow', split: 0.24, stroke: 'ink' },
  mouth: { at: [0, 23], ink: 'dark' },
  blush: { at: [47, 23], size: [21, 12.5], tilt: -8 },
  marks: [
    // The blaze, a narrow peak that widens into soft cheeks. They go on round the side, under their tufts.
    // It goes just past the chin: with less, fur shows there when the head tips back, and with more, white shows from behind.
    { half: [[0, -39, 1], [3.5, -24], [9.5, -7], [20, 9], [34, 14], [46, 11], [57, 11], [64, 14], [66, 20], [63, 26], [58, 31], [50, 37], [34, 42], [0, 46]], fill: 'white' },
    // The pale belly, as in curled-happy.png.
    { on: 'body', half: [[0, 60], [20, 74], [27, 92, 1], [23, 97], [28, 107, 1], [23, 112], [24, 121, 1], [14, 129], [0, 132]], fill: 'white' },
    // Cookie crumbs, no two alike. On the bib, as in icon.png: a big one, two dots beside it and a triangle under it,
    { on: 'neck', at: [-17, 72], points: [[-10, -6, 1], [2, -12, 1], [11, -4, 1], [7, 9, 1], [-5, 11, 1]], fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [6, 77], size: [6, 6], fill: 'crumb' },
    { on: 'neck', shape: 'oval', at: [14, 70], size: [5, 5], fill: 'crumb' },
    { on: 'neck', at: [2, 92], points: [[-8, -5, 1], [7, -6, 1], [0, 6, 1]], fill: 'crumb' },
    // more round its sides and its back,
    { on: 'neck', at: [27, 83], points: [[-6, -3, 1], [2, -6, 1], [6, 2, 1], [-1, 6, 1]], fill: 'crumb' },
    { on: 'neck', at: [-39, 82], points: [[-6, -7, 1], [4, -6, 1], [6, 5, 1], [-4, 7, 1]], fill: 'crumb' },
    { on: 'neck', turn: 100, at: [0, 74], points: [[-8, -5, 1], [3, -9, 1], [9, 2, 1], [0, 9, 1], [-8, 5, 1]], fill: 'crumb' },
    { on: 'neck', turn: -124, at: [0, 70], points: [[-7, -6, 1], [6, -7, 1], [8, 5, 1], [-3, 8, 1]], fill: 'crumb' },
    { on: 'neck', turn: 168, at: [0, 74], points: [[-9, -5, 1], [1, -10, 1], [10, -1, 1], [5, 8, 1], [-7, 7, 1]], fill: 'crumb' },
    // and on the lobes: a dark one by the left cheek, as in front.png and walking.png, and one behind on the right.
    { on: 'maneL', t: 0.72, turn: 0, points: [[-9, -8, 1], [6, -9, 1], [10, 4, 1], [-4, 9, 1]], fill: 'crumb' },
    { on: 'scruffR', t: 0.62, turn: -78, points: [[-8, -7, 1], [5, -9, 1], [9, 4, 1], [-3, 9, 1]], fill: 'crumb' },
    // On the tail, all the way round: a chip on the cookie, then a small crumb, a big one where marble meets cream, and a small one.
    { on: 'tail', t: 0.35, turn: 4, points: [[-6, -4, 1], [2, -7, 1], [7, 1, 1], [0, 7, 1], [-6, 4, 1]], fill: 'white' },
    { on: 'tail', t: 0.56, turn: -8, points: [[-5, -4, 1], [3, -6, 1], [6, 2, 1], [-2, 6, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.64, turn: 32, points: [[-11, -8, 1], [2, -13, 1], [12, -4, 1], [9, 10, 1], [-7, 11, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.76, turn: 27, points: [[-5, -4, 1], [2, -6, 1], [6, 1, 1], [0, 6, 1], [-5, 4, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.3, turn: 190, points: [[-6, -4, 1], [2, -7, 1], [7, 1, 1], [0, 7, 1], [-6, 4, 1]], fill: 'white' },
    { on: 'tail', t: 0.64, turn: 175, points: [[-11, -8, 1], [2, -13, 1], [12, -4, 1], [9, 10, 1], [-7, 11, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.76, turn: 210, points: [[-5, -4, 1], [2, -6, 1], [6, 1, 1], [0, 6, 1], [-5, 4, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.68, turn: 110, points: [[-7, -5, 1], [3, -8, 1], [8, 2, 1], [0, 8, 1], [-7, 5, 1]], fill: 'crumb' },
    { on: 'tail', t: 0.66, turn: -122, points: [[-7, -5, 1], [3, -8, 1], [8, 2, 1], [0, 8, 1], [-7, 5, 1]], fill: 'crumb' },
    // The soles, as in icon.png: white, the dark left foot's too, with a gray heel and a pink pad. phy's decision: the pads stay.
    { on: 'footL', when: 'sit', shape: 'oval', at: [51, 117], size: [32, 26], fill: 'white' },
    { on: 'foot', when: 'sit', at: [51, 128], points: [[-15, -3, 1], [-8, -1], [-4, -5, 1], [1, -1], [6, -4, 1], [15, -3, 1], [14, 12], [-14, 12]], fill: 'fur' },
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 116], size: [15, 13], fill: 'inner' },
  ],
  ears: {
    at: [40, -42], tip: [78, -140], w: 74, face: 14, round: 0.6, crisp: 0, waist: 0.12, fill: 'fur', inner: 'inner', inset: 0.3,
    fluff: { fill: 'innerShade', inset: 0.3, to: 0.34, teeth: 0 },
    zones: [{ from: 0.68, fill: 'dark' }],
    tufts: [
      // Two round lobes of fur that reach into the pink from its lower edge.
      { t: 0.32, x: -0.52, to: [17, -5], r: 14, fill: 'fur' }, { t: 0.13, x: -0.45, to: [16, 1], r: 12, fill: 'fur' }, { t: 0.22, x: -0.75, to: [3, 0], r: 11, fill: 'fur' },
      // The tip folds outward in two round lobes, under a pale streak.
      { t: 0.86, x: 0.3, to: [28, -4], r: 14, fill: 'dark' }, { t: 0.72, x: 0.7, to: [18, 14], r: 12, fill: 'dark' },
      { t: 0.66, x: -0.82, to: [-11, 22], r: 5, fill: 'marble' }, { t: 0.66, x: -0.82, to: [9, -14], r: 5, fill: 'marble' },
    ],
  },
  tufts: [
    // The crest: a round lock that stands and one that lies over the right temple, each dark over a pale edge. The two
    // of a pair share a root, so that they change sides together and the pale one never shows whole.
    { path: [[4, -58, 0], [-8, -77, 2], [-30, -94, 4]], r: [22, 18, 5], fill: 'marble' },
    { path: [[4, -58, 0], [2, -77, 2], [-19, -94, 4]], r: [26, 20, 6], fill: 'dark' },
    { path: [[12, -48, 14], [10, -60, 14], [3, -70, 12]], r: [28, 20, 9] },
    { path: [[-9, -50, 34], [-32, -56, 30], [-54, -39, 22]], r: [11, 12, 4.5], fill: 'marble' },
    { path: [[-9, -50, 34], [-27, -50, 33], [-47, -33, 26]], r: [13, 12, 4.5], zones: [{ from: 0.34, fill: 'dark', teeth: 2, bite: 0.35 }] },
    // The cheeks: one plump dark lobe at the height of the eyes, and the white cheek's own round tuft under it.
    { path: [[55, -3, -8], [73, -4, -14], [87, 2, -20]], r: [13, 11, 6], pair: true },
    { path: [[55, 14, -16], [73, 17, -22], [88, 24, -28]], r: [13, 11, 6], pair: true },
    { path: [[42, 26, -16], [58, 33, -22], [71, 41, -28]], r: [13, 10, 5.5], pair: true },
    { path: [[47, 23, 14], [59, 24, 7], [70, 27, -2]], r: [11.5, 10, 6.5], fill: 'white', pair: true },
    // The nape: a soft fold behind them.
    { path: [[28, 8, -36], [36, 19, -44], [40, 27, -48]], r: [17, 13, 7], pair: true },
  ],
  // Smooth but for its lobes. phy's decision: the fur at the sides stays, since without it the whole face is out of balance.
  fur: { head: false },
  // An eevee's mane, big and all the way round. phy's decision: phy comes from Eevee, so the mane is fuller than it was.
  neck: { // The white bib in front of its lobes (extras).
    fill: 'white', trim: { fill: 'marble', width: 6 }, c: [0, 65, 4], r: [51, 33, 43], skirt: 0.62, flare: 0, spread: 0.06,
    hem: { line: [[0, 108], [10, 105], [18, 98], [23, 89, 1], [31, 96], [43, 99], [55, 95], [63, 84, 1], [74, 93], [88, 95], [101, 91], [109, 82, 1], [120, 91], [135, 93], [148, 90], [156, 83, 1], [168, 92], [180, 94]], sym: true },
  },
  // An arm wears the mane's cream at its shoulder, which shows only when it is raised: it comes out from between the lobes.
  arms: { fill: 'cream', r: [10, 11.5], paw: [12.6, 11.2, 12.8], zones: [{ from: 0.52, fill: 'fur', teeth: 3 }, { from: 0.8, fill: 'white', teeth: 3, bite: 0.3 }], L: { zones: [{ from: 0.52, fill: 'marble', teeth: 3 }, { from: 0.78, fill: 'white', teeth: 3, bite: 0.3 }] } },
  legs: { foot: 'white', zones: [{ from: 0.75, fill: 'white', teeth: 3 }], L: { foot: 'fur', zones: [] } },
  // The forepaws rest between the hind feet, which point at us at either side, as in examples/sketch.jpg.
  // The shoulder is far out because a seated foreleg is drawn in under the chest: it ends up at 55, so raised arms start at the mane's sides.
  sit: { shoulder: [190, 70, 10], elbow: [31, 95, 32], hand: [18, 120, 44], knee: [46, 109, 18], ankle: [50, 117, 32], foot: { c: [52, 118, 38], r: [20, 15.5, 15] } },
  standing: { shoulder: [54, 70, 6], elbow: [56, 95, 8], hand: [58, 119, 14] },
  tail: { // Dark, marble, cream, and marble again under the white tip, as in ref.png.
    path: [[0, -6, 0], [42, -6, -12], [84, -24, -14], [107, -66, -10], [101, -110, -4], [70, -142, 0]], r: [10, 25, 36, 38, 30, 2],
    fill: 'crumb', zones: [{ from: 0.46, fill: 'marble', teeth: 5, grow: 2 }, { from: 0.65, fill: 'cream', teeth: 4, grow: 3 }, { from: 0.84, fill: 'marble', teeth: 4, grow: 3 }, { from: 0.92, fill: 'white', teeth: 3, grow: 3 }],
    plume: false, // One smooth round, as in every picture, but for the tufts below.
    tufts: [
      { t: 0.5, to: [32, -20, 0], r: 18, fill: 'marble' }, { t: 0.7, to: [30, -30, 0], r: 18, fill: 'cream' },
      { t: 0.8, to: [25, -34, 0], r: 16, fill: 'cream' }, { t: 0.7, to: [-28, -20, 0], r: 17, fill: 'cream' },
    ],
  },
  // The mane behind the bib: two rows of plump lobes all the way round, the lower ones in the gaps of the upper, each cream over a marble edge.
  extras: [
    ...[
      [[[46, 58, 5], [58, 58, 6], [77, 58, 6]], [20, 19, 9.5], 'mane'],
      [[[33, 59, -23], [41, 61, -30], [50, 64, -39]], [20, 18, 9.5]],
      [[[6, 60, -34], [8, 62, -44], [9, 67, -55]], [18, 17, 9]],
      [[[33, 62, 31], [40, 64, 37], [47, 68, 44]], [18, 16, 8]],
      [[[44, 75, 15], [55, 79, 18], [70, 86, 22]], [17, 15, 8]],
      [[[42, 72, -11], [53, 76, -15], [67, 82, -21]], [17, 15, 8]],
      [[[21, 74, -30], [27, 79, -39], [33, 87, -52]], [17, 15, 8], 'scruff'],
      [[[23, 80, 38], [27, 86, 45], [32, 96, 52]], [14, 13, 7]],
    ].flatMap(([path, r, name]) => [
      { on: 'body', path: path.map(([x, y, z]) => [x, y + 4, z]), r, fill: 'marble', pair: true, step: -2 },
      { on: 'body', path, r, name, fill: 'cream', pair: true },
    ]),
  ],
});

// lib/fwiends/characters/fruit/fruit.js
/*
 * Fruit, a navy-blue wolf with a royal-blue mop between two cyan horns, and small bat wings. The design is that of
 * examples/sitting.png, the color standard; the navy, the dark reds, the light blue of the tail and the blush are those of
 * moon.png, which are lighter, so that they stay legible on paper. The back is that of moon.png and spoon.png, and so are
 * the ear tips, of the mask's color.
 */
PhyFriends.define('fruit', {
  palette: {
    fur: '#283e74', mask: '#8da9b2', iris: '#791718', blush: '#e0a2b0',
    hair: '#3550e2', horn: '#23fbfd', inner: '#42d3d6', red: '#6a0b0c', stripe: '#1890dc',
    paw: '#1c6996', tip: '#3965a2', gold: '#c9c73a', wing: '#0298b7',
  },
  // Broad across the cheeks, where the ruff starts. The bend is as low as the nose of icon.png, so that the navy ends just over it.
  head: { r: [88, 68, 72], cheeks: 0.06, lower: { out: 1.12, w: 0.9, h: 0.34, y: 0.62, k: 0.11, tuck: 0.1, chin: 2.2 } },
  body: { fill: 'fur' }, // One navy from head to foot; its shade would read as black.
  eyes: { at: [33.5, 4], size: [15.5, 34], low: 'gold', split: 0.28 },
  blush: { at: [55, 28], size: [19, 11.5], tilt: -6 },
  mouth: { at: [0, 31.5], ink: 'furShade', fill: 'wing', tongue: 'inner' }, // Teal inside, with a cyan tongue.
  // The owner asked to leave out the small dark-red marks under the eyes.
  marks: [
    // The navy comes down between the eyes to where the nose would be. The pale rises round each eye, higher than in the
    // pictures, since dark red does not show on navy, and falls away to the cheek. Its three points go well past the outline and the
    // gaps between them stop well short of it: an edge that runs along the outline is cut in two as the head tips.
    { half: [[0, 6], [8, 2], [16, -7], [25, -13], [38, -13.5], [52, -9], [66, -4], [79, -1], [99, 6, 1], [84, 12], [96, 19, 1], [79, 25], [90, 33, 1], [70, 38], [54, 44.5], [34, 48.5], [0, 50.5]], fill: 'mask' },
    { points: [[36, -11], [43, -12], [49, -9.5], [52, -4], [48, 0], [37, 1]], fill: 'gold', pair: true }, // It peeps out behind the outer corner of each eye.
    { shape: 'oval', at: [25, -34], size: [16, 13], tilt: -12, fill: 'hair', pair: true },
    // The chest, a lightning bolt of two points down each side, edged in dark red as the owner asked.
    { on: 'body', half: [[0, 36], [23, 40, 1], [19, 60, 1], [32, 74, 1], [19, 87, 1], [31, 97, 1], [9, 133, 1], [9, 138, 1], [0, 138]], fill: 'red' },
    { on: 'body', half: [[0, 36], [18, 40, 1], [13.5, 61, 1], [26, 74, 1], [13, 87, 1], [25, 98, 1], [4.5, 132, 1], [4.5, 138, 1], [0, 138]], fill: 'mask' },
    // The back: a blue diamond between the wings, and a dark red line from it round each flank to the tail.
    { on: 'body', shape: 'line', points: [[2, 88], [42, 93], [10, 124]], width: 4, turn: 180, fill: 'red', pair: true },
    { on: 'body', shape: 'diamond', at: [0, 82], size: [18, 18], turn: 180, fill: 'stripe' },
    // Two diamonds on each hip, the lower one smaller.
    ...[['sit', 95, 88, 14, 18], ['sit', 116, 105, 10, 13], ['stand', 50, 114, 17, 21], ['stand', 72, 124, 11, 14]].map(([when, turn, y, ...size]) => (
      { on: 'body', when, shape: 'diamond', at: [0, y], size, turn, fill: 'stripe', pair: true })),
    { on: 'arm', shape: 'diamond', t: 0.24, turn: 58, size: [14, 17], fill: 'stripe' },
    { on: 'arm', shape: 'diamond', t: 0.24, turn: 58, size: [7, 9], fill: 'red' },
    // Three cyan claws to a paw. Those of the hands lie along the arm, so that on a raised hand they point away from the wrist.
    ...[-7, 0, 7].map((x) => ({ on: 'arm', t: 1, lift: -2, points: [[x - 2.2, 8], [x + 2.2, 8], [x + 2.2, 14], [x, 16.5], [x - 2.2, 14]], fill: 'horn' })),
    ...[[45, 125], [54, 126.5], [63, 125]].map((at) => ({ on: 'foot', when: 'sit', shape: 'pill', at, size: [4, 7], fill: 'horn' })),
    ...[[13, 179], [22, 180], [31, 179]].map((at) => ({ on: 'foot', when: 'stand', shape: 'pill', at, size: [4, 6], fill: 'horn' })),
    // The pads of moon.png, under the feet: they show only from below.
    ...[['sit', 56, 133], ['stand', 22, 186]].flatMap(([when, x, y]) => [[0, 2.4, 13, 2.2, 'inner'], [-10, 0.9, 5, 1.8, 'inner'], [10, 0.9, 5, 1.8, 'inner'], [-3.8, 0.4, 5, 1.2, 'horn'], [3.8, 0.4, 5, 1.2, 'horn']]
      .map(([dx, dy, w, h, fill]) => ({ on: 'foot', when, shape: 'oval', at: [x + dx, y + dy], size: [w, h], fill }))),
  ],
  ears: {
    at: [58, -46], tip: [101, -139], w: 74, face: 15, round: 0.6, fill: 'fur',
    zones: [{ from: 0.62, to: 0.71, fill: 'red' }, { from: 0.71, fill: 'mask' }],
    inner: 'inner', inset: 0.46, // A broad navy margin parts it from the horn.
    fluff: { fill: 'horn', inset: 0.56, to: 0.2 },
  },
  // The mop is a crown of spiky locks between the horns, whose jagged edge stops above the brow dots.
  hair: { fill: 'hair', proud: 2, flare: 0, hem: { tips: [[-46, -60, -72], [-24, -45, -64], [1, -33, -62], [22, -46, -66], [42, -58, -74], [72, -80, -84], [180, -84, -84], [288, -80, -81]] } },
  horns: [
    // Two folds of the nape, here and not among the tufts so that from behind they lie over the ends of the pale cheeks.
    { path: [[50, 8, -44], [72, 9, -38], [81, 11, -34]], r: [14, 12, 9.5], pair: true },
    { path: [[46, 24, -42], [66, 26, -37], [74, 28, -32]], r: [13, 12, 9.5], pair: true },
    { path: [[6, -68, 6], [11, -104, 6], [21, -139, 6]], r: [24, 15, 1.2], fill: 'hair' },
    { path: [[-6, -70, 10], [-10, -100, 11], [-8, -128, 12]], r: [20, 12, 1.2], fill: 'hair' },
    { path: [[-16, -68, 10], [-28, -92, 12], [-36, -114, 14]], r: [18, 11, 1.2], fill: 'hair' },
    { path: [[20, -66, 8], [31, -94, 9], [41, -119, 10]], r: [16, 10, 1.2], fill: 'hair' },
    // The forelocks stand out over the brow, as in moon.png.
    { path: [[-8, -74, 40], [-14, -74, 62], [-27, -62, 86]], r: [14, 10, 1.2], fill: 'hair' },
    { path: [[10, -72, 42], [9, -66, 62], [3, -47, 82]], r: [14, 10, 1.2], fill: 'hair' },
    { path: [[41, -60, 24], [45, -78, 22], [49, -97, 19], [53, -117, 15]], r: [13.2, 11.8, 7.6, 1.2], fill: 'horn', pair: true },
  ],
  tufts: [
    // The navy of the jaw in three straight spikes, and the pale cheeks in three of their own before them.
    { path: [[64, -8, -14], [88, -7, -18], [110, -3, -24]], r: [20, 12, 1], pair: true },
    { path: [[62, 12, -20], [86, 18, -26], [108, 27, -32]], r: [18, 11, 1], pair: true },
    { path: [[48, 28, -18], [68, 39, -24], [84, 52, -30]], r: [17, 10, 1], pair: true },
    { path: [[61, 7, 17], [79, 7, 3], [95, 9, -13]], r: [10.5, 8, 1], fill: 'mask', pair: true },
    { path: [[59, 20, 17], [77, 23, 2], [92, 30, -15]], r: [11, 8, 1], fill: 'mask', pair: true },
    { path: [[53, 31, 17], [66, 36, 5], [77, 43, -8]], r: [11, 8, 1], fill: 'mask', pair: true },
  ],
  fur: { head: { from: 116 }, hair: false, body: false },
  // The forelegs slant in to the paws and leave the chest bare, so that its red edge shows, as in sitting.png.
  sit: {
    shoulder: [39, 70, 6], elbow: [35, 95, 32], hand: [24, 116.5, 42], hip: [32, 113, 0], knee: [51, 97, 14], ankle: [55, 117, 31], foot: { c: [54, 121, 36], r: [18, 12, 15] },
  },
  standing: { shoulder: [34, 67, 2], elbow: [49, 86, 4], hand: [54, 107, 10], knee: [20, 138, 3] },
  arms: { r: [9.5, 11], tuck: 0, zones: [{ from: 0.62, to: 0.84, fill: 'stripe', teeth: 3 }, { from: 0.76, fill: 'paw', teeth: 3 }] },
  // Two stripes round each ankle, as the owner asked, both below the knee (0.5), where the shin is straight.
  legs: { zones: [{ from: 0.53, to: 0.62, fill: 'stripe' }, { from: 0.71, to: 0.8, fill: 'stripe' }, { from: 0.8, fill: 'paw' }] },
  // The tail goes back as well as out, so that it shows behind him in profile, as in moon.png: one smooth brush with a
  // few long flames to its end.
  tail: {
    path: [[0, 0, 0], [36, 5, -30], [74, -2, -50], [101, -38, -54], [105, -84, -46], [94, -128, -36]], r: [9, 18, 29, 33, 25, 1.5],
    zones: [{ from: 0.52, fill: 'tip', teeth: 3 }], plume: false,
    tufts: [{ t: 0.6, to: [36, -22, 0], r: 17, fill: 'tip' }, { t: 0.78, to: [28, -34, 0], r: 15, fill: 'tip' }, { t: 0.72, to: [-30, -26, 0], r: 15, fill: 'tip' }],
  },
  extras: [
    // The wings stand out from behind the shoulders and back: a dark red bone, a membrane cut in scallops, and pale fingers to its points.
    { on: 'body', name: 'wing', at: [16, 72, -34], face: 26, points: [[0, -8, 1], [50, -33], [105, -54, 1], [97, -38], [104, -22, 1], [89, -22], [81, -8, 1], [66, -9], [54, 5, 1], [36, 0], [12, 12, 1]], fill: 'wing', pair: true, thick: 2, deep: 6 },
    ...[[104, -22], [81, -8], [54, 5]].map(([x, y]) => (
      { on: 'body', at: [16, 72, -34], face: 26, points: [[x * 0.3, y * 0.3 - 5, 1], [x - 1, y - 2.4, 1], [x - 1.8, y + 0.4, 1]], fill: 'mask', pair: true, step: 0.5, thick: 0.6, lift: 3 })),
    { on: 'body', name: 'arch', path: [[16, 64, -34], [61, 39, -56], [110, 18, -80]], r: [3.6, 3.2, 1.6], fill: 'red', pair: true, step: 1 },
  ],
});

// lib/fwiends/characters/yuda/yuda.js
/*
 * Yuda, a slate-blue wolf. Colors from examples/icon.png, the color standard; the body, the bandana, the pads and
 * the tail from waving.png and card.png, the eyes from teacup.png. The white and the lilac are a step deeper than
 * theirs, to hold on paper. The owner keeps this design, not the later one of bandana.png.
 */
PhyFriends.define('yuda', {
  palette: {
    fur: '#6c7ba7', white: '#ecedf5', iris: '#4e5691', blush: '#9fd6f2', glow: '#74d6f7',
    inner: '#88d5dd', edge: '#97b4ce', cyan: '#97efff', band: '#a0b3ea', lilac: '#cfcefb',
  },
  eyes: { at: [33, 5], size: [15.5, 34], low: 'glow', split: 0.2 },
  blush: { at: [53, 30], size: [23, 13] }, // Soft sky blue: the owner's choice over the peach of the pictures.
  mouth: { at: [0, 30.5], ink: 'iris', fill: 'iris', tongue: 'cyan' }, // Cyan inside, as in waving.png.
  marks: [
    // The white rises to a low, wide point between the eyes, with a line of light blue as broad all along both of its
    // slopes. Its cheeks go on round the side, so that their fur is white at the outline.
    { half: [[0, -40, 1], [28, -14, 1], [20, -6], [0, 0]], fill: 'edge' },
    { half: [[0, -31, 1], [20, -13, 1], [36, -15], [52, -11], [64, 1], [78, 7], [87, 10], [94, 15, 1], [86, 20], [92, 30, 1], [81, 34], [75, 44, 1], [62, 47], [34, 51], [0, 54]], fill: 'white' },
    { shape: 'oval', at: [31, -40], size: [22, 16], tilt: -12, fill: 'white', pair: true }, // The outer ends are the higher.
    // The pads of his paws are cyan. A seated friend shows them on its soles.
    { on: 'foot', when: 'sit', shape: 'oval', at: [55, 122], size: [17, 12], fill: 'inner' },
    ...[[44, 112, -20], [54.5, 107.5, 0], [65, 112, 20]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'oval', at: [x, y], size: [6.6, 8], tilt, fill: 'inner' })),
    // The chest, the forearms and the shins meet the slate in the same light blue line, as in waving.png.
    { on: 'body', half: [[0, 44], [28, 60], [33, 76], [35, 88, 1], [34, 93], [42, 104, 1], [40, 110], [43, 121, 1], [28, 132], [0, 141]], fill: 'edge' },
    { on: 'body', half: [[0, 44], [24, 60], [29, 76], [31, 86, 1], [30, 91], [37, 101, 1], [35, 107], [38, 117, 1], [25, 128], [0, 137]], fill: 'white' },
  ],
  // Set wide and leaning outwards. The fur in them grows in steps from the side of the crown.
  ears: { at: [48, -48], tip: [90, -132], w: 70, face: 16, round: 0.4, fill: 'fur', inner: 'inner', inset: 0.3, fluff: { fill: 'fur', inset: 0.3, to: 0.12, teeth: 2 },
    tufts: [{ t: 0.4, x: -0.55, to: [21, 3], r: 9.5 }, { t: 0.2, x: -0.58, to: [27, 6], r: 11 }],
    R: { fluff: { fill: 'fur', inset: 0.24, to: 0.42, teeth: 2 } } }, // Higher under the lock on that side, so that no blue shows below it when the ear droops.
  tufts: [
    // One crest leans to his right, and a lock of the same hair lies over the root of his right ear.
    { path: [[12, -58, 0], [4, -92, -2], [-22, -126, -10]], r: [32, 19, 1] },
    { path: [[-24, -46, 18], [-60, -64, 10], [-98, -64, 0]], r: [26, 15, 1] },
    // The cheeks draw in from the temples to the chin: two locks of slate, two of the white, and slate again behind those.
    { path: [[60, -32, -10], [82, -32, -14], [100, -24, -18]], r: [20, 12, 1], pair: true },
    { path: [[64, -8, -14], [86, -4, -18], [106, 7, -24]], r: [19, 11, 1], pair: true },
    { path: [[62, 12, -22], [85, 18, -28], [104, 28, -34]], r: [18, 11, 1], pair: true },
    { path: [[50, 24, -18], [70, 34, -22], [87, 45, -28]], r: [17, 10, 1], pair: true },
    { path: [[60, 13, 8], [80, 16, -4], [94, 22, -16]], r: [15, 9, 1], pair: true, fill: 'white' },
    { path: [[50, 27, 16], [65, 32, 6], [77, 39, -6]], r: [14, 8.5, 1], pair: true, fill: 'white' },
  ],
  fur: { head: [{ y: -8, n: 3, len: 20, r: 16, from: 116, down: 0.45 }, { y: 18, n: 3, len: 22, r: 17, from: 108, down: 0.65 }] }, // A few broad locks round the back.
  neck: { fill: 'cyan', hem: { line: [[0, 104, 1], [36, 83], [72, 68], [110, 65], [180, 65]], sym: true }, r: [41, 20, 35], spread: 0.06, flare: 0,
    bands: [{ from: 44, to: { line: [[0, 65], [60, 59], [180, 57]], sym: true }, fill: 'cyanShade' }] },
  arms: { r: [9.5, 11], paw: [11.8, 10.4, 12.4], zones: [{ from: 0.61, fill: 'edge', teeth: 3 }, { from: 0.67, fill: 'white', teeth: 3 }] },
  legs: { zones: [{ from: 0.62, fill: 'edge', teeth: 3 }, { from: 0.68, fill: 'white', teeth: 3 }] },
  // Seated, the elbow is low and forward and the hip wide, so that the slate of the forelegs shows above the white paws and no thigh between them.
  sit: { elbow: [38, 100, 41], hand: [20, 116, 42], hip: [33, 110, 2], knee: [44, 112, 20], ankle: [46, 117, 34], foot: { c: [51, 118, 40], r: [19, 15.5, 15] } },
  tail: {
    path: [[0, -4, 0], [36, -2, -20], [76, -10, -30], [104, -40, -28], [108, -84, -22], [86, -126, -14]], r: [9, 20, 31, 32, 19, 1],
    zones: [{ from: 0.5, to: 0.7, fill: 'band', teeth: 4, grow: 1.8 }, { from: 0.62, fill: 'lilac', teeth: 4, grow: 1.8 }],
    tufts: [{ t: 0.7, to: [31, -30, 0], r: 15, fill: 'lilac' }, { t: 0.95, to: [-9, -25, 0], r: 6, fill: 'lilac' }],
  },
  extras: [ // The bandana is knotted at the left of his neck, and its two ends stand out there.
    { on: 'body', name: 'endUp', path: [[40, 62, 2], [66, 60, 2], [102, 63, -2]], r: [5, 12, 1], fill: 'cyan', step: 7 },
    { on: 'body', name: 'endDown', path: [[40, 64, 2], [62, 71, 0], [87, 84, -4]], r: [5, 9, 1], fill: 'cyan', step: 7.5 },
    { on: 'body', name: 'knot', at: [42, 63, 6], r: [7, 7, 7], fill: 'cyanShade', step: 8 },
  ],
});

// lib/fwiends/characters/terry/terry.js
/*
 * Terry, a yellow plush toy. Every color is from the pictures in examples/: the butter yellow is the flat fill of
 * sitting.png, the bib and the curled tail its pale cream (white in front.png), and the soles its dark felt. The art
 * has no blush; his is the house's. The green sleeves of front.png and the blue lap of soles.png are the artist's
 * underdrawing, and sitting.png, which is finished, has neither. He is stuffed, so everything is round and there are no
 * tufts of fur. His body wears the house shade of the yellow, so that his forelegs stand clear of it as columns, with
 * no line between.
 * The ears are fitted to the eight views of examples/turnaround.gif. Each grows out of the BACK of his head (the base,
 * z < 0), comes up over the side and folds forward as far as the eye (the lobe). From the front their tops stand a
 * little above the crown, an M, and the base comes down almost to the chin; the dark inside shows as a wedge under the
 * lobe, level with the eye. Base and lobe are equally wide, so that the two make one outline from every side, and the
 * hollow stays shallow enough (`over`) that none shows from behind.
 */
PhyFriends.define('terry', {
  fur: false, // A plush toy: smooth all over, on the plush build.
  palette: {
    fur: '#ffe690', pale: '#f8ecca', iris: '#3a302b', blush: '#f5b596',
    hollow: '#5a4435', felt: '#5f533f',
  },
  // Terry's owner shaped this face from the front: round and full, with no jaw. phy's decision: side on it bends in
  // softly over the muzzle, as in turnaround.gif.
  head: { c: [0, -19, 0], r: [86, 73, 74], cheeks: 0, lower: { out: 1.05, w: 0.92, h: 0.44, y: 0.58, k: 0.24, tuck: 0.1 } },
  eyes: { at: [32, 4], size: [15, 34] },
  blush: { at: [50, 28], size: [23, 12] },
  marks: [
    { on: 'foot', when: 'sit', shape: 'oval', at: [54, 116], size: [24, 32], fill: 'felt' }, // The soles. His palms have pads too (paws.png), but a paw at rest hides them, and the rig never turns one up.
  ],
  ears: {
    kind: 'lobe', fill: 'fur',
    base: { at: [70, -30, -27], r: [44, 70, 46] },
    hollow: { fill: 'hollow', at: [80, -3, -11], r: [14, 24, 13], over: 13 },
    lobe: { at: [73, -54, 0], r: [40, 56, 60], over: 20 },
  },
  neck: {
    fill: 'pale', r: [38, 18, 31], spread: 0.14,
    hem: { sym: true, line: [ // Round scallops, one of them under the chin, with sharp notches at 20 degrees and then at every 45, so that none at the side is seen edge on, as a spike.
      [0, 98], [12, 97], [20, 92, 1], [27, 96], [37, 95], [45, 87, 1], [54, 92], [68, 92], [82, 88], [90, 81, 1],
      [99, 86], [112, 87], [126, 85], [135, 78, 1], [144, 83], [158, 84], [171, 83], [180, 77, 1],
    ] },
  },
  body: { build: [0.9, 0.98, 0.95] },
  arms: { r: [9.5, 10.5], paw: [11.5, 11, 12] },
  sit: { elbow: [20, 88, 28], hand: [17, 120, 38], ankle: [48, 116, 34], foot: { c: [54, 115, 40], r: [20, 19, 16] } },
  tail: { // A spiral half as tall as the head, its plane swung 35 degrees back so that the curl shows from the side too.
    fill: 'pale', r: [9, 22, 23, 23, 23],
    path: [[0, 0, 0], [76, -6, -36], [87, -20, -44], [76, -34, -36], [65, -20, -28]],
    coil: [[62, 0, -26], [79, 3, -38], [91, -10, -46], [90, -26, -46], [80, -35, -39], [71, -31, -32], [68, -22, -30], [71, -15, -33]],
  },
});

// lib/fwiends/characters/brian/brian.js
/*
 * Brian, a cream fox in a newsboy cap. Colors from the circles on examples/sheet.png, the color
 * standard, as they are but for two: the cream is a step deeper, so that through the pencil it comes out as
 * its circle, and the white too, so that it holds on paper. The tan is both his brows and his pads. The blush, which
 * the sheet leaves out, is the peach of the sticker set (examples/3189383-*).
 */
PhyFriends.define('brian', {
  palette: {
    fur: '#ffe1ac', white: '#fcedd3', blush: '#fdc295', tan: '#d8a977', gold: '#ffc35d',
    brown: '#875529', amber: '#d78844', deep: '#3786a1', blue: '#57bbde',
    rust: '#c95f13', orange: '#f6760a', pink: '#f96b8b', green: '#6fa68a', boot: '#8b6d4c',
  },
  // His owner asked for his own two colors: his right eye is brown-orange and his left eye blue.
  eyes: { at: [34, 5], size: [16, 35], split: -0.02, R: { fill: 'brown', low: 'amber' }, L: { fill: 'deep', low: 'blue' } },
  blush: { at: [54, 29], size: [20, 12] },
  mouth: { at: [0, 30], ink: 'bootShade' },
  marks: [
    // The cream runs down the bridge of the snout, and the pale cheeks run back past the eye and end in points inside the
    // cream tufts that frame them, as on the sheet. They stop at the side of the head and just under the chin: from behind he is all cream.
    { half: [[0, 17], [8, 15.5], [18, 10], [32, 7], [54, 5], [77, -5, 1], [78, 3], [91, 6, 1], [82, 15], [88, 24, 1], [77, 31], [76, 36, 1], [59, 44], [42, 48.5], [17, 52], [0, 53]], fill: 'white' },
    { shape: 'oval', at: [29.5, -28.5], size: [18, 12], tilt: -8, fill: 'tan', pair: true },
    { on: 'body', half: [[0, 48], [34, 60], [45, 90], [36, 114], [16, 128], [0, 132]], fill: 'white', when: 'stand' },
    { on: 'body', half: [[0, 48], [24, 60], [26, 84], [14, 100], [0, 106]], fill: 'white', when: 'sit' }, // Shorter, so that the pale paws rest on cream.
    // The tuft of the chin that hangs over the bandana on his right, one long point between two short ones.
    { on: 'neck', points: [[-28, 42], [-26, 57, 1], [-22, 53, 1], [-17, 66, 1], [-11, 53, 1], [-8, 57, 1], [-4, 42]], fill: 'white' },
    // Two folds in the bandana.
    { on: 'neck', shape: 'leaf', at: [-15, 77.5], size: [5.5, 21], tilt: -60, fill: 'greenShade' },
    { on: 'neck', shape: 'leaf', at: [13, 85], size: [5.5, 21], tilt: 47, fill: 'greenShade' },
    // The pads of his palms, a heart and its toes, on the soles, which are what a seated friend shows.
    { on: 'foot', when: 'sit', shape: 'heart', at: [50, 121], size: [15, 13], fill: 'tan' },
    ...[[41, 110], [50, 106.5], [59, 110]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [6, 7], fill: 'tan' })),
    // The partings of the toes.
    ...[19.5, 30.5].map((x) => ({ on: 'foot', when: 'stand', shape: 'line', points: [[x, 168], [x, 176], [x, 184]], width: 3, fill: 'bootShade' })),
    // The seams between the panels of the cap, none on its outline from the front, and the pink band round its foot.
    ...[32, 97, 148, 212, 263, 328].map((turn) => ({ on: 'cap', shape: 'line', points: [[0, -118], [0, -100], [0, -75]], turn, width: 2.4, fill: 'orangeShade' })),
    ...[0, 60, 120, 180, 240, 300].map((turn) => ({ on: 'cap', shape: 'line', points: [[-37, -66], [0, -66], [37, -66]], turn, width: 4.4, fill: 'pink' })),
  ],
  // Cream in front with a thin gold rim, and rust behind, as on the sheet: the cup shows its back along the inner edge.
  // They stand up and out on either side of the cap, their tips about level with its button. A deep cup gives a broad rust
  // back from the side. The narrow root (waist) keeps the two backs apart behind the cap, and is far enough back that a shy
  // tilt brings no ear over it.
  ears: {
    at: [62, -42, -17], tip: [110, -131, -30], w: 98, face: 39, cup: 1.2, round: 0.3, waist: 0.46, fill: 'gold', back: 'rust',
    inner: 'fur', inset: 0.06, fluff: { fill: 'white', inset: 0.22, to: 0.42, teeth: 4 },
  },
  tufts: [
    // A short lock at the root of the ear, as on the sheet.
    { path: [[64, -19, 0], [81, -24, -8], [98, -32, -17]], r: [13, 9, 1], pair: true },
    // A cream lock at the temple, and a broad one at the cheek with the white lying on it, as in the pictures.
    { path: [[62, -6, -14], [87, -6, -20], [108, 4, -26]], r: [20, 13, 1], pair: true },
    { path: [[60, 20, -12], [86, 26, -18], [108, 41, -24]], r: [21, 14, 1], pair: true },
    { path: [[52, 23, 18], [77, 25, 1], [98, 34, -16]], r: [12, 9, 1], pair: true, fill: 'white' },
    { path: [[46, 35, -14], [64, 43, -26], [80, 54, -38]], r: [14, 9, 1], pair: true },
  ],
  fur: { head: { from: 112 } },
  neck: { fill: 'green', hem: { line: [[0, 103, 1], [30, 84], [62, 69], [100, 64], [180, 66]], sym: true }, r: [44, 20, 36], spread: 0.1, flare: 0 },
  arms: { r: [10, 11.5], zones: [{ from: 0.74, fill: 'white', teeth: 3 }] },
  legs: { r: [15.5, 13.5], zones: [{ from: 0.42, fill: 'boot', grow: 2 }] },
  // Seated, a foreleg is drawn in under the chest and its shoulder with it, so the shoulder is far out: it ends up at 41, and raised arms start beside the bandana.
  sit: { shoulder: [128, 79, 6], hand: [17, 117, 33], elbow: [36, 92, 20], ankle: [46, 116, 36], foot: { c: [50, 116, 46], r: [20, 18, 16] } },
  standing: { shoulder: [47, 78, 3], elbow: [50, 92, 7], hand: [53, 114, 13], hip: [19, 124, 0], ankle: [23, 168, 1], foot: { c: [25, 175, 10], r: [19.5, 11.5, 23] } },
  tail: { // Out and well back, so that it sweeps behind him in profile, as on the sheet.
    path: [[0, -2, 0], [36, -1, -24], [75, -10, -40], [104, -40, -44], [110, -82, -40], [116, -126, -34]], r: [9, 22, 32, 32, 18.5, 1],
    zones: [{ from: 0.56, fill: 'white', teeth: 4, grow: 3, bite: 0.7 }],
    plume: { from: 0.6, to: 0.72, rings: 2, len: 0.85 },
  },
  extras: [
    // The white ruff under the bandana. It lies over the tops of the arms (key), as fur does, and stays hidden in front.
    { on: 'body', name: 'ruff', wrap: 'neck', fill: 'white', proud: 2, skirt: 1, flare: 4, spread: 0.25, key: 26, hem: { tips: [[0, 70], [26, 77], [46, 92], [64, 93], [86, 88], [108, 85]], sym: true, depth: 11, back: 85 } },
    { on: 'body', name: 'end', path: [[5, 66, -40], [20, 82, -48], [33, 104, -48]], r: [7, 13, 2], fill: 'green', pair: true, step: 4 },
    { on: 'body', name: 'knot', at: [0, 66, -43], r: [10, 9, 6], fill: 'green', step: 7 },
    // The cap lies under the near ear (step), and is tipped a little forward.
    { on: 'head', name: 'brim', at: [0, -58, 34], r: [52, 11.5, 44], fill: 'orange', step: -9.8 },
    { on: 'head', name: 'cap', at: [0, -86, 2], r: [65, 34, 58], tilt: 0.01, lean: -8, fill: 'orange', step: -9.6 },
    { on: 'head', name: 'button', at: [0, -120, 5], r: [9.5, 6, 9.5], fill: 'orange', step: -9.7 },
  ],
});

// lib/fwiends/characters/mumuyou/mumuyou.js
/*
 * mumuyou, a white fox with a messy cream mop. Blue, pinks, yellow and orange are those of the color bar of
 * examples/sheet.png. Its cream is lost on paper, so the hair has the cream of blond.png, with its shade below, and the
 * white is a step down from theirs, as gray as theirs and no bluer. The owner's decisions: the right eye is blue and the
 * left is yellow, plain, with no ring round the yellow one; both are the pictures' hues, deep enough to be seen first.
 */
PhyFriends.define('mumuyou', {
  palette: {
    fur: '#f1f0f2', iris: '#3ea4e6', gold: '#f3bf16', blush: '#fcbcc2',
    hair: '#fff1cb', sky: '#99d5f9', pink: '#fdacb3', salmon: '#fd9795', yellow: '#fee974', orange: '#ffcf7b',
  },
  // Rounder than the house's, with a high crown under the mop, as in blond.png and uniform.png.
  head: { c: [0, -25, 0], r: [84, 76, 72], lower: { out: 1.1, w: 0.9, h: 0.33, y: 0.61, k: 0.12, tuck: 0.1, chin: 2 } },
  eyes: { at: [34, 4], size: [14.5, 34], R: { fill: 'iris' }, L: { fill: 'gold' } },
  mouth: { at: [0, 28], ink: 'salmon', fill: 'salmon', tongue: 'pink' }, // As in badge.png and blond.png.
  blush: { at: [54, 27], size: [23, 13], tilt: -8 },
  marks: [
    { shape: 'oval', at: [37, -23], size: [15.5, 8], tilt: 14, fill: 'hair', pair: true }, // The cream brows of blond.png and badge.png.
    { shape: 'diamond', at: [-33, -40], size: [15, 20], tilt: 10, fill: 'sky' }, // Over the right brow, in the parting of the locks.
    // Partings in the mop, from the crown out: short strokes, as in blond.png.
    { on: 'hair', points: [[-20, -77, 1], [-44, -66], [-60, -42, 1], [-48, -63]], fill: 'hairShade' },
    { on: 'hair', points: [[-57, -47, 1], [-63, -33], [-64, -16, 1], [-60, -32]], fill: 'hairShade' },
    { on: 'hair', points: [[2, -80, 1], [-4, -62], [-4, -42, 1], [-1, -62]], fill: 'hairShade' },
    { on: 'hair', points: [[25, -78, 1], [44, -62], [54, -34, 1], [47, -60]], fill: 'hairShade' },
    { on: 'hair', points: [[59, -52, 1], [65, -36], [65, -18, 1], [62, -35]], fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [0, -34], size: [5, 60], tilt: 8, turn: 108, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [0, -34], size: [5, 60], tilt: -8, turn: -108, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [-24, -22], size: [5, 66], tilt: 12, turn: 180, fill: 'hairShade' },
    { on: 'hair', shape: 'leaf', at: [26, -22], size: [5, 66], tilt: -12, turn: 180, fill: 'hairShade' },
    // He is white all over in every picture: only his flanks and his back lie in the shade.
    { on: 'body', when: 'sit', half: [[0, 54], [26, 64], [34, 84], [36, 110], [28, 129], [0, 132]], fill: 'fur' },
    { on: 'body', when: 'stand', half: [[0, 54], [34, 64], [48, 84], [52, 106], [42, 127], [0, 132]], fill: 'fur' },
    // The mark on the left foreleg: a blue ring between two yellow arcs.
    { on: 'armL', shape: 'oval', t: 0.46, turn: 0, size: [17, 28], fill: 'yellow' },
    { on: 'armL', shape: 'oval', t: 0.46, turn: 0, size: [28, 20], fill: 'fur' },
    { on: 'armL', shape: 'oval', t: 0.46, turn: 0, size: [15.5, 15.5], fill: 'sky' },
    { on: 'armL', shape: 'oval', t: 0.46, turn: 0, size: [8, 8], fill: 'fur' },
    // The patch at the right elbow, ragged towards the front.
    { on: 'armR', t: 0.5, turn: -62, points: [[-15, -10], [3, -12, 1], [0, -7], [9, -5, 1], [4, -1], [11, 2, 1], [4, 5], [6, 11, 1], [-3, 9], [-15, 11]], fill: 'sky' },
    // The moon on the tail, open towards the tip: yellow, then orange, then pink, with a blue dot and a salmon speck in the opening.
    { on: 'tail', shape: 'oval', t: 0.53, turn: 0, size: [35, 35], fill: 'yellow' },
    { on: 'tail', t: 0.53, turn: 0, points: [[0, 0, 1], [-17, -6, 1], [-11.6, -13.8], [0, -18], [11.6, -13.8], [17, -6, 1]], fill: 'orange' },
    { on: 'tail', t: 0.53, turn: 0, points: [[0, 0, 1], [11.4, -14, 1], [16.6, -7.4], [18.2, 0], [16, 8.8], [9, 16, 1]], fill: 'pink' },
    { on: 'tail', shape: 'oval', t: 0.555, turn: 3, size: [24, 24], fill: 'fur' },
    { on: 'tail', shape: 'oval', t: 0.615, turn: 4, size: [8, 8], fill: 'sky' },
    { on: 'tail', shape: 'oval', t: 0.66, turn: 14, size: [4, 4], fill: 'salmon' },
    { on: 'ponytail', shape: 'leaf', t: 0.66, turn: 24, size: [2.6, 24], fill: 'hairShade' },
    // The white fur round the top of each sock. Sitting, the shin above it is white all round.
    ...[0, 90, 180, 270].map((turn) => ({ on: 'leg', when: 'sit', shape: 'square', t: 0.62, turn, size: [32, 34], fill: 'fur' })),
    { on: 'foot', when: 'sit', points: [[26, 96], [70, 96], [70, 107, 1], [62, 104], [57, 111, 1], [51, 106], [46, 112, 1], [40, 105], [32, 110, 1]], fill: 'fur' },
    { on: 'foot', when: 'sit', turn: 180, points: [[33, 114, 1], [36, 108], [43, 105], [50, 104], [57, 105], [64, 108], [67, 114, 1], [61, 109], [56, 113, 1], [50, 108], [44, 113, 1], [39, 109]], fill: 'fur' },
  ],
  ears: {
    at: [53, -66], tip: [83, -151], w: 80, face: 16, round: 0.5, crisp: 0.45, fill: 'sky', inner: 'pink', inset: 0.3,
    fluff: { fill: 'fur', to: 0.42 },
  },
  // Long locks at the temples, a high parting over the right eye for the diamond, and bangs between the eyes.
  hair: {
    fill: 'hair', proud: 7, flare: 3, skirt: 0.4,
    hem: { tips: [[-156, 32, 14], [-124, 27, 8], [-94, 20, 0], [-65, 24, -12], [-48, -5, -52], [-24, -48, -64], [-10, -34, -44], [2, -14, -38], [15, -29, -56], [31, -46, -56], [48, -6, -20], [65, 23, 0], [94, 20, 6], [126, 27, 12], [156, 32, 14], [172, 36, 16]] },
  },
  horns: [ // The curl on the crown, which falls forward and to his left, and the loose ends of the mop.
    { path: [[2, -94, 2], [-10, -118, 4], [-4, -141, 10], [18, -158, 20]], r: [8, 9.5, 7, 1], fill: 'hair' },
    { path: [[-14, -90, 8], [-29, -103, 6], [-43, -110, 3]], r: [13, 8, 1], fill: 'hair' },
    { path: [[18, -92, 8], [30, -103, 6], [41, -110, 3]], r: [11, 7, 1], fill: 'hair' },
    { path: [[80, -44, 6], [94, -41, 1], [109, -44, -6]], r: [14, 9.5, 1], fill: 'hair', pair: true },
    { path: [[82, -16, 6], [97, -9, 0], [112, 2, -10]], r: [15, 10, 1], fill: 'hair', pair: true },
  ],
  // Two soft locks of white fur at each cheek, below the mop, as in blond.png and uniform.png, and shade behind them.
  tufts: [
    { path: [[60, 9, -4], [86, 15, -14], [108, 23, -24]], r: [19, 12, 1], fill: 'furShade', pair: true, key: 95 },
    { path: [[50, 24, 6], [72, 31, -8], [89, 39, -22]], r: [17, 11, 1], fill: 'furShade', pair: true, key: 95 },
    { path: [[62, 4, 0], [87, 8, -10], [110, 18, -20]], r: [19, 12, 1], pair: true },
    { path: [[50, 19, 10], [72, 25, -4], [92, 35, -18]], r: [17, 11, 1], pair: true },
  ],
  fur: { hair: false, body: { len: 0.7, r: 1.2 } }, // The mop's loose ends are the few of blond.png, above, and not a coat's rows.
  // The chest comes to a point between the forelegs, so that the mark on the left one shows.
  neck: { fill: 'fur', hem: { tips: [[0, 103, 87], [12, 95, 72], [46, 75, 62], [80, 74, 62], [112, 80]], sym: true, back: 80, depth: 12 }, r: [35, 19, 32], flare: 3, spread: 0.18 },
  arms: { L: { zones: [{ from: 0.72, fill: 'pink', teeth: 3, grow: 0 }] } },
  legs: { r: [16, 13], zones: [{ from: 0.62, fill: 'sky', teeth: 3 }] },
  // The forepaws rest between the hind feet, whose socks point at us at either side, as in examples/sitting.png.
  sit: { shoulder: [38, 70, 8], elbow: [46, 92, 28], hand: [17, 119, 46], knee: [49, 115, 24], ankle: [50, 118, 34], foot: { c: [50, 118, 38], r: [18, 15, 14] } },
  standing: { shoulder: [33, 68, 4], elbow: [48, 90, 8], hand: [53, 113, 14] },
  tail: { // On his left, as in all six pictures, with its tip up and out, cut into flames.
    path: [[0, 0, 0], [44, -2, -18], [84, -13, -26], [106, -50, -22], [120, -123, -14]], r: [9, 22, 33, 27, 1],
    zones: [{ from: 0.75, fill: 'salmon', teeth: 4 }],
    plume: false,
    tufts: [
      { t: 0.8, to: [34, -38, 0], r: 15, fill: 'salmon', over: true }, { t: 0.8, to: [-20, -30, 0], r: 13, fill: 'salmon' },
      { t: 0.56, to: [34, 4, 0], r: 15 }, { t: 0.42, to: [26, 24, 0], r: 15 },
    ],
  },
  extras: [
    // The under-locks of the mop, which show below its hem at the sides and the back.
    { on: 'head', name: 'locks', wrap: 'head', key: 109, fill: 'hairShade', proud: 5, flare: 0, skirt: 0.2,
      hem: { tips: [[-172, 45, 20], [-140, 41, 8], [-108, 20, -20], [-60, -70, -74], [0, -76, -78], [60, -70, -46], [96, 18, 6], [126, 39, 14], [157, 44, 20]] } },
    // The shade under the chin, in tufts, as the fur of the cheeks throws it.
    { on: 'body', name: 'shade', wrap: 'neck', key: 31, fill: 'furShade', proud: 2, skirt: 1, spread: 0.18, steep: 0.35, hem: { n: 11, front: 64, back: 56, depth: 6 } },
    // The long tail of hair at the nape, with its red tie, falling behind the left shoulder.
    { on: 'body', name: 'ponytail', step: 12, path: [[14, 40, -36], [46, 51, -44], [66, 67, -46], [78, 92, -42]], r: [6, 9, 13, 1],
      fill: 'hair', zones: [{ from: 0.28, to: 0.4, fill: 'salmon', grow: 1.5 }] },
  ],
});

// lib/fwiends/characters/kevin/kevin.js
/*
 * K3V1N, an ice-blue cat. Colors from the color bar of examples/sheet.png, the eyes from image.png and
 * the forehead mark from mark.png. The ice blue and its teal are a step deeper than the bar's, to hold on paper.
 * The owner's decisions: the mark reads one way and is never mirrored, and each eye has two colors, the right
 * blue over mint and the left orange over yellow.
 */
PhyFriends.define('kevin', {
  palette: {
    fur: '#9ee8fa', mop: '#9ee8fa', white: '#e9f1f5', blush: '#fcbdd2', teal: '#4db5ca', pink: '#fcaac8', yellow: '#fdff3b',
    blue: '#054dec', mint: '#94fcb7', orange: '#fd8004', ink: '#55749f',
  },
  eyes: { at: [34, 4], size: [15.5, 35], split: 0.02, R: { fill: 'blue', low: 'mint' }, L: { fill: 'orange', low: 'yellow' } },
  blush: { at: [56, 30], size: [23, 12.5], tilt: -6 },
  mouth: { at: [0, 27], ink: 'ink', fill: 'pinkShade', tongue: 'pink' },
  marks: [
    // The white muzzle comes up to a low peak between the eyes, with a point of the ice blue down either side of it, as in
    // by_yuda.png. It arches over each eye as its white and slopes from there to the cheek, which ends in shingles.
    { half: [[0, 3, 1], [7, 7], [15.5, 13, 1], [20.5, 4], [22, -8], [27, -17], [35, -20], [44, -16], [53, -8], [64, -1], [81, 1, 1], [72, 9], [85, 16, 1], [75, 23], [83, 31, 1], [74, 38], [66, 45, 1], [50, 48.5], [34, 51.5], [0, 53]], fill: 'white' },
    // Behind, the mop hangs in locks over the fur of the nape, which is in its shade.
    { turn: 180, half: [[0, -10], [60, -10], [64, 6], [78, 14, 1], [68, 20], [74, 32, 1], [61, 37], [48, 43], [34, 48], [0, 51]], fill: 'furShade' },
    // Two white dots for brows, as in every picture.
    { shape: 'oval', at: [30, -36], size: [13, 12], fill: 'white', pair: true },
    // The mark, in the proportions of mark.png: two uprights joined by a diagonal, and a bar across both.
    { shape: 'line', at: [0, -37], points: [[-9.4, -18.8, 1], [-9.4, 7.7, 1], [9, -10.3, 1], [9, 18.6, 1]], width: 3.2, fill: 'yellow' },
    { shape: 'line', at: [0, -37], points: [[-16.8, 0], [17.8, 0]], width: 3.2, fill: 'yellow' },
    // The white bib on the ruff, and the white belly under it.
    { on: 'neck', half: [[0, 38], [23, 42], [26, 56], [29, 68, 1], [21, 72, 1], [18, 84, 1], [9, 81, 1], [0, 94, 1]], fill: 'white' },
    { on: 'body', half: [[0, 50], [18, 58], [20, 74], [25, 94], [22, 110], [12, 123], [0, 132, 1]], fill: 'white' },
    // Two yellow crescents round the outside of each thigh, thick at the side, their points turned down before and behind.
    { on: 'body', when: 'sit', turn: 90, at: [0, 81], points: [[-55, 20, 1], [-30, 0], [0, -7], [30, 0], [55, 20, 1], [28, 11], [0, 5], [-28, 11]], fill: 'yellow', pair: true },
    { on: 'body', when: 'sit', turn: 90, at: [0, 100.5], points: [[-44, 14, 1], [-26, 0], [0, -5], [26, 0], [44, 14, 1], [24, 9], [0, 5], [-24, 9]], fill: 'yellow', pair: true },
    { on: 'body', when: 'stand', turn: 90, at: [0, 101], points: [[-42, 13, 1], [-26, -2], [0, -8], [26, -2], [42, 13, 1], [24, 9], [0, 4], [-24, 9]], fill: 'yellow', pair: true },
    { on: 'leg', when: 'stand', t: 0.4, turn: 90, points: [[-24, 9, 1], [-12, -2], [0, -5], [12, -2], [24, 9, 1], [12, 5], [0, 3.5], [-12, 5]], fill: 'yellow' },
    // A teal spot on the outside of each shoulder. Seated, the ruff covers the place.
    { on: 'arm', when: 'stand', shape: 'oval', t: 0.24, turn: 60, size: [15, 19], fill: 'teal' },
    // The pink pads the sheet prints beside him: whole on the soles, and the toes' under the edge of a forepaw.
    { on: 'foot', when: 'sit', shape: 'oval', at: [49, 123], size: [16, 10], fill: 'pink' },
    ...[[39, 113], [49, 109], [59, 113]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [7, 7], fill: 'pink' })),
    ...[[9.5, 124, 25], [16, 126, 0], [22.5, 124, -25]].map(([x, y, tilt]) => ({ on: 'hand', when: 'sit', shape: 'oval', at: [x, y], size: [5.4, 3.6], tilt, fill: 'pink' })),
    ...[[39, 114.5, 25], [46, 117, 0], [53, 114.5, -25]].map(([x, y, tilt]) => ({ on: 'hand', when: 'stand', shape: 'oval', at: [x, y], size: [6, 3.6], tilt, fill: 'pink' })),
    ...[[14, 181.5], [22, 183], [30, 181.5]].map((at) => ({ on: 'foot', when: 'stand', shape: 'pill', at, size: [2.2, 8], fill: 'whiteShade' })), // Between his toes.
  ],
  ears: {
    at: [48, -52], tip: [84, -148], w: 86, face: 14, round: 0.7, crisp: 0.45, fill: 'fur', inner: 'white', inset: 0.17,
    fluff: { fill: 'pink', inset: 0.36, to: 1, teeth: 0 },
    zones: [{ from: 0.7, fill: 'teal' }],
    tufts: [ // Locks of the mop over the pink, and over either end of its white rim.
      { t: 0.2, x: -0.4, to: [27, -16], r: 12 }, { t: 0.09, x: 0.36, to: [18, -20], r: 11 },
      { t: 0.14, x: -0.8, to: [6, -15], r: 8 }, { t: 0.03, x: 0.8, to: [9, -20], r: 8 },
    ],
  },
  tufts: [
    // The cheek fur, fanned out as on the sheet: two bold locks a side and a small one under them.
    { path: [[62, -10, -12], [85, -7, -16], [105, 4, -20]], r: [20, 13, 1], pair: true },
    { path: [[62, 12, -14], [85, 18, -20], [104, 30, -26]], r: [18, 12, 1], pair: true },
    { path: [[50, 28, -16], [68, 38, -24], [83, 50, -32]], r: [15, 10, 1], pair: true },
    // Behind, the ends of the mop flick out over the nape.
    { path: [[60, -2, -36], [75, 8, -48], [87, 22, -58]], r: [18, 12, 1], pair: true },
    { path: [[28, 0, -52], [36, 12, -68], [42, 26, -80]], r: [18, 12, 1], pair: true },
  ],
  // A cap that covers the roots of the ears. It has a color name of its own, so that no edge is drawn where it ends
  // on the fur: in every picture the two are one coat.
  hair: {
    fill: 'mop', proud: 2, flare: 1,
    hem: { sym: true, tips: [[0, -80, -82], [28, -66, -67], [52, -36, -40], [78, -22, -26], [104, -10, -14], [128, 18, 4], [152, 27, 12]], back: 30, depth: 14 },
  },
  horns: [
    // The crown, brushed over to his right in two locks, as in gurumin1.png.
    { path: [[24, -72, -4], [15, -98, -2], [-9, -124, 0]], r: [21, 15, 1] },
    { path: [[0, -74, 2], [-18, -94, 4], [-45, -108, 4]], r: [19, 13, 1] },
    // The long lock of the mop that sweeps out over his right temple, and only there.
    { path: [[-62, -48, 0], [-84, -40, -12], [-108, -24, -30]], r: [20, 14, 1.2], fill: 'mop' },
  ],
  fur: { head: false, hair: false, body: false },
  neck: { fill: 'teal', hem: { n: 9, front: 74, back: 74, depth: 8 }, r: [35, 16, 31], spread: 0.1, flare: 0 },
  sit: { hip: [32, 114, 2], knee: [44, 116, 20], ankle: [48, 118, 32], foot: { c: [49, 118, 38], r: [18, 14, 15] } },
  arms: { zones: [{ from: 0.58, to: 0.7, fill: 'teal' }, { from: 0.7, fill: 'white' }] },
  legs: { zones: [{ from: 0.63, to: 0.88, fill: 'teal' }, { from: 0.88, fill: 'white' }] },
  tail: {
    path: [[0, 0, 0], [38, 4, -20], [78, -8, -30], [108, -36, -26], [120, -78, -18], [108, -114, -10]], r: [8, 21, 32, 31, 17, 1],
    zones: [{ from: 0.54, fill: 'white', teeth: 4, grow: 2 }],
    plume: { from: 0.7, to: 0.9, rings: 3 },
    tufts: [{ t: 0.68, to: [32, -32, 0], r: 17, fill: 'white' }, { t: 0.8, to: [-20, -34, 0], r: 13, fill: 'white' }],
  },
});

// lib/fwiends/characters/bardell/bardell.js
/*
 * BarDell, a maple syrup puppy. Colors, hair and ears from examples/icon.jpg; the body, its markings, the amber eyes
 * and the pale brows from sheet.png; the tail from sheet.png and sticker.jpg. His hair is a crimson flame over longer
 * locks of orange-red, with a curl on the crown that hooks over to his left. The cream rises to the tops of his eyes, so
 * that each amber eye sits on one color, and the tan of his forehead comes down between them.
 */
PhyFriends.define('bardell', {
  palette: {
    fur: '#f8e8d3', cream: '#f0d7bf', iris: '#d9840f', gold: '#fcc02c', amber: '#fbab42', blush: '#fabdb4', crimson: '#c5283b',
    flame: '#e3573e', lick: '#e3573e', tan: '#edb16b', choc: '#674129',
  },
  // A high crown under the mop, on the house's two parts.
  head: { c: [0, -21, 0], r: [85, 72, 72], lower: { out: 1.1, w: 0.9, h: 0.36, y: 0.58, k: 0.09, tuck: 0.05, chin: 2 } },
  eyes: { at: [34, 6], size: [15, 34], low: 'gold', split: 0.06, stroke: 'choc' },
  mouth: { at: [0, 28], ink: 'choc' },
  blush: { at: [56, 29], size: [22, 12.5], tilt: 8 },
  marks: [
    // The tan of his forehead runs down between his eyes.
    { half: [[0, -90], [110, -80], [120, -34], [84, -12], [58, -13], [36, -17], [22, -11], [13, 2], [0, 10]], fill: 'tan' },
    // The pale brows of sheet.png and sticker.jpg, which show over the fringe.
    { on: 'fringe', points: [[26, -24, 1], [38, -33], [55, -35, 1], [50, -30.5, 1], [54, -26, 1], [40, -25.5]], fill: 'cream', pair: true },
    // The cream of his chest and belly. The rest of his trunk is tan, from the shoulders over his back to the root of the tail.
    { on: 'body', half: [[0, 24], [20, 40], [26, 60], [33, 78, 1], [29, 86], [36, 100, 1], [32, 110], [34, 126], [22, 135], [0, 138]], fill: 'cream' },
    // The third stripe of each upper arm is a short one, on the outer side.
    { on: 'arm', t: 0.54, turn: 40, points: [[-6, 0, 1], [3, -1.8], [15, -2.2], [15, 2.2], [3, 1.6]], fill: 'choc' },
    // The side of the tail towards his body, from the root: tan, amber and crimson.
    { on: 'tail', t: 0.44, turn: -90, points: [[-46, 26], [46, 26], [38, -4, 1], [25, 0, 1], [12, -30, 1], [0, -8, 1], [-13, -28, 1], [-25, 0, 1], [-38, -4, 1]], fill: 'tan' },
    { on: 'tail', t: 0.57, turn: -90, points: [[-46, 26], [46, 26], [52, -14, 1], [34, 3, 1], [17, -26, 1], [3, -4, 1], [-15, -28, 1], [-32, 1, 1], [-50, -16, 1]], fill: 'amber' },
    { on: 'tail', t: 0.74, turn: -90, points: [[-56, 24], [56, 24], [55, -12, 1], [38, 3, 1], [20, -30, 1], [3, -8, 1], [-16, -32, 1], [-36, 1, 1], [-53, -14, 1]], fill: 'crimson' },
    // The crimson over his feet while they point at us.
    { on: 'foot', when: 'sit', points: [[8, 84], [96, 84], [96, 112], [72, 107, 1], [65, 113], [58, 107, 1], [51, 114], [44, 107, 1], [37, 113], [30, 107, 1], [8, 112]], fill: 'crimson' },
  ],
  ears: {
    at: [52, -60], tip: [88, -148], w: 86, face: 15, round: 0.7, crisp: 0.5, fill: 'choc', inner: 'amber', inset: 0.36,
    fluff: { fill: 'fur', to: 0.46, teeth: 2, inset: 0.36 },
  },
  // A mop in two layers, each with a hem of its own, lock for lock as in icon.jpg: crimson over longer orange-red. One
  // broad lock falls between the eyes, off to his left, and one hangs past the outside of each eye. Either side of the
  // broad one the forehead shows. The last points go round the back.
  hair: {
    fill: 'crimson', proud: 5, skirt: 0, flare: 0,
    hem: { line: [[-90, -30, 1], [-68, -39, 1], [-47, -28, 1], [-35.5, -47], [-26, -68, 1], [-22.5, -56], [-18.5, -43, 1], [-14, -57, 1], [-7.5, -38], [0.5, -27, 1], [2.5, -35, 1], [13, -25, 1], [18, -46], [23, -67, 1], [24.5, -57], [25, -46, 1], [34.5, -63, 1], [46.5, -48], [53, -28, 1], [66, -40, 1],
      [84, -36, 1], [92, -42, 1], [112, -20], [124, -10, 1], [130, -24, 1], [150, -6], [160, 4, 1], [166, -10, 1], [184, 2], [196, 10, 1], [202, -8, 1], [218, -4], [230, 2, 1], [236, -18, 1], [250, -20], [260, -16, 1]] },
    coat: [{ y: -44, n: 3, len: 14, r: 13, from: 112, down: 0.4 }, { y: -32, n: 4, len: 14, r: 13, from: 80, down: 0.7 }],
  },
  tufts: [
    // The crimson of the mop shows again behind the last orange-red lock, over the cheek.
    { path: [[64, 0, -12], [82, 4, -18], [96, 13, -25]], r: [13, 10, 1.5], fill: 'crimson', pair: true },
    // The cream cheek under it, in three spikes.
    { path: [[60, 12, -14], [82, 15, -20], [102, 23, -28]], r: [17, 11, 1], pair: true },
    { path: [[56, 24, -16], [76, 31, -23], [95, 43, -31]], r: [16, 10, 1], pair: true },
    { path: [[44, 34, -20], [59, 42, -28], [73, 53, -37]], r: [13, 9, 1], pair: true },
  ],
  fur: { head: { from: 112 }, body: { len: 0.7 } },
  extras: [
    // The orange-red flicks out at the temples, past the round of the head, and the crimson above it (a horn). Its
    // color has a name of its own, so that no edge is drawn where it grows out of the fringe.
    { on: 'head', name: 'flick', path: [[75, -15, -4], [92, -9, -8], [107, 3, -12]], r: [13, 10, 1.2], fill: 'lick', pair: true, step: -6.5 },
    { on: 'head', name: 'fringe', wrap: 'head', key: 109, fill: 'flame', proud: 2.5, skirt: 0, flare: 0,
      hem: { line: [[-84, -2, 1], [-66, -7, 1], [-60, 5], [-52.5, 15, 1], [-47.5, -6, 1], [-32, -20], [-19, -39, 1], [-12, -19], [3, -1, 1], [5, -8, 1], [12, -3, 1], [13.5, -18, 1], [18, -19, 1], [21.5, -37, 1], [28, -26], [38.5, -13, 1], [47.5, -7, 1], [53, 15, 1], [60, 5], [66, -7, 1],
        [84, -2, 1], [92, -8, 1], [108, 10], [120, 20, 1], [126, 4, 1], [142, 22], [154, 32, 1], [160, 14, 1], [178, 30], [190, 38, 1], [196, 18, 1], [212, 26], [224, 32, 1], [230, 10, 1], [246, 14], [256, 16, 1], [264, -6, 1]] } },
  ],
  horns: [
    // The curl on the crown.
    { path: [[-14, -84, 0], [-27, -103, 2], [-24, -123, 5], [-8, -134, 9], [10, -131, 13]], r: [9, 10, 10, 8, 1], fill: 'crimson' },
    // A lock of the mop out over his right ear, and one that stands on the left of the crown.
    { path: [[-30, -78, 4], [-50, -92, 6], [-70, -98, 6]], r: [18, 11, 1.5], name: 'hair', fill: 'crimson' },
    { path: [[14, -78, 4], [26, -99, 6], [36, -118, 6]], r: [20, 12, 1.5], name: 'hair', fill: 'crimson' },
    { path: [[66, -50, 0], [84, -47, -4], [100, -39, -8]], r: [16, 10, 1.2], name: 'hair', fill: 'crimson', pair: true },
  ],
  neck: { fill: 'fur', hem: { n: 9, front: 78, back: 72, depth: 9 }, r: [32, 18, 32] },
  body: { fill: 'tan' },
  // Tan shoulders, chocolate stripes on the upper arm, and amber flames over the chocolate paws.
  arms: {
    fill: 'cream', r: [10, 11.5],
    zones: [{ from: 0, to: 0.16, fill: 'tan' }, { from: 0.23, to: 0.31, fill: 'choc' }, { from: 0.38, to: 0.46, fill: 'choc' },
      { from: 0.72, to: 0.9, fill: 'amber', teeth: 3 }, { from: 0.86, fill: 'choc', teeth: 3 }],
  },
  legs: { fill: 'cream', r: [15.5, 13], zones: [{ from: 0.56, to: 0.8, fill: 'crimson', teeth: 3, grow: 1 }, { from: 0.76, fill: 'choc', teeth: 3 }] },
  // Forepaws and hind feet are one color, so the feet stand out to the side, clear of the paws. The shoulder is far out
  // because a seated foreleg is drawn in under the chest: raised arms start beside the ruff.
  sit: { shoulder: [60, 76, 8], elbow: [22, 92, 26], hand: [15, 117, 38], knee: [46, 109, 18], ankle: [52, 120, 38], foot: { c: [52, 118, 38], r: [18.5, 15, 17] } },
  // The crimson, the amber and the tan lie on the side towards the body, in that order from the tip, and lick back
  // towards the root like flames (marks). The cream of the outer side climbs nearly to the point.
  tail: {
    fill: 'cream',
    path: [[0, 0, 0], [40, 2, -22], [80, -8, -28], [106, -42, -24], [106, -84, -18], [123, -125, -12]], r: [10, 23, 33, 33, 20, 1.5],
    plume: { from: 0.45, to: 0.72, rings: 3, n: 5, len: 0.8 },
    zones: [{ from: 0.83, fill: 'crimson', teeth: 3, bite: 0.8 }],
    tufts: [{ t: 0.4, to: [46, 14, 0], r: 15 }],
  },
});

// lib/fwiends/characters/weiwei/weiwei.js
/*
 * WeiWei, an orange fox. Head and colors from examples/IMG_7740.jpg, which wins wherever it differs from
 * 148.png; the body, limbs, paws, pads and tail from 148.png. The owner's decisions: white hair and white brows,
 * and each eye has two colors, the right blue over mint and the left brown over yellow.
 * The close-up's hair is a cool gray white over a pure white muzzle, so there are two whites here, a step apart and
 * each deep enough for paper: a warm one for the muzzle and brows, and a cool one for the hair and the ruff. As in
 * the close-up the cheeks end in white tufts below one of orange; the orange mane of 148.png lies behind them.
 */
PhyFriends.define('weiwei', {
  palette: {
    fur: '#f58d3e', white: '#f5f0ec', hair: '#ebedf3', ruff: '#ebedf3', mist: '#d8dce7', blush: '#f6b8a6', pink: '#ee837d', pad: '#e5999b', peach: '#fbd0a9',
    blue: '#1f42de', mint: '#9cebae', brown: '#8c4320', yellow: '#f3ea2c', ink: '#54282a',
  },
  head: { c: [0, -18, 0], r: [86, 68, 71] },
  eyes: { at: [34, 2], size: [16, 36], split: 0.02, R: { fill: 'blue', low: 'mint' }, L: { fill: 'brown', low: 'yellow' } },
  mouth: { at: [0, 26], ink: 'ink', fill: 'pink', tongue: 'pinkShade' },
  blush: { at: [47, 31.5], size: [18, 10.5] },
  marks: [
    // The orange ends in a level line behind the lower third of the eyes, a little higher over the nose.
    { half: [[0, 11], [16, 13], [34, 14], [58, 14], [79, 13, 1], [77, 20], [73.5, 28], [66.5, 35], [53, 42.5], [37, 47], [18, 50.2], [0, 51]], fill: 'white' },
    { shape: 'oval', at: [35, -27], size: [16, 10], tilt: 12, fill: 'white', pair: true },
    // Partings at the back of the mop, up from the gaps of its hem. Those in front are among the extras.
    ...[[120, -8, 28, 10], [150, -6, 44, 7], [180, 4, 34, 3], [210, -4, 42, -7], [240, -8, 28, -10]].map(([turn, y, long, tilt]) => ({ on: 'hair', shape: 'leaf', turn, at: [0, y], size: [3.6, long], tilt, fill: 'hairShade' })),
    // The soles: a pad of two lobes and four toe beans. The palms show three, towards the fingertips when an arm hangs.
    { on: 'foot', when: 'sit', points: [[55, 116.5], [61, 118.5], [64.5, 123], [62, 128.5], [58, 129], [55, 126.5], [52, 129], [48, 128.5], [45.5, 123], [49, 118.5]], fill: 'pad' },
    ...[[42.5, 116, -35], [50.5, 110.5, -10], [59.5, 110.5, 10], [67.5, 116, 35]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'oval', at: [x, y], size: [6, 7.5], tilt, fill: 'pad' })),
    ...[['sit', 15, 118, 1], ['stand', 46, 105.5, -1]].flatMap(([when, x, y, up]) => [[0, 3, 11, 7.5], [-7, -4, 4.8, 5.4], [0, -6.5, 4.8, 5.4], [7, -4, 4.8, 5.4]]
      .map(([dx, dy, ...size]) => ({ on: 'hand', when, shape: 'oval', at: [x + dx, y + dy * up], size, fill: 'pad' }))),
    // Four white claws to a paw. A seated friend shows his soles and palms, and none.
    ...[[38, 114.6], [43.3, 117.4], [48.7, 117.4], [54, 114.6]].map((at) => ({ on: 'hand', when: 'stand', shape: 'drop', tilt: 180, at, size: [3.6, 5], fill: 'ruff' })),
    ...[[13, 178.5], [19, 180.5], [25, 180.5], [31, 178.5]].map((at) => ({ on: 'foot', when: 'stand', shape: 'drop', tilt: 180, at, size: [4, 5.6], fill: 'hair' })),
    // The shade under his chin, the orange throat where the ruff opens, and the partings of the ruff.
    { on: 'neck', half: [[0, 44], [40, 44, 1], [31, 54], [17, 57], [9, 64], [0, 69, 1]], fill: 'hairShade' },
    { on: 'neck', half: [[0, 44], [15, 44, 1], [11, 52], [0, 63, 1]], fill: 'furShade' },
    { on: 'neck', points: [[-8, 72, 1], [-9, 83], [-10, 94, 1], [-12, 83]], fill: 'hairShade' },
    { on: 'neck', points: [[9, 74, 1], [12.5, 84], [10, 94, 1], [9.5, 84]], fill: 'hairShade' },
  ],
  ears: {
    at: [54, -54], tip: [95, -148], w: 82, face: 16, round: 0.55, crisp: 0.55, fill: 'fur', inner: 'pink', inset: 0.24,
    tufts: [{ t: 0.17, x: 0.8, to: [20, 4], r: 7 }, { t: 0.05, x: 0.8, to: [21, 13], r: 8 }],
  },
  // The mop of the close-up: from a peak on the crown a broad lock falls between the eyes and ends in two points, a short
  // one sweeps out over either brow, and a long one, forked, hangs before each ear on to the white of the cheek.
  hair: {
    fill: 'hair', trim: { fill: 'mist', width: 2.4 }, proud: 5.5, flare: 0, skirt: 0.65,
    hem: { line: [
      [-79, 14], [-72, 36, 1], [-55, 21, 1], [-46, 31, 1], [-49, 12], [-47, -4], [-39, -17, 1], [-30, -33], [-21, -52, 1],
      [-13, -26], [-8, 1, 1], [-2, -16, 1], [5, 6, 1], [9.5, -15], [15, -34], [21, -52, 1],
      [32, -37], [40, -12], [47, 10], [52, 34, 1], [55, 17, 1], [70, 27, 1], [78, 8], [84, -8, 1],
      [91, 6], [102, 15, 1], [112, 10], [120, 5, 1], [125, 18], [135, 28, 1], [143, 23], [150, 14, 1], [156, 26], [166, 36, 1], [174, 30], [180, 19, 1],
      [186, 30], [196, 35, 1], [204, 26], [210, 14, 1], [217, 23], [226, 28, 1], [234, 18], [240, 5, 1], [248, 10], [258, 15, 1], [267, 6], [274, -8, 1],
    ] },
  },
  tufts: [
    { path: [[64, -6, -16], [86, -2, -22], [107, 10, -28]], r: [18, 12, 1], pair: true },
    { path: [[62, 15, -22], [86, 23, -28], [108, 38, -34]], r: [18, 12, 1], pair: true }, // The mane, longer than the white, which it frames in front and hides from behind.
    { path: [[50, 28, -20], [70, 39, -26], [88, 53, -34]], r: [16, 11, 1], pair: true },
    { path: [[60, 26, 34], [80, 27, 8], [98, 33, -14]], r: [12, 8, 1], pair: true, fill: 'white' },
    { path: [[46, 32, 26], [64, 40, 6], [79, 51, -12]], r: [12, 8, 1], pair: true, fill: 'white' },
  ],
  horns: [ // The peak of the crown, and a flick over either ear: his right one turns down and his left one up.
    { path: [[4, -74, 2], [6, -98, 4], [-10, -132, 4]], r: [26, 15, 1], fill: 'hair' },
    { path: [[32, -70, 0], [48, -88, 0], [72, -108, -2]], r: [19, 11, 1], fill: 'hair' },
    { path: [[-26, -72, 0], [-42, -87, 0], [-67, -100, -2]], r: [19, 11, 1], fill: 'hair' },
    { path: [[-62, -52, 10], [-86, -56, 8], [-114, -48, 2]], r: [16, 10, 1], fill: 'hair' },
    { path: [[64, -48, 10], [88, -52, 8], [115, -66, 2]], r: [16, 10, 1], fill: 'hair' },
  ],
  extras: [ // The edges of the broad lock and of the two beside it, up to the peak, as the close-up draws them.
    { on: 'head', name: 'parting', path: [[-29, -50, 67], [-25, -66, 57], [-13, -84, 38]], r: [0.5, 1.6, 0.4], fill: 'hairShade' },
    { on: 'head', name: 'parting', path: [[29, -50, 67], [27, -66, 57], [18, -84, 38]], r: [0.5, 1.6, 0.4], fill: 'hairShade' },
    { on: 'head', name: 'parting', path: [[-60, -17, 60], [-60, -36, 58], [-48, -56, 52]], r: [0.5, 1.6, 0.4], fill: 'hairShade' },
    { on: 'head', name: 'parting', path: [[69, 0, 53], [70, -22, 52], [58, -46, 48]], r: [0.5, 1.6, 0.4], fill: 'hairShade' },
  ],
  neck: { // A V of locks to the middle of his chest, with two rows of the coat's locks over his shoulders.
    fill: 'hair', hem: { tips: [[0, 104, 92], [21, 100, 84], [44, 94, 76], [74, 88, 71]], sym: true, back: 98, depth: 18 }, c: [0, 68, 3], r: [58, 36, 40], skirt: 0.45, flare: 3, spread: 0.04,
    coat: [{ y: 62, n: 5, len: 18, r: 11, from: 48, down: 0.3, back: 0 }, { y: 76, n: 5, len: 17, r: 11, from: 54, down: 0.7, back: 0 }],
  },
  // The mop is smooth down to its own points, as in the close-up; the orange mane behind his cheeks is shaggy, as in 148.png.
  fur: { hair: false },
  body: { fill: 'fur' },
  // Seated, the library draws a foreleg in under the chest and its shoulder with it: 112 leaves it near the ruff's edge.
  sit: { shoulder: [112, 72, 8], elbow: [25, 92, 30], hand: [15, 118, 42], knee: [44, 112, 20], ankle: [52, 116, 34], foot: { c: [55, 117, 38], r: [19, 16, 15] } },
  standing: { shoulder: [36, 68, 4] },
  // An arm wears the ruff's white at its shoulder, so that a raised one comes out from between the locks. That white has a
  // name of its own, so that no edge is drawn where the two are one coat; the claws of that hand share it.
  arms: { fill: 'ruff', zones: [{ from: 0.28, fill: 'fur', teeth: 3 }, { from: 0.56, fill: 'peach', teeth: 3, bite: 0.35 }] },
  legs: { zones: [{ from: 0.76, fill: 'peach' }] },
  tail: {
    path: [[0, 0, 0], [40, 0, -20], [82, -10, -30], [105, -46, -26], [113, -94, -20], [98, -132, -12]], r: [8, 21, 32, 32, 22, 1.5],
    zones: [{ from: 0.5, fill: 'peach' }],
    tufts: [
      // The orange ends in three flames, the longest in the middle, with the peach down both sides, as the sheet shows it from above.
      { t: 0.42, to: [12, -54, 2], r: 19, over: true }, { t: 0.4, to: [36, -28, 2], r: 14, over: true }, { t: 0.42, to: [-16, -30, 2], r: 14, over: true },
      { t: 0.76, to: [-20, -34, 0], r: 13, fill: 'peach' }, { t: 0.7, to: [32, -28, 0], r: 15, fill: 'peach' },
    ],
  },
});

// lib/fwiends/characters/mosing/mosing.js
/*
 * mosing, a black dragon. Colors are the paw prints of examples/33_20240310124429.png as they stand; only the white is a
 * step deeper, so that it holds on paper, and the blush is the pink of his mouth.
 * The owner's decision: the right eye is green and the left is amber.
 */
PhyFriends.define('mosing', {
  palette: { fur: '#383838', mop: '#383838', white: '#eaf2f5', green: '#00eb3a', amber: '#edb100', blush: '#ffaaa9', cyan: '#00e9ff' },
  eyes: { at: [33, 3], size: [15, 34], R: { fill: 'green' }, L: { fill: 'amber' } },
  blush: { at: [49, 29.5], size: [18, 10], tilt: 8 },
  mouth: { at: [0, 30], ink: 'fur', tongue: 'blush' },
  marks: [
    // The white muzzle, with a blunt point of charcoal between the eyes. Its upper edge runs just below the
    // tops of the eyes to a corner beyond each; its cheeks end in three points, well inside the coat. It stops
    // at the chin, or a thread of it would show across the back of the head.
    { half: [[0, 14], [7, 12], [14, 5], [21, -3], [31, -9], [43, -13], [57, -16, 1], [58, -7], [71, -5, 1], [67, 4], [79, 11, 1], [70, 18], [72, 26, 1], [59, 33], [44, 43.5], [24, 51.5], [0, 54]], fill: 'white' },
    // The brows are plump drops whose points run down towards the middle.
    { at: [38, -30], points: [[-13, 7, 1], [-9, -2], [-1, -7.5], [8, -6.5], [12, 0], [6, 5.5], [-3, 6]], pair: true, fill: 'cyan' },
    { shape: 'diamond', at: [0, -34], size: [13, 16], fill: 'white' },
    // The stripe of the belly, ragged at its edges, from the ruff down to a point; seated, it shows between the paws.
    { on: 'body', half: [[0, 60], [17, 70], [17, 92], [20, 96, 1], [15, 99], [15, 108], [17, 112, 1], [11, 115], [6, 122], [0, 128, 1]], fill: 'white' },
    // The scar on the back, with its two stitches.
    { on: 'body', at: [0, 85], points: [[-20, 13, 1], [-5, 5], [8, -4], [17, -16, 1], [11, 0], [-1, 10]], turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [-6, 91], points: [[-5, -6], [4, 4]], width: 2.4, turn: 180, fill: 'cyan' },
    { on: 'body', shape: 'line', at: [5, 84], points: [[-5, -6], [5, 4]], width: 2.4, turn: 180, fill: 'cyan' },
    // The stripes of the hips, two blades a side whose points run in towards the belly.
    { on: 'body', when: 'sit', points: [[76, 78, 1], [57, 76], [37, 87, 1], [57, 84]], pair: true, fill: 'cyan' },
    { on: 'body', when: 'sit', points: [[80, 91, 1], [61, 88.5], [40, 98, 1], [61, 95.5]], pair: true, fill: 'cyan' },
    { on: 'body', when: 'stand', points: [[60, 76, 1], [40, 72], [20, 82, 1], [40, 81]], pair: true, fill: 'cyan' },
    { on: 'body', when: 'stand', points: [[64, 92, 1], [43, 88], [22, 97, 1], [43, 97]], pair: true, fill: 'cyan' },
    // The ring of the thigh goes round its outer side, a crescent from the front and from behind, with two flames in
    // front.
    { on: 'body', shape: 'oval', at: [4, 115], turn: 90, size: [74, 28], pair: true, fill: 'cyan' },
    { on: 'body', shape: 'oval', at: [6, 113], turn: 90, size: [54, 14], pair: true, fill: 'fur' },
    { on: 'body', at: [-34, 109], turn: 90, points: [[10, -6, 1], [-2, -6], [-13, -9, 1], [-7, -1], [-11, 8, 1], [-3, 5], [3, 6]], pair: true, fill: 'cyan' },
    { on: 'leg', when: 'stand', shape: 'stripe', t: 0.5, turn: -48, size: [30, 11], tilt: -6, fill: 'cyan' },
    // Claws: a row for the seated foot and one for the standing foot.
    ...[[42, 125], [51, 127], [60, 124]].map((at) => ({ on: 'foot', when: 'sit', shape: 'diamond', at, size: [6.5, 10], fill: 'cyan' })),
    ...[[13, 179], [22, 181], [31, 179]].map((at) => ({ on: 'foot', when: 'stand', shape: 'diamond', at, size: [6, 9], fill: 'cyan' })),
    // Two arches, one in the other, under the root of the tail, and a flame along the top of its bend.
    { on: 'tail', shape: 'oval', t: 0.2, turn: 74, size: [50, 32], fill: 'cyan' },
    { on: 'tail', shape: 'oval', t: 0.2, turn: 78, size: [40, 22], fill: 'fur' },
    { on: 'tail', shape: 'oval', t: 0.2, turn: 80, size: [28, 12], fill: 'cyan' },
    { on: 'tail', t: 0.31, turn: -115, points: [[2, -30, 1], [-8, -8], [-15, 8, 1], [-7, 6], [-9, 26, 1], [0, 14], [6, 30, 1], [10, 4]], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.81, turn: -58, size: [13, 40], fill: 'cyan' },
  ],
  // The cheeks bristle from the ears down to the chin, the longest lock at the height of the mouth.
  tufts: [
    { path: [[64, -32, -12], [82, -32, -16], [98, -26, -20]], r: [15, 10, 1], pair: true },
    { path: [[64, -12, -14], [86, -8, -18], [106, 3, -24]], r: [18, 11, 1], pair: true },
    { path: [[62, 8, -18], [85, 15, -24], [108, 29, -32]], r: [18, 11, 1], pair: true },
    { path: [[50, 24, -18], [70, 35, -24], [89, 49, -30]], r: [16, 10, 1], pair: true },
  ],
  fur: { head: [{ y: -8, n: 3, len: 20, r: 16, from: 116, down: 0.45 }, { y: 18, n: 3, len: 22, r: 17, from: 108, down: 0.65 }] },
  // Tall and broad, with round tips. A cyan tip, and a band below it that shows at both edges in front and across the
  // back: the `inner` is charcoal and covers the rest of the band, and the `fluff` on it is the cyan of the ear.
  ears: {
    at: [54, -50], tip: [90, -146], w: 92, face: 16, round: 0.72, crisp: 0.3, fill: 'fur', inner: 'fur', inset: 0.2,
    fluff: { fill: 'cyan', to: 0.92, inset: 0.4, teeth: 0 }, zones: [{ from: 0.91, fill: 'cyan' }, { from: 0.52, to: 0.65, fill: 'cyan' }],
    tufts: [{ t: 0.1, x: -0.55, to: [14, -9], r: 11 }, { t: 0.04, x: 0.5, to: [12, -10], r: 10 }],
  },
  // The mop, in a color name of its own, so that no edge is drawn where it ends on the coat: on the sheet the two are one.
  hair: {
    fill: 'mop', proud: 2, flare: 1, coat: null,
    hem: { sym: true, tips: [[0, -80, -82], [28, -66, -67], [52, -36, -40], [78, -22, -26], [104, -10, -14], [128, 18, 4], [152, 27, 12]], back: 30, depth: 14 },
  },
  horns: [
    // The crown: locks tossed up and over to his right, one of them over the root of the right ear.
    { path: [[4, -72, 0], [0, -96, 2], [-12, -121, 0]], r: [21, 15, 1], fill: 'mop' },
    { path: [[-26, -70, 4], [-38, -89, 5], [-56, -107, 2]], r: [18, 12.5, 1], fill: 'mop' },
    { path: [[32, -68, 0], [36, -90, 0], [34, -111, -4]], r: [18, 12.5, 1], fill: 'mop' },
    { path: [[-36, -62, 24], [-60, -71, 18], [-88, -72, 10]], r: [15, 11, 1], fill: 'mop' },
    // Short ones cover the roots of the fluff in the ears.
    { path: [[48, -58, 24], [60, -66, 19], [76, -70, 12]], r: [13.5, 9.5, 1], pair: true, fill: 'mop' },
    // The back of the head, in shingles down to the nape.
    { path: [[0, -58, -46], [0, -70, -68], [-4, -70, -90]], r: [22, 14, 1], fill: 'mop' },
    { path: [[30, -34, -52], [38, -34, -74], [44, -24, -92]], r: [20, 13, 1], pair: true, fill: 'mop' },
    { path: [[28, -2, -54], [36, 8, -72], [42, 24, -86]], r: [20, 13, 1], pair: true, fill: 'mop' },
    // The two horns stand on the front of the mop, each a blade with a step on its outer side.
    { path: [[20, -74, 38], [22, -93, 37], [23, -114, 30], [19, -140, 20]], r: [6, 9.5, 7.5, 2], fill: 'cyan', pair: true },
    { path: [[24, -84, 38], [31, -96, 36], [34, -110, 32]], r: [8, 5.5, 1], fill: 'cyan', pair: true },
  ],
  extras: [
    // The white fluff of each ear, three locks fanned out over the cyan from under the edge of the mop. `at` says only
    // which way they face: as the ear does, so that none lies over the back of it.
    ...[[[58, -68, 8], [69, -87, 2], [78, -107, -4], 8.5], [[61, -65, 8], [75, -78, 2], [89, -94, -3], 8.5], [[62, -60, 8], [77, -68, 3], [92, -78, -2], 7.5]]
      .map(([a, b, c, r]) => ({ on: 'head', at: [0, -55, 50], path: [a, b, c], r: [4, r, 1], pair: true, step: -3, fill: 'white' })),
  ],
  // The ruff stands out in long points over the shoulders, longest in front.
  neck: {
    fill: 'white', r: [48, 22, 34], flare: 3,
    hem: { line: [[0, 101, 1], [12, 87], [22, 96, 1], [32, 82], [43, 88, 1], [56, 74], [70, 80, 1], [88, 68], [107, 76, 1], [124, 66], [140, 74, 1], [160, 66], [180, 74, 1]], sym: true },
    coat: [{ y: 53, n: 3, len: 15, r: 11, from: 74, down: 0.4, back: 0 }, { y: 65, n: 3, len: 14, r: 10, from: 74, down: 0.6, back: 0 }],
  },
  body: { fill: 'fur' },
  arms: { hand: 'fur', zones: [{ from: 0.68, to: 0.77, fill: 'cyan' }] }, // A ring round the forearm.
  // Standing, he holds his hands a little out, clear of the marks of his thighs.
  standing: { elbow: [51, 84, 2], hand: [61, 102, 13] },
  // His paws and feet are one color, so the feet sit further out, clear of the paws.
  sit: { hand: [15, 117, 42], knee: [42, 110, 22], ankle: [48, 114, 36], foot: { c: [51, 116, 42], r: [18, 16, 14] } },
  // As on the sheet, it swings out on his left, turns behind him and rises on his right, where it bends in to a cyan
  // tip with two flames on its outer edge.
  tail: {
    kind: 'dragon', path: [[0, 0, 0], [50, 4, -10], [82, -6, -30], [30, 4, -62], [-58, 6, -54], [-92, 0, -40], [-109, -20, -32], [-114, -48, -26], [-90, -84, -22]], r: [14, 22, 26, 21, 19, 19, 18, 15, 1],
    zones: [{ from: 0.84, fill: 'cyan', teeth: 3 }], plume: false,
    tufts: [{ t: 0.8, to: [-14, -20, 0], r: 10, fill: 'cyan' }, { t: 0.89, to: [-13, -20, 0], r: 9, fill: 'cyan' }],
  },
});

// lib/fwiends/characters/yawei/yawei.js
/*
 * Yawei, a sky-blue dragon in a big spiky white mane. Every color is the color bar's on his reference sheet: sky, dark
 * red, teal, yellow, pale gray-blue and white, the last alone a step deeper so that it holds on paper.
 * The mane's back layer is its shade. The face is that of the sheet's head seen from the front: a wedge, with a blue
 * blaze down a blunt snout. The body is the house's.
 */
PhyFriends.define('yawei', {
  palette: {
    fur: '#5abed8', white: '#ebedf5', iris: '#7f0917', blush: '#f29fb1',
    mist: '#d2e4e8', teal: '#145f7f', yellow: '#f3d37c',
  },
  // A dragon's wedge of a face: broad and flat at the temples, drawn in from the eyes to a blunt snout that is pale below.
  head: { r: [88, 67, 76], cheeks: 0.05, cheekY: 0.16, jaw: 0.28, flat: 0.15, muzzle: { out: 0.46, w: 0.36, h: 0.42, y: 0.56, blunt: 0.6 } },
  eyes: { at: [34, 3], size: [14, 34] },
  blush: { at: [48, 27], size: [17, 9] },
  mouth: { at: [0, 27], ink: 'teal', fill: 'teal', tongue: 'furShade' }, // Blue inside, as on the sheet.
  fur: { head: false }, // His cheeks end in fins and blades, not in a coat.
  marks: [
    // Pale from under the ear down the cheek to the jaw. What is left is the blue of his brow, with the eyes whole in it, and a blaze that ends round at the snout's tip.
    { points: [[0, 32, 1], [11, 31.5], [20, 28], [29, 24], [40, 23], [50, 17], [54, 6], [57, -5], [64, -13, 1], [68, -8], [75, -21, 1], [84, -17], [110, -30], [150, -14], [150, 60], [64, 84], [0, 84, 1]], pair: true, fill: 'mist' },
    { shape: 'oval', at: [23, -28], size: [11, 19], tilt: 16, pair: true, fill: 'white' }, // The spots over his eyes.
    { on: 'body', half: [[0, 60], [24, 66], [30, 96], [22, 128], [0, 138]], fill: 'mist' },
    // The band over his back, white before yellow, that comes forward round each flank and ends in a hook. The yellow keeps below the coat's lowest row, or a lock of it would stand out alone.
    { on: 'body', turn: 180, half: [[0, 104], [30, 105], [60, 106], [84, 109], [98, 118], [100, 132, 1], [91, 123], [78, 119], [58, 118], [30, 116], [0, 116]], fill: 'white' },
    { on: 'body', turn: 180, half: [[0, 115], [28, 115], [48, 116], [66, 119, 1], [46, 123], [26, 123], [0, 122]], fill: 'yellow' },
    // A white bolt across each limb.
    { on: 'arm', t: 0.56, turn: 20, points: [[-13, 2, 1], [-2, -4, 1], [1, 0, 1], [13, -4, 1], [1, 4, 1], [-2, 0, 1]], fill: 'white' },
    { on: 'leg', t: 0.6, turn: 25, points: [[-5, -13, 1], [4, -3, 1], [0, -1, 1], [6, 12, 1], [-5, 1, 1], [-1, -1, 1]], fill: 'white' },
    // The sheet's white claws, their points down: three to a paw, since more read as teeth at this size.
    { on: 'hand', when: 'sit', shape: 'drop', at: [9, 119], size: [5.6, 9.5], tilt: 189, fill: 'white' },
    { on: 'hand', when: 'sit', shape: 'drop', at: [16, 121], size: [5.6, 9.5], tilt: 180, fill: 'white' },
    { on: 'hand', when: 'sit', shape: 'drop', at: [23, 119], size: [5.6, 9.5], tilt: 171, fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [39, 110.5], size: [5.8, 10.5], tilt: 189, fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [46, 112.5], size: [5.8, 10.5], tilt: 180, fill: 'white' },
    { on: 'hand', when: 'stand', shape: 'drop', at: [53, 110.5], size: [5.8, 10.5], tilt: 171, fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [38.6, 120.5], size: [6.6, 11], tilt: 189, fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [47, 122.5], size: [6.6, 11], tilt: 180, fill: 'white' },
    { on: 'foot', when: 'sit', shape: 'drop', at: [55.4, 120.5], size: [6.6, 11], tilt: 171, fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [14, 176.5], size: [6.4, 10.5], tilt: 189, fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [22, 178.5], size: [6.4, 10.5], tilt: 180, fill: 'white' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [30, 176.5], size: [6.4, 10.5], tilt: 171, fill: 'white' },
  ],
  // Long leaves, pale inside with a white rim, and turned outward, so that the blue back shows beside the horns.
  // They stand well back (z), so that in a turn the mane, and not the temple, covers their roots.
  ears: { at: [66, -53, -34], tip: [104, -140, -34], w: 46, face: 46, cup: 0.6, round: 0.5, waist: 0.3, crisp: 0.55, back: 'fur', fill: 'white', inner: 'mist', inset: 0.14 },
  // The mane grows from behind the ears, so his forehead is bare and blue between the horns. Its locks are those below,
  // so it has no coat, whose far side would show across the bare temples.
  hair: {
    fill: 'white', proud: 5, flare: 5, skirt: 0.3, coat: null,
    hem: { tips: [[12, -76, -82], [34, -76, -82], [57, -69, -75], [79, -48, -54], [102, -18, -30], [118, 14, -4], [134, 40, 20]], sym: true, back: 52, depth: 15 },
  },
  // The points of fur down his jaw.
  tufts: [
    { path: [[68, 6, 16], [83, 12, 2], [98, 17, -10]], r: [11, 8, 1], fill: 'mist', pair: true },
    { path: [[61, 19, 20], [75, 29, 4], [88, 39, -12]], r: [11, 8, 1], fill: 'mist', pair: true },
  ],
  horns: [
    // The mane from the front, rooted behind the face and swept up at the top: white locks, and longer ones in the shade behind them (key).
    { path: [[64, -44, -39], [84, -62, -36], [99, -80, -50]], r: [20, 11, 0.6], fill: 'white', pair: true },
    { path: [[72, -24, -39], [97, -36, -36], [115, -50, -50]], r: [20, 11, 0.6], fill: 'white', pair: true },
    { path: [[74, -2, -39], [99, -6, -36], [119, -13, -50]], r: [20, 11, 0.6], fill: 'white', pair: true },
    { path: [[70, 17, -39], [92, 22, -36], [111, 24, -50]], r: [20, 11, 0.6], fill: 'white', pair: true },
    { path: [[60, 32, -39], [78, 41, -36], [92, 52, -48]], r: [19, 11, 0.6], fill: 'white', pair: true },
    { path: [[74, -34, -24], [102, -52, -30], [122, -72, -44]], r: [19, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[77, -12, -24], [107, -20, -30], [131, -32, -44]], r: [19, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[76, 8, -24], [105, 9, -30], [129, 7, -44]], r: [19, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[68, 25, -24], [92, 33, -30], [112, 41, -44]], r: [19, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[54, 38, -24], [71, 51, -30], [84, 66, -42]], r: [18, 10, 0.6], key: 87, fill: 'whiteShade', pair: true },
    // The crest: one broad leaf between the horns, a small crown at its foot, and thin spikes on either side of each horn.
    { path: [[0, -78, -18], [0, -98, -22], [0, -122, -28], [0, -148, -34]], r: [14, 18, 12, 0.8], key: 88, fill: 'white' },
    { path: [[0, -78, -20], [0, -98, -24], [0, -124, -30], [0, -153, -36]], r: [17, 21, 14, 0.8], key: 87.5, fill: 'whiteShade' }, // Its edge.
    { path: [[17, -76, -22], [22, -104, -28], [24, -130, -36]], r: [13, 7, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[54, -62, -28], [66, -92, -34], [73, -118, -48]], r: [16, 8, 0.6], key: 87, fill: 'whiteShade', pair: true },
    { path: [[0, -76, 16], [0, -93, 12], [0, -109, 6]], r: [3, 8.5, 0.6], fill: 'white' },
    { path: [[8, -76, 15], [13, -89, 12], [18, -102, 6]], r: [3, 7, 0.6], fill: 'white', pair: true },
  ],
  neck: { fill: 'white', hem: { n: 9, front: 91, back: 82, depth: 14 }, r: [53, 20, 39], flare: 6 },
  tail: {
    kind: 'dragon', fill: 'fur',
    path: [[0, 0, 0], [42, 8, -14], [84, 10, -24], [117, -10, -28], [130, -54, -22]], r: [17, 15, 12, 11, 14, 11, 1],
    zones: [{ from: 0.42, to: 0.46, fill: 'white' }, { from: 0.46, to: 0.54, fill: 'yellow' }, { from: 0.54, to: 0.58, fill: 'white' }, { from: 0.7, fill: 'white', teeth: 3, grow: 2 }],
    tufts: [{ t: 0.74, to: [20, -14, 6], r: 9, fill: 'white' }, { t: 0.76, to: [-16, -22, 0], r: 9, fill: 'white' }, { t: 0.86, to: [14, -26, 6], r: 8, fill: 'white' }, { t: 0.86, to: [-13, -27, 0], r: 8, fill: 'white' }],
  },
  extras: [
    { on: 'body', wrap: 'neck', fill: 'whiteShade', proud: 0, skirt: 1, flare: 3, spread: 0.2, hem: { n: 11, front: 102, back: 91, depth: 14 } }, // The mane's under layer.
    { on: 'head', name: 'edge', step: -0.5, path: [[29, -62, 40], [33, -82, 30], [41, -107, 18], [46, -134, 6], [56, -165, -8]], r: [10.5, 13.4, 12, 7.6, 1], fill: 'whiteShade', pair: true }, // The edge of his long horns against the mane, from the same root, so that the two go behind together.
    { on: 'head', name: 'horn', path: [[29, -62, 40], [33, -82, 31], [41, -107, 20], [46, -134, 8], [56, -163, -6]], r: [8.4, 11.2, 9.8, 5.6, 0.8], fill: 'white', pair: true }, // The two long horns, round at the root, with the blue of his brow between them.
    // The blades of his cheeks: long pale leaves, each laid along a white lock of the mane, so that none shows past it from behind.
    { on: 'head', name: 'blade', step: 6, path: [[82, 2, 14], [94, -4, -6], [109, -11, -26]], r: [6, 9, 1], fill: 'mist', pair: true },
    { on: 'head', name: 'blade', step: 6, path: [[78, -15, 15], [90, -27, -5], [104, -44, -24]], r: [6, 9.5, 1], fill: 'mist', pair: true },
    // The mane goes on round the back in rows, each over the one below it.
    { on: 'head', name: 'lock', step: 5, path: [[0, -54, -55], [0, -45, -74], [0, -32, -88]], r: [18, 11, 0.8], fill: 'white' },
    { on: 'head', name: 'lock', step: 5, path: [[47, -46, -45], [59, -37, -58], [69, -24, -69]], r: [18, 11, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 4, path: [[27, -28, -63], [33, -15, -81], [38, 1, -95]], r: [19, 12, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 4, path: [[68, -22, -46], [83, -10, -46], [96, 6, -50]], r: [18, 11, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 3, path: [[0, 0, -66], [0, 16, -85], [0, 35, -99]], r: [18, 11, 0.8], fill: 'white' },
    { on: 'head', name: 'lock', step: 3, path: [[49, 2, -50], [61, 18, -64], [70, 37, -76]], r: [19, 12, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 2, path: [[21, 24, -52], [26, 41, -67], [30, 61, -78]], r: [18, 11, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 2, path: [[52, 24, -44], [64, 40, -45], [73, 59, -48]], r: [17, 11, 0.8], fill: 'white', pair: true },
    { on: 'head', name: 'lock', step: 1, path: [[0, 34, -46], [0, 51, -59], [0, 71, -69]], r: [16, 10, 0.8], fill: 'whiteShade' },
    { on: 'head', name: 'lock', step: 1, path: [[32, 34, -38], [40, 51, -49], [47, 71, -58]], r: [16, 10, 0.8], fill: 'whiteShade', pair: true },
    // Bat wings, swept back so that they show from the side: teal webs on sky-blue bones with a white claw to each, and in each of the three webs a yellow wedge with white in it. The wedges stop short of the web's edge, or their white would read as holes in it on paper. The bones are deeper than the web, so that side on they stand out of it.
    { on: 'body', name: 'wing', step: 0, at: [22, 74, -30], face: 24, fill: 'teal', points: [[-4, 6], [24, -20], [50, -34, 1], [82, -48], [111, -38, 1], [98, -9], [106, 22, 1], [80, 22], [62, 44, 1], [40, 27], [8, 38, 1]], pair: true, thick: 2, deep: 4 },
    { on: 'body', name: 'streak', step: 1, at: [22, 74, -30], face: 24, fill: 'yellow', points: [[69, -22, 1], [99, -27, 1], [92.5, -13], [94, -3, 1]], pair: true, thick: 1, lift: 2 },
    { on: 'body', name: 'streak', step: 2, at: [22, 74, -30], face: 24, fill: 'white', points: [[80, -19.5, 1], [96, -22.5, 1], [91.5, -13.5], [92, -7, 1]], pair: true, thick: 1, lift: 2 },
    { on: 'body', name: 'streak', step: 1, at: [22, 74, -30], face: 24, fill: 'yellow', points: [[63, -7, 1], [87, 15.5, 1], [77, 17], [69, 25, 1]], pair: true, thick: 1, lift: 2 },
    { on: 'body', name: 'streak', step: 2, at: [22, 74, -30], face: 24, fill: 'white', points: [[68.5, 3, 1], [82, 14, 1], [75.5, 15.5], [70.5, 20.5, 1]], pair: true, thick: 1, lift: 2 },
    { on: 'body', name: 'streak', step: 1, at: [22, 74, -30], face: 24, fill: 'yellow', points: [[38, 2, 1], [48, 25.5, 1], [39, 21.5], [30, 24.5, 1]], pair: true, thick: 1, lift: 2 },
    { on: 'body', name: 'streak', step: 2, at: [22, 74, -30], face: 24, fill: 'white', points: [[38.5, 10, 1], [44.5, 22, 1], [39, 19.5], [33.5, 21.5, 1]], pair: true, thick: 1, lift: 2 },
    { on: 'body', name: 'bone', step: 3, at: [22, 74, -30], face: 24, fill: 'fur', points: [[-6, 4], [22, -27], [49, -40, 1], [82, -54], [113, -39, 1], [84, -46], [52, -34], [26, -18], [4, 10]], pair: true, thick: 2, deep: 7 },
    { on: 'body', name: 'bone', step: 3, at: [22, 74, -30], face: 24, fill: 'fur', points: [[48, -38, 1], [54, -36, 1], [84, -7], [108, 24, 1], [78, -3]], pair: true, thick: 2, deep: 7 },
    { on: 'body', name: 'bone', step: 3, at: [22, 74, -30], face: 24, fill: 'fur', points: [[47, -37, 1], [54, -35, 1], [62, 4], [63, 46, 1], [55, 5]], pair: true, thick: 2, deep: 7 },
    { on: 'body', name: 'claw', step: 4, at: [22, 74, -30], face: 24, fill: 'white', points: [[112, -42, 1], [104, -35, 1], [109, -27], [112, -17, 1], [115, -29]], pair: true, thick: 2, deep: 3.5 },
    { on: 'body', name: 'claw', step: 4, at: [22, 74, -30], face: 24, fill: 'white', points: [[106, 15, 1], [98, 21, 1], [103, 29], [107, 39, 1], [109, 27]], pair: true, thick: 2, deep: 3.5 },
    { on: 'body', name: 'claw', step: 4, at: [22, 74, -30], face: 24, fill: 'white', points: [[67, 38, 1], [58, 39, 1], [60, 47], [63, 57, 1], [67, 48]], pair: true, thick: 2, deep: 3.5 },
  ],
});

// lib/fwiends/characters/cowosus/cowosus.js
/*
 * cowosus, an australian shepherd with a pineapple in him. Colors are the bar and the swatches of
 * examples/sheet.png; the white, the peach, the blush and the eyes are deepened, so that they read on paper.
 * He wears no accessories: neither the flower and the glasses nor the cord at his nape. His blush is pale
 * yellow, as his owner asked.
 */
PhyFriends.define('cowosus', {
  palette: {
    fur: '#ecf0f3', iris: '#3fb0e6', blush: '#fff3a6', lime: '#b8dc79', leaf: '#81a34d', peach: '#ffd3a2', gold: '#ffcb4f',
    scale: '#fdab05', amber: '#dc7808', orange: '#ff9d3c', red: '#eb3333', mint: '#8eebbd', yellow: '#ffe342', claw: '#804612',
  },
  eyes: { at: [33, 0], size: [14, 33], L: { low: 'orange', split: 0.18 } }, // The left eye's foot is orange, as his owner asked; the sheet's mint foot in both is lost against the band.
  blush: { at: [54, 32], size: [20, 11] },
  mouth: { at: [0, 39], ink: 'claw', fill: 'claw', tongue: 'yellow' }, // Below the mint band; the sheet's tongue is yellow.
  marks: [
    // Lime round his right eye only, up under the crown and round to the back of his head, where it ends short of the middle.
    { points: [[-10, -62, 1], [-7, -30], [-9, 0], [-20, 22], [-60, 24], [-80, 19], [-105, 29], [-121, 36], [-137, 41], [-150, 30], [-148, 4], [-142, -44], [-114, -79], [-84, -94], [-48, -85], [-30, -79, 1]], fill: 'lime' },
    { half: [[0, 17], [40, 20], [62, 16], [76, 15], [78, 22], [73, 32], [59, 42], [45, 48], [28, 54], [0, 56]], fill: 'peach' }, // The cheeks, from the band to the jaw,
    { half: [[0, 11], [14, 14], [27, 23], [33, 37], [30, 49], [22, 57], [0, 60]], fill: 'fur' }, // and the white muzzle between them.
    { half: [[0, 9.5], [11, 11], [23, 16.5], [38, 18], [55, 17, 1], [54, 21.5, 1], [38, 22.5], [21, 21], [10, 15.5], [0, 14.5]], fill: 'mint' }, // The band arches over the muzzle and ends under the eyes.
    { points: [[38, -37, 1], [32.5, -32, 1], [37.5, -28, 1], [33, -25], [27, -24.5], [20.5, -27.5], [19, -32.5], [22, -37.5], [28.5, -40], [34, -39.5]], pair: true, fill: 'peach' }, // Each brow has the sheet's bite out of its outer side.
    { on: 'body', points: [[8, 137, 1], [17, 122], [27, 106], [39, 94], [54, 87], [72, 84], [84, 104], [78, 126], [40, 140]], pair: true, fill: 'gold' }, // Golden hips round a white belly,
    { on: 'body', turn: 180, half: [[0, 97], [28, 95], [50, 89], [72, 84], [84, 104], [78, 126], [36, 135], [0, 136]], fill: 'gold' }, // and all round behind.
    { on: 'body', shape: 'star', at: [0, 108], size: [19, 19], fill: 'gold' },
    // Pineapple leaves that grow out of the gold over his tail.
    { on: 'body', turn: 180, points: [[0, 70, 1], [5, 82], [5, 95], [0, 106, 1], [-5, 95], [-5, 82]], fill: 'lime' },
    { on: 'body', turn: 180, points: [[2, 106, 1], [5, 94], [13, 84], [23, 79], [33, 80, 1], [25, 86], [16, 93], [9, 101]], pair: true, fill: 'lime' },
    // The pineapple's scales: on each hip a large one with a crown of amber at its heart, and a small one on either side.
    { on: 'body', when: 'sit', shape: 'diamond', at: [50, 90], size: [18, 24], pair: true, fill: 'scale' },
    { on: 'body', when: 'sit', at: [50, 90], points: [[-6.8, 0.5, 1], [-3.4, 3.6, 1], [0, -1, 1], [3.4, 3.6, 1], [6.8, 0.5, 1], [5.2, 5.6], [0, 11.5, 1], [-5.2, 5.6]], pair: true, fill: 'amber' },
    { on: 'body', when: 'sit', shape: 'diamond', at: [67, 98], size: [9, 11], pair: true, fill: 'scale' },
    { on: 'body', when: 'sit', turn: 84, shape: 'diamond', at: [0, 100], size: [10, 13], pair: true, fill: 'scale' },
    { on: 'body', when: 'sit', turn: 128, shape: 'diamond', at: [0, 107], size: [15, 20], pair: true, fill: 'scale' }, // And a crowned one behind.
    { on: 'body', when: 'sit', turn: 128, at: [0, 107], points: [[-5.6, 0.5, 1], [-2.8, 3, 1], [0, -1, 1], [2.8, 3, 1], [5.6, 0.5, 1], [4.3, 4.7], [0, 9.6, 1], [-4.3, 4.7]], pair: true, fill: 'amber' },
    { on: 'body', when: 'stand', shape: 'diamond', at: [29, 113], size: [16, 21], pair: true, fill: 'scale' },
    { on: 'body', when: 'stand', at: [29, 113], points: [[-6, 0.5, 1], [-3, 3.2, 1], [0, -1, 1], [3, 3.2, 1], [6, 0.5, 1], [4.6, 5], [0, 10, 1], [-4.6, 5]], pair: true, fill: 'amber' },
    { on: 'body', when: 'stand', shape: 'diamond', at: [46, 122], size: [8, 10], pair: true, fill: 'scale' },
    { on: 'leg', when: 'stand', shape: 'diamond', t: 0.5, turn: 90, size: [8, 10], fill: 'scale' }, // A small one on the side of each leg, and one with a crown behind.
    { on: 'leg', when: 'stand', shape: 'diamond', t: 0.5, turn: 180, size: [12, 16], fill: 'scale' },
    { on: 'leg', when: 'stand', points: [[-4.5, 0, 1], [-2.2, 2.4, 1], [0, -1, 1], [2.2, 2.4, 1], [4.5, 0, 1], [3.5, 4], [0, 8, 1], [-3.5, 4]], t: 0.5, turn: 180, fill: 'amber' },
    // The lime spots on his upper arms.
    ...[[0.3, 20, 9, 8], [0.2, 62, 10, 9], [0.4, 84, 9, 8], [0.2, 112, 9, 8], [0.38, 134, 10, 9], [0.22, 168, 8, 8]].map(([t, turn, w, h]) => ({ on: 'arm', shape: 'oval', t, turn, size: [w, h], fill: 'lime' })),
    // A pineapple ring on the back of each hand.
    { on: 'hand', when: 'stand', shape: 'ring', at: [57, 109], size: [9, 9], width: 4.5, fill: 'yellow' },
    { on: 'hand', when: 'sit', shape: 'ring', at: [23, 112], size: [9, 9], width: 4.5, fill: 'yellow' },
    // Four brown claws to a paw.
    ...[['sit', 11], ['stand', 13]].flatMap(([when, b]) => [[-8.4, b - 2.6], [-2.9, b], [2.9, b], [8.4, b - 2.6]].map(([x, y]) => ({ on: 'arm', when, t: 1, lift: -3, points: [[x - 2, y], [x + 2, y], [x + 1.6, y + 3.4], [x, y + 5.6, 1], [x - 1.6, y + 3.4]], fill: 'claw' }))), // Along the arm, so that on a raised hand they point away from the wrist.
    ...[[12.5, 178.5], [19, 180.5], [25, 180.5], [31.5, 178.5]].map((at) => ({ on: 'foot', when: 'stand', shape: 'drop', tilt: 180, at, size: [4.5, 6], fill: 'claw' })),
    ...[[41.4, 111.6], [49, 108], [57, 108], [64.6, 111.6]].map((at) => ({ on: 'foot', when: 'sit', shape: 'drop', at, size: [3.6, 5], fill: 'claw' })),
    { on: 'foot', when: 'sit', points: [[53, 120.6], [58.5, 123.2], [61.5, 127.4], [58, 130.6], [53, 129.8], [48, 130.6], [44.5, 127.4], [47.5, 123.2]], fill: 'yellow' }, // The sheet's yellow paw pads.
    ...[[42, 119], [49, 115.6], [57, 115.6], [64, 119]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [5.4, 6], fill: 'yellow' })),
  ],
  ears: {
    at: [50, -52], w: 78, face: 14, round: 0.6, crisp: 0.25, fill: 'lime', inner: 'fur', inset: 0.3,
    R: { tip: [84, -152], zones: [{ from: 0.66, fill: 'leaf' }], fluff: { fill: 'lime', to: 0.16 } },
    L: { at: [57, -58, 6], tip: [71, -135, 2], w: 82, face: 20, inner: null, fold: { at: 0.6, drop: 74, out: 14, forward: 16, spread: 1.08, tip: { from: 0.56, fill: 'leaf' } }, tufts: [{ t: 0.5, x: 1, to: [13, 10, 4], r: 8 }] },
  },
  // A mop of white fur on the crown, whose fringe falls over the top of the lime.
  hair: { fill: 'fur', proud: 4, flare: 0.5, hem: { tips: [[-94, -80, -80], [-66, -56], [-44, -42, -58], [-22, -36, -56], [2, -46, -62], [28, -58, -72], [58, -74, -78], [90, -80]], depth: 1, back: -82 } },
  fur: { hair: false, body: { len: 0.75 }, head: [{ y: -3, n: 3, len: 20, r: 16, from: 100, down: 0.35 }, { y: 24, n: 4, len: 23, r: 15, from: 92, down: 0.6 }] }, // The nape is shaggier than the house's, and white under the lime.
  tufts: [ // The side of the head is lime on his right and white on his left; the lower tufts are the peach cheeks'.
    { path: [[8, -74, 6], [13, -92, 4], [29, -110, 0]], r: [13, 9, 1.5] }, // The lock that stands up between the curl and his folded ear.
    { path: [[-66, -16, -10], [-86, -17, -16], [-104, -11, -22]], r: [17, 11, 1.5], fill: 'lime' },
    { path: [[66, -16, -10], [86, -17, -16], [104, -11, -22]], r: [17, 11, 1.5] },
    { path: [[60, 20, 14], [80, 17, -2], [97, 12, -16]], r: [11, 8, 1.5], pair: true, fill: 'peach' },
    { path: [[58, 29, 14], [80, 31, -4], [98, 34, -18]], r: [11, 8, 1.5], pair: true, fill: 'peach' },
    { path: [[50, 37, 14], [69, 43, -4], [84, 52, -20]], r: [11, 8, 1.5], pair: true, fill: 'peach' },
  ],
  horns: [
    // The red-tipped curl. It falls to his left, a hook from the front and from behind, as on the sheet.
    { path: [[-6, -78, 6], [-20, -102, 6], [-15, -127, 6], [6, -141, 5], [37, -133, 6]], r: [17, 13, 10.5, 8.5, 1.5], fill: 'fur', zones: [{ from: 0.5, fill: 'red', teeth: 3 }] },
  ],
  neck: { fill: 'fur', trim: { fill: 'lime', width: 8 }, flare: 3, spread: 0.12, r: [45, 20, 37], // A ruff from shoulder to shoulder, longest in front, tipped like a pineapple's leaves.
    steep: 0.3, hem: { tips: [[0, 100], [32, 91], [66, 83], [104, 78], [142, 76], [180, 76]], sym: true, depth: 11 } },
  body: { fill: 'fur', build: [1.04, 1, 1.04] },
  // Seated, a foreleg is drawn in under the chest and its shoulder with it, so the shoulder is far out: it ends up at 46, and raised arms start beside the ruff.
  sit: { shoulder: [126, 76, 8], elbow: [34, 94, 26], hand: [23, 116, 41], knee: [42, 117, 20], foot: { c: [53, 119, 40], r: [18, 14.5, 14] } },
  standing: { shoulder: [45, 76, 3], elbow: [53, 93, 7], hand: [57, 113, 13] },
  arms: { fill: 'fur', zones: [{ from: 0.54, to: 0.65, fill: 'peach', teeth: 3, grow: 1.5 }], hand: 'fur' },
  legs: { fill: 'gold', zones: [{ from: 0.64, to: 0.76, fill: 'peach', teeth: 3, grow: 1.5 }, { from: 0.76, fill: 'fur' }], foot: 'fur' },
  tail: { // Gold, then white, then three lime points.
    fill: 'gold', path: [[0, 0, 0], [36, 4, -14], [72, -12, -24], [99, -46, -24], [104, -112, -18]], r: [8, 22, 34, 28, 2],
    zones: [{ from: 0.6, to: 0.8, fill: 'fur', teeth: 4, grow: 1.6 }, { from: 0.74, fill: 'lime', teeth: 4, grow: 2.4 }],
    plume: false, // Its outline is smooth but for the flames, as on the sheet.
    tufts: [{ t: 0.72, to: [-20, -50, 4], r: 15, fill: 'lime' }, { t: 0.76, to: [36, -36, 0], r: 15, fill: 'lime' }, { t: 0.62, to: [36, -16, 0], r: 13, fill: 'fur' }],
  },
});

// lib/fwiends/characters/raze/raze.js
/*
 * Raze, a dark-teal dragon with one horn. His colors are those of the color bar on examples/IMG_2574.jpg, unchanged;
 * his owner asked for the clothes of examples/IMG_2575.jpg: a short-sleeved teal hoodie with a gray hem and
 * drawstrings, and white headphones round the neck. The hoodie and the gray are a step lighter than on the
 * sheet, where only ink outlines part them from the fur. Teal marks his right side and purple his left, to the claws.
 */
PhyFriends.define('raze', {
  palette: {
    fur: '#174052', iris: '#42c8ee', lav: '#a87cf7', teal: '#11809e', cyan: '#42c8ee', purple: '#745cd4',
    hood: '#105f7e', gray: '#667d85', white: '#efeef3', blush: '#d88fb4', ink: '#0b1f29',
  },
  eyes: { at: [34, 4], size: [14, 33], stroke: 'iris', L: { fill: 'lav', stroke: 'lav' } }, // Closed, they keep their bright rims: a shade would be lost on the dark face.
  blush: { at: [62, 25], size: [18, 11.5], tilt: 8 }, // The sheet draws none; phy's approved drawing gives this dusky pink, beyond the marks.
  mouth: { at: [0, 29], ink: 'cyan', fill: 'cyan', tongue: 'cyan' }, // The sheet's bared teeth are cyan; a dark mouth is lost on this face.
  marks: [
    // The streaks of his hair.
    { on: 'hair', shape: 'leaf', at: [-13, -37], size: [8.5, 34], tilt: -6, fill: 'cyan' },
    { on: 'hair', shape: 'leaf', at: [47, -39], size: [9.5, 44], tilt: -20, fill: 'cyan' },
    // The drawstrings with their ends, and the pocket, which his forelegs hide when he sits.
    { on: 'coat', shape: 'pill', at: [7.4, 85], size: [5, 28], tilt: -4, pair: true, fill: 'gray' },
    { on: 'coat', shape: 'pill', at: [8.5, 101], size: [2.6, 6], tilt: -4, pair: true, fill: 'gray' },
    { on: 'coat', when: 'stand', half: [[0, 91], [14, 91, 1], [23, 107, 1], [0, 107]], fill: 'hoodShade' },
    { on: 'coat', when: 'stand', half: [[0, 92.6], [13, 92.6, 1], [20.6, 105.4, 1], [0, 105.4]], fill: 'hood' },
    // The end of the mark on his right arm, below the sleeve.
    { on: 'armR', shape: 'square', t: 0.67, turn: -20, size: [32, 4.6], fill: 'teal' },
    // The marks of each side, in its color.
    ...[['R', -1, 'teal'], ['L', 1, 'purple']].flatMap(([side, way, fill]) => [
      // Under each eye a slanted bar and, inside it, a triangle.
      ...[[[47, 24.5], [41.5, 25.5], [43.5, 38], [49, 36.5]], [[29.5, 25], [21, 38.5], [34.5, 39.5]]].map((points) => ({ points: points.map(([x, y]) => [x * way, y, 1]), fill })),
      // A diamond between two brackets on each thigh.
      ...[{ when: 'sit', t: 0.36, turn: 180 }, { when: 'stand', t: 0.66, turn: 10 * way }].flatMap((thigh) => [
        { on: `leg${side}`, ...thigh, size: [11, 18], shape: 'diamond', fill },
        ...[-1, 1].map((k) => ({ on: `leg${side}`, ...thigh, points: [[16, 0], [9, -11.5], [6.4, -10], [12.4, 0], [6.4, 10], [9, 11.5]].map(([x, y]) => [x * k, y, 1]), fill })),
      ]),
      // Three claws to a paw. Those of the hands lie along the arm, so that on a raised hand they point away from the wrist.
      ...[12.5, 19, 25.5].map((x) => ({ on: `hand${side}`, when: 'sit', shape: 'drop', tilt: 180, at: [x * way, 122.5], size: [4.6, 7.5], fill })),
      ...[-7, 0, 7].map((x) => ({ on: `arm${side}`, when: 'stand', t: 1, lift: -2, points: [[x - 2.1, 3], [x + 2.1, 3], [x + 1.9, 8], [x, 12.5, 1], [x - 1.9, 8]], fill })),
      ...[[45, 124], [54, 126], [63, 124]].map(([x, y]) => ({ on: `foot${side}`, when: 'sit', shape: 'drop', tilt: 180, at: [x * way, y], size: [5, 8], fill })),
      ...[[13, 179], [22, 180], [31, 179]].map(([x, y]) => ({ on: `foot${side}`, when: 'stand', shape: 'drop', tilt: 180, at: [x * way, y], size: [5, 8], fill })),
    ]),
    { on: 'cowl', turn: 180, shape: 'crescent', at: [0, 80], size: [46, 10], fill: 'hoodShade' }, // The mouth of the hood, behind.
    // Down the tail: a ragged patch, two teal stripes and three purple ones over its back, and the streaks of the tuft.
    { on: 'tail', t: 0.17, turn: 90, lift: 0.8, points: [[0, -13, 1], [31, -10, 1], [13, -4, 1], [20, 3, 1], [0, 15, 1], [-20, 3, 1], [-13, -4, 1], [-31, -10, 1]], fill: 'teal' },
    ...[[0.27, 'teal', 46], [0.32, 'teal', 44], [0.39, 'purple', 41], [0.44, 'purple', 39], [0.49, 'purple', 37]].map(([t, fill, w]) => ({ on: 'tail', shape: 'square', t, turn: 90, lift: 0.8, size: [w, 3.8], fill })),
    { on: 'tail', shape: 'leaf', t: 0.84, turn: 34, size: [7, 30], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.74, turn: -50, size: [7, 28], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.8, turn: 150, size: [7, 30], fill: 'cyan' },
    { on: 'tail', shape: 'leaf', t: 0.76, turn: 222, size: [7, 28], fill: 'cyan' },
    { on: 'cupR', shape: 'oval', at: [-26, 65], size: [10.5, 12], fill: 'hood' },
  ],
  ears: { // Each with its inside and its tip in the color of its side, a step in its outer edge under the tip and one of fur at its root.
    at: [47, -53], tip: [80, -160], w: 86, face: 20, round: 0.5, crisp: 0.75, waist: 0.24, fill: 'fur', inset: 0.27, fluff: { fill: 'fur', to: 0.05, inset: 0.2 },
    R: { inner: 'teal', zones: [{ from: 0.68, fill: 'teal' }], tufts: [{ t: 0.7, x: 0.66, to: [8, -22], r: 6, fill: 'teal' }, { t: 0.12, x: 0.8, to: [9, -26], r: 9, fill: 'fur' }] },
    L: {
      inner: 'purple', zones: [{ from: 0.68, fill: 'purple' }],
      tufts: [
        { t: 0.7, x: 0.66, to: [8, -22], r: 6, fill: 'purple' }, { t: 0.12, x: 0.8, to: [9, -26], r: 9, fill: 'fur' },
        // The black earring through its outer edge, in short arcs that go with the ear.
        ...[[0.52, 1.33, 0.3, -2.7, 0], [0.544, 1.35, -0.7, -2.6, 0.3], [0.564, 1.33, -1.6, -2.1, 0.6], [0.578, 1.26, -2.2, -1.3, 0.8], [0.582, 1.16, -2.6, -0.3, 0.9], [0.578, 1.04, -2.5, 0.8, 0.8], [0.564, 0.92, -2, 1.7, 0.7], [0.544, 0.84, -1.3, 2.4, 0.4], [0.52, 0.79, -0.3, 2.7, 0], [0.496, 0.79, 0.7, 2.6, -0.3], [0.476, 0.82, 1.6, 2.1, -0.6], [0.462, 0.89, 2.2, 1.3, -0.8], [0.458, 0.99, 2.6, 0.3, -0.9], [0.462, 1.09, 2.5, -0.8, -0.8], [0.476, 1.19, 2, -1.7, -0.7], [0.496, 1.27, 1.3, -2.4, -0.4]]
          .map(([t, x, ...to]) => ({ t, x, to, r: 2, fill: 'ink' })),
      ],
    },
  },
  tufts: [ // The jagged fluff of each cheek, three locks a side; the rest is the coat's.
    { path: [[64, -24, -10], [84, -29, -16], [102, -31, -20]], r: [15, 10, 1], pair: true },
    { path: [[66, 2, -8], [87, 6, -14], [107, 16, -20]], r: [17, 11, 1], pair: true },
    { path: [[57, 22, -4], [76, 31, -12], [93, 45, -20]], r: [15, 10, 1], pair: true },
  ],
  hair: { // Swept from the horn towards his left; right of the horn the head is bare, and so is the back but for a tuft (horns).
    fill: 'teal', proud: 4, flare: 0, coat: null,
    hem: {
      tips: [
        [-62, -76, -78], [-40, -74, -78], [-26, -27, -50], [-9, -14, -46], [13, -8, -44], [29, -17, -42], [45, -8, -46], [64, -24, -54], [80, -48, -78],
        ...[100, 124, 148, 172, 196, 220, 244, 270].map((lon) => [lon, -78, -79]), // Any higher, and paper shows under its edge from his left.
      ],
      depth: 16,
    },
  },
  horns: [
    { path: [[4, -72, 10], [26, -92, 8], [54, -102, 4]], r: [17, 11, 0.8], fill: 'teal' }, // The cowlick towards his left ear,
    { path: [[22, -79, 17], [37, -88, 14], [53, -96, 8]], r: [2, 4.5, 0.8], fill: 'cyan' }, // and the light under it.
    { path: [[3, -76, 28], [19, -62, 45], [25, -36, 60], [17, -10, 60], [-2, 14, 66]], r: [5, 11, 10.5, 7, 0.8], fill: 'cyan' }, // The bright lock, down between his eyes. It lies close, so that it stays on the face side on.
    { path: [[4, -72, -20], [9, -66, -48], [8, -44, -74]], r: [15, 10, 1], fill: 'teal' }, // The tuft behind, in two locks towards his right, and its streak.
    { path: [[-2, -74, -20], [-9, -66, -52], [-20, -31, -80]], r: [18, 13, 1], fill: 'teal' },
    { path: [[-2, -70, -49], [-7, -58, -68], [-13, -42, -80]], r: [2, 4, 0.8], fill: 'cyan' },
  ],
  neck: { kind: 'roll', fill: 'hood', r: 11, wide: [36, 34] },
  body: { fill: 'fur' }, // Its shade, a little under the hem, would read as black.
  coat: { fill: 'hood', hem: 115, proud: 4, skirt: 0.3, bands: [{ from: 110.5, to: 115, fill: 'gray' }] },
  sit: { shoulder: [34, 72, 14], elbow: [30, 96, 30], hand: [19, 118, 43], hip: [28, 116, 2], knee: [48, 118, 18], ankle: [53, 120, 30], foot: { c: [54, 121, 36], r: [17.5, 12.5, 15] } }, // Low and a little apart, so that the drawstrings hang clear of his forelegs.
  standing: { elbow: [48, 85, 8], hand: [57, 106, 14] }, // Held a little out, so that the short sleeves show against the front.
  legs: { r: [14, 12.5] },
  arms: { fill: 'hood', r: [12, 11.5], tuck: 0.6, zones: [{ from: 0.58, fill: 'fur', grow: 0 }, { from: 0.1, to: 0.61, fill: 'hood', grow: 2.4 }, { from: 0.54, to: 0.61, fill: 'hoodShade', grow: 2.6 }], hand: 'fur' },
  tail: { // On his right, as on both sheets: thick at the root, with a tuft round its point.
    kind: 'slim', fill: 'fur', path: [[0, 3, 0], [-32, 0, -34], [-68, -6, -58], [-97, -22, -62], [-112, -52, -50], [-116, -88, -34]], r: [18, 17, 15, 12, 21, 16, 0.8],
    zones: [{ from: 0.6, fill: 'teal' }],
    tufts: [
      { t: 0.61, to: [-16, -40, 9], r: 13, fill: 'fur', over: true }, // The tail itself, to its point, over the brush.
      { t: 0.86, to: [-20, -26, 0], r: 11, fill: 'teal' }, { t: 0.78, to: [24, -32, 0], r: 13, fill: 'teal' }, { t: 0.66, to: [22, -20, 0], r: 10, fill: 'teal' },
    ],
    plume: { from: 0.7, to: 0.86, rings: 2, n: 5, len: 1, r: 0.9 },
  },
  extras: [
    { on: 'head', name: 'horn', path: [[-32, -58, 26], [-36, -88, 30], [-32, -124, 26]], r: [13, 10, 1], fill: 'cyan' },
    { on: 'body', name: 'cowl', at: [0, 72, -36], r: [31, 20, 14], fill: 'hood' }, // The hood, lying down his back.
    { on: 'body', name: 'collar', step: 7, at: [2, 50, 31], points: [[-15, 0], [15, 0], [0, 17, 1]], thick: 1, fill: 'fur' }, // The open neck of the hoodie.
    // As on the sheet, only the cup on his right shows its ring; two of them turned to us would read as eyes. It is a flat disc, so that it stays a ring in a turn.
    { on: 'body', name: 'cupR', step: 10, at: [-26, 65, 36], r: [11.5, 12, 4], fill: 'white' },
    { on: 'body', name: 'cupL', step: 10, at: [29, 64, 28], r: [7.5, 12, 9], fill: 'white' },
    { on: 'body', name: 'padL', step: 11, at: [24, 64, 31], r: [7.5, 11.5, 8.5], fill: 'hood' },
    { on: 'body', name: 'band', step: 9, path: [[36, 44, 4], [36, 53, 15], [29, 59, 26]], r: 3.6, fill: 'white', pair: true },
  ],
});

// lib/fwiends/characters/tanyuan/tanyuan.js
/*
 * tanyuan, a tan dog with a messy white mop streaked with red, one folded ear, white round his eyes and a red mark on
 * each cheek and across the bridge of his nose, in a hoodie and shorts. Colors are the flat fills of examples/ramen.jpg,
 * helped by bust.jpg; the hoodie, its pale hood, its drawstrings and the pads are from hoodie.jpg, and the shorts from
 * badminton.jpg. His white is one white, as in every picture, deepened a little so that it holds on paper, as the pads
 * are to hold on the white.
 */
PhyFriends.define('tanyuan', {
  palette: {
    fur: '#eab27f', white: '#eae8ee', iris: '#d04a3a', blush: '#f7a496', inner: '#aa7d5c', red: '#c45c4c',
    hoodie: '#698296', rib: '#4b5c6c', hood: '#d9d9da', pad: '#f3bfba', shorts: '#4b4a52',
  },
  eyes: { at: [34, 3], size: [15, 33] },
  mouth: { at: [0, 29] },
  blush: { at: [53, 33], size: [23, 10] }, // Under the cheek mark, which stands out of it.
  marks: [
    // White from the muzzle up round each eye; the tan comes down between them to the nose, and down each temple.
    { half: [[0, 14], [9, 14.5], [18, 20, 1], [19, 4], [22, -10], [34, -19], [47, -11], [52, 2], [52, 16], [60, 27], [76, 30], [92, 25], [108, 30], [110, 44], [92, 56], [56, 61], [28, 62], [0, 62]], fill: 'white' },
    { shape: 'oval', at: [37, -33], size: [21, 12.5], tilt: 6, pair: true, fill: 'white' },
    { points: [[-12, -0.6, 1], [0, -3], [12, -0.6, 1], [0, 0.2]], fill: 'red' }, // Across the bridge of the nose, as in all six pictures.
    { points: [[46, 28, 1], [63, 14, 1], [61, 32, 1]], pair: true, fill: 'red' },
    // The streaks: long jagged strands that lie along the locks, no two alike.
    { on: 'hair', points: [[17, -78, 1], [7, -48, 1], [14, -49, 1], [4, -20, 1], [2, -39, 1], [-5, -38, 1], [2, -72, 1]], fill: 'red' },
    { on: 'hair', points: [[-46, -74, 1], [-60, -50], [-75, -10, 1], [-71, -48]], fill: 'red' },
    { on: 'hair', points: [[54, -70, 1], [66, -47, 1], [70, -52, 1], [76, -26], [73, 2, 1], [68, -30, 1], [62, -34, 1]], fill: 'red' },
    { on: 'hair', turn: -118, points: [[8, -60, 1], [0, -34, 1], [5, -35, 1], [-5, -4, 1], [-7, -28, 1], [-13, -29, 1]], fill: 'red' },
    { on: 'sideL', t: 0.5, turn: 18, points: [[4, -15, 1], [5, -2], [0, 14, 1], [-1, 0]], fill: 'red' },
    { on: 'sideR', t: 0.46, turn: -14, points: [[-4, -16, 1], [-6, -2], [0, 15, 1], [1, 1]], fill: 'red' },
    { on: 'lockL', t: 0.36, turn: 150, points: [[-6, -24, 1], [2, -6], [5, 22, 1], [-4, 4]], fill: 'red' },
    { on: 'lockR', t: 0.62, turn: 215, points: [[6, -20, 1], [5, 0], [-5, 20, 1], [-2, -2]], fill: 'red' },
    { on: 'nape', t: 0.66, turn: 190, points: [[-6, -18, 1], [2, -2], [6, 20, 1], [-3, 4]], fill: 'red' },
    // The pads of his palms (hoodie.jpg, poster.jpg), on the soles, which are what he shows when he sits.
    { on: 'foot', when: 'sit', shape: 'oval', at: [51, 124.5], size: [13, 8], fill: 'pad' },
    ...[[41, 119], [47.5, 114.5], [55.5, 114.5], [62, 119]].map((at) => ({ on: 'foot', when: 'sit', shape: 'oval', at, size: [5, 5.6], fill: 'pad' })),
    // The white underside of the tail, with a ragged edge: two marks, since a mark is straight and the tail is not.
    { on: 'tail', t: 0.42, turn: -90, lift: 4, points: [[-34, -30], [22, -34], [36, -24, 1], [25, -10], [40, 2, 1], [27, 12], [36, 34, 1], [16, 34], [-24, 34], [-38, 20, 1], [-28, 6], [-42, -12, 1]], fill: 'white' },
    { on: 'tail', t: 0.68, turn: -90, lift: 3, points: [[-24, -46], [22, -46], [36, -26, 1], [22, -14], [30, 8, 1], [12, 12], [2, 44, 1], [-12, 18], [-28, 14, 1], [-20, -8], [-36, -20, 1]], fill: 'white' },
    { on: 'leg', t: 0.62, turn: 92, points: [[-15, -7.5, 1], [17, -7.5, 1], [16, 5], [8, 16, 1], [2, 9], [-6, 18, 1], [-12, 6]], fill: 'fur' }, // Tan down the outside, as in badminton.jpg.
    // His white throat where the sides of the hood part, with the tan of his neck beside it, as in bust.jpg and hoodie.jpg.
    { on: 'neck', points: [[-17, 44, 1], [17, 44, 1], [0, 77, 1]], fill: 'white' },
    { on: 'neck', points: [[20, 44, 1], [13, 44, 1], [10, 54], [5, 69, 1], [14, 57]], fill: 'fur' },
    { on: 'neck', points: [[23, 73, 1], [38, 66], [50, 57, 1], [40, 70]], pair: true, fill: 'hoodShade' }, // A fold in it.
    { on: 'hoodDown', turn: 180, points: [[-31, 72, 1], [0, 80], [31, 72, 1], [22, 86], [0, 92], [-22, 86]], fill: 'hoodShade' }, // Its mouth, behind.
  ],
  // His right ear stands, with white fluff in it as in bust.jpg. The left folds over: a broad round dome that rolls forward.
  ears: {
    at: [54, -52], w: 68, face: 14, round: 0.8, fill: 'fur', inner: 'inner', inset: 0.28, fluff: { fill: 'white', to: 0.34 },
    R: { tip: [84, -136] },
    L: { at: [60, -56], tip: [82, -138], w: 58, round: 1, fill: 'furShade', fluff: null, fold: { at: 0.64, drop: 70, out: 20, forward: 26, spread: 1.06, fill: 'fur' } },
  },
  tufts: [
    // Soft white locks at each corner of the jaw, under the hair, as in bust.jpg and ramen.jpg.
    { path: [[66, 18, -6], [90, 21, -12], [108, 35, -18]], r: [18, 14, 1], fill: 'white', pair: true },
    { path: [[52, 34, 4], [72, 45, -2], [88, 59, -8]], r: [18, 11, 1], fill: 'white', pair: true },
  ],
  fur: { head: false, hair: false }, // The mop covers his head; under it are only the white locks of his cheeks.
  // Sharp locks: one long one between the eyes, short ones beside it, and high gaps, in which his white brows show whole.
  hair: {
    fill: 'white', proud: 7, flare: 6,
    hem: { tips: [[-104, 3, -14], [-84, 10, -14], [-62, 12, -58], [-31, -46, -66], [-9, -20, -38], [3, -12, -66], [28, -46, -64], [60, 16, -12], [84, 10, -12], [104, 3, -14]], depth: 22, back: 40 },
  },
  horns: [
    { path: [[24, -84, 0], [28, -106, -2], [30, -126, -6]], r: [11, 9, 1], fill: 'red' }, // Red behind the cowlick, as in hoodie.jpg and bust.jpg.
    { path: [[-34, -78, 0], [-46, -96, 0], [-62, -110, -2]], r: [13, 11, 1], fill: 'white' },
    { path: [[-6, -84, 0], [-12, -102, 2], [-26, -120, 0]], r: [15, 12, 1], fill: 'white' },
    { path: [[14, -84, 0], [18, -108, 0], [11, -136, -4]], r: [15, 12, 1], fill: 'white' },
    { path: [[38, -78, 0], [48, -94, 0], [51, -112, -4]], r: [13, 11, 1], fill: 'white' },
    // Out over each ear's root and down each side.
    { path: [[-70, -50, -4], [-92, -54, -6], [-117, -46, -10]], r: [19, 13, 1], fill: 'white' },
    { name: 'sideR', path: [[-76, -26, -4], [-96, -14, -6], [-110, 12, -10]], r: [18, 12, 1], fill: 'white' },
    { path: [[72, -44, -4], [94, -46, -6], [120, -34, -10]], r: [19, 13, 1], fill: 'white' },
    { name: 'sideL', path: [[78, -20, -4], [96, -6, -6], [107, 22, -10]], r: [18, 12, 1], fill: 'white' },
  ],
  extras: [
    // Locks down the back of the head.
    { on: 'head', name: 'lock', path: [[36, -54, -46], [54, -22, -70], [48, 16, -84]], r: [16, 15, 1], fill: 'white', pair: true },
    { on: 'head', name: 'nape', step: 1, path: [[0, -62, -48], [2, -22, -86], [-4, 26, -96]], r: [17, 18, 1], fill: 'white' },
    { on: 'body', name: 'hoodDown', at: [0, 82, -28], r: [40, 30, 20], fill: 'hood' }, // The hood lies down his back.
    { on: 'body', name: 'string', path: [[8, 82, 38], [11, 94, 45], [13, 108, 47]], r: 2.6, fill: 'white', pair: true }, // Over his sleeves when he sits.
  ],
  // The hood lies round his neck, its two sides meeting in a point under the chin, as in hoodie.jpg.
  neck: { fill: 'hood', hem: { line: [[0, 92, 1], [28, 82], [60, 74], [100, 71], [180, 76]], sym: true }, r: [45, 20, 36], spread: 0.22, flare: 0, proud: 4 },
  body: { fill: 'shorts' }, // Dark shorts under the hoodie, as in badminton.jpg.
  coat: { fill: 'hoodie', hem: 122, skirt: 0, proud: 4, bands: [{ from: 113, to: 122, fill: 'rib' }] },
  // Seated, a foreleg is drawn in under the chest and its shoulder with it, so the shoulder is far out: it ends up at 39.
  sit: { shoulder: [118, 72, 8], hand: [15, 119, 42], knee: [44, 115, 18], ankle: [48, 121, 32], foot: { c: [49, 121, 38], r: [19, 11.5, 16] } },
  standing: { shoulder: [38, 74, 3], elbow: [50, 92, 6], hand: [53, 113, 12] },
  arms: { fill: 'hoodie', r: [13, 14.5], zones: [{ from: 0.7, to: 0.86, fill: 'rib', grow: 1 }, { from: 0.86, fill: 'fur' }] },
  legs: { fill: 'shorts', r: [17.5, 17.5, 13.5, 12], zones: [{ from: 0.46, fill: 'white', grow: 1.2 }] },
  tail: { // White at the root and along its inner side.
    path: [[0, 0, 0], [35, 1, -20], [72, -12, -30], [100, -50, -26], [104, -112, -18]], r: [8, 18, 28, 25, 3],
    fill: 'white', zones: [{ from: 0.34, fill: 'fur', teeth: 4 }],
    tufts: [
      { t: 0.56, to: [46, 0, 0], r: 18, fill: 'fur' }, { t: 0.74, to: [38, -24, 0], r: 16, fill: 'fur' },
    ],
  },
});

// lib/fwiends/characters/alfie/alfie.js
/*
 * Alfie, a coral tabby cat. Colors from the color bar on examples/sheet.jpg, with the round glasses of glasses.png and
 * envelope.png. Only the white is deepened, a little, so that it holds on paper. The white of the face rises round the
 * eyes, so that they show clear inside the lenses. The eyes are brown over gold, as in glasses.png and envelope.png.
 */
PhyFriends.define('alfie', {
  palette: {
    fur: '#fd8666', white: '#f2eceb', iris: '#85450f', glow: '#e7a443', blush: '#fcbec3', red: '#d45739', grey: '#c6c6c8', black: '#2a2a2a',
  },
  eyes: { at: [34, 4], size: [17, 35], low: 'glow', split: 0.12, stroke: 'black' },
  blush: { at: [56, 35], size: [19, 11], tilt: -8 },
  mouth: { at: [0, 27], tongue: 'blush' },
  marks: [
    // The white muzzle: a point between the brows, and cheeks with a jagged edge under their tufts.
    { half: [[0, -42, 1], [5, -27], [13, -18], [24, -18], [36, -21], [49, -17], [59, -7], [68, 1], [83, 3, 1], [75, 9], [81, 15, 1], [73, 20], [76, 27, 1], [69, 34], [61, 39.5], [48, 44.8], [35, 48.2], [18, 50.4], [0, 51.2]], fill: 'white' },
    { turn: 180, half: [[0, 45], [28, 44.5], [38, 45.4], [36, 47], [25, 48.9], [0, 50.6]], fill: 'fur' }, // From behind, no white shows under the chin.
    { shape: 'oval', at: [31, -35.5], size: [18, 12], tilt: 10, pair: true, fill: 'white' },
    // The mark on the forehead, as the sheet takes it apart: a petal that stands above two crescents, and a dot below.
    { shape: 'oval', at: [0, -70], size: [11, 22], fill: 'red' },
    { shape: 'oval', at: [0, -51], size: [10, 10], fill: 'red' },
    { points: [[29, -76, 1], [17, -72], [10.5, -61], [14, -51], [27, -46, 1], [19.5, -60]], pair: true, fill: 'red' },
    // A flick of red on each cheek, by the corner of the eye.
    { shape: 'leaf', at: [73, 16.5], size: [7, 14], tilt: 48, pair: true, fill: 'red' },
    // The glasses: a lens round each eye, a bridge between them and an arm to the side of the head.
    { shape: 'ring', at: [34, 3], size: [52, 52], width: 3.4, lift: 1.5, pair: true, fill: 'black' },
    { shape: 'line', points: [[-8, 0], [-4, -2.4], [0, -3.2], [4, -2.4], [8, 0]], width: 3.4, lift: 1.5, fill: 'black' },
    { shape: 'line', points: [[60, -1], [76, -5], [87, -8]], width: 3.4, lift: 1.5, pair: true, fill: 'black' },
    // The white of the chest and belly, with the grey fringe the sheet gives it wherever it meets the coral.
    { on: 'neck', half: [[0, 40], [29, 46], [33.6, 66], [29, 82, 1], [16, 86], [0, 100, 1]], fill: 'grey' },
    { on: 'neck', half: [[0, 40], [27, 46], [32, 66], [26, 80, 1], [14, 84], [0, 100, 1]], fill: 'white' },
    { on: 'body', half: [[0, 50], [26, 58], [31, 80, 1], [28, 86], [31, 98, 1], [25, 106], [23, 118, 1], [14, 125], [0, 136]], fill: 'grey' },
    { on: 'body', half: [[0, 50], [22, 60], [26, 96], [16, 122], [0, 134]], fill: 'white' },
    // The tabby stripes: bars that slope in from behind over the hips and thighs, and, when Alfie stands, an eye of red below them and two across each arm.
    ...[['sit', 87], ['sit', 104], ['stand', 88], ['stand', 103]].map(([when, y]) => (
      { on: 'body', when, points: [[104, y - 20, 1], [98, y - 9], [74, y + 1], [52, y + 6], [46, y + 4], [49, y], [72, y - 8]], pair: true, fill: 'red' })),
    { on: 'body', when: 'stand', points: [[31, 121, 1], [54, 111], [80, 119, 1], [54, 131]], pair: true, fill: 'red' },
    { on: 'body', when: 'stand', points: [[39, 121, 1], [54, 117.5], [69, 120, 1], [54, 124.5]], pair: true, fill: 'fur' },
    ...[0.36, 0.5].map((t) => ({ on: 'arm', when: 'stand', t, turn: 100, points: [[-14, -1], [0, -3], [15, -1, 1], [0, 2.4]], fill: 'red' })),
    // The pink pads of the soles, and four black claws to a paw. Those of the hands lie along the arm, so that on a raised hand they point away from the wrist.
    { on: 'foot', when: 'sit', points: [[52, 118], [57.6, 120], [61, 124], [58.6, 128.6], [52, 127], [45.4, 128.6], [43, 124], [46.4, 120]], fill: 'blush' },
    ...[[41.4, 118, -35], [48.2, 113.8, -10], [55.8, 113.8, 10], [62.6, 118, 35]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'oval', at: [x, y], size: [5.6, 6.2], tilt, fill: 'blush' })),
    ...[[39.6, 111.8, -45], [47, 107, -15], [57, 107, 15], [64.4, 111.8, 45]].map(([x, y, tilt]) => ({ on: 'foot', when: 'sit', shape: 'drop', at: [x, y], tilt, size: [3.6, 5.6], fill: 'black' })),
    ...[[13, 178.5], [19, 180.5], [25, 180.5], [31, 178.5]].map((at) => ({ on: 'foot', when: 'stand', shape: 'drop', tilt: 180, at, size: [4, 5.6], fill: 'black' })),
    ...[['sit', 11.6], ['stand', 12.6]].flatMap(([when, b]) => [[-7.8, b - 2.6], [-2.7, b], [2.7, b], [7.8, b - 2.6]].map(([x, y]) => ({ on: 'arm', when, t: 1, lift: -3, points: [[x - 1.9, y], [x + 1.9, y], [x + 1.5, y + 3], [x, y + 6, 1], [x - 1.5, y + 3]], fill: 'black' }))),
    // The white underside of the tail, which runs from the rump up its inner side and leaves the tip and the back of it coral.
    ...[[0.4, -19], [0.49, -21], [0.58, -20], [0.67, -14]].map(([t, x]) => (
      { on: 'tail', t, turn: 47, points: [[x + 7, -19], [x - 5, 9, 1], [x + 4, 7], [x + 7, 19], [16, 19], [18, 0], [16, -19]], fill: 'white' })),
  ],
  // A coral rim, a broad ring of red and a white middle, as in envelope.png, with locks of the crown over the inner corner.
  ears: {
    at: [51, -52], tip: [87, -142], w: 80, face: 15, round: 0.8, crisp: 0.25, fill: 'fur', inner: 'red', inset: 0.13,
    fluff: { fill: 'white', inset: 0.46, to: 1, teeth: 0 },
    tufts: [{ t: 0.26, x: -0.76, to: [9, -25], r: 10 }, { t: 0.08, x: -0.6, to: [22, -19], r: 12 }],
  },
  tufts: [
    // The forelock, swept to Alfie's left.
    { path: [[-20, -66, 6], [-24, -88, 8], [-14, -108, 8]], r: [17, 12, 1] },
    { path: [[-2, -66, 10], [4, -98, 12], [26, -121, 10]], r: [23, 16, 1] },
    { path: [[16, -66, 14], [34, -86, 16], [55, -94, 16]], r: [17, 12, 1] },
    // The cheeks, as in glasses.png: two bold coral locks at the temple, and under the arm of the glasses two of the white,
    // each over a coral one, so that the white ends on fur and none of it shows from behind.
    { path: [[64, -26, -8], [88, -26, -14], [108, -19, -20]], r: [19, 12, 1], pair: true },
    { path: [[66, -6, -12], [90, -2, -18], [112, 9, -24]], r: [20, 13, 1], pair: true },
    { path: [[60, 15, -20], [84, 21, -26], [107, 32, -32]], r: [21, 14, 1], pair: true },
    { path: [[50, 26, -20], [70, 35, -26], [90, 45, -32]], r: [18, 12, 1], pair: true },
    { path: [[62, 12, 4], [82, 15, -8], [100, 23, -20]], r: [16, 10.5, 1], pair: true, fill: 'white' },
    { path: [[56, 26, 2], [72, 32, -10], [87, 41, -22]], r: [14, 9, 1], pair: true, fill: 'white' },
  ],
  fur: { body: false },
  neck: { fill: 'fur', hem: { n: 7, front: 84, back: 76, depth: 10 }, r: [46, 21, 36], flare: 0 },
  body: { fill: 'fur', build: [1.04, 1, 1.05], belly: 0.04 },
  arms: { zones: [{ from: 0.56, fill: 'grey', teeth: 3, bite: 0.4 }, { from: 0.68, fill: 'white', teeth: 3, bite: 0.4 }] },
  legs: { zones: [{ from: 0.64, fill: 'red', teeth: 3 }, { from: 0.8, to: 0.99, fill: 'grey', teeth: 3, bite: 0.25 }], foot: 'white' },
  // Seated, a foreleg is drawn in under the chest and its shoulder with it, so the shoulder is far out: it ends up at 41, and raised arms start at the sides.
  sit: { shoulder: [125, 76, 6], elbow: [26, 92, 32], hand: [16, 116, 42], knee: [45, 109, 20], ankle: [51, 115, 34], foot: { c: [52, 117, 42], r: [18, 16, 14] } },
  standing: { shoulder: [44, 72, 4], elbow: [49, 91, 8], hand: [51, 112, 14] },
  // It rises behind the right hip (the viewer's left), as in glasses.png and envelope.png, and well back, so that it sweeps behind Alfie in profile, as on the sheet.
  tail: {
    path: [[0, 0, 0], [-38, 3, -28], [-74, -8, -50], [-93, -44, -58], [-92, -86, -54], [-104, -128, -44]], r: [9, 23, 33, 32, 21, 1],
    plume: { from: 0.34, to: 0.86, rings: 5, n: 5, len: 1.15, r: 0.95 },
  },
});

// lib/fwiends/characters/teni/teni.js
/*
 * Teni, a glaceon with a cyan bob. Color standard: examples/keychain.jpg; the ruff and the cheek fur from
 * headshot.jpeg and the tail also from skeb.png. Teni stays bare: the hoodie of the keychain is left out.
 * The fur is a step richer than the keychain's, to hold on paper. As there, the diamonds (side locks, tail) and the
 * socks are the dark teal of its lit side, the hands are navy, and the bob is blue on its inner side.
 */
PhyFriends.define('teni', {
  palette: {
    fur: '#b9e3e2', hair: '#34b6d0', iris: '#0f6076', blush: '#f8b3b9',
    glow: '#08ebc9', teal: '#057291', navy: '#1f5f86', under: '#5b8fbb',
  },
  fur: { head: false, hair: false, body: false }, // A smooth coat: what stands out is the locks of his bob, the ruff and the points of his cheeks.
  eyes: { at: [33, 5], size: [15, 33], low: 'glow', split: 0.24 },
  blush: { at: [50, 29], size: [21, 12] },
  marks: [
    // The partings from the notches of the fringe to the crown, which make the middle lock a glaceon's cap.
    { on: 'hair', points: [[43, -46, 1], [47.5, -58], [37, -71], [8, -83, 1], [34.5, -69.5], [45, -57]], fill: 'hairShade', pair: true },
    // The round brows of the keychain, half on the fringe and half past its edge: dots of the blue that it draws them in.
    { on: 'hair', shape: 'oval', at: [27, -32], size: [15, 12.5], fill: 'underShade', pair: true },
    // Behind, where the locks of the bob part, up from the gaps of its hem.
    ...[[108, 24, 40, 5], [134, 22, 48, 4], [158, 20, 44, 2], [202, 20, 44, -2], [226, 22, 48, -4], [252, 24, 40, -5]].map(([turn, y, long, tilt]) => ({ on: 'hair', shape: 'leaf', turn, at: [0, y], size: [3.4, long], tilt, fill: 'hairShade' })),
  ],
  // Tall kites with straight sides, and a cyan one inside that stops short of the hair.
  ears: {
    at: [52, -54], tip: [95, -157], w: 104, face: 14, crisp: 1, round: 0.2, waist: 0.55,
    fill: 'fur', inner: 'hair', inset: 0.32, fluff: { fill: 'fur', inset: 0.2, to: 0.14, teeth: 2 },
  },
  // The fur at the corners of the jaw, in front of the bob.
  tufts: [
    { path: [[56, 12, 26], [66, 19, 18], [77, 27, 9]], r: [12, 8, 1.2], pair: true },
    { path: [[52, 24, 24], [62, 32, 16], [72, 42, 7]], r: [12, 8, 1.2], pair: true },
    { path: [[42, 31, 20], [51, 40, 12], [57, 49, 4]], r: [11, 7, 1.2], pair: true },
  ],
  // The fringe comes to a point between the eyes, rises to a notch above each and falls to one more beside it, over
  // the side lock. Behind, the bob reaches the nape; its inner side is blue (the shade of its trim, which has no width).
  hair: {
    fill: 'hair', trim: { fill: 'under', width: 0 }, proud: 7, skirt: 0.7, spread: 0.16,
    hem: { sym: true, line: [[0, -3, 1], [15, -22], [31, -47, 1], [44, -26], [54, -4], [64, 15, 1], [75, 6, 1], [83, 18], [89, 33], [95, 46], [103, 56, 1], [114, 52, 1], [126, 55, 1], [137, 49, 1], [148, 53, 1], [159, 46, 1], [170, 50, 1], [180, 45, 1]] },
  },
  horns: [
    // The bob turns out at the sides, just below the height of the eyes.
    { path: [[80, -32, -10], [88, -9, -11], [98, 8, -12], [113, 25, -13]], r: [12, 10, 7, 1], fill: 'hair', pair: true },
    // The middle lock comes to a peak on the crown, before the curl.
    { path: [[3, -64, 10], [3, -80, 10], [3, -98, 10]], r: [26, 16, 1.2], fill: 'hair', key: 109 },
    // The curl on the crown, in two lengths so that it is round, and dark on the inside of its end.
    { path: [[-9, -72, 2], [-19, -98, 2], [-14, -125, 3], [5, -140, 5], [24, -133, 7]], r: [8, 9, 9.8, 10, 9], fill: 'hair' },
    { path: [[-14, -125, 3], [5, -140, 5], [24, -133, 7], [31, -117, 8], [20, -106, 8], [3, -111, 8]], r: [9, 10, 9.8, 9, 6.4, 0.8], fill: 'hair', zones: [{ from: 0.7, fill: 'underShade' }] },
  ],
  extras: [
    // The side locks, which come out from under the fringe beside the eyes and widen into the diamonds they end in.
    { on: 'head', path: [[75, -28, 10], [84, 8, 15], [89, 48, 17], [89, 94, 16]], r: [7, 8.4, 9.4, 10.2, 11, 12, 13.2, 14.6, 16, 17.2, 14.2, 10.6, 7, 3.6, 0.6], fill: 'hair', pair: true, step: -7, zones: [{ from: 0.643, fill: 'teal', teeth: 1, bite: 1.3 }] },
  ],
  neck: {
    fill: 'fur', r: [38, 20, 33], flare: 0, spread: 0.16,
    hem: { sym: true, line: [[0, 98, 1], [12, 85], [25, 89, 1], [37, 78], [49, 85, 1], [62, 74], [76, 82, 1], [91, 72], [106, 81, 1], [122, 72], [137, 81, 1], [152, 73], [166, 82, 1], [180, 75]] },
    coat: [{ y: 60, n: 4, len: 13, r: 9, from: 52, down: 0.6, back: 0 }, { y: 71, n: 4, len: 12, r: 9, from: 62, down: 0.9, back: 0 }],
  },
  arms: { zones: [{ from: 0.7, fill: 'navy', teeth: 1, bite: 0.8, grow: 1 }] },
  legs: { zones: [{ from: 0.6, fill: 'teal', teeth: 1, bite: 0.8, grow: 1 }] },
  sit: { hand: [15, 118, 42], hip: [38, 110, 4], knee: [47, 106, 21], ankle: [51, 117, 32], foot: { c: [52, 117, 40], r: [19, 16, 15] } },
  tail: {
    path: [[0, 0, 0], [46, 10, -12], [96, 4, -10], [123, -26, -2], [130, -64, 4], [126, -106, 8]],
    r: [9, 9.4, 9.8, 10.4, 11, 11.8, 12.6, 13.4, 14.2, 15, 15.9, 13.4, 9.6, 5, 0.6], zones: [{ from: 0.714, fill: 'teal', teeth: 1, bite: 1.3, grow: 3 }],
  },
});

// lib/fwiends/characters/whitedeer/whitedeer.js
/*
 * WhiteDeer, an ocean deer. Color standard: the flat fills of examples/IMG_8961.PNG, with the pale blues
 * deepened by one small step together so that they hold on paper.
 * Owner's wish: he wears the white sailor suit and the sailor hat with its gold anchor; no paintbrush.
 */
PhyFriends.define('whitedeer', {
  palette: {
    fur: '#c0e2f8', white: '#edf0f5', iris: '#48b5f6', blush: '#f9c2c8', pad: '#f4bcbb',
    glow: '#7ee3fb', antler: '#3d8af7', inner: '#88cef8', paw: '#82c4f5', spot: '#9fd0f8', cleft: '#6390ba',
    navy: '#345baa', scarf: '#122d6c', gold: '#e3c043',
  },
  eyes: { at: [34, 6], size: [15, 34], fill: 'iris', low: 'glow', split: 0.1 },
  blush: { at: [52, 28], size: [21, 12], tilt: 6 },
  mouth: { at: [0, 33], ink: 'navy' },
  // His outline is smooth, as on the sheet, even at the nape; only the two leaves of fur at each cheek stand out from it.
  fur: { head: false },
  marks: [
    // The white face, parted by a blaze of fur that narrows to a blunt end over the snout, with two points of fur at each cheek.
    { half: [[0, 17], [5, 15], [8.5, 3], [14, -20], [26, -40], [46, -38], [61, -20], [66, -5], [78, 3, 1], [64, 13], [74, 27, 1], [63, 33], [50, 47], [0, 55]], fill: 'white' },
    { shape: 'oval', at: [38, -40], size: [30, 17], tilt: -14, fill: 'spot' }, // The spot of his left brow; the fringe hides the right one's place.
    // The pink pads of his palms, the thumb's on the inside, and the gray cleft towards the outside of each hoof.
    ...[['sit', 24, 114], ['stand', 46, 108]].flatMap(([when, x, y]) => [
      { at: [x + 1, y + 5.5], size: [11.5, 8.5] }, { at: [x - 8.4, y + 2.5], size: [4.2, 5.5], tilt: 14 },
      { at: [x - 5.4, y - 4.2], size: [4.8, 5.6] }, { at: [x + 1.6, y - 5.6], size: [4.8, 5.6] }, { at: [x + 8.4, y - 3], size: [4.6, 5.6] },
    ].map((pad) => ({ on: 'hand', when, shape: 'oval', fill: 'pad', ...pad }))),
    { on: 'foot', when: 'sit', shape: 'drop', at: [60, 124], size: [6.5, 16], fill: 'cleft' },
    { on: 'foot', when: 'stand', shape: 'drop', at: [27, 179], size: [6.5, 14], fill: 'cleft' },
    // Seated, his foot below the hem of the shirt is in the navy too.
    { on: 'body', when: 'sit', half: [[0, 112], [66, 110], [66, 146], [0, 156]], fill: 'navy' },
    // The hat's ribbon: two long, narrow, forked ends that fall from its left past his cheek.
    { on: 'side', turn: 64, points: [[-12, -66, 1], [-14.5, -34], [-11, 0], [-3, 26], [3, 46, 1], [-6, 37.5, 1], [-13.5, 48, 1], [-12.5, 26], [-19, 0], [-22, -34], [-19, -66, 1]], fill: 'scarf' },
    { on: 'side', turn: 64, points: [[-8, -66, 1], [5, -38], [16, -8], [23, 16], [27, 36, 1], [18, 28.5, 1], [10.5, 40, 1], [13.5, 17], [7.5, -8], [-3, -38], [-15, -66, 1]], fill: 'scarf' },
    // The white of his chest, low in the V of the collar.
    { on: 'neck', points: [[-16, 65, 1], [0, 62], [16, 65, 1], [0, 79, 1]], fill: 'white' },
    // The anchor, small and to his right on the hat.
    { on: 'badge', shape: 'oval', at: [-27, -99], size: [7.6, 7.6], fill: 'gold' },
    { on: 'badge', shape: 'oval', at: [-27, -99], size: [3.2, 3.2], fill: 'white' },
    { on: 'badge', at: [-27, -87.5], half: [[0, -8], [1.5, -7.6, 1], [1.5, -4.8, 1], [5.4, -4.8, 1], [5.4, -2, 1], [1.5, -2, 1], [1.5, 7, 1], [5.4, 5.2], [7, 1.2, 1], [10.6, 3.2, 1], [8.4, 7.6], [4.6, 10.2], [0, 11]], fill: 'gold' },
  ],
  // Broad leaves, narrow at the root, whose points turn up, with two small locks at the root of his left one.
  ears: {
    at: [64, -42], tip: [121, -112], w: 82, face: 10, round: 0.7, waist: 0.5, crisp: 0.3, bend: -0.06, fill: 'fur', inner: 'inner', inset: 0.28,
    L: { tufts: [{ t: 0.38, x: -0.5, to: [21, -1, -6], r: 5.5 }, { t: 0.26, x: -0.4, to: [20, 4, -6], r: 5.5 }] },
  },
  // Two broad leaves of fur at each cheek.
  tufts: [
    { path: [[66, 1, -8], [84, 0, -9], [98, -3, -11], [112, -9, -13]], r: [16, 15, 11, 1.5], pair: true },
    { path: [[62, 25, -8], [79, 29, -9], [93, 34, -11], [107, 41, -13]], r: [15, 14, 10, 1.5], pair: true },
  ],
  // Each antler is a stout beam with a tine low on its outside and a fork on its inside at the top, all from one root. The root stands on the
  // cloth of the hat, which is tipped, so that nothing jumps when the antler passes from behind the hat to before it.
  horns: [[1, -112], [-1, -102]].flatMap(([side, y]) => [
    { path: [[34, y, -6], [43, -121, -6], [52, -137, -7], [48, -157, -7]], r: [8, 11, 10, 9] },
    { path: [[34, y, -6], [47, -119, -7], [65, -126, -10], [77, -141, -13]], r: [8, 10.5, 9, 7.5] },
    { path: [[34, y, -6], [43, -121, -6], [36, -133, -1], [23, -143, 4]], r: [8, 10.5, 9, 7.5] },
  ].map(({ path, r }) => ({ path: path.map(([x, ...rest]) => [x * side, ...rest]), r, fill: 'antler' }))),
  // The sailor collar, open in a V over his chest and square on his back.
  // Its ball is as tall as the collar is long, or the stripe would break where it goes round the side.
  neck: {
    fill: 'navy', r: [40, 40, 34], top: 36,
    hem: { line: [[0, 95, 1], [42, 77], [95, 73], [130, 92, 1], [180, 94]], sym: true },
    bands: [
      { from: 36, to: { line: [[0, 80, 1], [34, 58], [90, 40], [180, 40]], sym: true }, fill: 'fur' }, // The neck, bare in the V.
      { from: { line: [[0, 86, 1], [42, 69], [95, 65], [128, 84, 1], [180, 86]], sym: true }, to: { line: [[0, 89.5, 1], [42, 72], [95, 68], [129, 88, 1], [180, 90]], sym: true }, fill: 'white' },
    ],
  },
  body: { fill: 'fur' },
  // The long shirt, with a navy stripe over its navy hem. The hem ends above the foot of the body (131.5), or its edge is
  // lost from the side; the body's own navy goes on below it.
  coat: {
    fill: 'white', proud: 5, skirt: 0.62, hem: 131,
    bands: [{ from: 114.5, to: 117.5, fill: 'navy' }, { from: 121, to: 131, fill: 'navy' }],
  },
  arms: { fill: 'white', r: [12.5, 13, 12.5], zones: [{ from: 0.4, to: 0.6, fill: 'navy', grow: 1.5 }, { from: 0.46, to: 0.51, fill: 'white', grow: 1.7 }, { from: 0.6, fill: 'fur' }, { from: 0.86, fill: 'paw' }] },
  // A tucked foreleg draws its shoulder in by four fifths, so it is set far out, to leave the collar clear when he waves.
  sit: { shoulder: [62, 75, 6], elbow: [29, 90, 30], hand: [24, 114, 46], knee: [44, 110, 22], ankle: [51, 114, 36], foot: { c: [55, 116, 42], r: [18, 16, 14] } },
  legs: { zones: [{ from: 0.72, fill: 'paw' }] },
  // A deer's short flag, which curls up clear of his left hip: pale blue along the top to its point, and white below, in locks that reach up into the blue.
  tail: {
    fill: 'fur', plume: false, path: [[0, 0, 0], [24, 6, -12], [48, 0, -16], [62, -26, -14], [56, -62, -8]], r: [9, 17, 19, 14, 2],
    tufts: [{ t: 0.2, to: [38, 6, 2], r: 13 }, { t: 0.38, to: [37, -14, 3], r: 14 }, { t: 0.6, to: [21, -34, 3], r: 11.5 }].map((lock) => ({ ...lock, fill: 'white', over: true })),
  },
  extras: [
    // The fringe: one broad lock that sweeps from the hat over his right brow to the top of the blaze, and one beside his right eye.
    { on: 'head', name: 'fringe', wrap: 'head', key: 106.2, proud: 2.5, skirt: 0, fill: 'fur',
      hem: { line: [[-92, -74, 1], [-76, -40], [-59, -10, 1], [-47, -27], [-36, -35, 1], [-22, -23], [-9, -15], [5, -12, 1], [3, -27], [-5, -46], [-21, -74, 1], [90, -74], [180, -74]] } },
    // The hat: a dome of cloth laid over a ball that is not drawn, with a ribbon round its foot; the anchor is on the ball. Its foot is at
    // the ball's widest, so that seen from below no far side of it shows round his face.
    { on: 'head', name: 'dome', at: [-2, -57, -2], r: [74, 59, 69], tilt: -10 },
    { on: 'head', name: 'hat', wrap: 'dome', proud: 0, key: 106.4, fill: 'white', hem: { line: [[-90, -55], [0, -63], [90, -51], [180, -56]] },
      bands: [{ from: { line: [[-90, -62], [0, -70], [90, -58], [180, -63]] }, to: { line: [[-90, -55], [0, -63], [90, -51], [180, -56]] }, fill: 'scarf' }] },
    { on: 'head', shape: 'oval', at: [-2, -64, -2], size: [146, 136], face: -10, lean: 90, thick: 1, key: 93, fill: 'whiteShade' }, // Its hollow, seen from below, which hides the antlers' roots.
    { on: 'head', name: 'badge', at: [-2, -57, -2], r: [74, 59, 69], tilt: -10, key: 106.5 },
    // What the ribbon's ends lie on: a ball just round the head, not drawn, so that they follow its side in a turn.
    { on: 'head', name: 'side', at: [0, -12, 0], r: [89, 100, 74], key: 106.6 },
    // The neckerchief: a knot at the collar's point, and a short and a long end, which the forepaws cover when he sits.
    { on: 'body', path: [[0, 94, 43], [-6, 107, 47], [-9, 123, 45]], r: [4, 7.5, 0.8], fill: 'scarf', step: -13 },
    { on: 'body', path: [[0, 94, 43], [13, 104, 47], [31, 117, 42]], r: [4, 7.5, 0.8], fill: 'scarf', step: -13 },
    { on: 'body', at: [0, 93, 44], r: [6.5, 6.5, 5], fill: 'scarf', step: -12 },
  ],
});

// lib/fwiends/characters/jiaoyue/jiaoyue.js
/*
 * jiaoyue, a lavender dog with a white face and chest, gray brow dots and a big purple tail with a white end. Color
 * standard: examples/PENUP_20261001_192151.png; the brown of the closed eyes and the gray of the toes are from
 * examples/work_9.png. The pale lavender, blue and gray are one small step deeper than the pictures', so that they hold
 * on paper; the ears stay darker than the head, and the white stays a plain one beside the lavender.
 * Owner's and phy's wish: the beaded clip on the left ear is left out.
 */
PhyFriends.define('jiaoyue', {
  palette: {
    fur: '#dad3f1', white: '#f0eff4', iris: '#8ad6f2', blush: '#f9bed1', ear: '#c9baf0', glow: '#e1d6ff',
    inner: '#b7a3f5', purple: '#9688c6', brow: '#b4b3b8', toe: '#aaa5af', lash: '#3f3038', arc: '#5a3336', tongue: '#ff4360',
  },
  // Slimmer than the house's, so that the cheeks' points come no further out than in the pictures.
  head: { r: [83, 66, 69] },
  eyes: { at: [33, 4], size: [16, 35], fill: 'lash', low: 'iris', split: -0.3, stroke: 'arc' },
  blush: { at: [50, 27], size: [19, 11.5] }, // The pictures draw none; phy's approved drawing gives this soft pink.
  mouth: { at: [0, 30], tongue: 'tongue' },
  marks: [
    // The lavender comes down between the eyes to a low white muzzle, and meets the white at the lashes. The white ends
    // on the cheek in points of fur, inside the lavender ones, as in the seated picture.
    { half: [[0, 8], [8, 10], [14, 13], [20, 6], [25, -5], [34, -10], [45, -6], [55, 2], [67, 6], [80, 9, 1], [74, 16], [69, 21], [77, 28, 1], [69, 30.5], [62, 32], [64, 36.5, 1], [53, 38.5], [34, 44.8], [0, 50.2]], fill: 'white' },
    { shape: 'oval', at: [36, -28.5], size: [12.8, 10.6], tilt: -32, fill: 'brow', pair: true },
    // The toes, two short strokes on each paw, as both pictures draw them.
    ...[['hand', 13], ['hand', 24], ['foot', 48], ['foot', 58]].map(([on, x]) => ({ on, when: 'sit', shape: 'line', points: [[x, 120.5], [x - 0.7, 124.5], [x, 129]], width: 2.1, fill: 'toe' })),
    ...[['hand', 45, 114, 121], ['hand', 55, 114, 121], ['foot', 17.5, 176, 184], ['foot', 26.5, 176, 184]].map(([on, x, top, end]) => ({ on, when: 'stand', shape: 'line', points: [[x, top], [x, end]], width: 2.1, fill: 'toe' })),
    { on: 'neck', half: [[0, 46], [32, 46], [40, 55], [42, 64, 1], [35, 67], [38, 80, 1], [29, 79], [24, 92, 1], [13, 87], [0, 103, 1]], fill: 'white' },
  ],
  // Broad at the root and round at the tip; inside, a pale band and then violet fur, with locks of the ear's own across it from the side of the crown, as in work_9.png.
  ears: { at: [49, -48], tip: [90, -142], w: 84, face: 18, round: 0.74, fill: 'ear', inner: 'glow', inset: 0.26, fluff: { fill: 'inner', inset: 0.42, to: 0.6, teeth: 1 },
    tufts: [{ t: 0.42, x: -0.62, to: [19, 1], r: 8 }, { t: 0.24, x: -0.62, to: [25, 5], r: 10 }] },
  tufts: [
    // The crest: locks one behind another, all swept to the viewer's right, the first the tallest.
    { path: [[-22, -56, 14], [-18, -86, 16], [1, -114, 8]], r: [27, 17, 1] },
    { path: [[7, -58, 2], [14, -84, 2], [32, -108, -6]], r: [25, 15.5, 1] },
    { path: [[29, -54, -10], [39, -76, -12], [57, -94, -20]], r: [21, 12.5, 1] },
    // Two lavender points stand out from each cheek with a small one under them, and the white ends in two of its own in front.
    { path: [[56, -18, -14], [79, -16, -18], [100, -7, -22]], r: [23, 15, 1], pair: true },
    { path: [[56, 8, -16], [79, 15, -20], [100, 29, -24]], r: [23, 15, 1], pair: true },
    { path: [[44, 26, -16], [62, 35, -20], [79, 48, -24]], r: [17, 11, 1], pair: true },
    { path: [[54, 15, 24], [69, 16, 12], [84, 20, -2]], r: [13, 8.5, 1], pair: true, fill: 'white' },
    { path: [[44, 31, 24], [58, 36, 12], [71, 44, 0]], r: [13, 8.5, 1], pair: true, fill: 'white' },
  ],
  // The ruff is lavender round the back and sides, with the white bib in front that ends in a point, as in the seated picture.
  neck: { fill: 'fur', flare: 1, spread: 0.14, skirt: 0.8, hem: { tips: [[0, 102], [32, 95], [64, 94], [98, 90], [138, 88]], sym: true, depth: 11, back: 88 }, c: [0, 58, -3], r: [49, 20, 32],
    coat: [{ y: 62, n: 5, len: 14, r: 10, from: 52, down: 0.6, back: 0 }, { y: 76, n: 5, len: 14, r: 10, from: 52, down: 0.9, back: 0 }] },
  // The forelegs stand side by side in front, between the hind feet, on the bigger paws.
  sit: { shoulder: [140, 72, -6], elbow: [26, 92, 28], hand: [18.5, 119, 42], knee: [44, 112, 18], ankle: [50, 117, 30], foot: { c: [54, 118.5, 31], r: [18, 13, 16] } },
  standing: { shoulder: [47, 70, 4], elbow: [50, 90, 8], hand: [50, 110, 14] },
  body: { build: [1.08, 1, 1.05] },
  arms: { r: [8.5, 15], paw: [16.2, 12.8, 15.4], zones: [{ from: 0.72, fill: 'white' }] },
  legs: { foot: 'white', zones: [{ from: 0.78, fill: 'white' }] },
  // It rises behind the right hip (the viewer's left), as in both pictures.
  tail: {
    fill: 'purple', path: [[0, 0, 0], [-42, 3, -18], [-85, -8, -32], [-107, -46, -30], [-113, -94, -24], [-116, -144, -14]], r: [10, 23, 32, 32, 21, 1],
    zones: [{ from: 0.6, fill: 'white', teeth: 3, grow: 3 }], plume: { from: 0.66, to: 0.9, rings: 3, n: 5 },
    tufts: [{ t: 0.25, to: [-40, 17, 0], r: 15 }, { t: 0.36, to: [-42, 12, 0], r: 17 }, { t: 0.72, to: [28, -34, 4], r: 14, fill: 'white' }, { t: 0.78, to: [-25, -30, 0], r: 12, fill: 'white' }],
  },
});

// lib/fwiends/characters/claude/claude.js
/*
 * Claude, the block mascot of Claude Code, as it stands on the welcome screen: one unit of the glyphs is 16 here and
 * two of them tall. A body of 13 by 8, two tall eyes, a stub of an arm on either side that it raises, four short legs.
 * The legs stand two before and two behind, so that it has something to stand on from the side. On its third hi, where
 * the others go shy, it gets out its laptop and types.
 */
PhyFriends.define('claude', {
  kind: 'block',
  ground: 133,
  palette: { fur: '#d77757', iris: '#29231c', blush: '#ee8e8e', laptop: '#888888' },
  boxes: [
    { at: [0, 37, 0], size: [208, 128, 104] },
    ...[-1, 1].map((side) => ({ at: [side * 116, 53, 0], size: [40, 32, 36], arm: true })),
    ...[[-94, -28], [-62, 28], [62, 28], [94, -28]].map(([x, z]) => ({ at: [x, 114, z], size: [17, 38, 24] })),
  ],
  eyes: { at: [64, 21], size: [16, 32] },
  blush: { at: [86, 53], size: [24, 14] },
  laptop: { width: 84, near: 60, far: 108, fill: 'laptop' }, // Clear of the belly, whose front is at 52.
});

// lib/fwiends/props.js
/*
 * Props: the things that stand beside a friend. A prop is a friend with no body and no face, its ground at 0, so the
 * same solids, shade and pencil draw it: PhyFriends.figure('cake'), or an actor of a scene (src/scene.js).
 *
 * A page that wants them loads this file after load.js. Light is a pale shape, never a glow (STYLE.md §4).
 */
(function (PF) {
  'use strict';
  const prop = (id, spec) => PF.define(id, { ground: 0, body: null, eyes: null, blush: null, ...spec });
  const on = 'head';
  const plate = (fill, key, points, more) => ({ on, at: [0, 0, 0], points, fill, key, thick: 2, ...more });
  const stick = (fill, key, path, r) => ({ on, path, r, fill, key });
  const candle = (x, y, key) => [
    stick('wick', key, [[x, y, 0], [x, y - 6, 0]], [0.8, 0.8]), stick('wax', key + 1, [[x, y + 24, 0], [x, y + 2, 0]], [3.2, 3.2]),
    stick('flame', key + 2, [[x, y - 7, 0], [x + 0.5, y - 18, 0]], [4.2, 0.8]),
  ];

  prop('balloon', {
    palette: { fur: '#e7868d', string: '#6d6a63' },
    head: { c: [0, -194, 0], r: [34, 41, 34], cheeks: 0, muzzle: 0 },
    extras: [stick('string', 80, [[0, -150, 0], [3, -125, 0], [-3, -85, 0], [4, -40, 0], [0, 0, 0]], [0.8, 0.8]), stick('fur', 90, [[0, -158, 0], [0, -149, 0]], [2, 5])],
  });

  prop('lantern', { // It hangs by its ring, which is at 0.
    palette: { fur: '#fbe3a0', frame: '#6b5a48', flame: '#f3b44a' }, head: { c: [0, 33, 0], r: [15, 17, 15], cheeks: 0, muzzle: 0 },
    extras: [
      { on, at: [0, 35, 14], r: [5, 9, 3], fill: 'flame', key: 117 },
      stick('frame', 118, [[-11, 15, 0], [0, 14, 0], [11, 15, 0]], [3.2, 4.4, 3.2]), stick('frame', 118, [[-12, 50, 0], [0, 51, 0], [12, 50, 0]], [3.4, 4.6, 3.4]),
      stick('frame', 119, [[-9, 13, 0], [-6, 3, 0], [0, 0, 0], [6, 3, 0], [9, 13, 0]], [1.5, 1.5, 1.8, 1.5, 1.5]),
    ],
  });

  /** The lantern as somebody holds it (`holds`, in paint.js and sprite.js), and where the arm that carries it is. */
  PF.lantern = { friend: 'lantern', pin: [0, 0, 0], size: 1.2, on: ['friend', 'handL'], arm: { to: [82, 52, 48], k: 1 } };

  /** A balloon to hold: the end of its string is at 0, and the string, `long` units of it, hangs in a wave of `slack` units or is pulled straight. */
  PF.balloon = ({ fill = '#e58a72', long = 94, slack = 0 } = {}) => ({
    palette: { fur: fill, string: '#6b6470' }, body: null, eyes: null, blush: null, ground: 0, head: { c: [0, -long - 54, 0], r: [44, 51, 44], cheeks: 0, muzzle: 0 },
    extras: [stick('fur', 90, [[0, -long - 9, 0], [0, -long - 1, 0]], [3, 7]), stick('string', 80, [0, 1, 2, 3, 4].map((i) => [slack * [0, 1, -1, 0.7, 0][i], (-long * (4 - i)) / 4, 0]), [1.5, 1.5])],
  });

  prop('cake', { // Two layers with jam between, cream poured over the top, three candles.
    palette: { sponge: '#e5cda4', jam: '#cf9d95', cream: '#ece0ca', berry: '#c4847e', wax: '#a9bcd4', flame: '#f7d98c', wick: '#3d3c39' },
    head: { c: [0, -46, 0], r: [51, 11, 51], cheeks: 0, muzzle: 0, fill: 'cream' },
    tufts: [[-40, 8], [-24, 15], [-7, 11], [11, 17], [27, 10], [41, 7]].map(([x, long]) => ({ path: [[x, -44, 30], [x, -40 + long, 30]], r: [8, 4.5] })),
    extras: [
      plate('sponge', 60, [[-50, -46, 1], [50, -46, 1], [50, -7, 1], [30, -2], [0, 0], [-30, -2], [-50, -7, 1]]),
      plate('jam', 61, [[-50, -27, 1], [-25, -23], [0, -22], [25, -23], [50, -27, 1], [50, -20, 1], [25, -16], [0, -15], [-25, -16], [-50, -20, 1]], { thick: 0.5 }),
      ...[-38, 38].map((x) => ({ on, at: [x, -53, 0], r: [4.6, 4.6, 4.6], fill: 'berry', key: 117 })),
      ...candle(-22, -74, 118), ...candle(0, -78, 118), ...candle(22, -74, 118),
    ],
  });

  prop('cup', { // Glazed at the lip, with its handle to its own right.
    kind: 'block', palette: { clay: '#e58a63', glaze: '#f3e3cc', tea: '#8a4b2d' },
    boxes: [
      { path: [[14, -28, 0], [27, -27, 0], [30, -17, 0], [25, -9, 0], [14, -8, 0]], r: 3.4, fill: 'clay' },
      { at: [0, -17, 0], size: [33, 34, 33], axis: 1, soft: 1, fill: 'clay' },
      { at: [0, -32, 0], size: [35, 8, 35], axis: 1, soft: 1, fill: 'glaze', marks: [{ side: -1, shape: 'oval', size: [27, 27], fill: 'tea' }] },
    ],
  });

  /** A cup, or whatever else is hot, with two wisps over it at a time, `high` units of them. */
  PF.steaming = ({ palette, boxes, ...spec }, t, high = 34) => ({
    ...spec, palette: { ...palette, steam: '#b5aea6' },
    boxes: high < 4 ? boxes : [...boxes, ...[-6, 6].map((x) => ({ path: [0, 1, 2, 3, 4].map((i) => [x + 3.4 * Math.sin(i * 1.7 - t * 2.4 + x), -42 - (high * i) / 4, 3 * Math.cos(i * 1.4 - t * 2 + x)]), r: 1.5, fill: 'steam' }))],
  });

  prop('stool', {
    kind: 'block', palette: { wood: '#dcbf94' },
    boxes: [
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({ path: [[x * 22, -44, z * 20], [x * 29, -3, z * 26]], r: 3.6, fill: z > 0 ? 'wood' : 'woodShade' })),
      { at: [0, -46, 0], size: [78, 8, 70], axis: 1, soft: 1, fill: 'wood' },
    ],
  });

  prop('desk', { // A low one, for whoever sits on the floor: its top is 50 up. A sheet of paper lies on it, in the light of a lamp to its left.
    kind: 'block', palette: { wood: '#dcbf94', light: '#f1dfae', page: '#fbf9f3', ink: '#97938a' },
    boxes: [
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({ path: [[x * 118, -37, z * 38], [x * 124, -5, z * 43]], r: 5, fill: 'woodShade' })),
      { at: [0, -46, 0], size: [276, 8, 104], axis: 1, fill: 'wood', marks: [
        { side: -1, shape: 'oval', at: [92, 0], size: [84, 78], fill: 'light' },
        { side: -1, points: [[-38, -34, 1], [20, -38, 1], [22, 4, 1], [-36, 8, 1]], fill: 'page' },
        ...[-25, -16, -7].map((z) => ({ side: -1, line: [[-28, z], [12, z - 3]], fill: 'ink', width: 1.6 })),
      ] },
    ],
  });

  const book = (joint, y, fill, wide, deep, high = 12) => { // Two boards and a spine round its pages, which show on three sides.
    const one = (at, size, fill) => ({ joint, pivot: [0, 0, 0], at, size, axis: 1, fill });
    return [one([-1, y - high / 2, 0], [wide - 4, high - 4, deep - 5], 'page'), one([0, y - 1.5, 0], [wide, 3, deep], fill), one([0, y - high + 1.5, 0], [wide, 3, deep], fill), one([wide / 2 - 1.5, y - high / 2, 0], [3, high, deep], fill)];
  };
  prop('books', { // Three of them, each turned by a joint of its own: `low`, `middle` and `high`.
    kind: 'block', palette: { page: '#f3ead6', blue: '#8fa6bf', red: '#bd8078', green: '#9aa884' },
    boxes: [...book('low', 0, 'blue', 72, 52), ...book('middle', -12, 'red', 64, 48, 10), ...book('high', -22, 'green', 58, 42, 13)],
  });

  prop('pencil', { // Its point is where it stands, and it leans back over the paw that has it.
    kind: 'block', palette: { wood: '#d9a441', lead: '#3d3c39' },
    boxes: [{ path: [[-1, -4, -2], [-9, -40, -17]], r: 2.2, fill: 'wood' }, { path: [[0, -1, 0], [-1, -4.4, -2]], r: 1.3, fill: 'lead' }],
  });

  prop('lamp', { // A foot, a stem and a shade, with the light on the inside of it.
    kind: 'block', palette: { brass: '#c9ab66', shade: '#a9bcab', light: '#f7e3a4' },
    boxes: [
      { path: [[0, -9, 0], [0, -76, 0]], r: 2.6, fill: 'brass' },
      { at: [0, -4, 0], size: [36, 8, 36], axis: 1, soft: 1, fill: 'brass' },
      { at: [0, -90, 0], size: [58, 40, 58], axis: 1, soft: 1, taper: 0.52, fill: 'shade', marks: [{ shape: 'oval', size: [48, 48], fill: 'light' }] },
    ],
  });

  prop('candle', {
    palette: { wax: '#a9bcd4', flame: '#f7d98c', wick: '#3d3c39' },
    head: { c: [0, -2, 0], r: [3.2, 2, 3.2], cheeks: 0, muzzle: 0, fill: 'wax' },
    extras: candle(0, -26, 117),
  });

  prop('gramophone', { // Side-on: a wooden cabinet, a record on its turntable, a brass arm and a brass horn.
    palette: { wood: '#b07a52', record: '#3a3936', label: '#c45a4f', brass: '#d1a94e' },
    head: { c: [-6, -84, 0], r: [54, 9, 54], cheeks: 0, muzzle: 0, fill: 'record' },
    extras: [
      plate('brass', 40, [[52, -84, 1], [66, -90, 1], [20, -168], [-46, -232, 1], [-112, -170, 1], [-20, -150], [40, -104, 1]]),
      { on, at: [-78, -204, 0], shape: 'oval', size: [94, 46], tilt: -42, fill: 'brassShade', key: 41 },
      plate('wood', 60, [[-64, -74, 1], [64, -74, 1], [64, 0, 1], [-64, 0, 1]]),
      plate('woodShade', 61, [[-68, -80, 1], [68, -80, 1], [68, -71, 1], [-68, -71, 1]]),
      { on, at: [-6, -86, 0], r: [14, 3, 14], fill: 'label', key: 117 },
      stick('brass', 118, [[48, -86, 0], [44, -92, 0], [12, -88, 0]], [6, 3, 2.4]),
    ],
  });
})(globalThis.PhyFriends);

// pieces/ruled_sea/gl.js
/*
 * A little WebGL2: programs, buffers, and textures that are drawn into. Nothing here knows about the sea.
 */
(function (RS) {
  'use strict';

  /** The context of a canvas, or null where the browser has none. */
  RS.context = (canvas) => canvas.getContext('webgl2', { antialias: false, depth: false, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });

  /** A program from its two sources, with its uniforms by name: `program.set({ uTime: 1, uAt: [0, 1] })`. */
  RS.program = function program(gl, vertex, fragment, defines = {}) {
    const head = `#version 300 es\nprecision highp float;\nprecision highp int;\n${Object.entries(defines).map(([k, v]) => `#define ${k} ${v}\n`).join('')}`;
    const compile = (kind, source) => {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, head + source);
      gl.compileShader(shader);
      return shader;
    };
    const handle = gl.createProgram(), parts = [compile(gl.VERTEX_SHADER, vertex), compile(gl.FRAGMENT_SHADER, fragment)];
    for (const part of parts) gl.attachShader(handle, part);
    gl.linkProgram(handle);
    if (!gl.getProgramParameter(handle, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error([...parts.map((part) => gl.getShaderInfoLog(part)), gl.getProgramInfoLog(handle)].filter(Boolean).join('\n'));
    const uniforms = {}, count = gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const { name, type, size } = gl.getActiveUniform(handle, i), short = name.replace(/\[0\]$/, '');
      uniforms[short] = { at: gl.getUniformLocation(handle, name), type, size };
    }
    const put = {
      [gl.FLOAT]: (u, v) => (u.size > 1 ? gl.uniform1fv(u.at, v) : gl.uniform1f(u.at, v)), [gl.FLOAT_VEC2]: (u, v) => gl.uniform2fv(u.at, v), [gl.FLOAT_VEC3]: (u, v) => gl.uniform3fv(u.at, v), [gl.FLOAT_VEC4]: (u, v) => gl.uniform4fv(u.at, v),
      [gl.INT]: (u, v) => (u.size > 1 ? gl.uniform1iv(u.at, v) : gl.uniform1i(u.at, v)), [gl.SAMPLER_2D]: (u, v) => gl.uniform1i(u.at, v), [gl.FLOAT_MAT4]: (u, v) => gl.uniformMatrix4fv(u.at, false, v), [gl.FLOAT_MAT3]: (u, v) => gl.uniformMatrix3fv(u.at, false, v),
    };
    return {
      handle, uniforms, place: (name) => gl.getAttribLocation(handle, name),
      use() { gl.useProgram(handle); return this; },
      /** Sets the uniforms it has, and passes over the names it has not. */
      set(values) { for (const name in values) { const u = uniforms[name]; if (u) put[u.type](u, values[name]); } return this; },
    };
  };

  RS.buffer = (gl, data, kind = gl.ARRAY_BUFFER) => { const buffer = gl.createBuffer(); gl.bindBuffer(kind, buffer); gl.bufferData(kind, data, gl.STATIC_DRAW); return buffer; };

  /** A texture: from a canvas if there is a `source`, else empty and `size` across. */
  RS.texture = function texture(gl, { size: [w, h] = [1, 1], source = null, format = [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE], wrap = gl.CLAMP_TO_EDGE, mip = false, near = false }) {
    const handle = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, handle);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, ...format, source); else gl.texImage2D(gl.TEXTURE_2D, 0, format[0], w, h, 0, format[1], format[2], null);
    const filter = near ? gl.NEAREST : gl.LINEAR;
    for (const [name, value] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : filter]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return handle;
  };

  /** A texture with a frame of its own to be drawn into. */
  RS.target = function target(gl, options) {
    const texture = RS.texture(gl, options), frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    const whole = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { texture, frame, size: options.size, whole };
  };

  /**
   * What the scene is drawn into, with smooth edges: `open(w, h)` before it, and `show()` to put it on the canvas. The canvas could smooth its own edges, but then,
   * on some machines, whole frames come out with nothing drawn on the sea (NVIDIA, OpenGL, about one in three hundred).
   */
  RS.glass = function glass(gl, most = 4) {
    const frame = gl.createFramebuffer(), color = gl.createRenderbuffer(), depth = gl.createRenderbuffer(), samples = Math.min(most, gl.getParameter(gl.MAX_SAMPLES)); let size = [0, 0];
    return {
      open(w, h) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
        if (w === size[0] && h === size[1]) return;
        size = [w, h];
        for (const [buffer, format, at] of [[color, gl.RGBA8, gl.COLOR_ATTACHMENT0], [depth, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { gl.bindRenderbuffer(gl.RENDERBUFFER, buffer); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, buffer); }
      },
      show() { gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null); gl.blitFramebuffer(0, 0, ...size, 0, 0, ...size, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); },
    };
  };

  /**
   * How finely a canvas is drawn, in its pixels to one of the page: as finely as the screen, but no more than `most` pixels in all. A machine that falls
   * behind gets a coarser picture, and not a slower one, and a finer one again once it keeps up; what it could not keep up with it tries again later each time.
   */
  RS.pace = function pace(most) {
    let share = 1, late = 16, since = 0, patience = 3;
    return {
      ratio(wide, tall) { return Math.min(globalThis.devicePixelRatio || 1, Math.sqrt(most / (wide * tall))) * share; },
      /** Told how many milliseconds a frame took, it says whether the ratio has changed. */
      took(ms) {
        late += (Math.min(ms, 100) - late) * 0.04; since += ms / 1000;
        if (late > 21 && share > 0.5 && since > 0.6) { share = Math.max(0.5, share * 0.82); patience = Math.min(60, patience * 2); } else if (late < 18 && share < 1 && since > patience) share = Math.min(1, share / 0.82); else return false;
        late = 17; since = 0;
        return true;
      },
    };
  };

  RS.bind = (gl, unit, texture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texture); };

  // Matrices by columns, as WebGL takes them.
  RS.perspective = (tall, aspect, near, far) => { const f = 1 / Math.tan(tall / 2), d = near - far; return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / d, -1, 0, 0, (2 * far * near) / d, 0]; };
  RS.multiply = (a, b) => { const out = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return out; };
})(globalThis.RuledSea = globalThis.RuledSea || {});

// pieces/ruled_sea/sea.js
/*
 * The sea: a page of ruled paper that swells.
 *
 * One unit is the space between two rules. x runs to the right, y up and z toward the reader, and a point of the
 * page keeps its place on it, (x, z), wherever the water carries it. The rules, the margin line and whatever is
 * written lie at fixed places of the page, so the swell is seen only by what it does to them.
 *
 * The state of the water is { t, swell, front, great, crest, broad }: the time, a height for every swell, the place (z) down to which the
 * page has gone flat again, from the horizon on, and one swell higher than the rest, with the z of its crest and half its width.
 */
(function (RS) {
  'use strict';

  // Each swell: where it goes [x, z], its length, its height and how sharp its crest is. The first two carry the boats, the last are chop.
  const WAVES = [
    { way: [0.30, 1.00], long: 64, high: 2.70, sharp: 0.95, group: [0.013, 0.021, 0.0] },
    { way: [-0.52, 1.00], long: 43, high: 1.50, sharp: 0.95, group: [0.024, -0.017, 1.9] },
    { way: [0.95, 0.80], long: 27, high: 0.72, sharp: 0.90, group: [-0.031, 0.026, 4.1] },
    { way: [-0.15, 1.00], long: 16.5, high: 0.36, sharp: 0.90, group: [0.045, 0.038, 0.7] },
    { way: [1.00, 0.35], long: 10.2, high: 0.17, sharp: 0.80, group: [0.052, -0.061, 2.6] },
    { way: [-0.80, 0.60], long: 6.4, high: 0.085, sharp: 0.70, group: [-0.083, 0.071, 5.2] },
  ].map((w) => {
    const n = Math.hypot(...w.way), k = (2 * Math.PI) / w.long;
    return { ...w, way: w.way.map((v) => v / n), k, speed: Math.sqrt(8.4 * k) };
  });
  const N = WAVES.length;
  const LEAST = 0.45; // The share of its height that a swell keeps between two groups.

  const FRONT = 70; // Units over which the page goes from flat to swelling.
  const smooth = (lo, hi, v) => { const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
  /** How far a place z of the page is still at sea: 0 where the morning has come and 1 before. */
  const atSea = (z, front) => smooth(front - FRONT, front, z);

  /** Where the water takes a point (a, b) of the page: [x, y, z]. */
  function carried(a, b, { t, swell, front = -1e4, great = 0, crest = 0, broad = 26 }) {
    let x = a, y = 0, z = b;
    const all = swell * atSea(b, front);
    for (const { way, k, speed, high, sharp, group } of WAVES) {
      const tall = high * all * (LEAST + (1 - LEAST) * (0.5 + 0.5 * Math.sin(group[0] * a + group[1] * b + group[2] + t * 0.05)));
      const phase = k * (way[0] * a + way[1] * b) - speed * t, s = Math.sin(phase);
      y += tall * Math.cos(phase);
      x -= way[0] * tall * sharp * s; z -= way[1] * tall * sharp * s;
    }
    if (great) y += great * Math.exp(-(((b - crest) / broad) ** 2));
    return [x, y, z];
  }

  /** The height of the water over a place (x, z) of the world, with the point of the page that is there: { y, a, b }. */
  function under(x, z, water) {
    let a = x, b = z, p = null;
    for (let i = 0; i < 3; i++) { p = carried(a, b, water); a += x - p[0]; b += z - p[2]; }
    return { y: carried(a, b, water)[1], a, b };
  }

  const list = (read) => WAVES.map(read).map((v) => v.toFixed(5)).join(', ');
  /** The same in GLSL, which also gives the normal of the water and how far it folds over at a crest. */
  const WATER = `
    uniform float uTime, uSwell, uFront, uGreat, uCrest, uBroad;
    const float WAY_X[${N}] = float[${N}](${list((w) => w.way[0])});
    const float WAY_Z[${N}] = float[${N}](${list((w) => w.way[1])});
    const float WAVE_K[${N}] = float[${N}](${list((w) => w.k)});
    const float SPEED[${N}] = float[${N}](${list((w) => w.speed)});
    const float HIGH[${N}] = float[${N}](${list((w) => w.high)});
    const float SHARP[${N}] = float[${N}](${list((w) => w.sharp)});
    const vec3 GROUP[${N}] = vec3[${N}](${WAVES.map((w) => `vec3(${w.group.map((v) => v.toFixed(4)).join(', ')})`).join(', ')});
    float atSea(float z) { return smoothstep(uFront - ${FRONT.toFixed(1)}, uFront, z); }
    vec3 carried(vec2 page, out vec3 normal, out float fold) {
      vec3 p = vec3(page.x, 0.0, page.y), n = vec3(0.0, 1.0, 0.0);
      float all = uSwell * atSea(page.y);
      fold = 0.0;
      for (int i = 0; i < ${N}; i++) {
        vec2 way = vec2(WAY_X[i], WAY_Z[i]);
        float tall = HIGH[i] * all * (${LEAST} + ${1 - LEAST} * (0.5 + 0.5 * sin(dot(GROUP[i].xy, page) + GROUP[i].z + uTime * 0.05)));
        float phase = WAVE_K[i] * dot(way, page) - SPEED[i] * uTime, s = sin(phase), c = cos(phase), steep = tall * WAVE_K[i];
        p.y += tall * c;
        p.xz -= way * tall * SHARP[i] * s;
        n.xz += way * steep * s;
        n.y -= SHARP[i] * steep * c;
        fold += SHARP[i] * steep * c;
      }
      float off = (page.y - uCrest) / uBroad, great = uGreat * exp(-off * off);
      p.y += great; n.z += great * 2.0 * off / uBroad;
      normal = normalize(n);
      return p;
    }`;

  /**
   * The grain of the pencil, as a tile that repeats: red the strokes, that run along x, green the tooth of the paper, blue where
   * the hand pressed more lightly.
   */
  RS.grain = function grain(gl, size = 512) {
    let seed = 11;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const sheet = (across, down) => { // Noise of so many cells each way, smooth between them.
      const cells = Float32Array.from({ length: across * down }, random), ease = (t) => t * t * (3 - 2 * t);
      return (x, y) => {
        const u = (x / size) * across, v = (y / size) * down, i = Math.floor(u), j = Math.floor(v), p = ease(u - i), q = ease(v - j), at = (a, b) => cells[(b % down) * across + (a % across)];
        return (at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q;
      };
    };
    const long = sheet(14, 220), short = sheet(30, 410), tooth = sheet(300, 300), fine = sheet(512, 512), press = sheet(7, 7), patch = sheet(19, 19);
    const data = new Uint8Array(size * size * 4);
    for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i += 4) {
      data[i] = 255 * (0.6 * long(x, y) + 0.4 * short(x, y));
      data[i + 1] = 255 * (0.55 * tooth(x, y) + 0.45 * fine(x, y));
      data[i + 2] = 255 * (0.65 * press(x, y) + 0.35 * patch(x, y));
      data[i + 3] = 255;
    }
    const handle = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, handle);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.generateMipmap(gl.TEXTURE_2D);
    for (const [name, value] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    return handle;
  };


  const LAMPS = 21;
  const ENDS = 'float ends(float along) { return smoothstep(0.03, 0.05, along) * smoothstep(0.97, 0.95, along); }'; // A rule of one's own stops short of the next one's.

  /*
   * A hand for each friend: how it would draw one rule. `u` is how far along the rule, `v` how far off it (both in rules), `pu` and `pv` the size of a pixel there
   * and `w` half the width of the line in pixels. From further off all of them are plain lines.
   */
  const HANDS = ['plain', 'stitches', 'type', 'sound', 'bolt', 'diamonds', 'lozenges', 'beads', 'syrup', 'cord', 'collar', 'bands', 'wings', 'wave', 'code', 'leaves', 'tabby', 'brush', 'spots', 'wind', 'moons', 'crumbs'];
  const HAND = `
    float chance(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
    float dash(float u, float every, float on, float pu) { float x = mod(u, every); return smoothstep(0.0, pu * 1.5, x) * smoothstep(0.0, pu * 1.5, on - x); }
    float solid(float d, float p) { return 1.0 - smoothstep(-p, p, d); }
    float hand(int kind, float u, float v, float pu, float pv, float w) {
      float plain = 1.0 - smoothstep(w - 0.55, w + 0.55, abs(v) / pv), near = 1.0 - smoothstep(0.045, 0.11, pv);
      if (kind == 0 || near <= 0.0) return plain;
      float at = 0.0, wide = 1.0, on = 1.0, more = 0.0, p = max(pu, pv), slope = 0.0;
      if (kind == 1) { on = dash(u, 0.95, 0.6, pu); wide = 1.7; }
      else if (kind == 2) { float word = floor(u / 0.9), x = fract(u / 0.9) * 0.9; float letter = chance(floor(u * 9.0)); on = step(x, 0.45 + 0.36 * chance(word)) * (0.35 + 0.65 * step(0.25, letter)); more = on * solid(abs(v + 0.10) - 0.07 - 0.07 * step(0.72, letter), p); on = 0.35; wide = 0.6; }
      else if (kind == 3) { float e = pow(0.5 + 0.5 * sin(u * 0.9), 3.0) * (0.55 + 0.45 * sin(u * 2.3)); at = 0.34 * e * sin(u * 16.0); slope = 0.34 * e * 16.0 * cos(u * 16.0); }
      else if (kind == 4) { float x = mod(u, 3.4) - 1.2; float z = clamp(1.0 - abs(abs(x) * 2.4 - 0.6) * 2.0, 0.0, 1.0); at = 0.30 * sign(x) * z * step(abs(x), 0.47); slope = step(abs(x), 0.47) * 1.4; wide = 1.2; }
      else if (kind == 5) { vec2 q = vec2(mod(u, 1.7) - 0.85, v); more = solid(abs(q.x) + abs(q.y) * 0.8 - 0.17, p); }
      else if (kind == 6) { vec2 q = vec2(mod(u, 3.0) - 1.5, v); float d = abs(q.x) * 1.3 + abs(q.y) - 0.27; more = solid(abs(d) - pv * w, p); on = smoothstep(-p, p, d); }
      else if (kind == 7) { vec2 q = vec2(mod(u, 0.86) - 0.43, v); float d = length(q) - 0.17; more = solid(abs(d) - pv * w * 0.9, p); on = smoothstep(-p, p, d); }
      else if (kind == 8) { float cell = floor(u / 0.55), x = fract(u / 0.55) * 0.55 - 0.275, run = 0.42 * pow(chance(cell), 2.0); more = solid(max(abs(x) - 0.045, max(-v, v - run)), p); more = max(more, solid(length(vec2(x, v - run)) - 0.07 * step(0.08, run), p)); wide = 1.6; }
      else if (kind == 9) { float a = 0.13 * sin(u * 5.2), b = -a; slope = 0.13 * 5.2 * cos(u * 5.2); more = (1.0 - smoothstep(w * 1.4 - 0.55, w * 1.4 + 0.55, abs(v - b) / pv / sqrt(1.0 + slope * slope))) * smoothstep(0.02, 0.10, abs(a)) * 0.45; at = a; wide = 1.5; }
      else if (kind == 10) { more = 1.0 - smoothstep(w - 0.55, w + 0.55, abs(v - 0.13) / pv); at = -0.13; wide = 1.9; }
      else if (kind == 11) { wide = mix(0.8, 3.0, dash(u, 1.5, 0.75, pu)); }
      else if (kind == 12) { float x = u * 1.9; at = 0.10 - 0.30 * abs(sin(x)); slope = 0.30 * 1.9 * cos(x); }
      else if (kind == 13) { at = 0.17 * sin(u * 2.4); slope = 0.17 * 2.4 * cos(u * 2.4); wide = 1.2; }
      else if (kind == 14) { float cell = floor(u / 2.6), x = fract(u / 2.6) * 2.6, run = 0.7 + 1.3 * chance(cell); on = smoothstep(0.0, pu, x) * smoothstep(0.0, pu, run - x); wide = 1.5; more = solid(max(abs(x - run - 0.2) - 0.07, abs(v) - 0.24), p) * step(0.45, chance(cell + 7.0)); }
      else if (kind == 15) { float cell = floor(u / 0.95), side = mod(cell, 2.0) * 2.0 - 1.0; vec2 q = vec2(mod(u, 0.95) - 0.40, v * side); q = mat2(0.80, -0.6, 0.6, 0.80) * (q - vec2(0.0, 0.0)); float x = q.x / 0.42; more = solid(abs(q.y) - 0.11 * max(0.0, 1.0 - (2.0 * x - 1.0) * (2.0 * x - 1.0)) + 0.5 * step(x, 0.0) + 0.5 * step(1.0, x), p); }
      else if (kind == 16) { float x = mod(u, 1.5) / 1.5; wide = 0.6 + 4.2 * smoothstep(0.0, 0.25, x) * (1.0 - x) * step(x, 1.0); on = smoothstep(0.0, 0.02, x); }
      else if (kind == 17) { wide = 0.7 + 2.6 * pow(0.5 + 0.5 * sin(u * 1.3 + 0.8 * sin(u * 0.47)), 2.0); }
      else if (kind == 18) { vec2 q = vec2(mod(u, 2.2) - 1.75, v); on = dash(u, 2.2, 1.3, pu); wide = 1.4; more = max(solid(length(q) - 0.10, p), solid(length(q - vec2(0.26, 0.0)) - 0.065, p)); }
      else if (kind == 19) { on = dash(u, 3.1, 2.1, pu); more = max((1.0 - smoothstep(w - 0.55, w + 0.55, abs(v - 0.2) / pv)) * dash(u + 0.8, 3.1, 1.1, pu), (1.0 - smoothstep(w - 0.55, w + 0.55, abs(v + 0.2) / pv)) * dash(u + 1.7, 3.1, 0.8, pu)); wide = 1.2; }
      else if (kind == 20) { vec2 q = vec2(mod(u, 2.4) - 1.2, v); float d = max(length(q) - 0.24, 0.20 - length(q - vec2(0.12, -0.05))); more = solid(d, p); on = smoothstep(0.24, 0.32, length(q)); }
      else if (kind == 21) { float cell = floor(u / 0.62); vec2 q = vec2(fract(u / 0.62) * 0.62 - 0.31 - 0.14 * (chance(cell) - 0.5), v - 0.42 * (chance(cell + 3.0) - 0.5)); more = solid(max(abs(q.x + 0.4 * q.y), abs(q.y)) - 0.02 - 0.06 * chance(cell + 9.0), p); }
      float line = (1.0 - smoothstep(w * wide - 0.55, w * wide + 0.55, abs(v - at) / pv / sqrt(1.0 + slope * slope))) * on;
      return mix(plain, max(line, more), near);
    }`;

  /*
   * The ripples: a square of water round the boats that answers to whatever touches it, by the wave equation. Red is its height and green how fast that
   * changes. It goes along with the boats, whole cells at a time.
   */
  const RIPPLES = 256, POND = 60, DROPS = 16;
  const FLAT = 'in vec2 aCorner; out vec2 vOn; void main() { vOn = aCorner; gl_Position = vec4(aCorner * 2.0 - 1.0, 0.0, 1.0); }';
  const RIPPLE = `
    in vec2 vOn; out vec4 oColor; uniform sampler2D uBefore; uniform vec2 uShift, uPond; uniform vec4 uDrop[${DROPS}]; uniform int uDrops; uniform float uRain, uSeed;
    float chance2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
    void main() {
      vec2 at = vOn + uShift, one = vec2(1.0 / ${RIPPLES}.0);
      if (any(lessThan(at, one)) || any(greaterThan(at, 1.0 - one))) { oColor = vec4(0.0); return; }
      vec2 was = texture(uBefore, at).rg;
      float round = (texture(uBefore, at + vec2(one.x, 0.0)).r + texture(uBefore, at - vec2(one.x, 0.0)).r + texture(uBefore, at + vec2(0.0, one.y)).r + texture(uBefore, at - vec2(0.0, one.y)).r) * 0.25;
      float speed = (was.g + (round - was.r) * 0.55) * 0.986, high = (was.r + speed) * 0.996;
      vec2 place = uPond + (vOn - 0.5) * ${POND}.0;
      for (int i = 0; i < uDrops; i++) { float d = length(place - uDrop[i].xy) / uDrop[i].z; high += uDrop[i].w * exp(-d * d); }
      vec2 cell = floor(place / 2.4), drop = (cell + 0.5 + 0.8 * (vec2(chance2(cell), chance2(cell + 17.0)) - 0.5)) * 2.4; // Rain falls anywhere.
      if (chance2(cell + 31.0) < uRain) { float d = length(place - drop) / 0.32; high -= 0.34 * exp(-d * d); }
      vec2 edge = smoothstep(vec2(0.0), vec2(0.08), vOn) * smoothstep(vec2(0.0), vec2(0.08), 1.0 - vOn);
      oColor = vec4(clamp(vec2(high, speed) * mix(0.9, 1.0, edge.x * edge.y), -2.0, 2.0), 0.0, 1.0);
    }`;

  class Ripples {
    constructor(gl) {
      this.gl = gl;
      this.program = RS.program(gl, FLAT, RIPPLE);
      this.at = [0, 0]; this.drops = []; this.owed = 0; this.count = 0;
      const float = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
      this.sides = float ? [0, 1].map(() => RS.target(gl, { size: [RIPPLES, RIPPLES], format: [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] })) : null;
      if (this.sides && !this.sides.every(({ whole }) => whole)) this.sides = null; // Without them the water only swells.
      this.still = RS.texture(gl, { size: [1, 1] });
    }
    get picture() { return this.sides ? this.sides[0].texture : this.still; }
    /** Something touches the water at (x, z), `wide` across: it goes down by `deep`. */
    touch(x, z, wide, deep) { if (this.drops.length < DROPS) this.drops.push([x, z, wide, -deep]); }
    step(dt, [x, z], rain, square) {
      if (!this.sides) { this.drops.length = 0; return; }
      const { gl, program } = this, cell = POND / RIPPLES;
      this.owed = Math.min(this.owed + dt * 60, 3);
      while (this.owed >= 1) {
        this.owed--; this.count++;
        const to = [x, z].map((v) => Math.round(v / cell) * cell), shift = to.map((v, i) => (v - this.at[i]) / POND), drops = new Float32Array(DROPS * 4);
        this.drops.forEach((d, i) => drops.set(d, i * 4));
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.sides[1].frame); gl.viewport(0, 0, RIPPLES, RIPPLES); gl.disable(gl.DEPTH_TEST);
        RS.bind(gl, 0, this.sides[0].texture);
        program.use().set({ uBefore: 0, uShift: shift, uPond: to, uDrop: drops, uDrops: this.drops.length, uRain: rain * 0.05, uSeed: (this.count * 0.731) % 61 });
        square();
        this.sides.reverse(); this.at = to; this.drops.length = 0;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  }

  /** How dark it is where the pencil's tooth is `hatch`: the night is drawn over the page stroke by stroke, and never fades in. */
  const FALL = `
    float crisp(float v) { float w = clamp(fwidth(v) * 0.9, 0.004, 0.08); return smoothstep(-w, w, v); } // The edge of a stroke is an edge, however near it is.
    float fall(float night, float hatch) { return crisp(night * 1.30 - 0.15 - clamp((hatch - 0.30) / 0.40, 0.0, 1.0)); }`;

  const VERTEX = `
    in vec2 aGrid;
    uniform mat4 uSeen; uniform vec2 uMiddle;
    out vec2 vPage; out vec3 vAt;
    ${WATER}
    float spread(float u) { float a = abs(u); return sign(u) * (34.0 * a + 566.0 * a * a * a * a * a); } // Fine about the middle, coarse at the horizon.
    void main() {
      vPage = uMiddle + vec2(spread(aGrid.x), spread(aGrid.y));
      vec3 n; float fold;
      vAt = carried(vPage, n, fold);
      gl_Position = uSeen * vec4(vAt, 1.0);
    }`;

  const FRAGMENT = `
    in vec2 vPage; in vec3 vAt; out vec4 oColor;
    uniform vec3 uEye; uniform float uWild, uDots, uNight, uTone, uMoon, uOwned, uFirst, uApart;
    uniform vec3 uDay, uDayRule, uDark, uDarkRule, uMargin, uCream, uSun;
    uniform sampler2D uGrain, uRipple, uInk; uniform vec4 uPond, uInkAt; uniform float uInkOn;
    uniform int uLit; uniform vec4 uLamp[${LAMPS}]; uniform vec3 uLampInk[${LAMPS}], uOwnInk[${LAMPS}]; uniform int uLampHand[${LAMPS}], uOwnHand[${LAMPS}], uAcross; uniform vec2 uSpan;
    ${WATER}
    ${HAND}
    ${ENDS}
    ${FALL}
    const float FIRST = 5.2; // Pixels between two rules at the least.
    /** The rules at so many units apart, as ink. */
    float rules(float s, float per, float apart, float wide) { float off = abs(fract(s / apart + 0.5) - 0.5) * apart / per; return 1.0 - smoothstep(wide - 0.55, wide + 0.55, off); }

    void main() {
      vec3 n; float fold;
      carried(vPage, n, fold);
      vec3 see = uEye - vAt; float far = length(see); see /= far;

      // What has touched the water, near the boats.
      vec2 pond = (vAt.xz - uPond.xy) / uPond.z + 0.5; float ripple = 0.0;
      if (all(greaterThan(pond, vec2(0.01))) && all(lessThan(pond, vec2(0.99)))) {
        vec2 one = vec2(uPond.w, 0.0);
        ripple = texture(uRipple, pond).r;
        n = normalize(n + vec3(texture(uRipple, pond - one.xy).r - texture(uRipple, pond + one.xy).r, 0.0, texture(uRipple, pond - one.yx).r - texture(uRipple, pond + one.yx).r) * 1.6);
      }
      float facing = max(dot(n, see), 0.0);

      // The pencil. On the page it is laid as on paper, and slants as the house's does.
      vec2 slant = mat2(0.766, -0.643, 0.643, 0.766) * vPage;
      vec4 grain = texture(uGrain, slant * 0.035), coarse = texture(uGrain, vec2(vPage.x * 0.011, vPage.y * 0.31));
      float hatch = 0.62 * grain.r + 0.38 * texture(uGrain, slant * 0.011).r;
      hatch += (texture(uGrain, slant * 0.14).r - 0.5) * 0.30 * smoothstep(0.05, 0.012, fwidth(vPage.x));
      float night = fall(uNight, hatch) * smoothstep(-0.10, 0.10, atSea(vPage.y) - 0.5 + (hatch - 0.5) * 0.9);

      // Light on the water: from the sky, and from each lamp that is near. A lamp far off lies on it only in glints.
      float sky = clamp(dot(n, uSun), 0.0, 1.0), lit = 0.0, most = 0.0, glint = 0.0; int whose = -1;
      vec3 rough = normalize(n + 0.16 * vec3(texture(uGrain, vPage * 0.021 + uTime * 0.004).b - 0.5, 0.0, texture(uGrain, vPage.yx * 0.027 - uTime * 0.005).b - 0.5));
      if (night > 0.0) for (int i = 0; i < uLit; i++) { // Only those that are lit, and near enough to be seen on the water.
        float reach = uLamp[i].w;
        vec3 to = uLamp[i].xyz - vAt; float d = dot(to, to);
        if (d > 9025.0) continue;
        d = sqrt(d); to /= d;
        glint += smoothstep(0.984, 0.998, dot(rough, normalize(to + see))) * (1.0 - d / 95.0);
        if (d > reach) continue;
        float by = (1.0 - d / reach) * (0.30 + 0.95 * clamp(dot(n, to) * 1.4, 0.0, 1.0));
        lit += by; if (by > most) { most = by; whose = i; }
      }
      float pool = night * crisp(lit * 1.5 - hatch * 0.55 - 0.04);
      float moon = uMoon * night * (1.0 - pool);
      glint = max(glint * night * (1.0 - pool), moon * smoothstep(0.972, 0.996, dot(rough, normalize(uSun + see)))) * smoothstep(0.30, 0.52, coarse.g * 0.4 + coarse.r * 0.6);

      vec3 ink = mix(uDayRule, uDarkRule, night); int kind = 0; float own = 0.0;
      if (whose >= 0) { ink = mix(ink, uLampInk[whose], pool); kind = pool > 0.5 ? uLampHand[whose] : 0; }

      // The rules, thicker where the water is in the shade, as an engraver has them, and never closer than the eye can part.
      float s = vPage.y + ripple * 0.62, per = length(vec2(dFdx(vPage.y), dFdy(vPage.y))) + 1e-5, pu = length(vec2(dFdx(vPage.x), dFdy(vPage.x))) + 1e-5;
      float mine = 0.0; vec3 mineInk = ink;
      if (uOwned > 0.0) { // On the last page the rule under everybody is their own.
        float down = floor((vPage.y - uFirst) / uApart + 0.5), cell = (uSpan.y - uSpan.x) / float(uAcross), along = (vPage.x - uSpan.x) / cell; int k = int(down) * uAcross + int(floor(along));
        if (down >= 0.0 && along >= 0.0 && along < float(uAcross) && k < ${LAMPS}) {
          float off = s - uFirst - down * uApart, held = ends(fract(along)) * uOwned;
          mine = hand(uOwnHand[k], vPage.x, off, pu, per, 1.05 * uDots) * held; own = held * (1.0 - step(0.5, abs(off))); mineInk = uOwnInk[k];
        }
      }
      float shade = mix(1.0 - sky, 1.0 - clamp(lit * 1.2, 0.0, 1.0), pool), crest = smoothstep(0.34, 0.66, fold);
      float press = mix(0.62, (0.42 + 1.5 * shade * shade) * (0.55 + 0.9 * coarse.b), uWild) * uDots;
      press += glint * 1.3 * uDots;
      float level = max(0.0, log2(per * FIRST * uDots)), whole = floor(level), part = level - whole, apart = exp2(whole);
      float drawn = kind == 0 ? rules(s, per, apart, press) : hand(kind, vPage.x, fract(s + 0.5) - 0.5, pu, per, press);
      drawn = max(rules(s, per, apart * 2.0, press) * (kind == 0 ? 1.0 : step(1.0, whole)), drawn * (1.0 - smoothstep(0.35, 1.0, part)));
      float worn = mix(1.0, smoothstep(0.16, 0.44, coarse.r + 0.25 * shade - 0.42 * crest), uWild);
      drawn *= max(worn, glint);

      drawn *= 1.0 - own;

      // The outline of a crest against what is behind it.
      float rim = facing / (length(vec2(dFdx(facing), dFdy(facing))) + 1e-5);
      float edge = (1.0 - smoothstep(1.0 * uDots, 2.2 * uDots, rim)) * uWild * smoothstep(0.02, 0.2, uSwell) * step(far, 380.0) * atSea(vPage.y);

      vec3 paper = mix(uDay, uDark, night);
      float tone = uWild * (1.0 - pool) * uTone * smoothstep(0.25, 0.85, shade + 0.35 * (hatch - 0.5));
      paper = mix(paper, ink, tone * smoothstep(0.42, 0.62, grain.r + 0.35 * shade - 0.1));
      paper = mix(paper, uCream, pool);
      ink = mix(ink, vec3(0.93, 0.93, 0.90), clamp(glint + moon * 0.45 * sky * sky, 0.0, 1.0));
      paper = mix(paper, uDark * 1.32, moon * 0.55 * smoothstep(0.62, 0.95, sky + 0.25 * (hatch - 0.5)));
      vec3 color = mix(paper, ink, clamp(drawn + edge * 0.85, 0.0, 1.0) * mix(1.0, 0.78 + 0.22 * grain.g, uWild));

      color = mix(color, mineInk, mine * (0.80 + 0.20 * grain.g));

      // The margin, the one line that runs to the horizon.
      float m = abs(vPage.x + ripple * 0.3) / pu;
      color = mix(color, mix(uMargin, uMargin * 0.72, night * (1.0 - pool)), (1.0 - smoothstep(0.6 * uDots, 1.6 * uDots, m)) * mix(1.0, 0.5 + 0.5 * worn, uWild));

      if (uInkOn > 0.0) { // What is written on the page goes where the page goes.
        vec2 on = (vec2(vPage.x, s) - uInkAt.xy) / uInkAt.zw;
        if (all(greaterThan(on, vec2(0.0))) && all(lessThan(on, vec2(1.0)))) { vec4 drawnThere = texture(uInk, on) * uInkOn; color = color * (1.0 - drawnThere.a) + drawnThere.rgb * mix(1.0, max(0.12, uDay.r), night); }
      }
      color = mix(color, mix(uDay, uDark, uNight * atSea(vPage.y)), smoothstep(230.0, 460.0, far) * 0.9);
      color *= 1.0 - 0.05 * (texture(uGrain, gl_FragCoord.xy / 512.0 / uDots).g - 0.5);
      oColor = vec4(color, 1.0);
    }`;

  class Sea {
    constructor(gl, across = 160) {
      this.gl = gl;
      this.program = RS.program(gl, VERTEX, FRAGMENT);
      const grid = new Float32Array((across + 1) ** 2 * 2), index = new Uint32Array(across * across * 6);
      for (let j = 0, n = 0; j <= across; j++) for (let i = 0; i <= across; i++) { grid[n++] = (i / across) * 2 - 1; grid[n++] = (j / across) * 2 - 1; }
      for (let j = 0, n = 0; j < across; j++) for (let i = 0; i < across; i++) { const a = j * (across + 1) + i, b = a + across + 1; index.set([a, b, a + 1, a + 1, b, b + 1], n); n += 6; }
      this.count = index.length;
      this.shape = gl.createVertexArray();
      gl.bindVertexArray(this.shape);
      RS.buffer(gl, grid);
      const at = this.program.place('aGrid');
      gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      RS.buffer(gl, index, gl.ELEMENT_ARRAY_BUFFER);
      gl.bindVertexArray(null);
      this.grain = RS.grain(gl); this.ripples = new Ripples(gl); this.ink = RS.texture(gl, { size: [1, 1] });
    }

    /** Writes on the page, or draws: a canvas laid over [x, z, across, down] of it. */
    write(canvas) { const { gl } = this; gl.deleteTexture(this.ink); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.ink = RS.texture(gl, { source: canvas, mip: true }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }

    draw(values) {
      const { gl, ripples } = this;
      this.program.use().set({ ...values, uGrain: 0, uRipple: 1, uInk: 2, uPond: [...ripples.at, POND, 1 / RIPPLES] });
      RS.bind(gl, 0, this.grain); RS.bind(gl, 1, ripples.picture); RS.bind(gl, 2, this.ink);
      gl.bindVertexArray(this.shape);
      gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(null);
    }
  }

  /** The rule of each of 21 friends, in their own hand, as pictures one under another: `cell` rules long and one high, `dots` pixels to a rule, and each from its own place on the sheet. */
  RS.strips = function strips(gl, { inks, hands, from, cell, dots }) {
    const size = [Math.round(cell * dots), LAMPS * dots], target = RS.target(gl, { size }), program = RS.program(gl, FLAT, `
      in vec2 vOn; out vec4 oColor; uniform vec3 uInk[${LAMPS}]; uniform int uHand[${LAMPS}]; uniform float uFrom[${LAMPS}], uCell, uDots;
      ${HAND}
      ${ENDS}
      void main() { float at = vOn.y * ${LAMPS}.0; int k = int(at); oColor = vec4(uInk[k], hand(uHand[k], uFrom[k] + vOn.x * uCell, fract(at) - 0.5, 1.0 / uDots, 1.0 / uDots, 1.05 * max(1.0, uDots / 32.0)) * ends(vOn.x)); }`);
    const shape = gl.createVertexArray(), pixels = new Uint8Array(size[0] * size[1] * 4); gl.bindVertexArray(shape); RS.buffer(gl, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
    const at = program.place('aCorner'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.frame); gl.viewport(0, 0, ...size); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    program.use().set({ uInk: inks, uHand: hands, uFrom: new Float32Array(from), uCell: cell, uDots: dots }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.readPixels(0, 0, ...size, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); gl.deleteTexture(target.texture); gl.deleteFramebuffer(target.frame); gl.deleteProgram(program.handle);
    return Array.from({ length: LAMPS }, (_, k) => { const canvas = Object.assign(document.createElement('canvas'), { width: size[0], height: dots }); canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer, k * size[0] * dots * 4, size[0] * dots * 4), size[0], dots), 0, 0); return canvas; });
  };

  Object.assign(RS, { WAVES, carried, under, atSea, smooth, WATER, HAND, HANDS, FALL, FLAT, Sea, LAMPS });
})(globalThis.RuledSea = globalThis.RuledSea || {});

// pieces/ruled_sea/crew.js
/*
 * The crew: the friends as they are drawn for the sea, and their boats.
 *
 * A friend is drawn by the library, `PhyFriends.figure()`, from the side it is seen from, and laid on a sheet of its own that faces
 * the camera. With the picture go two more: the eyes and the lantern alone, which show in the dark, and which way the solids of
 * the friend face, from the depths that the library sorts them by. So a lamp can fall on a drawing, in strokes of the pencil,
 * and the drawing itself is never changed.
 */
(function (RS) {
  'use strict';
  const PF = globalThis.PhyFriends, { figure } = PF;

  const UNIT = 54; // Units of a friend to one rule.
  const SHEET = [-205, -245, 400]; // The left, the top and the side of the sheet a friend is drawn on, in its own units: a paw may be raised, and hold a lantern.

  /** One friend's sheet: two pictures side by side on a canvas, and the way its solids face. */
  class Sheet {
    constructor(gl, id) {
      Object.assign(this, { gl, id, size: 0 });
      this.canvas = document.createElement('canvas');
      this.pen = this.canvas.getContext('2d');
      this.picture = RS.texture(gl, { size: [2, 1] });
      this.ways = RS.texture(gl, { size: [1, 1] });
      this.lamp = [0, 0, 0]; // Where its light is, in the friend's units.
    }

    /** Draws a pose, seen from the `view`, with the lantern hanging from its left paw if it has one to hold, on a sheet of `size` pixels. */
    draw(pose, view, lantern = 0, size = 512) {
      if (size !== this.size) Object.assign(this.canvas, { width: 2 * size, height: this.size = size });
      const { gl, pen, canvas } = this, k = size / SHEET[2], fig = figure(this.id, pose, view);
      let n = 0;
      const layers = fig.layers.map((layer) => ({ ...layer, items: fig.items.slice(n, n += layer.n) }));
      if (lantern && fig.at.handL) { // Before the paw that is closed on its ring, and after all that is behind it.
        const held = figure('lantern', { roll: this.swing || 0 }, view), at = fig.at.handL, paw = layers.findIndex(({ name }) => name === 'handL');
        layers.splice(paw, 0, { name: 'lantern', box: [1, 1, 0, 0], items: held.items.map((item) => ({ ...item, bright: true, by: [at[0], at[1], lantern] })) });
        this.lamp = [at[0], at[1] + 33 * lantern, at[2]];
      } else if (pose.laptop) this.lamp = fig.frame.at([0, 84, 84]); // The screen, which lights whoever sits at it.
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, canvas.width, canvas.height);
      pen.lineJoin = pen.lineCap = 'round';
      const paint = (item, left, out) => {
        const path = (item.path ||= new Path2D(item.d));
        pen.save();
        pen.setTransform(k, 0, 0, k, left - SHEET[0] * k, -SHEET[1] * k);
        if (item.by) pen.transform(item.by[2], 0, 0, item.by[2], item.by[0], item.by[1]);
        if (item.clip) pen.clip(item.cut ||= new Path2D(item.clip));
        pen.globalCompositeOperation = out ? 'destination-out' : 'source-over';
        if (item.fill) { pen.fillStyle = item.fill; pen.fill(path); }
        pen.strokeStyle = item.line || item.fill; pen.lineWidth = item.width || 1.1; pen.stroke(path);
        pen.restore();
      };
      const items = layers.flatMap(({ items }) => items), shows = (item) => item.eye || item.bright, first = items.findIndex(shows);
      for (const item of items) paint(item, 0, false);
      if (first >= 0) { // What shows in the dark, less whatever lies over it.
        pen.save(); pen.beginPath(); pen.rect(size, 0, size, size); pen.clip();
        for (const item of items.slice(first)) paint(item, size, !shows(item));
        pen.restore();
      }
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.bindTexture(gl.TEXTURE_2D, this.picture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      this.face(layers);
      this.fig = fig;
    }

    /** Which way each place of the drawing faces, on a grid an eighth as fine: that of the uppermost solid there. */
    face(layers) {
      const { gl } = this, NORMALS = this.size / 8, data = new Uint8Array(NORMALS * NORMALS * 4), step = SHEET[2] / NORMALS, across = new Float32Array(NORMALS * NORMALS * 3);
      for (let j = 0, i = 0; j < NORMALS; j++) for (let l = 0; l < NORMALS; l++, i += 3) { // Beyond its solids, a drawing faces outward.
        const x = SHEET[0] + (l + 0.5) * step, y = SHEET[1] + (j + 0.5) * step - 10, n = Math.hypot(x, y, 70);
        across[i] = x / n; across[i + 1] = y / n; across[i + 2] = 70 / n;
      }
      for (const { depth, box, items } of layers) {
        if (!depth || !items.length || box[0] > box[2]) continue;
        const [l, r] = [box[0], box[2]].map((v) => Math.min(NORMALS - 1, Math.max(0, Math.floor((v - SHEET[0]) / step)))), [t, b] = [box[1], box[3]].map((v) => Math.min(NORMALS - 1, Math.max(0, Math.floor((v - SHEET[1]) / step))));
        for (let j = t; j <= b; j++) for (let c = l; c <= r; c++) {
          const x = SHEET[0] + (c + 0.5) * step, y = SHEET[1] + (j + 0.5) * step, d = depth(x, y);
          if (d === -Infinity) continue;
          let u = depth(x + 3, y), v = depth(x, y + 3);
          u = u === -Infinity ? d - depth(x - 3, y) : u - d; v = v === -Infinity ? d - depth(x, y - 3) : v - d;
          const p = Number.isFinite(u) ? Math.max(-4, Math.min(4, u / 3)) : 0, q = Number.isFinite(v) ? Math.max(-4, Math.min(4, v / 3)) : 0, n = Math.hypot(p, q, 1), i = (j * NORMALS + c) * 3;
          across[i] = -p / n; across[i + 1] = -q / n; across[i + 2] = 1 / n;
        }
      }
      for (let i = 0, k = 0; i < across.length; i += 3, k += 4) { data[k] = 127.5 + 127.5 * across[i]; data[k + 1] = 127.5 + 127.5 * across[i + 1]; data[k + 2] = 127.5 + 127.5 * across[i + 2]; data[k + 3] = 255; }
      gl.bindTexture(gl.TEXTURE_2D, this.ways);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, NORMALS, NORMALS, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    }
  }

  const MOST = 4; // Lamps that fall on one friend.
  const LIGHT = `
    uniform int uLamps; uniform vec4 uLamp[${MOST}]; uniform sampler2D uGrain; uniform float uNight; uniform vec3 uPaper, uCream;
    /** How much light falls at a point that faces 'n', with the edge of it in strokes: 0 in the dark and 1 in the light. */
    float light(vec3 at, vec3 n, float wrap) {
      float lit = 0.0;
      for (int i = 0; i < uLamps; i++) {
        vec3 to = uLamp[i].xyz - at; float d = length(to), reach = uLamp[i].w;
        if (d < reach) lit += (1.0 - d / reach) * clamp((dot(n, to / d) + wrap) / (1.0 + wrap), 0.0, 1.0);
      }
      return lit;
    }
    ${RS.FALL}`;

  const FRIEND = {
    vertex: `
      in vec2 aCorner; uniform mat4 uSeen; uniform vec3 uAt, uRight, uUp; uniform vec3 uSheet; uniform float uSize;
      out vec2 vOn; out vec3 vAt;
      void main() { vOn = aCorner; vec2 p = (uSheet.xy + aCorner * uSheet.z) * uSize; vAt = uAt + uRight * p.x - uUp * p.y; gl_Position = uSeen * vec4(vAt, 1.0); }`,
    fragment: `
      in vec2 vOn; in vec3 vAt; out vec4 oColor;
      uniform sampler2D uPicture, uWays; uniform vec3 uRight, uUp, uBack, uSheet; uniform float uShine;
      ${LIGHT}
      void main() {
        vec4 drawn = texture(uPicture, vec2(vOn.x * 0.5, vOn.y)), bright = texture(uPicture, vec2(vOn.x * 0.5 + 0.5, vOn.y));
        if (drawn.a < 0.004) discard;
        vec3 fur = drawn.rgb / drawn.a, w = normalize(texture(uWays, vOn).xyz * 2.0 - 1.0), n = normalize(uRight * w.x - uUp * w.y + uBack * w.z);
        // The pencil goes with the friend: its strokes are fixed to its own sheet.
        vec2 own = (uSheet.xy + vOn * uSheet.z), slant = mat2(0.766, -0.643, 0.643, 0.766) * own;
        vec4 grain = texture(uGrain, slant * vec2(0.0026, 0.0040));
        float hatch = grain.r, covers = clamp(1.12 - 0.62 * smoothstep(0.52, 0.86, 0.6 * hatch + 0.4 * grain.g), 0.0, 1.0);
        float lit = light(vAt + uBack * (w.z * 1.1 - 1.9), n, 0.42); // As if the lamp were a little nearer to us, so that a face is seldom cut in two.
        float on = max(1.0 - fall(uNight, hatch), smoothstep(-0.07, 0.07, lit * 1.9 - 0.16 - (hatch - 0.5) * 0.85));
        vec3 day = mix(uCream, fur, covers);
        vec3 unlit = mix(uPaper, fur * fur, 0.16);
        unlit = mix(uPaper * 0.93, unlit, covers);
        vec3 color = mix(unlit, day, on);
        if (bright.a > 0.004) { // An eye that is in the dark is as light as it can be, and its own color.
          vec3 eye = bright.rgb / bright.a; float top = max(max(eye.r, eye.g), eye.b);
          vec3 glint = eye / top * 0.96;
          color = mix(color, mix(glint, eye, max(on, 1.0 - uNight)), bright.a * mix(uShine, 1.0, max(on, 1.0 - uNight)));
        }
        oColor = vec4(color, 1.0) * drawn.a;
      }`,
  };

  /*
   * A boat folded from a sheet: the rim goes from tip to tip, out to the middle of each side, over a keel that is shorter than it. Each corner of the hull is
   * [x, y, z, the way it faces (3), its place on the sheet (2), which piece it is, how far it is from the three edges (3)].
   */
  const DECK = 0.62; // How high whoever is in it sits.
  const HULL = (() => {
    const long = 4.1, wide = 1.95, high = 1.28, tip = 2.45, keel = 2.35, deep = -0.75, points = [];
    const piece = (list, kind, sheet) => {
      const [a, b, c] = list, u = b.map((v, i) => v - a[i]), v = c.map((x, i) => x - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], size = Math.hypot(...n) || 1, last = list.length - 2;
      for (let i = 1; i <= last; i++) { // An edge that is no fold, but only where the piece is cut into triangles, is as far as can be from everywhere.
        const inner = [0, i < last ? 1 : 0, i > 1 ? 1 : 0].map((v, k) => (k === 1 ? (i < last ? 1 : 0) : v));
        [[list[0], [1, 0, 0]], [list[i], [0, 1, 0]], [list[i + 1], [0, 0, 1]]].forEach(([p, e]) => points.push(...p, ...n.map((q) => q / size), ...sheet(p), kind, ...e.map((v, k) => (inner[k] ? 1 : v))));
      }
    };
    for (const side of [1, -1]) {
      const bow = [-long, tip, 0], stern = [long, tip, 0], rim = [0, high, side * wide], front = [-keel, deep, 0], back = [keel, deep, 0];
      const left = ([x, y, z]) => [x * 0.9 + y * 0.42, y * 0.9 - x * 0.42 + z * 0.1 * side], right = ([x, y, z]) => [x * 0.9 - y * 0.42, y * 0.9 + x * 0.42 + z * 0.1 * side], level = ([x, y, z]) => [x, y + z * 0.3 * side];
      piece([bow, front, rim], 0, left); piece([front, back, rim], 1, level); piece([back, stern, rim], 2, right);
      const lay = ([x, , z]) => [x * 0.74, DECK, z * 0.74], inner = ([x, y, z]) => [x * 0.9 - y * 0.42, y + z];
      piece([bow, rim, lay(rim), lay(bow)], 3, inner); piece([rim, stern, lay(stern), lay(rim)], 3, inner);
      piece([lay(bow), lay(rim), lay(stern)], 4, inner);
    }
    return new Float32Array(points);
  })();

  const BOAT = {
    vertex: `
      in vec3 aAt, aWay; in vec2 aSheet; in float aPiece; in vec3 aEdge; uniform mat4 uSeen, uBoat; out vec3 vAt, vWay, vEdge; out vec2 vSheet; flat out float vPiece;
      void main() { vec4 p = uBoat * vec4(aAt, 1.0); vAt = p.xyz; vWay = mat3(uBoat) * aWay; vSheet = aSheet; vPiece = aPiece; vEdge = aEdge; gl_Position = uSeen * p; }`,
    fragment: `
      in vec3 vAt, vWay, vEdge; in vec2 vSheet; flat in float vPiece; out vec4 oColor;
      uniform vec3 uEye, uSheetColor, uSheetInk; uniform float uDots; uniform int uHand;
      ${LIGHT}
      ${RS.HAND}
      void main() {
        vec3 n = normalize(vWay), see = normalize(uEye - vAt);
        if (dot(n, see) < 0.0) n = -n;
        vec4 grain = texture(uGrain, mat2(0.766, -0.643, 0.643, 0.766) * vSheet * vec2(0.13, 0.21));
        float hatch = grain.r, covers = clamp(1.1 - 0.5 * smoothstep(0.5, 0.86, 0.6 * hatch + 0.4 * grain.g), 0.0, 1.0);
        vec3 sheet = mix(vec3(0.985, 0.976, 0.953), uSheetColor, covers * 0.94);
        float s = vSheet.y / 0.42, u = vSheet.x / 0.42, pv = length(vec2(dFdx(s), dFdy(s))) + 1e-5, pu = length(vec2(dFdx(u), dFdy(u))) + 1e-5;
        sheet = mix(sheet, uSheetInk, hand(uHand, u, fract(s + 0.5) - 0.5, pu, pv, 0.72 * uDots) * smoothstep(0.34, 0.16, pv) * (vPiece > 2.5 ? 0.35 : 0.85));
        // Each piece of the fold has a tone of its own, laid on in strokes.
        float tone = vPiece < 0.5 ? 0.10 : vPiece < 1.5 ? 0.02 : vPiece < 2.5 ? 0.22 : vPiece < 3.5 ? 0.34 : 0.62;
        sheet = mix(sheet, mix(uSheetInk * 0.55, vec3(0.36, 0.35, 0.37), 0.6), tone * (0.62 + 0.75 * smoothstep(0.35, 0.7, hatch)));
        vec3 e = vEdge / (fwidth(vEdge) + 1e-6);
        float fold = vPiece < 2.5 ? 1.0 - smoothstep(0.8 * uDots, 1.9 * uDots, min(e.x, min(e.y, e.z))) : 0.0;
        sheet = mix(sheet, mix(uSheetInk * 0.6, vec3(0.30, 0.29, 0.29), 0.55), fold * (0.55 + 0.4 * grain.b));
        float lit = light(vAt, n, 0.55);
        for (int i = 0; i < uLamps; i++) lit += 0.62 * smoothstep(6.5, 1.5, length(uLamp[i].xyz - vAt)); // Paper lets some of the light in it through.
        float on = max(1.0 - fall(uNight, hatch), smoothstep(-0.07, 0.07, lit * 1.9 - 0.16 - (hatch - 0.5) * 0.8));
        vec3 unlit = mix(uPaper, sheet * sheet, 0.17); unlit = mix(unlit, uPaper * 1.5, fold * 0.5);
        oColor = vec4(mix(unlit, sheet, on), 1.0);
      }`,
  };

  class Crew {
    constructor(gl, grain) {
      this.gl = gl; this.grain = grain;
      this.friend = RS.program(gl, FRIEND.vertex, FRIEND.fragment); this.boat = RS.program(gl, BOAT.vertex, BOAT.fragment);
      const shape = (program, data, parts) => {
        const all = gl.createVertexArray(), stride = parts.reduce((sum, [, n]) => sum + n, 0) * 4; gl.bindVertexArray(all); RS.buffer(gl, data);
        let from = 0; for (const [name, n] of parts) { const at = program.place(name); if (at >= 0) { gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, n, gl.FLOAT, false, stride, from); } from += n * 4; }
        gl.bindVertexArray(null); return all;
      };
      this.square = shape(this.friend, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), [['aCorner', 2]]);
      this.hull = shape(this.boat, HULL, [['aAt', 3], ['aWay', 3], ['aSheet', 2], ['aPiece', 1], ['aEdge', 3]]);
    }

    boats(list, shared) {
      const { gl, boat } = this;
      boat.use().set({ ...shared, uGrain: 0 }); RS.bind(gl, 0, this.grain);
      gl.bindVertexArray(this.hull);
      for (const { matrix, sheet, ink, hand, night, lamps } of list) { boat.set({ uBoat: matrix, uSheetColor: sheet, uSheetInk: ink, uHand: hand, uNight: night, ...lamps }); gl.drawArrays(gl.TRIANGLES, 0, HULL.length / 12); }
      gl.bindVertexArray(null);
    }

    /** The friends, back to front: each { sheet, at, right, up, back, size, night, lamps }, with `shine` for how much its eyes show in the dark. */
    friends(list, shared) {
      const { gl, friend } = this;
      friend.use().set({ ...shared, uGrain: 0, uPicture: 1, uWays: 2, uSheet: SHEET }); RS.bind(gl, 0, this.grain);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.bindVertexArray(this.square);
      for (const { sheet, at, right, up, back, size, night, shine = 1, lamps } of list) {
        friend.set({ uAt: at, uRight: right, uUp: up, uBack: back, uSize: size / UNIT, uNight: night, uShine: shine, ...lamps });
        RS.bind(gl, 1, sheet.picture); RS.bind(gl, 2, sheet.ways);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.bindVertexArray(null); gl.depthMask(true); gl.disable(gl.BLEND);
    }
  }

  Object.assign(RS, { UNIT, DECK, Sheet, Crew, CAST_LIGHT: MOST });
})(globalThis.RuledSea = globalThis.RuledSea || {});

// pieces/ruled_sea/weather.js
/*
 * What is over the sea: the sky, the rain, and the small things that fly, fall and float about a boat.
 */
(function (RS) {
  'use strict';

  const SKY = `
    in vec2 vOn; out vec4 oColor;
    uniform vec3 uRight, uUp, uAhead, uDay, uDark, uDayRule, uDarkRule, uMargin, uMoonAt; uniform vec2 uLens; uniform float uDots, uNight, uStorm, uMoon, uStars, uTime, uMorning, uBearing, uRain;
    uniform sampler2D uGrain;
    float chance(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    ${RS.FALL}
    void main() {
      vec2 on = vOn * 2.0 - 1.0; vec3 way = normalize(uAhead + uRight * on.x * uLens.x + uUp * on.y * uLens.y);
      float up = asin(clamp(way.y, -1.0, 1.0)), round = atan(way.x, -way.z), pixel = uLens.y * 2.0 / float(textureSize(uGrain, 0).x) * 0.7;
      vec2 sheet = vec2(round, up), slant = mat2(0.766, -0.643, 0.643, 0.766) * sheet;
      vec4 grain = texture(uGrain, slant * vec2(1.3, 1.9)), broad = texture(uGrain, slant * vec2(0.35, 0.55) + vec2(uTime * 0.0012, 0.0));
      float hatch = 0.6 * grain.r + 0.4 * broad.r;
      // The morning rubs the graphite off from the horizon up.
      float night = fall(uNight, hatch) * smoothstep(-0.06, 0.06, up - uMorning * 1.4 + 0.30 + (hatch - 0.5) * 0.5);
      vec3 paper = mix(uDay, uDark, night), lead = mix(uDayRule, uDarkRule, night);
      // Cloud, in strokes that lie the way of the pencil.
      float cloud = uStorm * smoothstep(0.46, 0.74, 0.55 * broad.b + 0.35 * texture(uGrain, sheet * vec2(0.22, 0.5) + uTime * 0.0009).b + 0.25 * smoothstep(0.0, 0.5, up));
      vec3 color = mix(paper, lead, cloud * smoothstep(0.40, 0.66, grain.r + 0.18 * cloud) * mix(0.75, 0.42, night));
      // Rain far off hangs from the cloud to the horizon.
      float curtain = texture(uGrain, slant * vec2(0.9, 1.7) + vec2(uTime * 0.55, 0.0)).r * 0.62 + 0.38 * broad.b;
      color = mix(color, mix(uDayRule, vec3(0.80, 0.80, 0.78), night), uRain * smoothstep(0.30, 0.0, up) * smoothstep(0.50, 0.62, curtain) * 0.8);
      // Stars are where a point of the rubber has touched the sheet.
      vec2 cell = floor(sheet * 34.0), star = (cell + 0.2 + 0.6 * vec2(chance(cell), chance(cell + 9.0))) / 34.0;
      float size = (0.55 + 1.1 * pow(chance(cell + 5.0), 6.0)) * uDots, seen = step(0.62, chance(cell + 2.0)) * smoothstep(0.02, 0.10, up);
      vec2 off = (sheet - star) / fwidth(sheet);
      color = mix(color, vec3(0.93, 0.92, 0.88), (1.0 - smoothstep(size, size + 0.9, length(off))) * seen * uStars * night * (1.0 - cloud) * (0.55 + 0.45 * sin(uTime * (0.6 + chance(cell + 3.0)) + cell.x)));
      // The moon is a hole punched in the sheet, with the ring that mends one round it.
      float d = acos(clamp(dot(way, uMoonAt), -1.0, 1.0)), px = fwidth(d) + 1e-5, veil = smoothstep(0.42, 0.62, hatch * 0.6 + uMoon * 0.75 - 0.15);
      float ring = (1.0 - smoothstep(0.0, px, d - 0.066)) * smoothstep(0.0, px, d - 0.034), hole = 1.0 - smoothstep(0.0, px, d - 0.038);
      color = mix(color, uDark * 1.55 + 0.02 * grain.r, ring * veil * night * step(0.01, uMoon));
      color = mix(color, vec3(0.984, 0.960, 0.890) - 0.05 * smoothstep(0.55, 0.8, texture(uGrain, sheet * 3.0).b) , hole * veil * night * step(0.01, uMoon));
      // The margin goes on up the sheet, over the horizon.
      float m = abs(round - uBearing) / fwidth(round);
      color = mix(color, mix(uMargin, uMargin * 0.72, night), (1.0 - smoothstep(0.5 * uDots, 1.5 * uDots, m)) * (1.0 - 0.75 * uStorm) * (0.55 + 0.45 * grain.g) * (1.0 - hole * veil * night * step(0.01, uMoon)));
      color *= 1.0 - 0.05 * (texture(uGrain, gl_FragCoord.xy / 512.0 / uDots).g - 0.5);
      oColor = vec4(color, 1.0);
    }`;

  const RAIN = {
    vertex: `
      in vec2 aCorner; in vec4 aSeed; uniform float uTime, uRain, uAspect, uDots; uniform vec2 uSize, uDrift; out float vAlong; out float vNear;
      void main() { // Strokes on the glass between us and the sea, that fall the way of the pencil.
        float near = 0.35 + 0.65 * aSeed.z, fall = fract(aSeed.y + uTime * (0.75 + 1.1 * near)), side = fract(aSeed.x + uDrift.x * near - fall * 0.42 / uAspect);
        vec2 slope = normalize(vec2(-0.643, -0.766)), over = vec2(-slope.y, slope.x), run = slope * (0.045 + 0.10 * near) * uSize.y;
        vec2 at = vec2(side * 1.3 - 0.1, 1.15 - fall * 1.35) * uSize, p = at + run * aCorner.y + over * (aCorner.x - 0.5) * (1.6 + near) * uDots;
        vAlong = aCorner.y; vNear = near * step(aSeed.w, uRain);
        gl_Position = vec4(p / uSize * 2.0 - 1.0, 0.0, 1.0);
      }`,
    fragment: 'in float vAlong, vNear; out vec4 oColor; uniform vec3 uInk; void main() { float a = 0.55 * vNear * smoothstep(0.0, 0.25, vAlong) * smoothstep(1.0, 0.7, vAlong); oColor = vec4(uInk, 1.0) * a; }',
  };

  // The small things, each a mark of the pencil on a square of its own.
  const BITS = ['stroke', 'ring', 'diamond', 'leaf', 'flake', 'gull', 'fish', 'dot', 'moon', 'petal', 'plane'];
  const BIT = {
    vertex: `
      in vec2 aCorner; in vec4 aAt; in vec4 aTurn; in vec4 aInk; uniform mat4 uSeen; uniform vec3 uRight, uUp; out vec2 vOn; out vec4 vInk; flat out int vKind; flat out float vFlap;
      void main() { vOn = aCorner * 2.0 - 1.0; float c = cos(aTurn.x), s = sin(aTurn.x); vec2 p = mat2(c, s, -s, c) * (vOn * vec2(aTurn.z, 1.0)) * aAt.w;
        vInk = aInk; vKind = int(aTurn.y); vFlap = aTurn.w; gl_Position = uSeen * vec4(aAt.xyz + uRight * p.x + uUp * p.y, 1.0); }`,
    fragment: `
      in vec2 vOn; in vec4 vInk; flat in int vKind; flat in float vFlap; out vec4 oColor; uniform sampler2D uGrain;
      float arm(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, w = b - a; return length(q - w * clamp(dot(q, w) / dot(w, w), 0.0, 1.0)); }
      void main() {
        vec2 p = vOn; float px = fwidth(p.y) + 1e-4, thin = max(0.09, px * 0.9), d = 1.0;
        if (vKind == 0) d = abs(p.x) + 0.55 * abs(p.y) * abs(p.y) - 0.5;
        else if (vKind == 1) d = abs(length(p) - 0.86) - thin * 0.7;
        else if (vKind == 2) d = (abs(p.x) * 1.35 + abs(p.y) - 0.9) * 0.7;
        else if (vKind == 3) { d = max(length(p - vec2(0.62, 0.0)), length(p + vec2(0.62, 0.0))) - 1.05; d = max(d, -(abs(p.x) - thin * 0.5) + step(0.1, p.y)); d = min(d, max(abs(p.x) - thin * 0.55, max(p.y - 0.1, -1.0 - p.y))); }
        else if (vKind == 4) { for (int i = 0; i < 3; i++) { float a = float(i) * 1.0472; vec2 w = vec2(cos(a), sin(a)); d = min(d, arm(p, -w * 0.9, w * 0.9) - thin * 0.7); vec2 t = vec2(-w.y, w.x); for (float k = -1.0; k < 2.0; k += 2.0) { d = min(d, arm(p, w * 0.5 * k, (w * 0.78 + t * 0.24) * k) - thin * 0.6); d = min(d, arm(p, w * 0.5 * k, (w * 0.78 - t * 0.24) * k) - thin * 0.6); } } }
        else if (vKind == 5) { float x = abs(p.x), y = p.y - vFlap * (0.55 * sin(x * 2.4) - 0.1); d = max(abs(y - 0.10 * (1.0 - x)) - 0.10 * (1.0 - x) - 0.03, x - 0.96); }
        else if (vKind == 6) { vec2 q = p; q.y += 0.12 * sin(q.x * 3.0 + vFlap * 6.0); float body = max(abs(q.y) - 0.42 * (1.0 - q.x * q.x * 2.2), abs(q.x - 0.05) - 0.62); float tail = max(abs(q.y) - (-q.x - 0.48) * 1.1, max(-q.x - 0.98, q.x + 0.48)); d = min(body, tail) * 0.7; d = max(d, 0.055 - length(q - vec2(0.42, 0.07))); }
        else if (vKind == 7) d = length(p) - 0.62;
        else if (vKind == 8) d = max(length(p) - 0.9, 0.78 - length(p - vec2(0.42, 0.10)));
        else if (vKind == 9) d = length(vec2(p.x * 1.6, p.y + 0.5 * p.x * p.x)) - 0.8;
        else { d = max(max(p.y - 0.5 * (1.0 - p.x) * 0.9, -p.y - 0.12 * (1.0 - p.x)), -p.x - 0.9); d = max(d, -abs(p.y + 0.02) + thin * 0.3); }
        float a = (1.0 - smoothstep(-px, px, d)) * vInk.a * (0.72 + 0.28 * smoothstep(0.3, 0.6, texture(uGrain, gl_FragCoord.xy / 260.0).r));
        if (a < 0.01) discard;
        oColor = vec4(vInk.rgb, 1.0) * a;
      }`,
  };

  const MOST = 420, STROKES = 260;

  class Weather {
    constructor(gl, grain) {
      this.gl = gl; this.grain = grain; this.bits = [];
      this.sky = RS.program(gl, RS.FLAT.replace('0.0, 1.0); }', '0.9999, 1.0); }'), SKY); this.rain = RS.program(gl, RAIN.vertex, RAIN.fragment); this.bit = RS.program(gl, BIT.vertex, BIT.fragment);
      this.corners = RS.buffer(gl, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
      const square = (program, add) => { const all = gl.createVertexArray(); gl.bindVertexArray(all); gl.bindBuffer(gl.ARRAY_BUFFER, this.corners); const at = program.place('aCorner'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); add?.(); gl.bindVertexArray(null); return all; };
      const each = (program, name, stride, from) => { const at = program.place(name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 4, gl.FLOAT, false, stride, from); gl.vertexAttribDivisor(at, 1); };
      this.whole = square(this.sky);
      let seed = 5; const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      this.drops = square(this.rain, () => { RS.buffer(gl, Float32Array.from({ length: STROKES * 4 }, random)); each(this.rain, 'aSeed', 16, 0); });
      this.data = new Float32Array(MOST * 12);
      this.flock = square(this.bit, () => { this.list = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.list); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW); each(this.bit, 'aAt', 48, 0); each(this.bit, 'aTurn', 48, 16); each(this.bit, 'aInk', 48, 32); });
    }

    /** Runs a program over the whole of what is drawn into. The program is set by whoever asks. */
    square() { const { gl } = this; gl.bindVertexArray(this.whole); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null); }

    drawSky(values) {
      const { gl } = this;
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false);
      this.sky.use().set({ ...values, uGrain: 0 }); RS.bind(gl, 0, this.grain); this.square();
      gl.depthMask(true); gl.depthFunc(gl.LESS);
    }

    drawRain(values) {
      if (values.uRain < 0.01) return;
      const { gl } = this;
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      this.rain.use().set(values); gl.bindVertexArray(this.drops); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, STROKES); gl.bindVertexArray(null);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    }

    /**
     * Lets something go: { kind, at: [x, y, z], by: [x, y, z] its speed, falls, drag, size, grows, ink: [r, g, b], turn, spins, lasts, after, flaps, float }.
     * What `floats` stays on the water, whose height `under(x, z)` gives. It is seen from `after` seconds on, for as long as it `lasts`.
     */
    let(bit) { if (this.bits.length < MOST) this.bits.push({ by: [0, 0, 0], falls: 0, drag: 0, size: 0.3, grows: 0, turn: 0, spins: 0, lasts: 2, after: 0, flaps: 0, wide: 1, age: 0, ...bit, at: bit.at.slice() }); }

    step(dt, under) {
      for (const b of this.bits) {
        if ((b.after -= dt) > 0) continue;
        b.age += dt; b.by[1] -= b.falls * dt;
        const slow = Math.exp(-b.drag * dt);
        for (let i = 0; i < 3; i++) { b.by[i] *= slow; b.at[i] += b.by[i] * dt; }
        if (b.sways) b.at[0] += Math.sin(b.age * b.sways + b.turn * 3) * dt * 0.9;
        if (b.floats) b.at[1] = under(b.at[0], b.at[2]) + b.floats;
        b.turn += b.spins * dt; b.size += b.grows * dt;
      }
      this.bits = this.bits.filter((b) => b.age < b.lasts);
    }

    drawBits(values) {
      const { gl, data, bits } = this; let n = 0;
      for (const b of bits) {
        if (b.after > 0) continue;
        const k = b.age / b.lasts, seen = Math.min(1, k * 8) * Math.min(1, (1 - k) * 3);
        data.set([...b.at, b.size, b.along ? Math.atan2(b.by[1], b.by[0]) - (b.kind === 'stroke' ? Math.PI / 2 : 0) : b.turn, BITS.indexOf(b.kind), b.wide, b.flaps ? Math.sin(b.age * b.flaps + b.size * 40) : 0, ...b.ink, seen * (b.faint ?? 1)], n++ * 12);
      }
      if (!n) return;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.list); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * 12));
      this.bit.use().set({ ...values, uGrain: 0 }); RS.bind(gl, 0, this.grain);
      gl.bindVertexArray(this.flock); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.bindVertexArray(null);
      gl.depthMask(true); gl.disable(gl.BLEND);
    }
  }

  Object.assign(RS, { Weather });
})(globalThis.RuledSea = globalThis.RuledSea || {});

// pieces/ruled_sea/fleet.js
/*
 * The fleet: what each friend brings to the sea. All of it is taken from how the friend is drawn, which its owner gave: colors of its palette by
 * name, and what it wears. Nobody is given a word, a story or a temper.
 *
 *   ink     the color of its rule, on the page and in the light of its lamp
 *   sheet   the paper its boat is folded from: a color of its palette, thinned to a tint
 *   hand    how it would draw one rule (sea.js, HANDS)
 *   does    what it does when a light reaches it, as a pose at `t` seconds
 *   brings  what comes of it on the page about its boat (voyage.js)
 */
(function (RS) {
  'use strict';
  const PF = globalThis.PhyFriends, { smooth, clamp } = PF.space;

  /** From 0 to 1 and back, between two times. */
  const between = (t, from, to, ease = 0.35) => smooth(from, from + ease, t) * (1 - smooth(to - ease, to, t));
  const feel = (name, k) => (k > 0.01 ? { feel: name, strength: k } : {});
  const waves = (t, k, side = 'R', high = [92, 18, 26]) => ({ arms: { [side]: { to: [high[0] + 13 * Math.sin(t * 9), high[1] - 5 * Math.cos(t * 9), high[2]], k } } });
  const both = (t, k) => ({ arms: { L: { to: [94 + 11 * Math.sin(t * 9), 8, 24], k }, R: { to: [94 - 11 * Math.sin(t * 9), 8, 24], k } } });
  const hops = (t, from, high, each = 0.62, n = 2) => { const u = (t - from) / each; return u < 0 || u > n ? 0 : high * 4 * (u % 1) * (1 - (u % 1)); };

  const FLEET = {
    jiaoyue: { ink: 'purple', sheet: 'glow', hand: 'moons', brings: 'moon', // The big purple tail does the talking.
      does: (t) => { const k = between(t, 0.3, 4.6); return { ...feel('happy', between(t, 0.5, 3.4)), ...waves(t, k), tail: 8 + 30 * Math.sin(t * 8.5) * between(t, 0.2, 5.5), hop: hops(t, 0.5, 26) }; } },
    howdi: { ink: 'glow', sheet: 'ice', hand: 'wind', brings: 'howl',
      does: (t) => { const k = between(t, 1.2, 3.8); return { head: { pitch: 27 * k }, ears: 12 * k, mouth: k > 0.5 ? 'o' : undefined, blink: 0.95 * k, ...both(t, between(t, 0.1, 1.2, 0.25)), tail: 10 * Math.sin(t * 6) }; } },
    yuanyuan: { ink: 'red', sheet: 'pale', hand: 'cord', brings: 'firework',
      does: (t) => { const k = between(t, 0.7, 4.2); return { ...feel('surprised', between(t, 0.7, 1.5, 0.2) * 0.9), ...(t > 1.5 ? feel('pleased', between(t, 1.6, 4.4)) : {}), head: { pitch: 20 * k, yaw: 6 * k }, look: [0, -0.8 * k], tail: 14 * Math.sin(t * 3) }; } },
    phy: { ink: 'iris', sheet: 'white', hand: 'crumbs', brings: 'rings',
      does: (t) => ({ ...feel('happy', between(t, 0.4, 3.2)), ...waves(t, between(t, 0.2, 3.6)), tail: 8 + 18 * Math.sin(t * 7) * between(t, 0, 4), hop: hops(t, 0.4, 22) }) },
    fruit: { ink: 'hair', sheet: 'mask', hand: 'wings', brings: 'howl',
      does: (t) => { const k = between(t, 1.5, 4.0); return { head: { pitch: 26 * k }, ears: 10 * k, mouth: k > 0.5 ? 'o' : undefined, blink: 0.95 * k, hop: hops(t, 0.2, 30, 0.7, 1), ...waves(t, between(t, 0.1, 1.3)) }; } },
    yuda: { ink: 'fur', sheet: 'blush', hand: 'wave', brings: 'howl',
      does: (t) => { const k = between(t, 1.8, 4.3); return { head: { pitch: 26 * k }, ears: 10 * k, mouth: k > 0.5 ? 'o' : undefined, blink: 0.95 * k, ...waves(t, between(t, 0.2, 1.6)), tail: 14 * Math.sin(t * 7) }; } },
    terry: { ink: 'felt', sheet: 'fur', hand: 'stitches', brings: 'bounce',
      does: (t) => { const h = hops(t, 0.2, 46, 0.7, 4); return { hop: h, squash: h < 6 && t > 0.2 && t < 3 ? 0.10 : 0, ears: -h * 0.75, ...feel('laugh', between(t, 0.3, 3.2)) }; } },
    brian: { ink: 'rust', sheet: 'white', hand: 'type', brings: 'planes',
      does: (t) => ({ ...waves(t, between(t, 0.2, 3.4), 'R', [70, -34, 34]), ...feel('pleased', between(t, 0.6, 3.6)), head: { roll: 8 * between(t, 0.4, 3.2) } }) }, // A paw to the brim of his cap.
    mumuyou: { ink: 'iris', sheet: 'hair', hand: 'lozenges', brings: 'diamonds',
      does: (t) => ({ ...feel('shy', between(t, 0.3, 3.6)), tail: 16 * Math.sin(t * 5) }) },
    kevin: { ink: 'blue', sheet: 'fur', hand: 'bolt', brings: 'sparks',
      does: (t) => ({ ...feel('surprised', between(t, 0.15, 1.0, 0.12)), ...(t > 1 ? feel('happy', between(t, 1.0, 3.6)) : {}), hop: hops(t, 0.15, 40, 0.5, 1), tail: 12 + 20 * Math.sin(t * 9) * between(t, 1, 4) }) },
    bardell: { ink: 'crimson', sheet: 'cream', hand: 'syrup', brings: 'leaves',
      does: (t) => ({ ...feel('laugh', between(t, 0.4, 3.0)), tail: 8 + 30 * Math.sin(t * 11) * between(t, 0.1, 4.5), hop: hops(t, 0.3, 18, 0.45, 4) }) },
    weiwei: { ink: 'brown', sheet: 'peach', hand: 'brush', brings: 'embers',
      does: (t) => ({ ...feel('happy', between(t, 0.4, 3.6)), ...waves(t, between(t, 0.3, 3.4)), tail: { yaw: 26 * Math.sin(t * 3.4) * between(t, 0, 4.6), pitch: -10 } }) },
    mosing: { ink: 'fur', sheet: 'white', hand: 'spots', brings: 'breath',
      does: (t) => { const k = between(t, 0.9, 2.9); return { head: { pitch: 14 * k, yaw: 16 * k }, mouth: k > 0.5 ? 'o' : undefined, ears: -10 * k, ...(t > 3 ? feel('pleased', between(t, 3.0, 5.0)) : {}), tail: 16 * Math.sin(t * 4) }; } },
    yawei: { ink: 'teal', sheet: 'mist', hand: 'bands', brings: 'clouds',
      does: (t) => { const k = between(t, 0.8, 2.8); return { head: { pitch: 16 * k, yaw: -14 * k }, mouth: k > 0.5 ? 'o' : undefined, ...(t > 2.8 ? feel('happy', between(t, 2.8, 4.8)) : {}), tail: 14 * Math.sin(t * 4) }; } },
    cowosus: { ink: 'leaf', sheet: 'gold', hand: 'leaves', brings: 'pineapple',
      does: (t) => ({ ...feel('happy', between(t, 0.3, 3.4)), ...both(t, between(t, 0.2, 2.6)), hop: hops(t, 0.3, 30, 0.6, 3), tail: 24 * Math.sin(t * 9) * between(t, 0, 4) }) },
    raze: { ink: 'teal', sheet: 'hood', hand: 'sound', brings: 'beat',
      does: (t) => { const k = between(t, 0.3, 5.0), beat = Math.sin(t * 2 * Math.PI * 1.7); return { ...feel('pleased', k), head: { pitch: 9 * k * beat, roll: 5 * k * Math.sin(t * Math.PI * 1.7) }, crouch: 3 * k * Math.max(0, beat), tail: 14 * beat * k }; } },
    tanyuan: { ink: 'hoodie', sheet: 'white', hand: 'beads', brings: 'bubbles',
      does: (t) => ({ ...feel('curious', between(t, 0.4, 2.2)), ...(t > 2.2 ? feel('happy', between(t, 2.2, 4.4)) : {}), tail: 8 + 24 * Math.sin(t * 9) * between(t, 1.8, 5) }) },
    alfie: { ink: 'red', sheet: 'blush', hand: 'tabby', brings: 'fish',
      does: (t) => { const u = clamp((t - 0.7) / 1.5, 0, 1), k = between(t, 0.4, 2.8); return { ...feel('surprised', between(t, 0.7, 2.0, 0.2) * 0.9), ...(t > 2.4 ? feel('pleased', between(t, 2.4, 4.4)) : {}), head: { yaw: (-34 + 68 * u) * k, pitch: 40 * u * (1 - u) * k }, look: [(-1 + 2 * u) * k, 0], tail: 12 * Math.sin(t * 7) }; } },
    teni: { ink: 'teal', sheet: 'fur', hand: 'diamonds', brings: 'snow',
      does: (t) => ({ ...feel('happy', between(t, 1.6, 4.2)), head: { pitch: 15 * between(t, 0.2, 1.8) }, arms: { R: { to: [66, 30, 48], k: between(t, 0.4, 3.8) } }, tail: 12 * Math.sin(t * 3) }) },
    whitedeer: { ink: 'navy', sheet: 'white', hand: 'collar', brings: 'gulls',
      does: (t) => ({ arms: { R: { to: [56, -34, 44], k: between(t, 0.25, 2.8, 0.25) } }, ...(t > 2.7 ? feel('happy', between(t, 2.7, 4.6)) : {}), head: { pitch: 4 * between(t, 0.25, 2.8) } }) }, // A sailor's salute.
    claude: { ink: 'fur', sheet: 'laptop', hand: 'code', brings: 'nothing',
      does: (t) => ({ arms: { R: 34 * between(t, 0.7, 3.0) * (1 + 0.5 * Math.sin(t * 9)), L: 0 }, look: [0, -0.4 * between(t, 0.4, 3)], feel: t > 0.8 && t < 3 ? 'happy' : 'plain' }) },
  };

  const parts = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  /** A color of a friend's palette, dark enough to be read as a line on paper. */
  function inkOf(id, dusk = false) { const [L, C, h] = PF.toOklch(PF.specOf(id).palette[FLEET[id].ink]); return parts(PF.toHex([dusk ? Math.max(L, 0.76) : Math.min(L, 0.62), Math.max(C, L < 0.4 ? 0 : 0.07), h])); }
  /** The paper of a boat: the same hue, thinned. */
  function sheetOf(id) { const [L, C, h] = PF.toOklch(PF.specOf(id).palette[FLEET[id].sheet]); return parts(PF.toHex([Math.max(0.90, Math.min(L, 0.965)), Math.min(C, 0.085), h])); }

  Object.assign(RS, { FLEET, between, inkOf, sheetOf, partsOf: parts });
})(globalThis.RuledSea = globalThis.RuledSea || {});

// pieces/ruled_sea/sound.js
/*
 * What the sea sounds like: noise, filtered as it goes. There is no music in it, only water, wind, rain, a match, a bell on a boat and a rule that is plucked.
 * It starts with the reader's first touch, as browsers ask, and is quiet whenever the page is out of sight.
 */
(function (RS) {
  'use strict';

  class Sound {
    constructor() { this.on = true; this.ctx = null; }

    /** Call it from a click or a key. */
    wake() {
      if (this.ctx) { if (this.on && this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Context) return;
      try { this.ctx = new Context(); } catch { return; }
      const { ctx } = this, long = 4 * ctx.sampleRate, noise = this.noise = ctx.createBuffer(1, long, ctx.sampleRate), data = noise.getChannelData(0);
      let last = 0;
      for (let i = 0; i < long; i++) { last = (last + 0.035 * (Math.random() * 2 - 1)) / 1.02; data[i] = 0.55 * last * 6 + 0.35 * (Math.random() * 2 - 1); }
      for (let i = 0; i < 2000; i++) { const k = i / 2000; data[i] = data[i] * k + data[long - 2000 + i] * (1 - k); }
      this.out = ctx.createGain(); this.out.gain.value = 0;
      const soft = ctx.createDynamicsCompressor(); this.out.connect(soft); soft.connect(ctx.destination);
      const voice = (type, frequency, Q) => { const from = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(); from.buffer = noise; from.loop = true; from.playbackRate.value = 0.9 + Math.random() * 0.2; Object.assign(filter, { type }); filter.frequency.value = frequency; filter.Q.value = Q; gain.gain.value = 0; from.connect(filter); filter.connect(gain); gain.connect(this.out); from.start(0, Math.random() * 3); return { filter, gain: gain.gain }; };
      this.deep = voice('lowpass', 260, 0.4); this.wash = voice('bandpass', 900, 0.6); this.wind = voice('bandpass', 420, 3.2); this.rain = voice('highpass', 3400, 0.3);
      this.set(this.on);
    }

    set(on) {
      this.on = on;
      if (!this.ctx) return;
      if (on) this.ctx.resume();
      this.out.gain.setTargetAtTime(on ? 0.8 : 0, this.ctx.currentTime, 0.25);
    }
    hush(away) { if (!this.ctx) return; if (away) this.ctx.suspend(); else if (this.on) this.ctx.resume(); }

    /** The weather, every frame: { swell, storm, night, rain, moon, front, speed, sheet }. */
    mood({ swell, storm, rain, moon, front, speed, sheet }) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime, slow = 0.5 + 0.5 * Math.sin(t * 0.83) * Math.sin(t * 0.31 + 1), calm = 1 - Math.min(1, front), to = (gain, value) => gain.setTargetAtTime(value, t, 0.25);
      to(this.deep.gain, sheet ? 0 : (0.30 * swell + 0.30 * storm) * (0.5 + 0.5 * slow) * calm);
      to(this.wash.gain, sheet ? 0.004 : (0.05 + 0.07 * swell * slow + 0.012 * speed) * (0.35 + 0.65 * calm));
      this.wash.filter.frequency.setTargetAtTime(600 + 700 * slow + 40 * speed, t, 0.3);
      to(this.wind.gain, (0.05 + 0.30 * storm) * (1 - 0.5 * moon) * (sheet ? 0 : calm)); this.wind.filter.frequency.setTargetAtTime(300 + 260 * (0.5 + 0.5 * Math.sin(t * 0.47)) + 180 * storm, t, 0.5);
      to(this.rain.gain, 0.16 * rain);
    }

    /** A burst of the noise: { type, from, to } its filter, in Hz, `loud` and `long`. */
    puff({ type = 'bandpass', from, to = from, Q = 0.8, loud, long, after = 0 }) {
      if (!this.ctx || !this.on) return;
      const { ctx } = this, t = ctx.currentTime + after, source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      source.buffer = this.noise; filter.type = type; filter.Q.value = Q; filter.frequency.setValueAtTime(from, t); filter.frequency.exponentialRampToValueAtTime(to, t + long);
      gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(loud, t + Math.min(0.03, long / 5)); gain.gain.exponentialRampToValueAtTime(0.0001, t + long);
      source.connect(filter); filter.connect(gain); gain.connect(this.out); source.start(t, Math.random() * 3, long + 0.05);
    }
    tone({ at, loud, long, after = 0, type = 'sine', slide = 1 }) {
      if (!this.ctx || !this.on) return;
      const { ctx } = this, t = ctx.currentTime + after, source = ctx.createOscillator(), gain = ctx.createGain();
      source.type = type; source.frequency.setValueAtTime(at, t); if (slide !== 1) source.frequency.exponentialRampToValueAtTime(at * slide, t + long);
      gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(loud, t + 0.008); gain.gain.exponentialRampToValueAtTime(0.0001, t + long);
      source.connect(gain); gain.connect(this.out); source.start(t); source.stop(t + long + 0.05);
    }

    strike(k = 1) { this.puff({ from: 5200, to: 2300, loud: 0.30 * k, long: 0.16 }); this.puff({ from: 900, to: 380, Q: 0.5, loud: 0.34 * k, long: 0.75, after: 0.08 }); }
    splash(k = 1) { this.puff({ type: 'lowpass', from: 1500, to: 260, loud: 0.7 * k, long: 0.7 }); this.puff({ from: 3000, to: 1300, loud: 0.13 * k, long: 0.4, after: 0.05 }); }
    /** A small bell, as a boat has: each a little different, with partials that are out of tune with one another. */
    bell(i, k = 1) { const at = 1180 + ((i * 197) % 760); [[1, 0.075, 1.7], [2.43, 0.035, 1.0], [4.1, 0.014, 0.5]].forEach(([by, loud, long]) => this.tone({ at: at * by, loud: loud * k, long })); }
    thud(k = 1) { this.tone({ at: 92, loud: 0.5 * k, long: 0.24, slide: 0.5 }); this.puff({ type: 'lowpass', from: 420, to: 120, loud: 0.3 * k, long: 0.16 }); }
    burst() { this.puff({ type: 'lowpass', from: 700, to: 90, loud: 0.9, long: 0.9 }); for (let i = 0; i < 14; i++) this.puff({ from: 4600, loud: 0.05, long: 0.05, after: 0.5 + Math.random() * 1.1 }); }
    /** A rule of the page as a string, the shorter the higher it is on the sheet. */
    pluck(k) {
      if (!this.ctx || !this.on) return;
      const { ctx } = this, STEPS = [0, 2, 4, 7, 9], n = 20 - k, at = 196 * 2 ** ((STEPS[n % 5] + 12 * Math.floor(n / 5)) / 12), kept = (this.strings ||= {}), size = Math.round(ctx.sampleRate / at);
      kept[k] ||= (() => { const long = Math.round(ctx.sampleRate * 1.1), one = ctx.createBuffer(1, long, ctx.sampleRate), d = one.getChannelData(0); for (let i = 0; i < size; i++) d[i] = (Math.random() * 2 - 1) * 0.6; for (let i = size; i < long; i++) d[i] = 0.4965 * (d[i - size] + d[i - size + 1 > i - 1 ? i - 1 : i - size + 1]); return one; })();
      const source = ctx.createBufferSource(), gain = ctx.createGain(), filter = ctx.createBiquadFilter(); source.buffer = kept[k]; filter.type = 'lowpass'; filter.frequency.value = 2600; gain.gain.value = 0.20; source.connect(filter); filter.connect(gain); gain.connect(this.out); source.start();
    }
  }

  RS.Sound = Sound;
})(globalThis.RuledSea = globalThis.RuledSea || {});

// pieces/ruled_sea/voyage.js
/*
 * The voyage: where everybody is, what the camera sees and what happens next.
 *
 * It goes `push` (the sheet that the reader was looking at begins to swell, and a boat folds up out of the rule under whoever takes it), `sea` (by day, through the
 * weather and into the night, where the others are), `crest` (all of the lights at once), `dawn` (the page goes flat again) and `sheet` (the same page as before).
 * `step(dt)` does all of it, from what `push` and `lift` say the reader does, and keeps to one stream of chance, so that it comes out the same every time.
 *
 * Whoever is met takes their own place in the fleet at once: it floats in the rows and columns of the sheet, in the order of the cast (cast.js), with a lane open
 * down it for the boat that leads. So when the morning comes there is nothing to sort out: the lane has closed, and the fleet comes down on the rules as it is.
 *
 * Strangers have water between them: boats keep APART from middle to middle, and what comes closer is carried off, never touched.
 */
(function (RS) {
  'use strict';
  const PF = globalThis.PhyFriends, { cast } = PF, { clamp, mix, mix3, smooth, dot, cross, unit, add } = PF.space, { FLEET, between, partsOf: hex } = RS;
  const RAD = Math.PI / 180, UP = [0, 1, 0];
  const APART = 11.4; // Rules between the middles of two boats, each 8.2 long: their tips keep 3, which is four times what two strangers must have.
  const FULL = 21; // Everybody.
  const PAPER = { day: hex('#fbf9f3'), dark: hex('#292a30'), night: hex('#5a6270'), moonlit: hex('#6f7a8b'), cream: hex('#fcf4e0') };
  // What the weather makes of the paper and its rules: of the sheet, and of the dark sheet, which goes to sea at dusk.
  const WEATHER = [{ sea: hex('#7da2be'), storm: hex('#c4c1ba'), lead: hex('#54555a') }, { sea: hex('#6b8299'), storm: hex('#33343a'), lead: hex('#7b828c') }];
  const LENS = 38 * RAD;
  // Who is met after whom, and how far to the side; the first to answer is the first of these who is not at the helm.
  const FIRST = ['jiaoyue', 'phy'];
  const MEET = [['whitedeer', -15, 34], ['howdi', 13, 29], ['yuanyuan', -10, 30], ['terry', 16, 28], ['yuda', -19, 28], ['fruit', -7, 2], ['raze', 15, 30], ['brian', -14, 27], ['alfie', 9, 28], ['bardell', -17, 26], ['mumuyou', 14, 24], ['kevin', -6, 26],
    ['tanyuan', 18, 24], ['teni', -16, 24], ['mosing', 7, 26], ['weiwei', -11, 25], ['cowosus', 15, 22], ['yawei', -18, 24], ['claude', 6, 30]];
  // How the fleet floats, on a wide sheet and on a tall one: rules from one boat to the next across and down, half the width of the lane, how far ahead of whoever leads the
  // first row is, and how broad the one great swell is that carries them all: they lie on the near side of it, as on the steps of a theatre.
  const FLOATS = { wide: { across: 15, down: 14, lane: 17, ahead: 36, broad: 36 }, tall: { across: 13.5, down: 12.5, lane: 14.5, ahead: 40, broad: 74 } };
  const ease = (rate, dt) => 1 - Math.exp(-rate * dt);

  class Voyage {
    /** `lie()` says how the sheet lies in the window: { rule, middle, seats: { id: [x, z] }, across, apart, size, span, dusk, paper: { day, rule, margin }, write() }, in rules from its margin line. */
    constructor(canvas, { lie, calm = false, ui = {}, sound = null }) {
      this.canvas = canvas; this.calm = calm; this.ui = ui; this.sound = sound; this.lie = lie;
      const gl = this.gl = RS.context(canvas);
      if (!gl) throw new Error('This browser has no WebGL 2.');
      this.glass = RS.glass(gl, (globalThis.devicePixelRatio || 1) > 1.4 ? 2 : 4); this.sea = new RS.Sea(gl); this.crew = new RS.Crew(gl, this.sea.grain); this.weather = new RS.Weather(gl, this.sea.grain);
      this.ids = cast.order.filter((id) => FLEET[id] && PF.specs[id]);
      this.sheets = {};
      this.inks = Object.fromEntries(this.ids.map((id) => [id, { ink: RS.inkOf(id), sheet: RS.sheetOf(id), hand: RS.HANDS.indexOf(FLEET[id].hand) }]));
      this.lamps = new Float32Array(FULL * 4); this.lampInks = new Float32Array(FULL * 3); this.lampHands = new Int32Array(FULL);
      this.ownHands = new Int32Array(this.ids.map((id) => this.inks[id].hand));
    }

    chance() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }

    /** The sheet begins to swell under somebody. */
    begin(captain) {
      const id = this.ids.includes(captain) ? captain : cast.host;
      Object.assign(this, { seed: 20261223, mode: 'push', since: 0, clock: 0, lit: 0, far: 0, mood: { swell: 0, night: 0, storm: 0, rain: 0, moon: 0, stars: 0, wild: 0 }, front: -1e4, morning: 0, great: 0, crestZ: 0, owned: 0, focus: null, lastFocus: null, named: null, flash: null, last: null, lifted: false, hinted: false, queue: null, moonrise: false, plans: [], close: 0, idle: 0, first: null, drive: null, lane: 1 });
      this.weather.bits = []; this.steer = [0, 0];
      this.near = null; this.turned = this.side = this.risen = 0;
      const { seats, middle, rule, size, dusk, across } = this.sheet = this.lie();
      this.ownInks = new Float32Array(this.ids.flatMap((id) => RS.inkOf(id, dusk)));
      this.boats = this.ids.map((who, i) => ({ id: who, i, col: i % across, row: Math.floor(i / across), x: 0, z: 0, vx: 0, vz: 0, y: 0, vy: 0, up: UP, heading: 0, size: 1, fold: 1, met: null, glow: 0, raise: 0, lifts: 0, seed: (i * 7.31) % 6.28, yaw: 0, drawn: -9, home: null, looks: [0, 0], shy: this.chance() }));
      const c = this.captain = this.boats.find((b) => b.id === id);
      Object.assign(c, { met: 0, x: seats[id][0], z: seats[id][1], size, fold: 0, glow: dusk ? 1 : 0 });
      this.from = c.z; this.floats = across > 3 ? FLOATS.wide : FLOATS.tall; this.order = [c.x, c.z - this.floats.ahead];
      this.sea.write(this.sheet.write(id)); // What is on the sheet goes to sea with it.
      this.inkAt = [middle[0] - this.wide / 2 / rule, middle[1] - this.tall / 2 / rule, this.wide / rule, this.tall / rule];
      this.sea.ripples.touch(c.x, c.z, 3, 1.4); this.sound?.splash();
      this.ui.begin?.(id);
    }

    get wide() { return this.canvas.clientWidth || innerWidth; } get tall() { return this.canvas.clientHeight || innerHeight; }
    /** Height of the lens: a window that is upright sees as far to the sides as it can. */
    get lens() { const aspect = this.wide / this.tall; return Math.min(66 * RAD, Math.max(LENS, 2 * Math.atan(Math.tan(23 * RAD) / aspect))); }

    /** Somebody's place in the fleet, from `order`, where the lane is and the first row. The boats of the column of whoever leads lie on the emptier side of the lane, and come back into it as it closes. */
    afloat(b) {
      const { floats: { across, down, lane }, captain: c, order: [x, z] } = this, left = c.col < this.sheet.across / 2, by = b.col - c.col, side = by || (left ? -1 : 1);
      return [x + (b === c ? 0 : mix(by * across, side < 0 ? (by + (left ? 0 : 1)) * across - lane : (by - (left ? 1 : 0)) * across + lane, this.lane)), z + b.row * down];
    }

    /** Where everybody comes down on the page: at their own seats, some rules further on, under where they float. */
    settle() {
      const { captain: c, floats } = this, sheet = this.sheet = this.lie(), first = Math.round(this.order[1] + (floats.down * (Math.ceil(FULL / sheet.across) - 1)) / 2 - sheet.middle[1]);
      for (const b of this.boats) { b.from = [b.x, b.z]; b.berth = [sheet.seats[b.id][0], sheet.seats[b.id][1] + first]; }
      this.last = { ...sheet, middle: [sheet.middle[0], sheet.middle[1] + first], first: this.boats[0].berth[1] };
      return this.last;
    }

    // ---- What the reader does

    /** The reader, or whoever sails for them, wants to go this way: [right, down the page], up to 1 long. */
    push(way) { this.steer = way; if (Math.hypot(...way) > 0.1) this.idle = 0; }
    /** Lifts the lantern of whoever is at the helm, who also does what is their own to do, by day or by night; `only` lifts it and no more. */
    lift(only = false) {
      this.idle = 0;
      const c = this.captain;
      if (!only && (this.mode === 'push' || this.mode === 'sea') && !(this.clock - c.shows < 4.6)) { c.shows = c.greets = this.clock; this.brings(c, FLEET[c.id].brings); }
      if (this.mood.night < 0.35 || this.mode === 'dawn' || this.mode === 'sheet' || c.lifts > 0.5) return;
      c.lifts = 1.9; this.lifted = true; this.sound?.strike(); this.sea.ripples.touch(c.x, c.z, 2.4, 0.9);
      for (const b of this.boats) if (!b.met && Math.hypot(b.x - c.x, b.z - c.z) < 130) b.glint = 1.6; // Eyes give a light back.
      for (const b of this.boats) if (b.met !== null && b !== c && this.clock - b.met > 4) this.later(0.35 + Math.hypot(b.x - c.x, b.z - c.z) * 0.02, () => { b.lifts = Math.max(b.lifts, 1.3); this.sound?.bell(b.i, 0.12); }); // And whoever has a lamp lifts it too, the nearest first.
    }
    // ---- Time

    get water() { return { t: this.clock, swell: this.mood.swell, front: this.front, great: this.great, crest: this.crestZ, broad: this.floats.broad }; }

    step(dt) {
      this.clock += dt; this.since += dt; this.idle += dt;
      const { mood, captain: c } = this;
      if (this.mode === 'push' || this.mode === 'sea') this.far = Math.max(this.far, this.from - c.z);
      this.moods(dt); this.story(dt); this.sail(dt); this.look(dt); this.wake(dt);
      const due = this.plans.filter(([at]) => at <= this.clock); this.plans = this.plans.filter(([at]) => at > this.clock); for (const [, does] of due) does();
      this.weather.step(dt, (x, z) => RS.under(x, z, this.water).y);
      this.sound?.mood({ ...mood, front: this.morning, speed: Math.hypot(c.vx, c.vz), sheet: this.mode === 'sheet' });
    }

    /** The weather goes by how far they have come. */
    moods(dt) {
      const { mood, far, mode } = this, to = (name, value, rate) => { mood[name] += (value - mood[name]) * ease(rate, dt); }, seaward = mode === 'sea' || mode === 'push';
      if (seaward) {
        const storm = smooth(42, 104, far) * (1 - mood.moon * 0.85), night = smooth(84, 142, far);
        to('storm', storm, 1.2); to('night', night, 0.9); to('rain', smooth(66, 116, far) * (1 - (this.moonrise ? 1 : 0)), this.moonrise ? 1.6 : 0.8);
        to('swell', (this.calm ? 0.35 : 1) * (0.90 + 0.44 * storm - 0.05 * mood.moon) * smooth(0, 4, mode === 'push' ? this.since : 9), 1.4);
        to('wild', smooth(0.6, 3.6, mode === 'push' ? this.since : 9), 3);
        to('stars', this.moonrise ? 1 : 0, 0.5);
      }
      if (this.moonrise) mood.moon = Math.min(1, mood.moon + dt / 5);
    }

    story(dt) {
      const { captain: c, mood } = this;
      if (this.mode === 'push' && this.since > 4.6) { this.mode = 'sea'; this.since = 0; }
      if (this.mode === 'sea') {
        if (!this.first && this.far > 132) { // The first to answer is out there by the time it is dark.
          const b = this.first = this.boats.find((b) => b.id === FIRST.find((id) => id !== c.id));
          this.berth(b, c.x + (c.x > 24 ? -10 : 9), c.z - 58);
        }
        if (!this.hinted && mood.night > 0.8 && !this.lifted) { this.hinted = true; this.ui.hint?.(RS.touch ? 'tap: the lantern.' : 'press space, or click: the lantern.'); }
        if (this.first?.met && this.first.met + 1.5 < this.clock && !this.queue) { // The rest lie along the way from there.
          let z = Math.min(c.z, this.first.z) - 40; const x = clamp(c.x, -12, 40);
          this.queue = MEET.map(([id, dx, dz], i) => { z -= i ? dz : 0; return { id: id === c.id ? FIRST[1] : id, x: x * 0.4 + 8 + dx, z }; }).filter(({ id }) => id !== this.first.id);
          for (const { id, x, z } of this.queue) { const b = this.boats.find((b) => b.id === id); if (b && b !== c && !b.home) this.berth(b, x, z); }
        }
        for (const b of this.boats) if (b.met === null && b.home && b.z > c.z + 17) { // Whoever has been passed by is met further on.
          const last = Math.min(c.z - 56, ...this.boats.filter((o) => o.met === null && o.home && o !== b).map((o) => o.home[1]));
          this.berth(b, clamp(c.x, -20, 44) + (this.chance() < 0.5 ? -9 : 9), last - 24);
        }
        this.answers();
        if (this.lit === this.boats.length - 1 && this.clock > this.boats.reduce((t, b) => Math.max(t, b.met || 0), 0) + 4.2) { this.mode = 'crest'; this.since = 0; this.ui.crest?.(); }
      }
      if (this.mode === 'crest') {
        const s = this.since;
        this.great = 19 * smooth(0.5, 6.5, s); this.lane = 1 - smooth(5, 9, s);
        this.crestZ += (this.order[1] - 5 - this.crestZ) * ease(s < 0.4 ? 60 : 2, dt);
        mood.swell += ((this.calm ? 0.35 : 0.95) - mood.swell) * ease(0.8, dt);
        for (const b of this.boats) { const at = 9.4 + Math.hypot(b.x - c.x, b.z - c.z) * 0.040; if (s >= at && s - dt < at) { b.lifts = 9; this.sound?.bell(b.i, 0.35); } } // One lamp after another goes up.
        if (s > 17) { this.mode = 'dawn'; this.since = 0; this.ui.dawn?.(); }
      }
      if (this.mode === 'dawn') {
        const s = this.since, k = smooth(0, 1, s / 9.5);
        this.front = mix(c.z - 520, c.z + 150, 1 - (1 - k) ** 1.5); this.morning = smooth(0, 6.5, s) * 1.25;
        this.great = 19 * (1 - smooth(1.5, 8.5, s)); mood.moon = Math.max(0, mood.moon - dt / 5); this.moonrise = false; mood.storm *= 1 - ease(1, dt); mood.stars *= 1 - ease(0.6, dt);
        if (s > 5.2 && !this.last) this.settle();
        if (this.last) this.owned = smooth(11.2, 13.4, s);
        mood.wild = Math.min(mood.wild, 1 - smooth(9, 12.5, s));
        if (s > 13.2) { this.mode = 'sheet'; this.since = 0; Object.assign(mood, { swell: 0, night: 0, wild: 0, storm: 0 }); this.owned = 1; this.great = 0; this.front = -1e4; this.ui.sheet?.(); }
      }
    }

    berth(b, x, z) { Object.assign(b, { home: [x, z], x, z, yaw: (this.chance() - 0.5) * 30, heading: (this.chance() - 0.5) * 0.9 }); b.y = RS.under(x, z, this.water).y; }

    /** The one whose owner knows this one's owner, if there is one; phy knows everybody, and does not count. */
    knows(b) { return this.boats.find((o) => o !== b && cast.pairs.has([o.id, b.id].sort().join('+'))); }

    /** Whoever a light falls on answers it: that of the boat they are in, or that of another who has one. */
    answers() {
      const { captain: c } = this;
      if (this.mood.night < 0.5) return;
      for (const b of this.boats) {
        if (b.met !== null || !b.home) continue;
        const far = Math.hypot(b.x - c.x, b.z - c.z), found = far < APART + 3 + 8 * c.raise || (far < 30 && this.boats.some((o) => o.met && o !== c && this.clock - o.met > 3.4 && Math.hypot(o.x - b.x, o.z - b.z) < 12.6));
        if (!found || (this.focus && this.clock < this.focus.since + (this.knows(b)?.id === this.focus.boat.id ? 1.9 : 2.5))) continue; // One at a time, so that nobody is missed.
        b.met = this.clock; this.lit++; b.lifts = 2.6;
        this.focus = { boat: b, since: this.clock, until: this.clock + (b === this.first ? 5.6 : 3.2) }; this.named = this.focus;
        this.sound?.strike(0.5); this.sound?.bell(b.i, 0.8);
        this.sea.ripples.touch(b.x, b.z, 2.2, 1.1);
        this.brings(b, FLEET[b.id].brings);
        if (b === this.first) { this.moonrise = true; this.ui.hint?.(''); }
        this.ui.met?.(b.id, this.lit + 1);
      }
    }

    /** Moves the boats. */
    sail(dt) {
      const { captain: c, mood, mode } = this, water = this.water, sheet = mode === 'sheet';
      let way = this.steer;
      if ((this.drive || this.idle > 11) && mode === 'sea') way = this.pilot();
      if (mode === 'push') way = Math.hypot(...way) > 0.1 ? way : [-0.12, -0.8];
      if (mode === 'crest' || mode === 'dawn' || sheet) way = [0, 0];
      if (mode === 'push' || mode === 'sea') this.order = [c.x, c.z - this.floats.ahead]; else if (!this.last) this.order[1] -= 0.8 * dt; // The fleet goes with whoever leads, until all of it lies on the great swell.
      c.fold = Math.min(1, c.fold + (mode === 'push' && this.since > 0.25 ? dt / 1.5 : 0)); c.size = this.last ? c.size : mix(this.sheet.size, 1, smooth(0.4, 3.4, mode === 'push' ? this.since : 9));
      const held = this.focus && this.clock < this.focus.until ? 0.55 : 1, gust = smooth(0, 3, mode === 'push' ? this.since : 9);
      { // Whoever steers has the slope of the water to reckon with: down a swell it runs, and up one it labors.
        const lie = (dx, dz) => RS.under(c.x + dx, c.z + dz, water).y, slope = sheet ? [0, 0] : [(lie(1.5, 0) - lie(-1.5, 0)) / 3, (lie(0, 1.5) - lie(0, -1.5)) / 3];
        c.vx += ((way[0] * 11.5 * held * gust - c.vx) * 1.15 - slope[0] * 4.2) * dt; c.vz += ((way[1] * 11.5 * held * gust - c.vz) * 1.15 - slope[1] * 4.2) * dt;
        if (mode === 'sea' && this.lit < FULL - 1) c.vz -= 1.7 * dt; // There is a little current, away from the shore.
        if (c.z > this.from + 6) c.vz -= (c.z - this.from - 6) * dt * 2; // Nobody sails off the foot of the page.
        const side = c.x - clamp(c.x, -34, 58); c.vx -= side * dt * 1.2;
      }
      for (const b of this.boats) {
        if (b.berth || (b === c ? mode !== 'crest' && mode !== 'dawn' : !b.home)) continue;
        let to;
        if (b.met !== null && this.clock > b.met + 1.6) to = this.afloat(b); else to = [b.home[0] + 1.6 * Math.sin(this.clock * 0.21 + b.seed), b.home[1] + 1.2 * Math.cos(this.clock * 0.17 + b.seed)];
        const reach = [to[0] - b.x, to[1] - b.z], far = Math.hypot(...reach) || 1, pace = Math.min(12.5, far * 0.55);
        b.vx += ((reach[0] / far) * pace - b.vx) * ease(1.3, dt); b.vz += ((reach[1] / far) * pace - b.vz) * ease(1.3, dt);
      }
      if (!sheet && !this.last) for (let i = 0; i < this.boats.length; i++) for (let j = i + 1; j < this.boats.length; j++) { // Water between them all.
        const a = this.boats[i], b = this.boats[j];
        if ((a !== c && !a.home) || (b !== c && !b.home)) continue;
        const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, soft = APART + (mode === 'crest' || mode === 'dawn' ? 0.4 : 3.5);
        if (d >= soft) continue;
        const k = (soft - d) / d, share = a === c ? 0.15 : b === c ? 0.85 : 0.5, most = Math.max(0, APART - d) / d;
        a.vx -= dx * k * share * 3 * dt * 2; a.vz -= dz * k * share * 3 * dt * 2; b.vx += dx * k * (1 - share) * 3 * dt * 2; b.vz += dz * k * (1 - share) * 3 * dt * 2;
        a.x -= dx * most * share; a.z -= dz * most * share; b.x += dx * most * (1 - share); b.z += dz * most * (1 - share);
      }
      if (this.last) this.land(this.mode === 'sheet' ? 1 : smooth(5.2, 12.4, this.since));
      for (const b of this.boats) {
        if (b !== c && !b.home) continue;
        if (!this.last) { b.x += b.vx * dt; b.z += b.vz * dt; }
        this.float(b, dt, water);
      }
    }

    /** Takes everybody `k` of the way to their seat on the page. The fleet has its rows and columns already, so nobody's way crosses anybody's; and the boats go back into the rules they were folded from. */
    land(k) {
      for (const b of this.boats) Object.assign(b, { x: mix(b.from[0], b.berth[0], k), z: mix(b.from[1], b.berth[1], k), vx: 0, vz: 0, size: mix(1, this.last.size, k), fold: 1 - smooth(0.55, 0.96, k) });
    }

    /** Lays a boat on the water: its height, how it leans and which way it lies. */
    float(b, dt, water) {
      const speed = Math.hypot(b.vx, b.vz), turn = speed > 0.8 ? clamp(Math.atan2(-b.vz, Math.abs(b.vx) + 0.001) * Math.sign(b.vx || 1), -0.55, 0.55) * smooth(0.8, 5, speed) : 0;
      b.heading += (turn - b.heading) * ease(1.6, dt);
      const cos = Math.cos(b.heading), sin = Math.sin(b.heading), at = (l, w) => RS.under(b.x + cos * l + sin * w, b.z - sin * l + cos * w, water).y, bow = at(-3, 0), stern = at(3, 0), near = at(0, 1.6), off = at(0, -1.6);
      const y = (bow + stern + near + off) / 4, along = [cos * 6, stern - bow, -sin * 6], over = [sin * 3.2, near - off, cos * 3.2];
      const was = b.y; b.y += (y - b.y) * ease(b.settled ? 11 : 1e3, dt); b.vy = mix(b.vy, (b.y - was) / Math.max(dt, 1e-3), 0.2); b.settled = true;
      const level = unit(cross(over, along)), steady = 1 - Math.exp(-dt * 5.5);
      b.up = unit(mix3(b.up, level[1] < 0 ? level.map((v) => -v) : level, steady));
    }

    /** Who is next, for a boat that sails itself: toward them, and lifting the lantern when it is time. */
    pilot() {
      const { captain: c } = this, next = this.boats.filter((b) => b.met === null && b.home).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0];
      if (!next) return this.mood.night > 0.5 && !this.first ? [0.05, -0.55] : [Math.sin(this.clock * 0.5) * 0.25, -0.85];
      const dx = next.x - c.x, dz = next.z - c.z, d = Math.hypot(dx, dz) || 1;
      if (d < 21 && c.lifts <= 0 && this.clock > (this.lastLift || 0) + 2.4) { this.lastLift = this.clock; const idle = this.idle; this.lift(true); this.idle = idle; }
      const k = Math.min(1, d / 16); return [(dx / d) * k * 0.95, (dz / d) * k * 0.95];
    }

    /** What moves on somebody: lamps, eyes, where they turn. */
    look(dt) {
      const { captain: c, mood, mode } = this, dusk = this.sheet.dusk;
      if (this.focus && this.clock > this.focus.until) this.focus = null;
      this.close += ((this.focus ? 1 : 0) - this.close) * ease(this.focus ? 2.6 : 1.7, dt);
      for (const b of this.boats) {
        b.lifts = Math.max(0, b.lifts - dt); b.raise += ((b.lifts > 0.35 ? 1 : 0) - b.raise) * ease(6.5, dt); b.glint = Math.max(0, (b.glint || 0) - dt);
        const wants = b === c ? Math.max(dusk ? 1 : 0, smooth(0.18, 0.55, mood.night)) : b.met !== null ? 1 : 0;
        b.glow += (wants * (dusk ? 1 : 1 - smooth(4, 10, mode === 'dawn' ? this.since : mode === 'sheet' ? 99 : 0)) - b.glow) * ease(b === c ? 2.2 : 3.4, dt);
        let yaw = b.yaw, look = [0, 0], head = 0;
        if (b === c) {
          const steer = clamp(c.vx * 7.5, -52, 52); yaw = steer;
          const eye = this.focus?.boat || (mood.night > 0.6 && this.boats.filter((o) => o.met === null && o.home).sort((p, q) => Math.hypot(p.x - c.x, p.z - c.z) - Math.hypot(q.x - c.x, q.z - c.z))[0]);
          if (eye && mode === 'sea') { const side = Math.sign(eye.x - c.x) || 1, near = smooth(50, 12, Math.hypot(eye.x - c.x, eye.z - c.z)); yaw = mix(yaw, side * 34, near); head = side * 24 * near; look = [side * 0.8 * near, -0.2]; }
          if (mode === 'crest' || (mode === 'dawn' && !this.last)) { yaw = 24 * Math.sin(this.since * 0.42); head = 22 * Math.sin(this.since * 0.42 + 0.3); look = [0.6 * Math.sin(this.since * 0.42), -0.5]; }
        } else if (b.home) {
          const side = clamp((c.x - b.x) / 14, -1, 1); yaw = b.met === null ? side * 26 : side * 30; head = side * 16; look = [side * 0.7, 0.1];
          const friend = b.met !== null && this.clock - b.met > 5 && Math.sin(this.clock * 0.5) > -0.2 && this.knows(b); // Friends turn to one another now and then.
          if (friend && friend.met !== null) { const way = Math.sign(friend.x - b.x) || 1; yaw = way * 34; head = way * 22; look = [way * 0.9, 0]; }
          if (mode === 'crest') { yaw *= 0.4; head *= 0.3; }
        }
        if (this.last) { yaw = head = 0; look = [0, 0]; }
        const swift = ease(3.2, dt);
        b.turn = (b.turn || 0) + (yaw - (b.turn || 0)) * swift; b.head = (b.head || 0) + (head - (b.head || 0)) * swift; b.looks = b.looks.map((v, i) => v + (look[i] - v) * ease(9, dt));
      }
    }

    /** What boats leave on the water. */
    wake(dt) {
      const { ripples } = this.sea, { captain: c, mood } = this;
      this.owe = (this.owe || 0) + dt;
      if (this.owe > 0.05) {
        this.owe = 0;
        for (const b of this.boats) { const v = Math.hypot(b.vx, b.vz); if ((b === c || b.home) && v > 1.2 && Math.hypot(b.x - c.x, b.z - c.z) < 26) ripples.touch(b.x - (b.vx / v) * 2.2, b.z - (b.vz / v) * 2.2, 1.0, 0.016 * Math.min(v, 9)); }
      }
      const [x, z] = [c.x, c.z - 6];
      ripples.step(dt, [x, z], mood.rain, () => { this.crew.gl.bindVertexArray(this.weather.whole); this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); });
    }

    // ---- What each light brings

    brings(b, what) {
      const { weather, sea } = this, { x, z } = b, y = b.y, ink = this.inks[b.id].ink, palette = PF.specOf(b.id).palette, of = (name) => hex(palette[name]), r = () => this.chance() * 2 - 1, u = () => this.chance();
      const rings = (n, every, wide = 1.6, deep = 0.7) => { for (let i = 0; i < n; i++) this.later(i * every, () => sea.ripples.touch(b.x, b.z, wide, deep)); };
      const air = (n, make) => { for (let i = 0; i < n; i++) weather.let(make(i)); };
      const drift = (kind, inks, n, size) => air(n, (i) => ({ kind, at: [x + r() * 7, y + 7 + u() * 4, z + r() * 3 + 1.4], by: [r() * 0.6, -1.5 - u(), 0], sways: 1.6 + u(), turn: u() * 6, spins: r() * 1.8, size: size * (0.7 + 0.6 * u()), ink: inks[i % inks.length], lasts: 4.6, after: u() * 1.8 }));
      if (what === 'howl') for (let i = 0; i < 5; i++) this.later(1.6 + i * 0.36, () => { const mouth = [b.x + 0.4, b.y + 4.6, b.z + 1.4]; weather.let({ kind: 'ring', at: mouth, by: [0.5, 2.6, 0], size: 0.35, grows: 1.9, lasts: 2.0, ink: of(b.id === 'howdi' ? 'fur' : 'glow' in palette ? 'glow' : 'tip'), faint: 0.9 }); sea.ripples.touch(b.x, b.z, 1.8, 0.6); });
      else if (what === 'firework') {
        const top = [x + 4, y + 8.5, z - 24], inks = [of('red'), of('flush'), hex('#fdf1d2'), of('hair')];
        weather.let({ kind: 'stroke', at: [top[0], y - 2, top[2]], by: [0, 13, 0], along: true, size: 0.7, wide: 0.3, lasts: 0.85, ink: hex('#fdf1d2') });
        this.later(0.85, () => { this.sound?.burst(); [[34, 8.2, 0.55], [22, 5.0, 0.42], [12, 2.6, 0.32]].forEach(([n, fast, size], ring) => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI + ring * 0.2; weather.let({ kind: 'stroke', at: top, by: [Math.cos(a) * fast, Math.sin(a) * fast, 0], drag: 1.15, falls: 1.1, along: true, wide: 0.42, size: 1.5 * size * (0.8 + 0.4 * u()), lasts: 2.5 + 0.5 * u(), ink: inks[(i + ring) % (ring === 2 ? 3 : 4)] }); } }); this.flash = { at: this.clock, x: top[0], y: top[1], z: top[2], ink: this.inks[b.id] }; });
      } else if (what === 'gulls') air(9, (i) => ({ kind: 'gull', at: [x - 13 - i * 1.5 + r() * 2, y + 6 + Math.abs(i - 4) * 0.7 + u() * 2, z - 4 + r() * 5], by: [5.2 + u(), 0.55 + 0.3 * r(), 0], flaps: 8 + 2 * u(), size: 0.62 + 0.3 * u(), wide: 1.5, ink: of('white'), lasts: 6.5, after: i * 0.12 }));
      else if (what === 'bounce') for (let i = 0; i < 4; i++) this.later(0.9 + i * 0.7, () => { sea.ripples.touch(b.x, b.z, 2.6, 1.3); this.sound?.splash(0.5); });
      else if (what === 'planes') air(7, (i) => ({ kind: 'plane', at: [x - 1, y + 4.2, z + 1.2], by: [3.2 + 2.4 * u(), 2.6 + 1.6 * r(), r()], falls: 0.75, drag: 0.12, along: true, size: 0.52, ink: i % 2 ? of('white') : of('orange'), lasts: 4.6, after: 0.4 + i * 0.28 }));
      else if (what === 'diamonds') air(16, (i) => ({ kind: 'diamond', at: [x + Math.cos(i * 0.39) * 5.2, y + 0.4, z + Math.sin(i * 0.39) * 4], by: [0, 1.3 + 0.5 * u(), 0], size: 0.24 + 0.2 * u(), wide: 0.8, ink: i % 3 ? of('sky') : of('yellow'), lasts: 3.4, after: i * 0.09 }));
      else if (what === 'sparks') air(26, (i) => ({ kind: 'stroke', at: [x, y + 6.2, z + 1.3], by: [Math.cos(i * 2.4) * 7, 3.5 + 4 * u(), Math.sin(i * 2.4) * 3], falls: 7, along: true, size: 0.30, ink: i % 2 ? of('yellow') : of('mint'), lasts: 1.5, after: 0.12 }));
      else if (what === 'leaves') drift('leaf', [of('crimson'), of('flame'), of('amber')], 26, 0.44);
      else if (what === 'snow') { drift('flake', [of('fur'), hex('#f4fbfb')], 24, 0.36); drift('diamond', [of('hair')], 9, 0.24); } else if (what === 'embers') air(26, (i) => ({ kind: 'petal', at: [x + r() * 4, y + 1.5 + u() * 3, z + 1 + r()], by: [r() * 0.6, 1.6 + 1.4 * u(), 0], sways: 2.4, size: 0.15 + 0.17 * u(), wide: 0.7, ink: i % 3 ? of('fur') : of('yellow'), lasts: 2.8, after: i * 0.09 }));
      else if (what === 'breath' || what === 'clouds') {
        const side = what === 'breath' ? 1 : -1;
        this.later(0.95, () => air(what === 'breath' ? 40 : 22, (i) => ({ kind: what === 'breath' ? (i % 3 ? 'petal' : 'diamond') : 'ring', at: [b.x + side * 0.9, b.y + 3.5, b.z + 1.8], by: [side * (4.5 + 3.4 * u()), 1.7 + 2.2 * r(), 1.2 * u()], drag: 0.9, falls: what === 'breath' ? -0.9 : -0.3, size: what === 'breath' ? 0.14 : 0.24, grows: what === 'breath' ? 0.12 : 0.42, ink: what === 'breath' ? (i % 4 ? of('cyan') : of('white')) : of(i % 3 ? 'white' : 'mist'), lasts: 1.9 + u(), after: i * 0.035, turn: u() * 6, spins: 2 })));
      } else if (what === 'pineapple') { drift('leaf', [of('leaf'), of('lime')], 16, 0.42); drift('diamond', [of('scale'), of('gold')], 14, 0.28); } else if (what === 'beat') for (let i = 0; i < 9; i++) this.later(0.3 + i * 0.588, () => { sea.ripples.touch(b.x, b.z, i % 2 ? 1.3 : 2.3, i % 2 ? 0.7 : 1.3); this.sound?.thud(i % 2 ? 0.4 : 0.8); });
      else if (what === 'bubbles') air(20, (i) => ({ kind: 'ring', at: [x + r() * 5.5, y + 0.3, z + 2 + r() * 2], by: [r() * 0.3, 1.0 + 0.9 * u(), 0], sways: 2, size: 0.22 + 0.34 * u(), ink: i % 3 ? of('white') : of('inner'), lasts: 3.4, after: u() * 2 }));
      else if (what === 'fish') { weather.let({ kind: 'fish', at: [x - 5.6, y - 0.6, z + 2.6], by: [7.4, 9.4, 0], falls: 12.4, along: true, size: 0.95, flaps: 9, ink: of('white'), lasts: 1.62, after: 0.55 }); this.later(0.6, () => { sea.ripples.touch(b.x - 5.4, b.z + 2.6, 1, 0.9); this.sound?.splash(0.3); }); this.later(2.1, () => { sea.ripples.touch(b.x + 5.8, b.z + 2.6, 1.4, 1.3); this.sound?.splash(0.5); for (let i = 0; i < 9; i++) weather.let({ kind: 'dot', at: [b.x + 5.8, b.y + 0.2, b.z + 2.6], by: [r() * 2.4, 2.6 + 2 * u(), r()], falls: 8, size: 0.10, ink: of('white'), lasts: 0.9 }); }); } else if (what === 'moon') { rings(3, 0.5); air(16, (i) => ({ kind: i % 4 ? 'dot' : 'moon', at: [x + r() * 6, y + 0.4 + u(), z + 1.5 + r() * 2], by: [0, 1.7 + 1.5 * u(), 0], sways: 1.2, size: i % 4 ? 0.07 + 0.07 * u() : 0.34, ink: i % 2 ? of('glow') : of('white'), lasts: 4.2, after: 0.4 + u() * 2.2, turn: -0.4 })); } else if (what === 'rings') rings(4, 0.4);
    }
    later(after, does) { this.plans.push([this.clock + after, does]); }

    // ---- The camera

    /** Where the camera is and what it sees. On a page it looks straight down at it; at sea it is behind the boat, low. */
    camera(dt) {
      const { captain: c, mood, mode, wide, tall } = this, page = mode === 'push' ? 1 - smooth(0, 4.4, this.since) : mode === 'sheet' ? 1 : mode === 'dawn' ? smooth(5.6, 12.4, this.since) : 0, crest = mode === 'crest' ? smooth(0.8, 8, this.since) : mode === 'dawn' ? 1 : 0, lens = mix(this.lens, Math.max(this.lens, (wide > tall ? 56 : 70) * RAD), crest * (1 - page)), flat = (sheet) => ({ to: [sheet.middle[0], 0, sheet.middle[1]], back: tall / (2 * sheet.rule * Math.tan(lens / 2)), pitch: 90, yaw: 0 });
      const near = this.near ||= { x: c.x, z: c.z, y: 0 };
      near.x += (c.x + c.vx * 0.55 - near.x) * ease(2.2, dt); near.z += (c.z + c.vz * 0.40 - near.z) * ease(2.6, dt); near.y += (c.y - near.y) * ease(3.0, dt);
      const upright = wide / tall < 1, storm = mood.storm;
      let to = [near.x, near.y + 2.7, near.z - 3.2], back = mix(mix(23, 20.5, storm), 24.5, smooth(0.3, 1, mood.moon)), pitch = mix(mix(12, 7.5, storm), 8.4, mood.moon), yaw = clamp(c.vx * 0.55, -5, 5);
      if (this.close > 0.01) { const f = (this.focus || this.lastFocus)?.boat; if (this.focus) this.lastFocus = this.focus; if (f) { const k = this.close * 0.62, big = this.lastFocus.boat === this.first ? 1 : 0; to = mix3(to, [mix(c.x, f.x, 0.60), mix(c.y, f.y, 0.6) + 2.7, mix(c.z, f.z, 0.62)], k); back = mix(back, 17.5 + Math.hypot(f.x - c.x, f.z - c.z) * (0.46 - 0.08 * big) * (upright ? 1.5 : 1), this.close * 0.9); const at = Math.atan2(f.x - c.x, c.z - f.z) / RAD, side = this.side = Math.abs(at) > 6 || !this.side ? Math.sign(at) || 1 : this.side; if (Math.abs(at) < 100) yaw = mix(yaw, clamp(at - side * Math.max(upright ? 15 : 30, Math.abs(at) * 0.8), upright ? -58 : -24, upright ? 58 : 24), this.close); } } // Neither stands in front of the other.
      this.turned = (this.turned || 0) + (yaw - (this.turned || 0)) * ease(2.4, dt); yaw = this.turned;
      let over = null;
      if (crest) { // From over the fleet, with everybody below and the moon over them: as far off as it takes to see them all.
        const { floats, sheet, order } = this, rows = Math.ceil(FULL / sheet.across), deep = ((rows - 1) * floats.down) / 2, tip = rows > 3 ? 27 : 21;
        over = { middle: [order[0] + ((sheet.across - 1) / 2 - c.col) * floats.across, near.y * 0.6, order[1] + deep], rise: rows > 3 ? 36 : 30, off: deep + (((sheet.across - 1) / 2) * floats.across + 9) / (Math.tan(lens / 2) * (wide / tall)), tip };
        const eye = add(over.middle, [0, Math.sin(over.rise * RAD), Math.cos(over.rise * RAD)], over.off);
        to = mix3(to, add(eye, [0, -Math.sin(tip * RAD), -Math.cos(tip * RAD)], 40), crest); back = mix(back, 40, crest); pitch = mix(pitch, tip, crest); yaw = mix(yaw, 1.5 * Math.sin(this.since * 0.22) * (mode === 'dawn' ? 1 - smooth(0, 5, this.since) : 1), crest);
      }
      let see = { to, back, pitch, yaw };
      if (page > 0 && over) { // In the morning it goes up over them, with all of them in sight, until it looks straight down.
        const one = flat(this.last), rise = mix(over.rise, 90, page), aim = mix(over.tip, 90, page), off = Math.exp(mix(Math.log(over.off), Math.log(one.back), page)), at = add(mix3(over.middle, one.to, page), [0, Math.sin(rise * RAD), Math.cos(rise * RAD)], off);
        see = { to: add(at, [0, -Math.sin(aim * RAD), -Math.cos(aim * RAD)], off), back: off, pitch: aim, yaw: see.yaw * (1 - page) };
      } else if (page > 0) { const one = flat(this.sheet); see = { to: mix3(see.to, one.to, page), back: Math.exp(mix(Math.log(see.back), Math.log(one.back), page)), pitch: mix(see.pitch, 90, page), yaw: see.yaw * (1 - page) }; }
      const p = see.pitch * RAD, q = see.yaw * RAD, ahead = [Math.sin(q) * Math.cos(p), -Math.sin(p), -Math.cos(q) * Math.cos(p)], right = [Math.cos(q), 0, Math.sin(q)], up = cross(right, ahead).map((v) => v);
      let eye = add(see.to, ahead, -see.back);
      if (page < 1) { // It never goes under the water, and no swell comes between it and the boat for long.
        const water = this.water; let rise = 0;
        for (const k of [0, 0.25, 0.5, 0.72]) { const at = mix3(eye, [c.x, c.y + 2.2, c.z], k), over = RS.under(at[0], at[2], water).y + mix(2.6, 0.5, k) - at[1]; rise = Math.max(rise, over / (1 - k)); }
        this.risen = (this.risen || 0) + (rise - (this.risen || 0)) * ease(rise > (this.risen || 0) ? 4.5 : 1.1, dt);
        eye = add(eye, UP, Math.max(this.risen, RS.under(eye[0], eye[2], water).y + 1.3 - eye[1]) * (1 - page));
      }
      const far = [right, up, ahead], d = (a) => dot(a, eye);
      this.page = page; this.lean = Math.max(0, see.pitch - 15 * (1 - smooth(0.6, 1, page))) * page;
      this.cam = { eye, right, up, ahead, lens, pitch: see.pitch, seen: RS.multiply(RS.perspective(lens, wide / tall, 0.4, 900), [far[0][0], far[1][0], -far[2][0], 0, far[0][1], far[1][1], -far[2][1], 0, far[0][2], far[1][2], -far[2][2], 0, -d(right), -d(up), d(ahead), 1]) };
      return this.cam;
    }

    /** Where a point of the world is in the window, in its pixels, and how far off. */
    project([x, y, z]) { const m = this.cam.seen, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(0.5 + 0.5 * (m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * this.wide, (0.5 - 0.5 * (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * this.tall, w]; }
    // ---- Drawing

    /** What somebody does at this moment. */
    pose(b) {
      const t = b.met !== null && b !== this.captain ? this.clock - b.met : b.greets ? this.clock - b.greets : -1, act = t >= 0 && t < 7 ? FLEET[b.id].does(t) : {}, asleep = this.clock * 0.9 + b.seed, blink = Math.max(0, 1 - Math.abs(((this.clock + b.seed * 3) % (3.1 + b.shy * 2.4)) - 0.09) / 0.09);
      const live = this.last ? 1 - smooth(10, 12.6, this.mode === 'dawn' ? this.since : 99) : smooth(0, 1.2, this.mode === 'push' ? this.since : 9), bob = clamp(-b.vy * 2.2, -11, 11) * live;
      if (b.id === 'claude') return { yaw: b.turn, laptop: b.met !== null ? smooth(0.05, 0.6, b.glow) : 0, look: act.look || [b.looks[0] * 0.8, b.looks[1]], blink, squash: 0.02 * live * Math.sin(asleep * 2), ...(act.feel === 'happy' ? { feel: 'happy' } : {}), arms: act.arms || (b.raise > 0.05 ? { R: 40 * b.raise, L: 40 * b.raise } : {}) };
      const low = [82, 52, 48], high = [100, -26, 30], lamp = b.glow > 0.04 ? { to: mix3(low, high, smooth(0, 1, b.raise)), k: Math.min(1, b.glow * 1.6) } : null, { hop: _, squash: __, ...own } = act;
      const arms = { ...(lamp ? { L: lamp } : {}), ...act.arms }; if (act.arms?.L && lamp && act.arms.L.k < 1) arms.L = { to: mix3(lamp.to, act.arms.L.to, act.arms.L.k), k: 1 };
      return {
        ...own, yaw: b.turn, breath: live * Math.sin(asleep * 2), blink: Math.max(blink, act.blink || 0), arms, look: act.look || b.looks, tail: act.tail ?? live * (8 + 7 * Math.sin(asleep * 1.4)) - bob, ears: (typeof act.ears === 'number' ? act.ears : 0) + bob * 0.9,
        head: { yaw: (b.head || 0) + (act.head?.yaw || 0), pitch: (act.head?.pitch || 0) + bob * 0.5 + 3 * live * (1 - this.page), roll: (act.head?.roll || 0) + 3 * live * Math.sin(asleep * 0.7) },
      };
    }

    /** Where one boat and whoever is in it are drawn: everything that hangs on the camera. */
    place(b) {
      const { cam } = this, lying = this.page > 0 ? this.lean * RAD : 0, act = b.met !== null && b !== this.captain ? FLEET[b.id].does(Math.min(7, this.clock - b.met)) : {}, t = b.greets ? this.clock - b.greets : 99, more = t < 7 ? FLEET[b.id].does(t) : {};
      const tip = (v) => [v[0], v[1] * Math.cos(lying) + v[2] * Math.sin(lying), v[2] * Math.cos(lying) - v[1] * Math.sin(lying)]; // On a page a boat lies as if it were drawn there: it is stood up again as the page tips.
      const up = tip(b.up), cos = Math.cos(b.heading), sin = Math.sin(b.heading), ahead = tip([cos, 0, -sin]), X = unit(add(ahead, up, -dot(ahead, up))), Z = cross(X, up), lay = lying > 0 ? smooth(0, 0.9, lying) : 0, fold = b.fold;
      const rise = b.y + lay * 2.6, near = lay * rise / cam.eye[1], k = b.size * (1 - near), at = [mix(b.x, cam.eye[0], near), rise, mix(b.z - 0.75 * b.size * lay * fold, cam.eye[2], near)], hop = ((act.hop || 0) + (more.hop || 0)) / RS.UNIT, squash = act.squash || more.squash || 0;
      const hull = hop > 0 && FLEET[b.id].brings === 'bounce' ? add(at, up, hop * 0.45 * k) : at;
      const stands = unit(mix3(up, tip(UP), 0.5)), foot = add(add(hull, up, RS.DECK * k * fold), stands, (hull === at ? hop : hop * 0.55) * k), ground = PF.specOf(b.id).ground ?? PF.GROUND.sit;
      const middle = add(foot, stands, 2.2 * k), back = unit(mix3(unit(add(cam.eye, middle, -1)), UP, smooth(0.6, 1, this.page))), tall = unit(add(stands, back, -dot(stands, back))), side = cross(tall, back), high = (ground / RS.UNIT) * k * (1 - squash), origin = add(foot, tall, high);
      const deep = unit(add(tip([0, 0, 1]), stands, -dot(tip([0, 0, 1]), stands))), over = cross(stands, deep); // The friend's own space, in the world: right, up and toward us.
      const row = (v, s) => [s * dot(v, over), -s * dot(v, stands), s * dot(v, deep)];
      return { b, hull, matrix: [...X.map((v) => v * k * mix(0.68, 1, fold)), 0, ...up.map((v) => v * k * fold), 0, ...Z.map((v) => v * k * mix(0.1, 1, fold)), 0, ...hull, 1], view: [row(side, 1), row(tall, -1), row(back, 1)], at: origin, right: side.map((v) => v * (1 + squash * 0.5)), up: tall.map((v) => v * (1 - squash)), back, away: Math.hypot(...add(cam.eye, middle, -1)), size: k };
    }

    /** Draws a frame. Those nearest are drawn anew the most often, `most` of them at a time; the rest keep the drawing they have, and only move. */
    draw(dt, most = 1) {
      const { gl, canvas, mood, sea, crew, weather, boats, captain: c } = this, cam = this.camera(dt), dots = canvas.width / this.wide;
      const placed = boats.filter((b) => b === c || b.home).map((b) => this.place(b)), water = this.water;
      for (const p of placed) p.night = mood.night * RS.atSea(p.b.z, this.front);
      const seen = placed.filter((p) => { const [x, y, w] = this.project(p.at); return w > 0.5 && w < 260 && x > -240 && x < this.wide + 240 && y > -260 && y < this.tall + 260; });

      // Drawings that are due.
      const due = seen.map((p) => { const every = p.b === c ? 0.085 : p.away < 27 ? 0.10 : p.away < 48 ? 0.20 : p.away < 90 ? 0.55 : 1.2, busy = p.b.met !== null && this.clock - p.b.met < 5 ? 0.55 : 1; return [(this.clock - p.b.drawn) / (every * busy), p]; }).filter(([k, p]) => k >= 1 || !this.sheets[p.b.id]).sort((a, b) => b[0] - a[0]);
      due.slice(0, Math.max(most, placed.some((p) => !this.sheets[p.b.id]) ? 2 : 0)).forEach(([, p]) => {
        const { b } = p, sheet = (this.sheets[b.id] ||= new RS.Sheet(gl, b.id));
        sheet.draw(this.pose(b), p.view, b.id !== 'claude' && b.glow > 0.04 ? 1.2 * smooth(0, 0.6, b.glow) : 0, (7.4 * p.size * canvas.height) / (2 * Math.tan(cam.lens / 2) * p.away) > 270 ? 512 : 256);
        b.drawn = this.clock;
      });

      // Every lamp is where the drawing has it.
      let lit = 0; const alone = this.mode === 'crest' ? smooth(1, 6, this.since) : this.mode === 'dawn' ? 1 : 0; // From the top of the swell each light is one of its own, until they all go up.
      for (const p of placed) {
        const { b } = p, sheet = this.sheets[b.id], ink = this.inks[b.id];
        if (!sheet || b.glow < 0.02) continue;
        const [x, y, z] = sheet.lamp, at = [0, 1, 2].map((i) => p.at[i] + (p.right[i] * x - p.up[i] * y + p.back[i] * z) / RS.UNIT * p.size), flicker = 1 + 0.025 * Math.sin(this.clock * 9 + b.seed) + 0.015 * Math.sin(this.clock * 23 + b.seed);
        const since = b === c || b.met === null ? 9 : this.clock - b.met, bloom = 1 + 0.55 * Math.exp(-since * 1.8) * Math.sin(Math.min(since * 4, Math.PI));
        p.lamp = [...at, mix(b === c ? 14 + 13 * b.raise : 13.5 + 5 * b.raise, b === c ? 11 + 9 * b.raise : 8.2 + 11 * b.raise, alone) * b.glow * bloom * flicker * mix(1, 1 + 2.2 * smooth(0, 5, this.mode === 'dawn' ? this.since : 0), 1)];
        const [across, , deep] = this.project(p.lamp), off = Math.max(-across, across - this.wide, 0);
        if (deep < -p.lamp[3] || (deep > 0 && off > this.wide * 0.5 && off * deep / this.tall > p.lamp[3])) continue; // Behind the camera, or so far to the side that none of its light is seen.
        this.lamps.set(p.lamp, lit * 4); this.lampInks.set(ink.ink, lit * 3); this.lampHands[lit] = ink.hand; lit++;
      }
      const shining = placed.filter((p) => p.lamp).map((p) => p.lamp);
      if (this.flash && this.clock - this.flash.at < 2.2) shining.push([this.flash.x, this.flash.y, this.flash.z, 26 * Math.exp(-(this.clock - this.flash.at) * 1.1)]);
      const near = (at) => { const list = shining.map((l) => [Math.hypot(l[0] - at[0], l[1] - at[1], l[2] - at[2]) / l[3], l]).filter(([k]) => k < 1.25).sort((p, q) => p[0] - q[0]).slice(0, RS.CAST_LIGHT), out = new Float32Array(RS.CAST_LIGHT * 4); list.forEach(([, l], i) => out.set(l, i * 4)); return { uLamps: list.length, uLamp: out }; };

      const storm = mood.storm, { paper, dusk } = this.sheet, air = WEATHER[dusk ? 1 : 0], day = mix3(paper.day, air.storm, storm * 0.85), rule = mix3(mix3(paper.rule, air.sea, mood.wild), air.lead, storm * 0.9), dark = PAPER.dark, faint = mix3(PAPER.night, PAPER.moonlit, mood.moon), moonAt = unit([-0.13, 0.118, -0.98]);
      const wave = { uTime: water.t, uSwell: water.swell, uFront: water.front, uGreat: water.great, uCrest: water.crest, uBroad: water.broad }, sheetInk = { uDay: day, uDayRule: rule, uDark: dark, uDarkRule: faint, uMargin: paper.margin, uCream: PAPER.cream, uDots: dots };
      this.glass.open(canvas.width, canvas.height); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(...mix3(day, dark, mood.night), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      const { last } = this;
      const middle = this.page > 0.5 ? [cam.eye[0], cam.eye[2]] : [cam.eye[0] + cam.ahead[0] * 15, cam.eye[2] + cam.ahead[2] * 15];
      sea.draw({ ...wave, ...sheetInk, uSeen: cam.seen, uMiddle: middle, uEye: cam.eye, uWild: mood.wild, uNight: mood.night, uTone: 0.42 * storm * (1 - mood.night * 0.6), uMoon: mood.moon, uSun: mood.moon > 0.02 ? moonAt : unit([-0.45, 0.62, 0.64]), uOwned: this.owned, uFirst: last ? last.first : 0, uApart: last ? last.apart : 1, uAcross: last ? last.across : 1, uSpan: last ? last.span : [0, 1],
        uInkOn: (1 - smooth(60, 110, this.far)) * (this.mode === 'dawn' || this.mode === 'sheet' ? 0 : 1), uInkAt: this.inkAt, uLit: lit, uLamp: this.lamps, uLampInk: this.lampInks, uLampHand: this.lampHands, uOwnInk: this.ownInks, uOwnHand: this.ownHands });
      if (cam.pitch < 62) weather.drawSky({ ...sheetInk, uRight: cam.right, uUp: cam.up, uAhead: cam.ahead, uLens: [Math.tan(cam.lens / 2) * this.wide / this.tall, Math.tan(cam.lens / 2)], uNight: mood.night, uStorm: storm, uMoon: mood.moon, uStars: mood.stars, uTime: this.clock, uMorning: this.morning, uMoonAt: moonAt, uBearing: Math.atan2(-cam.eye[0], 560), uRain: mood.rain });

      const shared = { uSeen: cam.seen, uEye: cam.eye, uPaper: mix3(dark, dark.map((v) => v * 1.25), mood.moon * 0.6), uCream: PAPER.day, uDots: dots };
      seen.sort((a, b) => b.away - a.away);
      crew.boats(seen.filter((p) => p.b.fold > 0.02).map((p) => ({ matrix: p.matrix, sheet: this.inks[p.b.id].sheet, ink: this.inks[p.b.id].ink, hand: this.inks[p.b.id].hand, night: p.night, lamps: near(p.at) })), shared);
      crew.friends(seen.filter((p) => this.sheets[p.b.id]).map((p) => ({ ...p, sheet: this.sheets[p.b.id], shine: p.b.met === null && p.b !== c ? clamp(0.86 + (p.b.glint || 0), 0, 1) : 1, lamps: near(p.at) })), shared);
      weather.drawBits({ uSeen: cam.seen, uRight: cam.right, uUp: cam.up });
      weather.drawRain({ uTime: this.clock % 600, uRain: mood.rain, uAspect: this.wide / this.tall, uDots: dots, uSize: [canvas.width, canvas.height], uDrift: [-cam.eye[0] * 0.01, 0], uInk: mix3(air.lead, hex('#aeb4bd'), mood.night) });
      this.glass.show();
    }
  }

  Object.assign(RS, { Voyage });
})(globalThis.RuledSea = globalThis.RuledSea || {});

// pieces/ruled_sea/helm.js
/*
 * The helm: the reader's hand on the voyage (voyage.js), the few words over it, and its loop, which runs only while there is a voyage.
 *
 *   const helm = new RuledSea.Helm({ lie, sound, announcer, calm, back, home });
 *   await helm.begin('howdi');    the canvas is laid over the sheet, on which nothing has changed, and then it swells
 *   await helm.end();             it fades from the sheet again
 *
 * `lie()` says how the sheet lies in the window (voyage.js), `back` is what the reader's way back does, and `home(ids)` is called when the voyage has come back to the
 * sheet by itself, with everybody who has been met.
 *
 * With `?film` on the address nothing moves by itself: `film.seek(t)` steps the voyage to a time, sailing by itself, for a camera that waits for every frame.
 */
(function (RS) {
  'use strict';
  const { cast } = globalThis.PhyFriends, FRIENDS = cast.friends, STEP = 1 / 60, filmed = new URLSearchParams(location.search).has('film');
  const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
  const ramp = (from, to, t) => { const k = Math.min(1, Math.max(0, (t - from) / (to - from))); return k * k * (3 - 2 * k); };
  // The tally of who has been met, in the margin, by fives.
  const TALLY = Array.from({ length: 21 }, (_, i) => { const five = Math.floor(i / 5), n = i % 5, y = 8 + five * 27, w = Math.sin(i * 7.7) * 1.6; return n < 4 ? `M${(10 + n * 9 + w).toFixed(1)} ${(y - w).toFixed(1)}l${(-1.5 + w).toFixed(1)} ${(19 + w).toFixed(1)}` : `M3 ${y + 16}L44 ${(y + 2 + w).toFixed(1)}`; });

  class Helm {
    constructor({ lie, sound, announcer, calm, back, home }) {
      const el = this.el = Object.assign(document.createElement('div'), { className: 'voyage', hidden: true, innerHTML: '<canvas tabindex="0" role="application" aria-label="the ruled sea: the arrow keys sail, and the space bar lifts the lantern"></canvas>'
        + `<svg class="over tally" viewBox="0 0 74 150" aria-hidden="true">${TALLY.map((d) => `<path d="${d}"/>`).join('')}</svg><p class="over said hand" aria-hidden="true"></p><div class="over named hand" aria-hidden="true"><b></b><span></span></div>`
        + '<div class="over corner"><button type="button" class="hear" aria-pressed="true">sound</button> <button type="button" class="ashore">back</button></div>' });
      const $ = (name) => el.querySelector(name);
      Object.assign(this, { sound, announcer, home, canvas: $('canvas'), tally: $('.tally'), said: $('.said'), name: $('.named'), held: new Set(), grip: null, frame: 0, met: new Set(), pace: RS.pace(RS.touch ? 1.0e6 : 1.6e6) });
      document.body.append(el);
      this.voyage = new RS.Voyage(this.canvas, { lie, calm, ui: this.ui(), sound: filmed ? null : sound });
      $('.ashore').onclick = back;
      $('.hear').onclick = ({ currentTarget: hear }) => { const on = hear.getAttribute('aria-pressed') !== 'true'; hear.setAttribute('aria-pressed', on); sound.wake(); sound.set(on); };
      this.listen();
    }

    get on() { return !this.el.hidden && !this.el.classList.contains('away'); }
    tell(words) { this.announcer.textContent = words; }
    say(words, seconds = 9) { const { said } = this; said.textContent = words || said.textContent; said.classList.toggle('shown', Boolean(words)); clearTimeout(this.quiet); if (words) this.quiet = setTimeout(() => said.classList.remove('shown'), seconds * 1000); }
    count(n) { [...this.tally.children].forEach((path, i) => path.classList.toggle('made', i < n)); }
    ui() {
      const { el } = this;
      return {
        begin: (id) => { this.met = new Set([id]); this.count(1); this.say(''); el.classList.remove('counting', 'night', 'sailing'); this.tell(`The sheet is a sea. ${FRIENDS[id].name} has the boat: drag, or use the arrow keys, to sail.`); },
        hint: (words) => { this.say(words); if (words) this.tell(words); },
        met: (id, n) => { const { name, credit, species } = FRIENDS[id]; this.met.add(id); this.count(n); el.classList.add('counting'); this.name.firstElementChild.textContent = name; this.name.lastElementChild.textContent = credit.handle; this.tell(`${name}, a ${species}, has a light too. ${n} of 21.`); },
        crest: () => this.tell('All twenty-one lights, at once.'),
        dawn: () => { el.classList.remove('counting'); this.tell('Morning. The sheet goes flat.'); },
        sheet: () => { this.tell('Every line under them is somebody\'s.'); this.home(this.met); },
      };
    }

    /** The way the reader wants to go. */
    steered() {
      const { voyage: { captain: c }, grip } = this; let x = 0, y = 0;
      for (const key of this.held) { x += KEYS[key][0]; y += KEYS[key][1]; }
      if (!x && !y && grip?.drags) { const [cx, cy] = this.voyage.project([c.x, c.y + 2, c.z]), dx = grip.at[0] - cx, dy = grip.at[1] - cy, far = Math.hypot(dx, dy * 1.5); if (far > 22) { const k = Math.min(1, far / 170) / far; x = dx * k; y = dy * 1.5 * k; } }
      const long = Math.hypot(x, y); return long > 1 ? [x / long, y / long] : [x, y];
    }

    listen() {
      const { canvas, el, sound, held } = this;
      canvas.addEventListener('pointerdown', (event) => { if (event.button) return; el.classList.add('sailing'); sound.wake(); canvas.setPointerCapture(event.pointerId); this.grip = { at: [event.clientX, event.clientY], from: [event.clientX, event.clientY], since: performance.now(), drags: false, id: event.pointerId }; });
      canvas.addEventListener('pointermove', ({ pointerId, clientX: x, clientY: y }) => { const { grip } = this; if (grip?.id !== pointerId) return; grip.at = [x, y]; if (Math.hypot(x - grip.from[0], y - grip.from[1]) > 9) grip.drags = true; });
      const drop = ({ type, pointerId }) => { const { grip } = this; if (grip?.id !== pointerId) return; this.grip = null; if (type === 'pointerup' && !grip.drags && performance.now() - grip.since < 420) this.voyage.lift(); };
      canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
      addEventListener('keydown', (event) => {
        if (!this.on || event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.code === 'KeyM') { el.querySelector('.hear').click(); return; }
        if (event.target.closest?.('button, a')) return;
        if (KEYS[event.code]) { el.classList.add('sailing'); sound.wake(); held.add(event.code); event.preventDefault(); } else if ((event.code === 'Space' || event.code === 'Enter') && !event.repeat) { sound.wake(); this.voyage.lift(); event.preventDefault(); }
      });
      addEventListener('keyup', (event) => held.delete(event.code)); addEventListener('blur', () => held.clear());
      addEventListener('resize', () => { if (!el.hidden) this.fit(); });
      canvas.addEventListener('webglcontextlost', (event) => event.preventDefault()); canvas.addEventListener('webglcontextrestored', () => location.reload());
    }

    fit() { const { canvas } = this, ratio = this.pace.ratio(innerWidth, innerHeight), w = Math.round(innerWidth * ratio), h = Math.round(innerHeight * ratio); if (canvas.width === w && canvas.height === h) return; canvas.width = w; canvas.height = h; }

    /** The name is written over the boat it belongs to, and goes with it. */
    label() {
      const { name, voyage } = this, { named, clock } = voyage, t = named ? clock - named.since : 0, seen = named && voyage.mode === 'sea' ? ramp(0, 0.2, t) * ramp(named.until + 0.6, named.until, clock) : 0;
      name.style.opacity = seen;
      if (!seen) return;
      const b = named.boat, [x, y] = voyage.project([b.x, b.y + 6.8, b.z]), wide = name.offsetWidth;
      name.firstElementChild.style.clipPath = `inset(-20% ${(105 - 110 * ramp(0.1, 0.8, t)).toFixed(1)}% -20% -5%)`; name.lastElementChild.style.opacity = ramp(0.7, 1.1, t);
      name.style.transform = `translate(${Math.max(84, Math.min(innerWidth - wide - 20, x - wide * 0.5)).toFixed(1)}px, ${Math.max(10, y - name.offsetHeight - 4).toFixed(1)}px)`;
    }

    step(dt) { this.voyage.push(this.steered()); this.voyage.step(dt); }
    draw(dt, most = 1) {
      const { voyage, el } = this, { mood, mode } = voyage;
      voyage.draw(dt, most); this.label();
      el.classList.toggle('night', mood.night > 0.5 && mode !== 'dawn' && mode !== 'sheet'); if (mood.night > 0.6 && mode === 'sea') el.classList.add('counting');
    }

    /** Lays the sea over the sheet, as the sheet is, and lets it swell. */
    async begin(id) {
      const { el, voyage } = this;
      cancelAnimationFrame(this.frame); this.held.clear(); this.grip = null;
      el.hidden = false; el.classList.remove('away', 'shown'); this.fit(); voyage.begin(id);
      for (let i = 0; i < 3; i++) { this.draw(1e-3, 1); await new Promise((done) => { requestAnimationFrame(done); }); } // Whoever has the boat is drawn before anything is seen of it.
      el.classList.add('shown'); this.canvas.focus({ preventScroll: true });
      if (filmed) { this.film(); return; }
      let was = performance.now();
      const tick = (now) => {
        const took = now - was, dt = Math.min(0.05, Math.max(0.001, took / 1000)); was = now;
        this.step(dt); this.draw(dt, 1); if (this.pace.took(took)) this.fit();
        this.frame = voyage.mode === 'sheet' ? 0 : requestAnimationFrame(tick); // Once the sheet lies flat there is nothing to draw.
      };
      this.frame = requestAnimationFrame(tick);
    }

    /** The sea fades from the sheet that lies under it. */
    async end() {
      cancelAnimationFrame(this.frame); this.frame = 0; this.el.classList.add('away'); this.el.classList.remove('shown'); this.held.clear(); this.say(''); this.sound.mood({ swell: 0, storm: 0, rain: 0, moon: 0, front: 1, speed: 0, sheet: true });
      await new Promise((done) => { setTimeout(done, 720); });
      if (this.el.classList.contains('away')) this.el.hidden = true;
    }

    /** The rules of all of them, each in its own hand, as canvases (sea.js). */
    strips(how) { const { voyage: { gl, ownInks: inks, ownHands: hands } } = this; return RS.strips(gl, { inks, hands, ...how }); }

    film() {
      const { voyage } = this; let at = 0;
      globalThis.film = { ready: Promise.resolve(), voyage, seek: (t, does = null) => { while (at < t - 1e-6) { does?.(at); this.step(STEP); at += STEP; if (at < t - 1e-6) voyage.camera(STEP); } this.draw(STEP, 21); return voyage.mode; } };
    }
  }

  Object.assign(RS, { Helm });
})(globalThis.RuledSea = globalThis.RuledSea || {});

// pieces/sticker.js
/*
 * A friend as a picture that stands alone, with a white edge to cut along.
 *
 * A sticker is a file that leaves the page, which is neither the gallery nor a video, the two that owners have agreed to (cast.js). So it is phy's alone.
 */
(function (PF) {
  'use strict';
  PF.STICKERS = ['phy'];

  /** Saves a friend that is alive (live.js), as it is turned at this moment. */
  PF.sticker = async function sticker({ id: who, drawing }) {
    if (!PF.STICKERS.includes(who)) return;
    const { svg, id, group, view } = drawing, EDGE = 14, box = group.getBBox(), [x, y, w, h] = [box.x - EDGE, box.y - EDGE, box.width + 2 * EDGE, box.height + 2 * EDGE], size = 1200 / Math.max(w, h), reach = 600;
    const copy = svg.cloneNode(true), sheet = { width: Math.round(w * size), height: Math.round(h * size) };
    copy.querySelectorAll('.pf-construction, image').forEach((e) => e.remove()); copy.removeAttribute('style'); copy.children[2].removeAttribute('opacity');
    copy.querySelector('defs').innerHTML = PF.still(who, {}, { id, dark: true, width: view[2] * size }).match(/<filter[^]*?<\/filter>/)[0]
      .replace(/<filter [^>]*>/, `<filter id="${id}" x="${-reach}" y="${-reach}" width="${2 * reach}" height="${2 * reach}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">`)
      .replace(/stdDeviation="[\d.]+"/, 'stdDeviation="6"').replace(/slope="[\d.]+" intercept="[-\d.]+"/, 'slope="44" intercept="-4.53"');
    copy.querySelector('.pf-slant').setAttribute('transform', 'rotate(-40)'); copy.querySelector('.pf-back').setAttribute('transform', 'rotate(40)');
    for (const [name, value] of Object.entries({ viewBox: [x, y, w, h].join(' '), ...sheet })) copy.setAttribute(name, value);
    const image = Object.assign(new Image(), { src: `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}` }), canvas = Object.assign(document.createElement('canvas'), sheet);
    await image.decode();
    canvas.getContext('2d').drawImage(image, 0, 0, sheet.width, sheet.height);
    Object.assign(document.createElement('a'), { href: canvas.toDataURL(), download: `${who}.png` }).click();
  };
})(globalThis.PhyFriends);

// pieces/disc.js
/*
 * A phenakistoscope: twelve moments of PhyFriends.leap round a disc, each a twelfth of a turn after the last. The disc turns only by whole twelfths, so every
 * drawing lands where the one before it stood, and phy leaps on the spot. It is a flat thing on a pin, with one angle and nothing to lock. It can be printed, cut out
 * and spun before a mirror. It is on phy's page (phy.html).
 *
 * Lengths are in head units. On the printed sheet a unit is 0.088 mm, which makes the disc 190 mm across.
 */
(() => {
  const N = 12, MM = 0.088, INK = '#6d6a63', { PAPER, paint: { repaint, inPencil, Pencil } } = PhyFriends, LEGS = PhyFriends.GROUND.stand - PhyFriends.GROUND.sit;
  const RIM = 95 / MM, SLOT = 78 / MM, FLOOR = 42 / MM, HOLE = 3.7 / MM, HALF = 1.5 / MM, SIZE = 2 * RIM + 20; // FLOOR is the circle phy stands on: the least that keeps the twelve apart.
  const FAST = 12; // Twelfths a second.
  const ring = (r) => `M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0Z`;
  const slots = Array.from({ length: N }, (_, i) => { // Open at the rim, so that scissors reach them.
    const a = ((i + 0.5) / N) * 2 * Math.PI, at = (x, y) => `${(x * Math.cos(a) + y * Math.sin(a)).toFixed(1)} ${(x * Math.sin(a) - y * Math.cos(a)).toFixed(1)}`, out = Math.sqrt(RIM ** 2 - HALF ** 2);
    return { cut: `M${at(-HALF, out + 6)}L${at(-HALF, SLOT)}L${at(HALF, SLOT)}L${at(HALF, out + 6)}Z`, line: `M${at(-HALF, out)}L${at(-HALF, SLOT)}L${at(HALF, SLOT)}L${at(HALF, out)}` };
  });
  /** The rim between the slots, as an outline to cut along. */
  const outline = () => {
    const lean = Math.asin(HALF / RIM), at = (a) => `${(RIM * Math.sin(a)).toFixed(1)} ${(-RIM * Math.cos(a)).toFixed(1)}`;
    return slots.map(({ line }, i) => { const a = ((i + 0.5) / N) * 2 * Math.PI, b = a + (2 * Math.PI) / N; return `${line}M${at(a + lean)}A${RIM} ${RIM} 0 0 1 ${at(b - lean)}`; }).join('');
  };

  /** The disc on its pin, in the reader's hand: a drag turns it, and a flick or the `button` spins it until it runs down. */
  function hand(host, button, turn) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), verb = button.textContent;
    let at = 0, speed = 0, last = 0, held = null, runs = false;
    const show = () => { turn(at); const top = ((Math.round(at) % N) + N) % N + 1; host.setAttribute('aria-valuenow', top); host.setAttribute('aria-valuetext', `drawing ${top} of ${N} is at the top`); };
    for (const [name, value] of Object.entries({ tabindex: 0, role: 'slider', 'aria-label': 'the disc: the arrow keys turn it', 'aria-valuemin': 1, 'aria-valuemax': N })) host.setAttribute(name, value);
    show();
    const spun = (time) => {
      const dt = Math.min(0.05, (time - last) / 1000); last = time;
      if (!held) { at += speed * dt; speed -= Math.sign(speed) * Math.min(Math.abs(speed), (0.7 + 0.12 * Math.abs(speed)) * dt); }
      show();
      if (held || Math.abs(speed) > 0.4) return void requestAnimationFrame(spun);
      at = Math.round(at); speed = 0; runs = false; button.textContent = verb;
    };
    const start = () => { if (runs) return; runs = true; last = performance.now(); requestAnimationFrame(spun); };
    const step = (by) => { speed = 0; at = Math.round(at) + by; show(); };
    button.onclick = () => { if (calm.matches) step(1); else if (speed) speed = 0; else { speed = FAST; button.textContent = 'stop'; start(); } };
    const angle = (e) => { const b = host.getBoundingClientRect(); return (Math.atan2(e.clientY - b.y - b.height / 2, e.clientX - b.x - b.width / 2) / Math.PI) * 6; };
    host.onpointerdown = (e) => { if (e.button) return; host.setPointerCapture(e.pointerId); held = { angle: angle(e), time: e.timeStamp }; speed = 0; start(); };
    host.onpointermove = (e) => {
      if (!held) return;
      const to = angle(e), by = to - held.angle - N * Math.round((to - held.angle) / N), dt = Math.max(4, e.timeStamp - held.time) / 1000;
      at += by; speed += (by / dt - speed) * Math.min(1, dt * 18); held = { angle: to, time: e.timeStamp };
    };
    host.onpointerup = host.onpointercancel = (e) => { if (!held) return; speed = calm.matches || e.timeStamp - held.time > 90 ? 0 : Math.max(-FAST, Math.min(FAST, speed)); held = null; };
    host.onkeydown = (e) => { const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (by) { e.preventDefault(); step(by); } };
  }

  /** Draws the disc in a square `host`, and gives it to the reader. Returns { turn(at), print() }. */
  PhyFriends.disc = function disc(host, button) {
    host.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}" role="img" aria-label="a disc with twelve drawings of phy round it, each further through one leap"><defs></defs>`
      + `<mask id="cuts"><path d="${ring(RIM)}" fill="#fff"/><path d="${ring(HOLE)}${slots.map(({ cut }) => cut).join('')}" fill="#000"/></mask>`
      + `<rect x="${-RIM}" y="${-RIM}" width="${2 * RIM}" height="${2 * RIM}" fill="${PAPER}" mask="url(#cuts)"/><g>${inPencil('disc', '<g class="lines"></g><g class="leaps"></g>')}</g>`
      + `<g class="numbers">${slots.map((_, i) => `<text transform="rotate(${-30 * i})" y="${-FLOOR + 74}">${i + 1}</text>`).join('')}</g></svg>`;
    const svg = host.firstElementChild, all = svg.querySelector('.leaps'), pencil = new Pencil(svg, 'disc');
    repaint(svg.querySelector('.lines'), svg.querySelector('defs'), [{ line: INK, width: 4, d: outline() }, { line: INK, width: 4, d: ring(HOLE) }, { line: '#97938a', width: 3.4, d: ring(FLOOR) }], 'lines');
    for (let i = 0; i < N; i++) {
      const { rise = 0, squash = 0, ...pose } = PhyFriends.leap(-3.5 + (7 * i) / N), figure = PhyFriends.figure('phy', pose); // Beyond 3.5 either side phy only sits.
      const group = all.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'g')), high = 1 - squash;
      group.innerHTML = '<defs></defs><g></g>';
      repaint(group.lastElementChild, group.firstElementChild, figure.items, `leap${i}`);
      group.setAttribute('transform', `rotate(${-30 * i}) translate(0 ${(-FLOOR - rise + LEGS * (pose.stand || 0) - figure.ground * high).toFixed(1)}) scale(${(1 + squash * 0.5).toFixed(3)} ${high.toFixed(3)})`);
    }
    pencil.set(SIZE, 0, [-RIM, -RIM, 2 * RIM, 2 * RIM]);

    /** A sheet of A4 to print, whole on a letter sheet too. It carries the hand inside it where the page is served, and fetches it from the site where the page was opened from disk. */
    async function print() {
      const wide = 210 / MM, high = 297 / MM, mm = (v) => (v / MM).toFixed(1), reach = (RIM * Math.SQRT2).toFixed(0), file = new URL('lib/style/site/fonts/ShantellSans-Latin.woff2', location.href);
      const face = file.protocol === 'file:' ? 'https://rareone0602.github.io/phy_friends/lib/style/site/fonts/ShantellSans-Latin.woff2'
        : await fetch(file).then((r) => r.blob()).then((blob) => new Promise((done) => { const read = new FileReader(); read.onload = () => done(read.result); read.readAsDataURL(blob); }));
      const grain = PhyFriends.still('phy', {}, { id: 'pencil', width: 0.6 * PhyFriends.VIEW.sit[2] }).match(/<filter[^]*?<\/filter>/)[0]
        .replace(/<filter [^>]*>/, `<filter id="pencil" x="-${reach}" y="-${reach}" width="${2 * reach}" height="${2 * reach}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">`);
      const text = (x, y, size, words) => `<text x="${mm(x)}" y="${mm(y)}" font-size="${mm(size)}">${words}</text>`;
      const waste = slots.map((_, i) => [81, 84, 87, 90, 93].map((r) => `<path transform="rotate(${30 * i + 15})" d="M${-HALF} ${-r / MM}L${HALF} ${-(r + 2) / MM}"/>`).join('')).join('');
      const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="${-wide / 2} ${-105 / MM} ${wide} ${high}"><title>phy, leaping: a disc to cut out</title>`
        + `<defs><style>@font-face { font-family: 'Shantell Sans'; font-weight: 300 800; src: url('${face}') format('woff2'); } text { font-family: 'Shantell Sans', sans-serif; font-weight: 300; font-variation-settings: 'INFM' 100, 'BNCE' 30; fill: #3d3c39; }</style>${grain}</defs>`
        + `<g fill="none" stroke="${INK}" stroke-width="3">${waste}<path d="M-20 0H20M0 -20V20"/></g>${inPencil('pencil', svg.querySelector('.pf-back').innerHTML)}`
        + `<g text-anchor="middle">${svg.querySelector('.numbers').innerHTML.replaceAll('<text ', '<text font-size="44" ')}${text(0, -13, 13, 'phy')}${text(0, 17, 4.6, 'phy\'s fwiends')}${text(0, 23, 3, 'rareone0602.github.io/phy_friends')}</g>`
        + text(-84, 113, 5, '1  Glue this to card, cut round it, and cut out the hatched slots.') + text(-84, 122, 5, '2  Push a pencil through the middle until the disc turns freely.')
        + text(-84, 131, 5, '3  Face a mirror, look through the slots from behind, and spin.') + text(-84, 144, 5, 'If phy leaps backwards, spin it the other way.') + '</svg>';
      const href = URL.createObjectURL(new Blob([sheet], { type: 'image/svg+xml' }));
      Object.assign(document.createElement('a'), { href, download: 'phy-disc.svg' }).click();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    }

    const turn = (at) => { const n = ((Math.round(at) % N) + N) % N; svg.style.transform = n ? `rotate(${30 * n}deg)` : ''; }; // One layer, turned whole: nothing is drawn again.
    hand(host, button, turn);
    return { turn, print };
  };
})();

// pieces/sheet.js
/*
 * The sheet (index.html): everybody alive on it, its rules as strings, somebody up close, and the way out to sea.
 *
 *   #howdi       Howdi up close, to be turned any way round, stroked and greeted
 *   #sea         the sheet swells, and the host has the boat; #sea=howdi gives it to Howdi
 *   ?film        at sea nothing moves by itself: see helm.js
 *
 * Everybody is a picture of their own (sprite.js), drawn anew only when their pose changes and moved by the browser. One clock runs the pictures, the wave they come
 * alive in and the strings; it stops when nothing moves, so a sheet that is left alone costs nothing.
 */
(() => {
  'use strict';
  if (!document.querySelector('.friends')) return;
  const PF = globalThis.PhyFriends, RS = globalThis.RuledSea, { cast, live } = PF, { clamp, mix, smooth } = PF.space, { keyOf } = PF.paint, FRIENDS = cast.friends;
  const root = document.documentElement, $ = (selector, from = document) => from.querySelector(selector), sheet = $('.sheet'), grid = $('.friends'), announcer = $('.announcer');
  const night = matchMedia('(prefers-color-scheme: dark)'), upright = matchMedia('(max-aspect-ratio: 1/1)'), SPEC = 'https://github.com/rareone0602/phy_friends/blob/main/lib/fwiends/characters';
  const UNITS = 64; // Of a friend, to a rule.
  const ONS = 1000 / 12; // A drawing is new at most every other frame of a film.
  const BUDGET = 7; // Milliseconds of a frame for drawing.
  const WAVE = 9; // Places a second.
  const ABOUT = 9000; // Milliseconds after the reader's last move in which the others still blink.
  const later = (ms) => new Promise((done) => { setTimeout(done, ms); });
  RS.touch = matchMedia('(pointer: coarse)').matches;
  const sound = new RS.Sound();

  // ---- How the sheet lies

  const size = {}; // `L` is a rule in pixels, `row` and `across` as in the stylesheet, `margin` the place of its margin line and `middle` that of each column.
  function measure() {
    const box = sheet.getBoundingClientRect(), at = grid.getBoundingClientRect(), across = upright.matches ? 3 : 7;
    Object.assign(size, { across, row: across > 3 ? 8 : 7, L: at.width / across / 5.8, margin: parseFloat(getComputedStyle(sheet).paddingLeft), left: at.left - box.left, wide: at.width, high: box.height, first: Math.round((at.top - box.top) / (at.width / across / 5.8)) + 5 });
  }
  const ground = (i) => size.first + Math.floor(i / size.across) * size.row; // The rule somebody sits on, from the head of the sheet,
  const column = (i) => size.left + ((i % size.across) + 0.5) * 5.8 * size.L; // and how far in.

  // ---- The crowd

  const crowd = [...grid.children].map((el, i) => ({ el, i, id: el.dataset.id, rig: $('.rig', el), canvas: document.createElement('canvas'), block: PF.specs[el.dataset.id].kind === 'block', key: '', look: [0, 0], hop: 0, bob: 0, squash: 0, was: '', shut: false }));
  /** How somebody sits when nothing happens. After dark they hold a lantern, and Claude has its laptop open. */
  const rest = (f) => (!night.matches ? {} : f.block ? { laptop: 1 } : { arms: { L: PF.lantern.arm } });
  const posed = (f, more = {}) => {
    const pose = { ...rest(f), look: f.look, ...(f.block ? {} : { head: { yaw: f.look[0] * 16, pitch: f.look[1] * -7 } }), ...(f.shut ? { blink: 1 } : {}), ...more };
    if (more.arms && pose.arms !== rest(f).arms && !f.block && night.matches && (more.arms.L.k ?? 1) < 1) pose.arms = { ...more.arms, L: { to: PF.space.mix3(PF.lantern.arm.to, more.arms.L.to, more.arms.L.k), k: 1 } };
    return pose;
  };
  const queue = new Map(), acts = new Set(); // Drawings that are due, and what moves: each is called with the time until it returns false.
  let frame = 0, alive = false;
  const run = () => { frame ||= requestAnimationFrame(tick); };
  const act = (does) => { acts.add(does); run(); };
  function want(f, pose = posed(f)) { const key = keyOf(pose); if (key === f.key) { queue.delete(f); return; } queue.set(f, [key, pose]); run(); }
  function tick(now) {
    for (const does of acts) if (does(now) === false) acts.delete(does);
    const until = performance.now() + BUDGET;
    for (const [f, [key, pose]] of queue) { queue.delete(f); f.key = key; f.sprite.draw(pose); if (performance.now() > until) break; }
    for (const f of crowd) { const y = f.hop + f.bob, way = Math.abs(y) > 0.02 || f.squash ? `translateY(${y.toFixed(2)}px) scale(${(1 + f.squash * 0.5).toFixed(3)}, ${(1 - f.squash).toFixed(3)})` : ''; if (way !== f.was) f.canvas.style.transform = f.was = way; }
    frame = acts.size || queue.size ? requestAnimationFrame(tick) : 0;
  }

  /** Draws everybody at the size they have now, one after another, and then takes the poster away. */
  let made = 0;
  async function draw() {
    const mine = ++made; measure();
    const dark = night.matches;
    for (const f of crowd) {
      const canvas = document.createElement('canvas'), sprite = new PF.Sprite(canvas, f.id, { unit: size.L / UNITS, dark, holds: dark && !f.block ? PF.lantern : null });
      await sprite.ready;
      if (mine !== made) return;
      f.key = keyOf(posed(f)); sprite.draw(posed(f)); f.next = { canvas, sprite };
      await new Promise((done) => { requestAnimationFrame(() => setTimeout(done)); });
      if (mine !== made) return;
    }
    for (const f of crowd) { f.canvas.remove(); Object.assign(f, f.next); f.rig.prepend(f.canvas); f.el.style.setProperty('--ground', PF.specOf(f.id).ground ?? PF.GROUND.sit); if (f.key !== keyOf(posed(f))) want(f); }
    root.classList.add('live'); alive = true;
  }

  /** The wave they come alive in: it goes once down the sheet, and the rules ring as it passes. Everybody has three drawings for it, made before it sets out: at rest, with their arms on the way, and up. */
  async function wave() {
    if (live.calm()) return;
    const mine = made, still = crowd.map((f) => [posed(f), lifted(f, -1.05), lifted(f, 0)]), stages = crowd.map(() => []);
    for (let i = 0; i < 3 * crowd.length;) {
      const until = performance.now() + BUDGET;
      do { stages[Math.floor(i / 3)].push(crowd[Math.floor(i / 3)].sprite.still(still[Math.floor(i / 3)][i % 3])); i++; } while (i < 3 * crowd.length && performance.now() < until);
      await new Promise((done) => { requestAnimationFrame(done); });
      if (mine !== made || now.at !== 'sheet') return;
    }
    const from = performance.now(), { across } = size, late = (f) => (f.i % across) * 0.7 + Math.floor(f.i / across) * (across > 3 ? 3 : 1.4), last = Math.max(...crowd.map(late));
    act((time) => {
      const at = ((time - from) / 1000) * WAVE - 4, over = at > last + 4 || now.at !== 'sheet' || mine !== made;
      for (const f of crowd) {
        const { hop = 0, squash = 0, arms } = PF.lift(over ? 9 : at - late(f), f.id), k = arms ? arms.L.k ?? arms.L / 42 : 0, stage = k < 0.2 ? 0 : k < 0.72 ? 1 : 2;
        f.hop = -hop * (size.L / UNITS); f.squash = squash;
        if (stage !== (f.stage || 0)) { f.stage = stage; queue.delete(f); f.sprite.show(stages[f.i][stage]); f.key = stage ? '' : keyOf(still[f.i][0]); }
        if (!f.rung && at > late(f) + 1.2) { f.rung = true; if (f.i % across === (across > 3 ? 3 : 1)) pluck(ground(f.i), column(f.i), 0.35, true); }
      }
      if (over) for (const f of crowd) f.rung = false;
      return !over;
    });
  }
  const lifted = (f, u) => { const { hop, squash, ...pose } = PF.lift(u, f.id); return posed(f, pose); };

  // The others look at the reader's hand, and blink for as long as somebody is there.
  let hand = null, about = -1e9, gazing = false, blinks = 0;
  function gaze() {
    about = performance.now();
    blinks ||= setTimeout(blink, 900);
    if (gazing || !alive || now.at !== 'sheet') return;
    gazing = true; let drawn = 0;
    act((time) => {
      if (time - drawn < ONS) return true;
      drawn = time;
      const box = sheet.getBoundingClientRect(), { L } = size;
      for (const f of crowd) {
        const dx = hand ? (hand[0] - box.left - column(f.i)) / L : 0, dy = hand ? (hand[1] - box.top) / L - ground(f.i) + 3 : 0, near = hand ? 1 - smooth(6, 10, Math.hypot(dx, dy)) : 0, step = (v) => Math.round(clamp(v, -1, 1) * near * 4) / 4;
        f.look = [step(dx / 5), step(dy / 5)]; want(f);
      }
      if (time - about < 250) return true;
      return gazing = false;
    });
  }
  function blink() {
    blinks = 0;
    if (performance.now() - about > ABOUT || live.calm() || document.hidden || now.at !== 'sheet') return;
    const f = crowd[Math.floor(Math.random() * crowd.length)];
    if (!acts.size) { f.shut = true; want(f); setTimeout(() => { f.shut = false; want(f); }, 120); }
    blinks = setTimeout(blink, 350 + Math.random() * 900);
  }

  // ---- The rules, which are strings

  const strings = new Map(), LASTS = 1.9;
  /** Plucks a rule at `x`, so hard. It swings between its ends as a string does, and whoever sits on it goes with it. */
  function pluck(k, x, force = 1, quiet = false) {
    const { L } = size, wide = sheet.offsetWidth, last = Math.floor((size.high + 1) / L);
    if (k < 2 || k > last || live.calm()) { if (!quiet && k >= 2) sound.pluck(Math.round(clamp((k - 2) / (last - 2), 0, 1) * 20)); return; }
    if (!quiet) sound.pluck(Math.round(clamp((k - 2) / (last - 2), 0, 1) * 20));
    let string = strings.get(k);
    if (!string) {
      const dots = Math.min(2, devicePixelRatio || 1), canvas = Object.assign(document.createElement('canvas'), { className: 'string', width: Math.round(wide * dots), height: Math.round((2 * L - 1) * dots) });
      canvas.style.top = `${(k - 1) * L}px`; canvas.style.backgroundPosition = `var(--margin-x) 0, 0 ${-(k - 1) * L}px, 0 0`;
      string = { k, canvas, dots, pen: canvas.getContext('2d'), sits: crowd.filter((f) => ground(f.i) === k), ink: getComputedStyle(sheet).getPropertyValue('--rule') };
      strings.set(k, string); sheet.prepend(canvas);
      if (strings.size === 1) act(swing);
    }
    const p = clamp(x / wide, 0.04, 0.96);
    Object.assign(string, { from: performance.now(), high: Math.min(0.42 * L, 15) * force, modes: Array.from({ length: 7 }, (_, n) => (2 * Math.sin((n + 1) * Math.PI * p)) / ((n + 1) ** 2 * Math.PI ** 2 * p * (1 - p))) });
  }
  function swing(now) {
    const { L } = size, wide = sheet.offsetWidth;
    for (const string of strings.values()) {
      const { pen, dots, canvas, modes, high, sits } = string, t = (now - string.from) / 1000, done = t > LASTS;
      const bends = modes.map((a, i) => a * high * Math.cos((i + 1) * 23 * t) * Math.exp(-(2 + 1.1 * i) * Math.max(0, t)) * (1 - smooth(LASTS - 0.4, LASTS, t)));
      const at = (x) => { let y = 0; for (let n = 0; n < 7; n++) y += bends[n] * Math.sin((n + 1) * Math.PI * x / wide); return y; };
      for (const f of sits) f.bob = done ? 0 : at(column(f.i));
      if (done) { canvas.remove(); strings.delete(string.k); continue; }
      pen.setTransform(dots, 0, 0, dots, 0, 0); pen.clearRect(0, 0, wide, 2 * L);
      const own = sits.filter((f) => f.own), clear = (x) => own.some((f) => Math.abs(x - column(f.i)) < 2.75 * L);
      pen.strokeStyle = string.ink; pen.lineWidth = 1; pen.beginPath(); let down = false;
      for (let x = 0; x <= wide + 7; x += 8) { if (clear(x)) down = false; else { pen[down ? 'lineTo' : 'moveTo'](x, L - 0.5 + at(x)); down = true; } }
      pen.stroke();
      for (const f of own) { const { width, height } = f.own, left = column(f.i) - 2.9 * L, step = 4; for (let x = 0; x < 5.8 * L; x += step) pen.drawImage(f.own, (x / (5.8 * L)) * width, 0, (step / (5.8 * L)) * width, height, left + x, L / 2 - 0.5 + at(left + x), step, L); }
    }
    return strings.size > 0;
  }
  let finger = null; // Where a hand is that goes over the rules, and whether it is down.
  const ruleAt = (y) => (y - sheet.getBoundingClientRect().top + 0.5) / size.L;
  addEventListener('pointerdown', (event) => {
    if (now.at !== 'sheet' || event.button || event.target.closest('.owner, nav, footer')) return;
    sound.wake(); finger = { y: ruleAt(event.clientY), x: event.clientX, time: event.timeStamp, down: true, from: [event.clientX, event.clientY] };
  });
  addEventListener('pointermove', (event) => {
    if (now.at !== 'sheet' || !alive) return;
    const mouse = event.pointerType !== 'touch', y = ruleAt(event.clientY), was = finger, down = Boolean(event.buttons) && Boolean(was?.down);
    if (mouse) { hand = [event.clientX, event.clientY]; gaze(); }
    finger = { ...was, y, x: event.clientX, time: event.timeStamp, down };
    if (!was || (!mouse && !down)) return;
    const fast = Math.abs(y - was.y) * size.L / Math.max(4, event.timeStamp - was.time), [a, b] = [was.y, y].sort((p, q) => p - q);
    if (!down && (fast < 0.5 || strings.size > 8)) return; // A hand that only goes by hardly touches them.
    for (let k = Math.ceil(a), n = 0; k < b && n < 6; k++, n++) pluck(k, event.clientX, down ? clamp(0.45 + fast * 0.4, 0.45, 1) : clamp(fast * 0.18, 0.08, 0.3), !down);
  }, { passive: true });
  addEventListener('pointerup', (event) => {
    if (!finger?.down) return;
    const still = Math.hypot(event.clientX - finger.from[0], event.clientY - finger.from[1]) < 7;
    if (still && now.at === 'sheet' && !event.target.closest?.('a, button')) pluck(Math.round(finger.y), event.clientX, 0.8);
    finger = event.pointerType === 'touch' ? null : { ...finger, down: false, slid: !still };
  });
  addEventListener('pointercancel', () => { finger = null; });
  root.addEventListener('pointerleave', () => { hand = null; finger = null; if (now.at === 'sheet') gaze(); });
  addEventListener('scroll', () => { about = performance.now(); if (alive && now.at === 'sheet') blinks ||= setTimeout(blink, 500); }, { passive: true });
  grid.addEventListener('click', (event) => { if (finger?.slid && event.target.closest('.rig')) event.preventDefault(); }); // The end of a stroke over the rules is no click.
  grid.addEventListener('dragstart', (event) => event.preventDefault());

  // ---- Somebody up close

  const near = document.body.appendChild(Object.assign(document.createElement('section'), { className: 'near', hidden: true, innerHTML: '<div class="lit"></div><div class="rig" role="button" tabindex="0"></div>'
    + '<div class="card"><h2></h2><p class="kind"></p><p><a class="whose"></a></p><div class="do"><a class="out" href="#sea"></a><button type="button" class="how" aria-pressed="false">workings</button><a class="spec" hidden>the spec</a><button type="button" class="sticker">save as a sticker</button><a class="me" href="phy.html">that\'s me</a></div></div>'
    + '<button type="button" class="back">back</button>' }));
  const rig = $('.rig', near), card = $('.card', near), lit = $('.lit', near), how = $('.how', near);
  let shown = null;
  /** Where the sheet lies `k` of the way to somebody: how much nearer, and how far it has moved. The point that keeps still is the same all the way. */
  function zoomed(k) {
    const { from, to, scale } = shown, by = scale ** k, share = scale === 1 ? k : (by - 1) / (scale - 1);
    return { by, dx: (to[0] - from[0]) * share, dy: (to[1] - from[1]) * share };
  }
  function zoom(k) {
    const { from, to, scale, f, at } = shown, { by, dx, dy } = zoomed(k), { L } = size, x = from[0] + dx, y = from[1] + dy;
    sheet.style.transform = `translate(${dx}px, ${dy}px) scale(${by})`;
    rig.style.transform = k === 1 ? '' : `translate(${x - to[0]}px, ${y - to[1]}px) scale(${by / scale})`; lit.style.transform = rig.style.transform;
    for (const [name, value] of Object.entries({ '--apart': L * by, '--at-y': (y + 0.5 * by) % (L * by) + (k === 1 ? 0.5 : 0), '--at-x': x + (size.margin - at[0]) * by, '--head': Math.max(0, y - (ground(f.i) - 1.5) * L * by) })) near.style.setProperty(name, `${value}px`);
    grid.style.opacity = $('header', sheet).style.opacity = $('footer', sheet).style.opacity = 1 - smooth(0, 0.62, k);
  }
  /** Goes from `a` to `b` of the way in so many milliseconds, or at once for a reader who asks for less motion. */
  const go = (a, b, ms) => new Promise((done) => {
    if (live.calm()) { zoom(b); done(); return; }
    const from = performance.now(), step = (now) => { const t = clamp((now - from) / ms, 0, 1), k = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; zoom(mix(a, b, k)); if (t < 1) requestAnimationFrame(step); else done(); };
    requestAnimationFrame(step);
  });
  /** How large a rule is up close: as large as there is room for, whichever way whoever sits on it is turned. */
  const close = () => Math.round(upright.matches ? Math.min((innerWidth * 0.92) / 6.2, (innerHeight * 0.56) / 6.4) : Math.min(innerHeight / 8.2, (innerWidth * 0.56) / 6.4));
  /** Where somebody is seen up close. */
  function stand(f) {
    const box = sheet.getBoundingClientRect(), wide = innerWidth, tall = innerHeight, high = upright.matches, L = close();
    const at = [column(f.i), ground(f.i) * size.L], to = high ? [Math.round(wide / 2), Math.round(L * 6.3)] : [Math.round(wide * 0.37), Math.round(tall / 2 + 2.9 * L)];
    shown = { f, at, L, scale: L / size.L, from: [box.left + at[0], box.top + at[1]], to };
    const u = L / UNITS, foot = PF.specOf(f.id).ground ?? PF.GROUND.sit;
    Object.assign(rig.style, { left: `${to[0] - 152 * u}px`, top: `${to[1] - 1 - (foot + 172) * u}px`, width: `${Math.round(304 * u)}px`, height: `${Math.round(312 * u)}px`, transformOrigin: `${152 * u}px ${(foot + 172) * u}px` });
    Object.assign(lit.style, { left: `${to[0] - 4.2 * L}px`, top: `${to[1] - 5.4 * L}px`, width: `${8.4 * L}px`, height: `${6.6 * L}px`, transformOrigin: `${4.2 * L}px ${5.4 * L}px` });
    const line = L / Math.max(1, Math.round(L / 33)), first = high ? to[1] : to[1] - Math.round(4 * L / line) * line;
    card.style.setProperty('--L', `${line}px`); Object.assign(card.style, { left: high ? `max(24px, ${Math.round(wide / 2 - 2.6 * L)}px)` : `${Math.round(to[0] + 3.7 * L + 24)}px`, right: '20px', top: `${first}px` });
  }
  function fill(id) {
    const { name, species, credit } = FRIENDS[id];
    $('h2', card).textContent = name; $('.kind', card).textContent = species;
    Object.assign($('.whose', card), { textContent: credit.handle, href: credit.href });
    Object.assign($('.out', card), { textContent: 'take the boat out', href: `#sea=${id}` }); $('.spec', card).href = `${SPEC}/${id}/${id}.js`; $('.spec', card).hidden = true;
    $('.sticker', card).hidden = !PF.STICKERS.includes(id); $('.me', card).hidden = id !== cast.host; how.setAttribute('aria-pressed', false);
    near.setAttribute('aria-label', `${name}, up close`); rig.setAttribute('aria-label', `say hi to ${name}; the arrow keys turn ${name === 'phy' ? 'them' : 'the friend'} round`); rig.setAttribute('aria-description', FRIENDS[id].looks);
  }
  const alight = (f) => (night.matches && !f.block ? { holds: PF.lantern } : {});
  async function approach(id) {
    const f = crowd.find((f) => f.id === id);
    measure(); stand(f); fill(id);
    root.classList.add('held'); near.hidden = false; f.canvas.style.visibility = 'hidden'; sheet.classList.add('zooming'); sheet.inert = true;
    shown.friend = PF.live(rig, id, { keeps: 2500, reach: 900, announcer, ...alight(f) });
    zoom(0);
    for (const link of near.querySelectorAll('.whose')) if (!f.block) shown.friend.attend(link);
    for (let i = 0; i < 2; i++) await new Promise((done) => { requestAnimationFrame(done); }); // It is drawn large, which takes a moment, before anything moves.
    await go(0, 1, 620);
    grid.style.visibility = 'hidden'; near.classList.add('there'); document.title = `${FRIENDS[id].name} · phy's fwiends`;
    rig.focus({ preventScroll: true });
  }
  async function retreat() {
    const { f, friend } = shown;
    near.classList.remove('there'); grid.style.visibility = ''; friend.q = [1, 0, 0, 0]; friend.spin = [0, 0, 0]; friend.hi = null; friend.trace(false); live.wake();
    await go(1, 0, 460);
    sheet.classList.remove('zooming'); sheet.inert = false; sheet.style.transform = ''; for (const el of [grid, $('header', sheet), $('footer', sheet)]) el.style.opacity = '';
    f.canvas.style.visibility = ''; friend.leave(); near.hidden = true; root.classList.remove('held'); shown = null; document.title = "phy's fwiends";
    f.rig.focus({ preventScroll: true });
  }
  how.onclick = () => { const on = how.getAttribute('aria-pressed') !== 'true'; how.setAttribute('aria-pressed', on); shown.friend.trace(on); $('.spec', card).hidden = !on; };
  $('.sticker', card).onclick = () => PF.sticker(shown.friend);
  $('.back', near).onclick = () => home();

  // ---- The sea

  let helm = null;
  const ring = { image: null };
  const token = (name) => getComputedStyle(root).getPropertyValue(name).trim();
  /** How the sheet lies in the window, in rules from its margin line and its head: what the sea begins as, and what it ends as. */
  const lie = () => {
    measure();
    const box = sheet.getBoundingClientRect(), { L, across, row, margin, left, wide } = size, X = (x) => (x - margin) / L, seats = Object.fromEntries(crowd.map((f) => [f.id, [X(column(f.i)), ground(f.i)]]));
    return { rule: L, middle: [X(innerWidth / 2 - box.left), (innerHeight / 2 - box.top + 0.5) / L], seats, across, apart: row, size: RS.UNIT / UNITS, span: [X(left), X(left + wide)], dusk: night.matches, paper: { day: RS.partsOf(token('--paper')), rule: RS.partsOf(token('--rule')), margin: RS.partsOf(token('--margin')) }, write: (id) => written(id) };
  };
  /** Everything on the sheet but its rules and `id`, on a canvas as large as the window. */
  const ringed = () => { const at = /url\("(data:[^]*)"\)/.exec(token('--mark-ring'))?.[1], image = new Image(); image.src = at ? at.replaceAll('\\"', '"') : ''; return image.decode().then(() => image, () => null); };
  function written(id) {
    const dots = Math.min(2, devicePixelRatio || 1), canvas = Object.assign(document.createElement('canvas'), { width: Math.round(innerWidth * dots), height: Math.round(innerHeight * dots) }), pen = canvas.getContext('2d');
    pen.scale(dots, dots);
    for (const f of crowd) if (f.id !== id && f.sprite) { const at = f.canvas.getBoundingClientRect(); if (at.bottom > 0 && at.top < innerHeight) pen.drawImage(f.canvas, at.left, at.top, at.width, at.height); }
    if (ring.image) for (const [el, corner] of [[$('nav [aria-current]', sheet), true], [$('[data-host] b', sheet), false]]) { // The pencilled rings.
      const at = el.getBoundingClientRect(), style = getComputedStyle(el, '::after'), w = parseFloat(style.width), h = parseFloat(style.height);
      if (corner) pen.drawImage(ring.image, at.left + parseFloat(style.left), at.top + parseFloat(style.top), w, h); else pen.drawImage(ring.image, at.left + at.width / 2 - w / 2, at.top + parseFloat(style.top), w, h);
    }
    const texts = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT), range = document.createRange();
    while (texts.nextNode()) {
      const node = texts.currentNode, style = getComputedStyle(node.parentElement);
      if (!node.data.trim() || node.parentElement.closest(`script, svg, [data-id="${id}"] .rig`)) continue;
      pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`; pen.fillStyle = style.color; pen.textBaseline = 'alphabetic';
      if (node.parentElement.tagName === 'H1') { // The title leans, and has the grain of graphite.
        const box = grid.getBoundingClientRect(), m = pen.measureText(node.data), high = size.L * 2, top = sheet.getBoundingClientRect().top + parseFloat(style.top);
        pen.save(); pen.translate(box.left, top + high); pen.rotate(-Math.PI / 180); pen.filter = 'url(#graphite)'; pen.fillText(node.data, 0, -high / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2); pen.restore(); continue;
      }
      for (const word of node.data.matchAll(/\S+/g)) { // Word by word, since the browser has broken the lines.
        range.setStart(node, word.index); range.setEnd(node, word.index + word[0].length);
        const at = range.getBoundingClientRect(), m = pen.measureText(word[0]);
        if (at.bottom > 0 && at.top < innerHeight && at.width) pen.fillText(word[0], at.left, (at.top + at.bottom) / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
      }
    }
    return canvas;
  }
  /** Whoever has been met keeps the rule they have at sea. */
  function keep(ids) {
    const dots = Math.min(64, Math.round(size.L * Math.min(2, devicePixelRatio || 1)));
    const strips = helm.strips({ cell: 5.8, dots, from: crowd.map((f) => (column(f.i) - 2.9 * size.L - size.margin) / size.L) });
    for (const f of crowd) { if (!ids.has(f.id)) continue; f.el.classList.add('met'); $('.own', f.el)?.remove(); f.own = Object.assign(strips[f.i], { className: 'own' }); f.el.prepend(f.own); }
  }
  async function putOut(id) {
    if (!alive) { await drawn; if (!alive) return false; }
    acts.clear(); for (const [k, string] of strings) { string.canvas.remove(); strings.delete(k); } for (const f of crowd) { f.hop = f.bob = f.squash = f.stage = 0; f.look = [0, 0]; f.shut = false; want(f); } gazing = false; run();
    while (queue.size) await later(20);
    ring.image = await ringed();
    root.classList.add('held');
    try { helm ||= new RS.Helm({ lie, sound, announcer, calm: live.calm(), back: home, home(ids) { keep(ids); leftSea(); } }); } catch (error) { console.warn(error); root.classList.remove('held'); live.tell(announcer, 'The sea needs WebGL 2, which this browser has not got.'); return false; }
    sheet.inert = true; document.title = "the ruled sea · phy's fwiends";
    await helm.begin(id);
    return true;
  }
  const ashore = async () => { root.classList.remove('held'); sheet.inert = false; document.title = "phy's fwiends"; await helm.end(); };

  // ---- Where the reader is, which is what the address says

  const now = { at: 'sheet', who: null };
  let turn = Promise.resolve(), mine = 0; // `mine` counts the steps that were taken from this page, and can be taken back.
  const asked = () => { const [name, who] = decodeURIComponent(location.hash.slice(1)).split('='); return name === 'sea' ? { at: 'sea', who: FRIENDS[who] ? who : cast.host } : crowd.some((f) => f.id === name) ? { at: 'near', who: name } : { at: 'sheet', who: null }; };
  const route = () => { turn = turn.then(async () => {
    const to = asked();
    if (to.at === now.at && to.who === now.who) return;
    if (now.at === 'near') await retreat(); else if (now.at === 'sea') await ashore();
    Object.assign(now, { at: 'sheet', who: null });
    if (to.at === 'near') { Object.assign(now, to); await approach(to.who); } else if (to.at === 'sea') { Object.assign(now, to); if (!await putOut(to.who)) { Object.assign(now, { at: 'sheet', who: null }); clean(); } }
  }).catch((error) => console.error(error)); return turn; };
  const clean = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = 'sheet'; } };
  /** Back to the sheet: by the way the reader came, or, if they came by a link, at once. */
  function home() { if (mine > 0) { mine = 0; history.back(); } else { clean(); route(); } }
  /** The voyage has ended on the sheet by itself. */
  function leftSea() { turn = turn.then(async () => { if (now.at !== 'sea') return; await ashore(); Object.assign(now, { at: 'sheet', who: null }); mine = 0; clean(); }); }
  document.addEventListener('click', (event) => { const link = event.target.closest?.('a[href^="#"]'); if (link && !event.defaultPrevented) { if (now.at !== 'sheet') { event.preventDefault(); try { history.replaceState(null, '', link.getAttribute('href')); route(); } catch { location.hash = link.getAttribute('href'); } } else mine = 1; sound.wake(); } });
  addEventListener('hashchange', route);
  addEventListener('keydown', (event) => { if (event.key === 'Escape' && now.at !== 'sheet') home(); });

  const resized = () => { if (now.at === 'near') { measure(); stand(shown.f); zoom(1); } else if (now.at === 'sea') return; const L = size.L; measure(); if (Math.abs(L - size.L) > 0.2) { clearTimeout(resized.due); resized.due = setTimeout(() => draw(), 160); } };
  addEventListener('resize', resized); night.addEventListener('change', () => draw());
  document.addEventListener('visibilitychange', () => sound.hush(document.hidden));

  measure();
  const drawn = draw(), begun = drawn.then(() => { if (now.at === 'sheet') { about = performance.now(); blinks ||= setTimeout(blink, 4200); return wave(); } }).then(() => { const u = (close() / UNITS); return later(250).then(() => PF.paint.bake(Math.round(304 * u), Math.round(312 * u))); }); // And the grain of whoever is looked at up close.
  route();
  globalThis.Sheet = { crowd, size, strings, now, sound, drawn, begun, pluck, wave, lie, get helm() { return helm; }, get shown() { return shown; }, get busy() { return Boolean(frame); } };
})();
