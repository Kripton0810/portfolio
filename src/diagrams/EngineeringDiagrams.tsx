import { createContext, useContext, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { gsap, useGSAP } from "../motion/register"

export type DiagramPalette = "classic" | "xp"

const PaletteContext = createContext<DiagramPalette>("classic")

function usePalette() {
  return useContext(PaletteContext)
}

const diagrams = [
  {
    id: "api",
    title: "API architecture",
    text: "Requests enter through a thin HTTP boundary, then move through validation, domain logic, and persistence.",
  },
  {
    id: "auth",
    title: "Authentication",
    text: "Identity is issued once, then checked on every protected request. Authorization stays separate from login.",
  },
  {
    id: "data",
    title: "Database design",
    text: "Write models stay explicit. Read paths can be shaped later without hiding the source of truth.",
  },
  {
    id: "cache",
    title: "Caching",
    text: "Cache only what is expensive and safe to stale. Invalidation is part of the design, not an afterthought.",
  },
  {
    id: "events",
    title: "Event-driven flow",
    text: "A completed action can notify other services without coupling them to the original request.",
  },
  {
    id: "services",
    title: "Service boundaries",
    text: "Each service owns its data and publishes a contract. Shared databases are treated as a last resort.",
  },
  {
    id: "cicd",
    title: "CI/CD",
    text: "Jenkins runs the pipeline. Build, test, and release stay repeatable, and production changes should be boring and reversible.",
  },
  {
    id: "cloud",
    title: "Cloud infrastructure",
    text: "Runtime, storage, and secrets are separated so environments can be rebuilt without folklore.",
  },
  {
    id: "observe",
    title: "Observability",
    text: "Logs, metrics, and traces exist so a failure can be explained, not guessed.",
  },
  {
    id: "ai",
    title: "Applied AI",
    text: "A question is embedded, retrieved against source material, and answered by a model. Review stays in the loop where accuracy matters.",
  },
] as const

type DiagramId = (typeof diagrams)[number]["id"]
type IconName =
  | "client"
  | "gate"
  | "check"
  | "domain"
  | "store"
  | "user"
  | "key"
  | "shield"
  | "write"
  | "read"
  | "cache"
  | "bolt"
  | "bus"
  | "service"
  | "contract"
  | "commit"
  | "jenkins"
  | "test"
  | "release"
  | "cloud"
  | "runtime"
  | "secret"
  | "network"
  | "logs"
  | "metrics"
  | "trace"
  | "spark"
  | "embed"
  | "search"
  | "model"
  | "review"

const iconPaths: Record<IconName, ReactNode> = {
  client: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  gate: (
    <>
      <path d="M4 20V8l8-4 8 4v12" />
      <path d="M9 20v-6h6v6" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="m8.5 12 2.4 2.4 4.6-5" />
    </>
  ),
  domain: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  store: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
      <path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19c1.2-3 3.4-4.5 6.5-4.5S17.3 16 18.5 19" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="12" r="3.2" />
      <path d="M11 12h9M17 12v3M20 12v2" />
    </>
  ),
  shield: <path d="M12 3 5 6v6c0 4.2 2.8 7.2 7 8.5 4.2-1.3 7-4.3 7-8.5V6l-7-3Z" />,
  write: (
    <>
      <path d="M5 19h14" />
      <path d="M7 15.5 15.5 7l2.5 2.5L9.5 18H7v-2.5Z" />
    </>
  ),
  read: (
    <>
      <path d="M5 6h14v12H5z" />
      <path d="M8 10h8M8 14h5" />
    </>
  ),
  cache: (
    <>
      <rect x="4" y="5" width="16" height="5" rx="1.5" />
      <rect x="4" y="14" width="16" height="5" rx="1.5" />
    </>
  ),
  bolt: <path d="M13 3 6 13h5l-1 8 8-12h-5l0-6Z" />,
  bus: (
    <>
      <path d="M4 12h16" />
      <circle cx="7" cy="12" r="2" />
      <circle cx="17" cy="12" r="2" />
      <path d="M12 6v12" />
    </>
  ),
  service: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M8 12h8M12 8v8" />
    </>
  ),
  contract: (
    <>
      <path d="M7 4h7l4 4v12H7z" />
      <path d="M14 4v4h4M9 13h6M9 16h4" />
    </>
  ),
  commit: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v6M12 15v6" />
    </>
  ),
  jenkins: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  test: (
    <>
      <path d="M9 4h6M10 4v5l-4 8a3 3 0 0 0 2.7 4h6.6A3 3 0 0 0 18 17l-4-8V4" />
    </>
  ),
  release: (
    <>
      <path d="M12 4v10" />
      <path d="m8 10 4 4 4-4" />
      <path d="M5 19h14" />
    </>
  ),
  cloud: <path d="M7 17h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.6A3.5 3.5 0 0 0 7 17Z" />,
  runtime: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M8 9h8M8 13h5" />
    </>
  ),
  secret: (
    <>
      <rect x="6" y="11" width="12" height="9" rx="2" />
      <path d="M9 11V8a3 3 0 0 1 6 0v3" />
    </>
  ),
  network: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
    </>
  ),
  logs: (
    <>
      <path d="M6 5h12v14H6z" />
      <path d="M9 9h6M9 12h6M9 15h4" />
    </>
  ),
  metrics: (
    <>
      <path d="M5 19V9M10 19V5M15 19v-7M20 19V8" />
    </>
  ),
  trace: (
    <>
      <circle cx="6" cy="12" r="2" />
      <circle cx="18" cy="7" r="2" />
      <circle cx="18" cy="17" r="2" />
      <path d="m8 12 8-4M8 12l8 4" />
    </>
  ),
  spark: <path d="M12 3v4M12 17v4M4.5 7.5l2.8 2.8M16.7 13.7l2.8 2.8M3 12h4M17 12h4M4.5 16.5l2.8-2.8M16.7 10.3l2.8-2.8" />,
  embed: (
    <>
      <circle cx="7" cy="12" r="2.2" />
      <circle cx="17" cy="7" r="2.2" />
      <circle cx="17" cy="17" r="2.2" />
      <path d="m9 11 6-3M9 13l6 3" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="5.5" />
      <path d="m16 16 4 4" />
    </>
  ),
  model: (
    <>
      <rect x="5" y="5" width="14" height="14" rx="3" />
      <path d="M9 12h6M12 9v6" />
    </>
  ),
  review: (
    <>
      <path d="M5 6h14v9H9l-4 3V6Z" />
      <path d="m9 10.5 2 2 4-4" />
    </>
  ),
}

