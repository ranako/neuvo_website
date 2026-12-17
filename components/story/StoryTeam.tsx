import Image from 'next/image'
import { SiteElement, SiteText } from '@/components/studio/SiteContent'

const source = 'components/story/StoryTeam.tsx'
const team = [
  ['f7b304', 'Vraj Shah', 'Founding team · Technology', '/images/story/team-vraj-placeholder.svg'],
  ['f7b305', 'Paras Gujariya', 'Founding team · Creative', '/images/story/team-paras-placeholder.svg'],
]

export function StoryTeam() {
  return (
    <section id="story-team" className="story-team" aria-labelledby="story-team-heading">
      <h2 id="story-team-heading"><SiteText id="f7b300" value="Meet our team" source={source} /></h2>
      <ul className="story-team__grid">
        {team.map(([id, name, role, image]) => (
          <li key={id}>
            {image && <div className="story-team__portrait">
              <SiteElement component={Image} cmsId={id + 'photo'} cmsSource={source}
                src={image} alt="" fill
                sizes="(max-width: 640px) 90vw, 45vw" />
            </div>}
            <h3><SiteText id={id + 'name'} value={name} source={source} /></h3>
            <p className="story-team__role"><SiteText id={id + 'role'} value={role} source={source} /></p>

          </li>
        ))}
      </ul>
    </section>
  )
}
