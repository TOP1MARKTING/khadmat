import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cities } from '@/data/cities'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ResponsivePicture } from '@/components/media/ResponsivePicture'

export function LocationsPage() {
  const { t, lang } = useLanguage()

  usePageMeta({
    titleAr: 'اختر مدينتك | ساعدني',
    titleEn: 'Choose your city | Saedni',
    descriptionAr:
      'صفحات المدن في ساعدني تشرح سياق المهن محلياً: من التشطيب والصيانة إلى النظافة والنقل، مع روابط لأدلة المهن ومقالات المدونة.',
    descriptionEn:
      'City pages explain local trade context — finishing, maintenance, cleaning, and moving — with links to trade guides and blog articles.',
    canonicalPath: '/locations',
  })

  return (
    <div className="section-pad">
      <div className="container-page">
        <SectionHeading
          as="h1"
          eyebrow={t('التغطية المحلية', 'Local coverage')}
          title={t('اختر مدينتك', 'Choose your city')}
          description={t(
            'صفحات المدن في ساعدني تشرح سياق المهن محلياً: من التشطيب والصيانة إلى النظافة والنقل، مع روابط لأدلة المهن ومقالات المدونة.',
            'City pages explain local trade context — finishing, maintenance, cleaning, and moving — with links to trade guides and blog articles.',
          )}
        />

        <div className="mt-6 max-w-3xl space-y-3 text-sm leading-relaxed text-muted sm:text-base">
          <p>
            {t(
              'اختر مدينتك لفتح فئات الخدمات والصفحات المحلية المرتبطة بها. إذا كنت تقارن بين مهن عامة دون مدينة محددة، ابدأ من دليل المهن أو المدونة.',
              'Pick your city to open linked service categories and local pages. For trade guides without a city focus, start from the services directory or the blog.',
            )}
          </p>
          <p className="flex flex-wrap gap-x-3 gap-y-1">
            <Link className="text-brand hover:underline" to="/services">
              {t('دليل المهن', 'Trade guides')}
            </Link>
            <Link className="text-brand hover:underline" to="/blog">
              {t('المدونة', 'Blog')}
            </Link>
            <Link className="text-brand hover:underline" to="/services/general-contracting">
              {t('المقاولات العامة', 'General contracting')}
            </Link>
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-2.5 sm:mt-10 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {cities.map((city) => (
            <Link
              key={city.slug}
              to={`/locations/${city.slug}`}
              className="group relative overflow-hidden rounded-xl border-2 border-line"
            >
              <ResponsivePicture
                src={city.image}
                alt={lang === 'ar' ? city.nameAr : city.nameEn}
                className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                sizes="(max-width: 640px) 50vw, 280px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 border-t-2 border-accent p-2.5 text-white sm:p-3.5">
                <div className="mb-0.5 inline-flex items-center gap-1 text-[10px] text-white/70 sm:text-xs">
                  <MapPin className="size-3" />
                  <span className="truncate">{lang === 'ar' ? city.regionAr : city.regionEn}</span>
                </div>
                <h2 className="text-base font-extrabold sm:text-lg">
                  {lang === 'ar' ? city.nameAr : city.nameEn}
                </h2>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
