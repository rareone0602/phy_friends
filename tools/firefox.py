#!/usr/bin/env python3
"""A WebDriver BiDi client for headless Firefox, using the standard library only.

It launches Firefox headless with a throwaway profile and talks to it over the WebSocket that Firefox opens for
WebDriver BiDi on a free local port, so that a check can measure a page in the second engine as cdp.py does in
Chrome. Only what the checks need is here: opening a page, setting the viewport and evaluating an expression.

    from firefox import HeadlessFirefox, find_firefox
    if find_firefox():
        with HeadlessFirefox(1280, 720) as firefox:
            firefox.open('style.html')
            print(firefox.evaluate('document.title'))

A relative page path is resolved against the repository root, as in cdp.py. Firefox reads a file opened from disk
only from the page's own folder and those below it, so a page that loads the kit is opened from the root or served.
"""
import base64
import json
import os
import re
import shutil
import signal
import socket
import struct
import subprocess
import tempfile
import threading
import time
from pathlib import Path

from cdp import _exit_on_sigterm, kill_process_group, page_url

DEFAULT_TIMEOUT = 60  # Seconds to wait for any one reply from Firefox.
FIREFOXES = ('firefox', '/Applications/Firefox.app/Contents/MacOS/firefox')
LISTENING = re.compile(rb'WebDriver BiDi listening on (ws://[\d.]+:\d+)')
# A profile that opens no first-run page, reports nothing and sets one CSS pixel to one device pixel.
PREFS = {
    'browser.shell.checkDefaultBrowser': False, 'browser.startup.homepage_override.mstone': 'ignore',
    'browser.aboutwelcome.enabled': False, 'datareporting.policy.dataSubmissionEnabled': False,
    'toolkit.telemetry.reportingpolicy.firstRun': False, 'app.update.disabledForTesting': True,
    'layout.css.devPixelsPerPx': '1.0', 'remote.active-protocols': 1,
}


class FirefoxError(RuntimeError):
    pass


def find_firefox():
    """The Firefox to drive: $FIREFOX, or the first of FIREFOXES that exists; None when there is none."""
    for candidate in ([os.environ['FIREFOX']] if os.environ.get('FIREFOX') else FIREFOXES):
        found = shutil.which(candidate) or (candidate if Path(candidate).is_file() else None)
        if found:
            return found
    return None


class WebSocket:
    """The client side of one WebSocket (RFC 6455), text messages only."""

    def __init__(self, url, timeout):
        match = re.fullmatch(r'ws://([\d.]+):(\d+)(/.*)', url)
        if not match:
            raise FirefoxError(f'not a local WebSocket address: {url}')
        host, port, path = match.group(1), int(match.group(2)), match.group(3)
        self.sock = socket.create_connection((host, port), timeout=timeout)
        try:  # A handshake that fails, is refused or is interrupted leaves no socket open.
            self._handshake(host, port, path)
        except BaseException:
            self.close()
            raise

    def _handshake(self, host, port, path):
        key = base64.b64encode(os.urandom(16)).decode()
        self.sock.sendall((f'GET {path} HTTP/1.1\r\nHost: {host}:{port}\r\nUpgrade: websocket\r\n'
                           f'Connection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n')
                          .encode())
        head = b''
        while b'\r\n\r\n' not in head:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise FirefoxError('Firefox closed the WebSocket while opening it')
            head += chunk
        head, self.buffer = head.split(b'\r\n\r\n', 1)
        if not head.startswith(b'HTTP/1.1 101'):
            raise FirefoxError(f'Firefox refused the WebSocket: {head.splitlines()[0].decode(errors="replace")}')

    def send(self, text):
        payload, mask = text.encode(), os.urandom(4)
        length = len(payload)
        header = bytes([0x81]) + (bytes([0x80 | length]) if length < 126 else
                                  bytes([0x80 | 126]) + struct.pack('>H', length) if length < 1 << 16 else
                                  bytes([0x80 | 127]) + struct.pack('>Q', length))
        self.sock.sendall(header + mask + bytes(byte ^ mask[i % 4] for i, byte in enumerate(payload)))

    def receive(self):
        """The next text message, answering pings on the way."""
        message = b''
        while True:
            first, second = self._read(2)
            length = second & 0x7F
            if length == 126:
                length = struct.unpack('>H', self._read(2))[0]
            elif length == 127:
                length = struct.unpack('>Q', self._read(8))[0]
            mask = self._read(4) if second & 0x80 else None
            payload = self._read(length)
            if mask:
                payload = bytes(byte ^ mask[i % 4] for i, byte in enumerate(payload))
            opcode = first & 0x0F
            if opcode == 0x8:
                raise FirefoxError('Firefox closed the WebSocket')
            if opcode == 0x9:  # A ping, at most 125 bytes, answered with a pong under the all-zero mask.
                self.sock.sendall(bytes([0x8A, 0x80 | len(payload)]) + b'\0\0\0\0' + payload)
                continue
            if opcode in (0x0, 0x1):
                message += payload
                if first & 0x80:
                    return message.decode()

    def _read(self, count):
        while len(self.buffer) < count:
            chunk = self.sock.recv(1 << 16)
            if not chunk:
                raise FirefoxError('Firefox closed the WebSocket')
            self.buffer += chunk
        data, self.buffer = self.buffer[:count], self.buffer[count:]
        return data

    def close(self):
        try:
            self.sock.close()
        except OSError:
            pass


