"use client"

import { ArrowUpRight } from "lucide-react"
import { socials } from "./socials"

export default function ContactSection() {
  function handleEmail() {
    window.location.href = "mailto:" + ["shnmsega", "gmail.com"].join("@")
  }

  return (
    <section id="contact" aria-labelledby="contact-title">
      <h2 id="contact-title">Let’s talk<span>.</span></h2>
      <p className="body-copy">I’m open to freelance work and collaborations.</p>
      <button className="pill primary" onClick={handleEmail}>Send me an email <ArrowUpRight size={20} /></button>
      <div className="elsewhere">
        {Object.entries(socials).map(([label, href]) => (
          <a key={href} href={href} target="_blank" rel="noreferrer">{label} <ArrowUpRight size={15} /></a>
        ))}
      </div>
    </section>
  )
}
