"use client"

import { useEffect } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { createGarden } from "@/lib/garden"

gsap.registerPlugin(ScrollTrigger)

export default function ScrollStory() {
  useEffect(() => {
    const media = gsap.matchMedia()
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const stage = document.querySelector<HTMLElement>(".hero-stage")!
      const art = stage.querySelector<HTMLElement>(".art")!
      const garden = document.querySelector<HTMLElement>(".garden")!
      const view = garden.querySelector<HTMLElement>(".garden-view")!
      const nav = document.querySelector("header")!
      const [question, answer] = view.querySelectorAll("p")
      const scene = createGarden(view.querySelector("canvas")!)
      const top = () => Math.min(0, window.innerHeight - stage.offsetHeight)
      const centerX = () => (stage.clientWidth - art.offsetWidth) / 2 - art.offsetLeft
      // A short phone can have a stage taller than the visible viewport.
      // Keep the signature below the projected model, even in landscape.
      const size = () => Math.min(art.offsetWidth * 1.24, stage.offsetWidth,
        window.innerHeight * .68, Math.max(105, window.innerHeight - 190))
      const center = () => Math.max(window.innerHeight * .43, 94 + size() * .42) - top()
      const centerY = () => center() - art.offsetTop - art.offsetHeight / 2
      const signatureY = () => center() + size() * .42 + window.innerHeight * .045

      gsap.timeline({
        scrollTrigger: {
          trigger: "#hero", start: "top top", endTrigger: garden, end: "top top",
          scrub: true, invalidateOnRefresh: true,
          onRefresh: () => {
            stage.style.setProperty("--hero-top", top() + "px")
            view.style.setProperty("--page-width", document.documentElement.clientWidth + "px")
          },
        },
      })
        .to(".hero-foot", { autoAlpha: 0, duration: .12 }, 0)
        .to(".hero-copy", { autoAlpha: 0, yPercent: -58, duration: .32, ease: "power1.in" }, 0)
        .to(art, { x: centerX, y: centerY, duration: .63, ease: "power2.inOut" }, 0)
        .to(art, { "--shadow": 0, duration: .3 }, .08)
        .to(art, {
          scale: () => size() / art.offsetWidth,
          duration: .36, ease: "sine.inOut" }, .3)
        .fromTo(".signature", { autoAlpha: 0, y: () => signatureY() + 32 },
          { autoAlpha: 1, y: signatureY, duration: .28, ease: "power2.out" }, .72)

      // One scroll clock drives the aperture, camera, type and return to white.
      gsap.timeline({
        defaults: { ease: "sine.inOut" },
        scrollTrigger: {
          trigger: garden, start: "top top", end: "bottom top", scrub: true,
          onUpdate: ({ progress }) => {
            scene.seek(progress)
            nav.classList.toggle("over-garden", progress > .217 && progress < .762)
          },
        },
      })
        .to(stage, { autoAlpha: 0, duration: .1 }, .035)
        .set(view, { visibility: "visible" }, .001)
        .to(view, { clipPath: "circle(80% at 50% 43%)", duration: .22, ease: "power2.in" }, 0)
        .fromTo(view, { "--zoom": 1.65, "--pan": "-20%" },
          { "--zoom": 1, "--pan": "0%", duration: .22 }, .07)
        .to(view, { "--zoom": 1.27, duration: .54 }, .29)
        .fromTo(question, { autoAlpha: 0, yPercent: -26 }, { autoAlpha: 1, yPercent: -50, duration: .075 }, .255)
        .to(question, { autoAlpha: 0, yPercent: -76, duration: .065 }, .465)
        .fromTo(answer, { autoAlpha: 0, yPercent: -18 }, { autoAlpha: 1, yPercent: -50, duration: .07 }, .535)
        .to(answer, { autoAlpha: 0, yPercent: -82, duration: .065 }, .715)
        .to(view, { autoAlpha: 0, duration: .17 }, .83)

      for (const passage of document.querySelectorAll(".passage")) {
        const line = passage.querySelector<SVGPathElement>("path:last-of-type")!
        const orb = passage.querySelector("g")!
        const length = line.getTotalLength()
        const progress = { value: 0 }
        const paint = () => {
          const t = progress.value
          const { x, y } = line.getPointAtLength(length * t)
          const scale = .25 + .9 * Math.sin(t * Math.PI)
          line.style.strokeDashoffset = String(1 - t)
          orb.setAttribute("transform", `translate(${x} ${y}) scale(${scale}) rotate(${t * 150})`)
        }
        paint()
        gsap.to(progress, {
          value: 1, ease: "none", onUpdate: paint,
          scrollTrigger: { trigger: passage, start: "top 82%", end: "bottom 25%", scrub: true },
        })
      }

      gsap.fromTo(".portrait img", { scale: 1.25, yPercent: -8 }, {
        scale: 1, yPercent: 0, ease: "none",
        scrollTrigger: { trigger: ".portrait", start: "top bottom", end: "center 42%", scrub: true },
      })
      for (const route of document.querySelectorAll(".route")) {
        const line = route.querySelector("path:last-child")
        if (line) {
          gsap.from(line, {
            clipPath: "inset(0 0 100% 0)", ease: "none",
            scrollTrigger: { trigger: route, start: "top 64%", end: "bottom 64%", scrub: true },
          })
        }
        gsap.from(route.querySelector("span"), {
          backgroundColor: "#cbd2dd", scale: .7,
          scrollTrigger: { trigger: route, start: "top 68%", end: "top 64%", scrub: true },
        })
      }
      for (const group of document.querySelectorAll(".stack-group")) {
        gsap.from(group.querySelectorAll("li"), {
          y: 22, opacity: .25, stagger: .13,
          scrollTrigger: { trigger: group, start: "top 95%", end: "top 68%", scrub: true },
        })
      }
      for (const preview of document.querySelectorAll(".screen")) {
        gsap.from(preview.querySelector("img"), {
          scale: 1.18, ease: "none",
          scrollTrigger: { trigger: preview, start: "top bottom", end: "center 55%", scrub: true },
        })
      }
      gsap.from("#contact h2", {
        y: 50, scale: .8, ease: "none",
        scrollTrigger: { trigger: "#contact", start: "top 90%", end: "top 48%", scrub: true },
      })
      return () => {
        nav.classList.remove("over-garden")
        scene.dispose()
      }
    })
    return () => media.revert()
  }, [])

  return null
}
