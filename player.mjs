import { DURATION, WIDTH, HEIGHT, createRenderer } from './scene.mjs';

const button = document.querySelector('#player');
const stage = document.querySelector('#stage');
const render = createRenderer(stage.getContext('2d'));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let playing = !reducedMotion.matches;
let elapsed = 0;
let lastTick = null;
let animationFrame = null;

function draw() {
  render(elapsed, stage.width, stage.height);
}

function tick(now) {
  if (lastTick !== null) {
    elapsed = (elapsed + (now - lastTick) / 1000) % DURATION;
  }
  lastTick = now;
  draw();
  animationFrame = requestAnimationFrame(tick);
}

function updatePlayback() {
  button.setAttribute('aria-label', playing ? 'Pause particle animation' : 'Play particle animation');
  if (playing && !document.hidden) {
    if (animationFrame === null) animationFrame = requestAnimationFrame(tick);
  } else {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
    lastTick = null;
  }
}

function togglePlayback() {
  playing = !playing;
  updatePlayback();
}

new ResizeObserver(() => {
  const scale = stage.getBoundingClientRect().width * devicePixelRatio / WIDTH;
  stage.width = Math.max(1, Math.round(WIDTH * scale));
  stage.height = Math.max(1, Math.round(HEIGHT * scale));
  draw();
}).observe(stage);

button.addEventListener('click', togglePlayback);
document.addEventListener('keydown', (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === 'Space' && document.activeElement !== button) {
    event.preventDefault();
    togglePlayback();
  } else if (event.key.toLowerCase() === 'r') {
    elapsed = 0;
    lastTick = null;
    draw();
  }
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    playing = false;
    updatePlayback();
  }
});
document.addEventListener('visibilitychange', updatePlayback);

draw();
updatePlayback();
