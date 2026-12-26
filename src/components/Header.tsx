import { useEffect, useRef, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { Menu, X } from "lucide-react"
import { navItems } from "../content/site"
import { useDesign } from "../lib/design"
import { gsap, useGSAP } from "../motion/register"
import { scrollToTarget } from "../motion/SmoothScroll"

export function Header() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState("hero")
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const { setDesign } = useDesign()
  const onHome = location.pathname === "/"
  const root = useRef<HTMLElement>(null)
  const menu = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(root.current, { y: -18, autoAlpha: 0, duration: 0.55, ease: "power2.out" })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!open || !menu.current) return
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(menu.current, { autoAlpha: 0, y: -8, duration: 0.28, ease: "power2.out" })
        gsap.from(menu.current?.querySelectorAll("a") ?? [], {
          autoAlpha: 0,
          y: -6,
          stagger: 0.04,
          duration: 0.28,
          ease: "power2.out",
        })
      })
      return () => mm.revert()
    },
    { dependencies: [open], scope: menu },
  )

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!onHome) return
    const nodes = [{ id: "hero" }, ...navItems]
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => Boolean(node))

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setActive(visible.target.id)
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: [0.15, 0.4, 0.7] },
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [onHome])

  function go(id: string, href: string) {
    setOpen(false)
    if (onHome) {
      scrollToTarget(`#${id}`)
      return
    }
    window.location.assign(href)
  }

  return (
    <header
      ref={root}
      className={`fixed inset-x-0 top-0 z-40 border-b backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled ? "border-rule bg-paper/95 shadow-[0_10px_30px_rgba(0,0,0,0.28)]" : "border-transparent bg-paper/80"
      }`}
    >
      <div className="shell flex min-h-[78px] items-center justify-between gap-4">
        <Link to="/" className="text-lg font-semibold tracking-tight text-accent transition-opacity duration-300 hover:opacity-80">
          SD
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          <a
            href="/#hero"
            onClick={(event) => {
              event.preventDefault()
              go("hero", "/#hero")
            }}
            className={`border-b-2 py-1 text-sm transition-colors duration-300 ${active === "hero" && onHome ? "border-accent text-ink" : "border-transparent text-copy hover:text-ink"}`}
          >
            Home
          </a>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={(event) => {
                event.preventDefault()
                go(item.id, item.href)
              }}
              className={`border-b-2 py-1 text-sm transition-colors duration-300 ${active === item.id && onHome ? "border-accent text-ink" : "border-transparent text-copy hover:text-ink"}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/xp"
            onClick={() => setDesign("xp")}
            className="hidden min-h-11 items-center rounded-md border border-rule px-3 text-xs font-medium text-copy transition-colors duration-300 hover:border-accent hover:text-ink sm:inline-flex"
          >
            XP desktop
          </Link>
          <a
            href="/#contact"
            onClick={(event) => {
              event.preventDefault()
              go("contact", "/#contact")
            }}
            className="btn-fill hidden min-h-11 items-center rounded-md bg-accent px-5 text-sm font-semibold text-paper sm:inline-flex"
          >
            Contact Me
          </a>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-md border border-rule transition-colors duration-300 hover:border-accent lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        ref={menu}
        hidden={!open}
        aria-label="Mobile"
        className="border-t border-rule bg-paper px-6 py-3 lg:hidden"
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false)
        }}
      >
        <a
          href="/#hero"
          className="flex min-h-12 items-center border-b border-rule text-sm"
          onClick={(event) => {
            event.preventDefault()
            go("hero", "/#hero")
          }}
        >
          Home
        </a>
        {navItems.map((item) => (
          <a
            key={item.id}
            href={item.href}
            className="flex min-h-12 items-center border-b border-rule text-sm last:border-0"
            onClick={(event) => {
              event.preventDefault()
              go(item.id, item.href)
            }}
          >
            {item.label}
          </a>
        ))}
        <Link
          to="/xp"
          className="flex min-h-12 items-center text-sm text-copy"
          onClick={() => {
            setDesign("xp")
            setOpen(false)
          }}
        >
          XP desktop
        </Link>
      </nav>
    </header>
  )
}
