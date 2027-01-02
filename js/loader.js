// =========================================================================
// محرك التحميل الكسول للمناهج والرسوم التوضيحية وبنوك الاختبارات (Lazy Loader)
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

window.CurriculumLoader = (() => {
  const loadedScripts = new Set();
  const inFlight = new Map();
  let activeLoads = 0;

  // خرائط التحميل والرسوم مشتقة تلقائياً من سجل المواد الموحّد SUBJECT_REGISTRY
  const MODE_TO_CURR_ID = (() => {
    const map = {};
    (typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : []).forEach((s) => {
      if (s.key && !map[s.key]) map[s.key] = s.id;
      if (s.grammarMode && !map[s.grammarMode]) map[s.grammarMode] = s.id;
      if (s.examMode && !map[s.examMode]) map[s.examMode] = s.id;
      (s.aliases || []).forEach((a) => {
        const k = String(a).toLowerCase().trim();
        if (k && !/^\d+$/.test(k) && !map[k]) map[k] = s.id;
      });
    });
    return map;
  })();

  const DIAGRAM_SPECS = (() => {
    const specs = {};
    (typeof SUBJECT_PRIMARY_GROUPS !== 'undefined' ? SUBJECT_PRIMARY_GROUPS : []).forEach((s) => {
      if (s.key && s.diagramsScript && s.diagramsGlobalKey) {
        specs[s.key] = {
          currId: s.id,
          script: s.diagramsScript,
          globalKey: s.diagramsGlobalKey,
          label: s.diagramsLabel || s.shortName
        };
      }
    });
    return specs;
  })();

  // سجل الوحدات الاختيارية الثقيلة المحمّلة كسولاً عند الطلب (المرحلة 2 - v7.8.2)
  const OPTIONAL_MODULES = {
    interactive_anatomy: {
      key: 'interactive_anatomy',
      src: 'js/interactive_anatomy.js',
      readyKey: '__ANATOMY_MODULE_READY__',
      label: 'مختبر التشريح التفاعلي للمنظومات'
    },
    tutor: {
      key: 'tutor',
      src: 'js/tutor.js',
      deps: [['js/tutor_solver.js', 'TutorSolver']],
      readyKey: '__TUTOR_MODULE_READY__',
      label: 'المعلم الذكي التفاعلي'
    },
    reports: {
      key: 'reports',
      src: 'js/reports.js',
      readyKey: '__REPORTS_MODULE_READY__',
      label: 'مركز التقارير والطباعة A4'
    },
    flashcards: {
      key: 'flashcards',
      src: 'js/flashcards.js',
      readyKey: '__FLASHCARDS_MODULE_READY__',
      label: 'بطاقات المراجعة الذكية (SRS)'
    },
    quiz_builder: {
      key: 'quiz_builder',
      src: 'js/quiz_builder.js',
      readyKey: '__QUIZ_BUILDER_MODULE_READY__',
      label: 'منشئ الاختبار المخصص'
    },
    photo_sort: {
      key: 'photo_sort',
      src: 'js/photo_sort.js',
      readyKey: '__PHOTO_SORT_MODULE_READY__',
      label: 'لعبة التصنيف بالصور'
    },
    vocab_cards: {
      key: 'vocab_cards',
      src: 'js/vocab_cards.js',
      readyKey: '__VOCAB_CARDS_MODULE_READY__',
      label: 'بطاقات المفردات'
    },
    math_lab: {
      key: 'math_lab',
      src: 'js/math_lab.js',
      readyKey: '__MATH_LAB_MODULE_READY__',
      label: 'مختبر الرياضيات'
    },
    grammar_lab: {
      key: 'grammar_lab',
      src: 'js/grammar_lab.js',
      readyKey: '__GRAMMAR_LAB_MODULE_READY__',
      label: 'مختبر القواعد'
    },
    social_map: {
      key: 'social_map',
      src: 'js/social_map.js',
      readyKey: '__SOCIAL_MAP_MODULE_READY__',
      label: 'الخريطة التفاعلية'
    }
  };

  // فهرس خفيف للنماذج التفاعلية لتسريع عرض الشارات والتبويبات قبل تحميل interactive_anatomy.js
  const ANATOMY_MANIFEST = [
    {
      id: 'anatomy_g5_en_clock',
      currId: 503,
      subjectKey: 'g5_english',
      icon: '🕒',
      title: 'الساعة التفاعلية',
      subtitle: 'حرّك العقربين واقرأ الوقت بالإنجليزية',
      lessonIds: [503021]
    },
    {
      id: 'anatomy_g5_sci_flower',
      currId: 501,
      subjectKey: 'g5_science',
      icon: '🌸',
      title: 'أجزاء الزهرة',
      subtitle: 'المس كل جزء لتعرف اسمه وعمله، ثم شاهد كيف تتكون الثمرة',
      lessonIds: [50111]
    },
    {
      id: 'anatomy_g5_sci_circulation',
      currId: 501,
      subjectKey: 'g5_science',
      icon: '🫀',
      title: 'رحلة الدم في الجسم',
      subtitle: 'المس كل جزء لتعرف عمله، ثم تابع الدم من القلب وإليه',
      lessonIds: [50131]
    },
    {
      id: 'anatomy_g5_sci_lung_model',
      currId: 501,
      subjectKey: 'g5_science',
      icon: '🎈',
      title: 'أنموذج الجهاز التنفسي',
      subtitle: 'المس الغشاء لتسحبه، وشاهد البالونين',
      lessonIds: [50133]
    },
    {
      id: 'anatomy_g5_sci_static',
      currId: 501,
      subjectKey: 'g5_science',
      icon: '⚡',
      title: 'الكهربائية الساكنة',
      subtitle: 'المس الصوف لتدلك به المسطرة، وراقب الشحنات',
      lessonIds: [50181]
    },
    {
      id: 'anatomy_g5_sci_circuit',
      currId: 501,
      subjectKey: 'g5_science',
      icon: '💡',
      title: 'الدارة الكهربائية البسيطة',
      subtitle: 'المس المفتاح لتغلق الدارة وتضيء المصباح',
      lessonIds: [50182]
    },
    {
      id: 'anatomy_phys_levers',
      currId: 7,
      subjectKey: 'physics',
      icon: '⚖️',
      title: 'منظومة العتلات الثلاث والفائدة الميكانيكية',
      subtitle: 'تشريح عناصر العتلة (المرتكز، القوة، المقاومة) وتغيّر الفائدة الميكانيكية لحظياً',
      lessonIds: [7041, 7043]
    },
    {
      id: 'anatomy_phys_eye_lenses',
      currId: 7,
      subjectKey: 'physics',
      icon: '👁️',
      title: 'التشريح التفاعلي للعين البشرية وعلاج عيوب البصر بالعدسات',
      subtitle: 'تتبّع مسار الأشعة الضوئية داخل العين واكتشف كيف تصحح العدسة المقعرة والمحدبة البؤرة',
      lessonIds: [7063, 7064]
    },
    {
      id: 'anatomy_bio_euglena',
      currId: 11,
      subjectKey: 'biology',
      icon: '🦠',
      title: 'التشريح التفاعلي لكائن اليوغلينا (تغذية نباتية وحيوانية)',
      subtitle: 'استكشف عضيات السوطيات، وقارن سلوكها بين ضوء النهار والظلام',
      lessonIds: [11031, 11033]
    },
    {
      id: 'anatomy_chem_ionic_bond',
      currId: 10,
      subjectKey: 'chemistry',
      icon: '⚛️',
      title: 'تشريح الذرة وتكوين الرابطة الأيونية (ملح الطعام NaCl)',
      subtitle: 'تتبّع أغلفة الإلكترونات وانتقال إلكترون التكافؤ لتكوين الأيون الموجب والسالب',
      lessonIds: [10011, 10012, 10013]
    },
    {
      id: 'anatomy_chem_ph_scale',
      currId: 10,
      subjectKey: 'chemistry',
      icon: '🧪',
      title: 'مختبر مقياس الرقم الهيدروجيني (pH) والدلائل الكيميائية',
      subtitle: 'حرّك منزلق pH من 0 إلى 14 وشاهد تغيّر لون المحلول وورقة عباد الشمس والفينولفثالين',
      lessonIds: [10061, 10062, 10065]
    },
    {
      id: 'anatomy_arabic_morphology_syntax',
      currId: 4,
      subjectKey: 'arabic',
      icon: '🖋️',
      title: 'التشريح التفاعلي للميزان الصرفي والجملة الإعرابية',
      subtitle: 'تفكيك الكلمة إلى جذرها وحروف الزيادة والحذف، أو تحليل الجملة إعرابياً بالنقر',
      lessonIds: [4033, 4013, 4023, 4053]
    },
    {
      id: 'anatomy_math_coord_transforms',
      currId: 8,
      subjectKey: 'math',
      icon: '📐',
      title: 'مختبر المستوي الإحداثي والتحويلات الهندسية والدالة الخطية',
      subtitle: 'حرّك المثلث وشاهد الانعكاس والدوران والانسحاب لحظياً، أو استكشف ميل المستقيم y = mx + b',
      lessonIds: [8026, 8061, 8062, 8063, 8064, 8066, 8065]
    },
    {
      id: 'anatomy_math_solids_nets',
      currId: 8,
      subjectKey: 'math',
      icon: '🧊',
      title: 'تشريح المجسمات الهندسية وفرد الشبكة (المساحة والحجم)',
      subtitle: 'افرد شبكة الأسطوانة والمخروط والهرم المنتظم وشاهد المساحة السطحية والحجم يتحدثان لحظياً',
      lessonIds: [8056, 8057, 8055]
    },
    {
      id: 'anatomy_english_grammar_passive',
      currId: 3,
      subjectKey: 'english',
      icon: '📘',
      title: 'تشريح الجملة والتحويل القواعدي (Grammar & Passive Anatomy)',
      subtitle: 'تحويل الجملة خطوة بخطوة بين Active و Passive وتكوين السؤال والنفي ومقارنة Past Simple و Past Continuous',
      lessonIds: [2965, 2966, 2967, 2969, 316, 267, 276, 313, 315]
    },
    {
      id: 'anatomy_social_arab_waterways',
      currId: 9,
      subjectKey: 'social',
      icon: '🗺️',
      title: 'الخريطة التشريحية التفاعلية لمضائق وأنهار العالم العربي',
      subtitle: 'استكشف المضائق والممرات البحرية الأربع والأنهار الطويلة الكبرى (دجلة، الفرات، النيل) على الخريطة',
      lessonIds: [9011, 9017, 9018, 9019]
    },
    {
      id: 'anatomy_social_battles_tactics',
      currId: 9,
      subjectKey: 'social',
      icon: '⚔️',
      title: 'المخطط التكتيكي التفاعلي للغزوات الكبرى (بدر، أحد، الخندق)',
      subtitle: 'تتبّع خطط الجيوش وتضاريس الميدان والتحول التكتيكي في غزوات بدر الكبرى وأحد والخندق خطوة بخطوة',
      lessonIds: [9063, 9064, 9067]
    },
    {
      id: 'anatomy_islamic_tajweed_worship',
      currId: 6,
      subjectKey: 'islamic',
      icon: '🕌',
      title: 'مختبر تشريح أحكام التلاوة (المد العارض) ومنظومة الصلاة والصوم',
      subtitle: 'فكّك شروط المد العارض للسكون وقارن أزمنة المد (2 / 4 / 6 حركات) واستكشف أركان الصلاة ومبطلات الصوم',
      lessonIds: [6001, 6014, 6044]
    },
    {
      id: 'anatomy_arabic_p2_grammar',
      currId: 5,
      subjectKey: 'arabic',
      icon: '📜',
      title: 'التشريح التفاعلي لقواعد اللغة العربية — الجزء الثاني (النداء، الاستفهام، الجموع، والممنوع من الصرف)',
      subtitle: 'فكّك جمل النداء والاستفهام وقارن المثنى والجموع والممنوع من الصرف تفاعلياً مع العلامات الإعرابية',
      lessonIds: [5013, 5023, 5043, 5053, 5063, 5073, 5093]
    },
    {
      id: 'anatomy_bio_energy_cycles',
      currId: 11,
      subjectKey: 'biology',
      icon: '🌿',
      title: 'مختبر هرم الطاقة (قاعدة 10%) ودورات العناصر في الطبيعة',
      subtitle: 'تحكم بطاقة المنتجات لحساب المستويات الغذائية لحظياً، واستكشف دورات الكربون والأكسجين والنيتروجين والماء',
      lessonIds: [11061, 11062, 11063]
    }
  ];

  function resolveAnatomySubjectKey(input) {
    if (typeof SubjectRegistry !== 'undefined') {
      return SubjectRegistry.resolveKey(input, '');
    }
    const raw = String(input || '').toLowerCase().trim();
    const currId = MODE_TO_CURR_ID[raw] || (/^\d+$/.test(raw) ? Number(raw) : 0);
    const spec = Object.entries(DIAGRAM_SPECS).find(([, v]) => v.currId === currId);
    return spec ? spec[0] : '';
  }

  function getAnatomyMetaForSubject(subjectKeyOrCurrId) {
    const sk = resolveAnatomySubjectKey(subjectKeyOrCurrId);
    if (!sk) return [];
    return ANATOMY_MANIFEST.filter(m => m.subjectKey === sk);
  }

  function getAnatomyMetaForLesson(currId, lessonId) {
    const cid = Number(currId);
    const lid = Number(lessonId);
    if (!cid || !lid) return [];
    return ANATOMY_MANIFEST.filter(m => m.currId === cid && m.lessonIds.includes(lid));
  }

  function hasAnatomyForLesson(currId, lessonId) {
    return getAnatomyMetaForLesson(currId, lessonId).length > 0;
  }

  function resolveDiagramSpec(subjectKeyOrCurrId) {
    const key = typeof SubjectRegistry !== 'undefined'
      ? SubjectRegistry.resolveKey(subjectKeyOrCurrId, '')
      : resolveAnatomySubjectKey(subjectKeyOrCurrId);
    return key ? (DIAGRAM_SPECS[key] || null) : null;
  }

  function resolveCurrId(currOrMode) {
    if (typeof SubjectRegistry !== 'undefined') {
      return SubjectRegistry.resolveId(currOrMode, 3);
    }
    if (typeof currOrMode === 'number' && !Number.isNaN(currOrMode)) return currOrMode;
    const raw = String(currOrMode || '').trim().toLowerCase();
    if (/^\d+$/.test(raw)) return Number(raw);
    return MODE_TO_CURR_ID[raw] || 3;
  }

  function getMetaById(currId) {
    return (typeof BUILTIN_CURRICULA_META !== 'undefined' ? BUILTIN_CURRICULA_META : []).find(m => m.id === Number(currId)) || null;
  }

  function showToast(label) {
    activeLoads++;
    const toast = document.getElementById('lazyLoadToast');
    if (toast) {
      toast.innerHTML = `<span class="lazy-spinner"></span><span>جارٍ تحميل ${escapeHtml(label || 'بيانات المادة')}...</span>`;
      toast.classList.remove('hidden');
    }
  }

  function hideToast() {
    activeLoads = Math.max(0, activeLoads - 1);
    if (activeLoads === 0) {
      const toast = document.getElementById('lazyLoadToast');
      if (toast) toast.classList.add('hidden');
    }
  }

  function loadScript(src, globalCheckKey) {
    if (globalCheckKey && window[globalCheckKey]) {
      loadedScripts.add(src);
      return Promise.resolve(true);
    }
    if (loadedScripts.has(src)) {
      return Promise.resolve(true);
    }
    if (inFlight.has(src)) {
      return inFlight.get(src);
    }

    const promise = new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = () => {
        loadedScripts.add(src);
        inFlight.delete(src);
        resolve(true);
      };
      script.onerror = () => {
        inFlight.delete(src);
        if (script.parentNode) script.parentNode.removeChild(script);
        console.warn('[CurriculumLoader] Failed to load script:', src);
        resolve(false);
      };
      document.head.appendChild(script);
    });

    inFlight.set(src, promise);
    return promise;
  }

  function isCurriculumLoaded(currOrMode) {
    const id = resolveCurrId(currOrMode);
    if (!BUILTIN_CURRICULUM_IDS.has(id)) return true;
    const meta = getMetaById(id);
    if (!meta) return true;
    const dataReady = Boolean(window[meta.globalKey]);
    const diagReady = !meta.diagramsGlobalKey || Boolean(window[meta.diagramsGlobalKey]);
    return dataReady && diagReady;
  }

  function isDiagramsLoaded(subjectKey) {
    const spec = resolveDiagramSpec(subjectKey);
    if (!spec) return true;
    return Boolean(window[spec.globalKey]);
  }

  function isQuizzesLoaded() {
    return Boolean(window.CHAPTER_QUIZZES);
  }

  async function ensureCurriculumLoaded(currOrMode, options = {}) {
    const { includeDiagrams = true, silent = false } = options;
    const id = resolveCurrId(currOrMode);
    if (!BUILTIN_CURRICULUM_IDS.has(id)) return true;

    const meta = getMetaById(id);
    if (!meta) return true;

    const tasks = [];
    if (!window[meta.globalKey]) {
      for (const s of (meta.scripts || [])) {
        tasks.push(loadScript(s, meta.globalKey));
      }
    }
    if (includeDiagrams && meta.diagramsScript && !window[meta.diagramsGlobalKey]) {
      tasks.push(loadScript(meta.diagramsScript, meta.diagramsGlobalKey));
    }

    if (tasks.length === 0) {
      if (typeof hydrateCurriculumChapters === 'function') hydrateCurriculumChapters(id);
      return true;
    }

    if (!silent) showToast(meta.subject || meta.name);
    try {
      const results = await Promise.all(tasks);
      const ok = results.every(Boolean);
      if (ok && typeof hydrateCurriculumChapters === 'function') {
        hydrateCurriculumChapters(id);
      }
      return ok;
    } finally {
      if (!silent) hideToast();
    }
  }

  async function ensureDiagramsLoaded(subjectKey, options = {}) {
    const { silent = false } = options;
    const spec = resolveDiagramSpec(subjectKey);
    if (!spec) return false;
    if (window[spec.globalKey]) return true;

    if (!silent) showToast(spec.label);
    try {
      return await loadScript(spec.script, spec.globalKey);
    } finally {
      if (!silent) hideToast();
    }
  }

  async function ensureQuizzesLoaded(options = {}) {
    const { silent = false } = options;
    if (window.CHAPTER_QUIZZES) return true;

    if (!silent) showToast('بنك الاختبارات التفاعلية الشامل');
    try {
      return await loadScript('curriculum_chapter_quizzes.js', 'CHAPTER_QUIZZES');
    } finally {
      if (!silent) hideToast();
    }
  }

  async function ensureAllSearchAssets(options = {}) {
    const { includeQuizzes = true, includeDiagrams = true, onProgress = null, gradeId = null } = options;
    const targetGrade = gradeId === 'all'
      ? null
      : (gradeId || (typeof GradeRegistry !== 'undefined' && typeof GradeRegistry.getActiveId === 'function' ? GradeRegistry.getActiveId() : null));
    const assetMap = new Map();
    const metaList = (typeof BUILTIN_CURRICULA_META !== 'undefined' ? BUILTIN_CURRICULA_META : [])
      .filter(meta => !targetGrade || (meta.gradeId || 'g8') === targetGrade);
    const allowedCurrIds = new Set(metaList.map(m => Number(m.id)));

    metaList.forEach(meta => {
      (meta.scripts || []).forEach(src => {
        if (!assetMap.has(src)) {
          const isArabicShared = src === 'curriculum_data_arabic.js';
          assetMap.set(src, {
            src,
            globalKey: meta.globalKey,
            label: isArabicShared ? 'اللغة العربية (الجزءان 1 و 2)' : (meta.subject || meta.name)
          });
        }
      });
    });

    if (includeDiagrams) {
      Object.values(DIAGRAM_SPECS).forEach(spec => {
        if (targetGrade && !allowedCurrIds.has(Number(spec.currId))) return;
        if (!assetMap.has(spec.script)) {
          assetMap.set(spec.script, {
            src: spec.script,
            globalKey: spec.globalKey,
            label: spec.label
          });
        }
      });
    }

    if (includeQuizzes && !assetMap.has('curriculum_chapter_quizzes.js')) {
      assetMap.set('curriculum_chapter_quizzes.js', {
        src: 'curriculum_chapter_quizzes.js',
        globalKey: 'CHAPTER_QUIZZES',
        label: 'بنك الاختبارات التفاعلية الشامل'
      });
    }

    const allAssets = Array.from(assetMap.values());
    const total = allAssets.length;
    let done = 0;
    const pending = [];

    for (const item of allAssets) {
      if ((item.globalKey && window[item.globalKey]) || loadedScripts.has(item.src)) {
        done++;
      } else {
        pending.push(item);
      }
    }

    if (typeof onProgress === 'function') {
      try { onProgress(done, total, pending[0] ? pending[0].label : ''); } catch {}
    }

    const primaryIds = (typeof SUBJECT_PRIMARY_GROUPS !== 'undefined'
      ? SUBJECT_PRIMARY_GROUPS.map(s => s.id)
      : [3, 4, 6, 7, 8, 9, 10, 11]);

    if (pending.length === 0) {
      if (typeof hydrateCurriculumChapters === 'function') {
        primaryIds.forEach(id => hydrateCurriculumChapters(id));
      }
      return true;
    }

    const results = await Promise.all(pending.map(async (item) => {
      const ok = await loadScript(item.src, item.globalKey);
      done++;
      if (typeof onProgress === 'function') {
        try { onProgress(done, total, item.label); } catch {}
      }
      return ok;
    }));

    if (typeof hydrateCurriculumChapters === 'function') {
      primaryIds.forEach(id => hydrateCurriculumChapters(id));
    }
    return results.every(Boolean);
  }

  function getOptionalModules() {
    const copy = {};
    Object.keys(OPTIONAL_MODULES).forEach((k) => {
      copy[k] = { ...OPTIONAL_MODULES[k] };
    });
    return copy;
  }

  function isModuleLoaded(moduleKey) {
    const spec = OPTIONAL_MODULES[moduleKey];
    return Boolean(spec && window[spec.readyKey]);
  }

  async function ensureModuleLoaded(moduleKey, options = {}) {
    const { silent = false } = options;
    const spec = OPTIONAL_MODULES[moduleKey];
    if (!spec) return false;
    if (window[spec.readyKey]) return true;

    if (!silent) showToast(spec.label);
    try {
      for (const [src, globalKey] of spec.deps || []) {
        if (!(await loadScript(src, globalKey))) return false;
      }
      const ok = await loadScript(spec.src, spec.readyKey);
      const ready = Boolean(ok && window[spec.readyKey]);
      if (ready) {
        if (moduleKey === 'reports' && window.ReportManager && typeof window.ReportManager.init === 'function') {
          window.ReportManager.init();
        } else if (moduleKey === 'flashcards' && window.FlashcardsEngine && typeof window.FlashcardsEngine.init === 'function') {
          window.FlashcardsEngine.init();
        }
      }
      return ready;
    } finally {
      if (!silent) hideToast();
    }
  }

  async function ensureTutorReadyForCurrentLesson(options = {}) {
    const ok = await ensureModuleLoaded('tutor', options);
    if (!ok) return false;

    const ctx = window.__currentStudyContext;
    if (ctx && ctx.lesson) {
      const lessonKey = `${ctx.currId}_${ctx.lesson.id}`;
      if (window.__tutorSyncedLessonKey !== lessonKey) {
        if (typeof window.updateSuggestedChips === 'function') {
          window.updateSuggestedChips(ctx.lesson, ctx.chunks);
        }
        if (typeof window.resetAiChatForLesson === 'function') {
          window.resetAiChatForLesson(ctx.lesson);
        }
        window.__tutorSyncedLessonKey = lessonKey;
      }
    }
    return true;
  }

  function renderLoadingHTML(label) {
    return `
      <div class="lazy-loading-card">
        <div class="lazy-spinner" aria-hidden="true"></div>
        <div style="font-weight: 800; font-size: 0.95rem; color: var(--slate-800);">جارٍ تحميل ${escapeHtml(label || 'بيانات المنهج')}...</div>
        <div style="font-size: 0.78rem; color: var(--slate-500);">يُحمَّل كل منهج عند الطلب لتسريع الإقلاع وتوفير الذاكرة</div>
      </div>
    `;
  }

  function parseLegacyRetrySpec(spec) {
    if (!spec) return null;
    if (typeof spec === 'object' && spec.action) {
      return { action: String(spec.action), args: Array.isArray(spec.args) ? spec.args : [] };
    }
    const raw = String(spec).trim();
    const m = raw.match(/^([a-zA-Z0-9_]+)\(([\s\S]*)\)$/);
    if (!m) return null;
    const fnName = m[1];
    const argsStr = m[2].trim();
    if (!argsStr) return { action: fnName, args: [] };
    const args = [];
    const argRe = /'([^']*)'|"([^"]*)"|(true|false|-?\d+(?:\.\d+)?)/g;
    let am;
    while ((am = argRe.exec(argsStr)) !== null) {
      if (am[1] !== undefined) args.push(am[1]);
      else if (am[2] !== undefined) args.push(am[2]);
      else if (am[3] === 'true') args.push(true);
      else if (am[3] === 'false') args.push(false);
      else args.push(Number(am[3]));
    }
    return { action: fnName, args };
  }

  function renderErrorHTML(label, retrySpec) {
    const parsed = parseLegacyRetrySpec(retrySpec);
    const retryBtn = parsed
      ? `<button type="button" class="btn btn-primary btn-sm" data-action="loader-retry" data-retry-action="${escapeHtml(parsed.action)}" data-retry-args="${escapeHtml(JSON.stringify(parsed.args))}">🔄 إعادة المحاولة</button>`
      : '';
    return `
      <div class="lazy-loading-card" style="border-color: #fca5a5; background: #fef2f2;">
        <div style="font-size: 1.6rem;">⚠️</div>
        <div style="font-weight: 800; font-size: 0.95rem; color: #991b1b;">تعذر تحميل ${escapeHtml(label || 'بيانات المادة')}</div>
        <div style="font-size: 0.78rem; color: #b91c1c;">تحقق من اتصالك أو من توفر الملف ثم أعد المحاولة.</div>
        ${retryBtn}
      </div>
    `;
  }

  return {
    resolveCurrId,
    loadScript,
    isCurriculumLoaded,
    isDiagramsLoaded,
    isQuizzesLoaded,
    ensureCurriculumLoaded,
    ensureDiagramsLoaded,
    ensureQuizzesLoaded,
    ensureAllSearchAssets,
    getOptionalModules,
    isModuleLoaded,
    ensureModuleLoaded,
    ensureTutorReadyForCurrentLesson,
    getAnatomyMetaForSubject,
    getAnatomyMetaForLesson,
    hasAnatomyForLesson,
    renderLoadingHTML,
    renderErrorHTML
  };
})();

