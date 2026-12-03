import type { Cue, Door, GameState, Level, Vec2 } from './types'
import { cueAt, doorAt, inBounds, isWall, generateLevel } from './levels'

export type Direction = 'up' | 'down' | 'left' | 'right'

const DIRS: Record<Direction, Vec2> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}

export const MAX_MISTAKES = 10

export function createGame(level: Level): GameState {
  return {
    level,
    path: [{ ...level.start }],
    current: { ...level.start },
    moves: 0,
    mistakes: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    status: 'playing',
    history: [],
  }
}

function cloneLevel(level: Level): Level {
  return {
    ...level,
    start: { ...level.start },
    goal: { ...level.goal },
    walls: level.walls.map(w => ({ ...w })),
    doors: level.doors.map(d => ({ ...d, pos: { ...d.pos } })),
    cues: level.cues.map(c => ({ ...c, pos: { ...c.pos } })),
  }
}

function cloneState(state: GameState): GameState {
  return {
    ...state,
    level: cloneLevel(state.level),
    path: state.path.map(p => ({ ...p })),
    current: { ...state.current },
    history: state.history.map(h => ({ ...h, level: cloneLevel(h.level), path: h.path.map(p => ({ ...p })), current: { ...h.current }, history: [] })),
  }
}

function pushHistory(next: GameState, prev: GameState): GameState {
  const snapshot: GameState = {
    ...prev,
    level: cloneLevel(prev.level),
    path: prev.path.map(p => ({ ...p })),
    current: { ...prev.current },
    history: [],
  }
  next.history = [...prev.history.map(h => ({ ...h, level: cloneLevel(h.level), path: h.path.map(p => ({ ...p })), current: { ...h.current }, history: [] })), snapshot]
  return next
}

/** Reveal a cue by id; reveals matching doors (reroute). Returns new state. */
export function revealCue(state: GameState, cueId: string): GameState {
  if (state.status !== 'playing') return state
  const next = cloneState(state)
  const cue = next.level.cues.find(c => c.id === cueId)
  if (!cue || cue.revealed) return state
  cue.revealed = true
  next.score += 25
  for (const door of next.level.doors) {
    if (door.tag === cue.tag) door.open = true
  }
  return pushHistory(next, state)
}

/** Toggle a door open/closed by id. Returns new state. */
export function toggleDoor(state: GameState, doorId: string): GameState {
  if (state.status !== 'playing') return state
  const next = cloneState(state)
  const door = next.level.doors.find(d => d.id === doorId)
  if (!door) return state
  door.open = !door.open
  return pushHistory(next, state)
}

/** Step in a direction. Blocked moves count as mistakes. Returns new state. */
export function step(state: GameState, dir: Direction): GameState {
  if (state.status !== 'playing') return state
  const d = DIRS[dir]
  if (!d) return state
  const next = cloneState(state)
  const target = { x: next.current.x + d.x, y: next.current.y + d.y }
  const lvl = next.level

  if (!inBounds(target, lvl) || isWall(lvl, target)) {
    next.mistakes += 1
    next.streak = 0
    if (next.mistakes >= MAX_MISTAKES) next.status = 'lost'
    return pushHistory(next, state)
  }

  const door = doorAt(lvl, target)
  if (door && !door.open) {
    next.mistakes += 1
    next.streak = 0
    if (next.mistakes >= MAX_MISTAKES) next.status = 'lost'
    return pushHistory(next, state)
  }

  next.current = target
  next.path.push({ ...target })
  next.moves += 1
  next.streak += 1
  if (next.streak > next.bestStreak) next.bestStreak = next.streak
  next.score += 10 + next.streak * 2

  const cue = cueAt(lvl, target)
  if (cue && !cue.revealed) {
    cue.revealed = true
    next.score += 25
    for (const d2 of lvl.doors) {
      if (d2.tag === cue.tag) d2.open = true
    }
  }

  if (target.x === lvl.goal.x && target.y === lvl.goal.y) {
    next.status = 'won'
    next.score += 100 + next.streak * 5
  }
  if (next.status === 'playing' && next.mistakes >= MAX_MISTAKES) next.status = 'lost'
  return pushHistory(next, state)
}

/** Undo the last action. Returns new state (or same state if nothing to undo). */
export function undo(state: GameState): GameState {
  if (state.history.length === 0) return state
  const prev = state.history[state.history.length - 1]
  const history = state.history.slice(0, -1)
  return { ...prev, history: history.map(h => ({ ...h, level: cloneLevel(h.level), path: h.path.map(p => ({ ...p })), current: { ...h.current }, history: [] })) }
}

/** Reset the run to a fresh game on the same level. */
export function reset(state: GameState): GameState {
  return createGame(state.level)
}

export function score(state: GameState): number {
  return state.score
}

export function streak(state: GameState): number {
  return state.streak
}

export function isGoal(state: GameState): boolean {
  return state.current.x === state.level.goal.x && state.current.y === state.level.goal.y
}

export function pathLength(state: GameState): number {
  return state.path.length
}

export function openDoors(state: GameState): Door[] {
  return state.level.doors.filter(d => d.open)
}

export function revealedCues(state: GameState): Cue[] {
  return state.level.cues.filter(c => c.revealed)
}

/** Best-score persistence helpers (pure; storage injected). */
export const BEST_SCORE_KEY = 'memory-tiles:best-score'

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function loadBestScore(storage: StorageLike | null | undefined, key = BEST_SCORE_KEY): number {
  if (!storage) return 0
  try {
    const raw = storage.getItem(key)
    if (raw == null) return 0
    const n = Number(raw)
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
  } catch {
    return 0
  }
}

export function saveBestScore(storage: StorageLike | null | undefined, score: number, key = BEST_SCORE_KEY): number {
  const best = loadBestScore(storage, key)
  const next = Math.max(best, Math.floor(score))
  if (storage) {
    try { storage.setItem(key, String(next)) } catch { /* ignore */ }
  }
  return next
}

/** Advance to the next level (fresh run). */
export function nextLevel(state: GameState): GameState {
  return createGame(generateLevel(state.level.level + 1))
}