function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  )
}

function Node({
  x,
  y,
  label,
  icon,
  accent = false,
  w = 148,
}: {
  x: number
  y: number
  label: string
  icon: IconName
  accent?: boolean
  w?: number
}) {
  const xp = usePalette() === "xp"
  const fill = xp ? (accent ? "#245edb" : "#ffffff") : accent ? "#ff7a1a" : "#141414"
  const stroke = xp ? (accent ? "#7aa2f0" : "#245edb") : accent ? "#ffb067" : "#ff7a1a"
  const iconFill = xp ? (accent ? "#ffffff" : "#245edb") : accent ? "#111111" : "#ff7a1a"
  const textFill = xp ? (accent ? "#ffffff" : "#000000") : accent ? "#111111" : "#ffffff"
  const fontFamily = xp ? "Tahoma, Segoe UI, sans-serif" : "Poppins, sans-serif"

  return (
    <g transform={`translate(${x} ${y})`}>
      <g data-node>
        <rect width={w} height="64" rx={xp ? 4 : 16} fill={fill} stroke={stroke} strokeOpacity={accent ? 1 : 0.45} />
        <rect x="12" y="16" width="32" height="32" rx={xp ? 3 : 10} fill={iconFill} opacity={0.16} />
        <g transform="translate(18 22)" color={iconFill}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {iconPaths[icon]}
          </svg>
        </g>
        <text x="54" y="38" fill={textFill} fontSize="13" fontFamily={fontFamily}>
          {label}
        </text>
      </g>
    </g>
  )
}

function Lines({ children }: { children: ReactNode }) {
  const xp = usePalette() === "xp"
  return (
    <g className="diagram-lines" stroke={xp ? "#245edb" : "#ff7a1a"} strokeWidth="1.8" fill="none" strokeLinecap="round">
      {children}
    </g>
  )
}

