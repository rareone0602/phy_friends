#!/usr/bin/env python3
"""phy's house style kit, for Claude sessions.

Usage: python3 -I phy_kit.py COMMAND [ARGS] [--offline] [--refresh]

Commands:
  docs              Cache the style guide's rules and print where they are, in reading order.
  figures           Cache the matplotlib styles, the TikZ package and the face, and print how to use them.
  inline SRC OUT    Build a page for a Claude artifact: replace the tokens ⟦KIT⟧ and ⟦GRAPHITE⟧ in SRC
                    with the kit, inlined, and write OUT.

Options:
  --offline         Use the cache only.
  --refresh         Fetch again even when the cached copy is less than a day old (docs, figures).

The artifact viewer allows stylesheets only from Google Fonts, so an artifact cannot link the published kit
as other pages do. The inline command fetches the kit, drops its local @font-face for the hand (the template
loads the hand from Google Fonts instead), writes every other face the kit serves from its fonts/ folder (the
print, which no font host serves) into its @font-face as a data URI, about 58 KB, with its licence in full and
a note of where it came from beside it, makes its dark sheet follow the viewer's explicit theme as well as the system setting, and escapes
the closing tags that the kit holds in a data URI and in a comment. A viewer that refuses a font from a data URI
shows the print in its stand-in (Times New Roman or a face with its widths), which the kit names next.

A project's own build script may import this module and call kit_css() and graphite_js().
"""
import base64
import os
import re
import sys
import textwrap
import time
import urllib.request

REPO_RAW = 'https://raw.githubusercontent.com/rareone0602/phy_friends/main/'
KIT_URL = 'https://rareone0602.github.io/phy_friends/lib/style/site/'
CACHE = os.path.join(os.environ.get('XDG_CACHE_HOME') or os.path.expanduser('~/.cache'), 'phy-style')
DOCS = (
    ('STYLE.md', 'the guide: read §1 and §2 every time; they outrank everything else'),
    ('lib/style/site/README.md', 'pages: the kit, its tokens, marks and parts'),
    ('lib/style/figures/README.md', 'charts, diagrams and slides: data colours and rules'),
    ('lib/style/CASEBOOK.md', 'finished pieces, so the next one does something else'),
    ('FWIENDS.md', "phy's characters, for a piece that draws them"),
)
FIGURE_FILES = (
    'lib/style/figures/phy.mplstyle',
    'lib/style/figures/phy-slides.mplstyle',
    'lib/style/figures/phy-print.mplstyle',
    'lib/style/figures/phy-diagram.sty',
    'lib/style/figures/diagram.tex',
    'lib/style/figures/fonts/ShantellSans-Variable.ttf',
    'lib/style/figures/fonts/OFL-ShantellSans.txt',
)
KIT_FILES = ('notebook.css', 'pencil.css', 'graphite.js')
FRESH_SECONDS = 24 * 3600
FONT_LINK = 'fonts.googleapis.com/css2?family=Shantell+Sans'
KIT_FONT = re.compile(r"url\('fonts/([\w.-]+\.woff2)'\)")  # A face the kit serves from its fonts/ folder, as notebook.css names it.
# The licence of each face the kit serves from its fonts/ folder, in that folder, and a note of where the face came
# from: a page built for an artifact carries both, the licence in full, in a comment beside the face. A face with no
# entry here is not written into the page.
FACE_LICENCES = {
    'PhyPrint-Latin.woff2': ('GUST-FONT-LICENSE.txt', (
        'PhyPrint is a changed copy of NewCM10-Book.otf, version 7.1.1, of New Computer Modern, (C) 2019-2020 Antonis '
        'Tsolomitis, released under the GUST Font License below, that is, under the LaTeX Project Public License, '
        'version 1.3c or later. tools/font_subset.py in https://github.com/rareone0602/phy_friends renamed it, as '
        'that licence asks of a changed font, kept a Latin subset of its glyphs and set its metrics to the hand\'s; '
        'MANIFEST-PhyPrint.txt, beside it in lib/style/site/fonts/ there, lists every change. Its authors give no '
        'support for this copy. The complete, unchanged font is at https://ctan.org/pkg/newcomputermodern.')),
}
DARK_SELECTOR = ':root:has(meta[name="color-scheme"][content~="dark"])'
DARK_MEDIA = re.compile(r'@media screen and \(prefers-color-scheme: dark\)( and \(forced-colors: none\))? \{')


