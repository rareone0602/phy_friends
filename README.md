# phy's fwiends

phy's personal style, and the fwiends drawn in it. The repository is in two
parts. The **library**, `lib/`, is what other work uses: a tiny factory for
characters in coloured pencil (`lib/fwiends/`), phy's style as a CSS kit and
as styles for figures (`lib/style/`), and phy's dotfiles in the same inks
(`lib/dotfiles/`). The **pages** use it: one sheet of paper with everybody on it,
which is also a sea, phy's card, two films and the style guide. The repository and the code are named `phy_friends`.

## Layout

```
index.html  phy.html  films.html  style.html
                          the site (GitHub Pages serves it from the root)
bundle.js  posters/  films/  fwiends/  preview.png  phy-preview.png
                          what tools/render.py makes for it: every script in one file, the sheet as a picture, the two films, a page for a link to each friend, the link previews
lib/                      the library: what other work uses
  fwiends/src/            what a friend is and does
  fwiends/characters/     the fwiends: a spec each, and the cast
  fwiends/props.js        the things that stand beside them
  style/site/             the kit, phy's CSS library: the stylesheets, the face, the graphite filter and the icons
  style/figures/          the house style for charts and diagrams
  dotfiles/               phy's setup on every machine: the vimrc, and Claude Code's settings, status line and house-style skill
pieces/                   what the fwiends get up to: the sheet, the sea, the disc and the films, and the old addresses, which lead on
tools/                    the drawings, the films and the checks
out/                      generated output (git-ignored)
```

Dependencies run one way. The pages use the library and the library never uses
them; phy's style and dotfiles use nothing of the fwiends, so that each can be
taken up alone. Pages elsewhere link the library where GitHub Pages publishes
it, so that nothing is kept twice. An app that must run offline or from its own
machine is the exception: it keeps a copy of the kit, taken whole and kept in
step, as the kit's README says.

