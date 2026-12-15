export const INSTAGRAM_URL = 'https://www.instagram.com/saedniksa/'
export const YOUTUBE_URL = 'https://www.youtube.com/@saedni'

export const SOCIAL_SAME_AS = [INSTAGRAM_URL, YOUTUBE_URL] as const

export const socialLinks = [
  {
    id: 'instagram',
    href: INSTAGRAM_URL,
    labelAr: 'إنستغرام ساعدني',
    labelEn: 'Saedni Instagram',
  },
  {
    id: 'youtube',
    href: YOUTUBE_URL,
    labelAr: 'قناة ساعدني على يوتيوب',
    labelEn: 'Saedni YouTube channel',
  },
] as const
