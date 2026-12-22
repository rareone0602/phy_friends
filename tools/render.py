#!/usr/bin/env python3
"""Draw the fwiends to files, and check them.

    python3 tools/render.py portrait phy terry   out/opus56/per_char/<id>.png, 512 x 512 on paper
    python3 tools/render.py strip phy            out/opus56/strips/<id>.png: seated, standing, 45, 90, 135 and
                                                 180 degrees, happy and shy, on paper and on the dark sheet
    python3 tools/render.py close phy            out/scratch/close/<id>.png: seated and standing, large, to work from
    python3 tools/render.py sheets               the whole cast: gallery (light, dark), turnaround, feelings
    python3 tools/render.py gallery              open gallery.html as a reader would and report its errors
    python3 tools/render.py film anim            demos/stress_test.html as out/opus56/anim.mp4 and anim_sheet.png
    python3 tools/render.py manifest             out/opus56/artifacts.sha256
    python3 tools/render.py --test               every check (tools/test.js, then the pages in Chrome)

portrait and strip take every friend with a spec when none is named, and --transparent leaves the paper out.
Chrome comes from $CHROME.
"""
import argparse
import hashlib
import io
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cdp import ROOT, HeadlessChrome  # noqa: E402

OUT = ROOT / 'out' / 'opus56'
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
            save(OUT / 'per_char' / f'{i}.png', stage.shoot(f'portrait({json.dumps(i)}, 512, {json.dumps(not transparent)})'))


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
            save(ROOT / 'out' / 'scratch' / 'close' / f'{i}.png', stage.shoot(f'close({json.dumps(i)})'))


def sheets():
    ids = specs()
    with Stage(ids, scale=1.5) as stage:
        save(OUT / 'cast_gallery_light.png', stage.shoot(f'gallery({json.dumps(ids)})'))
        save(OUT / 'cast_turnaround_sheet.png', stage.shoot(f'table({json.dumps(ids)}, "turns")'))
        save(OUT / 'cast_stand_feelings_sheet.png', stage.shoot(f'table({json.dumps(ids)}, "moods")'))
        stage.open(dark=True)
        save(OUT / 'cast_gallery_dark.png', stage.shoot(f'gallery({json.dumps(ids)})'))


def gallery(only=''):
    """Opens the gallery from disk as a reader's browser does, light, dark, narrow and with less motion, greets
    each friend, turns one by hand, and returns the errors the page reported."""
    problems = []
    with HeadlessChrome(1280, 900, reader=True) as chrome:
        for name, size, media in [('light', (1280, 900), {}), ('dark', (1280, 900), {'prefers_color_scheme': 'dark'}),
                                  ('phone', (390, 844), {}), ('reduced', (1280, 900), {'prefers_reduced_motion': 'reduce'})]:
            chrome.set_viewport(*size)
            chrome.media(**{'prefers_color_scheme': 'light', 'prefers_reduced_motion': 'no-preference', **media})
            problems += [f'{name}: {e}' for e in chrome.visit('gallery.html', only)]
            missing = chrome.evaluate('PhyFriends.cast.order.filter(id => !document.querySelector(`#${id} svg path`))')
            wide = chrome.evaluate('document.documentElement.scrollWidth - innerWidth')
            chrome.evaluate('document.querySelectorAll(".friend button").forEach(b => b.click())')
            chrome.evaluate('new Promise(done => setTimeout(done, 700))')
            box = chrome.evaluate('(() => { const b = document.querySelector("#phy button").getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()')
            chrome.mouse('mousePressed', *box)
            for step in range(1, 8):
                chrome.mouse('mouseMoved', box[0] + 12 * step, box[1])
            chrome.mouse('mouseReleased', box[0] + 84, box[1])
            chrome.evaluate('new Promise(done => setTimeout(done, 1600))')
            save(OUT / 'checks' / f'gallery_{name}.png', chrome.screenshot())
            problems += [f'{name}: {e}' for e in chrome.take_errors()]
            problems += [f'{name}: no drawing of {i}' for i in missing]
            if wide > 0:
                problems.append(f'{name}: the page is {wide} px wider than the window')
    return problems


