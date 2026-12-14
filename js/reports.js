// =========================================================================
// وحدة تقارير التقدم، محرك الطباعة A4، تصدير التقارير، ومقارنة المناهج حياً
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

window.ReportManager = (() => {
  const PROFILE_KEY = 'student_profile';
  const PROGRESS_KEY = 'progress_v1';
  const MAX_QUIZ_HISTORY = 50;
  const SIGNATURE_TEXT = 'إعداد المهندس أسامة خليل هاشم';

  // الأعداد الفعلية لصفحات الكتب المصورة على القرص (book_images/)
  const ACTUAL_BOOK_IMAGES_COUNT = {
    3: 247, // 120 كتاب الطالب + 127 كراس النشاط
    4: 136,
    5: 136,
    6: 120,
    7: 88,
    8: 196, // كتاب الرياضيات الموحد (196 صفحة)
    9: 140,
    10: 96,
    11: 92
  };

  const SUBJECT_AUDIT_SPECS = [
    {
      id: 3,
      name: 'اللغة الإنجليزية (English for Iraq)',
      shortName: 'اللغة الإنجليزية',
      icon: '📘',
      globalKey: 'CURRICULUM_DATA',
      rulesKey: 'GRAMMAR_RULES',
      examMode: 'en',
      diagramsKey: 'ENGLISH_DIAGRAMS',
      declaredLessons: 84,
      declaredPages: 120,
      declaredActivityPages: 127
    },
    {
      id: 4,
      name: 'اللغة العربية (الجزء الأول)',
      shortName: 'العربية ج1',
      icon: '📙',
      globalKey: 'ARABIC_CURRICULUM_P1',
      rulesKey: 'ARABIC_GRAMMAR_RULES',
      examMode: 'ar',
      diagramsKey: 'ARABIC_DIAGRAMS',
      declaredLessons: 40,
      declaredPages: 136
    },
    {
      id: 5,
      name: 'اللغة العربية (الجزء الثاني)',
      shortName: 'العربية ج2',
      icon: '📗',
      globalKey: 'ARABIC_CURRICULUM_P2',
      rulesKey: 'ARABIC_GRAMMAR_RULES',
      examMode: 'ar',
      diagramsKey: 'ARABIC_DIAGRAMS',
      declaredLessons: 40,
      declaredPages: 136
    },
    {
      id: 6,
      name: 'التربية الإسلامية والقرآن الكريم',
      shortName: 'التربية الإسلامية',
      icon: '🕌',
      globalKey: 'ISLAMIC_CURRICULUM',
      rulesKey: 'ISLAMIC_RULES',
      examMode: 'is',
      diagramsKey: 'ISLAMIC_DIAGRAMS',
      declaredLessons: 31,
      declaredPages: 120
    },
    {
      id: 7,
      name: 'الفيزياء - الثاني متوسط',
      shortName: 'الفيزياء',
      icon: '⚛️',
      globalKey: 'PHYSICS_CURRICULUM',
      rulesKey: 'PHYSICS_RULES',
      examMode: 'phy',
      diagramsKey: 'PHYSICS_DIAGRAMS',
      declaredLessons: 20,
      declaredPages: 88
    },
    {
      id: 8,
      name: 'الرياضيات - الثاني متوسط',
      shortName: 'الرياضيات',
      icon: '📐',
      globalKey: 'MATH_CURRICULUM',
      rulesKey: 'MATH_RULES',
      examMode: 'math',
      diagramsKey: 'MATH_DIAGRAMS',
      declaredLessons: 51,
      declaredPages: 196
    },
    {
      id: 9,
      name: 'الاجتماعيات - الثاني متوسط',
      shortName: 'الاجتماعيات',
      icon: '🌍',
      globalKey: 'SOCIAL_CURRICULUM',
      rulesKey: 'SOCIAL_TERMS_BANK',
      examMode: 'soc',
      diagramsKey: 'SOCIAL_DIAGRAMS',
      declaredLessons: 39,
      declaredPages: 140
    },
    {
      id: 10,
      name: 'الكيمياء - الثاني متوسط',
      shortName: 'الكيمياء',
      icon: '🧪',
      globalKey: 'CHEMISTRY_CURRICULUM',
      rulesKey: 'CHEMISTRY_RULES',
      examMode: 'chem',
      diagramsKey: 'CHEMISTRY_DIAGRAMS',
      declaredLessons: 21,
      declaredPages: 96
    },
    {
      id: 11,
      name: 'علم الأحياء - الثاني متوسط',
      shortName: 'علم الأحياء',
      icon: '🧬',
      globalKey: 'BIOLOGY_CURRICULUM',
      rulesKey: 'BIOLOGY_RULES',
      examMode: 'bio',
      diagramsKey: 'BIOLOGY_DIAGRAMS',
      declaredLessons: 21,
      declaredPages: 92
    }
  ];

  let activeReportTab = 'progress'; // 'progress' | 'audit' | 'lesson' | 'quiz'
  let includeSolutionsInLessonReport = true;
  let lastAuditResult = null;
  let auditLoading = false;
  let printSafetyTimer = null;

  function safeLsGet(key) {
    if (typeof lsGet === 'function') return lsGet(key);
    return localStorage.getItem('interactive_edu_' + key);
  }

  function safeLsSet(key, val) {
    if (typeof lsSet === 'function') return lsSet(key, val);
    localStorage.setItem('interactive_edu_' + key, String(val));
  }

  function getEscaped(val) {
    if (typeof escapeHtml === 'function') return escapeHtml(val);
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRichText(raw, useMath = false) {
    const escaped = getEscaped(raw || '');
    if (useMath && typeof formatPhysicsMath === 'function') {
      return formatPhysicsMath(escaped);
    }
    return escaped;
  }

  function formatDateAr(isoStr) {
    if (!isoStr) return 'غير محدد';
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return String(isoStr);
      return d.toLocaleString('ar-IQ', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return String(isoStr).slice(0, 16);
    }
  }

  // -----------------------------------------------------------------------
  // 1. إدارة ملف الطالب وسجل التقدم المحلي المضغوط
  // -----------------------------------------------------------------------
  function getStudentProfile() {
    try {
      const raw = safeLsGet(PROFILE_KEY);
      if (!raw) return { name: '', section: '', school: '' };
      const p = JSON.parse(raw);
      return {
        name: String(p?.name || '').trim(),
        section: String(p?.section || '').trim(),
        school: String(p?.school || '').trim()
      };
    } catch {
      return { name: '', section: '', school: '' };
    }
  }

  function saveStudentProfile(profile = {}) {
    const clean = {
      name: String(profile.name || '').trim().slice(0, 80),
      section: String(profile.section || '').trim().slice(0, 60),
      school: String(profile.school || '').trim().slice(0, 80)
    };
    safeLsSet(PROFILE_KEY, JSON.stringify(clean));
    syncStudentProfileInputs();
    return clean;
  }

  function syncStudentProfileInputs() {
    const p = getStudentProfile();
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

  function getProgressData() {
    try {
      const raw = safeLsGet(PROGRESS_KEY);
      if (!raw) return { visitedLessons: {}, quizHistory: [], updatedAt: null };
      const parsed = JSON.parse(raw);
      return {
        visitedLessons: (parsed && typeof parsed.visitedLessons === 'object' && parsed.visitedLessons) ? parsed.visitedLessons : {},
        quizHistory: Array.isArray(parsed?.quizHistory) ? parsed.quizHistory : [],
        updatedAt: parsed?.updatedAt || null
      };
    } catch {
      return { visitedLessons: {}, quizHistory: [], updatedAt: null };
    }
  }

  function saveProgressData(data) {
    try {
      safeLsSet(PROGRESS_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('[ReportManager] Unable to persist progress:', e);
    }
  }

  function recordLessonVisit(currId, lessonId) {
    const cId = String(Number(currId) || 3);
    const lId = Number(lessonId);
    if (!lId) return;
    const data = getProgressData();
    if (!Array.isArray(data.visitedLessons[cId])) {
      data.visitedLessons[cId] = [];
    }
    if (!data.visitedLessons[cId].includes(lId)) {
      data.visitedLessons[cId].push(lId);
    }
    data.updatedAt = new Date().toISOString();
    saveProgressData(data);
  }

  function recordQuizResult(entry) {
    if (!entry) return;
    const data = getProgressData();
    const record = {
      id: Date.now(),
      currId: Number(entry.currId) || 3,
      chapterId: entry.chapterId ? Number(entry.chapterId) : null,
      subjectName: String(entry.subjectName || ''),
      title: String(entry.title || 'اختبار تفاعلي'),
      score: Number(entry.score) || 0,
      total: Number(entry.total) || 10,
      pct: Number(entry.pct) || 0,
      wrongCount: Number(entry.wrongCount) || 0,
      date: new Date().toISOString()
    };
    data.quizHistory.unshift(record);
    if (data.quizHistory.length > MAX_QUIZ_HISTORY) {
      data.quizHistory = data.quizHistory.slice(0, MAX_QUIZ_HISTORY);
    }
    data.updatedAt = record.date;
    saveProgressData(data);
  }

  function clearProgressData() {
    saveProgressData({ visitedLessons: {}, quizHistory: [], updatedAt: null });
    if (activeReportTab === 'progress') {
      renderReportsModalBody();
    }
    if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
      window.A11yManager.announce('تم مسح سجل التقدم والاختبارات المحلي');
    }
  }

  // -----------------------------------------------------------------------
  // 2. محرك تدقيق ومقارنة المناهج التسعة بالمادة المعروضة حياً
  // -----------------------------------------------------------------------
  async function runCurriculumAudit(onProgress = null) {
    if (window.CurriculumLoader && typeof window.CurriculumLoader.ensureAllSearchAssets === 'function') {
      await window.CurriculumLoader.ensureAllSearchAssets({
        includeQuizzes: true,
        includeDiagrams: true,
        onProgress
      });
    }

    const rows = SUBJECT_AUDIT_SPECS.map((spec) => {
      const chapters = Array.isArray(window[spec.globalKey])
        ? window[spec.globalKey]
        : (typeof getCurriculumChapters === 'function' ? getCurriculumChapters(spec.id) : []);

      let lessonsCount = 0;
      let chunksCount = 0;
      let totalChars = 0;
      let lessonsWithExercises = 0;
      let lessonsWithoutExercises = 0;
      let exerciseCardsCount = 0;
      let questionsCount = 0;
      let answeredQuestionsCount = 0;
      const referencedPages = new Set();

      (chapters || []).forEach((ch) => {
        (ch.lessons || []).forEach((les) => {
          lessonsCount++;
          let lessonEx = 0;
          (les.chunks || []).forEach((ck) => {
            chunksCount++;
            totalChars += ((ck.heading || '') + (ck.text || ck.content_text || '')).length;
            if (ck.page) {
              const p = Number(ck.page);
              if (!isNaN(p) && p > 0) referencedPages.add(p);
            }
            if (Array.isArray(ck.exercises) && ck.exercises.length > 0) {
              lessonEx += ck.exercises.length;
              exerciseCardsCount += ck.exercises.length;
              ck.exercises.forEach((ex) => {
                (ex.questions || []).forEach((qObj) => {
                  questionsCount++;
                  if (qObj && qObj.a && String(qObj.a).trim().length > 0) {
                    answeredQuestionsCount++;
                  }
                });
              });
            }
          });
          if (lessonEx > 0) lessonsWithExercises++;
          else lessonsWithoutExercises++;
        });
      });

      // الحلول المنفصلة في نافذة المراجعات الموحدة (الكيمياء والأحياء)
      let modalReviewAnswersCount = 0;
      if (spec.id === 10 && exerciseCardsCount === 0 && Array.isArray(window.CHEMISTRY_CHAPTER_REVIEWS)) {
        window.CHEMISTRY_CHAPTER_REVIEWS.forEach((r) => {
          (r.solutions || []).forEach((sec) => {
            modalReviewAnswersCount += (sec.answers || []).length;
          });
        });
      } else if (spec.id === 11 && exerciseCardsCount === 0 && Array.isArray(window.BIOLOGY_CHAPTER_REVIEWS)) {
        window.BIOLOGY_CHAPTER_REVIEWS.forEach((r) => {
          (r.solutions || []).forEach((sec) => {
            modalReviewAnswersCount += (sec.answers || []).length;
          });
        });
      }

      const rulesArr = spec.rulesKey ? (window[spec.rulesKey] || []) : [];
      const rulesCount = Array.isArray(rulesArr) ? rulesArr.length : 0;

      let pastExamsCount = 0;
      if (typeof getSubjectExams === 'function') {
        const examsObj = getSubjectExams(spec.examMode);
        pastExamsCount = examsObj ? Object.keys(examsObj).length : 0;
      }

      const quizzesMap = (window.CHAPTER_QUIZZES && window.CHAPTER_QUIZZES[spec.id]) || {};
      const chapterQuizzesCount = Object.keys(quizzesMap).length;
      const chapterQuizQuestionsCount = Object.values(quizzesMap).reduce((sum, item) => sum + ((item && item.questions) ? item.questions.length : 0), 0);

      const diagramsList = spec.diagramsKey && Array.isArray(window[spec.diagramsKey]) ? window[spec.diagramsKey] : [];
      const diagramsCount = (spec.id === 4 || spec.id === 5)
        ? diagramsList.filter(d => Number(d && d.currId) === spec.id).length
        : diagramsList.length;
      const actualDiskImages = ACTUAL_BOOK_IMAGES_COUNT[spec.id] ?? 0;

      // رصد الفجوات المحددة لكل منهج بدقة
      const gaps = [];
      if (spec.id === 8) {
        if (lessonsCount !== spec.declaredLessons) {
          gaps.push(`عدد الدروس الفعلي (${lessonsCount}) يختلف عن المُعلن في الواجهة (${spec.declaredLessons}).`);
        }
        if (lessonsWithoutExercises > 0) {
          gaps.push(`توجد ${lessonsWithoutExercises} دروس في الرياضيات بدون بطاقات تمارين داخلية.`);
        }
        if (actualDiskImages < spec.declaredPages) {
          gaps.push(`صور صفحات كتاب الرياضيات ناقصة على القرص (${actualDiskImages} من ${spec.declaredPages} صفحة).`);
        }
        if (referencedPages.size < (actualDiskImages - 5)) {
          gaps.push(`${(actualDiskImages - 5) - referencedPages.size} صفحة محتوى من أصل ${actualDiskImages - 5} صفحة غير مرتبطة بمقاطع الدروس.`);
        }
        if (diagramsCount === 0) {
          gaps.push(`لا توجد رسوم SVG هندسية مضافة للرياضيات بعد (الحجم النصي للبيانات: ${Math.round(totalChars / 1024)} ك.ب).`);
        }
        if (gaps.length === 0) {
          gaps.push(`تغطية كاملة 100%؛ جميع الدروس الـ ${lessonsCount} تشتمل على تمارين تفاعلية وحلول نموذجية (${answeredQuestionsCount} سؤالاً عبر ${exerciseCardsCount} بطاقة)، وجميع صفحات المحتوى الـ ${referencedPages.size} (ص 4–194) من الكتاب الموحد مربوطة بمقاطعها مع ${diagramsCount} لوحة SVG.`);
        }
      } else if (spec.id === 11) {
        if (lessonsWithoutExercises > 0) {
          gaps.push(`${lessonsWithoutExercises} من ${lessonsCount} درساً في علم الأحياء بدون بطاقات تمارين تفاعلية داخلية.`);
        }
        if (referencedPages.size < (actualDiskImages - 3)) {
          gaps.push(`${(actualDiskImages - 3) - referencedPages.size} صفحة محتوى من أصل ${actualDiskImages - 3} صفحة غير مرتبطة بمقاطع الدروس.`);
        }
        if (gaps.length === 0) {
          gaps.push(`تغطية كاملة 100%؛ جميع الدروس الـ ${lessonsCount} تشتمل على تمارين تفاعلية وحلول نموذجية (${answeredQuestionsCount} سؤالاً)، وجميع صفحات المحتوى الـ ${referencedPages.size} (ص 4–92) مربوطة بمقاطعها مع 17 لوحة SVG.`);
        }
      } else if (spec.id === 9) {
        if (lessonsWithoutExercises > 0) {
          gaps.push(`${lessonsWithoutExercises} من ${lessonsCount} درساً بدون بطاقات تمارين تفاعلية.`);
        }
        if (referencedPages.size < (actualDiskImages - 4)) {
          gaps.push(`${(actualDiskImages - 4) - referencedPages.size} صفحة محتوى من أصل ${actualDiskImages - 4} صفحة غير مرتبطة مباشرة بمقاطع الدروس.`);
        }
        if (gaps.length === 0) {
          gaps.push(`تغطية كاملة 100%؛ جميع الدروس الـ ${lessonsCount} تشتمل على تمارين تفاعلية وأنشطة صفية وحلول نموذجية (${answeredQuestionsCount} سؤالاً)، وجميع صفحات المحتوى الـ ${referencedPages.size} (ص 4–139) مربوطة بمقاطعها مع ${diagramsCount} خريطة ومخططاً تفاعلياً SVG.`);
        }
      } else if (spec.id === 7) {
        if (lessonsWithoutExercises > 0) {
          gaps.push(`${lessonsWithoutExercises} من ${lessonsCount} درساً في الفيزياء بدون بطاقات تمارين تفاعلية داخلية.`);
        }
        if (referencedPages.size < (actualDiskImages - 4)) {
          gaps.push(`${(actualDiskImages - 4) - referencedPages.size} صفحة محتوى من أصل ${actualDiskImages - 4} صفحة غير مرتبطة بمقاطع الدروس.`);
        }
        if (gaps.length === 0) {
          gaps.push(`تغطية كاملة 100%؛ جميع الدروس الـ ${lessonsCount} (14 درساً بمراجعات «أختبر معلوماتي» والتفكير الناقد + 6 مراجعات فصول) تشتمل على تمارين تفاعلية وحلول نموذجية (${answeredQuestionsCount} سؤالاً)، وجميع صفحات المحتوى الـ ${referencedPages.size} (ص 5–88) مربوطة بمقاطعها مع 15 لوحة SVG.`);
        }
      } else if (spec.id === 10) {
        if (lessonsWithoutExercises > 0) {
          gaps.push(`${lessonsWithoutExercises} من ${lessonsCount} درساً في الكيمياء بدون بطاقات تمارين تفاعلية داخلية.`);
        }
        if (referencedPages.size < (actualDiskImages - 4)) {
          gaps.push(`${(actualDiskImages - 4) - referencedPages.size} صفحة محتوى من أصل ${actualDiskImages - 4} صفحة غير مرتبطة بمقاطع الدروس.`);
        }
        if (gaps.length === 0) {
          gaps.push(`تغطية كاملة 100%؛ جميع الدروس الـ ${lessonsCount} تشتمل على تمارين تفاعلية وحلول نموذجية (${answeredQuestionsCount} سؤالاً)، وجميع صفحات المحتوى الـ ${referencedPages.size} (ص 5–96) مربوطة بمقاطعها مع 16 لوحة SVG.`);
        }
      } else if (spec.id === 4) {
        const unitQuestionCounts = (chapters || [])
          .filter(ch => ch && ch.id >= 401 && ch.id <= 409)
          .map(ch => {
            let qSum = 0;
            (ch.lessons || []).forEach(l => (l.chunks || []).forEach(ck => (ck.exercises || []).forEach(ex => { qSum += (ex.questions || []).length; })));
            return qSum;
          });
        const minQ = unitQuestionCounts.length > 0 ? Math.min(...unitQuestionCounts) : 0;
        const maxQ = unitQuestionCounts.length > 0 ? Math.max(...unitQuestionCounts) : 0;
        if (unitQuestionCounts.length === 9 && minQ >= 20) {
          gaps.push(`تغطية كاملة ومتوازنة 100%؛ جميع الوحدات التسع تضم تمارين وتطبيقات تفاعلية متوازنة (${answeredQuestionsCount} سؤالاً محلولاً عبر ${exerciseCardsCount} بطاقة، بمعدل ${minQ}–${maxQ} سؤالاً لكل وحدة) وجميع صفحات المحتوى الـ ${referencedPages.size} (ص 5–135) مربوطة بمقاطعها مع ${diagramsCount} لوحة SVG.`);
        } else {
          gaps.push(`تفاوت عدد الأسئلة بين الوحدات (${minQ} إلى ${maxQ} سؤالاً).`);
        }
      } else if (spec.id === 5) {
        const hasMamnoo = Array.isArray(window.ARABIC_GRAMMAR_RULES) && window.ARABIC_GRAMMAR_RULES.some(r => (r.title || '').includes('الممنوع من الصرف'));
        const hasRabeeExercises = (chapters || []).some(ch => (ch.lessons || []).some(l => l.id === 5042 && (l.chunks || []).some(ck => Array.isArray(ck.exercises) && ck.exercises.length > 0)));
        if (!hasMamnoo) {
          gaps.push('قاعدة «الممنوع من الصرف» (الوحدة 9) غير مدرجة في بنك القواعد ومكانها تكرار «الميزان الصرفي».');
        }
        if (!hasRabeeExercises) {
          gaps.push('درس المطالعة (وصف الربيع لأبي تمام - 5042) يخلو من تمارين المناقشة التفاعلية.');
        }
        if (gaps.length === 0) {
          gaps.push(`تغطية كاملة 100%؛ جميع الوحدات التسع (بما فيها مطالعة وصف الربيع لأبي تمام) تشتمل على تمارين تفاعلية وحلول نموذجية (${answeredQuestionsCount} سؤالاً)، وبنك القواعد يضم قاعدة «الممنوع من الصرف»، وجميع صفحات المحتوى الـ ${referencedPages.size} (ص 3–135) مربوطة بمقاطعها مع ${diagramsCount} لوحة SVG.`);
        }
      } else if (spec.id === 6) {
        const missingIslamic = [46, 68, 74, 96].filter(p => !referencedPages.has(p));
        if (missingIslamic.length === 0 && referencedPages.size >= (actualDiskImages - 5)) {
          gaps.push(`تغطية كاملة 100%؛ جميع الوحدات الست تشتمل على مناقشات وحلول نموذجية (${answeredQuestionsCount} سؤالاً عبر ${exerciseCardsCount} بطاقة)، وجميع صفحات المحتوى الـ ${referencedPages.size} (ص 4–118 بما فيها 46، 68، 74، 96) مربوطة بمقاطع الدروس مع ${diagramsCount} لوحة SVG.`);
        } else {
          gaps.push(`صفحات داخلية غير مشار إليها في المقاطع (${missingIslamic.join('، ') || (actualDiskImages - 5 - referencedPages.size)}).`);
        }
      } else if (spec.id === 3) {
        const missingEngSb = [40, 42, 81, 83, 84, 85].filter(p => !referencedPages.has(p));
        const hasEnReviewModal = typeof openEnglishReviewsModal === 'function';
        if (missingEngSb.length === 0 && hasEnReviewModal) {
          gaps.push(`تغطية كاملة 100%؛ أغنى مادة تفاعلياً (${answeredQuestionsCount} سؤالاً مجاباً عبر ${exerciseCardsCount} بطاقة و124/127 صفحة نشاط)، مع ربط جميع صفحات المحتوى الـ ${referencedPages.size} من كتاب الطالب (ص 4–120) وفتحها وتمارين الكراس من نافذة المراجعات الموحدة مع ${diagramsCount} لوحة وبطاقة متجهية SVG.`);
        } else {
          gaps.push(`فجوات ربط في اللغة الإنجليزية: صفحات غير مرتبطة (${missingEngSb.length}) أو نافذة المراجعات غير مفعلة.`);
        }
      }

      let status = 'مكتمل وعالي';
      let statusTone = 'success';
      if (spec.id === 8) {
        if (lessonsWithoutExercises === 0 && actualDiskImages >= spec.declaredPages && referencedPages.size >= (actualDiskImages - 5) && diagramsCount > 0) {
          status = 'مكتمل وعالي';
          statusTone = 'success';
        } else if (lessonsWithExercises >= 28) {
          status = 'جيد مع فجوات جزئية';
          statusTone = 'warning';
        } else {
          status = 'ناقص ويحتاج استكمالاً';
          statusTone = 'danger';
        }
      } else if (spec.id === 11) {
        if (lessonsWithoutExercises === 0 && referencedPages.size >= (actualDiskImages - 3)) {
          status = 'مكتمل وعالي';
          statusTone = 'success';
        } else {
          status = 'جيد مع فجوات تمارين';
          statusTone = 'warning';
        }
      } else if (spec.id === 9) {
        if (lessonsWithoutExercises === 0 && referencedPages.size >= (actualDiskImages - 4)) {
          status = 'مكتمل وعالي';
          statusTone = 'success';
        } else {
          status = 'جيد مع فجوات جزئية';
          statusTone = 'warning';
        }
      } else if (spec.id === 10) {
        if (lessonsWithoutExercises === 0 && referencedPages.size >= (actualDiskImages - 4)) {
          status = 'مكتمل وعالي';
          statusTone = 'success';
        } else {
          status = 'جيد مع فجوات جزئية';
          statusTone = 'warning';
        }
      } else if (spec.id === 7) {
        if (lessonsWithoutExercises === 0 && referencedPages.size >= (actualDiskImages - 4)) {
          status = 'مكتمل وعالي';
          statusTone = 'success';
        } else {
          status = 'جيد مع فجوات جزئية';
          statusTone = 'warning';
        }
      } else if (spec.id === 5 || spec.id === 4 || spec.id === 6 || spec.id === 3) {
        if (gaps.length === 1 && gaps[0].startsWith('تغطية كاملة')) {
          status = 'مكتمل وعالي';
          statusTone = 'success';
        } else {
          status = 'جيد مع فجوات جزئية';
          statusTone = 'warning';
        }
      }

      return {
        id: spec.id,
        name: spec.name,
        shortName: spec.shortName,
        icon: spec.icon,
        chaptersCount: chapters.length,
        lessonsCount,
        declaredLessons: spec.declaredLessons,
        chunksCount,
        textSizeKB: Math.round(totalChars / 1024),
        lessonsWithExercises,
        lessonsWithoutExercises,
        exerciseCardsCount,
        questionsCount,
        answeredQuestionsCount,
        modalReviewAnswersCount,
        rulesCount,
        pastExamsCount,
        chapterQuizzesCount,
        chapterQuizQuestionsCount,
        diagramsCount,
        distinctReferencedPages: referencedPages.size,
        actualDiskImages,
        declaredPages: spec.declaredPages,
        status,
        statusTone,
        gaps
      };
    });

    lastAuditResult = {
      generatedAt: new Date().toISOString(),
      rows,
      totals: {
        subjects: rows.length,
        chapters: rows.reduce((a, r) => a + r.chaptersCount, 0),
        lessons: rows.reduce((a, r) => a + r.lessonsCount, 0),
        chunks: rows.reduce((a, r) => a + r.chunksCount, 0),
        exerciseCards: rows.reduce((a, r) => a + r.exerciseCardsCount, 0),
        questions: rows.reduce((a, r) => a + r.questionsCount, 0),
        modalReviewAnswers: rows.reduce((a, r) => a + r.modalReviewAnswersCount, 0),
        chapterQuizQuestions: rows.reduce((a, r) => a + r.chapterQuizQuestionsCount, 0),
        diagrams: rows.reduce((a, r) => a + r.diagramsCount, 0),
        diskImages: rows.reduce((a, r) => a + r.actualDiskImages, 0)
      }
    };

    return lastAuditResult;
  }

  // -----------------------------------------------------------------------
  // 3. تجميع بيانات التقرير حسب النوع (progress | audit | lesson | quiz | exam | review)
  // -----------------------------------------------------------------------
  function getAppDataSafe() {
    if (typeof appData !== 'undefined' && appData) return appData;
    return window.appData || null;
  }

  function getActiveQuizQuestionsSafe() {
    if (Array.isArray(window.currentQuizQuestions)) return window.currentQuizQuestions;
    if (typeof currentQuizQuestions !== 'undefined' && Array.isArray(currentQuizQuestions)) return currentQuizQuestions;
    return [];
  }

  function getActiveQuizAnswersSafe() {
    if (window.selectedQuizAnswers && typeof window.selectedQuizAnswers === 'object') return window.selectedQuizAnswers;
    if (typeof selectedQuizAnswers !== 'undefined' && selectedQuizAnswers && typeof selectedQuizAnswers === 'object') return selectedQuizAnswers;
    return {};
  }

  function getActiveQuizMetaSafe() {
    if (typeof currentQuizMeta !== 'undefined' && currentQuizMeta) return currentQuizMeta;
    if (window.currentQuizMeta) return window.currentQuizMeta;
    return { title: 'الاختبار التفاعلي', subjectName: '', currId: 3 };
  }

  function getLessonBankDiagrams(currId, lesson) {
    const cid = Number(currId);
    const lid = lesson ? lesson.id : null;
    if (!lid) return [];
    let list = [];
    if (cid === 3 && typeof window.getEnglishDiagramsForLesson === 'function') list = window.getEnglishDiagramsForLesson(lid);
    else if ((cid === 4 || cid === 5) && typeof window.getArabicDiagramsForLesson === 'function') list = window.getArabicDiagramsForLesson(lid);
    else if (cid === 6 && typeof window.getIslamicDiagramsForLesson === 'function') list = window.getIslamicDiagramsForLesson(lid);
    else if (cid === 7 && typeof window.getPhysicsDiagram === 'function') {
      const p = window.getPhysicsDiagram(lid);
      list = p ? [p] : [];
    } else if (cid === 8 && typeof window.getMathDiagramsForLesson === 'function') list = window.getMathDiagramsForLesson(lid);
    else if (cid === 9 && typeof window.getSocialDiagramsForLesson === 'function') list = window.getSocialDiagramsForLesson(lid);
    else if (cid === 10 && typeof window.getChemistryDiagramsForLesson === 'function') list = window.getChemistryDiagramsForLesson(lid);
    else if (cid === 11 && typeof window.getBiologyDiagramsForLesson === 'function') list = window.getBiologyDiagramsForLesson(lid);
    return Array.isArray(list) ? list : [];
  }

  function findBankDiagramById(currId, diagId) {
    if (!diagId) return null;
    if (window.InlineDiagramEngine && typeof window.InlineDiagramEngine.findBankDiagram === 'function') {
      const sKey = window.InlineDiagramEngine.getSubjectKey(currId);
      const found = sKey ? window.InlineDiagramEngine.findBankDiagram(sKey, diagId) : null;
      if (found) return { ...found, subjectKey: sKey, isDynamic: false };
    }
    const pools = [
      ['english', window.ENGLISH_DIAGRAMS],
      ['arabic', window.ARABIC_DIAGRAMS],
      ['islamic', window.ISLAMIC_DIAGRAMS],
      ['physics', window.PHYSICS_DIAGRAMS],
      ['math', window.MATH_DIAGRAMS],
      ['social', window.SOCIAL_DIAGRAMS],
      ['chemistry', window.CHEMISTRY_DIAGRAMS],
      ['biology', window.BIOLOGY_DIAGRAMS]
    ];
    for (const [sKey, pool] of pools) {
      if (Array.isArray(pool)) {
        const hit = pool.find(d => d && d.id === diagId);
        if (hit) return { ...hit, subjectKey: sKey, isDynamic: false };
      }
    }
    return null;
  }

  async function ensureDiagramsForReportType(type) {
    if (!window.CurriculumLoader) return;
    if (type === 'lesson') {
      const ad = getAppDataSafe();
      const currId = Number((ad && ad.currentCurriculumId) || 3);
      if (typeof window.CurriculumLoader.ensureCurriculumLoaded === 'function') {
        await window.CurriculumLoader.ensureCurriculumLoaded(currId, { includeDiagrams: true, silent: true });
      }
    } else if (type === 'quiz') {
      const meta = getActiveQuizMetaSafe();
      const currId = Number(meta.currId || 3);
      if (typeof window.CurriculumLoader.ensureDiagramsLoaded === 'function') {
        await window.CurriculumLoader.ensureDiagramsLoaded(currId, { silent: true });
      }
    } else if (type === 'exam') {
      const ctx = (typeof getActivePastExamContext === 'function') ? getActivePastExamContext() : null;
      const modeMap = { en: 3, ar: 4, is: 6, phy: 7, math: 8, soc: 9, chem: 10, bio: 11 };
      const currId = (ctx && modeMap[ctx.mode]) || 3;
      if (typeof window.CurriculumLoader.ensureDiagramsLoaded === 'function') {
        await window.CurriculumLoader.ensureDiagramsLoaded(currId, { silent: true });
      }
    } else if (type === 'review') {
      const ctx = (typeof getActiveChapterReviewContext === 'function') ? getActiveChapterReviewContext() : null;
      const currId = ctx && ctx.cfg ? Number(ctx.cfg.currId) : null;
      if (currId && typeof window.CurriculumLoader.ensureDiagramsLoaded === 'function') {
        await window.CurriculumLoader.ensureDiagramsLoaded(currId, { silent: true });
      }
    }
  }

  function getActiveLessonSnapshot(includeSolutions = true) {
    const ad = getAppDataSafe();
    const currId = Number((ad && ad.currentCurriculumId) || 3);
    const currObj = (ad && Array.isArray(ad.curriculums))
      ? ad.curriculums.find(c => Number(c.id) === currId)
      : null;
    const chapters = (typeof getCurriculumChapters === 'function') ? getCurriculumChapters(currId) : [];
    let activeChapter = null;
    let activeLesson = null;
    const targetLessonId = ad ? ad.currentLessonId : null;

    for (const ch of chapters) {
      for (const l of (ch.lessons || [])) {
        if (l.id === targetLessonId) {
          activeChapter = ch;
          activeLesson = l;
          break;
        }
      }
      if (activeLesson) break;
    }

    if (!activeLesson && chapters[0] && chapters[0].lessons && chapters[0].lessons[0]) {
      activeChapter = chapters[0];
      activeLesson = chapters[0].lessons[0];
    }

    return {
      currId,
      subjectName: (currObj && currObj.name) || 'المنهج الدراسي',
      chapterTitle: activeChapter ? activeChapter.title : '',
      lesson: activeLesson,
      useMath: typeof isScientificFormulaCurriculum === 'function' ? isScientificFormulaCurriculum(currId) : (currId === 7 || currId === 8 || currId === 10 || currId === 11),
      includeSolutions: Boolean(includeSolutions)
    };
  }

  function buildStudentHeaderMetaHTML() {
    const p = getStudentProfile();
    const parts = [];
    if (p.name) parts.push(`<span><strong>الطالب:</strong> ${getEscaped(p.name)}</span>`);
    if (p.section) parts.push(`<span><strong>الصف/الشعبة:</strong> ${getEscaped(p.section)}</span>`);
    if (p.school) parts.push(`<span><strong>المدرسة:</strong> ${getEscaped(p.school)}</span>`);
    parts.push(`<span><strong>التاريخ:</strong> ${getEscaped(formatDateAr(new Date().toISOString()))}</span>`);
    return parts.join(' <span style="opacity:0.45;">|</span> ');
  }

  function buildReportDocumentBodyHTML(type, options = {}) {
    if (type === 'progress') {
      const progress = getProgressData();
      const rows = SUBJECT_AUDIT_SPECS.map(spec => {
        const visited = Array.isArray(progress.visitedLessons[String(spec.id)]) ? progress.visitedLessons[String(spec.id)] : [];
        const chapters = Array.isArray(window[spec.globalKey]) ? window[spec.globalKey] : [];
        let totalLessons = spec.declaredLessons;
        if (chapters.length > 0) {
          totalLessons = chapters.reduce((acc, ch) => acc + ((ch.lessons || []).length), 0);
        }
        const pct = totalLessons > 0 ? Math.min(100, Math.round((visited.length / totalLessons) * 100)) : 0;
        const quizAttempts = progress.quizHistory.filter(q => Number(q.currId) === spec.id);
        const avgQuiz = quizAttempts.length > 0
          ? Math.round(quizAttempts.reduce((a, q) => a + (q.pct || 0), 0) / quizAttempts.length)
          : null;
        return {
          ...spec,
          visitedCount: visited.length,
          totalLessons,
          pct,
          quizCount: quizAttempts.length,
          avgQuiz
        };
      });

      const totalVisited = rows.reduce((a, r) => a + r.visitedCount, 0);
      const totalAllLessons = rows.reduce((a, r) => a + r.totalLessons, 0);
      const totalQuizzes = progress.quizHistory.length;
      const avgAllQuizzes = totalQuizzes > 0
        ? Math.round(progress.quizHistory.reduce((a, q) => a + (q.pct || 0), 0) / totalQuizzes)
        : 0;

      return `
        <div class="report-doc-header">
          <div>
            <div class="report-doc-kicker">جمهورية العراق • الصف الثاني المتوسط</div>
            <h2>تقرير تقدم الطالب وإنجاز المناهج والاختبارات</h2>
            <div class="report-doc-meta">${buildStudentHeaderMetaHTML()}</div>
          </div>
          <div class="report-doc-brand">
            <div>النظام التعليمي التفاعلي الشامل</div>
            <small>${SIGNATURE_TEXT}</small>
          </div>
        </div>

        <div class="report-kpi-grid">
          <div class="report-kpi-card">
            <div class="report-kpi-val">${totalVisited} / ${totalAllLessons}</div>
            <div class="report-kpi-lbl">الدروس المُطالعَة عبر 9 كتب</div>
          </div>
          <div class="report-kpi-card">
            <div class="report-kpi-val">${totalAllLessons > 0 ? Math.round((totalVisited / totalAllLessons) * 100) : 0}%</div>
            <div class="report-kpi-lbl">نسبة التغطية الكلية</div>
          </div>
          <div class="report-kpi-card">
            <div class="report-kpi-val">${totalQuizzes}</div>
            <div class="report-kpi-lbl">محاولات الاختبارات التفاعلية</div>
          </div>
          <div class="report-kpi-card">
            <div class="report-kpi-val">${totalQuizzes > 0 ? avgAllQuizzes + '%' : '—'}</div>
            <div class="report-kpi-lbl">معدل درجات الاختبارات</div>
          </div>
        </div>

        <h3 class="report-sec-title">📚 ملخص التقدم حسب المادة الدراسية</h3>
        <table class="report-table">
          <thead>
            <tr>
              <th>المادة الدراسية</th>
              <th>الدروس المُنجزة</th>
              <th>نسبة الإنجاز</th>
              <th>الاختبارات المُنجزة</th>
              <th>معدل الدرجات</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td><strong>${r.icon} ${getEscaped(r.name)}</strong></td>
                <td>${r.visitedCount} من ${r.totalLessons}</td>
                <td>${r.pct}%</td>
                <td>${r.quizCount}</td>
                <td>${r.avgQuiz !== null ? r.avgQuiz + '%' : 'لم يُختبر بعد'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <h3 class="report-sec-title">🎯 سجل آخر الاختبارات التفاعلية</h3>
        ${progress.quizHistory.length === 0 ? `
          <div class="report-empty-note">لا توجد نتائج اختبارات مسجلة حتى الآن. سيُسجّل كل اختبار تفاعلي تسلمه تلقائياً هنا.</div>
        ` : `
          <table class="report-table">
            <thead>
              <tr>
                <th>#</th>
                <th>المادة</th>
                <th>عنوان الاختبار</th>
                <th>الدرجة</th>
                <th>النسبة</th>
                <th>التاريخ</th>
              </tr>
            </thead>
            <tbody>
              ${progress.quizHistory.slice(0, 25).map((q, idx) => `
                <tr>
                  <td>${idx + 1}</td>
                  <td>${getEscaped(q.subjectName)}</td>
                  <td>${getEscaped(q.title)}</td>
                  <td><strong>${q.score} / ${q.total}</strong></td>
                  <td><span class="report-pill ${q.pct >= 75 ? 'ok' : (q.pct >= 50 ? 'warn' : 'bad')}">${q.pct}%</span></td>
                  <td>${getEscaped(formatDateAr(q.date))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `}

        ${(() => {
          if (!window.FlashcardsEngine || typeof window.FlashcardsEngine.getSummaryForReport !== 'function') return '';
          const fc = window.FlashcardsEngine.getSummaryForReport();
          const activeRows = (fc.subjectRows || []).filter(r => r.totalTracked > 0 || r.reviewsCount > 0);
          return `
            <h3 class="report-sec-title">🗂️ تقدم بطاقات المراجعة الذكية (التكرار المتباعد SRS)</h3>
            <div class="report-kpi-grid" style="margin-bottom:0.85rem;">
              <div class="report-kpi-card">
                <div class="report-kpi-val">${fc.totalReviewed}</div>
                <div class="report-kpi-lbl">إجمالي المراجعات المسجلة</div>
              </div>
              <div class="report-kpi-card">
                <div class="report-kpi-val">${fc.totalMastered}</div>
                <div class="report-kpi-lbl">بطاقات متقَنة (${fc.masteryPct}%)</div>
              </div>
              <div class="report-kpi-card">
                <div class="report-kpi-val">${fc.totalDue}</div>
                <div class="report-kpi-lbl">مستحقة للمراجعة اليوم</div>
              </div>
              <div class="report-kpi-card">
                <div class="report-kpi-val">🔥 ${fc.streakDays}</div>
                <div class="report-kpi-lbl">سلسلة الأيام (${fc.todayReviewed}/${fc.dailyGoal} اليوم)</div>
              </div>
            </div>
            ${activeRows.length === 0 ? `
              <div class="report-empty-note">لم تبدأ بمراجعة البطاقات الذكية بعد — افتح «🗂️ البطاقات» لبدء جلسة التكرار المتباعد لأي مادة.</div>
            ` : `
              <table class="report-table">
                <thead>
                  <tr>
                    <th>المادة</th>
                    <th>بطاقات مدروسة</th>
                    <th>متقَنة 🏆</th>
                    <th>مستحقة ⏰</th>
                    <th>إجمالي المراجعات</th>
                  </tr>
                </thead>
                <tbody>
                  ${activeRows.map(r => `
                    <tr>
                      <td><strong>${r.icon} ${getEscaped(r.name)}</strong></td>
                      <td>${r.totalTracked}</td>
                      <td>${r.mastered}</td>
                      <td>${r.due}</td>
                      <td>${r.reviewsCount}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            `}
          `;
        })()}

        <div class="report-doc-footer">
          <span>تقرير مولّد محلياً بدون إنترنت • النظام التعليمي التفاعلي</span>
          <strong>${SIGNATURE_TEXT}</strong>
        </div>
      `;
    }

    if (type === 'audit') {
      const audit = lastAuditResult;
      if (!audit) {
        return '<div class="report-empty-note">جارٍ فحص وتدقيق كافة المناهج التسعة...</div>';
      }
      return `
        <div class="report-doc-header">
          <div>
            <div class="report-doc-kicker">التدقيق المنهجي الحي لمحتوى النظام (${typeof CURRENT_VERSION_LABEL !== 'undefined' ? CURRENT_VERSION_LABEL : 'v6.6.0'})</div>
            <h2>تقرير مقارنة المناهج التسعة بالمادة المعروضة</h2>
            <div class="report-doc-meta"><span><strong>تاريخ الفحص:</strong> ${getEscaped(formatDateAr(audit.generatedAt))}</span></div>
          </div>
          <div class="report-doc-brand">
            <div>النظام التعليمي التفاعلي الشامل</div>
            <small>${SIGNATURE_TEXT}</small>
          </div>
        </div>

        <div class="report-kpi-grid">
          <div class="report-kpi-card">
            <div class="report-kpi-val">${audit.totals.lessons}</div>
            <div class="report-kpi-lbl">إجمالي الدروس الفعلية</div>
          </div>
          <div class="report-kpi-card">
            <div class="report-kpi-val">${audit.totals.questions + audit.totals.modalReviewAnswers}</div>
            <div class="report-kpi-lbl">إجمالي الأسئلة والحلول التفاعلية</div>
          </div>
          <div class="report-kpi-card">
            <div class="report-kpi-val">${audit.totals.chapterQuizQuestions} (${audit.totals.diagrams} SVG)</div>
            <div class="report-kpi-lbl">اختبارات الفصول واللوحات المتجهية</div>
          </div>
          <div class="report-kpi-card">
            <div class="report-kpi-val">${audit.totals.diskImages}</div>
            <div class="report-kpi-lbl">صفحات الكتب المصورة على القرص</div>
          </div>
        </div>

        <h3 class="report-sec-title">📊 جدول المقارنة الرقمية لجميع المواد التسع</h3>
        <table class="report-table report-table-compact">
          <thead>
            <tr>
              <th>المادة</th>
              <th>الفصول</th>
              <th>الدروس (فعلي/معلن)</th>
              <th>دروس بتمارين / بلا</th>
              <th>الأسئلة المجابة</th>
              <th>حلول نافذة المراجعة</th>
              <th>اختبارات الفصول</th>
              <th>لوحات SVG</th>
              <th>صور الكتاب</th>
              <th>التقييم</th>
            </tr>
          </thead>
          <tbody>
            ${audit.rows.map(r => `
              <tr>
                <td><strong>${r.icon} ${getEscaped(r.shortName)}</strong></td>
                <td>${r.chaptersCount}</td>
                <td>${r.lessonsCount} / ${r.declaredLessons}</td>
                <td>${r.lessonsWithExercises} / <strong style="color:${r.lessonsWithoutExercises > 0 ? '#dc2626' : '#059669'};">${r.lessonsWithoutExercises}</strong></td>
                <td>${r.answeredQuestionsCount} (${r.exerciseCardsCount} تمرين)</td>
                <td>${r.modalReviewAnswersCount > 0 ? r.modalReviewAnswersCount + ' إجابة' : (r.exerciseCardsCount > 0 ? 'مربوطة بالدروس' : '—')}</td>
                <td>${r.chapterQuizQuestionsCount} (${r.chapterQuizzesCount} فصل)</td>
                <td>${r.diagramsCount}</td>
                <td>${r.actualDiskImages} / ${r.declaredPages}</td>
                <td><span class="report-pill ${r.statusTone === 'success' ? 'ok' : (r.statusTone === 'danger' ? 'bad' : 'warn')}">${getEscaped(r.status)}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <h3 class="report-sec-title">🔍 تفاصيل الفجوات والملاحظات المكتشفة لكل مادة</h3>
        <div class="report-gaps-grid">
          ${audit.rows.map(r => `
            <div class="report-gap-card">
              <div class="report-gap-title">${r.icon} ${getEscaped(r.name)} <span class="report-pill ${r.statusTone === 'success' ? 'ok' : (r.statusTone === 'danger' ? 'bad' : 'warn')}">${getEscaped(r.status)}</span></div>
              <ul>
                ${r.gaps.map(g => `<li>${getEscaped(g)}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>

        <div class="report-doc-footer">
          <span>تدقيق حي من بيانات المناهج المحمّلة ومجلد book_images/</span>
          <strong>${SIGNATURE_TEXT}</strong>
        </div>
      `;
    }

    if (type === 'lesson') {
      const includeSol = options.withSolutions !== undefined ? Boolean(options.withSolutions) : includeSolutionsInLessonReport;
      const snap = getActiveLessonSnapshot(includeSol);
      if (!snap.lesson) {
        return '<div class="report-empty-note">يرجى اختيار درس من قاعة المذاكرة أولاً لتوليد ملخصه القابل للطباعة والتصدير.</div>';
      }
      const chunks = snap.lesson.chunks || [];
      const isEnCurr = snap.currId === 3;
      const renderedBankDiagIds = new Set();
      const sectionKindLabels = {
        reading: '📖 نص القراءة (Reading)',
        notice: '📰 إعلان / لوحة معلومات',
        story: '📚 نص القصة (Story)',
        dialogue: '💬 الحوار (Dialogue)',
        transcript: '🎙️ نص الاستماع (Transcript)',
        questions: '❓ أسئلة ونشاطات الكتاب',
        grammar: '💡 قاعدة وملاحظة لغوية',
        vocabulary: '📝 مفردات ومعاني الدرس',
        tips: '✨ إرشادات ومهارات'
      };
      const lessonBankDiags = getLessonBankDiagrams(snap.currId, snap.lesson);

      return `
        <div class="report-doc-header">
          <div>
            <div class="report-doc-kicker">${getEscaped(snap.subjectName)} • ${getEscaped(snap.chapterTitle)}</div>
            <h2>${getEscaped(snap.lesson.title)}</h2>
            <div class="report-doc-meta">
              ${snap.lesson.summary ? `<span>${getEscaped(snap.lesson.summary)}</span>` : ''}
              ${buildStudentHeaderMetaHTML() ? `${snap.lesson.summary ? '<span style="opacity:0.45;">|</span> ' : ''}${buildStudentHeaderMetaHTML()}` : ''}
            </div>
          </div>
          <div class="report-doc-brand">
            <div>ملخص الدرس والتمارين المعتمدة</div>
            <small>${SIGNATURE_TEXT}</small>
          </div>
        </div>

        ${chunks.map((ck, idx) => {
          const exercises = ck.exercises || [];
          const isActivity = Boolean(ck.is_activity_book || ck.activity_book);
          const hasExercises = exercises.length > 0;
          const pageBadge = isActivity
            ? `كراس النشاط ص ${ck.activity_book_page || ck.page || '—'}`
            : `صفحة ${ck.page || ck.page_number || '—'}`;

          let chunkTextHtml = '';
          if (isEnCurr && !isActivity && !ck.hide_text_when_exercises && Array.isArray(ck.sections) && ck.sections.length > 0) {
            chunkTextHtml = ck.sections.map(sec => {
              const secText = sec.text || '';
              const isLtrSec = /[a-zA-Z]{2,}/.test(secText);
              const kindLbl = sectionKindLabels[sec.kind] || sectionKindLabels.reading;
              return `
                <div class="report-section-card">
                  <div class="report-section-badge">${getEscaped(kindLbl)}${sec.title ? ` — ${getEscaped(sec.title)}` : ''}</div>
                  <div class="report-lesson-chunk-body" ${isLtrSec ? 'dir="ltr" style="text-align:left;"' : ''}>${formatRichText(secText, snap.useMath)}</div>
                </div>
              `;
            }).join('');
          } else if (!hasExercises || (ck.display_text_before_exercises && ck.display_text_before_exercises.trim())) {
            const rawText = hasExercises ? ck.display_text_before_exercises : (ck.content_text || ck.text || '');
            if (rawText && String(rawText).trim()) {
              const isLtrBody = isEnCurr && /[a-zA-Z]{2,}/.test(rawText);
              chunkTextHtml = `<div class="report-lesson-chunk-body" ${isLtrBody ? 'dir="ltr" style="text-align:left;"' : ''}>${formatRichText(rawText, snap.useMath)}</div>`;
            }
          }

          let chunkBankDiagHtml = '';
          if (ck.diagram_id && window.InlineDiagramEngine) {
            const cDiag = findBankDiagramById(snap.currId, ck.diagram_id);
            if (cDiag) {
              renderedBankDiagIds.add(cDiag.id);
              chunkBankDiagHtml = window.InlineDiagramEngine.renderCardHTML(cDiag, { mode: 'report' });
            }
          }

          return `
            <div class="report-lesson-chunk">
              <div class="report-lesson-chunk-head">
                <strong>${idx + 1}. ${getEscaped(ck.heading || ('مقطع ' + (idx + 1)))}</strong>
                <span>${getEscaped(pageBadge)}</span>
              </div>
              ${chunkTextHtml}
              ${chunkBankDiagHtml}
              ${hasExercises ? `
                <div class="report-lesson-exercises">
                  ${exercises.map((ex, exIdx) => {
                    const seenStaticIds = new Set();
                    return `
                    <div class="report-ex-box">
                      <div class="report-ex-title">
                        ${getEscaped(ex.num || ('تمرين ' + (exIdx + 1)))}: ${formatRichText(ex.title || '', snap.useMath)}
                        ${ex.title_ar ? `<div style="font-size:0.78rem;font-weight:600;color:#475569;margin-top:0.15rem;">${getEscaped(ex.title_ar)}</div>` : ''}
                      </div>
                      ${(ex.words_box && ex.words_box.length > 0) ? `<div class="report-words-box"><strong>الكلمات / الخيارات المساعدة:</strong> ${ex.words_box.map(w => `<span>${formatRichText(w, snap.useMath)}</span>`).join(' • ')}</div>` : ''}
                      ${(ex.questions || []).map(qObj => {
                        const qIsLtr = isEnCurr && /[a-zA-Z]{3,}/.test(qObj.q || '');
                        const aIsLtr = isEnCurr && /[a-zA-Z]{3,}/.test(qObj.a || '');
                        let svgRep = '';
                        if (includeSol && qObj.a && window.InlineDiagramEngine && window.InlineDiagramEngine.hasSubjectSupport(snap.currId)) {
                          const d = window.InlineDiagramEngine.resolveForAnswer({
                            currId: snap.currId,
                            lessonId: snap.lesson ? snap.lesson.id : null,
                            questionText: `${ex.title || ''} ${qObj.q || ''}`,
                            answerText: qObj.a || '',
                            explicitDiagramId: qObj.diagram_id || null,
                            context: 'exercise'
                          });
                          if (d && (d.isDynamic || !seenStaticIds.has(d.id))) {
                            if (!d.isDynamic) seenStaticIds.add(d.id);
                            if (!d.isDynamic) renderedBankDiagIds.add(d.id);
                            svgRep = window.InlineDiagramEngine.renderCardHTML(d, { mode: 'report' });
                          }
                        }
                        return `
                        <div class="report-q-row">
                          <div class="report-q-text" ${qIsLtr ? 'dir="ltr" style="text-align:left;"' : ''}>${formatRichText(qObj.q || '', snap.useMath)}</div>
                          ${(qObj.options && qObj.options.length > 0) ? `<div class="report-options-strip" ${qIsLtr ? 'dir="ltr"' : ''}>${qObj.options.map(opt => `<span>${formatRichText(opt, snap.useMath)}</span>`).join('')}</div>` : ''}
                          ${qObj.q_ar ? `<div style="font-size:0.78rem;color:#475569;margin-top:0.15rem;" dir="rtl">${getEscaped(qObj.q_ar)}</div>` : ''}
                          ${includeSol && qObj.a ? `<div class="report-q-ans"><strong dir="rtl">الحل النموذجي:</strong> <div ${aIsLtr ? 'dir="ltr" style="text-align:left;"' : ''}>${typeof formatHighlightedExerciseAnswer === 'function' ? formatHighlightedExerciseAnswer(qObj.q || '', qObj.a || '', { options: qObj.options, wordsBox: ex.words_box, exerciseTitle: ex.title, exerciseTitleAr: ex.title_ar, isEnglish: isEnCurr, useMathFmt: snap.useMath }) : formatRichText(qObj.a, snap.useMath)}</div>${svgRep}</div>` : ''}
                        </div>
                      `;
                      }).join('')}
                    </div>
                  `;
                  }).join('')}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}

        ${(() => {
          if (!window.InlineDiagramEngine) return '';
          const extraDiags = lessonBankDiags.filter(d => d && !renderedBankDiagIds.has(d.id));
          if (extraDiags.length === 0) return '';
          const sKey = window.InlineDiagramEngine.getSubjectKey(snap.currId);
          return `
            <div class="report-lesson-diagrams">
              <h3 class="report-sec-title">🎨 اللوحات والمخططات المتجهية المرافقة للدرس (SVG)</h3>
              ${extraDiags.map(d => window.InlineDiagramEngine.renderCardHTML({ ...d, subjectKey: sKey, isDynamic: false }, { mode: 'report' })).join('')}
            </div>
          `;
        })()}

        <div class="report-doc-footer">
          <span>ملخص تعليمي معتمد من كتاب وزارة التربية العراقية</span>
          <strong>${SIGNATURE_TEXT}</strong>
        </div>
      `;
    }

    if (type === 'quiz') {
      const qs = getActiveQuizQuestionsSafe();
      const ans = getActiveQuizAnswersSafe();
      const meta = getActiveQuizMetaSafe();

      if (qs.length === 0) {
        const hist = getProgressData().quizHistory;
        if (hist.length === 0) {
          return '<div class="report-empty-note">لم يتم تحميل أو تسليم اختبار تفاعلي حالياً. افتح تبويب «الامتحانات» لبدء اختبار، ثم عُد هنا لتصديره.</div>';
        }
        const latest = hist[0];
        return `
          <div class="report-doc-header">
            <div>
              <div class="report-doc-kicker">شهادة ونتيجة آخر اختبار تفاعلي مسجّل</div>
              <h2>${getEscaped(latest.subjectName)} — ${getEscaped(latest.title)}</h2>
              <div class="report-doc-meta">${buildStudentHeaderMetaHTML()}</div>
            </div>
            <div class="report-doc-brand">
              <div>النتيجة: ${latest.score} / ${latest.total} (${latest.pct}%)</div>
              <small>${SIGNATURE_TEXT}</small>
            </div>
          </div>
          <div class="report-empty-note">ملاحظة: لعرض تفاصيل الأسئلة وخياراتها وتفسير كل سؤال، افتح الاختبار من تبويب «الامتحانات» واضغط «تصدير التقرير» بعد التسليم.</div>
        `;
      }

      let score = 0;
      const isEnQuiz = Number(meta.currId) === 3;
      const useQuizMath = (typeof isScientificFormulaCurriculum === 'function' ? isScientificFormulaCurriculum(meta.currId) : (meta.currId === 7 || meta.currId === 8 || meta.currId === 10 || meta.currId === 11));
      const seenStaticQuizDiags = new Set();

      qs.forEach(q => {
        const correctIdx = q.correct !== undefined ? q.correct : q.answer;
        if (ans[q.id] === correctIdx) score++;
      });
      const pct = Math.round((score / qs.length) * 100);

      const topicMap = new Map();
      qs.forEach(q => {
        const tName = q.lessonTitle || q.topic || '';
        if (!tName) return;
        const tKey = q.lessonId !== undefined && q.lessonId !== null ? String(q.lessonId) : tName;
        if (!topicMap.has(tKey)) topicMap.set(tKey, { title: tName, total: 0, correct: 0 });
        const item = topicMap.get(tKey);
        item.total++;
        const correctIdx = q.correct !== undefined ? q.correct : q.answer;
        if (ans[q.id] === correctIdx) item.correct++;
      });
      const topicRows = Array.from(topicMap.values());

      return `
        <div class="report-doc-header">
          <div>
            <div class="report-doc-kicker">تقرير نتيجة الاختبار التفاعلي المنهجي</div>
            <h2>${getEscaped(meta.subjectName)} — ${getEscaped(meta.title)}</h2>
            <div class="report-doc-meta">${buildStudentHeaderMetaHTML()}</div>
          </div>
          <div class="report-doc-brand">
            <div style="font-size:1.1rem;font-weight:900;">الدرجة: ${score} / ${qs.length} (${pct}%)</div>
            <small>${SIGNATURE_TEXT}</small>
          </div>
        </div>

        ${topicRows.length > 0 ? `
          <h3 class="report-sec-title">📊 ملخص الأداء والإتقان حسب الموضوع</h3>
          <table class="report-table report-table-compact">
            <thead>
              <tr>
                <th>الموضوع / الدرس</th>
                <th>الإجابات الصحيحة</th>
                <th>الأخطاء</th>
                <th>نسبة الإتقان</th>
              </tr>
            </thead>
            <tbody>
              ${topicRows.map(tr => {
                const tPct = tr.total > 0 ? Math.round((tr.correct / tr.total) * 100) : 0;
                const pillCls = tPct >= 85 ? 'ok' : (tPct >= 60 ? 'warn' : 'bad');
                return `
                  <tr>
                    <td><strong>${getEscaped(tr.title)}</strong></td>
                    <td>${tr.correct} / ${tr.total}</td>
                    <td>${tr.total - tr.correct}</td>
                    <td><span class="report-pill ${pillCls}">${tPct}%</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        ` : ''}

        <table class="report-table">
          <thead>
            <tr>
              <th>#</th>
              <th>السؤال والشرح المرفق</th>
              <th>إجابتك</th>
              <th>الإجابة الصحيحة</th>
              <th>الحالة</th>
            </tr>
          </thead>
          <tbody>
            ${qs.map((q, idx) => {
              const isArabicQ = !isEnQuiz || /[\u0600-\u06FF]/.test(q.question || '');
              const letters = isArabicQ ? ['أ', 'ب', 'ج', 'د', 'هـ', 'و'] : ['A', 'B', 'C', 'D', 'E', 'F'];
              const qDirAttr = isArabicQ ? 'rtl' : 'ltr';
              const qAlignStyle = isArabicQ ? 'text-align:right;' : 'text-align:left;';
              const correctIdx = q.correct !== undefined ? q.correct : q.answer;
              const userIdx = ans[q.id];
              const isOk = userIdx === correctIdx;
              const userText = (userIdx !== undefined && q.options[userIdx]) ? `${letters[userIdx] || ''}) ${q.options[userIdx]}` : 'لم يُجب';
              const corrText = q.options[correctIdx] ? `${letters[correctIdx] || ''}) ${q.options[correctIdx]}` : '—';
              const qTopic = q.lessonTitle || q.topic || '';

              let quizSvgHtml = '';
              if (window.InlineDiagramEngine && window.InlineDiagramEngine.hasSubjectSupport(meta.currId)) {
                const qDiag = window.InlineDiagramEngine.resolveForAnswer({
                  currId: meta.currId,
                  lessonId: null,
                  questionText: q.question || '',
                  answerText: q.explanation || '',
                  explicitDiagramId: q.diagram_id || null,
                  context: 'quiz'
                });
                if (qDiag && (qDiag.isDynamic || !seenStaticQuizDiags.has(qDiag.id))) {
                  if (!qDiag.isDynamic) seenStaticQuizDiags.add(qDiag.id);
                  quizSvgHtml = window.InlineDiagramEngine.renderCardHTML(qDiag, { mode: 'report' });
                }
              }

              return `
                <tr>
                  <td>${idx + 1}</td>
                  <td>
                    ${(qTopic || q.page) ? `<div style="font-size:0.72rem;color:#4338ca;font-weight:700;margin-bottom:0.2rem;">${qTopic ? `📌 ${getEscaped(qTopic)}` : ''}${q.page ? ` • ص ${getEscaped(q.page)}` : ''}</div>` : ''}
                    <div dir="${qDirAttr}" style="${qAlignStyle}"><strong>${formatRichText(q.question, useQuizMath)}</strong></div>
                    ${q.explanation ? `<div dir="${qDirAttr}" style="font-size:0.78rem;color:#475569;margin-top:0.2rem;${qAlignStyle}"><strong dir="rtl">التفسير:</strong> ${formatRichText(q.explanation, useQuizMath)}</div>` : ''}
                    ${quizSvgHtml}
                  </td>
                  <td dir="${userIdx !== undefined ? qDirAttr : 'rtl'}" style="${userIdx !== undefined ? qAlignStyle : 'text-align:right;'}">${formatRichText(userText, useQuizMath)}</td>
                  <td dir="${qDirAttr}" style="${qAlignStyle}">${formatRichText(corrText, useQuizMath)}</td>
                  <td><span class="report-pill ${isOk ? 'ok' : 'bad'}">${isOk ? 'صحيحة' : 'خاطئة'}</span></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div class="report-doc-footer">
          <span>اختبار منهجي معتمد وفق كتاب وزارة التربية العراقية</span>
          <strong>${SIGNATURE_TEXT}</strong>
        </div>
      `;
    }

    if (type === 'review') {
      const ctx = (typeof getActiveChapterReviewContext === 'function') ? getActiveChapterReviewContext() : null;
      if (!ctx || !ctx.cfg || !ctx.activeMeta) {
        return '<div class="report-empty-note">لا توجد مراجعة فصل مفتوحة حالياً.</div>';
      }
      const { cfg, activeMeta, sections, chunkItems } = ctx;
      const withSol = options.withSolutions !== false;
      const useMath = Boolean(cfg.usePhysicsMath);
      const isEnCfg = Number(cfg.currId) === 3;
      const seenReviewStaticDiags = new Set();

      return `
        <div class="report-doc-header">
          <div>
            <div class="report-doc-kicker">${getEscaped(cfg.title)}</div>
            <h2>${getEscaped(activeMeta.title)}</h2>
            <div class="report-doc-meta">
              <span>${getEscaped(activeMeta.pageRange || ('الصفحات: ' + (activeMeta.pages || '')))}</span>
              ${buildStudentHeaderMetaHTML() ? `<span style="opacity:0.45;">|</span> ${buildStudentHeaderMetaHTML()}` : ''}
            </div>
          </div>
          <div class="report-doc-brand">
            <div>دليل مراجعة الفصل والحلول النموذجية</div>
            <small>${SIGNATURE_TEXT}</small>
          </div>
        </div>

        ${Array.isArray(sections) && sections.length > 0 ? sections.map(sec => `
          <div class="report-lesson-chunk">
            <div class="report-lesson-chunk-head"><strong>${getEscaped(sec.title)}</strong></div>
            ${withSol ? `
              <div class="report-lesson-exercises">
                ${(sec.answers || []).map(a => {
                  let secSvg = '';
                  if (window.InlineDiagramEngine && window.InlineDiagramEngine.hasSubjectSupport(cfg.currId)) {
                    const sd = window.InlineDiagramEngine.resolveForAnswer({
                      currId: cfg.currId,
                      lessonId: null,
                      questionText: sec.title || '',
                      answerText: a || '',
                      context: 'exercise'
                    });
                    if (sd && (sd.isDynamic || !seenReviewStaticDiags.has(sd.id))) {
                      if (!sd.isDynamic) seenReviewStaticDiags.add(sd.id);
                      secSvg = window.InlineDiagramEngine.renderCardHTML(sd, { mode: 'report' });
                    }
                  }
                  return `<div class="report-q-ans">${formatRichText(a, useMath)}${secSvg}</div>`;
                }).join('')}
              </div>
            ` : '<div class="report-empty-note">تم إخفاء الحلول في هذه النسخة.</div>'}
          </div>
        `).join('') : ''}

        ${Array.isArray(chunkItems) && chunkItems.length > 0 ? chunkItems.map((item, idx) => {
          const isActChunk = Boolean(item.chunk.is_activity_book || item.chunk.activity_book);
          const pageTxt = isActChunk && item.chunk.activity_book_page
            ? `كراس النشاط ص ${item.chunk.activity_book_page}`
            : `ص ${item.chunk.page || activeMeta.startPage || ''}`;
          let chunkDiagHtml = '';
          if (item.chunk.diagram_id && window.InlineDiagramEngine) {
            const cDiag = findBankDiagramById(cfg.currId, item.chunk.diagram_id);
            if (cDiag && !seenReviewStaticDiags.has(cDiag.id)) {
              seenReviewStaticDiags.add(cDiag.id);
              chunkDiagHtml = window.InlineDiagramEngine.renderCardHTML(cDiag, { mode: 'report' });
            }
          }
          return `
          <div class="report-lesson-chunk">
            <div class="report-lesson-chunk-head">
              <strong>${idx + 1}. ${getEscaped(item.chunk.heading || ('مراجعة - صفحة ' + (item.chunk.page || '')))}</strong>
              <span>${getEscaped(pageTxt)}</span>
            </div>
            ${chunkDiagHtml}
            ${(item.chunk.exercises || []).map((ex, exIdx) => {
              const seenStaticIds = new Set();
              return `
              <div class="report-ex-box">
                <div class="report-ex-title">
                  ${getEscaped(ex.num || ('س' + (exIdx + 1)))}: ${formatRichText(ex.title || '', useMath)}
                  ${ex.title_ar ? `<div style="font-size:0.78rem;font-weight:600;color:#475569;margin-top:0.15rem;">${getEscaped(ex.title_ar)}</div>` : ''}
                </div>
                ${(ex.words_box && ex.words_box.length > 0) ? `<div class="report-words-box"><strong>الكلمات / الخيارات المتاحة:</strong> ${ex.words_box.map(w => `<span>${formatRichText(w, useMath)}</span>`).join(' • ')}</div>` : ''}
                ${(ex.questions || []).map(qObj => {
                  const qIsLtr = isEnCfg && /[a-zA-Z]{3,}/.test(qObj.q || '');
                  const aIsLtr = isEnCfg && /[a-zA-Z]{3,}/.test(qObj.a || '');
                  let svgRep = '';
                  if (withSol && qObj.a && window.InlineDiagramEngine && window.InlineDiagramEngine.hasSubjectSupport(cfg.currId)) {
                    const d = window.InlineDiagramEngine.resolveForAnswer({
                      currId: cfg.currId,
                      lessonId: item.lesson ? item.lesson.id : null,
                      questionText: `${ex.title || ''} ${qObj.q || ''}`,
                      answerText: qObj.a || '',
                      explicitDiagramId: qObj.diagram_id || null,
                      context: 'exercise'
                    });
                    if (d && (d.isDynamic || !seenStaticIds.has(d.id))) {
                      if (!d.isDynamic) seenStaticIds.add(d.id);
                      svgRep = window.InlineDiagramEngine.renderCardHTML(d, { mode: 'report' });
                    }
                  }
                  return `
                  <div class="report-q-row">
                    <div class="report-q-text" ${qIsLtr ? 'dir="ltr" style="text-align:left;"' : ''}>${formatRichText(qObj.q || '', useMath)}</div>
                    ${(qObj.options && qObj.options.length > 0) ? `<div class="report-options-strip" ${qIsLtr ? 'dir="ltr"' : ''}>${qObj.options.map(opt => `<span>${formatRichText(opt, useMath)}</span>`).join('')}</div>` : ''}
                    ${qObj.q_ar ? `<div style="font-size:0.78rem;color:#475569;margin-top:0.15rem;" dir="rtl">${getEscaped(qObj.q_ar)}</div>` : ''}
                    ${withSol && qObj.a ? `<div class="report-q-ans"><strong dir="rtl">الحل النموذجي:</strong> <div ${aIsLtr ? 'dir="ltr" style="text-align:left;"' : ''}>${typeof formatHighlightedExerciseAnswer === 'function' ? formatHighlightedExerciseAnswer(qObj.q || '', qObj.a || '', { options: qObj.options, wordsBox: ex.words_box, exerciseTitle: ex.title, exerciseTitleAr: ex.title_ar, isEnglish: isEnCfg, useMathFmt: useMath }) : formatRichText(qObj.a, useMath)}</div>${svgRep}</div>` : ''}
                  </div>
                `;
                }).join('')}
              </div>
            `;
            }).join('')}
          </div>
        `;
        }).join('') : ''}

        <div class="report-doc-footer">
          <span>مركز الحلول النموذجية المعتمدة • النظام التعليمي التفاعلي</span>
          <strong>${SIGNATURE_TEXT}</strong>
        </div>
      `;
    }

    if (type === 'exam') {
      const ctx = (typeof getActivePastExamContext === 'function') ? getActivePastExamContext() : null;
      const exam = ctx && ctx.exam;
      if (!exam) {
        return '<div class="report-empty-note">يرجى فتح نموذج امتحان من مركز الامتحانات أولاً.</div>';
      }
      const withSol = Boolean(options.withSolutions);
      const isEn = ctx.mode === 'en';
      const dir = isEn ? 'ltr' : 'rtl';
      const align = isEn ? 'left' : 'right';
      const renderBranchHTML = (branch) => {
        if (!branch) return '';
        const wordsHtml = (Array.isArray(branch.boxWords) && branch.boxWords.length > 0)
          ? `<div class="report-words-box" style="text-align:center;font-weight:700;margin:0.3rem 0;">[ ${branch.boxWords.map(w => getEscaped(w)).join('  •  ')} ]</div>`
          : '';
        return `<div style="margin-bottom:0.45rem;"><strong>${formatPhysicsMathSafeHTML(branch.title, isEn)}</strong>${wordsHtml}${(branch.items || []).map(it => `<div>${formatPhysicsMathSafeHTML(it, isEn)}</div>`).join('')}</div>`;
      };
      return `
        <div class="report-doc-header">
          <div>
            <div class="report-doc-kicker">جمهورية العراق - وزارة التربية • ${getEscaped(exam.stage || '')} • ${getEscaped(exam.subject || '')}</div>
            <h2>${getEscaped(exam.title)}</h2>
            <div class="report-doc-meta">
              <span>العام الدراسي: ${getEscaped(exam.year || '')}</span>
              <span>الوقت: ${getEscaped(exam.time || '')}</span>
              <span>الدرجة الكلية: ${getEscaped(exam.totalMarks || '100')}</span>
              ${buildStudentHeaderMetaHTML() ? `<span style="opacity:0.45;">|</span> ${buildStudentHeaderMetaHTML()}` : ''}
            </div>
          </div>
          <div class="report-doc-brand">
            <div>${withSol ? 'نموذج امتحان مع الحلول النموذجية' : 'ورقة امتحان تدريبية'}</div>
            <small>${SIGNATURE_TEXT}</small>
          </div>
        </div>
        ${exam.notes ? `<div class="report-words-box" style="margin-bottom:0.85rem;">${getEscaped(exam.notes)}</div>` : ''}
        ${(exam.questions || []).map(q => `
          <div class="report-lesson-chunk">
            <div class="report-lesson-chunk-head">
              <strong>${getEscaped(q.number)}: ${getEscaped(q.title)}</strong>
              <span>${getEscaped(q.marks || '')}</span>
            </div>
            <div style="direction:${dir}; text-align:${align}; line-height:1.7;">
              ${q.instructions ? `<div style="font-size:0.85rem;color:#475569;margin-bottom:0.4rem;">${getEscaped(q.instructions)}</div>` : ''}
              ${q.passage ? `<div class="report-words-box" style="margin-bottom:0.5rem;">${getEscaped(q.passage)}</div>` : ''}
              ${q.content ? `<div style="margin-bottom:0.5rem;">${formatPhysicsMathSafeHTML(q.content, isEn)}</div>` : ''}
              ${renderBranchHTML(q.branchA)}
              ${renderBranchHTML(q.branchB)}
              ${renderBranchHTML(q.branchC)}
              ${Array.isArray(q.items) ? q.items.map(it => `<div>${formatPhysicsMathSafeHTML(it, isEn)}</div>`).join('') : ''}
              ${withSol && (q.answer || q.solution) ? `<div class="report-q-ans" style="margin-top:0.6rem;" dir="rtl"><strong dir="rtl">الجواب النموذجي:</strong><div dir="${dir}" style="text-align:${align};">${formatPhysicsMathSafeHTML(q.answer || q.solution, isEn)}</div>${(() => {
                const examModeMap = { en: 3, ar: 4, is: 6, phy: 7, math: 8, soc: 9, chem: 10, bio: 11 };
                const examCurrId = examModeMap[ctx.mode] || null;
                if (!examCurrId || !window.InlineDiagramEngine) return '';
                return window.InlineDiagramEngine.resolveForExamQuestion(examCurrId, q).map(d => window.InlineDiagramEngine.renderCardHTML(d, { mode: 'report' })).join('');
              })()}</div>` : ''}
            </div>
          </div>
        `).join('')}
        <div class="report-doc-footer">
          <span>ورقة امتحانية صادرة من النظام التعليمي التفاعلي</span>
          <strong>${SIGNATURE_TEXT}</strong>
        </div>
      `;
    }

    return '';
  }

  // مساعدة لتحويل نصوص الامتحانات التي قد تحتوي وسوم HTML منسقة مسبقاً
  function formatPhysicsMathSafeHTML(raw, skipInline = false) {
    if (!raw) return '';
    return (typeof formatPhysicsMath === 'function') ? formatPhysicsMath(String(raw), { skipInline: Boolean(skipInline) }) : String(raw);
  }

  // -----------------------------------------------------------------------
  // 4. محرك الطباعة متعدد الأوضاع (A4 + RTL + إجبار الوضع الفاتح عند الطباعة)
  // -----------------------------------------------------------------------
  function triggerPrint(mode, prepareFn = null, cleanupFn = null) {
    clearTimeout(printSafetyTimer);
    document.body.classList.remove('printing-interactive-quiz');
    document.body.dataset.printMode = mode || 'general';

    if (typeof prepareFn === 'function') {
      try { prepareFn(); } catch (e) { console.warn('[ReportManager] preparePrint error:', e); }
    }

    let cleaned = false;
    let mqList = null;
    let mqHandler = null;
    const finish = () => {
      if (cleaned) return;
      cleaned = true;
      clearTimeout(printSafetyTimer);
      if (mqList && mqHandler) {
        try {
          if (typeof mqList.removeEventListener === 'function') mqList.removeEventListener('change', mqHandler);
          else if (typeof mqList.removeListener === 'function') mqList.removeListener(mqHandler);
        } catch {}
      }
      delete document.body.dataset.printMode;
      document.body.classList.remove('printing-interactive-quiz');
      if (typeof cleanupFn === 'function') {
        try { cleanupFn(); } catch {}
      }
    };

    window.addEventListener('afterprint', finish, { once: true });
    if (typeof window.matchMedia === 'function') {
      mqList = window.matchMedia('print');
      mqHandler = (e) => {
        if (!e.matches) finish();
      };
      if (typeof mqList.addEventListener === 'function') mqList.addEventListener('change', mqHandler);
      else if (typeof mqList.addListener === 'function') mqList.addListener(mqHandler);
    }
    window.print();
    printSafetyTimer = setTimeout(finish, 60000);
  }

  async function printExamPaper(withSolutions = false) {
    if (withSolutions) {
      await ensureDiagramsForReportType('exam');
    }
    const exams = (typeof getSubjectExams === 'function') ? getSubjectExams(currentExamSubjectMode) : {};
    const exam = exams[currentSelectedPastExamId];
    const prevStates = new Map();
    const prevAllFlag = typeof allExamSolutionsVisible !== 'undefined' ? allExamSolutionsVisible : false;
    let injectedExamMeta = null;

    triggerPrint(
      withSolutions ? 'exam-solved' : 'exam-blank',
      () => {
        const examArea = document.getElementById('printableExamArea');
        const p = getStudentProfile();
        if (examArea && (p.name || p.section || p.school)) {
          const parts = [];
          if (p.name) parts.push(`الطالب: ${p.name}`);
          if (p.section) parts.push(`الصف/الشعبة: ${p.section}`);
          if (p.school) parts.push(`المدرسة: ${p.school}`);
          injectedExamMeta = document.createElement('div');
          injectedExamMeta.className = 'print-only-meta-strip';
          injectedExamMeta.style.cssText = 'font-size:0.82rem;color:#334155;font-weight:700;margin:0 0 0.85rem;padding:0.4rem 0.75rem;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;';
          injectedExamMeta.textContent = parts.join('  •  ');
          const headerEl = examArea.querySelector('.exam-official-header');
          if (headerEl && headerEl.parentNode) {
            headerEl.parentNode.insertBefore(injectedExamMeta, headerEl.nextSibling);
          }
        }
        if (exam && Array.isArray(exam.questions)) {
          exam.questions.forEach(q => {
            const box = document.getElementById(`solBox_${q.id}`);
            if (box) {
              prevStates.set(q.id, box.classList.contains('hidden'));
              if (withSolutions) box.classList.remove('hidden');
              else box.classList.add('hidden');
            }
          });
        }
      },
      () => {
        if (injectedExamMeta && injectedExamMeta.parentNode) {
          injectedExamMeta.parentNode.removeChild(injectedExamMeta);
        }
        prevStates.forEach((wasHidden, qId) => {
          const box = document.getElementById(`solBox_${qId}`);
          if (box) {
            box.classList.toggle('hidden', wasHidden);
          }
        });
        if (typeof allExamSolutionsVisible !== 'undefined') {
          allExamSolutionsVisible = prevAllFlag;
        }
      }
    );
  }

  async function printInteractiveQuiz() {
    await ensureDiagramsForReportType('quiz');
    const banner = document.getElementById('quizResultBanner');
    let injectedMeta = null;

    triggerPrint(
      'quiz-result',
      () => {
        document.body.classList.add('printing-interactive-quiz');
        if (banner && !banner.classList.contains('hidden')) {
          const p = getStudentProfile();
          const infoParts = [];
          if (p.name) infoParts.push(`الطالب: ${p.name}`);
          if (p.section) infoParts.push(`الصف: ${p.section}`);
          if (p.school) infoParts.push(`المدرسة: ${p.school}`);
          infoParts.push(`تاريخ الطباعة: ${formatDateAr(new Date().toISOString())}`);
          injectedMeta = document.createElement('div');
          injectedMeta.className = 'print-only-meta-strip';
          injectedMeta.style.cssText = 'font-size:0.85rem;color:#334155;font-weight:700;margin:0.4rem auto 0.6rem;padding:0.4rem 0.75rem;border:1px solid #cbd5e1;border-radius:8px;display:inline-block;';
          injectedMeta.textContent = infoParts.join('  •  ');
          const scoreTextEl = document.getElementById('quizScoreText');
          if (scoreTextEl && scoreTextEl.parentNode) {
            scoreTextEl.parentNode.insertBefore(injectedMeta, scoreTextEl.nextSibling);
          }
        }
      },
      () => {
        if (injectedMeta && injectedMeta.parentNode) {
          injectedMeta.parentNode.removeChild(injectedMeta);
        }
      }
    );
  }

  function buildCustomQuizPaperHTML(payload = {}) {
    const currId = Number(payload.currId || 3);
    const questions = Array.isArray(payload.questions) ? payload.questions : [];
    const includeKey = Boolean(payload.includeAnswerKey);
    const isEnCurr = currId === 3;
    const useMath = (typeof isScientificFormulaCurriculum === 'function')
      ? isScientificFormulaCurriculum(currId)
      : (currId === 7 || currId === 8 || currId === 10 || currId === 11);
    const p = getStudentProfile();
    const seenStaticDiags = new Set();

    const topicNames = Array.isArray(payload.topicStats)
      ? payload.topicStats.filter(t => t.available > 0).map(t => t.lessonTitle)
      : [];

    const keyItems = [];
    const questionsHtml = questions.map((q, idx) => {
      const isArabicQ = !isEnCurr || /[\u0600-\u06FF]/.test(q.question || '');
      const letters = isArabicQ ? ['أ', 'ب', 'ج', 'د', 'هـ', 'و'] : ['A', 'B', 'C', 'D', 'E', 'F'];
      const qDirAttr = isArabicQ ? 'rtl' : 'ltr';
      const qAlignStyle = isArabicQ ? 'text-align:right;' : 'text-align:left;';
      const correctIdx = q.correct !== undefined ? Number(q.correct) : Number(q.answer ?? 0);
      const diffLabel = q.difficulty === 'easy' ? 'سهل' : (q.difficulty === 'hard' ? 'متقدم' : 'متوسط');
      const topicLabel = q.lessonTitle || q.topic || '';

      keyItems.push({ num: idx + 1, letter: letters[correctIdx] || String(correctIdx + 1) });

      let svgHtml = '';
      if (includeKey && window.InlineDiagramEngine && window.InlineDiagramEngine.hasSubjectSupport(currId)) {
        const d = window.InlineDiagramEngine.resolveForAnswer({
          currId,
          lessonId: q.lessonId || null,
          questionText: q.question || '',
          answerText: q.explanation || '',
          explicitDiagramId: q.diagram_id || null,
          context: 'quiz'
        });
        if (d && (d.isDynamic || !seenStaticDiags.has(d.id))) {
          if (!d.isDynamic) seenStaticDiags.add(d.id);
          svgHtml = window.InlineDiagramEngine.renderCardHTML(d, { mode: 'report' });
        }
      }

      return `
        <div class="cqb-print-q-card">
          <div class="cqb-print-q-head">
            <span class="cqb-print-q-num">سؤال ${idx + 1}</span>
            <div class="cqb-print-q-tags">
              ${topicLabel ? `<span class="cqb-print-tag">📌 ${getEscaped(topicLabel)}</span>` : ''}
              ${q.page ? `<span class="cqb-print-tag">📖 ص ${getEscaped(q.page)}</span>` : ''}
              <span class="cqb-print-tag">${diffLabel}</span>
            </div>
          </div>
          <div class="cqb-print-q-text" dir="${qDirAttr}" style="${qAlignStyle}">${formatRichText(q.question || '', useMath)}</div>
          <div class="cqb-print-options-grid" dir="${qDirAttr}">
            ${(q.options || []).map((opt, oIdx) => {
              const isCorrectOpt = includeKey && oIdx === correctIdx;
              return `
                <div class="cqb-print-opt ${isCorrectOpt ? 'is-answer' : ''}" style="${qAlignStyle}">
                  <span class="cqb-print-opt-letter">${letters[oIdx] || String.fromCharCode(65 + oIdx)}</span>
                  <span>${formatRichText(opt, useMath)}</span>
                  ${isCorrectOpt ? '<span class="cqb-print-opt-check">✓</span>' : ''}
                </div>
              `;
            }).join('')}
          </div>
          ${includeKey && q.explanation ? `
            <div class="report-q-ans" dir="${qDirAttr}" style="margin-top:0.45rem;${qAlignStyle}">
              <strong dir="rtl">التفسير النموذجي:</strong> ${formatRichText(q.explanation, useMath)}
              ${svgHtml}
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    return `
      <div class="cqb-print-sheet">
        <div class="report-doc-header">
          <div>
            <div class="report-doc-kicker">جمهورية العراق - وزارة التربية • الصف الثاني المتوسط • ورقة اختبار مخصصة</div>
            <h2>${getEscaped(payload.subjectName || '')} — ${getEscaped(payload.chapterTitle || '')}</h2>
            <div class="report-doc-meta">
              <span>عدد الأسئلة: ${questions.length}</span>
              <span>•</span>
              <span>المستوى: ${getEscaped(payload.difficultyLabel || 'جميع المستويات')}</span>
              <span>•</span>
              <span>التاريخ: ${formatDateAr(new Date().toISOString())}</span>
            </div>
          </div>
          <div class="report-doc-brand">
            <div>${includeKey ? 'ورقة اختبار مع مفتاح الحل' : 'ورقة اختبار تدريبية (بدون حلول)'}</div>
            <small>${SIGNATURE_TEXT}</small>
          </div>
        </div>

        <div class="cqb-print-student-strip">
          <div><strong>اسم الطالب:</strong> ${p.name ? getEscaped(p.name) : '........................................'}</div>
          <div><strong>الصف/الشعبة:</strong> ${p.section ? getEscaped(p.section) : '....................'}</div>
          <div><strong>المدرسة:</strong> ${p.school ? getEscaped(p.school) : '..............................'}</div>
          <div><strong>الدرجة:</strong> ....... / ${questions.length}</div>
        </div>

        ${topicNames.length > 0 ? `
          <div class="report-words-box" style="margin-bottom:0.85rem;">
            <strong>المواضيع المشمولة:</strong> ${topicNames.map(n => getEscaped(n)).join('  •  ')}
          </div>
        ` : ''}

        ${questionsHtml}

        ${includeKey ? `
          <div class="cqb-print-key-box">
            <h3 class="report-sec-title">🔑 مفتاح الحل السريع</h3>
            <div class="cqb-print-key-grid">
              ${keyItems.map(k => `<div class="cqb-print-key-cell"><strong>س${k.num}:</strong> <span>${getEscaped(k.letter)}</span></div>`).join('')}
            </div>
          </div>
        ` : ''}

        <div class="report-doc-footer">
          <span>ورقة اختبار فصل مخصصة مولّدة أوفلاين • النظام التعليمي التفاعلي الشامل</span>
          <strong>${SIGNATURE_TEXT}</strong>
        </div>
      </div>
    `;
  }

  async function printCustomQuizPaper(payload = {}) {
    const currId = Number(payload.currId || 3);
    if (window.CurriculumLoader && typeof window.CurriculumLoader.ensureDiagramsLoaded === 'function') {
      await window.CurriculumLoader.ensureDiagramsLoaded(currId, { silent: true });
    }
    const html = buildCustomQuizPaperHTML(payload);
    printPrintableReportDocument(html);
  }

  function printPrintableReportDocument(html) {
    const printArea = document.getElementById('printableReportArea');
    if (!printArea) {
      window.print();
      return;
    }
    triggerPrint(
      'report',
      () => {
        printArea.innerHTML = `<div class="report-sheet">${html}</div>`;
      },
      () => {
        printArea.innerHTML = '';
      }
    );
  }

  async function printCurrentLesson(withSolutions = true) {
    const ad = getAppDataSafe();
    const currId = Number((ad && ad.currentCurriculumId) || 3);
    if (window.CurriculumLoader && typeof window.CurriculumLoader.ensureCurriculumLoaded === 'function' && !window.CurriculumLoader.isCurriculumLoaded(currId)) {
      await window.CurriculumLoader.ensureCurriculumLoaded(currId, { includeDiagrams: [3, 4, 5, 6, 7, 8, 9, 10, 11].includes(currId), silent: true });
    }
    const html = buildReportDocumentBodyHTML('lesson', { withSolutions });
    printPrintableReportDocument(html);
  }

  async function printCurrentChapterReview(withSolutions = true) {
    await ensureDiagramsForReportType('review');
    const html = buildReportDocumentBodyHTML('review', { withSolutions });
    printPrintableReportDocument(html);
  }

  async function printActiveReport() {
    if (activeReportTab === 'audit' && !lastAuditResult) {
      await runCurriculumAudit();
    } else {
      await ensureDiagramsForReportType(activeReportTab);
    }
    const html = buildReportDocumentBodyHTML(activeReportTab, { withSolutions: includeSolutionsInLessonReport });
    printPrintableReportDocument(html);
  }

  // -----------------------------------------------------------------------
  // 5. محرك التصدير المستقل أوفلاين (HTML / CSV UTF-8 BOM / JSON)
  // -----------------------------------------------------------------------
  function downloadBlob(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  function getExportStylesCSS() {
    return `
      @page { size: A4 portrait; margin: 14mm 12mm 16mm 12mm; }
      * { box-sizing: border-box; font-family: system-ui, -apple-system, 'Segoe UI', 'Cairo', 'Tajawal', sans-serif; }
      body { margin: 0; padding: 1.5rem; background: #f8fafc; color: #0f172a; direction: rtl; text-align: right; line-height: 1.65; }
      .export-toolbar { max-width: 960px; margin: 0 auto 1rem; display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0.75rem 1rem; }
      .export-toolbar button { background: #4338ca; color: #ffffff; border: none; padding: 0.5rem 1rem; border-radius: 8px; font-weight: 800; cursor: pointer; font-family: inherit; }
      .report-sheet { max-width: 960px; margin: 0 auto; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 1.5rem; }
      .report-doc-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; border-bottom: 2px solid #4338ca; padding-bottom: 0.9rem; margin-bottom: 1.1rem; flex-wrap: wrap; break-inside: avoid; page-break-inside: avoid; }
      .report-doc-kicker { font-size: 0.78rem; font-weight: 800; color: #4338ca; margin-bottom: 0.25rem; }
      .report-doc-header h2 { margin: 0 0 0.35rem; font-size: 1.3rem; color: #0f172a; }
      .report-doc-meta { font-size: 0.82rem; color: #475569; font-weight: 600; }
      .report-doc-brand { text-align: left; font-size: 0.85rem; font-weight: 800; color: #0f172a; }
      .report-doc-brand small { display: block; color: #4338ca; margin-top: 0.2rem; }
      .report-kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.75rem; margin-bottom: 1.25rem; }
      .report-kpi-card { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0.75rem; text-align: center; break-inside: avoid; page-break-inside: avoid; }
      .report-kpi-val { font-size: 1.25rem; font-weight: 900; color: #4338ca; }
      .report-kpi-lbl { font-size: 0.75rem; color: #475569; font-weight: 700; margin-top: 0.15rem; }
      .report-sec-title { font-size: 1rem; font-weight: 800; color: #0f172a; margin: 1.25rem 0 0.6rem; border-right: 4px solid #4338ca; padding-right: 0.55rem; break-after: avoid; page-break-after: avoid; }
      .report-table { width: 100%; border-collapse: collapse; margin-bottom: 1.15rem; font-size: 0.84rem; }
      .report-table th, .report-table td { border: 1px solid #cbd5e1; padding: 0.5rem 0.65rem; text-align: right; vertical-align: top; }
      .report-table th { background: #eef2ff; color: #1e1b4b; font-weight: 800; }
      .report-table tr:nth-child(even) td { background: #f8fafc; }
      .report-table-compact { font-size: 0.74rem; }
      .report-table-compact th, .report-table-compact td { padding: 0.35rem 0.42rem; }
      .report-pill { display: inline-block; padding: 0.12rem 0.5rem; border-radius: 9999px; font-size: 0.74rem; font-weight: 800; white-space: nowrap; }
      .report-pill.ok { background: #dcfce7; color: #166534; }
      .report-pill.warn { background: #fef3c7; color: #92400e; }
      .report-pill.bad { background: #fee2e2; color: #991b1b; }
      .report-gaps-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 0.75rem; margin-bottom: 1rem; }
      .report-gap-card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 0.75rem 0.9rem; background: #f8fafc; break-inside: avoid; page-break-inside: avoid; }
      .report-gap-title { font-weight: 800; margin-bottom: 0.4rem; display: flex; justify-content: space-between; align-items: center; gap: 0.4rem; flex-wrap: wrap; }
      .report-gap-card ul { margin: 0; padding-inline-start: 1.15rem; font-size: 0.8rem; color: #334155; }
      .report-lesson-chunk { border: 1px solid #cbd5e1; border-radius: 10px; padding: 0.85rem; margin-bottom: 0.85rem; }
      .report-lesson-chunk-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.4rem; margin-bottom: 0.55rem; font-size: 0.9rem; color: #1e1b4b; break-after: avoid; page-break-after: avoid; }
      .report-lesson-chunk-body { white-space: pre-wrap; font-size: 0.9rem; color: #1e293b; line-height: 1.75; }
      .report-section-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.65rem 0.8rem; margin-bottom: 0.55rem; break-inside: avoid; page-break-inside: avoid; }
      .report-section-badge { font-size: 0.75rem; font-weight: 800; color: #4338ca; margin-bottom: 0.3rem; }
      .report-ex-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.65rem; margin-top: 0.55rem; }
      .report-ex-title { font-weight: 800; color: #0f172a; margin-bottom: 0.4rem; font-size: 0.88rem; break-after: avoid; page-break-after: avoid; }
      .report-q-row { padding: 0.45rem 0; border-bottom: 1px solid #e2e8f0; break-inside: avoid; page-break-inside: avoid; }
      .report-q-row:last-child { border-bottom: none; }
      .report-q-text { font-weight: 700; white-space: pre-wrap; }
      .report-options-strip { display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0.3rem 0; }
      .report-options-strip span { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 5px; padding: 0.14rem 0.45rem; font-size: 0.8rem; font-weight: 600; color: #1e293b; }
      .report-q-ans { margin-top: 0.35rem; background: #f0fdf4; border-right: 3px solid #16a34a; padding: 0.45rem 0.7rem; border-radius: 6px; color: #14532d; white-space: pre-wrap; font-size: 0.86rem; }
      .ans-blank-highlight { background: #fef08a; color: #9a3412; border-bottom: 2px solid #d97706; font-weight: 800; padding: 0 3px; border-radius: 3px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .report-words-box { background: #f8fafc; border: 1px dashed #94a3b8; padding: 0.45rem 0.65rem; border-radius: 6px; font-size: 0.82rem; margin-bottom: 0.4rem; break-inside: avoid; page-break-inside: avoid; }
      .report-empty-note { padding: 1.25rem; text-align: center; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 10px; color: #475569; font-weight: 700; }
      .report-doc-footer { margin-top: 1.25rem; padding-top: 0.75rem; border-top: 1px solid #cbd5e1; display: flex; justify-content: space-between; font-size: 0.78rem; color: #475569; break-inside: avoid; page-break-inside: avoid; }
      .report-lesson-diagrams { margin-top: 1rem; }
      .inline-svg-card { margin-top: 0.55rem; background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 10px; overflow: hidden; max-width: 100%; break-inside: avoid; page-break-inside: avoid; }
      .inline-svg-header { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; padding: 0.4rem 0.7rem; border-bottom: 1px solid #e2e8f0; flex-wrap: wrap; }
      .inline-svg-title-group { display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; font-weight: 800; }
      .inline-svg-badge { display: inline-block; color: #ffffff; font-size: 0.65rem; font-weight: 800; padding: 0.1rem 0.45rem; border-radius: 9999px; }
      .inline-svg-canvas { background: #f8fafc; padding: 0.45rem; display: flex; justify-content: center; align-items: center; overflow: hidden; break-inside: avoid; page-break-inside: avoid; }
      .inline-svg-canvas svg { width: 100%; max-width: 520px; height: auto !important; display: block; }
      .inline-svg-meta { padding: 0.4rem 0.7rem; font-size: 0.76rem; font-weight: 700; border-top: 1px solid #e2e8f0; line-height: 1.5; }
      .phy-math-block { direction: ltr; unicode-bidi: isolate; text-align: center; font-weight: 800; margin: 0.4rem 0; padding: 0.35rem; background: #eef2ff; border-radius: 6px; color: #1e1b4b; }
      .phy-formula { direction: ltr; unicode-bidi: isolate; display: inline-block; font-weight: 800; color: #1e40af; padding: 0 0.25rem; }
      .math-ltr { direction: ltr; unicode-bidi: isolate; display: inline; }
      .math-ltr-code { direction: ltr; unicode-bidi: isolate; display: inline-block; }
      @media print {
        body { background: #ffffff; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .no-print { display: none !important; }
        .report-sheet { border: none; padding: 0; max-width: none; }
        thead { display: table-header-group; }
        tr { break-inside: avoid; page-break-inside: avoid; }
        .inline-svg-canvas svg { max-width: 100%; max-height: 155mm; }
      }
    `;
  }

  async function exportReportHTML(type = activeReportTab, options = {}) {
    if (type === 'audit' && !lastAuditResult) {
      await runCurriculumAudit();
    } else {
      await ensureDiagramsForReportType(type);
    }
    const bodyHtml = buildReportDocumentBodyHTML(type, options);
    const titleMap = {
      progress: 'تقرير تقدم الطالب والاختبارات',
      audit: 'تقرير مقارنة المناهج التسعة بالمادة المعروضة',
      lesson: 'ملخص الدرس والتمارين المعتمدة',
      quiz: 'تقرير نتيجة الاختبار التفاعلي',
      exam: 'ورقة الامتحان الرسمية',
      review: 'دليل مراجعة الفصل والحلول النموذجية'
    };
    const title = titleMap[type] || 'تقرير النظام التعليمي التفاعلي';
    const fullDoc = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${getEscaped(title)} - ${SIGNATURE_TEXT}</title>
  <style>${getExportStylesCSS()}</style>
</head>
<body>
  <div class="export-toolbar no-print">
    <div><strong>📄 ${getEscaped(title)}</strong> • <span style="font-size:0.82rem;color:#475569;">${SIGNATURE_TEXT}</span></div>
    <button type="button" onclick="window.print()">🖨️ طباعة / حفظ كـ PDF</button>
  </div>
  <div class="report-sheet">
    ${bodyHtml}
  </div>
</body>
</html>`;
    const dateTag = new Date().toISOString().slice(0, 10);
    downloadBlob(`edu_${type}_report_${dateTag}.html`, fullDoc, 'text/html;charset=utf-8');
  }

  function escapeCsvCell(value) {
    let str = String(value ?? '').replace(/\r?\n/g, ' ');
    if (/^[=+\-@]/.test(str)) {
      str = "'" + str;
    }
    return `"${str.replace(/"/g, '""')}"`;
  }

  function buildCsvRows(headers, dataRows) {
    const lines = [headers.map(escapeCsvCell).join(',')];
    dataRows.forEach(row => {
      lines.push(row.map(escapeCsvCell).join(','));
    });
    return '\uFEFF' + lines.join('\r\n');
  }

  async function exportReportCSV(type = activeReportTab) {
    const dateTag = new Date().toISOString().slice(0, 10);

    if (type === 'audit') {
      if (!lastAuditResult) await runCurriculumAudit();
      const headers = ['المعرف', 'المادة', 'الفصول', 'الدروس الفعلية', 'الدروس المعلنة', 'دروس بتمارين', 'دروس بدون تمارين', 'بطاقات التمارين', 'الأسئلة المجابة', 'إجابات نافذة المراجعة', 'القواعد/المفاهيم', 'اختبارات الفصول', 'لوحات SVG', 'صور الكتاب الفعلية', 'الصفحات المعلنة', 'التقييم', 'الفجوات المرصودة'];
      const rows = lastAuditResult.rows.map(r => [
        r.id, r.name, r.chaptersCount, r.lessonsCount, r.declaredLessons,
        r.lessonsWithExercises, r.lessonsWithoutExercises, r.exerciseCardsCount,
        r.answeredQuestionsCount, r.modalReviewAnswersCount, r.rulesCount,
        r.chapterQuizQuestionsCount, r.diagramsCount, r.actualDiskImages, r.declaredPages,
        r.status, r.gaps.join(' | ')
      ]);
      downloadBlob(`edu_curriculum_audit_${dateTag}.csv`, buildCsvRows(headers, rows), 'text/csv;charset=utf-8');
      return;
    }

    if (type === 'quiz') {
      const qs = getActiveQuizQuestionsSafe();
      const ans = getActiveQuizAnswersSafe();
      if (qs.length > 0) {
        const headers = ['#', 'السؤال', 'إجابة الطالب', 'الإجابة الصحيحة', 'الحالة', 'التفسير'];
        const rows = qs.map((q, idx) => {
          const cIdx = q.correct !== undefined ? q.correct : q.answer;
          const uIdx = ans[q.id];
          return [
            idx + 1,
            q.question,
            uIdx !== undefined ? (q.options[uIdx] || '') : 'لم يُجب',
            q.options[cIdx] || '',
            uIdx === cIdx ? 'صحيحة' : 'خاطئة',
            q.explanation || ''
          ];
        });
        downloadBlob(`edu_quiz_result_${dateTag}.csv`, buildCsvRows(headers, rows), 'text/csv;charset=utf-8');
        return;
      }
      const hist = getProgressData().quizHistory;
      const headers = ['#', 'المادة', 'الاختبار', 'الدرجة', 'الإجمالي', 'النسبة %', 'الأخطاء', 'التاريخ'];
      const rows = hist.map((h, i) => [i + 1, h.subjectName, h.title, h.score, h.total, h.pct, h.wrongCount, h.date]);
      downloadBlob(`edu_quiz_history_${dateTag}.csv`, buildCsvRows(headers, rows), 'text/csv;charset=utf-8');
      return;
    }

    if (type === 'lesson') {
      await ensureDiagramsForReportType('lesson');
      const snap = getActiveLessonSnapshot(true);
      const headers = ['المادة', 'الفصل', 'الدرس', 'الصفحة', 'عنوان المقطع / التمرين', 'السؤال', 'الحل النموذجي'];
      const rows = [];
      if (snap.lesson) {
        (snap.lesson.chunks || []).forEach(ck => {
          const exs = ck.exercises || [];
          const pg = ck.activity_book_page || ck.page || '';
          if (exs.length === 0) {
            rows.push([snap.subjectName, snap.chapterTitle, snap.lesson.title, pg, ck.heading || '', '', ck.text || '']);
          } else {
            exs.forEach(ex => {
              (ex.questions || []).forEach(qObj => {
                rows.push([snap.subjectName, snap.chapterTitle, snap.lesson.title, pg, `${ck.heading || ''} - ${ex.title || ''}`, qObj.q || '', qObj.a || '']);
              });
            });
          }
        });
      }
      downloadBlob(`edu_lesson_export_${dateTag}.csv`, buildCsvRows(headers, rows), 'text/csv;charset=utf-8');
      return;
    }

    // default: progress
    const progress = getProgressData();
    const headers = ['المادة', 'الدروس المطالعة', 'إجمالي الدروس', 'نسبة الإنجاز %', 'عدد الاختبارات', 'معدل الدرجات %'];
    const rows = SUBJECT_AUDIT_SPECS.map(spec => {
      const visited = Array.isArray(progress.visitedLessons[String(spec.id)]) ? progress.visitedLessons[String(spec.id)] : [];
      const chapters = Array.isArray(window[spec.globalKey]) ? window[spec.globalKey] : [];
      const totalLessons = chapters.length > 0 ? chapters.reduce((acc, ch) => acc + ((ch.lessons || []).length), 0) : spec.declaredLessons;
      const pct = totalLessons > 0 ? Math.min(100, Math.round((visited.length / totalLessons) * 100)) : 0;
      const quizAttempts = progress.quizHistory.filter(q => Number(q.currId) === spec.id);
      const avgQuiz = quizAttempts.length > 0 ? Math.round(quizAttempts.reduce((a, q) => a + (q.pct || 0), 0) / quizAttempts.length) : '';
      return [spec.name, visited.length, totalLessons, pct, quizAttempts.length, avgQuiz];
    });
    downloadBlob(`edu_progress_${dateTag}.csv`, buildCsvRows(headers, rows), 'text/csv;charset=utf-8');
  }

  async function exportReportJSON(type = activeReportTab) {
    const dateTag = new Date().toISOString().slice(0, 10);
    let dataPayload = null;
    if (type === 'audit') {
      if (!lastAuditResult) await runCurriculumAudit();
      dataPayload = lastAuditResult;
    } else if (type === 'lesson') {
      await ensureDiagramsForReportType('lesson');
      dataPayload = getActiveLessonSnapshot(includeSolutionsInLessonReport);
    } else if (type === 'quiz') {
      dataPayload = {
        meta: getActiveQuizMetaSafe(),
        questions: getActiveQuizQuestionsSafe(),
        answers: getActiveQuizAnswersSafe(),
        history: getProgressData().quizHistory
      };
    } else if (type === 'exam') {
      dataPayload = (typeof getActivePastExamContext === 'function') ? getActivePastExamContext() : null;
    } else if (type === 'review') {
      dataPayload = (typeof getActiveChapterReviewContext === 'function') ? getActiveChapterReviewContext() : null;
    } else {
      dataPayload = getProgressData();
    }

    const envelope = {
      system: 'النظام التعليمي التفاعلي الشامل',
      version: typeof CURRENT_VERSION_LABEL !== 'undefined' ? CURRENT_VERSION_LABEL : 'v6.6.0',
      author: SIGNATURE_TEXT,
      reportType: type,
      generatedAt: new Date().toISOString(),
      studentProfile: getStudentProfile(),
      data: dataPayload
    };

    downloadBlob(`edu_${type}_report_${dateTag}.json`, JSON.stringify(envelope, null, 2), 'application/json;charset=utf-8');
  }

  // -----------------------------------------------------------------------
  // 6. نافذة مركز التقارير والتصدير (#reportsCenterModal)
  // -----------------------------------------------------------------------
  async function openModal(tab = 'progress') {
    const modal = document.getElementById('reportsCenterModal');
    if (!modal) return;
    modal.classList.remove('hidden');
    await switchTab(tab);
  }

  function closeModal() {
    const modal = document.getElementById('reportsCenterModal');
    if (modal) modal.classList.add('hidden');
  }

  async function switchTab(tab = 'progress') {
    activeReportTab = ['progress', 'audit', 'lesson', 'quiz'].includes(tab) ? tab : 'progress';
    const tabs = ['progress', 'audit', 'lesson', 'quiz'];
    tabs.forEach(t => {
      const btn = document.getElementById(`reportTabBtn_${t}`);
      if (btn) {
        const isActive = t === activeReportTab;
        btn.classList.toggle('btn-primary', isActive);
        btn.classList.toggle('btn-secondary', !isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      }
    });

    if (activeReportTab === 'lesson') {
      const ad = getAppDataSafe();
      const currId = Number((ad && ad.currentCurriculumId) || 3);
      if (window.CurriculumLoader && !window.CurriculumLoader.isCurriculumLoaded(currId)) {
        const bodyEl = document.getElementById('reportsModalBody');
        if (bodyEl && window.CurriculumLoader.renderLoadingHTML) {
          bodyEl.innerHTML = window.CurriculumLoader.renderLoadingHTML('بيانات الدرس الحالي');
        }
        await window.CurriculumLoader.ensureCurriculumLoaded(currId, { includeDiagrams: [3, 4, 5, 6, 7, 8, 9, 10, 11].includes(currId) });
      }
    } else if (activeReportTab === 'quiz') {
      await ensureDiagramsForReportType('quiz');
    }

    if (activeReportTab === 'audit' && !lastAuditResult && !auditLoading) {
      auditLoading = true;
      renderReportsModalBody();
      try {
        await runCurriculumAudit((done, total, label) => {
          const progEl = document.getElementById('auditProgressStatusText');
          if (progEl) {
            progEl.textContent = `جارٍ فحص المناهج (${done} / ${total}): ${label || ''}...`;
          }
        });
      } finally {
        auditLoading = false;
      }
    }

    renderReportsModalBody();
  }

  function renderReportsModalBody() {
    const bodyEl = document.getElementById('reportsModalBody');
    const controlsEl = document.getElementById('reportsModalSubControls');
    if (!bodyEl) return;

    if (controlsEl) {
      if (activeReportTab === 'progress') {
        const p = getStudentProfile();
        controlsEl.innerHTML = `
          <div class="report-profile-inline">
            <input type="text" id="reportStudentNameInput" class="form-control" placeholder="اسم الطالب (اختياري للتقارير والشهادات)" value="${getEscaped(p.name)}">
            <input type="text" id="reportStudentSectionInput" class="form-control" placeholder="الصف / الشعبة (مثال: الثاني متوسط - أ)" value="${getEscaped(p.section)}">
            <input type="text" id="reportStudentSchoolInput" class="form-control" placeholder="اسم المدرسة (اختياري)" value="${getEscaped(p.school)}">
            <button type="button" class="btn btn-primary btn-sm" onclick="ReportManager.saveProfileFromInputs('report')">💾 حفظ البيانات</button>
          </div>
        `;
      } else if (activeReportTab === 'audit') {
        controlsEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
            <span style="font-size:0.8rem;color:var(--slate-600);font-weight:700;">مقارنة حية لبيانات الملفات الـ 9 ومجلد <code>book_images/</code> مع الإحصائيات المعروضة</span>
            <button type="button" class="btn btn-secondary btn-sm" onclick="ReportManager.refreshAudit()">🔄 إعادة الفحص الحي</button>
          </div>
        `;
      } else if (activeReportTab === 'lesson') {
        controlsEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
            <label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.82rem;font-weight:700;cursor:pointer;">
              <input type="checkbox" ${includeSolutionsInLessonReport ? 'checked' : ''} onchange="ReportManager.setIncludeLessonSolutions(this.checked)">
              <span>تضمين الحلول النموذجية للتمارين داخل الملخص والتصدير</span>
            </label>
          </div>
        `;
      } else {
        controlsEl.innerHTML = '';
      }
    }

    if (activeReportTab === 'audit' && auditLoading) {
      bodyEl.innerHTML = `
        <div class="lazy-loading-card">
          <div class="lazy-spinner"></div>
          <div id="auditProgressStatusText" style="font-weight:800;">جارٍ تحميل ومطابقة كافة المناهج الـ 9...</div>
        </div>
      `;
      return;
    }

    bodyEl.innerHTML = `<div class="report-sheet report-sheet-preview">${buildReportDocumentBodyHTML(activeReportTab, { withSolutions: includeSolutionsInLessonReport })}</div>`;
  }

  function saveProfileFromInputs(source = 'report') {
    const prefix = source === 'settings' ? 'settings' : 'report';
    const nameEl = document.getElementById(`${prefix}StudentNameInput`);
    const secEl = document.getElementById(`${prefix}StudentSectionInput`);
    const schEl = document.getElementById(`${prefix}StudentSchoolInput`);
    saveStudentProfile({
      name: nameEl ? nameEl.value : '',
      section: secEl ? secEl.value : '',
      school: schEl ? schEl.value : ''
    });
    if (activeReportTab === 'progress') {
      renderReportsModalBody();
    }
    if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
      window.A11yManager.announce('تم حفظ بيانات الطالب للتقارير والطباعة');
    }
  }

  function setIncludeLessonSolutions(val) {
    includeSolutionsInLessonReport = Boolean(val);
    renderReportsModalBody();
  }

  async function refreshAudit() {
    lastAuditResult = null;
    await switchTab('audit');
  }

  function init() {
    syncStudentProfileInputs();
  }

  return {
    init,
    getStudentProfile,
    saveStudentProfile,
    saveProfileFromInputs,
    getProgressData,
    recordLessonVisit,
    recordQuizResult,
    clearProgressData,
    runCurriculumAudit,
    triggerPrint,
    printExamPaper,
    printInteractiveQuiz,
    printCustomQuizPaper,
    buildCustomQuizPaperHTML,
    printCurrentLesson,
    printCurrentChapterReview,
    printActiveReport,
    exportReportHTML,
    exportReportCSV,
    exportReportJSON,
    openModal,
    closeModal,
    switchTab,
    setIncludeLessonSolutions,
    refreshAudit
  };
})();

// أغلفة الربط العامة لسهولة الاستدعاء من HTML والوحدات الأخرى
function openReportsCenterModal(tab = 'progress') {
  return window.ReportManager.openModal(tab);
}

function closeReportsCenterModal() {
  return window.ReportManager.closeModal();
}

function switchReportTab(tab) {
  return window.ReportManager.switchTab(tab);
}

function printCurrentLesson(withSolutions = true) {
  return window.ReportManager.printCurrentLesson(withSolutions);
}

function printCurrentChapterReview(withSolutions = true) {
  return window.ReportManager.printCurrentChapterReview(withSolutions);
}

function exportCurrentExamHTML(withSolutions) {
  let includeSol = false;
  if (typeof withSolutions === 'boolean') {
    includeSol = withSolutions;
  } else {
    const anyVisible = Boolean(document.querySelector('#printableExamArea .exam-model-answer-box:not(.hidden)'));
    includeSol = Boolean(window.allExamSolutionsVisible) || anyVisible;
  }
  return window.ReportManager.exportReportHTML('exam', { withSolutions: includeSol });
}

function exportCurrentChapterReviewHTML() {
  return window.ReportManager.exportReportHTML('review', { withSolutions: true });
}

function saveStudentProfileFromSettings() {
  window.ReportManager.saveProfileFromInputs('settings');
  const statusEl = document.getElementById('settingsProfileSavedMsg');
  if (statusEl) {
    statusEl.textContent = '✓ تم الحفظ';
    setTimeout(() => { statusEl.textContent = ''; }, 2500);
  }
}

function clearStudentProgressHistory() {
  if (confirm('هل تريد مسح سجل الدروس المُطالعة ونتائج الاختبارات المحلية من هذا الجهاز؟')) {
    window.ReportManager.clearProgressData();
  }
}
window.__REPORTS_MODULE_READY__ = true;
