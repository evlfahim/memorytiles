import type { GameState } from '../core/types'
import { revealedCues, openDoors } from '../core/game'

const TAG_COLORS: Record<string, string> = {
  red: '#ef4444', blue: '#3b82f6', green: '#22c55e',
  amber: '#f59e0b', violet: '#a855f7', teal: '#14b8a6',
}

export function tagColor(tag: string): string {
  return TAG_COLORS[tag] ?? '#888'
}

export function renderGrid(state: GameState): HTMLElement {
  const lvl = state.level
  const grid = document.createElement('div')
  grid.className = 'tiles-grid'
  grid.style.gridTemplateColumns = `repeat(${lvl.width}, 1fr)`
  grid.setAttribute('role', 'grid')
  grid.setAttribute('aria-label', `Level ${lvl.level}`)

  const pathSet = new Set(state.path.map(p => `${p.x},${p.y}`))
  const wallSet = new Set(lvl.walls.map(p => `${p.x},${p.y}`))
  const doorMap = new Map(lvl.doors.map(d => [`${d.pos.x},${d.pos.y}`, d]))
  const cueMap = new Map(lvl.cues.map(c => [`${c.pos.x},${c.pos.y}`, c]))

  for (let y = 0; y < lvl.height; y++) {
    for (let x = 0; x < lvl.width; x++) {
      const key = `${x},${y}`
      const cell = document.createElement('div')
      cell.className = 'tile'
      cell.setAttribute('role', 'gridcell')
      const isStart = x === lvl.start.x && y === lvl.start.y
      const isGoal = x === lvl.goal.x && y === lvl.goal.y
      const isCurrent = x === state.current.x && y === state.current.y
      const door = doorMap.get(key)
      const cue = cueMap.get(key)

      if (wallSet.has(key)) cell.classList.add('wall')
      if (pathSet.has(key) && !isStart) cell.classList.add('path')
      if (isStart) cell.classList.add('start')
      if (isGoal) cell.classList.add('goal')
      if (isCurrent) cell.classList.add('current')

      if (door) {
        const d = document.createElement('div')
        d.className = 'door' + (door.open ? ' open' : ' closed')
        d.style.setProperty('--door-color', tagColor(door.tag))
        d.title = `Door (${door.tag}) ${door.open ? 'open' : 'closed'}`
        cell.appendChild(d)
      }
      if (cue) {
        const c = document.createElement('div')
        c.className = 'cue' + (cue.revealed ? ' revealed' : ' hidden')
        c.style.setProperty('--cue-color', tagColor(cue.tag))
        c.textContent = cue.revealed ? cue.tag[0].toUpperCase() : '?'
        c.title = cue.revealed ? `Cue: ${cue.tag} (${cue.kind})` : 'Hidden cue'
        cell.appendChild(c)
      }
      if (isCurrent) {
        const p = document.createElement('div')
        p.className = 'player'
        p.setAttribute('aria-hidden', 'true')
        p.textContent = '●'
        cell.appendChild(p)
      }
      const cueLabel = cue ? (cue.revealed ? `cue ${cue.tag} revealed` : 'hidden cue') : ''
      const doorLabel = door ? `door ${door.tag} ${door.open ? 'open' : 'closed'}` : ''
      cell.setAttribute('aria-label', [isStart ? 'start' : isGoal ? 'goal' : wallSet.has(key) ? 'wall' : 'floor', doorLabel, cueLabel, isCurrent ? 'player here' : ''].filter(Boolean).join(', '))
      grid.appendChild(cell)
    }
  }
  return grid
}

export function renderHud(state: GameState): HTMLElement {
  const hud = document.createElement('div')
  hud.className = 'hud'
  const stats: Array<[string, string | number]> = [
    ['Level', state.level.level],
    ['Score', state.score],
    ['Streak', state.streak],
    ['Best', state.bestStreak],
    ['Moves', state.moves],
    ['Mistakes', state.mistakes],
  ]
  for (const [label, value] of stats) {
    const item = document.createElement('div')
    item.className = 'hud-item'
    const l = document.createElement('span'); l.className = 'hud-label'; l.textContent = label
    const v = document.createElement('span'); v.className = 'hud-value'; v.textContent = String(value)
    item.append(l, v)
    hud.appendChild(item)
  }
  const status = document.createElement('div')
  status.className = `status ${state.status}`
  status.setAttribute('role', 'status')
  status.setAttribute('aria-live', 'polite')
  status.textContent = state.status === 'won' ? '🎉 Level complete!' : state.status === 'lost' ? 'Lost' : 'Playing'
  hud.appendChild(status)
  return hud
}

export function renderLegend(state: GameState): HTMLElement {
  const legend = document.createElement('div')
  legend.className = 'legend'
  const open = openDoors(state).length
  const revealed = revealedCues(state).length
  legend.textContent = `Doors open: ${open}/${state.level.doors.length} · Cues revealed: ${revealed}/${state.level.cues.length}`
  return legend
}

export function renderAll(state: GameState): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'game-view'
  wrap.append(renderHud(state), renderGrid(state), renderLegend(state))
  return wrap
}
