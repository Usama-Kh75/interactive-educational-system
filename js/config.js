// =========================================================================
// ثوابت النظام، المتغيرات العامة، الدوال المساعدة، وسجل المناهج الخفيف
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

const LEGACY_STORAGE_KEY = 'interactive_educational_system_v2';
const STORAGE_KEY = 'interactive_edu_state_v1';
const DEFAULT_GRADE_ID = 'g8';
const GRADE_REGISTRY = Object.freeze([
  {
    id: 'g8',
    label: 'الثاني متوسط',
    fullName: 'الصف الثاني المتوسط',
    stageLabel: 'المرحلة المتوسطة',
    icon: '🎓',
    statusBadge: 'مكتمل 100%',
    isPilot: false,
    defaultCurriculumId: 3,
    defaultGrammarMode: 'en',
    defaultExamMode: 'en',
    description: 'نظام تعليمي تفاعلي مبني على كتب وزارة التربية العراقية — 9 كتب مدرسية و347 درساً و1,251 صفحة مصوّرة.',
    colors: {
      accent: '#4f46e5',
      soft: '#eef2ff',
      border: '#c7d2fe',
      text: '#3730a3'
    }
  },
  {
    id: 'g5',
    label: 'الخامس الابتدائي',
    fullName: 'الصف الخامس الابتدائي',
    stageLabel: 'المرحلة الابتدائية',
    icon: '🌱',
    statusBadge: '7 مواد مكتملة',
    isPilot: false,
    defaultCurriculumId: 501,
    defaultGrammarMode: 'g5_sci',
    defaultExamMode: 'g5_sci',
    description: 'توسعة الصف الخامس الابتدائي — كتب العلوم (200 ص) والرياضيات بكتابيه (198 + 54 ص) والإنجليزية بكتابيه (132 + 108 ص) وقواعد اللغة العربية (84 ص) والقراءة العربية (162 ص) والقرآن الكريم والتربية الإسلامية (96 ص) والاجتماعيات (104 ص) مكتملة 100% مع عزل كامل لنتائج الثاني المتوسط.',
    colors: {
      accent: '#059669',
      soft: '#ecfdf5',
      border: '#a7f3d0',
      text: '#065f46'
    }
  }
]);
const GRADE_REGISTRY_BY_ID = Object.freeze(
  Object.fromEntries(GRADE_REGISTRY.map(g => [g.id, g]))
);

