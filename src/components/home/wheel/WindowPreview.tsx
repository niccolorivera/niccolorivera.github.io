import { useState } from 'react'
import { imageSize, type Project } from '../../../content'
import { fieldOf } from '../../../content/themes'

const isPortrait = (src: string) => {
  const size = imageSize(src)
  return !!size && size.height > size.width
}

/** Schermate: una in orizzontale, oppure fino a tre in verticale affiancate. */
function Pictures({ project, onError }: { project: Project; onError: () => void }) {
  const images = project.images ?? []
  const portrait = isPortrait(images[0].src)
  const sources = portrait ? (project.previews ?? images.map((image) => image.src)).slice(0, 3) : [images[0].src]

  return (
    <span className={portrait ? `preview-trio ${fieldOf(project.slug)}` : 'preview-shot'}>
      {sources.map((src) => (
        <img key={src} src={src} alt="" decoding="async" onError={onError} />
      ))}
    </span>
  )
}

/** Senza immagini: il contenuto del progetto, composto come nella sua scheda. */
function Typography({ project }: { project: Project }) {
  const { formula, table, words, classes, title } = project
  const field = fieldOf(project.slug)

  if (formula) return <span className={`preview-text preview-formula ${field}`}>{formula}</span>

  if (table)
    return (
      <span className={`preview-text preview-table ${field}`}>
        <span className="preview-row label">
          <span />
          {table.columns.map((column) => <span key={column}>{column}</span>)}
        </span>
        {table.rows.map(([measure, ...values]) => (
          <span key={measure} className="preview-row">
            <span className="label">{measure}</span>
            {values.map((value, index) => <strong key={index}>{value}</strong>)}
          </span>
        ))}
      </span>
    )

  if (words)
    return (
      <span className={`preview-text preview-words ${field}`}>
        {words.map((word) => <span key={word}>{word}</span>)}
      </span>
    )

  if (classes)
    return (
      <span className={`preview-text preview-tree ${field}`}>
        <span className="preview-root">{classes.root}</span>
        <span className="preview-branches">
          {classes.children.map((name) => <span key={name}>{name}</span>)}
        </span>
      </span>
    )

  return <span className={`preview-text preview-formula ${field}`}>{title}</span>
}

/** Contenuto di una finestra. È decorativo: il nome del progetto è nel link. */
export function WindowPreview({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false)

  return (
    <span className="preview" aria-hidden="true">
      {project.images?.length && !failed ? (
        <Pictures project={project} onError={() => setFailed(true)} />
      ) : (
        <Typography project={failed ? ({ title: project.title, slug: project.slug } as Project) : project} />
      )}
    </span>
  )
}
