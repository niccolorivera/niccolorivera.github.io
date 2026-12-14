import { useParams } from 'react-router'
import { ProjectStory } from '../components/project/ProjectStory'
import { findProject } from '../content'
import { NotFound } from './NotFound'

export function CaseStudy() {
  const project = findProject(useParams().slug)
  return project ? <ProjectStory key={project.slug} project={project} /> : <NotFound />
}
