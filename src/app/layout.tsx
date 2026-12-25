import type { Metadata } from "next"
import { Geist } from "next/font/google"
import "./globals.css"

const geist = Geist({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Huraira Shenmue Mahanee — Software & AI Engineer",
  description: "Shen’s software engineering work in Surabaya, Indonesia. Explore web applications, backend systems, computer vision projects and professional experience.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={geist.className}>
        <noscript><style>{".preloader, .garden, .passage { display: none }"}</style></noscript>
        {children}
      </body>
    </html>
  )
}
