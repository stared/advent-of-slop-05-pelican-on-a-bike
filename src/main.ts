// The ride: a canvas of 320 by 180 pixels blown up to fill the window, and one thing to do — choose a lane.

import { H, W } from './pixels';
import { LANES, drawBank, drawPath, drawReeds, drawSky, drawSkyline, drawWater } from './scenery';
import { drawRider } from './rider';
import { RUN_SECONDS, SPEED, Track, drawThing } from './world';

const RIDER_X = 96;

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

const css = document.createElement('style');
css.textContent = `
  html, body { margin: 0; height: 100%; overflow: hidden; background: #0e131a; }
  body { display: grid; place-items: center; font-family: ui-monospace, Menlo, monospace; }
  #app { position: relative; }
  canvas { display: block; image-rendering: pixelated; touch-action: none; }
  .caption { position: absolute; left: 0; bottom: -1.5rem; width: 100%; text-align: center;
    color: #79879a; font-size: 0.72rem; }
  .caption b { color: #b6c4d2; font-weight: 600; }
  .card { position: absolute; inset: 0; display: grid; place-content: center; gap: 0.7rem;
    text-align: center; background: rgba(8, 13, 19, 0.74); color: #eef4f8; font-size: 0.85rem; }
  .card[hidden] { display: none; }
  .card h1 { margin: 0; font-size: 1rem; letter-spacing: 0.04em; }
  .card p { margin: 0; color: #a6b6c4; max-width: 36ch; line-height: 1.55; }
  .card button { justify-self: center; padding: 0.4rem 0.9rem; border: 1px solid #5b6f80;
    border-radius: 2px; background: #15303f; color: #eaf3f8; font: inherit; cursor: pointer; }
  .card button:hover { background: #1d4054; }
`;
document.head.append(css);

const canvas = document.createElement('canvas');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
if (ctx === null) throw new Error('The canvas would not start');
app.append(canvas);

const caption = document.createElement('div');
caption.className = 'caption';
app.append(caption);

const card = document.createElement('div');
card.className = 'card';
app.append(card);

const fit = () => {
  const scale = Math.max(1, Math.min(Math.floor(window.innerWidth / W), Math.floor(window.innerHeight / H)));
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
};
fit();
window.addEventListener('resize', fit);

const track = new Track();

const ride = {
  running: false,
  over: false,
  time: 0,
  distance: 0,
  spin: 0,
  lane: 1,
  y: LANES[1] ?? 155,
  hop: 0,
  tilt: 0,
};

const start = () => {
  ride.running = true;
  ride.over = false;
  card.hidden = true;
};

const finish = () => {
  ride.running = false;
  ride.over = true;
  card.replaceChildren();
  const title = document.createElement('h1');
  title.textContent = 'End of the promenade';
  const words = document.createElement('p');
  words.textContent =
    'Thirty seconds along the left bank, the Vistula on one side and Warsaw on the other. The rest of the river is still to be built.';
  const again = document.createElement('button');
  again.type = 'button';
  again.textContent = 'Ride again';
  again.addEventListener('click', reset);
  card.append(title, words, again);
  card.hidden = false;
};

const reset = () => {
  ride.time = 0;
  ride.distance = 0;
  ride.lane = 1;
  ride.y = LANES[1] ?? 155;
  ride.hop = 0;
  ride.tilt = 0;
  track.things.length = 0;
  track.reset();
  start();
};

const welcome = () => {
  card.replaceChildren();
  const title = document.createElement('h1');
  title.textContent = 'Pelican on a bike';
  const words = document.createElement('p');
  words.textContent = 'Three lanes of promenade below the Science and Art Centre. Up and down to change one; nothing else to do.';
  const go = document.createElement('button');
  go.type = 'button';
  go.textContent = 'Roll out';
  go.addEventListener('click', start);
  card.append(title, words, go);
  card.hidden = false;
};

const steer = (step: number) => {
  if (!ride.running) return;
  const next = Math.min(LANES.length - 1, Math.max(0, ride.lane + step));
  if (next === ride.lane) return;
  ride.lane = next;
  ride.hop = 4;
  ride.tilt = step;
};

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') {
    event.preventDefault();
    steer(-1);
  } else if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') {
    event.preventDefault();
    steer(1);
  }
});

// A tap or a click in the upper half of the picture rides up, in the lower half down.
let held = false;
canvas.addEventListener('pointerdown', (event) => {
  held = true;
  const box = canvas.getBoundingClientRect();
  steer(event.clientY < box.top + box.height / 2 ? -1 : 1);
});
canvas.addEventListener('pointerup', () => {
  held = false;
});
canvas.addEventListener('pointermove', (event) => {
  if (!held) return;
  const box = canvas.getBoundingClientRect();
  steer(event.clientY < box.top + box.height / 2 ? -1 : 1);
});

if (new URLSearchParams(location.search).get('play') === null) welcome();
else start();

let last = performance.now();
const frame = (now: number) => {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (ride.running) {
    ride.time += dt;
    ride.distance += SPEED * dt;
    ride.spin += dt * 4.2;
    track.update(ride.distance + W + 40);
    if (ride.time >= RUN_SECONDS) finish();
  }

  const floor = LANES[ride.lane] ?? 155;
  ride.y += (floor - ride.y) * Math.min(1, dt * 9);
  ride.hop = Math.max(0, ride.hop - dt * 14);
  ride.tilt += (0 - ride.tilt) * Math.min(1, dt * 6);

  drawSky(ctx, now / 1000, ride.distance);
  drawSkyline(ctx, ride.distance);
  drawWater(ctx, now / 1000, ride.distance);
  drawBank(ctx, ride.distance);
  drawPath(ctx, ride.distance);

  const passing = track.things.filter((thing) => !ride.over);
  for (const thing of passing) {
    drawThing(ctx, thing, thing.x - ride.distance);
    if (ride.running && thing.lane === ride.lane && !thing.bumped && Math.abs(thing.x - ride.distance - RIDER_X) < 6) {
      thing.bumped = true;
      ride.hop = 5;
    }
  }

  drawRider(ctx, RIDER_X, ride.y, ride.spin, ride.hop, ride.tilt);
  drawReeds(ctx, ride.distance, now / 1000);

  const left = Math.max(0, RUN_SECONDS - ride.time);
  caption.innerHTML = ride.over
    ? 'day 5 · <b>pelican on a bike</b>'
    : `<b>↑ ↓</b> to change lane · ${left.toFixed(1)} s left`;

  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);