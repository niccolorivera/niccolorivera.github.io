import imageSizes from './imageSizes.json'
import projectsData from './projects.json'
import siteData from './site.json'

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
  disclaimer?: string
}

export const site = siteData

export const projects: Project[] = [...(projectsData as Project[])].sort((a, b) => a.order - b.order)

export const featuredProjects = projects.filter((project) => project.featured)

export function findProject(slug: string | undefined) {
  return projects.find((project) => project.slug === slug)
}

/** Progetto successivo per `order`; dall'ultimo si torna al primo. */
export function nextProject(current: Project) {
  return projects[(projects.indexOf(current) + 1) % projects.length]
}

/** Dimensioni reali dei file in public/img, per riservare lo spazio prima del caricamento. */
export function imageSize(src: string): { width: number; height: number } | undefined {
  const size = (imageSizes as Record<string, number[]>)[src]
  return size && { width: size[0], height: size[1] }
}
