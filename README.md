# phy's fwiends

phy's personal style, and the fwiends drawn in it. The repository is in two
parts. The **library**, `lib/`, is what other work uses: a tiny factory for
characters in coloured pencil (`lib/fwiends/`), phy's style as a CSS kit and
as styles for figures (`lib/style/`), and phy's dotfiles in the same inks
(`lib/dotfiles/`). The **pages** use it: the site at the root, and in `pieces/` the
game, the films and the toys. The repository and the code are named `phy_friends`.

## Layout

```
index.html  phy.html  style.html  preview.png  phy-preview.png
                          the site (GitHub Pages serves it from the root), and its link previews
lib/                      the library: what other work uses
  fwiends/src/            what a friend is and does
  fwiends/characters/     the fwiends: a spec each, and the cast
  fwiends/props.js        the things that stand beside them
  style/site/             the kit, phy's CSS library: the stylesheets, the face, the graphite filter and the icons
  style/figures/          the house style for charts and diagrams
  dotfiles/               phy's setup on every machine: the vimrc, and Claude Code's settings, status line and house-style skill
pieces/                   what the fwiends get up to: a game, four films, four toys, and the page that holds them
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
| `index.html`, `phy.html`, `style.html` | the site: the gallery; phy's page, phy's name, signed off, over phy's handles and work; and the style guide, `STYLE.md` and `FWIENDS.md` drawn by hand, with the kit at work and its dial (`--informal`) to turn |
| `lib/fwiends/` | the fwiends' library: the factory that draws a friend from its spec at any angle, feelings, motion, scenes, friends alive on a page, the props and the characters; `ARCHITECTURE.md` is the reference |
| `lib/style/site/` | the kit, phy's CSS library (its README lists the tokens, type, marks and classes): `phy.css` loads `notebook.css`, the paper (and the dark sheet), and `pencil.css`, everything drawn on it; `papers.css`, loaded after them, gives a piece other sheets; `graphite.js` writes the graphite filter into a page; `fonts/` holds the faces and their licences; and the icons are phy's head |
| `lib/style/figures/` | the house style for charts, slides and a paper's diagram (its README lists the data colours and the rules): matplotlib styles; `phy-diagram.sty`, for a paper's TikZ diagram (`diagram.tex` is an example); and `fonts/`, the house face, Shantell Sans, and its Chinese partner, Iansui, each with its licence |
| `lib/style/CASEBOOK.md` | phy's finished pieces, one line each: what it is, its idea in one sentence and a link, so that the next piece can do something else |
| `lib/dotfiles/` | phy's setup, one set of files for every machine (its README says how to set one up): `vimrc`; Claude Code's recommended settings, its status line, its instructions and the `phy-style` skill (`claude/`); and `install.sh`, which links all but the settings from a clone of their own, so that a `git pull` updates them |
| `pieces/index.html` | the page of all the pieces: each is drawn live, runs while the reader is at it and stops where they leave it |
| `pieces/ruled_sea.html` | a game: a page of notebook paper turns out to be a sea, and all of the fwiends are out on it with a lantern each (`?as=howdi` gives Howdi the boat). Its scripts are in `ruled_sea/`, with `crossing.mp4`, the clip of it on the page of all the pieces |
| `pieces/goes_up.html`, `friends_round.html`, `relay.html`, `other_end.html` | the films, for Howdi, Yuda, YuanYuan, Terry and phy (and Claude, who comes to the second): phy goes up with a balloon, the rule they stand on is a string, a pencil is the baton of a relay, and a string over two wheels has a peg at each end |
| `pieces/stave.html`, `desk.html`, `stage.html`, `disc.html` | the toys, each in the reader's hand: a stave with five friends for its notes, a desk to look at from any side, anybody of the cast in a pose the reader picks (phy can be saved as a sticker), and a disc of twelve drawings that turns, or prints to be cut out |
| `pieces/plate.js`, `pieces.css` | the frame that the films and the toys share: a sheet, the controls under it, the credits, and the way to the next, and the hand that turns a set any way up (`Pieces.round`). A piece is a script beside its page (`desk.js`) that says how it is drawn on a sheet of any size, so that its own page and the page of all of them draw the same thing |
| `tools/render.py` | the command line: draws the friends, shoots the site's pages and films, and runs every check (headless Chrome, Pillow, and ffmpeg for a film) |
| `tools/test.js` | the checks that need no browser: the specs, the one shade, the frame, turns without a jump, arms that do not stretch too far, hands that stay on what they hold, feet that do not slide, near parts over far ones, one camera for the ground and all that stands on it, over both of its poles and upside down, all of these again in the film `goes_up.html`, the strip of paper between neighbours in the gallery's wave, a line and a boat for everybody in `ruled_sea.html`, a page, a title and a place among the others for every piece, and no CJK text where `STYLE.md` §2 does not allow it |
| `tools/stage.html` | the page on which `render.py` draws its stills and sheets |
| `tools/cdp.py` | a small client for the Chrome DevTools Protocol, with which `render.py` drives Chrome |
| `STYLE.md` | phy's style guide, a short programme for everything phy makes, written to be handed to anyone, or any agent, making something for phy |
| `FWIENDS.md` | what only this project adds to it: the gallery page, the rules for drawing a friend, and the rules for scenes |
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
- **A piece goes in `pieces/`**, as a script and a page that frames it, and joins
  the list in `plate.js`, the page of all the pieces and the casebook. It may use
  anything in the library, but nothing outside `pieces/` may use it.
- **Working output goes in `out/`**, which git ignores.

## CLI

```sh
python3 tools/render.py close howdi      # out/scratch/close/howdi.png: seated and standing, large, to work from
python3 tools/render.py strip howdi      # out/strips/howdi.png: every angle, on both sheets
python3 tools/render.py portrait howdi   # out/portraits/howdi.png
python3 tools/render.py sheets           # The whole cast: the gallery, the turnaround and the feelings
python3 tools/render.py signature        # lib/style/site/signature.svg, after a change to phy
python3 tools/render.py previews         # preview.png and phy-preview.png, the link previews, after a change to a character
python3 tools/render.py site             # out/site/: the site's pages, whole, on both sheets and on a phone
python3 tools/render.py film goes_up     # pieces/goes_up.html as out/films/goes_up.mp4, and so any other film or study
python3 tools/render.py gaps goes_up     # The paper between strangers in every frame of a film, without shooting it
python3 tools/render.py crossing         # pieces/ruled_sea/crossing.mp4 and its poster, after a change to the game
python3 tools/render.py --test           # Every check: tools/test.js, then the pages in Chrome
node tools/test.js howdi                 # The checks of one friend that need no browser
```

`--test` opens the site's pages and every piece from disk as a reader's browser does,
light, dark, on a phone and with less motion. It fails on any error a page
reports, a link to a file of the site or the repository that is not there, a friend drawn without its owner's
consent, a page wider than its window, a phy who does not turn when dragged,
come back upright or answer a hi, and a piece that does not run when it is asked to
and stop when it is left.

`film` shoots any piece, whose page offers `film` (the docstring of `film` in `tools/render.py`): it
seeks the page to each frame's time in turn, so the video is frame-exact however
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
  site's icons and link previews) belongs to whoever is named under it in the
  gallery, and the licence gives no rights to it. That goes for phy's own, and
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
