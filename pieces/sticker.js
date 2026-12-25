/*
 * A friend as a picture that stands alone, with a white edge to cut along.
 *
 * A sticker is a file that leaves the page, which is neither the gallery nor a video, the two that owners have agreed to (cast.js). So it is phy's alone.
 */
(function (PF) {
  'use strict';
  PF.STICKERS = ['phy'];

  /** Saves a friend that is alive (live.js), as it is turned at this moment. */
  PF.sticker = async function sticker({ id: who, drawing }) {
    if (!PF.STICKERS.includes(who)) return;
    const { svg, id, group, view } = drawing, EDGE = 14, box = group.getBBox(), [x, y, w, h] = [box.x - EDGE, box.y - EDGE, box.width + 2 * EDGE, box.height + 2 * EDGE], size = 1200 / Math.max(w, h), reach = 600;
    const copy = svg.cloneNode(true), sheet = { width: Math.round(w * size), height: Math.round(h * size) };
    copy.querySelectorAll('.pf-construction, image').forEach((e) => e.remove()); copy.removeAttribute('style'); copy.children[2].removeAttribute('opacity');
    copy.querySelector('defs').innerHTML = PF.still(who, {}, { id, dark: true, width: view[2] * size }).match(/<filter[^]*?<\/filter>/)[0]
      .replace(/<filter [^>]*>/, `<filter id="${id}" x="${-reach}" y="${-reach}" width="${2 * reach}" height="${2 * reach}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">`)
      .replace(/stdDeviation="[\d.]+"/, 'stdDeviation="6"').replace(/slope="[\d.]+" intercept="[-\d.]+"/, 'slope="44" intercept="-4.53"');
    copy.querySelector('.pf-slant').setAttribute('transform', 'rotate(-40)'); copy.querySelector('.pf-back').setAttribute('transform', 'rotate(40)');
    for (const [name, value] of Object.entries({ viewBox: [x, y, w, h].join(' '), ...sheet })) copy.setAttribute(name, value);
    const image = Object.assign(new Image(), { src: `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}` }), canvas = Object.assign(document.createElement('canvas'), sheet);
    await image.decode();
    canvas.getContext('2d').drawImage(image, 0, 0, sheet.width, sheet.height);
    Object.assign(document.createElement('a'), { href: canvas.toDataURL(), download: `${who}.png` }).click();
  };
})(globalThis.PhyFriends);
