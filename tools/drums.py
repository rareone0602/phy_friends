"""Solve the two drums of spare 14 (demo/spares/drums.js) and write what the page draws and plays from them.

  python3 -m venv /tmp/drums-venv && /tmp/drums-venv/bin/pip install numpy scipy
  /tmp/drums-venv/bin/python tools/drums.py            # About a minute on twelve cores; writes drums-data.js.
  /tmp/drums-venv/bin/python tools/drums.py --check    # Writes nothing: checks the solve and the written modes.

The drums are Gordon, Webb and Wolpert's isospectral pair at the vertices of T. A. Driscoll, "Eigenmodes of
isospectral drums", SIAM Review 39 (1997), Figure 1.1: two octagons of seven right isosceles triangles with legs of
2, each of area 14 and perimeter 12 + 6 sqrt(2).

What it computes, for the Dirichlet Laplacian on each drum (-u'' = lambda u inside, u = 0 on the edge):
- The first ten eigenvalues, by the method of particular solutions in its subspace-angle form (Betcke and Trefethen,
  "Reviving the method of particular solutions", SIAM Review 47, 2005): Fourier-Bessel functions at each of the eight
  corners, each vanishing on the corner's two edges, and the eigenvalue taken where the space they span comes closest
  to holding a function that is zero on the whole edge. Each is solved on both drums at two sizes of basis, and must
  agree with Driscoll's Table 3.1, where all his digits are believed correct. lambda_9 must equal 5 pi^2 / 4, the
  first mode of one triangle.
- The second eigenfunction on each drum, from the same basis, on a grid: its nodal line (the zero contour, chained and
  ended where the normal derivative changes sign along the edge, located numerically to within ENDS) and its
  contours at +-0.2, ..., +-0.8 of
  its largest value. Each contour is traced on a grid, its points moved onto the true contour by Newton's method,
  and resampled to a few points through which a Catmull-Rom spline stays within a tenth of a pixel of it (the nodal
  line) or a quarter of a pixel (the shading's contours) at the page's largest scale.
- The first ten eigenfunctions on each drum, by which drums.js sets how loud each partial is where the drum is
  struck: each normalized so that the integral of its square over the drum is 1, signed so that its largest value on
  the grid is positive, and written at the nodes of a grid of spacing 1 / GRID for bilinear interpolation (see
  mode_on_grid), with the point at which a key strikes, the one farthest from all ten nodal sets.

It writes demo/spares/drums-data.js, which is generated: run this rather than edit it. With --check it writes
nothing, and instead solves both drums again by finite differences, an independent method, and fails (exit 1) where
the two disagree by more than CHECK allows; and it reads the ten modes back from the grid as drums.js does, and fails
where they stray from the solved modes by more than CHECK allows (see check_modes).
"""
import argparse
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

os.environ.setdefault('OMP_NUM_THREADS', '1')  # The work is split across processes, one thread each.
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')

import numpy as np  # noqa: E402
import scipy.linalg as la  # noqa: E402
import scipy.special as special  # noqa: E402
from scipy.optimize import minimize_scalar  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'demo' / 'spares' / 'drums-data.js'

# Driscoll (1997), Figure 1.1, counterclockwise.
DRUMS = {
    'left': [(-3, 1), (-1, -1), (1, -1), (1, -3), (3, -1), (3, 1), (-1, 1), (-1, 3)],
    'right': [(-3, 3), (-3, 1), (1, -3), (1, -1), (3, -1), (1, 1), (-1, 1), (-1, 3)],
}
# Driscoll (1997), Table 3.1: the first ten of the 25 eigenvalues he lists, "all digits shown are believed to be
# correct".
DRISCOLL = [2.53794399980, 3.65550971352, 5.17555935622, 6.53755744376, 7.24807786256,
            9.20929499840, 10.5969856913, 11.5413953956, 12.3370055014, 13.0536540557]
NOISE = 1e-11          # How closely Brent's method places a minimum of sigma, found by repeating it.
SIZES = (40, 48)       # Fourier-Bessel terms at each singular corner, coarse and fine; a regular corner takes half.
LEVELS = (0.2, 0.4, 0.6, 0.8)
SCALE = 52             # The page's largest drawing, in pixels per unit, by which the spline tolerance is set.
TOLERANCE = {'nodal': 0.1 / SCALE, 'shade': 0.25 / SCALE}
ENDS = 1e-6            # How closely the nodal line's ends must agree when the normal derivative's step is halved.
# What --check allows, on the grid of 1/128. The grid's spectra on the two drums must agree to rounding, since its
# nodes lie on the triangles' corners and the transplantation holds on it; its lambda_2, which converges only as
# h^(4/3) at the re-entrant corners, must lie within 1e-3 of the solved one and closer than on the grid of 1/64; and
# its nodal line within 3e-3 units of the drawn one, the spline's own tolerance (TOLERANCE['nodal'], 1.9e-3) and the
# grid's error (under 1e-3) together.
CHECK = {'spectra': 1e-9, 'lambda2': 1e-3, 'nodal': 3e-3}
GRID = 16              # Nodes per unit of the grid that holds the ten modes: 3.3 pixels apart at SCALE.
QUADRATURE = 8         # Squares per unit of the rule that finds each mode's norm; 16 squares per unit agree to 1e-7.
# The two characters that write each value on the grid, 12 bits in all: 2048 + round(2047 value / peak).
CODE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
# What --check allows of the modes read back from the grid (see check_modes), as fractions of each mode's peak.
# Bilinear interpolation's error is at most about h^2 lambda / 8 of the peak, 0.64% for lambda_10, which is less than
# the change that half a pixel's move at SCALE makes at the mode's root-mean-square gradient, sqrt(lambda / 14), for
# every one of the ten. Within two nodes of a re-entrant corner, where a mode grows as r^(2/3) and its gradient is
# unbounded, the error shrinks only as h^(2/3), and is held to 'corner'; there it must also be smaller than the change
# that a move of one pixel makes at the same point. 'silent' bounds the second mode read along the drawn nodal line,
# 'norm' the distance from 1 of the grid's own L2 norm, and 'key' the smallest of the ten modes at the key's point.
MODES_CHECK = {'interpolation': 0.01, 'corner': 0.06, 'silent': 0.01, 'norm': 1e-4, 'key': 0.15}


# ---------------------------------------------------------------- Geometry

def corners(polygon):
    """Each corner as (vertex, direction of its outgoing edge, interior angle), for a counterclockwise polygon."""
    P = np.array(polygon, float)
    out = []
    for j in range(len(P)):
        ahead, behind = P[(j + 1) % len(P)] - P[j], P[j - 1] - P[j]
        start = np.arctan2(ahead[1], ahead[0])
        angle = (np.arctan2(behind[1], behind[0]) - start) % (2 * np.pi)
        out.append((P[j], start, angle))
    return out


