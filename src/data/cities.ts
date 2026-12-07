export type City = {
  slug: string
  nameAr: string
  nameEn: string
  regionSlug: string
  regionAr: string
  regionEn: string
  descriptionAr: string
  descriptionEn: string
  image: string
  featured?: boolean
  updatedAt?: string
  bodyAr?: string
  bodyEn?: string
}

const img = (id: string, w = 1400) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

const updated = '2026-12-07'

export const cities: City[] = [
  {
    slug: 'riyadh',
    nameAr: 'الرياض',
    nameEn: 'Riyadh',
    regionSlug: 'riyadh',
    regionAr: 'الرياض',
    regionEn: 'Riyadh',
    descriptionAr:
      'عاصمة صحراوية حارة وجافة بصيف طويل وغبار متكرر؛ تنتشر الفلل والعمائر الحديثة ومجمعات الشمال. أدلة الرياض تركّز على ضغط المياه المتفاوت، العزل الحراري، صيانة التكييف بعد العواصف الترابية، وتشطيب الشقق في أحياء التوسع السريع. خطط لصيانة التكييف والعزل الحراري قبل ذروة يونيو في الأحياء المكشوفة للغرب.',
    descriptionEn:
      'A hot, dry capital with long summers and dust events, mixing villas, towers, and northern compounds. Riyadh guides emphasize uneven water pressure, thermal insulation, post-storm AC care, and finishing in fast-growing districts. Plan AC and insulation service before June peaks in exposed western districts.',
    image: '/images/cities/riyadh.jpg',
    featured: true,
    updatedAt: updated,
    bodyAr:
      'في أحياء مثل الملقا والنرجس وقرطبة، تكثر الشقق الجديدة التي تحتاج فحص ضغط السباكة قبل إغلاق الأرضيات. الفلل القديمة في الشرق والشمال قد تواجه تمديدات نحاسية متآكلة أو خزانات علوية تحتاج تنظيفاً دورياً. موسم الذروة للتكييف يبدأ مبكراً؛ جدولة الصيانة قبل يونيو يقلّل أعطال التبريد في أوقات الاستخدام الأقصى.\n\nنقل العفش بين أحياء الرياض قصيرة المسافة لكنه يتأثر بمواقف الارتفاعات الضيقة وأعمال الطرق في مشاريع مترو الرياض. عند التخطيط للتشطيب أو المقاولات، راجع دليل المدينة مع صفحات الخدمة المحلية قبل الاتفاق على ميزانية غير واضحة النطاق.',
    bodyEn:
      'In districts like Al Malqa, Al Narjis, and Qurtubah, new apartments need pressure tests before floors close. Older villas in the north and east may have aging copper runs or rooftop tanks on shorter cleaning cycles. Peak cooling season starts early—book AC service before June to avoid midsummer failures.\n\nMoves within Riyadh are short but tricky around tight parking and metro roadwork. For finishing or contracting, use this city hub with local service pages before locking an unclear scope or budget.',
  },
  {
    slug: 'al-kharj',
    nameAr: 'الخرج',
    nameEn: 'Al Kharj',
    regionSlug: 'riyadh',
    regionAr: 'الرياض',
    regionEn: 'Riyadh',
    descriptionAr:
      'مدينة زراعية جنوب الرياض بحرارة شديدة ومنازل واسعة ومزارع مجاورة. صفحات الخرج تهم أصحاب الفلل والاستراحات: آبار وخزانات، مكافحة حشرات الحقول، تشطيب الملحقات، وصيانة تكييف يتحمل الغبار الريفي. طلبات الصيانة تزداد قبل موسم الحصاد وعند إعادة فتح الاستراحات بعد الصيف.',
    descriptionEn:
      'An agricultural city south of Riyadh with intense heat, spacious homes, and nearby farms. Kharj pages matter for villas and rest houses: wells and tanks, field pests, annex finishing, and dust-tolerant AC upkeep. Service demand rises before harvest and when summer chalets reopen.',
    image: img('photo-1600585154340-be6161a56a0c'),
    updatedAt: updated,
    bodyAr:
      'الخرج يجمع بين أحياء سكنية حديثة ومزارع نخيل وحقول، ما يعني دخول الحشرات والغبار الزراعي بسهولة أكبر من وسط الرياض. خزانات المياه—خصوصاً العلوية على الاستراحات—تحتاج أغطية محكمة وفحص رواسب بعد مواسم الري. التشطيب في الملحقات الريفية غالباً يفتقر لعزل حراري كافٍ؛ خطط للتكييف والعزل مبكراً.\n\nخدمات النقل من الخرج إلى الرياض شائعة للعائلات؛ اسأل عن تغطية التأمين عند نقل الأثاث الثقيل عبر طرق سريعة مفتوحة تحت الشمس.',
    bodyEn:
      'Kharj blends new neighborhoods with date farms, so agricultural dust and pests arrive more easily than in central Riyadh. Tanks—especially on weekend rest houses—need tight lids and post-irrigation sediment checks. Rural annexes often lack sufficient insulation; plan AC and thermal upgrades early.\n\nMoves to Riyadh are common—confirm insurance for heavy furniture on long open highway legs in summer heat.',
  },
  {
    slug: 'jeddah',
    nameAr: 'جدة',
    nameEn: 'Jeddah',
    regionSlug: 'makkah',
    regionAr: 'مكة المكرمة',
    regionEn: 'Makkah',
    descriptionAr:
      'مدينة ساحلية رطبة على البحر الأحمر؛ مزيج من عمائر قديمة وأبراج جديدة وواجهات مالحة. أدلة جدة تربط تآكل المعادن، فشل الدهانات الخارجية، أحمال التكييف العالية، تنظيف الخزانات على الأسطح، ونقل العفش في شوارع مزدحمة. اطلب عروض تكييف وعزل رطوبة للشرفات المطلة على البحر قبل موسم الذوبان.',
    descriptionEn:
      'A humid Red Sea city mixing old blocks, new towers, and salty air. Jeddah guides cover metal corrosion, façade paint failure, high AC load, rooftop tanks, and moving in congested streets. Get balcony AC drain and moisture quotes before peak humid months.',
    image: '/images/cities/jeddah.jpg',
    featured: true,
    updatedAt: updated,
    bodyAr:
      'الأحياء الشمالية والوسطى تختلف في عمر المباني؛ المنازل القريبة من الكورنيش ترى رطوبة أعلى وتسريع صدأ حديد التسليح في الشرفات إن أهمل العزل. خزانات الأسطح في العمائر العالية تحتاج سُلماً آمناً وغطاءً محكم بعد كل عاصفة. التكييف هنا يستهلك طاقة معظم العام؛ الصيانة الربع سنوية أنسب من جدول مدن أجف.\n\nجدة بوابة للنقل بين مكة والمدينة؛ خطط نقل العفش خارج أوقات الزحام على طريق المدينة أو الأمير ماجد، واطلب حماية إضافية للخشب من الرطوبة أثناء التحميل.',
    bodyEn:
      'Northern and central districts differ in building age; homes near the corniche see more humidity and faster balcony steel corrosion if waterproofing fails. High-rise rooftop tanks need safe access and sealed lids after storms. Cooling runs most of the year—quarterly service beats drier-city schedules.\n\nJeddah is a hub for moves toward Makkah and Madinah—avoid peak corniche traffic and ask for moisture protection when loading wood furniture.',
  },
  {
    slug: 'makkah',
    nameAr: 'مكة المكرمة',
    nameEn: 'Makkah',
    regionSlug: 'makkah',
    regionAr: 'مكة المكرمة',
    regionEn: 'Makkah',
    descriptionAr:
      'مدينة جبلية حارة بكثافة سكنية عالية وعمائر شاهقة قرب الحرم. صفحات مكة تركّز على ضغط المياه في الأدوار العليا، صرف المطابخ في الشقق المؤجرة، صيانة التكييف المكثف، والتشطيب السريع للوحدات السكنية. تنسيق أوقات العمل مع ازدحام العمائر يقلل تأخير السباكة والتكييف بين فترات الإيجار.',
    descriptionEn:
      'A hot, hilly city with dense housing and tall blocks near the Holy Mosque. Makkah pages focus on upper-floor water pressure, rental kitchen drainage, heavy-use AC, and fast apartment finishing. Coordinating access in busy towers cuts delays between rental turnovers.',
    image: '/images/cities/makkah.jpg',
    featured: true,
    updatedAt: updated,
    bodyAr:
      'الشقق المؤجرة قصيرة المدى تحتاج صيانة سريعة بين المستأجرين: دهانات مقاومة للبقع، فحص خلاطات المطبخ، وتعقيم خزانات صغيرة على الأسطح. الميل الطبيعي للمدينة يؤثر على صرف مياه الأمطار في بعض الأحياء الجبلية؛ تحقق من غرف التفتيش قبل موسم الأمطار.\n\nأعمال التكييف والسباكة غالباً تُنفَّذ ليلاً أو في أوقات هادئة لتقليل الإزعاج في العمائر المكتظة—ناقش ذلك مع المزود قبل التوقيع.',
    bodyEn:
      'Short-term rental units need quick turnarounds: stain-resistant paint, kitchen fixture checks, and disinfecting small rooftop tanks. Steep terrain affects storm drainage in hillside districts—inspect cleanouts before rainy season.\n\nPlumbing and AC jobs often run at night or quiet hours in packed buildings—confirm timing with your provider up front.',
  },
  {
    slug: 'taif',
    nameAr: 'الطائف',
    nameEn: 'Taif',
    regionSlug: 'makkah',
    regionAr: 'مكة المكرمة',
    regionEn: 'Makkah',
    descriptionAr:
      'منتجع جبلي أبرد نسبياً مع أمطار صيفية ومزارع واستراحات. أدلة الطائف تشمل عزل الرطوبة بعد المطر، صيانة الحدائق والري، دهانات الواجهات الحجرية، ومكافحة حشرات تظهر مع ارتفاع الرطوبة الموسمية. الاستراحات الجبلية تحتاج غالباً فحص تسربات ودهانات مقاومة للعفن بعد الأمطار.',
    descriptionEn:
      'A cooler highland resort with summer rain, farms, and chalets. Taif guides cover post-rain moisture, garden irrigation, stone façades, and seasonal humidity pests. Mountain chalets often need leak checks and mold-resistant paint after rain.',
    image: img('photo-1416879595882-3373a0480b5b'),
    updatedAt: updated,
    bodyAr:
      'الاستراحات على المرتفعات قد تُغلق شهوراً؛ قبل العودة خطط لتنظيف عميق، فحص تسربات الأسقف، وإزالة العفن المحتمل في الحمامات غير المهواة. مزارع الورد والفواكه تجذب نحل وحشرات؛ مكافحة آمنة للأسر المقيمة بجانب الحقول ضرورة.\n\nالتكييف في الطائف يعمل بكثافة في الصيف لكن بشكل أقل من الساحل؛ لا يزال تنظيف الفلاتر بعد الغبار الجبلي مهماً.',
    bodyEn:
      'Mountain chalets sit closed for months—before reopening, plan deep cleaning, roof leak checks, and bathroom mold control if ventilation was off. Rose and fruit farms attract bees and pests; choose family-safe treatments near fields.\n\nAC still runs hard in summer, though less than on the coast—filter cleaning after mountain dust events remains essential.',
  },
  {
    slug: 'madinah',
    nameAr: 'المدينة المنورة',
    nameEn: 'Madinah',
    regionSlug: 'madinah',
    regionAr: 'المدينة المنورة',
    regionEn: 'Madinah',
    descriptionAr:
      'مدينة حارة جافة مع أحياء تاريخية وتوسعات حديثة حول المسجد النبوي. صفحات المدينة تغطي الغبار والتكييف، تجديد المنازل القديمة، تنظيف الوحدات المؤجرة، ونقل العفش بين أحياء العوالي والمناطق المركزية. الموسم الزائري يرفع الطلب على التنظيف السريع وصيانة المكيفات في الشقق القريبة من المركز.',
    descriptionEn:
      'A hot, dry city with heritage quarters and new growth around the Prophet’s Mosque. Madinah pages cover dust and AC, old-home upgrades, rental cleans, and moves between Awali and central districts. Visitor seasons spike quick cleans and AC service near central districts.',
    image: '/images/cities/madinah.jpg',
    featured: true,
    updatedAt: updated,
    bodyAr:
      'المنازل التراثية القريبة من المركز قد تحتاج سباكة حذرة تحافظ على الجدران السميكة، بينما الأحياء الجديدة في الشمال تطلب تشطيبات حديثة وعزل حراري أعلى. الغبار بعد رياح الشمال يملأ فلاتر التكييف خلال أيام قليلة في الصيف.\n\nخدمات النقل محلية غالباً بين أحياء قريبة لكنها تتطلب تنسيقاً مع مواقف العمائر المزدحمة قرب المناطق الحساسة—احجز وقتاً يسمح بتحميل هادئ.',
    bodyEn:
      'Heritage homes near the center need careful plumbing that respects thick walls, while northern new districts want modern finishes and stronger insulation. Northern dust can clog AC filters within days each summer.\n\nLocal moves are usually short but need coordination with crowded building parking near sensitive areas—book a window that allows calm loading.',
  },
  {
    slug: 'dammam',
    nameAr: 'الدمام',
    nameEn: 'Dammam',
    regionSlug: 'eastern',
    regionAr: 'الشرقية',
    regionEn: 'Eastern Province',
    descriptionAr:
      'عاصمة الشرقية على الخليج؛ حرارة ورطوبة وغبار بحري يثقل التكييف والدهانات. أدلة الدمام تهم الفلل والشقق في أحياء مثل الشاطئ وفردوس: صيانة مكيفات، كشف تسربات، تنظيف خزانات، ومقاولات تشطيب للوحدات الجديدة. روابط الخدمة مع الخبر والظهران شائعة؛ قارن العروض حسب النطاق لا اسم المدينة فقط.',
    descriptionEn:
      'Eastern Province capital on the Gulf—heat, humidity, and coastal dust stress AC and paint. Dammam guides target villas and apartments in beach-side districts: HVAC service, leaks, tanks, and new-unit finishing. Khobar and Dhahran coverage is common—compare quotes by scope, not city label alone.',
    image: '/images/cities/dammam.jpg',
    featured: true,
    updatedAt: updated,
    bodyAr:
      'قرب الميناء والمناطق الصناعية يرفع ترسب الأملاح على الوحدات الخارجية؛ يُفضّل غسل المكثفات ومراجعة طلاء الحديد دورياً. الشقق في الأبراج الساحلية تعاني أحياناً من رطوبة داخلية إذا أُهمل عزل الحمامات أو انسد صرف المكيف.\n\nنقل العفش بين الدمام والخبر والظهران شائع جداً؛ قارن عروض النقل حسب عدد الطوابق والتغليف وليس المسافة وحدها.',
    bodyEn:
      'Port and industrial proximity deposits salt on outdoor units—rinse condensers and touch up metal paint regularly. Coastal tower flats may show indoor humidity if baths are poorly sealed or AC drains clog.\n\nMoves among Dammam, Khobar, and Dhahran are everyday—compare quotes by floors, packing, and crew, not distance alone.',
  },
  {
    slug: 'khobar',
    nameAr: 'الخبر',
    nameEn: 'Khobar',
    regionSlug: 'eastern',
    regionAr: 'الشرقية',
    regionEn: 'Eastern Province',
    descriptionAr:
      'مدينة ساحلية راقية بأبراج سكنية ومكاتب وواجهات بحرية. صفحات الخبر تركّز على تنظيف المكاتب، صيانة الواجهات الزجاجية، تكييف الشقق العالية، ونقل العفش لأصحاب العقود القصيرة في أحياء الكورنيش. الشقق المطلة على الخليج تحتاج صيانة دورية للنوافذ والشرفات من الملوحة.',
    descriptionEn:
      'An upscale seaside city of residential towers, offices, and Gulf views. Khobar pages emphasize office cleaning, façade glass care, high-rise AC, and moves for short-stay corniche leases. Gulf-view flats need periodic balcony and window care against salt.',
    image: img('photo-1600585154526-990dced4db0d'),
    updatedAt: updated,
    bodyAr:
      'المكاتب على طريق الملك عبدالعزيز تحتاج عقود نظافة ليلية لتفادي توقف العمل؛ حدد بنود التعقيم والزجاج. الشقق المطلة على البحر ترى ضباباً ملحياً يؤثر على الدهان الخارجي للشرفات—استخدم دهانات مقاومة للملح عند التجديد.\n\nمواقف الأبراج ضيقة؛ ناقش مع شركة النقل استخدام المصاعد الخدمة وأوقات التحميل المسموحة من إدارة المبنى.',
    bodyEn:
      'Offices on King Abdulaziz Road often need night cleaning contracts—define disinfection and glass tasks. Sea-view flats get salty mist that attacks balcony paint—specify marine-grade coatings on refresh projects.\n\nTower parking is tight—confirm service elevators and building-approved loading slots with movers.',
  },
  {
    slug: 'dhahran',
    nameAr: 'الظهران',
    nameEn: 'Dhahran',
    regionSlug: 'eastern',
    regionAr: 'الشرقية',
    regionEn: 'Eastern Province',
    descriptionAr:
      'مدينة مخططة بمجمعات سكنية واسعة وحدائق ومبانٍ ذات معايير صيانة منظمة. أدلة الظهران تناسب الفلل داخل المجمعات: تنظيف خزانات علوية، عقود صيانة دورية، مكافحة آفات الحدائق، وتشطيب الملحقات. مجمعات سكنية منظمة تتطلب تنسيق دخول المقاولين ومواعيد صيانة خزانات علوية مجدولة.',
    descriptionEn:
      'A planned city of compounds, parks, and regulated upkeep. Dhahran guides fit compound villas: rooftop tanks, scheduled maintenance, garden pests, and annex finishing. Gated compounds need contractor access rules and scheduled rooftop tank upkeep.',
    image: img('photo-1600566753086-00f18fb6b3ea'),
    updatedAt: updated,
    bodyAr:
      'المجمعات السكنية تفرض أحياناً مواعيد دخول للمقاولين؛ اطلب من مزود الخدمة التنسيق مع الأمن قبل يوم المعاينة. الخزانات المشتركة أو المتعددة في الفلل الكبيرة تحتاج سجلات تنظيف واضحة.\n\nالظهران أقل ازدحاماً من الدمام لكن الطقس مشابه—لا تؤجل صيانة التكييف قبل دخول رطوبة الخليج في أواخر الربيع.',
    bodyEn:
      'Compounds may gate contractor entry—have your provider coordinate with security before survey day. Large villas with multiple tanks need clear cleaning logs.\n\nDhahran is less congested than Dammam but shares the climate—do not defer AC service before Gulf humidity rises in late spring.',
  },
  {
    slug: 'jubail',
    nameAr: 'الجبيل',
    nameEn: 'Jubail',
    regionSlug: 'eastern',
    regionAr: 'الشرقية',
    regionEn: 'Eastern Province',
    descriptionAr:
      'مدينة صناعية وسكنية على الخليج بجو رطب وعمالة متنوعة. صفحات الجبيل تخدم المنازل في الجبيل البلد والصناعية: صيانة وحدات التكييف من أملاح البحر، تشطيب شقق العمالة، ونقل أثاث للعائلات المنتقلة مع العقود. الوحدات المفروشة للإيجار القصير تحتاج صيانة سريعة بين المستأجرين وبعد الغبار الصناعي.',
    descriptionEn:
      'An industrial and residential Gulf city with humid air and a mobile workforce. Jubail pages serve homes in old and industrial Jubail: salt-stressed AC, workforce housing finishes, and contract-related moves. Furnished short lets need fast turnarounds and post-industrial dust cleaning.',
    image: img('photo-1541888946425-d81bb19240f5'),
    updatedAt: updated,
    bodyAr:
      'القرب من المنشآت الصناعية يعني غباراً ناعماً قد يدخل الفلاتر والشقوق؛ خطط لتنظيف دوري للمكيفات والنوافذ. الوحدات المفروشة للإيجار القصير تحتاج صيانة سريعة ودهانات متينة.\n\nإذا انتقلت للعمل في الجبيل من مدينة أخرى، اطلب عرض نقل يشمل التخزين المؤقت في الدمام أو الجبيل حسب توفر المستودعات.',
    bodyEn:
      'Industrial proximity brings fine particulates into filters and gaps—schedule periodic AC and window cleaning. Furnished short-lease units need durable paint and fast maintenance turnovers.\n\nIf you relocate for work from another city, ask movers for interim storage options in Jubail or Dammam depending on warehouse availability.',
  },
  {
    slug: 'ahsa',
    nameAr: 'الأحساء',
    nameEn: 'Al Ahsa',
    regionSlug: 'eastern',
    regionAr: 'الشرقية',
    regionEn: 'Eastern Province',
    descriptionAr:
      'واحة تاريخية بحاضرة الاحساء حارة رطبة ونخيل ومزارع ومنازل تقليدية ومحدثة. أدلة الأحساء تهم إصلاح الجدران الطينية والجص، أنظمة ري الحدائق، مكافحة آفات المخازن، وصيانة المسابح في الفلل. الفلل ذات المسابح والمزارع القريبة تحتاج متابعة ريّ ومكافحة آفات مخازن بشكل دوري.',
    descriptionEn:
      'A historic oasis with humid heat, palms, farms, and both traditional and modern homes. Al Ahsa guides cover mud and plaster repair, garden irrigation, pantry pests, and villa pool upkeep. Villas with pools and nearby farms need irrigation checks and pantry pest prevention.',
    image: img('photo-1504307651254-35680f356dfd'),
    updatedAt: updated,
    bodyAr:
      'المنازل التقليدية تحتاج فرقاً تفهم التهوية والعزل دون إتلاف الجدران السميكة. مياه الآبار والشبكة تختلف جودتها بين القرى؛ تنظيف الخزانات والفلاتر المنزلية شائع قبل موسم الصيف.\n\nالأحساء تمتد جغرافياً؛ وضّح الحي بدقة عند طلب سباك أو فني تكييف لتجنب تأخير الوصول.',
    bodyEn:
      'Traditional houses need crews who understand breathable walls without damaging thick masonry. Well and network water quality varies by village—tank and point-of-use filter cleaning spikes before summer.\n\nAl Ahsa sprawls—pin your district accurately when booking plumbers or AC techs to avoid arrival delays.',
  },
  {
    slug: 'abha',
    nameAr: 'أبها',
    nameEn: 'Abha',
    regionSlug: 'asir',
    regionAr: 'عسير',
    regionEn: 'Asir',
    descriptionAr:
      'عاصمة الضباب الجبلية بمناخ معتدل وأمطار وضباب كثيف. صفحات أبها تركّز على عزل الرطوبة في الفلل الحجرية، صيانة الأسقف المائلة، دهانات مقاومة للعفن، وحدائق منحدرة تحتاج ريّاً وصيانة آمنة. الضباب والأمطار يفرضان عزل نوافذ جيداً وصيانة أسقف حجرية بين الشتاء والصيف.',
    descriptionEn:
      'A misty highland capital with moderate temperatures, rain, and fog. Abha pages focus on moisture control in stone villas, sloped roofs, mold-resistant paint, and terraced garden irrigation. Fog and rain demand tight window seals and stone roof care between seasons.',
    image: '/images/cities/abha.jpg',
    featured: true,
    updatedAt: updated,
    bodyAr:
      'الضباب اليومي يرفع الرطوبة داخل المنازل غير المهواة جيداً؛ شغّل الشفاطات وافحص العازل حول النوافذ قبل الشتاء. الطرق الجبلية تؤخر أحياناً وصول فرق النقل—احجز نقل عفش مع هامش يوم إضافي في موسم الأمطار.\n\nالتكييف يُستخدم أقل من السهلان لكن التدفئة أو الأجهزة في الطوابق العليا قد تحتاج صيانة بعد موجات البرد.',
    bodyEn:
      'Daily fog raises indoor humidity in poorly ventilated rooms—run exhaust fans and check window seals before winter. Mountain roads can delay movers—book furniture transport with an extra weather day in rainy season.\n\nCooling is lighter than on the plains, but upstairs heating units may need service after cold snaps.',
  },
  {
    slug: 'khamis-mushait',
    nameAr: 'خميس مشيط',
    nameEn: 'Khamis Mushait',
    regionSlug: 'asir',
    regionAr: 'عسير',
    regionEn: 'Asir',
    descriptionAr:
      'مدينة سهلية قريبة من أبها بحر صيف حار وشقق وعمائر للعائلات والعسكريين. أدلة خميس مشيط تشمل صيانة التكييف المكثف صيفاً، دهانات الواجهات، نقل الأثاث بين الأحياء الجنوبية، ومقاولات بسيطة للملحقات. الحر الصيفي أشد من الجبل المجاور؛ جدولة تنظيف المكيفات قبل يوليو أولوية للعائلات.',
    descriptionEn:
      'A plains city near Abha with hot summers and family and military housing blocks. Khamis Mushait guides cover heavy summer AC use, façade paint, local moves, and small annex contracting. Summers run hotter than nearby highlands—book AC cleaning before July.',
    image: '/images/cities/khamis-mushait.jpg',
    updatedAt: updated,
    bodyAr:
      'الصيف هنا أشد حرارة من أبها؛ وحدات التكييف تعمل ساعات طويلة وتحتاج تنظيف ملفات وصرف قبل يوليو. الأحياء العسكرية قد تفرض إجراءات دخول للمقاولين—جهّز هوية الزائر مسبقاً.\n\nالتشطيب في الشقق الحديثة غالباً يفتقر لخزائن مطبخ مخصصة؛ خطط لنجارة أو مقاول تشطيب بعد الاستلام.',
    bodyEn:
      'Summers run hotter than Abha—units work long hours and need coil and drain service before July. Military districts may require visitor badges for contractors—prepare ID early.\n\nNew flats often ship without custom kitchens—plan carpentry or finishing after handover.',
  },
  {
    slug: 'buraydah',
    nameAr: 'بريدة',
    nameEn: 'Buraydah',
    regionSlug: 'al-qassim',
    regionAr: 'القصيم',
    regionEn: 'Al Qassim',
    descriptionAr:
      'قلب القصيم بمناخ قاري حار صيفاً وبارد شتاءً ومزارع نخيل. صفحات بريدة تهم الفلل الواسعة: عزل أسقف، سقاية الحدائق، تنظيف مكيفات صحراوية، تشطيب داخلي، ونقل عفش بين أحياء النخيل والرفيعة. موسم التمور يزيد طلب التخزين والنظافة العميق للمخازن والمجالس قبل الاستقبال.',
    descriptionEn:
      'Al Qassim’s hub with continental heat, cool winters, and palm farms. Buraydah pages suit spacious villas: roof insulation, garden irrigation, desert-dust AC cleaning, interior finishing, and moves across palm districts. Date season raises storage, deep pantry cleans, and majlis prep demand.',
    image: '/images/cities/buraydah.jpg',
    featured: true,
    updatedAt: updated,
    bodyAr:
      'الغبار القصيمي يغطي الواجهات خلال أيام الرياح؛ الدهان الخارجي الجيد يقلل إعادة الطلاء كل عامين. المزارع القريبة تعني زوار حشرات موسميين—مكافحة وقائية قبل تخزين التمور.\n\nالمياه الجوفية والخزانات الأرضية شائعة؛ سجّل مواعيد تنظيف الخزان مع فحص المضخات قبل ذروة الاستهلاك.',
    bodyEn:
      'Qassim dust coats façades during wind events—quality exterior paint stretches repaint cycles. Nearby farms bring seasonal pests—preventive treatment before date storage helps.\n\nGround tanks and wells are common—log tank cleaning alongside pump checks before peak demand.',
  },
  {
    slug: 'unaizah',
    nameAr: 'عنيزة',
    nameEn: 'Unaizah',
    regionSlug: 'al-qassim',
    regionAr: 'القصيم',
    regionEn: 'Al Qassim',
    descriptionAr:
      'مدينة تجارية نشطة شمال بريدة بأسواق ومباني مختلطة. أدلة عنيزة تركّز على صيانة المحلات والشقق فوق الأدوار التجارية، تكييف الأجهزة القديمة، دهانات داخلية سريعة، ونقل بضائع خفيفة وأثاث مكاتب. الأسواق المركزية تولد طلباً على صيانة محلات وشقق علوية بتهوية جيدة للمطابخ.',
    descriptionEn:
      'A lively commercial city north of Buraydah with markets and mixed-use buildings. Unaizah guides focus on shop and upper-floor flat maintenance, aging AC units, quick interior paint, and light goods or office moves. Downtown markets drive shop fixes and upper-floor flats with kitchen ventilation needs.',
    image: img('photo-1600585154340-be6161a56a0c'),
    updatedAt: updated,
    bodyAr:
      'الوحدات فوق المحلات تحتاج عزل صوتي ورطوبة جيداً من أعمال المطابخ التجارية بالأسفل. ساعات العمل المسائية للمحلات تتطلب صيانة كهرباء دون قطع التيار في أوقات الذروة—ناقش الجدول مع الكهربائي.\n\nعنيزة مركز تسوق للقرى المحيطة؛ عروض النقل من المدينة إلى المزارع القريبة شائعة في موسم الحصاد.',
    bodyEn:
      'Flats above retail need sound and moisture control from ground-floor kitchens. Evening shop hours mean electrical work should avoid peak trading—agree schedules with your electrician.\n\nUnaizah supplies surrounding villages—moves out to nearby farms spike during harvest season.',
  },
  {
    slug: 'ar-rass',
    nameAr: 'الرس',
    nameEn: 'Ar Rass',
    regionSlug: 'al-qassim',
    regionAr: 'القصيم',
    regionEn: 'Al Qassim',
    descriptionAr:
      'مدينة زراعية في غرب القصيم بمنازل منخفضة ومزارع. صفحات الرس تشمل سباكة الآبار والخزانات، صيانة مضخات الري، تشطيب الملحقات الريفية، ومكافحة آفات الحبوب في المخازن المنزلية. آبار ومضخات الري تحتاج فحصاً موسمياً مع شبكة المنزل لتجنب أعطال صيفية مفاجئة.',
    descriptionEn:
      'A western Qassim farm town with low-rise homes. Ar Rass pages cover well and tank plumbing, irrigation pumps, rural annex finishing, and grain-storage pests. Wells and irrigation pumps need seasonal checks alongside home plumbing.',
    image: img('photo-1448630360428-65456885c650'),
    updatedAt: updated,
    bodyAr:
      'كثير من المنازل تعتمد على خزانات أرضية كبيرة؛ تنظيفها قبل صيف الاستهلاك العالي يمنع رواسب في المطبخ. المضخات الزراعية قد تشارك الكهرباء مع المنزل—افصل الأحمال عند الصيانة.\n\nفرق الخدمة قد تأتي من بريدة أو عنيزة؛ احسب وقتاً إضافياً للوصول عند الطقس العاصف.',
    bodyEn:
      'Many homes rely on large ground tanks—clean them before summer peak use to avoid kitchen sediment. Farm pumps may share circuits with the house—isolate loads during service.\n\nCrews often travel from Buraydah or Unaizah—add travel time during stormy weather.',
  },
  {
    slug: 'al-bukayriyah',
    nameAr: 'البكيرية',
    nameEn: 'Al Bukayriyah',
    regionSlug: 'al-qassim',
    regionAr: 'القصيم',
    regionEn: 'Al Qassim',
    descriptionAr:
      'مدينة سكنية هادئة وسط القصيم بين المزارع. أدلة البكيرية تناسب صيانة الفلل المتوسطة: دهان دوري، تبريد مركزي أو سبليت، تنظيف منازل قبل المناسبات، ونقل أثاث للعائلات المنتقلة من المدن الكبرى. العائلات القادمة من مدن أكبر يبحثون عن تشطيب هادئ وتكلفة نقل معقولة من الرياض.',
    descriptionEn:
      'A quiet central Qassim town amid farms. Al Bukayriyah guides fit mid-size villa care: periodic paint, central or split cooling, pre-event cleaning, and moves for families relocating from larger cities. Relocating families often want calm finishing schedules and fair Riyadh haul quotes.',
    image: img('photo-1600566753190-17f0baa2a6c3'),
    updatedAt: updated,
    bodyAr:
      'المناخ مشابه لبريدة لكن الطلب على المقاولين أقل ازدحاماً—قد تحصل على مواعيد أسرع للتشطيب في منتصف الأسبوع. الفلل الجديدة أحياناً بدون أسوار نهائية؛ خطط لأعمال حديد ودهان خارجي بعد اكتمال البناء.\n\nالنقل من الرياض إلى البكيرية شائع للتقاعد؛ اطلب تغليفاً محكمّاً للأثاث خشبي ضد الغبار في الطريق.',
    bodyEn:
      'Climate matches Buraydah but contractors are less booked—midweek finishing slots may be easier. New villas sometimes ship without final fencing—plan metal and exterior paint after the shell completes.\n\nRetirees often move from Riyadh—request tight wrap on wood furniture against highway dust.',
  },
  {
    slug: 'hail',
    nameAr: 'حائل',
    nameEn: 'Hail',
    regionSlug: 'hail',
    regionAr: 'حائل',
    regionEn: 'Hail',
    descriptionAr:
      'مدينة صحراوية شمالية بشتاء بارد وصيف حار ورياح قوية. صفحات حائل تهم العزل الحراري، صيانة أسقف الفلل الواسعة، تكييف يتحمل الغبار، تشطيب استقبال الضيوف، ونقل بين أحياء النقرة وسماح. الرياح القوية تستدعي تثبيت أغطية أسقف ومراجعة دهان الواجهات بعد كل عاصفة رملية.',
    descriptionEn:
      'A northern desert city with cold winters, hot summers, and strong wind. Hail pages cover thermal insulation, wide villa roof care, dust-ready AC, majlis finishing, and moves across Naqrah and Samah districts. Strong winds call for roof sheet fastening and façade paint checks after storms.',
    image: img('photo-1503387762-592deb58ef4e'),
    updatedAt: updated,
    bodyAr:
      'شتاء حائل قد يُجمّد مواسير خارجية غير معزولة؛ افحص العزل قبل أول موجة برد. الصيف يجلب غباراً من الصحراء المفتوحة—فلاتر التكييف تحتاج استبدالاً أسرع من الساحل.\n\nالاستقبالات الواسعة تستهلك ميزانية تشطيب كبيرة؛ قسّم الأعمال إلى مراحل (كهرباء وأسقف ثم ديكور) لتسهيل المتابعة.',
    bodyEn:
      'Hail winters can freeze exposed outdoor piping—check insulation before the first cold front. Summer desert dust clogs filters faster than coastal air—shorten replacement intervals.\n\nLarge majlis rooms dominate finish budgets—phase work (MEP and ceilings before décor) for easier oversight.',
  },
  {
    slug: 'tabuk',
    nameAr: 'تبوك',
    nameEn: 'Tabuk',
    regionSlug: 'tabuk',
    regionAr: 'تبوك',
    regionEn: 'Tabuk',
    descriptionAr:
      'بوابة الشمال بمناخ جاف وشتويات باردة ومشاريع سكنية جديدة قرب نيوم. أدلة تبوك تشمل عزل الحرارة والبرد، صيانة مكيفات في الصيف الحار، دهانات مقاومة للأشعة، ونقل العفش للمنتقلين من مناطق أخرى. المسكن الجديد قرب المشاريع الشمالية يحتاج عزل حراري وبرد قبل صيف الجوف القادم.',
    descriptionEn:
      'Northern gateway with dry climate, cool winters, and new housing near NEOM projects. Tabuk guides include heat and cold insulation, summer AC service, UV-resistant paint, and relocation moves. New northern housing needs heat and cold insulation before the next desert summer.',
    image: img('photo-1600518464441-9154a4dea21b'),
    updatedAt: updated,
    bodyAr:
      'الرياح الشمالية القوية ترفع الغبار وتُضعف الواجهات غير المعالجة؛ اختر دهانات خارجية مرنة. المشاريع الجديدة قد تواجه تأخير توريد فرق التشطيب—احجز مبكراً قبل موسم الانتقال الصيفي.\n\nالقرب من المشاريع الكبرى يزيد الطلب على السكن المؤقت؛ التخزين قصير المدى خيار شائع أثناء انتظار اكتمال الفيلا.',
    bodyEn:
      'Strong northerlies lift dust and crack weak façades—use flexible exterior coatings. New housing estates may face crew shortages—book finishing early before summer relocation season.\n\nMajor projects boost temporary housing demand—short storage is common while villas complete.',
  },
  {
    slug: 'jazan',
    nameAr: 'جازان',
    nameEn: 'Jazan',
    regionSlug: 'jazan',
    regionAr: 'جازان',
    regionEn: 'Jazan',
    descriptionAr:
      'مدينة جنوبية رطبة على البحر الأحمر بأمطار موسمية ومباني خرسانية ومزارع. صفحات جازان تركّز على عزل الرطوبة والملوحة، صيانة التكييف المستمر، كشف التسربات بعد الأمطار، ومكافحة حشرات ما بعد الموسم المطري. بعد الأمطار افحص الأسطح والنوافذ فوراً لأن التسربات تظهر بسرعة في المناخ الرطب.',
    descriptionEn:
      'A humid southern Red Sea city with seasonal rain, concrete builds, and farms. Jazan pages emphasize moisture and salt control, year-round AC, post-rain leak checks, and rainy-season pests. After rain, inspect roofs and frames quickly—leaks show fast in humid air.',
    image: img('photo-1581578731548-c64695cc6952'),
    updatedAt: updated,
    bodyAr:
      'أمطار جازان قد تكشف تسربات كانت مخفية في الصيف؛ افحص الأسطح والنوافذ بعد أول هطول. الملوحة تؤثر على الحديد في الشرفات والأسوار—الصيانة الوقائية أرخص من الاستبدال.\n\nالزراعة القريبة تعني نقل أثاث من المدينة إلى القرى بشكل متكرر؛ اطلب عربات مغطاة لحماية الأقمشة من الرطوبة.',
    bodyEn:
      'Jazan rains expose summer-hidden leaks—inspect roofs and window frames after the first downpour. Salt attacks balcony and fence steel—preventive care beats replacement.\n\nFarm country nearby drives frequent city-to-village moves—ask for covered trucks to protect upholstery from humidity.',
  },
  {
    slug: 'najran',
    nameAr: 'نجران',
    nameEn: 'Najran',
    regionSlug: 'najran',
    regionAr: 'نجران',
    regionEn: 'Najran',
    descriptionAr:
      'مدينة حدودية جنوبية حارة بعمارة طينية تراثية وحجرية حديثة. أدلة نجران تشمل ترميم الجدران التقليدية، تبريد مكثف في الصيف، دهانات تعكس الحرارة، صيانة أبار منزلية، ونقل بين الأحياء القديمة والجديدة. المباني الطينية تحتاج فرق ترميم متخصصة قبل أي دهان أو تمديدات حديثة.',
    descriptionEn:
      'A hot southern border city with heritage mud architecture and modern stone builds. Najran guides cover traditional wall repair, intense summer cooling, heat-reflective paint, home wells, and old-to-new district moves. Mud heritage walls need specialist repair before modern paint or wiring.',
    image: img('photo-1562259949-e8e7689d7828'),
    updatedAt: updated,
    bodyAr:
      'المنازل الطينية تحتاج مواد ترميم متوافقة مع البناء الأصلي—تجنب الأسمنت العادي فوق الطين دون استشارة. الصيف شديد؛ وحدات التكييف القديمة تستهلك كهرباء عالية إن أُهمل تنظيفها.\n\nالأحياء القديمة ضيقة للشاحنات؛ ناقش حجم المركبة مع شركة النقل أو استخدم نقل متعدد المراحل.',
    bodyEn:
      'Mud homes need compatible repair materials—avoid plain cement over mud without expert advice. Summers are harsh—neglected AC units spike power use.\n\nOld quarters restrict truck access—confirm vehicle size or plan staged hand-carry segments with movers.',
  },
  {
    slug: 'al-baha',
    nameAr: 'الباحة',
    nameEn: 'Al Baha',
    regionSlug: 'al-baha',
    regionAr: 'الباحة',
    regionEn: 'Al Baha',
    descriptionAr:
      'مدينة جبلية خضراء بشتاء بارد وضباب ورطوبة في الأودية. صفحات الباحة تهم الفلل الحجرية: عزل رطوبة، صيانة سقوف الألواح، مكافحة آفات بعد الأمطار، حدائق منحدرة، وتشطيب استراحات نهاية الأسبوع. الاستراحات على المنحدرات تحتاج صيانة أنظمة ريّ آمنة ومكافحة آفات بعد الرطوبة الليلية.',
    descriptionEn:
      'A green mountain city with cold winters, fog, and valley humidity. Al Baha pages target stone villas: damp proofing, sheet roofs, post-rain pests, sloped gardens, and weekend chalet finishing. Hillside chalets need safe irrigation upkeep and post-fog pest prevention.',
    image: img('photo-1416879595882-3373a0480b5b'),
    updatedAt: updated,
    bodyAr:
      'الأودية المحيطة ترفع الرطوبة ليلاً؛ استخدم دهانات مقاومة للعفن في الحمامات والملابس. الحرائق العشبية الموسمية تدفع أصحاب الفلل لفحص مسافات الأشجار من المنزل وصيانة أنظمة الري.\n\nالطرق الجبلية تؤثر على تكلفة نقل المواد للتشطيب—اطلب عرض سعر يشمل النقل إلى موقعك وليس فقط أعمال الورشة.',
    bodyEn:
      'Surrounding wadis raise overnight humidity—use mold-resistant paint in baths and laundry rooms. Seasonal grass fires push owners to trim tree clearance and maintain irrigation.\n\nMountain roads affect material delivery for finishing—quotes should include haul to your site, not workshop labor alone.',
  },
  {
    slug: 'sakaka',
    nameAr: 'سكاكا',
    nameEn: 'Sakaka',
    regionSlug: 'al-jouf',
    regionAr: 'الجوف',
    regionEn: 'Al Jouf',
    descriptionAr:
      'عاصمة الجوف في شمال المملكة بمناخ قاري وزراعة واسعة. أدلة سكاكا تشمل عزل صيفي للأسطح، صيانة تكييف في الحر الشديد، سباكة الري والمنازل، تنظيف خزانات، ونقل أثاث بين سكاكا والقريات. صيف الجوف الحار يجعل عزل الأسطح وصيانة التكييف من أول بنود الصيانة السنوية.',
    descriptionEn:
      'Al Jouf’s capital with continental climate and broad agriculture. Sakaka guides cover summer roof insulation, extreme-heat AC care, farm and home plumbing, tank cleaning, and moves toward Qurayyat. Brutal Jouf summers make roof insulation and AC service top annual tasks.',
    image: img('photo-1621905251189-08b45d6a269e'),
    updatedAt: updated,
    bodyAr:
      'صيف الجوف قد يتجاوز أربعين درجة؛ الفلل بدون عزل سقف ترفع فواتير التكييف بسرعة. المحاصيل المحيطة تجلب غباراً وحشرات مخزنية—نظف المخازن قبل تخزين الأعلاف والأثاث الموسمي.\n\nالمسافة إلى القريات تجعل نقل العفش بين المدينتين عرضاً منفصلاً عن النقل داخل سكاكا فقط.',
    bodyEn:
      'Jouf summers exceed 40°C—uninsulated roofs spike cooling bills fast. Surrounding crops bring dust and pantry pests—clean storage rooms before fodder and seasonal furniture.\n\nDistance to Qurayyat makes inter-city moves a separate quote from within Sakaka only.',
  },
  {
    slug: 'arar',
    nameAr: 'عرعر',
    nameEn: 'Arar',
    regionSlug: 'northern-borders',
    regionAr: 'الحدود الشمالية',
    regionEn: 'Northern Borders',
    descriptionAr:
      'مدينة حدودية صحراوية بشتاء بارد وصيف حار ورياح قوية. صفحات عرعر تركّز على عزل البرد، أبواب ونوافذ محكمة، صيانة التكييف والتدفئة، دهانات تحمل الرياح، ونقل للعائلات العسكرية والمدنية. الشتاء البارد يفرض فحص السخانات والنوافذ المحكمة قبل موجات الصقيع والرياح.',
    descriptionEn:
      'A desert border city with cold winters, hot summers, and strong wind. Arar pages focus on cold insulation, tight doors and windows, HVAC service, wind-resistant paint, and military and civilian relocations. Cold winters require heater checks and tight windows before freeze and wind.',
    image: img('photo-1621905252507-b35492cc74b4'),
    updatedAt: updated,
    bodyAr:
      'الرياح الشمالية الغربية تدخل الغبار من خلال إطارات النوافذ القديمة؛ استبدال الأختام يقلل الغبار الداخلي ويخفف الحمل على المكيف. الشتاء يتطلب فحص سخانات الماء والمواسير الخارجية.\n\nنقل العفش من أو إلى مدن أبعد يمر عبر طرق صحراوية طويلة—تأكد من تغطية التأمين وربط الأثاث داخل الشاحنة بشكل صحيح.',
    bodyEn:
      'Northwesterly winds push dust through old window seals—replacing gaskets cuts indoor dust and AC load. Winter needs water-heater and outdoor pipe checks.\n\nMoves to distant cities cross long desert highways—confirm insurance and proper tie-down inside the truck.',
  },
]

export function getCity(slug: string) {
  return cities.find((c) => c.slug === slug)
}

export function getFeaturedCities() {
  return cities.filter((c) => c.featured)
}

export function getCitiesByRegion(regionSlug: string) {
  return cities.filter((c) => c.regionSlug === regionSlug)
}

export function getRegions() {
  const map = new Map<string, { slug: string; nameAr: string; nameEn: string }>()
  for (const city of cities) {
    if (!map.has(city.regionSlug)) {
      map.set(city.regionSlug, {
        slug: city.regionSlug,
        nameAr: city.regionAr,
        nameEn: city.regionEn,
      })
    }
  }
  return [...map.values()]
}