// Comprehensive Interactive Educational System - النظام التعليمي التفاعلي الشامل
// Interactive Vector Diagrams for Grade 5 Primary Mathematics (Complete Textbook: Chapters 1–10)
// الرياضيات - الصف الخامس الابتدائي - المنهج الكامل (27 لوحة SVG تغطي الفصول العشرة)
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
    title: 'الجملة المفتوحة: الكل والجزءان',
    category: 'جمع الأعداد الكبيرة وطرحها',
    formula: 'الجزء المفقود = الكل − الجزء المعلوم',
    summary: 'نرسم شريطاً للكل، وتحته شريطين للجزأين. الجزء الذي لا نعرفه نجده بطرح الجزء المعلوم من الكل.',
    keyPoints: [
      'الكل: 5000000 قطعة صابون في سنتين.',
      'الجزء المعلوم: 3000000 قطعة في السنة الأولى.',
      'الجزء المفقود: 5000000 − 3000000 = 2000000 قطعة في السنة الثانية.',
      'للتحقق أجمع الجزأين: 3000000 + 2000000 = 5000000.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 318" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="318" rx="12" fill="#faf5ff"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#6d28d9"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أجد العدد المفقود بشريط الكل والجزأين</text>
  <text x="240" y="78" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">الكل: إنتاج السنتين</text>
  <rect x="30" y="86" width="420" height="50" rx="10" fill="#ddd6fe" stroke="#6d28d9" stroke-width="2.5"/>
  <text x="240" y="119" font-size="24" font-weight="700" fill="#4c1d95" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">5 000 000</text>
  <rect x="30" y="146" width="252" height="50" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="156" y="179" font-size="22" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">3 000 000</text>
  <rect x="282" y="146" width="168" height="50" rx="10" fill="#fef9c3" stroke="#a16207" stroke-width="2.5"/>
  <text x="366" y="181" font-size="28" font-weight="700" fill="#854d0e" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">?</text>
  <text x="156" y="218" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">السنة الأولى</text>
  <text x="366" y="218" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">السنة الثانية</text>
  <rect x="30" y="234" width="420" height="56" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <text x="240" y="270" font-size="22" font-weight="700" fill="#14532d" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">5 000 000 − 3 000 000 = 2 000 000</text>
  <text x="240" y="309" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_vertical_mult',
    lessonId: 502033,
    chapterId: 50203,
    title: 'ضرب 320 × 12 بنموذج المساحة',
    category: 'ضرب الأعداد',
    formula: '320 × 12 = (320 × 2) + (320 × 10)',
    summary: 'نقسم العدد 12 إلى 10 و2، فيصبح المستطيل جزأين. نضرب 320 في كل جزء، ثم نجمع.',
    keyPoints: [
      'أضرب بالآحاد: 320 × 2 = 640.',
      'أضرب بالعشرات: 320 × 10 = 3200.',
      'أجمع: 640 + 3200 = 3840 كيلومتراً.',
      'الرسم للتوضيح، وليس بمقياس دقيق.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 352" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="352" rx="12" fill="#ecfdf5"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#047857"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أقسم العدد 12 إلى 10 و2</text>
  <text x="275" y="82" font-size="23" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">320</text>
  <text x="44" y="154" font-size="24" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">10</text>
  <text x="44" y="232" font-size="24" font-weight="700" fill="#9a3412" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">2</text>
  <rect x="76" y="94" width="386" height="108" rx="0" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
  <rect x="76" y="202" width="386" height="46" rx="0" fill="#ffedd5" stroke="#c2410c" stroke-width="2.5"/>
  <text x="170" y="155" font-size="20" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">320 × 10</text>
  <text x="360" y="157" font-size="28" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">3200</text>
  <text x="170" y="232" font-size="20" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">320 × 2</text>
  <text x="360" y="234" font-size="26" font-weight="700" fill="#9a3412" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">640</text>
  <rect x="30" y="268" width="432" height="56" rx="10" fill="#ffffff" stroke="#047857" stroke-width="2.5"/>
  <text x="246" y="304" font-size="24" font-weight="700" fill="#064e3b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">640 + 3200 = 3840</text>
  <text x="240" y="343" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    title: '0.85 = 85/100 = 17/20 على شبكة المئة',
    category: 'الكسور العشرية',
    formula: '0.85 = 85/100 = 17/20',
    summary: 'الشبكة فيها 100 مربع لوّنا منها 85. ثم جمعنا كل 5 مربعات في شريط، فصار الملوّن 17 شريطاً من 20.',
    keyPoints: [
      '0.85 يعني 85 جزءاً من 100.',
      'نقسم البسط والمقام على 5: 85 ÷ 5 = 17، و100 ÷ 5 = 20.',
      'المساحة الملوّنة لم تتغير، لذا الكسران متكافئان.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 378" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="378" rx="12" fill="#f0f9ff"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#0369a1"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">الكسران يمثلان المساحة نفسها</text>
  <text x="355" y="80" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">85 مربعاً من 100</text>
  <rect x="260" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="260" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="260" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="260" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="260" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="260" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="260" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="260" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="260" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="260" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="279" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="279" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="279" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="279" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="279" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="279" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="279" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="279" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="279" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="279" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="298" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="298" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="298" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="298" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="298" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="298" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="298" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="298" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="298" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="298" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="317" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="317" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="317" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="317" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="317" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="317" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="317" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="317" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="317" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="317" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="336" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="336" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="336" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="336" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="336" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="336" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="336" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="336" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="336" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="336" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="355" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="355" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="355" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="355" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="355" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="355" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="355" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="355" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="355" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="355" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="374" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="374" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="374" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="374" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="374" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="374" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="374" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="374" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="374" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="374" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="393" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="393" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="393" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="393" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="393" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="393" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="393" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="393" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="393" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="393" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="412" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="412" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="412" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="412" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="412" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="1"/><rect x="412" y="187" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="412" y="206" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="412" y="225" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="412" y="244" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="412" y="263" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="431" y="92" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="431" y="111" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="431" y="130" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="431" y="149" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="431" y="168" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="431" y="187" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="431" y="206" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="431" y="225" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="431" y="244" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/><rect x="431" y="263" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="1"/>
  <text x="125" y="80" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">17 شريطاً من 20</text>
  <rect x="30" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="30" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="30" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="30" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="30" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="30" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="30" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="30" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="30" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="30" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="49" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="49" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="49" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="49" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="49" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="49" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="49" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="49" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="49" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="49" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="68" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="68" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="68" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="68" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="68" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="68" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="68" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="68" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="68" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="68" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="87" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="87" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="87" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="87" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="87" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="87" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="87" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="87" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="87" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="87" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="106" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="106" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="106" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="106" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="106" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="106" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="106" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="106" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="106" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="106" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="125" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="125" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="125" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="125" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="125" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="125" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="125" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="125" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="125" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="125" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="144" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="144" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="144" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="144" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="144" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="144" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="144" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="144" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="144" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="144" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="163" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="163" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="163" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="163" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="163" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="163" y="187" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="163" y="206" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="163" y="225" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="163" y="244" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="163" y="263" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="182" y="92" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="182" y="111" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="182" y="130" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="182" y="149" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="182" y="168" width="19" height="19" fill="#7dd3fc" stroke="#64748b" stroke-width="0.4"/><rect x="182" y="187" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="182" y="206" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="182" y="225" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="182" y="244" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="182" y="263" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="201" y="92" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="201" y="111" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="201" y="130" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="201" y="149" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="201" y="168" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="201" y="187" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="201" y="206" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="201" y="225" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="201" y="244" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="201" y="263" width="19" height="19" fill="#ffffff" stroke="#64748b" stroke-width="0.4"/><rect x="30" y="92" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="30" y="187" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="49" y="92" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="49" y="187" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="68" y="92" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="68" y="187" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="87" y="92" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="87" y="187" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="106" y="92" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="106" y="187" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="125" y="92" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="125" y="187" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="144" y="92" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="144" y="187" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="163" y="92" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="163" y="187" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="182" y="92" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="182" y="187" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="201" y="92" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/><rect x="201" y="187" width="19" height="95" fill="none" stroke="#0c4a6e" stroke-width="2.5"/>
  <text x="338" y="328" font-size="26" font-weight="700" fill="#0c4a6e" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0.85 =</text>
  <text x="410" y="313.8" font-size="22" font-weight="700" fill="#0c4a6e" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">85</text>
  <path d="M393.5 320H426.5" fill="none" stroke="#0c4a6e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="410" y="340.9" font-size="22" font-weight="700" fill="#0c4a6e" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="125" y="313.8" font-size="22" font-weight="700" fill="#0c4a6e" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">17</text>
  <path d="M108.5 320H141.5" fill="none" stroke="#0c4a6e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="125" y="340.9" font-size="22" font-weight="700" fill="#0c4a6e" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">20</text>
  <path d="M276 320L175 320" fill="none" stroke="#0369a1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(166 320) rotate(180)" fill="#0369a1"/>
  <text x="221" y="308" font-size="17" font-weight="700" fill="#0369a1" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">÷ 5</text>
  <text x="240" y="369" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    lessonId: 502074,
    chapterId: 50207,
    title: 'المكعب الكامل: طبقات متساوية',
    category: 'القواسم والمضاعفات',
    formula: '2³ = 2 × 2 × 2 = 8 ، 3³ = 3 × 3 × 3 = 27',
    summary: 'نفصل المكعب إلى طبقات. في كل طبقة مربع كامل من المكعبات الصغيرة، وعدد الطبقات يساوي طول الضلع.',
    keyPoints: [
      'مكعب العدد 2: طبقتان في كل منهما 4 مكعبات، والمجموع 8.',
      'مكعب العدد 3: ثلاث طبقات في كل منها 9 مكعبات، والمجموع 27.',
      'الجذر التكعيبي يعيدنا إلى طول الضلع: ∛8 = 2 و∛27 = 3.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 400" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="400" rx="12" fill="#fff7ed"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#c2410c"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أفصل المكعب إلى طبقات</text>
  <rect x="244" y="64" width="226" height="308" rx="10" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.5"/>
  <path d="M298 284v-38h76v38Z" fill="#bfdbfe"/>
  <path d="M298 246l38 -38h76l-38 38Z" fill="#dbeafe"/>
  <path d="M374 246l38 -38v38l-38 38Z" fill="#93c5fd"/>
  <path d="M298 284L298 246M298 246L336 208M336 284L336 246M336 246L374 208M374 284L374 246M374 246L412 208M298 284L374 284M374 284L412 246M298 246L374 246M374 246L412 208M317 227L393 227M393 265L393 227M336 208L412 208M412 246L412 208" fill="none" stroke="#1d4ed8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M298 190v-38h76v38Z" fill="#bfdbfe"/>
  <path d="M298 152l38 -38h76l-38 38Z" fill="#dbeafe"/>
  <path d="M374 152l38 -38v38l-38 38Z" fill="#93c5fd"/>
  <path d="M298 190L298 152M298 152L336 114M336 190L336 152M336 152L374 114M374 190L374 152M374 152L412 114M298 190L374 190M374 190L412 152M298 152L374 152M374 152L412 114M317 133L393 133M393 171L393 133M336 114L412 114M412 152L412 114" fill="none" stroke="#1d4ed8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="357" y="312" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">طبقتان، في كل طبقة 4</text>
  <text x="357" y="350" font-size="24" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">2³ = 2 × 4 = 8</text>
  <rect x="10" y="64" width="226" height="308" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <path d="M56 284v-26h78v26Z" fill="#bbf7d0"/>
  <path d="M56 258l39 -39h78l-39 39Z" fill="#dcfce7"/>
  <path d="M134 258l39 -39v26l-39 39Z" fill="#86efac"/>
  <path d="M56 284L56 258M56 258L95 219M82 284L82 258M82 258L121 219M108 284L108 258M108 258L147 219M134 284L134 258M134 258L173 219M56 284L134 284M134 284L173 245M56 258L134 258M134 258L173 219M69 245L147 245M147 271L147 245M82 232L160 232M160 258L160 232M95 219L173 219M173 245L173 219" fill="none" stroke="#15803d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M56 216v-26h78v26Z" fill="#bbf7d0"/>
  <path d="M56 190l39 -39h78l-39 39Z" fill="#dcfce7"/>
  <path d="M134 190l39 -39v26l-39 39Z" fill="#86efac"/>
  <path d="M56 216L56 190M56 190L95 151M82 216L82 190M82 190L121 151M108 216L108 190M108 190L147 151M134 216L134 190M134 190L173 151M56 216L134 216M134 216L173 177M56 190L134 190M134 190L173 151M69 177L147 177M147 203L147 177M82 164L160 164M160 190L160 164M95 151L173 151M173 177L173 151" fill="none" stroke="#15803d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M56 148v-26h78v26Z" fill="#bbf7d0"/>
  <path d="M56 122l39 -39h78l-39 39Z" fill="#dcfce7"/>
  <path d="M134 122l39 -39v26l-39 39Z" fill="#86efac"/>
  <path d="M56 148L56 122M56 122L95 83M82 148L82 122M82 122L121 83M108 148L108 122M108 122L147 83M134 148L134 122M134 122L173 83M56 148L134 148M134 148L173 109M56 122L134 122M134 122L173 83M69 109L147 109M147 135L147 109M82 96L160 96M160 122L160 96M95 83L173 83M173 109L173 83" fill="none" stroke="#15803d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="123" y="312" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">3 طبقات، في كل طبقة 9</text>
  <text x="123" y="350" font-size="24" font-weight="700" fill="#166534" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">3³ = 3 × 9 = 27</text>
  <text x="240" y="391" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_gcd_lcm',
    lessonId: 502075,
    chapterId: 50207,
    title: 'القاسم المشترك الأكبر للعددين 15 و20',
    category: 'القواسم والمضاعفات',
    formula: 'ق.م.أ (15 ، 20) = 5',
    summary: 'نكتب قواسم كل عدد في دائرته، ونضع القواسم المشتركة في الجزء الذي تتقاطع فيه الدائرتان، ثم نختار أكبرها.',
    keyPoints: [
      'قواسم 15: 1، 3، 5، 15.',
      'قواسم 20: 1، 2، 4، 5، 10، 20.',
      'القواسم المشتركة: 1 و5، وأكبرها 5.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 372" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="372" rx="12" fill="#fefce8"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#a16207"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أكبر قاسم في الجزء المشترك</text>
  <text x="350" y="84" font-size="18" font-weight="700" fill="#1e3a8a" text-anchor="middle">قواسم العدد 20</text>
  <text x="130" y="84" font-size="18" font-weight="700" fill="#9a3412" text-anchor="middle">قواسم العدد 15</text>
  <circle cx="172" cy="202" r="104" fill="#fed7aa" fill-opacity=".55" stroke="#c2410c" stroke-width="3"/><circle cx="308" cy="202" r="104" fill="#bfdbfe" fill-opacity=".55" stroke="#1d4ed8" stroke-width="3"/>
  <text x="118" y="178" font-size="28" font-weight="700" fill="#9a3412" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">3</text>
  <text x="118" y="244" font-size="28" font-weight="700" fill="#9a3412" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">15</text>
  <text x="330" y="150" font-size="28" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">2</text>
  <text x="374" y="196" font-size="28" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">4</text>
  <text x="340" y="232" font-size="28" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">10</text>
  <text x="330" y="280" font-size="28" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">20</text>
  <text x="240" y="174" font-size="28" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">1</text>
  <circle cx="240" cy="220" r="23" fill="#15803d"/>
  <text x="240" y="230" font-size="28" font-weight="700" fill="#ffffff" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">5</text>
  <text x="240" y="342" font-size="19" font-weight="700" fill="#166534" text-anchor="middle">القاسم المشترك الأكبر هو 5</text>
  <text x="240" y="363" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_parallel_triangles',
    lessonId: 502081,
    chapterId: 50208,
    title: 'المستقيمات المتوازية والمتعامدة',
    category: 'الهندسة',
    formula: '∥ رمز التوازي ، ⊥ رمز التعامد',
    summary: 'المتوازيان لا يلتقيان والبعد بينهما ثابت. المتعامدان يتقاطعان بزاوية قائمة 90°. وقد يتقاطع مستقيمان من غير تعامد.',
    keyPoints: [
      'المتوازيان: البعد بينهما نفسه في كل مكان.',
      'المتعامدان: تنطبق زاوية المربع على الزاوية بينهما.',
      'المتقاطعان غير المتعامدين: الزاوية بينهما ليست 90°.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="300" rx="12" fill="#fff1f2"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#be123c"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">متوازيان، متعامدان، أم متقاطعان؟</text>
  <rect x="327" y="64" width="144" height="212" rx="10" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.5"/>
  <rect x="168" y="64" width="144" height="212" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <rect x="9" y="64" width="144" height="212" rx="10" fill="#ffffff" stroke="#c2410c" stroke-width="2.5"/>
  <path d="M350 112L448 112" fill="none" stroke="#1d4ed8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(457 112) rotate(0)" fill="#1d4ed8"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(341 112) rotate(180)" fill="#1d4ed8"/>
  <path d="M350 166L448 166" fill="none" stroke="#1d4ed8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(457 166) rotate(0)" fill="#1d4ed8"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(341 166) rotate(180)" fill="#1d4ed8"/>
  <path d="M368 117V161" fill="none" stroke="#64748b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 6"/>
  <path d="M399 117V161" fill="none" stroke="#64748b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 6"/>
  <path d="M430 117V161" fill="none" stroke="#64748b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 6"/>
  <path d="M191 139L289 139" fill="none" stroke="#15803d" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(298 139) rotate(0)" fill="#15803d"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(182 139) rotate(180)" fill="#15803d"/>
  <path d="M240 91L240 187" fill="none" stroke="#15803d" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(240 196) rotate(90)" fill="#15803d"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(240 82) rotate(270)" fill="#15803d"/>
  <path d="M257 139L257 122L240 122" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M32.1 162.1L129.9 115.9" fill="none" stroke="#c2410c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(138 112) rotate(-25.3)" fill="#c2410c"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(24 166) rotate(154.7)" fill="#c2410c"/>
  <path d="M51.1 95.4L110.9 182.6" fill="none" stroke="#c2410c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(116 190) rotate(55.5)" fill="#c2410c"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(46 88) rotate(235.5)" fill="#c2410c"/>
  <text x="399" y="226" font-size="20" font-weight="700" fill="#1e3a8a" text-anchor="middle">متوازيان</text>
  <text x="399" y="254" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">لا يلتقيان</text>
  <text x="240" y="226" font-size="20" font-weight="700" fill="#166534" text-anchor="middle">متعامدان</text>
  <text x="240" y="254" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">90°</text>
  <text x="81" y="226" font-size="20" font-weight="700" fill="#9a3412" text-anchor="middle">متقاطعان</text>
  <text x="81" y="254" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">من غير تعامد</text>
  <text x="240" y="291" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_angles_sum',
    lessonId: 502092,
    chapterId: 50209,
    title: 'مجموع زوايا المثلث والشكل الرباعي',
    category: 'القياس',
    formula: 'زوايا المثلث = 180° ، زوايا الشكل الرباعي = 360°',
    summary: 'إذا وضعنا زوايا المثلث الثلاث متجاورة كوّنت زاوية مستقيمة، 180°. والقطر يقسم الشكل الرباعي إلى مثلثين، فمجموع زواياه 180° + 180° = 360°.',
    keyPoints: [
      '60° + 70° + 50° = 180°.',
      'في كل شكل رباعي مثلثان: 2 × 180° = 360°.',
      'الزاوية المفقودة = المجموع − الزوايا المعلومة.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 362" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="362" rx="12" fill="#fffbeb"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#a16207"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">180° للمثلث، و360° للرباعي</text>
  <rect x="246" y="64" width="224" height="274" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <rect x="10" y="64" width="226" height="274" rx="10" fill="#ffffff" stroke="#a16207" stroke-width="2.5"/>
  <path d="M30 196L66 196A36 36 0 0 0 48 164.8Z" fill="#fde68a" stroke="#a16207" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="76.8" y="175" font-size="17" font-weight="700" fill="#a16207" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">60°</text>
  <path d="M208 196L184.9 168.4A36 36 0 0 0 172 196Z" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="157.2" y="178.3" font-size="17" font-weight="700" fill="#1d4ed8" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">50°</text>
  <path d="M102.6 70.3L84.6 101.5A36 36 0 0 0 125.7 97.9Z" fill="#fecdd3" stroke="#be123c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="107.3" y="130.1" font-size="17" font-weight="700" fill="#be123c" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">70°</text>
  <path d="M30 196h178L102.6 70.3Z" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M22 292H218" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M120 292L172 292A52 52 0 0 0 146 247Z" fill="#fde68a" stroke="#a16207" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M120 292L146 247A52 52 0 0 0 86.6 252.2Z" fill="#fecdd3" stroke="#be123c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M120 292L86.6 252.2A52 52 0 0 0 68 292Z" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="149.4" y="281" font-size="15" font-weight="700" fill="#a16207" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">60°</text>
  <text x="117" y="262.1" font-size="15" font-weight="700" fill="#be123c" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">70°</text>
  <text x="89.2" y="283.6" font-size="15" font-weight="700" fill="#1d4ed8" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">50°</text>
  <text x="123" y="325" font-size="19" font-weight="700" fill="#854d0e" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">60° + 70° + 50° = 180°</text>
  <path d="M264 100H452L418 236H286Z" fill="#dcfce7"/><path d="M264 100H452L418 236Z" fill="#bfdbfe"/>
  <path d="M264 100H452L418 236H286Z" fill="none" stroke="#15803d" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M264 100L418 236" fill="none" stroke="#b91c1c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="8 7"/>
  <text x="386" y="146" font-size="22" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">180°</text>
  <text x="316" y="212" font-size="22" font-weight="700" fill="#166534" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">180°</text>
  <text x="358" y="270" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">قطر واحد يعطي مثلثين</text>
  <text x="358" y="325" font-size="19" font-weight="700" fill="#166534" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">180° + 180° = 360°</text>
  <text x="240" y="353" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_triangle_area_units',
    lessonId: 502093,
    chapterId: 50209,
    title: 'مساحة المثلث نصف مساحة المستطيل',
    category: 'القياس',
    formula: 'مساحة المثلث = ½ × القاعدة × الارتفاع',
    summary: 'المستطيل الذي يحيط بالمثلث قاعدته 6 سم وارتفاعه 3 سم. المثلث يشغل نصفه تماماً.',
    keyPoints: [
      'مساحة المستطيل: 6 × 3 = 18 سم².',
      'الجزءان خارج المثلث يساويان المثلث نفسه.',
      'مساحة المثلث: ½ × 6 × 3 = 9 سم².'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 372" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="372" rx="12" fill="#f0fdf4"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#15803d"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">المثلث نصف المستطيل</text>
  <path d="M90 78H390V228H90Z" fill="#fef3c7"/><path d="M90 228L240 78L390 228Z" fill="#86efac"/>
  <path d="M90 78V228M140 78V228M190 78V228M240 78V228M290 78V228M340 78V228M390 78V228M90 78H390M90 128H390M90 178H390M90 228H390" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M90 228L240 78L390 228Z" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M240 78V228" fill="none" stroke="#b91c1c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="7 6"/>
  <path d="M254 228L254 214L240 214" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M99 244L381 244" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(390 244) rotate(0)" fill="#1d4ed8"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(90 244) rotate(180)" fill="#1d4ed8"/>
  <text x="240" y="268" font-size="18" font-weight="700" fill="#1e3a8a" text-anchor="middle">القاعدة 6 سم</text>
  <path d="M408 87L408 219" fill="none" stroke="#b91c1c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(408 228) rotate(90)" fill="#b91c1c"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(408 78) rotate(270)" fill="#b91c1c"/>
  <text x="440" y="150" font-size="16" font-weight="700" fill="#991b1b" text-anchor="middle">الارتفاع</text>
  <text x="440" y="172" font-size="16" font-weight="700" fill="#991b1b" text-anchor="middle">3 سم</text>
  <rect x="246" y="284" width="224" height="60" rx="10" fill="#ffffff" stroke="#a16207" stroke-width="2.5"/>
  <text x="358" y="307" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">المستطيل (سم²)</text>
  <text x="358" y="333" font-size="21" font-weight="700" fill="#854d0e" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">6 × 3 = 18</text>
  <rect x="10" y="284" width="226" height="60" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <text x="123" y="307" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">المثلث (سم²)</text>
  <text x="123" y="333" font-size="21" font-weight="700" fill="#166534" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">18 ÷ 2 = 9</text>
  <text x="240" y="363" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_stats_measures',
    lessonId: 502102,
    chapterId: 50210,
    title: 'الوسيط والمنوال والمدى',
    category: 'الإحصاء',
    formula: 'الوسيط = (76 + 86) ÷ 2 = 81',
    summary: 'نرتب القيم تصاعدياً أولاً. الوسيط في الوسط، والمنوال هو الأكثر تكراراً، والمدى هو الفرق بين أكبر قيمة وأصغر قيمة.',
    keyPoints: [
      'الوسيط: القيمتان الوسطيتان 76 و86، ونصف مجموعهما 81.',
      'المنوال: 52 و86، فكل منهما تكرر مرتين.',
      'المدى: 104 − 52 = 52.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 366" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="366" rx="12" fill="#f5f3ff"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#6d28d9"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أرتّب القيم أولاً</text>
  <rect x="15" y="96" width="70" height="58" rx="10" fill="#fef9c3" stroke="#6d28d9" stroke-width="2.5"/>
  <text x="50" y="134" font-size="26" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">52</text>
  <rect x="91" y="96" width="70" height="58" rx="10" fill="#fef9c3" stroke="#6d28d9" stroke-width="2.5"/>
  <text x="126" y="134" font-size="26" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">52</text>
  <rect x="167" y="96" width="70" height="58" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="4"/>
  <text x="202" y="134" font-size="26" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">76</text>
  <rect x="243" y="96" width="70" height="58" rx="10" fill="#fef9c3" stroke="#15803d" stroke-width="4"/>
  <text x="278" y="134" font-size="26" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">86</text>
  <rect x="319" y="96" width="70" height="58" rx="10" fill="#fef9c3" stroke="#6d28d9" stroke-width="2.5"/>
  <text x="354" y="134" font-size="26" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">86</text>
  <rect x="395" y="96" width="70" height="58" rx="10" fill="#ffffff" stroke="#6d28d9" stroke-width="2.5"/>
  <text x="430" y="134" font-size="26" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">104</text>
  <path d="M171 88V80H309V88" fill="none" stroke="#15803d" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="240" y="74" font-size="16" font-weight="700" fill="#166534" text-anchor="middle">في الوسط</text>
  <path d="M50 162V174H430V162" fill="none" stroke="#b91c1c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="15" y="186" width="450" height="44" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <text x="400" y="215" font-size="20" font-weight="700" fill="#15803d" text-anchor="middle">الوسيط</text>
  <text x="180" y="216" font-size="22" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">(76 + 86) ÷ 2 = 81</text>
  <rect x="15" y="238" width="450" height="44" rx="10" fill="#ffffff" stroke="#a16207" stroke-width="2.5"/>
  <text x="400" y="267" font-size="20" font-weight="700" fill="#a16207" text-anchor="middle">المنوال</text>
  <text x="180" y="268" font-size="22" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">52 ، 86</text>
  <rect x="15" y="290" width="450" height="44" rx="10" fill="#ffffff" stroke="#b91c1c" stroke-width="2.5"/>
  <text x="400" y="319" font-size="20" font-weight="700" fill="#b91c1c" text-anchor="middle">المدى</text>
  <text x="180" y="320" font-size="22" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">104 − 52 = 52</text>
  <text x="240" y="357" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_number_patterns',
    lessonId: 502011,
    chapterId: 50201,
    title: 'المليار: عشر مرات مئة مليون',
    category: 'الأعداد الكبيرة',
    formula: '1000 مليون = مليار واحد',
    summary: 'بحيرة سد الموصل: 900 مليون متر مكعب، زاد فيها 100 مليون، فأصبحت 1000 مليون، أي ملياراً واحداً.',
    keyPoints: [
      'كل مربع في اللوحة يمثل 100 مليون.',
      'تسعة مربعات = 900 مليون.',
      'المربع العاشر يكمل الـ 1000 مليون، وهي المليار.',
      'المليار بالأرقام: 1 وعلى يمينه 9 أصفار.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 330" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="330" rx="12" fill="#eff6ff"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#1d4ed8"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">عشر مرات مئة مليون = مليار</text>
  <rect x="388" y="66" width="82" height="66" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="429" y="97" font-size="23" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="429" y="120" font-size="16" font-weight="700" fill="#1e3a8a" text-anchor="middle">مليون</text>
  <rect x="296" y="66" width="82" height="66" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="337" y="97" font-size="23" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="337" y="120" font-size="16" font-weight="700" fill="#1e3a8a" text-anchor="middle">مليون</text>
  <rect x="204" y="66" width="82" height="66" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="245" y="97" font-size="23" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="245" y="120" font-size="16" font-weight="700" fill="#1e3a8a" text-anchor="middle">مليون</text>
  <rect x="112" y="66" width="82" height="66" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="153" y="97" font-size="23" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="153" y="120" font-size="16" font-weight="700" fill="#1e3a8a" text-anchor="middle">مليون</text>
  <rect x="20" y="66" width="82" height="66" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="61" y="97" font-size="23" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="61" y="120" font-size="16" font-weight="700" fill="#1e3a8a" text-anchor="middle">مليون</text>
  <rect x="388" y="142" width="82" height="66" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="429" y="173" font-size="23" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="429" y="196" font-size="16" font-weight="700" fill="#1e3a8a" text-anchor="middle">مليون</text>
  <rect x="296" y="142" width="82" height="66" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="337" y="173" font-size="23" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="337" y="196" font-size="16" font-weight="700" fill="#1e3a8a" text-anchor="middle">مليون</text>
  <rect x="204" y="142" width="82" height="66" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="245" y="173" font-size="23" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="245" y="196" font-size="16" font-weight="700" fill="#1e3a8a" text-anchor="middle">مليون</text>
  <rect x="112" y="142" width="82" height="66" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="153" y="173" font-size="23" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="153" y="196" font-size="16" font-weight="700" fill="#1e3a8a" text-anchor="middle">مليون</text>
  <rect x="20" y="142" width="82" height="66" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/>
  <text x="61" y="173" font-size="23" font-weight="700" fill="#14532d" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="61" y="196" font-size="16" font-weight="700" fill="#14532d" text-anchor="middle">مليون</text>
  <text x="330" y="242" font-size="17" font-weight="700" fill="#1e3a8a" text-anchor="middle">الأزرق: 900 مليون</text>
  <text x="118" y="242" font-size="17" font-weight="700" fill="#166534" text-anchor="middle">الزيادة: 100 مليون</text>
  <rect x="40" y="254" width="400" height="52" rx="10" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="390" y="287" font-size="19" font-weight="700" fill="#1e3a8a" text-anchor="middle">مليار</text>
  <text x="200" y="288" font-size="25" font-weight="700" fill="#0f172a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">1 000 000 000</text>
  <text x="240" y="321" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_div_patterns',
    lessonId: 502043,
    chapterId: 50204,
    title: 'أحذف الأصفار نفسها ثم أقسم',
    category: 'قسمة الأعداد',
    formula: '1000 ÷ 20 = 100 ÷ 2 = 50',
    summary: 'نحذف عدد الأصفار نفسه من يمين المقسوم ومن يمين المقسوم عليه، فيبقى ناتج القسمة كما هو.',
    keyPoints: [
      '1000 ÷ 20: أحذف صفراً من كل عدد فتصبح 100 ÷ 2 = 50.',
      '3000 ÷ 1000: أحذف 3 أصفار من كل عدد فتصبح 3 ÷ 1 = 3.',
      'للتحقق أضرب: 50 × 20 = 1000.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 330" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="330" rx="12" fill="#fffbeb"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#b45309"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أحذف العدد نفسه من الأصفار</text>
  <rect x="14" y="64" width="452" height="108" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="2.5"/>
  <text x="240" y="88" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">صفر واحد من كل عدد</text>
  <text x="82" y="127" font-size="30" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="117" y="127" font-size="30" font-weight="700" fill="#94a3b8" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0</text>
  <path d="M109 130L126 106" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="150" y="127" font-size="30" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">÷</text>
  <text x="180" y="127" font-size="30" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">2</text>
  <text x="198" y="127" font-size="30" font-weight="700" fill="#94a3b8" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0</text>
  <path d="M190 130L207 106" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M222 117L245 117" fill="none" stroke="#b45309" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(254 117) rotate(0)" fill="#b45309"/>
  <text x="362" y="127" font-size="27" font-weight="700" fill="#92400e" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100 ÷ 2 = 50</text>
  <text x="240" y="158" font-size="17" font-weight="700" fill="#166534" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">50 × 20 = 1000</text>
  <rect x="14" y="184" width="452" height="118" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="2.5"/>
  <text x="240" y="208" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">ثلاثة أصفار من كل عدد</text>
  <text x="44" y="249" font-size="30" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">3</text>
  <text x="62" y="249" font-size="30" font-weight="700" fill="#94a3b8" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0</text>
  <path d="M54 252L71 228" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="80" y="249" font-size="30" font-weight="700" fill="#94a3b8" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0</text>
  <path d="M72 252L89 228" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="98" y="249" font-size="30" font-weight="700" fill="#94a3b8" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0</text>
  <path d="M90 252L107 228" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="127" y="249" font-size="30" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">÷</text>
  <text x="156" y="249" font-size="30" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">1</text>
  <text x="174" y="249" font-size="30" font-weight="700" fill="#94a3b8" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0</text>
  <path d="M166 252L183 228" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="192" y="249" font-size="30" font-weight="700" fill="#94a3b8" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0</text>
  <path d="M184 252L201 228" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="210" y="249" font-size="30" font-weight="700" fill="#94a3b8" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0</text>
  <path d="M202 252L219 228" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M228 239L251 239" fill="none" stroke="#b45309" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(260 239) rotate(0)" fill="#b45309"/>
  <text x="362" y="249" font-size="27" font-weight="700" fill="#92400e" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">3 ÷ 1 = 3</text>
  <text x="240" y="286" font-size="17" font-weight="700" fill="#166534" text-anchor="middle">3000 متر = 3 كيلومترات</text>
  <text x="240" y="321" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_protractor_angles',
    lessonId: 502091,
    chapterId: 50209,
    title: 'قراءة الزوايا على المنقلة',
    category: 'القياس',
    formula: 'حادة أقل من 90° ، قائمة 90° ، منفرجة بين 90° و180°',
    summary: 'نضع مركز المنقلة على رأس الزاوية، ونطابق الضلع الأول مع الصفر، ثم نقرأ العدد الذي يمر به الضلع الآخر.',
    keyPoints: [
      '45° زاوية حادة لأنها أقل من 90°.',
      '90° زاوية قائمة.',
      '140° زاوية منفرجة لأنها أكبر من 90° وأقل من 180°.',
      'نبدأ العد دائماً من الصفر الذي ينطبق عليه الضلع الأول.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 372" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="372" rx="12" fill="#f0f9ff"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#0369a1"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أبدأ من الصفر وأقرأ العدد</text>
  <path d="M68 262A172 172 0 0 1 412 262Z" fill="#ffffff" stroke="#475569" stroke-width="2.5"/>
  <path d="M412 262L400 262M411.3 247L405.4 247.5M409.4 232.1L397.6 234.2M406.1 217.5L400.3 219M401.6 203.2L390.4 207.3M395.9 189.3L390.4 191.8M389 176L378.6 182M380.9 163.3L376 166.8M371.8 151.4L362.6 159.2M361.6 140.4L357.4 144.6M350.6 130.2L342.8 139.4M338.7 121.1L335.2 126M326 113L320 123.4M312.7 106.1L310.2 111.6M298.8 100.4L294.7 111.6M284.5 95.9L283 101.7M269.9 92.6L267.8 104.4M255 90.7L254.5 96.6M240 90L240 102M225 90.7L225.5 96.6M210.1 92.6L212.2 104.4M195.5 95.9L197 101.7M181.2 100.4L185.3 111.6M167.3 106.1L169.8 111.6M154 113L160 123.4M141.3 121.1L144.8 126M129.4 130.2L137.2 139.4M118.4 140.4L122.6 144.6M108.2 151.4L117.4 159.2M99.1 163.3L104 166.8M91 176L101.4 182M84.1 189.3L89.6 191.8M78.4 203.2L89.6 207.3M73.9 217.5L79.7 219M70.6 232.1L82.4 234.2M68.7 247L74.6 247.5M68 262L80 262" fill="none" stroke="#475569" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="383" y="258" font-size="15" font-weight="600" fill="#475569" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0</text>
  <text x="376.3" y="218.4" font-size="15" font-weight="600" fill="#475569" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">20</text>
  <text x="351.1" y="174.8" font-size="15" font-weight="600" fill="#475569" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">40</text>
  <text x="312.5" y="142.4" font-size="15" font-weight="600" fill="#475569" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">60</text>
  <text x="265.2" y="125.2" font-size="15" font-weight="600" fill="#475569" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">80</text>
  <text x="214.8" y="125.2" font-size="15" font-weight="600" fill="#475569" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="167.5" y="142.4" font-size="15" font-weight="600" fill="#475569" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">120</text>
  <text x="103.7" y="218.4" font-size="15" font-weight="600" fill="#475569" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">160</text>
  <text x="97" y="258" font-size="15" font-weight="600" fill="#475569" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">180</text>
  <path d="M240 262L368 134" fill="none" stroke="#b45309" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(374.4 127.6) rotate(-45)" fill="#b45309"/>
  <path d="M240 262L240 81" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(240 72) rotate(-90)" fill="#15803d"/>
  <path d="M240 262L101.3 145.7" fill="none" stroke="#b91c1c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(94.5 139.9) rotate(-140)" fill="#b91c1c"/>
  <path d="M240 262L437 262" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(446 262) rotate(0)" fill="#1e293b"/>
  <path d="M276 262A36 36 0 0 0 265.5 236.5" fill="none" stroke="#b45309" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M294 262A54 54 0 0 0 240 208" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M312 262A72 72 0 0 0 184.8 215.7" fill="none" stroke="#b91c1c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="240" cy="262" r="6" fill="#1e293b"/>
  <text x="72" y="134" font-size="20" font-weight="700" fill="#b91c1c" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">140°</text>
  <text x="386" y="124" font-size="20" font-weight="700" fill="#b45309" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">45°</text>
  <text x="274" y="82" font-size="20" font-weight="700" fill="#15803d" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">90°</text>
  <rect x="327" y="280" width="144" height="66" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="2.5"/>
  <text x="399" y="307" font-size="19" font-weight="700" fill="#b45309" text-anchor="middle">حادة</text>
  <text x="399" y="334" font-size="19" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">45°</text>
  <rect x="168" y="280" width="144" height="66" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <text x="240" y="307" font-size="19" font-weight="700" fill="#15803d" text-anchor="middle">قائمة</text>
  <text x="240" y="334" font-size="19" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">90°</text>
  <rect x="9" y="280" width="144" height="66" rx="10" fill="#ffffff" stroke="#b91c1c" stroke-width="2.5"/>
  <text x="81" y="307" font-size="19" font-weight="700" fill="#b91c1c" text-anchor="middle">منفرجة</text>
  <text x="81" y="334" font-size="19" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">140°</text>
  <text x="240" y="363" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_estimate_line',
    lessonId: 502022,
    chapterId: 50202,
    title: 'تقدير المجموع على مستقيم الأعداد',
    category: 'جمع الأعداد الكبيرة وطرحها',
    formula: 'أقرّب كل عدد، ثم أجمع العددين المقرّبين',
    summary: 'نعيّن كل عدد بين مليونين متتاليين وننتقل إلى الأقرب، ثم نجمع: 8000000 + 9000000 = 17000000.',
    keyPoints: [
      'العدد 8430120 أقرب إلى 8000000.',
      'العدد 8790340 أقرب إلى 9000000.',
      'التقدير: 8000000 + 9000000 = 17000000 برميل.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 348" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="348" rx="12" fill="#f0fdfa"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#0f766e"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أقرّب كل عدد ثم أجمع</text>
  <path d="M36 130H444" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(452 130) rotate(0)" fill="#334155"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(28 130) rotate(180)" fill="#334155"/>
  <path d="M60 119V141" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M240 123V137" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M420 119V141" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="66" y="162" font-size="18" font-weight="700" fill="#1d4ed8" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">8 000 000</text>
  <text x="414" y="162" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">9 000 000</text>
  <circle cx="214.8" cy="130" r="7" fill="#1d4ed8"/>
  <text x="214.8" y="96" font-size="19" font-weight="700" fill="#1d4ed8" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">8 430 120</text>
  <path d="M214.8 118Q137.4 92 67 114" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 6"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(60 119) rotate(132)" fill="#1d4ed8"/>
  <path d="M36 232H444" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(452 232) rotate(0)" fill="#334155"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(28 232) rotate(180)" fill="#334155"/>
  <path d="M60 221V243" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M240 225V239" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M420 221V243" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="66" y="264" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">8 000 000</text>
  <text x="414" y="264" font-size="18" font-weight="700" fill="#b45309" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">9 000 000</text>
  <circle cx="344.5" cy="232" r="7" fill="#b45309"/>
  <text x="344.5" y="198" font-size="19" font-weight="700" fill="#b45309" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">8 790 340</text>
  <path d="M344.5 220Q382.3 194 413 216" fill="none" stroke="#b45309" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 6"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(420 221) rotate(48)" fill="#b45309"/>
  <rect x="30" y="278" width="420" height="46" rx="10" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
  <text x="240" y="309" font-size="21" font-weight="700" fill="#134e4a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">8 000 000 + 9 000 000 = 17 000 000</text>
  <text x="240" y="339" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_mult_area',
    lessonId: 502032,
    chapterId: 50203,
    title: 'ضرب 342 × 4 بنموذج المساحة',
    category: 'ضرب الأعداد',
    formula: '342 × 4 = (300 × 4) + (40 × 4) + (2 × 4)',
    summary: 'نقسم المستطيل بحسب المراتب، فنضرب كل مرتبة وحدها، ثم نجمع النواتج.',
    keyPoints: [
      '342 = 300 + 40 + 2.',
      '300 × 4 = 1200، 40 × 4 = 160، 2 × 4 = 8.',
      'المجموع: 1200 + 160 + 8 = 1368 شجرة.',
      'الرسم للتوضيح، وعروض الأجزاء ليست بمقياس دقيق.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="300" rx="12" fill="#ecfdf5"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#047857"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أضرب كل مرتبة وحدها</text>
  <text x="172" y="86" font-size="23" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">300</text>
  <text x="335" y="86" font-size="23" font-weight="700" fill="#9a3412" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">40</text>
  <text x="426" y="86" font-size="23" font-weight="700" fill="#6d28d9" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">2</text>
  <text x="40" y="152" font-size="26" font-weight="700" fill="#047857" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">4</text>
  <rect x="64" y="98" width="216" height="96" rx="0" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
  <rect x="280" y="98" width="110" height="96" rx="0" fill="#ffedd5" stroke="#c2410c" stroke-width="2.5"/>
  <rect x="390" y="98" width="72" height="96" rx="0" fill="#ede9fe" stroke="#6d28d9" stroke-width="2.5"/>
  <text x="172" y="134" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">300 × 4</text>
  <text x="172" y="168" font-size="26" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">1200</text>
  <text x="335" y="134" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">40 × 4</text>
  <text x="335" y="168" font-size="26" font-weight="700" fill="#9a3412" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">160</text>
  <text x="426" y="134" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">2 × 4</text>
  <text x="426" y="168" font-size="26" font-weight="700" fill="#6d28d9" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">8</text>
  <rect x="30" y="216" width="432" height="56" rx="10" fill="#ffffff" stroke="#047857" stroke-width="2.5"/>
  <text x="246" y="252" font-size="24" font-weight="700" fill="#064e3b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">1200 + 160 + 8 = 1368</text>
  <text x="240" y="291" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_thousand_cube',
    lessonId: 502051,
    chapterId: 50205,
    title: 'من المكعب الكامل إلى جزء من ألف',
    category: 'الكسور العشرية',
    formula: '1 ← 0.1 ← 0.01 ← 0.001 (نقسم على 10 في كل مرة)',
    summary: 'نقسم المكعب الكامل إلى 10 شرائح، والشريحة إلى 10 أعمدة، والعمود إلى 10 مكعبات صغيرة.',
    keyPoints: [
      'الشريحة = 1/10 من المكعب = 0.1.',
      'العمود = 1/100 من المكعب = 0.01.',
      'المكعب الصغير = 1/1000 من المكعب = 0.001.',
      'عمود واحد و5 مكعبات صغيرة = 0.015.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 494" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="494" rx="12" fill="#f5f3ff"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#6d28d9"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">كل مرة نقسم على 10</text>
  <rect x="242" y="64" width="226" height="192" rx="10" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.5"/>
  <path d="M262 206v-84h84v84Z" fill="#bfdbfe"/>
  <path d="M262 122l42 -42h84l-42 42Z" fill="#dbeafe"/>
  <path d="M346 122l42 -42v84l-42 42Z" fill="#93c5fd"/>
  <path d="M262 206L262 122M262 122L304 80M270.4 206L270.4 122M270.4 122L312.4 80M278.8 206L278.8 122M278.8 122L320.8 80M287.2 206L287.2 122M287.2 122L329.2 80M295.6 206L295.6 122M295.6 122L337.6 80M304 206L304 122M304 122L346 80M312.4 206L312.4 122M312.4 122L354.4 80M320.8 206L320.8 122M320.8 122L362.8 80M329.2 206L329.2 122M329.2 122L371.2 80M337.6 206L337.6 122M337.6 122L379.6 80M346 206L346 122M346 122L388 80M262 206L346 206M346 206L388 164M262 197.6L346 197.6M346 197.6L388 155.6M262 189.2L346 189.2M346 189.2L388 147.2M262 180.8L346 180.8M346 180.8L388 138.8M262 172.4L346 172.4M346 172.4L388 130.4M262 164L346 164M346 164L388 122M262 155.6L346 155.6M346 155.6L388 113.6M262 147.2L346 147.2M346 147.2L388 105.2M262 138.8L346 138.8M346 138.8L388 96.8M262 130.4L346 130.4M346 130.4L388 88.4M262 122L346 122M346 122L388 80M266.2 117.8L350.2 117.8M350.2 201.8L350.2 117.8M270.4 113.6L354.4 113.6M354.4 197.6L354.4 113.6M274.6 109.4L358.6 109.4M358.6 193.4L358.6 109.4M278.8 105.2L362.8 105.2M362.8 189.2L362.8 105.2M283 101L367 101M367 185L367 101M287.2 96.8L371.2 96.8M371.2 180.8L371.2 96.8M291.4 92.6L375.4 92.6M375.4 176.6L375.4 92.6M295.6 88.4L379.6 88.4M379.6 172.4L379.6 88.4M299.8 84.2L383.8 84.2M383.8 168.2L383.8 84.2M304 80L388 80M388 164L388 80" fill="none" stroke="#1d4ed8" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="425" y="104" font-size="18" font-weight="700" fill="#1e3a8a" text-anchor="middle">المكعب</text>
  <text x="425" y="150" font-size="32" font-weight="700" fill="#1e3a8a" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">1</text>
  <text x="355" y="240" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">المكعب الكامل</text>
  <rect x="12" y="64" width="226" height="192" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <path d="M28 206v-84h84v84Z" fill="#bbf7d0"/>
  <path d="M28 122l4.2 -4.2h84l-4.2 4.2Z" fill="#dcfce7"/>
  <path d="M112 122l4.2 -4.2v84l-4.2 4.2Z" fill="#86efac"/>
  <path d="M28 206L28 122M28 122L32.2 117.8M36.4 206L36.4 122M36.4 122L40.6 117.8M44.8 206L44.8 122M44.8 122L49 117.8M53.2 206L53.2 122M53.2 122L57.4 117.8M61.6 206L61.6 122M61.6 122L65.8 117.8M70 206L70 122M70 122L74.2 117.8M78.4 206L78.4 122M78.4 122L82.6 117.8M86.8 206L86.8 122M86.8 122L91 117.8M95.2 206L95.2 122M95.2 122L99.4 117.8M103.6 206L103.6 122M103.6 122L107.8 117.8M112 206L112 122M112 122L116.2 117.8M28 206L112 206M112 206L116.2 201.8M28 197.6L112 197.6M112 197.6L116.2 193.4M28 189.2L112 189.2M112 189.2L116.2 185M28 180.8L112 180.8M112 180.8L116.2 176.6M28 172.4L112 172.4M112 172.4L116.2 168.2M28 164L112 164M112 164L116.2 159.8M28 155.6L112 155.6M112 155.6L116.2 151.4M28 147.2L112 147.2M112 147.2L116.2 143M28 138.8L112 138.8M112 138.8L116.2 134.6M28 130.4L112 130.4M112 130.4L116.2 126.2M28 122L112 122M112 122L116.2 117.8M32.2 117.8L116.2 117.8M116.2 201.8L116.2 117.8" fill="none" stroke="#15803d" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="186" y="104" font-size="18" font-weight="700" fill="#166534" text-anchor="middle">شريحة</text>
  <text x="186" y="136" font-size="25" font-weight="700" fill="#166534" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0.1</text>
  <text x="186" y="168.4" font-size="20" font-weight="700" fill="#166534" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">1</text>
  <path d="M171 174H201" fill="none" stroke="#166534" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="186" y="193" font-size="20" font-weight="700" fill="#166534" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">10</text>
  <text x="110" y="240" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">10 شرائح = المكعب</text>
  <rect x="242" y="270" width="226" height="192" rx="10" fill="#ffffff" stroke="#c2410c" stroke-width="2.5"/>
  <path d="M278 412v-84h8.4v84Z" fill="#fed7aa"/>
  <path d="M278 328l4.2 -4.2h8.4l-4.2 4.2Z" fill="#ffedd5"/>
  <path d="M286.4 328l4.2 -4.2v84l-4.2 4.2Z" fill="#fdba74"/>
  <path d="M278 412L278 328M278 328L282.2 323.8M286.4 412L286.4 328M286.4 328L290.6 323.8M278 412L286.4 412M286.4 412L290.6 407.8M278 403.6L286.4 403.6M286.4 403.6L290.6 399.4M278 395.2L286.4 395.2M286.4 395.2L290.6 391M278 386.8L286.4 386.8M286.4 386.8L290.6 382.6M278 378.4L286.4 378.4M286.4 378.4L290.6 374.2M278 370L286.4 370M286.4 370L290.6 365.8M278 361.6L286.4 361.6M286.4 361.6L290.6 357.4M278 353.2L286.4 353.2M286.4 353.2L290.6 349M278 344.8L286.4 344.8M286.4 344.8L290.6 340.6M278 336.4L286.4 336.4M286.4 336.4L290.6 332.2M278 328L286.4 328M286.4 328L290.6 323.8M282.2 323.8L290.6 323.8M290.6 407.8L290.6 323.8" fill="none" stroke="#c2410c" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="400" y="310" font-size="18" font-weight="700" fill="#9a3412" text-anchor="middle">عمود</text>
  <text x="400" y="342" font-size="25" font-weight="700" fill="#9a3412" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0.01</text>
  <text x="400" y="374.4" font-size="20" font-weight="700" fill="#9a3412" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">1</text>
  <path d="M385 380H415" fill="none" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="400" y="399" font-size="20" font-weight="700" fill="#9a3412" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">100</text>
  <text x="355" y="446" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">10 أعمدة = شريحة</text>
  <rect x="12" y="270" width="226" height="192" rx="10" fill="#ffffff" stroke="#6d28d9" stroke-width="2.5"/>
  <path d="M58 392v-14h14v14Z" fill="#ddd6fe"/>
  <path d="M58 378l7 -7h14l-7 7Z" fill="#ede9fe"/>
  <path d="M72 378l7 -7v14l-7 7Z" fill="#c4b5fd"/>
  <path d="M58 392L58 378M58 378L65 371M72 392L72 378M72 378L79 371M58 392L72 392M72 392L79 385M58 378L72 378M72 378L79 371M65 371L79 371M79 385L79 371" fill="none" stroke="#6d28d9" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="170" y="310" font-size="18" font-weight="700" fill="#6d28d9" text-anchor="middle">مكعب صغير</text>
  <text x="170" y="342" font-size="25" font-weight="700" fill="#6d28d9" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">0.001</text>
  <text x="170" y="374.4" font-size="20" font-weight="700" fill="#6d28d9" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">1</text>
  <path d="M155 380H185" fill="none" stroke="#6d28d9" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="170" y="399" font-size="20" font-weight="700" fill="#6d28d9" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">1000</text>
  <text x="125" y="446" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">10 مكعبات = عمود</text>
  <text x="240" y="485" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_lcm_jumps',
    lessonId: 502075,
    chapterId: 50207,
    title: 'المضاعف المشترك الأصغر للأعداد 3 و4 و8',
    category: 'القواسم والمضاعفات',
    formula: 'م.م.أ (3 ، 4 ، 8) = 24',
    summary: 'نقفز على المستقيم 3 ثم 4 ثم 8. أول عدد تلتقي عنده القفزات الثلاث هو المضاعف المشترك الأصغر.',
    keyPoints: [
      'مضاعفات 3: 3، 6، 9، 12، 15، 18، 21، 24.',
      'مضاعفات 4: 4، 8، 12، 16، 20، 24.',
      'مضاعفات 8: 8، 16، 24.',
      'أول عدد مشترك بينها هو 24.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 368" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="368" rx="12" fill="#fdf4ff"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#a21caf"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أين تلتقي القفزات أول مرة؟</text>
  <text x="408" y="76" font-size="17" font-weight="700" fill="#9a3412" text-anchor="middle">قفزات من 3</text>
  <path d="M30 112H452.79999999999995" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M30 107V117" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M30 106Q55.8 82 81.6 106" fill="none" stroke="#c2410c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M81.6 107V117" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M81.6 106Q107.4 82 133.2 106" fill="none" stroke="#c2410c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="81.6" y="136" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">3</text>
  <path d="M133.2 107V117" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M133.2 106Q159 82 184.8 106" fill="none" stroke="#c2410c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="133.2" y="136" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">6</text>
  <path d="M184.8 107V117" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M184.8 106Q210.6 82 236.4 106" fill="none" stroke="#c2410c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="184.8" y="136" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">9</text>
  <path d="M236.4 107V117" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M236.4 106Q262.2 82 288 106" fill="none" stroke="#c2410c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="236.4" y="136" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">12</text>
  <path d="M288 107V117" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M288 106Q313.8 82 339.6 106" fill="none" stroke="#c2410c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="288" y="136" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">15</text>
  <path d="M339.6 107V117" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M339.6 106Q365.4 82 391.2 106" fill="none" stroke="#c2410c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="339.6" y="136" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">18</text>
  <path d="M391.2 107V117" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M391.2 106Q417 82 442.8 106" fill="none" stroke="#c2410c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="391.2" y="136" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">21</text>
  <path d="M442.8 107V117" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="425.8" y="119" width="34" height="24" rx="6" fill="#c2410c"/>
  <text x="442.8" y="137" font-size="18" font-weight="700" fill="#ffffff" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">24</text>
  <text x="408" y="164" font-size="17" font-weight="700" fill="#1e3a8a" text-anchor="middle">قفزات من 4</text>
  <path d="M30 204H452.79999999999995" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M30 199V209" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M30 198Q64.4 170 98.8 198" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M98.8 199V209" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M98.8 198Q133.2 170 167.6 198" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="98.8" y="228" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">4</text>
  <path d="M167.6 199V209" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M167.6 198Q202 170 236.4 198" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="167.6" y="228" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">8</text>
  <path d="M236.4 199V209" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M236.4 198Q270.8 170 305.2 198" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="236.4" y="228" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">12</text>
  <path d="M305.2 199V209" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M305.2 198Q339.6 170 374 198" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="305.2" y="228" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">16</text>
  <path d="M374 199V209" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M374 198Q408.4 170 442.8 198" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="374" y="228" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">20</text>
  <path d="M442.8 199V209" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="425.8" y="211" width="34" height="24" rx="6" fill="#1d4ed8"/>
  <text x="442.8" y="229" font-size="18" font-weight="700" fill="#ffffff" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">24</text>
  <text x="408" y="252" font-size="17" font-weight="700" fill="#166534" text-anchor="middle">قفزات من 8</text>
  <path d="M30 302H452.79999999999995" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M30 297V307" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M30 296Q98.8 252 167.6 296" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M167.6 297V307" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M167.6 296Q236.4 252 305.2 296" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="167.6" y="326" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">8</text>
  <path d="M305.2 297V307" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M305.2 296Q374 252 442.8 296" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="305.2" y="326" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">16</text>
  <path d="M442.8 297V307" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="425.8" y="309" width="34" height="24" rx="6" fill="#15803d"/>
  <text x="442.8" y="327" font-size="18" font-weight="700" fill="#ffffff" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">24</text>
  <text x="240" y="359" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_perp_steps',
    lessonId: 502083,
    chapterId: 50208,
    title: 'إنشاء عمود من نقطة على مستقيم',
    category: 'الهندسة',
    formula: 'المستقيم ج د ⊥ المستقيم أ ب',
    summary: 'ثلاث خطوات بالمثلث القائم الزاوية: نضعه على المستقيم، ثم نحركه حتى يصل ضلعه القائم إلى النقطة، ثم نرسم.',
    keyPoints: [
      'الخطوة 1: ينطبق أحد ضلعي القائمة على المستقيم أ ب.',
      'الخطوة 2: أحرك المثلث على المستقيم حتى تقع النقطة ج على الضلع الآخر.',
      'الخطوة 3: أرسم من د إلى ج، فيكون عمودياً على أ ب.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 330" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="330" rx="12" fill="#f0fdfa"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#0f766e"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أنشئ عموداً من النقطة ج</text>
  <rect x="327" y="64" width="144" height="242" rx="10" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
  <circle cx="449" cy="86" r="14" fill="#0f766e"/>
  <text x="449" y="92" font-size="18" font-weight="700" fill="#ffffff" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">1</text>
  <path d="M344 216L454 216" fill="none" stroke="#be123c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(463 216) rotate(0)" fill="#be123c"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(335 216) rotate(180)" fill="#be123c"/>
  <text x="449" y="238" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">أ</text>
  <text x="349" y="238" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">ب</text>
  <rect x="168" y="64" width="144" height="242" rx="10" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
  <circle cx="290" cy="86" r="14" fill="#0f766e"/>
  <text x="290" y="92" font-size="18" font-weight="700" fill="#ffffff" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">2</text>
  <path d="M185 216L295 216" fill="none" stroke="#be123c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(304 216) rotate(0)" fill="#be123c"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(176 216) rotate(180)" fill="#be123c"/>
  <text x="290" y="238" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">أ</text>
  <text x="190" y="238" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">ب</text>
  <rect x="9" y="64" width="144" height="242" rx="10" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
  <circle cx="131" cy="86" r="14" fill="#0f766e"/>
  <text x="131" y="92" font-size="18" font-weight="700" fill="#ffffff" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">3</text>
  <path d="M26 216L136 216" fill="none" stroke="#be123c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(145 216) rotate(0)" fill="#be123c"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(17 216) rotate(180)" fill="#be123c"/>
  <text x="131" y="238" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">أ</text>
  <text x="31" y="238" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">ب</text>
  <path d="M357 214.5h48L357 134.5Z" fill="#99f6e4" fill-opacity=".8" stroke="#0f766e" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M369 214.5L369 202.5L357 202.5" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="407" cy="140" r="4.5" fill="#1e293b"/>
  <text x="424" y="146" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">ج</text>
  <path d="M248 214.5h48L248 134.5Z" fill="#99f6e4" fill-opacity=".8" stroke="#0f766e" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M260 214.5L260 202.5L248 202.5" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="248" cy="140" r="4.5" fill="#1e293b"/>
  <text x="268" y="146" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">ج</text>
  <path d="M196 176L217 176" fill="none" stroke="#b45309" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(226 176) rotate(0)" fill="#b45309"/>
  <circle cx="248" cy="216" r="4" fill="#1e293b"/>
  <text x="248" y="238" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">د</text>
  <path d="M89 216L89 109" fill="none" stroke="#1d4ed8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(89 100) rotate(-90)" fill="#1d4ed8"/>
  <circle cx="89" cy="140" r="4.5" fill="#1e293b"/>
  <text x="105" y="146" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">ج</text>
  <circle cx="89" cy="216" r="4.5" fill="#1e293b"/>
  <text x="89" y="238" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">د</text>
  <path d="M74 216L74 201L89 201" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="399" y="268" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">أضع المثلث</text>
  <text x="399" y="290" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">على المستقيم</text>
  <text x="240" y="268" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">أحرّكه حتى</text>
  <text x="240" y="290" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">يصل إلى ج</text>
  <text x="81" y="268" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">أرسم من د</text>
  <text x="81" y="290" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">إلى ج</text>
  <text x="240" y="321" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_bisect_steps',
    lessonId: 502083,
    chapterId: 50208,
    title: 'تنصيف قطعة مستقيمة بالفرجار',
    category: 'الهندسة',
    formula: 'أ هـ = هـ ب = 4 سم',
    summary: 'نرسم قوسين متساويين من طرفي القطعة، ثم نصل بين نقطتي تقاطعهما، فيمر الخط بمنتصف القطعة.',
    keyPoints: [
      'الخطوة 1: أفتح الفرجار أكثر من نصف القطعة، وأرسم قوساً مركزه أ.',
      'الخطوة 2: أحافظ على الفتحة نفسها، وأرسم قوساً مركزه ب، فيتقاطع القوسان في ج ود.',
      'الخطوة 3: أصل ج ود، فيقطع أ ب في منتصفها هـ.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 330" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="330" rx="12" fill="#eff6ff"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#1d4ed8"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أنصّف القطعة أ ب وطولها 8 سم</text>
  <rect x="327" y="64" width="144" height="242" rx="10" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.5"/>
  <circle cx="451" cy="84" r="13" fill="#1d4ed8"/>
  <text x="451" y="90" font-size="17" font-weight="700" fill="#ffffff" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">1</text>
  <path d="M343 164H455" fill="none" stroke="#be123c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="455" cy="164" r="4.5" fill="#1e293b"/>
  <circle cx="343" cy="164" r="4.5" fill="#1e293b"/>
  <text x="458" y="189" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">أ</text>
  <text x="340" y="189" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">ب</text>
  <path d="M413.9 107.4A70 70 0 0 0 413.9 220.6" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="168" y="64" width="144" height="242" rx="10" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.5"/>
  <circle cx="292" cy="84" r="13" fill="#1d4ed8"/>
  <text x="292" y="90" font-size="17" font-weight="700" fill="#ffffff" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">2</text>
  <path d="M184 164H296" fill="none" stroke="#be123c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="296" cy="164" r="4.5" fill="#1e293b"/>
  <circle cx="184" cy="164" r="4.5" fill="#1e293b"/>
  <text x="299" y="189" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">أ</text>
  <text x="181" y="189" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">ب</text>
  <path d="M254.9 107.4A70 70 0 0 0 254.9 220.6" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M225.1 220.6A70 70 0 0 0 225.1 107.4" fill="none" stroke="#c2410c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="240" cy="122" r="4.5" fill="#1e293b"/>
  <circle cx="240" cy="206" r="4.5" fill="#1e293b"/>
  <text x="240" y="108" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">ج</text>
  <text x="240" y="232" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">د</text>
  <rect x="9" y="64" width="144" height="242" rx="10" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.5"/>
  <circle cx="133" cy="84" r="13" fill="#1d4ed8"/>
  <text x="133" y="90" font-size="17" font-weight="700" fill="#ffffff" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">3</text>
  <path d="M25 164H137" fill="none" stroke="#be123c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="137" cy="164" r="4.5" fill="#1e293b"/>
  <circle cx="25" cy="164" r="4.5" fill="#1e293b"/>
  <text x="140" y="189" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">أ</text>
  <text x="22" y="189" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">ب</text>
  <path d="M95.9 107.4A70 70 0 0 0 95.9 220.6" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M66.1 220.6A70 70 0 0 0 66.1 107.4" fill="none" stroke="#c2410c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="81" cy="122" r="4.5" fill="#1e293b"/>
  <circle cx="81" cy="206" r="4.5" fill="#1e293b"/>
  <text x="81" y="108" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">ج</text>
  <text x="81" y="232" font-size="18" font-weight="700" fill="#1e293b" text-anchor="middle">د</text>
  <path d="M81 122V206" fill="none" stroke="#15803d" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="81" cy="164" r="4.5" fill="#1e293b"/>
  <text x="67" y="154" font-size="17" font-weight="700" fill="#1e293b" text-anchor="middle">هـ</text>
  <text x="113" y="154" font-size="16" font-weight="700" fill="#166534" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">4</text>
  <text x="45" y="186" font-size="16" font-weight="700" fill="#166534" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">4</text>
  <text x="399" y="268" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">قوس مركزه أ</text>
  <text x="399" y="290" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">أكبر من النصف</text>
  <text x="240" y="268" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">قوس مركزه ب</text>
  <text x="240" y="290" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">بالفتحة نفسها</text>
  <text x="81" y="268" font-size="16" font-weight="600" fill="#1e293b" text-anchor="middle">أصل ج مع د</text>
  <text x="81" y="290" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">هـ هي المنتصف</text>
  <text x="240" y="321" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_mass_ladder',
    lessonId: 502094,
    chapterId: 50209,
    title: 'سلّم وحدات الكتلة',
    category: 'القياس',
    formula: '1 طن = 1000 كغم ، 1 كغم = 1000 غم',
    summary: 'عندما ننزل إلى الوحدة الأصغر نضرب في 1000، وعندما نصعد إلى الوحدة الأكبر نقسم على 1000.',
    keyPoints: [
      'من الكيلوغرام إلى الغرام: 600 × 1000 = 600000 غم.',
      'من الكيلوغرام إلى الطن: 10000000 ÷ 1000 = 10000 طن.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 372" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="372" rx="12" fill="#f8fafc"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#334155"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أنزل فأضرب، وأصعد فأقسم</text>
  <rect x="130" y="64" width="220" height="62" rx="10" fill="#ffffff" stroke="#b91c1c" stroke-width="2.5"/>
  <text x="240" y="92" font-size="20" font-weight="700" fill="#b91c1c" text-anchor="middle">طن</text>
  <text x="240" y="115" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">للكتل الكبيرة جداً</text>
  <rect x="130" y="168" width="220" height="62" rx="10" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="240" y="196" font-size="20" font-weight="700" fill="#1d4ed8" text-anchor="middle">كيلوغرام (كغم)</text>
  <text x="240" y="219" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">للكتل المتوسطة والكبيرة</text>
  <rect x="130" y="272" width="220" height="62" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <text x="240" y="300" font-size="20" font-weight="700" fill="#15803d" text-anchor="middle">غرام (غم)</text>
  <text x="240" y="323" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">للكتل الصغيرة</text>
  <path d="M364 98Q412 147 370 192" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-15.6 -8.4V8.4Z" transform="translate(362 199) rotate(136)" fill="#15803d"/>
  <text x="436" y="144" font-size="19" font-weight="700" fill="#166534" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">× 1000</text>
  <path d="M116 196Q68 147 110 102" fill="none" stroke="#b91c1c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-15.6 -8.4V8.4Z" transform="translate(118 95) rotate(-44)" fill="#b91c1c"/>
  <text x="46" y="144" font-size="19" font-weight="700" fill="#991b1b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">÷ 1000</text>
  <path d="M364 202Q412 251 370 296" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-15.6 -8.4V8.4Z" transform="translate(362 303) rotate(136)" fill="#15803d"/>
  <text x="436" y="248" font-size="19" font-weight="700" fill="#166534" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">× 1000</text>
  <path d="M116 300Q68 251 110 206" fill="none" stroke="#b91c1c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-15.6 -8.4V8.4Z" transform="translate(118 199) rotate(-44)" fill="#b91c1c"/>
  <text x="46" y="248" font-size="19" font-weight="700" fill="#991b1b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">÷ 1000</text>
  <text x="240" y="363" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
</svg>`
  },
  {
    id: 'diag_g5_math_time_chain',
    lessonId: 502095,
    chapterId: 50209,
    title: 'سلسلة وحدات الزمن',
    category: 'القياس',
    formula: '1 ساعة = 60 دقيقة ، 1 دقيقة = 60 ثانية',
    summary: 'كل وحدة كبيرة فيها عدد من الوحدة التي تليها. من الكبيرة إلى الصغيرة نضرب، ومن الصغيرة إلى الكبيرة نقسم.',
    keyPoints: [
      '3 ساعات: 3 × 60 = 180 دقيقة.',
      'يومان: 2 × 24 = 48 ساعة.',
      '420 ثانية: 420 ÷ 60 = 7 دقائق.',
      'السنة 12 شهراً.'
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 350" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="350" rx="12" fill="#fdf2f8"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#be185d"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">من الكبيرة إلى الصغيرة: أضرب</text>
  <rect x="360" y="96" width="105" height="56" rx="10" fill="#ffffff" stroke="#6d28d9" stroke-width="2.5"/>
  <text x="412" y="131" font-size="21" font-weight="700" fill="#6d28d9" text-anchor="middle">أسبوع</text>
  <path d="M380 92Q355 62 332 86" fill="none" stroke="#be185d" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(327 92) rotate(128)" fill="#be185d"/>
  <rect x="245" y="96" width="105" height="56" rx="10" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.5"/>
  <text x="297" y="131" font-size="21" font-weight="700" fill="#1d4ed8" text-anchor="middle">يوم</text>
  <path d="M265 92Q240 62 217 86" fill="none" stroke="#be185d" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(212 92) rotate(128)" fill="#be185d"/>
  <rect x="130" y="96" width="105" height="56" rx="10" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
  <text x="182" y="131" font-size="21" font-weight="700" fill="#0f766e" text-anchor="middle">ساعة</text>
  <path d="M150 92Q125 62 102 86" fill="none" stroke="#be185d" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(97 92) rotate(128)" fill="#be185d"/>
  <rect x="15" y="96" width="105" height="56" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="2.5"/>
  <text x="67" y="131" font-size="21" font-weight="700" fill="#b45309" text-anchor="middle">دقيقة</text>

  <text x="355" y="68" font-size="18" font-weight="700" fill="#9d174d" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">× 7</text>
  <text x="240" y="68" font-size="18" font-weight="700" fill="#9d174d" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">× 24</text>
  <text x="125" y="68" font-size="18" font-weight="700" fill="#9d174d" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">× 60</text>
  <rect x="15" y="196" width="105" height="56" rx="10" fill="#ffffff" stroke="#be123c" stroke-width="2.5"/>
  <text x="67" y="231" font-size="21" font-weight="700" fill="#be123c" text-anchor="middle">ثانية</text>
  <path d="M67 156L67 183" fill="none" stroke="#be185d" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M0 0L-13 -7V7Z" transform="translate(67 192) rotate(90)" fill="#be185d"/>
  <text x="103" y="181" font-size="18" font-weight="700" fill="#9d174d" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">× 60</text>
  <rect x="140" y="196" width="325" height="56" rx="10" fill="#ffffff" stroke="#be185d" stroke-width="2.5"/>
  <text x="260" y="231" font-size="21" font-weight="700" fill="#1e293b" text-anchor="middle" direction="ltr" style="direction:ltr;unicode-bidi:isolate">3 × 60 = 180</text>
  <text x="400" y="231" font-size="17" font-weight="700" fill="#1e293b" text-anchor="middle">3 ساعات</text>
  <text x="168" y="231" font-size="17" font-weight="700" fill="#1e293b" text-anchor="middle">دقيقة</text>
  <rect x="15" y="266" width="450" height="56" rx="10" fill="#ffffff" stroke="#475569" stroke-width="2.5"/>
  <text x="240" y="301" font-size="19" font-weight="700" fill="#1e293b" text-anchor="middle">السنة = 12 شهراً</text>
  <text x="240" y="341" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
