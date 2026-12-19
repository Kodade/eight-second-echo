![Eight Second Echo. A clockwork performer and its echo leap across a moonlit stage.](assets/brand/repo-header.png)

# Eight Second Echo

Solve platform puzzles alongside echoes of your last eight seconds.

**Single-player** · TypeScript · Vite · Phaser · [MIT](LICENSE)

> **M4 · Encore** is playable locally with a keyboard. All four rooms support personal bests and offline play. There is no published build yet.

Stand on the plate until the clock resets. On the next take, let your echo hold the gate open while you jump onto the ledge and run through.

[Design guide](DESIGN.md) · [Room concept](assets/brand/one-echo.png) · [Social card](public/eight-second-echo-social.png)

## How a session plays

1. Move, jump and interact for eight seconds. The clock returns the room to its starting state.
2. Watch your recorded self follow its old path. Use that time to do something different.
3. One echo keeps the latest recording. Ensemble keeps three. Fly Loft and Final Press keep your first full take. If you miss the gate with a full cast, try again with the same echoes.

## Feel and controls

Clockwork stage sets, a bright solid player and patterned silhouettes for past takes. A visible eight-beat timeline makes the final second obvious without sound.

Move with arrows or A/D, jump with Space and rewind the whole room with R. In every room except One echo, press Z during play to remove the latest echo and start that take again. Earlier echoes keep their numbers and patterns. Pause or resume with Escape. Switching away pauses the game until you resume.

## Run locally

Use Node.js 24 LTS and npm. Open the local URL printed by Vite. From the repository root run

```sh
npm ci
npm run dev
# In another terminal
scripts/accept.sh
```

`npm test` runs Node tests, `npm run lint` checks types and `npm run build` writes static files to `dist/`. Use `npm run preview` to inspect that build.

Open the [timing study](assets/brand/timing.html) locally in a browser to scrub the second take. It illustrates plate contact and the eight-beat countdown with scripted poses.

## Personal bests and offline play

Clearing a room saves the lowest winning take count in this browser for this site. The room selector shows your best beside each completed room. Rewinding clears the cast and keeps your records. A reload starts a new game. If storage is blocked or the record format is unfamiliar, play continues without replacing that record.

Run `npm run build` followed by `npm run preview`. Open the printed localhost address and wait for **Ready offline**. You can then stop the server and reopen the same address in the same browser. Use the site root or `/index.html` without a query string. Browser storage eviction or clearing site data can remove cached files and scores.

Offline caching requires a production build on localhost or HTTPS with service workers enabled. Close all game tabs to let a downloaded update take over. The development server skips registration.

The clock, gate and press give visual cues without sound. Reduced motion keeps the diamond centered on each beat. After a long interruption, choose **Resume** to continue from the same tick.

## One echo

1. Choose Play. Hold D for about 1.45 seconds. Release it when the gate opens and wait on the plate.
2. When Take 2 starts, hold D. Press Space against the step and keep moving right until the completion panel appears.
3. Try the same jump without recording a plate hold. The gate should block you. Press R to retry.

## Ensemble

Select **Ensemble** and press **Play**. Fill the three numbered slots by standing on a different plate until each take ends.

1. Walk right for about 1.45 seconds to plate A. Stop when the plate lights up.
2. Walk right for about 2.33 seconds to plate B, just before the step.
3. Run right, jump at the step and stop on plate C, on the ledge.
4. Keep running right and jump at the step again. Cross while the mint, lilac and gold echoes hold all three plates.

If an echo misses its mark, press Z to remove it. Repeat to undo earlier takes. Pause and choose **Room select** to switch rooms and start fresh.

## Fly Loft

Record the brass plate just as you did in One echo. When the next take starts, hold right. The platform rises under your feet and carries you to the ledge. Keep moving to reach the gate. If you miss the lift, try again on the next take with the same echo.

## Final Press

Record the plate and ride the lift. Stop on the ledge just before the striped press. When **GO** appears at 3.00 seconds remaining, hold right through the gate. The marker below the press shows the safe interval.

If the press catches you, **Retry take** keeps your recorded echo and starts the current take at 8.00 seconds. Press **R** to erase the echo and start the room from scratch.

Choose **Next** after clearing a room to continue in order. Each room starts with an empty cast. All four are also available from the title screen.

See the [playtest notes](docs/PLAN.md#acceptance) and [Cairn board](https://cairn.kodade.com/projects/18/boards/18).

## Roadmap

- **M1** · One echo ✓
- **M2** · Ensemble ✓
- **M3** · Clockwork rooms ✓
- **M4** · Encore ✓

See the [build plan](docs/PLAN.md) for dependencies, the [issue tracker](https://github.com/Kodade/eight-second-echo/issues) for active work and the [orchestrator handoff](docs/HANDOFF.md) for verification steps.

## Technical direction

Phaser hosts the room. Record poses and switch interactions at 60 ticks per second. Replay immutable samples at their original ticks. Keep recorded bodies out of live-player collision resolution.

Planned browser home — `echo.kodade.com`. Serve a static build and cache local assets for offline play. Keep saves and records on the player's device. No sign-in, multiplayer, telemetry or game server. Bundle runtime resources locally.

## Contributing and license

Read [AGENTS.md](AGENTS.md) for the project layout and checks. Include a repeatable test and describe the playtest in each gameplay PR.

Original project code and assets use the [MIT license](LICENSE). Use original designs, sounds and names. Document imported material, sources and redistribution terms in [credits](CREDITS.md).
