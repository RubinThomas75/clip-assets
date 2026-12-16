# Particle Orbit

A Canvas 2D recreation of [`clip.mp4`](./clip.mp4). It draws five clouds of blue dots on black and rotates them clockwise around the pivot measured from the reference, completing one revolution every 4.265 seconds. The dots are editable vector coordinates in `particles.mjs`; the animation doesn't load or play the video.

Run `python3 -m http.server 8000`, then open `http://localhost:8000`. No build or dependencies are required. Click the scene or focus it and press Space to pause or resume. If your system prefers reduced motion, the scene starts paused.

Run `node --test` to check the timing and viewport fit.