def inside(points, polygon):
    """Whether each point lies inside the polygon (even-odd rule)."""
    x, y = points[:, 0], points[:, 1]
    result = np.zeros(len(points), bool)
    for (x1, y1), (x2, y2) in zip(polygon, polygon[1:] + polygon[:1]):
        if y1 == y2:
            continue
        crosses = (y1 > y) != (y2 > y)
        result ^= crosses & (x < x1 + (y - y1) * (x2 - x1) / (y2 - y1))
    return result


def edge_points(polygon, per_edge):
    """Points along every edge, clustered towards the corners as Chebyshev points are."""
    t = (1 - np.cos(np.pi * (np.arange(per_edge) + 0.5) / per_edge)) / 2
    P = np.array(polygon, float)
    return np.vstack([P[j] + np.outer(t, P[(j + 1) % len(P)] - P[j]) for j in range(len(P))])


def interior_points(polygon, count, seed=1):
    rng = np.random.default_rng(seed)
    found = np.empty((0, 2))
    while len(found) < count:
        trial = rng.uniform(-3, 3, (4 * count, 2))
        found = np.vstack([found, trial[inside(trial, polygon)]])
    return found[:count]


# ---------------------------------------------------------------- The method of particular solutions

def basis(points, lam, polygon, size):
    """J_(k nu)(sqrt(lam) r) sin(k nu theta) about every corner, where nu = pi / angle: each solves the Helmholtz
    equation and vanishes on its corner's two edges. theta is cut along the exterior bisector, a ray that leaves
    each of these drums without meeting it again, so each function is smooth inside."""
    k = np.sqrt(lam)
    columns = []
    for vertex, start, angle in corners(polygon):
        nu = np.pi / angle
        d = points - vertex
        r = np.hypot(d[:, 0], d[:, 1])
        theta = (np.arctan2(d[:, 1], d[:, 0]) - start - (angle / 2 - np.pi)) % (2 * np.pi) + (angle / 2 - np.pi)
        terms = size if abs(nu - round(nu)) > 1e-12 else size // 2
        for m in range(1, terms + 1):
            columns.append(special.jv(m * nu, k * r) * np.sin(m * nu * theta))
    return np.array(columns).T


class Solver:
    def __init__(self, polygon, size):
        self.polygon, self.size = polygon, size
        self.edge = edge_points(polygon, 3 * size)
        self.interior = interior_points(polygon, 8 * size)

    def _factor(self, lam, cutoff):
        A = np.vstack([basis(self.edge, lam, self.polygon, self.size), basis(self.interior, lam, self.polygon, self.size)])
        scale = np.linalg.norm(A, axis=0)
        U, S, Vt = la.svd(A / scale, full_matrices=False)
        rank = int(np.sum(S > S[0] * cutoff))
        _, s, wt = la.svd(U[:len(self.edge), :rank], full_matrices=False)
        return S[:rank], Vt[:rank], scale, s[-1], wt[-1]

    def sigma(self, lam):
        """The sine of the angle between the basis's span and the functions that vanish on the edge: zero exactly at
        an eigenvalue, and about as small as the basis is accurate there."""
        return self._factor(lam, 1e-14)[3]

    def eigenvalue(self, near, width):
        """The eigenvalue within width of near. sigma is smooth with a sharp minimum there, so Brent's method finds
        it to about the basis's accuracy; the bounded variant would stop at a relative 1e-8."""
        found = minimize_scalar(self.sigma, bracket=(near - width, near, near + width), method='brent', tol=1e-15)
        return found.x, found.fun

    def mode(self, lam):
        """The eigenfunction at lam, as coefficients of the basis."""
        S, Vt, scale, _, w = self._factor(lam, 1e-12)
        return (Vt.T / S) @ w / scale


def solve_one(job):
    name, index, guess = job
    polygon = DRUMS[name]
    # A first look with a small basis, bounded to the guess's neighborhood, where this is the only minimum; then
    # each size of basis starts from the last one's answer.
    lam = minimize_scalar(Solver(polygon, 16).sigma, bounds=(guess - 0.02, guess + 0.02), method='bounded').x
    estimates = []
    for size in (24,) + SIZES:
        lam, sigma = Solver(polygon, size).eigenvalue(lam, 1e-5 if size == 24 else 1e-7)
        estimates.append((size, lam, sigma))
    return name, index, estimates[1:]


# ---------------------------------------------------------------- Finite differences (for --check and the guesses)

def finite_differences(polygon, n, count):
    """The five-point Laplacian on the grid of spacing 1/n, whose nodes include every vertex; its eigenvalues
    converge slowly (the re-entrant corners), but they place each eigenvalue to within 0.01 from n = 32."""
    import scipy.sparse as sparse
    import scipy.sparse.linalg as sparse_linalg
    h = 1 / n
    ticks = np.arange(-3 * n, 3 * n + 1)
    I, J = np.meshgrid(ticks, ticks, indexing='ij')
    points = np.c_[I.ravel(), J.ravel()] * h
    keep = inside(points, polygon) & ~on_edge(points, polygon)
    index = np.full(points.shape[0], -1)
    index[keep] = np.arange(keep.sum())
    index = index.reshape(I.shape)
    ii, jj = np.nonzero(index >= 0)
    me = index[ii, jj]
    rows, cols, vals = [me], [me], [np.full(len(me), 4.0)]
    for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        a, b = ii + di, jj + dj
        ok = (a >= 0) & (a < index.shape[0]) & (b >= 0) & (b < index.shape[1])
        other = np.full(len(me), -1)
        other[ok] = index[a[ok], b[ok]]
        rows.append(me[other >= 0]); cols.append(other[other >= 0]); vals.append(-np.ones((other >= 0).sum()))
    A = sparse.csc_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), shape=(len(me),) * 2)
    w, V = sparse_linalg.eigsh(A / h / h, k=count, sigma=0, which='LM', v0=np.ones(len(me)))
    order = np.argsort(w)
    return w[order], V[:, order], index, h


def on_edge(points, polygon):
    result = np.zeros(len(points), bool)
    for a, b in zip(np.array(polygon, float), np.roll(np.array(polygon, float), -1, axis=0)):
        d = b - a
        cross = (points[:, 0] - a[0]) * d[1] - (points[:, 1] - a[1]) * d[0]
        t = (points - a) @ d / (d @ d)
        result |= (abs(cross) < 1e-9) & (t > -1e-9) & (t < 1 + 1e-9)
    return result


# ---------------------------------------------------------------- Contours

