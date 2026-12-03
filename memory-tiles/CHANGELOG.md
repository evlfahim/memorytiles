# Changelog

## 0.1.0

Initial release.

- Grid-based tile map with visible player path and hidden doors
- Memory cues (icons, colors, visual markers) that reveal door states
- Doors toggle open/closed based on remembered cues and reroute the path
- Level progression with increasing grid size, cue density, and door count
- Score, streak, and mistake tracking with a replayable run
- Undo/reset and localStorage best-score persistence
- Deterministic seeded level generation
- Pure core logic (`src/core`) separated from rendering for plugin reuse
- Keyboard controls (arrows/WASD, space, u, r, n) and accessibility announcements
