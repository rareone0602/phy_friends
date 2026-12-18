"""The repository's layout: where each part lives, and the checks that keep the parts whole and apart.

The repository has two parts. The library, lib/, is what other work uses: the fwiends (lib/fwiends: the renderer and
its kin in src/, the film kit in film/, the characters and the props), phy's style (lib/style: the CSS kit in site/ and
the figures' styles in figures/) and phy's dotfiles (lib/dotfiles). The demos use it: the site's pages at the root, the
films in demo/ and the mockups in design/. tools/ and test/ serve both.

`python3 tools/pf.py test` runs these checks:
- link_drift: every local link of every page, stylesheet and document, and every link to this repository's own pages
  or source, names a file that the repository holds.
- dependency_drift: dependencies run one way. Nothing in the library links outside it, and phy's style and dotfiles
  link nothing of the fwiends, so that each can be used without the others; and nothing outside demo/ but the pick
  page (and tools/ and test/, which serve both) loads a one-off in it, so that any one-off can be deleted. A page that
  runs a one-off's script or shows its page in a frame uses it; a link that the reader follows to it is a pointer.
- dotfiles_drift: the dotfiles fit every machine. Claude Code's recommended settings parse, and no dotfile names one
  machine's home folder.
- cjk_drift: no tracked file holds Chinese, Japanese or Korean text in its name, nor in its text but where the
  house allows Traditional Chinese: the words of a page in it (lang="zh-TW", never its scripts or styles) and
  STYLE.md, which names the house's Chinese face and punctuation.
"""
import json
import os
import posixpath
import re
import subprocess
import unicodedata
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / 'lib'
FWIENDS = LIB / 'fwiends'
SRC = FWIENDS / 'src'
FILM = FWIENDS / 'film'
CHARACTERS = FWIENDS / 'characters'  # Holds characters/<name>/<name>.js and the git-ignored examples/ and private/.
PROPS = FWIENDS / 'props'
STYLE = LIB / 'style'
KIT = STYLE / 'site'
FIGURES = STYLE / 'figures'
DOTFILES = LIB / 'dotfiles'
DEMO = ROOT / 'demo'
PICK_PAGE = 'pick/index.html'  # The one page outside demo/ that uses one-offs: it shows the spares (demo/spares/).
SERVING = (ROOT / 'tools', ROOT / 'test')  # They serve the library and the demos alike, so they may use either.

# A link to the repository as published (its Pages site, with or without its scheme) or to its source on GitHub, at
# any branch or commit; the second group is the path inside the repository.
OWN_URL = re.compile(r'((?:https:)?//rareone0602\.github\.io/phy_friends/'
                     r'|https://github\.com/rareone0602/phy_friends/(?:blob|tree|raw)/[\w.-]+/'
                     r'|https://raw\.githubusercontent\.com/rareone0602/phy_friends/[\w.-]+/)'
                     r'''((?:[^\s"'<>()`\]]*[^\s"'<>()`\].,;:!?])?)''')  # A full stop after a link ends the sentence.
CSS_URL = re.compile(r'''url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"\s]+))\s*\)|@import\s+(?:"([^"]*)"|'([^']*)')''')
CSS_COMMENT = re.compile(r'/\*.*?\*/', re.S)
MARKDOWN_LINK = re.compile(r'\]\(([^)\s]+)\)')
EXTERNAL = re.compile(r'^(?:[a-zA-Z][a-zA-Z0-9+.-]*:|//|#)')
TEMPLATED = re.compile(r'[${}+<>]')  # A link put together by a script, which only the page itself can check.
CODE = {'.html', '.css', '.js', '.py'}  # The files whose links are dependencies; a document's links are not.
OUT = 'out/'  # The git-ignored output, which a fresh copy lacks and which a page looks for only with a fallback.
POINTERS = {'a', 'area'}  # The elements whose href the reader follows; every other link of a page loads what it names.
# A path from the root of a server that serves the repository: at its root, as a local server does, or under
# /phy_friends/, as GitHub Pages does.
SERVED = re.compile(r'^/(?:phy_friends(?:/|$))?')


