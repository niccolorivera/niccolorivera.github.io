import type { Project } from '../../../content'
import { fill } from '../../../i18n/locale'
import { useI18n } from '../../../i18n/useI18n'
import type { Wheel } from './useWheel'

const icon = { 'aria-hidden': true, width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 2 }

/** Precedente, pausa e successivo, il progetto davanti e l'annuncio per lo screen reader. */
export function WheelControls({ wheel, projects }: { wheel: Wheel; projects: Project[] }) {
  const { t } = useI18n()
  const position = (index: number) => fill(t.position, { n: String(index + 1), total: String(projects.length) })

  return (
    <div className="wheel-controls">
      <div className="flex gap-2">
        <button type="button" className="wheel-button" aria-label={t.previousProject} onClick={() => wheel.step(-1)}>
          <svg {...icon}><path d="M10 2 4 8l6 6" /></svg>
        </button>
        {/* Con movimento ridotto non c'è rotazione, quindi nemmeno il pulsante per fermarla. */}
        {!wheel.reduced && (
          <button type="button" className="wheel-button" aria-label={wheel.paused ? t.playWheel : t.pauseWheel} onClick={wheel.togglePause}>
            <svg {...icon}>{wheel.paused ? <path d="M4 2.5 13 8l-9 5.5Z" /> : <path d="M5 2v12M11 2v12" />}</svg>
          </button>
        )}
        <button type="button" className="wheel-button" aria-label={t.nextProjectButton} onClick={() => wheel.step(1)}>
          <svg {...icon}><path d="m6 2 6 6-6 6" /></svg>
        </button>
      </div>
      <p className="wheel-now">
        <strong>{projects[wheel.current].title}</strong> <span className="label">{position(wheel.current)}</span>
      </p>
      <p role="status" className="sr-only">
        {wheel.announced === null ? '' : `${projects[wheel.announced].title}, ${position(wheel.announced)}`}
      </p>
    </div>
  )
}