// =========================================================================
// واجهات خفيفة (Facades) للوحدات الاختيارية الثقيلة قبل تحميلها كسولاً
// =========================================================================
(() => {
  function safeLsGet(key) {
    if (window.StorageService && typeof window.StorageService.get === 'function') return window.StorageService.get(key);
    if (typeof lsGet === 'function') return lsGet(key);
    return null;
  }

  function safeLsSet(key, val) {
    if (window.StorageService && typeof window.StorageService.set === 'function') return window.StorageService.set(key, val);
    if (typeof lsSet === 'function') return lsSet(key, val);
    return false;
  }

  // -----------------------------------------------------------------------
  // 1. واجهة ReportManager الخفيفة (تخزين فوري + تحميل كسول للطباعة والتقارير)
  // -----------------------------------------------------------------------
  const PROFILE_KEY = 'student_profile';
  const PROGRESS_KEY = 'progress_v1';
  const MAX_QUIZ_HISTORY = 50;

  function getStudentProfileLight() {
    try {
      const raw = safeLsGet(PROFILE_KEY);
      if (!raw) return { name: '', section: '', school: '' };
      const p = JSON.parse(raw);
      return {
        name: String((p && p.name) || '').trim(),
        section: String((p && p.section) || '').trim(),
        school: String((p && p.school) || '').trim()
      };
    } catch {
      return { name: '', section: '', school: '' };
    }
  }

  function syncStudentProfileInputsLight() {
    const p = getStudentProfileLight();
    const pairs = [
      ['settingsStudentNameInput', p.name],
      ['settingsStudentSectionInput', p.section],
      ['settingsStudentSchoolInput', p.school],
      ['reportStudentNameInput', p.name],
      ['reportStudentSectionInput', p.section],
      ['reportStudentSchoolInput', p.school]
    ];
    pairs.forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el && el.value !== val) el.value = val;
    });
  }

  function saveStudentProfileLight(profile = {}) {
    const clean = {
      name: String(profile.name || '').trim().slice(0, 80),
      section: String(profile.section || '').trim().slice(0, 60),
      school: String(profile.school || '').trim().slice(0, 80)
    };
    safeLsSet(PROFILE_KEY, JSON.stringify(clean));
    syncStudentProfileInputsLight();
    return clean;
  }

  function saveProfileFromInputsLight(source = 'report') {
    const prefix = source === 'settings' ? 'settings' : 'report';
    const nameEl = document.getElementById(`${prefix}StudentNameInput`);
    const secEl = document.getElementById(`${prefix}StudentSectionInput`);
    const schEl = document.getElementById(`${prefix}StudentSchoolInput`);
    saveStudentProfileLight({
      name: nameEl ? nameEl.value : '',
      section: secEl ? secEl.value : '',
      school: schEl ? schEl.value : ''
    });
    if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
      window.A11yManager.announce('تم حفظ بيانات الطالب للتقارير والطباعة');
    }
  }

  function sanitizeRemediationMapLight(raw) {
    return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  }

  function getLocalDateKeyLight(nowMs = Date.now()) {
    const d = new Date(Number(nowMs) || Date.now());
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function sanitizeDailyPlanDayLight(rawDay, dateKey, fallbackMinutes = 20) {
    const src = (rawDay && typeof rawDay === 'object' && !Array.isArray(rawDay)) ? rawDay : {};
    const minsNum = Number(src.minutes);
    const minutes = Number.isFinite(minsNum) ? Math.max(1, Math.min(180, Math.round(minsNum))) : fallbackMinutes;
    const cleanMap = (obj) => {
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
      const out = {};
      Object.entries(obj).forEach(([k, v]) => {
        if (k && v && typeof v === 'object') out[String(k)] = { ...v };
      });
      return out;
    };
    return {
      dateKey: String(src.dateKey || dateKey || getLocalDateKeyLight()),
      minutes,
      completed: cleanMap(src.completed),
      deferred: cleanMap(src.deferred),
      opened: cleanMap(src.opened)
    };
  }

  function sanitizeDailyPlanMapLight(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    Object.entries(raw).forEach(([gradeKey, gradeVal]) => {
      if (!gradeKey || !gradeVal || typeof gradeVal !== 'object' || Array.isArray(gradeVal)) return;
      const gId = String(gradeKey).trim();
      if (!gId) return;
      const minsNum = Number(gradeVal.minutes);
      const minutes = Number.isFinite(minsNum) ? Math.max(1, Math.min(180, Math.round(minsNum))) : 20;
      const subjectFilter = gradeVal.subjectFilter ? String(gradeVal.subjectFilter) : 'all';
      const rawDays = (gradeVal.days && typeof gradeVal.days === 'object' && !Array.isArray(gradeVal.days)) ? gradeVal.days : {};
      const days = {};
      Object.keys(rawDays).sort().slice(-21).forEach((dk) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(dk)) {
          days[dk] = sanitizeDailyPlanDayLight(rawDays[dk], dk, minutes);
        }
      });
      out[gId] = { minutes, subjectFilter, days };
    });
    return out;
  }

  function sanitizeLessonVisitsByDateLight(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    Object.keys(raw)
      .filter((dk) => /^\d{4}-\d{2}-\d{2}$/.test(dk) && Array.isArray(raw[dk]))
      .sort()
      .slice(-35)
      .forEach((dk) => {
        const clean = [...new Set(
          raw[dk]
            .map((v) => String(v || '').trim())
            .filter((v) => /^\d+::\d+$/.test(v))
        )].slice(0, 120);
        if (clean.length > 0) out[dk] = clean;
      });
    return out;
  }

  function sanitizeLessonBreakdownLight(list, currId, gradeId) {
    if (!Array.isArray(list)) return [];
    const out = [];
    list.forEach((item) => {
      if (!item || item.unlinked || item.chapterOnly) return;
      if (item.lessonId === undefined || item.lessonId === null) return;
      const lessonId = String(item.lessonId).trim();
      if (!lessonId) return;
      const correct = Math.max(0, Number(item.correct) || 0);
      const wrong = Math.max(0, Number(item.wrong) || 0);
      const skipped = Math.max(0, Number(item.skipped) || 0);
      const answered = correct + wrong;
      const total = Math.max(answered + skipped, Number(item.total) || 0);
      if (total <= 0) return;
      const qIds = Array.isArray(item.qIds)
        ? [...new Set(item.qIds.map((x) => Number(x)).filter((n) => Number.isFinite(n) && n > 0))].slice(0, 20)
        : [];
      out.push({
        gradeId: String(item.gradeId || gradeId || 'g8'),
        currId: Number(item.currId || currId) || 3,
        chapterId: item.chapterId ? Number(item.chapterId) : null,
        lessonId,
        lessonTitle: String(item.lessonTitle || '').trim().slice(0, 140),
        total,
        answered,
        correct,
        wrong,
        skipped,
        qIds
      });
    });
    return out;
  }

  function getProgressDataLight() {
    try {
      const raw = safeLsGet(PROGRESS_KEY);
      if (!raw) return { visitedLessons: {}, lessonVisitsByDate: {}, quizHistory: [], remediation: {}, dailyPlan: {}, updatedAt: null };
      const parsed = JSON.parse(raw);
      return {
        visitedLessons: (parsed && typeof parsed.visitedLessons === 'object' && parsed.visitedLessons) ? parsed.visitedLessons : {},
        lessonVisitsByDate: sanitizeLessonVisitsByDateLight(parsed && parsed.lessonVisitsByDate),
        quizHistory: Array.isArray(parsed && parsed.quizHistory) ? parsed.quizHistory : [],
        remediation: sanitizeRemediationMapLight(parsed && parsed.remediation),
        dailyPlan: sanitizeDailyPlanMapLight(parsed && parsed.dailyPlan),
        updatedAt: (parsed && parsed.updatedAt) || null
      };
    } catch {
      return { visitedLessons: {}, lessonVisitsByDate: {}, quizHistory: [], remediation: {}, dailyPlan: {}, updatedAt: null };
    }
  }

  function saveProgressDataLight(data) {
    try { safeLsSet(PROGRESS_KEY, JSON.stringify(data)); } catch {}
  }

  function recordLessonVisitLight(currId, lessonId) {
    const cId = String(Number(currId) || 3);
    const lId = Number(lessonId);
    if (!lId) return;
    const data = getProgressDataLight();
    if (!Array.isArray(data.visitedLessons[cId])) data.visitedLessons[cId] = [];
    if (!data.visitedLessons[cId].includes(lId)) data.visitedLessons[cId].push(lId);
    const todayKey = getLocalDateKeyLight();
    const visitKey = `${cId}::${lId}`;
    const byDate = sanitizeLessonVisitsByDateLight(data.lessonVisitsByDate);
    if (!Array.isArray(byDate[todayKey])) byDate[todayKey] = [];
    if (!byDate[todayKey].includes(visitKey)) byDate[todayKey].push(visitKey);
    const trimmedByDate = {};
    Object.keys(byDate).sort().slice(-35).forEach((k) => { trimmedByDate[k] = byDate[k]; });
    data.lessonVisitsByDate = trimmedByDate;
    data.updatedAt = new Date().toISOString();
    saveProgressDataLight(data);
  }

  function resolveGradeForCurrLight(currId, explicitGradeId) {
    if (explicitGradeId) return String(explicitGradeId).trim() || 'g8';
    if (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.getGradeIdForCurr === 'function') {
      return SubjectRegistry.getGradeIdForCurr(currId);
    }
    return Number(currId) >= 500 ? 'g5' : 'g8';
  }

  function sanitizeQuizResponsesLight(list) {
    if (!Array.isArray(list)) return [];
    const ALLOWED_STATUS = new Set([
      'first_attempt_correct', 'wrong', 'corrected_after_reveal',
      'unanswered', 'incomplete', 'technical_error'
    ]);
    return list.slice(0, 40).filter((r) => r && typeof r === 'object').map((r) => ({
      qId: Number(r.qId) || 0,
      lessonId: r.lessonId !== undefined && r.lessonId !== null ? r.lessonId : null,
      qType: String(r.qType || 'mcq').slice(0, 20),
      question: String(r.question || '').slice(0, 220),
      studentAnswer: String(r.studentAnswer || '').slice(0, 160),
      ...(r.firstAnswer !== undefined ? { firstAnswer: String(r.firstAnswer || '').slice(0, 160) } : {}),
      ...(r.finalAnswer !== undefined ? { finalAnswer: String(r.finalAnswer || '').slice(0, 160) } : {}),
      modelAnswer: String(r.modelAnswer || '').slice(0, 160),
      firstAttemptCorrect: Boolean(r.firstAttemptCorrect),
      finalCorrect: Boolean(r.finalCorrect),
      attempts: Math.max(0, Number(r.attempts) || 0),
      solutionRevealed: Boolean(r.solutionRevealed),
      status: ALLOWED_STATUS.has(r.status) ? r.status : 'wrong',
      responseTimeMs: Number.isFinite(Number(r.responseTimeMs)) && Number(r.responseTimeMs) >= 0 ? Math.round(Number(r.responseTimeMs)) : null
    }));
  }

  function recordQuizResultLight(entry) {
    if (!entry) return;
    const data = getProgressDataLight();
    const prevId = Number(data.quizHistory[0] && data.quizHistory[0].id) || 0;
    const nowMs = Date.now();
    const recId = nowMs <= prevId ? prevId + 1 : nowMs;
    const currId = Number(entry.currId) || 3;
    const gradeId = resolveGradeForCurrLight(currId, entry.gradeId);
    const record = {
      id: recId,
      gradeId,
      currId,
      chapterId: entry.chapterId ? Number(entry.chapterId) : null,
      subjectName: String(entry.subjectName || ''),
      title: String(entry.title || 'اختبار تفاعلي'),
      score: Number(entry.score) || 0,
      total: Number(entry.total) || 0,
      pct: Number(entry.pct) || 0,
      wrongCount: Number(entry.wrongCount) || 0,
      skippedCount: Number(entry.skippedCount) || 0,
      date: new Date().toISOString()
    };
    if (entry.schemaVersion === 2) {
      record.schemaVersion = 2;
      record.sessionMode = String(entry.sessionMode || 'free_practice');
      record.incompleteCount = Math.max(0, Number(entry.incompleteCount) || 0);
      record.correctedAfterRevealCount = Math.max(0, Number(entry.correctedAfterRevealCount) || 0);
      record.technicalErrorCount = Math.max(0, Number(entry.technicalErrorCount) || 0);
      if (Array.isArray(entry.responses)) {
        record.responses = sanitizeQuizResponsesLight(entry.responses);
      }
    }
    if (Array.isArray(entry.lessonBreakdown)) {
      record.lessonBreakdown = sanitizeLessonBreakdownLight(entry.lessonBreakdown, currId, gradeId);
      record.unlinkedCount = Math.max(0, Number(entry.unlinkedCount) || 0);
    }
    data.quizHistory.unshift(record);
    // حفظ تفاصيل الاستجابات لآخر 20 محاولة فقط للحفاظ على خفة التخزين المحلي
    data.quizHistory.forEach((rec, idx) => {
      if (idx >= 20 && rec && rec.responses) {
        delete rec.responses;
      }
    });
    if (data.quizHistory.length > MAX_QUIZ_HISTORY) {
      data.quizHistory = data.quizHistory.slice(0, MAX_QUIZ_HISTORY);
    }
    data.updatedAt = record.date;
    saveProgressDataLight(data);
  }

  function recordRemediationCheckLight(payload) {
    if (!payload || payload.lessonId === undefined || payload.lessonId === null) return null;
    const lessonId = String(payload.lessonId).trim();
    if (!lessonId) return null;
    const currId = Number(payload.currId) || 3;
    const gradeId = resolveGradeForCurrLight(currId, payload.gradeId);
    const key = `${gradeId}::${currId}::${lessonId}`;
    const data = getProgressDataLight();
    const rem = sanitizeRemediationMapLight(data.remediation);
    const prev = (rem[key] && typeof rem[key] === 'object') ? rem[key] : null;
    const correct = Math.max(0, Number(payload.correct) || 0);
    const wrong = Math.max(0, Number(payload.wrong) || 0);
    const skipped = Math.max(0, Number(payload.skipped) || 0);
    const answered = correct + wrong;
    const total = Math.max(answered + skipped, Number(payload.total) || 0);
    if (total <= 0) return null;

    const pctOfAnswered = answered > 0 ? Math.round((correct / answered) * 100) : null;
    const isShortSample = answered < 3;
    const parsedDate = payload.date ? new Date(payload.date) : new Date();
    const nowMs = isNaN(parsedDate.getTime()) ? Date.now() : parsedDate.getTime();
    const nowIso = new Date(nowMs).toISOString();

    const prevStreak = Number(prev && prev.streak) || 0;
    let streak = 0;
    let intervalDays = 1;
    if (!isShortSample && pctOfAnswered !== null && pctOfAnswered >= 85) {
      streak = prevStreak + 1;
      intervalDays = streak === 1 ? 3 : (streak === 2 ? 7 : 14);
    } else if (answered >= 2 && pctOfAnswered !== null && pctOfAnswered >= 70) {
      intervalDays = 2;
    }
    const nextReviewAt = payload.nextReviewAt || new Date(nowMs + intervalDays * 86400000).toISOString();

    const checkRec = {
      date: nowIso,
      total,
      answered,
      correct,
      wrong,
      skipped,
      pctOfAnswered,
      baselinePct: payload.baselinePct === null || payload.baselinePct === undefined ? null : Number(payload.baselinePct),
      baselineAnswered: Math.max(0, Number(payload.baselineAnswered) || 0),
      baselineTotal: Math.max(0, Number(payload.baselineTotal) || 0),
      baselineSkipped: Math.max(0, Number(payload.baselineSkipped) || 0),
      baselineSource: payload.baselineSource === 'check' ? 'check' : 'quiz',
      repeatedCount: Math.max(0, Number(payload.repeatedCount) || 0),
      isShortSample
    };

    const prevChecks = Array.isArray(prev && prev.checks) ? prev.checks : [];
    const prevSeen = Array.isArray(prev && prev.seenQIds) ? prev.seenQIds : [];
    const newSeen = Array.isArray(payload.qIds)
      ? payload.qIds.map((x) => Number(x)).filter((n) => Number.isFinite(n) && n > 0)
      : [];

    rem[key] = {
      gradeId,
      currId,
      chapterId: payload.chapterId ? Number(payload.chapterId) : (prev && prev.chapterId ? Number(prev.chapterId) : null),
      lessonId,
      lessonTitle: String(payload.lessonTitle || (prev && prev.lessonTitle) || '').trim().slice(0, 140),
      checks: [checkRec, ...prevChecks].slice(0, 10),
      lastCheckDate: nowIso,
      nextReviewAt,
      reviewIntervalDays: intervalDays,
      streak,
      seenQIds: [...new Set([...newSeen, ...prevSeen])].slice(0, 30)
    };
    data.remediation = rem;
    data.updatedAt = nowIso;
    saveProgressDataLight(data);
    return rem[key];
  }

  function getDailyPlanMapLight() {
    return getProgressDataLight().dailyPlan;
  }

  function getDailyPlanStateLight(gradeId = 'g8', dateKey = getLocalDateKeyLight()) {
    const gId = String(gradeId || 'g8').trim() || 'g8';
    const dKey = /^\d{4}-\d{2}-\d{2}$/.test(String(dateKey || '')) ? String(dateKey) : getLocalDateKeyLight();
    const map = getDailyPlanMapLight();
    const gradeEntry = (map[gId] && typeof map[gId] === 'object') ? map[gId] : { minutes: 20, subjectFilter: 'all', days: {} };
    const defaultMins = Number.isFinite(Number(gradeEntry.minutes)) ? Math.max(1, Math.min(180, Math.round(Number(gradeEntry.minutes)))) : 20;
    const subjectFilter = gradeEntry.subjectFilter ? String(gradeEntry.subjectFilter) : 'all';
    const days = (gradeEntry.days && typeof gradeEntry.days === 'object') ? gradeEntry.days : {};
    const day = days[dKey] ? sanitizeDailyPlanDayLight(days[dKey], dKey, defaultMins) : sanitizeDailyPlanDayLight({}, dKey, defaultMins);

    // طيّ زمني متسلسل للمؤجلات عبر الأيام السابقة حتى يُغلق أي تأجيل أُنجز لاحقاً مع دعم إعادة التأجيل
    const activeDeferred = {};
    const sortedPrevKeys = Object.keys(days).filter((k) => k < dKey).sort();
    sortedPrevKeys.forEach((prevKey) => {
      const prevDay = days[prevKey];
      if (!prevDay || typeof prevDay !== 'object') return;
      const defMap = prevDay.deferred || {};
      const prevComp = prevDay.completed || {};

      Object.entries(defMap).forEach(([taskKey, info]) => {
        if (!info || typeof info !== 'object') return;
        activeDeferred[taskKey] = { ...info, fromDate: prevKey };
      });

      Object.entries(prevComp).forEach(([cKey, cInfo]) => {
        delete activeDeferred[cKey];
        const compLessonKey = cInfo && cInfo.lessonKey ? String(cInfo.lessonKey) : '';
        if (compLessonKey) {
          Object.keys(activeDeferred).forEach((dTaskKey) => {
            const dEntry = activeDeferred[dTaskKey];
            if (dEntry && dEntry.lessonKey && String(dEntry.lessonKey) === compLessonKey) {
              delete activeDeferred[dTaskKey];
            }
          });
        }
      });
    });

    const priorDeferred = {};
    const todayCompletedLessonKeys = new Set(
      Object.values(day.completed || {}).map((c) => c && c.lessonKey ? String(c.lessonKey) : '').filter(Boolean)
    );
    const todayDeferredLessonKeys = new Set(
      Object.values(day.deferred || {}).map((d) => d && d.lessonKey ? String(d.lessonKey) : '').filter(Boolean)
    );

    Object.entries(activeDeferred).forEach(([taskKey, info]) => {
      if (!info || typeof info !== 'object') return;
      const until = String(info.deferUntilDate || '');
      if (until && until > dKey) return;
      if (day.completed && day.completed[taskKey]) return;
      if (day.deferred && day.deferred[taskKey]) return;
      const lKey = info.lessonKey ? String(info.lessonKey) : '';
      if (lKey && (todayCompletedLessonKeys.has(lKey) || todayDeferredLessonKeys.has(lKey))) return;
      priorDeferred[taskKey] = info;
    });

    return {
      gradeId: gId,
      dateKey: dKey,
      minutes: day.minutes || defaultMins,
      subjectFilter,
      day,
      priorDeferred
    };
  }

  function saveDailyPlanStateLight(gradeId = 'g8', dateKey = getLocalDateKeyLight(), updaterOrPatch = {}) {
    const gId = String(gradeId || 'g8').trim() || 'g8';
    const dKey = /^\d{4}-\d{2}-\d{2}$/.test(String(dateKey || '')) ? String(dateKey) : getLocalDateKeyLight();
    const data = getProgressDataLight();
    const dailyPlan = sanitizeDailyPlanMapLight(data.dailyPlan);
    const existingGrade = dailyPlan[gId] || { minutes: 20, subjectFilter: 'all', days: {} };
    const currentDay = existingGrade.days[dKey]
      ? sanitizeDailyPlanDayLight(existingGrade.days[dKey], dKey, existingGrade.minutes)
      : sanitizeDailyPlanDayLight({}, dKey, existingGrade.minutes);

    const working = {
      gradeId: gId,
      dateKey: dKey,
      minutes: existingGrade.minutes,
      subjectFilter: existingGrade.subjectFilter,
      day: {
        ...currentDay,
        completed: { ...currentDay.completed },
        deferred: { ...currentDay.deferred },
        opened: { ...currentDay.opened }
      }
    };

    const next = typeof updaterOrPatch === 'function'
      ? (updaterOrPatch(working) || working)
      : { ...working, ...(updaterOrPatch || {}) };

    const cleanMins = Number.isFinite(Number(next.minutes)) ? Math.max(1, Math.min(180, Math.round(Number(next.minutes)))) : existingGrade.minutes;
    const cleanFilter = next.subjectFilter ? String(next.subjectFilter) : existingGrade.subjectFilter;
    const nextDay = sanitizeDailyPlanDayLight({ ...(next.day || working.day), minutes: cleanMins }, dKey, cleanMins);

    const updatedDays = { ...existingGrade.days, [dKey]: nextDay };
    const trimmedDays = {};
    Object.keys(updatedDays).sort().slice(-21).forEach((k) => {
      trimmedDays[k] = updatedDays[k];
    });

    dailyPlan[gId] = {
      minutes: cleanMins,
      subjectFilter: cleanFilter,
      days: trimmedDays
    };
    data.dailyPlan = dailyPlan;
    data.updatedAt = new Date().toISOString();
    saveProgressDataLight(data);
    return getDailyPlanStateLight(gId, dKey);
  }

  function clearProgressDataLight() {
    saveProgressDataLight({ visitedLessons: {}, lessonVisitsByDate: {}, quizHistory: [], remediation: {}, dailyPlan: {}, updatedAt: null });
    window.QuizDiagnostics?.render();
    window.DailyPlanManager?.render();
    window.LessonSteps?.clearProgress();
    if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
      window.A11yManager.announce('تم مسح سجل التقدم والاختبارات المحلي');
    }
  }

  async function invokeReportMethod(methodName, args = []) {
    const ok = await window.CurriculumLoader.ensureModuleLoaded('reports');
    if (!ok || !window.__REPORTS_MODULE_READY__ || !window.ReportManager) return undefined;
    if (typeof window.ReportManager[methodName] === 'function') {
      return window.ReportManager[methodName](...args);
    }
    return undefined;
  }

  if (!window.__REPORTS_MODULE_READY__) {
    window.ReportManager = {
      init: syncStudentProfileInputsLight,
      getStudentProfile: getStudentProfileLight,
      saveStudentProfile: saveStudentProfileLight,
      saveProfileFromInputs: saveProfileFromInputsLight,
      getProgressData: getProgressDataLight,
      recordLessonVisit: recordLessonVisitLight,
      recordQuizResult: recordQuizResultLight,
      recordRemediationCheck: recordRemediationCheckLight,
      getLocalDateKey: getLocalDateKeyLight,
      getDailyPlanMap: getDailyPlanMapLight,
      getDailyPlanState: getDailyPlanStateLight,
      saveDailyPlanState: saveDailyPlanStateLight,
      clearProgressData: clearProgressDataLight,
      closeModal() {
        const modal = document.getElementById('reportsCenterModal');
        if (modal) modal.classList.add('hidden');
      },
      async openModal(tab = 'progress') {
        const modal = document.getElementById('reportsCenterModal');
        const bodyEl = document.getElementById('reportsModalBody');
        if (modal) modal.classList.remove('hidden');
        if (bodyEl) bodyEl.innerHTML = window.CurriculumLoader.renderLoadingHTML('مركز التقارير والطباعة A4');
        const ok = await window.CurriculumLoader.ensureModuleLoaded('reports');
        if (!ok || !window.__REPORTS_MODULE_READY__) {
          if (bodyEl) {
            const safeTab = String(tab || 'progress').replace(/[^a-z_]/gi, '');
            bodyEl.innerHTML = window.CurriculumLoader.renderErrorHTML('مركز التقارير والطباعة A4', `openReportsCenterModal('${safeTab}')`);
          }
          return;
        }
        return window.ReportManager.openModal(tab);
      },
      switchTab: (tab) => invokeReportMethod('switchTab', [tab]),
      printCurrentLesson: (withSolutions = true) => invokeReportMethod('printCurrentLesson', [withSolutions]),
      printCurrentChapterReview: (withSolutions = true) => invokeReportMethod('printCurrentChapterReview', [withSolutions]),
      printExamPaper: (withSolutions = false) => invokeReportMethod('printExamPaper', [withSolutions]),
      printInteractiveQuiz: () => invokeReportMethod('printInteractiveQuiz'),
      printCustomQuizPaper: (payload) => invokeReportMethod('printCustomQuizPaper', [payload]),
      printActiveReport: () => invokeReportMethod('printActiveReport'),
      exportReportHTML: (type, opts) => invokeReportMethod('exportReportHTML', [type, opts]),
      exportReportCSV: (type) => invokeReportMethod('exportReportCSV', [type]),
      exportReportJSON: (type) => invokeReportMethod('exportReportJSON', [type]),
      runCurriculumAudit: (onProgress) => invokeReportMethod('runCurriculumAudit', [onProgress]),
      setIncludeLessonSolutions: (val) => invokeReportMethod('setIncludeLessonSolutions', [val]),
      refreshAudit: () => invokeReportMethod('refreshAudit'),
      buildGuardianWeeklySnapshot: (opts) => invokeReportMethod('buildGuardianWeeklySnapshot', [opts]),
      setGuardianWeekOffset: (offset) => invokeReportMethod('setGuardianWeekOffset', [offset]),
      setGuardianSubjectFilter: (val) => invokeReportMethod('setGuardianSubjectFilter', [val]),
      setGuardianHideIdentity: (val) => invokeReportMethod('setGuardianHideIdentity', [val]),
      copyGuardianTextSummary: (btnEl) => invokeReportMethod('copyGuardianTextSummary', [btnEl])
    };

    window.openReportsCenterModal = (tab = 'progress') => window.ReportManager.openModal(tab);
    window.closeReportsCenterModal = () => window.ReportManager.closeModal();
    window.switchReportTab = (tab) => window.ReportManager.switchTab(tab);
    window.printCurrentLesson = (withSolutions = true) => window.ReportManager.printCurrentLesson(withSolutions);
    window.printCurrentChapterReview = (withSolutions = true) => window.ReportManager.printCurrentChapterReview(withSolutions);
    window.exportCurrentExamHTML = async (withSolutions) => {
      const ok = await window.CurriculumLoader.ensureModuleLoaded('reports');
      if (!ok || !window.__REPORTS_MODULE_READY__ || typeof window.exportCurrentExamHTML !== 'function') return;
      return window.exportCurrentExamHTML(withSolutions);
    };
    window.exportCurrentChapterReviewHTML = () => window.ReportManager.exportReportHTML('review', { withSolutions: true });
    window.saveStudentProfileFromSettings = () => {
      saveProfileFromInputsLight('settings');
      const statusEl = document.getElementById('settingsProfileSavedMsg');
      if (statusEl) {
        statusEl.textContent = '✓ تم الحفظ';
        setTimeout(() => { statusEl.textContent = ''; }, 2500);
      }
    };
    window.clearStudentProgressHistory = () => {
      if (confirm('هل تريد مسح سجل الدروس المُطالعة ونتائج الاختبارات المحلية من هذا الجهاز؟')) {
        clearProgressDataLight();
      }
    };
  }

  // -----------------------------------------------------------------------
  // 2. واجهة FlashcardsEngine الخفيفة (الشارات والنسخ الاحتياطي فوري + تحميل كسول عند الفتح)
  // -----------------------------------------------------------------------
  const FC_SRS_KEY = 'flashcards_srs_v1';
  const FC_STATS_KEY = 'flashcards_stats_v1';
  const FC_CUSTOM_KEY = 'flashcards_custom_v1';
  const FC_SUBJECT_SPECS_LIGHT = (typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : []).map((s) => ({
    id: s.id,
    gradeId: s.gradeId || 'g8',
    icon: s.icon,
    name: s.flashcardsName || s.shortName
  }));

  function loadFcSRS() {
    try {
      const raw = safeLsGet(FC_SRS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
    } catch { return {}; }
  }

  function sanitizeDailyReviewsLight(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    Object.keys(raw)
      .filter((dk) => /^\d{4}-\d{2}-\d{2}$/.test(dk))
      .sort()
      .slice(-35)
      .forEach((dk) => {
        const n = Math.max(0, Math.round(Number(raw[dk]) || 0));
        if (n > 0) out[dk] = n;
      });
    return out;
  }

  function loadFcStats() {
    try {
      const d = new Date();
      const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const raw = safeLsGet(FC_STATS_KEY);
      const src = raw ? JSON.parse(raw) : {};
      const sameDay = src && src.todayDate === today;
      return {
        dailyGoal: Math.max(5, Math.min(100, Number(src && src.dailyGoal) || 20)),
        streakDays: Math.max(0, Number(src && src.streakDays) || 0),
        lastStudyDate: (src && src.lastStudyDate) || null,
        todayDate: today,
        todayReviewed: sameDay ? Math.max(0, Number(src && src.todayReviewed) || 0) : 0,
        totalReviewed: Math.max(0, Number(src && src.totalReviewed) || 0),
        bookmarks: Array.isArray(src && src.bookmarks) ? [...new Set(src.bookmarks.map(String))] : [],
        subjectTotals: (src && src.subjectTotals && typeof src.subjectTotals === 'object') ? { ...src.subjectTotals } : {},
        dailyReviews: sanitizeDailyReviewsLight(src && src.dailyReviews)
      };
    } catch {
      return { dailyGoal: 20, streakDays: 0, lastStudyDate: null, todayDate: '', todayReviewed: 0, totalReviewed: 0, bookmarks: [], subjectTotals: {}, dailyReviews: {} };
    }
  }

  function loadFcCustom() {
    try {
      const raw = safeLsGet(FC_CUSTOM_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter((c) => c && c.id && c.front && c.back) : [];
    } catch { return []; }
  }

  function countFcDueLight(nowMs = Date.now(), gradeId = null) {
    const srsMap = loadFcSRS();
    let totalDue = 0;
    let totalMastered = 0;
    let totalActive = 0;
    const bySubject = {};
    const specs = gradeId
      ? FC_SUBJECT_SPECS_LIGHT.filter((s) => s.gradeId === String(gradeId))
      : FC_SUBJECT_SPECS_LIGHT;
    const allowedIds = new Set(specs.map((s) => Number(s.id)));
    specs.forEach((s) => {
      bySubject[s.id] = { due: 0, mastered: 0, learning: 0, review: 0, totalTracked: 0 };
    });

    Object.entries(srsMap).forEach(([cardId, rec]) => {
      if (!rec) return;
      const m = String(cardId || '').match(/^fc_(?:native|rule|quiz|ex|custom)_(\d+)/);
      const cid = Number(rec.c) || (m ? Number(m[1]) : 3);
      if (gradeId && !allowedIds.has(cid)) return;
      totalActive++;
      const bucket = bySubject[cid];
      const state = rec.s || ((Number(rec.i) || 0) >= 21 ? 'mastered' : 'review');
      const isDue = (Number(rec.d) || 0) <= nowMs;
      if (isDue) totalDue++;
      if (state === 'mastered') totalMastered++;
      if (bucket) {
        bucket.totalTracked++;
        if (isDue) bucket.due++;
        if (state === 'mastered') bucket.mastered++;
        else if (state === 'learning') bucket.learning++;
        else bucket.review++;
      }
    });
    return { totalDue, totalMastered, totalActive, bySubject };
  }

  function syncFcDueBadgesLight() {
    const activeGrade = (typeof GradeRegistry !== 'undefined' && typeof GradeRegistry.getActiveId === 'function')
      ? GradeRegistry.getActiveId()
      : null;
    const { totalDue } = countFcDueLight(Date.now(), activeGrade);
    ['headerFlashcardsDueBadge'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (totalDue > 0) {
        el.innerText = totalDue > 99 ? '99+' : String(totalDue);
        el.classList.remove('hidden');
      } else {
        el.innerText = '0';
        el.classList.add('hidden');
      }
    });
  }

  if (!window.__FLASHCARDS_MODULE_READY__) {
    window.FlashcardsEngine = {
      SUBJECT_SPECS: FC_SUBJECT_SPECS_LIGHT,
      init: syncFcDueBadgesLight,
      syncDueBadges: syncFcDueBadgesLight,
      exportState() {
        return {
          srs: loadFcSRS(),
          stats: loadFcStats(),
          customCards: loadFcCustom()
        };
      },
      importState(payload) {
        if (!payload || typeof payload !== 'object') return false;
        if (payload.srs && typeof payload.srs === 'object' && !Array.isArray(payload.srs)) {
          safeLsSet(FC_SRS_KEY, JSON.stringify(payload.srs));
        }
        if (payload.stats && typeof payload.stats === 'object') {
          safeLsSet(FC_STATS_KEY, JSON.stringify(payload.stats));
        }
        if (Array.isArray(payload.customCards)) {
          safeLsSet(FC_CUSTOM_KEY, JSON.stringify(payload.customCards));
        }
        syncFcDueBadgesLight();
        return true;
      },
      getSummaryForReport(options = {}) {
        const gradeId = (options && options.gradeId) ? String(options.gradeId) : null;
        const stats = loadFcStats();
        const { totalDue, totalMastered, totalActive, bySubject } = countFcDueLight(Date.now(), gradeId);
        const customAll = loadFcCustom();
        const specs = gradeId
          ? FC_SUBJECT_SPECS_LIGHT.filter((s) => s.gradeId === gradeId)
          : FC_SUBJECT_SPECS_LIGHT;
        const allowedIds = new Set(specs.map((s) => Number(s.id)));
        const customCount = gradeId
          ? customAll.filter((c) => allowedIds.has(Number(c.currId))).length
          : customAll.length;
        const subjectRows = specs.map((spec) => {
          const b = bySubject[spec.id] || { due: 0, mastered: 0, learning: 0, review: 0, totalTracked: 0 };
          const reviewsCount = Number((stats.subjectTotals && stats.subjectTotals[spec.id]) || 0);
          return {
            id: spec.id,
            icon: spec.icon,
            name: spec.name,
            totalTracked: b.totalTracked,
            due: b.due,
            mastered: b.mastered,
            learning: b.learning,
            review: b.review,
            reviewsCount
          };
        });
        return {
          totalReviewed: stats.totalReviewed,
          todayReviewed: stats.todayReviewed,
          dailyGoal: stats.dailyGoal,
          streakDays: stats.streakDays,
          bookmarksCount: (stats.bookmarks || []).length,
          customCount,
          totalActive,
          totalDue,
          totalMastered,
          masteryPct: totalActive > 0 ? Math.round((totalMastered / totalActive) * 100) : 0,
          dailyReviews: { ...(stats.dailyReviews || {}) },
          srsLastReviewedByDate: (() => {
            const byDate = {};
            const srs = loadFcSRS();
            Object.values(srs).forEach((rec) => {
              const lr = Number(rec && rec.lr) || 0;
              if (lr <= 0) return;
              const dk = getLocalDateKeyLight(lr);
              byDate[dk] = (byDate[dk] || 0) + 1;
            });
            return byDate;
          })(),
          subjectRows
        };
      },
      close() {
        const modal = document.getElementById('flashcardsModal');
        if (modal) modal.classList.add('hidden');
      },
      async open(options = {}) {
        const modal = document.getElementById('flashcardsModal');
        const body = document.getElementById('flashcardsModalBody');
        if (modal) modal.classList.remove('hidden');
        if (body) body.innerHTML = window.CurriculumLoader.renderLoadingHTML('بطاقات المراجعة الذكية (SRS)');
        const ok = await window.CurriculumLoader.ensureModuleLoaded('flashcards');
        if (!ok || !window.__FLASHCARDS_MODULE_READY__) {
          if (body) body.innerHTML = window.CurriculumLoader.renderErrorHTML('بطاقات المراجعة الذكية (SRS)', 'openFlashcardsModal()');
          return;
        }
        return window.FlashcardsEngine.open(options);
      }
    };

    window.openFlashcardsModal = (options = {}) => window.FlashcardsEngine.open(options);
    window.closeFlashcardsModal = () => window.FlashcardsEngine.close();
    window.openFlashcardsForCurrentLesson = async () => {
      const modal = document.getElementById('flashcardsModal');
      const body = document.getElementById('flashcardsModalBody');
      if (modal) modal.classList.remove('hidden');
      if (body) body.innerHTML = window.CurriculumLoader.renderLoadingHTML('بطاقات المراجعة الذكية للدرس');
      const ok = await window.CurriculumLoader.ensureModuleLoaded('flashcards');
      if (!ok || !window.__FLASHCARDS_MODULE_READY__ || typeof window.openFlashcardsForCurrentLesson !== 'function') {
        if (body) body.innerHTML = window.CurriculumLoader.renderErrorHTML('بطاقات المراجعة الذكية للدرس', 'openFlashcardsForCurrentLesson()');
        return;
      }
      return window.openFlashcardsForCurrentLesson();
    };
  }

  // -----------------------------------------------------------------------
  // 3. أغلفة منشئ الاختبار المخصص (CustomQuizBuilder)
  // -----------------------------------------------------------------------
  if (!window.__QUIZ_BUILDER_MODULE_READY__) {
    window.closeCustomQuizBuilder = () => {
      const overlay = document.getElementById('customQuizBuilderModal');
      if (overlay) overlay.classList.add('hidden');
    };

    window.openCustomQuizBuilder = async (currId, chapterId, options = {}) => {
      const overlay = document.getElementById('customQuizBuilderModal');
      const loadingEl = document.getElementById('cqbLoadingState');
      const bodyEl = document.getElementById('cqbBodyContent');
      if (overlay) overlay.classList.remove('hidden');
      if (loadingEl) loadingEl.classList.remove('hidden');
      if (bodyEl) bodyEl.classList.add('hidden');

      const ok = await window.CurriculumLoader.ensureModuleLoaded('quiz_builder');
      if (!ok || !window.__QUIZ_BUILDER_MODULE_READY__ || !window.CustomQuizBuilder) {
        window.closeCustomQuizBuilder();
        alert('تعذر تحميل منشئ الاختبار المخصص. تحقق من اتصالك ثم أعد المحاولة.');
        return;
      }
      return window.CustomQuizBuilder.open(currId, chapterId, options);
    };

    window.openCustomQuizBuilderFromExams = async () => {
      const overlay = document.getElementById('customQuizBuilderModal');
      const loadingEl = document.getElementById('cqbLoadingState');
      const bodyEl = document.getElementById('cqbBodyContent');
      if (overlay) overlay.classList.remove('hidden');
      if (loadingEl) loadingEl.classList.remove('hidden');
      if (bodyEl) bodyEl.classList.add('hidden');

      const ok = await window.CurriculumLoader.ensureModuleLoaded('quiz_builder');
      if (!ok || !window.__QUIZ_BUILDER_MODULE_READY__ || !window.CustomQuizBuilder) {
        window.closeCustomQuizBuilder();
        alert('تعذر تحميل منشئ الاختبار المخصص. تحقق من اتصالك ثم أعد المحاولة.');
        return;
      }
      return window.CustomQuizBuilder.openFromExams();
    };

    window.openLessonForReview = async (currId, lessonId) => {
      const cId = Number(currId) || 3;
      if (window.appData) {
        window.appData.currentCurriculumId = cId;
        window.appData.currentLessonId = lessonId;
        if (typeof saveData === 'function') saveData();
      }
      if (window.NavManager && !window.NavManager.isApplyingRoute && typeof window.NavManager.navigate === 'function') {
        await window.NavManager.navigate({ view: 'study', subjectId: cId }, { force: true });
      } else if (typeof switchTab === 'function') {
        switchTab('study');
      }
      const contentEl = document.getElementById('studyContentArea');
      if (contentEl) contentEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  }

  // -----------------------------------------------------------------------
  // 4. أغلفة المعلم الذكي التفاعلي (Tutor Lazy Wrappers)
  // -----------------------------------------------------------------------
  function ensureTutorPanelShownLight() {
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

  async function ensureTutorBeforeInvoke() {
    ensureTutorPanelShownLight();
    const chatMessages = document.getElementById('chatMessages');
    let tempLoader = null;
    if (chatMessages && !window.__TUTOR_MODULE_READY__) {
      tempLoader = document.createElement('div');
      tempLoader.className = 'message assistant tutor-lazy-placeholder';
      tempLoader.innerHTML = window.CurriculumLoader.renderLoadingHTML('المعلم الذكي التفاعلي');
      chatMessages.appendChild(tempLoader);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    const ok = await window.CurriculumLoader.ensureTutorReadyForCurrentLesson({ silent: true });
    if (tempLoader && tempLoader.parentNode) tempLoader.remove();
    if (!ok || !window.__TUTOR_MODULE_READY__) {
      if (chatMessages) {
        const errDiv = document.createElement('div');
        errDiv.className = 'message assistant';
        errDiv.innerHTML = '<span style="color:#b91c1c;font-weight:700;">تعذر تحميل وحدة المعلم الذكي. تحقق من الاتصال ثم أعد المحاولة.</span>';
        chatMessages.appendChild(errDiv);
      }
      return false;
    }
    return true;
  }

  if (!window.__TUTOR_MODULE_READY__) {
    window.__tutorSessionState = window.__tutorSessionState || {
      lastContext: null,
      activeRef: null,
      msgSeq: 0,
      contextsById: {},
      quizSeq: 0,
      quizzesById: {}
    };

    window.onExplanationLevelChanged = () => {
      const sel = document.getElementById('explanationLevelSelect');
      if (!sel) return;
      const val = sel.value || 'standard';
      safeLsSet('tutor_explanation_level', val);
      if (window.__tutorSessionState) {
        window.__tutorSessionState.preferredLevel = val;
      }
    };

    window.clearTutorActiveContext = () => {
      if (window.__tutorSessionState) {
        window.__tutorSessionState.activeRef = null;
      }
      const strip = document.getElementById('tutorContextStrip');
      const lbl = document.getElementById('tutorContextLabel');
      if (lbl) lbl.textContent = '';
      if (strip) strip.classList.add('hidden');
    };

    window.sendChatMessage = async (customQuery = null) => {
      const ok = await ensureTutorBeforeInvoke();
      if (!ok || typeof window.sendChatMessage !== 'function') return;
      return window.sendChatMessage(customQuery);
    };

    window.askTutorForExercise = async (chunkIdx, exIdx, qIdx, mode = 'simplify') => {
      const ok = await ensureTutorBeforeInvoke();
      if (!ok || typeof window.askTutorForExercise !== 'function') return;
      return window.askTutorForExercise(chunkIdx, exIdx, qIdx, mode);
    };

    window.askTutorForEnglishSection = async (chunkIdx, sectionIdx, showExplanation = false) => {
      const ok = await ensureTutorBeforeInvoke();
      if (!ok || typeof window.askTutorForEnglishSection !== 'function') return;
      return window.askTutorForEnglishSection(chunkIdx, sectionIdx, showExplanation);
    };

    window.askTutorForChunk = async (chunkIdx, mode = 'simplify') => {
      const ok = await ensureTutorBeforeInvoke();
      if (!ok || typeof window.askTutorForChunk !== 'function') return;
      return window.askTutorForChunk(chunkIdx, mode);
    };

    window.askTutorAboutSelection = async (selectedText, chunkIdx = 0) => {
      const ok = await ensureTutorBeforeInvoke();
      if (!ok || typeof window.askTutorAboutSelection !== 'function') return;
      return window.askTutorAboutSelection(selectedText, chunkIdx);
    };
  }
})();
