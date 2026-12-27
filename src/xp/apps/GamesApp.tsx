import { useEffect, useState } from "react"
import {
  fetchLeaderboard,
  fetchProfile,
  formatScore,
  readVisitor,
  type ArcadeGame,
  type LeaderboardRow,
} from "../../lib/arcade"
import { XpIcon, type XpIconName } from "../XpIcon"
import type { XpAppId } from "../windowManager"

const games: { id: ArcadeGame; label: string; icon: XpIconName; copy: string }[] = [
  { id: "minesweeper", label: "Minesweeper", icon: "minesweeper", copy: "Clear the field without hitting a mine." },
  { id: "solitaire", label: "Solitaire", icon: "solitaire", copy: "Build the four suits from ace to king." },
  { id: "pinball", label: "Orbital Pinball", icon: "pinball", copy: "Launch the ball and keep it in play." },
]

export function GamesApp({ onOpen }: { onOpen: (id: XpAppId) => void }) {
  const visitor = readVisitor()
  const [best, setBest] = useState<Record<ArcadeGame, number | null>>({
    minesweeper: null,
    solitaire: null,
    pinball: null,
  })
  const [board, setBoard] = useState<Record<ArcadeGame, LeaderboardRow[]>>({
    minesweeper: [],
    solitaire: [],
    pinball: [],
  })
  useEffect(() => {
    fetchProfile(visitor.visitorId)
      .then((profile) => setBest(profile.best))
      .catch(() => undefined)
    fetchLeaderboard()
      .then(setBoard)
      .catch(() => undefined)
  }, [visitor.visitorId])

  return (
    <div className="xp-panel xp-games">
      <h1 className="xp-h1">Games</h1>
      <p className="xp-copy">A small arcade for this desktop. Open a game, then save a winning run. Name and email are optional.</p>
      <div className="xp-games-grid">
        {games.map((game) => (
          <button key={game.id} type="button" className="xp-games-item" onDoubleClick={() => onOpen(game.id)} onClick={() => onOpen(game.id)}>
            <XpIcon name={game.icon} size={48} />
            <strong>{game.label}</strong>
            <span>{game.copy}</span>
            <em>Your best: {formatScore(game.id, best[game.id])}</em>
          </button>
        ))}
      </div>
      <div className="xp-games-boards">
        {games.map((game) => (
          <section key={game.id}>
            <h2>{game.label} leaders</h2>
            {board[game.id].length === 0 ? <p>No saved scores yet.</p> : null}
            <ol>
              {board[game.id].map((row) => (
                <li key={row.id}>
                  <span>{row.name}</span>
                  <strong>{formatScore(game.id, row.score)}</strong>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}
