import { Suspense, useEffect, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { XpSystemScene } from "./XpSystemScene"
import { xpMotion } from "./xpMotion"

export default function XpSystemCanvas() {
  const [compact, setCompact] = useState(() => window.matchMedia("(max-width: 767px)").matches)
  const [failed, setFailed] = useState(false)
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches)

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)")
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => {
      setCompact(media.matches)
      setReduced(reduce.matches)
      xpMotion.reduced = reduce.matches
    }
    update()
    media.addEventListener("change", update)
    reduce.addEventListener("change", update)
    return () => {
      media.removeEventListener("change", update)
      reduce.removeEventListener("change", update)
    }
  }, [])

  if (failed || reduced) return null

  return (
    <Canvas
      dpr={[1, compact ? 1.15 : 1.4]}
      camera={{ position: [0, 0.2, compact ? 6.8 : 7.1], fov: 38 }}
      gl={{ antialias: !compact, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => gl.setClearColor("#000000", 0)}
      onError={() => setFailed(true)}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.85} />
      <directionalLight position={[3.2, 4.4, 2.6]} intensity={1.15} />
      <directionalLight position={[-2.4, 1.2, -2]} intensity={0.35} />
      <Suspense fallback={null}>
        <XpSystemScene compact={compact} />
      </Suspense>
    </Canvas>
  )
}
