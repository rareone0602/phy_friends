# phy's fwiends: the gallery and its characters

This file adds what only this project needs to `STYLE.md`: the gallery page,
drawing a friend (`lib/fwiends/src/phyfriends.js`) and staging scenes. Where
the two disagree, `STYLE.md` wins unless this file says why.

Characters are small programs rather than stored pixels (inspired by
[Grokbot Icon](https://grokbot-icon-studio.serio-ai.chatgpt.site/)'s low
Kolmogorov complexity). Wherever they appear, they are **drawn by the factory
from their specs**, never by hand, so every copy matches; another material is
for a one-off, with the owner's yes. However free a piece is (`STYLE.md` §4),
it stages its characters and never redraws them: as in cel animation, they
stay as drawn while the world takes its own colours and light
(`style.html#fwiends`).

**The owners' say.** People and their characters appear only with their
owners' say-so, as the owners give them: name, species, colours, pronoun and
a credit linking to the owner. An owner's wish beats a house rule, `STYLE.md`'s
included, since the character is theirs. It is the first of the guide's four
duties (`STYLE.md` §1): it holds whatever the style, in everything with a
friend in it.

---

## the gallery page

`phy's fwiends` is the project's name wherever people read it (`phy_friends` is
only the repository's and code's). The cast (`lib/fwiends/characters/cast.js`)
is the source of truth for each friend's name, species, credit, order and
consent; Claude stands last, so new fwiends go before it, and any change of
order is checked at every width. `python3 tools/pf.py pages` writes script
tags, rows, reaches and initial drawings into `index.html`; `python3
tools/pf.py test` fails wherever the gallery disagrees with the cast or
includes a friend whose owner has not agreed to the gallery.

- **The gallery page:** layout, row splits, dark-sheet eraser light, labels,
  winks and controls live in `index.html` and `tools/gallery.py`.
- **The opening:** roll call, opening grace and self-writing titles live in
  `index.html`, `phy.html` and `tools/title_pen.py` (rerun if a title or face
  changes).
- **Saying hi:** hover, hi, shy, stroking, dozing, wake order and live-region
  announcements live in `lib/fwiends/src/live.js` and `lib/fwiends/README.md`
  ("Alive on a page"); any page loading `live.js` gets them automatically.
- **The workings:** blue-pencil construction overlay and page notes live in
  `lib/fwiends/src/workings.js`, `index.html` and `lib/fwiends/README.md`
  ("Workings").
- **Favicons and link previews:** run `python3 tools/site_assets.py` after
  character changes to rebuild icons, link previews and `signature.svg`.
- **phy's page:** sign-off page, handles, work links and opening signing live
  in `phy.html`.

## drawing a friend

The factory (`lib/fwiends/src/phyfriends.js`) encodes these rules. A friend is
a spec of about 100 lines, a palette plus shape parameters, not a traced path.
Before turning someone's picture into one, ask the owner how the character is
written (the name's capitalisation, the species and the pronoun, "they" until
told), take one picture as the colour standard and say which, and keep private
references in a git-ignored `private/` folder.

**Make it cute.** Characters are soft and round, with a big head on a small
body. Cute comes before literal, so long as every part can still be told
apart. Where the two disagree, what looks good beats what is spatially
logical, in a turned view as anywhere.

**Coloured pencil:** soft round shapes without an outline, pill eyes in the
character's own eye colour, a soft blush, and no nose or mouth by default.
- The factory applies one coloured-pencil texture and cuts paper to the
  outline on dark or non-paper grounds (`lib/fwiends/README.md`, "The
  pencil"); specs never draw textures (`pencil: false` only for tiny icons or
  `pf.py compare`). Light falls on the scene, never on a character.
- Clothes take their thickness from how they are made, never from a texture:
  a band standing a few units proud of the body (YuanYuan's sash, the roll of
  tanyuan's hood), or cloth lying over cloth (a crossed collar, a front over
  its hem). Painted on to the body's ellipse, clothes read as a print on a
  ball.
