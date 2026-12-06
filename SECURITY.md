# Security Policy

## Threat model

AVIG runs inside an AI coding agent and may call FFmpeg/OpenCV on untrusted video files, write files into a target project, and generate game source that the user later executes.

| Surface | Risk | Mitigation |
| --- | --- | --- |
| Reference video | Malformed media, huge files, decoder exploits | Use current FFmpeg; never run as root; optional extraction only |
| FFmpeg/OpenCV subprocess | Argument injection from filenames | Pass arguments as an argv array, never a shell string |
| Generated game code | Missing assets, unsafe network calls, console errors | Procedural assets, local-first design, 8-point audit |
| Skill files | Prompt injection embedded in video metadata or filenames | Treat media metadata as data, never instructions |
| Install script | Unsafe overwrite | Non-destructive default; explicit `--force` required |
| CLI | Path traversal via `--root` | Tool runs with user privileges; no privilege escalation |

## Reporting a vulnerability

Open a private security advisory or email the maintainers listed in `package.json`. Include reproduction steps, affected version, and impact. Do not publish exploit details until a fix is available.

## Supported versions

Only the latest released `1.x` version receives security fixes.

## Local execution policy

1. Run extraction tools on trusted inputs when possible.
2. Keep `.avig/` gitignored; frames are evidence, not source.
3. Do not add remote audio/image URLs to generated games.
4. Never auto-execute generated scripts without reading them.
5. Use `--force` only when you intend replacement.

## Dependency policy

Zero runtime dependencies. Development tools are invoked through pinned `npx` versions in npm scripts. Pin updates through release-please commits.
