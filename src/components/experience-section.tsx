import Monogram from "./monogram"

const experiences = [
  {
    company: "Pupuk Kalimantan Timur",
    role: "Software Engineer Intern",
    period: "Jan 2026 — Present",
    summary: "I led development of a Laravel and PHP asset management system for over 100 users and 500 assets, from mapping workflows to designing the database and application architecture.",
  },
  {
    company: "Flexoo Software House",
    role: "Freelance Backend Developer",
    period: "Oct 2025 — Present",
    summary: "I build APIs for client websites in Go, optimize MySQL queries with GORM, and implement authentication with JSON Web Tokens.",
  },
  {
    company: "Evermos",
    role: "Backend Developer Intern",
    period: "Sep 2025 — Oct 2025",
    summary: "I developed REST APIs for an e-commerce platform with Go, Fiber, and GORM. I also designed relational schemas, optimized queries, and debugged backend services.",
  },
  {
    company: "Schematics ITS",
    role: "Head of Partnerships Division",
    period: "Jan 2025 — Dec 2025",
    summary: "I led a team of 12 and negotiated with more than 30 media partners to publicize the event.",
  },
]

const path = "M40 0 C40 29 8 30 8 50 S40 71 40 100"

export default function ExperienceSection() {
  return (
    <section id="experience" aria-labelledby="experience-title">
      <div className="chapter">
        <h2 id="experience-title">Experience<span>.</span></h2>
        <Monogram shape="knot" />
      </div>
      <ol>
        {experiences.map((job, i) => (
          <li key={job.company}>
            <div className="route" aria-hidden="true">
              {i < experiences.length - 1 && (
                <svg viewBox="0 0 80 100" preserveAspectRatio="none" fill="none">
                  <path d={path} stroke="#e0e4ec" vectorEffect="non-scaling-stroke" />
                  <path d={path} stroke="var(--blue)" vectorEffect="non-scaling-stroke" strokeWidth="2" />
                </svg>
              )}
              <span />
            </div>
            <p className="period">{job.period}</p>
            <h3>{job.company}</h3>
            <p className="role">{job.role}</p>
            <p className="body-copy">{job.summary}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
