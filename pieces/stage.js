/*
 * Anybody of the cast on a sheet of paper, doing and feeling what the reader picks, and looked at from any side at all (`Pieces.round`). A pose is a plain
 * object (ARCHITECTURE.md, "A pose"): what the friend does gives one, and what it feels is laid over that. Nobody says anything here: the words are the reader's.
 *
 * A sticker is a file that leaves the page, which is neither the gallery nor a video, the two that owners have agreed to (cast.js). So it is phy's alone.
 */
(() => {
  const { cast, GROUND, motion: { gait, hang }, space: { quat } } = PhyFriends, LEGS = GROUND.stand - GROUND.sit, STICKERS = ['phy'];
  const both = (p) => ({ L: p, R: p }), there = (k) => 0.5 - 0.5 * Math.cos(2 * Math.PI * k), wave = (k) => Math.sin(2 * Math.PI * k); // Out and back, and to and fro.
  /** What a friend can do: how many seconds it takes, and its pose at a share of that, with how far `up` its feet are. */
  const leaps = (leap) => (k) => { const { rise = 0, share, yaw = 0, roll = 0, ...pose } = leap(8 * k - 4); return { ...pose, yaw, roll, up: rise - LEGS * (pose.stand || 0) }; };
  const DOES = {
    sits: [4, () => ({})],
    stands: [4, () => ({ stand: 1 })],
    crouches: [2, (k) => ({ stand: 1, crouch: 28 * there(k), lean: { pitch: -19 * there(k) }, arms: both({ to: [54, 98, -30], k: there(k) }), head: { pitch: 17 * there(k) } })],
    walks: [1.05, (k) => ({ stand: 1, ...gait(110 * k) })],
    runs: [0.62, (k) => { const { lean, ...step } = gait(190 * k, { stride: 190, down: 0.34, lift: 26, bounce: 20 }); return { stand: 1, ...step, lean: { ...lean, pitch: -11 } }; }],
    leaps: [1.9, leaps(PhyFriends.leap)],
    hangs: [1.6, (k) => ({ stand: 1, up: 60, roll: 11 * wave(k), ...hang(1.6 * k, { rate: 60 * Math.cos(2 * Math.PI * k) }), arms: both({ to: [30, 92, 40], k: 0.8 }) })],
  };
  const BLOCK = { // Claude never stands, and shows no feelings.
    sits: DOES.sits, leaps: [1.9, leaps(PhyFriends.blockLeap)],
    types: [0.7, (k) => ({ laptop: 1, look: [0, 0.9], arms: { L: 16 * wave(k), R: -16 * wave(k) } })],
  };
  const FEELS = { plain: null, happy: 'happy', pleased: 'pleased', laughing: 'laugh', surprised: 'surprised', curious: 'curious', shy: 'shy', fond: 'fond', proud: 'proud', sad: 'sad', sleepy: 'sleepy', dizzy: 'dizzy' };
  const WITH = { nothing: null, 'a balloon': { friend: 'balloon', held: true }, 'a candle': { friend: 'candle', held: true }, 'a cake': { friend: 'cake', half: 56 }, 'a gramophone': { friend: 'gramophone', half: 78 } };
  const picks = (name, label, list, first) => `<select class="field pick" name="${name}" aria-label="${label}">${Object.keys(list).map((word) => `<option${word === first ? ' selected' : ''}>${word}</option>`).join('')}</select>`;
  const picked = (name, first) => document.querySelector(`.pick[name=${name}]`)?.value || first;

  /** The controls besides those of a set to look round: what the friend does, how, with what, and phy as a sticker. */
  function hand(about) {
    const redraw = Pieces.round(about), again = () => { about.piece().pick(); redraw(); };
    for (const pick of document.querySelectorAll('.pick')) pick.onchange = again;
    document.querySelector('.sticker').onclick = () => about.piece().save();
    return again;
  }

  Pieces.define('stage', {
    verb: 'go round it', who: cast.order.filter((id) => cast.agreed(id, 'gallery')), fit: { across: 440, over: 415, ground: 0.52, shape: 0.94 }, hand,
    controls: `<span class="picks">${picks('does', 'what it does', DOES, 'leaps')}${picks('feels', 'how it feels', FEELS, 'happy')}${picks('with', 'what it has', WITH, 'a balloon')}</span><span class="views actions"></span><button type="button" class="btn quiet sticker">save as a sticker</button>`,
  }, ({ host, wide, tall, rule, unit }) => {
    const scene = new PhyFriends.Scene(host, { width: wide, height: tall, rule, unit, label: 'a friend on a sheet of paper' }), DURATION = 9;
    scene.paper = { x: [-150, 150], z: [-120, 120], margin: -122 };
    let who = cast.host, block = false, does = DOES.leaps, feels = 'happy', holds = WITH['a balloon'];

    /** What the reader has picked. A friend that cannot do it sits. */
    function pick() {
      const list = block ? BLOCK : DOES, field = document.querySelector('.pick[name=does]');
      if (field && [...field.options].map(({ text }) => text).join() !== Object.keys(list).join()) { const was = field.value; field.innerHTML = Object.keys(list).map((word) => `<option${word === was ? ' selected' : ''}>${word}</option>`).join(''); }
      does = list[picked('does', 'leaps')]; feels = block ? null : FEELS[picked('feels', 'happy')]; holds = WITH[picked('with', 'a balloon')];
      const mood = document.querySelector('.pick[name=feels]'), sticker = document.querySelector('.sticker');
      if (mood) mood.disabled = block;
      if (sticker) sticker.hidden = !STICKERS.includes(who);
    }
    function draw(t, q) {
      const { up = 0, ...pose } = does[1]((t / does[0]) % 1), down = Math.abs(quat.rows(q)[2][1]);
      if (feels) Object.assign(pose, { feel: feels, strength: 1 });
      if (holds?.held) pose.arms = { ...pose.arms, L: block ? 30 : { to: [104, 44, 34] } };
      const friend = { friend: who, up, pose }, thing = holds && { friend: holds.friend, ...(holds.held ? { pin: [0, 0, 0], floor: null } : { x: -96 - holds.half, z: 10 }) };
      scene.camera = { q, up: 140 - 70 * down, zoom: 0.78 };
      if (thing && !block) thing.on = holds.held ? ['friend', 'handL'] : ['friend']; else if (holds?.held) { const { ground, at } = PhyFriends.figure(who, pose), [x, y, z] = at.handL; Object.assign(thing, { x, up: up + ground - y, z: z ?? 0, over: 1 }); } // A block has no parts for a thing to be sorted among.
      scene.draw({ friend, ...(thing && { thing }) });
    }

    /** The friend as it is drawn, as a picture that stands alone, with a white edge to cut along. */
    async function save() {
      const { svg, set, id, width, height } = scene, box = set.getBBox(), edge = 14 * unit, [x, y, w, h] = [box.x - edge, box.y - edge, box.width + 2 * edge, box.height + 2 * edge], size = 1200 / Math.max(w, h), reach = Math.hypot(width, height);
      const copy = svg.cloneNode(true), sheet = { width: Math.round(w * size), height: Math.round(h * size) };
      copy.querySelectorAll('.pf-paper, .pf-contact, image').forEach((e) => e.remove());
      copy.querySelector('defs').innerHTML = PhyFriends.still(who, {}, { id, dark: true, width: PhyFriends.VIEW.sit[2] }).match(/<filter[^]*?<\/filter>/)[0]
        .replace(/<filter [^>]*>/, `<filter id="${id}" x="${-reach}" y="${-reach}" width="${2 * reach}" height="${2 * reach}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">`)
        .replace(/stdDeviation="[\d.]+"/, `stdDeviation="${(6 * unit).toFixed(2)}"`).replace(/slope="[\d.]+" intercept="[-\d.]+"/, 'slope="44" intercept="-4.53"');
      copy.querySelector('.pf-slant').setAttribute('transform', 'rotate(-40)'); copy.querySelector('.pf-back').setAttribute('transform', 'rotate(40)');
      for (const [name, value] of Object.entries({ viewBox: [x, y, w, h].join(' '), ...sheet })) copy.setAttribute(name, value);
      const image = Object.assign(new Image(), { src: `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}` }), canvas = Object.assign(document.createElement('canvas'), sheet);
      await image.decode();
      canvas.getContext('2d').drawImage(image, 0, 0, sheet.width, sheet.height);
      Object.assign(document.createElement('a'), { href: canvas.toDataURL(), download: `${who}.png` }).click();
    }

    return {
      scene, draw, pick, save, duration: DURATION, rest: 0.95,
      seek: (t) => draw(t, Pieces.side(-24 + (360 * t) / DURATION, 12 + 78 * there(t / DURATION))), // Once round, by way of the top.
      choose(id) { who = id; block = PhyFriends.specOf(id).kind === 'block'; pick(); return {}; },
    };
  });
})();
