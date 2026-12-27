import { iconForApp, XpIcon } from "./XpIcon"
import type { XpWindowState } from "./windowManager"

function formatClock(date: Date) {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
}

function WindowsFlag() {
  return (
    <svg className="xp-start-flag" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M1.2 3.1c2.4-.7 4.5-.4 6.3.4v5.2c-1.8-.7-3.9-1-6.3-.3z" fill="#f25022" />
      <path d="M8.3 3.7c1.9-.9 4.2-1.2 7.5-.3v5.1c-3.2-.8-5.5-.5-7.5.4z" fill="#7fba00" />
      <path d="M1.2 9.2c2.4-.7 4.5-.4 6.3.4v5.3c-1.8-.8-3.9-1.1-6.3-.4z" fill="#00a4ef" />
      <path d="M8.3 9.8c1.9-.9 4.2-1.2 7.5-.3v5.2c-3.2-.8-5.5-.5-7.5.4z" fill="#ffb900" />
    </svg>
  )
}

function TrayIcon({ name }: { name: "volume" | "network" | "shield" | "usb" }) {
  if (name === "volume") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M2.2 6.1h2.3L8 3.4v9.2L4.5 9.9H2.2z" fill="#f4f7ff" />
        <path d="M10 5.4c1.1.8 1.1 4.4 0 5.2M11.8 3.8c2 1.5 2 6.9 0 8.4" fill="none" stroke="#f4f7ff" strokeWidth="1.2" />
      </svg>
    )
  }
  if (name === "network") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <rect x="1.6" y="3.2" width="7.2" height="5.4" rx="0.6" fill="#d7ecff" stroke="#083d86" strokeWidth="0.7" />
        <rect x="7.2" y="7.2" width="7.2" height="5.4" rx="0.6" fill="#9fd0ff" stroke="#083d86" strokeWidth="0.7" />
      </svg>
    )
  }
  if (name === "shield") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 1.6 13.2 3.5v4.1c0 3.2-2.1 5.5-5.2 6.8C4.9 13.1 2.8 10.8 2.8 7.6V3.5z" fill="#f2c14b" stroke="#8a5a10" strokeWidth="0.7" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <rect x="6.4" y="1.8" width="3.2" height="5.2" rx="0.5" fill="#d9d9d9" />
      <path d="M4.4 7h7.2v2.2c0 2.2-1.5 3.8-3.6 3.8S4.4 11.4 4.4 9.2z" fill="#4caf50" />
    </svg>
  )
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
        <WindowsFlag />
        Start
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
        <button type="button" className="xp-tray-hide" aria-label="Show hidden icons">
          <span aria-hidden="true">«</span>
        </button>
        <span className="xp-tray-icon" title="Volume">
          <TrayIcon name="volume" />
        </span>
        <span className="xp-tray-icon" title="Network">
          <TrayIcon name="network" />
        </span>
        <span className="xp-tray-icon" title="Security">
          <TrayIcon name="shield" />
        </span>
        <span className="xp-tray-icon" title="USB">
          <TrayIcon name="usb" />
        </span>
        <time dateTime={now.toISOString()}>{formatClock(now)}</time>
      </div>
    </div>
  )
}
