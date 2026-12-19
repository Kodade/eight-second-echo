# Eight Second Echo

Solve platform puzzles alongside echoes of your last eight seconds. Four rooms are playable locally through M4. Track progress in [Cairn](https://cairn.kodade.com/projects/18/boards/18). Start with [the handoff](docs/HANDOFF.md) and verify the [milestone plan](docs/PLAN.md) against current issues and source.

## Local workflow

Use Node.js 24 LTS and npm. Open the local URL printed by Vite.

```sh
npm ci
npm run dev
# In another terminal
scripts/accept.sh
```

`npm test` runs Node tests, `npm run lint` checks types and `npm run build` writes static files to `dist/`. Use `npm run preview` to inspect that build.

## Architecture

Use the [design guide](DESIGN.md) and [timing study](assets/brand/timing.html) for visual reference. Drive replay and gate state from the simulation.

`index.html` hosts the page. `src/game/sequence.ts` defines room order and titles. `src/game/records.ts` validates local bests. `scripts/build-offline.mjs` generates the production service worker from `scripts/sw.js` and the build output. `src/main.ts` handles input and the HUD. `src/stage.ts` draws the room. Keep rules in `src/game/` with no DOM dependency. Use `tests/` for repeatable input traces.

Phaser hosts the room. Record poses and switch interactions at 60 ticks per second. Replay immutable samples at their original ticks. Keep recorded bodies out of live-player collision resolution.

## Review

- Check exact tick 479 to 0 rollover, held inputs across reset, replay after a tab change and simultaneous plate contact. Check undo, full rewind and stable echo slots through retries. Solve every room after rewinding. Check lift boarding, press boundaries and retry after a hit.
- Extend `scripts/accept.sh` as behavior lands. Keep checks reproducible on a clean clone.
- Record actual devices, resolution, performance and playtest observations separately from automated results.
- Preserve single-player offline operation, local saves and MIT distribution. Keep runtime assets local and record their provenance.
- Work in this repository alone. Keep credentials, signing, hosting and releases out of gameplay changes.