// سجل المواد الموحّد عبر الصفوف الدراسية (المصدر الوحيد للحقيقة - المرحلة 3 و 10)
const SUBJECT_REGISTRY = Object.freeze([
  {
    id: 3,
    gradeId: 'g8',
    hasScannedPages: true,
    key: 'english',
    aliases: ['3', 'en', 'english'],
    grammarMode: 'en',
    examMode: 'en',
    examBtnId: 'btnExamSubjectEn',
    navBtnClass: 'eng-btn',
    curriculaTabId: 3,
    curriculaTabClass: 'eng',
    isPrimaryGroup: true,
    isEnglish: true,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: false,
    name: 'اللغة الإنجليزية - الثاني متوسط (English for Iraq)',
    subject: 'English',
    shortName: 'اللغة الإنجليزية',
    compactLabel: 'الإنجليزية',
    navLabel: 'اللغة الإنجليزية',
    tabLabel: 'اللغة الإنجليزية',
    quizLabel: 'اللغة الإنجليزية (English for Iraq)',
    quizOptionLabel: '📘 اللغة الإنجليزية (English for Iraq)',
    searchOptionLabel: '📘 اللغة الإنجليزية',
    studyOptionLabel: '📘 اللغة الإنجليزية',
    libraryOptionLabel: '📘 اللغة الإنجليزية (English for Iraq)',
    auditName: 'اللغة الإنجليزية (English for Iraq)',
    auditShortName: 'اللغة الإنجليزية',
    flashcardsName: 'اللغة الإنجليزية',
    showcaseTitle: 'اللغة الإنجليزية - الثاني متوسط (English for Iraq)',
    bookName: "كتاب اللغة الإنجليزية (Student's Book)",
    activityBookName: 'كراس النشاط (Activity Book)',
    studyBookLabel: 'كتاب الطالب',
    grade: 'الثاني متوسط',
    status: 'approved',
    icon: '📘',
    groupIcon: '📘',
    diagramIcon: '📘',
    quickBadge: 'English',
    tabBadge: 'English',
    quickSummary: '10 وحدات • 84 درساً • 120+127 ص',
    gradeBadge: 'الصف الثاني متوسط • English for Iraq',
    metaBadge: '10 وحدات • 84 درساً • 120+127 ص',
    coverSrc: './book_images/page_1.webp',
    coverAlt: 'غلاف كتاب اللغة الإنجليزية',
    coverPagesText: '120 + 127 صفحة',
    colors: {
      accent: '#4f46e5',
      accentText: '#4338ca',
      accentDark: '#3730a3',
      soft: '#eef2ff',
      border: '#c7d2fe',
      tabBadgeBg: '#e0e7ff',
      tabBadgeText: '#4338ca'
    },
    image_folder: '',
    activity_image_folder: 'english_activity',
    defaultBookPage: 4,
    defaultBookType: 'student',
    pagesCount: 120,
    activityPagesCount: 127,
    actualDiskImages: 247,
    description: 'مبني على كتاب اللغة الإنجليزية الصادر عن وزارة التربية العراقية، متضمناً كافة الوحدات والقصص والقواعد والنصوص مع القراءة الصوتية.',
    showcaseDescription: 'منهاج تفاعلي متكامل لكتاب الطالب وكراس النشاط بالصوت البشري الفصيح، مع التتبع المتزامن جملةً بجملة، وبنك القواعد النحوية الشامل (43 قاعدة)، ونماذج الامتحانات الشاملة والشهرية وحلولها النموذجية.',
    scripts: ['curriculum_data.js'],
    globalKey: 'CURRICULUM_DATA',
    rulesKey: 'GRAMMAR_RULES',
    examsGlobalKey: 'PAST_EXAMS_DATABASE',
    diagramsScript: 'curriculum_diagrams_english.js',
    diagramsGlobalKey: 'ENGLISH_DIAGRAMS',
    diagramsLabel: 'المخططات والبطاقات المتجهية للغة الإنجليزية',
    topicCardsKey: 'TOPIC_CARDS',
    metaChaptersCount: 10,
    metaLessonsCount: 84,
    metaRulesCount: 43,
    metaQuizQuestionsCount: 80,
    grammar: {
      btnLabel: '📘 الإنجليزية (43)',
      switcherLabel: '📘 اللغة الإنجليزية (43)',
      cardBadge: '43 قاعدة',
      cardMeta: 'الأزمنة والوظائف اللغوية',
      cardTitle: 'اللغة الإنجليزية',
      sectionTitle: '💡 المرجع الشامل لقواعد اللغة الإنجليزية والوظائف اللغوية',
      sectionSubtitle: 'شرح وافٍ لكافة القواعد المقررة بالمنهج مع الصيغ النحوية، الأمثلة المنطوقة، وتدريبات الفهم الفورية.',
      searchPlaceholder: 'ابحث في القواعد والأزمنة (مثلاً: Past, Present, Future, since, passive)...'
    },
    exams: {
      btnLabel: '📘 مادة اللغة الإنجليزية (5 نماذج)',
      switcherLabel: '📘 اللغة الإنجليزية (5 نماذج)',
      cardBadge: '5 نماذج',
      cardMeta: 'شامل وفصلي + اختبار تفاعلي',
      cardTitle: 'اللغة الإنجليزية',
      focusedTitle: '📘 مركز امتحانات اللغة الإنجليزية',
      modelsCount: 5
    },
    flashcards: { promptStyle: 'english', approxCards: '1,240+' }
  },
  {
    id: 4,
    gradeId: 'g8',
    hasScannedPages: true,
    key: 'arabic',
    aliases: ['4', 'ar', 'arabic', 'arabic_p1'],
    grammarMode: 'ar',
    examMode: 'ar',
    examBtnId: 'btnExamSubjectAr',
    navBtnClass: 'ar1-btn',
    curriculaTabId: 'arabic',
    curriculaTabClass: 'arab',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: true,
    activePartNum: 1,
    isScientificFormula: false,
    name: 'اللغة العربية (الجزء الأول) - الثاني متوسط',
    subject: 'اللغة العربية',
    shortName: 'العربية (الجزء 1)',
    compactLabel: 'العربية ج1',
    navLabel: 'اللغة العربية (الجزء 1)',
    tabLabel: 'اللغة العربية',
    quizLabel: 'اللغة العربية - الجزء الأول',
    quizOptionLabel: '📙 اللغة العربية - الجزء الأول',
    searchOptionLabel: '📙 اللغة العربية - ج1',
    studyOptionLabel: '📙 العربية — الجزء الأول',
    libraryOptionLabel: '📙 اللغة العربية - الجزء الأول (136 صفحة)',
    auditName: 'اللغة العربية (الجزء الأول)',
    auditShortName: 'العربية ج1',
    flashcardsName: 'اللغة العربية (ج1)',
    showcaseTitle: 'كتاب اللغة العربية (الجزء الأول)',
    bookName: 'كتاب اللغة العربية (الجزء الأول)',
    activityBookName: null,
    studyBookLabel: 'كتاب العربية (الجزء الأول)',
    grade: 'الثاني متوسط',
    status: 'approved',
    icon: '📙',
    groupIcon: '📚',
    diagramIcon: '🖋️',
    quickBadge: 'كتاب 1',
    tabBadge: 'كتابان',
    quickSummary: '10 وحدات • 40 درساً • 136 ص',
    gradeBadge: 'الصف الثاني متوسط • الكورس الأول',
    metaBadge: '10 وحدات • 40 درساً • 136 ص',
    coverSrc: './book_images/arabic_p1/page_1.webp',
    coverAlt: 'غلاف كتاب اللغة العربية - الجزء الأول',
    coverPagesText: '136 صفحة أصلية',
    colors: {
      accent: '#059669',
      accentText: '#059669',
      accentDark: '#064e3b',
      soft: '#ecfdf5',
      border: '#a7f3d0',
      tabBadgeBg: '#d1fae5',
      tabBadgeText: '#065f46'
    },
    image_folder: 'arabic_p1',
    defaultBookPage: 1,
    defaultBookType: 'student',
    pagesCount: 136,
    activityPagesCount: null,
    actualDiskImages: 136,
    description: 'مبني على كتاب اللغة العربية (الجزء الأول) الصادر عن وزارة التربية العراقية: المطالعة والنصوص القرآنية والأدبية، قواعد اللغة العربية، الإملاء، والخط والتعبير مع القراءة الصوتية وعارض الصفحات الأصلية.',
    showcaseDescription: 'المطالعة والنصوص القرآنية والأدبية، علامات الإعراب الأصلية والفرعية، الأسماء الخمسة، الميزان الصرفي، اللازم والمتعدي، نائب الفاعل، المفعول فيه، المفعول المطلق، الحال، والاستثناء بـ إلا مع 70 بطاقة تمارين و255 سؤالاً محلولاً.',
    scripts: ['curriculum_data_arabic.js'],
    globalKey: 'ARABIC_CURRICULUM_P1',
    rulesKey: 'ARABIC_GRAMMAR_RULES',
    examsGlobalKey: 'ARABIC_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_arabic.js',
    diagramsGlobalKey: 'ARABIC_DIAGRAMS',
    diagramsLabel: 'المخططات النحوية والإملائية للغة العربية',
    topicCardsKey: 'ARABIC_TOPIC_CARDS',
    metaChaptersCount: 10,
    metaLessonsCount: 40,
    metaRulesCount: 18,
    metaQuizQuestionsCount: 90,
    grammar: {
      btnLabel: '📙 العربية (18)',
      switcherLabel: '📙 اللغة العربية (18)',
      cardBadge: '18 قاعدة',
      cardMeta: 'النحو والصرف والإملاء (الجزآن)',
      cardTitle: 'اللغة العربية',
      sectionTitle: '💡 المرجع الشامل لقواعد اللغة العربية (الجزء الأول والثاني)',
      sectionSubtitle: 'شرح وافٍ لكافة القواعد النحوية والصرفية المقررة مع الضوابط والشواهد الإعرابية.',
      searchPlaceholder: 'ابحث في القواعد النحوية والصرفية (مثلاً: الميزان الصرفي، الأسماء الخمسة، النداء، الفاعل)...'
    },
    exams: {
      btnLabel: '📙 مادة اللغة العربية (4 نماذج)',
      switcherLabel: '📙 اللغة العربية (4 نماذج)',
      cardBadge: '4 نماذج',
      cardMeta: 'القواعد والمطالعة والإملاء',
      cardTitle: 'اللغة العربية',
      focusedTitle: '📚 مركز امتحانات اللغة العربية',
      modelsCount: 4
    },
    flashcards: { promptStyle: 'concept', approxCards: '490+' }
  },
  {
    id: 5,
    gradeId: 'g8',
    hasScannedPages: true,
    key: 'arabic',
    aliases: ['5', 'arabic_p2'],
    grammarMode: 'ar',
    examMode: 'ar',
    examBtnId: 'btnExamSubjectAr',
    navBtnClass: 'ar2-btn',
    curriculaTabId: 'arabic',
    curriculaTabClass: 'arab',
    isPrimaryGroup: false,
    isEnglish: false,
    isArabic: true,
    activePartNum: 2,
    isScientificFormula: false,
    name: 'اللغة العربية (الجزء الثاني) - الثاني متوسط',
    subject: 'اللغة العربية',
    shortName: 'العربية (الجزء 2)',
    compactLabel: 'العربية ج2',
    navLabel: 'اللغة العربية (الجزء 2)',
    tabLabel: 'العربية (الجزء 2)',
    quizLabel: 'اللغة العربية - الجزء الثاني',
    quizOptionLabel: '📙 اللغة العربية - الجزء الثاني',
    searchOptionLabel: '📗 اللغة العربية - ج2',
    studyOptionLabel: '📗 العربية — الجزء الثاني',
    libraryOptionLabel: '📙 اللغة العربية - الجزء الثاني (136 صفحة)',
    auditName: 'اللغة العربية (الجزء الثاني)',
    auditShortName: 'العربية ج2',
    flashcardsName: 'اللغة العربية (ج2)',
    showcaseTitle: 'كتاب اللغة العربية (الجزء الثاني)',
    bookName: 'كتاب اللغة العربية (الجزء الثاني)',
    activityBookName: null,
    studyBookLabel: 'كتاب العربية (الجزء الثاني)',
    grade: 'الثاني متوسط',
    status: 'approved',
    icon: '📗',
    groupIcon: '📚',
    diagramIcon: '🖋️',
    quickBadge: 'كتاب 2',
    tabBadge: 'كتابان',
    quickSummary: '10 وحدات • 40 درساً • 136 ص',
    gradeBadge: 'الصف الثاني متوسط • الكورس الثاني',
    metaBadge: '10 وحدات • 40 درساً • 136 ص',
    coverSrc: './book_images/arabic_p2/page_1.webp',
    coverAlt: 'غلاف كتاب اللغة العربية - الجزء الثاني',
    coverPagesText: '136 صفحة أصلية',
    colors: {
      accent: '#16a34a',
      accentText: '#16a34a',
      accentDark: '#064e3b',
      soft: '#f0fdf4',
      border: '#bbf7d0',
      tabBadgeBg: '#dcfce7',
      tabBadgeText: '#15803d'
    },
    image_folder: 'arabic_p2',
    defaultBookPage: 1,
    defaultBookType: 'student',
    pagesCount: 136,
    activityPagesCount: null,
    actualDiskImages: 136,
    description: 'مبني على كتاب اللغة العربية (الجزء الثاني) الصادر عن وزارة التربية العراقية: نصوص الفداء والإحسان والربيع وإرادة الحياة، وقواعد النداء والاستفهام والمضارع والمثنى والجموع والمقصور والمنقوص والممدود والممنوع من الصرف.',
    showcaseDescription: 'نصوص الفداء، سورة الرحمن، نساء في القمة، الربيع، إرادة الحياة، النداء، الاستفهام، بناء المضارع، المثنى، جمع المذكر والمؤنث والتكسير، المقصور والمنقوص والممدود، والممنوع من الصرف مع 70 بطاقة تمارين و142 سؤالاً محلولاً.',
    scripts: ['curriculum_data_arabic.js'],
    globalKey: 'ARABIC_CURRICULUM_P2',
    rulesKey: 'ARABIC_GRAMMAR_RULES',
    examsGlobalKey: 'ARABIC_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_arabic.js',
    diagramsGlobalKey: 'ARABIC_DIAGRAMS',
    diagramsLabel: 'المخططات النحوية والإملائية للغة العربية',
    topicCardsKey: 'ARABIC_TOPIC_CARDS',
    metaChaptersCount: 10,
    metaLessonsCount: 40,
    metaRulesCount: 0,
    metaQuizQuestionsCount: 90,
    grammar: {
      btnLabel: '📙 العربية (18)',
      switcherLabel: '📙 اللغة العربية (18)',
      cardBadge: '18 قاعدة',
      cardMeta: 'النحو والصرف والإملاء (الجزآن)',
      cardTitle: 'اللغة العربية',
      sectionTitle: '💡 المرجع الشامل لقواعد اللغة العربية (الجزء الأول والثاني)',
      sectionSubtitle: 'شرح وافٍ لكافة القواعد النحوية والصرفية المقررة مع الضوابط والشواهد الإعرابية.',
      searchPlaceholder: 'ابحث في القواعد النحوية والصرفية (مثلاً: الميزان الصرفي، الأسماء الخمسة، النداء، الفاعل)...'
    },
    exams: {
      btnLabel: '📙 مادة اللغة العربية (4 نماذج)',
      switcherLabel: '📙 اللغة العربية (4 نماذج)',
      cardBadge: '4 نماذج',
      cardMeta: 'القواعد والمطالعة والإملاء',
      cardTitle: 'اللغة العربية',
      focusedTitle: '📚 مركز امتحانات اللغة العربية',
      modelsCount: 4
    },
    flashcards: { promptStyle: 'concept', approxCards: '380+' }
  },
  {
    id: 6,
    gradeId: 'g8',
    hasScannedPages: true,
    key: 'islamic',
    aliases: ['6', 'is', 'islamic'],
    grammarMode: 'is',
    examMode: 'is',
    examBtnId: 'btnExamSubjectIs',
    navBtnClass: 'is-btn',
    curriculaTabId: 6,
    curriculaTabClass: 'islamic',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: false,
    name: 'التربية الإسلامية - الثاني متوسط',
    subject: 'التربية الإسلامية',
    shortName: 'التربية الإسلامية',
    compactLabel: 'الإسلامية',
    navLabel: 'التربية الإسلامية',
    tabLabel: 'التربية الإسلامية',
    quizLabel: 'التربية الإسلامية وأحكام التلاوة',
    quizOptionLabel: '🕌 التربية الإسلامية وأحكام التلاوة',
    searchOptionLabel: '🕌 التربية الإسلامية',
    studyOptionLabel: '🕌 التربية الإسلامية',
    libraryOptionLabel: '🕌 التربية الإسلامية (120 صفحة)',
    auditName: 'التربية الإسلامية والقرآن الكريم',
    auditShortName: 'التربية الإسلامية',
    flashcardsName: 'التربية الإسلامية',
    showcaseTitle: 'التربية الإسلامية والقرآن الكريم - الثاني متوسط',
    bookName: 'كتاب التربية الإسلامية',
    activityBookName: null,
    studyBookLabel: 'كتاب التربية الإسلامية',
    grade: 'الثاني متوسط',
    status: 'approved',
    icon: '🕌',
    groupIcon: '🕌',
    diagramIcon: '🕌',
    quickBadge: 'وفق الكتاب',
    tabBadge: '120 ص',
    quickSummary: '6 وحدات • 31 درساً • 120 ص',
    gradeBadge: 'الصف الثاني متوسط • وفق كتاب الوزارة',
    metaBadge: '6 وحدات • 31 درساً • 120 ص',
    coverSrc: './book_images/islamic/page_1.webp',
    coverAlt: 'غلاف كتاب التربية الإسلامية',
    coverPagesText: '120 صفحة أصلية',
    colors: {
      accent: '#0d9488',
      accentText: '#0d9488',
      accentDark: '#115e59',
      soft: '#f0fdfa',
      border: '#99f6e4',
      tabBadgeBg: '#ccfbf1',
      tabBadgeText: '#0f766e'
    },
    image_folder: 'islamic',
    defaultBookPage: 4,
    defaultBookType: 'student',
    pagesCount: 120,
    activityPagesCount: null,
    actualDiskImages: 120,
    description: 'مبني على كتاب التربية الإسلامية الصادر عن وزارة التربية العراقية: أحكام التلاوة والمد العارض للسكون، السور الكريمة (النبأ، القيامة، المزمل، الجمعة، والصف)، الأحاديث النبوية، العقيدة والمعجزات، فقه الصلاة والجماعة والليل والآيات والصوم والسجود، السيرة النبوية والتراجم، ومكارم الأخلاق والتهذيب.',
    showcaseDescription: 'أحكام التلاوة والمد العارض للسكون، السور الكريمة (النبأ، القيامة، المزمل، الجمعة، الصف)، الأحاديث النبوية الشريفة، العقيدة والمعجزات، فقه الصلاة والصوم، السيرة النبوية والتراجم، ومكارم الأخلاق والتهذيب.',
    scripts: ['curriculum_data_islamic.js'],
    globalKey: 'ISLAMIC_CURRICULUM',
    rulesKey: 'ISLAMIC_RULES',
    examsGlobalKey: 'ISLAMIC_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_islamic.js',
    diagramsGlobalKey: 'ISLAMIC_DIAGRAMS',
    diagramsLabel: 'المخططات التوضيحية للتربية الإسلامية',
    topicCardsKey: 'ISLAMIC_TOPIC_CARDS',
    metaChaptersCount: 6,
    metaLessonsCount: 31,
    metaRulesCount: 15,
    metaQuizQuestionsCount: 60,
    grammar: {
      btnLabel: '🕌 الإسلامية (15)',
      switcherLabel: '🕌 التربية الإسلامية (15)',
      cardBadge: '15 حكماً',
      cardMeta: 'التلاوة والعقيدة والفقه والآداب',
      cardTitle: 'التربية الإسلامية',
      sectionTitle: '🕌 المرجع الشامل لأحكام التلاوة والضوابط الشرعية',
      sectionSubtitle: 'المرجع الوافي لأحكام التلاوة والتجويد، العقيدة، الحديث الشريف، الفقه، والآداب المقررة في منهج التربية الإسلامية.',
      searchPlaceholder: 'ابحث في أحكام التلاوة والآداب والقواعد الفقهية (مثلاً: المد العارض، الصلاة، المعجزة)...'
    },
    exams: {
      btnLabel: '🕌 مادة التربية الإسلامية (4 نماذج)',
      switcherLabel: '🕌 التربية الإسلامية (4 نماذج)',
      cardBadge: '4 نماذج',
      cardMeta: 'القرآن والحديث والفقه والسيرة',
      cardTitle: 'التربية الإسلامية',
      focusedTitle: '🕌 مركز امتحانات التربية الإسلامية',
      modelsCount: 4
    },
    flashcards: { promptStyle: 'concept', approxCards: '240+' }
  },
  {
    id: 7,
    gradeId: 'g8',
    hasScannedPages: true,
    key: 'physics',
    aliases: ['7', 'phy', 'physics'],
    grammarMode: 'phy',
    examMode: 'phy',
    examBtnId: 'btnExamSubjectPhy',
    navBtnClass: 'phy-btn',
    curriculaTabId: 7,
    curriculaTabClass: 'physics',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: true,
    name: 'الفيزياء - الثاني متوسط',
    subject: 'الفيزياء',
    shortName: 'الفيزياء',
    compactLabel: 'الفيزياء',
    navLabel: 'الفيزياء',
    tabLabel: 'الفيزياء',
    quizLabel: 'مادة الفيزياء',
    quizOptionLabel: '⚛️ مادة الفيزياء (6 فصول)',
    searchOptionLabel: '⚛️ الفيزياء',
    studyOptionLabel: '⚛️ الفيزياء',
    libraryOptionLabel: '⚛️ الفيزياء (88 صفحة)',
    auditName: 'الفيزياء - الثاني متوسط',
    auditShortName: 'الفيزياء',
    flashcardsName: 'الفيزياء',
    showcaseTitle: 'الفيزياء - الصف الثاني المتوسط',
    bookName: 'كتاب الفيزياء (الصف الثاني المتوسط)',
    activityBookName: null,
    studyBookLabel: 'كتاب الفيزياء',
    grade: 'الثاني متوسط',
    status: 'approved',
    icon: '⚛️',
    groupIcon: '⚛️',
    diagramIcon: '⚛️',
    quickBadge: 'وفق الكتاب',
    tabBadge: '88 ص',
    quickSummary: '3 وحدات • 6 فصول • 88 ص',
    gradeBadge: 'الصف الثاني متوسط • 3 وحدات',
    metaBadge: '6 فصول • 20 درساً • 88 ص',
    coverSrc: './book_images/physics/page_1.webp',
    coverAlt: 'غلاف كتاب الفيزياء',
    coverPagesText: '88 صفحة أصلية',
    colors: {
      accent: '#0284c7',
      accentText: '#0284c7',
      accentDark: '#075985',
      soft: '#f0f9ff',
      border: '#7dd3fc',
      tabBadgeBg: '#e0f2fe',
      tabBadgeText: '#0369a1'
    },
    image_folder: 'physics',
    defaultBookPage: 5,
    defaultBookType: 'student',
    pagesCount: 88,
    activityPagesCount: null,
    actualDiskImages: 88,
    description: 'مبني على كتاب الفيزياء الصادر عن وزارة التربية العراقية: الحركة والقوة، قوانين الحركة لنيوتن والجاذبية، الشغل والقدرة والطاقة، الآلات البسيطة والعتلات، الحركة الموجية والصوت، والضوء والمرايا والعدسات مع القراءة الصوتية وعارض الصفحات الأصلية.',
    showcaseDescription: 'الحركة والقوة، قوانين نيوتن والجاذبية، الشغل والقدرة والطاقة، الآلات البسيطة والعتلات، الحركة الموجية والصوت والصدى، والضوء والمرايا والعدسات مع 60 بطاقة تمارين و259 مسألة محلولة و15 لوحة علمية متجهة.',
    scripts: ['curriculum_data_physics.js'],
    globalKey: 'PHYSICS_CURRICULUM',
    rulesKey: 'PHYSICS_RULES',
    examsGlobalKey: 'PHYSICS_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_physics.js',
    diagramsGlobalKey: 'PHYSICS_DIAGRAMS',
    diagramsLabel: 'رسوم الفيزياء التوضيحية',
    topicCardsKey: 'PHYSICS_TOPIC_CARDS',
    metaChaptersCount: 6,
    metaLessonsCount: 20,
    metaRulesCount: 18,
    metaQuizQuestionsCount: 60,
    grammar: {
      btnLabel: '⚛️ الفيزياء (18)',
      switcherLabel: '⚛️ الفيزياء (18)',
      cardBadge: '18 قانوناً',
      cardMeta: 'الحركة، الشغل، الآلات، الصوت والضوء',
      cardTitle: 'الفيزياء',
      sectionTitle: '⚛️ المرجع الشامل لقوانين ومفاهيم الفيزياء (الصف الثاني المتوسط)',
      sectionSubtitle: 'المرجع الأساسي لقوانين الحركة والقوة، الشغل والقدرة والطاقة، الآلات البسيطة، الموجات والصوت، والضوء والمرايا والعدسات.',
      searchPlaceholder: 'ابحث في قوانين ومفاهيم الفيزياء (مثلاً: نيوتن، الشغل، القدرة، العتلات، الصدى، الانكسار)...'
    },
    exams: {
      btnLabel: '⚛️ مادة الفيزياء (5 نماذج)',
      switcherLabel: '⚛️ الفيزياء (5 نماذج)',
      cardBadge: '5 نماذج',
      cardMeta: 'مسائل وتعاليل وقوانين الحركة والضوء',
      cardTitle: 'الفيزياء',
      focusedTitle: '⚛️ مركز امتحانات الفيزياء',
      modelsCount: 5
    },
    flashcards: { promptStyle: 'formula', approxCards: '400+' }
  },
  {
    id: 8,
    gradeId: 'g8',
    hasScannedPages: true,
    key: 'math',
    aliases: ['8', 'math'],
    grammarMode: 'math',
    examMode: 'math',
    examBtnId: 'btnExamSubjectMath',
    navBtnClass: 'math-btn',
    curriculaTabId: 8,
    curriculaTabClass: 'math',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: true,
    name: 'الرياضيات - الثاني متوسط',
    subject: 'الرياضيات',
    shortName: 'الرياضيات',
    compactLabel: 'الرياضيات',
    navLabel: 'الرياضيات',
    tabLabel: 'الرياضيات',
    quizLabel: 'مادة الرياضيات',
    quizOptionLabel: '📐 مادة الرياضيات (7 فصول)',
    searchOptionLabel: '📐 الرياضيات',
    studyOptionLabel: '📐 الرياضيات',
    libraryOptionLabel: '📐 الرياضيات (كتاب موحد - 196 صفحة)',
    auditName: 'الرياضيات - الثاني متوسط',
    auditShortName: 'الرياضيات',
    flashcardsName: 'الرياضيات',
    showcaseTitle: 'الرياضيات - الصف الثاني المتوسط',
    bookName: 'كتاب الرياضيات الموحد (الصف الثاني المتوسط)',
    activityBookName: null,
    studyBookLabel: 'كتاب الرياضيات',
    grade: 'الثاني متوسط',
    status: 'approved',
    icon: '📐',
    groupIcon: '📐',
    diagramIcon: '📐',
    quickBadge: 'وفق الكتاب',
    tabBadge: '7 فصول',
    quickSummary: '7 فصول • 51 درساً • 17 رسماً SVG',
    gradeBadge: 'الصف الثاني متوسط • كتاب موحد',
    metaBadge: '7 فصول • 51 درساً • 17 لوحة SVG',
    coverSrc: './book_images/math/page_1.webp',
    coverAlt: 'غلاف كتاب الرياضيات',
    coverPagesText: '196 صفحة أصلية',
    colors: {
      accent: '#7e22ce',
      accentText: '#7e22ce',
      accentDark: '#581c87',
      soft: '#faf5ff',
      border: '#d8b4fe',
      tabBadgeBg: '#f3e8ff',
      tabBadgeText: '#7e22ce'
    },
    image_folder: 'math',
    defaultBookPage: 4,
    defaultBookType: 'student',
    pagesCount: 196,
    activityPagesCount: null,
    actualDiskImages: 196,
    description: 'مبني على كتاب الرياضيات الموحد الصادر عن وزارة التربية العراقية (7 فصول كاملة • 196 صفحة أصلية): الأعداد النسبية، الأعداد الحقيقية، الحدوديات والمقادير الجبرية، المعادلات والمتباينات، الهندسة والقياس، الهندسة الإحداثية، والإحصاء والاحتمالات مع 17 لوحة هندسية وبيانية SVG وبنك القوانين والنظريات ونماذج الامتحانات والحلول النموذجية الشاملة.',
    showcaseDescription: 'الأعداد النسبية والحقيقية، الحدوديات والمقادير الجبرية، المعادلات والمتباينات، الهندسة والقياس، الهندسة الإحداثية، والإحصاء والاحتمالات مع 218 بطاقة تمارين و635 سؤالاً محلولاً و17 لوحة هندسية وبيانية SVG.',
    scripts: ['curriculum_data_math.js'],
    globalKey: 'MATH_CURRICULUM',
    rulesKey: 'MATH_RULES',
    examsGlobalKey: 'MATH_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_math.js',
    diagramsGlobalKey: 'MATH_DIAGRAMS',
    diagramsLabel: 'الرسوم الهندسية والبيانية للرياضيات',
    topicCardsKey: null,
    metaChaptersCount: 7,
    metaLessonsCount: 51,
    metaRulesCount: 22,
    metaQuizQuestionsCount: 70,
    grammar: {
      btnLabel: '📐 الرياضيات (22)',
      switcherLabel: '📐 الرياضيات (22)',
      cardBadge: '22 نظرية',
      cardMeta: 'الجبر، الهندسة، الإحداثيات، الإحصاء',
      cardTitle: 'الرياضيات',
      sectionTitle: '📐 المرجع الشامل لقوانين ونظريات الرياضيات (الصف الثاني المتوسط)',
      sectionSubtitle: 'المرجع الأساسي لقوانين الأعداد والعمليات، الجبر والتحليل، حل المعادلات والمتباينات، نظريات الهندسة والمثلثات والمجسمات، الهندسة الإحداثية، والإحصاء والاحتمالات.',
      searchPlaceholder: 'ابحث في قوانين ونظريات ومفاهيم الرياضيات (مثلاً: فيثاغورس، الميل، العامل المشترك، المتباينة، متوازي الأضلاع، الوسيط)...'
    },
    exams: {
      btnLabel: '📐 مادة الرياضيات (نموذجان شامل وفصلي)',
      switcherLabel: '📐 الرياضيات (نموذجان)',
      cardBadge: 'نموذجان',
      cardMeta: 'شامل وفصلي + مسائل شاملة',
      cardTitle: 'الرياضيات',
      focusedTitle: '📐 مركز امتحانات الرياضيات',
      modelsCount: 2
    },
    flashcards: { promptStyle: 'formula', approxCards: '1,600+' }
  },
  {
    id: 9,
    gradeId: 'g8',
    hasScannedPages: true,
    key: 'social',
    aliases: ['9', 'soc', 'social'],
    grammarMode: 'social',
    examMode: 'soc',
    examBtnId: 'btnExamSubjectSoc',
    navBtnClass: 'soc-btn',
    curriculaTabId: 9,
    curriculaTabClass: 'social',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: false,
    name: 'الاجتماعيات - الثاني متوسط',
    subject: 'الاجتماعيات',
    shortName: 'الاجتماعيات',
    compactLabel: 'الاجتماعيات',
    navLabel: 'الاجتماعيات',
    tabLabel: 'الاجتماعيات',
    quizLabel: 'مادة الاجتماعيات',
    quizOptionLabel: '🌍 مادة الاجتماعيات (6 فصول)',
    searchOptionLabel: '🌍 الاجتماعيات',
    studyOptionLabel: '🌍 الاجتماعيات',
    libraryOptionLabel: '🌍 الاجتماعيات (140 صفحة)',
    auditName: 'الاجتماعيات - الثاني متوسط',
    auditShortName: 'الاجتماعيات',
    flashcardsName: 'الاجتماعيات',
    showcaseTitle: 'الاجتماعيات - الصف الثاني المتوسط',
    bookName: 'كتاب الاجتماعيات (الصف الثاني المتوسط)',
    activityBookName: null,
    studyBookLabel: 'كتاب الاجتماعيات',
    grade: 'الثاني متوسط',
    status: 'approved',
    icon: '🌍',
    groupIcon: '🌍',
    diagramIcon: '🌍',
    quickBadge: 'وفق الكتاب',
    tabBadge: '6 فصول',
    quickSummary: '6 فصول • 39 درساً • 140 ص',
    gradeBadge: 'الصف الثاني متوسط • بابان',
    metaBadge: '6 فصول • 39 درساً • 140 ص',
    coverSrc: './book_images/social/page_1.webp',
    coverAlt: 'غلاف كتاب الاجتماعيات',
    coverPagesText: '140 صفحة أصلية',
    colors: {
      accent: '#b45309',
      accentText: '#b45309',
      accentDark: '#78350f',
      soft: '#fffbeb',
      border: '#fde68a',
      tabBadgeBg: '#fef3c7',
      tabBadgeText: '#92400e'
    },
    image_folder: 'social',
    defaultBookPage: 4,
    defaultBookType: 'student',
    pagesCount: 140,
    activityPagesCount: null,
    actualDiskImages: 140,
    description: 'مبني على كتاب الاجتماعيات الصادر عن وزارة التربية العراقية (الباب الأول: جغرافية العالم العربي وتضاريسه ومناخه وموارده وسكانه ونشاطه الاقتصادي، والباب الثاني: تاريخ العالم العربي وشبه الجزيرة ومكة المكرمة والسيرة النبوية الشريفة في مكة والمدينة) مع ربط كافة صفحات المحتوى (4–139) و 71 بطاقة تمارين و 164 سؤالاً محلولاً والقراءة الصوتية.',
    showcaseDescription: 'جغرافية العالم العربي الطبيعية والبشرية والاقتصادية، وأحوال شبه الجزيرة العربية قبل الإسلام، وتاريخ مكة المكرمة، والسيرة النبوية الشريفة بمكة والمدينة المنورة مع 71 بطاقة تمارين و164 سؤالاً محلولاً.',
    scripts: ['curriculum_data_social.js'],
    globalKey: 'SOCIAL_CURRICULUM',
    rulesKey: 'SOCIAL_TERMS_BANK',
    examsGlobalKey: 'SOCIAL_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_social.js',
    diagramsGlobalKey: 'SOCIAL_DIAGRAMS',
    diagramsLabel: 'الخرائط والمخططات التفاعلية للاجتماعيات',
    topicCardsKey: 'SOCIAL_TOPIC_CARDS',
    metaChaptersCount: 6,
    metaLessonsCount: 39,
    metaRulesCount: 13,
    metaQuizQuestionsCount: 60,
    grammar: {
      btnLabel: '🌍 الاجتماعيات (13)',
      switcherLabel: '🌍 الاجتماعيات (13)',
      cardBadge: '13 مفهوماً',
      cardMeta: 'الجغرافية الطبيعية والسيرة النبوية',
      cardTitle: 'الاجتماعيات',
      sectionTitle: '🌍 المرجع الشامل لمفاهيم ومصطلحات الاجتماعيات (الصف الثاني المتوسط)',
      sectionSubtitle: 'المرجع الأساسي للمفاهيم الجغرافية، الأقاليم والمناخ، الثروات والاقتصاد، أحوال العرب والجاهلية، وتاريخ وسيرة النبي ﷺ بمكة والمدينة المنورة.',
      searchPlaceholder: 'ابحث في المفاهيم والمصطلحات والوقائع (مثلاً: طوبقال، الهلال الخصيب، حلف الفضول، دار الندوة، وثيقة المدينة)...'
    },
    exams: {
      btnLabel: '🌍 مادة الاجتماعيات (نموذجان شامل وفصلي)',
      switcherLabel: '🌍 الاجتماعيات (نموذجان)',
      cardBadge: 'نموذجان',
      cardMeta: 'الجغرافية والتاريخ والسيرة النبوية',
      cardTitle: 'الاجتماعيات',
      focusedTitle: '🌍 مركز امتحانات الاجتماعيات',
      modelsCount: 2
    },
    flashcards: { promptStyle: 'concept', approxCards: '390+' }
  },
  {
    id: 10,
    gradeId: 'g8',
    hasScannedPages: true,
    key: 'chemistry',
    aliases: ['10', 'chem', 'chemistry'],
    grammarMode: 'chem',
    examMode: 'chem',
    examBtnId: 'btnExamSubjectChem',
    navBtnClass: 'chem-btn',
    curriculaTabId: 10,
    curriculaTabClass: 'chemistry',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: true,
    name: 'الكيمياء - الثاني متوسط',
    subject: 'الكيمياء',
    shortName: 'الكيمياء',
    compactLabel: 'الكيمياء',
    navLabel: 'الكيمياء',
    tabLabel: 'الكيمياء',
    quizLabel: 'مادة الكيمياء',
    quizOptionLabel: '🧪 مادة الكيمياء (6 فصول)',
    searchOptionLabel: '🧪 الكيمياء',
    studyOptionLabel: '🧪 الكيمياء',
    libraryOptionLabel: '🧪 الكيمياء (96 صفحة)',
    auditName: 'الكيمياء - الثاني متوسط',
    auditShortName: 'الكيمياء',
    flashcardsName: 'الكيمياء',
    showcaseTitle: 'الكيمياء - الصف الثاني المتوسط',
    bookName: 'كتاب الكيمياء (الصف الثاني المتوسط)',
    activityBookName: null,
    studyBookLabel: 'كتاب الكيمياء',
    grade: 'الثاني متوسط',
    status: 'approved',
    icon: '🧪',
    groupIcon: '🧪',
    diagramIcon: '🧪',
    quickBadge: 'وفق الكتاب',
    tabBadge: '6 فصول',
    quickSummary: '3 وحدات • 6 فصول • 96 ص',
    gradeBadge: 'الصف الثاني متوسط • 3 وحدات',
    metaBadge: '6 فصول • 21 درساً • 96 ص',
    coverSrc: './book_images/chemistry/page_1.webp',
    coverAlt: 'غلاف كتاب الكيمياء',
    coverPagesText: '96 صفحة أصلية',
    colors: {
      accent: '#059669',
      accentText: '#059669',
      accentDark: '#064e3b',
      soft: '#ecfdf5',
      border: '#a7f3d0',
      tabBadgeBg: '#d1fae5',
      tabBadgeText: '#065f46'
    },
    image_folder: 'chemistry',
    defaultBookPage: 5,
    defaultBookType: 'student',
    pagesCount: 96,
    activityPagesCount: null,
    actualDiskImages: 96,
    description: 'مبني على كتاب الكيمياء الصادر عن وزارة التربية العراقية: العناصر والترابط الكيميائي، المركبات الأيونية والتساهمية وقوى الترابط، الصيغ والتفاعلات الكيميائية وموازنة المعادلات، المحاليل والذوبان وطرائق الفصل، الحوامض والقواعد، والدلائل ومقياس الرقم الهيدروجيني والأملاح مع الرسوم التوضيحية المتجهية وعارض الصفحات الأصلية والحلول النموذجية الشاملة.',
    showcaseDescription: 'العناصر والترابط الكيميائي، المركبات الأيونية والتساهمية وقوى الجذب، الصيغ وموازنة المعادلات والتفاعلات، المحاليل والذوبان، الحوامض والقواعد، والدلائل ومقياس pH والأملاح مع 203 سؤالاً محلولاً و16 لوحة متجهة.',
    scripts: ['curriculum_data_chemistry.js'],
    globalKey: 'CHEMISTRY_CURRICULUM',
    rulesKey: 'CHEMISTRY_RULES',
    examsGlobalKey: 'CHEMISTRY_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_chemistry.js',
    diagramsGlobalKey: 'CHEMISTRY_DIAGRAMS',
    diagramsLabel: 'رسوم الكيمياء التوضيحية',
    topicCardsKey: null,
    metaChaptersCount: 6,
    metaLessonsCount: 21,
    metaRulesCount: 24,
    metaQuizQuestionsCount: 60,
    grammar: {
      btnLabel: '🧪 الكيمياء (24)',
      switcherLabel: '🧪 الكيمياء (24)',
      cardBadge: '24 مفهوماً',
      cardMeta: 'الروابط، المعادلات، المحاليل، الحوامض',
      cardTitle: 'الكيمياء',
      sectionTitle: '🧪 المرجع الشامل لقواعد ومفاهيم الكيمياء (الصف الثاني المتوسط)',
      sectionSubtitle: 'المرجع الأساسي للبناء الذري، إلكترونات التكافؤ، الروابط الكيميائية، المعادلات وتفاعلاتها، المحاليل، والحوامض والقواعد والأملاح.',
      searchPlaceholder: 'ابحث في مفاهيم وقواعد الكيمياء (مثلاً: إلكترونات التكافؤ، الرابطة التساهمية، موازنة المعادلة، الهيدروجيني، أرهينيوس)...'
    },
    exams: {
      btnLabel: '🧪 مادة الكيمياء (نموذجان شامل وفصلي)',
      switcherLabel: '🧪 الكيمياء (نموذجان)',
      cardBadge: 'نموذجان',
      cardMeta: 'المعادلات والروابط والمحاليل',
      cardTitle: 'الكيمياء',
      focusedTitle: '🧪 مركز امتحانات الكيمياء',
      modelsCount: 2
    },
    flashcards: { promptStyle: 'concept', approxCards: '310+' }
  },
  {
    id: 11,
    gradeId: 'g8',
    hasScannedPages: true,
    key: 'biology',
    aliases: ['11', 'bio', 'biology'],
    grammarMode: 'bio',
    examMode: 'bio',
    examBtnId: 'btnExamSubjectBio',
    navBtnClass: 'bio-btn',
    curriculaTabId: 11,
    curriculaTabClass: 'bio',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: true,
    name: 'علم الأحياء - الثاني متوسط',
    subject: 'علم الأحياء',
    shortName: 'علم الأحياء',
    compactLabel: 'علم الأحياء',
    navLabel: 'علم الأحياء',
    tabLabel: 'علم الأحياء',
    quizLabel: 'مادة علم الأحياء',
    quizOptionLabel: '🧬 مادة علم الأحياء (7 فصول)',
    searchOptionLabel: '🧬 علم الأحياء',
    studyOptionLabel: '🧬 علم الأحياء',
    libraryOptionLabel: '🧬 علم الأحياء (92 صفحة)',
    auditName: 'علم الأحياء - الثاني متوسط',
    auditShortName: 'علم الأحياء',
    flashcardsName: 'علم الأحياء',
    showcaseTitle: 'علم الأحياء - الصف الثاني المتوسط',
    bookName: 'كتاب علم الأحياء (الصف الثاني المتوسط)',
    activityBookName: null,
    studyBookLabel: 'كتاب علم الأحياء (الصور والرسوم الأصلية)',
    grade: 'الثاني متوسط',
    status: 'approved',
    icon: '🧬',
    groupIcon: '🧬',
    diagramIcon: '🧬',
    quickBadge: 'وفق الكتاب',
    tabBadge: '7 فصول',
    quickSummary: '3 وحدات • 7 فصول • 92 ص',
    gradeBadge: 'الصف الثاني متوسط • 3 وحدات',
    metaBadge: '7 فصول • 21 درساً • 92 ص',
    coverSrc: './book_images/biology/page_1.webp',
    coverAlt: 'غلاف كتاب علم الأحياء',
    coverPagesText: '92 صفحة أصلية',
    colors: {
      accent: '#16a34a',
      accentText: '#16a34a',
      accentDark: '#14532d',
      soft: '#f0fdf4',
      border: '#86efac',
      tabBadgeBg: '#dcfce7',
      tabBadgeText: '#15803d'
    },
    image_folder: 'biology',
    defaultBookPage: 4,
    defaultBookType: 'student',
    pagesCount: 92,
    activityPagesCount: null,
    actualDiskImages: 92,
    description: 'مبني على كتاب علم الأحياء الصادر عن وزارة التربية العراقية: علم التصنيف وممالك الكائنات الحية الخمس، الكائنات الحية البسيطة (الطليعيات والفطريات والأشنات)، مملكة النباتات (الحزازيات والسرخسيات والبذرية)، مملكة الحيوانات (اللافقريات والفقريات)، والبيئة ومكوناتها وتوازنها ودورات العناصر في الطبيعة مع الرسوم التوضيحية المتجهية وعارض الصفحات الأصلية والحلول النموذجية الشاملة.',
    showcaseDescription: 'علم التصنيف وممالك الكائنات الحية الخمس، الكائنات البسيطة (الطليعيات والفطريات)، المملكة النباتية، المملكة الحيوانية، والنظام البيئي ودورات العناصر والاستدامة مع 260 سؤالاً محلولاً و17 لوحة حيوية تشريحية متجهة.',
    scripts: ['curriculum_data_biology.js'],
    globalKey: 'BIOLOGY_CURRICULUM',
    rulesKey: 'BIOLOGY_RULES',
    examsGlobalKey: 'BIOLOGY_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_biology.js',
    diagramsGlobalKey: 'BIOLOGY_DIAGRAMS',
    diagramsLabel: 'رسوم علم الأحياء التوضيحية',
    topicCardsKey: null,
    metaChaptersCount: 7,
    metaLessonsCount: 21,
    metaRulesCount: 28,
    metaQuizQuestionsCount: 70,
    grammar: {
      btnLabel: '🧬 علم الأحياء (28)',
      switcherLabel: '🧬 علم الأحياء (28)',
      cardBadge: '28 مفهوماً',
      cardMeta: 'التصنيف والممالك والتوازن البيئي',
      cardTitle: 'علم الأحياء',
      sectionTitle: '🧬 بنك المفاهيم والقواعد البيولوجية الشامل',
      sectionSubtitle: 'المرجع العلمي لمفاهيم علم التصنيف، خصائص الطليعيات والفطريات، النباتات والحيوانات، ودورات النظام البيئي والتوازن.',
      searchPlaceholder: 'ابحث في المفاهيم البيولوجية (مثلاً: لينيوس، النوع، الأميبا، البراميسيوم، تعاقب الأجيال، الطيور، النيتروجين)...'
    },
    exams: {
      btnLabel: '🧬 مادة علم الأحياء (نموذجان شامل وفصلي)',
      switcherLabel: '🧬 علم الأحياء (نموذجان)',
      cardBadge: 'نموذجان',
      cardMeta: 'التصنيف والممالك والبيئة',
      cardTitle: 'علم الأحياء',
      focusedTitle: '🧬 مركز امتحانات علم الأحياء',
      modelsCount: 2
    },
    flashcards: { promptStyle: 'concept', approxCards: '440+' }
  },
  {
    id: 501,
    gradeId: 'g5',
    hasScannedPages: true,
    key: 'g5_science',
    aliases: ['501', 'g5_sci', 'g5_science', 'science_g5'],
    grammarMode: 'g5_sci',
    examMode: 'g5_sci',
    examBtnId: 'btnExamSubjectG5Sci',
    navBtnClass: 'g5sci-btn',
    curriculaTabId: 501,
    curriculaTabClass: 'g5-science',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: false,
    name: 'العلوم - الخامس الابتدائي (المنهج الكامل)',
    subject: 'العلوم',
    shortName: 'علوم الخامس',
    compactLabel: 'علوم خ5',
    navLabel: 'علوم الخامس الابتدائي',
    tabLabel: 'العلوم',
    quizLabel: 'العلوم - الخامس الابتدائي',
    quizOptionLabel: '🌱 العلوم - الخامس الابتدائي (114 سؤالاً)',
    searchOptionLabel: '🌱 علوم الخامس الابتدائي',
    studyOptionLabel: '🌱 العلوم (الخامس الابتدائي)',
    libraryOptionLabel: '🌱 كتاب العلوم - الخامس الابتدائي (200 صفحة)',
    auditName: 'العلوم - الخامس الابتدائي',
    auditShortName: 'علوم الخامس',
    flashcardsName: 'علوم الخامس',
    showcaseTitle: 'العلوم - الصف الخامس الابتدائي (المنهج الكامل)',
    bookName: 'كتاب العلوم (الصف الخامس الابتدائي)',
    activityBookName: null,
    studyBookLabel: 'كتاب العلوم (الخامس الابتدائي)',
    grade: 'الخامس الابتدائي',
    status: 'complete',
    icon: '🌱',
    groupIcon: '🌱',
    diagramIcon: '🌱',
    quickBadge: 'مكتمل',
    tabBadge: '10 فصول',
    quickSummary: '5 وحدات • 33 درساً • 200 صفحة',
    gradeBadge: 'الصف الخامس الابتدائي • مكتمل 100%',
    metaBadge: '5 وحدات • 33 درساً • 200 صفحة • 16 لوحة SVG',
    coverSrc: './book_images/g5/science/page_1.webp',
    fallbackCoverSrc: './icons/g5-science-cover.svg',
    coverAlt: 'غلاف العلوم للصف الخامس الابتدائي',
    coverPagesText: '200 صفحة',
    colors: {
      accent: '#059669',
      accentText: '#047857',
      accentDark: '#064e3b',
      soft: '#ecfdf5',
      border: '#6ee7b7',
      tabBadgeBg: '#d1fae5',
      tabBadgeText: '#065f46'
    },
    image_folder: 'g5/science',
    defaultBookPage: 1,
    defaultBookType: 'student',
    pagesCount: 200,
    activityPagesCount: null,
    actualDiskImages: 200,
    description: 'المنهج الكامل لكتاب العلوم للصف الخامس الابتدائي (الطبعة التاسعة 1447هـ / 2025م): المدخل + 5 وحدات (10 فصول، 33 درساً، 200 صفحة مصوّرة WebP) مع حلول نموذجية، تلميحات متدرجة 100%، 16 لوحة SVG، و114 سؤالاً في بنك الفصول.',
    showcaseDescription: 'منهج العلوم الكامل للصف الخامس الابتدائي (200 صفحة): التصنيف والتنوع، جسم الإنسان وصحته، المادة، القوة والطاقة، والأرض والكون مع 16 لوحة SVG و36 مفهوماً و5 نماذج امتحانات شاملة.',
    scripts: ['curriculum_data_g5_science.js'],
    globalKey: 'G5_SCIENCE_CURRICULUM',
    rulesKey: 'G5_SCIENCE_RULES',
    examsGlobalKey: 'G5_SCIENCE_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_g5_science.js',
    diagramsGlobalKey: 'G5_SCIENCE_DIAGRAMS',
    diagramsLabel: 'رسوم علوم الخامس الابتدائي التوضيحية',
    topicCardsKey: null,
    metaChaptersCount: 11,
    metaLessonsCount: 33,
    metaRulesCount: 36,
    metaQuizQuestionsCount: 114,
    grammar: {
      btnLabel: '🌱 علوم الخامس (36)',
      switcherLabel: '🌱 علوم الخامس (36)',
      cardBadge: '36 مفهوماً',
      cardMeta: 'المهارات العلمية والوحدات الخمس كاملة',
      cardTitle: 'علوم الخامس الابتدائي',
      sectionTitle: '🌱 بنك مفاهيم العلوم — الصف الخامس الابتدائي (المنهج الكامل)',
      sectionSubtitle: 'خلاصة منظّمة لـ 36 مفهوماً تغطي الوحدات الخمس كاملة: التصنيف، جسم الإنسان، المادة، القوة والطاقة، والأرض والكون.',
      searchPlaceholder: 'ابحث في مفاهيم علوم الخامس (مثلاً: الزهرة، القلب، الهضم، العناصر، الاحتكاك، الدارة، التجوية)...'
    },
    exams: {
      btnLabel: '🌱 علوم الخامس (5 نماذج شاملة)',
      switcherLabel: '🌱 علوم الخامس (5 نماذج)',
      cardBadge: '5 نماذج',
      cardMeta: '5 نماذج امتحانات + 114 سؤال فصل تفاعلي',
      cardTitle: 'علوم الخامس الابتدائي',
      focusedTitle: '🌱 مركز امتحانات علوم الخامس الابتدائي',
      modelsCount: 5
    },
    flashcards: { promptStyle: 'concept', approxCards: '240+' }
  },
  {
    id: 502,
    gradeId: 'g5',
    hasScannedPages: true,
    key: 'g5_math',
    aliases: ['502', 'g5_math', 'math_g5'],
    grammarMode: 'g5_math',
    examMode: 'g5_math',
    examBtnId: 'btnExamSubjectG5Math',
    navBtnClass: 'g5math-btn',
    curriculaTabId: 502,
    curriculaTabClass: 'g5-math',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: true,
    name: 'الرياضيات - الخامس الابتدائي (بكتابيه: التلميذ والتمرينات)',
    subject: 'الرياضيات',
    shortName: 'رياضيات الخامس',
    compactLabel: 'رياضيات خ5',
    navLabel: 'رياضيات الخامس الابتدائي',
    tabLabel: 'الرياضيات',
    quizLabel: 'الرياضيات - الخامس الابتدائي',
    quizOptionLabel: '📐 الرياضيات - الخامس الابتدائي (124 سؤالاً)',
    searchOptionLabel: '📐 رياضيات الخامس الابتدائي',
    studyOptionLabel: '📐 الرياضيات (الخامس الابتدائي)',
    libraryOptionLabel: '📐 كتاب الرياضيات - الخامس الابتدائي (198 + 54 ص)',
    auditName: 'الرياضيات - الخامس الابتدائي (بكتابيه)',
    auditShortName: 'رياضيات الخامس',
    flashcardsName: 'رياضيات الخامس',
    showcaseTitle: 'الرياضيات - الصف الخامس الابتدائي (التلميذ والتمرينات)',
    bookName: 'كتاب الرياضيات - التلميذ (الخامس الابتدائي)',
    activityBookName: 'كتاب التمرينات (الرياضيات - الخامس الابتدائي)',
    studyBookLabel: 'كتاب التلميذ (الخامس الابتدائي)',
    grade: 'الخامس الابتدائي',
    status: 'complete',
    icon: '📐',
    groupIcon: '📐',
    diagramIcon: '📐',
    quickBadge: 'كتابان',
    tabBadge: '10 فصول',
    quickSummary: '10 فصول • 70 درساً • 198+54 صفحة',
    gradeBadge: 'الصف الخامس الابتدائي • مكتمل 100%',
    metaBadge: '10 فصول • 70 درساً • 198+54 ص • 19 لوحة SVG',
    coverSrc: './book_images/g5/math/page_1.webp',
    fallbackCoverSrc: './icons/g5-math-cover.svg',
    coverAlt: 'غلاف الرياضيات للصف الخامس الابتدائي',
    coverPagesText: '198 + 54 صفحة',
    colors: {
      accent: '#2563eb',
      accentText: '#1d4ed8',
      accentDark: '#1e3a8a',
      soft: '#eff6ff',
      border: '#93c5fd',
      tabBadgeBg: '#dbeafe',
      tabBadgeText: '#1e40af'
    },
    image_folder: 'g5/math',
    activity_image_folder: 'g5/math_activity',
    defaultBookPage: 1,
    defaultBookType: 'student',
    pagesCount: 198,
    activityPagesCount: 54,
    actualDiskImages: 252,
    description: 'المنهج الكامل للرياضيات للصف الخامس الابتدائي بكتابيه: كتاب التلميذ (198 ص) وكتاب التمرينات (54 ص) — 10 فصول + المدخل (بما فيها الاختبارات القبلية العشرة)، 70 درساً، 19 لوحة SVG، 36 قاعدة، تلميحات متدرجة 100%، و124 سؤال فصل.',
    showcaseDescription: 'منهج الرياضيات الكامل للصف الخامس الابتدائي بكتابيه (التلميذ والتمرينات): الأعداد الكبيرة، العمليات، الكسور الاعتيادية والعشرية، القواسم والمضاعفات، الهندسة، القياس، والإحصاء مع 19 لوحة SVG و5 نماذج امتحانات شاملة.',
    scripts: ['curriculum_data_g5_math.js'],
    globalKey: 'G5_MATH_CURRICULUM',
    rulesKey: 'G5_MATH_RULES',
    examsGlobalKey: 'G5_MATH_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_g5_math.js',
    diagramsGlobalKey: 'G5_MATH_DIAGRAMS',
    diagramsLabel: 'رسوم رياضيات الخامس الابتدائي الهندسية والبيانية',
    topicCardsKey: null,
    metaChaptersCount: 11,
    metaLessonsCount: 70,
    metaRulesCount: 36,
    metaQuizQuestionsCount: 124,
    grammar: {
      btnLabel: '📐 رياضيات الخامس (36)',
      switcherLabel: '📐 رياضيات الخامس (36)',
      cardBadge: '36 قاعدة',
      cardMeta: 'الفصول العشرة كاملة (التلميذ والتمرينات)',
      cardTitle: 'رياضيات الخامس الابتدائي',
      sectionTitle: '📐 بنك قواعد الرياضيات — الصف الخامس الابتدائي (المنهج الكامل)',
      sectionSubtitle: 'خلاصة منظّمة لـ 36 قاعدة تغطي الأعداد الكبيرة، العمليات، الكسور، القواسم، الهندسة، القياس، والإحصاء.',
      searchPlaceholder: 'ابحث في قواعد رياضيات الخامس (مثلاً: المليار، التقريب، الكسور، الجذر، المثلث، الوسط)...'
    },
    exams: {
      btnLabel: '📐 رياضيات الخامس (5 نماذج شاملة)',
      switcherLabel: '📐 رياضيات الخامس (5 نماذج)',
      cardBadge: '5 نماذج',
      cardMeta: '5 نماذج امتحانات + 124 سؤال فصل تفاعلي',
      cardTitle: 'رياضيات الخامس الابتدائي',
      focusedTitle: '📐 مركز امتحانات رياضيات الخامس الابتدائي',
      modelsCount: 5
    },
    flashcards: { promptStyle: 'concept', approxCards: '280+' }
  },
  {
    id: 503,
    gradeId: 'g5',
    hasScannedPages: true,
    key: 'g5_english',
    aliases: ['503', 'g5_en', 'g5_english', 'english_g5'],
    grammarMode: 'g5_en',
    examMode: 'g5_en',
    examBtnId: 'btnExamSubjectG5En',
    navBtnClass: 'g5en-btn',
    curriculaTabId: 503,
    curriculaTabClass: 'g5-english',
    isPrimaryGroup: true,
    isEnglish: true,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: false,
    name: 'اللغة الإنجليزية - الخامس الابتدائي (English for Iraq — كتاب الطالب والنشاط)',
    subject: 'English',
    shortName: 'إنجليزية الخامس',
    compactLabel: 'إنجليزية خ5',
    navLabel: 'إنجليزية الخامس الابتدائي',
    tabLabel: 'اللغة الإنجليزية',
    quizLabel: 'اللغة الإنجليزية - الخامس الابتدائي',
    quizOptionLabel: '📘 اللغة الإنجليزية - الخامس الابتدائي (112 سؤالاً)',
    searchOptionLabel: '📘 إنجليزية الخامس الابتدائي',
    studyOptionLabel: '📘 اللغة الإنجليزية (الخامس الابتدائي)',
    libraryOptionLabel: '📘 كتاب English for Iraq - الخامس الابتدائي (132 + 108 ص)',
    auditName: 'اللغة الإنجليزية - الخامس الابتدائي (بكتابيه)',
    auditShortName: 'إنجليزية الخامس',
    flashcardsName: 'إنجليزية الخامس',
    showcaseTitle: 'اللغة الإنجليزية - الصف الخامس الابتدائي (Pupil\'s Book & Activity Book)',
    bookName: "كتاب الطالب (English for Iraq — 5th Primary)",
    activityBookName: 'كراس النشاط (Activity Book — 5th Primary)',
    studyBookLabel: "كتاب الطالب (Pupil's Book)",
    grade: 'الخامس الابتدائي',
    status: 'complete',
    icon: '📘',
    groupIcon: '📘',
    diagramIcon: '📘',
    quickBadge: 'كتابان',
    tabBadge: '8 وحدات',
    quickSummary: '8 وحدات • 59 درساً • 132+108 صفحة',
    gradeBadge: 'الصف الخامس الابتدائي • English for Iraq 2024',
    metaBadge: '8 وحدات • 59 درساً • 132+108 ص • 18 لوحة SVG',
    coverSrc: './book_images/g5/english/page_1.webp',
    fallbackCoverSrc: './icons/g5-english-cover.svg',
    coverAlt: 'غلاف اللغة الإنجليزية للصف الخامس الابتدائي',
    coverPagesText: '132 + 108 صفحة',
    colors: {
      accent: '#4f46e5',
      accentText: '#4338ca',
      accentDark: '#312e81',
      soft: '#eef2ff',
      border: '#a5b4fc',
      tabBadgeBg: '#e0e7ff',
      tabBadgeText: '#3730a3'
    },
    image_folder: 'g5/english',
    activity_image_folder: 'g5/english_activity',
    defaultBookPage: 6,
    defaultBookType: 'student',
    pagesCount: 132,
    activityPagesCount: 108,
    actualDiskImages: 240,
    description: 'المنهج الكامل للغة الإنجليزية للصف الخامس الابتدائي (الطبعة المنقحة 2024) بكتابيه: كتاب الطالب (132 ص) وكراس النشاط (108 ص) — المدخل + 8 وحدات + النصوص والقاموس، 59 درساً، 18 لوحة SVG، 32 قاعدة، تلميحات 100%، و112 سؤال فصل.',
    showcaseDescription: 'منهاج تفاعلي متكامل لكتاب الطالب وكراس النشاط (English for Iraq — 5th Primary) مع القراءة الصوتية للقطع والصفحات، 32 قاعدة لغوية ثنائية اللغة، 18 لوحة SVG، و5 نماذج امتحانات شاملة.',
    scripts: ['curriculum_data_g5_english.js'],
    globalKey: 'G5_ENGLISH_CURRICULUM',
    rulesKey: 'G5_ENGLISH_RULES',
    examsGlobalKey: 'G5_ENGLISH_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_g5_english.js',
    diagramsGlobalKey: 'G5_ENGLISH_DIAGRAMS',
    diagramsLabel: 'مخططات وبطاقات إنجليزية الخامس الابتدائي',
    topicCardsKey: null,
    metaChaptersCount: 10,
    metaLessonsCount: 59,
    metaRulesCount: 32,
    metaQuizQuestionsCount: 112,
    grammar: {
      btnLabel: '📘 إنجليزية الخامس (32)',
      switcherLabel: '📘 إنجليزية الخامس (32)',
      cardBadge: '32 قاعدة',
      cardMeta: 'الوحدات الثماني كاملة (ثنائي اللغة)',
      cardTitle: 'إنجليزية الخامس الابتدائي',
      sectionTitle: '📘 بنك قواعد اللغة الإنجليزية — الصف الخامس الابتدائي (32 قاعدة)',
      sectionSubtitle: 'شرح مبسط وثنائي اللغة لقواعد ومفردات ووظائف الوحدات الثماني كافة مع أمثلة منطوقة.',
      searchPlaceholder: 'ابحث في قواعد إنجليزية الخامس (مثلاً: nationalities, time, play, some, was, past, mine)...'
    },
    exams: {
      btnLabel: '📘 إنجليزية الخامس (5 نماذج شاملة)',
      switcherLabel: '📘 إنجليزية الخامس (5 نماذج)',
      cardBadge: '5 نماذج',
      cardMeta: '5 نماذج امتحانات + 112 سؤال فصل تفاعلي',
      cardTitle: 'إنجليزية الخامس الابتدائي',
      focusedTitle: '📘 مركز امتحانات إنجليزية الخامس الابتدائي',
      modelsCount: 5
    },
    flashcards: { promptStyle: 'english', approxCards: '260+' }
  },
  {
    id: 504,
    gradeId: 'g5',
    hasScannedPages: true,
    key: 'g5_arabic_grammar',
    aliases: ['504', 'g5_ar_gram', 'g5_arabic_grammar', 'g5_grammar', 'arabic_grammar_g5'],
    grammarMode: 'g5_ar_gram',
    examMode: 'g5_ar_gram',
    examBtnId: 'btnExamSubjectG5ArGram',
    navBtnClass: 'g5argram-btn',
    curriculaTabId: 504,
    curriculaTabClass: 'g5-arabic-grammar',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: false,
    name: 'قواعد اللغة العربية - الخامس الابتدائي',
    subject: 'قواعد اللغة العربية',
    shortName: 'قواعد الخامس',
    compactLabel: 'قواعد خ5',
    navLabel: 'قواعد الخامس الابتدائي',
    tabLabel: 'قواعد اللغة العربية',
    quizLabel: 'قواعد اللغة العربية - الخامس الابتدائي',
    quizOptionLabel: '🖋️ قواعد اللغة العربية - الخامس الابتدائي (118 سؤالاً)',
    searchOptionLabel: '🖋️ قواعد الخامس الابتدائي',
    studyOptionLabel: '🖋️ قواعد اللغة العربية (الخامس الابتدائي)',
    libraryOptionLabel: '🖋️ كتاب قواعد اللغة العربية - الخامس الابتدائي (84 صفحة)',
    auditName: 'قواعد اللغة العربية - الخامس الابتدائي',
    auditShortName: 'قواعد الخامس',
    flashcardsName: 'قواعد الخامس',
    showcaseTitle: 'قواعد اللغة العربية - الصف الخامس الابتدائي',
    bookName: 'كتاب قواعد اللغة العربية (الخامس الابتدائي)',
    activityBookName: null,
    studyBookLabel: 'كتاب القواعد',
    grade: 'الخامس الابتدائي',
    status: 'complete',
    icon: '🖋️',
    groupIcon: '🖋️',
    diagramIcon: '🖋️',
    quickBadge: '11 موضوعاً',
    tabBadge: '11 موضوعاً',
    quickSummary: '11 موضوعاً • 23 درساً • 84 صفحة',
    gradeBadge: 'الصف الخامس الابتدائي • الطبعة السابعة عشرة 2025م',
    metaBadge: '11 موضوعاً • 23 درساً • 84 ص • 27 لوحة SVG',
    coverSrc: './book_images/g5/arabic_grammar/page_1.webp',
    fallbackCoverSrc: './icons/g5-arabic-grammar-cover.svg',
    coverAlt: 'غلاف كتاب قواعد اللغة العربية للصف الخامس الابتدائي',
    coverPagesText: '84 صفحة',
    colors: {
      accent: '#b45309',
      accentText: '#92400e',
      accentDark: '#78350f',
      soft: '#fffbeb',
      border: '#fcd34d',
      tabBadgeBg: '#fef3c7',
      tabBadgeText: '#92400e'
    },
    image_folder: 'g5/arabic_grammar',
    defaultBookPage: 4,
    defaultBookType: 'student',
    pagesCount: 84,
    activityPagesCount: null,
    actualDiskImages: 84,
    description: 'المنهج الكامل لقواعد اللغة العربية للصف الخامس الابتدائي (الطبعة السابعة عشرة 1447هـ / 2025م): المدخل + 11 موضوعاً، 23 درساً، 84 صفحة WebP، 27 لوحة SVG، 26 قاعدة، تلميحات 100%، و118 سؤال فصل.',
    showcaseDescription: 'منهاج تفاعلي متكامل لقواعد اللغة العربية للصف الخامس الابتدائي يشمل نصوص «اقرأ» والقاعدة والأمثلة المحلولة وجميع التمرينات مع الإعراب المفصّل، 26 قاعدة مرجعية، 27 لوحة SVG، و5 نماذج امتحانات شاملة.',
    scripts: ['curriculum_data_g5_arabic_grammar.js'],
    globalKey: 'G5_ARABIC_GRAMMAR_CURRICULUM',
    rulesKey: 'G5_ARABIC_GRAMMAR_RULES',
    examsGlobalKey: 'G5_ARABIC_GRAMMAR_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_g5_arabic_grammar.js',
    diagramsGlobalKey: 'G5_ARABIC_GRAMMAR_DIAGRAMS',
    diagramsLabel: 'مخططات ولوحات قواعد اللغة العربية للخامس الابتدائي',
    topicCardsKey: null,
    metaChaptersCount: 12,
    metaLessonsCount: 23,
    metaRulesCount: 26,
    metaQuizQuestionsCount: 118,
    grammar: {
      btnLabel: '🖋️ قواعد الخامس (26)',
      switcherLabel: '🖋️ قواعد الخامس (26)',
      cardBadge: '26 قاعدة',
      cardMeta: 'الموضوعات الإحدى عشرة كاملة',
      cardTitle: 'قواعد الخامس الابتدائي',
      sectionTitle: '🖋️ بنك قواعد اللغة العربية — الصف الخامس الابتدائي (26 قاعدة)',
      sectionSubtitle: 'ملخصات مركّزة لضوابط وعلامات الإعراب للموضوعات الإحدى عشرة كافة مع الشواهد الإعرابية.',
      searchPlaceholder: 'ابحث في قواعد الخامس (مثلاً: الفاعل، المفعول، كان، إنّ، المثنى، جمع المذكر، العطف)...'
    },
    exams: {
      btnLabel: '🖋️ قواعد الخامس (5 نماذج شاملة)',
      switcherLabel: '🖋️ قواعد الخامس (5 نماذج)',
      cardBadge: '5 نماذج',
      cardMeta: '5 نماذج امتحانات + 118 سؤال فصل تفاعلي',
      cardTitle: 'قواعد الخامس الابتدائي',
      focusedTitle: '🖋️ مركز امتحانات قواعد الخامس الابتدائي',
      modelsCount: 5
    },
    flashcards: { promptStyle: 'concept', approxCards: '180+' }
  },
  {
    id: 505,
    gradeId: 'g5',
    hasScannedPages: true,
    key: 'g5_arabic_reading',
    aliases: ['505', 'g5_ar_read', 'g5_arabic_reading', 'g5_reading', 'arabic_reading_g5'],
    grammarMode: 'g5_ar_read',
    examMode: 'g5_ar_read',
    examBtnId: 'btnExamSubjectG5Read',
    navBtnClass: 'g5read-btn',
    curriculaTabId: 505,
    curriculaTabClass: 'g5-reading',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: false,
    name: 'القراءة العربية - الخامس الابتدائي',
    subject: 'القراءة العربية',
    shortName: 'قراءة الخامس',
    compactLabel: 'قراءة خ5',
    navLabel: 'قراءة الخامس الابتدائي',
    tabLabel: 'القراءة العربية',
    quizLabel: 'القراءة العربية - الخامس الابتدائي',
    quizOptionLabel: '📖 القراءة العربية - الخامس الابتدائي (220 سؤالاً)',
    searchOptionLabel: '📖 قراءة الخامس الابتدائي',
    studyOptionLabel: '📖 القراءة العربية (الخامس الابتدائي)',
    libraryOptionLabel: '📖 كتاب القراءة العربية - الخامس الابتدائي (162 صفحة)',
    auditName: 'القراءة العربية - الخامس الابتدائي',
    auditShortName: 'قراءة الخامس',
    flashcardsName: 'قراءة الخامس',
    showcaseTitle: 'القراءة العربية - الصف الخامس الابتدائي',
    bookName: 'كتاب القراءة العربية (الخامس الابتدائي)',
    activityBookName: null,
    studyBookLabel: 'كتاب القراءة العربية',
    grade: 'الخامس الابتدائي',
    status: 'complete',
    icon: '📖',
    groupIcon: '📖',
    diagramIcon: '📖',
    quickBadge: '7 أقسام',
    tabBadge: '7 أقسام',
    quickSummary: '7 أقسام • 58 درساً • 162 صفحة',
    gradeBadge: 'الصف الخامس الابتدائي • الطبعة السابعة عشرة 2025م',
    metaBadge: '7 أقسام • 58 درساً • 162 ص • 37 لوحة SVG',
    coverSrc: './book_images/g5/arabic_reading/page_1.webp',
    fallbackCoverSrc: './icons/g5-arabic-reading-cover.svg',
    coverAlt: 'غلاف كتاب القراءة العربية للصف الخامس الابتدائي',
    coverPagesText: '162 صفحة',
    colors: {
      accent: '#be123c',
      accentText: '#9f1239',
      accentDark: '#881337',
      soft: '#fff1f2',
      border: '#fda4af',
      tabBadgeBg: '#ffe4e6',
      tabBadgeText: '#9f1239'
    },
    image_folder: 'g5/arabic_reading',
    defaultBookPage: 5,
    defaultBookType: 'student',
    pagesCount: 162,
    activityPagesCount: null,
    actualDiskImages: 162,
    description: 'المنهج الكامل للقراءة العربية للصف الخامس الابتدائي (الطبعة السابعة عشرة 1447هـ / 2025م): المدخل + 7 أقسام، 58 درساً، 162 صفحة WebP، 37 لوحة SVG، 30 مفهوماً ومهارة، تلميحات 100%، و220 سؤال فصل + 152 سؤال تدريب.',
    showcaseDescription: 'منهاج تفاعلي متكامل للقراءة العربية للصف الخامس الابتدائي يشمل النصوص والقصص والمحفوظات وموضوعات المحادثة والتعبير الكتابي مع الضبط بالشكل، 30 مفهوماً ومهارة، 37 لوحة SVG، و5 نماذج امتحانات شاملة.',
    scripts: ['curriculum_data_g5_arabic_reading.js'],
    globalKey: 'G5_ARABIC_READING_CURRICULUM',
    rulesKey: 'G5_ARABIC_READING_RULES',
    examsGlobalKey: 'G5_ARABIC_READING_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_g5_arabic_reading.js',
    diagramsGlobalKey: 'G5_ARABIC_READING_DIAGRAMS',
    diagramsLabel: 'مخططات ولوحات القراءة العربية للخامس الابتدائي',
    topicCardsKey: null,
    metaChaptersCount: 8,
    metaLessonsCount: 58,
    metaRulesCount: 30,
    metaQuizQuestionsCount: 220,
    grammar: {
      btnLabel: '📖 مفاهيم قراءة الخامس (30)',
      switcherLabel: '📖 مفاهيم قراءة الخامس (30)',
      cardBadge: '30 مفهوماً',
      cardMeta: 'المهارات والمحفوظات والإملاء',
      cardTitle: 'مفاهيم قراءة الخامس',
      sectionTitle: '📖 بنك المفاهيم والمهارات — القراءة العربية للصف الخامس الابتدائي (30 مفهوماً)',
      sectionSubtitle: 'ملخصات مركّزة للمهارات القرائية والمحفوظات والشخصيات والقواعد المضمّنة والإملاء.',
      searchPlaceholder: 'ابحث في مفاهيم قراءة الخامس (مثلاً: الحجرات، الكندي، الزهاوي، الهمزة المتطرفة، الألف اللينة)...'
    },
    exams: {
      btnLabel: '📖 قراءة الخامس (5 نماذج شاملة)',
      switcherLabel: '📖 قراءة الخامس (5 نماذج)',
      cardBadge: '5 نماذج',
      cardMeta: '5 نماذج امتحانات + 220 سؤال فصل تفاعلي',
      cardTitle: 'قراءة الخامس الابتدائي',
      focusedTitle: '📖 مركز امتحانات قراءة الخامس الابتدائي',
      modelsCount: 5
    },
    flashcards: { promptStyle: 'concept', approxCards: '240+' }
  },
  {
    id: 506,
    gradeId: 'g5',
    hasScannedPages: true,
    key: 'g5_islamic',
    aliases: ['506', 'g5_islamic', 'g5_isl', 'islamic_g5'],
    grammarMode: 'g5_islamic',
    examMode: 'g5_islamic',
    examBtnId: 'btnExamSubjectG5Isl',
    navBtnClass: 'g5isl-btn',
    curriculaTabId: 506,
    curriculaTabClass: 'g5-islamic',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: false,
    name: 'القرآن الكريم والتربية الإسلامية - الخامس الابتدائي',
    subject: 'القرآن الكريم والتربية الإسلامية',
    shortName: 'إسلامية الخامس',
    compactLabel: 'إسلامية خ5',
    navLabel: 'إسلامية الخامس الابتدائي',
    tabLabel: 'التربية الإسلامية',
    quizLabel: 'القرآن الكريم والتربية الإسلامية - الخامس الابتدائي',
    quizOptionLabel: '🕌 القرآن الكريم والتربية الإسلامية - الخامس الابتدائي (132 سؤالاً)',
    searchOptionLabel: '🕌 إسلامية الخامس الابتدائي',
    studyOptionLabel: '🕌 القرآن الكريم والتربية الإسلامية (الخامس الابتدائي)',
    libraryOptionLabel: '🕌 كتاب القرآن الكريم والتربية الإسلامية - الخامس الابتدائي (96 صفحة)',
    auditName: 'القرآن الكريم والتربية الإسلامية - الخامس الابتدائي',
    auditShortName: 'إسلامية الخامس',
    flashcardsName: 'إسلامية الخامس',
    showcaseTitle: 'القرآن الكريم والتربية الإسلامية - الصف الخامس الابتدائي',
    bookName: 'كتاب القرآن الكريم والتربية الإسلامية (الخامس الابتدائي)',
    activityBookName: null,
    studyBookLabel: 'كتاب التربية الإسلامية',
    grade: 'الخامس الابتدائي',
    status: 'complete',
    icon: '🕌',
    groupIcon: '🕌',
    diagramIcon: '🕌',
    quickBadge: '5 وحدات',
    tabBadge: '5 وحدات',
    quickSummary: '5 وحدات • 26 درساً • 96 صفحة',
    gradeBadge: 'الصف الخامس الابتدائي • الطبعة التاسعة 2025م',
    metaBadge: '5 وحدات • 26 درساً • 96 ص • 30 لوحة SVG',
    coverSrc: './book_images/g5/islamic/page_1.webp',
    fallbackCoverSrc: './icons/g5-islamic-cover.svg',
    coverAlt: 'غلاف كتاب القرآن الكريم والتربية الإسلامية للصف الخامس الابتدائي',
    coverPagesText: '96 صفحة',
    colors: {
      accent: '#065f46',
      accentText: '#065f46',
      accentDark: '#022c22',
      soft: '#ecfdf5',
      border: '#6ee7b7',
      tabBadgeBg: '#d1fae5',
      tabBadgeText: '#065f46'
    },
    image_folder: 'g5/islamic',
    defaultBookPage: 4,
    defaultBookType: 'student',
    pagesCount: 96,
    activityPagesCount: null,
    actualDiskImages: 96,
    description: 'المنهج الكامل للقرآن الكريم والتربية الإسلامية للصف الخامس الابتدائي (الطبعة التاسعة 1447هـ / 2025م): المدخل + 5 وحدات، 26 درساً، 96 صفحة WebP، 30 لوحة SVG، 25 مفهوماً، تلميحات 100%، و132 سؤال فصل.',
    showcaseDescription: 'منهاج تفاعلي متكامل للقرآن الكريم والتربية الإسلامية للصف الخامس الابتدائي يشمل الآيات والأحاديث الشريفة وشرحها والتمرينات مع الحلول النموذجية، 25 مفهوماً، 30 لوحة SVG، و5 نماذج امتحانات شاملة.',
    scripts: ['curriculum_data_g5_islamic.js'],
    globalKey: 'G5_ISLAMIC_CURRICULUM',
    rulesKey: 'G5_ISLAMIC_RULES',
    examsGlobalKey: 'G5_ISLAMIC_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_g5_islamic.js',
    diagramsGlobalKey: 'G5_ISLAMIC_DIAGRAMS',
    diagramsLabel: 'مخططات ولوحات التربية الإسلامية للخامس الابتدائي',
    topicCardsKey: null,
    metaChaptersCount: 6,
    metaLessonsCount: 26,
    metaRulesCount: 25,
    metaQuizQuestionsCount: 132,
    grammar: {
      btnLabel: '🕌 مفاهيم إسلامية الخامس (25)',
      switcherLabel: '🕌 مفاهيم إسلامية الخامس (25)',
      cardBadge: '25 مفهوماً',
      cardMeta: 'الوحدات الخمس كاملة',
      cardTitle: 'مفاهيم إسلامية الخامس',
      sectionTitle: '🕌 بنك المفاهيم — التربية الإسلامية للصف الخامس الابتدائي (25 مفهوماً)',
      sectionSubtitle: 'ملخصات مركّزة للمفاهيم الواردة في الوحدات الخمس مع أمثلة موضحة.',
      searchPlaceholder: 'ابحث في مفاهيم إسلامية الخامس (مثلاً: التوحيد، الصدق، الصبر، معركة بدر)...'
    },
    exams: {
      btnLabel: '🕌 إسلامية الخامس (5 نماذج شاملة)',
      switcherLabel: '🕌 إسلامية الخامس (5 نماذج)',
      cardBadge: '5 نماذج',
      cardMeta: '5 نماذج امتحانات + 132 سؤال فصل تفاعلي',
      cardTitle: 'إسلامية الخامس الابتدائي',
      focusedTitle: '🕌 مركز امتحانات إسلامية الخامس الابتدائي',
      modelsCount: 5
    },
    flashcards: { promptStyle: 'concept', approxCards: '150+' }
  },
  {
    id: 507,
    gradeId: 'g5',
    hasScannedPages: true,
    key: 'g5_social',
    aliases: ['507', 'g5_soc', 'g5_social', 'social_g5'],
    grammarMode: 'g5_social',
    examMode: 'g5_social',
    examBtnId: 'btnExamSubjectG5Soc',
    navBtnClass: 'g5soc-btn',
    curriculaTabId: 507,
    curriculaTabClass: 'g5-social',
    isPrimaryGroup: true,
    isEnglish: false,
    isArabic: false,
    activePartNum: null,
    isScientificFormula: false,
    name: 'الاجتماعيات - الخامس الابتدائي',
    subject: 'الاجتماعيات',
    shortName: 'اجتماعيات الخامس',
    compactLabel: 'اجتماعيات خ5',
    navLabel: 'اجتماعيات الخامس الابتدائي',
    tabLabel: 'الاجتماعيات',
    quizLabel: 'الاجتماعيات - الخامس الابتدائي',
    quizOptionLabel: '🗺️ الاجتماعيات - الخامس الابتدائي (136 سؤالاً)',
    searchOptionLabel: '🗺️ اجتماعيات الخامس الابتدائي',
    studyOptionLabel: '🗺️ الاجتماعيات (الخامس الابتدائي)',
    libraryOptionLabel: '🗺️ كتاب الاجتماعيات - الخامس الابتدائي (104 صفحات)',
    auditName: 'الاجتماعيات - الخامس الابتدائي',
    auditShortName: 'اجتماعيات الخامس',
    flashcardsName: 'اجتماعيات الخامس',
    showcaseTitle: 'الاجتماعيات - الصف الخامس الابتدائي',
    bookName: 'كتاب الاجتماعيات (الخامس الابتدائي)',
    activityBookName: null,
    studyBookLabel: 'كتاب الاجتماعيات',
    grade: 'الخامس الابتدائي',
    status: 'complete',
    icon: '🗺️',
    groupIcon: '🗺️',
    diagramIcon: '🗺️',
    quickBadge: '3 وحدات',
    tabBadge: '3 وحدات',
    quickSummary: '3 وحدات • 34 درساً • 104 صفحات',
    gradeBadge: 'الصف الخامس الابتدائي • الطبعة الثانية عشرة 2025م',
    metaBadge: '3 وحدات • 34 درساً • 104 ص • 35 لوحة SVG + 6 خرائط تفاعلية',
    coverSrc: './book_images/g5/social/page_1.webp',
    fallbackCoverSrc: './icons/g5-social-cover.svg',
    coverAlt: 'غلاف كتاب الاجتماعيات للصف الخامس الابتدائي',
    coverPagesText: '104 صفحات',
    colors: {
      accent: '#c2410c',
      accentText: '#9a3412',
      accentDark: '#7c2d12',
      soft: '#fff7ed',
      border: '#fdba74',
      tabBadgeBg: '#ffedd5',
      tabBadgeText: '#9a3412'
    },
    image_folder: 'g5/social',
    defaultBookPage: 6,
    defaultBookType: 'student',
    pagesCount: 104,
    activityPagesCount: null,
    actualDiskImages: 104,
    description: 'المنهج الكامل للاجتماعيات للصف الخامس الابتدائي (الطبعة الثانية عشرة 1447هـ / 2025م): المدخل + 3 وحدات، 34 درساً، 104 صفحات WebP، 35 لوحة SVG، 6 خرائط تفاعلية، 36 مفهوماً، تلميحات 100%، و272 سؤالاً متنوعاً (7 أنماط).',
    showcaseDescription: 'منهاج تفاعلي متكامل للاجتماعيات للصف الخامس الابتدائي يشمل جغرافية وطننا العراق وتاريخه وحضاراته والتربية الوطنية، 6 خرائط تفاعلية صماء ومعلمّة، 35 لوحة SVG، 36 مفهوماً، و5 نماذج امتحانات شاملة.',
    scripts: ['curriculum_data_g5_social.js'],
    globalKey: 'G5_SOCIAL_CURRICULUM',
    rulesKey: 'G5_SOCIAL_RULES',
    examsGlobalKey: 'G5_SOCIAL_PAST_EXAMS',
    diagramsScript: 'curriculum_diagrams_g5_social.js',
    diagramsGlobalKey: 'G5_SOCIAL_DIAGRAMS',
    diagramsLabel: 'خرائط ومخططات الاجتماعيات للخامس الابتدائي',
    topicCardsKey: null,
    metaChaptersCount: 8,
    metaLessonsCount: 34,
    metaRulesCount: 36,
    metaQuizQuestionsCount: 136,
    grammar: {
      btnLabel: '🗺️ مفاهيم اجتماعيات الخامس (36)',
      switcherLabel: '🗺️ مفاهيم اجتماعيات الخامس (36)',
      cardBadge: '36 مفهوماً',
      cardMeta: 'المصطلحات والمواقع والشخصيات',
      cardTitle: 'مفاهيم اجتماعيات الخامس',
      sectionTitle: '🗺️ بنك المفاهيم والمصطلحات — الاجتماعيات للصف الخامس الابتدائي (36 مفهوماً)',
      sectionSubtitle: 'ملخصات مركّزة للمفاهيم الجغرافية والتاريخية والوطنية الواردة في الوحدات الثلاث مع أرقام الصفحات.',
      searchPlaceholder: 'ابحث في مفاهيم اجتماعيات الخامس (مثلاً: السهل الرسوبي، حمورابي، سامراء، المستنصرية، أركان الدولة)...'
    },
    exams: {
      btnLabel: '🗺️ اجتماعيات الخامس (5 نماذج شاملة)',
      switcherLabel: '🗺️ اجتماعيات الخامس (5 نماذج)',
      cardBadge: '5 نماذج',
      cardMeta: '5 نماذج امتحانات + 272 سؤالاً تفاعلياً (7 أنماط)',
      cardTitle: 'اجتماعيات الخامس الابتدائي',
      focusedTitle: '🗺️ مركز امتحانات اجتماعيات الخامس الابتدائي',
      modelsCount: 5
    },
    flashcards: { promptStyle: 'concept', approxCards: '220+' }
  }
]);