function Flow({ id, d }: { id: string; d: string }) {
  const xp = usePalette() === "xp"
  return (
    <>
      <path id={id} d={d} />
      <circle className="diagram-signal" r="3.4" fill={xp ? "#c6d8f7" : "#ffe1c7"}>
        <animateMotion dur="1.7s" repeatCount="indefinite">
          <mpath href={`#${id}`} />
        </animateMotion>
      </circle>
    </>
  )
}

function Pill({ label, icon, accent = false }: { label: string; icon: IconName; accent?: boolean }) {
  const xp = usePalette() === "xp"
  return (
    <div
      data-node
      className={`flex items-center justify-center gap-2 border px-3 py-3 text-sm font-medium ${
        xp
          ? accent
            ? "rounded-sm border-[#0a246a] bg-[#245edb] text-white"
            : "rounded-sm border-[#7f9db9] bg-white text-black"
          : accent
            ? "rounded-2xl border-accent bg-accent text-paper"
            : "rounded-2xl border-accent/40 bg-night text-ink"
      }`}
    >
      <span
        className={`grid h-8 w-8 place-items-center ${
          xp
            ? accent
              ? "rounded-sm bg-white/15 text-white"
              : "rounded-sm bg-[#245edb]/15 text-[#245edb]"
            : accent
              ? "rounded-xl bg-paper/15 text-paper"
              : "rounded-xl bg-accent/15 text-accent"
        }`}
      >
        <Icon name={icon} />
      </span>
      <span>{label}</span>
    </div>
  )
}

function Stem() {
  const xp = usePalette() === "xp"
  return (
    <div className={`relative mx-auto h-6 w-px ${xp ? "bg-[#245edb]/35" : "bg-accent/35"}`} aria-hidden="true">
      <span className={`diagram-stem-signal absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full ${xp ? "bg-[#245edb]" : "bg-accent"}`} />
    </div>
  )
}

function Stack({ items }: { items: { label: string; icon: IconName; accent?: boolean }[] }) {
  return (
    <div className="flex flex-col">
      {items.map((item, index) => (
        <div key={`${item.label}-${index}`}>
          {index > 0 ? <Stem /> : null}
          <Pill label={item.label} icon={item.icon} accent={item.accent} />
        </div>
      ))}
    </div>
  )
}