def march(X, Y, F, mask, level):
    """The level set as segments, on every grid cell whose four corners are in mask; each end is keyed by the cell
    edge it lies on, so that segments can be chained."""
    G = F - level
    segments = []
    for i in range(F.shape[0] - 1):
        for j in range(F.shape[1] - 1):
            cell = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
            if not all(mask[c] for c in cell):
                continue
            values = [G[c] for c in cell]
            ends = []
            for k in range(4):
                a, b = cell[k], cell[(k + 1) % 4]
                va, vb = values[k], values[(k + 1) % 4]
                if (va > 0) != (vb > 0):
                    t = va / (va - vb)
                    ends.append((tuple(sorted((a, b))), (X[a] + t * (X[b] - X[a]), Y[a] + t * (Y[b] - Y[a]))))
            if len(ends) == 2:
                segments.append(ends)
            elif len(ends) == 4:  # A saddle, split by the value at the cell's center.
                if (sum(values) > 0) == (values[0] > 0):
                    segments += [[ends[0], ends[3]], [ends[1], ends[2]]]
                else:
                    segments += [[ends[0], ends[1]], [ends[2], ends[3]]]
    return segments


def chains(segments):
    """The segments joined into polylines, as (points, closed)."""
    links, where = {}, {}
    for (ka, pa), (kb, pb) in segments:
        links.setdefault(ka, []).append(kb)
        links.setdefault(kb, []).append(ka)
        where[ka], where[kb] = pa, pb
    seen, out = set(), []

    def walk(start):
        path, previous, current = [start], None, start
        seen.add(start)
        while True:
            ahead = [k for k in links[current] if k != previous and k not in seen]
            if not ahead:
                return path, start in links[current] and len(path) > 2
            previous, current = current, ahead[0]
            path.append(current)
            seen.add(current)

    for start in [k for k, v in links.items() if len(v) == 1] + list(links):
        if start not in seen:
            path, closed = walk(start)
            out.append((np.array([where[k] for k in path]), closed))
    return out


def catmull_rom(points, closed, per=24):
    """The uniform Catmull-Rom spline through points, as drums.js draws it (end points repeated on an open one)."""
    P = np.asarray(points)
    n = len(P)
    out = []
    for i in range(n if closed else n - 1):
        p0 = P[(i - 1) % n] if closed else P[max(i - 1, 0)]
        p1, p2 = P[i % n], P[(i + 1) % n]
        p3 = P[(i + 2) % n] if closed else P[min(i + 2, n - 1)]
        c1, c2 = p1 + (p2 - p0) / 6, p2 - (p3 - p1) / 6
        t = np.linspace(0, 1, per, endpoint=False)[:, None]
        out.append((1 - t) ** 3 * p1 + 3 * (1 - t) ** 2 * t * c1 + 3 * (1 - t) * t ** 2 * c2 + t ** 3 * p2)
    out.append(P[:1] if closed else P[-1:])
    return np.vstack(out)


def distance_to_polyline(points, line):
    """Each point's distance to the nearest segment of a polyline."""
    a, b = line[:-1], line[1:]
    best = np.full(len(points), np.inf)
    for p, q in zip(a, b):
        e = q - p
        s = np.clip(((points - p) @ e) / max(e @ e, 1e-300), 0, 1)
        best = np.minimum(best, np.hypot(*(points - p - s[:, None] * e).T))
    return best


def simplify(line, closed, tolerance):
    """The fewest points, evenly spaced along the line, through which the spline stays within tolerance of it."""
    if closed:
        line = np.vstack([line, line[:1]])
    arc = np.r_[0, np.cumsum(np.hypot(*np.diff(line, axis=0).T))]
    for count in range(5, 200):
        at = np.linspace(0, arc[-1], count + (0 if closed else 1), endpoint=not closed)
        points = np.c_[np.interp(at, arc, line[:, 0]), np.interp(at, arc, line[:, 1])]
        spline = catmull_rom(points, closed)
        if max(distance_to_polyline(line, spline).max(), distance_to_polyline(spline, line).max()) < tolerance:
            return points
    raise RuntimeError('no simplification within tolerance')


def refine(points, f, level, steps=3, e=1e-6):
    """Points near a contour of f, moved onto it by Newton's method along the gradient."""
    p = np.array(points, float)
    for _ in range(steps):
        value = f(p) - level
        gx = (f(p + [e, 0]) - f(p - [e, 0])) / (2 * e)
        gy = (f(p + [0, e]) - f(p - [0, e])) / (2 * e)
        p -= (value / np.maximum(gx * gx + gy * gy, 1e-30))[:, None] * np.c_[gx, gy]
    return p


def nodal_ends(polygon, f, delta=1e-3):
    """Where the normal derivative changes sign along the edges, away from the corners. Since u is zero on the edge,
    du/dn is (4 u(delta) - u(2 delta)) / (2 delta) to second order in delta, from points inside alone; a step much
    smaller than 1e-3 would leave the basis's residual on the edge (about 1e-10) to dominate the difference."""
    P = np.array(polygon, float)
    found = []
    for a, b in zip(P, np.roll(P, -1, axis=0)):
        d = b - a
        inward = np.array([-d[1], d[0]]) / np.hypot(*d)
        normal = lambda s: (4 * f(a + np.outer(np.atleast_1d(s), d) + delta * inward)  # noqa: E731
                            - f(a + np.outer(np.atleast_1d(s), d) + 2 * delta * inward)) / (2 * delta)
        s = np.linspace(0.01, 0.99, 4001)
        values = normal(s)
        for i in np.nonzero(np.sign(values[:-1]) != np.sign(values[1:]))[0]:
            lo, hi = s[i], s[i + 1]
            for _ in range(60):
                mid = (lo + hi) / 2
                if np.sign(normal(mid)[0]) == np.sign(values[i]):
                    lo = mid
                else:
                    hi = mid
            found.append(a + lo * d)
    return np.array(found)


def second_mode(name, lam):
    """The second eigenfunction on one drum: its nodal line and its contours, in drum units."""
    polygon = DRUMS[name]
    solver = Solver(polygon, SIZES[0])
    coefficients = solver.mode(lam)
    f = lambda points: basis(points, lam, polygon, SIZES[0]) @ coefficients  # noqa: E731
    h = 1 / 40
    ticks = np.arange(-3, 3 + h / 2, h)
    X, Y = np.meshgrid(ticks, ticks)
    grid = np.c_[X.ravel(), Y.ravel()]
    mask = inside(grid, polygon) & ~on_edge(grid, polygon)
    F = np.zeros(len(grid))
    F[mask] = f(grid[mask])
    peak = F[np.argmax(abs(F))]
    F, mask = (F / peak).reshape(X.shape), mask.reshape(X.shape)
    g = lambda points: f(points) / peak  # noqa: E731

    # The edge check: the function vanishes on the edge to the basis's accuracy.
    edge = edge_points(polygon, 400)
    residual = abs(g(edge)).max()

    line, _ = max(chains(march(X, Y, F, mask, 0.0)), key=lambda c: len(c[0]))
    # The ends nearest the traced line's, found again with half the step, which must move them by less than ENDS.
    ends, again = nodal_ends(polygon, g), nodal_ends(polygon, g, delta=5e-4)
    pick = lambda found, near: found[np.argmin(np.hypot(*(found - near).T))]  # noqa: E731
    first, last = pick(ends, line[0]), pick(ends, line[-1])
    moved = max(np.hypot(*(pick(again, line[0]) - first)), np.hypot(*(pick(again, line[-1]) - last)))
    if moved > ENDS:
        sys.exit(f'{name}: the nodal line\'s ends move by {moved:.1e} with half the step: nothing written')
    # Newton's method moves the traced points onto the line, but not its ends, where the gradient vanishes too.
    line = np.vstack([first, refine(line, g, 0.0), last])
    nodal = simplify(line, closed=False, tolerance=TOLERANCE['nodal'])

    shade = {'plus': [], 'minus': []}
    for sign, key in ((1, 'plus'), (-1, 'minus')):
        for level in LEVELS:
            loops = [pts for pts, closed in chains(march(X, Y, sign * F, mask, level)) if closed]
            if loops:
                shade[key].append((level, [simplify(refine(loop, g, sign * level), closed=True, tolerance=TOLERANCE['shade'])
                                           for loop in loops]))
    low = F[mask].min()
    return {'name': name, 'polygon': polygon, 'nodal': nodal, 'ends': (first, last), 'moved': moved, 'shade': shade,
            'residual': residual, 'trough': low}