const SUBJECT_REGISTRY_BY_ID = Object.freeze(
  Object.fromEntries(SUBJECT_REGISTRY.map(s => [s.id, s]))
);

const SUBJECT_PRIMARY_GROUPS = Object.freeze(
  SUBJECT_REGISTRY.filter(s => s.isPrimaryGroup)
);

const SUBJECT_REGISTRY_BY_KEY = Object.freeze(
  Object.fromEntries(SUBJECT_PRIMARY_GROUPS.map(s => [s.key, s]))
);

const SUBJECT_ALIAS_TO_ENTRY = (() => {
  const map = new Map();
  SUBJECT_REGISTRY.forEach(s => {
    map.set(String(s.id), s);
    map.set(String(s.key || '').toLowerCase(), SUBJECT_REGISTRY_BY_KEY[s.key] || s);
    if (s.grammarMode) map.set(String(s.grammarMode).toLowerCase(), SUBJECT_REGISTRY_BY_KEY[s.key] || s);
    if (s.examMode) map.set(String(s.examMode).toLowerCase(), SUBJECT_REGISTRY_BY_KEY[s.key] || s);
    (s.aliases || []).forEach(a => {
      const k = String(a).toLowerCase().trim();
      if (k && !map.has(k)) map.set(k, s);
    });
  });
  return map;
})();

