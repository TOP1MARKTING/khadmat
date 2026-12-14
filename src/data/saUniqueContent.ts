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
    regionSlug: 'riyadh',
    citySlug: 'riyadh',
    serviceSlug: 'plumbing',
    updatedAt: '2026-12-08',
    introAr:
      'السباكة في الرياض تتأثر بضغط المياه المتفاوت بين الأحياء القديمة ومجمعات الشمال، وانتشار الخزانات الأرضية والعلوية في الفلل الجديدة. التسربات المخفية بعد تشطيب الشقق في مشاريع العليا والنرجس شائعة إن لم يُختبر الضغط قبل إغلاق السيراميك. هذه الصفحة تشرح متى يكفي إصلاح موضعي في الرياض ومتى يلزم تتبع شبكة أوسع أو كشف تسرب دون هدم عشوائي.',
    introEn:
      'Riyadh plumbing starts with district pressure, tank type, and whether you need a local fix or a full network check—not a blind mixer swap.',
    pointsAr: [
      'في الدمام اسأل عن قياس ضغط قبل استبدال المواسير الظاهرة فقط.',
      'راقب فاتورة المياه بعد أعمال حفر مجاورة؛ القفزة المفاجئة تعني غالباً تسرباً مخفياً.',
      'لا تُغلق البلاط قبل اختبار الصرف والضغط في الحمامات الجديدة.',
    ],
    pointsEn: [
      'Ask for a pressure reading before visible pipe swaps in Riyadh.',
      'Watch the water bill after nearby digging—sudden jumps usually mean hidden leaks.',
      'Do not close tile until drain and pressure tests pass in new baths.',
    ],
  },
  {
    regionSlug: 'riyadh',
    citySlug: 'riyadh',
    serviceSlug: 'painting',
    updatedAt: '2026-12-08',
    introAr:
      'دهان الرياض ليس مجرد اختيار لون: الغبار الصحراوي والحر الشديد يتسربان من شقوق الواجهات ويُسرّعان بهتان الطلاء على الأسوار والمداخل. الفلل في شمال الرياض تحتاج أحياناً طبقات معجون مرنة على الأسمنت، بينما الشقق الجبسية تركز على مقاومة البقع حول المكيفات. قبل دفع كامل المساحة، جرّب عينة على واجهة جنوبية وتأكد من جدولة الدهان الخارجي خارج أيام الرياح القوية.',
    introEn:
      'Painting in Riyadh must match local dust, humidity, or salt—not a one-size interior emulsion. Approve a sample wall before paying for the full flat.',
    pointsAr: [
      'اطلب نظام دهان يذكر مقاومة الغبار أو الملوحة حسب موقع الواجهة.',
      'عالج الرطوبة والتشققات قبل الطبقة النهائية؛ الطلاء التجميلي فوق العفن يفشل سريعاً.',
      'جدولة الدهان الخارجي بعيداً عن أيام الرياح القوية أو الضباب الكثيف.',
    ],
    pointsEn: [
      'Specify dust or salt resistance for Riyadh façades.',
      'Fix damp spots and cracks before finish coats.',
      'Schedule exterior work away from peak wind or coastal fog days.',
    ],
  },
  {
    regionSlug: 'riyadh',
    citySlug: 'riyadh',
    serviceSlug: 'air-conditioning',
    updatedAt: '2026-12-08',
    introAr:
      'تكييف الرياض يعمل أشهراً طويلة تحت غبار نجد؛ الفلاتر تمتلئ أسرع في الشوارع المفتوحة والفلل المطلة على طرق ترابية. ضعف التبريد قد يكون اتساخ ملفات فقط، لكنه قد يخفي تسرب غاز في وحدات قديمة على أسطح الشقق في وسط المدينة. خطط لصيانة قبل الذروة، وافحص صرف المكثف على السطح لأن تجمع المياه بجانب وحدة خارجية يُفسد العزل ويرفع الاستهلاك.',
    introEn:
      'Cooling in Riyadh runs long hours under dust or humidity—separate filter and drain service from refrigerant or electrical faults before you book.',
    pointsAr: [
      'قصّر دورة تنظيف الفلاتر إذا كانت الوحدة الخارجية مكشوفة للغبار.',
      'تحقق من ميل وصرف المكثف على الشرفة أو السطح.',
      'سجّل صوت الوحدة الخارجية بعد العواصف قبل فشل التبريد.',
    ],
    pointsEn: [
      'Shorten filter cycles if outdoor units face open dust in Riyadh.',
      'Confirm condensate slope on balconies or roofs.',
      'Log outdoor-unit noise after storms before cooling fails.',
    ],
  },
  {
    regionSlug: 'riyadh',
    citySlug: 'riyadh',
    serviceSlug: 'home-cleaning',
    updatedAt: '2026-12-08',
    introAr:
      'تنظيف المنازل في الرياض يختلف بين شقة مغلقة بعد سفر طويل وبين فيلا بفناء يدخل فيه رمل يومياً من مواقف السيارات. غبار البناء يبقى في زوايا المكيفات والستائر في الأحياء الجديدة مثل القيروان حتى بعد التسليم. حدّد للفريق إن كنت تحتاج تنظيفاً صيانياً أسبوعياً أم تنظيفاً عميقاً للمجلس قبل استقبال، واذكر عدد غرف النوم التي ظلت بلا تهوية.',
    introEn:
      'Home cleaning in Riyadh should match dust ingress, humidity, or rental turnover—say if you need maintenance or a deep post-renovation pass.',
    pointsAr: [
      'ابدأ بالمفروشات والستائر قبل مسح الأرضيات في الشقق المغلقة طويلاً.',
      'اطلب تنظيف فلاتر المكيّف المرئية وشفاط المطبخ في المناطق الغبارية.',
      'احجز مبكراً قبل المواسم التي يرتفع فيها الطلب على التنظيف العميق.',
    ],
    pointsEn: [
      'Vacuum upholstery before mopping in long-closed flats.',
      'Include visible AC fins and range hoods in dusty districts.',
      'Book early before peak-season deep-clean demand.',
    ],
  },
  {
    regionSlug: 'riyadh',
    citySlug: 'riyadh',
    serviceSlug: 'furniture-moving',
    updatedAt: '2026-12-08',
    introAr:
      'نقل الأثاث في الرياض يتأثر بمواقف العمائر الضيقة في المشاريع الجديدة، وأعمال الطرق المرتبطة بمترو الرياض التي قد تغيّر مسار الشاحنة فجأة. الفلل في المجمعات الشمالية تتطلب تصريح دخول وتوقيتاً مسموحاً للتحميل أمام البوابة. قبل التوقيع، حدّد الطابق ونوع المصعد والتغليف والفك للمطابخ، واسأل عن التأمين عند مناورة الأثاث الثقيل في الأزقة.',
    introEn:
      'Furniture moves in Riyadh depend on parking, stairs, humidity wraps, and traffic—not distance alone. Lock disassembly and insurance before signing.',
    pointsAr: [
      'اطلب صوراً للسلالم والمواقف لتجنب رسوم يوم النقل.',
      'غطِّ الخشب والأقمشة إذا كان الانتظار على الشارع طويلاً.',
      'وثّق حالة القطع الكبيرة بالصور قبل التحميل.',
    ],
    pointsEn: [
      'Request stair and parking photos to avoid surprise fees.',
      'Wrap wood and fabric if curb wait times are long.',
      'Photo large items before loading.',
    ],
  },
  {
    regionSlug: 'riyadh',
    citySlug: 'riyadh',
    serviceSlug: 'apartment-finishing',
    updatedAt: '2026-12-08',
    introAr:
      'تشطيب الشقق في الرياض غالباً يكون على عظم في أبراج حديثة بأحياء النرجس وقرطبة، حيث يقرر المالك مستوى السيراميك والجبس بعد الاستلام. ضغط المياه في الأدوار العليا يفرض اختيار محابس ومضخات صغيرة قبل إغلاق الجدران. قسّم العقد إلى مراحل: تمديدات واختبار تسرب، ثم أرضيات، ثم دهانات، مع الاحتفاظ بنسبة للتسليم بعد قائمة فحص.',
    introEn:
      'Apartment finishing in Riyadh needs phased MEP tests before tile and clear handover checklists—avoid one lump quote with hidden wet-area risk.',
    pointsAr: [
      'قسّم الدفعات على اختبار عزل الحمام وضغط المياه قبل السيراميك.',
      'راجع العزل الصوتي بين الشقق قبل إغلاق الجبس.',
      'لا تسلم الدفعة الأخيرة قبل قائمة تسليم موثّقة.',
    ],
    pointsEn: [
      'Stage payments on wet-area tests before tile.',
      'Confirm sound insulation before gypsum close-out.',
      'Hold final payment until a signed punch list.',
    ],
  },
  {
    regionSlug: 'riyadh',
    citySlug: 'riyadh',
    serviceSlug: 'general-contracting',
    updatedAt: '2026-12-08',
    introAr:
      'المقاولات في الرياض تعني تنسيق فرق متعددة تحت ضغط غبار وحر، مع تصاريح بلدية وتنسيق دخول للمجمعات في ضواحي العاصمة. مشاريع الفلل في شمال الرياض قد تتأخر بسبب توريد الحجر الخارجي أو توقف الدهان في يوم عاصف. حدّد في العقد هل المقاول يورد المواد أم يدير العمالة فقط، واربط الدفعات بمعاينات مرحلية موثّقة لا بمواعيد شفهية.',
    introEn:
      'General contracting in Riyadh means staged sign-offs, permit clarity, and separating material supply from labor—not verbal milestone promises.',
    pointsAr: [
      'اربط كل دفعة بمعاينة مرحلية موثّقة بالصور.',
      'تحقق من تصاريح المجمع أو البلدية قبل أعمال الواجهة.',
      'احتفظ بسجل زيارات يومي إذا لم تكن قريباً من الموقع.',
    ],
    pointsEn: [
      'Tie each payment to photographed stage sign-off.',
      'Confirm compound or municipal permits for façade work.',
      'Keep a daily site log if you are remote.',
    ],
  },
  {
    regionSlug: 'riyadh',
    citySlug: 'riyadh',
    serviceSlug: 'pest-control',
    updatedAt: '2026-12-08',
    introAr:
      'مكافحة الحشرات في الرياض ترتفع في الصيف داخل الشقق المغلقة وفي فناء الفلل القريبة من المزارع جنوب المدينة. النمل والصراصير يظهر أحياناً بعد ترك أعمال بناء مفتوحة في الحي. قبل الرش الشامل، افحص شقوق الباب الخارجي وصناديق القمامة، واسأل عن أمان الأطفال إذا كانت الحديقة تُسقى مساءً وتجذب حشرات ليلية.',
    introEn:
      'Pest control in Riyadh should trace moisture, food, and entry points—confirm re-entry time for children before agreeing to a full spray.',
    pointsAr: [
      'أغلق شقوق الأبواب والنوافذ بعد العواصف قبل الرش.',
      'تتبع مصادر الطعام في المطبخ والمخزن لا الرائحة فقط.',
      'اسأل عن فترة الأمان للأطفال والحيوانات.',
    ],
    pointsEn: [
      'Seal gaps after storms before interior treatment.',
      'Trace pantry food sources, not odors alone.',
      'Ask child and pet re-entry windows.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'jeddah',
    serviceSlug: 'plumbing',
    updatedAt: '2026-12-08',
    introAr:
      'سباكة جدة تتأثر بالملوحة الهوائية قرب الكورنيش وتآكل بعض الوصلات المعدنية في العمائر العتيقة بحي البلد والروضة. الرطوبة تُسرّع عفن الحشوات حول الأحواض إن لم تُعزل جيداً، بينما الأبراج الجديدة في الشمال تعاني أحياناً من ضغط منخفض ليلاً. قبل الإصلاح، حدّد إن كان التسرب من شبكة داخلية أم من خزان علوي مكشوف للمطر والغبار البحري.',
    introEn:
      'Jeddah plumbing starts with district pressure, tank type, and whether you need a local fix or a full network check—not a blind mixer swap.',
    pointsAr: [
      'في الدمام اسأل عن قياس ضغط قبل استبدال المواسير الظاهرة فقط.',
      'راقب فاتورة المياه بعد أعمال حفر مجاورة؛ القفزة المفاجئة تعني غالباً تسرباً مخفياً.',
      'لا تُغلق البلاط قبل اختبار الصرف والضغط في الحمامات الجديدة.',
    ],
    pointsEn: [
      'Ask for a pressure reading before visible pipe swaps in Jeddah.',
      'Watch the water bill after nearby digging—sudden jumps usually mean hidden leaks.',
      'Do not close tile until drain and pressure tests pass in new baths.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'jeddah',
    serviceSlug: 'painting',
    updatedAt: '2026-12-08',
    introAr:
      'دهان جدة يحتاج مواد تتحمل رطوبة وأملاحاً تصل إلى الشرفات حتى بعيداً عن البحر. الواجهات في الأحياء الساحلية تتقشر إن طُبّق دهان داخلي على أسمنت خارجي دون عازل مناسب. داخل الشقة، ركّز على مطابخ بخار عالٍ وحمامات بتهوية ضعيفة. اطلب نظام دهان يذكر مقاومة الملوحة، وجرب لوناً على جدار يتلقى ضوءاً غربياً لأن الإضاءة تغيّر مظهر الدرجة هنا عن الرياض.',
    introEn:
      'Painting in Jeddah must match local dust, humidity, or salt—not a one-size interior emulsion. Approve a sample wall before paying for the full flat.',
    pointsAr: [
      'اطلب نظام دهان يذكر مقاومة الغبار أو الملوحة حسب موقع الواجهة.',
      'عالج الرطوبة والتشققات قبل الطبقة النهائية؛ الطلاء التجميلي فوق العفن يفشل سريعاً.',
      'جدولة الدهان الخارجي بعيداً عن أيام الرياح القوية أو الضباب الكثيف.',
    ],
    pointsEn: [
      'Specify dust or salt resistance for Jeddah façades.',
      'Fix damp spots and cracks before finish coats.',
      'Schedule exterior work away from peak wind or coastal fog days.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'jeddah',
    serviceSlug: 'air-conditioning',
    updatedAt: '2026-12-08',
    introAr:
      'التكييف في جدة يعمل معظم العام تحت حمل رطوبة عالٍ؛ انسداد صرف الوحدة الداخلية يتحول بسرعة إلى تنقيط على الجدران والسجاد. الملوحة تُكلي ملفات الوحدات الخارجية القريبة من الشوارع المفتوحة للبحر. ميّز بين تنظيف دوري وبين إعادة شحن غاز، خصوصاً في الشقق القديمة ذات المساحات الصغيرة حيث تُشغَّل الوحدة على أقصى قدرة طوال الليل.',
    introEn:
      'Cooling in Jeddah runs long hours under dust or humidity—separate filter and drain service from refrigerant or electrical faults before you book.',
    pointsAr: [
      'قصّر دورة تنظيف الفلاتر إذا كانت الوحدة الخارجية مكشوفة للغبار.',
      'تحقق من ميل وصرف المكثف على الشرفة أو السطح.',
      'سجّل صوت الوحدة الخارجية بعد العواصف قبل فشل التبريد.',
    ],
    pointsEn: [
      'Shorten filter cycles if outdoor units face open dust in Jeddah.',
      'Confirm condensate slope on balconies or roofs.',
      'Log outdoor-unit noise after storms before cooling fails.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'jeddah',
    serviceSlug: 'home-cleaning',
    updatedAt: '2026-12-08',
    introAr:
      'تنظيف المنازل في جدة يتطلب اهتماماً بالرطوبة تحت الأسرّة والخزائن المطلة على الجدران الخارجية، حيث يتكثف العفن إن أُغلقت الشقة أسابيع. المداخل القريبة من الشوارع الغبارية تجمع رملاً ناعماً يتسلل مع أحذية الزوار. عند حجز تنظيف عميق، اطلب تلميع الستانلس في المطبخ وإزالة أملاح الرواسب من زجاج الشرفة، وحدد إن كان الفريق يحضر مواد مناسبة للرخام الشائع في العمائر الجديدة.',
    introEn:
      'Home cleaning in Jeddah should match dust ingress, humidity, or rental turnover—say if you need maintenance or a deep post-renovation pass.',
    pointsAr: [
      'ابدأ بالمفروشات والستائر قبل مسح الأرضيات في الشقق المغلقة طويلاً.',
      'اطلب تنظيف فلاتر المكيّف المرئية وشفاط المطبخ في المناطق الغبارية.',
      'احجز مبكراً قبل المواسم التي يرتفع فيها الطلب على التنظيف العميق.',
    ],
    pointsEn: [
      'Vacuum upholstery before mopping in long-closed flats.',
      'Include visible AC fins and range hoods in dusty districts.',
      'Book early before peak-season deep-clean demand.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'jeddah',
    serviceSlug: 'furniture-moving',
    updatedAt: '2026-12-08',
    introAr:
      'نقل الأثاث في جدة يتأثر بالازدحام على طريق الكورنيش وأنفاق الأمير ماجد، وبالشوارع الضيقة في الأحياء التاريخية التي لا تتسع لشاحنات كبيرة. الرطوبة تفرض تغليفاً محكمّاً للخشب إذا انتظر الأثاث على الرصيف. ناقش مع الشركة التحميل صباحاً في أيام نهاية الأسبوع، واذكر الطابق ومدخل العمارة القديمة التي قد تفتقر لمصعد واسع.',
    introEn:
      'Furniture moves in Jeddah depend on parking, stairs, humidity wraps, and traffic—not distance alone. Lock disassembly and insurance before signing.',
    pointsAr: [
      'اطلب صوراً للسلالم والمواقف لتجنب رسوم يوم النقل.',
      'غطِّ الخشب والأقمشة إذا كان الانتظار على الشارع طويلاً.',
      'وثّق حالة القطع الكبيرة بالصور قبل التحميل.',
    ],
    pointsEn: [
      'Request stair and parking photos to avoid surprise fees.',
      'Wrap wood and fabric if curb wait times are long.',
      'Photo large items before loading.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'jeddah',
    serviceSlug: 'apartment-finishing',
    updatedAt: '2026-12-08',
    introAr:
      'تشطيب الشقق في جدة غالباً يعني التعامل مع رطوبة أساسية وأسقف خرسانية تحتاج عزل صوتي جيداً في الأبراج المزدحمة. الحمامات يجب أن تسبقها طبقة عزل قبل السيراميك، خاصة في الشقق المطلة على البحر. عند اختيار المطبخ، تأكد من تهوية الشفاط ومسار تصريف المكيفات المخفية. لا تسلم الدفعة الأخيرة قبل اختبار مياه ساخنة وباردة تحت ضغط حقيقي وليس في الصباح فقط.',
    introEn:
      'Apartment finishing in Jeddah needs phased MEP tests before tile and clear handover checklists—avoid one lump quote with hidden wet-area risk.',
    pointsAr: [
      'قسّم الدفعات على اختبار عزل الحمام وضغط المياه قبل السيراميك.',
      'راجع العزل الصوتي بين الشقق قبل إغلاق الجبس.',
      'لا تسلم الدفعة الأخيرة قبل قائمة تسليم موثّقة.',
    ],
    pointsEn: [
      'Stage payments on wet-area tests before tile.',
      'Confirm sound insulation before gypsum close-out.',
      'Hold final payment until a signed punch list.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'jeddah',
    serviceSlug: 'general-contracting',
    updatedAt: '2026-12-08',
    introAr:
      'إدارة المقاولات في جدة تتطلب تنسيقاً مع إدارة العمائر حول ساعات الضوضاء ورفع المواد إلى الأسطح المرتفعة. المشاريع الساحلية تتأخر أحياناً بسبب أيام رطوبة تمنع دهان الواجهات. حدّد بنوداً للتعامل مع الصدأ في الحديد الظاهر قبل التشطيب، وافصل عقد التكييف عن السيراميك لتجنب إلقاء اللوم بين الفرق عند أي تسرب.',
    introEn:
      'General contracting in Jeddah means staged sign-offs, permit clarity, and separating material supply from labor—not verbal milestone promises.',
    pointsAr: [
      'اربط كل دفعة بمعاينة مرحلية موثّقة بالصور.',
      'تحقق من تصاريح المجمع أو البلدية قبل أعمال الواجهة.',
      'احتفظ بسجل زيارات يومي إذا لم تكن قريباً من الموقع.',
    ],
    pointsEn: [
      'Tie each payment to photographed stage sign-off.',
      'Confirm compound or municipal permits for façade work.',
      'Keep a daily site log if you are remote.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'jeddah',
    serviceSlug: 'pest-control',
    updatedAt: '2026-12-08',
    introAr:
      'مكافحة الحشرات في جدة تميل لمزيد من الصراصير الأمريكية في المطابخ المطلة على مصارف قديمة، وللسحالي أحياناً في الحدائق القريبة من السواحل. الرطوبة بعد المطر تدخل الحشرات من فتحات التكييف. ركّز على إغلاق فتحات الصرف وحقائب القمامة المغلقة، واسأل عن رش آمن إن كان لديك أطفال يلعبون على بلاط خارجي رطب بعد الري.',
    introEn:
      'Pest control in Jeddah should trace moisture, food, and entry points—confirm re-entry time for children before agreeing to a full spray.',
    pointsAr: [
      'أغلق شقوق الأبواب والنوافذ بعد العواصف قبل الرش.',
      'تتبع مصادر الطعام في المطبخ والمخزن لا الرائحة فقط.',
      'اسأل عن فترة الأمان للأطفال والحيوانات.',
    ],
    pointsEn: [
      'Seal gaps after storms before interior treatment.',
      'Trace pantry food sources, not odors alone.',
      'Ask child and pet re-entry windows.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'makkah',
    serviceSlug: 'plumbing',
    updatedAt: '2026-12-08',
    introAr:
      'في مكة المكرمة تتعدد أنماط السكن بين عمائر شاهقة قرب الحرم ووحدات مؤجرة باستعمال مكثف للمياه. ضغط المياه يضعف ليلاً في بعض الأدوار العليا، ما يظنّه السكان تسرباً. قبل فتح الجدران، افحص المضخة الصغيرة وخزان السطح، خاصة بعد أعمال صيانة شبكة في الحي. الصفحة توجه أسئلة السباك لسياق مكة: انحدار الشوارع، وكثافة الحمامات في الشقة الواحدة.',
    introEn:
      'Makkah plumbing starts with district pressure, tank type, and whether you need a local fix or a full network check—not a blind mixer swap.',
    pointsAr: [
      'في الدمام اسأل عن قياس ضغط قبل استبدال المواسير الظاهرة فقط.',
      'راقب فاتورة المياه بعد أعمال حفر مجاورة؛ القفزة المفاجئة تعني غالباً تسرباً مخفياً.',
      'لا تُغلق البلاط قبل اختبار الصرف والضغط في الحمامات الجديدة.',
    ],
    pointsEn: [
      'Ask for a pressure reading before visible pipe swaps in Makkah.',
      'Watch the water bill after nearby digging—sudden jumps usually mean hidden leaks.',
      'Do not close tile until drain and pressure tests pass in new baths.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'makkah',
    serviceSlug: 'painting',
    updatedAt: '2026-12-08',
    introAr:
      'دهان الشقق في مكة غالباً مرتبط بدورات إيجار قصيرة؛ الأصحاب يبحثون عن دهانات تغطي البقع بسرعة وتصمد على الجدران الخرسانية الناعمة. المناخ الجبلي أقل رطوبة من جدة لكن الحر صيفاً عالٍ. ركّز على ألوان فاتحة تعكس الحرارة في غرف بلا عزل حراري كافٍ، وعالج الرطوبة حول نوافذ الحمام قبل الطلاء النهائي حتى لا يتبقع الجبس خلف الدواليب.',
    introEn:
      'Painting in Makkah must match local dust, humidity, or salt—not a one-size interior emulsion. Approve a sample wall before paying for the full flat.',
    pointsAr: [
      'اطلب نظام دهان يذكر مقاومة الغبار أو الملوحة حسب موقع الواجهة.',
      'عالج الرطوبة والتشققات قبل الطبقة النهائية؛ الطلاء التجميلي فوق العفن يفشل سريعاً.',
      'جدولة الدهان الخارجي بعيداً عن أيام الرياح القوية أو الضباب الكثيف.',
    ],
    pointsEn: [
      'Specify dust or salt resistance for Makkah façades.',
      'Fix damp spots and cracks before finish coats.',
      'Schedule exterior work away from peak wind or coastal fog days.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'makkah',
    serviceSlug: 'air-conditioning',
    updatedAt: '2026-12-08',
    introAr:
      'التكييف في مكة يُشغَّل لفترات طويلة في شقق صغيرة مكتظة بالنزلاء، ما يرهق الوحدات الانفصالية. ضعف التبريد قد يكون فلاتر أو مسار هواء مسدود خلف خزانة، لا نقص غاز بالضرورة. على الأسطح المائلة قد تميل الوحدة الخارجية؛ افحص التثبيت بعد الرياح. جدولة الصيانة بين فترات الإيجار تمنع شكاوى الرائحة والعفن في الكمبروسرات الداخلية المخفية.',
    introEn:
      'Cooling in Makkah runs long hours under dust or humidity—separate filter and drain service from refrigerant or electrical faults before you book.',
    pointsAr: [
      'قصّر دورة تنظيف الفلاتر إذا كانت الوحدة الخارجية مكشوفة للغبار.',
      'تحقق من ميل وصرف المكثف على الشرفة أو السطح.',
      'سجّل صوت الوحدة الخارجية بعد العواصف قبل فشل التبريد.',
    ],
    pointsEn: [
      'Shorten filter cycles if outdoor units face open dust in Makkah.',
      'Confirm condensate slope on balconies or roofs.',
      'Log outdoor-unit noise after storms before cooling fails.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'makkah',
    serviceSlug: 'home-cleaning',
    updatedAt: '2026-12-08',
    introAr:
      'تنظيف المنازل في مكة يتركز على تسليم سريع بين مستأجرين: مطابخ دهنية، سجاد المجلس، وحمامات برواسب من المياه العسرة. الشقق المرتفعة تحتاج اهتماماً بنوافذ مغبرة تدخل غباراً من الحوامل المجاورة. اطلب قائمة تشمل الشفاط وخلف الثلاجة وتطهير يد المسجد داخل الشقة إن وُجدت، وحدد وقت التنظيف بعيداً عن ساعات الذروة في العمارة إن كان المصعد واحداً.',
    introEn:
      'Home cleaning in Makkah should match dust ingress, humidity, or rental turnover—say if you need maintenance or a deep post-renovation pass.',
    pointsAr: [
      'ابدأ بالمفروشات والستائر قبل مسح الأرضيات في الشقق المغلقة طويلاً.',
      'اطلب تنظيف فلاتر المكيّف المرئية وشفاط المطبخ في المناطق الغبارية.',
      'احجز مبكراً قبل المواسم التي يرتفع فيها الطلب على التنظيف العميق.',
    ],
    pointsEn: [
      'Vacuum upholstery before mopping in long-closed flats.',
      'Include visible AC fins and range hoods in dusty districts.',
      'Book early before peak-season deep-clean demand.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'makkah',
    serviceSlug: 'furniture-moving',
    updatedAt: '2026-12-08',
    introAr:
      'نقل العفش في مكة يتطلب تنسيقاً مع إدارة العمائر المكتظة واختيار شاحنات تناسب الشوارع المنحدرة في بعض الأحياء الجبلية. كثير من الشقق بدون مصاعد واسعة؛ احسب رسوم الحمل اليدوي مسبقاً. أوقات التحميل الهادئة مساءً قد تناسب السكان، لكن ناقش ذلك مع الجيران. غطِّ المفروشات جيداً لأن مسافات النقل القصيرة داخل الحي قد تتضمن انتظاراً طويلاً أمام المدخل.',
    introEn:
      'Furniture moves in Makkah depend on parking, stairs, humidity wraps, and traffic—not distance alone. Lock disassembly and insurance before signing.',
    pointsAr: [
      'اطلب صوراً للسلالم والمواقف لتجنب رسوم يوم النقل.',
      'غطِّ الخشب والأقمشة إذا كان الانتظار على الشارع طويلاً.',
      'وثّق حالة القطع الكبيرة بالصور قبل التحميل.',
    ],
    pointsEn: [
      'Request stair and parking photos to avoid surprise fees.',
      'Wrap wood and fabric if curb wait times are long.',
      'Photo large items before loading.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'makkah',
    serviceSlug: 'apartment-finishing',
    updatedAt: '2026-12-08',
    introAr:
      'تشطيب الشقق في مكة يعني غالباً تحويل وحدة خام إلى سكن عائلي بسرعة: سباكة مرنة للحمامين، كهرباء تتحمل مكيفات متعددة، وأرضيات تتحمل استعمالاً كثيفاً. بسبب الارتفاع عن مستوى البحر، قد تحتاج الشقة مضخة ضغط صغيرة. لا تهمل عزل الحمام بسبب الاستخدام المتكرر. قسّم الدفعات على مراحل إغلاق العزل واختبار البلاط بالماء قبل تركيب الأبواب الداخلية.',
    introEn:
      'Apartment finishing in Makkah needs phased MEP tests before tile and clear handover checklists—avoid one lump quote with hidden wet-area risk.',
    pointsAr: [
      'قسّم الدفعات على اختبار عزل الحمام وضغط المياه قبل السيراميك.',
      'راجع العزل الصوتي بين الشقق قبل إغلاق الجبس.',
      'لا تسلم الدفعة الأخيرة قبل قائمة تسليم موثّقة.',
    ],
    pointsEn: [
      'Stage payments on wet-area tests before tile.',
      'Confirm sound insulation before gypsum close-out.',
      'Hold final payment until a signed punch list.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'makkah',
    serviceSlug: 'general-contracting',
    updatedAt: '2026-12-08',
    introAr:
      'المقاولات في مكة تُدار تحت ضغط جدول زمني ضيق للمالكين والمستثمرين، مع قيود على الضوضاء في بعض الشوارع القريبة من المناطق الحساسة. فرق التشطيب تعمل أحياناً على عدة طوابق متوازية؛ يلزم تنسيق تخزين المواد في مواقف محدودة. وثّق مسؤولية كل مقاول عن التمديدات المخفية، لأن إعادة فتح السيراميك بعد التسليم مكلفة في عمارة مزدحمة بالسكان.',
    introEn:
      'General contracting in Makkah means staged sign-offs, permit clarity, and separating material supply from labor—not verbal milestone promises.',
    pointsAr: [
      'اربط كل دفعة بمعاينة مرحلية موثّقة بالصور.',
      'تحقق من تصاريح المجمع أو البلدية قبل أعمال الواجهة.',
      'احتفظ بسجل زيارات يومي إذا لم تكن قريباً من الموقع.',
    ],
    pointsEn: [
      'Tie each payment to photographed stage sign-off.',
      'Confirm compound or municipal permits for façade work.',
      'Keep a daily site log if you are remote.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'makkah',
    serviceSlug: 'pest-control',
    updatedAt: '2026-12-08',
    introAr:
      'مكافحة الآفات في مكة تظهر أحياناً كصراصير في مطابخ مزدحمة أو نمل في شقق مُغلقة طويلاً بين الحجاج والمعتمرين. الرطوبة في الحمامات الصغيرة تغذي العفن الحشرات. حدّد إن كانت المشكلة في وحدة واحدة أم انتشرت عبر تمديدات التكييف المركزي. اطلب معالجة شقوق البلاط حول أنابيب الصرف قبل الرش لمنع عودة سريعة خلال أسبوع.',
    introEn:
      'Pest control in Makkah should trace moisture, food, and entry points—confirm re-entry time for children before agreeing to a full spray.',
    pointsAr: [
      'أغلق شقوق الأبواب والنوافذ بعد العواصف قبل الرش.',
      'تتبع مصادر الطعام في المطبخ والمخزن لا الرائحة فقط.',
      'اسأل عن فترة الأمان للأطفال والحيوانات.',
    ],
    pointsEn: [
      'Seal gaps after storms before interior treatment.',
      'Trace pantry food sources, not odors alone.',
      'Ask child and pet re-entry windows.',
    ],
  },
  {
    regionSlug: 'madinah',
    citySlug: 'madinah',
    serviceSlug: 'plumbing',
    updatedAt: '2026-12-08',
    introAr:
      'سباكة المدينة المنورة تختلف بين منازل تراثية بجدران سميكة وأحياء شمالية جديدة بشبكات حديثة. الغبار الشمالي يدخل خزانات الأسطح إن أُهمل الغطاء. في الشقق المؤجرة قرب المركز، تكرار تسربات المطبخ مرتبط أحياناً بمواسير بلاستيك قديمة خلف الدواليب. اسأل عن كاميرا فحص قبل قطع بلاط مركّب، خصوصاً إذا كان البيت قديماً في حي مزدحم بالزوار موسمياً.',
    introEn:
      'Madinah plumbing starts with district pressure, tank type, and whether you need a local fix or a full network check—not a blind mixer swap.',
    pointsAr: [
      'في الدمام اسأل عن قياس ضغط قبل استبدال المواسير الظاهرة فقط.',
      'راقب فاتورة المياه بعد أعمال حفر مجاورة؛ القفزة المفاجئة تعني غالباً تسرباً مخفياً.',
      'لا تُغلق البلاط قبل اختبار الصرف والضغط في الحمامات الجديدة.',
    ],
    pointsEn: [
      'Ask for a pressure reading before visible pipe swaps in Madinah.',
      'Watch the water bill after nearby digging—sudden jumps usually mean hidden leaks.',
      'Do not close tile until drain and pressure tests pass in new baths.',
    ],
  },
  {
    regionSlug: 'madinah',
    citySlug: 'madinah',
    serviceSlug: 'painting',
    updatedAt: '2026-12-08',
    introAr:
      'دهان المدينة المنورة يجمع بين صيانة منازل عائلية كبيرة وتحديث شقق للإيجار. الجدران التراثية تحتاج معجوناً متوافقاً مع التركيب القديم، بينما العمائر الجديدة تركز على ألوان هادئة للمجالس. الحر الجاف يُشقق الواجهات الغربية؛ استخدم دهاناً مرناً. قبل الاتفاق، افحص رطوبة الجدران الداخلية شمال الغرف لأن التسريبات القديمة تظهر كبقع بعد أول مطر.',
    introEn:
      'Painting in Madinah must match local dust, humidity, or salt—not a one-size interior emulsion. Approve a sample wall before paying for the full flat.',
    pointsAr: [
      'اطلب نظام دهان يذكر مقاومة الغبار أو الملوحة حسب موقع الواجهة.',
      'عالج الرطوبة والتشققات قبل الطبقة النهائية؛ الطلاء التجميلي فوق العفن يفشل سريعاً.',
      'جدولة الدهان الخارجي بعيداً عن أيام الرياح القوية أو الضباب الكثيف.',
    ],
    pointsEn: [
      'Specify dust or salt resistance for Madinah façades.',
      'Fix damp spots and cracks before finish coats.',
      'Schedule exterior work away from peak wind or coastal fog days.',
    ],
  },
  {
    regionSlug: 'madinah',
    citySlug: 'madinah',
    serviceSlug: 'air-conditioning',
    updatedAt: '2026-12-08',
    introAr:
      'التكييف في المدينة المنورة يواجه غباراً northern يملأ الفلاتر بسرعة، خاصة للوحدات على أسطح منازل ليست محمية بسور عالٍ. الشتاء قصير لكن البرد الليلي قد يكشف ضعف التدفئة في وحدات قديمة. نظف المكثف قبل موسم الصيف، وتأكد من تصريف المياه بعيداً عن جدران الغرف لأن التسربات الداخلية شائعة في الشقق ذات الأسقف المستعارة الضيقة.',
    introEn:
      'Cooling in Madinah runs long hours under dust or humidity—separate filter and drain service from refrigerant or electrical faults before you book.',
    pointsAr: [
      'قصّر دورة تنظيف الفلاتر إذا كانت الوحدة الخارجية مكشوفة للغبار.',
      'تحقق من ميل وصرف المكثف على الشرفة أو السطح.',
      'سجّل صوت الوحدة الخارجية بعد العواصف قبل فشل التبريد.',
    ],
    pointsEn: [
      'Shorten filter cycles if outdoor units face open dust in Madinah.',
      'Confirm condensate slope on balconies or roofs.',
      'Log outdoor-unit noise after storms before cooling fails.',
    ],
  },
  {
    regionSlug: 'madinah',
    citySlug: 'madinah',
    serviceSlug: 'home-cleaning',
    updatedAt: '2026-12-08',
    introAr:
      'تنظيف المنازل في المدينة المنورة يزداد طلبه قبل المناسبات وزيارات الأقارب، مع تركيز على المجلس والمدخل والسجاد. الغبار يدخل من النوافذ المفتوحة للتهوية في الطقس المعتدل الربيعي. اطلب تنظيف مراوح السقف وثريات المجلس، وحدد إن كان المنزل قريباً من شارع رئيسي يتطلب جلي نوافذ خارجية متكرراً. الشقق المؤجرة تحتاج تعقيم دورات مياه بين المستأجرين.',
    introEn:
      'Home cleaning in Madinah should match dust ingress, humidity, or rental turnover—say if you need maintenance or a deep post-renovation pass.',
    pointsAr: [
      'ابدأ بالمفروشات والستائر قبل مسح الأرضيات في الشقق المغلقة طويلاً.',
      'اطلب تنظيف فلاتر المكيّف المرئية وشفاط المطبخ في المناطق الغبارية.',
      'احجز مبكراً قبل المواسم التي يرتفع فيها الطلب على التنظيف العميق.',
    ],
    pointsEn: [
      'Vacuum upholstery before mopping in long-closed flats.',
      'Include visible AC fins and range hoods in dusty districts.',
      'Book early before peak-season deep-clean demand.',
    ],
  },
  {
    regionSlug: 'madinah',
    citySlug: 'madinah',
    serviceSlug: 'furniture-moving',
    updatedAt: '2026-12-08',
    introAr:
      'نقل الأثاث في المدينة المنورة غالباً بين أحياء قريبة، لكن المواقف قرب العمائر المركزية مزدحمة وتحتاج تنسيقاً مع الحارس. السلالم في المباني القديمة ضيقة؛ قد يلزم تقسيم الخزائن. خطط لنقل المجالس والسجاد الكبير في أوقات أقل ازدحاماً، واذكر للشركة إن كان المبنى قريباً من مناطق تُقيد فيها الحركة أحياناً في مواسم الذروة.',
    introEn:
      'Furniture moves in Madinah depend on parking, stairs, humidity wraps, and traffic—not distance alone. Lock disassembly and insurance before signing.',
    pointsAr: [
      'اطلب صوراً للسلالم والمواقف لتجنب رسوم يوم النقل.',
      'غطِّ الخشب والأقمشة إذا كان الانتظار على الشارع طويلاً.',
      'وثّق حالة القطع الكبيرة بالصور قبل التحميل.',
    ],
    pointsEn: [
      'Request stair and parking photos to avoid surprise fees.',
      'Wrap wood and fabric if curb wait times are long.',
      'Photo large items before loading.',
    ],
  },
  {
    regionSlug: 'madinah',
    citySlug: 'madinah',
    serviceSlug: 'apartment-finishing',
    updatedAt: '2026-12-08',
    introAr:
      'تشطيب الشقق في المدينة المنورة يشمل كثيراً من وحدات الاستثمار العائلي: حمامان، مجلس واسع، ومطبخ مفتوح. العزل الحراري أقل أهمية من جدة لكن الجودة الصوتية مهمة بين الجيران. اختر سيراميكاً معتمداً للممرات عالي الحركة. راجع تمديدات الغاز والكهرباء قبل الجبس؛ إعادة الفتح مزعجة في شقة يُسكنها أفراد كبار في العائلة.',
    introEn:
      'Apartment finishing in Madinah needs phased MEP tests before tile and clear handover checklists—avoid one lump quote with hidden wet-area risk.',
    pointsAr: [
      'قسّم الدفعات على اختبار عزل الحمام وضغط المياه قبل السيراميك.',
      'راجع العزل الصوتي بين الشقق قبل إغلاق الجبس.',
      'لا تسلم الدفعة الأخيرة قبل قائمة تسليم موثّقة.',
    ],
    pointsEn: [
      'Stage payments on wet-area tests before tile.',
      'Confirm sound insulation before gypsum close-out.',
      'Hold final payment until a signed punch list.',
    ],
  },
  {
    regionSlug: 'madinah',
    citySlug: 'madinah',
    serviceSlug: 'general-contracting',
    updatedAt: '2026-12-08',
    introAr:
      'المقاولات في المدينة المنورة تحتاج احتراماً لخصوصية الحي وتقليل الضوضاء، خاصة في التجديدات القريبة من المناطق الحساسة. المشاريع الصغيرة للفلل في الأحياء الشمالية تتطلب تنسيق توريد مواد عبر طرق محددة في أوقات معينة. اربط الدفعات باختبارات سباكة وكهرباء موثقة، وحافظ على سجل صور يومي لأن المالك قد لا يسكن قرب الموقع طوال الأسبوع.',
    introEn:
      'General contracting in Madinah means staged sign-offs, permit clarity, and separating material supply from labor—not verbal milestone promises.',
    pointsAr: [
      'اربط كل دفعة بمعاينة مرحلية موثّقة بالصور.',
      'تحقق من تصاريح المجمع أو البلدية قبل أعمال الواجهة.',
      'احتفظ بسجل زيارات يومي إذا لم تكن قريباً من الموقع.',
    ],
    pointsEn: [
      'Tie each payment to photographed stage sign-off.',
      'Confirm compound or municipal permits for façade work.',
      'Keep a daily site log if you are remote.',
    ],
  },
  {
    regionSlug: 'madinah',
    citySlug: 'madinah',
    serviceSlug: 'pest-control',
    updatedAt: '2026-12-08',
    introAr:
      'مكافحة الحشرات في المدينة المنورة تظهر غالباً كنمل أو حشرات مخزنية في منازل تُخزّن التمور والمكسرات، خاصة قبل الشتاء. الغبار المتسرب من نوافذ غير محكمة يجذب العناكب. افحص المخزن وخزائن المطبخ قبل الرش، واستخدم طعوماً في الأماكن التي لا يصل إليها الرش إن كانت هناك أطفال أو كبار سن.',
    introEn:
      'Pest control in Madinah should trace moisture, food, and entry points—confirm re-entry time for children before agreeing to a full spray.',
    pointsAr: [
      'أغلق شقوق الأبواب والنوافذ بعد العواصف قبل الرش.',
      'تتبع مصادر الطعام في المطبخ والمخزن لا الرائحة فقط.',
      'اسأل عن فترة الأمان للأطفال والحيوانات.',
    ],
    pointsEn: [
      'Seal gaps after storms before interior treatment.',
      'Trace pantry food sources, not odors alone.',
      'Ask child and pet re-entry windows.',
    ],
  },
  {
    regionSlug: 'eastern',
    citySlug: 'dammam',
    serviceSlug: 'plumbing',
    updatedAt: '2026-12-08',
    introAr:
      'سباكة الدمام تتأثر بالملوحة والرطوبة على محابس الحدائق والأسطح، وتسارع تآكل بعض الوصلات الحديدية في الفلل الساحلية. شبكة الصرف قد تعاني انسداداً إذا دخل رمل مناقش البحر مع مياه الغسيل. قبل تركيب خلاط جديد، قس الضغط ليلاً ونهاراً. في الأبراج، انسداد مواسير المطبخ المشتركة يسبب تسرباً بين الطوابق؛ اطلب فحصاً بالكاميرا لا إصلاحاً سطحياً فقط.',
    introEn:
      'Dammam plumbing starts with district pressure, tank type, and whether you need a local fix or a full network check—not a blind mixer swap.',
    pointsAr: [
      'في الدمام اسأل عن قياس ضغط قبل استبدال المواسير الظاهرة فقط.',
      'راقب فاتورة المياه بعد أعمال حفر مجاورة؛ القفزة المفاجئة تعني غالباً تسرباً مخفياً.',
      'لا تُغلق البلاط قبل اختبار الصرف والضغط في الحمامات الجديدة.',
    ],
    pointsEn: [
      'Ask for a pressure reading before visible pipe swaps in Dammam.',
      'Watch the water bill after nearby digging—sudden jumps usually mean hidden leaks.',
      'Do not close tile until drain and pressure tests pass in new baths.',
    ],
  },
  {
    regionSlug: 'eastern',
    citySlug: 'dammam',
    serviceSlug: 'painting',
    updatedAt: '2026-12-08',
    introAr:
      'دهان الدمام يجب أن يقاوم رطوبة الخليج وأملاحاً تهب على الأسطح المكشوفة في أحياء مثل الشاطئ. الواجهات الخرسانية تحتاج عازلاً قبل الدهان، وإلا يظهر التقشر خلال موسم واحد. داخلياً، راقب بقع العفن خلف الخزائن القريبة من التكييف. اختر أوقات دهان خارجي بعيداً عن أيام الضباب البحري الكثيف، واطلب من الفريق إزالة الطحلب الخفيف على أسوار الفلل قبل الطلاء.',
    introEn:
      'Painting in Dammam must match local dust, humidity, or salt—not a one-size interior emulsion. Approve a sample wall before paying for the full flat.',
    pointsAr: [
      'اطلب نظام دهان يذكر مقاومة الغبار أو الملوحة حسب موقع الواجهة.',
      'عالج الرطوبة والتشققات قبل الطبقة النهائية؛ الطلاء التجميلي فوق العفن يفشل سريعاً.',
      'جدولة الدهان الخارجي بعيداً عن أيام الرياح القوية أو الضباب الكثيف.',
    ],
    pointsEn: [
      'Specify dust or salt resistance for Dammam façades.',
      'Fix damp spots and cracks before finish coats.',
      'Schedule exterior work away from peak wind or coastal fog days.',
    ],
  },
  {
    regionSlug: 'eastern',
    citySlug: 'dammam',
    serviceSlug: 'air-conditioning',
    updatedAt: '2026-12-08',
    introAr:
      'التكييف في الدمام يعمل تحت حمل حراري ورطوبة مرتفعين معظم السنة، ما يجعل انسداد الفلاتر وتسرب صرف المكيف وظهور روائح من الوحدات الداخلية أعراضاً متكررة. قبل الصيانة، فرّق بين ضعف التبريد بسبب اتساخ الوحدة وبين نقص التبريد بسبب تسرب غاز. اربط الدليل بسياق الدمام: الغبار البحري والصحراوي، وأسطح الشقق، وتنظيف الصرف قبل موسم الذروة.',
    introEn:
      'Cooling in Dammam runs long hours under dust or humidity—separate filter and drain service from refrigerant or electrical faults before you book.',
    pointsAr: [
      'قصّر دورة تنظيف الفلاتر إذا كانت الوحدة الخارجية مكشوفة للغبار.',
      'تحقق من ميل وصرف المكثف على الشرفة أو السطح.',
      'سجّل صوت الوحدة الخارجية بعد العواصف قبل فشل التبريد.',
    ],
    pointsEn: [
      'Shorten filter cycles if outdoor units face open dust in Dammam.',
      'Confirm condensate slope on balconies or roofs.',
      'Log outdoor-unit noise after storms before cooling fails.',
    ],
  },
  {
    regionSlug: 'eastern',
    citySlug: 'dammam',
    serviceSlug: 'home-cleaning',
    updatedAt: '2026-12-08',
    introAr:
      'تنظيف المنازل في الدمام يتطلب مواجهة رطوبة داخلية إذا أُهملت الشفاطات، وترسب أملاح على زجاج الشرفات المطلة على الخليج. غبار الطرق السريع يصل إلى الستائر حتى في أحياء بعيدة نسبياً عن الشاطئ. عند التنظيف العميق، اطلب تلميع الأرضيات السيراميكية من بقايا ملح بعد فتح النوافذ ليلاً، ونظف فلاتر المكيف المرئية لأنها تمتلئ خلال أسابيع قليلة صيفاً.',
    introEn:
      'Home cleaning in Dammam should match dust ingress, humidity, or rental turnover—say if you need maintenance or a deep post-renovation pass.',
    pointsAr: [
      'ابدأ بالمفروشات والستائر قبل مسح الأرضيات في الشقق المغلقة طويلاً.',
      'اطلب تنظيف فلاتر المكيّف المرئية وشفاط المطبخ في المناطق الغبارية.',
      'احجز مبكراً قبل المواسم التي يرتفع فيها الطلب على التنظيف العميق.',
    ],
    pointsEn: [
      'Vacuum upholstery before mopping in long-closed flats.',
      'Include visible AC fins and range hoods in dusty districts.',
      'Book early before peak-season deep-clean demand.',
    ],
  },
  {
    regionSlug: 'eastern',
    citySlug: 'dammam',
    serviceSlug: 'furniture-moving',
    updatedAt: '2026-12-08',
    introAr:
      'نقل العفش في الدمام غالباً يعني التنقل داخل المثلث الشرقي أو من فيلا ساحلية إلى عمارة في وسط المدينة. الرطوبة تتطلب تغليفاً للأقمشة حتى في المسافات القصيرة إذا انتظر الأثاث في الشمس. ناقش مسار الشاحنة عبر جسر الملك فهد إن كان النقل إلى الخبر، واحسب وقت التحميل على السطح إذا لم يكن هناك مصعد بضائع.',
    introEn:
      'Furniture moves in Dammam depend on parking, stairs, humidity wraps, and traffic—not distance alone. Lock disassembly and insurance before signing.',
    pointsAr: [
      'اطلب صوراً للسلالم والمواقف لتجنب رسوم يوم النقل.',
      'غطِّ الخشب والأقمشة إذا كان الانتظار على الشارع طويلاً.',
      'وثّق حالة القطع الكبيرة بالصور قبل التحميل.',
    ],
    pointsEn: [
      'Request stair and parking photos to avoid surprise fees.',
      'Wrap wood and fabric if curb wait times are long.',
      'Photo large items before loading.',
    ],
  },
  {
    regionSlug: 'eastern',
    citySlug: 'dammam',
    serviceSlug: 'apartment-finishing',
    updatedAt: '2026-12-08',
    introAr:
      'تشطيب الشقق في الدمام يشهد طلباً على مطابخ مقاومة للرطوبة وأرضيات مقاومة للانزلاق في مداخل الشقق المطلة على البحر. العزل المائي في الحمامات ليس رفاهية بسبب البخار الدائم. عند اختيار التكييف، خطط لمسارات صرف لا تسقط المياه على جدران الجيران في الأبراج. راجع جودة الألومنيوم للنوافذ لأن الملوحة تفضي إلى تآكل سريع في الوحدات الرخيصة.',
    introEn:
      'Apartment finishing in Dammam needs phased MEP tests before tile and clear handover checklists—avoid one lump quote with hidden wet-area risk.',
    pointsAr: [
      'قسّم الدفعات على اختبار عزل الحمام وضغط المياه قبل السيراميك.',
      'راجع العزل الصوتي بين الشقق قبل إغلاق الجبس.',
      'لا تسلم الدفعة الأخيرة قبل قائمة تسليم موثّقة.',
    ],
    pointsEn: [
      'Stage payments on wet-area tests before tile.',
      'Confirm sound insulation before gypsum close-out.',
      'Hold final payment until a signed punch list.',
    ],
  },
  {
    regionSlug: 'eastern',
    citySlug: 'dammam',
    serviceSlug: 'general-contracting',
    updatedAt: '2026-12-08',
    introAr:
      'المقاولات في الدمام تعني تنسيق فرق تحت رطوبة عالية، مع احتياج متكرر لأعمال صيانة واجهات وأحياناً إصلاح تسربات أسطح بعد أمطار نادرة لكن عنيفة. المشاريع في المناطق الصناعية القريبة تتطلب اهتماماً بغبار إضافي على المواد. افصل في العقد مسؤولية العزل عن التكييف والسباكة، لأن الخلافات الشائعة تبدأ من تسرب لم يُكتشف قبل إغلاق الجبس.',
    introEn:
      'General contracting in Dammam means staged sign-offs, permit clarity, and separating material supply from labor—not verbal milestone promises.',
    pointsAr: [
      'اربط كل دفعة بمعاينة مرحلية موثّقة بالصور.',
      'تحقق من تصاريح المجمع أو البلدية قبل أعمال الواجهة.',
      'احتفظ بسجل زيارات يومي إذا لم تكن قريباً من الموقع.',
    ],
    pointsEn: [
      'Tie each payment to photographed stage sign-off.',
      'Confirm compound or municipal permits for façade work.',
      'Keep a daily site log if you are remote.',
    ],
  },
  {
    regionSlug: 'eastern',
    citySlug: 'dammam',
    serviceSlug: 'pest-control',
    updatedAt: '2026-12-08',
    introAr:
      'مكافحة الحشرات في الدمام تشمل صراصير ليلية في المطابخ الرطبة وحشرات طيران قرب الإضاءة الخارجية في الفلل ذات الحدائق المسقاة مساءً. القرب من المستنقعات والمزارع في الأطراف يجلب ناموساً في فصول محددة. أغلق فتحات التكييف عند استخدام رشّ داخلي، واسأل عن معالجة خزانات المياه المفتوحة في الحديقة إن وُجدت لأنها تربي يرقات.',
    introEn:
      'Pest control in Dammam should trace moisture, food, and entry points—confirm re-entry time for children before agreeing to a full spray.',
    pointsAr: [
      'أغلق شقوق الأبواب والنوافذ بعد العواصف قبل الرش.',
      'تتبع مصادر الطعام في المطبخ والمخزن لا الرائحة فقط.',
      'اسأل عن فترة الأمان للأطفال والحيوانات.',
    ],
    pointsEn: [
      'Seal gaps after storms before interior treatment.',
      'Trace pantry food sources, not odors alone.',
      'Ask child and pet re-entry windows.',
    ],
  },
  {
    regionSlug: 'eastern',
    citySlug: 'dhahran',
    serviceSlug: 'water-tank-cleaning',
    updatedAt: '2026-12-08',
    introAr:
      'تنظيف خزانات المياه في الظهران يختلف عن مدن أخرى بسبب طبيعة المياه المحلية، وانتشار الخزانات العلوية في الفلل والمجمعات السكنية، وارتفاع الحرارة صيفاً التي تسرّع تكوّن الرواسب والأغشية داخل الخزان. هذه الصفحة تشرح ما يجب التحقق منه قبل التنظيف في الظهران تحديداً: نوع الخزان خرساني أو فيبر أو بلاستيك، موقع الغطاء، وعلامات العكارة أو الرائحة بعد انقطاع المياه أو أعمال السباكة في الحي.',
    introEn:
      'Water-tank cleaning in Dhahran differs because of local water chemistry, rooftop tanks on villas and compounds, and summer heat that speeds sediment and biofilm. Check tank type, lid access, and odor after outages before you book.',
    pointsAr: [
      'افحص غطاء الخزان العلوي بعد العواصف الرملية الشائعة في الشرقية؛ دخول الغبار علامة مبكرة على الحاجة للتنظيف.',
      'اسأل عن طريقة التعقيم المناسبة لنوع خزانات المجمعات السكنية في الظهران دون خلط مواد تؤثر على شبكة المنزل.',
      'اربط موعد التنظيف بفحص بسيط لجودة المياه إذا لاحظت تغيّراً بعد أعمال صيانة في الحي أو المجمع.',
    ],
    pointsEn: [
      'Check rooftop lids after Eastern Province sandstorms—dust entry is an early warning.',
      'Ask for disinfection suited to compound tank types in Dhahran.',
      'Pair cleaning with a simple water-quality check after nearby plumbing work.',
    ],
  },
  {
    regionSlug: 'al-baha',
    citySlug: 'al-baha',
    serviceSlug: 'pest-control',
    updatedAt: '2026-12-08',
    introAr:
      'مكافحة الحشرات في الباحة تتأثر بالمناخ الجبلي والرطوبة الموسمية وانتشار بعض الآفات حول المزارع والمنازل الريفية أكثر من المدن الساحلية. قبل اختيار أسلوب المكافحة، حدّد إن كانت المشكلة داخل المنزل أم في الحديقة والمخازن، وهل ظهرت بعد موسم أمطار أو تخزين حبوب وأعلاف. الصفحة توضّح أسئلة عملية تناسب طبيعة الباحة دون الاعتماد على نص عام لكل المدن.',
    introEn:
      'Pest control in Al Baha follows mountain humidity, seasonal rain, and farm-edge infestations. Clarify indoor versus garden or pantry issues before choosing a spray or bait program.',
    pointsAr: [
      'ركّز على نقاط دخول الرطوبة والشقوق في المباني الحجرية والقديمة الشائعة في المنطقة.',
      'ميّز بين حشرات موسمية بعد الأمطار وآفة مستمرة تحتاج تتبّع مصدر الغذاء أو الرطوبة.',
      'اطلب توضيحاً عن فترة الأمان للأطفال والحيوانات إن كان المنزل ملاصقاً لحديقة أو مزرعة.',
    ],
    pointsEn: [
      'Seal moisture entry points common in older stone buildings.',
      'Separate seasonal post-rain pests from ongoing infestations tied to food or damp.',
      'Ask safety windows for children and pets near gardens or farms.',
    ],
  },
  {
    regionSlug: 'makkah',
    citySlug: 'jeddah',
    serviceSlug: 'water-tank-cleaning',
    updatedAt: '2026-12-08',
    introAr:
      'خزانات المياه في جدة تواجه تحدياً إضافياً بسبب الرطوبة والملوحة النسبية قرب البحر، وكثرة الخزانات على أسطح العمائر القديمة والجديدة. الرواسب والطعم المتغيّر بعد انقطاع المياه أو أعمال الشبكة في الحي يستحقان فحص الغطاء والمحابس قبل التنظيف الكامل. هذه الصفحة توضّح خصوصية جدة مقارنة بمدن داخلية أجف مناخاً وتربط بين صيانة الخزان وصحة التمديدات الداخلية.',
    introEn:
      'Jeddah tanks face humidity and coastal exposure plus crowded rooftop access on old and new blocks. Inspect lids and valves after outages before a full clean—not the same schedule as inland cities.',
    pointsAr: [
      'افحص علامات التآكل حول المحابس المعدنية المعرّضة لهواء بحري رطب في أحياء جدة الساحلية.',
      'تأكد أن غطاء الخزان محكم بعد التنظيف؛ دخول الرطوبة والحشرات أسرع في المناخ الساحلي.',
      'اربط التنظيف بجدول تفقد دوري أقصر إذا كان الخزان قديماً أو مكشوفاً على السطح العالي.',
    ],
    pointsEn: [
      'Inspect corrosion on metal valves in coastal Jeddah districts.',
      'Reseal lids after cleaning—coastal humidity invites pests faster.',
      'Use a shorter inspection cycle for old high-rise rooftop tanks.',
    ],
  },]

const byKey = new Map(
  saUniquePages.map((p) => [key(p.regionSlug, p.citySlug, p.serviceSlug), p]),
)

const byCityService = new Map(
  saUniquePages.map((p) => [`${p.citySlug}/${p.serviceSlug}`, p]),
)

export function getSaUniqueContent(
  regionSlug: string,
  citySlug: string,
  serviceSlug: string,
): SaUniquePage | undefined {
  return (
    byKey.get(key(regionSlug, citySlug, serviceSlug)) ||
    byCityService.get(`${citySlug}/${serviceSlug}`)
  )
}

export function isSaIndexable(
  regionSlug: string,
  citySlug: string,
  serviceSlug: string,
): boolean {
  const page = getSaUniqueContent(regionSlug, citySlug, serviceSlug)
  return Boolean(page && page.introAr.trim().length >= 120)
}
