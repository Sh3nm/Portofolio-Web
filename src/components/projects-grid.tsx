import Image from "next/image"
import { ArrowUpRight } from "lucide-react"

const projects = [
  {
    title: "Brain Tumor Detection",
    description: "A deep learning project that detects and classifies tumors in MRI images using YOLO annotations.",
    href: "https://huggingface.co/spaces/cashewwww/Brain-Tumor",
    image: "/projects/braintumor-detection.png",
    tags: "Python · YOLO · Deep learning",
  },
  {
    title: "Jadwal Sholat",
    description: "A daily prayer timetable that uses location data to show the correct times for each visitor.",
    href: "https://waktu-sholat-bice.vercel.app/",
    image: "/projects/waktu-sholat.png",
    tags: "Next.js · Tailwind CSS · REST API",
  },
  {
    title: "OKCLEAN",
    description: "A cleaning company website with a service directory and a PHP contact form.",
    href: "https://cleaning-service-blond.vercel.app/",
    image: "/projects/okclean.png",
    tags: "HTML/CSS · JavaScript · PHP",
  },
  {
    title: "Evermos E-commerce API",
    description: "Backend services for an e-commerce platform, written in Go with Fiber and GORM.",
    href: "https://github.com/Sh3nm/Evermos_GolangAPI",
    image: "/projects/evermos-backend-postman.png",
    tags: "Go · Fiber · MySQL",
  },
]

export default function ProjectsGrid() {
  return (
    <section id="projects" aria-labelledby="projects-title">
      <h2 id="projects-title">Selected work<span>.</span></h2>
      <div className="work-grid">
        {projects.map(project => (
          <a key={project.title} href={project.href} target="_blank" rel="noreferrer">
            <div className="screen">
              <Image src={project.image} alt="" fill sizes="(max-width: 760px) 92vw, (max-width: 1280px) 43vw, 570px" />
            </div>
            <h3>{project.title} <ArrowUpRight /></h3>
            <p className="body-copy">{project.description}</p>
            <p className="tools">{project.tags}</p>
          </a>
        ))}
      </div>
    </section>
  )
}
