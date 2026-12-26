// Comprehensive Interactive Educational System - النظام التعليمي التفاعلي الشامل
// Interactive Vector Diagrams for Grade 5 Primary Mathematics (Complete Textbook: Chapters 1–10)
// الرياضيات - الصف الخامس الابتدائي - المنهج الكامل (19 لوحة SVG تغطي الفصول العشرة)
// إعداد وتطوير: إعداد المهندس أسامة خليل هاشم

window.G5_MATH_DIAGRAMS = [
  {
    id: 'diag_g5_math_place_value',
    lessonId: 502012,
    chapterId: 50201,
    title: 'جدول القيمة المكانية للأعداد ضمن المليارات',
    category: 'الأعداد الكبيرة',
    formula: 'الصورة التحليلية = مجموع القيم المكانية لجميع أرقام العدد',
    summary: 'تُقسّم المراتب إلى أربع دورات (فئات) كل دورة تضم ثلاث مراتب: الوحدات، الألوف، الملايين، والمليارات. تبدأ الدورة الرابعة بآحاد المليارات (1 000 000 000).',
    keyPoints: [
      'المليار الواحد يساوي 1000 مليون (1 أمامه 9 أصفار).',
      'في العدد 3,879,000,000: الرقم 3 في مرتبة آحاد المليارات وقيمته 3,000,000,000.',
      'تُقرأ الأعداد من اليسار (أكبر دورة) إلى اليمين.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 340" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="340" rx="12" fill="#eff6ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#1d4ed8"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">جدول القيمة المكانية للأعداد ضمن المليارات (مثال: 3,879,000,000)</text>
  <!-- Group Headers -->
  <rect x="30" y="76" width="90" height="38" rx="6" fill="#7c3aed"/>
  <text x="75" y="100" font-size="13.5" font-weight="bold" fill="#ffffff" text-anchor="middle">المليارات</text>
  <rect x="128" y="76" width="204" height="38" rx="6" fill="#0284c7"/>
  <text x="230" y="100" font-size="13.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الملايين</text>
  <rect x="340" y="76" width="204" height="38" rx="6" fill="#059669"/>
  <text x="442" y="100" font-size="13.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الألوف</text>
  <rect x="552" y="76" width="198" height="38" rx="6" fill="#d97706"/>
  <text x="651" y="100" font-size="13.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الوحدات</text>
  <!-- Sub headers -->
  <g font-size="12" font-weight="bold" text-anchor="middle">
    <rect x="30" y="120" width="90" height="34" fill="#ede9fe" stroke="#7c3aed"/><text x="75" y="141" fill="#4c1d95">آحاد</text>
    <rect x="128" y="120" width="68" height="34" fill="#e0f2fe" stroke="#0284c7"/><text x="162" y="141" fill="#075985">مئات</text>
    <rect x="196" y="120" width="68" height="34" fill="#e0f2fe" stroke="#0284c7"/><text x="230" y="141" fill="#075985">عشرات</text>
    <rect x="264" y="120" width="68" height="34" fill="#e0f2fe" stroke="#0284c7"/><text x="298" y="141" fill="#075985">آحاد</text>
    <rect x="340" y="120" width="68" height="34" fill="#d1fae5" stroke="#059669"/><text x="374" y="141" fill="#065f46">مئات</text>
    <rect x="408" y="120" width="68" height="34" fill="#d1fae5" stroke="#059669"/><text x="442" y="141" fill="#065f46">عشرات</text>
    <rect x="476" y="120" width="68" height="34" fill="#d1fae5" stroke="#059669"/><text x="510" y="141" fill="#065f46">آحاد</text>
    <rect x="552" y="120" width="66" height="34" fill="#fef3c7" stroke="#d97706"/><text x="585" y="141" fill="#92400e">مئات</text>
    <rect x="618" y="120" width="66" height="34" fill="#fef3c7" stroke="#d97706"/><text x="651" y="141" fill="#92400e">عشرات</text>
    <rect x="684" y="120" width="66" height="34" fill="#fef3c7" stroke="#d97706"/><text x="717" y="141" fill="#92400e">آحاد</text>
  </g>
  <!-- Digits row -->
  <g font-size="24" font-weight="bold" text-anchor="middle">
    <rect x="30" y="158" width="90" height="54" fill="#ffffff" stroke="#7c3aed" stroke-width="2"/><text x="75" y="193" fill="#5b21b6">3</text>
    <rect x="128" y="158" width="68" height="54" fill="#ffffff" stroke="#0284c7" stroke-width="2"/><text x="162" y="193" fill="#0369a1">8</text>
    <rect x="196" y="158" width="68" height="54" fill="#ffffff" stroke="#0284c7" stroke-width="2"/><text x="230" y="193" fill="#0369a1">7</text>
    <rect x="264" y="158" width="68" height="54" fill="#ffffff" stroke="#0284c7" stroke-width="2"/><text x="298" y="193" fill="#0369a1">9</text>
    <rect x="340" y="158" width="68" height="54" fill="#ffffff" stroke="#059669" stroke-width="2"/><text x="374" y="193" fill="#047857">0</text>
    <rect x="408" y="158" width="68" height="54" fill="#ffffff" stroke="#059669" stroke-width="2"/><text x="442" y="193" fill="#047857">0</text>
    <rect x="476" y="158" width="68" height="54" fill="#ffffff" stroke="#059669" stroke-width="2"/><text x="510" y="193" fill="#047857">0</text>
    <rect x="552" y="158" width="66" height="54" fill="#ffffff" stroke="#d97706" stroke-width="2"/><text x="585" y="193" fill="#b45309">0</text>
    <rect x="618" y="158" width="66" height="54" fill="#ffffff" stroke="#d97706" stroke-width="2"/><text x="651" y="193" fill="#b45309">0</text>
    <rect x="684" y="158" width="66" height="54" fill="#ffffff" stroke="#d97706" stroke-width="2"/><text x="717" y="193" fill="#b45309">0</text>
  </g>
  <!-- Expanded Form -->
  <rect x="30" y="232" width="720" height="62" rx="10" fill="#ffffff" stroke="#93c5fd" stroke-width="2"/>
  <text x="390" y="256" font-size="13" font-weight="bold" fill="#1e3a8a" text-anchor="middle">الصورة التحليلية للعدد (سكان آسيا 2013م):</text>
  <text x="390" y="280" font-size="13.5" font-weight="bold" fill="#0f172a" text-anchor="middle">3,000,000,000 + 800,000,000 + 70,000,000 + 9,000,000 = 3,879,000,000</text>
  <text x="390" y="322" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_rounding_million',
    lessonId: 502013,
    chapterId: 50201,
    title: 'خطوات تقريب الأعداد لأقرب مئة ألف وأقرب مليون',
    category: 'الأعداد الكبيرة',
    formula: 'إذا كان الرقم على اليمين < 5 يبقى كما هو | وإذا كان ≥ 5 نضيف 1 ونضع أصفاراً يمينه',
    summary: 'يمكن تقريب الأعداد الكبيرة باستعمال خط الأعداد أو القيمة المكانية عبر فحص الرقم المجاور للمرتبة المطلوبة مباشرة من جهة اليمين.',
    keyPoints: [
      'أرقام البقاء (لا تزيد): 0، 1، 2، 3، 4.',
      'أرقام الزيادة (+1): 5، 6، 7، 8، 9.',
      'مثال: 4,382,000 ≈ 4,380,000 (لأقرب عشرة آلاف) و 4,382,000 ≈ 4,000,000 (لأقرب مليون).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 340" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="340" rx="12" fill="#f0f9ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#0284c7"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">تقريب الأعداد الكبيرة باستعمال خط الأعداد والقيمة المكانية</text>
  <!-- Number Line -->
  <line x1="80" y1="150" x2="700" y2="150" stroke="#0369a1" stroke-width="4" stroke-linecap="round"/>
  <polygon points="75,150 92,141 92,159" fill="#0369a1"/>
  <polygon points="705,150 688,141 688,159" fill="#0369a1"/>
  <!-- Ticks -->
  <line x1="160" y1="136" x2="160" y2="164" stroke="#0369a1" stroke-width="3"/>
  <line x1="390" y1="138" x2="390" y2="162" stroke="#64748b" stroke-width="2" stroke-dasharray="4,3"/>
  <line x1="620" y1="136" x2="620" y2="164" stroke="#0369a1" stroke-width="3"/>
  <circle cx="252" cy="150" r="10" fill="#dc2626"/>
  <text x="160" y="122" font-size="14" font-weight="bold" fill="#0f172a" text-anchor="middle">4,300,000</text>
  <text x="390" y="122" font-size="12.5" font-weight="bold" fill="#475569" text-anchor="middle">المنتصف: 4,350,000</text>
  <text x="620" y="122" font-size="14" font-weight="bold" fill="#0f172a" text-anchor="middle">4,400,000</text>
  <text x="252" y="186" font-size="14" font-weight="bold" fill="#b91c1c" text-anchor="middle">4,320,000 (أقرب لـ 4,300,000)</text>
  <!-- Two boxes -->
  <rect x="40" y="218" width="335" height="82" rx="10" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/>
  <text x="207" y="244" font-size="14" font-weight="bold" fill="#065f46" text-anchor="middle">إذا كان الرقم على اليمين: 0، 1، 2، 3، 4</text>
  <text x="207" y="272" font-size="12.5" fill="#064e3b" text-anchor="middle">يبقى الرقم في المرتبة المطلوبة دون تغيير</text>
  <text x="207" y="290" font-size="12" fill="#047857" text-anchor="middle">مثال: 4,382,000 ≈ 4,000,000 (لأقرب مليون)</text>
  <rect x="405" y="218" width="335" height="82" rx="10" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
  <text x="572" y="244" font-size="14" font-weight="bold" fill="#92400e" text-anchor="middle">إذا كان الرقم على اليمين: 5، 6، 7، 8، 9</text>
  <text x="572" y="272" font-size="12.5" fill="#78350f" text-anchor="middle">نضيف 1 إلى الرقم في المرتبة المطلوبة</text>
  <text x="572" y="290" font-size="12" fill="#b45309" text-anchor="middle">مثال: 5,867,051 ≈ 6,000,000 (لأقرب مليون)</text>
  <text x="390" y="324" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_open_sentences',
    lessonId: 502023,
    chapterId: 50202,
    title: 'الجمل المفتوحة وعلاقة الجمع بالطرح',
    category: 'جمع الأعداد الكبيرة وطرحها',
    formula: 'الجمع ⇔ الطرح | العدد المفقود في الجمع = الناتج − العدد المعلوم',
    summary: 'الجملة المفتوحة هي جملة رياضية تحتوي على عدد مفقود (□). نجد العدد المفقود بتوظيف العلاقة العكسية بين الجمع والطرح.',
    keyPoints: [
      'أ + □ = جـ ← □ = جـ − أ.',
      '□ − ب = جـ ← □ = جـ + ب.',
      'أ − □ = جـ ← □ = أ − جـ.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="320" rx="12" fill="#faf5ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#7c3aed"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">قواعد حل الجمل المفتوحة (العلاقة العكسية بين الجمع والطرح)</text>
  <g transform="translate(36, 82)">
    <rect width="222" height="186" rx="12" fill="#ffffff" stroke="#a78bfa" stroke-width="2"/>
    <rect width="222" height="38" rx="10" fill="#6d28d9"/>
    <text x="111" y="25" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">الحالة 1: جملة جمع</text>
    <text x="111" y="78" font-size="18" font-weight="bold" fill="#4c1d95" text-anchor="middle">A + □ = C</text>
    <text x="111" y="112" font-size="13.5" font-weight="bold" fill="#059669" text-anchor="middle">الحل: □ = C − A</text>
    <text x="111" y="146" font-size="12" fill="#334155" text-anchor="middle">2,000,000 + □ = 5,000,000</text>
    <text x="111" y="168" font-size="12.5" font-weight="bold" fill="#1d4ed8" text-anchor="middle">□ = 3,000,000</text>
  </g>
  <g transform="translate(279, 82)">
    <rect width="222" height="186" rx="12" fill="#ffffff" stroke="#60a5fa" stroke-width="2"/>
    <rect width="222" height="38" rx="10" fill="#2563eb"/>
    <text x="111" y="25" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">الحالة 2: المفقود أولاً</text>
    <text x="111" y="78" font-size="18" font-weight="bold" fill="#1e3a8a" text-anchor="middle">□ − B = C</text>
    <text x="111" y="112" font-size="13.5" font-weight="bold" fill="#059669" text-anchor="middle">الحل: □ = C + B</text>
    <text x="111" y="146" font-size="12" fill="#334155" text-anchor="middle">□ − 400,000 = 900,000</text>
    <text x="111" y="168" font-size="12.5" font-weight="bold" fill="#1d4ed8" text-anchor="middle">□ = 1,300,000</text>
  </g>
  <g transform="translate(522, 82)">
    <rect width="222" height="186" rx="12" fill="#ffffff" stroke="#34d399" stroke-width="2"/>
    <rect width="222" height="38" rx="10" fill="#059669"/>
    <text x="111" y="25" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">الحالة 3: المفقود ثانياً</text>
    <text x="111" y="78" font-size="18" font-weight="bold" fill="#065f46" text-anchor="middle">A − □ = C</text>
    <text x="111" y="112" font-size="13.5" font-weight="bold" fill="#059669" text-anchor="middle">الحل: □ = A − C</text>
    <text x="111" y="146" font-size="12" fill="#334155" text-anchor="middle">8,000,000 − □ = 3,500,000</text>
    <text x="111" y="168" font-size="12.5" font-weight="bold" fill="#1d4ed8" text-anchor="middle">□ = 4,500,000</text>
  </g>
  <text x="390" y="302" font-size="11" font-weight="bold" fill="#6d28d9" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_vertical_mult',
    lessonId: 502033,
    chapterId: 50203,
    title: 'خطوات الضرب العمودي لعدد من ثلاث مراتب في مرتبتين',
    category: 'ضرب الأعداد',
    formula: 'ناتج الضرب = (العدد × الآحاد) + (العدد × العشرات مع صفر الحفظ)',
    summary: 'نضرب العدد الأول أولاً في رقم الآحاد، ثم نضع صفراً في مرتبة الآحاد ونضرب في رقم العشرات، ثم نجمع الناتجين الجزئيين.',
    keyPoints: [
      'مثال الكتاب (ص 56): 342 × 15.',
      '342 × 5 = 1710 (السطر الأول).',
      '342 × 10 = 3420 (السطر الثاني بوضع 0 في الآحاد).',
      'المجموع الكلي: 1710 + 3420 = 5130.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 330" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="330" rx="12" fill="#ecfdf5"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#059669"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">ضرب عدد من ثلاث مراتب في عدد من مرتبتين (342 × 15 = 5130)</text>
  <!-- Left calculation box -->
  <rect x="60" y="80" width="270" height="205" rx="12" fill="#ffffff" stroke="#10b981" stroke-width="2.5"/>
  <g font-family="monospace, system-ui" font-size="26" font-weight="bold" text-anchor="end">
    <text x="255" y="122" fill="#0f172a">342</text>
    <text x="255" y="156" fill="#0284c7">× 15</text>
    <line x1="120" y1="168" x2="265" y2="168" stroke="#0f172a" stroke-width="2.5"/>
    <text x="255" y="200" fill="#059669">1710</text>
    <text x="255" y="232" fill="#d97706">+ 3420</text>
    <line x1="120" y1="242" x2="265" y2="242" stroke="#0f172a" stroke-width="2.5"/>
    <text x="255" y="274" fill="#1d4ed8">5130</text>
  </g>
  <!-- Right step cards -->
  <g transform="translate(365, 84)">
    <rect width="365" height="58" rx="10" fill="#d1fae5" stroke="#059669" stroke-width="1.5"/>
    <text x="348" y="24" font-size="13.5" font-weight="bold" fill="#065f46" text-anchor="end">الخطوة 1: الضرب في الآحاد (5)</text>
    <text x="348" y="45" font-size="12" fill="#064e3b" text-anchor="end">342 × 5 = 1710</text>
  </g>
  <g transform="translate(365, 154)">
    <rect width="365" height="58" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
    <text x="348" y="24" font-size="13.5" font-weight="bold" fill="#92400e" text-anchor="end">الخطوة 2: الضرب في العشرات (10)</text>
    <text x="348" y="45" font-size="12" fill="#78350f" text-anchor="end">نضع صفراً في الآحاد ثم 342 × 1 = 3420</text>
  </g>
  <g transform="translate(365, 224)">
    <rect width="365" height="58" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
    <text x="348" y="24" font-size="13.5" font-weight="bold" fill="#1e3a8a" text-anchor="end">الخطوة 3: جمع الناتجين الجزئيين</text>
    <text x="348" y="45" font-size="12" fill="#1e40af" text-anchor="end">1710 + 3420 = 5130 (الناتج النهائي)</text>
  </g>
  <text x="390" y="314" font-size="11" font-weight="bold" fill="#065f46" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_long_division',
    lessonId: 502041,
    chapterId: 50204,
    title: 'خطوات القسمة المطوّلة والتحقق من الناتج',
    category: 'قسمة الأعداد',
    formula: 'المقسوم = (ناتج القسمة × المقسوم عليه) + الباقي',
    summary: 'نُجري القسمة المطوّلة بتكرار أربع خطوات منتظمة: اقسم، اضرب، اطرح، أنزل الرقم التالي، مع التحقق في النهاية.',
    keyPoints: [
      'مثال الكتاب (ص 60): 94,550 ÷ 5 = 18,910 والباقي 0.',
      'يجب أن يكون الباقي دائماً أصغر من المقسوم عليه.',
      'للتحقق: 18,910 × 5 + 0 = 94,550 ✓.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="320" rx="12" fill="#fff7ed"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#ea580c"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">خطوات القسمة المطوّلة الأربع وقاعدة التحقق (94,550 ÷ 5)</text>
  <!-- 4 step circles -->
  <g font-weight="bold" text-anchor="middle">
    <rect x="40" y="84" width="155" height="90" rx="12" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
    <text x="117" y="122" font-size="18" fill="#1e3a8a">1. اقسم (÷)</text>
    <text x="117" y="152" font-size="12" fill="#1e40af">9 ÷ 5 = 1</text>
    <rect x="220" y="84" width="155" height="90" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
    <text x="297" y="122" font-size="18" fill="#14532d">2. اضرب (×)</text>
    <text x="297" y="152" font-size="12" fill="#166534">1 × 5 = 5</text>
    <rect x="400" y="84" width="155" height="90" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
    <text x="477" y="122" font-size="18" fill="#7f1d1d">3. اطرح (−)</text>
    <text x="477" y="152" font-size="12" fill="#991b1b">9 − 5 = 4</text>
    <rect x="580" y="84" width="160" height="90" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
    <text x="660" y="122" font-size="18" fill="#78350f">4. أنزل الرقم ↓</text>
    <text x="660" y="152" font-size="12" fill="#92400e">ننزل 4 لتصبح 44</text>
  </g>
  <polygon points="200,129 216,122 216,136" fill="#64748b"/>
  <polygon points="380,129 396,122 396,136" fill="#64748b"/>
  <polygon points="560,129 576,122 576,136" fill="#64748b"/>
  <!-- Verification bar -->
  <rect x="40" y="204" width="700" height="72" rx="12" fill="#ffffff" stroke="#ea580c" stroke-width="2"/>
  <text x="390" y="232" font-size="14" font-weight="bold" fill="#9a3412" text-anchor="middle">قاعدة التحقق من صحة القسمة:</text>
  <text x="390" y="260" font-size="15" font-weight="bold" fill="#0f172a" text-anchor="middle">المقسوم = (الناتج × المقسوم عليه) + الباقي  ←  (18,910 × 5) + 0 = 94,550 ✓</text>
  <text x="390" y="302" font-size="11" font-weight="bold" fill="#c2410c" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_decimal_place',
    lessonId: 502051,
    chapterId: 50205,
    title: 'جدول القيمة المكانية للكسور العشرية حتى الأجزاء من ألف',
    category: 'الكسور العشرية',
    formula: '3.235 = 3 + 0.2 + 0.03 + 0.005 = 3 235/1000',
    summary: 'تفصل الفارزة العشرية (.) الجزء الصحيح على اليسار عن الأجزاء العشرية على اليمين: الأعشار، الأجزاء من مئة، والأجزاء من ألف.',
    keyPoints: [
      '1 مليمتر = 1/1000 متر = 0.001 متر.',
      'مثال الكتاب (ص 80): وزن طفل 3.235 كغم يُقرأ: ثلاثة صحيح ومئتان وخمسة وثلاثون جزءاً من ألف.',
      'إضافة أصفار يمين آخر رقم عشري لا تغيّر قيمة الكسر (0.15 = 0.150).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="320" rx="12" fill="#f0fdfa"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#0d9488"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">جدول القيمة المكانية للكسور العشرية (مثال: 3.235 كغم)</text>
  <g font-size="14" font-weight="bold" text-anchor="middle">
    <rect x="55" y="84" width="130" height="44" fill="#ccfbf1" stroke="#0d9488" stroke-width="2"/><text x="120" y="111" fill="#134e4a">الآحاد (الصحيح)</text>
    <rect x="185" y="84" width="70" height="44" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><text x="220" y="111" fill="#92400e">الفارزة</text>
    <rect x="255" y="84" width="155" height="44" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><text x="332" y="111" fill="#1e3a8a">الأجزاء من عشرة</text>
    <rect x="410" y="84" width="155" height="44" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/><text x="487" y="111" fill="#312e81">الأجزاء من مئة</text>
    <rect x="565" y="84" width="160" height="44" fill="#fce7f3" stroke="#db2777" stroke-width="2"/><text x="645" y="111" fill="#831843">الأجزاء من ألف</text>
  </g>
  <g font-size="28" font-weight="bold" text-anchor="middle">
    <rect x="55" y="128" width="130" height="62" fill="#ffffff" stroke="#0d9488" stroke-width="2"/><text x="120" y="168" fill="#0f766e">3</text>
    <rect x="185" y="128" width="70" height="62" fill="#fffbeb" stroke="#d97706" stroke-width="2"/><text x="220" y="168" fill="#b45309">.</text>
    <rect x="255" y="128" width="155" height="62" fill="#ffffff" stroke="#2563eb" stroke-width="2"/><text x="332" y="168" fill="#1d4ed8">2</text>
    <rect x="410" y="128" width="155" height="62" fill="#ffffff" stroke="#4f46e5" stroke-width="2"/><text x="487" y="168" fill="#4338ca">3</text>
    <rect x="565" y="128" width="160" height="62" fill="#ffffff" stroke="#db2777" stroke-width="2"/><text x="645" y="168" fill="#be185d">5</text>
  </g>
  <g font-size="13" font-weight="bold" text-anchor="middle">
    <text x="120" y="216" fill="#0f766e">قيمة = 3</text>
    <text x="332" y="216" fill="#1d4ed8">قيمة = 0.2 = 2/10</text>
    <text x="487" y="216" fill="#4338ca">قيمة = 0.03 = 3/100</text>
    <text x="645" y="216" fill="#be185d">قيمة = 0.005 = 5/1000</text>
  </g>
  <rect x="55" y="236" width="670" height="44" rx="8" fill="#ffffff" stroke="#0d9488" stroke-width="1.5"/>
  <text x="390" y="263" font-size="14" font-weight="bold" fill="#0f172a" text-anchor="middle">الصورة الكسرية: 3 صحيح و 235/1000 = 3.235</text>
  <text x="390" y="302" font-size="11" font-weight="bold" fill="#0f766e" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_fraction_convert',
    lessonId: 502054,
    chapterId: 50205,
    title: 'التحويل بين الكسور الاعتيادية والعشرية والأعداد الكسرية',
    category: 'الكسور العشرية',
    formula: '0.85 = 85/100 = 17/20  |  1/4 = 25/100 = 0.25',
    summary: 'لتحويل كسر اعتيادي إلى كسر عشري نجعل مقامه 10 أو 100 أو 1000. ولتحويل عشري إلى اعتيادي نكتبه بمقام 10/100/1000 ثم نبسطه.',
    keyPoints: [
      '0.5 = 1/2 | 0.25 = 1/4 | 0.75 = 3/4 | 0.2 = 1/5.',
      '0.85 = 85/100؛ بالقسمة على 5 يصبح 17/20 في أبسط صورة.',
      '1/8 = 125/1000 = 0.125 (نضرب البسط والمقام في 125).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="320" rx="12" fill="#eff6ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#2563eb"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">أشهر التحويلات بين الكسور الاعتيادية والعشرية</text>
  <g transform="translate(36, 82)" font-weight="bold" text-anchor="middle">
    <rect width="166" height="190" rx="12" fill="#ffffff" stroke="#3b82f6" stroke-width="2"/>
    <text x="83" y="34" font-size="14" fill="#1e3a8a">النصف</text>
    <text x="83" y="76" font-size="24" fill="#1d4ed8">1/2</text>
    <text x="83" y="112" font-size="14" fill="#475569">= 5/10 =</text>
    <text x="83" y="152" font-size="24" fill="#059669">0.5</text>
  </g>
  <g transform="translate(216, 82)" font-weight="bold" text-anchor="middle">
    <rect width="166" height="190" rx="12" fill="#ffffff" stroke="#0d9488" stroke-width="2"/>
    <text x="83" y="34" font-size="14" fill="#134e4a">الربع</text>
    <text x="83" y="76" font-size="24" fill="#0f766e">1/4</text>
    <text x="83" y="112" font-size="14" fill="#475569">= 25/100 =</text>
    <text x="83" y="152" font-size="24" fill="#059669">0.25</text>
  </g>
  <g transform="translate(396, 82)" font-weight="bold" text-anchor="middle">
    <rect width="166" height="190" rx="12" fill="#ffffff" stroke="#f59e0b" stroke-width="2"/>
    <text x="83" y="34" font-size="14" fill="#78350f">ثلاثة أرباع</text>
    <text x="83" y="76" font-size="24" fill="#b45309">3/4</text>
    <text x="83" y="112" font-size="14" fill="#475569">= 75/100 =</text>
    <text x="83" y="152" font-size="24" fill="#059669">0.75</text>
  </g>
  <g transform="translate(576, 82)" font-weight="bold" text-anchor="middle">
    <rect width="166" height="190" rx="12" fill="#ffffff" stroke="#7c3aed" stroke-width="2"/>
    <text x="83" y="34" font-size="14" fill="#4c1d95">الثُّمن</text>
    <text x="83" y="76" font-size="24" fill="#6d28d9">1/8</text>
    <text x="83" y="112" font-size="14" fill="#475569">= 125/1000 =</text>
    <text x="83" y="152" font-size="24" fill="#059669">0.125</text>
  </g>
  <text x="390" y="302" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_common_denom',
    lessonId: 502061,
    chapterId: 50206,
    title: 'توحيد المقامات لجمع وطرح الكسور الاعتيادية',
    category: 'العمليات على الكسور',
    formula: '3/8 + 1/3 = 9/24 + 8/24 = 17/24 (م.م.أ للمقامين 8 و 3 = 24)',
    summary: 'لا يمكن جمع أو طرح كسور مختلفة المقامات مباشرة؛ بل نجد أول مضاعف مشترك للمقامين ونحوّل الكسرين إلى كسرين متكافئين بالمقام نفسه.',
    keyPoints: [
      'مضاعفات 8: 8، 16، 24، 32 ... | مضاعفات 3: 3، 6، 9، ...، 24.',
      '3/8 = (3×3)/(8×3) = 9/24.',
      '1/3 = (1×8)/(3×8) = 8/24 → المجموع = (9 + 8)/24 = 17/24.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="320" rx="12" fill="#f8fafc"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#4f46e5"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">جمع الكسور الاعتيادية ذات المقامات المختلفة (3/8 + 1/3)</text>
  <g transform="translate(40, 88)" font-weight="bold" text-anchor="middle">
    <rect width="180" height="168" rx="12" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
    <text x="90" y="34" font-size="13" fill="#312e81">1. نجد م.م.أ للمقامين</text>
    <text x="90" y="80" font-size="14" fill="#1e293b">مضاعفات 8: 8، 16، 24</text>
    <text x="90" y="110" font-size="14" fill="#1e293b">مضاعفات 3: ..., 21، 24</text>
    <rect x="30" y="126" width="120" height="28" rx="6" fill="#4f46e5"/>
    <text x="90" y="145" font-size="13" fill="#ffffff">المقام الموحد = 24</text>
  </g>
  <polygon points="230,172 250,162 250,182" fill="#4f46e5"/>
  <g transform="translate(260, 88)" font-weight="bold" text-anchor="middle">
    <rect width="220" height="168" rx="12" fill="#ecfdf5" stroke="#059669" stroke-width="2"/>
    <text x="110" y="34" font-size="13" fill="#065f46">2. نجد الكسور المتكافئة</text>
    <text x="110" y="82" font-size="17" fill="#047857">3/8 × (3/3) = 9/24</text>
    <text x="110" y="128" font-size="17" fill="#047857">1/3 × (8/8) = 8/24</text>
  </g>
  <polygon points="490,172 510,162 510,182" fill="#059669"/>
  <g transform="translate(520, 88)" font-weight="bold" text-anchor="middle">
    <rect width="220" height="168" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
    <text x="110" y="34" font-size="13" fill="#78350f">3. نجمع البسطين فقط</text>
    <text x="110" y="82" font-size="18" fill="#92400e">9/24 + 8/24</text>
    <rect x="45" y="108" width="130" height="40" rx="8" fill="#d97706"/>
    <text x="110" y="135" font-size="20" fill="#ffffff">= 17/24</text>
  </g>
  <text x="390" y="294" font-size="11" font-weight="bold" fill="#3730a3" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_fraction_mult',
    lessonId: 502064,
    chapterId: 50206,
    title: 'ضرب الكسور الاعتيادية ونموذج المساحة',
    category: 'العمليات على الكسور',
    formula: '(أ/ب) × (جـ/د) = (أ × جـ) / (ب × د)',
    summary: 'نضرب بسط الكسر الأول في بسط الثاني، ومقام الأول في مقام الثاني. ويمثّل نموذج الشبكة التقاطع بين التلوين الأفقي والعمودي.',
    keyPoints: [
      'مثال الكتاب (ص 111): 1/2 × 1/4 = (1×1)/(2×4) = 1/8.',
      'يمكن الاختصار بين أي بسط وأي مقام قبل إجراء الضرب لتبسيط الناتج.',
      'عند ضرب كسر في عدد صحيح نجعل مقام العدد الصحيح 1.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="320" rx="12" fill="#f0fdf4"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#15803d"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">نموذج مساحة لضرب الكسور الاعتيادية (1/2 × 1/4 = 1/8)</text>
  <!-- Grid 4 cols x 2 rows = 8 parts -->
  <g transform="translate(80, 96)">
    <rect x="0" y="0" width="60" height="65" fill="#93c5fd" stroke="#1e3a8a" stroke-width="2"/>
    <rect x="60" y="0" width="60" height="65" fill="#ffffff" stroke="#1e3a8a" stroke-width="2"/>
    <rect x="120" y="0" width="60" height="65" fill="#ffffff" stroke="#1e3a8a" stroke-width="2"/>
    <rect x="180" y="0" width="60" height="65" fill="#ffffff" stroke="#1e3a8a" stroke-width="2"/>
    <rect x="0" y="65" width="60" height="65" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
    <rect x="60" y="65" width="60" height="65" fill="#fde047" stroke="#854d0e" stroke-width="2"/>
    <rect x="120" y="65" width="60" height="65" fill="#fde047" stroke="#854d0e" stroke-width="2"/>
    <rect x="180" y="65" width="60" height="65" fill="#fde047" stroke="#854d0e" stroke-width="2"/>
    <text x="30" y="-12" font-size="13" font-weight="bold" fill="#1d4ed8" text-anchor="middle">1/4 (أزرق)</text>
    <text x="275" y="102" font-size="13" font-weight="bold" fill="#a16207" text-anchor="middle">1/2 (أصفر)</text>
    <text x="30" y="102" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">1/8</text>
    <text x="120" y="158" font-size="13" font-weight="bold" fill="#14532d" text-anchor="middle">الجزء المشترك (أخضر) = 1 من 8 أجزاء</text>
  </g>
  <rect x="420" y="96" width="320" height="162" rx="12" fill="#ffffff" stroke="#16a34a" stroke-width="2"/>
  <text x="580" y="132" font-size="15" font-weight="bold" fill="#14532d" text-anchor="middle">قاعدة ضرب الكسور الاعتيادية:</text>
  <text x="580" y="170" font-size="16" font-weight="bold" fill="#0f172a" text-anchor="middle">(البسط الأول × البسط الثاني)</text>
  <line x1="460" y1="184" x2="700" y2="184" stroke="#16a34a" stroke-width="2.5"/>
  <text x="580" y="210" font-size="16" font-weight="bold" fill="#0f172a" text-anchor="middle">(المقام الأول × المقام الثاني)</text>
  <text x="580" y="242" font-size="14" font-weight="bold" fill="#047857" text-anchor="middle">(1 × 1) / (2 × 4) = 1/8</text>
  <text x="390" y="298" font-size="11" font-weight="bold" fill="#15803d" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_factor_tree',
    lessonId: 502072,
    chapterId: 50207,
    title: 'شجرة العوامل الأولية والصورة الأسية',
    category: 'القواسم والمضاعفات',
    formula: '24 = 2 × 2 × 2 × 3 = 2³ × 3',
    summary: 'نحلل أي عدد غير أولي إلى حاصل ضرب عوامل أولية باستخدام شجرة العوامل أو قابلية القسمة، ثم نكتب العوامل المتكررة بالصورة الأسية.',
    keyPoints: [
      'العدد الأولي له قاسمان فقط: 1 والعدد نفسه (مثل 2، 3، 5، 7، 11، 13).',
      'في الصورة الأسية 2³: الأساس هو 2 والأس هو 3.',
      'العدد 2 هو العدد الزوجي الأولي الوحيد.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 340" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="340" rx="12" fill="#f5f3ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#6d28d9"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">التحليل إلى العوامل الأولية بشجرة العوامل والصورة الأسية (مثال: 24)</text>
  <!-- Tree -->
  <line x1="250" y1="100" x2="170" y2="160" stroke="#64748b" stroke-width="2.5"/>
  <line x1="250" y1="100" x2="330" y2="160" stroke="#64748b" stroke-width="2.5"/>
  <line x1="170" y1="160" x2="120" y2="220" stroke="#64748b" stroke-width="2.5"/>
  <line x1="170" y1="160" x2="220" y2="220" stroke="#64748b" stroke-width="2.5"/>
  <line x1="330" y1="160" x2="290" y2="220" stroke="#64748b" stroke-width="2.5"/>
  <line x1="330" y1="160" x2="370" y2="220" stroke="#64748b" stroke-width="2.5"/>
  <circle cx="250" cy="100" r="24" fill="#ddd6fe" stroke="#6d28d9" stroke-width="2.5"/><text x="250" y="107" font-size="18" font-weight="bold" fill="#4c1d95" text-anchor="middle">24</text>
  <circle cx="170" cy="160" r="21" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/><text x="170" y="166" font-size="16" font-weight="bold" fill="#075985" text-anchor="middle">4</text>
  <circle cx="330" cy="160" r="21" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/><text x="330" y="166" font-size="16" font-weight="bold" fill="#075985" text-anchor="middle">6</text>
  <circle cx="120" cy="220" r="20" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/><text x="120" y="226" font-size="16" font-weight="bold" fill="#14532d" text-anchor="middle">2</text>
  <circle cx="220" cy="220" r="20" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/><text x="220" y="226" font-size="16" font-weight="bold" fill="#14532d" text-anchor="middle">2</text>
  <circle cx="290" cy="220" r="20" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/><text x="290" y="226" font-size="16" font-weight="bold" fill="#14532d" text-anchor="middle">2</text>
  <circle cx="370" cy="220" r="20" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/><text x="370" y="226" font-size="16" font-weight="bold" fill="#14532d" text-anchor="middle">3</text>
  <text x="245" y="268" font-size="12.5" font-weight="bold" fill="#15803d" text-anchor="middle">الأعداد الخضراء أولية لا تقبل التحليل أكثر</text>
  <!-- Right summary -->
  <rect x="435" y="92" width="310" height="178" rx="12" fill="#ffffff" stroke="#7c3aed" stroke-width="2"/>
  <text x="590" y="128" font-size="14" font-weight="bold" fill="#4c1d95" text-anchor="middle">كتابة التحليل بالصورة الأسية:</text>
  <text x="590" y="166" font-size="19" font-weight="bold" fill="#0f172a" text-anchor="middle">24 = 2 × 2 × 2 × 3</text>
  <rect x="495" y="186" width="190" height="44" rx="8" fill="#6d28d9"/>
  <text x="590" y="216" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle">24 = 2³ × 3</text>
  <text x="590" y="252" font-size="12" fill="#475569" text-anchor="middle">الأساس = 2  |  الأس = 3 (تكرر 3 مرات)</text>
  <text x="390" y="314" font-size="11" font-weight="bold" fill="#6d28d9" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_squares_cubes',
    lessonId: 502073,
    chapterId: 50207,
    title: 'المربع الكامل والجذر التربيعي والمكعب الكامل والجذر التكعيبي',
    category: 'القواسم والمضاعفات',
    formula: '√(أ²) = أ  |  ∛(أ³) = أ',
    summary: 'المربع الكامل ينتج من ضرب العدد في نفسه مرتين (مثل 5² = 25 ← √25 = 5)، والمكعب الكامل من ضرب العدد في نفسه 3 مرات (مثل 3³ = 27 ← ∛27 = 3).',
    keyPoints: [
      'مربعات كاملة شائعة: 1، 4، 9، 16، 25، 36، 49، 64، 81، 100.',
      'مكعبات كاملة شائعة: 1، 8، 27، 64، 125، 216، 1000.',
      'العدد 64 هو مربع كامل (8²) ومكعب كامل (4³) في آنٍ واحد!'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="320" rx="12" fill="#f8fafc"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#0f766e"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">المربع الكامل والجذر التربيعي مقابل المكعب الكامل والجذر التكعيبي</text>
  <!-- Left square -->
  <rect x="40" y="80" width="335" height="196" rx="12" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/>
  <text x="207" y="108" font-size="15" font-weight="bold" fill="#065f46" text-anchor="middle">المربع الكامل (3 × 3 = 3² = 9)</text>
  <g transform="translate(152, 122)">
    <rect x="0" y="0" width="34" height="34" fill="#34d399" stroke="#065f46" stroke-width="1.5"/>
    <rect x="34" y="0" width="34" height="34" fill="#34d399" stroke="#065f46" stroke-width="1.5"/>
    <rect x="68" y="0" width="34" height="34" fill="#34d399" stroke="#065f46" stroke-width="1.5"/>
    <rect x="0" y="34" width="34" height="34" fill="#10b981" stroke="#065f46" stroke-width="1.5"/>
    <rect x="34" y="34" width="34" height="34" fill="#10b981" stroke="#065f46" stroke-width="1.5"/>
    <rect x="68" y="34" width="34" height="34" fill="#10b981" stroke="#065f46" stroke-width="1.5"/>
    <rect x="0" y="68" width="34" height="34" fill="#059669" stroke="#065f46" stroke-width="1.5"/>
    <rect x="34" y="68" width="34" height="34" fill="#059669" stroke="#065f46" stroke-width="1.5"/>
    <rect x="68" y="68" width="34" height="34" fill="#059669" stroke="#065f46" stroke-width="1.5"/>
  </g>
  <text x="207" y="256" font-size="14" font-weight="bold" fill="#047857" text-anchor="middle">√9 = 3  |  √25 = 5  |  √64 = 8  |  √100 = 10</text>
  <!-- Right cube -->
  <rect x="405" y="80" width="335" height="196" rx="12" fill="#eff6ff" stroke="#3b82f6" stroke-width="2"/>
  <text x="572" y="108" font-size="15" font-weight="bold" fill="#1e3a8a" text-anchor="middle">المكعب الكامل (3 × 3 × 3 = 3³ = 27)</text>
  <g transform="translate(528, 128)">
    <polygon points="0,24 44,0 88,24 44,48" fill="#93c5fd" stroke="#1e3a8a" stroke-width="2"/>
    <polygon points="0,24 44,48 44,96 0,72" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2"/>
    <polygon points="44,48 88,24 88,72 44,96" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="2"/>
    <text x="44" y="76" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">3³</text>
  </g>
  <text x="572" y="256" font-size="14" font-weight="bold" fill="#1d4ed8" text-anchor="middle">∛8 = 2  |  ∛27 = 3  |  ∛125 = 5  |  ∛1000 = 10</text>
  <text x="390" y="302" font-size="11" font-weight="bold" fill="#0f766e" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_gcd_lcm',
    lessonId: 502075,
    chapterId: 50207,
    title: 'القاسم المشترك الأكبر (ق.م.أ) والمضاعف المشترك الأصغر (م.م.أ)',
    category: 'القواسم والمضاعفات',
    formula: 'ق.م.أ(15، 20) = 5  |  م.م.أ(15، 20) = 60',
    summary: 'ق.م.أ هو أكبر عدد يقسم العددين معاً دون باقٍ. أما م.م.أ فهو أصغر عدد غير صفري يقبل القسمة على العددين معاً.',
    keyPoints: [
      'قواسم 15: {1، 3، 5، 15} | قواسم 20: {1، 2، 4، 5، 10، 20} ← ق.م.أ = 5.',
      'مضاعفات 15: 15، 30، 45، 60 | مضاعفات 20: 20، 40، 60 ← م.م.أ = 60.',
      'قاعدة مفيدة: 15 × 20 = 300 = ق.م.أ × م.م.أ (5 × 60 = 300).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="320" rx="12" fill="#fffbeb"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#d97706"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">مخطط فن لإيجاد ق.م.أ للعددين 15 و 20</text>
  <!-- Venn Diagram -->
  <circle cx="290" cy="172" r="95" fill="#bfdbfe" fill-opacity="0.65" stroke="#2563eb" stroke-width="3"/>
  <circle cx="490" cy="172" r="95" fill="#bbf7d0" fill-opacity="0.65" stroke="#16a34a" stroke-width="3"/>
  <text x="245" y="102" font-size="14" font-weight="bold" fill="#1e3a8a" text-anchor="middle">قواسم 15</text>
  <text x="535" y="102" font-size="14" font-weight="bold" fill="#14532d" text-anchor="middle">قواسم 20</text>
  <text x="255" y="176" font-size="18" font-weight="bold" fill="#1e40af" text-anchor="middle">3 ، 15</text>
  <text x="525" y="176" font-size="17" font-weight="bold" fill="#166534" text-anchor="middle">2، 4، 10، 20</text>
  <text x="390" y="164" font-size="16" font-weight="bold" fill="#9a3412" text-anchor="middle">1 ، 5</text>
  <rect x="330" y="182" width="120" height="30" rx="8" fill="#dc2626"/>
  <text x="390" y="202" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">ق.م.أ = 5</text>
  <text x="390" y="294" font-size="12.5" font-weight="bold" fill="#78350f" text-anchor="middle">أصغر مضاعف مشترك: م.م.أ(15، 20) = 60  •  إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_parallel_triangles',
    lessonId: 502081,
    chapterId: 50208,
    title: 'التوازي والتعامد وتصنيف المثلثات',
    category: 'الهندسة',
    formula: 'أب // جـ د (متوازيان)  |  أب ⊥ جـ د (متعامدان: زاوية قائمة 90°)',
    summary: 'المستقيمان المتوازيان لا يلتقيان أبداً والبعد بينهما ثابت. والمتعامدان يتقاطعان مكوّنين أربع زوايا قائمة قياس كل منها 90°.',
    keyPoints: [
      'حسب الزوايا: مثلث حاد الزوايا، قائم الزاوية، منفرج الزاوية.',
      'حسب الأضلاع: مختلف الأضلاع، متساوي الساقين، متساوي الأضلاع.',
      'يحتوي المثلث القائم على زاوية قياسها 90° بالضبط.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 340" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="340" rx="12" fill="#f0f9ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#0369a1"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">التوازي والتعامد وأنواع المثلثات حسب الزوايا والأضلاع</text>
  <!-- Parallel -->
  <rect x="35" y="76" width="215" height="105" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="2"/>
  <line x1="65" y1="112" x2="220" y2="112" stroke="#dc2626" stroke-width="3.5"/>
  <line x1="65" y1="142" x2="220" y2="142" stroke="#dc2626" stroke-width="3.5"/>
  <text x="142" y="170" font-size="13" font-weight="bold" fill="#075985" text-anchor="middle">متوازيان: أب // جـ د</text>
  <!-- Perpendicular -->
  <rect x="282" y="76" width="215" height="105" rx="10" fill="#ffffff" stroke="#059669" stroke-width="2"/>
  <line x1="315" y1="146" x2="465" y2="146" stroke="#059669" stroke-width="3.5"/>
  <line x1="390" y1="90" x2="390" y2="146" stroke="#059669" stroke-width="3.5"/>
  <rect x="390" y="132" width="14" height="14" fill="none" stroke="#dc2626" stroke-width="2"/>
  <text x="390" y="170" font-size="13" font-weight="bold" fill="#065f46" text-anchor="middle">متعامدان: أب ⊥ جـ د (90°)</text>
  <!-- Intersecting -->
  <rect x="530" y="76" width="215" height="105" rx="10" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
  <line x1="560" y1="144" x2="710" y2="96" stroke="#d97706" stroke-width="3.5"/>
  <line x1="560" y1="96" x2="710" y2="144" stroke="#d97706" stroke-width="3.5"/>
  <text x="637" y="170" font-size="13" font-weight="bold" fill="#92400e" text-anchor="middle">متقاطعان غير متعامدين</text>
  <!-- Triangles row -->
  <rect x="35" y="198" width="710" height="102" rx="10" fill="#ffffff" stroke="#64748b" stroke-width="1.5"/>
  <polygon points="100,272 180,272 140,212" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/>
  <text x="140" y="292" font-size="12" font-weight="bold" fill="#1e3a8a" text-anchor="middle">حاد الزوايا (كلها &lt; 90°)</text>
  <polygon points="340,272 440,272 340,212" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>
  <rect x="340" y="258" width="14" height="14" fill="none" stroke="#dc2626" stroke-width="2"/>
  <text x="390" y="292" font-size="12" font-weight="bold" fill="#7f1d1d" text-anchor="middle">قائم الزاوية (إحداها = 90°)</text>
  <polygon points="560,272 680,272 540,222" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>
  <text x="615" y="292" font-size="12" font-weight="bold" fill="#78350f" text-anchor="middle">منفرج الزاوية (إحداها &gt; 90°)</text>
  <text x="390" y="324" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_angles_sum',
    lessonId: 502092,
    chapterId: 50209,
    title: 'مجموع قياسات زوايا المثلث (180°) والشكل الرباعي (360°)',
    category: 'القياس',
    formula: 'مجموع زوايا المثلث = 180°  |  مجموع زوايا الشكل الرباعي = 360°',
    summary: 'لإيجاد قياس زاوية مجهولة نجمع الزوايا المعلومة ثم نطرح المجموع من 180° في المثلث أو من 360° في الشكل الرباعي.',
    keyPoints: [
      'مثلث زواياه 40° و 60° وس ← س = 180° − (40° + 60°) = 80°.',
      'مثلث متساوي الأضلاع: كل زاوية من زواياه الثلاث تساوي 60°.',
      'شكل رباعي زواياه 60°، 120°، 120° وس ← س = 360° − 300° = 60°.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="320" rx="12" fill="#fdf2f8"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#be185d"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">مجموع قياسات الزوايا الداخلية للمثلث والشكل الرباعي</text>
  <!-- Triangle -->
  <rect x="40" y="80" width="335" height="196" rx="12" fill="#ffffff" stroke="#ec4899" stroke-width="2"/>
  <polygon points="90,220 325,220 205,112" fill="#fce7f3" stroke="#be185d" stroke-width="3"/>
  <text x="205" y="138" font-size="14" font-weight="bold" fill="#831843" text-anchor="middle">س = 80°</text>
  <text x="128" y="212" font-size="14" font-weight="bold" fill="#9d174d" text-anchor="middle">60°</text>
  <text x="280" y="212" font-size="14" font-weight="bold" fill="#9d174d" text-anchor="middle">40°</text>
  <text x="207" y="254" font-size="14" font-weight="bold" fill="#be185d" text-anchor="middle">60° + 40° + س = 180° ← س = 80°</text>
  <!-- Quadrilateral -->
  <rect x="405" y="80" width="335" height="196" rx="12" fill="#ffffff" stroke="#2563eb" stroke-width="2"/>
  <polygon points="465,120 680,120 645,222 500,222" fill="#dbeafe" stroke="#1d4ed8" stroke-width="3"/>
  <text x="502" y="146" font-size="13" font-weight="bold" fill="#1e3a8a" text-anchor="middle">120°</text>
  <text x="642" y="146" font-size="13" font-weight="bold" fill="#1e3a8a" text-anchor="middle">120°</text>
  <text x="524" y="212" font-size="13" font-weight="bold" fill="#1e3a8a" text-anchor="middle">60°</text>
  <text x="620" y="212" font-size="13" font-weight="bold" fill="#dc2626" text-anchor="middle">س = ?</text>
  <text x="572" y="254" font-size="14" font-weight="bold" fill="#1d4ed8" text-anchor="middle">س = 360° − 300° = 60°</text>
  <text x="390" y="302" font-size="11" font-weight="bold" fill="#9d174d" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_triangle_area_units',
    lessonId: 502093,
    chapterId: 50209,
    title: 'مساحة المثلث وسلّم تحويل وحدات الكتل والزمن',
    category: 'القياس',
    formula: 'مساحة المثلث = (1/2) × القاعدة × الارتفاع',
    summary: 'مساحة أي مثلث تساوي نصف مساحة المستطيل المشترك معه في القاعدة والارتفاع. وعند التحويل من وحدة كبيرة إلى صغيرة نضرب، والعكس نقسم.',
    keyPoints: [
      'مثال الكتاب (ص 170): قاعدة = 6 سم، ارتفاع = 3 سم ← المساحة = 1/2 × 6 × 3 = 9 سم².',
      'الكتل: 1 طن = 1000 كغم | 1 كغم = 1000 غم.',
      'الزمن: 1 دقيقة = 60 ثانية | 1 ساعة = 60 دقيقة | 1 يوم = 24 ساعة | 1 أسبوع = 7 أيام.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="320" rx="12" fill="#ecfdf5"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#047857"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">قانون مساحة المثلث وتحويلات الكتل المترية ووحدات الزمن</text>
  <!-- Triangle Area -->
  <rect x="36" y="78" width="338" height="200" rx="12" fill="#ffffff" stroke="#059669" stroke-width="2"/>
  <rect x="96" y="106" width="210" height="100" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5,4"/>
  <polygon points="96,206 306,206 216,106" fill="#34d399" fill-opacity="0.65" stroke="#065f46" stroke-width="3"/>
  <line x1="216" y1="106" x2="216" y2="206" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="4,3"/>
  <text x="201" y="226" font-size="13" font-weight="bold" fill="#065f46" text-anchor="middle">القاعدة = 6 سم</text>
  <text x="255" y="162" font-size="12.5" font-weight="bold" fill="#b91c1c" text-anchor="middle">ع = 3 سم</text>
  <text x="205" y="256" font-size="14" font-weight="bold" fill="#047857" text-anchor="middle">م = 1/2 × 6 × 3 = 9 سم²</text>
  <!-- Conversions -->
  <rect x="404" y="78" width="340" height="200" rx="12" fill="#ffffff" stroke="#0284c7" stroke-width="2"/>
  <text x="574" y="108" font-size="14.5" font-weight="bold" fill="#0369a1" text-anchor="middle">تحويل الوحدات (كبير → صغير: × | صغير → كبير: ÷)</text>
  <rect x="424" y="124" width="300" height="62" rx="8" fill="#f0f9ff" stroke="#bae6fd"/>
  <text x="574" y="150" font-size="13.5" font-weight="bold" fill="#0f172a" text-anchor="middle">الكتل: 1 طن = 1000 كغم</text>
  <text x="574" y="174" font-size="13.5" font-weight="bold" fill="#0f172a" text-anchor="middle">1 كغم = 1000 غم</text>
  <rect x="424" y="198" width="300" height="64" rx="8" fill="#fef3c7" stroke="#fde68a"/>
  <text x="574" y="224" font-size="13.5" font-weight="bold" fill="#78350f" text-anchor="middle">الزمن: 1 يوم = 24 ساعة | 1 أسبوع = 7 أيام</text>
  <text x="574" y="248" font-size="13.5" font-weight="bold" fill="#78350f" text-anchor="middle">1 ساعة = 60 دقيقة | 1 دقيقة = 60 ثانية</text>
  <text x="390" y="302" font-size="11" font-weight="bold" fill="#065f46" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_stats_measures',
    lessonId: 502102,
    chapterId: 50210,
    title: 'تمثيل النقاط المجمّعة ومقاييس الإحصاء الأربعة',
    category: 'الإحصاء والاحتمالات',
    formula: 'الوسط الحسابي = مجموع البيانات ÷ عددها  |  المدى = أكبر قيمة − أصغر قيمة',
    summary: 'نستخدم النقاط المجمّعة (إشارات X) لتوضيح تكرار البيانات، ونلخص مجموعة القيم بأربعة مقاييس: الوسط الحسابي، الوسيط، المنوال، والمدى.',
    keyPoints: [
      'مثال الكتاب (ص 195): القيم {12، 14، 16، 18} ← الوسط الحسابي = 60 ÷ 4 = 15.',
      'الوسيط: القيمة الوسطى بعد ترتيب القيم تصاعدياً أو تنازلياً.',
      'المنوال: القيمة الأكثر تكراراً. | المدى: أكبر قيمة − أصغر قيمة.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 330" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="330" rx="12" fill="#eff6ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#1e40af"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">مقاييس الإحصاء الأربعة وتمثيل البيانات بالنقاط المجمّعة (X)</text>
  <!-- 4 cards -->
  <g transform="translate(36, 78)" font-weight="bold" text-anchor="middle">
    <rect width="166" height="110" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
    <text x="83" y="30" font-size="14" fill="#1e3a8a">الوسط الحسابي</text>
    <text x="83" y="58" font-size="12" fill="#1e40af">مجموع القيم ÷ عددها</text>
    <text x="83" y="88" font-size="13" fill="#0f172a">60 ÷ 4 = 15</text>
  </g>
  <g transform="translate(216, 78)" font-weight="bold" text-anchor="middle">
    <rect width="166" height="110" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
    <text x="83" y="30" font-size="14" fill="#14532d">الوسيط</text>
    <text x="83" y="58" font-size="12" fill="#166534">القيمة الوسطى بعد الترتيب</text>
    <text x="83" y="88" font-size="13" fill="#0f172a">35، 44، 44، 56، 65 → 56</text>
  </g>
  <g transform="translate(396, 78)" font-weight="bold" text-anchor="middle">
    <rect width="166" height="110" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
    <text x="83" y="30" font-size="14" fill="#78350f">المنوال</text>
    <text x="83" y="58" font-size="12" fill="#92400e">القيمة الأكثر تكراراً</text>
    <text x="83" y="88" font-size="13" fill="#0f172a">تكرر 44 مرتين → 44</text>
  </g>
  <g transform="translate(576, 78)" font-weight="bold" text-anchor="middle">
    <rect width="166" height="110" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
    <text x="83" y="30" font-size="14" fill="#7f1d1d">المدى</text>
    <text x="83" y="58" font-size="12" fill="#991b1b">أكبر قيمة − أصغر قيمة</text>
    <text x="83" y="88" font-size="13" fill="#0f172a">124 − 35 = 89</text>
  </g>
  <!-- Line plot -->
  <rect x="36" y="206" width="706" height="84" rx="10" fill="#ffffff" stroke="#1e40af" stroke-width="1.5"/>
  <line x1="110" y1="264" x2="670" y2="264" stroke="#0f172a" stroke-width="2.5"/>
  <g font-size="14" font-weight="bold" text-anchor="middle">
    <text x="190" y="282" fill="#334155">المباراة 1</text><text x="190" y="254" fill="#2563eb">X</text><text x="190" y="238" fill="#2563eb">X</text>
    <text x="320" y="282" fill="#334155">المباراة 2</text><text x="320" y="254" fill="#2563eb">X</text>
    <text x="450" y="282" fill="#334155">المباراة 3</text><text x="450" y="254" fill="#2563eb">X</text><text x="450" y="238" fill="#2563eb">X</text><text x="450" y="222" fill="#2563eb">X</text>
    <text x="580" y="282" fill="#334155">المباراة 4</text><text x="580" y="254" fill="#2563eb">X</text><text x="580" y="238" fill="#2563eb">X</text><text x="580" y="222" fill="#2563eb">X</text><text x="580" y="208" fill="#2563eb">X</text>
  </g>
  <text x="390" y="314" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_number_patterns',
    lessonId: 502011,
    chapterId: 50201,
    title: 'أنماط الأعداد ضمن المليارات (مثال: 1 مليار = 1000 مليون)',
    category: 'الأعداد الكبيرة',
    formula: '1 مليار = 1,000 مليون = 100 عشرة ملايين = 1,000,000,000',
    summary: 'تمتد الأعداد بعد 900 مليون لتصل إلى 1000 مليون وهو المليار (واحد وأمامه 9 أصفار). وتساعد الأنماط في قراءة الأعداد الكبيرة بسرعة.',
    keyPoints: [
      '200 مليون، 400 مليون، 600 مليون ← تزداد بمقدار 200 مليون.',
      '900 مليون + 100 مليون = 1000 مليون = 1 مليار.',
      '3 مليارات و4 مئة مليون = 3,400,000,000.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 300" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="300" rx="12" fill="#eff6ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#1d4ed8"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">مقياس الأعداد الكبيرة حتى المليارات (مثال بحيرة سد الموصل ص 8)</text>
  <g transform="translate(50, 92)" font-weight="bold" text-anchor="middle">
    <rect x="0" y="0" width="150" height="72" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
    <text x="75" y="30" font-size="14" fill="#1e3a8a">10 ملايين</text>
    <text x="75" y="54" font-size="12.5" fill="#1d4ed8">10,000,000</text>
    <rect x="175" y="0" width="150" height="72" rx="10" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>
    <text x="250" y="30" font-size="14" fill="#1e3a8a">100 مليون</text>
    <text x="250" y="54" font-size="12.5" fill="#1d4ed8">100,000,000</text>
    <rect x="350" y="0" width="155" height="72" rx="10" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/>
    <text x="427" y="30" font-size="14" fill="#1e3a8a">900 مليون</text>
    <text x="427" y="54" font-size="12.5" fill="#1e40af">900,000,000</text>
    <rect x="530" y="0" width="150" height="72" rx="10" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="2"/>
    <text x="605" y="30" font-size="15" fill="#ffffff">1 مليار</text>
    <text x="605" y="54" font-size="12" fill="#dbeafe">1,000,000,000</text>
  </g>
  <rect x="50" y="192" width="680" height="60" rx="10" fill="#ffffff" stroke="#3b82f6" stroke-width="2"/>
  <text x="390" y="218" font-size="14" font-weight="bold" fill="#0f172a" text-anchor="middle">900,000,000 + 100,000,000 = 1,000,000,000 (مليار واحد = 10 مئات ملايين)</text>
  <text x="390" y="240" font-size="12.5" fill="#1d4ed8" text-anchor="middle">بحيرة سد الموصل: 900 مليون م³ + 100 مليون م³ = مليار م³</text>
  <text x="390" y="282" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_div_patterns',
    lessonId: 502043,
    chapterId: 50204,
    title: 'القسمة على مضاعفات 10 و 100 و 1000',
    category: 'قسمة الأعداد',
    formula: 'حذف الأصفار المتقابلة من المقسوم والمقسوم عليه ثم القسمة الأساسية',
    summary: 'عند القسمة على 10 أو 100 أو 1000 ومضاعفاتها، نحذف العدد نفسه من الأصفار من يمين المقسوم والمقسوم عليه ثم نطبق حقيقة القسمة الأساسية.',
    keyPoints: [
      'مثال: 1800 ÷ 30 = 180 ÷ 3 = 60.',
      'مثال: 24,000 ÷ 600 = 240 ÷ 6 = 40.',
      'مثال: 540,000 ÷ 6 = 90,000 (لا نحذف أصفاراً لأن 6 بلا أصفار).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 280" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="280" rx="12" fill="#fff7ed"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#c2410c"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">أنماط القسمة على مضاعفات 10 ، 100 ، 1000</text>
  <g transform="translate(55, 86)" font-size="18" font-weight="bold">
    <rect width="670" height="145" rx="12" fill="#ffffff" stroke="#fb923c" stroke-width="2"/>
    <text x="335" y="42" fill="#0f172a" text-anchor="middle">36 ÷ 6 = 6  (حقيقة أساسية)</text>
    <text x="335" y="76" fill="#0284c7" text-anchor="middle">360 ÷ 60 = 6  (حذفنا صفراً من الطرفين)</text>
    <text x="335" y="110" fill="#059669" text-anchor="middle">3,600 ÷ 600 = 6  (حذفنا صفرين من الطرفين)</text>
    <text x="335" y="136" fill="#c2410c" font-size="14" text-anchor="middle">مثال آخر: 24,000 ÷ 600 = 240 ÷ 6 = 40</text>
  </g>
  <text x="390" y="262" font-size="11" font-weight="bold" fill="#9a3412" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  },
  {
    id: 'diag_g5_math_protractor_angles',
    lessonId: 502091,
    chapterId: 50209,
    title: 'استعمال المنقلة لقياس الزوايا ورسمها',
    category: 'القياس',
    formula: 'زاوية حادة < 90° | قائمة = 90° | منفرجة بين 90° و 180° | مستقيمة = 180°',
    summary: 'نضع مركز المنقلة على رأس الزاوية وخط الصفر على أحد ضلعيها، ثم نقرأ التدريج بدءاً من الصفر حتى الضلع الثاني.',
    keyPoints: [
      'للزوايا الحادة يكون القياس أصغر من 90° (مثل 40° أو 60°).',
      'للزوايا القائمة يكون القياس 90° تماماً.',
      'للزوايا المنفرجة يكون القياس أكبر من 90° وأصغر من 180° (مثل 140°).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 310" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="310" rx="12" fill="#f0f9ff"/>
  <rect x="20" y="16" width="740" height="42" rx="8" fill="#0284c7"/>
  <text x="390" y="42" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">قياس الزوايا بالمنقلة وأنواعها الأربعة (مثال الكتاب ص 164)</text>
  <!-- Semicircle protractor -->
  <g transform="translate(390, 232)">
    <path d="M-190,0 A190,190 0 0,1 190,0 Z" fill="#e0f2fe" stroke="#0369a1" stroke-width="3"/>
    <line x1="-190" y1="0" x2="190" y2="0" stroke="#0f172a" stroke-width="2.5"/>
    <line x1="0" y1="0" x2="0" y2="-190" stroke="#16a34a" stroke-width="3" stroke-dasharray="6,4"/>
    <line x1="0" y1="0" x2="-145" y2="-122" stroke="#dc2626" stroke-width="3.5"/>
    <line x1="0" y1="0" x2="134" y2="-134" stroke="#d97706" stroke-width="3"/>
    <circle cx="0" cy="0" r="6" fill="#0f172a"/>
    <text x="198" y="6" font-size="13" font-weight="bold" fill="#0f172a">0°</text>
    <text x="0" y="-198" font-size="13" font-weight="bold" fill="#15803d" text-anchor="middle">90° (قائمة)</text>
    <text x="-206" y="6" font-size="13" font-weight="bold" fill="#0f172a" text-anchor="end">180°</text>
    <text x="148" y="-140" font-size="13" font-weight="bold" fill="#b45309">45° (حادة)</text>
    <text x="-156" y="-130" font-size="13" font-weight="bold" fill="#b91c1c" text-anchor="end">140° (منفرجة)</text>
  </g>
  <text x="390" y="292" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">إعداد المهندس أسامة خليل هاشم • رياضيات الخامس الابتدائي</text>
</svg>`
  }
];

window.getG5MathDiagramsForLesson = function (lessonId) {
  const lid = Number(lessonId);
  return (window.G5_MATH_DIAGRAMS || []).filter(d => Number(d.lessonId) === lid);
};

window.getG5MathDiagramById = function (id) {
  return (window.G5_MATH_DIAGRAMS || []).find(d => d.id === id) || null;
};
