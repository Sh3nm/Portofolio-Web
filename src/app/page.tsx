import { ArrowUp } from "lucide-react"
import Preloader from "@/components/ui/preloader"
import Navigation from "@/components/navigation"
import Passage from "@/components/passage"
import Hero from "@/components/hero"
import ScrollStory from "@/components/scroll-story"
import AboutSection from "@/components/about-section"
import ExperienceSection from "@/components/experience-section"
import TechStackSection from "@/components/tech-stack-section"
import ProjectsGrid from "@/components/projects-grid"
import ContactSection from "@/components/contact-section"

export default function Page() {
  return (
    <>
      <Preloader />
      <Navigation />
      <ScrollStory />
      <main className="wrap">
        <Hero />
        <AboutSection />
        <Passage to="experience" />
        <ExperienceSection />
        <Passage to="stack" />
        <TechStackSection />
        <Passage to="work" />
        <ProjectsGrid />
        <Passage to="contact" />
        <ContactSection />
      </main>
      <footer className="wrap">
        <p>© {new Date().getFullYear()} Huraira Shenmue Mahanee</p>
        <a href="#hero">Back to top <ArrowUp size={16} /></a>
      </footer>
    </>
  )
}
