'use strict';
// From brim to brim (pick/b/index.html). One friend stands on the page, alive (lib/fwiends/src/live.js), with its
// label, and beside it two close-ups cut round from two other friends' drawings, each a link to that friend. Each
// close-up rhymes with the friend on the page: the upper shows a friend's crown (its hat, mop or ears) and stands
// level with this friend's crown, the lower shows another friend's eyes and stands level with this one's eyes. They
// are of the friends twelve and two places on in the cast's order, so that following the eyes alone visits every
// friend. The address keeps the friend on the page (#yuda), so the browser's back button goes back.
(function () {
  const PF = PhyFriends, CAST = PF.cast, F = PickFront;
  const FIRST = 'brian';                     // The friend the page opens with, when the address names none.
  const WIDE = '(min-width: 900px) and (min-height: 560px)';
  const ONWARD = [{ step: 12, rhyme: 'crown' }, { step: 2, rhyme: 'eyes' }];
  const SCALE = { wide: 1.3, phone: 0.8 };   // The largest scale, in px per head unit.
  const CROP = { wide: 46, phone: 30 };      // A close-up's radius, in px.
  const CLEAR = 16;                          // Px between a close-up and the letters of its name, which are about 13px tall.
  const ARRIVAL_GLANCE_SECONDS = 1.6;        // How long a friend coming onto the page looks at its owner's credit.
  const SWAP_MS = 140;                       // How long the friend going takes to fade.
  const solo = document.getElementById('solo'), header = document.querySelector('body > header');
  const closeUps = document.getElementById('close-ups'), announcer = document.querySelector('.announcer');
  const random = PF.rng(21);

  // The friend shown, the friend drawn last, its stage, the layout it was drawn for, and the friend whose close-ups the
  // footer credits.
  let current = null, drawn = null, stage = null, layoutKey = '', closeUpsFor = null;

  F.setUp();
  F.whenFaceArrives(() => {
    show(F.named() || FIRST, { arriving: true, swap: false });
    addEventListener('hashchange', () => { const key = F.named() || FIRST; if (key !== current) show(key, { arriving: true }); });
    addEventListener('resize', () => { if (keyOfLayout() !== layoutKey) show(current, { arriving: false, swap: false }); });
  });

  function keyOfLayout() {
    const wide = matchMedia(WIDE).matches;
    return `${wide}:${innerWidth}:${wide ? Math.floor(innerHeight / F.rule()) : ''}`;
  }

  // The friends whose close-ups stand beside the friend: two and twelve places on in the cast's order.
  function onwardOf(key) {
    const all = F.names(), i = all.indexOf(key);
    return ONWARD.map(({ step, rhyme }) => ({ of: all[(i + step) % all.length], rhyme }));
  }

  // Where a rhyme falls on a friend, in head units from its eyes: the middle of its crown (its hat or mop, or its ears
  // where it has neither) or of its eyes, and how far round it a close-up reaches.
  function rhymeOn(key, rhyme) {
    const parts = F.anatomy(key);
    if (rhyme === 'eyes') {
      const e = union(parts.eyeL, parts.eyeR) || parts.eyes || { x0: -40, y0: -14, x1: 40, y1: 14 };
      return { x: (e.x0 + e.x1) / 2, y: (e.y0 + e.y1) / 2 + 3, span: clamp((e.x1 - e.x0) / 2 * 1.25, 36, 52) };
    }
    const crown = parts.hair && parts.hair.y1 - parts.hair.y0 > 12 ? parts.hair : union(parts.earL, parts.earR) || parts.all;
    const top = Math.max(crown.y0, parts.all.y0);
    return { x: (crown.x0 + crown.x1) / 2, y: top + Math.min(34, (crown.y1 - top) * 0.45), span: clamp((crown.x1 - crown.x0) / 2 * 0.62, 28, 58) };
  }

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const union = (a, b) => (a && b ? { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) } : a || b);

  // Shows the friend, the one there fading out first unless the friends keep still.
  function show(key, { arriving, swap = true }) {
    const first = current === null;
    current = key;
    if (first || !swap || PF.live.still.matches) return draw(key, { arriving });
    solo.classList.add('leaving');
    setTimeout(() => {
      if (current !== key) return;
      solo.classList.remove('leaving');
      solo.classList.add('coming');
      draw(key, { arriving });
      requestAnimationFrame(() => requestAnimationFrame(() => solo.classList.remove('coming')));
    }, SWAP_MS);
  }

  // Lays out the first screen: the friend, its ground and label, and the two close-ups; then brings the friend to life.
  // A reader on the first screen keeps their place, though it is drawn anew: one who came by a close-up goes on from
  // the friend that took its place, and on a resize the same control keeps the focus.
  function draw(key, { arriving }) {
    const giveFocusBack = F.keepFocus(solo);
    if (stage) stage.destroy();
    stage = null;
    layoutKey = keyOfLayout();
    const wide = matchMedia(WIDE).matches, L = F.rule(), W = document.documentElement.clientWidth;
    const c = CAST.friend(key), body = F.anatomy(key).all, ground = PF.groundOf(key);
    const columnLeft = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--column-left')) || 116;
    const top = header.offsetTop + header.offsetHeight + L + 6;  // Under the controls' rule.
    const R = CROP[wide ? 'wide' : 'phone'], onward = onwardOf(key);
    let S, groundRule, OX, screen;
    if (wide) {
      const rules = Math.max(18, Math.floor(innerHeight / L));
      groundRule = rules - 4;
      const groundY = groundRule * L - 1, margin = 2 * R + 150;  // The close-ups' margin: a crop and its name.
      // As large as the height allows, and narrow enough to leave the margin beside it for the close-ups and their
      // names. It stands under the header, unless standing beside it, its ears reaching up past the title's rule as a
      // portrait beside a title does, makes it markedly larger.
      const fit = (from, left) => {
        const s = Math.min(SCALE.wide, (groundY - from) / (ground - body.y0), (W - left - 40 - margin) / (body.x1 - body.x0 + 60));
        const ox = Math.max(left - body.x0 * s, Math.min(0.42 * W, W - 40 - margin - body.x1 * s));
        return { s, ox, fits: ox + body.x1 * s + margin <= W - 40 };
      };
      const beside = fit(1.5 * L, headerRight() + 32), under = fit(top, columnLeft + 20);
      ({ s: S, ox: OX } = beside.fits && beside.s >= 1.12 * under.s ? beside : under);
      screen = rules * L;
    } else {
      S = Math.min(SCALE.phone, (W - 40) / (body.x1 - body.x0));
      groundRule = Math.ceil((top + (ground - body.y0) * S + 1) / L);
      OX = W / 2 - (body.x0 + body.x1) / 2 * S;
      screen = (groundRule + 3 + 4) * L;
    }
    const groundY = groundRule * L - 1, OY = groundY - ground * S;
    document.documentElement.style.setProperty('--screen', `${screen}px`);
    document.documentElement.style.setProperty('--main-height', `${Math.max(0, screen - header.offsetTop - header.offsetHeight)}px`);
    const small = wide ? 16 : 15;
    solo.style.setProperty('--small-size', `${small}px`);

    // The friend, its ground and its label.
    const box = 270 * S, gw = Math.max(290, body.x1 - body.x0 + 40) * S, gx = OX + (body.x0 + body.x1) / 2 * S - gw / 2;
    let html =
      `<div class="ground-host" style="position:absolute;left:${gx}px;top:${groundY - 6.5}px;width:${gw}px;height:12px">${F.groundSVG(random)}</div>` +
      `<div class="rig" role="button" tabindex="0" aria-label="say hi to ${F.escape(c.name)}" aria-describedby="looks"` +
        ` style="left:${OX - box / 2}px;top:${groundY - box}px;width:${box}px;height:${box}px"></div>` +
      `<p id="looks" hidden>a ${F.escape(c.species)}</p>` +
      `<p class="label" style="left:${OX}px;top:${groundY + 1}px;--name-size:${wide ? 34 : 26}px;--small-size:${small}px">` +
        `<span class="name">${key === CAST.host ? `<span class="host">${F.escape(c.name)}</span>` : F.escape(c.name)}</span>` +
        `<span class="small">${F.escape(c.species)}</span><span class="small credit">${F.creditHTML(key)}</span></p>`;

    // The close-ups. On a wide screen each stands in the margin beside the friend, clear of its tail, level with what it
    // rhymes with, then moved to the nearest place where its name sits on the rule under it with air between; the
    // second keeps clear of the first's name. On a phone they stand side by side under the label, thumb-sized.
    const places = [];
    if (wide) {
      const CX = OX + body.x1 * S + 40 + R;
      let below = -Infinity;
      for (const d of onward) {
        const level = OY + rhymeOn(key, d.rhyme).y * S;
        let k = Math.round((level + R + CLEAR + 13 + 1) / L);
        while (k * L - 1 - 13 - CLEAR - 2 * R < below) k++;
        places.push({ d, cx: CX, cy: k * L - 1 - 13 - CLEAR - R, nameRule: k });
        below = k * L + 6;
      }
    } else {
      const k = groundRule + 3 + 3, cy = k * L - 1 - 12 - 12 - R;
      places.push({ d: onward[0], cx: W / 2 - 54, cy, nameRule: k }, { d: onward[1], cx: W / 2 + 54, cy, nameRule: k });
    }
    for (const { d, cx, cy, nameRule } of places) html += closeUp(d, cx, cy, R, nameRule);
    solo.innerHTML = html;
    solo.querySelector('.ground-host .ground').style.cssText = 'position:absolute;left:0;top:0;width:100%';

    // The owners of the friends in the close-ups, credited where a reader can follow the link (FWIENDS.md): written
    // anew only for another friend, and then a reader on one of the links keeps their place: on the same close-up's
    // credit, at its owner's link (the last) if they were on it or the credit has no other.
    if (closeUpsFor !== key) {
      const focused = document.activeElement, was = focused && focused.closest('#close-ups .of');
      const links = was ? [...was.querySelectorAll('a')] : [], at = links.indexOf(focused);
      closeUps.innerHTML = 'close-ups: ' + onward.map(({ of }, i) =>
        `<span class="of" data-close-up="${i}">${F.escape(CAST.friend(of).name)}, ${F.creditHTML(of)}</span>`).join('; ');
      if (at >= 0) {
        const now = [...closeUps.querySelectorAll(`.of[data-close-up="${was.dataset.closeUp}"] a`)];
        const owner = at === links.length - 1 || at >= now.length - 1;
        now[owner ? now.length - 1 : at].focus({ preventScroll: true });
      }
      closeUpsFor = key;
    }

    stage = PF.live.stage({ root: solo, margin: L, announcer });
    const friend = stage.add(solo.querySelector('.rig'), key, { label: c.name, bg: 'page' });
    const glance = F.attend(friend, solo.querySelector('.label .credit'));
    stage.start();
    giveFocusBack(solo.querySelector('.rig'), key === drawn);
    drawn = key;
    if (arriving) glance(ARRIVAL_GLANCE_SECONDS);
  }

  // The right end of the header's words (the title, the nav and the controls), in px.
  function headerRight() {
    return Math.max(...[...header.querySelectorAll('h1, nav li, .controls > *')].map(e => e.getBoundingClientRect().right));
  }

  // A close-up of the friend d.of at its rhyme, cut round with radius r about (cx, cy), and its name on rule nameRule.
  function closeUp(d, cx, cy, r, nameRule) {
    const at = rhymeOn(d.of, d.rhyme), zoom = r / at.span, who = CAST.friend(d.of), L = F.rule();
    const crop = PF.render(d.of, { bg: 'page', view: { w: 2 * r, h: 2 * r, x: r - at.x * zoom, y: r - at.y * zoom, scale: zoom }, uid: `crop-${d.of}` });
    const what = d.rhyme === 'eyes' ? `${who.name}'s eyes` : `${who.name}'s crown`;
    return `<a class="onward" href="#${F.anchor(d.of)}" aria-label="${F.escape(what)}; show ${F.escape(who.name)}"` +
      ` style="left:${cx - r}px;top:${cy - r}px;width:${2 * r}px;height:${2 * r}px">` +
      `<span class="crop" style="width:${2 * r}px;height:${2 * r}px" aria-hidden="true">${crop}</span>` +
      `<span class="who" style="top:${(nameRule - 1) * L - (cy - r)}px"><span>${F.escape(who.name)}</span></span></a>`;
  }
})();
