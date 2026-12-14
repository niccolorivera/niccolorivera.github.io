import type { ReactNode } from 'react'
import { useI18n } from '../i18n/useI18n'

/** Link a un altro sito, nella stessa scheda, con freccia e avviso per screen reader. */
export function ExternalLink({ href, hrefLang, children }: { href: string; hrefLang?: string; children: ReactNode }) {
  const { t } = useI18n()

  return (
    <a href={href} hrefLang={hrefLang} className="text-link inline-flex min-h-target items-center gap-1">
      <span>{children}</span>
      <span aria-hidden="true">↗</span>
      <span className="sr-only">{t.externalSite}</span>
    </a>
  )
}
