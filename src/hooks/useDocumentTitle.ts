import { useEffect } from 'react'
import { useI18n } from '../i18n/useI18n'

export function useDocumentTitle(pageTitle?: string) {
  const name = useI18n().site.hero.title

  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} — ${name}` : name
  }, [pageTitle, name])
}
