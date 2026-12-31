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

  /** Where a thing in a paw goes, as order.js writes it for SVG: `translate(x y) scale(across down)`. */
  const matrix = (by) => { const [x, y, across = 1, down = across] = by.match(/-?[\d.]+/g).map(Number); return new DOMMatrix([across, 0, 0, down, x, y]); };
  /** Whoever is in a pose, with what it holds, as shapes for a canvas: most of the work of a drawing. It asks nothing of the page, so it does as well where there is none (painter.js). */
  function shaped(id, pose, holds = null) {
    const figure = PF.figure(id, pose), cuts = new Map(), items = holds ? PF.order.among(figure, [PF.holding({ friend: id, pose }, figure, holds, holds.friend)]) : figure.items;
    const shape = (d, by) => { const path = new Path2D(d); if (!by) return path; const moved = new Path2D(); moved.addPath(path, matrix(by)); return moved; };
    const { hop = 0, squash = 0 } = pose, wide = PF.specOf(id).kind === 'block' ? 0 : squash; // A block squashes itself.
    return { hop, wide: 1 + wide * 0.5, tall: 1 - wide, ground: figure.ground, shapes: items.map(({ d, by, clip, fill, line, width = 1.1 }) => {
      if (clip && !cuts.has(clip)) cuts.set(clip, shape(clip, by));
      return { path: shape(d, by), cut: clip && cuts.get(clip), fill, line: line || fill, width };
    }) };
  }
  /** Draws them with a `pen` on a canvas that shows `view` at `scale` pixels to a unit. `grain` is the picture of the grain, as large as the canvas. */
  function sketch(pen, { hop, wide, tall, ground, shapes }, { view = VIEW, scale: k, dark = false, grain: laid = null }) {
    const { canvas } = pen;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.lineJoin = pen.lineCap = 'round';
    pen.setTransform(k * wide, 0, 0, k * tall, -view[0] * k, (-view[1] - hop) * k + ground * k * (1 - tall));
    if (dark) { pen.strokeStyle = PF.PAPER; for (const { path, cut, width } of shapes) if (!cut) { pen.lineWidth = width + 2 * CUT; pen.stroke(path); } }
    for (const { path, cut, fill, line, width } of shapes) {
      if (cut) { pen.save(); pen.clip(cut); }
      if (fill) { pen.fillStyle = fill; pen.fill(path); }
      pen.strokeStyle = line; pen.lineWidth = width; pen.stroke(path);
      if (cut) pen.restore();
    }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalCompositeOperation = 'source-atop';
    if (laid) pen.drawImage(laid, 0, 0);
    pen.globalCompositeOperation = 'source-over';
  }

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

    draw(pose) { sketch(this.pen, shaped(this.id, pose, this.holds), this); }
  }
  Sprite.VIEW = VIEW;
  Object.assign(PF, { Sprite, shaped, sketch });
})(globalThis.PhyFriends);
