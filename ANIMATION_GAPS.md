# What a hard animation asks of the library

`demos/stress_test.html` is an eight-second scene for Alfie, Terry and phy, used
to find out what the library cannot do. Section 1 was written from the code of
`f436d91` and its `ARCHITECTURE.md` alone: no frame of the scene had been drawn,
and the older library on `main` had not been read.

One change to the brief was made on paper. It asks for one friend to lift another
and for a high five, but no two owners have opted in to touch
(`optIn` in `characters/cast.js` is empty). So a balloon lifts phy, and the five
stops a hand's breadth short. Neither makes the scene easier.

## 1. Gaps Discovered While Designing Blind

**Orientation**

1. **A pose takes only yaw, pitch and roll, applied in one fixed order.** A
   somersault along the direction of travel is a pitch *before* the yaw, which
   no triple says directly. Workaround: compose three `Frame.child()` calls and
   take the matrix apart into angles again (`anglesOf`, `tumble`).
2. **The head jumps at the poles.** `figure()` holds the head back by
   `LAG * sin(yaw) * |sin(yaw)|`, a function of the yaw *number* and not of the
   direction. When a flip passes 90 degrees of pitch the same rotation is written
   with a yaw 180 degrees away, so the head snaps by up to 36 degrees.
   Workaround: the scene copies the private constant 18 and undoes it.
3. **Paint order is fixed for an upright friend.** The body is 0, the neck 30, the
   head 100 to 116, whatever the pitch. Seen from below, the feet and the body
   ought to cover the head; I expect the head to be painted over them. A lifted
   hand is always 160, also behind an inverted head. No workaround from outside.
4. **The far side of the neck and the ears' two sides are chosen for yaw.** The
   ruff's far side is a constant -14 and the ears are 90 or 107; the tail's key
   uses only the direction of the back. None of these looks at the vertical.

**Limbs**

5. **No free arm.** `arms` takes four named places for the hands. There is no way
   to swing an arm back, to hold something overhead, or to point. Workaround:
   a *negative* share of `'half'`, which extrapolates backwards, for a skip.
6. **No free leg.** `stride` is one number that moves both feet in opposite
   directions. No tuck, kick, crouch, dangle or one lifted knee. Workaround:
   `stand: 0.15` in the air as a tuck, and `stand: 0.4` as a crouch.
7. **No crouch on standing feet.** `stand` blends to the seated pose, so the feet
   slide forward 40 units and the ground rises 53, which the scene has to know to
   keep the soles on the rule. `squash` flattens the head with the rest.
8. **Footfalls are not held.** The scene picks a travelling speed and a stride and
   hopes they agree. Nothing says where a sole is or keeps it there.

**What follows through**

9. **Ears have one shared number, droop, about one axis.** They cannot trail behind
   a movement (forward, back), and the two cannot differ.
10. **The tail only yaws.** It cannot rise or fall on a leap, and it is rigid from
    root to tip, so there is no whip.
11. **Nothing in the library knows about speed.** The scene differentiates its own
    tracks with a delay to make an ear trail.

**Acting**

12. **No `curious` and no `dizzy`.** Both are made here as objects; neither has a
    mark. Dizziness wants eyes of its own, not the squeeze of a laugh.
13. **A feeling is all or nothing in the eyes.** The eyes switch at half strength,
    so a rapid change cuts, and two feelings cannot cross.
14. **No gaze.** Every friend's look is worked out here from positions, with a cheat
    towards the viewer so that a friend looking sideways keeps its face.
15. **Keyframes, easing, layers and windows** are 25 lines of this scene, and the
    next scene would write them again.

**Staging**

16. **No scene.** Each friend is its own SVG and its own filter. Placing, scale by
    depth and stacking are done in CSS; whole friends sort, never their parts, so
    nobody can put an arm round a string or stand *in* anything.
17. **`figure()` says nothing about where things are.** To hang phy by a hand the
    scene rebuilds the root frame, with its private pivot (0, 60, 0), and copies the
    hand from `ARMS.up`.
18. **No props.** The balloon is a friend with no body, eyes or ears.
19. **`hop` runs out of its filter.** The pencil's region ends 330 units from the
    middle of a drawing, so a high leap has to move the element and not the friend.

