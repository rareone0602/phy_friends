"""The checks of the print (STYLE.md §3, print and pencil) where the kit, the figures and an artifact carry it.

line_drift: lines of the hand, of the print and of both mixed (words of print among the hand's, the hand among print,
print as a paragraph, an item and a description, and print as a flex item in a figure, which a browser makes a block)
are each exactly as many rules tall as they hold lines, with every baseline as far into its rule as the hand's, and the
print set in PhyPrint and the hand in Shantell Sans, on the style guide at a desktop's width and a phone's, in Chrome
and, where it is installed, in Firefox, which rounds a face's metrics its own way.

svg_maths_drift: a figure's maths ($...$), saved as SVG with each stack of the house's matplotlib styles, names no
Computer Modern face for the reader's browser to find. Computer Modern's maths is in that font's own code points, so
named as text it reads as Latin-1 (sigma as a fraction) wherever the font is missing. The styles are read as text
always, and a figure is drawn as well where matplotlib is installed.

artifact_print_drift: the page that phy_kit.py builds from the skill's template for a Claude artifact carries the
print, which a built page cannot fetch from the kit's fonts/ folder, and shows it in Chrome with every request to
another host refused.
"""
import base64
import contextlib
import importlib.util
import io
import logging
import re
import shutil
import sys
import tempfile
from pathlib import Path

from cdp import ChromeError, HeadlessChrome, PageError
from firefox import FirefoxError, HeadlessFirefox, find_firefox
from layout import DOTFILES, FIGURES, KIT, ROOT

# ---- Lines

LINES_PAGE = ROOT / 'style.html'  # A page that links the kit, and is drawn from disk as phy opens it.
LINES_WIDTHS = ((1280, 900), (390, 844))  # A desktop's window and a phone's, where the rule is 32px and 30px.
LINES_COUNT = 50  # Lines of a word in the hand, then one in print, one under the other.
COUNT_LINE = 100  # Pixels: the line-height every probe is set to, as well, to count its lines apart from the CSS checked.
# Lays out the probes in the page's column, waits for both faces, and measures each: its height; the lines it holds,
# counted by setting it again with every line COUNT_LINE tall (a line's width, and so where it breaks, does not depend
# on its height); the face each of its elements is set in; and how far into its rule each zero-sized mark (.pf-at, set
# on the baseline) sits, against how far a line of the hand's sits. A probe that says how many lines it is (data-lines)
# is that many lines whatever the width. The figures hold print as a flex item, which a browser makes a block.
LINES_JS = r"""(async () => {
  const P = 'Knuth, D. E. (1984). The TeXbook. Addison-Wesley. Lamport, L. (1986). LaTeX: A Document Preparation ' +
    'System. Addison-Wesley, Reading, Massachusetts, a record long enough to wrap.';
  const C = 'Knuth, D. E. (1984).<br>The TeXbook.';  // A citation of two lines, each short enough for a phone.
  const at = '<i class="pf-at"></i>';
  const box = document.createElement('div');
  box.className = 'doc';
  box.innerHTML = `<style>.pf-at { display: inline-block; width: 0; height: 0; }
      .pf-count [data-probe], .pf-count [data-probe] * { line-height: %dpx !important; }</style>
    <p data-probe="the hand" data-hand>a line of the hand, long enough to wrap across the column on any width, and then
      some more of it, so that it wraps again on a phone${at}</p>
    <p data-probe="words of print among the hand's" data-hand>mixed: <span class="print">Knuth, D. E. (1984). The
      TeXbook.</span>${at} then the hand, then <cite class="print">Lamport, L. (1986). A Document Preparation
      System.</cite>${at} and <a class="print" href="#">Round&nbsp;2, Lean&nbsp;4</a>${at} and on, long enough to
      wrap${at}</p>
    <p class="print" data-probe="a paragraph of print">${P}${at}</p>
    <p class="print" data-probe="the hand among print">${P.slice(0, 50)} <span data-hand
      style="font-family: var(--face)">a word in the hand</span>${at} ${P.slice(50)}${at}</p>
    <ul><li class="print" data-probe="an item of print">${P}${at}</li></ul>
    <dl><dd class="print" data-probe="a description in print">${P}${at}</dd></dl>
    <div data-probe="%d lines mixed" data-lines="%d" data-hand>${Array.from({ length: %d }, (_, i) =>
      `<span>hand ${i}</span> <span class="print">print ${i}</span>${at}<br>`).join('')}</div>
    <figure data-probe="a citation in print in a figure" data-lines="2"><span class="print">${C}${at}</span></figure>
    <figure data-probe="a link in print in a figure" data-lines="2"><a class="print" href="#">${C}${at}</a></figure>`;
  (document.querySelector('main') || document.body).prepend(box);
  await Promise.all([document.fonts.load('18px PhyPrint'), document.fonts.load('300 18px "Shantell Sans"')]);
  await document.fonts.ready;
  const settle = () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
  await settle();
  const L = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--L'));
  const loaded = [...document.fonts].filter(face => face.status === 'loaded').map(face => face.family.replace(/"/g, ''));
  const face = el => getComputedStyle(el).fontFamily;
  const els = [...box.querySelectorAll('[data-probe]')];
  const probes = els.map(el => {
    const top = el.getBoundingClientRect().top;
    return { name: el.dataset.probe, height: el.getBoundingClientRect().height, said: +el.dataset.lines || null,
      sits: [...el.querySelectorAll('.pf-at')].map(mark => ((mark.getBoundingClientRect().top - top) %% L + L) %% L),
      faces: [...(el.matches('.print, [data-hand]') ? [el] : []), ...el.querySelectorAll('.print, [data-hand]')]
        .map(part => ({ print: part.matches('.print'), face: face(part) })) };
  });
  box.classList.add('pf-count');
  await settle();
  els.forEach((el, i) => { probes[i].lines = Math.round(el.getBoundingClientRect().height / %d); });
  box.remove();
  return { L, loaded, probes };
})()""" % (COUNT_LINE, LINES_COUNT, LINES_COUNT, LINES_COUNT, COUNT_LINE)
LINES_TOLERANCE = 0.01  # Pixels: a probe is its lines' rules tall, and a baseline on its mark, to within this.
FACES = {True: 'PhyPrint', False: 'Shantell Sans'}  # The face that .print, and that the hand (data-hand), is set in.


