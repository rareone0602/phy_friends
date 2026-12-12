'use strict';
// By the scruff (pick/b/index.html). Every friend stands on its own patch of rule, alive (lib/fwiends/src/live.js),
// with its name and its owner's credit under it, as on the gallery: it breathes, watches the pointer and answers a hi.
// Each can be picked up by the scruff, carried anywhere on the page and set down there (lib/fwiends/src/carry.js),
// its label going with it, and stays there; a finger is held on a friend a moment to pick it up, so that one swiping
// over them scrolls the page. The controls under the nav lift every friend where it stands and put them all down
// again, and put every friend set down elsewhere back on its patch. Claude hangs as it stands, and shows no feelings.
//
// The page draws at once: the friends are mounted as the script runs, the slots are fitted to them and their labels
// in the same task, and again once the house face has arrived, which keeps the stand-in's widths.
//
// For screenshots: ?lift=all (or a list of names) starts with those friends hanging; ?swing=<deg> holds each of them
// at a swing of up to that many degrees either way, seeded by its name; ?px=..&py=.. fixes the pointer.
(function () {
  const PF = PhyFriends, CAST = PF.cast, F = PickFront;
  const params = new URLSearchParams(location.search);
  // A slot keeps `apart` head units of paper across its friend's outline, the strangers' strip and a little over
  // (FWIENDS.md), half on either side, and `labelGap` px between its label and the next.
  const SLOT = { apart: 40, labelGap: 18 };
  // A friend is set down clear of the page's controls, as anywhere, and of the note and the "draft" stamp, which say
  // what the page is; it may perch on the title or stand on the footer, but its name keeps clear of their words.
  const KEEP_CLEAR = `${PF.carry.CARRY.keepClear}, .hint, .draft`, WORDS = 'h1, footer li';

  F.setUp();
  const announcer = document.querySelector('.announcer'), list = document.getElementById('troupe');
  const names = F.names(), random = PF.rng(11);  // Seeded, so that every visit draws the same grounds.
  const touch = matchMedia('(hover: none) and (pointer: coarse)');
  const stage = PF.live.stage({
    margin: 64, reducedMotion: PF.live.still, announcer,
    pointer: params.has('px') ? { x: +params.get('px'), y: +params.get('py') } : null,
  });
  const slots = names.map((name, index) => addSlot(name, index));
  const byBox = new Map(slots.map(slot => [slot.box, slot]));
  const carry = PF.carry.attach(stage, {
    click: false, tag: friend => byBox.get(friend.box).label, keepClear: KEEP_CLEAR, words: WORDS, frozen: params.has('swing') ? Number(params.get('swing')) : null,
    announce: say, changed: updateControls,
  });
  fit();
  wireControls();
  const lifted = (params.get('lift') || '').split(',').flatMap(name => (name === 'all' ? names : [name]));
  for (const name of lifted) if (carry.get(name)) carry.lift(name, { at: 0, quiet: true, cut: true });
  stage.start();
  F.whenFaceArrives(fit);
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === width) return;
    width = innerWidth;
    fit();
  });

  // A friend's slot: its box (a button that says hi), its patch of rule, and its label, mounted on the stage.
  function addSlot(name, index) {
    const c = CAST.friend(name);
    const slot = document.createElement('li'), box = document.createElement('div'), label = document.createElement('p');
    slot.className = 'friend';
    slot.dataset.friend = name;
    Object.assign(box, { className: 'rig', tabIndex: 0 });
    box.setAttribute('role', 'button');
    box.setAttribute('aria-label', `say hi to ${c.name}`);
    label.className = 'label';
    const written = F.escape(c.name);
    label.innerHTML = `<span class="name">${name === CAST.host ? `<span class="host">${written}</span>` : written}</span>` +
      `<span class="small">${F.creditHTML(name)}</span>`;
    slot.append(box, label);
    slot.insertAdjacentHTML('beforeend', F.groundSVG(random));
    list.appendChild(slot);
    stage.add(box, name, { label: c.name, bg: 'page', index });
    return { name, slot, box, label };
  }

  // Each slot is as wide as its friend's outline reaches either way and half the strip of paper on each side, or as
  // half its label and half the gap between labels, whichever is wider; the rows are then evened out, and the carry
  // reads where each friend now stands.
  function fit() {
    const box = slots[0].box.offsetWidth, k = box / PF.STANDING_BOX;
    for (const slot of slots) {
      const c = carry.get(slot.name), half = slot.label.offsetWidth / 2 + SLOT.labelGap / 2;
      slot.slot.style.setProperty('--hl', `${Math.max((c.reach.left + SLOT.apart / 2) * k, half).toFixed(1)}px`);
      slot.slot.style.setProperty('--hr', `${Math.max((c.reach.right + SLOT.apart / 2) * k, half).toFixed(1)}px`);
    }
    balanceRows();
    const nav = document.querySelector('header > nav');
    if (nav) document.documentElement.style.setProperty('--nav-top', `${nav.offsetTop}px`);
    carry.measure();
  }

  // Narrows the troupe to the least width that wraps it into as few rows as its full width does, so that the last
  // row is never left with one friend or two while the others are full.
  function balanceRows() {
    list.style.maxWidth = '';
    const style = getComputedStyle(list), pad = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    const widths = slots.map(slot => slot.slot.getBoundingClientRect().width), full = list.clientWidth - pad;
    const rows = most => widths.reduce(([n, used], w) => (used + w > most + 0.5 ? [n + 1, w] : [n, used + w]), [1, 0])[0];
    const wanted = rows(full);
    let lo = Math.max(...widths), hi = full;
    while (hi - lo > 1) {
      const mid = (lo + hi) / 2;
      if (rows(mid) > wanted) lo = mid;
      else hi = mid;
    }
    list.style.maxWidth = `${Math.ceil(hi + pad) + 1}px`;
  }

  // ---- The controls

  function wireControls() {
    const hint = document.querySelector('.hint'), all = document.querySelector('.lift-all'), back = document.querySelector('.put-back');
    const touched = () => document.documentElement.classList.toggle('touch', touch.matches);
    touched();
    if (touch.addEventListener) touch.addEventListener('change', touched);
    hint.hidden = false;
    all.hidden = back.hidden = false;
    all.addEventListener('click', () => {
      if (carry.allUp) carry.putAllDown();
      else carry.liftAll();
      updateControls();
    });
    back.addEventListener('click', () => {
      carry.reset();
      updateControls();
    });
    document.querySelector('.draft').hidden = names.every(name => CAST.agreed(name, 'games'));
    updateControls();
  }

  // The first button says what it will do next: lift them all while any is down, else put them all down. The second
  // does something while any friend is away from its patch.
  function updateControls() {
    const all = document.querySelector('.lift-all'), up = carry.allUp;
    all.setAttribute('aria-pressed', String(up));
    all.firstElementChild.textContent = up ? 'put them all down' : 'lift them all';
    document.querySelector('.put-back').disabled = !carry.anyAway;
  }

  function say(text) {
    stage.noteInput(null, { quiet: true });
    if (!announcer) return;
    announcer.textContent = '';
    setTimeout(() => { announcer.textContent = text; }, 100);
  }

  // The page's record, for screenshots and checks.
  window.scruff = { carry, stage, state: () => carry.state() };
})();
