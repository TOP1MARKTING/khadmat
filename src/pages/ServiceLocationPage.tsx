import { Link, useParams } from 'react-router-dom'
import { useLanguage } from '@/context/LanguageContext'
import { useCms } from '@/context/CmsContext'
import { usePageMeta } from '@/hooks/usePageMeta'
import { getCity, cities } from '@/data/cities'
import { getCategory } from '@/data/services'
import { getSaUniqueContent, isSaIndexable } from '@/data/saUniqueContent'
import { localServiceHref, saCanonicalPath } from '@/lib/saLinks'
import { JsonLd } from '@/components/seo/JsonLd'
import { absoluteUrl } from '@/lib/siteConfig'
import { Badge } from '@/components/ui/Badge'
import { ContactForm } from '@/components/forms/ContactForm'
import { RelatedArticles } from '@/components/blog/RelatedArticles'
import { ServiceHeroPicture } from '@/components/services/ServiceHeroPicture'
import { NotFoundPage } from './NotFoundPage'
import { PageBody } from '@/components/pages/PageBody'
import { getSaPage } from '@/lib/pageRecords'

function locationIntro(
  serviceName: string,
  cityName: string,
  regionName: string,
  isAr: boolean,
) {
  if (isAr) {
    return `دليل معرفي عن ${serviceName} في ${cityName} ضمن ${regionName}. الصفحة تشرح نطاق المهنة والسياق المحلي لتساعدك تفهم الشغل قبل التنفيذ.`
  }
  return `A knowledge guide about ${serviceName} in ${cityName}, ${regionName}. This page explains the trade scope and local context so you understand the work before you start.`
}

