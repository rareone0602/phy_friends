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
  /** The grain on a `box` of pixels about the middle of the sheet, for a drawing at `scale` pixels per unit, on a canvas: paper, wherever a stroke lets it through. A canvas that is `read` often is kept off the graphics card. */
  const strewn = async (scale, [x, y, w, h], read) => {
    const reach = Math.hypot(Math.max(-x, x + w), Math.max(-y, y + h)) / scale, region = [-reach, -reach, 2 * reach, 2 * reach];
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${NS}" viewBox="${[x, y, w, h].map((v) => v / scale).join(' ')}" width="${w}" height="${h}">${opened('g', region)}${noise(scale)}<feFlood flood-color="${PAPER}"/><feComposite in2="grain" operator="out"/></filter>`
      + `<g transform="rotate(${SLANT})"><rect x="${-reach}" y="${-reach}" width="${2 * reach}" height="${2 * reach}" filter="url(#g)"/></g></svg>`)}`;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
    canvas.getContext('2d', { willReadFrequently: read }).drawImage(image, 0, 0);
    return canvas;
  };
  const grain = kept((scale, box) => strewn(scale, box, true));
  /** The same as an address, of a picture that is loaded already, so that a drawing is never seen without it. It is large, and a graphics card, where there is one, strews it beside the page. */
  const baked = kept(async (scale, box) => {
    const canvas = await strewn(scale, box, false), image = new Image();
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

  const VIEW = { sit: [-152, -172, 304, 312], stand: [-152, -172, 304, 366], run: [-204, -194, 408, 346], bound: [-184, -199, 322, 346] }; // Whoever runs is longer, and a bound to the right has less in front of it.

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