def first_family(families):
    """The first family of a computed font-family, unquoted: 'PhyPrint stand-in' for '"PhyPrint stand-in", serif'."""
    return families.split(',', 1)[0].strip().strip('"\'').strip()


def line_drift():
    """Every probe of LINES_JS that is not exactly its lines' rules tall, whose baseline sits elsewhere in its rule
    than the hand's, or whose print or hand is set in another face, one line each, in Chrome and in Firefox (noted and
    skipped where Firefox is not installed)."""
    problems = []
    for width, height in LINES_WIDTHS:
        with HeadlessChrome(width, height) as chrome:
            chrome.open(LINES_PAGE)
            problems += measured_drift(f'Chrome at {width}px', chrome.evaluate(LINES_JS))
    if not find_firefox():
        print('note: no Firefox (set $FIREFOX), so the print\'s lines were measured in Chrome alone', file=sys.stderr)
        return problems
    for width, height in LINES_WIDTHS:
        try:
            with HeadlessFirefox(width, height) as firefox:
                firefox.open(LINES_PAGE)
                problems += measured_drift(f'Firefox at {width}px', firefox.evaluate(LINES_JS))
        except FirefoxError as error:
            problems.append(f'Firefox at {width}px could not measure the print\'s lines: {error}')
    return problems


