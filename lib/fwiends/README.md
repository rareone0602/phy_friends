# The fwiends' library

The library that draws phy's fwiends, and everything they do: `src/` is what a
friend is and does, `film/` puts friends together on a sheet, `props/` holds
the things the films share, and `characters/` the fwiends themselves. The rules
for how a friend looks and behaves are in `FWIENDS.md`, at the repository's
root; this is the reference for the code. Paths below are from the root.

A character is a spec of about 100 lines (a palette plus a handful of shape
parameters), not stored pixels; `FWIENDS.md` says why. The library turns spec
and pose into SVG, so a character scales, recolours, animates and looks at
your cursor.

```
lib/fwiends/characters/howdi/howdi.js
   (data, ~100 lines)
        │
        └──►  PhyFriends.render(spec, {view, pose})      ──►  SVG
              PhyFriends.mount(el, spec).setPose({...})       (live rig)
              PhyFriends.anim.*                               (clips)
              PhyFriends.emotion.*                            (feelings)
              PhyFriends.live.stage().add(el, name)           (alive on a page)
```

No build step and no dependencies: `lib/fwiends/src/phyfriends.js` is a
classic script (`window.PhyFriends`, or CommonJS), so pages work straight from
`file://` or GitHub Pages.

| path | what |
|---|---|
| `lib/fwiends/src/phyfriends.js` | core: shape generators, spec registry, renderer, pose rig, seated and standing |
| `lib/fwiends/phyfriends.d.ts` | TypeScript declarations for the core and its modules |
| `lib/fwiends/src/anim.js` | animation: clips of movement (idle, hop, bounce, nod, turning round; and for a friend standing, walk, wave, cheer, jump, dance, stretch, point, beckon, and standing up and sitting down), composition, stacks of timed layers, a browser player, and the hop and the walk by which a friend gets about |
| `lib/fwiends/src/turnaround.js` | a friend turned through every angle between the quarter turns, and tipped toward or away from the viewer (the pose's `yaw` and `pitch`): each part laid on a round model of the head and the body, bending into the house's own drawing at each quarter |
| `lib/fwiends/src/orient.js` | a friend's orientation as a unit quaternion: slerp along the shortest arc, an angular velocity integrated, an arcball, swing and twist, and the pose's `yaw`, `pitch` and `roll` read from it continuously, without locking or flipping over the top |
| `lib/fwiends/src/orient-motions.js` | seven movements for a friend standing, including a roll along its own outline and a double take, and two movements in either stance |
| `lib/fwiends/src/attention.js` | the point a stage watches and the turn of each head towards it |
| `lib/fwiends/src/emotion.js` | feelings: happy, excited, laughing, playful, fond, content, relieved, proud, determined, inspired, curious, thoughtful, shy, surprised, confused, flustered, nervous, scared, cross, dizzy, bored, sad, sleepy and asleep, each as a face, a reaction and a held loop, for every friend drawn on the house template; a friend standing adds its arms and a gesture; and the marks over a friend's head, written in the hand or drawn in its line |
| `lib/fwiends/src/lift.js` | a friend picked up by the scruff: where it is held, how it hangs (limp and drawn long, its legs off the ground, its paws drooping in front of its chest and its tail hanging down), how it swings about the scruff as a damped pendulum driven by the hand that holds it, its loose parts trailing, how it paddles now and then, and how it lands and sits down |
| `lib/fwiends/src/carry.js` | the friends of a live stage carried by the scruff: picked up by a drag (a finger held a moment), a click or the keyboard, carried anywhere on the page and set down where they are let go of, on the rule under their feet, their name tags going with them, keeping the cast's strip of paper and clear of the page's controls, with a pencil shadow, strokes trailing a fast swing, and the feelings that go with it |
| `lib/fwiends/src/live.js` | friends alive on an ordinary page, as the gallery and the style guide's portrait are: one clock for all of them, the idle clip, following the pointer, a hi, and the feelings a visitor stirs (shy, content, curious, asleep) |
| `lib/fwiends/src/workings.js` | a page's workings in blue pencil, only when the reader asks: each friend's construction drawn from its spec, notes beside the parts of the page, and elements of the page's own revealed; a page loads it only if it wants it |
| `lib/fwiends/src/pen.js`, `lib/fwiends/src/title-pen.js`, `lib/fwiends/src/signature-pen.js` | text that writes itself stroke by stroke, and the strokes with which the gallery's title and phy's page's write themselves |
| `lib/fwiends/src/cast.js` | the rules for friends together: who knows whom, who may speak, and what they may do together |
| `lib/fwiends/film/scene.js` | scenes: several friends on one sheet of ruled paper, with props, handwriting and a camera, for films and games |
| `lib/fwiends/film/film.js`, `lib/fwiends/film/film.css` | a film on a page: it plays once when it scrolls into view, with a button to play it again, and boils as it plays; the stage, no taller than the first screen leaves it on a window at least 600px tall, so that the film starts as the page opens, and the credits and controls under it |
| `lib/fwiends/film/props.js` | props as specs, as friends are: a palette, a box and parts, drawn with the core's shapes and pencil; states (a cake's candles lit) that a scene switches on cue, and colours a scene may override (a party hat in a friend's colour) |
| `lib/fwiends/props/<name>.js` | the shared props, one spec each (`PhyFriends.props.define(name, spec)`): `cake`, `candle`, `partyHat`, `balloon`, `gift`, `medal`, `pencil` and `gramophone` |
| `lib/fwiends/characters/cast.js` | the cast itself: each friend's name, pronoun, owner's credit and the media the owner has agreed to, and which owners know each other |
| `lib/fwiends/characters/<name>/` | one folder per character: the spec `<name>.js` (`PhyFriends.define(name, spec)`), `examples/`, and `backup/` for the versions not taken |

## Characters and examples

```
lib/fwiends/characters/
  howdi/
    howdi.js            the spec, with views.ref lining the render up with ref.jpg
    examples/
      ref.jpg           an early close-up of Howdi in the house template
```

An example is any picture of the character: the original drawing, a sheet, a
sticker, another artist's take. Drop it into `examples/` under a short name, and
give the spec a view **of the same name** to line the render up with it (a
camera, plus the pose it was drawn in). `pf.py compare <name>` then checks every
example that has a view and skips the rest, so a picture can wait in the folder
until its view is written. For a sheet with several figures, crop each one into
its own file (`sheet-front.png`, `sheet-back.png`), each with its own view.

Git ignores `examples/`: the pictures belong to their artists, so they stay on
the machine that drew the character. Material that should never leave that
machine, such as photos of the real pet behind a fursona, goes in
`lib/fwiends/characters/<name>/private/`, which git ignores too.

## Head space

Origin is between the eyes; +x is right and +y is down. The head is about 200
units wide. Angles are in degrees with 0 = right and 90 = down. A **view** (a
camera: `{w, h, x, y, scale, rotate}`) maps head space to pixels. `portrait`
(512², whole character) is the default, and a spec can add its own views, e.g.
Howdi's `ref`, which matches the reference crop. A view may also carry a
`pose`, the one its reference was drawn in (Howdi's `ref` has the ears relaxed
outwards); a render's own pose overrides it field by field. The view `stand`,
built in unless a spec has its own, is the portrait of the friend standing,
drawn a little smaller so that its ears stay in the square.

## Standing

A friend sits unless its pose says `stance: 'stand'`. Standing, it keeps its
seated body, with every marking and garment on it, and stands that body on two
short legs, with two arms hanging from its sides. The limbs are a stuffed
toy's: soft hoses with round ends, bent along an arc, so that they never show
a joint. Each narrows towards its end (`taper`: an arm by 0.3 of its width, a
leg by 0.2), so that the paw or the foot there is broader than the wrist or
the ankle it sits on, as a puppy's is. An arm at rest hangs in a soft curve,
its paw curling in to the body's side (`bend: -20`), and forwards side-on; the
curve is the way it hangs, so it leaves the arm as a pose swings it up, and is
gone 60 degrees out, where a wave or a cheer is the pose's own. A standing paw
is a ball, and a standing foot its ellipse on top and flat underneath
(`foot.onigiri`), so that the friend stands on its feet rather than balancing
on them, and whatever its owner drew on the ellipse still lies on the foot. An
arm keeps its length; a leg squashes or stretches a little, as stuffing does.
Unless a spec places them, the limbs are fitted to its body
(`PhyFriends.STAND_FIT`): the legs show 26 units below the body's bottom, from
hips tucked under it and set a little apart, and each
arm, 34 units long, hangs from high on the body's side, just inside it, and
a little out from the side below it, so that its paw shows past the body. These
numbers, with the rice ball's, the body's height and the turn's below, are
the ones phy chose on the tuning page (`tools/tune.html`) in December 2026:
the even mix of three bodies chosen there by eye, that of Terry's owner,
[@FreshSnails_x_6](https://x.com/FreshSnails_x_6), which the code held from
October 2026, Fable 5.2's and Gemini 4 Neon's, each number the mean of the
three on its measure's nearest step. The shapes that the tuning page does not
measure (the rice ball's belly, the limbs' tapers, the arms' bend, the foot's
flat base, the seated haunch and the side-on toe) are the house's. The feet
touch the figure's own ground (`stand.ground`, the body's bottom plus 26,
about 160 for most friends), and the rig lifts the
friend by the difference
(`PhyFriends.standLift(spec)`), so that its feet stand where its seated paws
did: the floor stays put. Any part a spec leaves out comes from
`PhyFriends.STAND_DEFAULT`, and a spec may tune the fit for itself
(`stand.fit`, any of `STAND_FIT`'s numbers), so most give only their seated
paws and feet (`stand.seat`) and their limbs' colours and bands.
`PhyFriends.standFor(spec)` returns a spec's figure with all of this filled in,
and cached figures and turns invalidate automatically if the shared tuning
objects (`STAND_DEFAULT`, `STAND_FIT`, `ONIGIRI`, `BODY`, `TURN`) are changed.

Every friend that stands has a body `PhyFriends.BODY.height` times as tall as
its spec draws it: 1.02, a fiftieth taller, about 2 units. A taller body
keeps its top under the chin and reaches lower: its markings and clothes
stretch with it, the tail's root moves down with the hip, and the seated paws
and feet, the props and the ground itself drop as far as its base does, while
the head stays where it is. `PhyFriends.groundOf(spec)` gives the ground after
that drop, and every page that stands a friend on a floor asks it, rather than
reading `rig.ground`.

A friend is one figure, which sits and stands on the same limbs. Sitting is
the bottom of its crouch: its hips drop by the lift and its limbs fold.
Standing is the same figure with its limbs unfolded, and every height between
is a pose: the pose's `rise` is added to its stance (0 for `sit`, 1 for
`stand`) and the sum held between 0 and 1, so an animation eases `rise` to
stand a friend up or sit it down, and can catch it halfway. Nothing appears or
vanishes on the way, and `PhyFriends.riseOf(spec, pose)` says how far a pose
has raised its head. Rising is a movement, not a stretch: its feet step in
under it first, while its hips stay down, so that its weight is over them;
then its hips rise; and its arms keep their seated fold, the paws going up
with the body rather than sliding out over the ground, until it is most of
the way up, when they come down to hang at its sides. Each part has its share
of the rise (`PhyFriends.RISE`: the feet from 0 to 0.45, the hips from 0.2 to
1, the arms from 0.5 to 1), eased in and out. The hips' share is one of the
change's time rather than of its height: standUp and sitDown ease `rise` in
and out, so the middle of the height passes quickest, and hips that kept to a
share of it would drop through it. Paced, they move no further in a frame
than when they kept pace with the rise itself, and land on the seat softly.
The feet step rather than slide: the left in the first half of their share and the right in the
second, each lifted `RISE.step` (6 units) at its step's middle, so that a
foot on the ground never moves along it. Sitting down runs it all backwards:
the arms come forward, the hips sink, and the feet step out, the right first.
The tail's root lies a little outside the body, where the seated feet or the
hanging paws lie over it. Over the first tenth of the rise (`RISE.tuck`) it
draws in to the nearest point of the body's outline and 2.5 units past it
(`TUCK.depth`), and over the last tenth it goes back, so that the tail stays on
the friend in between. A root further out than 18 units (`TUCK.reach`) is set
on the head rather than the hips, and stays where it is.

The seat (`stand.seat`) is the friend's own seated drawing: `seat.paw` and
`seat.foot` are the forepaw and the hind foot it sits with, the left ones, as
ellipses in head space (`{ cx, cy, rx, ry, rot }`, with `cx` measured outwards
from the centre line), and `seat.right` holds overrides for the right ones.
Seated, each paw and foot is exactly that ellipse. Each arm hangs straight down
to its paw in front of the body, sleeves and all, from just below the middle
of the body's height (`STAND_FIT.forelegs`, 0.05 of its half-height below its
centre), as a seated animal's forelegs do, and each leg's
hose is hidden behind the body; as the friend rises, the ellipse moves, turns
and stretches into the standing paw or foot, the arm swings up to its shoulder
and the leg unfolds out of the foot. Where the standing foot is a rice ball,
as the house's is, the ellipse settles into it on the way, and whatever is
clipped to the foot with it. A leg folding toward sitting rounds out into a
haunch over its foot, on the side it leans out to, and its socks with it; and
a foot that a step lifts on the way up or down rolls as it goes, heel first. A seated paw tall enough to be a foreleg
itself, as Terry's is, takes `seat.arms: { length: 0 }`, which folds the arm
into it. A foot that the seated drawing does not show is left out of `seat`,
and tucks under the body. Extras on `paws` and `feet` (or `pawL`, `footR`…) are
drawn in the seated paw's or foot's own space, with its centre on the origin
and +x towards the centre line, so they move and scale with it; one marked
`sole: true`, such as a pad on a sole that faces us only while the friend sits,
flattens towards the foot's lower edge as it rises, to nothing standing. Seated
feet lie in front of the body, with any band that reaches them, and the leg
hoses behind it. Without `seat.paw` the limbs fold instead towards
`STAND_FIT`'s places (the feet beside the base, the paws reaching for the
ground in front), and `seat.arms` and `seat.legs` override the folded limbs'
numbers. So a seated drawing's paws and feet on the ground belong in `seat`,
not in the body's extras, and their markings in extras on `paws` and
`feet`. A body drawn as an onigiri (`body.onigiri`, see the shapes below),
narrow under the chin, round in the belly and broad at the base, reads as a
seated friend does and stands just as well.

