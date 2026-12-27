import { Link } from "react-router-dom"
import { XpIcon, type XpIconName } from "./XpIcon"
import type { XpAppId } from "./windowManager"

const leftItems: { id: XpAppId; label: string; icon: XpIconName }[] = [
  { id: "about", label: "About Me", icon: "computer" },
  { id: "explorer", label: "Internet Explorer", icon: "explorer" },
  { id: "work", label: "Portfolio", icon: "folder" },
  { id: "contact", label: "Contact Me", icon: "mail" },
  { id: "notes", label: "Leave a note", icon: "document" },
  { id: "resume", label: "Resume", icon: "resume" },
]

const rightItems: { id: XpAppId; label: string; icon: XpIconName }[] = [
  { id: "services", label: "Services", icon: "services" },
  { id: "experience", label: "Experience", icon: "experience" },
  { id: "education", label: "Education", icon: "education" },
  { id: "achievements", label: "Achievements", icon: "achievements" },
  { id: "engineering", label: "Engineering", icon: "system" },
  { id: "writing", label: "Writing", icon: "notepad" },
  { id: "games", label: "Games", icon: "games" },
  { id: "messenger", label: "Messenger", icon: "messenger" },
  { id: "mediaplayer", label: "Media Player", icon: "mediaplayer" },
  { id: "paint", label: "Paint", icon: "paint" },
]

export function XpStartMenu({
  name,
  showResume,
  onOpen,
  onClassic,
}: {
  name: string
  showResume: boolean
  onOpen: (id: XpAppId) => void
  onClassic: () => void
}) {
  return (
    <div id="xp-start-menu" className="xp-start-menu" role="menu" aria-label="Start menu">
      <div className="xp-start-head">
        <XpIcon name="user" size={28} />
        <span>{name}</span>
      </div>
      <div className="xp-start-left">
        {leftItems
          .filter((item) => item.id !== "resume" || showResume)
          .map((item) => (
            <button key={item.id} type="button" className="xp-start-item" role="menuitem" onClick={() => onOpen(item.id)}>
              <XpIcon name={item.icon} size={22} />
              {item.label}
            </button>
          ))}
      </div>
      <div className="xp-start-right">
        {rightItems.map((item) => (
          <button key={item.id} type="button" className="xp-start-item" role="menuitem" onClick={() => onOpen(item.id)}>
            <XpIcon name={item.icon} size={22} />
            {item.label}
          </button>
        ))}
        <Link to="/admin" className="xp-start-item" role="menuitem">
          <XpIcon name="admin" size={22} />
          Admin
        </Link>
      </div>
      <div className="xp-start-foot">
        <button type="button" className="xp-btn" onClick={onClassic}>
          Classic site
        </button>
      </div>
    </div>
  )
}
