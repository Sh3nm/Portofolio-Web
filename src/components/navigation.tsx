"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Menu, X } from "lucide-react"

const items = [
  ["hero", "Home"],
  ["about", "About"],
  ["experience", "Experience"],
  ["tech-stack", "Stack"],
  ["projects", "Work"],
]

export default function Navigation() {
  const [active, setActive] = useState("hero")
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open) return
    function outside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", outside)
    return () => document.removeEventListener("pointerdown", outside)
  }, [open])

  useEffect(() => {
    const sections = document.querySelectorAll("main > section")
    function update() {
      let current = "hero"
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= window.innerHeight * .38) current = section.id
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = "contact"
      setActive(current)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  return (
    <header ref={header} className="navigation wrap" onKeyDown={event => {
      if (open && event.key === "Escape") {
        setOpen(false)
        button.current?.focus()
      }
    }} onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}>
      <a href="#hero" className="brand" onClick={() => setOpen(false)}>
        <svg viewBox="0 0 36 36" width="33" height="33" fill="currentColor" aria-hidden="true">
          <path d="M34 3H15C9 3 6 6 4 11l-1 3c-1 3 1 6 5 6h15l-2 4H5l-4 8h19c6 0 9-3 11-8l1-3c1-3-1-6-5-6H12l2-4h16z" />
        </svg>
        Shenmue
      </a>
      <button ref={button} className="menu-toggle" aria-expanded={open} aria-controls="sections"
        aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <nav id="sections" aria-label="Main" data-open={open}>
        {items.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}
            onClick={() => setOpen(false)}>{label}</a>
        ))}
      </nav>
      <a href="#contact" className="pill" onClick={() => setOpen(false)}>
        Let’s talk <ArrowUpRight size={17} />
      </a>
    </header>
  )
}