const BUILTIN_CURRICULUM_IDS = new Set(SUBJECT_REGISTRY.map(s => s.id));

// سجل البيانات التعريفية الخفيف للمناهج المعتمدة والتجريبية (مشتق تلقائياً من SUBJECT_REGISTRY)
const BUILTIN_CURRICULA_META = SUBJECT_REGISTRY.map(s => ({
  id: s.id,
  gradeId: s.gradeId || DEFAULT_GRADE_ID,
  hasScannedPages: s.hasScannedPages !== false,
  name: s.name,
  subject: s.subject,
  grade: s.grade,
  status: s.status,
  image_folder: s.image_folder,
  description: s.description,
  scripts: [...s.scripts],
  diagramsScript: s.diagramsScript,
  diagramsGlobalKey: s.diagramsGlobalKey,
  globalKey: s.globalKey,
  metaChaptersCount: s.metaChaptersCount,
  metaLessonsCount: s.metaLessonsCount,
  metaRulesCount: s.metaRulesCount,
  metaQuizQuestionsCount: s.metaQuizQuestionsCount
}));

const GradeRegistry = {
  all() {
    return GRADE_REGISTRY;
  },
  getById(gradeId) {
    return GRADE_REGISTRY_BY_ID[String(gradeId || '').trim()] || null;
  },
  getDefaultId() {
    return DEFAULT_GRADE_ID;
  },
  getActiveId() {
    if (typeof appData !== 'undefined' && appData && appData.gradeId && GRADE_REGISTRY_BY_ID[String(appData.gradeId)]) {
      return String(appData.gradeId);
    }
    if (typeof appData !== 'undefined' && appData && appData.currentCurriculumId) {
      const entry = SUBJECT_REGISTRY_BY_ID[Number(appData.currentCurriculumId)];
      if (entry && entry.gradeId && GRADE_REGISTRY_BY_ID[entry.gradeId]) {
        return entry.gradeId;
      }
    }
    return DEFAULT_GRADE_ID;
  }
};