# ---------------------------------------------------------------- The ten modes, on a grid

def quadrature(polygon, cells=QUADRATURE):
    """Points and weights of a rule for integrals over the drum. Each square of side 1 / cells is cut into four
    triangles at its center; every edge of these drums runs along the squares' sides or diagonals, so each triangle
    lies wholly inside or outside the drum, and each one inside takes Dunavant's six-point rule of degree 4."""
    c = 1 / cells
    ticks = np.arange(-3, 3, c)
    X, Y = np.meshgrid(ticks, ticks)
    low = np.c_[X.ravel(), Y.ravel()]
    center = low + c / 2
    square = c * np.array([[0, 0], [1, 0], [1, 1], [0, 1]])
    triangles = []
    for j in range(4):
        a, b = low + square[j], low + square[(j + 1) % 4]
        keep = inside((a + b + center) / 3, polygon)
        triangles.append(np.stack([a[keep], b[keep], center[keep]], axis=1))
    T = np.concatenate(triangles)
    points, weights = [], []
    for weight, t in ((0.223381589678011, 0.445948490915965), (0.109951743655322, 0.091576213509771)):
        for corner in range(3):
            bary = np.full(3, t)
            bary[corner] = 1 - 2 * t
            points.append(np.tensordot(bary, T, axes=([0], [1])))
            weights.append(np.full(len(T), weight * c * c / 4))
    return np.vstack(points), np.concatenate(weights)


def grid(polygon):
    """The grid's nodes, shaped (row, column, 2) with rows running up in y and columns in x, and the nodes the drum
    uses: every corner of a square of the grid that meets the drum's inside."""
    ticks = np.arange(-3 * GRID, 3 * GRID + 1) / GRID
    X, Y = np.meshgrid(ticks, ticks)
    nodes = np.stack([X, Y], axis=-1)
    low = nodes[:-1, :-1].reshape(-1, 2)
    square = np.array([[0, 0], [1, 0], [1, 1], [0, 1]]) / GRID
    meets = np.zeros(len(low), bool)
    for j in range(4):
        meets |= inside(low + (square[j] + square[(j + 1) % 4] + 0.5 / GRID) / 3, polygon)
    meets = meets.reshape(len(ticks) - 1, len(ticks) - 1)
    used = np.zeros(X.shape, bool)
    for dj in (0, 1):
        for di in (0, 1):
            used[dj:dj + len(ticks) - 1, di:di + len(ticks) - 1] |= meets
    return nodes, used


def reflect(points, a, b):
    """Each point's mirror image in the line through a and b."""
    d = (b - a) / np.hypot(*(b - a))
    v = points - a
    return a + 2 * np.outer(v @ d, d) - v


def distance_to_segment(points, a, b):
    d = b - a
    s = np.clip(((points - a) @ d) / (d @ d), 0, 1)
    return np.hypot(*(points - a - np.outer(s, d)).T)


def evaluate(name, lam, coefficients, points):
    return basis(points, lam, DRUMS[name], SIZES[0]) @ coefficients


def mode_on_grid(job):
    """One mode of one drum: its coefficients in the basis, scaled so that the integral of its square over the drum is
    1 and its largest value at the grid's nodes is positive, and its values at the nodes the drum uses. A node inside
    takes the mode's own value and a node on the edge zero. A node outside takes minus the value at its mirror image in
    the nearest edge (mirrored again, and plus, where that image lies beyond a corner): the odd reflection by which a
    mode continues across a straight edge where it vanishes, which keeps bilinear interpolation as accurate in the
    squares that a diagonal edge cuts as in those wholly inside, where zero there would leave an error of order h."""
    name, k, lam = job
    polygon = DRUMS[name]
    coefficients = Solver(polygon, SIZES[0]).mode(lam)
    points, weights = quadrature(polygon)
    coefficients = coefficients / np.sqrt(weights @ evaluate(name, lam, coefficients, points) ** 2)

    nodes, used = grid(polygon)
    flat, use = nodes.reshape(-1, 2), used.ravel()
    edge = on_edge(flat, polygon)
    within = inside(flat, polygon) & ~edge
    values = np.zeros(len(flat))
    values[within] = evaluate(name, lam, coefficients, flat[within])

    outer = np.flatnonzero(use & ~within & ~edge)
    image, sign = flat[outer], np.ones(len(outer))
    P = np.array(polygon, float)
    sides = list(zip(P, np.roll(P, -1, axis=0)))
    for _ in range(3):
        away = ~(inside(image, polygon) | on_edge(image, polygon))
        if not away.any():
            break
        nearest = np.argmin([distance_to_segment(image[away], a, b) for a, b in sides], axis=0)
        moved = image[away]
        for j, (a, b) in enumerate(sides):
            moved[nearest == j] = reflect(moved[nearest == j], a, b)
        image[away], sign[away] = moved, -sign[away]
    lost = ~inside(image, polygon) & ~on_edge(image, polygon)
    if lost.any():
        raise RuntimeError(f'{name}, mode {k + 1}: {lost.sum()} nodes outside have no mirror image inside')
    keep = ~on_edge(image, polygon)
    values[outer[keep]] = sign[keep] * evaluate(name, lam, coefficients, image[keep])

    # The sign: the largest magnitude at a node inside is positive. lambda_9's mode is the first mode of one triangle,
    # repeated with alternating signs on all seven, so its largest magnitude is reached with both signs; the first
    # such node, in the order in which the rows are written, settles it.
    magnitude = np.where(within, abs(values), 0)
    largest = np.flatnonzero(magnitude >= magnitude.max() * (1 - 1e-9))[0]
    if values[largest] < 0:
        values, coefficients = -values, -coefficients
    return {'name': name, 'k': k, 'lam': lam, 'coefficients': coefficients, 'values': values.reshape(used.shape),
            'used': used, 'within': within.reshape(used.shape)}


