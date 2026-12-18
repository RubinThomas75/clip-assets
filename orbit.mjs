import { particles } from './particles.mjs';

export const FRAME_WIDTH = 1280;
export const FRAME_HEIGHT = 720;
export const PERIOD_MS = 4265.28;

const CENTER_X = 679.06;
const CENTER_Y = 380.26;
const PARTICLE_RADIUS = 2.58;
const TAU = 2 * Math.PI;

export function angleAt(elapsedMs) {
  return ((elapsedMs % PERIOD_MS) / PERIOD_MS) * TAU;
}

export function fitFrame(width, height) {
  const scale = Math.min(width / FRAME_WIDTH, height / FRAME_HEIGHT);
  return {
    scale,
    left: (width - FRAME_WIDTH * scale) / 2,
    top: (height - FRAME_HEIGHT * scale) / 2,
  };
}

export function createOrbit(context) {
  const dots = new Path2D();
  for (const [x, y] of particles) {
    dots.moveTo(x + PARTICLE_RADIUS, y);
    dots.arc(x, y, PARTICLE_RADIUS, 0, TAU);
  }

  return (elapsedMs) => {
    const { width, height } = context.canvas;
    const { scale, left, top } = fitFrame(width, height);
    context.resetTransform();
    context.fillStyle = '#000';
    context.fillRect(0, 0, width, height);

    context.setTransform(scale, 0, 0, scale, left, top);
    context.translate(CENTER_X, CENTER_Y);
    context.rotate(angleAt(elapsedMs));
    context.fillStyle = '#49a5fb';
    context.fill(dots);
  };
}
