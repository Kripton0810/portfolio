import { Link } from "react-router-dom"
import { scrollToTarget } from "../motion/SmoothScroll"

export function Footer() {
  return (
    <footer className="border-t border-rule bg-paper">
      <div data-reveal className="shell flex flex-wrap items-end justify-between gap-6 py-10">
        <div>
          <p className="text-xl font-semibold tracking-tight text-accent">Subhankar Dutta</p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-copy">
            Independent engineering brand. Systems, products, and practical AI.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <a
            href="#notes"
            className="text-copy transition-colors duration-300 hover:text-ink"
            onClick={(event) => {
              event.preventDefault()
              scrollToTarget("#notes")
            }}
          >
            Leave a note
          </a>
          <Link to="/admin" className="text-copy transition-colors duration-300 hover:text-ink">
            Admin
          </Link>
          <a
            href="#hero"
            className="text-copy transition-colors duration-300 hover:text-ink"
            onClick={(event) => {
              event.preventDefault()
              if (!scrollToTarget("#hero")) window.scrollTo({ top: 0 })
            }}
          >
            Back to top
          </a>
        </div>
      </div>
    </footer>
  )
}