export function ServiceLocationPage() {
  const { citySlug, serviceSlug } = useParams()
  const { t, lang, isAr } = useLanguage()
  const { publishedArticles, publishedServices, getServiceBySlug } = useCms()
  const city = getCity(citySlug || '')
  const service = getServiceBySlug(serviceSlug || '')
  const category = service ? getCategory(service.categorySlug) : undefined
  const related = service
    ? publishedServices()
        .filter((item) => item.slug !== service.slug && item.categorySlug === service.categorySlug)
        .slice(0, 3)
    : []
  const unique =
    city && serviceSlug
      ? getSaUniqueContent(city.regionSlug, city.slug, serviceSlug)
      : undefined
  const page =
    city && serviceSlug ? getSaPage(city.slug, serviceSlug) : undefined

  const articles =
    service && city
      ? publishedArticles()
          .filter(
            (a) =>
              a.serviceSlug === service.slug &&
              (!a.citySlug || a.citySlug === city.slug),
          )
          .slice(0, 4)
      : []

  const valid = Boolean(city && service)
  const indexable =
    Boolean(valid && city && serviceSlug) &&
    isSaIndexable(city!.regionSlug, city!.slug, serviceSlug!)

  usePageMeta({
    titleAr:
      valid && city && service
        ? page?.metaTitle || `دليل ${service.nameAr} في ${city.nameAr} | ساعدني`
        : 'صفحة غير موجودة | ساعدني',
    titleEn:
      valid && city && service
        ? page?.metaTitleEn || `${service.nameEn} guide in ${city.nameEn} | Saedni`
        : 'Page not found | Saedni',
    descriptionAr:
      valid && city && service
        ? String(page?.metaDescription || '').trim() ||
          (unique?.introAr || '').slice(0, 155) ||
          `دليل ${service.nameAr} في ${city.nameAr}، ${city.regionAr}. تعرّف على نطاق المهنة والسياق المحلي قبل التنفيذ.`
        : '',
    descriptionEn:
      valid && city && service
        ? page?.metaDescriptionEn ||
          (unique?.introEn || '').slice(0, 155) ||
          `${service.nameEn} guide in ${city.nameEn}, ${city.regionEn}. Learn the trade scope and local context before work starts.`
        : '',
    canonicalPath:
      indexable && city && service
        ? saCanonicalPath(city.slug, service.slug)
        : undefined,
    image: page?.image || service?.image,
    robots: indexable ? 'index,follow' : 'noindex,follow',
  })

  if (!valid || !city || !service) return <NotFoundPage />

  const serviceName = lang === 'ar' ? service.nameAr : service.nameEn
  const cityName = lang === 'ar' ? city.nameAr : city.nameEn
  const regionName = lang === 'ar' ? city.regionAr : city.regionEn
  const lead = unique
    ? lang === 'ar'
      ? page?.body || unique.introAr
      : unique.introEn
    : locationIntro(serviceName, cityName, regionName, isAr)
  const points = unique
    ? lang === 'ar'
      ? unique.pointsAr
      : unique.pointsEn
    : []

  return (
    <div>
      {indexable ? (
        <>
          <JsonLd
            id="organization-sa"
            data={{
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'ساعدني',
              url: absoluteUrl('/'),
              logo: absoluteUrl('/logo.png'),
            }}
          />
          <JsonLd
            id={`breadcrumb-sa-${city.slug}-${service.slug}`}
            data={{
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: absoluteUrl('/') },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: city.nameAr,
                  item: absoluteUrl(`/locations/${city.slug}`),
                },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: `${service.nameAr} في ${city.nameAr}`,
                  item: absoluteUrl(saCanonicalPath(city.slug, service.slug)),
                },
              ],
            }}
          />
        </>
      ) : null}
      <section className="border-b border-line bg-surface">
        <div className="container-page py-10 sm:py-12">
          <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-end">
            <div>
              {category && (
                <p className="eyebrow mb-3">
                  {lang === 'ar' ? category.nameAr : category.nameEn}
                </p>
              )}
              <h1 className="heading-display">
                {t(
                  page?.title || `دليل ${service.nameAr} في ${city.nameAr}`,
                  page?.titleEn || `${service.nameEn} guide in ${city.nameEn}`,
                )}
              </h1>
              {lang === 'ar' && page?.body ? (
                <PageBody html={page.body} className="body-lead mt-4 space-y-3" />
              ) : (
                <p className="body-lead mt-4">{lead}</p>
              )}
            </div>
            <div className="overflow-hidden rounded-md border border-line">
              <ServiceHeroPicture
                src={page?.image || service.image}
                alt={t(
                  `${service.nameAr} في ${city.nameAr}`,
                  `${service.nameEn} in ${city.nameEn}`,
                )}
                width={960}
                height={660}
                fetchPriority="high"
                className="aspect-[16/11] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="container-page section-pad">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_0.9fr]">
          <div className="space-y-12">
            {points.length > 0 && (
              <section>
                <h2 className="heading-section">
                  {t(
                    `ما يهم في ${city.nameAr} قبل التنفيذ`,
                    `What matters in ${city.nameEn} before you start`,
                  )}
                </h2>
                <ul className="mt-4 list-disc space-y-2 pe-5 text-sm leading-relaxed text-muted sm:text-base">
                  {points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <h2 className="heading-section">
                {t(`لماذا صفحة ${city.nameAr}؟`, `Why a ${city.nameEn} page?`)}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                {lang === 'ar' ? city.descriptionAr : city.descriptionEn}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                {lang === 'ar' ? service.introAr : service.introEn}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                {t(
                  'للدليل العام الكامل دون تخصيص مدينة، راجع صفحة المهنة، ولصفحة المدينة بكل المهن راجع دليل المدينة.',
                  'For the full trade guide without a city focus, open the service page; for all trades in this city, open the city guide.',
                )}{' '}
                <Link className="text-brand hover:underline" to={`/services/${service.slug}`}>
                  {t(`دليل ${service.nameAr}`, `${service.nameEn} guide`)}
                </Link>
                {' · '}
                <Link className="text-brand hover:underline" to={`/locations/${city.slug}`}>
                  {t(`خدمات في ${city.nameAr}`, `Services in ${city.nameEn}`)}
                </Link>
              </p>
            </section>

            <section>
              <h2 className="heading-section">{t('أنواع الخدمة', 'Service types')}</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {(lang === 'ar' ? service.typesAr : service.typesEn).map((type) => (
                  <div key={type} className="rounded-md border border-line px-4 py-3 text-sm">
                    {type}
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="heading-section">{t('نطاق التغطية', 'Coverage areas')}</h2>
              <p className="mt-3 text-sm text-muted">
                {t(
                  `التركيز الأساسي داخل ${city.nameAr}، مع ربط مفيد لمدن قريبة في ${city.regionAr}.`,
                  `Primary focus inside ${city.nameEn}, with useful links to nearby cities in ${city.regionEn}.`,
                )}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone="brand">{cityName}</Badge>
                {cities
                  .filter((c) => c.regionSlug === city.regionSlug && c.slug !== city.slug)
                  .slice(0, 4)
                  .map((c) => (
                    <Link
                      key={c.slug}
                      to={localServiceHref(c.regionSlug, c.slug, service.slug)}
                    >
                      <Badge tone="neutral">{lang === 'ar' ? c.nameAr : c.nameEn}</Badge>
                    </Link>
                  ))}
              </div>
            </section>

            <section>
              <h2 className="heading-section">{t('أسئلة شائعة', 'FAQ')}</h2>
              <div className="mt-5 divide-y divide-line rounded-md border border-line">
                {(lang === 'ar' ? service.faqAr : service.faqEn).map((item) => (
                  <details key={item.q} className="px-5 py-4">
                    <summary className="cursor-pointer font-medium">{item.q}</summary>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{item.a}</p>
                  </details>
                ))}
                <details className="px-5 py-4">
                  <summary className="cursor-pointer font-medium">
                    {t(
                      `هل الصفحة خاصة بـ ${city.nameAr} فقط؟`,
                      `Is this page specific to ${city.nameEn}?`,
                    )}
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {t(
                      'نعم. كل صفحة مدينة لها صياغة ونطاق مستقل لتبقى مفيدة للبحث المحلي.',
                      'Yes. Each city page has its own framing and scope to stay useful for local search.',
                    )}
                  </p>
                </details>
              </div>
            </section>

            <section>
              <h2 className="heading-section">{t('خدمات ذات صلة', 'Related services')}</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    to={localServiceHref(city.regionSlug, city.slug, item.slug)}
                    className="rounded-md border border-line p-4 text-sm hover:border-brand/30"
                  >
                    <span className="font-medium text-ink">
                      {lang === 'ar' ? item.nameAr : item.nameEn}
                    </span>
                    <span className="mt-1 block text-muted">{cityName}</span>
                  </Link>
                ))}
              </div>
            </section>

            <section>
              <h2 className="heading-section">{t('مدن ذات صلة', 'Related cities')}</h2>
              <div className="mt-5 flex flex-wrap gap-3">
                {cities
                  .filter((c) => c.slug !== city.slug)
                  .slice(0, 5)
                  .map((c) => (
                    <Link
                      key={c.slug}
                      to={`/locations/${c.slug}`}
                      className="rounded-md border border-line px-3 py-2 text-sm hover:border-brand/30"
                    >
                      {t(`خدمات في ${c.nameAr}`, `Services in ${c.nameEn}`)}
                    </Link>
                  ))}
              </div>
            </section>

            <RelatedArticles
              articles={articles}
              serviceSlug={service.slug}
              titleAr={`مقالات ${service.nameAr}${articles.some((a) => a.citySlug === city.slug) ? ` و${city.nameAr}` : ''}`}
              titleEn={`${service.nameEn} articles${articles.some((a) => a.citySlug === city.slug) ? ` & ${city.nameEn}` : ''}`}
            />
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-md border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
              <Badge tone="sand">{t('مرجع معرفي', 'Knowledge guide')}</Badge>
              <h2 className="mt-3 text-lg font-semibold">
                {t('سؤال عن هذا الدليل؟', 'Question about this guide?')}
              </h2>
              <p className="mt-2 text-sm text-muted">
                {t(
                  'تواصل مع منصة ساعدني بخصوص المحتوى أو استفسار عام — مش دليل حجوزات لمقدمي خدمات.',
                  'Contact the Saedni platform about the content or a general question — this is not a booking directory for providers.',
                )}
              </p>
              <div className="mt-4">
                <ContactForm
                  intent="general"
                  defaultCity={cityName}
                  defaultService={serviceName}
                />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
