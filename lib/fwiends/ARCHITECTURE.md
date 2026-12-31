# The fwiends' library

A friend is a spec: a palette and shape parameters in **head space**. The
library gives it one skeleton, one pencil and one rule for shade, and draws it
from any angle. Everything is a soft solid in three dimensions, and every
marking lives on the surface of one, so a turn is a projection: nothing is
redrawn, and nothing is ever mirrored.

```
spec + pose ── figure() ──> [{ fill, d }, ...] back to front ── paint ──> SVG
```

## Modules

All are classic scripts that add to one global, `PhyFriends`; `load.js` loads
them in this order, and a page needs only its tag. `physics.js` is the exception:
a page that uses it has a tag for it after that one. Everything up to `cast.js`,
`motion.js` and `physics.js`, runs in Node.

| `src/` | holds |
|---|---|
| `color.js` | OKLCH, `shadeOf` (the one shade), and the palette lookup |
| `space.js` | vectors, rotations, quaternions, frames |
| `contour.js` | outlines: the named shapes, splines, hulls, path data |
| `ball.js` | ellipsoids, the regions on them (marks, wraps) and their clipping at the horizon |
| `fur.js` | locks of fur: the rows of a coat on a ball or a wrap, and the plume of a tail |
| `tube.js` | limbs, tails, horns, tufts: a spine with radii; colored zones; marks on the side |
| `sheet.js` | ears (cups open to the front) and flat plates |
| `face.js` | eyes, nose, mouth, and the table of feelings |
| `order.js` | what covers what: the parts of a friend, and of what it holds, by how near they are |
| `figure.js` | the skeleton, seated and standing; the parts; the edges of shade |
| `block.js` | figures of boxes: Claude, the one friend that is not a house figure, and props with corners |
| `cast.js` | consent and who knows whom, over `characters/cast.js` |
| `paint.js` | the pencil filter, the paper cutout, stills and living drawings |
| `motion.js` | what lies between one pose and the next: keys, tumbles, flights, holding on, going about on foot, gaits, what trails behind |
| `run.js` | on all fours: a bound, a run from one seat to the next, two that run one after the other, and places for everybody at once |
| `physics.js` | optional, and not in `load.js`: friends with a weight, that can be lifted, dropped, spun and rolled |
| `scene.js` | several friends on one sheet, each at its depth, with what they hold, and the camera that looks at them |
| `workings.js` | the construction: a figure's balls, spines and cups as lines, for the blue pencil |
| `live.js` | looking, blinking, stroking, nodding off, hi, turning by hand |
| `wave.js` | a leap, and a lift of the paws, for a Mexican wave |
| `sprite.js` | a friend as a picture on a canvas, for a crowd |
| `painter.js` | pictures of friends that are made away from the page, for whoever runs |

`props.js` (a balloon, a cake, a candle, a gramophone, a cup, a stool, a desk, a lamp, books, a pencil) is not among them: a page
that wants it loads it after `load.js`. `PhyFriends.steaming(spec, t, high)` is a cup, or anything else that is hot, with steam over it.

## Head space

The origin is between the eyes. **x runs to the viewer's right, y runs down, z
runs towards the viewer.** `L` is the friend's own left (x > 0, the viewer's
right) and `R` its right (x < 0). Give the values for `L`; pairs change the
sign of x themselves.

| | seated | standing |
|---|---|---|
| head | center (0, -16, 0), radii 87 x 67 x 71: x -90 to 90, y -83 to 51 | the same |
| eyes | (33, 2), 13 x 32 | |
| cheeks, blush | (54, 25) | |
| ears | root near (48, -56), tip near (70, -145) | |
| body | center (0, 82, -4), radii 69 x 51 x 44: y 31 to 133 | y 42 to 142 |
| hand, foot | (16, 117, 42), (47, 118, 38) | (46, 108), (22, 175) |
| hip, where the tail starts | (0, 112, -34), a plume about (24, 112, -20) | (0, 116, -28) |
| ground | 133 | 186 |

The frame is x -152 to 152 and y -172 up; the tests fail outside it. Body and
neck coordinates are always the **seated** ones; the library moves them when
the friend stands. A feeling drops the ears and tips the head, so leave some
room at the sides.

## Fur

Every friend has fur but Terry, a plush toy, whose spec says `fur: false`, and Claude, a block;
a prop, which has no body, has none. Fur is the house's build and its coat, and a spec needs no line for either
unless its owner's art differs ("Sculpting"):

- **The build** (`FURRY` in `figure.js`): a wide, plump head of two parts, a round cranium over the cheeks and a
  soft muzzle ("A head of two parts"); big ears with straight sides, the straighter the smaller their `round`; a
  tail as thick as 16 starts at the side of the rump and stands as far out as the frame allows. Sitting, a foreleg
  whose hand is less than 30 from the middle comes straight down under the chest, whatever its `elbow`.
  `fur: false` has the plush build instead: a round head and soft hems. The rice ball of a body, narrow under the
  chin (`taper`) and broad at the base (`flat`), is the same for both.
- **The coat** (`COAT`): two rows of broad locks on the head, from the lower cheek round to the nape, which
  leave the crown and the temples smooth; rows of smaller ones on the hair, the ruff and the bare body, and
  along the last half of a tail. A lock is a flame with a sharp tip that stands on its solid in head space. At
  the outline it is a point; coming round to face us it sinks into the coat; so no turn has a rule of its own,
  and nothing pops. None grows on the front of the face, so the muzzle is smooth in profile.
- **Its color** is that of what it grows from: the last mark over its root, so a mask that reaches the cheek
  has tufts of its own color with the fur's behind them. Under hair, and within 13 of a tuft or a horn of the
  spec's own, the coat leaves room. A garment has no fur, nor has the body under one.

So a spec's own `tufts` are for what is the friend's alone. A path of three points whose last radius is 4 or
less is a lock too, with a sharp tip.

## A spec

