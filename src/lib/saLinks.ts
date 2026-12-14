import { isSaIndexable } from '@/data/saUniqueContent'

/** Canonical local page: /sa/{city}/{service}. Never emit region/city duplicates. */
export function saCanonicalPath(citySlug: string, serviceSlug: string): string {
  return `/sa/${citySlug}/${serviceSlug}`
}

/** Link to indexed /sa page when editorial unique, else to the service guide. */
export function localServiceHref(
  _regionSlug: string,
  citySlug: string,
  serviceSlug: string,
): string {
  if (isSaIndexable(_regionSlug, citySlug, serviceSlug)) {
    return saCanonicalPath(citySlug, serviceSlug)
  }
  return `/services/${serviceSlug}`
}
