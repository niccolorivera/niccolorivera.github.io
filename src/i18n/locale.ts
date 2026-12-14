/** Italiano sugli indirizzi senza prefisso, inglese sotto /en. */
export type Lang = 'it' | 'en'

const PREFIX = /^\/en(?=\/|$)/i

export const langOf = (pathname: string): Lang => (PREFIX.test(pathname) ? 'en' : 'it')

/** Il percorso senza lingua, come negli indirizzi italiani. */
export const basePath = (pathname: string) => pathname.replace(PREFIX, '').replace(/\/+$/, '') || '/'

/** Indirizzo di un percorso (scritto all'italiana) nella lingua richiesta. */
export const localePath = (lang: Lang, path: string) => (lang === 'it' ? path : `/en${path === '/' ? '' : path}`)

/** Sostituisce i segnaposto {nome} di un testo. */
export const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match)
