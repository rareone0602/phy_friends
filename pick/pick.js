'use strict';
// The pick page (pick/index.html). The reader picks a front page and any of the toys, and may add a note; the picks
// are kept on this device once the reader changes them, so that a reload keeps them, and written out above the one
// primary button, which sends them to phy as one line of text: through the system's share sheet where there is one,
// with a quiet button beside it that copies the line instead, and otherwise by copying the line for the reader to
// paste. A front page is kept by its design's name, never its letter, so that a pick saved before the letters change
// can never come back as another design. A front page's picture opens large on a sheet over the page, with the same front page
// as a phone shows it beneath. The toys are the spares of demo/spares/, which mount themselves.
(function () {
  const KEY = 'phy-friends-pick';  // Where the picks are kept on the device.
  const RATIO = 1344 / 756;        // The width over the height of every front page's wide picture.
  const fronts = [...document.querySelectorAll('input[name="front"]')];
  const toys = [...document.querySelectorAll('input[name="toy"]')];
  const said = document.getElementById('said');
  const picks = document.getElementById('picks');
  const send = document.getElementById('send-picks');
  const sent = document.getElementById('sent');
  const copyInstead = document.getElementById('copy-picks');
  if (!fronts.length || !said || !picks || !send || !sent || !copyInstead) return;
  const canShare = typeof navigator.share === 'function';
  // Each design's letter on this page and its name, by the radio button's value (the design's name in the files).
  const designs = new Map(fronts.map(input => {
    const front = input.closest('.front');
    return [input.value, { letter: front.dataset.letter, name: front.querySelector('.name').textContent }];
  }));

  // ---- The picks

  function read() {
    const front = fronts.find(input => input.checked);
    return { front: front ? front.value : '', toys: toys.filter(input => input.checked).map(input => input.value),
             said: said.value.trim() };
  }

  // Joins items as prose does: "1", "1 and 4", "1, 4 and 6".
  function prose(items) {
    return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
  }

  // The picks in a few words, or '' when nothing is picked.
  function summary(p) {
    const parts = [];
    if (p.front) {
      const design = designs.get(p.front);
      parts.push(`front page ${design.letter} (${design.name})`);
    }
    if (p.toys.length) parts.push(`${p.toys.length > 1 ? 'toys' : 'toy'} ${prose(p.toys)}`);
    return parts.join('; ');
  }

  function message(p) {
    return `my picks for phy's fwiends: ${summary(p)}.${p.said ? ` ${p.said}` : ''}`;
  }

  function keep(p) {
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch (error) {  // Storage may be refused (a private window, or a page opened from disk); the picks still work.
    }
  }

  function restore() {
    let p = null;
    try {
      p = JSON.parse(localStorage.getItem(KEY) || 'null');
    } catch (error) {
      p = null;
    }
    if (!p || typeof p !== 'object') return;
    for (const input of fronts) input.checked = input.value === p.front;  // A name no design has, a letter say, picks none.
    for (const input of toys) input.checked = Array.isArray(p.toys) && p.toys.includes(input.value);
    if (typeof p.said === 'string') said.value = p.said;
  }

  function show() {
    const p = read(), words = summary(p);
    picks.className = words ? 'result' : 'empty';
    picks.textContent = words || 'nothing picked yet.';
    send.disabled = !words;
    copyInstead.hidden = !canShare || !words;
    sent.hidden = true;
  }

  // The reader changed the picks: show them, and keep them on the device.
  function changed() {
    show();
    keep(read());
  }

  function tell(words) {
    sent.textContent = words;
    sent.hidden = false;
  }

  // Copies text without the asynchronous clipboard, which a page opened from disk or an older browser may lack.
  function copyByHand(text) {
    const area = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    area.style.cssText = 'position: fixed; top: 0; left: 0; width: 1px; height: 1px; opacity: 0;';
    document.body.append(area);
    area.select();
    let done = false;
    try {
      done = document.execCommand('copy');
    } catch (error) {
      done = false;
    }
    area.remove();
    return done;
  }

  async function copyPicks() {
    const text = message(read());
    let copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (error) {
        copied = false;
      }
    }
    if (!copied) copied = copyByHand(text);
    tell(copied ? 'copied. paste it into a message to phy.' : `copy this and send it to phy: ${text}`);
  }

  // The share sheet says nothing of whether the picks reached phy, so the page claims nothing either: "copy instead"
  // stays beside the button for a reader whose sheet had nowhere to send them, or was closed.
  async function sendPicks() {
    if (!canShare) {
      await copyPicks();
      return;
    }
    try {
      await navigator.share({ text: message(read()) });
    } catch (error) {  // Closed, or nowhere to share to: "copy instead" is there.
      sent.hidden = true;
    }
  }

  restore();
  show();
  for (const input of [...fronts, ...toys]) input.addEventListener('change', changed);
  said.addEventListener('input', changed);
  send.addEventListener('click', sendPicks);
  copyInstead.addEventListener('click', copyPicks);

  // ---- The pictures, fitted to the column

  // Each front page's picture is as many whole rules tall as the column allows it at its own shape, from 3 to 12.
  function fit() {
    const L = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--L')) || 32;
    for (const figure of document.querySelectorAll('.front figure')) {
      const width = figure.clientWidth;
      if (width) figure.style.setProperty('--rules', String(Math.max(3, Math.min(12, Math.floor(width / RATIO / L)))));
    }
  }
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(document.querySelector('.fronts'));
  else addEventListener('resize', fit);

  // ---- A front page, large

  const dialog = document.getElementById('large');
  const title = document.getElementById('large-title');
  const wide = document.getElementById('large-wide');
  const phone = document.getElementById('large-phone');
  const close = document.getElementById('large-close');
  for (const button of document.querySelectorAll('.zoom')) {
    button.addEventListener('click', () => {
      const img = button.querySelector('img'), front = button.closest('.front');
      if (!dialog || typeof dialog.showModal !== 'function') {
        window.open(img.src, '_blank', 'noopener');
        return;
      }
      const letter = front.dataset.letter, name = front.querySelector('.name').textContent;
      title.textContent = `${letter} · ${name}`;
      wide.src = img.src;
      wide.alt = img.alt;
      phone.style.width = `${button.dataset.phoneWidth}px`;  // A phone's width, whatever the picture's pixels.
      phone.src = button.dataset.phone;
      phone.alt = `front page ${letter}, ${name}, as a phone shows it`;
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }
  if (dialog && close) {
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  }
})();
