/*
 * Paint: a figure as SVG, on paper, in colored pencil.
 *
 * One pencil draws everybody. Its grain is a property of the sheet, so it keeps its size in pixels
 * whatever the size of the friend; the strokes run one way, as a hand's do. On a dark sheet the
 * same drawing is cut out of paper, with a narrow margin left round it.
 */
(function (PF) {
  'use strict';
  const SLANT = -40; // Degrees of the pencil strokes.
  const PAPER = '#fbf9f3';
  const { n1 } = PF.contour, { RAD } = PF.space;
  const NS = 'http://www.w3.org/2000/svg';

  /** The filter, for a drawing at `scale` pixels per unit, over a `region` of the slanted sheet. `cut` leaves a paper margin of that many units. A set has `unit`s of its own. */
  function pencilFilter(id, scale, cut, { region: [x, y, w, h], unit = 1 }) {
    const f = (perPixel) => (perPixel * scale).toFixed(4);
    const press = (3 * Math.min(1, 0.62 + scale * 0.3)).toFixed(3); // A small drawing shows less of the paper's tooth.
    const noise = (name, frequency, octaves, seed) => `<feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="${octaves}" seed="${seed}" result="${name}"/>`;
    // Three noises let the paper through: the strokes, its tooth, and patches where the hand pressed more lightly.
    return `<filter id="${id}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">`
      + noise('lines', `${f(0.035)} ${f(0.8)}`, 2, 11) + noise('tooth', f(1.1), 1, 7) + noise('pressure', f(0.02), 2, 4)
      + '<feComposite in="lines" in2="tooth" operator="arithmetic" k2="0.6" k3="0.25" result="grain"/>'
      + '<feComposite in="grain" in2="pressure" operator="arithmetic" k2="1" k3="0.35" result="mix"/>'
      + `<feColorMatrix in="mix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -${press} ${(0.9 + 0.6 * press).toFixed(3)}" result="grain"/>`
      + `<feComposite in="SourceGraphic" in2="grain" operator="in" result="strokes"/>`
      + (cut
        ? `<feGaussianBlur in="SourceGraphic" stdDeviation="${cut * 0.8 * unit}" result="soft"/><feComponentTransfer in="soft" result="shape"><feFuncA type="linear" slope="14" intercept="-1.1"/></feComponentTransfer>`
        : '<feOffset in="SourceGraphic" result="shape"/>')
      + `<feFlood flood-color="${PAPER}"/><feComposite in2="shape" operator="in" result="paper"/>`
      + `<feMerge><feMergeNode in="paper"/><feMergeNode in="strokes"/></feMerge></filter>`;
  }

  /** The attributes of a shape's path. A hairline of its own color joins it to its neighbors and softens its points. */
  const attributes = (item, items, id) => ({
    fill: item.fill || 'none', stroke: item.line || item.fill, 'stroke-width': item.width || 1.1,
    'clip-path': item.clip ? `url(#${id}-${firstWith(items, item.clip)})` : null, d: item.d,
  });
  const firstWith = (items, clip) => items.findIndex((item) => item.clip === clip);
  const text = (attrs) => Object.entries(attrs).filter(([, v]) => v !== null).map(([k, v]) => `${k}="${v}"`).join(' ');
  const markup = (items, id) => items.map((item) => `<path ${text(attributes(item, items, id))}/>`).join('');
  const clips = (items, id) => items.map((item, i) => (item.clip && firstWith(items, item.clip) === i ? `<clipPath id="${id}-${i}"><path d="${item.clip}"/></clipPath>` : '')).join('');

  /** The pencil's group: turned one way for the filter and back for the drawing, so that the grain slants. */
  const inPencil = (filter, inner) => `<g transform="rotate(${SLANT})"><g filter="url(#${filter})"><g transform="rotate(${-SLANT})" stroke-linejoin="round" stroke-linecap="round">${inner}</g></g></g>`;

  const VIEW = { sit: [-152, -172, 304, 312], stand: [-152, -172, 304, 366] };

  /** The filter's region for a friend seen in a view: as far as any reaches about its middle, whichever way up. Every pixel of it is work in every frame. */
  const REACH = 255;
  function regionOf([x, y, w, h]) {
    const dx = -x - w / 2, dy = 60 - y - h / 2, c = Math.cos(SLANT * RAD), s = Math.sin(SLANT * RAD);
    return [dx * c + dy * s - REACH, dy * c - dx * s - REACH, 2 * REACH, 2 * REACH];
  }

  /** A whole SVG as text, for a still. */
  function still(friend, pose = {}, { width = 256, view = VIEW[pose.stand ? 'stand' : 'sit'], dark = false, id = 'pf-still' } = {}) {
    const scale = width / view[2];
    const cx = view[0] + view[2] / 2, cy = view[1] + view[3] / 2;
    const { items } = PF.figure(friend, pose);
    return `<svg xmlns="${NS}" viewBox="${view.join(' ')}" width="${width}" height="${Math.round((width * view[3]) / view[2])}">`
      + `<defs>${pencilFilter(id, scale, dark ? 3 : 0, { region: regionOf(view) })}${clips(items, id)}</defs>`
      + `<g transform="translate(${cx} ${cy})">${inPencil(id, `<g transform="translate(${-cx} ${-cy})">${markup(items, id)}</g>`)}</g></svg>`;
  }

  /** Draws a figure's shapes into a group, reusing its paths, with their clips in `defs`. */
  function repaint(group, defs, items, id) {
    while (group.childElementCount > items.length) group.lastElementChild.remove();
    defs.innerHTML = clips(items, id);
    items.forEach((item, i) => {
      const path = group.children[i] || group.appendChild(document.createElementNS(NS, 'path'));
      for (const [name, value] of Object.entries(attributes(item, items, id))) {
        if (value === null) path.removeAttribute(name);
        else if (path.getAttribute(name) !== String(value)) path.setAttribute(name, value);
      }
    });
  }

  /** A living drawing in an element: `draw(pose)` repaints it, reusing its paths. */
  class Drawing {
    constructor(host, friend, { view = VIEW.sit, label = '' } = {}) {
      this.host = host; this.friend = friend; this.view = view;
      this.id = `pf-${friend}-${(Drawing.count = (Drawing.count || 0) + 1)}`;
      const [x, y, w, h] = view, cx = x + w / 2, cy = y + h / 2;
      host.innerHTML = `<svg xmlns="${NS}" viewBox="${view.join(' ')}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>`
        + `<defs></defs><defs></defs><g transform="translate(${cx} ${cy})">${inPencil(this.id, `<g transform="translate(${-cx} ${-cy})"><g class="pf-figure"></g></g>`)}</g></svg>`;
      this.svg = host.firstElementChild;
      this.group = this.svg.querySelector('.pf-figure');
      this.over = null;
      this.sheet();
    }

    /** Sets the pencil for the size and the sheet the drawing is on. Call it when either changes. */
    sheet(dark = matchMedia('(prefers-color-scheme: dark)').matches) {
      const scale = ((this.svg.clientWidth || 160) / this.view[2]) * Math.min(2, globalThis.devicePixelRatio || 1);
      const key = `${scale.toFixed(2)} ${dark}`;
      if (key === this.key) return;
      this.key = key;
      this.svg.querySelector('defs').innerHTML = pencilFilter(this.id, scale, dark ? 3 : 0, { region: regionOf(this.view) });
    }

    draw(pose) {
      const { group } = this;
      const { items, parts } = PF.figure(this.friend, pose);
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

  Object.assign(PF, { still, Drawing, VIEW, PAPER, paint: { pencilFilter, inPencil, repaint } });
})(globalThis.PhyFriends);
