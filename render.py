#!/usr/bin/env python3
"""Render the rotating point-cloud animation to an MP4 video matching clip.mp4."""

import argparse
import json
import math
import subprocess
from pathlib import Path

import numpy as np


def hex_to_rgb(color: str) -> tuple[int, int, int]:
    color = color.lstrip("#")
    return tuple(int(color[i : i + 2], 16) for i in (0, 2, 4))


def render_video(spec_path: Path, output_path: Path) -> None:
    spec = json.loads(spec_path.read_text())
    width = int(spec["width"])
    height = int(spec["height"])
    fps = int(spec["fps"])
    duration_frames = int(spec["duration_frames"])
    period_frames = float(spec["period_frames"])
    cx = float(spec["cx"])
    cy = float(spec["cy"])
    radius = float(spec["radius"])
    r_col, g_col, b_col = hex_to_rgb(spec["color"])

    dots = np.asarray(spec["dots"], dtype=np.float64)
    rel_x = dots[:, 0] - cx
    rel_y = dots[:, 1] - cy

    # 4x4 supersampled anti-aliased circle splatting
    k = int(math.ceil(radius)) + 1
    patch_size = 2 * k + 1
    yy, xx = np.mgrid[-k : k + 1, -k : k + 1]
    sub_offsets = (-0.375, -0.125, 0.125, 0.375)
    r2 = radius * radius

    # Precompute 8x8 subpixel lookup table for fast, crisp AA rendering
    sub_grid = 8
    lut = np.zeros((sub_grid, sub_grid, patch_size, patch_size), dtype=np.float32)
    for sy in range(sub_grid):
        dy = sy / sub_grid
        for sx in range(sub_grid):
            dx = sx / sub_grid
            acc = np.zeros((patch_size, patch_size), dtype=np.float32)
            for oy in sub_offsets:
                for ox in sub_offsets:
                    acc += ((xx + ox - dx) ** 2 + (yy + oy - dy) ** 2) <= r2
            lut[sy, sx] = acc / 16.0

    cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{width}x{height}",
        "-r",
        str(fps),
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "18",
        "-preset",
        "medium",
        str(output_path),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    frame_rgb = np.zeros((height, width, 3), dtype=np.uint8)

    for frame_idx in range(duration_frames):
        theta = (2.0 * math.pi * frame_idx) / period_frames
        cos_t = math.cos(theta)
        sin_t = math.sin(theta)

        xs = cx + rel_x * cos_t - rel_y * sin_t
        ys = cy + rel_x * sin_t + rel_y * cos_t

        alpha = np.zeros((height, width), dtype=np.float32)
        ixs = np.floor(xs).astype(np.int32)
        iys = np.floor(ys).astype(np.int32)
        sxs = np.clip(np.floor((xs - ixs) * sub_grid).astype(np.int32), 0, sub_grid - 1)
        sys_ = np.clip(np.floor((ys - iys) * sub_grid).astype(np.int32), 0, sub_grid - 1)

        for ix, iy, sx, sy in zip(ixs, iys, sxs, sys_):
            if k <= ix < width - k and k <= iy < height - k:
                sub = alpha[iy - k : iy + k + 1, ix - k : ix + k + 1]
                np.maximum(sub, lut[sy, sx], out=sub)

        frame_rgb[:, :, 0] = np.clip(np.round(alpha * r_col), 0, 255).astype(np.uint8)
        frame_rgb[:, :, 1] = np.clip(np.round(alpha * g_col), 0, 255).astype(np.uint8)
        frame_rgb[:, :, 2] = np.clip(np.round(alpha * b_col), 0, 255).astype(np.uint8)
        proc.stdin.write(frame_rgb.tobytes())

    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"ffmpeg exited with code {rc}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Render rotating point cloud MP4.")
    parser.add_argument(
        "--spec",
        type=Path,
        default=Path(__file__).with_name("dots.json"),
        help="Path to dots.json specification.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).with_name("recreation.mp4"),
        help="Output MP4 path.",
    )
    args = parser.parse_args()
    render_video(args.spec, args.output)
    print(f"Rendered {args.output}")


if __name__ == "__main__":
    main()
