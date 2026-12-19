# Eight Second Echo

![A clockwork performer leaps in front of a glowing dial with a mint echo one stride behind.](assets/brand/repo-header.png)

**Curtain Call** · A tiny actor gets eight seconds on a clockwork stage. Each time the bell rings, the company grows by one. The audience should understand who they control, what their earlier performance is doing and how much time remains.

## The first room

![Take two at 4.50 seconds remaining. A striped echo holds the plate. A bright line connects it to the open gate as the performer stands on the ledge.](assets/brand/one-echo.png)

This is a target illustration for [M1](docs/PLAN.md). The playable room uses simple geometry and the two local actor SVGs. Keep the geometry, labels and clock independent of the illustration.

- Use an 800 × 400 logical stage. Keep the entire route in frame. The upper 60 units hold the take, eight beats and time remaining. Keep the lower 60 free for a short status line.
- In this example, take two has reached tick 210. Echo 1 stands at x 216 on the plate. The live actor has landed on the ledge at x 423. Three and a half beats have elapsed. The right-hand gate is open.
- Put a pale solid edge on every landable surface. Keep brass trim and stars below it. Give scenery softer edges and lower contrast. Keep arches, bridge rails and flying scenery clear of the collision silhouette.
- An idle plate is raised, its wire is dashed and the gate has bars. On contact, lower the cap, draw a continuous wire with chevrons, remove the bars and show an arrow and **Open**. Update these together on the simulation tick. Never delay clearance for an animation.
- Use the same contact rule as [the loop](src/game/loop.ts). The sample plate accepts feet from x 180 inclusive to x 252 exclusive. The scarf, winding loop, name tags and glow have no collision area.

### Cast

| Role | Silhouette | At a glance |
| --- | --- | --- |
| [You](assets/brand/performer.svg) | Solid enamel face, dark outline and two vertical eyes | Orange scarf and **You** above the head |
| [Echo 1](assets/brand/echo-1.svg) | Mint face, diagonal bands across the scarf and coat | **Echo 1** and the same stripe on its replay indicator |
| [Echo 2](assets/brand/echo-2.svg) and [Echo 3](assets/brand/echo-3.svg) | Lilac dots and gold crosshatch respectively | Keep the numbers and patterns stable for the life of each recording |

The standing references are 56 × 50 SVGs. Align the feet at (39, 48) before scaling. Leave space behind the head for the scarf. Draw old takes first and the live actor last. When poses coincide, keep one live outline and move the echo tag aside or collapse it into its numbered indicator. Keep the live tag readable.

Replay immutable poses and interactions. A recorded actor can hold a plate. It cannot shove the current performer. Test collisions at both plate edges with the scarf facing each way.

### Eight beats

Use the simulation clock for every cue. At 60 Hz, one take runs from tick 0 through 479. The next sample is tick 0 of the next take. Each segment represents 60 ticks. Fill completed segments in gold and underline the active segment. A diamond marks progress within it. Show remaining seconds as `(480 - tick) / 60` to two decimals. At tick 479 the display reads **0.02s**.

At tick 420, outline the final beat and turn the bell and digits gold. On wrap, reset the bar, advance the take count and reveal the newly recorded actor together. Pair the bell with a visible change even when muted. Pause on lost focus and resume from the same tick without consuming elapsed wall time. Reduced motion removes scarf trails, parallax, pulses and decorative gear motion. Keep the clock, contact and gate changes immediate.

## Clockwork rooms

Fly Loft and Final Press raise the ledge to y 180. The brass chevrons mark the lift. Its top edge tracks the rider’s feet. In Final Press, the striped column blocks the path until it retracts. Pair STOP and GO with the moving marker below the crossing. The marker and safe interval use the same simulation ticks as collision detection.

## Identity

[Wordmark](assets/brand/wordmark.svg) · [Performer mark](assets/brand/mark.svg) · [Original painting](assets/brand/curtain-call.png) · [Sharing card](public/eight-second-echo-social.png)

The clock replaces the final O. Its inner ring repeats the outline in mint. The small figure eight below the title lies on its side. Leave one small capital's height clear around the lettering and keep both lines together. Use the face below 200 CSS pixels of available width. Keep the stars and winding loop on large icons. The [favicon](public/icons/favicon.svg) simplifies the face and drops the glints.

| Token | Value | Use |
| --- | --- | --- |
| Midnight | `#100D24` | Page, title field, outlines and high-contrast button text |
| Velvet | `#292047` | Backstage rails, unfilled beats and pause panel |
| Enamel | `#FFF1CD` | Live face, title, platform edges and primary text |
| Brass | `#FFC16E` | Time, start action and fine ornament |
| Scarf | `#FF652F` | Live actor accent, reserved for movement |
| Afterimage | `#83F6DD` | First replay, active connection and focus ring |
| Wisteria | `#B3A4FF` | Secondary labels, inactive circuits and second replay |

Use **Outfit** 600 for headings, buttons and short tags, 400 for body copy. Use **IBM Plex Mono** 600 for tick counts, keycaps and time. Fallbacks are system-ui and ui-monospace. The wordmark is drawn as paths. No font install is needed for the artwork. Use fallbacks until licensed files and notices are included locally. Target 32/36 px headings, 16/24 body and 14/20 minimum for controls. Use tabular digits with a fixed-width slot for the timer.

## Web page at echo.kodade.com

1. Lead with the picture and a single **Play** action. Place the vector title against the left shadow of the painting. Under it use “Record eight seconds. Let your echo hold the plate.” Keep **How to play** beside Play and the arcade return link in the upper left. Keep the painting separate from the live text and controls.
2. On wide screens, center a stage up to 1200 CSS pixels wide with a 2:1 viewport. On narrow screens, show the performers above the title and controls. Reframe the painting around 68% horizontally. Never crop the playable stage. Below 640 px move the timer and status into readable HTML rails outside the scaled world and suppress duplicate canvas labels. Keep page margins at least 16 px.
3. On start, give the stage keyboard focus. Show **← → / A D** to move, **Space** to jump, **R** to restart and **Esc** to pause. Use **Z** to undo the newest recording in Ensemble. Include a visible pause control. Return focus after closing instructions or pause. Use 44 × 44 CSS pixel targets and a 3 px mint focus ring with a dark gap.
4. Use a quiet dark panel for pause and completion. Lead with **Resume** or the next available action. Show best takes only when local records exist. Announce discrete plate, gate and take changes in text. Keep the per-tick timer out of live regions.

## Asset handoff

- [Repository banner](assets/brand/repo-header.png) is 1600 × 500. The sharing card is 1200 × 630. Both include the title. Use the unlettered painting for responsive page art.
- [Controls](public/icons/controls.svg) and [room symbols](public/icons/instruments.svg) use 24-unit views and currentColor. The latter contains `take`, `echo`, `bell`, `plate`, `gate`, `undo` and `rewind`. Pair icon-only buttons with accessible names.
- [Icons](public/icons/) include PNG sizes 16, 32, 180, 192, 512 and 1024. Keep the large square artwork unmasked for platform cropping. See [credits](CREDITS.md) for sources.
- Review the room in grayscale, muted and with reduced motion. Check tick 479 → 0, a held jump on reset, pause on tab change and a full take on the plate. Verify keyboard reachability, phone-width text and local offline resources separately from the visual study.
