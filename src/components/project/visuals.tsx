import type { ReactNode } from 'react'
import type { Project } from '../../content'
import { fill } from '../../i18n/locale'
import { useI18n } from '../../i18n/useI18n'
import { Shot } from '../Shot'
import { DataTable } from './DataTable'

export interface VisualProps {
  project: Project
  /** Nella scheda le immagini si aprono a piena dimensione. */
  zoom?: boolean
}

function Screens({ project, zoom }: VisualProps) {
  return (
    <div className="collage wide">
      {project.images?.map((image, index) => (
        <Shot key={image.src} image={image} zoom={zoom} eager={zoom && index === 0} className="shot" />
      ))}
    </div>
  )
}

function Charts({ project, zoom }: VisualProps) {
  return (
    <div className="wide flex flex-col gap-6">
      <div className="charts">
        {project.images?.map((image) => <Shot key={image.src} image={image} zoom={zoom} />)}
      </div>
      {/* In home la tabella accompagna i grafici; nella scheda ha un blocco suo. */}
      {!zoom && project.table && <DataTable table={project.table} />}
    </div>
  )
}

function Phones({ project, zoom }: VisualProps) {
  const { t } = useI18n()
  // In home contano le schermate del prototipo; la scheda del progetto apre con quelle del concept.
  const images = (!zoom && project.appScreens?.images) || project.images

  return (
    // Elenco scorrevole: deve essere raggiungibile da tastiera.
    <ul className="phones" tabIndex={0} aria-label={fill(t.screensOf, { title: project.title })}>
      {images?.map((image) => (
        <li key={image.src} className="flex flex-col gap-3">
          <Shot image={image} zoom={zoom} className="shot" />
          <span className="label">{image.caption}</span>
        </li>
      ))}
    </ul>
  )
}

function Posters({ project, zoom }: VisualProps) {
  return (
    <div className="posters wide">
      {project.images?.map((image) => <Shot key={image.src} image={image} zoom={zoom} className="shot" />)}
    </div>
  )
}

/** Senza immagini: la formula del modello è il soggetto. */
function Formula({ project }: VisualProps) {
  const { t } = useI18n()
  if (!project.formula) return null
  const [left, right] = project.formula.split('=')
  const terms = right.trim().split(/ (?=[+−] )/)

  return (
    <figure className="wide">
      <p className="formula">
        <span>{left.trim()} =</span>{' '}
        {terms.map((term) => (
          <span key={term} className="mr-[0.25em]">
            {term}
          </span>
        ))}
      </p>
      <figcaption className="lead mt-6">{t.scoreCaption}</figcaption>
    </figure>
  )
}

function Results({ project }: VisualProps) {
  return <div className="wide">{project.table && <DataTable table={project.table} />}</div>
}

function Words({ project }: VisualProps) {
  const { t } = useI18n()

  return (
    <ul className="words wide" aria-label={t.features}>
      {project.words?.map((word) => <li key={word}>{word}</li>)}
    </ul>
  )
}

/** La gerarchia delle classi, disegnata con il testo. */
function Classes({ project }: VisualProps) {
  const { t } = useI18n()
  const { classes } = project
  if (!classes) return null

  return (
    <figure className="wide">
      <div className="tree">
        <p className="tree-root">{classes.root}</p>
        <ul aria-label={fill(t.extendsClass, { root: classes.root })}>
          {classes.children.map((name) => <li key={name}>{name}</li>)}
        </ul>
      </div>
      <figcaption className="lead mt-8">
        {fill(t.classesCaption, { root: classes.root, others: classes.others.join(t.and) })}
      </figcaption>
    </figure>
  )
}

const VISUALS: Record<string, (props: VisualProps) => ReactNode> = {
  unimarket: Screens,
  'smart-document-ai': Charts,
  sidequest: Phones,
  'agenda-smart': Formula,
  'campagna-beauty': Posters,
  'bi-automotive': Results,
  'webapp-php': Words,
  'java-bike-rental': Classes,
}

export function ProjectVisual(props: VisualProps) {
  const Visual = VISUALS[props.project.slug]
  return Visual ? <Visual {...props} /> : null
}
