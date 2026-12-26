import { useCallback, useEffect, useMemo, useRef, useState } from "react"

export type XpAppId =
  | "about"
  | "services"
  | "work"
  | "experience"
  | "education"
  | "achievements"
  | "resume"
  | "engineering"
  | "writing"
  | "contact"
  | "notes"
  | `case:${string}`

export type XpWindowState = {
  id: XpAppId
  title: string
  x: number
  y: number
  w: number
  h: number
  z: number
  minimized: boolean
  maximized: boolean
  closing?: boolean
  prev?: { x: number; y: number; w: number; h: number }
}

const DEFAULTS: Record<string, { w: number; h: number; title: string }> = {
  about: { w: 680, h: 520, title: "About Me" },
  services: { w: 560, h: 440, title: "Services" },
  work: { w: 780, h: 540, title: "Portfolio" },
  experience: { w: 600, h: 480, title: "Experience" },
  education: { w: 620, h: 480, title: "Education" },
  achievements: { w: 640, h: 500, title: "Achievements" },
  resume: { w: 700, h: 540, title: "Resume" },
  engineering: { w: 760, h: 540, title: "Engineering" },
  writing: { w: 560, h: 400, title: "Writing" },
  contact: { w: 560, h: 520, title: "Contact Me" },
  notes: { w: 480, h: 420, title: "Leave a note" },
}

function defaultsFor(id: XpAppId, title?: string) {
  if (id.startsWith("case:")) {
    return { w: 740, h: 560, title: title ?? "Case study" }
  }
  return DEFAULTS[id] ?? { w: 560, h: 420, title: title ?? id }
}

function viewportBox() {
  const width = typeof window === "undefined" ? 1280 : window.innerWidth
  const height = typeof window === "undefined" ? 800 : window.innerHeight - 30
  return { width, height }
}

function clampPosition(x: number, y: number, w: number, h: number) {
  const { width, height } = viewportBox()
  return {
    x: Math.min(Math.max(0, x), Math.max(0, width - Math.min(w, width) + 40)),
    y: Math.min(Math.max(0, y), Math.max(0, height - 36)),
    w: Math.min(Math.max(280, w), width),
    h: Math.min(Math.max(180, h), height),
  }
}

export function useWindowManager(isMobile: boolean) {
  const [windows, setWindows] = useState<XpWindowState[]>([])
  const closeTimers = useRef<number[]>([])

  useEffect(() => {
    return () => {
      closeTimers.current.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  useEffect(() => {
    setWindows((current) =>
      current.map((item) => {
        if (isMobile) {
          if (item.maximized) {
            return item.prev ? item : { ...item, prev: { x: item.x, y: item.y, w: item.w, h: item.h } }
          }
          return {
            ...item,
            maximized: true,
            prev: { x: item.x, y: item.y, w: item.w, h: item.h },
          }
        }
        if (item.maximized) {
          const spec = defaultsFor(item.id, item.title)
          const placed = clampPosition(item.prev?.x ?? item.x, item.prev?.y ?? item.y, spec.w, spec.h)
          return {
            ...item,
            maximized: false,
            ...placed,
            prev: undefined,
          }
        }
        return item
      }),
    )
  }, [isMobile])

  const focusedId = useMemo(() => {
    const visible = windows.filter((item) => !item.minimized && !item.closing)
    return visible.sort((a, b) => b.z - a.z)[0]?.id ?? null
  }, [windows])

  const openWindow = useCallback(
    (id: XpAppId, title?: string) => {
      setWindows((current) => {
        const existing = current.find((item) => item.id === id)
        const nextZ = Math.max(10, ...current.map((item) => item.z), 10) + 1
        if (existing) {
          return current.map((item) =>
            item.id === id
              ? {
                  ...item,
                  title: title ?? item.title,
                  minimized: false,
                  closing: false,
                  maximized: isMobile ? true : item.maximized,
                  z: nextZ,
                }
              : item,
          )
        }

        const spec = defaultsFor(id, title)
        const offset = (current.length % 6) * 22
        const placed = clampPosition(108 + offset, 24 + offset, spec.w, spec.h)
        const next: XpWindowState = {
          id,
          title: spec.title,
          ...placed,
          z: nextZ,
          minimized: false,
          maximized: isMobile,
          prev: isMobile ? { x: placed.x, y: placed.y, w: placed.w, h: placed.h } : undefined,
        }
        return [...current, next]
      })
    },
    [isMobile],
  )

  const focusWindow = useCallback((id: XpAppId) => {
    setWindows((current) => {
      const nextZ = Math.max(10, ...current.map((item) => item.z)) + 1
      return current.map((item) => (item.id === id ? { ...item, z: nextZ, minimized: false, closing: false } : item))
    })
  }, [])

  const closeWindow = useCallback((id: XpAppId) => {
    setWindows((current) => current.map((item) => (item.id === id ? { ...item, closing: true } : item)))
    const timer = window.setTimeout(() => {
      setWindows((current) => current.filter((item) => item.id !== id))
    }, 160)
    closeTimers.current.push(timer)
  }, [])

  const minimizeWindow = useCallback((id: XpAppId) => {
    setWindows((current) => current.map((item) => (item.id === id ? { ...item, minimized: true } : item)))
  }, [])

  const toggleMaximize = useCallback(
    (id: XpAppId) => {
      if (isMobile) return
      setWindows((current) =>
        current.map((item) => {
          if (item.id !== id) return item
          if (item.maximized) {
            return {
              ...item,
              maximized: false,
              x: item.prev?.x ?? item.x,
              y: item.prev?.y ?? item.y,
              w: item.prev?.w ?? item.w,
              h: item.prev?.h ?? item.h,
            }
          }
          return {
            ...item,
            maximized: true,
            prev: { x: item.x, y: item.y, w: item.w, h: item.h },
          }
        }),
      )
    },
    [isMobile],
  )

  const moveWindow = useCallback((id: XpAppId, x: number, y: number) => {
    setWindows((current) =>
      current.map((item) => {
        if (item.id !== id || item.maximized) return item
        const placed = clampPosition(x, y, item.w, item.h)
        return { ...item, x: placed.x, y: placed.y }
      }),
    )
  }, [])

  const resizeWindow = useCallback((id: XpAppId, w: number, h: number) => {
    setWindows((current) =>
      current.map((item) => {
        if (item.id !== id || item.maximized) return item
        const placed = clampPosition(item.x, item.y, w, h)
        return { ...item, w: placed.w, h: placed.h }
      }),
    )
  }, [])

  const cascadeWindows = useCallback(() => {
    setWindows((current) =>
      current.map((item, index) => {
        const placed = clampPosition(108 + index * 22, 24 + index * 22, item.w, item.h)
        return { ...item, maximized: false, minimized: false, ...placed }
      }),
    )
  }, [])

  const minimizeAll = useCallback(() => {
    setWindows((current) => current.map((item) => ({ ...item, minimized: true })))
  }, [])

  const taskClick = useCallback(
    (id: XpAppId) => {
      const target = windows.find((item) => item.id === id)
      if (!target) return
      if (target.minimized || focusedId !== id) {
        focusWindow(id)
        return
      }
      minimizeWindow(id)
    },
    [focusWindow, focusedId, minimizeWindow, windows],
  )

  return {
    windows,
    focusedId,
    openWindow,
    focusWindow,
    closeWindow,
    minimizeWindow,
    toggleMaximize,
    moveWindow,
    resizeWindow,
    cascadeWindows,
    minimizeAll,
    taskClick,
  }
}