**Left out**, because there was no way to say it: legs that hang and kick apart, a
hand that closes on the string, ears that fly back in the leap, a tail that whips
after the landing, and a body that stretches at take-off.

## 2. Visual & Geometric Failures Exposed on First Blind Render

From `out/opus56/anim_v1_blind.mp4` and its sheet. (The very first shoot came out
blank: the page's film mode hid its own stage. That CSS rule was fixed, and the
choreography was left as it was written.)

What held: the whole somersault and the barrel roll turn without a jump or a
mirrored marking, both lands are on the rule, and the two circling friends pass
behind and in front of each other cleanly.

| time | what is wrong | cause |
|---|---|---|
| 0.65 to 1.75 | The skip hardly reads. The arms swing inside the ruff's outline, the legs merge into one at every passing position, and nothing in the body leans, so a stiff doll slides along the rule. | gaps 5, 6, 8; the body and the neck are one rigid piece |
| 0.70, 1.20 | Both feet are off the rule on the widest step, where one should carry the weight, and slide on it otherwise. | 8: the bounce and the feet are timed separately |
| 1.90 | The crouch is half a sit: the knees go forward but the soles leave their place. | 7 |
| 2.03 | The take-off has no stretch; the arms hang straight down in the moment they should lead. | 5 |
| 2.47 to 2.70 | The glasses fall apart at the horizon. A lens stands 3 units off the face but is cut where the *face* turns away, so it vanishes at once and leaves one arm of the frame lying across the head. | strokes are clipped at the ball's horizon without their `lift` |
| 2.40 to 2.90 | The ears and the tail keep one shape through the whole flip. At the top they should trail behind the turn. | 9, 10 |
| 2.45 to 2.60 | From above, the head covers everything, which happens to be right; from below (2.80) the hands and the bib lie on top of the chin by luck of their keys. | 3, 4: untested from below, since the flip passes it in three frames |
| 3.10, 4.15 | `squash` flattens the head as much as the legs, so a landing looks like a dropped ball. | 7 |
| 3.10 to 3.75, 4.15 | Dizzy is the face of a laugh. | 12 |
| 3.45 to 4.15 | phy's far eye, and Terry's at 4.7, clings to the edge of the face as a thin green leaf that sticks out of the white. | an eye keeps half of its width at the horizon |
| 4.60 to 5.75 | Walking round one another, both are rigid above the legs, and a tail 90 units long swings like a board. | 5, 10 |
| 5.95 | The five does not read: turned 48 degrees, phy's raised hand is hidden by their own cheek. | 5: `'up'` is the one place a hand can go |
| 6.25 to 8.00 | phy is carried like a statue. The hand cannot go over the head, so the string runs down past the face and the balloon sits on an ear; the legs hang stiff and short, and the squirm is two small feet trading places. | 5, 6, 17 |
| 6.30 | Alfie looks at the reader before the double take, so the first look is missing and the second reads as a late glance. | 14, and no overlap between feelings (13) |
| 6.40 to 8.00 | `!!` stays for as long as the feeling does, and Alfie's falls on phy's ear. | a mark has one place, to the viewer's right, and no life of its own |
| 7.45 to 8.00 | phy's laughing eyes are plum lines on dark fur and all but disappear. | the line of a closed eye does not look at what it is drawn on |
| all of beat 3 | The dark patch under Terry's ear reads as a bruise on the cheek. | the ears are in the wrong place (Part C) |

## 3. Engine Upgrades & Remaining Gaps

Written after reading the older library on `main` (`orient.js`,
`orient-motions.js`, `anim.js`, `emotion.js`, `lift.js`, `carry.js`,
`attention.js`, `turnaround.js`, `live.js`). phy then chose the cast of the second
version: Yuda, YuanYuan, Terry and phy. Yuda, YuanYuan and Terry are strangers to
one another, so each keeps to a place of its own and only phy crosses anyone.

The library went from 1,611 lines to 1,994 in 14 modules, and to 2,041 with what the
characters then needed (below); `main` has 10,232.

