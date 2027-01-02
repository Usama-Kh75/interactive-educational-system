// =========================================================================
// المساعد التعليمي الذكي المحلي (Local AI Tutor) ومحركات المواد الثماني
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

window.__tutorSessionState = window.__tutorSessionState || {
  lastContext: null,
  activeRef: null,
  msgSeq: 0,
  contextsById: {},
  quizSeq: 0,
  quizzesById: {}
};

function getSavedTutorExplanationLevel() {
  const saved = (typeof lsGet === 'function') ? lsGet('tutor_explanation_level') : null;
  if (saved && ['standard', 'simple', 'deep', 'step_by_step'].includes(saved)) return saved;
  return 'standard';
}

function syncExplanationLevelSelect() {
  const sel = document.getElementById('explanationLevelSelect');
  if (!sel) return;
  const saved = getSavedTutorExplanationLevel();
  if (sel.value !== saved) sel.value = saved;
}

function onExplanationLevelChanged() {
  const sel = document.getElementById('explanationLevelSelect');
  if (!sel) return;
  const val = sel.value || 'standard';
  if (typeof lsSet === 'function') lsSet('tutor_explanation_level', val);
  if (window.__tutorSessionState) {
    window.__tutorSessionState.preferredLevel = val;
  }
}

function ensureAiPanelVisible() {
  if (window.innerWidth <= 1100 && typeof toggleMobileStudyDrawer === 'function') {
    toggleMobileStudyDrawer('ai', true);
    return;
  }
  const studyLayout = document.querySelector('.study-layout');
  const panel = document.getElementById('aiChatPanel');
  if (!studyLayout || !panel) return;
  const isHidden = studyLayout.classList.contains('hide-ai-panel') || panel.style.display === 'none';
  if (isHidden && typeof toggleAiChatPanel === 'function') {
    toggleAiChatPanel(true);
  }
}

function setTutorContextStrip(label) {
  const strip = document.getElementById('tutorContextStrip');
  const lbl = document.getElementById('tutorContextLabel');
  if (!strip || !lbl) return;
  if (label) {
    lbl.textContent = label;
    strip.classList.remove('hidden');
  } else {
    lbl.textContent = '';
    strip.classList.add('hidden');
  }
}

function clearTutorActiveContext() {
  if (window.__tutorSessionState) {
    window.__tutorSessionState.activeRef = null;
  }
  setTutorContextStrip('');
}

// تحديث الأسئلة السريعة المقترحة
function resetAiChatForLesson(lesson) {
  const chatMessages = document.getElementById('chatMessages');
  if (!chatMessages || !lesson) return;
  syncExplanationLevelSelect();
  clearTutorActiveContext();
  if (window.__tutorSessionState) {
    window.__tutorSessionState.lastContext = null;
  }

  const curr = (appData.curriculums || []).find(c => c.id === appData.currentCurriculumId) || {};
  const isChemistry = curr.id === 10 || (curr.subject && curr.subject.includes('كيمياء'));
  const isG5Social = curr.id === 507;
  const isSocial = !isG5Social && (curr.id === 9 || (curr.subject && curr.subject.includes('اجتماع')));
  const isMath = curr.id === 8 || (curr.subject && curr.subject.includes('رياضيات'));
  const isPhysics = curr.id === 7 || (curr.subject && curr.subject.includes('فيزياء'));
  const isG5ArabicGrammar = curr.id === 504;
  const isG5ArabicReading = curr.id === 505;
  const isG5Islamic = curr.id === 506;
  const isIslamic = !isG5Islamic && (curr.id === 6 || (curr.subject && curr.subject.includes('إسلام')));
  const isArabic = !isG5ArabicGrammar && !isG5ArabicReading && (curr.id === 4 || curr.id === 5 || (curr.subject && curr.subject.includes('عرب')));

  const isBiology = curr.id === 11 || (curr.subject && curr.subject.includes('أحياء'));

  let greeting = '';
  const safeTitle = typeof escapeHtml === 'function' ? escapeHtml(lesson.title) : lesson.title;
  if (isG5Social) {
    greeting = `أهلاً بك في درس «<strong>${safeTitle}</strong>» 🌍 (اجتماعيات الخامس الابتدائي). اسألني عن الخرائط، المحافظات، الأنهار، التضاريس، التاريخ، أو التربية الوطنية وسأشرحه لك مع رقم الصفحة والمخططات التوضيحية.`;
  } else if (isG5ArabicReading) {
    greeting = `أهلاً بك في درس «<strong>${safeTitle}</strong>» 📖 (قراءة الخامس الابتدائي). اسألني عن معنى مفردة أو بيت شعري أو أحداث قصة أو تدريب وسأشرحه لك مع رقم الصفحة والمخططات التوضيحية.`;
  } else if (isG5Islamic) {
    greeting = `أهلاً بك في درس «<strong>${safeTitle}</strong>» 🕌 (إسلامية الخامس الابتدائي). اسألني عن معنى آية أو حديث أو حكم أو تمرين وسأشرحه لك مع رقم الصفحة والمخططات التوضيحية.`;
  } else if (isG5ArabicGrammar) {
    greeting = `أهلاً بك في درس «<strong>${safeTitle}</strong>» 🖋️ (قواعد الخامس الابتدائي). اسألني عن أي قاعدة أو علامة إعراب أو تمرين وسأشرحه لك مع رقم الصفحة والمخططات التوضيحية.`;
  } else if (isBiology) {
    greeting = `أهلاً بك في درس «<strong>${safeTitle}</strong>» 🧬. اسألني عن أي مفهوم أو تصنيف أو تجربة وسأشرحها لك موثقةً برقم الصفحة مع الرسومات التوضيحية.`;
  } else if (isChemistry) {
    greeting = `أهلاً بك في درس «<strong>${safeTitle}</strong>» 🧪. اسألني عن التوزيع الإلكتروني أو الروابط أو المعادلات وسأشرحها لك بالصفحة والرسومات التوضيحية.`;
  } else if (isSocial) {
    greeting = `أهلاً بك في درس «<strong>${safeTitle}</strong>» 🌍. اسألني عن أي ظاهرة جغرافية أو حدث تاريخي وسأجيبك فوراً مع توثيق رقم الصفحة.`;
  } else if (isMath) {
    greeting = `أهلاً بك في درس «<strong>${safeTitle}</strong>» 📐. اسألني عن أي قانون أو خطوة حل أو رسم هندسي وسأشرحها لك فوراً بالخطوات والرسومات المتجهية.`;
  } else if (isPhysics) {
    greeting = `أهلاً بك في درس «<strong>${safeTitle}</strong>» ⚛️. اسألني عن أي قانون أو مسألة حسابية وسأشرحها لك بالمعادلات والرسومات التوضيحية.`;
  } else if (isIslamic) {
    greeting = `أهلاً بك في درس «<strong>${safeTitle}</strong>» 🕌. اسألني عن معاني الآيات أو الأحاديث أو الأحكام الفقهية وسأجيبك مع توثيق الصفحة.`;
  } else if (isArabic) {
    greeting = `أهلاً بك في درس «<strong>${safeTitle}</strong>» 📖. اسألني عن الإعراب أو القواعد النحوية والصرفية والإملاء وسأشرحها لك بالشواهد ورقم الصفحة.`;
  } else {
    greeting = `أهلاً بك في درس «<strong>${safeTitle}</strong>» 🇬🇧. اسألني عن أي مفردة أو قاعدة أو تمرين وسأشرحها لك بالصفحة مع إمكانية الاستماع صوتياً.`;
  }

  chatMessages.innerHTML = `
    <div class="message assistant">
      ${greeting}
    </div>
  `;
}

// تحديث الأسئلة السريعة المقترحة لكل مادة ودرس
function updateSuggestedChips(lesson, chunks = null) {
  const container = document.getElementById('suggestedChipsContainer');
  if (!container || !lesson) return;
  container.innerHTML = '';

  const curr = (appData.curriculums || []).find(c => c.id === appData.currentCurriculumId) || {};
  const isG5ArabicGrammar = curr.id === 504;
  const isG5ArabicReading = curr.id === 505;
  const isG5Islamic = curr.id === 506;
  const isG5Social = curr.id === 507;
  const isBiology = curr.id === 11 || (curr.subject && curr.subject.includes('أحياء'));
  const isChemistry = curr.id === 10 || (curr.subject && curr.subject.includes('كيمياء'));
  const isSocial = !isG5Social && (curr.id === 9 || (curr.subject && curr.subject.includes('اجتماع')));
  const isMath = curr.id === 8 || (curr.subject && curr.subject.includes('رياضيات'));
  const isPhysics = curr.id === 7 || (curr.subject && curr.subject.includes('فيزياء'));
  const isIslamic = !isG5Islamic && (curr.id === 6 || (curr.subject && curr.subject.includes('إسلام')));
  const isArabic = !isG5ArabicGrammar && !isG5ArabicReading && (curr.id === 4 || curr.id === 5 || (curr.subject && curr.subject.includes('عرب')));

  let suggestions = [];

  if (isG5Social) {
    suggestions = [
      `لخّص هذا الدرس «${lesson.title}»`,
      'ما الدول المجاورة للعراق من الجهات الأربع؟',
      'ما الأقسام التضاريسية الأربعة لسطح العراق؟'
    ];
  } else if (isG5ArabicReading) {
    suggestions = [
      `لخّص هذا الدرس «${lesson.title}»`,
      'ما المهارات الأربع في كتاب القراءة العربية؟',
      'اشرح قاعدة الألف اللينة المقصورة والممدودة'
    ];
  } else if (isG5Islamic) {
    suggestions = [
      `ما أهم ما يعلمنا إياه درس «${lesson.title}»؟`,
      'ما معنى التوحيد؟',
      'ما آداب المتعلم؟'
    ];
  } else if (isG5ArabicGrammar) {
    suggestions = [
      'ما الفرق بين عمل كان وأخواتها وعمل إنّ وكأنّ؟',
      'كيف نُعرب جمع المؤنث السالم في حالة النصب؟',
      'ما الفرق بين نون المثنى ونون جمع المذكر السالم؟'
    ];
  } else if (isBiology) {
    const lt = (lesson.title || '').toLowerCase();
    if (lt.includes('تصنيف') || lt.includes('مراتب') || lt.includes('تسمية') || lt.includes('ممالك')) {
      suggestions = [
        'اشرح قواعد التسمية الثنائية للاسم العلمي Canis familiaris مع الرسم',
        'ما هي المراتب التصنيفية السبع وممالك وايتكر الخمس؟',
        'قارن بين التماثل والمضاهاة مع الرسم التوضيحي'
      ];
    } else if (lt.includes('طليعيات') || lt.includes('أميبا') || lt.includes('براميسيوم') || lt.includes('يوغلينا')) {
      suggestions = [
        'قارن بين الأميبا والبراميسيوم واليوغلينا مع الرسم التشريحي',
        'اشرح تركيب الأميبا والأقدام الكاذبة والفجوة المتقلصة',
        'لماذا تجمع اليوغلينا بين صفات النبات والحيوان؟'
      ];
    } else if (lt.includes('فطريات') || lt.includes('أشنات')) {
      suggestions = [
        'ما هي أنواع الفطريات الرئيسية وطرائق تكاثرها مع الرسم؟',
        'ما هي الأشنات وكيف تتبادل المنفعة بين الفطر والطحلب؟',
        'لماذا لا تُصنّف الفطريات ضمن مملكة النباتات؟'
      ];
    } else if (lt.includes('نبات') || lt.includes('حزازيات') || lt.includes('سرخسيات') || lt.includes('بذرية')) {
      suggestions = [
        'اشرح ظاهرة تعاقب الأجيال في الحزازيات والسرخسيات مع الرسم',
        'قارن بين ذوات الفلقة الواحدة وذوات الفلقتين بالرسم',
        'ما الفرق بين معرات البذور ومغطات البذور؟'
      ];
    } else if (lt.includes('حيوان') || lt.includes('لافقري') || lt.includes('فقري')) {
      suggestions = [
        'ما هي شعب الحيوانات اللافقارية الثماني وخصائصها مع الرسم؟',
        'ما هي أصناف الحيوانات الفقارية الخمسة وتكيفاتها بالرسم؟',
        'ما الفرق بين الإسفنجيات والجوفمعويات والمفصليات؟'
      ];
    } else if (lt.includes('بيئة') || lt.includes('تلوث') || lt.includes('استدامة') || lt.includes('دورات') || lt.includes('توازن')) {
      suggestions = [
        'اشرح هرم الطاقة وسلسلة الغذاء بطاقة 10000 جول مع الرسم',
        'اشرح دورة النيتروجين ودورة الكربون والأكسجين بالرسم',
        'ما هي مشكلات التلوث البيئي وقواعد الاستدامة 3Rs؟'
      ];
    } else {
      suggestions = [
        'قارن بين الأميبا والبراميسيوم واليوغلينا مع الرسم التشريحي',
        'اشرح التسمية الثنائية للاسم العلمي Canis familiaris بالرسم',
        'اشرح هرم الطاقة في النظام البيئي بطاقة 10000 وحدة'
      ];
    }
  } else if (isChemistry) {
    const lt = (lesson.title || '').toLowerCase();
    if (lt.includes('ذري') || lt.includes('تكافؤ') || lt.includes('بناء')) {
      suggestions = [
        'ارسم التوزيع الإلكتروني لذرة وأيون الألمنيوم Al (13)',
        'ارسم البنية الإلكترونية لذرة وأيون النتروجين N (7)',
        'ما هو عدد التأكسد وإلكترونات التكافؤ؟'
      ];
    } else if (lt.includes('رابط') || lt.includes('ترابط') || lt.includes('أيون') || lt.includes('تساهم')) {
      suggestions = [
        'ارسم الرابطة الأيونية في كلوريد الصوديوم NaCl',
        'وضح بالرسم الرابطة التساهمية في جزيء الماء H2O والأمونيا NH3',
        'ما هو الفرق بين الرابطة الأيونية والرابطة التساهمية؟'
      ];
    } else if (lt.includes('معادل') || lt.includes('صيغ') || lt.includes('تفاعل')) {
      suggestions = [
        'كيف تتم موازنة المعادلة الكيميائية بالتفصيل؟',
        'ما هي أنواع التفاعلات الكيميائية الخمسة مع الرسم؟',
        'اشرح تشريح الصيغة الكيميائية وحساب عدد الذرات'
      ];
    } else if (lt.includes('حامض') || lt.includes('قاعد') || lt.includes('ملح') || lt.includes('ph') || lt.includes('دليل')) {
      suggestions = [
        'ما هو تعريف أرهينيوس للحامض والقاعدة؟',
        'حدد محلول قيمة pH له = 2 على مقياس الرقم الهيدروجيني',
        'كيف يحدث تفاعل التعادل لإنتاج الملح والماء؟'
      ];
    } else {
      suggestions = [
        'ارسم التوزيع الإلكتروني لذرة وأيون الألمنيوم Al (13)',
        'وضح بالرسم الرابطة الأيونية في كلوريد الصوديوم NaCl',
        'اشرح مقياس الرقم الهيدروجيني pH مع الرسم التوضيحي'
      ];
    }
  } else if (isSocial) {
    const lt = (lesson.title || '').toLowerCase();
    if (lt.includes('موقع') || lt.includes('تضاريس') || lt.includes('جبال') || lt.includes('هضاب') || lt.includes('سهول')) {
      suggestions = [
        'ما هو الموقع الفلكي والجغرافي للعالم العربي وأهميته؟',
        'ما هي السلاسل الجبلية الأربع في العالم العربي؟',
        'ما هي الهضاب والسهول الفيضية والساحلية بالعالم العربي؟',
        'ما هي مميزات قمة طوبقال وقمة هلكرد؟'
      ];
    } else if (lt.includes('مناخ') || lt.includes('أقاليم') || lt.includes('نبات')) {
      suggestions = [
        'ما هي الأقاليم المناخية الخمسة في العالم العربي؟',
        'ما الفرق بين مناخ البحر المتوسط والإقليم الصحراوي؟',
        'ما هي أنواع النبات الطبيعي وحشائش السافانا والسهوب؟',
        'ما هي العوامل المؤثرة في مناخ العالم العربي؟'
      ];
    } else if (lt.includes('مياه') || lt.includes('أنهار') || lt.includes('دجلة') || lt.includes('فرات') || lt.includes('نيل')) {
      suggestions = [
        'ما هو منبع ومصب وروافد نهري دجلة والفرات؟',
        'ما هي روافد نهر النيل وأطواله وسدوده الكبرى؟',
        'ما هي المياه الجوفية والينابيع وأهميتها الاقتصادية؟',
        'ما هي البحيرات والسدود المائية في العراق والعالم العربي؟'
      ];
    } else if (lt.includes('سكان') || lt.includes('هجرات') || lt.includes('توزيع')) {
      suggestions = [
        'ما هي الأقاليم السكانية الأربعة في العالم العربي ونسبها؟',
        'ما هي الهجرات التاريخية لسكان شبه الجزيرة العربية؟',
        'ما العوامل الطبيعية والبشرية المؤثرة في توزيع السكان؟'
      ];
    } else if (lt.includes('زراعة') || lt.includes('ثروة') || lt.includes('حيوانية') || lt.includes('سمكية')) {
      suggestions = [
        'ما هي أقاليم الزراعة الكبرى في العالم العربي؟',
        'ما هي أهم المحاصيل الزراعية الغذائية والصناعية؟',
        'ما هي أهمية الثروة الحيوانية والسمكية في العالم العربي؟'
      ];
    } else if (lt.includes('نفط') || lt.includes('غاز') || lt.includes('تعدين') || lt.includes('صناعة') || lt.includes('تجارة')) {
      suggestions = [
        'ما هي مميزات وخصائص النفط العربي وأهميته العالمية؟',
        'ما هي خامات التعدين الأخرى كالفوسفات والكبريت والحديد؟',
        'ما هي خصائص التجارة الخارجية والميزان التجاري العربي؟'
      ];
    } else if (lt.includes('شبه الجزيرة') || lt.includes('قبيلة') || lt.includes('مرأة') || lt.includes('أصنام') || lt.includes('حنيفية')) {
      suggestions = [
        'ما هو موقع ومناخ شبه الجزيرة العربية قبل الإسلام؟',
        'ما هو التنظيم القبلي ومكانة المرأة والأسرة عند العرب؟',
        'ما هي ديانة الحنيفية والفرق بينها وبين عبادة الأصنام؟',
        'ما هي أهم أسواق العرب وأشهر فنون العمارة؟'
      ];
    } else if (lt.includes('مكة') || lt.includes('قصي') || lt.includes('ندوة') || lt.includes('زمزم') || lt.includes('شتاء') || lt.includes('صيف')) {
      suggestions = [
        'كيف نشأت مكة وما قصة بئر زمزم وبناء الكعبة المشرفة؟',
        'ما دور قصي بن كلاب في توحيد قريش وتأسيس دار الندوة؟',
        'ما هي وظائف مكة الخمس: الرفادة والسقاية والحجابة واللواء والندوة؟',
        'ما هي رحلتا الشتاء والصيف وأهميتهما الاقتصادية؟'
      ];
    } else if (lt.includes('نبي') || lt.includes('رسول') || lt.includes('مولد') || lt.includes('بعثة') || lt.includes('فضول') || lt.includes('هجرة')) {
      suggestions = [
        'ما هو نسب النبي ﷺ ونشأته وأخلاقه الشريفة؟',
        'ما هو حلف الفضول ولماذا أثنى عليه النبي ﷺ؟',
        'كيف بدأت الدعوة سراً ثم جهراً في مكة المكرمة؟',
        'ما أسباب هجرة المسلمين الأولى والثانية إلى الحبشة؟',
        'ما هي بيعتا العقبة الأولى والثانية ونتائجهما؟'
      ];
    } else if (lt.includes('مدينة') || lt.includes('غزوة') || lt.includes('بدر') || lt.includes('أحد') || lt.includes('خندق') || lt.includes('حديبية') || lt.includes('وداع')) {
      suggestions = [
        'ما هي بنود ومبادئ وثيقة المدينة المنورة؟',
        'قارن بين أسباب ونتائج غزوتي بدر الكبرى وأحد',
        'ما دور سلمان الفارسي وخطة حفر الخندق في غزوة الأحزاب؟',
        'ما هي شروط صلح الحديبية ولماذا عُدّ فتحاً مبيناً؟',
        'ما هي المبادئ والحقوق الإنسانية في خطبة حجة الوداع؟'
      ];
    } else {
      suggestions = [
        'ما هو الموقع الجغرافي للعالم العربي وأهميته الاستراتيجية؟',
        'ما هي خصائص ومميزات النفط والغاز في العالم العربي؟',
        'ما هي وظائف مكة المكرمة الخمس قبل الإسلام؟',
        'ما هي المبادئ الدستورية لوثيقة المدينة المنورة؟',
        'ما هي حقوق الإنسان التي أعلنتها خطبة حجة الوداع؟'
      ];
    }
  } else if (isMath) {
    const lt = (lesson.title || '').toLowerCase();
    if (lt.includes('فيثاغورس') || lt.includes('حقيقية')) {
      suggestions = [
        'ارسم ومثّل نظرية فيثاغورس على مثلث (3, 4, 5)',
        'مثّل √8 ≈ 2.8 على مستقيم الأعداد',
        'كيف نحسب المسافة بين النقطتين A(1,1) و B(5,4) مع الرسم؟'
      ];
    } else if (lt.includes('متباين') || lt.includes('معادل')) {
      suggestions = [
        'مثّل المتباينة x ≥ 2 على مستقيم الأعداد',
        'مثّل المتباينة x < -3 على مستقيم الأعداد',
        'اشرح معادلات القيمة المطلقة والمتباينات'
      ];
    } else if (lt.includes('هندس') || lt.includes('توازي') || lt.includes('تطابق') || lt.includes('مجسم') || lt.includes('أشكال')) {
      suggestions = [
        'اشرح عكس مبرهنات التوازي والزوايا المتناظرة والمتبادلة مع الرسم',
        'ما هي حالات تطابق المثلثين (SSS, SAS, ASA) مع الرسم؟',
        'اشرح قوانين الأسطوانة والكرة والهرم والمخروط مع الرسم'
      ];
    } else if (lt.includes('إحداث') || lt.includes('ميل') || lt.includes('دال') || lt.includes('انعكاس') || lt.includes('انسحاب') || lt.includes('دوران')) {
      suggestions = [
        'اشرح حالات ميل المستقيم الأربع مع الرسم التوضيحي',
        'مثّل انسحاب النقطة A(3,5) أربع وحدات لليسار إلى A\'(-1,5)',
        'اشرح الانعكاس والدوران في المستوي الإحداثي مع الرسم'
      ];
    } else if (lt.includes('إحصاء') || lt.includes('احتمال') || lt.includes('شاربين') || lt.includes('شجري')) {
      suggestions = [
        'اشرح الساق والورقة وبيان الشاربين والقطاعات الدائرية مع الرسم',
        'اشرح التجربة العشوائية والرسم الشجري والاحتمالات مع الرسم',
        'كيف نحسب مقاييس النزعة المركزية والمدى؟'
      ];
    } else {
      suggestions = [
        'ارسم ومثّل نظرية فيثاغورس على مثلث (3, 4, 5)',
        'مثّل المتباينة x ≥ 2 على مستقيم الأعداد',
        'كيف نجد المسافة بين A(1,1) و B(5,4) وميل المستقيم مع الرسم؟',
        'كيف نحلل المقدار الجبري باستخراج العامل المشترك الأكبر G.C.F؟'
      ];
    }
  } else if (isPhysics) {
    const lid = lesson.id;
    const lt = (lesson.title || '').toLowerCase();

    if (lid === 7011 || lt.includes('قياس') || lt.includes('وحدات')) {
      suggestions = [
        'ما هو القياس وما هي عناصره الأساسية؟',
        'ما هي وحدات النظام الدولي الأساسية (SI)؟',
        'كيف نستخدم البادئات الأسية (تيرا، نانو، فيمتو)؟',
        'ما الفرق بين الكميات المقدارية والاتجاهية؟',
        'ما أهمية أدوات القياس ودقة القياس؟'
      ];
    } else if (lid === 7012 || lt.includes('حركة وأنواعها') || lt.includes('مسار')) {
      suggestions = [
        'ما مفهوم الحركة ونقطة الإسناد والجسم الساكن؟',
        'ما هي أنواع الحركة (الانتقالية والدورية)؟',
        'ما هو مسار الحركة وكيف نصفه؟',
        'أعطني أمثلة على الحركة الدورانية والاهتزازية'
      ];
    } else if (lid === 7013 || lt.includes('وصف الحركة') || lt.includes('مسافة') || lt.includes('سرعة')) {
      suggestions = [
        'ما الفرق الجوهري بين المسافة (d) والإزاحة (x)؟',
        'كيف نحسب محصلة إزاحتين بنفس الاتجاه أو متعامدتين؟',
        'ما الفرق بين الانطلاق (Speed) والسرعة (Velocity)؟',
        'ما هو التعجيل وما قانون حسابه: a = (v_f - v_i) / t؟'
      ];
    } else if (lid === 7014 || lt.includes('مراجعة الفصل الأول')) {
      suggestions = [
        'حل مسألة إزاحتين متعامدتين: 3km شرقاً و 4km شمالاً',
        'حل مسألة حساب السرعة والتعجيل',
        'ما شروط اعتبار الجسم في حالة حركة؟'
      ];
    } else if (lid === 7021 || lt.includes('نيوتن')) {
      suggestions = [
        'اشرح قانون نيوتن الأول (القصور الذاتي)',
        'ما الصيغة الرياضية لقانون نيوتن الثاني: F = m × a؟',
        'اشرح قانون نيوتن الثالث (لكل فعل رد فعل)',
        'لماذا يندفع الراكب للأمام عند توقف الحافلة فجأة؟'
      ];
    } else if (lid === 7022 || lt.includes('جاذبية') || lt.includes('وزن')) {
      suggestions = [
        'ما نص قانون الجذب العام لنيوتن؟',
        'ما الفرق بين وزن الجسم (w) وكتلته (m)؟',
        'كيف نقيس الوزن باستخدام القبان الحلزوني؟',
        'ما هو السقوط الحر وانعدام الوزن بالأقمار الصناعية؟'
      ];
    } else if (lid === 7031 || lt.includes('شغل') || lt.includes('قدرة')) {
      suggestions = [
        'ما هو الشغل بالفيزياء وما قانونه: W = F × x؟',
        'ما هي وحدة الجول وكيف تُعرّف؟',
        'ما هي القدرة وما قانونها: P = W / t ووحدة الواط؟',
        'ما الفرق بين الواط والقدرة الحصانية (hp)؟'
      ];
    } else if (lid === 7032 || lt.includes('طاقة')) {
      suggestions = [
        'ما هي الطاقة الحركية وما قانونها: KE = ½mv²؟',
        'ما هي الطاقة الكامنة وما قانونها: PE = mgh؟',
        'اشرح قانون حفظ الطاقة مع أمثلة لتحولاتها',
        'ما هي مصادر الطاقة المتجددة وغير المتجددة؟'
      ];
    } else if (lid === 7041 || lt.includes('عتلات')) {
      suggestions = [
        'ما هو قانون العتلات: القوة × ذراعها = المقاومة × ذراعها؟',
        'ما هي الفائدة الميكانيكية للعتلة وكيف نحسبها؟',
        'ما الفرق بين عتلات النوع الأول والثاني والثالث؟',
        'أعطني أمثلة حياتية على كل نوع من العتلات'
      ];
    } else if (lid === 7042 || lt.includes('سطح مائل') || lt.includes('آلات') || lt.includes('بكرة')) {
      suggestions = [
        'كيف يوفر السطح المائل والإسفين فائدة ميكانيكية؟',
        'ما الفرق بين البكرة الثابتة والبكرة المتحركة؟',
        'ما هي كفاءة الآلة ولماذا لا توجد آلة كفاءتها 100%؟'
      ];
    } else if (lid === 7051 || lt.includes('موجات') || lt.includes('موجية')) {
      suggestions = [
        'ما هي الحركة الموجية وما أنواع الموجات؟',
        'ما الفرق بين الموجات الطولية والمستعرضة؟',
        'ما قانون سرعة انتشار الموجه: v = λ × f؟'
      ];
    } else if (lid === 7052 || lt.includes('صوت') || lt.includes('صدى')) {
      suggestions = [
        'ما طبيعة الصوت وما شروط انتقاله وسرعته؟',
        'ما هي خصائص الصوت: الدرجة، الشدة، والنوع؟',
        'ما هو صدى الصوت وما شروط حدوثه؟',
        'كيف نحسب عمق البحر باستخدام صدى الموجات فوق الصوتية؟'
      ];
    } else if (lid === 7061 || lt.includes('ضوء') || lt.includes('ظلال')) {
      suggestions = [
        'ما هي خصائص الضوء وسلوكه في الأوساط؟',
        'كيف تتكون الظلال وما الفرق بين الكسوف والخسوف؟'
      ];
    } else if (lid === 7062 || lt.includes('انعكاس') || lt.includes('مرايا')) {
      suggestions = [
        'ما هما قانونا انعكاس الضوء؟',
        'ما صفات الصورة في المرآة المستوية؟',
        'ما الفرق بين المرآة المقعرة اللامة والمرآة المحدبة؟'
      ];
    } else if (lid === 7063 || lt.includes('انكسار') || lt.includes('عدسات')) {
      suggestions = [
        'ما هو انكسار الضوء والكثافة الضوئية والزاوية الحرجة؟',
        'ما هو الانعكاس الكلي الداخلي وتطبيقاته في الألياف البصرية؟',
        'كيف تعالج العدسات المحدبة والمقعرة عيوب البصر؟',
        'كيف يتحلل الضوء الأبيض بالمنشور الزجاجي إلى ألوان الطيف؟'
      ];
    } else {
      suggestions = [
        'اشرح قوانين نيوتن الثلاثة في الحركة',
        'ما هو قانون الشغل والقدرة ووحداتهما؟',
        'ما الفرق بين الكتلة والوزن؟',
        'كيف نحسب الفائدة الميكانيكية للعتلات؟',
        'ما شروط حدوث صدى الصوت؟'
      ];
    }
  } else if (isIslamic) {
    const lt = (lesson.title || '').toLowerCase();
    if (lt.includes('تلاوة') || lt.includes('مد')) {
      suggestions = ['ما هو المد العارض للسكون وما شروطه ومقداره؟', 'ما هي أحرف المد الثلاثة؟', 'أعطني أمثلة على المد العارض من القرآن الكريم'];
    } else if (lt.includes('النبأ')) {
      suggestions = ['ما موضوعات سورة النبأ؟', 'ما معاني: وجنات ألفافا، ثجاجا، لا يرجون حسابا؟', 'ما عاقبة الطاغين وثواب المتقين في سورة النبأ؟'];
    } else if (lt.includes('القيامة')) {
      suggestions = ['ما معنى: لا أقسم بيوم القيامة؟', 'ما هي أهوال يوم القيامة المذكورة بالسورة؟', 'اشرح الآية: بل الإنسان على نفسه بصيرة'];
    } else if (lt.includes('المزمل')) {
      suggestions = ['ما سبب نزول سورة المزمل؟', 'ما معنى: ورتل القرآن ترتيلا؟', 'ما فضل قيام الليل والاستغفار؟'];
    } else if (lt.includes('الجمعة')) {
      suggestions = ['ما هي أحكام صلاة الجمعة وشروط وجوبها؟', 'ما معنى: وذروا البيع؟', 'ما فضل يوم الجمعة؟'];
    } else if (lt.includes('الصف')) {
      suggestions = ['ما معنى سورة الصف ولماذا سميت بهذا الاسم؟', 'اشرح الآية: لم تقولون ما لا تفعلون؟', 'ما هي التجارة الرابحة المنجية من عذاب أليم؟'];
    } else if (lt.includes('حديث') || lt.includes('المنافق') || lt.includes('معروف') || lt.includes('حرمة') || lt.includes('أخلاق') || lt.includes('ضرر')) {
      suggestions = ['ما نص الحديث النبوي الشريف وشرحه؟', 'ما هي علامات المنافق الثلاث؟', 'ما معنى: لا ضرر ولا ضرار؟', 'ما أهم ما يرشد إليه الحديث الشريف؟'];
    } else if (lt.includes('صلاة') || lt.includes('صوم') || lt.includes('سجود')) {
      suggestions = ['ما هي أركان وشروط فريضة الصلاة؟', 'ما هي صلاة الآيات (الكسوف والخسوف) وكيفيتها؟', 'ما هي مبطلات الصيام وشروطه؟', 'ما هي الأعضاء السبعة للسجود؟'];
    } else {
      suggestions = [
        'ما هو المد العارض للسكون وما حكمه؟',
        'ما هي شروط المعجزة الإلهية؟',
        'ما هي علامات المنافق في الحديث النبوي؟',
        'ما هي أركان الصلاة وفريضة الصوم؟',
        'اذكر نبذة عن فضائل عمر بن الخطاب وعثمان بن عفان'
      ];
    }
  } else if (isArabic) {
    const lt = (lesson.title || '').toLowerCase();
    if (lt.includes('إعراب') || lt.includes('علامات')) {
      suggestions = ['ما هي علامات الإعراب الأصلية والفرعية؟', 'ما الفرق بين الحركات الأصلية وحروف الإعراب؟', 'متى يعرب الاسم بالحركات الفرعية؟'];
    } else if (lt.includes('الأسماء الخمسة')) {
      suggestions = ['ما هي الأسماء الخمسة وما إعرابها؟', 'ما شروط إعراب الأسماء الخمسة بالحروف؟', 'أعرب: جاء أبوك، ورأيت أخاك'];
    } else if (lt.includes('ميزان') || lt.includes('صرف')) {
      suggestions = ['ما هو الميزان الصرفي وكيف نزن الكلمات؟', 'كيف نزن الكلمات المزيدة مثل استخرج وكاتب؟', 'ما وزن قِ وصُنْ بعد حذف الحروف؟'];
    } else if (lt.includes('لازم') || lt.includes('متعد')) {
      suggestions = ['ما الفرق بين الفعل اللازم والفعل المتعدي؟', 'كيف نحول الفعل اللازم إلى متعد؟', 'أعطني أمثلة على أفعال لازمة ومتعدية'];
    } else if (lt.includes('نائب الفاعل')) {
      suggestions = ['ما هو نائب الفاعل وما حكمه الإعرابي؟', 'كيف نبني الفعل الماضي والمضارع للمجهول؟', 'أعرب: كُتِبَ الدرسُ'];
    } else if (lt.includes('مفعول')) {
      suggestions = ['ما الفرق بين المفعول فيه والمفعول المطلق والمفعول به؟', 'ما هي ظروف الزمان وظروف المكان؟', 'ما الفائدة البلاغية للمفعول المطلق؟'];
    } else if (lt.includes('حال')) {
      suggestions = ['ما هو الحال وما شروطه في الجملة؟', 'ما الفرق بين الحال والصفة (النعت)؟', 'أعرب: جاء الطالبُ راكباً'];
    } else if (lt.includes('استثناء')) {
      suggestions = ['ما هي أركان جملة الاستثناء بـ إلا؟', 'متى يكون المستثنى تاماً متصلاً أو مفرغاً؟', 'أعرب: ما فاز إلا المجتهدُ'];
    } else if (lt.includes('نداء') || lt.includes('منادى')) {
      suggestions = ['ما هي أحرف النداء واستعمالاتها؟', 'متى يبنى المنادى على الضم ومتى ينصب؟', 'أعرب: يا محمدُ، ويا طالبَ العلمِ'];
    } else if (lt.includes('استفهام')) {
      suggestions = ['ما الفرق بين استفهام التصديق واستفهام التصور؟', 'ما هي أدوات الاستفهام ومعانيها؟', 'متى نستخدم الهمزة مع أم المعادلة؟'];
    } else if (lt.includes('مضارع') || lt.includes('بناء')) {
      suggestions = ['متى يبنى الفعل المضارع وما هي حالات بنائه؟', 'ما الفرق بين نون التوكيد الثقيلة ونون النسوة؟', 'أعرب: واللهِ لأدرسَنَّ، والطالباتُ يدرسْنَ'];
    } else if (lt.includes('مثنى')) {
      suggestions = ['ما هو المثنى وما علامات إعرابه؟', 'ما هي الملحقات بالمثنى (اثنان واثنتان وكلا وكلتا)؟', 'متى تعرب كلا وكلتا إعراب المثنى؟'];
    } else if (lt.includes('جمع مذكر') || lt.includes('مذكر سالم')) {
      suggestions = ['ما هو جمع المذكر السالم وعلامات إعرابه؟', 'ما هي ملحقات جمع المذكر السالم؟', 'أعرب: حضر المهندسونَ، ورأيتُ العاملينَ'];
    } else if (lt.includes('جمع مؤنث') || lt.includes('مؤنث سالم')) {
      suggestions = ['ما علامة نصب جمع المؤنث السالم؟', 'ما هي شروط وما يجمع جمع مؤنث سالم؟', 'أعرب: شكرتُ المعلماتِ'];
    } else {
      suggestions = [
        'ما هي علامات الإعراب الأصلية والفرعية؟',
        'اشرح قاعدة الأسماء الخمسة وإعرابها',
        'ما هو الميزان الصرفي وكيف نزن الكلمات؟',
        'ما هي أنواع المنادى وحكم كل نوع؟',
        'ما الفرق بين استفهام التصديق والتصور؟'
      ];
    }
  } else {
    // منهج اللغة الإنجليزية
    const t = (lesson.title || '').toLowerCase();
    if (t.includes('keep fit')) {
      suggestions = ['كيف نحافظ على اللياقة البدنية؟', 'اشرح قاعدة should و shouldn\'t', 'لماذا تعتبر الرياضة مهمة؟'];
    } else if (t.includes('eat the right food')) {
      suggestions = ['ما الفرق بين too much و too many؟', 'ما نصائح الممرضة جانيت للغذاء الصحي؟', 'متى نستخدم a few و a little؟'];
    } else if (t.includes('restaurant')) {
      suggestions = ['ما معنى grilled و fried و baked؟', 'كيف أطلب الطعام في المطعم بأدب؟', 'ما أقسام قائمة الطعام؟'];
    } else if (t.includes('aches')) {
      suggestions = ['كيف أعبر عن الصداع وألم الأسنان؟', 'متى نستخدم hurts ومتى نستخدم ache؟', 'ما علاج ألم الأذن في الدرس؟'];
    } else if (t.includes('jalal')) {
      suggestions = ['ما العبرة من قصة جلال وأخيه إبراهيم؟', 'ماذا كان مرض إبراهيم الحقيقي؟', 'اشرح قاعدة want + pronoun + to'];
    } else if (t.includes('sports')) {
      suggestions = ['ما الفرق بين play و go و do مع الرياضة؟', 'متى نستخدم used to؟', 'أعطني أمثلة على رياضات الكرة.'];
    } else {
      suggestions = [
        'ما هي أقسام مجلة المدرسة؟',
        'اشرح قاعدة s التملك',
        'ما الفرق بين for و since؟',
        'ما معنى كلمة article و editor؟',
        'ما هي نصائح Aunt Sally لتجاوز الخجل؟'
      ];
    }
  }

  const lessonChunks = Array.isArray(chunks) ? chunks : (lesson.chunks || []);
  const firstExChunkIdx = lessonChunks.findIndex(ck => Array.isArray(ck.exercises) && ck.exercises.length > 0);
  if (firstExChunkIdx !== -1) {
    const exBtn = document.createElement('button');
    exBtn.type = 'button';
    exBtn.className = 'chip-btn';
    exBtn.innerText = '🪜 بسّط أول تمرين في هذا الدرس';
    exBtn.onclick = () => {
      if (typeof askTutorForExercise === 'function') {
        askTutorForExercise(firstExChunkIdx, 0, 0, 'simplify');
      }
    };
    container.appendChild(exBtn);
  }

  suggestions.forEach(q => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip-btn';
    chip.innerText = q;
    chip.onclick = () => {
      document.getElementById('chatInput').value = q;
      sendChatMessage(q);
    };
    container.appendChild(chip);
  });
}

// المرحلة الثانية • إعداد المهندس أسامة خليل هاشم
// لا يخرج مسار الإجابة المباشرة عن المادة الحالية. تُترك الطلبات الأخرى لمحرك المادة.
const TutorDirect = (() => {
  const norm = text => normalizeArabicSearchText(toEnglishDigits(text)).replace(/٫/g, '.');
  function answer(content, page, heading, meta = {}) {
    return { content, sources: page ? [{page, heading}] : [], meta: {direct:true, ...meta} };
  }
  function clarify(message) {
    return answer(message, null, '', {disableFollowups:true, skipAutoDiagram:true, uncertain:true});
  }

  function glossary(query, lessonId) {
    const cleaned = query.trim().replace(/[?؟!.,،]+$/u, '').replace(/["“”«»]/g, '');
    const patterns = [
      /^(?:what\s+(?:does|do)\s+|what(?:'s| is) the meaning of\s+)(?:the word\s+)?(.+?)(?:\s+mean)?(?:\s+in arabic)?$/i,
      /^(?:translate|define|how (?:do you|to) pronounce)\s+(.+?)(?:\s+(?:to|into|in) arabic)?$/i,
      /^(?:ما\s*معنى|ما\s*معني|معنى|معني|شنو معنى|ترجم(?:ة|ه)?|ما ترجمة|كيف (?:أنطق|انطق|تلفظ)|انطق|لفظ|نطق)\s+(?:كلمة\s+|كلمه\s+)?(.+?)(?:\s+(?:بالعربي(?:ة)?|بالعربية|إلى العربية|بالإنجليزي(?:ة)?|بالانكليزي))?$/u,
      /^([a-z][a-z '-]*?)\s+(?:بالعربي(?:ة)?|شنو معناها|معناها)$/i
    ];
    const requested = patterns.map(re => cleaned.match(re)).find(Boolean);
    const target = (requested?.[1] || cleaned).replace(/^['‘]|['’]$/g, '').trim();
    const key = norm(target);
    const cards = Object.entries(window.TOPIC_CARDS || {}).sort(([a],[b]) =>
      Number(b === String(lessonId)) - Number(a === String(lessonId)));
    for (const [id, card] of cards) {
      const list = [...(card.sections || [])];
      if (id === '262') list.push({ name:'project', ar:'مشروع', def:'Our class is working on a school magazine project.' });
      const item = list.find(s => norm(s.name) === key || s.ar.split(/\s*\/\s*/).some(ar => norm(ar) === key));
      if (!item) continue;
      const pronunciation = /pronounce|انطق|لفظ|نطق|أنطق/i.test(query);
      const body = '**' + item.name + ' = ' + item.ar + '**' +
        (item.def ? '\n\n' + item.def : '') + (pronunciation ? '\nاضغط زر الاستماع لسماع الكلمة وحدها.' : '');
      const result = answer(body, card.pages?.[0], card.titleAr || card.titleEn, {
        skipAutoDiagram:true, vocabulary:{ id, name:item.name, ar:item.ar }
      });
      result.speakText = item.name;
      return result;
    }
    if (requested && !/قاعدة|زمن|الفرق|صيغة/.test(target)) {
      return clarify('لم أجد ترجمة مطابقة في مفردات المنهج. حدّد الكلمة في نص الدرس أو اكتبها كما وردت في الكتاب.');
    }
    return null;
  }

  function parsing(query) {
    const s = query.replace(/[\u064b-\u065f\u0670ـ]/g, '').replace(/[،؟?:«»"“”().!]/g,' ').replace(/\s+/g,' ').trim();
    if (!/إعراب|اعراب|أعرب|اعرب/.test(s)) return null;
    const sentence = s.split(/(?:في (?:ال)?جملة|(?:ال)?جملة|(?:أعرب|اعرب|إعراب|اعراب)(?: لي)?)/).pop().trim();
    const nominal = sentence.match(/^(أبو|ابو|أخو|اخو)(ك|ه|ها|نا|هم|كم)\s+(كريم|مجتهد|حاضر|معلم|طبيب|مهندس|مسافر|صادق|طالب)$/);
    if (nominal) {
      return answer('**'+nominal[1]+'** مبتدأ مرفوع وعلامة رفعه الواو لأنه من الأسماء الخمسة، وهو مضاف.\n**'+nominal[2]+'** ضمير متصل في محل جر مضاف إليه.\n**'+nominal[3]+'** خبر مرفوع وعلامة رفعه الضمة.',28,'الأسماء الخمسة · جملة اسمية',{topic:'الأسماء الخمسة'});
    }
    const match = sentence.match(/^(جاء|حضر|عاد|وصل|سافر|رأيت|رايت|قابلت|شاهدت|إن|ان|لعل|سلمت على|سلّمت على|مررت ب|سلمت ل|على|إلى|الى|من|ب)\s*(أب|اب|أخ|اخ|حم|ف)([واي])(ك|ه|ها|كم|نا|هم)$/);
    if (!match) {
      if (/(?:أب|اب|أخ|اخ|حم|ف)[واي](?:ك|ه|ها|كم|نا|هم)(?: |$)/.test(s))
        return clarify('لم أتمكن من تحديد موقع الاسم في هذه الصيغة. جرّب «جاء أبوك» أو «رأيت أباك» أو «سلّمت على أبيك».');
      return null;
    }
    const [,before,root,letter,pronoun] = match;
    const prep = /^(?:مررت|سلمت|على|إلى|الى|من|ب)/.test(before);
    const particle = /^(إن|ان|لعل)$/.test(before);
    const object = /^(رأيت|رايت|قابلت|شاهدت)$/.test(before);
    const expected = prep ? 'ي' : particle || object ? 'ا' : 'و';
    const name = root.replace(/^ا/,'أ') + expected;
    const role = prep ? 'اسم مجرور' : particle ? 'اسم الحرف الناسخ منصوب' : object ? 'مفعول به منصوب' : 'فاعل مرفوع';
    const sign = prep ? 'جرّه الياء' : particle || object ? 'نصبه الألف' : 'رفعه الواو';
    const intro = prep ? (before.includes(' ') ? 'الفعل ماضٍ والتاء فاعل، وبعده حرف جر.' : 'حرف جر.') :
      particle ? 'حرف ناسخ ينصب اسمه ويرفع خبره.' : object ? 'فعل ماضٍ مبني على السكون، والتاء فاعل.' : 'فعل ماضٍ مبني على الفتح.';
    const correction = letter === expected ? '' : 'الصواب في هذا الموضع **' + name + pronoun + '**.\n';
    return answer(correction + '**' + name + '** ' + role + ' وعلامة ' + sign + ' لأنه من الأسماء الخمسة، وهو مضاف.\n' +
      '**' + (pronoun === 'ك' ? 'الكاف' : pronoun) + '** ضمير متصل مبني في محل جر مضاف إليه.\n**' + before + '** ' + intro,
      28,'الأسماء الخمسة · حلّل وأعرب', {topic:'الأسماء الخمسة',skipAutoDiagram:true});
  }

  function travelRate(q) {
    if (!/سرع|انطلاق/.test(q) || !/\d/.test(q) || /صدي|تعجيل|تسارع|ابتدايي|نهايي/.test(q)) return null;
    const lengths = [...q.matchAll(/(\d+(?:\.\d+)?)\s*(كيلومتر(?:ا|ات)?|كم|km|امتار|مترا?|م|m)(?![a-zء-ي/])/g)];
    const times = [...q.matchAll(/(\d+(?:\.\d+)?)\s*(ساعات|ساعه|دقايق|دقيقه|ثواني?|ثانيه|ث|h|min|s)(?![a-zء-ي])/g)];
    if (!lengths.length && !times.length && !/زمن/.test(q)) return null;
    if (lengths.length!==1 || times.length!==1 || (q.match(/\d+(?:\.\d+)?/g)||[]).length!==2 ||
        /[-−]\s*\d|\d\s*\/\s*\d/.test(q)) {
      if (!/مساف|ازاح|انطلاق/.test(q)) return null;
      return clarify('لحساب المعدل اكتب طول المسار أو الإزاحة والزمن مع وحدتيهما. مثال: 180 كم خلال 3 ساعات.');
    }
    const [,d,du]=lengths[0], [,t,tu]=times[0];
    if (!(Number(t)>0)) return clarify('لا يمكن القسمة على زمن صفر. ما الزمن المستغرق؟');
    const meters=Number(d)*(/^(كم|كيلو|km)/.test(du)?1000:1);
    const seconds=Number(t)*(/^(ساع|h)/.test(tu)?3600:/^(دق|min)/.test(tu)?60:1);
    const ms=meters/seconds;
    if (!Number.isFinite(ms)) return clarify('راجع قيم المسافة والزمن.');
    const velocity=q.includes('ازاح');
    const dir=velocity ? q.match(/شرق|غرب|شمال|جنوب/)?.[0] : '';
    const title=velocity?'مقدار السرعة المتوسطة':'معدل الانطلاق';
    const reason=velocity?'نقسم مقدار الإزاحة على الزمن المستغرق.':'نقسم المسافة الكلية على الزمن المستغرق.';
    return answer('**'+title+' ≈ '+fmtTutorNum(ms*3.6)+' كم/ساعة ≈ '+fmtTutorNum(ms)+' م/ث'+(dir?' '+dir+'اً':'')+'.**\n'+reason,
      velocity?18:15, title, {topic:velocity?'السرعة المتوسطة':'معدل الانطلاق',subjectKey:'physics',
        solver:{target:'v',value:Number(ms.toPrecision(12)),unit:'m/s'},steps:[
        {title:'توحيد الوحدات',body:fmtTutorNum(meters)+' م، '+fmtTutorNum(seconds)+' ث',why:'نستخدم المتر والثانية لحساب الناتج بوحدات النظام الدولي.'},
        {title:'حساب المعدل',body:fmtTutorNum(meters)+' ÷ '+fmtTutorNum(seconds)+' ≈ '+fmtTutorNum(ms)+' م/ث',why:'للتحويل إلى كم/ساعة نضرب في 3.6.'}
      ]});
  }

  function motion(q) {
    if (!/مساف|ازاح|رجع|عاد |عوده/.test(q) || !/\d/.test(q)) return null;
    const dirs = {شرق:[1,0], غرب:[-1,0], شمال:[0,1], جنوب:[0,-1]};
    const values = [...q.matchAll(/(\d+(?:\.\d+)?)\s*(كيلومتر(?:ا|ات)?|كم|km|امتار|مترا?|م|m)?\s*(?:نحو |باتجاه |الي )?(?:ال)?(شرق|غرب|شمال|جنوب)ا?(?![ء-ي])/g)];
    if (!values.length && !/شرق|غرب|شمال|جنوب|رجع|عوده/.test(q)) {
      if (/ازاح/.test(q) && !/زمن|سرع|تعجيل/.test(q)) return clarify('ما اتجاه كل جزء من المسار؟ نحتاج الاتجاه لحساب الإزاحة.');
      return null;
    }
    const numbers = q.match(/\d+(?:\.\d+)?/g) || [];
    if (values.length !== numbers.length || !values.length || /[-−]\s*\d|\d\s*\/\s*\d|سرع|زمن|ثانيه|ساعه|شمال شرق|جنوب غرب|شمال غرب|جنوب شرق/.test(q)) {
      return clarify('اكتب طول كل جزء من المسار واتجاهه بالمتر أو الكيلومتر، مثل 8 م شرقاً ثم 3 م غرباً.');
    }
    const unit = u => !u ? null : /^(?:ك|km)/.test(u) ? 'كم' : 'م';
    const units = new Set(values.map(v => unit(v[2])).filter(Boolean));
    if (!units.size || (units.size > 1 && values.some(v=>!v[2]))) return clarify('حدّد وحدة كل مسافة بالمتر أو الكيلومتر.');
    const label = units.size === 1 ? [...units][0] : 'م';
    const legs = values.map(([,n,u,d]) => ({d, length:Number(n)*(unit(u)==='كم' && label==='م'?1000:1)}));
    const returns = /(?:رجع|عاد|عدت|عوده).*(?:البدايه|مكان الانطلاق|نقطه الانطلاق|المكان نفسه)/.test(q);
    if (legs.length === 1 && returns) {
      const opposite = {شرق:'غرب',غرب:'شرق',شمال:'جنوب',جنوب:'شمال'};
      legs.push({d:opposite[legs[0].d], length:legs[0].length});
    } else if (legs.length === 1 && /ثم|رجع|عاد |عدت/.test(q)) {
      return clarify('كم قطعت في العودة، وفي أي اتجاه؟');
    }
    let distance=0, x=0, y=0;
    for (const {d,length} of legs) {
      distance+=length;
      x+=dirs[d][0]*length;
      y+=dirs[d][1]*length;
    }
    if (!Number.isFinite(distance)) return clarify('تحقق من مقادير المسافات.');
    if (Math.abs(x)<1e-9) x=0;
    if (Math.abs(y)<1e-9) y=0;
    const displacement = Math.hypot(x,y);
    const components = [x && fmtTutorNum(Math.abs(x))+' '+label+(x>0?' شرقاً':' غرباً'),
      y && fmtTutorNum(Math.abs(y))+' '+label+(y>0?' شمالاً':' جنوباً')].filter(Boolean);
    const direction = components.length===2 ? fmtTutorNum(displacement)+' '+label+' ('+components.join('، ')+')' : components[0] || 'صفر';
    const sum = legs.map(l=>fmtTutorNum(l.length)).join(' + ');
    const why = !displacement ? 'عدت إلى نقطة البداية فتلاشت الإزاحة.' : x && y ?
      'جمعت الحركة على كل محور، ثم حسبت مقدار الإزاحة بمبرهنة فيثاغورس.' :
      'نجمع الأطوال المتفقة في الاتجاه ونطرح المعاكسة، ويحدد الفرق الاتجاه النهائي.';
    return answer('**المسافة = '+fmtTutorNum(distance)+' '+label+'، والإزاحة = '+direction+'.**\n'+why,17,'محصلة الإزاحات',{
      topic:'المسافة والإزاحة',steps:[
        {title:'طول المسار', body:sum+' = '+fmtTutorNum(distance)+' '+label,why:'نحسب طول كل جزء حتى عند الرجوع.'},
        {title:'تغيّر الموقع', body:'المحصلة '+direction,why}
      ]});
  }

  function valence(q) {
    if (!/الكترون.*(?:تكاف|خارجي|اخير)|تكاف.*الكترون/.test(q)) return null;
    const names = ['','هيدروجين','هيليوم','ليثيوم','بيريليوم','بورون','كربون','نيتروجين','اوكسجين','فلور','نيون','صوديوم','مغنيسيوم','المنيوم','سيليكون','فسفور','كبريت','كلور','ارغون','بوتاسيوم','كالسيوم'];
    const symbols = ' h he li be b c n o f ne na mg al si p s cl ar k ca'.split(' ');
    const text = q.replace(/اكسجين/g,'اوكسجين').replace(/الومنيوم/g,'المنيوم').replace(/فوسفور/g,'فسفور');
    const atoms = names.map((name,i)=>i && (text.includes(name) || new RegExp('\\b'+symbols[i]+'\\b').test(text)) ? i : 0).filter(Boolean);
    const number = Number(text.match(/الذري\s*(?:هو|يساوي|=|:)?\s*(\d+)/)?.[1]);
    if (!atoms.length && !number && !/\d/.test(q)) return null;
    const z = number || atoms[0];
    if (!z || z>20 || atoms.length>1 || (atoms.length && number && atoms[0]!==number) || /ايون|مركب|جزيء|[+-]/.test(text))
      return clarify('حدّد ذرة متعادلة واحدة من العناصر العشرين الأولى، واكتب اسمها أو عددها الذري.');
    const shells = [];
    let left=z;
    for (const max of [2,8,8,2]) {
      if (!left) break;
      shells.push(Math.min(max,left));
      left-=shells[shells.length-1];
    }
    const last=shells[shells.length-1];
    const symbol=symbols[z][0].toUpperCase()+symbols[z].slice(1);
    return answer('**عدد إلكترونات التكافؤ في ذرة '+symbol+' هو '+last+(last===1?' (إلكترون واحد)':'')+'.**\nالعدد الذري '+z+'، والتوزيع الإلكتروني من الداخل إلى الخارج هو ('+shells.join('، ')+'). نقرأ عدد الإلكترونات في الغلاف الأخير.',8,'تطبيق على ملء الأغلفة الإلكترونية',{topic:'إلكترونات التكافؤ'});
  }

  function strait(q) {
    if (!/مضيق|يربط|يصل بين|يفصل بين/.test(q)) return null;
    const rows = [
      ['باب المندب','البحر الأحمر','خليج عدن',/الاحمر/,/عدن/],
      ['هرمز','الخليج العربي','خليج عُمان',/الخليج العربي/,/عمان/],
      ['جبل طارق','البحر المتوسط','المحيط الأطلسي',/المتوسط/,/الاطلسي|الاطلسى/],
      ['تيران','البحر الأحمر','خليج العقبة',/الاحمر/,/العقبه/]
    ];
    const row=rows.find(([name,,,a,b])=>q.includes(name) || (a.test(q)&&b.test(q)));
    if (!row) return null;
    const [name,a,b]=row;
    return answer('**مضيق '+name+'** يربط بين '+a+' و'+b+'.',5,'المضائق البحرية · الخريطة 2',{topic:name,skipAutoDiagram:true});
  }

  function triangle(q) {
    if (!/فيثاغور|مثلث قائم|الوتر/.test(q) || !/\d/.test(q)) return null;
    const nums=(q.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
    const units=new Set((q.match(/(?:\d|\s)\s*(?:سم|كم|مم|م|cm|mm|km|m)(?![a-zء-ي])/g)||[]).map(s=>s.replace(/[\d\s]/g,'')));
    if (units.size>1 || /[-−]\s*\d|\/|²|³/.test(q) || nums.some(n=>n<=0 || !Number.isFinite(n*n)) || nums.length>3)
      return clarify('أحتاج أطوالاً موجبة بوحدة واحدة. اذكر إن كان أحد الأطوال هو الوتر.');
    const unit=units.size?' '+[...units][0]:'';
    if (nums.length===3) {
      const [a,b,c]=nums.sort((a,b)=>a-b);
      if (a+b<=c) return answer('هذه الأطوال لا تكوّن مثلثاً، لأن مجموع الضلعين الأقصر لا يتجاوز أطول ضلع.',42,'عكس نظرية فيثاغورس');
      const sum=a*a+b*b;
      const right=Math.abs(sum-c*c)<=1e-12*c*c;
      return answer('**المثلث '+(right?'قائم الزاوية':'غير قائم الزاوية')+'.**\n'+a+'² + '+b+'² = '+fmtTutorNum(sum)+(right?' = ':' ≠ ')+c+'².',42,'عكس نظرية فيثاغورس',{topic:'عكس فيثاغورس'});
    }
    return null;
  }

  // نطابق مفردات العنوان الكاملة مع استبعاد ألفاظ السؤال الشائعة.
  function matchRule(rules, query) {
    const common = new Set('اشرح شرح معني تعريف يمكن ظاهره كيف لماذا الذي التي الفصل الوحده الفصل قانون مفهوم الدرس عنه هذه هذا مثال امثله حول اعطني وضح الثاني الاول'.split(' '));
    const tokens = value => new Set((norm(value).match(/[ء-يa-z]{3,}/g)||[])
      .map(w=>w.replace(/^ال(?=.{3})/,'')).filter(w=>!common.has(w)));
    const words = tokens(query);
    let best=null, score=0;
    for (const rule of rules) {
      const title=tokens(rule.title);
      const hits=[...words].filter(t=>title.has(t)).length;
      if (!hits || (words.size>2 && hits<2)) continue;
      const value=hits/(title.size+words.size);
      if (value>score) {best=rule;score=value;}
      else if (value===score) best=null;
    }
    return best;
  }

  function exercise(query, lessonId) {
    const scope=window.__currentStudyContext;
    if (!scope || scope.lesson?.id!==lessonId || scope.currId!==Number(appData.currentCurriculumId)) return null;
    const key = value => toEnglishDigits(value).trim().replace(/^(?:حلّ?|اجب عن|أجب عن|سؤال|السؤال)\s+/,'')
      .replace(/^\d+[.)]\s+/,'').replace(/[؟?]+$/,'').replace(/\s+/g,' ').trim();
    const wanted = key(query);
    if (wanted.length < 10 || /تلميح|لا تعط/.test(query)) return null;
    const hits=[];
    for (const chunk of scope.chunks || []) {
      for (const ex of chunk.exercises || []) {
        for (const item of ex.questions || []) {
          if (!item.a || !item.q || key(item.q)!==wanted) continue;
          if (Number(scope.currId) === 3) {
            const ref = englishExerciseReference(chunk, ex, chunk.exercises.indexOf(ex));
            hits.push({ content: '**حل ' + ref.title + '**\n' + item.a, sources: [ref], meta: {direct:true, skipAutoDiagram:true} });
            continue;
          }
          const page = chunk.is_activity_book ?
            Number(String(ex.num || '').match(/Page\s*(\d+)/i)?.[1]) || chunk.activity_book_page : chunk.page;
          hits.push(answer('**حل تمرين الدرس**\n'+item.a, page, chunk.is_activity_book ? 'كراس النشاط' : chunk.heading,{skipAutoDiagram:true}));
        }
      }
    }
    return hits.length===1 ? hits[0] : null;
  }

  function resolve(query, lessonId) {
    const id=Number(appData.currentCurriculumId);
    const q=norm(query);
    const exact = exercise(query,lessonId);
    if (exact) return exact;
    if (id===3) {
      const previous=window.__tutorSessionState?.lastContext;
      const next=query.trim().match(/^(?:وماذا عن|ماذا عن|و|what about)\s*([A-Za-z][A-Za-z '-]*)[؟?]?$/i);
      if (next && previous?.meta?.vocabulary && previous.currId===id && previous.lessonId===lessonId)
        return glossary('translate '+next[1],lessonId);
      return glossary(query,lessonId);
    }
    if (id===5 && /يا طالب العلم/.test(q) && /نداء|منادي|اعراب|اعرب/.test(q)) {
      return answer('**يا** حرف نداء.\n**طالبَ** منادى مضاف منصوب وعلامة نصبه الفتحة.\n**العلمِ** مضاف إليه مجرور وعلامة جرّه الكسرة.',10,'المنادى المضاف',{topic:'النداء'});
    }
    if (id===4 && /اعراب|اعرب/.test(q)) return parsing(query);
    if (id===6 && /العارض للسكون/.test(q) && !/مثال|استخرج|طبق|حكم كلمه/.test(q)) {
      return answer('**المد العارض للسكون** مدّ يقع عندما نسكن الحرف الذي يلي حرف المد بسبب الوقف.\nيجوز مدّه حركتين أو أربعاً أو ستاً. عند الوصل يزول سبب هذا السكون.',4,'أحكام التلاوة',{topic:'المد العارض للسكون'});
    }
    if (id===11 && /التسميه الثناييه/.test(q) && /من (?:هو|الذي|وضع)|اسم العالم/.test(q)) {
      return answer('**كارلوس لينيوس** هو واضع نظام التسمية الثنائية.\nيتألف الاسم العلمي من اسم الجنس ثم الصفة النوعية.',7,'إسهامات لينيوس',{topic:'التسمية الثنائية'});
    }
    const solve = () => window.TutorSolver ? window.TutorSolver.solve(query,id) : null;
    if (id===7) {
      // المعدل والإزاحة أولاً إن حُلّا، ثم المحلّل العام، ثم رسالة الامتناع الأخص
      const known = travelRate(q) || motion(q);
      if (known && !known.meta.uncertain) return known;
      const solved = solve();
      return solved && !solved.meta.uncertain ? solved : known || solved;
    }
    if (id===8) {
      const solved = solve();
      if (solved && !solved.meta.uncertain) return solved;
      return triangle(q) || solved;
    }
    if (id===502) return solve();
    if (id===9) return strait(q);
    if (id===10) {
      const previous=window.__tutorSessionState?.lastContext;
      if (previous?.meta?.topic==='إلكترونات التكافؤ' && previous.currId===id && previous.lessonId===lessonId &&
          /^(?:وماذا عن |ماذا عن |وال)/.test(q)) return valence('الكترونات التكافؤ '+q);
      return valence(q);
    }
    return null;
  }

  function vocabularyQuiz(ctx) {
    const word=ctx.meta?.vocabulary;
    if (!word || Number(word.id)!==Number(ctx.lessonId)) return null;
    const card=window.TOPIC_CARDS?.[word.id];
    if (!card || !card.pages?.[0]) return null;
    const choices=[...new Set([word.ar,...card.sections.map(s=>s.ar)])].slice(0,4);
    if (choices.length<3) return null;
    const question={question:'ما معنى «'+word.name+'» في هذا الدرس؟',options:choices,correct:0,
      explanation:word.name+' = '+word.ar,source:'generated',lessonTitle:card.titleAr,page:card.pages[0]};
    return prepareShuffledQuizQuestions([question])[0];
  }

  function followup(query,lessonId) {
    const last=window.__tutorSessionState?.lastContext;
    if (!last || last.currId!==Number(appData.currentCurriculumId) || last.lessonId!==lessonId) return null;
    const q=norm(query).replace(/[؟?!]+$/,'').trim();
    if (/^(?:لماذا|ليش|كيف حسبتها|كيف حسبت ذلك|وضح اكثر|بسط اكثر|اشرح اكثر|كيف ذلك|خطوه بخطوه|اشرحها|why|explain more)$/.test(q))
      return {last,action:/خطوه|حسب/.test(q)?'step_by_step':'simplify_more'};
    if (/^(?:اختبرني|اختبرني بسوال|سوال سريع|quiz me)$/.test(q)) return {last,action:'quick_quiz'};
    return null;
  }
  return {resolve,clarify,vocabularyQuiz,followup,matchRule};
})();


async function sendChatMessage(customQuery = null) {
  const input = document.getElementById('chatInput');
  const query = (customQuery || input.value).trim();
  if (!query) return;

  ensureAiPanelVisible();
  if (!customQuery) input.value = '';
  const chatMessages = document.getElementById('chatMessages');

  const requestCurriculum = Number(appData.currentCurriculumId);
  const requestLesson = appData.currentLessonId;
  const current = () => requestCurriculum === Number(appData.currentCurriculumId) &&
    requestLesson === appData.currentLessonId;
  const follow = TutorDirect.followup(query, requestLesson);
  if (follow) return triggerTutorFollowup(follow.last.id, follow.action, query);

  // رسالة الطالب
  const userDiv = document.createElement('div');
  userDiv.className = 'message user';
  userDiv.innerText = query;
  chatMessages.appendChild(userDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  // رسالة المعلم الذكي
  const botDiv = document.createElement('div');
  botDiv.className = 'message assistant';
  botDiv.innerHTML = '<span style="color: var(--slate-500);">المعلم الذكي يطالع نصوص ومفاهيم المنهج ويبني إجابتك بالدليل...</span>';
  chatMessages.appendChild(botDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  const explanationLevel = (document.getElementById('explanationLevelSelect') || {}).value || getSavedTutorExplanationLevel();
  const allowExternal = Boolean((document.getElementById('allowExternalCheck') || {}).checked);

  // يُعالج الطلب الواضح على الجهاز. تبقى الأسئلة الأخرى متاحة للخادم المحلي.
  const direct = TutorDirect.resolve(query, requestLesson);
  if (direct) {
    const result = adaptAnswerByLevel(direct, explanationLevel, {query, lessonId:requestLesson, allowExternal});
    renderBotResponse(botDiv, result.content, result.sources, result.speakText, null, query, result.meta);
    return;
  }
  if (IS_LOCAL_SERVER && !direct) {
    try {
      const sessRes = await fetch('http://127.0.0.1:8000/api/tutor/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          curriculum_id: appData.currentCurriculumId || 3,
          lesson_id: appData.currentLessonId || null,
          title: 'محادثة المنهج'
        })
      });

      if (sessRes.ok) {
        const sess = await sessRes.json();
        if (!current()) return;
        const msgRes = await fetch(`http://127.0.0.1:8000/api/tutor/sessions/${sess.id}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: query,
            explanation_level: explanationLevel,
            allow_external_enrichment: allowExternal
          })
        });

        if (msgRes.ok) {
          const botData = await msgRes.json();
          if (!current()) return;
          if (botData.content && !botData.content.includes('غير مهيأ')) {
            renderBotResponse(botDiv, botData.content, botData.sources, '', null, query);
            return;
          }
        }
      }
    } catch (err) {
      console.log('Using local educational intelligence engine');
    }
  }

  // 2. المحرك التعليمي الذكي المحلي (مبني على نصوص الكتاب وقواعده والرسوم المتجهية)
  const targetCurrId = appData.currentCurriculumId || 3;
  const needsDiags = [3, 4, 5, 6, 7, 8, 9, 10, 11].includes(Number(targetCurrId));
  await CurriculumLoader.ensureCurriculumLoaded(targetCurrId, { includeDiagrams: needsDiags, silent: true });
  setTimeout(() => {
    if (!current() || !botDiv.isConnected) return;
    const localAns = generateLocalAnswer(query, requestLesson, { level: explanationLevel, allowExternal });
    renderBotResponse(
      botDiv,
      localAns.content,
      localAns.sources,
      localAns.speakText,
      localAns.diagrams || null,
      query,
      localAns.meta || {}
    );
  }, 160);
}

function formatSafeBotMarkdown(raw) {
  if (!raw) return '';
  const preserved = [];
  const tokenPrefix = '__SAFE_HTML_TAG_';
  const withTokens = String(raw).replace(/<\/?(?:span(?:\s+(?:dir|class)=['"][a-zA-Z0-9 _-]+['"])*|div(?:\s+(?:dir|class)=['"][a-zA-Z0-9 _-]+['"])*|sub|sup|strong|br)\s*\/?>/gi, (tag) => {
    const idx = preserved.length;
    preserved.push(tag);
    return `${tokenPrefix}${idx}__`;
  });
  const escaped = withTokens
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const restored = escaped.replace(new RegExp(`${tokenPrefix}(\\d+)__`, 'g'), (_, idx) => preserved[Number(idx)] || '');
  return restored
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}

function formatTutorRichText(raw) {
  let html = formatSafeBotMarkdown(raw);
  if (typeof isScientificFormulaCurriculum === 'function' && isScientificFormulaCurriculum(appData.currentCurriculumId) && typeof formatPhysicsMath === 'function') {
    html = formatPhysicsMath(html);
  }
  return html;
}

function scrollTutorTo(target, alignStart = false) {
  const chat = document.getElementById('chatMessages');
  if (!chat || !target || !chat.contains(target)) return;
  const viewport = chat.getBoundingClientRect();
  const bounds = target.getBoundingClientRect();
  const top = bounds.top - viewport.top;
  const bottom = bounds.bottom - viewport.bottom;
  if (alignStart || top < 0 || bounds.height > chat.clientHeight) {
    chat.scrollTop += top - 8;
  } else if (bottom > 0) {
    chat.scrollTop += bottom + 8;
  }
}

function toggleTutorExpanded() {
  const panel = document.getElementById('aiChatPanel');
  const button = document.getElementById('tutorExpandBtn');
  const expanded = panel.classList.toggle('tutor-expanded');
  button.setAttribute('aria-pressed', String(expanded));
  button.textContent = expanded ? 'تصغير' : 'تكبير';
}

function renderBotResponse(botDiv, content, sources = [], speakText = '', explicitDiagrams = null, originalQuery = '', extraMeta = {}) {
  const meta = extraMeta || {};
  if (meta.uncertain) window.__tutorSessionState.lastContext = null;
  const subjectKey = meta.subjectKey || getCurrentTutorSubjectKey();
  const useSciFmt = typeof isScientificFormulaCurriculum === 'function' && isScientificFormulaCurriculum(appData.currentCurriculumId) && typeof formatPhysicsMath === 'function';

  let botHtml = formatTutorRichText(content);
  botDiv.innerHTML = `<div class="tutor-msg-main">${botHtml}</div>`;

  // صندوق القاعدة المستخدمة
  if (meta.ruleBox) {
    const ruleEl = document.createElement('div');
    ruleEl.className = 'tutor-box-block tutor-rule-box';
    ruleEl.innerHTML = `<strong>📐 القاعدة / المفهوم:</strong> ${formatTutorRichText(meta.ruleBox)}`;
    botDiv.appendChild(ruleEl);
  }

  // صندوق التلميح الموجّه
  if (meta.hintBox) {
    const hintEl = document.createElement('div');
    hintEl.className = 'tutor-box-block tutor-hint-box';
    hintEl.innerHTML = `<strong>💡 مفتاح البداية:</strong> ${formatTutorRichText(meta.hintBox)}`;
    botDiv.appendChild(hintEl);
  }

  if (meta.nextHint) {
    const revealButton = document.createElement('button');
    revealButton.type = 'button';
    revealButton.className = 'tutor-followup-btn tutor-next-hint-btn';
    revealButton.textContent = 'تلميح إضافي';
    botDiv.appendChild(revealButton);
    revealButton.addEventListener('click', () => {
      const next = document.createElement('div');
      next.className = 'tutor-box-block tutor-hint-box';
      next.tabIndex = -1;
      next.innerHTML = '💡 التلميح الثاني. ' + formatTutorRichText(meta.nextHint);
      revealButton.replaceWith(next);
      next.focus({ preventScroll: true });
      scrollTutorTo(next);
    }, { once: true });
  }

  // مكون الخطوات المتدرجة (Stepper)
  if (Array.isArray(meta.steps) && meta.steps.length > 0) {
    const stepperId = `tutorStepper_${++window.__tutorSessionState.msgSeq}`;
    const startLocked = Boolean(meta.progressive);
    const stepperWrap = document.createElement('div');
    stepperWrap.className = 'tutor-stepper';
    stepperWrap.id = stepperId;
    stepperWrap.dataset.visibleCount = startLocked ? '1' : String(meta.steps.length);
    stepperWrap.dataset.totalCount = String(meta.steps.length);

    stepperWrap.innerHTML = meta.steps.map((st, idx) => {
      const isLocked = startLocked && idx > 0;
      const bodyHtml = formatTutorRichText(st.body || '');
      const whyHtml = st.why ? `<div class="tutor-step-why"><strong>لماذا؟</strong> ${formatTutorRichText(st.why)}</div>` : '';
      return `
        <div class="tutor-step-item ${isLocked ? 'is-locked' : ''}" data-step-index="${idx}">
          <div class="tutor-step-head">
            <span class="tutor-step-badge">${idx + 1}</span>
            <span>${escapeHtml(st.title || `الخطوة ${idx + 1}`)}</span>
          </div>
          <div class="tutor-step-body" dir="auto">${bodyHtml}</div>
          ${whyHtml}
        </div>
      `;
    }).join('');

    if (startLocked && meta.steps.length > 1) {
      const ctrl = document.createElement('div');
      ctrl.className = 'tutor-stepper-controls';
      ctrl.innerHTML = `
        <button type="button" class="tutor-step-prev-btn" aria-disabled="true" data-action="advance-tutor-stepper" data-stepper-id="${stepperId}" data-delta="-1">السابق</button>
        <button type="button" class="tutor-step-next-btn" data-action="advance-tutor-stepper" data-stepper-id="${stepperId}">الخطوة التالية ⬅️ (2 من ${meta.steps.length})</button>
        <button type="button" class="tutor-step-all-btn" data-action="reveal-all-tutor-steps" data-stepper-id="${stepperId}">إظهار كل الخطوات</button>
      `;
      stepperWrap.appendChild(ctrl);
    }
    botDiv.appendChild(stepperWrap);
  }

  // صندوق الخطأ الشائع
  if (meta.mistakeBox) {
    const misEl = document.createElement('div');
    misEl.className = 'tutor-box-block tutor-mistake-box';
    misEl.innerHTML = `<strong>⚠️ خطأ شائع انتبه منه:</strong> ${formatTutorRichText(meta.mistakeBox)}`;
    botDiv.appendChild(misEl);
  }

  // مكون الاختبار المصغر التفاعلي داخل الدردشة
  if (meta.miniQuiz && Array.isArray(meta.miniQuiz.options) && meta.miniQuiz.options.length > 0) {
    const qzId = ++window.__tutorSessionState.quizSeq;
    window.__tutorSessionState.quizzesById[qzId] = meta.miniQuiz;
    const qzWrap = document.createElement('div');
    qzWrap.className = 'tutor-mini-quiz';
    qzWrap.id = `tutorMiniQuiz_${qzId}`;
    const qTextHtml = useSciFmt ? formatPhysicsMath(escapeHtml(meta.miniQuiz.question || '')) : escapeHtml(meta.miniQuiz.question || '');
    qzWrap.innerHTML = `
      <div class="tutor-mini-quiz-q">${qTextHtml}</div>
      <div class="tutor-mini-quiz-opts">
        ${meta.miniQuiz.options.map((opt, oi) => {
          const optHtml = useSciFmt ? formatPhysicsMath(escapeHtml(opt)) : escapeHtml(opt);
          return `<button type="button" class="tutor-mini-quiz-opt" data-action="tutor-mini-quiz-answer" data-quiz-id="${qzId}" data-opt-idx="${oi}"><span class="tutor-mini-quiz-mark" aria-hidden="true"></span>${optHtml}</button>`;
        }).join('')}
      </div>
      <div class="tutor-mini-quiz-reveal" role="status" aria-atomic="true" id="tutorMiniQuizReveal_${qzId}"></div>
    `;
    botDiv.appendChild(qzWrap);
  }

  // إلحاق مختبر التشريح التفاعلي (Interactive Anatomy) أو الرسوم التوضيحية الثابتة داخل رد المعلم الذكي
  const currIdNum = Number(appData.currentCurriculumId || 3);
  let matchedAnatomy = null;
  if (window.InteractiveAnatomyEngine && !meta.skipAutoDiagram) {
    matchedAnatomy = window.InteractiveAnatomyEngine.resolveForTutor({
      currId: currIdNum,
      lessonId: appData.currentLessonId,
      query: originalQuery || '',
      content: content || ''
    });
    if (matchedAnatomy) {
      const anatomyHolder = document.createElement('div');
      anatomyHolder.className = 'tutor-anatomy-container';
      botDiv.appendChild(anatomyHolder);
      window.InteractiveAnatomyEngine.mount(anatomyHolder, matchedAnatomy.id, {
        compact: true,
        showFullscreenBtn: true,
        lessonId: appData.currentLessonId,
        query: originalQuery || ''
      });
    }
  } else if (!window.InteractiveAnatomyEngine && !meta.skipAutoDiagram && window.CurriculumLoader && typeof window.CurriculumLoader.ensureModuleLoaded === 'function') {
    const subAnatomies = typeof window.CurriculumLoader.getAnatomyMetaForSubject === 'function'
      ? window.CurriculumLoader.getAnatomyMetaForSubject(currIdNum)
      : [];
    const hasLessonAnat = typeof window.CurriculumLoader.hasAnatomyForLesson === 'function'
      ? window.CurriculumLoader.hasAnatomyForLesson(currIdNum, appData.currentLessonId)
      : false;
    const queryLower = String(originalQuery || '').toLowerCase();
    const mightMatchAnatomy = hasLessonAnat || subAnatomies.some(m =>
      String(m.title || '').split(/[\s،()\-/]+/).some(tok => tok.length >= 4 && queryLower.includes(tok.toLowerCase()))
    );
    if (mightMatchAnatomy) {
      const lazyAnatomyHolder = document.createElement('div');
      lazyAnatomyHolder.className = 'tutor-anatomy-container';
      botDiv.appendChild(lazyAnatomyHolder);
      const targetLessonId = appData.currentLessonId;
      window.CurriculumLoader.ensureModuleLoaded('interactive_anatomy', { silent: true }).then((ok) => {
        if (!ok || !window.InteractiveAnatomyEngine || !botDiv.isConnected) {
          lazyAnatomyHolder.remove();
          return;
        }
        const resolved = window.InteractiveAnatomyEngine.resolveForTutor({
          currId: currIdNum,
          lessonId: targetLessonId,
          query: originalQuery || '',
          content: content || ''
        });
        if (!resolved) {
          lazyAnatomyHolder.remove();
          return;
        }
        window.InteractiveAnatomyEngine.mount(lazyAnatomyHolder, resolved.id, {
          compact: true,
          showFullscreenBtn: true,
          lessonId: targetLessonId,
          query: originalQuery || ''
        });
      });
    }
  }

  if (window.InlineDiagramEngine && window.InlineDiagramEngine.hasSubjectSupport && window.InlineDiagramEngine.hasSubjectSupport(currIdNum)) {
    let resolvedDiags = Array.isArray(explicitDiagrams) ? explicitDiagrams.filter(Boolean) : [];
    if (resolvedDiags.length === 0 && !meta.skipAutoDiagram && !matchedAnatomy) {
      resolvedDiags = window.InlineDiagramEngine.resolveForTutor({
        currId: currIdNum,
        lessonId: appData.currentLessonId,
        query: originalQuery || '',
        content: content || ''
      });
    }
    if (resolvedDiags.length > 0) {
      const svgHolder = document.createElement('div');
      svgHolder.className = 'tutor-svg-container';
      svgHolder.innerHTML = resolvedDiags
        .map(d => window.InlineDiagramEngine.renderCardHTML(d, { mode: 'tutor' }))
        .join('');
      botDiv.appendChild(svgHolder);
    }
  }

  const audioToSpeak = speakText || String(content || '').replace(/<[^>]*>/g, '');

  const actionRow = document.createElement('div');
  actionRow.style.marginTop = '0.6rem';
  actionRow.style.display = 'flex';
  actionRow.style.gap = '0.5rem';
  actionRow.style.alignItems = 'center';
  actionRow.style.flexWrap = 'wrap';

  if (isEnglishCurriculum(appData.currentCurriculumId)) {
    const speakBtn = document.createElement('button');
    speakBtn.type = 'button';
    speakBtn.className = 'mini-listen-btn';
    speakBtn.textContent = meta.sectionRef ? '🔊 استمع للنشاط'
      : meta.contextKind === 'hint' ? '🔊 استمع للسؤال' : '🔊 استمع للإجابة والشرح';
    speakBtn.onclick = () => speakSnippet(audioToSpeak, 'en');
    actionRow.appendChild(speakBtn);
  }

  if (sources && sources.length > 0) {
    sources.forEach(s => {
      const tag = document.createElement('span');
      tag.className = 'source-tag';
      tag.innerText = s.label ? '📄 ' + s.label : `📄 ص ${s.page || s.page_number || 1} (${s.heading || 'المنهج'})`;
      actionRow.appendChild(tag);
    });
  }

  botDiv.appendChild(actionRow);

  // حفظ سياق الرد وبناء أزرار المتابعة الذكية
  if (!meta.disableFollowups) {
    const ctxId = ++window.__tutorSessionState.msgSeq;
    const savedCtx = {
      id: ctxId,
      currId: Number(appData.currentCurriculumId),
      chapterId: window.__currentStudyContext?.chapter?.id,
      lessonId: appData.currentLessonId,
      subjectKey,
      query: originalQuery || '',
      content: content || '',
      sources: sources || [],
      diagrams: explicitDiagrams || null,
      meta: { ...meta }
    };
    window.__tutorSessionState.contextsById[ctxId] = savedCtx;
    window.__tutorSessionState.lastContext = savedCtx;

    const followBar = document.createElement('div');
    followBar.className = 'tutor-followup-bar';
    const isSci = ['math', 'physics', 'chemistry'].includes(subjectKey);

    let followButtons = [];
    if (meta.contextKind === 'hint' && meta.sectionRef) {
      const { chunkIdx, sectionIdx } = meta.sectionRef;
      followButtons = [
        { label: '📖 اعرض الشرح', attrs: `data-action="ask-tutor-en-section" data-chunk-idx="${chunkIdx}" data-section-idx="${sectionIdx}" data-reveal="true"` }
      ];
    } else if (meta.contextKind === 'hint' && meta.exerciseRef) {
      const r = meta.exerciseRef;
      followButtons = [
        { label: '🪜 ابدأ بالخطوة الأولى', attrs: `data-action="ask-tutor-exercise" data-chunk-idx="${r.chunkIdx}" data-ex-idx="${r.exIdx}" data-q-idx="${r.qIdx}" data-mode="step_by_step"` },
        { label: '🤖 اعرض الحل كاملاً', attrs: `data-action="ask-tutor-exercise" data-chunk-idx="${r.chunkIdx}" data-ex-idx="${r.exIdx}" data-q-idx="${r.qIdx}" data-mode="simplify"` },
        { label: '❓ اختبرني بسؤال سريع', action: 'quick_quiz' }
      ];
    } else if (isSci) {
      followButtons = [
        { label: '🔍 بسّط أكثر', action: 'simplify_more' },
        { label: '🪜 خطوة بخطوة', action: 'step_by_step' },
        { label: '⚠️ أخطاء شائعة', action: 'common_mistakes' },
        { label: '❓ اختبرني بسؤال سريع', action: 'quick_quiz' }
      ];
    } else {
      followButtons = [
        { label: '🔍 بسّط أكثر', action: 'simplify_more' },
        { label: '📝 لخّصها للحفظ', action: 'summarize' },
        { label: '⚠️ أخطاء شائعة', action: 'common_mistakes' },
        { label: '❓ اختبرني بسؤال سريع', action: 'quick_quiz' }
      ];
    }

    followBar.innerHTML = followButtons.map(b => {
      if (b.attrs) {
        return `<button type="button" class="tutor-followup-btn" ${b.attrs}>${b.label}</button>`;
      }
      return `<button type="button" class="tutor-followup-btn" data-action="tutor-followup" data-ctx-id="${ctxId}" data-followup-action="${b.action}">${b.label}</button>`;
    }).join('');

    botDiv.appendChild(followBar);
  }

  scrollTutorTo(botDiv, true);
}


// -------------------------------------------------------------
// محرك المعلم الذكي الموثق لمادة الفيزياء (الصف الثاني المتوسط)
// -------------------------------------------------------------
function generatePhysicsLocalAnswer(query, lessonId, curr) {
  const dynSolved = (typeof trySolveDynamicProblem === 'function') ? trySolveDynamicProblem(query, 'physics', lessonId) : null;
  if (dynSolved) return dynSolved;
  const qClean = normalizeArabicSearchText(query);
  const rules = window.PHYSICS_RULES || [];
  const diagrams = window.PHYSICS_DIAGRAMS || [];

  // 1. فحص أسئلة حل المسائل الحسابية والقوانين الرياضية المحددة
  if (qClean.includes('مسال') || qClean.includes('احسب') || qClean.includes('حل مسال') || qClean.includes('قانون') || qClean.includes('ارسم') || qClean.includes('محصل')) {
    if (qClean.includes('ازاح') || qClean.includes('محصل') || qClean.includes('فيثاغورس')) {
      const contentStr = `📌 **حل مسألة حساب محصلة إزاحتين (كتاب الفيزياء ص 15-17):**\n\n` +
               `1. **إذا كانت الإزاحتان باتجاه واحد:**\n` +
               `• نجمع الإزاحتين: <span dir='ltr' class='phy-formula'>x<sub>R</sub> = x₁ + x₂</span>\n` +
               `• مثال: تحرك جسم 3km شرقاً ثم 4km شرقاً ➔ المحصلة = 3 + 4 = 7km شرقاً.\n\n` +
               `2. **إذا كانت الإزاحتان باتجاهين متعاكسين:**\n` +
               `• نطرح الصغرى من الكبرى: <span dir='ltr' class='phy-formula'>x<sub>R</sub> = x₁ - x₂</span> (باتجاه الإزاحة الأكبر).\n` +
               `• مثال: 5km شرقاً و 2km غرباً ➔ المحصلة = 5 - 2 = 3km شرقاً.\n\n` +
               `3. **إذا كانت الإزاحتان متعامدتين (بزاوية 90°):**\n` +
               `• نطبق مبرهنة فيثاغورس: <span dir='ltr' class='phy-formula'>x<sub>R</sub> = √(x₁² + x₂²)</span>\n` +
               `• مثال الكتاب: تحركت سيارة 3km شمالاً و 4km شرقاً:\n` +
               `<div dir='ltr' class='phy-math-block'>x<sub>R</sub> = √(3² + 4²) = √(9 + 16) = √25 = 5 km</div>\n` +
               `والاتجاه: شمال الشرق (بزاوية 37° تقريباً).`;
      const dynDisp = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 7, query, content: contentStr }) : [];
      return {
        content: contentStr,
        sources: [{ page: 16, heading: 'محصلة إزاحتين' }],
        diagrams: dynDisp.length ? dynDisp : [diagrams.find(d => d.id === 'diag_distance_displacement')].filter(Boolean)
      };
    }
    if (qClean.includes('سرع') || qClean.includes('انطلاق') || qClean.includes('تعجيل')) {
      return {
        content: `📌 **قوانين ومسائل السرعة والانطلاق والتعجيل (ص 17-20):**\n\n` +
                 `1. **قانون الانطلاق (Speed):**\n` +
                 `• <span dir='ltr' class='phy-formula'>s = d / t</span> (الانطلاق = المسافة الكلية ÷ الزمن المستغرق).\n` +
                 `• الوحدة: م/ث (m/s).\n\n` +
                 `2. **قانون السرعة (Velocity):**\n` +
                 `• <span dir='ltr' class='phy-formula'>v = x / t</span> (السرعة = الإزاحة المقطوعة ÷ الزمن).\n` +
                 `• وهي كمية اتجاهية لها نفس اتجاه الإزاحة.\n\n` +
                 `3. **قانون التعجيل (Acceleration):**\n` +
                 `• <span dir='ltr' class='phy-formula'>a = (v<sub>f</sub> - v<sub>i</sub>) / t</span> (التعجيل = التغير بالسرعة ÷ الزمن).\n` +
                 `• الوحدة: م/ث² (m/s²).\n` +
                 `• إذا كانت السرعة تزداد فالتعجيل **تسارعي موجب**، وإذا تباطأت فالتعجيل **تباطئي سالب**.`,
        sources: [{ page: 18, heading: 'الانطلاق والسرعة والتعجيل' }],
        diagrams: [diagrams.find(d => d.id === 'diag_velocity_acceleration')].filter(Boolean)
      };
    }
    if (qClean.includes('شغل') || qClean.includes('قدر')) {
      return {
        content: `📌 **قوانين ومسائل الشغل والقدرة (كتاب الفيزياء ص 36-39):**\n\n` +
                 `1. **قانون الشغل الفيزيائي (Work):**\n` +
                 `• <span dir='ltr' class='phy-formula'>W = F × x</span> (الشغل = القوة × الإزاحة باتجاه القوة).\n` +
                 `• الوحدة: الجول (Joule) = نيوتن × متر (<span dir='ltr' class='phy-formula'>N · m</span>).\n` +
                 `• شرط إنجاز الشغل: أن تتحرك نقطة تأثير القوة باتجاه القوة نفسها.\n\n` +
                 `2. **قانون القدرة (Power):**\n` +
                 `• <span dir='ltr' class='phy-formula'>P = W / t</span> (القدرة = الشغل المنجز ÷ الزمن المستغرق).\n` +
                 `• الوحدة: الواط (Watt) = جول/ثانية (<span dir='ltr' class='phy-formula'>J/s</span>).\n` +
                 `• القدرة الحصانية: <span dir='ltr' class='phy-formula'>1 hp = 746 Watt</span>.`,
        sources: [{ page: 37, heading: 'الشغل والقدرة' }],
        diagrams: [diagrams.find(d => d.id === 'diag_work_power')].filter(Boolean)
      };
    }
    if (qClean.includes('عتل') || qClean.includes('فائده ميكانيك')) {
      const contentStr = `📌 **قوانين ومسائل العتلات والفائدة الميكانيكية (ص 47-49):**\n\n` +
               `1. **قانون العتلات الأساسي:**\n` +
               `<div dir='ltr' class='phy-math-block'>القوة × ذراعها = المقاومة × ذراعها</div>\n` +
               `<div dir='ltr' class='phy-math-block'>F₁ × d₁ = F₂ × d₂</div>\n\n` +
               `2. **قانون الفائدة الميكانيكية (Mechanical Advantage - MA):**\n` +
               `<div dir='ltr' class='phy-math-block'>MA = F₂ / F₁ = d₁ / d₂</div>\n` +
               `• إذا كان <span dir='ltr' class='phy-formula'>MA > 1</span>: نحصل على **ربح قوة** (القوة أصغر من المقاومة).\n` +
               `• إذا كان <span dir='ltr' class='phy-formula'>MA < 1</span>: نحصل على **ربح سرعة** (ذراع المقاومة أطول من ذراع القوة).\n` +
               `• إذا كان <span dir='ltr' class='phy-formula'>MA = 1</span>: لا ربح قوة ولا ربح سرعة (مثل الميزان ذي الكفتين).`;
      const dynLever = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 7, query, content: contentStr }) : [];
      return {
        content: contentStr,
        sources: [{ page: 48, heading: 'قانون العتلات' }],
        diagrams: dynLever.length ? dynLever : [diagrams.find(d => d.id === 'diag_levers_classes')].filter(Boolean)
      };
    }
    if (qClean.includes('صدى') || qClean.includes('صدي') || qClean.includes('عمق') || qClean.includes('بحر')) {
      const contentStr = `📌 **مسألة حساب عمق البحر بصدى الصوت (ص 64-65):**\n\n` +
               `• ينتقل الصوت في ماء البحر بسرعة <span dir='ltr' class='phy-formula'>v ≈ 1500 m/s</span>.\n` +
               `• النبضة الصوتية تقطع المسافة **ذهاباً وإياباً**، فالزمن المقاس t هو زمن الذهاب والإياب.\n` +
               `• قانون العمق:\n` +
               `<div dir='ltr' class='phy-math-block'>d = (v × t) / 2</div>\n` +
               `• **مثال:** أرسلت سفينة موجة فوق صوتية لقاع البحر واستلمت صداها بعد <span dir='ltr' class='phy-formula'>t = 2 s</span>:\n` +
               `<div dir='ltr' class='phy-math-block'>d = (1500 × 2) / 2 = 1500 m</div> (عمق البحر = 1.5 كيلومتر).`;
      const dynEcho = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 7, query, content: contentStr }) : [];
      return {
        content: contentStr,
        sources: [{ page: 65, heading: 'تطبيقات صدى الصوت' }],
        diagrams: dynEcho.length ? dynEcho : [diagrams.find(d => d.id === 'diag_sound_echo_sonar')].filter(Boolean)
      };
    }
  }

  // 2. مطابقة قوانين ومفاهيم بنك الفيزياء الـ 18
  let matchedRuleId = null;
  if (qClean.includes('انكسار') || qClean.includes('عدس') || qClean.includes('زاويه حرجه') || qClean.includes('الياف بصر') || qClean.includes('منشور') || qClean.includes('قصر البصر') || qClean.includes('طول البصر') || qClean.includes('ابصار') || qClean.includes('بصر') || qClean.includes('طيف')) {
    matchedRuleId = 718;
  } else if (qClean.includes('مرايا') || qClean.includes('مراه') || qClean.includes('انعكاس') || qClean.includes('كسوف') || qClean.includes('خسوف') || qClean.includes('ظلال') || qClean.includes('ظل') || qClean.includes('ضوء')) {
    matchedRuleId = 717;
  } else if (qClean.includes('صوت') || qClean.includes('صدي') || qClean.includes('فوق صوتي') || qClean.includes('ديسيبل')) {
    matchedRuleId = 716;
  } else if (qClean.includes('موج') || qClean.includes('طول موج') || qClean.includes('تردد') || qClean.includes('مستعرض') || qClean.includes('طولي') || qClean.includes('هرتز')) {
    matchedRuleId = 715;
  } else if (qClean.includes('عتل') || qClean.includes('فائده ميكانيك')) {
    matchedRuleId = 713;
  } else if (qClean.includes('سطح مائل') || qClean.includes('بكر') || qClean.includes('اسفين') || qClean.includes('بريم') || qClean.includes('عجله ومحور') || qClean.includes('كفاءه الاله') || qClean.includes('اله بسيط')) {
    matchedRuleId = 714;
  } else if (qClean.includes('طاق') || qClean.includes('حركي') || qClean.includes('كامن') || qClean.includes('حفظ الطاق')) {
    matchedRuleId = 712;
  } else if (qClean.includes('قدر') || qClean.includes('واط') || qClean.includes('قدره حصان') || qClean.includes('وات')) {
    matchedRuleId = 711;
  } else if (qClean.includes('شغل') || qClean.includes('جول')) {
    matchedRuleId = 710;
  } else if (qClean.includes('جذب عام') || qClean.includes('جاذبي') || qClean.includes('وزن') || qClean.includes('كتل') || qClean.includes('سقوط حر') || qClean.includes('انعدام الوزن') || qClean.includes('قبان')) {
    matchedRuleId = 709;
  } else if (qClean.includes('نيوتن الثالث') || qClean.includes('فعل ورد فعل') || qClean.includes('صاروخ') || qClean.includes('الغازات')) {
    matchedRuleId = 708;
  } else if (qClean.includes('نيوتن الثاني') || qClean.includes('f = m') || qClean.includes('f=m') || qClean.includes('قوه وكتل') || qClean.includes('قوه وتعجيل') || qClean.includes('نيوتن 2')) {
    matchedRuleId = 707;
  } else if (qClean.includes('نيوتن الاول') || qClean.includes('قصور ذاتي') || qClean.includes('عطال') || qClean.includes('يندفع الراكب') || qClean.includes('نيوتن 1') || qClean.includes('نيوتن')) {
    matchedRuleId = 706;
  } else if (qClean.includes('انطلاق') || qClean.includes('سرع') || qClean.includes('تعجيل')) {
    matchedRuleId = 705;
  } else if (qClean.includes('مساف') || qClean.includes('ازاح') || qClean.includes('محصل')) {
    matchedRuleId = 704;
  } else if (qClean.includes('نقطه اسناد') || qClean.includes('سكون') || qClean.includes('مسار') || qClean.includes('حرك')) {
    matchedRuleId = 703;
  } else if (qClean.includes('مقداري') || qClean.includes('اتجاهي') || qClean.includes('قياسي') || qClean.includes('متجه')) {
    matchedRuleId = 702;
  } else if (qClean.includes('قياس') || qClean.includes('بادئ') || qClean.includes('نظام دولي') || qClean.includes('si') || qClean.includes('وحدات') || qClean.includes('تيرا') || qClean.includes('نانو') || qClean.includes('فيمتو')) {
    matchedRuleId = 701;
  }

  if (matchedRuleId) {
    const rule = rules.find(r => r.id === matchedRuleId);
    if (rule) {
      const ruleDiagMap = {
        701: 'diag_measurement_prefixes',
        702: 'diag_distance_displacement',
        703: 'diag_distance_displacement',
        704: 'diag_distance_displacement',
        705: 'diag_velocity_acceleration',
        706: 'diag_newton_laws',
        707: 'diag_newton_laws',
        708: 'diag_newton_laws',
        709: 'diag_mass_vs_weight',
        710: 'diag_work_power',
        711: 'diag_work_power',
        712: 'diag_pendulum_energy',
        713: 'diag_levers_classes',
        714: 'diag_pulleys_inclined_plane',
        715: 'diag_waves_transverse_longitudinal',
        716: 'diag_sound_echo_sonar',
        717: 'diag_reflection_mirrors',
        718: 'diag_refraction_lenses_vision'
      };
      const mappedDiagId = (qClean.includes('كسوف') || qClean.includes('خسوف') || qClean.includes('ظل'))
        ? 'diag_shadows_eclipses'
        : ((qClean.includes('منشور') || qClean.includes('زاويه حرجه') || qClean.includes('الياف') || qClean.includes('طيف'))
          ? 'diag_total_internal_reflection_prism'
          : ruleDiagMap[rule.id]);
      const diag = diagrams.find(d => d.id === mappedDiagId) || diagrams.find(d => (d.title || '').includes(rule.title.substring(0, 8)));

      const pageNum = {
        701: 5, 702: 8, 703: 11, 704: 14, 705: 17,
        706: 24, 707: 26, 708: 28, 709: 30,
        710: 36, 711: 38, 712: 40,
        713: 47, 714: 51,
        715: 57, 716: 62,
        717: 72, 718: 78
      }[rule.id] || 5;

      return {
        content: `📌 **${rule.title}** (كتاب الفيزياء - الصف الثاني المتوسط):\n\n` +
                 `💡 **الخلاصة العلمية:** ${rule.summary}\n\n` +
                 `📐 **القوانين والتفاصيل والضوابط:**\n${rule.details}`,
        sources: [{ page: pageNum, heading: rule.title }],
        diagrams: diag ? [diag] : []
      };
    }
  }

  // 3. البحث في بنك الرسوم واللوحات التوضيحية
  if (qClean.includes('رسم') || qClean.includes('لوح') || qClean.includes('مخطط') || qClean.includes('سلم البادئات')) {
    const diag = diagrams.find(d => {
      const dt = normalizeArabicSearchText(d.title + ' ' + d.category + ' ' + d.summary);
      return qClean.split(' ').some(w => w.length > 3 && dt.includes(w));
    }) || diagrams[0];

    return {
      content: `🎨 **اللوحة التوضيحية المتجهة (SVG): ${diag.title}**\n\n` +
               `💡 **التفسير الفيزيائي للرسم:** ${diag.summary}\n\n` +
               `📐 **المعادلة الرياضية للرسم:** ${diag.formula}\n\n` +
               `📌 **أهم مخرجات واستنتاجات اللوحة:**\n` +
               diag.keyPoints.map(p => `• ${p}`).join('\n'),
      sources: [{ page: 5, heading: diag.title }],
      diagrams: diag ? [diag] : []
    };
  }

  // 4. البحث في مقاطع الدرس الحالي المفتوح (Chunks)
  const phyChaps = Array.isArray(window.PHYSICS_CURRICULUM)
    ? window.PHYSICS_CURRICULUM
    : ((window.PHYSICS_CURRICULUM && window.PHYSICS_CURRICULUM.chapters) || []);
  if (phyChaps.length > 0) {
    let activeChunks = [];
    for (const ch of phyChaps) {
      for (const l of ch.lessons || []) {
        if (l.id === appData.currentLessonId) {
          activeChunks = l.chunks || [];
          break;
        }
      }
      if (activeChunks.length > 0) break;
    }

    if (activeChunks.length > 0) {
      const qWords = qClean.split(/\s+/).filter(w => w.length > 2);
      let bestChunk = null;
      let maxMatches = 0;
      activeChunks.forEach(ch => {
        const chText = normalizeArabicSearchText(ch.content || ch.text || '');
        let score = 0;
        qWords.forEach(w => { if (chText.includes(w)) score++; });
        if (score > maxMatches) {
          maxMatches = score;
          bestChunk = ch;
        }
      });

      if (bestChunk && maxMatches >= 2) {
        const lessonDiag = (typeof window.getPhysicsDiagram === 'function') ? window.getPhysicsDiagram(appData.currentLessonId) : null;
        return {
          content: `📖 **إجابة موثقة من الدرس الحالي (${bestChunk.heading || 'كتاب الفيزياء'}):**\n\n` +
                   `${bestChunk.content || bestChunk.text}`,
          sources: [{ page: bestChunk.page_number || bestChunk.page || 5, heading: bestChunk.heading || 'منهج الفيزياء' }],
          diagrams: lessonDiag ? [lessonDiag] : []
        };
      }
    }
  }

  // 5. الرد العام الذكي لمادة الفيزياء
  return {
    content: `أهلاً بك! أنا **معلم الفيزياء الذكي للصف الثاني المتوسط** ⚛️.\n\n` +
             `تم فحص استفسارك في كتاب الفيزياء (وزارة التربية العراقية).\n` +
             `يمكنك سؤالي عن:\n` +
             `1. **الحركة والقوة:** عناصر القياس، البادئات، المسافة والإزاحة، السرعة والتعجيل، وقوانين نيوتن الثلاثة.\n` +
             `2. **الشغل والقدرة والطاقة:** حساب الشغل بالجول، القدرة بالواط، الطاقة الحركية والكامنة، وحفظ الطاقة.\n` +
             `3. **الآلات البسيطة:** قانون العتلات بأنواعها الثلاثة، الفائدة الميكانيكية، السطح المائل، والبكرات.\n` +
             `4. **الصوت والضوء:** الموجات والتردد، صدى الصوت وعمق البحر، انعكاس وانكسار الضوء، والمرايا والعدسات.\n\n` +
             `💡 **جرّب النقر على أحد الأسئلة المقترحة أسفل الشاشة، أو اكتب مسألتك وسأشرحها لك خطوة بخطوة بالدليل والمعادلات.**`,
    sources: [{ page: 5, heading: 'كتاب الفيزياء - الثاني المتوسط' }]
  };
}

// -------------------------------------------------------------
// محرك المعلم الذكي الموثق لمادة التربية الإسلامية
// -------------------------------------------------------------
function generateIslamicLocalAnswer(query, lessonId, curr) {
  const qClean = normalizeArabicSearchText(query);
  const rules = window.ISLAMIC_RULES || [];

  let matchedRuleId = null;
  if (qClean.includes('مد') || qClean.includes('عارض') || qClean.includes('تلاو') || qClean.includes('تجويد')) {
    matchedRuleId = 601;
  } else if (qClean.includes('وقف') || qClean.includes('مصحف') || qClean.includes('ضبط') || qClean.includes('قلي') || qClean.includes('صلي')) {
    matchedRuleId = 602;
  } else if (qClean.includes('معجز') || qClean.includes('عقيد') || qClean.includes('تحدي')) {
    matchedRuleId = 603;
  } else if (qClean.includes('منافق') || qClean.includes('نفاق')) {
    matchedRuleId = 604;
  } else if (qClean.includes('ايات') || qClean.includes('كسوف') || qClean.includes('خسوف') || qClean.includes('زلز')) {
    matchedRuleId = 608;
  } else if (qClean.includes('جماع') || qClean.includes('اقتداء')) {
    matchedRuleId = 606;
  } else if (qClean.includes('ليل') || qClean.includes('تهجد') || qClean.includes('شفع') || qClean.includes('وتر')) {
    matchedRuleId = 607;
  } else if (qClean.includes('صلاه') || qClean.includes('صلات') || qClean.includes('ركوع')) {
    matchedRuleId = 605;
  } else if (qClean.includes('صوم') || qClean.includes('صيام') || qClean.includes('افطار') || qClean.includes('مفطر')) {
    matchedRuleId = 609;
  } else if (qClean.includes('سجود') || qClean.includes('ساجد') || qClean.includes('اعضاء سبع')) {
    matchedRuleId = 610;
  } else if (qClean.includes('معروف') || qClean.includes('منكر')) {
    matchedRuleId = 611;
  } else if (qClean.includes('حرم') || qClean.includes('دم المسلم') || qClean.includes('اعراض')) {
    matchedRuleId = 612;
  } else if (qClean.includes('ايثار')) {
    matchedRuleId = 613;
  } else if (qClean.includes('اسراف') || qClean.includes('تبذير') || qClean.includes('انفاق')) {
    matchedRuleId = 614;
  } else if (qClean.includes('رحم') || qClean.includes('اقارب')) {
    matchedRuleId = 615;
  } else if (qClean.includes('اخلاق') || qClean.includes('اقربكم مني')) {
    matchedRuleId = 613;
  }

  if (matchedRuleId) {
    const rule = rules.find(r => r.id === matchedRuleId);
    if (rule) {
      const pageNum = {
        601: 4, 602: 5, 603: 12, 604: 18, 605: 20,
        606: 41, 607: 44, 608: 65, 609: 86, 610: 109,
        611: 40, 612: 64, 613: 75, 614: 97, 615: 116
      }[rule.id] || 7;

      const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 6, lessonId, query, content: `${rule.title} ${rule.summary} ${rule.details}` }) : [];
      return {
        content: `📌 **${rule.title}** (كتاب التربية الإسلامية - الثاني المتوسط):\n\n` +
                 `💡 **الخلاصة الفقهية والعقدية:** ${rule.summary}\n\n` +
                 `📖 **الأدلة والتفاصيل والأحكام:**\n${rule.details}`,
        sources: [{ page: pageNum, heading: rule.title }],
        diagrams: resolved
      };
    }
  }

  // البحث في مقاطع الدرس الإسلامي الحالي
  const isChaps = Array.isArray(window.ISLAMIC_CURRICULUM)
    ? window.ISLAMIC_CURRICULUM
    : ((window.ISLAMIC_CURRICULUM && window.ISLAMIC_CURRICULUM.chapters) || []);
  if (isChaps.length > 0) {
    let activeChunks = [];
    for (const ch of isChaps) {
      for (const l of ch.lessons || []) {
        if (l.id === appData.currentLessonId) {
          activeChunks = l.chunks || [];
          break;
        }
      }
      if (activeChunks.length > 0) break;
    }

    if (activeChunks.length > 0) {
      const qWords = qClean.split(/\s+/).filter(w => w.length > 2);
      let bestChunk = null;
      let maxMatches = 0;
      activeChunks.forEach(ch => {
        const chText = normalizeArabicSearchText(ch.content || ch.text || '');
        let score = 0;
        qWords.forEach(w => { if (chText.includes(w)) score++; });
        if (score > maxMatches) {
          maxMatches = score;
          bestChunk = ch;
        }
      });

      if (bestChunk && maxMatches >= 2) {
        const bodyTxt = bestChunk.content || bestChunk.text;
        const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 6, lessonId: appData.currentLessonId, query, content: bodyTxt }) : [];
        return {
          content: `📖 **إجابة موثقة من الدرس الإسلامي الحالي (${bestChunk.heading || 'كتاب التربية الإسلامية'}):**\n\n` +
                   `${bodyTxt}`,
          sources: [{ page: bestChunk.page_number || bestChunk.page || 7, heading: bestChunk.heading || 'التربية الإسلامية' }],
          diagrams: resolved
        };
      }
    }
  }

  return {
    content: `أهلاً بك! أنا **معلم التربية الإسلامية الذكي للصف الثاني المتوسط** 🕌.\n\n` +
             `تم فحص استفسارك في كتاب التربية الإسلامية (وزارة التربية العراقية).\n` +
             `يمكنك سؤالي عن:\n` +
             `• **القرآن الكريم والتلاوة:** أحكام المد العارض للسكون، وتفسير سور: النبأ، القيامة، المزمل، الجمعة، والصف.\n` +
             `• **الحديث النبوي الشريف:** علامات المنافق، الأمر بالمعروف، حرمة المسلم، في الأخلاق، ومنع الضرر.\n` +
             `• **الفقه الإسلامي:** أركان الصلاة، صلاة الجماعة، صلاة الآيات، فريضة الصوم، وأعضاء السجود.\n` +
             `• **السيرة والآداب:** فتح مكة، الصحابة الكرام، خلق الإيثار، النهي عن الإسراف، وصلة الرحم.\n\n` +
             `💡 **جرّب النقر على أحد الأسئلة المقترحة أسفل الشاشة أو اكتب سؤالك وسأجيبك فوراً مع توثيق الصفحة.**`,
    sources: [{ page: 7, heading: 'كتاب التربية الإسلامية' }]
  };
}

// -------------------------------------------------------------
// محرك المعلم الذكي الموثق لمادة اللغة العربية
// -------------------------------------------------------------
function generateArabicLocalAnswer(query, lessonId, curr) {
  const qClean = normalizeArabicSearchText(query);

  if (qClean.includes('علامات الاعراب') || qClean.includes('علامه الاعراب') || qClean.includes('اصليه وفرعيه') || qClean.includes('حركات فرعيه')) {
    return {
      content: `📌 **علامات الإعراب الأصلية والفرعية (الجزء الأول - ص 9 إلى 16):**\n\n` +
               `1. **العلامات الأصلية:**\n` +
               `• **الضمة:** للرفع في المفرد وجمع التكسير وجمع المؤنث السالم والمضارع.\n` +
               `• **الفتحة:** للنصب في المفرد وجمع التكسير والمضارع المسبوق بناصب.\n` +
               `• **الكسرة:** للجر في المفرد وجمع التكسير وجمع المؤنث السالم.\n` +
               `• **السكون:** للجزم في الفعل المضارع صحيح الآخر.\n\n` +
               `2. **العلامات الفرعية:**\n` +
               `• **الواو:** لرفع الأسماء الخمسة وجمع المذكر السالم.\n` +
               `• **الألف:** لرفع المثنى ونصب الأسماء الخمسة.\n` +
               `• **الياء:** لنصب وجر المثنى وجمع المذكر السالم وجر الأسماء الخمسة.\n` +
               `• **الكسرة بدل الفتحة:** لنصب جمع المؤنث السالم.\n` +
               `• **الفتحة بدل الكسرة:** لجر الممنوع من الصرف.\n` +
               `• **ثبوت وحذف النون:** لرفع ونصب وجزم الأفعال الخمسة.`,
      sources: [{ page: 9, heading: 'علامات الإعراب الأصلية والفرعية' }]
    };
  }

  if (qClean.includes('اسماء خمس') || qClean.includes('ابو') || qClean.includes('اخو') || qClean.includes('حمو') || qClean.includes('ذو') || qClean.includes('فو')) {
    return {
      content: `📌 **قاعدة الأسماء الخمسة وإعرابها (الجزء الأول - ص 26 إلى 30):**\n\n` +
               `• **الأسماء الخمسة هي:** (أبُو، أخُو، حَمُو، فُو، ذُو بمعنى صاحب).\n\n` +
               `• **إعرابها بالحروف:**\n` +
               `1. **ترفع بالواو:** جاءَ أبُوكَ، ذُو العلمِ مكرَمٌ.\n` +
               `2. **تنصب بالألف:** رأيتُ أخَاكَ، احترمتُ ذَا الفضلِ.\n` +
               `3. **تجر بالياء:** سلّمتُ على أبِيكَ، استمعتُ إلى ذِي الحكمةِ.\n\n` +
               `• **شروط إعرابها بالحروف:** أن تكون مفردة، مضافة إلى غير ياء المتكلم.`,
      sources: [{ page: 26, heading: 'الأسماء الخمسة' }]
    };
  }

  if (qClean.includes('ميزان صرفي') || qClean.includes('وزن الكلمات') || qClean.includes('فاء الكلمه') || qClean.includes('عين الكلمه')) {
    return {
      content: `📌 **قواعد الميزان الصرفي (الجزء الأول ص 38، والجزء الثاني ص 125):**\n\n` +
               `1. **الأساس:** جعل علماء العربية لفظ (فَـ ـعَـ ـلَ) ميزاناً للكلمات الثلاثية المجردة (كَتَبَ -> فَعَلَ).\n` +
               `2. **الكلمات المزيدة:** تنزل حروف الزيادة (سألتمونيها) في الميزان كما هي: (كَاتِب -> فَاعِل، اسْتَخْرَجَ -> اسْتَفْعَلَ).\n` +
               `3. **الرباعي والخماسي المجرد:** نزيد لاماً في الرباعي (دَحْرَجَ -> فَعْلَلَ)، ولامين في الخماسي (سَفَرْجَل -> فَعَلَّل).\n` +
               `4. **حذف حرف أصلي:** يُحذف ما يقابله في الميزان (قِ -> عِ، صُنْ -> فُلْ، يَصِلُ -> يَعِلُ).`,
      sources: [{ page: 38, heading: 'الميزان الصرفي' }]
    };
  }

  if (qClean.includes('نداء') || qClean.includes('منادي') || qClean.includes('حروف النداء') || qClean.includes('يا محمد')) {
    return {
      content: `📌 **أسلوب النداء وأحكام المنادى (الجزء الثاني - ص 8 إلى 12):**\n\n` +
               `1. **أحرف النداء:** (يا) لجميع المنادى، و(الهمزة وأي) للقريب، و(أيا وهيا) للبعيد.\n` +
               `2. **المنادى المبني (يبنى على ما يرفع به في محل نصب):**\n` +
               `• العلم المفرد: يا محمّدُ، يا فاطمةُ.\n` +
               `• النكرة المقصودة: يا رجلُ، يا طالبُ.\n` +
               `3. **المنادى المعرب المنصوب:**\n` +
               `• النكرة غير المقصودة: يا غافلاً تنبّهْ.\n` +
               `• المنادى المضاف: يا طالبَ العلمِ.\n` +
               `• الشبيه بالمضاف: يا حسناً وجهُهُ.`,
      sources: [{ page: 8, heading: 'أسلوب النداء' }]
    };
  }

  if (qClean.includes('استفهام') || qClean.includes('تصديق') || qClean.includes('تصور') || qClean.includes('ادوات الاستفهام') || qClean.includes('ام المعادله')) {
    return {
      content: `📌 **أسلوب الاستفهام (الجزء الثاني - ص 23 إلى 29):**\n\n` +
               `1. **استفهام التصديق:** يُطلب به إثبات النسبة أو نفيها، ويُجاب عنه بنعم أو لا. أدواته: (هل) و(الهمزة بدون أم المعادلة).\n` +
               `2. **استفهام التصور:** يُطلب به تعيين مفرد، ويُجاب عنه بالتعيين. أدواته: (الهمزة مع أم المعادلة) وأسماء الاستفهام (من، ما، أين، متى، كيف، كم، أي).`,
      sources: [{ page: 23, heading: 'الاستفهام' }]
    };
  }

  if (qClean.includes('لازم') || qClean.includes('متعدي')) {
    return {
      content: `📌 **الفعل اللازم والمتعدي (الجزء الأول - ص 53):**\n\n` +
               `1. **الفعل اللازم:** هو الفعل الذي يكتفي بفاعله ولا يحتاج لمفعول به لإتمام معناه (مثل: نامَ الطفلُ، جاءَ الحقُّ).\n` +
               `2. **الفعل المتعدي:** هو الفعل الذي لا يكتفي بفاعله بل يتعداه إلى مفعول به واحد أو أكثر لإتمام المعنى (مثل: كَتَبَ الطالبُ الدرسَ).\n` +
               `• **علامة المتعدي:** يقبل الاتصال بضمائر النصب (الهاء، الكاف، الياء): أكرمَ -> أكرَمَهُ.`,
      sources: [{ page: 53, heading: 'الفعل اللازم والمتعدي' }]
    };
  }

  if (qClean.includes('نائب فاعل') || qClean.includes('مبني للمجهول')) {
    return {
      content: `📌 **نائب الفاعل وبناء الفعل للمجهول (الجزء الأول - ص 68):**\n\n` +
               `• **نائب الفاعل:** اسم مرفوع يحل محل الفاعل بعد حذفه، ويأخذ أحكامه الإعرابية.\n` +
               `• **صياغة المبني للمجهول:**\n` +
               `1. في الماضي: يُضم أوله ويُكسر ما قبل آخره (كَتَبَ -> كُـتِـبَ).\n` +
               `2. في المضارع: يُضم أوله ويُفتح ما قبل آخره (يَكْتُبُ -> يُـكْـتَـبُ).\n` +
               `• **مثال الإعراب:** كُتِبَ الدرسُ (الدرسُ: نائب فاعل مرفوع بالضمة).`,
      sources: [{ page: 68, heading: 'نائب الفاعل' }]
    };
  }

  if (qClean.includes('مفعول فيه') || qClean.includes('مفعول مطلق') || qClean.includes('ظرف زمان') || qClean.includes('ظرف مكان')) {
    return {
      content: `📌 **المفاعيل: المفعول فيه والمفعول المطلق (الجزء الأول - ص 84 و ص 97):**\n\n` +
               `1. **المفعول فيه (ظرفا الزمان والمكان):** اسم منصوب متضمن معنى (في) يدل على زمان أو مكان وقوع الفعل (سافرتُ ليلاً، وقفتُ أمامَ الصفِّ).\n` +
               `2. **المفعول المطلق:** مصدر منصوب مشتق من لفظ الفعل يُذكر معه لتوكيده، أو بيان نوعه، أو بيان عدده (وَرَتِّلِ الْقُرْآنَ تَرْتِيلاً).`,
      sources: [{ page: 84, heading: 'المفعول فيه' }]
    };
  }

  if (qClean.includes('مثني') || qClean.includes('كلا وكلتا') || qClean.includes('اثنان واثنتان')) {
    return {
      content: `📌 **المثنى والملحق به (الجزء الثاني - ص 52):**\n\n` +
               `• **المثنى:** اسم يدل على اثنين أو اثنتين بزيادة ألف ونون في الرفع، أو ياء ونون في النصب والجر.\n` +
               `• **إعرابه:** يرفع بالألف (حضر الطالبانِ)، وينصب ويجر بالياء (كافأتُ الطالبينِ).\n` +
               `• **الملحق بالمثنى:** اثنان واثنتان، وكلا وكلتا إذا أضيفتا لضمير (كلاهما).`,
      sources: [{ page: 52, heading: 'المثنى والملحق به' }]
    };
  }

  if (qClean.includes('جمع مذكر') || qClean.includes('جمع مؤنث') || qClean.includes('ملحقات جمع')) {
    return {
      content: `📌 **جمع المذكر والمؤنث السالم (الجزء الثاني - ص 66 و ص 84):**\n\n` +
               `1. **جمع المذكر السالم:** يرفع بالواو (نجح المهندسونَ)، وينصب ويجر بالياء (شكرتُ المهندسينَ).\n` +
               `2. **جمع المؤنث السالم:** يرفع بالضمة (حضرتْ المعلماتُ)، وينصب ويجر بالكسرة بدل الفتحة (شكرتُ المعلماتِ).`,
      sources: [{ page: 66, heading: 'جمع المذكر والمؤنث السالم' }]
    };
  }

  return {
    content: `أهلاً بك! أنا **معلم اللغة العربية الذكي للصف الثاني المتوسط** 📖.\n\n` +
             `تم فحص استفسارك في كتابي اللغة العربية (الجزء الأول والثاني).\n` +
             `يمكنك سؤالي عن علامات الإعراب، الأسماء الخمسة، الميزان الصرفي، نائب الفاعل، المفاعيل، الحال، الاستثناء، أسلوب النداء، أسلوب الاستفهام، المثنى، وجموع السالم والتكسير.\n\n` +
             `💡 **جرّب النقر على أحد الأسئلة المقترحة أسفل الشاشة أو اكتب سؤالك وسأجيبك فوراً مع توثيق الصفحة.**`,
    sources: [{ page: 5, heading: 'كتاب اللغة العربية' }]
  };
}


// -------------------------------------------------------------
// محرك المعلم الذكي الموثق لمادة الرياضيات (الصف الثاني المتوسط)
// -------------------------------------------------------------
function generateMathLocalAnswer(query, lessonId, curr) {
  const dynSolved = (typeof trySolveDynamicProblem === 'function') ? trySolveDynamicProblem(query, 'math', lessonId) : null;
  if (dynSolved) return dynSolved;
  const qClean = normalizeArabicSearchText(query);
  const mathRules = window.MATH_RULES || [];
  const mathDiags = window.MATH_DIAGRAMS || [];

  function findMathDiag(id) {
    return mathDiags.find(d => d.id === id) || null;
  }

  if (qClean.includes('فيثاغورس') || qClean.includes('مثلث قائم') || qClean.includes('وتر') || qClean.includes('عكس فيثاغورس')) {
    const contentStr = '📌 **مبرهنة فيثاغورس وتطبيقاتها (كتاب الرياضيات - الفصل 2):**\n\n' +
             '• **نص المبرهنة:** في أي مثلث قائم الزاوية، مساحة المربع المنشأ على الوتر تساوي مجموع مساحتي المربعين المنشأين على الضلعين القائمين الآخرين.\n' +
             '• **الصيغة الرياضية:** <span dir="ltr" class="phy-formula">c² = a² + b²</span> (حيث c هو الوتر).\n' +
             '• **طول الوتر:** <span dir="ltr" class="phy-formula">c = √(a² + b²)</span>.\n' +
             '• **عكس مبرهنة فيثاغورس:** إذا كان مربع أطول أضلاع مثلث يساوي مجموع مربعي الضلعين الآخرين، فإن المثلث قائم الزاوية حتماً مقابل ذلك الضلع.';
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 8, lessonId, query, content: contentStr }) : [];
    return {
      content: contentStr,
      sources: [{ page: 41, heading: 'تطبيقات نظرية فيثاغورس' }],
      diagrams: resolved.length ? resolved : [findMathDiag('diag_math_pythagoras')].filter(Boolean)
    };
  }

  if (qClean.includes('مسافه بين نقطت') || qClean.includes('قانون المسافه') || qClean.includes('مستوي احداثي') || qClean.includes('جدول دال')) {
    const contentStr = '📌 **قانون المسافة والمستوي الإحداثي (الفصل 2 والفصل 6):**\n\n' +
             '• تعطى المسافة d بين النقطتين <span dir="ltr" class="phy-formula">A(x₁, y₁)</span> و <span dir="ltr" class="phy-formula">B(x₂, y₂)</span> بالقانون:\n' +
             '<div dir="ltr" class="phy-math-block">d = √[ (x₂ - x₁)² + (y₂ - y₁)² ]</div>\n' +
             '• **خطوات الحل:** 1. نحدد إحداثيات النقطتين، 2. نطرح السينات ونربع، 3. نطرح الصادات ونربع، 4. نجمع الناتجين ونأخذ الجذر التربيعي الموجب.';
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 8, lessonId, query, content: contentStr }) : [];
    const fallbackId = qClean.includes('مساف') ? 'diag_math_distance_formula' : 'diag_math_coordinate_plane';
    return {
      content: contentStr,
      sources: [{ page: 52, heading: 'المستوي الإحداثي وقانون المسافة' }],
      diagrams: resolved.length ? resolved : [findMathDiag(fallbackId)].filter(Boolean)
    };
  }

  if (qClean.includes('ميل') || qClean.includes('ميل المستقيم') || qClean.includes('تغير صادي') || qClean.includes('تغير سيني') || qClean.includes('داله خطي') || qClean.includes('معادله المستقيم')) {
    const isLinearEq = qClean.includes('داله خطي') || qClean.includes('معادله المستقيم') || qClean.includes('مقطع صادي');
    return {
      content: '📌 **ميل المستقيم والدوال الخطية (كتاب الرياضيات - الفصل 6):**\n\n' +
               '• **قانون الميل:** <span dir="ltr" class="phy-formula">m = (y₂ - y₁) / (x₂ - x₁)</span> (حيث x₂ ≠ x₁).\n' +
               '• **الحالات الأربع للميل:**\n' +
               '1. **الميل موجب (m > 0):** المستقيم يتجه للأعلى نحو اليمين (كلما زادت x زادت y).\n' +
               '2. **الميل سالب (m < 0):** المستقيم يتجه للأسفل نحو اليمين (كلما زادت x تناقصت y).\n' +
               '3. **الميل صفر (m = 0):** مستقيم أفقي موازٍ لمحور السينات، وقيم y ثابتة.\n' +
               '4. **الميل غير محدد (غير معرف):** مستقيم عمودي (رأسي) موازٍ لمحور الصادات، والمقام x₂ - x₁ = 0.\n' +
               '• **معادلة المستقيم بالميل والمقطع الصادي:** <span dir="ltr" class="phy-formula">y = mx + k</span>.',
      sources: [{ page: 12, heading: 'ميل المستقيم والدوال الخطية' }],
      diagrams: [findMathDiag(isLinearEq ? 'diag_math_linear_functions' : 'diag_math_slope_functions')].filter(Boolean)
    };
  }

  if (qClean.includes('توازي') || qClean.includes('متناظر') || qClean.includes('متبادل') || qClean.includes('داخليت')) {
    return {
      content: '📌 **علاقة الزوايا والمستقيمات المتوازية وعكس مبرهنات التوازي (الفصل 5):**\n\n' +
               '1. **الزاويتان المتناظرتان:** إحداهما داخلية والأخرى خارجية على جهة واحدة من القاطع؛ إذا تساوتا في القياس فإن <span dir="ltr" class="phy-formula">L₁ // L₂</span>.\n' +
               '2. **الزاويتان المتبادلتان:** داخليتان في جهتين مختلفتين من القاطع؛ إذا تساوتا فإن <span dir="ltr" class="phy-formula">L₁ // L₂</span>.\n' +
               '3. **الزاويتان الداخليتان:** على جهة واحدة من القاطع؛ إذا كان مجموعهما <span dir="ltr" class="phy-formula">180°</span> فإن <span dir="ltr" class="phy-formula">L₁ // L₂</span>.',
      sources: [{ page: 6, heading: 'علاقة الزوايا والمستقيمات' }],
      diagrams: [findMathDiag('diag_math_parallel_angles')].filter(Boolean)
    };
  }

  if (qClean.includes('تطابق') || qClean.includes('متساوي الساقين') || qClean.includes('متساوي الاضلاع') || qClean.includes('خواص المثلث')) {
    const isCong = qClean.includes('تطابق');
    return {
      content: isCong
        ? '📌 **حالات تطابق المثلثين الثلاث المعتمدة (الفصل 5):**\n\n' +
          '1. **ض.ض.ض (SSS):** تطابق الأضلاع الثلاثة المتناظرة في المثلثين.\n' +
          '2. **ض.ز.ض (SAS):** تطابق ضلعين والزاوية المحصورة بينهما.\n' +
          '3. **ز.ض.ز (ASA):** تطابق زاويتين والضلع الواصل بين رأسيهما.'
        : '📌 **خواص المثلثات الأساسية (الفصل 5):**\n\n' +
          '• **مثلث متساوي الساقين:** تتساوى زاويتا القاعدة ومنصف زاوية الرأس عمودي على القاعدة وينصفها.\n' +
          '• **مثلث متساوي الأضلاع:** أضلاعه الثلاثة متساوية وكل زاوية داخلية = <span dir="ltr" class="phy-formula">60°</span>.\n' +
          '• **مثلث قائم الزاوية:** إحدى زواياه <span dir="ltr" class="phy-formula">90°</span> ويخضع لنظرية فيثاغورس.',
      sources: [{ page: 10, heading: isCong ? 'تطابق المثلثات' : 'خواص المثلثات' }],
      diagrams: [findMathDiag(isCong ? 'diag_math_triangle_congruence' : 'diag_math_triangle_properties')].filter(Boolean)
    };
  }

  if (qClean.includes('متوازي اضلاع') || qClean.includes('معين') || qClean.includes('شبه منحرف') || qClean.includes('مضلع منتظم')) {
    const isPoly = qClean.includes('مضلع');
    return {
      content: isPoly
        ? '📌 **المضلعات المنتظمة وزواياها (الفصل 5):**\n\n' +
          '• **مجموع الزوايا الداخلية:** <span dir="ltr" class="phy-formula">(n - 2) × 180°</span>.\n' +
          '• **قياس كل زاوية داخلية في المضلع المنتظم:** <span dir="ltr" class="phy-formula">[(n - 2) × 180°] / n</span>.\n' +
          '• **مجموع الزوايا الخارجية:** <span dir="ltr" class="phy-formula">360°</span> دائماً، والزاوية المركزية = <span dir="ltr" class="phy-formula">360° / n</span>.'
        : '📌 **خواص الأشكال الرباعية ومساحاتها (الفصل 5):**\n\n' +
          '• **متوازي الأضلاع:** كل ضلعين متقابلين متوازيان ومتساويان، وكل زاويتين متقابلتين متساويتان، والقطران متناصفان.\n' +
          '• **المعين:** جميع أضلاعه متساوية، وقطراه متعامدان، ومساحته <span dir="ltr" class="phy-formula">A = ½ d₁ d₂</span>.\n' +
          '• **شبه المنحرف:** فيه ضلعان متوازيان (القاعدتان)، ومساحته <span dir="ltr" class="phy-formula">A = ½(a + b)h</span>.',
      sources: [{ page: 18, heading: isPoly ? 'المضلعات المنتظمة' : 'الأشكال الرباعية' }],
      diagrams: [findMathDiag(isPoly ? 'diag_math_regular_polygons' : 'diag_math_quadrilaterals')].filter(Boolean)
    };
  }

  if (qClean.includes('اسطوان') || qClean.includes('كره') || qClean.includes('هرم') || qClean.includes('مخروط') || qClean.includes('اشكال مركب') || qClean.includes('شكل مركب')) {
    const dId = (qClean.includes('هرم') || qClean.includes('مخروط'))
      ? 'diag_math_pyramid_cone'
      : ((qClean.includes('مركب')) ? 'diag_math_composite_shapes' : 'diag_math_cylinder_sphere');
    const diag = findMathDiag(dId);
    return {
      content: `📌 **${diag ? diag.title : 'المجسمات والأشكال المركبة'} (الفصل 5):**\n\n` +
               `• **الملخص الهندسي:** ${diag ? diag.summary : ''}\n` +
               (diag && diag.formula ? `• **القوانين المعتمدة:** <span dir="ltr" class="phy-formula">${diag.formula}</span>` : ''),
      sources: [{ page: 22, heading: 'المجسمات والأشكال المركبة' }],
      diagrams: diag ? [diag] : []
    };
  }

  if (qClean.includes('انعكاس') || qClean.includes('دوران') || qClean.includes('انسحاب')) {
    const isTrans = qClean.includes('انسحاب');
    const contentStr = isTrans
      ? '📌 **الانسحاب في المستوي الإحداثي (الفصل 6 - الدرس 6-5):**\n\n' +
        '• **الانسحاب الأفقي:** لليمين <span dir="ltr" class="phy-formula">(x + a, y)</span>، ولليسار <span dir="ltr" class="phy-formula">(x - a, y)</span>.\n' +
        '• **الانسحاب العمودي:** للأعلى <span dir="ltr" class="phy-formula">(x, y + b)</span>، وللأسفل <span dir="ltr" class="phy-formula">(x, y - b)</span>.\n' +
        '• **الانسحاب المائل:** <span dir="ltr" class="phy-formula">T(x, y) = (x ± a, y ± b)</span>.'
      : '📌 **الانعكاس والدوران في المستوي الإحداثي (الفصل 6 - الدرس 6-4):**\n\n' +
        '• **الانعكاس حول محور X:** <span dir="ltr" class="phy-formula">R_x(x, y) = (x, -y)</span>.\n' +
        '• **الانعكاس حول محور Y:** <span dir="ltr" class="phy-formula">R_y(x, y) = (-x, y)</span>.\n' +
        '• **الدوران حول الأصل:** <span dir="ltr" class="phy-formula">90° عكس العقارب: (-y, x)</span>، <span dir="ltr" class="phy-formula">180°: (-x, -y)</span>، <span dir="ltr" class="phy-formula">270° عكس العقارب: (y, -x)</span>.';
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 8, lessonId, query, content: contentStr }) : [];
    return {
      content: contentStr,
      sources: [{ page: isTrans ? 54 : 50, heading: isTrans ? 'الانسحاب' : 'الانعكاس والدوران' }],
      diagrams: resolved.length ? resolved : [findMathDiag(isTrans ? 'diag_math_translation' : 'diag_math_reflection_rotation')].filter(Boolean)
    };
  }

  if (qClean.includes('ساق') || qClean.includes('ورق') || qClean.includes('شاربين') || qClean.includes('قطاعات دائري') || qClean.includes('احتمال') || qClean.includes('رسم شجري') || qClean.includes('نزعه مركزي')) {
    const isProb = qClean.includes('احتمال') || qClean.includes('شجري') || qClean.includes('عشوائي');
    const diag = findMathDiag(isProb ? 'diag_math_probability_tree' : 'diag_math_stats_box_pie');
    return {
      content: `📌 **${diag ? diag.title : 'الإحصاء والاحتمالات'} (الفصل 7):**\n\n` +
               `• ${diag ? diag.summary : ''}\n` +
               (diag && diag.formula ? `• **القانون:** <span dir="ltr" class="phy-formula">${diag.formula}</span>` : ''),
      sources: [{ page: 68, heading: isProb ? 'الاحتمالات' : 'الإحصاء وتمثيل البيانات' }],
      diagrams: diag ? [diag] : []
    };
  }

  if (qClean.includes('عامل مشترك') || qClean.includes('gcf') || qClean.includes('تحليل مقدار') || qClean.includes('فرق بين مربعين')) {
    return {
      content: '📌 **طرائق تحليل المقادير الجبرية (كتاب الرياضيات - الفصل 3):**\n\n' +
               '1. **التحليل باستخراج العامل المشترك الأكبر (G.C.F):** استخراج حاصل ضرب العوامل المشتركة بأصغر أس للرموز مع العامل المشترك العددي.\n' +
               '2. **خاصية التجميع والمعكوس:** تجميع الحدود ذات العوامل المشتركة مثنى مثنى، وإذا تعاكست الإشارات نستخرج (-1) كعامل مشترك.\n' +
               '3. **التحليل بالفرق بين مربعين:**\n' +
               '<div dir="ltr" class="phy-math-block">a² - b² = (a - b)(a + b)</div>\n' +
               '• مثال: <span dir="ltr" class="phy-formula">x² - 25 = (x - 5)(x + 5)</span>.',
      sources: [{ page: 78, heading: 'تحليل المقادير الجبرية' }]
    };
  }

  if (qClean.includes('مطلق') || qClean.includes('معادله القيمه المطلقه') || qClean.includes('متباينه') || qClean.includes('متباين') || qClean.includes('مستقيم الاعداد') || qClean.includes('خط الاعداد')) {
    const contentStr = '📌 **معادلات القيمة المطلقة والمتباينات والتمثيل على مستقيم الأعداد (الفصل 2 والفصل 4):**\n\n' +
             '• **معادلة المطلق |x| = a (حيث a ≥ 0):** تكافئ حالتين: إما <span dir="ltr" class="phy-formula">x = a</span> أو <span dir="ltr" class="phy-formula">x = -a</span>.\n' +
             '• **قاعدة ذهبية في المتباينات:** عند ضرب أو قسمة طرفي المتباينة على عدد سالب، يجب **عكس اتجاه رمز التباين**.\n' +
             '• **على مستقيم الأعداد:** نرسم دائرة مغلقة (●) عند وجود المساواة (≥ أو ≤)، ودائرة مفتوحة (○) عند (> أو <).';
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 8, lessonId, query, content: contentStr }) : [];
    return {
      content: contentStr,
      sources: [{ page: 104, heading: 'المعادلات والمتباينات' }],
      diagrams: resolved
    };
  }

  // مطابقة عامة مع بنك قوانين الرياضيات ورسومه
  const matched = TutorDirect.matchRule(mathRules, query);

  if (matched) {
    const contentStr = '📌 **' + matched.title + ' (رياضيات الثاني متوسط):**\n\n' +
             '• **الملخص:** ' + matched.summary + '\n\n' +
             '• **التفاصيل والقوانين:**\n' + matched.details;
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 8, lessonId, query, content: contentStr }) : [];
    return {
      content: contentStr,
      sources: matched.page ? [{ page: matched.page, heading: matched.category || 'قوانين الرياضيات' }] : [],
      diagrams: resolved
    };
  }

  // البحث داخل مقاطع الدرس الحالي المفتوح
  const mathChaps = Array.isArray(window.MATH_CURRICULUM) ? window.MATH_CURRICULUM : [];
  if (mathChaps.length > 0 && lessonId) {
    for (const ch of mathChaps) {
      for (const l of (ch.lessons || [])) {
        if (l.id === lessonId) {
          const qWords = [...new Set(qClean.match(/[ء-يa-z]{4,}/g) || [])].filter(w=>!/^(يمكن|اشرح|ظاهره|مثال|الدرس|تفسير|قانون|مفهوم|لماذا)$/.test(w));
          let bestChunk = null, bestScore = 0;
          (l.chunks || []).forEach(ck => {
            const txt = normalizeArabicSearchText(`${ck.heading || ''} ${ck.text || ''}`);
            let sc = 0;
            const words = new Set(txt.match(/[ء-يa-z]+/g) || []);
            qWords.forEach(w => { if (words.has(w)) sc++; });
            if (sc > bestScore) { bestScore = sc; bestChunk = ck; }
          });
          if (bestChunk && bestScore >= 2) {
            const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 8, lessonId, query, content: bestChunk.text || '' }) : [];
            return {
              content: `📖 **إجابة موثقة من الدرس الحالي (${bestChunk.heading || l.title}):**\n\n${bestChunk.text || ''}`,
              sources: [{ page: bestChunk.page || 6, heading: bestChunk.heading || l.title }],
              diagrams: resolved
            };
          }
        }
      }
    }
  }

  const directResolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 8, lessonId, query, content: '' }) : [];
  if (directResolved.length > 0) {
    const d = directResolved[0];
    return {
      content: `📐 **الرسم التوضيحي الهندسي: ${d.title}**\n\n• **الشرح:** ${d.summary || ''}` + (d.formula ? `\n• **الصيغة:** <span dir="ltr" class="phy-formula">${d.formula}</span>` : ''),
      sources: [{ page: 6, heading: d.category || 'رسوم الرياضيات' }],
      diagrams: directResolved
    };
  }

  return {
    content: 'أهلاً بك! أنا **معلم الرياضيات الذكي للصف الثاني المتوسط** 📐.\n\n' +
             'تم فحص استفسارك في كتاب الرياضيات بجزأيه الأول والثاني.\n' +
             'يمكنك سؤالي عن: مبرهنة فيثاغورس، المسافة بين نقطتين، تمثيل المتباينات على مستقيم الأعداد، ميل المستقيم، تحليل المقادير الجبرية، الأشكال الرباعية والمجسمات، والتحويلات الهندسية والإحصاء والاحتمالات مع الرسومات التوضيحية المتجهية.\n\n' +
             '💡 **اكتب مسألتك أو استفسارك وسأزودك بالقانون وخطوات الحل والرسم التوضيحي والصفحة فوراً.**',
    sources: [{ page: 6, heading: 'كتاب الرياضيات' }]
  };
}

// -------------------------------------------------------------
// محرك المعلم الذكي الموثق لمادة الاجتماعيات (الصف الثاني المتوسط)
// -------------------------------------------------------------
function generateSocialLocalAnswer(query, lessonId, curr) {
  const qClean = normalizeArabicSearchText(query);
  const terms = window.SOCIAL_TERMS_BANK || [];

  if (qClean.includes('طوبقال') || qClean.includes('جبال الاطلس') || qClean.includes('اعلي قمه')) {
    return {
      content: '📌 **قمة طوبقال وجبال الأطلس (كتاب الاجتماعيات ص 10-12):**\n\n' +
               '• **طوبقال:** هي أعلى قمة جبلية في العالم العربي، يبلغ ارتفاعها **4165 متراً** فوق مستوى سطح البحر.\n' +
               '• تقع ضمن سلسلة جبال الأطلس الكبير في المملكة المغربية.\n' +
               '• تكسوها الثلوج طوال فصل الشتاء وتعد من أهم المعالم التضاريسية والجغرافية في المغرب العربي.',
      sources: [{ page: 11, heading: 'سلاسل جبال العالم العربي' }]
    };
  }

  if (qClean.includes('دجله') || qClean.includes('فرات') || qClean.includes('نيل') || qClean.includes('انهار طويله')) {
    return {
      content: '📌 **شبكة الأنهار الطويلة في العالم العربي (ص 24-28):**\n\n' +
               '1. **نهر النيل:** أطول أنهار العالم والعالم العربي بطول **6670 كم**، ينبع من بحيرة فيكتوريا وهضبة الحبشة ويصب في البحر المتوسط.\n' +
               '2. **نهر الفرات:** ينبع من جبال طوروس في تركيا بطول **2940 كم** ويدخل سوريا عند جرابلس والعراق عند القائم ويلتقي بدجلة عند كرمة علي مكوناً شط العرب.\n' +
               '3. **نهر دجلة:** ينبع من بحيرة كولجك ومرتفعات تركيا بطول **1900 كم**، ويدخل العراق عند فيشخابور وتصب فيه خمسة روافد رئيسية (الخابور، الزاب الكبير، الزاب الصغير، العظيم، وديالى).',
      sources: [{ page: 25, heading: 'الأنهار الطويلة في العالم العربي' }]
    };
  }

  if (qClean.includes('حلف الفضول') || qClean.includes('دار الندوه') || qClean.includes('قصي بن كلاب')) {
    return {
      content: '📌 **أوضاع مكة قبل الإسلام: حلف الفضول ودار الندوة (ص 86-90):**\n\n' +
               '• **دار الندوة:** أول مجلس شورى وبناء برلماني أسسه **قصي بن كلاب** بجوار الكعبة المعظمة لإدارة شؤون مكة والتشاور في شؤون الحرب والسلم وتسيير القوافل.\n' +
               '• **حلف الفضول:** أشرف وأعظم حلف تعاهدت عليه قبائل قريش في دار عبد الله بن جدعان، لنصرة أي مظلوم بمكة غريباً كان أو قريباً، وحضره النبي ﷺ قبل البعثة وأثنى عليه قائلاً: «لقد شهدتُ في دار عبد الله بن جدعان حلفاً ما أحب أن لي به حُمر النَّعَم».',
      sources: [{ page: 88, heading: 'أوضاع مكة المكرمة وحلف الفضول' }]
    };
  }

  if (qClean.includes('وثيقه المدينه') || qClean.includes('دستور المدينه') || qClean.includes('المؤاخاه')) {
    return {
      content: '📌 **وثيقة المدينة المنورة والمؤاخاة (ص 118-122):**\n\n' +
               '• **وثيقة المدينة:** أول دستور مدني وحقوقي مكتوب في تاريخ البشرية أرساه النبي ﷺ بعد وصوله للمدينة المنورة.\n' +
               '• **أهم بنودها ومبادئها:**\n' +
               '1. حرية العقيدة وممارسة الشعائر الدينية لكافة سكان المدينة بمن فيهم اليهود.\n' +
               '2. المساواة في الحقوق والواجبات والتكافل الاجتماعي المشترك.\n' +
               '3. الدفاع المشترك عن يثرب (المدينة) ضد أي عدوان خارجي، واعتبار سكانها أمة واحدة.\n' +
               '• **المؤاخاة:** آخى النبي ﷺ بين المهاجرين والأنصار لإذابة الفوارق القبلية وإرساء الأخوة الإيمانية.',
      sources: [{ page: 120, heading: 'بناء الدولة ووثيقة المدينة' }]
    };
  }

  // مطابقة عامة مع مصطلحات الاجتماعيات
  const matched = terms.find(t => {
    const titleClean = normalizeArabicSearchText(t.title);
    const catClean = normalizeArabicSearchText(t.category || '');
    return qClean.split(' ').some(w => w.length > 2 && (titleClean.includes(w) || catClean.includes(w)));
  });

  if (matched) {
    return {
      content: '📌 **' + matched.title + ' (كتاب الاجتماعيات):**\n\n' +
               '• **المفهوم:** ' + matched.summary + '\n\n' +
               '• **التفاصيل:**\n' + matched.details,
      sources: matched.page ? [{ page: matched.page, heading: matched.category || 'الاجتماعيات' }] : []
    };
  }

  return {
    content: 'أهلاً بك! أنا **معلم الاجتماعيات الذكي للصف الثاني المتوسط** 🌍.\n\n' +
             'تم فحص استفسارك في كتاب الاجتماعيات (جغرافية وتاريخ العالم العربي).\n' +
             'يمكنك سؤالي عن: جغرافية العالم العربي وتضاريسه، سلاسل الجبال (الأطلس، شمال العراق، بلاد الشام)، شبكة الأنهار (دجلة والفرات والنيل)، الأقاليم المناخية، النفط والثروات المعدنية، أحوال مكة وحلف الفضول، والسيرة النبوية والغزوات ووثيقة المدينة المنورة.\n\n' +
             '💡 **اكتب استفسارك وسأزودك بالإجابة الموثقة مع رقم الصفحة فوراً.**',
    sources: [{ page: 4, heading: 'كتاب الاجتماعيات' }]
  };
}

// -------------------------------------------------------------
// محرك المعلم الذكي الموثق لمادة الكيمياء (الصف الثاني المتوسط)
// -------------------------------------------------------------
function generateChemistryLocalAnswer(query, lessonId, curr) {
  const dynSolved = (typeof trySolveDynamicProblem === 'function') ? trySolveDynamicProblem(query, 'chemistry', lessonId) : null;
  if (dynSolved) return dynSolved;
  const qClean = normalizeArabicSearchText(query);
  const chemRules = window.CHEMISTRY_RULES || [];
  const chemDiags = window.CHEMISTRY_DIAGRAMS || [];

  function findChemDiag(id) {
    return chemDiags.find(d => d.id === id) || null;
  }

  // 1. فحص رسم البنية الإلكترونية لذرة وأيون محدد (مثل الألمنيوم 13، النتروجين 7، الصوديوم 11)
  if (window.InlineDiagramEngine && (qClean.includes('ارسم') || qClean.includes('توزيع الكتروني') || qClean.includes('بنيه الكترونيه') || qClean.includes('غلاف') || qClean.includes('ذره وايون'))) {
    const dynBohr = window.InlineDiagramEngine.resolveForTutor({ currId: 10, lessonId, query, content: '' });
    if (dynBohr.length > 0 && dynBohr[0].isDynamic) {
      const d = dynBohr[0];
      return {
        content: `📌 **${d.title} (كتاب الكيمياء - الفصل 1):**\n\n` +
                 `• **الخلاصة:** ${d.summary}\n` +
                 `• **التمثيل:** <span dir="ltr" class="phy-formula">${d.formula}</span>\n` +
                 (d.keyPoints ? d.keyPoints.map(k => `• ${k}`).join('\n') : ''),
        sources: [{ page: 8, heading: 'البناء الذري وتكوين الأيونات' }],
        diagrams: dynBohr
      };
    }
  }

  if (qClean.includes('رابطه ايوني') || qClean.includes('رابطه تساهمي') || qClean.includes('ترابط كيميائي') || qClean.includes('nacl') || qClean.includes('na2o') || qClean.includes('nh3') || qClean.includes('h2o')) {
    const contentStr = '📌 **الروابط الكيميائية: الأيونية والتساهمية (كتاب الكيمياء ص 12-16):**\n\n' +
             '1. **الرابطة الأيونية (Ionic Bond):** قوة جذب إلكتروستاتيكية تنشأ بين أيون فلزي موجب فقد إلكترونات وأيون لافلزي سالب اكتسبها (مثل: <span dir="ltr" class="phy-formula">Na⁺ + Cl⁻ ➔ NaCl</span> و <span dir="ltr" class="phy-formula">Na₂O</span>).\n' +
             '2. **الرابطة التساهمية (Covalent Bond):** قوة ربط تنشأ بين ذرتين لافلزيتين بمشاركة زوج أو أكثر من الإلكترونات للوصول لحالة الاستقرار الثماني (مثل جزيء الماء <span dir="ltr" class="phy-formula">H₂O</span> والأمونيا <span dir="ltr" class="phy-formula">NH₃</span> والميثان <span dir="ltr" class="phy-formula">CH₄</span>).\n' +
             '• المركبات الأيونية درجات انصهارها مرتفعة وتوصل الكهرباء بمحاليلها، بينما التساهمية درجات انصهارها منخفضة ولا توصل محاليلها التيار الكهربائي.';
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 10, lessonId, query, content: contentStr }) : [];
    const fallbackId = qClean.includes('تساهمي') ? 'diag_covalent_bonding_molecules' : 'diag_ionic_bonding_nacl';
    return {
      content: contentStr,
      sources: [{ page: 14, heading: 'الروابط الكيميائية' }],
      diagrams: resolved.length ? resolved : [findChemDiag(fallbackId)].filter(Boolean)
    };
  }

  if (qClean.includes('فان در فال') || qClean.includes('هيدروجيني') || qClean.includes('قوى الترابط')) {
    return {
      content: '📌 **قوى الترابط بين الجزيئات: فان در فال والرابطة الهيدروجينية (ص 26-30):**\n\n' +
               '• **قوى فان در فال:** قوى تجاذب ضعيفة بين الجزيئات غير القطبية تزداد بزيادة الحجم والكتلة الجزيئية.\n' +
               '• **الرابطة الهيدروجينية:** تجاذب كهربائي بين ذرة هيدروجين مرتبطة بذرة عالية السالبية (F, O, N) وذرة أخرى في جزيء مجاور، وهي سبب شذوذ خواص الماء وارتفاع درجة غليانه.',
      sources: [{ page: 27, heading: 'قوى الترابط بين الجزيئات' }],
      diagrams: [findChemDiag('diag_intermolecular_forces_hbond')].filter(Boolean)
    };
  }

  if (qClean.includes('الكترونات التكافؤ') || qClean.includes('تكافؤ') || qClean.includes('اعداد التاكسد') || qClean.includes('عدد تاكسد')) {
    const contentStr = '📌 **إلكترونات التكافؤ وأعداد التأكسد (ص 8-10):**\n\n' +
             '• **إلكترونات التكافؤ:** هي إلكترونات الغلاف الخارجي الأبعد عن النواة وتحدد قابلية الذرة للدخول في التفاعلات الكيميائية.\n' +
             '• **أعداد التأكسد:** شحنة كهربائية موجبة أو سالبة تدل على عدد الإلكترونات التي فقدتها الذرة أو اكتسبتها أو شاركت بها.\n' +
             '• **قاعدة عامة:** مجموع أعداد التأكسد لجميع ذرات أي مركب كيميائي متعادل يساوي **صفراً**، بينما للأيون يساوي شحنة الأيون.';
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 10, lessonId, query, content: contentStr }) : [];
    const fallbackId = (qClean.includes('تاكسد') || qClean.includes('ايون')) ? 'diag_ions_formation' : 'diag_electron_shells_bohr';
    return {
      content: contentStr,
      sources: [{ page: 9, heading: 'البناء الذري وإلكترونات التكافؤ' }],
      diagrams: resolved.length ? resolved : [findChemDiag(fallbackId)].filter(Boolean)
    };
  }

  if (qClean.includes('صيغه كيميائي') || qClean.includes('تشريح الصيغ')) {
    return {
      content: '📌 **الصيغة الكيميائية وكتابتها وحساب عدد الذرات (ص 34-37):**\n\n' +
               '• تعبّر الصيغة الكيميائية عن نوع وعدد الذرات المكوّنة للجزيء أو وحدة الصيغة.\n' +
               '• **الرقم السفلي (Subscript):** يوضح عدد ذرات العنصر في الجزيء الواحد، و**المعامل (Coefficient):** يوضح عدد الجزيئات الكلي.',
      sources: [{ page: 35, heading: 'الصيغ الكيميائية' }],
      diagrams: [findChemDiag('diag_chemical_formula_anatomy')].filter(Boolean)
    };
  }

  if (qClean.includes('موازنه') || qClean.includes('معادله كيميائي') || qClean.includes('تفاعل كيميائي') || qClean.includes('انواع التفاعلات')) {
    const isTypes = qClean.includes('انواع') || qClean.includes('اتحاد') || qClean.includes('تفكك') || qClean.includes('استبدال') || qClean.includes('باعث') || qClean.includes('ماص');
    return {
      content: '📌 **المعادلات الكيميائية وأنواع التفاعلات وموازنتها (ص 38-44):**\n\n' +
               '• **قانون حفظ الكتلة:** مجموع كتل المواد المتفاعلة يساوي مجموع كتل المواد الناتجة، ولذلك نزن المعادلة بجعل عدد ذرات كل عنصر متساوياً بالطرفين.\n' +
               '• **أنواع التفاعلات الرئيسية:**\n' +
               '1. **تفاعل الاتحاد:** <span dir="ltr" class="phy-formula">A + B ➔ AB</span>.\n' +
               '2. **تفاعل التفكك (الانحلال):** <span dir="ltr" class="phy-formula">AB ➔ A + B</span>.\n' +
               '3. **الاستبدال الأحادي:** <span dir="ltr" class="phy-formula">A + BC ➔ AC + B</span>.\n' +
               '4. **الاستبدال الثنائي:** تبادل أيونات بين مركبين.\n' +
               '5. **التفاعلات الباعثة والماصة للحرارة.**',
      sources: [{ page: 40, heading: 'التفاعلات الكيميائية وموازنتها' }],
      diagrams: [findChemDiag(isTypes ? 'diag_types_chemical_reactions' : 'diag_balancing_chemical_equations')].filter(Boolean)
    };
  }

  if (qClean.includes('مخلوط') || qClean.includes('مخاليط') || qClean.includes('ترشيح') || qClean.includes('تقطير') || qClean.includes('ذوبان') || qClean.includes('محلول')) {
    const isMix = qClean.includes('مخلوط') || qClean.includes('مخاليط') || qClean.includes('ترشيح') || qClean.includes('تقطير') || qClean.includes('فصل');
    const diag = findChemDiag(isMix ? 'diag_mixtures_and_separation_methods' : 'diag_solubility_factors');
    return {
      content: `📌 **${diag ? diag.title : 'المحاليل والمخاليط'} (ص 50-58):**\n\n` +
               `• ${diag ? diag.summary : ''}\n` +
               (diag && diag.keyPoints ? diag.keyPoints.map(k => `• ${k}`).join('\n') : ''),
      sources: [{ page: isMix ? 51 : 56, heading: isMix ? 'المخاليط وطرائق الفصل' : 'المحاليل والذوبان' }],
      diagrams: diag ? [diag] : []
    };
  }

  if (qClean.includes('حامض') || qClean.includes('قاعده') || qClean.includes('ارهينيوس') || qClean.includes('ph') || qClean.includes('رقم هيدروجيني') || qClean.includes('زهره الشمس') || qClean.includes('تعادل') || qClean.includes('املاح')) {
    const contentStr = '📌 **الحوامض والقواعد ومقياس الرقم الهيدروجيني pH والتعادل (ص 66-86):**\n\n' +
             '• **الحامض (أرهينيوس):** يحرر أيونات <span dir="ltr" class="phy-formula">H⁺</span> بالماء، طعمه حامض لاذع، ويحول ورقة زهرة الشمس إلى **الأحمر**.\n' +
             '• **القاعدة (أرهينيوس):** تحرر أيونات <span dir="ltr" class="phy-formula">OH⁻</span> بالماء، ملمسها صابوني زلق، وتحول ورقة زهرة الشمس إلى **الأزرق**.\n' +
             '• **مقياس الرقم الهيدروجيني (pH):** <span dir="ltr" class="phy-formula">pH < 7</span> حامضي، <span dir="ltr" class="phy-formula">pH = 7</span> متعادل، <span dir="ltr" class="phy-formula">pH > 7</span> قاعدي.\n' +
             '• **تفاعل التعادل:** حامض + قاعدة ➔ ملح + ماء.';
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 10, lessonId, query, content: contentStr }) : [];
    const fallbackId = (qClean.includes('تعادل') || qClean.includes('املاح')) ? 'diag_salts_neutralization'
      : ((qClean.includes('ph') || qClean.includes('رقم هيدروجيني') || qClean.includes('زهره الشمس')) ? 'diag_ph_scale_indicators' : 'diag_acids_bases_arrhenius');
    return {
      content: contentStr,
      sources: [{ page: 70, heading: 'الحوامض والقواعد والأملاح' }],
      diagrams: resolved.length ? resolved : [findChemDiag(fallbackId)].filter(Boolean)
    };
  }

  // مطابقة عامة مع قواعد الكيمياء ورسومها
  const matched = TutorDirect.matchRule(chemRules, query);

  if (matched) {
    const contentStr = '📌 **' + matched.title + ' (كتاب الكيمياء):**\n\n' +
             '• **الملخص:** ' + matched.summary + '\n\n' +
             '• **التفاصيل والشرح العلمي:**\n' + matched.details;
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 10, lessonId, query, content: contentStr }) : [];
    return {
      content: contentStr,
      sources: matched.page ? [{ page: matched.page, heading: matched.category || 'الكيمياء' }] : [],
      diagrams: resolved
    };
  }

  const directResolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 10, lessonId, query, content: '' }) : [];
  if (directResolved.length > 0) {
    const d = directResolved[0];
    return {
      content: `🧪 **اللوحة التوضيحية الكيميائية: ${d.title}**\n\n• **التفسير العلمي:** ${d.summary || ''}` + (d.formula ? `\n• **الصيغة:** <span dir="ltr" class="phy-formula">${d.formula}</span>` : ''),
      sources: [{ page: 10, heading: d.category || 'الكيمياء' }],
      diagrams: directResolved
    };
  }

  return {
    content: 'أهلاً بك! أنا **معلم الكيمياء الذكي للصف الثاني المتوسط** 🧪.\n\n' +
             'تم فحص استفسارك في كتاب الكيمياء بكافة فصوله الستة.\n' +
             'يمكنك سؤالي عن: رسم التوزيع الإلكتروني للذرة والأيون (مثل: ارسم ذرة وأيون الألمنيوم 13)، أعداد التأكسد، الروابط الأيونية والتساهمية، قوى فان در فال والروابط الهيدروجينية، كتابة الصيغ الكيميائية وموازنة المعادلات، طرائق فصل المخاليط، الحوامض والقواعد، ومقياس الرقم الهيدروجيني pH مع الرسوم التوضيحية المتجهية.\n\n' +
             '💡 **اكتب سؤالك وسأجيبك فوراً مع الصيغ الكيميائية والرسوم المتجهية والصفحة.**',
    sources: [{ page: 5, heading: 'كتاب الكيمياء' }]
  };
}

// -------------------------------------------------------------
// محرك المعلم الذكي الموثق لمادة علم الأحياء (الصف الثاني المتوسط)
// -------------------------------------------------------------
function generateBiologyLocalAnswer(query, lessonId, curr) {
  const qClean = normalizeArabicSearchText(query);
  const bioRules = window.BIOLOGY_RULES || [];
  const bioDiags = window.BIOLOGY_DIAGRAMS || [];

  function findBioDiag(id) {
    return bioDiags.find(d => d.id === id) || null;
  }

  // 1. فحص الرسوم الديناميكية المخصصة (التسمية الثنائية للأسماء اللاتينية، مقارنة الطليعيات، هرم الطاقة، التماثل والمضاهاة، أنظمة التصنيف، دورة الماء)
  if (window.InlineDiagramEngine) {
    const dynBio = window.InlineDiagramEngine.resolveForTutor({ currId: 11, lessonId, query, content: '' });
    if (dynBio.length > 0 && dynBio[0].isDynamic) {
      const d = dynBio[0];
      return {
        content: `📌 **${d.title} (كتاب علم الأحياء):**\n\n` +
                 `• **الخلاصة العلمية:** ${d.summary}\n` +
                 (d.formula ? `• **القاعدة الحيوية:** ${d.formula}\n` : '') +
                 (d.keyPoints ? d.keyPoints.map(k => `• ${k}`).join('\n') : ''),
        sources: [{ page: 12, heading: d.category || 'علم الأحياء' }],
        diagrams: dynBio
      };
    }
  }

  if (qClean.includes('تصنيف') || qClean.includes('مراتب') || qClean.includes('وايتكر') || qClean.includes('لينيوس') || qClean.includes('ممالك') || qClean.includes('تسميه ثنائي') || qClean.includes('اسم علمي')) {
    const contentStr = '📌 **علم التصنيف والممالك الخمس والتسمية الثنائية (كتاب الأحياء ص 4-22):**\n\n' +
             '• **مفهوم النوع (جون راي ولينيوس):** الوحدة الأساسية في التصنيف، ويضم أفراداً متشابهين قادرين على التزاوج الخصب.\n' +
             '• **نظام التسمية الثنائية (لينيوس):** اسم لاتيني من كلمتين: اسم الجنس (Capital) واسم النوع (small).\n' +
             '• **المراتب السبع الهرمية:** مملكة ➔ شعبة ➔ صنف ➔ رتبة ➔ عائلة ➔ جنس ➔ نوع.\n' +
             '• **ممالك وايتكر الخمس (1969):** 1. البدائيات (البكتيريا)، 2. الطليعيات (الأميبا والبراميسيوم واليوغلينا)، 3. الفطريات (عفن الخبز والمشروم)، 4. النباتات، 5. الحيوانات.';
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 11, lessonId, query, content: contentStr }) : [];
    const fallbackId = (qClean.includes('تسميه') || qClean.includes('لينيوس') || qClean.includes('اسم علمي'))
      ? 'diag_bio_binomial_nomenclature'
      : (qClean.includes('مراتب') ? 'diag_bio_taxonomic_hierarchy' : 'diag_bio_five_kingdoms');
    return {
      content: contentStr,
      sources: [{ page: 12, heading: 'علم التصنيف والممالك الخمس' }],
      diagrams: resolved.length ? resolved : [findBioDiag(fallbackId)].filter(Boolean)
    };
  }

  if (qClean.includes('اميبا') || qClean.includes('براميسيوم') || qClean.includes('يوغلينا') || qClean.includes('طليعيات') || qClean.includes('فطريات') || qClean.includes('اشنات') || qClean.includes('خمير') || qClean.includes('مشروم')) {
    const contentStr = '📌 **الكائنات الحية البسيطة: الطليعيات والفطريات (ص 28-36):**\n\n' +
             '• **الأميبا:** كائن وحيد الخلية يتحرك ويقتنص الغذاء بالأقدام الكاذبة بالبلعمة، وله فجوة متقلصة لطرد الماء الزائد.\n' +
             '• **البراميسيوم:** كائن مغزلي يتحرك بالأهداب، يدخل الغذاء عبر الميزاب الفموي، وله نواتان (كبيرة للفعاليات وصغيرة للتكاثر).\n' +
             '• **اليوغلينا:** كائن سوطي يحوي بلاستيدات خضراء يصنع غذاءه بالضوء وبقعة عينية حساسة للضوء، ويمتص المواد العضوية في الظلام.\n' +
             '• **الفطريات والأشنات:** خالية من الكلوروفيل وجدرانها من الكايتين؛ والأشنات معيشة تكافلية بين فطر وطحلب.';
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 11, lessonId, query, content: contentStr }) : [];
    const fallbackId = (qClean.includes('فطريات') || qClean.includes('اشنات') || qClean.includes('خمير') || qClean.includes('مشروم'))
      ? 'diag_bio_fungi_types_spores'
      : (qClean.includes('براميسيوم') ? 'diag_bio_paramecium_anatomy' : (qClean.includes('يوغلينا') ? 'diag_bio_euglena_anatomy' : 'diag_bio_amoeba_anatomy'));
    return {
      content: contentStr,
      sources: [{ page: 28, heading: 'مملكة الطليعيات والفطريات' }],
      diagrams: resolved.length ? resolved : [findBioDiag(fallbackId)].filter(Boolean)
    };
  }

  if (qClean.includes('نبات') || qClean.includes('حزازيات') || qClean.includes('سرخسيات') || qClean.includes('تعاقب الاجيال') || qClean.includes('فلقه') || qClean.includes('فلقتين') || qClean.includes('بذريه')) {
    const contentStr = '📌 **مملكة النباتات وتصنيفها (ص 42-50):**\n\n' +
             '• **الحزازيات (كالفيوناريا):** نباتات لا وعائية صغيرة تعيش بالأماكن الرطبة الظليلة ولها أشباه جذور وسيقان.\n' +
             '• **السرخسيات (كالبوليبوديوم):** نباتات وعائية تمتلك خشب ولحاء حقيقيين وتتكاثر بالأبواغ.\n' +
             '• **تعاقب الأجيال:** تعاقب جيل جنسي مشيجي (1n) وجيل لاجنسي بوغي (2n) في دورة حياة النبات.\n' +
             '• **ذوات الفلقة الواحدة:** فلقة واحدة، تعرق متوازي، جذور ليفية (كالقمح والذرة).\n' +
             '• **ذوات الفلقتين:** فلقتان، تعرق شبكي، جذور وتدية (كالباقلاء والفاصولياء).';
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 11, lessonId, query, content: contentStr }) : [];
    const fallbackId = (qClean.includes('فلقه') || qClean.includes('فلقتين'))
      ? 'diag_bio_flower_seed_anatomy'
      : ((qClean.includes('تعاقب') || qClean.includes('حزازيات') || qClean.includes('سرخسيات')) ? 'diag_bio_moss_alternation_generations' : 'diag_bio_plant_kingdom_classification');
    return {
      content: contentStr,
      sources: [{ page: 44, heading: 'مملكة النباتات' }],
      diagrams: resolved.length ? resolved : [findBioDiag(fallbackId)].filter(Boolean)
    };
  }

  if (qClean.includes('حيوان') || qClean.includes('لافقريات') || qClean.includes('فقريات') || qClean.includes('اسماك') || qClean.includes('برمائيات') || qClean.includes('زواحف') || qClean.includes('طيور') || qClean.includes('ثدييات') || qClean.includes('مفصليات')) {
    const contentStr = '📌 **مملكة الحيوانات: اللافقريات والفقريات (ص 56-66):**\n\n' +
             '• **اللافقريات (8 شعب):** مساميات (إسفنج)، لاسعات (هيدرا)، ديدان مسطحة (بلاناريا)، ديدان خيطية (إسكارس)، ديدان حلقية (دودة الأرض)، رخويات (حلزون)، مفصليات الأرجل (حشرات وعناكب)، وشوكيات الجلد (نجم البحر).\n' +
             '• **الفقريات (الحبليات - 5 أصناف):**\n' +
             '1. الأسماك: خياشيم وزعانف وتعيش بالماء.\n' +
             '2. البرمائيات: تتنفس بالخياشيم صغاراً وبالرئات والجلد كباراً (كالضفدع).\n' +
             '3. الزواحف: جلد حرشفي جاف يمنع فقدان الماء (كالسحلية والتمساح).\n' +
             '4. الطيور: ريش وأجنحة وعظام مجوفة وأكياس هوائية للطيران.\n' +
             '5. الثدييات: يغطيها الشعر وترضع صغارها الحليب وثابتة درجة الحرارة.';
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 11, lessonId, query, content: contentStr }) : [];
    const fallbackId = qClean.includes('لافقريات') || qClean.includes('اسفنج') || qClean.includes('مفصليات')
      ? 'diag_bio_invertebrates_diversity'
      : 'diag_bio_vertebrates_classes';
    return {
      content: contentStr,
      sources: [{ page: 58, heading: 'مملكة الحيوانات' }],
      diagrams: resolved.length ? resolved : [findBioDiag(fallbackId)].filter(Boolean)
    };
  }

  if (qClean.includes('بيئه') || qClean.includes('نظام بيئي') || qClean.includes('سلسله غذائي') || qClean.includes('هرم طاقه') || qClean.includes('نيتروجين') || qClean.includes('كربون') || qClean.includes('احتباس حراري') || qClean.includes('امطار حامضي') || qClean.includes('تلوث') || qClean.includes('استدام') || qClean.includes('محميات') || qClean.includes('اوزون')) {
    const contentStr = '📌 **البيئة والتوازن البيئي ودورات العناصر (ص 72-90):**\n\n' +
             '• **النظام البيئي:** مجتمع حيوي (منتجات، مستهلكات، محللات) يتفاعل مع عوامل غير حية (ماء، هواء، تربة، ضوء).\n' +
             '• **هرم الطاقة والسلسلة الغذائية:** مسار انتقال الطاقة من المنتجات للمستهلكات مع فقدان 90% من الطاقة كحرارة وتنفس عند كل مستوى غذائي.\n' +
             '• **دورات العناصر:**\n' +
             '• دورة النيتروجين: تثبيت بكتيري (الريزوبيوم) ➔ امتصاص نباتي ➔ تحلل ➔ نزع النيتروجين.\n' +
             '• دورة الكربون والأكسجين: تكامل وتوازن بين البناء الضوئي (ينتج O₂) والتنفس الخلوي (ينتج CO₂).\n' +
             '• **المشكلات البيئية والاستدامة:** الاحتباس الحراري، الأمطار الحامضية، نضوب الأوزون، والقواعد الثلاث لاستدامة الموارد (3Rs) والمحميات الطبيعية.';
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 11, lessonId, query, content: contentStr }) : [];
    const fallbackId = qClean.includes('نيتروجين') ? 'diag_bio_nitrogen_cycle'
      : (qClean.includes('كربون') || qClean.includes('اكسجين') ? 'diag_bio_carbon_oxygen_cycle'
      : (qClean.includes('تلوث') || qClean.includes('احتباس') || qClean.includes('امطار') || qClean.includes('اوزون') ? 'diag_bio_environmental_pollution_greenhouse'
      : (qClean.includes('استدام') || qClean.includes('محميات') || qClean.includes('تدوير') ? 'diag_bio_ecosystem_conservation_biodiversity' : 'diag_bio_ecosystem_energy_pyramid')));
    return {
      content: contentStr,
      sources: [{ page: 74, heading: 'البيئة ومواردها والتوازن' }],
      diagrams: resolved.length ? resolved : [findBioDiag(fallbackId)].filter(Boolean)
    };
  }

  // مطابقة عامة مع مفاهيم وقواعد علم الأحياء ورسومها المتجهية
  const matched = TutorDirect.matchRule(bioRules, query);

  if (matched) {
    const contentStr = '📌 **' + matched.title + ' (علم الأحياء - الثاني متوسط):**\n\n' +
             '• **الملخص:** ' + matched.summary + '\n\n' +
             '• **التفاصيل العلمية:**\n' + matched.details;
    const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 11, lessonId, query, content: contentStr }) : [];
    return {
      content: contentStr,
      sources: matched.page ? [{ page: matched.page, heading: matched.category || 'علم الأحياء' }] : [],
      diagrams: resolved
    };
  }

  const directResolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 11, lessonId, query, content: '' }) : [];
  if (directResolved.length > 0) {
    const d = directResolved[0];
    return {
      content: `🧬 **اللوحة التوضيحية الحيوية: ${d.title}**\n\n• **التفسير العلمي:** ${d.summary || ''}` + (d.formula ? `\n• **القاعدة:** ${d.formula}` : ''),
      sources: [{ page: 12, heading: d.category || 'علم الأحياء' }],
      diagrams: directResolved
    };
  }

  return {
    content: 'أهلاً بك! أنا **معلم علم الأحياء الذكي للصف الثاني المتوسط** 🧬.\n\n' +
             'تم فحص استفسارك في كتاب علم الأحياء بكافة وحداته وفصوله السبعة.\n' +
             'يمكنك سؤالي عن: علم التصنيف والممالك الخمس، التسمية الثنائية (مثل: Canis familiaris)، الطليعيات (الأميبا، البراميسيوم، اليوغلينا)، الفطريات والأشنات، مملكة النباتات (الحزازيات، السرخسيات، البذرية)، مملكة الحيوانات (اللافقريات والفقريات)، هرم الطاقة، دورات العناصر في الطبيعة، والمشكلات البيئية واستدامة الموارد مع الرسوم التوضيحية المتجهية.\n\n' +
             '💡 **اكتب استفسارك وسأزودك بالإجابة الموثقة والرسوم المتجهية والصفحة فوراً.**',
    sources: [{ page: 4, heading: 'كتاب علم الأحياء' }]
  };
}

// أفضل قاعدة لسؤال مفهومي في مناهج الخامس: بالكلمات الدالة في العنوان ثم الملخص، لا بأي كلمة
const G5_STOP_WORDS = new Set(('ما ماذا هو هي كم في من علي الي عن مع او ثم هل كيف لماذا متي اين بين الفرق فرق عدد اعداد احسب جد اوجد اشرح اذكر عرف وضح ' +
  'هذا هذه التي الذي كل اذا كان يكون عند بعد قبل لي ان به بها له لها ناتج قيمه مثال امثله درس فصل صفحه معني ' +
  'what is are the an how do does of in on to with when use we explain difference between and or').split(' '));
function g5Stems(text) {
  return new Set((normalizeArabicSearchText(text).match(/[ء-ي]+|[a-z]+/g) || []).map(word => {
    let w = word.replace(/^(?:وال|بال|كال|فال|ال|لل)(?=.{2})/, '').replace(/^[ول](?=ا.{2})/, '');
    if (G5_STOP_WORDS.has(w)) return '';
    if (/^(?:تقريب|اقرب|نقرب|قرب)$/.test(w)) return 'قرب';
    w = w.replace(/^(.)وا(..)$/, '$1ا$2').replace(/(?:ات|ون|ين|ان|ها|ه)$/, m => (w.length - m.length >= 3 ? '' : m));
    return G5_STOP_WORDS.has(w) ? '' : w;
  }).filter(w => w.length >= 2));
}
function pickG5Rule(rules, query) {
  const words = [...g5Stems(query)];
  if (!words.length) return null;
  // مسألة بأرقام ليست سؤالاً عن مفهوم ما لم تسمِّ عنوانه بكلمتين
  const isProblem = (toEnglishDigits(query).match(/\d+/g) || []).length >= 2;
  let best = null, top = [0, 0, 0];
  for (const rule of rules) {
    const title = g5Stems(rule.title), summary = g5Stems((rule.formula || '') + ' ' + (rule.summary || ''));
    const inTitle = words.filter(w => title.has(w)).length;
    if (isProblem && inTitle < 2) continue;
    const score = [words.filter(w => title.has(w) || summary.has(w)).length, inTitle, inTitle / (title.size || 1)];
    const better = score.findIndex((v, i) => v !== top[i]);
    if (score[0] && better >= 0 && score[better] > top[better]) { best = rule; top = score; }
  }
  return best;
}

// محرك الإجابة المحلي الذكي الموثق الشامل
function generateLocalAnswer(query, lessonId, options = {}) {
  const rawRes = TutorDirect.resolve(query, lessonId) || _generateLocalAnswerRaw(query, lessonId);
  if (!rawRes?.content || /^أهلاً بك!/.test(rawRes.content)) {
    return TutorDirect.clarify('لم أجد في هذه المادة ما يكفي لإجابة موثوقة. اكتب المصطلح كما ورد في الكتاب أو حدّد الفقرة التي تريد شرحها.');
  }
  const level = (options && options.level) ? options.level : getSavedTutorExplanationLevel();
  const allowExternal = Boolean(options && options.allowExternal);
  return adaptAnswerByLevel(rawRes, level, { query, lessonId, allowExternal });
}

// «اشرح/وضّح» طلبُ درسٍ فقط إذا كان المشروح هو الدرس نفسه، لا كلمة أو قاعدة «في هذا الدرس»
function isTutorLessonRequest(qNorm) {
  // «أهم» كلمة مستقلة لا جزء من «أهمية»، و«لي/لنا» تتصل بالفعل أو تنفصل عنه
  return /(لخص|خلاصه|ملخص|يعلمنا)/.test(qNorm)
    || /(?<![\u0621-\u064A])(?:و?(?:ال|ب)?)اهم(?![\u0621-\u064A])/.test(qNorm)
    || /(?:اشرح|وضح|شرح)(?:وا|ي)?(?:\s*(?:لي|لنا))?(?:\s+(?:لي|لنا|بالتفصيل|باختصار))*(?:\s+هذا)?\s+(?:ال)?درس(?![\u0621-\u064A])/.test(qNorm);
}

function _generateLocalAnswerRaw(query, lessonId) {
  const q = query.toLowerCase().trim();
  const currIdNum = Number(appData.currentCurriculumId || 0);
  const curr = (appData.curriculums || []).find(c => Number(c.id) === currIdNum) || {};
  const isG5Science = currIdNum === 501 || curr.id === 501;
  const isG5Math = currIdNum === 502 || curr.id === 502;
  const isG5English = currIdNum === 503 || curr.id === 503;
  const isG5ArabicGrammar = currIdNum === 504 || curr.id === 504;
  const isG5ArabicReading = currIdNum === 505 || curr.id === 505;
  const isBiology = currIdNum === 11 || curr.id === 11 || (curr.subject && curr.subject.includes('أحياء'));
  const isChemistry = currIdNum === 10 || curr.id === 10 || (curr.subject && curr.subject.includes('كيمياء'));
  const isG5Social = currIdNum === 507 || curr.id === 507;
  const isSocial = !isG5Social && (currIdNum === 9 || curr.id === 9 || (curr.subject && curr.subject.includes('اجتماع')));
  const isMath = currIdNum === 8 || curr.id === 8 || (curr.subject && curr.subject.includes('رياضيات'));
  const isPhysics = currIdNum === 7 || curr.id === 7 || (curr.subject && curr.subject.includes('فيزياء'));
  const isG5Islamic = currIdNum === 506 || curr.id === 506;
  const isIslamic = !isG5Islamic && (currIdNum === 6 || curr.id === 6 || (curr.subject && curr.subject.includes('إسلام')));
  const isArabic = !isG5ArabicGrammar && !isG5ArabicReading && (currIdNum === 4 || currIdNum === 5 || curr.id === 4 || curr.id === 5 || (curr.subject && curr.subject.includes('عرب')));

  // توجيه السؤال مباشرة إلى محرك المادة المعتمد حصراً منعاً لأي تداخل بين المناهج
  if (isG5Science) {
    const qClean = normalizeArabicSearchText(query);
    const rules = Array.isArray(window.G5_SCIENCE_RULES) ? window.G5_SCIENCE_RULES : [];
    const diags = Array.isArray(window.G5_SCIENCE_DIAGRAMS) ? window.G5_SCIENCE_DIAGRAMS : [];
    const chapters = Array.isArray(window.G5_SCIENCE_CURRICULUM) ? window.G5_SCIENCE_CURRICULUM : [];
    const qTokens = qClean.split(/\s+/).filter((t) => t.length >= 2);
    const matchedRule = pickG5Rule(rules, query);
    if (matchedRule) {
      const diag = diags.find((d) => normalizeArabicSearchText(d.category) === normalizeArabicSearchText(matchedRule.category)) || null;
      return {
        content: `📌 **${matchedRule.title} (علوم الخامس الابتدائي):**\n\n• ${matchedRule.summary}\n${matchedRule.details}`,
        sources: [{ page: matchedRule.category.includes('الأرض والكون') ? 185 : matchedRule.category.includes('الأرض ومواردها') ? 162 : matchedRule.category.includes('الكهربائية') ? 144 : matchedRule.category.includes('القوة') ? 122 : matchedRule.category.includes('المركبات') ? 104 : matchedRule.category.includes('العناصر') ? 88 : matchedRule.category.includes('جسم الإنسان') ? 56 : matchedRule.category.includes('الحيوانات') ? 34 : matchedRule.category.includes('المهارات') ? 8 : 18, heading: matchedRule.category }],
        diagrams: diag ? [diag] : []
      };
    }
    for (const ch of chapters) {
      for (const les of (ch.lessons || [])) {
        for (const ck of (les.chunks || [])) {
          const hay = normalizeArabicSearchText(`${ck.heading || ''} ${ck.text || ''}`);
          if (qTokens.length > 0 && qTokens.every((tok) => hay.includes(tok))) {
            const diag = ck.diagram_id ? diags.find((d) => d.id === ck.diagram_id) : null;
            return {
              content: `📌 **${ck.heading || les.title} (علوم الخامس الابتدائي):**\n\n${ck.text || ''}`,
              sources: [{ page: ck.page || 20, heading: les.title }],
              diagrams: diag ? [diag] : []
            };
          }
        }
      }
    }
    return TutorDirect.clarify('لم أجد في منهج علوم الخامس الابتدائي إجابة مطابقة مباشرة. جرّب سؤالاً عن الزهرة، التلقيح، الأبواغ، الفقريات، جهاز الدوران، الجهاز التنفسي، الهضم، العناصر، المخاليط، الاحتكاك، الدارة الكهربائية، البحار والمحيطات، أو العمليات الجيولوجية.');
  }
  if (isG5Math) {
    const qClean = normalizeArabicSearchText(query);
    const rules = Array.isArray(window.G5_MATH_RULES) ? window.G5_MATH_RULES : [];
    const diags = Array.isArray(window.G5_MATH_DIAGRAMS) ? window.G5_MATH_DIAGRAMS : [];
    const chapters = Array.isArray(window.G5_MATH_CURRICULUM) ? window.G5_MATH_CURRICULUM : [];
    const qTokens = qClean.split(/\s+/).filter((t) => t.length >= 2);
    const matchedRule = pickG5Rule(rules, query);
    if (matchedRule) {
      const diag = diags.find((d) => normalizeArabicSearchText(d.category).includes(normalizeArabicSearchText(matchedRule.category))) || null;
      return {
        content: `📌 **${matchedRule.title} (رياضيات الخامس الابتدائي):**\n\n• ${matchedRule.summary}\n${matchedRule.details}`,
        sources: [{ page: 8, heading: matchedRule.category }],
        diagrams: diag ? [diag] : []
      };
    }
    for (const ch of chapters) {
      for (const les of (ch.lessons || [])) {
        for (const ck of (les.chunks || [])) {
          const hay = normalizeArabicSearchText(`${ck.heading || ''} ${ck.text || ''}`);
          if (qTokens.length > 0 && qTokens.every((tok) => hay.includes(tok))) {
            const diag = ck.diagram_id ? diags.find((d) => d.id === ck.diagram_id) : null;
            return {
              content: `📌 **${ck.heading || les.title} (رياضيات الخامس الابتدائي):**\n\n${ck.text || ''}`,
              sources: [{ page: ck.page || 8, heading: les.title }],
              diagrams: diag ? [diag] : []
            };
          }
        }
      }
    }
    return TutorDirect.clarify('لم أجد في منهج رياضيات الخامس الابتدائي إجابة مطابقة مباشرة. جرّب سؤالاً عن التقريب، القسمة، الكسور العشرية، توحيد المقامات، الجذر التربيعي، التوازي والتعامد، مساحة المثلث، أو الوسط الحسابي.');
  }
  if (isG5English) {
    const qClean = normalizeArabicSearchText(query);
    const rules = Array.isArray(window.G5_ENGLISH_RULES) ? window.G5_ENGLISH_RULES : [];
    const diags = Array.isArray(window.G5_ENGLISH_DIAGRAMS) ? window.G5_ENGLISH_DIAGRAMS : [];
    const chapters = Array.isArray(window.G5_ENGLISH_CURRICULUM) ? window.G5_ENGLISH_CURRICULUM : [];
    const qTokens = qClean.split(/\s+/).filter((t) => t.length >= 2);
    const matchedRule = pickG5Rule(rules, query);
    if (matchedRule) {
      const diag = diags.find((d) => normalizeArabicSearchText(d.category).includes(normalizeArabicSearchText(matchedRule.category))) || null;
      return {
        content: `📌 **${matchedRule.title} (إنجليزية الخامس الابتدائي):**\n\n• ${matchedRule.formula ? `${matchedRule.formula}\n• ` : ''}${matchedRule.summary}\n${matchedRule.details}`,
        sources: [{ page: 6, heading: matchedRule.category }],
        diagrams: diag ? [diag] : []
      };
    }
    for (const ch of chapters) {
      for (const les of (ch.lessons || [])) {
        for (const ck of (les.chunks || [])) {
          const hay = normalizeArabicSearchText(`${ck.heading || ''} ${ck.text || ''}`);
          if (qTokens.length > 0 && qTokens.every((tok) => hay.includes(tok))) {
            const diag = ck.diagram_id ? diags.find((d) => d.id === ck.diagram_id) : null;
            return {
              content: `📌 **${ck.heading || les.title} (إنجليزية الخامس الابتدائي):**\n\n${ck.text || ''}`,
              sources: [{ page: ck.page || 6, heading: les.title }],
              diagrams: diag ? [diag] : []
            };
          }
        }
      }
    }
    return TutorDirect.clarify('لم أجد في منهج إنجليزية الخامس الابتدائي إجابة مطابقة مباشرة. جرّب سؤالاً عن countries, nationalities, telling time, play/go/do, some/any, was/were, past simple, possessive pronouns, أو الفصول والطقس.');
  }
  if (isG5ArabicGrammar) {
    const qClean = normalizeArabicSearchText(query);
    const rules = Array.isArray(window.G5_ARABIC_GRAMMAR_RULES) ? window.G5_ARABIC_GRAMMAR_RULES : [];
    const diags = Array.isArray(window.G5_ARABIC_GRAMMAR_DIAGRAMS) ? window.G5_ARABIC_GRAMMAR_DIAGRAMS : [];
    const chapters = Array.isArray(window.G5_ARABIC_GRAMMAR_CURRICULUM) ? window.G5_ARABIC_GRAMMAR_CURRICULUM : [];
    const qTokens = qClean.split(/\s+/).filter((t) => t.length >= 2);
    const matchedRule = pickG5Rule(rules, query);
    if (matchedRule) {
      const diag = diags.find((d) => normalizeArabicSearchText(d.category).includes(normalizeArabicSearchText(matchedRule.category))) || null;
      const exTxt = (matchedRule.examples || []).map((e) => `• ${e.sentence} — ${e.parse}`).join('\n');
      return {
        content: `📌 **${matchedRule.title} (قواعد الخامس الابتدائي):**\n\n• ${matchedRule.formula ? `${matchedRule.formula}\n• ` : ''}${matchedRule.summary}\n${matchedRule.details}${exTxt ? `\n\n${exTxt}` : ''}`,
        sources: [{ page: 4, heading: matchedRule.category }],
        diagrams: diag ? [diag] : []
      };
    }
    for (const ch of chapters) {
      for (const les of (ch.lessons || [])) {
        for (const ck of (les.chunks || [])) {
          const hay = normalizeArabicSearchText(`${ck.heading || ''} ${ck.text || ''}`);
          if (qTokens.length > 0 && qTokens.every((tok) => hay.includes(tok))) {
            const diag = ck.diagram_id ? diags.find((d) => d.id === ck.diagram_id) : null;
            return {
              content: `📌 **${ck.heading || les.title} (قواعد الخامس الابتدائي):**\n\n${ck.text || ''}`,
              sources: [{ page: ck.page || 4, heading: les.title }],
              diagrams: diag ? [diag] : []
            };
          }
        }
      }
    }
    return TutorDirect.clarify('لم أجد في منهج قواعد اللغة العربية للصف الخامس الابتدائي إجابة مطابقة مباشرة. جرّب سؤالاً عن أقسام الفعل، الفاعل، المفعول به، المبتدأ والخبر، كان وأخواتها، إنّ وكأنّ، الجار والمجرور، المثنى، جمع المذكر السالم، جمع المؤنث السالم، أو العطف.');
  }
  if (isG5ArabicReading) {
    const rules = Array.isArray(window.G5_ARABIC_READING_RULES) ? window.G5_ARABIC_READING_RULES : [];
    const diags = Array.isArray(window.G5_ARABIC_READING_DIAGRAMS) ? window.G5_ARABIC_READING_DIAGRAMS : [];
    const chapters = Array.isArray(window.G5_ARABIC_READING_CURRICULUM) ? window.G5_ARABIC_READING_CURRICULUM : [];
    const askWords = new Set(['ما', 'ماذا', 'من', 'هو', 'هي', 'هل', 'كم', 'كيف', 'لماذا', 'متى', 'اين', 'معني', 'اشرح', 'وضح', 'لخص', 'خلاصه', 'ملخص', 'اهم', 'في', 'عن', 'على', 'الى'].map((w) => normalizeArabicSearchText(w)));
    const qTokens = normalizeArabicSearchText(String(query).replace(/[؟?!،,.:؛;()\[\]{}«»﴿﴾"'“”‘’]/g, ' ')).split(' ').filter((t) => t.length >= 2 && !askWords.has(t));
    const pageOfRule = (r) => Number((`${r.title} ${r.summary} ${r.details}`.match(/ص\s*(\d+)/) || [])[1]) || null;
    const lessons = chapters.flatMap((ch) => ch.lessons || []);
    const qNorm = normalizeArabicSearchText(query);
    const notFound = () => TutorDirect.clarify('لم أجد في منهج القراءة العربية للصف الخامس الابتدائي إجابة مطابقة مباشرة. اكتب اسم الدرس أو القصيدة أو كلمة من النص أو المهارة التي تسأل عنها.');
    const lessonByReference = () => {
      const ref = qNorm.replace(/[؟?!.،:]/g, ' ').match(/(?:^|\s)الدرس(?:\s+(?:رقم\s+)?(\S+)(?:\s+(\S+))?(?:\s+(\S+))?)?(?=\s|$)/);
      if (!ref) return null;
      const ordinals = ['الاول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع'];
      const word = ref[1] || '';
      const w2 = ref[2] || '';
      const w3 = ref[3] || '';
      const digit = /^[0-9٠-٩]+$/.test(word) ? Number(word.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))) : null;
      const ordinal = digit !== null ? ordinals[digit - 1] : ordinals.find((o) => o === word);
      const tens = '(?:ال)?(?:عشر|ثلاث|اربع|خمس|ست|سبع|ثمان|تسع)(?:ون|ين)';
      const compoundFirst = Boolean(ordinal) || /^(?:ال)?(?:حادي|واحد|احد|اثن(?:[اي]ن?|ت[اي]ن?)|ثلاث[ةه]?|اربع[ةه]?|خمس[ةه]?|ست[ةه]?|سبع[ةه]?|ثماني?[ةه]?|تسع[ةه]?)$/.test(word);
      if (compoundFirst && (new RegExp('^عشر[ةه]?$').test(w2) || new RegExp(`^و${tens}$`).test(w2) || (w2 === 'و' && new RegExp(`^${tens}$`).test(w3)))) return false;
      if (!ordinal && (digit !== null || new RegExp(`^(?:العاشر|الحادي|حادي|الواحد|واحد|(?:ال)?اثن(?:[اي]ن?|ت[اي]ن?)|الاخير|السابق|التالي|القادم|${tens})$`).test(word))) return false;
      const isCurrent = (l) => Number(l.id) === Number(lessonId);
      if (!ordinal) return lessons.find(isCurrent) || null;
      const unit = chapters.find((ch) => (ch.lessons || []).some(isCurrent));
      const idx = ordinals.indexOf(ordinal);
      return (unit && unit.lessons && unit.lessons[idx]) ? unit.lessons[idx] : false;
    };
    const isLessonReq = isTutorLessonRequest(qNorm);
    const titleMatchedLesson = lessons.find((l) => qNorm.includes(normalizeArabicSearchText(l.title)));
    const refLesson = titleMatchedLesson ? null : lessonByReference();
    if (refLesson === false) return notFound();
    const askedLesson = titleMatchedLesson || (isLessonReq ? refLesson : null);
    const wantsSummary = Boolean(askedLesson && isLessonReq);
    if (askedLesson && wantsSummary) {
      const ck0 = (askedLesson.chunks || [])[0] || {};
      const diag = (askedLesson.chunks || []).map((ck) => ck.diagram_id && diags.find((d) => d.id === ck.diagram_id)).find(Boolean) || null;
      const enrich = (askedLesson.chunks || []).find((ck) => String(ck.heading || '').includes('إثراء')) || ck0;
      return {
        content: `📌 **${askedLesson.title} (قراءة الخامس الابتدائي):**\n\n• **الخلاصة:** ${askedLesson.summary}\n\n${String(enrich.text || ck0.text || '').slice(0, 750)}`,
        sources: [{ page: ck0.page || 5, heading: askedLesson.title }],
        diagrams: diag ? [diag] : []
      };
    }
    const matchedRule = askedLesson ? null : pickG5Rule(rules, query);
    if (matchedRule) {
      const rulePage = pageOfRule(matchedRule);
      const ruleLesson = rulePage ? lessons.find((l) => (l.chunks || []).some((ck) => (ck.pages || [ck.page]).includes(rulePage))) : null;
      const ruleChunk = ruleLesson ? (ruleLesson.chunks || []).find((ck) => ck.diagram_id) : null;
      const diag = pickG5Rule(diags.filter((d) => d.category === matchedRule.category), query)
        || (ruleChunk ? diags.find((d) => d.id === ruleChunk.diagram_id) || null : null)
        || (ruleLesson ? diags.find((d) => Number(d.lessonId) === Number(ruleLesson.id)) || null : null);
      const exTxt = (matchedRule.examples || []).map((e) => `• ${e.sentence} — ${e.parse}`).join('\n');
      return {
        content: `📌 **${matchedRule.title} (قراءة الخامس الابتدائي):**\n\n• ${matchedRule.formula ? `${matchedRule.formula}\n• ` : ''}${matchedRule.summary}\n${matchedRule.details}${exTxt ? `\n\n${exTxt}` : ''}`,
        sources: [{ page: rulePage || 5, heading: matchedRule.category }],
        diagrams: diag ? [diag] : []
      };
    }
    const found = lessons.flatMap((les) => (les.chunks || []).map((ck) => ({ les, ck })));
    const hasAll = (text) => qTokens.length > 0 && qTokens.every((tok) => normalizeArabicSearchText(text).includes(tok));
    const hit = (askedLesson && found.find(({ les }) => les === askedLesson))
      || found.find(({ ck }) => hasAll(ck.heading || ''))
      || found.find(({ les }) => hasAll(les.title || ''))
      || found.find(({ ck }) => hasAll(`${ck.heading || ''} ${ck.text || ''}`));
    if (hit) {
      const { les, ck } = hit;
      const diag = ck.diagram_id ? diags.find((d) => d.id === ck.diagram_id) : (diags.find((d) => Number(d.lessonId) === Number(les.id)) || null);
      return {
        content: `📌 **${ck.heading || les.title} (قراءة الخامس الابتدائي):**\n\n${String(ck.text || '').slice(0, 1100)}`,
        sources: [{ page: ck.page || 5, heading: les.title }],
        diagrams: diag ? [diag] : []
      };
    }
    return notFound();
  }
  if (isG5Islamic) {
    const rules = Array.isArray(window.G5_ISLAMIC_RULES) ? window.G5_ISLAMIC_RULES : [];
    const diags = Array.isArray(window.G5_ISLAMIC_DIAGRAMS) ? window.G5_ISLAMIC_DIAGRAMS : [];
    const chapters = Array.isArray(window.G5_ISLAMIC_CURRICULUM) ? window.G5_ISLAMIC_CURRICULUM : [];
    // الترقيم وكلمات السؤال لا تدخل في البحث داخل نصوص المقاطع
    const askWords = new Set(['ما', 'ماذا', 'من', 'هو', 'هي', 'هل', 'كم', 'كيف', 'لماذا', 'متى', 'اين', 'معني'].map((w) => normalizeArabicSearchText(w)));
    const qTokens = normalizeArabicSearchText(String(query).replace(/[؟?!،,.:؛;()\[\]{}«»﴿﴾"'“”‘’]/g, ' ')).split(' ').filter((t) => t.length >= 2 && !askWords.has(t));
    // رقم الصفحة مذكور في نص المفهوم «(ص N)»، ومنه درسه ولوحته
    const pageOfRule = (r) => Number((`${r.title} ${r.summary} ${r.details}`.match(/ص\s*(\d+)/) || [])[1]) || null;
    // سؤال يسمّي درساً بعنوانه، أو يطلب خلاصة «هذا الدرس»: الجواب من الدرس نفسه
    const lessons = chapters.flatMap((ch) => ch.lessons || []);
    const qNorm = normalizeArabicSearchText(query);
    const notFound = () => TutorDirect.clarify('لم أجد في منهج القرآن الكريم والتربية الإسلامية للصف الخامس الابتدائي إجابة مطابقة مباشرة. اكتب اسم الدرس أو السورة أو كلمة من الحديث أو الحكم الذي تسأل عنه.');
    // «هذا الدرس» هو المفتوح، و«الدرس الثاني» هو الثاني في وحدة المفتوح، وfalse لدرس مسمّى غير موجود
    const lessonByReference = () => {
      const ref = qNorm.replace(/[؟?!.،:]/g, ' ').match(/(?:^|\s)الدرس(?:\s+(?:رقم\s+)?(\S+)(?:\s+(\S+))?(?:\s+(\S+))?)?(?=\s|$)/);
      if (!ref) return null;
      const ordinals = ['الاول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'];
      const word = ref[1] || '';
      const w2 = ref[2] || '';
      const w3 = ref[3] || '';
      const digit = /^[0-9٠-٩]+$/.test(word) ? Number(word.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))) : null;
      const ordinal = digit !== null ? ordinals[digit - 1] : ordinals.find((o) => o === word);
      // رقم أو ترتيب لا درس له في الوحدة (ومنه «الثاني عشر» و«الواحد والعشرين»): لا يُجاب بدرس آخر بدلاً منه
      const tens = '(?:ال)?(?:عشر|ثلاث|اربع|خمس|ست|سبع|ثمان|تسع)(?:ون|ين)';
      const compoundFirst = Boolean(ordinal) || /^(?:ال)?(?:حادي|واحد|احد|اثن(?:[اي]ن?|ت[اي]ن?)|ثلاث[ةه]?|اربع[ةه]?|خمس[ةه]?|ست[ةه]?|سبع[ةه]?|ثماني?[ةه]?|تسع[ةه]?)$/.test(word);
      if (compoundFirst && (new RegExp('^عشر[ةه]?$').test(w2) || new RegExp(`^و${tens}$`).test(w2) || (w2 === 'و' && new RegExp(`^${tens}$`).test(w3)))) return false;
      if (!ordinal && (digit !== null || new RegExp(`^(?:السادس|السابع|الثامن|التاسع|العاشر|الحادي|حادي|الواحد|واحد|(?:ال)?اثن(?:[اي]ن?|ت[اي]ن?)|الاخير|السابق|التالي|القادم|${tens})$`).test(word))) return false;
      const isCurrent = (l) => Number(l.id) === Number(lessonId);
      if (!ordinal) return lessons.find(isCurrent) || null;
      const unit = chapters.find((ch) => (ch.lessons || []).some(isCurrent));
      return (unit ? unit.lessons : []).find((l) => normalizeArabicSearchText(l.title).startsWith(`الدرس ${ordinal}`)) || false;
    };
    const isLessonReq = isTutorLessonRequest(qNorm);
    const titleMatchedLesson = lessons.find((l) => qNorm.includes(normalizeArabicSearchText(l.title)));
    const refLesson = titleMatchedLesson ? null : lessonByReference();
    if (refLesson === false) return notFound();
    const askedLesson = titleMatchedLesson || (isLessonReq ? refLesson : null);
    // لا يُكمَل إلى البحث العام: كلمة مثل «الأربعين» تلتقط هناك مفهوماً من درس آخر
    if (askedLesson === false) return notFound();
    const lessonPages = askedLesson ? new Set((askedLesson.chunks || []).flatMap((ck) => ck.pages || [ck.page])) : null;
    const lessonRule = lessonPages ? rules.find((r) => lessonPages.has(pageOfRule(r))) || null : null;
    const matchedRule = askedLesson ? lessonRule : pickG5Rule(rules, query);
    if (matchedRule) {
      const rulePage = pageOfRule(matchedRule);
      const ruleChunk = rulePage ? chapters.flatMap((ch) => ch.lessons || []).flatMap((l) => l.chunks || []).find((ck) => ck.diagram_id && (ck.pages || [ck.page]).includes(rulePage)) : null;
      // لوحة الفئة الأقرب إلى نص السؤال أولاً، ثم لوحة صفحة المفهوم
      const diag = pickG5Rule(diags.filter((d) => (askedLesson ? (askedLesson.chunks || []).some((ck) => ck.diagram_id === d.id) : d.category === matchedRule.category)), askedLesson ? matchedRule.title : query)
        || (ruleChunk ? diags.find((d) => d.id === ruleChunk.diagram_id) || null : null);
      const exTxt = (matchedRule.examples || []).map((e) => `• ${e.sentence} — ${e.parse}`).join('\n');
      return {
        content: `📌 **${matchedRule.title} (إسلامية الخامس الابتدائي):**\n\n• ${matchedRule.formula ? `${matchedRule.formula}\n• ` : ''}${matchedRule.summary}\n${matchedRule.details}${exTxt ? `\n\n${exTxt}` : ''}`,
        sources: [{ page: rulePage || 4, heading: matchedRule.category }],
        diagrams: diag ? [diag] : []
      };
    }
    // العنوان الحاوي للكلمات كلها يُقدَّم على النص الحاوي لها
    const found = chapters.flatMap((ch) => ch.lessons || []).flatMap((les) => (les.chunks || []).map((ck) => ({ les, ck })));
    const hasAll = (text) => qTokens.length > 0 && qTokens.every((tok) => normalizeArabicSearchText(text).includes(tok));
    const hit = (askedLesson && found.find(({ les }) => les === askedLesson)) || found.find(({ ck }) => hasAll(ck.heading || '')) || found.find(({ ck }) => hasAll(`${ck.heading || ''} ${ck.text || ''}`));
    if (hit) {
      const { les, ck } = hit;
      const diag = ck.diagram_id ? diags.find((d) => d.id === ck.diagram_id) : null;
      return {
        content: `📌 **${ck.heading || les.title} (إسلامية الخامس الابتدائي):**\n\n${ck.text || ''}`,
        sources: [{ page: ck.page || 4, heading: les.title }],
        diagrams: diag ? [diag] : []
      };
    }
    return notFound();
  }
  if (isG5Social) {
    const rules = Array.isArray(window.G5_SOCIAL_RULES) ? window.G5_SOCIAL_RULES : [];
    const diags = Array.isArray(window.G5_SOCIAL_DIAGRAMS) ? window.G5_SOCIAL_DIAGRAMS : [];
    const chapters = Array.isArray(window.G5_SOCIAL_CURRICULUM) ? window.G5_SOCIAL_CURRICULUM : [];
    const askWords = new Set(['ما', 'ماذا', 'من', 'هو', 'هي', 'هل', 'كم', 'كيف', 'لماذا', 'متى', 'اين', 'معني', 'تعريف', 'اشرح', 'وضح', 'لخص', 'خلاصه', 'ملخص', 'اهم', 'اذكر', 'عدد', 'في', 'عن', 'على', 'الى', 'من', 'ان'].map((w) => normalizeArabicSearchText(w)));
    const qTokens = normalizeArabicSearchText(String(query).replace(/[؟?!،,.:؛;()\[\]{}«»﴿﴾"'“”‘’]/g, ' ')).split(' ').filter((t) => t.length >= 2 && !askWords.has(t));
    const pageOfRule = (r) => Number((`${r.title || ''} ${r.summary || ''} ${r.details || ''}`.match(/ص\s*(\d+)/) || [])[1]) || null;
    const lessons = chapters.flatMap((ch) => ch.lessons || []);
    const qNorm = normalizeArabicSearchText(query);
    const notFound = () => TutorDirect.clarify('لم أجد في منهج الاجتماعيات للصف الخامس الابتدائي إجابة مطابقة مباشرة. اكتب اسم الدرس أو المحافظة أو النهر أو المدينة التاريخية أو المفهوم الذي تسأل عنه.');
    const lessonByReference = () => {
      const ref = qNorm.replace(/[؟?!.،:]/g, ' ').match(/(?:^|\s)الدرس(?:\s+(?:رقم\s+)?(\S+)(?:\s+(\S+))?(?:\s+(\S+))?)?(?=\s|$)/);
      if (!ref) return null;
      const ordinals = ['الاول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع'];
      const word = ref[1] || '';
      const w2 = ref[2] || '';
      const w3 = ref[3] || '';
      const digit = /^[0-9٠-٩]+$/.test(word) ? Number(word.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))) : null;
      const ordinal = digit !== null ? ordinals[digit - 1] : ordinals.find((o) => o === word);
      const tens = '(?:ال)?(?:عشر|ثلاث|اربع|خمس|ست|سبع|ثمان|تسع)(?:ون|ين)';
      const compoundFirst = Boolean(ordinal) || /^(?:ال)?(?:حادي|واحد|احد|اثن(?:[اي]ن?|ت[اي]ن?)|ثلاث[ةه]?|اربع[ةه]?|خمس[ةه]?|ست[ةه]?|سبع[ةه]?|ثماني?[ةه]?|تسع[ةه]?)$/.test(word);
      if (compoundFirst && (new RegExp('^عشر[ةه]?$').test(w2) || new RegExp(`^و${tens}$`).test(w2) || (w2 === 'و' && new RegExp(`^${tens}$`).test(w3)))) return false;
      if (!ordinal && (digit !== null || new RegExp(`^(?:العاشر|الحادي|حادي|الواحد|واحد|(?:ال)?اثن(?:[اي]ن?|ت[اي]ن?)|الاخير|السابق|التالي|القادم|${tens})$`).test(word))) return false;
      const isCurrent = (l) => Number(l.id) === Number(lessonId);
      if (!ordinal) return lessons.find(isCurrent) || null;
      const unit = chapters.find((ch) => (ch.lessons || []).some(isCurrent));
      const idx = ordinals.indexOf(ordinal);
      return (unit && unit.lessons && unit.lessons[idx]) ? unit.lessons[idx] : false;
    };
    const isLessonReq = isTutorLessonRequest(qNorm);
    const titleMatchedLesson = lessons.find((l) => qNorm.includes(normalizeArabicSearchText(l.title)));
    const refLesson = titleMatchedLesson ? null : lessonByReference();
    if (refLesson === false) return notFound();
    const askedLesson = titleMatchedLesson || (isLessonReq ? refLesson : null);
    const wantsSummary = Boolean(askedLesson && isLessonReq);
    if (askedLesson && wantsSummary) {
      const ck0 = (askedLesson.chunks || [])[0] || {};
      const ownDiagIds = new Set((askedLesson.chunks || []).map((ck) => ck.diagram_id).filter(Boolean));
      const diag = (askedLesson.chunks || []).map((ck) => ck.diagram_id && diags.find((d) => d.id === ck.diagram_id)).find(Boolean)
        || diags.find((d) => ownDiagIds.has(d.id)) || null;
      return {
        content: `📌 **${askedLesson.title} (اجتماعيات الخامس الابتدائي):**\n\n• **الخلاصة:** ${askedLesson.summary || ''}\n\n${String(ck0.text || '').slice(0, 950)}`,
        sources: [{ page: ck0.page || 4, heading: askedLesson.title }],
        diagrams: diag ? [diag] : []
      };
    }
    const matchedRule = (() => {
      if (askedLesson) return null;
      // تطابق صريح مع عنوان القاعدة أو تطابق كلمتين غير عامتين على الأقل
      const genericSoc = new Set(['عراق', 'العراق', 'عراقي', 'وطن', 'الوطن', 'وطننا', 'ارض', 'قديم', 'قديمه', 'قديما', 'اربع', 'الاربع', 'جهات', 'الجهات']);
      const qStems = [...g5Stems(query)];
      const specStems = qStems.filter((w) => !genericSoc.has(w));
      const directTitleRule = rules.find((r) => r.title && qNorm.includes(normalizeArabicSearchText(r.title)));
      if (directTitleRule) return directTitleRule;
      const cand = rules.filter((r) => {
        const t = g5Stems(r.title);
        const hits = specStems.filter((w) => t.has(w)).length;
        return hits >= 2 || (specStems.length === 1 && hits === 1 && t.size <= 3);
      });
      return cand.length ? pickG5Rule(cand, query) : null;
    })();
    if (matchedRule) {
      const rulePage = matchedRule.page || pageOfRule(matchedRule);
      const ruleLesson = rulePage ? lessons.find((l) => (l.chunks || []).some((ck) => (ck.pages || [ck.page]).includes(rulePage))) : null;
      const ruleChunk = ruleLesson ? (ruleLesson.chunks || []).find((ck) => ck.diagram_id) : null;
      const diag = pickG5Rule(diags.filter((d) => d.category === matchedRule.category), query)
        || (ruleChunk ? diags.find((d) => d.id === ruleChunk.diagram_id) || null : null)
        || (ruleLesson ? diags.find((d) => Number(d.lessonId) === Number(ruleLesson.id)) || null : null);
      const exTxt = (matchedRule.examples || []).map((e) => `• ${e.sentence} — ${e.parse}`).join('\n');
      return {
        content: `📌 **${matchedRule.title} (اجتماعيات الخامس الابتدائي):**\n\n• ${matchedRule.formula ? `${matchedRule.formula}\n• ` : ''}${matchedRule.summary || ''}\n${matchedRule.details || ''}${exTxt ? `\n\n${exTxt}` : ''}`,
        sources: [{ page: rulePage || 4, heading: matchedRule.category || matchedRule.title }],
        diagrams: diag ? [diag] : []
      };
    }
    const found = lessons.flatMap((les) => (les.chunks || []).map((ck) => ({ les, ck })));
    const hasAll = (text) => qTokens.length > 0 && qTokens.every((tok) => normalizeArabicSearchText(text).includes(tok));
    const stopCore = new Set(['العراق', 'للعراق', 'عراق', 'وطننا', 'الجهات', 'الأربع', 'الأربعة', 'الثلاث', 'الثلاثة', 'جميع', 'بعض'].map((w) => normalizeArabicSearchText(w)));
    const coreTokens = qTokens.filter((t) => !stopCore.has(t));
    const toWordSet = (text) => {
      const ws = new Set();
      const parts = normalizeArabicSearchText(String(text || '').replace(/[^\u0600-\u06FF0-9a-zA-Z]+/g, ' ')).split(/\s+/).filter(Boolean);
      for (const w of parts) {
        ws.add(w);
        if (w.length >= 4) {
          const b = w.replace(/^(?:ال|وال|بال|كال|فال|لل)/, '');
          if (b.length >= 3) ws.add(b);
        }
      }
      return ws;
    };
    const tokenMatchedInWords = (tok, wordSet) => {
      if (wordSet.has(tok)) return true;
      const b1 = tok.replace(/^(?:ال|وال|بال|كال|فال|لل)/, '');
      if (b1.length >= 3 && wordSet.has(b1)) return true;
      const b2 = tok.replace(/^[وبفكل]/, '').replace(/^ال/, '');
      if (b2.length >= 3 && wordSet.has(b2)) return true;
      return false;
    };
    let bestChunkHit = null;
    if (!askedLesson && coreTokens.length >= 1) {
      let bestScore = 0;
      const needed = coreTokens.length <= 2 ? coreTokens.length : Math.max(2, Math.ceil(coreTokens.length * 0.6));
      for (const item of found) {
        const headWords = toWordSet(`${item.ck.heading || ''} ${item.les.title || ''}`);
        const allWords = toWordSet(`${item.ck.heading || ''} ${item.les.title || ''} ${item.ck.text || ''}`);
        const headHits = coreTokens.filter((t) => tokenMatchedInWords(t, headWords)).length;
        const uniqueHits = coreTokens.filter((t) => tokenMatchedInWords(t, allWords)).length;
        const sc = headHits * 3 + uniqueHits;
        if (uniqueHits >= needed && sc > bestScore) {
          bestScore = sc;
          bestChunkHit = item;
        }
      }
    }
    const hasAllWords = (text) => {
      if (!qTokens.length) return false;
      const ws = toWordSet(text);
      return qTokens.every((t) => tokenMatchedInWords(t, ws));
    };
    const hit = (askedLesson && found.find(({ les }) => les === askedLesson))
      || found.find(({ ck }) => hasAllWords(ck.heading || ''))
      || found.find(({ les }) => hasAllWords(les.title || ''))
      || found.find(({ ck }) => hasAllWords(`${ck.heading || ''} ${ck.text || ''}`))
      || bestChunkHit;
    if (hit) {
      const { les, ck } = hit;
      const diag = ck.diagram_id ? diags.find((d) => d.id === ck.diagram_id) : (diags.find((d) => Number(d.lessonId) === Number(les.id)) || null);
      return {
        content: `📌 **${ck.heading || les.title} (اجتماعيات الخامس الابتدائي):**\n\n${String(ck.text || '').slice(0, 1100)}`,
        sources: [{ page: ck.page || 4, heading: les.title }],
        diagrams: diag ? [diag] : []
      };
    }
    return notFound();
  }
  if (isBiology) {
    return generateBiologyLocalAnswer(query, lessonId, curr);
  }
  if (isChemistry) {
    return generateChemistryLocalAnswer(query, lessonId, curr);
  }
  if (isSocial) {
    return generateSocialLocalAnswer(query, lessonId, curr);
  }
  if (isMath) {
    return generateMathLocalAnswer(query, lessonId, curr);
  }
  if (isPhysics) {
    return generatePhysicsLocalAnswer(query, lessonId, curr);
  }
  if (isIslamic) {
    return generateIslamicLocalAnswer(query, lessonId, curr);
  }
  if (isArabic) {
    return generateArabicLocalAnswer(query, lessonId, curr);
  }

  // فيما يلي: المحرك الخاص بمنهج اللغة الإنجليزية حصراً

  // فحص أسئلة s التملك
  if (q.includes('تملك') || q.includes('possessive') || q.includes('boy\'s') || q.includes('boys\'')) {
    return {
      content: `📌 **قاعدة s التملك (Possessive 's'):**\n` +
               `1. **مع المفرد:** نضيف فاصلة عليا ثم s مثل:\n` +
               `• The boy's bag = حقيبة الولد (ولد واحد).\n` +
               `• The school's magazine = مجلة المدرسة (مدرسة واحدة).\n\n` +
               `2. **مع الجمع العادي (المنتهي بـ s):** نضع الفاصلة العليا بعد حرف الـ s فقط:\n` +
               `• The boys' bags = حقائب الأولاد (أكثر من ولد).\n` +
               `• The schools' magazines = مجلات المدارس.\n\n` +
               `3. **مع الجمع الشاذ (غير المنتهي بـ s):** نضيف 's طبيعياً:\n` +
               `• The children's room = غرفة الأطفال.`,
      sources: [{ page: 4, heading: 'Possessive s' }, { page: 110, heading: 'Grammar Reference' }],
      speakText: "Possessive apostrophe s: The boy's bag is for one boy. The boys' bags with apostrophe after s is for more than one boy. The children's room."
    };
  }

  // فحص أسئلة for و since
  if (q.includes('since') || q.includes('for') || q.includes('مضارع تام') || q.includes('منذ')) {
    return {
      content: `📌 **الفرق بين For و Since في المضارع التام (صفحة 7 و 110):**\n` +
               `1. **Since (منذ):** تُستخدم لتحديد **نقطة بداية الحدث** في الماضي:\n` +
               `• I have lived in Ashby since I was born (منذ أن ولدت).\n` +
               `• since 2018 / since yesterday / since 8 o'clock.\n\n` +
               `2. **For (لمدة):** تُستخدم لتحديد **طول الفترة الزمنية الإجمالية**:\n` +
               `• I have been in this school for three years (لمدة 3 سنوات).\n` +
               `• for 2 hours / for a long time.`,
      sources: [{ page: 7, heading: 'Talking about time' }, { page: 110, heading: 'Grammar Reference' }],
      speakText: "We use since with a point in the past, like since I was born. We use for with a period of time, like for three years."
    };
  }

  // فحص أسئلة أقسام المجلة
  if (q.includes('اقسام') || q.includes('مجلة') || q.includes('sections') || q.includes('magazine')) {
    return {
      content: `📌 **أقسام مجلة المدرسة (School Magazine Sections - صفحة 4):**\n` +
               `تتكون المجلة من 11 قسماً معتمداً:\n` +
               `1. **Puzzles:** ألغاز وأحاجي.\n` +
               `2. **Town events:** أحداث وفعاليات المدينة.\n` +
               `3. **Cartoons:** رسوم وقصص فكاهية مصورة.\n` +
               `4. **Problem page:** صفحة المشاكل والحلول (Aunt Sally).\n` +
               `5. **Stories:** القصص الواقعية والخيالية.\n` +
               `6. **School news:** أخبار وفعاليات المدرسة.\n` +
               `7. **Sports reports:** التقارير الرياضية والمباريات.\n` +
               `8. **Poetry:** القصائد والأشعار.\n` +
               `9. **Jokes:** النكات والمواقف الطريفة.\n` +
               `10. **Letters:** رسائل القراء والطلاب.\n` +
               `11. **Interviews:** مقابلات مع شخصيات مشهورة محلياً.`,
      sources: [{ page: 4, heading: 'A school magazine' }],
      speakText: "The sections of the school magazine are: Puzzles, Town events, Cartoons, Problem page, Stories, School news, Sports reports, Poetry, Jokes, Letters, and Interviews."
    };
  }

  // فحص معاني الكلمات article, editor, etc.
  if (q.includes('article') || q.includes('editor') || q.includes('printer') || q.includes('report')) {
    return {
      content: `📌 **قاموس مفردات النشر والصحافة (صفحة 5):**\n` +
               `• **article (n.):** مقال - a piece of writing in a newspaper or magazine.\n` +
               `• **cover (n.):** غلاف - the outside of a book or magazine.\n` +
               `• **edit (v.):** يحرر / يدقق - to check and correct a piece of writing.\n` +
               `• **editor (n.):** المحرر - somebody who edits.\n` +
               `• **print (v.):** يطبع - to put words or pictures on paper with a machine.\n` +
               `• **printer (n.):** 1. المطبعي (شخص) 2. آلة الطباعة (طابعة).\n` +
               `• **reporter (n.):** مراسل صحفي - somebody who describes events.`,
      sources: [{ page: 5, heading: 'Lesson 2: A new project' }],
      speakText: "Article: a piece of writing in a newspaper or magazine. Editor: somebody who edits. Printer: somebody who prints, or a machine that prints."
    };
  }

  // فحص نصائح Aunt Sally
  if (q.includes('sally') || q.includes('سالي') || q.includes('خجل') || q.includes('نصائح')) {
    return {
      content: `📌 **نصائح Aunt Sally للطالبة الخجولة Jill (صفحة 8):**\n` +
               `قدمت Aunt Sally أربع نصائح ذهبية للتغلب على الخجل وبناء الثقة:\n` +
               `1. قبل الذهاب للمدرسة، قولي لنفسك: (سأتحدث إلى شخص ما اليوم).\n` +
               `2. كوني ودودة: ألقي التحية 'Hello' على زميلاتك وابتسمي.\n` +
               `3. للتغلب على التلعثم: عدي حتى الرقم 5 وفكري بما تريدين قوله قبل الكلام.\n` +
               `4. تحدثي مع المعلمة واطلبي منها منحك مهلة قصيرة للإجابة بهدوء.`,
      sources: [{ page: 8, heading: 'Ask Aunt Sally' }],
      speakText: "Aunt Sally gave four tips: say to yourself I will speak to somebody today, be friendly and smile, count to five before speaking, and talk to your teacher."
    };
  }

  // فحص أفعال الرياضة
  if (q.includes('رياضة') || /\b(?:play|go|do)\b/.test(q) && /رياض|sport|football|swimming|\bplay\b.*\bgo\b|\bgo\b.*\bplay\b/i.test(q)) {
    return {
      content: `📌 **قواعد أفعال الرياضات: Play, Go, Do (صفحة 32 و 114):**\n` +
               `• **Play:** مع رياضات الكرة والتنافس الجماعي (play football, play tennis, play basketball).\n` +
               `• **Go:** مع الرياضات المنتهية بـ -ing (go swimming, go cycling, go running).\n` +
               `• **Do:** مع الرياضات الفردية والفنون القتالية (do karate, do judo, do yoga).`,
      sources: [{ page: 32, heading: 'Sports verbs' }, { page: 114, heading: 'Grammar Reference' }],
      speakText: "We use play for ball games like tennis and football. We use go for sports ending in i n g like swimming. We use do for martial arts like karate."
    };
  }


  // --- أسئلة الوحدة الثانية: نمط الحياة الصحي ---

  // فحص أسئلة should و shouldn't والنصائح
  if (q.includes('should') || q.includes("shouldn't") || q.includes('نصيحة') || q.includes('نصائح') || q.includes('advice') || q.includes('keep fit') || q.includes('لياقة')) {
    return {
      content: `📌 **قاعدة إعطاء النصيحة (Giving Advice: Should & Shouldn't - صفحة 17 و 111):**\n` +
               `1. **Should (ينبغي):** لتقديم نصيحة بفعل شيء مفيد:\n` +
               `• You should take exercise regularly = ينبغي عليك ممارسة الرياضة بانتظام.\n` +
               `• You should walk quickly for 20 minutes every day = ينبغي المشي السريع 20 دقيقة يومياً.\n\n` +
               `2. **Shouldn't (لا ينبغي):** للتحذير من عادة ضارة:\n` +
               `• You shouldn't watch TV all the time = لا ينبغي مشاهدة التلفاز طوال الوقت.\n` +
               `• You shouldn't go to bed late = لا ينبغي النوم متأخراً.\n\n` +
               `⚠️ **القاعدة الذهبية:** يأتي بعد should و shouldn't فعل في المصدر المجرد دائماً (Infinitive without to).`,
      sources: [{ page: 17, heading: 'Lesson 1: Keep fit!' }, { page: 111, heading: 'Grammar Reference' }],
      speakText: "We use should and shouldn't to give advice. Always use the infinitive verb without to: You should take exercise regularly, you shouldn't go to bed late."
    };
  }

  // فحص أسئلة محددات الكمية too much, too many, a few, a little
  if (q.includes('too much') || q.includes('too many') || q.includes('a few') || q.includes('a little') || q.includes('a lot of') || q.includes('محددات') || q.includes('كميات') || q.includes('quantifier') || q.includes('معدود')) {
    const quantities = [
      ['too much', 'تدل على كمية زائدة مع اسم غير معدود.', 'Too much sugar is bad for your teeth.'],
      ['too many', 'تدل على عدد زائد مع اسم معدود في الجمع.', 'Too many sweets are bad for your teeth.'],
      ['a little', 'تدل على كمية قليلة مع اسم غير معدود.', 'Add a little salt.'],
      ['a few', 'تدل على عدد قليل مع اسم معدود في الجمع.', 'I ate a few biscuits.'],
      ['a lot of', 'تدل على كثرة. تأتي قبل اسم معدود في الجمع أو اسم غير معدود.', 'I drink a lot of water.']
    ];
    const requested = quantities.filter(([phrase]) => q.includes(phrase));
    if (requested.length) {
      return {
        content: requested.map(([phrase, usage, example]) => '**' + phrase + '** — ' + usage + '\n' + example).join('\n\n'),
        sources: [{ page: 18, heading: 'Eat the right food' }],
        speakText: requested.map(([, , example]) => example).join(' ')
      };
    }
    return {
      content: `📌 **محددات الكمية مع المعدود وغير المعدود (Quantifiers - صفحة 18 و 111):**\n` +
               `1. **مع الأسماء غير المعدودة (Uncountable: sugar, salt, fat, water):**\n` +
               `• **Too much:** كمية زائدة عن الحد وضارة (Too much sugar is bad for your teeth).\n` +
               `• **A little:** كمية قليلة مقبولة (A little salt on your soup is all right).\n\n` +
               `2. **مع الأسماء المعدودة الجمع (Countable Plural: crisps, sweets, biscuits, apples):**\n` +
               `• **Too many:** عدد مفرط وضار (Too many crisps will make you unhealthy).\n` +
               `• **A few:** بضعة / عدد قليل مقبول (It is all right to eat a few biscuits).\n\n` +
               `3. **مع النوعين:**\n` +
               `• **A lot of / plenty of:** للكثير الوافر (Drink a lot of water every day).`,
      sources: [{ page: 18, heading: 'Lesson 2: Eat the right food' }, { page: 111, heading: 'Grammar Reference' }],
      speakText: "Too much and a little are used for uncountable nouns like sugar and salt. Too many and a few are used for countable nouns like crisps and biscuits."
    };
  }

  // فحص نصائح الممرضة جانيت والغذاء الصحي
  if (q.includes('janette') || q.includes('جانيت') || q.includes('ممرضة') || q.includes('طعام صحي') || q.includes('غذاء') || q.includes('خضار') || q.includes('فواكه') || q.includes('diet')) {
    return {
      content: `📌 **توصيات الممرضة جانيت للغذاء الصحي المتوازن (صفحة 18):**\n` +
               `قدمت Nurse Janette تقريراً طبياً مهماً للطلاب:\n` +
               `1. **الخضار والفواكه:** يجب تناول 5 حصص على الأقل يومياً لأنها تحافظ على صحة الجسم ومناعته.\n` +
               `2. **الماء:** شرب كميات وافرة من الماء يومياً للترطيب وطرد السموم.\n` +
               `3. **اللحوم والأجبان:** مفيدة للبروتين ولكن باعتدال لاحتوائها على الدهون (fat).\n` +
               `4. **الحذر الشديد:** من الأغذية الغنية بالدهون والسكريات والأملاح.\n` +
               `5. **الحلويات والمقرمشات:** القليل منها مسموح، لكن الإفراط فيها يسبب السمنة والأمراض.\n` +
               `🌟 **شعار الدرس:** You are what you eat (أنت نتاج ما تأكله).`,
      sources: [{ page: 18, heading: 'Nurse Janette\'s talk' }],
      speakText: "Nurse Janette advised eating at least five pieces of fruit and vegetables every day, drinking plenty of water, and avoiding too much fat, salt, and sugar."
    };
  }

  // فحص قائمة المطعم وطرق الطهي
  if (q.includes('مطعم') || q.includes('restaurant') || q.includes('menu') || q.includes('قائمة') || q.includes('grilled') || q.includes('fried') || q.includes('baked') || q.includes('طهي') || q.includes('curry')) {
    return {
      content: `📌 **قائمة المطعم وأساليب الطهي (In a Restaurant - صفحة 19):**\n` +
               `1. **طرق الطهي الأساسية:**\n` +
               `• **fried (adj.):** مقلي في الزيت الساخن (cooked in hot fat or oil).\n` +
               `• **grilled (adj.):** مشوي على الفحم أو النار المباشرة (cooked under strong heat).\n` +
               `• **baked (adj.):** مخبوز في الفرن (cooked in an oven).\n` +
               `• **boiled (adj.):** مسلوق في الماء المغلي.\n\n` +
               `2. **أقسام القائمة (Menu Sections):**\n` +
               `• **Starters:** المقبلات والشوربات.\n` +
               `• **Main Courses:** الأطباق الرئيسية (Lamb curry, Beef curry, Fried chicken, Pizza).\n` +
               `• **Desserts:** أطباق التحلية (Chocolate cake, Fruit salad, Ice cream).\n` +
               `• **Drinks:** المشروبات والعصائر والمياه المعدنية (Mineral water).\n\n` +
               `3. **أسلوب الطلب المهذب:**\n` +
               `• Could I have the grilled fish, please? / I would like a fruit salad.`,
      sources: [{ page: 19, heading: 'Lesson 3: In a restaurant' }],
      speakText: "Fried means cooked in hot fat. Grilled means cooked under strong heat. Baked means cooked in an oven. Starters come first, followed by main courses, desserts, and drinks."
    };
  }

  // فحص الأوجاع والأعراض الطبية
  if (q.includes('صداع') || q.includes('headache') || q.includes('toothache') || q.includes('earache') || q.includes('stomach ache') || q.includes('ألم') || q.includes('وجع') || q.includes('painkiller') || q.includes('طبيب اسنان') || q.includes('dentist')) {
    return {
      content: `📌 **التعبير عن الأوجاع والأعراض الطبية (Aches and Pains - صفحة 20 و 112):**\n` +
               `1. **المصطلحات الشائعة:**\n` +
               `• **Headache:** صداع الرأس ➔ العلاج: حبتي مسكن (take two painkillers with water).\n` +
               `• **Toothache:** ألم الأسنان ➔ العلاج: مراجعة طبيب الأسنان (see a dentist).\n` +
               `• **Earache:** ألم والتهاب الأذن ➔ العلاج: قطرات أذن مرتين يومياً (ear drops twice a day).\n` +
               `• **Stomach ache:** مغص المعدة ➔ النصيحة: تجنب الإكثار من المقرمشات الحارة.\n\n` +
               `2. **الصيغتان المتطابقتان:**\n` +
               `• I've got a headache = My head aches (لهما نفس المعنى تماماً).\n` +
               `• My right ear hurts = أذني تؤلمني.`,
      sources: [{ page: 20, heading: 'Lesson 4: Aches and pains' }, { page: 112, heading: 'Grammar Reference' }],
      speakText: "Common aches: headache, stomach ache, toothache, and earache. You can say I have got a headache, or my head aches. Both mean the same thing."
    };
  }

  // فحص قصة جلال وعبرتها
  if (q.includes('جلال') || q.includes('jalal') || q.includes('ابراهيم') || q.includes('ibrahim') || q.includes('appendicitis') || q.includes('زائدة')) {
    return {
      content: `📌 **قصة جلال وعبرتها الأخلاقية (Jalal's Story - صفحة 21):**\n` +
               `1. **أحداث القصة:** طلب الوالدان من جلال رعاية أخيه الصغير إبراهيم (8 سنوات) أثناء خروجهما. انشغل جلال بلعب ألعاب الكمبيوتر وتجاهل شكوى إبراهيم المتكررة من ألم بطنه ظناً منه أنه يتدلل ويدعي المرض.\n` +
               `2. **التدهور الإسعافي:** بدأ إبراهيم بالبكاء الشديد وشحب لونه وتقيأ، وعند عودة الوالدين تم استدعاء الإسعاف (ambulance) فوراً.\n` +
               `3. **التشخيص الجراحي:** تبين إصابته بالتهاب حاد في الزائدة الدودية (severe appendicitis) وأجرى الجراحون عملية طارئة لاستئصالها وإنقاذ حياته.\n` +
               `4. **الدرس المستفاد:** عدم الاستهانة بألم الآخرين وتحمل المسؤولية والاهتمام الفوري عند الشكوى من المرض.`,
      sources: [{ page: 21, heading: 'Lesson 5: Jalal\'s story' }],
      speakText: "Jalal ignored his brother Ibrahim's stomach ache thinking he was pretending, but Ibrahim had severe appendicitis and needed an emergency operation. The lesson is: never ignore someone in pain."
    };
  }

  // فحص بطاقات الشفاء والرسائل
  if (q.includes('get well') || q.includes('شفاء') || q.includes('بطاقات') || q.includes('recovery') || q.includes('رسالة غير رسمية') || q.includes('marwa') || q.includes('مروة') || q.includes('سارة')) {
    return {
      content: `📌 **بطاقات الشفاء والرسالة غير الرسمية (صفحة 22 و 23):**\n` +
               `1. **بطاقات الشفاء (Get Well Cards):**\n` +
               `• تُرسل للأصدقاء والأقارب المرضى لإدخال البهجة وتسريع الشفاء.\n` +
               `• العبارة الأساسية المشتركة: **Get well soon** (أتمنى لك الشفاء العاجل).\n` +
               `• قد تحتوي على رسوم ونكات فكاهية للتخفيف من وحشة المرض.\n\n` +
               `2. **هيكل الرسالة غير الرسمية (Informal Letter):**\n` +
               `• **أعلى اليمين:** العنوان والتاريخ (Flat 411, Street 36, Baghdad - March 2021).\n` +
               `• **التحية الودية:** Dear Marwa,\n` +
               `• **مقدمة التعاطف:** I was very sorry to hear about your accident...\n` +
               `• **أخبار الصف:** إرسال المجلة المدرسية وكتب الألغاز وتحيات الزميلات.\n` +
               `• **الخاتمة والتوقيع:** Best wishes, Sara.`,
      sources: [{ page: 22, heading: 'Get well cards' }, { page: 23, heading: 'An informal letter' }],
      speakText: "Get well cards cheer up sick friends. An informal letter includes the address and date on the top right, greeting like Dear Marwa, sympathy words, school news, and warm sign-off."
    };
  }

  // فحص قصائد الليمريك
  if (q.includes('ليمريك') || q.includes('limerick') || q.includes('قافية') || q.includes('aabba') || q.includes('بيرو') || q.includes('peru') || q.includes('كويت') || q.includes('kuwait') || q.includes('شعر فكاهي')) {
    return {
      content: `📌 **قصائد الليمريك الإنجليزية الفكاهية (Limericks - صفحة 24):**\n` +
               `الليمريك هي قصيدة فكاهية كلاسيكية ذات قواعد وزن وقافية محددة بدقة:\n` +
               `1. **عدد الأسطر:** تتكون دائماً من **5 أسطر** فقط.\n` +
               `2. **نمط القافية:** **A A B B A**:\n` +
               `• الأسطر (1 و 2 و 5) تتطابق في القافية (Rhyme A) وتكون أطول (3 نبضات إيقاعية).\n` +
               `• السطران (3 و 4) يتطابقان في القافية (Rhyme B) ويكونا أقصر (نبضتان).\n\n` +
               `3. **أمثلة الكتاب المقررة:**\n` +
               `• **فتاة بيرو (Peru):** حاولت صبغ سقفها بالأزرق فسكبت الدهان وباتت بحاجة للشامبو!\n` +
               `• **فتى الكويت (Kuwait):** يتأخر عن المدرسة دوماً لأن ساعته توقظه عند الثامنة!`,
      sources: [{ page: 24, heading: 'Lesson 8: Limericks' }],
      speakText: "A limerick is a five-line funny poem. The rhyme scheme is A A B B A. Lines 1, 2, and 5 have three beats, while lines 3 and 4 have two beats."
    };
  }

  // فحص قصة ستونهنج والتخييم
  if (q.includes('ستونهنج') || q.includes('stonehenge') || q.includes('تخييم') || q.includes('camping') || q.includes('خروف') || q.includes('sheep') || q.includes('مارشميلو') || q.includes('marshmallow') || q.includes('شروق')) {
    return {
      content: `📌 **قصة جاد وجوني: التخييم في ستونهنج (Camping at Stonehenge - صفحة 26 و 27):**\n` +
               `1. **الموقع التاريخي:** ستونهنج صرح حجري أثري عريق في إنجلترا يعود لأكثر من 4000 عام، كان يُستخدم لدراسة السماء وحركة النجوم والشمس (علم الفلك Astronomy).\n` +
               `2. **سهرة التخييم:** اجتمع الفائزون بالمسابقة حول النار لشواء قطع المارشميلو وشرب الكاكاو الساخن وتبادل القصص المرعبة.\n` +
               `3. **رعب الليل الكوميدي:** سُمع صوت غريب خارج الخيمة فظن جاد أنه كائن فضائي أو عملاق، لكن تبين أنه خروف أليف يأكل المارشميلو!\n` +
               `4. **شروق الشمس 5:00 فجراً:** شروق خلاب بهر الجميع، بينما نام جاد مسنداً ظهره لحجر ضخم، فالتقط له جوني صورة تذكارية مضحكة للانتقام!`,
      sources: [{ page: 26, heading: 'Story time Part 1' }, { page: 27, heading: 'Story time Part 2' }],
      speakText: "At Stonehenge, the boys camped overnight. A strange noise turned out to be a fluffy sheep eating marshmallows. At sunrise, Jad fell asleep against a stone and Johnny took a funny picture."
    };
  }

  // فحص قاعدة want + pronoun + to
  if (q.includes('want') || q.includes('يريد') || q.includes('رغبة')) {
    return {
      content: `📌 **صيغة الرغبة والتوجيه (Want Pattern - صفحة 25 و 112):**\n` +
               `التركيب: **Subject + want/wants + (me / you / him / her / us / them) + to + base verb**\n` +
               `• My mother wants me to eat more vegetables = تريدني والدتي أن آكل المزيد من الخضار.\n` +
               `• Your father wants you to help him in his shop = يريدك والدك أن تساعده في دكانه.\n` +
               `• The doctor wants him to rest in bed = يريده الطبيب أن يستريح في السرير.`,
      sources: [{ page: 25, heading: 'Unit 2 Round up' }, { page: 112, heading: 'Grammar Reference' }],
      speakText: "We use want plus pronoun plus to plus infinitive: My mother wants me to eat more vegetables. Your father wants you to help him."
    };
  }

  // فحص ظروف وتعبيرات التكرار How often
  if (q.includes('how often') || q.includes('تكرار') || q.includes('كم مرة') || q.includes('regularly') || q.includes('twice')) {
    return {
      content: `📌 **تعبيرات وظروف التكرار (Frequency Expressions - صفحة 17 و 25):**\n` +
               `تُستخدم للسؤال والإجابة عن معدل تكرار ممارسة النشاط:\n` +
               `• **How often do you take exercise?**\n` +
               `➔ I walk **every day** (كل يوم).\n` +
               `➔ I play basketball **once a week** (مرة في الأسبوع).\n` +
               `➔ I play chess **twice a week** (مرتين في الأسبوع).\n` +
               `➔ I take exercise **three times a week** (ثلاث مرات أسبوعياً).\n` +
               `➔ I take exercise **regularly** (بانتظام).`,
      sources: [{ page: 17, heading: 'Keep fit' }, { page: 25, heading: 'Round up' }],
      speakText: "How often asks about frequency. Answers include: every day, once a week, twice a week, three times a week, and regularly."
    };
  }

  // فحص أفعال الرياضات play, go, do
  if (/\b(?:play|go|do)\b/.test(q) && /رياض|sport|football|swimming|\bplay\b.*\bgo\b|\bgo\b.*\bplay\b/i.test(q) || q.includes('رياضة') || q.includes('رياضات') || q.includes('sports')) {
    return {
      content: `📌 **قاعدة أفعال الرياضات (Verbs and Sports - صفحة 28 و 112):**\n` +
               `1. **Play:** مع ألعاب الكرة والألعاب التنافسية والفرق:\n` +
               `• play football / play basketball / play tennis / play volleyball / play table tennis / play netball.\n\n` +
               `2. **Go:** مع الرياضات والأنشطة الفردية المنتهية بـ -ing:\n` +
               `• go swimming / go horse riding / go sailing / go running / go skateboarding / go surfing.\n\n` +
               `3. **Do:** مع الفنون القتالية والجمباز والأنشطة الفردية غير المنتهية بـ -ing:\n` +
               `• do judo / do karate / do gymnastics / do athletics.\n\n` +
               `🎯 **السؤال عن التفضيل:** What sports would you like to do? ➔ I'd like to play tennis / I'd like to do judo.`,
      sources: [{ page: 28, heading: 'Lesson 1: The sports centre' }, { page: 112, heading: 'Grammar Reference Unit 3' }],
      speakText: "We use play with ball games like football and tennis. We use go with sports ending in ing like swimming and horse riding. We use do with judo, karate and gymnastics."
    };
  }

  // فحص قاعدة الاعتياد في الماضي Used to
  if (q.includes('used to') || q.includes('اعتاد') || q.includes('تغير') || q.includes('تغيرات') || q.includes('changes')) {
    return {
      content: `📌 **قاعدة الاعتياد في الماضي (Used to - صفحة 34 و 112):**\n` +
               `تُستخدم للتعبير عن عادات أو حالات كانت مستمرة في الماضي وتغيرت في الوقت الحاضر:\n` +
               `• **الصيغة:** Subject + used to + Base Verb (فعل مجرد) ... but now + Present Simple.\n\n` +
               `**أمثلة من مقال سعد صالح (Saad Salih):**\n` +
               `• I **used to be** very shy, but judo has given me confidence.\n` +
               `• I **used to have** no friends, but now I have lots.\n` +
               `• I **used to be** lazy, but now I train every day.\n` +
               `• I **used to be** bad at schoolwork, but now I get good marks.\n\n` +
               `💡 **في النفي:** didn't use to + فعل مجرد.\n` +
               `💡 **في السؤال:** Did you use to + فعل مجرد?`,
      sources: [{ page: 34, heading: 'Lesson 7: Changes' }, { page: 112, heading: 'Grammar Reference Unit 3' }],
      speakText: "Used to expresses past states or habits that have changed. For example: I used to be shy, but now I am confident. I used to have no friends, but now I have lots."
    };
  }

  // فحص مصطلحات نتائج المباريات win, lose, beat
  if (q.includes('beat') || q.includes('won') || q.includes('lost') || q.includes('فوز') || q.includes('هزيمة') || q.includes('خسارة') || q.includes('نتيجة')) {
    return {
      content: `📌 **مصطلحات نتائج المباريات والمنافسات (صفحة 31):**\n` +
               `عندما كانت نتيجة مباراة كرة السلة (Babil 60 - Kirkuk 54):\n` +
               `1. **Won (فاز بالمباراة):** Babil won the game (الفائز + won + اسم اللعبة).\n` +
               `2. **Lost (خسر المباراة):** Kirkuk lost the game (الخاسر + lost + اسم اللعبة).\n` +
               `3. **Beat (هزم المنافس):** Babil beat Kirkuk (الفائز + beat + الفريق المهزوم).\n` +
               `4. **Lost to (خسر أمام):** Kirkuk lost to Babil (الخاسر + lost to + الفريق الفائز).\n\n` +
               `⚡ **صفات المقارنة الرياضية:** fitter than (أكثر لياقة)، faster than (أسرع من)، higher than (أعلى من).`,
      sources: [{ page: 31, heading: 'Lesson 4: The basketball game' }],
      speakText: "Match results: Babil won the game. Kirkuk lost the game. Babil beat Kirkuk. Kirkuk lost to Babil."
    };
  }

  // فحص الألعاب الأولمبية Olympic Games
  if (q.includes('olympic') || q.includes('اولمبياد') || q.includes('ميداليات') || q.includes('coubertin') || q.includes('حلقات')) {
    return {
      content: `📌 **الألعاب الأولمبية (The Olympic Games - صفحة 32):**\n` +
               `• **البداية:** بدأت قديماً في اليونان قبل 2,000 عام.\n` +
               `• **الألعاب الحديثة:** أطلقها الفرنسي **Pierre de Coubertin** عام 1896 وتقام كل 4 سنوات في مدينة مختلفة.\n` +
               `• **الميثاق الأولمبي:** «The most important thing in the Olympic Games is not to win, but to take part» (أهم ما في الأولمبياد المشاركة وليس الفوز).\n` +
               `• **الميداليات:**\n` +
               `  🥇 المركز الأول: Gold medal (ميدالية ذهبية).\n` +
               `  🥈 المركز الثاني: Silver medal (ميدالية فضية).\n` +
               `  🥉 المركز الثالث: Bronze medal (ميدالية برونزية).\n` +
               `• **الحلقات الأولمبية (The rings):** ترمز لالتقاء رياضيي قارات العالم الخمس بروح رياضية.`,
      sources: [{ page: 32, heading: 'Lesson 5: The Olympic Games' }],
      speakText: "The modern Olympic Games started in 1896 by Pierre de Coubertin. The motto is: not to win, but to take part. Medals are gold, silver and bronze."
    };
  }

  // --- أسئلة الوحدة الخامسة: تلقي وإرسال المعلومات ---
  // فحص أسئلة المبني للمجهول Passive Voice
  if (q.includes('مبني للمجهول') || q.includes('passive') || q.includes('active') || q.includes('مجهول') || q.includes('is written') || q.includes('was invented')) {
    return {
      content: `📌 **قواعد المبني للمجهول الشاملة (Passive Voice - الوحدة الخامسة ص 51، 52، 53، 115-117):**\n` +
               `يُستخدم المبني للمجهول عندما يكون الحدث والنتيجة أهم من الفاعل، أو عندما يكون الفاعل غير معروف:\n\n` +
               `1. **المضارع البسيط (Present Simple Passive):**\n` +
               `• القاعدة: **المفعول به + am / is / are + التصريف الثالث (p.p.)**\n` +
               `• مثال: An article **is written** in Cairo. | The newspapers **are printed** at night.\n\n` +
               `2. **الماضي البسيط (Past Simple Passive):**\n` +
               `• القاعدة: **المفعول به + was / were + التصريف الثالث (p.p.) + (by + الفاعل)**\n` +
               `• مثال: The radio **was invented** by Marconi. | TV pictures **were shown** by Baird in 1926.\n\n` +
               `3. **مع الأفعال الناقصة (Passive with Can):**\n` +
               `• القاعدة: **المفعول به + can / cannot + be + التصريف الثالث (p.p.)**\n` +
               `• مثال: Mobile phones **can be used** almost anywhere. | Landlines **can only be used** in one place.`,
      sources: [{ page: 51, heading: 'Present Passive' }, { page: 52, heading: 'Past Passive' }, { page: 53, heading: 'Passive with Can' }, { page: 115, heading: 'Grammar Reference' }],
      speakText: "Passive voice has three forms: Present passive with is or are plus past participle; past passive with was or were plus past participle; and modal passive with can be plus past participle."
    };
  }

  // فحص وسائل الاتصال القديمة
  if (q.includes('الوسائل القديمة') || q.includes('old ways') || q.includes('البريد') || q.includes('barid') || q.includes('حمام') || q.includes('pigeon') || q.includes('منارة') || q.includes('lighthouse') || q.includes('دخان') || q.includes('smoke')) {
    return {
      content: `📌 **وسائل الاتصال القديمة (Old Ways of Sending Information - صفحة 47):**\n` +
               `1. **خدمة البريد (Al-Barid):** بدأت في العالم العربي عام 670م؛ كان الركاب يمتطون الخيول لساعات حاملين الرسائل، ويستبدلون الخيل المتعبة بأخرى طازجة.\n` +
               `2. **الحمام الزاجل (Pigeons):** استُخدم لنقل الرسائل بين مصر وسوريا؛ فكان الحمام القوي يطير من القاهرة إلى دمشق دون توقف.\n` +
               `3. **المنارات والفنارات (Lighthouses):** شُيدت قرب السواحل لتحذير السفن القادمة من أخطار الصخور والشعاب.\n` +
               `4. **إشارات الدخان (Smoke Signals):** إشعال النيران على قمم الجبال لإرسال إشارات بصرية مشفرة للمسافات البعيدة.\n` +
               `5. **الطبول والأعلام (Drums and Flags):** استخدمت الطبول في أجزاء من إفريقيا، والأعلام بين السفن لإرسال الإشارات.`,
      sources: [{ page: 47, heading: 'Lesson 1: Old ways of sending information' }],
      speakText: "Old ways of sending information included Al-Barid horse messengers started in 670, pigeons flying between Cairo and Damascus, smoke signals on mountains, and lighthouses warning ships."
    };
  }

  // فحص رحلة المقال من القاهرة إلى بغداد
  if (q.includes('cairo') || q.includes('baghdad') || q.includes('قاهرة') || q.includes('بغداد') || q.includes('مقال') || q.includes('article') || q.includes('مطبعة') || q.includes('printing press')) {
    return {
      content: `📌 **رحلة المقالة الصحفية من القاهرة إلى بغداد (صفحة 50 و 51):**\n` +
               `المسافة بين القاهرة وبغداد 1,300 كم، وتمر المقالة بـ 8 خطوات متسلسلة بالمبني للمجهول:\n` +
               `1. **الاثنين صباحاً:** An article **is written** in Cairo (تُكتب المقالة بواسطة مراسل).\n` +
               `2. **الإرسال السريع:** It **is sent** by email to Baghdad (تُرسل بالإيميل في أقل من دقيقة).\n` +
               `3. **القراءة والتقييم:** It **is read** by an editor (يقرؤها المحرر في بغداد).\n` +
               `4. **التدقيق والإدراج:** It **is edited and inserted** into the newspaper (تُدقق وتُدرج في صفحات الجريدة).\n` +
               `5. **المطبعة:** It **is sent** to the printing press (تُرسل المسودة إلى المطبعة).\n` +
               `6. **الطباعة ليلاً:** The newspapers **are printed** at night (تُطبع آلاف النسخ ليلاً).\n` +
               `7. **التوزيع فجراً:** Early Tuesday morning, they **are sent** to the shops (تُرسل فجر الثلاثاء للمحلات والأكشاك).\n` +
               `8. **البيع للقراء:** The newspapers **are sold** to readers (تُباع للقراء مع فتح المحلات كشارع المتنبي).`,
      sources: [{ page: 50, heading: 'From Cairo to Baghdad Part A' }, { page: 51, heading: 'From Cairo to Baghdad Part B' }],
      speakText: "The article journey: written in Cairo on Monday morning, emailed to Baghdad in under a minute, edited, printed at night, sent to shops Tuesday morning, and sold to readers."
    };
  }

  // فحص المخترعين (جون بيرد وماركوني وتلفزيون وراديو)
  if (q.includes('بيرد') || q.includes('baird') || q.includes('ماركوني') || q.includes('marconi') || q.includes('تلفزيون') || q.includes('television') || q.includes('راديو') || q.includes('radio') || q.includes('مخترع') || q.includes('inventions')) {
    return {
      content: `📌 **أعظم الاختراعات في الاتصالات (Great Inventions - صفحة 52):**\n` +
               `1. **جون لوجي بيرد (John Logie Baird 1888–1946):**\n` +
               `• مخترع اسكتلندي (Scottish inventor).\n` +
               `• عام **1926** في لندن: أول من عرض صوراً على شاشة التلفزيون (لم تكن متحركة).\n` +
               `• عام **1927**: أرسل صوراً متحركة من لندن إلى اسكتلندا بأسلاك الهاتف.\n` +
               `• عام **1928**: أرسل صوراً إلى أمريكا بالموجات اللاسلكية، وساهم في تطوير التلفزيون الملون.\n\n` +
               `2. **غولييلمو ماركوني (Guglielmo Marconi 1874–1937):**\n` +
               `• مبتكر إيطالي (Italian).\n` +
               `• عام **1896**: أرسل رسالة راديوية لمسافة 1.5 كم بالموجات اللاسلكية.\n` +
               `• عام **1897**: أرسل رسالة من اليابسة إلى سفينة في البحر (29 كم).\n` +
               `• عام **1902**: أرسل رسالة راديو لاسلكية تاريخية عبر المحيط الأطلسي من أمريكا إلى إنجلترا.`,
      sources: [{ page: 52, heading: 'Lesson 6: Great inventions' }],
      speakText: "John Baird, a Scottish inventor, showed the first television pictures in London in 1926. Guglielmo Marconi, an Italian inventor, sent radio messages across the Atlantic Ocean in 1902."
    };
  }

  // فحص الهواتف الأرضية والمحمولة
  if (q.includes('هاتف') || q.includes('phone') || q.includes('landline') || q.includes('mobile') || q.includes('أرضي') || q.includes('محمول') || q.includes('mast') || q.includes('برج')) {
    return {
      content: `📌 **مقارنة الهواتف: الأرضية والمحمولة والذكية (Telephones - صفحة 53):**\n` +
               `1. **الهاتف الأرضي (Landline Phone):**\n` +
               `• يرسل ويستقبل الإشارات عبر أسلاك أرضية متصلة حول العالم.\n` +
               `• **العيب:** يُستخدم في مكان واحد فقط (less useful).\n` +
               `• **الميزة:** أكثر موثوقية وثباتاً في الاتصال (more reliable).\n\n` +
               `2. **الهاتف المحمول (Mobile Phone):**\n` +
               `• يرسل إشارات عبر موجات الراديو إلى أبراج التقوية (masts).\n` +
               `• يُستخدم في أي مكان تقريباً، لكنه يحتاج لبطارية مشحونة (battery).\n\n` +
               `3. **الهواتف الذكية (Smartphones):**\n` +
               `• هواتف متطورة تتصل بالإنترنت وتلتقط صوراً عالية الجودة وتشغل المقاطع والتطبيقات.`,
      sources: [{ page: 53, heading: 'Lesson 7: Telephones' }],
      speakText: "Landline phones use wires and work in one place but are very reliable. Mobile phones use radio waves to masts and can be used almost anywhere."
    };
  }

  // فحص آداب المكالمات الهاتفية
  if (q.includes('مكالمة') || q.includes('اتصال') || q.includes('telephone call') || q.includes('etiquette') || q.includes('anas') || q.includes('أنس') || q.includes('موعد') || q.includes('appointment')) {
    return {
      content: `📌 **آداب المكالمات الهاتفية (Making Telephone Calls - صفحة 54):**\n` +
               `1. **التعريف بالنفس فوراً:** قل اسمك في بداية الاتصال (Layla Ahmed here / Anas speaking).\n` +
               `2. **توضيح الغرض:** اذكر سبب المكالمة مباشرة (I'm calling about tomorrow's appointment).\n` +
               `3. **التحضير المسبق:** فكّر بما ستقوله وجهز ورقة وقلماً قبل طلب الرقم.\n` +
               `4. **التحدث ببطء ووضوح:** تكلّم بتؤدة لأن المستمع لا يرى تعابير وجهك.\n` +
               `5. **عبارات مهذبة:**\n` +
               `• Could I speak to ... please? (هل يمكنني التحدث إلى... من فضلك؟)\n` +
               `• Hold on a moment, please (انتظر لحظة لو سمحت).\n` +
               `• Could you repeat that, please? (هل يمكنك إعادة ذلك؟)\n` +
               `• Can you spell that, please? (هل تتهجى ذلك لو سمحت؟)`,
      sources: [{ page: 54, heading: 'Lesson 8: Making telephone calls' }],
      speakText: "Telephone etiquette: Introduce yourself immediately, state why you are calling, think before calling, and speak slowly and clearly."
    };
  }

  // فحص قصة جاد وجوني في فينيسيا
  if (q.includes('فينيسيا') || q.includes('venice') || q.includes('جندول') || q.includes('gondola') || q.includes('قناة') || q.includes('بيتزا') || q.includes('pizza') || q.includes('marcus') || q.includes('ماركوس') || q.includes('هاتف ماركوس')) {
    return {
      content: `📌 **قصة جاد وجوني: رحلة الجندول في البندقية (The Gondola Trip in Venice - صفحة 56 و 57):**\n` +
               `1. **مدينة البندقية (Venice):** مدينة مائية في شمال إيطاليا مبنية على القنوات المائية، لا توجد فيها سيارات أو حافلات، والتنقل إما مشياً أو بقارب الجندول (gondola).\n` +
               `2. **حادث الهاتف:** صعد الأولاد في الجندول، فوقف ماركوس في القارب ليتصل بوالده بالفيديو ويريه معالم المدينة. اصطدم الجندول بقارب آخر، فسقط هاتف ماركوس وغرق في ماء القناة!\n` +
               `3. **رحلة البحث عن البيتزا:** كان جاد متلهفاً لأكل البيتزا الإيطالية، لكن جميع المطاعم كانت مزدحمة بالسياح ولا توجد طاولة لخمسة أشخاص.\n` +
               `4. **المفاجأة الطريفة:** اختفى جاد وماركوس بين الحشود، وبعد 20 دقيقة من البحث قلقاً وجدهم باولو وجوني وأزيز جالسين في مطعم يلتهمون البيتزا، وقد اشترى ماركوس هاتفاً جديداً! فأخذ جوني طبق جاد وقال له: الآن يمكنك طلب المزيد!`,
      sources: [{ page: 56, heading: 'Story time Part 1' }, { page: 57, heading: 'Story time Part 2' }],
      speakText: "In Venice, a water city with no cars, Marcus stood up in a gondola and his phone sank in the canal. Jad and Marcus disappeared and were found eating pizza in a crowded restaurant."
    };
  }

  // فحص منتدى المحادثة ومناظرة المال والسعادة
  if (q.includes('منتدى') || q.includes('forum') || q.includes('chat') || q.includes('سعادة') || q.includes('happiness') || q.includes('مال') || q.includes('money') || q.includes('essay') || q.includes('مقال جدلي')) {
    return {
      content: `📌 **منتدى المحادثة الإلكتروني ومناظرة المال والسعادة (A Chat Forum - صفحة 58 و 59):**\n` +
               `1. **موضوع المناظرة:** هل يستطيع المال شراء السعادة؟ (Can money buy happiness?):\n` +
               `• **ليلى (LaylaIraq123) وتوم (EnglishTom44):** لا يستطيع المال شراء السعادة، فالأصدقاء والعائلة والصحة هي سر السعادة الحقيقية، والمال لا يمنع الوحدة.\n` +
               `• **فرانسوا (FrancoisF56):** المال يجلب حياة أفضل وشراء منازل وسيارات والسفر حول العالم.\n` +
               `• **طيّب (Tayyeb101):** الصحة والمال مترابطان، فالمال يتيح الغذاء الصحي والرعاية الطبية الممتازة والأندية الرياضية.\n` +
               `• **بولي (PollyP):** من الصعب أن تكون سعيداً وأنت فقير، فنحن بحاجة لمال كافٍ للمعيشة، لكن الثراء الفاحش لا يعني سعادة أكبر.\n\n` +
               `2. **هيكل مقال الرأي (For-and-Against Essay):**\n` +
               `• **الفقرة 1:** طرح الموضوع ومقدمته.\n` +
               `• **الفقرة 2:** الحجج المؤيدة (Arguments For).\n` +
               `• **الفقرة 3:** الحجج المعارضة (Arguments Against).\n` +
               `• **الفقرة 4:** تلخيص الحجج وخاتمة الرأي الشخصي المتوازن.`,
      sources: [{ page: 58, heading: 'Project 3: Global Chat' }, { page: 59, heading: 'Project 3: For-and-Against Essay' }],
      speakText: "The chat forum discusses whether money can buy happiness. A for-and-against essay has 4 paragraphs: introduction, arguments for, arguments against, and summary conclusion."
    };
  }

  // فحص اختصارات القاموس والترتيب الأبجدي
  if (q.includes('قاموس') || q.includes('dictionary') || q.includes('أبجدي') || q.includes('alphabetical') || q.includes('اختصارات') || q.includes('abbreviations') || q.includes('prep') || q.includes('conj') || q.includes('pron')) {
    return {
      content: `📌 **دليل القواميس واختصارات أقسام الكلام (صفحة 49 و 55):**\n` +
               `1. **الترتيب الأبجدي:** ترتب الكلمات في القاموس هجائياً من A إلى Z لسرعة البحث.\n` +
               `2. **الرموز المعتمدة:**\n` +
               `• **n.** = noun (اسم) مثل book, river\n` +
               `• **v.** = verb (فعل) مثل run, invent\n` +
               `• **adj.** = adjective (صفة) مثل fast, clear\n` +
               `• **adv.** = adverb (ظرف/حال) مثل easily, slowly\n` +
               `• **prep.** = preposition (حرف جر) مثل in, on, at\n` +
               `• **conj.** = conjunction (أداة ربط) مثل and, but, so\n` +
               `• **pron.** = pronoun (ضمير) مثل he, she, it\n\n` +
               `3. **تعدد المعاني (كلمة Bank):**\n` +
               `• اسم: مصرف مالي، أو ضفة نهر.\n` +
               `• فعل: يودع مالاً، أو تميل الطائرة وتنعطف.`,
      sources: [{ page: 49, heading: 'Reading tip 6: Dictionaries' }, { page: 55, heading: 'Unit 5 Round up' }],
      speakText: "Dictionaries arrange words alphabetically. Key abbreviations are n for noun, v for verb, adj for adjective, adv for adverb, prep for preposition, and conj for conjunction."
    };
  }

  // فحص قصة جاد وجوني: جولة لندن (Unit 1)
  if (q.includes('london') || q.includes('لندن') || q.includes('thames') || q.includes('تيمز') || q.includes('dukw') || q.includes('برمائية')) {
    return {
      content: `📌 **قصة جاد وجوني 1: جولة في لندن (A Tour of London - صفحة 13 و 14):**\n` +
               `1. **الراوي والشخصيات:** يروي القصة جوني (Johnny) بعد فوزه بالمسابقة، ويلتقي في القطار/لندن بجاد (Jad) القادم من العراق ومعه كاميرته دائماً.\n` +
               `2. **الحافلة البرمائية (DUKW):** ركبا حافلة سياحية صفراء تسير في شوارع لندن ثم تنعطف وتنزل إلى نهر التيمز (River Thames).\n` +
               `3. **الموقف الطريف:** ظن جوني أن الحافلة تغرق في النهر، ففتح الباب وصرخ فزعاً فضحك عليه جميع الركاب!`,
      sources: [{ page: 13, heading: 'Story time: A tour of London' }, { page: 14, heading: 'Story time Part 2' }],
      speakText: "Johnny and Jad met in London after winning a competition. Their yellow DUKW bus drove into the River Thames. Johnny thought it was sinking and shouted, making everyone laugh."
    };
  }

  // فحص قصة جاد وجوني: مباراة ميونيخ (Unit 3)
  if (q.includes('munich') || q.includes('ميونيخ') || q.includes('germany') || q.includes('ألمانيا') || q.includes('فتيات') || q.includes('girls team')) {
    return {
      content: `📌 **قصة جاد وجوني 3: مباراة كرة القدم في ميونيخ (The Football Match - صفحة 37 و 38):**\n` +
               `1. **المكان والخصم:** سافر الأولاد إلى ميونيخ (جنوب ألمانيا) للعب ضد فريق فتيات ميونيخ تحت 12 سنة (Munich Under-12s girls team).\n` +
               `2. **الغرور والمفاجأة:** قال عزيز إن الفوز سيكون سهلاً، لكن فريق الفتيات لعب بمهارة عالية وتفوق عليهم.\n` +
               `3. **العبرة:** عدم الاستهانة بأي منافس واحترام جميع اللاعبين بروح رياضية.`,
      sources: [{ page: 37, heading: 'Story time: The football match' }, { page: 38, heading: 'Story time Part 2' }],
      speakText: "In Munich, southern Germany, the boys played a football match against the Munich Under-12s girls team. Aziz thought it would be easy, but the girls played very well."
    };
  }

  // فحص قصة جاد وجوني: جبال الألب (Unit 6)
  if (q.includes('alps') || q.includes('ألب') || q.includes('ski') || q.includes('تزلج') || q.includes('مصعد')) {
    return {
      content: `📌 **قصة جاد وجوني 5: مغامرة جبال الألب (Jad and Johnny in the Alps - صفحة 69 و 70):**\n` +
               `1. **الصعود بالتلفريك (Ski Lift):** انشغل جاد بالتقاط صور للمناظر الثلجية فلم ينزل من المصعد عند المحطة المحددة.\n` +
               `2. **المفاجأة الكبرى:** دخل جوني المبتدئ مضمار سباق التزلج دون أن يتمكن من التوقف، فعبر خط النهاية وفاز بالسباق عن طريق الصدفة!`,
      sources: [{ page: 69, heading: 'Story time: The Alps Part 1' }, { page: 70, heading: 'Story time: The Alps Part 2' }],
      speakText: "In the Alps, Jad missed getting off the ski lift because he was taking photos. Johnny could not stop on his skis and won the ski race by accident."
    };
  }

  // فحص قصة جاد وجوني: برج إيفل في باريس (Unit 7)
  if (q.includes('eiffel') || q.includes('إيفل') || q.includes('paris') || q.includes('باريس') || q.includes('use your hands')) {
    return {
      content: `📌 **قصة جاد وجوني 6: برج إيفل في باريس (The Eiffel Tower - صفحة 80 و 81):**\n` +
               `1. **المحطة الأخيرة:** وصل الأصدقاء إلى باريس وصعدوا برج إيفل ليلتقط جاد صوراً للمدينة من القمة.\n` +
               `2. **الازدحام والوداع:** بسبب كثرة الزوار عند القمة اندفعوا عائدين للمصعد، ثم ضحك الجميع مع جوني بعبارة ("Use your hands!") وودعوا بعضهم بذكريات لا تُنسى.`,
      sources: [{ page: 80, heading: 'Story time: The Eiffel Tower Part 1' }, { page: 81, heading: 'Story time: The Eiffel Tower Part 2' }],
      speakText: "In Paris, Jad wanted to take photos from the top of the Eiffel Tower, but the crowd pushed them back into the lift. Later everyone laughed and told Johnny: Use your hands!"
    };
  }

  // فحص قواعد المستقبل (be going to) والأفعال الناقصة (must / may / might) والماضي المستمر (when / while)
  if (q.includes('going to') || q.includes('مستقبل') || q.includes('future') || q.includes('when') || q.includes('while') || q.includes('must') || q.includes('might') || q.includes('may') || q.includes('past continuous') || q.includes('الماضي المستمر')) {
    return {
      content: `📌 **مرجع القواعد والأزمنة الأساسية (English for Iraq - ص 110–120):**\n` +
               `• **المستقبل المخطط له:** Subject + am/is/are + going to + V1 (When I finish school, I'm going to be a pilot).\n` +
               `• **العروض الفورية:** I'll + V1 (I'll bring some cakes for the charity market).\n` +
               `• **الربط بين الماضي المستمر والبسيط:** While/As + (was/were + V-ing), Past Simple (V2)  |  Past Continuous + when + Past Simple.\n` +
               `• **الأفعال الناقصة:** must / mustn't (إلزام صارم)، have/has to (واجب مهني)، should/shouldn't (نصيحة)، may/might (احتمال).`,
      sources: [{ page: 114, heading: 'Grammar Reference' }, { page: 118, heading: 'Grammar Summary' }],
      speakText: "Use be going to for future plans, will for offers, while with past continuous and when with past simple, and must, should, may, or might followed by an infinitive verb."
    };
  }

  // إجابة عامة موثقة بالدرس الحالي
  return {
    content: `أهلاً بك! لقد تم فحص استفسارك في نصوص المنهج. يمكنك الاستفسار عن أي قاعدة نحوية (مثل s التملك، for و since، أفعال الرياضة)، أو معاني الكلمات والمفردات، أو تفاصيل دروس مجلة المدرسة والقصص المقررة. تفضل بطرح سؤالك وسأجيبك بدقة مع رقم الصفحة.`,
    sources: [{ page: 4, heading: 'منهج اللغة الإنجليزية' }],
    speakText: "Welcome! Ask me any question about the curriculum, grammar rules, vocabulary, or lesson contents."
  };
}

// =========================================================================
// الطبقة التفاعلية للمعلم الذكي السياقي: التبسيط، الخطوات، الحلّال، والمتابعة (v6.9.0)
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

function getCurrentTutorSubjectKey() {
  const currIdNum = Number(appData.currentCurriculumId || 0);
  if (typeof SubjectRegistry !== 'undefined') {
    const resolved = SubjectRegistry.resolveKey(currIdNum, '');
    if (resolved) return resolved;
  }
  const curr = (appData.curriculums || []).find(c => Number(c.id) === currIdNum) || {};
  const subj = curr.subject || '';
  if (subj.includes('أحياء')) return 'biology';
  if (subj.includes('كيمياء')) return 'chemistry';
  if (subj.includes('اجتماع')) return 'social';
  if (subj.includes('رياضيات')) return 'math';
  if (subj.includes('فيزياء')) return 'physics';
  if (subj.includes('إسلام')) return 'islamic';
  if (subj.includes('عرب')) return 'arabic';
  return 'english';
}

function toEnglishDigits(str) {
  return String(str || '')
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/−/g, '-');
}

function fmtTutorNum(n) {
  if (!Number.isFinite(n)) return String(n);
  if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n));
  return Number(n.toFixed(3)).toString();
}

function getTutorRuleBankForSubject(subjectKey) {
  switch (subjectKey) {
    case 'math': return window.MATH_RULES || [];
    case 'physics': return window.PHYSICS_RULES || [];
    case 'chemistry': return window.CHEMISTRY_RULES || [];
    case 'biology': return window.BIOLOGY_RULES || [];
    case 'arabic': return window.ARABIC_RULES || [];
    case 'islamic': return window.ISLAMIC_RULES || [];
    case 'g5_arabic_reading': return window.G5_ARABIC_READING_RULES || [];
    case 'g5_islamic': return window.G5_ISLAMIC_RULES || [];
    case 'g5_social': return window.G5_SOCIAL_RULES || [];
    case 'social': return window.SOCIAL_RULES || [];
    default: return window.GRAMMAR_RULES || [];
  }
}

function findMatchingRuleForContext(subjectKey, text) {
  const rules = getTutorRuleBankForSubject(subjectKey);
  if (!Array.isArray(rules) || rules.length === 0) return null;
  if (subjectKey === 'english') {
    const query = String(text || '').toLowerCase().trim();
    return rules.find(rule => {
      const title = String(rule.title || '').trim().toLowerCase();
      const term = title.match(/\(([^()]+)\)/)?.[1];
      return (title.length >= 5 && query.includes(title)) || (term && term.length >= 5 && query === term);
    }) || null;
  }
  const clean = normalizeArabicSearchText(text || '');
  const words = clean.split(/\s+/).filter(w => w.length > 2);
  let best = null;
  let bestScore = 0;
  for (const r of rules) {
    const hay = normalizeArabicSearchText(`${r.title || ''} ${r.category || ''} ${r.summary || ''}`);
    let sc = 0;
    for (const w of words) {
      if (hay.includes(w)) sc++;
    }
    if (r.title && clean.includes(normalizeArabicSearchText(r.title))) sc += 3;
    if (sc > bestScore) {
      bestScore = sc;
      best = r;
    }
  }
  return bestScore >= 2 ? best : null;
}

function detectCommonMistakeForTopic(subjectKey, text) {
  const clean = normalizeArabicSearchText(text || '');
  if (subjectKey === 'math') {
    if (clean.includes('متباين')) return 'عند ضرب أو قسمة طرفي المتباينة على عدد سالب يجب عكس اتجاه رمز التباين (< تصبح > والعكس)، والانتباه إلى الدائرة المغلقة ● مع (≥ ، ≤) والمفتوحة ○ مع (> ، <).';
    if (clean.includes('فيثاغورس') || clean.includes('وتر')) return 'انتبه: الوتر هو دائماً الضلع الأطول المقابل للزاوية القائمة؛ فإذا كان المجهول ضلعاً قائماً نطرح (a² = c² - b²) ولا نجمع!';
    if (/(?:جمع|طرح).{0,35}(?:الكسور|الاعداد النسبيه)|توحيد المقامات/.test(clean)) {
      return 'عند جمع كسرين أو طرحهما بمقامين مختلفين، وحّد المقامين أولاً ثم اجمع البسطين أو اطرحهما مع إبقاء المقام المشترك.';
    }
    if (clean.includes('x²') || clean.includes('مقدار جبري') || clean.includes('الحدود المتشابهه') || /[a-zA-Z]\s*[\^²³]/.test(text || '')) return 'انتبه: عند جمع أو طرح الحدود المتشابهة نجمع المعاملات فقط وتبقى الأسس كما هي (لا نجمع الأسس إلا عند الضرب!).';
    if (clean.includes('معادل')) return 'انتبه لتغيير إشارة الحد عند نقله للطرف الآخر (الموجب يصبح سالباً والعكس)، ولا تنسَ القسمة على معامل المتغير في النهاية.';
    if (clean.includes('فرق بين مربعين') || clean.includes('تحليل')) return 'تأكد أولاً من وجود عامل مشترك أكبر (G.C.F) قبل التحليل، ولا تحلل مجموع مربعين (a² + b²) فهو لا يتحلل في الأعداد الحقيقية.';
    if (clean.includes('ميل') || clean.includes('مسافه')) return 'احرص على توحيد ترتيب النقطتين في البسط والمقام: (y₂ - y₁) / (x₂ - x₁) دون عكس الترتيب بين الأعلى والأسفل.';
    return 'راجع إشارات الأعداد السالبة والموجبة وأولوية العمليات (الأقواس، ثم الأسس، ثم الضرب والقسمة، ثم الجمع والطرح).';
  }
  if (subjectKey === 'physics') {
    if (clean.includes('ازاح') || clean.includes('محصل')) return 'ميّز بين المسافة (تُجمع دائماً ولا تتأثر بالاتجاه) والإزاحة (كمية اتجاهية نجمعها أو نطرحها أو نطبق فيثاغورس حسب الاتجاه).';
    if (clean.includes('صدى') || clean.includes('عمق')) return 'في مسائل الصدى يقطع الصوت المسافة ذهاباً وإياباً، لذا يجب قسمة الزمن (أو الناتج) على 2 عند حساب المسافة أو العمق!';
    if (clean.includes('عتل') || clean.includes('فائده')) return 'تأكد من تطابق وحدات ذراع القوة وذراع المقاومة (كلاهما بالمتر أو السنتيمتر) قبل التعويض في قانون العتلات.';
    return 'تأكد من تحويل الوحدات إلى النظام الدولي (SI) مثل تحويل الكيلومتر إلى متر والدقيقة إلى ثانية، ولا تنسَ كتابة وحدة القياس بجانب الناتج.';
  }
  if (subjectKey === 'chemistry') {
    if (clean.includes('توزيع') || clean.includes('ايون') || clean.includes('تكافؤ')) return 'تذكّر: الغلاف الأول K يتسع لـ 2 إلكترون فقط، والثاني L لـ 8 إلكترونات؛ والذرة التي في غلافها الأخير (1-3) تفقد لتصبح أيوناً موجباً، و(5-7) تكتسب لتصبح أيوناً سالباً.';
    if (clean.includes('موازن') || clean.includes('معادل')) return 'عند موازنة المعادلة الكيميائية نغيّر المعاملات أمام الصيغ فقط، ولا نغيّر الأرقام السفلية داخل الصيغة الكيميائية أبداً!';
    if (clean.includes('ph') || clean.includes('حامض') || clean.includes('قاعد')) return 'الحامض يحول ورقة زهرة الشمس للأحمر (pH < 7)، والقاعدة للأزرق (pH > 7)، بينما المتعادل pH = 7.';
    return 'احرص على كتابة الشحنة الموجبة أو السالبة بدقة وربط عدد التأكسد بعدد الإلكترونات المفقودة أو المكتسبة.';
  }
  if (subjectKey === 'arabic') {
    return 'انتبه إلى موقع الكلمة في الجملة قبل الحكم على حركتها الإعرابية، وتذكّر العلامات الفرعية (الواو والألف والياء وثبوت النون وحذفها) والفرق بين المبني والمعرب.';
  }
  if (subjectKey === 'english') {
    return 'Pay attention to verb tense, subject-verb agreement, and whether the verb after modal/helping words (should, must, used to, going to) must be in the base infinitive form.';
  }
  if (subjectKey === 'g5_arabic_reading') {
    return 'احرص على قراءة النص مشكولاً بفهم، وتمييز الفكرة العامة ومعاني المفردات والتدقيق في قواعد الإملاء والهمزات والألف اللينة.';
  }
  if (subjectKey === 'islamic' || subjectKey === 'g5_islamic') {
    return 'احرص على التمييز بين حفظ النص القرآني أو الحديث الشريف بدقة وبين فهم معاني الكلمات والحكم المستنبط في السؤال.';
  }
  if (subjectKey === 'g5_social') {
    return 'احرص على ربط كل معلومة بالخريطة ورقم الصفحة في كتاب الخامس، والتمييز بين الدول المجاورة والجهات الأربع، والأقسام التضاريسية ونسبها، والمدن التاريخية وحكامها.';
  }
  if (subjectKey === 'biology') {
    return 'انتبه لكتابة الاسم العلمي بصيغة التسمية الثنائية الصحيحة (الحرف الأول من الجنس كبيراً، والنوع صغيراً) والتمييز بين التراكيب المتشابهة في الممالك الخمس.';
  }
  return 'اربط التعريف بالسبب أو النتيجة وتجنب الخلط بين أسماء المواقع والأزمنة والشخصيات المتقاربة.';
}

// -------------------------------------------------------------
// الحلّال الديناميكي بأرقام الطالب (الرياضيات - الفيزياء - الكيمياء)
// -------------------------------------------------------------
function trySolveDynamicProblem(query, subjectKey, lessonId) {
  const qNorm = toEnglishDigits(query || '').replace(/٫/g,'.').trim();
  const qClean = normalizeArabicSearchText(qNorm);

  if (subjectKey === 'math') {
    // 1) متباينة خطية مع خط الأعداد
    const ineqClean = qNorm
      .replace(/س/g, 'x')
      .replace(/≥/g, '>=')
      .replace(/≤/g, '<=')
      .replace(/\s+/g, '');
    const ineqM = ineqClean.match(/([+-]?\d*(?:\.\d+)?)x([+-]\d+(?:\.\d+)?)?(>=|<=|>|<)([+-]?\d+(?:\.\d+)?)/i);
    if (ineqM) {
      const aRaw = ineqM[1];
      const a = (aRaw === '' || aRaw === '+') ? 1 : (aRaw === '-' ? -1 : parseFloat(aRaw));
      const b = ineqM[2] ? parseFloat(ineqM[2]) : 0;
      let op = ineqM[3];
      const c = parseFloat(ineqM[4]);
      if (Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) && a !== 0) {
        const rhs = c - b;
        const flipped = a < 0;
        const flipMap = { '>': '<', '<': '>', '>=': '<=', '<=': '>=' };
        const finalOp = flipped ? flipMap[op] : op;
        const xVal = rhs / a;
        const steps = [];
        if (b !== 0) {
          steps.push({
            title: 'فصل الحد الثابت',
            body: `<span dir="ltr" class="phy-formula">${fmtTutorNum(a)}x ${op} ${fmtTutorNum(c)} ${b > 0 ? '-' : '+'} ${fmtTutorNum(Math.abs(b))} ➔ ${fmtTutorNum(a)}x ${op} ${fmtTutorNum(rhs)}</span>`,
            why: 'نضيف النظير الجمعي للعدد الثابت (ننقله للطرف الآخر بعكس الإشارة).'
          });
        }
        if (a !== 1) {
          steps.push({
            title: flipped ? 'القسمة على سالب وعكس رمز التباين' : 'القسمة على معامل x',
            body: `<span dir="ltr" class="phy-formula">x ${finalOp} ${fmtTutorNum(xVal)}</span>`,
            why: flipped
              ? `لأننا قسمنا على عدد سالب (${fmtTutorNum(a)}) نعكس رمز التباين من (${op}) إلى (${finalOp}).`
              : `نقسم الطرفين على العدد الموجب (${fmtTutorNum(a)}) فيبقى اتجاه التباين كما هو.`
          });
        } else {
          steps.push({
            title: 'قراءة مجموعة الحل والتمثيل على خط الأعداد',
            body: `<span dir="ltr" class="phy-formula">x ${finalOp} ${fmtTutorNum(xVal)}</span>`,
            why: (finalOp.includes('='))
              ? 'وجود المساواة يعني أن الدائرة على مستقيم الأعداد تكون مغلقة (●) والعدد داخل في الحل.'
              : 'عدم وجود المساواة يعني أن الدائرة على مستقيم الأعداد تكون مفتوحة (○).'
          });
        }
        const finalExpr = `x ${finalOp} ${fmtTutorNum(xVal)}`;
        const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 8, lessonId, query: `متباينة ${finalExpr}`, content: `مستقيم الأعداد متباينة ${finalExpr}` }) : [];
        return {
          content: `📏 **حل المتباينة وتمثيلها على مستقيم الأعداد:**\n\n✅ **الحل النهائي:** <span dir="ltr" class="phy-formula">${finalExpr}</span>`,
          sources: [{ page: 104, heading: 'المتباينات الجبرية في R' }],
          diagrams: resolved,
          meta: {
            subjectKey: 'math',
            steps,
            ruleBox: 'الضرب أو القسمة على عدد سالب يعكس اتجاه المتباينة دائماً.',
            mistakeBox: detectCommonMistakeForTopic('math', 'متباينة')
          }
        };
      }
    }

    // 2) تحليل فرق بين مربعين مثل x^2 - 49 أو 4x² - 9
    const dosClean = qNorm.replace(/س/g, 'x').replace(/²/g, '^2').replace(/\s+/g, '');
    const dosM = dosClean.match(/(\d*)x\^2-(\d+)/i);
    if (dosM && !qClean.includes('مجموع')) {
      const aCoef = dosM[1] ? parseInt(dosM[1], 10) : 1;
      const bNum = parseInt(dosM[2], 10);
      const sqA = Math.sqrt(aCoef);
      const sqB = Math.sqrt(bNum);
      if (Number.isInteger(sqA) && Number.isInteger(sqB)) {
        const termA = sqA === 1 ? 'x' : `${sqA}x`;
        return {
          content: `🧩 **تحليل المقدار بالفرق بين مربعين:**\n\n✅ <span dir="ltr" class="phy-formula">${aCoef === 1 ? '' : aCoef}x² - ${bNum} = (${termA} - ${sqB})(${termA} + ${sqB})</span>`,
          sources: [{ page: 78, heading: 'تحليل المقادير الجبرية' }],
          meta: {
            subjectKey: 'math',
            steps: [
              { title: 'إيجاد الجذر التربيعي للحدين', body: `<span dir="ltr" class="phy-formula">√(${aCoef === 1 ? '' : aCoef}x²) = ${termA}  ,  √${bNum} = ${sqB}</span>`, why: 'كلا الحدين مربع كامل وبينهما إشارة طرح (-).' },
              { title: 'فتح قوسين متعاكسين بالإشارة', body: `<span dir="ltr" class="phy-formula">(${termA} - ${sqB})(${termA} + ${sqB})</span>`, why: 'نطبق القاعدة الذهبية: a² - b² = (a - b)(a + b).' }
            ],
            ruleBox: 'a² - b² = (a - b)(a + b)',
            mistakeBox: detectCommonMistakeForTopic('math', 'فرق بين مربعين')
          }
        };
      }
    }
  }

  if (subjectKey === 'chemistry') {
    const wantsDist = qClean.includes('توزيع') || qClean.includes('بنيه') || qClean.includes('غلاف') || qClean.includes('مدار') || qClean.includes('ارسم') || qClean.includes('عدد ذري') || qClean.includes('ايون');
    if (wantsDist) {
      const zMatch = qNorm.match(/(?:=|العدد\s*الذري|ذري|z)\s*(\d{1,2})/i) || qNorm.match(/\b(\d{1,2})\b/);
      const Z = zMatch ? parseInt(zMatch[1], 10) : 0;
      if (Z >= 1 && Z <= 20) {
        const ELEMENTS = [
          null,
          ['H', 'الهيدروجين'], ['He', 'الهيليوم'], ['Li', 'الليثيوم'], ['Be', 'البيريليوم'], ['B', 'البورون'],
          ['C', 'الكربون'], ['N', 'النتروجين'], ['O', 'الأوكسجين'], ['F', 'الفلور'], ['Ne', 'النيون'],
          ['Na', 'الصوديوم'], ['Mg', 'المغنيسيوم'], ['Al', 'الألمنيوم'], ['Si', 'السيليكون'], ['P', 'الفسفور'],
          ['S', 'الكبريت'], ['Cl', 'الكلور'], ['Ar', 'الآركون'], ['K', 'البوتاسيوم'], ['Ca', 'الكالسيوم']
        ];
        const [sym, arName] = ELEMENTS[Z];
        const caps = [2, 8, 8, 2];
        const shellNames = ['K', 'L', 'M', 'N'];
        let rem = Z;
        const shells = [];
        for (let i = 0; i < caps.length && rem > 0; i++) {
          const take = Math.min(rem, caps[i]);
          shells.push(take);
          rem -= take;
        }
        const valence = shells[shells.length - 1];
        const isFirstShellOnly = shells.length === 1;
        let ionDesc = 'ذرة مستقرة مشبعة (لا تفقد ولا تكتسب)';
        let ionSym = `${sym} (متعادل)`;
        if (isFirstShellOnly) {
          if (Z === 1) { ionDesc = 'يميل للفقد أو المشاركة بـ 1 إلكترون (H⁺)'; ionSym = 'H⁺'; }
        } else if (valence >= 1 && valence <= 3) {
          ionDesc = `يفقد ${valence} إلكترون من غلافه الخارجي ليصبح أيوناً موجباً`;
          ionSym = `${sym}${valence === 1 ? '⁺' : `+${valence}`}`;
        } else if (valence >= 5 && valence <= 7) {
          const gain = 8 - valence;
          ionDesc = `يكتسب ${gain} إلكترون لإشباع غلافه الخارجي بالثمانية ليصبح أيوناً سالباً`;
          ionSym = `${sym}${gain === 1 ? '⁻' : `-${gain}`}`;
        } else if (valence === 4) {
          ionDesc = 'يميل للمشاركة التساهمية بـ 4 إلكترونات للوصول للاستقرار';
        }
        const shellLine = shells.map((c, idx) => `${shellNames[idx]} = ${c}`).join(' ، ');
        const contentStr = `🧪 **التوزيع الإلكتروني لعنصر ${arName} (${sym} , Z = ${Z}):**\n\n` +
          `• **الأغلفة:** <span dir="ltr" class="phy-formula">${shellLine}</span>\n` +
          `• **إلكترونات التكافؤ (الغلاف الأخير):** ${valence}\n` +
          `• **السلوك الكيميائي وتكوّن الأيون:** ${ionDesc} (<span dir="ltr" class="phy-formula">${ionSym}</span>)`;
        const resolved = window.InlineDiagramEngine ? window.InlineDiagramEngine.resolveForTutor({ currId: 10, lessonId, query: `${sym} = ${Z} ${query}`, content: contentStr }) : [];
        return {
          content: contentStr,
          sources: [{ page: 8, heading: 'البناء الذري وتكوين الأيونات' }],
          diagrams: resolved,
          meta: {
            subjectKey: 'chemistry',
            steps: [
              { title: 'تعبئة الأغلفة بالترتيب', body: `<span dir="ltr" class="phy-formula">${shellLine}</span>`, why: 'الغلاف الأول K يتسع لـ 2، الثاني L لـ 8، والثالث M لـ 8 (في العناصر 1–20).' },
              { title: 'قراءة الغلاف الخارجي وتحديد الأيون', body: `${ionDesc} ➔ <span dir="ltr" class="phy-formula">${ionSym}</span>`, why: 'تسعى الذرة لإشباع غلافها الأخير بـ 8 إلكترونات (أو 2 للهيدروجين والليثيوم).' }
            ],
            mistakeBox: detectCommonMistakeForTopic('chemistry', 'توزيع')
          }
        };
      }
    }
  }

  return null;
}

// -------------------------------------------------------------
// تكييف أي إجابة محلية بحسب مستوى الشرح المختار في الواجهة
// -------------------------------------------------------------
function adaptAnswerByLevel(result, level, ctx = {}) {
  if (!result || typeof result !== 'object') return result;
  const out = { ...result, meta: { ...(result.meta || {}) } };
  const subjectKey = out.meta.subjectKey || getCurrentTutorSubjectKey();
  out.meta.subjectKey = subjectKey;

  if (out.meta.uncertain || !level || level === 'standard') return out;
  if (out.meta.direct && level === 'simple' && !out.content.startsWith('**حل تمرين')) {
    out.content = out.content.split('\n')[0];
    return out;
  }
  if (out.meta.direct && level === 'deep') {
    if (out.meta.vocabulary) out.meta.hintBox = 'استمع إلى الكلمة ثم استخدمها في جملة من إنشائك.';
    return out;
  }

  const plainLines = String(out.content || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);

  if (level === 'simple') {
    if (!out.meta.hintBox && plainLines.length > 1) {
      const summaryLine = plainLines.find(l => !l.startsWith('📌') && !l.startsWith('🎯')) || plainLines[0];
      out.meta.hintBox = summaryLine.replace(/\*\*/g, '');
    }
    if (!out.meta.mistakeBox) {
      out.meta.mistakeBox = detectCommonMistakeForTopic(subjectKey, `${ctx.query || ''} ${out.content || ''}`);
    }
    return out;
  }

  if (level === 'step_by_step') {
    out.meta.progressive = true;
    if (!Array.isArray(out.meta.steps) || out.meta.steps.length === 0) {
      const stepLines = plainLines.filter(l => !l.startsWith('📌') && !l.startsWith('أهلاً بك'));
      if (stepLines.length >= 2) {
        out.meta.steps = stepLines.slice(0, 6).map((ln, idx) => ({
          title: `نقطة ${idx + 1}`,
          body: ln.replace(/^[•\d.\-]+\s*/, ''),
          why: ''
        }));
        out.content = plainLines[0] || '🪜 **إليك الشرح متدرجاً خطوة بخطوة:**';
      }
    }
    return out;
  }

  if (level === 'deep') {
    const matchedRule = findMatchingRuleForContext(subjectKey, `${ctx.query || ''} ${out.content || ''}`);
    if (matchedRule && !out.meta.ruleBox) {
      out.meta.ruleBox = `${matchedRule.title} — ${matchedRule.summary || ''}`;
    }
    if (!out.meta.mistakeBox) {
      out.meta.mistakeBox = detectCommonMistakeForTopic(subjectKey, `${ctx.query || ''} ${out.content || ''}`);
    }
    if (ctx.allowExternal && matchedRule && matchedRule.details) {
      out.content += `\n\n🔬 **توسّع وإثراء علمي من المنهج:**\n${matchedRule.details.split('\n').slice(0, 3).join('\n')}`;
    }
    return out;
  }

  return out;
}

// -------------------------------------------------------------
// تحليل وتفكيك حلول التمارين إلى خطوات مبسطة مع "لماذا؟"
// -------------------------------------------------------------
function explainMathStepTransition(line) {
  const step = toEnglishDigits(line || '');
  const division = step.match(/(-?\d+)\s*\/\s*(-?\d+)\s*=\s*(-?\d+)(?!\d|\.\d|\s*\/)/);
  if (division) {
    const [, numerator, denominator, result] = division;
    if (Number(denominator) !== 0 && Number(numerator) / Number(denominator) === Number(result)) {
      return `قسمة ${numerator} على ${denominator} تساوي ${result}.`;
    }
  }
  if (/نوحد المقامات|نوحّد المقامات|المضاعف المشترك الأصغر/.test(step)) {
    return 'نحوّل الكسور إلى كسور مكافئة لها مقام مشترك حتى نستطيع جمعها أو طرحها.';
  }
  const sum = step.match(/(-?\d+)\s*\/\s*(\d+)\s*([+−-])\s*(\d+)\s*\/\s*(\d+)\s*=\s*(-?\d+)\s*\/\s*(\d+)/);
  if (sum) {
    const [, left, denominator, operation, right, otherDenominator, result, resultDenominator] = sum;
    const isAddition = operation === '+';
    const expected = Number(left) + (isAddition ? Number(right) : -Number(right));
    if (Number(denominator) > 0 && denominator === otherDenominator && denominator === resultDenominator && expected === Number(result)) {
      return isAddition ? 'نجمع البسطين ونُبقي المقام المشترك.' : 'نطرح البسط الثاني من الأول ونُبقي المقام المشترك.';
    }
  }
  return '';
}

function englishExerciseReference(chunk, ex, index) {
  const raw = String(ex.num || '');
  const pages = raw.match(/\(Pages?\s+(\d+)(?:\s*[-–]\s*(\d+))?\)/i);
  const number = raw.replace(/\(Pages?[^)]*\)/i, '').replace(/^(Exercise|Student Book)\s*/i, '')
    .replace(/Topic /i, 'الموضوع ').replace(/\s*&\s*/g, ' و').replace(/,\s*/g, '، ').trim();
  const identifier = number || index + 1;
  const title = 'التمرين ' + identifier;
  const page = Number(pages?.[1] || chunk.activity_book_page || chunk.page || chunk.page_number);
  const book = chunk.is_activity_book ? 'كراس النشاط' : 'كتاب الطالب';
  const range = pages?.[2] ? 'من ص ' + page + ' إلى ' + pages[2] : 'ص ' + page;
  return { title, identifier, page, heading: title, label: page ? book + '، ' + range : book };
}

function englishExerciseGuidance(ex, question) {
  const instruction = String(ex.title || '');
  if (/\bin common\b/i.test(instruction + ' ' + question)) {
    const different = /\b(?:not|don['’]t)\b/i.test(question);
    return 'اكتب اسم كل شخصية في عمود، وقارن العمر والبلد واللغات والخبرات. ' +
      (different ? 'انتبه للنفي واختر الصفوف التي تختلف فيها المعلومات.' : 'ابحث عن معلومة تنطبق على جميع الشخصيات.');
  }
  if (/\blisten\b/i.test(instruction)) return 'اقرأ المطلوب قبل الاستماع، ثم ركّز على الكلمات التي تجيب عنه وأعد الاستماع للتحقق.';
  if (/\b(?:read|passage|story|interview|article)\b/i.test(instruction)) {
    return 'حدّد الكلمة الأساسية في السؤال، وابحث عنها أو عن مرادفها في النص. اقرأ الجملة المحيطة بها لتحدّد الإجابة.';
  }
  if (/\bmatch(?:ing)?\b/i.test(instruction)) return 'ابدأ بالزوج الذي تتأكد من معناه، ثم قارن الخيارات المتبقية واحداً واحداً.';
  if (/\b(?:complete|fill|choose|gap|brackets)\b/i.test(instruction)) {
    return 'اقرأ الجملة كاملة وحدّد ما ينقصها. جرّب كل اختيار في موضعه وتحقق من المعنى والصيغة.';
  }
  if (/\b(?:write|describe|conversation)\b/i.test(instruction)) return 'حدّد ما يُطلب منك التعبير عنه، واجمع الكلمات المناسبة ثم صغ جملة قصيرة وراجعها.';
  return 'حدّد المطلوب في تعليمات التمرين، ثم استعن بالمثال أو بالمقطع المرتبط بالسؤال في الدرس.';
}

function analyzeSolutionSteps(subjectKey, qObj, ex, chunk, lesson) {
  const qText = String((qObj && qObj.q) || '').trim();
  const aText = String((qObj && qObj.a) || '').trim();
  const contextText = `${(lesson && lesson.title) || ''} ${(ex && ex.title) || ''} ${qText} ${aText}`;
  if (subjectKey === 'english') {
    const rule = findMatchingRuleForContext(subjectKey, ex.title);
    const steps = aText.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
      .map((body, i) => ({ title: 'جزء الإجابة ' + (i + 1), body }));
    return {
      ruleText: rule ? rule.title + ' — ' + (rule.summary || '') : '',
      steps,
      hintText: englishExerciseGuidance(ex, qText),
      mistakeBox: ''
    };
  }
  const matchedRule = findMatchingRuleForContext(subjectKey, contextText);
  const mistakeBox = detectCommonMistakeForTopic(subjectKey, contextText);

  const ruleText = matchedRule
    ? `${matchedRule.title} (ص ${matchedRule.page || (chunk && chunk.page) || 1}): ${matchedRule.summary || ''}`
    : ((ex && ex.title) ? `موضوع التمرين: ${ex.title}` : `درس: ${(lesson && lesson.title) || 'المنهج'}`);

  // تقسيم الحل النموذجي إلى خطوات منظمة
  let rawSteps = aText
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(s => s && s !== 'الحل:' && s !== 'الحل');

  if (rawSteps.length <= 1 && aText.includes('=')) {
    const parts = aText.split('=').map(s => s.trim()).filter(Boolean);
    if (parts.length > 2) {
      rawSteps = parts.map((p, idx) => (idx === 0 ? p : `= ${p}`));
    }
  } else if (rawSteps.length <= 1 && aText.includes('؛')) {
    rawSteps = aText.split('؛').map(s => s.trim()).filter(Boolean);
  }

  let steps = [];
  if (subjectKey === 'math') {
    if (rawSteps.length === 0) {
      steps = [{ title: 'تحديد المطلوب', body: qText, why: 'نقرأ المسألة جيداً لنحدد القاعدة المناسبة.' }];
    } else {
      steps = rawSteps.map((st, idx) => {
        const cleanSt = st.replace(/^(الحل\s*:?\s*)/, '').trim();
        const isLast = idx === rawSteps.length - 1;
        let title = `الخطوة ${idx + 1}`;
        if (isLast && rawSteps.length > 1) title = 'التبسيط والنتيجة النهائية';
        return {
          title,
          body: cleanSt,
          why: explainMathStepTransition(cleanSt)
        };
      });
    }
  } else if (subjectKey === 'physics') {
    steps = rawSteps.map((st, idx) => {
      const cleanSt = st.replace(/^(الحل\s*:?\s*)/, '').trim();
      let title = `الخطوة ${idx + 1}`;
      let why = 'تطبيق مباشر للقانون الفيزيائي مع المحافظة على وحدة القياس.';
      if (cleanSt.includes('المعطيات') || (idx === 0 && rawSteps.length > 2)) {
        title = 'استخراج المعطيات والقانون';
        why = 'نحدد الكميات المعطاة في السؤال ونكتب القانون الفيزيائي المناسب.';
      } else if (idx === rawSteps.length - 1) {
        title = 'الناتج النهائي ووحدة القياس';
        why = 'نحسب القيمة العددية النهائية ونتأكد من كتابة وحدة القياس المعتمدة.';
      }
      return { title, body: cleanSt, why };
    });
  } else if (subjectKey === 'chemistry') {
    steps = rawSteps.map((st, idx) => ({
      title: idx === 0 ? 'الفكرة الأساسية للحل' : (idx === rawSteps.length - 1 ? 'النتيجة الكيميائية النهائية' : `الخطوة ${idx + 1}`),
      body: st,
      why: 'نربط بين العدد الذري / الصيغة الكيميائية وقاعدة التكافؤ أو التفاعل في الفصل.'
    }));
  } else if (subjectKey === 'arabic') {
    steps = rawSteps.map((st, idx) => ({
      title: `البيان النحوي / اللغوي ${idx + 1}`,
      body: st,
      why: 'نحدد موقع الكلمة أو نوع الأسلوب أولاً ثم نطبق علامة الإعراب أو القاعدة الإملائية المناسبة.'
    }));
  } else {
    steps = rawSteps.map((st, idx) => ({
      title: `نقطة الفهم ${idx + 1}`,
      body: st,
      why: 'نركز على الفكرة المفتاحية والربط بالسبب أو التعليل الوارد في الكتاب.'
    }));
  }

  // بناء التلميح دون كشف الجواب النهائي
  let hintText = '';
  if (subjectKey === 'math') {
    if (contextText.includes('جمع') && (qText.includes('x') || qText.includes('y') || qText.includes('z'))) {
      hintText = 'ابدأ بوضع كل حدّين لهما نفس الحروف ونفس الأسس تماماً داخل قوس واحد، ثم اجمع الأرقام (المعاملات) أمامهما فقط واترك الحروف والأسس كما هي.';
    } else if (contextText.includes('فيثاغورس')) {
      hintText = 'حدّد أولاً هل المطلوب هو الوتر (تجمع مربعي الضلعين) أم أحد الضلعين القائمين (تطرح مربع الضلع المعلوم من مربع الوتر)، ثم خذ الجذر التربيعي.';
    } else if (contextText.includes('متباين')) {
      hintText = 'اعزل المتغير تماماً كما في المعادلات، وتنبّه: إذا ضربت أو قسمت على عدد سالب فعليك عكس رمز التباين.';
    } else if (matchedRule && matchedRule.summary) {
      hintText = `استخدم قاعدة «${matchedRule.title}»: ${matchedRule.summary}`;
    } else {
      hintText = 'ابدأ بترتيب المعطيات وتحديد العملية المطلوبة (تجميع، تحليل، أو تعويض في القانون) خطوةً قبل الحساب النهائي.';
    }
  } else if (subjectKey === 'physics') {
    hintText = matchedRule && matchedRule.summary
      ? `استخرج المعطيات بالوحدات الدولية (SI)، ثم طبّق: ${matchedRule.summary}`
      : 'اكتب المعطيات والرموز على الهامش، واختر القانون الذي يربط المعطيات بالمجهول قبل التعويض.';
  } else if (subjectKey === 'chemistry') {
    hintText = matchedRule && matchedRule.summary
      ? `اعتمد على: ${matchedRule.summary}`
      : 'ابدأ بتحديد العدد الذري أو نوع التفاعل / الصيغة، ثم طبّق القاعدة العلمية الخاصة بالفصل.';
  } else if (subjectKey === 'arabic') {
    hintText = 'حدّد نوع الجملة (اسمية أم فعلية) وموقع الكلمة في المعنى قبل تطبيق الحركة الإعرابية أو القاعدة.';
  } else {
    hintText = matchedRule && matchedRule.summary
      ? `مفتاح الإجابة يرتبط بـ: ${matchedRule.summary}`
      : `تذكّر الفقرة الرئيسية في درس «${(lesson && lesson.title) || ''}» وابحث عن الكلمات المفتاحية في السؤال.`;
  }

  return { ruleText, steps, hintText, mistakeBox };
}

function askTutorForExercise(chunkIdx, exIdx, qIdx, mode = 'simplify') {
  const ctx = window.__currentStudyContext;
  if (!ctx || !Array.isArray(ctx.chunks)) return;
  const chunk = ctx.chunks[chunkIdx];
  const ex = chunk && Array.isArray(chunk.exercises) ? chunk.exercises[exIdx] : null;
  const qObj = ex && Array.isArray(ex.questions) ? ex.questions[qIdx] : null;
  if (!qObj) return;

  ensureAiPanelVisible();
  const chatMessages = document.getElementById('chatMessages');
  if (!chatMessages) return;

  const subjectKey = getCurrentTutorSubjectKey();
  const ref = subjectKey === 'english' ? englishExerciseReference(chunk, ex, exIdx) : null;
  const exNum = ref?.title || (typeof formatExerciseNumDisplay === 'function' ? formatExerciseNumDisplay(ex.num) : ex.num) || 'تمرين ' + (exIdx + 1);
  const pageNum = chunk.activity_book_page || chunk.page || chunk.page_number || 1;
  const source = ref || { page: pageNum, heading: ex.title || exNum };
  setTutorContextStrip('📌 ' + exNum + (ref ? '، ' + ref.label : ' • ص ' + pageNum));

  const modeTitle = mode === 'hint'
    ? '💡 أطلب تلميحاً قبل الحل:'
    : (mode === 'step_by_step' ? '🪜 فكّك لي خطوات هذا التمرين:' : '🤖 بسّط لي حل هذا التمرين:');

  const userDiv = document.createElement('div');
  userDiv.className = 'message user';
  userDiv.innerText = modeTitle;
  const question = document.createElement('div');
  question.dir = 'auto';
  question.textContent = qObj.q;
  userDiv.appendChild(question);
  chatMessages.appendChild(userDiv);

  const botDiv = document.createElement('div');
  botDiv.className = 'message assistant';
  chatMessages.appendChild(botDiv);

  const analysis = analyzeSolutionSteps(subjectKey, qObj, ex, chunk, ctx.lesson);

  // جلب الرسم التوضيحي إن وجد
  let diags = [];
  if (window.InlineDiagramEngine && window.InlineDiagramEngine.hasSubjectSupport && window.InlineDiagramEngine.hasSubjectSupport(ctx.currId)) {
    const d = window.InlineDiagramEngine.resolveForAnswer({
      currId: ctx.currId,
      lessonId: ctx.lesson ? ctx.lesson.id : null,
      questionText: `${ex.title || ''} ${qObj.q || ''}`,
      answerText: mode === 'hint' ? '' : (qObj.a || ''),
      explicitDiagramId: mode === 'hint' ? null : (qObj.diagram_id || null),
      context: 'tutor'
    });
    if (d) diags = [d];
  }

  const levelSelectVal = (document.getElementById('explanationLevelSelect') || {}).value || getSavedTutorExplanationLevel();
  const isProgressive = mode === 'step_by_step' || (mode !== 'hint' && levelSelectVal === 'step_by_step');

  const guidance = (typeof window.getExerciseGuidance === 'function')
    ? window.getExerciseGuidance(subjectKey || ctx.currId, ex.id, qIdx)
    : (ref && window.ENGLISH_EXERCISE_HINTS?.[ex.id]
        ? { ...window.ENGLISH_EXERCISE_HINTS[ex.id], ...(window.ENGLISH_QUESTION_HINTS?.[ex.id + ':' + qIdx] || {}) }
        : null);
  const exerciseSource = guidance?.track ? { ...source, label: source.label + '، المقطع ' + guidance.track } : source;
  if (mode === 'hint') {
    renderBotResponse(
      botDiv,
      ref ? '💡 **تلميح للتمرين ' + ref.identifier + '**' : `💡 **تلميح موجّه للتمرين (${exNum}):**\nحاول حل المسألة بنفسك باستخدام مفتاح البداية أدناه قبل كشف الحل النهائي!`,
      [exerciseSource],
      ref ? qObj.q : '',
      null,
      qObj.q,
      {
        subjectKey,
        contextKind: 'hint',
        exerciseRef: { chunkIdx, exIdx, qIdx },
        ruleBox: guidance ? null : analysis.ruleText,
        hintBox: guidance?.hint || analysis.hintText,
        nextHint: guidance?.nextHint,
        mistakeBox: guidance ? null : analysis.mistakeBox,
        skipAutoDiagram: true,
        sourceQuestion: qObj.q,
        sourceAnswer: guidance ? null : qObj.a
      }
    );
    return;
  }

  const introMsg = ref
    ? (isProgressive ? '🪜 **خطوات حل ' : '🤖 **شرح حل ') + exNum + '**'
    : isProgressive
    ? `🪜 **تفكيك الحل خطوة بخطوة (${exNum}):**\nاتبع الخطوات بالتدريج واضغط «الخطوة التالية» لتفهم كل انتقال:`
    : `🤖 **شرح مبسّط وواضح للتمرين (${exNum}):**\nإليك تفكيك الحل النموذجي مع سبب كل خطوة:`;

  renderBotResponse(
    botDiv,
    introMsg,
    [exerciseSource],
    isEnglishCurriculum(ctx.currId) ? `${qObj.q}. ${qObj.a}` : '',
    diags,
    `${qObj.q} ${qObj.a}`,
    {
      subjectKey,
      contextKind: 'exercise',
      exerciseRef: { chunkIdx, exIdx, qIdx },
      ruleBox: ref ? (guidance ? guidance.focus : analysis.ruleText) : (guidance?.focus || analysis.ruleText),
      steps: analysis.steps,
      progressive: isProgressive,
      mistakeBox: analysis.mistakeBox,
      sourceQuestion: qObj.q,
      sourceAnswer: qObj.a,
      skipAutoDiagram: diags.length === 0
    }
  );
}

function askTutorForEnglishSection(chunkIdx, sectionIdx, showExplanation = false) {
  const ctx = window.__currentStudyContext;
  if (!ctx || !isEnglishCurriculum(ctx.currId)) return;
  const chunk = ctx.chunks?.[chunkIdx];
  const section = chunk?.sections?.[sectionIdx];
  const guidance = window.ENGLISH_SECTION_HINTS?.[chunk?.id + ':' + sectionIdx];
  const chat = document.getElementById('chatMessages');
  if (!section || section.kind !== 'questions' || !guidance || !chat) return;

  ensureAiPanelVisible();
  const page = chunk.page || chunk.page_number;
  const pages = guidance.endPage ? 'من ص ' + page + ' إلى ' + guidance.endPage : 'ص ' + page;
  const label = 'كتاب الطالب، ' + pages + (guidance.track ? '، المقطع ' + guidance.track : '');
  setTutorContextStrip('📌 ' + label);
  const reply = document.createElement('div');
  reply.className = 'message assistant';
  chat.appendChild(reply);
  const content = showExplanation ? '**شرح النشاط**\n' + guidance.explanation : '**تلميح لنشاط كتاب الطالب**';
  renderBotResponse(reply, content, [{ page, label, heading: section.title }], section.text, null, section.text, {
    subjectKey: 'english',
    contextKind: showExplanation ? 'exercise' : 'hint',
    sectionRef: { chunkIdx, sectionIdx },
    hintBox: showExplanation ? '' : guidance.hint,
    nextHint: showExplanation ? '' : guidance.nextHint,
    disableFollowups: showExplanation,
    skipAutoDiagram: true
  });
}

function askTutorForChunk(chunkIdx, mode = 'simplify') {
  const ctx = window.__currentStudyContext;
  if (!ctx || !Array.isArray(ctx.chunks)) return;
  const chunk = ctx.chunks[chunkIdx];
  if (!chunk) return;

  ensureAiPanelVisible();
  const chatMessages = document.getElementById('chatMessages');
  if (!chatMessages) return;

  const subjectKey = getCurrentTutorSubjectKey();
  const heading = (subjectKey === 'english' && chunk.is_activity_book ? 'تمارين كراس النشاط' : chunk.heading) || `المقطع ${chunkIdx + 1}`;
  const pageNum = chunk.activity_book_page || chunk.page || chunk.page_number || 1;
  const chunkRef = subjectKey === 'english' && chunk.is_activity_book
    ? { page: pageNum, label: 'كراس النشاط، ص ' + pageNum, heading: 'تمارين كراس النشاط' }
    : null;
  setTutorContextStrip(chunkRef ? '📖 ' + chunkRef.label : `📖 ${heading} • ص ${pageNum}`);

  const rawText = String(chunk.content_text || chunk.text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const preview = rawText.length > 90 ? `${rawText.slice(0, 90)}...` : rawText;

  const userDiv = document.createElement('div');
  userDiv.className = 'message user';
  userDiv.innerText = `🤖 بسّط لي فقرة «${heading}» (ص ${pageNum})`;
  chatMessages.appendChild(userDiv);

  const botDiv = document.createElement('div');
  botDiv.className = 'message assistant';
  chatMessages.appendChild(botDiv);

  const sentences = String(chunk.content_text || chunk.text || '')
    .replace(/<[^>]+>/g, '\n')
    .split(/[\n.!؟؛]+/)
    .map(s => s.trim())
    .filter(s => s.length > 8);

  const steps = sentences.slice(0, 5).map((s, idx) => ({
    title: idx === 0 ? 'الفكرة الأساسية' : `نقطة مهمة ${idx + 1}`,
    body: s,
    why: ''
  }));

  const matchedRule = findMatchingRuleForContext(subjectKey, `${heading} ${preview}`);
  const levelSelectVal = (document.getElementById('explanationLevelSelect') || {}).value || getSavedTutorExplanationLevel();

  renderBotResponse(
    botDiv,
    `📖 **تبسيط فقرة «${heading}» في نقاط مركّزة:**`,
    [chunkRef || { page: pageNum, heading }],
    isEnglishCurriculum(ctx.currId) ? rawText.slice(0, 450) : '',
    null,
    `${heading} ${preview}`,
    {
      subjectKey,
      contextKind: 'chunk',
      ruleBox: matchedRule ? `${matchedRule.title}: ${matchedRule.summary || ''}` : null,
      steps: steps.length ? steps : [{ title: 'ملخص الفقرة', body: rawText, why: '' }],
      progressive: levelSelectVal === 'step_by_step',
      mistakeBox: subjectKey === 'english' ? '' : detectCommonMistakeForTopic(subjectKey, `${heading} ${rawText}`)
    }
  );
}

function askTutorAboutSelection(selectedText, chunkIdx = 0) {
  const cleanSel = String(selectedText || '').trim();
  if (!cleanSel) return;

  ensureAiPanelVisible();
  const chatMessages = document.getElementById('chatMessages');
  if (!chatMessages) return;

  const ctx = window.__currentStudyContext || {};
  const chunk = (ctx.chunks && ctx.chunks[chunkIdx]) || null;
  const pageNum = (chunk && (chunk.activity_book_page || chunk.page || chunk.page_number)) || 1;
  const subjectKey = getCurrentTutorSubjectKey();
  setTutorContextStrip(`🔍 شرح التحديد: ${cleanSel.slice(0, 32)}${cleanSel.length > 32 ? '...' : ''}`);

  const userDiv = document.createElement('div');
  userDiv.className = 'message user';
  userDiv.innerText = `🤖 اشرح لي هذا الجزء المحدد من الدرس:\n«${cleanSel}»`;
  chatMessages.appendChild(userDiv);

  const botDiv = document.createElement('div');
  botDiv.className = 'message assistant';
  chatMessages.appendChild(botDiv);

  const levelSelectVal = (document.getElementById('explanationLevelSelect') || {}).value || getSavedTutorExplanationLevel();
  const allowExternal = Boolean((document.getElementById('allowExternalCheck') || {}).checked);

  // محاولة الحل أو المطابقة المباشرة عبر محرك المادة
  let directAns = TutorDirect.resolve(cleanSel, appData.currentLessonId);
  // نص الكتاب المحدد ليس سؤالاً: لا نعرض امتناع الحساب بل نكمل الشرح
  if (directAns?.meta?.uncertain && [7, 8, 502].includes(Number(appData.currentCurriculumId))) directAns = null;
  const dynAns = directAns || trySolveDynamicProblem(cleanSel, subjectKey, appData.currentLessonId);
  if (dynAns) {
    const adapted = adaptAnswerByLevel(dynAns, levelSelectVal, { query: cleanSel, allowExternal });
    renderBotResponse(botDiv, adapted.content, adapted.sources, adapted.speakText, adapted.diagrams || null, cleanSel, adapted.meta || {});
    return;
  }

  const matchedRule = findMatchingRuleForContext(subjectKey, cleanSel);
  if (matchedRule) {
    renderBotResponse(
      botDiv,
      `📌 **شرح المفهوم المحدد (${matchedRule.title}):**\n\n${matchedRule.summary || ''}\n\n${matchedRule.details ? matchedRule.details.split('\n').slice(0, 4).join('\n') : ''}`,
      [{ page: matchedRule.page || pageNum, heading: matchedRule.category || matchedRule.title }],
      '',
      null,
      cleanSel,
      {
        subjectKey,
        ruleBox: matchedRule.title,
        mistakeBox: detectCommonMistakeForTopic(subjectKey, cleanSel)
      }
    );
    return;
  }

  // مطابقة داخل التمارين أو مقاطع الدرس الحالي
  if (chunk && Array.isArray(chunk.exercises)) {
    for (let eIdx = 0; eIdx < chunk.exercises.length; eIdx++) {
      const ex = chunk.exercises[eIdx];
      const qIdx = (ex.questions || []).findIndex(q => (q.q && q.q.includes(cleanSel)) || (q.a && q.a.includes(cleanSel)));
      if (qIdx !== -1) {
        const ref = subjectKey === 'english' ? englishExerciseReference(chunk, ex, eIdx) : null;
        const analysis = analyzeSolutionSteps(subjectKey, ex.questions[qIdx], ex, chunk, ctx.lesson);
        renderBotResponse(
          botDiv,
          ref ? '🤖 **توضيح الجزء المحدد من ' + ref.title + '**' : `🤖 **توضيح الجزء المحدد ضمن التمرين (${ex.num || ex.title || ''}):**`,
          [ref || { page: pageNum, heading: ex.title || 'تمرين الدرس' }],
          '',
          null,
          cleanSel,
          {
            subjectKey,
            ruleBox: analysis.ruleText,
            steps: analysis.steps,
            progressive: levelSelectVal === 'step_by_step',
            mistakeBox: analysis.mistakeBox
          }
        );
        return;
      }
    }
  }

  const rawAns = _generateLocalAnswerRaw(cleanSel, appData.currentLessonId);
  const isGenericFallback = rawAns?.meta?.uncertain || rawAns && rawAns.content && (rawAns.content.includes('تم فحص استفسارك') || rawAns.content.includes('أهلاً بك!'));
  if (!isGenericFallback) {
    const adapted = adaptAnswerByLevel(rawAns, levelSelectVal, { query: cleanSel, allowExternal });
    renderBotResponse(botDiv, adapted.content, adapted.sources, adapted.speakText, adapted.diagrams || null, cleanSel, adapted.meta || {});
    return;
  }

  renderBotResponse(
    botDiv,
    `🔍 **توضيح العبارة المحددة من الدرس:**\n«${cleanSel}»\n\n• وردت هذه العبارة في **${(chunk && chunk.heading) || (ctx.lesson && ctx.lesson.title) || 'الدرس الحالي'}** لتوضيح نقطة أساسية من المنهج.\n• إذا أردت، اكتب سؤالاً محدداً حول كلمة أو رمز فيها وسأفصّله لك فوراً.`,
    [{ page: pageNum, heading: (chunk && chunk.heading) || 'الدرس الحالي' }],
    '',
    null,
    cleanSel,
    {
      subjectKey,
      hintBox: detectCommonMistakeForTopic(subjectKey, `${cleanSel} ${(chunk && chunk.heading) || ''}`)
    }
  );
}

// التحكم بالخطوات المتدرجة (Stepper)
function advanceTutorStepper(stepperId, direction = 1) {
  const wrap = document.getElementById(stepperId);
  if (!wrap) return;
  const total = Number(wrap.dataset.totalCount);
  const current = Number(wrap.dataset.visibleCount);
  const visible = Math.min(total, Math.max(1, current + direction));
  if (visible === current) return;
  updateTutorSteps(wrap, visible);
  scrollTutorTo(wrap.querySelector(`[data-step-index="${visible - 1}"]`));
}

function updateTutorSteps(wrap, visible) {
  const total = Number(wrap.dataset.totalCount);
  wrap.dataset.visibleCount = String(visible);
  wrap.querySelectorAll('.tutor-step-item').forEach((item, index) => {
    item.classList.toggle('is-locked', index >= visible);
  });
  const next = wrap.querySelector('.tutor-step-next-btn');
  next.setAttribute('aria-disabled', String(visible === total));
  next.textContent = visible === total ? 'اكتملت الخطوات' : `التالي (${visible + 1} من ${total})`;
  wrap.querySelector('.tutor-step-prev-btn').setAttribute('aria-disabled', String(visible === 1));
  wrap.querySelector('.tutor-step-all-btn').setAttribute('aria-disabled', String(visible === total));
}

function revealAllTutorSteps(stepperId) {
  const wrap = document.getElementById(stepperId);
  if (!wrap) return;
  const total = Number(wrap.dataset.totalCount);
  const visible = Number(wrap.dataset.visibleCount);
  if (visible >= total) return;
  const chat = document.getElementById('chatMessages');
  const anchor = wrap.querySelector(`[data-step-index="${visible - 1}"]`);
  const before = anchor.getBoundingClientRect().top;
  updateTutorSteps(wrap, total);
  chat.scrollTop += anchor.getBoundingClientRect().top - before;
}

// توليد اختبار مصغر تفاعلي للمتابعة
async function buildQuickMiniQuizForContext(ctx) {
  const current = () => ctx.currId === Number(appData.currentCurriculumId) &&
    ctx.lessonId === appData.currentLessonId && ctx.chapterId === window.__currentStudyContext?.chapter?.id;
  if (!current()) return null;
  const vocabulary = TutorDirect.vocabularyQuiz(ctx);
  if (vocabulary) return vocabulary;
  const [ready] = await Promise.all([
    CurriculumLoader.ensureModuleLoaded('quiz_builder'),
    CurriculumLoader.ensureQuizzesLoaded({ silent: true })
  ]);
  return ready && current() ? window.CustomQuizBuilder.quickQuestion({...ctx, query:ctx.meta?.topic || ctx.query}) : null;
}

function handleTutorMiniQuizAnswer(quizId, selectedIdx, btnEl) {
  const quiz = window.__tutorSessionState && window.__tutorSessionState.quizzesById ? window.__tutorSessionState.quizzesById[quizId] : null;
  const wrap = document.getElementById(`tutorMiniQuiz_${quizId}`);
  const reveal = document.getElementById(`tutorMiniQuizReveal_${quizId}`);
  if (!quiz || !wrap) return;

  const buttons = wrap.querySelectorAll('.tutor-mini-quiz-opt');
  const correctIndex = Number(quiz.correct);
  const isRight = Number(selectedIdx) === correctIndex;
  buttons.forEach((button, index) => {
    button.disabled = true;
    const isAnswer = index === correctIndex;
    const isWrong = index === Number(selectedIdx) && !isRight;
    button.classList.toggle('is-correct', isAnswer);
    button.classList.toggle('is-wrong', isWrong);
    button.querySelector('.tutor-mini-quiz-mark').textContent = isAnswer ? '✓ ' : isWrong ? '✗ ' : '';
  });

  if (reveal) {
    const result = isRight ? '✓ إجابة صحيحة.' : '✗ إجابة غير صحيحة.';
    const answer = isRight ? '' : ' الإجابة الصحيحة هي ' + quiz.options[correctIndex] + '.';
    reveal.classList.toggle('is-wrong', !isRight);
    reveal.innerHTML = formatTutorRichText(result + answer + (quiz.explanation ? ' ' + quiz.explanation : ''));
    scrollTutorTo(reveal);
  }
}

async function triggerTutorFollowup(ctxId, action, typedLabel = null) {
  const savedCtx = window.__tutorSessionState && window.__tutorSessionState.contextsById ? window.__tutorSessionState.contextsById[ctxId] : null;
  if (!savedCtx || savedCtx.currId !== Number(appData.currentCurriculumId) ||
      savedCtx.lessonId !== appData.currentLessonId) return;
  const topicMeta = {vocabulary:savedCtx.meta?.vocabulary, topic:savedCtx.meta?.topic};

  ensureAiPanelVisible();
  const chatMessages = document.getElementById('chatMessages');
  if (!chatMessages) return;

  const actionLabels = {
    simplify_more: '🔍 بسّط هذا الشرح أكثر',
    step_by_step: '🪜 اعرضها لي خطوة بخطوة بالتدريج',
    common_mistakes: '⚠️ ما الأخطاء الشائعة التي يجب أن أنتبه منها هنا؟',
    summarize: '📝 لخّص لي هذا الشرح في نقاط سريعة للحفظ',
    quick_quiz: '❓ اختبرني بسؤال سريع على هذا الموضوع'
  };

  const userDiv = document.createElement('div');
  userDiv.className = 'message user';
  userDiv.innerText = typedLabel || actionLabels[action] || 'متابعة الشرح';
  chatMessages.appendChild(userDiv);

  const botDiv = document.createElement('div');
  botDiv.className = 'message assistant';
  chatMessages.appendChild(botDiv);

  const subjectKey = savedCtx.subjectKey || getCurrentTutorSubjectKey();

  if (action === 'quick_quiz') {
    let miniQuiz;
    try {
      miniQuiz = await buildQuickMiniQuizForContext(savedCtx);
    } catch (err) {
      console.warn('Quick quiz unavailable', err);
    }
    if (savedCtx.lessonId !== appData.currentLessonId || savedCtx.currId !== Number(appData.currentCurriculumId)) return;
    if (!miniQuiz) {
      botDiv.textContent = 'لا يتوفر سؤال مطابق لهذا الموضوع في الدرس الحالي. يمكنك اختيار «اختبار هذا الدرس» من الفهرس.';
      chatMessages.scrollTop = chatMessages.scrollHeight;
      return;
    }
    const heading = quizSourceLabel(miniQuiz) + ' · ' + miniQuiz.lessonTitle;
    renderBotResponse(
      botDiv,
      '❓ **تحدي سريع لاختبار فهمك**' + (miniQuiz.page ? '' : '\n' + quizReference(miniQuiz)),
      miniQuiz.page ? [{page: miniQuiz.page, heading: miniQuiz.activityBook ? 'كراس النشاط · ' + heading : heading}] : [],
      '', null, savedCtx.query,
      { ...topicMeta, subjectKey, miniQuiz, disableFollowups: false, skipAutoDiagram: true }
    );
    return;
  }

  if (action === 'common_mistakes') {
    const mistake = (savedCtx.meta && savedCtx.meta.mistakeBox) || detectCommonMistakeForTopic(subjectKey, `${savedCtx.query} ${savedCtx.content}`);
    renderBotResponse(
      botDiv,
      '⚠️ **تنبيهات مهمة لتجنب الأخطاء الشائعة في هذا الموضوع:**',
      savedCtx.sources,
      '',
      null,
      savedCtx.query,
      { ...topicMeta, subjectKey, mistakeBox: mistake, skipAutoDiagram: true }
    );
    return;
  }

  if (action === 'step_by_step') {
    let steps = (savedCtx.meta && Array.isArray(savedCtx.meta.steps) && savedCtx.meta.steps.length) ? savedCtx.meta.steps : null;
    if (!steps) {
      const lines = String(savedCtx.content || '').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('📌'));
      steps = (lines.length ? lines : [savedCtx.content]).slice(0, 6).map((ln, idx) => ({
        title: `الخطوة ${idx + 1}`,
        body: ln.replace(/^[•\d.\-]+\s*/, ''),
        why: ''
      }));
    }
    renderBotResponse(
      botDiv,
      '🪜 **عرض الشرح متدرجاً خطوة بخطوة:**',
      savedCtx.sources,
      '',
      null,
      savedCtx.query,
      { ...topicMeta, subjectKey, steps, progressive: true, skipAutoDiagram: true }
    );
    return;
  }

  if (action === 'summarize') {
    const lines = String(savedCtx.content || '')
      .replace(/<[^>]+>/g, ' ')
      .split('\n')
      .map(l => l.trim())
      .filter(l => l && !l.startsWith('📌') && !l.startsWith('أهلاً'));
    const topPoints = (lines.length ? lines : [savedCtx.content]).slice(0, 3).map(l => `• ${l.replace(/^[•\d.\-]+\s*/, '')}`).join('\n');
    renderBotResponse(
      botDiv,
      `📝 **ملخص سريع للحفظ والمراجعة:**\n\n${topPoints}`,
      savedCtx.sources,
      '',
      null,
      savedCtx.query,
      { ...topicMeta, subjectKey, skipAutoDiagram: true }
    );
    return;
  }

  // simplify_more
  const existingSteps = (savedCtx.meta && Array.isArray(savedCtx.meta.steps) && savedCtx.meta.steps.length) ? savedCtx.meta.steps : null;
  if (existingSteps) {
    const simpleBullets = existingSteps.map((s, i) => `**${i + 1}. ${s.title}:** ${s.why || s.body}`).join('\n');
    renderBotResponse(
      botDiv,
      `🔍 **بأبسط عبارة ممكنة:**\n\n${simpleBullets}`,
      savedCtx.sources,
      '',
      null,
      savedCtx.query,
      { ...topicMeta, subjectKey, hintBox: detectCommonMistakeForTopic(subjectKey, savedCtx.query), skipAutoDiagram: true }
    );
  } else {
    const shortLines = String(savedCtx.content || '')
      .split('\n')
      .map(l => l.trim())
      .filter(l => l && !l.startsWith('📌'))
      .slice(0, 4)
      .map(l => `• ${l.replace(/^[•\d.\-]+\s*/, '')}`)
      .join('\n');
    renderBotResponse(
      botDiv,
      `🔍 **الفكرة ببساطة ومن دون تعقيد:**\n\n${shortLines || savedCtx.content}`,
      savedCtx.sources,
      '',
      null,
      savedCtx.query,
      { ...topicMeta, subjectKey, hintBox: detectCommonMistakeForTopic(subjectKey, savedCtx.query), skipAutoDiagram: true }
    );
  }
}
window.__TUTOR_MODULE_READY__ = true;