def peak_of(values, used):
    """A mode's largest magnitude at the nodes, rounded up to the six digits that are written."""
    return float(f'{abs(values[used]).max() * (1 + 1e-5):.6g}')


def encode(values, used, peak):
    """A mode's values at the used nodes, row by row, as two characters of CODE each."""
    q = np.clip(2048 + np.rint(2047 * values[used] / peak).astype(int), 0, 4095)
    return ''.join(CODE[a >> 6] + CODE[a & 63] for a in q)


def decode(text, used, peak):
    """The values that drums.js reads from encode's characters: zero at every node the drum does not use."""
    digit = {c: i for i, c in enumerate(CODE)}
    q = np.array([digit[text[m]] * 64 + digit[text[m + 1]] for m in range(0, len(text), 2)])
    values = np.zeros(used.shape)
    values[used] = (q - 2048) * peak / 2047
    return values


def spans(used):
    """Each row's first used column and the number used, which must lie together for the rows to be written so."""
    out = []
    for row in used:
        columns = np.flatnonzero(row)
        if len(columns) and columns[-1] - columns[0] + 1 != len(columns):
            raise RuntimeError('a row of the grid uses nodes apart from each other')
        out.append((int(columns[0]), len(columns)) if len(columns) else (0, 0))
    return out


def bilinear(values, points):
    """Bilinear interpolation on the grid, as drums.js reads the modes."""
    side = values.shape[0]
    u, v = (points[:, 0] + 3) * GRID, (points[:, 1] + 3) * GRID
    i, j = np.clip(np.floor(u).astype(int), 0, side - 2), np.clip(np.floor(v).astype(int), 0, side - 2)
    s, t = np.clip(u - i, 0, 1), np.clip(v - j, 0, 1)
    return (values[j, i] * (1 - s) * (1 - t) + values[j, i + 1] * s * (1 - t)
            + values[j + 1, i] * (1 - s) * t + values[j + 1, i + 1] * s * t)


def key_point(grids):
    """Where a key strikes the drum: the node inside at which the smallest of the ten modes, each as a fraction of its
    peak, is largest, which is the node farthest from all ten nodal sets in that sense. Returns it and that fraction."""
    within = grids[0]['within']
    nodes, _ = grid(DRUMS[grids[0]['name']])
    share = np.min([abs(g['values']) / abs(g['values'][within]).max() for g in grids], axis=0)
    share[~within] = -1
    best = np.unravel_index(np.argmax(share), share.shape)
    return nodes[best], share[best]


# ---------------------------------------------------------------- Output

def digits_agreeing(a, b):
    """How many significant digits two numbers share."""
    if a == b:
        return 16
    return int(np.floor(-np.log10(abs(a - b) / abs(a))))


def js_points(points):
    return '[' + ', '.join(f'[{x:.4f}, {y:.4f}]'.replace('-0.0000', '0.0000') for x, y in points) + ']'


