#!/usr/bin/env python3
"""Draw the fwiends to files, and check them.

    python3 tools/render.py portrait phy terry   out/portraits/<id>.png, 512 x 512 on paper
    python3 tools/render.py strip phy            out/strips/<id>.png: seated, standing, 45, 90, 135 and
                                                 180 degrees, happy and shy, on paper and on the dark sheet
    python3 tools/render.py close phy            out/scratch/close/<id>.png: seated and standing, large, to work from
    python3 tools/render.py sheets               the whole cast: gallery (light, dark), turnaround, feelings
    python3 tools/render.py pages                open the site's pages as a reader would, turn a friend, say hi, sail to
                                                 the last page, play the films, and report what goes wrong
    python3 tools/render.py site                 out/site/: the site's pages, whole, on both sheets and on a phone
    python3 tools/render.py signature            lib/style/site/signature.svg, phy for a page without the library
    python3 tools/render.py previews             the link previews: preview.png, phy-preview.png, and fwiends/<name>.png for each friend
    python3 tools/render.py film goes_up         films/goes_up.mp4 and its poster, from pieces/goes_up.js, and out/films/goes_up_sheet.png; one
                                                 whose strangers come within 40 units is refused
    python3 tools/render.py gaps goes_up         that check alone, in every frame and without the pictures
    python3 tools/render.py bundle               bundle.js, every script of the pages in one file, and from cast.js the names in index.html
                                                 and fwiends/<name>.html, the address by which a friend is sent to somebody
    python3 tools/render.py posters              posters/: everybody at rest on the sheet, for the moment before they are drawn live
    python3 tools/render.py --test               every check (tools/test.js, then the pages in Chrome)

portrait and strip take every friend with a spec when none is named, and --transparent leaves the paper out.
Chrome comes from $CHROME.
"""
import argparse
import io
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cdp import ROOT, HeadlessChrome  # noqa: E402

OUT = ROOT / 'out'
WEBGL = ('--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist')  # For the ruled sea, on a machine without a graphics card.
CHARACTERS = ROOT / 'lib' / 'fwiends' / 'characters'
SITE = 'https://rareone0602.github.io/phy_friends/'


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


# The site's pages, light, dark, on a phone and for a reader who asks for less motion.
MODES = {'light': ((1440, 900), {}), 'dark': ((1440, 900), {'prefers_color_scheme': 'dark'}),
         'phone': ((390, 844), {}), 'reduced': ((1440, 900), {'prefers_reduced_motion': 'reduce'})}
CHECKS_JS = """(() => {
  const ROOT = '%s/';
  const missing = (link) => link.length > 1 && !document.getElementById(link.slice(1)) && !(window.Sheet && (link.startsWith('#sea') || link === '#run' || PhyFriends.cast.order.includes(link.slice(1)))); // The sheet goes by the address (pieces/sheet.js).
  return {
    // What the site or the repository's main branch publishes is a file here too.
    local: [...document.querySelectorAll('[href], [src], [property="og:image"]')].map(e => e.getAttribute('href') || e.getAttribute('src') || e.content).filter(link => link && !link.startsWith('#'))
      .map(link => new URL(link, location).href.replace(/^https:\\/\\/(rareone0602\\.github\\.io\\/phy_friends|github\\.com\\/rareone0602\\/phy_friends\\/(tree|blob)\\/main)\\//, ROOT)).filter(link => link.startsWith(ROOT)).map(link => link.slice(ROOT.length)),
    lost: [...document.querySelectorAll('a[href^="#"]')].map(e => e.getAttribute('href')).filter(missing),
    broken: [...document.images].filter(image => image.complete && !image.naturalWidth).map(image => image.getAttribute('src')),
    absent: document.querySelector('.friends') && [...document.querySelectorAll('.friend')].map(e => e.dataset.id).join() !== PhyFriends.cast.order.filter(id => PhyFriends.cast.agreed(id, 'gallery')).join() ? ['the sheet does not hold the cast in its order'] : [],
    wide: document.documentElement.scrollWidth - innerWidth,
  };
})()""" % ROOT.as_uri()


def set_mode(chrome, mode):
    size, media = MODES[mode]
    chrome.set_viewport(*size)
    chrome.media(**{'prefers_color_scheme': 'light', 'prefers_reduced_motion': 'no-preference', **media})


def wait(chrome, milliseconds):
    chrome.evaluate(f'new Promise(done => setTimeout(done, {milliseconds}))')


def handle(chrome, still, friend, keeps=0):
    """Strokes phy, turns them by hand, lets go, which they answer after `keeps` milliseconds, and says hi. Returns what they did wrong."""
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
    wait(chrome, keeps)
    for _ in range(20):  # The harder the flick, the longer they spin.
        wait(chrome, 500)
        back = chrome.evaluate(shape)
        if changed(rest, back) <= 0.2:
            break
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


