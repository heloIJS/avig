# Artifact Format Guide

Every AVIG run produces the same artifact set inside the target game project.

## `.avig/frames/`

Sequential frame images named `frame_%04d_<mmss>.jpg`. Gitignored. Used only as forensic evidence. Keep originals until the audit passes; delete afterward if desired.

## `.avig/contact-sheet.png`

Labeled grid of sampled frames. Columns default to four. Used for fast visual scan and palette sampling.

## `.avig/metadata.json`

```json
{
  "video": "demo.mp4",
  "duration_seconds": 32.4,
  "fps": 30,
  "width": 1280,
  "height": 720,
  "interval_seconds": 0.5,
  "frame_count": 65,
  "backend": "ffmpeg"
}
```

## `GAME_BLUEPRINT.md`

Seven-section engineering contract. See `docs/blueprint-spec.md`. Written before source code. Committed with the game.

## Game source tree

Stack-specific. Must include a README with exact launch commands and a control list. Must not reference missing assets.

## `AUDIT.md`

```markdown
# AVIG Fidelity Audit

| # | Point | Score | Evidence |
| --- | --- | --- | --- |
| 1 | Core loop and rules faithfulness | 9/10 | rules.js lines 12-60 match blueprint loop |
| 2 | Infrastructure fit and architecture cleanliness | 9/10 | eight modules, no cross imports |
| 3 | Physics, controls and game feel | 8/10 | jump apex 2.4 body heights |
| 4 | Visual, palette and aspect-ratio fidelity | 9/10 | palette matches five sampled hexes |
| 5 | State machine and restart integrity | 8/10 | three restarts, listener count stable |
| 6 | Audio feedback and safe AudioContext unlocking | 9/10 | gesture handler in audio/synth.js |
| 7 | Runtime hygiene | 10/10 | zero console errors, HTTP 200 |
| 8 | Verification evidence | 9/10 | `npm run smoke` exit 0 |

Verdict: PASS
Blockers: none
```

## `.avig/session.json` (optional)

Agent-local scratch record of answers from the Q&A gate and selected overrides. Gitignored. Never required at game runtime.
