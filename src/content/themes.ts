/** Campo colore di ogni progetto: unica fonte per home, indice, scheda e testata. */
const FIELDS: Record<string, string> = {
  unimarket: 'field-garnet',
  'smart-document-ai': 'field-white',
  sidequest: 'field-sidequest',
  'agenda-smart': 'field-yellow',
  'campagna-beauty': 'field-bordeaux',
  'bi-automotive': 'field-sky',
  'webapp-php': 'field-lilac',
  'java-bike-rental': 'field-lime',
}

export const fieldOf = (slug: string) => `field ${FIELDS[slug] ?? 'field-white'}`