POLES_JS = """(async () => {
  const { quat, dot } = PhyFriends.space, { friend } = Sheet.shown, rig = document.querySelector('.near .rig'), box = rig.getBoundingClientRect(), middle = [box.x + box.width / 2, box.y + box.height / 2], wrong = [];
  const between = (a, b) => Math.hypot(...quat.log(quat.mul(b, quat.back(a)))), rest = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  const send = (type, x, y) => rig.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, buttons: 1, bubbles: true })), whole = () => ![...rig.querySelectorAll('path')].some((e) => /NaN|Infinity/.test(e.getAttribute('d')));
  rig.setPointerCapture = () => {};
  for (const pole of [90, -90, 180]) for (const [dx, dy] of [[5, 0], [0, 5], [4, -3]]) { // Every way, right over a pole and on: each step turns it as far, about the same axis.
    send('pointerdown', ...middle); send('pointermove', middle[0] + 8, middle[1]); friend.q = quat.from({ pitch: pole }); let was = friend.q, at = [middle[0] + 8, middle[1]];
    for (let i = 0; i < 90; i++) {
      at = [at[0] + dx, at[1] + dy]; send('pointermove', ...at);
      const far = between(was, friend.q), axis = quat.log(quat.mul(friend.q, quat.back(was)));
      if (Math.abs(far - 4.5) > 0.01 || Math.abs(dot(axis, [-dy, dx, 0])) < 0.999 * far * 5) wrong.push(`a drag of ${dx}, ${dy} from a pitch of ${pole} turns it ${far.toFixed(2)} degrees in place of 4.50`);
      was = friend.q;
      if (i % 30 === 29) { await rest(); if (!whole()) wrong.push(`it is not drawn after ${i} steps from a pitch of ${pole}`); }
    }
    send('pointerup', ...at);
  }
  friend.q = [1, 0, 0, 0]; friend.spin = [0, 0, 0];
  return [...new Set(wrong)].slice(0, 4);
})()"""
# Goes to a neighbour, who comes running as phy runs off; to the next two before that one has come, and back and away in the middle of a run.
PASS_JS = """(async () => {
  const still = %s, near = document.querySelector('.near'), wrong = [], pause = (ms) => new Promise((done) => setTimeout(done, ms)), press = (which) => near.querySelector(`.beside a:${which}-child`).click();
  const rigs = () => [...near.querySelectorAll('.rig')], settled = async (id) => { for (let n = 0; n < 160 && (rigs().length > 1 || near.classList.contains('passing') || Sheet.shown?.f.id !== id); n++) await pause(50); return `${rigs().length} ${Sheet.shown?.f.id} ${near.querySelector('h2').textContent} ${getComputedStyle(rigs()[0]).transform}`; };
  const before = rigs()[0].getBoundingClientRect(), { took } = Sheet.shown.friend; press('last');
  let ran = 0; const from = performance.now();
  while (performance.now() - from < 700) { await pause(50); if (rigs().length === 2 && rigs().every((rig) => rig.querySelector('.pf-figure').getBoundingClientRect().width > 20) && Sheet.shown.friend.pose.fours) ran++; }
  if (still ? ran : !ran && took < 14) wrong.push(still ? 'somebody runs, though the reader asks for less motion' : 'nobody runs to where phy was');
  let got = await settled('fruit'); if (got !== '1 fruit Fruit none') wrong.push(`phy does not make way for the neighbour: ${got}`);
  const after = rigs()[0].getBoundingClientRect(); if (Math.abs(after.x - before.x) + Math.abs(after.y - before.y) > 1) wrong.push('the neighbour does not come to the same seat');
  const light = Sheet.shown.friend.took < 14; press('last'); await pause(200);
  if (!still && light && !near.classList.contains('passing')) wrong.push('nobody runs for a reader who goes on as soon as somebody has come');
  press('last'); got = await settled('terry'); if (got !== '1 terry Terry none') wrong.push(`a reader who goes on in the middle of a run ends up elsewhere: ${got}`);
  press('first'); await pause(1500); press('first'); await settled('fruit');
  return wrong;
})()"""
FRAMES_JS = "(async () => { let n = 0; const ask = requestAnimationFrame; window.requestAnimationFrame = (f) => { n++; return ask(f); }; await new Promise((done) => setTimeout(done, %d)); window.requestAnimationFrame = ask; return n; })()"


