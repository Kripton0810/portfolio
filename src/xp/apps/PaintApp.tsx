import { useEffect, useRef, useState, type PointerEvent } from "react"
import { fetchProfile, readVisitor, saveDrawing, type DrawingRow } from "../../lib/arcade"
import { ArcadeSaveDialog } from "./ArcadeSaveDialog"

const COLORS = ["#000000", "#ffffff", "#7f7f7f", "#c0c0c0", "#800000", "#ff0000", "#808000", "#ffff00", "#008000", "#00ff00", "#008080", "#00ffff", "#000080", "#0000ff", "#800080", "#ff00ff"]

type Tool = "pencil" | "eraser" | "line" | "rect" | "ellipse"

const TOOLS: { id: Tool; label: string; mark: string }[] = [
  { id: "pencil", label: "Pencil", mark: "✎" },
  { id: "eraser", label: "Eraser", mark: "⌫" },
  { id: "line", label: "Line", mark: "╱" },
  { id: "rect", label: "Rectangle", mark: "▭" },
  { id: "ellipse", label: "Ellipse", mark: "○" },
]

export function PaintApp() {
  const visitor = readVisitor()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const start = useRef({ x: 0, y: 0 })
  const snapshot = useRef<ImageData | null>(null)
  const [tool, setTool] = useState<Tool>("pencil")
  const [color, setColor] = useState("#000000")
  const [size, setSize] = useState(4)
  const [dirty, setDirty] = useState(false)
  const [askSave, setAskSave] = useState(false)
  const [mine, setMine] = useState<DrawingRow[]>([])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    fetchProfile(visitor.visitorId)
      .then((profile) => {
        setMine(profile.drawings)
        const latest = profile.drawings[0]
        if (!latest) return
        const image = new Image()
        image.crossOrigin = "anonymous"
        image.onload = () => {
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
        }
        image.src = latest.url
      })
      .catch(() => undefined)
  }, [visitor.visitorId])

  function point(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!
    const box = canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - box.left) / box.width) * canvas.width,
      y: ((event.clientY - box.top) / box.height) * canvas.height,
    }
  }

  function strokeStyle(ctx: CanvasRenderingContext2D) {
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color
    ctx.fillStyle = tool === "eraser" ? "#ffffff" : color
    ctx.lineWidth = tool === "eraser" ? size * 2 : size
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
  }

  function drawShape(ctx: CanvasRenderingContext2D, x: number, y: number) {
    const x0 = start.current.x
    const y0 = start.current.y
    ctx.beginPath()
    if (tool === "line") {
      ctx.moveTo(x0, y0)
      ctx.lineTo(x, y)
      ctx.stroke()
      return
    }
    if (tool === "rect") {
      ctx.strokeRect(Math.min(x0, x), Math.min(y0, y), Math.abs(x - x0), Math.abs(y - y0))
      return
    }
    ctx.ellipse((x0 + x) / 2, (y0 + y) / 2, Math.abs(x - x0) / 2, Math.abs(y - y0) / 2, 0, 0, Math.PI * 2)
    ctx.stroke()
  }

  function paint(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx || !drawing.current) return
    const { x, y } = point(event)
    strokeStyle(ctx)
    if (tool === "pencil" || tool === "eraser") {
      ctx.lineTo(x, y)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(x, y)
    } else if (snapshot.current) {
      ctx.putImageData(snapshot.current, 0, 0)
      drawShape(ctx, x, y)
    }
    setDirty(true)
  }

  function download() {
    const link = document.createElement("a")
    link.download = "sd-paint.png"
    link.href = canvasRef.current?.toDataURL() ?? ""
    link.click()
  }

  function clearCanvas() {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    setDirty(true)
  }

  return (
    <div className="xp-paint">
      <div className="xp-paint-tools">
        <button type="button" className={`xp-btn ${tool === "pencil" ? "xp-btn-primary" : ""}`} onClick={() => setTool("pencil")}>
          Pencil
        </button>
        <button type="button" className={`xp-btn ${tool === "eraser" ? "xp-btn-primary" : ""}`} onClick={() => setTool("eraser")}>
          Eraser
        </button>
        <label>
          Size
          <input type="range" min={1} max={18} value={size} onChange={(event) => setSize(Number(event.target.value))} />
        </label>
        <button type="button" className="xp-btn" onClick={clearCanvas}>
          Clear
        </button>
        <button type="button" className="xp-btn" onClick={download}>
          Download
        </button>
        <button type="button" className="xp-btn xp-btn-primary" onClick={() => setAskSave(true)}>
          Save
        </button>
      </div>
      <div className="xp-paint-body">
        <div className="xp-paint-toolbox" role="toolbar" aria-label="Paint tools">
          {TOOLS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={tool === item.id ? "is-active" : ""}
              aria-label={item.label}
              aria-pressed={tool === item.id}
              onClick={() => setTool(item.id)}
            >
              {item.mark}
            </button>
          ))}
        </div>
        <canvas
          ref={canvasRef}
          width={640}
          height={360}
          onPointerDown={(event) => {
            const canvas = canvasRef.current
            const ctx = canvas?.getContext("2d")
            if (!canvas || !ctx) return
            event.currentTarget.setPointerCapture(event.pointerId)
            drawing.current = true
            const { x, y } = point(event)
            start.current = { x, y }
            strokeStyle(ctx)
            if (tool === "pencil" || tool === "eraser") {
              ctx.beginPath()
              ctx.moveTo(x, y)
              ctx.lineTo(x + 0.01, y)
              ctx.stroke()
            } else {
              snapshot.current = ctx.getImageData(0, 0, canvas.width, canvas.height)
            }
            setDirty(true)
          }}
          onPointerMove={paint}
          onPointerUp={(event) => {
            drawing.current = false
            snapshot.current = null
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              event.currentTarget.releasePointerCapture(event.pointerId)
            }
          }}
        />
      </div>
      <div className="xp-paint-colors">
        <span className="xp-paint-current" style={{ background: tool === "eraser" ? "#ffffff" : color }} />
        {COLORS.map((item) => (
          <button
            key={item}
            type="button"
            className={`xp-paint-swatch ${color === item ? "is-active" : ""}`}
            style={{ background: item }}
            aria-label={item}
            onClick={() => {
              setColor(item)
              if (tool === "eraser") setTool("pencil")
            }}
          />
        ))}
      </div>
      <div className="xp-paint-status">{dirty ? "Unsaved drawing" : mine.length ? "Loaded your last saved drawing" : "Pencil, eraser, line, rectangle, and ellipse are ready."}</div>
      {mine.length ? (
        <div className="xp-paint-mine">
          {mine.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                const canvas = canvasRef.current
                const ctx = canvas?.getContext("2d")
                if (!canvas || !ctx) return
                const image = new Image()
                image.crossOrigin = "anonymous"
                image.onload = () => ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
                image.src = item.url
              }}
            >
              <img src={item.url} alt={`Saved drawing by ${item.name}`} />
            </button>
          ))}
        </div>
      ) : null}
      {askSave ? (
        <ArcadeSaveDialog
          title="Save this drawing?"
          detail="Your drawing will be here the next time you visit. Name and email are optional."
          actionLabel="Save drawing"
          onSkip={() => setAskSave(false)}
          onSave={async ({ name, email }) => {
            const image = canvasRef.current?.toDataURL("image/png") ?? ""
            const result = await saveDrawing({ name, email, image })
            setDirty(false)
            setMine((current) => [{ id: Date.now(), name: name || "Guest", url: result.url, createdAt: new Date().toISOString() }, ...current])
          }}
        />
      ) : null}
    </div>
  )
}
