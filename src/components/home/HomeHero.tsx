import type { Project } from '../../content'
import { useI18n } from '../../i18n/useI18n'
import { PageHeading } from '../PageHeading'
import { ProjectWheel } from './wheel/ProjectWheel'

/** Prima schermata: nome, sottotitolo e la ruota di tutti i progetti. */
export function HomeHero({ projects }: { projects: Project[] }) {
  const { site, t } = useI18n()
  const [firstName, ...lastName] = site.hero.title.split(' ')

  return (
    <div className="hero field field-cobalt">
      <div className="hero-intro wide">
        <PageHeading className="hero-name">
          <span>{firstName} </span>
          <span>{lastName.join(' ')}</span>
        </PageHeading>
        <p className="hero-subtitle">{site.hero.subtitle}</p>
      </div>
      {projects.length > 0 ? <ProjectWheel projects={projects} /> : <p className="wide py-8">{t.noProjects}</p>}
    </div>
  )
}
