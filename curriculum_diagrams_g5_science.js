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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 500" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="500" rx="12" fill="#f0fdf4"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#047857"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أجزاء الزهرة الأربعة</text>
  <g transform="translate(0 34)"><path d="M240 330V430" stroke="#15803d" stroke-width="13" stroke-linecap="round" fill="none"/>
<g data-part="corolla"><path d="M0 0C-78 -58 -66 -168 0 -205C66 -168 78 -58 0 0Z" transform="translate(240 322) rotate(-72)" fill="#f472b6" stroke="#be185d" stroke-width="2.5"/><path d="M0 0C-78 -58 -66 -168 0 -205C66 -168 78 -58 0 0Z" transform="translate(240 322) rotate(72)" fill="#f472b6" stroke="#be185d" stroke-width="2.5"/><path d="M0 0C-78 -58 -66 -168 0 -205C66 -168 78 -58 0 0Z" transform="translate(240 322) rotate(0)" fill="#f9a8d4" stroke="#be185d" stroke-width="2.5"/><path d="M0 0C-78 -58 -66 -168 0 -205C66 -168 78 -58 0 0Z" transform="translate(240 322) rotate(-36)" fill="#ec4899" stroke="#be185d" stroke-width="2.5"/><path d="M0 0C-78 -58 -66 -168 0 -205C66 -168 78 -58 0 0Z" transform="translate(240 322) rotate(36)" fill="#ec4899" stroke="#be185d" stroke-width="2.5"/></g>
<g data-part="calyx"><path d="M0 0C-26 -30 -22 -84 0 -118C22 -84 26 -30 0 0Z" transform="translate(240 330) rotate(-108)" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/><path d="M0 0C-26 -30 -22 -84 0 -118C22 -84 26 -30 0 0Z" transform="translate(240 330) rotate(108)" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/><path d="M0 0C-26 -30 -22 -84 0 -118C22 -84 26 -30 0 0Z" transform="translate(240 330) rotate(-150)" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/><path d="M0 0C-26 -30 -22 -84 0 -118C22 -84 26 -30 0 0Z" transform="translate(240 330) rotate(150)" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/><ellipse cx="240" cy="332" rx="30" ry="16" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/></g>
<g data-part="stamen"><path d="M226 316Q180 251 158 186" fill="none" stroke="#ca8a04" stroke-width="5" stroke-linecap="round"/><ellipse cx="158" cy="180" rx="13" ry="9" fill="#facc15" stroke="#a16207" stroke-width="2.5"/><path d="M232 316Q201 237 194 158" fill="none" stroke="#ca8a04" stroke-width="5" stroke-linecap="round"/><ellipse cx="194" cy="152" rx="13" ry="9" fill="#facc15" stroke="#a16207" stroke-width="2.5"/><path d="M248 316Q279 237 286 158" fill="none" stroke="#ca8a04" stroke-width="5" stroke-linecap="round"/><ellipse cx="286" cy="152" rx="13" ry="9" fill="#facc15" stroke="#a16207" stroke-width="2.5"/><path d="M254 316Q300 251 322 186" fill="none" stroke="#ca8a04" stroke-width="5" stroke-linecap="round"/><ellipse cx="322" cy="180" rx="13" ry="9" fill="#facc15" stroke="#a16207" stroke-width="2.5"/></g>
<g data-part="pistil"><path d="M233 262V142H247V262Z" fill="#a3e635" stroke="#4d7c0f" stroke-width="2.5"/><ellipse cx="240" cy="138" rx="17" ry="9" fill="#84cc16" stroke="#4d7c0f" stroke-width="2.5"/><path d="M240 248C214 258 206 288 214 308C222 326 258 326 266 308C274 288 266 258 240 248Z" fill="#bef264" stroke="#4d7c0f" stroke-width="2.5"/><circle cx="231" cy="284" r="7" fill="#fefce8" stroke="#4d7c0f" stroke-width="2"/><circle cx="249" cy="284" r="7" fill="#fefce8" stroke="#4d7c0f" stroke-width="2"/><circle cx="240" cy="301" r="7" fill="#fefce8" stroke="#4d7c0f" stroke-width="2"/></g></g>
  <path d="M360 126L330 196" stroke="#be185d" stroke-width="2.5"/><circle cx="330" cy="196" r="4.5" fill="#be185d"/>
  <rect x="329" y="70" width="142" height="56" rx="10" fill="#ffffff" stroke="#be185d" stroke-width="2.5"/>
  <text x="400" y="93" font-size="20" font-weight="700" fill="#be185d" text-anchor="middle">التويج</text>
  <text x="400" y="115" font-size="14.5" font-weight="600" fill="#1e293b" text-anchor="middle">يجذب الحشرات</text>
  <path d="M100 126L152 208" stroke="#a16207" stroke-width="2.5"/><circle cx="152" cy="208" r="4.5" fill="#a16207"/>
  <rect x="9" y="70" width="142" height="56" rx="10" fill="#ffffff" stroke="#a16207" stroke-width="2.5"/>
  <text x="80" y="93" font-size="20" font-weight="700" fill="#a16207" text-anchor="middle">الطلع</text>
  <text x="80" y="115" font-size="14.5" font-weight="600" fill="#1e293b" text-anchor="middle">يكوّن حبوب اللقاح</text>
  <path d="M352 398L262 336" stroke="#4d7c0f" stroke-width="2.5"/><circle cx="262" cy="336" r="4.5" fill="#4d7c0f"/>
  <rect x="331" y="398" width="142" height="56" rx="10" fill="#ffffff" stroke="#4d7c0f" stroke-width="2.5"/>
  <text x="402" y="421" font-size="20" font-weight="700" fill="#4d7c0f" text-anchor="middle">المتاع</text>
  <text x="402" y="443" font-size="14.5" font-weight="600" fill="#1e293b" text-anchor="middle">فيه المبيض</text>
  <path d="M110 398L152 398" stroke="#15803d" stroke-width="2.5"/><circle cx="152" cy="398" r="4.5" fill="#15803d"/>
  <rect x="9" y="398" width="142" height="56" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <text x="80" y="421" font-size="20" font-weight="700" fill="#15803d" text-anchor="middle">الكأس</text>
  <text x="80" y="443" font-size="14.5" font-weight="600" fill="#1e293b" text-anchor="middle">يحمي الزهرة</text>
  <text x="240" y="491" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 330" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="330" rx="12" fill="#fffbeb"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#b45309"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">كم فلقة في البذرة؟</text>
  <rect x="246" y="64" width="222" height="238" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="2.5"/>
  <rect x="12" y="64" width="222" height="238" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <path d="M357 84C392 96 398 164 357 196C316 164 322 96 357 84Z" fill="#fcd34d" stroke="#92400e" stroke-width="3"/><path d="M357 100V184" stroke="#92400e" stroke-width="2.5" stroke-dasharray="3 5"/>
  <path d="M116 86C66 80 48 128 66 166C80 196 112 198 114 172C100 150 100 118 116 86Z" fill="#bbf7d0" stroke="#15803d" stroke-width="3"/><path d="M130 86C180 80 198 128 180 166C166 196 134 198 132 172C146 150 146 118 130 86Z" fill="#bbf7d0" stroke="#15803d" stroke-width="3"/><path d="M88 180Q98 158 112 172" fill="none" stroke="#15803d" stroke-width="3"/>
  <text x="357" y="226" font-size="20" font-weight="700" fill="#92400e" text-anchor="middle">ذوات الفلقة الواحدة</text>
  <text x="357" y="253" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">كتلة واحدة</text>
  <text x="357" y="282" font-size="18" font-weight="700" fill="#92400e" text-anchor="middle">القمح، الذرة، الشعير</text>
  <text x="123" y="226" font-size="20" font-weight="700" fill="#15803d" text-anchor="middle">ذوات الفلقتين</text>
  <text x="123" y="253" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">كتلتان متقابلتان</text>
  <text x="123" y="282" font-size="18" font-weight="700" fill="#15803d" text-anchor="middle">الباقلاء، الحمص</text>
  <text x="240" y="321" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="300" rx="12" fill="#f0fdf4"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#15803d"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">كيف تتكاثر النباتات اللازهرية؟</text>
  <rect x="327" y="64" width="144" height="208" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <rect x="168" y="64" width="144" height="208" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <rect x="9" y="64" width="144" height="208" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <path d="M399 188V88" stroke="#15803d" stroke-width="5" stroke-linecap="round"/><ellipse cx="372" cy="166" rx="25" ry="9" fill="#4ade80" stroke="#15803d" stroke-width="2"/><ellipse cx="426" cy="166" rx="25" ry="9" fill="#4ade80" stroke="#15803d" stroke-width="2"/><circle cx="372" cy="166" r="4.5" fill="#b45309"/><circle cx="426" cy="166" r="4.5" fill="#b45309"/><ellipse cx="375" cy="146" rx="22" ry="9" fill="#4ade80" stroke="#15803d" stroke-width="2"/><ellipse cx="423" cy="146" rx="22" ry="9" fill="#4ade80" stroke="#15803d" stroke-width="2"/><circle cx="375" cy="146" r="4.5" fill="#b45309"/><circle cx="423" cy="146" r="4.5" fill="#b45309"/><ellipse cx="378" cy="126" rx="19" ry="9" fill="#4ade80" stroke="#15803d" stroke-width="2"/><ellipse cx="420" cy="126" rx="19" ry="9" fill="#4ade80" stroke="#15803d" stroke-width="2"/><circle cx="378" cy="126" r="4.5" fill="#b45309"/><circle cx="420" cy="126" r="4.5" fill="#b45309"/><ellipse cx="381" cy="106" rx="16" ry="9" fill="#4ade80" stroke="#15803d" stroke-width="2"/><ellipse cx="417" cy="106" rx="16" ry="9" fill="#4ade80" stroke="#15803d" stroke-width="2"/><circle cx="381" cy="106" r="4.5" fill="#b45309"/><circle cx="417" cy="106" r="4.5" fill="#b45309"/>
  <path d="M240 190V160" stroke="#92400e" stroke-width="5"/><path d="M208 140A32 32 0 0 0 272 140L258 128L240 142L222 128Z" fill="#d97706" stroke="#92400e" stroke-width="3"/><circle cx="206" cy="112" r="5" fill="#b45309"/><circle cx="222" cy="96" r="5" fill="#b45309"/><circle cx="240" cy="108" r="5" fill="#b45309"/><circle cx="256" cy="90" r="5" fill="#b45309"/><circle cx="276" cy="108" r="5" fill="#b45309"/><circle cx="290" cy="128" r="5" fill="#b45309"/><circle cx="190" cy="130" r="5" fill="#b45309"/>
  <path d="M26 186H136" stroke="#92400e" stroke-width="8" stroke-linecap="round"/><path d="M81 182C78 150 80 130 81 116M81 160Q56 156 48 134Q76 134 81 154M81 146Q106 142 116 118Q88 118 81 138M81 126Q70 110 81 92Q92 110 81 126" fill="#4ade80" stroke="#15803d" stroke-width="3"/>
  <text x="399" y="218" font-size="19" font-weight="700" fill="#15803d" text-anchor="middle">١. كيس الأبواغ</text>
  <text x="399" y="246" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">أسفل ورقة السرخس</text>
  <text x="240" y="218" font-size="19" font-weight="700" fill="#b45309" text-anchor="middle">٢. ينفتح الكيس</text>
  <text x="240" y="246" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">فتنتشر الأبواغ</text>
  <text x="81" y="218" font-size="19" font-weight="700" fill="#15803d" text-anchor="middle">٣. نبات جديد</text>
  <text x="81" y="246" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">في مكان رطب ظليل</text>
  <path d="M331 140H311M319 131L309 140L319 149" fill="none" stroke="#b45309" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M172 140H152M160 131L150 140L160 149" fill="none" stroke="#b45309" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="240" y="291" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 530" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="530" rx="12" fill="#f0f9ff"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#0369a1"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">الحيوانات الفقرية: خمس مجموعات</text>
  <rect x="10" y="60" width="460" height="30" rx="8" fill="#ffedd5"/>
  <text x="240" y="81" font-size="17" font-weight="700" fill="#9a3412" text-anchor="middle">متغيرة درجة الحرارة</text>
  <rect x="327" y="98" width="143" height="162" rx="10" fill="#ffffff" stroke="#0369a1" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p37_fish.webp" x="332" y="103" width="133" height="92" preserveAspectRatio="xMidYMid meet" aria-label="هيكل سمكة"/>
  <text x="398.5" y="220" font-size="21" font-weight="700" fill="#0369a1" text-anchor="middle">الأسماك</text>
  <text x="398.5" y="245" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">قشور وخياشيم</text>
  <rect x="168" y="98" width="144" height="162" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p39_frog.webp" x="173" y="103" width="134" height="92" preserveAspectRatio="xMidYMid slice" aria-label="ضفدع"/>
  <text x="240" y="220" font-size="21" font-weight="700" fill="#15803d" text-anchor="middle">البرمائيات</text>
  <text x="240" y="245" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">ماء ثم يابسة</text>
  <rect x="10" y="98" width="143" height="162" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p39_lizard.webp" x="15" y="103" width="133" height="92" preserveAspectRatio="xMidYMid slice" aria-label="سحلية"/>
  <text x="81.5" y="220" font-size="21" font-weight="700" fill="#b45309" text-anchor="middle">الزواحف</text>
  <text x="81.5" y="245" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">جلد بحراشف</text>
  <rect x="10" y="272" width="460" height="30" rx="8" fill="#dcfce7"/>
  <text x="240" y="293" font-size="17" font-weight="700" fill="#166534" text-anchor="middle">ثابتة درجة الحرارة</text>
  <rect x="247" y="310" width="223" height="190" rx="10" fill="#ffffff" stroke="#6d28d9" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p39_duck.webp" x="252" y="315" width="213" height="120" preserveAspectRatio="xMidYMid slice" aria-label="بطة بيضاء"/>
  <text x="358.5" y="460" font-size="21" font-weight="700" fill="#6d28d9" text-anchor="middle">الطيور</text>
  <text x="358.5" y="485" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">ريش وجناحان ومنقار</text>
  <rect x="10" y="310" width="223" height="190" rx="10" fill="#ffffff" stroke="#be123c" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p40_dog.webp" x="15" y="315" width="213" height="120" preserveAspectRatio="xMidYMid slice" aria-label="كلبة ترضع صغارها"/>
  <text x="121.5" y="460" font-size="21" font-weight="700" fill="#be123c" text-anchor="middle">الثدييات</text>
  <text x="121.5" y="485" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">ترضع صغارها الحليب</text>
  <text x="240" y="521" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 268" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="268" rx="12" fill="#faf5ff"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#6d28d9"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">حيوانات بلا عمود فقري</text>
  <rect x="327" y="64" width="143" height="174" rx="10" fill="#ffffff" stroke="#0e7490" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p45_sponge.webp" x="332" y="69" width="133" height="104" preserveAspectRatio="xMidYMid slice" aria-label="إسفنج"/>
  <text x="398.5" y="198" font-size="21" font-weight="700" fill="#0e7490" text-anchor="middle">المساميات</text>
  <text x="398.5" y="223" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">جسمها مليء بالثقوب</text>
  <rect x="168" y="64" width="144" height="174" rx="10" fill="#ffffff" stroke="#be185d" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p45_worm.webp" x="173" y="69" width="134" height="104" preserveAspectRatio="xMidYMid slice" aria-label="دودة الأرض"/>
  <text x="240" y="198" font-size="21" font-weight="700" fill="#be185d" text-anchor="middle">الديدان</text>
  <text x="240" y="223" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">رخوة بلا أرجل</text>
  <rect x="10" y="64" width="143" height="174" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p21_bee.webp" x="15" y="69" width="133" height="104" preserveAspectRatio="xMidYMid slice" aria-label="نحلة على زهرة"/>
  <text x="81.5" y="198" font-size="21" font-weight="700" fill="#b45309" text-anchor="middle">المفصليات</text>
  <text x="81.5" y="223" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">أرجلها مفصلية</text>
  <text x="240" y="259" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 520" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="520" rx="12" fill="#f8fafc"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#0f172a"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">التصنيف والتنوع</text>
  <rect x="247" y="60" width="223" height="34" rx="8" fill="#15803d"/>
  <text x="358" y="84" font-size="19" font-weight="700" fill="#ffffff" text-anchor="middle">النباتات</text>
  <rect x="10" y="60" width="223" height="34" rx="8" fill="#0369a1"/>
  <text x="121" y="84" font-size="19" font-weight="700" fill="#ffffff" text-anchor="middle">الحيوانات</text>
  <rect x="247" y="102" width="223" height="190" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p18_blossom.webp" x="252" y="107" width="213" height="120" preserveAspectRatio="xMidYMid slice" aria-label="أزهار بيضاء"/>
  <text x="358.5" y="252" font-size="21" font-weight="700" fill="#15803d" text-anchor="middle">زهرية</text>
  <text x="358.5" y="277" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">تتكاثر بالبذور</text>
  <rect x="247" y="302" width="223" height="190" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p28_ferns.webp" x="252" y="307" width="213" height="120" preserveAspectRatio="xMidYMid slice" aria-label="سرخسيات"/>
  <text x="358.5" y="452" font-size="21" font-weight="700" fill="#15803d" text-anchor="middle">لازهرية</text>
  <text x="358.5" y="477" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">تتكاثر بالأبواغ</text>
  <rect x="10" y="102" width="223" height="190" rx="10" fill="#ffffff" stroke="#0369a1" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p36_horse.webp" x="15" y="107" width="213" height="120" preserveAspectRatio="xMidYMid slice" aria-label="حصان يظهر عموده الفقري"/>
  <text x="121.5" y="252" font-size="21" font-weight="700" fill="#0369a1" text-anchor="middle">فقرية</text>
  <text x="121.5" y="277" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">لها عمود فقري</text>
  <rect x="10" y="302" width="223" height="190" rx="10" fill="#ffffff" stroke="#0369a1" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p21_bee.webp" x="15" y="307" width="213" height="120" preserveAspectRatio="xMidYMid slice" aria-label="نحلة على زهرة"/>
  <text x="121.5" y="452" font-size="21" font-weight="700" fill="#0369a1" text-anchor="middle">لافقرية</text>
  <text x="121.5" y="477" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">بلا عمود فقري</text>
  <text x="240" y="511" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="360" rx="12" fill="#fef2f2"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#b91c1c"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">ماذا في الدم؟</text>
  <rect x="330" y="64" width="138" height="268" rx="10" fill="#ffffff" stroke="#b91c1c" stroke-width="2.5"/>
  <path d="M366 80H432V278A33 33 0 0 1 366 278Z" fill="#fde68a" stroke="#475569" stroke-width="3"/>
  <path d="M367.5 202H430.5V278A31.5 31.5 0 0 1 367.5 278Z" fill="#dc2626"/>
  <text x="399" y="140" font-size="17" font-weight="700" fill="#713f12" text-anchor="middle">بلازما</text>  <text x="399" y="164" font-size="18" font-weight="700" fill="#713f12" text-anchor="middle">55%</text>  <text x="399" y="250" font-size="17" font-weight="700" fill="#ffffff" text-anchor="middle">خلايا</text>
  <rect x="12" y="64" width="306" height="84" rx="10" fill="#ffffff" stroke="#b91c1c" stroke-width="2.5"/>  <text x="118" y="102" font-size="21" font-weight="700" fill="#b91c1c" text-anchor="middle">الخلايا الحمراء</text>  <text x="118" y="130" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">تنقل الغازات</text>
  <rect x="12" y="156" width="306" height="84" rx="10" fill="#ffffff" stroke="#475569" stroke-width="2.5"/>  <text x="118" y="194" font-size="21" font-weight="700" fill="#475569" text-anchor="middle">الخلايا البيضاء</text>  <text x="118" y="222" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">تدافع عن الجسم</text>
  <rect x="12" y="248" width="306" height="84" rx="10" fill="#ffffff" stroke="#a16207" stroke-width="2.5"/>  <text x="118" y="286" font-size="21" font-weight="700" fill="#a16207" text-anchor="middle">الصفيحات</text>  <text x="118" y="314" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">توقف النزف عند الجرح</text>
  <g stroke="#7f1d1d" stroke-width="2.5"><ellipse cx="252" cy="96" rx="25" ry="17" fill="#ef4444"/><ellipse cx="252" cy="96" rx="11" ry="6" fill="#b91c1c" stroke="none"/><ellipse cx="282" cy="122" rx="25" ry="17" fill="#ef4444"/><ellipse cx="282" cy="122" rx="11" ry="6" fill="#b91c1c" stroke="none"/></g>
  <path d="M267 166c10-4 14 4 20 6s14 2 14 12-4 10-2 18-4 14-14 14-10 6-20 4-8-8-16-12-8-12-4-20-2-14 6-18 8 0 16-4Z" fill="#e2e8f0" stroke="#475569" stroke-width="2.5"/><path d="M258 190q10-12 20 0t14 4q-4 14-18 10t-16-14Z" fill="#7c3aed"/>
  <g fill="#fbbf24" stroke="#a16207" stroke-width="2.5"><path d="M246 282l8-7 9 3 3 9-6 8-10-1-5-5Z"/><path d="M276 270l9-5 8 6-1 10-9 3-8-6Z"/><path d="M272 304l8-6 10 3 1 9-8 6-10-3Z"/></g>
  <text x="240" y="351" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 440" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="440" rx="12" fill="#f0f9ff"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#0369a1"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">شهيق ثم زفير</text>
  <rect x="246" y="62" width="224" height="292" rx="10" fill="#ffffff" stroke="#0369a1" stroke-width="2.5"/>
  <rect x="10" y="62" width="224" height="292" rx="10" fill="#ffffff" stroke="#be123c" stroke-width="2.5"/>
  <text x="358" y="92" font-size="22" font-weight="700" fill="#0369a1" text-anchor="middle">الشهيق</text>  <text x="122" y="92" font-size="22" font-weight="700" fill="#be123c" text-anchor="middle">الزفير</text>
  <path d="M296 152Q266 170 266 230V330H450V230Q450 170 420 152" fill="#fff7ed" stroke="#c2410c" stroke-width="2.5"/>
  <path d="M358 118V186M358 184L332 206M358 184L384 206" stroke="#0369a1" stroke-width="9" stroke-linecap="round" fill="none"/>
  <g transform="translate(344 190) scale(1.12)"><path d="M-6 -8C-46 -14 -62 40 -58 88C-56 98 -20 92 -8 80Z" fill="#fda4af" stroke="#be123c" stroke-width="2.5"/></g>
  <g transform="translate(372 190) scale(1.12)"><path d="M6 -8C46 -14 62 40 58 88C56 98 20 92 8 80Z" fill="#fda4af" stroke="#be123c" stroke-width="2.5"/></g>
  <path d="M268 316Q358 316 448 316" fill="none" stroke="#7c3aed" stroke-width="8" stroke-linecap="round"/>
  <path d="M60 152Q30 170 30 230V330H214V230Q214 170 184 152" fill="#fff7ed" stroke="#c2410c" stroke-width="2.5"/>
  <path d="M122 118V186M122 184L96 206M122 184L148 206" stroke="#0369a1" stroke-width="9" stroke-linecap="round" fill="none"/>
  <g transform="translate(108 190) scale(0.86)"><path d="M-6 -8C-46 -14 -62 40 -58 88C-56 98 -20 92 -8 80Z" fill="#fda4af" stroke="#be123c" stroke-width="2.5"/></g>
  <g transform="translate(136 190) scale(0.86)"><path d="M6 -8C46 -14 62 40 58 88C56 98 20 92 8 80Z" fill="#fda4af" stroke="#be123c" stroke-width="2.5"/></g>
  <path d="M32 294Q122 256 212 294" fill="none" stroke="#7c3aed" stroke-width="8" stroke-linecap="round"/>
  <path d="M398 108V146" fill="none" stroke="#0369a1" stroke-width="5" stroke-linecap="round"/><path d="M0 0L-15 -9V9Z" transform="translate(398 160) rotate(90)" fill="#0369a1"/>  <path d="M162 160V124" fill="none" stroke="#be123c" stroke-width="5" stroke-linecap="round"/><path d="M0 0L-15 -9V9Z" transform="translate(162 108) rotate(-90)" fill="#be123c"/>
  <text x="358" y="348" font-size="16" font-weight="700" fill="#6d28d9" text-anchor="middle">الحجاب الحاجز ينزل</text>  <text x="122" y="348" font-size="16" font-weight="700" fill="#6d28d9" text-anchor="middle">الحجاب الحاجز يرتفع</text>
  <rect x="246" y="364" width="224" height="50" rx="9" fill="#e0f2fe"/>  <text x="358" y="396" font-size="18" font-weight="700" fill="#075985" text-anchor="middle">يدخل الأوكسجين</text>
  <rect x="10" y="364" width="224" height="50" rx="9" fill="#ffe4e6"/>  <text x="122" y="387" font-size="17" font-weight="700" fill="#9f1239" text-anchor="middle">يخرج ثنائي</text>  <text x="122" y="407" font-size="17" font-weight="700" fill="#9f1239" text-anchor="middle">أوكسيد الكاربون</text>
  <text x="240" y="431" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 586" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="586" rx="12" fill="#fff7ed"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#c2410c"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">رحلة اللقمة</text>
  <rect x="10" y="62" width="460" height="498" rx="10" fill="#ffffff" stroke="#c2410c" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p73_digestive.webp" x="108" y="68" width="264" height="458" preserveAspectRatio="xMidYMid meet" aria-label="رسم أعضاء الجهاز الهضمي داخل الجسم"/>
  <path d="M112 164L198 158" stroke="#b91c1c" stroke-width="2.5"/><circle cx="198" cy="158" r="4.5" fill="#b91c1c"/>  <path d="M366 250L246 250" stroke="#9d174d" stroke-width="2.5"/><circle cx="246" cy="250" r="4.5" fill="#9d174d"/>  <path d="M112 330L196 322" stroke="#7f1d1d" stroke-width="2.5"/><circle cx="196" cy="322" r="4.5" fill="#7f1d1d"/>  <path d="M366 338L284 334" stroke="#b45309" stroke-width="2.5"/><circle cx="284" cy="334" r="4.5" fill="#b45309"/>  <path d="M140 446L232 446" stroke="#c2410c" stroke-width="2.5"/><circle cx="232" cy="446" r="4.5" fill="#c2410c"/>  <path d="M340 446L293 446" stroke="#92400e" stroke-width="2.5"/><circle cx="293" cy="446" r="4.5" fill="#92400e"/>
  <rect x="16" y="142" width="100" height="48" rx="9" fill="#ffffff" stroke="#b91c1c" stroke-width="2.5"/>  <text x="66" y="164" font-size="18" font-weight="700" fill="#b91c1c" text-anchor="middle">1. الفم</text>  <text x="66" y="183" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">يقطع ويرطّب</text>
  <rect x="352" y="228" width="112" height="48" rx="9" fill="#ffffff" stroke="#9d174d" stroke-width="2.5"/>  <text x="408" y="250" font-size="18" font-weight="700" fill="#9d174d" text-anchor="middle">2. المريء</text>  <text x="408" y="269" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">ينقل الطعام</text>
  <rect x="356" y="316" width="108" height="48" rx="9" fill="#ffffff" stroke="#b45309" stroke-width="2.5"/>  <text x="410" y="338" font-size="18" font-weight="700" fill="#b45309" text-anchor="middle">3. المعدة</text>  <text x="410" y="357" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">تمزج الطعام</text>
  <rect x="16" y="424" width="128" height="48" rx="9" fill="#ffffff" stroke="#c2410c" stroke-width="2.5"/>  <text x="80" y="446" font-size="16" font-weight="700" fill="#c2410c" text-anchor="middle">4. الأمعاء الدقيقة</text>  <text x="80" y="465" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">تمتص الغذاء</text>
  <rect x="338" y="424" width="128" height="48" rx="9" fill="#ffffff" stroke="#92400e" stroke-width="2.5"/>  <text x="402" y="446" font-size="16" font-weight="700" fill="#92400e" text-anchor="middle">5. الأمعاء الغليظة</text>  <text x="402" y="465" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">تمتص الماء</text>
  <rect x="16" y="308" width="100" height="48" rx="9" fill="#ffffff" stroke="#7f1d1d" stroke-width="2.5"/>  <text x="66" y="330" font-size="18" font-weight="700" fill="#7f1d1d" text-anchor="middle">الكبد</text>  <text x="66" y="349" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">يفرز الصفراء</text>
  <rect x="96" y="528" width="288" height="26" rx="7" fill="#ffedd5"/>  <text x="240" y="547" font-size="16" font-weight="700" fill="#7c2d12" text-anchor="middle">البنكرياس يقع خلف المعدة</text>
  <text x="240" y="577" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 470" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="470" rx="12" fill="#fefce8"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#a16207"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">كيف يخرج البول؟</text>
  <rect x="10" y="62" width="460" height="380" rx="10" fill="#ffffff" stroke="#a16207" stroke-width="2.5"/>
  <path d="M176 172C196 210 214 250 222 312M304 172C284 210 266 250 258 312" fill="none" stroke="#ca8a04" stroke-width="10" stroke-linecap="round"/>
  <g transform="translate(140 150) scale(1 1)"><path d="M-10 -72C-66 -78 -74 72 -10 72C22 72 20 30 4 12C-6 2 -6 -4 4 -14C20 -32 22 -70 -10 -72Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="3"/></g>
  <g transform="translate(340 150) scale(-1 1)"><path d="M-10 -72C-66 -78 -74 72 -10 72C22 72 20 30 4 12C-6 2 -6 -4 4 -14C20 -32 22 -70 -10 -72Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="3"/><path d="M-14 -58C-54 -62 -60 58 -14 58C6 56 6 30 -6 14C-14 4 -14 -4 -6 -16C6 -32 6 -56 -14 -58Z" fill="#fecaca"/><g fill="#dc2626"><path d="M-44 -26L-14 -8L-34 -44Z"/><path d="M-50 2L-16 4L-48 -16Z"/><path d="M-44 34L-14 14L-50 16Z"/><path d="M-26 52L-10 24L-42 42Z"/></g></g>
  <path d="M240 296C196 296 184 330 196 358C206 382 274 382 284 358C296 330 284 296 240 296Z" fill="#fde68a" stroke="#a16207" stroke-width="3.5"/><path d="M203 340Q222 332 240 340T277 340C280 366 262 374 240 374S200 366 203 340Z" fill="#facc15"/>
  <path d="M240 376V416" stroke="#a16207" stroke-width="10" stroke-linecap="round"/>
  <path d="M172 112L146 112" stroke="#b91c1c" stroke-width="2.5"/><circle cx="146" cy="112" r="4.5" fill="#b91c1c"/>  <path d="M308 112L334 112" stroke="#b91c1c" stroke-width="2.5"/><circle cx="334" cy="112" r="4.5" fill="#b91c1c"/>  <rect x="172" y="82" width="136" height="48" rx="9" fill="#ffffff" stroke="#b91c1c" stroke-width="2.5"/>  <text x="240" y="104" font-size="18" font-weight="700" fill="#b91c1c" text-anchor="middle">1. الكليتان</text>  <text x="240" y="123" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">تنقيان الدم</text>
  <path d="M348 262L274 244" stroke="#a16207" stroke-width="2.5"/><circle cx="274" cy="244" r="4.5" fill="#a16207"/>  <rect x="348" y="236" width="112" height="48" rx="9" fill="#ffffff" stroke="#a16207" stroke-width="2.5"/>  <text x="404" y="258" font-size="18" font-weight="700" fill="#a16207" text-anchor="middle">2. الحالبان</text>  <text x="404" y="277" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">ينقلان البول</text>
  <path d="M348 334L274 338" stroke="#a16207" stroke-width="2.5"/><circle cx="274" cy="338" r="4.5" fill="#a16207"/>  <rect x="348" y="308" width="112" height="48" rx="9" fill="#ffffff" stroke="#a16207" stroke-width="2.5"/>  <text x="404" y="330" font-size="18" font-weight="700" fill="#a16207" text-anchor="middle">3. المثانة</text>  <text x="404" y="349" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">تخزن البول</text>
  <path d="M348 404L246 404" stroke="#a16207" stroke-width="2.5"/><circle cx="246" cy="404" r="4.5" fill="#a16207"/>  <rect x="348" y="378" width="112" height="48" rx="9" fill="#ffffff" stroke="#a16207" stroke-width="2.5"/>  <text x="404" y="400" font-size="18" font-weight="700" fill="#a16207" text-anchor="middle">4. الإحليل</text>  <text x="404" y="419" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">يطرح البول</text>
  <rect x="24" y="290" width="150" height="66" rx="10" fill="#e0f2fe"/>  <text x="99" y="317" font-size="20" font-weight="700" fill="#075985" text-anchor="middle">95% من البول</text>  <text x="99" y="343" font-size="20" font-weight="700" fill="#075985" text-anchor="middle">ماء</text>
  <path d="M424 112L387 128" stroke="#7f1d1d" stroke-width="2.5"/><circle cx="387" cy="128" r="4.5" fill="#7f1d1d"/>  <path d="M424 186L366 166" stroke="#dc2626" stroke-width="2.5"/><circle cx="366" cy="166" r="4.5" fill="#dc2626"/>  <rect x="406" y="84" width="60" height="32" rx="9" fill="#ffffff" stroke="#7f1d1d" stroke-width="2.5"/>  <text x="436" y="106" font-size="15" font-weight="700" fill="#7f1d1d" text-anchor="middle">القشرة</text>  <rect x="410" y="174" width="56" height="32" rx="9" fill="#ffffff" stroke="#dc2626" stroke-width="2.5"/>  <text x="438" y="196" font-size="16" font-weight="700" fill="#dc2626" text-anchor="middle">اللب</text>
  <text x="240" y="461" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 418" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="418" rx="12" fill="#f8fafc"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#334155"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">كيف نميز العناصر؟</text>
  <rect x="327" y="62" width="143" height="166" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p89_copper.webp" x="332" y="67" width="133" height="96" preserveAspectRatio="xMidYMid slice" aria-label="لفافة نحاس"/>
  <text x="398.5" y="188" font-size="21" font-weight="700" fill="#b45309" text-anchor="middle">فلز</text>
  <text x="398.5" y="213" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">النحاس، الحديد</text>
  <rect x="168" y="62" width="144" height="166" rx="10" fill="#ffffff" stroke="#475569" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p90_silicon.webp" x="173" y="67" width="134" height="96" preserveAspectRatio="xMidYMid slice" aria-label="قطعة سيليكون"/>
  <text x="240" y="188" font-size="21" font-weight="700" fill="#475569" text-anchor="middle">شبه فلز</text>
  <text x="240" y="213" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">السيليكون</text>
  <rect x="10" y="62" width="143" height="166" rx="10" fill="#ffffff" stroke="#a16207" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p89_sulfur.webp" x="15" y="67" width="133" height="96" preserveAspectRatio="xMidYMid slice" aria-label="قطع كبريت"/>
  <text x="81.5" y="188" font-size="21" font-weight="700" fill="#a16207" text-anchor="middle">لافلز</text>
  <text x="81.5" y="213" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">الكبريت، الكاربون</text>
  <rect x="10" y="242" width="460" height="28" rx="7" fill="#e2e8f0"/>  <text x="240" y="262" font-size="17" font-weight="700" fill="#1e293b" text-anchor="middle">هل له بريق معدني؟</text><rect x="328" y="275" width="140" height="38" rx="8" fill="#dcfce7"/>  <text x="398" y="301" font-size="19" font-weight="700" fill="#15803d" text-anchor="middle">نعم</text><rect x="170" y="275" width="140" height="38" rx="8" fill="#fef9c3"/>  <text x="240" y="301" font-size="19" font-weight="700" fill="#a16207" text-anchor="middle">وسط</text><rect x="11" y="275" width="140" height="38" rx="8" fill="#fee2e2"/>  <text x="81" y="301" font-size="19" font-weight="700" fill="#b91c1c" text-anchor="middle">لا</text>
  <rect x="10" y="322" width="460" height="28" rx="7" fill="#e2e8f0"/>  <text x="240" y="342" font-size="17" font-weight="700" fill="#1e293b" text-anchor="middle">هل يوصل الكهرباء؟</text><rect x="328" y="355" width="140" height="38" rx="8" fill="#dcfce7"/>  <text x="398" y="381" font-size="19" font-weight="700" fill="#15803d" text-anchor="middle">جيداً</text><rect x="170" y="355" width="140" height="38" rx="8" fill="#fef9c3"/>  <text x="240" y="381" font-size="19" font-weight="700" fill="#a16207" text-anchor="middle">قليلاً</text><rect x="11" y="355" width="140" height="38" rx="8" fill="#fee2e2"/>  <text x="81" y="381" font-size="19" font-weight="700" fill="#b91c1c" text-anchor="middle">رديء</text>
  <text x="240" y="409" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 558" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="558" rx="12" fill="#f8fafc"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#0f766e"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">مركب أم مخلوط؟</text>
  <rect x="247" y="62" width="223" height="206" rx="10" fill="#ffffff" stroke="#6d28d9" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p104_salt.webp" x="252" y="67" width="213" height="136" preserveAspectRatio="xMidYMid slice" aria-label="ملح طعام"/>
  <text x="358.5" y="228" font-size="21" font-weight="700" fill="#6d28d9" text-anchor="middle">المركب</text>
  <text x="358.5" y="253" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">مادة جديدة يصعب فصلها</text>
  <rect x="10" y="62" width="223" height="206" rx="10" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p110_iron_sand.webp" x="15" y="67" width="213" height="136" preserveAspectRatio="xMidYMid slice" aria-label="مغناطيس يجذب برادة الحديد من الرمل"/>
  <text x="121.5" y="228" font-size="21" font-weight="700" fill="#0f766e" text-anchor="middle">المخلوط</text>
  <text x="121.5" y="253" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">مواد يمكن فصلها</text>
  <rect x="10" y="278" width="460" height="32" rx="8" fill="#ccfbf1"/>
  <text x="240" y="300" font-size="18" font-weight="700" fill="#115e59" text-anchor="middle">المخلوط نوعان</text>
  <rect x="247" y="318" width="223" height="216" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p112_hand.webp" x="252" y="323" width="213" height="146" preserveAspectRatio="xMidYMid meet" aria-label="سلال عنب أخضر وأسود"/>
  <text x="358.5" y="494" font-size="21" font-weight="700" fill="#b45309" text-anchor="middle">غير متجانس</text>
  <text x="358.5" y="519" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">نميز مكوناته بالعين</text>
  <rect x="10" y="318" width="223" height="216" rx="10" fill="#ffffff" stroke="#0369a1" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p108_tea.webp" x="15" y="323" width="213" height="146" preserveAspectRatio="xMidYMid meet" aria-label="قدح شاي"/>
  <text x="121.5" y="494" font-size="21" font-weight="700" fill="#0369a1" text-anchor="middle">متجانس</text>
  <text x="121.5" y="519" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">لا نميز مكوناته</text>
  <text x="240" y="549" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 322" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="322" rx="12" fill="#fff7ed"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#c2410c"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">أيها أسهل؟</text>
  <rect x="327" y="62" width="143" height="188" rx="10" fill="#ffffff" stroke="#b91c1c" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p128_static.webp" x="332" y="67" width="133" height="118" preserveAspectRatio="xMidYMid meet" aria-label="رجل يدفع برميلاً لا يتحرك"/>
  <text x="398.5" y="210" font-size="21" font-weight="700" fill="#b91c1c" text-anchor="middle">سكوني</text>
  <text x="398.5" y="235" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">البرميل لا يتحرك</text>
  <rect x="168" y="62" width="144" height="188" rx="10" fill="#ffffff" stroke="#c2410c" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p128_slide.webp" x="173" y="67" width="134" height="118" preserveAspectRatio="xMidYMid meet" aria-label="رجل يزلق برميلاً"/>
  <text x="240" y="210" font-size="21" font-weight="700" fill="#c2410c" text-anchor="middle">انزلاقي</text>
  <text x="240" y="235" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">البرميل ينزلق</text>
  <rect x="10" y="62" width="143" height="188" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p128_roll.webp" x="15" y="67" width="133" height="118" preserveAspectRatio="xMidYMid meet" aria-label="رجل يدحرج برميلاً"/>
  <text x="81.5" y="210" font-size="21" font-weight="700" fill="#15803d" text-anchor="middle">تدحرجي</text>
  <text x="81.5" y="235" font-size="15" font-weight="600" fill="#1e293b" text-anchor="middle">البرميل يتدحرج</text>
  <path d="M470 264H44V254L10 276L44 298V288H470Z" fill="#fed7aa"/>
  <text x="400" y="283" font-size="17" font-weight="700" fill="#9a3412" text-anchor="middle">احتكاك كبير</text>
  <text x="112" y="283" font-size="17" font-weight="700" fill="#9a3412" text-anchor="middle">احتكاك قليل</text>
  <text x="240" y="313" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 626" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="626" rx="12" fill="#f8fafc"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#1d4ed8"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">الدارة والمغناطيس</text>
  <rect x="247" y="62" width="223" height="296" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p145_closed.webp" x="252" y="67" width="213" height="226" preserveAspectRatio="xMidYMid meet" aria-label="دارة مغلقة ومصباح مضيء"/>
  <text x="358.5" y="318" font-size="21" font-weight="700" fill="#15803d" text-anchor="middle">دارة مغلقة</text>
  <text x="358.5" y="343" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">يضيء المصباح</text>
  <rect x="10" y="62" width="223" height="296" rx="10" fill="#ffffff" stroke="#b91c1c" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p145_open.webp" x="15" y="67" width="213" height="226" preserveAspectRatio="xMidYMid meet" aria-label="دارة مفتوحة ومصباح مطفأ"/>
  <text x="121.5" y="318" font-size="21" font-weight="700" fill="#b91c1c" text-anchor="middle">دارة مفتوحة</text>
  <text x="121.5" y="343" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">لا يضيء المصباح</text>
  <rect x="247" y="372" width="223" height="220" rx="10" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p151_attract.webp" x="252" y="377" width="213" height="150" preserveAspectRatio="xMidYMid slice" aria-label="قطبان مختلفان وبرادة الحديد بينهما"/>
  <text x="358.5" y="552" font-size="21" font-weight="700" fill="#15803d" text-anchor="middle">قطبان مختلفان</text>
  <text x="358.5" y="577" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">يتجاذبان</text>
  <rect x="10" y="372" width="223" height="220" rx="10" fill="#ffffff" stroke="#b91c1c" stroke-width="2.5"/>
  <image href="book_images/g5/science/fig/p151_repel.webp" x="15" y="377" width="213" height="150" preserveAspectRatio="xMidYMid slice" aria-label="قطبان متشابهان وبرادة الحديد تبتعد"/>
  <text x="121.5" y="552" font-size="21" font-weight="700" fill="#b91c1c" text-anchor="middle">قطبان متشابهان</text>
  <text x="121.5" y="577" font-size="17" font-weight="600" fill="#1e293b" text-anchor="middle">يتنافران</text>
  <text x="240" y="617" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 430" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="430" rx="12" fill="#f0fdf4"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#15803d"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">طاقة لا تنفد</text>
  <rect x="247" y="62" width="223" height="164" rx="10" fill="#ffffff" stroke="#a16207" stroke-width="2.5"/>  <text x="358" y="212" font-size="20" font-weight="700" fill="#a16207" text-anchor="middle">الشمس</text>
  <rect x="10" y="62" width="223" height="164" rx="10" fill="#ffffff" stroke="#0369a1" stroke-width="2.5"/>  <text x="121" y="212" font-size="20" font-weight="700" fill="#0369a1" text-anchor="middle">الرياح</text>
  <rect x="247" y="234" width="223" height="164" rx="10" fill="#ffffff" stroke="#0e7490" stroke-width="2.5"/>  <text x="358" y="384" font-size="20" font-weight="700" fill="#0e7490" text-anchor="middle">المياه</text>
  <rect x="10" y="234" width="223" height="164" rx="10" fill="#ffffff" stroke="#b91c1c" stroke-width="2.5"/>  <text x="121" y="384" font-size="20" font-weight="700" fill="#b91c1c" text-anchor="middle">حرارة باطن الأرض</text>
  <circle cx="430" cy="98" r="19" fill="#facc15" stroke="#ca8a04" stroke-width="2.5"/><path d="M25 0H34" transform="translate(430 98) rotate(0)" stroke="#ca8a04" stroke-width="4" stroke-linecap="round"/><path d="M25 0H34" transform="translate(430 98) rotate(45)" stroke="#ca8a04" stroke-width="4" stroke-linecap="round"/><path d="M25 0H34" transform="translate(430 98) rotate(90)" stroke="#ca8a04" stroke-width="4" stroke-linecap="round"/><path d="M25 0H34" transform="translate(430 98) rotate(135)" stroke="#ca8a04" stroke-width="4" stroke-linecap="round"/><path d="M25 0H34" transform="translate(430 98) rotate(180)" stroke="#ca8a04" stroke-width="4" stroke-linecap="round"/><path d="M25 0H34" transform="translate(430 98) rotate(225)" stroke="#ca8a04" stroke-width="4" stroke-linecap="round"/><path d="M25 0H34" transform="translate(430 98) rotate(270)" stroke="#ca8a04" stroke-width="4" stroke-linecap="round"/><path d="M25 0H34" transform="translate(430 98) rotate(315)" stroke="#ca8a04" stroke-width="4" stroke-linecap="round"/>
  <path d="M276 172L306 104H396L366 172Z" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="3"/><path d="M291 138H381M306 172L336 104M336 172L366 104" stroke="#bfdbfe" stroke-width="2.5"/><path d="M321 172V190M300 190H342" stroke="#475569" stroke-width="5" stroke-linecap="round"/>
  <path d="M121 190V112" stroke="#64748b" stroke-width="8" stroke-linecap="round"/><path d="M0 0C10 -14 8 -40 0 -50C-6 -40 -6 -14 0 0Z" transform="translate(121 118) rotate(18)" fill="#e2e8f0" stroke="#475569" stroke-width="2.5"/><path d="M0 0C10 -14 8 -40 0 -50C-6 -40 -6 -14 0 0Z" transform="translate(121 118) rotate(138)" fill="#e2e8f0" stroke="#475569" stroke-width="2.5"/><path d="M0 0C10 -14 8 -40 0 -50C-6 -40 -6 -14 0 0Z" transform="translate(121 118) rotate(258)" fill="#e2e8f0" stroke="#475569" stroke-width="2.5"/><circle cx="121" cy="118" r="7" fill="#475569"/><path d="M28 96H70q12-2 8-12M26 124H64M30 152H74q10 2 8 12" fill="none" stroke="#0ea5e9" stroke-width="4" stroke-linecap="round"/>
  <path d="M258 266H330V356H258Z" fill="#7dd3fc"/><path d="M326 252H350L384 356H326Z" fill="#94a3b8" stroke="#475569" stroke-width="3"/><path d="M352 300Q392 306 400 348" fill="none" stroke="#0284c7" stroke-width="12" stroke-linecap="round"/><path d="M366 356H460" stroke="#7dd3fc" stroke-width="14"/><path d="M262 276q10-7 20 0t20 0t20 0" fill="none" stroke="#0369a1" stroke-width="3"/>
  <path d="M20 316Q70 304 106 316L112 356H20ZM222 316Q172 304 136 316L130 356H222Z" fill="#a16207"/><path d="M110 356Q116 310 104 262M121 356V252M132 356Q126 310 138 262" fill="none" stroke="#38bdf8" stroke-width="8" stroke-linecap="round"/><path d="M40 346q8-10 0-20M66 348q8-10 0-20M176 348q8-10 0-20M202 346q8-10 0-20" fill="none" stroke="#fef08a" stroke-width="4" stroke-linecap="round"/>
  <text x="240" y="421" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 420" width="100%" height="100%" style="direction:rtl;display:block;width:100%;height:auto;background:#ffffff;border-radius:12px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="480" height="420" rx="12" fill="#f8fafc"/>
  <rect x="10" y="10" width="460" height="42" rx="9" fill="#92400e"/>
  <text x="240" y="38" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">رحلة الصخر</text>
  <rect x="10" y="62" width="460" height="330" rx="10" fill="#e0f2fe" stroke="#92400e" stroke-width="2.5"/>
  <path d="M468 392V120L430 96L396 132L360 118L326 196Q250 226 196 296L150 318H12V382Q12 390 20 390H460Q468 390 468 392Z" fill="#b45309"/>
  <path d="M468 120L430 96L396 132L360 118L346 150L384 160L410 146L440 160L468 148Z" fill="#d6d3d1"/>
  <path d="M430 100l-8 34 10 26-8 34M384 134l-6 30 8 26" fill="none" stroke="#451a03" stroke-width="4"/>
  <g fill="#78350f" stroke="#451a03" stroke-width="2"><path d="M352 190l12-6 8 9-8 9-12-3Z"/><path d="M376 204l10-5 8 8-7 8-11-3Z"/><path d="M336 210l10-4 6 8-7 7-9-4Z"/><path d="M402 196l9-5 8 8-7 8-10-4Z"/></g>
  <path d="M340 236Q250 254 206 318Q190 330 150 332" fill="none" stroke="#38bdf8" stroke-width="22" stroke-linecap="round"/>
  <g fill="#78350f"><circle cx="300" cy="248" r="6"/><circle cx="262" cy="268" r="5"/><circle cx="236" cy="288" r="5"/><circle cx="212" cy="314" r="4.5"/></g>
  <path d="M12 318H168Q176 330 160 338H12Z" fill="#38bdf8"/><path d="M12 338H160L172 352H12Z" fill="#fcd34d"/><path d="M12 352H172L182 370H12Z" fill="#f59e0b"/><path d="M12 370H182L190 390H20Q12 390 12 382Z" fill="#b45309"/><path d="M12 352H172M12 370H182" stroke="#78350f" stroke-width="2"/>
  <rect x="204" y="74" width="128" height="48" rx="9" fill="#ffffff" stroke="#92400e" stroke-width="2.5"/>  <text x="268" y="96" font-size="18" font-weight="700" fill="#92400e" text-anchor="middle">1. التجوية</text>  <text x="268" y="115" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">يتفتت الصخر</text>
  <rect x="65" y="184" width="150" height="48" rx="9" fill="#ffffff" stroke="#0369a1" stroke-width="2.5"/>  <text x="140" y="206" font-size="18" font-weight="700" fill="#0369a1" text-anchor="middle">2. التعرية</text>  <text x="140" y="225" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">الماء ينقل الفتات</text>
  <rect x="15" y="262" width="130" height="48" rx="9" fill="#ffffff" stroke="#a16207" stroke-width="2.5"/>  <text x="80" y="284" font-size="18" font-weight="700" fill="#a16207" text-anchor="middle">3. الترسيب</text>  <text x="80" y="303" font-size="14" font-weight="600" fill="#1e293b" text-anchor="middle">يتجمع الفتات</text>
  <path d="M216 214Q236 222 240 250" fill="none" stroke="#0369a1" stroke-width="3.5" stroke-linecap="round"/><path d="M0 0L-15 -9V9Z" transform="translate(243 262) rotate(80)" fill="#0369a1"/>
  <text x="240" y="411" font-size="11" fill="#475569" text-anchor="middle">إعداد المهندس أسامة خليل هاشم</text>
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
