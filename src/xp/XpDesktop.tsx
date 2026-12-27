import { useEffect, useMemo, useRef, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { gsap, useGSAP } from "../motion/register"
import { useContent } from "../lib/content"
import { useDesign } from "../lib/design"
import { AboutApp } from "./apps/AboutApp"
import { AchievementsApp } from "./apps/AchievementsApp"
import { CaseStudyApp } from "./apps/CaseStudyApp"
import { ContactApp } from "./apps/ContactApp"
import { EducationApp } from "./apps/EducationApp"
import { EngineeringApp } from "./apps/EngineeringApp"
import { ExperienceApp } from "./apps/ExperienceApp"
import { GamesApp } from "./apps/GamesApp"
import { InternetExplorerApp } from "./apps/InternetExplorerApp"
import { MediaPlayerApp } from "./apps/MediaPlayerApp"
import { MessengerApp } from "./apps/MessengerApp"
import { MinesweeperApp } from "./apps/MinesweeperApp"
import { NotesApp } from "./apps/NotesApp"
import { PaintApp } from "./apps/PaintApp"
import { PinballApp } from "./apps/PinballApp"
import { ResumeApp } from "./apps/ResumeApp"
import { ServicesApp } from "./apps/ServicesApp"
import { SolitaireApp } from "./apps/SolitaireApp"
import { WorkApp } from "./apps/WorkApp"
import { WritingApp } from "./apps/WritingApp"
import { Bsod } from "./Bsod"
import { XpContextMenu } from "./XpContextMenu"
import { XpIcon, type XpIconName } from "./XpIcon"
import { XpStartMenu } from "./XpStartMenu"
import { XpTaskbar } from "./XpTaskbar"
import { XpWindow } from "./XpWindow"
import { useWindowManager, type XpAppId } from "./windowManager"

const desktopIcons: { id: XpAppId; label: string; icon: XpIconName }[] = [
  { id: "about", label: "About Me", icon: "computer" },
  { id: "explorer", label: "Internet Explorer", icon: "explorer" },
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
  { id: "games", label: "Games", icon: "games" },
  { id: "messenger", label: "Messenger", icon: "messenger" },
  { id: "mediaplayer", label: "Media Player", icon: "mediaplayer" },
  { id: "paint", label: "Paint", icon: "paint" },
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
  games: "games",
  messenger: "messenger",
  paint: "paint",
  explorer: "explorer",
  internet: "explorer",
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
  const [startup, setStartup] = useState<"boot" | "welcome" | "ready">(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "ready" : "boot",
  )
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)
  const [bsod, setBsod] = useState(false)
  const cheat = useRef("")
  const bootAudioRef = useRef<HTMLAudioElement>(null)
  const bootScreenRef = useRef<HTMLDivElement>(null)
  const welcomeScreenRef = useRef<HTMLDivElement>(null)
  const audioStartedRef = useRef(false)
  const startupRef = useRef(startup)
  const [needsAudioGesture, setNeedsAudioGesture] = useState(false)
  const starting = startup !== "ready"
  startupRef.current = startup
  const startupSound = `${import.meta.env.BASE_URL}xp-startup.mp3?v=2`
  const showResume = !content.contact.resumeUrl.placeholder
  const openAppRef = useRef<(id: XpAppId, title?: string) => void>(() => undefined)

  const icons = useMemo(() => desktopIcons.filter((item) => item.id !== "resume" || showResume), [showResume])

  useEffect(() => {
    document.documentElement.style.overflow = "hidden"
    document.body.style.overflow = "hidden"
    window.scrollTo(0, 0)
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
    document.documentElement.classList.toggle("xp-booting", starting)
    return () => document.documentElement.classList.remove("xp-booting")
  }, [starting])

  useEffect(() => {
    if (startup !== "boot") return
    const timer = window.setTimeout(() => setStartup("welcome"), 2800)
    return () => window.clearTimeout(timer)
  }, [startup])

  useEffect(() => {
    if (startup === "ready") return

    const playWelcomeSound = () => {
      const audio = bootAudioRef.current
      if (!audio || startup !== "welcome") return
      audio.muted = false
      audio.volume = 1
      void audio
        .play()
        .then(() => {
          audioStartedRef.current = true
          setNeedsAudioGesture(false)
        })
        .catch((error: unknown) => {
          audioStartedRef.current = false
          const blocked = error instanceof DOMException && error.name === "NotAllowedError"
          setNeedsAudioGesture(blocked)
        })
    }

    const unlock = () => {
      const audio = bootAudioRef.current
      if (!audio) return
      if (startup === "welcome") {
        playWelcomeSound()
        return
      }
      audio.muted = true
      void audio
        .play()
        .then(() => {
          if (startupRef.current !== "boot") return
          audio.pause()
          audio.currentTime = 0
          audio.muted = false
        })
        .catch(() => {
          audio.muted = false
        })
    }

    if (startup === "welcome") {
      audioStartedRef.current = false
      playWelcomeSound()
    }

    window.addEventListener("pointerdown", unlock)
    window.addEventListener("keydown", unlock)
    return () => {
      window.removeEventListener("pointerdown", unlock)
      window.removeEventListener("keydown", unlock)
    }
  }, [startup])

  useEffect(() => {
    return () => {
      const audio = bootAudioRef.current
      if (!audio) return
      audio.pause()
      audio.currentTime = 0
    }
  }, [])

  useGSAP(
    () => {
      if (startup !== "welcome" || !bootScreenRef.current || !welcomeScreenRef.current) return
      const audio = bootAudioRef.current
      let finished = false
      const fadeOut = () => {
        if (finished || !welcomeScreenRef.current) return
        finished = true
        gsap.to(welcomeScreenRef.current, {
          autoAlpha: 0,
          duration: 0.75,
          ease: "power1.inOut",
          onComplete: () => setStartup("ready"),
        })
      }
      gsap
        .timeline()
        .fromTo(welcomeScreenRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "power1.inOut" })
        .to(bootScreenRef.current, { autoAlpha: 0, duration: 0.6, ease: "power1.inOut" }, 0)
      const welcomeShownAt = Date.now()
      const onEnded = () => fadeOut()
      audio?.addEventListener("ended", onEnded)
      const watch = window.setInterval(() => {
        if (!audio) return
        if (audio.error) {
          if (Date.now() - welcomeShownAt >= 5200) fadeOut()
          return
        }
        if (!audioStartedRef.current) return
        if (audio.ended || (audio.duration > 0 && audio.currentTime >= audio.duration - 0.05)) fadeOut()
      }, 200)
      return () => {
        audio?.removeEventListener("ended", onEnded)
        window.clearInterval(watch)
      }
    },
    { dependencies: [startup], revertOnUpdate: true },
  )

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
        if (bsod) {
          setBsod(false)
          return
        }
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
      if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
        const target = event.target as HTMLElement | null
        if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return
        cheat.current = `${cheat.current}${event.key.toLowerCase()}`.slice(-12)
        if (cheat.current.endsWith("bsod")) setBsod(true)
        if (cheat.current.endsWith("paint")) openAppRef.current("paint")
        if (cheat.current.endsWith("iexplore")) openAppRef.current("explorer")
        if (cheat.current.endsWith("games")) openAppRef.current("games")
        if (cheat.current.endsWith("pinball")) openAppRef.current("pinball")
        if (cheat.current.endsWith("xyzzy")) openAppRef.current("messenger")
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [bsod, manager, menu, startOpen])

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
    if (id === "games") return <GamesApp onOpen={openApp} />
    if (id === "minesweeper") return <MinesweeperApp />
    if (id === "solitaire") return <SolitaireApp />
    if (id === "pinball") return <PinballApp />
    if (id === "messenger") return <MessengerApp />
    if (id === "mediaplayer") return <MediaPlayerApp />
    if (id === "paint") return <PaintApp />
    if (id === "explorer") {
      return <InternetExplorerApp onTitleChange={(title) => manager.setWindowTitle("explorer", title)} onClose={() => closeWindow("explorer")} />
    }
    if (id.startsWith("case:")) return <CaseStudyApp slug={id.slice(5)} onBack={() => openApp("work")} />
    return null
  }

  return (
    <div className="xp-root" id="main">
      {starting ? (
        <>
          <audio ref={bootAudioRef} src={startupSound} preload="auto" playsInline />
          <div ref={bootScreenRef} className="xp-boot" role="status" aria-live="polite">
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
          {startup === "welcome" ? (
            <div ref={welcomeScreenRef} className="xp-welcome" role="status" aria-live="polite">
              <div className="xp-welcome-top" />
              <div className="xp-welcome-main">
                <div>
                  <p className="xp-welcome-title">Welcome</p>
                  {needsAudioGesture ? <p className="xp-welcome-hint">Click anywhere to play the startup sound</p> : null}
                </div>
              </div>
              <div className="xp-welcome-bottom" />
              <span className="xp-boot-label">Welcome</span>
            </div>
          ) : null}
        </>
      ) : null}
      <div className="xp-wallpaper" aria-hidden="true" />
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
            chrome={win.id === "explorer" ? "browser" : "default"}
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
            { label: "Open Internet Explorer", onSelect: () => openApp("explorer") },
            { label: "Open Games", onSelect: () => openApp("games") },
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
      {bsod ? <Bsod onExit={() => setBsod(false)} /> : null}
    </div>
  )
}
