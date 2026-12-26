import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { useContent } from "../lib/content"
import { useDesign } from "../lib/design"
import { ScrollTrigger } from "../motion/register"
import { AboutApp } from "./apps/AboutApp"
import { AchievementsApp } from "./apps/AchievementsApp"
import { CaseStudyApp } from "./apps/CaseStudyApp"
import { ContactApp } from "./apps/ContactApp"
import { EducationApp } from "./apps/EducationApp"
import { EngineeringApp } from "./apps/EngineeringApp"
import { ExperienceApp } from "./apps/ExperienceApp"
import { NotesApp } from "./apps/NotesApp"
import { ResumeApp } from "./apps/ResumeApp"
import { ServicesApp } from "./apps/ServicesApp"
import { WorkApp } from "./apps/WorkApp"
import { WritingApp } from "./apps/WritingApp"
import { XpContextMenu } from "./XpContextMenu"
import { XpIcon, type XpIconName } from "./XpIcon"
import { XpStartMenu } from "./XpStartMenu"
import { XpTaskbar } from "./XpTaskbar"
import { XpWindow } from "./XpWindow"
import { xpMotion } from "./xpMotion"
import { useWindowManager, type XpAppId } from "./windowManager"

const XpSystemCanvas = lazy(() => import("./XpSystemCanvas"))

const desktopIcons: { id: XpAppId; label: string; icon: XpIconName }[] = [
  { id: "about", label: "About Me", icon: "computer" },
  { id: "services", label: "Services", icon: "services" },
  { id: "work", label: "Portfolio", icon: "folder" },
  { id: "experience", label: "Experience", icon: "experience" },
  { id: "education", label: "Education", icon: "education" },
  { id: "achievements", label: "Achievements", icon: "achievements" },
  { id: "resume", label: "Resume", icon: "resume" },
  { id: "engineering", label: "Engineering", icon: "system" },
  { id: "writing", label: "Writing", icon: "notepad" },
  { id: "contact", label: "Contact Me", icon: "mail" },
  { id: "notes", label: "Leave a note", icon: "document" },
]

const hashToApp: Record<string, XpAppId> = {
  hero: "about",
  about: "about",
  services: "services",
  work: "work",
  experience: "experience",
  education: "education",
  achievements: "achievements",
  resume: "resume",
  engineering: "engineering",
  writing: "writing",
  contact: "contact",
  notes: "notes",
}

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 767px)").matches)
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)")
    const onChange = () => setMobile(media.matches)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [])
  return mobile
}

