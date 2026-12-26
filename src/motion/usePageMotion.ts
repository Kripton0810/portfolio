import { type RefObject } from "react"
import { gsap, ScrollTrigger, useGSAP } from "./register"

const RING_RADIUS = 42
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

export function usePageMotion(root: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const hero = gsap.timeline({ defaults: { duration: 0.85, ease: "power3.out" } })

        hero
          .from("[data-hero-copy] > *", { autoAlpha: 0, x: -72, stagger: 0.08 })
          .from("[data-hero-portrait]", { autoAlpha: 0, x: 88, duration: 1 }, 0.1)
          .from("[data-hero-stat]", { autoAlpha: 0, x: -36, stagger: 0.08, duration: 0.55 }, "-=0.45")

        gsap.fromTo(
          "[data-hero-glow]",
          { opacity: 0.45, scale: 0.92 },
          {
            opacity: 0.95,
            scale: 1.18,
            x: 16,
            y: -14,
            duration: 2.8,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          },
        )

        gsap.fromTo(
          "[data-hero-glow-soft]",
          { opacity: 0.25, scale: 1 },
          {
            opacity: 0.7,
            scale: 1.22,
            x: -18,
            y: 12,
            duration: 3.4,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          },
        )

        gsap.to("[data-hero-portrait] img", {
          y: 28,
          ease: "none",
          scrollTrigger: {
            trigger: "#hero",
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        })

        const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]")
        gsap.set(reveals, { autoAlpha: 0, y: 28 })

        ScrollTrigger.batch(reveals, {
          start: "top 88%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.7,
              stagger: 0.08,
              ease: "power2.out",
              overwrite: true,
              clearProps: "transform",
            })
          },
        })

        gsap.utils.toArray<HTMLElement>("[data-ring]").forEach((ring) => {
          const circle = ring.querySelector<SVGCircleElement>("[data-ring-progress]")
          if (!circle) return
          const progress = Number(ring.dataset.progress ?? "1")
          gsap.fromTo(
            circle,
            { strokeDashoffset: RING_LENGTH },
            {
              strokeDashoffset: RING_LENGTH * (1 - progress),
              duration: 1.15,
              ease: "power2.out",
              scrollTrigger: { trigger: ring, start: "top 86%", once: true },
            },
          )
        })

        ScrollTrigger.refresh()
      })

      return () => mm.revert()
    },
    { scope: root, dependencies: deps, revertOnUpdate: true },
  )
}
