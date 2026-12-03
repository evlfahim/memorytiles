import type { Cue, CueKind, Door, Level, Vec2 } from './types'

/** Deterministic PRNG (mulberry32). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hashSeed(level: number, salt = 0): number {
  let h = (level * 2654435761) ^ (salt * 40503) ^ 0x9e3779b9
  h = Math.imul(h ^ (h >>> 16), 2246822519)
  h = Math.imul(h ^ (h >>> 13), 3266489917)
  return (h ^ (h >>> 16)) >>> 0
}

const CUE_KINDS: CueKind[] = ['icon', 'color', 'marker']
const TAGS = ['red', 'blue', 'green', 'amber', 'violet', 'teal']

function inBoundsXY(v: Vec2, w: number, h: number): boolean {
  return v.x >= 0 && v.y >= 0 && v.x < w && v.y < h
}

function key(v: Vec2): string { return `${v.x},${v.y}` }

export function levelDims(level: number): { width: number; height: number } {
  const size = Math.min(6 + Math.floor((level - 1) / 2), 14)
  return { width: size, height: size }
}

export function levelDoorCount(level: number): number {
  return Math.min(2 + Math.floor((level - 1) / 2), 8)
}

export function levelCueCount(level: number): number {
  return Math.min(3 + level, 12)
}

/** Generate a deterministic level for the given 1-based level number. */
export function generateLevel(level: number, seed?: number): Level {
  const lvl = Math.max(1, Math.floor(level))
  const s = seed ?? hashSeed(lvl)
  const rand = mulberry32(s)
  const { width, height } = levelDims(lvl)

  const start: Vec2 = { x: 0, y: 0 }
  const goal: Vec2 = { x: width - 1, y: height - 1 }

  const occupied = new Set<string>([key(start), key(goal)])

  // walls: scattered interior tiles, never on start/goal
  const wallCount = Math.floor((width * height) / 9)
  const walls: Vec2[] = []
  let guard = 0
  while (walls.length < wallCount && guard++ < 500) {
    const v = { x: 1 + Math.floor(rand() * (width - 2)), y: 1 + Math.floor(rand() * (height - 2)) }
    if (occupied.has(key(v))) continue
    occupied.add(key(v))
    walls.push(v)
  }

  // doors: interior tiles
  const doorCount = levelDoorCount(lvl)
  const doors: Door[] = []
  guard = 0
  while (doors.length < doorCount && guard++ < 500) {
    const v = { x: 1 + Math.floor(rand() * (width - 2)), y: 1 + Math.floor(rand() * (height - 2)) }
    if (occupied.has(key(v))) continue
    occupied.add(key(v))
    const tag = TAGS[doors.length % TAGS.length]
    doors.push({ id: `door-${doors.length}`, pos: v, tag, open: false })
  }

  // cues: interior tiles, one per door tag (plus extras)
  const cueCount = levelCueCount(lvl)
  const cues: Cue[] = []
  guard = 0
  while (cues.length < cueCount && guard++ < 500) {
    const v = { x: 1 + Math.floor(rand() * (width - 2)), y: 1 + Math.floor(rand() * (height - 2)) }
    if (occupied.has(key(v))) continue
    occupied.add(key(v))
    const door = doors[cues.length % Math.max(1, doors.length)]
    const kind = CUE_KINDS[Math.floor(rand() * CUE_KINDS.length)]
    cues.push({ id: `cue-${cues.length}`, pos: v, kind, tag: door ? door.tag : TAGS[0], revealed: false })
  }

  return { seed: s, level: lvl, width, height, start, goal, walls, doors, cues }
}

export function isWall(level: Level, v: Vec2): boolean {
  return level.walls.some(w => w.x === v.x && w.y === v.y)
}

export function doorAt(level: Level, v: Vec2): Door | undefined {
  return level.doors.find(d => d.pos.x === v.x && d.pos.y === v.y)
}

export function cueAt(level: Level, v: Vec2): Cue | undefined {
  return level.cues.find(c => c.pos.x === v.x && c.pos.y === v.y)
}

export function inBounds(v: Vec2, level: Level): boolean {
  return inBoundsXY(v, level.width, level.height)
}