def tracked():
    """The repository's files, as paths from its root; a file staged but not yet committed counts."""
    listing = subprocess.run(['git', 'ls-files', '-z'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    return [path for path in listing.split('\0') if path and (ROOT / path).is_file()]


def css_references(text):
    """Each url() and @import of a stylesheet, outside its comments."""
    return [next(group for group in groups if group) for groups in CSS_URL.findall(CSS_COMMENT.sub('', text))
            if any(groups)]


class PageReferences(HTMLParser):
    """Each reference of a page, as (link, loads), read as a browser reads it: an unquoted attribute counts, and a tag
    inside a comment or an attribute of the page's own (data-*) does not. loads is False for a link that the reader
    follows (an a's or an area's href) and True for one that the page loads or shows: a script, a stylesheet, a frame,
    a picture or a sound, and a url() or @import in its style."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.found, self.in_style = [], False

    def handle_starttag(self, tag, attrs):
        self.handle_startendtag(tag, attrs)
        self.in_style = tag == 'style'

    def handle_startendtag(self, tag, attrs):
        for name, value in attrs:
            if not value:
                continue
            if name in ('href', 'xlink:href', 'src') or (tag, name) in (('object', 'data'), ('video', 'poster')):
                self.found.append((value.strip(), not (tag in POINTERS and name.endswith('href'))))
            elif name == 'style':
                self.found += [(link, True) for link in css_references(value)]

    def handle_endtag(self, tag):
        self.in_style = False

    def handle_data(self, data):  # A style element's text comes whole, as a browser reads it.
        if self.in_style:
            self.found += [(link, True) for link in css_references(data)]


def references(path, text):
    """Each reference that a file makes, as (link, loads): loads is whether the file loads or shows what the link
    names, rather than pointing the reader to it. A link to the repository's pages or source written anywhere else in
    a file, as in a comment or a document, is a pointer."""
    suffix = Path(path).suffix
    found = []
    if suffix == '.html':
        parser = PageReferences()
        parser.feed(text)
        parser.close()
        found += parser.found
    if suffix == '.css':
        found += [(link, True) for link in css_references(text)]
    if suffix == '.md':
        found += [(link, False) for link in MARKDOWN_LINK.findall(text)]
    found += [(match[0], False) for match in OWN_URL.finditer(text)]
    return found


def target(source, link):
    """The path from the repository's root that a link in source names: None for a link to anything else (another
    site, an anchor, data, or a link put together by a script), and a path that starts with ../ or / for one that
    leaves the repository."""
    own = OWN_URL.match(link)
    if own:
        base, path = '', own[2]
    # An anchor may be percent-encoded (%23), as it is inside a picture written as data, such as a friend's pencil
    # texture, which a drawing written into the gallery carries.
    elif EXTERNAL.match(link) or EXTERNAL.match(unquote(link)) or TEMPLATED.search(link):
        return None
    else:
        base, path = posixpath.dirname(source), link
    path = unquote(path.split('#')[0].split('?')[0])
    if not path and not own:
        return None
    if path.startswith('/'):
        return path
    return posixpath.normpath(posixpath.join(base, path)) if path else '.'


def links():
    """Every link from one of the repository's files to a path, as (source, link, target, loads): loads is whether the
    file loads or shows what the link names anywhere it writes the link."""
    found = []
    for source in tracked():
        try:
            text = (ROOT / source).read_text(encoding='utf-8')
        except UnicodeDecodeError:  # A picture, a font or another binary file links nothing.
            continue
        uses = {}
        for link, loads in references(source, text):
            uses[link] = uses.get(link, False) or loads
        for link, loads in uses.items():
            path = target(source, link)
            if path is not None:
                found.append((source, link, path, loads))
    return found


def held(path, files, folders):
    """Whether the repository holds path: a file, or a folder of its files (served as its index.html)."""
    return path in files or path == '.' or path.rstrip('/') in folders


def link_drift(found=None):
    """Every link that names no file of the repository, one line each."""
    files = set(tracked())
    folders = {folder for path in files for folder in parents(posixpath.dirname(path))}
    problems = []
    for source, link, path, _ in found if found is not None else links():
        if path.startswith(('../', '/')) or path == '..':
            problems.append(f'{source}: {link} leaves the repository')
        elif not held(path, files, folders) and not path.startswith(OUT):
            problems.append(f'{source}: {link} names no file of the repository')
    return problems


def parents(folder):
    """A folder and every folder that holds it."""
    out = []
    while folder:
        out.append(folder)
        folder = posixpath.dirname(folder)
    return out


def within(path, folder):
    """Whether a path from the repository's root lies in a folder of the repository."""
    folder = os.path.relpath(folder, ROOT)
    return path == folder or path.startswith(folder + '/')


def dependency_drift(found=None):
    """Every link of code that runs against the one way that dependencies run, one line each. A link to the
    repository's published pages or source that a file does not load is a pointer for the reader, not a dependency;
    outside the library, so is any link that the reader follows, and a link from the root of the site counts as the
    path that it names in the repository wherever the repository is served."""
    problems = []
    for source, link, path, loads in found if found is not None else links():
        if Path(source).suffix not in CODE or (OWN_URL.match(link) and not loads):
            continue
        if not within(source, LIB):
            outside = not within(source, DEMO) and source != PICK_PAGE and not any(within(source, s) for s in SERVING)
            if outside and loads and within(SERVED.sub('', path), DEMO):
                problems.append(f'{source}: {link} lies in demo/, whose one-offs nothing outside it uses but the pick page')
            continue
        if not within(path, LIB):
            problems.append(f'{source}: {link} lies outside the library, which the demos use and never the reverse')
        elif (within(source, STYLE) or within(source, DOTFILES)) and within(path, FWIENDS):
            problems.append(f"{source}: {link} lies in the fwiends, which phy's style and dotfiles never use")
    return problems


# A path into one machine's home folder (/Users/<name> on macOS, /home/<name> on Linux), which no other machine has.
HOME_FOLDER = re.compile(r'/(?:Users|home)/\w')


def dotfiles_drift():
    """Every way in which the dotfiles would not fit every machine, one line each. Claude Code's recommended settings
    must parse, so that a machine can take any of them as they stand, and no dotfile may name one machine's home
    folder, which ~ names for each."""
    problems = []
    settings = DOTFILES / 'claude' / 'settings.json'
    if not settings.exists():
        problems.append(f'{settings.relative_to(ROOT)}, the recommended settings, is missing')
    else:
        try:
            json.loads(settings.read_text(encoding='utf-8'))
        except ValueError as error:
            problems.append(f'{settings.relative_to(ROOT)} does not parse, so no machine could take it: {error}')
    for path in sorted(ROOT / name for name in tracked() if within(name, DOTFILES)):
        for number, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
            if HOME_FOLDER.search(line):
                problems.append(f"{path.relative_to(ROOT)}:{number} names one machine's home folder: write ~ instead")
    return problems


# The code points of Chinese, Japanese and Korean text, as (first, last) pairs. They are written as numbers, so that
# this file holds none of the text it forbids.
CJK_RANGES = (
    (0x1100, 0x11FF),    # Hangul Jamo.
    (0x2E80, 0x9FFF),    # Radicals, CJK punctuation, kana, Bopomofo, compatibility letters and the unified ideographs.
    (0xA960, 0xA97F),    # Hangul Jamo Extended-A.
    (0xAC00, 0xD7FF),    # Hangul syllables and Hangul Jamo Extended-B.
    (0xF900, 0xFAFF),    # Compatibility ideographs.
    (0xFE30, 0xFE4F),    # Compatibility forms, the punctuation of vertical text.
    (0xFF00, 0xFFEF),    # Halfwidth and fullwidth forms.
    (0x1AFF0, 0x1B16F),  # Kana extensions and supplements.
    (0x1F200, 0x1F2FF),  # The enclosed ideographic supplement.
    (0x20000, 0x323AF),  # The ideographs of the supplementary planes.
)
CJK = re.compile('[' + ''.join(f'{chr(first)}-{chr(last)}' for first, last in CJK_RANGES) + ']')
# Where Traditional Chinese is allowed (STYLE.md section 2): the style guide, and the words of a page written in it.
# A page's scripts and styles are code, and code and data stay free of CJK text everywhere.
CJK_DOCS = {'STYLE.md'}
ZH_TW_PAGE = re.compile(r'<html\b[^>]*\blang=["\']?zh-(?:Hant-)?TW\b', re.IGNORECASE)
PAGE_CODE = re.compile(r'<(script|style)\b.*?</\1\s*>', re.IGNORECASE | re.DOTALL)


def code_point(character):
    """A character as a message names it: its code point and its Unicode name, never the character itself."""
    return f'U+{ord(character):04X}, {unicodedata.name(character, "unnamed")}'


def cjk_drift():
    """Every tracked file whose name or text holds CJK text where it is not allowed: one line for a name, and one for
    each line of text, at its first such character. A name is never allowed it. Text is, in CJK_DOCS and in a page
    written in Traditional Chinese (ZH_TW_PAGE), whose lines inside a script or a style element are still checked. A
    file that is not UTF-8 text (a picture, a font) is checked by its name alone. A message gives code points and
    escapes a name, so that the report holds no CJK text either."""
    problems = []
    for name in sorted(tracked()):
        shown = name.encode('ascii', 'backslashreplace').decode('ascii')
        found = CJK.search(name)
        if found:
            problems.append(f"{shown}: the file's name holds CJK text ({code_point(found.group())}): "
                            'rename it in Latin letters')
        try:
            text = (ROOT / name).read_text(encoding='utf-8')
        except UnicodeDecodeError:
            continue
        if name in CJK_DOCS:
            continue
        checked = None  # The numbers of the lines to check, or None for every line.
        if name.endswith('.html') and ZH_TW_PAGE.search(text):
            checked = set()
            for block in PAGE_CODE.finditer(text):
                first = text.count('\n', 0, block.start()) + 1
                checked.update(range(first, first + block.group().count('\n') + 1))
        for number, line in enumerate(text.split('\n'), 1):
            if checked is not None and number not in checked:
                continue
            found = CJK.search(line)
            if found:
                count = len(CJK.findall(line))
                more = '' if count == 1 else f', the first of {count}'
                problems.append(f'{shown}:{number}:{found.start() + 1} holds CJK text ({code_point(found.group())}'
                                f'{more}): write it in Latin letters or in translation, or, in words a reader sees, '
                                'on a page in Traditional Chinese (lang="zh-TW")')
    return problems
