#!/usr/bin/env python3
"""Optional AVIG frame extractor.

Samples frames from a reference video using FFmpeg when available, OpenCV as a
fallback, and writes a JSON metadata file. Exits cleanly with a clear message
when neither backend is installed; the AVIG skill then continues with native
multimodal inspection.
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
from datetime import datetime

EXIT_NO_BACKEND = 2
EXIT_BAD_INPUT = 3
EXIT_NO_FRAMES = 4


def parse_args():
    parser = argparse.ArgumentParser(description="Extract reference-video frames for AVIG forensics")
    parser.add_argument("--video", required=True, help="Path to the reference video")
    parser.add_argument("--out", default=".avig/frames", help="Output directory")
    parser.add_argument("--interval", type=float, default=0.5, help="Seconds between samples")
    parser.add_argument("--start", type=float, default=0.0, help="Start time in seconds")
    parser.add_argument("--end", type=float, default=None, help="End time in seconds")
    parser.add_argument("--sheet", action="store_true", help="Write a labeled contact sheet")
    parser.add_argument("--columns", type=int, default=4, help="Contact sheet columns")
    return parser.parse_args()


def probe_with_ffprobe(video):
    if not shutil.which("ffprobe"):
        return {}
    command = [
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height,r_frame_rate,nb_frames,duration",
        "-of", "json", video,
    ]
    try:
        result = subprocess.run(command, capture_output=True, text=True, check=False, timeout=30)
        streams = json.loads(result.stdout).get("streams", [])
        return streams[0] if streams else {}
    except (ValueError, subprocess.SubprocessError, OSError):
        return {}


def frame_rate_value(rate):
    if not rate or "/" not in rate:
        return None
    try:
        numerator, denominator = rate.split("/")
        return float(numerator) / float(denominator)
    except (ValueError, ZeroDivisionError):
        return None


def extract_with_ffmpeg(video, output_dir, interval, start, end):
    pattern = os.path.join(output_dir, "frame_%05d.jpg")
    command = ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y"]
    if start > 0:
        command += ["-ss", str(start)]
    command += ["-i", video]
    if end is not None:
        command += ["-t", str(end - start)]
    command += ["-vf", "fps=1/{0:.6f}".format(interval), "-q:v", "2", pattern]
    result = subprocess.run(command, capture_output=True, text=True, check=False, timeout=600)
    if result.returncode != 0:
        raise RuntimeError(result.stderr.strip() or "ffmpeg extraction failed")
    files = sorted(name for name in os.listdir(output_dir) if name.startswith("frame_") and name.endswith(".jpg"))
    return files


def extract_with_opencv(video, output_dir, interval, start, end):
    import cv2

    capture = cv2.VideoCapture(video)
    if not capture.isOpened():
        raise RuntimeError("OpenCV could not open the video")
    fps = capture.get(cv2.CAP_PROP_FPS) or 30.0
    frame_count = int(capture.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    duration = frame_count / fps if fps else 0.0
    limit = end if end is not None else duration
    files = []
    index = 0
    current = start
    while current <= limit:
        capture.set(cv2.CAP_PROP_POS_MSEC, current * 1000.0)
        success, frame = capture.read()
        if not success:
            break
        name = "frame_{0:05d}.jpg".format(index)
        if not cv2.imwrite(os.path.join(output_dir, name), frame):
            raise RuntimeError("OpenCV could not write frame image")
        files.append(name)
        index += 1
        current += interval
    capture.release()
    return files, fps, frame_count


def write_contact_sheet(output_dir, files, columns):
    try:
        from PIL import Image, ImageDraw
    except ImportError:
        try:
            import cv2
            import numpy as np
        except ImportError:
            return False
        images = [cv2.imread(os.path.join(output_dir, name)) for name in files]
        images = [image for image in images if image is not None]
        if not images:
            return False
        rows = []
        width, height = images[0].shape[1], images[0].shape[0]
        for begin in range(0, len(images), columns):
            chunk = images[begin:begin + columns]
            while len(chunk) < columns:
                chunk.append(np.zeros((height, width, 3), dtype=np.uint8))
            rows.append(np.hstack(chunk))
        cv2.imwrite(os.path.join(output_dir, "contact-sheet.png"), np.vstack(rows))
        return True
    images = []
    for name in files:
        path = os.path.join(output_dir, name)
        with Image.open(path) as source:
            images.append((name, source.convert("RGB").copy()))
    if not images:
        return False
    tile_width, tile_height = images[0][1].size
    label_height = 18
    rows = (len(images) + columns - 1) // columns
    sheet = Image.new("RGB", (columns * tile_width, rows * (tile_height + label_height)), (16, 16, 16))
    draw = ImageDraw.Draw(sheet)
    for index, (name, image) in enumerate(images):
        x = (index % columns) * tile_width
        y = (index // columns) * (tile_height + label_height)
        sheet.paste(image, (x, y + label_height))
        draw.text((x + 4, y + 3), name, fill=(240, 240, 240))
    sheet.save(os.path.join(output_dir, "contact-sheet.png"))
    return True


def main():
    args = parse_args()
    if args.interval <= 0:
        print("error: --interval must be greater than zero", file=sys.stderr)
        return EXIT_BAD_INPUT
    if not os.path.isfile(args.video):
        print("error: video file not found: {0}".format(args.video), file=sys.stderr)
        return EXIT_BAD_INPUT

    ffmpeg_ready = shutil.which("ffmpeg") is not None
    opencv_ready = False
    if not ffmpeg_ready:
        try:
            import cv2  # noqa: F401
            opencv_ready = True
        except ImportError:
            pass
    if not ffmpeg_ready and not opencv_ready:
        print(
            "error: neither FFmpeg nor OpenCV is available. Install FFmpeg "
            "(https://ffmpeg.org/download.html) or run: python -m pip install opencv-python",
            file=sys.stderr,
        )
        return EXIT_NO_BACKEND

    os.makedirs(args.out, exist_ok=True)
    probe = probe_with_ffprobe(args.video)
    fps = frame_rate_value(probe.get("r_frame_rate")) or 0.0
    width = int(probe.get("width") or 0)
    height = int(probe.get("height") or 0)
    duration = float(probe.get("duration") or 0.0)

    backend = "ffmpeg"
    if ffmpeg_ready:
        files = extract_with_ffmpeg(args.video, args.out, args.interval, args.start, args.end)
    else:
        backend = "opencv"
        files, fps, count = extract_with_opencv(args.video, args.out, args.interval, args.start, args.end)
        if not duration and fps:
            duration = count / fps
        if not width or not height:
            import cv2
            capture = cv2.VideoCapture(args.video)
            width = int(capture.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
            height = int(capture.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
            capture.release()

    if not files:
        print("error: no frames decoded; no artifacts were written", file=sys.stderr)
        return EXIT_NO_FRAMES

    sheet_written = False
    if args.sheet:
        sheet_written = write_contact_sheet(args.out, files, max(1, args.columns))

    metadata = {
        "video": os.path.abspath(args.video),
        "generated_at": datetime.utcnow().isoformat() + "Z",
        "duration_seconds": duration,
        "fps": fps,
        "width": width,
        "height": height,
        "interval_seconds": args.interval,
        "start_seconds": args.start,
        "end_seconds": args.end,
        "frame_count": len(files),
        "frames": [{"file": name, "time": round(args.start + i * args.interval, 3)} for i, name in enumerate(files)],
        "backend": backend,
        "contact_sheet": "contact-sheet.png" if sheet_written else None,
    }
    with open(os.path.join(args.out, "metadata.json"), "w", encoding="utf-8") as handle:
        json.dump(metadata, handle, indent=2)
        handle.write("\n")

    print("Extracted {0} frames with {1} into {2}".format(len(files), backend, args.out))
    if args.sheet and not sheet_written:
        print("warning: contact sheet skipped (Pillow and NumPy unavailable)", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
