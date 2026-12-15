import { Link, useParams } from 'react-router-dom'
import { useLanguage } from '@/context/LanguageContext'
import { useCms } from '@/context/CmsContext'
import { usePageMeta } from '@/hooks/usePageMeta'
import { getCity, cities } from '@/data/cities'
import { categories } from '@/data/services'
import { localServiceHref } from '@/lib/saLinks'
import { JsonLd } from '@/components/seo/JsonLd'
import { absoluteUrl } from '@/lib/siteConfig'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { NotFoundPage } from './NotFoundPage'
import { ResponsivePicture } from '@/components/media/ResponsivePicture'
import { PageBody } from '@/components/pages/PageBody'
import { getCityPage } from '@/lib/pageRecords'

export function CityPage() {
  const { citySlug } = useParams()
  const { t, lang } = useLanguage()
  const { publishedArticles, publishedServices } = useCms()
  const city = getCity(citySlug || '')
  const page = city ? getCityPage(city.slug) : undefined
  const services = publishedServices()
  const popular = services.filter((service) => service.popular)
  const cityArticles = city
    ? publishedArticles()
        .filter((a) => !a.citySlug || a.citySlug === city.slug)
        .slice(0, 4)
    : []

  usePageMeta({
    titleAr: city
      ? String(page?.metaTitle || '').trim() || `خدمات ${city.nameAr}: أدلة المهن المحلية | ساعدني`
      : 'مدينة غير موجودة | ساعدني',
    titleEn: city
      ? page?.metaTitleEn || `Services in ${city.nameEn}: local trade guides | Saedni`
      : 'City not found | Saedni',
    descriptionAr: city
      ? String(page?.metaDescription || '').trim() || (city.descriptionAr || '').slice(0, 155)
      : '',
    descriptionEn: city
      ? page?.metaDescriptionEn || (city.descriptionEn || '').slice(0, 155)
      : '',
    canonicalPath: city ? `/locations/${city.slug}` : undefined,
    image: page?.image || city?.image,
  })

  if (!city) return <NotFoundPage />

  const body = lang === 'ar' ? page?.body || city.bodyAr : city.bodyEn

  return (
    <div>
      <JsonLd
        id={`org-city-${city.slug}`}
        data={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'ساعدني',
          url: absoluteUrl('/'),
          logo: absoluteUrl('/logo.png'),
        }}
      />
      <section className="relative overflow-hidden border-b border-line">
        <ResponsivePicture
          src={page?.image || city.image}
          alt={lang === 'ar' ? city.nameAr : city.nameEn}
          width={1400}
          height={900}
          fetchPriority="high"
          loading="eager"
          className="absolute inset-0 size-full object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-ink/70" />
        <div className="container-page relative py-16 text-white sm:py-20">
          <p className="eyebrow mb-3 !text-sand">
            {lang === 'ar' ? city.regionAr : city.regionEn}
          </p>
          <h1 className="heading-display !text-white">
            {t(page?.title || `خدمات ${city.nameAr}`, page?.titleEn || `Services in ${city.nameEn}`)}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            {lang === 'ar' ? city.descriptionAr : city.descriptionEn}
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75">
            {t(
              `استخدم هذه الصفحة لاختيار فئة المهنة ثم افتح الدليل المحلي في ${city.nameAr} إن وُجد، أو انتقل إلى دليل المهنة العام والمقالات المرتبطة.`,
              `Use this page to pick a trade category and open the local guide in ${city.nameEn} when available, or jump to the general trade guide and related articles.`,
            )}
          </p>
        </div>
      </section>

      <div className="container-page section-pad space-y-14">
        {body ? (
          <section className="max-w-3xl">
            <SectionHeading
              title={t(`دليل محلي لـ ${city.nameAr}`, `Local guide for ${city.nameEn}`)}
            />
            <PageBody
              html={body || ''}
              className="mt-6 space-y-4 text-sm leading-relaxed text-muted sm:text-base"
            />
          </section>
        ) : null}

        <section>
          <SectionHeading
            title={t('فئات الخدمات في المدينة', 'Service categories in this city')}
            description={t(
              'انتقل إلى الصفحات المحلية المرتبطة بهذه المدينة، مع إمكانية العودة لدليل المهنة الكامل من صفحة الخدمات.',
              'Open local pages linked to this city, or return to the full trade guide from the services directory.',
            )}
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const catServices = services.filter((s) => s.categorySlug === cat.slug).slice(0, 3)
              return (
                <div key={cat.slug} className="rounded-md border border-line bg-surface p-5">
                  <h2 className="text-lg font-semibold">
                    {lang === 'ar' ? cat.nameAr : cat.nameEn}
                  </h2>
                  <p className="mt-2 text-sm text-muted">
                    {lang === 'ar' ? cat.descriptionAr : cat.descriptionEn}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {catServices.map((s) => (
                      <li key={s.slug}>
                        <Link
                          to={localServiceHref(city.regionSlug, city.slug, s.slug)}
                          className="text-sm text-brand hover:underline"
                        >
                          {lang === 'ar' ? s.nameAr : s.nameEn}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </section>

        <section>
          <SectionHeading title={t('صفحات محلية مختارة', 'Selected local pages')} />
          <div className="mt-6 divide-y divide-line rounded-md border border-line">
            {popular.map((service) => (
              <Link
                key={service.slug}
                to={localServiceHref(city.regionSlug, city.slug, service.slug)}
                className="flex items-center justify-between gap-4 px-4 py-4 hover:bg-cream sm:px-5"
              >
                <div>
                  <h3 className="font-medium text-ink">
                    {t(
                      `${service.nameAr} في ${city.nameAr}`,
                      `${service.nameEn} in ${city.nameEn}`,
                    )}
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    {lang === 'ar' ? service.shortAr : service.shortEn}
                  </p>
                </div>
                <span className="shrink-0 text-sm text-brand">{t('فتح', 'Open')}</span>
              </Link>
            ))}
          </div>
        </section>

        {cityArticles.length > 0 ? (
          <section>
            <SectionHeading
              title={t('مقالات ذات صلة', 'Related articles')}
              description={t(
                'مقالات من المدونة تساعد على فهم التنفيذ قبل فتح صفحة المهنة المحلية.',
                'Blog articles that clarify execution before you open a local trade page.',
              )}
            />
            <ul className="mt-6 divide-y divide-line rounded-md border border-line">
              {cityArticles.map((article) => (
                <li key={article.id || article.slug}>
                  <Link
                    to={`/blog/${article.slug}`}
                    className="flex items-center justify-between gap-4 px-4 py-4 hover:bg-cream sm:px-5"
                  >
                    <div>
                      <h3 className="font-medium text-ink">{article.titleAr}</h3>
                      <p className="mt-1 text-sm text-muted">{article.excerptAr}</p>
                    </div>
                    <span className="shrink-0 text-sm text-brand">{t('اقرأ', 'Read')}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm">
              <Link className="text-brand hover:underline" to="/blog">
                {t('كل مقالات المدونة', 'All blog articles')}
              </Link>
              {' · '}
              <Link className="text-brand hover:underline" to="/services">
                {t('دليل المهن', 'Trade guides')}
              </Link>
            </p>
          </section>
        ) : (
          <section className="rounded-md border border-line bg-surface px-5 py-4 text-sm text-muted">
            {t(
              'لمزيد من الشرح العملي، تصفّح المدونة ودليل المهن ثم عد إلى الصفحات المحلية لهذه المدينة.',
              'For more practical detail, browse the blog and trade guides, then return to this city’s local pages.',
            )}{' '}
            <Link className="text-brand hover:underline" to="/blog">
              {t('المدونة', 'Blog')}
            </Link>
            {' · '}
            <Link className="text-brand hover:underline" to="/services">
              {t('الخدمات', 'Services')}
            </Link>
          </section>
        )}

        <section>
          <SectionHeading title={t('مدن أخرى', 'Other cities')} />
          <div className="mt-6 flex flex-wrap gap-3">
            {cities
              .filter((c) => c.slug !== city.slug)
              .map((c) => (
                <Link
                  key={c.slug}
                  to={`/locations/${c.slug}`}
                  className="rounded-md border border-line px-3 py-2 text-sm hover:border-brand/30"
                >
                  {lang === 'ar' ? c.nameAr : c.nameEn}
                </Link>
              ))}
          </div>
        </section>
      </div>
    </div>
  )
}
