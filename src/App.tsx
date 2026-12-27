import { useEffect } from "react"
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom"
import { Clippy } from "./assistant/Clippy"
import { Header } from "./components/Header"
import { ContentProvider } from "./lib/content"
import { DesignProvider, isXpPath } from "./lib/design"
import { resetScroll, SmoothScroll } from "./motion/SmoothScroll"
import { AdminPage } from "./pages/AdminPage"
import { CaseStudyPage } from "./pages/CaseStudyPage"
import { HomePage } from "./pages/HomePage"
import { XpDesktop } from "./xp/XpDesktop"

function AppShell() {
  const location = useLocation()
  const xp = isXpPath(location.pathname)

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual"
    }
  }, [])

  useEffect(() => {
    if (xp || location.pathname === "/admin") {
      window.scrollTo(0, 0)
      return
    }
    if (location.hash) return
    resetScroll()
  }, [location.hash, location.pathname, xp])

  if (xp) {
    return (
      <>
        <a href="#main" className="xp-skip">
          Skip to content
        </a>
        <Routes>
          <Route path="/xp" element={<XpDesktop />} />
          <Route path="/xp/work/:slug" element={<XpDesktop />} />
          <Route path="/xp/*" element={<Navigate to="/xp" replace />} />
        </Routes>
        <Clippy />
      </>
    )
  }

  const admin = location.pathname === "/admin"

  return (
    <SmoothScroll>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-4 focus:text-ink">
        Skip to content
      </a>
      {admin ? null : <Header />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/work/:slug" element={<CaseStudyPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </SmoothScroll>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ContentProvider>
        <DesignProvider>
          <AppShell />
        </DesignProvider>
      </ContentProvider>
    </BrowserRouter>
  )
}
