#!/usr/bin/env python3
"""Draw the fwiends to files, and check them.

    python3 tools/render.py portrait phy terry   out/portraits/<id>.png, 512 x 512 on paper
    python3 tools/render.py strip phy            out/strips/<id>.png: seated, standing, 45, 90, 135 and
                                                 180 degrees, happy and shy, on paper and on the dark sheet
    python3 tools/render.py close phy            out/scratch/close/<id>.png: seated and standing, large, to work from
    python3 tools/render.py sheets               the whole cast: gallery (light, dark), turnaround, feelings
    python3 tools/render.py pages                open the site's pages as a reader would, turn a friend, say hi, run
                                                 the wave, and report what goes wrong
    python3 tools/render.py site                 out/site/: the site's pages, whole, on both sheets and on a phone
    python3 tools/render.py signature            lib/style/site/signature.svg, phy for a page without the library
    python3 tools/render.py previews             preview.png and phy-preview.png, the link previews of index.html and phy.html
    python3 tools/render.py film goes_up         pieces/goes_up.html as out/films/goes_up.mp4 and goes_up_sheet.png; one whose
                                                 strangers come within 40 units is refused
    python3 tools/render.py gaps goes_up         that check alone, in every frame and without the pictures
    python3 tools/render.py crossing             pieces/ruled_sea/crossing.mp4 and its poster, the game on the page of all the pieces
    python3 tools/render.py --test               every check (tools/test.js, then the pages in Chrome)

portrait and strip take every friend with a spec when none is named, and --transparent leaves the paper out.
Chrome comes from $CHROME.
"""
import argparse
import io
import json
import subprocess
import sys
from functools import partial
from pathlib import Path
from urllib.parse import unquote

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cdp import ROOT, HeadlessChrome  # noqa: E402

OUT = ROOT / 'out'
WEBGL = ('--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist')  # For the ruled sea, on a machine without a graphics card.
CHARACTERS = ROOT / 'lib' / 'fwiends' / 'characters'


def specs(names=(), everyone=False):
    """The friends to draw: those named, or every one that has a spec (or `everyone`), in the cast's order."""
    if names:
        return list(names)
    script = f'globalThis.PhyFriends = {{ cast: {{ define: (c) => console.log(JSON.stringify(Object.keys(c.friends))) }} }}; require({json.dumps(str(CHARACTERS / "cast.js"))})'
    order = json.loads(subprocess.check_output(['node', '-e', script]))
    return [i for i in order if everyone or (CHARACTERS / i / f'{i}.js').is_file()]


class Stage:
    """tools/stage.html in one Chrome."""

    def __init__(self, ids, scale=1):
        self.ids, self.scale = ids, scale

    def __enter__(self):
        self.chrome = HeadlessChrome(1200, 800, self.scale).__enter__()
        self.chrome.send('Emulation.setDefaultBackgroundColorOverride', {'color': {'r': 0, 'g': 0, 'b': 0, 'a': 0}})
        self.open(dark=False)
        return self

    def __exit__(self, *exc):
        self.chrome.__exit__(*exc)

    def open(self, dark):
        self.chrome.media(prefers_color_scheme='dark' if dark else 'light')
        errors = self.chrome.visit('tools/stage.html', 'only=' + ','.join(self.ids))
        if errors:
            raise SystemExit('stage: ' + '\n'.join(errors))

    def shoot(self, call):
        width, height = self.chrome.evaluate(f'stage.{call}')
        self.chrome.set_viewport(width, height, self.scale)
        self.chrome.evaluate('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')
        return self.chrome.screenshot()


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    print(path.relative_to(ROOT))


def portraits(ids, transparent=False):
    with Stage(ids) as stage:
        for i in ids:
            save(OUT / 'portraits' / f'{i}.png', stage.shoot(f'portrait({json.dumps(i)}, 512, {json.dumps(not transparent)})'))


def strips(ids):
    from PIL import Image
    halves = {}
    with Stage(ids) as stage:
        for dark in (False, True):
            stage.open(dark)
            for i in ids:
                halves.setdefault(i, []).append(Image.open(io.BytesIO(stage.shoot(f'strip({json.dumps(i)})'))).convert('RGB'))
    for i, (light, night) in halves.items():
        both = Image.new('RGB', (light.width, light.height * 2))
        both.paste(light, (0, 0))
        both.paste(night, (0, light.height))
        data = io.BytesIO()
        both.save(data, 'PNG')
        save(OUT / 'strips' / f'{i}.png', data.getvalue())


def closeups(ids):
    with Stage(ids) as stage:
        for i in ids:
            save(OUT / 'scratch' / 'close' / f'{i}.png', stage.shoot(f'close({json.dumps(i)})'))