An arm is posed by its angles; a leg reaches from its hip to its foot, which
stays planted while the hips drop (`crouch`), lean (`lean`) or the foot steps
up (`stepL`), and while the whole figure tips about the ground between its feet
(`tip`), hips, head and all. A leg ends `ankle` above the ground, or lower
where neither its round end nor its foot would then touch it, as under a thick
leg that narrows to its ankle. A plush leg (the default, `knees: false`) squashes
to take up the slack, where one with knees (`knees: true`) bows out; a leg that
cannot reach stretches a little before its foot leaves the ground. Seated, a
friend leans from its seat, head and all, its base staying on the ground: an
arm reaches back to its paw as a leg reaches for its foot, so the forepaws stay
where they rest, as far as the arm can stretch. A sway of a degree or less, as
the idle's breath, the upper body takes alone, the limbs riding with it as they
are, so that it costs a seated friend no outline; from three degrees the limbs
plant fully (`planted` in the code).

Squash and stretch are the body's. A friend that stands or sits on its limbs
squashes its body `PhyFriends.SQUASH.body` times as much as the pose's
`squash` (2.5, so that a hop reads as it did when the whole friend squashed),
while its head keeps its size and rides on its neck, carried by the body's top.
Claude, having no such body, squashes whole.

From the back, a friend is drawn as its body with its clothes, its scarf, its
head, whose chin lies over the scarf and the collar, and then its arms, in
front of all of them, so that a paw raised to the face or held at the chest
shows. A ruff or bib of fur round the neck, or a scarf, goes in the extras on
`scarf`; other clothes, a hood lying round the neck included, stay on the body,
under the arms, and a sleeve takes its cloth's house shade, so that it shows
against the garment's front. Only the shoulder end of each arm
(`STAND_FIT.tuck`, 0.4 of its length) tucks under the scarf and the head, so
the arms come out from under the fur; the paws never do. Seated, the arms hang
in front of the scarf, a bib of fur included, and the tuck fades in as they
come down to the friend's sides, fully once they are halfway there (three
quarters of the way up), so that they slide under it. The pose's
`over` draws an arm whole in front of everything, shoulder too; naming both,
it draws both arms and then both paws, so that paws clasped together lie on
the arms. An arm and its
paw take their colours' house shades as the paw comes in front of the head or
the face, fading in over a paw's breadth either side of their edge, so that a
paw the colour of the face still shows against it without an outline; once
raised, as it comes in front of the body or the tail as well.

A raised arm is laid over the friend as a piece cut out of paper, in the idiom
of the dark sheet's cut-out (`CUTOUT_STYLE`): round the arm, its bands and its
paw, a lip of paper half a pencil's width wide (`LIP`, half of `CUT`), shown
only where the head, the scarf, the body or the tail lie under it. The arms and
paws in front are one piece: every edge is drawn before any of them, so that
only the rim of what they cover together shows, never a loop inside it where a
paw lies on its arm or on the other paw. So an arm across a body of its own
colour shows, and a paw beside a cheek of its own colour is cut from it. The edge comes in once the paw has
moved a paw's breadth from where it hangs (`EDGE.raised`, 14 to 20 units), so
the walk's swing and the idle's breath never draw it, and as the paw comes
within a paw's radius of the head, the body or the tail (`EDGE.near`). An arm
that hangs behind or beside the body, turned, takes none. While no edge is
drawn, a pose works none of it out and writes none of it, and the mask's
copies of the parts point at nothing (`data-pf-link`), as the tuck's do while
the arms do not tuck: a copy of a part (`<use>`) is worked out afresh every
time the part changes, even where nothing shows it. Claude
stands already, on the glyphs' four legs, so its spec sets `stand: false` and
it keeps its shape in either stance, as does any spec without a body, or with
one that is not an ellipse, on which the limbs could not be fitted.

## Turning

