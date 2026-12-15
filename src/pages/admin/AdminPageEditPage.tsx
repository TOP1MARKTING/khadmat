import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Images, Save } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FormSuccess, Input, Label, Textarea } from '@/components/ui/Input'
import { AdminPageHeader, AdminPanel } from '@/components/admin/AdminUI'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { fetchAdminPage, saveAdminPage } from '@/lib/pageStore'
import { pageKindLabel, type CmsPage } from '@/lib/pageRecords'

export function AdminPageEditPage() {
  const { pageId } = useParams()
  const id = decodeURIComponent(pageId || '')
  const navigate = useNavigate()
  const [form, setForm] = useState<CmsPage | null>(null)
  const [missing, setMissing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    void fetchAdminPage(id)
      .then((page) => {
        if (cancelled) return
        if (!page) setMissing(true)
        else setForm(page)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'تعذر فتح الصفحة')
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (missing) return <Navigate to="/admin/pages" replace />
  if (!form) {
    return <p className="text-sm text-muted">جارٍ فتح الصفحة…</p>
  }

  const set = <K extends keyof CmsPage>(key: K, value: CmsPage[K]) => {
    setSaved(false)
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  const onSubmit = async (e: FormEvent, status: CmsPage['status']) => {
    e.preventDefault()
    if (!form.title.trim() || !form.metaTitle.trim() || !form.metaDescription.trim()) {
      setError('العنوان وعنوان الميتا والوصف مطلوبة')
      return
    }
    setSaving(true)
    setError('')
    try {
      const next = await saveAdminPage({ ...form, status })
      setForm(next)
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر الحفظ')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="space-y-6" onSubmit={(e) => void onSubmit(e, form.status)}>
      <AdminPageHeader
        backTo="/admin/pages"
        backLabel="الصفحات"
        title={form.title}
        description={`${pageKindLabel(form.kind)} · ${form.path}`}
        action={
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            onClick={() => window.open(form.path, '_blank', 'noopener,noreferrer')}
          >
            فتح الصفحة
          </Button>
        }
      />

      <AdminPanel title="محتوى الصفحة">
        <div className="grid gap-4 p-4 sm:p-5">
          <div>
            <Label htmlFor="title">العنوان</Label>
            <Input
              id="title"
              className="mt-1.5 rounded-xl"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="metaTitle">عنوان الميتا</Label>
            <Input
              id="metaTitle"
              className="mt-1.5 rounded-xl"
              value={form.metaTitle}
              onChange={(e) => set('metaTitle', e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="metaDescription">وصف الميتا</Label>
            <Textarea
              id="metaDescription"
              className="mt-1.5 rounded-xl"
              value={form.metaDescription}
              onChange={(e) => set('metaDescription', e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="body">المحتوى</Label>
            <Textarea
              id="body"
              className="mt-1.5 min-h-56 rounded-xl"
              value={form.body}
              onChange={(e) => set('body', e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="image">الصورة</Label>
            <div className="mt-1.5 flex flex-col gap-3 sm:flex-row">
              <Input
                id="image"
                className="rounded-xl"
                value={form.image}
                onChange={(e) => set('image', e.target.value)}
                dir="ltr"
              />
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                onClick={() => setGalleryOpen(true)}
              >
                <Images className="size-4" />
                المعرض
              </Button>
            </div>
            {form.image ? (
              <img
                src={form.image}
                alt=""
                className="mt-3 h-40 w-full rounded-xl object-cover ring-1 ring-line sm:w-80"
              />
            ) : null}
          </div>
        </div>
      </AdminPanel>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
          {error}
        </p>
      ) : null}
      {saved ? <FormSuccess>تم الحفظ. سيُعاد بناء الموقع بعد التعديل.</FormSuccess> : null}

      <div className="sticky bottom-4 z-10 flex flex-wrap gap-2.5 rounded-2xl border border-line bg-surface/95 p-3 shadow-[var(--shadow-lift)] backdrop-blur-md">
        <Button type="submit" variant="primary" className="rounded-xl" disabled={saving}>
          <Save className="size-4" />
          حفظ
        </Button>
        <Button
          type="button"
          variant="outline"
          className="rounded-xl"
          disabled={saving}
          onClick={(e) => void onSubmit(e as unknown as FormEvent, 'draft')}
        >
          حفظ كمسودة
        </Button>
        <Button
          type="button"
          variant="accent"
          className="rounded-xl"
          disabled={saving}
          onClick={(e) => void onSubmit(e as unknown as FormEvent, 'published')}
        >
          نشر
        </Button>
        <Button
          type="button"
          variant="outline"
          className="rounded-xl"
          onClick={() => navigate('/admin/pages')}
        >
          رجوع
        </Button>
      </div>

      <MediaPickerModal
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        onSelect={(asset) => {
          set('image', asset.src)
          setGalleryOpen(false)
        }}
      />
    </form>
  )
}
