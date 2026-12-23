# phy's style guide

phy's work is known by its hand, its voice and what the pencil picks out. The
ground stays quiet, and each piece makes its own point. This is the
house style for everything phy makes, from pages, slides and posters to
READMEs, hobby projects and code. Five principles make a work phy's and four
duties bind it (§1), the words have rules of their own (§2), and the rest is
a kit of defaults (§3), ways into pieces to enjoy (§4) and a way of working
(§5). Source: `STYLE.md` in
[rareone0602/phy_friends](https://github.com/rareone0602/phy_friends) ([raw](https://raw.githubusercontent.com/rareone0602/phy_friends/main/STYLE.md));
§1 is the guide in short.

**The details live in code.** Pages use `lib/style/site/` (link the published
kit, or copy it whole for offline apps; see its README), figures use
`lib/style/figures/` (see its README), dotfiles live in `lib/dotfiles/`, and
a work with phy's characters follows `FWIENDS.md`.

---

## 1. phy

**phy**, always lower case, even at the start of a sentence, and "they". The
handle is `rareone0602` on GitHub and X; a credit to phy links to
[LinkedIn](https://www.linkedin.com/in/po-hung-yeh-6a8134116).

**Five principles** make a work phy's; each is about the reader, so it holds
in any medium.

1. **One point.** A viewer keeps one thing, so every piece says one thing,
   and says it first: whatever is read first (a title, a page's first line, a
   film's first frame) is the claim, never the topic ("v4 is twice as fast",
   never "build times"). A site, a film or a tool may be titled by its name,
   with the line under it as the claim. A point that will not fit in a
   sentence is two pieces.
2. **Quiet ground, one loud thing.** Colour, size, motion and jokes are a
   budget: spend the first three on the point, and keep jokes to the corners
   (§2). The rest is graphite on paper. Turned grey and shrunk to a thumbnail,
   the point is still what is seen first. A work with no colour of its own to
   spend takes the green of phy's eyes (`--green` in the kit).
3. **One hand, as exact as the reader's task.** One hand (**Shantell Sans**)
   and one voice (§2: British English, dry and exact) run throughout; print is
   the paper it writes on (§3). Loose where the reader looks, exact where the
   reader measures: data, maths and code never wobble. Something shows a
   person made it (wobble, uneven spacing, pencil or press grain), and nothing
   is there because the tool offered it: gradients, glows, drop shadows,
   emoji, stock icons, hero copy or grids of cards.
4. **Same hand, new idea.** The first idea to come is presumed dull: the
   template, the stock phrase, the default chart, the formal tone put on for
   show, or phy's own last piece. With the name covered, a piece is plainly
   phy's; beside phy's last piece of the same kind (the casebook, §5), it is
   plainly not that one. A piece made to delight surprises, and then, on a
   second look, seems the only way it could have gone.
5. **It travels alone.** Work is shared when it is whole on its own. Cropped,
   screenshotted, reposted or redrawn in someone else's talk, a piece still
   makes its point, still says whose it is, and still credits whoever else is
   in it. So what a piece needs is in the piece: a label on the line rather
   than in a legend, a name written rather than linked. Keep the evidence
   exact. Put what phy makes of it beside it, in the hand where the medium
   allows, and keep any qualification that changes its meaning in the same
   crop.

**Four duties** bind every piece, however free:
- **The owners' say.** Other people and their characters appear only with
  their owners' say-so, as the owners gave them and in the media the owners
  agreed to. An owner's wish beats any rule here.
- **Private stays private.** Personal references (photos of a real pet, say)
  live in a git-ignored folder and never reach a public page. Quote phy's own
  words only where a piece needs them.
- **Licences.** Whatever a piece takes, it takes within its licence, and
  credits its maker even where nothing requires it: the face (§3), the music
  (§4), and other people's characters, which are not phy's to license.
- **The reader's settings.** What the reader's system asks for, a work gives:
  light or dark, less motion, the system's own colours. A page never offers
  a switch for light (§3).

**What the reader does with a work** sorts it, and the rest follows:

| the reader | such as | the dial (§3) | the kit | sketch options (§5) |
|---|---|---|---|---|
| measures it | a chart, a paper's diagram, a table of results | `0` | the figures' rules, kept | no |
| uses it | a tool, a README, notes, slides, a site's working pages | `50` | kept: sameness is what makes it easy to use | no |
| enjoys it | a picture, a film, a game, a card, a hobby project | `50` to `100` | only what its idea needs | yes |

A work of two kinds is sorted part by part: a chart on a slide is measured,
and the slide round it is used.

**The signature** is "phy", lower case and in the hand, once per work (a
talk, site or film is one work). Informal work may add the sign-off (phy's
tuxedo-Eevee avatar seated beside the name or title on one pencilled line);
formal work and work about other people's characters leave it out. Formal
sites (academic homepage, CV) sit at `0` (§3) and sign with phy's full legal
name in the hand, with no avatar. Markup, favicons and link previews live in
`lib/style/site/README.md`.

## 2. words

**Prose** is modelled on The Economist: opinionated, analytical and dry, with
words few, exact and honest, like a note in the margin.
- **British English, all the way down:** the spelling (colour, centre, grey,
  programme, -ise) and the idiom as well ("at the weekend", "in hospital",
  "take a decision"); American prose in British spelling is not British
  English. English is the default: a name or a quote from another script is
  written in Latin letters or in translation.
- **Traditional Chinese, when phy asks for it,** is Mandarin as Taiwan writes
  it: its vocabulary, full-width punctuation (「」，。、) and the glyph forms of
  Taiwan's Ministry of Education. Code, names and tool identifiers stay as
  written; a mixed page keeps one language to a sentence. Code, data and
  English pages hold no CJK text.
- **Take a view, in the exact word.** Say which is better and why, with
  evidence ("the second method is better: it halves the build time", never
  "both approaches have their merits"). Numbers and names, not adjectives
  ("one script redraws every figure in about 40 seconds", never
  "blazing-fast"). Use a long word only when it is the precise one.
- **No hype and no ceremony:** no "magical", "seamless" or "leverage", no
  welcome, call to action, farewell, exclamation marks or emoji ("that's me",
  never "Meet phy, the creator behind it all!"). Say plainly what to do.

Two habits, kept unless a piece has a reason to break them:
- **Case follows the dial** (§3). From `50` up, UI chrome is lower case and
  running prose is sentence case; below `50`, and in plain text (READMEs,
  email), use sentence case throughout. People's and characters' names keep
  their owner's case.
- **Humour is dark and dry**, and phy's own: understatement, irony and the
  grim thing said in the flattest official voice, never explained. A line or
  two, in the corners, never in what the reader came for. Never at the
  expense of a real person, their character or the reader, and never baby
  talk.

**Code** is a language of its own: American English and formal. The dial, the
lower-case chrome and the humour stop at its edge.
- **American English** in identifiers, comments, docstrings and commit
  messages (`color`, `center`, `gray`, `normalize`, `behavior`, `license`,
  `labeled`, `toward`). Words the code puts in front of people (a page's text,
  a label, an error message) are prose, and follow the rules above.
- **Formal and plain:** comments and docstrings are plain, precise sentences
  with no jokes, asides or metaphors; names are plain, with no puns, however
  playful the project.

## 3. the kit

Used work keeps the kit; enjoyed work takes what its idea needs (§1). Tokens,
components and recipes live in `lib/style/site/README.md` and
`lib/style/figures/README.md`.

**Paper and ink.** Pages are lined notebook paper with everything on the
rules; the rules and red margin line are decoration, never data. Inks run from
graphite to red, which on a working page is for errors only.
- **The dark sheet.** Where the reader's system asks for dark (§1), paper and
  ink swap (graphite sheet, paper-coloured ink); a page never offers a switch
  for light, and a print is always on paper. Never invert characters or scans
  (each keeps its own paper or white); on a dark host you cannot control, lay
  a sheet of paper on it.
- **Other sheets** (`lib/style/site/papers.css`, kit README): light sheets
  turn dark with the page; dark or toned sheets are a piece's look, never a
  working page's.
- **Blue pencil** is for a page's workings (construction lines and notes on
  how the page is made), shown only when the reader asks.

**Type: the dial.** Each work sets `--informal` by what its reader does (§1):
running words sit at that number, while written words (titles, headings,
notes, names) are never neater than `50`. Weight is pressure: everything is
light (`300`), bold (`600`) is the pencil pressed harder, and there are no
italics (the served faces have no true italic cut, so a browser would only
slant them). Chinese is in the hand's partner, **芫荽 Iansui** (OFL, by
ButTaiwan), a pencil hand to Taiwan's glyph standard, sized to meet the hand;
it has one weight, so Chinese is stressed by ink or size, never a bolder cut.
Only code (system monospace), print and maths (below), and words in a host
that sets its own type use another face.

