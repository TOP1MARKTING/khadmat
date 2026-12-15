import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LanguageProvider } from '@/context/LanguageContext'
import { AdminAuthProvider } from '@/context/AdminAuthContext'
import { SiteSettingsProvider } from '@/context/SiteSettingsContext'
import { CmsProvider } from '@/context/CmsContext'
import { Layout } from '@/components/layout/Layout'
import { AnalyticsTracker } from '@/components/seo/AnalyticsTracker'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { RequireAdmin } from '@/components/admin/RequireAdmin'
const HomePage = lazy(() =>
  import('@/pages/HomePage').then((m) => ({ default: m.HomePage })),
)
const ServicesPage = lazy(() =>
  import('@/pages/ServicesPage').then((m) => ({ default: m.ServicesPage })),
)
const ServiceDetailPage = lazy(() =>
  import('@/pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })),
)
const ServiceLocationPage = lazy(() =>
  import('@/pages/ServiceLocationPage').then((m) => ({ default: m.ServiceLocationPage })),
)
const SaLegacyRedirect = lazy(() =>
  import('@/pages/SaLegacyRedirect').then((m) => ({ default: m.SaLegacyRedirect })),
)
const CityPage = lazy(() =>
  import('@/pages/CityPage').then((m) => ({ default: m.CityPage })),
)
const LocationsPage = lazy(() =>
  import('@/pages/LocationsPage').then((m) => ({ default: m.LocationsPage })),
)
const AboutPage = lazy(() =>
  import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })),
)
const ContactPage = lazy(() =>
  import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage })),
)
const BlogPage = lazy(() =>
  import('@/pages/BlogPage').then((m) => ({ default: m.BlogPage })),
)
const BlogArticlePage = lazy(() =>
  import('@/pages/BlogArticlePage').then((m) => ({ default: m.BlogArticlePage })),
)
const PrivacyPage = lazy(() =>
  import('@/pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
)
const TermsPage = lazy(() =>
  import('@/pages/TermsPage').then((m) => ({ default: m.TermsPage })),
)
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)
const AdminLoginPage = lazy(() =>
  import('@/pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
)
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  })),
)
const AdminServicesPage = lazy(() =>
  import('@/pages/admin/AdminServicesPage').then((m) => ({
    default: m.AdminServicesPage,
  })),
)
const AdminServiceEditPage = lazy(() =>
  import('@/pages/admin/AdminServiceEditPage').then((m) => ({
    default: m.AdminServiceEditPage,
  })),
)
const AdminBlogPage = lazy(() =>
  import('@/pages/admin/AdminBlogPage').then((m) => ({ default: m.AdminBlogPage })),
)
const AdminBlogEditPage = lazy(() =>
  import('@/pages/admin/AdminBlogEditPage').then((m) => ({
    default: m.AdminBlogEditPage,
  })),
)
const AdminMediaPage = lazy(() =>
  import('@/pages/admin/AdminMediaPage').then((m) => ({ default: m.AdminMediaPage })),
)
const AdminPagesPage = lazy(() =>
  import('@/pages/admin/AdminPagesPage').then((m) => ({ default: m.AdminPagesPage })),
)
const AdminPageEditPage = lazy(() =>
  import('@/pages/admin/AdminPageEditPage').then((m) => ({
    default: m.AdminPageEditPage,
  })),
)
const AdminPreviewPage = lazy(() =>
  import('@/pages/admin/AdminPreviewPage').then((m) => ({
    default: m.AdminPreviewPage,
  })),
)

function RouteFallback() {
  return (
    <div className="container-page py-16 text-center text-sm text-muted" aria-hidden>
      …
    </div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <AnalyticsTracker />
        <SiteSettingsProvider>
          <CmsProvider>
            <AdminAuthProvider>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route
                    path="/admin"
                    element={
                      <RequireAdmin>
                        <AdminLayout />
                      </RequireAdmin>
                    }
                  >
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="services" element={<AdminServicesPage />} />
                    <Route path="settings" element={<Navigate to="/admin" replace />} />
                    <Route path="services/:serviceId" element={<AdminServiceEditPage />} />
                    <Route path="blog" element={<AdminBlogPage />} />
                    <Route path="blog/:articleId" element={<AdminBlogEditPage />} />
                    <Route path="media" element={<AdminMediaPage />} />
                    <Route path="pages" element={<AdminPagesPage />} />
                    <Route path="pages/:pageId" element={<AdminPageEditPage />} />
                    <Route
                      path="preview/service/:id"
                      element={<AdminPreviewPage kind="service" />}
                    />
                    <Route
                      path="preview/article/:id"
                      element={<AdminPreviewPage kind="article" />}
                    />
                  </Route>

                  <Route element={<Layout />}>
                    <Route index element={<HomePage />} />
                    <Route path="services" element={<ServicesPage />} />
                    <Route path="services/:serviceSlug" element={<ServiceDetailPage />} />
                    <Route
                      path="sa/:regionSlug/:citySlug/:serviceSlug"
                      element={<SaLegacyRedirect />}
                    />
                    <Route
                      path="sa/:citySlug/:serviceSlug"
                      element={<ServiceLocationPage />}
                    />
                    <Route path="locations" element={<LocationsPage />} />
                    <Route path="locations/:citySlug" element={<CityPage />} />
                    <Route path="blog" element={<BlogPage />} />
                    <Route path="blog/:articleSlug" element={<BlogArticlePage />} />
                    <Route path="about" element={<AboutPage />} />
                    <Route path="contact" element={<ContactPage />} />
                    <Route path="privacy" element={<PrivacyPage />} />
                    <Route path="terms" element={<TermsPage />} />
                    <Route path="home" element={<Navigate to="/" replace />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </AdminAuthProvider>
          </CmsProvider>
        </SiteSettingsProvider>
      </BrowserRouter>
    </LanguageProvider>
  )
}
