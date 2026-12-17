
import { FOOTER_EMAIL } from '@/lib/footer'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'
import { Reveal, Words } from "./Reveal"
export function Cta() {
  return (
    <Reveal as="section" className="cta section-shell">
      <h2>
        <Words>
          <SiteText id="2e449d45ecc8" value={"Have "} source="components/why-us/Cta.tsx"/><em><SiteText id="8d7467b9971b" value={"Design"} source="components/why-us/Cta.tsx"/></em> <SiteText id="1df9ffdfab99" value={" Project"} source="components/why-us/Cta.tsx"/><br />
          <SiteText id="be0493bc2c69" value={"and need help ?"} source="components/why-us/Cta.tsx"/></Words>
      </h2>
      <p>
        <SiteText id="3b97af14ef2b" value={"Let’s turn your ideas into something extraordinary"} source="components/why-us/Cta.tsx"/><br />
        <SiteText id="68764e1d9a1f" value={"We’re here to help"} source="components/why-us/Cta.tsx"/></p>
      <SiteElement component={"a"} cmsId="1ba2c4f44569" cmsSource="components/why-us/Cta.tsx" className="cta__button" href={`mailto:${FOOTER_EMAIL}`}>
        <SiteText id="8418adc07b46" value={"Connect Us"} source="components/why-us/Cta.tsx"/><svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M7 17L17 7M8 7h9v9" />
        </svg>
      </SiteElement>
    </Reveal>
  )
}
