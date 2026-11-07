"use client"

import { CapabilitiesSlides } from "./CapabilitiesSlides"
import { Faq } from "./Faq"
import { Cta } from "./Cta"
import { Hero } from "./Hero"
import { Process } from "./Process"
import { Ribbon } from "./Ribbon"
import { Reviews } from "./Reviews"
import { Works } from "./Works"

export default function App() {
  return (
    <div className="ys-page">
      <Hero />
      <Ribbon />
      <Process />
      <CapabilitiesSlides />
      <Works />
      <Reviews />
      <Faq />
      <Cta />
    </div>
  )
}
