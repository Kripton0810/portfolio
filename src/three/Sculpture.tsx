import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { IcosahedronGeometry, WireframeGeometry, type Group, type LineSegments } from "three"
import { sculptureMotion } from "./motionState"

function organicWave(x: number, y: number, z: number, radius: number, amount: number) {
  const nx = x / radius
  const ny = y / radius
  const nz = z / radius
  const lobes =
    Math.sin(nx * 2.15 + 0.35) * Math.cos(ny * 1.55 - nz * 1.25) +
    0.74 * Math.sin(ny * 2.9 + nx * 1.15) +
    0.6 * Math.cos(nz * 3.05 - ny * 1.7) +
    0.36 * Math.sin((nx - nz) * 5.35 + ny * 2.15) +
    0.2 * Math.cos(nx * 7.2 + ny * 6.3 - nz * 4.7)
  return 1 + amount * lobes
}

function displacedBlob(radius: number, detail: number, amount: number) {
  const geometry = new IcosahedronGeometry(radius, detail)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const wave = organicWave(x, y, z, radius, amount)
    position.setXYZ(i, x * wave * 1.08, y * wave * 0.93, z * wave * 1.03)
  }
  geometry.computeVertexNormals()
  return geometry
}

function wireBlob(radius: number, detail: number, amount: number) {
  const solid = displacedBlob(radius, detail, amount)
  const wire = new WireframeGeometry(solid)
  solid.dispose()
  return wire
}

export function Sculpture({ compact = false }: { compact?: boolean }) {
  const group = useRef<Group>(null)
  const outer = useRef<LineSegments>(null)
  const inner = useMemo(() => wireBlob(1.52, compact ? 16 : 32, 0.2), [compact])
  const shell = useMemo(() => wireBlob(1.9, compact ? 12 : 24, 0.27), [compact])

  useFrame((state) => {
    const motion = sculptureMotion
    const t = state.clock.elapsedTime
    if (!group.current) return

    const idle = motion.reduced ? 0 : t * 0.07
    group.current.rotation.y = idle + motion.progress * Math.PI * 0.65 + motion.pointerX * 0.16
    group.current.rotation.x = -0.08 + motion.pointerY * 0.1 + motion.progress * 0.18
    group.current.rotation.z = motion.pointerX * 0.04
    group.current.position.y = Math.sin(t * 0.4) * (motion.reduced ? 0 : 0.04) - motion.progress * 0.16
    const scale = (compact ? 0.82 : 1.08) * (1 - motion.progress * 0.1)
    group.current.scale.setScalar(scale)

    if (outer.current && !motion.reduced) outer.current.rotation.z += 0.0012

    state.camera.position.z = (compact ? 5.8 : 5.15) + motion.progress * 0.55
    state.camera.lookAt(0, 0, 0)
  })

  return (
    <group ref={group}>
      <lineSegments geometry={inner}>
        <lineBasicMaterial color="#8f8f8f" transparent opacity={0.2} />
      </lineSegments>
      <lineSegments ref={outer} geometry={shell}>
        <lineBasicMaterial color="#e6e6e1" transparent opacity={0.46} />
      </lineSegments>
    </group>
  )
}