def render(eigen, modes, nine, grids, keys):
    """The text of drums-data.js."""
    lines = [
        "'use strict';",
        '// The two drums of spare 14 (drums.js), written by tools/drums.py, which says how each number was found: run it',
        '// rather than edit this file. Units are those of Driscoll (1997), Figure 1.1, with y upward: each drum is seven',
        '// right isosceles triangles with legs of 2, of area 14.',
        'window.SpareDrums = {',
        '  // The first ten Dirichlet eigenvalues, which the two drums share. Each was solved on both drums by the method of',
        '  // particular solutions with two sizes of basis. The digits kept are those to which every value within the four',
        "  // solutions' uncertainty (their spread, and at least 1e-11) rounds alike; the unrounded solution is compared with",
        "  // Driscoll's Table 3.1, which gives twelve significant digits. lambda_9 is 5 pi^2 / 4, the first mode of one of",
        '  // the seven triangles.',
        '  lambda: [',
    ]
    for k, (value, kept, agree) in enumerate(eigen, 1):
        note = f'agrees with Driscoll to {agree} digits' + (', all he gives.' if agree >= 12 else ' of his 12.')
        if k == 9:
            note += f' 5 pi^2 / 4 is {5 * np.pi ** 2 / 4:.13f}, which the solutions meet to {nine:.0e}.'
        lines.append(f'    {value:.{kept - (1 if value < 10 else 2)}f},  // lambda_{k}: {note}')
    lines.append('  ],')
    lines.append(f'  // The grid that holds the modes: {GRID} nodes per unit, at x and y = -3 + i / {GRID} for i from 0 to'
                 f' {6 * GRID}.')
    lines.append(f'  grid: {GRID},')
    lines.append('  // Each drum: its corners; the nodal line of its second mode, as points for a Catmull-Rom spline from edge')
    lines.append('  // to edge; the contours of that mode at 0.2, 0.4, 0.6 and 0.8 of its largest value, on its positive')
    lines.append('  // side (plus) and its negative side (minus), each a closed spline; the point at which a key strikes it, the')
    lines.append('  // node at which the smallest of the ten modes, as a fraction of its peak, is largest; and its first ten')
    lines.append('  // modes, each normalized so that the integral of its square over the drum is 1 and signed so that its')
    lines.append('  // largest value is positive. A mode is written at the nodes the drum uses (every corner of a square of the')
    lines.append('  // grid that meets its inside), row by row from y = -3 up, each row from its first used column, which with')
    lines.append('  // the number used is that row\'s pair in rows. Each value is two characters, c1 c2, of')
    lines.append(f"  // '{CODE}':")
    lines.append('  // value = (64 index(c1) + index(c2) - 2048) peak / 2047, with peak the number before the characters. A node')
    lines.append('  // outside the drum holds minus the value at its mirror image in the nearest edge, as the mode continues')
    lines.append('  // across a straight edge, so that bilinear interpolation stays as accurate beside the edge as inside.')
    lines.append('  drums: [')
    for mode, key in zip(modes, keys):
        mine = sorted((g for g in grids if g['name'] == mode['name']), key=lambda g: g['k'])
        used = mine[0]['used']
        lines.append(f"    {{ name: '{mode['name']}',")
        lines.append(f"      corners: [{', '.join(f'[{x}, {y}]' for x, y in mode['polygon'])}],")
        lines.append(f"      nodal: {js_points(mode['nodal'])},")
        for side in ('plus', 'minus'):
            parts = ', '.join(f'[{level}, [{", ".join(js_points(loop) for loop in loops)}]]' for level, loops in mode['shade'][side])
            lines.append(f'      {side}: [{parts}],')
        lines.append(f'      key: [{key[0]:g}, {key[1]:g}],')
        lines.append(f"      rows: [{', '.join(f'[{first}, {count}]' for first, count in spans(used))}],")
        lines.append('      modes: [')
        for g in mine:
            peak = peak_of(g['values'], used)
            lines.append(f"        [{peak}, '{encode(g['values'], used, peak)}'],")
        lines.append('      ],')
        lines.append('    },')
    lines.append('  ],')
    lines.append('};')
    return '\n'.join(lines) + '\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--check', action='store_true',
                        help='write nothing; check the solve against finite differences and the modes read back from the grid, '
                             'and fail past CHECK or MODES_CHECK')
    args = parser.parse_args()

    for name, polygon in DRUMS.items():
        P = np.array(polygon, float)
        area = 0.5 * np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1])
        perimeter = np.sum(np.hypot(*(np.roll(P, -1, axis=0) - P).T))
        assert abs(area - 14) < 1e-12 and abs(perimeter - (12 + 6 * np.sqrt(2))) < 1e-12, name
    print('both drums: area 14, perimeter 12 + 6 sqrt(2), counterclockwise')

    # Guesses from the grid: the five-point Laplacian on a grid of 1/32, which places each eigenvalue within 0.01.
    guesses = {name: finite_differences(polygon, 32, 10)[0] for name, polygon in DRUMS.items()}
    jobs = [(name, k, guesses[name][k]) for name in DRUMS for k in range(10)]
    with ProcessPoolExecutor(max_workers=min(20, os.cpu_count() or 1)) as pool:
        results = list(pool.map(solve_one, jobs))
    table = {(name, k): estimates for name, k, estimates in results}

    print(f"\n{'k':>2}  {'left, N=' + str(SIZES[1]):>17}  {'right, N=' + str(SIZES[1]):>17}  {'N=' + str(SIZES[0]) + ' vs ' + str(SIZES[1]):>10}"
          f"  {'Driscoll':>15}  digits")
    eigen = []
    for k in range(10):
        values = [lam for name in DRUMS for _, lam, _ in table[(name, k)]]
        fine = [table[(name, k)][-1][1] for name in DRUMS]
        spread = max(values) - min(values)
        # Brent's method finds each minimum to about 1e-11, by repeated runs from slightly different starts, so the
        # uncertainty is the larger of that and the four solutions' spread. The digits kept are the most that every
        # value within it rounds to alike.
        error = max(spread, NOISE)
        kept = next(d for d in range(12, 0, -1) if f'{np.mean(fine) - error:.{d - 1}e}' == f'{np.mean(fine) + error:.{d - 1}e}')
        value = float(f'{np.mean(fine):.{kept - 1}e}')
        driscoll = DRISCOLL[k]
        # Driscoll gives twelve significant digits throughout; the solutions agree with him where they differ by no
        # more than their own uncertainty and his rounding.
        unit = 10.0 ** (-11 if driscoll < 10 else -10)
        agree = digits_agreeing(np.mean(fine), driscoll) if abs(np.mean(fine) - driscoll) <= error + unit / 2 else 0
        eigen.append((value, kept, agree))
        print(f'{k + 1:>2}  {fine[0]:17.13f}  {fine[1]:17.13f}  {spread:10.1e}  {driscoll:15.11f}  {kept} kept, '
              f'{"agrees to " + str(agree) if agree else "DISAGREES"}')
    exact = 5 * np.pi ** 2 / 4
    print(f'lambda_9 - 5 pi^2 / 4: left {table[("left", 8)][-1][1] - exact:+.1e}, right {table[("right", 8)][-1][1] - exact:+.1e}')
    if not all(agree for _, _, agree in eigen) or abs(eigen[8][0] - exact) > 1e-10:
        sys.exit('the eigenvalues do not agree with Driscoll and 5 pi^2 / 4: nothing written')

    lams = [float(np.mean([table[(name, k)][-1][1] for name in DRUMS])) for k in range(10)]
    lam2 = lams[1]
    modes = [second_mode(name, lam2) for name in DRUMS]
    for mode in modes:
        (x1, y1), (x2, y2) = mode['ends']
        print(f"{mode['name']}: nodal line from ({x1:.6f}, {y1:.6f}) to ({x2:.6f}, {y2:.6f}) (ends stable to {mode['moved']:.0e})"
              f" through {len(mode['nodal'])} points;"
              f" u on the edge within {mode['residual']:.0e} of its peak; the other side reaches {mode['trough']:.4f};"
              f" contours {[(level, len(loops)) for level, loops in mode['shade']['plus']]} plus,"
              f" {[(level, len(loops)) for level, loops in mode['shade']['minus']]} minus")

    with ProcessPoolExecutor(max_workers=min(20, os.cpu_count() or 1)) as pool:
        grids = list(pool.map(mode_on_grid, [(name, k, lams[k]) for name in DRUMS for k in range(10)]))
    keys = []
    for mode in modes:
        mine = sorted((g for g in grids if g['name'] == mode['name']), key=lambda g: g['k'])
        key, share = key_point(mine)
        keys.append(key)
        used, two = mine[0]['used'], mine[1]
        # The shading's sides are those of the drawn mode, whose sign second_mode settles by its own grid: the
        # written second mode must agree, as drums.js shades the side on which it is positive.
        plus = bilinear(two['values'], np.array(mode['shade']['plus'][-1][1][0][:1]))[0]
        print(f"{mode['name']}: ten modes on {used.sum()} nodes of the grid of 1/{GRID}; the key strikes at"
              f" ({key[0]:g}, {key[1]:g}), where every mode is at least {share:.2f} of its peak")
        if plus <= 0:
            sys.exit(f"{mode['name']}: the written second mode is negative on the drawing's positive side: nothing written")

    nine = max(abs(table[(name, 8)][-1][1] - exact) for name in DRUMS)
    text = render(eigen, modes, nine, grids, keys)
    if args.check:
        results = [check(modes, lam2), check_modes(grids, modes, keys), check_the_check(grids, modes, keys),
                   check_shipped(text)]
        sys.exit(0 if all(results) else 'the checks failed: see FAILED above')
    OUT.write_text(text, encoding='utf-8')
    print(f'\nwrote {OUT.relative_to(ROOT)}')