| path | what |
|---|---|
| `index.html` | the sheet: everybody in the order of the cast, alive. A rule can be plucked, a name brings a friend up close (`#howdi`), to be turned any way round and stroked, with the neighbours a link away, who come running, and `#sea` (or `#sea=howdi`, which gives Howdi the boat) takes the sheet to sea and back. Whoever presses the title has all of them run on all fours, through a whole notebook, until they are called back (`#run`), which the page does not say. Its names come from `cast.js` (`render.py bundle`) |
| `fwiends/` | an address to send each friend by (`fwiends/howdi`), named as the sheet writes them, in lower case. Its page holds a preview for whoever shows the link, and leads a reader on to `#howdi`; up close, "copy a link" gives it, and a phone's own share button finds it. `cast.js` writes the pages (`render.py bundle`), and `render.py previews` draws the pictures |
| `phy.html` | phy's card: the signature with phy in it, five links, a sticker, and at `#disc` a disc of twelve drawings to spin, or to print and cut out |
| `films.html` | *phy goes up* and *the baton is a pencil*, which load nothing until somebody plays them |
| `style.html` | the style guide, `STYLE.md` and `FWIENDS.md` drawn by hand, with the kit at work |
| `lib/fwiends/` | the fwiends' library: the factory that draws a friend from its spec at any angle, feelings, motion, scenes, friends alive on a page, the props and the characters; `ARCHITECTURE.md` is the reference |
| `lib/style/site/` | the kit, phy's CSS library (its README lists the tokens, type, marks and classes): `phy.css` loads `notebook.css`, the paper (and the dark sheet), and `pencil.css`, everything drawn on it; `papers.css`, loaded after them, gives a piece other sheets; `graphite.js` writes the graphite filter into a page; `fonts/` holds the faces and their licences; and the icons are phy's head |
| `lib/style/figures/` | the house style for charts, slides and a paper's diagram (its README lists the data colours and the rules): matplotlib styles; `phy-diagram.sty`, for a paper's TikZ diagram (`diagram.tex` is an example); and `fonts/`, the house face, Shantell Sans, and its Chinese partner, Iansui, each with its licence |
| `lib/style/CASEBOOK.md` | phy's finished pieces, one line each: what it is, its idea in one sentence and a link, so that the next piece can do something else |
| `lib/dotfiles/` | phy's setup, one set of files for every machine (its README says how to set one up): `vimrc`; Claude Code's recommended settings, its status line, its instructions and the `phy-style` skill (`claude/`); and `install.sh`, which links all but the settings from a clone of their own, so that a `git pull` updates them |
| `pieces/sheet.js`, `herd.js`, `sticker.js`, `disc.js` | what the pages do: the sheet, with its strings, the close-up and the addresses; everybody on the run at once; phy as a sticker to keep; and the disc |
| `pieces/ruled_sea/` | the sea: a page of notebook paper swells, and all of the fwiends are out on it with a lantern each, in the order in which they sit on the sheet. `helm.js` is the reader's hand on it. A machine that cannot keep up gets a coarser sea and slower friends, and not a slower sea |
| `pieces/goes_up.js`, `relay.js`, `plate.js`, `pieces.css` | the two films as they are drawn, and what a film needs. No page loads them: `render.py film` shoots them |
| `pieces/*.html` | the old addresses of the pieces, each of which leads to where the piece has gone |
| `tools/render.py` | the command line: draws the friends, shoots the site's pages and films, and runs every check (headless Chrome, Pillow, and ffmpeg for a film) |
| `tools/test.js` | the checks that need no browser: the specs, the one shade, the frame, turns without a jump, over every pole and upside down, arms that do not stretch too far, hands that stay on what they hold, feet that do not slide, on two legs or on all fours, near parts over far ones, one camera for the ground and all that stands on it, all of these again in the film *phy goes up*, the strip of paper between neighbours on the sheet, whatever they do, and as two of them run or all of them, in a window of any shape, a line and a boat for everybody at sea, old addresses that lead on, a sticker of phy only, touch only where both owners have opted in, and no CJK text outside `STYLE.md` |
| `tools/stage.html`, `film.html` | the pages on which `render.py` draws its stills and sheets, and shoots a film |
| `tools/cdp.py` | a small client for the Chrome DevTools Protocol, with which `render.py` drives Chrome |
| `STYLE.md` | phy's style guide, a short programme for everything phy makes, written to be handed to anyone, or any agent, making something for phy |
| `FWIENDS.md` | what only this project adds to it: the sheet, the rules for drawing a friend, and the rules for scenes |
| `LICENSE` | the GNU Affero General Public License, version 3, which covers everything here but the fwiends and the fonts (see [Licence](#licence)) |

New work goes where it will be used from:
- **What every friend can do goes in `lib/fwiends/src/`**: a module is a classic
  script that adds to `PhyFriends`, listed in `lib/fwiends/load.js` (`physics.js`
  alone is left to the pages that want it). It works
  from the parts that every friend has, so it suits all of them; Claude may be
  left out (FWIENDS.md, "Claude, the exception").
- **A prop that more than one piece can use goes in `lib/fwiends/props.js`**
  (FWIENDS.md, "Props and sets"); any other stays with its piece.
- **What makes anything phy's goes in `lib/style/`**: a token, a mark or a
  class in the kit (its README lists them), a rule for charts in `figures/`.
  The kit may add and restyle, but keeps every name a page may use.
- **phy's own setup goes in `lib/dotfiles/`**, one file for every machine.
- **What the pages do goes in `pieces/`**, as a script that joins the list in
  `render.py` (`scripts`), so that it is in `bundle.js`. It may use anything in the
  library, but the library may not use it. A finished piece joins the casebook.
- **After any change to a script or to the cast, `render.py bundle`** writes
  `bundle.js`, the names in `index.html` and the pages in `fwiends/` again; after one to how somebody looks
  at rest, `render.py posters` draws the sheet again, and `render.py previews` the link previews. `--test` says when the bundle is stale.
- **Working output goes in `out/`**, which git ignores.

## CLI

```sh
python3 tools/render.py close howdi      # out/scratch/close/howdi.png: seated and standing, large, to work from
python3 tools/render.py strip howdi      # out/strips/howdi.png: every angle, on both sheets
python3 tools/render.py portrait howdi   # out/portraits/howdi.png
python3 tools/render.py sheets           # The whole cast: the gallery, the turnaround and the feelings
python3 tools/render.py signature        # lib/style/site/signature.svg, after a change to phy
python3 tools/render.py previews         # The link previews (preview.png, phy-preview.png, fwiends/*.png), after a change to a character
python3 tools/render.py site             # out/site/: the site's pages, whole, on both sheets and on a phone
python3 tools/render.py bundle           # bundle.js, the names in index.html and fwiends/*.html, after a change to a script or to the cast
python3 tools/render.py posters          # posters/, the sheet as a picture, after a change to how somebody looks at rest
python3 tools/render.py film goes_up     # films/goes_up.mp4 and its poster, from pieces/goes_up.js
python3 tools/render.py gaps goes_up     # The paper between strangers in every frame of a film, without shooting it
python3 tools/render.py --test           # Every check: tools/test.js, then the pages in Chrome
node tools/test.js howdi                 # The checks of one friend that need no browser
```

`--test` opens the site's pages from disk as a reader's browser does, light, dark, on
a phone and with less motion. It fails on any error a page reports, a link to a file
of the site or the repository that is not there, a sheet that does not hold the cast
in its order or keeps drawing when nothing moves, a page wider than its window, a phy
who does not turn when dragged, over any pole, come back upright or answer a hi,
anybody who does not run when everybody does, or does not come home, a voyage on which
anybody leaves the order of the cast, a film that is loaded before it is asked for, an
old address that leads nowhere, and a friend's address that leads to anybody else.

`film` shoots a film that offers `film` (the docstring of `film` in `tools/render.py`): it
seeks to each frame's time in turn, so the video is frame-exact however
slow the machine. A film that offers its `scene` as well is refused if two strangers
come within 40 units of each other (FWIENDS.md, "scenes").

The CLI needs Google Chrome (`$CHROME` gives its path).

## Licence

Copyright © 2026 phy.

Everything here, bar the exceptions below, is under the GNU Affero General
Public License, version 3 only (`LICENSE`; SPDX `AGPL-3.0-only`), the strictest
of the GNU licences. Anyone who passes on a copy, changed or not, must pass on
its source under the same terms, and anyone who runs a changed copy that people
use over a network (a website, say) must offer those people its source too.
"Version 3 only" means that no later version of the licence applies.

The exceptions:
- **The fwiends.** Each character (its look, its name, everything in its
  folder under `lib/fwiends/characters/` and every picture of it, such as the
  site's icons, posters, films and link previews) belongs to whoever is named under it on the
  sheet, and the licence gives no rights to it. That goes for phy's own, and
  for Claude's, whose figure is Claude Code's mascot and belongs to Anthropic.
- **Shantell Sans** (`lib/style/figures/fonts/`, and its subset in
  `lib/style/site/fonts/`) is under the SIL Open Font License, whose text sits
  next to each copy.
- **Iansui**, by ButTaiwan (`lib/style/figures/fonts/`, release v1.020, and a
  Chinese page's own subset of it), is under the SIL Open Font License, whose
  text, `OFL-Iansui.txt`, sits next to the face and in `lib/style/site/fonts/`.
- **New Computer Modern Book**, by Antonis Tsolomitis, whose Latin subset in
  `lib/style/site/fonts/` is renamed PhyPrint, as its licence asks of a
  changed copy, is under the GUST Font License (that is, the LaTeX Project
  Public License, version 1.3c or later), whose text sits next to it with
  `MANIFEST-PhyPrint.txt`, which says what was changed and where the
  unchanged font is.
