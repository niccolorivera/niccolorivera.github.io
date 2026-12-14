import type { RouteObject } from 'react-router'
import { Layout } from './components/Layout'
import { About } from './pages/About'
import { CaseStudy } from './pages/CaseStudy'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Projects } from './pages/Projects'

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/progetti', element: <Projects /> },
      { path: '/progetti/:slug', element: <CaseStudy /> },
      { path: '/chi-sono', element: <About /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]
