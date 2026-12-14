import { useLocation } from 'react-router'
import { contentFor, type UiText } from '../content'
import en from '../content/ui.en.json'
import it from '../content/ui.it.json'
import { langOf, localePath, type Lang } from './locale'

/** `UiText` è il dizionario italiano: una chiave mancante in inglese non compila. */
export const UI: Record<Lang, UiText> = { it, en }

/** Lingua della pagina corrente (dall'indirizzo), con testi, contenuti e percorsi di quella lingua. */
export function useI18n() {
  const lang = langOf(useLocation().pathname)
  return { lang, t: UI[lang], ...contentFor(lang), to: (path: string) => localePath(lang, path) }
}