function MobileDiagram({ id }: { id: DiagramId }) {
  if (id === "auth") {
    return (
      <div className="grid gap-4">
        <Stack items={[{ label: "Sign in", icon: "user" }, { label: "Issue token", icon: "key", accent: true }, { label: "Identity", icon: "shield" }]} />
        <Stack items={[{ label: "Request", icon: "client" }, { label: "Check token", icon: "key", accent: true }, { label: "Allow / deny", icon: "check" }]} />
      </div>
    )
  }

  if (id === "data") {
    return (
      <div className="grid gap-4">
        <Stack items={[{ label: "Write path", icon: "write" }, { label: "Write model", icon: "domain", accent: true }, { label: "Source of truth", icon: "store" }]} />
        <Stack items={[{ label: "Read path", icon: "read" }, { label: "Read model", icon: "read" }, { label: "Query shape", icon: "search" }]} />
      </div>
    )
  }

  if (id === "cache") {
    return (
      <div className="grid gap-3">
        <Stack items={[{ label: "Request", icon: "client" }, { label: "Cache", icon: "cache", accent: true }]} />
        <div className="grid grid-cols-2 gap-2">
          <Pill label="Hit" icon="check" />
          <Pill label="Miss" icon="bolt" />
        </div>
        <Stem />
        <Pill label="Invalidate" icon="bolt" />
      </div>
    )
  }

  if (id === "events") {
    return (
      <div className="grid gap-3">
        <Stack items={[{ label: "Action done", icon: "check" }, { label: "Publish event", icon: "bolt", accent: true }, { label: "Event bus", icon: "bus" }]} />
        <div className="grid grid-cols-2 gap-2">
          <Pill label="Subscriber" icon="service" />
          <Pill label="Subscriber" icon="service" />
        </div>
      </div>
    )
  }

  if (id === "services") {
    return (
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-2">
          <Stack items={[{ label: "Service A", icon: "service", accent: true }, { label: "Data A", icon: "store" }]} />
          <Stack items={[{ label: "Service B", icon: "service", accent: true }, { label: "Data B", icon: "store" }]} />
        </div>
        <Pill label="Contract" icon="contract" />
      </div>
    )
  }

  if (id === "cicd") {
    return (
      <Stack
        items={[
          { label: "Commit", icon: "commit" },
          { label: "Jenkins", icon: "jenkins", accent: true },
          { label: "Test", icon: "test" },
          { label: "Release", icon: "release" },
        ]}
      />
    )
  }

  if (id === "cloud") {
    return (
      <div className="grid gap-3">
        <Stack items={[{ label: "Environment", icon: "cloud" }, { label: "Runtime", icon: "runtime", accent: true }]} />
        <div className="grid gap-2">
          <Pill label="Storage" icon="store" />
          <Pill label="Secrets" icon="secret" />
          <Pill label="Network" icon="network" />
        </div>
      </div>
    )
  }

  if (id === "observe") {
    return (
      <div className="grid gap-3">
        <Stack items={[{ label: "Service", icon: "service" }, { label: "Telemetry", icon: "spark", accent: true }]} />
        <div className="grid grid-cols-3 gap-2">
          <Pill label="Logs" icon="logs" />
          <Pill label="Metrics" icon="metrics" />
          <Pill label="Traces" icon="trace" />
        </div>
        <Stem />
        <Pill label="Explain" icon="review" />
      </div>
    )
  }

  if (id === "ai") {
    return (
      <Stack
        items={[
          { label: "Question", icon: "client" },
          { label: "Embeddings", icon: "embed" },
          { label: "Vector search", icon: "search" },
          { label: "LLM", icon: "model", accent: true },
          { label: "Review", icon: "review" },
        ]}
      />
    )
  }

  return (
    <Stack
      items={[
        { label: "Client", icon: "client" },
        { label: "Boundary", icon: "gate", accent: true },
        { label: "Validate", icon: "check" },
        { label: "Domain", icon: "domain" },
        { label: "Persist", icon: "store" },
      ]}
    />
  )
}

