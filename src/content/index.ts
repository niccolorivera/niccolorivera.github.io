import type { Lang } from '../i18n/locale'
import imageSizes from './imageSizes.json'
import projectsEn from './projects.en.json'
import projectsIt from './projects.json'
import siteEn from './site.en.json'
import siteIt from './site.json'
import type uiIt from './ui.it.json'

export type UiText = typeof uiIt

export interface ProjectImage {
  src: string
  alt: string
  caption?: string
}

export interface Project {
  slug: string
  title: string
  summary: string
  context: string
  tags: string[]
  featured: boolean
  order: number
  sections: { heading: string; body: string }[]
  facts?: { label: string; value: string }[]
  images?: ProjectImage[]
  /** Immagini in più nella scheda, con un'introduzione che dice che cosa sono (schermate del prototipo con dati d'esempio, slide dell'esame). */
  gallery?: { heading: string; intro: string; images: ProjectImage[] }
  /** Copie ridotte per le anteprime della home, quando gli originali pesano troppo. */
  previews?: string[]
  /** Coppie problema/soluzione: se presenti, la scheda usa il racconto editoriale. */
  countermeasures?: { heading: string; intro: string; items: { risk: string; fix: string }[] }
  formula?: string
  /** Confronto di valori: prima cella di ogni riga = nome della misura. */
  table?: { caption: string; columns: string[]; rows: string[][] }
  /** Sequenza di passi o principi, composta in grande. */
  steps?: { heading: string; items: string[] }
  /** Parole chiave che fanno da copertina ai progetti senza immagini. */
  words?: string[]
  classes?: { root: string; children: string[]; others: string[] }
  /** Parola grande nell'indice per i progetti senza immagini. */
  motif?: string
  github?: string
  /** Prototipo funzionante online (non il codice, che resta privato). */
  prototype?: { url: string; label: string }
  disclaimer?: string
}

function build(site: typeof siteIt, data: Project[]) {
  const projects = [...data].sort((a, b) => a.order - b.order)
  return {
    site,
    projects,
    featuredProjects: projects.filter((project) => project.featured),
    findProject: (slug: string | undefined) => projects.find((project) => project.slug === slug),
    /** Progetto successivo per `order`; dall'ultimo si torna al primo. */
    nextProject: (current: Project) => projects[(projects.indexOf(current) + 1) % projects.length],
  }
}

/** Contenuti per lingua: stessi slug, stesso ordine, stessa forma (lo controllano tipi e test). */
const CONTENT: Record<Lang, ReturnType<typeof build>> = {
  it: build(siteIt, projectsIt as Project[]),
  en: build(siteEn, projectsEn as Project[]),
}

export const contentFor = (lang: Lang) => CONTENT[lang]

/** Dimensioni reali dei file in public/img, per riservare lo spazio prima del caricamento. */
export function imageSize(src: string): { width: number; height: number } | undefined {
  const size = (imageSizes as Record<string, number[]>)[src]
  return size && { width: size[0], height: size[1] }
}
