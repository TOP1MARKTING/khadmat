import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { History, Images } from 'lucide-react'
import { useCms } from '@/context/CmsContext'
import { listRevisions, type ContentRevision } from '@/lib/revisions'
import { cities } from '@/data/cities'
import {
  slugify,
  type BlogCategory,
  type BlogStatus,
  type CmsArticle,
} from '@/lib/cms'
import { uploadCmsImage } from '@/lib/mediaUpload'
import { Button } from '@/components/ui/Button'
import { FormSuccess, Input, Label, Textarea } from '@/components/ui/Input'
import { ModernSelect } from '@/components/ui/ModernSelect'
import { AdminPageHeader, AdminPanel } from '@/components/admin/AdminUI'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { getServiceIcon } from '@/lib/serviceIcons'
import { categories } from '@/data/services'

function extractHeadings(html: string) {
  const matches = [...html.matchAll(/<h([23])[^>]*>(.*?)<\/h\1>/gi)]
  return matches.map((m, i) => {
    const text = m[2].replace(/<[^>]+>/g, '').trim()
    const id = slugify(text) || `section-${i + 1}`
    return { level: m[1], text, id }
  })
}

export function AdminBlogEditPage() {
  const { articleId } = useParams()
  const isNew = articleId === 'new'
  const navigate = useNavigate()
  const {
    articles,
    services,
    upsertArticle,
    createBlankArticle,
    getArticleBySlug,
    saveState,
    saveError,
  } = useCms()
  const contentRef = useRef<HTMLTextAreaElement>(null)
  const [revisions, setRevisions] = useState<ContentRevision[]>([])

  const existing = useMemo(
    () => (isNew ? null : articles.find((a) => a.id === articleId) || null),
    [isNew, articleId, articles],
  )

  const [form, setForm] = useState<CmsArticle>(() => existing || createBlankArticle())
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [linkText, setLinkText] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [internalTarget, setInternalTarget] = useState('')
  const [imgAlt, setImgAlt] = useState('')
  const [imgCaption, setImgCaption] = useState('')
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [galleryMode, setGalleryMode] = useState<'inline' | 'cover'>('inline')
  const [pendingGallerySrc, setPendingGallerySrc] = useState('')

  useEffect(() => {
    if (!form.id || isNew) return
    void listRevisions('articles', form.id).then(setRevisions).catch(() => setRevisions([]))
  }, [form.id, isNew, saved, saveState])

  if (!isNew && !existing) return <Navigate to="/admin/blog" replace />

  const set = <K extends keyof CmsArticle>(key: K, value: CmsArticle[K]) => {
    setSaved(false)
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const headings = extractHeadings(form.contentHtmlAr)

  const insertAtCursor = (snippet: string) => {
    const el = contentRef.current
    if (!el) {
      set('contentHtmlAr', `${form.contentHtmlAr}\n${snippet}`)
      return
    }
    const start = el.selectionStart
    const end = el.selectionEnd
    const next = form.contentHtmlAr.slice(0, start) + snippet + form.contentHtmlAr.slice(end)
    set('contentHtmlAr', next)
    requestAnimationFrame(() => {
      el.focus()
      const pos = start + snippet.length
      el.setSelectionRange(pos, pos)
    })
  }

  const insertExternalLink = () => {
    if (!linkUrl.trim()) return
    const el = contentRef.current
    const selected = el
      ? form.contentHtmlAr.slice(el.selectionStart, el.selectionEnd)
      : ''
    const text = linkText.trim() || selected || 'رابط'
    const html = `<a href="${linkUrl.trim()}" target="_blank" rel="noopener noreferrer" class="text-accent underline">${text}</a>`
    if (el && selected) {
      const start = el.selectionStart
      const end = el.selectionEnd
      const next = form.contentHtmlAr.slice(0, start) + html + form.contentHtmlAr.slice(end)
      set('contentHtmlAr', next)
    } else {
      insertAtCursor(html)
    }
    setLinkText('')
    setLinkUrl('')
  }

  const insertInternalLink = () => {
    if (!internalTarget) return
    const el = contentRef.current
    const selected = el
      ? form.contentHtmlAr.slice(el.selectionStart, el.selectionEnd)
      : ''
    const text = linkText.trim() || selected || 'قسم'
    insertAtCursor(`<a href="#${internalTarget}" class="text-brand underline">${text}</a>`)
  }

  const insertImageHtml = (url: string, atEnd: boolean) => {
    const alt = imgAlt || 'صورة المقال'
    const caption = imgCaption
      ? `<figcaption class="mt-2 text-sm text-muted">${imgCaption}</figcaption>`
      : ''
    const html = `<figure class="my-6"><img src="${url}" alt="${alt}" class="w-full rounded-xl" />${caption}</figure>`
    if (atEnd) set('contentHtmlAr', `${form.contentHtmlAr}\n${html}`)
    else insertAtCursor(html)
    setImgAlt('')
    setImgCaption('')
    setPendingGallerySrc('')
  }

  const insertImage = async (file: File | null, atEnd: boolean) => {
    if (pendingGallerySrc) {
      insertImageHtml(pendingGallerySrc, atEnd)
      return
    }
    if (!file) return
    const url = await uploadCmsImage(file, `articles/${form.id || 'draft'}/inline`)
    insertImageHtml(url, atEnd)
  }

  const onSubmit = (e: FormEvent, status?: BlogStatus) => {
    e.preventDefault()
    setError('')
    if (!form.titleAr.trim()) {
      setError('عنوان المقال بالعربي مطلوب')
      return
    }
    const nextSlug = form.slug.trim() || slugify(form.titleEn || form.titleAr) || `article-${Date.now()}`
    const clash = getArticleBySlug(nextSlug)
    if (clash && clash.id !== form.id) {
      setError('الـ slug مستخدم لمقال آخر')
      return
    }

    const payload: CmsArticle = {
      ...form,
      slug: nextSlug,
      titleEn: form.titleEn || form.titleAr,
      excerptEn: form.excerptEn || form.excerptAr,
      contentHtmlEn: form.contentHtmlEn || form.contentHtmlAr,
      status: status || form.status,
      serviceSlug: form.serviceSlug || services[0]?.slug || '',
      contentAr: [],
      contentEn: [],
      readMinutes: Math.max(2, Math.ceil(form.contentHtmlAr.replace(/<[^>]+>/g, '').length / 700)),
    }

    void upsertArticle(payload).then(() => {
      setForm(payload)
      setSaved(true)
      if (isNew) navigate(`/admin/blog/${payload.id}`, { replace: true })
    })
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={isNew ? 'مقال جديد' : 'تعديل مقال'}
        description="اكتب محتوى معرفيًا مفيدًا للعميل. اربط المقال بمهنة ومدينة عند الحاجة."
        backTo="/admin/blog"
        action={
          <div className="flex flex-wrap gap-2">
            {!isNew ? (
              <Link to={`/admin/preview/article/${form.id}`}>
                <Button variant="accent" size="sm" className="rounded-xl">
                  معاينة
                </Button>
              </Link>
            ) : null}
            <Link to="/admin/blog/new">
              <Button variant="outline" size="sm" className="rounded-xl">
                مقال جديد
              </Button>
            </Link>
          </div>
        }
      />

      <form className="space-y-5" onSubmit={(e) => onSubmit(e)}>
        {saved ? <FormSuccess>تم حفظ المقال.</FormSuccess> : null}
        {error ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
            {error}
          </p>
        ) : null}

        <AdminPanel
          title="أساسيات المقال"
          description="العنوان والرابط والمقتطف يظهرون في قائمة المدونة ونتائج البحث."
        >
          <div>
            <Label htmlFor="titleAr">العنوان (عربي)</Label>
            <Input
              id="titleAr"
              className="mt-1.5 rounded-xl"
              value={form.titleAr}
              onChange={(e) => set('titleAr', e.target.value)}
              placeholder="مثال: دليل تحسين محركات البحث للمتاجر"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <Label htmlFor="slug">Slug</Label>
              <Input
                id="slug"
                dir="ltr"
                className="mt-1.5 rounded-xl"
                value={form.slug}
                onChange={(e) => set('slug', e.target.value)}
                placeholder="gypsum-ceiling-tips-riyadh"
              />
              <p className="mt-1 text-xs text-muted">بالإنجليزية — جزء من رابط المقال.</p>
            </div>
            <div>
              <Label htmlFor="serviceSlug">مرتبط بمهنة</Label>
              <div className="mt-1.5">
                <ModernSelect
                  id="serviceSlug"
                  value={form.serviceSlug || ''}
                  onChange={(value) => set('serviceSlug', value)}
                  placeholder="— اختياري —"
                  searchPlaceholder="ابحث عن مهنة..."
                  ariaLabel="مرتبط بمهنة"
                  options={[
                    { value: '', label: '— اختياري —' },
                    ...services.map((s) => {
                      const category = categories.find((c) => c.slug === s.categorySlug)
                      const Icon = getServiceIcon(s.slug, s.categorySlug)
                      return {
                        value: s.slug,
                        label: s.nameAr,
                        group: category?.nameAr,
                        icon: <Icon className="size-4" />,
                      }
                    }),
                  ]}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="citySlug">مرتبط بمدينة</Label>
              <div className="mt-1.5">
                <ModernSelect
                  id="citySlug"
                  value={form.citySlug || ''}
                  onChange={(value) => set('citySlug', value || undefined)}
                  placeholder="— عام للمملكة —"
                  searchPlaceholder="ابحث عن مدينة..."
                  ariaLabel="مرتبط بمدينة"
                  options={[
                    { value: '', label: '— عام للمملكة —' },
                    ...cities.map((c) => ({
                      value: c.slug,
                      label: c.nameAr,
                      group: c.regionAr,
                    })),
                  ]}
                />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <Label htmlFor="excerptAr">المقتطف (عربي)</Label>
            <Textarea
              id="excerptAr"
              className="mt-1.5 rounded-xl"
              value={form.excerptAr}
              onChange={(e) => set('excerptAr', e.target.value)}
              placeholder="ملخص قصير يظهر تحت العنوان في قائمة المدونة"
            />
          </div>
        </AdminPanel>

        <AdminPanel
          title="المحتوى"
          description="اكتب المحتوى بصيغة HTML، ويمكنك إدراج صور وروابط داخل النص. استخدم عناوين h2/h3 لأقسام المقال."
        >
          <div>
            <Label htmlFor="contentHtmlAr">المحتوى (HTML)</Label>
            <Textarea
              id="contentHtmlAr"
              ref={contentRef}
              value={form.contentHtmlAr}
              onChange={(e) => set('contentHtmlAr', e.target.value)}
              className="mt-1.5 min-h-56 rounded-xl font-mono text-[13px]"
            />
          </div>

          <div className="mt-4 rounded-xl border border-line bg-cream/50 p-4">
            <h3 className="text-sm font-extrabold text-ink">روابط خارجية</h3>
            <p className="mt-1 text-xs text-muted">
              حدّد كلمة في النص، الصق الرابط، ثم اضغط إدراج.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="linkText">نص الرابط</Label>
                <Input
                  id="linkText"
                  className="mt-1.5 rounded-xl"
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                  placeholder="اتركه فارغًا لاستخدام النص المحدد"
                />
              </div>
              <div>
                <Label htmlFor="linkUrl">الرابط (URL)</Label>
                <Input
                  id="linkUrl"
                  dir="ltr"
                  className="mt-1.5 rounded-xl"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://www.example.com"
                />
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3 rounded-xl"
              onClick={insertExternalLink}
            >
              إدراج رابط خارجي
            </Button>
          </div>

          <div className="mt-4 rounded-xl border border-line bg-cream/50 p-4">
            <h3 className="text-sm font-extrabold text-ink">روابط داخل المقال</h3>
            <p className="mt-1 text-xs text-muted">
              اربط جملة أو كلمة بقسم معيّن (عنوان h2 أو h3).
            </p>
            <div className="mt-3">
              <Label htmlFor="internalTarget">القسم</Label>
              <div className="mt-1.5">
                <ModernSelect
                  id="internalTarget"
                  value={internalTarget}
                  onChange={setInternalTarget}
                  placeholder="— اختر قسمًا —"
                  searchable={false}
                  ariaLabel="اختر قسمًا"
                  options={[
                    { value: '', label: '— اختر قسمًا —' },
                    ...headings.map((h) => ({
                      value: h.id,
                      label: `H${h.level}: ${h.text}`,
                    })),
                  ]}
                />
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3 rounded-xl"
              onClick={insertInternalLink}
            >
              إدراج رابط داخلي
            </Button>
          </div>

          <div className="mt-4 rounded-xl border border-line bg-cream/50 p-4">
            <h3 className="text-sm font-extrabold text-ink">صور داخل المقال</h3>
            <p className="mt-1 text-xs text-muted">
              اختَر من المعرض أو ارفع صورة، ثم حدّد المكان: عند المؤشر أو نهاية المقال.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="imgAlt">وصف الصورة (Alt)</Label>
                <Input
                  id="imgAlt"
                  className="mt-1.5 rounded-xl"
                  value={imgAlt}
                  onChange={(e) => setImgAlt(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="imgCaption">تعليق تحت الصورة (اختياري)</Label>
                <Input
                  id="imgCaption"
                  className="mt-1.5 rounded-xl"
                  value={imgCaption}
                  onChange={(e) => setImgCaption(e.target.value)}
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="primary"
                size="sm"
                className="rounded-xl"
                onClick={() => {
                  setGalleryMode('inline')
                  setGalleryOpen(true)
                }}
              >
                <Images className="size-3.5" />
                اختيار من المعرض
              </Button>
            </div>

            {pendingGallerySrc ? (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-brand/25 bg-surface p-2.5">
                <img
                  src={pendingGallerySrc}
                  alt=""
                  className="size-14 shrink-0 rounded-lg object-cover ring-1 ring-line"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-ink">صورة مختارة من المعرض</p>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-muted" dir="ltr">
                    {pendingGallerySrc}
                  </p>
                </div>
                <button
                  type="button"
                  className="shrink-0 text-xs font-bold text-muted hover:text-brand"
                  onClick={() => setPendingGallerySrc('')}
                >
                  إزالة
                </button>
              </div>
            ) : null}

            <input
              type="file"
              accept="image/*"
              className="mt-3 block w-full text-sm text-muted file:me-3 file:rounded-lg file:border-0 file:bg-brand file:px-3 file:py-2 file:text-xs file:font-bold file:text-white"
              id="inline-image"
              onChange={(e) => {
                const file = e.target.files?.[0] || null
                if (file) setPendingGallerySrc('')
              }}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-xl"
                onClick={async () => {
                  const input = document.getElementById('inline-image') as HTMLInputElement | null
                  const file = input?.files?.[0] || null
                  await insertImage(file, false)
                }}
              >
                إدراج عند المؤشر
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-xl"
                onClick={async () => {
                  const input = document.getElementById('inline-image') as HTMLInputElement | null
                  const file = input?.files?.[0] || null
                  await insertImage(file, true)
                }}
              >
                إدراج في نهاية المقال
              </Button>
            </div>
          </div>
        </AdminPanel>

        <AdminPanel title="التصنيف والنشر">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="category">التصنيف</Label>
              <div className="mt-1.5">
                <ModernSelect
                  id="category"
                  value={form.category}
                  onChange={(value) => set('category', value as BlogCategory)}
                  placeholder="التصنيف"
                  searchable={false}
                  ariaLabel="التصنيف"
                  options={[
                    { value: 'trades', label: 'مهن وخدمات' },
                    { value: 'web-design', label: 'تصميم مواقع' },
                    { value: 'seo', label: 'SEO' },
                  ]}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="author">الكاتب</Label>
              <Input
                id="author"
                className="mt-1.5 rounded-xl"
                value={form.author}
                onChange={(e) => set('author', e.target.value)}
                placeholder="بدون كاتب محدد"
              />
            </div>
          </div>
          <div className="mt-4">
            <Label htmlFor="tags">الوسوم (مفصولة بفاصلة)</Label>
            <Input
              id="tags"
              dir="ltr"
              className="mt-1.5 rounded-xl"
              value={form.tags}
              onChange={(e) => set('tags', e.target.value)}
              placeholder="seo, plumbing, saudi"
            />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="status">الحالة</Label>
              <div className="mt-1.5">
                <ModernSelect
                  id="status"
                  value={form.status}
                  onChange={(value) => set('status', value as BlogStatus)}
                  placeholder="الحالة"
                  searchable={false}
                  ariaLabel="الحالة"
                  options={[
                    { value: 'draft', label: 'مسودة' },
                    { value: 'published', label: 'منشور' },
                  ]}
                />
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-cream/40 px-4 py-3 sm:mt-6">
              <input
                type="checkbox"
                className="size-4 rounded border-line accent-brand"
                checked={form.featured}
                onChange={(e) => set('featured', e.target.checked)}
              />
              <span className="text-sm font-bold text-ink">مقال رائج (يظهر في الأعلى)</span>
            </label>
          </div>
        </AdminPanel>

        <AdminPanel
          title="شركة في المقال (اختياري)"
          description="اتركه فاضي والمقال يبقى مفيد للعميل فقط. لما يبقى اتفاق، أضف الاسم والشعار ونبذة قصيرة."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="companyName">اسم الشركة</Label>
              <Input
                id="companyName"
                className="mt-1.5 rounded-xl"
                value={form.companyName}
                onChange={(e) => set('companyName', e.target.value)}
                placeholder="مثال: مؤسسة تشطيب حدائق..."
              />
            </div>
            <div>
              <Label htmlFor="companyLogo">شعار الشركة (رابط أو رفع)</Label>
              <Input
                id="companyLogo"
                dir="ltr"
                className="mt-1.5 rounded-xl"
                value={form.companyLogo}
                onChange={(e) => set('companyLogo', e.target.value)}
                placeholder="https://... أو ارفع من الزر"
              />
              <input
                type="file"
                accept="image/*"
                className="mt-2 block w-full text-sm text-muted file:me-3 file:rounded-lg file:border-0 file:bg-brand file:px-3 file:py-2 file:text-xs file:font-bold file:text-white"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  set(
                    'companyLogo',
                    await uploadCmsImage(file, `articles/${form.id || 'draft'}/logo`),
                  )
                }}
              />
            </div>
          </div>
          <div className="mt-4">
            <Label htmlFor="companyAboutAr">نبذة عن الشركة (عربي)</Label>
            <Textarea
              id="companyAboutAr"
              className="mt-1.5 rounded-xl"
              value={form.companyAboutAr}
              onChange={(e) => set('companyAboutAr', e.target.value)}
              placeholder="فقرة قصيرة عن الشركة تظهر أسفل المقال فقط عند تعبئة الاسم."
            />
          </div>
          {form.companyName || form.companyLogo ? (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-cream/50 p-3">
              {form.companyLogo ? (
                <img
                  src={form.companyLogo}
                  alt=""
                  className="size-12 rounded-lg object-contain ring-1 ring-line"
                />
              ) : null}
              <div>
                <p className="text-sm font-extrabold text-ink">
                  {form.companyName || 'بدون اسم بعد'}
                </p>
                <p className="text-xs text-muted">معاينة سريعة — تظهر للعامة عند وجود اسم.</p>
              </div>
            </div>
          ) : null}
        </AdminPanel>

        <AdminPanel
          title="صورة الغلاف"
          description="تظهر أعلى المقال وفي بطاقات المدونة. اختَر من المعرض أو الصق المسار."
          action={
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-brand hover:text-brand-dark"
              onClick={() => {
                setGalleryMode('cover')
                setGalleryOpen(true)
              }}
            >
              <Images className="size-3.5" />
              اختيار من المعرض
            </button>
          }
        >
          <Input
            dir="ltr"
            className="rounded-xl"
            value={form.image}
            onChange={(e) => set('image', e.target.value)}
            placeholder="/images/services/... أو ارفع من الزر"
          />
          <input
            type="file"
            accept="image/*"
            className="mt-3 block w-full text-sm text-muted file:me-3 file:rounded-lg file:border-0 file:bg-brand file:px-3 file:py-2 file:text-xs file:font-bold file:text-white"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              set(
                'image',
                await uploadCmsImage(file, `articles/${form.id || 'draft'}/cover`),
              )
            }}
          />
          <div className="mt-4">
            <Label htmlFor="imageAltAr">وصف صورة الغلاف (Alt)</Label>
            <Input
              id="imageAltAr"
              className="mt-1.5 rounded-xl"
              value={form.imageAltAr}
              onChange={(e) => set('imageAltAr', e.target.value)}
            />
          </div>
          {form.image ? (
            <img
              src={form.image}
              alt=""
              className="mt-4 aspect-[16/9] w-full max-w-xl rounded-2xl object-cover ring-1 ring-line"
            />
          ) : null}
        </AdminPanel>

        <AdminPanel title="SEO" description="العناوين والوصف تظهر في Google ومشاركات السوشيال ميديا.">
          <div>
            <Label htmlFor="metaTitleAr">Meta Title</Label>
            <Input
              id="metaTitleAr"
              className="mt-1.5 rounded-xl"
              value={form.metaTitleAr}
              onChange={(e) => set('metaTitleAr', e.target.value)}
              placeholder="عنوان يظهر في نتائج البحث"
            />
          </div>
          <div className="mt-4">
            <Label htmlFor="metaDescriptionAr">Meta Description</Label>
            <Textarea
              id="metaDescriptionAr"
              className="mt-1.5 rounded-xl"
              value={form.metaDescriptionAr}
              onChange={(e) => set('metaDescriptionAr', e.target.value)}
              placeholder="وصف مختصر يشجّع على النقر"
            />
          </div>
        </AdminPanel>

        {!isNew && revisions.length > 0 ? (
          <AdminPanel title="سجل التعديلات">
            <ul className="space-y-2 text-sm">
              {revisions.slice(0, 8).map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2"
                >
                  <span className="text-muted">
                    <History className="me-1 inline size-3.5" />
                    {r.createdAt || r.id}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-lg"
                    onClick={() => {
                      const snap = r.snapshot as unknown as CmsArticle
                      if (!snap?.id) return
                      setForm({ ...snap, id: form.id })
                      setSaved(false)
                    }}
                  >
                    استرجاع للتحرير
                  </Button>
                </li>
              ))}
            </ul>
          </AdminPanel>
        ) : null}

        {saveState === 'error' || saveError ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
            {saveError || 'فشل الرفع للسحابة'}
          </p>
        ) : null}

        <div className="sticky bottom-4 z-10 flex flex-wrap gap-2.5 rounded-2xl border border-line bg-surface/95 p-3 shadow-[var(--shadow-lift)] backdrop-blur-md">
          <Button
            type="submit"
            variant="primary"
            className="rounded-xl"
            onClick={(e) => onSubmit(e, form.status)}
          >
            حفظ
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            onClick={(e) => onSubmit(e as unknown as FormEvent, 'draft')}
          >
            حفظ كمسودة
          </Button>
          <Button
            type="button"
            variant="accent"
            className="rounded-xl"
            onClick={(e) => onSubmit(e as unknown as FormEvent, 'published')}
          >
            نشر
          </Button>
          {form.status === 'published' ? (
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              onClick={(e) => onSubmit(e as unknown as FormEvent, 'draft')}
            >
              إلغاء النشر
            </Button>
          ) : null}
        </div>
      </form>

      <MediaPickerModal
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        title={galleryMode === 'cover' ? 'اختر صورة الغلاف' : 'اختر صورة للمقال'}
        onSelect={(asset) => {
          if (galleryMode === 'cover') {
            set('image', asset.src)
            if (!form.imageAltAr) set('imageAltAr', asset.labelAr)
            return
          }
          setPendingGallerySrc(asset.src)
          if (!imgAlt) setImgAlt(asset.labelAr)
        }}
      />
    </div>
  )
}
