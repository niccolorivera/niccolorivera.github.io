import { Link } from 'react-router'
import { Desk } from '../components/home/Desk'
import { ProjectScreen } from '../components/home/ProjectScreen'
import { featuredProjects } from '../content'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function Home() {
  useDocumentTitle()

  return (
    <>
      <Desk projects={featuredProjects} />
      {featuredProjects.length === 0 && <p className="page-frame">Nessun progetto da mostrare.</p>}
      {featuredProjects.map((project) => (
        <ProjectScreen key={project.slug} project={project} />
      ))}
      <div className="wide flex flex-wrap gap-x-12 gap-y-3 py-12">
        <Link to="/progetti" className="big-link">
          Tutti i progetti
        </Link>
        <Link to="/chi-sono" className="big-link">
          Chi sono e competenze
        </Link>
      </div>
    </>
  )
}
