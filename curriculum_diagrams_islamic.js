// Comprehensive Interactive Educational System - النظام التعليمي التفاعلي الشامل
// Islamic Education Interactive Vector Diagrams - المخططات واللوحات التوضيحية المتجهية لمنهج التربية الإسلامية
// إعداد وتطوير: إعداد المهندس أسامة خليل هاشم
// معتمد ومطابق لكتاب وزارة التربية العراقية الرسمي (المدخل + 5 وحدات • 120 صفحة أصلية)

window.ISLAMIC_DIAGRAMS = [
  {
    id: 'diag_is_madd_arid_chart',
    lessonId: 6001,
    chapterId: 600,
    title: 'مخطط أحكام المد العارض للسكون ومد اللين وعلامات الوقف',
    category: 'أحكام التلاوة والقرآن',
    formula: 'حرف مد (ا ، و ، ي) + سكون عارض بسبب الوقف = مد عارض للسكون (2 أو 4 أو 6 حركات)',
    summary: 'يقع المد العارض للسكون عندما يأتي بعد حرف المد (أو حرف اللين) حرف أخير متحرك يُسكَّن سكوناً عارضاً عند الوقف عليه، ويجوز مده بمقدار حركتين (قصر) أو أربع (توسط) أو ست حركات (إشباع).',
    keyPoints: [
      'حروف المد الثلاثة: الألف الساكنة المفتوح ما قبلها، الواو الساكنة المضموم ما قبلها، والياء الساكنة المكسور ما قبلها.',
      'أمثلة المد العارض للسكون: العَالَمِينْ، الرَّحِيمْ، يُؤْمِنُونْ، مَآبْ.',
      'مد اللين العارض: واو أو ياء ساكنتان مفتوح ما قبلهما وبعدهما حرف موقوف عليه مثل: خَوْفْ، بَيْتْ، قُرَيْشْ.',
      'مقدار المد: حركتان (قصر) أو 4 حركات (توسط) أو 6 حركات (طول) مع التساوي في التلاوة.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdfa"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0d9488"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">أحكام التلاوة: المد العارض للسكون ومد اللين وعلامات الوقف في المصحف</text>

  <!-- Equation Banner -->
  <rect x="30" y="66" width="720" height="72" rx="10" fill="#ffffff" stroke="#5eead4" stroke-width="1.8"/>
  <text x="390" y="90" font-size="13.5" font-weight="bold" fill="#0f766e" text-anchor="middle">القاعدة الصوتية للمد العارض للسكون</text>
  <rect x="520" y="100" width="210" height="28" rx="6" fill="#ccfbf1" stroke="#0d9488"/>
  <text x="625" y="119" font-size="11.5" font-weight="bold" fill="#115e59" text-anchor="middle">حرف مد (ا / و / ي)</text>
  <text x="498" y="120" font-size="18" font-weight="bold" fill="#0d9488" text-anchor="middle">+</text>
  <rect x="275" y="100" width="205" height="28" rx="6" fill="#e0f2fe" stroke="#0284c7"/>
  <text x="377" y="119" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="middle">حرف أخير مسكّن للوقف</text>
  <text x="255" y="120" font-size="18" font-weight="bold" fill="#0d9488" text-anchor="middle">=</text>
  <rect x="46" y="100" width="192" height="28" rx="6" fill="#0f766e"/>
  <text x="142" y="119" font-size="11.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2 أو 4 أو 6 حركات</text>

  <!-- 3 Examples Cards -->
  <g transform="translate(30, 152)">
    <rect x="494" y="0" width="226" height="122" rx="10" fill="#ffffff" stroke="#99f6e4" stroke-width="1.6"/>
    <text x="607" y="26" font-size="12" font-weight="bold" fill="#0f766e" text-anchor="middle">أولاً: بالألف (ـَ ا)</text>
    <text x="607" y="56" font-size="22" font-weight="bold" fill="#115e59" text-anchor="middle">الْعِقَابْ • مَآبْ</text>
    <text x="607" y="84" font-size="10.5" fill="#334155" text-anchor="middle">ألف ساكنة مفتوح ما قبلها</text>
    <text x="607" y="104" font-size="10.5" fill="#0d9488" font-weight="bold" text-anchor="middle">تُمد عند الوقف (2 / 4 / 6)</text>

    <rect x="247" y="0" width="226" height="122" rx="10" fill="#ffffff" stroke="#99f6e4" stroke-width="1.6"/>
    <text x="360" y="26" font-size="12" font-weight="bold" fill="#0369a1" text-anchor="middle">ثانياً: بالواو (ـُ و)</text>
    <text x="360" y="56" font-size="22" font-weight="bold" fill="#0c4a6e" text-anchor="middle">يُؤْمِنُونْ • تَعْلَمُونْ</text>
    <text x="360" y="84" font-size="10.5" fill="#334155" text-anchor="middle">واو ساكنة مضموم ما قبلها</text>
    <text x="360" y="104" font-size="10.5" fill="#0284c7" font-weight="bold" text-anchor="middle">عند الوصل يُحذف السكون ويعود طبيعياً</text>

    <rect x="0" y="0" width="226" height="122" rx="10" fill="#ffffff" stroke="#99f6e4" stroke-width="1.6"/>
    <text x="113" y="26" font-size="12" font-weight="bold" fill="#15803d" text-anchor="middle">ثالثاً: بالياء (ـِ ي)</text>
    <text x="113" y="56" font-size="22" font-weight="bold" fill="#14532d" text-anchor="middle">الرَّحِيمْ • الْعَالَمِينْ</text>
    <text x="113" y="84" font-size="10.5" fill="#334155" text-anchor="middle">ياء ساكنة مكسور ما قبلها</text>
    <text x="113" y="104" font-size="10.5" fill="#16a34a" font-weight="bold" text-anchor="middle">مثال اللين: خَوْفْ • قُرَيْشْ (ـَ وْ/يْ)</text>
  </g>

  <!-- Stop Signs Panel -->
  <rect x="30" y="288" width="720" height="104" rx="10" fill="#ffffff" stroke="#fde68a" stroke-width="1.6"/>
  <text x="734" y="312" font-size="12.5" font-weight="bold" fill="#78350f" text-anchor="end">📌 علامات الوقف الأساسية في المصحف الشريف:</text>
  <text x="734" y="336" font-size="11" fill="#334155" text-anchor="end">• (مـ) وقف لازم (يجب الوقف)   • (لا) لا تقف   • (ج) وقف جائز مستوٍ   • (قلى) الوقف أولى   • (صلى) الوصل أولى</text>
  <text x="734" y="360" font-size="11" fill="#0f766e" font-weight="bold" text-anchor="end">• ملاحظة هامة: إذا وصلنا الكلمة بما بعدها دون وقف، يزول السكون العارض ويرجع المد مدّاً طبيعياً بمقدار حركتين فقط.</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0d9488" text-anchor="start">النظام التعليمي التفاعلي • التربية الإسلامية</text>
</svg>`
  },
  {
    id: 'diag_is_quran_surahs_map',
    lessonId: 6011,
    lessonIds: [6011, 6021, 6031, 6041, 6051],
    chapterId: 601,
    title: 'خريطة السور القرآنية الخمس المقررة للحفظ والتفسير',
    category: 'أحكام التلاوة والقرآن',
    formula: 'النبأ (1–16) • القيامة (1–15) • المزمل (1–10) • الجمعة (9–11) • الصف (7–12)',
    summary: 'خريطة تجمع السور القرآنية الخمس المقررة في كتاب التربية الإسلامية للصف الثاني المتوسط، مع آيات الحفظ المقررة والمحاور الإيمانية والتشريعية لكل سورة.',
    keyPoints: [
      'سورة النبأ (مكية • الحفظ 1–16): إثبات البعث وآيات قدرة الله في خلق الأرض والليل والنهار والسماء.',
      'سورة القيامة (مكية • الحفظ 1–15): القسم بيوم القيامة والنفس اللوامة وجمع عظام الإنسان.',
      'سورة المزمل (مكية • الحفظ 1–10): قيام الليل وترتيل القرآن وتثبيت النبي ﷺ في الدعوة.',
      'سورة الجمعة (مدنية • الحفظ 9–11) وسورة الصف (مدنية • الحفظ 7–12): آداب صلاة الجمعة والتجارة الرابحة مع الله.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdfa"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#115e59"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">خريطة السور القرآنية الخمس المقررة للحفظ والتفسير (الصف الثاني المتوسط)</text>

  <g transform="translate(24, 68)">
    <!-- Surah 1 -->
    <rect x="590" y="0" width="142" height="318" rx="10" fill="#ffffff" stroke="#0d9488" stroke-width="1.6"/>
    <rect x="590" y="0" width="142" height="46" rx="10" fill="#0d9488"/>
    <text x="661" y="21" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. سورة النبأ</text>
    <text x="661" y="38" font-size="10" fill="#ccfbf1" text-anchor="middle">الحفظ: (1 – 16) • مكية</text>
    <text x="720" y="74" font-size="10.2" font-weight="bold" fill="#0f766e" text-anchor="end">• المحاور الرئيسية:</text>
    <text x="720" y="96" font-size="9.8" fill="#334155" text-anchor="end">• التساؤل عن النبأ العظيم</text>
    <text x="720" y="116" font-size="9.8" fill="#334155" text-anchor="end">• الأرض مهاداً والجبال أوتاداً</text>
    <text x="720" y="136" font-size="9.8" fill="#334155" text-anchor="end">• النوم سباتاً والنهار معاشاً</text>
    <text x="720" y="156" font-size="9.8" fill="#334155" text-anchor="end">• إنزال الماء من المعصرات</text>
    <text x="720" y="182" font-size="10" font-weight="bold" fill="#15803d" text-anchor="end">• جزاء المتقين والطاغين</text>

    <!-- Surah 2 -->
    <rect x="442" y="0" width="142" height="318" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>
    <rect x="442" y="0" width="142" height="46" rx="10" fill="#0284c7"/>
    <text x="513" y="21" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. سورة القيامة</text>
    <text x="513" y="38" font-size="10" fill="#e0f2fe" text-anchor="middle">الحفظ: (1 – 15) • مكية</text>
    <text x="572" y="74" font-size="10.2" font-weight="bold" fill="#0369a1" text-anchor="end">• المحاور الرئيسية:</text>
    <text x="572" y="96" font-size="9.8" fill="#334155" text-anchor="end">• القسم بيوم القيامة</text>
    <text x="572" y="116" font-size="9.8" fill="#334155" text-anchor="end">• القسم بالنفس اللوامة</text>
    <text x="572" y="136" font-size="9.8" fill="#334155" text-anchor="end">• تسوية البنان وبصماته</text>
    <text x="572" y="156" font-size="9.8" fill="#334155" text-anchor="end">• أهوال خسوف القمر</text>
    <text x="572" y="182" font-size="10" font-weight="bold" fill="#0369a1" text-anchor="end">• الإنسان على نفسه بصيرة</text>

    <!-- Surah 3 -->
    <rect x="294" y="0" width="142" height="318" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="1.6"/>
    <rect x="294" y="0" width="142" height="46" rx="10" fill="#7c3aed"/>
    <text x="365" y="21" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">3. سورة المزمل</text>
    <text x="365" y="38" font-size="10" fill="#ede9fe" text-anchor="middle">الحفظ: (1 – 10) • مكية</text>
    <text x="424" y="74" font-size="10.2" font-weight="bold" fill="#5b21b6" text-anchor="end">• المحاور الرئيسية:</text>
    <text x="424" y="96" font-size="9.8" fill="#334155" text-anchor="end">• الأمر بقيام الليل</text>
    <text x="424" y="116" font-size="9.8" fill="#334155" text-anchor="end">• «ورتّل القرآن ترتيلاً»</text>
    <text x="424" y="136" font-size="9.8" fill="#334155" text-anchor="end">• إعداد النفس للقول الثقيل</text>
    <text x="424" y="156" font-size="9.8" fill="#334155" text-anchor="end">• التبتل والتوكل على الله</text>
    <text x="424" y="182" font-size="10" font-weight="bold" fill="#5b21b6" text-anchor="end">• الصبر على أذى المعارضين</text>

    <!-- Surah 4 -->
    <rect x="146" y="0" width="142" height="318" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="1.6"/>
    <rect x="146" y="0" width="142" height="46" rx="10" fill="#16a34a"/>
    <text x="217" y="21" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">4. سورة الجمعة</text>
    <text x="217" y="38" font-size="10" fill="#dcfce7" text-anchor="middle">الحفظ: (9 – 11) • مدنية</text>
    <text x="276" y="74" font-size="10.2" font-weight="bold" fill="#15803d" text-anchor="end">• المحاور الرئيسية:</text>
    <text x="276" y="96" font-size="9.8" fill="#334155" text-anchor="end">• السعي إلى ذكر الله عند</text>
    <text x="276" y="114" font-size="9.8" fill="#334155" text-anchor="end">  النداء لصلاة الجمعة</text>
    <text x="276" y="136" font-size="9.8" fill="#334155" text-anchor="end">• ترك البيع وقت النداء</text>
    <text x="276" y="156" font-size="9.8" fill="#334155" text-anchor="end">• الانتشار وطلب الرزق</text>
    <text x="276" y="182" font-size="10" font-weight="bold" fill="#15803d" text-anchor="end">• ما عند الله خير من اللهو</text>

    <!-- Surah 5 -->
    <rect x="-2" y="0" width="142" height="318" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="1.6"/>
    <rect x="-2" y="0" width="142" height="46" rx="10" fill="#b45309"/>
    <text x="69" y="21" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">5. سورة الصف</text>
    <text x="69" y="38" font-size="10" fill="#fef3c7" text-anchor="middle">الحفظ: (7 – 12) • مدنية</text>
    <text x="128" y="74" font-size="10.2" font-weight="bold" fill="#78350f" text-anchor="end">• المحاور الرئيسية:</text>
    <text x="128" y="96" font-size="9.8" fill="#334155" text-anchor="end">• حفظ الله لنور الإسلام</text>
    <text x="128" y="116" font-size="9.8" fill="#334155" text-anchor="end">• التجارة الرابحة المنجية</text>
    <text x="128" y="136" font-size="9.8" fill="#334155" text-anchor="end">• الإيمان بالله ورسوله</text>
    <text x="128" y="156" font-size="9.8" fill="#334155" text-anchor="end">• الجهاد بالمال والنفس</text>
    <text x="128" y="182" font-size="10" font-weight="bold" fill="#b45309" text-anchor="end">• نصر من الله وفتح قريب</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#115e59" text-anchor="start">النظام التعليمي التفاعلي • التربية الإسلامية</text>
</svg>`
  },
  {
    id: 'diag_is_miracle_conditions',
    lessonId: 6012,
    lessonIds: [6012, 6022, 6032, 6042],
    chapterId: 601,
    title: 'مخطط المعجزة وشروطها الأربعة ومعجزات الأنبياء (ع)',
    category: 'العقيدة والمعجزات',
    formula: 'أمر خارق للعادة + مقرون بالتحدي + يعجز البشر عن مثله + مؤيد من الله للنبي',
    summary: 'المعجزة أمر خارق للعادة يظهره الله على يد نبي من أنبيائه تصديقاً لدعوته، وتجتمع فيها أربعة شروط، وأعظمها وأبقاها القرآن الكريم معجزة نبينا محمد ﷺ الخالدة.',
    keyPoints: [
      'الشروط الأربعة: على يد نبي يدعي النبوة، مقرونة بالتحدي، خرقها لنواميس الطبيعة، وعجز الناس عن الإتيان بمثلها.',
      'معجزات نبينا محمد ﷺ: القرآن الكريم (أعظمها وأخلدها)، انشقاق القمر، والإسراء والمعراج، ونبع الماء.',
      'معجزات موسى (ع): تحول العصا إلى ثعبان عظيم، اليد البيضاء، وفلق البحر لبني إسرائيل.',
      'معجزات عيسى (ع): الكلام في المهد، إبراء الأكمه والأبرص، وإحياء الموتى بإذن الله.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdfa"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0f766e"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">العقيدة الإسلامية: شروط المعجزة الأربعة ومعجزات الأنبياء عليهم السلام</text>

  <!-- 4 Conditions Strip -->
  <g transform="translate(26, 66)">
    <rect x="550" y="0" width="178" height="92" rx="9" fill="#ffffff" stroke="#0d9488" stroke-width="1.6"/>
    <text x="639" y="24" font-size="11.5" font-weight="bold" fill="#0f766e" text-anchor="middle">1. على يد نبي أو رسول</text>
    <text x="639" y="48" font-size="10" fill="#334155" text-anchor="middle">تقع على يد من يدعي النبوة</text>
    <text x="639" y="66" font-size="10" fill="#334155" text-anchor="middle">تصديقاً لرسالته</text>

    <rect x="366" y="0" width="174" height="92" rx="9" fill="#ffffff" stroke="#0d9488" stroke-width="1.6"/>
    <text x="453" y="24" font-size="11.5" font-weight="bold" fill="#0f766e" text-anchor="middle">2. الاقتران بالتحدي</text>
    <text x="453" y="48" font-size="10" fill="#334155" text-anchor="middle">تأتي موافقة لدعوى النبي</text>
    <text x="453" y="66" font-size="10" fill="#334155" text-anchor="middle">ومتحديةً للمنكرين</text>

    <rect x="182" y="0" width="174" height="92" rx="9" fill="#ffffff" stroke="#0d9488" stroke-width="1.6"/>
    <text x="269" y="24" font-size="11.5" font-weight="bold" fill="#0f766e" text-anchor="middle">3. خارقة لنواميس الكون</text>
    <text x="269" y="48" font-size="10" fill="#334155" text-anchor="middle">تخرج عن المألوف المعتاد</text>
    <text x="269" y="66" font-size="10" fill="#334155" text-anchor="middle">ولا تجري وفق قوانين البشر</text>

    <rect x="0" y="0" width="172" height="92" rx="9" fill="#ffffff" stroke="#0d9488" stroke-width="1.6"/>
    <text x="86" y="24" font-size="11.5" font-weight="bold" fill="#0f766e" text-anchor="middle">4. عجز المعارضين</text>
    <text x="86" y="48" font-size="10" fill="#334155" text-anchor="middle">يعجز جميع البشر عن</text>
    <text x="86" y="66" font-size="10" fill="#334155" text-anchor="middle">معارضتها والإتيان بمثلها</text>
  </g>

  <!-- 3 Prophets Miracles Cards -->
  <g transform="translate(26, 174)">
    <rect x="494" y="0" width="234" height="218" rx="10" fill="#ecfdf5" stroke="#16a34a" stroke-width="1.8"/>
    <rect x="494" y="0" width="234" height="34" rx="10" fill="#16a34a"/>
    <text x="611" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">معجزات الرسول محمد ﷺ</text>
    <text x="714" y="58" font-size="10.8" font-weight="bold" fill="#14532d" text-anchor="end">• القرآن الكريم (المعجزة الخالدة):</text>
    <text x="714" y="78" font-size="10.2" fill="#334155" text-anchor="end">  عقلية باقية تحدى الله بها الفصحاء</text>
    <text x="714" y="104" font-size="10.5" fill="#334155" text-anchor="end">• معجزات حسية: انشقاق القمر،</text>
    <text x="714" y="124" font-size="10.5" fill="#334155" text-anchor="end">  الإسراء والمعراج، ونبع الماء بين يديه</text>
    <text x="714" y="150" font-size="10.5" fill="#334155" text-anchor="end">• حنين الجذع، والإخبار بالمغيبات</text>
    <text x="714" y="182" font-size="10.2" font-weight="bold" fill="#15803d" text-anchor="end">✓ خاتم الأنبياء والرسل</text>

    <rect x="247" y="0" width="234" height="218" rx="10" fill="#eff6ff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="247" y="0" width="234" height="34" rx="10" fill="#0284c7"/>
    <text x="364" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">معجزات سيدنا موسى (ع)</text>
    <text x="467" y="58" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="end">• العصا: تتحول إلى حية تسعى</text>
    <text x="467" y="82" font-size="10.5" fill="#334155" text-anchor="end">• اليد البيضاء: تخرج من غير سوء</text>
    <text x="467" y="106" font-size="10.5" fill="#334155" text-anchor="end">• فلق البحر: نجاة بني إسرائيل</text>
    <text x="467" y="130" font-size="10.5" fill="#334155" text-anchor="end">• الآيات التسع: الجراد والقمل</text>
    <text x="467" y="150" font-size="10.5" fill="#334155" text-anchor="end">  والضفادع والدم والطوفان</text>
    <text x="467" y="182" font-size="10.2" font-weight="bold" fill="#0369a1" text-anchor="end">✓ تحدت سحرة فرعون</text>

    <rect x="0" y="0" width="234" height="218" rx="10" fill="#fffbeb" stroke="#d97706" stroke-width="1.8"/>
    <rect x="0" y="0" width="234" height="34" rx="10" fill="#d97706"/>
    <text x="117" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">معجزات سيدنا عيسى (ع)</text>
    <text x="220" y="58" font-size="10.5" font-weight="bold" fill="#78350f" text-anchor="end">• التكلم في المهد: تبرئة مريم (ع)</text>
    <text x="220" y="82" font-size="10.5" fill="#334155" text-anchor="end">• إبراء الأكمه (الأعمى) والأبرص</text>
    <text x="220" y="106" font-size="10.5" fill="#334155" text-anchor="end">• إحياء الموتى بإذن الله تعالى</text>
    <text x="220" y="130" font-size="10.5" fill="#334155" text-anchor="end">• خلق كهيئة الطير من الطين</text>
    <text x="220" y="154" font-size="10.5" fill="#334155" text-anchor="end">• الإخبار بما يدخرونه في بيوتهم</text>
    <text x="220" y="182" font-size="10.2" font-weight="bold" fill="#b45309" text-anchor="end">✓ تحدت براعة قومه في الطب</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0f766e" text-anchor="start">النظام التعليمي التفاعلي • التربية الإسلامية</text>
</svg>`
  },
  {
    id: 'diag_is_hypocrite_signs',
    lessonId: 6013,
    chapterId: 601,
    title: 'الحديث النبوي الشريف: علامات المنافق الثلاث ومقابلتها بصفات المؤمن',
    category: 'الحديث الشريف والتهذيب',
    formula: 'آية المنافق ثلاث: إذا حدّث كذب • وإذا وعد أخلف • وإذا اؤتمن خان',
    summary: 'بيّن النبي محمد ﷺ ثلاث صفات خطيرة تكشف النفاق العملي وتهدد ثقة المجتمع وهي الكذب وإخلاف الوعد وخيانة الأمانة، ويقابلها في المسلم الصادق الصدق والوفاء وأداء الأمانة.',
    keyPoints: [
      'العلامة 1: إذا حدّث كذب (يقابله: صدق اللسان والحديث).',
      'العلامة 2: إذا وعد أخلف (يقابله: الوفاء بالعهود والمواعيد).',
      'العلامة 3: إذا اؤتمن خان (يقابله: حفظ الأمانات المادية والمعنوية وأداؤها).',
      'التحذير النبوي يحث على بناء مجتمع متماسك يسوده الصدق والأمانة.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f8fafc"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0d9488"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الحديث النبوي الشريف: علامات المنافق الثلاث ومقابلتها بصفات المؤمن الصادق</text>

  <rect x="44" y="66" width="692" height="44" rx="8" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.5"/>
  <text x="390" y="93" font-size="13.5" font-weight="bold" fill="#115e59" text-anchor="middle">قال رسول الله ﷺ: «آيَةُ الْمُنَافِقِ ثَلَاثٌ: إِذَا حَدَّثَ كَذَبَ، وَإِذَا وَعَدَ أَخْلَفَ، وَإِذَا اؤْتُمِنَ خَانَ»</text>

  <!-- 3 Paired Rows -->
  <g transform="translate(44, 126)">
    <!-- Row 1 -->
    <rect x="370" y="0" width="322" height="74" rx="10" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.6"/>
    <text x="676" y="28" font-size="12.5" font-weight="bold" fill="#b91c1c" text-anchor="end">✗ 1. إذا حدّث كذب</text>
    <text x="676" y="52" font-size="10.5" fill="#7f1d1d" text-anchor="end">تعمد قلب الحقائق ونقل الأخبار الكاذبة بين الناس</text>
    <text x="346" y="44" font-size="18" font-weight="bold" fill="#0d9488" text-anchor="middle">⇋</text>
    <rect x="0" y="0" width="322" height="74" rx="10" fill="#f0fdf4" stroke="#86efac" stroke-width="1.6"/>
    <text x="306" y="28" font-size="12.5" font-weight="bold" fill="#15803d" text-anchor="end">✓ صفة المؤمن: الصدق في القول</text>
    <text x="306" y="52" font-size="10.5" fill="#14532d" text-anchor="end">الالتزام بالحقيقة في كل حديث وشهادة (يهدي إلى البر)</text>

    <!-- Row 2 -->
    <rect x="370" y="88" width="322" height="74" rx="10" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.6"/>
    <text x="676" y="116" font-size="12.5" font-weight="bold" fill="#b91c1c" text-anchor="end">✗ 2. إذا وعد أخلف</text>
    <text x="676" y="140" font-size="10.5" fill="#7f1d1d" text-anchor="end">نكث العهود والتملص من الالتزامات المتفق عليها</text>
    <text x="346" y="132" font-size="18" font-weight="bold" fill="#0d9488" text-anchor="middle">⇋</text>
    <rect x="0" y="88" width="322" height="74" rx="10" fill="#f0fdf4" stroke="#86efac" stroke-width="1.6"/>
    <text x="306" y="116" font-size="12.5" font-weight="bold" fill="#15803d" text-anchor="end">✓ صفة المؤمن: الوفاء بالعهد والوعد</text>
    <text x="306" y="140" font-size="10.5" fill="#14532d" text-anchor="end">احترام المواعيد والالتزام بالعقود (إن العهد كان مسؤولاً)</text>

    <!-- Row 3 -->
    <rect x="370" y="176" width="322" height="74" rx="10" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.6"/>
    <text x="676" y="204" font-size="12.5" font-weight="bold" fill="#b91c1c" text-anchor="end">✗ 3. إذا اؤتمن خان</text>
    <text x="676" y="228" font-size="10.5" fill="#7f1d1d" text-anchor="end">تضييع الودائع والأسرار والغش في الواجب والمسؤولية</text>
    <text x="346" y="220" font-size="18" font-weight="bold" fill="#0d9488" text-anchor="middle">⇋</text>
    <rect x="0" y="176" width="322" height="74" rx="10" fill="#f0fdf4" stroke="#86efac" stroke-width="1.6"/>
    <text x="306" y="204" font-size="12.5" font-weight="bold" fill="#15803d" text-anchor="end">✓ صفة المؤمن: أداء الأمانة</text>
    <text x="306" y="228" font-size="10.5" fill="#14532d" text-anchor="end">حفظ الحقوق والأموال والأسرار والواجبات المدرسية والوطنية</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0d9488" text-anchor="start">النظام التعليمي التفاعلي • التربية الإسلامية</text>
</svg>`
  },
  {
    id: 'diag_is_prayer_pillars',
    lessonId: 6014,
    chapterId: 601,
    title: 'مخطط فقه الصلاة: شروطها وأركانها وواجباتها ومبطلاتها',
    category: 'فقه العبادات',
    formula: 'شروط الصحة (النية، الطهارة، استقبال القبلة، دخول الوقت، ستر العورة) + الأركان (القيام، التكبير، الفاتحة، الركوع، السجود)',
    summary: 'الصلاة عمود الدين وأول ما يُحاسب عليه العبد؛ ولصحتها شروط تسبقها وأركان تقوم عليها لا تسقط بحال، كما تبطل بأفعال وأقوال محددة ينبغي للمسلم اجتنابها.',
    keyPoints: [
      'شروط الصلاة: الإسلام والعقل والتمييز، الطهارة من الحدث والخبث، دخول الوقت، ستر العورة، واستقبال القبلة.',
      'الأركان الأساسية: النية، تكبيرة الإحرام، القيام، قراءة الفاتحة، الركوع، السجود، الجلوس، والتسليم.',
      'مبطلات الصلاة: ترك ركن عمداً، انتقاض الوضوء، الأكل والشرب، الكلام العمد، الضحك بصوت، والالتفات بالبدن عن القبلة.',
      'أثر الصلاة: تنهى عن الفحشاء والمنكر وتغرس السكينة والانضباط.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdfa"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0f766e"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">فقه العبادات: الهيكل الفقهي للصلاة (الشروط • الأركان • المبطلات)</text>

  <g transform="translate(26, 68)">
    <rect x="494" y="0" width="234" height="320" rx="10" fill="#ffffff" stroke="#0d9488" stroke-width="1.8"/>
    <rect x="494" y="0" width="234" height="34" rx="10" fill="#0d9488"/>
    <text x="611" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. شروط صحة الصلاة (قبلها)</text>
    <text x="714" y="60" font-size="10.8" fill="#134e4a" font-weight="bold" text-anchor="end">• الطهارة (الوضوء/الغسل/التيمم)</text>
    <text x="714" y="88" font-size="10.8" fill="#334155" text-anchor="end">• طهارة البدن والثوب والمكان</text>
    <text x="714" y="116" font-size="10.8" fill="#334155" text-anchor="end">• ستر العورة باللباس الساتر</text>
    <text x="714" y="144" font-size="10.8" fill="#334155" text-anchor="end">• دخول وقت الصلاة المفروضة</text>
    <text x="714" y="172" font-size="10.8" fill="#334155" text-anchor="end">• استقبال القبلة (الكعبة المشرفة)</text>
    <text x="714" y="200" font-size="10.8" fill="#334155" text-anchor="end">• النية (محلها القلب)</text>
    <rect x="508" y="228" width="206" height="72" rx="8" fill="#f0fdfa" stroke="#99f6e4"/>
    <text x="611" y="254" font-size="11" font-weight="bold" fill="#0f766e" text-anchor="middle">الصلوات المفروضة (5)</text>
    <text x="611" y="276" font-size="10" fill="#334155" text-anchor="middle">الفجر (2) • الظهر (4) • العصر (4)</text>
    <text x="611" y="292" font-size="10" fill="#334155" text-anchor="middle">المغرب (3) • العشاء (4)</text>

    <rect x="247" y="0" width="234" height="320" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"/>
    <rect x="247" y="0" width="234" height="34" rx="10" fill="#0284c7"/>
    <text x="364" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. أركان الصلاة (داخلها)</text>
    <text x="467" y="58" font-size="10.5" fill="#0c4a6e" font-weight="bold" text-anchor="end">• النية وتكبيرة الإحرام (الله أكبر)</text>
    <text x="467" y="84" font-size="10.5" fill="#334155" text-anchor="end">• القيام مع القدرة</text>
    <text x="467" y="110" font-size="10.5" fill="#334155" text-anchor="end">• قراءة سورة الفاتحة</text>
    <text x="467" y="136" font-size="10.5" fill="#334155" text-anchor="end">• الركوع والطمأنينة والرفع منه</text>
    <text x="467" y="162" font-size="10.5" fill="#334155" text-anchor="end">• السجود مرتين بكل ركعة</text>
    <text x="467" y="188" font-size="10.5" fill="#334155" text-anchor="end">• الجلوس بين السجدتين</text>
    <text x="467" y="214" font-size="10.5" fill="#334155" text-anchor="end">• التشهد الأخير والتسليم</text>
    <text x="467" y="240" font-size="10.5" fill="#334155" text-anchor="end">• الترتيب والموالاة بين الأركان</text>
    <rect x="261" y="260" width="206" height="42" rx="6" fill="#eff6ff" stroke="#bae6fd"/>
    <text x="364" y="285" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="middle">«إن الصلاة تنهى عن الفحشاء والمنكر»</text>

    <rect x="0" y="0" width="234" height="320" rx="10" fill="#ffffff" stroke="#dc2626" stroke-width="1.8"/>
    <rect x="0" y="0" width="234" height="34" rx="10" fill="#dc2626"/>
    <text x="117" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">3. مبطلات الصلاة (تحذر)</text>
    <text x="220" y="60" font-size="10.5" fill="#7f1d1d" font-weight="bold" text-anchor="end">✗ ترك ركن أو شرط عمداً</text>
    <text x="220" y="88" font-size="10.5" fill="#334155" text-anchor="end">✗ انتقاض الوضوء أثناء الصلاة</text>
    <text x="220" y="116" font-size="10.5" fill="#334155" text-anchor="end">✗ الأكل أو الشرب عمداً</text>
    <text x="220" y="144" font-size="10.5" fill="#334155" text-anchor="end">✗ الكلام العمد بغير الذكر</text>
    <text x="220" y="172" font-size="10.5" fill="#334155" text-anchor="end">✗ الضحك والقهقهة بصوت</text>
    <text x="220" y="200" font-size="10.5" fill="#334155" text-anchor="end">✗ الانحراف بالبدن عن القبلة</text>
    <text x="220" y="228" font-size="10.5" fill="#334155" text-anchor="end">✗ الحركة الكثيرة الماحية لهيئة الصلاة</text>
    <rect x="14" y="254" width="206" height="48" rx="6" fill="#fef2f2" stroke="#fca5a5"/>
    <text x="117" y="275" font-size="10.5" font-weight="bold" fill="#b91c1c" text-anchor="middle">الخشوع هو روح الصلاة</text>
    <text x="117" y="293" font-size="9.8" fill="#7f1d1d" text-anchor="middle">«قد أفلح المؤمنون الذين هم في صلاتهم خاشعون»</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0f766e" text-anchor="start">النظام التعليمي التفاعلي • التربية الإسلامية</text>
</svg>`
  },
  {
    id: 'diag_is_jamaah_layl_prayer',
    lessonId: 6024,
    chapterId: 602,
    title: 'مخطط فقه صلاة الجماعة (27 درجة) وهيكل صلاة الليل (11 ركعة)',
    category: 'فقه العبادات',
    formula: 'صلاة الجماعة: إمام + مأموم (تفضل الفرد بـ 27 درجة)  |  صلاة الليل: 8 ركعات (نافلة) + 2 (شفع) + 1 (وتر) = 11 ركعة',
    summary: 'تشمل الوحدة الثانية مبحثين عباديين جليلين: صلاة الجماعة التي توحّد المسلمين وتزيد أجر الصلاة بسبع وعشرين درجة، وصلاة الليل المستحبة المؤلفة من إحدى عشرة ركعة.',
    keyPoints: [
      'أقل عدد تنعقد به صلاة الجماعة اثنان: الإمام والمأموم.',
      'شرط القدوة: عدم تقدم المأموم على الإمام في الموقف، ومتابعته في الأفعال دون سبقه.',
      'صلاة الليل (قيام الليل): 11 ركعة تُؤدى مثنى مثنى (8 ركعات نافلة الليل + ركعتا الشفع + ركعة الوتر).',
      'وقت صلاة الليل من منتصف الليل إلى طلوع الفجر الصادق، وأفضلها الثلث الأخير.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdfa"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0d9488"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">العبادات: صلاة الجماعة وضوابط الاقتداء • صلاة الليل وعدد ركعاتها</text>

  <!-- Right Card: Jamaah -->
  <rect x="398" y="68" width="356" height="324" rx="12" fill="#ffffff" stroke="#0d9488" stroke-width="1.8"/>
  <rect x="398" y="68" width="356" height="34" rx="10" fill="#0d9488"/>
  <text x="576" y="90" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">🕌 أولاً: صلاة الجماعة</text>
  <rect x="416" y="114" width="320" height="40" rx="8" fill="#f0fdfa" stroke="#5eead4"/>
  <text x="576" y="139" font-size="11.5" font-weight="bold" fill="#0f766e" text-anchor="middle">تفضل صلاة الفذ بـ 27 درجة • أقلها: إمام + مأموم</text>
  <text x="738" y="182" font-size="11" font-weight="bold" fill="#134e4a" text-anchor="end">شروط صحة الاقتداء بالإمام:</text>
  <text x="738" y="206" font-size="10.5" fill="#334155" text-anchor="end">1. نية الائتمام من المأموم بالإمام.</text>
  <text x="738" y="228" font-size="10.5" fill="#334155" text-anchor="end">2. ألا يتقدم المأموم على الإمام في الموقف.</text>
  <text x="738" y="250" font-size="10.5" fill="#334155" text-anchor="end">3. ألا يكون بينهما حائل يمنع رؤية حركات الإمام.</text>
  <text x="738" y="272" font-size="10.5" fill="#334155" text-anchor="end">4. متابعة الإمام وعدم مسابقته في الركوع والسجود.</text>
  <rect x="416" y="294" width="320" height="80" rx="8" fill="#ecfdf5" stroke="#86efac"/>
  <text x="576" y="318" font-size="11" font-weight="bold" fill="#15803d" text-anchor="middle">فوائدها الاجتماعية والروحية</text>
  <text x="576" y="340" font-size="10" fill="#334155" text-anchor="middle">توحيد الصفوف • المساواة • التعارف والتآلف</text>
  <text x="576" y="358" font-size="10" fill="#334155" text-anchor="middle">تعزيز الانضباط وحضور المساجد</text>

  <!-- Left Card: Salat al-Layl -->
  <rect x="26" y="68" width="356" height="324" rx="12" fill="#ffffff" stroke="#4f46e5" stroke-width="1.8"/>
  <rect x="26" y="68" width="356" height="34" rx="10" fill="#4f46e5"/>
  <text x="204" y="90" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">🌙 ثانياً: صلاة الليل (11 ركعة)</text>
  <text x="204" y="122" font-size="11" font-weight="bold" fill="#3730a3" text-anchor="middle">تُصلى مثنى مثنى (ركعتين ركعتين) في جوف الليل</text>

  <!-- 8 + 2 + 1 visual blocks -->
  <rect x="42" y="138" width="324" height="46" rx="8" fill="#eef2ff" stroke="#818cf8" stroke-width="1.5"/>
  <text x="204" y="158" font-size="12" font-weight="bold" fill="#312e81" text-anchor="middle">1. نافلة الليل: 8 ركعات (أربع صلوات × ركعتان)</text>
  <text x="204" y="175" font-size="10" fill="#4338ca" text-anchor="middle">2 + 2 + 2 + 2 بتشهد وتسليم لكل ركعتين</text>

  <rect x="42" y="196" width="324" height="42" rx="8" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.5"/>
  <text x="204" y="216" font-size="12" font-weight="bold" fill="#0369a1" text-anchor="middle">2. صلاة الشفع: ركعتان (2)</text>
  <text x="204" y="232" font-size="10" fill="#0284c7" text-anchor="middle">يُستحب قراءة الفاتحة والناس والفلق أو الإخلاص</text>

  <rect x="42" y="250" width="324" height="42" rx="8" fill="#f0fdf4" stroke="#22c55e" stroke-width="1.5"/>
  <text x="204" y="270" font-size="12" font-weight="bold" fill="#15803d" text-anchor="middle">3. صلاة الوتر: ركعة واحدة (1)</text>
  <text x="204" y="286" font-size="10" fill="#166534" text-anchor="middle">فيها القنوت والدعاء للمؤمنين والاستغفار</text>

  <rect x="42" y="306" width="324" height="68" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
  <text x="352" y="328" font-size="10.5" font-weight="bold" fill="#1e293b" text-anchor="end">⏰ وقتها: من منتصف الليل حتى طلوع الفجر</text>
  <text x="352" y="348" font-size="10.2" fill="#475569" text-anchor="end">• وأفضله السحر (الثلث الأخير من الليل)</text>
  <text x="352" y="366" font-size="10.2" fill="#4338ca" font-weight="bold" text-anchor="end">• ثوابها: شرف المؤمن وبهاء الوجه والسكينة</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0d9488" text-anchor="start">النظام التعليمي التفاعلي • التربية الإسلامية</text>
</svg>`
  },
  {
    id: 'diag_is_ayat_prayer',
    lessonId: 6034,
    chapterId: 603,
    title: 'مخطط صلاة الآيات (الكسوف والخسوف والزلازل) وكيفيتها',
    category: 'فقه العبادات',
    formula: 'ركعتان × (5 ركوعات في كل ركعة) = 10 ركوعات و 4 سجدات  •  أسبابها: الكسوف والخسوف والزلازل',
    summary: 'صلاة الآيات صلاة واجبة عند حدوث الكسوف للشمس أو الخسوف للقمر أو الزلازل والآيات الكونية المخيفة، وتتألف من ركعتين في كل ركعة خمسة ركوعات وسجدتان.',
    keyPoints: [
      'أسباب وجوبها: كسوف الشمس، خسوف القمر (ولو جزئياً)، الزلازل، وكل آية كونية مخيفة كالعواصف الشديدة.',
      'هيئتها: ركعتان، في كل ركعة 5 ركوعات و5 قراءات للفاتحة وسورة (أو تجزئة السورة) ثم سجدتان.',
      'الحكمة منها: تذكير الناس بعظمة الخالق وقدرته وتوجيههم إلى الدعاء والاستغفار لا الخوف من الخرافات.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0f9ff"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#1e3a8a"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">فقه العبادات: صلاة الآيات (أسبابها الكونية وكيفيتها ذات الركوعات العشر)</text>

  <!-- Causes Strip -->
  <g transform="translate(28, 66)">
    <rect x="494" y="0" width="230" height="88" rx="10" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.6"/>
    <text x="609" y="28" font-size="13" font-weight="bold" fill="#92400e" text-anchor="middle">☀️ 1. كسوف الشمس</text>
    <text x="609" y="52" font-size="10.5" fill="#78350f" text-anchor="middle">كلياً كان أو جزئياً</text>
    <text x="609" y="70" font-size="10" fill="#92400e" text-anchor="middle">تجب فور بدء الكسوف إلى الانجلاء</text>

    <rect x="247" y="0" width="230" height="88" rx="10" fill="#e0e7ff" stroke="#6366f1" stroke-width="1.6"/>
    <text x="362" y="28" font-size="13" font-weight="bold" fill="#3730a3" text-anchor="middle">🌑 2. خسوف القمر</text>
    <text x="362" y="52" font-size="10.5" fill="#312e81" text-anchor="middle">كلياً كان أو جزئياً</text>
    <text x="362" y="70" font-size="10" fill="#4338ca" text-anchor="middle">تذكير بقدرة الله في النظام الكوني</text>

    <rect x="0" y="0" width="230" height="88" rx="10" fill="#fee2e2" stroke="#ef4444" stroke-width="1.6"/>
    <text x="115" y="28" font-size="13" font-weight="bold" fill="#991b1b" text-anchor="middle">🌋 3. الزلازل والآيات المخيفة</text>
    <text x="115" y="52" font-size="10.5" fill="#7f1d1d" text-anchor="middle">الهزات الأرضية والرياح السوداء</text>
    <text x="115" y="70" font-size="10" fill="#991b1b" text-anchor="middle">تُؤدى باللجوء والتضرع لله</text>
  </g>

  <!-- Step-by-step Structure -->
  <rect x="28" y="170" width="724" height="222" rx="12" fill="#ffffff" stroke="#93c5fd" stroke-width="1.6"/>
  <rect x="28" y="170" width="724" height="32" rx="10" fill="#0284c7"/>
  <text x="390" y="191" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">الطريقة التفصيلية لأداء الركعتين (5 ركوعات + سجدتان في كل ركعة)</text>

  <!-- 5 Ruku steps visual -->
  <g transform="translate(46, 218)">
    <rect x="574" y="0" width="114" height="84" rx="8" fill="#f0f9ff" stroke="#0284c7"/>
    <text x="631" y="22" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">القيام 1</text>
    <text x="631" y="44" font-size="10" fill="#334155" text-anchor="middle">النية + التكبير</text>
    <text x="631" y="60" font-size="10" fill="#334155" text-anchor="middle">الفاتحة + سورة</text>
    <text x="631" y="76" font-size="10" font-weight="bold" fill="#0284c7" text-anchor="middle">➔ ركوع (1)</text>

    <rect x="450" y="0" width="114" height="84" rx="8" fill="#f0f9ff" stroke="#0284c7"/>
    <text x="507" y="22" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">القيام 2</text>
    <text x="507" y="44" font-size="10" fill="#334155" text-anchor="middle">الرفع من الركوع</text>
    <text x="507" y="60" font-size="10" fill="#334155" text-anchor="middle">الفاتحة + سورة</text>
    <text x="507" y="76" font-size="10" font-weight="bold" fill="#0284c7" text-anchor="middle">➔ ركوع (2)</text>

    <rect x="326" y="0" width="114" height="84" rx="8" fill="#f0f9ff" stroke="#0284c7"/>
    <text x="383" y="22" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">القيام 3 و 4</text>
    <text x="383" y="44" font-size="10" fill="#334155" text-anchor="middle">يكرر القراءة</text>
    <text x="383" y="60" font-size="10" fill="#334155" text-anchor="middle">الفاتحة + سورة</text>
    <text x="383" y="76" font-size="10" font-weight="bold" fill="#0284c7" text-anchor="middle">➔ ركوع (3، 4)</text>

    <rect x="202" y="0" width="114" height="84" rx="8" fill="#f0f9ff" stroke="#0284c7"/>
    <text x="259" y="22" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">القيام 5</text>
    <text x="259" y="44" font-size="10" fill="#334155" text-anchor="middle">الفاتحة + سورة</text>
    <text x="259" y="60" font-size="10" font-weight="bold" fill="#0284c7" text-anchor="middle">➔ ركوع (5)</text>
    <text x="259" y="76" font-size="10" fill="#15803d" text-anchor="middle">ثم يرفع للسجود</text>

    <rect x="0" y="0" width="190" height="84" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>
    <text x="95" y="24" font-size="11.5" font-weight="bold" fill="#14532d" text-anchor="middle">السجود والركعة الثانية</text>
    <text x="95" y="46" font-size="10" fill="#166534" text-anchor="middle">• يسجد سجدتين</text>
    <text x="95" y="62" font-size="10" fill="#166534" text-anchor="middle">• يقوم للركعة 2 (مثل الأولى)</text>
    <text x="95" y="78" font-size="10" font-weight="bold" fill="#15803d" text-anchor="middle">• ثم يتشهد ويسلّم</text>
  </g>

  <rect x="46" y="320" width="688" height="54" rx="8" fill="#eff6ff" stroke="#bfdbfe"/>
  <text x="390" y="344" font-size="11.5" font-weight="bold" fill="#1e3a8a" text-anchor="middle">الحكمة التربوية: «إن الشمس والقمر آيتان من آيات الله لا ينكسفان لموت أحد ولا لحياته، فإذا رأيتموهما فافزعوا إلى الصلاة»</text>
  <text x="390" y="363" font-size="10.2" fill="#1e40af" text-anchor="middle">إخلاص التوجه لله تعالى وتصحيح العقيدة من الأوهام والخرافات الفلكية</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#1e3a8a" text-anchor="start">النظام التعليمي التفاعلي • التربية الإسلامية</text>
</svg>`
  },
  {
    id: 'diag_is_fasting_fiqh',
    lessonId: 6044,
    chapterId: 604,
    title: 'مخطط فريضة الصوم: أركانه ومبطلاته والأعذار المبيحة للفطر',
    category: 'فقه العبادات',
    formula: 'الصوم = النية + الإمساك عن المفطرات من طلوع الفجر الصادق حتى غروب الشمس',
    summary: 'الصوم ركن عظيم من أركان الإسلام يربي النفس على التقوى والصبر والشعور بالفقراء، ويقوم على النية والإمساك عن المفطرات من الفجر إلى الغروب مع رخص شرعية للمرضى والمسافرين.',
    keyPoints: [
      'أركان الصوم: النية (القصد القلبي) + الإمساك عن المفطرات من طلوع الفجر الصادق إلى غروب الشمس.',
      'أبرز مبطلات الصوم: الأكل والشرب عمداً، تعمد القيء، الكذب على الله ورسوله، وإيصال الغبار الغليظ عمداً.',
      'من أكل أو شرب ناسياً: صيامه صحيح ويتم صومه.',
      'الأعذار المبيحة للإفطار: المرض الشديد، السفر الشرعي، الشيخوخة والعجز، والحمل والرضاعة عند الخوف.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdfa"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0d9488"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">فقه الصوم: الأركان والتوقيت الشرعي ومبطلات الصيام والأعذار المبيحة</text>

  <!-- Time Bar -->
  <rect x="28" y="66" width="724" height="62" rx="10" fill="#ffffff" stroke="#5eead4" stroke-width="1.6"/>
  <text x="640" y="92" font-size="12" font-weight="bold" fill="#0369a1" text-anchor="middle">🌅 طلوع الفجر الصادق</text>
  <text x="640" y="112" font-size="10" fill="#475569" text-anchor="middle">(بدء الإمساك والنية)</text>
  <line x1="200" y1="98" x2="545" y2="98" stroke="#0d9488" stroke-width="5"/>
  <rect x="292" y="82" width="160" height="32" rx="8" fill="#0d9488"/>
  <text x="372" y="102" font-size="11.5" font-weight="bold" fill="#ffffff" text-anchor="middle">زمن الإمساك والصيام</text>
  <text x="115" y="92" font-size="12" font-weight="bold" fill="#b45309" text-anchor="middle">🌇 غروب الشمس</text>
  <text x="115" y="112" font-size="10" fill="#475569" text-anchor="middle">(حلول وقت الإفطار)</text>

  <g transform="translate(28, 144)">
    <!-- Pillars & Benefits -->
    <rect x="492" y="0" width="232" height="248" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="1.6"/>
    <rect x="492" y="0" width="232" height="32" rx="10" fill="#16a34a"/>
    <text x="608" y="21" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">1. الأركان وفوائد الصوم</text>
    <text x="712" y="56" font-size="10.8" font-weight="bold" fill="#14532d" text-anchor="end">• الركنان:</text>
    <text x="712" y="76" font-size="10.2" fill="#334155" text-anchor="end">1. النية الخالصة لله تعالى</text>
    <text x="712" y="96" font-size="10.2" fill="#334155" text-anchor="end">2. الإمساك عن المفطرات</text>
    <line x1="506" y1="112" x2="710" y2="112" stroke="#dcfce7"/>
    <text x="712" y="134" font-size="10.8" font-weight="bold" fill="#14532d" text-anchor="end">• مقاصد الصوم وثمراته:</text>
    <text x="712" y="156" font-size="10.2" fill="#334155" text-anchor="end">• تحقيق التقوى ومراقبة الله</text>
    <text x="712" y="176" font-size="10.2" fill="#334155" text-anchor="end">• تهذيب النفس وتعويدها الصبر</text>
    <text x="712" y="196" font-size="10.2" fill="#334155" text-anchor="end">• التكافل والشعور بالفقراء</text>
    <text x="712" y="216" font-size="10.2" fill="#15803d" font-weight="bold" text-anchor="end">• الفوائد الصحية والبدنية</text>

    <!-- Invalidators -->
    <rect x="246" y="0" width="232" height="248" rx="10" fill="#ffffff" stroke="#dc2626" stroke-width="1.6"/>
    <rect x="246" y="0" width="232" height="32" rx="10" fill="#dc2626"/>
    <text x="362" y="21" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">2. مبطلات الصيام (المفطرات)</text>
    <text x="466" y="56" font-size="10.5" fill="#7f1d1d" font-weight="bold" text-anchor="end">✗ الأكل والشرب عمداً</text>
    <text x="466" y="80" font-size="10.5" fill="#334155" text-anchor="end">✗ تعمد القيء (الاستفراغ عمداً)</text>
    <text x="466" y="104" font-size="10.5" fill="#334155" text-anchor="end">✗ إيصال الغبار الغليظ أو الدخان</text>
    <text x="466" y="128" font-size="10.5" fill="#334155" text-anchor="end">✗ الكذب على الله ورسوله</text>
    <text x="466" y="152" font-size="10.5" fill="#334155" text-anchor="end">✗ رمس تمام الرأس في الماء</text>
    <rect x="260" y="174" width="204" height="58" rx="8" fill="#f0fdf4" stroke="#86efac"/>
    <text x="362" y="198" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="middle">تنبيه فقهي مهم:</text>
    <text x="362" y="218" font-size="10" fill="#166534" text-anchor="middle">من أكل أو شرب ناسياً فلا يبطل صومه</text>

    <!-- Excuses -->
    <rect x="0" y="0" width="232" height="248" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>
    <rect x="0" y="0" width="232" height="32" rx="10" fill="#0284c7"/>
    <text x="116" y="21" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">3. الأعذار المبيحة للإفطار</text>
    <text x="220" y="58" font-size="10.5" fill="#0369a1" font-weight="bold" text-anchor="end">• المريض: الذي يشق عليه الصوم</text>
    <text x="220" y="82" font-size="10.5" fill="#334155" text-anchor="end">• المسافر: سفراً شرعياً تقصر به الصلاة</text>
    <text x="220" y="106" font-size="10.5" fill="#334155" text-anchor="end">• الشيخ الكبير والعاجز: يفدي بإطعام</text>
    <text x="220" y="130" font-size="10.5" fill="#334155" text-anchor="end">• الحامل والمرضع: عند الخوف</text>
    <rect x="14" y="160" width="204" height="72" rx="8" fill="#eff6ff" stroke="#bae6fd"/>
    <text x="116" y="186" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="middle">من آداب الصوم:</text>
    <text x="116" y="206" font-size="10" fill="#334155" text-anchor="middle">تأخير السحور • تعجيل الإفطار</text>
    <text x="116" y="222" font-size="10" fill="#334155" text-anchor="middle">حفظ اللسان وتلاوة القرآن</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0d9488" text-anchor="start">النظام التعليمي التفاعلي • التربية الإسلامية</text>
</svg>`
  },
  {
    id: 'diag_is_sujood_seven_bones',
    lessonId: 6054,
    chapterId: 605,
    title: 'مخطط فقه السجود لله تعالى والأعضاء السبعة المسجود عليها',
    category: 'فقه العبادات',
    formula: 'الأعضاء السبعة: الجبهة + الكفان (2) + الركبتان (2) + إبهاما القدمين (2)  =  7 أعضاء',
    summary: 'السجود لله وحده قمة الخشوع والتواضع؛ «أقرب ما يكون العبد من ربه وهو ساجد». ويُؤمر المصلي بتمكين سبعة أعضاء من الأرض أثناء السجود: الجبهة، وراحتي الكفين، والركبتين، وأطراف إبهامي القدمين.',
    keyPoints: [
      'العضو 1: الجبهة (ومعها الأنف استحباباً أو إلحاقاً) على طاهر من الأرض أو ما يُسجد عليه.',
      'العضوان 2 و 3: بطنا الكفين مبسوطين.',
      'العضوان 4 و 5: الركبتان.',
      'العضوان 6 و 7: إبهاما القدمين (أطراف القدمين)؛ مع الحرص على أن يكون السجود لله وحده.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdfa"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0f766e"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">فقه السجود لله تعالى: الأعضاء السبعة المسجود عليها وأنواع السجود</text>

  <!-- 7 Organs Visual Diagram -->
  <rect x="28" y="68" width="420" height="324" rx="12" fill="#ffffff" stroke="#5eead4" stroke-width="1.6"/>
  <text x="238" y="96" font-size="13" font-weight="bold" fill="#0f766e" text-anchor="middle">الأعضاء السبعة المسجود عليها على الأرض (7 مواضع)</text>

  <!-- Ground Line -->
  <line x1="56" y1="310" x2="420" y2="310" stroke="#0d9488" stroke-width="3"/>
  <text x="238" y="330" font-size="10.5" font-weight="bold" fill="#0f766e" text-anchor="middle">مستوى الأرض / السجادة الطاهرة</text>

  <!-- 4 Touching Groups along Ground Line -->
  <circle cx="96" cy="306" r="14" fill="#ccfbf1" stroke="#0d9488" stroke-width="2"/>
  <text x="96" y="310" font-size="11" font-weight="bold" fill="#115e59" text-anchor="middle">1</text>
  <text x="96" y="274" font-size="11.5" font-weight="bold" fill="#0f766e" text-anchor="middle">الجبهة</text>
  <text x="96" y="258" font-size="9.5" fill="#475569" text-anchor="middle">(1 عضو)</text>

  <rect x="148" y="292" width="66" height="24" rx="12" fill="#dbeafe" stroke="#0284c7" stroke-width="2"/>
  <text x="181" y="308" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">2 • 3</text>
  <text x="181" y="274" font-size="11.5" font-weight="bold" fill="#0369a1" text-anchor="middle">الكفان</text>
  <text x="181" y="258" font-size="9.5" fill="#475569" text-anchor="middle">(2 يمين+يسار)</text>

  <rect x="236" y="292" width="66" height="24" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
  <text x="269" y="308" font-size="11" font-weight="bold" fill="#15803d" text-anchor="middle">4 • 5</text>
  <text x="269" y="274" font-size="11.5" font-weight="bold" fill="#15803d" text-anchor="middle">الركبتان</text>
  <text x="269" y="258" font-size="9.5" fill="#475569" text-anchor="middle">(2 يمين+يسار)</text>

  <rect x="322" y="292" width="76" height="24" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
  <text x="360" y="308" font-size="11" font-weight="bold" fill="#78350f" text-anchor="middle">6 • 7</text>
  <text x="360" y="274" font-size="11.5" font-weight="bold" fill="#b45309" text-anchor="middle">إبهاما القدمين</text>
  <text x="360" y="258" font-size="9.5" fill="#475569" text-anchor="middle">(2 يمين+يسار)</text>

  <!-- Hadith Box -->
  <rect x="46" y="114" width="384" height="106" rx="10" fill="#f0fdfa" stroke="#99f6e4"/>
  <text x="238" y="138" font-size="11.5" font-weight="bold" fill="#115e59" text-anchor="middle">الحديث النبوي الشريف:</text>
  <text x="238" y="160" font-size="11.5" font-weight="bold" fill="#0f766e" text-anchor="middle">«أُمِرْتُ أَنْ أَسْجُدَ عَلَى سَبْعَةِ أَعْظُمٍ:</text>
  <text x="238" y="180" font-size="11" fill="#134e4a" text-anchor="middle">عَلَى الْجَبْهَةِ، وَالْيَدَيْنِ، وَالرُّكْبَتَيْنِ، وَأَطْرَافِ الْقَدَمَيْنِ»</text>
  <text x="238" y="204" font-size="10.2" font-weight="bold" fill="#15803d" text-anchor="middle">«أَقْرَبُ مَا يَكُونُ الْعَبْدُ مِنْ رَبِّهِ وَهُوَ سَاجِدٌ فَأَكْثِرُوا الدُّعَاءَ»</text>

  <text x="238" y="368" font-size="11" font-weight="bold" fill="#1e293b" text-anchor="middle">المجموع: 1 (الجبهة) + 2 (الكفان) + 2 (الركبتان) + 2 (إبهاما القدمين) = 7 أعضاء</text>

  <!-- Right Panel: Types & Wisdom -->
  <rect x="464" y="68" width="288" height="324" rx="12" fill="#ffffff" stroke="#5eead4" stroke-width="1.6"/>
  <rect x="464" y="68" width="288" height="34" rx="10" fill="#0f766e"/>
  <text x="608" y="90" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">أنواع السجود وآدابه في الإسلام</text>

  <text x="738" y="128" font-size="11" font-weight="bold" fill="#0f766e" text-anchor="end">1. سجود الصلاة الواجب:</text>
  <text x="738" y="148" font-size="10.2" fill="#334155" text-anchor="end">سجدتان في كل ركعة مع قول «سبحان ربي الأعلى».</text>

  <text x="738" y="176" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="end">2. سجود السهو:</text>
  <text x="738" y="196" font-size="10.2" fill="#334155" text-anchor="end">سجدتان لجبر النسيان أو السهو في الصلاة.</text>

  <text x="738" y="224" font-size="11" font-weight="bold" fill="#15803d" text-anchor="end">3. سجود التلاوة:</text>
  <text x="738" y="244" font-size="10.2" fill="#334155" text-anchor="end">عند قراءة أو سماع آيات السجدة في القرآن الكريم.</text>

  <text x="738" y="272" font-size="11" font-weight="bold" fill="#b45309" text-anchor="end">4. سجود الشكر:</text>
  <text x="738" y="292" font-size="10.2" fill="#334155" text-anchor="end">شكرٌ لله عند تجدد نعمة أو اندفاع نقمة ومصيبة.</text>

  <rect x="480" y="314" width="256" height="60" rx="8" fill="#fef2f2" stroke="#fca5a5"/>
  <text x="608" y="338" font-size="11" font-weight="bold" fill="#b91c1c" text-anchor="middle">التوحيد الخالص</text>
  <text x="608" y="358" font-size="10" fill="#7f1d1d" text-anchor="middle">السجود عبادة خالصة لا تجوز إلا لله وحده لا شريك له</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0f766e" text-anchor="start">النظام التعليمي التفاعلي • التربية الإسلامية</text>
</svg>`
  },
  {
    id: 'diag_is_hadith_ethics_map',
    lessonId: 6023,
    lessonIds: [6023, 6033, 6043, 6053],
    chapterId: 602,
    title: 'منظومة الأحاديث النبوية الشريفة: الأمر بالمعروف وحرمة المسلم والأخلاق ومنع الضرر',
    category: 'الحديث الشريف والتهذيب',
    formula: 'الأمر بالمعروف (باليد ➔ اللسان ➔ القلب) • حرمة الدم والمال والعرض • حسن الخلق • لا ضرر ولا ضرار',
    summary: 'خريطة جامعة للأحاديث النبوية المقررة في الوحدات 2 و3 و4 و5: مراتب تغيير المنكر، وصيانة دماء المسلمين وأموالهم وأعراضهم، ومنزلة حسن الخلق في القرب من النبي ﷺ، ومسؤولية حماية المجتمع في حديث السفينة.',
    keyPoints: [
      'مراتب الأمر بالمعروف والنهي عن المنكر: باليد (لذي السلطة)، ثم باللسان (النصيحة)، ثم بالقلب.',
      'حرمة المسلم: كل المسلم على المسلم حرام: دمه وماله وعرضه.',
      'الأخلاق: «إن من أحبكم إليَّ وأقربكم مني مجلساً يوم القيامة أحاسنكم أخلاقاً».',
      'منع الضرر (مثل السفينة): الفساد والضرر يغرقان المجتمع كله إذا لم يُؤخذ على يد المفسدين.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdfa"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#115e59"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">منظومة الأحاديث النبوية الشريفة في بناء الفرد والمجتمع المسلم</text>

  <g transform="translate(26, 68)">
    <rect x="372" y="0" width="356" height="154" rx="10" fill="#ffffff" stroke="#0d9488" stroke-width="1.6"/>
    <rect x="372" y="0" width="356" height="30" rx="10" fill="#0d9488"/>
    <text x="550" y="20" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">1. الأمر بالمعروف والنهي عن المنكر (الوحدة 2)</text>
    <text x="714" y="54" font-size="10.5" font-weight="bold" fill="#0f766e" text-anchor="end">«من رأى منكم منكراً فليغيره بيده، فإن لم يستطع</text>
    <text x="714" y="72" font-size="10.5" font-weight="bold" fill="#0f766e" text-anchor="end">فبلسانه، فإن لم يستطع فبقلبه وذلك أضعف الإيمان»</text>
    <text x="714" y="100" font-size="10.2" fill="#334155" text-anchor="end">• باليد: لولي الأمر والقانون   • باللسان: بالحكمة والموعظة</text>
    <text x="714" y="120" font-size="10.2" fill="#334155" text-anchor="end">• بالقلب: كراهة المنكر وبغضه دون مجاملة</text>
    <text x="714" y="140" font-size="10" font-weight="bold" fill="#0d9488" text-anchor="end">✓ يحمي المجتمع من التفكك والفساد</text>

    <rect x="0" y="0" width="356" height="154" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>
    <rect x="0" y="0" width="356" height="30" rx="10" fill="#0284c7"/>
    <text x="178" y="20" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">2. حرمة المسلم وحقوقه (الوحدة 3)</text>
    <text x="342" y="54" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="end">«كُلُّ الْمُسْلِمِ عَلَى الْمُسْلِمِ حَرَامٌ: دَمُهُ وَمَالُهُ وَعِرْضُهُ»</text>
    <text x="342" y="82" font-size="10.2" fill="#334155" text-anchor="end">• حرمة الدم: صيانة النفس البشرية وتحريم القتل والإيذاء</text>
    <text x="342" y="104" font-size="10.2" fill="#334155" text-anchor="end">• حرمة المال: تحريم السرقة والغصب والغش والربا</text>
    <text x="342" y="126" font-size="10.2" fill="#334155" text-anchor="end">• حرمة العرض: تحريم الغيبة والنميمة والقذف والتنمر</text>
    <text x="342" y="144" font-size="10" font-weight="bold" fill="#0284c7" text-anchor="end">✓ أسس السلم الأهلي وحقوق الإنسان</text>

    <rect x="372" y="168" width="356" height="154" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="1.6"/>
    <rect x="372" y="168" width="356" height="30" rx="10" fill="#16a34a"/>
    <text x="550" y="188" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">3. في الأخلاق النبوية (الوحدة 4)</text>
    <text x="714" y="222" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="end">«إن من أحبكم إليَّ وأقربكم مني مجلساً يوم القيامة</text>
    <text x="714" y="240" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="end">أحاسنكم أخلاقاً...»</text>
    <text x="714" y="268" font-size="10.2" fill="#334155" text-anchor="end">• صفات المحبوبين: الموطؤون أكنافاً، يألفون ويُؤلفون</text>
    <text x="714" y="288" font-size="10.2" fill="#b91c1c" text-anchor="end">• صفات المبغضين: الثرثارون، المتشدقون، المتفيهقون</text>
    <text x="714" y="308" font-size="10" font-weight="bold" fill="#16a34a" text-anchor="end">✓ حسن الخلق أثقل شيء في ميزان المؤمن</text>

    <rect x="0" y="168" width="356" height="154" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="1.6"/>
    <rect x="0" y="168" width="356" height="30" rx="10" fill="#b45309"/>
    <text x="178" y="188" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">4. منع الضرر ومثل السفينة (الوحدة 5)</text>
    <text x="342" y="222" font-size="10.5" font-weight="bold" fill="#78350f" text-anchor="end">مثل القائم على حدود الله والواقع فيها كمثل قوم استهموا</text>
    <text x="342" y="240" font-size="10.5" font-weight="bold" fill="#78350f" text-anchor="end">على سفينة... «لو أنا خرقنا في نصيبنا خرقاً»</text>
    <text x="342" y="268" font-size="10.2" fill="#334155" text-anchor="end">• لو تركوهم وما أرادوا هلكوا جميعاً (غرق السفينة)</text>
    <text x="342" y="288" font-size="10.2" fill="#15803d" text-anchor="end">• وإن أخذوا على أيديهم نجوا ونجوا جميعاً</text>
    <text x="342" y="308" font-size="10" font-weight="bold" fill="#b45309" text-anchor="end">✓ قاعدة فقهية: «لا ضرر ولا ضرار»</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#115e59" text-anchor="start">النظام التعليمي التفاعلي • التربية الإسلامية</text>
</svg>`
  },
  {
    id: 'diag_is_seerah_companions',
    lessonId: 6015,
    lessonIds: [6015, 6025, 6035, 6045, 6055],
    chapterId: 601,
    title: 'خريطة السيرة النبوية وتراجم أمهات المؤمنين والصحابة الكرام',
    category: 'السيرة النبوية والتراجم',
    formula: 'فتح مكة (8 هـ) • أخلاق النبي ﷺ • أمهات المؤمنين • عمر بن الخطاب • عثمان بن عفان • جعفر الطيار • أسماء • جليبيب',
    summary: 'لوحة تجمع أبرز محطات السيرة النبوية (فتح مكة، الوفاة الشريفة، الشمائل المحمدية) وتراجم قدوات الإسلام المقررة: أمهات المؤمنين، وعمر الفاروق، وعثمان ذي النورين، وجعفر الطيار، وأسماء ذات النطاقين، وجليبيب الأنصاري.',
    keyPoints: [
      'أمهات المؤمنين (خديجة وعائشة وغيرهما): قدوة في العلم والدعوة والنصرة وحفظ السنة.',
      'عمر بن الخطاب (رض): الفاروق؛ العدل والشورى وإنشاء الدواوين والتقويم الهجري.',
      'عثمان بن عفان (رض) وجعفر بن أبي طالب (ع): البذل والحياء وجمع المصحف، وهجرة الحبشة والشهادة بمؤتة.',
      'أسماء بنت أبي بكر (ذات النطاقين) وجليبيب الأنصاري: البطولة في الهجرة وتفاني المؤمنين.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdfa"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#0f766e"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">السيرة النبوية والشخصيات الإسلامية الخالدة في كتاب التربية الإسلامية</text>

  <!-- Top Center Banner: Prophet Seerah & Morals -->
  <rect x="28" y="64" width="724" height="62" rx="10" fill="#ffffff" stroke="#0d9488" stroke-width="1.8"/>
  <text x="390" y="88" font-size="13" font-weight="bold" fill="#115e59" text-anchor="middle">🕊️ السيرة والأخلاق المحمدية: «وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ»</text>
  <text x="390" y="110" font-size="10.8" fill="#334155" text-anchor="middle">فتح مكة (8 هـ) والعفو العام • حجة الوداع ووفاته ﷺ (11 هـ) • الرحمة، التواضع، الحلم، العدل، والوفاء</text>

  <!-- 6 Companions Cards (2x3) -->
  <g transform="translate(28, 140)">
    <rect x="492" y="0" width="232" height="118" rx="9" fill="#ffffff" stroke="#16a34a" stroke-width="1.5"/>
    <text x="608" y="24" font-size="12" font-weight="bold" fill="#14532d" text-anchor="middle">1. أمهات المؤمنين (ع / رض)</text>
    <text x="712" y="48" font-size="10" fill="#334155" text-anchor="end">• خديجة الكبرى (ع): أول من آمنت</text>
    <text x="712" y="68" font-size="10" fill="#334155" text-anchor="end">• عائشة وأم سلمة: العلم والرواية</text>
    <text x="712" y="88" font-size="10" fill="#15803d" text-anchor="end">• تكريم القرآن لهن بالعلم والطهر</text>

    <rect x="246" y="0" width="232" height="118" rx="9" fill="#ffffff" stroke="#0284c7" stroke-width="1.5"/>
    <text x="362" y="24" font-size="12" font-weight="bold" fill="#0369a1" text-anchor="middle">2. عمر بن الخطاب (رض) - الفاروق</text>
    <text x="466" y="48" font-size="10" fill="#334155" text-anchor="end">• فرّق الله به بين الحق والباطل</text>
    <text x="466" y="68" font-size="10" fill="#334155" text-anchor="end">• أنشأ الدواوين والتقويم الهجري</text>
    <text x="466" y="88" font-size="10" fill="#0284c7" text-anchor="end">• نموذج العدل والمساءلة والرعية</text>

    <rect x="0" y="0" width="232" height="118" rx="9" fill="#ffffff" stroke="#b45309" stroke-width="1.5"/>
    <text x="116" y="24" font-size="12" font-weight="bold" fill="#78350f" text-anchor="middle">3. عثمان بن عفان (رض) - ذو النورين</text>
    <text x="220" y="48" font-size="10" fill="#334155" text-anchor="end">• جهّز جيش العسرة واشترى بئر رومة</text>
    <text x="220" y="68" font-size="10" fill="#334155" text-anchor="end">• جمع القرآن الكريم بمصحف موحد</text>
    <text x="220" y="88" font-size="10" fill="#b45309" text-anchor="end">• الحياء الشديد والكرم والإيثار</text>

    <rect x="492" y="132" width="232" height="118" rx="9" fill="#ffffff" stroke="#7c3aed" stroke-width="1.5"/>
    <text x="608" y="156" font-size="12" font-weight="bold" fill="#5b21b6" text-anchor="middle">4. جعفر الطيار (ع) - ذو الجناحين</text>
    <text x="712" y="180" font-size="10" fill="#334155" text-anchor="end">• خطيب المسلمين أمام النجاشي بالحبشة</text>
    <text x="712" y="200" font-size="10" fill="#334155" text-anchor="end">• حامل الراية بمؤتة واستشهد مقبلاً</text>
    <text x="712" y="220" font-size="10" fill="#7c3aed" text-anchor="end">• «أبدله الله بيديه جناحين في الجنة»</text>

    <rect x="246" y="132" width="232" height="118" rx="9" fill="#ffffff" stroke="#0d9488" stroke-width="1.5"/>
    <text x="362" y="156" font-size="12" font-weight="bold" fill="#0f766e" text-anchor="middle">5. أسماء بنت أبي بكر (رض)</text>
    <text x="466" y="180" font-size="10" fill="#334155" text-anchor="end">• لُقّبت بذات النطاقين في الهجرة</text>
    <text x="466" y="200" font-size="10" fill="#334155" text-anchor="end">• أوصلت الطعام والماء لغار ثور</text>
    <text x="466" y="220" font-size="10" fill="#0d9488" text-anchor="end">• شجاعة وثبات في نصرة الرسالة</text>

    <rect x="0" y="132" width="232" height="118" rx="9" fill="#ffffff" stroke="#dc2626" stroke-width="1.5"/>
    <text x="116" y="156" font-size="12" font-weight="bold" fill="#991b1b" text-anchor="middle">6. جليبيب الأنصاري (رض)</text>
    <text x="220" y="180" font-size="10" fill="#334155" text-anchor="end">• صحابي فقير رفعه الإيمان لا النسب</text>
    <text x="220" y="200" font-size="10" fill="#334155" text-anchor="end">• استشهد مقاتلاً بعد أن قتل سبعة</text>
    <text x="220" y="220" font-size="10" fill="#b91c1c" text-anchor="end">• قال ﷺ: «هذا مني وأنا منه»</text>
  </g>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#0f766e" text-anchor="start">النظام التعليمي التفاعلي • التربية الإسلامية</text>
</svg>`
  },
  {
    id: 'diag_is_tahdheeb_values',
    lessonId: 6036,
    lessonIds: [6016, 6026, 6036, 6046, 6052, 6056],
    chapterId: 603,
    title: 'منظومة التهذيب والأخلاق: الإيثار والاعتدال وصلة الرحم وعبرة أصحاب البستان',
    category: 'الحديث الشريف والتهذيب',
    formula: 'الإيثار (تقديم الغير) • الاعتدال (ترك الإسراف والتبذير) • صلة الرحم (بركة العمر والرزق)',
    summary: 'منظومة قيم التهذيب والأخلاق في منهج التربية الإسلامية: الإيثار كأسمى درجات الكرم، والنهي عن الإسراف والتبذير مع استحضار قصة أصحاب البستان، ووجوب صلة الرحم وآداب التواصل والتقنية.',
    keyPoints: [
      'الإيثار: تقديم حاجة الآخرين على حاجة النفس رغم الخصاصة؛ كفعل الأنصار مع المهاجرين.',
      'الإسراف (مجاوزة الحد في الحلال) والتبذير (إنفاق المال في غير حقه أو في الحرام) يبددان النعم.',
      'قصة أصحاب البستان (سورة القلم): الحرمان من النعمة بسبب البخل ومنع حق المساكين.',
      'صلة الرحم: الإحسان إلى الأقارب وبرهم، وهي سبب لبركة الرزق وطول الأثر في العمر.'
    ],
    svg: `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 440" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="780" height="440" rx="12" fill="#f0fdf4"/>
  <rect x="18" y="14" width="744" height="38" rx="8" fill="#15803d"/>
  <text x="390" y="38" font-size="15.5" font-weight="bold" fill="#ffffff" text-anchor="middle">التهذيب والأخلاق الإسلامية: الإيثار • الاعتدال بالإنفاق • صلة الرحم</text>

  <g transform="translate(26, 68)">
    <!-- 1. Altruism -->
    <rect x="494" y="0" width="234" height="242" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="1.8"/>
    <rect x="494" y="0" width="234" height="34" rx="10" fill="#16a34a"/>
    <text x="611" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">1. خلق الإيثار (الوحدة 3)</text>
    <text x="714" y="58" font-size="10.8" font-weight="bold" fill="#14532d" text-anchor="end">• تعريفه: تقديم الغير على النفس</text>
    <text x="714" y="78" font-size="10.2" fill="#334155" text-anchor="end">   مع الحاجة والخصاصة.</text>
    <text x="714" y="104" font-size="10.2" fill="#15803d" font-weight="bold" text-anchor="end">• الآية الكريمة:</text>
    <text x="714" y="122" font-size="10" fill="#334155" text-anchor="end">«وَيُؤْثِرُونَ عَلَىٰ أَنفُسِهِمْ وَلَوْ كَانَ بِهِمْ خَصَاصَةٌ»</text>
    <text x="714" y="150" font-size="10.2" fill="#334155" text-anchor="end">• مثاله: إيثار الأنصار للمهاجرين</text>
    <text x="714" y="170" font-size="10.2" fill="#334155" text-anchor="end">  وإيثار علي وفاطمة (ع) بالمسكين</text>
    <text x="714" y="190" font-size="10.2" fill="#334155" text-anchor="end">  واليتيم والأسير.</text>
    <text x="714" y="220" font-size="10" font-weight="bold" fill="#16a34a" text-anchor="end">✓ ضد الأنانية والأثرة</text>

    <!-- 2. Moderation vs Extravagance -->
    <rect x="247" y="0" width="234" height="242" rx="10" fill="#ffffff" stroke="#d97706" stroke-width="1.8"/>
    <rect x="247" y="0" width="234" height="34" rx="10" fill="#d97706"/>
    <text x="364" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">2. النهي عن الإسراف والتبذير</text>
    <text x="467" y="58" font-size="10.5" font-weight="bold" fill="#92400e" text-anchor="end">• الإسراف: مجاوزة الحد بالإنفاق</text>
    <text x="467" y="76" font-size="10" fill="#334155" text-anchor="end">  في المباحات (الطعام والماء واللباس)</text>
    <text x="467" y="102" font-size="10.5" font-weight="bold" fill="#b91c1c" text-anchor="end">• التبذير: إنفاق المال في غير حقه</text>
    <text x="467" y="120" font-size="10" fill="#334155" text-anchor="end">  «إِنَّ الْمُبَذِّرِينَ كَانُوا إِخْوَانَ الشَّيَاطِينِ»</text>
    <text x="467" y="148" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="end">• الاعتدال (القوام):</text>
    <text x="467" y="168" font-size="10" fill="#334155" text-anchor="end">  الوسطية بين البخل والتبذير</text>
    <text x="467" y="196" font-size="10" font-weight="bold" fill="#78350f" text-anchor="end">• عبرة أصحاب البستان (الوحدة 5):</text>
    <text x="467" y="216" font-size="10" fill="#334155" text-anchor="end">  منع حق الفقراء يمحق بركة المال</text>

    <!-- 3. Silat al-Rahim -->
    <rect x="0" y="0" width="234" height="242" rx="10" fill="#ffffff" stroke="#0d9488" stroke-width="1.8"/>
    <rect x="0" y="0" width="234" height="34" rx="10" fill="#0d9488"/>
    <text x="117" y="22" font-size="12.5" font-weight="bold" fill="#ffffff" text-anchor="middle">3. صلة الرحم (الوحدة 5)</text>
    <text x="220" y="58" font-size="10.5" font-weight="bold" fill="#0f766e" text-anchor="end">• الرحم: الأقارب من جهة الأب والأم</text>
    <text x="220" y="82" font-size="10.2" fill="#334155" text-anchor="end">• صور الصلة: الزيارة، السؤال،</text>
    <text x="220" y="100" font-size="10.2" fill="#334155" text-anchor="end">  الهدية، المساعدة المالية، والدعاء</text>
    <text x="220" y="128" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="end">• ثمراتها في الحديث الشريف:</text>
    <text x="220" y="148" font-size="10" fill="#334155" text-anchor="end">  «من أحب أن يُبسط له في رزقه</text>
    <text x="220" y="166" font-size="10" fill="#334155" text-anchor="end">  ويُنسأ له في أثره فليصل رحمه»</text>
    <text x="220" y="196" font-size="10.2" font-weight="bold" fill="#b91c1c" text-anchor="end">✗ التحذير من قطيعة الرحم</text>
    <text x="220" y="218" font-size="10" fill="#334155" text-anchor="end">• وتصل الرحم ولو مع من قطعك</text>
  </g>

  <rect x="26" y="324" width="728" height="66" rx="10" fill="#ffffff" stroke="#86efac" stroke-width="1.5"/>
  <text x="390" y="350" font-size="12" font-weight="bold" fill="#14532d" text-anchor="middle">آداب عامة وآداب استخدام التكنولوجيا الحديثة (الوحدتان 1 و 2)</text>
  <text x="390" y="372" font-size="10.5" fill="#334155" text-anchor="middle">الاستئذان وغض البصر • حفظ اللسان • استثمار الإنترنت والهواتف في العلم والنافع وتجنب الشائعات والتشهير</text>

  <text x="756" y="422" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="24" y="422" font-size="10.5" font-weight="bold" fill="#15803d" text-anchor="start">النظام التعليمي التفاعلي • التربية الإسلامية</text>
</svg>`
  }
];

window.getIslamicDiagram = function(lessonId) {
  if (!window.ISLAMIC_DIAGRAMS) return null;
  const lid = Number(lessonId);
  return window.ISLAMIC_DIAGRAMS.find(function(d) {
    return d.lessonId === lid || (Array.isArray(d.lessonIds) && d.lessonIds.includes(lid));
  }) || null;
};

window.getIslamicDiagramsForLesson = function(lessonId) {
  if (!window.ISLAMIC_DIAGRAMS) return [];
  const lid = Number(lessonId);
  return window.ISLAMIC_DIAGRAMS.filter(function(d) {
    return d.lessonId === lid || (Array.isArray(d.lessonIds) && d.lessonIds.includes(lid));
  });
};
