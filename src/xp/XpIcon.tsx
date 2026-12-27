export type XpIconName =
  | "computer"
  | "folder"
  | "document"
  | "mail"
  | "notepad"
  | "system"
  | "resume"
  | "services"
  | "experience"
  | "education"
  | "achievements"
  | "user"
  | "admin"
  | "sd"
  | "games"
  | "minesweeper"
  | "solitaire"
  | "pinball"
  | "messenger"
  | "mediaplayer"
  | "paint"
  | "explorer"

const sources: Record<XpIconName, string> = {
  computer: "/xp-icons/computer.png",
  folder: "/xp-icons/folder.png",
  document: "/xp-icons/document.png",
  mail: "/xp-icons/mail.png",
  notepad: "/xp-icons/notepad.png",
  system: "/xp-icons/system.png",
  resume: "/xp-icons/resume.png",
  services: "/xp-icons/services.png",
  experience: "/xp-icons/experience.png",
  education: "/xp-icons/education.png",
  achievements: "/xp-icons/achievements.png",
  user: "/xp-icons/user.png",
  admin: "/xp-icons/admin.png",
  sd: "/xp-icons/user.png",
  games: "/xp-icons/games.svg",
  minesweeper: "/xp-icons/minesweeper.svg",
  solitaire: "/xp-icons/solitaire.svg",
  pinball: "/xp-icons/pinball.svg",
  messenger: "/xp-icons/messenger.svg",
  mediaplayer: "/xp-icons/mediaplayer.svg",
  paint: "/xp-icons/paint.svg",
  explorer: "/xp-icons/explorer.png",
}

export function iconForApp(id: string): XpIconName {
  if (id.startsWith("case:")) return "document"
  if (id === "about") return "computer"
  if (id === "work") return "folder"
  if (id === "contact") return "mail"
  if (id === "notes") return "document"
  if (id === "resume") return "resume"
  if (id === "services") return "services"
  if (id === "experience") return "experience"
  if (id === "education") return "education"
  if (id === "achievements") return "achievements"
  if (id === "engineering") return "system"
  if (id === "writing") return "notepad"
  if (id === "games") return "games"
  if (id === "minesweeper") return "minesweeper"
  if (id === "solitaire") return "solitaire"
  if (id === "pinball") return "pinball"
  if (id === "messenger") return "messenger"
  if (id === "mediaplayer") return "mediaplayer"
  if (id === "paint") return "paint"
  if (id === "explorer") return "explorer"
  return "document"
}

export function XpIcon({ name, size = 32 }: { name: XpIconName; size?: number }) {
  return (
    <img
      className="xp-icon-img"
      src={sources[name]}
      width={size}
      height={size}
      alt=""
      draggable={false}
      aria-hidden="true"
    />
  )
}
