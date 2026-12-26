"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { createCareerScene } from "@/lib/career-scene"
import styles from "./experience.module.css"

const experiences = [
  {
    label: "Telkomsel",
    company: "Telkomsel",
    period: "Jan 2027",
    role: "Upcoming Internship",
    model: "signal",
  },
  {
    label: "Pupuk Kaltim",
    company: "PT Pupuk Kalimantan Timur",
    period: "Jan — May 2026",
    type: "On-site",
    role: "Software Engineer Intern",
    summary: "I built a Laravel app to track IT equipment from purchase to return. Staff could follow each approval and get notified when an asset was ready for pickup.",
    model: "modules",
  },
  {
    label: "Petrokimia",
    company: "PT Petrokimia Gresik",
    period: "Feb — Jun 2026",
    role: "Mobile Engineer",
    summary: "I helped build a Flutter app for workplace safety. Tapping an emergency alert opens the incident details, with a map showing how far away it is.",
    model: "phone",
  },
  {
    label: "Flexoo",
    company: "Flexoo Software House",
    period: "Oct 2025 — Present",
    type: "Full-time",
    role: "Back End Developer",
    summary: "I build APIs for client websites in Go, tune MySQL queries with GORM, and secure user sessions with JSON Web Tokens.",
    model: "servers",
  },
  {
    label: "Evermos",
    company: "Evermos",
    period: "Sep — Oct 2025",
    type: "Freelance",
    role: "Backend Developer",
    summary: "I built 22 REST API endpoints for an e-commerce platform using Go, Fiber, GORM, and MySQL. They cover storefronts, product catalogs, and transactions.",
    model: "bag",
  },
  {
    label: "GDGoC",
    company: "GDGoC ITS",
    period: "Dec 2024 — Jan 2026",
    role: "Member",
    summary: "Google Developer Group on Campus at Institut Teknologi Sepuluh Nopember, Surabaya.",
    model: "code",
  },
  {
    label: "Schematics",
    company: "Schematics ITS",
    period: "Mar 2024 — Dec 2025",
    type: "Contract",
    role: "Public Relations Staff",
    promotion: { role: "Head of Partnerships Division", period: "Jan — Dec 2025" },
    firstPeriod: "Mar — Dec 2024",
    summary: "I led a team of 12 and secured more than 20 media partnerships for the event.",
    model: "links",
  },
] as const

// The sprite in career-objects.webp has a fixed order independent of the timeline.
const fallbackFrames = ["servers", "phone", "modules", "bag", "code", "links", "promotion", "signal"] as const

// Each promotion gets its own scroll step, without repeating the company panel.
const steps = experiences.flatMap((job, panel) => "promotion" in job ? [panel, panel] : [panel])
const number = (value: number) => String(value).padStart(2, "0")

function scrollRange(section: HTMLElement) {
  const stage = section.firstElementChild as HTMLElement
  const inset = parseFloat(getComputedStyle(stage).top)
  const start = section.getBoundingClientRect().top + window.scrollY - inset
  return { start, length: section.offsetHeight - stage.offsetHeight }
}

