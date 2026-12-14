import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react'
import { useRef } from 'react'
import type { Project } from '../../../content'
import { fill } from '../../../i18n/locale'
import { useI18n } from '../../../i18n/useI18n'
import { ProjectWindow } from './ProjectWindow'
import { mod, shortest, useWheel } from './useWheel'
import { WheelControls } from './WheelControls'

/** Ruota ad arco: le finestre stanno su un grande cerchio dentato, quella in cima è scelta. */
export function ProjectWheel({ projects }: { projects: Project[] }) {
  const { t, to } = useI18n()
  const count = projects.length
  const wheel = useWheel({
    count,
    stepSize: (stage) => (stage.querySelector<HTMLElement>('.wheel-item')?.offsetWidth ?? 0) * 0.7,
  })
  const links = useRef<(HTMLAnchorElement | null)[]>([])
  const frontAtPress = useRef(wheel.current)

  function onKeyDown(event: KeyboardEvent) {
    const delta = wheel.arrowOf(event)
    if (!delta) return
    event.preventDefault()
    // Con il focus su una finestra si sposta anche il focus; il link si legge da sé.
    const focused = links.current.indexOf(document.activeElement as HTMLAnchorElement)
    if (focused >= 0) links.current[mod(focused + delta, count)]?.focus({ preventScroll: true })
    else wheel.step(delta)
  }

  /** Il focus da tastiera porta davanti il progetto e lascia la finestra tutta in vista. */
  function onWindowFocus(index: number) {
    if (wheel.isPointing()) return
    wheel.select(index, false)
    // Dopo lo scorrimento automatico del browser, che mira dove la finestra era prima di girare.
    requestAnimationFrame(() => {
      const stage = wheel.stageProps.ref.current
      stage?.scrollIntoView({ block: stage.offsetHeight > window.innerHeight ? 'start' : 'nearest' })
    })
  }

  function onClick(event: MouseEvent, index: number) {
    // Con Cmd, Ctrl, Maiusc o Alt è un link come gli altri (nuova scheda o finestra).
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    // Da tastiera o screen reader (detail 0) il link si apre; col puntatore, prima viene davanti.
    if (event.detail === 0 || index === frontAtPress.current) return
    event.preventDefault()
    wheel.select(index)
  }

  return (
    <section
      className="wheel"
      aria-label={t.wheelLabel}
      aria-roledescription={t.carousel}
      onKeyDown={onKeyDown}
      {...wheel.regionProps}
    >
      <div
        className="wheel-stage"
        data-dragging={wheel.dragging || undefined}
        style={{ '--pos': wheel.offset, '--step': `${360 / count}deg` } as CSSProperties}
        {...wheel.stageProps}
      >
        {/* La corona: gira insieme alle finestre. */}
        <svg className="wheel-crown" viewBox="0 0 200 200" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="100" cy="100" r="96" strokeWidth="4" strokeDasharray="2 2.19" pathLength="301.44" />
          <circle cx="100" cy="100" r="93.5" strokeWidth="1" />
        </svg>
        <ul className="wheel-track">
          {projects.map((project, index) => {
            const distance = Math.abs(shortest(index, wheel.current, count))
            return (
              <li key={project.slug} className="wheel-item" style={{ '--i': index } as CSSProperties} data-distance={distance}>
                <ProjectWindow
                  project={project}
                  to={to(`/progetti/${project.slug}`)}
                  aria-label={fill(t.openProject, { title: project.title })}
                  aria-current={index === wheel.current || undefined}
                  ref={(node) => {
                    links.current[index] = node
                  }}
                  onPointerDown={() => {
                    frontAtPress.current = wheel.current
                  }}
                  onClick={(event) => onClick(event, index)}
                  onFocus={() => onWindowFocus(index)}
                />
              </li>
            )
          })}
        </ul>
      </div>
      <WheelControls wheel={wheel} projects={projects} />
      <p className="wheel-help label wide">{t.wheelHelp}</p>
    </section>
  )
}
