/**
 * Editorial unique copy for /sa/{region}/{city}/{service} pages that may be indexed.
 * Template-only matrix pages (not listed here) stay noindex,follow and out of sitemap.
 */
export type SaUniquePage = {
  regionSlug: string
  citySlug: string
  serviceSlug: string
  /** Substantial Arabic intro unique to this city×service pair */
  introAr: string
  introEn: string
  pointsAr: string[]
  pointsEn: string[]
  updatedAt: string
}

function key(regionSlug: string, citySlug: string, serviceSlug: string) {
  return `${regionSlug}/${citySlug}/${serviceSlug}`
}

/** Only pages with real unique copy — expand as editors add more. */
export const saUniquePages: SaUniquePage[] = [
  {
    regionSlug: 'eastern',
    citySlug: 'dhahran',
    serviceSlug: 'water-tank-cleaning',
    updatedAt: '2026-12-06',
    introAr:
      'تنظيف خزانات المياه في الظهران يختلف عن مدن أخرى بسبب طبيعة المياه المحلية، وانتشار الخزانات العلوية في الفلل والمجمعات السكنية، وارتفاع الحرارة صيفاً التي تسرّع تكوّن الرواسب والأغشية داخل الخزان. هذه الصفحة تشرح ما يجب التحقق منه قبل التنظيف في الظهران تحديداً: نوع الخزان (خرساني/فيبر/بلاستيك)، موقع الغطاء، وعلامات العكارة أو الرائحة بعد انقطاع المياه أو أعمال السباكة في الحي.',
    introEn:
      'Water-tank cleaning in Dhahran differs from other cities because of local water conditions, rooftop tanks on villas and compounds, and summer heat that speeds sediment buildup. This page covers what to check before cleaning in Dhahran specifically.',
    pointsAr: [
      'افحص غطاء الخزان العلوي بعد العواصف الرملية الشائعة في الشرقية؛ دخول الغبار علامة مبكرة على الحاجة للتنظيف.',
      'اسأل عن طريقة التعقيم المناسبة لنوع خزانات المجمعات السكنية في الظهران دون خلط مواد تؤثر على شبكة المنزل.',
      'اربط موعد التنظيف بفحص بسيط لجودة المياه إذا لاحظت تغيّراً بعد أعمال صيانة في الحي أو المجمع.',
    ],
    pointsEn: [
      'Check rooftop lids after sandstorms common in the Eastern Province.',
      'Ask for disinfection suited to compound tank types in Dhahran.',
      'Schedule cleaning if water quality changed after nearby plumbing work.',
    ],
  },
  {
    regionSlug: 'al-baha',
    citySlug: 'al-baha',
    serviceSlug: 'pest-control',
    updatedAt: '2026-12-06',
    introAr:
      'مكافحة الحشرات في الباحة تتأثر بالمناخ الجبلي والرطوبة الموسمية وانتشار بعض الآفات حول المزارع والمنازل الريفية أكثر من المدن الساحلية. قبل اختيار أسلوب المكافحة، حدّد إن كانت المشكلة داخل المنزل أم في الحديقة والمخازن، وهل ظهرت بعد موسم أمطار أو تخزين حبوب وأعلاف. الصفحة توضّح أسئلة عملية تناسب طبيعة الباحة دون الاعتماد على نص عام لكل المدن.',
    introEn:
      'Pest control in Al Baha is shaped by mountain climate, seasonal humidity, and pests around farms and rural homes. Clarify indoor vs garden issues before choosing a method.',
    pointsAr: [
      'ركّز على نقاط دخول الرطوبة والشقوق في المباني الحجرية والقديمة الشائعة في المنطقة.',
      'ميّز بين حشرات موسمية بعد الأمطار وآفة مستمرة تحتاج تتبّع مصدر الغذاء أو الرطوبة.',
      'اطلب توضيحاً عن فترة الأمان للأطفال والحيوانات إن كان المنزل ملاصقاً لحديقة أو مزرعة.',
    ],
    pointsEn: [
      'Focus on moisture entry points common in older stone buildings.',
      'Separate seasonal pests after rain from ongoing infestations.',
      'Ask about safety windows for children and pets near gardens.',
    ],
  },
  {
    regionSlug: 'eastern',
    citySlug: 'dammam',
    serviceSlug: 'ac',
    updatedAt: '2026-12-06',
    introAr:
      'التكييف في الدمام يعمل تحت حمل حراري ورطوبة مرتفعين معظم السنة، ما يجعل انسداد الفلاتر وتسرب صرف المكيف وظهور روائح من الوحدات الداخلية أعراضاً متكررة. قبل الصيانة، فرّق بين ضعف التبريد بسبب اتساخ الوحدة وبين نقص التبريد بسبب تسرب غاز أو مشكلة كهربائية. هذه الصفحة تربط الدليل العام بسياق الدمام: الغبار البحري/الصحراوي، وأسطح الشقق والفلل، وأهمية تنظيف الصرف قبل موسم الذروة.',
    introEn:
      'AC systems in Dammam face high heat and humidity most of the year. Separate dirty-filter issues from gas leaks before booking maintenance.',
    pointsAr: [
      'نظّف أو استبدل الفلاتر بوتيرة أقصر في أحياء الدمام المعرّضة للغبار مقارنة بالمناطق الأقل تعرضاً.',
      'تحقق من تصريف المياه على الشرفات والأسطح؛ انسداد الصرف شائع مع الرطوبة العالية.',
      'وثّق صوت الوحدة الخارجية بعد العواصف؛ الاهتزاز أو الميل قد يسبق ضعف التبريد.',
    ],
    pointsEn: [
      'Change filters more often in dusty Dammam districts.',
      'Check drain lines on balconies and roofs in humid months.',
      'Note outdoor-unit noise after storms before cooling fails.',
    ],
  },
  {
    regionSlug: 'riyadh',
    citySlug: 'riyadh',
    serviceSlug: 'plumbing',
    updatedAt: '2026-12-06',
    introAr:
      'السباكة في الرياض تتأثر بضغط المياه المتفاوت بين الأحياء، وانتشار الخزانات الأرضية والعلوية، وأعمال التجديد الكثيفة في الشقق الجديدة. التسربات المخفية بعد تركيب الأرضيات، وضعف الصرف في الأدوار الأرضية، واختلاف مواسير النحاس والـ PPR من أكثر ما يحتاج توضيحاً قبل التنفيذ. الصفحة تركّز على أسئلة المالك في الرياض: متى يكفي إصلاح موضعي ومتى يلزم فحص شبكة أوسع.',
    introEn:
      'Plumbing in Riyadh is shaped by varying water pressure, tank setups, and frequent renovations. Know when a local fix is enough versus a wider network check.',
    pointsAr: [
      'اسأل عن توافق المواد مع ضغط الحي ونوع الخزان قبل استبدال مواسير ظاهرة فقط.',
      'إذا تكرر ارتفاع فاتورة المياه بدون سبب ظاهر، اطلب مسار فحص للتسربات المخفية وليس تغييراً عشوائياً للخلاطات.',
      'عند تشطيب شقة جديدة، وثّق اختبار الضغط قبل إغلاق الجدران والأرضيات.',
    ],
    pointsEn: [
      'Match materials to district pressure and tank type.',
      'Recurring unexplained bills warrant leak detection, not random mixer swaps.',
      'Document pressure tests before closing new finishes.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'jeddah',
    serviceSlug: 'water-tank-cleaning',
    updatedAt: '2026-12-06',
    introAr:
      'خزانات المياه في جدة تواجه تحدياً إضافياً بسبب الرطوبة والملوحة النسبية قرب البحر، وكثرة الخزانات على أسطح العمائر القديمة والجديدة. الرواسب والطعم المتغيّر بعد انقطاع المياه أو أعمال الشبكة في الحي يستحقان فحص الغطاء والمحابس قبل التنظيف الكامل. هذه الصفحة توضّح خصوصية جدة مقارنة بمدن داخلية أجفّ مناخاً.',
    introEn:
      'Jeddah tanks face humidity and coastal conditions. Check lids and valves after outages before a full clean.',
    pointsAr: [
      'افحص علامات التآكل حول المحابس المعدنية المعرّضة لهواء بحري رطب.',
      'تأكد أن غطاء الخزان محكم بعد التنظيف؛ دخول الرطوبة والحشرات أسرع في المناخ الساحلي.',
      'اربط التنظيف بجدول تفقد دوري أقصر إذا كان الخزان قديماً أو مكشوفاً على السطح.',
    ],
    pointsEn: [
      'Inspect corrosion around metal valves in coastal air.',
      'Seal lids tightly after cleaning — coastal humidity invites pests faster.',
      'Use a shorter inspection cycle for old rooftop tanks.',
    ],
  },
]

const byKey = new Map(
  saUniquePages.map((p) => [key(p.regionSlug, p.citySlug, p.serviceSlug), p]),
)

export function getSaUniqueContent(
  regionSlug: string,
  citySlug: string,
  serviceSlug: string,
): SaUniquePage | undefined {
  return byKey.get(key(regionSlug, citySlug, serviceSlug))
}

export function isSaIndexable(
  regionSlug: string,
  citySlug: string,
  serviceSlug: string,
): boolean {
  const page = getSaUniqueContent(regionSlug, citySlug, serviceSlug)
  return Boolean(page && page.introAr.trim().length >= 120)
}