- Every colour is one the character really has: fur, hair, markings,
  accessories. A band the owner counts as a marking (phy's crest) is a
  colour, not shading.
- Keep `palette` small (6–13 colours), opening with `PhyFriends.ANATOMY.roles`
  (`lib/fwiends/README.md`, "Anatomy"), followed by markings and clothes named
  for what they paint.
- **Exactly one shade layer.** Derived shades (`<name>Shade`) come from
  `PhyFriends.shadeOf` (`lib/fwiends/README.md`, "Spec"), with no second step
  or reference lighting (no pale rim, darker far side or highlights). Bodies
  wear their fur's or clothes' shade (cloth over cloth takes its own colour);
  elsewhere shade goes only behind a same-colour neighbour (ears behind face,
  back of a ruff, inside a hood). Raised-arm shading and paper edges are
  automatic (`lib/fwiends/README.md`, "Standing"). Set a shade by hand only
  with a comment; where a shade lands on a neighbouring colour, move the
  neighbour, not the shade.
- A pale colour that would vanish on paper takes one slightly deeper tint
  wherever it appears: most whites become `#efeef3`, and phy's warm white
  `#f5ede6`. A dark colour whose shade would read as black takes the lightest
  tint its pictures give it (Fruit's navy, `#283e74`). Judge it on the page,
  not on a flat render, since the pencil lets the paper through.

**Proportions, in head space:** origin between the eyes; head 140–190 wide
across cheeks, ears to about −155, ground around +133 (`PhyFriends.groundOf`),
and eyes about 13 × 32 centred 31–35 either side. One figure sits and stands
through the rig (`lib/fwiends/README.md`, "Standing"), the body squashing
while the head keeps its size. Put seated forepaws and hind feet in
`stand.seat`, neck ruffs, bibs and scarves on `scarf`, hoodies and other
clothes on `body` (under the arms), and sleeves in their cloth's house shade
so they show against the garment's front. Match 1254px close-up references
(tipped 20°) at `scale: 5.5` (`views.closeup`, inherited from `house`).

**Shape vocabulary** (back to front: ears, head, face mask, blush, eyes,
mouth, hair on top): **fluffy ellipses** (head, face mask, chest), **star**
hair mop, **rounded-triangle ears** (inner ears and stripes only where the
character has them), **pill eyes** in one flat art colour (`iris`, `irisRight`)
with no whites, highlight or rim (dark eyes near-black; deepen faint colours
or lighten on dark faces to hold at gallery size; two-colour eyes use
`eyes.shine`, `lib/fwiends/README.md`, "Spec"), soft **blush** ovals in the
owner's colour if any, and no nose or mouth by default.

**Turning round comes from the spec, not from new drawings.** Every fwiend but
Claude turns a quarter at a time through `PhyFriends.TURN`
(`lib/fwiends/README.md`, "Turning"), and through every angle between, tipped
and rolled, by `turnaround.js` and `orient.js` from the same spec, meeting
each quarter exactly ("Through every angle"). Name each extra with its
`ANATOMY.features` entry (override `turn` only where it lies otherwise), draw
back-only parts from the owner's back reference under the body facing
forwards, and fix shared turn problems in `TURN` rather than per-spec numbers.

**Feelings come from the pose.** `lib/fwiends/src/emotion.js`
(`lib/fwiends/README.md`, "Feelings") drives every house-template friend from
its existing parts; tune `eyes.arc` and `eyes.stroke` for happy and closed
strokes. **Keep the spec small:** tune `fluffy`, `star` and ear parameters
rather than raw `nodes`, matching the set's structure as well as its look.

**Claude, the exception.** The last fwiend is Claude (Claude Code's block
mascot, `lib/fwiends/characters/claude/claude.js`), the sole exception to the
house template: `stand: false`, `emotions: false`, squashes whole, stays awake
and smiles only to greet (its credit is Anthropic's).

**Motion.** Idle motion, pointer tracking, 8 Hz boil, calm pacing and
reduced-motion throttling live in `anim.js` and `live.js`
(`lib/fwiends/README.md`, "Pose", "Alive on a page"). Under reduced motion or
"keep still", only eyes and face respond, except that a standing fwiend stays
standing, since its stance belongs to the story rather than the motion.
On the gallery and in a portrait beside a title, the eyes lead a turn of
the head (`attention.js`). Without a pointer or a finger the rows look
towards the reader, even two abreast on a phone. A second hi of a run
brings one turn in the air. The tail pivots at the hip to stay within the
friend's place. The others look on with plain faces. On the third hi the
friend turns shyly away from the hand and peeks back. These turns belong
to friends with the house figure.

**Picked up by the scruff.** `lib/fwiends/src/lift.js` and `carry.js`
(`lib/fwiends/README.md`, "Picked up") handle carrying friends on a page while
keeping the cast's spacing and respectful-portrayal rules below.

## scenes: films and games

Scenes (`lib/fwiends/film/scene.js`, listed in `demo/index.html`) are sheets
of ruled paper in head units (54 per rule, so a seated fwiend is five rules
tall). Everything runs on the scene's clock, so live playback and `pf.py film`
share one script.

**Who knows whom.** Every fwiend belongs to someone, and not every owner knows
every other one. phy, the host, knows everyone; any other two are strangers
until phy says their owners know each other
(`lib/fwiends/characters/cast.js`). The scene checks these rules and refuses
to break them.

| | strangers | know each other |
|---|---|---|
| share a scene, take turns, look at each other, react to the same thing | yes | yes |
| greet from a distance | yes | yes |
| stand close, talk, hand something over, play on one side | no | yes |
| touch, compete head to head, tease | no | only if both owners opt in |

- Strangers keep a strip of paper between them, 40 head units between
  outlines (ears apart), whichever way they face and whether they sit or
  stand; fwiends who know each other may stand side by side. Choreograph so
  that nobody hops past anybody.
- **Only phy speaks in words,** said or written on the sheet. The others
  speak in marks (`PhyFriends.cast.MARKS`, drawn by `emotion.js` and
  `scene.js`), since only their owners know how they talk. Likewise, nobody is
  given a personality, a birthday or any other fact its owner didn't give it.
  A film made for one owner alone (`madeFor`) may draft a few short lines and
  traits for that owner's fwiend, used sparingly and written as its marks are
  (`write(text, { by })`); nobody else sees them until the owner has kept,
  changed or struck each one.
- **Feelings are reactions, not temperaments.** A feeling answers something
  that happens in the scene (`actor.feel('surprised', { at })`, with its
  mark); nobody is shy, cross or sleepy by nature. Aimed at another fwiend, it
  follows the table: a heart or a fond look needs the two owners to know each
  other, and a wink or a laugh at another fwiend is teasing, which needs both
  to opt in. Aimed at a thing in the scene, any feeling will do.
- Nobody is hurt, frightened for a laugh or beaten by another fwiend. Games
  are won against the clock or the page; a miss ends with a fwiend sitting
  down, not falling over, nobody is blamed for it, and each fwiend keeps its
  own best score.
- **The owners are credited where a viewer can follow the link.** A page links
  each owner in its small print, and a frame may credit the owners of the
  fwiends in it on the bottom rule. A video credits them once, large
  (`STYLE.md` §4), in a roll call, say. Without the credits, recompose the
  frame, so that the bottom rule is not left as dead space.
- **Consent is per medium.** An owner who agreed to the gallery has not
  thereby agreed to films or games (`agreed` in
  `lib/fwiends/characters/cast.js`). Until they do, work that shows their
  fwiend carries the word "draft" in a corner, and `pf.py film` refuses to
  film it without `--draft`. A toy is a game, and so is a page on which the
  fwiends are carried about; there the word "draft" comes with a line in the
  footer that says why.
- **Share-alike music** (`STYLE.md` §4) passes its licence to the film, and
  the other fwiends are not phy's to license, so a CC BY-SA track goes only
  where phy alone is on screen.
- **Getting about.** Seated fwiends hop and standing ones walk (gait, cadence
  and inertia live in `anim.js` and `scene.js`; `lib/fwiends/README.md`,
  "Scenes"). They turn with `turnX`, never with a mirror image, which would
  swap two-coloured eyes and reverse K3V1N's mark. A friend rolling along a
  rule rolls on its own outline, from its feet to the tips of its ears and
  back (`orientMotions.make.rolyPoly`, "Through every angle"). Under reduced motion,
  travel becomes a glide, stance changes cut, and films wait to be played on
  their last frame (music videos wait too, and once played run as filmed).

**Props and sets.** Draw every non-fwiend as a prop spec
(`lib/fwiends/film/props.js`, `lib/fwiends/README.md`, "Scenes"), never a
traced path or picture (light is a pale prop, ink an unfilled stroke, per
`STYLE.md` §3–§4). Shared props live in `lib/fwiends/props/`; film-only props
stay in that film's folder. Take a fwiend's colour by palette override rather
than copying hex values, and animate through states (`show`/`hide`) and
`reveal`/`recolor`/`erase` rather than second drawings.
