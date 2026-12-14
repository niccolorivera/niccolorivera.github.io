import { Link } from 'react-router'
import { Desk } from '../components/home/Desk'
import { ProjectScreen } from '../components/home/ProjectScreen'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useI18n } from '../i18n/useI18n'

export function Home() {
  const { t, featuredProjects, to } = useI18n()
  useDocumentTitle()

  return (
    <>
      <Desk projects={featuredProjects} />
      {featuredProjects.length === 0 && <p className="page-frame">{t.noProjects}</p>}
      {featuredProjects.map((project) => (
        <ProjectScreen key={project.slug} project={project} />
      ))}
      <div className="wide flex flex-wrap gap-x-12 gap-y-3 py-12">
        <Link to={to('/progetti')} className="big-link">
          {t.allProjects}
        </Link>
        <Link to={to('/chi-sono')} className="big-link">
          {t.aboutAndSkills}
        </Link>
      </div>
    </>
  )
}
