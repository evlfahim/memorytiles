import { describe, it, expect } from 'vitest'
import { generateLevel } from '../src/core/levels'
import { createGame, step, undo, reset, loadBestScore, saveBestScore } from '../src/core/game'

function firstMove(s: ReturnType<typeof createGame>) {
  const dirs = ['right','down','left','up'] as const
  for (const d of dirs) {
    const ns = step(s, d)
    if (ns.moves > s.moves) return ns
  }
  return s
}

describe('undo/reset', () => {
  it('undo restores previous state', () => {
    let s = createGame(generateLevel(1))
    const before = s
    s = firstMove(s)
    expect(s.moves).toBe(1)
    const u = undo(s)
    expect(u.moves).toBe(before.moves)
    expect(u.current).toEqual(before.current)
    expect(u.score).toBe(before.score)
  })

  it('undo with empty history returns same state', () => {
    const s = createGame(generateLevel(1))
    expect(undo(s)).toBe(s)
  })

  it('reset returns fresh state on same level', () => {
    let s = createGame(generateLevel(1))
    s = firstMove(s)
    const r = reset(s)
    expect(r.moves).toBe(0)
    expect(r.score).toBe(0)
    expect(r.level.level).toBe(s.level.level)
    expect(r.history).toHaveLength(0)
  })

  it('undo after reset is no-op', () => {
    let s = createGame(generateLevel(1))
    s = firstMove(s)
    s = reset(s)
    expect(undo(s)).toBe(s)
  })
})

describe('best score persistence', () => {
  function memStorage() {
    const map = new Map<string, string>()
    return { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => { map.set(k, v) }, _map: map }
  }

  it('loads 0 when missing', () => {
    expect(loadBestScore(memStorage())).toBe(0)
  })

  it('saves and loads best score', () => {
    const st = memStorage()
    saveBestScore(st, 100)
    expect(loadBestScore(st)).toBe(100)
  })

  it('keeps the higher score', () => {
    const st = memStorage()
    saveBestScore(st, 100)
    saveBestScore(st, 50)
    expect(loadBestScore(st)).toBe(100)
    saveBestScore(st, 150)
    expect(loadBestScore(st)).toBe(150)
  })

  it('handles null storage gracefully', () => {
    expect(loadBestScore(null)).toBe(0)
    expect(saveBestScore(null, 10)).toBe(10)
  })
})
