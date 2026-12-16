# Particle Orbit

A 2D recreation of `clip.mp4`, drawn from editable vector dots on a black 1280 × 720 stage. The five-second animation runs in the browser without loading the source video.

## Run locally

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000). Click or press Space to pause or play; press R to go back to the first frame. The animation repeats after five seconds and starts paused when reduced motion is enabled.

`dots.mjs` defines the blue particle centers in the first frame. `scene.mjs` renders them around the measured pivot with a constant clockwise angular acceleration. `player.mjs` handles playback and responsive sizing.
