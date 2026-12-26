import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { useLocation } from "react-router-dom"

export type SiteDesign = "classic" | "xp"

const STORAGE_KEY = "sd-site-design"

type DesignContextValue = {
  design: SiteDesign
  setDesign: (design: SiteDesign) => void
}

const DesignContext = createContext<DesignContextValue>({
  design: "classic",
  setDesign: () => undefined,
})

export function isXpPath(pathname: string) {
  return pathname === "/xp" || pathname.startsWith("/xp/")
}

export function readStoredDesign(): SiteDesign {
  try {
    return localStorage.getItem(STORAGE_KEY) === "xp" ? "xp" : "classic"
  } catch {
    return "classic"
  }
}

export function DesignProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const [design, setDesignState] = useState<SiteDesign>(() => (isXpPath(location.pathname) ? "xp" : "classic"))

  useEffect(() => {
    if (location.pathname === "/admin") return
    const next: SiteDesign = isXpPath(location.pathname) ? "xp" : "classic"
    setDesignState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* ignore quota / private mode */
    }
  }, [location.pathname])

  const value = useMemo(
    () => ({
      design,
      setDesign: (next: SiteDesign) => {
        setDesignState(next)
        try {
          localStorage.setItem(STORAGE_KEY, next)
        } catch {
          /* ignore quota / private mode */
        }
      },
    }),
    [design],
  )

  return <DesignContext.Provider value={value}>{children}</DesignContext.Provider>
}

export function useDesign() {
  return useContext(DesignContext)
}
