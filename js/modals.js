// =========================================================================
// المحرك الموحد لنوافذ المراجعات والحلول النموذجية (9 مواد) والرسوم التوضيحية (4 مواد)
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

const ENGLISH_REVIEW_UNITS_META = [
  { id: 190, unitNum: 1, title: 'الوحدة 1: A School Magazine (مجلة المدرسة)', subtitle: 'تمارين كتاب النشاط ومراجعة الوحدة الأولى (ص 4 - 21)', pages: '4 - 16', startPage: 4, primaryLessonId: 261 },
  { id: 191, unitNum: 2, title: 'الوحدة 2: Healthy Lifestyle (نمط الحياة الصحي)', subtitle: 'تمارين كتاب النشاط ومراجعة الوحدة الثانية (ص 22 - 39 وص 63)', pages: '17 - 27', startPage: 17, primaryLessonId: 272 },
  { id: 192, unitNum: 3, title: 'الوحدة 3: Sports and Games (الرياضة والألعاب)', subtitle: 'تمارين كتاب النشاط والمشاريع (ص 40 - 57 وص 64)', pages: '28 - 42', startPage: 28, primaryLessonId: 283 },
  { id: 193, unitNum: 4, title: 'الوحدة 4: Review 1 (المراجعة الشاملة 1)', subtitle: 'مهارات الاستماع والقراءة والكتابة ومراجعة الكورس الأول (ص 58 - 61 و 65)', pages: '43 - 46', startPage: 43, primaryLessonId: 294 },
  { id: 194, unitNum: 5, title: 'الوحدة 5: Getting & Sending Info (تلقي وإرسال المعلومات)', subtitle: 'تمارين كتاب النشاط ومراجعة الوحدة الخامسة (ص 66 - 83 وص 124)', pages: '47 - 59', startPage: 47, primaryLessonId: 2961 },
  { id: 195, unitNum: 6, title: 'الوحدة 6: Jobs and Occupations (المهن والوظائف)', subtitle: 'تمارين كتاب النشاط ومراجعة الوحدة السادسة (ص 84 - 101 وص 125)', pages: '60 - 70', startPage: 60, primaryLessonId: 2981 },
  { id: 196, unitNum: 7, title: 'الوحدة 7: The World Around Us (العالم من حولنا والبيئة)', subtitle: 'تمارين كتاب النشاط والقصص والمشاريع (ص 102 - 119 وص 126)', pages: '71 - 85', startPage: 71, primaryLessonId: 3001 },
  { id: 197, unitNum: 8, title: 'الوحدة 8: Review 2 (المراجعة الشاملة 2)', subtitle: 'مراجعة الكورس الثاني الشاملة وتمارين الكراس (ص 120 - 123 و 127)', pages: '86 - 89', startPage: 86, primaryLessonId: 3021 }
];

const PHYSICS_REVIEW_CHAPTERS_META = [
  { id: 701, unitId: 701, chapterNum: 1, title: 'الفصل 1: الحركة', subtitle: 'القياس، الحركة والسرعة، والتعجيل (3 دروس + مراجعة الفصل)', pages: '10 - 23', startPage: 21, primaryLessonId: 7014 },
  { id: 702, unitId: 702, chapterNum: 2, title: 'الفصل 2: قوانين الحركة', subtitle: 'قوانين نيوتن الثلاثة، الجاذبية، والسقوط الحر (درسان + مراجعة الفصل)', pages: '26 - 33', startPage: 32, primaryLessonId: 7023 },
  { id: 703, unitId: 703, chapterNum: 3, title: 'الفصل 3: الشغل والقدرة والطاقة', subtitle: 'حسابات الشغل، القدرة، الطاقة وتحولاتها (درسان + مراجعة الفصل)', pages: '38 - 45', startPage: 43, primaryLessonId: 7033 },
  { id: 704, unitId: 704, chapterNum: 4, title: 'الفصل 4: الآلات البسيطة', subtitle: 'العتلات بأنواعها الثلاث، البكرات، وكفاءة الآلة (درسان + مراجعة الفصل)', pages: '48 - 55', startPage: 54, primaryLessonId: 7043 },
  { id: 705, unitId: 705, chapterNum: 5, title: 'الفصل 5: الحركة الموجية والصوت', subtitle: 'الموجات، سرعة الصوت والصدى، والموجات فوق الصوتية (درسان + مراجعة الفصل)', pages: '61 - 70', startPage: 68, primaryLessonId: 7053 },
  { id: 706, unitId: 706, chapterNum: 6, title: 'الفصل 6: الضوء', subtitle: 'الانعكاس والمرايا، الانكسار والعدسات، وتفسير الرؤية (3 دروس + مراجعة الفصل)', pages: '74 - 88', startPage: 87, primaryLessonId: 7064 }
];

const ARABIC_P1_REVIEW_UNITS_META = [
  { id: 401, unitNum: 1, title: 'الوحدة 1: رعاية الله ووعده', subtitle: 'علامات الإعراب الأصلية والفرعية، سورة القصص، الخط القياسي وغير القياسي، والنص التقويمي', pages: '5 - 21', startPage: 8, primaryLessonId: 4013 },
  { id: 402, unitNum: 2, title: 'الوحدة 2: الإخاء', subtitle: 'الأسماء الخمسة، الأخوة في الإسلام حديث شريف، ووصية أب لابنه', pages: '22 - 33', startPage: 25, primaryLessonId: 4023 },
  { id: 403, unitNum: 3, title: 'الوحدة 3: الطموح وعلو الهمة', subtitle: 'الميزان الصرفي، قصيدة الشابي إرادة الحياة، ورسم الهمزة على السطر', pages: '34 - 50', startPage: 37, primaryLessonId: 4033 },
  { id: 404, unitNum: 4, title: 'الوحدة 4: المرء يخلد بعلمه وعمله', subtitle: 'الفعل اللازم والفعل المتعدي، العلم والعمل، والتطبيقات النحوية', pages: '51 - 63', startPage: 54, primaryLessonId: 4043 },
  { id: 405, unitNum: 5, title: 'الوحدة 5: نحن وعلوم العربية', subtitle: 'نائب الفاعل، لغتنا الجميلة ومكانتها، ورسم الهمزة على الواو والياء', pages: '64 - 80', startPage: 68, primaryLessonId: 4053 },
  { id: 406, unitNum: 6, title: 'الوحدة 6: أمجادنا وحضارتنا', subtitle: 'المفعول فيه ظرفا الزمان والمكان، وحضارة وادي الرافدين', pages: '81 - 92', startPage: 84, primaryLessonId: 4063 },
  { id: 407, unitNum: 7, title: 'الوحدة 7: من عجائب عالم الحيوان', subtitle: 'المفعول المطلق وأنواعه، غرائب الطيور والحيوانات، وهجرة الحيوانات', pages: '93 - 104', startPage: 97, primaryLessonId: 4073 },
  { id: 408, unitNum: 8, title: 'الوحدة 8: النهر والحياة', subtitle: 'الحال وأنواعه وصاحب الحال، القرية والنهر، وقصيدة النهر والمدينة', pages: '105 - 118', startPage: 109, primaryLessonId: 4083 },
  { id: 409, unitNum: 9, title: 'الوحدة 9: أحباب الله', subtitle: 'الاستثناء بـ إلا وأركانه، يوم الطفل العالمي، وقصة بائعة الكبريت', pages: '119 - 132', startPage: 122, primaryLessonId: 4093 }
];

const ARABIC_P2_REVIEW_UNITS_META = [
  { id: 501, unitNum: 1, title: 'الوحدة 1: فداءٌ لِوَطَنِي', subtitle: 'النداء وأنواع المنادى، تميم البرغوثي، الهمزة المتوسطة على السطر، وحارث السوداني', pages: '3 - 17', startPage: 7, primaryLessonId: 5013 },
  { id: 502, unitNum: 2, title: 'الوحدة 2: هَلْ جَزَاءُ الإِحْسَانِ إِلَّا الإِحْسَانُ', subtitle: 'الاستفهام وأدواته، حكاية الطائي والنعمان، وقصة شيما والأسد', pages: '18 - 33', startPage: 22, primaryLessonId: 5023 },
  { id: 503, unitNum: 3, title: 'الوحدة 3: نِسَاءٌ فِي القِمَّةِ', subtitle: 'بناء الفعل المضارع، نازك الملائكة، الألف اللينة، وابنة السهروردي', pages: '34 - 48', startPage: 37, primaryLessonId: 5033 },
  { id: 504, unitNum: 4, title: 'الوحدة 4: الرَّبِيعُ', subtitle: 'المثنى والملحق به، قصيدة أبي تمام، ودنيا الرافعي في جمال الطبيعة', pages: '49 - 60', startPage: 53, primaryLessonId: 5043 },
  { id: 505, unitNum: 5, title: 'الوحدة 5: كُنُــــوزُ العِــــلْمِ', subtitle: 'جمع المذكر السالم، جابر بن حيان، علامات الترقيم، وبيت الحكمة', pages: '61 - 79', startPage: 65, primaryLessonId: 5053 },
  { id: 506, unitNum: 6, title: 'الوحدة 6: إِرَادَةُ الحَيَاةِ', subtitle: 'جمع المؤنث السالم والملحق به، قصيدة الشابي، وإرادة الكفاح', pages: '80 - 92', startPage: 83, primaryLessonId: 5063 },
  { id: 507, unitNum: 7, title: 'الوحدة 7: جَمَــــالُ بِلاَدِي', subtitle: 'جمع التكسير (أوزان القلة والكثرة وصيغ منتهى الجموع)، الجواهري، وشارع الأميرات', pages: '93 - 105', startPage: 97, primaryLessonId: 5073 },
  { id: 508, unitNum: 8, title: 'الوحدة 8: نُورٌ مِنَ السَّمَاءِ', subtitle: 'الأسماء: المقصور والمنقوص والممدود، فاروق جويدة، والرحمة النبوية', pages: '106 - 120', startPage: 110, primaryLessonId: 5083 },
  { id: 509, unitNum: 9, title: 'الوحدة 9: الغَرْسُ الطَّيِّبُ', subtitle: 'الممنوع من الصرف وأحكامه، الغرس والعطاء، والصخور الكبيرة في الحياة', pages: '121 - 132', startPage: 124, primaryLessonId: 5093 }
];

const ISLAMIC_REVIEW_UNITS_META = [
  { id: 600, unitNum: 'أحكام التلاوة', title: 'أحكام التلاوة: المد العارض للسكون', subtitle: 'تعريف المد العارض وشروطه ومقداره وتطبيقاته مع مد اللين وعلامات الوقف', pages: '4 - 6', startPage: 4, primaryLessonId: 6001 },
  { id: 601, unitNum: 1, title: 'الوحدة 1: سورة النبأ، المعجزة، علامات المنافق، الصلاة، فتح مكة، وآداب عامة', subtitle: 'القرآن والعقيدة والحديث والعبادات والسيرة والتهذيب', pages: '7 - 29', startPage: 7, primaryLessonId: 6011 },
  { id: 602, unitNum: 2, title: 'الوحدة 2: سورة القيامة، معجزات الرسول، الأمر بالمعروف، صلاة الجماعة والليل، أخلاق الرسول، وآداب شخصية', subtitle: 'أهوال الساعة، دلائل النبوة، صلاة الجماعة، الشمائل المحمدية، وآداب التكنولوجيا', pages: '30 - 52', startPage: 30, primaryLessonId: 6021 },
  { id: 603, unitNum: 3, title: 'الوحدة 3: سورة المزمل، معجزات موسى، حرمة المسلم، صلاة الآيات، أمهات المؤمنين وعمر بن الخطاب، والإيثار', subtitle: 'ترتيل القرآن، فلق البحر، صلاة الكسوف والخسوف، أمهات المؤمنين، والفاروق', pages: '53 - 77', startPage: 53, primaryLessonId: 6031 },
  { id: 604, unitNum: 4, title: 'الوحدة 4: سورة الجمعة، معجزات عيسى، في الأخلاق، الصوم، عثمان بن عفان وجعفر الطيار، والإسراف والتبذير', subtitle: 'صلاة الجمعة، معجزات عيسى، فريضة الصيام، ذو النورين وجعفر الطيار، ومحاربة التبذير', pages: '78 - 99', startPage: 78, primaryLessonId: 6041 },
  { id: 605, unitNum: 5, title: 'الوحدة 5: سورة الصف، أصحاب البستان، في منع الضرر، السجود لله، أسماء بنت أبي بكر وجليبيب، وصلة الرحم', subtitle: 'التجارة الرابحة، قصة البستان، مثل السفينة، فقه السجود، ذات النطاقين وجليبيب، وبر الأرحام', pages: '100 - 118', startPage: 100, primaryLessonId: 6051 }
];

const CHEMISTRY_CHAPTER_LESSON_MAP = { 1: 10013, 2: 10023, 3: 10034, 4: 10043, 5: 10053, 6: 10065 };

const hasPageLabel = (pages) => /^\s*(ص|[A-Za-z])/.test(String(pages || ''));