def fetch(url, path, offline=False, refresh=False):
    """Return a local path holding the file at url, fetched or taken from the cache.

    A cached copy younger than FRESH_SECONDS is used unless refresh is set. When fetching fails, an older
    cached copy is used with a warning; with no copy at all, the program stops.
    """
    cached = os.path.exists(path)
    if offline:
        if not cached:
            raise SystemExit('phy_kit: --offline, but %s is not cached' % path)
        return path
    if cached and not refresh and time.time() - os.path.getmtime(path) < FRESH_SECONDS:
        return path
    try:
        request = urllib.request.Request(url, headers={'User-Agent': 'phy-kit/1.0'})
        with urllib.request.urlopen(request, timeout=30) as response:
            data = response.read()
    except OSError as error:
        if cached:
            print('phy_kit: could not fetch %s (%s); using the cached copy' % (url, error), file=sys.stderr)
            return path
        raise SystemExit('phy_kit: could not fetch %s: %s' % (url, error))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as handle:
        handle.write(data)
    return path


def repo_file(name, offline=False, refresh=False):
    """Return the cached path of a file from the phy_friends repository."""
    return fetch(REPO_RAW + name, os.path.join(CACHE, 'repo', name), offline, refresh)


def kit_file(name, offline=False):
    """Return the text of one kit file; the kit is fetched on every build so that pages keep step with it."""
    path = fetch(KIT_URL + name, os.path.join(CACHE, 'kit', name), offline, refresh=True)
    with open(path, encoding='utf-8') as handle:
        return handle.read()


def kit_font(name, offline=False):
    """Return the bytes of a file that the kit serves from its fonts/ folder (a face, or its licence), fetched as the
    kit's files are."""
    path = fetch(KIT_URL + 'fonts/' + name, os.path.join(CACHE, 'kit', 'fonts', name), offline, refresh=True)
    with open(path, 'rb') as handle:
        return handle.read()


def embed_fonts(css, offline=False):
    """Write each face that the kit's CSS still loads from its fonts/ folder into the CSS as a data URI, since a
    page built from it lives where that folder is not, with the face's licence, in full, and its note from
    FACE_LICENCES in a comment beside it. A face with no licence known is left as it is, with a warning."""
    def data_uri(match):
        name = match.group(1)
        if name not in FACE_LICENCES:
            print('phy_kit: no licence is known for fonts/%s, so it is not written into the page; add it to '
                  'FACE_LICENCES' % name, file=sys.stderr)
            return match.group(0)
        licence_name, note = FACE_LICENCES[name]
        licence = kit_font(licence_name, offline).decode('utf-8').replace('*/', '* /').rstrip('\n')
        return ('url(data:font/woff2;base64,%s)\n/* %s, as published at %sfonts/.\n%s\n\n%s, in full:\n\n%s\n*/'
                % (base64.b64encode(kit_font(name, offline)).decode('ascii'), name, KIT_URL,
                   textwrap.fill(note, 100), licence_name, licence))
    return KIT_FONT.sub(data_uri, css)


def block_end(css, open_index):
    """Return the index of the brace that closes the block opened at open_index, ignoring quoted text."""
    depth, quoted = 0, False
    for index in range(open_index, len(css)):
        char = css[index]
        if char == '"':
            quoted = not quoted
        elif not quoted and char == '{':
            depth += 1
        elif not quoted and char == '}':
            depth -= 1
            if depth == 0:
                return index
    raise ValueError('unbalanced block in kit CSS')


def follow_host_theme(css):
    """Make each dark-sheet block apply when the host sets data-theme="dark", and not when it sets "light"."""
    pieces, explicit, start = [], [], 0
    while True:
        match = DARK_MEDIA.search(css, start)
        if not match:
            pieces.append(css[start:])
            break
        end = block_end(css, match.end() - 1)
        inner = css[match.end():end]
        pieces.append(css[start:match.start()])
        pieces.append(match.group(0) + inner.replace(DARK_SELECTOR, ':root:not([data-theme="light"])' + DARK_SELECTOR[5:]) + '}')
        media = '@media screen' + (' and (forced-colors: none)' if match.group(1) else '')
        explicit.append(media + ' {' + inner.replace(DARK_SELECTOR, ':root[data-theme="dark"]') + '}')
        start = end + 1
    return ''.join(pieces) + '\n/* The dark sheet again, for a viewer that chose dark explicitly. */\n' + '\n'.join(explicit)


