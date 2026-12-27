import { useEffect, useRef } from "react"
import { useLocation } from "react-router-dom"
import { About } from "../sections/About"
import { Contact } from "../sections/Contact"
import { Notes } from "../sections/Notes"
import { Resume } from "../sections/Resume"
import { Engineering } from "../sections/Engineering"
import { Experience } from "../sections/Experience"
import { Hero } from "../sections/Hero"
import { Services } from "../sections/Services"
import { Work } from "../sections/Work"
import { Writing } from "../sections/Writing"
import { Footer } from "../components/Footer"
import { useContent } from "../lib/content"
import { resetScroll, scrollToTarget } from "../motion/SmoothScroll"
import { usePageMotion } from "../motion/usePageMotion"

export function HomePage() {
  const location = useLocation()
  const { content, ready } = useContent()
  const root = useRef<HTMLDivElement>(null)

  usePageMotion(root, [ready, content.projects.length, content.skills.length])

  useEffect(() => {
    if (!location.hash) {
      resetScroll()
      return
    }
    const id = location.hash
    let tries = 0
    const timer = window.setInterval(() => {
      tries += 1
      const reached = scrollToTarget(id)
      const node = document.querySelector(id)
      const settled = node ? Math.abs(node.getBoundingClientRect().top - 88) < 48 : false
      if ((reached && settled) || tries > 40) {
        window.clearInterval(timer)
      }
    }, 50)
    return () => window.clearInterval(timer)
  }, [location.hash, location.pathname])

  return (
    <div ref={root}>
      <main id="main">
        <Hero />
        <Services />
        <About />
        <Resume />
        <Work />
        <Experience />
        <Engineering />
        <Writing />
        <Contact />
        <Notes />
      </main>
      <Footer />
    </div>
  )
}
