# Eight Second Echo build plan

[Game design](../README.md) · [Milestones](https://github.com/Kodade/eight-second-echo/milestones) · [Contributor guide](../AGENTS.md)

## First decision to test

The plate opens the gate only while occupied. A solo run leaves it behind. Stand on the plate until rollover, then let your echo hold it while you take the other route.

Start with **one echo**. Cross a gate held by a replay of your previous eight-second take. Show the live player, echo and time remaining. Reset cleanly. Use simple geometry until the central interaction is convincing. Collect a reproducible playtest before adding content.

## Delivery order

| ID | Deliverable | Depends on | Done when |
| --- | --- | --- | --- |
| M0 ✓ | Scaffold and acceptance checks | — | Run scripts/accept.sh and open the starter preview from a clean checkout. |
| M1 ✓ | One echo | M0 | Cross a gate held by a replay of your previous eight-second take. Show the live player, echo and time remaining. Reset cleanly. |
| M2 ✓ | Ensemble | M1 | Support three distinct echoes, undo and full rewind. Verify simultaneous plates and deterministic playback. |
| M3 ✓ | Clockwork rooms | M2 | Build a short sequence of rooms with lifts and timed hazards. Keep every room solvable after restarting. |
| M4 ✓ | Encore | M3 | Save best loop counts locally. Verify timing cues without sound, reduced motion, browser suspension and offline replay. |

Use one issue and PR per gameplay milestone. Parallelize independent work inside a milestone after agreeing on shared data and ownership. Update the checklist and README as features become playable.

## Implementation

TypeScript · Vite · Phaser

`index.html` hosts the page. `src/main.ts` owns rendering. Keep rules in `src/game/` with no DOM dependency. Use `tests/` for repeatable input traces.

Phaser hosts the room. Record poses and switch interactions at 60 ticks per second. Replay immutable samples at their original ticks. Keep recorded bodies out of live-player collision resolution.

Save versioned records locally. Verify empty, corrupt and older saves without overwriting recoverable data. Pause safely on lost focus. Use original assets and maintain [credits](../CREDITS.md).

## Acceptance

Run `scripts/accept.sh` in CI and locally. The suite checks all four actor assets and exercises replay, collision and input traces. Expand coverage alongside each feature.

**M1 regression cases** — Check exact tick 479 to 0 rollover, held inputs across reset, replay after a tab change and an echo staying on a pressure plate.

**Playtest** — Move with arrows or A/D, jump with Space, restart with R. Pause with Escape. Try a fresh start, pause and resume, failure and immediate retry. Record what felt controllable, what failed and the precise steps to reproduce it. Check frame pacing on real hardware before expanding visual effects.

**Ensemble** — Follow the [four-take route](../README.md#ensemble). Leave one plate empty and put two echoes on another. The bars must stay up. Miss a crossing with a full cast and check the same three recordings replay. Z removes the newest recording and returns to the start of that slot. R clears the entire cast and stays in Ensemble.

**Clockwork rooms** — Follow the [Fly Loft](../README.md#fly-loft) and [Final Press](../README.md#final-press) routes. The lift starts at tick 165 and reaches the ledge at 215. In Final Press, the path is safe from tick 300 through 399 inclusive. Run into the closed press on purpose, then retry. The take number and recorded plate hold should survive. Rewind with R and verify the lift, press and cast return to their initial states.

**M1 evidence · Studio · 2026-12-19** — Following the [two-take route](../README.md#one-echo) with scripted keyboard events in T3’s 1280 × 720 production preview cleared the gate with 1.33s left. A simulated blur froze the clock at 6.57s. The step lets you hold right against it before jumping. The 375 × 667 development preview kept the clock and instructions outside the scaled stage. Actual device frame pacing, physical tab switching and human playtesting remain unverified. The deterministic test reaches the plate center at tick 87, jumps on tick 168 of take two and wins at tick 373.

**M2 evidence · Studio · 2026-12-19** — Scripted keyboard input in the 1280 × 720 T3 production preview cleared Ensemble on take four with 1.57s left. The third take needs a stop on the ledge even though the gate opens while you stand there. The HUD now calls for a crossing only when the echoes alone hold all three plates. Checked room selection and stage layout at 375 × 667. Node tests compare all 480 samples across three retries and verify duplicate contacts, mid-crossing release, undo and rewind. Physical keyboard feel, device timing and human playtesting remain unverified.

**M3 evidence · Studio · 2026-12-19** — Scripted keyboard input in T3’s 1280 × 720 production preview rewound each room and cleared all four in sequence. Fly Loft finished with 1.18s remaining. Running straight through Final Press caused a hit at 3.58s. Retry kept the same echo on take two. Stopping just before the press and running at GO cleared it with 0.35s left. Checked room selection and the final panel at 375 × 667. Automated traces also restart each room mid-take and after winning. Hands-on play and hardware frame pacing remain unverified.

**M4 evidence · Studio · 2026-12-19** — At 1280 × 720 in T3, the production build reached Ready offline. Stopped the server, confirmed the port refused connections and opened `/index.html`. Scripted keys cleared One echo in two takes. The final beat was highlighted at 0.63s and cleared on rollover. Reopening `/` offline retained the record. Checked the win panel and menu at 375 × 667. Forcing the reduced-motion CSS rule held the diamond still as the timer advanced. Simulated freeze, pagehide and a 60-second frame gap paused the game. The gap preserved 4.82s until resume. T3 kept both preview tabs visible, so physical tab suspension and an OS-level reduced-motion switch remain unverified.

**Save format** — Each room uses `eight-second-echo:best:<roomId>` and a version 1 JSON object with a positive integer `takes`. Only a valid lower winning count replaces an existing score. Unknown, extended and corrupt records are left intact. The production cache is separate from local storage.

[Play on echo.kodade.com](https://echo.kodade.com/). The Cloudflare Pages project `eight-second-echo` uses direct uploads of the verified `dist/` directory. Pushing to main alone does not deploy. Verify the root page, offline installation and game assets after each upload.
