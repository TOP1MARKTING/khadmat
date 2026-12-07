import { isSaIndexable } from '@/data/saUniqueContent'

/** Link to indexed /sa page when editorial unique, else to the service guide. */
export function localServiceHref(
  regionSlug: string,
  citySlug: string,
  serviceSlug: string,
): string {
  if (isSaIndexable(regionSlug, citySlug, serviceSlug)) {
    return `/sa/${regionSlug}/${citySlug}/${serviceSlug}`
  }
  return `/services/${serviceSlug}`
}
