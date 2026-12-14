import { useState } from 'react'
import { imageSize, type ProjectImage } from '../content'
import { useI18n } from '../i18n/useI18n'

interface ShotProps {
  image: ProjectImage
  className?: string
  /** Rende l'immagine un link al file a piena dimensione. */
  zoom?: boolean
  eager?: boolean
}

/** Immagine di progetto con spazio riservato e ripiego testuale se non si carica. */
export function Shot({ image, className = '', zoom = false, eager = false }: ShotProps) {
  const [failed, setFailed] = useState(false)
  const { t } = useI18n()

  if (failed) {
    return (
      <div className={`rounded-md border border-border-strong p-4 text-sm ${className}`}>
        <p className="font-medium">{t.imageUnavailable}</p>
        <p>{image.alt}</p>
      </div>
    )
  }

  const picture = (
    <img
      src={image.src}
      alt={image.alt}
      {...imageSize(image.src)}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  )

  if (!zoom) return <div className={className}>{picture}</div>

  return (
    <a href={image.src} className={`block ${className}`}>
      {picture}
      <span className="sr-only">{t.openFullSize}</span>
    </a>
  )
}
