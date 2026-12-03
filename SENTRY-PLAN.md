# MemoryTiles

> A browser tile-matching runner where recalling memory cues reveals hidden doors and reroutes the path, turning memory into the core mechanic instead of a cosmetic score.

Task: MemoryTiles: browser tile-matching where memory cues reveal hidden doors and reroute the path; better than generic runners by making memory the mechanic #game #web _(idea from Jarvis)_

## Why it is better than what exists
- Generic runners that only test reflexes, because MemoryTiles makes recall decide the route
- Tile-map viewers that show paths but do not make memory change the level, because cues reveal doors and reroute the path
- GPU/tile-memory tools that optimize data movement, because MemoryTiles applies explicit tile-level state to gameplay

## Features
- Grid-based tile map with a visible player path and hidden doors
- Memory cues: icons, colors, and sound-free visual markers that reveal door states
- Doors toggle open/closed based on remembered cues and reroute the path
- Levels with increasing grid size, cue density, and door count
- Score, streak, and mistake tracking with a replayable run
- Undo/reset and localStorage best-score persistence
- Deterministic seeded level generation for reproducible tests
- Pure core logic separated from rendering for plugin reuse

## Stack
TypeScript + Vite + Vitest + plain DOM/Canvas, no paid services

## Becoming a plugin
Keep src/core pure (no DOM): export createGame, step, toggleDoor, revealCue, and level generator as an ESM API; the browser app is a thin UI shell, so the same core can be wrapped as a Sentry-workshop browser plugin or embedded widget.

## Steps
- [x] 1. npm create vite@latest memory-tiles -- --template vanilla-ts && cd memory-tiles && npm install && npm install -D vitest
- [x] 2. Add vitest config and a smoke test: npm test -- --run
- [x] 3. Create src/core/types.ts and src/core/levels.ts with seeded level generation; verify with npm test -- --run
- [x] 4. Implement src/core/game.ts: grid, player path, doors, cues, reveal/reroute rules; verify with npm test -- --run
- [x] 5. Add scoring and streak logic in core; verify with npm test -- --run
- [x] 6. Build src/ui/render.ts and src/main.ts to render the grid, path, doors, and cues in the browser; verify with npm run dev
- [x] 7. Add undo/reset and localStorage best-score persistence; verify with npm test -- --run
- [x] 8. Add level progression and a win/lose state; verify with npm test -- --run
- [x] 9. Add accessibility and keyboard controls (arrows, space, u); verify with npm run dev
- [x] 10. Add a small README and plugin entry point: npm run build
- [x] 11. Write README with how to run locally, how to test, and how to wrap src/core as an ESM plugin; verify with npm run build
- [x] 12. Fix main.ts announcement fall-through so blocked moves always announce 'Blocked' regardless of move count
- [x] 13. Make 'New run' persist/refresh best score and clear the announcement line
- [x] 14. Call persistBest() on keyboard 'u'/'r'/'n' handlers, not just arrows
- [ ] 15. Announce/log silent cue reveals on step in the UI and document undo-after-finish behavior in the README