const REVIEW_MODAL_CONFIGS = {
  math: {
    key: 'math',
    currId: 8,
    icon: '📐',
    title: 'مركز الحلول النموذجية لتمارين ومراجعات فصول الرياضيات',
    subtitle: 'منهج الرياضيات للصف الثاني المتوسط (كتاب موحد • 7 فصول • 196 صفحة أصلية • تمارين كتاب الوزارة ومراجعات واختبارات الفصول) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 801,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: true,
    usePhysicsMath: true,
    itemTypeLabel: 'الفصل',
    theme: {
      primary: '#7e22ce',
      darkText: '#581c87',
      accentText: '#6b21a8',
      lightBg: '#faf5ff',
      softBg: '#f3e8ff',
      border: '#d8b4fe',
      cardBorder: '#e9d5ff',
      solBg: '#fdf4ff',
      solText: '#701a75',
      gradient: 'linear-gradient(135deg, #7e22ce, #6b21a8)',
      shadowRgba: 'rgba(126,34,206,0.28)'
    },
    getMetaList: () => (window.MATH_REVIEW_CHAPTERS_META || []).map(m => ({
      ...m,
      itemKey: m.unitId || m.id,
      primaryLessonId: m.primaryLessonId || m.id
    })),
    getCurriculum: () => window.MATH_CURRICULUM || []
  },
  g5_science: {
    key: 'g5_science',
    currId: 501,
    icon: '🌱',
    title: 'مركز الحلول النموذجية لمراجعات الوحدة الأولى — علوم الخامس الابتدائي',
    subtitle: 'الصف الخامس الابتدائي (الوحدة الأولى: التصنيف والتنوع • فصلان • 6 دروس • وحدة تجريبية) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 50101,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: false,
    usePhysicsMath: false,
    itemTypeLabel: 'الفصل',
    theme: {
      primary: '#059669',
      darkText: '#064e3b',
      accentText: '#047857',
      lightBg: '#ecfdf5',
      softBg: '#d1fae5',
      border: '#6ee7b7',
      cardBorder: '#6ee7b7',
      solBg: '#f0fdf4',
      solText: '#064e3b',
      gradient: 'linear-gradient(135deg, #059669, #0d9488)',
      shadowRgba: 'rgba(5,150,105,0.28)'
    },
    getMetaList: () => (window.G5_SCIENCE_CHAPTER_REVIEWS || []).map(m => ({
      ...m,
      itemKey: m.unitId || m.chapterId,
      chapterNum: m.chapterNum,
      primaryLessonId: m.primaryLessonId
    })),
    getCurriculum: () => window.G5_SCIENCE_CURRICULUM || []
  },
  g5_math: {
    key: 'g5_math',
    currId: 502,
    icon: '📐',
    title: 'مركز الحلول النموذجية لمراجعات الفصول العشرة — رياضيات الخامس الابتدائي',
    subtitle: 'الصف الخامس الابتدائي (كتاب التلميذ 198 ص + كتاب التمرينات 54 ص • 10 فصول • 60 درساً) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 50201,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: false,
    usePhysicsMath: true,
    itemTypeLabel: 'الفصل',
    theme: {
      primary: '#2563eb',
      darkText: '#1e3a8a',
      accentText: '#1d4ed8',
      lightBg: '#eff6ff',
      softBg: '#dbeafe',
      border: '#93c5fd',
      cardBorder: '#93c5fd',
      solBg: '#eff6ff',
      solText: '#1e3a8a',
      gradient: 'linear-gradient(135deg, #2563eb, #0284c7)',
      shadowRgba: 'rgba(37,99,235,0.28)'
    },
    getMetaList: () => (window.G5_MATH_CHAPTER_REVIEWS || []).map(m => ({
      ...m,
      itemKey: m.unitId || m.chapterId,
      chapterNum: m.chapterNum,
      primaryLessonId: m.primaryLessonId
    })),
    getCurriculum: () => window.G5_MATH_CURRICULUM || []
  },
  g5_english: {
    key: 'g5_english',
    currId: 503,
    icon: '📘',
    title: 'مركز الحلول النموذجية لمراجعات الوحدات الثماني — إنجليزية الخامس الابتدائي',
    subtitle: 'الصف الخامس الابتدائي (English for Iraq 2024 • كتاب الطالب 132 ص + كراس النشاط 108 ص • 59 درساً) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 50301,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: false,
    usePhysicsMath: false,
    itemTypeLabel: 'الوحدة',
    theme: {
      primary: '#4f46e5',
      darkText: '#312e81',
      accentText: '#4338ca',
      lightBg: '#eef2ff',
      softBg: '#e0e7ff',
      border: '#a5b4fc',
      cardBorder: '#a5b4fc',
      solBg: '#eef2ff',
      solText: '#312e81',
      gradient: 'linear-gradient(135deg, #4f46e5, #6366f1)',
      shadowRgba: 'rgba(79,70,229,0.28)'
    },
    getMetaList: () => (window.G5_ENGLISH_CHAPTER_REVIEWS || []).map(m => ({
      ...m,
      itemKey: m.unitId || m.chapterId,
      chapterNum: m.chapterNum,
      primaryLessonId: m.primaryLessonId
    })),
    getCurriculum: () => window.G5_ENGLISH_CURRICULUM || []
  },
  g5_arabic_reading: {
    key: 'g5_arabic_reading',
    currId: 505,
    icon: '📖',
    title: 'حلول حوارات وتمرينات القراءة العربية — الخامس الابتدائي',
    subtitle: 'الطبعة السابعة عشرة 2025م • 7 أقسام • 58 درساً • 162 صفحة • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 50501,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: false,
    usePhysicsMath: false,
    itemTypeLabel: 'القسم',
    theme: {
      primary: '#be123c',
      darkText: '#881337',
      accentText: '#9f1239',
      lightBg: '#fff1f2',
      softBg: '#ffe4e6',
      border: '#fda4af',
      cardBorder: '#fda4af',
      solBg: '#fff1f2',
      solText: '#881337',
      gradient: 'linear-gradient(135deg, #be123c, #9f1239)',
      shadowRgba: 'rgba(190,18,60,0.28)'
    },
    getMetaList: () => (window.G5_ARABIC_READING_CHAPTER_REVIEWS || []).map(m => ({
      ...m,
      itemKey: m.unitId || m.chapterId,
      chapterNum: m.chapterNum,
      primaryLessonId: m.primaryLessonId
    })),
    getCurriculum: () => window.G5_ARABIC_READING_CURRICULUM || []
  },
  g5_social: {
    key: 'g5_social',
    currId: 507,
    icon: '🗺️',
    title: 'حلول أنشطة وأسئلة فصول الاجتماعيات — الخامس الابتدائي',
    subtitle: 'الطبعة الثانية عشرة 2025م • 3 وحدات • 34 درساً • 104 صفحات • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 50701,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: false,
    usePhysicsMath: false,
    itemTypeLabel: 'الفصل',
    theme: {
      primary: '#c2410c',
      darkText: '#7c2d12',
      accentText: '#9a3412',
      lightBg: '#fff7ed',
      softBg: '#ffedd5',
      border: '#fdba74',
      cardBorder: '#fdba74',
      solBg: '#fff7ed',
      solText: '#7c2d12',
      gradient: 'linear-gradient(135deg, #c2410c, #9a3412)',
      shadowRgba: 'rgba(194,65,12,0.28)'
    },
    getMetaList: () => (window.G5_SOCIAL_CHAPTER_REVIEWS || []).map(m => ({
      ...m,
      itemKey: m.unitId || m.chapterId,
      chapterNum: m.chapterNum,
      primaryLessonId: m.primaryLessonId
    })),
    getCurriculum: () => window.G5_SOCIAL_CURRICULUM || []
  },
  g5_islamic: {
    key: 'g5_islamic',
    currId: 506,
    icon: '🕌',
    title: 'حلول تمرينات التربية الإسلامية — الخامس الابتدائي',
    subtitle: 'الطبعة التاسعة 2025م • 5 وحدات • 26 درساً • 96 صفحة • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 50601,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: false,
    usePhysicsMath: false,
    itemTypeLabel: 'الوحدة',
    theme: {
      primary: '#065f46',
      darkText: '#064e3b',
      accentText: '#065f46',
      lightBg: '#ecfdf5',
      softBg: '#d1fae5',
      border: '#6ee7b7',
      cardBorder: '#6ee7b7',
      solBg: '#ecfdf5',
      solText: '#064e3b',
      gradient: 'linear-gradient(135deg, #065f46, #047857)',
      shadowRgba: 'rgba(6,95,70,0.28)'
    },
    getMetaList: () => (window.G5_ISLAMIC_CHAPTER_REVIEWS || []).map(m => ({
      ...m,
      itemKey: m.unitId || m.chapterId,
      chapterNum: m.chapterNum,
      primaryLessonId: m.primaryLessonId
    })),
    getCurriculum: () => window.G5_ISLAMIC_CURRICULUM || []
  },
  g5_arabic_grammar: {
    key: 'g5_arabic_grammar',
    currId: 504,
    icon: '🖋️',
    title: 'مركز الحلول النموذجية لتمرينات قواعد اللغة العربية — الخامس الابتدائي',
    subtitle: 'الصف الخامس الابتدائي (الطبعة السابعة عشرة 2025م • 11 موضوعاً • 84 صفحة • 23 درساً) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 50401,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: false,
    usePhysicsMath: false,
    itemTypeLabel: 'الموضوع',
    theme: {
      primary: '#b45309',
      darkText: '#78350f',
      accentText: '#92400e',
      lightBg: '#fffbeb',
      softBg: '#fef3c7',
      border: '#fcd34d',
      cardBorder: '#fcd34d',
      solBg: '#fffbeb',
      solText: '#78350f',
      gradient: 'linear-gradient(135deg, #b45309, #d97706)',
      shadowRgba: 'rgba(180,83,9,0.28)'
    },
    getMetaList: () => (window.G5_ARABIC_GRAMMAR_CHAPTER_REVIEWS || []).map(m => ({
      ...m,
      itemKey: m.unitId || m.chapterId,
      chapterNum: m.chapterNum,
      primaryLessonId: m.primaryLessonId
    })),
    getCurriculum: () => window.G5_ARABIC_GRAMMAR_CURRICULUM || []
  },
  biology: {
    key: 'biology',
    currId: 11,
    icon: '🧬',
    title: 'مركز الحلول النموذجية لمراجعات دروس وفصول علم الأحياء',
    subtitle: 'منهج علم الأحياء للصف الثاني المتوسط (7 فصول • 21 درساً • مراجعات الدروس والفصول والحلول النموذجية) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 1101,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: true,
    usePhysicsMath: true,
    itemTypeLabel: 'الفصل',
    theme: {
      primary: '#16a34a',
      darkText: '#14532d',
      accentText: '#15803d',
      lightBg: '#f0fdf4',
      softBg: '#dcfce7',
      border: '#86efac',
      cardBorder: '#86efac',
      solBg: '#f0fdf4',
      solText: '#14532d',
      gradient: 'linear-gradient(135deg, #16a34a, #15803d)',
      shadowRgba: 'rgba(22,163,74,0.28)'
    },
    getMetaList: () => (window.BIOLOGY_CHAPTER_REVIEWS || []).map(m => ({
      ...m,
      itemKey: m.unitId || (1100 + Number(m.chapterNum || m.chapterId || 1)),
      chapterNum: m.chapterNum || m.chapterId,
      primaryLessonId: m.primaryLessonId || (11003 + 10 * Number(m.chapterNum || m.chapterId || 1))
    })),
    getCurriculum: () => window.BIOLOGY_CURRICULUM || []
  },
  chemistry: {
    key: 'chemistry',
    currId: 10,
    icon: '🧪',
    title: 'مركز الحلول النموذجية لمراجعات دروس وفصول الكيمياء',
    subtitle: 'منهج الكيمياء للصف الثاني المتوسط (6 فصول • 21 درساً • 48 بطاقة و 203 سؤالاً محلولاً) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 1001,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: true,
    usePhysicsMath: true,
    itemTypeLabel: 'الفصل',
    theme: {
      primary: '#059669',
      darkText: '#064e3b',
      accentText: '#065f46',
      lightBg: '#ecfdf5',
      softBg: '#d1fae5',
      border: '#a7f3d0',
      cardBorder: '#a7f3d0',
      solBg: '#f0fdf4',
      solText: '#064e3b',
      gradient: 'linear-gradient(135deg, #059669, #047857)',
      shadowRgba: 'rgba(5,150,105,0.28)'
    },
    getMetaList: () => (window.CHEMISTRY_CHAPTER_REVIEWS || []).map(m => {
      const cleanPages = String(m.pages || m.pageRange || '').replace(/^الصفحات?\s*/, '').trim() || '21 - 22';
      const firstPage = parseInt((cleanPages.match(/\d+/) || ['21'])[0], 10);
      const num = Number(m.chapterNum || m.chapterId || 1);
      return {
        ...m,
        itemKey: m.unitId || (1000 + num),
        chapterId: 1000 + num,
        pages: cleanPages,
        startPage: m.startPage || firstPage,
        primaryLessonId: m.primaryLessonId || CHEMISTRY_CHAPTER_LESSON_MAP[num] || 10013
      };
    }),
    getCurriculum: () => window.CHEMISTRY_CURRICULUM || []
  },
  social: {
    key: 'social',
    currId: 9,
    icon: '🌍',
    title: 'مركز الحلول النموذجية لمراجعات دروس وفصول الاجتماعيات',
    subtitle: 'منهج الاجتماعيات للصف الثاني المتوسط (6 فصول • 39 درساً • 71 بطاقة و 164 سؤالاً محلولاً) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 901,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: true,
    usePhysicsMath: false,
    itemTypeLabel: 'الفصل',
    theme: {
      primary: '#b45309',
      darkText: '#78350f',
      accentText: '#92400e',
      lightBg: '#fffbeb',
      softBg: '#fef3c7',
      border: '#fde68a',
      cardBorder: '#fde68a',
      solBg: '#fffdf5',
      solText: '#78350f',
      gradient: 'linear-gradient(135deg, #b45309, #92400e)',
      shadowRgba: 'rgba(180,83,9,0.28)'
    },
    getMetaList: () => (window.SOCIAL_CHAPTER_REVIEWS || []).map((m, idx) => ({
      ...m,
      itemKey: m.unitId || (901 + idx),
      chapterNum: idx + 1,
      badgeText: `الفصل ${idx + 1} • ${m.unitId || (901 + idx)}`
    })),
    getCurriculum: () => window.SOCIAL_CURRICULUM || []
  },
  physics: {
    key: 'physics',
    currId: 7,
    icon: '⚛️',
    title: 'مركز الحلول النموذجية لمراجعات دروس وفصول الفيزياء',
    subtitle: 'منهج الفيزياء للصف الثاني المتوسط (6 فصول • 20 درساً • 60 بطاقة و 259 سؤالاً محلولاً) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 701,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: true,
    usePhysicsMath: true,
    itemTypeLabel: 'الفصل',
    theme: {
      primary: '#0284c7',
      darkText: '#075985',
      accentText: '#0369a1',
      lightBg: '#f0f9ff',
      softBg: '#e0f2fe',
      border: '#bae6fd',
      cardBorder: '#bae6fd',
      solBg: '#f0f9ff',
      solText: '#0c4a6e',
      gradient: 'linear-gradient(135deg, #0284c7, #0369a1)',
      shadowRgba: 'rgba(2,132,199,0.28)'
    },
    getMetaList: () => PHYSICS_REVIEW_CHAPTERS_META.map(m => ({ ...m, itemKey: m.unitId || m.id, primaryLessonId: m.primaryLessonId || m.id })),
    getCurriculum: () => window.PHYSICS_CURRICULUM || []
  },
  arabic_p1: {
    key: 'arabic_p1',
    currId: 4,
    icon: '📙',
    title: 'مركز الحلول النموذجية لمراجعات وتمارين اللغة العربية (الجزء الأول)',
    subtitle: 'كتاب اللغة العربية للصف الثاني المتوسط (9 وحدات) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 401,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: true,
    usePhysicsMath: false,
    itemTypeLabel: 'الوحدة',
    theme: {
      primary: '#059669',
      darkText: '#065f46',
      accentText: '#047857',
      lightBg: '#f0fdf4',
      softBg: '#ecfdf5',
      border: '#a7f3d0',
      cardBorder: '#a7f3d0',
      solBg: '#f0fdf4',
      solText: '#064e3b',
      gradient: 'linear-gradient(135deg, #059669, #047857)',
      shadowRgba: 'rgba(5,150,105,0.28)'
    },
    getMetaList: () => ARABIC_P1_REVIEW_UNITS_META.map(m => ({ ...m, itemKey: m.id })),
    getCurriculum: () => window.ARABIC_CURRICULUM_P1 || []
  },
  arabic_p2: {
    key: 'arabic_p2',
    currId: 5,
    icon: '📗',
    title: 'مركز الحلول النموذجية لمراجعات وتمارين اللغة العربية (الجزء الثاني)',
    subtitle: 'كتاب اللغة العربية للصف الثاني المتوسط (9 وحدات • 70 بطاقة و 142 سؤالاً محلولاً) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 501,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: true,
    usePhysicsMath: false,
    itemTypeLabel: 'الوحدة',
    theme: {
      primary: '#047857',
      darkText: '#064e3b',
      accentText: '#065f46',
      lightBg: '#f0fdf4',
      softBg: '#ecfdf5',
      border: '#a7f3d0',
      cardBorder: '#a7f3d0',
      solBg: '#f0fdf4',
      solText: '#064e3b',
      gradient: 'linear-gradient(135deg, #047857, #065f46)',
      shadowRgba: 'rgba(4,120,87,0.28)'
    },
    getMetaList: () => ARABIC_P2_REVIEW_UNITS_META.map(m => ({ ...m, itemKey: m.id })),
    getCurriculum: () => window.ARABIC_CURRICULUM_P2 || []
  },
  islamic: {
    key: 'islamic',
    currId: 6,
    icon: '🕌',
    title: 'مركز الحلول النموذجية لمناقشات ومراجعات التربية الإسلامية',
    subtitle: 'كتاب التربية الإسلامية للصف الثاني المتوسط (المدخل + 5 وحدات) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 601,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: true,
    usePhysicsMath: false,
    itemTypeLabel: 'الوحدة',
    theme: {
      primary: '#0d9488',
      darkText: '#115e59',
      accentText: '#0f766e',
      lightBg: '#f0fdfa',
      softBg: '#ccfbf1',
      border: '#99f6e4',
      cardBorder: '#99f6e4',
      solBg: '#f0fdfa',
      solText: '#134e4a',
      gradient: 'linear-gradient(135deg, #0d9488, #0f766e)',
      shadowRgba: 'rgba(13,148,136,0.28)'
    },
    getMetaList: () => ISLAMIC_REVIEW_UNITS_META.map(m => ({
      ...m,
      itemKey: m.id,
      shortNavTitle: typeof m.unitNum === 'number' ? `الوحدة ${m.unitNum}` : 'أحكام التلاوة'
    })),
    getCurriculum: () => window.ISLAMIC_CURRICULUM || []
  },
  english: {
    key: 'english',
    currId: 3,
    icon: '📘',
    title: 'مركز الحلول النموذجية لتمارين كراس النشاط ومراجعات اللغة الإنجليزية',
    subtitle: 'منهج اللغة الإنجليزية للصف الثاني المتوسط (English for Iraq • 8 وحدات • تمارين الكراس والكتاب) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 190,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: true,
    usePhysicsMath: false,
    itemTypeLabel: 'الوحدة',
    theme: {
      primary: '#4338ca',
      darkText: '#1e1b4b',
      accentText: '#3730a3',
      lightBg: '#eef2ff',
      softBg: '#e0e7ff',
      border: '#c7d2fe',
      cardBorder: '#c7d2fe',
      solBg: '#f0fdfa',
      solText: '#065f46',
      gradient: 'linear-gradient(135deg, #4338ca, #4f46e5)',
      shadowRgba: 'rgba(67,56,202,0.28)'
    },
    getMetaList: () => ENGLISH_REVIEW_UNITS_META.map(m => ({
      ...m,
      itemKey: m.id,
      shortNavTitle: `الوحدة ${m.unitNum}`
    })),
    getCurriculum: () => window.CURRICULUM_DATA || []
  }
};

