import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { apiEnabled, apiUrl } from "../../lib/api"

const HOME = "about:home"
const FAVORITES_KEY = "sd-ie-favorites"

const DEFAULT_FAVORITES = [
  { title: "Google", url: "https://www.google.com" },
  { title: "YouTube", url: "https://www.youtube.com" },
  { title: "Wikipedia", url: "https://en.wikipedia.org/wiki/Main_Page" },
  { title: "Example Domain", url: "https://example.com" },
  { title: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/" },
]

type Favorite = { title: string; url: string }
type MenuId = "file" | "view" | "favorites" | "tools" | "help" | null
type PanelId = "history" | "links" | null

function IeGlyph({ name }: { name: "back" | "forward" | "stop" | "refresh" | "home" | "search" | "favorites" | "history" | "links" | "go" }) {
  if (name === "back" || name === "forward") {
    const flip = name === "forward"
    return (
      <svg className="xp-ie-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill={flip ? "#7d8ea3" : "#8b95a3"} />
        <path d={flip ? "M10 7.5 16 12l-6 4.5z" : "M14 7.5 8 12l6 4.5z"} fill="#fff" />
      </svg>
    )
  }
  if (name === "stop") {
    return (
      <svg className="xp-ie-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 7l10 10M17 7 7 17" stroke="#c43c2c" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    )
  }
  if (name === "refresh") {
    return (
      <svg className="xp-ie-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7.2 8.2A6.2 6.2 0 0 1 18 10.4" fill="none" stroke="#2f9d3a" strokeWidth="2.2" />
        <path d="M16.8 15.8A6.2 6.2 0 0 1 6 13.6" fill="none" stroke="#2f9d3a" strokeWidth="2.2" />
        <path d="M18.4 6.6v4.2h-4.2" fill="#2f9d3a" />
        <path d="M5.6 17.4v-4.2h4.2" fill="#2f9d3a" />
      </svg>
    )
  }
  if (name === "home") {
    return (
      <svg className="xp-ie-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 11.2 12 4.5l8 6.7V20H14v-5H10v5H4z" fill="#e2b14a" stroke="#b8862a" strokeWidth="0.8" />
      </svg>
    )
  }
  if (name === "search") {
    return (
      <svg className="xp-ie-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="5.2" fill="none" stroke="#3d6cb3" strokeWidth="2.2" />
        <path d="M14.4 14.4 19 19" stroke="#c9a227" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    )
  }
  if (name === "favorites") {
    return (
      <svg className="xp-ie-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <path d="m12 3.4 2.4 5.1 5.6.7-4.1 3.8 1.1 5.5L12 15.8 6.999 18.5l1.1-5.5L4 9.2l5.6-.7z" fill="#f0c419" stroke="#c49212" strokeWidth="0.8" />
      </svg>
    )
  }
  if (name === "history") {
    return (
      <svg className="xp-ie-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="#e8f6e4" stroke="#2f9d3a" strokeWidth="1.6" />
        <path d="M12 7.5V12l3.2 2" fill="none" stroke="#2f9d3a" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  }
  if (name === "links") {
    return (
      <svg className="xp-ie-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3.5 8.2h6.1l1.5 1.8H20.5v8.8H3.5z" fill="#f0d27a" stroke="#b8922e" strokeWidth="0.9" />
        <path d="M3.5 8.2V6.4h5.4l1.3 1.8" fill="#f6e3a4" stroke="#b8922e" strokeWidth="0.9" />
      </svg>
    )
  }
  return (
    <svg className="xp-ie-glyph" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#3d9a3a" />
      <path d="M10 7.6 16.2 12 10 16.4z" fill="#fff" />
    </svg>
  )
}

function readFavorites(): Favorite[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY)
    if (!raw) return DEFAULT_FAVORITES
    const parsed = JSON.parse(raw) as Favorite[]
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_FAVORITES
  } catch {
    return DEFAULT_FAVORITES
  }
}