def sheet(chrome, still):
    """Reads the sheet: everybody comes alive and then costs nothing, a rule rings, phy comes up close and goes back. Returns what went wrong."""
    problems = []
    chrome.evaluate("Sheet.begun.then(async () => { for (let n = 0; n < 150 && (Sheet.busy || Sheet.strings.size); n++) await new Promise((done) => setTimeout(done, 100)); })")
    blank = chrome.evaluate("Sheet.crowd.filter(({ canvas }) => !canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some((v) => v)).map(({ id }) => id)")
    problems += [f'{i} is not drawn' for i in blank]
    wait(chrome, 9500)  # For nine seconds after the reader's last move somebody may still blink.
    if frames := chrome.evaluate(FRAMES_JS % 1200):
        problems.append(f'{frames} frames are asked for in 1.2 s, though the sheet is left alone')
    rang = chrome.evaluate("(async () => { Sheet.pluck(Sheet.size.first, 300, 1); const n = Sheet.strings.size; await new Promise((done) => setTimeout(done, 2600)); return [n, Sheet.strings.size]; })()")
    if rang != ([0, 0] if still else [1, 0]):
        problems.append(f'a rule that is plucked rings {rang[0]} strings, and {rang[1]} after it has died away')
    small = chrome.evaluate("innerWidth > 720 ? [] : [...document.querySelectorAll('.rig, .owner, nav a, .claim a, .boat')].filter((e) => e.offsetParent).map((e) => [e, e.getBoundingClientRect(), ...['width', 'height'].map((side) => parseFloat(getComputedStyle(e, '::after')[side]) || 0)]).filter(([, b, w, h]) => Math.max(b.width, w) < 44 || Math.max(b.height, h) < 44).map(([e, b]) => `${e.className || e.textContent} (${Math.round(b.width)} x ${Math.round(b.height)})`)")
    problems += [f'{what} is less than 44 px to the finger' for what in sorted(set(small))]
    chrome.click(*chrome.evaluate("(() => { const e = document.querySelector('[data-id=phy] .rig'); e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height * 0.6]; })()"))
    wait(chrome, 1800)
    if chrome.evaluate("[location.hash, document.querySelector('.near').hidden, document.querySelector('.near .sticker').hidden].join()") != '#phy,false,false':
        return [*problems, 'phy does not come up close']
    problems += handle(chrome, still, '.near .rig', 2500)
    if not still:
        problems += chrome.evaluate(POLES_JS)
    chrome.evaluate("document.querySelector('.near .how').click()")
    wait(chrome, 300)
    if not chrome.evaluate("document.querySelectorAll('.near .pf-construction *').length"):
        problems.append('the workings are not shown')
    wide, tall = chrome.evaluate('[innerWidth, innerHeight]')
    chrome.set_viewport(tall, wide)  # The reader turns the phone, and goes on to a neighbour.
    wait(chrome, 300)
    problems += chrome.evaluate(PASS_JS % json.dumps(still))
    if chrome.evaluate("[location.hash, document.querySelectorAll('.near .rig').length, Sheet.shown?.f.id].join()") != '#fruit,1,fruit':
        problems.append('phy does not make way for the neighbour')
    if out := chrome.evaluate("[...document.querySelectorAll('.near :is(a, button)')].filter((e) => e.offsetParent).filter((e) => { const b = e.getBoundingClientRect(); return !e.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)); }).map((e) => e.textContent)"):
        problems.append(f"{', '.join(out)} cannot be reached up close")
    chrome.set_viewport(wide, tall)
    wait(chrome, 300)
    chrome.evaluate("document.querySelector('.near .beside a:last-child').click()")
    wait(chrome, 300)  # In the middle of a run.
    chrome.key('Escape', 'Escape')
    wait(chrome, 1800)
    if chrome.evaluate("[location.hash, document.querySelector('.near').hidden, Sheet.now.at, document.querySelectorAll('.near .rig').length, document.querySelectorAll('.near svg').length, Sheet.crowd.filter((f) => f.canvas.style.visibility).length].join()") != ',true,sheet,1,0,0':
        problems.append('Escape does not lead back to the sheet')
    return problems + herd(chrome, still)


# How many of them are seen to run, and how many are seen to be elsewhere in their bound a little later.
HERD_JS = """(async () => {
  const pause = (ms) => new Promise((done) => setTimeout(done, ms));
  for (let n = 0; n < 400 && !(Sheet.herd?.off !== null && Sheet.herd?.clock > Sheet.herd?.off + 1.2); n++) await pause(50);
  const { herd } = Sheet; if (!herd) return ['nobody'];
  const looks = () => herd.runners.map(({ i }) => { const { unit, places } = herd.form, [x, y] = places[i], { dots, pen } = herd, [l, t, w, h] = [x - 120 * unit, y - 250 * unit, 240 * unit, 240 * unit].map((v) => Math.round(v * dots)); return pen.getImageData(l, t, w, h).data; });
  const one = looks(); await pause(230); const other = looks(), seen = one.filter((data) => data.filter((v, i) => i % 4 === 3 && v > 200).length > data.length / 16).length;
  return [herd.runners.length, seen, one.filter((data, i) => data.some((v, k) => v !== other[i][k])).length, herd.form.places.filter(([x, y]) => x > 0 && x < innerWidth && y > 0 && y < innerHeight).length];
})()"""


