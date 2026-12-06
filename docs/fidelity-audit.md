# Fidelity Audit — Repository Guide

Normative rubric: `skills/avig/references/fidelity-audit.md`. Every generated game ships an `AUDIT.md` using the same eight points.

## Points

1. Core loop and rules faithfulness.
2. Infrastructure fit and architecture cleanliness.
3. Physics, controls and game feel.
4. Visual, palette and aspect-ratio fidelity.
5. State machine and restart integrity.
6. Audio feedback and safe AudioContext unlocking.
7. Runtime hygiene.
8. Verification evidence.

## Score rule

Score each point `/10`. Attach one line of evidence: a file reference, a command output, or a screenshot path. A score under 7 blocks completion unless the blocker is written explicitly. Overall verdict is PASS only when all eight points reach 7 or higher.

## Restart stress test

Restart three times from game over, then pause and resume twice. Watch for duplicate event listeners, growing audio node counts, orphaned timers, and stale entities. A single `reset()` entry point is the expected mitigation.

## Evidence standard

"Looks fine" is not evidence. Use an executed command: a dev-server HTTP 200, a headless browser smoke test, a Godot headless import, a Pygame launch log, or a build output. Record the command and its observed result in `AUDIT.md`.
