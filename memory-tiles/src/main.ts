import { createGame, generateLevel, step, undo, reset, nextLevel, saveBestScore, loadBestScore, revealCue, toggleDoor, cueAt, doorAt } from './core/index'
import type { Direction } from './core/game'
import { renderAll } from './ui/render'

const app = document.querySelector<HTMLDivElement>('#app')!

let levelNum = 1
let state = createGame(generateLevel(levelNum))
let best = loadBestScore(typeof localStorage !== 'undefined' ? localStorage : null)
let announcement = ''

function announce(msg: string) {
  announcement = msg
  const el = document.querySelector<HTMLDivElement>('#announce')
  if (el) el.textContent = msg
}

function persistBest() {
  best = saveBestScore(typeof localStorage !== 'undefined' ? localStorage : null, state.score)
}

function render() {
  app.innerHTML = ''
  const header = document.createElement('header')
  header.className = 'app-header'
  const h1 = document.createElement('h1')
  h1.textContent = 'MemoryTiles'
  const sub = document.createElement('p')
  sub.className = 'subtitle'
  sub.textContent = 'Recall cues to reveal doors and reroute the path.'
  header.append(h1, sub)

  const controls = document.createElement('div')
  controls.className = 'controls'
  const newBtn = document.createElement('button')
  newBtn.textContent = 'New run'
  newBtn.addEventListener('click', () => {
    persistBest()
    levelNum = 1
    state = createGame(generateLevel(levelNum))
    announce('')
    render()
  })
  const nextBtn = document.createElement('button')
  nextBtn.textContent = state.status === 'won' || state.status === 'lost' ? 'Next level ▶' : 'Next level'
  nextBtn.addEventListener('click', () => {
    state = nextLevel(state)
    levelNum = state.level.level
    render()
  })
  const undoBtn = document.createElement('button')
  undoBtn.textContent = 'Undo (u)'
  undoBtn.addEventListener('click', () => {
    state = undo(state)
    persistBest()
    render()
  })
  const resetBtn = document.createElement('button')
  resetBtn.textContent = 'Reset (r)'
  resetBtn.addEventListener('click', () => {
    state = reset(state)
    persistBest()
    render()
  })
  controls.append(newBtn, nextBtn, undoBtn, resetBtn)

  const bestLine = document.createElement('div')
  bestLine.className = 'best-line'
  bestLine.textContent = `Best score: ${best}`

  const announceEl = document.createElement('div')
  announceEl.id = 'announce'
  announceEl.className = 'sr-only'
  announceEl.setAttribute('role', 'status')
  announceEl.setAttribute('aria-live', 'polite')
  announceEl.textContent = announcement

  app.append(header, controls, bestLine, renderAll(state), announceEl)
}

function recallAction() {
  if (state.status !== 'playing') return
  const cue = cueAt(state.level, state.current)
  if (cue && !cue.revealed) {
    state = revealCue(state, cue.id)
    announce(`Cue ${cue.tag} revealed`)
    render()
    return
  }
  const door = doorAt(state.level, state.current)
  if (door) {
    state = toggleDoor(state, door.id)
    announce(`Door ${door.tag} ${door.open ? 'closed' : 'opened'}`)
    render()
    return
  }
  announce('Nothing to recall here')
}

const keyDir: Record<string, Direction> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right',
}

document.addEventListener('keydown', (e) => {
  const dir = keyDir[e.key]
  if (dir) {
    e.preventDefault()
    const movesBefore = state.moves
    const revealedBefore = new Set(state.level.cues.filter(c => c.revealed).map(c => c.id))
    state = step(state, dir)
    persistBest()
    const newlyRevealed = state.level.cues.filter(c => c.revealed && !revealedBefore.has(c.id))
    const cueNote = newlyRevealed.length ? ` · Cue ${newlyRevealed.map(c => c.tag).join(', ')} revealed` : ''
    if (state.status === 'won') announce(`Level complete!${cueNote}`)
    else if (state.status === 'lost') announce(`Lost${cueNote}`)
    else if (state.moves === movesBefore) announce('Blocked')
    else announce(`Moved ${dir}${cueNote}`)
    render()
    return
  }
  if (e.key === ' ' || e.key === 'Spacebar') {
    e.preventDefault()
    recallAction()
    return
  }
  if (e.key === 'u' || e.key === 'U') {
    state = undo(state)
    persistBest()
    render()
    return
  }
  if (e.key === 'r' || e.key === 'R') {
    state = reset(state)
    persistBest()
    render()
    return
  }
  if ((e.key === 'n' || e.key === 'N') && (state.status === 'won' || state.status === 'lost')) {
    state = nextLevel(state)
    levelNum = state.level.level
    persistBest()
    render()
  }
})

render()
