'use strict';
// The visitors' book (pick/a/index.html). One friend lies on the page, alive (lib/fwiends/src/live.js), on a sheet of
// tracing paper snug round it, its ground and its label. The sheet's top left corner is lifted a little, and under it
// the friend's construction shows on the page in blue pencil, in register with the drawing: the construction follows
// the friend's left ear, the part the corner uncovers. Pointing at the corner lifts it further, and a click, a tap,
// Enter or Space holds it up. Each name in the guest list turns the book to that friend, which the address keeps
// (#yuda), so that the browser's back button turns back. A friend coming onto the page glances at its owner's credit,
// and smiles a moment later, as it does whenever the credit is pointed at.
(function () {
  const PF = PhyFriends, CAST = PF.cast, F = PickFront;
  const FIRST = 'yuanyuan';                  // The friend the book opens at, when the address names none.
  const SPREAD = '(min-width: 1180px) and (min-height: 600px)';  // As index.html's spread.
  const SCALE = { spread: 1.55, page: 0.95 };   // The largest scale, in px per head unit.
  const SHEET_PAD = { side: 14, top: 14 };      // Tracing paper beyond the drawing, in head units.
  // The lifted corner: its legs, as a share of the sheet's width (capped in px), and how far the flap has turned
  // over its fold (0 flat on the sheet, 1 flat on the page), at rest and while lifted.
  const CORNER = { share: 0.36, most: { spread: 175, page: 100 }, rest: { k: 0.34, legs: 1 }, lifted: { k: 0.66, legs: 1.32 }, seconds: 0.28 };
  const GUESTS = { gap: 4.5, leastGap: 1 };   // The guest list's gap between columns on a spread, at most and at least, in ems.
  const ARRIVAL_GLANCE_SECONDS = 1.6;        // How long a friend coming onto the page looks at its owner's credit.
  const SWAP_MS = 140;                       // How long the friend going takes to fade.
  const spot = document.getElementById('spot'), guests = document.getElementById('guests');
  const announcer = document.querySelector('.announcer');
  const random = PF.rng(7);

  let current = null, stage = null, sheet = null, lift = { ...CORNER.rest }, liftTarget = CORNER.rest, liftFrame = 0;
  let held = false, hovered = false, layoutKey = '', drawn = null;  // drawn: the friend drawn last.

  F.setUp();
  writeGuests();
  // The book is painted first, its title and every name, and the friend is drawn in the task after that paint, once
  // the face has come, so that drawing it never holds the page up: a face already loaded would otherwise draw it
  // before the first paint. A name chosen before then has already turned the book, and is left as it is.
  requestAnimationFrame(() => setTimeout(() => F.whenFaceArrives(() => {
    if (current === null) show(F.named() || FIRST, { arriving: true });
    addEventListener('hashchange', () => { const key = F.named() || FIRST; if (key !== current) show(key, { arriving: true }); });
    addEventListener('resize', () => { if (keyOfLayout() !== layoutKey) show(current, { arriving: false, swap: false }); });
  })));

  // The guest list: every friend's name, in the cast's order.
  function writeGuests() {
    guests.innerHTML = F.names().map(key => `<li><button type="button" data-friend="${key}">${F.escape(CAST.friend(key).name)}</button></li>`).join('');
    guests.addEventListener('click', event => {
      const button = event.target.closest('button[data-friend]');
      if (!button) return;
      const key = button.dataset.friend;
      if (key === current) return stage && stage.friends[0] && stage.friends[0].hi();
      history.pushState(null, '', `#${F.anchor(key)}`);
      show(key, { arriving: true });
    });
  }

  // What the layout depends on: the width, the spread or the page, and the height of a spread.
  function keyOfLayout() {
    const spread = matchMedia(SPREAD).matches;
    return `${spread}:${innerWidth}:${spread ? Math.floor(innerHeight / F.rule()) : ''}`;
  }

  // Turns the book to the friend: the one there fades out, unless the friends keep still, and this one is laid out.
  function show(key, { arriving, swap = true }) {
    const still = PF.live.still.matches, first = current === null;
    current = key;
    for (const button of guests.querySelectorAll('button')) {
      if (button.dataset.friend === key) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
    if (first || still || !swap) return draw(key, { arriving });
    spot.classList.add('leaving');
    setTimeout(() => {
      if (current !== key) return;
      spot.classList.remove('leaving');
      spot.classList.add('coming');
      draw(key, { arriving });
      requestAnimationFrame(() => requestAnimationFrame(() => spot.classList.remove('coming')));
    }, SWAP_MS);
  }

  // Lays out the sheet, the friend on it and its label, and brings the friend to life. A reader on the sheet keeps
  // their place, though it is drawn anew: on a resize the same control keeps the focus, and with another friend the
  // friend takes it.
  function draw(key, { arriving }) {
    const giveFocusBack = F.keepFocus(spot);
    if (stage) stage.destroy();
    stage = null;
    cancelAnimationFrame(liftFrame);
    layoutKey = keyOfLayout();
    const spread = matchMedia(SPREAD).matches, L = F.rule(), c = CAST.friend(key), parts = F.anatomy(key), body = parts.all;
    const W = spot.clientWidth;
    // The sheet's extent in head units from the eyes, and how far the ground lies below them.
    const hu = { x0: body.x0 - SHEET_PAD.side, x1: body.x1 + SHEET_PAD.side, y0: body.y0 - SHEET_PAD.top, ground: PF.groundOf(key) };
    const margin = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--margin-x')) || 88;
    let S, groundRule, labelLines, H;
    if (spread) {
      // The page is as tall as the window, in whole rules; the friend stands as large as the page allows, its label
      // two rules under it and a rule of air below.
      const rules = Math.max(19, Math.floor(innerHeight / L));
      document.documentElement.style.setProperty('--book-height', `${rules * L}px`);
      writeGuestColumns(rules);
      groundRule = rules - 3;
      labelLines = 2;
      const groundY = groundRule * L - 1;
      S = Math.min(SCALE.spread, (groundY - 1.5 * L) / (hu.ground - hu.y0), (W - margin - 56) / (hu.x1 - hu.x0));
      H = rules * L;
    } else {
      // The sheet starts a rule down the spot; the friend stands on the first rule its drawing clears.
      document.documentElement.style.removeProperty('--book-height');
      labelLines = 3;
      S = Math.min(SCALE.page, (Math.min(W, 560) - 40) / (hu.x1 - hu.x0));
      groundRule = Math.ceil((L + 6 + (hu.ground - hu.y0) * S) / L);
      H = (groundRule + labelLines + 1) * L;
      spot.style.setProperty('--spot-height', `${H}px`);
    }
    const groundY = groundRule * L - 1;
    // The friend's eyes: the sheet centred in the space right of the margin line on a spread, or on the page.
    const left = spread ? margin + 28 : 0, right = spread ? W - 28 : W;
    const OX = (left + right) / 2 - (hu.x0 + hu.x1) / 2 * S, OY = groundY - hu.ground * S;
    const labelBottom = groundY + 1 + labelLines * L;
    sheet = { x0: OX + hu.x0 * S, x1: OX + hu.x1 * S, y0: OY + hu.y0 * S, y1: labelBottom + (spread ? 14 : 8), W, H, OX, OY, S, spread };
    const legsMost = Math.min(CORNER.most[spread ? 'spread' : 'page'], CORNER.share * (sheet.x1 - sheet.x0));
    sheet.legs = legsMost;
    spot.style.setProperty('--ox', `${OX}px`);

    // The layers, from the page up: the construction under the corner, the sheet lying flat with the friend and its
    // ground, the flap turned over its fold, the flap's edges, the corner's button, and the label.
    const view = { w: W, h: H, x: OX, y: OY, scale: S };
    const gw = Math.max(280, body.x1 - body.x0 + 40) * S, gx = OX + (body.x0 + body.x1) / 2 * S - gw / 2;
    const box = 270 * S;
    const small = spread
      ? `<span class="small"><span class="species">${F.escape(c.species)}</span> &middot; <span class="credit">${F.creditHTML(key)}</span></span>`
      : `<span class="small species">${F.escape(c.species)}</span><span class="small credit">${F.creditHTML(key)}</span>`;
    spot.innerHTML =
      `<div class="layer construction"><svg width="${W}" height="${H}" aria-hidden="true"><g transform="translate(${OX} ${OY}) scale(${S})">` +
        `<g class="follow">${PF.workings.construction(key)}</g></g></svg></div>` +
      `<div class="layer flat">` +
        `<div class="tint" style="left:${sheet.x0}px;top:${sheet.y0}px;width:${sheet.x1 - sheet.x0}px;height:${sheet.y1 - sheet.y0}px"></div>` +
        `<div class="ground-host" style="position:absolute;left:${gx}px;top:${groundY - 6.5}px;width:${gw}px;height:12px">${F.groundSVG(random)}</div>` +
        `<div class="rig" role="button" tabindex="0" aria-label="say hi to ${F.escape(c.name)}" aria-describedby="looks"` +
          ` style="left:${OX - box / 2}px;top:${groundY - box}px;width:${box}px;height:${box}px"></div>` +
        `<p id="looks" hidden>a ${F.escape(c.species)}</p>` +
      `</div>` +
      `<div class="layer flap"><div class="ghost" style="left:0;top:0">${PF.render(key, { bg: 'page', view, uid: 'ghost' })}</div>` +
        `<div class="tint" style="left:0;top:0;width:${W}px;height:${H}px"></div></div>` +
      `<svg class="layer edges" width="${W}" height="${H}" aria-hidden="true"><path class="free"/><path class="fold"/><path class="focus"/></svg>` +
      `<button type="button" class="corner" aria-pressed="false" aria-label="lift the corner of ${F.escape(c.name)}'s sheet"></button>` +
      `<p class="label" style="top:${groundY + 1}px;--name-size:${spread ? 34 : 28}px;--small-size:${spread ? 16 : 15}px;margin:0">` +
        `<span class="name">${key === CAST.host ? `<span class="host">${F.escape(c.name)}</span>` : F.escape(c.name)}</span>${small}</p>`;
    spot.querySelector('.ground-host .ground').style.cssText = 'position:absolute;left:0;top:0;width:100%';

    // The friend, alive.
    stage = PF.live.stage({ root: spot, margin: L, announcer, doze: undefined, afterPose: follow });
    const friend = stage.add(spot.querySelector('.rig'), key, { label: c.name, bg: 'page' });
    const rig = friend.rig, drawing = rig.svg.querySelector('[id$="-drawing"]'), ear = rig.svg.querySelector('[data-pf="earL"]');
    const restEar = drawing && ear ? relative(drawing, ear) : null;
    const follower = spot.querySelector('.construction .follow');
    // The construction follows the left ear: its move from rest, in head space, is the drawing's own.
    function follow(f) {
      if (f !== friend || !restEar) return;
      const now = relative(drawing, ear).multiply(restEar.inverse());
      follower.setAttribute('transform', `matrix(${[now.a, now.b, now.c, now.d, now.e, now.f].map(v => v.toFixed(4)).join(' ')})`);
    }
    const glance = F.attend(friend, spot.querySelector('.label .credit'));
    stage.start();
    giveFocusBack(spot.querySelector('.rig'), key === drawn);
    drawn = key;
    if (arriving) glance(ARRIVAL_GLANCE_SECONDS);

    // The corner.
    const corner = spot.querySelector('.corner');
    hovered = false;
    corner.setAttribute('aria-pressed', String(held));
    corner.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') { hovered = true; liftTo(); } });
    corner.addEventListener('pointerleave', () => { hovered = false; liftTo(); });
    corner.addEventListener('click', () => { held = !held; corner.setAttribute('aria-pressed', String(held)); liftTo(); });
    lift = held ? { ...CORNER.lifted } : { ...CORNER.rest };
    liftTarget = lift;
    placeCorner();
  }

  // The transform from the drawing's space to the part's, as an SVGMatrix.
  function relative(drawing, part) {
    return drawing.getCTM().inverse().multiply(part.getCTM());
  }

  // On a spread, as many columns of names as the page's height needs, each as many rules long as it allows.
  function writeGuestColumns(rules) {
    const room = Math.max(5, rules - 9 - 1), count = F.names().length;
    const cols = Math.ceil(count / room), rows = Math.ceil(count / cols);
    guests.style.setProperty('--rows', rows);
    guests.style.setProperty('--cols', cols);
    // The columns fitted to the page: the gap between them narrows as far as GUESTS.leastGap, and past that the hand
    // grows smaller, gap and all, so that the widest name of each column still fits beside the others.
    guests.style.removeProperty('--guest-gap');
    guests.style.removeProperty('--guest-size');
    const style = getComputedStyle(guests), size = parseFloat(style.fontSize);
    const across = guests.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const widths = [...guests.querySelectorAll('button')].map(button => button.getBoundingClientRect().width);
    let names = 0;
    for (let col = 0; col < cols; col++) names += Math.max(0, ...widths.slice(col * rows, (col + 1) * rows));
    const gaps = cols - 1, least = GUESTS.leastGap * size;
    if (names + gaps * least > across) {
      const shrink = across / (names + gaps * least);
      guests.style.setProperty('--guest-size', `${size * shrink}px`);
      guests.style.setProperty('--guest-gap', `${GUESTS.leastGap}em`);
    } else if (gaps) {
      guests.style.setProperty('--guest-gap', `${Math.min(GUESTS.gap * size, (across - names) / gaps)}px`);
    }
  }

  // Eases the corner toward lifted (pointed at, or held) or at rest; at once while the friends keep still.
  function liftTo() {
    liftTarget = held || hovered ? CORNER.lifted : CORNER.rest;
    cancelAnimationFrame(liftFrame);
    if (PF.live.still.matches) {
      lift = { ...liftTarget };
      placeCorner();
      return;
    }
    const from = { ...lift }, start = performance.now();
    const step = time => {
      const u = Math.min(1, (time - start) / (CORNER.seconds * 1000)), e = u * u * (3 - 2 * u);
      lift = { k: from.k + (liftTarget.k - from.k) * e, legs: from.legs + (liftTarget.legs - from.legs) * e };
      placeCorner();
      if (u < 1) liftFrame = requestAnimationFrame(step);
    };
    liftFrame = requestAnimationFrame(step);
  }

  // Places the lifted corner: the triangle the flap leaves uncovered, the flap turned part way over its fold, and its
  // edges, each a faint single line that bows a little, as a lifted corner curls.
  function placeCorner() {
    if (!sheet) return;
    const legs = sheet.legs * lift.legs;
    const C = [sheet.x0, sheet.y0], P1 = [sheet.x0 + legs, sheet.y0], P2 = [sheet.x0, sheet.y0 + legs];
    const M = [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2], flat = [P1[0], P2[1]];
    const apex = [M[0] + lift.k * (flat[0] - M[0]), M[1] + lift.k * (flat[1] - M[1])];
    const poly = points => `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
    const BIG = 1e4, tri = poly([C, P1, P2]);
    spot.querySelector('.construction').style.clipPath = tri;
    spot.querySelector('.corner').style.clipPath = tri;
    spot.querySelector('.flat').style.clipPath = poly([[P1[0], -BIG], [BIG, -BIG], [BIG, BIG], [-BIG, BIG], [-BIG, P2[1]], P2, P1]);
    const flap = spot.querySelector('.flap');
    flap.style.transformOrigin = '0 0';
    flap.style.transform = affine([C, P1, P2], [apex, P1, P2]);
    flap.style.clipPath = tri;
    const bow = (a, b) => [(a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.06, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.06];
    const pt = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    spot.querySelector('.edges .free').setAttribute('d', `M${pt(P1)} Q${pt(bow(P1, apex))} ${pt(apex)} Q${pt(bow(apex, P2))} ${pt(P2)}`);
    spot.querySelector('.edges .fold').setAttribute('d', `M${pt(P1)} L${pt(P2)}`);
    spot.querySelector('.edges .focus').setAttribute('d', `M${pt(C)} L${pt(P1)} L${pt(P2)} Z`);
  }

  // The CSS matrix taking the points a to the points b.
  function affine([[x1, y1], [x2, y2], [x3, y3]], [[u1, v1], [u2, v2], [u3, v3]]) {
    const det = x1 * (y2 - y3) - y1 * (x2 - x3) + (x2 * y3 - x3 * y2);
    const solve = (r1, r2, r3) => [
      (r1 * (y2 - y3) - y1 * (r2 - r3) + (r2 * y3 - r3 * y2)) / det,
      (x1 * (r2 - r3) - r1 * (x2 - x3) + (x2 * r3 - x3 * r2)) / det,
      (x1 * (y2 * r3 - y3 * r2) - y1 * (x2 * r3 - x3 * r2) + r1 * (x2 * y3 - x3 * y2)) / det];
    const [a, c, e] = solve(u1, u2, u3), [b, d, f] = solve(v1, v2, v3);
    return `matrix(${[a, b, c, d, e, f].map(v => v.toFixed(5)).join(',')})`;
  }
})();
