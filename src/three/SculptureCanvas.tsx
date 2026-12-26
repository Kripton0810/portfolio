import { Suspense, useEffect, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { Sculpture } from "./Sculpture"
import { SculptureFallback } from "./SculptureFallback"
import { sculptureMotion } from "./motionState"

export default function SculptureCanvas() {
  const [compact, setCompact] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)")
    const update = () => setCompact(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  if (failed || sculptureMotion.reduced) return <SculptureFallback />

  return (
    <Canvas
      dpr={[1, compact ? 1.2 : 1.5]}
      camera={{ position: [0, 0, compact ? 5.8 : 5.15], fov: 36 }}
      gl={{ antialias: !compact, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor("#000000", 0)
      }}
      onError={() => setFailed(true)}
      style={{ width: "100%", height: "100%" }}
    >
      <Suspense fallback={null}>
        <Sculpture compact={compact} />
      </Suspense>
    </Canvas>
  )
}
