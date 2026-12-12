'use strict';
// What the three draft front pages under pick/ share (a/, b/ and c/): each friend's label from the cast, a pencilled
// ground line, a friend's glance at its owner's credit, the parts of a friend measured from its drawing, the focus
// kept across a redraw, the reader's "keep still", and a page shown inside the pick page's preview frame. Loaded after the library, the characters,
// anim.js, emotion.js, live.js, src/cast.js and characters/cast.js.
(function () {
  const PF = window.PhyFriends, CAST = PF && PF.cast;
  if (!PF || !CAST || !PF.live) throw new Error('pick/front.js: load the library, the characters, the cast and live.js first');

  const GROUND = { width: 200, height: 12, inset: 6, y: 6.5, wobble: 1.6, step: 50 };  // As the gallery draws a ground (index.html).
  const GLANCE_SMILE_SECONDS = 0.35;  // How long a friend's eyes rest on its owner's credit before the smile comes.
  const SMILE_FADE = 0.15;            // How long that smile takes to come and go, in seconds.
  const PROBE = { w: 720, h: 640, x: 360, y: 420 };  // The sheet on which a friend's parts are measured, at one px per head unit.
  const framed = window.self !== window.top;
  const measured = new Map();  // Each friend's parts, by key, once measured (anatomy, anatomies).

  // Every friend of the cast, by key, in the cast's order.
  const names = () => CAST.names();

  // The key of the friend that the address names (#k3v1n: the name as written, in lower case, or the key), or null.
  function named(hash = location.hash) {
    let wanted;
    try {
      wanted = decodeURIComponent(String(hash).replace(/^#/, '')).toLowerCase();
    } catch (error) {
      if (error instanceof URIError) return null;  // An address that is not well formed (#100%) names no one.
      throw error;
    }
    return names().find(key => key === wanted || anchor(key) === wanted) || null;
  }

  // The friend's anchor: its name as written, in lower case.
  function anchor(key) {
    return CAST.friend(key).name.toLowerCase();
  }

  const escape = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // The credit to a friend's owner as the gallery writes it: the handle, linking to the owner's page; phy's reads
  // "that's me · linkedin". `site` is the path from the page to the site's root.
  function creditHTML(key, { site = '../../' } = {}) {
    const c = CAST.friend(key);
    if (key === CAST.host) {
      return `<span class="me"><a href="${site}phy.html">that's me</a> <span class="dot" aria-hidden="true">&middot; </span></span>` +
        `<a href="${escape(c.credit.href)}" rel="me">${escape(c.credit.handle)}</a>`;
    }
    return `<a href="${escape(c.credit.href)}">${escape(c.credit.handle)}</a>`;
  }

  // A seeded pencilled ground line, as an SVG in the gallery's ground viewBox, stretched to its element.
  function groundSVG(random, cls = 'ground') {
    const start = random() * GROUND.inset, end = GROUND.width - random() * GROUND.inset;
    const segments = Math.max(1, Math.round((end - start) / GROUND.step)), points = [];
    for (let i = 0; i <= segments; i++) points.push({ x: start + (i * (end - start)) / segments, y: GROUND.y + (random() - 0.5) * GROUND.wobble });
    return `<svg class="${cls}" viewBox="0 0 ${GROUND.width} ${GROUND.height}" preserveAspectRatio="none" aria-hidden="true">` +
      `<path d="${PF.shapes.pathD(points, false)}" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="1.4" ` +
      'stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
  }

  // The friend's parts at rest, each as a box in head units from its eyes ({ x0, y0, x1, y1 }, or null where it has
  // none): `all` the whole drawing, and `hair`, `eyes`, `eyeL`, `eyeR`, `earL`, `earR`, `tail` and `scarf`. Measured once per friend
  // from a drawing laid out off screen, unless anatomies() has already read it from one on the page.
  const PARTS = ['hair', 'eyes', 'eyeL', 'eyeR', 'earL', 'earR', 'tail', 'scarf'];
  function anatomy(key) {
    if (measured.has(key)) return measured.get(key);
    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = `position:absolute;left:-${PROBE.w * 2}px;top:0;width:${PROBE.w}px;height:${PROBE.h}px;visibility:hidden;pointer-events:none;contain:strict`;
    probe.innerHTML = PF.render(key, { view: { ...PROBE, scale: 1 }, bg: false, pencil: false, uid: `probe-${key}` });
    document.body.append(probe);
    const svg = probe.querySelector('svg');
    svg.style.cssText = `display:block;width:${PROBE.w}px;height:${PROBE.h}px;overflow:visible`;
    const origin = svg.getBoundingClientRect(), parts = partsOf(svg, { x: origin.left + PROBE.x, y: origin.top + PROBE.y, k: 1 });
    probe.remove();
    measured.set(key, parts);
    return parts;
  }

  // The parts of friends that a live stage has just drawn, before they have moved (each [key, rig], the rig drawn
  // in its standing view, PhyFriends.standingView), read from those drawings: a page that draws every friend anyway
  // measures them all with one read of its layout, and draws none twice. What it reads, anatomy() answers from.
  function anatomies(drawn) {
    const out = new Map();
    for (const [key, rig] of drawn) {
      if (!measured.has(key)) {
        const view = PF.standingView(key), box = rig.svg.getBoundingClientRect(), k = box.width / view.w;
        measured.set(key, partsOf(rig.svg, { x: box.left + view.x * k, y: box.top + view.y * k, k: k * view.scale }));
      }
      out.set(key, measured.get(key));
    }
    return out;
  }

  // The boxes of a drawing's parts in head units from its eyes, which lie at (x, y) client px, k px to a head unit.
  function partsOf(svg, { x, y, k }) {
    const boxOf = elements => {
      let box = null;
      for (const element of elements) {
        const r = element.getBoundingClientRect();
        if (!r.width && !r.height) continue;
        const b = { x0: (r.left - x) / k, y0: (r.top - y) / k, x1: (r.right - x) / k, y1: (r.bottom - y) / k };
        box = box ? { x0: Math.min(box.x0, b.x0), y0: Math.min(box.y0, b.y0), x1: Math.max(box.x1, b.x1), y1: Math.max(box.y1, b.y1) } : b;
      }
      return box;
    };
    const parts = { all: boxOf([svg.querySelector('[data-pf="root"]') || svg]) };
    for (const name of PARTS) parts[name] = boxOf(svg.querySelectorAll(`[data-pf="${name}"]`));
    return parts;
  }

  // A friend knows its person: pointing at its owner's credit, or focusing it from the keyboard, turns the friend's
  // eyes to the credit at once, and the smile follows a moment later, until the pointer or the focus leaves. Returns a
  // function that makes the friend glance at the credit for `seconds` unasked, as it does when it comes onto a page;
  // while the friends keep still, from the start or from the moment the reader asks, it does not.
  function attend(friend, credit) {
    let pointed = false, focused = false, until = -Infinity, timer = 0, stopSmiling = null;
    const previous = friend.watch;
    const unasked = () => performance.now() < until && !PF.live.still.matches;
    const on = () => credit.isConnected && (pointed || focused || unasked());  // A friend drawn over attends no more.
    friend.watch = t => (on() ? middleOf(credit) : previous ? previous(t) : null);
    const update = () => {
      if (on() && !stopSmiling && !timer) {
        timer = setTimeout(() => { timer = 0; if (on()) stopSmiling = friend.smile({ fade: SMILE_FADE }); }, GLANCE_SMILE_SECONDS * 1000);
      } else if (!on()) {
        clearTimeout(timer);
        timer = 0;
        if (stopSmiling) stopSmiling();
        stopSmiling = null;
      }
    };
    credit.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') { pointed = true; update(); } });
    credit.addEventListener('pointerleave', () => { pointed = false; update(); });
    credit.addEventListener('focusin', event => { focused = event.target.matches(':focus-visible'); update(); });
    credit.addEventListener('focusout', () => { focused = false; update(); });
    for (const one of attending) if (!one.credit.isConnected) attending.delete(one);
    attending.add({ credit, update });
    return seconds => {
      until = performance.now() + seconds * 1000;
      update();
      setTimeout(update, seconds * 1000 + 20);
    };
  }

  // The friends attending to their credits, each with what brings it up to date: when the reader's "keep still"
  // changes, here, in another tab or in the system's settings, a glance unasked stops at once. A friend whose credit
  // has left the page (drawn over) is forgotten as soon as another friend attends, so the set holds only the friends
  // on the page.
  const attending = new Set();
  function stillChanged() {
    for (const one of attending) {
      if (one.credit.isConnected) one.update();
      else attending.delete(one);
    }
  }

  // What has the focus inside an element about to be drawn anew, and a function that gives it back once it is: to the
  // control in the same place among the element's controls when `same` (the same friends drawn again, as on a
  // resize), or else to `fallback` (the friend drawn now). Nothing, if the focus was elsewhere.
  function keepFocus(element) {
    const controls = () => [...element.querySelectorAll('a[href], button, [tabindex="0"]')];
    const focused = document.activeElement;
    const place = focused && element.contains(focused) ? controls().indexOf(focused) : -1;
    return (fallback, same) => {
      if (place < 0) return;
      const target = (same && controls()[place]) || fallback;
      if (target) target.focus({ preventScroll: true });
    };
  }

  // The middle of an element, in client px.
  function middleOf(element) {
    const box = element.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  }

  // The page's rule spacing, in px.
  function rule() {
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--L')) || 32;
  }

  // The reader's "keep still", and a page in the pick page's preview frame: there the way back to the pick page is
  // left out, and a link to another page, written now or later (an owner's credit), opens in the window rather than
  // in the frame, which many sites refuse to be shown in.
  function setUp() {
    const still = document.querySelector('.still input');
    if (still) PF.live.keepStill(still);
    if (still) still.addEventListener('change', stillChanged);
    if (PF.live.still.system.addEventListener) PF.live.still.system.addEventListener('change', stillChanged);
    addEventListener('storage', stillChanged);
    document.documentElement.classList.toggle('framed', framed);
    if (framed) {
      const outward = link => { if (link && !link.getAttribute('href').startsWith('#')) link.target = '_top'; };
      for (const link of document.querySelectorAll('a[href]')) outward(link);
      document.addEventListener('click', event => outward(event.target.closest && event.target.closest('a[href]')), true);
    }
  }

  // Calls fn once the house face has arrived (or failed to), so that labels are measured in it.
  function whenFaceArrives(fn) {
    const ready = document.fonts && document.fonts.load ? document.fonts.load("300 22px 'Shantell Sans'").catch(() => null) : Promise.resolve();
    ready.then(fn).catch(error => console.error(String(error && error.stack || error)));
  }

  window.PickFront = { names, named, anchor, escape, creditHTML, groundSVG, anatomy, anatomies, attend, keepFocus, middleOf, rule, setUp, whenFaceArrives, framed };
})();