| gaps | what `main` does | what this library does now |
|---|---|---|
| 1, 2 | quaternions, read back into three angles with rules for the poles | `pose.q` goes straight into the matrix, so there are no angles to read back and no poles. The lag of the head is measured from the direction of view |
| 3, 4 | order by quarter turns, with exceptions by angle | one rule: which side of the neck we are on. Limbs, tail and extras go by their own depth. A wrap seen from below is a ring |
| 5, 6, 7 | angles for two joints of each limb, a `crouch` | `arms` and `legs` name where the hand or foot *is*, and the joint between follows. `crouch` and `lean` move the trunk over planted feet. `walk` gets a friend up and sits it down with its weight over its feet |
| 8 | a walk cycle against the clock | `walk` gives each step a place on the floor and a time, and the foot rolls there without sliding, through the start, the turns and the stop (tested for everybody). `gait`, by the distance gone, is left for runs and skips |
| 9, 10, 11 | springs integrated step by step | `physics.loosen` puts the ears, two ways, and the tail, along its length, on springs that are stepped through the friend's whole way once and kept, so they swing past, ring and settle, and any frame can still be drawn first |
| 12, 13 | 24 feelings with reactions, held loops and marks | `curious` and `dizzy` (spiral eyes), and feelings that cross: sizes mix, and eyes close on their way to a line. A mark has a side and a life of its own |
| 14 | `attention.js`, for the page's pointer | `gaze(from, to)` between any two friends |
| 15 | clips, tracks, stacks | `track`, `turns`, `blend`, `layer`: 60 lines |
| 16, 18, 19 | `film/scene.js`, prop specs | `Scene`: one sheet and one pencil for everybody, depth, pins. Props stay friends without a face |
| 17 | `lift.js` knows the scruff | `figure().at` names the hands, feet, crown, scruff and loose ends, and a scene can pin any of them |

From the first render: a lens now shows past the horizon until it is really behind
the head; an eye going round the side foreshortens on both axes and is cut at the
edge of the face; a landing bends the knees and leaves the head its shape. Dragging
a friend on a page turns it any way round; it spins on, comes back to face the
reader, and is dizzy after most of two turns.

Refining the characters added four things. `Ball.showing` works out what shows of a
ball sunk into another, for every view: Terry's ears grow out of the back of his head
on it, so their edge slides round in a turn and nothing jumps. A spec can move a joint
of the skeleton (`sit`, `standing`). A head's outline now runs the same way round as
its tufts', which had cut a line through the far eye. Claude's boxes have bowed edges,
depth, and arms that rise.

**The film again.** `stress_test.html` has since been shot anew, as "phy goes up", with Yuda, YuanYuan, phy, Howdi and Terry, and with
nothing of its own that moves a body: every leap is a `flight`, both balloons are a `hold`, whoever walks, gets up or sits down is on a `walk`, and `relay` joins them.
`tools/test.js` measures it as it measures the library. In numbers, for the version before and this one:

| | before | now |
|---|---|---|
| the middle of the mass in the air, off its best free fall | 49 to 58 units | under 0.01 |
| gravity | 1,450 to 1,650 | 2,600 for all |
| speed of a turn in the air | 0 to 844 degrees a second within one leap | one speed for each |
| longest arm, for its length at rest | 2.9 times | 1.5 |
| a foot that is down slides by | up to 146 units | under 1 |
| a foot is drawn off its spot of the floor by | up to 37 units | under 0.02 |

Shooting it found four faults in the library, which are mended there: a foot that tipped on to its toes slid instead of rolling, whoever was lifted dragged a foot through the
floor, whoever let go changed their speed of turning for a fifth of a second, and the picture of the grain was sent to the graphics card for every frame.

**Still open**

- Marks lie on balls and tubes, not on ears: a stripe down the back of an ear has to be
  a zone.
- Wings are flat plates, so side on they are a sliver.

- Two parts change places all at once where they are about as near as each other. In a
  slow tilt or a tumble that is a small pop, at the chin or where an arm crosses the ruff.
- What a friend holds is sorted among its parts, but two friends still sort whole, so
  nobody can be hugged.
- Only a scene whose camera has a `yaw` or a `pitch` is one space, with one rotation for the ground, the friends and the props
  and `flight`, `hold` and `walk` going any way over the floor. `stress_test.html` is shot with that camera; the other three films keep the older one, in which each friend is seen from straight in front.
- The camera that goes round has no perspective: nothing is larger for being nearer.
- Limbs have no hands that close, and a foot is one ball. The tail bends but does
  not whip: it has no wave running along it.
- `main` has much this branch has not: reactions that play by themselves, stroking,
  dozing, being carried about a page, and its other fifteen feelings.
