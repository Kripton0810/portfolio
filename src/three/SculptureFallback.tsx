export function SculptureFallback() {
  return (
    <svg viewBox="0 0 800 800" role="img" aria-label="Wireframe field fallback" className="h-full w-full">
      <rect width="800" height="800" fill="#050505" />
      <g fill="none" stroke="#d8d8d2" strokeOpacity="0.38" strokeWidth="0.7">
        {Array.from({ length: 28 }, (_, i) => (
          <ellipse
            key={`ring-${i}`}
            cx="400"
            cy="400"
            rx={48 + i * 11}
            ry={40 + i * 10}
            transform={`rotate(${i * 6.4} 400 400)`}
          />
        ))}
        {Array.from({ length: 18 }, (_, i) => (
          <ellipse
            key={`lobe-${i}`}
            cx={400 + Math.sin(i * 0.7) * 36}
            cy={400 + Math.cos(i * 0.55) * 28}
            rx={210 - i * 6}
            ry={90 + i * 8}
            transform={`rotate(${-28 + i * 9} 400 400)`}
          />
        ))}
      </g>
    </svg>
  )
}
