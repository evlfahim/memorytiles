import { describe, it, expect } from 'vitest'
import { generateLevel } from '../src/core/levels'
import { createGame, step, nextLevel, MAX_MISTAKES } from '../src/core/game'

describe('level progression and win/lose', () => {
  it('nextLevel advances level number and resets run', () => {
    const s = createGame(generateLevel(1))
    const n = nextLevel(s)
    expect(n.level.level).toBe(2)
    expect(n.moves).toBe(0)
    expect(n.score).toBe(0)
    expect(n.status).toBe('playing')
  })

  it('loses after MAX_MISTAKES blocked moves', () => {
    let s = createGame(generateLevel(1))
    // step into a wall repeatedly: try all directions until blocked
    let guard = 0
    while (s.status === 'playing' && guard++ < 50) {
      const before = s
      for (const d of ['up','left'] as const) {
        const ns = step(s, d)
        if (ns.mistakes > s.mistakes) { s = ns; break }
      }
      if (s === before) break
    }
    expect(s.status).toBe('lost')
    expect(s.mistakes).toBeGreaterThanOrEqual(MAX_MISTAKES)
  })

  it('won status stops further steps', () => {
    let s = createGame(generateLevel(1))
    // force win by teleporting: step until goal or use direct manipulation
    // simpler: check that a won state ignores steps
    const won = { ...s, status: 'won' as const }
    expect(step(won, 'right')).toBe(won)
  })

  it('nextLevel from won state gives fresh playing game', () => {
    const s = createGame(generateLevel(3))
    const won = { ...s, status: 'won' as const }
    const n = nextLevel(won)
    expect(n.level.level).toBe(4)
    expect(n.status).toBe('playing')
  })
})