def herd(chrome, still):
    """Presses the title, which has everybody run at once, and calls them back. Returns what went wrong."""
    problems = []
    chrome.evaluate("scrollTo(0, 0)")
    chrome.click(*chrome.evaluate("(() => { const b = document.querySelector('h1 a').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()"))
    many = len(json.loads(chrome.evaluate("JSON.stringify(Sheet.crowd.map(({ id }) => id))")))
    if (ran := chrome.evaluate(HERD_JS)) != [many, many, 0 if still else many, many]:
        problems.append(f'of {many} friends, those who run, are seen, move and are in the window as everybody runs are {ran}')
    chrome.key('Escape', 'Escape')
    chrome.evaluate("(async () => { for (let n = 0; n < 120 && Sheet.now.at !== 'sheet'; n++) await new Promise((done) => setTimeout(done, 50)); })()")
    if left := chrome.evaluate("[location.hash, Sheet.now.at, document.querySelectorAll('.herd, .runners').length, document.documentElement.className, document.querySelector('.sheet').style.cssText, document.activeElement.getAttribute('href')].join()") not in (f',sheet,0,{name},,#run' for name in ('live', '')):
        problems.append(f'everybody runs, and does not come home: {left}')
    return problems


def crowded():
    """What is wrong as everybody runs on a phone, drawn by workers, as the site has it: a page that a reader opens from disk has none."""
    with HeadlessChrome(390, 844) as chrome:
        chrome.open('index.html')
        chrome.evaluate('Sheet.begun.then(() => 0)')
        problems = [] if chrome.evaluate('(() => { const painter = new PhyFriends.Painter(), n = painter.hands.length; painter.leave(); return n; })()') else ['nobody is drawn away from the page']
        return [f'index.html, everybody on the run: {problem}' for problem in problems + herd(chrome, False) + chrome.take_errors()]


VOYAGE_JS = """(async () => {
  const { voyage } = film, { across } = Sheet.size, wrong = new Set(), at = (b) => voyage.project([b.x, b.y, b.z]), modes = [];
  const ordered = () => { const p = voyage.boats.map(at); return p.every(([x, y], n) => (n % across === 0 || x > p[n - 1][0]) && (n < across || y > p[n - across][1])); };
  if (voyage.boats.map(({ id }) => id).join() !== PhyFriends.cast.order.join()) wrong.add('the fleet is not the cast in its order');
  voyage.sea.ripples.step = () => {}; // They change nothing but the look of the water, and take a machine without a graphics card half a minute.
  for (let i = 0; i < 260 * 60 && voyage.mode !== 'sheet'; i++) { // Whoever was met last has ten seconds of the crest to come up to their place.
    Sheet.helm.step(1 / 60); voyage.camera(1 / 60);
    if (voyage.mode !== modes.at(-1)) modes.push(voyage.mode);
    if (i % 15 === 0 && ((voyage.mode === 'crest' && voyage.since > 10.5) || voyage.mode === 'dawn') && !ordered()) wrong.add(`somebody is out of the order of the cast ${voyage.since.toFixed(1)} s into the ${voyage.mode}`);
  }
  if (modes.join() !== 'push,sea,crest,dawn,sheet') wrong.add(`the voyage goes ${modes.join()}`);
  if (voyage.met !== undefined && voyage.boats.some((b) => b.met === null)) wrong.add('somebody is not met');
  await new Promise((done) => setTimeout(done, 1500));
  if (Sheet.now.at !== 'sheet' || !document.querySelector('.voyage').hidden) wrong.add('the voyage does not end on the sheet');
  if (document.querySelectorAll('.friend.met .own').length !== 21) wrong.add('not everybody has a rule of their own at the end');
  return [...wrong].slice(0, 6);
})()"""


def voyage(chrome, still):
    """Sails from the sheet to the sheet, with nobody at the helm. Everybody floats, glides and lands in the order of the cast. Returns whatever is not so."""
    chrome.evaluate("Sheet.begun.then(() => { location.hash = 'sea=howdi'; })")
    chrome.evaluate("(async () => { while (!globalThis.film) await new Promise((done) => setTimeout(done, 50)); })()")
    return chrome.evaluate(VOYAGE_JS)


