import { Link, useParams } from 'react-router-dom'
import { useLanguage } from '@/context/LanguageContext'
import { useCms } from '@/context/CmsContext'
import { usePageMeta } from '@/hooks/usePageMeta'
import { getCity } from '@/data/cities'
import { Badge } from '@/components/ui/Badge'
import { ArticleCard } from '@/components/blog/ArticleCard'
import { CompanySpotlight } from '@/components/blog/CompanySpotlight'
import { JsonLd } from '@/components/seo/JsonLd'
import { absoluteUrl } from '@/lib/siteConfig'
import { NotFoundPage } from './NotFoundPage'
import { ResponsivePicture } from '@/components/media/ResponsivePicture'

function stripBrand(title: string) {
  return title
    .replace(/\s*[|｜\-–—]\s*(ساعدني|Saedni)\s*$/iu, '')
    .replace(/\s*\(\s*(ساعدني|Saedni)\s*\)\s*$/iu, '')
    .replace(/\s*\(\s*الصفحة\s*للإيجار\s*\)\s*/gu, ' ')
    .replace(/\s*الصفحة\s*للإيجار\s*/gu, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function stripRentalHtml(html: string) {
  return html
    .replace(/<p>\s*<strong>\s*الصفحة\s*للإيجار\s*<\/strong>\s*<\/p>/giu, '')
    .replace(/\(\s*الصفحة\s*للإيجار\s*\)/gu, '')
    .replace(/الصفحة\s*للإيجار/gu, '')
}

export function BlogArticlePage() {
  const { articleSlug } = useParams()
  const { t } = useLanguage()
  const { cmsReady, getArticleBySlug, getServiceBySlug, publishedArticles } = useCms()
  const article = getArticleBySlug(articleSlug || '')
  const service = article?.serviceSlug ? getServiceBySlug(article.serviceSlug) : undefined
  const city = article?.citySlug ? getCity(article.citySlug) : undefined
  const related = article
    ? publishedArticles()
        .filter((a) => a.serviceSlug === article.serviceSlug && a.slug !== article.slug)
        .slice(0, 2)
    : []

  const seoTitleAr = stripBrand(
    article?.metaTitleAr?.trim() || article?.titleAr || '',
  )
  const seoTitleEn = stripBrand(
    article?.metaTitleEn?.trim() ||
      article?.titleEn ||
      article?.metaTitleAr ||
      article?.titleAr ||
      '',
  )
  const seoDescAr =
    article?.metaDescriptionAr?.trim() || article?.excerptAr || ''
  const seoDescEn =
    article?.metaDescriptionEn?.trim() ||
    article?.excerptEn ||
    article?.metaDescriptionAr ||
    article?.excerptAr ||
    ''

  usePageMeta({
    titleAr: article ? seoTitleAr : cmsReady ? 'مقال غير موجود' : '…',
    titleEn: article ? seoTitleEn || seoTitleAr : cmsReady ? 'Article not found' : '…',
    descriptionAr: seoDescAr,
    descriptionEn: seoDescEn || seoDescAr,
    canonicalPath: article ? `/blog/${article.slug}` : undefined,
    image: article?.image,
    ogType: 'article',
  })

  // Wait for build-time article snapshot before treating a miss as 404.
  if (!cmsReady) {
    return (
      <div className="container-page py-16 text-center text-sm text-muted" aria-hidden>
        …
      </div>
    )
  }

  if (!article || article.status !== 'published') return <NotFoundPage />

  const rawHtml = stripRentalHtml(
    article.contentHtmlAr || article.contentAr.map((p) => `<p>${p}</p>`).join(''),
  )
  const html = rawHtml.replace(/<img\b([^>]*)>/gi, (_full, attrs: string) => {
    let next = attrs
    if (!/\bloading\s*=/i.test(next)) next += ' loading="lazy"'
    if (!/\bdecoding\s*=/i.test(next)) next += ' decoding="async"'
    return `<img${next}>`
  })
  const coverIsHosted = Boolean(article.image && !/^data:/i.test(article.image))

  return (
    <div className="section-pad">
      <JsonLd
        id={`article-${article.slug}`}
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: stripBrand(article.titleAr || ''),
          description: stripBrand(
            article.metaDescriptionAr || article.excerptAr || '',
          ),
          datePublished: article.publishedAt,
          dateModified: article.updatedAt || article.publishedAt,
          inLanguage: 'ar-SA',
          mainEntityOfPage: absoluteUrl(`/blog/${article.slug}`),
          image: coverIsHosted ? [absoluteUrl(article.image)] : undefined,
          publisher: {
            '@type': 'Organization',
            name: 'ساعدني',
            url: absoluteUrl('/'),
          },
        }}
      />
      <div className="container-page max-w-3xl">
        <div className="flex flex-wrap gap-2">
          {service ? <Badge tone="brand">{service.nameAr}</Badge> : null}
          {city ? <Badge tone="sand">{city.nameAr}</Badge> : null}
        </div>

        <h1 className="heading-display mt-4">
          {stripBrand(article.titleAr || '')}
        </h1>
        <p className="mt-3 text-sm text-muted">
          {t('نُشر في', 'Published')} {article.publishedAt}
        </p>
        <p className="body-lead mt-4">{stripBrand(article.excerptAr || '')}</p>

        {coverIsHosted ? (
          <div className="mt-8 overflow-hidden rounded-md border border-line">
            <ResponsivePicture
              src={article.image}
              alt={article.imageAltAr || article.titleAr}
              width={1200}
              height={675}
              fetchPriority="high"
              loading="eager"
              className="aspect-[16/9] w-full object-cover"
              sizes="100vw"
            />
          </div>
        ) : null}

        <div
          className="prose-article mt-8 space-y-5 text-base leading-relaxed text-ink/90 [&_a]:font-bold [&_a]:text-accent [&_a]:underline [&_figure]:my-6 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-extrabold [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-extrabold [&_img]:rounded-xl [&_p]:leading-relaxed"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        <CompanySpotlight
          companyName={article.companyName}
          companyLogo={article.companyLogo}
          companyAboutAr={article.companyAboutAr}
          companyAboutEn={article.companyAboutEn}
        />

        {service ? (
          <div className="mt-10 rounded-2xl border border-line bg-cream p-5">
            <p className="text-sm font-bold text-ink">{t('الخطوة الجاية', 'Next step')}</p>
            <p className="mt-2 text-sm text-muted">
              {t(
                'راجع دليل المهنة: الشرح والصور والمقالات المرتبطة قبل ما تطلب.',
                'Review the trade guide: explanation, photos, and related articles before you ask.',
              )}
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <Link to={`/services/${service.slug}`} className="font-bold text-brand hover:underline">
                {service.nameAr}
              </Link>
            </div>
          </div>
        ) : null}

        {related.length > 0 ? (
          <div className="mt-12">
            <h2 className="text-xl font-extrabold text-ink">{t('مقالات ذات صلة', 'Related articles')}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {related.map((item) => (
                <ArticleCard key={item.id} article={item} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
