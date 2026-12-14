import { Navigate, useParams } from 'react-router-dom'
import { getCity } from '@/data/cities'
import { getService } from '@/data/services'
import { isSaIndexable } from '@/data/saUniqueContent'
import { saCanonicalPath } from '@/lib/saLinks'
import { NotFoundPage } from './NotFoundPage'

/** Client fallback for legacy /sa/:region/:city/:service. Edge middleware issues the HTTP 301. */
export function SaLegacyRedirect() {
  const { citySlug, serviceSlug } = useParams()
  const city = getCity(citySlug || '')
  const service = getService(serviceSlug || '')

  if (city && service && isSaIndexable(city.regionSlug, city.slug, service.slug)) {
    return <Navigate to={saCanonicalPath(city.slug, service.slug)} replace />
  }
  if (city && service) {
    return <Navigate to={`/services/${service.slug}`} replace />
  }
  return <NotFoundPage />
}
