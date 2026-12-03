import { createGame, generateLevel, step, undo, reset, nextLevel, saveBestScore, loadBestScore } from './core/index'
import type { Direction } from './core/game'
import { renderAll } from './ui/render'

const app = document.querySelector<HTMLDivElement>('#app')!

let levelNum = 1
let state = createGame(generateLevel(levelNum))
let best = loadBestScore(typeof localStorage !== 'undefined' ? localStorage : null)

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
    levelNum = 1
    state = createGame(generateLevel(levelNum))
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
    render()
  })
  const resetBtn = document.createElement('button')
  resetBtn.textContent = 'Reset (r)'
  resetBtn.addEventListener('click', () => {
    state = reset(state)
    render()
  })
  controls.append(newBtn, nextBtn, undoBtn, resetBtn)

  const bestLine = document.createElement('div')
  bestLine.className = 'best-line'
  bestLine.textContent = `Best score: ${best}`

  app.append(header, controls, bestLine, renderAll(state))
}

const keyDir: Record<string, Direction> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right',
}

document.addEventListener('keydown', (e) => {
  const dir = keyDir[e.key]
  if (dir) {
    e.preventDefault()
    state = step(state, dir)
    persistBest()
    render()
    return
  }
  if (e.key === 'u' || e.key === 'U') {
    state = undo(state)
    render()
    return
  }
  if (e.key === 'r' || e.key === 'R') {
    state = reset(state)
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
