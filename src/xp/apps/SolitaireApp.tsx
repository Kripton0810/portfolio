import { useEffect, useMemo, useRef, useState } from "react"
import { fetchProfile, formatScore, readVisitor, saveScore } from "../../lib/arcade"
import { ArcadeSaveDialog } from "./ArcadeSaveDialog"

type Suit = "♠" | "♥" | "♦" | "♣"
type Card = { id: string; suit: Suit; rank: number; faceUp: boolean }
type Selection = { pile: "waste" | "tableau" | "foundation"; index: number; cardIndex: number } | null

const SUITS: Suit[] = ["♠", "♥", "♦", "♣"]
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]

function isRed(suit: Suit) {
  return suit === "♥" || suit === "♦"
}

function freshDeck() {
  const deck: Card[] = []
  SUITS.forEach((suit) => {
    for (let rank = 1; rank <= 13; rank += 1) {
      deck.push({ id: `${suit}${rank}`, suit, rank, faceUp: false })
    }
  })
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

function deal() {
  const deck = freshDeck()
  const tableau: Card[][] = Array.from({ length: 7 }, () => [])
  for (let col = 0; col < 7; col += 1) {
    for (let row = 0; row <= col; row += 1) {
      const card = deck.pop()!
      tableau[col].push({ ...card, faceUp: row === col })
    }
  }
  return {
    stock: deck,
    waste: [] as Card[],
    foundations: [[], [], [], []] as Card[][],
    tableau,
  }
}

type Game = ReturnType<typeof deal>

function clone(game: Game): Game {
  return {
    stock: game.stock.map((card) => ({ ...card })),
    waste: game.waste.map((card) => ({ ...card })),
    foundations: game.foundations.map((pile) => pile.map((card) => ({ ...card }))),
    tableau: game.tableau.map((pile) => pile.map((card) => ({ ...card }))),
  }
}

function canStack(card: Card, target?: Card) {
  if (!target) return card.rank === 13
  return target.faceUp && isRed(card.suit) !== isRed(target.suit) && card.rank === target.rank - 1
}

function canFound(card: Card, pile: Card[]) {
  if (pile.length === 0) return card.rank === 1
  const top = pile[pile.length - 1]
  return top.suit === card.suit && card.rank === top.rank + 1
}

function CardFace({ card, selected }: { card?: Card; selected?: boolean }) {
  if (!card) return <span className="xp-card-empty">A</span>
  if (!card.faceUp) return <span className="xp-card-back" />
  const rank = RANKS[card.rank - 1]
  return (
    <span className={`xp-card-face ${isRed(card.suit) ? "is-red" : ""} ${selected ? "is-selected" : ""}`}>
      <span className="xp-card-corner">
        {rank}
        <small>{card.suit}</small>
      </span>
      <span className="xp-card-pip">{card.suit}</span>
      <span className="xp-card-corner is-flip">
        {rank}
        <small>{card.suit}</small>
      </span>
    </span>
  )
}

export function SolitaireApp() {
  const visitor = readVisitor()
  const [game, setGame] = useState<Game>(deal)
  const [history, setHistory] = useState<Game[]>([])
  const [selected, setSelected] = useState<Selection>(null)
  const [score, setScore] = useState(0)
  const [moves, setMoves] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [started, setStarted] = useState(false)
  const [best, setBest] = useState<number | null>(null)
  const [askSave, setAskSave] = useState(false)
  const winBonus = useRef(false)
  const won = useMemo(() => game.foundations.every((pile) => pile.length === 13), [game])

  useEffect(() => {
    fetchProfile(visitor.visitorId)
      .then((profile) => setBest(profile.best.solitaire))
      .catch(() => undefined)
  }, [visitor.visitorId])

  useEffect(() => {
    if (!started || won) return
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [started, won])

  useEffect(() => {
    if (!won || winBonus.current) return
    winBonus.current = true
    setScore((value) => value + Math.max(0, 5000 - seconds * 8))
    setAskSave(true)
  }, [won, seconds])

  function reset() {
    if (score > 0 && !won) setAskSave(true)
    setGame(deal())
    setHistory([])
    setSelected(null)
    setScore(0)
    setMoves(0)
    setSeconds(0)
    setStarted(false)
    winBonus.current = false
  }

  function commit(next: Game, delta = 0) {
    setHistory((current) => [...current, clone(game)])
    setGame(next)
    setSelected(null)
    setStarted(true)
    setMoves((value) => value + 1)
    setScore((value) => Math.max(0, value + delta))
  }

  function draw() {
    const next = clone(game)
    if (next.stock.length === 0) {
      next.stock = next.waste.reverse().map((card) => ({ ...card, faceUp: false }))
      next.waste = []
      commit(next, -20)
    } else {
      const card = next.stock.pop()!
      next.waste.push({ ...card, faceUp: true })
      commit(next)
    }
  }

  function selectedCards(): Card[] {
    if (!selected) return []
    if (selected.pile === "waste") return game.waste.slice(-1)
    if (selected.pile === "foundation") return game.foundations[selected.index].slice(-1)
    return game.tableau[selected.index].slice(selected.cardIndex)
  }

  function takeSelected(next: Game) {
    if (!selected) return [] as Card[]
    if (selected.pile === "waste") return next.waste.splice(-1, 1)
    if (selected.pile === "foundation") return next.foundations[selected.index].splice(-1, 1)
    const moving = next.tableau[selected.index].splice(selected.cardIndex)
    const pile = next.tableau[selected.index]
    if (pile.length) pile[pile.length - 1].faceUp = true
    return moving
  }

  function moveToTableau(index: number) {
    const cards = selectedCards()
    if (!cards.length || !canStack(cards[0], game.tableau[index].at(-1))) return
    const next = clone(game)
    const fromWaste = selected?.pile === "waste"
    const fromFoundation = selected?.pile === "foundation"
    const moving = takeSelected(next)
    next.tableau[index].push(...moving)
    commit(next, fromWaste ? 5 : fromFoundation ? -15 : 0)
  }

  function moveToFoundation(index: number) {
    const cards = selectedCards()
    if (cards.length !== 1 || !canFound(cards[0], game.foundations[index])) return
    const next = clone(game)
    const moving = takeSelected(next)
    next.foundations[index].push(...moving)
    commit(next, 10)
  }

  function autoFoundation(card: Card, from: Selection) {
    const foundation = game.foundations.findIndex((pile) => canFound(card, pile))
    if (foundation < 0) return false
    setSelected(from)
    const next = clone(game)
    let moving: Card[] = []
    if (from?.pile === "waste") moving = next.waste.splice(-1, 1)
    if (from?.pile === "tableau") {
      moving = next.tableau[from.index].splice(from.cardIndex)
      const pile = next.tableau[from.index]
      if (pile.length) pile[pile.length - 1].faceUp = true
    }
    next.foundations[foundation].push(...moving)
    commit(next, 10)
    return true
  }

  return (
    <div className="xp-solitaire">
      <div className="xp-solitaire-bar">
        <button type="button" className="xp-btn" onClick={reset}>
          Deal
        </button>
        <button
          type="button"
          className="xp-btn"
          onClick={() => {
            const previous = history.at(-1)
            if (!previous) return
            setHistory((current) => current.slice(0, -1))
            setGame(previous)
            setSelected(null)
          }}
        >
          Undo
        </button>
        <span>Score {score}</span>
        <span>Moves {moves}</span>
        <span>Time {seconds}s</span>
        <span>Best {formatScore("solitaire", best)}</span>
      </div>
      <div className="xp-solitaire-top">
        <button type="button" className="xp-card is-back" onClick={draw} aria-label="Draw from stock">
          {game.stock.length ? <span className="xp-card-back" /> : "↺"}
        </button>
        <button
          type="button"
          className={`xp-card ${selected?.pile === "waste" ? "is-selected" : ""} ${game.waste.length ? "" : "is-empty"}`}
          onClick={() => game.waste.length && setSelected({ pile: "waste", index: 0, cardIndex: game.waste.length - 1 })}
          onDoubleClick={() => {
            const card = game.waste.at(-1)
            if (card) autoFoundation(card, { pile: "waste", index: 0, cardIndex: game.waste.length - 1 })
          }}
        >
          {game.waste.at(-1) ? <CardFace card={game.waste.at(-1)} /> : null}
        </button>
        <div className="xp-solitaire-gap" />
        {game.foundations.map((pile, index) => (
          <button
            key={index}
            type="button"
            className={`xp-card ${pile.length ? "" : "is-empty"}`}
            onClick={() => (selected ? moveToFoundation(index) : pile.length && setSelected({ pile: "foundation", index, cardIndex: pile.length - 1 }))}
          >
            {pile.at(-1) ? <CardFace card={pile.at(-1)} /> : <span className="xp-card-empty">{SUITS[index]}</span>}
          </button>
        ))}
      </div>
      <div className="xp-solitaire-table">
        {game.tableau.map((pile, index) => (
          <div key={index} className="xp-solitaire-col" onClick={() => selected && pile.length === 0 && moveToTableau(index)}>
            {pile.length === 0 ? <div className="xp-card is-empty" /> : null}
            {pile.map((card, cardIndex) => (
              <button
                key={card.id}
                type="button"
                className={`xp-card ${card.faceUp ? "" : "is-back"} ${
                  selected?.pile === "tableau" && selected.index === index && cardIndex >= selected.cardIndex ? "is-selected" : ""
                }`}
                style={{ top: cardIndex * 22 }}
                onClick={(event) => {
                  event.stopPropagation()
                  if (!card.faceUp) {
                    if (cardIndex === pile.length - 1) {
                      const next = clone(game)
                      next.tableau[index][cardIndex].faceUp = true
                      commit(next, 5)
                    }
                    return
                  }
                  if (selected) {
                    moveToTableau(index)
                    return
                  }
                  setSelected({ pile: "tableau", index, cardIndex })
                }}
                onDoubleClick={(event) => {
                  event.stopPropagation()
                  if (card.faceUp && cardIndex === pile.length - 1) {
                    autoFoundation(card, { pile: "tableau", index, cardIndex })
                  }
                }}
              >
                <CardFace card={card} />
              </button>
            ))}
          </div>
        ))}
      </div>
      <p className="xp-solitaire-help">{won ? "You won." : "Click a card, then a destination. Double-click sends a card home."}</p>
      {askSave ? (
        <ArcadeSaveDialog
          title={won ? "Save this win?" : "Save this score?"}
          detail={`Score ${score}. Name and email are optional.`}
          actionLabel="Save score"
          onSkip={() => setAskSave(false)}
          onSave={async ({ name, email }) => {
            const result = await saveScore({ name, email, game: "solitaire", score })
            setBest(result.best)
          }}
        />
      ) : null}
    </div>
  )
}
