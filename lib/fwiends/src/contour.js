/*
 * Contours: closed outlines in the plane, as dense lists of points, and their SVG path data.
 *
 * Specs name a shape and its size; the shapes are few and rounded. Free outlines are splines through
 * a handful of points, where a third element of 1 marks a sharp corner.
 */
(function (PF) {
  'use strict';
  const { mix, RAD } = PF.space;
  const STEP = 3; // Units between the points of an outline.

  const around = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * 2 * Math.PI));
  const line = (a, b) => {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP));
    return Array.from({ length: n }, (_, i) => [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)]);
  };
  const quad = (a, c, b, step = STEP) => {
    const n = Math.max(3, Math.round((Math.hypot(c[0] - a[0], c[1] - a[1]) + Math.hypot(b[0] - c[0], b[1] - c[1])) / step));
    return Array.from({ length: n }, (_, i) => {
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
      const cap = (sign) => Array.from({ length: 9 }, (_, i) => {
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
      const [ax, ay] = polygon[i], [bx, by] = polygon[j];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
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
          const [a, b] = out.slice(-2);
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
  const TENTHS = []; // The text of every tenth met so far: writing numbers out was the costliest part of a figure.
  const tenth = (v) => { const k = Math.round(v * 10); return (TENTHS[k < 0 ? -2 * k - 1 : 2 * k] ??= String(k / 10 || 0)); };
  const pt = (p) => `${tenth(p[0])} ${tenth(p[1])}`;

  /** A closed path through the midpoints of a dense outline, which rounds each corner slightly, as a pencil does. */
  function closedPath(points) {
    if (points.length < 3) return '';
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = `M${pt(mid(points[points.length - 1], points[0]))}`;
    points.forEach((p, i) => { d += `Q${pt(p)} ${pt(mid(p, points[(i + 1) % points.length]))}`; });
    return `${d}Z`;
  }

  const openPath = (points) => (points.length < 2 ? '' : `M${points.map(pt).join('L')}`);

  PF.contour = { STEP, SHAPES, outline, flipped, spline, quad, line, inside, hull, closedPath, openPath, n1, pt };
})(globalThis.PhyFriends);
