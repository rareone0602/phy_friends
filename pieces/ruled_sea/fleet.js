/*
 * The fleet: what each friend brings to the sea. All of it is taken from how the friend is drawn, which its owner gave: colors of its palette by
 * name, and what it wears. Nobody is given a word, a story or a temper.
 *
 *   ink     the color of its rule, on the page and in the light of its lamp
 *   sheet   the paper its boat is folded from: a color of its palette, thinned to a tint
 *   hand    how it would draw one rule (sea.js, HANDS)
 *   does    what it does when a light reaches it, as a pose at `t` seconds
 *   brings  what comes of it on the page about its boat (voyage.js)
 */
(function (RS) {
  'use strict';
  const PF = globalThis.PhyFriends, { smooth, clamp } = PF.space;

  /** From 0 to 1 and back, between two times. */
  const between = (t, from, to, ease = 0.35) => smooth(from, from + ease, t) * (1 - smooth(to - ease, to, t));
  const feel = (name, k) => (k > 0.01 ? { feel: name, strength: k } : {});
  const waves = (t, k, side = 'R', high = [92, 18, 26]) => ({ arms: { [side]: { to: [high[0] + 13 * Math.sin(t * 9), high[1] - 5 * Math.cos(t * 9), high[2]], k } } });
  const both = (t, k) => ({ arms: { L: { to: [94 + 11 * Math.sin(t * 9), 8, 24], k }, R: { to: [94 - 11 * Math.sin(t * 9), 8, 24], k } } });
  const hops = (t, from, high, each = 0.62, n = 2) => { const u = (t - from) / each; return u < 0 || u > n ? 0 : high * 4 * (u % 1) * (1 - (u % 1)); };

  const FLEET = {
    jiaoyue: { ink: 'purple', sheet: 'glow', hand: 'moons', brings: 'moon', // The big purple tail does the talking.
      does: (t) => { const k = between(t, 0.3, 4.6); return { ...feel('happy', between(t, 0.5, 3.4)), ...waves(t, k), tail: 8 + 30 * Math.sin(t * 8.5) * between(t, 0.2, 5.5), hop: hops(t, 0.5, 26) }; } },
    howdi: { ink: 'glow', sheet: 'ice', hand: 'wind', brings: 'howl',
      does: (t) => { const k = between(t, 1.2, 3.8); return { head: { pitch: 27 * k }, ears: 12 * k, mouth: k > 0.5 ? 'o' : undefined, blink: 0.95 * k, ...both(t, between(t, 0.1, 1.2, 0.25)), tail: 10 * Math.sin(t * 6) }; } },
    yuanyuan: { ink: 'red', sheet: 'pale', hand: 'cord', brings: 'firework',
      does: (t) => { const k = between(t, 0.7, 4.2); return { ...feel('surprised', between(t, 0.7, 1.5, 0.2) * 0.9), ...(t > 1.5 ? feel('pleased', between(t, 1.6, 4.4)) : {}), head: { pitch: 20 * k, yaw: 6 * k }, look: [0, -0.8 * k], tail: 14 * Math.sin(t * 3) }; } },
    phy: { ink: 'iris', sheet: 'white', hand: 'crumbs', brings: 'rings',
      does: (t) => ({ ...feel('happy', between(t, 0.4, 3.2)), ...waves(t, between(t, 0.2, 3.6)), tail: 8 + 18 * Math.sin(t * 7) * between(t, 0, 4), hop: hops(t, 0.4, 22) }) },
    fruit: { ink: 'hair', sheet: 'mask', hand: 'wings', brings: 'howl',
      does: (t) => { const k = between(t, 1.5, 4.0); return { head: { pitch: 26 * k }, ears: 10 * k, mouth: k > 0.5 ? 'o' : undefined, blink: 0.95 * k, hop: hops(t, 0.2, 30, 0.7, 1), ...waves(t, between(t, 0.1, 1.3)) }; } },
    yuda: { ink: 'fur', sheet: 'blush', hand: 'wave', brings: 'howl',
      does: (t) => { const k = between(t, 1.8, 4.3); return { head: { pitch: 26 * k }, ears: 10 * k, mouth: k > 0.5 ? 'o' : undefined, blink: 0.95 * k, ...waves(t, between(t, 0.2, 1.6)), tail: 14 * Math.sin(t * 7) }; } },
    terry: { ink: 'felt', sheet: 'fur', hand: 'stitches', brings: 'bounce',
      does: (t) => { const h = hops(t, 0.2, 46, 0.7, 4); return { hop: h, squash: h < 6 && t > 0.2 && t < 3 ? 0.10 : 0, ears: -h * 0.75, ...feel('laugh', between(t, 0.3, 3.2)) }; } },
    brian: { ink: 'rust', sheet: 'white', hand: 'type', brings: 'planes',
      does: (t) => ({ ...waves(t, between(t, 0.2, 3.4), 'R', [70, -34, 34]), ...feel('pleased', between(t, 0.6, 3.6)), head: { roll: 8 * between(t, 0.4, 3.2) } }) }, // A paw to the brim of his cap.
    mumuyou: { ink: 'iris', sheet: 'hair', hand: 'lozenges', brings: 'diamonds',
      does: (t) => ({ ...feel('shy', between(t, 0.3, 3.6)), tail: 16 * Math.sin(t * 5) }) },
    kevin: { ink: 'blue', sheet: 'fur', hand: 'bolt', brings: 'sparks',
      does: (t) => ({ ...feel('surprised', between(t, 0.15, 1.0, 0.12)), ...(t > 1 ? feel('happy', between(t, 1.0, 3.6)) : {}), hop: hops(t, 0.15, 40, 0.5, 1), tail: 12 + 20 * Math.sin(t * 9) * between(t, 1, 4) }) },
    bardell: { ink: 'crimson', sheet: 'cream', hand: 'syrup', brings: 'leaves',
      does: (t) => ({ ...feel('laugh', between(t, 0.4, 3.0)), tail: 8 + 30 * Math.sin(t * 11) * between(t, 0.1, 4.5), hop: hops(t, 0.3, 18, 0.45, 4) }) },
    weiwei: { ink: 'brown', sheet: 'peach', hand: 'brush', brings: 'embers',
      does: (t) => ({ ...feel('happy', between(t, 0.4, 3.6)), ...waves(t, between(t, 0.3, 3.4)), tail: { yaw: 26 * Math.sin(t * 3.4) * between(t, 0, 4.6), pitch: -10 } }) },
    mosing: { ink: 'fur', sheet: 'white', hand: 'spots', brings: 'breath',
      does: (t) => { const k = between(t, 0.9, 2.9); return { head: { pitch: 14 * k, yaw: 16 * k }, mouth: k > 0.5 ? 'o' : undefined, ears: -10 * k, ...(t > 3 ? feel('pleased', between(t, 3.0, 5.0)) : {}), tail: 16 * Math.sin(t * 4) }; } },
    yawei: { ink: 'teal', sheet: 'mist', hand: 'bands', brings: 'clouds',
      does: (t) => { const k = between(t, 0.8, 2.8); return { head: { pitch: 16 * k, yaw: -14 * k }, mouth: k > 0.5 ? 'o' : undefined, ...(t > 2.8 ? feel('happy', between(t, 2.8, 4.8)) : {}), tail: 14 * Math.sin(t * 4) }; } },
    cowosus: { ink: 'leaf', sheet: 'gold', hand: 'leaves', brings: 'pineapple',
      does: (t) => ({ ...feel('happy', between(t, 0.3, 3.4)), ...both(t, between(t, 0.2, 2.6)), hop: hops(t, 0.3, 30, 0.6, 3), tail: 24 * Math.sin(t * 9) * between(t, 0, 4) }) },
    raze: { ink: 'teal', sheet: 'hood', hand: 'sound', brings: 'beat',
      does: (t) => { const k = between(t, 0.3, 5.0), beat = Math.sin(t * 2 * Math.PI * 1.7); return { ...feel('pleased', k), head: { pitch: 9 * k * beat, roll: 5 * k * Math.sin(t * Math.PI * 1.7) }, crouch: 3 * k * Math.max(0, beat), tail: 14 * beat * k }; } },
    tanyuan: { ink: 'hoodie', sheet: 'white', hand: 'beads', brings: 'bubbles',
      does: (t) => ({ ...feel('curious', between(t, 0.4, 2.2)), ...(t > 2.2 ? feel('happy', between(t, 2.2, 4.4)) : {}), tail: 8 + 24 * Math.sin(t * 9) * between(t, 1.8, 5) }) },
    alfie: { ink: 'red', sheet: 'blush', hand: 'tabby', brings: 'fish',
      does: (t) => { const u = clamp((t - 0.7) / 1.5, 0, 1), k = between(t, 0.4, 2.8); return { ...feel('surprised', between(t, 0.7, 2.0, 0.2) * 0.9), ...(t > 2.4 ? feel('pleased', between(t, 2.4, 4.4)) : {}), head: { yaw: (-34 + 68 * u) * k, pitch: 40 * u * (1 - u) * k }, look: [(-1 + 2 * u) * k, 0], tail: 12 * Math.sin(t * 7) }; } },
    teni: { ink: 'teal', sheet: 'fur', hand: 'diamonds', brings: 'snow',
      does: (t) => ({ ...feel('happy', between(t, 1.6, 4.2)), head: { pitch: 15 * between(t, 0.2, 1.8) }, arms: { R: { to: [66, 30, 48], k: between(t, 0.4, 3.8) } }, tail: 12 * Math.sin(t * 3) }) },
    whitedeer: { ink: 'navy', sheet: 'white', hand: 'collar', brings: 'gulls',
      does: (t) => ({ arms: { R: { to: [56, -34, 44], k: between(t, 0.25, 2.8, 0.25) } }, ...(t > 2.7 ? feel('happy', between(t, 2.7, 4.6)) : {}), head: { pitch: 4 * between(t, 0.25, 2.8) } }) }, // A sailor's salute.
    claude: { ink: 'fur', sheet: 'laptop', hand: 'code', brings: 'nothing',
      does: (t) => ({ arms: { R: 34 * between(t, 0.7, 3.0) * (1 + 0.5 * Math.sin(t * 9)), L: 0 }, look: [0, -0.4 * between(t, 0.4, 3)], feel: t > 0.8 && t < 3 ? 'happy' : 'plain' }) },
  };

  const parts = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  /** A color of a friend's palette, dark enough to be read as a line on paper. */
  function inkOf(id, dusk = false) { const [L, C, h] = PF.toOklch(PF.specOf(id).palette[FLEET[id].ink]); return parts(PF.toHex([dusk ? Math.max(L, 0.76) : Math.min(L, 0.62), Math.max(C, L < 0.4 ? 0 : 0.07), h])); }
  /** The paper of a boat: the same hue, thinned. */
  function sheetOf(id) { const [L, C, h] = PF.toOklch(PF.specOf(id).palette[FLEET[id].sheet]); return parts(PF.toHex([Math.max(0.90, Math.min(L, 0.965)), Math.min(C, 0.085), h])); }

  Object.assign(RS, { FLEET, between, inkOf, sheetOf, partsOf: parts });
})(globalThis.RuledSea = globalThis.RuledSea || {});
