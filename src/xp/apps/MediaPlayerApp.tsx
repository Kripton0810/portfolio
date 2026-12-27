import { useEffect, useRef, useState } from "react"

const TRACKS = [
  { title: "Bliss Loop", freq: 220 },
  { title: "Start Menu", freq: 277 },
  { title: "Night City", freq: 330 },
]

export function MediaPlayerApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const audioRef = useRef<{ ctx: AudioContext; osc: OscillatorNode; gain: GainNode; analyser: AnalyserNode } | null>(null)
  const [track, setTrack] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    let frame = 0
    const data = new Uint8Array(64)

    function draw() {
      if (!ctx || !canvas) return
      ctx.fillStyle = "#050814"
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      const analyser = audioRef.current?.analyser
      if (analyser) analyser.getByteFrequencyData(data)
      else data.fill(playing ? 80 : 12)
      const width = canvas.width / data.length
      data.forEach((value, index) => {
        const height = (value / 255) * canvas.height
        ctx.fillStyle = `hsl(${200 + index * 2}, 90%, 60%)`
        ctx.fillRect(index * width, canvas.height - height, width - 2, height)
      })
      frame = window.requestAnimationFrame(draw)
    }

    frame = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(frame)
  }, [playing])

  useEffect(() => {
    return () => {
      audioRef.current?.osc.stop()
      audioRef.current?.ctx.close()
    }
  }, [])

  async function toggle() {
    if (playing) {
      audioRef.current?.osc.stop()
      audioRef.current = audioRef.current ? { ...audioRef.current, osc: audioRef.current.osc } : null
      setPlaying(false)
      return
    }
    const ctx = audioRef.current?.ctx ?? new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 128
    osc.type = "sawtooth"
    osc.frequency.value = TRACKS[track].freq
    gain.gain.value = 0.04
    osc.connect(gain)
    gain.connect(analyser)
    analyser.connect(ctx.destination)
    osc.start()
    audioRef.current = { ctx, osc, gain, analyser }
    setPlaying(true)
  }

  function changeTrack(next: number) {
    setTrack(next)
    if (audioRef.current) audioRef.current.osc.frequency.value = TRACKS[next].freq
  }

  return (
    <div className="xp-wmp">
      <div className="xp-wmp-title">Windows Media Player</div>
      <canvas ref={canvasRef} width={480} height={220} aria-label="Visualizer" />
      <p className="xp-copy">{TRACKS[track].title}</p>
      <div className="xp-solitaire-bar">
        <button type="button" className="xp-btn" onClick={() => changeTrack((track + TRACKS.length - 1) % TRACKS.length)}>
          Prev
        </button>
        <button type="button" className="xp-btn xp-btn-primary" onClick={toggle}>
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" className="xp-btn" onClick={() => changeTrack((track + 1) % TRACKS.length)}>
          Next
        </button>
      </div>
    </div>
  )
}
