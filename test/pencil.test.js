// Tests for the pencil texture's bitmap (lib/fwiends/src/phyfriends.js), which a live rig shows in place of the
// texture's filter: it must have the grain of the filter as the browser draws it, in each of the
// variants that a page that boils cycles through.
(function () {
  'use strict';
  const PF = PhyFriends;

  test('the pencil bitmap has the grain of the texture it stands in for, in every variant', async () => {
    const [x, y, w, h, density] = [-100, -100, 200, 200, 2];
    const levels = [];
    for (let variant = 0; variant < PF.pencil.settings.variants; variant++) {
      levels.push(await pixelsOf(await PF.pencil.bitmap(x, y, w, h, density, variant), w * density, h * density));
      const bitmap = grainOf(levels[variant]);
      const texture = grainOf(await pixelsOf(PF.pencil.texture(x, y, w, h, variant), w * density, h * density));
      const where = `in variant ${variant}`;
      assert(Math.abs(bitmap.mean - texture.mean) < 2, `mean ${bitmap.mean} against ${texture.mean} ${where}`);
      assert(Math.abs(bitmap.spread - texture.spread) < 3, `spread ${bitmap.spread} against ${texture.spread} ${where}`);
      assert(Math.abs(bitmap.paper - texture.paper) < 0.01, `paper let through ${bitmap.paper} against ${texture.paper} ${where}`);
    }
    const differing = levels[1].filter((v, i) => Math.abs(v - levels[0][i]) > 32).length / levels[0].length;
    assert(differing > 0.2, `variant 1 differs from variant 0 in only ${differing} of its pixels`);
  });

  test('the boil steps on the frame on which it is due, at the house rate unless given another', () => {
    const { boilStep, variantAt, settings } = PhyFriends.pencil;
    assertEqual([boilStep(405 / 30, 26 / 3), variantAt(405 / 30, 26 / 3), variantAt(405 / 30, 0)], [117, 117 % settings.variants, 0]);
    assertEqual(boilStep(1), settings.boil);
  });

  test('a rig shows the variant of the texture it is set to', () => {
    support.withBoxSync(el => {
      const rig = PF.mount(el, 'phy', { bitmap: false });
      const image = rig.svg.querySelector('image[data-pf-texture]');
      const sheet = ['x', 'y', 'width', 'height'].map(name => +image.getAttribute(name));
      assertEqual(image.getAttribute('href'), PF.pencil.texture(...sheet, 0));
      rig.setTexture(2);
      assertEqual(image.getAttribute('href'), PF.pencil.texture(...sheet, 2));
      rig.setTexture(0);
      assertEqual(image.getAttribute('href'), PF.pencil.texture(...sheet, 0));
    });
  });

  // A live rig's size is watched, so that its bitmap stays sharp, until it leaves the page; one that leaves without ever
  // having been laid out has no resize to say so. The watching is seen through ResizeObserver's own methods.
  test('a rig mounted where another was, or removed before it was ever laid out, is watched no more', () => {
    const { observe, unobserve } = ResizeObserver.prototype, watched = new Set();
    ResizeObserver.prototype.observe = function (target, options) { watched.add(target); return observe.call(this, target, options); };
    ResizeObserver.prototype.unobserve = function (target) { watched.delete(target); return unobserve.call(this, target); };
    const hidden = document.body.appendChild(document.createElement('div'));
    hidden.style.display = 'none';
    try {
      const first = PF.mount(hidden, 'phy').svg, second = PF.mount(hidden, 'phy').svg;
      assert(!watched.has(first) && watched.has(second), 'the rig mounted in its place replaces it');
      hidden.remove();
      const shown = support.withBoxSync(box => PF.mount(box, 'phy').svg);
      assert(!watched.has(second), 'a rig removed while hidden is forgotten at the next mount');
      assert(watched.has(shown), 'that mount is watched');
      const off = PF.mount(document.createElement('div'), 'phy').svg;
      support.withBoxSync(box => PF.mount(box, 'phy'));
      assert(watched.has(off), 'a rig mounted off the page stays watched, since it may yet be put on it');
    } finally {
      Object.assign(ResizeObserver.prototype, { observe, unobserve });
      hidden.remove();
    }
  });

  // A character drawn on the page has no background, so that the pencil shows the page's paper, and a sheet of paper
  // cut to its outline that the kit shows only where the page's paper cannot show through: on the dark sheet and in
  // forced colors (lib/style/site/pencil.css).
  test('a character drawn on the page carries a cut-out of paper and no background', () => {
    const box = document.createElement('div');
    box.innerHTML = PF.render('phy', { bg: 'page' });
    assertEqual(box.querySelectorAll('use.pf-cutout').length, 1, 'cut-outs on the page');
    assertEqual(box.querySelectorAll('svg > rect').length, 0, 'backgrounds on the page');
    box.innerHTML = PF.render('phy', { bg: false });
    assertEqual(box.querySelectorAll('use.pf-cutout').length, 0, 'cut-outs with no background');
    box.innerHTML = PF.render('phy', { bg: '#1c1d21' });
    assertEqual(box.querySelectorAll('use.pf-cutout').length, 0, 'cut-outs the page may hide, on a background of its own');
  });

  // Safari masks each shape of a masked group on its own unless what the mask holds is an isolated
  // group, and the parts under a part then show through the pencil's gaps. Chrome, which runs these
  // tests, masks the group whole either way, so the structure is checked rather than the pixels.
  test('the pencil masks one isolated group, for a character and for a prop', () => {
    const renders = { character: PF.render('phy'), prop: PF.pencil.svg('<rect width="10" height="10"/>', { w: 10, h: 10 }) };
    for (const [what, markup] of Object.entries(renders)) {
      const box = document.createElement('div');
      box.innerHTML = markup;  // As mount() puts a render on the page.
      // Other masks (an arm under a scarf) lie inside the drawing; the pencil's is the one round all of it.
      const masked = [...box.querySelectorAll('[mask]')].filter(n => /-pencil\)$/.test(n.getAttribute('mask')));
      assertEqual(masked.length, 1, `masked groups in the ${what}`);
      const held = [...masked[0].children];
      assert(held.length === 1 && /isolation:\s*isolate/.test(held[0].getAttribute('style') || ''),
        `the ${what}'s mask does not hold exactly one isolated group`);
    }
  });

  test('pencil.clear revokes cached blob URLs that no live rig displays', async () => {
    const revoke = URL.revokeObjectURL, revoked = [];
    URL.revokeObjectURL = function (url) { revoked.push(url); return revoke.call(this, url); };
    try {
      const url = await PF.pencil.bitmap(-50, -50, 100, 100, 1, 0);
      PF.pencil.clear();
      assert(revoked.includes(url), 'clear revokes an unused cached bitmap');
      const again = await PF.pencil.bitmap(-50, -50, 100, 100, 1, 0);
      assert(again !== url, 'a cleared bitmap is regenerated on the next request');
      PF.pencil.clear();
    } finally {
      URL.revokeObjectURL = revoke;
    }
  });

  // The gray levels of an image drawn over black, as the rig's mask reads it.
  async function pixelsOf(src, width, height) {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = src;
    });
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    const { data } = context.getImageData(0, 0, width, height);
    return data.filter((_, i) => i % 4 === 0);
  }

  // The mean and the standard deviation of the gray levels, and the share of pixels that let the paper through.
  function grainOf(levels) {
    const mean = levels.reduce((sum, v) => sum + v, 0) / levels.length;
    const spread = Math.sqrt(levels.reduce((sum, v) => sum + (v - mean) ** 2, 0) / levels.length);
    const paper = levels.filter(v => v < 128).length / levels.length;
    return { mean, spread, paper };
  }
})();