def check(modes, lam2):
    """Finite differences on grids of 1/64 and 1/128, held to CHECK: whether the grid's spectra agree on the two
    drums, its lambda_2 tends to the solved one, and its nodal line lies along the drawn one. Writes nothing."""
    passed, error = True, {}

    def verdict(ok, text):
        nonlocal passed
        passed &= bool(ok)
        print(f"  {'ok' if ok else 'FAILED'}: {text}")

    for n in (64, 128):
        spectra = []
        for mode in modes:
            polygon = mode['polygon']
            w, V, index, h = finite_differences(polygon, n, 3)
            spectra.append(w)
            u = np.zeros(index.shape)
            u[index >= 0] = V[index[index >= 0], 1]
            ticks = np.arange(-3 * n, 3 * n + 1) * h
            X, Y = np.meshgrid(ticks, ticks, indexing='ij')
            line, _ = max(chains(march(X, Y, u, index >= 0, 0.0)), key=lambda c: len(c[0]))
            spline = catmull_rom(mode['nodal'], closed=False, per=200)
            far = distance_to_polyline(line, spline).max()
            error[(n, mode['name'])] = abs(w[1] - lam2)
            print(f"finite differences, h = 1/{n}, {mode['name']}: lambda_2 {w[1]:.6f} (solved {lam2:.6f});"
                  f' its nodal line lies within {far:.1e} of the drawn one')
            if n == 128:
                verdict(error[(n, mode['name'])] < CHECK['lambda2'] and error[(n, mode['name'])] < error[(64, mode['name'])],
                        f"{mode['name']}: lambda_2 within {CHECK['lambda2']:.0e} on 1/128, and closer than on 1/64")
                verdict(far < CHECK['nodal'], f"{mode['name']}: the nodal line within {CHECK['nodal']:.0e} of the drawn one")
        gap = abs(spectra[0] - spectra[1]).max()
        verdict(gap < CHECK['spectra'], f'h = 1/{n}: the two drums\' grid spectra differ by {gap:.1e}, under {CHECK["spectra"]:.0e}')
    print('the finite differences agree: nothing written' if passed else 'the finite differences disagree: nothing written')
    return passed


def inventory(grids, modes, keys):
    """Every way in which the modes handed to check_modes fall short of ten distinct modes for each drawn drum, all of
    finite numbers, one line each: a drum without its drawing or key, a mode missing, repeated or of no drum, a grid of
    another shape, and any eigenvalue, coefficient, value at a node, peak or key that is not a finite number."""
    problems = []
    names = [mode['name'] for mode in modes]
    if sorted(names) != sorted(DRUMS) or len(keys) != len(modes):
        problems.append(f'the drums handed over are {names}, with {len(keys)} keys, not one of each of {list(DRUMS)}')
    for name in sorted({g['name'] for g in grids} - set(DRUMS)):
        problems.append(f'modes of {name}, which is not a drum')
    for name, key in zip(names, keys):
        mine = [g for g in grids if g['name'] == name]
        found = sorted(g['k'] + 1 for g in mine)
        if found != list(range(1, 11)):
            problems.append(f'{name}: the modes handed over are {found}, not 1 to 10 once each')
        if not np.isfinite(np.asarray(key, float)).all():
            problems.append(f'{name}: the key\'s point {key} is not finite')
        for g in mine:
            label = f"{name}, mode {g['k'] + 1}"
            if not np.isfinite(g['lam']):
                problems.append(f"{label}: its eigenvalue is {g['lam']}")
            coefficients = np.asarray(g['coefficients'])
            if coefficients.size == 0 or not np.isfinite(coefficients).all():
                problems.append(f'{label}: {coefficients.size - np.isfinite(coefficients).sum()} of its'
                                f' {coefficients.size} coefficients are not finite')
            if g['used'].shape != mine[0]['used'].shape or not np.array_equal(g['used'], mine[0]['used']):
                problems.append(f'{label}: its grid uses other nodes than mode {mine[0]["k"] + 1}\'s')
                continue
            values = g['values'][g['used']]
            if not np.isfinite(values).all():
                problems.append(f'{label}: {values.size - np.isfinite(values).sum()} of its values at the nodes are not finite')
                continue
            peak = peak_of(g['values'], g['used'])
            if not (np.isfinite(peak) and peak > 0):
                problems.append(f'{label}: its peak is {peak}')
    return problems


def check_modes(grids, modes, keys, count=4000, corner=1000):
    """The ten modes read back as drums.js reads them, from the written characters (which check_shipped finds are those
    shipped) by bilinear interpolation, held to MODES_CHECK against the modes evaluated from their coefficients, each
    error as a fraction of the mode's peak: at count random points inside each drum, less those within two nodes of a
    re-entrant corner; at corner random points within two nodes of each re-entrant corner, where the error must also be
    smaller than the change that a move of one pixel at SCALE makes there (the gradient's length over SCALE); the
    second mode along the drawn nodal line; the grid's own L2 norm, the sum of the squares at the nodes inside times
    h^2; and the ten modes at the key's point. It first takes inventory, and fails at once on anything missing,
    repeated or not finite; then every number it measures must be finite before it is compared or kept, so that a
    NaN can never pass for a small error. Writes nothing."""
    passed = True

    def verdict(ok, text):
        nonlocal passed
        passed &= bool(ok)
        print(f"  {'ok' if ok else 'FAILED'}: {text}")

    problems = inventory(grids, modes, keys)
    for problem in problems:
        verdict(False, problem)
    if problems:
        print('the modes handed over are incomplete or not finite: nothing written')
        return False

    for mode, key in zip(modes, keys):
        name, polygon = mode['name'], mode['polygon']
        mine = sorted((g for g in grids if g['name'] == name), key=lambda g: g['k'])
        used, within = mine[0]['used'], mine[0]['within']
        reflex = [vertex for vertex, _, angle in corners(polygon) if angle > np.pi]
        points = interior_points(polygon, count, seed=2)
        points = points[np.min([np.hypot(*(points - v).T) for v in reflex], axis=0) >= 2 / GRID]
        rng = np.random.default_rng(3)
        near = []
        for vertex in reflex:
            r, a = 2 / GRID * np.sqrt(rng.uniform(0, 1, 4 * corner)), rng.uniform(0, 2 * np.pi, 4 * corner)
            trial = vertex + np.c_[r * np.cos(a), r * np.sin(a)]
            near.append(trial[inside(trial, polygon) & ~on_edge(trial, polygon)][:corner])
        near = np.vstack(near)
        line = catmull_rom(mode['nodal'], closed=False, per=50)
        e = 1e-7
        print(f'{name}: the modes read back from the grid of 1/{GRID}, as fractions of each peak')
        print(f"{'k':>4}  {'inside':>7}  {'corners':>7}  {'/ pixel':>7}  {'norm - 1':>8}  {'at key':>6}")
        worst = {'inside': 0.0, 'corner': 0.0, 'pixel': 0.0, 'norm': 0.0}
        lowest, second = np.inf, None
        for g in mine:
            peak = peak_of(g['values'], used)
            read = decode(encode(g['values'], used, peak), used, peak)
            top = abs(g['values'][within]).max()
            exact = lambda p: evaluate(name, g['lam'], g['coefficients'], p)  # noqa: E731
            miss = abs(bilinear(read, near) - exact(near))
            slope = np.hypot(exact(near + [e, 0]) - exact(near - [e, 0]), exact(near + [0, e]) - exact(near - [0, e])) / (2 * e)
            measured = {'inside': abs(bilinear(read, points) - exact(points)).max() / top, 'corner': miss.max() / top,
                        'pixel': (miss / (slope / SCALE)).max(), 'norm': np.sqrt((read[within] ** 2).sum()) / GRID - 1,
                        'key': abs(bilinear(read, key[None])[0]) / top}
            if g['k'] == 1:
                measured.update(silent=abs(bilinear(read, line)).max() / top, direct=abs(exact(line)).max() / top,
                                plus=bilinear(read, np.array(mode['shade']['plus'][-1][1][0][:1]))[0])
            broken = {item: value for item, value in measured.items() if not np.isfinite(value)}
            if broken:
                verdict(False, f"{name}, mode {g['k'] + 1}: not a finite number: {broken}")
                continue
            for item in worst:
                worst[item] = max(worst[item], abs(measured[item]))
            lowest = min(lowest, measured['key'])
            print(f"{g['k'] + 1:>4}  {measured['inside']:7.2%}  {measured['corner']:7.2%}  {measured['pixel']:7.2f}"
                  f"  {measured['norm']:+8.1e}  {measured['key']:6.2f}")
            if g['k'] == 1:
                second = measured
        verdict(worst['inside'] < MODES_CHECK['interpolation'],
                f"{name}: inside, the grid is within {worst['inside']:.2%} of every mode, under {MODES_CHECK['interpolation']:.0%}")
        verdict(worst['corner'] < MODES_CHECK['corner'] and worst['pixel'] < 1,
                f"{name}: within two nodes of a re-entrant corner, within {worst['corner']:.2%}, under"
                f" {MODES_CHECK['corner']:.0%}, and at most {worst['pixel']:.2f} of one pixel's change there")
        if second is None:
            verdict(False, f'{name}: the second mode could not be read along the drawn nodal line')
        else:
            verdict(second['silent'] < MODES_CHECK['silent'],
                    f"{name}: the second mode along the drawn nodal line reads at most {second['silent']:.2%} of its peak"
                    f" (evaluated directly, {second['direct']:.2%}), under {MODES_CHECK['silent']:.0%}")
            verdict(second['plus'] > 0, f"{name}: the second mode is positive on the drawing's positive side")
        verdict(worst['norm'] < MODES_CHECK['norm'],
                f"{name}: every mode's grid L2 norm is within {worst['norm']:.0e} of 1, under {MODES_CHECK['norm']:.0e}")
        verdict(lowest > MODES_CHECK['key'],
                f'{name}: at the key\'s point ({key[0]}, {key[1]}), every mode is at least {lowest:.2f} of its peak,'
                f' over {MODES_CHECK["key"]}')
    print('the modes read back agree: nothing written' if passed else 'the modes read back disagree: nothing written')
    return passed


