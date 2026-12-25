/*
 * A phenakistoscope: twelve moments of PhyFriends.leap round a disc, each a twelfth of a turn after the last. The disc turns only by whole twelfths, so every
 * drawing lands where the one before it stood, and phy leaps on the spot. It is a flat thing on a pin, with one angle and nothing to lock. It can be printed, cut out
 * and spun before a mirror.
 *
 * Lengths are in head units. On the printed sheet a unit is 0.088 mm, which makes the disc 190 mm across.
 */
(() => {
  const N = 12, MM = 0.088, INK = '#6d6a63', { PAPER, paint: { repaint, inPencil, Pencil } } = PhyFriends, LEGS = PhyFriends.GROUND.stand - PhyFriends.GROUND.sit;
  const RIM = 95 / MM, SLOT = 78 / MM, FLOOR = 42 / MM, HOLE = 3.7 / MM, HALF = 1.5 / MM, SIZE = 2 * RIM + 20; // FLOOR is the circle phy stands on: the least that keeps the twelve apart.
  const FAST = 12; // Twelfths a second.
  const ring = (r) => `M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0Z`;
  const slots = Array.from({ length: N }, (_, i) => { // Open at the rim, so that scissors reach them.
    const a = ((i + 0.5) / N) * 2 * Math.PI, at = (x, y) => `${(x * Math.cos(a) + y * Math.sin(a)).toFixed(1)} ${(x * Math.sin(a) - y * Math.cos(a)).toFixed(1)}`, out = Math.sqrt(RIM ** 2 - HALF ** 2);
    return { cut: `M${at(-HALF, out + 6)}L${at(-HALF, SLOT)}L${at(HALF, SLOT)}L${at(HALF, out + 6)}Z`, line: `M${at(-HALF, out)}L${at(-HALF, SLOT)}L${at(HALF, SLOT)}L${at(HALF, out)}` };
  });
  /** The rim between the slots, as an outline to cut along. */
  const outline = () => {
    const lean = Math.asin(HALF / RIM), at = (a) => `${(RIM * Math.sin(a)).toFixed(1)} ${(-RIM * Math.cos(a)).toFixed(1)}`;
    return slots.map(({ line }, i) => { const a = ((i + 0.5) / N) * 2 * Math.PI, b = a + (2 * Math.PI) / N; return `${line}M${at(a + lean)}A${RIM} ${RIM} 0 0 1 ${at(b - lean)}`; }).join('');
  };

  /** The disc on its pin, in the reader's hand: a drag turns it, and a flick or the button spins it until it runs down. */
  function hand({ piece, plate, play, filmed, calm }) {
    let at = 0, speed = 0, last = 0, held = null, runs = false;
    const show = () => { piece().turn(at); const top = ((Math.round(at) % N) + N) % N + 1; plate.setAttribute('aria-valuenow', top); plate.setAttribute('aria-valuetext', `drawing ${top} of ${N} is at the top`); };
    show();
    if (filmed) return show;
    for (const [name, value] of Object.entries({ tabindex: 0, role: 'slider', 'aria-label': 'the disc: the arrow keys turn it', 'aria-valuemin': 1, 'aria-valuemax': N })) plate.setAttribute(name, value);
    const spun = (time) => {
      const dt = Math.min(0.05, (time - last) / 1000); last = time;
      if (!held) { at += speed * dt; speed -= Math.sign(speed) * Math.min(Math.abs(speed), (0.7 + 0.12 * Math.abs(speed)) * dt); }
      show();
      if (held || Math.abs(speed) > 0.4) return void requestAnimationFrame(spun);
      at = Math.round(at); speed = 0; runs = false; play.textContent = 'spin it';
    };
    const start = () => { if (runs) return; runs = true; last = performance.now(); requestAnimationFrame(spun); };
    const step = (by) => { speed = 0; at = Math.round(at) + by; show(); };
    play.onclick = () => { if (calm.matches) step(1); else if (speed) speed = 0; else { speed = FAST; play.textContent = 'stop'; start(); } };
    const angle = (e) => { const b = plate.getBoundingClientRect(), [x, y] = piece().pin; return (Math.atan2(e.clientY - b.y - y, e.clientX - b.x - x) / Math.PI) * 6; };
    plate.onpointerdown = (e) => { if (e.button) return; plate.setPointerCapture(e.pointerId); plate.classList.add('held'); held = { angle: angle(e), time: e.timeStamp }; speed = 0; start(); };
    plate.onpointermove = (e) => {
      if (!held) return;
      const to = angle(e), by = to - held.angle - N * Math.round((to - held.angle) / N), dt = Math.max(4, e.timeStamp - held.time) / 1000;
      at += by; speed += (by / dt - speed) * Math.min(1, dt * 18); held = { angle: to, time: e.timeStamp };
    };
    plate.onpointerup = plate.onpointercancel = (e) => { if (!held) return; speed = calm.matches || e.timeStamp - held.time > 90 ? 0 : Math.max(-FAST, Math.min(FAST, speed)); held = null; plate.classList.remove('held'); };
    plate.onkeydown = (e) => { const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (by) { e.preventDefault(); step(by); } };
    document.querySelector('.print').onclick = () => piece().print();
    return show;
  }

  Pieces.define('disc', { verb: 'spin it', cast: ['phy'], fit: { across: 440, over: 415, ground: 0.5, shape: 0.94 }, light: 'own', controls: '<button type="button" class="btn quiet print">print it, to cut out</button>', hand }, ({ host, wide, tall }) => {
    const size = Math.min(wide, tall), DURATION = 9;
    host.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}" role="img" aria-label="a disc with twelve drawings of phy round it, each further through one leap" style="inset: ${(tall - size) / 2}px auto auto ${(wide - size) / 2}px; width: ${size}px; height: ${size}px"><defs></defs>`
      + `<mask id="cuts"><path d="${ring(RIM)}" fill="#fff"/><path d="${ring(HOLE)}${slots.map(({ cut }) => cut).join('')}" fill="#000"/></mask>`
      + `<rect x="${-RIM}" y="${-RIM}" width="${2 * RIM}" height="${2 * RIM}" fill="${PAPER}" mask="url(#cuts)"/><g>${inPencil('disc', '<g class="lines"></g><g class="leaps"></g>')}</g>`
      + `<g class="numbers">${slots.map((_, i) => `<text transform="rotate(${-30 * i})" y="${-FLOOR + 74}">${i + 1}</text>`).join('')}</g></svg>`;
    const svg = host.firstElementChild, all = svg.querySelector('.leaps'), pencil = new Pencil(svg, 'disc');
    repaint(svg.querySelector('.lines'), svg.querySelector('defs'), [{ line: INK, width: 4, d: outline() }, { line: INK, width: 4, d: ring(HOLE) }, { line: '#97938a', width: 3.4, d: ring(FLOOR) }], 'lines');
    for (let i = 0; i < N; i++) {
      const { rise = 0, squash = 0, share, ...pose } = PhyFriends.leap(-3.5 + (7 * i) / N), figure = PhyFriends.figure('phy', pose); // Beyond 3.5 either side phy only sits.
      const group = all.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'g')), high = 1 - squash;
      group.innerHTML = '<defs></defs><g></g>';
      repaint(group.lastElementChild, group.firstElementChild, figure.items, `leap${i}`);
      group.setAttribute('transform', `rotate(${-30 * i}) translate(0 ${(-FLOOR - rise + LEGS * (pose.stand || 0) - figure.ground * high).toFixed(1)}) scale(${(1 + squash * 0.5).toFixed(3)} ${high.toFixed(3)})`);
    }
    pencil.set(SIZE, 0, [-RIM, -RIM, 2 * RIM, 2 * RIM]);

    /** A sheet of A4 to print, whole on a letter sheet too. It carries the hand inside it where the page is served, and fetches it from the site where the page was opened from disk. */
    async function print() {
      const wide = 210 / MM, high = 297 / MM, mm = (v) => (v / MM).toFixed(1), reach = (RIM * Math.SQRT2).toFixed(0), file = new URL('../lib/style/site/fonts/ShantellSans-Latin.woff2', location.href);
      const face = file.protocol === 'file:' ? 'https://rareone0602.github.io/phy_friends/lib/style/site/fonts/ShantellSans-Latin.woff2'
        : await fetch(file).then((r) => r.blob()).then((blob) => new Promise((done) => { const read = new FileReader(); read.onload = () => done(read.result); read.readAsDataURL(blob); }));
      const grain = PhyFriends.still('phy', {}, { id: 'pencil', width: 0.6 * PhyFriends.VIEW.sit[2] }).match(/<filter[^]*?<\/filter>/)[0]
        .replace(/<filter [^>]*>/, `<filter id="pencil" x="-${reach}" y="-${reach}" width="${2 * reach}" height="${2 * reach}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">`);
      const text = (x, y, size, words) => `<text x="${mm(x)}" y="${mm(y)}" font-size="${mm(size)}">${words}</text>`;
      const waste = slots.map((_, i) => [81, 84, 87, 90, 93].map((r) => `<path transform="rotate(${30 * i + 15})" d="M${-HALF} ${-r / MM}L${HALF} ${-(r + 2) / MM}"/>`).join('')).join('');
      const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="${-wide / 2} ${-105 / MM} ${wide} ${high}"><title>phy, leaping: a disc to cut out</title>`
        + `<defs><style>@font-face { font-family: 'Shantell Sans'; font-weight: 300 800; src: url('${face}') format('woff2'); } text { font-family: 'Shantell Sans', sans-serif; font-weight: 300; font-variation-settings: 'INFM' 100, 'BNCE' 30; fill: #3d3c39; }</style>${grain}</defs>`
        + `<g fill="none" stroke="${INK}" stroke-width="3">${waste}<path d="M-20 0H20M0 -20V20"/></g>${inPencil('pencil', svg.querySelector('.pf-back').innerHTML)}`
        + `<g text-anchor="middle">${svg.querySelector('.numbers').innerHTML.replaceAll('<text ', '<text font-size="44" ')}${text(0, -13, 13, 'phy')}${text(0, 17, 4.6, 'phy\'s fwiends')}${text(0, 23, 3, 'rareone0602.github.io/phy_friends')}</g>`
        + text(-84, 113, 5, '1  Glue this to card, cut round it, and cut out the hatched slots.') + text(-84, 122, 5, '2  Push a pencil through the middle until the disc turns freely.')
        + text(-84, 131, 5, '3  Face a mirror, look through the slots from behind, and spin.') + text(-84, 144, 5, 'If phy leaps backwards, spin it the other way.') + '</svg>';
      const href = URL.createObjectURL(new Blob([sheet], { type: 'image/svg+xml' }));
      Object.assign(document.createElement('a'), { href, download: 'phy-disc.svg' }).click();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    }

    const turn = (at) => { const n = ((Math.round(at) % N) + N) % N; svg.style.transform = n ? `rotate(${30 * n}deg)` : ''; }; // One layer, turned whole: nothing is drawn again.
    return { scene: { svg, pencil }, turn, print, pin: [wide / 2, tall / 2], duration: DURATION, rest: 0, seek: (t) => turn(t * FAST) };
  });
})();
