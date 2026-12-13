#!/usr/bin/env python3
"""Subset the kit's two faces to the WOFF2s that lib/style/site/notebook.css serves: the hand and the print.

  python3 tools/font_subset.py            # both; requires fontTools and brotli: pip install fonttools brotli
  python3 tools/font_subset.py hand       # Shantell Sans alone
  python3 tools/font_subset.py print      # New Computer Modern Book alone, from TeX Live

The hand, Shantell Sans, comes from the full variable font in lib/style/figures/fonts/. The axes the pages use (wght,
BNCE and INFM; lib/style/site/README.md) keep their full ranges, and every other axis is pinned to its default, since
the house style has no italics and keeps the face's spacing. The glyphs are those of UNICODE_RANGES, with the features
the pages use: kerning, ligatures, the alternates for repeated letters (in rlig) and tabular figures. A character the
face lacks, such as the eighth note, falls back to the system's faces, as it always has. The face's license names no
reserved font name, so the subset keeps the face's name, and the license is copied beside it (the OFL asks for that).

The print, New Computer Modern Book (STYLE.md §3, print and pencil), comes from TeX Live (kpsewhich finds it), roman
only. Its glyphs are those of PRINT_RANGES: the hand's, and the letters, marks and signs a record of papers and a CV
use. It is changed in four ways besides: it is renamed PhyPrint, as the GUST Font License asks of a changed font, with
a note of the changes in its name table; its ascent and descent are set so that, scaled until its x-height meets the
hand's (the scale that notebook.css gives as size-adjust), its lines sit on the rules as the hand's do, and the font
says to use them (USE_TYPO_METRICS), while its Windows ascent and descent cover every glyph, so that none is clipped;
its no-break space is as wide as its space; and MANIFEST-PhyPrint.txt, written beside it, says what was changed and
where the unchanged font is, by its release and its checksum (the LPPL, which the GUST Font License is, asks for
both). GUST-FONT-LICENSE.txt stays beside it. The source must be the copy that PRINT_SOURCE_SHA256 names, so that the
manifest stays true; a new release of the font is taken by updating it and PRINT_SOURCE_RELEASE.

Each WOFF2 keeps its source's timestamp (head.modified), or takes $SOURCE_DATE_EPOCH where that is set, so that the
same source and the same fontTools give the same file.

Run this again when a source face changes, or when it reports a character that the documents use and the hand has but
UNICODE_RANGES leaves out.
"""
import hashlib
import html
import math
import os
import re
import shutil
import subprocess
import sys
import textwrap
from pathlib import Path

from fontTools import subset
from fontTools.misc.timeTools import timestampNow
from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

from layout import FIGURES, KIT

ROOT = Path(__file__).resolve().parent.parent
SOURCE = FIGURES / 'fonts' / 'ShantellSans-Variable.ttf'
LICENSE = FIGURES / 'fonts' / 'OFL-ShantellSans.txt'
OUT_DIR = KIT / 'fonts'
OUT = OUT_DIR / 'ShantellSans-Latin.woff2'

KEPT_AXES = ('wght', 'BNCE', 'INFM')  # The axes at their full ranges, as lib/style/site/notebook.css and the pages use them.
ADDED_FEATURES = ('tnum',)            # Tabular figures (font-variant-numeric in lib/style/site/pencil.css), beyond fontTools' defaults.
DROPPED_TABLES = ('vhea', 'vmtx', 'VVAR')  # Vertical metrics: the pages set horizontal text only.

# The code points kept, inclusive. Where a range reaches past what the face holds, the subset keeps what it has.
UNICODE_RANGES = (
    (0x0020, 0x007E),  # Basic Latin.
    (0x00A0, 0x00FF),  # Latin-1 Supplement.
    (0x0100, 0x017F),  # Latin Extended-A.
    (0x2000, 0x206F),  # General Punctuation: dashes, quotation marks, the bullet and the ellipsis.
    (0x2190, 0x2193),  # Arrows: the guides' ← and →, and the vertical pair.
    (0x2212, 0x2212),  # The minus sign, which the guides use in formulas.
    (0x2215, 0x2215),  # The division slash.
    (0x20AC, 0x20AC),  # The euro sign.
    (0x2122, 0x2122),  # The trade mark sign.
)