def measured_drift(where, measured):
    """What one browser's measures of LINES_JS show amiss."""
    missing = [face for face in FACES.values() if face not in measured['loaded']]
    if missing:
        return [f'{where}: {" and ".join(missing)} did not load on {LINES_PAGE.name}, so its lines were not measured']
    rule, problems = measured['L'], []
    hand = measured['probes'][0]['sits'][0]
    for probe in measured['probes']:
        name, lines = probe['name'], probe['lines']
        if probe['said'] and lines != probe['said']:
            problems.append(f'{where}: {name} is set in {lines} lines, where the probe is {probe["said"]}')
        if abs(probe['height'] - lines * rule) > LINES_TOLERANCE:
            problems.append(f'{where}: {name} is {probe["height"]:g}px tall, where its {lines} lines of {rule:g}px '
                            f'make {lines * rule:g}px')
        off = [sit for sit in probe['sits'] if abs(sit - hand) > LINES_TOLERANCE]
        if off:
            problems.append(f'{where}: {name} has a baseline {off[0]:g}px into its rule, where the hand\'s is {hand:g}px')
        astray = [part for part in probe['faces'] if first_family(part['face']) != FACES[part['print']]]
        if astray:
            problems.append(f'{where}: {name} sets its {"print" if astray[0]["print"] else "hand"} in '
                            f'{astray[0]["face"]}, not {FACES[astray[0]["print"]]}')
    return problems


# ---- Figures

STACKS = (('phy.mplstyle',), ('phy.mplstyle', 'phy-slides.mplstyle'), ('phy.mplstyle', 'phy-print.mplstyle'))
UNICODE_MATHS = {'dejavusans', 'dejavuserif', 'stix', 'stixsans'}  # Fontsets whose fonts map Unicode to their glyphs.
MATHS = r'loss $\sigma \alpha \beta$'
CM_FACE = re.compile(r'\bcm(?:mi|r|sy|ex|tt|ss|b|bx)\d+', re.I)  # A Computer Modern face as matplotlib names it.


def style_values(path):
    """The settings of a matplotlib style file, as text, by key."""
    values = {}
    for line in path.read_text(encoding='utf-8').splitlines():
        line = line.split('#', 1)[0].strip()
        if ':' in line:
            key, value = line.split(':', 1)
            values[key.strip()] = value.strip()
    return values


def svg_maths_drift():
    """Every stack of STACKS whose SVG names a Computer Modern face as text, one line each; and, where matplotlib is
    installed, every stack whose drawn SVG does, or whose maths is not drawn in Computer Modern when it says it is."""
    problems = []
    for stack in STACKS:
        values = {}
        for name in stack:
            values.update(style_values(FIGURES / name))
        fontset, fonttype = values.get('mathtext.fontset', 'dejavusans'), values.get('svg.fonttype', 'path')
        if fontset not in UNICODE_MATHS and fonttype != 'path':
            problems.append(f'{" + ".join(stack)}: svg.fonttype is {fonttype} with mathtext.fontset {fontset}, so an '
                            f'SVG\'s maths names a face the reader lacks; set svg.fonttype: path')
    try:
        import matplotlib
        from matplotlib import font_manager, style
        from matplotlib.figure import Figure
    except ImportError:
        print('note: no matplotlib, so the figures\' SVG maths was checked in the styles alone', file=sys.stderr)
        return problems
    logging.getLogger('matplotlib.font_manager').setLevel(logging.ERROR)  # The face's one weight is reported.
    font_manager.fontManager.addfont(str(FIGURES / 'fonts' / 'ShantellSans-Variable.ttf'))
    for stack in STACKS:
        with matplotlib.rc_context(), style.context([str(FIGURES / name) for name in stack]):
            figure = Figure()
            axes = figure.subplots()
            axes.plot([1, 2, 3])
            axes.set_title(MATHS)
            out = io.StringIO()
            figure.savefig(out, format='svg')
            fontset = matplotlib.rcParams['mathtext.fontset']
        svg = out.getvalue()
        named = [tag for tag in re.findall(r'<text\b[^>]*>|font(?:-family)?\s*:[^;"]*', svg) if CM_FACE.search(tag)]
        if named:
            problems.append(f'{" + ".join(stack)}: its SVG names {CM_FACE.search(named[0]).group(0)} as text, which '
                            f'reads as Latin-1 without the font')
        elif fontset == 'cm' and not re.search(r'id="cmmi10-', svg, re.I):
            problems.append(f'{" + ".join(stack)}: its SVG does not draw the maths in Computer Modern (no cmmi10 glyph)')
    return problems


