// Comprehensive Interactive Educational System - النظام التعليمي التفاعلي الشامل
// Interactive Vector Diagrams for Grade 5 Primary Science (Unit 1: Classification & Diversity)
// العلوم - الصف الخامس الابتدائي - الوحدة الأولى: التصنيف والتنوع (6 لوحات SVG)
// إعداد وتطوير: إعداد المهندس أسامة خليل هاشم

window.G5_SCIENCE_DIAGRAMS = [
  {
    id: 'diag_g5_sci_flower_parts',
    lessonId: 50111,
    chapterId: 50101,
    title: 'تركيب الزهرة وأجزاؤها الأربعة الرئيسة',
    category: 'النباتات الزهرية',
    formula: 'أجزاء الزهرة = الكأس (الأوراق الخضر) + التويج (البتلات الملونة) + الطلع (عضو التذكير) + المتاع (عضو التأنيث)',
    summary: 'الزهرة هي عضو التكاثر في النباتات الزهرية، وتتكون من أربعة أجزاء رئيسة تعمل معاً لإتمام التلقيح والإخصاب وتكوين الثمار والبذور.',
    keyPoints: [
      'الكأس: أوراق خضراء تحمي برعم الزهرة قبل تفتحه.',
      'التويج: أوراق ملونة ذات رائحة عطرية تجذب الحشرات للتلقيح.',
      'الطلع: العضو الذكري في الزهرة وينتج حبوب اللقاح.',
      'المتاع: العضو الأنثوي في الزهرة ويحتوي على المبيض الذي يكوّن البذور.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 420" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="420" rx="12" fill="#f0fdf4"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#059669"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">تركيب الزهرة وأجزاؤها الأربعة (النباتات الزهرية — الخامس الابتدائي)</text>

  <!-- Flower drawing centered left -->
  <g transform="translate(230, 215)">
    <!-- Stem -->
    <rect x="-8" y="62" width="16" height="105" rx="6" fill="#15803d"/>
    <!-- Calyx / Sepals -->
    <path d="M-8 66 Q-58 84 -78 46 Q-36 42 -6 56 Z" fill="#16a34a" stroke="#14532d" stroke-width="2"/>
    <path d="M8 66 Q58 84 78 46 Q36 42 6 56 Z" fill="#16a34a" stroke="#14532d" stroke-width="2"/>
    <!-- Corolla / Petals -->
    <ellipse cx="-62" cy="-24" rx="48" ry="26" transform="rotate(-28 -62 -24)" fill="#fb7185" stroke="#be123c" stroke-width="2"/>
    <ellipse cx="62" cy="-24" rx="48" ry="26" transform="rotate(28 62 -24)" fill="#fb7185" stroke="#be123c" stroke-width="2"/>
    <ellipse cx="-52" cy="24" rx="44" ry="22" transform="rotate(18 -52 24)" fill="#fda4af" stroke="#be123c" stroke-width="2"/>
    <ellipse cx="52" cy="24" rx="44" ry="22" transform="rotate(-18 52 24)" fill="#fda4af" stroke="#be123c" stroke-width="2"/>
    <ellipse cx="0" cy="-68" rx="32" ry="44" fill="#f43f5e" stroke="#be123c" stroke-width="2"/>
    <!-- Stamens (Androecium) -->
    <path d="M-26 30 Q-42 -15 -40 -48" stroke="#ca8a04" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="-40" cy="-52" rx="9" ry="5" fill="#facc15" stroke="#a16207" stroke-width="1.5"/>
    <path d="M26 30 Q42 -15 40 -48" stroke="#ca8a04" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="40" cy="-52" rx="9" ry="5" fill="#facc15" stroke="#a16207" stroke-width="1.5"/>
    <!-- Pistil (Gynoecium) -->
    <path d="M0 58 C-28 56 -32 16 -10 2 L-8 -44 L8 -44 L10 2 C32 16 28 56 0 58 Z" fill="#fef08a" stroke="#15803d" stroke-width="2.5"/>
    <ellipse cx="0" cy="-47" rx="14" ry="6" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/>
    <!-- Ovules -->
    <circle cx="-7" cy="26" r="5" fill="#dcfce7" stroke="#15803d" stroke-width="1.5"/>
    <circle cx="7" cy="26" r="5" fill="#dcfce7" stroke="#15803d" stroke-width="1.5"/>
    <circle cx="0" cy="39" r="5" fill="#dcfce7" stroke="#15803d" stroke-width="1.5"/>

    <!-- Callout Lines -->
    <line x1="78" y1="-34" x2="178" y2="-92" stroke="#be123c" stroke-width="2" stroke-dasharray="4,3"/>
    <line x1="45" y1="-52" x2="178" y2="-28" stroke="#a16207" stroke-width="2" stroke-dasharray="4,3"/>
    <line x1="12" y1="20" x2="178" y2="38" stroke="#15803d" stroke-width="2" stroke-dasharray="4,3"/>
    <line x1="60" y1="62" x2="178" y2="108" stroke="#166534" stroke-width="2" stroke-dasharray="4,3"/>
  </g>

  <!-- Info Cards Right -->
  <g transform="translate(415, 84)">
    <rect width="335" height="62" rx="10" fill="#fff1f2" stroke="#fb7185" stroke-width="2"/>
    <text x="318" y="25" font-size="13.5" font-weight="bold" fill="#9f1239" text-anchor="end">1. التويج (الأوراق الملونة - البتلات)</text>
    <text x="318" y="47" font-size="11.5" fill="#4c0519" text-anchor="end">تجذب الحشرات كالنحل والفراشات للمساعدة في التلقيح</text>
  </g>

  <g transform="translate(415, 160)">
    <rect width="335" height="62" rx="10" fill="#fefce8" stroke="#facc15" stroke-width="2"/>
    <text x="318" y="25" font-size="13.5" font-weight="bold" fill="#854d0e" text-anchor="end">2. الطلع (عضو التكاثر الذكري)</text>
    <text x="318" y="47" font-size="11.5" fill="#713f12" text-anchor="end">يكوّن حبوب اللقاح اللازمة لإتمام عملية التكاثر</text>
  </g>

  <g transform="translate(415, 236)">
    <rect width="335" height="62" rx="10" fill="#ecfdf5" stroke="#34d399" stroke-width="2"/>
    <text x="318" y="25" font-size="13.5" font-weight="bold" fill="#065f46" text-anchor="end">3. المتاع (عضو التكاثر الأنثوي)</text>
    <text x="318" y="47" font-size="11.5" fill="#064e3b" text-anchor="end">يضم المبيض الذي يحتوي على البويضات وتتحول لبذور</text>
  </g>

  <g transform="translate(415, 312)">
    <rect width="335" height="62" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
    <text x="318" y="25" font-size="13.5" font-weight="bold" fill="#14532d" text-anchor="end">4. الكأس (الأوراق الخضراء)</text>
    <text x="318" y="47" font-size="11.5" fill="#166534" text-anchor="end">مجموعة أوراق خضر تحمي برعم الزهرة قبل تفتحه</text>
  </g>

  <text x="390" y="402" font-size="11" font-weight="bold" fill="#065f46" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_monocot_dicot',
    lessonId: 50111,
    chapterId: 50101,
    title: 'المقارنة بين ذوات الفلقة الواحدة وذوات الفلقتين',
    category: 'النباتات الزهرية',
    formula: 'النباتات الزهرية = ذوات الفلقة الواحدة (القمح، الذرة، النخيل) + ذوات الفلقتين (الباقلاء، الحمص، التفاح)',
    summary: 'تُقسّم النباتات الزهرية بحسب عدد فلقات البذرة إلى مجموعتين رئيستين: ذوات الفلقة الواحدة وذوات الفلقتين، وتختلف في شكل البذرة وتعرّق الأوراق والجذور.',
    keyPoints: [
      'ذوات الفلقة الواحدة: تتكون البذرة من كتلة واحدة كالقمح والذرة والتمر.',
      'ذوات الفلقتين: تتكون البذرة من كتلتين متقابلتين كالباقلاء والفاصوليا والحمص.',
      'النباتات الزهرية تُنتج أزهاراً تتحول إلى ثمار تحتوي على البذور.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#f8fafc"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#0d9488"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">تصنيف النباتات الزهرية: ذوات الفلقة الواحدة مقابل ذوات الفلقتين</text>

  <!-- Dicot Left -->
  <g transform="translate(36, 78)">
    <rect width="338" height="270" rx="14" fill="#ecfdf5" stroke="#10b981" stroke-width="2.5"/>
    <rect width="338" height="42" rx="12" fill="#047857"/>
    <text x="169" y="27" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">ذوات الفلقتين (كتلتان متقابلتان)</text>
    <!-- Two halves seed -->
    <g transform="translate(169, 98)">
      <ellipse cx="-26" cy="0" rx="22" ry="30" fill="#fde68a" stroke="#b45309" stroke-width="2.5"/>
      <ellipse cx="26" cy="0" rx="22" ry="30" fill="#fde68a" stroke="#b45309" stroke-width="2.5"/>
      <line x1="0" y1="-26" x2="0" y2="26" stroke="#92400e" stroke-width="2" stroke-dasharray="4,3"/>
    </g>
    <text x="169" y="152" font-size="12.5" font-weight="bold" fill="#065f46" text-anchor="middle">البذرة: تنقسم إلى فلقتين (نصفين)</text>
    <text x="315" y="182" font-size="12" fill="#1e293b" text-anchor="end">• الأوراق: عريضة ذات تعرّق شبكي غالباً</text>
    <text x="315" y="208" font-size="12" fill="#1e293b" text-anchor="end">• الجذور: جذر رئيسي وتدي متفرّع</text>
    <text x="315" y="234" font-size="12" font-weight="bold" fill="#047857" text-anchor="end">• أمثلة: الباقلاء، الحمص، الفاصوليا، التفاح</text>
    <text x="315" y="256" font-size="11.5" fill="#475569" text-anchor="end">• تتكاثر بالبذور الناتجة عن الأزهار</text>
  </g>

  <!-- Monocot Right -->
  <g transform="translate(406, 78)">
    <rect width="338" height="270" rx="14" fill="#fffbeb" stroke="#f59e0b" stroke-width="2.5"/>
    <rect width="338" height="42" rx="12" fill="#d97706"/>
    <text x="169" y="27" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">ذوات الفلقة الواحدة (كتلة واحدة)</text>
    <!-- Single seed -->
    <g transform="translate(169, 98)">
      <ellipse cx="0" cy="0" rx="34" ry="26" fill="#fde047" stroke="#a16207" stroke-width="2.5"/>
      <path d="M-8 16 Q0 -2 12 -14" stroke="#ca8a04" stroke-width="2" fill="none"/>
    </g>
    <text x="169" y="152" font-size="12.5" font-weight="bold" fill="#92400e" text-anchor="middle">البذرة: كتلة واحدة غير مقسومة</text>
    <text x="315" y="182" font-size="12" fill="#1e293b" text-anchor="end">• الأوراق: رفيعة طويلة ذات تعرّق متوازٍ</text>
    <text x="315" y="208" font-size="12" fill="#1e293b" text-anchor="end">• الجذور: ليفية متفرّعة متساوية</text>
    <text x="315" y="234" font-size="12" font-weight="bold" fill="#b45309" text-anchor="end">• أمثلة: القمح، الذرة، الشعير، النخيل</text>
    <text x="315" y="256" font-size="11.5" fill="#475569" text-anchor="end">• تتكاثر بالبذور الناتجة عن الأزهار</text>
  </g>

  <text x="390" y="373" font-size="11" font-weight="bold" fill="#0f766e" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_nonflowering_plants',
    lessonId: 50112,
    chapterId: 50101,
    title: 'النباتات اللازهرية والتكاثر بالأبواغ (الحزازيات والسرخسيات)',
    category: 'النباتات اللازهرية',
    formula: 'النباتات اللازهرية (لا أزهار • لا بذور) ➔ تتكاثر بالأبواغ (الحزازيات + السرخسيات)',
    summary: 'النباتات اللازهرية لا تمتلك أزهاراً ولا تكوّن بذوراً، وتعتمد في تكاثرها على الأبواغ المحفوظة داخل كيس الأبواغ. من أشهر مجموعاتها الحزازيات والسرخسيات.',
    keyPoints: [
      'الأبواغ: خلايا تكاثرية دقيقة تنمو لتكوّن نباتاً جديداً عند توفر الظروف المناسبة.',
      'الحزازيات: نباتات خضراء صغيرة تعيش في الأماكن الرطبة الظليلة ولا أزهار لها.',
      'السرخسيات: نباتات لها سيقان وأوراق وجذور وتوجد أكياس الأبواغ على السطح السفلي لأوراقها.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#f0fdf4"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#15803d"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">النباتات اللازهرية: لا أزهار ولا بذور (تتكاثر بالأبواغ)</text>

  <!-- Mosses -->
  <g transform="translate(36, 80)">
    <rect width="225" height="260" rx="12" fill="#ffffff" stroke="#86efac" stroke-width="2"/>
    <rect width="225" height="36" rx="10" fill="#16a34a"/>
    <text x="112" y="24" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">1. الحزازيات</text>
    <g transform="translate(112, 112)">
      <rect x="-65" y="16" width="130" height="14" rx="5" fill="#78350f"/>
      <path d="M-45 16 Q-35 -20 -25 16 M-20 16 Q-10 -26 0 16 M5 16 Q15 -22 25 16 M30 16 Q40 -18 50 16" stroke="#16a34a" stroke-width="6" fill="none" stroke-linecap="round"/>
      <line x1="-10" y1="-12" x2="-10" y2="-40" stroke="#854d0e" stroke-width="2"/>
      <circle cx="-10" cy="-42" r="6" fill="#ca8a04"/>
      <line x1="15" y1="-10" x2="15" y2="-36" stroke="#854d0e" stroke-width="2"/>
      <circle cx="15" cy="-38" r="6" fill="#ca8a04"/>
    </g>
    <text x="112" y="168" font-size="12" font-weight="bold" fill="#14532d" text-anchor="middle">نباتات صغيرة رطبة الظل</text>
    <text x="208" y="196" font-size="11.5" fill="#334155" text-anchor="end">• تعيش على الصخور الرطبة</text>
    <text x="208" y="218" font-size="11.5" fill="#334155" text-anchor="end">• لا تمتلك أزهاراً ولا بذوراً</text>
    <text x="208" y="240" font-size="11.5" fill="#15803d" font-weight="bold" text-anchor="end">• تتكاثر بالأبواغ في الكيس</text>
  </g>

  <!-- Ferns -->
  <g transform="translate(278, 80)">
    <rect width="225" height="260" rx="12" fill="#ffffff" stroke="#34d399" stroke-width="2"/>
    <rect width="225" height="36" rx="10" fill="#059669"/>
    <text x="112" y="24" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">2. السرخسيات</text>
    <g transform="translate(112, 118)">
      <path d="M0 32 Q-8 -18 28 -48" stroke="#065f46" stroke-width="3.5" fill="none"/>
      <ellipse cx="-2" cy="8" rx="16" ry="5" transform="rotate(-15 -2 8)" fill="#10b981"/>
      <ellipse cx="4" cy="-6" rx="18" ry="5" transform="rotate(-12 4 -6)" fill="#10b981"/>
      <ellipse cx="11" cy="-20" rx="16" ry="4.5" transform="rotate(-10 11 -20)" fill="#34d399"/>
      <ellipse cx="19" cy="-34" rx="12" ry="4" transform="rotate(-8 19 -34)" fill="#34d399"/>
      <circle cx="8" cy="-4" r="2.2" fill="#92400e"/>
      <circle cx="-4" cy="9" r="2.2" fill="#92400e"/>
      <circle cx="14" cy="-19" r="2.2" fill="#92400e"/>
    </g>
    <text x="112" y="168" font-size="12" font-weight="bold" fill="#065f46" text-anchor="middle">أوراقها تحمل أكياس أبواغ</text>
    <text x="208" y="196" font-size="11.5" fill="#334155" text-anchor="end">• أكبر حجماً من الحزازيات</text>
    <text x="208" y="218" font-size="11.5" fill="#334155" text-anchor="end">• لها جذور وسيقان وأوراق</text>
    <text x="208" y="240" font-size="11.5" fill="#047857" font-weight="bold" text-anchor="end">• أبواغها أسفل الورقة</text>
  </g>

  <!-- Spores Cycle -->
  <g transform="translate(520, 80)">
    <rect width="224" height="260" rx="12" fill="#fefce8" stroke="#facc15" stroke-width="2"/>
    <rect width="224" height="36" rx="10" fill="#ca8a04"/>
    <text x="112" y="24" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">3. آلية التكاثر بالأبواغ</text>
    <g transform="translate(112, 92)">
      <rect x="-82" y="-16" width="164" height="32" rx="8" fill="#fef08a" stroke="#ca8a04"/>
      <text x="0" y="5" font-size="12" font-weight="bold" fill="#713f12" text-anchor="middle">كيس الأبواغ ينضج</text>
      <text x="0" y="34" font-size="18" fill="#a16207" text-anchor="middle">↓</text>
      <rect x="-82" y="42" width="164" height="32" rx="8" fill="#fef08a" stroke="#ca8a04"/>
      <text x="0" y="63" font-size="12" font-weight="bold" fill="#713f12" text-anchor="middle">ينفتح فتنتشر الأبواغ</text>
      <text x="0" y="92" font-size="18" fill="#a16207" text-anchor="middle">↓</text>
      <rect x="-82" y="100" width="164" height="44" rx="8" fill="#dcfce7" stroke="#16a34a"/>
      <text x="0" y="119" font-size="11.5" font-weight="bold" fill="#14532d" text-anchor="middle">تنمو عند توفر الرطوبة</text>
      <text x="0" y="135" font-size="11.5" font-weight="bold" fill="#14532d" text-anchor="middle">وتكوّن نباتاً لازهرياً جديداً</text>
    </g>
  </g>

  <text x="390" y="370" font-size="11" font-weight="bold" fill="#14532d" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_vertebrates',
    lessonId: 50121,
    chapterId: 50102,
    title: 'مجموعات الحيوانات الفقرية الخمس (ذات العمود الفقري)',
    category: 'الحيوانات الفقرية',
    formula: 'الفقريات = ثابتة الحرارة (الطيور + الثدييات)  •  متغيرة الحرارة (الأسماك + البرمائيات + الزواحف)',
    summary: 'الحيوانات الفقرية تتميز بوجود عمود فقري في الجهة الظهرية من الجسم، وتُصنّف إلى خمس مجموعات رئيسة: الأسماك والبرمائيات والزواحف والطيور والثدييات.',
    keyPoints: [
      'ثابتة درجة الحرارة: تبقى حرارة جسمها ثابتة رغم تغيّر حرارة البيئة (الطيور والثدييات).',
      'متغيرة درجة الحرارة: تتغيّر حرارة جسمها تبعاً للبيئة المحيطة (الأسماك والبرمائيات والزواحف).',
      'تتكيف كل مجموعة بغطاء جسم وأعضاء تنفس تناسب بيئتها.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 410" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="410" rx="12" fill="#f0f9ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#0284c7"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">الحيوانات الفقرية الخمس (تمتلك عموداً فقرياً في الجهة الظهرية)</text>

  <!-- Group Labels -->
  <rect x="30" y="70" width="290" height="30" rx="8" fill="#dcfce7" stroke="#16a34a"/>
  <text x="175" y="90" font-size="12.5" font-weight="bold" fill="#14532d" text-anchor="middle">ثابتة درجة الحرارة (لا تتغير مع الجو)</text>
  <rect x="336" y="70" width="414" height="30" rx="8" fill="#ffedd5" stroke="#ea580c"/>
  <text x="543" y="90" font-size="12.5" font-weight="bold" fill="#9a3412" text-anchor="middle">متغيرة درجة الحرارة (تتغير مع الجو المحيط)</text>

  <!-- 1. Mammals -->
  <g transform="translate(30, 114)">
    <rect width="138" height="238" rx="12" fill="#ffffff" stroke="#16a34a" stroke-width="2"/>
    <text x="69" y="38" font-size="30" text-anchor="middle">🦁</text>
    <text x="69" y="66" font-size="14" font-weight="bold" fill="#14532d" text-anchor="middle">الثدييات</text>
    <line x1="16" y1="78" x2="122" y2="78" stroke="#bbf7d0"/>
    <text x="69" y="102" font-size="11" fill="#334155" text-anchor="middle">تلد وترضع صغارها</text>
    <text x="69" y="124" font-size="11" fill="#334155" text-anchor="middle">يغطيها الشعر/الفراء</text>
    <text x="69" y="146" font-size="11" fill="#334155" text-anchor="middle">تتنفس بالرئتين</text>
    <text x="69" y="182" font-size="11" font-weight="bold" fill="#15803d" text-anchor="middle">أمثلة:</text>
    <text x="69" y="202" font-size="10.5" fill="#475569" text-anchor="middle">الأسد، الحصان،</text>
    <text x="69" y="219" font-size="10.5" fill="#475569" text-anchor="middle">الدلفين، الخفاش</text>
  </g>

  <!-- 2. Birds -->
  <g transform="translate(182, 114)">
    <rect width="138" height="238" rx="12" fill="#ffffff" stroke="#16a34a" stroke-width="2"/>
    <text x="69" y="38" font-size="30" text-anchor="middle">🦅</text>
    <text x="69" y="66" font-size="14" font-weight="bold" fill="#14532d" text-anchor="middle">الطيور</text>
    <line x1="16" y1="78" x2="122" y2="78" stroke="#bbf7d0"/>
    <text x="69" y="102" font-size="11" fill="#334155" text-anchor="middle">تتكاثر بالبيض</text>
    <text x="69" y="124" font-size="11" fill="#334155" text-anchor="middle">يغطيها الريش</text>
    <text x="69" y="146" font-size="11" fill="#334155" text-anchor="middle">منقار وجناحان</text>
    <text x="69" y="182" font-size="11" font-weight="bold" fill="#15803d" text-anchor="middle">أمثلة:</text>
    <text x="69" y="202" font-size="10.5" fill="#475569" text-anchor="middle">الحمام، النسر،</text>
    <text x="69" y="219" font-size="10.5" fill="#475569" text-anchor="middle">النعامة، البطريق</text>
  </g>

  <!-- 3. Reptiles -->
  <g transform="translate(336, 114)">
    <rect width="130" height="238" rx="12" fill="#ffffff" stroke="#ea580c" stroke-width="2"/>
    <text x="65" y="38" font-size="30" text-anchor="middle">🐢</text>
    <text x="65" y="66" font-size="14" font-weight="bold" fill="#9a3412" text-anchor="middle">الزواحف</text>
    <line x1="14" y1="78" x2="116" y2="78" stroke="#fed7aa"/>
    <text x="65" y="102" font-size="11" fill="#334155" text-anchor="middle">تتكاثر بالبيض</text>
    <text x="65" y="124" font-size="11" fill="#334155" text-anchor="middle">حراشف جافة</text>
    <text x="65" y="146" font-size="11" fill="#334155" text-anchor="middle">تتنفس بالرئتين</text>
    <text x="65" y="182" font-size="11" font-weight="bold" fill="#c2410c" text-anchor="middle">أمثلة:</text>
    <text x="65" y="202" font-size="10.5" fill="#475569" text-anchor="middle">السلحفاة، الأفعى،</text>
    <text x="65" y="219" font-size="10.5" fill="#475569" text-anchor="middle">التمساح، السحلية</text>
  </g>

  <!-- 4. Amphibians -->
  <g transform="translate(478, 114)">
    <rect width="130" height="238" rx="12" fill="#ffffff" stroke="#ea580c" stroke-width="2"/>
    <text x="65" y="38" font-size="30" text-anchor="middle">🐸</text>
    <text x="65" y="66" font-size="14" font-weight="bold" fill="#9a3412" text-anchor="middle">البرمائيات</text>
    <line x1="14" y1="78" x2="116" y2="78" stroke="#fed7aa"/>
    <text x="65" y="102" font-size="11" fill="#334155" text-anchor="middle">ماء ويابسة</text>
    <text x="65" y="124" font-size="11" fill="#334155" text-anchor="middle">جلد رطب أملس</text>
    <text x="65" y="146" font-size="11" fill="#334155" text-anchor="middle">خياشيم ثم رئتان</text>
    <text x="65" y="182" font-size="11" font-weight="bold" fill="#c2410c" text-anchor="middle">أمثلة:</text>
    <text x="65" y="202" font-size="10.5" fill="#475569" text-anchor="middle">الضفدع،</text>
    <text x="65" y="219" font-size="10.5" fill="#475569" text-anchor="middle">السمندل</text>
  </g>

  <!-- 5. Fish -->
  <g transform="translate(620, 114)">
    <rect width="130" height="238" rx="12" fill="#ffffff" stroke="#0284c7" stroke-width="2"/>
    <text x="65" y="38" font-size="30" text-anchor="middle">🐟</text>
    <text x="65" y="66" font-size="14" font-weight="bold" fill="#0369a1" text-anchor="middle">الأسماك</text>
    <line x1="14" y1="78" x2="116" y2="78" stroke="#bae6fd"/>
    <text x="65" y="102" font-size="11" fill="#334155" text-anchor="middle">تعيش في الماء</text>
    <text x="65" y="124" font-size="11" fill="#334155" text-anchor="middle">تغطيها القشور</text>
    <text x="65" y="146" font-size="11" fill="#334155" text-anchor="middle">خياشيم وزعانف</text>
    <text x="65" y="182" font-size="11" font-weight="bold" fill="#0284c7" text-anchor="middle">أمثلة:</text>
    <text x="65" y="202" font-size="10.5" fill="#475569" text-anchor="middle">البني، الشبوط،</text>
    <text x="65" y="219" font-size="10.5" fill="#475569" text-anchor="middle">القرش، السردين</text>
  </g>

  <text x="390" y="385" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_invertebrates',
    lessonId: 50122,
    chapterId: 50102,
    title: 'مجموعات الحيوانات اللافقرية الرئيسة (دون عمود فقري)',
    category: 'الحيوانات اللافقرية',
    formula: 'اللافقريات (لا تمتلك عموداً فقرياً) = المساميات + الديدان + المفصليات',
    summary: 'الحيوانات اللافقرية لا تمتلك عموداً فقرياً وتشكل غالبية الحيوانات في الطبيعة. تُدرس في الخامس الابتدائي ضمن ثلاث مجموعات رئيسة: المساميات، الديدان، والمفصليات.',
    keyPoints: [
      'المساميات: أبسط الحيوانات اللافقرية وتمتلئ أجسامها بالثقوب (مثل الإسفنج).',
      'الديدان: أجسامها رخوة طويلة لا أرجل لها (مثل دودة الأرض ودودة الأسكارس).',
      'المفصليات: تمتلك أرجلاً مفصلية وجسماً مقسماً وهيكل خارجياً (مثل النحلة، الفراشة، العنكبوت، الروبيان).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#faf5ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#7c3aed"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">مجموعات الحيوانات اللافقرية (خالية من العمود الفقري)</text>

  <!-- 1. Sponges -->
  <g transform="translate(36, 82)">
    <rect width="225" height="258" rx="14" fill="#ffffff" stroke="#06b6d4" stroke-width="2.5"/>
    <rect width="225" height="40" rx="12" fill="#0891b2"/>
    <text x="112" y="26" font-size="14.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. المساميات</text>
    <text x="112" y="88" font-size="40" text-anchor="middle">🧽</text>
    <text x="208" y="128" font-size="12" fill="#1e293b" text-anchor="end">• أبسط الحيوانات اللافقرية</text>
    <text x="208" y="152" font-size="12" fill="#1e293b" text-anchor="end">• جسمها مملوء بالثقوب والمسام</text>
    <text x="208" y="176" font-size="12" fill="#1e293b" text-anchor="end">• تعيش ثابتة في قاع الماء</text>
    <text x="208" y="200" font-size="12" fill="#1e293b" text-anchor="end">• تتغذى مما يدخل مع الماء</text>
    <rect x="18" y="216" width="189" height="28" rx="6" fill="#ecfeff"/>
    <text x="112" y="235" font-size="12" font-weight="bold" fill="#0e7490" text-anchor="middle">مثال: الإسفنج</text>
  </g>

  <!-- 2. Worms -->
  <g transform="translate(278, 82)">
    <rect width="225" height="258" rx="14" fill="#ffffff" stroke="#ec4899" stroke-width="2.5"/>
    <rect width="225" height="40" rx="12" fill="#db2777"/>
    <text x="112" y="26" font-size="14.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. الديدان</text>
    <text x="112" y="88" font-size="40" text-anchor="middle">🪱</text>
    <text x="208" y="128" font-size="12" fill="#1e293b" text-anchor="end">• أجسام رخوة ممدودة</text>
    <text x="208" y="152" font-size="12" fill="#1e293b" text-anchor="end">• لا تمتلك أرجلاً للحركة</text>
    <text x="208" y="176" font-size="12" fill="#1e293b" text-anchor="end">• بعضها نافع يهوي التربة</text>
    <text x="208" y="200" font-size="12" fill="#1e293b" text-anchor="end">• بعضها متطفل يسبب الأمراض</text>
    <rect x="18" y="216" width="189" height="28" rx="6" fill="#fdf2f8"/>
    <text x="112" y="235" font-size="12" font-weight="bold" fill="#9d174d" text-anchor="middle">مثال: دودة الأرض، الأسكارس</text>
  </g>

  <!-- 3. Arthropods -->
  <g transform="translate(520, 82)">
    <rect width="224" height="258" rx="14" fill="#ffffff" stroke="#f59e0b" stroke-width="2.5"/>
    <rect width="224" height="40" rx="12" fill="#d97706"/>
    <text x="112" y="26" font-size="14.5" font-weight="bold" fill="#ffffff" text-anchor="middle">3. المفصليات</text>
    <text x="112" y="88" font-size="40" text-anchor="middle">🦋</text>
    <text x="208" y="128" font-size="12" fill="#1e293b" text-anchor="end">• أكبر مجموعة حيوانية عدداً</text>
    <text x="208" y="152" font-size="12" fill="#1e293b" text-anchor="end">• لها أرجل مفصلية</text>
    <text x="208" y="176" font-size="12" fill="#1e293b" text-anchor="end">• جسم مقسم إلى أجزاء</text>
    <text x="208" y="200" font-size="12" fill="#1e293b" text-anchor="end">• يغطيها هيكل خارجي صلب</text>
    <rect x="16" y="216" width="192" height="28" rx="6" fill="#fffbeb"/>
    <text x="112" y="235" font-size="11.5" font-weight="bold" fill="#b45309" text-anchor="middle">النحلة، الفراشة، العنكبوت، الروبيان</text>
  </g>

  <text x="390" y="369" font-size="11" font-weight="bold" fill="#5b21b6" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_unit1_map',
    lessonId: 50123,
    chapterId: 50102,
    title: 'الخريطة الذهنية الجامعة للوحدة الأولى: التصنيف والتنوّع',
    category: 'مراجعة الوحدة الأولى',
    formula: 'التصنيف والتنوع = النباتات (زهرية ولازهرية) + الحيوانات (فقرية ولافقرية)',
    summary: 'خريطة تلخص كامل الوحدة الأولى من علوم الخامس الابتدائي، وتربط بين أقسام النباتات وأقسام الحيوانات لسهولة المراجعة قبل الاختبار.',
    keyPoints: [
      'النباتات تُصنّف إلى زهرية (فلقة واحدة / فلقتين) ولازهرية (حزازيات / سرخسيات).',
      'الحيوانات تُصنّف إلى فقرية (5 مجموعات) ولافقرية (مساميات / ديدان / مفصليات).',
      'يساعد التصنيف العلماء على دراسة الكائنات الحية والتعرّف عليها بسهولة.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#f8fafc"/>
  <rect x="20" y="14" width="740" height="40" rx="8" fill="#0f172a"/>
  <text x="390" y="40" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">خريطة الوحدة الأولى: التصنيف والتنوّع (الخامس الابتدائي)</text>

  <!-- Root -->
  <rect x="275" y="72" width="230" height="44" rx="12" fill="#059669"/>
  <text x="390" y="99" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">التصنيف والتنوّع الحيوي</text>

  <!-- Connectors -->
  <path d="M330 116 L195 148 M450 116 L585 148" stroke="#64748b" stroke-width="3" fill="none"/>

  <!-- Left Branch: Plants -->
  <g transform="translate(36, 148)">
    <rect width="318" height="40" rx="10" fill="#16a34a"/>
    <text x="159" y="26" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">الفصل 1: النباتات</text>

    <path d="M90 40 L76 68 M228 40 L242 68" stroke="#16a34a" stroke-width="2.5"/>

    <rect x="0" y="68" width="152" height="126" rx="10" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/>
    <text x="76" y="92" font-size="13" font-weight="bold" fill="#065f46" text-anchor="middle">نباتات زهرية 🌸</text>
    <text x="76" y="116" font-size="11" fill="#334155" text-anchor="middle">تتكوّن بذورها بالزهرة</text>
    <text x="76" y="142" font-size="11" font-weight="bold" fill="#047857" text-anchor="middle">• فلقة واحدة: قمح، ذرة</text>
    <text x="76" y="164" font-size="11" font-weight="bold" fill="#047857" text-anchor="middle">• فلقتين: باقلاء، حمص</text>

    <rect x="166" y="68" width="152" height="126" rx="10" fill="#fefce8" stroke="#eab308" stroke-width="2"/>
    <text x="242" y="92" font-size="13" font-weight="bold" fill="#854d0e" text-anchor="middle">نباتات لازهرية 🌿</text>
    <text x="242" y="116" font-size="11" fill="#334155" text-anchor="middle">تتكاثر بالأبواغ</text>
    <text x="242" y="142" font-size="11" font-weight="bold" fill="#a16207" text-anchor="middle">• الحزازيات</text>
    <text x="242" y="164" font-size="11" font-weight="bold" fill="#a16207" text-anchor="middle">• السرخسيات</text>
  </g>

  <!-- Right Branch: Animals -->
  <g transform="translate(426, 148)">
    <rect width="318" height="40" rx="10" fill="#0284c7"/>
    <text x="159" y="26" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">الفصل 2: الحيوانات</text>

    <path d="M90 40 L76 68 M228 40 L242 68" stroke="#0284c7" stroke-width="2.5"/>

    <rect x="0" y="68" width="152" height="126" rx="10" fill="#f0f9ff" stroke="#0284c7" stroke-width="2"/>
    <text x="76" y="92" font-size="13" font-weight="bold" fill="#0369a1" text-anchor="middle">فقرية 🦴</text>
    <text x="76" y="114" font-size="10.5" fill="#334155" text-anchor="middle">لها عمود فقري</text>
    <text x="76" y="138" font-size="11" font-weight="bold" fill="#075985" text-anchor="middle">ثابتة: طيور، ثدييات</text>
    <text x="76" y="160" font-size="11" font-weight="bold" fill="#c2410c" text-anchor="middle">متغيرة: أسماك،</text>
    <text x="76" y="177" font-size="11" font-weight="bold" fill="#c2410c" text-anchor="middle">برمائيات، زواحف</text>

    <rect x="166" y="68" width="152" height="126" rx="10" fill="#faf5ff" stroke="#7c3aed" stroke-width="2"/>
    <text x="242" y="92" font-size="13" font-weight="bold" fill="#5b21b6" text-anchor="middle">لافقرية 🦋</text>
    <text x="242" y="114" font-size="10.5" fill="#334155" text-anchor="middle">بلا عمود فقري</text>
    <text x="242" y="138" font-size="11" font-weight="bold" fill="#0e7490" text-anchor="middle">• المساميات (الإسفنج)</text>
    <text x="242" y="159" font-size="11" font-weight="bold" fill="#9d174d" text-anchor="middle">• الديدان</text>
    <text x="242" y="180" font-size="11" font-weight="bold" fill="#b45309" text-anchor="middle">• المفصليات</text>
  </g>

  <text x="390" y="370" font-size="11" font-weight="bold" fill="#334155" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • وحدة تجريبية مستقلة للصف الخامس الابتدائي (g5)</text>
</svg>`
  }
];

window.getG5ScienceDiagram = function(lessonId) {
  if (!window.G5_SCIENCE_DIAGRAMS) return null;
  return window.G5_SCIENCE_DIAGRAMS.find(function(d) { return d.lessonId === Number(lessonId); }) || null;
};

window.getG5ScienceDiagramsForLesson = function(lessonId) {
  if (!window.G5_SCIENCE_DIAGRAMS) return [];
  return window.G5_SCIENCE_DIAGRAMS.filter(function(d) { return d.lessonId === Number(lessonId); });
};
