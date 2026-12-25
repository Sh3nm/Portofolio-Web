import Monogram from "./monogram"
import Image from "next/image"

interface TechStackItem {
  name: string
  icon: string
  category: "frontend" | "backend" | "database" | "tools"
}

const techStack: TechStackItem[] = [
  // Frontend
  { name: "JavaScript", icon: "/js.png", category: "frontend" },
  { name: "TypeScript", icon: "/Typescript.png", category: "frontend" },
  { name: "React", icon: "/React.svg", category: "frontend" },
  { name: "Next.js", icon: "/next.png", category: "frontend" },
  { name: "Tailwind CSS", icon: "/tailwind.png", category: "frontend" },
  { name: "GSAP", icon: "/gsap.png", category: "frontend" },

  // Backend
  { name: "Golang", icon: "/Golang.png", category: "backend" },
  { name: "NestJS", icon: "/nest.svg", category: "backend" },
  { name: "Fiber", icon: "/fIBER.webp", category: "backend" },

  // Database
  { name: "MySQL", icon: "/mysql.svg", category: "database" },
  { name: "PostgreSQL", icon: "/postgreSQL.png", category: "database" },
  { name: "Prisma", icon: "/prisma.png", category: "database" },

  // Tools
  { name: "Git", icon: "/git.png", category: "tools" },
  { name: "Postman", icon: "/Postman Logo.png", category: "tools" },
]

const categoryLabels: Record<TechStackItem["category"], string> = {
  frontend: "Frontend",
  backend: "Backend",
  database: "Database",
  tools: "Tools",
}

export default function TechStackSection() {
  return (
    <section id="tech-stack" aria-labelledby="stack-title">
      <div className="chapter">
        <h2 id="stack-title">Tech stack<span>.</span></h2>
        <Monogram shape="stack" />
      </div>
      <div>
        {Object.entries(categoryLabels).map(([category, label]) => (
          <div key={category} className="stack-group">
            <h3>{label}</h3>
            <ul>
              {techStack.filter(item => item.category === category).map(item => (
                <li key={item.name}>
                  <Image src={item.icon} alt="" width={28} height={28} unoptimized />
                  {item.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