let activeReviewSubjectKey = 'physics';
let activeReviewItemKey = 7014;
let activeReviewSolutionsVisible = false;
let reviewsRenderToken = 0;

function resolveReviewItem(cfg, metaList, targetId) {
  if (!metaList || metaList.length === 0) return null;
  if (targetId !== null && targetId !== undefined) {
    const numId = Number(targetId);
    const strId = String(targetId);
    const found = metaList.find(m =>
      m.itemKey === numId ||
      m.id === numId ||
      m.id === strId ||
      m.chapterId === numId ||
      m.chapterNum === numId ||
      m.primaryLessonId === numId ||
      m.unitId === numId
    );
    if (found) return found;
  }
  const def = metaList.find(m => m.itemKey === cfg.defaultItemId || m.id === cfg.defaultItemId);
  return def || metaList[0];
}

function getThemedReviewPalette(cfg) {
  const base = cfg.theme;
  const isDark = document.documentElement.dataset.theme === 'dark';
  if (!isDark) {
    return {
      ...base,
      cardBg: '#ffffff',
      chipBg: '#f8fafc',
      btnWhiteBg: '#ffffff',
      rowBorder: '#f1f5f9'
    };
  }
  return {
    ...base,
    darkText: '#f8fafc',
    accentText: '#cbd5e1',
    lightBg: '#162033',
    softBg: '#1e293b',
    border: base.primary,
    cardBorder: '#334155',
    solBg: '#102826',
    solText: '#a7f3d0',
    cardBg: '#162033',
    chipBg: '#0f172a',
    btnWhiteBg: '#1e293b',
    rowBorder: '#293548'
  };
}

function applyReviewModalTheme(cfg) {
  const t = getThemedReviewPalette(cfg);
  const modal = document.getElementById('chapterReviewsModal');
  if (modal) modal.setAttribute('aria-label', cfg.title);

  const iconBox = document.getElementById('unifiedReviewIconBox');
  if (iconBox) {
    iconBox.innerText = cfg.icon;
    iconBox.style.background = t.softBg;
    iconBox.style.color = t.primary;
  }

  const titleEl = document.getElementById('unifiedReviewModalTitle');
  if (titleEl) {
    titleEl.innerText = cfg.title;
    titleEl.style.color = t.darkText;
  }

  const subEl = document.getElementById('unifiedReviewModalSubtitle');
  if (subEl) {
    subEl.innerText = cfg.subtitle;
    subEl.style.color = document.documentElement.dataset.theme === 'dark' ? '#93c5fd' : (t.accentText || t.primary);
  }

  const toggleAllBtn = document.getElementById('btnToggleAllUnifiedReviewSols');
  if (toggleAllBtn) {
    toggleAllBtn.style.background = t.lightBg;
    toggleAllBtn.style.color = t.accentText;
    toggleAllBtn.style.border = `1px solid ${t.border}`;
  }

  const headerBar = document.getElementById('unifiedReviewHeaderBar');
  if (headerBar) {
    headerBar.style.background = t.lightBg;
    headerBar.style.border = `1px solid ${t.border}`;
  }

  const badgeEl = document.getElementById('unifiedReviewItemBadge');
  if (badgeEl) badgeEl.style.background = t.primary;

  const itemTitleEl = document.getElementById('unifiedReviewItemTitle');
  if (itemTitleEl) itemTitleEl.style.color = t.darkText;

  const pagesEl = document.getElementById('unifiedReviewItemPages');
  if (pagesEl) pagesEl.style.color = t.accentText;

  const studyBtn = document.getElementById('btnOpenUnifiedReviewInStudy');
  if (studyBtn) {
    studyBtn.style.background = t.gradient;
    studyBtn.style.boxShadow = `0 2px 6px ${t.shadowRgba}`;
  }

  const bookBtn = document.getElementById('btnOpenUnifiedReviewBookPage');
  if (bookBtn) {
    bookBtn.style.background = t.btnWhiteBg;
    bookBtn.style.color = t.accentText;
    bookBtn.style.border = `1px solid ${t.border}`;
  }
}

async function openChapterReviewsModal(subjectKey, targetId = null) {
  const cfg = REVIEW_MODAL_CONFIGS[subjectKey];
  if (!cfg) return;

  const reqToken = ++reviewsRenderToken;
  activeReviewSubjectKey = subjectKey;
  activeReviewSolutionsVisible = Boolean(cfg.defaultSolutionsVisible);

  applyReviewModalTheme(cfg);

  const modal = document.getElementById('chapterReviewsModal');
  if (modal) modal.classList.remove('hidden');

  const navContainer = document.getElementById('unifiedReviewChaptersNav');
  const contentContainer = document.getElementById('unifiedReviewModalContent');
  const badgeEl = document.getElementById('unifiedReviewItemBadge');
  const titleEl = document.getElementById('unifiedReviewItemTitle');
  const pagesEl = document.getElementById('unifiedReviewItemPages');

  const needsDiagrams = window.InlineDiagramEngine ? window.InlineDiagramEngine.hasSubjectSupport(cfg.currId) : [4, 5, 6, 7, 8, 9, 10, 11].includes(cfg.currId);
  if (!CurriculumLoader.isCurriculumLoaded(cfg.currId) || (needsDiagrams && !CurriculumLoader.isDiagramsLoaded(subjectKey))) {
    if (navContainer) navContainer.innerHTML = '';
    if (badgeEl) badgeEl.innerText = cfg.itemTypeLabel;
    if (titleEl) titleEl.innerText = 'جارٍ تحميل بيانات المراجعة...';
    if (pagesEl) pagesEl.innerText = '';
    if (contentContainer) {
      contentContainer.innerHTML = CurriculumLoader.renderLoadingHTML(cfg.title);
    }
    const ok = await CurriculumLoader.ensureCurriculumLoaded(cfg.currId, { includeDiagrams: needsDiagrams });
    if (reqToken !== reviewsRenderToken) return;
    if (!ok) {
      if (contentContainer) {
        contentContainer.innerHTML = CurriculumLoader.renderErrorHTML(cfg.title, `openChapterReviewsModal('${subjectKey}', ${JSON.stringify(targetId)})`);
      }
      return;
    }
  }

  const metaList = cfg.getMetaList();
  const activeMeta = resolveReviewItem(cfg, metaList, targetId);
  activeReviewItemKey = activeMeta ? activeMeta.itemKey : cfg.defaultItemId;
  renderChapterReviewsModal();
}

function closeChapterReviewsModal() {
  const modal = document.getElementById('chapterReviewsModal');
  if (modal) modal.classList.add('hidden');
}

function switchChapterReviewsItem(itemKey) {
  activeReviewItemKey = Number(itemKey);
  const cfg = REVIEW_MODAL_CONFIGS[activeReviewSubjectKey];
  if (cfg) {
    activeReviewSolutionsVisible = Boolean(cfg.defaultSolutionsVisible);
  }
  renderChapterReviewsModal();
}

function formatReviewText(cfg, txt) {
  if (!txt) return '';
  const bolded = typeof formatInlineBoldHtml === 'function' ? formatInlineBoldHtml(txt) : txt;
  return cfg.usePhysicsMath ? formatPhysicsMath(bolded) : bolded;
}

function renderUnifiedExerciseChunksHTML(cfg, activeMeta, chunkItems) {
  const t = getThemedReviewPalette(cfg);
  const isVisible = activeReviewSolutionsVisible;
  const hiddenClass = isVisible ? '' : ' hidden';
  const toggleBtnText = isVisible ? '<span>🙈</span> إخفاء الحل' : '<span>👁️</span> إظهار الحل';
  let html = '';

  chunkItems.forEach((item, chunkIdx) => {
    const ch = item.chunk;
    const lesson = item.lesson;
    const pageNum = ch.page || activeMeta.startPage || 1;
    const exercises = ch.exercises || [];
    const listPrefix = `unified_${cfg.key}_${chunkIdx}`;

    html += `
      <div style="background: ${t.cardBg}; border: 1.5px solid ${t.cardBorder}; border-radius: 12px; margin-bottom: 1.25rem; overflow: hidden; box-shadow: 0 3px 8px rgba(0,0,0,0.03);">
        <div style="background: linear-gradient(135deg, ${t.lightBg} 0%, ${t.softBg} 100%); border-bottom: 1.5px solid ${t.cardBorder}; padding: 0.6rem 0.95rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
          <div style="display: flex; align-items: center; gap: 0.45rem;">
            <span style="font-size: 1rem;">${cfg.mode === 'unit-exercises' ? cfg.icon : '📌'}</span>
            <div>
              <strong style="color: ${t.darkText}; font-size: 0.92rem;">${ch.heading || ('مراجعة الفصل - صفحة ' + pageNum)}</strong>
              ${item.showLessonTitle ? `<span style="font-size: 0.74rem; color: ${t.accentText}; margin-inline-start: 0.4rem; font-weight: 700;">• ${lesson.title}</span>` : ''}
            </div>
          </div>
          <div style="display: flex; gap: 0.4rem; align-items: center; flex-wrap: wrap;">
            ${cfg.showChunkBookBtn ? (
              (ch.is_activity_book && ch.activity_book_page) ? `
                <button class="btn btn-sm" data-action="open-book-page-modal" data-page="${ch.activity_book_page}" data-title="${escapeForAttribute(lesson.title)}" data-book-type="activity" data-curr-id="${cfg.currId}" style="font-size: 0.72rem; padding: 0.2rem 0.6rem; background: #0d9488; color: #ffffff; border: none; font-weight: 700; border-radius: 5px;">
                  📝 صورة النشاط (${ch.activity_book_page})
                </button>
                ${ch.page ? `
                  <button class="btn btn-sm" data-action="open-book-page-modal" data-page="${ch.page}" data-title="${escapeForAttribute(lesson.title)}" data-book-type="student" data-curr-id="${cfg.currId}" style="font-size: 0.72rem; padding: 0.2rem 0.6rem; background: ${t.btnWhiteBg}; color: ${t.accentText}; border: 1px solid ${t.border}; font-weight: 700; border-radius: 5px;">
                    📖 كتاب الطالب (${ch.page})
                  </button>
                ` : ''}
              ` : `
                <button class="btn btn-sm" data-action="open-book-page-modal" data-page="${pageNum}" data-title="${escapeForAttribute(lesson.title)}" data-book-type="student" data-curr-id="${cfg.currId}" style="font-size: 0.72rem; padding: 0.2rem 0.6rem; background: ${t.btnWhiteBg}; color: ${t.accentText}; border: 1px solid ${t.border}; font-weight: 700; border-radius: 5px;">
                  📖 صورة صفحة (${pageNum})
                </button>
              `
            ) : ''}
            <button class="btn btn-sm" data-action="toggle-all-activity-solutions" data-arg="${listPrefix}" style="font-size: 0.72rem; padding: 0.2rem 0.6rem; background: ${t.primary}; color: #ffffff; border: none; font-weight: 700; border-radius: 5px;">
              👁️ إظهار/إخفاء حلول هذا المقطع
            </button>
          </div>
        </div>
        <div style="padding: 0.85rem;" class="activity-exercises-list" id="activityExercisesList_${listPrefix}">
    `;

    if (exercises.length > 0) {
      exercises.forEach((ex, exIdx) => {
        const exId = `${listPrefix}_${ex.id || exIdx}`;
        let wordsBoxHtml = '';
        if (ex.words_box && ex.words_box.length > 0) {
          wordsBoxHtml = `
            <div style="background: ${t.chipBg}; border: 1px dashed ${t.border}; border-radius: 8px; padding: 0.45rem 0.75rem; margin: 0.45rem 0; font-size: 0.84rem; display: flex; flex-wrap: wrap; gap: 0.45rem; align-items: center;">
              <strong style="color: ${t.accentText};">📦 الكلمات / الخيارات المتاحة:</strong>
              ${ex.words_box.map(w => `<span style="background: ${t.lightBg}; border: 1px solid ${t.border}; padding: 0.18rem 0.5rem; border-radius: 5px; font-weight: 700; color: ${t.darkText};">${formatReviewText(cfg, w)}</span>`).join('')}
            </div>
          `;
        }

        let qListHtml = '';
        if (ex.questions && ex.questions.length > 0) {
          const isEnCfg = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(cfg.currId) : (cfg.currId === 3);
          const useInlineSvg = Boolean(window.InlineDiagramEngine && window.InlineDiagramEngine.hasSubjectSupport(cfg.currId));
          const seenStaticDiagIds = new Set();
          qListHtml = ex.questions.map((qObj, qIdx) => {
            const qIsEn = isEnCfg && /[a-zA-Z]{3,}/.test(qObj.q || '');
            const aIsEn = isEnCfg && /[a-zA-Z]{3,}/.test(qObj.a || '');
            const qDir = qIsEn ? 'ltr' : 'rtl';
            const qAlign = qIsEn ? 'left' : 'right';
            const aDir = aIsEn ? 'ltr' : 'rtl';
            const aAlign = aIsEn ? 'left' : 'right';
            let inlineSvgHtml = '';
            if (useInlineSvg) {
              const revDiag = window.InlineDiagramEngine.resolveForAnswer({
                currId: cfg.currId,
                lessonId: lesson ? lesson.id : null,
                questionText: `${ex.title || ''} ${qObj.q || ''}`,
                answerText: qObj.a || '',
                explicitDiagramId: qObj.diagram_id || null,
                context: 'exercise'
              });
              if (revDiag) {
                const isDupStatic = !revDiag.isDynamic && seenStaticDiagIds.has(revDiag.id);
                if (!revDiag.isDynamic) seenStaticDiagIds.add(revDiag.id);
                inlineSvgHtml = window.InlineDiagramEngine.renderCardHTML(revDiag, {
                  mode: isDupStatic ? 'compact-pill' : 'answer'
                });
              }
            }
            return `
            <div style="margin-bottom: 0.75rem; padding-bottom: 0.6rem; border-bottom: 1px solid ${t.rowBorder};">
              <div style="font-weight: 700; color: var(--slate-900); font-size: 0.9rem; direction: ${qDir}; text-align: ${qAlign}; line-height: 1.6; white-space: pre-wrap;">${formatReviewText(cfg, qObj.q)}</div>
              ${(qObj.options && qObj.options.length > 0) ? `
                <div style="display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0.35rem 0 0.2rem; font-size: 0.8rem; direction: ${qDir};">
                  ${qObj.options.map(opt => `<span style="background: ${t.chipBg}; border: 1px solid ${t.cardBorder}; padding: 0.15rem 0.45rem; border-radius: 4px; color: var(--slate-700); font-weight: 600;">${formatReviewText(cfg, opt)}</span>`).join('')}
                </div>
              ` : ''}
              ${qObj.q_ar ? `<div style="font-size: 0.78rem; color: var(--slate-500); margin-top: 0.2rem; direction: rtl; text-align: right;">${qObj.q_ar}</div>` : ''}
              <div class="unified-review-solution-box exam-model-answer-box${hiddenClass}" id="sol_${exId}_${qIdx}" style="margin-top: 0.45rem; padding: 0.65rem 0.85rem; font-size: 0.85rem; border-right: 4px solid ${t.primary}; background: ${t.solBg}; border-radius: 6px; border-top: 1px solid ${t.softBg}; border-bottom: 1px solid ${t.softBg}; border-left: 1px solid ${t.softBg};">
                <div style="font-weight: 800; color: ${document.documentElement.dataset.theme === 'dark' ? '#6ee7b7' : t.primary}; margin-bottom: 0.25rem; display: flex; align-items: center; gap: 0.3rem;">
                  <span>💡</span> الحل النموذجي:
                </div>
                <div style="direction: ${aDir}; text-align: ${aAlign}; font-weight: 600; color: ${t.solText}; white-space: pre-wrap; line-height: 1.7;">${typeof formatHighlightedExerciseAnswer === 'function' ? formatHighlightedExerciseAnswer(qObj.q || '', qObj.a || '', { options: qObj.options, wordsBox: ex.words_box, exerciseTitle: ex.title, exerciseTitleAr: ex.title_ar, isEnglish: isEnCfg, useMathFmt: cfg.usePhysicsMath }) : formatReviewText(cfg, qObj.a)}</div>
                ${inlineSvgHtml}
              </div>
            </div>
          `;
          }).join('');
        }

        html += `
          <div class="activity-exercise-card" style="background: ${t.cardBg}; border: 1px solid ${t.cardBorder}; border-radius: 10px; padding: 0.85rem; margin-bottom: 0.75rem;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.45rem; flex-wrap: wrap; gap: 0.4rem;">
              <div>
                <span class="badge" style="background: ${t.softBg}; color: ${t.accentText}; font-weight: 800; font-size: 0.75rem; padding: 0.2rem 0.55rem; border-radius: 5px;">${typeof formatExerciseNumDisplay === 'function' ? formatExerciseNumDisplay(ex.num || ('التمرين ' + (exIdx + 1))) : (ex.num || ('التمرين ' + (exIdx + 1)))}</span>
                <h4 style="display: inline; font-size: 0.92rem; font-weight: 800; margin-inline-start: 0.4rem; color: var(--slate-900);">${formatReviewText(cfg, ex.title || '')}</h4>
                ${ex.title_ar ? `<div style="font-size: 0.78rem; color: ${t.accentText}; margin-top: 0.15rem; font-weight: 600;">${ex.title_ar}</div>` : ''}
              </div>
              <button class="unified-sol-toggle-btn exam-toggle-sol-btn" id="btn_sol_${exId}" data-action="toggle-activity-card-solutions" data-arg="${exId}" data-count="${(ex.questions || []).length}" style="background: ${t.lightBg}; color: ${t.accentText}; border: 1px solid ${t.border};">
                ${toggleBtnText}
              </button>
            </div>
            ${wordsBoxHtml}
            <div style="margin-top: 0.55rem;">${qListHtml}</div>
          </div>
        `;
      });
    } else {
      html += `<div style="white-space: pre-wrap; font-size: 0.9rem; line-height: 1.75; color: var(--slate-800);">${formatReviewText(cfg, ch.text || '')}</div>`;
    }

    html += `
        </div>
      </div>
    `;
  });

  return html;
}

