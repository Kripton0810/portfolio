import { useRef, useState, type PointerEvent, type ReactNode } from "react"
import { gsap, useGSAP } from "../motion/register"
import type { XpWindowState } from "./windowManager"

export function XpWindow({
  win,
  active,
  isMobile,
  onFocus,
  onClose,
  onMinimize,
  onMaximize,
  onMove,
  onResize,
  chrome = "default",
  children,
}: {
  win: XpWindowState
  active: boolean
  isMobile: boolean
  onFocus: () => void
  onClose: () => void
  onMinimize: () => void
  onMaximize: () => void
  onMove: (x: number, y: number) => void
  onResize: (w: number, h: number) => void
  chrome?: "default" | "browser"
  children: ReactNode
}) {
  const root = useRef<HTMLElement>(null)
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  const resize = useRef<{ x: number; y: number; w: number; h: number } | null>(null)
  const [menu, setMenu] = useState<"file" | "view" | "help" | null>(null)

  useGSAP(
    () => {
      if (!root.current) return
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      if (win.closing) {
        gsap.to(root.current, { autoAlpha: 0, scale: reduce ? 1 : 0.98, duration: reduce ? 0 : 0.14, ease: "power1.in" })
        return
      }
      gsap.fromTo(
        root.current,
        { autoAlpha: 0, scale: reduce ? 1 : 0.98, y: reduce ? 0 : 8 },
        { autoAlpha: 1, scale: 1, y: 0, duration: reduce ? 0 : 0.18, ease: "power2.out" },
      )
    },
    { dependencies: [win.closing], scope: root },
  )

  if (win.minimized) return null

  const style = win.maximized || isMobile
    ? { left: 0, top: 0, width: "100%", height: "100%", zIndex: win.z }
    : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (isMobile || win.maximized) return
    if ((event.target as HTMLElement).closest("button")) return
    onFocus()
    drag.current = { dx: event.clientX - win.x, dy: event.clientY - win.y }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return
    onMove(event.clientX - drag.current.dx, event.clientY - drag.current.dy)
  }

  function startResize(event: PointerEvent<HTMLDivElement>) {
    if (isMobile || win.maximized) return
    event.stopPropagation()
    onFocus()
    resize.current = { x: event.clientX, y: event.clientY, w: win.w, h: win.h }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onResizeMove(event: PointerEvent<HTMLDivElement>) {
    if (!resize.current) return
    onResize(resize.current.w + (event.clientX - resize.current.x), resize.current.h + (event.clientY - resize.current.y))
  }

  return (
    <section
      ref={root}
      className={`xp-window ${active ? "" : "is-idle"} ${win.maximized || isMobile ? "is-max" : ""}`}
      style={style}
      role="dialog"
      aria-label={win.title}
      aria-modal="false"
      onMouseDown={onFocus}
    >
      <div
        className="xp-titlebar"
        onPointerDown={startDrag}
        onPointerMove={onDrag}
        onPointerUp={() => {
          drag.current = null
        }}
        onDoubleClick={onMaximize}
      >
        {chrome === "browser" ? <img className="xp-titlebar-icon" src="/xp-icons/explorer.png" alt="" /> : null}
        <span className="xp-titlebar-label">{win.title}</span>
        <div className="xp-caption-btns">
          <button type="button" aria-label={`Minimize ${win.title}`} onClick={onMinimize}>
            _
          </button>
          <button type="button" aria-label={win.maximized ? `Restore ${win.title}` : `Maximize ${win.title}`} onClick={onMaximize}>
            {win.maximized ? "❐" : "□"}
          </button>
          <button type="button" className="xp-close" aria-label={`Close ${win.title}`} onClick={onClose}>
            ×
          </button>
        </div>
      </div>
      {chrome === "browser" ? null : (
        <div className="xp-menubar">
          {(["file", "view", "help"] as const).map((item) => (
            <div key={item} className="xp-menu">
              <button
                type="button"
                className="xp-menu-btn"
                aria-expanded={menu === item}
                onClick={() => setMenu((current) => (current === item ? null : item))}
              >
                {item === "file" ? "File" : item === "view" ? "View" : "Help"}
              </button>
              {menu === item ? (
                <div className="xp-menu-drop" role="menu">
                  {item === "file" ? (
                    <button type="button" role="menuitem" onClick={onClose}>
                      Close
                    </button>
                  ) : null}
                  {item === "view" ? (
                    <button type="button" role="menuitem" onClick={onMaximize}>
                      {win.maximized ? "Restore" : "Maximize"}
                    </button>
                  ) : null}
                  {item === "help" ? (
                    <p className="xp-menu-help">Drag the title bar to move this window. Use the taskbar to restore it.</p>
                  ) : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
      <div className="xp-window-body">{children}</div>
      {chrome === "browser" ? null : (
        <div className="xp-statusbar">
          <span>{win.title}</span>
          <span>SD Workstation</span>
        </div>
      )}
      {!win.maximized && !isMobile ? (
        <div
          className="xp-resize"
          onPointerDown={startResize}
          onPointerMove={onResizeMove}
          onPointerUp={() => {
            resize.current = null
          }}
        />
      ) : null}
    </section>
  )
}
