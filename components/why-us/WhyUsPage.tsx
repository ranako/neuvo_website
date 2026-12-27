"use client"

import { CapabilitiesSlides } from "./CapabilitiesSlides"
import { Faq } from "./Faq"
import { Cta } from "./Cta"
import { Hero } from "./Hero"
import { Process } from "./Process"
import { Ribbon } from "./Ribbon"
import { ContactCursor } from "@/components/contact/ContactCursor"

export default function App() {
  return (
    <div className="ys-page">
      <ContactCursor variant="why-us" />
      <Hero />
      <Ribbon />
      <Process />
      <CapabilitiesSlides />
      <Faq />
      <Cta />
    </div>
  )
}
