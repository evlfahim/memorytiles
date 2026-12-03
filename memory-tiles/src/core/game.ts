import type { Cue, Door, GameState, Level, Vec2 } from './types'
import { cueAt, doorAt, inBounds, isWall } from './levels'

export type Direction = 'up' | 'down' | 'left' | 'right'

const DIRS: Record<Direction, Vec2> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}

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
  }
}

/** Reveal a cue by id; reveals matching doors (reroute). Returns new state. */
export function revealCue(state: GameState, cueId: string): GameState {
  if (state.status !== 'playing') return state
  const next = cloneState(state)
  const cue = next.level.cues.find(c => c.id === cueId)
  if (!cue || cue.revealed) return state
  cue.revealed = true
  next.score += 25
  // reveal matching doors
  for (const door of next.level.doors) {
    if (door.tag === cue.tag) door.open = true
  }
  return next
}

/** Toggle a door open/closed by id. Returns new state. */
export function toggleDoor(state: GameState, doorId: string): GameState {
  if (state.status !== 'playing') return state
  const next = cloneState(state)
  const door = next.level.doors.find(d => d.id === doorId)
  if (!door) return state
  door.open = !door.open
  return next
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
    return next
  }

  const door = doorAt(lvl, target)
  if (door && !door.open) {
    next.mistakes += 1
    next.streak = 0
    return next
  }

  next.current = target
  next.path.push({ ...target })
  next.moves += 1
  next.streak += 1
  if (next.streak > next.bestStreak) next.bestStreak = next.streak
  next.score += 10 + next.streak * 2

  // stepping on a cue reveals it (and its matching doors)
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
  return next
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