def check_the_check(grids, modes, keys):
    """Whether check_modes fails, as it must, on modes broken in memory: one dropped, one repeated in place of
    another, one with a NaN coefficient, one with a NaN at a node, an infinite eigenvalue, which the inventory
    catches; and the grids of modes 3 and 4 swapped, and a NaN that appears only when one mode is evaluated, which
    only the measurement can catch. Those two run on 200 points rather than 4000, to be quick, and so the unbroken
    modes must first pass on the same 200. The output of each run is held back. Writes nothing."""
    import contextlib
    import io

    def changed(name, index, **fields):
        out = []
        for g in grids:
            g = dict(g)
            if g['name'] == name and g['k'] == index:
                g.update({field: change(g) for field, change in fields.items()})
            out.append(g)
        return out

    def nan_at_a_node(g):
        values = g['values'].copy()
        values[tuple(np.argwhere(g['within'])[len(np.argwhere(g['within'])) // 2])] = np.nan
        return values

    def swapped(name, a, b):
        out = [dict(g) for g in grids]
        first, second = (next(g for g in out if g['name'] == name and g['k'] == k) for k in (a, b))
        first['values'], second['values'] = second['values'], first['values']
        return out

    def nan_in_evaluation():
        """check_modes with the evaluation of the left drum's fifth mode returning NaN at one point."""
        real = globals()['evaluate']

        def evaluate_with_nan(name, lam, coefficients, points):
            values = real(name, lam, coefficients, points)
            if name == 'left' and lam == lams[4]:
                values = values.copy()
                values[len(values) // 2] = np.nan
            return values
        globals()['evaluate'] = evaluate_with_nan
        try:
            return check_modes(grids, modes, keys, count=200, corner=50)
        finally:
            globals()['evaluate'] = real

    lams = {g['k']: g['lam'] for g in grids if g['name'] == 'left'}
    with contextlib.redirect_stdout(io.StringIO()):
        control = check_modes(grids, modes, keys, count=200, corner=50)
    print(f"  {'ok' if control else 'FAILED'}: the check of the modes passes the unbroken modes on 200 points")
    cases = {
        'a mode dropped': ([g for g in grids if not (g['name'] == 'left' and g['k'] == 4)], 4000),
        'a mode repeated in place of another': (changed('left', 4, k=lambda g: 3), 4000),
        'a NaN coefficient': (changed('left', 4, coefficients=lambda g: np.r_[np.nan, g['coefficients'][1:]]), 4000),
        'a NaN at a node inside': (changed('right', 6, values=nan_at_a_node), 4000),
        'an infinite eigenvalue': (changed('right', 9, lam=lambda g: np.inf), 4000),
        'the grids of modes 3 and 4 swapped': (swapped('left', 2, 3), 200),
        'a NaN from the evaluation of one mode': (None, 200),
    }
    passed = control
    for case, (broken, count) in cases.items():
        with contextlib.redirect_stdout(io.StringIO()):
            failed = not (nan_in_evaluation() if broken is None else check_modes(broken, modes, keys, count=count,
                                                                                 corner=count // 4))
        passed &= failed
        print(f"  {'ok' if failed else 'FAILED'}: the check of the modes fails with {case}")
    print('the check of the modes fails where it must' if passed else 'the check of the modes passes broken modes')
    return passed


def check_shipped(text):
    """Whether demo/spares/drums-data.js is, byte for byte, the text this run would write. Writes nothing."""
    shipped = OUT.read_bytes() if OUT.exists() else b''
    if shipped == text.encode('utf-8'):
        print(f'  ok: {OUT.relative_to(ROOT)} is, byte for byte, what this run would write ({len(shipped)} bytes)')
        return True
    old, new = shipped.decode('utf-8', 'replace').split('\n'), text.split('\n')
    line = next((i for i, (a, b) in enumerate(zip(old, new)) if a != b), min(len(old), len(new)))
    print(f'  FAILED: {OUT.relative_to(ROOT)} is stale: it first differs from what this run would write at line'
          f' {line + 1} ({len(shipped)} bytes shipped, {len(text.encode("utf-8"))} written): run tools/drums.py')
    return False


if __name__ == '__main__':
    main()
