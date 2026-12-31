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
 * On its way from one place to another, `on: ['phy', 'handL', 'mouth', 0.3]`, it is that share of the way from the first.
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
  const { Pencil, inPencil, repaint, keyOf } = PF.paint, { mix3, smooth, rotation, quat, turn, unturn, add, cross, unit, times } = PF.space, { hull } = PF.contour;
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
  function holding(actor, figure, { friend, pose = {}, pin, size = 1, x = 0, up = 0, z = 0, on: [, place, next, k = 0] }, name, view = LEVEL) {
    const thing = PF.figure(friend ?? name, pose, view), own = actor.size ?? 1, deep = size / own, [wide, tall] = squashed(actor.friend, actor.pose), [across, down] = [deep / wide, deep / tall], by = placeOf(thing, pin, view);
    const at = place ? (k ? mix3(figure.at[place], figure.at[next], k) : placeOf(figure, place, view)) : turn(view, [(x - (actor.x || 0)) / own / wide, figure.ground - (up - (actor.up || 0)) / own / tall, (z - (actor.z || 0)) / own]);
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
