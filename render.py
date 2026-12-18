"""Run `python3 render.py` with FFmpeg on PATH to produce recreation.mp4."""

import cmath
import csv
from pathlib import Path
import subprocess

WIDTH, HEIGHT = 1280, 720
FPS = 60
PIVOT = complex(539.74, 405.72)
BLUE = bytes((64, 169, 255))


def render_frame(offsets, frame):
    # Clockwise in screen coordinates. The reference accelerates throughout.
    angle = 0.01037253 * frame + 0.00004195144 * frame**2
    rotation = cmath.rect(1, angle)
    pixels = bytearray(WIDTH * HEIGHT * 3)
    for offset in offsets:
        point = PIVOT + offset * rotation
        x, y = round(point.real), round(point.imag)
        # Five-pixel dots with the four corner pixels omitted.
        for dy in range(-2, 3):
            radius = 1 if abs(dy) == 2 else 2
            start = 3 * ((y + dy) * WIDTH + x - radius)
            row = BLUE * (2 * radius + 1)
            pixels[start : start + len(row)] = row
    return pixels


def main():
    # Initial positions reconstructed from the rotating cloud across the clip.
    with Path(__file__).with_name("particles.csv").open(newline="") as source:
        offsets = [
            complex(float(row["x"]), float(row["y"])) - PIVOT
            for row in csv.DictReader(source)
        ]

    command = [
        "ffmpeg", "-loglevel", "error", "-y",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{WIDTH}x{HEIGHT}",
        "-r", str(FPS), "-i", "pipe:0", "-c:v", "libx264", "-crf", "16",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", "recreation.mp4",
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        for frame in range(5 * FPS):
            encoder.stdin.write(render_frame(offsets, frame))
    if encoder.returncode:
        raise subprocess.CalledProcessError(encoder.returncode, command)


if __name__ == "__main__":
    main()
