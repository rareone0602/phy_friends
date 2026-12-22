/*
 * Scenes: several friends on one sheet, drawn by one pencil, each at its own depth.
 *
 *   const scene = new PhyFriends.Scene(host, { width: 1280, height: 720, rule: 575, unit: 0.95 });
 *   scene.draw({ phy: { x: 0, z: 40, pose }, balloon: { pin: ['string', x, up], pose } });
 *
 * The set is measured in the friends' own units: x from the middle, `up` above the front rule, and z
 * towards the reader, who is `focus` away. What is nearer is larger, lower and over the rest.
 */
(function (PF) {
  'use strict';
  const { Pencil, inPencil, repaint, keyOf } = PF.paint;
  const NS = 'http://www.w3.org/2000/svg';
  const FALL = 0.3; // How far down the sheet a unit towards the reader comes.

  class Scene {
    constructor(host, { width, height, rule = height * 0.8, unit = 1, focus = 1200, label = '' }) {
      Object.assign(this, { width, height, rule, unit, focus, actors: {}, id: `pf-scene-${(Scene.count = (Scene.count || 0) + 1)}` });
      host.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 ${width} ${height}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><defs></defs>`
        + `<g transform="translate(${width / 2} ${height / 2})">${inPencil(this.id, `<g transform="translate(${-width / 2} ${-height / 2})" class="pf-set"></g>`)}</g></svg>`;
      this.svg = host.firstElementChild;
      this.set = this.svg.querySelector('.pf-set');
      this.pencil = new Pencil(this.svg, this.id);
      this.sheet();
    }

    /** Sets the pencil for the size and the sheet. Call it when either changes. */
    sheet(dark = matchMedia('(prefers-color-scheme: dark)').matches) {
      this.pencil.set(this.width, dark ? 3 * this.unit : 0, [-this.width / 2, -this.height / 2, this.width, this.height]);
    }

    /** Where a point of the set is on the sheet. */
    at({ x, up = 0, z = 0 }) {
      const near = this.focus / (this.focus - z);
      return { x: this.width / 2 + x * this.unit * near, y: this.rule + (z * FALL - up * near) * this.unit, k: this.unit * near };
    }

    /**
     * Draws the actors named, in place of those of the last frame: { friend (its name by default), pose, x, up,
     * z, size (1) }. An actor stands on its feet at its place; with `pin: 'handL'`, the name of one of its places, or a
     * point of its own space, that is what is held there, and the friend hangs from it. One that has not changed its
     * pose is not drawn again.
     */
    draw(actors) {
      for (const name of Object.keys(this.actors)) if (!actors[name]) { this.actors[name].remove(); delete this.actors[name]; }
      const order = Object.entries(actors).sort(([, a], [, b]) => (a.z || 0) - (b.z || 0));
      order.forEach(([name, actor], i) => {
        const group = (this.actors[name] ||= this.set.appendChild(Object.assign(document.createElementNS(NS, 'g'), { innerHTML: '<defs></defs><g></g>' })));
        if (this.set.children[i] !== group) this.set.insertBefore(group, this.set.children[i]);
        const friend = actor.friend || name, key = `${friend} ${keyOf(actor.pose)}`, place = this.at(actor);
        if (group.pfKey !== key) {
          const { items, ground, at } = PF.figure(friend, actor.pose);
          Object.assign(group, { pfKey: key, pfAt: { ...at, ground: [0, ground] } });
          repaint(group.lastElementChild, group.firstElementChild, items, `${this.id}-${name}`);
        }
        const held = group.pfAt[actor.pin || 'ground'], k = place.k * (actor.size ?? 1), transform = `translate(${(place.x - held[0] * k).toFixed(2)} ${(place.y - held[1] * k).toFixed(2)}) scale(${k.toFixed(4)})`;
        if (group.pfTransform !== transform) group.setAttribute('transform', group.pfTransform = transform);
      });
    }
  }

  PF.Scene = Scene;
})(globalThis.PhyFriends);