def sheets():
    ids = specs()
    with Stage(ids, scale=1.5) as stage:
        save(OUT / 'sheets' / 'gallery_light.png', stage.shoot(f'gallery({json.dumps(ids)})'))
        save(OUT / 'sheets' / 'turnaround.png', stage.shoot(f'table({json.dumps(ids)}, "turns")'))
        save(OUT / 'sheets' / 'feelings.png', stage.shoot(f'table({json.dumps(ids)}, "moods")'))
        stage.open(dark=True)
        save(OUT / 'sheets' / 'gallery_dark.png', stage.shoot(f'gallery({json.dumps(ids)})'))


# The site's pages, each with a friend on it to turn by hand and the live region that tells what a hi was. On the gallery
# nobody is turned by hand: there the friends are in a wave.
MODES = {'light': ((1440, 900), {}), 'dark': ((1440, 900), {'prefers_color_scheme': 'dark'}),
         'phone': ((390, 844), {}), 'reduced': ((1440, 900), {'prefers_reduced_motion': 'reduce'})}
CHECKS_JS = """(() => {
  const ROOT = '%s/';
  const missing = (link) => link.startsWith('#') ? link.length > 1 && !document.getElementById(link.slice(1)) : false;
  return {
    // What the site or the repository's main branch publishes is a file here too.
    local: [...document.querySelectorAll('[href], [src], [property="og:image"]')].map(e => e.getAttribute('href') || e.getAttribute('src') || e.content).filter(link => link && !link.startsWith('#'))
      .map(link => new URL(link, location).href.replace(/^https:\\/\\/(rareone0602\\.github\\.io\\/phy_friends|github\\.com\\/rareone0602\\/phy_friends\\/(tree|blob)\\/main)\\//, ROOT)).filter(link => link.startsWith(ROOT)).map(link => link.slice(ROOT.length)),
    lost: [...document.querySelectorAll('a[href^="#"]')].map(e => e.getAttribute('href')).filter(missing),
    broken: [...document.images].filter(image => image.complete && !image.naturalWidth).map(image => image.getAttribute('src')),
    absent: document.querySelector('.friends') ? PhyFriends.cast.order.filter(id => PhyFriends.cast.agreed(id, 'gallery') !== !!document.querySelector(`#${id} svg path`)) : [],
    wide: document.documentElement.scrollWidth - innerWidth,
  };
})()""" % ROOT.as_uri()


def set_mode(chrome, mode):
    size, media = MODES[mode]
    chrome.set_viewport(*size)
    chrome.media(**{'prefers_color_scheme': 'light', 'prefers_reduced_motion': 'no-preference', **media})


def wait(chrome, milliseconds):
    chrome.evaluate(f'new Promise(done => setTimeout(done, {milliseconds}))')