# ---- Artifacts

SKILL = DOTFILES / 'claude' / 'skills' / 'phy-style'
# PhyPrint's @font-face with the face as a data URI, and the comment beside it.
DATA_FACE = re.compile(r"@font-face \{[^}]*font-family: 'PhyPrint';[^}]*url\(data:font/woff2;base64,([A-Za-z0-9+/=]+)\)"
                       r"\s*/\*(.*?)\*/", re.S)
PRINT_LICENCE = KIT / 'fonts' / 'GUST-FONT-LICENSE.txt'
# What the comment beside the face says besides the licence: that it is a changed copy, where the changes are listed
# and where the unchanged font is.
PRINT_NOTE = ('changed copy of NewCM10-Book.otf', 'MANIFEST-PhyPrint.txt', 'https://ctan.org/pkg/newcomputermodern')
PRINT_FACE_JS = """(async () => {
  await document.fonts.load('18px PhyPrint');
  return [...document.fonts].filter(face => face.family.replace(/"/g, '') === 'PhyPrint').map(face => face.status);
})()"""


def artifact_print_drift():
    """Whether the page that phy_kit.py builds from the template, with the working copy's kit as its cache, carries
    the print as the kit's file, with its licence in full and a note of where it came from beside it (STYLE.md §3: the
    licence stays beside every copy), and shows it, as a list of problems."""
    spec = importlib.util.spec_from_file_location('phy_kit_checked', SKILL / 'phy_kit.py')
    phy_kit = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(phy_kit)
    problems = []
    with tempfile.TemporaryDirectory(prefix='pf-artifact-') as work:
        phy_kit.CACHE = work
        (Path(work) / 'kit' / 'fonts').mkdir(parents=True)
        for name in phy_kit.KIT_FILES:
            shutil.copyfile(KIT / name, Path(work) / 'kit' / name)
        for file in (KIT / 'fonts').iterdir():
            shutil.copyfile(file, Path(work) / 'kit' / 'fonts' / file.name)
        page, said = Path(work) / 'page.html', io.StringIO()
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(said):
            phy_kit.inline(str(SKILL / 'template.src.html'), str(page), offline=True)
        problems += [f'phy_kit.py inline warns: {line}' for line in said.getvalue().splitlines() if line.strip()]
        text = page.read_text(encoding='utf-8')
        if re.search(r"url\(['\"]?fonts/", text):
            problems.append('the built page loads a face from fonts/, which a page built for an artifact lacks')
        found = DATA_FACE.search(text)
        if not found:
            return problems + ['the built page has no @font-face for PhyPrint with the face as a data URI']
        if base64.b64decode(found.group(1)) != (KIT / 'fonts' / 'PhyPrint-Latin.woff2').read_bytes():
            problems.append('the print in the built page is not lib/style/site/fonts/PhyPrint-Latin.woff2')
        if PRINT_LICENCE.read_text(encoding='utf-8').rstrip('\n') not in found.group(2):
            problems.append(f'the comment beside the print in the built page lacks {PRINT_LICENCE.name} in full')
        problems += [f'the comment beside the print in the built page does not say "{words}"' for words in PRINT_NOTE
                     if words not in ' '.join(found.group(2).split())]
        try:
            with HeadlessChrome(800, 600) as chrome:
                chrome.block('http://*', 'https://*')
                chrome.open(page)
                statuses = chrome.evaluate(PRINT_FACE_JS)
        except (ChromeError, PageError) as error:
            return problems + [f'the built page did not open: {error}']
        if 'loaded' not in statuses:
            problems.append(f'the built page does not load the print: its faces are {", ".join(statuses) or "none"}')
    return problems
