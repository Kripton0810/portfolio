import { iconForApp, XpIcon } from "./XpIcon"
import type { XpWindowState } from "./windowManager"

function formatClock(date: Date) {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
}

export function XpTaskbar({
  startOpen,
  windows,
  focusedId,
  now,
  onToggleStart,
  onTaskClick,
}: {
  startOpen: boolean
  windows: XpWindowState[]
  focusedId: string | null
  now: Date
  onToggleStart: () => void
  onTaskClick: (id: XpWindowState["id"]) => void
}) {
  return (
    <div className="xp-taskbar">
      <button type="button" className={`xp-start ${startOpen ? "is-open" : ""}`} aria-expanded={startOpen} aria-controls="xp-start-menu" onClick={onToggleStart}>
        start
      </button>
      <div className="xp-task-windows">
        {windows.map((win) => (
          <button
            key={win.id}
            type="button"
            className={`xp-task-btn ${focusedId === win.id && !win.minimized ? "is-active" : ""}`}
            onClick={() => onTaskClick(win.id)}
          >
            <XpIcon name={iconForApp(win.id)} size={16} />
            <span>{win.title}</span>
          </button>
        ))}
      </div>
      <div className="xp-tray" aria-label="System tray">
        <span>SD</span>
        <time dateTime={now.toISOString()}>{formatClock(now)}</time>
      </div>
    </div>
  )
}
