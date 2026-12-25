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
    constructor(canvas, id, { unit, dots = Math.min(2, globalThis.devicePixelRatio || 1), dark = false, holds = null }) {
      const side = Math.round(VIEW[2] * unit * dots);
      Object.assign(this, { canvas, id, dark, holds, scale: side / VIEW[2] });
      Object.assign(canvas, { width: side, height: side });
      this.pen = canvas.getContext('2d', { willReadFrequently: true }); // Hundreds of small shapes are drawn sooner here than on the graphics card.
      this.ready = grain(this.scale, [-side / 2, -side / 2, side, side]).then((picture) => { this.grain = picture; });
    }

    /** The same on a canvas of its own, to be shown later (`show`), so that what moves fast is drawn before it does. Without a pose it is a copy of what is shown now. */
    still(pose) {
      const canvas = Object.assign(document.createElement('canvas'), { width: this.canvas.width, height: this.canvas.height }), pen = canvas.getContext('2d', { willReadFrequently: true });
      if (pose) Object.create(this, { canvas: { value: canvas }, pen: { value: pen } }).draw(pose); else pen.drawImage(this.canvas, 0, 0);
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
