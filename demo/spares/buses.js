/* Spare 18, six buses. Two rows, each the wait for the next bus over one hour of a stop with six buses an hour: a
   sawtooth that jumps at each bus to the time until the next one and runs down to nothing as that one arrives, its
   area shaded. The area under a row is the total wait over the hour, so the mean wait of someone who turns up at a
   random time is that area over the hour: with gaps g_1 ... g_6 between buses (the last running round the hour to
   the first), it is the sum of g_i^2 / 2 over 60 minutes, sum g_i^2 / 120. The row above, in graphite, is the
   timetable kept, a bus every ten minutes: 6 * 100 / 120 = 5 min. The row below, in green, is the same six buses as
   the reader leaves them, its mean wait beside it, recomputed exactly as they move. Since the gaps always add up to
   60, the sum of their squares is least when they are equal, so nothing the reader does beats 5 min; and since a gap
   in whole minutes has a square of the same parity, and the gaps add up to an even 60, the wait with every bus on a
   whole minute is always a whole number of seconds. Every other bus eight minutes late, two minutes ahead of the
   next, gives gaps of 2 and 18 minutes: 3 * (4 + 324) / 120 = 8.2 min, shown as 8 min 12 s.

   No word on the page says so, and nothing hints at it: the green row starts as the timetable, and what bunching
   costs is for the reader's first drag to find. Each green bus can be dragged along the hour, a whole minute at a
   time and round the hour's end; to the keyboard each is a slider (arrows move it a minute, Page Up and Page Down
   five), and Enter or Space sends the row between the timetable and the pairs above. Under stillness
   (PhyFriends.live.still) the green row opens on the pairs, so that a still shows the difference, and it jumps
   rather than glides; a printed page shows the pairs too, unless the reader has moved the buses, when it shows them
   as the reader left them. */