# The documents whose characters the subset must cover; a character outside ASCII that they use is checked.
DOCUMENTS = ('index.html', 'style.html', 'STYLE.md', 'FWIENDS.md')

# ---- The print

PRINT_SOURCE = 'NewCM10-Book.otf'                    # New Computer Modern Book, as TeX Live installs it.
PRINT_NAME, PRINT_POSTSCRIPT = 'PhyPrint', 'PhyPrint-Book'
PRINT_OUT = OUT_DIR / 'PhyPrint-Latin.woff2'
PRINT_LICENSE = OUT_DIR / 'GUST-FONT-LICENSE.txt'    # Copied once from TeX Live's Latin Modern (GFL version 1.0).
PRINT_MANIFEST = OUT_DIR / 'MANIFEST-PhyPrint.txt'
PRINT_UNCHANGED = 'https://ctan.org/pkg/newcomputermodern'
# The release of the source, and its SHA-256: the copy in TeX Live 2025's final archive, also installed by Debian's
# texlive-fonts-extra 2025.20260124. CTAN holds only the newest release, so the manifest names this copy too.
PRINT_SOURCE_RELEASE = 'TeX Live 2025, package newcomputermodern at revision 77677 (catalogue version 7.1.1)'
PRINT_SOURCE_ARCHIVE = ('https://ftp.math.utah.edu/pub/tex/historic/systems/texlive/2025/tlnet-final/archive/'
                        'newcomputermodern.tar.xz')
PRINT_SOURCE_SHA256 = '2e3d9e40a23ae028d24c5dce657478fb50bd300ae765467a678b556a90c76903'
PRINT_DROPPED_TABLES = ('MATH', 'PfEd', 'FFTM')      # Maths layout and FontForge's own tables: the print sets words.
PRINT_RANGES = UNICODE_RANGES + (
    (0x01CD, 0x01DC),  # Latin Extended-B: the vowels with a caron and the ü with a tone, as names in pinyin take.
    (0x0218, 0x021B),  # Latin Extended-B: s and t with a comma below, as Romanian names take.
    (0x02B9, 0x02DD),  # Spacing modifiers: primes, the modifier apostrophe and the accents on their own.
    (0x0391, 0x03A9),  # Greek capitals, for a symbol in a title.
    (0x03B1, 0x03C9),  # Greek small letters.
    (0x2116, 0x2116),  # The numero sign.
    (0x221A, 0x221A),  # The square root.
    (0x221E, 0x221E),  # Infinity.
)


def main():
    faces = sys.argv[1:] or ['hand', 'print']
    unknown = [face for face in faces if face not in ('hand', 'print')]
    if unknown:
        sys.exit(f'font_subset: no face called {", ".join(unknown)}; say hand, print or neither')
    if 'hand' in faces:
        hand()
    if 'print' in faces:
        print_face()


def hand():
    font = TTFont(SOURCE)
    source_cmap = dict(font.getBestCmap())
    axes = {axis.axisTag: (axis.minValue, axis.defaultValue, axis.maxValue) for axis in font['fvar'].axes}
    missing_axes = [tag for tag in KEPT_AXES if tag not in axes]
    if missing_axes:
        sys.exit(f'font_subset: {SOURCE.name} has no {", ".join(missing_axes)} axis')
    pinned = {tag: values[1] for tag, values in axes.items() if tag not in KEPT_AXES}
    if pinned:
        # The instancer's delta optimization is off: it moves outlines by up to a unit in 1000, and with this face it
        # makes the file larger.
        instancer.instantiateVariableFont(font, pinned, inplace=True, optimize=False)

    codepoints = [codepoint for first, last in UNICODE_RANGES for codepoint in range(first, last + 1)]
    options = subset.Options()
    options.layout_features = [*options.layout_features, *ADDED_FEATURES]
    options.drop_tables = [*options.drop_tables, *DROPPED_TABLES]
    options.name_IDs = ['*']       # Keeps the copyright and license notices, and the axes' names.
    options.hinting = True         # Keeps the face's scan-conversion program (its glyphs have no instructions).
    options.notdef_outline = True
    options.glyph_names = True     # Dropping them, to save 2 KB, changed how Chrome on macOS sets small text.
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=codepoints)
    subsetter.subset(font)
    kept_cmap = font.getBestCmap()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    font.flavor = 'woff2'
    stamp(font, TTFont(SOURCE))
    font.save(OUT)
    shutil.copyfile(LICENSE, OUT_DIR / LICENSE.name)

    kept_axes = ', '.join(f'{axis.axisTag} {axis.minValue:g} to {axis.maxValue:g}' for axis in font['fvar'].axes)
    print(f'{OUT.relative_to(ROOT)}: {OUT.stat().st_size / 1000:.1f} KB, {len(font.getGlyphOrder())} glyphs, '
          f'{len(kept_cmap)} characters, axes {kept_axes}')
    report_coverage(source_cmap, kept_cmap)


