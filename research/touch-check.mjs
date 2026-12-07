// Checks that a finger can play the ride, end to end in a real browser. It drives headless Chrome over the
// DevTools protocol: emulates a phone (touch on, portrait then landscape), dispatches real touch events at
// the picture, and reads the ride back through the ?hook parameter rather than guessing from pixels.
//
// What it says: the picture fills the phone instead of sitting in the middle of it, the "turn sideways"
// hint shows only on a phone held upright, taps reach the speed — the arrows in the corner and the wide
// edges both — taps in the middle still change lane, and a mouse changes nothing but lane.
//
// Usage: node research/touch-check.mjs [http://localhost:5199]
// Needs the dev server running: pnpm dev -- --port 5199

import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.argv[2] ?? 'http://localhost:5199';
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 240;
const H = 135;

const profile = mkdtempSync(join(tmpdir(), 'pelican-check-'));
const chrome = spawn(CHROME, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--remote-debugging-port=9222',
  `--user-data-dir=${profile}`,
  '--window-size=844,390',
  `${BASE}/?play&free&hook`,
]);
const stop = () => chrome.kill('SIGKILL');
process.on('exit', stop);
setTimeout(() => {
  console.log('FAIL the check never finished');
  process.exit(1);
}, 60_000).unref();

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// The page target, once Chrome has it.
const findPage = async () => {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl !== undefined);
      if (page !== undefined) return page;
    } catch {
      // not up yet
    }
    await sleep(200);
  }
  throw new Error('Chrome never opened a page');
};

const page = await findPage();
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((done, fail) => {
  socket.onopen = done;
  socket.onerror = fail;
});

let next = 0;
const waiting = new Map();
socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  const pending = waiting.get(message.id);
  if (pending === undefined) return;
  waiting.delete(message.id);
  if (message.error !== undefined) pending.reject(new Error(message.error.message));
  else pending.resolve(message.result);
};
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++next;
    waiting.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });

const say = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
const rect = () =>
  say(`(() => { const r = document.querySelector('canvas').getBoundingClientRect();
       return { x: r.x, y: r.y, w: r.width, h: r.height, vw: innerWidth, vh: innerHeight }; })()`);

// A tap where the picture's own pixels are at (cx, cy), wherever the picture happens to stand.
const tap = async (cx, cy) => {
  const r = await rect();
  const point = { x: r.x + (cx / W) * r.w, y: r.y + (cy / H) * r.h };
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const mousePress = async (cx, cy) => {
  const r = await rect();
  const point = { x: r.x + (cx / W) * r.w, y: r.y + (cy / H) * r.h, button: 'left', clickCount: 1 };
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, pointerType: 'mouse' });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, pointerType: 'mouse' });
};
const kmh = () => say('window.ride.kmh');
const lane = () => say('window.ride.lane');
const hint = () => say(`getComputedStyle(document.getElementById('turn')).display`);

let failed = 0;
const check = (name, ok, detail) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail === undefined ? '' : ` — ${detail}`}`);
  if (!ok) failed++;
};

// Wait for the page to have a ride to poke.
for (let i = 0; i < 60 && (await say('window.ride === undefined')); i++) await sleep(100);

// ------------------------------------------------------------------------------------------ a phone upright
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await sleep(300);

let r = await rect();
check('upright: the picture fills the width', Math.abs(r.w - r.vw) < 1, `${r.w} of ${r.vw}`);
check('upright: the picture keeps its shape', Math.abs(r.h - (r.w / W) * H) < 1, `${r.h} for ${r.w} wide`);
check('upright: the sideways hint shows', (await hint()) === 'block', await hint());

// The speed: the wide edges first, then the arrows in the corner, one kilometre an hour a tap.
const first = await kmh();
await tap(20, 60);
check('a tap on the left edge slows', (await kmh()) === first - 1, `${await kmh()}`);
await tap(20, 60);
await tap(220, 60);
check('a tap on the right edge speeds', (await kmh()) === first - 1, `${await kmh()}`);
await tap(223, 128); // the left arrow in the corner
check('a tap on the left arrow slows', (await kmh()) === first - 2, `${await kmh()}`);
await tap(231, 128); // and the right one
check('a tap on the right arrow speeds', (await kmh()) === first - 1, `${await kmh()}`);

// The middle of the picture is still the lanes.
await tap(120, 40);
check('a tap above the middle changes lane up', (await lane()) === 0, `${await lane()}`);
await tap(120, 110);
check('a tap below the middle changes lane down', (await lane()) === 1, `${await lane()}`);

// A mouse changes nothing but lane, edges and all.
await mousePress(20, 60);
check('a mouse on the left edge does not touch the speed', (await kmh()) === first - 1, `${await kmh()}`);

// ----------------------------------------------------------------------------------------- a phone sideways
await send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 2, mobile: true });
await sleep(300);

r = await rect();
check('sideways: the picture fills the height', Math.abs(r.h - r.vh) < 1, `${r.h} of ${r.vh}`);
check('sideways: the picture keeps its shape', Math.abs(r.w - (r.h / H) * W) < 1, `${r.w} for ${r.h} tall`);
check('sideways: the sideways hint is gone', (await hint()) === 'none', await hint());

socket.close();
stop();
console.log(failed === 0 ? '\nall checks passed' : `\n${failed} check(s) failed`);
process.exit(failed === 0 ? 0 : 1);