export type ServicePriceGuideRow = {
  labelAr: string
  labelEn: string
  rangeAr: string
  rangeEn: string
}

export type ServicePriceGuide = {
  titleAr: string
  titleEn: string
  rows: ServicePriceGuideRow[]
  noteAr: string
  noteEn: string
  faqExtraAr: { q: string; a: string }[]
  faqExtraEn: { q: string; a: string }[]
}

const estimateNoteAr =
  'الأرقام تقديرية لسوق الخدمات في المملكة وتختلف حسب المدينة، مساحة العمل، المواد، ساعات الفريق، والتعقيد. اطلب عرض سعر مفصل بعد معاينة أو وصف دقيق للنطاق.'
const estimateNoteEn =
  'Figures are indicative for the Saudi market and vary by city, scope, materials, crew hours, and complexity. Request a detailed quote after a site visit or a precise scope description.'

export const servicePriceGuides: Record<string, ServicePriceGuide> = {
  'general-contracting': {
    titleAr: 'تقديرات تكلفة المقاولات العامة',
    titleEn: 'General contracting cost estimates',
    rows: [
      {
        labelAr: 'إشراف ومتابعة مشروع صغير (شقة/محل)',
        labelEn: 'PM for small project (apartment/shop)',
        rangeAr: '٨٬٠٠٠–٢٥٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 8,000–25,000 (indicative)',
      },
      {
        labelAr: 'مشروع تشطيب متوسط (فيلا/دورين)',
        labelEn: 'Mid-size finishing (villa/two floors)',
        rangeAr: '١٥٠٬٠٠٠–٤٥٠٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 150,000–450,000 (indicative)',
      },
      {
        labelAr: 'تنسيق أعمال وتراخيص واستشارات هندسية',
        labelEn: 'Coordination, permits, engineering liaison',
        rangeAr: '٥٬٠٠٠–٤٠٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 5,000–40,000 (indicative)',
      },
      {
        labelAr: 'عمولة إدارة مقاول (نسبة من قيمة الأعمال)',
        labelEn: 'Contractor management fee (% of works)',
        rangeAr: '٨٪–١٥٪ من قيمة البنود (تقديرية)',
        rangeEn: '8%–15% of line items (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      {
        q: 'هل السعر يشمل مواد البناء؟',
        a: 'عادة يُفصل سعر الإشراف والمقاولات عن توريد المواد؛ وضّح ذلك في العقد.',
      },
      {
        q: 'لماذا تختلف التقديرات بين الرياض وجدة؟',
        a: 'تأثير تكلفة العمالة، النقل، وطبيعة التربة والواجهات البحرية يغيّر بنود الأعمال.',
      },
    ],
    faqExtraEn: [
      {
        q: 'Does the price include building materials?',
        a: 'Management and contracting are often quoted separately from material supply—state this in the contract.',
      },
      {
        q: 'Why do Riyadh and Jeddah estimates differ?',
        a: 'Labor, logistics, soil, and coastal façade work change line-item costs.',
      },
    ],
  },
  'apartment-finishing': {
    titleAr: 'تقديرات تشطيب الشقق',
    titleEn: 'Apartment finishing estimates',
    rows: [
      {
        labelAr: 'تشطيب اقتصادي (دهانات وبساطة)',
        labelEn: 'Economy finish (paint, basic)',
        rangeAr: '٣٥٠–٦٥٠ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 350–650/m² (indicative)',
      },
      {
        labelAr: 'تشطيب متوسط (سيراميك وجبس خفيف)',
        labelEn: 'Mid finish (tile, light gypsum)',
        rangeAr: '٧٠٠–١٬١٠٠ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 700–1,100/m² (indicative)',
      },
      {
        labelAr: 'تشطيب فاخر (رخام ونجارة مخصصة)',
        labelEn: 'Premium (marble, custom woodwork)',
        rangeAr: '١٬٢٠٠–٢٬٥٠٠+ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 1,200–2,500+/m² (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل يشمل السعر المطبخ والدواليب؟', a: 'غالباً تُسعّر كبند منفصل حسب التصميم والمواد.' },
      { q: 'متى يرتفع السعر في الشقق القديمة؟', a: 'عند تعديل التمديدات، الهدم، أو تعويض عيوب البناء الأصلي.' },
    ],
    faqExtraEn: [
      { q: 'Are kitchens and cabinets included?', a: 'Usually priced as a separate scope by design and materials.' },
      { q: 'When do old apartments cost more?', a: 'When rerouting MEP, demolition, or fixing original defects is required.' },
    ],
  },
  'ceramic-installation': {
    titleAr: 'تقديرات تركيب السيراميك والبورسلان',
    titleEn: 'Ceramic and porcelain installation estimates',
    rows: [
      {
        labelAr: 'تركيب أرضيات عادي',
        labelEn: 'Standard floor tile install',
        rangeAr: '٤٥–٨٥ ر.س/م² (تقديرية، بدون البلاط)',
        rangeEn: 'SAR 45–85/m² labor (indicative, tile excluded)',
      },
      {
        labelAr: 'جدران حمامات وتقطيع معقد',
        labelEn: 'Bathroom walls, complex cuts',
        rangeAr: '٧٠–١٢٠ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 70–120/m² (indicative)',
      },
      {
        labelAr: 'تجهيز ميل وتسوية قبل التركيب',
        labelEn: 'Slope prep and leveling',
        rangeAr: '٢٠–٥٠ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 20–50/m² (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل سعر المتر يشمل المواد اللاصقة؟', a: 'غالباً نعم للعمل فقط؛ البلاط والمواد الفاخرة بند إضافي.' },
      { q: 'ما أثر مقاس البلاط الكبير؟', a: 'الألواح الكبيرة تحتاج خبرة وتسوية أدق وقد ترفع تكلفة العمالة.' },
    ],
    faqExtraEn: [
      { q: 'Does per-m² labor include adhesive?', a: 'Often yes for labor only; tile and premium adhesives are extra.' },
      { q: 'How do large-format tiles affect price?', a: 'They need skilled leveling and can raise labor cost.' },
    ],
  },
  'painting': {
    titleAr: 'تقديرات أعمال الدهان',
    titleEn: 'Painting work estimates',
    rows: [
      {
        labelAr: 'دهان داخلي (جدران وأسقف)',
        labelEn: 'Interior walls and ceilings',
        rangeAr: '١٢–٢٨ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 12–28/m² (indicative)',
      },
      {
        labelAr: 'دهان واجهات خارجية',
        labelEn: 'Exterior façades',
        rangeAr: '٢٥–٥٥ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 25–55/m² (indicative)',
      },
      {
        labelAr: 'معالجة تشققات وطرطشة أساس',
        labelEn: 'Crack repair and primer coat',
        rangeAr: '٨–١٨ ر.س/م² إضافية (تقديرية)',
        rangeEn: 'SAR 8–18/m² extra (indicative)',
      },
      {
        labelAr: 'دهان أبواب وخشبيات',
        labelEn: 'Doors and woodwork',
        rangeAr: '١٥٠–٤٠٠ ر.س/باب (تقديرية)',
        rangeEn: 'SAR 150–400/door (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل السعر يشمل دهانات الجودة العالية؟', a: 'حدد ماركة الدهان وعدد الطبقات في العرض.' },
      { q: 'لماذا تزيد التكلفة في الجدة والدمام؟', a: 'الرطوبة تستوجب معاجين ودهانات مناسبة للهواء المالح أو الرطب.' },
    ],
    faqExtraEn: [
      { q: 'Are premium paints included?', a: 'Specify brand and coat count in the quote.' },
      { q: 'Why is coastal painting pricier?', a: 'Humidity calls for suitable primers and paints for salty or damp air.' },
    ],
  },
  'marble-porcelain': {
    titleAr: 'تقديرات الرخام والبورسلان',
    titleEn: 'Marble and porcelain estimates',
    rows: [
      {
        labelAr: 'تركيب رخام أرضيات',
        labelEn: 'Marble floor installation',
        rangeAr: '٩٠–١٨٠ ر.س/م² (تقديرية، بدون الرخام)',
        rangeEn: 'SAR 90–180/m² labor (indicative)',
      },
      {
        labelAr: 'درج ومداخل رخام',
        labelEn: 'Marble stairs and entrances',
        rangeAr: '٢٥٠–٦٠٠ ر.س/درجة (تقديرية)',
        rangeEn: 'SAR 250–600/step (indicative)',
      },
      {
        labelAr: 'صقل وتلميع دوري',
        labelEn: 'Polishing and maintenance',
        rangeAr: '٣٥–٧٠ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 35–70/m² (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل الرخام المستورد يختلف عن المحلي؟', a: 'سعر الحجر والهالك والتركيب يتأثر بالمقاس والمصدر.' },
      { q: 'متى أحتاج عزل الرطوبة تحت الرخام؟', a: 'في الحمامات والمطابخ والأرضيات فوق البدروم.' },
    ],
    faqExtraEn: [
      { q: 'Imported vs local marble pricing?', a: 'Stone cost, waste, and install depend on size and source.' },
      { q: 'When is waterproofing needed under marble?', a: 'Bathrooms, kitchens, and slab-on-grade areas.' },
    ],
  },
  'gypsum-board': {
    titleAr: 'تقديرات الجبس والأسقف المستعارة',
    titleEn: 'Gypsum and false ceiling estimates',
    rows: [
      {
        labelAr: 'سقف جبس بسيط مسطح',
        labelEn: 'Flat gypsum ceiling',
        rangeAr: '٥٥–٩٠ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 55–90/m² (indicative)',
      },
      {
        labelAr: 'تصميم ديكور متعدد المستويات',
        labelEn: 'Multi-level decorative design',
        rangeAr: '١٠٠–١٨٠ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 100–180/m² (indicative)',
      },
      {
        labelAr: 'حوائط جبس وفواصل',
        labelEn: 'Gypsum partitions',
        rangeAr: '١٢٠–٢٠٠ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 120–200/m² (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل السعر يشمل الإضاءة المخفية؟', a: 'التمديدات الكهربائية والإضاءة غالباً بند كهرباء منفصل.' },
      { q: 'ما الفرق بين ألواح مقاومة الرطوبة؟', a: 'مطلوبة في الحمامات والمطابخ وتزيد سعر المواد قليلاً.' },
    ],
    faqExtraEn: [
      { q: 'Is hidden lighting included?', a: 'Electrical rough-in and fixtures are usually a separate electrical scope.' },
      { q: 'Moisture-resistant boards?', a: 'Required in wet rooms and slightly increase material cost.' },
    ],
  },
  'waterproofing': {
    titleAr: 'تقديرات العزل المائي',
    titleEn: 'Waterproofing estimates',
    rows: [
      {
        labelAr: 'عزل حمام أو مطبخ صغير',
        labelEn: 'Small bath or kitchen',
        rangeAr: '٢٬٥٠٠–٦٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 2,500–6,000 (indicative)',
      },
      {
        labelAr: 'عزل سطح أو بدروم',
        labelEn: 'Roof or basement slab',
        rangeAr: '٤٥–١٢٠ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 45–120/m² (indicative)',
      },
      {
        labelAr: 'معالجة تسرب قائم',
        labelEn: 'Active leak remediation',
        rangeAr: '٣٬٠٠٠–١٥٬٠٠٠+ ر.س (تقديرية)',
        rangeEn: 'SAR 3,000–15,000+ (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل الضمان يشمل إعادة العزل؟', a: 'اسأل عن مدة الضمان وما يستثنى من التلف الجانبي.' },
      { q: 'لماذا تختلف التكلفة بين المدن؟', a: 'طبيعة الأمطار، الرطوبة، وارتفاع الأسطح يغيّر النظام المعتمد.' },
    ],
    faqExtraEn: [
      { q: 'Does warranty cover redo work?', a: 'Ask warranty length and what secondary damage is excluded.' },
      { q: 'Why do cities differ?', a: 'Rain, humidity, and roof height change the system used.' },
    ],
  },
  'renovation': {
    titleAr: 'تقديرات التجديد الشامل',
    titleEn: 'Full renovation estimates',
    rows: [
      {
        labelAr: 'تجديد شقة قديمة متوسطة',
        labelEn: 'Mid-size old apartment refresh',
        rangeAr: '٨٠٬٠٠٠–١٨٠٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 80,000–180,000 (indicative)',
      },
      {
        labelAr: 'تجديد فيلا (دهانات وسيراميك وتمديدات)',
        labelEn: 'Villa refresh (paint, tile, MEP)',
        rangeAr: '١٢٠٬٠٠٠–٣٥٠٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 120,000–350,000 (indicative)',
      },
      {
        labelAr: 'هدم جزئي وإعادة تقسيم',
        labelEn: 'Partial demolition and replanning',
        rangeAr: '١٥٬٠٠٠–٤٥٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 15,000–45,000 (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل يشمل إزالة المخلفات؟', a: 'حاويات النفايات والنقل أحياناً بند إضافي في المدن الكبيرة.' },
      { q: 'متى أحتاج ترخيص بلدي؟', a: 'عند تغيير الواجهة أو الحمل الإنشائي أو التوسعات.' },
    ],
    faqExtraEn: [
      { q: 'Is debris removal included?', a: 'Dumpsters and haul-off are sometimes extra in large cities.' },
      { q: 'When is a municipal permit required?', a: 'Façade changes, structural load, or extensions.' },
    ],
  },
  'plumbing': {
    titleAr: 'تقديرات السباكة',
    titleEn: 'Plumbing estimates',
    rows: [
      {
        labelAr: 'زيارة تشخيص وأعمال بسيطة',
        labelEn: 'Diagnostic visit and minor fixes',
        rangeAr: '١٥٠–٤٥٠ ر.س (تقديرية)',
        rangeEn: 'SAR 150–450 (indicative)',
      },
      {
        labelAr: 'تبديل شبكة حمام كامل',
        labelEn: 'Full bathroom repipe',
        rangeAr: '٣٬٥٠٠–٩٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 3,500–9,000 (indicative)',
      },
      {
        labelAr: 'تركيب خزان ومنظومة ضخ',
        labelEn: 'Tank and booster pump setup',
        rangeAr: '٢٬٠٠٠–٨٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 2,000–8,000 (indicative)',
      },
      {
        labelAr: 'كشف تسرب دون حفر واسع',
        labelEn: 'Leak check without major digging',
        rangeAr: '٤٠٠–١٬٥٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 400–1,500 (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل يشمل السعر قطع الغيار؟', a: 'حدد في العرض إن كان السعر للعمالة فقط أو شاملاً الخلاطات والوصلات.' },
      { q: 'لماذا ترتفع الفاتورة في الأدوار العليا؟', a: 'ضعف الضغط قد يستلزم مضخات أو تغيير قطر المواسير.' },
    ],
    faqExtraEn: [
      { q: 'Are parts included?', a: 'State whether the quote is labor-only or includes fittings.' },
      { q: 'Why do upper floors cost more?', a: 'Low pressure may need pumps or larger pipe runs.' },
    ],
  },
  'electrical': {
    titleAr: 'تقديرات الكهرباء',
    titleEn: 'Electrical work estimates',
    rows: [
      {
        labelAr: 'نقطة إضاءة أو فيش جديد',
        labelEn: 'New light point or outlet',
        rangeAr: '١٢٠–٣٠٠ ر.س/نقطة (تقديرية)',
        rangeEn: 'SAR 120–300/point (indicative)',
      },
      {
        labelAr: 'لوحة فرعية أو تحديث قواطع',
        labelEn: 'Sub-panel or breaker upgrade',
        rangeAr: '١٬٥٠٠–٥٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 1,500–5,000 (indicative)',
      },
      {
        labelAr: 'تمديدات شقة جديدة كاملة',
        labelEn: 'Full apartment rough-in',
        rangeAr: '١٥–٣٥ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 15–35/m² (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل أحتاج تصريحاً من الشركة؟', a: 'للأحمال الكبيرة أو تغيير العداد غالباً يتطلب موافقة مزود الخدمة.' },
      { q: 'ما أثر تشطيب فاخر على السعر؟', a: 'أنظمة ذكية وإضاءة مخفية تزيد عدد النقاط والتمديدات.' },
    ],
    faqExtraEn: [
      { q: 'Is a utility permit needed?', a: 'Large loads or meter changes often need provider approval.' },
      { q: 'How does luxury finish affect cost?', a: 'Smart home and hidden lighting add points and wiring.' },
    ],
  },
  'air-conditioning': {
    titleAr: 'تقديرات التكييف',
    titleEn: 'Air conditioning estimates',
    rows: [
      {
        labelAr: 'تنظيف وصيانة وحدة سبليت',
        labelEn: 'Split unit clean and service',
        rangeAr: '١٥٠–٣٥٠ ر.س/وحدة (تقديرية)',
        rangeEn: 'SAR 150–350/unit (indicative)',
      },
      {
        labelAr: 'تركيب سبليت ١٨–٢٤ ألف وحدة',
        labelEn: 'Install 18–24k BTU split',
        rangeAr: '٤٥٠–٩٠٠ ر.س تركيب (تقديرية، بدون الجهاز)',
        rangeEn: 'SAR 450–900 install (indicative, unit excluded)',
      },
      {
        labelAr: 'شحن غاز وتشخيص تبريد',
        labelEn: 'Gas recharge and cooling diagnosis',
        rangeAr: '٢٥٠–٧٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 250–700 (indicative)',
      },
      {
        labelAr: 'عقد صيانة دوري (منزل صغير)',
        labelEn: 'Annual maintenance (small home)',
        rangeAr: '١٬٢٠٠–٢٬٨٠٠ ر.س/سنة (تقديرية)',
        rangeEn: 'SAR 1,200–2,800/year (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل السعر يشهر الجهاز؟', a: 'غالباً يُذكر سعر التركيب منفصلاً عن توريد المكيف.' },
      { q: 'لماذا تزيد تكلفة الصيانة على الساحل؟', a: 'الأملاح والرطوبة تسرّع اتساخ الملفات والصرف.' },
    ],
    faqExtraEn: [
      { q: 'Is the AC unit included?', a: 'Install labor is usually quoted separately from equipment supply.' },
      { q: 'Why is coastal service costlier?', a: 'Salt and humidity foul coils and drains faster.' },
    ],
  },
  'appliance-repair': {
    titleAr: 'تقديرات صيانة الأجهزة',
    titleEn: 'Appliance repair estimates',
    rows: [
      {
        labelAr: 'زيارة فحص (يُخصم أحياناً من الإصلاح)',
        labelEn: 'Diagnostic visit (sometimes credited)',
        rangeAr: '١٠٠–٢٥٠ ر.س (تقديرية)',
        rangeEn: 'SAR 100–250 (indicative)',
      },
      {
        labelAr: 'إصلاح غسالة أو مكيف صغير',
        labelEn: 'Washer or small AC repair',
        rangeAr: '٢٠٠–٧٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 200–700 (indicative)',
      },
      {
        labelAr: 'ثلاجة أو فرن (قطع أصلية)',
        labelEn: 'Fridge or oven (OEM parts)',
        rangeAr: '٣٥٠–١٬٨٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 350–1,800 (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل الضمان يشمل قطع الغيار؟', a: 'اسأل عن مدة ضمان العمل والقطع بعد الإصلاح.' },
      { q: 'متى يكون الاستبدال أوفر؟', a: 'عندما يتجاوز إصلاح الشاشة أو المحرك نصف قيمة جهاز بديل مشابه.' },
    ],
    faqExtraEn: [
      { q: 'Is there a parts warranty?', a: 'Ask labor and parts warranty length after repair.' },
      { q: 'When is replacement cheaper?', a: 'When major component repair nears half the cost of a comparable unit.' },
    ],
  },
  'leak-detection': {
    titleAr: 'تقديرات كشف التسربات',
    titleEn: 'Leak detection estimates',
    rows: [
      {
        labelAr: 'فحص منزلي بأجهزة استماع/حرارية',
        labelEn: 'Home scan (acoustic/thermal)',
        rangeAr: '٥٠٠–١٬٨٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 500–1,800 (indicative)',
      },
      {
        labelAr: 'تتبع تسرب بين الطوابق',
        labelEn: 'Inter-floor leak tracing',
        rangeAr: '٨٠٠–٢٬٥٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 800–2,500 (indicative)',
      },
      {
        labelAr: 'فحص شبكة حديقة أو موقف',
        labelEn: 'Yard or parking irrigation line check',
        rangeAr: '٤٠٠–١٬٢٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 400–1,200 (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل الكشف يشمل الإصلاح؟', a: 'غالباً تُسعّر مرحلة الكشف ثم يُقدّم عرض إصلاح منفصل.' },
      { q: 'لماذا تختلف التكلفة بين الفلل القديمة؟', a: 'تعدد الشقوق وصعوبة الوصول للمواسير المخفية يرفع الوقت.' },
    ],
    faqExtraEn: [
      { q: 'Is repair included in detection?', a: 'Detection is usually quoted first; repair is a second estimate.' },
      { q: 'Why are old villas costlier?', a: 'Hidden pipes and access difficulty add time.' },
    ],
  },
  'home-cleaning': {
    titleAr: 'تقديرات تنظيف المنازل',
    titleEn: 'Home cleaning estimates',
    rows: [
      {
        labelAr: 'شقة ٣ غرف (تنظيف عادي)',
        labelEn: '3-bedroom apartment (standard)',
        rangeAr: '٢٠٠–٤٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 200–400 (indicative)',
      },
      {
        labelAr: 'فيلا متوسطة (تنظيف عميق)',
        labelEn: 'Mid villa (deep clean)',
        rangeAr: '٦٠٠–١٬٢٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 600–1,200 (indicative)',
      },
      {
        labelAr: 'تنظيف بعد تجديد جزئي',
        labelEn: 'Post partial renovation clean',
        rangeAr: '٨٠٠–٢٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 800–2,000 (indicative)',
      },
      {
        labelAr: 'عقد شهري (زيارتان)',
        labelEn: 'Monthly plan (2 visits)',
        rangeAr: '٧٠٠–١٬٥٠٠ ر.س/شهر (تقديرية)',
        rangeEn: 'SAR 700–1,500/month (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل المواد التنظيفية مشمولة؟', a: 'وضّح إن كان الفريق يحضر مواداً أو تتوقع توفيرها من المنزل.' },
      { q: 'لماذا يرتفع السعر في موسم العودة من السفر؟', a: 'الطلب على التنظيف العميق بعد إغلاق المنزل يزيد في العطلات.' },
    ],
    faqExtraEn: [
      { q: 'Are cleaning products included?', a: 'Clarify if the crew brings supplies or you provide them.' },
      { q: 'Why do prices spike after travel season?', a: 'Deep cleans after long closures rise with holiday demand.' },
    ],
  },
  'office-cleaning': {
    titleAr: 'تقديرات تنظيف المكاتب',
    titleEn: 'Office cleaning estimates',
    rows: [
      {
        labelAr: 'مكتب صغير حتى ١٠٠ م²',
        labelEn: 'Small office up to 100 m²',
        rangeAr: '٣٠٠–٦٥٠ ر.س/زيارة (تقديرية)',
        rangeEn: 'SAR 300–650/visit (indicative)',
      },
      {
        labelAr: 'عقد يومي (فريق ليلي)',
        labelEn: 'Nightly crew contract',
        rangeAr: '٤٬٠٠٠–١٢٬٠٠٠ ر.س/شهر (تقديرية)',
        rangeEn: 'SAR 4,000–12,000/month (indicative)',
      },
      {
        labelAr: 'تنظيف زجاج واجهات دورية',
        labelEn: 'Periodic façade glass',
        rangeAr: '١٥–٣٥ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 15–35/m² (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل يشمل تعقيم دورات المياه؟', a: 'حدد بنود التعقيم في العقد خاصة في المواسم الوبائية.' },
      { q: 'ما أثر مساحات المستودعات المفتوحة؟', a: 'الغبار الصناعي يستلزم فلاتر ومعدات شفط أقوى.' },
    ],
    faqExtraEn: [
      { q: 'Is restroom disinfection included?', a: 'Define disinfection tasks in the contract.' },
      { q: 'How do warehouse floors affect price?', a: 'Industrial dust needs stronger vacuums and filters.' },
    ],
  },
  'upholstery-cleaning': {
    titleAr: 'تقديرات تنظيف المفروشات',
    titleEn: 'Upholstery cleaning estimates',
    rows: [
      {
        labelAr: 'كنبة ثلاثية مقاعد',
        labelEn: 'Three-seat sofa',
        rangeAr: '١٥٠–٣٢٠ ر.س (تقديرية)',
        rangeEn: 'SAR 150–320 (indicative)',
      },
      {
        labelAr: 'سجادة متوسطة (تنظيف بالبخار)',
        labelEn: 'Medium rug (steam clean)',
        rangeAr: '١٢٠–٢٨٠ ر.س (تقديرية)',
        rangeEn: 'SAR 120–280 (indicative)',
      },
      {
        labelAr: 'مجموعة مجلس كاملة',
        labelEn: 'Full majlis set',
        rangeAr: '٤٥٠–٩٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 450–900 (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'كم يستغرق التجفيف في الجدة؟', a: 'الرطوبة العالية قد تطيل التجفيف؛ اسأل عن أوقات التهوية.' },
      { q: 'هل يُزال البقع قبل التنظيف؟', a: 'البقع القديمة قد تحتاج معالجة مسبقة برسوم إضافية.' },
    ],
    faqExtraEn: [
      { q: 'Drying time in Jeddah humidity?', a: 'High humidity lengthens drying—ask about ventilation time.' },
      { q: 'Are stains pre-treated?', a: 'Old stains may need pre-treatment at extra cost.' },
    ],
  },
  'water-tank-cleaning': {
    titleAr: 'تقديرات تنظيف خزانات المياه',
    titleEn: 'Water tank cleaning estimates',
    rows: [
      {
        labelAr: 'خزان علوي بلاستيك/فيبر (منزل)',
        labelEn: 'Rooftop plastic/fiber (home)',
        rangeAr: '٣٥٠–٧٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 350–700 (indicative)',
      },
      {
        labelAr: 'خزان أرضي خرساني',
        labelEn: 'Ground concrete tank',
        rangeAr: '٦٠٠–١٬٥٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 600–1,500 (indicative)',
      },
      {
        labelAr: 'مجمع سكني (عدة خزانات)',
        labelEn: 'Residential compound (multiple tanks)',
        rangeAr: '١٬٥٠٠–٥٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 1,500–5,000 (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'كم مرة أنظف الخزان في الدمام؟', a: 'الغبار والحرارة قد تستدعي دورة أقصر من المدن الأكثر اعتدالاً.' },
      { q: 'هل التعقيم مشمول؟', a: 'تأكد من مواد التعقيم المعتمدة وعدم تأثيرها على طعم المياه.' },
    ],
    faqExtraEn: [
      { q: 'How often in Dammam?', a: 'Dust and heat may need a shorter cycle than milder cities.' },
      { q: 'Is disinfection included?', a: 'Confirm approved chemicals and taste impact.' },
    ],
  },
  'post-construction-cleaning': {
    titleAr: 'تقديرات التنظيف بعد البناء',
    titleEn: 'Post-construction cleaning estimates',
    rows: [
      {
        labelAr: 'شقة بعد التشطيب (مرحلة واحدة)',
        labelEn: 'Finished apartment (single pass)',
        rangeAr: '٨٠٠–١٬٨٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 800–1,800 (indicative)',
      },
      {
        labelAr: 'فيلا كبيرة (مرحلتان: خشن ونهائي)',
        labelEn: 'Large villa (rough + final passes)',
        rangeAr: '٣٬٠٠٠–٨٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 3,000–8,000 (indicative)',
      },
      {
        labelAr: 'إزالة غبار جبس وأسمنت',
        labelEn: 'Gypsum and cement dust removal',
        rangeAr: '٥–١٢ ر.س/م² (تقديرية)',
        rangeEn: 'SAR 5–12/m² (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل يشمل تنظيف النوافذ الخارجية؟', a: 'الواجهات العالية قد تحتاج فريقاً متخصصاً بمعدلات مختلفة.' },
      { q: 'متى أجدول التنظيف النهائي؟', a: 'بعد انتهاء الدهان والتركيبات وقبل استلام الأثاث.' },
    ],
    faqExtraEn: [
      { q: 'Is exterior glass included?', a: 'High façades may need a separate rope or lift team.' },
      { q: 'When to schedule final clean?', a: 'After paint and fixtures, before furniture delivery.' },
    ],
  },
  'pest-control': {
    titleAr: 'تقديرات مكافحة الآفات',
    titleEn: 'Pest control estimates',
    rows: [
      {
        labelAr: 'شقة — رش شامل داخلي',
        labelEn: 'Apartment — interior spray',
        rangeAr: '٢٥٠–٥٥٠ ر.س (تقديرية)',
        rangeEn: 'SAR 250–550 (indicative)',
      },
      {
        labelAr: 'فيلا مع حديقة',
        labelEn: 'Villa with garden',
        rangeAr: '٤٥٠–١٬١٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 450–1,100 (indicative)',
      },
      {
        labelAr: 'عقد ربع سنوي (منزل تجاري صغير)',
        labelEn: 'Quarterly plan (small business)',
        rangeAr: '١٬٢٠٠–٢٬٨٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 1,200–2,800 (indicative)',
      },
      {
        labelAr: 'معالجة نمل أبيض (جلسات متعددة)',
        labelEn: 'Termite treatment (multi visits)',
        rangeAr: '٢٬٠٠٠–٨٬٠٠٠+ ر.س (تقديرية)',
        rangeEn: 'SAR 2,000–8,000+ (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل الخدمة آمنة للأطفال؟', a: 'اسأل عن فترة إخلاء الغرفة بعد الرش أو الطعوم.' },
      { q: 'لماذا تتكرر الحشرات في الباحة والجوف؟', a: 'الرطوبة الموسمية والمخازن الغذائية تحتاج متابعة دورية.' },
    ],
    faqExtraEn: [
      { q: 'Is it safe for children?', a: 'Ask re-entry time after spray or bait treatments.' },
      { q: 'Why pests return in humid highlands?', a: 'Seasonal moisture and pantries need follow-up visits.' },
    ],
  },
  'furniture-moving': {
    titleAr: 'تقديرات نقل الأثاث',
    titleEn: 'Furniture moving estimates',
    rows: [
      {
        labelAr: 'شقة ٣ غرف داخل نفس المدينة',
        labelEn: '3-bed apartment, same city',
        rangeAr: '٨٠٠–١٬٨٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 800–1,800 (indicative)',
      },
      {
        labelAr: 'فيلا مع فك وتركيب أساسي',
        labelEn: 'Villa with basic disassembly',
        rangeAr: '١٬٨٠٠–٤٬٥٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 1,800–4,500 (indicative)',
      },
      {
        labelAr: 'نقل بين مدينتين (الرياض–جدة تقريباً)',
        labelEn: 'Intercity (e.g. Riyadh–Jeddah)',
        rangeAr: '٢٬٥٠٠–٦٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 2,500–6,000 (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل التغليف مشمول؟', a: 'الكرتون والفقاعات قد تُسعّر لكل غرفة أو كبند إضافي.' },
      { q: 'ما أثر الطوابق بدون مصعد؟', a: 'كل طابق إضافي أو حمل يدوي طويل قد يضيف رسوماً.' },
    ],
    faqExtraEn: [
      { q: 'Is packing included?', a: 'Boxes and wrap may be per room or an add-on.' },
      { q: 'Stairs without an elevator?', a: 'Extra floors or long carries often add fees.' },
    ],
  },
  'packing': {
    titleAr: 'تقديرات التغليف',
    titleEn: 'Packing service estimates',
    rows: [
      {
        labelAr: 'تغليف شقة صغيرة (مواد أساسية)',
        labelEn: 'Small apartment (basic materials)',
        rangeAr: '٥٠٠–١٬١٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 500–1,100 (indicative)',
      },
      {
        labelAr: 'تغليف أواني وتحف',
        labelEn: 'Kitchenware and fragile items',
        rangeAr: '٣٠٠–٨٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 300–800 (indicative)',
      },
      {
        labelAr: 'مواد تغليف فقط (بدون عمالة)',
        labelEn: 'Materials only (no labor)',
        rangeAr: '٢٠٠–٦٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 200–600 (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'من يتحمل كسر المحتويات؟', a: 'راجع بند المسؤولية في العقد عند التغليف الاحترافي.' },
      { q: 'هل أحتاج تغليفاً خاصاً للإلكترونيات؟', a: 'الشاشات والأجهزة الحساسة تستحق صناديق مبطنة إضافية.' },
    ],
    faqExtraEn: [
      { q: 'Who is liable for breakage?', a: 'Check liability clauses for professional packing.' },
      { q: 'Special packing for electronics?', a: 'Screens and delicate gear need extra cushioned boxes.' },
    ],
  },
  'furniture-assembly': {
    titleAr: 'تقديرات تركيب الأثاث',
    titleEn: 'Furniture assembly estimates',
    rows: [
      {
        labelAr: 'خزانة ملابس متوسطة',
        labelEn: 'Mid-size wardrobe',
        rangeAr: '٢٠٠–٤٥٠ ر.س (تقديرية)',
        rangeEn: 'SAR 200–450 (indicative)',
      },
      {
        labelAr: 'مطبخ جاهز (عدة وحدات)',
        labelEn: 'Ready-made kitchen modules',
        rangeAr: '٨٠٠–٢٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 800–2,000 (indicative)',
      },
      {
        labelAr: 'غرفة نوم كاملة من ايكيا/مماثل',
        labelEn: 'Full bedroom flat-pack set',
        rangeAr: '٥٠٠–١٬٢٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 500–1,200 (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل يشمل تثبيت الحائط؟', a: 'تثبيت الخزائن العالية على الجدران قد يحتاج تثبيتات إضافية.' },
      { q: 'ما إذا فُقدت قطع من الكرتون؟', a: 'تأخر الإكمال حتى استلام القطع من المورد عادةً خارج نطاق الفني.' },
    ],
    faqExtraEn: [
      { q: 'Is wall anchoring included?', a: 'Tall units may need extra fixings to studs.' },
      { q: 'Missing parts in the box?', a: 'Completion waits on supplier parts—usually outside labor scope.' },
    ],
  },
  'office-relocation': {
    titleAr: 'تقديرات نقل المكاتب',
    titleEn: 'Office relocation estimates',
    rows: [
      {
        labelAr: 'مكتب ١٥ موظفاً (أثاث وملفات)',
        labelEn: '15-staff office (furniture and files)',
        rangeAr: '٤٬٠٠٠–٩٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 4,000–9,000 (indicative)',
      },
      {
        labelAr: 'فك وتركيب محطات عمل',
        labelEn: 'Workstation disassembly/reassembly',
        rangeAr: '١٢٠–٢٥٠ ر.س/محطة (تقديرية)',
        rangeEn: 'SAR 120–250/station (indicative)',
      },
      {
        labelAr: 'نقل أجهزة سيرفر وخزائن آمنة',
        labelEn: 'Server gear and safes',
        rangeAr: '١٬٥٠٠–٤٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 1,500–4,000 (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل يمكن النقل خارج ساعات العمل؟', a: 'النقل الليلي أو نهاية الأسبوع غالباً برسوم أعلى.' },
      { q: 'من يعيد توصيل الشبكة؟', a: 'IT غالباً منفصل عن عمال النقل—نسّق الجدول بينهما.' },
    ],
    faqExtraEn: [
      { q: 'After-hours moves?', a: 'Night or weekend slots often cost more.' },
      { q: 'Who reconnects IT?', a: 'Network setup is usually separate from movers—align schedules.' },
    ],
  },
  'storage': {
    titleAr: 'تقديرات التخزين',
    titleEn: 'Storage estimates',
    rows: [
      {
        labelAr: 'وحدة ١٠–١٥ م³ (شهر)',
        labelEn: '10–15 m³ unit (month)',
        rangeAr: '٤٥٠–٩٠٠ ر.س/شهر (تقديرية)',
        rangeEn: 'SAR 450–900/month (indicative)',
      },
      {
        labelAr: 'تخزين أثاث فيلا كامل (٣–٦ أشهر)',
        labelEn: 'Full villa furniture (3–6 months)',
        rangeAr: '٣٬٥٠٠–٩٬٠٠٠ ر.س إجمالي (تقديرية)',
        rangeEn: 'SAR 3,500–9,000 total (indicative)',
      },
      {
        labelAr: 'نقل من المنزل إلى المستودع',
        labelEn: 'Home to warehouse haul',
        rangeAr: '٦٠٠–١٬٨٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 600–1,800 (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل التأمين على المحتويات مشمول؟', a: 'اسأل عن حد التغطية مقابل القيمة الإعلانية للأثاث.' },
      { q: 'ما شروط المناخ للمستودع؟', a: 'الرطوبة العالية في جدة تحتاج تهوية أو تحكم رطوبة.' },
    ],
    faqExtraEn: [
      { q: 'Is contents insurance included?', a: 'Ask coverage limits versus declared furniture value.' },
      { q: 'Climate requirements?', a: 'Humid Jeddah storage may need ventilation or dehumidification.' },
    ],
  },
  'landscaping': {
    titleAr: 'تقديرات الحدائق والتنسيق',
    titleEn: 'Landscaping estimates',
    rows: [
      {
        labelAr: 'تصميم وتنسيق حديقة فيلا صغيرة',
        labelEn: 'Small villa garden design and install',
        rangeAr: '١٥٬٠٠٠–٤٥٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 15,000–45,000 (indicative)',
      },
      {
        labelAr: 'نظام ري بالتنقيط (حديقة متوسطة)',
        labelEn: 'Drip irrigation (mid garden)',
        rangeAr: '٤٬٠٠٠–١٢٬٠٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 4,000–12,000 (indicative)',
      },
      {
        labelAr: 'صيانة دورية شهرية',
        labelEn: 'Monthly maintenance',
        rangeAr: '٨٠٠–٢٬٥٠٠ ر.س/شهر (تقديرية)',
        rangeEn: 'SAR 800–2,500/month (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل النباتات مشمولة؟', a: 'غالباً تُسعّر النباتات والتربة بنداً منفصلاً عن العمالة.' },
      { q: 'ما النباتات المناسبة لتبوك وحائل؟', a: 'المناخ الجاف يفضّل أصنافاً قليلة الاستهلاك للمياه.' },
    ],
    faqExtraEn: [
      { q: 'Are plants included?', a: 'Plants and soil are often separate from labor.' },
      { q: 'Plants for Tabuk and Hail?', a: 'Dry climates favor low-water species.' },
    ],
  },
  'facility-management': {
    titleAr: 'تقديرات إدارة المرافق',
    titleEn: 'Facility management estimates',
    rows: [
      {
        labelAr: 'مبنى تجاري صغير (إشراف شهري)',
        labelEn: 'Small commercial building (monthly oversight)',
        rangeAr: '٥٬٠٠٠–١٥٬٠٠٠ ر.س/شهر (تقديرية)',
        rangeEn: 'SAR 5,000–15,000/month (indicative)',
      },
      {
        labelAr: 'مجمع سكني (صيانة ونظافة مشتركة)',
        labelEn: 'Residential compound (shared maintenance)',
        rangeAr: '١٢–٣٥ ر.س/م²/شهر (تقديرية)',
        rangeEn: 'SAR 12–35/m²/month (indicative)',
      },
      {
        labelAr: 'عقد طوارئ ٢٤/٧ (استجابة محدودة)',
        labelEn: '24/7 limited emergency response',
        rangeAr: '٢٬٠٠٠–٨٬٠٠٠ ر.س/شهر (تقديرية)',
        rangeEn: 'SAR 2,000–8,000/month (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل يشمل قطع غيار التكييف المركزي؟', a: 'حدد سقف تكاليف القطع في العقد السنوي.' },
      { q: 'كيف يُحسب السعر في المدن الصناعية؟', a: 'قرب الجبيل والظهران يزيد طلب الصيانة الوقائية للمعدات.' },
    ],
    faqExtraEn: [
      { q: 'Are central AC parts included?', a: 'Cap parts spend in the annual contract.' },
      { q: 'Pricing in industrial cities?', a: 'Jubail and Dhahran demand more preventive equipment care.' },
    ],
  },
  'commercial-maintenance': {
    titleAr: 'تقديرات صيانة المنشآت التجارية',
    titleEn: 'Commercial maintenance estimates',
    rows: [
      {
        labelAr: 'زيارة صيانة عامة (محل أو مكتب)',
        labelEn: 'General maintenance visit (shop/office)',
        rangeAr: '٣٠٠–٨٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 300–800 (indicative)',
      },
      {
        labelAr: 'إصلاح أبواب أوتوماتيكية أو زجاج',
        labelEn: 'Automatic doors or glass repair',
        rangeAr: '٥٠٠–٢٬٥٠٠ ر.س (تقديرية)',
        rangeEn: 'SAR 500–2,500 (indicative)',
      },
      {
        labelAr: 'عقد شهري لسلسلة فروع صغيرة',
        labelEn: 'Monthly plan for small branch chain',
        rangeAr: '٨٬٠٠٠–٢٥٬٠٠٠ ر.س/شهر (تقديرية)',
        rangeEn: 'SAR 8,000–25,000/month (indicative)',
      },
    ],
    noteAr: estimateNoteAr,
    noteEn: estimateNoteEn,
    faqExtraAr: [
      { q: 'هل تشمل الصيانة الكهرباء والسباكة؟', a: 'حدد التخصصات المشمولة وتكلفة الاستدعاء خارج الدوام.' },
      { q: 'ما أثر ساعات الذروة في الرياض؟', a: 'المولات والمطاعم تفضّل أعمال الليل لتقليل الخسائر التشغيلية.' },
    ],
    faqExtraEn: [
      { q: 'Electrical and plumbing included?', a: 'Define trades covered and after-hours call-out fees.' },
      { q: 'Peak hours in Riyadh retail?', a: 'Malls and restaurants prefer night work to cut downtime.' },
    ],
  },
}

export function getServicePriceGuide(serviceSlug: string): ServicePriceGuide | undefined {
  return servicePriceGuides[serviceSlug]
}