import { Switch, Route } from 'wouter'
import { QueryClientProvider } from '@tanstack/react-query'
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
import AdminLoginPage from '@/pages/admin-login'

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
      <Route path='/privacy-policy' component={PrivacyPolicy} />
      <Route path='/terms-of-service' component={TermsOfService} />
      <Route component={NotFound} />
    </Switch>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* RouteSeo must stay before the routers so page-level useSeo() can override it */}
      <RouteSeo />
      <Switch>
        <Route path='/admin' component={AdminLoginPage} />
        <Route path='/admin/login' component={AdminLoginPage} />
        <Route>
          <div className='flex min-h-dvh flex-col'>
            <Navbar />
            <main className='min-w-0 flex-1'>
              <Router />
            </main>
            <Footer />
          </div>
        </Route>
      </Switch>
      <Toaster />
    </QueryClientProvider>
  )
}

export default App