export function XpDesktop() {
  const { content } = useContent()
  const { setDesign } = useDesign()
  const location = useLocation()
  const navigate = useNavigate()
  const { slug } = useParams()
  const isMobile = useIsMobile()
  const manager = useWindowManager(isMobile)
  const [startOpen, setStartOpen] = useState(false)
  const [selected, setSelected] = useState<XpAppId | null>(null)
  const [now, setNow] = useState(() => new Date())
  const [booting, setBooting] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)
  const showResume = !content.contact.resumeUrl.placeholder
  const openAppRef = useRef<(id: XpAppId, title?: string) => void>(() => undefined)

  const icons = useMemo(() => desktopIcons.filter((item) => item.id !== "resume" || showResume), [showResume])

  useEffect(() => {
    document.documentElement.style.overflow = "hidden"
    document.body.style.overflow = "hidden"
    return () => {
      document.documentElement.style.overflow = ""
      document.body.style.overflow = ""
    }
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle("xp-booting", booting)
    return () => document.documentElement.classList.remove("xp-booting")
  }, [booting])

  useEffect(() => {
    if (!booting) return
    const timer = window.setTimeout(() => setBooting(false), 2800)
    return () => window.clearTimeout(timer)
  }, [booting])

  useEffect(() => {
    if (slug) {
      const project = content.projects.find((item) => item.slug === slug)
      manager.openWindow(`case:${slug}`, project?.name ?? "Case study")
      return
    }
    const hash = location.hash.replace("#", "")
    if (hash && hashToApp[hash]) {
      manager.openWindow(hashToApp[hash])
      return
    }
    manager.openWindow("about")
    // Open the matching window when the XP route or hash changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, location.hash, content.projects])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (menu) {
          setMenu(null)
          return
        }
        if (startOpen) {
          setStartOpen(false)
          return
        }
        const target = event.target as HTMLElement | null
        if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return
        if (document.body.dataset.clippyOpen === "true") return
        if (manager.focusedId) closeWindow(manager.focusedId)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [manager, menu, startOpen])

  useEffect(() => {
    function onClippy(event: Event) {
      const action = (event as CustomEvent<{ type: string; id?: string; slug?: string; name?: string }>).detail
      if (!action) return
      if (action.type === "case" && action.slug) {
        openAppRef.current(`case:${action.slug}`, action.name)
        return
      }
      if (action.type === "section" && action.id) {
        const mapped = hashToApp[action.id] ?? (action.id as XpAppId)
        openAppRef.current(mapped)
      }
    }
    window.addEventListener("sd-clippy", onClippy)
    return () => window.removeEventListener("sd-clippy", onClippy)
  }, [])

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      xpMotion.pointerX = (event.clientX / window.innerWidth) * 2 - 1
      xpMotion.pointerY = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener("pointermove", onMove)
    return () => window.removeEventListener("pointermove", onMove)
  }, [])

  useEffect(() => {
    const body = document.querySelector<HTMLElement>(".xp-window:not(.is-idle) .xp-window-body")
    if (!body) {
      xpMotion.progress = 0
      return
    }
    const trigger = ScrollTrigger.create({
      scroller: body,
      start: 0,
      end: "max",
      onUpdate: (self) => {
        xpMotion.progress = self.progress
      },
    })
    ScrollTrigger.refresh()
    return () => trigger.kill()
  }, [manager.focusedId, manager.windows])

  function openApp(id: XpAppId, title?: string) {
    setStartOpen(false)
    setMenu(null)
    manager.openWindow(id, title)
    if (id.startsWith("case:")) {
      navigate(`/xp/work/${id.slice(5)}`)
      return
    }
    if (slug) navigate("/xp")
  }
  openAppRef.current = openApp

  function closeWindow(id: XpAppId) {
    manager.closeWindow(id)
    if (id.startsWith("case:") && slug) navigate("/xp")
  }

  function renderApp(id: XpAppId) {
    if (id === "about") {
      return (
        <AboutApp
          onOpenResume={() => openApp("resume")}
          onOpenContact={() => openApp("contact")}
          onOpenWork={() => openApp("work")}
          onOpenExperience={() => openApp("experience")}
          onOpenEducation={() => openApp("education")}
        />
      )
    }
    if (id === "services") return <ServicesApp />
    if (id === "work") return <WorkApp onOpenCase={(projectSlug, name) => openApp(`case:${projectSlug}`, name)} />
    if (id === "experience") return <ExperienceApp />
    if (id === "education") return <EducationApp />
    if (id === "achievements") return <AchievementsApp />
    if (id === "resume") return <ResumeApp />
    if (id === "engineering") return <EngineeringApp />
    if (id === "writing") return <WritingApp />
    if (id === "contact") return <ContactApp onOpenResume={() => openApp("resume")} />
    if (id === "notes") return <NotesApp />
    if (id.startsWith("case:")) return <CaseStudyApp slug={id.slice(5)} onBack={() => openApp("work")} />
    return null
  }

  return (
    <div className="xp-root" id="main">
      {booting ? (
        <div className="xp-boot" role="status" aria-live="polite">
          <div className="xp-boot-stage">
            <img className="xp-boot-logo" src="/xp-icons/boot-logo.png" alt="" />
            <div className="xp-boot-bar" aria-hidden="true">
              <div className="xp-boot-blocks">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
          <div className="xp-boot-foot">
            <span>Copyright © Microsoft Corporation</span>
            <img src="/xp-icons/boot-ms.png" alt="" />
          </div>
          <span className="xp-boot-label">Starting Windows</span>
        </div>
      ) : null}
      <div className="xp-wallpaper" aria-hidden="true" />
      <div className="xp-scene" aria-hidden="true">
        <Suspense fallback={null}>
          <XpSystemCanvas />
        </Suspense>
      </div>
      <div
        className="xp-desktop"
        onMouseDown={() => {
          setStartOpen(false)
          setSelected(null)
          setMenu(null)
        }}
        onContextMenu={(event) => {
          event.preventDefault()
          setStartOpen(false)
          setMenu({ x: event.clientX, y: event.clientY })
        }}
      >
        <div className="xp-icons">
          {icons.map((item) => (
            <button
              key={item.id}
              type="button"
              className="xp-icon"
              aria-selected={selected === item.id}
              onMouseDown={(event) => event.stopPropagation()}
              onClick={() => {
                if (isMobile) {
                  openApp(item.id)
                  return
                }
                setSelected(item.id)
              }}
              onDoubleClick={() => openApp(item.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter") openApp(item.id)
              }}
            >
              <XpIcon name={item.icon} size={48} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        {manager.windows.map((win) => (
          <XpWindow
            key={win.id}
            win={win}
            active={manager.focusedId === win.id}
            isMobile={isMobile}
            onFocus={() => manager.focusWindow(win.id)}
            onClose={() => closeWindow(win.id)}
            onMinimize={() => manager.minimizeWindow(win.id)}
            onMaximize={() => manager.toggleMaximize(win.id)}
            onMove={(x, y) => manager.moveWindow(win.id, x, y)}
            onResize={(w, h) => manager.resizeWindow(win.id, w, h)}
          >
            {renderApp(win.id)}
          </XpWindow>
        ))}
      </div>
      {menu ? (
        <XpContextMenu
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          items={[
            { label: "Open Portfolio", onSelect: () => openApp("work") },
            { label: "Open About Me", onSelect: () => openApp("about") },
            { label: "Cascade windows", onSelect: manager.cascadeWindows },
            { label: "Show desktop", onSelect: manager.minimizeAll },
            {
              label: "Classic site",
              onSelect: () => {
                setDesign("classic")
                navigate("/")
              },
            },
          ]}
        />
      ) : null}
      {startOpen ? (
        <XpStartMenu
          name={content.name}
          showResume={showResume}
          onOpen={(id) => openApp(id)}
          onClassic={() => {
            setDesign("classic")
            navigate("/")
          }}
        />
      ) : null}
      <XpTaskbar
        startOpen={startOpen}
        windows={manager.windows}
        focusedId={manager.focusedId}
        now={now}
        onToggleStart={() => setStartOpen((value) => !value)}
        onTaskClick={manager.taskClick}
      />
    </div>
  )
}
