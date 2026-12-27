import { useEffect, useMemo, useState } from "react"
import { fetchProfile, formatScore, readVisitor, saveScore } from "../../lib/arcade"
import { ArcadeSaveDialog } from "./ArcadeSaveDialog"

const SIZE = 9
const MINES = 10

type Cell = {
  mine: boolean
  open: boolean
  flag: boolean
  nearby: number
}

function emptyBoard(): Cell[] {
  return Array.from({ length: SIZE * SIZE }, () => ({ mine: false, open: false, flag: false, nearby: 0 }))
}

function neighbors(index: number) {
  const x = index % SIZE
  const y = Math.floor(index / SIZE)
  const list: number[] = []
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (dx === 0 && dy === 0) continue
      const nx = x + dx
      const ny = y + dy
      if (nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE) list.push(ny * SIZE + nx)
    }
  }
  return list
}

function plant(board: Cell[], safe: number) {
  const next = board.map((cell) => ({ ...cell, mine: false, nearby: 0 }))
  let placed = 0
  while (placed < MINES) {
    const index = Math.floor(Math.random() * next.length)
    if (index === safe || next[index].mine) continue
    next[index].mine = true
    placed += 1
  }
  next.forEach((cell, index) => {
    cell.nearby = neighbors(index).filter((item) => next[item].mine).length
  })
  return next
}

function reveal(board: Cell[], start: number) {
  const next = board.map((cell) => ({ ...cell }))
  const stack = [start]
  while (stack.length) {
    const index = stack.pop()!
    const cell = next[index]
    if (cell.open || cell.flag) continue
    cell.open = true
    if (!cell.mine && cell.nearby === 0) {
      neighbors(index).forEach((item) => {
        if (!next[item].open) stack.push(item)
      })
    }
  }
  return next
}

function Led({ value }: { value: number }) {
  return <span className="xp-mine-led">{String(Math.max(0, value)).padStart(3, "0")}</span>
}

export function MinesweeperApp() {
  const visitor = readVisitor()
  const [board, setBoard] = useState<Cell[]>(emptyBoard)
  const [started, setStarted] = useState(false)
  const [dead, setDead] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [pressed, setPressed] = useState(false)
  const [best, setBest] = useState<number | null>(null)
  const [askSave, setAskSave] = useState(false)
  const flags = useMemo(() => board.filter((cell) => cell.flag).length, [board])
  const won = started && !dead && board.every((cell) => cell.mine || cell.open)

  useEffect(() => {
    fetchProfile(visitor.visitorId)
      .then((profile) => setBest(profile.best.minesweeper))
      .catch(() => undefined)
  }, [visitor.visitorId])

  useEffect(() => {
    if (!started || dead || won) return
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [started, dead, won])

  useEffect(() => {
    if (won) setAskSave(true)
  }, [won])

  function reset() {
    setBoard(emptyBoard())
    setStarted(false)
    setDead(false)
    setSeconds(0)
    setAskSave(false)
  }

  function openCell(index: number) {
    if (dead || won || board[index].flag || board[index].open) return
    let next = board
    if (!started) {
      next = plant(board, index)
      setStarted(true)
    }
    if (next[index].mine) {
      setBoard(next.map((cell) => (cell.mine ? { ...cell, open: true } : cell)))
      setDead(true)
      return
    }
    setBoard(reveal(next, index))
  }

  function flagCell(index: number) {
    if (dead || won || board[index].open) return
    setBoard(board.map((cell, cellIndex) => (cellIndex === index ? { ...cell, flag: !cell.flag } : cell)))
  }

  const face = dead ? "😵" : won ? "😎" : pressed ? "😮" : "🙂"

  return (
    <div className="xp-mine">
      <div className="xp-mine-frame">
        <div className="xp-mine-bar">
          <Led value={MINES - flags} />
          <button type="button" className="xp-mine-face" onClick={reset} aria-label="New game">
            {face}
          </button>
          <Led value={seconds} />
        </div>
        <div
          className="xp-mine-grid"
          role="grid"
          aria-label="Minesweeper"
          onMouseDown={() => setPressed(true)}
          onMouseUp={() => setPressed(false)}
          onMouseLeave={() => setPressed(false)}
        >
          {board.map((cell, index) => (
            <button
              key={index}
              type="button"
              className={`xp-mine-cell ${cell.open ? "is-open" : ""} ${cell.open && cell.mine ? "is-mine" : ""} ${
                cell.open && cell.nearby ? `n${cell.nearby}` : ""
              }`}
              onClick={() => openCell(index)}
              onContextMenu={(event) => {
                event.preventDefault()
                flagCell(index)
              }}
            >
              {cell.flag && !cell.open ? "🚩" : cell.open && cell.mine ? "✹" : cell.open && cell.nearby ? cell.nearby : ""}
            </button>
          ))}
        </div>
      </div>
      <p className="xp-mine-best">Your best time: {formatScore("minesweeper", best)}</p>
      <p className="xp-muted">{won ? "Field cleared." : dead ? "Mine hit. Press the face to try again." : "Left click opens a square. Right click plants a flag."}</p>
      {askSave ? (
        <ArcadeSaveDialog
          title="Save this time?"
          detail={`You cleared the field in ${seconds} seconds. Name and email are optional.`}
          actionLabel="Save score"
          onSkip={() => setAskSave(false)}
          onSave={async ({ name, email }) => {
            const result = await saveScore({ name, email, game: "minesweeper", score: Math.max(1, seconds) })
            setBest(result.best)
          }}
        />
      ) : null}
    </div>
  )
}
