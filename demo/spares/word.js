/* Spare 16, the exact word. Two phrases, "probably" and "about even", each over its own scale from 0 to 100 and each
   set at the median of what 46 people took it to mean (zonination/perceptions, loaded first as
   PhySpares.perceptions). Every answer is one pencil touch, laid at exactly its number, so that answers that agree
   darken the paper by themselves: 38 of the 46 wrote 50 for "about even", which leaves one dark heap, while
   "probably" runs from 45 to 90 as a long smudge round its median of 75.

   The page says none of this, and nothing hints at it: the scales start bare. Pressing a phrase (a button, so Enter
   and Space press it too) lets its 46 answers fall onto its scale one by one, quickly, and pressing it again rubs
   them out. Under stillness (PhyFriends.live.still) every touch is there from the start, and a press lays or rubs
   them out at once. The touches are smudges about three points of the scale wide, centered on their answers.

   Each phrase is a disclosure button (aria-expanded), described by a line for a screen reader that says what its
   touches show whenever they are down, from the first load under stillness as well; laying them down also says it
   aloud once. */
(function () {
  'use strict';
  const figure = document.getElementById('spare-word');
  const data = window.PhySpares && window.PhySpares.perceptions;
  if (!figure || !data) return;

  const SVG = 'http://www.w3.org/2000/svg';
  const still = () => (window.PhyFriends && PhyFriends.live ? PhyFriends.live.still.matches
    : matchMedia('(prefers-reduced-motion: reduce)').matches);
  const PHRASES = [
    { words: 'probably', values: data.probably },
    { words: 'about even', values: data.aboutEven },
  ];
  const STAGGER_MS = 26;  // Between one touch's fall and the next: the 45 land in about a second and a quarter.

  const median = values => {
    const sorted = [...values].sort((a, b) => a - b), mid = sorted.length >> 1;
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  };

  // The touches' small variations (how high on the line each lands, its tilt and its length) come from a fixed seed,
  // so that the piece looks the same on every visit. Where a touch lands along the line never varies: it is the answer.
  function seeded(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // What a screen reader hears while a phrase's answers are down: their range, and the commonest answer.
  function summary({ words, values }) {
    const counts = new Map();
    for (const v of values) counts.set(v, (counts.get(v) || 0) + 1);
    const [mode, most] = [...counts].sort((a, b) => b[1] - a[1])[0];
    return `${words}: ${values.length} answers from ${Math.min(...values)} to ${Math.max(...values)}, ` +
      `${most} of them ${mode}, the median ${median(values)}.`;
  }

  let svg, layer, said, box = null;

  function build() {
    figure.setAttribute('role', 'group');
    figure.setAttribute('aria-label', 'what 46 people took "probably" and "about even" to mean, as a chance in 100, ' +
      'each answer a pencil mark on a scale from 0 to 100 (zonination/perceptions, 2015)');
    svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    layer = document.createElement('div');
    layer.className = 'phrases';
    said = document.createElement('p');
    said.className = 'sr';
    said.setAttribute('aria-live', 'polite');
    figure.append(svg, layer, said);
    for (const phrase of PHRASES) {
      const button = document.createElement('button');
      const description = document.createElement('span');
      description.className = 'sr';
      description.id = `spare-word-${phrase.words.replace(/\s+/g, '-')}`;
      button.type = 'button';
      button.textContent = phrase.words;
      button.setAttribute('aria-describedby', description.id);
      button.addEventListener('click', () => toggle(phrase));
      layer.append(button, description);
      Object.assign(phrase, { button, description, down: 0 });  // down: how many touches are down, in the file's order.
      show(phrase, false);
    }
    layout();
    if (still()) for (const phrase of PHRASES) { lay(phrase, phrase.values.length, false); show(phrase, true); }
    new ResizeObserver(() => {
      if (box && (box.w !== figure.clientWidth || box.h !== figure.clientHeight)) layout();
    }).observe(figure);
  }

  // Draws each phrase's scale and places its words; the touches are drawn afresh, as many as were down.
  function layout() {
    const w = figure.clientWidth, h = figure.clientHeight;
    const L = parseFloat(getComputedStyle(figure).getPropertyValue('--L')) || 32;
    const rules = Math.round(h / L), left = 16, right = w - 16;
    const X = v => left + v / 100 * (right - left);
    box = { w, h, L, X };
    let lines = '';
    PHRASES.forEach((phrase, i) => {
      // Each phrase sits on a rule with its scale gone over in pencil on the next; a blank rule parts the two.
      phrase.rule = 1 + 3 * i;
      phrase.y = (phrase.rule + 1) * L - 1;
      lines += `M${X(0)} ${phrase.y}H${X(100)}`;
      for (const v of [0, 50, 100]) lines += `M${X(v).toFixed(1)} ${phrase.y}v6`;
      phrase.button.style.left = `${X(median(phrase.values)).toFixed(1)}px`;
      phrase.button.style.top = `${(phrase.rule - 1) * L}px`;
    });
    const digits = [0, 50, 100].map(v =>
      `<text x="${X(v).toFixed(1)}" y="${rules * L - 1}" text-anchor="middle">${v}</text>`).join('');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `<path class="scale" d="${lines}"/>${digits}` + PHRASES.map(() => '<g class="touches"/>').join('');
    PHRASES.forEach((phrase, i) => {
      phrase.group = svg.querySelectorAll('.touches')[i];
      const down = phrase.down;
      phrase.down = 0;
      lay(phrase, down, false);
    });
  }

  // Lays the phrase's touches down up to the count-th, each falling a little way onto the line in turn, or all at once.
  function lay(phrase, count, falling) {
    const { X } = box;
    const random = seeded(phrase.words.length * 7919 + 17);
    for (let i = 0; i < phrase.down; i++) random(), random(), random();  // Keep each touch's draw from the seed.
    for (let i = phrase.down; i < count; i++) {
      const x = X(phrase.values[i]), y = phrase.y - 5 + (random() - 0.5) * 5;  // Just above the line, on it.
      const tilt = (random() - 0.5) * 6 * Math.PI / 180, half = Math.max(5, (X(1.6) - X(0)) * (0.85 + 0.3 * random()));
      const dx = half * Math.cos(tilt), dy = half * Math.sin(tilt);
      const touch = document.createElementNS(SVG, 'path');
      touch.setAttribute('d', `M${(x - dx).toFixed(2)} ${(y + dy).toFixed(2)}L${(x + dx).toFixed(2)} ${(y - dy).toFixed(2)}`);
      if (falling) {
        touch.classList.add('up');
        touch.style.transitionDelay = `${(i - phrase.down) * STAGGER_MS}ms`;
      }
      phrase.group.append(touch);
    }
    if (falling) {
      phrase.group.getBoundingClientRect();  // The touches start above the line before they fall.
      for (const touch of phrase.group.querySelectorAll('.up')) touch.classList.remove('up');
    }
    phrase.down = Math.max(phrase.down, count);
  }

  // Says whether the phrase's answers are down, and if so what they show, to a screen reader.
  function show(phrase, down) {
    phrase.button.setAttribute('aria-expanded', String(down));
    phrase.description.textContent = down ? summary(phrase) : '';
  }

  // Rubs the phrase's touches out down to the first `keep`.
  function rub(phrase, keep) {
    const touches = [...phrase.group.children].slice(keep);
    phrase.down = keep;
    if (still()) { touches.forEach(touch => touch.remove()); return; }
    for (const touch of touches) {
      touch.style.transitionDelay = '0ms';
      touch.classList.add('rubbed');
      touch.addEventListener('transitionend', () => touch.remove(), { once: true });
      setTimeout(() => touch.remove(), 600);  // In case no transition runs, as in a tab that is out of sight.
    }
  }

  function toggle(phrase) {
    const all = phrase.values.length;
    if (phrase.down < all) {
      lay(phrase, all, !still());
      show(phrase, true);
      said.textContent = summary(phrase);
    } else {
      rub(phrase, 0);
      show(phrase, false);
      said.textContent = '';
    }
  }

  // Nothing is drawn until the piece is near the window, or the page is printed.
  let built = false;
  const ensure = () => { if (!built) { built = true; build(); } };
  addEventListener('beforeprint', ensure);
  if (!('IntersectionObserver' in window)) { ensure(); return; }
  const near = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) { ensure(); near.disconnect(); }
  }, { rootMargin: '50% 0px' });
  near.observe(figure);
})();