export default function ExperienceSection() {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const current = steps[active ?? 0]
  const job = experiences[current]
  const promoted = "promotion" in job && active === steps.lastIndexOf(current)
  const frameIndex = fallbackFrames.indexOf(promoted ? "promotion" : job.model)

  useEffect(() => {
    const root = section.current!
    const art = canvas.current!
    let scene: ReturnType<typeof createCareerScene>
    let frame = 0
    let visible = false
    let lastStep = -1
    let lastInput = 0
    let lastPaint = 0
    let position = 0
    let attempted = false

    function paint() {
      frame = 0
      const { start, length } = scrollRange(root)
      if (!length || !Number.isFinite(start)) {
        lastStep = -1
        setActive(null)
        return
      }
      const progress = (window.scrollY - start) / length
      const beat = Math.min(steps.length - 1, Math.max(0, progress * steps.length - .5))
      const fraction = beat % 1
      // Leave time to read each panel before the next horizontal movement.
      const t = Math.max(0, Math.min(1, (fraction - .18) / .64))
      const now = performance.now()
      const moving = now - lastInput < 160
      // Settle the artwork and text together, without moving the browser scrollbar.
      const target = moving ? Math.floor(beat) + t * t * (3 - 2 * t) : Math.round(beat)
      const weight = 1 - Math.exp(-(now - lastPaint) / (moving ? 42 : 63))
      lastPaint = now
      position += (target - position) * weight
      if (Math.abs(target - position) < .001) position = target
      if (position !== target || position % 1 !== 0) request()

      const index = Math.floor(position)
      const from = steps[index]
      const to = steps[Math.ceil(position)]
      const ease = position - index
      const panel = from + (to - from) * ease
      const promotion = from === to ? position - steps.indexOf(from) : 0
      root.style.setProperty("--panel", String(panel))
      root.style.setProperty("--fade", Math.sin((panel % 1) * Math.PI) * 22 + "%")
      root.style.setProperty("--progress", String(panel / (experiences.length - 1)))
      root.style.setProperty("--promotion", String(promotion))
      const step = Math.round(position)
      if (lastStep !== step) {
        setActive(step)
        lastStep = step
      }
      if (!visible || !art.clientWidth) return
      if (!attempted) {
        attempted = true
        scene = createCareerScene(art)
        if (!scene) art.dataset.fallback = "true"
      }
      scene?.draw(experiences[from].model, experiences[to].model, ease, promotion, progress)
    }
    function request() {
      if (visible && !frame) frame = requestAnimationFrame(paint)
    }
    function onScroll() {
      lastInput = performance.now()
      request()
    }
    function fallback() {
      art.dataset.fallback = "true"
      scene?.dispose()
      scene = undefined
    }
    art.addEventListener("webglcontextlost", fallback)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      request()
    }, { rootMargin: "160px" })
    const resize = new ResizeObserver(paint)
    resize.observe(root)
    resize.observe(art)
    observer.observe(root)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      window.removeEventListener("scroll", onScroll)
      art.removeEventListener("webglcontextlost", fallback)
      scene?.dispose()
    }
  }, [])

  function goTo(step: number) {
    if (active === null || step < 0 || step >= steps.length) return
    const { start, length } = scrollRange(section.current!)
    window.scrollTo({ top: start + length * (step + .5) / steps.length, behavior: "smooth" })
  }

  return (
    <section id="experience" aria-labelledby="experience-title" className={styles.experience}
      ref={section} style={{ "--steps": steps.length } as CSSProperties}
      onKeyDown={event => {
        if (active === null || event.altKey || event.ctrlKey || event.metaKey) return
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault()
          goTo(active + (event.key === "ArrowLeft" ? -1 : 1))
        }
      }}>
      <div className={styles.stage}>
        <div className={styles.heading}>
          <h2 id="experience-title">Experience<span>.</span></h2>
          <div className={styles.controls}>
            <p className="sr-only" role="status">{job.company}, {promoted ? job.promotion.role : job.role}</p>
            <span aria-hidden="true"><b>{number(current + 1)}</b> / {number(experiences.length)}</span>
            <button aria-label="Previous experience" aria-disabled={active === 0}
              onClick={() => goTo((active ?? 0) - 1)}><ArrowLeft /></button>
            <button aria-label="Next experience" aria-disabled={active === steps.length - 1}
              onClick={() => goTo((active ?? 0) + 1)}><ArrowRight /></button>
          </div>
        </div>
        <div className={styles.body}>
          <div className={styles.art} aria-hidden="true">
            <canvas ref={canvas} style={{ backgroundPosition: frameIndex * 100 / (fallbackFrames.length - 1) + "% 0" }} />
          </div>
          <div className={styles.window}>
            <ol className={styles.panels}>
              {experiences.map((job, i) => (
                <li key={job.company} inert={active !== null && current !== i}>
                  <p className={styles.period}>{job.period}{"type" in job && <span>{job.type}</span>}</p>
                  <h3>{job.company}</h3>
                  {"promotion" in job ? (
                    <ol className={styles.promotion}>
                      <li aria-current={active === steps.indexOf(i) ? "step" : undefined}>
                        {job.role}<small>{job.firstPeriod}</small>
                      </li>
                      <li aria-current={active === steps.lastIndexOf(i) ? "step" : undefined}>
                        {job.promotion.role}<small>{job.promotion.period}</small>
                      </li>
                    </ol>
                  ) : <p className={styles.role}>{job.role}</p>}
                  {"summary" in job && <p className="body-copy">{job.summary}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className={styles.timeline} role="group" aria-label="Choose an organization">
          {experiences.map((job, i) => (
            <button key={job.company} aria-label={job.company} aria-current={i === current ? "step" : undefined}
              onClick={() => goTo(steps.indexOf(i))}>
              <span>{job.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