def card(chrome, still):
    """phy's page: phy, and the disc, which a button spins, or turns by one drawing for whoever asks for less motion."""
    problems = handle(chrome, still, '.portrait', 1500)
    chrome.evaluate("document.querySelector('.disc').scrollIntoView({ block: 'center' })")
    wait(chrome, 700)
    was = chrome.evaluate("document.querySelector('.disc')?.getAttribute('aria-valuetext')")
    chrome.evaluate("document.querySelector('.spin').click()")
    wait(chrome, 450)
    if not was or chrome.evaluate("document.querySelector('.disc').getAttribute('aria-valuetext')") == was:
        problems.append('the disc does not turn')
    return problems


def screen(chrome, still):
    """The films: nothing of them is loaded until one is played, and one plays at a time."""
    state = "[...document.querySelectorAll('video')].map((film) => [film.preload, film.readyState > 0, film.paused].join())"
    problems = [] if chrome.evaluate(state) == ['none,false,true'] * 2 else ['a film is loaded before it is asked for']
    for n, wanted in enumerate(([False, True], [True, False])):
        chrome.click(*chrome.evaluate(f"(() => {{ const e = document.querySelectorAll('.film video')[{n}]; e.scrollIntoView({{ block: 'center' }}); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 3]; }})()"))
        wait(chrome, 900)
        if [film.endswith('true') for film in chrome.evaluate(state)] != wanted or not chrome.evaluate(f"document.querySelectorAll('video')[{n}].currentTime"):
            problems.append(f'film {n + 1} does not play alone when it is asked to')
    return problems


def guide(chrome, still):
    """The style guide: phy beside the title, and every still drawn as it comes near, as a picture and not as shapes of the page."""
    problems = handle(chrome, still, '.portrait')
    chrome.evaluate("(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((done) => setTimeout(done, 40)); } })()")
    wait(chrome, 400)
    if bare := chrome.evaluate("[...document.querySelectorAll('[data-still], [data-scene]')].filter((box) => !box.querySelector(':scope > img')?.naturalWidth).length"):
        problems.append(f'{bare} stills are not drawn')
    if (paths := chrome.evaluate("document.querySelectorAll('svg path').length")) > 600:
        problems.append(f'{paths} paths are on the page')
    return problems


PAGES = {'index.html': sheet, 'index.html?film': voyage, 'phy.html': card, 'films.html': screen, 'style.html': guide}


def moved():
    """Whether every old address (pieces/*.html) leads on to a page that opens."""
    problems = []
    with HeadlessChrome(1440, 900, reader=True) as chrome:
        for stub in sorted((ROOT / 'pieces').glob('*.html')):
            to = re.search(r"location\.replace\('\.\./([^']*)'\)", stub.read_text()).group(1)
            chrome.visit(f'pieces/{stub.name}')
            wait(chrome, 400)
            if not chrome.evaluate(f"location.href.endsWith({json.dumps('/' + to)}) && document.title !== 'moved'"):
                problems.append(f"pieces/{stub.name} leads to {chrome.evaluate('location.href')}")
    return problems


def sent(stubs):
    """Whether the address by which a friend is sent (fwiends/*.html) leads to that friend up close, whose own address it is there."""
    problems = []
    with HeadlessChrome(1440, 900, reader=True) as chrome:
        chrome.media(prefers_reduced_motion='reduce')
        for name in stubs:
            chrome.visit(f'fwiends/{name}.html')
            got = chrome.evaluate("""(async () => { for (let n = 0; n < 300 && !document.querySelector('.near.there'); n++) await new Promise((done) => setTimeout(done, 60));
              return [document.querySelector('.near.there h2')?.textContent.toLowerCase(), document.querySelector('link[rel=canonical]')?.href, document.querySelector('.near .link')?.href]; })()""")
            if got != [name, *[f'{SITE}fwiends/{name}'] * 2]:
                problems.append(f'fwiends/{name}.html leads to {got}')
            problems += [f'fwiends/{name}.html: {error}' for error in chrome.take_errors()]
    return problems


def check(page, mode):
    """Opens a page from disk as a reader's browser does, light, dark, on a phone or with less motion, and returns what is
    wrong: errors, links that lead nowhere, a page wider than its window, somebody or something on it that does not answer."""
    path, _, query = page.partition('?')
    with HeadlessChrome(1440, 900, reader=True, flags=WEBGL if query else ()) as chrome:
        set_mode(chrome, mode)
        found = chrome.visit(path, query)
        about = chrome.evaluate(CHECKS_JS)
        there = lambda link: any((ROOT / (unquote(link.split('#')[0].split('?')[0]) + end)).exists() for end in ('', '.html'))  # GitHub Pages serves a page without its .html too.
        found += [f'{link} is not there' for link in sorted(set(about['local'])) if not there(link)]
        found += [f'{link} is not on the page' for link in about['lost']]
        found += [f'{image} does not load' for image in about['broken']]
        found += about['absent']
        if about['wide'] > 0:
            found.append(f"the page is {about['wide']} px wider than the window")
        found += PAGES[page](chrome, still=mode == 'reduced')
        return [f'{page}, {mode}: {problem}' for problem in found + chrome.take_errors()]


