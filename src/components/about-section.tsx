import Image from "next/image"
import { ArrowDown } from "lucide-react"

export default function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title">
      <div className="portrait">
        <Image src="/Profile.jpg" alt="Huraira Shenmue Mahanee on campus" fill sizes="(max-width: 760px) 85vw, 420px" />
      </div>
      <div>
        <h2 id="about-title">About me<span>.</span></h2>
        <p className="bio">I’m Huraira Shenmue Mahanee, a Computer Science student at Institut Teknologi Sepuluh Nopember in Surabaya.</p>
        <p className="body-copy">I like working on both sides of an interface. Sometimes that means building a prayer timetable for a browser. Other times it means designing the database behind an asset management system.</p>
        <a className="text-link" href="#experience">My experience <ArrowDown size={18} /></a>
      </div>
    </section>
  )
}