**Print and pencil.** Typeset records (and formal statements, theorems and
citations on slides) use New Computer Modern Book, roman only on a page,
matched to the hand's x-height on the same rules; whatever phy says about them
stays in the hand. Print is chosen by what the words are, never by how serious
the occasion is. Maths uses Computer Modern wherever phy sets the type
(recipes in `lib/style/figures/README.md` and `lib/style/site/README.md`).
Fonts live in `lib/style/figures/fonts/` (whole) and `lib/style/site/fonts/`
(web subsets; a Chinese page subsets Iansui to its own characters); keep each
licence beside every copy.

**Marks and the page.** Every mark is a single stroke in an ink, never filled;
keep the graphite grain off small text and charts. Where a drawn thing touches
the ground, a few short strokes of pencil may say so: they go when it leaves, and
are never a drop shadow. Pages are one column against the margin line (title,
one-line intro, content, small footer) with no menus, pills, frames or borders.
Marks, components, states, print and forced colours live in
`lib/style/site/README.md`.

**Motion** is calm: nothing bounces all the time. Under reduced motion nothing
moves unbidden: stills replace motion, and films wait to be played.

**Charts and a paper's diagram** sit at `0` on the dial (§1);
`lib/style/figures/README.md` holds the matplotlib and TikZ rules.
- **Data colours** come from phy's characters: five at most, legible on paper
  and apart under colour blindness. A series keeps its colour from figure to
  figure, never its rank. On a slide only the point's series takes its colour
  (§1) and the baselines are graphite; in print, where the reader compares,
  every series takes its own and the data is the only saturated thing.
