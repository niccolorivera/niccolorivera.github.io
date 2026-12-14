import { site } from '../content'

export function CvLink() {
  return (
    <a href={site.contacts.cv} download className="text-link inline-flex min-h-target items-center font-bold">
      Scarica il CV (PDF)
    </a>
  )
}
