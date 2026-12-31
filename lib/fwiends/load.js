/*
 * Loads the library, the cast and every friend in it, in order, as classic scripts, so that a page works
 * from disk as it does from a server. One tag does it: <script src="lib/fwiends/load.js"></script>.
 * `?only=phy,terry` on the page's address, or data-only on the tag, loads just those friends. src/physics.js is not
 * among them: a page that lifts, spins or rolls a friend has a tag for it after this one.
 */
(function () {
  'use strict';
  const here = document.currentScript, base = here.src.slice(0, here.src.lastIndexOf('/') + 1);
  const tag = (path) => `<script src="${base}${path}"><\/script>`;
  const parts = ['color', 'space', 'contour', 'ball', 'fur', 'tube', 'sheet', 'face', 'order', 'figure', 'block', 'cast', 'paint', 'motion', 'run', 'scene', 'workings', 'sprite', 'painter', 'live', 'wave'];
  const only = new URLSearchParams(location.search).get('only') ?? here.dataset.only ?? '';
  globalThis.loadFriends = () => {
    const wanted = only ? only.split(',') : PhyFriends.cast.order;
    document.write(wanted.map((id) => tag(`characters/${id}/${id}.js`)).join(''));
  };
  document.write(parts.map((name) => tag(`src/${name}.js`)).join('') + tag('characters/cast.js') + '<script>loadFriends()<\/script>');
})();
