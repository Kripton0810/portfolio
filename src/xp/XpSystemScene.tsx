import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { type Group, type Mesh } from "three"
import { xpMotion } from "./xpMotion"

function Layer({
  y,
  color,
  width,
  depth,
}: {
  y: number
  color: string
  width: number
  depth: number
}) {
  return (
    <mesh position={[0, y, 0]} castShadow receiveShadow>
      <boxGeometry args={[width, 0.12, depth]} />
      <meshStandardMaterial color={color} metalness={0.22} roughness={0.38} />
    </mesh>
  )
}

function Node({ position, color }: { position: [number, number, number]; color: string }) {
  const ref = useRef<Mesh>(null)
  useFrame((state) => {
    if (!ref.current || xpMotion.reduced) return
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8 + position[0]) * 0.03
  })
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.09, 16, 16]} />
      <meshStandardMaterial color={color} metalness={0.3} roughness={0.28} />
    </mesh>
  )
}

export function XpSystemScene({ compact = false }: { compact?: boolean }) {
  const group = useRef<Group>(null)
  const nodes = useMemo(
    () =>
      [
        [-0.7, 0.55, 0.35, "#f2d27a"],
        [0.75, 0.55, -0.2, "#f2d27a"],
        [-0.45, 0.05, -0.4, "#9ad0ff"],
        [0.55, 0.05, 0.4, "#9ad0ff"],
        [0, -0.48, 0.1, "#b7e0a8"],
      ] as const,
    [],
  )

  useFrame((state) => {
    if (!group.current) return
    const idle = xpMotion.reduced ? 0 : state.clock.elapsedTime * 0.08
    group.current.rotation.y = idle + xpMotion.progress * 0.7 + xpMotion.pointerX * 0.18
    group.current.rotation.x = -0.28 + xpMotion.pointerY * 0.1 + xpMotion.progress * 0.12
    group.current.position.x = compact ? -0.35 : -0.55
    group.current.position.y = compact ? -0.1 : 0
    const scale = (compact ? 0.5 : 0.56) * (1 - xpMotion.progress * 0.06)
    group.current.scale.setScalar(scale)
    state.camera.position.z = (compact ? 6.8 : 7.1) + xpMotion.progress * 0.35
    state.camera.lookAt(0, 0, 0)
  })

  return (
    <group ref={group}>
      <Layer y={0.48} color="#7eade8" width={2.3} depth={1.45} />
      <Layer y={0} color="#4f86d4" width={2.05} depth={1.28} />
      <Layer y={-0.48} color="#6aa35a" width={1.8} depth={1.12} />
      {nodes.map(([x, y, z, color]) => (
        <Node key={`${x}-${y}-${z}`} position={[x, y, z]} color={color} />
      ))}
    </group>
  )
}
