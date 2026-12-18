# Particle orbit

Open `index.html` directly in a browser to watch the animation. It keeps
rotating past the five-second mark, since the reference ends partway
through its second turn.

`animation.js` rotates one set of particle coordinates fitted to `clip.mp4`.
It draws each dot on the pixel grid without loading the video. Edit the
pivot, rotation rate, or particle offsets to change the motion.

To export the same five seconds as the reference using Node.js and FFmpeg:

```sh
node animation.js | ffmpeg -f rawvideo -pixel_format rgba -video_size 1280x720 \
  -framerate 60 -i - -c:v libx264 -crf 17 -pix_fmt yuv420p -movflags +faststart orbit.mp4
```
