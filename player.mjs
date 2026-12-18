import { createOrbit } from './orbit.mjs';

const player = document.querySelector('#player');
const canvas = player.querySelector('canvas');
const context = canvas.getContext('2d', { alpha: false });
const motion = matchMedia('(prefers-reduced-motion: reduce)');

if (context) {
  const draw = createOrbit(context);
  let elapsed = 0;
  let startedAt;
  let frame;

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;
    const pixelWidth = Math.max(1, Math.round(width * pixelRatio));
    const pixelHeight = Math.max(1, Math.round(height * pixelRatio));
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  }

  function tick(now) {
    draw(elapsed + Math.max(0, now - startedAt));
    frame = requestAnimationFrame(tick);
  }

  function setPlaying(playing) {
    if (playing && startedAt === undefined) {
      startedAt = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!playing && startedAt !== undefined) {
      elapsed += performance.now() - startedAt;
      startedAt = undefined;
      cancelAnimationFrame(frame);
    }

    player.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
  }

  function redraw() {
    resize();
    draw(elapsed + (startedAt === undefined ? 0 : performance.now() - startedAt));
  }

  player.addEventListener('click', () => setPlaying(startedAt === undefined));
  motion.addEventListener('change', () => setPlaying(!motion.matches));
  new ResizeObserver(redraw).observe(canvas);
  window.addEventListener('resize', redraw);

  redraw();
  setPlaying(!motion.matches);
} else {
  player.disabled = true;
}
