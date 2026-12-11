// Spare 14, the same note: Gordon, Webb and Wolpert's two drums, at Driscoll's vertices, each with the nodal line of
// its own second mode in pencil and the eigenvalue they share under each; phy sits at the end, where a proof's last
// mark goes. Everything drawn and played comes from tools/drums.py, which solves both drums and writes drums-data.js.
//
// A drum struck (a click, a tap, Enter or Space) sounds, and its membrane answers. Both drums sound the same ten
// pitches, f_1 sqrt(lambda_k / lambda_1) for the first ten eigenvalues, which they share; where a drum is struck sets
// how loud each one is. A strike at p gives the k-th normalized mode a velocity phi_k(p), so the k-th partial's
// amplitude is a soft mallet's weight, lambda_1 / lambda_k, times |phi_k(p)|, under one gain for every strike on
// either drum: a strike sounds louder near a mode's crest than near the rim, as on a real drum. A strike on the pencil
// line, where the second mode is zero, leaves the second partial out; and since the drums' modes differ, they share
// every pitch but not every timbre. A key strikes each drum at a fixed point, KEY, off all ten nodal lines. The
// membrane shows its second mode, as strongly as the strike excited it: the two sides of the pencil line dip in turn,
// the side struck first, and the line itself never moves, so that a strike on the line leaves the membrane still.
// Under reduced motion the drum still sounds, and the membrane keeps still.
(function () {
  'use strict';

  const DATA = window.SpareDrums;
  if (!DATA) return;

  const LAMBDA = DATA.lambda;
  const SIZE = 6;                         // A drum's box in Driscoll's units: x and y from -3 to 3.
  const STRIKE = {
    second: 440,                          // The partial of lambda_2, the note printed under the drums, at A4 (Hz).
    peak: 0.1,                            // The loudest the partials can sum to, of full scale: a quiet tap.
    attack: 0.006,                        // Seconds for a soft mallet's contact.
    ring: 1.1,                            // The fundamental's decay time constant (s); a partial's is ring (l1 / lk)^1.5.
    damp: 0.012,                          // The time constant (s) with which a drum struck again stops its last note.
  };
  const MALLET = LAMBDA.map(lambda => LAMBDA[0] / lambda);  // A soft mallet: the higher a mode, the less of it.
  // Where a key strikes each drum, in drum units: the node of drums-data.js's grid farthest from every nodal set, where
  // tools/drums.py --check holds each of the ten modes to at least 0.15 of its peak.
  const KEY = DATA.drums.map(drum => drum.key);

  // ------------------------------------------------------------ The modes, in Driscoll's units (y upward)

  // drums-data.js writes each drum's first ten modes at the nodes of a grid, two characters to a value, as its comment
  // says. They are read into full grids on the first strike, and between the nodes by bilinear interpolation of the
  // signed values, which tools/drums.py --check holds to within 1% of each mode's peak, and within two nodes of a
  // re-entrant corner to less than the change that a move of one pixel makes there.
  const CODE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const SIDE = SIZE * DATA.grid + 1;      // Nodes along each side of the grid.
  let grids = null, gain = 0, lines = null;

  function read() {
    if (grids) return grids;
    const digit = {};
    for (let i = 0; i < CODE.length; i++) digit[CODE[i]] = i;
    grids = DATA.drums.map(drum => drum.modes.map(([peak, text]) => {
      const values = new Float64Array(SIDE * SIDE);
      let m = 0;
      drum.rows.forEach(([first, count], row) => {
        for (let i = first; i < first + count; i++, m += 2) {
          values[row * SIDE + i] = ((digit[text[m]] * 64 + digit[text[m + 1]] - 2048) * peak) / 2047;
        }
      });
      return values;
    }));
    // One gain for every strike on either drum, set so that the loudest strike's partials sum to STRIKE.peak. An
    // interpolated value is never larger in magnitude than the largest at its square's corners, so no point between
    // the nodes sums higher than the loudest node.
    let loudest = 0;
    for (const modes of grids) {
      for (let n = 0; n < SIDE * SIDE; n++) {
        let sum = 0;
        for (let k = 0; k < modes.length; k++) sum += MALLET[k] * Math.abs(modes[k][n]);
        loudest = Math.max(loudest, sum);
      }
    }
    gain = STRIKE.peak / loudest;
    return grids;
  }

  // The uniform Catmull-Rom spline through the points, as tools/drums.py fitted it and as it is drawn, at per points
  // a segment: an open one repeats its end points.
  function along(points, per = 24) {
    const n = points.length, at = i => points[Math.max(0, Math.min(n - 1, i))], out = [];
    for (let i = 0; i < n - 1; i++) {
      const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      for (let step = 0; step < per; step++) {
        const t = step / per, u = 1 - t;
        const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
        out.push([0, 1].map(d => w[0] * p1[d] + w[1] * c1[d] + w[2] * c2[d] + w[3] * p2[d]));
      }
    }
    out.push(points[n - 1]);
    return out;
  }

  // How far a point lies from a drum's drawn nodal line, in drum units.
  function distanceToLine(index, [x, y]) {
    lines = lines || DATA.drums.map(drum => along(drum.nodal));
    let best = Infinity;
    const line = lines[index];
    for (let i = 0; i < line.length - 1; i++) {
      const [x1, y1] = line[i], dx = line[i + 1][0] - x1, dy = line[i + 1][1] - y1;
      const s = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
      best = Math.min(best, Math.hypot(x - x1 - s * dx, y - y1 - s * dy));
    }
    return best;
  }

  // The ten modes of a drum at a point in drum units, signed: an impulse there gives each its initial velocity. A
  // point within width (in drum units) of the drawn nodal line is on the pencil stroke, and there the second mode is
  // zero exactly. Off the grid every mode is zero.
  function modesAt(index, [x, y], width = 0) {
    const modes = read()[index];
    const u = (x + SIZE / 2) * DATA.grid, v = (y + SIZE / 2) * DATA.grid;
    if (!(u >= 0 && v >= 0 && u <= SIDE - 1 && v <= SIDE - 1)) return modes.map(() => 0);
    const i = Math.min(Math.floor(u), SIDE - 2), j = Math.min(Math.floor(v), SIDE - 2), s = u - i, t = v - j;
    const n = j * SIDE + i;
    const values = modes.map(m => m[n] * (1 - s) * (1 - t) + m[n + 1] * s * (1 - t) + m[n + SIDE] * (1 - s) * t + m[n + SIDE + 1] * s * t);
    if (width > 0 && distanceToLine(index, [x, y]) <= width) values[1] = 0;
    return values;
  }

  // The ten partials' amplitudes, of full scale, for the modes' values at the struck point.
  function partials(values) {
    read();
    return values.map((value, k) => gain * MALLET[k] * Math.abs(value));
  }

  const SVG = 'http://www.w3.org/2000/svg';
  const NUMBER = String(LAMBDA[1]);      // The shared second eigenvalue, to the digits the solver keeps.
  const MOST = 46;                        // The largest scale, in pixels per unit.
  const BREATH = { period: 0.9, decay: 0.75, length: 2.6, steps: 64 };  // The membrane's slowed answer (s).
  const REST = { lookX: -0.45, lookY: 0.15, turnX: -0.1, turnY: 0.05 };  // phy reading the numbers.
  const GLANCE = [{ lookX: -1, lookY: -0.3, turnX: -0.4, turnY: -0.1 },   // phy turning to the drum that sounded.
    { lookX: -0.75, lookY: -0.8, turnX: -0.3, turnY: -0.25 }];
  const make = (name, attributes = {}, parent = null) => {
    const element = document.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (parent) parent.append(element);
    return element;
  };

  // ------------------------------------------------------------ The drawing

  // The uniform Catmull-Rom spline through the points, as cubic Bezier segments, as tools/drums.py fitted it: an open
  // one repeats its end points, a closed one wraps round.
  function spline(points, closed, map) {
    const P = points.map(map), n = P.length;
    const at = i => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
    let d = `M${P[0][0].toFixed(2)} ${P[0][1].toFixed(2)}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
    }
    return closed ? `${d}Z` : d;
  }

  // ------------------------------------------------------------ The piece

  // Draws the piece into a figure, and makes it play. The style guide mounts it on #spare-drums; the tests mount it on
  // a figure of their own, and take it down again with the destroy() it returns.
  function mount(figure) {
    const PF = window.PhyFriends;
    const SEATED = { w: 300, h: 300, x: 150, y: 300 - PF.groundOf('phy'), scale: 1.02, rotate: 0 };
    const still = () => (PF.live ? PF.live.still.matches : matchMedia('(prefers-reduced-motion: reduce)').matches);

    // ------------------------------------------------------------ Sound

    // The same pitches for either drum, at the amplitudes the strike gave them. The AudioContext is made on the first
    // strike, which is always the reader's own gesture, and never before; each drum struck again damps its last note, as
    // a hand on the skin would, so that quick strikes never pile up into anything louder.
    let audio = null, out = null, near = null, resized = null;
    const ringing = new Map();
    function sound(index, amplitudes) {
      if (!audio) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        audio = new Context();
        out = audio.createGain();
        out.gain.value = 1;
        out.connect(audio.destination);
      }
      if (audio.state === 'suspended') audio.resume();
      const now = audio.currentTime, t0 = now + 0.004;
      const last = ringing.get(index);
      if (last) {
        last.gain.cancelScheduledValues(now);
        last.gain.setTargetAtTime(0, now, STRIKE.damp);
      }
      const voice = audio.createGain();
      voice.connect(out);
      ringing.set(index, voice);
      const f1 = STRIKE.second / Math.sqrt(LAMBDA[1] / LAMBDA[0]);
      let end = t0;
      LAMBDA.forEach((lambda, k) => {
        if (!(amplitudes[k] > 0)) return;  // A partial the strike left out, on its nodal line.
        const ratio = lambda / LAMBDA[0], tau = STRIKE.ring / ratio ** 1.5;
        const partial = audio.createOscillator(), level = audio.createGain();
        partial.type = 'sine';
        partial.frequency.value = f1 * Math.sqrt(ratio);
        level.gain.setValueAtTime(0, t0);
        level.gain.linearRampToValueAtTime(amplitudes[k], t0 + STRIKE.attack);
        level.gain.setTargetAtTime(0, t0 + STRIKE.attack, tau);
        partial.connect(level).connect(voice);
        partial.start(t0);
        partial.stop(t0 + STRIKE.attack + 8 * tau);
        end = Math.max(end, t0 + STRIKE.attack + 8 * tau);
      });
      setTimeout(() => { voice.disconnect(); if (ringing.get(index) === voice) ringing.delete(index); }, (end - now) * 1000 + 100);
    }

    // ------------------------------------------------------------ The drawing

    const drums = DATA.drums.map((drum, index) => ({ ...drum, index }));
    const stage = document.createElement('div');
    stage.className = 'stage';
    const marks = make('svg', { class: 'marks', 'aria-hidden': 'true' });
    stage.append(marks);
    figure.setAttribute('aria-label', 'two drums of different shapes, each crossed by one pencil line, with the same number under each, and phy seated at the end');

    for (const drum of drums) {
      const box = drum.box = document.createElement('div');
      box.className = 'drum';
      box.setAttribute('role', 'button');
      box.setAttribute('tabindex', '0');
      box.setAttribute('aria-label', `${drum.index ? 'another drum' : 'a drum'}, ${NUMBER}`);
      drum.lobes = { plus: make('svg', { class: 'lobe', 'aria-hidden': 'true' }), minus: make('svg', { class: 'lobe', 'aria-hidden': 'true' }) };
      drum.lines = make('svg', { class: 'lines', 'aria-hidden': 'true' });
      box.append(drum.lobes.plus, drum.lobes.minus, drum.lines);
      stage.append(box);
      drum.number = make('text', { class: 'num', 'text-anchor': 'middle' }, marks);
      drum.number.textContent = NUMBER;
    }
    const ground = make('path', { class: 'ground', filter: 'url(#graphite)' }, marks);
    const sitter = document.createElement('div');
    sitter.className = 'sitter';
    stage.append(sitter);
    figure.append(stage);

    let built = false, rig = null, rested = 0, wide = 0, base = 0;  // wide: a number's width; base: its baseline.

    // Lays the piece out for the figure's width: the drums as large as fit beside each other, the numbers on a rule
    // under them, and phy at the end of the numbers' line, against the right edge, as a proof's last mark sits.
    function layout() {
      const draw = built;
      const style = getComputedStyle(figure);
      const W = figure.clientWidth, L = parseFloat(style.getPropertyValue('--L')) || 32;
      if (!W) return;
      const narrow = W < 520;
      const font = narrow ? 15 : 18;
      const gap = narrow ? 2 : 3;                         // Units between the two drums.
      const phy = Math.round(L * (narrow ? 1.7 : 2.6));   // phy's box.
      drums.forEach(drum => drum.number.style.fontSize = `${font}px`);
      wide = drums[0].number.getComputedTextLength() || font * 6.4;
      const right = SIZE + gap + SIZE / 2;                // The second drum's center, in units from the left.
      const S = Math.min(MOST, W / (2 * SIZE + gap), (W - phy - wide / 2 - (narrow ? 8 : 16)) / right);
      const top = 4;
      base = Math.ceil((top + SIZE * S + 0.4 * L + 0.7 * font + 1) / L) * L - 1;
      figure.style.setProperty('--rules', Math.round((base + 1) / L));
      if (!draw) return;

      drums.forEach((drum, i) => {
        const left = i * (SIZE + gap) * S;
        Object.assign(drum.box.style, { left: `${left}px`, top: `${top}px`, width: `${SIZE * S}px`, height: `${SIZE * S}px` });
        const map = ([x, y]) => [(x + SIZE / 2) * S, (SIZE / 2 - y) * S];
        const outline = `M${drum.corners.map(map).map(p => p.map(v => v.toFixed(2)).join(' ')).join('L')}Z`;
        // The rim is drawn by hand; the nodal line is the solve's own, so it keeps its exact course, unfiltered.
        drum.lines.innerHTML = `<path class="skin" d="${outline}"/><g filter="url(#graphite)"><path class="rim" d="${outline}"/></g>`
          + `<path class="nodal" d="${spline(drum.nodal, false, map)}"/>`;
        for (const side of ['plus', 'minus']) {
          drum.lobes[side].innerHTML = `<g filter="url(#graphite)">${drum[side].map(([, loops]) =>
            `<path d="${loops.map(loop => spline(loop, true, map)).join('')}"/>`).join('')}</g>`;
        }
        drum.number.setAttribute('x', (left + (SIZE / 2) * S).toFixed(1));
        drum.number.setAttribute('y', base);
      });

      Object.assign(sitter.style, { left: `${W - phy}px`, top: `${base + 1 - phy}px`, width: `${phy}px`, height: `${phy}px` });
      const g0 = W - phy * 1.08, g1 = W - 1;
      ground.setAttribute('d', `M${g0.toFixed(1)} ${base + 0.5}C${(g0 + phy * 0.3).toFixed(1)} ${base - 0.5} ${(g0 + phy * 0.65).toFixed(1)} ${base + 1} ${g1.toFixed(1)} ${base}`);
    }

    // ------------------------------------------------------------ Striking

    // A strike at a point in drum units, or at the drum's KEY for a key; width is half the pencil stroke of the nodal
    // line, in drum units, within which a strike is on the line. The sound and the membrane both follow the modes'
    // signed values there.
    function strike(drum, point, width = 0) {
      const values = modesAt(drum.index, point || KEY[drum.index], point ? width : 0);
      sound(drum.index, partials(values));
      breathe(drum, values[1] / drum.modes[1][0]);
      if (rig) {
        rig.setPose(GLANCE[drum.index]);
        clearTimeout(rested);
        rested = setTimeout(() => rig && rig.setPose(REST), 2200);
      }
    }

    // The second mode, slowed so that it can be seen: displacement ~ depth sin(2 pi t / period) exp(-t / decay), where
    // depth is the mode's value at the struck point as a fraction of its peak. Each side is shaded while it dips, as
    // deeply as the strike excited it, so the two sides take turns, the struck side first, and the nodal line between
    // them stays as it was drawn; a strike on the line leaves the membrane still, as it leaves the partial out.
    function breathe(drum, depth) {
      for (const running of drum.running || []) running.cancel();
      drum.running = [];
      if (!depth || still() || !drum.lobes.plus.animate) return;
      for (const [side, sign] of [['plus', depth], ['minus', -depth]]) {
        const frames = [];
        for (let i = 0; i <= BREATH.steps; i++) {
          const t = (i / BREATH.steps) * BREATH.length;
          const dip = Math.max(0, sign * Math.sin((2 * Math.PI * t) / BREATH.period)) * Math.exp(-t / BREATH.decay);
          frames.push({ opacity: dip.toFixed(3) });
        }
        frames[frames.length - 1].opacity = 0;
        drum.running.push(drum.lobes[side].animate(frames, { duration: BREATH.length * 1000, easing: 'linear' }));
      }
    }

    // A mouse or a pen strikes as it presses, as a stick does; a touch strikes on its tap, the gesture with which a
    // phone lets a page make a sound; a key strikes on Enter or Space, and a screen reader's activation as a click, at
    // the drum's KEY. A pointer's position is taken into drum units, with half the nodal line's drawn stroke.
    for (const drum of drums) {
      let pressed = -Infinity;
      const at = event => {
        const box = drum.box.getBoundingClientRect();
        return [((event.clientX - box.left) / box.width) * SIZE - SIZE / 2, SIZE / 2 - ((event.clientY - box.top) / box.height) * SIZE];
      };
      const half = () => {
        const line = drum.lines.querySelector('.nodal');
        const stroke = line ? parseFloat(getComputedStyle(line).strokeWidth) || 0 : 0;
        return ((stroke / 2) * SIZE) / drum.box.getBoundingClientRect().width;
      };
      drum.box.addEventListener('pointerdown', event => {
        if (event.button !== 0 || event.pointerType === 'touch') return;
        pressed = event.timeStamp;
        strike(drum, at(event), half());
      });
      drum.box.addEventListener('click', event => {
        if (event.timeStamp - pressed < 1500) { pressed = -Infinity; return; }
        strike(drum, event.detail ? at(event) : null, half());
      });
      drum.box.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        if (!event.repeat) strike(drum, null);
      });
    }

    // Nothing is drawn until the piece is near the viewport; then it is laid out again whenever its width changes, and
    // once the face has loaded, since the numbers' width sets the scale.
    function build() {
      if (built) return;
      built = true;
      layout();
      rig = PF.mount(sitter, 'phy', { view: SEATED, bg: 'page', pose: REST });
      rig.svg.setAttribute('aria-hidden', 'true');
      if ('ResizeObserver' in window) {
        let width = figure.clientWidth;
        resized = new ResizeObserver(() => { if (figure.clientWidth !== width) { width = figure.clientWidth; layout(); } });
        resized.observe(figure);
      }
      if (document.fonts) document.fonts.ready.then(layout);
    }
    // The height is set at once, so that the page does not move when the piece is drawn.
    layout();
    if ('IntersectionObserver' in window) {
      near = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) { near.disconnect(); build(); }
      }, { rootMargin: '300px 0px' });
      near.observe(figure);
    } else {
      build();
    }

    // Undoes the mount: the observers, the timer, phy, the membrane's motion, the sound and the drawing.
    function destroy() {
      if (near) near.disconnect();
      if (resized) resized.disconnect();
      clearTimeout(rested);
      if (rig) rig.destroy();
      rig = null;
      for (const drum of drums) for (const running of drum.running || []) running.cancel();
      if (audio && audio.close) audio.close();
      audio = null;
      stage.remove();
    }
    return { destroy };
  }

  window.PhySpares = window.PhySpares || {};
  window.PhySpares.drums = { modesAt, partials, key: index => KEY[index], distanceToLine, mount };

  const figure = document.getElementById('spare-drums');
  if (figure && window.PhyFriends) mount(figure);
})();
