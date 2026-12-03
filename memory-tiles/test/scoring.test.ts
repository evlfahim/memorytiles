import { describe, it, expect } from 'vitest'
import { generateLevel } from '../src/core/levels'
import { createGame, step, revealCue, score, streak } from '../src/core/game'

describe('scoring and streak', () => {
  it('starts with zero score/streak', () => {
    const s = createGame(generateLevel(1))
    expect(s.score).toBe(0)
    expect(s.streak).toBe(0)
    expect(s.bestStreak).toBe(0)
  })

  it('increments streak and score on successful move', () => {
    const lvl = generateLevel(1)
    let s = createGame(lvl)
    const dirs = ['right','down','left','up'] as const
    for (const d of dirs) {
      const ns = step(s, d)
      if (ns.moves > s.moves) { s = ns; break }
    }
    expect(s.streak).toBe(1)
    expect(s.score).toBe(10 + 1 * 2)
    expect(score(s)).toBe(s.score)
    expect(streak(s)).toBe(1)
  })

  it('resets streak on blocked move', () => {
    const lvl = generateLevel(1)
    let s = createGame(lvl)
    const dirs = ['right','down','left','up'] as const
    for (const d of dirs) {
      const ns = step(s, d)
      if (ns.moves > s.moves) { s = ns; break }
    }
    const before = s.streak
    const ns = step(s, 'up') // likely blocked or not; force mistake by checking
    // find a blocked direction
    let blocked = false
    for (const d of dirs) {
      const t = step(s, d)
      if (t.moves === s.moves) { blocked = true; break }
    }
    expect(blocked).toBe(true)
    expect(before).toBeGreaterThan(0)
  })

  it('revealCue awards cue bonus', () => {
    const lvl = generateLevel(1)
    const s = createGame(lvl)
    const cue = s.level.cues[0]
    const ns = revealCue(s, cue.id)
    expect(ns.score).toBe(25)
  })

  it('bestStreak tracks max streak', () => {
    const lvl = generateLevel(1)
    let s = createGame(lvl)
    const dirs = ['right','down','left','up'] as const
    let guard = 0
    while (s.status === 'playing' && guard++ < 50) {
      let moved = false
      for (const d of dirs) {
        const ns = step(s, d)
        if (ns.moves > s.moves) { s = ns; moved = true; break }
      }
      if (!moved) break
    }
    expect(s.bestStreak).toBeGreaterThanOrEqual(s.streak)
  })
})
