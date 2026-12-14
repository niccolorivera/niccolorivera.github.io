import { useEffect } from 'react'
import { site } from '../content'

export function useDocumentTitle(pageTitle?: string) {
  useEffect(() => {
    const name = site.hero.title
    document.title = pageTitle ? `${pageTitle} — ${name}` : name
  }, [pageTitle])
}