class HeadlessFirefox:
    """One headless Firefox with a single page, driven over WebDriver BiDi."""

    def __init__(self, width=1280, height=720, timeout=DEFAULT_TIMEOUT, firefox=None):
        self.width, self.height, self.timeout = width, height, timeout
        self._firefox = firefox or find_firefox()
        self._process = self._work = self._socket = self._context = self._previous_sigterm = None
        self._last_id = 0

    def __enter__(self):
        if not self._firefox:
            raise FirefoxError('Firefox not found: install it or set $FIREFOX')
        self._stop_on_sigterm()
        try:
            self._launch()
            self._socket = WebSocket(self._url + '/session', self.timeout)
            self.send('session.new', {'capabilities': {}})
            self._context = self.send('browsingContext.getTree', {})['contexts'][0]['context']
            self.set_viewport(self.width, self.height)
        except BaseException:
            self.close()
            raise
        return self

    def __exit__(self, *exc_info):
        self.close()

    def close(self):
        """Kill Firefox with every process it started, and remove its profile."""
        if self._socket:
            self._socket.close()
            self._socket = None
        if self._process:
            kill_process_group(self._process)
            self._process = None
        if self._work:
            shutil.rmtree(self._work, ignore_errors=True)
            self._work = None
        if self._previous_sigterm is not None:
            signal.signal(signal.SIGTERM, self._previous_sigterm)
            self._previous_sigterm = None

    def open(self, page, query='', timeout=None):
        """Load a page (a URL, or a path relative to the repository root) and wait for its load event."""
        self.send('browsingContext.navigate', {'context': self._context, 'url': page_url(page, query),
                                               'wait': 'complete'}, timeout)

    def set_viewport(self, width, height):
        self.width, self.height = width, height
        self.send('browsingContext.setViewport', {'context': self._context, 'devicePixelRatio': 1,
                                                  'viewport': {'width': width, 'height': height}})

    def evaluate(self, expression, timeout=None):
        """The value of JavaScript in the page (an expression, or statements, as Chrome's Runtime.evaluate takes),
        awaited if it is a promise, passed through JSON. It runs through a global eval, so that statements work."""
        result = self.send('script.evaluate', {
            'expression': f'Promise.resolve((0, eval)({json.dumps(expression)}))'
                          '.then(value => JSON.stringify(value === undefined ? null : value))',
            'target': {'context': self._context}, 'awaitPromise': True}, timeout)
        if result.get('type') == 'exception':
            details = result.get('exceptionDetails', {})
            raise FirefoxError(f'the page threw: {details.get("text", details)}')
        return json.loads(result['result']['value'])

    def send(self, method, params=None, timeout=None):
        """Send one command and return its result."""
        self._last_id += 1
        command_id = self._last_id
        self._socket.sock.settimeout(timeout or self.timeout)
        self._socket.send(json.dumps({'id': command_id, 'method': method, 'params': params or {}}))
        while True:
            try:
                reply = json.loads(self._socket.receive())
            except socket.timeout:
                raise FirefoxError(f'{method}: no reply in {timeout or self.timeout} s') from None
            if reply.get('id') != command_id:
                continue  # An event: none is subscribed to, so none is kept.
            if reply.get('type') == 'error':
                raise FirefoxError(f'{method}: {reply.get("error")}: {reply.get("message")}')
            return reply.get('result', {})

    def _launch(self):
        self._work = Path(tempfile.mkdtemp(prefix='pf-firefox-'))
        profile = self._work / 'profile'
        profile.mkdir()
        (profile / 'user.js').write_text(''.join(f'user_pref({json.dumps(name)}, {json.dumps(value)});\n'
                                                 for name, value in PREFS.items()), encoding='utf-8')
        log_path = self._work / 'firefox.log'
        command = [self._firefox, '--headless', '--no-remote', '--profile', str(profile),
                   '--remote-debugging-port', '0', f'--window-size={self.width},{self.height}', 'about:blank']
        with open(log_path, 'wb') as log:
            self._process = subprocess.Popen(command, stdin=subprocess.DEVNULL, stdout=log, stderr=log,
                                             start_new_session=True)
        deadline = time.monotonic() + self.timeout
        while time.monotonic() < deadline:
            found = LISTENING.search(log_path.read_bytes())
            if found:
                self._url = found.group(1).decode()
                return
            if self._process.poll() is not None:
                break
            time.sleep(0.1)
        tail = log_path.read_bytes().decode(errors='replace').splitlines()[-20:]
        raise FirefoxError('Firefox did not open WebDriver BiDi:\n' + '\n'.join(tail))

    def _stop_on_sigterm(self):
        # As cdp.HeadlessChrome does: for as long as Firefox is open, SIGTERM raises SystemExit, so that close() kills
        # Firefox and removes its profile however a script that uses this one is stopped. Only the main thread may
        # install signal handlers.
        if threading.current_thread() is threading.main_thread():
            self._previous_sigterm = signal.signal(signal.SIGTERM, _exit_on_sigterm)