function Diagram({ id }: { id: DiagramId }) {
  if (id === "auth") {
    return (
      <>
        <Lines>
          <Flow id="auth-1" d="M196 84 H250" />
          <Flow id="auth-2" d="M406 84 H460" />
          <Flow id="auth-3" d="M328 116 V196" />
          <Flow id="auth-4" d="M196 228 H250" />
          <Flow id="auth-5" d="M406 228 H460" />
        </Lines>
        <Node x={40} y={52} label="Sign in" icon="user" w={156} />
        <Node x={250} y={52} label="Issue token" icon="key" accent w={156} />
        <Node x={460} y={52} label="Identity" icon="shield" w={156} />
        <Node x={40} y={196} label="Request" icon="client" w={156} />
        <Node x={250} y={196} label="Check token" icon="key" accent w={156} />
        <Node x={460} y={196} label="Allow / deny" icon="check" w={156} />
      </>
    )
  }

  if (id === "data") {
    return (
      <>
        <Lines>
          <Flow id="data-1" d="M178 84 H230" />
          <Flow id="data-2" d="M386 84 H450" />
          <Flow id="data-3" d="M178 228 H230" />
          <Flow id="data-4" d="M386 228 H450" />
          <Flow id="data-5" d="M535 116 V196" />
        </Lines>
        <Node x={28} y={52} label="Write path" icon="write" w={150} />
        <Node x={230} y={52} label="Write model" icon="domain" accent w={156} />
        <Node x={450} y={52} label="Source of truth" icon="store" w={170} />
        <Node x={28} y={196} label="Read path" icon="read" w={150} />
        <Node x={230} y={196} label="Read model" icon="read" w={156} />
        <Node x={450} y={196} label="Query shape" icon="search" w={170} />
      </>
    )
  }

  if (id === "cache") {
    return (
      <>
        <Lines>
          <Flow id="cache-1" d="M176 160 H220" />
          <Flow id="cache-2" d="M368 160 V72 H430" />
          <Flow id="cache-3" d="M368 160 V248 H430" />
          <Flow id="cache-4" d="M580 248 H596 V160 H604" />
        </Lines>
        <Node x={28} y={128} label="Request" icon="client" w={148} />
        <Node x={220} y={128} label="Cache" icon="cache" accent w={148} />
        <Node x={430} y={40} label="Hit: return" icon="check" w={150} />
        <Node x={430} y={216} label="Miss: store" icon="bolt" w={150} />
        <Node x={604} y={128} label="Invalidate" icon="bolt" w={136} />
      </>
    )
  }

  if (id === "events") {
    return (
      <>
        <Lines>
          <Flow id="events-1" d="M184 160 H220" />
          <Flow id="events-2" d="M376 160 H412" />
          <Flow id="events-3" d="M568 160 V88 H596" />
          <Flow id="events-4" d="M568 160 V232 H596" />
        </Lines>
        <Node x={28} y={128} label="Action done" icon="check" w={156} />
        <Node x={220} y={128} label="Publish event" icon="bolt" accent w={156} />
        <Node x={412} y={128} label="Event bus" icon="bus" w={156} />
        <Node x={596} y={56} label="Subscriber" icon="service" w={140} />
        <Node x={596} y={200} label="Subscriber" icon="service" w={140} />
      </>
    )
  }

  if (id === "services") {
    return (
      <>
        <Lines>
          <Flow id="svc-1" d="M118 116 V176" />
          <Flow id="svc-2" d="M196 84 H292" />
          <Flow id="svc-3" d="M448 84 H492" />
          <Flow id="svc-4" d="M570 116 V176" />
        </Lines>
        <Node x={40} y={52} label="Service A" icon="service" accent w={156} />
        <Node x={40} y={176} label="Data A" icon="store" w={156} />
        <Node x={292} y={52} label="Contract" icon="contract" w={156} />
        <Node x={492} y={52} label="Service B" icon="service" accent w={156} />
        <Node x={492} y={176} label="Data B" icon="store" w={156} />
      </>
    )
  }

  if (id === "cicd") {
    return (
      <>
        <Lines>
          <Flow id="ci-1" d="M176 160 H214" />
          <Flow id="ci-2" d="M362 160 H400" />
          <Flow id="ci-3" d="M548 160 H586" />
        </Lines>
        <Node x={28} y={128} label="Commit" icon="commit" w={148} />
        <Node x={214} y={128} label="Jenkins" icon="jenkins" accent w={148} />
        <Node x={400} y={128} label="Test" icon="test" w={148} />
        <Node x={586} y={128} label="Release" icon="release" w={148} />
      </>
    )
  }

  if (id === "cloud") {
    return (
      <>
        <Lines>
          <Flow id="cloud-1" d="M196 160 H250" />
          <Flow id="cloud-2" d="M406 160 V84 H460" />
          <Flow id="cloud-3" d="M406 160 H460" />
          <Flow id="cloud-4" d="M406 160 V236 H460" />
        </Lines>
        <Node x={40} y={128} label="Environment" icon="cloud" w={156} />
        <Node x={250} y={128} label="Runtime" icon="runtime" accent w={156} />
        <Node x={460} y={52} label="Storage" icon="store" w={156} />
        <Node x={460} y={128} label="Secrets" icon="secret" w={156} />
        <Node x={460} y={204} label="Network" icon="network" w={156} />
      </>
    )
  }

  if (id === "observe") {
    return (
      <>
        <Lines>
          <Flow id="obs-1" d="M168 160 H204" />
          <Flow id="obs-2" d="M360 160 V84 H396" />
          <Flow id="obs-3" d="M360 160 H396" />
          <Flow id="obs-4" d="M360 160 V236 H396" />
          <Flow id="obs-5" d="M546 160 H582" />
        </Lines>
        <Node x={20} y={128} label="Service" icon="service" w={148} />
        <Node x={204} y={128} label="Telemetry" icon="spark" accent w={156} />
        <Node x={396} y={52} label="Logs" icon="logs" w={150} />
        <Node x={396} y={128} label="Metrics" icon="metrics" w={150} />
        <Node x={396} y={204} label="Traces" icon="trace" w={150} />
        <Node x={582} y={128} label="Explain" icon="review" w={150} />
      </>
    )
  }

  if (id === "ai") {
    return (
      <>
        <Lines>
          <Flow id="ai-1" d="M156 160 H172" />
          <Flow id="ai-2" d="M322 160 H338" />
          <Flow id="ai-3" d="M466 160 H482" />
          <Flow id="ai-4" d="M594 160 H610" />
        </Lines>
        <Node x={24} y={128} label="Question" icon="client" w={132} />
        <Node x={172} y={128} label="Embeddings" icon="embed" w={150} />
        <Node x={338} y={128} label="Retrieve" icon="search" accent w={128} />
        <Node x={482} y={128} label="LLM" icon="model" accent w={112} />
        <Node x={610} y={128} label="Review" icon="review" w={124} />
      </>
    )
  }

  return (
    <>
      <Lines>
        <Flow id="api-1" d="M150 160 H166" />
        <Flow id="api-2" d="M302 160 H318" />
        <Flow id="api-3" d="M454 160 H470" />
        <Flow id="api-4" d="M606 160 H622" />
      </Lines>
      <Node x={14} y={128} label="Client" icon="client" w={136} />
      <Node x={166} y={128} label="Boundary" icon="gate" accent w={136} />
      <Node x={318} y={128} label="Validate" icon="check" w={136} />
      <Node x={470} y={128} label="Domain" icon="domain" w={136} />
      <Node x={622} y={128} label="Persist" icon="store" w={124} />
    </>
  )
}

