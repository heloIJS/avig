# Video Forensics Protocol — Repository Guide

Normative protocol for the agent: `skills/avig/references/video-forensics-protocol.md`. This page explains how the repository supports it.

## Tool

`scripts/extract_frames.py` is optional. It samples frames through FFmpeg when available and falls back to uniform OpenCV sampling when OpenCV is installed. Without either, it exits with an actionable message and code 2.

```sh
python3 scripts/extract_frames.py --video demo.mp4 --out .avig/frames --interval 0.5 --sheet
```

Output contract:

- `<out>/frame_0000.jpg` … sequential JPEG frames with timestamp filename suffix.
- `<out>/contact-sheet.png` when `--sheet` is passed; columns controlled by `--columns`.
- `<out>/metadata.json` with video path, duration, fps, width, height, sample count, backend used.

All outputs land inside `.avig/`, which `.gitignore` excludes.

## Evidence rules

Every forensic claim maps to a frame timestamp. Classify each claim `observed` or `inferred`. Use hex colors sampled from flat regions, not eyeballed names. Convert feel words into numbers: frames of hitstop, pixels of knockback, milliseconds of buffer, multiples of body height for jump apex.

## Minimum sample set

`0s`, `10%`, `25%`, `50%`, `75%`, `90%`, plus every visible cut with a frame at `cut - 0.2s` and `cut + 0.2s`.

## Failure modes

| Condition | Behavior |
| --- | --- |
| Video missing | Stop; request a path or URL |
| FFmpeg missing, OpenCV present | Use OpenCV; set `backend: opencv` in metadata |
| Both missing | Exit 2 with install hint; agent continues with native inspection |
| Non-video file | Exit 3 before writing any output |
| Zero frames decoded | Exit 4; no empty artifacts left behind |