```js
PhyFriends.define('id', {
  palette: { fur, iris, blush, ... },  // 6 to 14 colors; any color is then used by name
  head, eyes, blush, mouth,            // the head and the face
  marks: [...], ears, hair, tufts, horns,
  fur,                                 // only where its owner's art asks: see "Sculpting"
  neck, body, coat, arms, legs, tail,
  extras: [...],                       // hats, wings, bows, pendants
});
```

Every field but `palette` is optional. Read `characters/terry/terry.js` (plain)
and `characters/phy/phy.js` (markings, tufts, two-toned ears) first.

**Colors** are palette names. `'<name>Shade'` is the shade of one, derived;
never write a shade, or a color outside the palette, by hand. Bodies wear
`furShade` by default and so do ears; where a part lies over another **of its
own color**, the library leaves an edge of shade on the one beneath. So use
the same name for the same color, and expect separation for free.

**head** `{ c: [0, -16, 0], r: [87, 67, 71], cheeks: 0.04, lower: {...}, fill: 'fur' }`, and `cheekY jaw taper flat muzzle` ("Sculpting").

**eyes** `{ at: [33, 2], size: [13, 32], fill: 'iris', low, split: 0.06, stroke, R: {...}, L: {...} }`.
`low` colors the lower part (a two-colored eye), from `split` of the height
below its middle. `R` and `L` override one eye. Closed and happy
eyes are a line in `fill`, or in its shade if it is pale; `stroke` names another of
the eye's own colors for it (`'iris'`, `'irisShade'`), where that one would not show
against the face, and `tools/test.js` refuses any other. `brow`, and what
only a demo uses, are under "Sculpting".
**blush** `{ at: [54, 25], size: [25, 13], fill: 'blush' }`, or `null`.
**mouth** `{ at: [0, 25], ink, fill, tongue }`: only for feelings; set `ink` on a dark face.

**marks** are painted in order on the part they are `on` (`'head'` by default):

```js
{ on: 'head', shape: 'oval', at: [x, y], size: [w, h], tilt: 20, fill: 'white', pair: true, turn: 0 }
```

- `shape`: `oval pill diamond square triangle drop leaf stripe crescent star heart`;
  or `points: [[x, y, corner?], ...]`, a closed spline (1 marks a sharp corner);
  or `half: [...]`, the right half from top to bottom, mirrored: **a face mask
  is a `half`.** `shape: 'line'` (open `points`, `width`) and `shape: 'ring'`
  (`size`, `width`) are strokes: a scar, a mark, glasses (a ring with a `lift` is flat, as a lens is). They
  work on a ball (head, body, hand, foot), not on cloth, hair or a tube: use a
  thin `pill` there.
- Coordinates are what is seen from the front. Past the outline they go on
  round the side, so a mask drawn to x = 95 wraps round the cheek, and one
  that should cover the chin runs to y = 80.
- `turn: 180` draws a mark on the back, as seen from behind; `turn: 90` on the
  side to the viewer's right.
- `pair: true` adds the other side's. **A mark on one side only has no
  `pair`**, and that is all an asymmetry takes.
- `on` may be `head hair body coat neck tail handL footR armL ...`, a pair by
  its bare name (`hand foot arm leg ear`), or the `name` of an extra. On a tube (`arm leg tail`, a
  horn) a mark has `t`, its place along the tube (0 to 1), and `turn`, degrees
  round it, in place of `at`; its `size` is [round the tube, along it]. On
  `hand` and `foot`, `at` is near the ball's center in the table above, and
  `when: 'sit'` or `'stand'` keeps a mark to one of the two (a sole, claws).
- `lift` raises a mark off its part: over a zone that has `grow`, give it as much.

**ears** stand on the head from `at` to `tip`:

```js
ears: { at: [48, -58], tip: [66, -146], w: 40, face: 18, cup: 0.5, round: 0.35, waist: 0, bend: 0,
  fill: 'furShade', back: 'rust', inner: 'pink', inset: 0.34, fluff: { fill: 'white', to: 0.42 },
  zones: [{ from: 0.6, to: 1, fill: 'navy' }], tufts: [{ t: 0.9, x: 0.6, to: [20, -4], r: 10 }],
  fold: { at: 0.55, drop: 34, out: 8, forward: 14, tip: { from: 0.5, fill: 'dark' } }, R: {...}, L: {...} }
```

