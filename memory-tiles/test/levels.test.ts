import { describe, it, expect } from 'vitest'
import { generateLevel, levelDims, levelDoorCount, levelCueCount, mulberry32, hashSeed } from '../src/core/levels'

describe('levels', () => {
  it('is deterministic for the same level', () => {
    const a = generateLevel(3)
    const b = generateLevel(3)
    expect(a).toEqual(b)
  })

  it('differs across levels', () => {
    const a = generateLevel(1)
    const b = generateLevel(2)
    expect(a.seed).not.toBe(b.seed)
  })

  it('grows grid size with level', () => {
    expect(levelDims(1).width).toBeLessThanOrEqual(levelDims(5).width)
  })

  it('places start and goal in bounds', () => {
    const lvl = generateLevel(2)
    expect(lvl.start).toEqual({ x: 0, y: 0 })
    expect(lvl.goal).toEqual({ x: lvl.width - 1, y: lvl.height - 1 })
  })

  it('places doors and cues in bounds and distinct from walls', () => {
    const lvl = generateLevel(4)
    const keys = new Set<string>()
    for (const w of lvl.walls) keys.add(`${w.x},${w.y}`)
    for (const d of lvl.doors) {
      expect(d.pos.x).toBeGreaterThan(0)
      expect(d.pos.x).toBeLessThan(lvl.width - 1)
      expect(keys.has(`${d.pos.x},${d.pos.y}`)).toBe(false)
    }
    expect(lvl.doors.length).toBe(levelDoorCount(4))
    expect(lvl.cues.length).toBe(levelCueCount(4))
  })

  it('mulberry32 is deterministic', () => {
    const r = mulberry32(42)
    expect(r()).toBe(mulberry32(42)())
  })

  it('hashSeed is deterministic', () => {
    expect(hashSeed(1)).toBe(hashSeed(1))
  })
})
