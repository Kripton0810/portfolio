export type XpMenuItem = {
  label: string
  onSelect: () => void
}

export function XpContextMenu({
  x,
  y,
  items,
  onClose,
}: {
  x: number
  y: number
  items: XpMenuItem[]
  onClose: () => void
}) {
  return (
    <div
      className="xp-context"
      role="menu"
      style={{ left: x, top: y }}
      onMouseDown={(event) => event.stopPropagation()}
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          role="menuitem"
          className="xp-context-item"
          onClick={() => {
            item.onSelect()
            onClose()
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