const SubjectRegistry = {
  all() {
    return SUBJECT_REGISTRY;
  },
  primaryGroups() {
    return SUBJECT_PRIMARY_GROUPS;
  },
  forGrade(gradeId) {
    const gId = gradeId ? String(gradeId).trim() : GradeRegistry.getActiveId();
    return SUBJECT_REGISTRY.filter(s => (s.gradeId || DEFAULT_GRADE_ID) === gId);
  },
  primaryGroupsForGrade(gradeId) {
    const gId = gradeId ? String(gradeId).trim() : GradeRegistry.getActiveId();
    return SUBJECT_PRIMARY_GROUPS.filter(s => (s.gradeId || DEFAULT_GRADE_ID) === gId);
  },
  getGradeIdForCurr(currId) {
    const entry = SUBJECT_REGISTRY_BY_ID[Number(currId)];
    return (entry && entry.gradeId) ? entry.gradeId : DEFAULT_GRADE_ID;
  },
  getById(currId) {
    return SUBJECT_REGISTRY_BY_ID[Number(currId)] || null;
  },
  getByKey(keyOrAlias) {
    if (keyOrAlias === null || keyOrAlias === undefined) return null;
    if (typeof keyOrAlias === 'number') return SUBJECT_REGISTRY_BY_ID[keyOrAlias] || null;
    const raw = String(keyOrAlias).trim().toLowerCase();
    if (!raw) return null;
    if (/^\d+$/.test(raw)) return SUBJECT_REGISTRY_BY_ID[Number(raw)] || null;
    return SUBJECT_ALIAS_TO_ENTRY.get(raw) || null;
  },
  resolveId(currOrAlias, fallbackId = 3) {
    if (typeof currOrAlias === 'number' && !Number.isNaN(currOrAlias)) {
      return SUBJECT_REGISTRY_BY_ID[currOrAlias] ? currOrAlias : fallbackId;
    }
    const entry = this.getByKey(currOrAlias);
    return entry ? entry.id : fallbackId;
  },
  resolveKey(currOrAlias, fallbackKey = '') {
    const entry = this.getByKey(currOrAlias);
    return entry ? entry.key : fallbackKey;
  },
  resolveGrammarMode(currOrAlias, fallbackMode = 'en') {
    const entry = this.getByKey(currOrAlias);
    return entry ? entry.grammarMode : fallbackMode;
  },
  resolveExamMode(currOrAlias, fallbackMode = 'en') {
    const entry = this.getByKey(currOrAlias);
    return entry ? entry.examMode : fallbackMode;
  },
  getColors(currOrAlias) {
    const entry = this.getByKey(currOrAlias) || SUBJECT_REGISTRY[0];
    return entry.colors;
  },
  populateDerivedUI(gradeId = null) {
    if (typeof document === 'undefined') return;
    const activeGradeId = gradeId ? String(gradeId).trim() : GradeRegistry.getActiveId();
    const gradeSubjects = this.forGrade(activeGradeId);
    const gradeGroups = this.primaryGroupsForGrade(activeGradeId);

    const grammarBar = document.getElementById('grammarBankSelectorBar');
    if (grammarBar) {
      grammarBar.innerHTML =
        '<span style="font-weight: 800; font-size: 0.85rem; color: var(--slate-700); margin-left: 0.35rem;">اختر المادة:</span>' +
        gradeGroups.map(s =>
          `<button type="button" id="btnGrammarSubject_${s.grammarMode}" class="btn btn-sm btn-secondary" data-action="set-grammar-subject-mode" data-arg="${s.grammarMode}" aria-pressed="false" style="font-weight: 800; font-size: 0.78rem;">${s.grammar.btnLabel}</button>`
        ).join('');
    }

    const examsBar = document.getElementById('examsSubjectSelectorBar');
    if (examsBar) {
      examsBar.innerHTML =
        '<span style="font-weight: 800; font-size: 0.85rem; color: var(--slate-700); margin-left: 0.5rem;">اختر المادة الامتحانية:</span>' +
        gradeGroups.map(s =>
          `<button type="button" id="${s.examBtnId}" class="btn btn-sm btn-secondary" data-action="set-exam-subject-mode" data-arg="${s.examMode}" style="font-weight: 800; font-size: 0.78rem;">${s.exams.btnLabel}</button>`
        ).join('');
    }

    const quizSelect = document.getElementById('quizSubjectSelect');
    if (quizSelect) {
      const prevVal = quizSelect.value;
      quizSelect.innerHTML = gradeSubjects.map(s =>
        `<option value="${s.id}">${s.quizOptionLabel}</option>`
      ).join('');
      if (prevVal && gradeSubjects.some(s => String(s.id) === String(prevVal))) {
        quizSelect.value = prevVal;
      }
    }

    const searchSelect = document.getElementById('globalSearchSubjectSelect');
    if (searchSelect) {
      const prevVal = searchSelect.value;
      const activeGradeDef = GradeRegistry.getById(activeGradeId);
      const gradeLabel = activeGradeDef ? activeGradeDef.label : '';
      searchSelect.innerHTML =
        `<option value="all">🌐 كافة مواد ${gradeLabel} (${gradeSubjects.length} كتب)</option>` +
        gradeSubjects.map(s => `<option value="${s.id}">${s.searchOptionLabel}</option>`).join('');
      if (prevVal && (prevVal === 'all' || gradeSubjects.some(s => String(s.id) === String(prevVal)))) {
        searchSelect.value = prevVal;
      } else {
        searchSelect.value = 'all';
      }
    }

    const bookSelect = document.getElementById('modalBookCurrSelect');
    if (bookSelect) {
      const prevVal = bookSelect.value;
      bookSelect.innerHTML = gradeSubjects.map(s =>
        `<option value="${s.id}">${s.libraryOptionLabel}</option>`
      ).join('');
      if (prevVal && gradeSubjects.some(s => String(s.id) === String(prevVal))) {
        bookSelect.value = prevVal;
      }
    }
  }
};

function populateSubjectDerivedUI(gradeId = null) {
  return SubjectRegistry.populateDerivedUI(gradeId);
}

window.GRADE_REGISTRY = GRADE_REGISTRY;
window.GRADE_REGISTRY_BY_ID = GRADE_REGISTRY_BY_ID;
window.DEFAULT_GRADE_ID = DEFAULT_GRADE_ID;
window.GradeRegistry = GradeRegistry;
window.SUBJECT_REGISTRY = SUBJECT_REGISTRY;
window.SUBJECT_REGISTRY_BY_ID = SUBJECT_REGISTRY_BY_ID;
window.SUBJECT_REGISTRY_BY_KEY = SUBJECT_REGISTRY_BY_KEY;
window.SUBJECT_PRIMARY_GROUPS = SUBJECT_PRIMARY_GROUPS;
window.SubjectRegistry = SubjectRegistry;
window.populateSubjectDerivedUI = populateSubjectDerivedUI;

function getExerciseGuidance(currIdOrKey, exId, qIdx) {
  if (!exId) return null;
  const entry = (typeof SubjectRegistry !== 'undefined' && SubjectRegistry && typeof SubjectRegistry.getByKey === 'function')
    ? SubjectRegistry.getByKey(currIdOrKey)
    : null;
  const rawKey = (entry && entry.key) ? entry.key : String(currIdOrKey || '').toLowerCase().trim();
  const prefixMap = {
    english: 'ENGLISH',
    arabic: 'ARABIC',
    arabic_p1: 'ARABIC',
    arabic_p2: 'ARABIC',
    islamic: 'ISLAMIC',
    physics: 'PHYSICS',
    math: 'MATH',
    social: 'SOCIAL',
    chemistry: 'CHEMISTRY',
    biology: 'BIOLOGY',
    g5_science: 'G5_SCIENCE',
    g5_math: 'G5_MATH',
    g5_english: 'G5_ENGLISH',
    g5_arabic_grammar: 'G5_ARABIC_GRAMMAR',
    g5_arabic_reading: 'G5_ARABIC_READING',
    g5_islamic: 'G5_ISLAMIC',
    g5_social: 'G5_SOCIAL'
  };
  const prefix = prefixMap[rawKey];
  if (!prefix || typeof window === 'undefined') return null;
  const exMap = window[`${prefix}_EXERCISE_HINTS`];
  const qMap = window[`${prefix}_QUESTION_HINTS`];
  const exHints = exMap && exMap[exId];
  const qHints = (qIdx !== undefined && qIdx !== null && qMap) ? qMap[`${exId}:${qIdx}`] : null;
  if (!exHints && !qHints) return null;
  return { ...(exHints || {}), ...(qHints || {}) };
}
window.getExerciseGuidance = getExerciseGuidance;

const CURRENT_VERSION = '8.14.5';
const CURRENT_VERSION_LABEL = 'v8.14.5';
const CURRENT_FEATURES_VERSION = '8.14.0';
const SYSTEM_VERSION = 'v8.14.5';
const SYSTEM_AUTHOR = 'المهندس أسامة خليل هاشم';
const LAST_SEEN_VERSION_KEY = 'interactive_edu_last_seen_version';
const DISMISSED_UPDATE_KEY = 'interactive_edu_dismissed_update';
const LS_PREFIX = 'interactive_edu_';

// فحص بيئة التشغيل
const IS_LOCAL_SERVER = (
  window.location.protocol === 'http:' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
);

