import { BookOpen, CheckCircle2, LifeBuoy, MessageCircle } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { useSiteSettings } from '@/context/SiteSettingsContext'
import { usePageMeta } from '@/hooks/usePageMeta'
import { ContactForm } from '@/components/forms/ContactForm'
import { Button } from '@/components/ui/Button'
import { PageBody } from '@/components/pages/PageBody'
import { SocialLinks } from '@/components/layout/SocialLinks'
import { getSitePage } from '@/lib/pageRecords'
import { openWhatsApp } from '@/lib/whatsapp'

const PURPOSES = [
  {
    id: 'support' as const,
    icon: LifeBuoy,
    ar: 'دعم استخدام المنصة',
    en: 'Platform support',
    arHint: 'سؤال عن التصفح، الأدلة، أو مشكلة في الصفحة.',
    enHint: 'Browsing, guides, or a page issue.',
    wa: 'مرحباً ساعدني — أحتاج دعمًا في استخدام المنصة.',
  },
  {
    id: 'content' as const,
    icon: BookOpen,
    ar: 'اقتراح محتوى أو مهنة',
    en: 'Suggest content or a trade',
    arHint: 'اقترح دليلًا جديدًا أو موضوعًا يفيد الزوّار.',
    enHint: 'Suggest a new guide or topic that helps visitors.',
    wa: 'مرحباً ساعدني — لدي اقتراح محتوى / مهنة جديدة.',
  },
  {
    id: 'correction' as const,
    icon: CheckCircle2,
    ar: 'تصحيح معلومة',
    en: 'Correct information',
    arHint: 'لاحظت خطأ أو معلومة تحتاج تحديثًا في دليل.',
    enHint: 'You spotted an error or outdated detail in a guide.',
    wa: 'مرحباً ساعدني — أود تصحيح معلومة في أحد الأدلة.',
  },
]

export function ContactPage() {
  const { t } = useLanguage()
  const { settings } = useSiteSettings()
  const contactPage = getSitePage('contact')

  usePageMeta({
    titleAr: contactPage?.metaTitle || 'تواصل مع ساعدني | أدلة الخدمات المنزلية',
    titleEn: contactPage?.metaTitleEn || 'Contact Saedni | Home service guides',
    descriptionAr:
      contactPage?.metaDescription ||
      'صفحة التواصل الرسمية لساعدني: أسئلة أدلة الخدمات المنزلية، تصحيح المعلومات، واقتراح محتوى. القناة المعتمدة واتساب، والرد خلال يوم عمل.',
    descriptionEn:
      contactPage?.metaDescriptionEn ||
      'Official Saedni contact page for home-service guide questions, corrections, and content suggestions.',
    canonicalPath: '/contact',
    image: contactPage?.image,
  })

  return (
    <div className="section-pad">
      <div className="container-page">
        <div className="max-w-3xl">
          <p className="eyebrow mb-3">{t('دعم ساعدني', 'Saedni support')}</p>
          <h1 className="heading-display">
            {t(contactPage?.title || 'تواصل مع ساعدني', contactPage?.titleEn || 'Contact Saedni')}
          </h1>
          <PageBody
            html={
              contactPage?.body ||
              '<p>هذه صفحة التواصل الرسمية لمنصة ساعدني لأسئلة أدلة الخدمات المنزلية وتصحيح المعلومات واقتراح المحتوى.</p>'
            }
            className="mt-4 space-y-4 text-sm leading-relaxed text-muted sm:text-base [&_p]:leading-relaxed"
          />
          {contactPage?.image ? (
            <img
              src={contactPage.image}
              alt={contactPage.title}
              className="mt-6 aspect-[16/9] w-full rounded-2xl object-cover ring-1 ring-line"
            />
          ) : null}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="space-y-3">
              {PURPOSES.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openWhatsApp(settings.whatsapp, item.wa)}
                    className="flex w-full items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-start shadow-[var(--shadow-soft)] transition-colors hover:border-brand/30 hover:bg-cream/60 focus-ring"
                  >
                    <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold text-ink">
                        {t(item.ar, item.en)}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                        {t(item.arHint, item.enHint)}
                      </span>
                    </span>
                    <MessageCircle className="mt-1 size-4 shrink-0 text-[#25D366]" />
                  </button>
                )
              })}
            </div>

            <div className="mt-6 rounded-2xl border border-line bg-cream/50 p-4 sm:p-5">
              <p className="text-sm font-extrabold text-ink">
                {t('قناة الدعم المعتمدة', 'Approved support channel')}
              </p>
              <p className="mt-1 text-sm text-muted" dir="ltr">
                WhatsApp · {settings.whatsapp}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {t(
                  'عادةً نرد خلال يوم عمل. هذه الصفحة لدعم أدلة ساعدني، وليست لاستقبال طلبات تنفيذ أو حجوزات.',
                  'We usually reply within one business day. This page supports Saedni guides and does not take execution requests or bookings.',
                )}
              </p>
              <Button
                variant="whatsapp"
                type="button"
                className="mt-4 w-full rounded-2xl sm:w-auto"
                onClick={() =>
                  openWhatsApp(
                    settings.whatsapp,
                    'مرحباً ساعدني — أحتاج مساعدة بخصوص المنصة.',
                  )
                }
              >
                <MessageCircle className="size-4" />
                {t('فتح واتساب الدعم', 'Open support WhatsApp')}
              </Button>
            </div>

            <div className="mt-4 rounded-2xl border border-line bg-surface p-4 sm:p-5">
              <p className="text-sm font-extrabold text-ink">
                {t('حسابات ساعدني', 'Saedni accounts')}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {t(
                  'تابع قناة ساعدني على يوتيوب وحساب إنستغرام.',
                  'Follow the Saedni YouTube channel and Instagram account.',
                )}
              </p>
              <SocialLinks tone="light" className="mt-3 justify-start" />
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6">
            <h2 className="text-lg font-extrabold text-ink">
              {t('اكتب رسالتك', 'Write your message')}
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              {t(
                'املأ التفاصيل باختصار، ثم نكمّل عبر واتساب برسالة جاهزة — بدون نموذج وهمي على الخادم.',
                'Add a short note, then continue on WhatsApp with a ready message — no fake on-site inbox.',
              )}
            </p>
            <div className="mt-4">
              <ContactForm intent="general" defaultTopic="support" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
