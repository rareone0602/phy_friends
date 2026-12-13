// By the scruff (demo/scruff/): every fwiend on its own patch of rule, to be picked up by the scruff, carried
// anywhere on the page and set down there, with the library's carry (lib/fwiends/src/carry.js) on a live stage
// (lib/fwiends/src/live.js).
//
// The carry does the picking up, the swinging, the setting down and the feelings, and keeps the cast's strip of
// paper between strangers wherever they are set down. The page draws each friend's patch of rule, which gives under
// a friend landing on it, as the gallery's does, and its controls: "lift them all", which lifts every friend where it
// stands, one after another in a quick wave, and puts them all down again; "tidy up", which carries every friend
// set down elsewhere back to its patch; and "keep still".
//
// For screenshots: ?lift=all (or a list of names, ?lift=howdi,claude) starts with those friends hanging; ?swing=<deg>
// holds each of them at a swing of up to that many degrees either way, seeded by its name, and stops their pendulums;
// ?px=..&py=.. fixes the pointer, which also stops the idle motion, as on the gallery.
(function () {
  'use strict';

  const PF = PhyFriends;
  const params = new URLSearchParams(location.search);

  // Each friend's ground, as the gallery draws its own: in the ground line's viewBox units, seeded.
  const GROUND = { width: 200, height: 12, inset: 6, y: 6.5, wobble: 1.6, step: 50 };
  // The ground gives under a landing, as the gallery's does: `depth` px, a `period` and a `decay` in seconds, settled
  // after `settle`, over `width` of the box either side of the friend's middle.
  const GIVE = { depth: 3, period: 0.3, decay: 0.09, settle: 0.4, width: 0.34, step: 4 };

  const random = PF.rng(5);  // Seeded, so that every visit draws the same grounds.
  PF.live.keepStill(document.querySelector('.still input'));
  const announcer = document.querySelector('.announcer');

  const names = PF.cast.names();
  const startLifted = new Set((params.get('lift') || '').split(',').flatMap(name => (name === 'all' ? names : [name])));
  const stage = PF.live.stage({
    margin: 64, reducedMotion: PF.live.still, announcer,
    pointer: params.has('px') ? { x: +params.get('px'), y: +params.get('py') } : null,
    beforeFrame: drawGiving, busy: t => slots.some(slot => giving(slot, t)),
  });
  const list = document.querySelector('.troupe');
  const slots = names.map((name, index) => addSlot(name, index));
  // Each friend's name goes with it wherever it is set down (its tag), keeping clear of the page's words; the friend
  // itself may stand in front of them, on its own paper.
  const carry = PF.carry.attach(stage, {
    tag: friend => friend.box.parentElement.querySelector('.name'), words: 'h1, .intro, .hint, footer li',
    frozen: params.has('swing') ? Number(params.get('swing')) : null, announce: say, changed: update,
  });
  showDraft();
  listCredits(document.querySelector('.credits'));
  wireControls();
  fitSlots();  // Once everything above the troupe is shown, so that the carry finds each home where it stays.
  for (const name of startLifted) if (carry.get(name)) carry.lift(name, { at: 0, quiet: true, cut: true });
  stage.start();

  // Adds a friend's slot: its box (a button), its patch of rule and its name, mounted on the stage.
  function addSlot(name, index) {
    const label = PF.cast.friend(name).name;
    const slot = document.createElement('li'), box = document.createElement('div'), written = document.createElement('p');
    slot.className = 'friend';
    slot.dataset.friend = name;
    Object.assign(box, { className: 'rig', tabIndex: 0 });
    box.setAttribute('role', 'button');
    box.setAttribute('aria-pressed', 'false');
    box.setAttribute('aria-label', `pick up ${label}`);
    written.className = 'name hand';
    written.textContent = label;
    slot.append(box, written);
    list.appendChild(slot);
    stage.add(box, name, { label, bg: 'page', index, interactive: false });
    return { name, label, slot, box, ground: drawGround(slot) };
  }

  // Each slot is as wide as its friend's outline reaches, ears apart (the carry measures it), and a strangers' strip
  // of paper, half on either side, so that no two friends at home stand nearer than the cast allows whoever they are.
  // The rows are then evened out (balanceRows), again whenever the page's width changes.
  function fitSlots() {
    for (const c of carry.friends) {
      const slot = c.box.parentElement;
      slot.style.setProperty('--left', c.reach.left.toFixed(1));
      slot.style.setProperty('--right', c.reach.right.toFixed(1));
    }
    balanceRows();
    let width = innerWidth;
    addEventListener('resize', () => {
      if (innerWidth === width) return;
      width = innerWidth;
      balanceRows();
    });
  }

  // Narrows the troupe to the least width that wraps it into as few rows as its full width does, so that the last
  // row is never left with one friend or two while the others are full.
  function balanceRows() {
    list.style.maxWidth = '';
    const widths = slots.map(slot => slot.slot.getBoundingClientRect().width), full = list.clientWidth;
    const rows = most => widths.reduce(([n, used], w) => (used + w > most + 0.5 ? [n + 1, w] : [n, used + w]), [1, 0])[0];
    const wanted = rows(full);
    let lo = Math.max(...widths), hi = full;
    while (hi - lo > 1) {
      const mid = (lo + hi) / 2;
      if (rows(mid) > wanted) lo = mid;
      else hi = mid;
    }
    list.style.maxWidth = `${Math.ceil(hi) + 1}px`;
    carry.measure();
  }

  // A friend's button says what a press will do, and its slot whether it is up.
  function update(c) {
    const up = c.wanted === 'up';
    c.box.setAttribute('aria-pressed', String(up));
    c.box.setAttribute('aria-label', `${up ? 'put down' : 'pick up'} ${c.label}`);
    updateControls();
  }

  // ---- The patches of rule

  // Traces the friend's patch of rule in pencil, as the gallery does.
  function drawGround(slot) {
    const start = random() * GROUND.inset, end = GROUND.width - random() * GROUND.inset, d = wobblyLine(start, end, GROUND.y);
    slot.insertAdjacentHTML('beforeend',
      `<svg class="ground" viewBox="0 0 ${GROUND.width} ${GROUND.height}" preserveAspectRatio="none" aria-hidden="true">` +
      `<path d="${d}" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`);
    const svg = slot.lastElementChild;
    return { svg, path: svg.firstElementChild, d, points: null, giving: false };
  }

  function wobblyLine(x0, x1, y) {
    const segments = Math.max(1, Math.round((x1 - x0) / GROUND.step)), points = [];
    for (let i = 0; i <= segments; i++) points.push({ x: x0 + (i * (x1 - x0)) / segments, y: y + (random() - 0.5) * GROUND.wobble });
    return PF.shapes.pathD(points, false);
  }

  // Whether a friend has just landed on its own patch, which still gives under it.
  function giving(slot, t) {
    const c = carry.get(slot.name);
    return !!c && c.atHome && t - c.landedAt >= 0 && t - c.landedAt < GIVE.settle && !stage.reduced;
  }

  // The patch dips under a friend landing on it and springs back, as on the gallery.
  function drawGiving(t) {
    for (const slot of slots) {
      const ground = slot.ground, c = carry.get(slot.name);
      if (!giving(slot, t)) {
        if (ground.giving) ground.path.setAttribute('d', ground.d);
        ground.giving = false;
        continue;
      }
      const since = t - c.landedAt;
      ground.points ??= pointsAlong(ground.path, GIVE.step);
      const width = slot.slot.clientWidth, middle = (slot.box.offsetLeft + slot.box.offsetWidth / 2) / width * GROUND.width;
      const half = GIVE.width * slot.box.offsetWidth / width * GROUND.width;
      const depth = GIVE.depth * Math.exp(-since / GIVE.decay) * Math.sin(2 * Math.PI * since / GIVE.period);
      const bell = x => (Math.abs(x) < 1 ? Math.cos(Math.PI / 2 * x) ** 2 : 0);
      ground.path.setAttribute('d', PF.shapes.pathD(ground.points.map(p => ({ x: p.x, y: p.y + depth * bell((p.x - middle) / half) })), false));
      ground.giving = true;
    }
  }

  function pointsAlong(path, step) {
    const length = path.getTotalLength(), points = [];
    for (let at = 0; at < length; at += step) points.push(path.getPointAtLength(at));
    points.push(path.getPointAtLength(length));
    return points.map(({ x, y }) => ({ x, y }));
  }

  // ---- The page

  function wireControls() {
    document.querySelector('.controls').hidden = false;
    const hint = document.querySelector('.hint');
    // A finger picks a friend up once held on it a moment (the carry), so that a swipe still scrolls; on a touch
    // screen, told as B tells it, the note says so instead.
    if (matchMedia('(hover: none) and (pointer: coarse)').matches) hint.textContent = hint.dataset.touch;
    hint.hidden = false;
    document.querySelector('.lift-all').addEventListener('click', () => {
      if (carry.allUp) carry.putAllDown();
      else carry.liftAll();
      updateControls();
    });
    document.querySelector('.put-back').addEventListener('click', () => {
      carry.reset();
      updateControls();
    });
    updateControls();
  }

  // The first button says what it will do next: lift them all while any is down, else put them all down. The second
  // is there while any friend is away from its patch.
  function updateControls() {
    const all = carry.allUp, button = document.querySelector('.lift-all'), back = document.querySelector('.put-back');
    button.setAttribute('aria-pressed', String(!!all));
    button.textContent = all ? 'put them all down' : 'lift them all';
    back.disabled = !carry.anyAway;
  }

  // The owners' say (FWIENDS.md): a toy is a game, and until every owner shown has agreed to games, it is a draft,
  // with a line in the footer that says why.
  function showDraft() {
    document.querySelector('.draft').hidden = document.querySelector('.draft-why').hidden =
      names.every(name => PF.cast.agreed(name, 'games'));
  }

  // Each friend's name as its owner writes it, and the owner's handle linking to their page, in the cast's order.
  function listCredits(credits) {
    for (const name of names) {
      const { name: written, credit } = PF.cast.friend(name);
      const item = document.createElement('li'), link = document.createElement('a');
      Object.assign(link, { href: credit.href, textContent: credit.handle });
      item.append(`${written} `, link);  // A no-break space keeps a name with its handle.
      credits.appendChild(item);
    }
  }

  function say(text) {
    stage.noteInput(null, { quiet: true });
    if (announcer) {
      announcer.textContent = '';
      setTimeout(() => { announcer.textContent = text; }, 100);
    }
  }

  // The page's record, for screenshots and checks: each friend's phase, whether it is to be up, how far up it is, its
  // swing and where it stands.
  window.scruff = { carry, stage, state: () => carry.state() };
})();