function renderChapterReviewsModal() {
  const cfg = REVIEW_MODAL_CONFIGS[activeReviewSubjectKey];
  if (!cfg) return;

  const t = getThemedReviewPalette(cfg);
  applyReviewModalTheme(cfg);
  const navContainer = document.getElementById('unifiedReviewChaptersNav');
  const contentContainer = document.getElementById('unifiedReviewModalContent');
  const badgeEl = document.getElementById('unifiedReviewItemBadge');
  const titleEl = document.getElementById('unifiedReviewItemTitle');
  const pagesEl = document.getElementById('unifiedReviewItemPages');
  const toggleAllBtn = document.getElementById('btnToggleAllUnifiedReviewSols');

  const metaList = cfg.getMetaList();
  if (metaList.length === 0) {
    if (contentContainer) {
      contentContainer.innerHTML = '<div style="text-align: center; color: var(--slate-400); padding: 3rem;">لا تتوفر بيانات مراجعة مسجلة لهذه المادة حالياً.</div>';
    }
    return;
  }

  const activeMeta = resolveReviewItem(cfg, metaList, activeReviewItemKey);
  activeReviewItemKey = activeMeta.itemKey;

  if (badgeEl) {
    if (activeMeta.badgeText) {
      badgeEl.innerText = activeMeta.badgeText;
    } else if (typeof activeMeta.unitNum === 'string') {
      badgeEl.innerText = activeMeta.unitNum;
    } else {
      badgeEl.innerText = `${cfg.itemTypeLabel} ${activeMeta.chapterNum || activeMeta.unitNum || activeMeta.chapterId || activeMeta.itemKey}`;
    }
  }
  if (titleEl) {
    titleEl.innerText = activeMeta.title + (activeMeta.subtitle ? ' • ' + activeMeta.subtitle : '');
  }
  if (pagesEl) {
    // قيم مثل «ص 4–21» و«PB p. 6» تحمل وسمها فلا يُضاف إليها
    pagesEl.innerText = activeMeta.pageRange || (hasPageLabel(activeMeta.pages) ? activeMeta.pages : `الصفحات (${activeMeta.pages || ''})`);
  }

  if (toggleAllBtn) {
    toggleAllBtn.innerHTML = activeReviewSolutionsVisible
      ? '<span>🙈</span> إخفاء كافة الحلول'
      : '<span>👁️</span> إظهار كافة الحلول';
  }

  if (navContainer) {
    navContainer.innerHTML = metaList.map(meta => {
      const isActive = meta.itemKey === activeMeta.itemKey;
      const navLabel = meta.shortNavTitle || meta.title;
      return `
        <button type="button" aria-pressed="${isActive ? 'true' : 'false'}" class="btn btn-sm" data-action="switch-chapter-reviews-item" data-arg="${meta.itemKey}" style="font-size: 0.78rem; padding: 0.35rem 0.85rem; font-weight: 800; border-radius: 8px; ${isActive ? `background: ${t.primary}; color: white; border: none; box-shadow: 0 2px 6px ${t.shadowRgba};` : `background: ${t.lightBg}; color: ${t.accentText}; border: 1px solid ${t.border};`}">
          <span>${navLabel}</span>
          ${meta.pages ? `<span style="font-size: 0.68rem; margin-inline-start: 0.3rem; opacity: 0.85;">(${hasPageLabel(meta.pages) ? '' : 'ص '}${meta.pages})</span>` : ''}
        </button>
      `;
    }).join('');
  }

  if (!contentContainer) return;

  if (cfg.mode === 'solutions-sections') {
    const sections = activeMeta.solutions || [];
    if (sections.length === 0) {
      contentContainer.innerHTML = '<div style="text-align: center; color: var(--slate-400); padding: 3rem;">لا تتوفر حلول مسجلة لهذا الفصل حالياً.</div>';
      return;
    }
    const hiddenCls = activeReviewSolutionsVisible ? '' : ' hidden';
    const secBtnLabel = activeReviewSolutionsVisible ? '<span>🙈</span> إخفاء الحلول' : '<span>👁️</span> إظهار الحلول';
    contentContainer.innerHTML = sections.map((sec, secIdx) => {
      const answers = Array.isArray(sec.answers) ? sec.answers : [];
      return `
        <div style="background: ${t.cardBg}; border: 1.5px solid ${t.cardBorder}; border-radius: 12px; margin-bottom: 1.1rem; overflow: hidden; box-shadow: 0 3px 8px rgba(0,0,0,0.03);">
          <div style="background: linear-gradient(135deg, ${t.lightBg} 0%, ${t.softBg} 100%); border-bottom: 1.5px solid ${t.cardBorder}; padding: 0.6rem 0.95rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
            <div style="display: flex; align-items: center; gap: 0.45rem;">
              <span style="font-size: 1rem;">${cfg.icon}</span>
              <strong style="color: ${t.darkText}; font-size: 0.92rem;">${sec.title}</strong>
            </div>
            <button class="btn btn-sm unified-sec-toggle-btn" id="btnToggleUnifiedSec_${secIdx}" data-action="toggle-unified-review-section" data-arg="${secIdx}" style="font-size: 0.72rem; padding: 0.2rem 0.6rem; background: ${t.btnWhiteBg}; color: ${t.accentText}; border: 1px solid ${t.border}; font-weight: 800; border-radius: 5px;">
              ${secBtnLabel}
            </button>
          </div>
          <div id="unifiedReviewSecBox_${secIdx}" class="unified-review-solution-box${hiddenCls}" style="padding: 0.85rem; display: flex; flex-direction: column; gap: 0.5rem;">
            ${answers.map(ans => `
              <div style="background: ${t.solBg}; border-right: 4px solid ${t.primary}; border-radius: 6px; padding: 0.6rem 0.85rem; font-size: 0.86rem; color: ${t.solText}; line-height: 1.7; white-space: pre-wrap; direction: rtl; text-align: right; border-top: 1px solid ${t.softBg}; border-bottom: 1px solid ${t.softBg}; border-left: 1px solid ${t.softBg};">${ans}</div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
    return;
  }

  const curr = cfg.getCurriculum();
  if (cfg.mode === 'lesson-exercises') {
    let targetLesson = null;
    for (const u of curr) {
      for (const l of u.lessons || []) {
        if (l.id === activeMeta.itemKey || l.id === activeMeta.primaryLessonId) {
          targetLesson = l;
          break;
        }
      }
      if (targetLesson) break;
    }
    if (!targetLesson || !targetLesson.chunks || targetLesson.chunks.length === 0) {
      contentContainer.innerHTML = '<div style="text-align: center; color: var(--slate-400); padding: 3rem;">لا تتوفر تمارين مسجلة لهذا الفصل حالياً.</div>';
      return;
    }
    const items = targetLesson.chunks.map(chunk => ({ chunk, lesson: targetLesson, showLessonTitle: false }));
    contentContainer.innerHTML = renderUnifiedExerciseChunksHTML(cfg, activeMeta, items);
    return;
  }

  // وضع unit-exercises (العربية بجزأيها والتربية الإسلامية واللغة الإنجليزية والفيزياء والأحياء والكيمياء والاجتماعيات والرياضيات)
  const targetUnit = curr.find(u => u.id === activeMeta.itemKey) || curr[0];
  if (!targetUnit) {
    contentContainer.innerHTML = '<div style="text-align: center; color: var(--slate-400); padding: 3rem;">لا تتوفر تمرينات مسجلة لهذه الوحدة حالياً.</div>';
    return;
  }
  const reviewChunks = [];
  const unitSbPages = new Set();
  (targetUnit.lessons || []).forEach(lesson => {
    (lesson.chunks || []).forEach(chunk => {
      if (chunk.page && !chunk.is_activity_book) {
        const pn = Number(chunk.page);
        if (!isNaN(pn) && pn > 0) unitSbPages.add(pn);
      }
      if (chunk.exercises && chunk.exercises.length > 0) {
        reviewChunks.push({ chunk, lesson, showLessonTitle: true });
      }
    });
  });
  if (reviewChunks.length === 0) {
    contentContainer.innerHTML = '<div style="text-align: center; color: var(--slate-400); padding: 3rem;">لا توجد تمرينات أو مناقشات مسجلة لهذه الوحدة حالياً.</div>';
    return;
  }
  let sbStripHtml = '';
  if (((typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(cfg.currId) : (cfg.currId === 3)) && unitSbPages.size > 0) {
    const sortedSb = [...unitSbPages].sort((a, b) => a - b);
    const unitTitleAttr = escapeForAttribute(activeMeta.title || targetUnit.title || 'كتاب الطالب');
    sbStripHtml = `
      <div style="background: ${t.lightBg}; border: 1px solid ${t.border}; border-radius: 10px; padding: 0.6rem 0.85rem; margin-bottom: 1rem; display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem;">
        <strong style="font-size: 0.8rem; color: ${t.darkText}; margin-inline-end: 0.3rem;">📖 صفحات كتاب الطالب للوحدة:</strong>
        ${sortedSb.map(p => `
          <button type="button" class="btn btn-sm" data-action="open-book-page-modal" data-page="${p}" data-title="${unitTitleAttr}" data-book-type="student" data-curr-id="${cfg.currId}" style="font-size: 0.72rem; padding: 0.15rem 0.45rem; background: ${t.btnWhiteBg}; color: ${t.accentText}; border: 1px solid ${t.border}; border-radius: 5px; font-weight: 700;">
            ص ${p}
          </button>
        `).join('')}
      </div>
    `;
  }
  contentContainer.innerHTML = sbStripHtml + renderUnifiedExerciseChunksHTML(cfg, activeMeta, reviewChunks);
}

function toggleUnifiedReviewSection(secIdx) {
  const box = document.getElementById(`unifiedReviewSecBox_${secIdx}`);
  const btn = document.getElementById(`btnToggleUnifiedSec_${secIdx}`);
  if (!box) return;
  const willShow = box.classList.contains('hidden');
  box.classList.toggle('hidden');
  if (btn) {
    btn.innerHTML = willShow ? '<span>🙈</span> إخفاء الحلول' : '<span>👁️</span> إظهار الحلول';
  }
}

function toggleAllUnifiedReviewSolutions() {
  const container = document.getElementById('unifiedReviewModalContent');
  if (!container) return;
  activeReviewSolutionsVisible = !activeReviewSolutionsVisible;

  const boxes = container.querySelectorAll('.unified-review-solution-box');
  boxes.forEach(box => {
    if (activeReviewSolutionsVisible) box.classList.remove('hidden');
    else box.classList.add('hidden');
  });

  container.querySelectorAll('.unified-sol-toggle-btn').forEach(btn => {
    btn.innerHTML = activeReviewSolutionsVisible ? '<span>🙈</span> إخفاء الحل' : '<span>👁️</span> إظهار الحل';
  });
  container.querySelectorAll('.unified-sec-toggle-btn').forEach(btn => {
    btn.innerHTML = activeReviewSolutionsVisible ? '<span>🙈</span> إخفاء الحلول' : '<span>👁️</span> إظهار الحلول';
  });

  const topBtn = document.getElementById('btnToggleAllUnifiedReviewSols');
  if (topBtn) {
    topBtn.innerHTML = activeReviewSolutionsVisible
      ? '<span>🙈</span> إخفاء كافة الحلول'
      : '<span>👁️</span> إظهار كافة الحلول';
  }
}

function openUnifiedReviewInStudy() {
  const cfg = REVIEW_MODAL_CONFIGS[activeReviewSubjectKey];
  if (!cfg) return;
  const metaList = cfg.getMetaList();
  const activeMeta = resolveReviewItem(cfg, metaList, activeReviewItemKey);
  const lessonId = (activeMeta && activeMeta.primaryLessonId) || cfg.defaultItemId;

  closeChapterReviewsModal();
  if (typeof onCurriculumSelectChange === 'function') {
    onCurriculumSelectChange(cfg.currId, true);
  } else {
    appData.currentCurriculumId = cfg.currId;
  }
  appData.currentLessonId = lessonId;
  saveData();
  switchTab('study');
  setTimeout(() => {
    if (typeof scrollToStudyContent === 'function') scrollToStudyContent();
  }, 150);
}

function openUnifiedReviewBookPage() {
  const cfg = REVIEW_MODAL_CONFIGS[activeReviewSubjectKey];
  if (!cfg) return;
  const metaList = cfg.getMetaList();
  const activeMeta = resolveReviewItem(cfg, metaList, activeReviewItemKey);
  const startPage = (activeMeta && activeMeta.startPage) || 1;
  const title = (activeMeta && activeMeta.title) || cfg.title;

  if (cfg.bookOpenMode === 'library') {
    closeChapterReviewsModal();
    openDigitalLibraryReader(cfg.currId, startPage);
  } else if (cfg.bookOpenMode === 'page-close') {
    closeChapterReviewsModal();
    openBookPageModal(startPage, title, 'student', cfg.currId);
  } else {
    openBookPageModal(startPage, title, 'student', cfg.currId);
  }
}

function getActiveChapterReviewContext() {
  const cfg = REVIEW_MODAL_CONFIGS[activeReviewSubjectKey];
  if (!cfg) return null;
  const metaList = cfg.getMetaList();
  const activeMeta = resolveReviewItem(cfg, metaList, activeReviewItemKey);
  if (!activeMeta) return null;

  if (cfg.mode === 'solutions-sections') {
    return {
      cfg,
      activeMeta,
      sections: activeMeta.solutions || [],
      chunkItems: []
    };
  }

  const curr = cfg.getCurriculum();
  const chunkItems = [];
  if (cfg.mode === 'lesson-exercises') {
    for (const u of curr) {
      for (const l of u.lessons || []) {
        if (l.id === activeMeta.itemKey || l.id === activeMeta.primaryLessonId) {
          (l.chunks || []).forEach(chunk => chunkItems.push({ chunk, lesson: l }));
          break;
        }
      }
      if (chunkItems.length > 0) break;
    }
  } else {
    const targetUnit = curr.find(u => u.id === activeMeta.itemKey) || curr[0];
    if (targetUnit) {
      (targetUnit.lessons || []).forEach(lesson => {
        (lesson.chunks || []).forEach(chunk => {
          if (chunk.exercises && chunk.exercises.length > 0) {
            chunkItems.push({ chunk, lesson });
          }
        });
      });
    }
  }

  return {
    cfg,
    activeMeta,
    sections: [],
    chunkItems
  };
}

window.addEventListener('ies:themechange', () => {
  const modal = document.getElementById('chapterReviewsModal');
  if (modal && !modal.classList.contains('hidden')) {
    renderChapterReviewsModal();
  }
});

// =========================================================================
// أغلفة التوافق الكامل مع استدعاءات المراجعات التسع السابقة
// =========================================================================
function openEnglishReviewsModal(unitId = 190) { return openChapterReviewsModal('english', unitId); }
function closeEnglishReviewsModal() { closeChapterReviewsModal(); }
function switchEnglishModalReviewUnit(id) { switchChapterReviewsItem(id); }
function toggleAllEnglishModalSolutions() { toggleAllUnifiedReviewSolutions(); }
function openCurrentModalEnglishReviewInStudy() { openUnifiedReviewInStudy(); }
function openCurrentModalEnglishBookPage() { openUnifiedReviewBookPage(); }

function openMathReviewsModal(reviewLessonId = 8015) { return openChapterReviewsModal('math', reviewLessonId); }
function closeMathReviewsModal() { closeChapterReviewsModal(); }
function switchMathModalReviewChapter(id) { switchChapterReviewsItem(id); }
function toggleAllMathModalSolutions() { toggleAllUnifiedReviewSolutions(); }
function openCurrentModalMathReviewInStudy() { openUnifiedReviewInStudy(); }
function openCurrentModalMathBookPage() { openUnifiedReviewBookPage(); }

function openBiologyReviewsModal(targetId = 1) { return openChapterReviewsModal('biology', targetId); }
function openG5ScienceReviewsModal(targetId = 50101) { return openChapterReviewsModal('g5_science', targetId); }
function openG5MathReviewsModal(targetId = 50201) { return openChapterReviewsModal('g5_math', targetId); }
function openG5EnglishReviewsModal(targetId = 50301) { return openChapterReviewsModal('g5_english', targetId); }
function openG5ArabicGrammarReviewsModal(targetId = 50401) { return openChapterReviewsModal('g5_arabic_grammar', targetId); }
function openG5ArabicReadingReviewsModal(targetId = 50501) { return openChapterReviewsModal('g5_arabic_reading', targetId); }
function openG5IslamicReviewsModal(targetId = 50601) { return openChapterReviewsModal('g5_islamic', targetId); }
function openG5SocialReviewsModal(targetId = 50701) { return openChapterReviewsModal('g5_social', targetId); }
function closeBiologyReviewsModal() { closeChapterReviewsModal(); }
function switchBiologyModalReviewChapter(id) { switchChapterReviewsItem(id); }
function toggleAllBiologyModalSolutions() { toggleAllUnifiedReviewSolutions(); }
function openCurrentModalBioBookPage() { openUnifiedReviewBookPage(); }

function openChemistryReviewsModal(reviewLessonId = 1001) { return openChapterReviewsModal('chemistry', reviewLessonId); }
function closeChemistryReviewsModal() { closeChapterReviewsModal(); }
function switchChemistryModalReviewChapter(id) { switchChapterReviewsItem(id); }
function toggleAllChemistryModalSolutions() { toggleAllUnifiedReviewSolutions(); }
function openCurrentModalChemReviewInStudy() { openUnifiedReviewInStudy(); }
function openCurrentModalChemBookPage() { openUnifiedReviewBookPage(); }

function openSocialReviewsModal(reviewLessonId = 901) { return openChapterReviewsModal('social', reviewLessonId); }
function closeSocialReviewsModal() { closeChapterReviewsModal(); }
function switchSocialModalReviewChapter(id) { switchChapterReviewsItem(id); }
function toggleAllSocialModalSolutions() { toggleAllUnifiedReviewSolutions(); }
function openCurrentModalSocReviewInStudy() { openUnifiedReviewInStudy(); }
function openCurrentModalSocBookPage() { openUnifiedReviewBookPage(); }

function openPhysicsReviewsModal(reviewLessonId = 701) { return openChapterReviewsModal('physics', reviewLessonId); }
function closePhysicsReviewsModal() { closeChapterReviewsModal(); }
function switchPhysicsModalReviewChapter(id) { switchChapterReviewsItem(id); }
function toggleAllPhysicsModalSolutions() { toggleAllUnifiedReviewSolutions(); }
function openCurrentModalReviewInStudy() { openUnifiedReviewInStudy(); }
function openCurrentModalBookPage() { openUnifiedReviewBookPage(); }

function openArabicP1ReviewsModal(unitId = 401) { return openChapterReviewsModal('arabic_p1', unitId); }
function closeArabicP1ReviewsModal() { closeChapterReviewsModal(); }
function switchArabicP1ModalReviewUnit(id) { switchChapterReviewsItem(id); }
function toggleAllArabicP1ModalSolutions() { toggleAllUnifiedReviewSolutions(); }
function openCurrentModalArP1ReviewInStudy() { openUnifiedReviewInStudy(); }
function openCurrentModalArP1BookPage() { openUnifiedReviewBookPage(); }

function openArabicP2ReviewsModal(unitId = 501) { return openChapterReviewsModal('arabic_p2', unitId); }
function closeArabicP2ReviewsModal() { closeChapterReviewsModal(); }
function switchArabicP2ModalReviewUnit(id) { switchChapterReviewsItem(id); }
function toggleAllArabicP2ModalSolutions() { toggleAllUnifiedReviewSolutions(); }
function openCurrentModalArP2ReviewInStudy() { openUnifiedReviewInStudy(); }
function openCurrentModalArP2BookPage() { openUnifiedReviewBookPage(); }

function openIslamicReviewsModal(unitId = 601) { return openChapterReviewsModal('islamic', unitId); }
function closeIslamicReviewsModal() { closeChapterReviewsModal(); }
function switchIslamicModalReviewUnit(id) { switchChapterReviewsItem(id); }
function toggleAllIslamicModalSolutions() { toggleAllUnifiedReviewSolutions(); }
function openCurrentModalIslamicReviewInStudy() { openUnifiedReviewInStudy(); }
function openCurrentModalIslamicBookPage() { openUnifiedReviewBookPage(); }

// =========================================================================
// المحرك الموحد لمعارض الرسوم التوضيحية وعارض اللوحات (الفيزياء، الكيمياء، الأحياء)
// =========================================================================
const DIAGRAM_MODAL_CONFIGS = (() => {
  const specs = {
    math: {
      galleryIcon: '📐',
      viewerIcon: '📐',
      galleryTitle: 'معرض الرسوم الهندسية والبيانية للرياضيات (17 لوحة)',
      gallerySubtitle: 'رسوم متجهية هندسية وإحداثية وإحصائية تغطي فصول المنهج • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'الرسم الهندسي والبياني',
      viewerSubPrefix: 'منهج الرياضيات للصف الثاني المتوسط • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 الشرح الهندسي والمفهوم الرياضي:',
      formulaIcon: '📐',
      formulaLabel: 'القانون والمعادلة:',
      categories: [
        ['all', 'كل الرسوم (17)'],
        ['الهندسة والقياس', 'الهندسة والقياس'],
        ['المجسمات والأشكال المركبة', 'المجسمات والأشكال المركبة'],
        ['الهندسة الإحداثية', 'الهندسة الإحداثية'],
        ['التحويلات الهندسية', 'التحويلات الهندسية'],
        ['الإحصاء والاحتمالات', 'الإحصاء والاحتمالات']
      ]
    },
    physics: {
      galleryIcon: '🎨',
      viewerIcon: '🔬',
      galleryTitle: 'معرض بنك الرسوم واللوحات التوضيحية للفيزياء (15 لوحة)',
      gallerySubtitle: 'رسوم بيانية متجهة عالية الدقة تغطي كافة فصول المنهج • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'الرسم التوضيحي الفيزيائي',
      viewerSubPrefix: 'منهج الفيزياء للصف الثاني المتوسط • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 الشرح العلمي والتفسير الفيزيائي:',
      formulaIcon: '📐',
      formulaLabel: 'القانون والمعادلة الرياضية:',
      categories: [
        ['all', 'كل الرسوم (15)'],
        ['الحركة والقياس', 'الحركة والقياس'],
        ['قوانين الحركة', 'قوانين الحركة والجاذبية'],
        ['الشغل والقدرة والطاقة', 'الشغل والطاقة'],
        ['الآلات البسيطة', 'الآلات والعتلات'],
        ['الحركة الموجية والصوت', 'الموجات والصوت'],
        ['الضوء والبصريات', 'الضوء والبصريات']
      ]
    },
    chemistry: {
      galleryIcon: '🎨',
      viewerIcon: '🧪',
      galleryTitle: 'معرض بنك الرسوم واللوحات التوضيحية للكيمياء (16 لوحة)',
      gallerySubtitle: 'رسوم متجهية دقيقة تغطي كافة فصول المنهج • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'الرسم التوضيحي الكيميائي',
      viewerSubPrefix: 'منهج الكيمياء للصف الثاني المتوسط • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 الشرح العلمي والتفسير الكيميائي:',
      formulaIcon: '⚗️',
      formulaLabel: 'الصيغة / المعادلة الكيميائية:',
      categories: [
        ['all', 'كل الرسوم (16)'],
        ['البناء الذري والترابط', 'البناء الذري والترابط'],
        ['المركبات وقوى الجذب', 'المركبات وقوى الترابط'],
        ['الصيغ والمعادلات والتفاعلات', 'الصيغ والتفاعلات'],
        ['المحاليل والذوبان', 'المحاليل والذوبان'],
        ['الحوامض والقواعد', 'الحوامض والقواعد'],
        ['الدلائل والأملاح والـ pH', 'الدلائل والأملاح والـ pH']
      ]
    },
    g5_science: {
    key: 'g5_science',
    currId: 501,
    icon: '🌱',
    title: 'مركز الحلول النموذجية لمراجعات الوحدة الأولى — علوم الخامس الابتدائي',
    subtitle: 'الصف الخامس الابتدائي (الوحدة الأولى: التصنيف والتنوع • فصلان • 6 دروس • وحدة تجريبية) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 50101,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: false,
    usePhysicsMath: false,
    itemTypeLabel: 'الفصل',
    theme: {
      primary: '#059669',
      darkText: '#064e3b',
      accentText: '#047857',
      lightBg: '#ecfdf5',
      softBg: '#d1fae5',
      border: '#6ee7b7',
      cardBorder: '#6ee7b7',
      solBg: '#f0fdf4',
      solText: '#064e3b',
      gradient: 'linear-gradient(135deg, #059669, #0d9488)',
      shadowRgba: 'rgba(5,150,105,0.28)'
    },
    getMetaList: () => (window.G5_SCIENCE_CHAPTER_REVIEWS || []).map(m => ({
      ...m,
      itemKey: m.unitId || m.chapterId,
      chapterNum: m.chapterNum,
      primaryLessonId: m.primaryLessonId
    })),
    getCurriculum: () => window.G5_SCIENCE_CURRICULUM || []
  },
  g5_math: {
    key: 'g5_math',
    currId: 502,
    icon: '📐',
    title: 'مركز الحلول النموذجية لمراجعات الفصول العشرة — رياضيات الخامس الابتدائي',
    subtitle: 'الصف الخامس الابتدائي (كتاب التلميذ 198 ص + كتاب التمرينات 54 ص • 10 فصول • 60 درساً) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 50201,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: false,
    usePhysicsMath: true,
    itemTypeLabel: 'الفصل',
    theme: {
      primary: '#2563eb',
      darkText: '#1e3a8a',
      accentText: '#1d4ed8',
      lightBg: '#eff6ff',
      softBg: '#dbeafe',
      border: '#93c5fd',
      cardBorder: '#93c5fd',
      solBg: '#eff6ff',
      solText: '#1e3a8a',
      gradient: 'linear-gradient(135deg, #2563eb, #0284c7)',
      shadowRgba: 'rgba(37,99,235,0.28)'
    },
    getMetaList: () => (window.G5_MATH_CHAPTER_REVIEWS || []).map(m => ({
      ...m,
      itemKey: m.unitId || m.chapterId,
      chapterNum: m.chapterNum,
      primaryLessonId: m.primaryLessonId
    })),
    getCurriculum: () => window.G5_MATH_CURRICULUM || []
  },
  g5_english: {
    key: 'g5_english',
    currId: 503,
    icon: '📘',
    title: 'مركز الحلول النموذجية لمراجعات الوحدات الثماني — إنجليزية الخامس الابتدائي',
    subtitle: 'الصف الخامس الابتدائي (English for Iraq 2024 • كتاب الطالب 132 ص + كراس النشاط 108 ص • 59 درساً) • إعداد المهندس أسامة خليل هاشم',
    mode: 'unit-exercises',
    defaultItemId: 50301,
    defaultSolutionsVisible: false,
    bookOpenMode: 'page',
    showChunkBookBtn: false,
    usePhysicsMath: false,
    itemTypeLabel: 'الوحدة',
    theme: {
      primary: '#4f46e5',
      darkText: '#312e81',
      accentText: '#4338ca',
      lightBg: '#eef2ff',
      softBg: '#e0e7ff',
      border: '#a5b4fc',
      cardBorder: '#a5b4fc',
      solBg: '#eef2ff',
      solText: '#312e81',
      gradient: 'linear-gradient(135deg, #4f46e5, #6366f1)',
      shadowRgba: 'rgba(79,70,229,0.28)'
    },
    getMetaList: () => (window.G5_ENGLISH_CHAPTER_REVIEWS || []).map(m => ({
      ...m,
      itemKey: m.unitId || m.chapterId,
      chapterNum: m.chapterNum,
      primaryLessonId: m.primaryLessonId
    })),
    getCurriculum: () => window.G5_ENGLISH_CURRICULUM || []
  },
  biology: {
      galleryIcon: '🔬',
      viewerIcon: '🧬',
      galleryTitle: 'أطلس الرسوم واللوحات التوضيحية البيولوجية الشامل',
      gallerySubtitle: '17 لوحة توضيحية علمية متجهة تغطي كافة فصول الأحياء • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'الرسم التوضيحي الحيوي',
      viewerSubPrefix: 'منهج علم الأحياء للصف الثاني المتوسط • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 الشرح العلمي والتفسير البيولوجي:',
      formulaIcon: '🧬',
      formulaLabel: 'القاعدة / المعادلة الحيوية:',
      categories: [
        ['all', 'كل الرسوم (17)'],
        ['علم التصنيف', 'علم التصنيف والممالك'],
        ['مملكة الطليعيات', 'الطليعيات والفطريات'],
        ['مملكة النباتات', 'مملكة النباتات'],
        ['مملكة الحيوانات', 'مملكة الحيوانات'],
        ['البيئة', 'البيئة ودورات العناصر']
      ]
    },
    social: {
      galleryIcon: '🗺️',
      viewerIcon: '🌍',
      galleryTitle: 'أطلس الخرائط والمخططات التفاعلية للاجتماعيات',
      gallerySubtitle: '14 خريطة ومخططاً تفاعلياً تغطي جغرافية العالم العربي وتاريخه والسيرة النبوية • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'الخريطة / المخطط التفاعلي',
      viewerSubPrefix: 'منهج الاجتماعيات للصف الثاني المتوسط • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 الخلاصة الجغرافية والتاريخية:',
      formulaIcon: '🌍',
      formulaLabel: 'المحور الأساسي:',
      categories: [
        ['all', 'كل الخرائط والمخططات (14)'],
        ['جغرافية العالم العربي', 'جغرافية العالم العربي'],
        ['المناخ والموارد المائية', 'المناخ والموارد المائية'],
        ['السكان والاقتصاد', 'السكان والاقتصاد'],
        ['تاريخ شبه الجزيرة ومكة', 'شبه الجزيرة ومكة'],
        ['السيرة النبوية والغزوات', 'السيرة النبوية والغزوات']
      ]
    },
    islamic: {
      galleryIcon: '🕌',
      viewerIcon: '🕌',
      galleryTitle: 'أطلس المخططات الإسلامية وأحكام التلاوة والفقه',
      gallerySubtitle: '12 لوحة ومخططاً تفاعلياً تغطي التلاوة والقرآن والحديث والفقه والسيرة • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'المخطط التوضيحي الإسلامي',
      viewerSubPrefix: 'منهج التربية الإسلامية للصف الثاني المتوسط • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 الخلاصة الشرعية والتربوية:',
      formulaIcon: '🕌',
      formulaLabel: 'الضابط الشرعي / التجويدي:',
      categories: [
        ['all', 'كل المخططات (12)'],
        ['أحكام التلاوة والقرآن', 'أحكام التلاوة والقرآن'],
        ['العقيدة والمعجزات', 'العقيدة والمعجزات'],
        ['الحديث الشريف والتهذيب', 'الحديث والتهذيب'],
        ['فقه العبادات', 'فقه العبادات'],
        ['السيرة النبوية والتراجم', 'السيرة النبوية والتراجم']
      ]
    },
    arabic: {
      galleryIcon: '🖋️',
      viewerIcon: '🖋️',
      galleryTitle: 'أطلس المخططات النحوية والإملائية للغة العربية',
      gallerySubtitle: '16 لوحة ومخططاً تفاعلياً شاملة لقواعد وإملاء الجزء الأول والجزء الثاني • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'المخطط النحوي التوضيحي',
      viewerSubPrefix: 'منهج اللغة العربية (الجزء الأول والثاني) • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 الخلاصة النحوية والتطبيقية:',
      formulaIcon: '🖋️',
      formulaLabel: 'القاعدة النحوية / الإملائية:',
      categories: [
        ['all', 'كل المخططات (16)'],
        ['قواعد الجزء الأول', 'قواعد الجزء الأول'],
        ['الإملاء والخط', 'الإملاء والخط'],
        ['قواعد الجزء الثاني', 'قواعد الجزء الثاني']
      ]
    },
    g5_science: {
      galleryIcon: '🌱',
      viewerIcon: '🌱',
      galleryTitle: 'أطلس الرسوم التوضيحية — علوم الخامس الابتدائي (الوحدة الأولى)',
      gallerySubtitle: '6 لوحات متجهية تغطي النباتات الزهرية واللازهرية والحيوانات الفقرية واللافقرية • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'لوحة توضيحية — علوم الخامس الابتدائي',
      viewerSubPrefix: 'علوم الصف الخامس الابتدائي (الوحدة الأولى) • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 الخلاصة العلمية للوحة:',
      formulaIcon: '🌱',
      formulaLabel: 'القاعدة / التصنيف:',
      categories: [
        ['all', 'كل اللوحات (6)'],
        ['النباتات الزهرية', 'النباتات الزهرية'],
        ['النباتات اللازهرية', 'النباتات اللازهرية'],
        ['الحيوانات الفقرية', 'الحيوانات الفقرية'],
        ['الحيوانات اللافقرية', 'الحيوانات اللافقرية'],
        ['مراجعة الوحدة الأولى', 'مراجعة الوحدة الأولى']
      ]
    },
    g5_math: {
      galleryIcon: '📐',
      viewerIcon: '📐',
      galleryTitle: 'أطلس الرسوم الهندسية والبيانية — رياضيات الخامس الابتدائي',
      gallerySubtitle: '19 لوحة متجهية تغطي الفصول العشرة كافة (الأعداد الكبيرة، العمليات، الكسور، القواسم، الهندسة، القياس، الإحصاء) • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'لوحة هندسية وبيانية — رياضيات الخامس الابتدائي',
      viewerSubPrefix: 'رياضيات الصف الخامس الابتدائي (بكتابيه) • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 الخلاصة الرياضية للوحة:',
      formulaIcon: '📐',
      formulaLabel: 'القاعدة / القانون:',
      categories: [
        ['all', 'كل اللوحات (19)'],
        ['الأعداد الكبيرة', 'الأعداد الكبيرة'],
        ['جمع الأعداد الكبيرة وطرحها', 'الجمع والطرح'],
        ['ضرب الأعداد', 'الضرب'],
        ['قسمة الأعداد', 'القسمة'],
        ['الكسور العشرية', 'الكسور العشرية'],
        ['العمليات على الكسور', 'العمليات على الكسور'],
        ['القواسم والمضاعفات', 'القواسم والمضاعفات'],
        ['الهندسة', 'الهندسة'],
        ['القياس', 'القياس'],
        ['الإحصاء والاحتمالات', 'الإحصاء والاحتمالات']
      ]
    },
    g5_english: {
      galleryIcon: '📘',
      viewerIcon: '📘',
      galleryTitle: 'أطلس المخططات والبطاقات المتجهية — إنجليزية الخامس الابتدائي',
      gallerySubtitle: '18 لوحة متجهية تغطي الوحدات الثماني كافة (الدول، الساعة، المضارع، الرياضة، الطعام، المتاجر، الطقس، الجمع والتنقيط) • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'مخطط / بطاقة تعليمية — إنجليزية الخامس الابتدائي',
      viewerSubPrefix: 'اللغة الإنجليزية للصف الخامس الابتدائي (English for Iraq 2024) • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 الخلاصة اللغوية للوحة:',
      formulaIcon: '📘',
      formulaLabel: 'القاعدة / الصيغة (Formula):',
      categories: [
        ['all', 'كل اللوحات (18)'],
        ['Unit 1: Where are you from?', 'Unit 1'],
        ['Unit 2: Routines and animals', 'Unit 2'],
        ['Unit 3: Sports', 'Unit 3'],
        ['Unit 4: Revision', 'Unit 4'],
        ['Unit 5: Food and drink', 'Unit 5'],
        ['Unit 6: Where is it?', 'Unit 6'],
        ['Unit 7: Seasons and holidays', 'Unit 7'],
        ['Unit 8: Revision', 'Unit 8']
      ]
    },
    g5_arabic_reading: {
      galleryIcon: '📖',
      viewerIcon: '📖',
      galleryTitle: 'أطلس مخططات القراءة العربية — الخامس الابتدائي',
      gallerySubtitle: '37 لوحة متجهية تغطي المهارات الأربع والقصص والمحفوظات والتراث • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'مخطط تعليمي — قراءة الخامس الابتدائي',
      viewerSubPrefix: 'القراءة العربية للصف الخامس الابتدائي (طبعة 17 / 2025م) • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 خلاصة اللوحة:',
      formulaIcon: '📖',
      formulaLabel: 'الخلاصة المركزة:',
      categories: [['all', 'كل اللوحات (37)']],
      categoriesFromData: true
    },
    g5_social: {
      galleryIcon: '🗺️',
      viewerIcon: '🗺️',
      galleryTitle: 'أطلس خرائط ومخططات الاجتماعيات — الخامس الابتدائي',
      gallerySubtitle: '35 لوحة ومخططاً متجهياً تغطي الجغرافية والتاريخ والحضارة والتربية الوطنية • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'خريطة/مخطط تعليمي — اجتماعيات الخامس الابتدائي',
      viewerSubPrefix: 'الاجتماعيات للصف الخامس الابتدائي (طبعة 12 / 2025م) • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 خلاصة اللوحة:',
      formulaIcon: '🗺️',
      formulaLabel: 'الخلاصة المركزة:',
      categories: [['all', 'كل اللوحات (35)']],
      categoriesFromData: true
    },
    g5_islamic: {
      galleryIcon: '🕌',
      viewerIcon: '🕌',
      galleryTitle: 'أطلس مخططات التربية الإسلامية — الخامس',
      gallerySubtitle: 'لوحات متجهية تغطي وحدات المنهج • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'مخطط تعليمي — إسلامية الخامس الابتدائي',
      viewerSubPrefix: 'القرآن الكريم والتربية الإسلامية للصف الخامس الابتدائي (طبعة 9 / 2025م) • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 خلاصة اللوحة:',
      formulaIcon: '🕌',
      formulaLabel: 'الخلاصة المركزة:',
      categories: [['all', 'كل اللوحات']],
      categoriesFromData: true
    },
    g5_arabic_grammar: {
      galleryIcon: '🖋️',
      viewerIcon: '🖋️',
      galleryTitle: 'أطلس المخططات النحوية والإعرابية — قواعد الخامس الابتدائي',
      gallerySubtitle: '27 لوحة متجهية تغطي الموضوعات الإحدى عشرة والجدول الذهبي لعلامات الإعراب وخطوات الإعراب الخمس • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'مخطط نحوي — قواعد الخامس الابتدائي',
      viewerSubPrefix: 'قواعد اللغة العربية للصف الخامس الابتدائي (طبعة 17 / 2025م) • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 الخلاصة النحوية للوحة:',
      formulaIcon: '🖋️',
      formulaLabel: 'القاعدة الإعرابية:',
      categories: [
        ['all', 'كل اللوحات (27)'],
        ['مقدمة وخارطة الكتاب', 'خارطة الكتاب'],
        ['أقسام الفعل', 'أقسام الفعل'],
        ['الفاعل', 'الفاعل'],
        ['المفعول به', 'المفعول به'],
        ['المبتدأ والخبر', 'المبتدأ والخبر'],
        ['كان وأخواتها', 'كان وأخواتها'],
        ['إنّ وكأنّ', 'إنّ وكأنّ'],
        ['الجار والمجرور', 'الجار والمجرور'],
        ['الاسم المثنى', 'المثنى'],
        ['جمع المذكر السالم', 'المذكر السالم'],
        ['جمع المؤنث السالم', 'المؤنث السالم'],
        ['العطف', 'العطف']
      ]
    },
    english: {
      galleryIcon: '📘',
      viewerIcon: '📘',
      galleryTitle: 'أطلس المخططات والبطاقات المتجهية للغة الإنجليزية',
      gallerySubtitle: '18 لوحة وبطاقة متجهية تغطي الأزمنة والقواعد والوظائف وقصص جاد وجوني • إعداد المهندس أسامة خليل هاشم',
      viewerDefaultTitle: 'المخطط / البطاقة التفاعلية للغة الإنجليزية',
      viewerSubPrefix: 'منهج اللغة الإنجليزية (English for Iraq) • إعداد المهندس أسامة خليل هاشم',
      summaryLabel: '💡 الخلاصة اللغوية والتطبيقية:',
      formulaIcon: '📘',
      formulaLabel: 'القاعدة / الصيغة (Formula):',
      categories: [
        ['all', 'كل اللوحات والبطاقات (18)'],
        ['الأزمنة الإنجليزية', '⏱️ الأزمنة (6)'],
        ['القواعد والوظائف', '📘 القواعد والوظائف (6)'],
        ['قصص جاد وجوني', '📖 قصص جاد وجوني (6)']
      ]
    }
  };

  const regByKey = typeof SUBJECT_REGISTRY_BY_KEY !== 'undefined' ? SUBJECT_REGISTRY_BY_KEY : {};
  return Object.fromEntries(
    Object.entries(specs).map(([key, cfg]) => {
      const reg = regByKey[key];
      const c = (reg && reg.colors) || {};
      const gKey = reg && reg.diagramsGlobalKey;
      return [key, {
        ...cfg,
        key,
        accentColor: c.accent || '#4f46e5',
        badgeBg: c.tabBadgeBg || c.soft || '#eef2ff',
        badgeText: c.tabBadgeText || c.accentText || '#3730a3',
        getList: () => (gKey && window[gKey]) || []
      }];
    })
  );
})();

let activeDiagramsSubjectKey = 'physics';
let activeDiagramsFilter = 'all';
let currentUnifiedDiagramZoom = 1;
let diagramsRenderToken = 0;

async function openDiagramViewerModal(subjectKey, diagId) {
  const cfg = DIAGRAM_MODAL_CONFIGS[subjectKey];
  if (!cfg) return;

  const reqToken = ++diagramsRenderToken;
  const modal = document.getElementById('diagramViewerModal');
  const iconEl = document.getElementById('diagramViewerModalIcon');
  const titleEl = document.getElementById('diagramViewerModalTitle');
  const subEl = document.getElementById('diagramViewerModalSubtitle');
  const svgWrap = document.getElementById('diagramViewerSvgWrapper');
  const infoWrap = document.getElementById('diagramViewerInfoWrapper');

  if (!modal) return;
  modal.setAttribute('aria-label', cfg.viewerDefaultTitle);
  if (iconEl) iconEl.innerText = cfg.viewerIcon;
  if (titleEl) titleEl.innerText = cfg.viewerDefaultTitle;
  if (subEl) {
    subEl.innerText = cfg.viewerSubPrefix;
    subEl.style.color = cfg.accentColor;
  }

  if (!CurriculumLoader.isDiagramsLoaded(subjectKey)) {
    if (svgWrap) svgWrap.innerHTML = CurriculumLoader.renderLoadingHTML(cfg.viewerDefaultTitle);
    if (infoWrap) infoWrap.innerHTML = '';
    modal.classList.remove('hidden');
    const ok = await CurriculumLoader.ensureDiagramsLoaded(subjectKey);
    if (reqToken !== diagramsRenderToken) return;
    if (!ok) {
      if (svgWrap) svgWrap.innerHTML = CurriculumLoader.renderErrorHTML(cfg.viewerDefaultTitle, `openDiagramViewerModal('${subjectKey}', '${diagId}')`);
      return;
    }
  }

  const list = cfg.getList();
  const diag = list.find(d => d.id === diagId);
  if (!diag) return;

  if (titleEl) titleEl.innerHTML = isScientificFormulaCurriculum(cfg.currId) ? formatPhysicsMath(escapeHtml(diag.title)) : escapeHtml(diag.title);
  if (subEl) subEl.innerText = `${diag.category} • ${cfg.viewerSubPrefix}`;

  currentUnifiedDiagramZoom = 1;
  if (svgWrap) {
    const scopedSvg = window.InlineDiagramEngine ? window.InlineDiagramEngine.scopeSvgIds(diag.svg) : diag.svg;
    svgWrap.innerHTML = `
      <div id="unifiedDiagramZoomTarget" style="display: inline-block; width: 100%; max-width: 760px; transition: transform 0.2s ease; transform-origin: top center; margin: 0 auto;">
        ${scopedSvg}
      </div>
    `;
  }

  if (infoWrap) {
    const useMathFmt = isScientificFormulaCurriculum(cfg.currId) && typeof formatPhysicsMath === 'function';
    const fmtDiag = (s) => useMathFmt ? formatPhysicsMath(s) : s;
    const isRtlForm = subjectKey !== 'english' && ((isScientificFormulaCurriculum(cfg.currId) && /^[^A-Za-z\u0370-\u03FF\u0600-\u06FF]*[\u0600-\u06FF]/.test(diag.formula || '')) || subjectKey === 'arabic' || subjectKey === 'islamic' || subjectKey === 'g5_islamic' || subjectKey === 'social' || subjectKey === 'g5_social' || (/[\u0600-\u06FF]{2,}/.test(diag.formula || '') && !/[=→⇌]/.test(diag.formula || '')));
    infoWrap.innerHTML = `
      <div class="diagram-viewer-summary" style="background: #f0fdf4; border-right: 4px solid ${cfg.accentColor}; padding: 0.6rem 0.85rem; border-radius: 6px; font-size: 0.84rem; color: #064e3b; margin-bottom: 0.5rem; line-height: 1.6;">
        <strong>${cfg.summaryLabel}</strong> ${fmtDiag(diag.summary)}
      </div>
      ${diag.formula ? `
        <div class="diagram-viewer-formula" style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 0.5rem 0.85rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
          <span style="font-size: 1.1rem;">${cfg.formulaIcon}</span>
          <strong style="font-size: 0.85rem; color: #1d4ed8;">${cfg.formulaLabel}</strong>
          <span dir="${isRtlForm ? 'rtl' : 'ltr'}" style="font-size: 0.85rem; font-weight: 800; color: #1e40af;">${fmtDiag(diag.formula)}</span>
        </div>
      ` : ''}
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 0.5rem;">
        ${(diag.keyPoints || []).map(pt => `
          <div class="diagram-viewer-keypoint" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 0.45rem 0.75rem; font-size: 0.78rem; color: #334155; line-height: 1.5;">
            <span style="color: ${cfg.accentColor}; font-weight: 800;">✔️</span> ${fmtDiag(pt)}
          </div>
        `).join('')}
      </div>
    `;
  }

  modal.classList.remove('hidden');
}

function openCustomDiagramViewerModal(diag) {
  if (!diag || !diag.svg) return;
  const subjectKey = diag.subjectKey || 'math';
  const cfg = DIAGRAM_MODAL_CONFIGS[subjectKey] || DIAGRAM_MODAL_CONFIGS.math;
  const modal = document.getElementById('diagramViewerModal');
  const iconEl = document.getElementById('diagramViewerModalIcon');
  const titleEl = document.getElementById('diagramViewerModalTitle');
  const subEl = document.getElementById('diagramViewerModalSubtitle');
  const svgWrap = document.getElementById('diagramViewerSvgWrapper');
  const infoWrap = document.getElementById('diagramViewerInfoWrapper');
  if (!modal) return;

  modal.setAttribute('aria-label', diag.title || cfg.viewerDefaultTitle);
  if (iconEl) iconEl.innerText = cfg.viewerIcon;
  if (titleEl) titleEl.innerHTML = isScientificFormulaCurriculum(cfg.currId) ? formatPhysicsMath(escapeHtml(diag.title || cfg.viewerDefaultTitle)) : escapeHtml(diag.title || cfg.viewerDefaultTitle);
  if (subEl) {
    subEl.innerText = `${diag.category || 'رسم توضيحي مخصص'} • ${cfg.viewerSubPrefix}`;
    subEl.style.color = cfg.accentColor;
  }

  currentUnifiedDiagramZoom = 1;
  if (svgWrap) {
    const scopedSvg = window.InlineDiagramEngine ? window.InlineDiagramEngine.scopeSvgIds(diag.svg) : diag.svg;
    svgWrap.innerHTML = `
      <div id="unifiedDiagramZoomTarget" style="display: inline-block; width: 100%; max-width: 760px; transition: transform 0.2s ease; transform-origin: top center; margin: 0 auto;">
        ${scopedSvg}
      </div>
    `;
  }

  if (infoWrap) {
    const fmtDiag = (s) => (typeof formatPhysicsMath === 'function') ? formatPhysicsMath(s) : s;
    const isRtlCustomForm = subjectKey !== 'english' && ((isScientificFormulaCurriculum(cfg.currId) && /^[^A-Za-z\u0370-\u03FF\u0600-\u06FF]*[\u0600-\u06FF]/.test(diag.formula || '')) || subjectKey === 'arabic' || subjectKey === 'islamic' || subjectKey === 'g5_islamic' || subjectKey === 'social' || subjectKey === 'g5_social' || (/[\u0600-\u06FF]{2,}/.test(diag.formula || '') && !/[=→⇌]/.test(diag.formula || '')));
    infoWrap.innerHTML = `
      ${diag.summary ? `
        <div class="diagram-viewer-summary" style="background: #f0fdf4; border-right: 4px solid ${cfg.accentColor}; padding: 0.6rem 0.85rem; border-radius: 6px; font-size: 0.84rem; color: #064e3b; margin-bottom: 0.5rem; line-height: 1.6;">
          <strong>${cfg.summaryLabel}</strong> ${fmtDiag(diag.summary)}
        </div>
      ` : ''}
      ${diag.formula ? `
        <div class="diagram-viewer-formula" style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 0.5rem 0.85rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
          <span style="font-size: 1.1rem;">${cfg.formulaIcon}</span>
          <strong style="font-size: 0.85rem; color: #1d4ed8;">${cfg.formulaLabel}</strong>
          <span dir="${isRtlCustomForm ? 'rtl' : 'ltr'}" style="font-size: 0.85rem; font-weight: 800; color: #1e40af;">${fmtDiag(escapeHtml(diag.formula))}</span>
        </div>
      ` : ''}
      ${(diag.keyPoints && diag.keyPoints.length > 0) ? `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 0.5rem;">
          ${diag.keyPoints.map(pt => `
            <div class="diagram-viewer-keypoint" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 0.45rem 0.75rem; font-size: 0.78rem; color: #334155; line-height: 1.5;">
              <span style="color: ${cfg.accentColor}; font-weight: 800;">✔️</span> ${fmtDiag(pt)}
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;
  }

  modal.classList.remove('hidden');
}

function closeDiagramViewerModal() {
  const modal = document.getElementById('diagramViewerModal');
  if (modal) modal.classList.add('hidden');
}

function zoomUnifiedDiagram(delta) {
  currentUnifiedDiagramZoom = Math.max(0.6, Math.min(2.5, currentUnifiedDiagramZoom + delta));
  const target = document.getElementById('unifiedDiagramZoomTarget');
  if (target) target.style.transform = `scale(${currentUnifiedDiagramZoom})`;
}

function resetUnifiedDiagramZoom() {
  currentUnifiedDiagramZoom = 1;
  const target = document.getElementById('unifiedDiagramZoomTarget');
  if (target) target.style.transform = 'scale(1)';
}

function renderDiagramsGalleryTabs(subjectKey, cfg, tabsEl) {
  if (tabsEl) {
    const anatomyListForSub = window.InteractiveAnatomyEngine
      ? window.InteractiveAnatomyEngine.getForSubject(subjectKey)
      : (window.CurriculumLoader && typeof window.CurriculumLoader.getAnatomyMetaForSubject === 'function'
          ? window.CurriculumLoader.getAnatomyMetaForSubject(subjectKey)
          : []);
    const categories = cfg.categoriesFromData
      ? [['all', `كل اللوحات (${cfg.getList().length})`], ...[...new Set(cfg.getList().map(d => d.category).filter(Boolean))].map(c => [c, c])]
      : cfg.categories;
    const catsWithAnatomy = anatomyListForSub.length > 0
      ? [...categories, ['__anatomy__', `🧩 المنظومات التفاعلية (${anatomyListForSub.length})`]]
      : categories;
    tabsEl.innerHTML = catsWithAnatomy.map(([cat, label]) => `
      <button type="button" aria-pressed="${activeDiagramsFilter === cat ? 'true' : 'false'}" class="btn ${activeDiagramsFilter === cat ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-unified-diagrams" data-arg="${cfg.categoriesFromData ? escapeHtml(cat) : cat}">${cfg.categoriesFromData ? escapeHtml(label) : label}</button>
    `).join('');
  }
}

async function openDiagramsGalleryModal(subjectKey, filterCat = 'all') {
  const cfg = DIAGRAM_MODAL_CONFIGS[subjectKey];
  if (!cfg) return;

  const reqToken = ++diagramsRenderToken;
  activeDiagramsSubjectKey = subjectKey;
  activeDiagramsFilter = filterCat || 'all';

  const modal = document.getElementById('diagramsGalleryModal');
  const iconEl = document.getElementById('diagramsGalleryIcon');
  const titleEl = document.getElementById('diagramsGalleryTitle');
  const subEl = document.getElementById('diagramsGallerySubtitle');
  const tabsEl = document.getElementById('diagramsGalleryFilterTabs');
  const grid = document.getElementById('diagramsGalleryGrid');

  if (!modal) return;
  modal.setAttribute('aria-label', cfg.galleryTitle);
  if (iconEl) iconEl.innerText = cfg.galleryIcon;
  if (titleEl) titleEl.innerText = cfg.galleryTitle;
  if (subEl) {
    subEl.innerText = cfg.gallerySubtitle;
    subEl.style.color = cfg.accentColor;
  }

  renderDiagramsGalleryTabs(subjectKey, cfg, tabsEl);

  modal.classList.remove('hidden');

  if (!CurriculumLoader.isDiagramsLoaded(subjectKey)) {
    if (grid) grid.innerHTML = CurriculumLoader.renderLoadingHTML(cfg.galleryTitle);
    const ok = await CurriculumLoader.ensureDiagramsLoaded(subjectKey);
    if (reqToken !== diagramsRenderToken) return;
    if (!ok) {
      if (grid) grid.innerHTML = CurriculumLoader.renderErrorHTML(cfg.galleryTitle, `openDiagramsGalleryModal('${subjectKey}', '${activeDiagramsFilter}')`);
      return;
    }
  }

  if (cfg.categoriesFromData) renderDiagramsGalleryTabs(subjectKey, cfg, tabsEl);
  renderUnifiedDiagramsGrid();
}

function closeDiagramsGalleryModal() {
  const modal = document.getElementById('diagramsGalleryModal');
  if (modal) modal.classList.add('hidden');
}

function filterUnifiedDiagrams(cat, btn) {
  activeDiagramsFilter = cat;
  const tabs = document.querySelectorAll('#diagramsGalleryFilterTabs button');
  tabs.forEach(t => {
    t.className = 'btn btn-secondary btn-sm';
    t.setAttribute('aria-pressed', 'false');
  });
  if (btn) {
    btn.className = 'btn btn-primary btn-sm';
    btn.setAttribute('aria-pressed', 'true');
  }
  renderUnifiedDiagramsGrid();
}

function renderUnifiedDiagramsGrid() {
  const cfg = DIAGRAM_MODAL_CONFIGS[activeDiagramsSubjectKey];
  const grid = document.getElementById('diagramsGalleryGrid');
  if (!cfg || !grid) return;

  const anatomyList = window.InteractiveAnatomyEngine
    ? window.InteractiveAnatomyEngine.getForSubject(activeDiagramsSubjectKey)
    : (window.CurriculumLoader && typeof window.CurriculumLoader.getAnatomyMetaForSubject === 'function'
        ? window.CurriculumLoader.getAnatomyMetaForSubject(activeDiagramsSubjectKey)
        : []);
  if (activeDiagramsFilter === '__anatomy__') {
    if (anatomyList.length === 0) {
      grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;">لا توجد منظومات تشريحية تفاعلية لهذه المادة حالياً.</div>';
      return;
    }
    grid.innerHTML = anatomyList.map(anat => `
      <div class="anatomy-gallery-card">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.45rem;gap:0.4rem;">
            <span class="badge" style="background:#eef2ff;color:#4338ca;font-size:0.7rem;font-weight:800;">🧩 تشريح تفاعلي (3 أوضاع)</span>
            <span style="font-size:1.3rem;" aria-hidden="true">${anat.icon}</span>
          </div>
          <h4 style="margin:0 0 0.4rem 0;font-size:0.96rem;font-weight:800;line-height:1.4;">${escapeHtml(anat.title)}</h4>
          <p style="margin:0 0 0.6rem 0;font-size:0.79rem;color:var(--slate-500);line-height:1.55;">${escapeHtml(anat.subtitle)}</p>
          <div style="font-size:0.74rem;color:var(--slate-600);margin-bottom:0.65rem;">
            ✨ يضم وضع الاستكشاف بالنقر + محاكاة آلية العمل والخطوات + اختبار تحديد الأجزاء.
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-action="open-interactive-anatomy" data-arg="${anat.id}" style="width:100%;font-weight:800;">
          🧩 تشغيل التشريح التفاعلي الكامل
        </button>
      </div>
    `).join('');
    return;
  }

  const fullList = cfg.getList();
  const list = fullList.filter(d => {
    if (activeDiagramsFilter === 'all') return true;
    if (!d.category) return false;
    if (activeDiagramsSubjectKey === 'biology' && activeDiagramsFilter === 'مملكة الطليعيات') {
      return d.category.includes('الطليعيات') || d.category.includes('الفطريات');
    }
    return d.category.includes(activeDiagramsFilter);
  });

  if (list.length === 0 && anatomyList.length === 0) {
    grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;">لا توجد رسوم في هذا القسم.</div>';
    return;
  }

  const featuredAnatomyHtml = (activeDiagramsFilter === 'all' && anatomyList.length > 0) ? `
    <div class="anatomy-gallery-featured-box">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.6rem;">
        <div style="font-weight:800;font-size:0.9rem;color:var(--primary);">🧩 المنظومات التشريحية التفاعلية (Interactive Anatomy)</div>
        <span style="font-size:0.74rem;color:var(--slate-600);font-weight:700;">انقر لتجربة النماذج الحية والاختبار المباشر</span>
      </div>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
        ${anatomyList.map(anat => `
          <button type="button" class="btn btn-primary btn-sm" data-action="open-interactive-anatomy" data-arg="${anat.id}" style="font-size:0.78rem;font-weight:700;">
            ${anat.icon} ${escapeHtml(anat.title)}
          </button>
        `).join('')}
      </div>
    </div>
  ` : '';

  const useGridMathFmt = isScientificFormulaCurriculum(cfg.currId) && typeof formatPhysicsMath === 'function';
  grid.innerHTML = featuredAnatomyHtml + list.map(diag => `
    <div class="diagram-gallery-card" style="background: white; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 0.85rem; box-shadow: 0 2px 8px rgba(0,0,0,0.04); display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.45rem;">
          <span class="badge" style="background: ${cfg.badgeBg}; color: ${cfg.badgeText}; font-size: 0.7rem; font-weight: 800;">${diag.category}</span>
          <button type="button" class="btn btn-secondary btn-sm" data-action="open-diagram-viewer" data-subject="${cfg.key}" data-id="${diag.id}" style="font-size: 0.7rem; padding: 0.15rem 0.5rem; color: ${cfg.accentColor};">
            🔍 تكبير
          </button>
        </div>
        <h4 style="margin: 0 0 0.5rem 0; font-size: 0.95rem; font-weight: 800; color: #0f172a; line-height: 1.35;">${useGridMathFmt ? formatPhysicsMath(diag.title) : diag.title}</h4>
        <div role="button" tabindex="0" aria-label="تكبير وفحص ${escapeHtml(diag.title)}" data-activate-keys="true" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; margin-bottom: 0.6rem; cursor: pointer;" data-action="open-diagram-viewer" data-subject="${cfg.key}" data-id="${diag.id}" title="انقر لتكبير الرسم">
          ${window.InlineDiagramEngine ? window.InlineDiagramEngine.scopeSvgIds(diag.svg) : diag.svg}
        </div>
        <p style="margin: 0 0 0.5rem 0; font-size: 0.77rem; color: #475569; line-height: 1.5;">${useGridMathFmt ? formatPhysicsMath(diag.summary) : diag.summary}</p>
      </div>
      <button type="button" class="btn btn-sm" data-action="open-diagram-viewer" data-subject="${cfg.key}" data-id="${diag.id}" style="background: ${cfg.accentColor}; color: white; width: 100%; font-size: 0.75rem; padding: 0.3rem 0.5rem; font-weight: 700; border: none; border-radius: 6px;">
        ${cfg.viewerIcon} فحص اللوحة والشرح الكامل
      </button>
    </div>
  `).join('');
}

// أغلفة التوافق مع دوال الرسوم التوضيحية السابقة
function openPhysicsDiagramModal(diagId) { return openDiagramViewerModal('physics', diagId); }
function closePhysicsDiagramModal() { closeDiagramViewerModal(); }
function openAllPhysicsDiagramsGallery(filterCat) { return openDiagramsGalleryModal('physics', filterCat); }
function closeAllPhysicsDiagramsGallery() { closeDiagramsGalleryModal(); }

function openChemistryDiagramModal(diagId) { return openDiagramViewerModal('chemistry', diagId); }
function closeChemistryDiagramModal() { closeDiagramViewerModal(); }
function openAllChemistryDiagramsGallery(filterCat) { return openDiagramsGalleryModal('chemistry', filterCat); }
function closeAllChemistryDiagramsGallery() { closeDiagramsGalleryModal(); }

function openBiologyDiagramModal(diagId) { return openDiagramViewerModal('biology', diagId); }
function closeBiologyDiagramModal() { closeDiagramViewerModal(); }
function openAllBiologyDiagramsGallery(filterCat) { return openDiagramsGalleryModal('biology', filterCat); }
function closeAllBiologyDiagramsModal() { closeDiagramsGalleryModal(); }

function openG5ScienceDiagramModal(diagId) { return openDiagramViewerModal('g5_science', diagId); }
function openAllG5ScienceDiagramsGallery(filterCat) { return openDiagramsGalleryModal('g5_science', filterCat); }
function openG5MathDiagramModal(diagId) { return openDiagramViewerModal('g5_math', diagId); }
function openAllG5MathDiagramsGallery(filterCat) { return openDiagramsGalleryModal('g5_math', filterCat); }
function openG5EnglishDiagramModal(diagId) { return openDiagramViewerModal('g5_english', diagId); }
function openAllG5EnglishDiagramsGallery(filterCat) { return openDiagramsGalleryModal('g5_english', filterCat); }
function openG5ArabicGrammarDiagramModal(diagId) { return openDiagramViewerModal('g5_arabic_grammar', diagId); }
function openAllG5ArabicGrammarDiagramsGallery(filterCat) { return openDiagramsGalleryModal('g5_arabic_grammar', filterCat); }
function openG5ArabicReadingDiagramModal(diagId) { return openDiagramViewerModal('g5_arabic_reading', diagId); }
function openAllG5ArabicReadingDiagramsGallery(filterCat) { return openDiagramsGalleryModal('g5_arabic_reading', filterCat); }
function openG5IslamicDiagramModal(diagId) { return openDiagramViewerModal('g5_islamic', diagId); }
function openAllG5IslamicDiagramsGallery(filterCat) { return openDiagramsGalleryModal('g5_islamic', filterCat); }
function openG5SocialDiagramModal(diagId) { return openDiagramViewerModal('g5_social', diagId); }
function openAllG5SocialDiagramsGallery(filterCat) { return openDiagramsGalleryModal('g5_social', filterCat); }

function openMathDiagramModal(diagId) { return openDiagramViewerModal('math', diagId); }
function closeMathDiagramModal() { closeDiagramViewerModal(); }
function openAllMathDiagramsGallery(filterCat) { return openDiagramsGalleryModal('math', filterCat); }
function closeAllMathDiagramsGallery() { closeDiagramsGalleryModal(); }

function openSocialDiagramModal(diagId) { return openDiagramViewerModal('social', diagId); }
function closeSocialDiagramModal() { closeDiagramViewerModal(); }
function openAllSocialDiagramsGallery(filterCat) { return openDiagramsGalleryModal('social', filterCat); }
function closeAllSocialDiagramsGallery() { closeDiagramsGalleryModal(); }

function openIslamicDiagramModal(diagId) { return openDiagramViewerModal('islamic', diagId); }
function closeIslamicDiagramModal() { closeDiagramViewerModal(); }
function openAllIslamicDiagramsGallery(filterCat) { return openDiagramsGalleryModal('islamic', filterCat); }
function closeAllIslamicDiagramsGallery() { closeDiagramsGalleryModal(); }

function openArabicDiagramModal(diagId) { return openDiagramViewerModal('arabic', diagId); }
function closeArabicDiagramModal() { closeDiagramViewerModal(); }
function openAllArabicDiagramsGallery(filterCat) { return openDiagramsGalleryModal('arabic', filterCat); }
function closeAllArabicDiagramsGallery() { closeDiagramsGalleryModal(); }

function openEnglishDiagramModal(diagId) { return openDiagramViewerModal('english', diagId); }
function closeEnglishDiagramModal() { closeDiagramViewerModal(); }
function openAllEnglishDiagramsGallery(filterCat) { return openDiagramsGalleryModal('english', filterCat); }
function closeAllEnglishDiagramsGallery() { closeDiagramsGalleryModal(); }

let anatomyLabRenderToken = 0;
let anatomyHubRenderToken = 0;

async function openInteractiveAnatomyModal(anatomyId, lessonId) {
  const hubModal = document.getElementById('anatomyHubModal');
  if (hubModal) hubModal.classList.add('hidden');
  const modal = document.getElementById('anatomyLabModal');
  const titleEl = document.getElementById('anatomyLabModalTitle');
  const bodyEl = document.getElementById('anatomyLabModalBody');
  if (!modal || !bodyEl) return;

  const reqToken = ++anatomyLabRenderToken;
  modal.classList.remove('hidden');

  if (!window.InteractiveAnatomyEngine && window.CurriculumLoader && typeof window.CurriculumLoader.ensureModuleLoaded === 'function') {
    if (titleEl) titleEl.innerText = '🧩 مختبر التشريح التفاعلي';
    bodyEl.innerHTML = window.CurriculumLoader.renderLoadingHTML('مختبر التشريح التفاعلي للمنظومات');
    const ok = await window.CurriculumLoader.ensureModuleLoaded('interactive_anatomy');
    if (reqToken !== anatomyLabRenderToken) return;
    if (!ok || !window.InteractiveAnatomyEngine) {
      const safeId = String(anatomyId || '').replace(/[^a-z0-9_]/gi, '');
      const retryArg = lessonId !== undefined && lessonId !== null ? `, ${Number(lessonId) || 0}` : '';
      bodyEl.innerHTML = window.CurriculumLoader.renderErrorHTML('مختبر التشريح التفاعلي', `openInteractiveAnatomyModal('${safeId}'${retryArg})`);
      return;
    }
  }

  if (!window.InteractiveAnatomyEngine) return;
  const model = window.InteractiveAnatomyEngine.getById(anatomyId);
  if (!model) return;
  if (titleEl) titleEl.innerText = `${model.icon} ${model.title}`;
  window.InteractiveAnatomyEngine.mount(bodyEl, anatomyId, {
    compact: false,
    showFullscreenBtn: false,
    lessonId: lessonId || null
  });
}

function closeInteractiveAnatomyModal() {
  const modal = document.getElementById('anatomyLabModal');
  const bodyEl = document.getElementById('anatomyLabModalBody');
  if (window.InteractiveAnatomyEngine && bodyEl) {
    window.InteractiveAnatomyEngine.cleanupContainerTimers(bodyEl);
    bodyEl.innerHTML = '';
  }
  if (modal) modal.classList.add('hidden');
}

// =========================================================================
// المدخل الموحّد لمختبر المنظومات التفاعلية الشامل (#anatomyHubModal) - v7.1.0
// =========================================================================
let activeAnatomyHubSubject = 'all';
let activeAnatomyHubQuery = '';

const ANATOMY_HUB_SUBJECT_ORDER = (() => {
  const keysOrder = ['g5_science', 'physics', 'math', 'chemistry', 'social', 'biology', 'arabic', 'english', 'islamic'];
  const regByKey = typeof SUBJECT_REGISTRY_BY_KEY !== 'undefined' ? SUBJECT_REGISTRY_BY_KEY : {};
  return [
    { key: 'all', label: '🌐 الكل' },
    ...keysOrder.map((key) => {
      const s = regByKey[key];
      const icon = s ? (s.diagramIcon || s.icon) : '📘';
      const labelName = s ? (s.isArabic ? 'اللغة العربية' : (s.compactLabel || s.shortName)) : key;
      return { key, label: `${icon} ${labelName}` };
    })
  ];
})();

async function openAnatomyHubModal(subjectFilter) {
  closeInteractiveAnatomyModal();
  const modal = document.getElementById('anatomyHubModal');
  if (!modal) return;

  const reqToken = ++anatomyHubRenderToken;
  if (typeof subjectFilter === 'string' && subjectFilter) {
    activeAnatomyHubSubject = subjectFilter;
  } else if (!activeAnatomyHubSubject) {
    activeAnatomyHubSubject = 'all';
  }
  activeAnatomyHubQuery = '';

  const searchEl = document.getElementById('anatomyHubSearchInput');
  if (searchEl) searchEl.value = '';

  modal.classList.remove('hidden');

  if (!window.InteractiveAnatomyEngine && window.CurriculumLoader && typeof window.CurriculumLoader.ensureModuleLoaded === 'function') {
    const gridEl = document.getElementById('anatomyHubGrid');
    const countBadge = document.getElementById('anatomyHubCountBadge');
    if (countBadge) countBadge.innerText = 'جارٍ التحميل...';
    if (gridEl) gridEl.innerHTML = `<div style="grid-column:1/-1;">${window.CurriculumLoader.renderLoadingHTML('مختبر المنظومات التفاعلية الشامل')}</div>`;
    const ok = await window.CurriculumLoader.ensureModuleLoaded('interactive_anatomy');
    if (reqToken !== anatomyHubRenderToken) return;
    if (!ok || !window.InteractiveAnatomyEngine) {
      if (gridEl) {
        const safeFilter = String(subjectFilter || '').replace(/[^a-z0-9_]/gi, '');
        gridEl.innerHTML = `<div style="grid-column:1/-1;">${window.CurriculumLoader.renderErrorHTML('مختبر المنظومات التفاعلية الشامل', `openAnatomyHubModal('${safeFilter}')`)}</div>`;
      }
      return;
    }
  }

  if (!window.InteractiveAnatomyEngine) return;
  const allModels = getAnatomyHubModels();
  if (activeAnatomyHubSubject !== 'all' && !allModels.some(m => m.subjectKey === activeAnatomyHubSubject)) {
    activeAnatomyHubSubject = 'all';
  }
  const countBadge = document.getElementById('anatomyHubCountBadge');
  if (countBadge) {
    const distinctSubs = new Set(allModels.map(m => m.subjectKey)).size;
    countBadge.innerText = allModels.length === 1
      ? 'منظومة واحدة • مادة واحدة'
      : `${allModels.length} منظومة • ${distinctSubs} مواد`;
  }

  const tabsEl = document.getElementById('anatomyHubFilterTabs');
  if (tabsEl) {
    tabsEl.innerHTML = ANATOMY_HUB_SUBJECT_ORDER.map(item => {
      const cnt = item.key === 'all'
        ? allModels.length
        : allModels.filter(m => m.subjectKey === item.key).length;
      if (item.key !== 'all' && cnt === 0) return '';
      const isAct = activeAnatomyHubSubject === item.key;
      return `
        <button type="button" role="tab" aria-selected="${isAct ? 'true' : 'false'}" class="btn ${isAct ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-anatomy-hub" data-arg="${item.key}">
          ${item.label} (${cnt})
        </button>
      `;
    }).join('');
  }

  renderAnatomyHubGrid();
}

// منظومات الصف النشط فقط: لا تظهر منظومة الخامس في الثاني المتوسط ولا العكس
function getAnatomyHubModels() {
  const gradeId = GradeRegistry.getActiveId();
  return window.InteractiveAnatomyEngine.getAll().filter(m => SubjectRegistry.getGradeIdForCurr(m.currId) === gradeId);
}

function closeAnatomyHubModal() {
  const modal = document.getElementById('anatomyHubModal');
  if (modal) modal.classList.add('hidden');
}

function filterAnatomyHubBySubject(subjectKey, btn) {
  activeAnatomyHubSubject = subjectKey || 'all';
  const tabs = document.querySelectorAll('#anatomyHubFilterTabs button');
  tabs.forEach(t => {
    t.className = 'btn btn-secondary btn-sm';
    t.setAttribute('aria-selected', 'false');
  });
  if (btn) {
    btn.className = 'btn btn-primary btn-sm';
    btn.setAttribute('aria-selected', 'true');
  }
  renderAnatomyHubGrid();
}

function onAnatomyHubSearchInput(val) {
  activeAnatomyHubQuery = String(val || '');
  renderAnatomyHubGrid();
}

function renderAnatomyHubGrid() {
  const grid = document.getElementById('anatomyHubGrid');
  if (!grid || !window.InteractiveAnatomyEngine) return;

  const allModels = getAnatomyHubModels();
  const q = activeAnatomyHubQuery.trim();
  const filtered = allModels.filter(m => {
    if (activeAnatomyHubSubject !== 'all' && m.subjectKey !== activeAnatomyHubSubject) return false;
    if (!q) return true;
    const hay = `${m.title} ${m.subtitle} ${m.subjectLabel} ${(m.keywords || []).join(' ')}`;
    if (typeof matchesNormalizedQuery === 'function') {
      return matchesNormalizedQuery(hay, q);
    }
    return hay.toLowerCase().includes(q.toLowerCase());
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--slate-500);padding:2.5rem 1rem;font-weight:700;">لا توجد منظومات مطابقة لبحثك. جرّب مسح نص البحث أو اختيار «الكل».</div>`;
    return;
  }

  grid.innerHTML = filtered.map(m => {
    const partsCount = Array.isArray(m.parts) ? m.parts.length : 0;
    const stepsCount = Array.isArray(m.steps) ? m.steps.length : 0;
    return `
      <div class="anatomy-hub-card" style="--hub-accent:${m.accent || '#4f46e5'};">
        <div>
          <div class="anatomy-hub-card-meta">
            <span class="anatomy-hub-sub-pill">${escapeHtml(m.subjectLabel)}</span>
            <span style="font-size:1.45rem;" aria-hidden="true">${m.icon}</span>
          </div>
          <h4 class="anatomy-hub-card-title">${escapeHtml(m.title)}</h4>
          <p class="anatomy-hub-card-desc">${escapeHtml(m.subtitle)}</p>
          <div class="anatomy-hub-modes-row">
            <span>🔍 ${partsCount} أجزاء</span>
            <span>⚙️ ${stepsCount} خطوات</span>
            <span>🎯 اختبر نفسك</span>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-action="open-interactive-anatomy" data-arg="${m.id}" style="width:100%;font-weight:800;">
          🧩 فتح المختبر التفاعلي
        </button>
      </div>
    `;
  }).join('');
}
