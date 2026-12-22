/*
 * Scenes: several friends on one sheet, drawn by one pencil, each at its own depth.
 *
 *   const scene = new PhyFriends.Scene(host, { width: 1280, height: 720, rule: 575, unit: 0.95 });
 *   scene.draw({ phy: { x: 0, z: 40, pose }, balloon: { pin: ['string', x, up], pose } });
 *
 * The set is measured in the friends' own units: x from the middle, `up` above the front rule, and z
 * towards the reader, who is `focus` away. What is nearer is larger, lower and over the rest. `scene.camera`,
 * { x, up, zoom }, looks at another part of it.
 */
(function (PF) {
  'use strict';
  const { pencilFilter, inPencil, repaint } = PF.paint;
  const NS = 'http://www.w3.org/2000/svg';
  const FALL = 0.3; // How far down the sheet a unit towards the reader comes.

  class Scene {
    constructor(host, { width, height, rule = height * 0.8, unit = 1, focus = 1200, label = '' }) {
      Object.assign(this, { width, height, rule, unit, focus, actors: {}, camera: {}, id: `pf-scene-${(Scene.count = (Scene.count || 0) + 1)}` });
      const reach = Math.hypot(width, height) / 2;
      this.region = [-reach, -reach, reach * 2, reach * 2];
      host.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 ${width} ${height}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><defs></defs>`
        + `<g transform="translate(${width / 2} ${height / 2})">${inPencil(this.id, `<g transform="translate(${-width / 2} ${-height / 2})" class="pf-set"></g>`)}</g></svg>`;
      this.svg = host.firstElementChild;
      this.set = this.svg.querySelector('.pf-set');
      this.sheet();
    }

    /** Sets the pencil for the size and the sheet. Call it when either changes. */
    sheet(dark = matchMedia('(prefers-color-scheme: dark)').matches) {
      const scale = ((this.svg.clientWidth || this.width) / this.width) * Math.min(2, globalThis.devicePixelRatio || 1);
      this.svg.querySelector('defs').innerHTML = pencilFilter(this.id, scale, dark ? 3 : 0, { region: this.region, unit: this.unit });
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
     * nearer it counts as when it is decided who covers whom. An actor of `items`, such as a line across the sheet, is
     * drawn where they say, in the sheet's own pixels.
     */
    draw(actors) {
      for (const name of Object.keys(this.actors)) if (!actors[name]) { this.actors[name].remove(); delete this.actors[name]; }
      const order = Object.entries(actors).sort(([, a], [, b]) => (a.z || 0) + (a.over || 0) - (b.z || 0) - (b.over || 0));
      order.forEach(([name, actor], i) => {
        const group = (this.actors[name] ||= this.set.appendChild(Object.assign(document.createElementNS(NS, 'g'), { innerHTML: '<defs></defs><g></g>' })));
        if (this.set.children[i] !== group) this.set.insertBefore(group, this.set.children[i]);
        const paint = (items) => repaint(group.lastElementChild, group.firstElementChild, items, `${this.id}-${name}`);
        if (actor.items) { paint(actor.items); return; }
        const { friend = name, pose = {}, pin } = actor, key = JSON.stringify(pose, (_, v) => (typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v));
        if (group.key !== key || group.friend !== friend) { // Somebody who keeps still is not drawn again.
          Object.assign(group, { key, friend, figure: PF.figure(friend, pose) });
          paint(group.figure.items);
        }
        const { ground, at, frame } = group.figure, place = this.at(actor), held = !pin ? [0, ground] : Array.isArray(pin) ? frame.at(pin) : at[pin];
        const { squash = 0 } = PF.specOf(friend).kind === 'block' ? {} : pose, k = place.k * (actor.size ?? 1), wide = k * (1 + squash * 0.5), tall = k * (1 - squash); // A block squashes itself.
        group.setAttribute('transform', `translate(${(place.x - held[0] * wide).toFixed(2)} ${(place.y - held[1] * tall).toFixed(2)}) scale(${wide.toFixed(4)} ${tall.toFixed(4)})`);
      });
    }
  }

  PF.Scene = Scene;
})(globalThis.PhyFriends);
