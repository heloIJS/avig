# Video Forensics Protocol

Purpose: convert a video into reproducible engineering facts. Output of this protocol feeds section 1 of `GAME_BLUEPRINT.md`.

## 1. Acquire frames

Prefer native multimodal inspection. When unavailable or when timing must be exact:

```sh
python3 scripts/extract_frames.py \
  --video path/to/reference.mp4 \
  --out .avig/frames \
  --interval 0.5 \
  --sheet
```

Flags:

- `--interval` seconds between sampled frames. Use `0.5` for fast action, `1.0` for puzzle/strategy.
- `--sheet` writes a labeled contact sheet for scan-order review.
- `--fps` is used only if the tool falls back to uniform sampling without FFmpeg.
- `--start` / `--end` restrict the sampled window.

If FFmpeg is absent, the script exits with a clear message and non-zero code. Continue with native frames; record `timing_confidence: low` in the blueprint.

## 2. Sample schedule

Always capture:

| Point | Purpose |
| --- | --- |
| `0s` | Boot/splash, initial palette, loading style |
| `10%` | Title/menu, input prompt, aspect ratio |
| `25%` | Early active play, base mechanics |
| `50%` | Mid play, peak entity density |
| `75%` | Escalation or hazard variation |
| `90%` | Win/fail state, end card |
| every visible cut | State transition; sample `±0.2s` around it |

For rhythm games, sample on detected beat boundaries. For physics sandboxes, sample at the apex of motion and at impact.

## 3. Record schema

Write one row per observation:

```markdown
| id | time | observation | classification | confidence |
| --- | --- | --- | --- | --- |
| F-01 | 00:03.2 | Player sprite occupies ~8% screen height | observed | high |
```

`classification` is `observed` (visible in a frame) or `inferred` (deduced from motion). Never promote an inference to observed.

## 4. Seven analysis passes

1. **Genre, perspective, camera.** Name the genre. Label projection: 2D side, top-down, isometric/2.5D, perspective 3D. Estimate horizontal FOV for 3D. Note follow smoothing (rigid vs lerped), parallax layer count, zoom triggers, shake triggers and duration.
2. **Core loop.** Fill exactly: `Trigger -> Input -> Mechanics -> Feedback -> Progression -> Win/Fail`. Example: `Timer expires -> tap -> swipe matched lane -> particles + score chime -> speed increases -> miss limit ends run`.
3. **Timeline and states.** Build a state list: `BOOT`, `TITLE`, `PLAYING`, `PAUSED`, `STAGE_CLEAR`, `GAME_OVER`, `RESTART`. Record observed transition triggers and whether restart returns to title or directly to play.
4. **Entity inventory.** Table columns: name, role, hitbox shape, state variables, AI states, spawn rule, despawn rule. Include spawners and hazards even if they never appear in the first 10 seconds.
5. **Physics and game feel.** Measure jump height as multiples of player height, time to apex, gravity direction, hitstop in frames, knockback distance, dash cooldown, animation easing category, particle count per impact. Convert subjective words into numbers where possible.
6. **Visual DNA and HUD.** Sample 5–8 dominant colors from flat regions with a color picker; record hex codes. Record background complexity, lighting direction, typography category (pixel, geometric sans, serif, handwritten), HUD corner placement, and aspect ratio to two decimals.
7. **Audio.** If audio is reachable, note instrument family and BPM. If not, mark `not sampled` and design procedural cues from action timing. List cue names: `move`, `jump`, `impact`, `pickup`, `ui_confirm`, `ui_fail`, `ambience`, `beat`.

## 5. Cross-checks

- Aspect ratio from frame dimensions must match the HUD framing decision.
- Entity count at `50%` sets the performance budget for the renderer.
- Palette hexes must be reused verbatim in the game source, not approximated.
- Every state in the timeline must appear in the blueprint state diagram.
- If the video is a UI mini-game, prioritize layout and hit targets over physics fidelity.
- If the video is non-game motion, choose the closest interaction metaphor and say so explicitly.

## 6. Handoff

Produce a compact summary of 200–400 words plus the seven records. Paste it into blueprint section 1. Attach frame paths if the user needs to verify a claim.