def report_coverage(source_cmap, kept_cmap):
    """Exit if a document uses a character the face has and the subset lacks; list those the face lacks."""
    used = set()
    for name in DOCUMENTS:
        used.update(html.unescape((ROOT / name).read_text(encoding='utf-8')))
    outside = sorted(char for char in used if ord(char) > 0x7E and ord(char) not in kept_cmap)
    dropped = [char for char in outside if ord(char) in source_cmap]
    if dropped:
        listing = ' '.join(f'U+{ord(char):04X}' for char in dropped)
        sys.exit(f'font_subset: the documents use {listing}, which the face has; add them to UNICODE_RANGES')
    if outside:
        listing = ' '.join(f'U+{ord(char):04X} {char}' for char in outside)
        print(f'the face lacks {listing}; they fall back to the system')


def stamp(font, source):
    """Give a font its source's timestamp, or $SOURCE_DATE_EPOCH's where that is set, so that a rebuild is the same
    file; fontTools would otherwise stamp it with the time it was saved."""
    font.recalcTimestamp = False
    font['head'].modified = timestampNow() if 'SOURCE_DATE_EPOCH' in os.environ else source['head'].modified


def print_face():
    source = print_source()
    font = TTFont(source)
    original = TTFont(source)
    hand = TTFont(SOURCE)
    # The print is scaled until its x-height meets the hand's (notebook.css gives the scale as size-adjust), and its
    # ascent and descent are the hand's divided by that scale, so that scaled, its line box is the hand's and its
    # baseline lands on the rule by the same --sit.
    scale = round(hand['OS/2'].sxHeight / font['OS/2'].sxHeight, 3)
    css = (KIT / 'notebook.css').read_text(encoding='utf-8')
    face = re.search(r"@font-face \{[^}]*font-family: '" + PRINT_NAME + r"';[^}]*\}", css)
    if not face or f'size-adjust: {scale * 100:g}%' not in face.group(0):
        sys.exit(f'font_subset: the print scales by {scale * 100:g}% to meet the hand; give its @font-face in '
                 f'notebook.css size-adjust: {scale * 100:g}%')
    upm, hand_upm = font['head'].unitsPerEm, hand['head'].unitsPerEm
    ascent = round(hand['hhea'].ascent / hand_upm * upm / scale)
    descent = round(-hand['hhea'].descent / hand_upm * upm / scale)
    version = str(font['name'].getDebugName(5)).replace('Version:', '').strip()

    codepoints = [codepoint for first, last in PRINT_RANGES for codepoint in range(first, last + 1)]
    options = subset.Options()
    options.drop_tables = [*options.drop_tables, *PRINT_DROPPED_TABLES]
    options.name_IDs = ['*']       # Keeps the copyright notice.
    options.hinting = True         # Keeps the face's CFF hints.
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=codepoints)
    subsetter.subset(font)
    kept_cmap = font.getBestCmap()

    note = (f'{PRINT_NAME}: a Latin subset of New Computer Modern Book ({PRINT_SOURCE} {version}, (C) 2019-2020 Antonis '
            f'Tsolomitis), renamed, its vertical metrics and its no-break space\'s width changed and stored as WOFF2 for '
            f'phy_friends (lib/style/site/fonts/MANIFEST-PhyPrint.txt). The unchanged font: {PRINT_UNCHANGED}')
    rename(font, note, version)
    for table, fields in (('hhea', ('ascent', 'descent', 'lineGap')),
                          ('OS/2', ('sTypoAscender', 'sTypoDescender', 'sTypoLineGap'))):
        for field, value in zip(fields, (ascent, -descent, 0)):
            setattr(font[table], field, value)
    # The line box is the typographic ascent and descent, which the font says to use (USE_TYPO_METRICS, bit 7 of
    # fsSelection, defined from version 4 of the OS/2 table); the Windows ascent and descent, which a system that
    # clips there clips at, cover the tallest and deepest glyphs.
    low, high = glyph_extent(font)
    os2 = font['OS/2']
    os2.version = max(os2.version, 4)
    os2.fsSelection |= 1 << 7
    os2.usWinAscent, os2.usWinDescent = max(ascent, high), max(descent, -low)
    space_width = same_space(font)

    if not PRINT_LICENSE.exists():
        sys.exit(f'font_subset: {PRINT_LICENSE.relative_to(ROOT)} is missing; the print goes nowhere without it')
    font.flavor = 'woff2'
    stamp(font, original)
    font.save(PRINT_OUT)
    ranges = ', '.join(f'U+{first:04X}' if first == last else f'U+{first:04X}-{last:04X}' for first, last in PRINT_RANGES)
    PRINT_MANIFEST.write_text(fill(MANIFEST.format(out=PRINT_OUT.name, name=PRINT_NAME, postscript=PRINT_POSTSCRIPT,
                                              source=PRINT_SOURCE, version=version, ascent=ascent, descent=descent,
                                              upm=upm, scale=f'{scale * 100:g}', unchanged=PRINT_UNCHANGED,
                                              release=PRINT_SOURCE_RELEASE, archive=PRINT_SOURCE_ARCHIVE,
                                              sha256=PRINT_SOURCE_SHA256, win_ascent=os2.usWinAscent,
                                              win_descent=os2.usWinDescent, space=space_width,
                                              ranges=ranges)), encoding='utf-8')
    print(f'{PRINT_OUT.relative_to(ROOT)}: {PRINT_OUT.stat().st_size / 1000:.1f} KB, {len(font.getGlyphOrder())} '
          f'glyphs, {len(kept_cmap)} characters, scaled {scale * 100:g}%, ascent {ascent} and descent {descent} '
          f'in {upm}')


