/* Spare 15, the zeros find the primes. Chebyshev's psi from 22.4 to 29.6 is drawn as a staircase in graphite: it
   climbs by log p at every power of a prime p, so by log 23 at 23, log 5 at 25 (5 squared), log 3 at 27 (3 cubed)
   and log 29 at 29. Over it, in green, runs von Mangoldt's explicit formula for the same function, built from the zeta
   function's nontrivial zeros alone, each taken with its conjugate:

     psi_0(x) = x - sum over zeros rho of x^rho / rho - log(2 pi) - log(1 - x^-2) / 2,

   where a pair rho = 1/2 + i gamma and its conjugate add 2 Re(x^rho / rho) = 2 sqrt(x) (cos(gamma log x) / 2 +
   gamma sin(gamma log x)) / (1/4 + gamma^2). No prime goes into the green line. With no zeros it is the smooth
   x - log(2 pi) - log(1 - x^-2) / 2. As zeros accumulate the sum converges to the staircase, though not
   monotonically: a single pair can take the line further away (at 25 the first pair moves it from 0.043 to 0.750
   off the middle of the step). With the first hundred it steps where the staircase steps, by nearly the same heights
   and close to the middle of each step (where psi_0 takes the mean of its two sides), with ripples left over from
   stopping the sum.

   The chart opens with the first thirty zeros in, so that a still of it already shows the green line rippling round
   the steps. Pressing and holding the chart adds zeros, faster the longer the hold, and a tap adds one; once all
   hundred are in, the next press takes them out again, down to none. A press the browser takes back for a scroll
   changes nothing. To the keyboard and a screen reader the chart is a slider over the number of zeros (arrows step
   by one, Page Up and Page Down by ten, Enter and Space run to the other end). Under stillness
   (PhyFriends.live.still) it opens on all hundred, every change is made at once, and a press acts when it is let
   go. */
