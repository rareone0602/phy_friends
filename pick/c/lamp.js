'use strict';
// The lamp (pick/c/index.html). Every friend stands on one sheet, alive (lib/fwiends/src/live.js), in loose groups
// along the rules, each group on its own pencilled ground. A pool of lamplight lies on the sheet: where the pointer is,
// or, on a screen without one, in the middle of the screen, so that the page scrolls under it; focusing a friend from
// the keyboard brings the light to it. A friend whose eyes are in the light is awake, in its colours, and watches the
// light; the rest doze in grey, by CIELAB L* alone. Claude never dozes and shows no feelings: it works at its laptop
// in the dark, and goes on working in the light.
(function () {
  const PF = PhyFriends, CAST = PF.cast, F = PickFront;
  const PHONE = '(max-width: 719px)';
  // The two layouts: px per head unit, the label's lines and sizes, and the pool of light (radii in px and tilt in
  // degrees). On a wide screen the friends stand in loose groups along rows; on a phone one to a line, on alternate
  // sides, each a few rules below the last, so that neighbours on the two sides overlap in height.
  const LAYOUT = {
    wide: { s: 0.38, lines: ['name', 'credit'], name: 20, small: 12.5, pool: { rx: 220, ry: 102, tilt: -2 } },
    phone: { s: 0.40, lines: ['name', 'species', 'credit'], name: 20, small: 12.5, pool: { rx: 0.47, ry: 128, tilt: -3 } },
  };
  // Placing: px kept between labels and between a label and another friend's drawing; how far a friend may be moved
  // right, in px, to find room; and the air the hand left between friends of a group and between groups, in head units.
  const PLACE = { labelGap: 12, labelClear: 6, scan: 260, air: [0, 28], groupAir: [36, 90], groupSizes: [2, 3, 3, 4, 2, 5], offsets: [0, 1, -1, 2, 0, 1] };
  const LIGHT = { ease: 9, hysteresis: 1.08, colourSeconds: 0.4 };  // Easing per second; lit inside 1, dark outside this; colour fade.
  const RELAYOUT_MS = 150;  // How long a window must stay one size before the friends are laid out for it.
  const GROUNDS = { pad: 6 };  // The paper kept about a ground line in its piece, in px: room for its wobble and its grain.
  const sheet = document.getElementById('sheet'), announcer = document.querySelector('.announcer');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const ns = 'http://www.w3.org/2000/svg';

  let friends = [], stage = null, conf = null, layoutKey = '', pool = null, poolCentre = { x: 0, y: 0 }, grounds = null, groundsDrawn = 0;
  // A mouse that moves over the page makes it a page with a pointer, whatever the system says of its main one.
  let lamp = null, target = null, pointer = null, focusAt = null, frame = 0, poolScheme = '', sawMouse = false;
  const pointing = () => hover.matches || sawMouse;

  F.setUp();
  writeFilters();
  // The friends are drawn in the task after the page's first paint, once the face has come, since their places are
  // found from their labels' widths; the footer waits for the sheet's height, so that it never jumps.
  const footer = document.getElementById('footer');
  footer.style.visibility = 'hidden';
  requestAnimationFrame(() => setTimeout(() => F.whenFaceArrives(() => {
    build();
    footer.style.visibility = '';
    // A window being resized lays the friends out once it comes to rest, rather than on every step of the way, since
    // laying out every friend anew takes longer than a frame; the light keeps up meanwhile.
    let relayout = 0;
    addEventListener('resize', () => {
      clearTimeout(relayout);
      if (keyOfLayout() === layoutKey) return aim();
      relayout = setTimeout(() => { if (keyOfLayout() !== layoutKey) build(); }, RELAYOUT_MS);
      aim();
    });
    addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      pointer = { x: event.clientX, y: event.clientY };
      sawMouse = event.pointerType === 'mouse' || sawMouse;
      focusAt = null;
      aim();
    }, { passive: true });
    addEventListener('scroll', () => aim(), { passive: true });
    hover.addEventListener('change', aim);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { drawPool(); drawGrounds(); aim(); });
    matchMedia('(forced-colors: active)').addEventListener('change', drawGrounds);
    watchResolution();
  })));

  // A screen of another density (a window moved to another screen) draws the light and the grounds again at its own.
  function watchResolution() {
    matchMedia(`(resolution: ${devicePixelRatio || 1}dppx)`).addEventListener('change', () => { drawPool(); drawGrounds(); watchResolution(); }, { once: true });
  }

  // One filter per friend, turning it grey by luminance in linear light (which keeps its CIELAB L*), so that each
  // friend's colour can come back on its own as the light reaches it.
  function writeFilters() {
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.innerHTML = F.names().map(key => `<filter id="grey-${key}" color-interpolation-filters="linearRGB">` +
      '<feColorMatrix type="saturate" values="0"/></filter>').join('');
    document.body.prepend(svg);
  }

  function keyOfLayout() {
    return `${matchMedia(PHONE).matches}:${sheet.clientWidth}`;
  }

  // ---- Laying out

  // Lays the friends out anew for the screen; a reader keeps their place, the same control keeping the focus. Every
  // friend is drawn and every label written before anything is read, and each friend's drawing, drawn once, is
  // measured where it stands (PickFront.anatomies), so that the layout is read once, however many friends there are.
  function build() {
    const giveFocusBack = F.keepFocus(sheet);
    if (stage) stage.destroy();
    layoutKey = keyOfLayout();
    const phone = matchMedia(PHONE).matches, L = F.rule(), W = sheet.clientWidth;
    conf = { ...LAYOUT[phone ? 'phone' : 'wide'], phone, L, W };
    conf.pool = { ...conf.pool, rx: conf.pool.rx < 1 ? conf.pool.rx * W : conf.pool.rx };
    sheet.innerHTML = '';
    sheet.style.setProperty('--name-size', `${conf.name}px`);
    sheet.style.setProperty('--small-size', `${conf.small}px`);
    stage = PF.live.stage({ root: sheet, margin: L, announcer, doze: 0, afterPose });
    const box = 270 * conf.s;
    friends = F.names().map((key, index) => {
      const c = CAST.friend(key), label = document.createElement('p'), rig = document.createElement('div');
      label.className = 'label dim';
      label.innerHTML = labelHTML(key);
      label.style.visibility = 'hidden';
      rig.className = 'rig';
      rig.setAttribute('role', 'button');
      rig.tabIndex = 0;
      rig.setAttribute('aria-label', `say hi to ${c.name}`);
      rig.style.cssText = `width:${box}px;height:${box}px`;
      sheet.append(rig, label);
      const friend = stage.add(rig, key, { label: c.name, bg: 'page', index });
      return { key, index, c, label, rigEl: rig, friend, ground: PF.groundOf(key), lit: false, colour: 0 };
    });
    const parts = F.anatomies(friends.map(f => [f.key, f.friend.rig]));
    for (const f of friends) Object.assign(f, { labelW: f.label.getBoundingClientRect().width, body: parts.get(f.key).all });
    // The strip of paper the cast keeps between each two friends, in head units (PhyFriends.cast.gap), by place.
    conf.gaps = friends.map(f => friends.map(o => CAST.gap(f.key, o.key)));
    // On a wide screen the first row may rise beside the header, keeping clear of its words, up to two rules from the
    // top of the page; on a phone the friends start under it.
    const top = sheet.getBoundingClientRect().top + scrollY;
    conf.ceiling = phone ? 4 : 2 * L - top;
    conf.header = phone ? [] : [...document.querySelectorAll('body > header h1, body > header nav li, body > header .controls > :not([hidden])')]
      .map(e => e.getBoundingClientRect()).map(r => [r.left, r.top + scrollY - top, r.right, r.bottom + scrollY - top]);
    (phone ? placeInColumn : placeInRows)(friends);
    draw(friends);
    giveFocusBack(null, true);
  }

  function labelHTML(key) {
    const c = CAST.friend(key), name = key === CAST.host ? `<span class="host">${F.escape(c.name)}</span>` : F.escape(c.name);
    const parts = { name: `<span class="name">${name}</span>`, species: `<span class="small">${F.escape(c.species)}</span>`,
      credit: `<span class="small credit">${F.creditHTML(key)}</span>` };
    return conf.lines.map(line => parts[line]).join('');
  }

  // Puts a friend with its eyes over x and its ground on rule `rule`, and works out what it covers: its drawing, its
  // label, and, for a friend that dozes, the room its z needs beside its head.
  function setPlace(f, x, rule) {
    const { s, L } = conf, ground = rule * L - 1, eyes = ground - f.ground * s;
    Object.assign(f, { x, rule, groundY: ground, eyesY: eyes });
    f.drawing = [x + f.body.x0 * s, eyes + f.body.y0 * s, x + f.body.x1 * s, eyes + f.body.y1 * s];
    f.labelBox = [x - f.labelW / 2, ground + 1, x + f.labelW / 2, ground + 1 + conf.lines.length * L];
    f.zBox = f.key === 'claude' ? null : [x + 118 * s, eyes - 160 * s, x + 176 * s, eyes - 40 * s];
  }

  const overlap = (a, b, padX, padY = 0) => a[0] < b[2] + padX && b[0] < a[2] + padX && a[1] < b[3] + padY && b[1] < a[3] + padY;

  // Whether f, as placed, comes nearer any friend placed than the cast allows (strangers 40 head units apart, outline
  // to outline, measured here by the drawings' boxes, which only ever err wide), or its label or its z meets another's.
  function clashes(f, placed) {
    const { s, W } = conf;
    if (f.drawing[1] < conf.ceiling || f.labelBox[0] < 4 || f.labelBox[2] > W - 4 || f.drawing[0] < 4 || f.drawing[2] > W - 4) return true;
    for (const box of conf.header) if (overlap(f.drawing, box, 12, 8) || overlap(f.labelBox, box, 12, 4) || (f.zBox && overlap(f.zBox, box, 6, 6))) return true;
    for (const o of placed) {
      const gap = conf.gaps[f.index][o.index] * s;
      if (overlap(f.drawing, o.drawing, gap, gap)) return true;
      if (overlap(f.labelBox, o.labelBox, PLACE.labelGap, 4)) return true;
      if (overlap(f.labelBox, o.drawing, PLACE.labelClear, 2) || overlap(o.labelBox, f.drawing, PLACE.labelClear, 2)) return true;
      if ((f.zBox && (overlap(f.zBox, o.drawing, 2, 2) || overlap(f.zBox, o.labelBox, 2, 2))) ||
          (o.zBox && (overlap(o.zBox, f.drawing, 2, 2) || overlap(o.zBox, f.labelBox, 2, 2)))) return true;
    }
    return false;
  }

  // On a wide screen: along rows, in the cast's order, in groups of a few, each group a rule or two off its
  // neighbours, with a little uneven air inside a group and more between groups, as a hand leaves it. A friend that
  // finds no room where it would go moves right, then down a rule; one that runs out of room starts the next row.
  function placeInRows(all) {
    const { s, L, W } = conf, random = PF.rng(22), lerp = ([a, b], u) => a + (b - a) * u;
    const left = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--column-left')) || 116;
    const placed = [];
    // The first row stands on the rule that lets the tallest friend clear the top of the page, starting right of the
    // header's words; the rows after it start at the margin line.
    let row = Math.ceil((conf.ceiling + Math.max(...all.map(f => (f.ground - f.body.y0) * s)) + 8) / L);
    let rowStart = Math.max(left, ...conf.header.map(box => box[2] + 24)), cursor = rowStart, group = 0, inGroup = 0, size = PLACE.groupSizes[0];
    for (const f of all) {
      let done = false;
      for (let attempt = 0; attempt < 6 && !done; attempt++) {
        const newGroup = inGroup >= size;
        const air = (newGroup ? lerp(PLACE.groupAir, random()) : lerp(PLACE.air, random())) * s;
        const rule = row + PLACE.offsets[(newGroup ? group + 1 : group) % PLACE.offsets.length];
        const start = Math.max(cursor + air, rowStart);
        for (let dx = 0; dx <= PLACE.scan && !done; dx += 2) {
          for (const r of [rule, rule + 1, rule - 1, rule + 2]) {
            setPlace(f, start - f.body.x0 * s + dx, r);
            if (f.labelBox[2] > W - 8 || f.drawing[2] > W - 8) break;
            if (!clashes(f, placed)) { done = true; break; }
          }
        }
        if (done) {
          if (newGroup) { group++; inGroup = 0; size = PLACE.groupSizes[group % PLACE.groupSizes.length]; }
          inGroup++;
          f.group = `${row}:${group}:${f.rule}`;
          cursor = Math.max(f.drawing[2], f.x + f.labelW / 2 - f.body.x1 * s);
        } else {
          // A new row, a few rules down, starting a little in from the margin line by an amount the hand chose.
          row += 3;
          rowStart = left + lerp([0, 120], random());
          cursor = rowStart;
          group++; inGroup = 0; size = PLACE.groupSizes[group % PLACE.groupSizes.length];
        }
      }
      if (!done) { setPlace(f, left - f.body.x0 * s, row + 6); f.group = `alone:${f.key}`; row += 6; }
      placed.push(f);
    }
  }

  // On a phone: one friend to a line, on alternate sides, each three rules or more below the last, as far down as it
  // must go to keep clear of the friends above.
  function placeInColumn(all) {
    const { s, L, W } = conf, placed = [];
    let rule = Math.ceil((Math.max(...all.map(f => (f.ground - f.body.y0) * s)) + 8) / L);
    all.forEach((f, i) => {
      const side = i % 2 ? 0.72 : 0.28;
      for (let r = rule; ; r++) {
        const x = Math.min(W - Math.max(f.body.x1 * s, f.labelW / 2) - 6, Math.max(Math.max(-f.body.x0 * s, f.labelW / 2) + 6, side * W));
        setPlace(f, x, r);
        if (!clashes(f, placed) || r > rule + 12) break;
      }
      f.group = `one:${f.key}`;
      rule = f.rule + 3;
      placed.push(f);
    });
  }

  // ---- Drawing

  function draw(all) {
    const { s, L, W } = conf;
    const height = (Math.max(...all.map(f => f.labelBox[3])) / L + 2 | 0) * L + L;
    sheet.style.height = `${height}px`;  // Not a custom property, which every drawing on the sheet would inherit.
    pool = document.createElement('div');
    pool.className = 'pool';
    pool.setAttribute('aria-hidden', 'true');
    sheet.append(pool);
    poolScheme = '';
    drawPool();
    // The grounds, one to a group, twice: in the sheet's ink, and in the inks that the light gives them, shown only
    // inside the light.
    const groups = new Map();
    for (const f of all) groups.set(f.group, [...(groups.get(f.group) || []), f]);
    const random = PF.rng(5), lines = [];
    for (const members of groups.values()) {
      const x0 = Math.min(...members.map(f => f.drawing[0])) - 14, x1 = Math.max(...members.map(f => f.drawing[2])) + 14, y = members[0].groundY - 6;
      lines.push({ x: x0 - GROUNDS.pad, y: y - GROUNDS.pad, w: x1 - x0 + 2 * GROUNDS.pad, h: 12 + 2 * GROUNDS.pad,
        svg: `<g transform="translate(${x0.toFixed(1)} ${y.toFixed(1)}) scale(${((x1 - x0) / 200).toFixed(4)} 1)">` +
          F.groundSVG(random).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>' });
    }
    grounds = { lines, W, height };
    sheet.prepend(...[false, true].map(lit => {  // The light's copy over the sheet's.
      const holder = document.createElement('div');
      holder.className = `grounds${lit ? ' lit' : ''}`;
      holder.setAttribute('aria-hidden', 'true');
      holder.style.cssText = `width:${W}px;height:${height}px`;
      return holder;
    }));
    drawGrounds();
    // The friends, drawn already, go to their places, and their labels under them.
    for (const f of all) {
      const box = 270 * s;
      Object.assign(f.rigEl.style, { left: `${f.x - box / 2}px`, top: `${f.groundY - box}px` });
      Object.assign(f.label.style, { left: `${f.x}px`, top: `${f.groundY + 1}px`, visibility: 'visible' });
      f.lit = false;
      f.colour = 0;
      setColour(f, 0);
      f.friend.feel('asleep', { at: 0, react: false, fade: 0 });
      // In the light, a friend watches it; its owner's credit, pointed at, takes its eyes from the light.
      f.friend.watch = () => (f.lit && lamp ? lightOnScreen() : null);
      F.attend(f.friend, f.label.querySelector('.credit'));
      f.rigEl.addEventListener('focus', () => { if (f.rigEl.matches(':focus-visible')) { focusAt = f; aim(); } });
    }
    stage.start();
    lamp = null;
    aim();
  }

  // After each friend is posed: Claude keeps to its laptop; a friend out of the light that is awake, and not in the
  // middle of a hi, dozes off again; one in the light wakes.
  function afterPose(friend) {
    const f = friends.find(g => g.friend === friend);
    if (!f) return;
    if (f.key === 'claude') {
      friend.rig.setPose({ ...friend.rig.pose, show: 'laptop', lookX: 0.8, lookY: 0.6, turnX: 0, turnY: 0 }, true);
      return;
    }
    const t = stage.seconds;
    if (!f.lit && friend.feeling !== 'asleep' && !friend.reacting(t) && !friend.hovered && !friend.focused) friend.feel('asleep', { react: false, fade: 0.5 });
    else if (f.lit && friend.feeling === 'asleep') friend.calm();
  }

  // The grounds, drawn once in pencil: each copy (the sheet's inks, and the light's) is laid on the sheet in pieces, one
  // to a ground line, each a picture of its line with the page's own grain in it (#graphite, graphite.js), worked out
  // over that piece alone, and painted once into a canvas; the light uncovers its copy by clipping it. A filter left
  // on the page is worked out again whenever the sheet is drawn, which the friends' breathing has it do every frame,
  // over the whole sheet; it took three frames in four. Until the pieces are ready, each copy is the live picture, the
  // same to the pixel, so that the grounds never blink.
  function drawGrounds() {
    if (!grounds) return;
    const { lines, W, height } = grounds, drawn = ++groundsDrawn, dpr = devicePixelRatio || 1, grain = document.getElementById('graphite');
    const filter = grain ? ' filter="url(#graphite)"' : '';
    for (const holder of sheet.querySelectorAll('.grounds')) {
      holder.innerHTML = `<svg width="${W}" height="${height}"><g${filter} color="currentColor">${lines.map(line => line.svg).join('')}</g></svg>`;
      const ink = getComputedStyle(holder).color;
      const pieces = lines.map(line => {
        // Each piece lies on the screen's own pixels, as the live picture is drawn on them, so that none is resampled.
        const x = Math.floor(line.x * dpr) / dpr, y = Math.floor(line.y * dpr) / dpr;
        const across = Math.ceil((line.x + line.w - x) * dpr), down = Math.ceil((line.y + line.h - y) * dpr), w = across / dpr, h = down / dpr;
        let defs = '';
        if (grain) {
          const own = grain.cloneNode(true);
          for (const [name, value] of Object.entries({ filterUnits: 'userSpaceOnUse', x, y, width: w, height: h })) own.setAttribute(name, value);
          defs = `<defs>${own.outerHTML}</defs>`;
        }
        const image = new Image();
        image.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${ns}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">` +
          `${defs}<g${filter} color="${ink}">${line.svg}</g></svg>`)}`;
        return { image, x, y, across, down, w, h };
      });
      Promise.all(pieces.map(piece => piece.image.decode())).then(() => {
        if (drawn !== groundsDrawn || !holder.isConnected) return;
        holder.replaceChildren(...pieces.map(({ image, x, y, across, down, w, h }) => {
          const canvas = document.createElement('canvas');
          canvas.width = across;
          canvas.height = down;
          canvas.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
          canvas.getContext('2d').drawImage(image, 0, 0, across, down);
          return canvas;
        }));
      }, () => {});  // A picture the browser will not draw leaves the live one in its place.
    }
  }

  // ---- The light

  // The middle of the light, in client px.
  function lightOnScreen() {
    const rect = sheet.getBoundingClientRect();
    return { x: rect.left + lamp.x, y: rect.top + lamp.y };
  }

  // Where the light should be: on the friend focused from the keyboard; else at the pointer, on a screen with one;
  // else in the middle of the screen, over the middle of the sheet. In the sheet's px.
  function aim() {
    if (!conf) return;
    const rect = sheet.getBoundingClientRect();
    if (focusAt) target = { x: focusAt.x, y: focusAt.eyesY + 10 };
    else if (pointing() && pointer) target = { x: pointer.x - rect.left, y: pointer.y - rect.top };
    else if (pointing() && !lamp) {
      const host = friends.find(f => f.key === CAST.host);
      target = { x: host.x + 12, y: host.eyesY + 20 };
    } else if (!pointing()) target = { x: conf.W / 2, y: innerHeight / 2 - rect.top };
    if (!lamp || PF.live.still.matches) lamp = { ...target };
    if (!frame) frame = requestAnimationFrame(step);
  }

  // Eases the light toward where it should be, and lights the friends it reaches.
  let last = 0;
  function step(time) {
    frame = 0;
    const dt = last ? Math.min(0.1, (time - last) / 1000) : 0;
    last = time;
    const ease = PF.live.still.matches ? 1 : 1 - Math.exp(-dt * LIGHT.ease);
    lamp.x += (target.x - lamp.x) * ease;
    lamp.y += (target.y - lamp.y) * ease;
    placeLight();
    if (Math.hypot(target.x - lamp.x, target.y - lamp.y) > 0.5 || friends.some(f => f.colour !== (f.lit ? 1 : 0))) frame = requestAnimationFrame(step);
    else last = 0;
  }

  function placeLight() {
    const { rx, ry, tilt } = conf.pool, a = -tilt * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    pool.style.transform = `translate(${(lamp.x - poolCentre.x).toFixed(1)}px, ${(lamp.y - poolCentre.y).toFixed(1)}px)`;
    for (const g of sheet.querySelectorAll('.grounds.lit')) g.style.clipPath = `ellipse(${rx}px ${ry}px at ${lamp.x.toFixed(1)}px ${lamp.y.toFixed(1)}px)`;
    const changed = [];
    for (const f of friends) {
      const dx = f.x - lamp.x, dy = f.eyesY - lamp.y, u = dx * cos - dy * sin, v = dx * sin + dy * cos;
      const r = Math.hypot(u / rx, v / ry), lit = f.lit ? r < LIGHT.hysteresis : r < 1;
      if (lit !== f.lit) { f.lit = lit; changed.push(f); }
      const goal = f.lit ? 1 : 0;
      if (f.colour !== goal) {
        const step = PF.live.still.matches ? 1 : 1 / (LIGHT.colourSeconds * 60);
        f.colour = goal > f.colour ? Math.min(goal, f.colour + step) : Math.max(goal, f.colour - step);
        setColour(f, f.colour);
      }
    }
    for (const f of changed) {
      f.label.classList.toggle('dim', !f.lit);
      if (f.lit && f.friend.feeling === 'asleep') f.friend.calm();
    }
    // Each line of a label takes the light's inks only where the light reaches it, so that on the dark sheet a line
    // half out of the light stays in the sheet's own.
    for (const f of friends) {
      [...f.label.children].forEach((line, i) => {
        const dx = f.x - lamp.x, dy = f.groundY + 1 + (i + 0.5) * conf.L - lamp.y, u = dx * cos - dy * sin, v = dx * sin + dy * cos;
        const inside = Math.hypot((Math.abs(u) + f.labelW * 0.35) / rx, (Math.abs(v) + conf.L * 0.4) / ry) < 1;
        if (line.classList.contains('lit') !== inside) line.classList.toggle('lit', inside);
      });
    }
  }

  // A friend's colour, from 0 (grey) to 1 (its own); at 1 the filter is taken off, which costs nothing to draw.
  function setColour(f, amount) {
    const matrix = document.querySelector(`#grey-${f.key} feColorMatrix`);
    if (matrix) matrix.setAttribute('values', amount.toFixed(3));
    f.rigEl.style.filter = amount >= 1 ? 'none' : `url(#grey-${f.key})`;
  }

  // The pool of light. On paper, a pale shape in coloured pencil laid on the sheet (a candle flame's pale yellow), in
  // strokes rising to the right; on the dark sheet, the graphite rubbed out as an eraser leaves it, back and forth,
  // streaked and ragged, with some graphite left in. Drawn once for its size, the sheet and the screen's density, as a
  // picture painted once into a canvas, so that its thousand strokes and its grain are never on the page, and moved
  // as the light moves.
  function drawPool() {
    if (!pool || !conf) return;
    const dark = matchMedia('(prefers-color-scheme: dark)').matches, dpr = devicePixelRatio || 1;
    const scheme = `${dark}:${conf.pool.rx}:${conf.pool.ry}:${dpr}`;
    if (scheme === poolScheme) return;
    poolScheme = scheme;
    const { rx, ry, tilt } = conf.pool, w = Math.ceil(rx * 2.6), h = Math.ceil(ry * 2.6), cx = w / 2, cy = h / 2;
    const r = PF.rng(dark ? 41 : 17), ph = [r() * 6.3, r() * 6.3, r() * 6.3];
    const edge = a => 1 + 0.045 * Math.sin(3 * a + ph[0]) + 0.03 * Math.sin(5 * a + ph[1]) + 0.02 * Math.sin(11 * a + ph[2]);
    const t = (tilt || 0) * Math.PI / 180;
    const radius = (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * Math.cos(-t) - dy * Math.sin(-t), v = dx * Math.sin(-t) + dy * Math.cos(-t);
      return Math.hypot(u / rx, v / ry) / edge(Math.atan2(v / ry, u / rx));
    };
    const paths = [];
    // Hatching: parallel strokes at `angle`, `gap` apart, broken where the hand lifted, kept inside the ragged edge,
    // which thins out as strokes stop short of it at random.
    const hatch = ({ angle, gap, width, color, opacity, soft }) => {
      const a = angle * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, R = Math.max(rx, ry) * 1.15;
      const byOpacity = new Map();
      const flush = run => {
        if (run.length < 3) return;
        const op = opacity(r).toFixed(2);
        let d = `M${run[0][0].toFixed(1)} ${run[0][1].toFixed(1)}`;
        for (let i = 1; i < run.length; i++) d += `L${run[i][0].toFixed(1)} ${(run[i][1] + (r() - 0.5) * 0.8).toFixed(1)}`;
        byOpacity.set(op, [...(byOpacity.get(op) || []), d]);
      };
      for (let o = -R; o <= R; o += gap * (0.75 + 0.5 * r())) {
        const ox = cx + nx * o, oy = cy + ny * o;
        let run = null;
        for (let s = -R; s <= R; s += 3) {
          const x = ox + dx * s + (r() - 0.5) * 0.6, y = oy + dy * s + (r() - 0.5) * 0.6, on = radius(x, y) < 1 - soft * r();
          if (on && !run) run = [[x, y]];
          else if (on) { run.push([x, y]); if (r() < 0.012) { flush(run); run = null; } }
          else if (run) { flush(run); run = null; }
        }
        if (run) flush(run);
      }
      for (const [op, ds] of byOpacity) paths.push(`<path d="${ds.join('')}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`);
    };
    // Rubbed back and forth: nearly level strokes at random inside the ragged edge, denser toward the middle, each
    // running out at its own distance past the edge, as an eraser's strokes end where the hand turned.
    const rub = ({ n, width, len, opacity, color, keep }) => {
      const lerp = ([a, b], u) => a + (b - a) * u;
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2, rr = Math.sqrt(r()), sx = cx + Math.cos(a) * rr * rx, sy = cy + Math.sin(a) * rr * ry;
        const length = lerp(len, r()), ang = (-2 + (r() - 0.5) * 4) * Math.PI / 180, reach = lerp(keep, r()), pts = [];
        for (let s = -length / 2; s <= length / 2; s += 4) {
          const x = sx + Math.cos(ang) * s, y = sy + Math.sin(ang) * s + (r() - 0.5) * 0.8;
          if (radius(x, y) < reach) pts.push([x, y]); else if (pts.length) break;
        }
        if (pts.length < 3) continue;
        paths.push(`<path d="M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}" fill="none" stroke="${color}" ` +
          `stroke-opacity="${lerp(opacity, r()).toFixed(2)}" stroke-width="${lerp(width, r()).toFixed(1)}" stroke-linecap="round"/>`);
      }
    };
    let inner, live;  // The picture's strokes, and the same strokes on the page, should the picture not be drawn.
    if (!dark) {
      hatch({ angle: -32, gap: 3.6, width: 2.6, color: '#f7d98c', opacity: q => 0.34 + 0.26 * q(), soft: 0.1 });
      hatch({ angle: -26, gap: 6, width: 2.0, color: '#f7d98c', opacity: q => 0.22 + 0.22 * q(), soft: 0.22 });
      hatch({ angle: -38, gap: 10, width: 1.4, color: '#efc96a', opacity: q => 0.16 + 0.16 * q(), soft: 0.3 });
      const grain = document.getElementById('graphite');
      live = `<g filter="url(#graphite)">${paths.join('')}</g>`;
      inner = grain ? `<defs>${grain.outerHTML}</defs>${live}` : paths.join('');
    } else {
      rub({ n: 560, width: [8, 14], len: [60, 220], opacity: [0.14, 0.3], color: '#fbf9f3', keep: [0.9, 1.12] });
      rub({ n: 460, width: [0.8, 1.4], len: [40, 200], opacity: [0.16, 0.36], color: '#fbf9f3', keep: [0.95, 1.2] });
      rub({ n: 110, width: [0.7, 1.2], len: [30, 140], opacity: [0.18, 0.36], color: '#3d3c39', keep: [0.8, 1] });
      inner = '<defs><filter id="erased" x="-5%" y="-5%" width="110%" height="110%">' +
        '<feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4" result="t"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="t" scale="2.5" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
        '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>' +
        '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1 1.65" result="a"/>' +
        `<feComposite in="d" in2="a" operator="in"/></filter></defs><g filter="url(#erased)">${paths.join('')}</g>`;
      live = inner;
    }
    // The picture keeps a margin about the pool's box, for the width of a stroke at its edge and for its grain.
    const m = 16, across = Math.ceil((w + 2 * m) * dpr), down = Math.ceil((h + 2 * m) * dpr), W = across / dpr, H = down / dpr, image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${ns}" width="${W}" height="${H}" viewBox="${-m} ${-m} ${W} ${H}">${inner}</svg>`)}`;
    image.decode().then(() => {
      if (scheme !== poolScheme || !pool.isConnected) return;
      const canvas = document.createElement('canvas');
      canvas.width = across;
      canvas.height = down;
      canvas.style.cssText = `left:${-m}px;top:${-m}px;width:${W}px;height:${H}px`;
      canvas.getContext('2d').drawImage(image, 0, 0, across, down);
      pool.replaceChildren(canvas);
    }, () => {
      // A picture the browser will not draw leaves the strokes on the page, as they were drawn before there was one.
      if (scheme === poolScheme && pool.isConnected) pool.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${live}</svg>`;
    });
    poolCentre = { x: cx, y: cy };
  }
})();