def shoot_film(page, part, workers):
    """Every `workers`-th frame of a film from `part` on, in a Chrome of its own."""
    with HeadlessChrome(1280, 720) as chrome:
        errors = chrome.visit(page, 'film')
        if errors:
            return {}, None, errors
        about = chrome.evaluate('film.ready.then(() => ({ n: Math.round(film.duration * film.fps), fps: film.fps, size: film.size, keys: film.keys }))')
        chrome.set_viewport(*about['size'])
        shots = {}
        for i in range(part, about['n'], workers):
            chrome.evaluate(f'film.seek({i / about["fps"]}); new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')
            shots[i] = chrome.screenshot()
        return shots, about, chrome.take_errors()


def film(name, page='demos/stress_test.html', workers=8):
    """Shoots a page that offers `film` = { duration, fps, size, keys, ready, seek(t) }, and a sheet of its key frames."""
    from concurrent.futures import ProcessPoolExecutor
    from PIL import Image, ImageDraw, ImageFont

    with ProcessPoolExecutor(workers) as pool:
        parts = list(pool.map(shoot_film, [page] * workers, range(workers), [workers] * workers))
    about, errors = parts[0][1], [e for _, _, found in parts for e in found]
    if errors:
        raise SystemExit(f'{page}: ' + '\n'.join(sorted(set(errors))[:8]))
    shots = {i: data for part, _, _ in parts for i, data in part.items()}
    OUT.mkdir(parents=True, exist_ok=True)
    encode = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', str(about['fps']), '-i', '-',
                               '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(OUT / f'{name}.mp4')], stdin=subprocess.PIPE)
    for i in range(about['n']):
        encode.stdin.write(shots[i])
    encode.stdin.close()
    if encode.wait():
        raise SystemExit('ffmpeg failed')
    print((OUT / f'{name}.mp4').relative_to(ROOT))
    width, height, columns, foot = 640, round(640 * about['size'][1] / about['size'][0]), 4, 34
    sheet = Image.new('RGB', (width * columns, (height + foot) * -(-len(about['keys']) // columns)), '#fbf9f3')
    pen, face = ImageDraw.Draw(sheet), ImageFont.load_default(20)
    for k, (t, label) in enumerate(about['keys']):
        x, y = k % columns * width, k // columns * (height + foot)
        sheet.paste(Image.open(io.BytesIO(shots[min(about['n'] - 1, round(t * about['fps']))])).convert('RGB').resize((width, height), Image.LANCZOS), (x, y))
        pen.text((x + 12, y + height + 4), f'{t:.2f} s   beat {label}', fill='#4a4550', font=face)
    data = io.BytesIO()
    sheet.save(data, 'PNG')
    save(OUT / f'{name}_sheet.png', data.getvalue())


def manifest():
    files = sorted(p for p in OUT.rglob('*') if p.is_file() and p.name != 'artifacts.sha256' and p.parent.name != 'checks')
    lines = [f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.relative_to(OUT)}\n' for p in files]
    save(OUT / 'artifacts.sha256', ''.join(lines).encode())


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
    if (ROOT / 'gallery.html').is_file():
        problems = gallery()
        print('\n'.join(problems) or 'gallery.html: 0 errors in light, dark, phone and reduced motion')
        failed = failed or bool(problems)
    return int(bool(failed))


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('command', nargs='?', choices=['portrait', 'strip', 'close', 'sheets', 'gallery', 'film', 'manifest'])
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
    elif args.command == 'gallery':
        problems = gallery()
        print('\n'.join(problems) or '0 errors')
        return int(bool(problems))
    elif args.command == 'film':
        film(*args.ids)
    elif args.command == 'manifest':
        manifest()
    else:
        parser.print_help()
    return 0


if __name__ == '__main__':
    sys.exit(main())
