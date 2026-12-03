export interface Vec2 { x: number; y: number }

export type TileKind = 'floor' | 'wall' | 'start' | 'goal'

export type CueKind = 'icon' | 'color' | 'marker'

export interface Cue {
  id: string
  pos: Vec2
  kind: CueKind
  /** hue/icon identity used to match a door */
  tag: string
  revealed: boolean
}

export interface Door {
  id: string
  pos: Vec2
  /** tag matching the cue that reveals it */
  tag: string
  open: boolean
}

export interface Level {
  seed: number
  level: number
  width: number
  height: number
  start: Vec2
  goal: Vec2
  walls: Vec2[]
  doors: Door[]
  cues: Cue[]
}

export interface GameState {
  level: Level
  path: Vec2[]
  current: Vec2
  moves: number
  mistakes: number
  score: number
  streak: number
  bestStreak: number
  status: 'playing' | 'won' | 'lost'
  /** Snapshots of prior states (oldest first), each with history: []. */
  history: GameState[]
}