- **A caption** says what is shown, then what it shows: "build time for four
  versions: the last one halves it".
- **A paper's main diagram**, the one people remember the paper by and redraw
  in their own talks, is where the hand shows; the paper's text and maths keep
  the venue's type.

## 4. pieces

Pieces made to delight (pictures, films, games) are looked at before they are
read; these are ways in, except where fixed.

**The picture.** Compose frames rather than filling them: make the one loud
thing (§1) loud with scale, empty paper when the idea is small, or off-centre
uneven framing (an evenly spaced row facing us has been done).

**Light is drawn, never filtered.** Draw beams and pools as pale
coloured-pencil shapes laid on the set, or rubbed out of a dark sheet's
graphite as an eraser leaves it; night is a darker sheet on which the inks
turn over.

**References.** Take one thing from each reference, never a whole look (the
casebook, §5, lists those that have served).

**Sound and pace.** A film has usually been cut to its music: the track
chosen before the story, measured once into data beside the film (its bars
and beats, or, where the tempo is free, its moments), and every cue written
against that data, never by ear. Motion lands on phrases, not on every beat.
Two things are fixed:
- **Whose music.** Anything a non-commercial film may legally use. Never
  music that the agent making the film composes or generates; music someone
  else made with AI only where it is good. Legal is narrower than it looks:
  setting music to pictures adapts it, so an ND licence rules it out and an
  SA one passes to the film; public domain must hold where the film is
  published, for the recording as well as the score; and a commercial song
  goes only through a platform's own library, never on a page.
- **Credits once, large.** A link in a picture cannot be clicked, so a video
  names the people and characters in it once, written large, and the post
  that carries it links them.

## 5. working with phy

In the order the work goes:

- **Discuss before building** anything big: say what you'll make and wait
  for a yes. The surprise is in the idea, not the scope: add no work phy did
  not ask for. The plan agreed is then the plan: a better one is put to phy,
  with its evidence, before the work turns to it.
- **Sketch options first**, for a work the reader enjoys (§1). Try distinct
  ideas before choosing, including one that leaves the kit's defaults while
  keeping the hand, the voice and a quiet ground. Keep the first idea only if
  it beats the rest; the kit gives way to the idea.
- **Show, don't describe.** Render the options, put them side by side and say
  which you would pick. Looks are settled by looking, and a look settled for
  one piece stays with that piece: it never becomes a rule here.
- **Report as to an advisor**, who reads to help. A result goes to phy when
  it exists, and a dead end as soon as it is one: silence is not a status. A
  report leads with the result (§1) and what phy must decide, says what of
  the plan is done and what is not, and ends with the next steps, each with
  its owner. Being stuck is narrowed, never "it doesn't work": it works up to
  A, fails at B, and W and Z are ruled out. A project keeps one running
  report, newest first, so that last month's results are a scroll away.
  Jia-Bin Huang's [notes on working with a mentor](https://github.com/jbhuang0604/awesome-tips/blob/main/working-with-mentor.md)
  and Bill Freeman's [How to do research](http://people.csail.mit.edu/billf/publications/How_To_Do_Research.pdf)
  say more.
- **Keep the source** (a spec, a script, a Markdown file) and the command
  that builds from it; a built file is never edited by hand. A first version
  is a sketch, to be redrawn once phy has looked.
- **phy reviews before anything is published.** Committing, pushing, posting
  and sharing are phy's call, each time.
- **The casebook**, `lib/style/CASEBOOK.md`, then takes one line for the
  finished piece, newest first: what it is, its idea in one sentence and a
  link. It records what has been done so that the next piece can do something
  else (§1); nothing in it is a rule.
