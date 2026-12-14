import { Link } from 'react-router'
import type { Project } from '../../content'
import { fieldOf } from '../../content/themes'
import { useI18n } from '../../i18n/useI18n'
import { Shot } from '../Shot'

/** Anteprima dentro un riquadro: le immagini del progetto, o la sua parola chiave. */
function Motif({ project }: { project: Project }) {
  const images = project.images ?? []
  if (images.length === 0) {
    return (
      <p aria-hidden="true" className={project.formula ? 'tile-formula' : 'tile-word'}>
        {project.formula ?? project.motif}
      </p>
    )
  }
  const count = project.slug === 'campagna-beauty' || project.slug === 'sidequest' ? 3 : 1

  return (
    // Decorativa: il link del titolo dice già dove si va.
    <div aria-hidden="true" className="tile-images">
      {images.slice(0, count).map((image) => (
        <Shot key={image.src} image={{ ...image, alt: '' }} className="shot" />
      ))}
    </div>
  )
}

/** Indice come parete di campi: larghezze e anteprime diverse, nessun riquadro uguale all'altro. */
export function ProjectWall({ projects }: { projects: Project[] }) {
  const { t, to } = useI18n()
  if (projects.length === 0) return <p className="page-frame">{t.noProjects}</p>

  return (
    <ul className="wall">
      {projects.map((project) => (
        <li key={project.slug} data-project={project.slug} className={`tile ${fieldOf(project.slug)}`}>
          <div className="flex flex-col gap-4">
            <h2 className={`tile-title ${project.title.length > 24 ? 'tile-title-long' : ''}`}>
              {/* Unico link del riquadro, esteso a tutta la superficie. */}
              <Link to={to(`/progetti/${project.slug}`)} className="after:absolute after:inset-0 after:z-10">
                {project.title}
              </Link>
            </h2>
            <p className="lead">{project.summary}</p>
            <p className="label">{project.context}</p>
          </div>
          <Motif project={project} />
        </li>
      ))}
    </ul>
  )
}
