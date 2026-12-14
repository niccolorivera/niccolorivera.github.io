import { PageHeading } from '../components/PageHeading'
import { ProjectWall } from '../components/project/ProjectWall'
import { projects } from '../content'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function Projects() {
  useDocumentTitle('Progetti')

  return (
    <>
      <div className="field field-ink">
        <div className="wide py-12">
          <PageHeading className="mega">Progetti</PageHeading>
        </div>
      </div>
      <ProjectWall projects={projects} />
    </>
  )
}
