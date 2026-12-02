// Comprehensive Interactive Educational System - النظام التعليمي التفاعلي الشامل
// Arabic Language Interactive Vector Diagrams - المخططات النحوية والصرفية والإملائية المتجهية للغة العربية (الجزآن 1 و 2)
// إعداد وتطوير: إعداد المهندس أسامة خليل هاشم
// معتمد ومطابق لكتابي وزارة التربية العراقية الرسميين (الجزء الأول 136 ص • الجزء الثاني 136 ص)

window.ARABIC_DIAGRAMS = [
  // =====================================================================
  // الجزء الأول (currId: 4) — 8 مخططات نحوية وصرفية وإملائية
  // =====================================================================
  {
    id: 'diag_ar_irab_signs',
    currId: 4,
    lessonId: 4013,
    chapterId: 401,
    title: 'خريطة علامات الإعراب الأصلية والفرعية (الرفع والنصب والجر والجزم)',
    category: 'قواعد الجزء الأول',
    formula: 'الأصلية: الضمة (رفع) • الفتحة (نصب) • الكسرة (جر) • السكون (جزم)  |  الفرعية: الواو، الألف، الياء، الكسرة/الفتحة نيابة، ثبوت/حذف النون',
    summary: 'تُقسم علامات الإعراب في اللغة العربية إلى علامات أصلية (الحركات الأربع) وعلامات فرعية تنوب عنها في أبواب مخصوصة مثل المثنى، وجمع المذكر السالم، وجمع المؤنث السالم، والأسماء الخمسة، والأفعال الخمسة، والممنوع من الصرف.',
    keyPoints: [
      'الواو: علامة رفع فرعية للأسماء الخمسة وجمع المذكر السالم.',
      'الألف: علامة رفع فرعية للمثنى، وعلامة نصب فرعية للأسماء الخمسة.',
      'الياء: علامة نصب وجر للمثنى وجمع المذكر السالم، وعلامة جر للأسماء الخمسة.',
      'الكسرة بدل الفتحة في نصب جمع المؤنث السالم، والفتحة بدل الكسرة في جر الممنوع من الصرف.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#ecfdf5"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#059669"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">خريطة علامات الإعراب الأصلية والفرعية (الجزء الأول - الوحدة 1)</text>

  <g transform="translate(26, 66)">
    <!-- Primary -->
    <rect x="476" y="0" width="252" height="324" rx="10" fill="#ffffff" stroke="#10b981" stroke-width="1.8"/>
    <rect x="476" y="0" width="252" height="34" rx="10" fill="#047857"/>
    <text x="602" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">أولاً: العلامات الأصلية (4)</text>

    <rect x="492" y="48" width="220" height="58" rx="8" fill="#f0fdf4" stroke="#86efac"/>
    <text x="700" y="70" font-size="11.5" font-weight="bold" fill="#15803d" text-anchor="end">1. الضمة (ـُ) — للرفع</text>
    <text x="700" y="92" font-size="10" fill="#334155" text-anchor="end">المفرد، جمع التكسير، المؤنث السالم، المضارع</text>

    <rect x="492" y="116" width="220" height="58" rx="8" fill="#eff6ff" stroke="#93c5fd"/>
    <text x="700" y="138" font-size="11.5" font-weight="bold" fill="#1d4ed8" text-anchor="end">2. الفتحة (ـَ) — للنصب</text>
    <text x="700" y="160" font-size="10" fill="#334155" text-anchor="end">المفرد، جمع التكسير، المضارع المنصوب</text>

    <rect x="492" y="184" width="220" height="58" rx="8" fill="#fffbeb" stroke="#fde68a"/>
    <text x="700" y="206" font-size="11.5" font-weight="bold" fill="#b45309" text-anchor="end">3. الكسرة (ـِ) — للجر</text>
    <text x="700" y="228" font-size="10" fill="#334155" text-anchor="end">الأسماء: المفرد، التكسير، المؤنث السالم</text>

    <rect x="492" y="252" width="220" height="58" rx="8" fill="#faf5ff" stroke="#d8b4fe"/>
    <text x="700" y="274" font-size="11.5" font-weight="bold" fill="#7e22ce" text-anchor="end">4. السكون (ـْ) — للجزم</text>
    <text x="700" y="296" font-size="10" fill="#334155" text-anchor="end">الفعل المضارع صحيح الآخر المجزوم</text>

    <!-- Secondary -->
    <rect x="0" y="0" width="460" height="324" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="0" y="0" width="460" height="34" rx="10" fill="#0369a1"/>
    <text x="230" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">ثانياً: العلامات الفرعية (حروف وحركات نائبة وحذف)</text>

    <text x="442" y="64" font-size="11.5" font-weight="bold" fill="#0f766e" text-anchor="end">• الواو (للرفع): جمع المذكر السالم (المجتهدونَ) + الأسماء الخمسة (أبُوكَ)</text>
    <text x="442" y="92" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">• الألف: لرفع المثنى (الطالبانِ) + لنصب الأسماء الخمسة (أخاكَ)</text>
    <text x="442" y="120" font-size="11.5" font-weight="bold" fill="#1d4ed8" text-anchor="end">• الياء: لنصب وجر المثنى وجمع المذكر السالم + جر الأسماء الخمسة</text>
    <line x1="18" y1="138" x2="442" y2="138" stroke="#e2e8f0"/>
    <text x="442" y="164" font-size="11.5" font-weight="bold" fill="#7e22ce" text-anchor="end">• الكسرة بدل الفتحة: لنصب جمع المؤنث السالم (كافأتُ الطالباتِ)</text>
    <text x="442" y="192" font-size="11.5" font-weight="bold" fill="#b45309" text-anchor="end">• الفتحة بدل الكسرة: لجر الممنوع من الصرف (مررتُ ببغدادَ)</text>
    <line x1="18" y1="210" x2="442" y2="210" stroke="#e2e8f0"/>
    <text x="442" y="236" font-size="11.5" font-weight="bold" fill="#15803d" text-anchor="end">• ثبوت النون: لرفع الأفعال الخمسة (يكتبونَ، تدرسانِ، تفهمينَ)</text>
    <text x="442" y="264" font-size="11.5" font-weight="bold" fill="#dc2626" text-anchor="end">• حذف النون: لنصب وجزم الأفعال الخمسة (لن تذهبوا، لم يكتبا)</text>
    <text x="442" y="292" font-size="11.5" font-weight="bold" fill="#dc2626" text-anchor="end">• حذف حرف العلة: لجزم المضارع معتل الآخر (لم يدعُ، لم يرمِ)</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#059669" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج1</text>
</svg>`
  },
  {
    id: 'diag_ar_asmaa_khamsa',
    currId: 4,
    lessonId: 4023,
    chapterId: 402,
    title: 'مخطط الأسماء الخمسة وشروط إعرابها بالحروف والحركات',
    category: 'قواعد الجزء الأول',
    formula: 'الأسماء الخمسة: (أبو، أخو، حمو، فو، ذو)  •  ترفع بالواو • تنصب بالألف • تجر بالياء',
    summary: 'الأسماء الخمسة أسماء مخصوصة تُعرب بالحروف (الواو رفعاً، الألف نصباً، الياء جراً) بشرط أن تكون مفردة ومكبرة ومضافة إلى غير ياء المتكلم، وتُضاف «ذو» إلى اسم ظاهر بمعنى صاحب.',
    keyPoints: [
      'إذا أُضيفت إلى اسم ظاهر أو ضمير غير ياء المتكلم: تُعرب بالحروف (جاء أبوكَ، رأيتُ أباكَ، مررتُ بأبيكَ).',
      'إذا أُضيفت إلى ياء المتكلم (أبي، أخي): تُعرب بحركات مقدرة على ما قبل الياء.',
      'إذا جاءت مفردة غير مضافة (أبٌ، أخاً): تُعرب بالحركات الظاهرة.',
      '«فو» يُشترط فيها خلوها من الميم؛ فإن بقيت الميم (فمٌ) أُعربت بالحركات.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#047857"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">قواعد اللغة العربية: الأسماء الخمسة (أبو • أخو • حمو • فو • ذو) وحالات إعرابها</text>

  <!-- 5 Tokens Top Bar -->
  <g transform="translate(30, 66)">
    <rect x="590" y="0" width="130" height="52" rx="8" fill="#059669"/>
    <text x="655" y="25" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">أَبُو</text>
    <text x="655" y="43" font-size="10" fill="#d1fae5" text-anchor="middle">أبوكَ / أبو علي</text>

    <rect x="442" y="0" width="130" height="52" rx="8" fill="#059669"/>
    <text x="507" y="25" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">أَخُو</text>
    <text x="507" y="43" font-size="10" fill="#d1fae5" text-anchor="middle">أخوكَ / أخو زيد</text>

    <rect x="295" y="0" width="130" height="52" rx="8" fill="#059669"/>
    <text x="360" y="25" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">حَمُو</text>
    <text x="360" y="43" font-size="10" fill="#d1fae5" text-anchor="middle">أقارب الزوجين</text>

    <rect x="147" y="0" width="130" height="52" rx="8" fill="#059669"/>
    <text x="212" y="25" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">فُو</text>
    <text x="212" y="43" font-size="10" fill="#d1fae5" text-anchor="middle">الفم بلا ميم (فوكَ)</text>

    <rect x="0" y="0" width="130" height="52" rx="8" fill="#047857"/>
    <text x="65" y="25" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">ذُو</text>
    <text x="65" y="43" font-size="10" fill="#d1fae5" text-anchor="middle">بمعنى صاحب (ذو علم)</text>
  </g>

  <!-- 3 Conditions & Cases -->
  <g transform="translate(30, 134)">
    <rect x="494" y="0" width="226" height="256" rx="10" fill="#ffffff" stroke="#10b981" stroke-width="1.6"/>
    <rect x="494" y="0" width="226" height="32" rx="10" fill="#10b981"/>
    <text x="607" y="21" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">1. الإعراب بالحروف (بشروط)</text>
    <text x="706" y="58" font-size="11.5" font-weight="bold" fill="#15803d" text-anchor="end">• الرفع بالواو:</text>
    <text x="706" y="78" font-size="10.8" fill="#334155" text-anchor="end">جاءَ أبوكَ • ذو العلمِ محترمٌ</text>
    <text x="706" y="108" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">• النصب بالألف:</text>
    <text x="706" y="128" font-size="10.8" fill="#334155" text-anchor="end">رأيتُ أخاكَ • احترمتُ ذا الفضلِ</text>
    <text x="706" y="158" font-size="11.5" font-weight="bold" fill="#7e22ce" text-anchor="end">• الجر بالياء:</text>
    <text x="706" y="178" font-size="10.8" fill="#334155" text-anchor="end">سلّمتُ على أبيكَ • أنصتُّ إلى ذي الحكمةِ</text>
    <rect x="508" y="200" width="198" height="44" rx="6" fill="#ecfdf5" stroke="#86efac"/>
    <text x="607" y="220" font-size="10" font-weight="bold" fill="#065f46" text-anchor="middle">الشرط: مفردة + مكبرة</text>
    <text x="607" y="236" font-size="10" fill="#065f46" text-anchor="middle">+ مضافة لغير ياء المتكلم</text>

    <rect x="247" y="0" width="226" height="256" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>
    <rect x="247" y="0" width="226" height="32" rx="10" fill="#0284c7"/>
    <text x="360" y="21" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">2. الإعراب بالحركات المقدرة</text>
    <text x="459" y="64" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">متى؟ إذا أضيفت لياء المتكلم</text>
    <text x="459" y="92" font-size="10.5" fill="#334155" text-anchor="end">• جاءَ أخي (مرفوع بضمة مقدرة)</text>
    <text x="459" y="118" font-size="10.5" fill="#334155" text-anchor="end">• رأيتُ أبي (منصوب بفتحة مقدرة)</text>
    <text x="459" y="144" font-size="10.5" fill="#334155" text-anchor="end">• مررتُ بأبي (مجرور بكسرة مقدرة)</text>
    <rect x="261" y="176" width="198" height="64" rx="6" fill="#eff6ff" stroke="#93c5fd"/>
    <text x="360" y="200" font-size="10.5" font-weight="bold" fill="#1e3a8a" text-anchor="middle">السبب الصوتي:</text>
    <text x="360" y="220" font-size="10" fill="#334155" text-anchor="middle">انشغال المحل بحركة</text>
    <text x="360" y="234" font-size="10" fill="#334155" text-anchor="middle">المناسبة لياء المتكلم</text>

    <rect x="0" y="0" width="226" height="256" rx="10" fill="#ffffff" stroke="#d97706" stroke-width="1.6"/>
    <rect x="0" y="0" width="226" height="32" rx="10" fill="#d97706"/>
    <text x="113" y="21" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">3. الإعراب بالحركات الظاهرة</text>
    <text x="212" y="64" font-size="11" font-weight="bold" fill="#92400e" text-anchor="end">متى؟ إذا لم تُضف أصلاً</text>
    <text x="212" y="92" font-size="10.5" fill="#334155" text-anchor="end">• هذا أبٌ رحيمٌ (ضمة ظاهرة)</text>
    <text x="212" y="118" font-size="10.5" fill="#334155" text-anchor="end">• ساعدتُ أخاً محتاجاً (فتحة ظاهرة)</text>
    <text x="212" y="144" font-size="10.5" fill="#334155" text-anchor="end">• تحدثتُ مع أخٍ كريمٍ (كسرة ظاهرة)</text>
    <rect x="14" y="176" width="198" height="64" rx="6" fill="#fffbeb" stroke="#fde68a"/>
    <text x="113" y="200" font-size="10.5" font-weight="bold" fill="#78350f" text-anchor="middle">تنبيه مهم:</text>
    <text x="113" y="220" font-size="10" fill="#334155" text-anchor="middle">كلمة «فم» بالميم تعرب بالحركات</text>
    <text x="113" y="234" font-size="10" fill="#334155" text-anchor="middle">وكلمة «ذو» تلازم الإضافة لظاهر</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#047857" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج1</text>
</svg>`
  },
  {
    id: 'diag_ar_mizan_sarfi',
    currId: 4,
    lessonId: 4033,
    chapterId: 403,
    title: 'مخطط الميزان الصرفي (الثلاثي والرباعي والخماسي والمزيد وحذف الأصول)',
    category: 'قواعد الجزء الأول',
    formula: 'الثلاثي: فَعَلَ  •  الرباعي: فَعْلَلَ  •  الخماسي: فَعَلَّل  •  الزيادة: تنزل (سألتمونيها)  •  الحذف: يُحذف مقابله',
    summary: 'الميزان الصرفي معيار لفظي ابتكره علماء العربية بلفظ (فَـ عَـ لَ) لضبط بنية الكلمات الثلاثية والرباعية والخماسية، ومعرفة الحروف الأصلية والزائدة والمحذوفة في الكلمة.',
    keyPoints: [
      'الثلاثي المجرد يقابل بـ (ف ع ل): كَتَبَ ➔ فَعَلَ، كَرُمَ ➔ فَعُلَ.',
      'حروف الزيادة المجموعة في (سألتمونيها) أو التضعيف تنزل في الميزان بموضعها: اِسْتَخْرَجَ ➔ اِسْتَفْعَلَ.',
      'الرباعي المجرد نزيد لاماً (دَحْرَجَ ➔ فَعْلَلَ)، والخماسي المجرد نزيد لامين (سَفَرْجَل ➔ فَعَلَّل).',
      'عند حذف حرف أصلي من الكلمة يُحذف ما يقابله في الميزان: قِ (من وقى) ➔ عِ، قُلْ (من قال) ➔ فُلْ.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#059669"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">قواعد الصرف: الميزان الصرفي ومقابلة الأصول والزيادة والحذف (الوحدة 3)</text>

  <!-- Visual Correspondence Banner -->
  <rect x="30" y="66" width="720" height="82" rx="10" fill="#ffffff" stroke="#10b981" stroke-width="1.8"/>
  <text x="390" y="90" font-size="13" font-weight="bold" fill="#065f46" text-anchor="middle">مثال التطابق الحرفي في الميزان الثلاثي المجرد (كَـ تَـ بَ  =  فَـ عَـ لَ)</text>
  <g transform="translate(150, 100)">
    <rect x="340" y="0" width="120" height="36" rx="7" fill="#ecfdf5" stroke="#059669"/>
    <text x="400" y="23" font-size="13" font-weight="bold" fill="#065f46" text-anchor="middle">كـ  =  فاء الكلمة (فَـ)</text>
    <rect x="180" y="0" width="140" height="36" rx="7" fill="#eff6ff" stroke="#0284c7"/>
    <text x="250" y="23" font-size="13" font-weight="bold" fill="#0369a1" text-anchor="middle">تـ  =  عين الكلمة (عَـ)</text>
    <rect x="20" y="0" width="140" height="36" rx="7" fill="#faf5ff" stroke="#7e22ce"/>
    <text x="90" y="23" font-size="13" font-weight="bold" fill="#6b21a8" text-anchor="middle">بـ  =  لام الكلمة (لَ)</text>
  </g>

  <!-- 4 Rules Boxes -->
  <g transform="translate(30, 162)">
    <rect x="370" y="0" width="350" height="108" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.6"/>
    <text x="704" y="26" font-size="12" font-weight="bold" fill="#047857" text-anchor="end">1. المجرد الثلاثي والرباعي والخماسي</text>
    <text x="704" y="50" font-size="11" fill="#334155" text-anchor="end">• ثلاثي: كَتَبَ ➔ فَعَلَ  |  حَسُنَ ➔ فَعُلَ</text>
    <text x="704" y="72" font-size="11" fill="#334155" text-anchor="end">• رباعي (نزيد لاماً): بَعْثَرَ ➔ فَعْلَلَ  |  دِرْهَم ➔ فِعْلَل</text>
    <text x="704" y="94" font-size="11" fill="#334155" text-anchor="end">• خماسي (نزيد لامين): سَفَرْجَل ➔ فَعَلَّل</text>

    <rect x="0" y="0" width="350" height="108" rx="10" fill="#ffffff" stroke="#93c5fd" stroke-width="1.6"/>
    <text x="334" y="26" font-size="12" font-weight="bold" fill="#0369a1" text-anchor="end">2. الزيادة بحروف (سألتمونيها)</text>
    <text x="334" y="50" font-size="11" fill="#334155" text-anchor="end">• تنزل حروف الزيادة نفسها في الميزان:</text>
    <text x="334" y="72" font-size="11" fill="#1d4ed8" font-weight="bold" text-anchor="end">• كَاتِب (ألف زائدة) ➔ فَاعِل</text>
    <text x="334" y="94" font-size="11" fill="#1d4ed8" font-weight="bold" text-anchor="end">• اِسْتَغْفَرَ (ا،س،ت) ➔ اِسْتَفْعَلَ</text>

    <rect x="370" y="122" width="350" height="108" rx="10" fill="#ffffff" stroke="#d8b4fe" stroke-width="1.6"/>
    <text x="704" y="148" font-size="12" font-weight="bold" fill="#6b21a8" text-anchor="end">3. الزيادة بالتضعيف (تكرار حرف أصلي)</text>
    <text x="704" y="172" font-size="11" fill="#334155" text-anchor="end">• نكرر الحرف المقابل في الميزان:</text>
    <text x="704" y="194" font-size="11" fill="#7e22ce" font-weight="bold" text-anchor="end">• قَدَّمَ (تضعيف العين) ➔ فَعَّلَ</text>
    <text x="704" y="216" font-size="11" fill="#7e22ce" font-weight="bold" text-anchor="end">• عِلْم ➔ فِعْل  |  صِدِّيق ➔ فِعِّيل</text>

    <rect x="0" y="122" width="350" height="108" rx="10" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.6"/>
    <text x="334" y="148" font-size="12" font-weight="bold" fill="#b91c1c" text-anchor="end">4. الحذف من الحروف الأصلية</text>
    <text x="334" y="172" font-size="11" fill="#334155" text-anchor="end">• ما يُحذف من أصل الكلمة يُحذف من الميزان:</text>
    <text x="334" y="194" font-size="11" fill="#b91c1c" font-weight="bold" text-anchor="end">• قُلْ (أصلها قال: فَعَلَ، حُذفت العين) ➔ فُلْ</text>
    <text x="334" y="216" font-size="11" fill="#b91c1c" font-weight="bold" text-anchor="end">• قِ (أصلها وقى: فَعَلَ، حُذفت الفاء واللام) ➔ عِ</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#059669" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج1</text>
</svg>`
  },
  {
    id: 'diag_ar_lazim_mutaaddi',
    currId: 4,
    lessonId: 4043,
    chapterId: 404,
    title: 'مخطط الفعل اللازم والفعل المتعدي وطرائق التمييز بينهما',
    category: 'قواعد الجزء الأول',
    formula: 'اللازم: يكتفي بالفاعل (لا يقبل ك/هـ/ي)  |  المتعدي: ينصب مفعولاً به أو أكثر (يقبل ك/هـ/ي)',
    summary: 'ينقسم الفعل من حيث التعدي واللزوم إلى فعل لازم يكتفي بفاعله لإتمام المعنى، وفعل متعدٍ يتعدى الفاعل لنصب مفعول به واحد أو مفعولين، ويمكن تمييز المتعدي بقبوله ضمائر النصب (الهاء، الكاف، الياء).',
    keyPoints: [
      'الفعل اللازم: يكتفي بالفاعل ويتم به المعنى (نامَ الطفلُ، ذهبَ الطالبُ إلى المدرسة).',
      'الفعل المتعدي لمفعول واحد: ينصب مفعولاً به واحداً (كتبَ التلميذُ الدرسَ).',
      'الفعل المتعدي لمفعولين: أفعال اليقين والرجحان والتحويل (ظنَّ، علمَ، حسبَ، جعلَ، أعطى، منحَ).',
      'اختبار سريع: ضع ضمير النصب (الهاء): إذا قبله الفعل فهو متعدٍ (أكرَمَ ➔ أكرَمَهُ)، وإلا فهو لازم.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#047857"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">قواعد النحو: الفعل اللازم والفعل المتعدي وعلامة التمييز بينهما (الوحدة 4)</text>

  <g transform="translate(28, 68)">
    <!-- Lazim -->
    <rect x="372" y="0" width="352" height="248" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="1.8"/>
    <rect x="372" y="0" width="352" height="34" rx="10" fill="#16a34a"/>
    <text x="548" y="22" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">1. الفعل اللازم (يكتفي بالفاعل)</text>
    <text x="710" y="60" font-size="11.5" font-weight="bold" fill="#14532d" text-anchor="end">• تعريفه: يلتزم فاعله ولا ينصب مفعولاً به.</text>
    <rect x="392" y="76" width="312" height="42" rx="8" fill="#f0fdf4" stroke="#86efac"/>
    <text x="548" y="102" font-size="12" font-weight="bold" fill="#15803d" text-anchor="middle">جملة: فِعل + فاعل مرفوع  (المعنى تام)</text>
    <text x="710" y="146" font-size="11" fill="#334155" text-anchor="end">• أمثلة: نجحَ المجتهدُ • تفتّحَ الزهرُ • جلسَ الطالبُ</text>
    <text x="710" y="172" font-size="11" fill="#334155" text-anchor="end">• اختبار الضمير: لا يقبل (الهاء/الكاف/الياء) ✗</text>
    <text x="710" y="198" font-size="11" fill="#b91c1c" text-anchor="end">  (لا يصح: جلسَهُ ✗ أو نامَهُ ✗)</text>
    <text x="710" y="228" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="end">✓ يتعدى بالهمزة أو التضعيف: جلّسَ، أخرجَ</text>

    <!-- Mutaaddi -->
    <rect x="0" y="0" width="352" height="248" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="0" y="0" width="352" height="34" rx="10" fill="#0284c7"/>
    <text x="176" y="22" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">2. الفعل المتعدي (ينصب مفعولاً به)</text>
    <text x="338" y="60" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">• تعريفه: يتجاوز الفاعل إلى مفعول به فأكثر.</text>
    <rect x="20" y="76" width="312" height="42" rx="8" fill="#eff6ff" stroke="#93c5fd"/>
    <text x="176" y="102" font-size="12" font-weight="bold" fill="#1d4ed8" text-anchor="middle">فِعل + فاعل مرفوع + مفعول به منصوب</text>
    <text x="338" y="146" font-size="11" fill="#334155" text-anchor="end">• لمفعول واحد: كتبَ الطالبُ الدرسَ • قرأَ محمدٌ كتاباً</text>
    <text x="338" y="172" font-size="11" fill="#334155" text-anchor="end">• لمفعولين (ظنّ/أعطى): منحَ المعلمُ الطالبَ جائزةً</text>
    <text x="338" y="198" font-size="11" fill="#15803d" font-weight="bold" text-anchor="end">• اختبار الضمير: يقبل (الهاء/الكاف/الياء) ✓</text>
    <text x="338" y="224" font-size="11" fill="#0369a1" text-anchor="end">  (يصح: كتبَهُ ✓، قرأَهُ ✓، أكرمَك ✓)</text>
  </g>

  <rect x="28" y="330" width="724" height="62" rx="10" fill="#ffffff" stroke="#10b981" stroke-width="1.5"/>
  <text x="390" y="355" font-size="12" font-weight="bold" fill="#065f46" text-anchor="middle">قاعدة التحقق السريعة: اسأل بـ «ماذا؟» وألحِق ضمير النصب (الهاء)</text>
  <text x="390" y="376" font-size="10.8" fill="#334155" text-anchor="middle">إن صح المعنى مع (ماذا؟) وقبل الفعلُ الهاء فهو متعدٍ (ماذا قرأ؟ قرأهُ ✓)، وإن لم يقبلهما فهو لازم (فرحَ الطالبُ).</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#047857" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج1</text>
</svg>`
  },
  {
    id: 'diag_ar_naib_fail',
    currId: 4,
    lessonId: 4053,
    chapterId: 405,
    title: 'مخطط بناء الفعل للمجهول ونائب الفاعل',
    category: 'قواعد الجزء الأول',
    formula: 'الماضي: ضم الأول وكسر ما قبل الآخر (كُتِبَ)  |  المضارع: ضم الأول وفتح ما قبل الآخر (يُكْتَبُ)',
    summary: 'نائب الفاعل اسم مرفوع يحل محل الفاعل بعد حذفه عند بناء الفعل للمجهول، ويأخذ علامة رفعه، ويتغير ضبط بنية الفعل الماضي والمضارع وفق قاعدة قياسية واضحة.',
    keyPoints: [
      'بناء الماضي للمجهول: يُضم أوله ويُكسر ما قبل آخره (كَتَبَ ➔ كُتِبَ، قَالَ ➔ قِيلَ).',
      'بناء المضارع للمجهول: يُضم أوله ويُفتح ما قبل آخره (يَكْتُبُ ➔ يُكْتَبُ، يَقُولُ ➔ يُقَالُ).',
      'ينوب عن الفاعل المفعول به، أو الجار والمجرور، أو الظرف.',
      'تؤنث تاء التأنيث الفعل إذا كان نائب الفاعل مؤنثاً (شُرِحَتِ القاعدةُ).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#059669"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">بناء الفعل للمجهول ونائب الفاعل (خطوات التحويل والضبط الصرفي)</text>

  <!-- Transformation Strip -->
  <rect x="28" y="66" width="724" height="86" rx="10" fill="#ffffff" stroke="#10b981" stroke-width="1.8"/>
  <text x="390" y="90" font-size="13" font-weight="bold" fill="#065f46" text-anchor="middle">آلية تحويل الجملة من المبني للمعلوم إلى المبني للمجهول</text>
  <rect x="466" y="102" width="258" height="36" rx="7" fill="#fef3c7" stroke="#f59e0b"/>
  <text x="595" y="125" font-size="13" font-weight="bold" fill="#78350f" text-anchor="middle">كَتَبَ الطَّالِبُ الدَّرْسَ</text>
  <line x1="454" y1="120" x2="328" y2="120" stroke="#059669" stroke-width="3"/>
  <polygon points="322,120 334,114 334,126" fill="#059669"/>
  <text x="390" y="112" font-size="10.5" font-weight="bold" fill="#047857" text-anchor="middle">حذف الفاعل + رفع المفعول</text>
  <rect x="56" y="102" width="258" height="36" rx="7" fill="#dcfce7" stroke="#16a34a"/>
  <text x="185" y="125" font-size="13" font-weight="bold" fill="#14532d" text-anchor="middle">كُتِبَ الدَّرْسُ (نائب فاعل مرفوع)</text>

  <g transform="translate(28, 168)">
    <!-- Past Tense Rule -->
    <rect x="372" y="0" width="352" height="222" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="372" y="0" width="352" height="34" rx="10" fill="#0284c7"/>
    <text x="548" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. صياغة الفعل الماضي للمجهول</text>
    <text x="548" y="62" font-size="13" font-weight="bold" fill="#0369a1" text-anchor="middle">يُضم أوله  +  يُكسر ما قبل آخره</text>
    <text x="708" y="94" font-size="11" fill="#334155" text-anchor="end">• الثلاثي الصحيح: قَرَأَ ➔ قُرِئَ  |  سَمِعَ ➔ سُمِعَ</text>
    <text x="708" y="120" font-size="11" fill="#334155" text-anchor="end">• الخماسي والسداسي: اِسْتَخْرَجَ ➔ اُسْتُخْرِجَ</text>
    <text x="708" y="146" font-size="11" fill="#334155" text-anchor="end">• الأجوف (وسطه ألف): قَالَ ➔ قِيلَ  |  بَاعَ ➔ بِيعَ</text>
    <text x="708" y="176" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="end">• مثال: قُرِئَتِ القصةُ (نائب فاعل مرفوع بالضمة)</text>

    <!-- Present Tense Rule -->
    <rect x="0" y="0" width="352" height="222" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="1.8"/>
    <rect x="0" y="0" width="352" height="34" rx="10" fill="#7c3aed"/>
    <text x="176" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. صياغة الفعل المضارع للمجهول</text>
    <text x="176" y="62" font-size="13" font-weight="bold" fill="#5b21b6" text-anchor="middle">يُضم أوله  +  يُفتح ما قبل آخره</text>
    <text x="336" y="94" font-size="11" fill="#334155" text-anchor="end">• الصحيح: يَكْتُبُ ➔ يُكْتَبُ  |  يَحْتَرِمُ ➔ يُحْتَرَمُ</text>
    <text x="336" y="120" font-size="11" fill="#334155" text-anchor="end">• الأجوف (واو/ياء): يَقُولُ ➔ يُقَالُ  |  يَبِيعُ ➔ يُبَاعُ</text>
    <text x="336" y="146" font-size="11" fill="#334155" text-anchor="end">• ما ينوب عن الفاعل: المفعول به، الجار والمجرور، الظرف</text>
    <text x="336" y="176" font-size="10.5" font-weight="bold" fill="#6d28d9" text-anchor="end">• مثال: يُحْتَرَمُ الصادقونَ (مرفوع بالواو)</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#059669" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج1</text>
</svg>`
  },
  {
    id: 'diag_ar_mafail_chart',
    currId: 4,
    lessonId: 4063,
    lessonIds: [4063, 4073],
    chapterId: 406,
    title: 'مخطط المفاعيل: المفعول فيه (الزمان والمكان) والمفعول المطلق وأنواعه',
    category: 'قواعد الجزء الأول',
    formula: 'المفعول فيه: ظرف متضمن معنى (في)  |  المفعول المطلق: مصدر منصوب من لفظ الفعل (مؤكد • مبين للنوع • مبين للعدد)',
    summary: 'من المنصوبات الأساسية في العربية: المفعول فيه الدال على زمان أو مكان وقوع الفعل متضمناً معنى (في)، والمفعول المطلق وهو مصدر موافق للفعل في لفظه يأتي لتوكيده أو بيان نوعه أو بيان عدده.',
    keyPoints: [
      'ظرف الزمان: صباحاً، مساءً، ليلاً، يوماً، ساعةً، أمسِ، الآنَ، قبلَ، بعدَ.',
      'ظرف المكان: أمامَ، خلفَ، فوقَ، تحتَ، يمينَ، شمالَ، بينَ، عندَ، حيثُ.',
      'أنواع المفعول المطلق: 1. مؤكد للفعل (نجحَ نجاحاً)، 2. مبين للنوع (سارَ سيراً سريعاً)، 3. مبين للعدد (دقّتْ دقتينِ).',
      'إذا لم يتضمن الظرف معنى (في) أُعرب حسب موقعه (مثل: يومُ الجمعةِ يومٌ مباركٌ).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#047857"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">مخطط المفاعيل: المفعول فيه (ظرفا الزمان والمكان) والمفعول المطلق (الوحدتان 6 و 7)</text>

  <g transform="translate(26, 68)">
    <!-- Mafool Fihi -->
    <rect x="372" y="0" width="356" height="324" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="372" y="0" width="356" height="34" rx="10" fill="#0284c7"/>
    <text x="550" y="22" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">أولاً: المفعول فيه (ظرف الزمان والمكان)</text>
    <text x="714" y="58" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">اسم منصوب متضمن معنى (في) يدل على زمن/مكان الفعل</text>

    <rect x="388" y="74" width="324" height="96" rx="8" fill="#f0f9ff" stroke="#bae6fd"/>
    <text x="698" y="96" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">⏰ ظرف الزمان (متى؟):</text>
    <text x="698" y="118" font-size="10.5" fill="#334155" text-anchor="end">صباحاً، ليلاً، صيفاً، ساعةً، لحظةً، قبْلَ، بعْدَ، الآنَ</text>
    <text x="698" y="140" font-size="10.5" font-weight="bold" fill="#0284c7" text-anchor="end">مثال: سافرتُ صباحاً (= في الصباح)</text>
    <text x="698" y="158" font-size="9.8" fill="#475569" text-anchor="end">متصرف (يأتي غير ظرف) وغير متصرف (مثل قطّ، أبداً)</text>

    <rect x="388" y="182" width="324" height="96" rx="8" fill="#ecfdf5" stroke="#86efac"/>
    <text x="698" y="204" font-size="11.5" font-weight="bold" fill="#15803d" text-anchor="end">📍 ظرف المكان (أين؟):</text>
    <text x="698" y="226" font-size="10.5" fill="#334155" text-anchor="end">أمامَ، خلفَ، فوقَ، تحتَ، بينَ، عندَ، يمينَ، شمالَ، حيثُ</text>
    <text x="698" y="248" font-size="10.5" font-weight="bold" fill="#16a34a" text-anchor="end">مثال: وقفَ الطالبُ أمامَ الصفِّ (= في الأمام)</text>
    <text x="698" y="266" font-size="9.8" fill="#475569" text-anchor="end">ظروف مشتركة (تحددها الإضافة): قبل، بعد، عند، بين</text>

    <text x="550" y="304" font-size="10.2" font-weight="bold" fill="#b91c1c" text-anchor="middle">مهم: إذا فُقد معنى (في) يُعرب حسب موقعه (الصباحُ جميلٌ: مبتدأ)</text>

    <!-- Mafool Mutlaq -->
    <rect x="0" y="0" width="356" height="324" rx="10" fill="#ffffff" stroke="#059669" stroke-width="1.8"/>
    <rect x="0" y="0" width="356" height="34" rx="10" fill="#059669"/>
    <text x="178" y="22" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">ثانياً: المفعول المطلق وأنواعه الثلاثة</text>
    <text x="342" y="58" font-size="11" font-weight="bold" fill="#065f46" text-anchor="end">مصدر منصوب يذكر بعد فعل من لفظه أو معناه</text>

    <rect x="16" y="76" width="324" height="68" rx="8" fill="#f0fdf4" stroke="#86efac"/>
    <text x="326" y="98" font-size="11.5" font-weight="bold" fill="#14532d" text-anchor="end">1. المؤكد لفعله:</text>
    <text x="326" y="120" font-size="10.5" fill="#334155" text-anchor="end">يؤكد وقوع الفعل فقط: «وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا»</text>
    <text x="326" y="136" font-size="10" fill="#15803d" text-anchor="end">نجحَ الطالبُ نجاحاً</text>

    <rect x="16" y="154" width="324" height="68" rx="8" fill="#fffbeb" stroke="#fde68a"/>
    <text x="326" y="176" font-size="11.5" font-weight="bold" fill="#78350f" text-anchor="end">2. المبين لنوع الفعل:</text>
    <text x="326" y="198" font-size="10.5" fill="#334155" text-anchor="end">يأتي موصوفاً أو مضافاً: سرتُ سيراً سريعاً</text>
    <text x="326" y="214" font-size="10" fill="#b45309" text-anchor="end">وثبَ الفارسُ وثبَ الأسدِ</text>

    <rect x="16" y="232" width="324" height="68" rx="8" fill="#faf5ff" stroke="#d8b4fe"/>
    <text x="326" y="254" font-size="11.5" font-weight="bold" fill="#581c87" text-anchor="end">3. المبين لعدد مرات الفعل:</text>
    <text x="326" y="276" font-size="10.5" fill="#334155" text-anchor="end">يدل على العدد: دقّتْ الساعةُ دقّتينِ</text>
    <text x="326" y="292" font-size="10" fill="#7e22ce" text-anchor="end">سجدتُ للهِ سجدتينِ</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#047857" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج1</text>
</svg>`
  },
  {
    id: 'diag_ar_hal_istithna',
    currId: 4,
    lessonId: 4083,
    lessonIds: [4083, 4093],
    chapterId: 408,
    title: 'مخطط الحال وأنواعه وأسلوب الاستثناء بـ (إلّا)',
    category: 'قواعد الجزء الأول',
    formula: 'الحال: نكرة منصوبة تبين هيئة صاحبها المعرفة  |  الاستثناء بـ (إلا): تام متصل / منقطع / مفرّغ',
    summary: 'الحال وصف نكرة منصوب يبين هيئة صاحبه المعرفة عند وقوع الفعل (مفرد، جملة، شبه جملة)؛ والاستثناء بـ (إلا) إخراج ما بعدها من حكم ما قبلها وله ثلاثة أنواع تحدد إعراب المستثنى.',
    keyPoints: [
      'أركان الحال: صاحب الحال (معرفة غالباً) + الحال (نكرة منصوبة أو جملة) يجيب عن سؤال (كيف؟).',
      'قاعدة: الجمل بعد النكرات صفات، وبعد المعارف أحوال (جاءَ الطالبُ يبتسمُ).',
      'أركان الاستثناء: المستثنى منه + أداة الاستثناء (إلا) + المستثنى.',
      'أنواع الاستثناء: تام متصل (مثبت واجب النصب / منفي جائز النصب أو البدل)، تام منقطع (واجب النصب)، ومفرّغ (يُعرب حسب موقعه).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#059669"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">مخطط الحال وأنواعه وأسلوب الاستثناء بـ (إلا) وأحكامه (الوحدتان 8 و 9)</text>

  <g transform="translate(26, 68)">
    <!-- Hal -->
    <rect x="372" y="0" width="356" height="324" rx="10" fill="#ffffff" stroke="#059669" stroke-width="1.8"/>
    <rect x="372" y="0" width="356" height="34" rx="10" fill="#059669"/>
    <text x="550" y="22" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">أولاً: الحال وصاحب الحال (كيف؟)</text>
    <text x="714" y="58" font-size="11" font-weight="bold" fill="#065f46" text-anchor="end">الحال نكرة منصوبة • صاحب الحال معرفة</text>
    <rect x="388" y="72" width="324" height="58" rx="8" fill="#f0fdf4" stroke="#86efac"/>
    <text x="698" y="94" font-size="11" font-weight="bold" fill="#15803d" text-anchor="end">1. حال مفردة:</text>
    <text x="698" y="114" font-size="10.5" fill="#334155" text-anchor="end">عادَ الجنديُّ منتصراً (منصوب بالفتحة)</text>
    <rect x="388" y="140" width="324" height="76" rx="8" fill="#eff6ff" stroke="#93c5fd"/>
    <text x="698" y="162" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">2. حال جملة (اسمية أو فعلية):</text>
    <text x="698" y="182" font-size="10.2" fill="#334155" text-anchor="end">• اسمية: أقبلَ الطالبُ وهو مبتسمٌ (الواو + الضمير)</text>
    <text x="698" y="200" font-size="10.2" fill="#334155" text-anchor="end">• فعلية: شاهدتُ الطائرَ يغرّدُ (في محل نصب حال)</text>
    <rect x="388" y="226" width="324" height="58" rx="8" fill="#fffbeb" stroke="#fde68a"/>
    <text x="698" y="248" font-size="11" font-weight="bold" fill="#b45309" text-anchor="end">3. حال شبه جملة (جار ومجرور/ظرف):</text>
    <text x="698" y="268" font-size="10.2" fill="#334155" text-anchor="end">رأيتُ الهلالَ بينَ السحابِ / في كبدِ السماءِ</text>
    <text x="550" y="306" font-size="10.2" font-weight="bold" fill="#047857" text-anchor="middle">الرابط في الجملة الحالية: الواو، أو الضمير، أو كلاهما</text>

    <!-- Istithna -->
    <rect x="0" y="0" width="356" height="324" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="1.8"/>
    <rect x="0" y="0" width="356" height="34" rx="10" fill="#7c3aed"/>
    <text x="178" y="22" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">ثانياً: الاستثناء بـ (إلّا) وأنواعه</text>
    <text x="342" y="58" font-size="11" font-weight="bold" fill="#5b21b6" text-anchor="end">الأركان: مستثنى منه + إلّا + مستثنى</text>

    <rect x="16" y="72" width="324" height="72" rx="8" fill="#faf5ff" stroke="#d8b4fe"/>
    <text x="326" y="94" font-size="11" font-weight="bold" fill="#6b21a8" text-anchor="end">1. التام المتصل (المستثنى منه مذكور ومن جنسه):</text>
    <text x="326" y="114" font-size="10" fill="#334155" text-anchor="end">• مثبت (واجب النصب): حضرَ الطلابُ إلا زيداً</text>
    <text x="326" y="132" font-size="10" fill="#334155" text-anchor="end">• منفي (جواز النصب أو البدل): ما حضرَ الطلابُ إلا زيداً/زيدٌ</text>

    <rect x="16" y="154" width="324" height="62" rx="8" fill="#fef2f2" stroke="#fca5a5"/>
    <text x="326" y="176" font-size="11" font-weight="bold" fill="#b91c1c" text-anchor="end">2. التام المنقطع (ليس من جنس المستثنى منه):</text>
    <text x="326" y="198" font-size="10.2" fill="#334155" text-anchor="end">حكمه واجب النصب: وصلَ المسافرونَ إلا أمتعتَهم</text>

    <rect x="16" y="226" width="324" height="68" rx="8" fill="#f0fdf4" stroke="#86efac"/>
    <text x="326" y="248" font-size="11" font-weight="bold" fill="#15803d" text-anchor="end">3. الاستثناء المفرّغ (منفي وحُذف المستثنى منه):</text>
    <text x="326" y="268" font-size="10" fill="#334155" text-anchor="end">إلا أداة حصر ويُعرب حسب الموقع: ما فازَ إلا المجتهدُ</text>
    <text x="326" y="284" font-size="10" fill="#15803d" font-weight="bold" text-anchor="end">(المجتهدُ: فاعل مرفوع بالضمة)</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#059669" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج1</text>
</svg>`
  },
  {
    id: 'diag_ar_hamza_p1',
    currId: 4,
    lessonId: 4034,
    lessonIds: [4014, 4034, 4054],
    chapterId: 403,
    title: 'سلم قوة الحركات ورسم الهمزة المتوسطة والخط القياسي وغير القياسي',
    category: 'الإملاء والخط',
    formula: 'قوة الحركات: الكسرة (ئـ) ← الضمة (ؤ) ← الفتحة (أ) ← السكون',
    summary: 'تُكتب الهمزة المتوسطة بالموازنة بين حركتها وحركة الحرف الذي قبلها وتُرسَم على الحرف المجانس لأقوى الحركتين: الكسرة (يناسبها الياء/النبرة)، فالضمة (الواو)، فالفتحة (الألف).',
    keyPoints: [
      'أقوى الحركات: 1. الكسرة (تناسبها نبرة/ياء غير منقوطة ئـ)، 2. الضمة (واو ؤ)، 3. الفتحة (ألف أ)، 4. السكون.',
      'على الألف (أ): إذا كانت مفتوحة وقبلها مفتوح أو ساكن (سَأَلَ، مَسْأَلة)، أو ساكنة وقبلها مفتوح (فَأْس).',
      'على الواو (ؤ): إذا غلبت الضمة على الفتحة أو السكون (سُؤَال، مُؤْمِن، شُؤُون).',
      'على الكرسي/الياء (ئـ): إذا كانت مكسورة أو قبلها مكسور أو ياء ساكنة (بِئْر، سُئِلَ، هَيْئَة).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#047857"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">قواعد الإملاء: سُلَّم قوة الحركات ورسم الهمزة المتوسطة والخط القياسي</text>

  <!-- Strength Ladder -->
  <rect x="28" y="66" width="724" height="92" rx="10" fill="#ffffff" stroke="#10b981" stroke-width="1.6"/>
  <text x="390" y="89" font-size="13" font-weight="bold" fill="#065f46" text-anchor="middle">سُلَّم قوة الحركات العربية (الأقوى يغلب الأضعف)</text>
  <g transform="translate(46, 100)">
    <rect x="526" y="0" width="162" height="44" rx="8" fill="#059669"/>
    <text x="607" y="19" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">1. الكسرة (الأقوى)</text>
    <text x="607" y="36" font-size="10.5" fill="#d1fae5" text-anchor="middle">تناسبها النبرة (ئـ)</text>

    <rect x="352" y="0" width="162" height="44" rx="8" fill="#0284c7"/>
    <text x="433" y="19" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">2. الضمة</text>
    <text x="433" y="36" font-size="10.5" fill="#e0f2fe" text-anchor="middle">تناسبها الواو (ؤ)</text>

    <rect x="178" y="0" width="162" height="44" rx="8" fill="#d97706"/>
    <text x="259" y="19" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">3. الفتحة</text>
    <text x="259" y="36" font-size="10.5" fill="#fef3c7" text-anchor="middle">تناسبها الألف (أ)</text>

    <rect x="4" y="0" width="162" height="44" rx="8" fill="#64748b"/>
    <text x="85" y="19" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">4. السكون (الأضعف)</text>
    <text x="85" y="36" font-size="10.5" fill="#f1f5f9" text-anchor="middle">تُغلب دائماً</text>
  </g>

  <!-- 3 Hamza Cases + Line -->
  <g transform="translate(28, 172)">
    <rect x="492" y="0" width="232" height="148" rx="10" fill="#ffffff" stroke="#059669" stroke-width="1.6"/>
    <text x="608" y="26" font-size="12" font-weight="bold" fill="#047857" text-anchor="middle">على الياء / الكرسي (ئـ)</text>
    <text x="710" y="52" font-size="10.5" fill="#334155" text-anchor="end">• مكسورة: سُئِلَ • أَفْئِدَة • رَئِيس</text>
    <text x="710" y="76" font-size="10.5" fill="#334155" text-anchor="end">• قبلها مكسور: بِئْر • ذِئْب • فِئَة</text>
    <text x="710" y="100" font-size="10.5" fill="#334155" text-anchor="end">• قبلها ياء ساكنة: هَيْئَة • بِيئَة</text>
    <text x="608" y="130" font-size="10" font-weight="bold" fill="#059669" text-anchor="middle">الكسرة تغلب كل الحركات</text>

    <rect x="246" y="0" width="232" height="148" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>
    <text x="362" y="26" font-size="12" font-weight="bold" fill="#0369a1" text-anchor="middle">على الواو (ؤ)</text>
    <text x="464" y="52" font-size="10.5" fill="#334155" text-anchor="end">• مضمومة + مضموم/مفتوح: شُؤُون، يَؤُمُّ</text>
    <text x="464" y="76" font-size="10.5" fill="#334155" text-anchor="end">• مضمومة + ساكن: مَسْؤُول، تَفَاؤُل</text>
    <text x="464" y="100" font-size="10.5" fill="#334155" text-anchor="end">• مفتوحة/ساكنة + مضموم: سُؤَال، مُؤْمِن</text>
    <text x="362" y="130" font-size="10" font-weight="bold" fill="#0284c7" text-anchor="middle">الضمة تغلب الفتحة والسكون</text>

    <rect x="0" y="0" width="232" height="148" rx="10" fill="#ffffff" stroke="#d97706" stroke-width="1.6"/>
    <text x="116" y="26" font-size="12" font-weight="bold" fill="#b45309" text-anchor="middle">على الألف (أ)</text>
    <text x="218" y="52" font-size="10.5" fill="#334155" text-anchor="end">• مفتوحة + مفتوح: سَأَلَ • تَأَمَّلَ</text>
    <text x="218" y="76" font-size="10.5" fill="#334155" text-anchor="end">• مفتوحة + ساكن: مَسْأَلَة • نَشْأَة</text>
    <text x="218" y="100" font-size="10.5" fill="#334155" text-anchor="end">• ساكنة + مفتوح: فَأْس • رَأْس • مَأْمَن</text>
    <text x="116" y="130" font-size="10" font-weight="bold" fill="#d97706" text-anchor="middle">الفتحة تغلب السكون</text>
  </g>

  <rect x="28" y="332" width="724" height="60" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="390" y="356" font-size="11.5" font-weight="bold" fill="#1e293b" text-anchor="middle">الخط القياسي والخط غير القياسي (الوحدة 1): القياسي يُكتب كما يُنطق (كتاب، علم)،</text>
  <text x="390" y="376" font-size="10.5" fill="#475569" text-anchor="middle">وغير القياسي هو الرسم العثماني للمصحف الشريف (الحذف والزيادة والبدل والوصل مثل: الصَّلَوٰةِ، الـرَّحْمَـٰنِ، يَـٰٓأَيُّهَا).</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#047857" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج1</text>
</svg>`
  },

  // =====================================================================
  // الجزء الثاني (currId: 5) — 8 مخططات نحوية وإملائية
  // =====================================================================
  {
    id: 'diag_ar_nidaa_chart',
    currId: 5,
    lessonId: 5013,
    chapterId: 501,
    title: 'مخطط أسلوب النداء وأحكام المنادى المبني والمعرب',
    category: 'قواعد الجزء الثاني',
    formula: 'المنادى المبني (على ما يرفع به): العلم المفرد، النكرة المقصودة  |  المنادى المعرب (منصوب): النكرة غير المقصودة، المضاف',
    summary: 'أسلوب النداء طلب يُراد به إقبال المدعو باستخدام أحد أحرف النداء، ويُقسم المنادى إلى مبني على ما يُرفع به في محل نصب (العلم المفرد والنكرة المقصودة)، ومعرب منصوب (المضاف والنكرة غير المقصودة).',
    keyPoints: [
      'أحرف النداء: (يا) لجميع المنادى، (الهمزة وأي) للقريب، (أيا وهيا) للبعيد.',
      'المنادى المبني: العلم المفرد (يا محمدُ، يا زيدانِ) والنكرة المقصودة (يا طالبُ، يا مسلمونَ).',
      'المنادى المعرب المنصوب: المضاف (يا طالبَ العلمِ) والنكرة غير المقصودة (يا غافلاً تنبّهْ).',
      'نداء المعرف بـ (أل): نستخدم «أيّها» للمذكر و«أيّتها» للمؤنث (يا أيّها الطالبُ).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#16a34a"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">أسلوب النداء: أحرف النداء وأقسام المنادى المبني والمعرب (الجزء الثاني - الوحدة 1)</text>

  <!-- Letters Strip -->
  <rect x="28" y="64" width="724" height="50" rx="9" fill="#ffffff" stroke="#86efac" stroke-width="1.5"/>
  <text x="390" y="94" font-size="12" font-weight="bold" fill="#14532d" text-anchor="middle">أحرف النداء:  (يَا) للقريب والبعيد  •  (أَ، أَيْ) للقريب  •  (أَيَا، هَيَا) للبعيد</text>

  <g transform="translate(28, 128)">
    <!-- Mabni -->
    <rect x="372" y="0" width="352" height="202" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="372" y="0" width="352" height="34" rx="10" fill="#0284c7"/>
    <text x="548" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. المنادى المبني (على ما يرفع به في محل نصب)</text>
    <text x="710" y="62" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">• أ) العلم المفرد:</text>
    <text x="710" y="82" font-size="10.5" fill="#334155" text-anchor="end">يا محمدُ (مبني على الضم) • يا زيدانِ (على الألف)</text>
    <text x="710" y="114" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">• ب) النكرة المقصودة:</text>
    <text x="710" y="134" font-size="10.5" fill="#334155" text-anchor="end">يا طالبُ اجتهدْ • يا مهندسونَ أبدِعوا (على الواو)</text>
    <rect x="388" y="152" width="320" height="36" rx="6" fill="#eff6ff" stroke="#bae6fd"/>
    <text x="548" y="175" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="middle">يبنى على الضم / الألف / الواو في محل نصب</text>

    <!-- Murab -->
    <rect x="0" y="0" width="352" height="202" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="1.8"/>
    <rect x="0" y="0" width="352" height="34" rx="10" fill="#16a34a"/>
    <text x="176" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. المنادى المعرب (منصوب مباشرة)</text>
    <text x="338" y="62" font-size="11.5" font-weight="bold" fill="#14532d" text-anchor="end">• أ) النكرة غير المقصودة:</text>
    <text x="338" y="82" font-size="10.5" fill="#334155" text-anchor="end">يا غافلاً تنبّهْ • يا مسرعاً تمهّلْ (منون منصوب)</text>
    <text x="338" y="114" font-size="11.5" font-weight="bold" fill="#14532d" text-anchor="end">• ب) المنادى المضاف:</text>
    <text x="338" y="134" font-size="10.5" fill="#334155" text-anchor="end">يا طالبَ العلمِ • يا ربَّنا • يا صاحبيْ السجنِ</text>
    <rect x="16" y="152" width="320" height="36" rx="6" fill="#f0fdf4" stroke="#86efac"/>
    <text x="176" y="175" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="middle">منصوب بالفتحة / الياء / الكسرة / الألف</text>
  </g>

  <rect x="28" y="342" width="724" height="50" rx="9" fill="#fffbeb" stroke="#fde68a" stroke-width="1.5"/>
  <text x="390" y="372" font-size="11.5" font-weight="bold" fill="#78350f" text-anchor="middle">نداء المعرف بـ (أل): «يا أيّها الإنسانُ» / «يا أيّتها النفسُ»  |  اللفظ الجلال: «اللهمّ» أو «يا اللهُ»</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#16a34a" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج2</text>
</svg>`
  },
  {
    id: 'diag_ar_istifham_chart',
    currId: 5,
    lessonId: 5023,
    chapterId: 502,
    title: 'مخطط أسلوب الاستفهام (التصديق والتصور) وحروفه وأسماؤه',
    category: 'قواعد الجزء الثاني',
    formula: 'التصديق: يُجاب بـ (نعم/لا) بأداتي (هل، الهمزة بلا أم)  |  التصور: يُجاب بالتعيين بـ (الهمزة + أم، وأسماء الاستفهام)',
    summary: 'الاستفهام طلب العلم بشيء لم يكن معلوماً من قبل؛ وينقسم إلى تصديق (يُجاب عنه بحرف جواب مثل نعم أو لا) وتصور (يُجاب عنه بتعيين المفرد)، ولكل منهما أدواته الخاصة.',
    keyPoints: [
      'حرفا الاستفهام: «هل» (للتصديق المثبت فقط) و«الهمزة» (تصلح للتصديق والتصور مع أم المعادلة).',
      'أسماء الاستفهام ودلالاتها: مَنْ (العاقل)، ما (غير العاقل)، أينَ (المكان)، متى (الزمان)، كيفَ (الحال)، كمْ (العدد)، أيُّ (بحسب ما تضاف إليه).',
      'الجواب عن التصديق يكون بـ (نعم، لا، بلى، أجل).',
      'جميع أسماء الاستفهام مبنية عدا (أيّ) فهي معربة تظهر عليها الحركات الثلاث.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#15803d"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">أسلوب الاستفهام: نوعا الاستفهام (التصديق والتصور) وأدواته (الجزء الثاني - الوحدة 2)</text>

  <g transform="translate(26, 68)">
    <!-- Tasdiq -->
    <rect x="372" y="0" width="356" height="156" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="372" y="0" width="356" height="32" rx="10" fill="#0284c7"/>
    <text x="550" y="21" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. استفهام التصديق (نعم / لا)</text>
    <text x="714" y="56" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">• يُطلب به إثبات النسبة أو نفيها</text>
    <text x="714" y="80" font-size="10.5" fill="#334155" text-anchor="end">• أدواته: الحرفان (هل) و(الهمزة بدون أم المعادلة)</text>
    <text x="714" y="104" font-size="10.5" fill="#334155" text-anchor="end">• أمثلة: هلْ سافرَ عليٌّ؟  |  أحضرتَ الدرسَ؟</text>
    <text x="714" y="132" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="end">• الإجابة: نعم / لا / بلى / أجل</text>

    <!-- Tasawwur -->
    <rect x="0" y="0" width="356" height="156" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="1.8"/>
    <rect x="0" y="0" width="356" height="32" rx="10" fill="#7c3aed"/>
    <text x="178" y="21" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. استفهام التصور (التعيين)</text>
    <text x="342" y="56" font-size="11" font-weight="bold" fill="#5b21b6" text-anchor="end">• يُطلب به تعيين مفرد من بين أمرين فأكثر</text>
    <text x="342" y="80" font-size="10.5" fill="#334155" text-anchor="end">• أدواته: الهمزة + أم المعادلة، أو أسماء الاستفهام</text>
    <text x="342" y="104" font-size="10.5" fill="#334155" text-anchor="end">• أمثلة: أشعراً قرأتَ أمْ نثراً؟  |  مَنْ حضرَ؟</text>
    <text x="342" y="132" font-size="10.5" font-weight="bold" fill="#7c3aed" text-anchor="end">• الإجابة: بالتعيين (قرأتُ شعراً / حضرَ خالدٌ)</text>
  </g>

  <!-- Nouns Table -->
  <rect x="26" y="238" width="728" height="154" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.6"/>
  <rect x="26" y="238" width="728" height="30" rx="10" fill="#047857"/>
  <text x="390" y="258" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">دلالات أسماء الاستفهام المعتمدة (جميعها مبنية عدا «أيّ» المعربة)</text>

  <text x="734" y="294" font-size="11" font-weight="bold" fill="#065f46" text-anchor="end">• مَنْ: للعاقل (مَنْ كتبَ القصيدةَ؟)</text>
  <text x="734" y="320" font-size="11" font-weight="bold" fill="#065f46" text-anchor="end">• ما: لغير العاقل (ما لونُ السماءِ؟)</text>
  <text x="734" y="346" font-size="11" font-weight="bold" fill="#065f46" text-anchor="end">• متى: للزمان (متى يبدأُ الامتحانُ؟)</text>
  <text x="734" y="372" font-size="11" font-weight="bold" fill="#065f46" text-anchor="end">• أينَ: للمكان (أينَ تقعُ بغدادُ؟)</text>

  <text x="366" y="294" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">• كيفَ: للحال (كيفَ وصلتَ إلى المدرسةِ؟)</text>
  <text x="366" y="320" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">• كمْ: للعدد (كمْ كتاباً قرأتَ؟)</text>
  <text x="366" y="346" font-size="11" font-weight="bold" fill="#b45309" text-anchor="end">• أيُّ: معربة تدل حسب ما تُضاف إليه</text>
  <text x="366" y="372" font-size="10.2" fill="#334155" text-anchor="end">  (أيُّ طالبٍ تفوقَ؟ / أيَّ مدينةٍ زرتَ؟)</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج2</text>
</svg>`
  },
  {
    id: 'diag_ar_mudari_binaa',
    currId: 5,
    lessonId: 5033,
    chapterId: 503,
    title: 'مخطط بناء الفعل المضارع (السكون مع نون النسوة والفتح مع نون التوكيد)',
    category: 'قواعد الجزء الثاني',
    formula: 'على السكون: اتصاله بنون النسوة (يَكْتُبْنَ)  |  على الفتح: اتصاله المباشر بنون التوكيد (لَأَكْتُبَنَّ)',
    summary: 'الأصل في الفعل المضارع أن يكون معرباً (مرفوعاً أو منصوباً أو مجزوماً)، لكنه يُبنى في حالتين فقط: يُبنى على السكون إذا اتصلت به نون النسوة، ويُبنى على الفتح إذا اتصلت به نون التوكيد اتصالاً مباشراً.',
    keyPoints: [
      'البناء على السكون: عند اتصال نون النسوة بالفعل المضارع (الطالباتُ يَدْرُسْنَ بجدٍّ)، ونون النسوة ضمير متصل في محل رفع فاعل.',
      'البناء على الفتح: عند اتصال نون التوكيد الثقيلة (ـنَّ) أو الخفيفة (ـنْ) اتصالاً مباشراً (واللهِ لَأَجْتَهِدَنَّ).',
      'نون التوكيد حرف لا محل له من الإعراب.',
      'في غير هاتين الحالتين يبقى الفعل المضارع معرباً.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#16a34a"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">بناء الفعل المضارع: حالتا السكون والفتح (الجزء الثاني - الوحدة 3)</text>

  <!-- Hub -->
  <rect x="210" y="64" width="360" height="52" rx="10" fill="#14532d"/>
  <text x="390" y="88" font-size="13.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الفعل المضارع (معرب دائماً إلا في حالتين)</text>
  <text x="390" y="106" font-size="10.5" fill="#bbf7d0" text-anchor="middle">متى يُبنى؟ عند اتصاله بنون النسوة أو نون التوكيد</text>

  <g transform="translate(28, 134)">
    <!-- Case 1: Sukoon -->
    <rect x="372" y="0" width="352" height="256" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="372" y="0" width="352" height="34" rx="10" fill="#0284c7"/>
    <text x="548" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. البناء على السكون (مع نون النسوة)</text>
    <rect x="392" y="48" width="312" height="46" rx="8" fill="#eff6ff" stroke="#93c5fd"/>
    <text x="548" y="76" font-size="15" font-weight="bold" fill="#1e3a8a" text-anchor="middle">المعلماتُ يَشْرَحْنَ الدرسَ</text>
    <text x="710" y="120" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">• الإعراب التفصيلي:</text>
    <text x="710" y="142" font-size="10.5" fill="#334155" text-anchor="end">• يَشْرَحْـ: فعل مضارع مبني على السكون لاتصاله</text>
    <text x="710" y="160" font-size="10.5" fill="#334155" text-anchor="end">  بنون النسوة.</text>
    <text x="710" y="184" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="end">• نون النسوة (نَ): ضمير متصل مبني في محل رفع فاعل.</text>
    <text x="710" y="216" font-size="10.5" fill="#334155" text-anchor="end">• أمثلة أخرى: يَكْتُبْنَ، يَحْفَظْنَ، تَسْعَيْنَ، يُشَارِكْنَ</text>
    <text x="710" y="238" font-size="10" font-weight="bold" fill="#0284c7" text-anchor="end">✓ إن سُبق بناصب/جازم: في محل نصب أو جزم</text>

    <!-- Case 2: Fath -->
    <rect x="0" y="0" width="352" height="256" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="1.8"/>
    <rect x="0" y="0" width="352" height="34" rx="10" fill="#16a34a"/>
    <text x="176" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. البناء على الفتح (مع نون التوكيد)</text>
    <rect x="20" y="48" width="312" height="46" rx="8" fill="#f0fdf4" stroke="#86efac"/>
    <text x="176" y="76" font-size="15" font-weight="bold" fill="#14532d" text-anchor="middle">واللهِ لَأُدَافِعَنَّ عَنْ وَطَنِي</text>
    <text x="338" y="120" font-size="11" font-weight="bold" fill="#15803d" text-anchor="end">• نوعاها: ثقيلة مشددة (ـنَّ) وخفيفة ساكنة (ـنْ)</text>
    <text x="338" y="144" font-size="10.5" fill="#334155" text-anchor="end">• أُدَافِعَـ: فعل مضارع مبني على الفتح لاتصاله</text>
    <text x="338" y="162" font-size="10.5" fill="#334155" text-anchor="end">  المباشر بنون التوكيد الثقيلة.</text>
    <text x="338" y="186" font-size="10.5" font-weight="bold" fill="#b91c1c" text-anchor="end">• نون التوكيد: حرف توكيد لا محل له من الإعراب.</text>
    <text x="338" y="216" font-size="10.5" fill="#334155" text-anchor="end">• شرط التوكيد: جواب قسم، لام التوكيد، مثبت، مستقبل</text>
    <text x="338" y="238" font-size="10" font-weight="bold" fill="#16a34a" text-anchor="end">✓ أو بعد طلب (لا تَهْمِلَنَّ، لِتَجْتَهِدَنَّ)</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#16a34a" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج2</text>
</svg>`
  },
  {
    id: 'diag_ar_muthanna_chart',
    currId: 5,
    lessonId: 5043,
    chapterId: 504,
    title: 'مخطط المثنى وإعرابه والملحق بالمثنى (اثنان وكلا وكلتا)',
    category: 'قواعد الجزء الثاني',
    formula: 'المثنى: يرفع بالألف (انِ) • ينصب ويجر بالياء (يْنِ)  |  تحذف نونه عند الإضافة  |  الملحق: اثنان، اثنتان، كلا، كلتا',
    summary: 'المثنى اسم يدل على اثنين أو اثنتين بزيادة ألف ونون مكسورة في حالة الرفع، أو ياء ونون مكسورة في حالتي النصب والجر، وتُحذف نونه عند الإضافة، ويلحق به: اثنان، اثنتان، وكلا وكلتا المضافتان للضمير.',
    keyPoints: [
      'الرفع بالألف: حضرَ الطالبانِ (المتفوقانِ). النصب والجر بالياء: كافأتُ الطالبينِ، سلّمتُ على الطالبتينِ.',
      'حذف النون عند الإضافة: حضرَ طالبا العلمِ، قرأتُ كتابَيْ التاريخِ.',
      'كلا وكلتا + ضمير (كلاهما، كلتاهما): تُعربان إعراب المثنى بالألف والياء.',
      'كلا وكلتا + اسم ظاهر (كلا الطالبينِ): تُعربان بالحركات المقدرة على الألف.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#059669"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">قواعد النحو: المثنى وإعرابه وحذف النون والملحق به (الجزء الثاني - الوحدة 4)</text>

  <g transform="translate(26, 68)">
    <!-- Signs -->
    <rect x="372" y="0" width="356" height="190" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="1.8"/>
    <rect x="372" y="0" width="356" height="32" rx="10" fill="#16a34a"/>
    <text x="550" y="21" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. علامات إعراب المثنى</text>
    <text x="714" y="58" font-size="11.5" font-weight="bold" fill="#15803d" text-anchor="end">• الرفع بالألف: نجحَ المجتهدانِ (الألف)</text>
    <text x="714" y="84" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">• النصب بالياء: قرأتُ قصيدتينِ (الياء)</text>
    <text x="714" y="110" font-size="11.5" font-weight="bold" fill="#7e22ce" text-anchor="end">• الجر بالياء: أثنيتُ على المبدعتينِ (الياء)</text>
    <rect x="388" y="130" width="324" height="46" rx="7" fill="#fef3c7" stroke="#f59e0b"/>
    <text x="550" y="150" font-size="11" font-weight="bold" fill="#78350f" text-anchor="middle">حذف نون المثنى عند الإضافة:</text>
    <text x="550" y="168" font-size="10.5" fill="#92400e" text-anchor="middle">جاءَ مهندسا المشروعِ • رأيتُ مهندسَيِ المشروعِ</text>

    <!-- Mulhaq -->
    <rect x="0" y="0" width="356" height="190" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="0" y="0" width="356" height="32" rx="10" fill="#0284c7"/>
    <text x="178" y="21" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. الملحق بالمثنى (ألفاظه الأربعة)</text>
    <text x="342" y="58" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">• اثنانِ / اثنتانِ (تُعربان بلا شروط):</text>
    <text x="342" y="78" font-size="10.2" fill="#334155" text-anchor="end">حضرَ اثنانِ من الضيوفِ • قرأتُ صفحتينِ اثنتينِ</text>
    <text x="342" y="106" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">• كِلا / كِلتَا (بشرط إضافتهما إلى ضمير):</text>
    <text x="342" y="126" font-size="10.2" fill="#334155" text-anchor="end">الطالبانِ كلاهما مجتهدانِ • الطالبتينِ كلتيهما</text>
    <text x="342" y="154" font-size="10.2" font-weight="bold" fill="#b45309" text-anchor="end">• تذكر: ليس لهما مفرد من لفظهما لذا أُلحقا به.</text>
  </g>

  <!-- Kila & Kilta Comparison -->
  <rect x="26" y="274" width="728" height="118" rx="10" fill="#ffffff" stroke="#a7f3d0" stroke-width="1.6"/>
  <rect x="26" y="274" width="728" height="30" rx="10" fill="#047857"/>
  <text x="390" y="294" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">الفرق الإعرابي الدقيق في «كلا وكلتا» (من أهم أسئلة الامتحان الوزاري)</text>
  <rect x="396" y="314" width="342" height="66" rx="8" fill="#f0fdf4" stroke="#86efac"/>
  <text x="726" y="336" font-size="11.5" font-weight="bold" fill="#14532d" text-anchor="end">1. إذا أضيفتا إلى ضمير (كلاهما، كلتاهما):</text>
  <text x="726" y="356" font-size="10.5" fill="#15803d" text-anchor="end">تُعربان إعراب المثنى (بالألف رفعاً وبالياء نصباً وجراً)</text>
  <text x="726" y="372" font-size="10" fill="#334155" text-anchor="end">مثال: رأيتُ الأخوينِ كليهما (توكيد معنوي منصوب بالياء)</text>

  <rect x="42" y="314" width="342" height="66" rx="8" fill="#fffbeb" stroke="#fde68a"/>
  <text x="372" y="336" font-size="11.5" font-weight="bold" fill="#78350f" text-anchor="end">2. إذا أضيفتا إلى اسم ظاهر (كلا الطالبين):</text>
  <text x="372" y="356" font-size="10.5" fill="#b45309" text-anchor="end">تُعربان بالحركات المقدرة على الألف (الضمة/الفتحة/الكسرة)</text>
  <text x="372" y="372" font-size="10" fill="#334155" text-anchor="end">مثال: جاءَ كلا الطالبينِ (فاعل مرفوع بالضمة المقدرة)</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#059669" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج2</text>
</svg>`
  },
  {
    id: 'diag_ar_jumoo_salim_chart',
    currId: 5,
    lessonId: 5053,
    lessonIds: [5053, 5063],
    chapterId: 505,
    title: 'مخطط جمع المذكر السالم وجمع المؤنث السالم والملحق بهما',
    category: 'قواعد الجزء الثاني',
    formula: 'المذكر السالم: رفع بالواو، نصب وجر بالياء  |  المؤنث السالم: رفع بالضمة، نصب وجر بالكسرة بدل الفتحة',
    summary: 'جمع المذكر السالم يدل على أكثر من اثنين بزيادة (ونَ أو ينَ) ويُرفع بالواو ويُنصب ويُجر بالياء وتحذف نونه عند الإضافة؛ وجمع المؤنث السالم يدل على أكثر من اثنتين بزيادة (ات) ويُرفع بالضمة ويُنصب ويُجر بالكسرة.',
    keyPoints: [
      'جمع المذكر السالم: يرفع بالواو (المهندسونَ)، وينصب ويجر بالياء (المهندسينَ)، وتحذف نونه للإضافة (معلمو المدرسةِ).',
      'الملحق بجمع المذكر السالم: أولو، بنون، سنون، أهلون، عالمون، وألفاظ العقود (عشرون إلى تسعين).',
      'جمع المؤنث السالم: يُنصب بالكسرة بدل الفتحة (كرّمتُ المتفوقاتِ).',
      'الملحق بجمع المؤنث السالم: أولات، وبنات، وعرفات، وبركات، وأذرعات.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#047857"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">جموع السلامة: جمع المذكر السالم وجمع المؤنث السالم والملحق بهما (الوحدتان 5 و 6)</text>

  <g transform="translate(26, 68)">
    <!-- Masculine Sound Plural -->
    <rect x="372" y="0" width="356" height="324" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="372" y="0" width="356" height="34" rx="10" fill="#0284c7"/>
    <text x="550" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. جمع المذكر السالم والملحق به</text>
    <text x="714" y="58" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">• علامات الإعراب (بالحروف):</text>
    <text x="714" y="80" font-size="10.5" fill="#15803d" font-weight="bold" text-anchor="end">  - الرفع بالواو: أفلحَ المؤمنونَ</text>
    <text x="714" y="102" font-size="10.5" fill="#1d4ed8" text-anchor="end">  - النصب بالياء: شجّعتُ المتفوقينَ</text>
    <text x="714" y="124" font-size="10.5" fill="#7e22ce" text-anchor="end">  - الجر بالياء: استمعنا إلى المرشدينَ</text>
    <rect x="388" y="140" width="324" height="42" rx="7" fill="#fef3c7" stroke="#f59e0b"/>
    <text x="550" y="165" font-size="10.5" font-weight="bold" fill="#78350f" text-anchor="middle">تحذف نونه للإضافة: مهندسو البناءِ • معلمي الصفِّ</text>

    <rect x="388" y="194" width="324" height="116" rx="8" fill="#eff6ff" stroke="#bae6fd"/>
    <text x="698" y="216" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">📌 الملحق بجمع المذكر السالم:</text>
    <text x="698" y="238" font-size="10.2" fill="#334155" text-anchor="end">• أولو (بمعنى أصحاب): «إنما يتذكرُ أولو الألبابِ»</text>
    <text x="698" y="258" font-size="10.2" fill="#334155" text-anchor="end">• بنون، سنون، أهلون، عالمون، أرضون</text>
    <text x="698" y="278" font-size="10.2" fill="#334155" text-anchor="end">• ألفاظ العقود: عشرون، ثلاثون، ...، تسعون</text>
    <text x="698" y="298" font-size="10" font-weight="bold" fill="#0284c7" text-anchor="end">تُعرب تماماً بالواو رفعاً وبالياء نصباً وجراً</text>

    <!-- Feminine Sound Plural -->
    <rect x="0" y="0" width="356" height="324" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="1.8"/>
    <rect x="0" y="0" width="356" height="34" rx="10" fill="#16a34a"/>
    <text x="178" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. جمع المؤنث السالم والملحق به</text>
    <text x="342" y="58" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">• علامات الإعراب (بالحركات):</text>
    <text x="342" y="80" font-size="10.5" fill="#15803d" font-weight="bold" text-anchor="end">  - الرفع بالضمة: حضرتِ الطالباتُ</text>
    <text x="342" y="102" font-size="10.5" fill="#b91c1c" font-weight="bold" text-anchor="end">  - النصب بالكسرة بدل الفتحة: كرّمتُ الطالباتِ ★</text>
    <text x="342" y="124" font-size="10.5" fill="#7e22ce" text-anchor="end">  - الجر بالكسرة: مررتُ بالمعلماتِ</text>
    <rect x="16" y="140" width="324" height="42" rx="7" fill="#f0fdf4" stroke="#86efac"/>
    <text x="178" y="165" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="middle">يُجمع به: علم المؤنث، المختوم بالتاء، المصغر لغير العاقل</text>

    <rect x="16" y="194" width="324" height="116" rx="8" fill="#ecfdf5" stroke="#a7f3d0"/>
    <text x="326" y="216" font-size="11" font-weight="bold" fill="#065f46" text-anchor="end">📌 الملحق بجمع المؤنث السالم:</text>
    <text x="326" y="238" font-size="10.2" fill="#334155" text-anchor="end">• أولات (بمعنى صاحبات): «وأولاتُ الأحمالِ أجلهنّ»</text>
    <text x="326" y="258" font-size="10.2" fill="#334155" text-anchor="end">• ما سُمي به المفرد: عرفات، بركات، أذرعات، زينات</text>
    <text x="326" y="278" font-size="10.2" fill="#334155" text-anchor="end">• بنات، أخوات</text>
    <text x="326" y="298" font-size="10" font-weight="bold" fill="#059669" text-anchor="end">تُرفع بالضمة وتُنصب وتُجر بالكسرة</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#047857" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج2</text>
</svg>`
  },
  {
    id: 'diag_ar_jam_taksir',
    currId: 5,
    lessonId: 5073,
    chapterId: 507,
    title: 'مخطط جمع التكسير وأوزان القلة والكثرة وإعرابه',
    category: 'قواعد الجزء الثاني',
    formula: 'أوزان القلة (4): أَفْعُل، أَفْعَال، أَفْعِلَة، فِعْلَة  |  أوزان الكثرة: فُعُل، فُعَل، فِعَال، فُعُول، فُعَلَاء، أَفْعِلَاء، مَفَاعِل...',
    summary: 'جمع التكسير ما دلّ على أكثر من اثنين أو اثنتين بتغيّر صورة مفرده (بالزيادة أو النقص أو تبديل الحركات)، ويُعرب بالحركات الأصلية، وينقسم إلى جمع قلة (لأوزانه الأربعة من 3 إلى 10) وجمع كثرة.',
    keyPoints: [
      'سمّي تكسيرًا لأن بناء المفرد يتكسر ويتغير عند جمعه (قَلَم ➔ أَقْلَام، رَجُل ➔ رِجَال، مَسْجِد ➔ مَسَاجِد).',
      'أوزان القلة الأربعة (من 3 إلى 10): أَفْعُل (أَنْفُس)، أَفْعَال (أَقْلَام)، أَفْعِلَة (أَطْعِمَة)، فِعْلَة (فِتْيَة).',
      'أوزان الكثرة (من 3 إلى ما لا نهاية): فُعُل (كُتُب)، فُعَل (غُرَف)، فِعَال (جِبَال)، فُعُول (عُلُوم)، فُعَلَاء (عُلَمَاء).',
      'يُرفع جمع التكسير بالضمة، ويُنصب بالفتحة، ويُجر بالكسرة (إلا الممنوع من الصرف منه فيُجر بالفتحة).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#059669"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">جمع التكسير: مفهومه وأوزان القلة الأربعة وأوزان الكثرة (الجزء الثاني - الوحدة 7)</text>

  <g transform="translate(26, 68)">
    <!-- Qilla -->
    <rect x="404" y="0" width="324" height="252" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="404" y="0" width="324" height="34" rx="10" fill="#0284c7"/>
    <text x="566" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">أولاً: جمع القلة (من 3 إلى 10) — 4 أوزان</text>

    <rect x="420" y="48" width="292" height="42" rx="7" fill="#f0f9ff" stroke="#bae6fd"/>
    <text x="700" y="74" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">1. أَفْعُل: أَنْفُس، أَشْهُر، أَعْيُن، أَذْرُع</text>

    <rect x="420" y="98" width="292" height="42" rx="7" fill="#f0f9ff" stroke="#bae6fd"/>
    <text x="700" y="124" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">2. أَفْعَال: أَقْلَام، أَبْوَاب، أَعْمَال، أَجْدَاد</text>

    <rect x="420" y="148" width="292" height="42" rx="7" fill="#f0f9ff" stroke="#bae6fd"/>
    <text x="700" y="174" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">3. أَفْعِلَة: أَطْعِمَة، أَرْغِفَة، أَجْنِحَة، أَمْثِلَة</text>

    <rect x="420" y="198" width="292" height="42" rx="7" fill="#f0f9ff" stroke="#bae6fd"/>
    <text x="700" y="224" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">4. فِعْلَة: فِتْيَة، إِخْوَة، صِبْيَة، غِلْمَة</text>

    <!-- Kathra -->
    <rect x="0" y="0" width="388" height="252" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="1.8"/>
    <rect x="0" y="0" width="388" height="34" rx="10" fill="#16a34a"/>
    <text x="194" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">ثانياً: جمع الكثرة (من 3 إلى ما لا نهاية)</text>

    <text x="372" y="64" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">• فُعُل: كُتُب، رُسُل، طُرُق</text>
    <text x="372" y="90" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">• فُعَل: غُرَف، صُوَر، دُوَل</text>
    <text x="372" y="116" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">• فِعَال: جِبَال، رِجَال، بِلَاد، بِحَار</text>
    <text x="372" y="142" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">• فُعُول: قُلُوب، عُلُوم، بُيُوت، جُنُود</text>
    <text x="372" y="168" font-size="11" font-weight="bold" fill="#7e22ce" text-anchor="end">• فُعَلَاء: عُلَمَاء، شُعَرَاء، شُهَدَاء</text>
    <text x="372" y="194" font-size="11" font-weight="bold" fill="#7e22ce" text-anchor="end">• أَفْعِلَاء: أَغْنِيَاء، أَصْدِقَاء، أَوْلِيَاء</text>
    <text x="372" y="220" font-size="11" font-weight="bold" fill="#b45309" text-anchor="end">• صيغ منتهى الجموع: مَسَاجِد، مَدَارِس، مَصَابِيح</text>
  </g>

  <rect x="26" y="334" width="728" height="58" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.5"/>
  <text x="390" y="357" font-size="11.5" font-weight="bold" fill="#065f46" text-anchor="middle">إعراب جمع التكسير: يُرفع بالضمة (العُلماءُ ورثةُ الأنبياءِ)، ويُنصب بالفتحة (قرأتُ الكتبَ)، ويُجر بالكسرة (مررتُ بالمدارسِ)</text>
  <text x="390" y="376" font-size="10.2" fill="#475569" text-anchor="middle">تنبيه: ما جاء على صيغة منتهى الجموع أو مختوماً بألف التأنيث الممدودة (علماء، مصابيح، مساجد) يُجر بالفتحة لأنه ممنوع من الصرف.</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#059669" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج2</text>
</svg>`
  },
  {
    id: 'diag_ar_maqsour_manqous_mamdoud',
    currId: 5,
    lessonId: 5083,
    chapterId: 508,
    title: 'مخطط مقارنة الأسماء: المقصور والمنقوص والممدود وإعرابها',
    category: 'قواعد الجزء الثاني',
    formula: 'المقصور (ألف لازمة: الفتى) • المنقوص (ياء لازمة مكسور ما قبلها: القاضي) • الممدود (همزة قبلها ألف زائدة: السماء)',
    summary: 'مقارنة شاملة بين ثلاثة أنواع من الأسماء المعربة: الاسم المقصور (حركاته مقدرة للتعذر)، والاسم المنقوص (تُقدّر الضمة والكسرة للثقل وتظهر الفتحة وتُحذف ياؤه إذا نُكّر مرفوعاً أو مجروراً)، والاسم الممدود.',
    keyPoints: [
      'الاسم المقصور (المصطفى، الفتى، هدى): تقدر الحركات الثلاث للتعذر، ويُثنى بقلب الألف ياءً أو إرجاعها لأصلها.',
      'الاسم المنقوص (القاضي، الساعي): تقدر الضمة والكسرة للثقل، وتظهر الفتحة (رأيتُ القاضيَ).',
      'إذا كان المنقوص نكرة غير مضاف مرفوعاً أو مجروراً حُذفت ياؤه وعُوّض بتنوين الكسر (جاءَ قاضٍ).',
      'الاسم الممدود (سماء، صحراء، إنشاء): همزته إما أصلية (قُرّاء)، أو منقلبة عن أصل (سماء/بناء)، أو زائدة للتأنيث (صحراء).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#047857"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الأسماء: المقصور والمنقوص والممدود — التعريف والإعراب والتثنية (الوحدة 8)</text>

  <g transform="translate(26, 68)">
    <!-- Maqsour -->
    <rect x="494" y="0" width="234" height="324" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="1.8"/>
    <rect x="494" y="0" width="234" height="34" rx="10" fill="#16a34a"/>
    <text x="611" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. الاسم المقصور</text>
    <text x="714" y="58" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">• آخره ألف لازمة مفتوح ما قبلها</text>
    <text x="714" y="80" font-size="11" fill="#15803d" font-weight="bold" text-anchor="end">  (الفتى، المصطفى، هدى، عصا)</text>
    <line x1="508" y1="96" x2="714" y2="96" stroke="#dcfce7"/>
    <text x="714" y="118" font-size="10.8" font-weight="bold" fill="#0369a1" text-anchor="end">• الإعراب:</text>
    <text x="714" y="138" font-size="10.2" fill="#334155" text-anchor="end">  تُقدّر الحركات الثلاث (ضمة، فتحة، كسرة)</text>
    <text x="714" y="156" font-size="10.2" fill="#334155" text-anchor="end">  على الألف منعاً من ظهورها للتعذر.</text>
    <line x1="508" y1="172" x2="714" y2="172" stroke="#dcfce7"/>
    <text x="714" y="194" font-size="10.8" font-weight="bold" fill="#14532d" text-anchor="end">• عند التثنية:</text>
    <text x="714" y="214" font-size="10.2" fill="#334155" text-anchor="end">• ثلاثي: تُرد الألف لأصلها (عصوان، فتيان)</text>
    <text x="714" y="234" font-size="10.2" fill="#334155" text-anchor="end">• رابعة فأكثر: تُقلب ياءً (مستشفيان)</text>
    <rect x="508" y="256" width="206" height="50" rx="7" fill="#f0fdf4" stroke="#86efac"/>
    <text x="611" y="278" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="middle">نكرته: هُدًى (تنوين فتح على</text>
    <text x="611" y="294" font-size="10" fill="#166534" text-anchor="middle">الحرف الذي قبل الألف مع ثبات الألف)</text>

    <!-- Manqous -->
    <rect x="247" y="0" width="234" height="324" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="247" y="0" width="234" height="34" rx="10" fill="#0284c7"/>
    <text x="364" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. الاسم المنقوص</text>
    <text x="467" y="58" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">• آخره ياء لازمة مكسور ما قبلها</text>
    <text x="467" y="80" font-size="11" fill="#0284c7" font-weight="bold" text-anchor="end">  (القاضي، الساعي، المحامي، رامٍ)</text>
    <line x1="261" y1="96" x2="467" y2="96" stroke="#bae6fd"/>
    <text x="467" y="118" font-size="10.8" font-weight="bold" fill="#0369a1" text-anchor="end">• الإعراب:</text>
    <text x="467" y="138" font-size="10.2" fill="#334155" text-anchor="end">• تُقدّر الضمة والكسرة للثقل</text>
    <text x="467" y="158" font-size="10.2" fill="#15803d" font-weight="bold" text-anchor="end">• وتظهر الفتحة نصباً: رأيتُ القاضيَ ✓</text>
    <line x1="261" y1="172" x2="467" y2="172" stroke="#bae6fd"/>
    <text x="467" y="194" font-size="10.8" font-weight="bold" fill="#b91c1c" text-anchor="end">• حذف يائه (قاعدة هامة):</text>
    <text x="467" y="214" font-size="10.2" fill="#334155" text-anchor="end">تُحذف ياؤه إذا كان نكرة غير مضاف</text>
    <text x="467" y="234" font-size="10.2" fill="#334155" text-anchor="end">في الرفع والجر: جاءَ قاضٍ، مررتُ بقاضٍ</text>
    <rect x="261" y="256" width="206" height="50" rx="7" fill="#eff6ff" stroke="#93c5fd"/>
    <text x="364" y="278" font-size="10.5" font-weight="bold" fill="#1e3a8a" text-anchor="middle">وتبقى ياؤه في النصب:</text>
    <text x="364" y="294" font-size="10" fill="#1d4ed8" text-anchor="middle">رأيتُ قاضياً عادلاً ✓</text>

    <!-- Mamdoud -->
    <rect x="0" y="0" width="234" height="324" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="1.8"/>
    <rect x="0" y="0" width="234" height="34" rx="10" fill="#7c3aed"/>
    <text x="117" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">3. الاسم الممدود</text>
    <text x="220" y="58" font-size="11" font-weight="bold" fill="#5b21b6" text-anchor="end">• آخره همزة قبلها ألف زائدة</text>
    <text x="220" y="80" font-size="11" fill="#7c3aed" font-weight="bold" text-anchor="end">  (إنشاء، سماء، بناء، صحراء)</text>
    <line x1="14" y1="96" x2="220" y2="96" stroke="#ddd6fe"/>
    <text x="220" y="118" font-size="10.8" font-weight="bold" fill="#5b21b6" text-anchor="end">• أنواع همزته (تحدد تثنيته):</text>
    <text x="220" y="138" font-size="10" fill="#334155" text-anchor="end">1. أصلية (إنشاء): تبقى ➔ إنشاءانِ</text>
    <text x="220" y="158" font-size="10" fill="#334155" text-anchor="end">2. منقلبة (سماء): تبقى أو واو ➔ سماءان/سماوان</text>
    <text x="220" y="178" font-size="10" fill="#334155" text-anchor="end">3. زائدة للتأنيث (صحراء): واو ➔ صحراوان</text>
    <line x1="14" y1="194" x2="220" y2="194" stroke="#ddd6fe"/>
    <text x="220" y="216" font-size="10.8" font-weight="bold" fill="#5b21b6" text-anchor="end">• الإعراب:</text>
    <text x="220" y="236" font-size="10.2" fill="#334155" text-anchor="end">بالحركات الظاهرة على الهمزة</text>
    <rect x="14" y="256" width="206" height="50" rx="7" fill="#faf5ff" stroke="#d8b4fe"/>
    <text x="117" y="278" font-size="10.5" font-weight="bold" fill="#6b21a8" text-anchor="middle">الزائدة للتأنيث ممنوعة من الصرف:</text>
    <text x="117" y="294" font-size="10" fill="#7e22ce" text-anchor="middle">مررتُ بصحراءَ شاسعةٍ (بالفتحة)</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#047857" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج2</text>
</svg>`
  },
  {
    id: 'diag_ar_mamnoo_sarf_imlaa',
    currId: 5,
    lessonId: 5093,
    lessonIds: [5014, 5034, 5054, 5093],
    chapterId: 509,
    title: 'مخطط الممنوع من الصرف وأحكامه وإملاء الجزء الثاني (المتطرفة والسطر والضاد والظاء)',
    category: 'الإملاء والخط',
    formula: 'الممنوع من الصرف: لا يُنوَّن • يُرفع بالضمة • يُنصب ويُجر بالفتحة (ويُجر بالكسرة إذا عُرِّف بـ أل أو أُضيف)',
    summary: 'الممنوع من الصرف اسم معرب لا يقبل التنوين ويُجر بالفتحة نيابة عن الكسرة ما لم يُعرّف بـ (أل) أو يُضف؛ مع ملخص ضوابط الإملاء بالجزء الثاني (الهمزة على السطر، الهمزة المتطرفة، والتمييز بين الضاد والظاء).',
    keyPoints: [
      'علة واحدة للممنوع من الصرف: صيغة منتهى الجموع (مساجد، مصابيح)، أو المختوم بألف التأنيث الممدودة/المقصورة (صحراء، ذكرى).',
      'علتان: العلمية + (التأنيث/العجمة/التركيب المزجي/زيادة الألف والنون/وزن الفعل/العدل)، أو الوصفية + (أفعل، فعلان، فعال ومفعل).',
      'إعرابه: سافرتُ إلى بغدادَ (مجرور بالفتحة)، صليتُ في المساجدِ / مساجدِ المدينةِ (مجرور بالكسرة).',
      'الهمزة المتطرفة تتبع حركة ما قبلها فقط (قَرَأَ، يَجْرُؤُ، شَاطِئ)، وتُكتب على السطر بعد الساكن (دِفْء، سَمَاء).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#059669"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الممنوع من الصرف وإعرابه • وقواعد الإملاء في الجزء الثاني (الوحدات 1، 3، 5، 9)</text>

  <g transform="translate(26, 68)">
    <!-- Mamnoo -->
    <rect x="372" y="0" width="356" height="324" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="1.8"/>
    <rect x="372" y="0" width="356" height="34" rx="10" fill="#7c3aed"/>
    <text x="550" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">أولاً: الممنوع من الصرف وأسباب منعه</text>

    <text x="714" y="58" font-size="11" font-weight="bold" fill="#5b21b6" text-anchor="end">1. الممنوع لعلّة واحدة:</text>
    <text x="714" y="78" font-size="10.2" fill="#334155" text-anchor="end">• صيغة منتهى الجموع: مَسَاجِد، مَدَارِس، مَصَابِيح</text>
    <text x="714" y="96" font-size="10.2" fill="#334155" text-anchor="end">• ألف التأنيث الممدودة/المقصورة: صَحْرَاء، ذِكْرَى</text>

    <text x="714" y="124" font-size="11" font-weight="bold" fill="#5b21b6" text-anchor="end">2. الممنوع لعلتين (العلمية / الوصفية + سبب آخر):</text>
    <text x="714" y="144" font-size="10.2" fill="#334155" text-anchor="end">• علم مؤنث (فاطمة، بغداد)، أو أعجمي (إبراهيم)</text>
    <text x="714" y="162" font-size="10.2" fill="#334155" text-anchor="end">• علم مركب مزجياً (بعلبك)، أو بزيادة (ان) (عثمان)</text>
    <text x="714" y="180" font-size="10.2" fill="#334155" text-anchor="end">• علم على وزن الفعل (أحمد) أو معدول (عُمَر)</text>
    <text x="714" y="198" font-size="10.2" fill="#334155" text-anchor="end">• صفة على وزن (أفعل: أحمر) أو (فعلان: عطشان)</text>

    <rect x="388" y="216" width="324" height="94" rx="8" fill="#faf5ff" stroke="#d8b4fe"/>
    <text x="550" y="238" font-size="11" font-weight="bold" fill="#6b21a8" text-anchor="middle">حكمه الإعرابي (الجر بالفتحة مقابل الكسرة)</text>
    <text x="700" y="260" font-size="10.2" fill="#15803d" font-weight="bold" text-anchor="end">✓ يُجر بالفتحة إذا تجرد من أل والإضافة: مررتُ ببغدادَ</text>
    <text x="700" y="280" font-size="10.2" fill="#0369a1" font-weight="bold" text-anchor="end">✓ يُجر بالكسرة إذا دخلته (أل) أو أُضيف: في المساجدِ</text>
    <text x="700" y="298" font-size="10" fill="#334155" text-anchor="end">• مثال الإضافة: تجولتُ في مدارسِ بغدادَ</text>

    <!-- Imlaa P2 -->
    <rect x="0" y="0" width="356" height="324" rx="10" fill="#ffffff" stroke="#059669" stroke-width="1.8"/>
    <rect x="0" y="0" width="356" height="34" rx="10" fill="#059669"/>
    <text x="178" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">ثانياً: خلاصة إملاء الجزء الثاني</text>

    <rect x="16" y="48" width="324" height="78" rx="8" fill="#f0fdf4" stroke="#86efac"/>
    <text x="326" y="70" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">1. الهمزة المتوسطة على السطر (وحدة 1):</text>
    <text x="326" y="90" font-size="10.2" fill="#334155" text-anchor="end">تُكتب منفردة على السطر إذا جاءت مفتوحة بعد ألف</text>
    <text x="326" y="108" font-size="10.2" fill="#15803d" font-weight="bold" text-anchor="end">ساكنة أو واو ساكنة: قِرَاءَة، تَفَاءَلَ، مُرُوءَة، ضَوْءَهُ</text>

    <rect x="16" y="136" width="324" height="84" rx="8" fill="#eff6ff" stroke="#93c5fd"/>
    <text x="326" y="158" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">2. الهمزة المتطرفة (وحدة 3):</text>
    <text x="326" y="178" font-size="10.2" fill="#334155" text-anchor="end">تُكتب حسب حركة الحرف الذي قبلها فقط:</text>
    <text x="326" y="196" font-size="10.2" fill="#334155" text-anchor="end">• فتح ➔ أ (قرأ) • ضم ➔ ؤ (تكافؤ) • كسر ➔ ئ (شاطئ)</text>
    <text x="326" y="212" font-size="10.2" fill="#0369a1" font-weight="bold" text-anchor="end">• سكون أو مد ➔ على السطر: دِفْء، سَمَاء، وُضُوء</text>

    <rect x="16" y="230" width="324" height="80" rx="8" fill="#fffbeb" stroke="#fde68a"/>
    <text x="326" y="252" font-size="11" font-weight="bold" fill="#78350f" text-anchor="end">3. التمييز بين الضاد (ض) والظاء (ظ) (وحدة 5):</text>
    <text x="326" y="272" font-size="10.2" fill="#334155" text-anchor="end">• الضاد: أخت الصاد ومخرجه حافة اللسان (ضوء، فرض)</text>
    <text x="326" y="292" font-size="10.2" fill="#334155" text-anchor="end">• الظاء: أخت الطاء ومخرجه طرف اللسان (ظلم، حفظ)</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#059669" text-anchor="start">النظام التعليمي التفاعلي • اللغة العربية ج2</text>
</svg>`
  }
];

window.getArabicDiagram = function(lessonId) {
  if (!window.ARABIC_DIAGRAMS) return null;
  const lid = Number(lessonId);
  return window.ARABIC_DIAGRAMS.find(function(d) {
    return d.lessonId === lid || (Array.isArray(d.lessonIds) && d.lessonIds.includes(lid));
  }) || null;
};

window.getArabicDiagramsForLesson = function(lessonId) {
  if (!window.ARABIC_DIAGRAMS) return [];
  const lid = Number(lessonId);
  return window.ARABIC_DIAGRAMS.filter(function(d) {
    return d.lessonId === lid || (Array.isArray(d.lessonIds) && d.lessonIds.includes(lid));
  });
};
