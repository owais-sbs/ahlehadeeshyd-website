import { lazy, Suspense } from 'react'
import { Switch, Route, Redirect, useLocation } from 'wouter'
import { QueryClientProvider } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { queryClient } from './lib/queryClient'
import { RouteSeo } from './lib/seo'
import { Toaster } from '@/components/ui/toaster'
import NotFound from '@/pages/not-found'
import PrivacyPolicy from '@/pages/privacy-policy'
import TermsOfService from '@/pages/terms-of-service'
import Navbar from '@/components/Layout/Navbar'
import Footer from '@/components/Layout/Footer'
import Landing from './components/LandingPage/Landing'
import Applicaiton from './components/ApplicationDesPage/Application'
import Photos from './components/Gallery/Phots'
import ProjectsPage from '@/pages/projects'
import ProjectDetailPage from '@/pages/project-detail'
import FatwaListPage from '@/pages/fatwa-list'
import FatwaDetailPage from '@/pages/fatwa-detail'
import MembershipPage from '@/pages/membership'

// Admin pages load only when someone opens /admin, so visitors don't download them
const AdminLogin = lazy(() => import('@/pages/admin/login'))
const AdminProjects = lazy(() => import('@/pages/admin/projects-list'))
const AdminProjectForm = lazy(() => import('@/pages/admin/project-form'))
const AdminUpdateForm = lazy(() => import('@/pages/admin/update-form'))

function AdminRouter() {
  return (
    <Suspense
      fallback={
        <div className='min-h-screen flex items-center justify-center'>
          <Loader2 className='h-8 w-8 animate-spin text-primary' />
        </div>
      }
    >
      <Switch>
        <Route path='/admin/login' component={AdminLogin} />
        <Route path='/admin/projects' component={AdminProjects} />
        <Route path='/admin/projects/new' component={AdminProjectForm} />
        <Route path='/admin/projects/:id/edit' component={AdminProjectForm} />
        <Route path='/admin/projects/:id/updates/new' component={AdminUpdateForm} />
        <Route path='/admin/projects/:id/updates/:updateId/edit' component={AdminUpdateForm} />
        <Route>
          <Redirect to='/admin/projects' />
        </Route>
      </Switch>
    </Suspense>
  )
}

function Router() {
  return (
    <Switch>
      <Route path='/' component={Landing} />
      <Route path='/application' component={Applicaiton} />
      <Route path='/gallery' component={Photos} />
      <Route path='/projects' component={ProjectsPage} />
      <Route path='/projects/:id' component={ProjectDetailPage} />
      <Route path='/fatwa' component={FatwaListPage} />
      <Route path='/fatwa/:number' component={FatwaDetailPage} />
      <Route path='/membership' component={MembershipPage} />
      <Route path='/privacy-policy' component={PrivacyPolicy} />
      <Route path='/terms-of-service' component={TermsOfService} />
      <Route component={NotFound} />
    </Switch>
  )
}

function App() {
  const [location] = useLocation()
  const isAdmin = location === '/admin' || location.startsWith('/admin/')

  return (
    <QueryClientProvider client={queryClient}>
      {/* RouteSeo must stay before the routers so page-level useSeo() can override it */}
      <RouteSeo />
      {isAdmin ? (
        <AdminRouter />
      ) : (
        <>
          <Navbar />
          <main>
            <Router />
          </main>
          <Footer />
        </>
      )}
      <Toaster />
    </QueryClientProvider>
  )
}

export default App
