"use client"

import { useEffect, useState } from "react"

const items = [
  ["hero", "Home"],
  ["about", "About"],
  ["experience", "Experience"],
  ["tech-stack", "Stack"],
  ["projects", "Work"],
]

export default function Navigation() {
  const [active, setActive] = useState("hero")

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
    <header className="navigation" onPointerMove={event => {
      if (event.pointerType !== "mouse") return
      const bar = event.currentTarget
      bar.style.setProperty("--glint", event.clientX - bar.getBoundingClientRect().left + "px")
    }}>
      <svg width="0" height="0" aria-hidden="true" focusable="false">
        <filter id="nav-glass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          {/* The red and green channels bend the backdrop along the rounded lip. */}
          <feImage href="/nav-lens.png" preserveAspectRatio="none" result="lens" />
          <feDisplacementMap in="SourceGraphic" in2="lens" scale="18" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <nav aria-label="Main">
        {items.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </header>
  )
}
