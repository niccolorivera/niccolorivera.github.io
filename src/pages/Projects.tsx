import { PageHeading } from '../components/PageHeading'
import { ProjectWall } from '../components/project/ProjectWall'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useI18n } from '../i18n/useI18n'

export function Projects() {
  const { t, projects } = useI18n()
  useDocumentTitle(t.projects)

  return (
    <>
      <div className="field field-ink">
        <div className="wide py-12">
          <PageHeading className="mega">{t.projects}</PageHeading>
        </div>
      </div>
      <ProjectWall projects={projects} />
    </>
  )
}
