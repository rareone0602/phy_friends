---
name: phy-style
description: phy's house style, for anything visual made for phy - an HTML page or Claude artifact, a report or progress update, a chart or figure (matplotlib, inline SVG, TikZ), a diagram, slides or a poster. Load it before writing the first line of such a piece. It says where the rules live, how to get phy's CSS kit into an artifact (whose CSP blocks the kit's stylesheet), and how phy likes work done and reported (phy reads a report as an advisor reads a student's update).
---

# phy's house style

The source of truth is `STYLE.md` in github.com/rareone0602/phy_friends (rendered at
https://rareone0602.github.io/phy_friends/style.html). Its §1 and §2 outrank everything else: this
file, any default design guidance (such as the `artifact-design` skill's look), a design system or a
template. Where this file and STYLE.md disagree, STYLE.md wins.

## 1. Read the rules first

```
python3 -I ~/.claude/skills/phy-style/phy_kit.py docs
```

It caches STYLE.md, the kit's README, the figures README, the casebook and FWIENDS.md, and prints
their paths in reading order. Read STYLE.md §1 and §2 every time, then the README for the medium.
Offline, the cached copies are used.

## 2. The essentials (a reminder, not a substitute)

- Lined notebook paper and one hand, Shantell Sans, on an informality dial set by what the reader
  does: `--informal: 0` for what is measured (data, a figure's own words), `50` for what is used (a
  working page, slides), up to `100` for what is enjoyed. Titles, headings and notes are never
  neater than `50`.
- Print and pencil: the record of a typeset document, or of a work that stands for one (a list of
  papers, a CV's entries), is set in New Computer Modern Book (`.print`, `var(--print)` in the kit),
  roman only, its x-height the hand's; whatever phy says about it stays in the hand. On a slide, a
  formal statement, a theorem and a citation are in print; the title and notes are in the hand.
- Maths is Computer Modern wherever phy sets the type: `\usepackage{newcomputermodern}` (NewCM
  Math Book) under LuaLaTeX or XeLaTeX, `mathtext.fontset: cm` in matplotlib, KaTeX in HTML. A
  paper's text and maths keep the venue's type.
- From `50` up, lower-case chrome (titles, headings, labels, captions, footers) and sentence-case
  prose. British English in prose; American English in code, with formal comments.
- Headings state claims. A caption says what is shown, then what it shows.
- One loud thing per piece; a piece with no colour of its own spends `--green`. No cards, pills,
  borders, shadows, gradients or emoji. One column.
- Light or dark, less motion and forced colours follow the reader's system; a page never offers a
  switch for light.
- Sign once, "phy" (`.signature`). The sign-off, phy seated beside the name, or beside the work's
  title on a line under both (a signed title, `.titleline.signed`), with or without the name
  elsewhere, is optional and only for informal work; phy's character follows FWIENDS.md. A study of
  the signature, as in the style guide, signs nothing. A formal site (an academic homepage, a CV)
  is at `0`, signed by phy's full legal name instead, with no sign-off and a monogram favicon.

Figures (the figures README has the rest):
<!-- The data colours, written by `python3 tools/dark_sheet.py` from the figures' (lib/style/figures): edit those and run it. -->
- Data colours, in order: blue `#1092ca`, red `#a74126`, slate `#4d6295`, ochre `#a98f12`, pink
  `#d56b75`; on the dark sheet `#1d97cf` `#fca88e` `#a7b9f2` `#9d840e` `#d46b75`.
- Data on a scale, lightest first: `#e4f3ff` `#abdafe` `#83c0ea` `#55a6d7` `#0c8dc3` `#09729f`
  `#06587c`.
<!-- The end of the data colours. -->
- Five colours at most, taken in order; a series keeps its colour from figure to figure. The
  lightest four steps of the scale are for fills only.
- Charts are exact: no wobble and no graphite filter. Two spines, no box or grid, labels at the ends
  of lines, words in `--ink`, axes in `--ink-2`. On slides only the series that carries the point
  takes a colour; the rest are graphite.
- Diagrams: outlined boxes and graphite lines with a little wobble from a fixed seed. Colour only the
  new part (its line, and 16% inside). One note in the hand, with an arrow.
- matplotlib and TikZ: `phy_kit.py figures` caches the styles and the face and prints the lines to use.

## 3. Pages

- A page hosted where it may link stylesheets (GitHub Pages, a local file) links the published kit,
  as the kit README's "A page" shows. An app that must run offline or from its own machine keeps a
  copy instead: the kit taken whole from one commit, never edited, and taken again to keep step, as
  the README's "Keeping step" says.
- A Claude artifact cannot link it: its CSP allows stylesheets only from Google Fonts. Start from
  `~/.claude/skills/phy-style/template.src.html`. Keep the tokens `⟦KIT⟧` (in `<style>`) and
  `⟦GRAPHITE⟧` (in `<script>`), then build and publish the built file:

  ```
  python3 -I ~/.claude/skills/phy-style/phy_kit.py inline page.src.html page.html
  ```

  It fetches the kit (the cache is used offline) and drops the kit's local `@font-face` for the hand;
  the template loads the hand from Google Fonts instead. The print, which no font host serves, it
  writes into the page as a data URI (about 58 KB), with its licence, in full, and where it came from
  in a comment beside it; a viewer that refuses that shows the print's stand-in, Times. It makes the dark sheet follow the viewer's chosen theme,
  and escapes the `</style>` and `</script>` the kit carries. A project's own build script can instead
  `import phy_kit` and call `kit_css()` and `graphite_js()`.
- Draw figures as inline SVG at build time, styled by classes that use the kit's inks, so that they
  follow the dark sheet.
- Render the page and look at it, light and dark, before showing phy.

## 4. Working with phy (STYLE.md §5)

In the order the work goes:

- Discuss before building anything big, and add no work phy did not ask for. The plan agreed is the
  plan; argue for a better one, with its evidence, before turning to it.
- For a piece meant to be enjoyed, sketch three ideas first, show them side by side and say which
  you would pick.
- Report as to an advisor, who reads to help:
  - **Early.** Send a result when it exists, and a dead end as soon as it is one. After two or three
    approaches that fail, ask phy, with the narrowing below; silence is not a status.
  - **The result first.** The title says what was found or where the work is stuck; the line under
    it says what phy must decide or look at, or that nothing is needed.
  - **Against the plan.** What of it is done, what is not, and why.
  - **Never "it doesn't work".** It works up to step A (X in, Y out, as expected), fails at step B
    (the failing case shown), and W and Z are ruled out.
  - **The plan last.** Numbered next steps, each a concrete action with its owner (phy or the agent)
    and what it would settle. phy's reply makes it the agreed plan.
  - **One running report per project.** Each update goes into the same artifact, dated, newest
    first: republish it rather than starting another, so that earlier results are a scroll away.
- Keep the source and the command that builds it; never edit a built file by hand. Keep the losing
  candidates until phy says otherwise.
- Visual work gets an adversarial review. A finding is a reference, not an order.
- Committing, pushing, posting and sharing are phy's call, each time.