def handle(chrome, still, friend):
    """Turns a friend by hand, lets go of it and says hi. Returns what it did wrong."""
    shape = f"[...document.querySelectorAll('{friend} .pf-figure path')].map(path => path.getAttribute('d'))"
    leave = "document.documentElement.dispatchEvent(new PointerEvent('pointerleave'))"
    changed = lambda a, b: sum(x != y for x, y in zip(a, b)) / len(a)  # noqa: E731  A blink changes a few paths, a turn nearly all.
    x, y = chrome.evaluate(f"(() => {{ const e = document.querySelector('{friend}'); e.scrollIntoView({{ block: 'center' }}); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }})()")
    size = chrome.evaluate(f"document.querySelector('{friend}').getBoundingClientRect().height")
    for step in range(192):
        chrome.mouse('mouseMoved', x + 0.16 * size * (-1) ** (step // 4) * (step % 4 - 1.5), y - 0.15 * size, button='none')
        wait(chrome, 16)
        stroked = step % 16 == 15 and chrome.evaluate(f"document.querySelectorAll('{friend} .pf-figure path[stroke-width=\"6\"]').length")
        if stroked == 2:
            break
    chrome.evaluate(leave)
    wait(chrome, 2400)
    rest = chrome.evaluate(shape)
    chrome.mouse('mousePressed', x, y)
    for step in range(1, 8):
        chrome.mouse('mouseMoved', x + 12 * step, y + 5 * step)
    wait(chrome, 60)
    held = chrome.evaluate(shape)
    chrome.mouse('mouseReleased', x + 84, y + 35)
    chrome.evaluate(leave)
    wait(chrome, 3200)
    back = chrome.evaluate(shape)
    chrome.click(x, y)
    wait(chrome, 200)
    told = chrome.evaluate("document.querySelector('.announcer').textContent")
    problems = []
    if stroked != 2:
        problems.append('phy does not shut their eyes under a hand that strokes them')
    if not still and changed(rest, held) < 0.5:
        problems.append('a drag does not turn phy')
    if still and changed(rest, held) > 0.5:
        problems.append('a drag turns phy, though the reader asks for less motion')
    if changed(rest, back) > 0.2:
        problems.append('phy does not come back upright')
    if told != ('phy smiles.' if still else 'phy hops.'):
        problems.append(f'a hi is told as {told!r}')
    return problems


def wave(chrome, still):
    """Points at a friend on the gallery, clicks it and focuses another. Returns what the wave did wrong."""
    crest = "document.querySelector('[data-crest]')?.parentElement.id"
    raised = "document.querySelector('#jiaoyue svg').style.transform"
    told = "document.querySelector('.announcer').textContent"
    x, y = chrome.evaluate("(() => { const e = document.querySelector('#jiaoyue .rig'); e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()")
    wait(chrome, 200)  # Without a pointer the wave goes where the page is scrolled to.
    first = chrome.evaluate(crest)
    chrome.mouse('mouseMoved', x, y, button='none')
    wait(chrome, 2600)
    problems = []
    if still:
        if chrome.evaluate(crest) != first or first != 'phy' or chrome.evaluate(raised):
            problems.append('the wave moves, though the reader asks for less motion')
    elif chrome.evaluate(crest) != 'jiaoyue' or not chrome.evaluate(raised):
        problems.append(f'the wave is at {chrome.evaluate(crest)} when jiaoyue is pointed at')
    chrome.click(x, y)
    wait(chrome, 900)
    wanted = 'jiaoyue smiles.' if still else 'the wave goes round from jiaoyue.'
    if chrome.evaluate(told) != wanted:
        problems.append(f'a click is told as {chrome.evaluate(told)!r}')
    if not still:
        if chrome.evaluate(crest) == 'jiaoyue':
            problems.append('a click does not send the wave round')
        wait(chrome, 6000)
        if chrome.evaluate(crest) != 'jiaoyue':
            problems.append(f'the wave goes round and stops at {chrome.evaluate(crest)}')
        chrome.key('Tab', 'Tab')  # From the friend to its credit, and on to the next friend.
        chrome.key('Tab', 'Tab')
        wait(chrome, 1600)
        if chrome.evaluate(crest) != 'claude':
            problems.append(f'the wave is at {chrome.evaluate(crest)} when Claude has the focus')
    return problems


SHAPE = "[...document.querySelectorAll('%s path')].map(path => path.getAttribute('d')).join() + document.querySelector('%s svg').style.transform"  # The disc is turned whole.
POLES_JS = """(async () => {
  const { quat, dot } = PhyFriends.space, plate = document.querySelector('.plate'), views = Object.fromEntries([...document.querySelectorAll('.views button')].map((b) => [b.textContent, b])), wrong = [];
  if (!plate.turned) return wrong;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms)), box = plate.getBoundingClientRect(), middle = [box.x + box.width / 2, box.y + box.height / 2], between = (a, b) => Math.hypot(...quat.log(quat.mul(b, quat.back(a)))), by = 200 / Math.min(plate.clientWidth, 700);
  const send = (type, x, y, t) => plate.dispatchEvent(Object.assign(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true }), {})), whole = () => ![...plate.querySelectorAll('[transform], path')].some((e) => /NaN|Infinity/.test(e.getAttribute('transform') + e.getAttribute('d')));
  plate.setPointerCapture = () => {};
  for (const pole of ['overhead', 'underneath']) {
    views[pole].click(); await wait(1600);
    const up = pole === 'overhead' ? 1 : -1;
    for (const [dx, dy] of [[5, 0], [0, 5 * up], [4, 3], [-5, 0]]) { // Every way, right over the pole and on: each step turns it as far, about the same axis.
      send('pointerdown', ...middle);
      let was = plate.turned(), at = [...middle];
      for (let i = 0; i < 90; i++) {
        at = [at[0] + dx, at[1] + dy]; send('pointermove', ...at);
        const now = plate.turned(), far = between(was, now), axis = quat.log(quat.mul(now, quat.back(was)));
        if (Math.abs(far - 5 * by) > 0.01 || dot(axis, [-dy, dx, 0]) < 0.999 * far * 5) wrong.push(`a drag of ${dx}, ${dy} from ${pole} turns it ${far.toFixed(2)} degrees in place of ${(5 * by).toFixed(2)}`);
        was = now;
        if (i % 9 === 8) { await wait(20); if (!whole()) wrong.push(`it is not drawn after ${i} steps from ${pole}`); }
      }
      await wait(100); send('pointerup', ...at);
    }
  }
  return [...new Set(wrong)].slice(0, 4);
})()"""


def play(chrome, still):
    """Plays a piece on its own page and stops it, and drags one that is looked round over both of its poles. Returns what it did wrong."""
    shape = SHAPE.replace('%s', '.plate')
    press = "document.querySelector('.play').click()"
    chrome.evaluate('film.ready.then(() => 0)')
    was = chrome.evaluate(shape)
    chrome.evaluate(press)
    ran = []
    for _ in range(2):  # The disc looks the same after a whole turn.
        wait(chrome, 600)
        ran.append(chrome.evaluate(shape) != was)
    problems = [] if any(ran) else ['it does not run when it is asked to']
    chrome.evaluate(press)
    wait(chrome, 2800)  # A camera in the reader's hand comes to rest, and whoever was in the air has landed.
    was = chrome.evaluate(shape)
    wait(chrome, 400)
    if still and chrome.evaluate(shape) != was:
        problems.append('it does not stop when it is told to')
    return problems + chrome.evaluate(POLES_JS)


def browse(chrome, still):
    """Reads down the page of all the pieces, points at each and leaves it. Returns what they did wrong."""
    problems = []
    names = chrome.evaluate("[...document.querySelectorAll('[data-piece]')].map(sheet => sheet.dataset.piece)")
    for name in names:
        shape = SHAPE.replace('%s', f'[data-piece={name}]')
        x, y = chrome.evaluate(f"(() => {{ const e = document.querySelector('[data-piece={name}]'); e.scrollIntoView({{ block: 'center' }}); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }})()")
        wait(chrome, 900)
        rest = chrome.evaluate(shape)
        if not rest:
            problems.append(f'{name} is not drawn')
        chrome.mouse('mouseMoved', x, y, button='none')
        ran = False
        for _ in range(5):  # It may be standing at its end, for a second.
            wait(chrome, 300)
            ran = chrome.evaluate(shape) != rest
            if ran:
                break
        chrome.mouse('mouseMoved', 2, 2, button='none')
        wait(chrome, 100)
        left = chrome.evaluate(shape)
        wait(chrome, 300)
        if ran == still:
            problems.append(f'{name} runs, though the reader asks for less motion' if still else f'{name} does not run when it is pointed at')
        if chrome.evaluate(shape) != left:
            problems.append(f'{name} runs on when it is left')
    return problems


ASHORE_JS = """(() => {
  const { boats, captain } = voyage, order = PhyFriends.cast.order, middle = (e) => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.bottom]; };
  boats.forEach((b, i) => { b.met = 0; if (b !== captain) voyage.berth(b, captain.x + 14 * (i % 7 - 3), captain.z - 20 - 14 * Math.floor(i / 7)); });
  Object.assign(voyage, { mode: 'dawn', since: 6.3, lit: 20 });
  for (let i = 0; i < 600 && voyage.mode !== 'sheet'; i++) voyage.step(1 / 60);
  voyage.draw(1 / 60, 21);
  const rows = (places, { across }) => places.every(([x, y], n) => !n || (n % across ? x > places[n - 1][0] : y > places[n - across][1] && x < places[n - 1][0]));
  const named = [...document.querySelectorAll('#sheet li')], ids = (list) => list.join(' ') === order.join(' ');
  return {
    boats: ids(boats.slice().sort((a, b) => a.rule - b.rule).map(({ id }) => id)) && rows(order.map((id) => { const b = boats.find((b) => b.id === id); return voyage.project([b.x, 0, b.z]); }), voyage.last),
    names: ids(named.map((li) => li.querySelector('button').dataset.id)) && rows(named.map(middle), voyage.last) && named.every((li, n) => li.querySelector('b').textContent === PhyFriends.cast.friends[order[n]].name),
    rules: [...voyage.ownHands].every((hand, n) => hand === voyage.inks[order[n]].hand),
  };
})()"""


def ashore(chrome, still):
    """Takes the ruled sea to its last page, where everybody is in the order of the gallery. Returns whatever is not."""
    wait(chrome, 500)
    return [f'the {what} of the last page are not in the order of the cast' for what, right in chrome.evaluate(ASHORE_JS).items() if not right]


def turn(selector):
    return partial(handle, friend=selector)


PAGES = {'index.html': wave, 'phy.html': turn('.portrait'), 'style.html': turn('#built'), 'pieces/index.html': browse, 'pieces/ruled_sea.html': ashore,
         **{f'pieces/{page.name}': play for page in sorted((ROOT / 'pieces').glob('*.html')) if page.stem not in ('index', 'ruled_sea')}}


def check(page):
    """Opens a page from disk as a reader's browser does, light, dark, on a phone and with less motion, and returns what is
    wrong: errors, links that lead nowhere, a page wider than its window, a friend or a piece that does not answer."""
    problems = []
    with HeadlessChrome(1440, 900, reader=True, flags=WEBGL if page == 'pieces/ruled_sea.html' else ()) as chrome:
        for mode in MODES:
            set_mode(chrome, mode)
            found = chrome.visit(page)
            about = chrome.evaluate(CHECKS_JS)
            found += [f'{link} is not there' for link in sorted(set(about['local'])) if not (ROOT / unquote(link.split('#')[0].split('?')[0])).exists()]
            found += [f'{link} is not on the page' for link in about['lost']]
            found += [f'{image} does not load' for image in about['broken']]
            found += [f'{i} is drawn without consent, or not drawn' for i in about['absent']]
            if about['wide'] > 0:
                found.append(f"the page is {about['wide']} px wider than the window")
            found += PAGES[page](chrome, still=mode == 'reduced')
            chrome.evaluate("document.querySelectorAll('.friend button, .workings').forEach(button => button.click())")
            wait(chrome, 500)
            problems += [f'{page}, {mode}: {problem}' for problem in found + chrome.take_errors()]
    return problems


def pages():
    """What is wrong with the site's pages, each checked in a Chrome of its own, four at a time."""
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as pool:
        return [problem for problems in pool.map(check, PAGES) for problem in problems]


def site():
    """The pages, whole, as they stand at rest. A page taller than Chrome's largest picture is shot in lengths."""
    from PIL import Image
    shots = {'index_light': ('index.html', 'light'), 'index_dark': ('index.html', 'dark'), 'index_mobile': ('index.html', 'phone'),
             'phy_light': ('phy.html', 'light'), 'phy_dark': ('phy.html', 'dark'), 'phy_mobile': ('phy.html', 'phone'),
             'pieces_light': ('pieces/index.html', 'light'), 'pieces_dark': ('pieces/index.html', 'dark'), 'pieces_mobile': ('pieces/index.html', 'phone'),
             'style_light': ('style.html', 'light'), 'style_dark': ('style.html', 'dark'), 'style_mobile': ('style.html', 'phone')}
    # A mouse for the desktop, so that the notes are worded for one: headless Chrome has none.
    mouse = ('--blink-settings=availableHoverTypes=2,primaryHoverType=2,availablePointerTypes=4,primaryPointerType=4',)
    for flags, chosen in [(mouse, 'light dark'), ((), 'phone')]:
        with HeadlessChrome(1440, 900, reader=True, flags=flags) as chrome:
            for name, (page, mode) in shots.items():
                if mode not in chosen:
                    continue
                set_mode(chrome, mode)
                errors = chrome.visit(page)
                if errors:
                    raise SystemExit(f'{page}: ' + '\n'.join(errors))
                width, height = MODES[mode][0][0], chrome.evaluate('document.documentElement.scrollHeight')
                # What is drawn as it comes into view is drawn first, by reading down the page.
                chrome.evaluate('(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {'
                                ' scrollTo(0, y); await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); } })()')
                wait(chrome, 2000)
                whole, length = Image.new('RGB', (width, height)), 9600  # Whole rules of 32 px and of 30.
                for top in range(0, height, length):
                    chrome.set_viewport(width, min(length, height - top))
                    chrome.evaluate(f'scrollTo(0, {top})')
                    wait(chrome, 4000 if page == 'index.html' else 900)  # The whole gallery comes into view at once, and the wave runs to its middle.
                    whole.paste(Image.open(io.BytesIO(chrome.screenshot())).convert('RGB'), (0, top))
                data = io.BytesIO()
                whole.save(data, 'PNG')
                save(OUT / 'site' / f'{name}.png', data.getvalue())


def signature():
    """phy seated as phy.html's portrait holds them, a quarter of the box wider on each side and above it (pencil.css),
    with the pencil of either sheet."""
    with Stage(['phy']) as stage:
        svg = stage.chrome.evaluate("""(() => {
          const still = (id, dark) => PhyFriends.still('phy', {}, { id, dark, width: 393, view: [-196.5, -190.5, 393, 327.5] });
          const night = still('d', true).match(/<filter.*?<\\/filter>/)[0];
          return still('s', false).replace('<defs>', `<style>@media (prefers-color-scheme: dark) { [filter] { filter: url(#d); } }</style><defs>${night}`);
        })()""")
    save(ROOT / 'lib' / 'style' / 'site' / 'signature.svg', (svg + '\n').encode())


def previews():
    """The link previews, 1200 x 630. A palette of 224 colors halves the file, in which a color counts by the fifth root
    of its pixels, so that an eye keeps its own beside all that paper; dithering would smooth the grain away."""
    from PIL import Image
    ids = specs()
    with Stage(ids) as stage:
        for name, call in {'preview': f'preview({json.dumps(ids)})', 'phy-preview': 'signed()'}.items():
            picture = Image.open(io.BytesIO(stage.shoot(call))).convert('RGB')
            pixels = [color for count, color in picture.getcolors(picture.width * picture.height) for _ in range(round(count ** 0.2))]
            colors = Image.new('RGB', (len(pixels), 1))
            colors.putdata(pixels)
            data = io.BytesIO()
            picture.quantize(palette=colors.quantize(224, method=Image.Quantize.MEDIANCUT, kmeans=3), dither=Image.Dither.NONE).save(data, 'PNG', optimize=True)
            save(ROOT / f'{name}.png', data.getvalue())


# The least distance now between the outlines of two friends whose owners do not know each other, in head units, and who they
# are. Outlines are read off the drawing every 4 units and at every corner; what lies wider apart than `far` is only known to be at least that.
GAP = """(far) => {
  const { cast } = PhyFriends, apart = (a, b) => Math.hypot(Math.max(a.l - b.r, b.l - a.r, 0), Math.max(a.t - b.b, b.t - a.b, 0));
  const around = (all) => ({ l: Math.min(...all.map((p) => p.l)), r: Math.max(...all.map((p) => p.r)), t: Math.min(...all.map((p) => p.t)), b: Math.max(...all.map((p) => p.b)) });
  const seen = Object.entries(film.scene.actors).map(([name, group]) => ({ group, id: cast.friends[group.friend] ? group.friend : name })).filter(({ id }) => cast.friends[id]).map(({ group, id }) => {
    const { a: k, d: tall, e, f } = group.transform.baseVal.consolidate().matrix;
    const own = (path) => !path.hasAttribute('clip-path') && !path.hasAttribute('transform'); // Neither an edge of shade nor a part of what it holds.
    const parts = [...group.lastElementChild.children].filter(own).map((path) => {
      const box = path.getBBox(), half = path.getAttribute('stroke-width') / 2;
      return { path, half, k, tall, e, f, l: e + k * (box.x - half), r: e + k * (box.x + box.width + half), t: f + tall * (box.y - half), b: f + tall * (box.y + box.height + half) };
    });
    return { id, k, parts, ...around(parts) };
  });
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path'); // One loop at a time: finding a point takes as long as its path is.
  const points = (part) => part.points ||= part.path.getAttribute('d').split(/(?=M)/).flatMap((loop) => {
    probe.setAttribute('d', loop);
    const along = Array.from({ length: Math.ceil(probe.getTotalLength() / 4) + 1 }, (_, i) => probe.getPointAtLength(4 * i)).map(({ x, y }) => [x, y]);
    const corners = [...loop.matchAll(/[MLQA][^A-Za-z]*?(-?[\\d.]+)[ ,](-?[\\d.]+)(?=[A-Za-z]|$)/g)].map(([, x, y]) => [Number(x), Number(y)]);
    return [...along, ...corners].map(([x, y]) => [part.e + part.k * x, part.f + part.tall * y]);
  });
  let least = { gap: far, pair: null };
  seen.forEach((a, i) => seen.slice(i + 1).filter((b) => a.id !== b.id && !cast.know(a.id, b.id)).forEach((b) => {
    const k = Math.max(a.k, b.k); // The parts whose boxes lie nearest come first, so most of the others need no outline.
    if (apart(a, b) / k >= least.gap) return;
    const pairs = a.parts.flatMap((p) => b.parts.map((q) => [apart(p, q) / k, p, q])).filter(([gap]) => gap < least.gap).sort(([one], [other]) => one - other);
    for (const [box, p, q] of pairs) {
      if (box >= least.gap) break;
      for (const [x, y] of points(p)) for (const [u, v] of points(q)) {
        const gap = (Math.hypot(x - u, y - v) - p.half * p.k - q.half * q.k) / k;
        if (gap < least.gap) least = { gap, pair: `${a.id} and ${b.id}` };
      }
    }
  }));
  return least;
}"""
ROOM = 40  # Head units of paper that strangers keep between them (FWIENDS.md).


def shoot_film(page, part, workers, pictures=True):
    """Every `workers`-th frame of a film from `part` on, in a Chrome of its own: its pictures, and the gap between strangers."""
    with HeadlessChrome(1280, 720) as chrome:
        errors = chrome.visit(page, 'film')
        if errors:
            return {}, {}, None, errors
        about = chrome.evaluate('film.ready.then(() => ({ n: Math.round(film.duration * film.fps), fps: film.fps, size: film.size, keys: film.keys, part: film.part || "beat", scene: Boolean(film.scene) }))')
        chrome.set_viewport(*about['size'])
        shots, gaps = {}, {}
        for i in range(part, about['n'], workers):
            chrome.evaluate(f'film.seek({i / about["fps"]})')
            if about['scene']:
                gaps[i] = chrome.evaluate(f'({GAP})(200)')
            if pictures:
                chrome.evaluate('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')
                shots[i] = chrome.screenshot()
        return shots, gaps, about, chrome.take_errors()


def in_parts(page, workers=4, pictures=True):
    """Goes through a film in several Chromes at once, and stops at what the page reports."""
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(workers) as pool:
        parts = list(pool.map(shoot_film, [page] * workers, range(workers), [workers] * workers, [pictures] * workers))
    errors = sorted({e for *_, found in parts for e in found})
    if errors:
        raise SystemExit(f'{page}: ' + '\n'.join(errors[:8]))
    return parts


def strangers(page, parts):
    """Prints the least room that the strangers of a film keep, and each stretch in which it is too little. Returns whether it never is."""
    about, gaps = parts[0][2], {i: gap for _, found, _, _ in parts for i, gap in found.items()}
    if not about['scene']:
        print(f'{page}: its film offers no scene, so the room between strangers was not measured')
        return True
    if len(gaps) != about['n']:
        raise SystemExit(f'{page}: only {len(gaps)} of {about["n"]} frames were measured')
    at = min(gaps, key=lambda i: gaps[i]['gap'])
    print(f'{page}: strangers keep {gaps[at]["gap"]:.1f} units or more in all {len(gaps)} frames' + (f' ({gaps[at]["pair"]}, {at / about["fps"]:.2f} s)' if gaps[at]['pair'] else ''))
    runs = []
    for i in sorted(i for i in gaps if gaps[i]['gap'] < ROOM):
        if runs and runs[-1][-1] == i - 1 and gaps[i]['pair'] == gaps[i - 1]['pair']:
            runs[-1].append(i)
        else:
            runs.append([i])
    for run in runs:
        print(f'  under {ROOM}: {gaps[run[0]]["pair"]}, {run[0] / about["fps"]:.2f} to {run[-1] / about["fps"]:.2f} s, {min(gaps[i]["gap"] for i in run):.1f} at the least')
    return not runs


def film(name, workers=4):
    """Shoots a piece whose page offers `film` = { duration, fps, size, keys, part, ready, seek(t), scene }, and a sheet of its key frames.
    `keys` are [seconds, label] and `part` is what a label counts, "beat" unless given. One that offers its `scene` is refused
    if its strangers come too close."""
    from PIL import Image, ImageDraw, ImageFont

    page, films = f'pieces/{name}.html', OUT / 'films'
    parts = in_parts(page, workers)
    if not strangers(page, parts):
        raise SystemExit(f'{page}: strangers keep {ROOM} units of paper between them (FWIENDS.md), so nothing was written')
    about, shots = parts[0][2], {i: data for part, *_ in parts for i, data in part.items()}
    films.mkdir(parents=True, exist_ok=True)
    encode = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', str(about['fps']), '-i', '-',
                               '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
                               '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-movflags', '+faststart', str(films / f'{name}.mp4')], stdin=subprocess.PIPE)
    for i in range(about['n']):
        encode.stdin.write(shots[i])
    encode.stdin.close()
    if encode.wait():
        raise SystemExit('ffmpeg failed')
    print((films / f'{name}.mp4').relative_to(ROOT))
    width, height, columns, foot = 640, round(640 * about['size'][1] / about['size'][0]), 4, 34
    sheet = Image.new('RGB', (width * columns, (height + foot) * -(-len(about['keys']) // columns)), '#fbf9f3')
    pen, face = ImageDraw.Draw(sheet), ImageFont.load_default(20)
    for k, (t, label) in enumerate(about['keys']):
        x, y = k % columns * width, k // columns * (height + foot)
        sheet.paste(Image.open(io.BytesIO(shots[min(about['n'] - 1, round(t * about['fps']))])).convert('RGB').resize((width, height), Image.LANCZOS), (x, y))
        pen.text((x + 12, y + height + 4), f'{t:.2f} s   {about["part"]} {label}', fill='#4a4550', font=face)
    data = io.BytesIO()
    sheet.save(data, 'PNG')
    save(films / f'{name}_sheet.png', data.getvalue())


CROSSING = [[(0.3, 4.6), (9.5, 13.0), (55.6, 60.4)], [(102.6, 108.6)]]  # Seconds of the voyage: the page goes to sea, the weather, some of the lights, and all of them.
SIZE, STILL = (1264, 416), (55.6, 2.9)  # Of the picture on pieces/index.html; and its poster, as a passage and the seconds into it.


def sail(passages, fps=24):
    """The frames of some passages of the ruled sea, which sails itself, so whatever comes before them has to be sailed as well."""
    with HeadlessChrome(*SIZE, flags=WEBGL) as chrome:
        errors = chrome.visit('pieces/ruled_sea.html', 'film')
        if errors:
            raise SystemExit('\n'.join(errors))
        chrome.evaluate("film.ready.then(() => { document.head.append(Object.assign(document.createElement('style'), { textContent: '#corner, #said { display: none; }' })); film.voyage.cast(); film.voyage.drive = true; })")
        shots = {}
        for start, end in passages:
            for i in range(round((end - start) * fps)):
                chrome.evaluate(f'film.seek({start + i / fps}) && 0')
                shots.setdefault(start, []).append(chrome.screenshot())
        return shots


def crossing(fps=24, fade=0.5):
    """pieces/ruled_sea/crossing.mp4 and its poster: passages of a voyage, each faded into the next."""
    import tempfile
    from concurrent.futures import ProcessPoolExecutor
    from PIL import Image
    with ProcessPoolExecutor(len(CROSSING)) as pool:
        shots = {start: frames for found in pool.map(sail, CROSSING) for start, frames in found.items()}
    out = ROOT / 'pieces' / 'ruled_sea'
    start, after = STILL
    Image.open(io.BytesIO(shots[start][round(after * fps)])).convert('RGB').save(out / 'crossing.jpg', quality=86, optimize=True, progressive=True)
    with tempfile.TemporaryDirectory() as work:
        inputs, chain, last, long = [], [], '0:v', 0
        for n, frames in enumerate(shots.values()):
            for i, frame in enumerate(frames):
                Path(work, f'{n}_{i:04}.png').write_bytes(frame)
            inputs += ['-framerate', str(fps), '-i', f'{work}/{n}_%04d.png']
            if n:
                chain.append(f'[{last}][{n}:v]xfade=transition=fade:duration={fade}:offset={long - fade:.3f}[x{n}]')
                last, long = f'x{n}', long - fade
            long += len(frames) / fps
        chain.append(f'[{last}]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[out]')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(chain), '-map', '[out]', '-c:v', 'libx264', '-crf', '30', '-preset', 'slow',
                        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', str(out / 'crossing.mp4')], check=True)
    for name in ('crossing.jpg', 'crossing.mp4'):
        print(f'{(out / name).relative_to(ROOT)}  {(out / name).stat().st_size // 1024} KB')


def test():
    script, ids = str(ROOT / 'tools' / 'test.js'), specs(everyone=True)
    failed, checks = 0, 0
    for run in [subprocess.Popen(['node', script, *ids[k::8]], stdout=subprocess.PIPE, text=True) for k in range(8)]:
        said = run.communicate()[0]
        checks += int(said.split()[0]) if not run.returncode else 0
        failed |= run.returncode
        if run.returncode:
            print(said, end='')
    if not failed:
        print(f'{checks} checks passed for {len(ids)} friends')
    problems = pages()
    print('\n'.join(problems) or f"{', '.join(PAGES)}: 0 errors in {', '.join(MODES)}")
    failed = failed or bool(problems)
    return int(bool(failed))


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('command', nargs='?', choices=['portrait', 'strip', 'close', 'sheets', 'pages', 'site', 'signature', 'previews', 'film', 'gaps', 'crossing'])
    parser.add_argument('ids', nargs='*')
    parser.add_argument('--transparent', action='store_true')
    parser.add_argument('--test', action='store_true')
    args = parser.parse_args()
    if args.test:
        return test()
    if args.command == 'portrait':
        portraits(specs(args.ids), args.transparent)
    elif args.command == 'strip':
        strips(specs(args.ids))
    elif args.command == 'close':
        closeups(specs(args.ids))
    elif args.command == 'sheets':
        sheets()
    elif args.command == 'site':
        site()
    elif args.command == 'signature':
        signature()
    elif args.command == 'previews':
        previews()
    elif args.command == 'pages':
        problems = pages()
        print('\n'.join(problems) or '0 errors')
        return int(bool(problems))
    elif args.command == 'film':
        for name in args.ids:
            film(name)
    elif args.command == 'gaps':
        return int(not all([strangers(page, in_parts(page, pictures=False)) for page in (f'pieces/{name}.html' for name in args.ids)]))
    elif args.command == 'crossing':
        crossing()
    else:
        parser.print_help()
    return 0


if __name__ == '__main__':
    sys.exit(main())
