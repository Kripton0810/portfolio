import { useEffect, useRef, useState } from "react"
import { fetchProfile, formatScore, readVisitor, saveScore } from "../../lib/arcade"
import { ArcadeSaveDialog } from "./ArcadeSaveDialog"

type Ball = { x: number; y: number; vx: number; vy: number; live: boolean }

const WIDTH = 340
const HEIGHT = 520

export function PinballApp() {
  const visitor = readVisitor()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const keys = useRef({ left: false, right: false })
  const [score, setScore] = useState(0)
  const [balls, setBalls] = useState(3)
  const [status, setStatus] = useState("Press Space to launch")
  const [best, setBest] = useState<number | null>(null)
  const [askSave, setAskSave] = useState(false)
  const [finalScore, setFinalScore] = useState(0)
  const state = useRef({
    ball: { x: 308, y: 448, vx: 0, vy: 0, live: false } as Ball,
    left: 0.45,
    right: -0.45,
    score: 0,
    balls: 3,
    plunger: 0,
  })

  useEffect(() => {
    fetchProfile(visitor.visitorId)
      .then((profile) => setBest(profile.best.pinball))
      .catch(() => undefined)
  }, [visitor.visitorId])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    let frame = 0
    let running = true

    function resetBall() {
      state.current.ball = { x: 308, y: 448, vx: 0, vy: 0, live: false }
      if (state.current.balls > 0) {
        setStatus("Press Space to launch")
        return
      }
      setStatus("Game over. Press Space to restart")
      if (state.current.score > 0) {
        setFinalScore(state.current.score)
        setAskSave(true)
      }
    }

    function launch() {
      if (state.current.balls <= 0) {
        state.current.balls = 3
        state.current.score = 0
        setBalls(3)
        setScore(0)
        setAskSave(false)
      }
      if (!state.current.ball.live) {
        const power = 10.4 + state.current.plunger * 3.2
        state.current.ball = { x: 308, y: 448, vx: -0.35, vy: -power, live: true }
        state.current.plunger = 0
        setStatus("Keep the ball alive")
      }
    }

    function onKey(event: KeyboardEvent, down: boolean) {
      if (event.key === "ArrowLeft" || event.key === "z" || event.key === "Z") keys.current.left = down
      if (event.key === "ArrowRight" || event.key === "/" || event.key === "m" || event.key === "M") keys.current.right = down
      if (event.key === " " && !state.current.ball.live && state.current.balls > 0) {
        event.preventDefault()
        if (down) state.current.plunger = Math.min(1, state.current.plunger + 0.08)
        else launch()
      } else if (down && event.key === " ") {
        event.preventDefault()
        launch()
      }
    }

    const down = (event: KeyboardEvent) => onKey(event, true)
    const up = (event: KeyboardEvent) => onKey(event, false)
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)

    const bumpers = [
      { x: 118, y: 128, r: 18 },
      { x: 178, y: 92, r: 18 },
      { x: 222, y: 158, r: 18 },
    ]
    const posts = [
      { x: 78, y: 210 },
      { x: 250, y: 230 },
    ]

    function step() {
      if (!running || !ctx) return
      const current = state.current
      current.left += ((keys.current.left ? -0.72 : 0.48) - current.left) * 0.35
      current.right += ((keys.current.right ? 0.72 : -0.48) - current.right) * 0.35
      if (!current.ball.live && keys.current && current.plunger < 1) {
        /* plunger grows while space is held in onKey */
      }

      const ball = current.ball
      if (ball.live) {
        ball.vy += 0.17
        ball.x += ball.vx
        ball.y += ball.vy
        if (ball.x < 22) {
          ball.x = 22
          ball.vx *= -0.92
        }
        if (ball.x > 292 && ball.y < 430) {
          ball.x = 292
          ball.vx *= -0.92
        }
        if (ball.x > 322) {
          ball.x = 322
          ball.vx *= -0.7
        }
        if (ball.y < 22) {
          ball.y = 22
          ball.vy *= -0.9
        }
        bumpers.forEach((bumper) => {
          const dx = ball.x - bumper.x
          const dy = ball.y - bumper.y
          const dist = Math.hypot(dx, dy) || 1
          if (dist < bumper.r + 8) {
            const nx = dx / dist
            const ny = dy / dist
            ball.vx = nx * 5.6
            ball.vy = ny * 5.6
            current.score += 100
            setScore(current.score)
          }
        })
        posts.forEach((post) => {
          const dx = ball.x - post.x
          const dy = ball.y - post.y
          const dist = Math.hypot(dx, dy) || 1
          if (dist < 14) {
            ball.vx = (dx / dist) * 4.4
            ball.vy = (dy / dist) * 4.4
            current.score += 25
            setScore(current.score)
          }
        })
        if (ball.y > 448 && ball.x < 158) {
          const hit = ball.x > 52 && ball.x < 158
          if (hit) {
            ball.vy = -Math.abs(ball.vy) - (keys.current.left ? 3.6 : 1.7)
            ball.vx += (ball.x - 108) * 0.045
            ball.y = 446
          }
        }
        if (ball.y > 448 && ball.x >= 158 && ball.x < 276) {
          const hit = ball.x > 158 && ball.x < 268
          if (hit) {
            ball.vy = -Math.abs(ball.vy) - (keys.current.right ? 3.6 : 1.7)
            ball.vx += (ball.x - 214) * 0.045
            ball.y = 446
          }
        }
        if (ball.y > 508) {
          ball.live = false
          current.balls -= 1
          setBalls(current.balls)
          resetBall()
        }
      }

      const wood = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT)
      wood.addColorStop(0, "#6b3a16")
      wood.addColorStop(1, "#3d210d")
      ctx.fillStyle = wood
      ctx.fillRect(0, 0, WIDTH, HEIGHT)

      ctx.fillStyle = "#0d3b24"
      ctx.fillRect(12, 12, 280, HEIGHT - 24)
      ctx.fillStyle = "#12351f"
      ctx.fillRect(292, 12, 36, HEIGHT - 24)

      ctx.strokeStyle = "#d7c08a"
      ctx.lineWidth = 5
      ctx.strokeRect(12, 12, WIDTH - 24, HEIGHT - 24)
      ctx.beginPath()
      ctx.moveTo(292, 18)
      ctx.lineTo(292, HEIGHT - 18)
      ctx.stroke()

      ctx.fillStyle = "#f4e2a8"
      ctx.font = "700 11px Tahoma, sans-serif"
      ctx.fillText("ORBITAL", 118, 42)

      bumpers.forEach((bumper) => {
        const glow = ctx.createRadialGradient(bumper.x - 4, bumper.y - 5, 3, bumper.x, bumper.y, bumper.r)
        glow.addColorStop(0, "#fff4c2")
        glow.addColorStop(0.45, "#f0b429")
        glow.addColorStop(1, "#9a3412")
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(bumper.x, bumper.y, bumper.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = "#f8f1d4"
        ctx.lineWidth = 2
        ctx.stroke()
      })

      posts.forEach((post) => {
        ctx.fillStyle = "#cbd5e1"
        ctx.beginPath()
        ctx.arc(post.x, post.y, 6, 0, Math.PI * 2)
        ctx.fill()
      })

      ctx.fillStyle = "#7f1d1d"
      ctx.beginPath()
      ctx.moveTo(28, 430)
      ctx.lineTo(70, 468)
      ctx.lineTo(28, 468)
      ctx.fill()
      ctx.fillStyle = "#14532d"
      ctx.beginPath()
      ctx.moveTo(276, 430)
      ctx.lineTo(276, 468)
      ctx.lineTo(236, 468)
      ctx.fill()

      ctx.save()
      ctx.translate(74, 462)
      ctx.rotate(current.left)
      const leftFlipper = ctx.createLinearGradient(0, -7, 0, 7)
      leftFlipper.addColorStop(0, "#fecaca")
      leftFlipper.addColorStop(1, "#b91c1c")
      ctx.fillStyle = leftFlipper
      ctx.fillRect(0, -7, 82, 14)
      ctx.restore()
      ctx.save()
      ctx.translate(266, 462)
      ctx.rotate(current.right)
      const rightFlipper = ctx.createLinearGradient(0, -7, 0, 7)
      rightFlipper.addColorStop(0, "#bbf7d0")
      rightFlipper.addColorStop(1, "#15803d")
      ctx.fillStyle = rightFlipper
      ctx.fillRect(-82, -7, 82, 14)
      ctx.restore()

      ctx.fillStyle = "#94a3b8"
      ctx.fillRect(304, 470 - current.plunger * 28, 12, 28 + current.plunger * 28)

      const shine = ctx.createRadialGradient(ball.x - 2, ball.y - 2, 1, ball.x, ball.y, 8)
      shine.addColorStop(0, "#ffffff")
      shine.addColorStop(1, "#94a3b8")
      ctx.fillStyle = shine
      ctx.beginPath()
      ctx.arc(ball.x, ball.y, 8, 0, Math.PI * 2)
      ctx.fill()

      frame = window.requestAnimationFrame(step)
    }

    frame = window.requestAnimationFrame(step)
    return () => {
      running = false
      window.cancelAnimationFrame(frame)
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
    }
  }, [])

  return (
    <div className="xp-pinball">
      <div className="xp-pinball-board">
        <strong>Score {String(score).padStart(6, "0")}</strong>
        <span>Balls {balls}</span>
        <span>Best {formatScore("pinball", best)}</span>
      </div>
      <p className="xp-pinball-status">{status}</p>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} aria-label="Orbital Pinball table" />
      <p className="xp-muted">Hold Space to pull the plunger, then release. Left and right arrows, or Z and M, move the flippers.</p>
      {askSave ? (
        <ArcadeSaveDialog
          title="Save this score?"
          detail={`You scored ${finalScore}. Name and email are optional.`}
          actionLabel="Save score"
          onSkip={() => setAskSave(false)}
          onSave={async ({ name, email }) => {
            const result = await saveScore({ name, email, game: "pinball", score: finalScore })
            setBest(result.best)
          }}
        />
      ) : null}
    </div>
  )
}
