import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import type { Project } from '../../../content'
import { WindowPreview } from './WindowPreview'

type Props = Omit<ComponentProps<typeof Link>, 'to' | 'children'> & { project: Project; to: string }

/** Finestra di un progetto: barra col titolo e anteprima, tutta cliccabile. */
export function ProjectWindow({ project, to, className = '', ...link }: Props) {
  return (
    <Link to={to} className={`win ${className}`} draggable={false} {...link}>
      <span className="win-bar">
        <span>{project.title}</span>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 11 11 3M4 3h7v7" />
        </svg>
      </span>
      <WindowPreview project={project} />
    </Link>
  )
}
