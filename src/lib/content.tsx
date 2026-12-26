import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { siteContent } from "../content/site"
import type { SiteContent } from "../content/types"
import { sanitizeContent } from "../xp/published"
import { apiEnabled, apiFetch } from "./api"

type ContentContextValue = {
  content: SiteContent
  source: "bundle" | "api"
  ready: boolean
}

const ContentContext = createContext<ContentContextValue>({
  content: siteContent,
  source: "bundle",
  ready: true,
})

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(() => sanitizeContent(siteContent))
  const [source, setSource] = useState<"bundle" | "api">("bundle")
  const [ready, setReady] = useState(!apiEnabled())

  useEffect(() => {
    if (!apiEnabled()) return
    let cancelled = false

    apiFetch<SiteContent>("/api/content")
      .then((payload) => {
        if (cancelled || !payload?.projects) return
        setContent(sanitizeContent(payload))
        setSource("api")
      })
      .catch(() => {
        if (!cancelled) {
          setContent(sanitizeContent(siteContent))
          setSource("bundle")
        }
      })
      .finally(() => {
        if (!cancelled) setReady(true)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo(() => ({ content, source, ready }), [content, source, ready])
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export function useContent() {
  return useContext(ContentContext)
}