`w` is the width at the root; `round` 0 is a triangle and 1 an oval; `waist`
narrows the root (a deer's leaf); `face` is how far outward it opens. `fluff`
ends in three points of fur; `teeth: 0` cuts it straight. `back`
is the color of the back where it differs. `zones` are bands and tips by
height. `fold` folds the top over: put it in `L` or `R` for one folded ear.
Ears lie behind the head and hair from the front and over the head from behind.
`kind: 'lobe'` is a plush ear that grows out of the back of the head and folds
forward over its side: three balls, each `{ at, r }`, the `base` at the back
(z < 0), the `lobe` over it and the dark `hollow` between them. What shows of
each is worked out from where it meets the head (`Ball.showing`), and `over`
lets it lie that many units further forward than it does.

**hair** is a cap round the whole head, ending in a hem of locks:

```js
hair: { fill: 'hair', proud: 6, flare: 4, skirt: 0.55,
  hem: { tips: [[lon, y, notch?], ...], sym: true, depth: 14, back: 44 } }
```

`lon` is degrees round the head from the front (0), positive to the viewer's
right; at the eyes' height x is about 84 sin(lon). Each tip is a lock's
point; the gap after it rises to `notch` (by default `depth` above the higher
tip). `sym` mirrors the tips given for lon >= 0. The gap round the back fills
itself with locks at `back`. Fringe tips sit at y -30 to -5 and stay off the
eyes unless the owner's do not; side locks reach y 25 to 45. `proud` is the
hair's thickness and `flare` lifts the tips. For a spiky crown add **horns** of
the hair's color; the library joins them to it. A lock laid on fur or hair of its
own color shows its edge only towards its tip.

**horns** and **tufts** are tubes on the head: `{ path: [[x, y, z], ...], r: [10, 7, 1.5], fill, pair, zones }`,
rooted a few units inside it. Tufts are fur (cheeks, a cowlick, under the
marks); horns lie over the hair (horns, antlers, crown curls, spikes). A curl
is a path that comes back on itself. A cheek tuft is about
`[[74, 14, -10], [92, 16, -10], [102, 27, -10]]`.

**neck** is a wrap round the neck, below the head: a ruff
`{ fill, hem: { n: 9, front: 104, back: 88, depth: 12 } }` (`n` spikes), or a
bandana or collar `{ fill, hem: { line: [[0, 108, 1], [60, 84], [180, 78]], sym: true } }`
(a smooth hem as [lon, y, corner?]). `trim: { fill, width }` edges it. `r` is
its size, [40, 20, 34]. `kind: 'roll'` is a roll of cloth, a hood lying down
(`r: 11`, a tube's radius).

**body** `{ fill: 'furShade', build: [1, 1, 1] }`; mark a belly with a `half` on
`'body'`. **coat** is a garment on the body: `{ fill, hem: 122, proud: 4, skirt: 0.75, bands: [{ from: 112, to: 118, fill }] }`,
with marks `on: 'coat'` (crossed collars, buttons). Clothes stand proud of the
body; never paint them on to it.

**arms** and **legs**: `{ fill: 'fur', r: [11, 12.5], zones: [{ from: 0.6, to: 1, fill, teeth: 3, grow: 2 }], hand / foot: 'white', R: {...}, L: {...} }`.
A zone is a stretch of the limb; `teeth` makes its edge ragged fur, `grow`
makes it stand proud (a cuff, a boot, an anklet). A sleeve is an arm filled
with the cloth's color and a zone of fur from its cuff on. The hand and foot
take the last zone's color unless told.

**tail** `{ kind: 'bushy', fill, zones, tufts: [{ t, to: [x, y, z], r, fill }] }`. Kinds: `bushy slim curl dragon puff`;
or give `path` (offsets from the hip) and `r` (radii along it). It goes out
behind and to the viewer's right. `coil` is a line along it, for the turns of a
curled one. `null` for none.

**sit** and **standing** move a joint of the skeleton for a friend built another
way: any of `shoulder elbow hand hip knee ankle: [x, y, z]` and `foot: { c, r }`.

**extras**: `{ on: 'head' | 'body', name, pair, fill, ... }` and one of
- a ball, `at: [x, y, z]`, `r: [rx, ry, rz]`, `tilt` (a hat's crown, a pompom, a headphone);
- a tube, `path`, `r` (a headband, a cord, a bow's tails);
- a plate, `at` and a `shape` or `points` about it, `face` (degrees outward), `lean`, `thick` (wings, a bow, a brim, a tie).
  `thick` is its line, and `deep` is how far it goes from front to back: from the front it draws the same with it or without, and from
  the side it has an edge, in its shade. What is painted on a deep plate is a plate with a `lift` of half as much, on whichever side faces us;
- a wrap, `wrap: '<name of a ball>'`, `top`, `hem`, `proud` (a hat's band).

`step` raises an extra over its neighbors, and `key` places one outright among all that is on
the same head or trunk (the body is 0, the neck 30, the head 100 to 116).

## Sculpting

People read a face before anything else, so each friend has its own (`FWIENDS.md`,
"The face comes first"). Every field here is optional, and leaving one out gives
the house's value. All of them hold from any side and with every feeling, and none
needs another number for a turned view. Heights on the head (`cheekY`, `muzzle.y`)
are shares of its radius: -1 is the crown, 0 the middle, 1 the chin. The middle is
at y = -16, so 0.42 is y = 12.

**The cast keeps the house's features:** pill eyes, no nose, no mouth at rest, and
a `brow` only where the owner's art draws one. The eyes' `shape tilt lid shine`,
`nose` and `mouth.rest` stay in the engine for a demo of somebody outside the cast,
should one ever need them; no cast spec sets them.

**The head's contour**

```js
head: { r: [84, 68, 74], cheeks: 0.05, cheekY: 0.2, jaw: 0.34, taper: 0.1, flat: 0.3,
  muzzle: { out: 0.34, w: 0.34, h: 0.28, y: 0.46, blunt: 0.4 } }   // a wolf
```

| field | house | |
|---|---|---|
| `cheeks` | 0.04 | how much wider the head is at the cheeks; 0.12 is chubby |
| `cheekY` | 0.42 | where that is; 0.1 to 0.2 is a high cheekbone, 0.6 a jowl. The jaw starts from it |
| `jaw` | 0 | narrows the face from the cheeks to the chin, and draws it in by half as much from the side. 0.15 to 0.45 is a fox, a wolf or a deer; -0.1 to -0.25 fills it out, for a round cat or a hound |
| `taper` | 0 | narrows the crown; less than 0 widens it |
| `flat` | 0 | squares the chin; 0 is round. A pointed chin wants a high `jaw` and a low `flat` |
| `muzzle` | 0 | a number is how far it stands out, as a share of the depth `r[2]`; an object is a whole snout. It takes the place of the house's `lower` |

A snout that leaves a field out has `{ out: 0.06, w: 0.32, h: 0.26, y: 0.36, blunt: 0 }`: `out` as above, `w`
and `h` half its width and height as shares of the head's radii, `y` its height, and
`blunt` from a cone (0) to a box (1). A cat has about `{ out: 0.09, w: 0.26, h: 0.2 }`,
a deer `{ out: 0.36, w: 0.26, y: 0.58 }`, a dragon `{ out: 0.4, w: 0.5, h: 0.36, blunt: 0.8 }`.
From the front a snout shows only by what is painted on it, so give it a mask.
Past an `out` of about 0.5 it hides the far eye early in a turn.

**A head of two parts**

```js
head: { lower: { out: 1.1, w: 0.9, h: 0.36, y: 0.56, k: 0.12, tuck: 0.1, chin: 2 } }   // the house's
```

`lower` is a second ellipsoid, for the muzzle and the cheeks together, grown into the first. The outline bends in where
they meet, at the height of a nose, side on and half round; no nose is drawn. From the front the head keeps its own
round outline. A spec that gives a `lower` gives the whole of it; `lower: null` makes the head one solid.

| field | left out | |
|---|---|---|
| `out`, `w`, `h` | 1.12, 0.7, 0.3 | its radii forwards, sideways and up, as shares of the head's. `w` over 1 makes cheeks wider than the cranium |
| `y` | 0.5 | the height of its middle. The bend is at about `y - 0.8 * h` |
| `chin` | 1.6 | how full it is from its middle down to the chin of the head, which it always reaches: 2 is round, less is drawn in |
| `k` | 0.1 | how softly the two meet at the bend: 0.05 is crisp, 0.25 a plush toy |
| `tuck` | 0.06 | how far the cranium draws in above the bend |

Put the eyes above the bend, and give the lower part its own color with a mask that starts there. The far blush narrows
away as it nears the tip of the muzzle.

**Eyes**

```js
eyes: { at: [34, 4], size: [15, 34], brow: 'white' }                       // the cast
eyes: { at: [35, -2], size: [21, 26], shape: 'keen', tilt: 8, lid: 0.1 }   // a demo
```

- `brow`: a color, or `{ fill, lift: 9, long, tilt, width: 4 }`, a short line over the eye.
- `shape`: `pill` (the house's), `oval`, `round` (fuller), `almond` (two lids that
  meet in corners), `droop` and `keen` (round, with an upper lid that falls outwards
  or inwards). All but `pill` want a wider `size`, about [20, 28] to [28, 30], and at
  that size keep `at[0]` near 34 to 38, so that neither eye leaves the face at 45 degrees.
- `tilt`: degrees; more than 0 lifts the outer corners of both, less than 0 drops them.
  Beyond 12 it reads as cross, or as sad.
- `lid`: how much of the eye the upper lid covers at rest, 0 to 0.4. Blinks and
  feelings start from it, and a wide eye lifts it.
- `shine`: a catchlight: a color, or `{ fill, at: [-0.18, -0.24], size: [0.3, 0.2] }` in
  shares of the eye.
- `R` and `L` override any of them for one eye.

**nose** (a demo's) `{ at: [0, 15], shape: 'triangle', size: [15, 11], fill: 'ink' }`. `shape` is `dot`,
`oval`, `triangle` (point down) or `heart`; `pair: true` makes two nostrils of a `dot`.
It rides on the muzzle. None unless given.

**mouth.rest** (a demo's) `'cat' | 'smile' | 'tiny' | 'wavy' | 'frown'`, or a line of its own as
`[[x, y, corner?], ...]` about `mouth.at`. It makes way for the mouth of a feeling, and
stays for a feeling that has none. Put `at` a few units under the nose.

**fur**, part by part: `{ head, hair, body, tail }`, each of them

- `false`: smooth. `fur: { head: false, body: false, tail: false }` is a sleek dragon on
  the house's build, where `fur: false` is the plush build;
- `{ len, r, n, from, down, back }`: the house's rows, tuned. `len` and `r` (half the
  width) are **multiples** of the house's: 0.55 is a short-haired cat, 1.3 a shaggy fox.
  The others take the place of the house's: `n` locks a side in each row, `from` the
  degrees round from the face where they start (98 and 88, or 82 under hair; less than 78
  brings them on to the face), `down` how far they hang, `back` how far they sweep back;
- rows of its own, as `COAT` in `figure.js` has them: `[{ y: 4, n: 3, len: 20, r: 17, from: 98, down: 0.45 }, ...]`
  (not for a tail).

**tail.plume** is the same for one tail, and wins over `fur.tail`: `false`, or
`{ from: 0.52, to: 0.9, rings: 4, n: 5, len: 1, r: 1 }`, with `from` and `to` along the
tail. A tail thinner than 16 has locks only if one of the two asks for them.

**ears.crisp** 0 (curved sides) to 1 (straight). Given, the ear is exactly as wide and
as tall as `w` and `tip` say; left out, the library straightens a sharp ear and makes it
up to a quarter wider at the root.

**The body and its limbs**

- `body.taper` (0.65 seated, 0.4 standing) and `body.flat` (0.8): how narrow under the
  chin, how broad at the base. One value serves both; `build` scales the whole.
- `arms.paw: [12.8, 10.8, 13.2]`, the radii of a paw. Seated its middle is at y = 117, so
  one deeper than 16 goes through the ground.
- `arms.tuck`, 0 to 1: how straight a seated foreleg comes down under the chest (0.8 where
  the hand is less than 30 from the middle).

## A pose

`PhyFriends.figure(id, pose)` returns `{ items, ground, at, frame, parts, box, solids }`; `parts` are
the solids themselves, for the workings, and `frame` is the trunk's: `frame.at(point)` puts a
point of the friend's own in the picture, and `frame.of(point)` takes one back. An item of an
eye says `eye: true`, for a set that is dark but for eyes (`pieces/ruled_sea/`). A pose is a plain
object and every field is optional; `L` is the friend's own left, and the numbers
of both sides are given as for `L`.

| field | |
|---|---|
| `yaw pitch roll`, or `q` | how the whole friend is turned about `PIVOTS.MIDDLE`, (0, 6, 0), which is the middle of its mass to within 12 units; `q` is a quaternion from `space.quat`, for a tumble |
| `stand` | 0 sits, 1 stands |
| `fours`, `arch`, `paws: { L, R }` | 1 is on all fours, on the ground of a seat; `arch` is how much further the trunk is bent at the chest, in degrees; and a forepaw is moved `[out, down, forward, toes up]` from where it stands, as a foot is by `legs` |
| `crouch`, `lean: { yaw, pitch, roll }` | the trunk sinks by so many units (less than 0 stretches) and leans from the hips. The feet stay where they are and the knees bend |
| `head: { yaw, pitch, roll }`, `look: [x, y]` | on the neck, and the eyes |
| `arms: { L, R }` | a named place (`hold up half cheeks chest`; `hold` is beside the head, with a string in it) or a point `[x, y, z]`, or `{ to, k }` for part of the way. The elbow follows, and the shoulder gives |
| `legs: { L, R }` | the foot, moved `[out, down, forward, toes up, toes out, flat]` from where it stands. The knee follows. `flat` is how far the sole is on the ground (`stand`, unless given): a foot that is flat does not show its pads |
| `ears` | degrees of droop, or `{ L: [droop, back], R }` |
| `tail` | degrees of wag, or `{ yaw, pitch, roll, floor, wave, phase }`; it bends along its length, and along the ground if that is `floor` units under the feet. A `wave` of so many degrees runs out along it and grows on the way, one for each 1 that `phase` goes up |
| `feel`, `strength` | a name (`FEELINGS` in `face.js`: `happy pleased laugh surprised sleepy shy sad curious dizzy fond warm proud`), or `[[name, strength], ...]` for feelings that cross |
| `mark: { k, side }` | how much of the feeling's pencil mark shows, and on which side |
| `blink breath blush mouth` | |

Claude, a block, takes `yaw pitch roll` or `q`, `head.yaw` (all of it turns),
`look`, `blink`, `hop` and `squash`, and has three of its own: `arms: { L, R }`, in
degrees or as a point to reach for (or `{ to, k }`, but no named place), `wink` (1 its left
eye, -1 its right), and `laptop` from 0, put away, to 1, open. An arm is a stub, and
stretches to one and a half times its length at most.

A prop with corners is a block too: `{ kind: 'block', ground, palette, boxes }`, each box
`{ at, size, fill, axis, joint, pivot, taper, marks }`, lit on the two faces across its `axis`
(2, front and back, unless given) and in the one shade on the rest. A box with a `joint`
turns about its `pivot` by `pose.joints[name]`, as a laptop's lid does, and its middle is
among the places under that name. A mark is an outline or a `line` on one lit face (`side`
1 the front, -1 the back). `soft` rounds the corners: 0.17 for Claude, 0.06 for a prop, and a box may
have its own, up to 1 for a round one, a cup or the seat of a stool. With a `taper` its back face is that share as wide (a lampshade). A box with a `path` and an `r` in place of a `size` is a tube along it: a handle, a leg.

A leg asked to reach further than it is long stretches, as a plush one does. An arm does so up to one and a
half times its length and no more: its shoulder gives first, by 18 units at most, and then the hand stops short. A paw stays out of the head.
`at` says where things are in the picture: `handL handR footL footR head crown
mouth scruff seat`, and the loose end of every named tube among the extras; a block has `handL
handR head crown` and its joints. `box` is `[left, top, right, bottom]` round all of it, fur
and tail, but not a feeling's pencil mark. `solids` are circles `[x, y, r]` whose hull is the
friend without the locks of its coat: what it rests and rolls on.

**What covers what** is a matter of depth (`order.js`). A figure is a list of layers, each with a box and a
`depth(x, y)`: how near its solid is over a point of the picture. The layers of one body, the head with all that is on it or
the trunk with its clothes, grow out of one another, and keep the order of their keys. Any other two
are compared at 25 places of what they share of the picture, and the nearer on average covers the other. Where they are
about as near (12 units, or 24 between a limb and its trunk) their keys decide, so a leg comes out from under the trunk when a friend
stands and lies along it when it sits. When three cover one another in a ring, the pair with the least at stake gives way.
A thing that no one part holds (`on: ['phy']` alone), a table or a cup between two paws, is not part of anybody, so depth alone decides for it, without those
12 units, and it has eight times as much at stake: it lies between a hand and a knee, and changes places with each as the two are as near as each other. The
tail lies before the whole head or behind it, never in among its fur, ears and
hair. No order is written down for a view, so a friend may be turned any way at
all. A wrap seen from below is a ring, with the trunk coming out of it: `steep` on
a wrap says how far what hangs faces down, and a ruff's is low, so its far half and
that half's locks stay behind the trunk.

## Motion and scenes

Everything in `PhyFriends.motion` is a function of time that keeps nothing, so a
film can be shot in any order.

| | |
|---|---|
| `track([t, value, ease], ...)` | numbers or lists; eases are `soft line in out over` |
| `turns([t, angles, ease, spin], ...)` | orientations; a `spin` of `[axis, degrees]` goes round an axis of the friend's own, further than a whole turn if need be |
| `poses([t, pose, ease], ...)` | whole poses keyed |
| `moods(t, [[t, feel], ...], side)`, `blinks(t, ...times)` | feelings that cross, each with a mark that comes and goes; blinks |
| `arc(t, a, b, height)`, `leap(a, b, shape)` | the rise of a leap from a to b, and, as a function of time, what the body does in one, with `shape` its pose in the air |
| `steady(f, by)` | a value over time as a steady hand would follow it, for a camera or a thing that drifts: the mean of `f` over `by` seconds before and after |
| `flight(id, { at, from, to, rise, yaw, spin, shape, act })` | a whole jump, turning or not, as a function of time: `{ x, up, pose }` for `Scene.draw`, and `z` if `from` or `to` is `[x, z]` |
| `hold(id, { hand, at, lets, x, z, yaw, drift, squirm, shape, act })` | the same for a friend that takes hold of something, is lifted by it and lets go: `{ x, up, pose, weight }` |
| `walk(id, [[t, { x, z, yaw, sits }], ...], { takes, act })` | a friend about the house: it gets up, walks, turns, stops, takes a thing in both hands and sits down, as a function of time: `{ x, up, pose }`, and `z` if a key has one |
| `relay([t, way, fade], ...)` | one of these after another, as a single way: each takes over at its time, from where the last one has come to rest |
| `blend(a, b, k)`, `layer(a, b, ...)` | poses crossed, and poses laid over one another |
| `gait(gone, { stride, down, bounce, share })` | a run or a skip, with no beginning and no end: legs, arms, trunk and rise by the distance gone; `down` under a half leaves the ground |
| `bound(gone, { yaw, stride, beat })` | the pose of a friend that runs on all fours, `gone` bounds along, with no beginning and no end |
| `run(id, { at, from, to, act, holds })` | a whole run from one seat to another, as a function of time: `{ x, up, pose }`, and `holds` if it carries something |
| `follow(first, second, { way, out, back })` | two along one rule: `off`, `on`, and when the first is `gone` |
| `drawings(id, { holds, act })` | all that has to be drawn of a run of any length to the right: `rises`, the 18 of a `bound`, and `lands`, each `{ t, pose, up, holds }` |
| `formation({ across, count, wide, deep, head, rule })` | where so many run at once, all of them in sight in a window of any shape and each a place apart: `{ unit, rule, places }` |
| `trail(speed, spin)` | ears and tail held back by the air, for one that keeps no springs |
| `gaze(from, to, yaw)` | the turn of the head to look at somebody |
| `swing(t)`, `hang(t, { rate, squirm, beat })` | a pendulum, and a friend limp in the air, whose feet may go to and fro |

**A flight** has the ground do all the work. The legs bend and push, and in doing so give the friend its
speed and its turn; from there to the landing the middle of its mass falls freely, under the one `G`, and it
turns at one rate; then the legs take both away again. `spin` is `[axis, degrees]`, in all, from the first
push to the last of the landing. The middle of the mass is the friend's own, in the pose of that moment
(`PhyFriends.stance(id, pose)` gives it without drawing, and where the feet, the soles and the shoulders are), so a tuck does not move the path, and planted feet roll over the spots
they stand on. The function has its times, `at`, `lands` and `rests`. Claude, who has no knees, is squashed instead. Nothing in the air
speeds a turn up or slows it: `turns` is for turning on the ground, or on something that can turn a friend.
`act(t)` is what the friend does of its own accord meanwhile, with its face, its head and its arms. What it feels goes in there too, not on top of the
flight afterwards: a feeling moves the head and the paws, and those weigh something.

**Holding on** is the other way round: a hand is where the thing it holds is, and the body follows. `drift(t)` is how far that
thing has gone, `[across, up]`, from where the hand closes on it at `at`. The feet keep to their place while the friend goes
up on its toes, and `weight` is the share of it that they still carry (the scene's contact gets shorter with it); after 18 units they
leave the ground and keep clear of it, and the friend hangs from the hand and swings. It lets go at the moment nearest to `lets` from which it lands upright, and
goes on as a flight from there, as fast as it was going. `hold.held(t)` is where the hand is, and the times are `at`, `lifts`, `lets`, `lands` and `rests`.
With `lets` at `Infinity` it never lets go. A `z`, for where it stands, and a third value of `drift` take it over the floor, for a camera that goes round.

**On foot** a friend goes by its steps, and the body comes after. `walk` first gives every step a place on the floor, no further
from the last than a leg can reach, and a time. The foot that has come down there keeps to it: it rolls from the heel to the toes, so the spot of the sole
that is lowest never slides, until it is lifted for the next. Then the trunk is put over the two feet by the middle of its mass, which goes where the
keys say, and leans into its speeding up and its slowing down. Getting up is the same rule: the seat has the weight until the feet have it, so a friend leans
until the middle of its mass is between its heels and its toes, draws its feet in, pushes, goes a little past its height and comes back; sitting down is the other way round.
With `takes: { at, up, wide }` it bends its knees until its arms reach a thing `wide` across and `up` off the floor, has a paw on each side of it at `at`,
and carries it from there on, as near the chest as its own ruff or scarf allows; its arms no longer swing. `walk.thing(t)` is where the thing is, `walk.steps` are the steps.
With a `z` in any of its keys a friend goes any way over the floor and faces where it goes, for a camera that goes round; without one it goes to and fro across the sheet, three quarters turned, so that its face stays in view.

**On all fours** (`run.js`) a friend goes in bounds: the hind feet, a flight at full stretch, the forefeet, and a flight with all four gathered under it. `fours` in its
pose is how much it is on them: the trunk leans forward and gives way at the chest, so that whatever is round the neck still looks ahead, and `arch` bends it further
there. A foot that is down keeps to its spot, as in a walk, and between the feet and the free fall of the two flights the body is where they leave it. Its head stays
turned towards us, and the ears, the tail and the ruff come after. A run starts out of the seat with a spring, and ends in one: all the turning is done in the air, never by a
mirror image, so whatever is on one side of a friend stays there. What it carries goes in its `mouth` until it has a paw free. Claude, who has no knees, springs off its four short legs at once, twice to a bound.

`new PhyFriends.Scene(host, { width, height, rule, unit })` draws a frame with
`draw({ name: { friend, pose, x, up, z, size, pin } })`. What is nearer is larger,
lower and in front. `pin: 'handR'` puts that place of the friend at `x, up`, and
the rest hangs from it; so does a point `[x, y, z]` of its own. `over` counts an actor as
so much nearer when it is decided who covers whom, and an actor of `items` is drawn as it
is, in the sheet's pixels: a line across the sheet, say. `scene.camera = { x, up, zoom }`
puts that point of the set in the middle of the front rule and closes in on it. With a `yaw` or a `pitch`, in degrees, it goes round
the point `{ x, up, z }`, to the right and up: `scene.camera = { up: 90, yaw: 30, pitch: 40 }`. Those two lock where it looks straight down, so a camera in
a reader's hand has a quaternion instead, `{ up: 90, q }`, how the set is turned before it. `quat.dragged(q, dx, dy, by)` is what a drag makes of one, the same at a pole and upside down as anywhere, and
the angles of a pose are never taken back out of it. A pose's
`squash` flattens a friend on its feet. An actor whose pose has not changed is not drawn again.

What a friend holds is an actor `on: ['phy', 'handL']`, held there by its feet or its `pin`; `on: ['phy']` leaves it at its own `x`, `up` and `z`, as a thing in both hands is. Either is drawn among the parts of the
one that holds it, each by its depth: a string lies over the arm and the ear, and under the paw that is closed on it.

**One rotation** serves the ground, the friends and the props once the camera has a `yaw`, a `pitch` or a `q`. `scene.view` is that rotation, and
`PhyFriends.figure(friend, pose, view)` is the friend seen by it, so what stands on a spot of the ground is drawn on it from every side, to a hundredth of a unit.
The camera looks from far off through a long lens: nothing is larger for being nearer. `scene.at({ x, up, z })` is where any point of the set
is on the sheet, `{ x, y, k, z }`, for a page that draws a floor. Without any of them a scene is what it was: what is nearer is larger and
lower, and every friend is seen from straight in front. `scene.paper = { x: [left, right], z: [back, front], every, margin }` lays a sheet of ruled paper on the
ground. `pieces/goes_up.js` is an example, with a camera that follows a balloon.

**A contact** is the few strokes of graphite the scene draws on the sheet wherever a friend touches the ground, in the
color of the sheet's text and under the friend. Every ball, tube and box that comes near the ground has a patch of it, and the strokes start at the near edge of the patch, so they
go round with the camera. Each is shorter the further off the ground what is above it is, and
11 units up there are none, so a foot in the air has few or none and the one that carries the weight has its own. An actor's `floor` is how high the ground is under it (0), and `null` means no contact; with a `weight` under 1 the strokes are shorter.

A prop is a friend with `body: null, eyes: null, blush: null`, or a block: a balloon is a
head with a string (`PhyFriends.balloon({ fill, long, slack })`, with its end at 0), a laptop two boxes and a joint.

`tools/render.py film <name> <page>` shoots any page that offers `film = { duration, fps,
size, keys, part, ready, seek(t), scene }`. With its `scene` there, the paper between
strangers is measured in every frame, outline to outline, fur and pencil marks and all, and
a film in which it is under 40 units is refused; `tools/render.py gaps <page>` measures it
alone, and says who and when.

## Physics

`motion.js` keeps nothing, so a film can be shot in any order; `physics.js` is for what depends on
what came before. `load.js` leaves it out, so a page has a tag for `src/physics.js` as well.
`new PhyFriends.physics.Body('terry', { x, up, yaw, sits, calm })` is a friend with a weight: call
`step(dt)` and give its `actor` to `Scene.draw`. Give its place there and then: moved later, its ears
and tail have to catch up.

| | |
|---|---|
| `grab({ x, up })`, `hand`, `drop()` | held by the scruff, it swings as a pendulum under `hand`, wherever that is moved; let go of, it falls, bounces once if it was high, and sits down |
| `flick(speed)` | a spin where it stands, in degrees a second; it comes round to `face` |
| `leap(by)`, `roll(way)` | a hop over the ground, and one turn along it, to the right (1) or the left (-1) |
| `feel(name, seconds)`, `act` | a feeling, and any pose of its own laid over the physics |
| `mode`, `dizzy`, `still`, `calm` | `stands hangs falls rolls`; whether it has just been round; whether it is at rest; and, for less motion, no swing and nothing loose |
| `reach`, `outline().far` | how far it goes to the left and right at rest, fur and all, and the ground one roll covers |
| `physics.apart(a, b)` | the least between the middles of two at rest, which for strangers leaves 40 units of paper. What moves needs more, and a page adds its own |

The engine gives nobody a feeling: a page that wants a friend dizzy or curious says so with
`feel`, since what a friend feels is for its owner and the scene.

**What is loose** is a weight on a spring in the set, not on the friend: it chases the place
where it would rest, and the pose takes the turn that lies between the two. So a double take, a landing
and a spin all reach the ears by one rule. `LOOSE` holds each part's rate, its damping and the most
it bends. The ground holds up a tail, which lies along it (`floor`) and never goes under.

`physics.loosen(id, way, { give })` is those springs for a film: from the way of a friend, `way(t)` as `{ x, up, pose }`
or `{ x, up, q }`, it gives a pose of the ears and the tail at any time, to be laid over the friend's own with `layer`.
It steps through the film from 0 as far as it is asked, once, and keeps every step, so frames may be shot in any order.

**A roll** goes on the friend's own outline, which `outline()` takes from the `solids` of it curled up, so
it is slower up on to the ears and faster down from them. The locks of its coat give way to the ground.

Every step is 1/120 of a second and every spring is solved exactly, so the frame rate changes nothing. To
seek in a film, step it through once and keep the actors of each frame. A friend may lift another only if
both owners have opted in; a prop, or the reader's own hand, may lift anybody.

## What keeps it quick

A figure is worked out anew for every pose, and then the browser has to read all of
its path data. So little is written, and what does not change is not done twice:

- **Outlines are thin.** `closedPath` drops the points that the line would pass
  through anyway, and writes only the points between corners (`T`). A tube is one
  line round all its capsules, not a shape for each.
- **Edges of shade are short.** Every outline also comes in stretches, `{ d, box }`,
  and an edge takes only those that come near the shape it falls on. All that fall
  on one shape are one path. Shapes that are neighbors in a part, of one color and
  wound alike, are one path too.
- **What is laid out on a ball stays.** Marks, wraps and coats are kept with the
  friend for as long as the ball's shape is the same, and only turned (`ballOf`).
- **The horizon of a sculpted head** is looked for at every fourth angle first, with
  its heights read from a table, and into one scratch vector.
- **The grain is a picture.** A living drawing starts with the noise itself and
  changes to a picture of it, made once for each size (`Pencil`), by the graphics card where
  there is one. A page that opens a large drawing makes the picture first (`paint.bake`): on a slow
  machine the noise itself takes a second for every frame. The picture is an
  `<image>` one sheet below the drawing, out of sight, that the filter moves up over it:
  one the filter loads itself (`feImage`) goes to the graphics card anew for every
  frame, and costs a large scene a third of its frame rate. A still keeps the noise, so that
  its SVG stands alone.
- **Elements are used again.** `repaint` sets only the attributes that have changed,
  and shapes cut by the same path share a clip. In a `Scene`, a friend that has not
  moved by a twentieth of a degree is not drawn.

`tools/test.js` fails a friend whose drawing grows past its budget of path data.

## On a page

`PhyFriends.live(host, id, { reach, announcer, view })` brings a friend to life in
an element: `reach` is how near, in pixels, the pointer must be to be noticed;
`announcer` is a live region, told what a hi does; `view` is the frame, as an SVG
`viewBox` in head space. It returns the friend: `attend(element)` has it look and
smile at an element pointed at or focused, `greet()` says hi, and `trace(on)`
lays its construction over it. With `keeps` it stays as it was turned for so many
milliseconds, and the arrow keys turn it too; `holds` puts a thing in its paw; `play(act)` has it do what `act(time)` says, an actor with a `pose`, until that gives none, and `free` in it is how
much the friend is its own again; with a `painter` its pictures are made there, and the actor's `shown()` is called as each is put up; `took` is how many milliseconds its drawings have taken of late; and `leave()` ends it. Each friend has a layer of its own, and
the others share 7 ms of each frame, so that the one in hand stays smooth. A
friend out of sight does nothing at all until it comes back.

**Left alone, and stroked.** A friend that nothing has come near for a minute and a half or more nods off
at a blink: its head sinks, catches itself once and sinks again. Its picture then rises and falls as
it breathes, which draws nothing, so a page of sleepers costs no work. The pointer within `reach`, a hi or a hand
wakes it, and for a second it is `curious`. A mouse that goes to and fro over its head strokes it, where one
that only passes does not: it feels `warm`, leans into the hand and waves its tail, and settles once that stops.
Kept still, only its face answers a hand, and nobody nods off. Claude does neither.
`PhyFriends.live.DOZE` holds the times.

### A crowd

Twenty-one friends alive as SVG are more than a phone can draw, so a crowd is made of sprites.
`new PhyFriends.Sprite(canvas, id, { unit, dark, holds })` draws a friend on a 2D canvas, from the same shapes and
with the same grain as a `Drawing`; `ready` is a promise of its grain, `draw(pose)` draws it, and `still(pose)` and `show(canvas)`
make a drawing before it is wanted and put it up when it is; `still()` copies the one that is up. It has two pixels to one of the page at
most, as a `Drawing` has: a third is not seen on a phone, and is paid for in memory and in time. A canvas is a layer of its own, so a page moves one by its
`transform` for nothing, and one that keeps still costs nothing. `pieces/sheet.js` draws them all on one clock, which stops when nothing moves.

The crowd is on 2D canvases rather than on WebGL, which the sea uses, because the pencil decides: beside the SVG, a
WebGL sheet of pictures loses the grain and the soft edge at the size of a crowd, and a canvas is the same to the eye.
Whoever is up close is alive in SVG (`live`), whose shapes stay sharp at any size. On the way to a neighbour the two run, one off and the other in (`follow`), a place of the sheet
apart, as `friend.play` has them do. A reader who goes on meanwhile hurries them, and where a picture takes too long for two to run they only slide.

**Whoever runs is drawn away from the page.** A drawing of a run takes 3 to 9 ms on a desktop and four to six times that on a phone, which
two in every frame do not leave room for. So `new PhyFriends.Painter()` has up to four workers, which load the same script as the page, and `paint(id, pose, { view, scale, dark, holds })`
is a promise of a picture. A run is asked for a little before it is due (`live.js`, `film`) and put up with its place on the sheet at its time, so a picture that is late is left out and holds nothing up.
`rehearse(id, [[pose, holds], ...])` has the shapes of a run worked out beforehand, while the reader looks at somebody: a run is only seen at whole sixtieths of a second, so what was rehearsed is what is asked for, and
only the paint is left to do. `pace` is how many milliseconds lie between one picture and the next, and `leave()` lets the workers go. A page opened from disk has no workers, and draws the same pictures itself.

**Everybody at once** (`pieces/herd.js`) costs less, since one bound is as the next: the 18 drawings of each are made once, a few in a frame so that the graphics card is
never held up, and from then on a frame is one picture each on a single canvas, over paper that moves by its `transform`.

### The wave

`PhyFriends.lift(u, id)` is the pose of a friend `u` places after the crest of a wave
has passed it: the arms go up and the feet leave the rule a little, all between -4 and 4. `PhyFriends.leap(u)` is a
whole leap: it gives, leaps, turns once with its hands up, lands and sits. Both are functions of the place alone, so a wave
that stops leaves everybody at their moment. `lift` has `hop` and `leap` has `rise`, the height of the feet. A place on the sheet is 371 units
wide, and in it `lift` keeps strangers more than 40 apart (`tools/test.js`).

`new PhyFriends.Drawing(host, id, { view })` is a picture that a page draws itself,
with `draw(pose)`, `sheet(dark)` and `trace(on)`.

`tools/render.py pages` opens the site's pages as a
reader would, and `tools/render.py site` shoots them.

## What it cannot do yet

- Marks lie on balls and tubes, not on ears: a stripe down the back of an ear has to be a zone.
- Wings are flat plates, so side on they are a sliver.
- Two parts that are about as near as each other change places all at once: a small pop, in a slow tilt or a
  tumble, at the chin or where an arm crosses the ruff.
- What a friend holds is sorted among its parts, but two friends sort whole, so nobody can be hugged.
- Only a scene whose camera has a `yaw`, a `pitch` or a `q` is one space, in which `flight`, `hold` and `walk` go any way
  over the floor; that camera has no perspective. `pieces/relay.js` keeps
  the older one, in which each friend is seen from straight in front.
- No hand closes, and a foot is one ball.

## Working on a friend

1. Look at its pictures in place. Never copy, describe or commit them.
2. Sculpt the head first ("Sculpting"): its contour and muzzle, the fur at the cheeks,
   and eyebrows if its owner's art draws them. Compare it with the pictures at 0, 45
   and 90 degrees.
3. Write the marks that make it itself, large and few. Cute beats literal.
4. Draw it and look, then again:

```
python3 tools/render.py close <id>     # out/scratch/close/<id>.png, large: work from this
python3 tools/render.py strip <id>     # out/strips/<id>.png, every angle, both sheets
python3 tools/render.py portrait <id>  # out/portraits/<id>.png
node tools/test.js <id>                # must pass
```

Check in the strip that the eyes are the first thing seen; that marks sit
right at 45, 90 and 135 degrees; that nothing pale is lost on paper (whites
become `#efeef3` or a warm `#f5ede6`) and no dark shade reads as black; that
clothes have an edge; and that the face stays clear when happy and shy.

A spec is as long as its likeness needs, and holds no code. A comment records a color standard,
an owner's decision, or why a number is odd. If a friend needs something the
library cannot do, or a turn goes wrong, the library is what changes.