def print_source():
    """New Computer Modern Book, as TeX Live installs it, provided that it is the copy that PRINT_SOURCE_SHA256 names."""
    try:
        found = subprocess.run(['kpsewhich', PRINT_SOURCE], capture_output=True, text=True)
    except FileNotFoundError:
        sys.exit(f'font_subset: no kpsewhich, so no {PRINT_SOURCE}; install TeX Live with New Computer Modern '
                 f'({PRINT_UNCHANGED})')
    path = found.stdout.strip()
    if found.returncode != 0 or not path:
        sys.exit(f'font_subset: kpsewhich finds no {PRINT_SOURCE} (exit status {found.returncode}); install New '
                 f'Computer Modern ({PRINT_UNCHANGED})')
    digest = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    if digest != PRINT_SOURCE_SHA256:
        sys.exit(f'font_subset: {path} has SHA-256 {digest}, not that of the copy the manifest names; for a new '
                 f'release, update PRINT_SOURCE_SHA256, PRINT_SOURCE_RELEASE and PRINT_SOURCE_ARCHIVE')
    return Path(path)


def fill(text, width=76):
    """Wrap a manifest to width: a paragraph's prose as one, each item of a list (a line starting "- ") with a
    hanging indent, and a line that is an address or a checksum as it is."""
    paragraphs = []
    for paragraph in text.strip().split('\n\n'):
        blocks = []  # [verbatim, text]
        for line in paragraph.split('\n'):
            if line.startswith('https://') or re.fullmatch('[0-9a-f]{64}', line):
                blocks.append([True, line])
            elif line.startswith('- ') or not blocks or blocks[-1][0]:
                blocks.append([False, line])
            else:
                blocks[-1][1] += ' ' + line
        paragraphs.append('\n'.join(text if verbatim else textwrap.fill(
            ' '.join(text.split()), width, subsequent_indent='  ' if text.startswith('- ') else '',
            break_on_hyphens=False) for verbatim, text in blocks))
    return '\n\n'.join(paragraphs) + '\n'