// (تُشتق BUILTIN_CURRICULA_META تلقائياً من SUBJECT_REGISTRY أعلاه)

const _configMemoryStore = new Map();

function escapeHtml(value) {
  if (typeof window !== 'undefined' && window.SecurityUtils && typeof window.SecurityUtils.escapeHtml === 'function') {
    return window.SecurityUtils.escapeHtml(value);
  }
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// العدد مع تمييزه: one وtwo عبارتان كاملتان، والبقية يسبقها العدد
function countAr(n, { one, two, few, many, hundred }) {
  if (n === 1) return one;
  if (n === 2) return two;
  const rest = n % 100;
  const form = n >= 100 && rest <= 2 ? hundred : (rest >= 11 ? many : few);
  return `${n.toLocaleString('en-US')} ${form}`;
}

function escapeForAttribute(str) {
  if (typeof window !== 'undefined' && window.SecurityUtils && typeof window.SecurityUtils.escapeAttr === 'function') {
    return window.SecurityUtils.escapeAttr(str);
  }
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/`/g, '&#96;')
    .replace(/\r?\n/g, ' ');
}

function lsGet(name, legacyKey = null) {
  if (typeof window !== 'undefined' && window.StorageService && typeof window.StorageService.get === 'function') {
    return window.StorageService.get(name, { legacyKey });
  }
  const fullKey = LS_PREFIX + name;
  if (_configMemoryStore.has(fullKey)) return _configMemoryStore.get(fullKey);
  if (legacyKey && _configMemoryStore.has(legacyKey)) {
    const oldVal = _configMemoryStore.get(legacyKey);
    _configMemoryStore.set(fullKey, oldVal);
    _configMemoryStore.delete(legacyKey);
    return oldVal;
  }
  return null;
}

function lsSet(name, val) {
  if (typeof window !== 'undefined' && window.StorageService && typeof window.StorageService.set === 'function') {
    return window.StorageService.set(name, val);
  }
  _configMemoryStore.set(LS_PREFIX + name, String(val));
  return true;
}

function lsRemove(name) {
  if (typeof window !== 'undefined' && window.StorageService && typeof window.StorageService.remove === 'function') {
    window.StorageService.remove(name);
    return;
  }
  _configMemoryStore.delete(LS_PREFIX + name);
}

function lsGetJSON(name, fallback = null, legacyKey = null) {
  if (typeof window !== 'undefined' && window.StorageService && typeof window.StorageService.getJSON === 'function') {
    return window.StorageService.getJSON(name, fallback, { legacyKey });
  }
  const raw = lsGet(name, legacyKey);
  if (raw === null || raw === undefined || raw === '') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function lsSetJSON(name, val) {
  if (typeof window !== 'undefined' && window.StorageService && typeof window.StorageService.setJSON === 'function') {
    return window.StorageService.setJSON(name, val);
  }
  try {
    return lsSet(name, JSON.stringify(val));
  } catch {
    return false;
  }
}

// التحقق مما إذا كان المنهج الحالي هو منهج اللغة الإنجليزية حصراً (المؤهل للقراءة الصوتية)
function isEnglishCurriculum(currId) {
  const id = Number(currId !== undefined ? currId : (window.appData ? appData.currentCurriculumId : 3));
  const entry = SUBJECT_REGISTRY_BY_ID[id];
  return entry ? Boolean(entry.isEnglish) : id === 3;
}

// التحقق مما إذا كان المنهج يضم كتاب نشاط/تمرينات مدمجاً (مثل الإنجليزية 3 ورياضيات الخامس 502)
function hasActivityBookCurriculum(currId) {
  const id = Number(currId !== undefined ? currId : (window.appData ? appData.currentCurriculumId : 3));
  const entry = SUBJECT_REGISTRY_BY_ID[id];
  return Boolean(entry && entry.activityPagesCount && entry.activity_image_folder);
}
window.hasActivityBookCurriculum = hasActivityBookCurriculum;

// التحقق مما إذا كان المنهج من المواد العلمية أو الرياضية التي تتضمن صيغاً كيميائية أو أيونات أو معادلات (فيزياء، رياضيات، كيمياء، أحياء)
function isScientificFormulaCurriculum(currId) {
  const id = Number(currId !== undefined ? currId : (window.appData ? appData.currentCurriculumId : 3));
  const entry = SUBJECT_REGISTRY_BY_ID[id];
  return entry ? Boolean(entry.isScientificFormula) : false;
}

// دالة مساعدة لتنظيف وتطبيع النص العربي للبحث الذكي
function normalizeArabicSearchText(txt) {
  if (!txt) return '';
  return String(txt)
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

// مطابقة ذكية تدعم الكلمات المتعددة والتطبيع العربي الكامل
function matchesNormalizedQuery(haystack, query) {
  const normQ = normalizeArabicSearchText(query);
  if (!normQ) return true;
  const normH = normalizeArabicSearchText(haystack);
  if (!normH) return false;
  const tokens = normQ.split(' ').filter(Boolean);
  return tokens.every(tok => normH.includes(tok));
}

// دالة تهيئة وتنسيق الرموز والمعادلات الرياضية والفيزيائية ومنع أي تشوه في نصوص RTL
function formatPhysicsMath(text, options = {}) {
  if (!text || typeof text !== 'string') return text || '';
  text = text.replace(/\u20d7/g, '');

  function cleanFormula(s, isBlock) {
    if (!s) return '';
    let str = s.trim();
    for (let i = 0; i < 5; i++) {
      if (!str.includes('text{')) break;
      str = str.replace(/\\?text\{([^{}]+)\}/g, '$1');
    }
    for (let i = 0; i < 5; i++) {
      if (!str.includes('sqrt{')) break;
      str = str.replace(/\\?sqrt\{([^{}]+)\}/g, '√($1)');
    }
    for (let i = 0; i < 5; i++) {
      if (!str.includes('frac{')) break;
      str = str.replace(/\\?frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1 / $2)');
    }
    str = str.replace(/\\times/g, '×').replace(/\btimes\b/g, '×');
    str = str.replace(/\\cdot/g, '·').replace(/\bcdot\b/g, '·');
    str = str.replace(/\\approx/g, '≈').replace(/\bapprox\b/g, '≈');
    str = str.replace(/\\Rightarrow/g, ' ⇐ ').replace(/\bRightarrow\b/g, ' ⇐ ');
    str = str.replace(/\\mu\s*s/g, 'μs').replace(/\bmu\s*s\b/g, 'μs');
    str = str.replace(/\\mu/g, 'μ').replace(/\bmu\b/g, 'μ');
    str = str.replace(/\\theta/g, 'θ').replace(/\btheta\b/g, 'θ');
    str = str.replace(/\\eta/g, 'η').replace(/\beta\b/g, 'η');
    str = str.replace(/\\%/g, '%');
    str = str.replace(/\^\\circ/g, '°').replace(/\^circ/g, '°');
    str = str.replace(/\^{12}/g, '¹²').replace(/\^{-15}/g, '⁻¹⁵').replace(/\^{-12}/g, '⁻¹²').replace(/\^{-9}/g, '⁻⁹').replace(/\^{-6}/g, '⁻⁶').replace(/\^{-3}/g, '⁻³').replace(/\^{-2}/g, '⁻²');
    str = str.replace(/\^{9}/g, '⁹').replace(/\^{8}/g, '⁸').replace(/\^{6}/g, '⁶').replace(/\^{3}/g, '³').replace(/\^{2}/g, '²');
    str = str.replace(/\^12/g, '¹²').replace(/\^-15/g, '⁻¹⁵').replace(/\^-12/g, '⁻¹²').replace(/\^-9/g, '⁻⁹').replace(/\^-6/g, '⁻⁶').replace(/\^-3/g, '⁻³').replace(/\^-2/g, '⁻²');
    str = str.replace(/\^9/g, '⁹').replace(/\^8/g, '⁸').replace(/\^6/g, '⁶').replace(/\^3/g, '³').replace(/\^2/g, '²').replace(/\^1/g, '¹').replace(/\^0/g, '⁰');
    str = str.replace(/_1/g, '₁').replace(/_2/g, '₂').replace(/_3/g, '₃').replace(/_4/g, '₄');
    str = str.replace(/_f/g, '<sub>f</sub>').replace(/_i/g, '<sub>i</sub>').replace(/_R/g, '<sub>R</sub>');
    str = str.replace(/\\/g, '');
    str = str.replace(/\s+/g, ' ').trim();
    if (isBlock) {
      return `<div dir='ltr' class='phy-math-block'>${str}</div>`;
    }
    return `<span dir='ltr' class='phy-formula'>${str}</span>`;
  }

  text = text.replace(/\$\$([^\$]+)\$\$/g, (m, inner) => cleanFormula(inner, true));
  text = text.replace(/\$([^\$]+)\$/g, (m, inner) => cleanFormula(inner, false));

  if (options && options.skipInline) return text;
  return isolateInlineMathHTML(text);
}

// عزل التعابير والجذور والمعادلات الرياضية المضمنة داخل النصوص العربية باتجاه LTR معزول
function isolateInlineMathHTML(htmlText) {
  if (!htmlText || typeof htmlText !== 'string') return htmlText || '';

  function stripTrailingPunct(s) {
    while (s.length > 0) {
      if (/(?:[=<>≤≥≈±×÷+−\-]\s*)(?:\.{3,}|_{3,})$/.test(s)) break;
      if (/[ \t.,:!?'"—–•●▪◆،؛؟]$/.test(s)) {
        if (s.endsWith(';') && /&(?:[A-Za-z]+|#\d+|#x[0-9A-Fa-f]+);$/.test(s)) break;
        s = s.slice(0, -1);
      } else {
        break;
      }
    }
    return s;
  }

  function splitAtUnmatchedParens(seg) {
    const parts = [];
    let start = 0;
    let bal = 0;
    let lastOpenAtBal0 = -1;
    for (let i = 0; i < seg.length; i++) {
      const ch = seg[i];
      if (ch === '(') {
        if (bal === 0) lastOpenAtBal0 = i;
        bal++;
      } else if (ch === ')') {
        if (bal === 0) {
          parts.push(seg.slice(start, i + 1));
          start = i + 1;
          lastOpenAtBal0 = -1;
        } else {
          bal--;
          if (bal === 0) lastOpenAtBal0 = -1;
        }
      }
    }
    let tail = seg.slice(start);
    if (bal > 0 && lastOpenAtBal0 >= start) {
      const rel = lastOpenAtBal0 - start;
      if (rel > 0) {
        parts.push(tail.slice(0, rel));
        tail = tail.slice(rel);
      }
    }
    if (tail) parts.push(tail);
    return parts;
  }

  function trimMathRun(raw, atLineStart, hasArabicBefore, hasArabicAfter) {
    let s = raw;
    s = s.replace(/^[ \t.,:;!?'"—–•●▪◆،؛؟]+/, '');
    s = s.replace(/^\d+[).:]\s+/, '');
    if (atLineStart) s = s.replace(/^-\s+/, '');
    s = s.replace(/^[ \t.,:;!?'"—–•●▪◆،؛؟]+/, '');
    s = stripTrailingPunct(s);

    if (hasArabicBefore) {
      s = s.replace(/^(?:[=×÷·→←➔⇒⇐↔⇌|][ \t]+|[+-][ \t]+)+/, '');
      s = s.replace(/^[ \t.,:;!?'"—–•●▪◆،؛؟]+/, '');
    }
    if (hasArabicAfter) {
      s = s.replace(/(?:[ \t]+[=+×÷·→←➔⇒⇐↔⇌|-]|[ \t]*[→←➔⇒⇐↔⇌])+$/, '');
      s = stripTrailingPunct(s);
    }

    let changed = true;
    while (changed && s.length > 0) {
      changed = false;
      const pairs = [['(', ')'], ['[', ']'], ['{', '}']];
      for (const [open, close] of pairs) {
        let bal = 0;
        for (const ch of s) {
          if (ch === open) bal++;
          else if (ch === close) bal--;
        }
        const isHalfOpen = (open === '[' && close === ']' && s.startsWith('[') && s.endsWith(')')) ||
                           (open === '(' && close === ')' && s.startsWith('(') && s.endsWith(']'));
        if (bal > 0) {
          if (s.endsWith(open)) {
            s = stripTrailingPunct(s.slice(0, -1));
            changed = true;
            break;
          }
          if (s.startsWith(open) && !isHalfOpen) {
            s = s.slice(1).replace(/^[ \t.,:;!?'"—–]+/, '');
            changed = true;
            break;
          }
        } else if (bal < 0) {
          if (s.startsWith(close)) {
            s = s.slice(1).replace(/^[ \t.,:;!?'"—–]+/, '');
            changed = true;
            break;
          }
          if (s.endsWith(close) && !isHalfOpen) {
            s = stripTrailingPunct(s.slice(0, -1));
            changed = true;
            break;
          }
        }
      }
      if (!changed && hasArabicBefore) {
        const next = s.replace(/^(?:[=×÷·→←➔⇒⇐↔⇌|][ \t]+|[+-][ \t]+)+/, '');
        if (next !== s) { s = next; changed = true; }
      }
      if (!changed && hasArabicAfter) {
        const next = stripTrailingPunct(s.replace(/(?:[ \t]+[=+×÷·→←➔⇒⇐↔⇌|-]|[ \t]*[→←➔⇒⇐↔⇌])+$/, ''));
        if (next !== s) { s = next; changed = true; }
      }
    }
    s = s.replace(/^[ \t.,:;!?'"—–•●▪◆،؛؟]+/, '');
    s = stripTrailingPunct(s);
    return s;
  }

  // «9 - 5» طرح فيُعزل، أما «1 - 6» و«8:40 - 8:50» فمدى يُقرأ من اليمين
  function hasDescendingMinus(s) {
    for (const m of s.matchAll(/(?<![\d.,:])(\d[\d,]*(?:\.\d+)?)\s+[-−]\s+(\d[\d,]*(?:\.\d+)?)(?![\d:])/g)) {
      if (Number(m[1].replace(/,/g, '')) > Number(m[2].replace(/,/g, ''))) return true;
    }
    return false;
  }

  function isMathSpan(s) {
    const clean = s;
    if (!clean) return false;
    if (!/[□A-Za-z0-9⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉\u1D2C-\u1D6AⁿⁱπθλμηµδΔ∞∅√∛∜¼½¾⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/.test(clean)) return false;
    if (/[−∣↦%√∛∜⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾₀₁₂₃₄₅₆₇₈₉\u1D2C-\u1D6Aⁿⁱ¼½¾⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞⁄±×÷·=≠≈≡≤≥<>≪≫^∈∉⊂⊃⊆⊇∪∩∅∞Δπθλμηµδ∠°′″⇒⇐→➔↔⇌↑↓⊥\u0304]/.test(clean)) return true;
    if (/\|[^|\s](?:[^|]*[^|\s])?\|/.test(clean)) return true;
    if (/&(?:lt|gt);/.test(clean)) return true;
    if (/(?:^|[\s(\[{,])[+-]\d/.test(clean)) return true;
    if (/\d\s*\+\s*\d/.test(clean) || /(?:^|[\s(\[{])\d[\d.,]*\s*[+-]\s*[A-Za-z](?![A-Za-z])/.test(clean)) return true;
    if (hasDescendingMinus(clean)) return true;
    if (/\(\s*\d+[+-]\s*\)/.test(clean)) return true;
    if (/[A-Za-z0-9)]\s*\/\s*-?[A-Za-z0-9(]/.test(clean)) return true;
    if (/[(\[{]\s*[-+A-Za-z0-9.]+\s*,\s*[-+A-Za-z0-9.]+/.test(clean)) return true;
    if (/(?:\d[A-Za-z]|[A-Za-z]\d|\b[A-Za-z]\b\s*[+-]\s*\b[A-Za-z0-9]\b)/.test(clean)) return true;
    if (/\b[A-Z][a-z]?(?:[A-Z][a-z]?)*\s*\+\s*[A-Z][a-z]?(?:[A-Z][a-z]?)*\b/.test(clean)) return true;
    if (/[A-Za-z\u1D2C-\u1D6A]_[A-Za-z0-9]/.test(clean)) return true;
    if (/(?:^|[\s(\[{,])[+-][A-Za-z](?:\b|$)/.test(clean)) return true;
    return false;
  }

  const SPAN_OPEN = '<span dir="ltr" class="math-ltr">';
  const SPAN_CLOSE = '</span>';

  // التظليل (نتيجة بحث أو كلمة الحل) قد يقع في وسط المعادلة أو يقطع حدّها. تُعزل المعادلة كاملة من نص
  // بلا وسوم، ثم يعود كل تظليل إلى موضعه ويُغلق ويُفتح عند حدود العزل كي يبقى تداخل الوسوم سليماً.
  function isolatePlainSegment(seg) {
    if (!seg) return '';
    if (!/<\/?mark\b/i.test(seg)) return isolateLines(seg);

    let plain = '';
    let last = 0;
    const marks = [];
    for (const m of seg.matchAll(/<\/?mark\b[^>]*>/gi)) {
      plain += seg.slice(last, m.index);
      last = m.index + m[0].length;
      marks.push({ at: plain.length, tag: m[0], open: m[0][1] !== '/' });
    }
    plain += seg.slice(last);

    const isolated = isolateLines(plain);
    let out = '';
    let pos = 0;
    let next = 0;
    let openTag = '';
    const flushMarks = (closingOnly) => {
      while (next < marks.length && marks[next].at === pos && !(closingOnly && marks[next].open)) {
        out += marks[next].tag;
        openTag = marks[next].open ? marks[next].tag : '';
        next++;
      }
    };
    for (let i = 0; i < isolated.length;) {
      const boundary = isolated.startsWith(SPAN_OPEN, i) ? SPAN_OPEN : (isolated.startsWith(SPAN_CLOSE, i) ? SPAN_CLOSE : '');
      if (boundary) {
        flushMarks(true);
        out += openTag ? `</mark>${boundary}${openTag}` : boundary;
        i += boundary.length;
        continue;
      }
      flushMarks(false);
      out += isolated[i++];
      pos++;
    }
    flushMarks(false);
    return out.replace(/<mark\b[^>]*><\/mark>/gi, '');
  }

  function splitAtTopLevelColon(seg, lineHasArabic) {
    if (!lineHasArabic) return [seg];
    // لا تُقسَّم جمل الإنجليزية التي تحوي كلمات لاتينية طويلة (مثل he/she: plays)
    if (/\b(?!(?:sin|cos|tan|cot|sec|csc|log|ln|lim|mod|gcd|lcm|mol|atm|deg|rad)\b)[A-Za-z]{3,}\b/i.test(seg)) {
      return [seg];
    }
    // قوس مفتوح غير مغلق في بداية المقطع (مثل "(t = 0s: 20 m/s" قبل الفاصلة) لا يرفع عمق الأقواس لبقية المقطع
    let scanFrom = 0;
    let openBal = 0;
    for (let i = 0; i < seg.length; i++) {
      if (seg[i] === '(' || seg[i] === '[' || seg[i] === '{') openBal++;
      else if ((seg[i] === ')' || seg[i] === ']' || seg[i] === '}') && openBal > 0) openBal--;
    }
    if (openBal > 0) {
      const mLead = seg.match(/^[ \t]*\(/);
      if (mLead) scanFrom = mLead[0].length;
    }
    const parts = [];
    let start = 0;
    let depth = 0;
    for (let i = scanFrom; i < seg.length; i++) {
      const ch = seg[i];
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if ((ch === ')' || ch === ']' || ch === '}') && depth > 0) depth--;
      else if (depth === 0 && ch === ':' && i > 0 && !/\s/.test(seg[i - 1]) && (seg[i + 1] === ' ' || seg[i + 1] === '\t')) {
        let j = i + 1;
        while (j < seg.length && (seg[j] === ' ' || seg[j] === '\t')) j++;
        parts.push(seg.slice(start, i));
        parts.push(seg.slice(i, j));
        start = j;
        i = j - 1;
      }
    }
    // نقطتان علويتان واحدة فقط: التناسب «a: b = c: d» وجداول «X: … | Y: …» تبقى كتلة واحدة كي لا تنفصل القيم عن أسمائها
    if (parts.length !== 2) return [seg];
    parts.push(seg.slice(start));
    return parts;
  }

  function isolateLines(work) {
    const lines = work.split(/(\r?\n)/);
    return lines.map((part, idx) => {
      if (idx % 2 === 1) return part;
      const lineHasArabic = /[\u0600-\u06FF]/.test(part);
      return part.replace(/[^\u0600-\u06FF\u060C\u061B\u061F]+/g, (match, offset) => {
        const hasArabicBefore = offset > 0 && /[\u0600-\u06FF]/.test(part[offset - 1]);
        const endIdx = offset + match.length;
        const hasArabicAfter = endIdx < part.length && /[\u0600-\u06FF]/.test(part[endIdx]);

        const pipeChunks = lineHasArabic ? match.split(/([ \t]+\|[ \t]+)/) : [match];
        return pipeChunks.map((chunk, pIdx) => {
          if (lineHasArabic && pIdx % 2 === 1) return chunk;
          const chunkBeforeArabic = hasArabicBefore && pIdx === 0;
          const chunkAfterArabic = hasArabicAfter && pIdx === pipeChunks.length - 1;
          const subParts = splitAtUnmatchedParens(chunk);
          return subParts.map((sub, sIdx) => {
            const subBeforeArabic = (chunkBeforeArabic && sIdx === 0) || (chunkBeforeArabic && sIdx > 0 && /\)\s*$/.test(subParts[sIdx - 1]));
            const subAfterArabic = (chunkAfterArabic && sIdx === subParts.length - 1) || (chunkAfterArabic && sIdx < subParts.length - 1 && /^\s*\(/.test(subParts[sIdx + 1]));
            const colonParts = splitAtTopLevelColon(sub, lineHasArabic && !/[ \t]\|[ \t]/.test(part));
            return colonParts.map((piece, cIdx) => {
              if (cIdx % 2 === 1) return piece;
              if (!piece) return piece;
              const pieceAtLineStart = offset === 0 && pIdx === 0 && sIdx === 0 && cIdx === 0;
              const pieceBeforeArabic = subBeforeArabic && cIdx === 0;
              const pieceAfterArabic = subAfterArabic && cIdx === colonParts.length - 1;
              const trimmed = trimMathRun(piece, pieceAtLineStart, pieceBeforeArabic, pieceAfterArabic);
              if (!isMathSpan(trimmed)) return piece;
              // سنوات قبل الميلاد تنازلية لكنها مدى لا طرح
              if (/^\d+\s*-\s*\d+$/.test(trimmed) && /^\s*ق\s*\.?\s*م/.test(part.slice(endIdx))) return piece;
              const pos = piece.indexOf(trimmed);
              const prefix = piece.slice(0, pos);
              const suffix = piece.slice(pos + trimmed.length);
              return `${prefix}${SPAN_OPEN}${trimmed}${SPAN_CLOSE}${suffix}`;
            }).join('');
          }).join('');
        }).join('');
      });
    }).join('');
  }

  // تجنب المساس بالكتل المعزولة مسبقاً أو وسوم HTML (باستثناء <mark> و <code>)
  const tokenRe = /(<(?:span|div)\b[^>]*\bdir\s*=\s*['"]ltr['"][^>]*>[\s\S]*?<\/(?:span|div)>|<code\b[^>]*>[\s\S]*?<\/code>|<(?!\/?mark\b)(?:\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^>]*)?|!--[\s\S]*?--)>)/gi;
  let result = '';
  let lastIndex = 0;
  for (const m of htmlText.matchAll(tokenRe)) {
    const start = m.index || 0;
    if (start > lastIndex) {
      result += isolatePlainSegment(htmlText.slice(lastIndex, start));
    }
    const tagBlock = m[0];
    if (/^<code\b/i.test(tagBlock) && !/\bdir\s*=/i.test(tagBlock) && !/[\u0600-\u06FF]/.test(tagBlock)) {
      result += tagBlock.replace(/^<code\b/i, '<code dir="ltr" class="math-ltr-code"');
    } else {
      result += tagBlock;
    }
    lastIndex = start + tagBlock.length;
  }
  if (lastIndex < htmlText.length) {
    result += isolatePlainSegment(htmlText.slice(lastIndex));
  }
  return result;
}

// عرض مدى أرقام الفقرات داخل عناوين مجموعات التمارين بصيغة «(من 5 إلى 8)» دون تغيير البيانات المخزنة
function formatExerciseNumDisplay(numStr) {
  const raw = String(numStr || '');
  if (!raw) return '';
  return raw.replace(/\(\s*([0-9٠-٩]+)\s*[-–−]\s*([0-9٠-٩]+)\s*\)/g, '(من $1 إلى $2)');
}
window.formatExerciseNumDisplay = formatExerciseNumDisplay;

// العزل نفسه لنصوص <text> في الرسوم: SVG لا يقبل span، فتُستعمل محارف العزل (LRI وRLI وPDI)
function isolateSvgTextMath(svgStr) {
  return String(svgStr || '').replace(/(<text\b[^>]*>)([^<]+)(<\/text>)/g, (whole, open, content, close) => {
    if (!/[\u0600-\u06FF]/.test(content) || /[\u2066-\u2069]/.test(content)) return whole;
    const isolated = isolateInlineMathHTML(content);
    if (isolated === content) return whole;
    const marked = isolated.replace(/<span dir="ltr" class="math-ltr">/g, '\u2066').replace(/<\/span>/g, '\u2069');
    // نص يبدأ بالعربية يُقرأ كله من اليمين، ولو كان اتجاه الرسم LTR
    const firstLetter = content.match(/[A-Za-z\u0370-\u03FF\u0600-\u06FF]/);
    const startsArabic = firstLetter && /[\u0600-\u06FF]/.test(firstLetter[0]);
    return open + (startsArabic ? `\u2067${marked}\u2069` : marked) + close;
  });
}

// =========================================================================
// دوال البحث الدقيق عن صفحات الكتب (الطالب / النشاط) وتمييز كلمات الحل النموذجي
// =========================================================================

function normalizeDigitsForSearch(str) {
  return String(str || '')
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06F0));
}

function parseBookPageSearchQuery(rawQuery, currId = null, preferredBookType = 'all') {
  const q = normalizeDigitsForSearch(rawQuery)
    .replace(/\s+/g, ' ')
    .trim();
  if (!q) return null;

  const hasDualBook = currId === null || (typeof hasActivityBookCurriculum === 'function' ? hasActivityBookCurriculum(currId) : Number(currId) === 3);
  const fallbackBook = (hasDualBook && (preferredBookType === 'student' || preferredBookType === 'activity'))
    ? preferredBookType
    : 'all';

  const abTok = "(?:ab|activity\\s*book|activity|كتاب\\s*النشاط|كراس\\s*النشاط|كراس|النشاط|نشاط|كتاب\\s*التمرينات|التمرينات|تمرينات)";
  const sbTok = "(?:sb|student(?:'|’)?s?\\s*book|student\\s*book|student|كتاب\\s*الطالب|الطالب|طالب|كتاب\\s*التلميذ|التلميذ|تلميذ|المنهجي|منهجي)";
  const pagePrefix = "(?:(?:من\\s*)?(?:ص\\.?|(?:ال)?صفح[ةه](?:\\s*رقم)?|pp?\\.?|page))";

  const patterns = [
    { re: new RegExp(`^${abTok}\\s*(?:[:\\-–./،,]\\s*)*\\s*(?:${pagePrefix}\\s*)?(\\d{1,4})$`, 'i'), bookType: 'activity', explicitBook: true, explicitPagePrefix: true },
    { re: new RegExp(`^${sbTok}\\s*(?:[:\\-–./،,]\\s*)*\\s*(?:${pagePrefix}\\s*)?(\\d{1,4})$`, 'i'), bookType: 'student', explicitBook: true, explicitPagePrefix: true },
    { re: new RegExp(`^(?:${pagePrefix}\\s*)?(\\d{1,4})\\s*(?:من\\s*|[،,]\\s*)?${abTok}$`, 'i'), bookType: 'activity', explicitBook: true, explicitPagePrefix: true },
    { re: new RegExp(`^(?:${pagePrefix}\\s*)?(\\d{1,4})\\s*(?:من\\s*|[،,]\\s*)?${sbTok}$`, 'i'), bookType: 'student', explicitBook: true, explicitPagePrefix: true },
    { re: /^(?:ص\.?|(?:ال)?صفح[ةه](?:\s*رقم)?|pp?\.?|page)\s*(\d{1,4})$/i, bookType: null, explicitBook: false, explicitPagePrefix: true },
    { re: /^(\d{1,3})$/, bookType: null, explicitBook: false, explicitPagePrefix: false }
  ];

  for (const pat of patterns) {
    const m = q.match(pat.re);
    if (!m) continue;
    const pageNum = parseInt(m[1], 10);
    const maxCap = (pat.explicitBook || pat.explicitPagePrefix) ? 9999 : 300;
    if (!Number.isFinite(pageNum) || pageNum < 1 || pageNum > maxCap) return null;
    let bookType = pat.bookType || fallbackBook;
    if (currId !== null && !hasDualBook) {
      bookType = 'student';
    }
    return {
      pageNum,
      bookType,
      explicitBook: pat.explicitBook,
      explicitPagePrefix: pat.explicitPagePrefix
    };
  }
  return null;
}

// الصور متاحة حتى للغلاف والفهارس التي لا ترتبط بمقطع دراسي.
function bookPageLinks(currId, pageInfo, subjectLabel = '') {
  const reg = SUBJECT_REGISTRY_BY_ID[Number(currId)];
  if (!reg || reg.hasScannedPages === false || !pageInfo) return '';
  const p = pageInfo.pageNum;
  if (!Number.isInteger(p) || p < 1) return '';
  const labels = getBookLabelsForCurriculum(currId);
  return ['student', 'activity'].map(book => {
    if (pageInfo.bookType !== 'all' && pageInfo.bookType !== book) return '';
    if (p > getCurriculumPageBounds(currId, book)) return '';
    const title = book === 'activity' ? labels.activityShort : labels.studentShort;
    const caption = subjectLabel ? subjectLabel + ' · ' + title : title;
    return `<button type="button" class="btn btn-secondary btn-sm book-page-link" data-action="open-book-page-modal" data-curr-id="${Number(currId)}" data-book-type="${book}" data-page="${p}">📖 ${escapeHtml(caption)} · ص ${p}</button>`;
  }).join('');
}

function getCurriculumPageBounds(currId, bookType = 'student') {
  if (currId === null || currId === undefined || currId === '') return null;
  const reg = SUBJECT_REGISTRY_BY_ID[Number(currId)];
  if (!reg) return null;
  if (bookType === 'activity') {
    return (reg.activityPagesCount && reg.activity_image_folder) ? Number(reg.activityPagesCount) : 0;
  }
  if (bookType === 'all') {
    const sbMax = Number(reg.pagesCount) || 0;
    const abMax = (reg.activityPagesCount && reg.activity_image_folder) ? Number(reg.activityPagesCount) : 0;
    const mx = Math.max(sbMax, abMax);
    return mx > 0 ? mx : null;
  }
  return Number(reg.pagesCount) || null;
}

function getBookLabelsForCurriculum(currId) {
  const id = Number(currId);
  const reg = SUBJECT_REGISTRY_BY_ID[id] || null;
  const isEn = isEnglishCurriculum(id);
  const hasDual = hasActivityBookCurriculum(id);
  if (!hasDual) {
    return {
      hasDual: false,
      isEnglish: isEn,
      studentShort: isEn ? 'كتاب الطالب' : 'الكتاب',
      studentFull: isEn ? 'كتاب الطالب (SB)' : 'الكتاب',
      studentCompact: isEn ? 'الطالب' : 'الكتاب',
      activityShort: '',
      activityFull: '',
      activityCompact: '',
      barLabel: ''
    };
  }
  if (isEn) {
    return {
      hasDual: true,
      isEnglish: true,
      studentShort: 'كتاب الطالب',
      studentFull: 'كتاب الطالب (SB)',
      studentCompact: 'الطالب',
      activityShort: 'كتاب النشاط',
      activityFull: 'كتاب النشاط (AB)',
      activityCompact: 'النشاط',
      barLabel: '📘 كتب الإنجليزية:'
    };
  }
  const icon = (reg && reg.icon) || '📚';
  const subj = (reg && (reg.subject || reg.shortName)) || 'المادة';
  return {
    hasDual: true,
    isEnglish: false,
    studentShort: 'كتاب التلميذ',
    studentFull: 'كتاب التلميذ',
    studentCompact: 'التلميذ',
    activityShort: 'كتاب التمرينات',
    activityFull: 'كتاب التمرينات',
    activityCompact: 'التمرينات',
    barLabel: `${icon} كتب ${subj}:`
  };
}

function sanitizeBookPageNumbers(rawList, currId = null, bookType = 'student') {
  if (!Array.isArray(rawList) || rawList.length === 0) return [];
  const hasCurr = currId !== null && currId !== undefined && currId !== '';
  const maxBound = hasCurr ? getCurriculumPageBounds(currId, bookType) : null;
  if (bookType === 'activity' && maxBound === 0) return [];
  const seen = new Set();
  for (let i = 0; i < rawList.length; i++) {
    const val = rawList[i];
    if (val === null || val === undefined || val === '') continue;
    const n = Number(val);
    if (!Number.isInteger(n) || n < 1) continue;
    if (maxBound !== null && n > maxBound) continue;
    seen.add(n);
  }
  return Array.from(seen).sort((a, b) => a - b);
}

function getChunkBookType(chunk, currId) {
  const hasDual = hasActivityBookCurriculum(currId);
  if (!hasDual) return 'student';
  return Boolean(chunk && (chunk.is_activity_book || chunk.activity_book)) ? 'activity' : 'student';
}

function extractChunkBookPages(currId, chunk, lesson = null, options = {}) {
  const cId = Number(currId);
  const hasDual = hasActivityBookCurriculum(cId);
  const bookType = getChunkBookType(chunk, cId);
  const isActivity = bookType === 'activity';
  const hasExplicitPages = Boolean(chunk && Array.isArray(chunk.pages) && chunk.pages.length > 0);
  const raw = [];

  if (chunk) {
    if (hasExplicitPages) {
      for (let i = 0; i < chunk.pages.length; i++) raw.push(chunk.pages[i]);
    }
    if (isActivity) {
      if (chunk.activity_book_page !== undefined && chunk.activity_book_page !== null && chunk.activity_book_page !== '') {
        raw.push(chunk.activity_book_page);
      }
      if (chunk.page !== undefined && chunk.page !== null && chunk.page !== '') raw.push(chunk.page);
      if (chunk.page_number !== undefined && chunk.page_number !== null && chunk.page_number !== '') raw.push(chunk.page_number);
    } else {
      if (chunk.page !== undefined && chunk.page !== null && chunk.page !== '') raw.push(chunk.page);
      if (chunk.page_number !== undefined && chunk.page_number !== null && chunk.page_number !== '') raw.push(chunk.page_number);
    }

    if (Array.isArray(chunk.exercises)) {
      for (let i = 0; i < chunk.exercises.length; i++) {
        const exPages = extractExercisePages(chunk.exercises[i]);
        for (let j = 0; j < exPages.length; j++) raw.push(exPages[j]);
      }
    }

    if (hasDual && isActivity && lesson && Array.isArray(lesson.activity_book_pages) && lesson.activity_book_pages.length > 0) {
      let abChunksCount = Number.isInteger(options.abChunksCount) ? options.abChunksCount : null;
      if (abChunksCount === null) {
        abChunksCount = Array.isArray(lesson.chunks)
          ? lesson.chunks.filter(ck => getChunkBookType(ck, cId) === 'activity').length
          : 1;
      }
      if (abChunksCount <= 1) {
        for (let i = 0; i < lesson.activity_book_pages.length; i++) raw.push(lesson.activity_book_pages[i]);
      }
    }
  }

  const pages = sanitizeBookPageNumbers(raw, cId, bookType);
  return {
    bookType,
    isActivity,
    pages,
    sbPages: isActivity ? [] : pages,
    abPages: isActivity ? pages : [],
    primaryPage: pages.length > 0 ? pages[0] : null,
    hasExplicitPages
  };
}

function extractLessonBookPages(currId, lesson) {
  const cId = Number(currId);
  const hasDual = hasActivityBookCurriculum(cId);
  const chunks = (lesson && Array.isArray(lesson.chunks)) ? lesson.chunks : [];
  const abChunksCount = chunks.filter(ck => getChunkBookType(ck, cId) === 'activity').length;
  const sbRaw = [];
  const abRaw = [];
  let hasExplicitPages = false;

  if (hasDual && lesson && Array.isArray(lesson.activity_book_pages)) {
    for (let i = 0; i < lesson.activity_book_pages.length; i++) abRaw.push(lesson.activity_book_pages[i]);
  }

  for (let i = 0; i < chunks.length; i++) {
    const info = extractChunkBookPages(cId, chunks[i], lesson, { abChunksCount });
    if (info.hasExplicitPages) hasExplicitPages = true;
    for (let j = 0; j < info.sbPages.length; j++) sbRaw.push(info.sbPages[j]);
    for (let j = 0; j < info.abPages.length; j++) abRaw.push(info.abPages[j]);
  }

  const sbPages = sanitizeBookPageNumbers(sbRaw, cId, 'student');
  const abPages = hasDual ? sanitizeBookPageNumbers(abRaw, cId, 'activity') : [];
  return {
    sbPages,
    abPages,
    sbMin: sbPages.length > 0 ? sbPages[0] : null,
    sbMax: sbPages.length > 0 ? sbPages[sbPages.length - 1] : null,
    abMin: abPages.length > 0 ? abPages[0] : null,
    abMax: abPages.length > 0 ? abPages[abPages.length - 1] : null,
    abChunksCount,
    hasExplicitPages
  };
}

function extractChapterBookPages(currId, chapter) {
  const cId = Number(currId);
  const hasDual = hasActivityBookCurriculum(cId);
  const lessons = (chapter && Array.isArray(chapter.lessons)) ? chapter.lessons : [];
  const sbRaw = [];
  const abRaw = [];
  let hasExplicitPages = false;

  for (let i = 0; i < lessons.length; i++) {
    const info = extractLessonBookPages(cId, lessons[i]);
    if (info.hasExplicitPages) hasExplicitPages = true;
    for (let j = 0; j < info.sbPages.length; j++) sbRaw.push(info.sbPages[j]);
    for (let j = 0; j < info.abPages.length; j++) abRaw.push(info.abPages[j]);
  }

  const sbPages = sanitizeBookPageNumbers(sbRaw, cId, 'student');
  const abPages = hasDual ? sanitizeBookPageNumbers(abRaw, cId, 'activity') : [];
  return {
    sbPages,
    abPages,
    sbMin: sbPages.length > 0 ? sbPages[0] : null,
    sbMax: sbPages.length > 0 ? sbPages[sbPages.length - 1] : null,
    abMin: abPages.length > 0 ? abPages[0] : null,
    abMax: abPages.length > 0 ? abPages[abPages.length - 1] : null,
    hasExplicitPages
  };
}

function isPageInInferredRange(sortedPages, pageNum, maxGap = 4) {
  if (!Array.isArray(sortedPages) || sortedPages.length < 2) return false;
  const p = Number(pageNum);
  if (!Number.isInteger(p) || p < 1) return false;
  for (let i = 0; i < sortedPages.length - 1; i++) {
    const a = sortedPages[i];
    const b = sortedPages[i + 1];
    if (p > a && p < b && (b - a) <= maxGap) {
      return true;
    }
  }
  return false;
}

if (typeof window !== 'undefined') {
  window.getCurriculumPageBounds = getCurriculumPageBounds;
  window.getBookLabelsForCurriculum = getBookLabelsForCurriculum;
  window.sanitizeBookPageNumbers = sanitizeBookPageNumbers;
  window.getChunkBookType = getChunkBookType;
  window.extractChunkBookPages = extractChunkBookPages;
  window.extractLessonBookPages = extractLessonBookPages;
  window.extractChapterBookPages = extractChapterBookPages;
  window.isPageInInferredRange = isPageInInferredRange;
}

function formatPageRangeBadge(pagesArr) {
  if (!Array.isArray(pagesArr) || pagesArr.length === 0) return '';
  const nums = Array.from(new Set(
    pagesArr
      .map(n => Number(n))
      .filter(n => Number.isInteger(n) && n >= 1)
  )).sort((a, b) => a - b);
  if (nums.length === 0) return '';

  const parts = [];
  let start = nums[0];
  let prev = nums[0];
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === prev + 1) {
      prev = nums[i];
    } else {
      parts.push(start === prev ? `${start}` : `${start}–${prev}`);
      start = nums[i];
      prev = nums[i];
    }
  }
  parts.push(start === prev ? `${start}` : `${start}–${prev}`);
  return parts.join(', ');
}

function extractExercisePages(ex) {
  if (!ex || !ex.num) return [];
  const raw = normalizeDigitsForSearch(ex.num);
  const found = new Set();
  const clauseRe = /(?:pages?|pp\.?|ص\.?|صفح[ةه])\s*([0-9\s,\-–&وand]+)/gi;
  let m;
  while ((m = clauseRe.exec(raw)) !== null) {
    const seg = m[1] || '';
    const rangeRe = /(\d{1,3})\s*[-–]\s*(\d{1,3})/g;
    let rm;
    const segWithoutRanges = seg.replace(rangeRe, (_, aStr, bStr) => {
      const a = parseInt(aStr, 10);
      const b = parseInt(bStr, 10);
      if (a >= 1 && b >= a && b - a <= 15) {
        for (let p = a; p <= b; p++) found.add(p);
      } else {
        if (a >= 1 && a <= 300) found.add(a);
        if (b >= 1 && b <= 300) found.add(b);
      }
      return ' ';
    });
    const singleRe = /\b(\d{1,3})\b/g;
    let sm;
    while ((sm = singleRe.exec(segWithoutRanges)) !== null) {
      const n = parseInt(sm[1], 10);
      if (n >= 1 && n <= 300) found.add(n);
    }
  }
  return Array.from(found).sort((a, b) => a - b);
}

function formatInlineBoldHtml(html) {
  if (!html || typeof html !== 'string' || !html.includes('**')) return html || '';
  return html.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, txt) => (
    tag ? tag : txt.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
  ));
}

function formatHighlightedExerciseAnswer(rawQuestion, rawAnswer, meta = {}) {
  const ansStr = String(rawAnswer ?? '');
  if (!ansStr) return '';

  const useMath = Boolean(meta.useMathFmt) && typeof formatPhysicsMath === 'function';
  // تحويل **...** إلى <strong> قبل عزل المعادلات كي لا تُبتلع العلامة داخل <span dir="ltr">
  const applyMath = (html) => {
    const bolded = formatInlineBoldHtml(String(html));
    return useMath ? formatPhysicsMath(bolded) : bolded;
  };

  // إذا كان الجواب يحتوي مسبقاً على وسوم HTML منسقة يدوياً فلا نعبث به
  if (/<[a-z][^>]*>/i.test(ansStr)) {
    const bolded = formatInlineBoldHtml(ansStr);
    return useMath ? formatPhysicsMath(bolded) : bolded;
  }

  const qStr = String(rawQuestion ?? '');
  const titleCombined = `${meta.exerciseTitle || ''} ${meta.exerciseTitleAr || ''}`;
  const isExcludedTitle = /\b(order|jumbled|punctuation|punctuate)\b|رتب\s*الكلمات|علامات\s*الترقيم|التنقيط/i.test(titleCombined);

  const hasBlank = /_{2,}|\.{3,}|…|\(\s*\)|\[\s*\]/.test(qStr);
  const hasInlineChoice = /\([^()]*[a-zA-Z\u0621-\u064A][^()]*\s*[/|]\s*[^()]*[a-zA-Z\u0621-\u064A][^()]*\)|\[[^\[\]]*[a-zA-Z\u0621-\u064A][^\[\]]*\s*[/|]\s*[^\[\]]*[a-zA-Z\u0621-\u064A][^\[\]]*\]/.test(qStr);
  const hasOptions = Array.isArray(meta.options) && meta.options.length > 0;
  const hasWordsBox = Array.isArray(meta.wordsBox) && meta.wordsBox.length > 0;
  const isFillChoiceTitle = /\b(complete|fill|blank|gap|choose|circle|correct\s+the)\b|أكمل|املأ|فراغ|اختر|المكان\s*الخالي|صحح\s*الأخطاء|صحح\s*الخطأ/i.test(titleCombined);

  const hasValidBracketFills = (str) => {
    const matches = String(str || '').match(/\[([^\[\]]+)\]/g);
    if (!matches) return false;
    return matches.some(tok => {
      const inner = tok.slice(1, -1).trim();
      return Boolean(inner) && !/^[✓✗✔✘xX•\s]+$/.test(inner);
    });
  };

  if (isExcludedTitle && !hasValidBracketFills(ansStr)) {
    return applyMath(escapeHtml(ansStr));
  }
  if (!hasBlank && !hasInlineChoice && !hasOptions && !hasWordsBox && !isFillChoiceTitle) {
    return applyMath(escapeHtml(ansStr));
  }

  const isEn = Boolean(meta.isEnglish);
  const wrapMark = (txt) => `<mark class="ans-blank-highlight">${escapeHtml(txt)}</mark>`;

  const replaceBracketFills = (text) => {
    let changed = false;
    let out = '';
    let last = 0;
    const re = /\[([^\[\]]+)\]/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const inner = m[1];
      const trimmed = inner.trim();
      if (!trimmed || /^[✓✗✔✘xX•\s]+$/.test(trimmed)) continue;
      out += escapeHtml(text.slice(last, m.index));
      out += wrapMark(inner);
      last = m.index + m[0].length;
      changed = true;
    }
    out += escapeHtml(text.slice(last));
    return { html: out, changed };
  };

  const normWord = (w, arabicMode) => {
    let s = String(w || '')
      .replace(/\^[a-z0-9]+/gi, '')
      .replace(/^["'«“‘(\[]+|["'»”’).,;:!?؟،؛\]]+$/g, '');
    if (!s) return '';
    return arabicMode ? normalizeArabicSearchText(s) : s.toLowerCase();
  };

  const tokenizeQuestion = (qText, arabicMode) => {
    let cleaned = String(qText || '')
      .replace(/^[a-z0-9٠-٩]+\s*[).\-–:]\s+/i, '')
      .replace(/\b(?:example|prompts?|correction)\s*:\s*/gi, ' ')
      .replace(/_{2,}(?:\s*\([a-z0-9]+\))?(?:\^[a-z0-9]+)?/gi, ' ')
      .replace(/\.{3,}|…/g, ' ')
      .replace(/\([^()]*[/|][^()]*\)|\[[^\[\]]*[/|][^\[\]]*\]/g, ' ')
      .replace(/\(\s*(?:not\s+)?[a-z']{1,25}(?:\s*,\s*[a-z']{1,25})*\s*\)(?=\s|$|[.,!?])/gi, ' ');
    const rawParts = cleaned.split(/\s+/).filter(Boolean);
    const toks = [];
    for (const part of rawParts) {
      const n = normWord(part, arabicMode);
      if (n) toks.push(n);
    }
    return toks;
  };

  const tokenizeAnswer = (aText, arabicMode) => {
    const tokens = [];
    const re = /\S+/g;
    let m;
    while ((m = re.exec(aText)) !== null) {
      const raw = m[0];
      const norm = normWord(raw, arabicMode);
      tokens.push({
        raw,
        norm,
        start: m.index,
        end: m.index + raw.length,
        hasCaretTag: /\^[a-z0-9]+/i.test(raw)
      });
    }
    return tokens;
  };

  const highlightSentenceAgainstQuestion = (qLine, aLine) => {
    const cleanA = String(aLine || '');
    if (!cleanA.trim()) return { html: escapeHtml(cleanA), changed: false };

    if ((hasBlank || hasInlineChoice || isFillChoiceTitle) && hasValidBracketFills(cleanA)) {
      return replaceBracketFills(cleanA);
    }

    // فصل التذييل أو الشرح العربي في نهاية الجملة الإنجليزية حتى لا يتشوه أو يتظلل
    let mainPart = cleanA;
    let trailingPart = '';
    if (isEn) {
      const nlMatch = mainPart.match(/^([\s\S]+?)(\n+[\u0600-\u06FF][\s\S]*)$/);
      if (nlMatch) {
        mainPart = nlMatch[1];
        trailingPart = nlMatch[2] + trailingPart;
      }
      const trailParenM = mainPart.match(/^([\s\S]+?)(\s*(?:[—–\-]|➔|→)?\s*\([^()]*[\u0600-\u06FF][^()]*\)[.!]?)$/);
      if (trailParenM && /[a-zA-Z]/.test(trailParenM[1])) {
        mainPart = trailParenM[1];
        trailingPart = trailParenM[2] + trailingPart;
      }
    }
    // حفظ البادئة التوضيحية أو رقم الفرع في بداية السطر
    let prefixPart = '';
    const prefixM = mainPart.match(/^((?:(?:Correction|Model answer|الحل النموذجي(?:\s*المعتمد)?)\s*:\s*)|(?:[a-z0-9٠-٩]+\s*[).\-–]\s+)|(?:[AB]\s*:\s+))/i);
    if (prefixM) {
      prefixPart = prefixM[1];
      mainPart = mainPart.slice(prefixPart.length);
    }

    if (!isEn) {
      // في النصوص العربية: إذا كان الجواب عبارة عن كلمة/عبارة قصيرة يتبعها تعليل بين قوسين، نُبرز الكلمة المختارة ونُبقي التعليل دون تظليل
      const arShortParenM = mainPart.match(/^([^\n()]{1,45}?)\s*(\([^()]{3,}\)[.،!]?)$/);
      if (arShortParenM && (hasBlank || hasInlineChoice || hasOptions || isFillChoiceTitle)) {
        const chosenWords = arShortParenM[1].trim().split(/\s+/).length;
        if (chosenWords <= 4) {
          return {
            html: escapeHtml(prefixPart) + wrapMark(arShortParenM[1].trim()) + ' ' + escapeHtml(arShortParenM[2]),
            changed: true
          };
        }
      }
    }

    const arabicMode = /[\u0600-\u06FF]/.test(mainPart) && !isEn;
    const qToks = tokenizeQuestion(qLine, arabicMode);
    const aToks = tokenizeAnswer(mainPart, arabicMode);

    if (qToks.length === 0 || aToks.length === 0) {
      return { html: escapeHtml(cleanA), changed: false };
    }

    // مصفوفة أطول تسلسل مشترك (LCS) لمطابقة كلمات السؤال الأصلية مع الجملة المعاد كتابتها
    const n = qToks.length;
    const mLen = aToks.length;
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(mLen + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = mLen - 1; j >= 0; j--) {
        if (qToks[i] && qToks[i] === aToks[j].norm) {
          dp[i][j] = dp[i + 1][j + 1] + 1;
        } else {
          dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
        }
      }
    }

    const matchedA = new Uint8Array(mLen);
    let i = 0;
    let j = 0;
    let lcsCount = 0;
    while (i < n && j < mLen) {
      if (qToks[i] && qToks[i] === aToks[j].norm) {
        matchedA[j] = 1;
        lcsCount++;
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        i++;
      } else {
        j++;
      }
    }

    // بالنسبة للعلامات الصريحة مثل ^d / ^e نضمن عدّ الكلمة الموسومة ككلمة مُضافة
    for (let k = 0; k < mLen; k++) {
      if (aToks[k].hasCaretTag) matchedA[k] = 0;
    }

    const changedIndices = [];
    for (let k = 0; k < mLen; k++) {
      if (!matchedA[k] && aToks[k].norm) changedIndices.push(k);
    }

    const minLcs = (qToks.length <= 2 && hasBlank) ? 1 : 2;
    if (lcsCount < minLcs || changedIndices.length === 0 || (changedIndices.length / mLen) > 0.78) {
      return { html: escapeHtml(cleanA), changed: false };
    }

    // تجميع التتابعات المتصلة من الكلمات المضافة/المختارة
    const spans = [];
    let runStartIdx = -1;
    let runEndIdx = -1;
    for (let k = 0; k < mLen; k++) {
      const isAdded = !matchedA[k] && Boolean(aToks[k].norm);
      if (isAdded) {
        if (runStartIdx === -1) runStartIdx = k;
        runEndIdx = k;
      } else if (!matchedA[k] && runStartIdx !== -1 && /^[\-&,]+$/.test(aToks[k].raw)) {
        runEndIdx = k;
      } else if (runStartIdx !== -1) {
        spans.push([aToks[runStartIdx].start, aToks[runEndIdx].end]);
        runStartIdx = -1;
        runEndIdx = -1;
      }
    }
    if (runStartIdx !== -1) {
      spans.push([aToks[runStartIdx].start, aToks[runEndIdx].end]);
    }
    if (spans.length === 0) {
      return { html: escapeHtml(cleanA), changed: false };
    }

    // فصل علامات الترقيم النهائية (. ? ! , :) عن حدود الإبراز عند تطابقها مع بنية الجملة
    const qEndsWithPunct = /[.?!)]["'»”]*\s*$/.test(qLine.trim());
    let bodyOut = '';
    let cursor = 0;
    for (const [sPos, ePos] of spans) {
      if (sPos > cursor) bodyOut += escapeHtml(mainPart.slice(cursor, sPos));
      let seg = mainPart.slice(sPos, ePos);
      let leadPunct = '';
      let trailPunct = '';
      const leadM = seg.match(/^(["'«“‘(\[]+)(.*)$/);
      if (leadM && leadM[2]) {
        leadPunct = leadM[1];
        seg = leadM[2];
      }
      const trailM = seg.match(/^([\s\S]*?)([.,;:!?؟،؛)"'»”\]\^a-z0-9]+)$/i);
      if (trailM && trailM[1]) {
        const suffixOnly = trailM[2];
        // إبقاء علامات ^d/^e خارج التظليل فقط إذا كانت علامة ترقيم خالصة
        if (/^[.,;:!?؟،؛)"'»”\]]+$/.test(suffixOnly) && (qEndsWithPunct || /[.,;:!?؟،؛]$/.test(suffixOnly))) {
          seg = trailM[1];
          trailPunct = suffixOnly;
        } else {
          const caretTail = seg.match(/^([\s\S]*?)(\^[a-z0-9]+[.,;:!?؟،؛]*)$/i);
          if (caretTail && caretTail[1]) {
            seg = caretTail[1];
            trailPunct = caretTail[2];
          }
        }
      }
      bodyOut += escapeHtml(leadPunct) + (seg ? wrapMark(seg) : '') + escapeHtml(trailPunct);
      cursor = ePos;
    }
    if (cursor < mainPart.length) {
      bodyOut += escapeHtml(mainPart.slice(cursor));
    }

    return {
      html: escapeHtml(prefixPart) + bodyOut + escapeHtml(trailingPart),
      changed: true
    };
  };

  // الحالة 1: إجابات بصيغة key -> "Full sentence" أو key ➔ Full sentence (مثل الوحدة 2 و 8)
  const arrowSplitM = ansStr.match(/^([^\n]{1,90}?)\s*(->|➔|→)\s*([\s\S]+)$/);
  if (arrowSplitM) {
    const [, rawKeyPart, arrowSym, rawRight] = arrowSplitM;
    const quotedM = rawRight.match(/^(["'«“])([\s\S]+?)(["'»”])([\s\S]*)$/);
    const renderKeyHtml = (kPart) => kPart.split(/(\s*\/\s*)/).map(part => {
      if (/^\s*\/\s*$/.test(part)) return escapeHtml(part);
      const parenSplit = part.match(/^([\s\S]*?)(\s*\([^()]*\)\s*)$/);
      if (parenSplit && parenSplit[1].trim()) {
        return wrapMark(parenSplit[1].trim()) + escapeHtml(parenSplit[2]);
      }
      return part.trim() ? wrapMark(part.trim()) : escapeHtml(part);
    }).join('');
    if (quotedM) {
      const [, qOpen, quotedSentence, qClose, restTail] = quotedM;
      const sentRes = highlightSentenceAgainstQuestion(qStr, quotedSentence);
      const fullHtml = `${renderKeyHtml(rawKeyPart)} ${escapeHtml(arrowSym)} ${escapeHtml(qOpen)}${sentRes.html}${escapeHtml(qClose)}${escapeHtml(restTail)}`;
      return applyMath(fullHtml);
    }
    const rightSentRes = highlightSentenceAgainstQuestion(qStr, rawRight);
    if (rightSentRes.changed) {
      const fullHtml = `${renderKeyHtml(rawKeyPart)} ${escapeHtml(arrowSym)} ${rightSentRes.html}`;
      return applyMath(fullHtml);
    }
  }

  // الحالة 2: إجابات مقطعية مفهرسة a: word | b: word (النص الكامل: '...')
  const labeledFullM = ansStr.match(/^((?:[a-z]\s*:\s*[^|\n]+(?:\s*\|\s*)?)+)\s*(\(النص الكامل:\s*['"«“])([\s\S]+?)(['"»”]\))([\s\S]*)$/i);
  if (labeledFullM) {
    const [, pairsPart, openLabel, fullBody, closeLabel, tail] = labeledFullM;
    const pairsHtml = pairsPart.replace(/([a-z]\s*:\s*)([^|\n]+)/gi, (_, lbl, val) => {
      const trimmedVal = val.trim();
      const spaceTail = val.slice(val.indexOf(trimmedVal) + trimmedVal.length);
      return `${escapeHtml(lbl)}${trimmedVal ? wrapMark(trimmedVal) : ''}${escapeHtml(spaceTail)}`;
    });
    const sentRes = highlightSentenceAgainstQuestion(qStr, fullBody);
    const fullHtml = `${pairsHtml} ${escapeHtml(openLabel)}${sentRes.html}${escapeHtml(closeLabel)}${escapeHtml(tail)}`;
    return applyMath(fullHtml);
  }

  // الحالة 3: تمارين متعددة الأسطر مرقمة في السؤال والجواب
  const qLines = qStr.split('\n').map(s => s.trim()).filter(Boolean);
  const aLines = ansStr.split('\n').map(s => s.trim()).filter(Boolean);
  if (qLines.length > 1 && aLines.length > 1) {
    const qByNum = new Map();
    qLines.forEach(ql => {
      const nm = ql.match(/^([0-9٠-٩a-z]+)\s*[).\-–]/i);
      if (nm) qByNum.set(normalizeDigitsForSearch(nm[1]).toLowerCase(), ql);
    });
    if (qByNum.size > 0) {
      let anyLineChanged = false;
      const renderedLines = ansStr.split('\n').map(rawLine => {
        const nm = rawLine.trim().match(/^([0-9٠-٩a-z]+)\s*[).\-–]/i);
        const key = nm ? normalizeDigitsForSearch(nm[1]).toLowerCase() : null;
        const matchedQ = (key && qByNum.get(key)) || qStr;
        const res = highlightSentenceAgainstQuestion(matchedQ, rawLine);
        if (res.changed) anyLineChanged = true;
        return res.html;
      });
      if (anyLineChanged) {
        return applyMath(renderedLines.join('\n'));
      }
    }
  }

  // الحالة 4: مواءمة الجملة الواحدة أو النص المعاد كتابته
  const singleRes = highlightSentenceAgainstQuestion(qStr, ansStr);
  if (singleRes.changed) {
    return applyMath(singleRes.html);
  }

  // الحالة 5: إبراز الخيار المطابق عند وجود قائمة خيارات (options)
  if (hasOptions) {
    const ansLines = ansStr.split('\n');
    const firstLine = ansLines[0] || '';
    const candidates = [];
    meta.options.forEach(opt => {
      const rawOpt = String(opt || '').trim();
      if (!rawOpt) return;
      candidates.push(rawOpt);
      const stripped = rawOpt.replace(/^(?:[أ-يa-z0-9]{1,3}\s*[–\-.)]\s*)/i, '').trim();
      if (stripped && stripped !== rawOpt) candidates.push(stripped);
    });
    candidates.sort((a, b) => b.length - a.length);
    for (const cand of candidates) {
      const idx = firstLine.toLowerCase().indexOf(cand.toLowerCase());
      if (idx !== -1) {
        const before = firstLine.slice(0, idx);
        const exact = firstLine.slice(idx, idx + cand.length);
        const after = firstLine.slice(idx + cand.length);
        const rebuiltFirst = escapeHtml(before) + wrapMark(exact) + escapeHtml(after);
        const restLines = ansLines.slice(1).map(l => escapeHtml(l));
        const joined = [rebuiltFirst, ...restLines].join('\n');
        return applyMath(joined);
      }
    }
  }

  return applyMath(escapeHtml(ansStr));
}

// متغيرات الحالة المشتركة
var pendingUpdateData = null;
var pendingServiceWorker = null;

var appData = {
  gradeId: 'g8',
  lastByGrade: {},
  curriculums: [],
  currentCurriculumId: 3,
  currentLessonId: null
};

var selectedQuizAnswers = {};
var currentQuizQuestions = [];
var currentActiveGrammarFilter = 'all';
var currentCurriculumViewTab = 3;
var currentExamSubjectMode = 'auto';
var currentSelectedPastExamId = null;
var allExamSolutionsVisible = false;
