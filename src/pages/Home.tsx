import { Link } from 'react-router'
import { HomeHero } from '../components/home/HomeHero'
import { ProjectScreen } from '../components/home/ProjectScreen'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useI18n } from '../i18n/useI18n'

export function Home() {
  const { t, projects, featuredProjects, to } = useI18n()
  useDocumentTitle()

  return (
    <>
      <HomeHero projects={projects} />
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
