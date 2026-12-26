// Comprehensive Interactive Educational System - النظام التعليمي التفاعلي الشامل
// Interactive Vector Diagrams for Grade 5 Primary Science (Complete Textbook: Units 1–5)
// العلوم - الصف الخامس الابتدائي - المنهج الكامل (16 لوحة SVG تغطي الوحدات الخمس)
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

  <text x="390" y="370" font-size="11" font-weight="bold" fill="#334155" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي (g5)</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_circulatory_system',
    lessonId: 50131,
    chapterId: 50103,
    title: 'جهاز الدوران ومكونات الدم والدورة الدموية المغلقة',
    category: 'جسم الإنسان وصحته',
    formula: 'جهاز الدوران = القلب + الأوعية الدموية (شرايين + أوردة) + الدم (بلازما + كريات حمراء + كريات بيضاء + صفيحات)',
    summary: 'يضخ القلب الدم المحمّل بالغذاء والأوكسجين عبر الشرايين إلى جميع أنحاء الجسم، ثم يعود الدم المحمّل بالفضلات وثنائي أوكسيد الكاربون عبر الأوردة في دورة مغلقة.',
    keyPoints: [
      'الشرايين تنقل الدم من القلب إلى أنحاء الجسم، والأوردة تعيده إلى القلب.',
      'خلايا الدم الحمراء تنقل الغازات، وخلايا الدم البيضاء دفاعية، والصفيحات تساعد على تخثر الدم.',
      'الدورة الدموية في الإنسان مغلقة؛ إذ يعود الدم إلى القلب الذي بدأ منه.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 400" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="400" rx="12" fill="#fff1f2"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#be123c"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">جهاز الدوران والدورة الدموية المغلقة (الفصل 3 — الدرس 1)</text>
  <g transform="translate(36, 78)">
    <rect width="340" height="282" rx="14" fill="#ffffff" stroke="#fb7185" stroke-width="2"/>
    <circle cx="170" cy="54" r="28" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
    <text x="170" y="59" font-size="12" font-weight="bold" fill="#0369a1" text-anchor="middle">الرئتان</text>
    <path d="M170 116 C140 88 106 108 118 142 C126 164 170 188 170 188 C170 188 214 164 222 142 C234 108 200 88 170 116 Z" fill="#e11d48" stroke="#881337" stroke-width="2"/>
    <text x="170" y="148" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">القلب</text>
    <rect x="92" y="218" width="156" height="42" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
    <text x="170" y="244" font-size="12" font-weight="bold" fill="#92400e" text-anchor="middle">أنحاء الجسم وخلاياه</text>
    <path d="M148 82 L148 110" stroke="#2563eb" stroke-width="4" fill="none"/>
    <path d="M192 110 L192 82" stroke="#dc2626" stroke-width="4" fill="none"/>
    <path d="M126 160 C72 178 72 228 92 238" stroke="#dc2626" stroke-width="4.5" fill="none"/>
    <text x="58" y="200" font-size="11" font-weight="bold" fill="#b91c1c" text-anchor="middle">شرايين</text>
    <text x="58" y="214" font-size="9.5" fill="#7f1d1d" text-anchor="middle">(O₂ + غذاء)</text>
    <path d="M248 238 C268 228 268 178 214 160" stroke="#2563eb" stroke-width="4.5" fill="none"/>
    <text x="284" y="200" font-size="11" font-weight="bold" fill="#1d4ed8" text-anchor="middle">أوردة</text>
    <text x="284" y="214" font-size="9.5" fill="#1e3a8a" text-anchor="middle">(CO₂ + فضلات)</text>
  </g>
  <g transform="translate(396, 78)">
    <rect width="348" height="282" rx="14" fill="#ffffff" stroke="#fda4af" stroke-width="2"/>
    <rect width="348" height="38" rx="12" fill="#9f1239"/>
    <text x="174" y="24" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">مكونات الدم الرئيسة</text>
    <rect x="18" y="54" width="312" height="44" rx="8" fill="#fefce8" stroke="#facc15"/>
    <text x="318" y="75" font-size="12.5" font-weight="bold" fill="#854d0e" text-anchor="end">1. البلازما (سائل أصفر)</text>
    <text x="318" y="92" font-size="11" fill="#713f12" text-anchor="end">نحو 55% من الدم — تنقل الغذاء والأملاح</text>
    <rect x="18" y="108" width="312" height="44" rx="8" fill="#fee2e2" stroke="#f87171"/>
    <text x="318" y="129" font-size="12.5" font-weight="bold" fill="#991b1b" text-anchor="end">2. خلايا الدم الحمراء</text>
    <text x="318" y="146" font-size="11" fill="#7f1d1d" text-anchor="end">قرصية الشكل — تنقل الغازات وتعطي اللون الأحمر</text>
    <rect x="18" y="162" width="312" height="44" rx="8" fill="#f0f9ff" stroke="#38bdf8"/>
    <text x="318" y="183" font-size="12.5" font-weight="bold" fill="#075985" text-anchor="end">3. خلايا الدم البيضاء</text>
    <text x="318" y="200" font-size="11" fill="#0c4a6e" text-anchor="end">دفاعية — تحمي الجسم من الأمراض والجراثيم</text>
    <rect x="18" y="216" width="312" height="44" rx="8" fill="#f3e8ff" stroke="#c084fc"/>
    <text x="318" y="237" font-size="12.5" font-weight="bold" fill="#6b21a8" text-anchor="end">4. الصفيحات الدموية</text>
    <text x="318" y="254" font-size="11" fill="#581c87" text-anchor="end">تعمل على تخثر الدم عند حدوث جرح</text>
  </g>
  <text x="390" y="384" font-size="11" font-weight="bold" fill="#881337" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_respiratory_system',
    lessonId: 50132,
    chapterId: 50103,
    title: 'جهاز التنفس وعملية التبادل الغازي (الشهيق والزفير)',
    category: 'جسم الإنسان وصحته',
    formula: 'مسار الهواء: الأنف ← البلعوم ← القصبة الهوائية ← الرئتان (التبادل الغازي) | الحجاب الحاجز ينظم الشهيق والزفير',
    summary: 'يزوّد جهاز التنفس الجسم بغاز الأوكسجين الضروري لإنتاج الطاقة ويطرح غاز ثنائي أوكسيد الكاربون عبر عمليتي الشهيق والزفير.',
    keyPoints: [
      'البلعوم تركيب مشترك بين الجهازين الهضمي والتنفسي.',
      'الرئة اليمنى تتكون من ثلاثة فصوص، والرئة اليسرى من فصين.',
      'التبادل الغازي يحدث داخل الرئتين بين الهواء والدم.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#f0f9ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#0284c7"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">جهاز التنفس والتبادل الغازي (الفصل 3 — الدرس 2)</text>
  <g transform="translate(46, 80)">
    <rect width="310" height="270" rx="14" fill="#ffffff" stroke="#7dd3fc" stroke-width="2"/>
    <ellipse cx="155" cy="42" rx="20" ry="12" fill="#bae6fd" stroke="#0369a1" stroke-width="2"/>
    <text x="155" y="46" font-size="10.5" font-weight="bold" fill="#0c4a6e" text-anchor="middle">الأنف</text>
    <rect x="142" y="56" width="26" height="28" rx="6" fill="#7dd3fc" stroke="#0369a1" stroke-width="1.5"/>
    <text x="155" y="74" font-size="9" font-weight="bold" fill="#0c4a6e" text-anchor="middle">بلعوم</text>
    <rect x="145" y="84" width="20" height="58" rx="5" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
    <path d="M145 140 L108 168 M165 140 L202 168" stroke="#0284c7" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="94" cy="184" rx="44" ry="62" fill="#fda4af" stroke="#e11d48" stroke-width="2"/>
    <ellipse cx="216" cy="184" rx="44" ry="62" fill="#fda4af" stroke="#e11d48" stroke-width="2"/>
    <text x="94" y="182" font-size="11.5" font-weight="bold" fill="#881337" text-anchor="middle">الرئة اليمنى</text>
    <text x="94" y="198" font-size="10" fill="#9f1239" text-anchor="middle">(3 فصوص)</text>
    <text x="216" y="182" font-size="11.5" font-weight="bold" fill="#881337" text-anchor="middle">الرئة اليسرى</text>
    <text x="216" y="198" font-size="10" fill="#9f1239" text-anchor="middle">(فصان)</text>
    <path d="M48 250 Q155 228 262 250" stroke="#0f766e" stroke-width="6" fill="none" stroke-linecap="round"/>
    <text x="155" y="264" font-size="10.5" font-weight="bold" fill="#0f766e" text-anchor="middle">عضلة الحجاب الحاجز</text>
  </g>
  <g transform="translate(382, 80)">
    <rect width="352" height="126" rx="12" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/>
    <text x="334" y="28" font-size="14" font-weight="bold" fill="#065f46" text-anchor="end">عملية الشهيق (دخول الهواء)</text>
    <text x="334" y="54" font-size="12" fill="#1e293b" text-anchor="end">• يدخل الهواء الغني بالأوكسجين (O₂) إلى الرئتين.</text>
    <text x="334" y="79" font-size="12" fill="#1e293b" text-anchor="end">• تنبسط الرئتان ويتسع القفص الصدري.</text>
    <text x="334" y="104" font-size="12" fill="#047857" text-anchor="end">• تتحرك عضلة الحجاب الحاجز نحو الأسفل.</text>
    <rect y="144" width="352" height="126" rx="12" fill="#fff7ed" stroke="#f97316" stroke-width="2"/>
    <text x="334" y="172" font-size="14" font-weight="bold" fill="#9a3412" text-anchor="end">عملية الزفير (خروج الهواء)</text>
    <text x="334" y="198" font-size="12" fill="#1e293b" text-anchor="end">• يطرح الهواء المحمّل بثنائي أوكسيد الكاربون (CO₂).</text>
    <text x="334" y="223" font-size="12" fill="#1e293b" text-anchor="end">• تضيق مساحة القفص الصدري لخروج الهواء.</text>
    <text x="334" y="248" font-size="12" fill="#c2410c" text-anchor="end">• تعود عضلة الحجاب الحاجز نحو الأعلى.</text>
  </g>
  <text x="390" y="374" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_digestive_system',
    lessonId: 50141,
    chapterId: 50104,
    title: 'الجهاز الهضمي ومسار الغذاء والغدد الملحقة',
    category: 'جسم الإنسان وصحته',
    formula: 'الهضم = الفم ← البلعوم ← المريء ← المعدة ← الأمعاء الدقيقة (الامتصاص) ← الأمعاء الغليظة ← المخرج',
    summary: 'يحوّل الجهاز الهضمي الغذاء المعقد إلى مواد بسيطة يسهل امتصاصها داخل الأمعاء الدقيقة، وتساعده غدتان ملحقتان هما الكبد والبنكرياس.',
    keyPoints: [
      'يبدأ الهضم في الفم بمساعدة الأسنان واللسان واللعاب.',
      'الأمعاء الدقيقة أنبوب طويل ملتف يتم فيه استكمال الهضم وامتصاص الغذاء.',
      'الكبد يفرز المادة الصفراء لهضم الدهون، والبنكرياس يفرز الإنسولين وعصارة الهضم.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#fffbeb"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#d97706"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">مسار الغذاء في الجهاز الهضمي والغدد الملحقة (الفصل 4 — الدرس 1)</text>
  <g transform="translate(36, 86)">
    <rect x="590" y="20" width="118" height="48" rx="10" fill="#fde68a" stroke="#b45309" stroke-width="2"/>
    <text x="649" y="49" font-size="13" font-weight="bold" fill="#78350f" text-anchor="middle">1. الفم</text>
    <path d="M590 44 L548 44" stroke="#b45309" stroke-width="3"/>
    <rect x="424" y="20" width="124" height="48" rx="10" fill="#fcd34d" stroke="#b45309" stroke-width="2"/>
    <text x="486" y="49" font-size="13" font-weight="bold" fill="#78350f" text-anchor="middle">2. البلعوم</text>
    <path d="M424 44 L382 44" stroke="#b45309" stroke-width="3"/>
    <rect x="258" y="20" width="124" height="48" rx="10" fill="#fbbf24" stroke="#92400e" stroke-width="2"/>
    <text x="320" y="49" font-size="13" font-weight="bold" fill="#78350f" text-anchor="middle">3. المريء</text>
    <path d="M258 44 L216 44" stroke="#b45309" stroke-width="3"/>
    <rect x="92" y="20" width="124" height="48" rx="10" fill="#fb923c" stroke="#9a3412" stroke-width="2"/>
    <text x="154" y="49" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">4. المعدة</text>
    <path d="M154 68 L154 110" stroke="#9a3412" stroke-width="3"/>
    <rect x="64" y="110" width="180" height="58" rx="10" fill="#f97316" stroke="#9a3412" stroke-width="2"/>
    <text x="154" y="136" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">5. الأمعاء الدقيقة</text>
    <text x="154" y="154" font-size="10.5" fill="#fff7ed" text-anchor="middle">(هضم نهائي + امتصاص)</text>
    <path d="M244 139 L298 139" stroke="#9a3412" stroke-width="3"/>
    <rect x="298" y="110" width="188" height="58" rx="10" fill="#ea580c" stroke="#7c2d12" stroke-width="2"/>
    <text x="392" y="136" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">6. الأمعاء الغليظة</text>
    <text x="392" y="154" font-size="10.5" fill="#fff7ed" text-anchor="middle">(امتصاص الماء + فضلات)</text>
    <path d="M486 139 L536 139" stroke="#7c2d12" stroke-width="3"/>
    <rect x="536" y="110" width="144" height="58" rx="10" fill="#9a3412" stroke="#431407" stroke-width="2"/>
    <text x="608" y="144" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">7. فتحة المخرج</text>
    <!-- Accessory Glands -->
    <rect x="64" y="198" width="292" height="68" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
    <text x="340" y="224" font-size="13.5" font-weight="bold" fill="#991b1b" text-anchor="end">الغدة الملحقة (1): الكبد</text>
    <text x="340" y="248" font-size="11.5" fill="#7f1d1d" text-anchor="end">مثلث الشكل — يفرز المادة الصفراء المساعدة في هضم الدهون</text>
    <rect x="388" y="198" width="292" height="68" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
    <text x="664" y="224" font-size="13.5" font-weight="bold" fill="#166534" text-anchor="end">الغدة الملحقة (2): البنكرياس</text>
    <text x="664" y="248" font-size="11.5" fill="#14532d" text-anchor="end">يفرز مواد تساعد على الهضم ومادة الإنسولين لتنظيم السكر</text>
  </g>
  <text x="390" y="374" font-size="11" font-weight="bold" fill="#92400e" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_urinary_system',
    lessonId: 50142,
    chapterId: 50104,
    title: 'تركيب الجهاز البولي ووظيفة الكلية في تنقية الدم',
    category: 'جسم الإنسان وصحته',
    formula: 'الجهاز البولي = الكليتان (القشرة واللب) + الحالبان + المثانة + الإحليل | الماء يشكّل نحو 95% من البول',
    summary: 'يعمل الجهاز البولي على تنقية الدم من الفضلات السائلة والمواد الزائدة والسامة وطرحها خارج الجسم، وتتكون الكلية من القشرة واللب.',
    keyPoints: [
      'الكلية تشبه حبة الفاصولياء وتتكون من طبقتين: القشرة واللب.',
      'الحالب أنبوب يصل الكلية بالمثانة لنقل البول.',
      'المثانة عضو عضلي كروي يختزن البول، ويشكّل الماء نحو 95% منه.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#f0fdfa"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#0d9488"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">أعضاء الجهاز البولي وتنقية الدم (الفصل 4 — الدرس 2)</text>
  <g transform="translate(46, 80)">
    <rect width="310" height="270" rx="14" fill="#ffffff" stroke="#5eead4" stroke-width="2"/>
    <ellipse cx="95" cy="86" rx="34" ry="48" fill="#99f6e4" stroke="#0f766e" stroke-width="2.5"/>
    <ellipse cx="95" cy="86" rx="18" ry="28" fill="#5eead4" stroke="#115e59" stroke-width="1.5"/>
    <ellipse cx="215" cy="86" rx="34" ry="48" fill="#99f6e4" stroke="#0f766e" stroke-width="2.5"/>
    <ellipse cx="215" cy="86" rx="18" ry="28" fill="#5eead4" stroke="#115e59" stroke-width="1.5"/>
    <text x="95" y="90" font-size="10.5" font-weight="bold" fill="#134e4a" text-anchor="middle">كلية يمنى</text>
    <text x="215" y="90" font-size="10.5" font-weight="bold" fill="#134e4a" text-anchor="middle">كلية يسرى</text>
    <path d="M114 114 Q122 162 140 184" stroke="#0d9488" stroke-width="5" fill="none"/>
    <path d="M196 114 Q188 162 170 184" stroke="#0d9488" stroke-width="5" fill="none"/>
    <text x="155" y="156" font-size="10.5" font-weight="bold" fill="#0f766e" text-anchor="middle">الحالبان</text>
    <ellipse cx="155" cy="204" rx="44" ry="30" fill="#fde68a" stroke="#b45309" stroke-width="2.5"/>
    <text x="155" y="209" font-size="12" font-weight="bold" fill="#78350f" text-anchor="middle">المثانة</text>
    <rect x="148" y="234" width="14" height="24" rx="4" fill="#d97706"/>
    <text x="196" y="250" font-size="10" font-weight="bold" fill="#92400e">الإحليل</text>
  </g>
  <g transform="translate(382, 80)">
    <rect width="352" height="58" rx="10" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.5"/>
    <text x="336" y="24" font-size="13" font-weight="bold" fill="#115e59" text-anchor="end">1. الكليتان (طبقتا القشرة واللب)</text>
    <text x="336" y="45" font-size="11.5" fill="#134e4a" text-anchor="end">تنقية الدم من الفضلات والأملاح والماء الزائد</text>
    <rect y="70" width="352" height="58" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
    <text x="336" y="94" font-size="13" font-weight="bold" fill="#075985" text-anchor="end">2. الحالبان</text>
    <text x="336" y="115" font-size="11.5" fill="#0c4a6e" text-anchor="end">أنبوبان يصلان الكليتين بالمثانة لنقل البول</text>
    <rect y="140" width="352" height="58" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
    <text x="336" y="164" font-size="13" font-weight="bold" fill="#92400e" text-anchor="end">3. المثانة (خزن البول)</text>
    <text x="336" y="185" font-size="11.5" fill="#78350f" text-anchor="end">عضو كروي مرن يختزن البول قبل طرحه</text>
    <rect y="210" width="352" height="58" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>
    <text x="336" y="234" font-size="13" font-weight="bold" fill="#166534" text-anchor="end">4. نسبة الماء والإخراج</text>
    <text x="336" y="255" font-size="11.5" fill="#14532d" text-anchor="end">يشكّل الماء نحو 95% من البول والباقي أملاح ويوريا</text>
  </g>
  <text x="390" y="374" font-size="11" font-weight="bold" fill="#0f766e" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_elements_classification',
    lessonId: 50151,
    chapterId: 50105,
    title: 'تصنيف العناصر: فلزات، لافلزات، وأشباه فلزات',
    category: 'المادة والعناصر',
    formula: 'العنصر: أبسط صورة للمادة لا يمكن تجزئتها | الفلزات + اللافلزات + أشباه الفلزات',
    summary: 'تُصنّف العناصر بحسب خصائصها الفيزيائية والكيميائية إلى فلزات ولافلزات وأشباه فلزات، ومن أكثرها شيوعاً الكاربون والأوكسجين والهيدروجين والحديد.',
    keyPoints: [
      'الفلزات لها بريق معدني وموصلة جيدة للحرارة والكهرباء وقابلة للطرق والسحب.',
      'اللافلزات ليس لها بريق معدني ورديئة التوصيل للحرارة والكهرباء.',
      'أشباه الفلزات تجمع صفات بين الفلزات واللافلزات مثل السيليكون.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#f8fafc"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#4f46e5"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">تصنيف العناصر الكيميائية وحالاتها في الطبيعة (الفصل 5 — الدرس 1)</text>
  <g transform="translate(28, 78)">
    <rect width="230" height="222" rx="12" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
    <rect width="230" height="38" rx="10" fill="#d97706"/>
    <text x="115" y="25" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">الفلزات</text>
    <text x="214" y="68" font-size="12" fill="#78350f" text-anchor="end">• لها بريق ولمعان معدني</text>
    <text x="214" y="96" font-size="12" fill="#78350f" text-anchor="end">• موصلة للحرارة والكهرباء</text>
    <text x="214" y="124" font-size="12" fill="#78350f" text-anchor="end">• قابلة للطرق والسحب</text>
    <text x="214" y="152" font-size="12" fill="#78350f" text-anchor="end">• أغلبها صلب (عدا الزئبق)</text>
    <text x="214" y="190" font-size="11.5" font-weight="bold" fill="#92400e" text-anchor="end">أمثلة: الحديد، النحاس، الذهب</text>
  </g>
  <g transform="translate(275, 78)">
    <rect width="230" height="222" rx="12" fill="#e0e7ff" stroke="#6366f1" stroke-width="2"/>
    <rect width="230" height="38" rx="10" fill="#4338ca"/>
    <text x="115" y="25" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">أشباه الفلزات</text>
    <text x="214" y="72" font-size="12" fill="#312e81" text-anchor="end">• خواصها وسط بين الفلزات</text>
    <text x="214" y="94" font-size="12" fill="#312e81" text-anchor="end">واللافلزات</text>
    <text x="214" y="126" font-size="12" fill="#312e81" text-anchor="end">• توصيلها للكهرباء أقل من</text>
    <text x="214" y="148" font-size="12" fill="#312e81" text-anchor="end">الفلزات وأكبر من اللافلزات</text>
    <text x="214" y="190" font-size="11.5" font-weight="bold" fill="#3730a3" text-anchor="end">مثال: السيليكون (الخلايا الشمسية)</text>
  </g>
  <g transform="translate(522, 78)">
    <rect width="230" height="222" rx="12" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>
    <rect width="230" height="38" rx="10" fill="#475569"/>
    <text x="115" y="25" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">اللافلزات</text>
    <text x="214" y="68" font-size="12" fill="#1e293b" text-anchor="end">• ليس لها بريق معدني</text>
    <text x="214" y="96" font-size="12" fill="#1e293b" text-anchor="end">• رديئة التوصيل للحرارة</text>
    <text x="214" y="124" font-size="12" fill="#1e293b" text-anchor="end">• غير قابلة للطرق والسحب</text>
    <text x="214" y="152" font-size="12" fill="#1e293b" text-anchor="end">• صلبة أو سائلة أو غازية</text>
    <text x="214" y="190" font-size="11.5" font-weight="bold" fill="#334155" text-anchor="end">أمثلة: الكاربون، الأوكسجين، الكبريت</text>
  </g>
  <rect x="28" y="314" width="724" height="42" rx="10" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5"/>
  <text x="390" y="340" font-size="12.5" font-weight="bold" fill="#065f46" text-anchor="middle">العناصر الشائعة: الكاربون (الماس والكرافيت) • الأوكسجين (التنفس والاحتراق) • الهيدروجين (أخف العناصر) • الحديد (البناء)</text>
  <text x="390" y="378" font-size="11" font-weight="bold" fill="#4338ca" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_compounds_mixtures',
    lessonId: 50162,
    chapterId: 50106,
    title: 'المقارنة بين المركبات والمخاليط وطرائق فصل المخاليط',
    category: 'المركبات والمخاليط',
    formula: 'المركب: اتحاد كيميائي بمادة جديدة | المخلوط: مزيج فيزيائي يحتفظ بخواص مكوناته',
    summary: 'تختلف المركبات الكيميائية عن المخاليط في سهولة الفصل وتغير الخصائص وتكوين مادة جديدة، وتُفصل المخاليط بطرائق فيزيائية بسيطة أو غير بسيطة.',
    keyPoints: [
      'المركب مثل ملح الطعام والماء يصعب فصل مكوناته بطرائق فيزيائية.',
      'المخلوط غير المتجانس يمكن تمييز مكوناته كالرمل والماء، والمتجانس كالملح والماء لا تُميّز مكوناته.',
      'من طرائق فصل المخاليط: اليد، المغناطيس، الطفو، الترشيح، الغربال، والتبخر.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#f5f3ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#7c3aed"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">المركب مقابل المخلوط وطرائق الفصل الفيزيائية (الفصل 6)</text>
  <g transform="translate(36, 78)">
    <rect width="340" height="218" rx="12" fill="#ffffff" stroke="#a78bfa" stroke-width="2"/>
    <rect width="340" height="38" rx="10" fill="#6d28d9"/>
    <text x="170" y="25" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">المركب الكيميائي</text>
    <text x="322" y="70" font-size="12" fill="#1e293b" text-anchor="end">• اتحاد عنصرين أو أكثر بنسب ثابتة</text>
    <text x="322" y="98" font-size="12" fill="#1e293b" text-anchor="end">• تنتج مادة جديدة تختلف في خواصها</text>
    <text x="322" y="126" font-size="12" fill="#1e293b" text-anchor="end">• يصعب فصل مكوناته بطرائق فيزيائية</text>
    <text x="322" y="160" font-size="12" font-weight="bold" fill="#5b21b6" text-anchor="end">أنواعه: الحوامض • القواعد • الأملاح</text>
    <text x="322" y="190" font-size="11.5" fill="#475569" text-anchor="end">أمثلة: الماء (H₂O)، ملح الطعام، الخل</text>
  </g>
  <g transform="translate(404, 78)">
    <rect width="340" height="218" rx="12" fill="#ffffff" stroke="#34d399" stroke-width="2"/>
    <rect width="340" height="38" rx="10" fill="#059669"/>
    <text x="170" y="25" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">المخلوط (متجانس / غير متجانس)</text>
    <text x="322" y="70" font-size="12" fill="#1e293b" text-anchor="end">• خلط مادتين أو أكثر بأي نسبة</text>
    <text x="322" y="98" font-size="12" fill="#1e293b" text-anchor="end">• تحتفظ كل مادة بخواصها الأصلية</text>
    <text x="322" y="126" font-size="12" fill="#1e293b" text-anchor="end">• يمكن فصل مكوناته بطرائق فيزيائية</text>
    <text x="322" y="160" font-size="12" font-weight="bold" fill="#047857" text-anchor="end">متجانس (محلول): سكر وماء، هواء، سبائك</text>
    <text x="322" y="190" font-size="11.5" fill="#475569" text-anchor="end">غير متجانس: برادة حديد ورمل، زيت وماء</text>
  </g>
  <rect x="36" y="310" width="708" height="46" rx="10" fill="#fefce8" stroke="#eab308" stroke-width="1.5"/>
  <text x="390" y="338" font-size="12.5" font-weight="bold" fill="#854d0e" text-anchor="middle">طرائق فصل المخاليط: بسيطة (اليد، المغناطيس، الطفو، الترشيح، الغربال) • غير بسيطة (التبخر والغليان)</text>
  <text x="390" y="378" font-size="11" font-weight="bold" fill="#6d28d9" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_friction_types',
    lessonId: 50172,
    chapterId: 50107,
    title: 'قوة الاحتكاك وأنواعها والعوامل المؤثرة فيها',
    category: 'القوة والطاقة',
    formula: 'قوة الاحتكاك = تعيق الحركة وتعمل باتجاه معاكس | تعتمد على طبيعة السطحين ووزن الجسم المتحرك',
    summary: 'تنشأ قوة الاحتكاك بين جسمين متلامسين فتبطئ أو توقف الحركة، وتشمل الاحتكاك السكوني والانزلاقي والتدحرجي ومقاومة الهواء والماء.',
    keyPoints: [
      'يزداد الاحتكاك على السطوح الخشنة ويقل على السطوح الملساء.',
      'كلما زاد وزن الجسم المتحرك زادت قوة الاحتكاك.',
      'نقلل الاحتكاك باستخدام الزيوت والشحوم والكرات المعدنية والعجلات.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#fff7ed"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#ea580c"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">أنواع قوة الاحتكاك واتجاهها (الفصل 7 — الدرسان 1 و 2)</text>
  <rect x="36" y="74" width="708" height="84" rx="12" fill="#ffffff" stroke="#fdba74" stroke-width="2"/>
  <rect x="320" y="92" width="130" height="44" rx="8" fill="#f97316"/>
  <text x="385" y="119" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">جسم متحرك</text>
  <line x1="462" y1="114" x2="620" y2="114" stroke="#16a34a" stroke-width="5"/>
  <polygon points="620,104 642,114 620,124" fill="#16a34a"/>
  <text x="546" y="102" font-size="12" font-weight="bold" fill="#15803d" text-anchor="middle">اتجاه الحركة</text>
  <line x1="308" y1="114" x2="152" y2="114" stroke="#dc2626" stroke-width="5"/>
  <polygon points="152,104 130,114 152,124" fill="#dc2626"/>
  <text x="225" y="102" font-size="12" font-weight="bold" fill="#b91c1c" text-anchor="middle">قوة الاحتكاك (معاكسة)</text>
  <line x1="80" y1="138" x2="700" y2="138" stroke="#64748b" stroke-width="4"/>
  <g transform="translate(36, 174)">
    <rect width="166" height="122" rx="10" fill="#fee2e2" stroke="#f87171"/>
    <text x="83" y="28" font-size="13" font-weight="bold" fill="#991b1b" text-anchor="middle">السكوني</text>
    <text x="83" y="56" font-size="11" fill="#7f1d1d" text-anchor="middle">عندما لا توجد حركة</text>
    <text x="83" y="76" font-size="11" fill="#7f1d1d" text-anchor="middle">بين السطحين</text>
    <text x="83" y="104" font-size="10.5" font-weight="bold" fill="#991b1b" text-anchor="middle">مثل: دفع برميل ثقيل</text>
    <rect x="180" width="166" height="122" rx="10" fill="#fef3c7" stroke="#f59e0b"/>
    <text x="263" y="28" font-size="13" font-weight="bold" fill="#92400e" text-anchor="middle">الانزلاقي</text>
    <text x="263" y="56" font-size="11" fill="#78350f" text-anchor="middle">عند انزلاق جسم</text>
    <text x="263" y="76" font-size="11" fill="#78350f" text-anchor="middle">فوق سطح آخر</text>
    <text x="263" y="104" font-size="10.5" font-weight="bold" fill="#92400e" text-anchor="middle">مثل: سحب صندوق</text>
    <rect x="360" width="166" height="122" rx="10" fill="#dcfce7" stroke="#22c55e"/>
    <text x="443" y="28" font-size="13" font-weight="bold" fill="#166534" text-anchor="middle">التدحرجي</text>
    <text x="443" y="56" font-size="11" fill="#14532d" text-anchor="middle">عند دحرجة جسم</text>
    <text x="443" y="76" font-size="11" fill="#14532d" text-anchor="middle">مستدير (أسهل وأقل)</text>
    <text x="443" y="104" font-size="10.5" font-weight="bold" fill="#166534" text-anchor="middle">مثل: عجلات السيارة</text>
    <rect x="540" width="168" height="122" rx="10" fill="#e0f2fe" stroke="#0284c7"/>
    <text x="624" y="28" font-size="13" font-weight="bold" fill="#075985" text-anchor="middle">الهواء والماء</text>
    <text x="624" y="56" font-size="11" fill="#0c4a6e" text-anchor="middle">مقاومة الموائع لحركة</text>
    <text x="624" y="76" font-size="11" fill="#0c4a6e" text-anchor="middle">الأجسام فيها</text>
    <text x="624" y="104" font-size="10.5" font-weight="bold" fill="#075985" text-anchor="middle">يقللها الشكل الانسيابي</text>
  </g>
  <rect x="36" y="310" width="708" height="44" rx="10" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5"/>
  <text x="390" y="337" font-size="12" font-weight="bold" fill="#065f46" text-anchor="middle">تقليل الاحتكاك: الزيوت والشحوم • الكرات المعدنية • العجلات والأنابيب الدوارة • التصميم الانسيابي للسيارات والطائرات</text>
  <text x="390" y="378" font-size="11" font-weight="bold" fill="#c2410c" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_electric_circuit_magnet',
    lessonId: 50182,
    chapterId: 50108,
    title: 'الدارة الكهربائية البسيطة وقطبا المغناطيس والمجال المغناطيسي',
    category: 'الكهربائية والمغناطيسية',
    formula: 'الدارة الكهربائية = بطارية (مصدر طاقة) + أسلاك توصيل + مصباح كهربائي + مفتاح كهربائي',
    summary: 'يسري التيار الكهربائي في دارة كهربائية مغلقة، بينما يحيط بكل مغناطيس (له قطبان شمالي وجنوبي) مجال مغناطيسي تظهر فيه قوى التجاذب والتنافر.',
    keyPoints: [
      'إذا فُتح المفتاح تصبح الدارة مفتوحة فلا يمر التيار الكهربائي.',
      'الأقطاب المغناطيسية المتشابهة تتنافر والمختلفة تتجاذب.',
      'إذا قُطّع المغناطيس إلى أجزاء صغيرة يكون لكل جزء قطبان شمالي وجنوبي.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#eff6ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#1d4ed8"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">الدارة الكهربائية البسيطة والمغناطيسية (الفصل 8 — الدرسان 2 و 3)</text>
  <g transform="translate(36, 78)">
    <rect width="340" height="274" rx="14" fill="#ffffff" stroke="#60a5fa" stroke-width="2"/>
    <text x="170" y="28" font-size="14" font-weight="bold" fill="#1e40af" text-anchor="middle">الدارة الكهربائية البسيطة (مغلقة)</text>
    <rect x="58" y="64" width="224" height="148" rx="16" fill="none" stroke="#f59e0b" stroke-width="5"/>
    <rect x="34" y="108" width="48" height="60" rx="6" fill="#334155"/>
    <text x="58" y="143" font-size="11" font-weight="bold" fill="#facc15" text-anchor="middle">بطارية</text>
    <circle cx="170" cy="64" r="24" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/>
    <text x="170" y="69" font-size="10.5" font-weight="bold" fill="#854d0e" text-anchor="middle">مصباح</text>
    <rect x="130" y="198" width="80" height="28" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
    <text x="170" y="217" font-size="11" font-weight="bold" fill="#166534" text-anchor="middle">مفتاح مغلق</text>
    <text x="170" y="252" font-size="11.5" fill="#1e3a8a" text-anchor="middle">يسري التيار فقط عندما تكون الدارة مغلقة</text>
  </g>
  <g transform="translate(404, 78)">
    <rect width="340" height="274" rx="14" fill="#ffffff" stroke="#c084fc" stroke-width="2"/>
    <text x="170" y="28" font-size="14" font-weight="bold" fill="#6b21a8" text-anchor="middle">المغناطيس والمجال المغناطيسي</text>
    <ellipse cx="170" cy="116" rx="136" ry="58" fill="none" stroke="#93c5fd" stroke-width="2" stroke-dasharray="6,4"/>
    <ellipse cx="170" cy="116" rx="108" ry="38" fill="none" stroke="#60a5fa" stroke-width="2" stroke-dasharray="5,4"/>
    <rect x="92" y="96" width="78" height="40" rx="6" fill="#ef4444"/>
    <rect x="170" y="96" width="78" height="40" rx="6" fill="#2563eb"/>
    <text x="131" y="121" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">شمالي N</text>
    <text x="209" y="121" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">جنوبي S</text>
    <text x="170" y="196" font-size="12" font-weight="bold" fill="#065f46" text-anchor="middle">مختلفان (N ← S) : تجاذب ✓</text>
    <text x="170" y="220" font-size="12" font-weight="bold" fill="#991b1b" text-anchor="middle">متشابهان (N ↔ N) : تنافر ✗</text>
    <text x="170" y="252" font-size="11" fill="#475569" text-anchor="middle">المغناطيس الكهربائي: مغناطيس مؤقت</text>
  </g>
  <text x="390" y="376" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_water_cycle_renewable',
    lessonId: 50192,
    chapterId: 50109,
    title: 'البحار والمحيطات ومصادر الطاقة المتجددة',
    category: 'الأرض ومواردها',
    formula: 'الطاقة المتجددة = الشمسية + الرياح + المياه (المد والجزر) + الطاقة الحرارية الأرضية',
    summary: 'يغطي الماء نحو 71% من سطح الأرض، بينما توفّر الطاقة المتجددة بديلاً نظيفاً غير قابل للنفاد وغير ملوث للبيئة مقارنة بالوقود الأحفوري.',
    keyPoints: [
      'تنقسم البحار إلى خارجية وداخلية ومغلقة، وفي قاعها جبال وسهول وخنادق.',
      'الطاقة الشمسية وطاقة الرياح والمياه غير قابلة للنفاد وصديقة للبيئة.',
      'يُستفاد من ظاهرتَي المد والجزر في توليد الطاقة الكهربائية.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#ecfeff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#0e7490"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">مصادر الطاقة المتجددة النظيفة ومياه الأرض (الفصل 9)</text>
  <g transform="translate(36, 78)">
    <rect width="166" height="172" rx="12" fill="#fef9c3" stroke="#eab308" stroke-width="2"/>
    <circle cx="83" cy="54" r="24" fill="#facc15"/>
    <text x="83" y="102" font-size="13" font-weight="bold" fill="#854d0e" text-anchor="middle">الطاقة الشمسية</text>
    <text x="83" y="128" font-size="11" fill="#713f12" text-anchor="middle">ألواح الخلايا الشمسية</text>
    <text x="83" y="148" font-size="11" fill="#713f12" text-anchor="middle">توليد الكهرباء والتدفئة</text>
    <rect x="180" width="166" height="172" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
    <line x1="263" y1="80" x2="263" y2="42" stroke="#0369a1" stroke-width="4"/>
    <circle cx="263" cy="42" r="5" fill="#0284c7"/>
    <line x1="263" y1="42" x2="238" y2="56" stroke="#0284c7" stroke-width="4"/>
    <line x1="263" y1="42" x2="288" y2="56" stroke="#0284c7" stroke-width="4"/>
    <line x1="263" y1="42" x2="263" y2="18" stroke="#0284c7" stroke-width="4"/>
    <text x="263" y="102" font-size="13" font-weight="bold" fill="#075985" text-anchor="middle">طاقة الرياح</text>
    <text x="263" y="128" font-size="11" fill="#0c4a6e" text-anchor="middle">تدوير المراوح الهوائية</text>
    <text x="263" y="148" font-size="11" fill="#0c4a6e" text-anchor="middle">إنتاج كهرباء نظيفة</text>
    <rect x="360" width="166" height="172" rx="12" fill="#ccfbf1" stroke="#0d9488" stroke-width="2"/>
    <path d="M402 58 Q422 40 442 58 T482 58" stroke="#0d9488" stroke-width="4" fill="none"/>
    <path d="M402 72 Q422 54 442 72 T482 72" stroke="#14b8a6" stroke-width="4" fill="none"/>
    <text x="443" y="102" font-size="13" font-weight="bold" fill="#115e59" text-anchor="middle">طاقة المياه</text>
    <text x="443" y="128" font-size="11" fill="#134e4a" text-anchor="middle">السدود والأمواج</text>
    <text x="443" y="148" font-size="11" fill="#134e4a" text-anchor="middle">وظاهرتا المد والجزر</text>
    <rect x="540" width="168" height="172" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
    <circle cx="624" cy="54" r="22" fill="#4ade80" stroke="#15803d" stroke-width="2"/>
    <text x="624" y="102" font-size="13" font-weight="bold" fill="#166534" text-anchor="middle">ميزات الطاقة المتجددة</text>
    <text x="624" y="128" font-size="11" fill="#14532d" text-anchor="middle">• غير قابلة للنفاد</text>
    <text x="624" y="148" font-size="11" fill="#14532d" text-anchor="middle">• غير ملوثة للبيئة</text>
  </g>
  <rect x="36" y="266" width="708" height="84" rx="12" fill="#ffffff" stroke="#0891b2" stroke-width="2"/>
  <text x="390" y="294" font-size="13.5" font-weight="bold" fill="#0e7490" text-anchor="middle">توزيع سطح الكرة الأرضية: 71% مياه (بحار ومحيطات) مقابل 29% يابسة (قارات)</text>
  <rect x="86" y="308" width="430" height="24" rx="8" fill="#0284c7"/>
  <rect x="520" y="308" width="174" height="24" rx="8" fill="#ca8a04"/>
  <text x="301" y="325" font-size="11.5" font-weight="bold" fill="#ffffff" text-anchor="middle">المياه ≈ 71%</text>
  <text x="607" y="325" font-size="11.5" font-weight="bold" fill="#ffffff" text-anchor="middle">اليابسة ≈ 29%</text>
  <text x="390" y="374" font-size="11" font-weight="bold" fill="#155e75" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_sci_geological_processes',
    lessonId: 501102,
    chapterId: 50110,
    title: 'طبقات الأرض والعمليات الجيولوجية (التجوية، التعرية، الترسيب)',
    category: 'الأرض والكون',
    formula: 'العمليات الجيولوجية السطحية: التجوية (تفتيت في المكان) ← التعرية (نقل الفتات) ← الترسيب (تجميع الرواسب)',
    summary: 'يتغير سطح الأرض باستمرار بفعل العمليات الجيولوجية الثلاث: التجوية الفيزيائية والكيميائية، ثم التعرية بالرياح والمياه، ثم الترسيب الذي يكوّن الصخور الرسوبية.',
    keyPoints: [
      'طبقات الأرض الرئيسة: القشرة الأرضية (الأقل حرارة)، الستار، واللب.',
      'التجوية تفتت الصخور وتبقى نواتجها في موقعها، أما التعرية فتنقل الفتات إلى مكان آخر.',
      'التشجير يقلل من أخطار التعرية وزحف التربة والرمال.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 390" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="390" rx="12" fill="#fafaf9"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#57534e"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">تركيب الأرض والعمليات الجيولوجية الثلاث (الفصل 10 — الدرسان 1 و 2)</text>
  <g transform="translate(36, 80)">
    <rect width="260" height="270" rx="14" fill="#ffffff" stroke="#a8a29e" stroke-width="2"/>
    <text x="130" y="28" font-size="13.5" font-weight="bold" fill="#44403c" text-anchor="middle">طبقات الأرض الرئيسة</text>
    <circle cx="130" cy="144" r="96" fill="#78716c" stroke="#292524" stroke-width="2"/>
    <circle cx="130" cy="144" r="76" fill="#ea580c"/>
    <circle cx="130" cy="144" r="42" fill="#facc15"/>
    <text x="130" y="148" font-size="12" font-weight="bold" fill="#713f12" text-anchor="middle">اللب</text>
    <text x="130" y="92" font-size="11.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الستار</text>
    <text x="130" y="61" font-size="10.5" font-weight="bold" fill="#fafaf9" text-anchor="middle">القشرة الأرضية</text>
    <text x="130" y="256" font-size="11" fill="#57534e" text-anchor="middle">القشرة أقل الطبقات حرارة</text>
  </g>
  <g transform="translate(320, 80)">
    <rect width="424" height="78" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
    <text x="406" y="28" font-size="14" font-weight="bold" fill="#92400e" text-anchor="end">1. التجوية (تفتيت الصخور في موقعها)</text>
    <text x="406" y="54" font-size="11.5" fill="#78350f" text-anchor="end">• فيزيائية: تغير الحرارة والماء دون تغيير التركيب الكيميائي.</text>
    <text x="406" y="70" font-size="11.5" fill="#78350f" text-anchor="end">• كيميائية: تغير تركيب الصخور بفعل الأمطار والأحماض.</text>
    <rect y="96" width="424" height="78" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
    <text x="406" y="124" font-size="14" font-weight="bold" fill="#075985" text-anchor="end">2. التعرية (نقل الفتات الصخري)</text>
    <text x="406" y="150" font-size="11.5" fill="#0c4a6e" text-anchor="end">• نقل نواتج التجوية من مكان لآخر بواسطة الرياح والمياه.</text>
    <text x="406" y="166" font-size="11.5" fill="#0c4a6e" text-anchor="end">• تقلل حملات التشجير من أخطار التعرية وزحف الرمال.</text>
    <rect y="192" width="424" height="78" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
    <text x="406" y="220" font-size="14" font-weight="bold" fill="#166534" text-anchor="end">3. الترسيب (تجميع الرواسب)</text>
    <text x="406" y="246" font-size="11.5" fill="#14532d" text-anchor="end">• تجميع الرواسب الناتجة عن التجوية والتعرية في أماكن منخفضة.</text>
    <text x="406" y="262" font-size="11.5" fill="#14532d" text-anchor="end">• يساعد في تكوين الصخور الرسوبية وحفظ الأحافير.</text>
  </g>
  <text x="390" y="376" font-size="11" font-weight="bold" fill="#44403c" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • علوم الخامس الابتدائي</text>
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