def kit_css(offline=False):
    """Return the kit's CSS (notebook.css, then pencil.css), ready to place inside a <style> element."""
    css = kit_file('notebook.css', offline) + '\n' + kit_file('pencil.css', offline)
    css, dropped = re.subn(r"@font-face \{\s*font-family: 'Shantell Sans'; [^}]*\}", '', css)
    if dropped != 1:
        print('phy_kit: expected one local @font-face for the face, found %d; check the kit' % dropped, file=sys.stderr)
    css = embed_fonts(css, offline)
    # Inline CSS ends at the first "</style>", and the kit's loading mark holds one inside a data URI.
    # A CSS escape keeps the character and hides the closing tag from the HTML parser.
    return follow_host_theme(css).replace('</', '<\\/')


def graphite_js(offline=False):
    """Return graphite.js, ready to place inside a <script> element."""
    # Its usage comment holds a "</script>"; "<\/" means the same in JavaScript strings and comments.
    return kit_file('graphite.js', offline).replace('</', '<\\/')


def inline(source, output, offline=False):
    """Expand the kit tokens in source and write the page to output."""
    with open(source, encoding='utf-8') as handle:
        text = handle.read()
    if '⟦KIT⟧' not in text:
        print('phy_kit: %s has no ⟦KIT⟧ token, so the page gets no kit' % source, file=sys.stderr)
    if FONT_LINK not in text:
        print('phy_kit: %s does not load the face from Google Fonts; copy the link from template.src.html' % source,
              file=sys.stderr)
    if re.search(r'<link[^>]+phy_friends[^>]+\.css', text):
        print('phy_kit: %s links the kit; an artifact blocks that stylesheet, so use ⟦KIT⟧ instead' % source,
              file=sys.stderr)
    text = text.replace('⟦KIT⟧', kit_css(offline)).replace('⟦GRAPHITE⟧', graphite_js(offline))
    left = sorted(set(re.findall('⟦[^⟧]*⟧', text)))
    if left:
        print('phy_kit: tokens left for the project to expand: %s' % ', '.join(left), file=sys.stderr)
    with open(output, 'w', encoding='utf-8') as handle:
        handle.write(text)
    print('wrote %s (%d KB)' % (output, len(text.encode('utf-8')) // 1024))


def main(argv):
    offline, refresh = '--offline' in argv, '--refresh' in argv
    args = [arg for arg in argv if not arg.startswith('--')]
    if not args or args[0] not in ('docs', 'figures', 'inline') or (args[0] == 'inline' and len(args) != 3):
        raise SystemExit(__doc__)
    command = args[0]
    if command == 'docs':
        print('Read in this order (cached in %s):' % CACHE)
        for name, what in DOCS:
            print('  %s\n      %s' % (repo_file(name, offline, refresh), what))
    elif command == 'figures':
        paths = {os.path.basename(name): repo_file(name, offline, refresh) for name in FIGURE_FILES}
        folder = os.path.dirname(paths['phy.mplstyle'])
        print('Cached in %s.\n' % folder)
        print('matplotlib (register the face first, or matplotlib silently falls back to another face):\n')
        print('    from matplotlib import font_manager, pyplot as plt')
        print("    font_manager.fontManager.addfont('%s')" % paths['ShantellSans-Variable.ttf'])
        print("    plt.style.use(['%s', '%s'])  # Slides and the web." % (paths['phy.mplstyle'], paths['phy-slides.mplstyle']))
        print("    # For print: ['%s', '%s']\n" % (paths['phy.mplstyle'], paths['phy-print.mplstyle']))
        print("TikZ: \\usepackage{phy-diagram} from %s, built with lualatex; example: %s"
              % (paths['phy-diagram.sty'], paths['diagram.tex']))
    else:
        inline(args[1], args[2], offline)


if __name__ == '__main__':
    main(sys.argv[1:])
