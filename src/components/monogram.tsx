"use client"

import { useEffect, useRef } from "react"
import { useReducedMotion } from "framer-motion"
import { createMonogram } from "@/lib/monogram"

export default function Monogram({ shape = "initial" }: { shape?: "initial" | "knot" | "stack" }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || reduced) return
    const renderer = createMonogram(canvas, shape)
    if (!renderer) return

    const { draw } = renderer
    const section = canvas.closest("section")!
    const garden = section.querySelector<HTMLElement>(".garden")
    const opening = shape === "initial" && document.querySelector(".preloader")
    const start = performance.now() + 3300
    let frame = 0
    let scroll = 0
    let yaw = 0
    let pitch = 0
    let targetX = 0
    let targetY = 0
    let visible = false

    function animate(now: number) {
      frame = 0
      if (!visible) return
      yaw += (targetX - yaw) * .09
      pitch += (targetY - pitch) * .09
      if (shape === "initial") {
        const intro = opening ? Math.max(0, Math.min(1, (start + 1400 - now) / 1400)) ** 3 : 0
        const t = Math.min(1, Math.max(0, (scroll - .32) / .4))
        const blend = t * t * (3 - 2 * t)
        const spin = Math.sin(scroll * Math.PI)
        draw(
          yaw + intro * 2.1 - .68 * (1 - scroll) + spin * 1.56,
          pitch + .38 - scroll * .5,
          -.285 * (1 - scroll) - spin * .25,
          scroll * 7 + yaw * 4,
          blend,
        )
        if (intro > 0 && now >= start) request()
      } else if (shape === "knot") {
        draw(yaw + scroll * 6.28, pitch + .28, scroll * 2)
      } else {
        draw(yaw + scroll, .54 + pitch, scroll * 1.5 - .75, scroll * 9)
      }
      canvas!.dataset.live = "true"
      if (Math.abs(targetX - yaw) + Math.abs(targetY - pitch) > .001) request()
    }
    function request() {
      if (!frame && visible) frame = requestAnimationFrame(animate)
    }
    function onScroll() {
      if (!visible) return
      const rect = section.getBoundingClientRect()
      const progress = garden ? -rect.top / Math.max(1, garden.offsetTop)
        : (window.innerHeight - rect.top) / (window.innerHeight + rect.height)
      scroll = Math.min(1, Math.max(0, progress))
      request()
    }
    function onMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return
      targetX = (event.clientX / window.innerWidth - .5) * .42
      targetY = (event.clientY / window.innerHeight - .5) * .36
      request()
    }
    const resize = new ResizeObserver(() => {
      const size = Math.min(1400, Math.round(canvas.clientWidth * Math.min(Math.max(devicePixelRatio, 1.6), 2)))
      if (size !== canvas.width) canvas.width = canvas.height = size
      onScroll()
    })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      onScroll()
    })
    const timer = opening ? window.setTimeout(request, 3310) : undefined
    function fallback() {
      visible = false
      observer.disconnect()
      delete canvas!.dataset.live
    }
    canvas.addEventListener("webglcontextlost", fallback)
    resize.observe(canvas)
    observer.observe(canvas)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("pointermove", onMove)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      resize.disconnect()
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("webglcontextlost", fallback)
      fallback()
      renderer.dispose()
    }
  }, [reduced, shape])

  return (
    <div className={shape === "initial" ? "art" : "chapter-art"} aria-hidden="true">
      <div className="sculpture">
        <canvas ref={ref} />
      </div>
    </div>
  )
}
