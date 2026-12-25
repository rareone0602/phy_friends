/*
 * The frame of the films: a sheet to draw on and the global `film`, for a camera that waits for every frame (`tools/render.py film`, over tools/film.html). The site has
 * the films as they were shot (films.html), so no page of it loads this.
 *
 * A piece is a script beside this one. It says who is in it and how it is drawn:
 *
 *   Pieces.define('relay', { cast }, ({ host }) => ({ scene, duration, rest, keys, part, seek }));
 *
 * The sheet is 1280 by 720 of its own units. `seek(t)` draws it at a moment, and `keys`, [seconds, label], are the moments of its sheet of key frames;
 * `rest` is the one that its poster shows.
 */
globalThis.Pieces = (() => {
  'use strict';
  const { cast: { friends, host } } = PhyFriends, all = {};
  const define = (name, about, make) => { all[name] = { name, ...about, make }; };
  const handle = (id) => (id === host ? 'rareone0602' : friends[id].credit.handle);

  /** Settles once the pencils of a piece have the picture of their grain, or after three seconds without it. */
  async function ready({ scene, pencils = [scene.pencil] }) {
    await document.fonts.load('300 40px "Shantell Sans"');
    for (let i = 0; i < 60 && !pencils.every(({ grain }) => grain); i++) await new Promise((done) => { setTimeout(done, 50); });
  }

  /** Puts a piece on the sheet of the page. */
  function open(name) {
    const plate = document.querySelector('.plate');
    plate.classList.add(name);
    plate.innerHTML = '<div class="drawn"></div>';
    const piece = all[name].make({ host: plate.firstChild });
    piece.seek(0);
    globalThis.film = { fps: 30, size: [1280, 720], part: '', keys: [], ready: ready(piece), ...piece };
  }

  return { define, open, handle };
})();
