const paths = {
  experience: "M110 24 C110 178 680 88 680 196 C680 300 319 105 319 336",
  stack: "M319 24 C319 160 652 68 652 164 S148 116 148 205 S520 210 520 336",
  work: "M520 24 C520 142 164 34 164 148 C164 263 439 70 439 173 S636 157 636 244 S232 216 232 336",
  contact: "M232 24 C232 145 662 75 662 189 C662 292 335 196 335 134 C335 69 558 179 400 336",
}

export default function Passage({ to }: { to: keyof typeof paths }) {
  return (
    <div className="passage" aria-hidden="true">
      <svg viewBox="0 0 800 360" fill="none" strokeWidth="2" strokeLinecap="round">
        <path d={paths[to]} stroke="var(--line)" />
        <path d={paths[to]} stroke="var(--blue)" pathLength="1" strokeDasharray="1" />
        <g>
          <image href="/orb.webp" x="-40" y="-40" width="80" height="80" />
        </g>
      </svg>
    </div>
  )
}
