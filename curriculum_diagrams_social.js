// Comprehensive Interactive Educational System - النظام التعليمي التفاعلي الشامل
// Social Studies Interactive Vector Maps & Diagrams - الخرائط والمخططات التوضيحية المتجهية لمنهج الاجتماعيات
// إعداد وتطوير: إعداد المهندس أسامة خليل هاشم
// معتمد ومطابق لكتاب وزارة التربية العراقية الرسمي (بابان • 6 فصول • 140 صفحة أصلية)

window.SOCIAL_DIAGRAMS = [
  {
    id: 'diag_soc_arab_world_map',
    lessonId: 9011,
    chapterId: 901,
    title: 'خريطة العالم العربي والموقع الفلكي والمضائق البحرية الأربعة',
    category: 'جغرافية العالم العربي',
    formula: 'الموقع الفلكي: 2° جنوباً – 37° شمالاً  •  17° غرباً – 60° شرقاً  •  المساحة: ~13.53 مليون كم²',
    summary: 'يمتد العالم العربي في جناحين (آسيوي 29.2% وأفريقي 70.8%) ويطل على محيطين وبحار حيوية ويتحكم بأربعة مضائق وممرات مائية استراتيجية: جبل طارق، قناة السويس، باب المندب، ومضيق هرمز.',
    keyPoints: [
      'الجناح الأفريقي يشمل 70.8% من المساحة الكلية، والآسيوي يشمل 29.2%.',
      'يتوسط العالم العربي قارات العالم القديم الثلاث (آسيا وأفريقيا وأوروبا).',
      'مضيق جبل طارق يربط المتوسط بالمحيط الأطلسي، وقناة السويس تربطه بالبحر الأحمر.',
      'باب المندب يربط البحر الأحمر بخليج عدن فالمحيط الهندي، وهرمز يربط الخليج العربي بخليج عُمان.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <defs>
    <linearGradient id="socSeaBg1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#eff6ff"/>
      <stop offset="100%" stop-color="#dbeafe"/>
    </linearGradient>
  </defs>
  <rect width="780" height="440" rx="12" fill="url(#socSeaBg1)"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#b45309"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">خريطة العالم العربي: الجناحان الآسيوي والأفريقي والمضائق البحرية الاستراتيجية</text>

  <!-- Schematic Map Canvas -->
  <rect x="24" y="64" width="510" height="325" rx="12" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="1.8"/>
  <!-- Latitude / Longitude Grid -->
  <line x1="24" y1="115" x2="534" y2="115" stroke="#bae6fd" stroke-dasharray="4 4"/>
  <line x1="24" y1="220" x2="534" y2="220" stroke="#93c5fd" stroke-dasharray="6 4"/>
  <line x1="24" y1="325" x2="534" y2="325" stroke="#bae6fd" stroke-dasharray="4 4"/>
  <text x="42" y="108" font-size="10" font-weight="bold" fill="#0369a1">37° N</text>
  <text x="42" y="213" font-size="10" font-weight="bold" fill="#0369a1">مدار السرطان 23.5° N</text>
  <text x="42" y="318" font-size="10" font-weight="bold" fill="#0369a1">2° S</text>

  <!-- Mediterranean Sea Label -->
  <text x="235" y="102" font-size="12" font-weight="bold" fill="#0284c7" text-anchor="middle">البحر المتوسط</text>
  <text x="46" y="210" font-size="11" font-weight="bold" fill="#0284c7" text-anchor="middle" transform="rotate(-90 46 210)">المحيط الأطلسي</text>

  <!-- African Wing Polygon -->
  <path d="M 76 135 L 155 128 L 235 135 L 295 142 L 315 168 L 348 258 L 368 295 L 332 342 L 260 322 L 190 295 L 118 282 L 70 232 Z" fill="#fef3c7" stroke="#b45309" stroke-width="2.4"/>
  <text x="198" y="220" font-size="14" font-weight="bold" fill="#78350f" text-anchor="middle">الجناح الأفريقي</text>
  <text x="198" y="240" font-size="12" font-weight="bold" fill="#92400e" text-anchor="middle">70.8% من المساحة</text>
  <text x="198" y="260" font-size="10.5" fill="#78350f" text-anchor="middle">(المغرب العربي • وادي النيل • القرن الأفريقي)</text>

  <!-- Red Sea Corridor -->
  <path d="M 318 158 L 366 254" stroke="#0284c7" stroke-width="11" stroke-linecap="round"/>
  <text x="327" y="218" font-size="9.5" font-weight="bold" fill="#0369a1" text-anchor="middle" transform="rotate(62 327 218)">البحر الأحمر</text>

  <!-- Asian Wing Polygon -->
  <path d="M 332 135 L 395 106 L 452 122 L 478 164 L 512 204 L 490 250 L 408 265 L 372 254 L 332 168 Z" fill="#fde68a" stroke="#b45309" stroke-width="2.4"/>
  <text x="415" y="182" font-size="13.5" font-weight="bold" fill="#78350f" text-anchor="middle">الجناح الآسيوي</text>
  <text x="415" y="202" font-size="12" font-weight="bold" fill="#92400e" text-anchor="middle">29.2% من المساحة</text>
  <text x="415" y="222" font-size="10.5" fill="#78350f" text-anchor="middle">(العراق • الشام • شبه الجزيرة)</text>

  <!-- Arabian Gulf & Indian Ocean -->
  <text x="488" y="152" font-size="10" font-weight="bold" fill="#0369a1" text-anchor="middle">الخليج العربي</text>
  <text x="462" y="342" font-size="12" font-weight="bold" fill="#0284c7" text-anchor="middle">المحيط الهندي وبحر العرب</text>

  <!-- 4 Straits Badges on Map -->
  <circle cx="82" cy="132" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
  <rect x="30" y="72" width="110" height="24" rx="5" fill="#dc2626"/>
  <text x="85" y="88" font-size="10.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. مضيق جبل طارق</text>

  <circle cx="318" cy="152" r="7" fill="#059669" stroke="#ffffff" stroke-width="2"/>
  <rect x="246" y="72" width="106" height="24" rx="5" fill="#059669"/>
  <text x="299" y="88" font-size="10.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. قناة السويس</text>

  <circle cx="370" cy="260" r="7" fill="#7c3aed" stroke="#ffffff" stroke-width="2"/>
  <rect x="314" y="280" width="110" height="24" rx="5" fill="#7c3aed"/>
  <text x="369" y="296" font-size="10.5" font-weight="bold" fill="#ffffff" text-anchor="middle">3. مضيق باب المندب</text>

  <circle cx="486" cy="176" r="7" fill="#ea580c" stroke="#ffffff" stroke-width="2"/>
  <rect x="418" y="72" width="104" height="24" rx="5" fill="#ea580c"/>
  <text x="470" y="88" font-size="10.5" font-weight="bold" fill="#ffffff" text-anchor="middle">4. مضيق هرمز</text>

  <!-- Side Analytical Card -->
  <rect x="546" y="64" width="212" height="325" rx="12" fill="#ffffff" stroke="#fde68a" stroke-width="1.6"/>
  <rect x="546" y="64" width="212" height="34" rx="10" fill="#92400e"/>
  <text x="652" y="86" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الخصائص الجغرافية والاستراتيجية</text>

  <text x="744" y="120" font-size="11.5" font-weight="bold" fill="#78350f" text-anchor="end">📍 الموقع الفلكي:</text>
  <text x="744" y="138" font-size="10.5" fill="#334155" text-anchor="end">• دائرتا عرض: 2° جنوباً – 37° شمالاً</text>
  <text x="744" y="155" font-size="10.5" fill="#334155" text-anchor="end">• خطا طول: 17° غرباً – 60° شرقاً</text>

  <line x1="560" y1="168" x2="744" y2="168" stroke="#fef3c7"/>
  <text x="744" y="190" font-size="11.5" font-weight="bold" fill="#78350f" text-anchor="end">📐 المساحة الإجمالية:</text>
  <text x="744" y="208" font-size="10.5" fill="#334155" text-anchor="end">حوالي 13.53 مليون كم²</text>
  <text x="744" y="225" font-size="10.5" fill="#334155" text-anchor="end">يتوسط القارات الثلاث ويطل</text>
  <text x="744" y="242" font-size="10.5" fill="#334155" text-anchor="end">على ممرات التجارة العالمية.</text>

  <line x1="560" y1="255" x2="744" y2="255" stroke="#fef3c7"/>
  <text x="744" y="277" font-size="11.5" font-weight="bold" fill="#78350f" text-anchor="end">⚓ أهمية الموقع:</text>
  <text x="744" y="295" font-size="10.5" fill="#334155" text-anchor="end">• حلقة وصل برية وبحرية عالمية</text>
  <text x="744" y="313" font-size="10.5" fill="#334155" text-anchor="end">• مركز الأديان السماوية والحضارات</text>
  <text x="744" y="331" font-size="10.5" fill="#334155" text-anchor="end">• تنوع المناخ والموارد الطبيعية</text>
  <text x="744" y="349" font-size="10.5" fill="#334155" text-anchor="end">• إشراف كامل على 4 مضائق حيوية</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#b45309" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_mountains_relief_map',
    lessonId: 9013,
    lessonIds: [9012, 9013, 9014],
    chapterId: 901,
    title: 'خريطة تضاريس العالم العربي والسلاسل الجبلية الأربع',
    category: 'جغرافية العالم العربي',
    formula: 'طوبقال (الأطلس: 4165 م) • هلكرد (شمال العراق: 3600 م) • القرنة السوداء (بلاد الشام: 3088 م)',
    summary: 'تتنوع تضاريس العالم العربي بين السلاسل الجبلية الأربع (شمال العراق، بلاد الشام، البحر الأحمر، الأطلس) والهضاب (هضبة أفريقيا الشمالية وهضبة شبه الجزيرة) والسهول الساحلية والفيضية الخصبة.',
    keyPoints: [
      'جبال الأطلس في المغرب العربي تضم أعلى قمة عربية وهي جبل طوبقال (4165 م).',
      'جبال شمال العراق التوائية تمتد من الشمال الغربي إلى الجنوب الشرقي وتضم قمة هلكرد (3600 م) بسلسلة حصاروست.',
      'جبال بلاد الشام التوائية وانكسارية بموازاة الساحل الشرقي للمتوسط وأعلاها القرنة السوداء (3088 م).',
      'جبال البحر الأحمر انكسارية تمتد على جانبيه الشرقي (مدين والحجاز وعسير واليمن) والغربي.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#fffbeb"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#92400e"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">خريطة التضاريس والسلاسل الجبلية الأربع والهضاب والسهول في العالم العربي</text>

  <!-- Map Box -->
  <rect x="24" y="64" width="465" height="325" rx="12" fill="#f0f9ff" stroke="#bae6fd" stroke-width="1.6"/>
  <!-- Landmasses -->
  <path d="M 55 128 L 285 136 L 325 256 L 265 322 L 95 280 L 55 215 Z" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
  <path d="M 325 130 L 410 100 L 468 152 L 452 248 L 368 256 L 325 162 Z" fill="#fde68a" stroke="#d97706" stroke-width="1.8"/>

  <!-- Mountain Range 1: Atlas -->
  <polygon points="75,148 92,126 110,148" fill="#92400e"/>
  <polygon points="105,146 122,122 140,146" fill="#78350f"/>
  <text x="115" y="114" font-size="10.5" font-weight="bold" fill="#78350f" text-anchor="middle">4. جبال الأطلس</text>
  <text x="115" y="162" font-size="9.5" font-weight="bold" fill="#b91c1c" text-anchor="middle">طوبقال 4165 م</text>

  <!-- Mountain Range 2: Sham -->
  <polygon points="326,158 336,136 346,158" fill="#92400e"/>
  <text x="302" y="124" font-size="10" font-weight="bold" fill="#78350f" text-anchor="middle">2. جبال بلاد الشام</text>
  <text x="295" y="138" font-size="9" font-weight="bold" fill="#b45309" text-anchor="middle">القرنة السوداء 3088 م</text>

  <!-- Mountain Range 3: North Iraq -->
  <polygon points="402,122 414,98 426,122" fill="#78350f"/>
  <polygon points="418,128 430,104 442,128" fill="#92400e"/>
  <text x="424" y="88" font-size="10" font-weight="bold" fill="#78350f" text-anchor="middle">1. جبال شمال العراق</text>
  <text x="424" y="142" font-size="9.5" font-weight="bold" fill="#b91c1c" text-anchor="middle">هلكرد 3600 م</text>

  <!-- Mountain Range 4: Red Sea -->
  <polygon points="354,195 362,175 370,195" fill="#92400e"/>
  <polygon points="366,225 374,205 382,225" fill="#92400e"/>
  <text x="405" y="214" font-size="10" font-weight="bold" fill="#78350f" text-anchor="middle">3. جبال البحر الأحمر</text>

  <!-- Plains & Plateaus -->
  <rect x="135" y="205" width="128" height="34" rx="6" fill="rgba(255,255,255,0.85)" stroke="#d97706"/>
  <text x="199" y="220" font-size="10" font-weight="bold" fill="#78350f" text-anchor="middle">الهضبة الأفريقية الشمالية</text>
  <text x="199" y="233" font-size="9" fill="#92400e" text-anchor="middle">الواحات • الكثبان • المنخفضات</text>

  <rect x="380" y="160" width="84" height="32" rx="6" fill="#dcfce7" stroke="#16a34a"/>
  <text x="422" y="175" font-size="9.5" font-weight="bold" fill="#14532d" text-anchor="middle">السهل الرسوبي</text>
  <text x="422" y="187" font-size="8.5" fill="#15803d" text-anchor="middle">وادي الرافدين</text>

  <rect x="242" y="155" width="60" height="45" rx="6" fill="#dcfce7" stroke="#16a34a"/>
  <text x="272" y="175" font-size="9" font-weight="bold" fill="#14532d" text-anchor="middle">دلتا ووادي</text>
  <text x="272" y="189" font-size="9" font-weight="bold" fill="#14532d" text-anchor="middle">النيل</text>

  <!-- Elevation Comparison Chart -->
  <rect x="502" y="64" width="256" height="325" rx="12" fill="#ffffff" stroke="#fde68a" stroke-width="1.6"/>
  <text x="630" y="88" font-size="13" font-weight="bold" fill="#78350f" text-anchor="middle">مقارنة أعلى القمم الجبلية العربية</text>

  <!-- Bars -->
  <text x="742" y="120" font-size="11" font-weight="bold" fill="#334155" text-anchor="end">جبل طوبقال (الأطلس - المغرب): 4165 م</text>
  <rect x="520" y="127" width="220" height="16" rx="4" fill="#b45309"/>

  <text x="742" y="164" font-size="11" font-weight="bold" fill="#334155" text-anchor="end">قمة هلكرد (حصاروست - العراق): 3600 م</text>
  <rect x="550" y="171" width="190" height="16" rx="4" fill="#d97706"/>

  <text x="742" y="208" font-size="11" font-weight="bold" fill="#334155" text-anchor="end">القرنة السوداء (بلاد الشام): 3088 م</text>
  <rect x="577" y="215" width="163" height="16" rx="4" fill="#f59e0b"/>

  <line x1="520" y1="248" x2="742" y2="248" stroke="#fde68a"/>
  <text x="742" y="270" font-size="11.5" font-weight="bold" fill="#15803d" text-anchor="end">🌾 أقسام السهول العربية:</text>
  <text x="742" y="290" font-size="10.2" fill="#334155" text-anchor="end">1. السهول الساحلية: تمتد بمحاذاة البحار</text>
  <text x="742" y="307" font-size="10.2" fill="#334155" text-anchor="end">   والمحيطات (المتوسط، الأطلسي، الخليج).</text>
  <text x="742" y="328" font-size="10.2" fill="#334155" text-anchor="end">2. السهول الفيضية والرسوبية: كونتها الأنهار</text>
  <text x="742" y="345" font-size="10.2" fill="#334155" text-anchor="end">   مثل وادي الرافدين ودلتا النيل (عالية الخصوبة).</text>
  <text x="742" y="369" font-size="10.2" font-weight="bold" fill="#b45309" text-anchor="end">★ الهضاب: المظهر التضاريسي المميز للسطح.</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#b45309" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_climate_zones_map',
    lessonId: 9016,
    lessonIds: [9015, 9016],
    chapterId: 901,
    title: 'خريطة الأقاليم المناخية الخمسة والنبات الطبيعي في العالم العربي',
    category: 'المناخ والموارد المائية',
    formula: 'الأقاليم الخمسة: البحر المتوسط • شبه الجاف (السهوب) • الصحراوي • المداري المطير • الاستوائي',
    summary: 'يتدرج مناخ العالم العربي من الشمال إلى الجنوب في خمسة أقاليم مناخية رئيسية، لكل إقليم خصائصه الحرارية والمطرية ونباته الطبيعي المميز تبعاً لدوائر العرض والتضاريس والقرب من المسطحات المائية.',
    keyPoints: [
      'إقليم البحر المتوسط: صيف حار جاف وشتاء دافئ ممطر؛ تنمو فيه غابات الصنوبر والسنديان.',
      'الإقليم شبه الجاف (السهوب): إقليم انتقالي بين المتوسط والصحراوي؛ تنمو فيه الأعشاب القصيرة.',
      'الإقليم الصحراوي: أوسع الأقاليم العربية مساحةً؛ يمتاز بالتطرف الحراري وندرة الأمطار ونباتاته الشوكية.',
      'الإقليم المداري المطير والإقليم الاستوائي في الجنوب: أمطار صيفية أو طوال العام وغابات مدارية واستوائية.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f8fafc"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0369a1"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">خريطة وتدرج الأقاليم المناخية الخمسة والنبات الطبيعي في العالم العربي</text>

  <!-- 5 Climate Zone Bands (North -> South) -->
  <g transform="translate(26, 66)">
    <rect x="0" y="0" width="440" height="58" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="1.6"/>
    <text x="424" y="23" font-size="12.5" font-weight="bold" fill="#14532d" text-anchor="end">1. إقليم مناخ البحر المتوسط (السواحل الشمالية)</text>
    <text x="424" y="44" font-size="10.5" fill="#166534" text-anchor="end">صيف حار جاف • شتاء دافئ ممطر • غابات الصنوبر والسنديان والبلوط</text>
    <text x="20" y="36" font-size="22">🌲</text>

    <rect x="0" y="66" width="440" height="58" rx="8" fill="#ecfccb" stroke="#65a30d" stroke-width="1.6"/>
    <text x="424" y="89" font-size="12.5" font-weight="bold" fill="#3f6212" text-anchor="end">2. الإقليم شبه الجاف / السهوب (منطقة انتقالية)</text>
    <text x="424" y="110" font-size="10.5" fill="#4d7c0f" text-anchor="end">أكثر حرارة وأقل مطراً من المتوسط • أعشاب قصيرة ومراعٍ طبيعية</text>
    <text x="20" y="102" font-size="22">🌾</text>

    <rect x="0" y="132" width="440" height="72" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
    <text x="424" y="156" font-size="13" font-weight="bold" fill="#78350f" text-anchor="end">3. الإقليم الصحراوي (أوسع الأقاليم العربية مساحةً)</text>
    <text x="424" y="177" font-size="10.5" fill="#92400e" text-anchor="end">تطرف حراري (شديد الحرارة صيفاً) وأمطار نادرة (&lt; 100 ملم)</text>
    <text x="424" y="194" font-size="10.5" fill="#92400e" text-anchor="end">نباتات شوكية صحراوية تتحمل الجفاف كالصبار والأثل والنخيل بالواحات</text>
    <text x="20" y="174" font-size="24">🏜️</text>

    <rect x="0" y="212" width="440" height="58" rx="8" fill="#fef08a" stroke="#ca8a04" stroke-width="1.6"/>
    <text x="424" y="235" font-size="12.5" font-weight="bold" fill="#854d0e" text-anchor="end">4. الإقليم المداري المطير (السودان واليمن وموريتانيا)</text>
    <text x="424" y="256" font-size="10.5" fill="#a16207" text-anchor="end">أمطار صيفية غزيرة وشتاء جاف • حشائش السافانا الطويلة</text>
    <text x="20" y="248" font-size="22">🦒</text>

    <rect x="0" y="278" width="440" height="52" rx="8" fill="#d1fae5" stroke="#059669" stroke-width="1.6"/>
    <text x="424" y="300" font-size="12.5" font-weight="bold" fill="#064e3b" text-anchor="end">5. الإقليم الاستوائي (أقصى جنوب الصومال)</text>
    <text x="424" y="320" font-size="10.5" fill="#065f46" text-anchor="end">حرارة مرتفعة وأمطار دائمة طوال السنة • غابات استوائية كثيفة</text>
    <text x="20" y="311" font-size="22">🌴</text>
  </g>

  <!-- Right Panel: Factors & Seasons -->
  <rect x="484" y="66" width="272" height="330" rx="12" fill="#ffffff" stroke="#bae6fd" stroke-width="1.6"/>
  <rect x="484" y="66" width="272" height="32" rx="10" fill="#0284c7"/>
  <text x="620" y="87" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">العوامل المؤثرة في مناخ العالم العربي</text>

  <text x="742" y="122" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">1. الموقع الفلكي (دوائر العرض):</text>
  <text x="742" y="139" font-size="10" fill="#334155" text-anchor="end">تنوع الزاوية الشمسية من 2° جنوباً إلى 37° شمالاً.</text>

  <text x="742" y="164" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">2. توزيع اليابسة والماء:</text>
  <text x="742" y="181" font-size="10" fill="#334155" text-anchor="end">اتساع اليابسة يقلل تأثير البحار في المناطق الداخلية.</text>

  <text x="742" y="206" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">3. التضاريس الجبلية والارتفاع:</text>
  <text x="742" y="223" font-size="10" fill="#334155" text-anchor="end">تعتدل الحرارة فوق الجبال وتزداد الأمطار التضاريسية.</text>

  <line x1="500" y1="242" x2="742" y2="242" stroke="#e2e8f0"/>
  <text x="742" y="264" font-size="11.5" font-weight="bold" fill="#b45309" text-anchor="end">☀️ الحالة المناخية صيفاً:</text>
  <text x="742" y="282" font-size="10" fill="#334155" text-anchor="end">تتعامد الشمس على مدار السرطان؛ ارتفاع الحرارة</text>
  <text x="742" y="298" font-size="10" fill="#334155" text-anchor="end">وقلة الأمطار عدا الأقاليم المدارية والجنوبية.</text>

  <text x="742" y="324" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">🌧️ الحالة المناخية شتاءً:</text>
  <text x="742" y="342" font-size="10" fill="#334155" text-anchor="end">تتعامد الشمس على مدار الجدي؛ تنخفض الحرارة</text>
  <text x="742" y="358" font-size="10" fill="#334155" text-anchor="end">وتسقط الأمطار في الشمال والثلوج على القمم.</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_rivers_network_map',
    lessonId: 9017,
    chapterId: 901,
    title: 'خريطة الأنهار الطويلة في العالم العربي (دجلة والفرات والنيل)',
    category: 'المناخ والموارد المائية',
    formula: 'النيل: 6670 كم  •  الفرات: 2940 كم  •  دجلة: 1900 كم  •  شط العرب: 180 كم',
    summary: 'تمثل أنهار دجلة والفرات والنيل شريان الحياة والزراعة في العالم العربي، وتنبع جميعها من خارج حدوده ثم تصب في البحار المجاورة بعد أن ترفدها عدة روافد وبحيرات.',
    keyPoints: [
      'نهر الفرات (2940 كم): ينبع من المرتفعات الشرقية في تركيا، ويدخل سوريا عند جرابلس والعراق عند القائم.',
      'نهر دجلة (1900 كم): ينبع من بحيرة كولجك في تركيا، يدخل العراق عند فيشخابور، وتصب فيه 5 روافد (الخابور، الزاب الكبير، الزاب الصغير، العظيم، ديالى).',
      'يلتقي دجلة والفرات عند كرمة علي مكونين شط العرب (180 كم) الذي يصب في الخليج العربي.',
      'نهر النيل (6670 كم): أطول أنهار العالم، ينبع من هضبة البحيرات (فيكتوريا) وهضبة الحبشة ويصب في البحر المتوسط.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0f9ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0284c7"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">خريطة شبكة الأنهار الطويلة في العالم العربي (دجلة • الفرات • النيل)</text>

  <!-- Left: Nile River Basin -->
  <rect x="24" y="64" width="248" height="328" rx="12" fill="#ffffff" stroke="#7dd3fc" stroke-width="1.6"/>
  <rect x="24" y="64" width="248" height="32" rx="10" fill="#0369a1"/>
  <text x="148" y="85" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">حوض نهر النيل (6670 كم)</text>

  <ellipse cx="148" cy="122" rx="52" ry="13" fill="#bae6fd" stroke="#0284c7"/>
  <text x="148" y="126" font-size="10" font-weight="bold" fill="#0c4a6e" text-anchor="middle">البحر المتوسط (المصب)</text>
  <!-- Delta -->
  <path d="M 148 178 L 122 135 M 148 178 L 174 135" stroke="#0284c7" stroke-width="3" fill="none"/>
  <!-- Main Nile -->
  <path d="M 148 178 L 148 260" stroke="#0284c7" stroke-width="5" fill="none"/>
  <text x="140" y="218" font-size="10" font-weight="bold" fill="#0369a1" text-anchor="end">النهر الرئيسي</text>
  <!-- Tributaries -->
  <path d="M 148 260 Q 128 308 110 345" stroke="#0ea5e9" stroke-width="3.5" fill="none"/>
  <path d="M 148 260 Q 186 290 218 320" stroke="#2563eb" stroke-width="3.5" fill="none"/>
  <circle cx="148" cy="260" r="5" fill="#dc2626"/>
  <text x="136" y="264" font-size="9.5" font-weight="bold" fill="#dc2626" text-anchor="end">الخرطوم</text>
  <ellipse cx="105" cy="356" rx="44" ry="14" fill="#dbeafe" stroke="#2563eb"/>
  <text x="105" y="360" font-size="9.5" font-weight="bold" fill="#1e3a8a" text-anchor="middle">بحيرة فيكتوريا</text>
  <ellipse cx="222" cy="326" rx="38" ry="14" fill="#dcfce7" stroke="#16a34a"/>
  <text x="222" y="330" font-size="9.5" font-weight="bold" fill="#14532d" text-anchor="middle">هضبة الحبشة</text>
  <text x="205" y="286" font-size="9" font-weight="bold" fill="#1d4ed8">النيل الأزرق</text>
  <text x="98" y="312" font-size="9" font-weight="bold" fill="#0284c7">النيل الأبيض</text>

  <!-- Right: Tigris & Euphrates -->
  <rect x="288" y="64" width="468" height="328" rx="12" fill="#ffffff" stroke="#fde68a" stroke-width="1.6"/>
  <rect x="288" y="64" width="468" height="32" rx="10" fill="#b45309"/>
  <text x="522" y="85" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">نهرا دجلة (1900 كم) والفرات (2940 كم) وشط العرب</text>

  <!-- Source mountains -->
  <rect x="315" y="106" width="414" height="26" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="522" y="123" font-size="11" font-weight="bold" fill="#78350f" text-anchor="middle">المنابع في المرتفعات التركية (طوروس وبحيرة كولجك)</text>

  <!-- Euphrates Path (left) -->
  <path d="M 380 132 Q 345 200 375 262 Q 405 305 468 326" stroke="#0284c7" stroke-width="4.5" fill="none"/>
  <text x="348" y="218" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">نهر الفرات</text>
  <text x="348" y="233" font-size="9.5" fill="#475569" text-anchor="middle">(جرابلس ➔ القائم)</text>

  <!-- Tigris Path (right) -->
  <path d="M 520 132 Q 528 210 510 272 Q 496 308 468 326" stroke="#0d9488" stroke-width="4.5" fill="none"/>
  <text x="488" y="212" font-size="11" font-weight="bold" fill="#0f766e" text-anchor="end">نهر دجلة</text>
  <text x="488" y="227" font-size="9.5" fill="#475569" text-anchor="end">(فيشخابور)</text>

  <!-- 5 Tigris Tributaries -->
  <line x1="595" y1="158" x2="525" y2="165" stroke="#0d9488" stroke-width="2.5"/>
  <text x="602" y="162" font-size="10" font-weight="bold" fill="#134e4a">1. الخابور</text>
  <line x1="595" y1="186" x2="525" y2="192" stroke="#0d9488" stroke-width="2.5"/>
  <text x="602" y="190" font-size="10" font-weight="bold" fill="#134e4a">2. الزاب الكبير</text>
  <line x1="595" y1="214" x2="522" y2="218" stroke="#0d9488" stroke-width="2.5"/>
  <text x="602" y="218" font-size="10" font-weight="bold" fill="#134e4a">3. الزاب الصغير</text>
  <line x1="595" y1="242" x2="516" y2="246" stroke="#0d9488" stroke-width="2.5"/>
  <text x="602" y="246" font-size="10" font-weight="bold" fill="#134e4a">4. العظيم (محلي)</text>
  <line x1="595" y1="270" x2="508" y2="275" stroke="#0d9488" stroke-width="2.5"/>
  <text x="602" y="274" font-size="10" font-weight="bold" fill="#134e4a">5. ديالى</text>

  <!-- Confluence & Shatt al-Arab -->
  <circle cx="468" cy="326" r="6" fill="#dc2626"/>
  <text x="580" y="328" font-size="10.5" font-weight="bold" fill="#dc2626">التقاء دجلة والفرات (كرمة علي)</text>
  <line x1="468" y1="332" x2="468" y2="358" stroke="#2563eb" stroke-width="6"/>
  <ellipse cx="468" cy="372" rx="95" ry="14" fill="#bae6fd" stroke="#0284c7"/>
  <text x="468" y="376" font-size="10.5" font-weight="bold" fill="#0c4a6e" text-anchor="middle">شط العرب (180 كم) ➔ الخليج العربي</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0284c7" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_water_resources_chart',
    lessonId: 9018,
    lessonIds: [9018, 9019],
    chapterId: 901,
    title: 'مخطط الأنهار القصيرة والداخلية والبحيرات والمياه الجوفية',
    category: 'المناخ والموارد المائية',
    formula: 'الأنهار القصيرة (المتوسط والمحيط) • الأنهار الداخلية (الأردن وبردى) • البحيرات والمياه الجوفية',
    summary: 'إلى جانب الأنهار الطويلة، يضم العالم العربي أنهاراً قصيرة سريعة الجريان تصب في البحار والمحيطات، وأنهاراً داخلية كالأردن وبردى، فضلاً عن البحيرات والمياه الجوفية التي تغذي الواحات.',
    keyPoints: [
      'أنهار بلاد الشام القصيرة: الليطاني والعاصي (تنبع من المرتفعات وتصب في المتوسط).',
      'أنهار المغرب العربي والصومال: أم الربيع وسبو وملوية والشبيلي وجوبا.',
      'الأنهار الداخلية: نهر الأردن (يصب في البحر الميت) ونهر بردى (يروي غوطة دمشق وينتهي في بحيرة العتيبة).',
      'المياه الجوفية: مخزون باطني عذب يظهر بشكل عيون وواحات ويُستثمر بالآبار والري في المناطق الصحراوية.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0f9ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0369a1"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">منظومة الموارد المائية الأخرى: الأنهار القصيرة والداخلية والبحيرات والمياه الجوفية</text>

  <!-- 4 Cards Grid -->
  <g transform="translate(26, 68)">
    <!-- Card 1: Short Rivers -->
    <rect x="0" y="0" width="356" height="152" rx="10" fill="#ffffff" stroke="#7dd3fc" stroke-width="1.6"/>
    <rect x="0" y="0" width="356" height="30" rx="10" fill="#0284c7"/>
    <text x="178" y="20" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. الأنهار القصيرة في العالم العربي</text>
    <text x="340" y="54" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">• أنهار بلاد الشام: الليطاني، العاصي (البحر المتوسط)</text>
    <text x="340" y="76" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">• أنهار المغرب العربي: أم الربيع، سبو، ملوية، المجردة</text>
    <text x="340" y="98" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">• أنهار الصومال: جوبا والشبيلي (المحيط الهندي)</text>
    <text x="340" y="124" font-size="10.2" fill="#475569" text-anchor="end">✓ تمتاز بقصر مجراها وقرب منابعها من مصباتها البحرية.</text>

    <!-- Card 2: Internal Rivers -->
    <rect x="372" y="0" width="356" height="152" rx="10" fill="#ffffff" stroke="#5eead4" stroke-width="1.6"/>
    <rect x="372" y="0" width="356" height="30" rx="10" fill="#0d9488"/>
    <text x="550" y="20" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. الأنهار الداخلية (التي لا تصب في البحار)</text>
    <text x="712" y="56" font-size="11.5" font-weight="bold" fill="#0f766e" text-anchor="end">• نهر الأردن: ينبع من جبل الشيخ ويصب في البحر الميت.</text>
    <text x="712" y="82" font-size="11.5" font-weight="bold" fill="#0f766e" text-anchor="end">• نهر بردى: ينبع من المرتفعات الشرقية بلبنان ويروي</text>
    <text x="712" y="102" font-size="11" fill="#334155" text-anchor="end">   مدينة دمشق وغوطتها وينتهي في بحيرة العتيبة.</text>
    <text x="712" y="128" font-size="10.2" fill="#475569" text-anchor="end">✓ مورد مائي أساسي للزراعة الداخلية والاستقرار البشري.</text>

    <!-- Card 3: Lakes & Marshes -->
    <rect x="0" y="168" width="356" height="152" rx="10" fill="#ffffff" stroke="#a5b4fc" stroke-width="1.6"/>
    <rect x="0" y="168" width="356" height="30" rx="10" fill="#4338ca"/>
    <text x="178" y="188" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">3. مجموعة البحيرات الطبيعية والاصطناعية</text>
    <text x="340" y="222" font-size="11" font-weight="bold" fill="#3730a3" text-anchor="end">• في العراق: بحيرة الثرثار، الحبانية، الرزازة، دوكان، ودربندخان</text>
    <text x="340" y="246" font-size="11" font-weight="bold" fill="#3730a3" text-anchor="end">• في مصر: بحيرة ناصر (السد العالي) وبحيرات الدلتا</text>
    <text x="340" y="270" font-size="11" font-weight="bold" fill="#3730a3" text-anchor="end">• في الشام: بحيرة طبريا، العمق، والبحر الميت</text>
    <text x="340" y="296" font-size="10.2" fill="#475569" text-anchor="end">✓ تسهم في خزن المياه وتوليد الطاقة الكهربائية والسياحة.</text>

    <!-- Card 4: Groundwater -->
    <rect x="372" y="168" width="356" height="152" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.6"/>
    <rect x="372" y="168" width="356" height="30" rx="10" fill="#15803d"/>
    <text x="550" y="188" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">4. المياه الجوفية (الباطنية) وأهميتها</text>
    <text x="712" y="222" font-size="11" font-weight="bold" fill="#166534" text-anchor="end">• تنشأ من تسرب مياه الأمطار والثلوج الذائبة والأنهار</text>
    <text x="712" y="242" font-size="11" fill="#334155" text-anchor="end">   إلى الطبقات الصخرية المسامية وتظهر كينابيع وواحات.</text>
    <text x="712" y="268" font-size="11" font-weight="bold" fill="#166534" text-anchor="end">• أهميتها: قيام الزراعة بالواحات، إقامة المدن والقرى</text>
    <text x="712" y="292" font-size="10.5" fill="#334155" text-anchor="end">   الصحراوية، وسقي المواشي والينابيع المعدنية العلاجية.</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_population_regions',
    lessonId: 9022,
    lessonIds: [9021, 9022],
    chapterId: 902,
    title: 'خريطة الأقاليم السكانية الأربعة وعوامل الكثافة السكانية',
    category: 'السكان والاقتصاد',
    formula: 'الأقاليم السكانية: شبه الجزيرة (20%) • الهلال الخصيب (20%) • شمال أفريقيا (24%) • وادي النيل والقرن (36%)',
    summary: 'يتوزع سكان العالم العربي في أربعة أقاليم سكانية كبرى تتركز كثافتها حول السهول الساحلية ومجاري الأنهار والمدن الصناعية، وتقل في المناطق الصحراوية والوعرة.',
    keyPoints: [
      'إقليم وادي النيل والقرن الأفريقي: يضم نحو 36% من السكان (أكبر نسبة تركز سكاني).',
      'إقليم شمال أفريقيا (المغرب والجزائر وتونس وليبيا وموريتانيا): يضم نحو 24% من السكان.',
      'إقليم الهلال الخصيب (العراق وسوريا والأردن ولبنان وفلسطين): يضم نحو 20% من السكان.',
      'إقليم شبه الجزيرة العربية: يضم نحو 20% من السكان.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#fffbeb"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#b45309"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الأقاليم السكانية الأربعة في العالم العربي وعوامل توزيع الكثافة السكانية</text>

  <!-- Left: Percentage Chart -->
  <rect x="26" y="66" width="376" height="328" rx="12" fill="#ffffff" stroke="#fde68a" stroke-width="1.6"/>
  <text x="214" y="92" font-size="13" font-weight="bold" fill="#78350f" text-anchor="middle">النسبة المئوية لسكان الأقاليم الأربعة</text>

  <text x="382" y="128" font-size="11.5" font-weight="bold" fill="#0f766e" text-anchor="end">1. وادي النيل والقرن الأفريقي (36%)</text>
  <rect x="46" y="136" width="336" height="22" rx="6" fill="#0d9488"/>
  <text x="214" y="151" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">36% — أعلى الأقاليم كثافة (مصر، السودان، الصومال، جيبوتي)</text>

  <text x="382" y="186" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="end">2. شمال أفريقيا / المغرب العربي (24%)</text>
  <rect x="158" y="194" width="224" height="22" rx="6" fill="#0284c7"/>
  <text x="270" y="209" font-size="10.5" font-weight="bold" fill="#ffffff" text-anchor="middle">24% — السواحل والسهول</text>

  <text x="382" y="244" font-size="11.5" font-weight="bold" fill="#7e22ce" text-anchor="end">3. الهلال الخصيب (20%)</text>
  <rect x="196" y="252" width="186" height="22" rx="6" fill="#7e22ce"/>
  <text x="289" y="267" font-size="10.5" font-weight="bold" fill="#ffffff" text-anchor="middle">20% — دجلة والفرات والشام</text>

  <text x="382" y="302" font-size="11.5" font-weight="bold" fill="#b45309" text-anchor="end">4. شبه الجزيرة العربية (20%)</text>
  <rect x="196" y="310" width="186" height="22" rx="6" fill="#d97706"/>
  <text x="289" y="325" font-size="10.5" font-weight="bold" fill="#ffffff" text-anchor="middle">20% — المدن والواحات والنفط</text>

  <rect x="46" y="348" width="336" height="32" rx="6" fill="#fef3c7" stroke="#f59e0b"/>
  <text x="214" y="368" font-size="10.5" font-weight="bold" fill="#78350f" text-anchor="middle">أصل السكان: جزيرة العرب (المستقر الأول) • مجموعات سامية وحامية</text>

  <!-- Right: Density Factors -->
  <rect x="418" y="66" width="338" height="328" rx="12" fill="#ffffff" stroke="#fde68a" stroke-width="1.6"/>
  <rect x="418" y="66" width="338" height="32" rx="10" fill="#78350f"/>
  <text x="587" y="87" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">العوامل المؤثرة في توزيع السكان</text>

  <rect x="434" y="110" width="306" height="128" rx="8" fill="#f0fdf4" stroke="#86efac"/>
  <text x="726" y="132" font-size="12" font-weight="bold" fill="#15803d" text-anchor="end">🌿 أولاً: العوامل الطبيعية</text>
  <text x="726" y="154" font-size="10.8" fill="#1e293b" text-anchor="end">• الموقع البحري: تركز في السواحل والسهول الفيضية</text>
  <text x="726" y="174" font-size="10.8" fill="#1e293b" text-anchor="end">• التضاريس: السهول تجذب السكان لصلاحيتها للزراعة</text>
  <text x="726" y="194" font-size="10.8" fill="#1e293b" text-anchor="end">• المناخ والمياه: الاعتدال وتوفر الأنهار والأمطار</text>
  <text x="726" y="214" font-size="10.8" fill="#1e293b" text-anchor="end">• التربة: التربة الخصبة ترفع الكثافة السكانية</text>

  <rect x="434" y="250" width="306" height="130" rx="8" fill="#eff6ff" stroke="#93c5fd"/>
  <text x="726" y="272" font-size="12" font-weight="bold" fill="#1d4ed8" text-anchor="end">🏭 ثانياً: العوامل البشرية</text>
  <text x="726" y="294" font-size="10.8" fill="#1e293b" text-anchor="end">• الاقتصادية: حقول النفط، الموانئ، والمناطق الصناعية</text>
  <text x="726" y="314" font-size="10.8" fill="#1e293b" text-anchor="end">• طرق النقل والمواصلات: السكك والموانئ التجارية</text>
  <text x="726" y="334" font-size="10.8" fill="#1e293b" text-anchor="end">• الديموغرافية والتاريخية: مراكز الحضارات القديمة</text>
  <text x="726" y="354" font-size="10.8" fill="#1e293b" text-anchor="end">• 3 نطاقات كثافة: مرتفعة (نيل ورافدين)، متوسطة، منخفضة</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#b45309" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_economy_resources_map',
    lessonId: 9025,
    lessonIds: [9023, 9024, 9025, 9026, 9027],
    chapterId: 902,
    title: 'خريطة الموارد الاقتصادية: الزراعة والنفط والثروات المعدنية والتجارة',
    category: 'السكان والاقتصاد',
    formula: 'أقاليم الزراعة (4) • النفط العربي (نصف الاحتياطي العالمي) • الكبريت والفوسفات والحديد • الميزان التجاري',
    summary: 'يمتلك العالم العربي ثروات طبيعية واقتصادية ضخمة تشمل أربعة أقاليم زراعية، وأكبر احتياطي عالمي للنفط والغاز والفوسفات والكبريت، وشبكة تجارية تاريخية وحديثة.',
    keyPoints: [
      'الأقاليم الزراعية الأربعة: المغرب العربي (الأول بنسبة 39.5%)، مصر والسودان، بلاد الشام، وشبه الجزيرة والعراق.',
      'النفط العربي: يمثل قرابة نصف الاحتياطي العالمي؛ ويمتاز بضخامة الإنتاج وقلة كلفة الاستخراج وقربه من الموانئ.',
      'الثروات المعدنية: الفوسفات (المغرب وتونس والأردن والعراق)، الكبريت (المشراق في العراق)، والحديد والنحاس.',
      'التجارة الخارجية: يُقاس أداؤها بالميزان التجاري (الفرق بين قيمة الصادرات والواردات).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f8fafc"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#065f46"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">خريطة النشاط الاقتصادي: الزراعة والثروات المعدنية والنفط والتجارة العربية</text>

  <g transform="translate(26, 68)">
    <!-- Agri Card -->
    <rect x="0" y="0" width="234" height="324" rx="10" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.6"/>
    <rect x="0" y="0" width="234" height="32" rx="10" fill="#16a34a"/>
    <text x="117" y="21" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">🌾 الأقاليم الزراعية والثروة الحيوانية</text>
    <text x="220" y="56" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">• إقليم المغرب العربي: 39.5% (الأول)</text>
    <text x="220" y="78" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">• إقليم مصر والسودان: 20.7%</text>
    <text x="220" y="100" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">• إقليم بلاد الشام: 12.2%</text>
    <text x="220" y="122" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">• شبه الجزيرة والعراق: 27.6%</text>
    <line x1="16" y1="138" x2="218" y2="138" stroke="#86efac"/>
    <text x="220" y="160" font-size="11" font-weight="bold" fill="#065f46" text-anchor="end">أهم المحاصيل الغذائية والنقدية:</text>
    <text x="220" y="182" font-size="10.2" fill="#334155" text-anchor="end">• الحبوب: القمح والشعير والرز</text>
    <text x="220" y="202" font-size="10.2" fill="#334155" text-anchor="end">• الصناعية: القطن وقصب السكر</text>
    <text x="220" y="222" font-size="10.2" fill="#334155" text-anchor="end">• الأشجار: النخيل والزيتون والحمضيات</text>
    <line x1="16" y1="238" x2="218" y2="238" stroke="#86efac"/>
    <text x="220" y="260" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="end">🐄 الثروة الحيوانية والسمكية:</text>
    <text x="220" y="280" font-size="10" fill="#334155" text-anchor="end">الأغنام والماعز والأبقار والإبل؛</text>
    <text x="220" y="298" font-size="10" fill="#334155" text-anchor="end">ومصائد المحيط الأطلسي والخليج.</text>

    <!-- Oil & Minerals Card -->
    <rect x="248" y="0" width="234" height="324" rx="10" fill="#fffbeb" stroke="#d97706" stroke-width="1.6"/>
    <rect x="248" y="0" width="234" height="32" rx="10" fill="#b45309"/>
    <text x="365" y="21" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">🛢️ النفط والغاز والثروات المعدنية</text>
    <text x="468" y="56" font-size="11" font-weight="bold" fill="#78350f" text-anchor="end">خصائص النفط العربي:</text>
    <text x="468" y="76" font-size="10.2" fill="#334155" text-anchor="end">1. ضخامة الإنتاج والاحتياطي (~50%)</text>
    <text x="468" y="96" font-size="10.2" fill="#334155" text-anchor="end">2. قربه من موانئ التصدير العالمية</text>
    <text x="468" y="116" font-size="10.2" fill="#334155" text-anchor="end">3. انخفاض تكاليف استخراجه ونقله</text>
    <line x1="264" y1="132" x2="466" y2="132" stroke="#fde68a"/>
    <text x="468" y="154" font-size="11" font-weight="bold" fill="#78350f" text-anchor="end">أهم الثروات المعدنية اللافلزية والفلزية:</text>
    <text x="468" y="176" font-size="10.2" fill="#334155" text-anchor="end">• الفوسفات: المغرب، تونس، الأردن، العراق</text>
    <text x="468" y="196" font-size="10.2" fill="#334155" text-anchor="end">• الكبريت: حقل المشراق في العراق</text>
    <text x="468" y="216" font-size="10.2" fill="#334155" text-anchor="end">• الغاز الطبيعي: قطر، الجزائر، السعودية</text>
    <text x="468" y="236" font-size="10.2" fill="#334155" text-anchor="end">• الحديد والنحاس والرصاص: موريتانيا والمغرب</text>
    <rect x="262" y="258" width="206" height="48" rx="6" fill="#fef3c7" stroke="#f59e0b"/>
    <text x="365" y="278" font-size="10.5" font-weight="bold" fill="#78350f" text-anchor="middle">الصناعات: التكرير والبتروكيمياويات</text>
    <text x="365" y="296" font-size="10" fill="#92400e" text-anchor="middle">الأسمدة الفوسفاتية، الإسمنت، والنسيج</text>

    <!-- Trade & Tourism Card -->
    <rect x="496" y="0" width="234" height="324" rx="10" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
    <rect x="496" y="0" width="234" height="32" rx="10" fill="#1d4ed8"/>
    <text x="613" y="21" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">🚢 التجارة والميزان التجاري والسياحة</text>
    <text x="716" y="56" font-size="11" font-weight="bold" fill="#1e3a8a" text-anchor="end">أنواع التجارة العربية:</text>
    <text x="716" y="76" font-size="10.2" fill="#334155" text-anchor="end">• تجارة داخلية (بينية): بين الدول العربية</text>
    <text x="716" y="96" font-size="10.2" fill="#334155" text-anchor="end">• تجارة خارجية: مع أسواق العالم</text>
    <line x1="512" y1="112" x2="714" y2="112" stroke="#bfdbfe"/>
    <text x="716" y="134" font-size="11" font-weight="bold" fill="#1e3a8a" text-anchor="end">⚖️ الميزان التجاري العربي:</text>
    <text x="716" y="154" font-size="10.2" fill="#15803d" text-anchor="end">• فائض: الصادرات &gt; الواردات (الدول النفطية)</text>
    <text x="716" y="174" font-size="10.2" fill="#b45309" text-anchor="end">• عجز: الواردات &gt; الصادرات</text>
    <text x="716" y="194" font-size="10.2" fill="#334155" text-anchor="end">• متعادل: تساوي الصادرات والواردات</text>
    <line x1="512" y1="210" x2="714" y2="210" stroke="#bfdbfe"/>
    <text x="716" y="232" font-size="11" font-weight="bold" fill="#1e3a8a" text-anchor="end">🏛️ أهم مقومات السياحة:</text>
    <text x="716" y="254" font-size="10.2" fill="#334155" text-anchor="end">• دينية: مكة، المدينة، النجف، كربلاء، القدس</text>
    <text x="716" y="274" font-size="10.2" fill="#334155" text-anchor="end">• أثرية: بابل، أور، الأهرامات، تدمر، البتراء</text>
    <text x="716" y="294" font-size="10.2" fill="#334155" text-anchor="end">• طبيعية: المصايف والشواطئ والأهوار</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#065f46" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_arabia_pre_islam_map',
    lessonId: 9031,
    lessonIds: [9031, 9032, 9033, 9034, 9035],
    chapterId: 903,
    title: 'خريطة شبه الجزيرة العربية قبل الإسلام: الأقاليم والقوافل والأسواق والمعتقدات',
    category: 'تاريخ شبه الجزيرة ومكة',
    formula: 'الأقاليم: الحجاز، نجد، تهامة، اليمن، العروض  •  الأسواق: عكاظ، مجنة، ذو المجاز  •  الحنيفية ملة إبراهيم (ع)',
    summary: 'اتسمت شبه الجزيرة العربية قبل الإسلام بتنظيم قبلي واجتماعي، وطرق تجارية كبرى (رحلتا الشتاء والصيف)، وأسواق أدبية وتجارية موسمية، وتنوع في الأديان والمعتقدات في مقدمتها الحنيفية.',
    keyPoints: [
      'أبرز الأقاليم: الحجاز (مكة ويثرب والطائف)، تهامة (الساحل الغربي)، نجد (الهضبة الوسطى)، اليمن، والعروض.',
      'التنظيم الاجتماعي: الأسرة والقبيلة (الصليبية، الحلفاء، الموالي)؛ وتمتعت المرأة بمكانة متباينة مع وجود أدوار قيادية وتجارية بارزة.',
      'التجارة والأسواق: رحلتا الشتاء (إلى اليمن) والصيف (إلى الشام)، وأسواق عكاظ ومجنة وذي المجاز.',
      'الأديان: الحنيفية (التوحيد على ملة إبراهيم عليه السلام)، واليهودية، والمسيحية، والصابئة، وعبادة الأصنام.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#fffbeb"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#78350f"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">خريطة شبه الجزيرة العربية قبل الإسلام: الأقاليم وطرق القوافل والأسواق والمعتقدات</text>

  <!-- Left Map -->
  <rect x="24" y="64" width="380" height="328" rx="12" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="1.6"/>
  <!-- Peninsula Polygon -->
  <path d="M 92 105 L 220 96 L 312 130 L 368 205 L 348 292 L 240 342 L 175 352 L 152 315 L 112 220 Z" fill="#fef3c7" stroke="#b45309" stroke-width="2.4"/>

  <!-- Regions Labels -->
  <text x="235" y="195" font-size="13" font-weight="bold" fill="#78350f" text-anchor="middle">إقليم نجد (الهضبة الوسطى)</text>
  <text x="148" y="210" font-size="11.5" font-weight="bold" fill="#b45309" text-anchor="middle">الحجاز</text>
  <text x="315" y="185" font-size="10.5" font-weight="bold" fill="#92400e" text-anchor="middle">العروض</text>
  <text x="208" y="325" font-size="12.5" font-weight="bold" fill="#78350f" text-anchor="middle">بلاد اليمن</text>
  <text x="82" y="265" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="middle" transform="rotate(66 82 265)">البحر الأحمر</text>

  <!-- Trade Routes: Winter & Summer -->
  <path d="M 155 198 L 122 102" stroke="#16a34a" stroke-width="3.2" stroke-dasharray="5 3"/>
  <polygon points="120,96 116,108 128,106" fill="#16a34a"/>
  <text x="172" y="128" font-size="10.5" font-weight="bold" fill="#15803d">رحلة الصيف (إلى الشام)</text>

  <path d="M 155 212 L 195 304" stroke="#dc2626" stroke-width="3.2" stroke-dasharray="5 3"/>
  <polygon points="198,310 189,301 201,297" fill="#dc2626"/>
  <text x="218" y="275" font-size="10.5" font-weight="bold" fill="#b91c1c">رحلة الشتاء (إلى اليمن)</text>

  <circle cx="155" cy="205" r="7" fill="#78350f" stroke="#ffffff" stroke-width="2"/>
  <text x="172" y="209" font-size="11" font-weight="bold" fill="#78350f">مكة المكرمة</text>
  <circle cx="142" cy="170" r="5" fill="#0284c7"/>
  <text x="155" y="172" font-size="10" font-weight="bold" fill="#0369a1">يثرب</text>

  <!-- Right Panel: Social, Markets, Religions -->
  <rect x="420" y="64" width="336" height="328" rx="12" fill="#ffffff" stroke="#fde68a" stroke-width="1.6"/>
  <rect x="420" y="64" width="336" height="32" rx="10" fill="#b45309"/>
  <text x="588" y="85" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الأحوال الاجتماعية والاقتصادية والدينية</text>

  <text x="742" y="118" font-size="11.5" font-weight="bold" fill="#78350f" text-anchor="end">👥 1. التنظيم الاجتماعي (القبيلة):</text>
  <text x="742" y="137" font-size="10.2" fill="#334155" text-anchor="end">• فئات القبيلة: العرب الصليبية + الحلفاء + الموالي</text>
  <text x="742" y="155" font-size="10.2" fill="#334155" text-anchor="end">• برزت نساء كالسيدة خديجة (ع) وزنوبيا وبلقيس</text>

  <line x1="436" y1="168" x2="742" y2="168" stroke="#fef3c7"/>
  <text x="742" y="190" font-size="11.5" font-weight="bold" fill="#15803d" text-anchor="end">🏪 2. الأسواق الموسمية (أدب وتجارة):</text>
  <text x="742" y="209" font-size="10.2" fill="#334155" text-anchor="end">• سوق عكاظ • سوق مجنة • سوق ذي المجاز</text>
  <text x="742" y="227" font-size="10.2" fill="#334155" text-anchor="end">• منابر للتفاخر بالشعر الفصيح وتبادل السلع</text>

  <line x1="436" y1="240" x2="742" y2="240" stroke="#fef3c7"/>
  <text x="742" y="262" font-size="11.5" font-weight="bold" fill="#1d4ed8" text-anchor="end">🕊️ 3. الأديان والمعتقدات قبل الإسلام:</text>
  <text x="742" y="281" font-size="10.2" fill="#15803d" font-weight="bold" text-anchor="end">• الحنيفية: عبادة الله الواحد على ملة إبراهيم (ع)</text>
  <text x="742" y="299" font-size="10.2" fill="#334155" text-anchor="end">• السماوية الأخرى: اليهودية والمسيحية</text>
  <text x="742" y="317" font-size="10.2" fill="#334155" text-anchor="end">• الوثنية: عبادة الأصنام (هبل، اللات، العزى، مناة)</text>
  <text x="742" y="335" font-size="10.2" fill="#334155" text-anchor="end">• الصابئة: عبادة الكواكب</text>
  <text x="742" y="362" font-size="10.2" font-weight="bold" fill="#b45309" text-anchor="end">★ اشتهر العرب بالكرم والوفاء وإجارة المستجير.</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#78350f" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_makkah_admin_chart',
    lessonId: 9042,
    lessonIds: [9041, 9042, 9043, 9044],
    chapterId: 904,
    title: 'مخطط إدارة مكة المكرمة في عهد قصي بن كلاب والوظائف الخمس',
    category: 'تاريخ شبه الجزيرة ومكة',
    formula: 'الوظائف الخمس: دار الندوة • الرفادة • السقاية • الحجابة • اللواء  +  حلف الفضول',
    summary: 'نظم قصي بن كلاب إدارة مكة المكرمة بعد تجميع قريش وأسس دار الندوة بجوار الكعبة، وأنشأ خمس وظائف إدارية رئيسية تهدف إلى خدمة الحجاج وتنظيم الشورى والدفاع.',
    keyPoints: [
      'دار الندوة: أول مجلس شورى وبرلمان في مكة للتشاور في السلم والحرب وتجهيز القوافل.',
      'الرفادة: إطعام الحجاج وتقديم الضيافة لهم في موسم الحج.',
      'السقاية: توفير الماء العذب للحجاج من بئر زمزم والآبار المحيطة.',
      'الحجابة (سدانة الكعبة) واللواء (حمل راية الحرب والدفاع عن مكة).'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#fffbeb"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#78350f"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">مخطط إدارة مكة المكرمة بزعامة قصي بن كلاب والوظائف الإدارية الخمس</text>

  <!-- Top Center Hub -->
  <rect x="210" y="66" width="360" height="58" rx="10" fill="#b45309"/>
  <text x="390" y="90" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">زعامة قصي بن كلاب وإدارة مكة المكرمة</text>
  <text x="390" y="110" font-size="11" fill="#fef3c7" text-anchor="middle">تجميع بطون قريش حول الكعبة وبئر زمزم وتأسيس دار الندوة</text>

  <!-- Connecting Lines -->
  <line x1="390" y1="124" x2="390" y2="152" stroke="#b45309" stroke-width="2.5"/>
  <line x1="94" y1="152" x2="686" y2="152" stroke="#b45309" stroke-width="2.5"/>
  <line x1="94" y1="152" x2="94" y2="176" stroke="#b45309" stroke-width="2"/>
  <line x1="242" y1="152" x2="242" y2="176" stroke="#b45309" stroke-width="2"/>
  <line x1="390" y1="152" x2="390" y2="176" stroke="#b45309" stroke-width="2"/>
  <line x1="538" y1="152" x2="538" y2="176" stroke="#b45309" stroke-width="2"/>
  <line x1="686" y1="152" x2="686" y2="176" stroke="#b45309" stroke-width="2"/>

  <!-- 5 Function Cards -->
  <g transform="translate(26, 176)">
    <rect x="0" y="0" width="136" height="145" rx="9" fill="#ffffff" stroke="#d97706" stroke-width="1.6"/>
    <rect x="0" y="0" width="136" height="28" rx="9" fill="#d97706"/>
    <text x="68" y="19" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">1. دار الندوة</text>
    <text x="68" y="54" font-size="11" font-weight="bold" fill="#78350f" text-anchor="middle">مجلس الشورى</text>
    <text x="68" y="76" font-size="10" fill="#334155" text-anchor="middle">بُنيت بجوار الكعبة</text>
    <text x="68" y="94" font-size="10" fill="#334155" text-anchor="middle">للتشاور في الحرب</text>
    <text x="68" y="112" font-size="10" fill="#334155" text-anchor="middle">والسلم والقوافل</text>
    <text x="68" y="130" font-size="10" fill="#334155" text-anchor="middle">وعقود الزواج</text>

    <rect x="148" y="0" width="136" height="145" rx="9" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>
    <rect x="148" y="0" width="136" height="28" rx="9" fill="#0284c7"/>
    <text x="216" y="19" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">2. السقاية</text>
    <text x="216" y="54" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">توفير الماء</text>
    <text x="216" y="76" font-size="10" fill="#334155" text-anchor="middle">سقي الحجاج القادمين</text>
    <text x="216" y="94" font-size="10" fill="#334155" text-anchor="middle">في موسم الحج من</text>
    <text x="216" y="112" font-size="10" fill="#334155" text-anchor="middle">بئر زمزم والآبار</text>
    <text x="216" y="130" font-size="10" fill="#334155" text-anchor="middle">المحيطة بمكة</text>

    <rect x="296" y="0" width="136" height="145" rx="9" fill="#ffffff" stroke="#16a34a" stroke-width="1.6"/>
    <rect x="296" y="0" width="136" height="28" rx="9" fill="#16a34a"/>
    <text x="364" y="19" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">3. الرفادة</text>
    <text x="364" y="54" font-size="11" font-weight="bold" fill="#15803d" text-anchor="middle">إطعام الحجاج</text>
    <text x="364" y="76" font-size="10" fill="#334155" text-anchor="middle">تقديم الطعام والضيافة</text>
    <text x="364" y="94" font-size="10" fill="#334155" text-anchor="middle">للحجاج الفقراء بجمع</text>
    <text x="364" y="112" font-size="10" fill="#334155" text-anchor="middle">أموال من قريش</text>
    <text x="364" y="130" font-size="10" fill="#334155" text-anchor="middle">سنوياً لخدمتهم</text>

    <rect x="444" y="0" width="136" height="145" rx="9" fill="#ffffff" stroke="#7c3aed" stroke-width="1.6"/>
    <rect x="444" y="0" width="136" height="28" rx="9" fill="#7c3aed"/>
    <text x="512" y="19" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">4. الحجابة</text>
    <text x="512" y="54" font-size="11" font-weight="bold" fill="#5b21b6" text-anchor="middle">سدانة الكعبة</text>
    <text x="512" y="76" font-size="10" fill="#334155" text-anchor="middle">الاحتفاظ بمفاتيح</text>
    <text x="512" y="94" font-size="10" fill="#334155" text-anchor="middle">الكعبة المشرفة</text>
    <text x="512" y="112" font-size="10" fill="#334155" text-anchor="middle">وفتحها وإغلاقها</text>
    <text x="512" y="130" font-size="10" fill="#334155" text-anchor="middle">ورعاية شؤونها</text>

    <rect x="592" y="0" width="136" height="145" rx="9" fill="#ffffff" stroke="#dc2626" stroke-width="1.6"/>
    <rect x="592" y="0" width="136" height="28" rx="9" fill="#dc2626"/>
    <text x="660" y="19" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">5. اللواء</text>
    <text x="660" y="54" font-size="11" font-weight="bold" fill="#b91c1c" text-anchor="middle">القيادة والراية</text>
    <text x="660" y="76" font-size="10" fill="#334155" text-anchor="middle">حمل العلم والراية</text>
    <text x="660" y="94" font-size="10" fill="#334155" text-anchor="middle">في المعارك وقيادة</text>
    <text x="660" y="112" font-size="10" fill="#334155" text-anchor="middle">الجيش للدفاع عن</text>
    <text x="660" y="130" font-size="10" fill="#334155" text-anchor="middle">حرمة مكة المكرمة</text>
  </g>

  <!-- Bottom Note -->
  <rect x="26" y="338" width="728" height="54" rx="10" fill="#ffffff" stroke="#fde68a" stroke-width="1.5"/>
  <text x="390" y="361" font-size="12" font-weight="bold" fill="#78350f" text-anchor="middle">مكانة مكة الدينية والاقتصادية: الكعبة المشرفة وبئر زمزم • إيلاف قريش (رحلة الشتاء والصيف) • الإحرام ومناسك الحج</text>
  <text x="390" y="380" font-size="11" fill="#92400e" text-anchor="middle">وشهدت مكة قيام حلف الفضول لنصرة المظلوم في دار عبد الله بن جدعان بمشاركة النبي محمد ﷺ قبل البعثة.</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#78350f" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_seerah_makkah_timeline',
    lessonId: 9053,
    lessonIds: [9051, 9052, 9053, 9054, 9055, 9056, 9057],
    chapterId: 905,
    title: 'الخط الزمني للسيرة النبوية الشريفة في مكة المكرمة',
    category: 'السيرة النبوية والغزوات',
    formula: 'عام الفيل (571 م) ➔ حلف الفضول ➔ الوحي بغار حراء ➔ الدعوة السرية والعلنية ➔ الهجرة للحبشة ➔ بيعتا العقبة',
    summary: 'يلخص المخطط المحطات التاريخية للسيرة النبوية في مكة المكرمة منذ مولده ﷺ عام الفيل ونشأته وحكمته في وضع الحجر الأسود، ثم البعثة ومراحل الدعوة، حتى بيعتي العقبة والتهيئة للهجرة إلى يثرب.',
    keyPoints: [
      'المولد الشريف عام الفيل (571 م / 12 ربيع الأول)؛ كفله جده عبد المطلب ثم عمه أبو طالب.',
      'قبل البعثة: شارك في حلف الفضول لنصرة المظلوم وتاجر لأم المؤمنين خديجة (ع) وحل نزاع وضع الحجر الأسود.',
      'البعثة النبوية في غار حراء: نزول سورة العلق (اقرأ باسم ربك)؛ بدأت الدعوة سرية 3 سنوات في دار الأرقم.',
      'الدعوة العلنية والمقاطعة والهجرة الأولى والثانية للحبشة ثم بيعتا العقبة الأولى (12 نقيباً) والثانية.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdfa"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0f766e"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الخط الزمني للسيرة النبوية الشريفة في مكة المكرمة (من المولد إلى الهجرة)</text>

  <!-- Timeline Axis -->
  <line x1="48" y1="224" x2="732" y2="224" stroke="#0d9488" stroke-width="4"/>
  <polygon points="40,224 54,216 54,232" fill="#0d9488"/>

  <!-- Top Row Cards (Right to Left chronology: 1, 3, 5) -->
  <g>
    <rect x="560" y="68" width="186" height="118" rx="10" fill="#ffffff" stroke="#0d9488" stroke-width="1.6"/>
    <text x="653" y="92" font-size="12" font-weight="bold" fill="#0f766e" text-anchor="middle">1. المولد والنشأة (571 م)</text>
    <text x="734" y="114" font-size="10.2" fill="#334155" text-anchor="end">• عام الفيل (12 ربيع الأول)</text>
    <text x="734" y="132" font-size="10.2" fill="#334155" text-anchor="end">• رضاعته عند حليمة السعدية</text>
    <text x="734" y="150" font-size="10.2" fill="#334155" text-anchor="end">• كفالة جده ثم عمه أبي طالب</text>
    <text x="734" y="168" font-size="10.2" fill="#0d9488" font-weight="bold" text-anchor="end">• لُقّب بالصادق الأمين</text>
    <line x1="653" y1="186" x2="653" y2="224" stroke="#0d9488" stroke-width="2"/>
    <circle cx="653" cy="224" r="6" fill="#0f766e"/>

    <rect x="300" y="68" width="186" height="118" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>
    <text x="393" y="92" font-size="12" font-weight="bold" fill="#0369a1" text-anchor="middle">3. البعثة والدعوة السرية</text>
    <text x="474" y="114" font-size="10.2" fill="#334155" text-anchor="end">• نزول الوحي في غار حراء</text>
    <text x="474" y="132" font-size="10.2" fill="#334155" text-anchor="end">• 3 سنوات سرية في دار الأرقم</text>
    <text x="474" y="150" font-size="10.2" fill="#334155" text-anchor="end">• آمن خديجة وعلي وأبو بكر</text>
    <text x="474" y="168" font-size="10.2" fill="#0284c7" font-weight="bold" text-anchor="end">• وزيد بن حارثة (ع/رض)</text>
    <line x1="393" y1="186" x2="393" y2="224" stroke="#0284c7" stroke-width="2"/>
    <circle cx="393" cy="224" r="6" fill="#0284c7"/>

    <rect x="40" y="68" width="186" height="118" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="1.6"/>
    <text x="133" y="92" font-size="12" font-weight="bold" fill="#5b21b6" text-anchor="middle">5. الهجرة للحبشة والشعب</text>
    <text x="214" y="114" font-size="10.2" fill="#334155" text-anchor="end">• الهجرة إلى النجاشي بالحبشة</text>
    <text x="214" y="132" font-size="10.2" fill="#334155" text-anchor="end">• الحصار في شعب أبي طالب (3 سنين)</text>
    <text x="214" y="150" font-size="10.2" fill="#334155" text-anchor="end">• عام الحزن ورحلة الطائف</text>
    <text x="214" y="168" font-size="10.2" fill="#7c3aed" font-weight="bold" text-anchor="end">• الإسراء والمعراج تكريماً له ﷺ</text>
    <line x1="133" y1="186" x2="133" y2="224" stroke="#7c3aed" stroke-width="2"/>
    <circle cx="133" cy="224" r="6" fill="#7c3aed"/>
  </g>

  <!-- Bottom Row Cards (2, 4, 6) -->
  <g>
    <rect x="440" y="262" width="186" height="122" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="1.6"/>
    <text x="533" y="286" font-size="12" font-weight="bold" fill="#92400e" text-anchor="middle">2. الشباب وحلف الفضول</text>
    <text x="614" y="308" font-size="10.2" fill="#334155" text-anchor="end">• المشاركة بحلف الفضول</text>
    <text x="614" y="326" font-size="10.2" fill="#334155" text-anchor="end">• تجارته وزواجه بخديجة (ع)</text>
    <text x="614" y="344" font-size="10.2" fill="#334155" text-anchor="end">• حكمة تثبيت الحجر الأسود</text>
    <text x="614" y="362" font-size="10.2" fill="#b45309" font-weight="bold" text-anchor="end">• منع القتال بين القبائل</text>
    <line x1="533" y1="224" x2="533" y2="262" stroke="#b45309" stroke-width="2"/>
    <circle cx="533" cy="224" r="6" fill="#b45309"/>

    <rect x="180" y="262" width="186" height="122" rx="10" fill="#ffffff" stroke="#d97706" stroke-width="1.6"/>
    <text x="273" y="286" font-size="12" font-weight="bold" fill="#92400e" text-anchor="middle">4. الدعوة العلنية والمواجهة</text>
    <text x="354" y="308" font-size="10.2" fill="#334155" text-anchor="end">• جهر بالدعوة على جبل الصفا</text>
    <text x="354" y="326" font-size="10.2" fill="#334155" text-anchor="end">• حملة قريش الإيذائية والسخرية</text>
    <text x="354" y="344" font-size="10.2" fill="#334155" text-anchor="end">• صمود المسلمين وثباتهم</text>
    <text x="354" y="362" font-size="10.2" fill="#d97706" font-weight="bold" text-anchor="end">• فشل عروض الإغراء والمال</text>
    <line x1="273" y1="224" x2="273" y2="262" stroke="#d97706" stroke-width="2"/>
    <circle cx="273" cy="224" r="6" fill="#d97706"/>

    <rect x="24" y="262" width="142" height="122" rx="10" fill="#ecfdf5" stroke="#16a34a" stroke-width="1.8"/>
    <text x="95" y="286" font-size="11.5" font-weight="bold" fill="#14532d" text-anchor="middle">6. بيعتا العقبة</text>
    <text x="156" y="308" font-size="10" fill="#334155" text-anchor="end">• العقبة الأولى (12)</text>
    <text x="156" y="326" font-size="10" fill="#334155" text-anchor="end">• إرسال مصعب بن عمير</text>
    <text x="156" y="344" font-size="10" fill="#334155" text-anchor="end">• العقبة الثانية (73+2)</text>
    <text x="156" y="364" font-size="10" fill="#15803d" font-weight="bold" text-anchor="end">• الإذن بالهجرة ليثرب</text>
    <line x1="95" y1="224" x2="95" y2="262" stroke="#16a34a" stroke-width="2"/>
    <circle cx="95" cy="224" r="6" fill="#16a34a"/>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0f766e" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_hijrah_route_map',
    lessonId: 9061,
    chapterId: 906,
    title: 'خريطة مسار الهجرة النبوية الشريفة من مكة المكرمة إلى المدينة المنورة',
    category: 'السيرة النبوية والغزوات',
    formula: 'مكة المكرمة ➔ غار ثور (جنوباً 3 ليالٍ) ➔ الطريق الساحلي (البحر الأحمر) ➔ قباء ➔ المدينة المنورة (1 هـ)',
    summary: 'تُظهر الخريطة التخطيط النبوي المحكم للهجرة إلى يثرب؛ حيث اتجه النبي ﷺ وأبو بكر الصديق (رض) جنوباً نحو غار ثور للتمويه، ثم سلكا الطريق الساحلي الغربي بدلالة عبد الله بن أريقط حتى وصلا قباء فالمدينة المنورة.',
    keyPoints: [
      'فداء الإمام علي بن أبي طالب (ع) بمبيته في فراش النبي ﷺ لرد الأمانات لأهل مكة.',
      'البقاء في غار ثور جنوب مكة 3 ليالٍ للتعمية عن مطاردة قريش.',
      'استئجار الدليل عبد الله بن أريقط لسلوك الطريق الساحلي غير المألوف.',
      'تأسيس أول مسجد في الإسلام في قباء ثم استقبال الأنصار في المدينة المنورة.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0f9ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0369a1"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">خريطة مسار الهجرة النبوية الشريفة (1 هـ): من مكة المكرمة إلى المدينة المنورة</text>

  <!-- Map Background -->
  <rect x="24" y="64" width="440" height="328" rx="12" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="1.6"/>
  <!-- Hijaz Land -->
  <path d="M 110 64 L 464 64 L 464 392 L 195 392 L 155 290 L 128 180 Z" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
  <text x="72" y="230" font-size="12.5" font-weight="bold" fill="#0284c7" text-anchor="middle" transform="rotate(-76 72 230)">ساحل البحر الأحمر</text>

  <!-- Usual Quraish Route (dashed grey) -->
  <path d="M 332 310 L 330 120" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="342" y="218" font-size="10" font-weight="bold" fill="#64748b">الطريق المعتاد شمالاً</text>

  <!-- Prophet's Route -->
  <path d="M 332 310 Q 345 352 308 358 Q 202 355 186 270 Q 178 190 250 148 Q 290 126 322 118" stroke="#15803d" stroke-width="4" fill="none"/>
  <polygon points="328,116 316,113 319,124" fill="#15803d"/>

  <!-- Waypoints -->
  <circle cx="332" cy="310" r="7" fill="#b45309" stroke="#ffffff" stroke-width="2"/>
  <text x="345" y="314" font-size="11.5" font-weight="bold" fill="#78350f">1. مكة المكرمة</text>

  <circle cx="310" cy="358" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
  <text x="310" y="378" font-size="10.5" font-weight="bold" fill="#b91c1c" text-anchor="middle">2. غار ثور (جنوباً 3 ليالٍ)</text>

  <circle cx="186" cy="270" r="6" fill="#0284c7" stroke="#ffffff" stroke-width="2"/>
  <text x="198" y="274" font-size="10.5" font-weight="bold" fill="#0369a1">3. السير بمحاذاة الساحل</text>

  <circle cx="298" cy="134" r="6" fill="#7c3aed" stroke="#ffffff" stroke-width="2"/>
  <text x="290" y="156" font-size="10.5" font-weight="bold" fill="#5b21b6" text-anchor="end">4. قباء (أول مسجد)</text>

  <circle cx="328" cy="114" r="8" fill="#16a34a" stroke="#ffffff" stroke-width="2"/>
  <text x="340" y="106" font-size="12" font-weight="bold" fill="#14532d">5. المدينة المنورة (يثرب)</text>

  <!-- Right Panel: Planning Pillars -->
  <rect x="480" y="64" width="276" height="328" rx="12" fill="#ffffff" stroke="#86efac" stroke-width="1.6"/>
  <rect x="480" y="64" width="276" height="32" rx="10" fill="#15803d"/>
  <text x="618" y="85" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">أدوار وتخطيط الهجرة النبوية</text>

  <text x="742" y="118" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">🛡️ 1. الفداء ورد الأمانات:</text>
  <text x="742" y="137" font-size="10.2" fill="#334155" text-anchor="end">مبيت علي بن أبي طالب (ع) في فراش النبي ﷺ.</text>

  <text x="742" y="164" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">⛰️ 2. التمويه في غار ثور:</text>
  <text x="742" y="183" font-size="10.2" fill="#334155" text-anchor="end">الاتجاه جنوب مكة بدلاً من الشمال 3 ليالٍ.</text>

  <text x="742" y="210" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">🍞 3. الإمداد والاستطلاع:</text>
  <text x="742" y="229" font-size="10.2" fill="#334155" text-anchor="end">أسماء بنت أبي بكر (ذات النطاقين) للتموين،</text>
  <text x="742" y="246" font-size="10.2" fill="#334155" text-anchor="end">وعبد الله بن أبي بكر للأخبار، وعامر بن فهيرة.</text>

  <text x="742" y="274" font-size="11" font-weight="bold" fill="#14532d" text-anchor="end">🧭 4. الدليل الخبير:</text>
  <text x="742" y="293" font-size="10.2" fill="#334155" text-anchor="end">عبد الله بن أريقط لسلوك الدروب الساحلية.</text>

  <rect x="494" y="314" width="248" height="62" rx="8" fill="#f0fdf4" stroke="#16a34a"/>
  <text x="618" y="336" font-size="11" font-weight="bold" fill="#15803d" text-anchor="middle">بداية التقويم الهجري</text>
  <text x="618" y="356" font-size="10" fill="#166534" text-anchor="middle">تحولت يثرب إلى «المدينة المنورة» عاصمة</text>
  <text x="618" y="370" font-size="10" fill="#166534" text-anchor="middle">أول دولة إسلامية في التاريخ.</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_madinah_state_pillars',
    lessonId: 9062,
    chapterId: 906,
    title: 'مخطط أركان بناء الدولة الإسلامية ووثيقة المدينة المنورة',
    category: 'السيرة النبوية والغزوات',
    formula: 'أسس الدولة: 1. المسجد النبوي  +  2. المؤاخاة (المهاجرون والأنصار)  +  3. وثيقة المدينة الدستورية',
    summary: 'أرسى النبي محمد ﷺ فور وصوله إلى المدينة المنورة دعائم دولة مدنية حضارية متماسكة تقوم على المسجد النبوي مركزاً للعبادة والشورى، والمؤاخاة لتذويب العصبيات، ووثيقة المدينة كأول دستور مكتوب يضمن الحقوق والواجبات.',
    keyPoints: [
      'الركن 1: بناء المسجد النبوي الشريف ليكون مركزاً للعبادة والتعليم والشورى والقضاء.',
      'الركن 2: المؤاخاة بين المهاجرين والأنصار لتحقيق التكافل الاجتماعي والأخوة الإيمانية.',
      'الركن 3: وثيقة المدينة المنورة؛ أول دستور مدني مكتوب ينظم علاقة المسلمين وغيرهم في المدينة.',
      'أبرز مبادئ الوثيقة: حرية العقيدة، المساواة في الحقوق والواجبات، والدفاع المشترك عن المدينة.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#15803d"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">مخطط أركان بناء الدولة الإسلامية في المدينة المنورة ووثيقة المدينة الدستورية</text>

  <!-- Roof -->
  <polygon points="390,64 60,118 720,118" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
  <text x="390" y="102" font-size="14" font-weight="bold" fill="#14532d" text-anchor="middle">الدولة الإسلامية في المدينة المنورة (الأمة الواحدة والتعايش الدستوري)</text>

  <!-- 3 Pillars -->
  <g transform="translate(32, 130)">
    <rect x="0" y="0" width="224" height="218" rx="10" fill="#ffffff" stroke="#0d9488" stroke-width="1.8"/>
    <rect x="0" y="0" width="224" height="34" rx="10" fill="#0d9488"/>
    <text x="112" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">🕌 1. بناء المسجد النبوي</text>
    <text x="210" y="60" font-size="10.8" font-weight="bold" fill="#0f766e" text-anchor="end">• شارك النبي ﷺ وأصحابه ببنائه</text>
    <text x="210" y="84" font-size="10.5" fill="#334155" text-anchor="end">• دار للعبادة وإقامة الصلوات</text>
    <text x="210" y="108" font-size="10.5" fill="#334155" text-anchor="end">• مدرسة لتعليم القرآن والقراءة</text>
    <text x="210" y="132" font-size="10.5" fill="#334155" text-anchor="end">• مقر للشورى والقضاء وإدارة الدولة</text>
    <text x="210" y="156" font-size="10.5" fill="#334155" text-anchor="end">• مأوى للفقراء (أهل الصفة)</text>
    <rect x="14" y="174" width="196" height="32" rx="6" fill="#f0fdfa" stroke="#99f6e4"/>
    <text x="112" y="194" font-size="10.5" font-weight="bold" fill="#0f766e" text-anchor="middle">بُني في أرض لغلامين يتيمين</text>

    <rect x="246" y="0" width="224" height="218" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="246" y="0" width="224" height="34" rx="10" fill="#0284c7"/>
    <text x="358" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">🤝 2. المؤاخاة بين المسلمين</text>
    <text x="456" y="60" font-size="10.8" font-weight="bold" fill="#0369a1" text-anchor="end">• بين المهاجرين والأنصار</text>
    <text x="456" y="84" font-size="10.5" fill="#334155" text-anchor="end">• إذابة العصبية القبلية الجاهلية</text>
    <text x="456" y="108" font-size="10.5" fill="#334155" text-anchor="end">• حل مشكلة السكن والعمل للمهاجرين</text>
    <text x="456" y="132" font-size="10.5" fill="#334155" text-anchor="end">• إرساء مبدأ التكافل والأخوة الإيمانية</text>
    <text x="456" y="156" font-size="10.5" fill="#334155" text-anchor="end">• توحيد الأوس والخزرج بالمحبة</text>
    <rect x="260" y="174" width="196" height="32" rx="6" fill="#f0f9ff" stroke="#bae6fd"/>
    <text x="358" y="194" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="middle">تضامن اقتصادي واجتماعي كامل</text>

    <rect x="492" y="0" width="224" height="218" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="1.8"/>
    <rect x="492" y="0" width="224" height="34" rx="10" fill="#b45309"/>
    <text x="604" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">📜 3. وثيقة المدينة المنورة</text>
    <text x="702" y="60" font-size="10.8" font-weight="bold" fill="#78350f" text-anchor="end">• أول دستور مدني مكتوب بالتاريخ</text>
    <text x="702" y="84" font-size="10.5" fill="#334155" text-anchor="end">• سكان المدينة أمة واحدة متعايشة</text>
    <text x="702" y="108" font-size="10.5" fill="#334155" text-anchor="end">• حرية العقيدة لغير المسلمين (اليهود)</text>
    <text x="702" y="132" font-size="10.5" fill="#334155" text-anchor="end">• الدفاع المشترك عن المدينة ضد الغزو</text>
    <text x="702" y="156" font-size="10.5" fill="#334155" text-anchor="end">• المرجعية العليا في الخلافات للرسول ﷺ</text>
    <rect x="506" y="174" width="196" height="32" rx="6" fill="#fffbeb" stroke="#fde68a"/>
    <text x="604" y="194" font-size="10.5" font-weight="bold" fill="#78350f" text-anchor="middle">إرساء العدالة والأمن وسيادة القانون</text>
  </g>

  <rect x="32" y="360" width="716" height="34" rx="8" fill="#1e293b"/>
  <text x="390" y="381" font-size="11.5" font-weight="bold" fill="#86efac" text-anchor="middle">وثيقة المدينة المنورة سبقت المواثيق الحديثة في إقرار حقوق المواطنة وحرية المعتقد والتكافل الدفاعي المشترك</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_ghazawat_map_timeline',
    lessonId: 9063,
    lessonIds: [9063, 9064],
    chapterId: 906,
    title: 'مخطط مقارنة الغزوات الكبرى: بدر (2 هـ) وأحد (3 هـ) والخندق (5 هـ)',
    category: 'السيرة النبوية والغزوات',
    formula: 'غزوة بدر (2 هـ: نصر عظيم) • غزوة أحد (3 هـ: درس طاعة القائد) • غزوة الخندق (5 هـ: حفر الخندق)',
    summary: 'مقارنة منظمة لأبرز الغزوات الدفاعية الكبرى في صدر الإسلام: غزوة بدر الكبرى (2 هـ)، وغزوة أحد (3 هـ)، وغزوة الخندق/الأحزاب (5 هـ) من حيث التاريخ والعدد والخطط والدروس المستفادة.',
    keyPoints: [
      'غزوة بدر الكبرى (17 رمضان 2 هـ): 313 مسلماً مقابل ~1000 مشرك؛ نصر مؤزر عزز هيبة الدولة الإسلامية.',
      'غزوة أحد (شوال 3 هـ): مخالفة الرماة لأمر النبي ﷺ بنزولهم من الجبل حولت النصر إلى درس في الانضباط والطاعة.',
      'غزوة الخندق / الأحزاب (شوال 5 هـ): أشار سلمان الفارسي (رض) بحفر خندق شمال المدينة، وصمد المسلمون حتى تفرقت الأحزاب.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f8fafc"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#b45309"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">مقارنة الغزوات الكبرى: غزوة بدر الكبرى (2 هـ) • غزوة أحد (3 هـ) • غزوة الخندق (5 هـ)</text>

  <g transform="translate(26, 68)">
    <!-- Badr -->
    <rect x="494" y="0" width="234" height="324" rx="10" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.8"/>
    <rect x="494" y="0" width="234" height="34" rx="10" fill="#16a34a"/>
    <text x="611" y="22" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">1. غزوة بدر الكبرى (2 هـ)</text>
    <text x="714" y="58" font-size="10.8" font-weight="bold" fill="#14532d" text-anchor="end">📅 التاريخ: 17 رمضان سنة 2 هـ</text>
    <text x="714" y="80" font-size="10.5" fill="#334155" text-anchor="end">📍 الموقع: آبار بدر جنوب غرب المدينة</text>
    <text x="714" y="102" font-size="10.5" fill="#334155" text-anchor="end">⚔️ القوى: 313 مسلماً مقابل ~1000 مشرك</text>
    <text x="714" y="124" font-size="10.5" fill="#334155" text-anchor="end">💡 الخطة: النزول قرب المياه بمشورة</text>
    <text x="714" y="142" font-size="10.5" fill="#334155" text-anchor="end">   الحباب بن المنذر + صفوف متراصة</text>
    <text x="714" y="168" font-size="10.8" font-weight="bold" fill="#15803d" text-anchor="end">🏆 النتيجة: انتصار حاسم للمسلمين</text>
    <rect x="508" y="190" width="206" height="118" rx="8" fill="#ffffff" stroke="#86efac"/>
    <text x="611" y="214" font-size="11" font-weight="bold" fill="#14532d" text-anchor="middle">دروس من بدر الكبرى</text>
    <text x="702" y="238" font-size="10" fill="#334155" text-anchor="end">• الشورى والتنظيم العسكري</text>
    <text x="702" y="258" font-size="10" fill="#334155" text-anchor="end">• فداء الأسرى بتعليم 10 من أبناء</text>
    <text x="702" y="275" font-size="10" fill="#334155" text-anchor="end">  المدينة القراءة والكتابة (محو الأمية)</text>
    <text x="702" y="294" font-size="10" font-weight="bold" fill="#15803d" text-anchor="end">• النصر بالإيمان والانضباط لا بالعدد</text>

    <!-- Uhud -->
    <rect x="247" y="0" width="234" height="324" rx="10" fill="#fffbeb" stroke="#d97706" stroke-width="1.8"/>
    <rect x="247" y="0" width="234" height="34" rx="10" fill="#d97706"/>
    <text x="364" y="22" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">2. غزوة أحد (3 هـ)</text>
    <text x="467" y="58" font-size="10.8" font-weight="bold" fill="#78350f" text-anchor="end">📅 التاريخ: شوال سنة 3 هـ</text>
    <text x="467" y="80" font-size="10.5" fill="#334155" text-anchor="end">📍 الموقع: سفح جبل أحد شمال المدينة</text>
    <text x="467" y="102" font-size="10.5" fill="#334155" text-anchor="end">⚔️ القوى: ~700 مسلم مقابل 3000 مشرك</text>
    <text x="467" y="124" font-size="10.5" fill="#334155" text-anchor="end">💡 الخطة: وضع 50 رامياً على جبل الرماة</text>
    <text x="467" y="142" font-size="10.5" fill="#334155" text-anchor="end">   لحماية ظهور الجيش بأمرٍ صارم</text>
    <text x="467" y="168" font-size="10.8" font-weight="bold" fill="#b91c1c" text-anchor="end">⚠️ النتيجة: تحوّل النصر عند نزول الرماة</text>
    <rect x="261" y="190" width="206" height="118" rx="8" fill="#ffffff" stroke="#fde68a"/>
    <text x="364" y="214" font-size="11" font-weight="bold" fill="#78350f" text-anchor="middle">دروس من غزوة أحد</text>
    <text x="455" y="238" font-size="10" fill="#334155" text-anchor="end">• طاعة القائد والالتزام بالتعليمات</text>
    <text x="455" y="258" font-size="10" fill="#334155" text-anchor="end">• عدم التهاون أو الانشغال بالغنيمة</text>
    <text x="455" y="278" font-size="10" fill="#334155" text-anchor="end">• استشهاد حمزة بن عبد المطلب (ع)</text>
    <text x="455" y="296" font-size="10" font-weight="bold" fill="#b45309" text-anchor="end">• الثبات والشجاعة رغم الجراح</text>

    <!-- Khandaq -->
    <rect x="0" y="0" width="234" height="324" rx="10" fill="#eff6ff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="0" y="0" width="234" height="34" rx="10" fill="#0284c7"/>
    <text x="117" y="22" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">3. غزوة الخندق / الأحزاب (5 هـ)</text>
    <text x="220" y="58" font-size="10.8" font-weight="bold" fill="#0369a1" text-anchor="end">📅 التاريخ: شوال سنة 5 هـ</text>
    <text x="220" y="80" font-size="10.5" fill="#334155" text-anchor="end">📍 الموقع: الحافة الشمالية للمدينة</text>
    <text x="220" y="102" font-size="10.5" fill="#334155" text-anchor="end">⚔️ القوى: 3000 مسلم مقابل 10,000 محارب</text>
    <text x="220" y="124" font-size="10.5" fill="#334155" text-anchor="end">💡 الخطة: حفر خندق عريض بمشورة</text>
    <text x="220" y="142" font-size="10.5" fill="#334155" text-anchor="end">   الصحابي الجليل سلمان الفارسي (رض)</text>
    <text x="220" y="168" font-size="10.8" font-weight="bold" fill="#0369a1" text-anchor="end">🏆 النتيجة: انسحاب الأحزاب وعجزهم</text>
    <rect x="14" y="190" width="206" height="118" rx="8" fill="#ffffff" stroke="#bae6fd"/>
    <text x="117" y="214" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">دروس من غزوة الخندق</text>
    <text x="208" y="238" font-size="10" fill="#334155" text-anchor="end">• الابتكار الدفاعي ومشاركة النبي ﷺ</text>
    <text x="208" y="258" font-size="10" fill="#334155" text-anchor="end">• شجاعة علي (ع) في منازلة عمرو بن ود</text>
    <text x="208" y="278" font-size="10" fill="#334155" text-anchor="end">• التحول من الدفاع إلى المبادرة</text>
    <text x="208" y="296" font-size="10" font-weight="bold" fill="#0284c7" text-anchor="end">• «اليوم نغزوهم ولا يغزوننا»</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#b45309" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  },
  {
    id: 'diag_soc_hudaybiyah_fath_timeline',
    lessonId: 9065,
    lessonIds: [9065, 9066, 9067],
    chapterId: 906,
    title: 'مخطط صلح الحديبية (6 هـ) وفتح مكة (8 هـ) وحجة الوداع (10 هـ)',
    category: 'السيرة النبوية والغزوات',
    formula: 'صلح الحديبية (6 هـ: فتح مبين) ➔ خيبر ومؤتة ➔ فتح مكة (8 هـ: العفو العام) ➔ حجة الوداع (10 هـ)',
    summary: 'يمثل صلح الحديبية سنة 6 هـ تحولاً استراتيجياً أتاح نشر الدعوة سلمياً ومكاتبة الملوك، ثم جاء فتح مكة الأعظم سنة 8 هـ بالعفو العام، واكتملت الرسالة في حجة الوداع سنة 10 هـ.',
    keyPoints: [
      'صلح الحديبية (6 هـ): هدنة 10 سنوات أوقفت القتال، واعترفت قريش بالدولة الإسلامية فدخل الناس في دين الله أفواجاً.',
      'غزوة خيبر (7 هـ) وغزوة مؤتة (8 هـ): تأمين الحدود وإبراز بطولات قادة الإسلام كجعفر الطيار (ع).',
      'فتح مكة (رمضان 8 هـ): دخول 10 آلاف مقاتل سلمياً، وإعلان العفو العام («اذهبوا فأنتم الطلقاء»).',
      'حجة الوداع (10 هـ) وخطبة عرفات: المساواة الإنسانية وحرمة الدماء والأموال وحفظ حقوق المرأة.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0d9488"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">مسيرة التمكين والفتح: صلح الحديبية (6 هـ) ➔ فتح مكة (8 هـ) ➔ حجة الوداع (10 هـ)</text>

  <!-- 4 Progression Cards (Right to Left) -->
  <g transform="translate(24, 68)">
    <!-- 1. Hudaybiyah -->
    <rect x="556" y="0" width="176" height="252" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="556" y="0" width="176" height="34" rx="10" fill="#0284c7"/>
    <text x="644" y="22" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">1. صلح الحديبية (6 هـ)</text>
    <text x="720" y="58" font-size="10.2" font-weight="bold" fill="#0369a1" text-anchor="end">• هدنة حربية 10 سنوات</text>
    <text x="720" y="80" font-size="10" fill="#334155" text-anchor="end">• حرية تحالف القبائل</text>
    <text x="720" y="102" font-size="10" fill="#334155" text-anchor="end">• العمرة في العام التالي</text>
    <text x="720" y="124" font-size="10" fill="#334155" text-anchor="end">• سماح قريش لحلفائها</text>
    <rect x="568" y="146" width="152" height="90" rx="8" fill="#f0f9ff" stroke="#bae6fd"/>
    <text x="644" y="170" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="middle">نتيجته: فتح مبين</text>
    <text x="644" y="192" font-size="9.8" fill="#334155" text-anchor="middle">اعتراف قريش بالدولة</text>
    <text x="644" y="210" font-size="9.8" fill="#334155" text-anchor="middle">ومراسلة ملوك العالم</text>
    <text x="644" y="226" font-size="9.8" fill="#334155" text-anchor="middle">وتفرغ لنشر الدعوة</text>

    <!-- Arrow -->
    <line x1="554" y1="126" x2="538" y2="126" stroke="#0d9488" stroke-width="3"/>
    <polygon points="532,126 542,120 542,132" fill="#0d9488"/>

    <!-- 2. Khaybar & Mutah -->
    <rect x="370" y="0" width="162" height="252" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="1.8"/>
    <rect x="370" y="0" width="162" height="34" rx="10" fill="#b45309"/>
    <text x="451" y="22" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">2. خيبر (7 هـ) ومؤتة</text>
    <text x="520" y="58" font-size="10.2" font-weight="bold" fill="#78350f" text-anchor="end">• خيبر (7 هـ): إنهاء</text>
    <text x="520" y="76" font-size="10" fill="#334155" text-anchor="end">  التآمر في حصون خيبر</text>
    <text x="520" y="96" font-size="10" fill="#334155" text-anchor="end">• بطولة علي (ع) بباب خيبر</text>
    <text x="520" y="122" font-size="10.2" font-weight="bold" fill="#78350f" text-anchor="end">• مؤتة (8 هـ): أول لقاء</text>
    <text x="520" y="140" font-size="10" fill="#334155" text-anchor="end">  مع الروم بشمال الشام</text>
    <text x="520" y="162" font-size="10" fill="#334155" text-anchor="end">• استشهاد زيد وجعفر</text>
    <text x="520" y="180" font-size="10" fill="#334155" text-anchor="end">  وعبد الله بن رواحة</text>
    <text x="520" y="206" font-size="10" font-weight="bold" fill="#b45309" text-anchor="end">• انسحاب منظم لخالد</text>

    <!-- Arrow -->
    <line x1="368" y1="126" x2="352" y2="126" stroke="#0d9488" stroke-width="3"/>
    <polygon points="346,126 356,120 356,132" fill="#0d9488"/>

    <!-- 3. Fath Makkah -->
    <rect x="184" y="0" width="162" height="252" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="1.8"/>
    <rect x="184" y="0" width="162" height="34" rx="10" fill="#16a34a"/>
    <text x="265" y="22" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">3. فتح مكة (8 هـ)</text>
    <text x="334" y="58" font-size="10.2" font-weight="bold" fill="#14532d" text-anchor="end">• السبب: نقض قريش عهدها</text>
    <text x="334" y="80" font-size="10" fill="#334155" text-anchor="end">• دخول 10 آلاف مقاتل</text>
    <text x="334" y="100" font-size="10" fill="#334155" text-anchor="end">• تحطيم الأصنام حول الكعبة</text>
    <text x="334" y="122" font-size="10" fill="#334155" text-anchor="end">• تطهير البيت الحرام</text>
    <rect x="196" y="146" width="138" height="90" rx="8" fill="#f0fdf4" stroke="#86efac"/>
    <text x="265" y="172" font-size="11" font-weight="bold" fill="#15803d" text-anchor="middle">العفو العام الأعظم</text>
    <text x="265" y="195" font-size="10.2" font-weight="bold" fill="#166534" text-anchor="middle">«اذهبوا فأنتم الطلقاء»</text>
    <text x="265" y="216" font-size="9.5" fill="#334155" text-anchor="middle">تبعتها حنين ثم تبوك (9 هـ)</text>

    <!-- Arrow -->
    <line x1="182" y1="126" x2="166" y2="126" stroke="#0d9488" stroke-width="3"/>
    <polygon points="160,126 170,120 170,132" fill="#0d9488"/>

    <!-- 4. Farewell Pilgrimage -->
    <rect x="0" y="0" width="160" height="252" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="1.8"/>
    <rect x="0" y="0" width="160" height="34" rx="10" fill="#7c3aed"/>
    <text x="80" y="22" font-size="11.5" font-weight="bold" fill="#ffffff" text-anchor="middle">4. حجة الوداع (10 هـ)</text>
    <text x="148" y="58" font-size="10.2" font-weight="bold" fill="#5b21b6" text-anchor="end">• خطبة عرفات الجامعة:</text>
    <text x="148" y="80" font-size="9.8" fill="#334155" text-anchor="end">• حرمة الدماء والأموال</text>
    <text x="148" y="100" font-size="9.8" fill="#334155" text-anchor="end">• المساواة الإنسانية</text>
    <text x="148" y="120" font-size="9.8" fill="#334155" text-anchor="end">• الوصية بحقوق المرأة</text>
    <text x="148" y="140" font-size="9.8" fill="#334155" text-anchor="end">• إبطال الربا والثأر</text>
    <text x="148" y="164" font-size="10" font-weight="bold" fill="#5b21b6" text-anchor="end">• التمسك بالقرآن</text>
    <text x="148" y="194" font-size="10" font-weight="bold" fill="#b91c1c" text-anchor="end">• وفاة النبي ﷺ: 11 هـ</text>
    <text x="148" y="214" font-size="9.8" fill="#334155" text-anchor="end">  (12 ربيع الأول بالمدينة)</text>
  </g>

  <rect x="24" y="336" width="732" height="56" rx="10" fill="#ffffff" stroke="#99f6e4" stroke-width="1.5"/>
  <text x="390" y="360" font-size="12" font-weight="bold" fill="#0f766e" text-anchor="middle">رسالة الإسلام الخالدة: «لا فضل لعربي على أعجمي ولا لأبيض على أسود إلا بالتقوى»</text>
  <text x="390" y="379" font-size="10.5" fill="#334155" text-anchor="middle">اكتملت دعائم الأمة الإسلامية خلال عقد واحد في المدينة المنورة بالعدل والرحمة والحكمة</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0d9488" text-anchor="start">النظام التعليمي التفاعلي • الاجتماعيات</text>
</svg>`
  }
];

window.getSocialDiagram = function(lessonId) {
  if (!window.SOCIAL_DIAGRAMS) return null;
  const lid = Number(lessonId);
  return window.SOCIAL_DIAGRAMS.find(function(d) {
    return d.lessonId === lid || (Array.isArray(d.lessonIds) && d.lessonIds.includes(lid));
  }) || null;
};

window.getSocialDiagramsForLesson = function(lessonId) {
  if (!window.SOCIAL_DIAGRAMS) return [];
  const lid = Number(lessonId);
  return window.SOCIAL_DIAGRAMS.filter(function(d) {
    return d.lessonId === lid || (Array.isArray(d.lessonIds) && d.lessonIds.includes(lid));
  });
};
