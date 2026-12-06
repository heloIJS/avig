# 8-Point Fidelity and Infrastructure Audit

Run this audit before delivering any generated game. Write results to `AUDIT.md` in the game project. Score each point `/10` and attach one line of concrete evidence. A score below 7 requires a fix or an explicit blocker statement.

## 1. Core loop and rules faithfulness

Compare the implemented trigger, input, mechanics, feedback, progression, and win/fail chain against blueprint section 1. Verify each link exists in code. Evidence: file and line reference for each link.

## 2. Infrastructure fit and architecture cleanliness

Check that the chosen stack matches the video evidence and that modules have hard boundaries: core loop, state machine, input, physics, entities, renderer, audio, HUD. Evidence: module tree plus one sentence per boundary.

## 3. Physics, controls and game feel

Verify fixed timestep, dt clamp, coyote time and buffer when relevant, jump arc, hitstop, knockback, cooldowns, and easing. Evidence: constants in source and one observed in-game behavior.

## 4. Visual, palette and aspect-ratio fidelity

Compare a screenshot of the running game with reference frames. Check sampled hex palette reuse, typography category, HUD placement, framing, and aspect ratio. Evidence: screenshot path and palette diff list.

## 5. State machine and restart integrity

Restart three times in a row from `GAME_OVER`, then pause/resume twice. Confirm no leaked timers, listeners, audio nodes, entities, or stale score. Evidence: resource count before and after restarts, or code path showing a single `reset()`.

## 6. Audio feedback and safe AudioContext unlocking

Click the first user gesture and verify audio starts without console warnings. Verify each cue (`move`, `jump`, `impact`, `pickup`, `ui_confirm`, `ui_fail`, `ambience`/`beat`) fires. Evidence: gesture handler location and cue list.

## 7. Runtime hygiene

Run the game and confirm zero console errors, zero NaN/Infinity state values, zero 404 requests, and no missing local files. Evidence: exact console output or a headless smoke-test log.

## 8. Verification evidence

Provide an executed command and its result. Acceptable evidence: `node --check` plus a dev-server HTTP 200, a headless browser smoke test, a Godot headless import run, a Pygame launch log, or a build output. Never claim "works" from code inspection alone.

## Scorecard template

```markdown
| # | Point | Score | Evidence |
| --- | --- | --- | --- |
| 1 | Core loop and rules faithfulness | /10 | |
| 2 | Infrastructure fit and architecture cleanliness | /10 | |
| 3 | Physics, controls and game feel | /10 | |
| 4 | Visual, palette and aspect-ratio fidelity | /10 | |
| 5 | State machine and restart integrity | /10 | |
| 6 | Audio feedback and safe AudioContext unlocking | /10 | |
| 7 | Runtime hygiene | /10 | |
| 8 | Verification evidence | /10 | |

Verdict: PASS / FAIL
Blockers:
```