def pages():
    """What is wrong with the site's pages, each checked in a Chrome of its own, four at a time."""
    from concurrent.futures import ProcessPoolExecutor
    stubs = sorted(path.stem for path in (ROOT / 'fwiends').glob('*.html'))
    with ProcessPoolExecutor(4) as pool:
        jobs = [pool.submit(check, page, mode) for page in sorted(PAGES, key=lambda page: '?' not in page) for mode in MODES] + [pool.submit(moved), pool.submit(crowded)] + [pool.submit(sent, stubs[k::3]) for k in range(3)]  # The longest first.
        return [problem for job in jobs for problem in job.result()]


def site():
    """The pages, whole, as they stand at rest. A page taller than Chrome's largest picture is shot in lengths."""
    from PIL import Image
    shots = {'index_light': ('index.html', 'light'), 'index_dark': ('index.html', 'dark'), 'index_mobile': ('index.html', 'phone'),
             'phy_light': ('phy.html', 'light'), 'phy_dark': ('phy.html', 'dark'), 'phy_mobile': ('phy.html', 'phone'),
             'films_light': ('films.html', 'light'), 'films_dark': ('films.html', 'dark'), 'films_mobile': ('films.html', 'phone'),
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
                chrome.evaluate('globalThis.Sheet?.begun.then(() => 0)')
                width, height = MODES[mode][0][0], chrome.evaluate('document.documentElement.scrollHeight')
                # What is drawn as it comes into view is drawn first, by reading down the page.
                chrome.evaluate('(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {'
                                ' scrollTo(0, y); await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); } })()')
                wait(chrome, 2000)
                whole, length = Image.new('RGB', (width, height)), 9600  # Whole rules of 32 px and of 30.
                for top in range(0, height, length):
                    chrome.set_viewport(width, min(length, height - top))
                    chrome.evaluate(f'scrollTo(0, {top})')
                    wait(chrome, 900)
                    whole.paste(Image.open(io.BytesIO(chrome.screenshot())).convert('RGB'), (0, top))
                data = io.BytesIO()
                whole.save(data, 'PNG')
                save(OUT / 'site' / f'{name}.png', data.getvalue())


def scripts():
    """Every script of the published pages, in the order in which they run: the library and the cast, which a worker runs too (painter.js), and what only a page can. load.js says which are the library's."""
    names = re.search(r"const parts = \[(.*?)\]", (ROOT / 'lib/fwiends/load.js').read_text()).group(1).replace("'", '').split(', ')
    sea = [f'ruled_sea/{name}' for name in ('gl', 'sea', 'crew', 'weather', 'fleet', 'sound', 'voyage', 'helm')]
    return ([*[f'lib/fwiends/src/{name}.js' for name in names if name != 'live'], 'lib/fwiends/characters/cast.js', *[f'lib/fwiends/characters/{i}/{i}.js' for i in specs()], 'lib/fwiends/props.js'],
            ['lib/style/site/graphite.js', 'lib/fwiends/src/live.js', *[f'pieces/{name}.js' for name in (*sea, 'sticker', 'disc', 'herd', 'sheet')]])


def link_page(i, friend, host):
    """The page by which a friend is sent to somebody. Whoever makes a preview of the link reads it, and runs no script; a reader is taken on
    to the friend up close. It has no <meta> refresh, which some of the former would follow."""
    name, credit = friend['name'], friend['credit']['handle']
    at = f'{SITE}fwiends/{name.lower()}'
    says = (f"that's me: a {friend['species']} in coloured pencil, to be turned any way round." if host
            else f"{friend['species']}, in coloured pencil, to be turned any way round. {name} belongs to {credit}.")
    return f"""<!doctype html>
<html lang="en-GB">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>{name} · phy's fwiends</title>
<meta name="description" content="{says}">
<link rel="canonical" href="{at}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="phy's fwiends">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="{name}">
<meta property="og:description" content="{says}">
<meta property="og:url" content="{at}">
<meta property="og:image" content="{at}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{name}, {friend['looks']}, seated on a rule of notebook paper, in coloured pencil">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace((location.protocol === 'file:' ? '../index.html' : '../') + '#{i}');</script>
<p><a href="../#{i}">{name}, up close</a></p>
</html>
"""


def bundled():
    """What bundle.js, index.html and fwiends/*.html are to say, from the scripts and the cast: { path: text }."""
    cast = json.loads(subprocess.check_output(['node', '-e', f"globalThis.PhyFriends = {{ cast: {{ define: (c) => console.log(JSON.stringify(c)) }} }}; require({json.dumps(str(CHARACTERS / 'cast.js'))})"]))
    rows, links = [], {}
    for i, friend in cast['friends'].items():
        if 'gallery' in friend['agreed'] and (CHARACTERS / i / f'{i}.js').is_file():
            name, credit, mark = friend['name'], friend['credit'], ' data-host' if i == cast['host'] else ''
            rows.append(f'      <li class="friend" data-id="{i}"{mark}><a class="rig" href="#{i}" aria-label="{name}, up close" draggable="false"><b class="hand">{name}</b></a><a class="owner" href="{credit["href"]}"><span>{credit["handle"]}</span></a></li>\n')
            links[f'fwiends/{name.lower()}.html'] = link_page(i, friend, i == cast['host'])
    page = (ROOT / 'index.html').read_text()
    head, tail = page.index('-->\n', page.index('<!-- cast')) + 4, page.index('<!-- /cast -->')
    banner = ('/* Every script of the pages in one file, so that a phone asks once: python3 tools/render.py bundle writes it, and nobody edits it.\n'
              '   The sources, with their comments, and the licence (AGPL-3.0-only): https://github.com/rareone0602/phy_friends */\n')
    bare = lambda text: re.sub(r'(?m)^[ \t]*(/\*[\s\S]*?\*/|//.*)[ \t]*\n', '', text)  # Comments that have lines of their own.
    said = lambda paths: ''.join(f'\n// {path}\n{bare((ROOT / path).read_text())}' for path in paths)
    shared, own = scripts()
    return {'index.html': page[:head] + ''.join(rows) + page[tail:], 'bundle.js': banner + said(shared) + '\nif (globalThis.document) {\n' + said(own) + '\n}\n', **links}


def bundle():
    for name, text in bundled().items():
        (ROOT / name).parent.mkdir(exist_ok=True)
        (ROOT / name).write_text(text)
        print(f'{name}  {len(text.encode()) / 1024:.0f} KB')


POSTERS = {'wide': ((1440, 900), 1.5), 'tall': ((390, 844), 2)}  # The window each is shot in, and the pixels to one of its own: a phone's are those of a `Sprite`.


def posters():
    """posters/: everybody at rest on the sheet, without its words, for the moment before they are drawn live."""
    from PIL import Image
    for shape, (size, dots) in POSTERS.items():
        for sheet in ('light', 'dark'):
            with HeadlessChrome(*size, reader=True) as chrome:
                chrome.media(prefers_color_scheme=sheet, prefers_reduced_motion='reduce')
                chrome.set_viewport(*size, dots)
                chrome.visit('index.html')  # Which looks for the poster that this makes.
                x, y, w, h = chrome.evaluate("""(async () => { await Sheet.drawn; document.head.insertAdjacentHTML('beforeend', '<style>.sheet :is(h1, .claim, nav, footer, .rig b, .owner) { visibility: hidden } .live .poster { display: block; visibility: hidden }</style>');
                  await new Promise(done => setTimeout(done, 300)); const b = document.querySelector('.poster').getBoundingClientRect(); return [b.x, b.y + scrollY, b.width, b.height]; })()""")
                chrome.set_viewport(size[0], max(size[1], int(y + h) + 1), dots)
                wait(chrome, 900)
                whole = Image.open(io.BytesIO(chrome.screenshot())).convert('RGB').crop([round(v * dots) for v in (x, y, x + w, y + h)])
                path = ROOT / 'posters' / f"{shape}{'-dark' if sheet == 'dark' else ''}.webp"
                path.parent.mkdir(exist_ok=True)
                whole.save(path, 'WEBP', quality=POSTER_QUALITY, method=6)
                print(f'{path.relative_to(ROOT)}  {whole.width} x {whole.height}  {path.stat().st_size // 1024} KB')


POSTER_QUALITY = 74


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
        names = stage.chrome.evaluate('Object.fromEntries(Object.entries(PhyFriends.cast.friends).map(([id, friend]) => [id, friend.name]))')
        for name, call in {'preview': f'preview({json.dumps(ids)})', 'phy-preview': 'signed()', **{f'fwiends/{names[i].lower()}': f'friend({json.dumps(i)})' for i in ids}}.items():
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


def shoot_film(name, part, workers, pictures=True):
    """Every `workers`-th frame of a film from `part` on, in a Chrome of its own: its pictures, and the gap between strangers."""
    with HeadlessChrome(1280, 720) as chrome:
        errors = chrome.visit('tools/film.html', f'piece={name}')
        if errors:
            return {}, {}, None, errors
        about = chrome.evaluate('film.ready.then(() => ({ n: Math.round(film.duration * film.fps), fps: film.fps, size: film.size, keys: film.keys, part: film.part || "beat", rest: film.rest, scene: Boolean(film.scene) }))')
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


def in_parts(name, workers=4, pictures=True):
    """Goes through a film in several Chromes at once, and stops at what the page reports."""
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(workers) as pool:
        parts = list(pool.map(shoot_film, [name] * workers, range(workers), [workers] * workers, [pictures] * workers))
    errors = sorted({e for *_, found in parts for e in found})
    if errors:
        raise SystemExit(f'{name}: ' + '\n'.join(errors[:8]))
    return parts


def strangers(name, parts):
    """Prints the least room that the strangers of a film keep, and each stretch in which it is too little. Returns whether it never is."""
    about, gaps = parts[0][2], {i: gap for _, found, _, _ in parts for i, gap in found.items()}
    if not about['scene']:
        print(f'{name}: its film offers no scene, so the room between strangers was not measured')
        return True
    if len(gaps) != about['n']:
        raise SystemExit(f'{name}: only {len(gaps)} of {about["n"]} frames were measured')
    at = min(gaps, key=lambda i: gaps[i]['gap'])
    print(f'{name}: strangers keep {gaps[at]["gap"]:.1f} units or more in all {len(gaps)} frames' + (f' ({gaps[at]["pair"]}, {at / about["fps"]:.2f} s)' if gaps[at]['pair'] else ''))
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
    """films/<name>.mp4 and its poster, shot from a piece that offers `film` = { duration, fps, size, rest, keys, part, ready, seek(t), scene } (pieces/plate.js), and
    out/films/<name>_sheet.png, its key frames. `keys` are [seconds, label] and `part` is what a label counts, "beat" unless given. One that offers its `scene` is
    refused if its strangers come too close."""
    from PIL import Image, ImageDraw, ImageFont

    films = ROOT / 'films'
    parts = in_parts(name, workers)
    if not strangers(name, parts):
        raise SystemExit(f'{name}: strangers keep {ROOM} units of paper between them (FWIENDS.md), so nothing was written')
    about, shots = parts[0][2], {i: data for part, *_ in parts for i, data in part.items()}
    at = lambda t: Image.open(io.BytesIO(shots[min(about['n'] - 1, round(t * about['fps']))])).convert('RGB')
    films.mkdir(exist_ok=True)
    encode = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', str(about['fps']), '-i', '-',
                               '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
                               '-c:v', 'libx264', '-crf', '25', '-preset', 'veryslow', '-tune', 'animation', '-movflags', '+faststart', str(films / f'{name}.mp4')], stdin=subprocess.PIPE)
    for i in range(about['n']):
        encode.stdin.write(shots[i])
    encode.stdin.close()
    if encode.wait():
        raise SystemExit('ffmpeg failed')
    at(about['rest']).save(films / f'{name}.jpg', quality=82, optimize=True, progressive=True)
    for kind in ('mp4', 'jpg'):
        print(f'films/{name}.{kind}  {(films / f"{name}.{kind}").stat().st_size // 1024} KB')
    width, height, columns, foot = 640, round(640 * about['size'][1] / about['size'][0]), 4, 34
    sheet = Image.new('RGB', (width * columns, (height + foot) * -(-len(about['keys']) // columns)), '#fbf9f3')
    pen, face = ImageDraw.Draw(sheet), ImageFont.load_default(20)
    for k, (t, label) in enumerate(about['keys']):
        x, y = k % columns * width, k // columns * (height + foot)
        sheet.paste(at(t).resize((width, height), Image.LANCZOS), (x, y))
        pen.text((x + 12, y + height + 4), f'{t:.2f} s   {about["part"]} {label}', fill='#4a4550', font=face)
    data = io.BytesIO()
    sheet.save(data, 'PNG')
    save(OUT / 'films' / f'{name}_sheet.png', data.getvalue())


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
    stale = [name for name, text in bundled().items() if not (ROOT / name).is_file() or (ROOT / name).read_text() != text]
    problems = [f'{name} is not what its sources say: python3 tools/render.py bundle' for name in stale] + pages()
    print('\n'.join(problems) or f"{', '.join(PAGES)}: 0 errors in {', '.join(MODES)}")
    failed = failed or bool(problems)
    return int(bool(failed))


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('command', nargs='?', choices=['portrait', 'strip', 'close', 'sheets', 'pages', 'site', 'signature', 'previews', 'bundle', 'posters', 'film', 'gaps'])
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
    elif args.command == 'bundle':
        bundle()
    elif args.command == 'posters':
        posters()
    elif args.command == 'pages':
        problems = pages()
        print('\n'.join(problems) or '0 errors')
        return int(bool(problems))
    elif args.command == 'film':
        for name in args.ids:
            film(name)
    elif args.command == 'gaps':
        return int(not all([strangers(name, in_parts(name, pictures=False)) for name in args.ids]))
    else:
        parser.print_help()
    return 0


if __name__ == '__main__':
    sys.exit(main())
