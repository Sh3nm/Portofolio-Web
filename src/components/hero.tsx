"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { ArrowDown, ArrowDownRight, Github, Globe2, Linkedin } from "lucide-react"
import Monogram from "./monogram"
import { socials } from "./socials"

function LocalTime() {
  const [time, setTime] = useState("")
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
    })
    function tick() { setTime(clock.format(new Date())) }
    tick()
    const timer = setInterval(tick, 10000)
    return () => clearInterval(timer)
  }, [])

  return (
    <span className="location">
      <Globe2 size={17} /> Surabaya, ID <span>{time && `${time} WIB`}</span>
    </span>
  )
}

export default function Hero() {
  return (
    <section id="hero" aria-label="Introduction">
      <div className="hero-stage">
        <div className="hero-copy">
          <p className="greeting">
            <span className="avatar">
              <Image src="/Profile.jpg" alt="" fill sizes="180px" priority />
            </span>
            Hi, I’m Shen
          </p>
          <h1>Software &amp;<br /> AI Engineer<span>.</span></h1>
          <p className="intro">I build web applications, design backend systems, and train computer vision models.</p>
          <div className="actions">
            <a className="pill primary" href="#projects">View my work <ArrowDownRight size={20} /></a>
            <a className="social" href={socials.GitHub} target="_blank" rel="noreferrer" aria-label="GitHub">
              <Github size={21} />
            </a>
            <a className="social" href={socials.LinkedIn} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <Linkedin size={20} />
            </a>
          </div>
        </div>
        <Monogram />
        <div className="hero-foot">
          <a href="#about"><ArrowDown size={17} /> Scroll to explore</a>
          <LocalTime />
        </div>
        <p className="signature" aria-hidden="true">Huraira Shenmue Mahanee<span>.</span></p>
      </div>
      <div className="garden" aria-hidden="true">
        <div className="garden-view">
          <canvas />
          <p>What does a machine see<br /> in a field of roses?</p>
          <p>At first, just pixels.</p>
        </div>
      </div>
    </section>
  )
}
