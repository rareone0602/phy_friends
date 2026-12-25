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
