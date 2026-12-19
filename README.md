![Eight Second Echo. A clockwork performer and its echo leap across a moonlit stage.](assets/brand/repo-header.png)

# Eight Second Echo

Solve platform puzzles alongside echoes of your last eight seconds.

**Single-player** · TypeScript · Vite · Phaser · [MIT](LICENSE)

> **Development status — M0**
> The starter scene and automated checks are ready. The features below describe upcoming milestones. There is no published build yet.

You can reach the pressure plate in three seconds or the gate in six. Doing both takes too long. Stand on the plate until the bell, then let your echo hold it while you take the other route.

[Design guide](DESIGN.md) · [Room concept](assets/brand/one-echo.png) · [Social card](public/eight-second-echo-social.png)

## How a session plays

1. Move, jump and interact for eight seconds. A bell returns the room to its starting state.
2. Watch your recorded self follow its old path. Use that time to do something different.
3. Stack several echoes to coordinate lifts, moving platforms and gates. Clear a bad take or restart the room.

## Feel and controls

Clockwork stage sets, a bright solid player and patterned silhouettes for past takes. A visible eight-beat timeline makes the final second obvious without sound.

**Proposed controls** — Move with arrows or A/D, jump with Space, undo the last echo with Z and restart with R. Pause with Escape.

## Run the scaffold

Use Node.js 24 LTS and npm. Open the local URL printed by Vite. From the repository root run

```sh
npm ci
npm run dev
# In another terminal
scripts/accept.sh
```

`npm test` runs Node tests, `npm run lint` checks types and `npm run build` writes static files to `dist/`. Use `npm run preview` to inspect that build.

Open the [timing study](assets/brand/timing.html) locally in a browser to scrub the second take. It illustrates plate contact and the eight-beat countdown with scripted poses.

## First playable build

Cross a gate held by a replay of your previous eight-second take. Show the live player, echo and time remaining. Reset cleanly.

## Roadmap

- **M1** · One echo
- **M2** · Ensemble
- **M3** · Clockwork rooms
- **M4** · Encore

See the [build plan](docs/PLAN.md) for dependencies, the [issue tracker](https://github.com/Kodade/eight-second-echo/issues) for active work and the [orchestrator handoff](docs/HANDOFF.md) to start development.

## Technical direction

Phaser hosts the room. Record poses and switch interactions at 60 ticks per second. Replay immutable samples at their original ticks. Keep recorded bodies out of live-player collision resolution.

Planned browser home — `echo.kodade.com`. Serve a static build and cache local assets for offline play. Keep saves and records on the player's device. No sign-in, multiplayer, telemetry or game server. Bundle runtime resources locally.

## Contributing and license

Read [AGENTS.md](AGENTS.md) for the project layout and checks. Include a repeatable test and describe the playtest in each gameplay PR.

Original project code and assets use the [MIT license](LICENSE). Use original designs, sounds and names. Document imported material, sources and redistribution terms in [credits](CREDITS.md).
