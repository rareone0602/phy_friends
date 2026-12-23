# phy's fwiends: the gallery and its characters

This file adds what only this project needs to `STYLE.md`: the gallery page,
drawing a friend and staging scenes. Where the two disagree, `STYLE.md` wins
unless this file says why. `lib/fwiends/ARCHITECTURE.md` is the reference for
the code.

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
order is checked at every width. `index.html` writes its rows from the cast as
it opens, and `python3 tools/render.py --test` fails where a friend is drawn
without its owner's consent to the gallery, or is missing.

- **The gallery page:** layout, row splits, the dark sheet's eraser light,
  labels and controls live in `index.html`.
- **The wave:** the friends sit along the rows in a Mexican wave
  (`lib/fwiends/src/wave.js`; `lib/fwiends/ARCHITECTURE.md`, "The wave"). It
  goes to whoever the reader points at, focuses or scrolls to, and stops there;
  a click sends it all the way round. Each friend leaps on its own ground:
  nobody is carried, turned by hand or touched, and neighbours, who may be
  strangers, keep their 40 units throughout, which `tools/test.js` checks. The
  wave stops only where every friend shows its face.
- **Saying hi:** looking, blinking, hi, turning by hand and what the live region
  is told live in `lib/fwiends/src/live.js` (`lib/fwiends/ARCHITECTURE.md`, "On a
  page"); `phy.html` and `style.html` ask for them with `PhyFriends.live`, and
  the gallery only under "keep still".
- **The workings:** the construction in blue pencil lives in
  `lib/fwiends/src/workings.js`, and the page's note on it in `index.html`.
- **The signature:** run `python3 tools/render.py signature` after a change to phy
  to redraw `lib/style/site/signature.svg`. Nothing here draws the icons yet.
- **The link previews:** run `python3 tools/render.py previews` after a change to
  a character to redraw `preview.png`, everybody in rows of seven under the
  title, and `phy-preview.png`, phy's name signed off (`tools/stage.html`).
- **phy's page:** sign-off page, handles and work links live in `phy.html`.

## drawing a friend

The factory (`lib/fwiends/src/figure.js`) encodes these rules. A friend is a
spec, a palette plus shape parameters, not a traced path. It is as long as its
likeness needs.
Before turning someone's picture into one, ask the owner how the character is
written (the name's capitalisation, the species and the pronoun, "they" until
told), take one picture as the colour standard and say which, and keep private
references in a git-ignored `private/` folder.

**Make it cute.** Characters are soft and round, with a big head on a small
body. Cute comes before literal, so long as every part can still be told
apart. Where the two disagree, what looks good beats what is spatially
logical, in a turned view as anywhere.

**The face comes first.** People are acutely sensitive to faces: a jaw a little
off reads as somebody else. The features are the house's, and few:
- **eyes** are the house's plain pills, in the character's own eye colour or
  colours: no other shape, no catchlight, no lash line;
- **eyebrows** only where the owner's art draws them;
- **no nose, and no mouth at rest:** a mouth appears only for a feeling.

Everything else is sculpted from the owner's art, and never stamped from one
mould:
- the head's contour: how wide the crown is, where the cheeks are fullest, how
  the jaw runs to the chin;
- the muzzle: how far it stands out, how broad and how low;
- the fur that frames the cheeks, the head, the body and the tail: how long, and
  how far back it starts;
- the ears, hair, markings, clothes, body and tail.

Look at the face alone, large, from the front, at 45 degrees and from the side,
before anything below the neck. What makes the set one family is the pill eyes,
the coloured pencil, the one shade, the small palette and the shared skeleton,
not a shared head. `lib/fwiends/ARCHITECTURE.md`, "Sculpting", has the fields.

**Coloured pencil:** soft round shapes without an outline, and a soft blush.
- The factory applies one coloured-pencil texture and cuts paper to the
  outline on the dark sheet (`lib/fwiends/src/paint.js`); specs never draw
  textures. Light falls on the scene, never on a character.
- Clothes take their thickness from how they are made, never from a texture:
  a band standing a few units proud of the body (YuanYuan's sash, the roll of
  tanyuan's hood), or cloth lying over cloth (a crossed collar, a front over
  its hem). Painted on to the body's ellipse, clothes read as a print on a
  ball.
- Every colour is one the character really has: fur, hair, markings,
  accessories. A band the owner counts as a marking (phy's crest) is a
  colour, not shading.
- Keep `palette` small (14 colours at most), opening with `fur`, `iris` and
  `blush`, followed by markings and clothes named for what they paint.
- **Exactly one shade layer.** Derived shades (`<name>Shade`) come from
  `PhyFriends.shadeOf` (`lib/fwiends/src/color.js`), with no second step
  or reference lighting (no pale rim, darker far side or highlights). Bodies
  wear their fur's or clothes' shade (cloth over cloth takes its own colour);
  elsewhere shade goes only behind a same-colour neighbour (ears behind face,
  back of a ruff, inside a hood), and the factory leaves it there by itself.
  Never set a shade by hand; where one lands on a neighbouring colour, move the
  neighbour, not the shade.
- A pale colour that would vanish on paper takes one slightly deeper tint
  wherever it appears: most whites become `#efeef3`, and phy's warm white
  `#f5ede6`. A dark colour whose shade would read as black takes the lightest
  tint its pictures give it (Fruit's navy, `#283e74`). Judge it on the page,
  not on a flat render, since the pencil lets the paper through.

**Proportions, in head space:** origin between the eyes; head about 172 wide
across the cheeks, ears to about −145, ground at +133 seated and +186 standing
(`PhyFriends.GROUND`), and eyes about 13 × 32 centred 33 either side
(`lib/fwiends/ARCHITECTURE.md`, "Head space"). The head's are
where a contour starts, and its owner's art says where it ends. One skeleton sits
and stands, and the head keeps its size. A spec gives the seated figure; `sit`
and `standing` move a joint for a friend built another way. Ruffs, bibs and
bandanas go on `neck`, garments on `coat` (under the arms), and sleeves are arms
filled with the cloth's colour.

**Fur** is the house's coat: rows of locks at the outline of every friend but
Terry, a plush toy (`fur: false`), and Claude. A spec writes a line for it only
where its owner's art has it sleeker, shaggier or bare
(`lib/fwiends/ARCHITECTURE.md`, "Fur" and "Sculpting"). A prop has none.

**Shape vocabulary** (back to front: ears, head, face mask, blush, eyes,
mouth, hair on top): a **soft head and body**, a **mop of locks** for hair,
**rounded-triangle ears** (inner ears and stripes only where the character has
them), **pill eyes** in one flat art colour (`iris`) with no whites, highlight
or rim (dark eyes near-black; deepen faint colours or lighten on dark faces to
hold at gallery size; a two-colour eye uses `eyes.low`), and soft **blush** ovals
in the owner's colour if any.

**Turning round comes from the spec, not from new drawings.** A friend is made
of soft solids and its markings lie on them, so one spec draws it from any
angle, tipped and rolled (`yaw`, `pitch`, `roll`), and nothing is ever
mirrored. Marks on the back take `turn: 180`, from the owner's back reference.
Fix a turn problem in the library, never in one spec's numbers.

**Feelings come from the pose.** The table of feelings in
`lib/fwiends/src/face.js` drives every house-template friend from its existing
parts; `eyes.stroke` colours happy and closed eyes that would not show on the
face. Tune the fields the library offers before drawing raw `points`, matching
the set's structure as well as its look.

**Claude, the exception.** The last fwiend is Claude (Claude Code's block
mascot, `lib/fwiends/characters/claude/claude.js`), the sole exception to the
house template (`kind: 'block'`, drawn by `lib/fwiends/src/block.js`): a thick
terracotta block with soft corners, two tall dark eyes and a blush. It never
stands, shows no feelings, squashes whole, and smiles only to greet. On the
third hi it gets out its laptop (its credit is Anthropic's); on the gallery it
works at it until the wave comes, and goes back to it after.

**Motion.** Looking, blinking, greeting and the reader's settings live in
`lib/fwiends/src/live.js`, and gaits, tumbles and what trails behind in
`lib/fwiends/src/motion.js` (`lib/fwiends/ARCHITECTURE.md`, "Motion and scenes",
"On a page"). A friend at rest only blinks. Under reduced motion or "keep still",
only eyes and face respond. The eyes lead a turn of the head. A second hi of a
run brings one turn in the air, and on the third the friend turns shyly away from
the hand and peeks back. A friend turned by hand comes round to face the reader.

## scenes: films and games

Scenes (`lib/fwiends/src/scene.js`) are sheets of ruled paper in head units (54
per rule on the gallery). Everything runs on the scene's clock, so live playback
and `python3 tools/render.py film` share one script;
`demos/stress_test.html` is an example.

**Who knows whom.** Every fwiend belongs to someone, and not every owner knows
every other one. phy, the host, knows everyone; any other two are strangers
until phy says their owners know each other
(`lib/fwiends/characters/cast.js`). `PhyFriends.cast.know` and
`PhyFriends.cast.mayTouch` answer for a pair; keeping the rules is the
choreographer's work, and `python3 tools/render.py gaps` measures the paper between
strangers in every frame of a film.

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
  speak in marks, which their feelings draw (`lib/fwiends/src/face.js`), since
  only their owners know how they talk. Likewise, nobody is given a personality,
  a birthday or any other fact its owner didn't give it.
  A film made for one owner alone may draft a few short lines and traits for that
  owner's fwiend, used sparingly; nobody else sees them until the owner has kept,
  changed or struck each one.
- **Feelings are reactions, not temperaments.** A feeling answers something
  that happens in the scene (`feel: 'surprised'`, with its mark); nobody is shy,
  cross or sleepy by nature. Aimed at another fwiend, it follows the table: a
  heart or a fond look needs the two owners to know each other, and a wink or a
  laugh at another fwiend is teasing, which needs both to opt in. Aimed at a
  thing in the scene, any feeling will do.
- Nobody is hurt, frightened for a laugh or beaten by another fwiend. Games
  are won against the clock or the page; a miss ends with a fwiend sitting
  down, not falling over, nobody is blamed for it, and each fwiend keeps its
  own best score.
- **The owners are credited where a viewer can follow the link.** A page links
  each owner in its small print, and a frame may credit the owners of the
  fwiends in it on the bottom rule. A video credits them once, large
  (`STYLE.md` §4), in a roll call, say. Without the credits, recompose the
  frame, so that the bottom rule is not left as dead space.
- **Consent is for the page, or for video** (`agreed` in
  `lib/fwiends/characters/cast.js`). `gallery` covers everything hosted on the
  `phy's fwiends` page, its waves, toys and games included; no feature there
  needs a permission of its own or the word "draft". `video` is separate only
  because a video is published elsewhere (YouTube, say): until an owner agrees,
  one that shows their fwiend stays a draft.
- **Share-alike music** (`STYLE.md` §4) passes its licence to the film, and
  the other fwiends are not phy's to license, so a CC BY-SA track goes only
  where phy alone is on screen.
- **Getting about.** Seated fwiends hop and standing ones walk
  (`PhyFriends.motion.walk`, whose planted feet do not slide; `gait` is for a run
  or a skip). They turn with
  `yaw`, never with a mirror image, which would swap two-coloured eyes and
  reverse K3V1N's mark. A friend held by the scruff hangs from it
  (`pin: 'scruff'`, `PhyFriends.motion.hang`). Under reduced motion, travel
  becomes a glide, stance changes cut, and films wait to be played on their last
  frame (music videos wait too, and once played run as filmed).

**Props and sets.** Draw every non-fwiend as a prop spec
(`lib/fwiends/props.js`), never a traced path or picture (light is a pale prop,
ink an unfilled stroke, per `STYLE.md` §3–§4). Shared props live there; a prop
only one film needs stays with that film. Take a fwiend's colour by its palette
name rather than copying hex values.
