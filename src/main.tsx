import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import Layout from './components/Layout'
import Home from './pages/Home'
import Services from './pages/Services'
import Projects, { ProjectDetail } from './pages/Projects'
import Properties from './pages/Properties'
import About from './pages/About'
import Contact from './pages/Contact'
import Quote from './pages/Quote'
import AdminLayout, { AdminLogin, isAuthed } from './pages/admin/AdminLayout'
import { AdminProjects, AdminProperties, AdminSettings, Dashboard, Requests } from './pages/admin/AdminPages'

function Guard({ children }: { children: React.ReactNode }) {
  return isAuthed() ? <>{children}</> : <Navigate to="/admin" replace />
}

// HashRouter keeps deep links working on GitHub Pages without server rewrites.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="services" element={<Services />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:slug" element={<ProjectDetail />} />
          <Route path="properties" element={<Properties />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="quote" element={<Quote />} />
        </Route>
        <Route path="admin" element={<AdminLogin />} />
        <Route path="admin" element={<Guard><AdminLayout /></Guard>}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="requests" element={<Requests />} />
          <Route path="projects" element={<AdminProjects />} />
          <Route path="properties" element={<AdminProperties />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  </StrictMode>,
)