(function () {
  'use strict';
  const figure = document.getElementById('spare-zeros');
  if (!figure) return;

  // The ordinates gamma of the first hundred zeros 1/2 + i gamma, from mpmath 1.4.1's zetazero(n) at 30 significant
  // digits, rounded to 12 decimals. They agree with Odlyzko's published table at every digit kept here, as checked for
  // the 1st (14.134725141734693790), 2nd (21.022039638771554993), 3rd (25.010857580145688763), 10th
  // (49.773832477672302181) and 100th (236.524229665816205802).
  const ZEROS = [
    14.134725141735, 21.022039638772, 25.010857580146, 30.424876125860, 32.935061587739, 37.586178158826,
    40.918719012147, 43.327073280915, 48.005150881167, 49.773832477672, 52.970321477714, 56.446247697063,
    59.347044002602, 60.831778524610, 65.112544048082, 67.079810529494, 69.546401711174, 72.067157674482,
    75.704690699084, 77.144840068875, 79.337375020249, 82.910380854086, 84.735492980517, 87.425274613125,
    88.809111207634, 92.491899270558, 94.651344040520, 95.870634228245, 98.831194218194, 101.317851005731,
    103.725538040478, 105.446623052326, 107.168611184276, 111.029535543170, 111.874659176993, 114.320220915453,
    116.226680320858, 118.790782865976, 121.370125002421, 122.946829293553, 124.256818554346, 127.516683879596,
    129.578704199956, 131.087688530933, 133.497737202998, 134.756509753374, 138.116042054533, 139.736208952121,
    141.123707404021, 143.111845807621, 146.000982486766, 147.422765342560, 150.053520420785, 150.925257612241,
    153.024693811199, 156.112909294238, 157.597591817594, 158.849988171420, 161.188964137596, 163.030709687182,
    165.537069187900, 167.184439978175, 169.094515415569, 169.911976479412, 173.411536519592, 174.754191523366,
    176.441434297710, 178.377407776100, 179.916484020257, 182.207078484366, 184.874467848388, 185.598783677707,
    187.228922583502, 189.416158656017, 192.026656360714, 193.079726603846, 195.265396679529, 196.876481840958,
    198.015309676252, 201.264751943704, 202.493594514141, 204.189671803105, 205.394697202163, 207.906258887806,
    209.576509716856, 211.690862595365, 213.347919359713, 214.547044783491, 216.169538508264, 219.067596349021,
    220.714918839314, 221.430705554693, 224.007000254604, 224.983324669582, 227.421444279679, 229.337413305525,
    231.250188700499, 231.987235253180, 233.693404178908, 236.524229665816,
  ];
  const COUNT = ZEROS.length;
  const REST = 30;  // The zeros in at rest: enough for the line to find the steps, few enough to leave it rippling.

  // The window on x, and on psi. Over every number of zeros from none to a hundred the green line stays between 18.87
  // and 29.01 here (checked on a grid of 1441 points), so the y window holds it without clipping.
  const X0 = 22.4, X1 = 29.6, Y0 = 18.6, Y1 = 29.3;
  const LOG_2PI = Math.log(2 * Math.PI);

  // Chebyshev's psi: the sum of log p over every prime power p^k up to x, from a sieve. Only the staircase uses it.
  function psi(x) {
    const top = Math.floor(x), composite = new Uint8Array(top + 1);
    let sum = 0;
    for (let p = 2; p <= top; p++) {
      if (composite[p]) continue;
      for (let m = p * p; m <= top; m += p) composite[m] = 1;
      for (let power = p; power <= top; power *= p) sum += Math.log(p);
    }
    return sum;
  }

  const SVG = 'http://www.w3.org/2000/svg';
  const still = () => (window.PhyFriends && PhyFriends.live ? PhyFriends.live.still.matches
    : matchMedia('(prefers-reduced-motion: reduce)').matches);

  let svg = null, curve = null;
  let box = null;        // The layout: width, height, the maps from x and psi to pixels, and the sampled terms.
  let n = REST;       // How many zeros are in, as a real number while a zero is still easing in.
  let dir = 1;           // Whether a press adds zeros (1) or takes them out (-1); it turns at either end.
  let holding = false, heldSince = 0, heldFrom = 0, tween = null, raf = 0, last = 0;
  let pending = false;   // A press under stillness, carried out when it is let go.

  function build() {
    svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('role', 'slider');
    svg.setAttribute('tabindex', '0');
    svg.setAttribute('aria-label', "Chebyshev's psi function from 22.4 to 29.6, drawn as a staircase, and beside it a " +
      'curve built from the zeros of the Riemann zeta function');
    svg.setAttribute('aria-valuemin', '0');
    svg.setAttribute('aria-valuemax', String(COUNT));
    figure.append(svg);
    if (still()) { n = COUNT; dir = -1; }
    layout();
    svg.addEventListener('pointerdown', press);
    for (const type of ['pointerup', 'lostpointercapture']) svg.addEventListener(type, release);
    svg.addEventListener('pointercancel', cancel);
    svg.addEventListener('contextmenu', event => event.preventDefault());  // A long press on a phone is a hold here.
    svg.addEventListener('keydown', key);
    new ResizeObserver(() => {
      if (box && (box.w !== figure.clientWidth || box.h !== figure.clientHeight)) layout();
    }).observe(figure);
  }

  // Lays the chart out for the figure's size and samples every zero's term at each x of the curve, so that a frame
  // only weighs and sums them.
  function layout() {
    const w = figure.clientWidth, h = figure.clientHeight;
    const L = parseFloat(getComputedStyle(figure).getPropertyValue('--L')) || 32;
    const rules = Math.round(h / L);
    // The axis goes over the last rule but one, and its numbers sit on the last.
    const axis = (rules - 1) * L - 1, left = 4, right = w - 4, top = L * 0.6, bottom = axis - 14;
    const X = x => left + (x - X0) / (X1 - X0) * (right - left);
    const Y = y => bottom - (y - Y0) / (Y1 - Y0) * (bottom - top);
    const samples = Math.max(300, Math.min(1400, Math.round((right - left) * 1.5)));
    const xs = new Float64Array(samples + 1), base = new Float64Array(samples + 1);
    const terms = new Float64Array(COUNT * (samples + 1));
    for (let i = 0; i <= samples; i++) {
      const x = X0 + (X1 - X0) * i / samples, u = Math.log(x), r = 2 * Math.sqrt(x);
      xs[i] = X(x);
      base[i] = x - LOG_2PI - 0.5 * Math.log(1 - x ** -2);
      for (let k = 0; k < COUNT; k++) {
        const g = ZEROS[k];
        terms[k * (samples + 1) + i] = r * (0.5 * Math.cos(g * u) + g * Math.sin(g * u)) / (0.25 + g * g);
      }
    }
    box = { w, h, X, Y, xs, base, terms, samples };

    // The staircase, with true verticals at the prime powers.
    let stairs = `M${X(X0).toFixed(1)} ${Y(psi(X0)).toFixed(1)}`;
    for (let k = Math.ceil(X0); k <= X1; k++) {
      const before = psi(k - 0.5), after = psi(k);
      if (after !== before) stairs += `H${X(k).toFixed(1)}V${Y(after).toFixed(1)}`;
    }
    stairs += `H${X(X1).toFixed(1)}`;
    let ticks = `M${X(X0).toFixed(1)} ${axis}H${X(X1).toFixed(1)}`, digits = '';
    for (let k = Math.ceil(X0); k <= X1; k++) {
      ticks += `M${X(k).toFixed(1)} ${axis}v6`;
      digits += `<text x="${X(k).toFixed(1)}" y="${rules * L - 1}" text-anchor="middle">${k}</text>`;
    }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `<path class="axis" d="${ticks}"/>${digits}<path class="stairs" d="${stairs}"/><path class="zeros"/>`;
    curve = svg.querySelector('.zeros');
    draw();
  }

  // Draws the green line with n zeros in: each zero in full, and the next one in part while it eases in.
  function draw() {
    const { xs, base, terms, samples, Y } = box;
    const whole = Math.floor(n), part = n - whole, size = samples + 1;
    const y = Float64Array.from(base);
    for (let k = 0; k < Math.min(COUNT, Math.ceil(n)); k++) {
      const weight = k < whole ? 1 : part, row = k * size;
      for (let i = 0; i < size; i++) y[i] -= weight * terms[row + i];
    }
    let d = '';
    for (let i = 0; i < size; i++) d += `${i ? 'L' : 'M'}${xs[i].toFixed(1)} ${Y(y[i]).toFixed(1)}`;
    curve.setAttribute('d', d);
    const count = Math.round(n);
    if (svg.getAttribute('aria-valuenow') !== String(count)) {
      svg.setAttribute('aria-valuenow', String(count));
      svg.setAttribute('aria-valuetext', count === 0 ? 'no zeros' : count === 1 ? 'one zero' : `${count} zeros`);
    }
  }

  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  function frame(t) {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000));
    last = t;
    if (holding) {
      // Six zeros a second at first, and forty more each second held: a tap adds one, and a hold of about two
      // seconds brings in all hundred.
      const held = (t - heldSince) / 1000;
      n = Math.min(COUNT, Math.max(0, n + dir * (6 + 40 * held) * dt));
    } else if (tween) {
      const p = Math.min(1, (t - tween.start) / tween.duration);
      const eased = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
      n = tween.from + (tween.to - tween.from) * eased;
      if (p >= 1) { n = tween.to; tween = null; turn(); }
    }
    draw();
    if (holding || tween) raf = requestAnimationFrame(frame);
  }

  // At either end, the next press goes the other way.
  function turn() {
    if (n >= COUNT) dir = -1;
    else if (n <= 0) dir = 1;
  }

  // Moves to `to` zeros: eased, in a time that grows with the distance, or at once under stillness.
  function go(to) {
    to = Math.max(0, Math.min(COUNT, to));
    if (still()) { tween = null; n = to; turn(); draw(); return; }
    const distance = Math.abs(to - n);
    if (distance === 0) return;
    tween = { from: n, to, start: performance.now(), duration: Math.min(1800, 140 + 18 * distance) };
    run();
  }

  function press(event) {
    if (event.button !== 0) return;
    try { svg.setPointerCapture(event.pointerId); } catch { /* A pointer already gone needs no capture. */ }
    if (still()) { pending = true; return; }
    tween = null;
    holding = true;
    heldSince = performance.now();
    heldFrom = n;
    run();
  }

  // On letting go, the zero coming in comes in whole, or the one going out goes out whole, and a press moves by one
  // zero at least: a tap shorter than a frame has added nothing yet, and still adds one.
  function release() {
    if (pending) { pending = false; go(dir > 0 ? COUNT : 0); return; }
    if (!holding) return;
    holding = false;
    go(dir > 0 ? Math.max(Math.ceil(n - 1e-9), Math.floor(heldFrom + 1e-9) + 1)
      : Math.min(Math.floor(n + 1e-9), Math.ceil(heldFrom - 1e-9) - 1));
    if (!tween) turn();
  }

  // A press the browser takes back, as when a scroll begins on the chart, changes nothing: the chart goes back to the
  // zeros it had when it was pressed.
  function cancel() {
    pending = false;
    if (!holding) return;
    holding = false;
    tween = null;
    n = heldFrom;
    draw();
  }

  function key(event) {
    const at = tween ? tween.to : Math.round(n);
    const to = {
      ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1,
      PageUp: at + 10, PageDown: at - 10, Home: 0, End: COUNT,
      Enter: dir > 0 ? COUNT : 0, ' ': dir > 0 ? COUNT : 0,
    }[event.key];
    if (to === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    go(to);
  }

  // Nothing is drawn until the chart is near the window, or the page is printed.
  let built = false;
  const ensure = () => { if (!built) { built = true; build(); } };
  addEventListener('beforeprint', ensure);
  if (!('IntersectionObserver' in window)) { ensure(); return; }
  const near = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) { ensure(); near.disconnect(); }
  }, { rootMargin: '50% 0px' });
  near.observe(figure);
})();
