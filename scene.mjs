import { dots } from './dots.mjs';

export const WIDTH = 1280;
export const HEIGHT = 720;
export const DURATION = 5;

const PIVOT_X = 540;
const PIVOT_Y = 406;
const RADIUS = 2.6;
const BLUE = '#46a7ff';

export function angleAt(seconds) {
  // The reference accelerates at a constant rate, in radians per second².
  return seconds * (0.6224 + 0.1510 * seconds);
}

export function createRenderer(context) {
  const cloud = new Path2D();
  for (const [x, y] of dots) {
    cloud.moveTo(x + RADIUS, y);
    cloud.arc(x, y, RADIUS, 0, 2 * Math.PI);
  }

  return function render(seconds, width = WIDTH, height = HEIGHT) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#000';
    context.fillRect(0, 0, width, height);

    const scale = Math.min(width / WIDTH, height / HEIGHT);
    context.setTransform(scale, 0, 0, scale, (width - WIDTH * scale) / 2, (height - HEIGHT * scale) / 2);
    context.translate(PIVOT_X, PIVOT_Y);
    context.rotate(angleAt(seconds));
    context.translate(-PIVOT_X, -PIVOT_Y);
    context.fillStyle = BLUE;
    context.fill(cloud);
  };
}
