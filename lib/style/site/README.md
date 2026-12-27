# The kit

phy's CSS library: a sheet of lined notebook paper and everything drawn on it,
for any page in the house style. `STYLE.md` §3 says what it is for; this
says how to use it. `style.html` shows it at work. A page links the kit where it is published, so that it changes as the
style does; an app that must run offline or from its own machine keeps a copy
instead, in step with the kit (see [Keeping step](#keeping-step)).

| file | what it is |
|---|---|
| `phy.css` | the library: the paper, then everything drawn on it |
| `notebook.css` | the paper: the tokens, the face and its stand-in, the rules, the margin line, the tooth and the dark sheet |
| `pencil.css` | everything drawn on the paper; its opening comment lists the classes |
| `papers.css` | other sheets, optional, loaded after the rest: see [Papers](#papers) |
| `fonts/` | the faces, each a Latin subset, with its licence beside it: the hand, Shantell Sans, about 170 KB with all three axes; and the print, New Computer Modern Book renamed PhyPrint, about 43 KB, with `MANIFEST-PhyPrint.txt`, which says what was changed; and `OFL-Iansui.txt`, the licence of the Chinese face, which a Chinese page subsets for itself ([Chinese](#chinese)). They stay beside `notebook.css` |
| `graphite.js` | writes the graphite filter into the page |
| `icon.svg`, `icon-32.png`, `apple-touch-icon.png` | the favicon: phy's head |
| `signature.svg` | phy seated, as the sign-off holds it, for a page or a slide without the fwiends' library (`tools/render.py signature` draws it) |

## A page

```html
<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<link rel="preload" href="https://rareone0602.github.io/phy_friends/lib/style/site/fonts/ShantellSans-Latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="https://rareone0602.github.io/phy_friends/lib/style/site/phy.css">
</head>
<body>
<script src="https://rareone0602.github.io/phy_friends/lib/style/site/graphite.js"></script>
<header><h1>a title</h1><p class="intro">one line of intro.</p></header>
<main><div class="doc">the writing</div></main>
<footer>a small footer</footer>
</body>
</html>
```

- Link `phy.css`, or, to save a round trip, `notebook.css` then `pencil.css`.
  A page on rareone0602.github.io may write the address from the root,
  `/phy_friends/lib/style/site/phy.css`; one in this repository, from itself.
- **The preload** starts the face early. Opened from disk, a browser refuses
  a font preloaded from beside the page (one from the site is fine), so a page
  in this repository adds the preload from a script that leaves it out for a
  `file:` page, as `index.html` does.
- **The stand-in** shows until the face arrives: Arial, or a face with its
  widths (Helvetica, Liberation Sans, Arimo), made as wide as the face and
  given its ascent and descent (`size-adjust` and the overrides on
  `'Shantell Sans stand-in'`, which `--face` names second), so that text wraps
  and sits where the face will put it and the swap moves nothing. A reader
  with none of them, as on Android, gets the system's face, as before. A
  script that waits for the face loads the house face alone (the first name
  in `--face`, from `getComputedStyle`), never the whole list: a list that
  names a face the reader lacks fails to load.
- **The dial:** set `--informal` on `:root` where the work is not at `50`, and
  mark hand-written text with `.hand`.
- **The dark sheet:** `<meta name="color-scheme" content="light dark">` turns
  the page to the dark sheet where the reader's system asks for dark, and every
  page says it (`STYLE.md` §1, the reader's settings). What must stay on paper,
  a film's stage or a card, is notebook paper laid on the page
  (`data-paper="notebook"`, [Papers](#papers)), which keeps the paper's inks
  while the header, the controls and the footer round it turn. Print is always
  on paper.
- **The filter** is an SVG filter, which a browser applies only from the
  page's own document, so `graphite.js`, loaded first in the body, writes it
  there; give `filter: url(#graphite)` to whatever it goes over. Without
  JavaScript the lines are drawn without their grain.
- **A strict CSP** needs `data:` in `img-src`, for the paper's tooth and the
  pencil marks, which are SVGs in the CSS; `graphite.js` uses no inline styles.

## Keeping step

A page links the kit as published, so a change to the kit reaches every page
at once, and the style stays one style however fast it changes. What a page
relies on is the kit's names: its files, its tokens (`--ink`, `--L` and the
rest) and its classes (`.note`, `.btn` and the rest). The kit may add names
and restyle any of them, but never drops one: to rename one, keep the old
name beside the new until no page uses it.

An app that must run without the site, offline or from its own machine, keeps
a copy of the kit beside it instead. The copy is the kit as one commit has it,
taken whole (the stylesheets, `graphite.js`, and `fonts/` with the licences
beside the faces) and never edited: the app's own rules go in a sheet of its
own, loaded after the kit's, and a note beside the copy names the commit. It
keeps step by being taken again, so that its tokens hold the values in the
[table](#paper-and-ink) on both sheets, and the page turns to the dark sheet
as the kit's pages do. A copy that has fallen behind is out of step, not a
variant of the style.

## Paper and ink

The tokens, in `notebook.css`, on the paper and on the dark sheet:

| token | paper | dark | use it for |
|---|---|---|---|
| `--paper` | `#fbf9f3` | `#3d3c39` | the sheet |
| `--rule` | `#cfdbe8` | `#45505a` | the pale blue rules, `--L` apart: `32px`, `30px` on phones, with `--band`, 4 blank rules, above the first |
| `--margin` | `#e6aaa3` | `#8b5751` | the faded red margin line, `--margin-x` in: `88px`, `22px` on phones |
| `--ink` | `#3d3c39` | `#fbf9f3` | graphite, `10.5:1`: anything, titles, names and body text |
| `--ink-2` | `#6d6a63` | `#b4b1a9` | `5.1:1`: quieter words (intros, small print, notes, captions, table heads, code), the lines of controls, focus |
| `--ink-3` | `#97938a` | `#86837a` | `2.9:1`: marks only (dashes, squiggles, the quote line, disabled controls); never words someone needs to read |
| `--red` | `#a64a3f` | `#fe9c8c` | `5.4:1`: errors, and nothing else; the margin's red, pressed harder |
| `--blue-pencil` | `#1c77ad` | `#66afe8` | `4.6:1`: a page's workings (the construction under a drawing, notes on how the page is made), shown only when the reader asks |
| `--green` | `#7c930c` | `#8ca02b` | `3.3:1`: a work with no colour of its own (`STYLE.md` §1), as a fill or a line, never words; phy's eye colour a house step deeper. Never beside the data colours: under red-green colour blindness it is the ochre |

- The paper's tooth is a fine fractal noise, as faint as it lies on the page,
  in a tile of the page's background (`--grain`). Another sheet lays it on by
  itself, from the same noise at full strength (`--tooth`; the dark sheet's
  specks and strokes are `--speckle` and `--streaks`).
- On the dark sheet every ink but the paper and graphite keeps its hue and its
  contrast with the sheet, as the table's numbers say; they and their marks
  are kept by hand, in `notebook.css`, `pencil.css` and `papers.css`.
  An ink deepened from a colour of its own to hold its floor on the
  paper returns on a dark sheet towards that colour, as far as it keeps the
  floor and stays as far from the red and the blue pencil, under every kind of
  colour vision, as it is on the paper: the green, phy's iris (`#9cac47`), is
  `3.3:1` on the paper and `3.8:1` on the dark sheet, where the red stops it. The tooth shows through the graphite as light specks.

## Papers

`papers.css`, loaded after the kit, gives a piece other sheets. One attribute
picks a sheet, on `<html>` as the page's paper, or on any other element as a
sheet laid on the page, which keeps its own paper and inks whatever the
page's, as a character does. `style.html` shows most of them.

| `data-paper` | the sheet | its lines |
|---|---|---|
| `notebook` | the kit's own paper | lined |
| `graphite` | the dark sheet, at any hour | lined |
| `graph` | an engineering pad: a line every rule both ways, a lesser one every quarter | grid |
| `score` | manuscript paper: a stave every two rules | staves |
| `sketchbook` | toned paper with a heavier tooth | plain |
| `kraft` | brown wrapping paper, with its fibres | plain |
| `card` | an index card: its first rule red, the rest blue | card |
| `cyanotype` | a sun print of ruled paper | lined |
| `tracing` | a translucent film over another sheet | plain |

- **`data-ruling`** (`lined`, `grid`, `staves`, `card` or `plain`) changes a
  sheet's lines; given alone, it rules the paper it lies on.
- **Light and dark.** As a page's paper, a light sheet (notebook, graph,
  score, card) turns to the dark sheet where the page declares both schemes
  and the reader's system asks for dark; the others keep their colours, and
  are a piece's look, never a working page's (`STYLE.md` §3).
- **On the rules.** A page's sheet keeps the blank band and falls on the
  writing's rules. A laid sheet starts its rules at its top edge, so give it a
  height in whole rules; its margin line is `--sheet-margin` in (three
  quarters of a rule), and words keep to the right of it. On a score, words go
  on every other rule, between the staves.
- **Tracing paper** goes in a positioned element, `position: absolute; inset:
  0`: what lies under it shows through faded, and what is written on it keeps
  its contrast, in the inks of the sheet beneath. It is milky white over a
  sheet with dark words, and its mirror, a little darker than the sheet, over
  one with light words. `PhyFriends.live(…).trace(true)` draws a friend's
  workings, to lay over one.
- **Inks.** Every ink of a sheet but its paper (and its rule, where it gives
  one) keeps its hue and the contrast it has on the paper, or nearly all the
  sheet can give: at least `7:1` for ink, `4.5:1` for ink-2, red and blue
  pencil, `2.2:1` for ink-3. They, and the marks drawn in them, are kept by hand;
  a new sheet gives its `--paper` in `papers.css` and a set of its own that
  holds those floors.
- **Print and forced colours.** A page's sheet prints on plain paper; a laid
  sheet prints as a picture of itself. In forced colours every sheet is the
  system's canvas and tracing paper is not drawn.
- **Your own sheet:** `--sheet-ruling`, `--sheet-texture` and `--sheet-grain`
  (with `-opacity` and `-blend`) draw one, from `--tooth`, `--speckle`,
  `--streaks`, `--rule-faint` and `--tracing`.

## Type

- **Running words** sit at the work's number `d` (`INFM d`) and never bounce.
  **The hand** is never neater than `50` and bounces in the top half: `INFM
  max(d, 50)`, `BNCE max(d − 50, 0)`. Past
  `50` a lower-case s grows towards a capital: a tool stops there, so "saved"
  still reads as "saved", and a hobby project goes all the way. Bounce stops
  at `50`: any more lifts a p or an s to capital height, and "phy" reads
  "Phy".
- **Weights:** everything is Light (`300`); bold is `600`. No other weights and
  no italics, not even for the title of a book.
- **Sizes** step by `1.2` from the `18px` body. On a phone the hand and the
  intro step down one (in brackets); the other running words keep their size.

| in the hand | size | rules |
|---|---|---|
| title | `64px` (`54px`) | 3 (2) |
| part title | `54px` (`45px`) | 3 (2) |
| h2 | `37px` (`31px`) | 2 |
| h3, a result | `26px` (`22px`) | 1 |
| note, caption, table head | `22px` (`18px`) | 1 |

| running words | size | rules |
|---|---|---|
| intro | `22px` (`18px`) | 1 (2) |
| body | `18px` | 1 |
| small print, code | `15px` | 1 |

- The line height is a whole number of rules. A line moves down by `--sit` so
  that its baseline lands on its rule: half a rule, less the rule's 1px, less
  `0.35em` (half the face's ascent, `1.02em`, minus its descent, `0.32em`).
  No nudge is picked by eye.
- **Print and pencil** (`STYLE.md` §3). The record of a work that is a
  typeset document, or stands for one (a list of papers, a CV's entries), is
  set in the print: `.print`, or `font-family: var(--print)`. It is roman
  only (`font-style: normal`, no synthesised bold or slant) at the size of
  the words around it: the face is scaled by `112.5%` (`size-adjust`), so
  that its x-height, `0.431em`, meets the hand's, `0.485em`, and its subset
  takes the hand's ascent and descent divided by that scale, so that a line
  of print, or a word of it among the hand's, sits on its rule by the same
  `--sit` and makes no line taller. The subset says to use those metrics
  (`USE_TYPO_METRICS`), without which Firefox lands a line half a pixel off;
  with them, print keeps the rule's line-height, a word of it among the
  hand's as much as a block or a flex item. Whatever phy says about the
  record stays in the hand: the name, the headings, the notes and every
  figure. Its stand-in, `'PhyPrint stand-in'`, is Times New Roman or a face
  with its widths, scaled as the hand's is. A page whose record shows on its first screen preloads
  `fonts/PhyPrint-Latin.woff2` as it does the hand's.
- **Slides and maths.** On a slide, a formal statement, a theorem and a
  citation are in print too, and its title and notes in the hand. Maths is
  Computer Modern (`STYLE.md` §3). The kit serves no maths face, so a page or
  an HTML slide sets maths with KaTeX, whose maths is Computer Modern.
- A title is about 12 letters, what fits on a phone's line. It sits on the
  first rule, with the rule under it left blank for its tails; too long for a
  phone, it shrinks rather than wraps.

### Chinese

A page in Traditional Chinese (`STYLE.md` §2) says `<html lang="zh-TW">` and
sets its Chinese in Iansui, the hand's partner (`STYLE.md` §3), which
`--face` names after the two Latin faces, so Latin stays in the hand and only
what neither has falls through; Noto Sans TC, PingFang TC and Microsoft
JhengHei follow for a reader without it. The kit serves no Iansui: the whole
face is 9.4 MB, so each page serves a subset of exactly its own characters,
beside it with `fonts/OFL-Iansui.txt` (the licence names no reserved name, so
the subset keeps the name):

```sh
pip install fonttools brotli
pyftsubset lib/style/figures/fonts/Iansui-Regular.ttf --text-file=page.html \
  --layout-features='*' --flavor=woff2 --output-file=fonts/Iansui-page.woff2
```

```css
@font-face {
  font-family: 'Iansui'; font-style: normal; font-weight: 300 800; font-display: swap;
  src: url('fonts/Iansui-page.woff2') format('woff2');
  size-adjust: 103.6%; ascent-override: 98.46%; descent-override: 30.89%; line-gap-override: 0%;
}
```

- **Size.** Iansui's own Latin has an x-height of `0.468em`; scaled by
  `103.6%` it meets the hand's `0.485em`, so the characters keep the balance
  ButTaiwan drew them to against Latin. Its ascent and descent are the
  hand's divided by that scale, so a line of Chinese, or a word of it among
  the hand's, sits on its rule by the same `--sit`.
- **Weight.** Iansui has one weight. Declared across `300 800`, it is never
  given a synthesised bold: Chinese is stressed by ink or size, and, like the
  hand, has no italics. On a Chinese page the Latin beside it stays light too,
  or a bold word of Latin would shout over the Chinese next to it:
  `:lang(zh) :is(h1, h2, h3, th, strong, b) { font-weight: 300; }`.
- **Breaks.** On a narrow phone a balanced intro or note can break in the
  middle of a word: `word-break: keep-all; overflow-wrap: anywhere;` breaks it
  at its punctuation instead.
- Run the subset again whenever the page's words change; a character left
  out falls back to the system's face.
- **A reader's own words.** A page that shows Chinese its reader supplies
  (names from a file, say) cannot know its characters beforehand. It serves
  the page's own, the punctuation and Big5 level 1, the 5,401 commonest
  characters, about 1.7 MB in all, and leaves the rarer ones to the system's
  face. This writes the last two to a file; give it to `pyftsubset` as a second
  `--text-file`:

```sh
python3 -c "print(''.join(bytes([h, l]).decode('big5', 'ignore') for h in range(0xa1, 0xc7)
  for l in [*range(0x40, 0x7f), *range(0xa1, 0xff)] if (h, l) < (0xc6, 0x7f)))" > big5.txt
```

## Marks

Every mark is a single pencil stroke: an SVG path with round caps, `1.1–1.5px`
wide, in an ink, never filled. `pencil.css` defines each once, as a token
(`--mark-ring` and the rest). There are nine:
- a **ground line** along a rule, for a character to stand on, or in
  `--ink-2` going over a rule (under a table's head, under a field) or under
  a link;
- a **ring**, one loose loop that doesn't quite close, round "this one": the
  current page, or the one thing that matters;
- an **arrow** from a note to what it's about;
- a **squiggle** for a break, or while loading; in red, the wave under a field
  in error;
- a **side line** down a quote;
- a **box** round the one primary button;
- a **tick**;
- a **cross**, in red, for errors;
- a **caret** on a select.

A page that needs another mark writes a word instead; a piece draws whatever
it needs, rain or speed lines, by the same rule. A mark may turn to point
somewhere or grow to hold its own, and stays the same mark.

- **Focus** is a dashed pencil outline, `1.5px` in `--ink-2`, `3–4px` clear of
  the thing.
- **Tilts:** the title `−1°`, a margin note `−2°`, the button's box `−0.8°`.
- **The graphite filter** goes over the title, the ground line and the arrow.

## Parts of a page

A page has a `header` (the title, the intro and any nav), a `main` holding the
writing and a `footer`, in one column `42em` wide at most, left-aligned against
the margin line. Nothing else is required.

What a page leaves out, and what it says:
- No menus and no hamburgers: the nav is plain words, with the ring round
  the current page. Tags are plain words, with no pills and no #.
- Pictures have no frame, no rounded corners and no shadow. A photo stays a
  photo, with no words over it.
- Tables have no borders, stripes or vertical lines.
- An error says what to do in phy's voice ("that needs to be a number, like
  250"); loading is one plain word ("counting…"); an empty state is one note,
  "nothing saved yet.", with no picture and no "oops".

The parts:
- **Small print**, in `--ink-2`: the nav, a date line, a contents line and the
  footer. The nav stands in the top corner, in the same place on every page,
  and on a phone under the intro: plain words spaced apart,
  underlined only while hovered, with the ring round the current page. A date
  line, a contents line and the footer split their items with middle dots:
  "28 sep 2026 · pencils · paper". A long page opens its writing with a
  contents line of its headings, each a link.
- **Links** are underlined with the ground line in `--ink-2`, just under the
  text, darkening to `--ink` when hovered. Print and forced colours, which
  drop the pencil, keep a plain underline (`1px`, `3px` below).
- **Lists, quotes and code.** A list item starts with a dash in `--ink-3`, and
  a numbered one with its number in the hand. A quote is indented, in
  `--ink-2`, with the side line. Code is one line to a rule; a block is
  indented like a list, with no box, and wraps rather than scrolls. Code in a
  sentence never breaks, so a flag such as `--color` stays whole on a phone;
  anything longer than a phone's line goes in a block.
- **Pictures** are a whole number of rules tall (`figure style="--rules: 6"`),
  with top and bottom on rules. A scan or a line drawing on white is laid in
  with `multiply` (`img.drawing`), so its white becomes the paper, and keeps
  its white on the dark sheet; a character or a chart is drawn on paper or on
  nothing. The caption is a note on the next rule.
- **Tables.** The head is in the hand in `--ink-2`, with the rule under it gone
  over in pencil, and a cell that wraps takes whole rules. Small text in a cell
  needs `line-height: 1`, as code has, or it pushes its row off the rules. On a
  phone, a table too wide for its column scrolls by itself.
- **Buttons:** the primary button is the word in the pencil box; hovering goes
  over the box again, and pressing moves it down `1px`. Every other button is
  quiet: the word alone, underlined like a link.
- **A text field** has its label on its own rule, in `--ink-2`, and the field
  on the next, with no box: the rule under it is gone over in `--ink-2`. **A
  select** is the same, with the caret; its open list is the system's. **A
  checkbox** is a pencil box with a tick that overshoots it. **Disabled**
  things are in `--ink-3`.
- **States:** an error turns the field's line into a red wave, with a red note
  on the next rule; a result is written in the hand with the arrow pointing at
  it; loading shows the squiggle drawing itself, and under reduced motion it
  stays still; an empty state is one note, then a few blank rules.
- **A portrait:** an about page may have one character standing beside the
  title, a rule taller than it. It stands on the title's rule, reaches up into
  the blank band, and may watch the cursor.
- **The signature and the sign-off** (`STYLE.md` §1): `<span
  class="signature"><span class="words">phy</span></span>` is the name alone,
  in the hand, with `--s` its size. A sitter after the words, `<span
  class="sitter"></span>`, adds the sign-off, for informal work: phy sits in a
  box twice the words' size, feet on their baseline, and a pencilled line runs
  under both. The sitter holds phy as the fwiends' library draws it, or `<img
  src="signature.svg" alt="">` without it. Beside a page's title, the sign-off
  is a portrait of phy in a signed titleline (`<div class="titleline
  signed">`), whose line runs under the title as well as phy, and which never
  hides. A sitter beside a title, in a signed titleline or after the title's
  words on a poster or a film's title card, signs an informal work, with the
  name elsewhere in it or without. A formal site uses neither: its title, phy's
  full legal name, is the signature.
- **Print:** plain paper. The rules, margin line, tooth, nav and portrait (with
  a signed title's line) drop out; the ink stays.

## Other places

- **Favicon:** phy's head, drawn for its size rather than shrunk: at 16
  pixels it keeps the ears, the white face and the green eyes, and leaves the
  rest out. It goes on every site phy makes, unless the work is about another
  character or the site is formal (`STYLE.md` §1), which takes a monogram
  instead: the legal name's initial, in the hand on the paper and drawn for
  its size in the same way.
- **Link preview:** the page's own paper, title and characters, set to fill
  `1200×630` with every character at one size, under a title large enough to
  lead at a feed's 300 pixels wide; not a designed card, with no extra text
  and no logo. A page about phy alone shows the name and its sign-off alone, large;
  one about one character, the character large, as the page shows them, beside
  the name, the owner's credit and the site's name; a formal site, the legal name alone, with no sign-off.
- **README:** GitHub strips CSS, so the style lives in the words, in sentence
  case: a title, one honest line, the preview picture and short plain
  sections. No badges, no emoji and no feature lists.
