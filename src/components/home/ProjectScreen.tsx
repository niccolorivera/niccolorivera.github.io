import { Link } from 'react-router'
import type { Project } from '../../content'
import { fieldOf } from '../../content/themes'
import { ProjectVisual } from '../project/visuals'
import { titleSize } from '../project/titleSize'

export function ProjectScreen({ project }: { project: Project }) {
  const titleId = `schermata-${project.slug}`

  return (
    <section aria-labelledby={titleId} className={`screen ${fieldOf(project.slug)}`}>
      <div className="wide flex flex-col gap-6">
        <h2 id={titleId} className={titleSize(project.title)}>
          {project.title}
        </h2>
        <div className="screen-head">
          <div>
            <p className="lead">{project.summary}</p>
            <p className="label mt-3">{project.context}</p>
          </div>
          <Link to={`/progetti/${project.slug}`} className="big-link justify-self-start">
            Leggi il progetto<span className="sr-only"> {project.title}</span>
          </Link>
        </div>
      </div>
      <ProjectVisual project={project} />
    </section>
  )
}
