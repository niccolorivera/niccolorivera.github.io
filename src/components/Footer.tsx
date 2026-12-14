import { site } from '../content'
import { CONTACTS_ID } from './contacts'
import { CvLink } from './CvLink'
import { ExternalLink } from './ExternalLink'

export function Footer() {
  const { email, github } = site.contacts
  const githubUser = github.replace(/\/+$/, '').split('/').pop()

  return (
    <footer id={CONTACTS_ID} tabIndex={-1} className="field field-ink py-section">
      <div className="wide flex flex-col items-start gap-6">
        <h2 className="mega">Contatti</h2>
        <a href={`mailto:${email}`} className="text-link inline-flex min-h-target items-center text-mail font-bold">
          {email}
        </a>
        <ExternalLink href={github}>GitHub: {githubUser}</ExternalLink>
        <CvLink />
        <p className="label mt-12">{site.hero.title}, Torino</p>
      </div>
    </footer>
  )
}
