"use client"

import { CapabilitiesSlides } from "./CapabilitiesSlides"
import { Faq } from "./Faq"
import { Cta } from "./Cta"
import { Hero } from "./Hero"
import { Process } from "./Process"
import { Ribbon } from "./Ribbon"
import { Works } from "./Works"
import { ContactCursor } from "@/components/contact/ContactCursor"

export default function App() {
  return (
    <div className="ys-page">
      <ContactCursor variant="why-us" />
      <Hero />
      <Ribbon />
      <Process />
      <CapabilitiesSlides />
      <Works />
      <Faq />
      <Cta />
    </div>
  )
}
