'use client'
import { useSiteCollections } from '@/components/studio/SiteContent'
import { collectionDefaults } from '@/lib/studio/collections'
import Image from 'next/image'
import { SiteElement, SiteText } from '@/components/studio/SiteContent'

const source = 'components/story/StoryTeam.tsx'

export function StoryTeam() {
  const team = (useSiteCollections()?.members ?? collectionDefaults.members).filter(person => !person.archived)
  return (
    <section id="story-team" className="story-team" aria-labelledby="story-team-heading">
      <h2 id="story-team-heading"><SiteText id="f7b300" value="Meet our team" source={source} /></h2>
      <ul className="story-team__grid">
        {team.map(({id, name, role, image, bio, link}) => (
          <li key={id}>
            {image && <div className="story-team__portrait">
              <SiteElement component={Image} cmsId={id + 'photo'} cmsSource={source}
                src={image} alt="" fill
                sizes="(max-width: 640px) 90vw, 45vw" />
            </div>}
            <h3><SiteText id={id + 'name'} value={name} source={source} /></h3>
            <p className="story-team__role"><SiteText id={id + 'role'} value={role} source={source} /></p>

            {bio && <p>{bio}</p>}
            {link && <a href={link}>Profile</a>}
          </li>
        ))}
      </ul>
    </section>
  )
}
