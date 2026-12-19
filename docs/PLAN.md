# Eight Second Echo build plan

[Game design](../README.md) · [Milestones](https://github.com/Kodade/eight-second-echo/milestones) · [Contributor guide](../AGENTS.md)

## First decision to test

You can reach the pressure plate in three seconds or the gate in six. Doing both takes too long. Stand on the plate until the bell, then let your echo hold it while you take the other route.

Start with **one echo**. Cross a gate held by a replay of your previous eight-second take. Show the live player, echo and time remaining. Reset cleanly. Use simple geometry until the central interaction is convincing. Collect a reproducible playtest before adding content.

## Delivery order

| ID | Deliverable | Depends on | Done when |
| --- | --- | --- | --- |
| M0 | Scaffold and acceptance checks | — | Run scripts/accept.sh and open the starter preview from a clean checkout. |
| M1 | One echo | M0 | Cross a gate held by a replay of your previous eight-second take. Show the live player, echo and time remaining. Reset cleanly. |
| M2 | Ensemble | M1 | Support three distinct echoes, undo and full rewind. Verify simultaneous plates and deterministic playback. |
| M3 | Clockwork rooms | M2 | Build a short sequence of rooms with lifts and timed hazards. Keep every room solvable after restarting. |
| M4 | Encore | M3 | Save best loop counts locally. Verify timing cues without sound, reduced motion, browser suspension and offline replay. |

Use one issue and PR per gameplay milestone. Parallelize independent work inside a milestone after agreeing on shared data and ownership. Update the checklist and README as features become playable.

## Implementation

TypeScript · Vite · Phaser

`index.html` hosts the page. `src/main.ts` owns rendering. Keep rules in `src/game/` with no DOM dependency. Use `tests/` for repeatable input traces.

Phaser hosts the room. Record poses and switch interactions at 60 ticks per second. Replay immutable samples at their original ticks. Keep recorded bodies out of live-player collision resolution.

Save versioned records locally. Verify empty, corrupt and older saves without overwriting recoverable data. Pause safely on lost focus. Use original assets and maintain [credits](../CREDITS.md).

## Acceptance

Run `scripts/accept.sh` in CI and locally. M0 checks project integrity. Expand coverage alongside each feature.

**M1 regression cases** — Check exact tick 479 to 0 rollover, held inputs across reset, replay after a tab change and an echo staying on a pressure plate.

**Playtest** — Move with arrows or A/D, jump with Space, undo the last echo with Z and restart with R. Pause with Escape. Try a fresh start, pause and resume, failure and immediate retry. Record what felt controllable, what failed and the precise steps to reproduce it. Check frame pacing on real hardware before expanding visual effects.

Planned browser home — `echo.kodade.com`. Serve a static build and cache local assets for offline play. Release packaging, public deployment and DNS are separate decisions.