Every friend that stands also turns round, as South Park's cut-out characters
do: in the core, not through every angle, but a quarter turn at a time
(`lib/fwiends/src/turnaround.js` turns it through the angles between; see
[Through every angle](#through-every-angle)). The pose's `facing`,
in degrees about the vertical, snaps to the nearest quarter
(`PhyFriends.quarterOf`): 0 faces the viewer, 90 is side-on, facing the
viewer's right, 180 turns its back, and 270 is side-on, facing left. No friend
has a turned drawing of its own. Each is turned from its own spec by rules that
every friend shares (`PhyFriends.TURN`), so a friend turns the same way after
any change to its spec or to the figure the house gives it (`STAND_FIT`,
`ONIGIRI`, `BODY`): a taller or narrower body is taller or narrower side-on and
from behind as well. The rules aim for what looks right rather than what is
spatially right: where the true turn looks worse than a cheat, the cheat wins.

Side-on, each part of the head and the body lies on a plane that slides towards
the way the friend faces and narrows. The face comes forward and narrows until
its near eye sits about halfway out from the middle of the head (`eye`) and its
front edge nearly reaches the head's (`reach`), while its pale patch stays wide
enough to read (`patch`). Only the near eye shows, drawn over the hair, with the
near cheek, both keeping their shape and the cheek staying on the face, the
mouth and the near side's markings of the face, which come in with the head
above the eyes; a blaze or an emblem across the face keeps at least `patch` of
its width. The far eye is hidden, and so is anything wholly on the far side of
the centre line, a brow or a cheek mark. Glasses are left out, as is the custom
in a side view, so Alfie turns without them. A dotted mark turns dot by dot, and
no dot is drawn wider than it is facing the viewer, wherever the outline cuts
one. The head loses the tufts in front of it. The hair bends from the head to
the face:
its top stays on the head and lower down it comes ever further with the face,
so that a fringe, or a lock beside the face, goes with it, while hair that
covers the crown (at least `crown` of the head's width) keeps covering the side
of the head as well. The ears close up behind the middle of the head and stand
more upright, the far one first, showing its back, in its house shade where it
is the colour of the head, and an ear folded over, as cowosus's is, keeps its
fold; horns and antlers stand with them, but the far one is left out. The body
is narrower (`body`, 0.79): what lies on its front (a chest, a collar, a yukata's
crossed front) comes to its front, a ruff or a bib round the neck a little wider
(`scarf`), hanging forward where it is wider than the body, and a neckerchief's
knot and ends turn together; what lies on its back (a hood, a ponytail) goes to
its back, and what lies on one side of it (wings, a bow) reaches out behind. A
marking on one side of the head or the body (a thigh, a knot, cowosus's eye
patch) wraps round the near side where it lies, as on a round body turned a
quarter, never wider than it is facing the viewer, and hides on the far side;
one clipped to its part that reaches past the outline (a patch over half the
head, a stripe round a hip) runs on to the back edge. A shoulder patch or an
arm's stripe goes with the near arm: clipped to the body, it closes up with the
limbs, so that the arm hangs over it; with a shape of its own, it keeps that
shape while it is small (two eye widths) and is never drawn narrower for being
wider. The pieces of one marking turn together. The limbs close up and hang
down, each arm's curve
turned to curl its paw forwards, the far arm behind the body and the far leg
behind the near one, the feet pointing forwards, each a little longer by its
reach, so that its toe shows a step ahead; seated, the forepaws come
forwards. The tail grows from the back of
the body. Each side keeps its own colours, so K3V1N shows his blue eye facing
right and his orange one facing left.

From behind, a friend is its own mirror image, as it would be turned round: its
tail changes sides, and so does whatever is on its left or right. The face and
what lies on the front are hidden, though the head keeps the outline its face
gives it (a chin), as is whatever faces forwards (the insides of the ears, a
badge such as the anchor on WhiteDeer's hat, a hoof's cleft); what lies on the
back is drawn over the body, and what lies on the sides where it is; the ears
show their backs, in their house shade where they are the colour of the head,
so that they stand apart from it; the arms hang behind the body while it sits
and beside it, under the head, once it rises; hair that covers the crown lies
over the head, and a forelock or a crest behind it (`backHair`); and the tail,
which grows from nearer the middle of the back (`tail`), is drawn over
everything. A spec may light its back from behind (`backLit`), so that what is
shaded facing the viewer for lying behind the head, as the back of Teni's bob
is, takes its own colour once it is in front. Soles and glasses show only
facing the viewer.

How each feature turns is the house's (`ANATOMY.turns`): with the face, on the
front, on the back, on the sides, on the arms (shoulder patches, arm stripes),
with the ears (horns and antlers), facing forwards, or only facing the viewer
(soles and glasses); any other feature rides its part. An extra may name its
own group (`turn: 'forward'`, or `'none'` to ride its part), and a spec may
change any of `TURN`'s numbers for itself (`turn`), though a difference shared
by several friends belongs in the rules. A part that shows only once a friend
turns, drawn from its owner's own picture of its back, lies under the body
facing the viewer: WhiteDeer's sailor-collar flap and the knot of Brian's
bandana. A mounted rig draws each quarter turn once, then caches that quarter's DOM
nodes and reuses them on later turns, into the same `<svg>`, keeping `rig.parts`
and its pencil texture; every other change of pose rewrites a few transforms,
as before. `rig.destroy()` stops watching its size, releases its bitmap
reference and cached quarter views, and removes its `<svg>`. `PhyFriends.anim.make.turn({ quarters })` turns a friend round a
quarter at a time, each turn landing with a small hop. A turn has a lead
(`anim.TURN_LEAD`): the eyes go first (`lookX`), then the head (`turnX`), and
then the view snaps round, after which the head, left a little behind in the
new view, settles, and the eyes come back to the front. The eyes lead only in
a view that shows them: from behind, the head leads alone, from the start.
Laid over a friend already turned, the turn is told where it starts
(`make.turn({ quarters, from: 180 })`), since that decides which views show
the eyes.

### Through every angle

`lib/fwiends/src/turnaround.js` (`PhyFriends.turnaround`), loaded after the
core, turns a friend that stands through every angle (the pose's `yaw`, in
degrees, added to its `facing`) and tips it toward or away from the viewer
(`pitch`: + brings the top of its head forward). The pose's `roll` turns the
whole friend in the page, clockwise, about the middle of its figure, with or
without the module; the pencil's hatching stays on the page, as it always does.
A yaw of whole quarters without a pitch is drawn by the core exactly as the
quarter it lands on, so a page that never sets them is drawn as before.

Between the quarters, each part lies on a model of its head and its body as
two round volumes, each as deep as the house draws it side-on (`TURN.head`,
`TURN.body`): a mark on the face slides round the head and goes behind it at
its edge, foreshortening as it goes; the eyes and cheeks narrow with it; the
hair's points ride the head and the far ones go behind; a paw that shows its
other face swings round as a card does, through edge-on. An ear, a horn or a
tail is plush instead, a round thing: edge-on it keeps most of its width
(`TURNAROUND.card`, `TURNAROUND.tail`), its middle swings round over its root,
and its outline turns symmetric there (a tail straightens, a spiral stays one),
so that it turns over into its mirror image unseen; a tail lying along the
ground draws in toward its root as it points at the viewer, and one turning
over the friend from behind draws in to a round tuft, its tip upright as it
changes sides. The far horn turns over
on its way to side-on, as the far ear does, and stands behind its twin there,
where the house leaves it out (a horn without a twin sinks behind the head);
from side-on to behind, the near ear turns over before the far one
(`TURNAROUND.over`), so that one of them always shows its own shape. Near
each side-on view, the parts bend into the house's drawing of it (one eye, the
face brought forward), over `turnaround.TURNAROUND.exit` degrees past it, so
that each quarter is drawn exactly as the core draws it and the turn passes
through without a jump; past a three-quarter view from behind, the outlines
round themselves a little toward symmetric, so that the side they mirror to
is never seen to change. What lies on the back is drawn on the back of the
volumes once it faces the viewer, and what lies on the front narrows into the
edge of the head or the body it goes behind, gone `exit` degrees past side-on.
A clipped side patch that closes beyond the outline keeps its cut outside it.
As the near side turns away, the front edge goes round the head and the
matching curve comes into view on the back. The eyes, cheeks and forward
marks leave with the face, even a badge high above the crown.
Glasses ring the eyes and narrow with them, the far arm going round behind the
head, and leave as the far eye goes behind it (`glasses`); soles narrow to
nothing over `frontal` degrees. The order of
the parts changes only where they cross: the far arm goes behind the body just
past facing the viewer, the tail comes in front just past side-on.

Pitch is drawn softly: the friend is foreshortened top to bottom about the
middle of its figure, its layers slide by their depth as a nod does, and its
ears foreshorten with it; past about 50° (`turnaround.TIP.tip`) it tips no further, since
a friend seen from straight above or below no longer reads as itself. A mounted
rig keeps its drawing at a given angle through every breath and blink.
A change of whole-body angle can change which part covers which, so the rig
changes drawings then. The model remembers up to 32 such projections.

For a look, give the pose `headYaw` and `headPitch` in degrees. These turn
the head alone, to the right and down for positive angles. A whole turn
takes precedence. Within `turnaround.LOOK` (27° either way and 10° up or
down), the paws stay put, both ears keep their fronts and the marks,
outlines and clips move on the same nodes. The model remembers up to 112
head projections, enough for the live half-degree steps. A friend for which
`turnaround.fits(spec)` is false stays facing the reader.

Three angles added or interpolated lock up near a pitch of 90°, where yaw and
roll turn about the same axis, and flip half way round on the way over the top.
`lib/fwiends/src/orient.js` (`PhyFriends.orient`) keeps a turn as a unit
quaternion `[w, x, y, z]` instead (x to the viewer's right, y up, z toward the
viewer), and reads it back as the pose's angles only to draw it:
`orient.angles(q, prev)` gives each angle continuous with the last one drawn,
and hands the yaw to the roll near the top, where the yaw means nothing
(`ORIENT.hold`); the yaw drawn turns at most `ORIENT.rate` degrees a second
(`angles(q, prev, dt)`, `dt` the seconds since `prev`, so that a page drawing
at any rate holds it alike), the roll taking the rest, never more than
`ORIENT.slack` degrees from the turn itself, so that a turn passing close by the top, where a
little turn swings the yaw a long way round, never jumps. `slerp` interpolates along the shortest arc, `integrate`
turns by an angular velocity, `arcball` and `drag` follow a pointer,
`swingTwist` splits a turn into its twist about an axis and the swing that
follows, and `track(keys)` and `settle({ omega })` make clips of a turn: keys
of quaternions (or angles) eased between, or a tumble pulled upright by a
spring, which may let it spin freely for its first `free` seconds, so that it
is carried over before it is stood up the short way. `lib/fwiends/src/orient-motions.js` (`PhyFriends.orientMotions`) has
seven such movements for a friend standing (`clips.pirouette`, `rolyPoly`,
`somersault`, `puzzled`, `tumble`, `peek`, `doubleTake`). Each starts and ends
facing the viewer. In the double take the eyes go first, blink and look
again. The ears and tail trail a fast turn and swing back as it slows.
Two short arcs of the quaternion give that movement at any time in the clip,
even on a page where the reader can wind it backwards.

Two clips leave the stance to the page. `orientMotions.twirl(spec, side)`
raises the tail about its root (`tailFold` from 0 to 1), turns once in the air
and lets it out on landing. The tuck keeps 85% to 100% of the length.
`orientMotions.notice(spec, side)` looks twice with the head. A negative side
starts left. Both are empty for a friend that cannot turn. The stage and clips share
`orientMotions.trail([pitch, yaw, roll], mass, reach)`, which gives the ears, hair
and tail their lag from a short arc in degrees, the masses from `anim.massesOf`
and the ear swing in degrees.

Give a roll the friend it belongs to, as in
`const roll = PhyFriends.orientMotions.make.rolyPoly('howdi')`.
The friend tucks in its paws and rolls to the right. For each half-degree,
the lowest point of the tucked outline sets the height of the centre above
the rule. An ear lifts it further than a cheek does. Integrating that height
against the angle in radians gives the distance rolled, so a wider friend
travels further. Leave room for `roll(roll.duration).x` head units to the
right of the starting place. The feet stay there through the dizzy recovery.
The clip carries its own weight (`weighed`) so the player leaves the contact
alone. In a close-up, follow it by subtracting its `x` from the camera's
position in head units. The shorthand `clips.rolyPoly` takes phy's outline
when loaded, otherwise that of the first friend loaded that stands.

```js
const O = PhyFriends.orient, rig = PhyFriends.mount(el, 'phy');
let q = O.fromAngles({ yaw: 30, pitch: 15 }), seen = null;
q = O.mul(O.axisAngle([1, 0, 0], 3), q);  // Each frame, a little further over the top: no lock, no flip.
seen = O.angles(q, seen, 1 / 60);         // Continuous with the frame before, a sixtieth of a second ago.
rig.setPose({ stance: 'stand', yaw: seen.yaw, pitch: seen.pitch, roll: seen.roll });
PhyFriends.anim.play(rig, PhyFriends.orientMotions.clips.somersault);
```

## Spec

```js
PhyFriends.define('name', {
  extends: 'house',                                                    // What it is: the abstract house or friend (below), or another friend (a variant)
  palette: { bg, fur, head, face, hair, ear, earRight, earInner, iris, irisRight, ink, blush, tongue, body, tail, arm, paw, pawRight, leg, foot, ...others },  // The roles first (see Anatomy); shades such as furShade are derived
  head:  { cx, cy, rx, ry, fluff: [{ from, to, n, len, lean, sym }] },  // Fluffy ellipse
  face:  { ... same as head ... },                                     // Pale mask (false: none)
  ears:  { base, angle, width, length, lean, tip, inner, stripes, over, right: {...overrides} },  // over: drawn over the head, under the face (Terry's lobes); false: none
  hair:  { cx, cy, rx, ry, valley, tips: [[x, y, b1, b2], ...] },      // Spiky star (false: none)
  eyes:  { x, y, w, h, shape: 'pill' | 'dot', tilt, shine, range, stroke, arc, right: { shine } },  // shine: a highlight, or a list of marks (iris, highlight); right: the right eye's own (its color is irisRight); false: none
  blush: { x, y, rx, ry, tilt },                                      // tilt > 0 raises the outer ends
  mouth: { x, y, size, shape, fang },                                 // shape: the default mouth; false: none
  body:  { ...fluffy ellipse..., onigiri },                            // onigiri: a rice ball rather than an ellipse (0..1, or { taper, square, belly, flat })
  tail:  { base, angle, length, width, curl, bend, taper, root, fluff, tip: { at, n, len, span, color, fluff } },  // Optional; tip: the house's tip unless it says otherwise (see tail, below)
  stand: {                                                             // The standing figure: the seated body on two legs (false: never stands); any part left out takes the default, fitted to the body
    seat:  { paw, foot, right: { paw, foot }, arms, legs },            // The seated forepaw and hind foot, ellipses { cx, cy, rx, ry, rot }, down to which the arms hang and into which the legs fold (false: one the seated drawing hides, which tucks under the body); arms and legs override the folded limbs' numbers (arms: { length: 0 } folds an arm into its paw)
    fit,                                                               // Any of STAND_FIT's numbers, for this friend
    ground, hips,                                                      // Where the feet touch, and the pivot of a lean
    arms:  { shoulder, angle, bend, length, width, taper, paw: { cx, cy, rx, ry }, bands: [{ from, to, color, grow, teeth, depth }], right: {...overrides} },
    legs:  { hip, spread, ankle, bow, knees, width, taper, foot: { cx, cy, rx, ry, onigiri }, bands, right },  // A paw or foot the seat leaves out may be any shape
    tail:  { base, angle },                                            // The tail's place while standing
  },
  turn:  { eye, reach, patch, body, ..., backHair, backLit },        // Optional: this friend's own numbers for turning round (TURN)
  extras: [{ feature: 'chest', on: 'body', clip: true, fill: 'face', ...shape }],  // Markings, clothes and props; feature: what it draws (see Anatomy); on: 'ears' means both ears, 'paws' and 'feet' both of those
  // An extra with show: 'name' is drawn only while the pose's show lists that name (a prop); one on 'ground' stays put as the friend hops
  // An extra on 'paws' or 'feet' with sole: true faces us only while the friend sits, and flattens as it rises
  // An extra's turn names the group of ANATOMY.turns it turns with, rather than its feature's ('none': it rides its part)
  // An extra with under: true lies under its part's own shape rather than over it; kind: 'ellipse' draws a plain ellipse { cx, cy, rx, ry, rot }
  rig:   { ground, neck, turn },                                       // ground: where the rig meets the ground (default 131, the house's; groundOf lowers it with a taller body); neck: the head's pivot (default [0, 50]); turn: how far the head's layers slide as it turns (default 14)
  emotions: false,                                                     // Only off the house template (Claude): no feelings
  routine: { says, saysStill, duration, keys: { field: [[t, value, ease]] } },  // Its third hi plays it, if it shows no feelings (Claude's laptop)
  views: { ref: { w, h, x, y, scale, rotate, pose, bg } },             // bg: the view's background, in place of the palette's (a render's own bg overrides it)
});
```

`render(spec, options)` returns the SVG and `mount(el, spec, options)` a live
rig, and both take the same options: `view` (a view's name, or a camera), `pose`,
`size` (the width in pixels to which the view is scaled, keeping its proportions),
`bg` and `pencil` (see [The pencil](#the-pencil)), `injectStyle: false` (leaves
out the `<style>` tag that `bg: 'page'` otherwise adds to `document.head`, for
headless renders; `PhyFriends.pencil.cutoutStyle` holds the rules), `fluid` (no width or height,
so that the drawing fills its box: a mounted rig's default) and `uid` (the
prefix of the drawing's ids, otherwise new for every render: a page names its
own where it refers to them, or where a still must come out the same every
time). `mount` also takes `bitmap: false`, which keeps the pencil's texture as a
still draws it rather than swapping it for a bitmap, for a page that must come
out the same every time, such as a film. A pose field given as `undefined`
counts as not given.

A spec extends what it is, as a class extends an abstract one, and gives only
where it differs. Every friend extends `friend`, the abstract friend: the dark
background (`palette.bg`) and eye strokes that span the whole eye (`eyes.arc:
1`). Every friend on the house template extends `house`, which extends `friend`
with what they all share besides: the legs in the house shade (`palette.leg:
'furShade'`), the eyes' width (`eyes.w: 13`), the rice-ball body
(`body.onigiri: 1`), the ground (`rig.ground: 131`) and the close-up view
(`views.closeup`). Claude, off the template, extends `friend` alone. The
abstract friends are never listed (`PhyFriends.list()`), and `PhyFriends.get`
reads them like any friend. `PhyFriends.get` throws for a name nothing
defines; `PhyFriends.find` gives null instead, for code that can go on without
the spec, as a friend's idle, weight and gait do, taking the house's.

Every character file is laid out the same way, so two specs read side by side:
- a one-line header comment naming the character and its reference pictures;
- `extends` first, then the keys in the order above, of which a spec gives only
  those it does not take from what it extends;
- extras grouped by the part they sit on (`base`, `face`, `ears`, `hair`, `body`, `scarf`, `tail`, `paws`, `feet`, `ground`), each with a short comment saying what it depicts;
- `views` last, with `ref` first.

Fwiends share one scale: a reference drawn in the house template (a 1254 px close-up, the head tipped 20°) is matched at `scale: 5.5`, so the eyes come out the same size in every spec.

Shades are derived (the one-layer rule: FWIENDS.md): any `<name>Shade` a spec uses and leaves out of
its palette is `<name>` one fixed step darker (`PhyFriends.shadeOf`: CIELAB L* −10,
its hue a little richer, near-whites leaning to lavender), so every friend's one
shade layer matches. Set one by hand only where the derived one looks wrong.
`PhyFriends.palette(spec)` lists a spec's colours with the shades it uses.

Shape primitives (`PhyFriends.shapes`):

- **fluffy**: an ellipse whose outline grows fur tufts over angle ranges
  (`n` tufts, `len`, `lean`, jitter, and `sym` to mirror left/right).
  Seeded, so it is deterministic. For sawtooth shingles, cut notches in
  rather than growing bumps out: `len` ~0, `depth` ~0.1, a `lean` that puts
  each tip next to a valley, a convex long side (`b1` or `b2` ~ -15) and a
  straight notch (~0). A negative `len` pulls a tip inward, so an `n: 1`
  range can flatten an arc. Ranges must not overlap. With `onigiri` (0 to 1)
  the ellipse becomes a rice ball by that much: it narrows towards its top
  and may square off into a broad, flat base with round corners, resting
  where the ellipse's bottom did, and its tufts keep their angles. Its
  `belly` says where it narrows: with none, evenly all the way up, so that
  its sides run straight, as a cone's do; with more, later, so that the sides
  stay full before they turn in under the chin, and the rice ball is a pear
  with a round tummy. Its `flat` squares off its lower half alone, so that
  it lies flat on what it stands on under a top that stays as round as it
  was. `onigiri: 1` is `PhyFriends.ONIGIRI`'s rice ball
  (`{ taper: 0.55, square: 1, belly: 0.6, flat: 0 }`: a soft pear, broad at
  the base), and `onigiri: { taper, square, belly, flat }` gives a rice ball
  its own: how much narrower its top is, how far it squares off, how full its
  belly is, and how flat it lies, each the house's unless it is given. A
  number scales the taper, the squareness and the flat base, and keeps the
  house's belly. `outlineOf` gives the outline a fluffy grows its tufts on,
  and `reachAt` how far it reaches either side at a given height.
- **star**: a hair mop. Absolute tip points; valleys sit on a scaled base
  ellipse between tips, and each edge can bend concave (`b > 0`) or convex (`b < 0`).
- **ear**: a rounded triangle in local space with an inner ear and stripe bands
  (clipped). The right ear mirrors the left unless overridden. With
  `inner.front` the inner ear is drawn in front of the head, so it can run down
  over the head fur while the rest of the ear stays behind. `base` is the ear's
  root, where it meets the head: the ear stands on it and turns about it, by
  `angle` and by a pose's `earL` and `earR`. An ear drawn as an extra keeps its
  base on the root all the same: Terry's lobes are extras on a stub set low
  beside the cheek, where the dark inside of the ear shows, so that each lobe
  turns about its root, below it.
- **tail**: an optional bushy plume drawn behind the body. In local space it is
  a fluffy ellipse standing on its base (so `fluff` angles run 270 at the tip to
  90 at the base) and bent into a curve. `curl` swings the tip outward (or
  inward if negative) by sliding it sideways. `bend` (degrees) turns the spine
  itself, outward or inward if negative, and keeps the plume's thickness, so a
  tail can curl right over into a crescent (a tail with `bend`, 0 included, has
  no curl unless it sets one). `taper` and `root` (0..1) pinch the two ends. `tip`
  paints a clipped marking over the last part of the length, from `at` (a
  fraction, 0.7 unless given) to the end, in `color` (`tailTip` unless given).
  Its edge is the house's: `n` tufts (3) `len` long (18), pointing back at the
  base, `span` degrees either side of it (40); a spec gives only the numbers in
  which its tip differs, or replaces the row outright with `fluff`, as a fluffy's
  ranges (Yuda's short band). The
  tail pivots at `base` and leans `angle` degrees away from the body's centre
  line; a base on the left is mirrored. Extras with `on: 'tail'` are drawn on
  the straight tail: fluffies bend with it, while nodes and ellipses keep their
  shape and move and turn with the part of the tail they sit on. The tail is
  left out unless the spec has a `tail`, and `tail: {}` gives the default plume.
- **nodes**: raw `[x, y, corner, bend]` escape hatch. `round: 0.2` on the shape
  softens every corner into an arc (cut at that fraction of the shorter edge).
- **limb**: an arm or a leg of the standing figure: a hose that leaves its
  shoulder or hip at an angle and turns steadily along an arc
  (`limbArc`), as wide as `width` at the root and narrower by `taper` at the
  end, which is round. Points are given on one side of the centre line
  (`hip: [27, 117]` is 27 either side), and the right limb mirrors the left
  unless `right` overrides it. `bands` colour stretches of the limb, between
  fractions `from` and `to` of its length: a sleeve, a cuff, a sock, a stripe.
  A band's `grow` makes it stand that far proud of the limb on each side, as
  cloth does, and its upper edge may be cut into `teeth` points `depth` deep.
  The standing paw and foot are ellipses in their own space, with the origin at
  the end of the limb, +y carrying on along it (down, for a foot) and +x towards
  the centre line, into which the seated ones (`seat`) rise; with `onigiri`
  (`{ taper, square, belly, flat }`), one is the rice ball that fills its
  ellipse's box, as the house's foot is (`{ taper: 0, square: 0, flat: 1 }`:
  the ellipse on top, flat underneath); one that the seat leaves out may be
  any shape there. Extras on `paws` or `feet` are drawn in the seated paw's or
  foot's space, on both (see [Standing](#standing)).
- **polys**: several rounded polygons in one shape, for crumbs and spots:
  `polys: [[x, y, r, sides, rot, aspect], ...]`. `r` reaches the corners, `rot`
  turns it (degrees), and `aspect` < 1 squashes it across its first corner (a
  square becomes a diamond). The shape's `round` (default 0.2) softens the
  corners and `bend` (default -6) bows the edges out. On the tail, each polygon
  rides the curve on its own.

## Anatomy

Every friend but Claude is made of the same parts, named the same way
(`PhyFriends.ANATOMY`), so that one friend's spec reads line for line against
another's. `PhyFriends.check(spec)` lists where a spec departs from it, and the
tests hold every friend to it (`test/anatomy.test.js`), so a part that a friend
lacks is a decision rather than an oversight:

- Each section above from `palette` to `rig` is given, or `false` where the
  friend has no such part: Terry has no `hair`, and Raze no `face` of another
  colour. A friend that stands gives its seated forepaw and hind foot
  (`stand.seat`), or `false` for one that its seated drawing hides.
- Each part takes its colour from its palette role (`ANATOMY.roles`): the head
  from `head`, the ears from `ear`, the eyes from `iris`, the mouth's line from
  `ink`, a forepaw from `paw`, a hind foot from `foot`, and so on, never from a
  `color` of its own; the right one of a pair that differs takes `earRight`,
  `irisRight` or `pawRight` (tanyuan's folded right ear, K3V1N's orange eye,
  mumuyou's pink forepaw). So every
  friend's palette opens with the same roles in the same order, one table of its
  colours. A role is a colour, or the name of another role (`paw: 'face'`) or of
  a house shade (`body: 'furShade'`), whose colour it takes. The friend's other
  colours follow, named for what they paint (`scarf`, `hoodie`, `stripe`).
- Each extra names the feature it draws (`feature`), from the house's list
  (`ANATOMY.features`), grouped by where it sits: the head's (`cheekRuff`,
  `blaze`, `brows`, `forehead`, `cheekMarks`, …), the ears' (`earTufts`,
  `earFold`, …), the hair's (`locks`, `curl`, `streaks`, …), the body's
  (`chest`, `belly`, `shoulders`, `thighs`, …), clothes (`bandana`, `hoodie`,
  `hood`, `drawstrings`, …), the tail's (`tailTip`, `tailMarks`, …) and the
  limbs' (`cuffs`, `socks`, `toes`, `soles`). One friend's eyebrow dots are
  `brows` as much as another's, whatever their colour or layer. A feature that
  no friend has had yet is added to the list first.
- Each feature turns one way for every friend (`ANATOMY.turns`; see
  [Turning](#turning)): `chest` lies on the front, `hood` on the back, `brows`
  on the face, `earInner` faces forwards, and `glasses` show only facing the
  viewer, whoever wears them.
- The sections, the stand's keys, the extras' layers, a spec's turn numbers and
  an extra's turn group are checked by name, so `feet` written for `foot` is
  caught.
- Every friend's drawing has the same parts, by the names a mounted rig gives
  them (`ANATOMY.parts`, `rig.parts`): what a pose moves, and all that the code
  that animates a friend may rely on. A part that a friend lacks (`ears: false`,
  `eyes: false`, `mouth: false`) is still there, empty. The head's layers come
  in one order for all of them; an ear drawn over the head, as Terry's lobes and
  cowosus's folded ear are, says so (`ears.over`).

The anatomy makes the friends alike in what they are made of; the house contract
(`test/contract.test.js`) makes them alike in what they do, which is what the
clips, the feelings, the gallery and the films rely on. Every friend but Claude
is held to every promise of it, so that the code that animates a friend never
needs to know which friend it is: every movement and feeling poses it in finite
numbers, sitting and standing; it turns to each quarter in finite numbers with
all its parts, its face ahead of its head side-on and hidden from behind; a
mounted rig draws each pose as a fresh render does, turned or not; it sits and
stands on its ground, facing any way, and keeps a foot there as it walks; its
limbs show against what lies behind them (by at least the colour difference by
which phy's warm white, the palest the house allows, stands off the paper); it
waves, points and beckons with the arm away from its tail; and its ears turn
about their roots, below them, so that a positive ear rotation turns them out.
The one ear that turns otherwise does so by design: cowosus's folded ear, drawn
as the flap that hangs from its fold, turns about the fold, above it, so that a
positive rotation swings it in against the head, and the test names it, so that
no other ear hangs from a pivot above it by mistake. A paw raised in front
of the face shows against it, even where it is the face's colour, since it
takes its house shade there (no ink outline being the house's rule). At the key
pose of every gesture the library offers (the wave, the cheer, the jump, the
stretch, the point and the beckon, each where it holds an arm highest, and each
feeling's standing gesture, held), every paw that the gesture moves a paw's
breadth shows at least half its outline against what lies round it, the head,
the body, the tail and the other paw included, by the paper edge where it must
(see [Standing](#standing)); where a paw meets its own arm, about a quarter of
its outline, nothing can show. And posing any friend through a second of its
idle writes no more attributes than the contract's `IDLE_WRITES` allows,
seated and standing, so that what a pose costs a page cannot creep up.

Claude keeps the shape of Claude Code's mascot, and its spec the names it had
before the roles (`body`, `eye`). A spec without a role draws its part as one
written before them did: the head, ears, arms and tail in `fur`, the eyes and
the mouth in `eye`, the body in `chest`, and the legs in the body's colour.

## The pencil

`render` and `mount` colour every character in with coloured pencil
(FWIENDS.md): one mask over the whole drawing lets the paper show through in diagonal
strokes, fine tooth and patches of lighter pressure. There are no outlines.
The mask is measured in the picture's own units rather than head units,
since a pencil is the same size however large the drawing; it stays put while
the character breathes or turns (in a scene, a character that travels takes its
paper with it, as a figure cut out of paper would), and, being an image, costs a browser one draw rather
than one per frame. A render with a background of its own lays a sheet of
paper, cut to the character's outline, under the drawing, so the pencil shows
paper rather than the background. `{ bg: false }` draws no background, so the
pencil shows the page's own paper; `{ bg: 'page' }`, for a page that may turn
to the dark sheet, does the same but adds the cut-out with the class
`pf-cutout`, which the library shows only on the kit's dark sheet and in
forced colours (it adds its own rules to the page the first time it draws such
a friend; `PhyFriends.pencil.cutoutStyle` holds the CSS text, and
`PhyFriends.pencil.clear()` releases cached pencil bitmaps that no live rig
displays, revoking their blob URLs). `{ pencil: false }` draws the flat shapes
alone, for an icon too small to hold the texture or for matching a flat
reference picture.

## Scenes

`lib/fwiends/film/scene.js` puts several friends on one sheet of ruled paper,
measured in head units (a rule every 54, so a friend stands five rules tall).
Everything in it is a cue at a time on the scene's clock, and a frame depends
on the time alone, so a film plays in a page and `pf.py film` films it frame
by frame from the same script, while a game adds cues as it goes.

```js
const scene = PhyFriends.scene.create(document.querySelector('#stage'), { width: 1600, height: 900 });
const phy = scene.add('phy', { x: 520 }), yuda = scene.add('yuda', { x: 1100 });
yuda.enter({ from: 'right', at: 0.5 });
phy.look(yuda, { at: 1 }).say('hi, Yuda', { to: yuda, at: 1.2 });
yuda.emote('♪', { at: 2 });
if (!scene.film({ duration: 4 })) scene.play();   // Filmed by pf.py film; played live otherwise.
```

Friends hop, look, show marks and feelings (`yuda.feel('surprised', { at: 2
})`, from `lib/fwiends/src/emotion.js`, with its mark) and play clips, each
made for the friend that plays it (`PhyFriends.anim.parse(clip, { spec })`,
which evaluates clip expressions through a small parser without `eval` or
`Function`):
`yuda.play('wave')` waves with the arm away from his tail, and a feeling in an
expression is his own; phy, the host, may also speak. A friend sits unless it
is added standing (`scene.add('yuda', { stance: 'stand' })`) or stands up on
cue (`yuda.stand({ at: 1 })`, and `sit()` to sit down again). It rises through
every height in between (the pose's `rise`), and its eyes, and the marks and
words above them, rise with it. While it stands it walks where a seated friend
hops (`PhyFriends.anim.WALK` and `walking`), and never skates: its step
follows the distance it has gone, so a planted foot stays where it was put.
Facing the viewer the foot on the side it goes to steps out and the other
closes up; side-on, its legs swing forward and back. A walk keeps the time its
cue gives, at no more than five steps a second (`WALK.cadence`): where the time
is short, it lengthens its stride as far as the friend's legs reach
(`anim.gaitOf(spec)`, `anim.walkSteps`), and where they cannot reach, it hops,
so that the further it goes in the time, the sooner it hops, and never the other
way. Given no time, it walks at the walk's pace however far it goes, taking a
little longer only where its legs need more steps than the pace allows.
`moveTo(x, { hop: true })` hops all the same; a hop gathers itself first and
squashes as it lands. However a friend gets about, its moves weigh on the rest
of it (see [Pose](#pose)).
`lib/fwiends/src/cast.js` holds the rules for friends together (FWIENDS.md,
"scenes"), and the scene enforces them: two friends are strangers unless
`lib/fwiends/characters/cast.js` says their owners know each other, strangers
keep a strip of paper between their outlines as drawn (whichever way they
face, sitting or standing) and neither talk to nor hand things to each other,
and only a friend with a voice says or writes words (`scene.write(text, { by:
yuda })` checks a friend's writing as `say()` checks its speech); a friend
other than phy uses the hand its marks are written in. A film made for one
owner alone (`PhyFriends.scene.create(el, { madeFor: 'yuda' })`) lets that
owner's friend say and write a few drafted lines as well. A broken rule
throws, saying what would allow it, and its error's `code` is
`PhyFriends.cast.BROKEN`, which tells it from a slip in a page's own code.
Without the cast's data loaded, its rules throw too; `PhyFriends.cast.installed`
says whether it is, for code that can go on without it. Each frame credits the owners of the friends in it, and a friend whose owner
has not agreed to films or games marks the scene "draft". `credits: false`
turns the frame's credits off: a game that runs only in the page then links
each owner in the page's small print, and a film names the owners once,
written large, and leaves the links to its post, since a link in a video
cannot be clicked. Props are specs too (`lib/fwiends/film/props.js`,
`lib/fwiends/props/`): `scene.prop('cake', { x: 900 })` places the shared cake
on the floor, `state: ['lit']` draws it with its candles lit, `palette: {
paper: PF.get('yuda').palette.scarf }` draws the party hat in Yuda's cyan, its
shade following, and `scale: 2` draws a prop twice as large.
`cake.state('lit', true, { at: 12.5 })` lights the candles on cue without
drawing the cake again; `cake.reveal({ at: 72, seconds: 3.6 })` draws it in
from the bottom up (or `from: 'left'`), as handwriting writes itself, and
`cake.erase({ at: 90 })` rubs it out the same way, after which none of it
shows. `hat.recolor({ paper: PF.get('yuda').palette.scarf }, { at: 80, amount:
0.2 })` colours a prop in: the same drawing in those colours, merged over its
own, comes in over it as `reveal()` draws, until `amount` of it (here the
bottom fifth) is coloured. A prop may be coloured in again, each colouring
over the last and from the same side, and only one placed by name or by spec
can be coloured in at all. A drawing of a film's own (`{ w, h, svg }`) is
placed as before, and a scene that names props loads
`lib/fwiends/film/props.js` and the props it names after
`lib/fwiends/film/scene.js`. A scene follows the viewer's reduced-motion
setting unless given its own `reducedMotion` (anything with `matches`): say hi
passes `{ matches: false }`, so that it plays live as it is filmed, and
decides itself what the setting means (it never starts by itself). A friend's
moves may be cued in any order: each starts where the moves before it in time
leave the friend. `paper: false` leaves the scene's ruled paper out so the
page's own shows through, and `write(text, { graphite: true })` is for a title
only (STYLE.md §3); `write(text, { pen: TITLE_PEN })` writes the gallery's
title stroke by stroke (`lib/fwiends/src/pen.js`). A page loads, in order,
`lib/fwiends/src/phyfriends.js`, the characters, `lib/fwiends/src/anim.js`,
`lib/fwiends/src/emotion.js`, `lib/fwiends/src/cast.js`,
`lib/fwiends/characters/cast.js` and `lib/fwiends/film/scene.js`, with
`lib/fwiends/src/pen.js` and `lib/fwiends/src/title-pen.js` before the scene
where a title writes itself. A page that shows a film also loads
`lib/fwiends/film/film.css` after the site's stylesheets (`papers.css` among
them) and `lib/fwiends/film/film.js` after the scene, and lays its stage on the
page as notebook paper (`<div class="stage" data-paper="notebook"
data-ruling="plain">`), so that the page follows the reader's light or dark and
the film stays on paper. The films in `demo/` are built
this way: `python3 tools/pf.py film demo/roll-call/index.html --draft -o
out/roll-call.mp4` films one while its friends' owners have yet to agree to
video.

## Pose

Every field is optional:

```js
{ x, y, squash, tilt, headX, headY, turnX, turnY, lookX, lookY, blink, widen, lid, lidTilt, earL, earR, hair, tail,
  blush, flush, eyes: 'open' | 'happy' | 'closed' | 'squint' | 'swirl', eyeL, eyeR,
  mouth: 'none' | 'w' | 'smile' | 'frown' | 'o' | 'v' | 'flat' | 'wobble' | 'open', show: 'laptop side',
  stance: 'sit' | 'stand', rise, crouch, lean, tip, armL, armR, elbowL, elbowR, legL, legR, stepL, stepR, over: 'armL armR',
  facing: 0 | 90 | 180 | 270, yaw, pitch, roll, headYaw, headPitch, tailFold }
```

`squash` stretches (+) or squashes (−) the friend about the ground: the body
alone, by `PhyFriends.SQUASH.body` times as much, for a friend with limbs, its
head keeping its size; the whole of Claude.

`rise` adds to the stance (0 for `sit`, 1 for `stand`), the sum held between 0
and 1, and the friend is caught at that height. The rest of the last line moves
the limbs (see [Standing](#standing)): a friend takes less of it the lower it
is, and none seated, but for `lean`. `armL` raises the left arm (the viewer's left) in
degrees, 0 hanging and 90 held out level, and `elbowL` bends it further along:
+ carries on the way it raises, as in a wave, and − curls the paw in towards
the chest. `legL` swings a leg out at the hip, `stepL` lifts its foot (head
units), `crouch` drops the hips with the feet planted, and `lean` tips the upper
body about the hips (+ to the viewer's right, as `tilt` tips the head), or,
seated, about its seat, head and all. `tip` tips the whole standing figure about
the ground between its feet, which stay planted (+ to the viewer's right, in
degrees, which `PhyFriends.anim` clamps to ±15°): the hips go with it, and the legs reach
back to the feet. `over` names the arms drawn whole in front of everything,
shoulder too.

`lid` brings a lid down over the open eyes, cut straight across (0 up, 1 shut),
and `lidTilt` slants it: + lowers its inner end, for a cross look, − raises it,
for a sad one. Unlike `blink`, which squashes the whole eye for a moment, a lid
is held. `flush` spreads the blush (0.5 makes each cheek half as large again),
since `blush`, its opacity, can only fade it. `show` lists the extras to draw
that a spec keeps for a cue (`show: 'laptop'` on an extra), such as a prop;
reduced motion leaves it out, since it is not the face.

`earL` and `earR` turn the ears about their roots, in degrees: + turns an ear
out, as it droops or flaps, and − turns it in, as it pricks up. A flap that
hangs from its fold, as cowosus's folded ear does, turns about the fold
instead, so + lays it against the head and − lifts it away.

`tail` wags the tail about its base, in degrees: + swings the tip outward and
− tucks it in behind the body. The clips keep it within about ±12°, a quick
move's weight (below) swings it further, and `PhyFriends.anim` clamps it to
±45°.

`facing` turns the whole friend round, a quarter at a time (see
[Turning](#turning)); like the other numbers, it adds up when clips are
layered, so a clip that turns a friend by 90 turns one already side-on to face
away. Side-on, a positive `armL`, `elbowL` or `legL` swings that limb forward,
on either side, so a wave reaches forward and a walk strides
(`PhyFriends.anim.walking(u, steps, { distance, gait, facing })` keeps the
planted foot still side-on as well); from behind, the friend being its own mirror image,
`armL` is the arm on the viewer's right.

A head turn (`turnX`, `turnY`) is faked with per-layer parallax: ears and the
tail slide back, while the face, eyes and hair slide forward. That gives a
convincing 2.5D head turn for look-at effects.

```js
const rig = PhyFriends.mount(document.querySelector('#box'), 'howdi');
rig.setPose({ lookX: 0.8, turnX: 0.5, eyes: 'happy' });
```

A friend at rest is posed by its idle, `PhyFriends.anim.idleOf(name)`, which
pages and scenes play under everything else. It is a stream that never
repeats, and still, on a given page, a function of the friend and the time
alone, so any moment can be drawn on its own (its tempo, below, depends on
which friends the page defines): its breath wanders a little in tempo and in depth; its
head, its weight and its tail sway on slow waves whose lengths share no period;
and its blinks, glances, ear flicks and tail swishes come at times drawn afresh
for each stretch of a few seconds. Each friend breathes at a tempo of its own
(`anim.BREATH`), about every 2.7 seconds for a figure of the house's build,
more slowly the heavier its build (`anim.buildOf(spec)`, from its body, its
head and its tail, never its name) and faster or slower by up to 8% as its seed
has it. Where that leaves two friends of the cast within 1.2% of each other,
the cast's tempos are spread (`anim.breathOf(name)`), each moved as little as
can be and their order kept, so that no two breathe in step. The spread takes
the cast's friends that the page defines (every friend it defines, where no
cast is loaded); any other (a film's working copy, the tuning page's
placeholder) keeps the tempo its build and seed give, and one known by name
alone, which nothing defines, the house's build (`idleOf(name, { spec })`
gives it its own). Its ears and its tail sway with each
breath less the longer they are, and a big head bobs less. Its head follows a
glance a moment after its eyes. Claude, without the house's figure, takes the
house's build and keeps its head still while its eyes glance. The library's
`idle` clip is the same idle looped in 8 s, for exports.

A move weighs on the rest of the friend. Wherever a clip or a scene takes its
root (`x` and `y`), each loose part hangs on a spring driven by the root's
acceleration a and its speed (`PhyFriends.anim.inertia(path, { spec })`): the
standing figure `tip`s by atan(a/g) toward where it speeds up, its head
(`headX`, `headY`, `tilt`) lags as it sets off and carries on a little as it
stops, its hips `crouch` on landing as far as the fall was long, and its ears,
tail and hair sag as the floor pushes it up, float as it falls and trail behind
the way it goes. Every spring is overdamped (its damping ratio is over 1), so a
part settles without swinging past its rest, and goes no further than its
reach. How far and how slowly a part swings comes from the spec, never the
name (`anim.massesOf(spec)`): the head's share of head and body, and the ears'
and tail's length against the house's. A part the figure lacks has no spring,
so Claude, which never stands and has neither head nor tail of the house's, is
moved in its ears (its arms) alone. The springs are stepped from the first move
at a fixed step, so a frame is still a function of the time alone, and a
looping clip loops with the steady swing that it settles into.
`anim.weighed(clip, { spec })` weighs a clip, once: a clip made of a weighed
one (`layer`, `seq`, `loop`, `mirror` and the rest) is weighed already, and is
not weighed again. Every way of playing a clip on a friend weighs it: a player
(`anim.play(rig, clip)`, for the rig's spec), `parse(clip, { spec })`, a
friend's stack (`stack({ spec })`), and a scene, which weighs the friend's
travel too; so the hop and the jump leave their follow-through to it, and the
walk on the spot, at rest at every whole step, leaves to it what follows the
body late, which settles when the walk ends. The weight's memory is bounded
however long a clip plays (`inertia(...).size()`), and it swings a tail no
further than `INERTIA.tail` either way, so that a long tail never reaches the
head.

## Feelings

`lib/fwiends/src/emotion.js` (`PhyFriends.emotion`) shows how a friend feels
with the parts every friend drawn on the house template has, so every feeling
works on every one of them without a new drawing. There are twenty-four,
listed from the pleased to the drowsy: happy, excited, laughing, playful,
fond, content, relieved, proud, determined, inspired, curious, thoughtful,
shy, surprised, confused, flustered, nervous, scared, cross, dizzy, bored,
sad, sleepy and asleep. Each comes in four forms, all partial poses that layer over a
friend's idle clip:

```js
const E = PhyFriends.emotion;
PhyFriends.render('howdi', { pose: PhyFriends.anim.sample(E.face('sad')) });  // A still.
E.react('surprised');   // A clip that plays once as the feeling comes on: a start, with the mouth open.
E.hold('curious');      // A looping clip: the head tilts one way, then the other.
E.feel('sleepy');       // A clip that never ends: a yawn, then nodding off.
E.greeting('howdi');    // The hi every page uses: a hop for joy.
```

A feeling's body language follows from where it sits on two axes, valence
(unpleasant to pleasant) and arousal (drowsy to alert), after Russell's
circumplex of affect: alert ears stand up and drowsy or unhappy ones droop, a
pleased friend holds itself up and an unhappy one slumps (`E.posture`). The face
adds what the axes cannot say: the eye and mouth shapes, the lids and where the
eyes look. So feelings that sit close look alike, and a new feeling needs only
its place, its face and its movements. A friend standing has arms, so its
posture carries them too (raised and out when pleased or alert, in and low when
unhappy, limp when drowsy), and most feelings add a gesture of their own: paws
up by the face when excited and in front of it when scared, drawn in to the chest when flustered, together when shy
or nervous, clasped under the chin when fond, on the hips when proud; fists at
the chest when determined; a paw raised beside the head when inspired, by a
winking eye when playful, at the chin when thoughtful and under it when
curious; the sides held when laughing, a shrug when confused, the arms out for
balance when dizzy and folded when cross. A friend takes less of them the lower
it is, and seated it ignores them. Most feelings have a mark, which a scene
shows with `feel()`: written in the hand (`!` for surprise, `??` when confused,
`z`, repeating, for sleep) or drawn in a line as thick as the hand's (a heart
when fond, a bead of sweat when relieved or nervous, a sparkle when excited, a
light bulb when inspired, a swirl when dizzy, and the `♪` of contentment, a
letter the hand lacks). `E.markMarkup(mark)` gives either as the markup for an
element whose font size is the mark's. `E.describe(name,
'Howdi')` gives a screen reader "Howdi looks surprised." What the code that
shows feelings needs to know of one, it asks the library: whether it turns a
friend inward, so that it stops following the pointer (`E.inward('shy')`), and
what a screen reader hears of the greeting (`E.describeGreeting('Howdi')`).
`anim`'s `parse` understands the four forms, so `pf.py anim howdi --clip
"layer(idle, hold('content'))"` films one, `tools/animate.html` plays any of
them on any friend, and `tools/feelings.html` shows every friend in every
feeling. A page or a scene lays a feeling over a friend's idle on a stack of
timed layers (`PhyFriends.anim.stack()`), each fading in and out over 0.15 s,
eased at both ends. A face's eye and mouth shapes cannot fade. The eyes change
theirs under a blink, fully shut at the moment of the change (`anim.SWAP`), as
a reaction brings in its face's eyes too; under reduced motion they change at
the same moment without it. A mouth changes without a blink, at the fade's
ends: it comes in as its layer starts to fade in and goes as it ends fading
out (a reaction's, as it starts), and so does an arm laid over everything
(`over`), while the arm is still where it was. `PhyFriends.anim.mirror(clip)` plays a clip toward the other side:
what turns one way turns the other, and each arm, leg, ear and eye changes
places with its pair.

Claude keeps every rule but the shape, and its ears are arms, so its spec sets
`emotions: false` (`E.fits('claude')` is false): given its spec, a feeling is
its movement alone, with no face (`E.react('surprised', { spec: 'claude' })`).
Its hi is the same hop with a smile alone (`E.smile('claude')`): the happy eyes
and mouth, without the blush or the posture.

## Picked up

`lib/fwiends/src/lift.js` (`PhyFriends.lift`) picks a friend up by the scruff
of its neck, as `demo/scruff/` does with every friend:

```js
const L = PhyFriends.lift, swing = L.pendulum('howdi');
friend.carry = t => L.hang('howdi', { up: 1, angle: swing.angle, speed: swing.speed, t, kick });  // A live friend (below).
swing.step(dt, handAccelerationX, handAccelerationY);   // Head units a second squared, y down.
box.style.transformOrigin = `${s.x}px ${s.y}px`;        // s = L.scruffInBox('howdi', box.offsetWidth, { rise: 1 }).
box.style.transform = L.transform({ dx, dy, angle: swing.angle });
```

A friend is held where its head tilts (`rig.neck`, `PhyFriends.neckOf`),
raised as far as its pose raises its head and carried as far as its squash
stretches the figure (`L.scruffOf(spec, pose)`, `PhyFriends.stretchOf`); one
that never stands, whose head is its body, as Claude's is, by the middle of
its top edge, `LIFT.grip` below it. Held, it hangs (`L.hang`): `up`, from 0
to 1, unfolds its legs out of its seat (the pose's `rise`), and once up it
hangs limp, as a kitten held by the scruff does: its legs stretched past
their reach (`crouch`) and hanging together, its arms hanging in front of its
chest with the paws drooping, its body drawn long by its own weight
(`squash`) and its tail hanging down. `L.hangPose(spec, up)` gives the fields
of the hang that move the scruff in the friend's box. It swings about the scruff as
a damped pendulum (`L.pendulum`), its length the way from the scruff to the
feet hanging below it (`L.lengthOf`), under the weight's gravity
(`anim.INERTIA.g`) less the acceleration of the hand that holds it, so that a
hand that sets off leaves the feet behind and one that stops swings them on;
damped at a ratio of 0.1, it swings past its rest a few times and is all but
still within four seconds. It is stepped at a fixed step, so the same hand
swings it the same way however often a page draws. While it swings, its head
stays a little more upright than the rest, and its legs, arms, ears and tail
trail the swing, the ears and the tail by their length against the house's
(`anim.massesOf`), so that Claude's short arms barely move. Now and then it
paddles its feet (`L.kicks(name)`, a bout every few seconds at times seeded
by its name), and set down (`L.landing`), it squashes onto its feet, its legs
giving, springs back and sits down. Under reduced motion it hangs without
swinging, trailing or paddling (`still`), and a page lifts and sets it down
in a cut. A friend that never stands keeps its shape: it swings as one block
and lands with a squash of the whole. How a friend feels about being picked
up is the page's to add, from the emotion library, which gives a friend that
shows no feelings none. A page turns the friend's box by the swing about its
scruff (`L.transform`, with the scruff's place in the box from
`L.scruffInBox`); the lift loads after `lib/fwiends/src/anim.js`.

`lib/fwiends/src/carry.js` (`PhyFriends.carry`) does all of it for the
friends of a live stage (below), so that any page can let its friends be
picked up and put anywhere:

```js
const carry = PhyFriends.carry.attach(stage, { announce: say, changed: c => updateButton(c), tag: friend => labelOf(friend) });
carry.lift('howdi');   carry.putDown('howdi');   carry.toggle('howdi');
carry.liftAll();       carry.putAllDown();       carry.reset();   // Every friend back where the page put it.
```

A press on a friend that moves or lasts picks it up by its scruff (a finger
must be held on it a moment, so that a finger swiping over the friends still
scrolls the page, and once it has the friend the page does not scroll under
it), and it hangs from the pointer wherever the pointer takes it on the page,
which scrolls when the pointer nears the window's top or bottom edge. Let go
of, it is set down there, on the rule under its feet (the page's `--L`), and
stays there until it is picked up again; one let go of high above the paper is
lowered by the hand to hang no higher over its place than a friend lifted
where it stands, so that every fall is a short one. A click, a tap, Enter or
Space lifts a friend where it stands or sets one down (`click: false` leaves
them to the stage, as on a page where a click says hi, but for setting down
one that hangs; no friend is greeted or stroked while it is carried, or by the
click that ends a carry), and the arrow keys carry one that hangs a rule at a
time.

A page that writes each friend's name under it gives the carry that element
(`tag(friend)`): it stays where the friend stood while the friend hangs there,
is out of sight while the friend is carried elsewhere, and comes back under
its feet where it lands, kept clear of the others as the friend is, by a
little paper rather than the cast's strip, and clear of every friend's ears,
which the strip leaves out, and of the page's words that the page names
(`words`, a selector: a friend may stand in front of a heading, but its name
never covers the heading's words); the carry moves it by its transform, so the
page centres it by `translate`.

Wherever it is set down, the cast's rules hold: no friend lands on another,
strangers keep a strip of paper between their outlines (`PhyFriends.cast.gap`,
the outline measured as the scenes measure it, ears apart), and none is set
down over a link, a button, a field or the word "draft" (`keepClear`); a
friend let go of too near one slides aside as the hand sets it down, to the
nearest place that keeps them, along the rule or on one further down, or, with
no room below, further up (`PhyFriends.carry.clearSpot` and `ruleBelow`), and
on a page with no room at all, at home if that is free, else past the foot of
the page. A friend set down elsewhere, or on its way there, moves the least it
must to keep them as the page's width changes.

Its shadow, hatched in pencil on the rule under it, shrinks and fades the
higher it is held, and stays under it once it stands away from home, where the
page draws no ground of its own; strokes trail a friend that swings fast.
Picked up, a friend gets flustered, swung hard for a while dizzy, and set down
it lands, sits down and thinks about it (…); Claude shows none of it.

The page's layout never moves: a friend carried away is drawn there by a
transform of its box, over the page's words, and once it stands there, on its
own paper cut to its outline (its `pf-cutout`, shown on either sheet while it
stands away from home) so that they never show through its pencil. In the air
it goes without: that paper is a copy of the whole drawing, drawn afresh every
frame the pose changes, which would cost a carried friend a frame in two.
While it hangs, the box is moved by `translate3d` (`L.transform`), on a layer
of its own that the browser moves without painting the page under it again;
standing, it is moved by a flat `translate`, so that friends set down about
the page hold no layers. Its place is held in page pixels, so that it stays on
the paper as the page scrolls and as the layout changes about it
(`carry.measure()` reads the layout again, as it does by itself whenever the
page's size changes). The carry needs `stage.use` (below), and loads after the
lift.

## Alive on a page

`lib/fwiends/src/live.js` (`PhyFriends.live`) brings friends to life on an
ordinary page, as the gallery and the style guide's portrait are brought to life:

```js
const stage = PhyFriends.live.stage({ announcer: document.querySelector('.announcer') });
stage.add(document.querySelector('.portrait'), 'phy', { label: 'phy' });
stage.start();
```

For heads that turn with the eyes, load `turnaround.js`, `orient.js`,
`orient-motions.js` and `attention.js` after the core, animation and
emotion scripts and before making the stage. Without attention the stage
keeps its small turn by parallax.

Each head follows `watch`, a greeting, the pointer or finger, then keyboard focus,
in that order. At rest the heads turn towards the middle of the stage, 38% down
the window, within 21° either way and 7° up or down. The reading depth is 90% of
the stage width, up to five box widths, so even two columns look in. The eyes
lead by 80 ms. A small glance moves only the eyes. The head holds a departed
point for 1.2 s. A look grows in after arrival and a scroll changes it on fours.
Keeping still brings the head straight back to the front.

On the second hi a friend that turns twirls once (`emotion.describeGreeting(label, true)`).
The others watch with plain faces. On the third hi the friend turns away from the
hand and peeks back. A stroke tips the head towards the hand and sleep tips it
forwards. On waking to a pointer, only the nearest visible sleeper looks twice.

`attention.aim(eyes, point, reading)` uses client coordinates and `eyes.width`.
Without `point.stageWidth` the reading depth is five box widths. The stage measures
boxes again on scroll and resize, and eyes on rising and sitting. `attention.follow(spec)`
returns null if the friend cannot turn. Otherwise it returns a function of a pose
and a frame that adds the look and says whether it needs another frame at once.

At rest, `rig.seatedReach(clearance)` measures how far the seated body and tail
extend beyond the box in head units, adding clearance on each side they cross.
A look leaves them in place and the twirl draws them inside the box.

Each friend rests on the bottom edge of its box, seated unless it is added
with `stance: 'stand'`; then it stays standing through a hi or a feeling, and
its ears reach further above the box. It breathes and blinks with its own idle
(`anim.idleOf`, see [Pose](#pose)), follows the pointer, answers a hi (a click, a tap, Enter or Space), and
feels what a visitor does to it (`lib/fwiends/src/live.js`); the stage says what
happened in the page's live region (`.announcer`, in
`lib/style/site/pencil.css`). A box that is a button takes `role="button"`,
`tabindex="0"`, a short `aria-label` ("say hi to phy") and an
`aria-describedby` pointing at a `hidden` element that says what the friend
looks like. That element stands beside the box, not in it, since mounting
replaces what the box holds. The page keeps its own layout; the gallery's roll
call moves its friends and turns their eyes through two hooks on each friend,
`travel` and `watch` (another friend to look at, or a point on the screen),
and a friend's `smile()` lasts until the function it returns is called, as on
the gallery while a friend's owner's credit is pointed at. A third hook,
`carry`, lays a pose of the page's over everything a friend does while the
page holds it, as `PhyFriends.lift`'s hang (above), and has the friend drawn
on every frame meanwhile; `friend.box` is the box it was mounted in. A page
or a module may add hooks to a stage it did not make, `stage.use({
beforeFrame, afterPose, busy, canDoze, beforeHi, beforeStroke })`, each running after the stage's
own (beforeHi and beforeStroke refuse what either refuses), as `PhyFriends.carry` does. The stage's
`onStroke(friend, seconds, held)` tells a page how long a friend has been
stroked, and whether a finger held still on it has stroked it;
on the gallery, stroking Terry for five seconds opens the tuning page
(`tools/tune.html`), on which the proportions are tuned, and stroking
every friend that shows feelings, each at least once in one visit, opens the
feelings sheet (`tools/feelings.html`) once the last one's ♪ has shown.
Options fix a pointer, a hi or a feeling for screenshots (the gallery's
`?px=..&py=..`, `?hi=<name>` and `?feel=<feeling>`; a feeling so fixed returns
after a hi or a stroke) and set how long the friends wait before they doze
(`?doze=<seconds>`). Woken, the sleepers start one after another rather than in
one frame: by a key, in a seeded order over 0.4 s (`live.wakeSchedule`), and by
the pointer, the nearest first. Under reduced motion the friends keep still but for their
eyes; `PhyFriends.live.keepStill(checkbox, { signal })` gives a reader the same choice
("keep still"), remembered on the device in `live.still`, which every stage
follows unless given a `reducedMotion` of its own (passing an `AbortSignal`
removes its listeners when aborted). `stage.destroy()` stops the frame loop,
disconnects every observer and listener, removes any marks and destroys each
mounted rig. A page loads
`lib/fwiends/src/phyfriends.js`, the characters, `lib/fwiends/src/anim.js`,
`lib/fwiends/src/emotion.js` and `lib/fwiends/src/live.js`, in that order,
with `lib/fwiends/src/lift.js` and `lib/fwiends/src/carry.js` before the last
where it picks friends up.
`stage.sitStill(true)` holds every friend as still as reduced motion does
until `stage.sitStill(false)`, without touching the reader's setting.

A stage draws a friend only while its box is in view, or while it is on its
way into view, and only as often as what it is doing needs:
`stage.pace(friend)` says which. `'now'` is every frame, while it acts (a hi,
a reaction, a clip it plays, its travel) or its eyes or perk are still easing
towards what it watches; `'calm'` is fifteen times a second, while it only
breathes; `'boil'` is as often as the pencil boils, while it dozes, or keeps
still with a feeling or a mark showing; and `'rest'` is not at all. Input (the
pointer moving, a scroll, a key) draws at once every friend it may change, but
not one turned inward (a feeling for which `E.inward` is true, sleep among
them) or in its routine, which looks at nothing and keeps its pace; a hi, a
feeling, a clip or a smile started on any friend draws it on the next frame.
With every friend in view at rest the stage looks in on them four times a
second, and with none in view, or the tab hidden, it draws nothing. Each
friend eases its gaze and perk by the time since it was itself last drawn, so
a friend drawn on fours keeps pace with one drawn every frame;
`stage.draw(t, friends)` draws the stage at time `t` on its clock, every
friend or only those given, as the frame loop does. A friend's first frame
shows it exactly as it was mounted,
and its idle motion grows in over 0.8 s from there, so that a still the page
wrote of it at rest (the gallery's, by `pf.py pages`) gives way to it
unmoved. `friend.play(clip, {
at, hush })` plays a clip from `PhyFriends.anim` over the friend's pose from
stage time `at`, and keeps the idle off the fields the clip moves for `hush`
seconds either side, so that a blink played so never runs into one of the
idle's; the gallery's flourish plays its blinks so (`index.html`).

## Workings

`lib/fwiends/src/workings.js` (`PhyFriends.workings`) shows how a page is
made, in blue pencil (`--blue-pencil`, STYLE.md §3), but only while the reader
asks; a page that does not load it has none of it, and one that does chooses
what it shows:

```js
PhyFriends.workings.attach({
  button,                           // shows and hides them; its aria-pressed follows
  stage,                            // whose friends sit still meanwhile
  friends: stage.friends,           // each drawn over with its construction
  notes: [{ at: title, place: 'above', text: 'the title, in the hand' }],
  reveal: [document.querySelector('#library')],   // the page's own, hidden until then
  tracing: document.querySelector('.troupe'),     // laid over with tracing paper meanwhile
});
```

A friend's construction is the one its spec describes: an ellipse for the
head, the face and the body, a centre line, the line of the eyes with a stroke
for each eye, a triangle for each ear and the tail's spine
(`PhyFriends.workings.construction(name)` gives it alone, as SVG in head
space), drawn through the friend's own camera while its drawing fades. A note
stands `right`, `left`, `above` or `below` an element, or `over` it in place of
its text, and is left out where it would leave the window or outside its
`media` query. Notes are for the eye; what a reader needs goes in a revealed
element. The tracing paper is the kit's (`data-paper="tracing"`,
`lib/style/site/papers.css`), laid in its element under the element's
positioned children, with a short drop that is left out while the reader keeps
things still. Escape hides the workings. The gallery shows its own on "a hundred-odd
lines of code" (`index.html`).

## Workflows

1. **Reproduce an image**: make `lib/fwiends/characters/<name>/`, put the
   picture in its `examples/` as `ref.jpg`, write `<name>.js` with a
   `views.ref` camera matching the crop, and iterate with `pf.py compare
   <name>`. A new character joins the cast (`lib/fwiends/characters/cast.js`)
   and the gallery's list; `pf.py pages` then loads it in every page that
   shows them all and lays out the rows, and `pf.py test` holds it to the
   house contract (`test/contract.test.js`).
2. **Reproduce a design sheet**: crop each figure into `examples/`, add a view
   per figure, and compare against all of them at once; the portrait view is
   the canonical one.
3. **Animate**: pick or compose clips from `PhyFriends.anim` and feelings
   from `PhyFriends.emotion`, try them on every friend in `tools/animate.html`,
   and export with `pf.py anim`, or play them live in a page.
