import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { imageSize, type Project } from '../../content'
import { fill } from '../../i18n/locale'
import { useI18n } from '../../i18n/useI18n'
import { PageHeading } from '../PageHeading'
import { DeskWindow, keepInside, type Offset } from './DeskWindow'

const HELP_ID = 'aiuto-finestre'
const ORIGIN: Offset = { x: 0, y: 0 }

/** Ritaglio dall'alto per le schermate di telefono, così le finestre restano basse. */
function crop(src: string) {
  const size = imageSize(src)
  if (!size) return '16 / 10'
  return size.height > size.width ? '3 / 5' : `${size.width} / ${size.height}`
}

/** Larghezza/altezza dell'anteprima: con l'altezza disponibile decide quanto è larga la finestra. */
function ratio(project: Project) {
  const src = project.images?.[0]?.src
  if (!src) return 1.6
  const [width, height] = crop(src).split('/').map(Number)
  return width / height
}

function Preview({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false)
  const image = project.images?.[0]

  if (!image || failed) return <span className="window-formula">{project.formula ?? project.title}</span>

  return (
    <img
      src={image.src}
      alt=""
      {...imageSize(image.src)}
      decoding="async"
      style={{ '--crop': crop(image.src) } as CSSProperties}
      onError={() => setFailed(true)}
    />
  )
}

/** La build può riscrivere "520ms" come ".52s". */
function milliseconds(value: string) {
  const number = parseFloat(value) || 0
  return value.trim().endsWith('ms') ? number : number * 1000
}

/** Il movimento da una disposizione all'altra parte dalla posizione precedente di ogni finestra. */
function useTravel(desk: React.RefObject<HTMLDivElement | null>, layout: unknown) {
  const previous = useRef<DOMRect[]>([])

  const remember = () => {
    previous.current = [...(desk.current?.querySelectorAll('.desk-window') ?? [])].map((node) =>
      node.getBoundingClientRect(),
    )
  }

  useLayoutEffect(() => {
    const from = previous.current
    previous.current = []
    const root = desk.current
    if (!root || from.length === 0) return
    const duration = milliseconds(getComputedStyle(root).getPropertyValue('--duration-move'))
    const easing = getComputedStyle(root).getPropertyValue('--ease-out') || 'ease-out'
    root.querySelectorAll<HTMLElement>('.desk-window').forEach((node, index) => {
      const to = node.getBoundingClientRect()
      const x = from[index].left - to.left
      const y = from[index].top - to.top
      if (duration) node.animate?.([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration, easing })
    })
  }, [desk, layout])

  return remember
}

export function Desk({ projects }: { projects: Project[] }) {
  const { t, site, to } = useI18n()
  const [offsets, setOffsets] = useState<Record<string, Offset>>({})
  const [order, setOrder] = useState(() => projects.map((p) => p.slug).reverse())
  const [tidy, setTidy] = useState(false)
  const desk = useRef<HTMLDivElement>(null)
  const remember = useTravel(desk, tidy)

  // Gli spostamenti sono in pixel: se cambia la larghezza si riparte da capo,
  // se cambia solo l'altezza le finestre uscite vengono riportate dentro.
  useEffect(() => {
    let width = window.innerWidth
    const fit = () => {
      if (window.innerWidth !== width) {
        width = window.innerWidth
        return setOffsets({})
      }
      const nodes = desk.current?.querySelectorAll<HTMLElement>('.desk-window')
      setOffsets((current) =>
        Object.fromEntries(
          projects.flatMap(({ slug }, index) =>
            current[slug] && nodes ? [[slug, keepInside(nodes[index], current[slug])]] : [],
          ),
        ),
      )
    }
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [projects])

  const raise = (slug: string) =>
    setOrder((current) => (current.at(-1) === slug ? current : [...current.filter((s) => s !== slug), slug]))

  function toggleTidy() {
    remember()
    setOffsets({})
    setTidy((current) => !current)
  }

  const [firstName, ...lastName] = site.hero.title.split(' ')

  return (
    <div className="hero field field-cobalt">
      <div ref={desk} className="desk wide" data-tidy={tidy || undefined}>
        <PageHeading className="hero-name">
          <span>{firstName} </span>
          <span>{lastName.join(' ')}</span>
        </PageHeading>
        <ul className="desk-windows" aria-label={t.projectWindows}>
          {projects.map((project, index) => (
            <DeskWindow
              key={project.slug}
              slot={index + 1}
              title={project.title}
              to={to(`/progetti/${project.slug}`)}
              moveLabel={fill(t.moveWindow, { title: project.title })}
              openLabel={fill(t.openProject, { title: project.title })}
              helpId={HELP_ID}
              offset={offsets[project.slug] ?? ORIGIN}
              stack={order.indexOf(project.slug) + 1}
              style={{ '--delay': `${index * 60}ms`, '--ratio': ratio(project) } as CSSProperties}
              onMove={(offset) => setOffsets((current) => ({ ...current, [project.slug]: offset }))}
              onRaise={() => raise(project.slug)}
            >
              <Preview project={project} />
            </DeskWindow>
          ))}
        </ul>
      </div>

      <div className="wide grid gap-6 border-t border-border py-4 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center lg:gap-12">
        <div>
          <p className="max-w-measure text-lg leading-snug">{site.hero.subtitle}</p>
          <p id={HELP_ID} className="label mt-2">
            {t.windowsHelp}
          </p>
        </div>
        <nav aria-label={t.featuredProjects}>
          <ul className="flex flex-wrap gap-x-6">
            {projects.map((project) => (
              <li key={project.slug}>
                <Link to={to(`/progetti/${project.slug}`)} className="text-link inline-flex min-h-target items-center font-bold">
                  {project.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="text-button justify-self-start" onClick={toggleTidy}>
          {tidy ? t.scatter : t.tidy}
        </button>
      </div>
    </div>
  )
}
