// Comprehensive Interactive Educational System - النظام التعليمي التفاعلي الشامل
// English Language Interactive Vector Diagrams & Story Cards - المخططات والبطاقات المتجهية لقواعد وأزمنة وقصص اللغة الإنجليزية
// إعداد وتطوير: إعداد المهندس أسامة خليل هاشم
// معتمد ومطابق لمنهج وزارة التربية العراقية (English for Iraq - 2nd Intermediate: Student's Book & Activity Book)

window.ENGLISH_DIAGRAMS = [
  // =====================================================================
  // أولاً: الأزمنة الإنجليزية (6 لوحات متجهية)
  // =====================================================================
  {
    id: 'diag_en_tenses_master_timeline',
    referenceOnly: true,
    currId: 3,
    lessonId: 313,
    lessonIds: [264, 269, 280, 291, 2986, 313, 317],
    chapterId: 199,
    title: 'خط الزمن الشامل للأزمنة الإنجليزية (Master English Tenses Timeline)',
    category: 'الأزمنة الإنجليزية',
    formula: 'Past (V2 / was+V-ing) ➔ Present Perfect (have/has+P.P.) ➔ Present (V1/s / am-is-are+V-ing) ➔ Future (be going to / will)',
    summary: 'خريطة زمنية متكاملة تربط الأزمنة الستة المقررة في منهج الثاني المتوسط من الماضي البسيط والمستمر مروراً بالمضارع التام والمضارع البسيط والمستمر وصولاً إلى المستقبل المخطط له والعروض.',
    keyPoints: [
      'الماضي البسيط (V2) والمستمر (was/were + V-ing) يصفان أحداثاً انتهت أو استمرت في الماضي.',
      'المضارع التام (have/has + P.P.) يربط الماضي بالحاضر عبر For و Since.',
      'المضارع البسيط (V1 / V-s) للعادات والحقائق، والمستمر (am/is/are + V-ing) للحدث الجاري الآن.',
      'المستقبل (be going to + V1) للخطط والنيات، و(I will / I\'ll + V1) للعروض الفورية.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <defs>
    <marker id="enTlArr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,1 L9,5 L0,9 Z" fill="#4f46e5"/>
    </marker>
  </defs>
  <rect width="780" height="440" rx="12" fill="#eef2ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#4338ca"/>
  <text x="390" y="38" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">Master English Tenses Timeline — خط الزمن الشامل للأزمنة الإنجليزية</text>

  <!-- Central Timeline Bar -->
  <line x1="48" y1="84" x2="730" y2="84" stroke="#4f46e5" stroke-width="4" stroke-linecap="round" marker-end="url(#enTlArr)"/>
  <circle cx="120" cy="84" r="10" fill="#dc2626" stroke="#ffffff" stroke-width="2.5"/>
  <text x="120" y="66" font-size="11.5" font-weight="800" fill="#991b1b" text-anchor="middle">PAST (الماضي)</text>

  <circle cx="305" cy="84" r="10" fill="#7c3aed" stroke="#ffffff" stroke-width="2.5"/>
  <text x="305" y="66" font-size="11.5" font-weight="800" fill="#5b21b6" text-anchor="middle">PAST ➔ NOW (المضارع التام)</text>

  <circle cx="490" cy="84" r="11" fill="#059669" stroke="#ffffff" stroke-width="2.5"/>
  <text x="490" y="66" font-size="11.5" font-weight="800" fill="#065f46" text-anchor="middle">NOW (الحاضر)</text>

  <circle cx="665" cy="84" r="10" fill="#0284c7" stroke="#ffffff" stroke-width="2.5"/>
  <text x="665" y="66" font-size="11.5" font-weight="800" fill="#0369a1" text-anchor="middle">FUTURE (المستقبل)</text>

  <!-- Row 1 Cards (Top 3) -->
  <rect x="24" y="106" width="236" height="142" rx="10" fill="#ffffff" stroke="#fca5a5" stroke-width="1.8"/>
  <rect x="24" y="106" width="236" height="28" rx="10" fill="#dc2626"/>
  <text x="142" y="124" font-size="11.5" font-weight="800" fill="#ffffff" text-anchor="middle">1. Past Simple (الماضي البسيط)</text>
  <text x="142" y="150" font-size="11.5" font-weight="800" fill="#991b1b" text-anchor="middle">S + V2 / didn't + V1</text>
  <text x="142" y="170" font-size="10.2" fill="#475569" text-anchor="middle">yesterday, last week, ago, in 1926</text>
  <rect x="36" y="182" width="212" height="54" rx="7" fill="#fef2f2"/>
  <text x="142" y="202" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">I tried to read my book.</text>
  <text x="142" y="222" font-size="10" fill="#7f1d1d" text-anchor="middle">حدث بدأ وانتهى في زمن محدد بالماضي</text>

  <rect x="272" y="106" width="236" height="142" rx="10" fill="#ffffff" stroke="#c4b5fd" stroke-width="1.8"/>
  <rect x="272" y="106" width="236" height="28" rx="10" fill="#7c3aed"/>
  <text x="390" y="124" font-size="11.5" font-weight="800" fill="#ffffff" text-anchor="middle">2. Present Perfect (المضارع التام)</text>
  <text x="390" y="150" font-size="11.5" font-weight="800" fill="#5b21b6" text-anchor="middle">S + have / has + P.P.</text>
  <text x="390" y="170" font-size="10.2" fill="#475569" text-anchor="middle">for + مدة  •  since + بداية  •  ever/never</text>
  <rect x="284" y="182" width="212" height="54" rx="7" fill="#f5f3ff"/>
  <text x="390" y="202" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">I've lived here since I was born.</text>
  <text x="390" y="222" font-size="10" fill="#5b21b6" text-anchor="middle">حدث بدأ في الماضي وما زال مستمراً الآن</text>

  <rect x="520" y="106" width="236" height="142" rx="10" fill="#ffffff" stroke="#6ee7b7" stroke-width="1.8"/>
  <rect x="520" y="106" width="236" height="28" rx="10" fill="#059669"/>
  <text x="638" y="124" font-size="11.5" font-weight="800" fill="#ffffff" text-anchor="middle">3. Present Simple (المضارع البسيط)</text>
  <text x="638" y="150" font-size="11.5" font-weight="800" fill="#065f46" text-anchor="middle">S + V1(s/es) / don't-doesn't + V1</text>
  <text x="638" y="170" font-size="10.2" fill="#475569" text-anchor="middle">always, usually, often, sometimes, never</text>
  <rect x="532" y="182" width="212" height="54" rx="7" fill="#ecfdf5"/>
  <text x="638" y="202" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">She works in a big hospital.</text>
  <text x="638" y="222" font-size="10" fill="#065f46" text-anchor="middle">الحقائق العلمية والعادات اليومية المتكررة</text>

  <!-- Row 2 Cards (Bottom 3) -->
  <rect x="24" y="260" width="236" height="140" rx="10" fill="#ffffff" stroke="#fdba74" stroke-width="1.8"/>
  <rect x="24" y="260" width="236" height="28" rx="10" fill="#d97706"/>
  <text x="142" y="278" font-size="11.5" font-weight="800" fill="#ffffff" text-anchor="middle">4. Past Continuous (الماضي المستمر)</text>
  <text x="142" y="304" font-size="11.5" font-weight="800" fill="#92400e" text-anchor="middle">S + was / were + V-ing</text>
  <text x="142" y="324" font-size="10.2" fill="#475569" text-anchor="middle">while, as, when + Past Simple</text>
  <rect x="36" y="336" width="212" height="54" rx="7" fill="#fffbeb"/>
  <text x="142" y="356" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">I was walking when I fell over.</text>
  <text x="142" y="376" font-size="10" fill="#92400e" text-anchor="middle">استمرار الحدث في الماضي عند وقوع حدث قاطع</text>

  <rect x="272" y="260" width="236" height="140" rx="10" fill="#ffffff" stroke="#a5b4fc" stroke-width="1.8"/>
  <rect x="272" y="260" width="236" height="28" rx="10" fill="#4f46e5"/>
  <text x="390" y="278" font-size="11.5" font-weight="800" fill="#ffffff" text-anchor="middle">5. Present Continuous (المضارع المستمر)</text>
  <text x="390" y="304" font-size="11.5" font-weight="800" fill="#3730a3" text-anchor="middle">S + am / is / are + V-ing</text>
  <text x="390" y="324" font-size="10.2" fill="#475569" text-anchor="middle">now, at the moment, Look!, Listen!</text>
  <rect x="284" y="336" width="212" height="54" rx="7" fill="#eef2ff"/>
  <text x="390" y="356" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">We are writing an article now.</text>
  <text x="390" y="376" font-size="10" fill="#3730a3" text-anchor="middle">فعل يحدث لحظة الكلام أو مشروع حالي مؤقت</text>

  <rect x="520" y="260" width="236" height="140" rx="10" fill="#ffffff" stroke="#7dd3fc" stroke-width="1.8"/>
  <rect x="520" y="260" width="236" height="28" rx="10" fill="#0284c7"/>
  <text x="638" y="278" font-size="11.5" font-weight="800" fill="#ffffff" text-anchor="middle">6. Future Plans &amp; Offers (المستقبل)</text>
  <text x="638" y="304" font-size="11.5" font-weight="800" fill="#0369a1" text-anchor="middle">be going to + V1  |  will / 'll + V1</text>
  <text x="638" y="324" font-size="10.2" fill="#475569" text-anchor="middle">tomorrow, next year, when + Present</text>
  <rect x="532" y="336" width="212" height="54" rx="7" fill="#f0f9ff"/>
  <text x="638" y="356" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">I'm going to be a pilot. / I'll help.</text>
  <text x="638" y="376" font-size="10" fill="#0369a1" text-anchor="middle">تخطيط مستقبلي مؤكد (going to) وعرض (will)</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#4338ca" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_present_perfect_for_since',
    currId: 3,
    lessonId: 264,
    lessonIds: [263, 264, 269, 313],
    chapterId: 190,
    title: 'المضارع التام مع For و Since (Present Perfect: For vs Since)',
    category: 'الأزمنة الإنجليزية',
    formula: 'S + have / has + P.P.  |  Since + point in time (2018)  •  For + period of time (3 years)',
    summary: 'يُستخدم زمن المضارع التام للتعبير عن حدث بدأ في الماضي واستمر إلى الحاضر؛ وتُستعمل Since لتحديد نقطة البداية في الماضي بينما تُستعمل For لبيان طول المدة الزمنية الكاملة.',
    keyPoints: [
      'Since (منذ): يأتي بعدها نقطة بداية محددة (since 2018, since Monday, since I was born, since 8 o\'clock).',
      'For (لمدة): يأتي بعدها فترة زمنية محسوبة (for two hours, for three years, for a long time).',
      'أداة السؤال المناسبة للمدة هي (How long have/has + S + P.P. ...?).',
      'مع الضمائر (I, you, we, they) نستخدم have، ومع (he, she, it) نستخدم has.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <defs>
    <marker id="enFsArr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,1 L9,5 L0,9 Z" fill="#059669"/>
    </marker>
  </defs>
  <rect width="780" height="440" rx="12" fill="#eef2ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#4f46e5"/>
  <text x="390" y="38" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">Present Perfect: FOR vs SINCE — المضارع التام (صفحة 7 و 110)</text>

  <!-- Visual Timeline Diagram -->
  <rect x="26" y="64" width="728" height="108" rx="10" fill="#ffffff" stroke="#c7d2fe" stroke-width="1.6"/>
  <text x="390" y="86" font-size="12.5" font-weight="800" fill="#3730a3" text-anchor="middle">How long have you lived in Ashby? — S + have / has + Past Participle (P.P.)</text>

  <line x1="80" y1="126" x2="690" y2="126" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
  <line x1="160" y1="126" x2="620" y2="126" stroke="#059669" stroke-width="5" stroke-linecap="round" marker-end="url(#enFsArr)"/>

  <circle cx="160" cy="126" r="9" fill="#4f46e5" stroke="#ffffff" stroke-width="2.5"/>
  <text x="160" y="109" font-size="11" font-weight="800" fill="#4338ca" text-anchor="middle">نقطة البداية (SINCE)</text>
  <text x="160" y="152" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">since 2018 / since I was born</text>

  <rect x="318" y="98" width="164" height="22" rx="11" fill="#ecfdf5" stroke="#10b981"/>
  <text x="400" y="113" font-size="11" font-weight="800" fill="#065f46" text-anchor="middle">FOR = طول المدة (3 years)</text>

  <circle cx="628" cy="126" r="9" fill="#059669" stroke="#ffffff" stroke-width="2.5"/>
  <text x="628" y="109" font-size="11" font-weight="800" fill="#065f46" text-anchor="middle">NOW (الآن)</text>
  <text x="628" y="152" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">ما زال مستمراً</text>

  <!-- Comparison Columns -->
  <rect x="26" y="184" width="354" height="214" rx="10" fill="#ffffff" stroke="#818cf8" stroke-width="1.8"/>
  <rect x="26" y="184" width="354" height="32" rx="10" fill="#4338ca"/>
  <text x="203" y="205" font-size="13" font-weight="800" fill="#ffffff" text-anchor="middle">SINCE (مُنْذُ) — نقطة بداية الحدث</text>
  <text x="203" y="236" font-size="11" font-weight="700" fill="#3730a3" text-anchor="middle">تحدد متى بدأ الفعل في الماضي بالضبط:</text>
  <rect x="42" y="248" width="322" height="58" rx="8" fill="#eef2ff"/>
  <text x="203" y="268" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• since 8 o'clock • since Monday • since July</text>
  <text x="203" y="290" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• since 2019 • since yesterday • since I was ten</text>
  <rect x="42" y="318" width="322" height="64" rx="8" fill="#f8fafc" stroke="#c7d2fe"/>
  <text x="203" y="340" font-size="11.5" font-weight="800" fill="#4338ca" text-anchor="middle">I have lived in Ashby since I was born.</text>
  <text x="203" y="362" font-size="10.5" fill="#475569" text-anchor="middle">لديهم سكن في آشبي منذ أن ولدت (نقطة بداية)</text>

  <rect x="400" y="184" width="354" height="214" rx="10" fill="#ffffff" stroke="#34d399" stroke-width="1.8"/>
  <rect x="400" y="184" width="354" height="32" rx="10" fill="#059669"/>
  <text x="577" y="205" font-size="13" font-weight="800" fill="#ffffff" text-anchor="middle">FOR (لِمُدَّةِ) — طول الفترة الزمنية</text>
  <text x="577" y="236" font-size="11" font-weight="700" fill="#065f46" text-anchor="middle">تحسب عدد الساعات أو الأيام أو الشهور أو السنين:</text>
  <rect x="416" y="248" width="322" height="58" rx="8" fill="#ecfdf5"/>
  <text x="577" y="268" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• for ten minutes • for two hours • for five days</text>
  <text x="577" y="290" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• for three years • for ages • for a long time</text>
  <rect x="416" y="318" width="322" height="64" rx="8" fill="#f8fafc" stroke="#a7f3d0"/>
  <text x="577" y="340" font-size="11.5" font-weight="800" fill="#059669" text-anchor="middle">I have been in this school for three years.</text>
  <text x="577" y="362" font-size="10.5" fill="#475569" text-anchor="middle">أنا في هذه المدرسة لمدة ثلاث سنوات (مقدار المدة)</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#4338ca" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_past_simple_vs_continuous',
    currId: 3,
    lessonId: 267,
    lessonIds: [267, 269, 276, 313],
    chapterId: 190,
    title: 'الربط بين الماضي البسيط والمستمر (When & While — Past Simple vs Continuous)',
    category: 'الأزمنة الإنجليزية',
    formula: 'While / As + Past Continuous (was/were + V-ing), Past Simple (V2)  |  Past Continuous + when + Past Simple',
    summary: 'نستخدم الماضي المستمر للحدث الطويل الذي كان جارياً في الخلفية، ونستخدم الماضي البسيط للحدث المفاجئ القصير الذي قطعه، مع أدوات الربط (While / As) و(When / And).',
    keyPoints: [
      'يأتي بعد While و As زمن الماضي المستمر (was / were + V-ing) ثم الماضي البسيط.',
      'يأتي بعد When زمن الماضي البسيط (V2) الذي يقطع الحدث المستمر.',
      'انتبه لقواعد إضافة (ing): نحذف e الصامتة (write ➔ writing) ونضاعف الحرف الصحيح (swim ➔ swimming).',
      'أمثلة كتاب الطالب: Embarrassing Moments (ص 10) وJalal\'s Story (ص 21).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#fffbeb"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#d97706"/>
  <text x="390" y="38" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">Past Continuous + Past Simple (When &amp; While) — الربط الزمني بالماضي</text>

  <!-- Visual Wave & Interruption Diagram -->
  <rect x="26" y="64" width="728" height="148" rx="10" fill="#ffffff" stroke="#fde68a" stroke-width="1.8"/>
  <text x="390" y="88" font-size="13" font-weight="800" fill="#92400e" text-anchor="middle">نموذج الحدث الطويل المستمر والحدث القصير القاطع (Interrupted Action)</text>

  <!-- Long wavy action -->
  <path d="M 70 142 Q 110 120 150 142 T 230 142 T 310 142 T 390 142 T 470 142 T 550 142 T 630 142 T 710 142" fill="none" stroke="#0284c7" stroke-width="4" stroke-linecap="round"/>
  <text x="210" y="114" font-size="11.5" font-weight="800" fill="#0369a1" text-anchor="middle">1. Long Action (الحدث الطويل المستمر)</text>
  <text x="210" y="176" font-size="11" font-weight="700" fill="#0284c7" text-anchor="middle">Past Continuous: was / were + V-ing</text>

  <!-- Interruption X -->
  <line x1="470" y1="104" x2="470" y2="180" stroke="#dc2626" stroke-width="3" stroke-dasharray="5,4"/>
  <circle cx="470" cy="142" r="10" fill="#dc2626" stroke="#ffffff" stroke-width="2.5"/>
  <text x="470" y="146" font-size="11" font-weight="900" fill="#ffffff" text-anchor="middle">!</text>
  <text x="595" y="114" font-size="11.5" font-weight="800" fill="#b91c1c" text-anchor="middle">2. Short Action (الحدث القاطع)</text>
  <text x="595" y="176" font-size="11" font-weight="700" fill="#dc2626" text-anchor="middle">Past Simple: V2 (didn't + V1)</text>
  <text x="390" y="198" font-size="11" font-weight="800" fill="#1e293b" text-anchor="middle">Example: I was walking along the street when I slipped on a banana skin!</text>

  <!-- Rules Cards -->
  <rect x="26" y="226" width="354" height="172" rx="10" fill="#ffffff" stroke="#7dd3fc" stroke-width="1.8"/>
  <rect x="26" y="226" width="354" height="30" rx="10" fill="#0284c7"/>
  <text x="203" y="246" font-size="12.5" font-weight="800" fill="#ffffff" text-anchor="middle">قاعدة (While / As) = بينما</text>
  <text x="203" y="276" font-size="11.5" font-weight="800" fill="#0369a1" text-anchor="middle">While / As + (was/were + V-ing) , (V2)</text>
  <text x="203" y="302" font-size="10.8" fill="#334155" text-anchor="middle">• While I was reading, the phone rang.</text>
  <text x="203" y="324" font-size="10.8" fill="#334155" text-anchor="middle">• The phone rang while I was reading.</text>
  <rect x="42" y="340" width="322" height="44" rx="7" fill="#f0f9ff"/>
  <text x="203" y="360" font-size="10.5" font-weight="700" fill="#0c4a6e" text-anchor="middle">تذكّر: يتبع (While / As) دائماً زمن الماضي المستمر</text>
  <text x="203" y="376" font-size="10" fill="#475569" text-anchor="middle">مع (I, he, she, it) ➔ was  |  (you, we, they) ➔ were</text>

  <rect x="400" y="226" width="354" height="172" rx="10" fill="#ffffff" stroke="#fca5a5" stroke-width="1.8"/>
  <rect x="400" y="226" width="354" height="30" rx="10" fill="#dc2626"/>
  <text x="577" y="246" font-size="12.5" font-weight="800" fill="#ffffff" text-anchor="middle">قاعدة (When / And) = عندما</text>
  <text x="577" y="276" font-size="11.5" font-weight="800" fill="#b91c1c" text-anchor="middle">(was/were + V-ing) + when + (V2)</text>
  <text x="577" y="302" font-size="10.8" fill="#334155" text-anchor="middle">• We were driving when the car stopped.</text>
  <text x="577" y="324" font-size="10.8" fill="#334155" text-anchor="middle">• When Tom arrived, Jad was taking photos.</text>
  <rect x="416" y="340" width="322" height="44" rx="7" fill="#fef2f2"/>
  <text x="577" y="360" font-size="10.5" font-weight="700" fill="#7f1d1d" text-anchor="middle">تذكّر: يتبع (When) غالباً الفعل القصير في الماضي البسيط</text>
  <text x="577" y="376" font-size="10" fill="#475569" text-anchor="middle">الماضي البسيط: فعل منتظم (+ed) أو شاذ (go ➔ went)</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#b45309" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_used_to_changes',
    currId: 3,
    lessonId: 289,
    lessonIds: [289, 291, 315],
    chapterId: 192,
    title: 'قاعدة الاعتياد في الماضي (Used to: Past Habits vs Now)',
    category: 'الأزمنة الإنجليزية',
    formula: '(+) S + used to + V1  |  (-) S + didn\'t use to + V1  |  (?) Did + S + use to + V1?',
    summary: 'نستعمل (used to + مصدر) للتعبير عن عادات أو حالات كانت صحيحة في الماضي ولكنها تغيّرت في الحاضر؛ ويُحذف حرف (d) في النفي (didn\'t use to) والسؤال (Did ... use to).',
    keyPoints: [
      'الإثبات: الفاعل + used to + فعل مجرد (I used to be shy, but now I am confident).',
      'النفي: الفاعل + didn\'t use to + فعل مجرد (بدون d).',
      'السؤال: Did + الفاعل + use to + فعل مجرد؟ (بدون d).',
      'مقارنة الزمنين: في الشطر الثاني غالباً نستخدم (but now + Present Simple).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <defs>
    <marker id="enUtArr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,1 L9,5 L0,9 Z" fill="#d97706"/>
    </marker>
  </defs>
  <rect width="780" height="440" rx="12" fill="#fffbeb"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#b45309"/>
  <text x="390" y="38" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">USED TO — التعبير عن العادات والتغيرات في الماضي (الوحدة 3 • ص 35 و 114)</text>

  <!-- Past vs Now visual split -->
  <rect x="26" y="64" width="320" height="130" rx="10" fill="#ffffff" stroke="#f59e0b" stroke-width="1.8"/>
  <rect x="26" y="64" width="320" height="30" rx="10" fill="#d97706"/>
  <text x="186" y="84" font-size="12.5" font-weight="800" fill="#ffffff" text-anchor="middle">IN THE PAST (اعتاد في الماضي)</text>
  <text x="186" y="118" font-size="12" font-weight="800" fill="#92400e" text-anchor="middle">I used to play for my school team.</text>
  <text x="186" y="142" font-size="11.5" font-weight="700" fill="#334155" text-anchor="middle">Huda used to be very shy.</text>
  <text x="186" y="172" font-size="10.5" fill="#78350f" text-anchor="middle">عادة متكررة أو صفة في الماضي فقط</text>

  <line x1="354" y1="129" x2="424" y2="129" stroke="#d97706" stroke-width="3.5" marker-end="url(#enUtArr)"/>
  <text x="390" y="116" font-size="10.5" font-weight="800" fill="#b45309" text-anchor="middle">but now</text>

  <rect x="434" y="64" width="320" height="130" rx="10" fill="#ffffff" stroke="#10b981" stroke-width="1.8"/>
  <rect x="434" y="64" width="320" height="30" rx="10" fill="#059669"/>
  <text x="594" y="84" font-size="12.5" font-weight="800" fill="#ffffff" text-anchor="middle">NOW (تغيّر الحال الآن)</text>
  <text x="594" y="118" font-size="12" font-weight="800" fill="#065f46" text-anchor="middle">...but now I don't have time.</text>
  <text x="594" y="142" font-size="11.5" font-weight="700" fill="#334155" text-anchor="middle">...but now she is confident.</text>
  <text x="594" y="172" font-size="10.5" fill="#047857" text-anchor="middle">نستخدم المضارع البسيط بعد (but now)</text>

  <!-- 3 Forms -->
  <rect x="26" y="210" width="234" height="186" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.8"/>
  <rect x="26" y="210" width="234" height="30" rx="10" fill="#16a34a"/>
  <text x="143" y="230" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">(+) الإثبات Affirmative</text>
  <text x="143" y="264" font-size="12" font-weight="900" fill="#166534" text-anchor="middle">S + used to + V1</text>
  <rect x="38" y="280" width="210" height="98" rx="8" fill="#f0fdf4"/>
  <text x="143" y="302" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">He used to live in Basra.</text>
  <text x="143" y="324" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">They used to be quiet.</text>
  <text x="143" y="354" font-size="10" font-weight="800" fill="#15803d" text-anchor="middle">✔ حرف (d) موجود مع الإثبات</text>

  <rect x="273" y="210" width="234" height="186" rx="10" fill="#ffffff" stroke="#fca5a5" stroke-width="1.8"/>
  <rect x="273" y="210" width="234" height="30" rx="10" fill="#dc2626"/>
  <text x="390" y="230" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">(-) النفي Negative</text>
  <text x="390" y="264" font-size="12" font-weight="900" fill="#991b1b" text-anchor="middle">S + didn't use to + V1</text>
  <rect x="285" y="280" width="210" height="98" rx="8" fill="#fef2f2"/>
  <text x="390" y="302" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">I didn't use to like fish.</text>
  <text x="390" y="324" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">She didn't use to swim.</text>
  <text x="390" y="354" font-size="10" font-weight="800" fill="#b91c1c" text-anchor="middle">⚠ نحذف (d) لوجود didn't!</text>

  <rect x="520" y="210" width="234" height="186" rx="10" fill="#ffffff" stroke="#93c5fd" stroke-width="1.8"/>
  <rect x="520" y="210" width="234" height="30" rx="10" fill="#0284c7"/>
  <text x="637" y="230" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">(?) السؤال Question</text>
  <text x="637" y="264" font-size="11.5" font-weight="900" fill="#0369a1" text-anchor="middle">Did + S + use to + V1?</text>
  <rect x="532" y="280" width="210" height="98" rx="8" fill="#f0f9ff"/>
  <text x="637" y="302" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">Did you use to play tennis?</text>
  <text x="637" y="324" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">What did you use to do?</text>
  <text x="637" y="354" font-size="10" font-weight="800" fill="#0369a1" text-anchor="middle">⚠ نحذف (d) لوجود Did!</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#b45309" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_passive_voice_suite',
    referenceOnly: true,
    currId: 3,
    lessonId: 2965,
    lessonIds: [2964, 2965, 2966, 2967, 2969, 316],
    chapterId: 194,
    title: 'خريطة المبني للمجهول الشاملة (Active → Passive: Present, Past & Can)',
    category: 'الأزمنة الإنجليزية',
    formula: 'Present: Obj + is/are + P.P.  |  Past: Obj + was/were + P.P.  |  Modal: Obj + can/can\'t be + P.P.',
    summary: 'نستخدم المبني للمجهول عندما يكون الحدث أو المفعول به أهم من الفاعل؛ نحذف الفاعل ونبدأ بالمفعول به ثم نضيف فعل الكينونة المناسب للزمن متبوعاً بالتصريف الثالث للفعل (P.P.).',
    keyPoints: [
      'الخطوة 1: نضع المفعول به (Object) في بداية الجملة بدلاً من الفاعل.',
      'الخطوة 2: نختار فعل الكينونة (is/are للمضارع، was/were للماضي، can be/can\'t be مع الناقص).',
      'الخطوة 3: نحول الفعل الرئيسي إلى التصريف الثالث (P.P.) مثل: write ➔ written, send ➔ sent.',
      'أمثلة الوحدة 5: رحلة المقالة الصحفية من القاهرة إلى بغداد، واكتشاف التلفزيون والراديو والهواتف.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <defs>
    <marker id="enPassArr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,1 L9,5 L0,9 Z" fill="#7c3aed"/>
    </marker>
  </defs>
  <rect width="780" height="440" rx="12" fill="#f5f3ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#6d28d9"/>
  <text x="390" y="38" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">Active ➔ Passive Voice — المبني للمجهول في المضارع والماضي ومع Can (الوحدة 5)</text>

  <!-- Transformation Flow -->
  <rect x="26" y="64" width="728" height="114" rx="10" fill="#ffffff" stroke="#c4b5fd" stroke-width="1.8"/>
  <text x="390" y="85" font-size="12" font-weight="800" fill="#5b21b6" text-anchor="middle">خطوات التحويل الذهبية من المعلوم (Active) إلى المجهول (Passive)</text>

  <rect x="44" y="98" width="170" height="64" rx="8" fill="#fef2f2" stroke="#fca5a5"/>
  <text x="129" y="120" font-size="11" font-weight="800" fill="#991b1b" text-anchor="middle">Active (معلوم)</text>
  <text x="129" y="140" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="middle">A reporter writes</text>
  <text x="129" y="155" font-size="10.8" font-weight="800" fill="#dc2626" text-anchor="middle">an article.</text>

  <line x1="222" y1="130" x2="270" y2="130" stroke="#7c3aed" stroke-width="2.5" marker-end="url(#enPassArr)"/>

  <rect x="278" y="98" width="214" height="64" rx="8" fill="#eef2ff" stroke="#a5b4fc"/>
  <text x="385" y="118" font-size="11" font-weight="800" fill="#3730a3" text-anchor="middle">1. قدّم المفعول به + 2. أضف Be</text>
  <text x="385" y="138" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">An article + is / was / can be</text>
  <text x="385" y="155" font-size="10" fill="#4f46e5" text-anchor="middle">+ التصريف الثالث (P.P.)</text>

  <line x1="500" y1="130" x2="548" y2="130" stroke="#7c3aed" stroke-width="2.5" marker-end="url(#enPassArr)"/>

  <rect x="556" y="98" width="180" height="64" rx="8" fill="#ecfdf5" stroke="#6ee7b7"/>
  <text x="646" y="120" font-size="11" font-weight="800" fill="#065f46" text-anchor="middle">Passive (مجهول)</text>
  <text x="646" y="140" font-size="11" font-weight="800" fill="#047857" text-anchor="middle">An article is written</text>
  <text x="646" y="155" font-size="10" fill="#334155" text-anchor="middle">(by a reporter) in Cairo.</text>

  <!-- 3 Tense Columns -->
  <rect x="26" y="192" width="234" height="206" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.8"/>
  <rect x="26" y="192" width="234" height="32" rx="10" fill="#059669"/>
  <text x="143" y="213" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">1. Present Simple Passive</text>
  <text x="143" y="246" font-size="12" font-weight="900" fill="#065f46" text-anchor="middle">Obj + is / are + P.P.</text>
  <text x="143" y="274" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• It is sent by email to Baghdad.</text>
  <text x="143" y="296" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• The newspapers are printed</text>
  <text x="143" y="312" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">at night &amp; sold to readers.</text>
  <rect x="38" y="330" width="210" height="54" rx="7" fill="#ecfdf5"/>
  <text x="143" y="352" font-size="10.2" font-weight="800" fill="#047857" text-anchor="middle">is للمفرد  |  are للجمع</text>
  <text x="143" y="370" font-size="10" fill="#334155" text-anchor="middle">يصف خطوات عمل متكرر (ص 51)</text>

  <rect x="273" y="192" width="234" height="206" rx="10" fill="#ffffff" stroke="#93c5fd" stroke-width="1.8"/>
  <rect x="273" y="192" width="234" height="32" rx="10" fill="#0284c7"/>
  <text x="390" y="213" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">2. Past Simple Passive</text>
  <text x="390" y="246" font-size="12" font-weight="900" fill="#0369a1" text-anchor="middle">Obj + was / were + P.P.</text>
  <text x="390" y="274" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• Television was invented by</text>
  <text x="390" y="290" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">John Baird in 1926.</text>
  <text x="390" y="312" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• Signals were sent by radio.</text>
  <rect x="285" y="330" width="210" height="54" rx="7" fill="#f0f9ff"/>
  <text x="390" y="352" font-size="10.2" font-weight="800" fill="#0369a1" text-anchor="middle">was للمفرد  |  were للجمع</text>
  <text x="390" y="370" font-size="10" fill="#334155" text-anchor="middle">يصف الاختراعات والأحداث الماضية (ص 52)</text>

  <rect x="520" y="192" width="234" height="206" rx="10" fill="#ffffff" stroke="#d8b4fe" stroke-width="1.8"/>
  <rect x="520" y="192" width="234" height="32" rx="10" fill="#7c3aed"/>
  <text x="637" y="213" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">3. Passive with Can / Can't</text>
  <text x="637" y="246" font-size="11.5" font-weight="900" fill="#5b21b6" text-anchor="middle">Obj + can / can't + be + P.P.</text>
  <text x="637" y="274" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• Mobile phones can be used</text>
  <text x="637" y="290" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">almost anywhere.</text>
  <text x="637" y="312" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• Landlines can't be carried.</text>
  <rect x="532" y="330" width="210" height="54" rx="7" fill="#faf5ff"/>
  <text x="637" y="352" font-size="10.2" font-weight="800" fill="#6d28d9" text-anchor="middle">بعد can / can't نضع (be + P.P.)</text>
  <text x="637" y="370" font-size="10" fill="#334155" text-anchor="middle">يصف الإمكانية والقدرة بالمجهول (ص 53)</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#6d28d9" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_future_going_to_when',
    referenceOnly: true,
    currId: 3,
    lessonId: 2986,
    lessonIds: [2986, 2987, 2988, 2989, 3002, 317],
    chapterId: 195,
    title: 'المستقبل المخطط له مع When والعروض بـ Will (be going to + When & I\'ll)',
    category: 'الأزمنة الإنجليزية',
    formula: 'S + am/is/are + going to + V1  |  When + Present Simple, S + be going to + V1  |  Offers: I\'ll + V1',
    summary: 'نستخدم (be going to + V1) للتعبير عن الخطط والنيات المستقبلية المحددة أو التنبؤ بدليل واضح، وعند ربطها بجملة (when) نضع الفعل بعد when في زمن المضارع البسيط؛ أما العروض التطوعية فنستخدم لها (I will / I\'ll + V1).',
    keyPoints: [
      'صيغة التخطيط المستقبلي: I am / He-She is / You-We-They are + going to + V1.',
      'قاعدة مهمة (ص 67): بعد أداة الربط (When) نستخدم المضارع البسيط وليس المستقبل (When I finish school, I am going to...).',
      'التنبؤ بدليل ملموس: Look at the black clouds! It is going to rain.',
      'تقديم العروض والوعود الفورية (الوحدة 7): I\'ll bring some water / I will help.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0f9ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0369a1"/>
  <text x="390" y="38" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">Future: be going to + When &amp; Offers with (I'll) — المستقبل (الوحدة 6 و 7)</text>

  <!-- 3 Main Cards -->
  <rect x="26" y="66" width="234" height="218" rx="10" fill="#ffffff" stroke="#7dd3fc" stroke-width="1.8"/>
  <rect x="26" y="66" width="234" height="32" rx="10" fill="#0284c7"/>
  <text x="143" y="87" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">1. Future Plans (be going to)</text>
  <text x="143" y="118" font-size="11.5" font-weight="900" fill="#0369a1" text-anchor="middle">am / is / are + going to + V1</text>
  <text x="143" y="142" font-size="10.5" fill="#334155" text-anchor="middle">• خطط مستقبلية مسبقة (Career Plans)</text>
  <text x="143" y="164" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">Firas is going to be a zoologist.</text>
  <text x="143" y="186" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">Halla is going to be a doctor.</text>
  <rect x="38" y="204" width="210" height="64" rx="7" fill="#f0f9ff"/>
  <text x="143" y="224" font-size="10.5" font-weight="800" fill="#0c4a6e" text-anchor="middle">التنبؤ بدليل حاضر:</text>
  <text x="143" y="244" font-size="10.5" font-weight="700" fill="#0369a1" text-anchor="middle">Jad is going to miss the bus!</text>
  <text x="143" y="260" font-size="9.8" fill="#475569" text-anchor="middle">نفي: isn't / aren't going to</text>

  <rect x="273" y="66" width="234" height="218" rx="10" fill="#ffffff" stroke="#a5b4fc" stroke-width="1.8"/>
  <rect x="273" y="66" width="234" height="32" rx="10" fill="#4f46e5"/>
  <text x="390" y="87" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">2. Time Clause with (When)</text>
  <text x="390" y="118" font-size="11.2" font-weight="900" fill="#3730a3" text-anchor="middle">When + Present Simple, be going to</text>
  <text x="390" y="142" font-size="10.5" fill="#334155" text-anchor="middle">• شرط مستقبلي يبدأ بـ (عندما):</text>
  <text x="390" y="166" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">When I finish school,</text>
  <text x="390" y="184" font-size="10.5" font-weight="700" fill="#4338ca" text-anchor="middle">I'm going to study engineering.</text>
  <rect x="285" y="204" width="210" height="64" rx="7" fill="#fef2f2" stroke="#fca5a5"/>
  <text x="390" y="224" font-size="10.5" font-weight="800" fill="#991b1b" text-anchor="middle">تنبيه وزاري مهم جداً:</text>
  <text x="390" y="243" font-size="10.2" font-weight="700" fill="#b91c1c" text-anchor="middle">✗ When I will finish (خطأ)</text>
  <text x="390" y="260" font-size="10.2" font-weight="800" fill="#15803d" text-anchor="middle">✓ When I finish (مضارع بسيط)</text>

  <rect x="520" y="66" width="234" height="218" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.8"/>
  <rect x="520" y="66" width="234" height="32" rx="10" fill="#16a34a"/>
  <text x="637" y="87" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">3. Making Offers (I will / I'll)</text>
  <text x="637" y="118" font-size="11.5" font-weight="900" fill="#166534" text-anchor="middle">I'll + V1 (infinitive)</text>
  <text x="637" y="142" font-size="10.5" fill="#334155" text-anchor="middle">• عرض المساعدة الفوري (ص 73):</text>
  <text x="637" y="166" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">I'll bring some cakes.</text>
  <text x="637" y="186" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">I'll clean the classroom.</text>
  <rect x="532" y="204" width="210" height="64" rx="7" fill="#f0fdf4"/>
  <text x="637" y="224" font-size="10.5" font-weight="800" fill="#065f46" text-anchor="middle">التعبير عن المهارة (ص 67):</text>
  <text x="637" y="244" font-size="10.5" font-weight="700" fill="#047857" text-anchor="middle">good at + (V-ing / Noun)</text>
  <text x="637" y="260" font-size="9.8" fill="#334155" text-anchor="middle">She's good at drawing &amp; maths.</text>

  <!-- Bottom Practice Bar -->
  <rect x="26" y="298" width="728" height="98" rx="10" fill="#ffffff" stroke="#bae6fd" stroke-width="1.6"/>
  <text x="390" y="322" font-size="12.5" font-weight="800" fill="#0369a1" text-anchor="middle">مقارنة سريعة للامتحان (Exam Quick Check)</text>
  <text x="732" y="350" font-size="11.2" font-weight="700" fill="#1e293b" text-anchor="end">• التخطيط والنية المسبقة (قرار قبل الكلام) ⟵ be going to: I'm going to visit my uncle tomorrow.</text>
  <text x="732" y="376" font-size="11.2" font-weight="700" fill="#1e293b" text-anchor="end">• عرض المساعدة أو الوعد لحظة الكلام ⟵ I'll (will): Don't worry, I'll carry that heavy bag for you.</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },

  // =====================================================================
  // ثانياً: القواعد والوظائف اللغوية (6 لوحات متجهية)
  // =====================================================================
  {
    id: 'diag_en_possessive_s_likes_who',
    referenceOnly: true,
    currId: 3,
    lessonId: 261,
    lessonIds: [261, 262, 264, 2981, 2984, 313],
    chapterId: 190,
    title: 'الملكية (\'s) وأفعال التفضيل وجمل الوصل بـ Who (Possessive \'s, Likes & Who)',
    category: 'القواعد والوظائف',
    formula: 'Singular: boy\'s  •  Plural: boys\'  •  Irregular: children\'s  |  like/enjoy/hate + V-ing  |  A person who + V',
    summary: 'تجمع هذه اللوحة قواعد الوحدة الأولى والسادسة الأساسية: مواضع الفاصلة العليا للتملك، صيغة الأفعال المتبوعة بـ (V-ing) للتعبير عن الميول، وتعريف الأشخاص والمهن بضمير الوصل (who).',
    keyPoints: [
      'المفرد: نضيف (\'s) قبل الجمع مثل (the boy\'s bag, the school\'s magazine).',
      'الجمع المنتهي بـ s: نضع الفاصلة بعد s فقط مثل (the boys\' bags, the teachers\' room).',
      'أفعال (like, love, enjoy, hate, dislike, avoid) يتبعها (V-ing) أو اسم.',
      'ضمير الوصل (who) يربط الشخص أو المهنة بوصفه (A firefighter is someone who puts out fires).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#eef2ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#4f46e5"/>
  <text x="390" y="38" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">Possessive 's  •  Likes &amp; Dislikes (+V-ing)  •  Relative Pronoun (who)</text>

  <!-- Col 1: Possessive 's -->
  <rect x="24" y="66" width="236" height="332" rx="10" fill="#ffffff" stroke="#a5b4fc" stroke-width="1.8"/>
  <rect x="24" y="66" width="236" height="32" rx="10" fill="#4338ca"/>
  <text x="142" y="87" font-size="12.5" font-weight="800" fill="#ffffff" text-anchor="middle">1. Possessive ('s / s')</text>

  <rect x="38" y="112" width="208" height="78" rx="8" fill="#eef2ff" stroke="#c7d2fe"/>
  <text x="142" y="132" font-size="11.5" font-weight="800" fill="#3730a3" text-anchor="middle">المفرد Singular: ( 's )</text>
  <text x="142" y="152" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">the boy's bag (حقيبة ولد واحد)</text>
  <text x="142" y="172" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">the school's magazine</text>

  <rect x="38" y="202" width="208" height="78" rx="8" fill="#f0fdf4" stroke="#bbf7d0"/>
  <text x="142" y="222" font-size="11.5" font-weight="800" fill="#065f46" text-anchor="middle">الجمع المنتظم Plural: ( s' )</text>
  <text x="142" y="242" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">the boys' bags (حقائب الأولاد)</text>
  <text x="142" y="262" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">the teachers' room</text>

  <rect x="38" y="292" width="208" height="86" rx="8" fill="#fffbeb" stroke="#fde68a"/>
  <text x="142" y="312" font-size="11.5" font-weight="800" fill="#92400e" text-anchor="middle">الجمع الشاذ Irregular: ( 's )</text>
  <text x="142" y="332" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">the children's room</text>
  <text x="142" y="350" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">the men's / women's team</text>
  <text x="142" y="368" font-size="9.8" fill="#78350f" text-anchor="middle">(لا ينتهي بـ s لذا نضع 's)</text>

  <!-- Col 2: Likes & Dislikes -->
  <rect x="272" y="66" width="236" height="332" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.8"/>
  <rect x="272" y="66" width="236" height="32" rx="10" fill="#059669"/>
  <text x="390" y="87" font-size="12.5" font-weight="800" fill="#ffffff" text-anchor="middle">2. Likes &amp; Dislikes</text>

  <rect x="286" y="112" width="208" height="50" rx="8" fill="#ecfdf5" stroke="#6ee7b7"/>
  <text x="390" y="133" font-size="11.5" font-weight="900" fill="#065f46" text-anchor="middle">Verb + ( V-ing / Noun )</text>
  <text x="390" y="151" font-size="10" fill="#047857" text-anchor="middle">تُتبع هذه الأفعال بمصدر مضاف له ing</text>

  <text x="390" y="186" font-size="11.5" font-weight="800" fill="#15803d" text-anchor="middle">😊 أفعال الإعجاب (Positive):</text>
  <text x="390" y="206" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">love • like • enjoy</text>
  <text x="390" y="226" font-size="10.5" fill="#334155" text-anchor="middle">I love swimming. / I enjoy reading.</text>

  <line x1="292" y1="244" x2="488" y2="244" stroke="#e2e8f0"/>

  <text x="390" y="268" font-size="11.5" font-weight="800" fill="#b91c1c" text-anchor="middle">😕 عدم الإعجاب (Negative):</text>
  <text x="390" y="288" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">dislike • hate • avoid</text>
  <text x="390" y="308" font-size="10.5" fill="#334155" text-anchor="middle">I don't like getting up early.</text>
  <text x="390" y="328" font-size="10.5" fill="#334155" text-anchor="middle">He hates waiting in queues.</text>

  <rect x="286" y="344" width="208" height="36" rx="6" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="390" y="366" font-size="10.2" font-weight="800" fill="#065f46" text-anchor="middle">تنبيه: doesn't / don't like + V-ing</text>

  <!-- Col 3: Relative Clause Who -->
  <rect x="520" y="66" width="236" height="332" rx="10" fill="#ffffff" stroke="#7dd3fc" stroke-width="1.8"/>
  <rect x="520" y="66" width="236" height="32" rx="10" fill="#0284c7"/>
  <text x="638" y="87" font-size="12.5" font-weight="800" fill="#ffffff" text-anchor="middle">3. Relative Pronoun (who)</text>

  <rect x="534" y="112" width="208" height="58" rx="8" fill="#f0f9ff" stroke="#bae6fd"/>
  <text x="638" y="133" font-size="11.5" font-weight="900" fill="#0369a1" text-anchor="middle">Person + who + Verb ...</text>
  <text x="638" y="153" font-size="10.2" fill="#0c4a6e" text-anchor="middle">تُستخدم (who) لوصف العاقل والمهن</text>

  <text x="638" y="196" font-size="11" font-weight="800" fill="#1e293b" text-anchor="middle">• I like people who are polite.</text>
  <text x="638" y="218" font-size="10.5" fill="#475569" text-anchor="middle">أحب الأشخاص الذين هم مهذبون</text>

  <text x="638" y="250" font-size="11" font-weight="800" fill="#1e293b" text-anchor="middle">• I don't like people who tell lies.</text>
  <text x="638" y="272" font-size="10.5" fill="#475569" text-anchor="middle">لا أحب الأشخاص الذين يكذبون</text>

  <rect x="534" y="294" width="208" height="84" rx="8" fill="#eef2ff" stroke="#c7d2fe"/>
  <text x="638" y="314" font-size="11" font-weight="800" fill="#4338ca" text-anchor="middle">تعريف المهن (الوحدة 6):</text>
  <text x="638" y="336" font-size="10.3" font-weight="700" fill="#1e293b" text-anchor="middle">A pilot is someone who flies</text>
  <text x="638" y="352" font-size="10.3" font-weight="700" fill="#1e293b" text-anchor="middle">an aeroplane.</text>
  <text x="638" y="370" font-size="9.8" fill="#4338ca" text-anchor="middle">(is someone / a person who + V-s)</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#4338ca" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_advice_obligation_modals',
    referenceOnly: true,
    currId: 3,
    lessonId: 3006,
    lessonIds: [265, 272, 2982, 3005, 3006, 3007, 3009, 313, 318],
    chapterId: 196,
    title: 'مقياس الأفعال الناقصة: النصيحة والإلزام والاحتمال (Should, Must, Have to, May & Might)',
    category: 'القواعد والوظائف',
    formula: 'Possibility: may/might  <  Advice: should/shouldn\'t  <  Job Duty: have/has to  <  Strict Rule: must/mustn\'t',
    summary: 'مقياس متدرج يوضح الفرق الدقيق في القوة الإلزامية بين الاحتمال (May / Might)، والنصيحة (Should / Shouldn\'t)، والواجب المهني (Have to / Has to / Had to)، والقوانين الصارمة (Must / Mustn\'t) وصيغ الأمر والنهي البيئية.',
    keyPoints: [
      'جميع الأفعال الناقصة (should, must, may, might, have to) يتبعها فعل مجرد (V1).',
      'Should / Shouldn\'t للنصيحة الودية (Aunt Sally والحفاظ على اللياقة).',
      'Must / Mustn\'t للقوانين الصارمة وحماية الأنهار، وHave to / Has to للواجب المهني (ماضيها had to).',
      'May / Might للاحتمالية في المستقبل (الاحتباس الحراري: Sea levels may rise).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#047857"/>
  <text x="390" y="38" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">Modals Strength Meter — مقياس قوة الأفعال الناقصة (+ Infinitive V1)</text>

  <!-- Strength Meter Bar -->
  <rect x="30" y="64" width="720" height="34" rx="17" fill="#e2e8f0"/>
  <rect x="30" y="64" width="180" height="34" rx="17" fill="#0284c7"/>
  <text x="120" y="86" font-size="11.5" font-weight="800" fill="#ffffff" text-anchor="middle">25% احتمال May/Might</text>
  <rect x="210" y="64" width="180" height="34" fill="#16a34a"/>
  <text x="300" y="86" font-size="11.5" font-weight="800" fill="#ffffff" text-anchor="middle">55% نصيحة Should</text>
  <rect x="390" y="64" width="180" height="34" fill="#d97706"/>
  <text x="480" y="86" font-size="11.5" font-weight="800" fill="#ffffff" text-anchor="middle">80% واجب Have to</text>
  <rect x="570" y="64" width="180" height="34" rx="17" fill="#dc2626"/>
  <text x="660" y="86" font-size="11.5" font-weight="800" fill="#ffffff" text-anchor="middle">100% إلزام Must</text>

  <!-- 4 Cards -->
  <rect x="24" y="112" width="174" height="218" rx="10" fill="#ffffff" stroke="#7dd3fc" stroke-width="1.8"/>
  <text x="111" y="136" font-size="13" font-weight="900" fill="#0369a1" text-anchor="middle">May / Might</text>
  <text x="111" y="156" font-size="10.5" font-weight="700" fill="#475569" text-anchor="middle">الاحتمالية غير المؤكدة</text>
  <line x1="38" y1="168" x2="184" y2="168" stroke="#e2e8f0"/>
  <text x="111" y="190" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">The earth may get</text>
  <text x="111" y="206" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">warmer.</text>
  <text x="111" y="232" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">Sea levels might rise.</text>
  <rect x="36" y="256" width="150" height="58" rx="7" fill="#f0f9ff"/>
  <text x="111" y="276" font-size="10" font-weight="800" fill="#0369a1" text-anchor="middle">لا تعني التأكيد</text>
  <text x="111" y="294" font-size="9.8" fill="#334155" text-anchor="middle">النفي: may not / might not</text>

  <rect x="208" y="112" width="174" height="218" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.8"/>
  <text x="295" y="136" font-size="13" font-weight="900" fill="#15803d" text-anchor="middle">Should / Shouldn't</text>
  <text x="295" y="156" font-size="10.5" font-weight="700" fill="#475569" text-anchor="middle">إعطاء النصيحة والإرشاد</text>
  <line x1="222" y1="168" x2="368" y2="168" stroke="#e2e8f0"/>
  <text x="295" y="190" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">You should take</text>
  <text x="295" y="206" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">exercise regularly.</text>
  <text x="295" y="232" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">You shouldn't eat</text>
  <text x="295" y="248" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">too many sweets.</text>
  <rect x="220" y="264" width="150" height="50" rx="7" fill="#f0fdf4"/>
  <text x="295" y="284" font-size="10" font-weight="800" fill="#166534" text-anchor="middle">اختيار حسن (نصيحة)</text>
  <text x="295" y="302" font-size="9.8" fill="#334155" text-anchor="middle">الوحدة 1 و 2 و 7</text>

  <rect x="392" y="112" width="174" height="218" rx="10" fill="#ffffff" stroke="#fde68a" stroke-width="1.8"/>
  <text x="479" y="136" font-size="13" font-weight="900" fill="#b45309" text-anchor="middle">Have / Has / Had to</text>
  <text x="479" y="156" font-size="10.5" font-weight="700" fill="#475569" text-anchor="middle">الواجب المهني والضرورة</text>
  <line x1="406" y1="168" x2="552" y2="168" stroke="#e2e8f0"/>
  <text x="479" y="190" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">A vet has to examine</text>
  <text x="479" y="206" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">sick animals.</text>
  <text x="479" y="232" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">I had to clean up.</text>
  <rect x="404" y="256" width="150" height="58" rx="7" fill="#fffbeb"/>
  <text x="479" y="276" font-size="10" font-weight="800" fill="#92400e" text-anchor="middle">النفي: don't/doesn't</text>
  <text x="479" y="294" font-size="9.8" fill="#334155" text-anchor="middle">have to (ليس ضرورياً)</text>

  <rect x="576" y="112" width="178" height="218" rx="10" fill="#ffffff" stroke="#fca5a5" stroke-width="1.8"/>
  <text x="665" y="136" font-size="13" font-weight="900" fill="#b91c1c" text-anchor="middle">Must / Mustn't</text>
  <text x="665" y="156" font-size="10.5" font-weight="700" fill="#475569" text-anchor="middle">الإلزام والمنع الصارم</text>
  <line x1="590" y1="168" x2="740" y2="168" stroke="#e2e8f0"/>
  <text x="665" y="190" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">We must protect</text>
  <text x="665" y="206" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">our rivers &amp; trees.</text>
  <text x="665" y="232" font-size="10.5" font-weight="700" fill="#b91c1c" text-anchor="middle">You mustn't throw</text>
  <text x="665" y="248" font-size="10.5" font-weight="700" fill="#b91c1c" text-anchor="middle">rubbish in rivers.</text>
  <rect x="588" y="264" width="154" height="50" rx="7" fill="#fef2f2"/>
  <text x="665" y="284" font-size="10" font-weight="800" fill="#991b1b" text-anchor="middle">قانون / خطر / منع قطعي</text>
  <text x="665" y="302" font-size="9.8" fill="#334155" text-anchor="middle">يوازيها: Do / Don't + V1</text>

  <!-- Bottom Imperative Note -->
  <rect x="24" y="344" width="730" height="56" rx="9" fill="#ffffff" stroke="#a7f3d0" stroke-width="1.6"/>
  <text x="390" y="368" font-size="11.8" font-weight="800" fill="#065f46" text-anchor="middle">صيغ التوجيه البيئي (Environmental Imperatives - ص 78):  Do (افعل): Save water!  •  Don't (لا تفعل): Don't drop litter!</text>
  <text x="390" y="388" font-size="10.5" fill="#475569" text-anchor="middle">القاعدة الذهبية: لا نضع (to) بعد should / must / may / might بل الفعل المجرد مباشرةً (يجب أن يكون V1).</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#047857" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_quantifiers_healthy_diet',
    referenceOnly: true,
    currId: 3,
    lessonId: 273,
    lessonIds: [272, 273, 274, 275, 280, 314],
    chapterId: 191,
    title: 'محددات الكمية والغذاء الصحي والتكرار (Quantifiers, Diet & Frequency)',
    category: 'القواعد والوظائف',
    formula: 'Countable: too many / a few  |  Uncountable: too much / a little  |  Both: a lot of  |  How often...?',
    summary: 'تميّز هذه اللوحة بين الأسماء المعدودة (تُجمع بـ s) وغير المعدودة (لا تُجمع وتعامل معاملة المفرد) عند استخدام محددات الكمية في الوحدة الثانية، مع الهرم الغذائي وتعبيرات التكرار وصيغة الرغبة (want + pronoun + to + V1).',
    keyPoints: [
      'المعدود (Countable): نستخدم معه (too many = كثير جداً) و(a few = قليل) مثل: sweets, biscuits, apples.',
      'غير المعدود (Uncountable): نستخدم معه (too much = كثير جداً) و(a little = قليل) مثل: sugar, salt, meat, water.',
      'A lot of تُستخدم مع المعدود وغير المعدود (a lot of fruit / a lot of vegetables).',
      'السؤال عن التكرار: (How often...?) والإجابة بـ (once / twice / three times a week / every day).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#ecfdf5"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#059669"/>
  <text x="390" y="38" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">Quantifiers (Countable vs Uncountable) &amp; Healthy Diet — الوحدة 2 (ص 18 و 112)</text>

  <!-- Countable vs Uncountable -->
  <rect x="26" y="66" width="354" height="202" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.8"/>
  <rect x="26" y="66" width="354" height="30" rx="10" fill="#16a34a"/>
  <text x="203" y="86" font-size="12.5" font-weight="800" fill="#ffffff" text-anchor="middle">Countable Nouns (الأسماء المعدودة)</text>
  <text x="203" y="116" font-size="12" font-weight="900" fill="#166534" text-anchor="middle">too many (كثير جداً)  •  a few (قليل)</text>
  <rect x="40" y="130" width="326" height="60" rx="8" fill="#f0fdf4"/>
  <text x="203" y="150" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• too many sweets / crisps / biscuits</text>
  <text x="203" y="172" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• a few apples / eggs / bottles of water</text>
  <text x="203" y="216" font-size="10.8" font-weight="700" fill="#15803d" text-anchor="middle">✔ تقبل الجمع (s) ويُمكن عدّها (1, 2, 3...)</text>
  <text x="203" y="242" font-size="10.2" fill="#475569" text-anchor="middle">Don't eat too many sweets! Eat a few biscuits.</text>

  <rect x="400" y="66" width="354" height="202" rx="10" fill="#ffffff" stroke="#7dd3fc" stroke-width="1.8"/>
  <rect x="400" y="66" width="354" height="30" rx="10" fill="#0284c7"/>
  <text x="577" y="86" font-size="12.5" font-weight="800" fill="#ffffff" text-anchor="middle">Uncountable Nouns (غير المعدودة)</text>
  <text x="577" y="116" font-size="12" font-weight="900" fill="#0369a1" text-anchor="middle">too much (كثير جداً)  •  a little (قليل)</text>
  <rect x="414" y="130" width="326" height="60" rx="8" fill="#f0f9ff"/>
  <text x="577" y="150" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• too much sugar / salt / fat / butter</text>
  <text x="577" y="172" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• a little meat / cheese / water / milk</text>
  <text x="577" y="216" font-size="10.8" font-weight="700" fill="#0369a1" text-anchor="middle">✔ لا تُجمع بـ (s) وتُعامل معاملة المفرد</text>
  <text x="577" y="242" font-size="10.2" fill="#475569" text-anchor="middle">Too much sugar is bad for your teeth.</text>

  <!-- Shared A lot of + Frequency + Want Pattern -->
  <rect x="26" y="280" width="234" height="118" rx="10" fill="#ffffff" stroke="#c4b5fd" stroke-width="1.6"/>
  <text x="143" y="304" font-size="12" font-weight="800" fill="#6d28d9" text-anchor="middle">المشترك: A lot of (كثير من)</text>
  <text x="143" y="328" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">تصلح للمعدود وغير المعدود معاً:</text>
  <text x="143" y="350" font-size="10.5" fill="#475569" text-anchor="middle">• a lot of fruit and vegetables</text>
  <text x="143" y="370" font-size="10.5" fill="#475569" text-anchor="middle">• a lot of water / exercises</text>

  <rect x="273" y="280" width="234" height="118" rx="10" fill="#ffffff" stroke="#fde68a" stroke-width="1.6"/>
  <text x="390" y="304" font-size="12" font-weight="800" fill="#b45309" text-anchor="middle">التكرار (How often...?)</text>
  <text x="390" y="328" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">once (مرة) • twice (مرتان)</text>
  <text x="390" y="350" font-size="10.5" fill="#475569" text-anchor="middle">three times a week • every day</text>
  <text x="390" y="370" font-size="10" fill="#92400e" text-anchor="middle">How often do you brush your teeth?</text>

  <rect x="520" y="280" width="234" height="118" rx="10" fill="#ffffff" stroke="#a5b4fc" stroke-width="1.6"/>
  <text x="637" y="304" font-size="11.5" font-weight="800" fill="#4338ca" text-anchor="middle">صيغة الرغبة والتوجيه (Want)</text>
  <text x="637" y="328" font-size="10.5" font-weight="800" fill="#1e293b" text-anchor="middle">want + (me/him/us) + to + V1</text>
  <text x="637" y="350" font-size="10.3" fill="#475569" text-anchor="middle">He wants me to play with him.</text>
  <text x="637" y="370" font-size="10" fill="#4338ca" text-anchor="middle">الأوجاع: have a headache / earache</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#059669" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_sports_verbs_play_go_do',
    currId: 3,
    lessonId: 283,
    lessonIds: [283, 284, 285, 286, 287, 288, 291, 314],
    chapterId: 192,
    title: 'خريطة أفعال الرياضات الثلاثة (Sports Verbs: Play, Go, Do)',
    category: 'القواعد والوظائف',
    formula: 'PLAY (ball/team: football, tennis)  |  GO (-ing: swimming, cycling)  |  DO (individual: judo, karate, athletics)',
    summary: 'تصنّف الرياضات في الإنجليزية حسب الفعل المصاحب لها إلى ثلاث مجموعات: (Play) لرياضات الكرة والفرق، و(Go) للأنشطة المنتهية بـ ing، و(Do) للرياضات القتالية والفردية الخالية من الكرة وing.',
    keyPoints: [
      'PLAY: للرياضات الجماعية أو التي تُلعب بالكرة (football, basketball, tennis, volleyball, table tennis).',
      'GO: للأنشطة الفردية المنتهية بـ (-ing) غالباً وتُمارس بالانتقال (swimming, cycling, horse-riding, sailing, running).',
      'DO: للرياضات الفردية والقتالية وألعاب القوى (judo, karate, gymnastics, athletics, boxing).',
      'انتبه لتصريف الفعل حسب الزمن والفاعل: (He goes swimming / She did judo yesterday).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#fffbeb"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#d97706"/>
  <text x="390" y="38" font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">Sports Verbs: PLAY  •  GO  •  DO — أفعال الرياضات والألعاب (الوحدة 3 • ص 28 و 113)</text>

  <!-- PLAY -->
  <rect x="24" y="66" width="236" height="248" rx="10" fill="#ffffff" stroke="#818cf8" stroke-width="2"/>
  <rect x="24" y="66" width="236" height="34" rx="10" fill="#4f46e5"/>
  <text x="142" y="88" font-size="14" font-weight="900" fill="#ffffff" text-anchor="middle">⚽ PLAY (يلعب)</text>
  <text x="142" y="118" font-size="11.5" font-weight="800" fill="#3730a3" text-anchor="middle">ألعاب الكرة والفرق والمضرب</text>
  <rect x="38" y="132" width="208" height="122" rx="8" fill="#eef2ff"/>
  <text x="142" y="154" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• play football / basketball</text>
  <text x="142" y="176" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• play volleyball / tennis</text>
  <text x="142" y="198" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• play table tennis / chess</text>
  <text x="142" y="220" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• play badminton / golf</text>
  <text x="142" y="242" font-size="10" font-weight="800" fill="#4338ca" text-anchor="middle">(كرة أو مضرب أو رقعة ومنافسة)</text>
  <text x="142" y="286" font-size="10.8" font-weight="700" fill="#334155" text-anchor="middle">They play basketball on Fridays.</text>

  <!-- GO -->
  <rect x="272" y="66" width="236" height="248" rx="10" fill="#ffffff" stroke="#7dd3fc" stroke-width="2"/>
  <rect x="272" y="66" width="236" height="34" rx="10" fill="#0284c7"/>
  <text x="390" y="88" font-size="14" font-weight="900" fill="#ffffff" text-anchor="middle">🏊 GO (يذهب لـ)</text>
  <text x="390" y="118" font-size="11.5" font-weight="800" fill="#0369a1" text-anchor="middle">الرياضات المنتهية بـ (-ing)</text>
  <rect x="286" y="132" width="208" height="122" rx="8" fill="#f0f9ff"/>
  <text x="390" y="154" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• go swimming (السباحة)</text>
  <text x="390" y="176" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• go cycling (ركوب الدراجات)</text>
  <text x="390" y="198" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• go horse-riding (الفروسية)</text>
  <text x="390" y="220" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• go sailing / skiing / running</text>
  <text x="390" y="242" font-size="10" font-weight="800" fill="#0369a1" text-anchor="middle">(انتقال وحركة + ينتهي بـ ing)</text>
  <text x="390" y="286" font-size="10.8" font-weight="700" fill="#334155" text-anchor="middle">We went swimming last weekend.</text>

  <!-- DO -->
  <rect x="520" y="66" width="236" height="248" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="2"/>
  <rect x="520" y="66" width="236" height="34" rx="10" fill="#059669"/>
  <text x="638" y="88" font-size="14" font-weight="900" fill="#ffffff" text-anchor="middle">🥋 DO (يمارس)</text>
  <text x="638" y="118" font-size="11.5" font-weight="800" fill="#065f46" text-anchor="middle">الفردية والقتالية (بلا كرة ولا ing)</text>
  <rect x="534" y="132" width="208" height="122" rx="8" fill="#ecfdf5"/>
  <text x="638" y="154" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• do judo (الجودو)</text>
  <text x="638" y="176" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• do karate (الكاراتيه)</text>
  <text x="638" y="198" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• do gymnastics (الجمباز)</text>
  <text x="638" y="220" font-size="11" font-weight="700" fill="#1e293b" text-anchor="middle">• do athletics (ألعاب القوى)</text>
  <text x="638" y="242" font-size="10" font-weight="800" fill="#047857" text-anchor="middle">(مهارات بدنية فردية أو قتالية)</text>
  <text x="638" y="286" font-size="10.8" font-weight="700" fill="#334155" text-anchor="middle">She does judo at the sports centre.</text>

  <!-- Sports Centre & Results Bar -->
  <rect x="24" y="328" width="732" height="70" rx="10" fill="#ffffff" stroke="#fde68a" stroke-width="1.6"/>
  <text x="390" y="352" font-size="12" font-weight="800" fill="#92400e" text-anchor="middle">مصطلحات المركز الرياضي والنتائج (ص 29–33): Levels: Beginners (مبتدئين) • Intermediate • Advanced (متقدمين)</text>
  <text x="390" y="378" font-size="11" font-weight="700" fill="#334155" text-anchor="middle">win (يفوز بمباراة) ≠ lose (يخسر)  |  beat (يهزم خصماً: Iraq beat Japan 2–1)  |  draw (يتعادل)  |  5-rings Olympic Flag</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#b45309" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_dictionary_communication_skills',
    referenceOnly: true,
    currId: 3,
    lessonId: 2963,
    lessonIds: [2961, 2962, 2963, 2968, 2985, 3001],
    chapterId: 194,
    title: 'دليل القاموس والعناوين الصحفية وآداب الهاتف (Dictionary, Headlines & Phone Etiquette)',
    category: 'القواعد والوظائف',
    formula: 'n. (noun) • v. (verb) • adj. • adv. • pron. • prep. • conj.  |  Headlines: drop a/an/the & be',
    summary: 'لوحة شاملة للمهارات اللغوية العملية في الوحدة 5 و6 و7: رموز أقسام الكلام في القاموس والترتيب الأبجدي، قواعد صياغة العناوين الصحفية المختصرة، وآداب المكالمات الهاتفية وجداول مواعيد القطارات.',
    keyPoints: [
      'أهم اختصارات القاموس: n. (اسم)، v. (فعل)، adj. (صفة)، adv. (ظرف)، pron. (ضمير)، prep. (حرف جر)، conj. (رابط).',
      'العناوين الصحفية (ص 71) تحذف أدوات التعريف (a, an, the) وأفعال الكينونة (is, are, was, were) وتكون موجزة.',
      'آداب الاتصال الهاتفي (ص 54): عرّف بنفسك أولاً، اذكر سبب الاتصال، وتحدث ببطء ووضوح.',
      'مواعيد القطارات (ص 65): نظام 24 ساعة (14:15 = two fifteen) مع أسئلة When does the train leave / arrive?'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f5f3ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#6d28d9"/>
  <text x="390" y="38" font-size="14.5" font-weight="bold" fill="#ffffff" text-anchor="middle">Dictionary Abbreviations  •  Newspaper Headlines  •  Telephone &amp; Timetable Skills</text>

  <!-- Card 1: Dictionary -->
  <rect x="24" y="66" width="236" height="332" rx="10" fill="#ffffff" stroke="#c4b5fd" stroke-width="1.8"/>
  <rect x="24" y="66" width="236" height="32" rx="10" fill="#7c3aed"/>
  <text x="142" y="87" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">1. Dictionary Codes (القاموس)</text>
  <text x="142" y="116" font-size="10.5" font-weight="700" fill="#5b21b6" text-anchor="middle">الترتيب الأبجدي A ➔ Z (ص 49)</text>

  <text x="40" y="144" font-size="11.2" font-weight="800" fill="#4f46e5">n.</text>
  <text x="86" y="144" font-size="10.8" fill="#1e293b">noun (اسم): book, bank</text>
  <text x="40" y="170" font-size="11.2" font-weight="800" fill="#059669">v.</text>
  <text x="86" y="170" font-size="10.8" fill="#1e293b">verb (فعل): write, invent</text>
  <text x="40" y="196" font-size="11.2" font-weight="800" fill="#0284c7">adj.</text>
  <text x="86" y="196" font-size="10.8" fill="#1e293b">adjective (صفة): fast, tall</text>
  <text x="40" y="222" font-size="11.2" font-weight="800" fill="#d97706">adv.</text>
  <text x="86" y="222" font-size="10.8" fill="#1e293b">adverb (ظرف): slowly</text>
  <text x="40" y="248" font-size="11.2" font-weight="800" fill="#7c3aed">pron.</text>
  <text x="86" y="248" font-size="10.8" fill="#1e293b">pronoun (ضمير): he, she</text>
  <text x="40" y="274" font-size="11.2" font-weight="800" fill="#dc2626">prep.</text>
  <text x="86" y="274" font-size="10.8" fill="#1e293b">preposition (جر): in, on</text>
  <text x="40" y="300" font-size="11.2" font-weight="800" fill="#0f766e">conj.</text>
  <text x="86" y="300" font-size="10.8" fill="#1e293b">conjunction (ربط): and, but</text>

  <rect x="36" y="320" width="212" height="62" rx="7" fill="#f5f3ff"/>
  <text x="142" y="340" font-size="10.5" font-weight="800" fill="#5b21b6" text-anchor="middle">مثال تعدد المعاني (bank):</text>
  <text x="142" y="358" font-size="10" fill="#334155" text-anchor="middle">n. مصرف مالي / ضفة النهر</text>
  <text x="142" y="374" font-size="10" fill="#334155" text-anchor="middle">v. يودع مالاً / تميل الطائرة</text>

  <!-- Card 2: Headlines -->
  <rect x="272" y="66" width="236" height="332" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.8"/>
  <rect x="272" y="66" width="236" height="32" rx="10" fill="#059669"/>
  <text x="390" y="87" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">2. Headlines (العناوين الصحفية)</text>

  <rect x="286" y="112" width="208" height="72" rx="8" fill="#fef2f2" stroke="#fca5a5"/>
  <text x="390" y="132" font-size="11" font-weight="800" fill="#991b1b" text-anchor="middle">✖ نحذف هذه الكلمات في العنوان:</text>
  <text x="390" y="152" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• Articles: a, an, the</text>
  <text x="390" y="172" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• Verb to be: is, are, was, were</text>

  <rect x="286" y="196" width="208" height="94" rx="8" fill="#ecfdf5" stroke="#6ee7b7"/>
  <text x="390" y="216" font-size="11" font-weight="800" fill="#065f46" text-anchor="middle">✔ أمثلة التحويل (ص 71):</text>
  <text x="390" y="238" font-size="10.2" fill="#475569" text-anchor="middle">The desert is moving.</text>
  <text x="390" y="256" font-size="11.2" font-weight="900" fill="#047857" text-anchor="middle">➔ Moving desert</text>
  <text x="390" y="278" font-size="10.5" font-weight="800" fill="#047857" text-anchor="middle">➔ World getting warmer</text>

  <rect x="286" y="302" width="208" height="80" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="390" y="324" font-size="11" font-weight="800" fill="#0f766e" text-anchor="middle">الاتفاق والاختلاف (ص 74):</text>
  <text x="390" y="346" font-size="10.3" font-weight="700" fill="#15803d" text-anchor="middle">✔ Agree: I agree. / You're right.</text>
  <text x="390" y="366" font-size="10.3" font-weight="700" fill="#b91c1c" text-anchor="middle">✖ Disagree: I disagree. / I'm not sure.</text>

  <!-- Card 3: Phone & Timetable -->
  <rect x="520" y="66" width="236" height="332" rx="10" fill="#ffffff" stroke="#7dd3fc" stroke-width="1.8"/>
  <rect x="520" y="66" width="236" height="32" rx="10" fill="#0284c7"/>
  <text x="638" y="87" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">3. Phone &amp; Timetable Skills</text>

  <text x="638" y="120" font-size="11.2" font-weight="800" fill="#0369a1" text-anchor="middle">آداب المكالمة الهاتفية (ص 54):</text>
  <text x="638" y="142" font-size="10.3" font-weight="700" fill="#1e293b" text-anchor="middle">1. عرّف بنفسك: This is Anas / Layla here.</text>
  <text x="638" y="162" font-size="10.3" font-weight="700" fill="#1e293b" text-anchor="middle">2. اطلب بأدب: Could I speak to ...?</text>
  <text x="638" y="182" font-size="10.3" font-weight="700" fill="#1e293b" text-anchor="middle">3. تكلّم ببطء: Speak slowly &amp; clearly.</text>
  <text x="638" y="202" font-size="10.3" font-weight="700" fill="#1e293b" text-anchor="middle">4. للتوضيح: Could you repeat / spell?</text>

  <line x1="538" y1="220" x2="738" y2="220" stroke="#e2e8f0"/>

  <text x="638" y="244" font-size="11.2" font-weight="800" fill="#0369a1" text-anchor="middle">جداول مواعيد القطار (ص 65):</text>
  <rect x="534" y="258" width="208" height="124" rx="8" fill="#f0f9ff" stroke="#bae6fd"/>
  <text x="638" y="280" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• When does the train leave?</text>
  <text x="638" y="300" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• When does it arrive in ...?</text>
  <text x="638" y="322" font-size="10.5" font-weight="800" fill="#0369a1" text-anchor="middle">14:15 = quarter past two (p.m.)</text>
  <text x="638" y="344" font-size="10.5" font-weight="800" fill="#0369a1" text-anchor="middle">How long does the journey take?</text>
  <text x="638" y="366" font-size="10" fill="#475569" text-anchor="middle">نستخدم المضارع البسيط لجداول المواعيد</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#6d28d9" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_writing_punctuation_intonation',
    referenceOnly: true,
    currId: 3,
    lessonId: 2952,
    lessonIds: [277, 278, 279, 294, 295, 2951, 2952, 3021, 3022, 3023, 3024],
    chapterId: 193,
    title: 'مخطط الكتابة والترقيم ونبرات الصوت والليمريك (Writing, Punctuation, Intonation & Limericks)',
    category: 'القواعد والوظائف',
    formula: 'Plan (Spidergram) ➔ Topic Sentence ➔ Draft ➔ Proofread  |  Yes/No ↗ Rising  •  Wh- ↘ Falling  |  Limerick: AABBA',
    summary: 'خريطة شاملة لمهارات المراجعتين (الوحدة 4 و8) والكتابة الإبداعية: مراحل كتابة الفقرة وجملة الموضوع، علامات الترقيم الإنجليزية الكاملة، نبرة السؤال الصاعدة والهابطة، وقافية قصيدة الليمريك (AABBA).',
    keyPoints: [
      'مراحل الكتابة الخمس: مخطط الأفكار (Spidergram) ➔ جملة الموضوع (Topic Sentence) ➔ المسودة ➔ التدقيق ➔ النسخة النهائية.',
      'علامات الترقيم: الحروف الكبيرة (Capital Letters)، النقطة (.)، علامة الاستفهام (?)، الفاصلة (,)، الفاصلة العليا (\')، علامات الاقتباس (" ").',
      'نبرة الصوت (Intonation): أسئلة Yes/No ترتفع نبرتها ↗، وأسئلة Wh- تنخفض نبرتها ↘.',
      'قصيدة الليمريك (Limerick - ص 24): خمسة أسطر فكاهية بقافية (AABBA).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0f9ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0284c7"/>
  <text x="390" y="38" font-size="14.5" font-weight="bold" fill="#ffffff" text-anchor="middle">Writing Process  •  Punctuation  •  Question Intonation  •  Limerick Poetry (Units 4 &amp; 8)</text>

  <!-- Top Writing Flow -->
  <rect x="24" y="64" width="732" height="92" rx="10" fill="#ffffff" stroke="#7dd3fc" stroke-width="1.6"/>
  <text x="390" y="84" font-size="12" font-weight="800" fill="#0369a1" text-anchor="middle">The 5 Golden Steps of Writing &amp; Editing — مراحل كتابة الفقرة وتدقيقها</text>

  <rect x="42" y="96" width="124" height="46" rx="8" fill="#eef2ff" stroke="#818cf8"/>
  <text x="104" y="116" font-size="11" font-weight="800" fill="#3730a3" text-anchor="middle">1. Brainstorm</text>
  <text x="104" y="133" font-size="9.5" fill="#475569" text-anchor="middle">Spidergram مخطط</text>

  <text x="179" y="123" font-size="14" font-weight="900" fill="#0284c7" text-anchor="middle">➔</text>

  <rect x="192" y="96" width="124" height="46" rx="8" fill="#ecfdf5" stroke="#34d399"/>
  <text x="254" y="116" font-size="11" font-weight="800" fill="#065f46" text-anchor="middle">2. Topic Sentence</text>
  <text x="254" y="133" font-size="9.5" fill="#475569" text-anchor="middle">الفكرة الرئيسية</text>

  <text x="329" y="123" font-size="14" font-weight="900" fill="#0284c7" text-anchor="middle">➔</text>

  <rect x="342" y="96" width="114" height="46" rx="8" fill="#fffbeb" stroke="#fbbf24"/>
  <text x="399" y="116" font-size="11" font-weight="800" fill="#92400e" text-anchor="middle">3. First Draft</text>
  <text x="399" y="133" font-size="9.5" fill="#475569" text-anchor="middle">المسودة الأولى</text>

  <text x="469" y="123" font-size="14" font-weight="900" fill="#0284c7" text-anchor="middle">➔</text>

  <rect x="482" y="96" width="124" height="46" rx="8" fill="#fef2f2" stroke="#fca5a5"/>
  <text x="544" y="116" font-size="11" font-weight="800" fill="#991b1b" text-anchor="middle">4. Proofread</text>
  <text x="544" y="133" font-size="9.5" fill="#475569" text-anchor="middle">أزمنة وترقيم وإملاء</text>

  <text x="619" y="123" font-size="14" font-weight="900" fill="#0284c7" text-anchor="middle">➔</text>

  <rect x="632" y="96" width="110" height="46" rx="8" fill="#f0f9ff" stroke="#38bdf8"/>
  <text x="687" y="116" font-size="11" font-weight="800" fill="#0369a1" text-anchor="middle">5. Final Copy</text>
  <text x="687" y="133" font-size="9.5" fill="#475569" text-anchor="middle">النسخة النهائية</text>

  <!-- Bottom 3 Columns -->
  <rect x="24" y="170" width="236" height="228" rx="10" fill="#ffffff" stroke="#a5b4fc" stroke-width="1.8"/>
  <rect x="24" y="170" width="236" height="30" rx="10" fill="#4338ca"/>
  <text x="142" y="190" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">Punctuation (علامات الترقيم)</text>
  <text x="142" y="220" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• Capital Letters: بداية الجملة،</text>
  <text x="142" y="236" font-size="10.2" fill="#475569" text-anchor="middle">الضمير I، الأسماء، الأيام، الدول، اللغات</text>
  <text x="142" y="262" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• Full stop ( . ) &amp; Question ( ? )</text>
  <text x="142" y="284" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• Comma ( , ) في القوائم والربط</text>
  <text x="142" y="306" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• Apostrophe ( ' ) للتملك والاختصار</text>
  <text x="142" y="328" font-size="10.5" font-weight="700" fill="#1e293b" text-anchor="middle">• Speech marks ("...") للكلام المباشر</text>
  <rect x="36" y="344" width="212" height="42" rx="7" fill="#eef2ff"/>
  <text x="142" y="362" font-size="10" font-weight="800" fill="#3730a3" text-anchor="middle">"You've done well," she said.</text>
  <text x="142" y="378" font-size="9.5" fill="#475569" text-anchor="middle">نموذج الترقيم الوزاري المعتمد</text>

  <rect x="272" y="170" width="236" height="228" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.8"/>
  <rect x="272" y="170" width="236" height="30" rx="10" fill="#059669"/>
  <text x="390" y="190" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">Question Intonation (النبرة)</text>
  <rect x="286" y="214" width="208" height="76" rx="8" fill="#ecfdf5"/>
  <text x="390" y="234" font-size="11.5" font-weight="900" fill="#065f46" text-anchor="middle">↗ Rising Tone (نبرة صاعدة)</text>
  <text x="390" y="254" font-size="10.3" fill="#1e293b" text-anchor="middle">مع أسئلة نعم/لا (Yes/No Questions):</text>
  <text x="390" y="274" font-size="10.5" font-weight="700" fill="#047857" text-anchor="middle">Do you like football? ↗</text>

  <rect x="286" y="302" width="208" height="82" rx="8" fill="#f0f9ff"/>
  <text x="390" y="322" font-size="11.5" font-weight="900" fill="#0369a1" text-anchor="middle">↘ Falling Tone (نبرة هابطة)</text>
  <text x="390" y="342" font-size="10.3" fill="#1e293b" text-anchor="middle">مع أسئلة الاستفهام (Wh- Questions):</text>
  <text x="390" y="362" font-size="10.5" font-weight="700" fill="#0284c7" text-anchor="middle">Where are you going? ↘</text>

  <rect x="520" y="170" width="236" height="228" rx="10" fill="#ffffff" stroke="#fde68a" stroke-width="1.8"/>
  <rect x="520" y="170" width="236" height="30" rx="10" fill="#d97706"/>
  <text x="638" y="190" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">Limerick Poetry (قافية AABBA)</text>
  <text x="638" y="220" font-size="10.5" font-weight="700" fill="#92400e" text-anchor="middle">قصيدة فكاهية من 5 أسطر (ص 24):</text>
  <rect x="534" y="232" width="208" height="106" rx="8" fill="#fffbeb"/>
  <text x="638" y="252" font-size="10.5" font-weight="800" fill="#b45309" text-anchor="middle">Line 1: ... ... ... (A) طويل</text>
  <text x="638" y="270" font-size="10.5" font-weight="800" fill="#b45309" text-anchor="middle">Line 2: ... ... ... (A) طويل</text>
  <text x="638" y="288" font-size="10.5" font-weight="800" fill="#0369a1" text-anchor="middle">Line 3: ... ... (B) قصير</text>
  <text x="638" y="306" font-size="10.5" font-weight="800" fill="#0369a1" text-anchor="middle">Line 4: ... ... (B) قصير</text>
  <text x="638" y="324" font-size="10.5" font-weight="800" fill="#b45309" text-anchor="middle">Line 5: ... ... ... (A) طويل</text>
  <text x="638" y="362" font-size="10" fill="#334155" text-anchor="middle">السطر 1 و 2 و 5 نفس القافية (A)</text>
  <text x="638" y="380" font-size="10" fill="#334155" text-anchor="middle">السطر 3 و 4 قصيران بنفس القافية (B)</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#0284c7" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },

  // =====================================================================
  // ثالثاً: بطاقات قصص جاد وجوني (6 بطاقات قصصية متجهية مصورة)
  // =====================================================================
  {
    id: 'diag_en_story_london_tour',
    currId: 3,
    lessonId: 270,
    lessonIds: [270, 269],
    chapterId: 190,
    title: 'قصة جاد وجوني 1: جولة في لندن (A Tour of London — Unit 1, pp. 13–14)',
    category: 'قصص جاد وجوني',
    formula: 'Characters: Johnny (narrator) & Jad (from Iraq)  |  Setting: London & River Thames  |  Vehicle: DUKW amphibious bus',
    summary: 'أولى محطات قصة (Jad and Johnny): يربح جوني رحلة إلى لندن، يتعرف في محطة القطار على جاد العراقي الذي يلتقط الصور دائماً، ثم يركبان الحافلة البرمائية الصفراء (DUKW) التي تدخل نهر التيمز، فيظن جوني أنها تغرق ويضحك الجميع!',
    keyPoints: [
      'الراوي هو جوني (Johnny)، وجاد (Jad) فتى عراقي فاز أيضاً بالمسابقة ويحمل كاميرته لالتقاط الصور.',
      'الحافلة البرمائية الصفراء (DUKW) تسير في شوارع لندن ثم تنزل مباشرة إلى نهر التيمز (River Thames).',
      'سبب ضحك الناس على جوني: فتح الباب وصرخ ظناً منه أن الحافلة تغرق في النهر!',
      'مواقف طريفة في القصة: يضحك الجميع عندما يرتكب جوني تصرفاً عفوياً مرتبكاً.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#eef2ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#3730a3"/>
  <text x="390" y="38" font-size="14.5" font-weight="bold" fill="#ffffff" text-anchor="middle">Story Time 1: Jad &amp; Johnny — A Tour of London (Unit 1 • pp. 13–14)</text>

  <!-- Illustrated London River Thames Scene -->
  <rect x="26" y="64" width="430" height="222" rx="12" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.8"/>
  <!-- Big Ben Silhouette -->
  <rect x="52" y="96" width="32" height="114" fill="#d97706" rx="2"/>
  <polygon points="50,96 68,72 86,96" fill="#92400e"/>
  <circle cx="68" cy="116" r="10" fill="#ffffff" stroke="#78350f" stroke-width="2"/>
  <line x1="68" y1="116" x2="68" y2="110" stroke="#1e293b" stroke-width="1.8"/>
  <line x1="68" y1="116" x2="73" y2="116" stroke="#1e293b" stroke-width="1.8"/>
  <!-- London Eye -->
  <circle cx="385" cy="138" r="42" fill="none" stroke="#6366f1" stroke-width="3"/>
  <circle cx="385" cy="138" r="6" fill="#4f46e5"/>
  <line x1="370" y1="210" x2="385" y2="138" stroke="#4f46e5" stroke-width="3"/>
  <line x1="400" y1="210" x2="385" y2="138" stroke="#4f46e5" stroke-width="3"/>

  <!-- River Thames -->
  <rect x="26" y="206" width="430" height="80" rx="10" fill="#0284c7"/>
  <path d="M40 256 Q 90 246 140 256 T 240 256 T 340 256 T 440 256" fill="none" stroke="#7dd3fc" stroke-width="2.5"/>
  <!-- Yellow DUKW Amphibious Bus -->
  <rect x="148" y="168" width="168" height="52" rx="10" fill="#facc15" stroke="#ca8a04" stroke-width="2.2"/>
  <rect x="162" y="178" width="30" height="18" rx="3" fill="#bae6fd"/>
  <rect x="200" y="178" width="30" height="18" rx="3" fill="#bae6fd"/>
  <rect x="238" y="178" width="30" height="18" rx="3" fill="#bae6fd"/>
  <rect x="276" y="178" width="26" height="18" rx="3" fill="#bae6fd"/>
  <circle cx="182" cy="222" r="11" fill="#1e293b"/>
  <circle cx="282" cy="222" r="11" fill="#1e293b"/>
  <text x="232" y="211" font-size="10" font-weight="900" fill="#78350f" text-anchor="middle">LONDON DUKW TOUR</text>

  <rect x="122" y="112" width="198" height="32" rx="8" fill="#ffffff" stroke="#ef4444" stroke-width="1.5"/>
  <text x="221" y="132" font-size="11" font-weight="800" fill="#dc2626" text-anchor="middle">"Help! The bus is sinking!"</text>
  <text x="241" y="274" font-size="11" font-weight="800" fill="#ffffff" text-anchor="middle">River Thames — الحافلة البرمائية لا تغرق بل تطفو!</text>

  <!-- Story Key Facts Panel -->
  <rect x="470" y="64" width="284" height="222" rx="10" fill="#ffffff" stroke="#c7d2fe" stroke-width="1.8"/>
  <rect x="470" y="64" width="284" height="30" rx="10" fill="#4f46e5"/>
  <text x="612" y="84" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">بطاقة الشخصيات والأحداث (Characters)</text>
  <text x="740" y="118" font-size="11" font-weight="800" fill="#3730a3" text-anchor="end">• الراوي (Narrator): جوني (Johnny)</text>
  <text x="740" y="142" font-size="11" font-weight="800" fill="#047857" text-anchor="end">• الصديق: جاد (Jad) من العراق + الكاميرا</text>
  <text x="740" y="166" font-size="10.8" fill="#334155" text-anchor="end">• التقايا في لندن بعد فوزهما بالمسابقة</text>
  <text x="740" y="190" font-size="10.8" fill="#334155" text-anchor="end">• ركبا حافلة سياحية برمائية (DUKW)</text>
  <text x="740" y="214" font-size="10.8" fill="#334155" text-anchor="end">• انعطفت الحافلة ونزلت إلى نهر التيمز</text>
  <rect x="484" y="230" width="256" height="44" rx="7" fill="#fef2f2"/>
  <text x="612" y="249" font-size="10.5" font-weight="800" fill="#991b1b" text-anchor="middle">لماذا ضحك الركاب على جوني؟</text>
  <text x="612" y="266" font-size="10" fill="#334155" text-anchor="middle">لأنه خاف وفتح الباب ظناً أن الحافلة تغرق</text>

  <!-- Exam Questions Strip -->
  <rect x="26" y="298" width="728" height="100" rx="10" fill="#ffffff" stroke="#a5b4fc" stroke-width="1.6"/>
  <text x="390" y="320" font-size="12" font-weight="800" fill="#3730a3" text-anchor="middle">أهم أسئلة الامتحان في القصة (Key Exam Q&amp;A)</text>
  <text x="738" y="344" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">1. Who is telling the story? ➔ Johnny (جوني هو الراوي).</text>
  <text x="738" y="366" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">2. Where are Jad and Johnny? ➔ In London (في مدينة لندن - نهر التيمز).</text>
  <text x="738" y="388" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">3. Why do people laugh at Johnny? ➔ Because he thought the DUKW minibus was sinking in the river.</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#3730a3" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_story_stonehenge_camping',
    currId: 3,
    lessonId: 281,
    lessonIds: [281, 276, 282],
    chapterId: 191,
    title: 'قصة جاد وجوني 2: التخييم في ستونهنج (Camping at Stonehenge — Unit 2, pp. 26–27)',
    category: 'قصص جاد وجوني',
    formula: 'Characters: Johnny, Jad, Paolo (Italy), Marcus (USA), Aziz (Algeria), Tom & Clara  |  Setting: Stonehenge',
    summary: 'تصل بقية المجموعة الفائزة (باولو الإيطالي، ماركوس الأمريكي، وعزيز الجزائري) مع الدليل توم والمصورة كلارا للتخييم قرب صخور ستونهنج الأثرية. يخاف جوني من قصة الفضائيين لكن الموقف ينتهي بضحك الجميع في الصباح مع جاد والخراف.',
    keyPoints: [
      'الشخصيات الجديدة: Paolo (من إيطاليا)، Marcus (من أمريكا)، Aziz (من الجزائر)، Tom (سائق الحافلة/الدليل)، وClara (المصورة).',
      'المكان: نصب ستونهنج الحجري التاريخي (Stonehenge) في بريطانيا.',
      'سبب خوف جوني ليلاً: قال ماركوس إن ستونهنج مهبط لسفن الفضائيين، فخاف جوني عندما رأى ضوءاً وشكلاً في الظلام.',
      'المفاجأة الصباحية: نام جاد خارج الخيمة ليلتقط صوراً لشروق الشمس فأحاطت به الخراف!'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#ecfdf5"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#065f46"/>
  <text x="390" y="38" font-size="14.5" font-weight="bold" fill="#ffffff" text-anchor="middle">Story Time 2: Jad &amp; Johnny — Camping at Stonehenge (Unit 2 • pp. 26–27)</text>

  <!-- Stonehenge Visual Illustration -->
  <rect x="26" y="64" width="420" height="222" rx="12" fill="#0f172a" stroke="#34d399" stroke-width="1.8"/>
  <!-- Stars & Moon -->
  <circle cx="385" cy="98" r="14" fill="#fef08a"/>
  <circle cx="391" cy="94" r="12" fill="#0f172a"/>
  <circle cx="80" cy="90" r="2" fill="#ffffff"/><circle cx="140" cy="82" r="2.2" fill="#ffffff"/><circle cx="240" cy="96" r="2" fill="#ffffff"/><circle cx="310" cy="84" r="2.2" fill="#ffffff"/>
  <!-- Grass -->
  <rect x="26" y="218" width="420" height="68" rx="10" fill="#15803d"/>
  <!-- Trilithon Stones -->
  <rect x="112" y="140" width="22" height="82" rx="3" fill="#94a3b8"/>
  <rect x="164" y="140" width="22" height="82" rx="3" fill="#94a3b8"/>
  <rect x="104" y="124" width="90" height="20" rx="4" fill="#cbd5e1"/>
  <rect x="220" y="132" width="24" height="90" rx="3" fill="#94a3b8"/>
  <rect x="278" y="132" width="24" height="90" rx="3" fill="#94a3b8"/>
  <rect x="212" y="114" width="98" height="22" rx="4" fill="#cbd5e1"/>
  <!-- Camping Tent -->
  <polygon points="342,238 386,184 430,238" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5"/>
  <polygon points="376,238 386,208 396,238" fill="#78350f"/>
  <text x="236" y="266" font-size="11.5" font-weight="800" fill="#ffffff" text-anchor="middle">Stonehenge Monument &amp; Camp — مخيم ستونهنج</text>

  <!-- Characters Roster -->
  <rect x="460" y="64" width="294" height="222" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.8"/>
  <rect x="460" y="64" width="294" height="30" rx="10" fill="#059669"/>
  <text x="607" y="84" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">الأبطال السبعة في القصة (Characters)</text>
  <text x="738" y="116" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">• Johnny (UK) &amp; Jad (Iraq)</text>
  <text x="738" y="138" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">• Paolo (من إيطاليا Italy)</text>
  <text x="738" y="160" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">• Marcus (من أمريكا USA)</text>
  <text x="738" y="182" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">• Aziz (من الجزائر Algeria)</text>
  <text x="738" y="204" font-size="10.8" font-weight="700" fill="#047857" text-anchor="end">• Tom (السائق/المرشد) &amp; Clara (المصورة)</text>
  <rect x="474" y="220" width="266" height="54" rx="7" fill="#fffbeb" stroke="#fde68a"/>
  <text x="607" y="240" font-size="10.5" font-weight="800" fill="#92400e" text-anchor="middle">ماذا حدث لجاد صباحاً؟</text>
  <text x="607" y="258" font-size="10" fill="#334155" text-anchor="middle">خرج مبكراً لتصوير الشروق فطارده الراعي والخراف!</text>

  <!-- Exam Q&A -->
  <rect x="26" y="298" width="728" height="100" rx="10" fill="#ffffff" stroke="#a7f3d0" stroke-width="1.6"/>
  <text x="390" y="320" font-size="12" font-weight="800" fill="#065f46" text-anchor="middle">أهم أسئلة الفهم والامتحان (Key Exam Q&amp;A)</text>
  <text x="738" y="344" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">1. Where are the boys? ➔ They are camping at Stonehenge (يخيمون عند نصب ستونهنج).</text>
  <text x="738" y="366" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">2. Why was Johnny scared? ➔ Because Marcus said Stonehenge was a landing place for alien spaceships.</text>
  <text x="738" y="388" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">3. What does Clara do? ➔ She takes photographs for the magazine (مصورة المجلة).</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#065f46" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_story_munich_football',
    currId: 3,
    lessonId: 292,
    lessonIds: [292, 291],
    chapterId: 192,
    title: 'قصة جاد وجوني 3: مباراة كرة القدم في ميونيخ (The Football Match — Unit 3, pp. 37–38)',
    category: 'قصص جاد وجوني',
    formula: 'Setting: Munich (southern Germany)  |  Opponents: Munich Under-12s Girls Team  |  Lesson: Never underestimate others',
    summary: 'تسافر المجموعة إلى ميونيخ في جنوب ألمانيا للعب مباراة كرة قدم ضد فريق فتيات ميونيخ تحت 12 سنة. يظن عزيز أن الفوز سيكون سهلاً جداً، لكن الفريق المنافس يبهرهم بمهارته، ويقع جوني في موقف مضحك عند المرمى.',
    keyPoints: [
      'المكان: مدينة ميونيخ (Munich) في جنوب ألمانيا (southern Germany).',
      'الفريق المنافس: فريق فتيات ميونيخ تحت سن 12 عاماً (Munich Under-12s girls team).',
      'قال عزيز: "We\'re going to win. It\'s going to be easy!" لكنه تفاجأ بمهارتهن.',
      'العبرة التربوية: لا تستهن أبداً بقدرات الآخرين (Never underestimate your opponents).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#15803d"/>
  <text x="390" y="38" font-size="14.5" font-weight="bold" fill="#ffffff" text-anchor="middle">Story Time 3: Jad &amp; Johnny — The Football Match in Munich (Unit 3 • pp. 37–38)</text>

  <!-- Football Pitch SVG -->
  <rect x="26" y="64" width="420" height="222" rx="12" fill="#16a34a" stroke="#166534" stroke-width="2"/>
  <rect x="44" y="80" width="384" height="190" fill="none" stroke="#ffffff" stroke-width="2.2"/>
  <line x1="236" y1="80" x2="236" y2="270" stroke="#ffffff" stroke-width="2.2"/>
  <circle cx="236" cy="175" r="38" fill="none" stroke="#ffffff" stroke-width="2.2"/>
  <circle cx="236" cy="175" r="5" fill="#ffffff"/>
  <rect x="44" y="128" width="48" height="94" fill="none" stroke="#ffffff" stroke-width="2"/>
  <rect x="380" y="128" width="48" height="94" fill="none" stroke="#ffffff" stroke-width="2"/>
  <rect x="132" y="88" width="208" height="30" rx="8" fill="#ffffff"/>
  <text x="236" y="108" font-size="11.5" font-weight="900" fill="#166534" text-anchor="middle">Munich Stadium — جنوب ألمانيا</text>
  <rect x="106" y="226" width="260" height="32" rx="8" fill="rgba(15,23,42,0.82)"/>
  <text x="236" y="246" font-size="11" font-weight="800" fill="#facc15" text-anchor="middle">Boys Team vs Munich U-12 Girls Team</text>

  <!-- Events Panel -->
  <rect x="460" y="64" width="294" height="222" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.8"/>
  <rect x="460" y="64" width="294" height="30" rx="10" fill="#d97706"/>
  <text x="607" y="84" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">أحداث المباراة والعبرة (Events &amp; Moral)</text>
  <text x="738" y="118" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">• كان عزيز يحلم أن يصبح لاعب كرة قدم</text>
  <text x="738" y="142" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">• جاد لعب سابقاً في فريق مدرسته بالجزائر</text>
  <text x="738" y="166" font-size="10.8" font-weight="700" fill="#b45309" text-anchor="end">• ظن عزيز أن الفوز على الفتيات سهل جداً</text>
  <text x="738" y="190" font-size="10.8" font-weight="700" fill="#15803d" text-anchor="end">• فازت فتيات ميونيخ بفضل المهارة والعمل الجماعي</text>
  <rect x="474" y="210" width="266" height="62" rx="7" fill="#fef2f2" stroke="#fca5a5"/>
  <text x="607" y="232" font-size="10.8" font-weight="800" fill="#991b1b" text-anchor="middle">موقف جوني الكوميدي:</text>
  <text x="607" y="252" font-size="10" fill="#334155" text-anchor="middle">تسبب بركل الكرة بشكل مضحك أو ضياع الهدف</text>
  <text x="607" y="266" font-size="10" fill="#334155" text-anchor="middle">مما أضحك جميع الأولاد واللاعبات في الملعب</text>

  <!-- Exam Q&A -->
  <rect x="26" y="298" width="728" height="100" rx="10" fill="#ffffff" stroke="#bbf7d0" stroke-width="1.6"/>
  <text x="390" y="320" font-size="12" font-weight="800" fill="#166534" text-anchor="middle">أهم أسئلة الامتحان في القصة (Key Exam Q&amp;A)</text>
  <text x="738" y="344" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">1. Where are the boys? ➔ They are in Munich, in southern Germany (في ميونيخ جنوب ألمانيا).</text>
  <text x="738" y="366" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">2. Who do they play against? ➔ Against the Munich Under-12s girls team (فريق فتيات ميونيخ).</text>
  <text x="738" y="388" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">3. What did Jad use to do in Algeria? ➔ He used to play for his school football team.</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_story_venice_gondola',
    currId: 3,
    lessonId: 2970,
    lessonIds: [2970, 2969],
    chapterId: 194,
    title: 'قصة جاد وجوني 4: رحلة الجندول في البندقية (The Gondola Trip — Unit 5, pp. 56–57)',
    category: 'قصص جاد وجوني',
    formula: 'Setting: Venice (northern Italy)  |  Event: Gondola bump ➔ Jad & Aziz save Marcus, phone sinks in canal',
    summary: 'في مدينة البندقية المائية شمال إيطاليا، يركب الأصدقاء قارب الجندول بدلاً من الحافلات. يقف ماركوس ليصوّر والده بالفيديو فيصطدم القارب، فينقذه جاد وعزيز قبل السقوط لكن هاتفه يغرق في القناة؛ ثم يجتمعون في مطعم بيتزا.',
    keyPoints: [
      'المكان: البندقية (Venice) في شمال إيطاليا — مدينة القنوات المائية بلا سيارات.',
      'وسيلة التنقل: قارب الجندول (Gondola) أو المشي.',
      'ما حدث لهاتف ماركوس: اصطدم الجندول بقارب آخر، فأنقذ جاد وعزيز ماركوس لكن هاتفه سقط وغرق في الماء.',
      'المفاجأة: وجد الأصدقاء جاد وماركوس في مطعم بيتزا وقد اشترى ماركوس هاتفاً جديداً!'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0f9ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0369a1"/>
  <text x="390" y="38" font-size="14.5" font-weight="bold" fill="#ffffff" text-anchor="middle">Story Time 4: Jad &amp; Johnny — The Gondola Trip in Venice (Unit 5 • pp. 56–57)</text>

  <!-- Venice Canal Illustration -->
  <rect x="26" y="64" width="420" height="222" rx="12" fill="#bae6fd" stroke="#0284c7" stroke-width="1.8"/>
  <!-- Italian Buildings -->
  <rect x="44" y="88" width="84" height="108" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <rect x="128" y="78" width="96" height="118" fill="#ffe4e6" stroke="#e11d48" stroke-width="1.5"/>
  <rect x="224" y="94" width="84" height="102" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>
  <!-- Arched Bridge -->
  <path d="M 308 196 Q 368 140 428 196 Z" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
  <path d="M 332 196 Q 368 164 404 196 Z" fill="#0284c7"/>
  <!-- Canal Water -->
  <rect x="26" y="196" width="420" height="90" rx="10" fill="#0284c7"/>
  <!-- Gondola Silhouette -->
  <path d="M 96 226 Q 210 264 334 222 L 320 242 Q 210 274 108 240 Z" fill="#1e293b"/>
  <!-- Falling Phone Splash -->
  <rect x="262" y="236" width="14" height="22" rx="3" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5"/>
  <text x="269" y="274" font-size="10.5" font-weight="800" fill="#ffffff" text-anchor="middle">📱 Marcus's phone sank in the canal!</text>

  <!-- Story Summary Panel -->
  <rect x="460" y="64" width="294" height="222" rx="10" fill="#ffffff" stroke="#7dd3fc" stroke-width="1.8"/>
  <rect x="460" y="64" width="294" height="30" rx="10" fill="#0284c7"/>
  <text x="607" y="84" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">أحداث رحلة البندقية (Venice Events)</text>
  <text x="738" y="116" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">• مدينة بلا سيارات أو حافلات (قنوات مائية)</text>
  <text x="738" y="140" font-size="10.8" font-weight="700" fill="#0369a1" text-anchor="end">• كان باولو متحمساً جداً لأكل البيتزا الإيطالية</text>
  <text x="738" y="164" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">• وقف ماركوس في الجندول فاصطدم بقارب آخر</text>
  <text x="738" y="188" font-size="10.8" font-weight="700" fill="#047857" text-anchor="end">• أمسك جاد وعزيز بماركوس ومنعاه من الغرق</text>
  <rect x="474" y="206" width="266" height="66" rx="7" fill="#fffbeb" stroke="#fde68a"/>
  <text x="607" y="228" font-size="10.8" font-weight="800" fill="#92400e" text-anchor="middle">نهاية القصة في المطعم:</text>
  <text x="607" y="248" font-size="10" fill="#334155" text-anchor="middle">اشترى ماركوس هاتفاً جديداً، وأخذ جوني</text>
  <text x="607" y="264" font-size="10" fill="#334155" text-anchor="middle">شريحة البيتزا من جاد وقال: "اطلب غيرها!"</text>

  <!-- Exam Q&A -->
  <rect x="26" y="298" width="728" height="100" rx="10" fill="#ffffff" stroke="#bae6fd" stroke-width="1.6"/>
  <text x="390" y="320" font-size="12" font-weight="800" fill="#0369a1" text-anchor="middle">أهم أسئلة الامتحان في القصة (Key Exam Q&amp;A)</text>
  <text x="738" y="344" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">1. Where are the boys? ➔ In Venice, in northern Italy (في مدينة البندقية شمال إيطاليا).</text>
  <text x="738" y="366" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">2. What happens to Marcus's phone? ➔ It falls and sinks into the water (سقط وغرق في الماء).</text>
  <text x="738" y="388" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">3. Why couldn't they find a restaurant easily? ➔ Because all restaurants were full of tourists.</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_story_alps_skiing',
    currId: 3,
    lessonId: 2990,
    lessonIds: [2990, 2991, 2989],
    chapterId: 195,
    title: 'قصة جاد وجوني 5: مغامرة جبال الألب (Jad & Johnny in the Alps — Unit 6, pp. 69–70)',
    category: 'قصص جاد وجوني',
    formula: 'Setting: The Alps (Parts 1 & 2)  |  Events: Jad misses ski-lift exit taking photos  •  Johnny wins ski race by accident!',
    summary: 'في جبال الألب الثلجية، ينشغل جاد بالتقاط الصور على المصعد الجليدي (ski lift) فلا ينزل عند الإشارة ويكمل الصعود، بينما ينزلق جوني المبتدئ بسرعة خارجة عن السيطرة ويفوز بسباق التزلج عن طريق الصدفة!',
    keyPoints: [
      'كان الأولاد خائفين من قيادة توم السريعة على الطريق الجبلي، ويتحدثون عن مهنهم المستقبلية.',
      'لم ينزل جاد من المصعد التزلجي (ski lift) لأنه كان مشغولاً بالتقاط الصور للمناظر الخلابة.',
      'أخطأ جوني ودخل مضمار سباق تزلج ولم يستطع التوقف ففاز بالمركز الأول مصادفة!',
      'غطت الجريدة (كراس النشاط ص 101) عنوان القصة وشخصياتها في الجزأين الأول والثاني.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#eff6ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#1d4ed8"/>
  <text x="390" y="38" font-size="14.5" font-weight="bold" fill="#ffffff" text-anchor="middle">Story Time 5: Jad &amp; Johnny in the Alps (Parts 1 &amp; 2 — Unit 6 • pp. 69–70)</text>

  <!-- Alps Mountain & Ski Lift Scene -->
  <rect x="26" y="64" width="420" height="222" rx="12" fill="#dbeafe" stroke="#60a5fa" stroke-width="1.8"/>
  <polygon points="40,264 148,104 256,264" fill="#93c5fd"/>
  <polygon points="116,152 148,104 180,152 162,142 148,154 134,142" fill="#ffffff"/>
  <polygon points="184,264 316,86 436,264" fill="#60a5fa"/>
  <polygon points="274,142 316,86 358,142 336,130 316,146 296,130" fill="#ffffff"/>
  <!-- Ski Lift Cable -->
  <line x1="48" y1="168" x2="424" y2="96" stroke="#1e293b" stroke-width="2.5"/>
  <line x1="210" y1="137" x2="210" y2="162" stroke="#1e293b" stroke-width="2"/>
  <rect x="192" y="162" width="36" height="22" rx="4" fill="#dc2626"/>
  <text x="210" y="177" font-size="9.5" font-weight="800" fill="#ffffff" text-anchor="middle">📷 Jad</text>
  <!-- Finish Banner -->
  <rect x="330" y="216" width="96" height="26" rx="5" fill="#facc15" stroke="#ca8a04"/>
  <text x="378" y="233" font-size="10.5" font-weight="900" fill="#78350f" text-anchor="middle">🏆 1st: Johnny!</text>
  <text x="236" y="274" font-size="11" font-weight="800" fill="#1e3a8a" text-anchor="middle">The Alps Ski Lift &amp; Surprise Race Victory</text>

  <!-- Parts 1 & 2 Panel -->
  <rect x="460" y="64" width="294" height="222" rx="10" fill="#ffffff" stroke="#93c5fd" stroke-width="1.8"/>
  <rect x="460" y="64" width="294" height="30" rx="10" fill="#2563eb"/>
  <text x="607" y="84" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">أهم أحداث الجزأين 1 و 2 (pp. 69–70)</text>
  <text x="738" y="116" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">• طالب الأولاد توم بالقيادة ببطء على الجبل</text>
  <text x="738" y="140" font-size="10.8" font-weight="700" fill="#dc2626" text-anchor="end">• نسي جاد النزول من المصعد لانشغاله بالتصوير</text>
  <text x="738" y="164" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">• تزلج جوني دون قدرة على التوقف أو التوجيه</text>
  <text x="738" y="188" font-size="10.8" font-weight="700" fill="#059669" text-anchor="end">• عبر خط النهاية فائزاً بالسباق عن غير قصد!</text>
  <rect x="474" y="206" width="266" height="66" rx="7" fill="#eff6ff" stroke="#bfdbfe"/>
  <text x="607" y="228" font-size="10.5" font-weight="800" fill="#1d4ed8" text-anchor="middle">كراس النشاط ص 101 (ملخص القصة):</text>
  <text x="607" y="248" font-size="10" fill="#334155" text-anchor="middle">Johnny became a champion skier by accident</text>
  <text x="607" y="264" font-size="10" fill="#334155" text-anchor="middle">even though he didn't know how to ski!</text>

  <!-- Exam Q&A -->
  <rect x="26" y="298" width="728" height="100" rx="10" fill="#ffffff" stroke="#bfdbfe" stroke-width="1.6"/>
  <text x="390" y="320" font-size="12" font-weight="800" fill="#1e40af" text-anchor="middle">أهم أسئلة الامتحان في القصة (Key Exam Q&amp;A)</text>
  <text x="738" y="344" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">1. Why doesn't Jad get off the ski lift? ➔ Because he was busy taking photographs (كان مشغولاً بالتصوير).</text>
  <text x="738" y="366" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">2. What happens to Johnny? ➔ He couldn't stop and won the ski race by accident (فاز بالسباق مصادفة).</text>
  <text x="738" y="388" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">3. Why did Marcus shout at Tom? ➔ He wanted Tom to drive slowly on the mountain road.</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#1d4ed8" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  },
  {
    id: 'diag_en_story_paris_eiffel',
    currId: 3,
    lessonId: 3010,
    lessonIds: [3010, 3009],
    chapterId: 196,
    title: 'قصة جاد وجوني 6: برج إيفل في باريس والوداع (The Eiffel Tower — Unit 7, pp. 80–81)',
    category: 'قصص جاد وجوني',
    formula: 'Route: London ➔ Stonehenge ➔ Munich ➔ Venice ➔ Alps ➔ Paris (Eiffel Tower)  |  Theme: Friendship & Memories',
    summary: 'المحطة الختامية للرحلة في باريس عند برج إيفل: يريد جاد تصوير المدينة من أعلى البرج لكن الازدحام يدفعهم للعودة للمصعد، ثم يشترون الهدايا ويضحكون على جوني حين يقولون له "Use your hands!" قبل أن يتعانقوا في وداع مؤثر.',
    keyPoints: [
      'المكان: باريس (Paris) عند برج إيفل (Eiffel Tower) — المحطة السادسة والأخيرة.',
      'أراد جاد الصعود إلى القمة لالتقاط صور لباريس، لكن الحشود في الأعلى أعادتهم إلى المصعد.',
      'قال الجميع لجوني "Use your hands!" (استخدم يديك!) لأنه كان يفتح هداياه أو يواجه صعوبة طريفة دون استخدام يديه.',
      'مسار الرحلة الكامل: London ➔ Stonehenge ➔ Munich ➔ Venice ➔ The Alps ➔ Paris.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <defs>
    <marker id="enTripArr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
      <path d="M0,1 L9,5 L0,9 Z" fill="#4f46e5"/>
    </marker>
  </defs>
  <rect width="780" height="440" rx="12" fill="#eef2ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#4338ca"/>
  <text x="390" y="38" font-size="14.5" font-weight="bold" fill="#ffffff" text-anchor="middle">Story Time 6: Jad &amp; Johnny — The Eiffel Tower in Paris (Unit 7 • pp. 80–81)</text>

  <!-- Eiffel Tower Illustration -->
  <rect x="26" y="64" width="250" height="222" rx="12" fill="#f0f9ff" stroke="#a5b4fc" stroke-width="1.8"/>
  <!-- Tower Structure -->
  <polygon points="151,78 145,146 157,146" fill="#475569"/>
  <polygon points="145,146 132,196 170,196 157,146" fill="#64748b"/>
  <polygon points="130,196 104,262 126,262 140,224 162,224 176,262 198,262 172,196" fill="#475569"/>
  <rect x="128" y="192" width="46" height="7" rx="2" fill="#1e293b"/>
  <rect x="139" y="144" width="24" height="6" rx="2" fill="#1e293b"/>
  <line x1="151" y1="68" x2="151" y2="80" stroke="#dc2626" stroke-width="2.5"/>
  <text x="151" y="278" font-size="11" font-weight="800" fill="#1e293b" text-anchor="middle">Eiffel Tower — Paris</text>

  <!-- Full 6-Stop Journey Route + Final Events -->
  <rect x="290" y="64" width="464" height="222" rx="10" fill="#ffffff" stroke="#c7d2fe" stroke-width="1.8"/>
  <rect x="290" y="64" width="464" height="30" rx="10" fill="#4f46e5"/>
  <text x="522" y="84" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">مسار رحلة جاد وجوني الأوروبية الكاملة (6 محطات)</text>

  <rect x="306" y="106" width="98" height="34" rx="7" fill="#eef2ff" stroke="#818cf8"/>
  <text x="355" y="127" font-size="10.2" font-weight="800" fill="#3730a3" text-anchor="middle">1. London (U1)</text>
  <line x1="406" y1="123" x2="430" y2="123" stroke="#4f46e5" stroke-width="2" marker-end="url(#enTripArr)"/>

  <rect x="434" y="106" width="122" height="34" rx="7" fill="#ecfdf5" stroke="#34d399"/>
  <text x="495" y="127" font-size="10.2" font-weight="800" fill="#065f46" text-anchor="middle">2. Stonehenge (U2)</text>
  <line x1="558" y1="123" x2="582" y2="123" stroke="#4f46e5" stroke-width="2" marker-end="url(#enTripArr)"/>

  <rect x="586" y="106" width="152" height="34" rx="7" fill="#f0fdf4" stroke="#4ade80"/>
  <text x="662" y="127" font-size="10.2" font-weight="800" fill="#166534" text-anchor="middle">3. Munich Football (U3)</text>

  <rect x="306" y="152" width="118" height="34" rx="7" fill="#f0f9ff" stroke="#38bdf8"/>
  <text x="365" y="173" font-size="10.2" font-weight="800" fill="#0369a1" text-anchor="middle">4. Venice (U5)</text>
  <line x1="426" y1="169" x2="450" y2="169" stroke="#4f46e5" stroke-width="2" marker-end="url(#enTripArr)"/>

  <rect x="454" y="152" width="126" height="34" rx="7" fill="#eff6ff" stroke="#60a5fa"/>
  <text x="517" y="173" font-size="10.2" font-weight="800" fill="#1d4ed8" text-anchor="middle">5. The Alps (U6)</text>
  <line x1="582" y1="169" x2="606" y2="169" stroke="#4f46e5" stroke-width="2" marker-end="url(#enTripArr)"/>

  <rect x="610" y="152" width="128" height="34" rx="7" fill="#fffbeb" stroke="#fbbf24"/>
  <text x="674" y="173" font-size="10.2" font-weight="800" fill="#92400e" text-anchor="middle">6. Paris Eiffel (U7)</text>

  <rect x="306" y="200" width="432" height="72" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="522" y="220" font-size="11" font-weight="800" fill="#3730a3" text-anchor="middle">أبرز أحداث برج إيفل والوداع:</text>
  <text x="522" y="240" font-size="10.3" fill="#334155" text-anchor="middle">• ازدحام القمة أعادهم إلى المصعد قبل أن يلتقط جاد صوراً كثيرة.</text>
  <text x="522" y="258" font-size="10.3" fill="#334155" text-anchor="middle">• وداع مؤثر بين الأصدقاء ووعد باستمرار التواصل عبر رسائل البريد والصور.</text>

  <!-- Exam Q&A -->
  <rect x="26" y="298" width="728" height="100" rx="10" fill="#ffffff" stroke="#a5b4fc" stroke-width="1.6"/>
  <text x="390" y="320" font-size="12" font-weight="800" fill="#3730a3" text-anchor="middle">أهم أسئلة الامتحان في القصة (Key Exam Q&amp;A)</text>
  <text x="738" y="344" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">1. What does Jad want to do at the Eiffel Tower? ➔ He wants to take photographs of Paris from the top.</text>
  <text x="738" y="366" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">2. What happens at the top? ➔ It is very crowded, and the crowd pushes them back into the lift.</text>
  <text x="738" y="388" font-size="10.8" font-weight="700" fill="#1e293b" text-anchor="end">3. Why does everyone say "Use your hands!" to Johnny? ➔ Because he tried to manage things clumsily without hands.</text>

  <text x="756" y="424" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="424" font-size="10.5" font-weight="bold" fill="#4338ca" text-anchor="start">النظام التعليمي التفاعلي • اللغة الإنجليزية</text>
</svg>`
  }
];

window.getEnglishDiagram = function(lessonId) {
  if (!window.ENGLISH_DIAGRAMS) return null;
  const lid = Number(lessonId);
  return window.ENGLISH_DIAGRAMS.find(function(d) {
    return d.lessonId === lid || (Array.isArray(d.lessonIds) && d.lessonIds.includes(lid));
  }) || null;
};

window.getEnglishDiagramsForLesson = function(lessonId) {
  if (!window.ENGLISH_DIAGRAMS) return [];
  const lid = Number(lessonId);
  return window.ENGLISH_DIAGRAMS.filter(function(d) {
    return d.lessonId === lid || (Array.isArray(d.lessonIds) && d.lessonIds.includes(lid));
  });
};
