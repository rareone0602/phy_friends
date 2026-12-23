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
 * What somebody holds is an actor `on` a place of theirs, and is drawn among their parts, each by how near it is: a string
 * over the arm and the ear, and under the paw that is closed on it.
 *
 *   scene.draw({ phy: { x: 0, pin: 'handL', up: 300, pose }, balloon: { on: ['phy', 'handL'], pin: 'string', pose } });
 *
 * With no place, `on: ['phy']`, it is where its own x and up say, and only sorted among those parts: a cup that hands are closing on.
 *
 * Whoever stands on the ground has a few strokes of graphite under it, where it touches. They are drawn on the sheet, not on
 * the friend, and get shorter as it leaves: a contact, and no shadow.
 */
(function (PF) {
  'use strict';
  const { Pencil, inPencil, repaint, keyOf } = PF.paint, { smooth } = PF.space;
  const NS = 'http://www.w3.org/2000/svg';
  const FALL = 0.3; // How far down the sheet a unit towards the reader comes.
  const HATCH = { apart: 5, long: 15, near: 11 }; // Units between two strokes of a contact, the longest of them, and how far off the ground the last of them goes.
  const SLOPE = [-0.77, 0.64]; // The way of the pencil, as in paint.js.

  /** Where a figure is held: at a place of its own by name, at a point of its trunk, or by its feet. */
  const placeOf = ({ ground, at, frame }, pin) => (!pin ? [0, ground, 0] : Array.isArray(pin) ? frame.at(pin) : at[pin]);
  /** How much wider and how much taller a pose makes a friend. A block squashes itself. */
  const squashed = (friend, { squash = 0 } = {}) => (PF.specOf(friend).kind === 'block' ? [1, 1] : [1 + squash * 0.5, 1 - squash]);

  /** A thing that an actor holds, or that is by itself among its parts, as `order.among` takes it. */
  function holding(actor, figure, { friend, pose = {}, pin, size = 1, x = 0, up = 0, z = 0, on: [, place] }, name) {
    const thing = PF.figure(friend ?? name, pose), own = actor.size ?? 1, deep = size / own, [wide, tall] = squashed(actor.friend, actor.pose), [across, down] = [deep / wide, deep / tall], by = placeOf(thing, pin);
    const at = place ? placeOf(figure, place) : [(x - actor.x) / own / wide, figure.ground - (up - (actor.up || 0)) / own / tall, (z - (actor.z || 0)) / own];
    return { figure: thing, place, at: [at[0] - by[0] * across, at[1] - by[1] * down, at[2] - by[2] * deep], scale: [across, down, deep] };
  }

  class Scene {
    constructor(host, { width, height, rule = height * 0.8, unit = 1, focus = 1200, label = '' }) {
      Object.assign(this, { width, height, rule, unit, focus, actors: {}, camera: {}, id: `pf-scene-${(Scene.count = (Scene.count || 0) + 1)}` });
      host.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 ${width} ${height}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><defs></defs>`
        + '<path class="pf-contact" fill="none" stroke="currentColor" stroke-opacity=".62" stroke-linecap="round"/>'
        + `<g transform="translate(${width / 2} ${height / 2})">${inPencil(this.id, `<g transform="translate(${-width / 2} ${-height / 2})" class="pf-set"></g>`)}</g></svg>`;
      this.svg = host.firstElementChild;
      this.set = this.svg.querySelector('.pf-set');
      this.ground = this.svg.querySelector('.pf-contact');
      this.pencil = new Pencil(this.svg, this.id);
      this.sheet();
    }

    /** Sets the pencil for the size and the sheet. Call it when either changes. */
    sheet(dark = matchMedia('(prefers-color-scheme: dark)').matches) {
      this.pencil.set(this.width, dark ? 3 * this.unit : 0, [-this.width / 2, -this.height / 2, this.width, this.height]);
    }

    /** Where a point of the set is on the sheet, and how large a unit is there. The camera's own point is in the middle of the front rule. */
    at({ x, up = 0, z = 0 }) {
      const { x: across = 0, up: raised = 0, zoom = 1 } = this.camera, near = this.focus / (this.focus - z), unit = this.unit * zoom;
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
      const held = {}; // What each actor holds.
      for (const [name, { on }] of Object.entries(actors)) if (on) (held[on[0]] ||= []).push(name);
      for (const name of Object.keys(this.actors)) if (!actors[name] || actors[name].on) { this.actors[name].remove(); delete this.actors[name]; }
      let contacts = '';
      const order = Object.entries(actors).filter(([, { on }]) => !on).sort(([, a], [, b]) => (a.z || 0) + (a.over || 0) - (b.z || 0) - (b.over || 0));
      order.forEach(([name, actor], i) => {
        const group = (this.actors[name] ||= this.set.appendChild(Object.assign(document.createElementNS(NS, 'g'), { innerHTML: '<defs></defs><g></g>' })));
        if (this.set.children[i] !== group) this.set.insertBefore(group, this.set.children[i]);
        const paint = (items) => repaint(group.lastElementChild, group.firstElementChild, items, `${this.id}-${name}`);
        if (actor.items) { paint(actor.items); group.pfKey = null; if (group.pfTransform) { group.removeAttribute('transform'); group.pfTransform = ''; } return; }
        const { friend = name, pose = {}, pin } = actor, things = held[name] || [], key = `${friend} ${keyOf([pose, ...things.map((name) => [name, actors[name], ...(actors[name].on[1] ? [] : [actor.x, actor.up])])])}`;
        if (group.pfKey !== key) { // Somebody who keeps still is not drawn again.
          Object.assign(group, { pfKey: key, figure: PF.figure(friend, pose) });
          group.things = things.map((name) => holding({ friend, ...actor }, group.figure, actors[name], name));
          paint(things.length ? PF.order.among(group.figure, group.things) : group.figure.items);
        }
        const place = this.at(actor), by = placeOf(group.figure, pin), k = place.k * (actor.size ?? 1), [wide, tall] = squashed(friend, pose).map((v) => v * k);
        const transform = `translate(${(place.x - by[0] * wide).toFixed(2)} ${(place.y - by[1] * tall).toFixed(2)}) scale(${wide.toFixed(4)} ${tall.toFixed(4)})`;
        if (group.pfTransform !== transform) group.setAttribute('transform', group.pfTransform = transform);
        const left = place.x - by[0] * wide, top = place.y - by[1] * tall;
        if (actor.floor !== null) contacts += this.contact(group.figure, actor, [left, top, wide, tall]);
        things.forEach((name, i) => { // What is by itself may stand on the ground too.
          const { figure, at: [x, y], scale: [across, down] } = group.things[i];
          if (!actors[name].on[1] && actors[name].floor !== null) contacts += this.contact(figure, { x: 0, ...actors[name], z: actor.z }, [left + x * wide, top + y * tall, across * wide, down * tall]);
        });
      });
      if (contacts !== this.contacts) { this.ground.setAttribute('d', this.contacts = contacts); this.ground.setAttribute('stroke-width', (1.7 * this.unit * (this.camera.zoom || 1)).toFixed(2)); }
    }

    /**
     * The strokes where a figure, drawn at [x, y, across, down], touches the ground: one every few units of the sheet, from the
     * ground line down the slope of the pencil, and the longer the closer what is over it. The places are the sheet's own, so the
     * strokes stay where they are while a friend goes over them.
     */
    contact({ solids, box }, { x, z = 0, floor = 0, weight = 1 }, [left, top, wide, tall]) {
      const { x: middle, y: ground, k } = this.at({ x, up: floor, z }), apart = HATCH.apart * k, first = middle - x * k, over = {};
      if ((ground - top - box[3] * tall) / k > HATCH.near) return '';
      for (const [sx, sy, r] of solids) {
        const off = (ground - top - (sy + r) * tall) / k;
        if (off > HATCH.near) continue;
        const half = Math.max(r, HATCH.apart * 0.8) * wide, at = left + sx * wide;
        for (let i = Math.ceil((at - half - first) / apart); i <= (at + half - first) / apart; i++) over[i] = Math.min(over[i] ?? Infinity, off + (r > HATCH.apart ? r - Math.sqrt(Math.max(0, r * r - ((first + i * apart - at) / wide) ** 2)) : 0));
      }
      let d = '';
      for (const i in over) {
        const odd = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, press = weight * (1 - smooth(0, HATCH.near, over[i])), long = press * HATCH.long * (0.62 + 0.38 * odd) * k;
        if (press > 0.06) d += `M${(first + (Number(i) + 0.3 * odd) * apart).toFixed(1)} ${(ground + 0.8 * k).toFixed(1)}l${(SLOPE[0] * long).toFixed(1)} ${(SLOPE[1] * long).toFixed(1)}`;
      }
      return d;
    }
  }

  PF.Scene = Scene;
})(globalThis.PhyFriends);