const tabIcons: Record<DiagramId, IconName> = {
  api: "gate",
  auth: "key",
  data: "store",
  cache: "cache",
  events: "bus",
  services: "service",
  cicd: "jenkins",
  cloud: "cloud",
  observe: "metrics",
  ai: "model",
}

export function EngineeringDiagrams({ palette = "classic" }: { palette?: DiagramPalette }) {
  const [active, setActive] = useState<DiagramId>("api")
  const current = diagrams.find((item) => item.id === active) ?? diagrams[0]
  const panel = useRef<HTMLDivElement>(null)
  const xp = palette === "xp"

  useEffect(() => {
    document.getElementById(`engineering-tab-${active}`)?.scrollIntoView({
      inline: "nearest",
      block: "nearest",
    })
  }, [active])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-diagram-copy]",
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" },
        )
        gsap.fromTo(
          "[data-node]",
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.35, stagger: 0.05, ease: "power2.out" },
        )
        gsap.utils.toArray<SVGPathElement>(".diagram-lines path").forEach((path) => {
          const length = path.getTotalLength()
          if (!length) return
          gsap.fromTo(
            path,
            { strokeDasharray: length, strokeDashoffset: length },
            {
              strokeDashoffset: 0,
              duration: 0.7,
              ease: "power1.out",
              onComplete: () => {
                gsap.set(path, { clearProps: "strokeDasharray,strokeDashoffset" })
              },
            },
          )
        })
      })
      return () => mm.revert()
    },
    { scope: panel, dependencies: [active], revertOnUpdate: true },
  )

  function selectTab(id: DiagramId) {
    setActive(id)
    requestAnimationFrame(() => document.getElementById(`engineering-tab-${id}`)?.focus())
  }

  function onTabKey(event: KeyboardEvent<HTMLDivElement>) {
    const index = diagrams.findIndex((item) => item.id === active)
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault()
      selectTab(diagrams[(index + 1) % diagrams.length].id)
    }
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault()
      selectTab(diagrams[(index - 1 + diagrams.length) % diagrams.length].id)
    }
  }

  return (
    <PaletteContext.Provider value={palette}>
      <div className={`grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(240px,280px)_minmax(0,1fr)] ${xp ? "xp-diagrams" : ""}`}>
        <div
          role="tablist"
          aria-label="Engineering concepts"
          aria-orientation="vertical"
          className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
          onKeyDown={onTabKey}
        >
          {diagrams.map((item, index) => {
            const selected = active === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`engineering-tab-${item.id}`}
                aria-selected={selected}
                aria-controls="engineering-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(item.id)}
                className={
                  xp
                    ? `flex min-h-12 shrink-0 items-center gap-3 border px-3 text-left lg:w-full ${
                        selected ? "border-[#0a246a] bg-[#245edb] text-white" : "border-[#7f9db9] bg-white text-black hover:bg-[#e8f0fc]"
                      }`
                    : `flex min-h-12 shrink-0 items-center gap-3 rounded-xl border px-3 text-left transition-colors duration-300 lg:w-full ${
                        selected ? "border-accent bg-accent/10 text-ink" : "border-rule bg-panel text-copy hover:border-accent/50 hover:text-ink"
                      }`
                }
              >
                <span
                  className={
                    xp
                      ? `grid h-8 w-8 shrink-0 place-items-center ${selected ? "bg-white/15 text-white" : "bg-[#245edb]/10 text-[#245edb]"}`
                      : `grid h-8 w-8 shrink-0 place-items-center rounded-lg ${selected ? "bg-accent text-paper" : "bg-accent/10 text-accent"}`
                  }
                >
                  <Icon name={tabIcons[item.id]} />
                </span>
                <span className="min-w-0">
                  <span className={`block text-[11px] font-semibold tracking-wide ${xp ? (selected ? "text-white" : "text-[#245edb]") : "text-accent"}`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="block text-sm font-medium">{item.title}</span>
                </span>
              </button>
            )
          })}
        </div>

        <div
          ref={panel}
          id="engineering-panel"
          role="tabpanel"
          aria-labelledby={`engineering-tab-${current.id}`}
          className={xp ? "min-w-0 border border-[#7f9db9] bg-white p-4 sm:p-5" : "min-w-0 rounded-2xl border border-rule bg-night p-5 sm:p-8"}
        >
          <div data-diagram-copy>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className={`text-sm font-medium ${xp ? "text-[#245edb]" : "text-accent"}`}>Engineering concept — not a project diagram</p>
              <span className={`inline-flex items-center gap-2 text-xs font-medium ${xp ? "text-[#245edb]" : "text-accent"}`}>
                <span className={`diagram-live h-2 w-2 rounded-full ${xp ? "bg-[#245edb]" : "bg-accent"}`} />
                Signal flow
              </span>
            </div>
            <h3 className={`mt-3 font-semibold ${xp ? "text-xl" : "text-3xl"}`}>{current.title}</h3>
            <p className={`mt-3 max-w-2xl text-sm leading-relaxed ${xp ? "text-[#333]" : "text-copy"}`}>{current.text}</p>
          </div>
          <div
            key={`${current.id}-mobile`}
            className={
              xp
                ? "diagram-stage mt-8 border border-[#7f9db9] bg-[#f4f7fb] p-4 md:hidden"
                : "diagram-stage mt-8 rounded-2xl border border-accent/20 bg-[#0d0d0d] p-4 md:hidden"
            }
            role="img"
            aria-label={`${current.title} conceptual diagram`}
          >
            <MobileDiagram id={current.id} />
          </div>
          <div
            className={
              xp
                ? "diagram-stage mt-8 hidden max-w-full overflow-x-auto border border-[#7f9db9] bg-[#f4f7fb] md:block"
                : "diagram-stage mt-8 hidden max-w-full overflow-x-auto rounded-2xl border border-accent/20 bg-[#0d0d0d] md:block"
            }
          >
            <svg key={current.id} viewBox="0 0 760 320" className="h-auto w-full min-w-[680px]" role="img" aria-label={`${current.title} conceptual diagram`}>
              <defs>
                <pattern id={xp ? "engineering-grid-xp" : "engineering-grid"} width="22" height="22" patternUnits="userSpaceOnUse">
                  <path d="M 22 0 L 0 0 0 22" fill="none" stroke={xp ? "#d5deea" : "#1c1c1c"} strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="760" height="320" fill={`url(#${xp ? "engineering-grid-xp" : "engineering-grid"})`} />
              <Diagram id={current.id} />
            </svg>
          </div>
        </div>
      </div>
    </PaletteContext.Provider>
  )
}
