# MemoryTiles

A browser tile-matching runner where recalling memory cues reveals hidden doors and reroutes the path — memory is the mechanic, not a cosmetic score.

![Desktop screenshot](../docs/screenshots/desktop.png)

![Mobile screenshot](../docs/screenshots/mobile.png)

## Why it is better than the alternatives

| Alternative | Limitation | MemoryTiles |
| --- | --- | --- |
| Generic reflex runners | Only test reflexes | Recall decides the route — cues reveal doors and reroute the path |
| Tile-map viewers | Show paths but memory doesn't change the level | Memory cues toggle doors and reroute the path mid-run |
| GPU/tile-memory tools | Optimize data movement | Applies explicit tile-level state to gameplay |

## Features

- Grid-based tile map with a visible player path and hidden doors
- Memory cues (icons, colors, visual markers) that reveal door states
- Doors toggle open/closed based on remembered cues and reroute the path
- Levels with increasing grid size, cue density, and door count
- Score, streak, and mistake tracking with a replayable run
- Undo/reset and localStorage best-score persistence
- Deterministic seeded level generation for reproducible tests
- Pure core logic separated from rendering for plugin reuse

## Install and run

```bash
cd memory-tiles
npm install
npm run dev
```

Then open the printed local URL (default http://localhost:5173).

## Tests

```bash
npm test -- --run
```

## Build

```bash
npm run build
```

## How to play

- Arrow keys / WASD: step the player
- Space: recall the current cue / toggle the current door
- `u`: undo · `r`: reset · `n`: next level (when won/lost)

Reach the goal tile. Blocked moves and missed cues cost mistakes; 10 mistakes lose the run.

### Silent cue reveals

Stepping onto a tile with a hidden cue reveals it automatically (and opens matching doors). The announcement line reports this (e.g. "Moved right · Cue alpha revealed") so the reveal is not silent.

### Undo after finish

`undo()` does not check the run status: undoing after a win/loss reverts the finished run back to `playing` (the previous snapshot is restored). This is intentional — you can step back and keep playing — but the UI does not add a special message; the announcement line is left unchanged. Use Reset or New run to start fresh.

## Plugin entry point (src/core)

The game logic is pure TypeScript with no DOM dependencies. It is exported as an ESM module from `src/core/index.ts`:

```ts
import {
  createGame, step, revealCue, toggleDoor, undo, reset, nextLevel,
  generateLevel, score, streak, loadBestScore, saveBestScore,
} from 'memory-tiles/core'
```

(or directly from `src/core/index.ts`). The browser app in `src/main.ts` is a thin UI shell over this core, so the same core can be wrapped as a Sentry-workshop browser plugin or embedded widget.

> Note: `exports`/`main`/`types` point at the TypeScript source (`./src/core/index.ts`). Bundler consumers (Vite, webpack, esbuild) handle this directly; plain Node needs a TS loader (e.g. `tsx`, `ts-node`, or a build step).

### API sketch

- `generateLevel(level: number, seed?: number): Level` — deterministic seeded level generation
- `createGame(level: Level): GameState`
- `step(state, dir): GameState` — move; reveals cues on step; reroutes on door reveal
- `revealCue(state, cueId): GameState` · `toggleDoor(state, doorId): GameState`
- `undo(state): GameState` · `reset(state): GameState` · `nextLevel(state): GameState`
- `score(state)` · `streak(state)` · `loadBestScore(storage)` · `saveBestScore(storage, score)`

All functions are immutable: they return new `GameState` objects and never mutate inputs.
