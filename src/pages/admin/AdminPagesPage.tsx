import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { AdminEmpty, AdminPageHeader, AdminPanel } from '@/components/admin/AdminUI'
import { cn } from '@/lib/cn'
import { pageKindLabel, type CmsPage, type PageKind } from '@/lib/pageRecords'
import { fetchAdminPages, seedMissingPages } from '@/lib/pageStore'

const FILTERS: Array<{ id: 'all' | PageKind; label: string }> = [
  { id: 'all', label: 'الكل' },
  { id: 'home', label: 'الرئيسية' },
  { id: 'about', label: 'عن ساعدني' },
  { id: 'contact', label: 'تواصل' },
  { id: 'city', label: 'المدن' },
  { id: 'sa', label: 'مدينة × مهنة' },
]

export function AdminPagesPage() {
  const [pages, setPages] = useState<CmsPage[]>([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | PageKind>('all')
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        await seedMissingPages().catch(() => 0)
        const rows = await fetchAdminPages()
        if (!cancelled) setPages(rows)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'تعذر تحميل الصفحات')
        }
      } finally {
        if (!cancelled) setReady(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return pages.filter((page) => {
      const matchKind = filter === 'all' || page.kind === filter
      const hay = `${page.title} ${page.metaTitle} ${page.path}`.toLowerCase()
      return matchKind && (!q || hay.includes(q) || page.title.includes(query.trim()))
    })
  }, [pages, query, filter])

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="الصفحات"
        description="تحرير العنوان، عنوان الميتا، الوصف، المحتوى، والصورة للرئيسية وعن ساعدني والتواصل وصفحات المدن وصفحات المدينة والمهنة."
      />
      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
          {error}
        </p>
      ) : null}
      <AdminPanel>
        <div className="space-y-4 p-4 sm:p-5">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input
              className="h-11 rounded-xl bg-cream/50 ps-10"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالعنوان أو المسار..."
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-0.5">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={cn(
                  'shrink-0 rounded-xl border px-3 py-2 text-xs font-bold transition-colors',
                  filter === item.id
                    ? 'border-brand bg-brand text-white'
                    : 'border-line bg-cream/50 text-ink/75 hover:border-brand/35',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        {!ready ? (
          <p className="border-t border-line px-5 py-8 text-sm text-muted">جارٍ تحميل الصفحات…</p>
        ) : filtered.length === 0 ? (
          <AdminEmpty title="لا توجد صفحات" description="عدّل البحث أو اختر نوعًا آخر." />
        ) : (
          <div className="divide-y divide-line border-t border-line">
            {filtered.map((page) => (
              <div
                key={page.id}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-cream/40 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <img
                    src={page.image}
                    alt=""
                    className="size-14 shrink-0 rounded-xl object-cover ring-1 ring-line sm:size-16"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-extrabold text-ink">{page.title}</p>
                      <span className="rounded-md bg-accent/15 px-2 py-0.5 text-[10px] font-extrabold text-accent">
                        {pageKindLabel(page.kind)}
                      </span>
                      {page.status === 'draft' ? (
                        <span className="rounded-md bg-ink/8 px-2 py-0.5 text-[10px] font-extrabold text-ink">
                          مسودة
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted" dir="ltr">
                      {page.path}
                    </p>
                  </div>
                </div>
                <Link to={`/admin/pages/${encodeURIComponent(page.id)}`}>
                  <Button variant="outline" size="sm" className="rounded-xl">
                    <Pencil className="size-4" />
                    تعديل
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </AdminPanel>
    </div>
  )
}
