import type { ServiceCategory } from './services'

/** Categories only — safe for home/blog shells without pulling full service bodies. */
export const categories: ServiceCategory[] = [
  {
    slug: 'construction-finishing',
    nameAr: 'التشييد والتشطيب',
    nameEn: 'Construction & Finishing',
    descriptionAr:
      'مقاولات عامة، تشطيب شقق، سيراميك، دهانات، رخام، جبس بورد، عزل وترميم.',
    descriptionEn:
      'General contracting, apartment finishing, ceramic, painting, marble, gypsum, waterproofing, and renovation.',
    image: '/images/hero/hero-11-contracting-desktop.jpg',
  },
  {
    slug: 'home-maintenance',
    nameAr: 'صيانة المنازل',
    nameEn: 'Home Maintenance',
    descriptionAr: 'سباكة، كهرباء، تكييف، صيانة أجهزة، وكشف تسربات.',
    descriptionEn:
      'Plumbing, electrical, air conditioning, appliance repair, and leak detection.',
    image: '/images/services/plumbing.jpg',
  },
  {
    slug: 'cleaning',
    nameAr: 'خدمات النظافة',
    nameEn: 'Cleaning Services',
    descriptionAr:
      'تنظيف منازل ومكاتب، مفروشات، خزانات مياه، نظافة ما بعد التشطيب ومكافحة حشرات.',
    descriptionEn:
      'Home and office cleaning, upholstery, water tanks, post-construction cleaning, and pest control.',
    image: '/images/services/home-cleaning.jpg',
  },
  {
    slug: 'moving-logistics',
    nameAr: 'النقل والخدمات اللوجستية',
    nameEn: 'Moving & Logistics',
    descriptionAr: 'نقل أثاث، تغليف، فك وتركيب، نقل مكاتب وتخزين.',
    descriptionEn:
      'Furniture moving, packing, assembly, office relocation, and storage.',
    image: '/images/services/furniture-moving.jpg',
  },
  {
    slug: 'other-services',
    nameAr: 'خدمات أخرى',
    nameEn: 'Other Services',
    descriptionAr: 'تنسيق حدائق، إدارة مرافق، وصيانة عقارات تجارية.',
    descriptionEn:
      'Landscaping, facility management, and commercial property maintenance.',
    image: '/images/services/landscaping.jpg',
  },
]