def glyph_extent(font):
    """The lowest and highest points of the font's glyphs, in font units, rounded outwards."""
    glyphs, low, high = font.getGlyphSet(), 0, 0
    for name in font.getGlyphOrder():
        pen = BoundsPen(glyphs)
        glyphs[name].draw(pen)
        if pen.bounds:
            low, high = min(low, math.floor(pen.bounds[1])), max(high, math.ceil(pen.bounds[3]))
    return low, high


def same_space(font):
    """Make the no-break space as wide as the space, in the metrics table and in its CFF charstring, which carries a
    width of its own; New Computer Modern gives it the width of a digit. Return the width."""
    cmap = font.getBestCmap()
    space, no_break = cmap[0x20], cmap[0xA0]
    font['hmtx'][no_break] = font['hmtx'][space]
    charstrings = font['CFF '].cff.topDictIndex[0].CharStrings
    for name in (space, no_break):
        charstrings[name].decompile()
    if [op for op in charstrings[space].program if isinstance(op, str)] != ['endchar']:
        sys.exit(f'font_subset: the print\'s space ({space}) draws something; same_space expects an empty glyph')
    charstrings[no_break].program = list(charstrings[space].program)
    return font['hmtx'][space][0]


def rename(font, note, version):
    """Name the print PhyPrint wherever the font names itself, with a note of the changes, as the GFL asks."""
    names = font['name']
    for name_id, value in ((1, PRINT_NAME), (2, 'Regular'), (3, f'{PRINT_POSTSCRIPT};{version}'), (4, PRINT_NAME),
                           (6, PRINT_POSTSCRIPT), (10, note),
                           (13, 'Released under the GUST Font License, that is, the LaTeX Project Public License '
                                'version 1.3c or later: see GUST-FONT-LICENSE.txt beside this font.'),
                           (14, 'http://tug.org/fonts/licenses/GUST-FONT-LICENSE.txt')):
        names.removeNames(nameID=name_id)
        names.setName(value, name_id, 3, 1, 0x409)
    for name_id in (16, 17, 18, 21, 22):
        names.removeNames(nameID=name_id)
    cff = font['CFF '].cff
    cff.fontNames = [PRINT_POSTSCRIPT]
    top = cff.topDictIndex[0]
    top.FullName, top.FamilyName = PRINT_NAME, PRINT_NAME


MANIFEST = """\
{name}: a changed copy of New Computer Modern Book

{out}, beside this file, is a changed copy of {source}, version {version},
of New Computer Modern, (C) 2019-2020 Antonis Tsolomitis, which is released
under the GUST Font License (GUST-FONT-LICENSE.txt, beside this file), that
is, under the LaTeX Project Public License, version 1.3c or later
(https://www.latex-project.org/lppl.txt).

The font in it is named {name} (PostScript name {postscript}), as the GUST
Font License asks of a changed font. tools/font_subset.py, in
https://github.com/rareone0602/phy_friends, made every change:
- only the glyphs of the characters listed below, and the features that use
  them, are kept;
- its names are changed to {name}, and a note of these changes is added to
  its name table (ID 10);
- its ascent and descent (hhea, and the typographic ones in OS/2) are
  {ascent} and {descent} units in {upm}, with no line gap, so that scaled to
  {scale}% (size-adjust, in lib/style/site/notebook.css) its lines sit on the
  kit's rules as those of Shantell Sans do, and it says to use them
  (USE_TYPO_METRICS, with the OS/2 table at version 4); its Windows ascent
  and descent are {win_ascent} and {win_descent}, which cover every glyph;
- its no-break space (U+00A0) is {space} units wide, as its space is, not 500;
- its maths table and FontForge's own tables are dropped, and it is stored
  as WOFF2.

The authors of New Computer Modern give no support for this copy. The
complete, unchanged font, in its newest release, is at {unchanged}.

The copy that was changed is {source} from {release}, in
{archive}
Its SHA-256, unchanged:
{sha256}

Characters kept, where the font has them:
{ranges}.
"""


if __name__ == '__main__':
    main()