(function () {
  'use strict';
  const figure = document.getElementById('spare-buses');
  if (!figure) return;

  const SVG = 'http://www.w3.org/2000/svg';
  const HOUR = 60;
  const TIMETABLE = [5, 15, 25, 35, 45, 55];
  const PAIRS = [13, 15, 33, 35, 53, 55];  // Every other bus eight minutes late, two minutes ahead of the next.
  const still = () => (window.PhyFriends && PhyFriends.live ? PhyFriends.live.still.matches
    : matchMedia('(prefers-reduced-motion: reduce)').matches);
  const wrap = m => ((m % HOUR) + HOUR) % HOUR;
  const minute = m => Math.round(wrap(m)) % HOUR;
  // The signed shortest way round the hour from a to b, in minutes.
  const way = (a, b) => { const d = wrap(b - a); return d > HOUR / 2 ? d - HOUR : d; };

  // The gaps between buses, in order round the hour.
  function gaps(times) {
    const sorted = times.map(wrap).sort((a, b) => a - b);
    return sorted.map((t, i) => (i + 1 < sorted.length ? sorted[i + 1] : sorted[0] + HOUR) - t);
  }
  // The mean wait in minutes for someone who arrives at a random time: the area under the sawtooth over the hour.
  const meanWait = times => gaps(times).reduce((sum, g) => sum + g * g, 0) / (2 * HOUR);
  // "5 min", "8 min 12 s": to the nearest second, which is exact whenever every bus is on a whole minute.
  function format(minutes) {
    const seconds = Math.round(minutes * 60), m = Math.floor(seconds / 60), s = seconds % 60;
    return s ? `${m} min ${s} s` : `${m} min`;
  }
  function spoken(minutes) {
    const seconds = Math.round(minutes * 60), m = Math.floor(seconds / 60), s = seconds % 60;
    return `${m} minute${m === 1 ? '' : 's'}` + (s ? ` ${s} second${s === 1 ? '' : 's'}` : '');
  }

  let svg, said, parts, box = null, buses = [], times = TIMETABLE.slice(), drag = null, tween = null, raf = 0;
  let sayTimer = 0, touched = false, printing = null;

  // Makes the drawing's parts once, so that a bus keeps its element, and with it the keyboard's focus, however often
  // the drawing is laid out again.
  function build() {
    figure.setAttribute('role', 'group');
    figure.setAttribute('aria-label', 'the wait for the next bus through one hour at a stop with six buses an hour: ' +
      'above, a bus every ten minutes, and below, six buses that can be moved, each row with its mean wait');
    svg = document.createElementNS(SVG, 'svg');
    said = document.createElement('p');
    said.className = 'sr';
    said.setAttribute('aria-live', 'polite');
    svg.innerHTML =
      '<path class="area kept"/><path class="area moved"/><path class="axis"/><path class="tooth kept"/>' +
      '<path class="tooth moved"/><g class="digits"></g><text class="wait kept"></text><text class="wait moved"></text>' +
      TIMETABLE.map((_, i) => `<g class="bus" tabindex="0" role="slider" aria-label="bus ${i + 1} of 6" ` +
        'aria-valuemin="0" aria-valuemax="59"><circle class="reach" r="16"/><circle class="halo" r="9.5"/>' +
        '<circle class="bead" r="4.5"/></g>').join('');
    figure.append(svg, said);
    if (still()) times = PAIRS.slice();
    const part = selector => svg.querySelector(selector);
    parts = {
      keptArea: part('.area.kept'), movedArea: part('.area.moved'), axis: part('.axis'), keptLine: part('.tooth.kept'),
      movedLine: part('.tooth.moved'), digits: part('.digits'), keptWait: part('.wait.kept'), movedWait: part('.wait.moved'),
    };
    buses = [...svg.querySelectorAll('.bus')];
    buses.forEach((bus, i) => {
      bus.addEventListener('pointerdown', grab);
      bus.addEventListener('keydown', event => key(event, i));
    });
    svg.addEventListener('pointermove', move);
    for (const type of ['pointerup', 'pointercancel']) svg.addEventListener(type, letGo);
    layout();
    new ResizeObserver(() => {
      if (box && (box.w !== figure.clientWidth || box.h !== figure.clientHeight)) layout();
    }).observe(figure);
  }

  // Lays the two rows out for the figure's size: each row's axis goes over a rule, the numbers sit on the rule under
  // the lower one, and each row's mean wait stands at its right end.
  function layout() {
    const w = figure.clientWidth, h = figure.clientHeight;
    const L = parseFloat(getComputedStyle(figure).getPropertyValue('--L')) || 32;
    const rules = Math.round(h / L), narrow = w < 520;
    // Room at the right for the longest mean wait the buses can give, "12 min 34 s" say, at its size.
    const left = 12, right = w - (narrow ? 92 : 120), label = right + (narrow ? 10 : 16);
    const X = m => left + m / HOUR * (right - left);
    const upper = 3 * L - 1, lower = (rules - 1) * L - 1;
    box = { w, h, X, left, right, upper, lower,
      perMinute: L / 5,                // The wait's scale while the longest gap fits under the upper row,
      room: lower - upper - 10 };      // and the height it may take.
    let ticks = `M${X(0)} ${upper}H${X(HOUR)}M${X(0)} ${lower}H${X(HOUR)}`, digits = '';
    for (const m of [0, 20, 40, 60]) {
      ticks += `M${X(m).toFixed(1)} ${lower}v6`;
      digits += `<text x="${X(m).toFixed(1)}" y="${rules * L - 1}" text-anchor="middle">${m}${m === HOUR ? ' min' : ''}</text>`;
    }
    for (const t of TIMETABLE) ticks += `M${X(t).toFixed(1)} ${upper}v6`;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    parts.axis.setAttribute('d', ticks);
    parts.digits.innerHTML = digits;
    for (const [text, y] of [[parts.keptWait, upper], [parts.movedWait, lower]]) {
      text.setAttribute('x', label);
      text.setAttribute('y', y);
    }
    draw();
  }

  // The sawtooth for one row: from the hour's start, running down to the first bus, then at each bus a jump to the
  // gap before the next, running down to it, and at the last a jump to the gap round the hour's end. Returns the
  // line and the closed area under it.
  function sawtooth(row, base, scale) {
    const { X } = box, sorted = row.map(wrap).sort((a, b) => a - b), Y = m => (base - m * scale).toFixed(1);
    let line = `M${X(0)} ${Y(sorted[0])}`;
    sorted.forEach((t, i) => {
      const next = i + 1 < sorted.length ? sorted[i + 1] : sorted[0] + HOUR;
      line += `L${X(t).toFixed(1)} ${base}V${Y(next - t)}`;
    });
    line += `L${X(HOUR)} ${Y(sorted[0])}`;
    return [line, `${line}V${base}H${X(0)}Z`];
  }

  // Both rows share one scale for the wait, so that their areas compare; it shrinks, for both, while the longest gap
  // would otherwise rise past the upper row.
  function draw() {
    const { X, upper, lower, room, perMinute } = box;
    const scale = Math.min(perMinute, room / Math.max(10, ...gaps(times)));
    const [keptLine, keptArea] = sawtooth(TIMETABLE, upper, scale), [movedLine, movedArea] = sawtooth(times, lower, scale);
    parts.keptLine.setAttribute('d', keptLine);
    parts.keptArea.setAttribute('d', keptArea);
    parts.movedLine.setAttribute('d', movedLine);
    parts.movedArea.setAttribute('d', movedArea);
    parts.keptWait.textContent = format(meanWait(TIMETABLE));
    parts.movedWait.textContent = format(meanWait(times));
    buses.forEach((bus, i) => {
      bus.setAttribute('transform', `translate(${X(wrap(times[i])).toFixed(1)} ${lower})`);
      const at = minute(times[i]);
      if (bus.getAttribute('aria-valuenow') !== String(at)) {
        bus.setAttribute('aria-valuenow', String(at));
        bus.setAttribute('aria-valuetext', `${at} minutes past the hour`);
      }
    });
  }

  // Says the green row's mean wait to a screen reader once the row has settled, from the times as drawn then.
  function say() {
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => {
      if (!tween) said.textContent = `mean wait ${spoken(meanWait(times))}`;
    }, 400);
  }

  // Takes bus i out of any glide under way, onto its nearest whole minute, and draws it there; the other buses glide
  // on to their places.
  function hold(i) {
    if (tween) {
      tween.moving.delete(i);
      if (!tween.moving.size) tween = null;
    }
    times[i] = minute(times[i]);
    draw();
  }

  // A press takes the bus nearest the pointer, so that the two of a pair can each be taken on a narrow screen.
  function grab(event) {
    if (event.button !== 0) return;
    touched = true;
    const { X } = box, x = pointerX(event);
    let best = 0;
    times.forEach((t, i) => { if (Math.abs(X(wrap(t)) - x) < Math.abs(X(wrap(times[best])) - x)) best = i; });
    hold(best);
    drag = { bus: best, from: times[best], x, id: event.pointerId };
    try { svg.setPointerCapture(event.pointerId); } catch { /* A pointer already gone needs no capture. */ }
    figure.classList.add('held');
    buses[best].focus({ preventScroll: true });
    event.preventDefault();
  }

  function move(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { left, right } = box;
    const at = minute(drag.from + (pointerX(event) - drag.x) / (right - left) * HOUR);
    if (at !== times[drag.bus]) { times[drag.bus] = at; draw(); }
  }

  function letGo(event) {
    if (!drag || event.pointerId !== drag.id) return;
    drag = null;
    figure.classList.remove('held');
    say();
  }

  // The pointer's x in the drawing's own units, which are the figure's pixels.
  function pointerX(event) {
    const rect = svg.getBoundingClientRect();
    return (event.clientX - rect.left) * (box.w / rect.width);
  }

  function key(event, i) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[event.key];
    const swap = event.key === 'Enter' || event.key === ' ';
    if (step === undefined && !swap) return;
    event.preventDefault();
    touched = true;
    if (step !== undefined) {
      hold(i);
      times[i] = wrap(times[i] + step);
      draw();
      say();
    } else {
      const kept = gaps(times).every(g => Math.abs(g - 10) < 1e-9);
      go(kept ? PAIRS : TIMETABLE, 900);
    }
  }

  // Moves every bus the short way round to its place in `to`: gliding over `ms`, or at once under stillness.
  function go(to, ms) {
    if (still()) { tween = null; times = to.slice(); draw(); say(); return; }
    const from = times.slice();
    tween = { from, by: from.map((t, i) => way(t, to[i])), to, start: performance.now(), ms, moving: new Set(to.keys()) };
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function frame(t) {
    raf = 0;
    if (!tween) return;
    const p = Math.min(1, (t - tween.start) / tween.ms), eased = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
    for (const i of tween.moving) times[i] = p >= 1 ? tween.to[i] : wrap(tween.from[i] + tween.by[i] * eased);
    if (p >= 1) tween = null;
    draw();
    if (tween) raf = requestAnimationFrame(frame);
    else say();
  }

  // A page printed before the reader has moved a bus shows the pairs, and the screen gets its own row back after.
  function forPrint(on) {
    if (on) {
      ensure();
      if (touched || printing) return;
      if (tween) { times = tween.to.slice(); tween = null; }
      printing = times;
      times = PAIRS.slice();
      draw();
    } else if (printing) {
      times = printing;
      printing = null;
      draw();
    }
  }

  // Nothing is drawn until the piece is near the window, or the page is printed.
  let built = false;
  const ensure = () => { if (!built) { built = true; build(); } };
  addEventListener('beforeprint', () => forPrint(true));
  addEventListener('afterprint', () => forPrint(false));
  matchMedia('print').addEventListener('change', event => forPrint(event.matches));
  if (!('IntersectionObserver' in window)) { ensure(); return; }
  const near = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) { ensure(); near.disconnect(); }
  }, { rootMargin: '50% 0px' });
  near.observe(figure);
})();