function normalizeInput(value: string) {
  const trimmed = value.trim()
  if (!trimmed || trimmed === HOME) return HOME
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (/^[\w.-]+\.[a-z]{2,}([/:?#].*)?$/i.test(trimmed)) return `https://${trimmed}`
  return `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(trimmed)}`
}

function pageTitle(url: string) {
  if (url === HOME) return "Home"
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

function frameSrc(url: string) {
  if (!apiEnabled()) return url
  return apiUrl(`/api/browse?url=${encodeURIComponent(url)}`)
}

export function InternetExplorerApp({
  onTitleChange,
  onClose,
}: {
  onTitleChange: (title: string) => void
  onClose: () => void
}) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const addressRef = useRef<HTMLInputElement>(null)
  const [history, setHistory] = useState<string[]>([HOME])
  const [index, setIndex] = useState(0)
  const [address, setAddress] = useState(HOME)
  const [draft, setDraft] = useState("")
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState("Done")
  const [menu, setMenu] = useState<MenuId>(null)
  const [panel, setPanel] = useState<PanelId>(null)
  const [favorites, setFavorites] = useState<Favorite[]>(() => readFavorites())
  const [aboutOpen, setAboutOpen] = useState(false)
  const [frameKey, setFrameKey] = useState(0)
  const current = history[index] ?? HOME
  const title = useMemo(
    () => (current === HOME ? "Microsoft Internet Explorer" : `${pageTitle(current)} - Microsoft Internet Explorer`),
    [current],
  )

  useEffect(() => {
    onTitleChange(title)
  }, [onTitleChange, title])

  useEffect(() => {
    setAddress(current)
    setDraft(current === HOME ? "" : current)
  }, [current])

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.source !== frameRef.current?.contentWindow) return
      const data = event.data as { type?: string; url?: string }
      if (!data || typeof data.url !== "string") return
      if (data.type === "sd-ie-navigate" && !data.url.includes("/api/browse?url=")) go(data.url)
      if (data.type === "sd-ie-location") {
        setAddress(data.url)
        setDraft(data.url)
      }
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [index])

  function go(next: string, replace = false) {
    const url = normalizeInput(next)
    setMenu(null)
    setPanel(null)
    setLoading(url !== HOME)
    setStatus(url === HOME ? "Done" : "Opening page...")
    if (replace) {
      setHistory((currentHistory) => currentHistory.map((item, itemIndex) => (itemIndex === index ? url : item)))
      return
    }
    setHistory((currentHistory) => [...currentHistory.slice(0, index + 1), url])
    setIndex((currentIndex) => currentIndex + 1)
  }

  function submitAddress(event: FormEvent) {
    event.preventDefault()
    go(draft || HOME)
  }

  function back() {
    if (index === 0) return
    const next = history[index - 1] ?? HOME
    setIndex((currentIndex) => currentIndex - 1)
    setLoading(next !== HOME)
    setStatus(next === HOME ? "Done" : "Opening page...")
  }

  function forward() {
    if (index >= history.length - 1) return
    const next = history[index + 1] ?? HOME
    setIndex((currentIndex) => currentIndex + 1)
    setLoading(next !== HOME)
    setStatus(next === HOME ? "Done" : "Opening page...")
  }

  function refresh() {
    if (current === HOME) return
    setLoading(true)
    setStatus("Opening page...")
    setFrameKey((value) => value + 1)
  }

  function stop() {
    setLoading(false)
    setStatus("Done")
    if (frameRef.current) frameRef.current.src = frameSrc(current)
  }

  function addFavorite() {
    if (current === HOME) return
    const next = [{ title: pageTitle(current), url: current }, ...favorites.filter((item) => item.url !== current)].slice(0, 12)
    setFavorites(next)
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next))
    setMenu(null)
    setStatus("Favorite added")
  }

  return (
    <div
      className="xp-ie"
      onMouseDown={() => {
        setMenu(null)
        setPanel(null)
      }}
    >
      <div className="xp-ie-menubar" role="menubar" aria-label="Internet Explorer">
        {(
          [
            ["file", "File"],
            ["view", "View"],
            ["favorites", "Favorites"],
            ["tools", "Tools"],
            ["help", "Help"],
          ] as const
        ).map(([id, label]) => (
          <div key={id} className="xp-ie-menu">
            <button
              type="button"
              className="xp-ie-menu-btn"
              aria-expanded={menu === id}
              onMouseDown={(event) => event.stopPropagation()}
              onClick={() => setMenu((currentMenu) => (currentMenu === id ? null : id))}
            >
              {label}
            </button>
            {menu === id ? (
              <div className="xp-ie-drop" role="menu" onMouseDown={(event) => event.stopPropagation()}>
                {id === "file" ? (
                  <>
                    <button type="button" role="menuitem" onClick={() => go(HOME)}>
                      New Home Page
                    </button>
                    <button type="button" role="menuitem" onClick={() => navigator.clipboard?.writeText(current === HOME ? window.location.origin : current)}>
                      Copy Address
                    </button>
                    <button type="button" role="menuitem" onClick={() => current !== HOME && window.open(current, "_blank", "noopener,noreferrer")}>
                      Open in New Window
                    </button>
                    <button type="button" role="menuitem" onClick={onClose}>
                      Close
                    </button>
                  </>
                ) : null}
                {id === "view" ? (
                  <>
                    <button type="button" role="menuitem" onClick={refresh}>
                      Refresh
                    </button>
                    <button type="button" role="menuitem" onClick={stop}>
                      Stop
                    </button>
                  </>
                ) : null}
                {id === "favorites" ? (
                  <>
                    <button type="button" role="menuitem" onClick={addFavorite}>
                      Add to Favorites
                    </button>
                    {favorites.map((item) => (
                      <button key={item.url} type="button" role="menuitem" onClick={() => go(item.url)}>
                        {item.title}
                      </button>
                    ))}
                  </>
                ) : null}
                {id === "tools" ? (
                  <button type="button" role="menuitem" onClick={() => go(HOME)}>
                    Internet Options: Home Page
                  </button>
                ) : null}
                {id === "help" ? (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAboutOpen(true)
                      setMenu(null)
                    }}
                  >
                    About Internet Explorer
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="xp-ie-toolbar">
        <button type="button" className="xp-ie-tool" onClick={back} disabled={index === 0}>
          <IeGlyph name="back" />
          Back
          <span className="xp-ie-caret" aria-hidden="true">
            ▾
          </span>
        </button>
        <button type="button" className="xp-ie-tool" onClick={forward} disabled={index >= history.length - 1}>
          <IeGlyph name="forward" />
          Forward
          <span className="xp-ie-caret" aria-hidden="true">
            ▾
          </span>
        </button>
        <button type="button" className="xp-ie-tool" onClick={stop} disabled={!loading}>
          <IeGlyph name="stop" />
          Stop
        </button>
        <button type="button" className="xp-ie-tool" onClick={refresh}>
          <IeGlyph name="refresh" />
          Refresh
        </button>
        <button type="button" className="xp-ie-tool" onClick={() => go(HOME)}>
          <IeGlyph name="home" />
          Home
        </button>
        <span className="xp-ie-tool-sep" aria-hidden="true" />
        <button
          type="button"
          className="xp-ie-tool"
          onClick={() => {
            addressRef.current?.focus()
            addressRef.current?.select()
          }}
        >
          <IeGlyph name="search" />
          Search
        </button>
        <button
          type="button"
          className="xp-ie-tool"
          aria-expanded={menu === "favorites"}
          onMouseDown={(event) => event.stopPropagation()}
          onClick={() => {
            setPanel(null)
            setMenu((currentMenu) => (currentMenu === "favorites" ? null : "favorites"))
          }}
        >
          <IeGlyph name="favorites" />
          Favorites
        </button>
        <div className="xp-ie-tool-wrap">
          <button
            type="button"
            className="xp-ie-tool"
            aria-expanded={panel === "history"}
            onMouseDown={(event) => event.stopPropagation()}
            onClick={() => {
              setMenu(null)
              setPanel((currentPanel) => (currentPanel === "history" ? null : "history"))
            }}
          >
            <IeGlyph name="history" />
            History
          </button>
          {panel === "history" ? (
            <div className="xp-ie-drop xp-ie-tool-drop" role="menu" onMouseDown={(event) => event.stopPropagation()}>
              {history.map((item, itemIndex) => (
                <button
                  key={`${item}-${itemIndex}`}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const next = history[itemIndex] ?? HOME
                    setIndex(itemIndex)
                    setPanel(null)
                    setLoading(next !== HOME)
                    setStatus(next === HOME ? "Done" : "Opening page...")
                  }}
                >
                  {item === HOME ? "Home" : pageTitle(item)}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <div className="xp-ie-tool-wrap">
          <button
            type="button"
            className="xp-ie-tool"
            aria-expanded={panel === "links"}
            onMouseDown={(event) => event.stopPropagation()}
            onClick={() => {
              setMenu(null)
              setPanel((currentPanel) => (currentPanel === "links" ? null : "links"))
            }}
          >
            <IeGlyph name="links" />
            <span className="xp-ie-caret" aria-hidden="true">
              ▾
            </span>
          </button>
          {panel === "links" ? (
            <div className="xp-ie-drop xp-ie-tool-drop" role="menu" onMouseDown={(event) => event.stopPropagation()}>
              {favorites.map((item) => (
                <button key={item.url} type="button" role="menuitem" onClick={() => go(item.url)}>
                  {item.title}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <img className={`xp-ie-throbber${loading ? " is-loading" : ""}`} src="/xp-icons/explorer.png" alt="" />
      </div>

      <form className="xp-ie-address" autoComplete="off" onSubmit={submitAddress}>
        <label htmlFor="xp-ie-address">Address</label>
        <div className="xp-ie-address-field">
          <img src="/xp-icons/explorer.png" alt="" />
          <input
            ref={addressRef}
            id="xp-ie-address"
            name="xp-ie-address-field"
            value={draft}
            placeholder="Type a web address or search"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={(event) => setDraft(event.target.value)}
          />
        </div>
        <button type="submit" className="xp-ie-go" aria-label="Go">
          <IeGlyph name="go" />
        </button>
      </form>

      <div className="xp-ie-page">
        {current === HOME ? (
          <div className="xp-ie-home">
            <div className="xp-ie-home-hero">
              <strong>Internet Explorer</strong>
              <p>Browse the web from this desktop. Type an address, search Wikipedia, or open a favorite.</p>
            </div>
            <form
              className="xp-ie-search"
              autoComplete="off"
              onSubmit={(event) => {
                event.preventDefault()
                const value = new FormData(event.currentTarget).get("q")
                if (typeof value === "string" && value.trim()) go(value)
              }}
            >
              <input
                name="xp-ie-search-field"
                placeholder="Search Wikipedia or type a URL"
                aria-label="Search or address"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
              />
              <button type="submit" className="xp-btn xp-btn-primary">
                Search
              </button>
            </form>
            <div className="xp-ie-links">
              {favorites.map((item) => (
                <button key={item.url} type="button" onClick={() => go(item.url)}>
                  {item.title}
                  <span>{item.url}</span>
                </button>
              ))}
            </div>
            <p className="xp-ie-note">Pages open inside this window. If a site stays limited, use File → Open in New Window.</p>
          </div>
        ) : (
          <iframe
            key={`${current}-${frameKey}`}
            ref={frameRef}
            title={title}
            src={frameSrc(current)}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals"
            referrerPolicy="no-referrer-when-downgrade"
            onLoad={() => {
              setLoading(false)
              setStatus("Done")
            }}
          />
        )}
        {loading ? <div className="xp-ie-loading">Opening page...</div> : null}
      </div>

      <div className="xp-ie-status">
        <span className="xp-ie-status-done">
          <img src="/xp-icons/explorer.png" alt="" />
          {status}
        </span>
        <span>{address === HOME ? "Home" : address}</span>
        <span className="xp-ie-status-zone">
          <span className="xp-ie-zone-icon" aria-hidden="true" />
          Internet
        </span>
      </div>

      {aboutOpen ? (
        <div className="xp-ie-about" role="dialog" aria-label="About Internet Explorer">
          <strong>Internet Explorer</strong>
          <p>A desktop browser for this workstation. Pages open inside the window.</p>
          <button type="button" className="xp-btn" onClick={() => setAboutOpen(false)}>
            OK
          </button>
        </div>
      ) : null}
    </div>
  )
}
