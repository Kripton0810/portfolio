import { useEffect, type ReactNode } from "react"
import Lenis from "lenis"
import { gsap, ScrollTrigger } from "./register"

let lenisInstance: Lenis | null = null
let pendingTarget: string | null = null

export function getLenis() {
  return lenisInstance
}

export function resetScroll() {
  pendingTarget = null
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { immediate: true })
  }
  window.scrollTo(0, 0)
}

export function scrollToTarget(target: string) {
  const node = document.querySelector(target)
  if (!node) return false
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (lenisInstance) {
    lenisInstance.resize()
    lenisInstance.scrollTo(node as HTMLElement, { offset: -88 })
    pendingTarget = null
    return true
  }
  if (reduced) {
    node.scrollIntoView()
    pendingTarget = null
    return true
  }
  pendingTarget = target
  return false
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    })
    lenisInstance = lenis
    const hashTarget = pendingTarget || window.location.hash
    if (hashTarget && document.querySelector(hashTarget)) scrollToTarget(hashTarget)
    else resetScroll()

    lenis.on("scroll", ScrollTrigger.update)
    const ticker = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(ticker)
    gsap.ticker.lagSmoothing(0)

    const onResize = () => ScrollTrigger.refresh()
    window.addEventListener("load", onResize)
    document.fonts?.ready.then(onResize).catch(() => undefined)

    return () => {
      window.removeEventListener("load", onResize)
      gsap.ticker.remove(ticker)
      lenis.destroy()
      lenisInstance = null
    }
  }, [])

  return children
}
