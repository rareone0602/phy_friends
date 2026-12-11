// Spare 13, the tail: phy seated on a ground line, alive, with a tail the reader may take hold of and straighten by
// dragging it (or with the arrow keys, its focus being a slider). A short press on the tail leaves one crumb of the
// reader's own on it, kept in the tail's own coordinates: it is drawn by the factory as one of phy's extras on the
// tail, so the same map that bends the tail's markings (PhyFriends.shapes.tailBend) carries it, and it never slips.
// Let go, the tail rests a moment and phy curls it home; under reduced motion it stays where it was left.
(function () {
  'use strict';

  const figure = document.getElementById('spare-tail');
  const PF = window.PhyFriends;
  if (!figure || !PF || !PF.live || !PF.shapes || !PF.shapes.tailBend || !('IntersectionObserver' in window)) return;

  const base = PF.get('phy');
  if (!base.tail || typeof base.tail.bend !== 'number') return;
  const HOME = base.tail.bend;          // phy's own curl (degrees): the bend phy's spec draws.
  const STRAIGHT = 0;                   // A bend of 0 is a straight tail (the factory reads bend: 0 as set).
  const TOWARD = Math.sign(STRAIGHT - HOME) || 1;  // The way the bend goes as the tail straightens.
  const LEAST = Math.min(HOME, STRAIGHT), MOST = Math.max(HOME, STRAIGHT);
  const GIVE = 6;                       // How far (degrees) the tail uncurls while the pointer or the focus is on it.
  const STEP = 10, PAGE = 30;           // A key's step and a page key's step, in degrees.
  const WAIT = 1.6;                     // Seconds the tail stays where it was let go before phy curls it home.
  const SPRING = 2.8;                   // The rate (1/s) of the critically damped return, which never swings past.
  const SETTLED = 0.25;                 // How near home (degrees, and degrees a second) the return ends.
  const SLOP = 6;                       // How far (px) a press may wander and still be a press rather than a drag.
  const PRESS = 0.5;                    // How long (s) a press may last and still leave a crumb.
  const LEVER = 0.4;                    // The least fraction of the tail's length at which a drag takes hold.
  const NEAR = 1.3;                     // How far past its edge (in half-widths) the pointer stays over the tail.
  // The reader's crumb: a small hexagon, as phy's own crumbs are polygons, in two of phy's own colors (its palette's
  // roles): the near-black of its open mouth, and on the dark base the white of its tail's tip.
  const CRUMB = { r: 6.5, sides: 6, dark: 'ink', pale: 'chest' };
  const SAMPLES = 240;                  // Steps along the tail in which the inverse of the bend looks for its root.

  // The tail as the factory fills it in (tailFor): a tail that sets bend has no curl unless it sets one.
  const tailAt = bend => ({ curl: 0, ...base.tail, bend });
  const clamp = bend => Math.min(MOST, Math.max(LEAST, bend));
  const still = () => PF.live.still.matches;

  let built = false;
  const near = new IntersectionObserver(entries => {
    if (built || !entries.some(entry => entry.isIntersecting)) return;
    built = true;
    near.disconnect();
    build();
  }, { rootMargin: '300px 0px' });
  near.observe(figure);

  function build() {
    figure.innerHTML = '<div class="tail-sheet"><div class="tail-ground" aria-hidden="true"></div>' +
      '<div class="tail-sitter" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100"></div></div>';
    const sitter = figure.querySelector('.tail-sitter');
    const stage = PF.live.stage({ root: figure, doze: 0 });
    const friend = stage.add(sitter, 'phy', { label: 'phy', bg: 'page', interactive: false });
    const rig = friend.rig, svg = rig.svg, uid = svg.getAttribute('data-pf-uid');
    const part = rig.parts.tail, clip = svg.querySelector(`clipPath[id="${uid}-tail"] > path`);
    if (!part || !clip) return;
    stage.start();

    // The tail's state: its bend now and as last drawn, the reader's crumb (a polygon [x, y, r, sides, turn] in the
    // straight tail's coordinates, and its color; or null), whether the pointer or the focus is on it, a drag under
    // way, and the return home (a spring under way, or the wait before it).
    let bend = HOME, drawn = HOME, crumb = null, drawnCrumb = null, over = false, focused = false;
    let drag = null, frame = 0, ret = null, wait = 0, look = 0, visible = true;
    const placer = PF.rng(PF.hash('phy/reader crumb'));

    // The tail drawn by the factory from a copy of a spec (a new object each time, since the factory works a spec's
    // tail out once for each object) at a bend, with a crumb: the markup inside the tail's group and the outline of
    // its clip, in the tail's own space, or null.
    function tailOf(spec, at, extra) {
      const mark = extra && { feature: 'crumbs', on: 'tail', clip: true, fill: extra.fill, polys: [extra.poly] };
      const extras = mark ? [...spec.extras, mark] : spec.extras;
      const html = PF.render({ ...spec, tail: tailAt(at), extras }, { view: rig.view, bg: 'page', injectStyle: false, uid });
      const inner = contents(html, 'data-pf="tail"'), d = outline(html, `id="${uid}-tail"`);
      return inner === null || d === null ? null : { inner, d };
    }
    // phy with all but the tail and its markings left out draws the same tail in a third of the time (0.6 ms rather
    // than 1.8 on a desktop, and 4.9 rather than 13.5 with the processor slowed six times, as a cheap phone's is), so
    // the tail is drawn from that wherever, checked here once, it is the same; a change to the factory that made the
    // two differ falls back to phy whole.
    const bare = { ...base, extras: base.extras.filter(extra => extra.on === 'tail'), ears: false, hair: false, face: false,
      eyes: false, mouth: false, blush: false, stand: false };
    const whole = tailOf(base, HOME, null), slim = tailOf(bare, HOME, null);
    const source = whole && slim && whole.inner === slim.inner && whole.d === slim.d ? bare : base;

    // Draws the tail at its bend, with the reader's crumb on it, in place of the live drawing's tail and its clip,
    // under the same ids. The live friend breathes and looks about meanwhile, since what a pose moves is the tail's
    // place on the body, not its shape.
    function draw() {
      if (bend === drawn && crumb === drawnCrumb) return;
      const tail = tailOf(source, bend, crumb);
      if (!tail) return;
      part.innerHTML = tail.inner;
      clip.setAttribute('d', tail.d);
      drawn = bend;
      drawnCrumb = crumb;
    }
    function redraw() {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; draw(); });
    }
    // Tells a screen reader how straight the tail is, once it is where the reader put it, and whether a crumb is on it.
    function say() {
      const n = Math.round((100 * (bend - HOME)) / (STRAIGHT - HOME));
      sitter.setAttribute('aria-valuenow', String(n));
      sitter.setAttribute('aria-valuetext', n <= 0 ? 'curled' : n >= 100 ? 'straight' : `${n}% straight`);
      sitter.setAttribute('aria-label', crumb ? 'phy\'s tail, with a crumb on it' : 'phy\'s tail');
    }
    say();

    // ---- Where a point on the screen is on the tail

    // The matrix from the tail's own space (the bent tail, before its place on the body) to the window's: the
    // camera, the body's breath and the tail's place and wag, as drawn this frame.
    const matrix = () => part.getScreenCTM();
    const apply = (m, x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
    function unapply(m, X, Y) {
      const det = m.a * m.d - m.b * m.c, x = X - m.e, y = Y - m.f;
      return [(m.d * x - m.c * y) / det, (m.a * y - m.b * x) / det];
    }
    // The point of the straight tail that the bend carries to (X, Y), with how far out it lies in half-widths
    // (reach), or null. At each height along the tail the bend is affine across it (bent(x, y) = A + x B), so the
    // point lies where X - A is parallel to B: a root of their cross product, found by bisection, of which the one
    // nearest the tail's middle is taken. The map inverted is the renderer's own, so a crumb lands under the finger.
    function unbend(X, Y) {
      const bent = PF.shapes.tailBend(tailAt(bend)), L = base.tail.length, U = 1.2;
      const across = u => {
        const [ax, ay] = bent(0, -u * L), [bx, by] = bent(1, -u * L), vx = bx - ax, vy = by - ay;
        return { ax, ay, vx, vy, f: (X - ax) * vy - (Y - ay) * vx };
      };
      let best = null, u0 = 0, f0 = across(0).f;
      for (let i = 1; i <= SAMPLES; i++) {
        const u1 = (U * i) / SAMPLES, f1 = across(u1).f;
        if (f0 === 0 || f0 * f1 < 0) {
          let lo = u0, hi = u1, flo = f0;
          for (let k = 0; k < 40; k++) {
            const mid = (lo + hi) / 2, fm = across(mid).f;
            if (flo * fm <= 0) hi = mid;
            else { lo = mid; flo = fm; }
          }
          const u = (lo + hi) / 2, { ax, ay, vx, vy } = across(u);
          const x = ((X - ax) * vx + (Y - ay) * vy) / (vx * vx + vy * vy);
          const reach = Math.abs(x) / Math.max(1e-6, halfWidth(u));
          if (!best || reach < best.reach) best = { x, y: -u * L, reach };
        }
        u0 = u1;
        f0 = f1;
      }
      return best;
    }
    // Half the straight tail's width at a fraction u of its length: it is an ellipse standing on its base.
    const halfWidth = u => (base.tail.width / 2) * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2));
    const onTail = event => event.target instanceof Element && event.target.closest('[data-pf="tail"]') === part;
    // Where a point of the straight tail is drawn now, on the screen.
    function screenOf(point) {
      const [x, y] = PF.shapes.tailBend(tailAt(bend))(point[0], point[1]);
      return apply(matrix(), x, y);
    }

    // ---- Taking hold

    // The bend at which the handle (a point of the straight tail) comes nearest to (X, Y) on the screen, found by
    // walking downhill from the bend the tail has, in ever smaller steps, so that it follows the hand without
    // jumping from one shape to another.
    function fit(handle, X, Y) {
      const m = matrix();
      const gap = at => {
        const [x, y] = PF.shapes.tailBend(tailAt(at))(handle[0], handle[1]), [sx, sy] = apply(m, x, y);
        return (sx - X) ** 2 + (sy - Y) ** 2;
      };
      let at = bend, d = gap(at);
      for (const step of [4, 1, 0.25, 0.0625]) {
        for (let n = 0; n < 200; n++) {
          const up = clamp(at + step), down = clamp(at - step), du = gap(up), dd = gap(down);
          if (du < d && du <= dd) { at = up; d = du; } else if (dd < d) { at = down; d = dd; } else break;
        }
      }
      return at;
    }

    sitter.addEventListener('pointerdown', event => {
      if (drag || (event.pointerType === 'mouse' && event.button !== 0) || !onTail(event)) return;
      const [X, Y] = unapply(matrix(), event.clientX, event.clientY), hold = unbend(X, Y);
      if (!hold) return;
      event.preventDefault();
      stop();
      // A hold near the base moves little as the tail bends, so a drag takes hold a little further out along the
      // tail, and moves that point as far as the hand moves.
      const handle = [hold.x, Math.min(hold.y, -LEVER * base.tail.length)], [hx, hy] = screenOf(handle);
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, at: event.timeStamp, hold, handle, hx, hy, moved: false };
      sitter.setPointerCapture(event.pointerId);
      watch(() => screenOf(handle));
    });
    // A finger on the tail holds it rather than scrolling the page: touch-action cannot be given to a part of a
    // drawing, and the rest of phy should still scroll the page.
    sitter.addEventListener('touchstart', event => { if (onTail(event)) event.preventDefault(); }, { passive: false });
    sitter.addEventListener('pointermove', event => {
      if (!drag) {
        if (event.pointerType !== 'touch') hover(event);
        return;
      }
      if (event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < SLOP) return;
      if (!drag.moved) figure.classList.add('held');
      drag.moved = true;
      bend = fit(drag.handle, drag.hx + dx, drag.hy + dy);
      redraw();
    });
    function release(event) {
      if (!drag || event.pointerId !== drag.id) return;
      const { hold, handle, moved, at } = drag;
      const pressed = event.type === 'pointerup' && !moved && (event.timeStamp - at) / 1000 <= PRESS;
      drag = null;
      figure.classList.remove('held');
      if (pressed) place([hold.x, hold.y]);
      // phy looks a moment longer at the crumb just left, or at the part of the tail let go.
      const point = pressed ? [hold.x, hold.y] : handle;
      watch(() => screenOf(point), pressed ? 1.4 : 0.8);
      say();
      rest();
    }
    sitter.addEventListener('pointerup', release);
    sitter.addEventListener('pointercancel', release);
    sitter.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch' && over && !drag) { over = false; rest(); }
    });
    sitter.addEventListener('focus', () => { focused = sitter.matches(':focus-visible'); rest(); });
    sitter.addEventListener('blur', () => { focused = false; rest(); });

    // The pointer comes over the tail where the drawing shows it, and leaves it only once well clear of its edge,
    // so that the tail giving under the pointer never takes it off and on again.
    function hover(event) {
      let now = onTail(event);
      if (!now && over) {
        const [X, Y] = unapply(matrix(), event.clientX, event.clientY), at = unbend(X, Y);
        now = !!at && at.reach <= NEAR && at.y <= 0 && at.y >= -1.1 * base.tail.length;
      }
      if (now !== over) { over = now; rest(); }
    }

    // The reader's crumb, at a point of the straight tail; a new one moves it. Its turn is the point's own, so that
    // the same press leaves the same crumb. It takes phy's own way with markings: dark on the cream, and pale on the
    // dark cookie base, as phy's cream chip is.
    function place([x, y]) {
      const turn = ((Math.round(x * 7 + y * 3) % 60) + 60) % 60;
      const poly = [Math.round(x * 100) / 100, Math.round(y * 100) / 100, CRUMB.r, CRUMB.sides, turn];
      crumb = { poly, fill: onBase(x, y) ? CRUMB.pale : CRUMB.dark };
      draw();
    }
    // Whether a point of the straight tail lies on its dark base, an ellipse in the same coordinates.
    const cookie = base.extras.find(extra => extra.on === 'tail' && extra.feature === 'tailBase' && 'rx' in extra);
    function onBase(x, y) {
      if (!cookie) return false;
      const a = (-(cookie.rot || 0) * Math.PI) / 180, dx = x - (cookie.cx || 0), dy = y - (cookie.cy || 0);
      const qx = dx * Math.cos(a) - dy * Math.sin(a), qy = dx * Math.sin(a) + dy * Math.cos(a);
      return (qx / cookie.rx) ** 2 + (qy / cookie.ry) ** 2 <= 1;
    }

    // Keys: the arrows straighten and curl the tail by a step, the page keys by more, End straightens it and Home
    // curls it; Enter or Space leaves the crumb somewhere on it.
    sitter.addEventListener('keydown', event => {
      const moves = { ArrowRight: STEP, ArrowUp: STEP, ArrowLeft: -STEP, ArrowDown: -STEP, PageUp: PAGE, PageDown: -PAGE };
      let next;
      if (event.key in moves) next = bend + TOWARD * moves[event.key];
      else if (event.key === 'Home') next = HOME;
      else if (event.key === 'End') next = STRAIGHT;
      else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (event.repeat) return;
        const u = 0.3 + 0.55 * placer();
        place([(placer() * 2 - 1) * 0.6 * halfWidth(u), -u * base.tail.length]);
        say();
        return;
      } else return;
      event.preventDefault();
      stop();
      bend = clamp(next);
      draw();
      say();
      rest();
    });

    // ---- Letting go

    // Where the tail rests when nobody holds it: phy's own curl, given a little while the pointer or the focus is on
    // it, as a part that can be moved gives under the hand.
    const home = () => HOME + TOWARD * (over || focused ? GIVE : 0);
    // Stops the return home, and the wait before it, where they have got to.
    function stop() {
      clearTimeout(wait);
      wait = 0;
      if (ret) cancelAnimationFrame(ret.frame);
      ret = null;
    }
    // The tail goes home: at once if only the pointer or the focus came or went, after WAIT if the reader moved it.
    // It goes on a critically damped spring, from rest, so that it eases out and in and never swings past; a change
    // of home on the way starts a new spring from where the tail is and as fast as it goes. Kept still, the tail stays
    // where it was left, and nothing gives under the pointer.
    function rest() {
      if (drag || still()) return;
      if (ret) {
        const now = performance.now(), { x, v } = spring(ret, (now - ret.from) / 1000);
        cancelAnimationFrame(ret.frame);
        ret = { x, v, to: home(), from: now, frame: requestAnimationFrame(step) };
        return;
      }
      if (wait) return;
      const away = Math.abs(bend - home());
      if (away < 0.05) return;
      wait = setTimeout(() => {
        wait = 0;
        if (drag || still()) return;
        ret = { x: bend, v: 0, to: home(), from: performance.now(), frame: requestAnimationFrame(step) };
      }, away > GIVE + 0.5 ? WAIT * 1000 : 0);
    }
    // The spring's place and speed t seconds after it set off from x at speed v toward `to`.
    function spring({ x, v, to }, t) {
      const w = SPRING, e = Math.exp(-w * t), c = x - to, k = v + w * c;
      return { x: to + (c + k * t) * e, v: (v - k * w * t) * e };
    }
    // A frame of the return; off-screen, or once the reader asks for stillness, it ends where it was going.
    function step(now) {
      if (!ret) return;
      const { x, v } = spring(ret, (now - ret.from) / 1000);
      const done = !visible || still() || (Math.abs(x - ret.to) < SETTLED && Math.abs(v) < SETTLED);
      bend = done ? ret.to : x;
      draw();
      if (done) {
        ret = null;
        say();
      } else ret.frame = requestAnimationFrame(step);
    }

    // phy looks at where(), a point on the screen, for `lasting` seconds, or for as long as nothing else is watched.
    function watch(where, lasting = Infinity) {
      clearTimeout(look);
      friend.watch = () => { const [x, y] = where(); return { x, y }; };
      if (lasting !== Infinity) look = setTimeout(() => { friend.watch = null; }, lasting * 1000);
    }

    // Nothing moves off-screen: a return under way when the piece leaves the window ends at once.
    new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      if (!visible && ret) step(performance.now());
    }).observe(figure);
  }

  // The markup inside the element whose start tag carries `marker`, found by counting the groups opened and closed
  // after it (the factory writes no other element whose name begins with g and ends there), or null.
  function contents(html, marker) {
    const at = html.indexOf(marker);
    if (at < 0) return null;
    const start = html.indexOf('>', at) + 1, tags = /<(\/?)g\b[^>]*?(\/?)>/g;
    tags.lastIndex = start;
    let depth = 1;
    for (let m = tags.exec(html); m; m = tags.exec(html)) {
      if (m[2]) continue;
      depth += m[1] ? -1 : 1;
      if (depth === 0) return html.slice(start, m.index);
    }
    return null;
  }
  // The outline of the clip whose start tag carries `marker`, or null.
  function outline(html, marker) {
    const at = html.indexOf(marker);
    if (at < 0) return null;
    const found = /<path d="([^"]*)"/.exec(html.slice(at, at + 20000));
    return found ? found[1] : null;
  }
})();
