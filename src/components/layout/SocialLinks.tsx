import { Instagram, Youtube } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { socialLinks } from '@/lib/socialLinks'
import { cn } from '@/lib/cn'

const icons = {
  instagram: Instagram,
  youtube: Youtube,
} as const

export function SocialLinks({
  tone = 'dark',
  className,
}: {
  tone?: 'dark' | 'light'
  className?: string
}) {
  const { t } = useLanguage()

  return (
    <nav
      className={cn('flex flex-wrap items-center justify-center gap-2', className)}
      aria-label={t('حسابات ساعدني', 'Saedni accounts')}
    >
      {socialLinks.map((item) => {
        const Icon = icons[item.id]
        return (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-bold transition-colors focus-ring',
              tone === 'dark'
                ? 'border-white/15 bg-white/5 text-white/80 hover:border-white/30 hover:bg-white/10 hover:text-white'
                : 'border-line bg-surface text-ink hover:border-brand/35 hover:text-brand',
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            <span>{t(item.labelAr, item.labelEn)}</span>
          </a>
        )
      })}
    </nav>
  )
}
