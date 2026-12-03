import { describe, it, expect } from 'vitest'
import { generateLevel } from '../src/core/levels'
import { createGame, step, revealCue, toggleDoor, openDoors, revealedCues } from '../src/core/game'

describe('game core', () => {
  it('creates initial state at start', () => {
    const lvl = generateLevel(1)
    const s = createGame(lvl)
    expect(s.current).toEqual(lvl.start)
    expect(s.path).toHaveLength(1)
    expect(s.status).toBe('playing')
  })

  it('moves and records path', () => {
    const lvl = generateLevel(1)
    let s = createGame(lvl)
    // find a direction that is not wall/door-closed
    const dirs = ['right','down','left','up'] as const
    let moved = false
    for (const d of dirs) {
      const ns = step(s, d)
      if (ns.moves > s.moves) { s = ns; moved = true; break }
    }
    expect(moved).toBe(true)
    expect(s.path.length).toBe(2)
  })

  it('counts mistakes on blocked move', () => {
    const lvl = generateLevel(1)
    let s = createGame(lvl)
    const ns = step(s, 'up') // start at (0,0), up is out of bounds
    expect(ns.mistakes).toBe(1)
    expect(ns.moves).toBe(0)
  })

  it('revealCue reveals matching doors', () => {
    const lvl = generateLevel(1)
    let s = createGame(lvl)
    const cue = s.level.cues[0]
    const ns = revealCue(s, cue.id)
    expect(ns.level.cues.find(c => c.id === cue.id)?.revealed).toBe(true)
    const matching = ns.level.doors.filter(d => d.tag === cue.tag)
    expect(matching.every(d => d.open)).toBe(true)
  })

  it('toggleDoor flips open state', () => {
    const lvl = generateLevel(1)
    let s = createGame(lvl)
    const door = s.level.doors[0]
    const before = door.open
    const ns = toggleDoor(s, door.id)
    expect(ns.level.doors.find(d => d.id === door.id)?.open).toBe(!before)
  })

  it('does not mutate original state', () => {
    const lvl = generateLevel(1)
    const s = createGame(lvl)
    const before = s.level.doors[0].open
    toggleDoor(s, s.level.doors[0].id)
    expect(s.level.doors[0].open).toBe(before)
  })

  it('openDoors and revealedCues reflect state', () => {
    const lvl = generateLevel(1)
    let s = createGame(lvl)
    s = revealCue(s, s.level.cues[0].id)
    expect(revealedCues(s).length).toBeGreaterThan(0)
    expect(openDoors(s).length).toBeGreaterThan(0)
  })
})
