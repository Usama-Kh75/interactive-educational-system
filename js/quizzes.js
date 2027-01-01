// =========================================================================
// محرك وبنك الاختبارات التفاعلية المنهجية الشاملة لكافة المواد الـ 9
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

// =========================================================================
// محرك وبنك الاختبارات التفاعلية المنهجية الشاملة لكافة المواد الـ 9 (10+ أسئلة لكل فصل)
// إعداد المهندس أسامة خليل هاشم
// =========================================================================
// currentQuizQuestions معرف في النطاق العام
// selectedQuizAnswers معرف في النطاق العام
let quizTimerInterval = null;
let currentQuizTimerDurationSeconds = 900; // 15 دقيقة افتراضياً
let quizTimerSecondsRemaining = 900;
let quizTimerActive = false;
let instantFeedbackMode = true;
let quizLoadToken = 0;
let quizSubmitted = false;
let practiceOrigin = null;
let activeRemediation = null;
let lastNormalQuizSnapshot = null;
let expandedRemediationKey = null;
let lastDiagnosticsCurrId = null;
const remediationSessionSeen = {};
const remediationDrawerCache = {};

var currentQuizMeta = {
  currId: 3,
  chapterId: null,
  title: '',
  subjectName: '',
  isCustom: false,
  difficulty: 'all',
  mode: 'instant',
  selectedTopics: null
};

// أسماء المواد المعتمدة بالنظام (مشتقة تلقائياً من SUBJECT_REGISTRY)
const QUIZ_SUBJECT_NAMES = Object.fromEntries(
  (typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : []).map((s) => [s.id, s.quizLabel || s.shortName])
);

async function ensureQuizzesReady(reqToken) {
  if (CurriculumLoader.isQuizzesLoaded()) return true;
  const container = document.getElementById('quizQuestionsContainer');
  if (container) {
    const gradeQuestions = SubjectRegistry.forGrade(GradeRegistry.getActiveId())
      .reduce((acc, s) => acc + (s.metaQuizQuestionsCount || 0), 0);
    container.innerHTML = CurriculumLoader.renderLoadingHTML(`بنك الاختبارات التفاعلية (${gradeQuestions} سؤالاً)`);
  }
  const ok = await CurriculumLoader.ensureQuizzesLoaded();
  if (reqToken !== quizLoadToken) return false;
  if (!ok) {
    if (container) {
      container.innerHTML = CurriculumLoader.renderErrorHTML('بنك الاختبارات التفاعلية', 'startSelectedChapterQuiz()');
    }
    return false;
  }
  return true;
}

// تعبئة قائمة فصول المادة المحددة في واجهة الاختبار
function populateQuizChaptersDropdown(currId, selectedChapId = null) {
  const select = document.getElementById('quizChapterSelect');
  if (!select) return;
  select.innerHTML = '';

  const chaptersMap = window.CHAPTER_QUIZZES ? window.CHAPTER_QUIZZES[currId] : null;
  if (!chaptersMap) {
    select.innerHTML = '<option value="">-- لا تتوفر فصول --</option>';
    return;
  }

  const chapterIds = Object.keys(chaptersMap).map(Number).sort((a, b) => a - b);
  chapterIds.forEach((chapId, idx) => {
    const quizObj = chaptersMap[chapId];
    const opt = document.createElement('option');
    opt.value = chapId;
    opt.textContent = `${quizObj.title} (${quizObj.questions.length} أسئلة)`;
    if (selectedChapId && Number(selectedChapId) === chapId) {
      opt.selected = true;
    } else if (!selectedChapId && idx === 0) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
}

// عند تغيير المادة من القائمة المنسدلة في شاشة الاختبار
async function onQuizSubjectChanged() {
  const reqToken = ++quizLoadToken;
  const subSelect = document.getElementById('quizSubjectSelect');
  if (!subSelect) return;
  const currId = Number(subSelect.value) || 3;
  appData.currentCurriculumId = currId;
  saveData();
  expandedRemediationKey = null;
  renderLessonDiagnosticsPanel(currId);
  if (!(await ensureQuizzesReady(reqToken))) return;
  populateQuizChaptersDropdown(currId);
  const chapSelect = document.getElementById('quizChapterSelect');
  if (chapSelect && chapSelect.value) {
    await loadChapterQuiz(currId, Number(chapSelect.value));
  }
}

// بدء اختبار الفصل المحدد في القوائم المنسدلة
async function startSelectedChapterQuiz() {
  const subSelect = document.getElementById('quizSubjectSelect');
  const chapSelect = document.getElementById('quizChapterSelect');
  const currId = Number(subSelect ? subSelect.value : (appData.currentCurriculumId || 3));
  const chapId = Number(chapSelect ? chapSelect.value : null);
  if (chapId) {
    await startChapterQuiz(currId, chapId);
  } else {
    await startRandomSubjectQuiz(currId);
  }
}

async function navigateToInteractiveExamsTab(currId) {
  const cId = Number(currId) || 3;
  if (typeof appData !== 'undefined' && appData) {
    appData.currentCurriculumId = cId;
    if (typeof saveData === 'function') saveData();
  }
  const examMode = (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.resolveExamMode === 'function')
    ? SubjectRegistry.resolveExamMode(cId, 'en')
    : 'en';
  if (window.NavManager && !window.NavManager.isApplyingRoute && typeof window.NavManager.navigate === 'function') {
    await window.NavManager.navigate({ view: 'exams', mode: examMode, subtab: 'interactive' }, { force: true, skipSubtabAutoLoad: true });
  } else if (typeof switchTab === 'function') {
    await switchTab('exams', { skipExamsRender: true });
  }
  // إعادة تثبيت المادة المختارة بعد التوجيه (خاصة اللغة العربية الجزء الثاني id=5)
  if (typeof appData !== 'undefined' && appData) {
    appData.currentCurriculumId = cId;
    if (typeof saveData === 'function') saveData();
  }
  if (typeof switchExamSubtab === 'function') {
    await switchExamSubtab('interactive', true);
  }
  const subSelect = document.getElementById('quizSubjectSelect');
  if (subSelect) subSelect.value = String(cId);
}

// بدء اختبار الفصل والانتقال لشاشة الاختبارات
async function startChapterQuiz(currId, chapterId, options = {}) {
  const cId = Number(currId) || 3;
  const chId = Number(chapterId);

  await navigateToInteractiveExamsTab(cId);
  const reqToken = ++quizLoadToken;

  const quizView = document.getElementById('interactiveQuizViewContainer');
  if (quizView) {
    quizView.classList.remove('hidden');
    quizView.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (!(await ensureQuizzesReady(reqToken))) return;

  populateQuizChaptersDropdown(cId, chId);
  await loadChapterQuiz(cId, chId, options);

  const subSelect = document.getElementById('quizSubjectSelect');
  if (subSelect) subSelect.value = String(cId);
  const chapSelect = document.getElementById('quizChapterSelect');
  if (chapSelect && chId) chapSelect.value = String(chId);
}

// توليد اختبار عشوائي من فصول المادة المختارة
async function startRandomSubjectQuiz(specificCurrId = null, options = {}) {
  const currId = Number(specificCurrId || (document.getElementById('quizSubjectSelect')?.value) || (appData.currentCurriculumId || 3));

  await navigateToInteractiveExamsTab(currId);
  const reqToken = ++quizLoadToken;

  const quizView = document.getElementById('interactiveQuizViewContainer');
  if (quizView) {
    quizView.classList.remove('hidden');
    quizView.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (!(await ensureQuizzesReady(reqToken))) return;

  const diagSubjKey = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.resolveKey(currId, '') : '';
  if (diagSubjKey) {
    await CurriculumLoader.ensureDiagramsLoaded(diagSubjKey, { silent: true });
    if (reqToken !== quizLoadToken) return;
  }
  if (window.CurriculumLoader && typeof window.CurriculumLoader.isCurriculumLoaded === 'function' && !window.CurriculumLoader.isCurriculumLoaded(currId)) {
    await CurriculumLoader.ensureCurriculumLoaded(currId, { includeDiagrams: false, silent: true });
    if (reqToken !== quizLoadToken) return;
  }

  populateQuizChaptersDropdown(currId);

  const rawQs = (typeof getRandomQuestionsForCurriculum === 'function')
    ? getRandomQuestionsForCurriculum(currId, 10)
    : [];
  const qs = enrichQuestionsLessonMeta(currId, null, rawQs);

  if (!qs || qs.length === 0) {
    alert('لا تتوفر أسئلة عشوائية لهذه المادة حالياً.');
    return;
  }

  const subjName = QUIZ_SUBJECT_NAMES[currId] || 'المادة المحددة';
  setupQuizData(qs, `اختبار عشوائي شامل - ${subjName}`, subjName, currId, null, {
    dailyPlanTask: options.dailyPlanTask || null
  });
}

// تحميل اختبار الفصل من بنك الاختبارات
async function loadChapterQuiz(currId, chapterId, options = {}) {
  const reqToken = ++quizLoadToken;
  const cId = Number(currId);
  const chId = Number(chapterId);

  if (!(await ensureQuizzesReady(reqToken))) return;

  const diagSubjKey = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.resolveKey(cId, '') : '';
  if (diagSubjKey) {
    await CurriculumLoader.ensureDiagramsLoaded(diagSubjKey, { silent: true });
    if (reqToken !== quizLoadToken) return;
  }
  if (window.CurriculumLoader && typeof window.CurriculumLoader.isCurriculumLoaded === 'function' && !window.CurriculumLoader.isCurriculumLoaded(cId)) {
    await CurriculumLoader.ensureCurriculumLoaded(cId, { includeDiagrams: false, silent: true });
    if (reqToken !== quizLoadToken) return;
  }

  const quizData = (typeof getChapterQuiz === 'function') ? getChapterQuiz(cId, chId) : null;
  if (!quizData) {
    console.warn('Quiz not found for curr:', cId, 'chap:', chId);
    return;
  }

  const enrichedQuestions = (window.CustomQuizBuilder && typeof window.CustomQuizBuilder.enrichBankQuestions === 'function')
    ? enrichQuestionsLessonMeta(cId, chId, window.CustomQuizBuilder.enrichBankQuestions(cId, chId, quizData.questions))
    : enrichQuestionsLessonMeta(cId, chId, quizData.questions);

  const subjName = QUIZ_SUBJECT_NAMES[cId] || 'المادة الدراسية';
  setupQuizData(enrichedQuestions, quizData.title, subjName, cId, chId, {
    dailyPlanTask: options.dailyPlanTask || null
  });
}

// يُفحص المفتاح قبل الخلط، وتُحفظ الرموز الرياضية والتشكيل الفارق بين البدائل.
function cleanQuizText(value) {
  return String(value ?? '').normalize('NFC')
    .replace(/[\[(]\s*[✓✔✅❌]\s*[\])]|[✓✔✅❌☑✗✘\uFE0F]|\*\*/gu, '')
    .replace(/<\/?(?:span|u|b|strong|em|i|br|mark|div|p)\b[^>]*>/gi, ' ')
    .replace(/\s+/g, ' ').trim();
}

function validateQuizQuestion(q) {
  if (!q || !Array.isArray(q.options) || q.options.length < 2) return null;
  const correct = q.correct ?? q.answer;
  if (!Number.isInteger(correct) || correct < 0 || correct >= q.options.length) return null;
  const options = q.options.map(cleanQuizText);
  const question = cleanQuizText(q.question);
  if (!question || options.some(t => !t) || new Set(options).size !== options.length) return null;
  if (q.source === 'generated' && options.some(t => /^[أبجدهوA-F]ـ?\s*[–—-]\s+/i.test(t))) return null;
  return { ...q, question, options, correct, answer: correct, source: q.source || 'bank' };
}

function quizSourceLabel(q) {
  return ({ generated: 'تدريب مولّد', exercise: 'تمرين الكتاب', rule: 'بنك القواعد',
    lesson_quiz: 'أسئلة الدرس', practice: 'تدريب إضافي', bank: 'بنك الفصل' })[q.source || 'bank'] || 'تدريب';
}

function quizReference(q) {
  return [quizSourceLabel(q), q.reference || (q.page ? (q.activityBook ? 'كراس النشاط ص ' : 'ص ') + q.page : '')].filter(Boolean).join(' · ');
}

function prepareShuffledQuizQuestions(rawQuestions) {
  return (rawQuestions || []).map(validateQuizQuestion).filter(Boolean).map((q) => {
    const origOpts = Array.isArray(q.options) ? q.options : [];
    const origCorrect = q.correct;
    const tagged = origOpts.map((text, idx) => ({ text, isCorrect: idx === origCorrect }));
    for (let i = tagged.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
    }
    const newCorrect = tagged.findIndex((item) => item.isCorrect);
    return {
      ...q,
      options: tagged.map((item) => item.text),
      correct: newCorrect,
      answer: newCorrect
    };
  });
}

// تهيئة بيانات الاختبار وتحديث الواجهة
function setupQuizData(questions, title, subjectName, currId = 3, chapterId = null, options = {}) {
  const checked = options.resume ? questions : prepareShuffledQuizQuestions(questions);
  if (!checked.length) {
    alert('لا توجد أسئلة صالحة لهذا الاختيار.');
    return;
  }
  quizSubmitted = false;
  practiceOrigin = options.practiceOrigin || null;
  activeRemediation = options.remediation || null;
  if (!activeRemediation && !practiceOrigin) {
    lastNormalQuizSnapshot = null;
  }
  for (const id of ['btnToggleQuizTimer', 'btnToggleInstantFeedback']) {
    const control = document.getElementById(id);
    if (control) control.disabled = false;
  }
  currentQuizQuestions = checked;
  selectedQuizAnswers = {};
  const quizMode = options.mode === 'timed' ? 'timed' : 'instant';
  const customTimerSecs = Number(options.timerSeconds) > 0 ? Number(options.timerSeconds) : 900;

  currentQuizMeta = {
    currId: Number(currId),
    chapterId: chapterId ? Number(chapterId) : null,
    title: title || 'اختبار تفاعلي منهجي',
    subjectName: subjectName || QUIZ_SUBJECT_NAMES[currId] || '',
    isCustom: Boolean(options.isCustom),
    difficulty: options.difficulty || 'all',
    mode: quizMode,
    selectedTopics: options.selectedTopics || null,
    dailyPlanTask: options.dailyPlanTask || null
  };

  currentQuizTimerDurationSeconds = customTimerSecs;
  if (activeRemediation) {
    instantFeedbackMode = activeRemediation.mode === 'practice';
    quizTimerActive = false;
  } else if (options.mode === 'timed') {
    instantFeedbackMode = false;
    quizTimerActive = true;
  } else if (options.mode === 'instant') {
    instantFeedbackMode = true;
    quizTimerActive = false;
  }

  if (options.restoreSettings) {
    instantFeedbackMode = options.restoreSettings.instant;
    quizTimerActive = options.restoreSettings.timed;
  }
  const fbTxt = document.getElementById('instantFeedbackStatusText');
  if (fbTxt) {
    fbTxt.textContent = instantFeedbackMode ? 'مفعّل' : 'معطّل';
    fbTxt.style.color = instantFeedbackMode ? '#059669' : '#dc2626';
  }

  const timerDisplay = document.getElementById('quizTimerDisplay');
  const timerBtn = document.getElementById('btnToggleQuizTimer');
  if (quizTimerActive) {
    if (timerDisplay) timerDisplay.classList.remove('hidden');
    if (timerBtn) timerBtn.innerHTML = '⏸️ إيقاف المؤقت';
  } else {
    if (timerDisplay) timerDisplay.classList.add('hidden');
    if (timerBtn) {
      const mins = Math.max(1, Math.round(currentQuizTimerDurationSeconds / 60));
      timerBtn.innerHTML = `⏱️ تشغيل المؤقت (${mins} دقيقة)`;
    }
  }

  // تحديث العناوين
  const subtitle = document.getElementById('examSubtitle');
  if (subtitle) {
    subtitle.innerHTML = `<strong>${escapeHtml(currentQuizMeta.subjectName)}:</strong> ${escapeHtml(currentQuizMeta.title)} (${currentQuizQuestions.length} أسئلة منهجية)`;
  }

  // إخفاء بطاقة النتيجة وتحليل المواضيع وإظهار زر الإرسال
  const banner = document.getElementById('quizResultBanner');
  if (banner) banner.classList.add('hidden');
  const breakdownBox = document.getElementById('quizTopicBreakdownContainer');
  if (breakdownBox) {
    breakdownBox.classList.add('hidden');
    breakdownBox.innerHTML = '';
  }
  const filterMistakesBtn = document.getElementById('btnFilterMistakes');
  if (filterMistakesBtn) filterMistakesBtn.style.display = '';
  const submitBtn = document.getElementById('submitQuizBtn');
  if (submitBtn) {
    submitBtn.classList.remove('hidden');
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<span>✅</span> تسليم الإجابات وإنهاء الاختبار';
  }

  // إعادة ضبط المؤقت
  resetQuizTimer();

  // رسم الأسئلة وشريط التقدم وشبكة القفز ولوحة التشخيص والعلاج
  renderQuizQuestions();
  updateQuizProgressUI();
  renderLessonDiagnosticsPanel(currentQuizMeta.currId);
}

// رسم أسئلة الاختبار في الحاوية التفاعلية
function renderQuizQuestions() {
  const container = document.getElementById('quizQuestionsContainer');
  if (!container) return;
  container.innerHTML = '';

  if (!currentQuizQuestions || currentQuizQuestions.length === 0) {
    container.innerHTML = '<div style="text-align: center; padding: 2rem; color: var(--slate-500); font-weight: 700;">لا توجد أسئلة متوفرة لهذا الفصل حالياً.</div>';
    return;
  }

  const currId = currentQuizMeta.currId || Number(appData.currentCurriculumId || 3);
  const useMathFmt = (typeof isScientificFormulaCurriculum === 'function' ? isScientificFormulaCurriculum(currId) : (currId === 7 || currId === 8 || currId === 10 || currId === 11)) && typeof formatPhysicsMath === 'function';
  const isEnCurr = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(currId) : (currId === 3);

  currentQuizQuestions.forEach((q, idx) => {
    const isArabicText = !isEnCurr || /[\u0600-\u06FF]/.test(q.question);
    const textDir = isArabicText ? 'rtl' : 'ltr';
    const textAlign = isArabicText ? 'right' : 'left';
    const optionLetters = isArabicText ? ['أ', 'ب', 'ج', 'د', 'هـ', 'و'] : ['A', 'B', 'C', 'D', 'E', 'F'];
    const fmtQuiz = (s) => useMathFmt ? formatPhysicsMath(s) : s;

    const qDiv = document.createElement('div');
    qDiv.className = 'quiz-question';
    qDiv.id = `quiz-q-${q.id}`;
    qDiv.style.position = 'relative';

    const diffKey = q.difficulty === 'easy' ? 'easy' : (q.difficulty === 'hard' ? 'hard' : 'medium');
    const diffLabel = diffKey === 'easy' ? 'سهل' : (diffKey === 'hard' ? 'متقدم' : 'متوسط');
    const topicLabel = q.lessonTitle || q.topic || '';
    const pageNumLabel = escapeHtml(quizReference(q));
    const qType = q.qType || 'mcq';
    const typeLabelMap = {
      tf: 'صح أو خطأ',
      fill: 'أكمل الفراغ',
      match: 'مطابقة',
      order: 'ترتيب زمني',
      map_pin: 'تحديد على الخريطة',
      visual: 'تعرّف على الصورة'
    };
    const typeBadgeHtml = typeLabelMap[qType]
      ? `<span class="quiz-type-pill type-${escapeForAttribute(qType)}">${typeLabelMap[qType]}</span>`
      : '';

    let answerUiHtml = '';
    if (qType === 'tf') {
      answerUiHtml = `
        <div class="options-group quiz-tf-group">
          ${q.options.map((opt, optIdx) => {
            const isTrueOpt = /صحيح/.test(opt);
            return `
              <button type="button" class="quiz-option quiz-tf-btn ${isTrueOpt ? 'is-true' : 'is-false'}" id="opt-${q.id}-${optIdx}" data-action="select-quiz-answer" data-qid="${q.id}" data-opt-idx="${optIdx}" style="direction: ${textDir};">
                ${fmtQuiz(opt)}
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (qType === 'fill') {
      answerUiHtml = `
        <div class="quiz-fill-box" data-qid="${q.id}">
          <div class="quiz-fill-row">
            <input type="text" class="quiz-fill-input" id="fill-input-${q.id}" placeholder="اكتب الإجابة هنا..." autocomplete="off" dir="${textDir}">
            <button type="button" class="btn btn-primary btn-sm" id="fill-check-${q.id}" data-qid="${q.id}">تحقّق</button>
          </div>
          <div class="quiz-fill-hint-wrap">
            <button type="button" class="btn btn-ghost btn-sm" id="fill-toggle-opts-${q.id}">💡 أظهر خيارات مساعدة</button>
          </div>
          <div class="options-group quiz-fill-opts hidden" id="fill-opts-${q.id}">
            ${q.options.map((opt, optIdx) => `
              <button type="button" class="quiz-option" id="opt-${q.id}-${optIdx}" data-action="select-quiz-answer" data-qid="${q.id}" data-opt-idx="${optIdx}" style="direction: ${textDir}; text-align: ${textAlign}; font-size: 0.86rem; font-weight: 600;">
                <span style="display: inline-block; width: 22px; height: 22px; line-height: 22px; text-align: center; border-radius: 50%; background: rgba(0,0,0,0.06); font-size: 0.72rem; font-weight: 800; margin-left: 0.5rem; margin-right: 0.5rem;">
                  ${optionLetters[optIdx] || String.fromCharCode(65 + optIdx)}
                </span>
                ${fmtQuiz(opt)}
              </button>
            `).join('')}
          </div>
          <div class="quiz-widget-msg" id="fill-msg-${q.id}" aria-live="polite"></div>
        </div>
      `;
    } else if (qType === 'match' && Array.isArray(q.pairs) && q.pairs.length >= 2) {
      const rightPool = q.pairs.map((p) => p[1]).slice();
      for (let i = rightPool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rightPool[i], rightPool[j]] = [rightPool[j], rightPool[i]];
      }
      answerUiHtml = `
        <div class="quiz-match-box" id="match-box-${q.id}">
          <div class="quiz-match-rows">
            ${q.pairs.map((pair, pi) => `
              <div class="quiz-match-row" data-pair-idx="${pi}">
                <span class="quiz-match-left">${escapeHtml(pair[0])}</span>
                <span class="quiz-match-arrow">←</span>
                <select class="quiz-match-select" data-pair-idx="${pi}" aria-label="${escapeForAttribute('اختر المطابقة لـ ' + pair[0])}">
                  <option value="">-- اختر --</option>
                  ${rightPool.map((rv) => `<option value="${escapeForAttribute(rv)}">${escapeHtml(rv)}</option>`).join('')}
                </select>
              </div>
            `).join('')}
          </div>
          <div class="quiz-widget-actions">
            <button type="button" class="btn btn-primary btn-sm" id="match-check-${q.id}">تحقّق من المطابقة</button>
            <span class="quiz-widget-msg" id="match-msg-${q.id}" aria-live="polite"></span>
          </div>
          <div class="options-group hidden" aria-hidden="true">
            ${q.options.map((opt, optIdx) => `<button type="button" class="quiz-option" id="opt-${q.id}-${optIdx}"></button>`).join('')}
          </div>
        </div>
      `;
    } else if (qType === 'order' && Array.isArray(q.sequence) && q.sequence.length >= 2) {
      const initialOrder = q.sequence.map((txt, origIdx) => ({ txt, origIdx }));
      for (let i = initialOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [initialOrder[i], initialOrder[j]] = [initialOrder[j], initialOrder[i]];
      }
      // Guarantee not already solved initially
      if (initialOrder.every((it, k) => it.origIdx === k) && initialOrder.length >= 2) {
        [initialOrder[0], initialOrder[1]] = [initialOrder[1], initialOrder[0]];
      }
      answerUiHtml = `
        <div class="quiz-order-box" id="order-box-${q.id}">
          <p class="quiz-order-tip">استخدم الأسهم لترتيب البطاقات من الأقدم/الأكبر إلى الأحدث/الأصغر:</p>
          <ul class="quiz-order-list" id="order-list-${q.id}">
            ${initialOrder.map((it) => `
              <li class="quiz-order-item" data-orig="${it.origIdx}">
                <span class="quiz-order-text">${escapeHtml(it.txt)}</span>
                <span class="quiz-order-btns">
                  <button type="button" class="quiz-order-move" data-dir="up" aria-label="تحريك لأعلى">▲</button>
                  <button type="button" class="quiz-order-move" data-dir="down" aria-label="تحريك لأسفل">▼</button>
                </span>
              </li>
            `).join('')}
          </ul>
          <div class="quiz-widget-actions">
            <button type="button" class="btn btn-primary btn-sm" id="order-check-${q.id}">تحقّق من الترتيب</button>
            <span class="quiz-widget-msg" id="order-msg-${q.id}" aria-live="polite"></span>
          </div>
          <div class="options-group hidden" aria-hidden="true">
            ${q.options.map((opt, optIdx) => `<button type="button" class="quiz-option" id="opt-${q.id}-${optIdx}"></button>`).join('')}
          </div>
        </div>
      `;
    } else if (qType === 'map_pin' && q.mapSrc && Array.isArray(q.pins)) {
      answerUiHtml = `
        <div class="quiz-mappin-box" id="mappin-box-${q.id}">
          <div class="quiz-mappin-stage" style="aspect-ratio: ${Number(q.w) || 800} / ${Number(q.h) || 600};">
            <img src="${escapeForAttribute(q.mapSrc)}" alt="خريطة تحديد الموقع" loading="lazy" decoding="async" />
            ${q.pins.map((pin) => `
              <button type="button" class="quiz-mappin-dot" data-pin-label="${escapeForAttribute(pin.label)}" style="left:${Number(pin.x)}%; top:${Number(pin.y)}%;" aria-label="${escapeForAttribute('الموقع ' + pin.label)}">${escapeHtml(pin.label)}</button>
            `).join('')}
          </div>
          <p class="quiz-order-tip">اضغط على الدبوس الصحيح على الخريطة أو اختر أحد الخيارات أدناه:</p>
          <div class="options-group">
            ${q.options.map((opt, optIdx) => `
              <button type="button" class="quiz-option" id="opt-${q.id}-${optIdx}" data-action="select-quiz-answer" data-qid="${q.id}" data-opt-idx="${optIdx}" style="direction: ${textDir}; text-align: ${textAlign}; font-size: 0.86rem; font-weight: 600;">
                <span style="display: inline-block; width: 22px; height: 22px; line-height: 22px; text-align: center; border-radius: 50%; background: rgba(0,0,0,0.06); font-size: 0.72rem; font-weight: 800; margin-left: 0.5rem; margin-right: 0.5rem;">
                  ${optionLetters[optIdx] || String.fromCharCode(65 + optIdx)}
                </span>
                ${fmtQuiz(opt)}
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      const visualHtml = (qType === 'visual' && q.visualSrc)
        ? `<div class="quiz-visual-media"><img src="${escapeForAttribute(q.visualSrc)}" alt="${escapeForAttribute(q.alt || 'صورة تعليمية')}" loading="lazy" decoding="async" /></div>`
        : '';
      answerUiHtml = `
        ${visualHtml}
        <div class="options-group">
          ${q.options.map((opt, optIdx) => `
            <button type="button" class="quiz-option" id="opt-${q.id}-${optIdx}" data-action="select-quiz-answer" data-qid="${q.id}" data-opt-idx="${optIdx}" style="direction: ${textDir}; text-align: ${textAlign}; font-size: 0.88rem; font-weight: 600;">
              <span style="display: inline-block; width: 22px; height: 22px; line-height: 22px; text-align: center; border-radius: 50%; background: rgba(0,0,0,0.06); font-size: 0.72rem; font-weight: 800; margin-left: 0.5rem; margin-right: 0.5rem;">
                ${optionLetters[optIdx] || String.fromCharCode(65 + optIdx)}
              </span>
              ${fmtQuiz(opt)}
            </button>
          `).join('')}
        </div>
      `;
    }

    qDiv.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.45rem; flex-wrap: wrap; gap: 0.35rem;">
        <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
          <span style="font-size: 0.75rem; font-weight: 800; background: var(--primary-light); color: var(--primary); padding: 0.15rem 0.55rem; border-radius: 9999px;">
            سؤال ${idx + 1} من ${currentQuizQuestions.length}
          </span>
          <span class="quiz-diff-pill diff-${diffKey}">${diffLabel}</span>
          ${typeBadgeHtml}
          <span id="q-status-badge-${q.id}" style="font-size: 0.72rem; font-weight: 700; color: var(--slate-400);">لم يُجب بعد</span>
        </div>
        ${!isArabicText ? `
          <button type="button" class="mini-listen-btn" data-action="speak-quiz-question" data-arg="${q.id}" style="font-size: 0.72rem; padding: 0.2rem 0.6rem;" title="استمع للسؤال باللغة الإنجليزية">
            🔊 استمع للسؤال
          </button>
        ` : ''}
      </div>

      ${(topicLabel || pageNumLabel) ? `
        <div class="quiz-q-meta-pills">
          ${topicLabel ? `<span class="quiz-topic-pill" title="${escapeHtml(topicLabel)}">📌 ${escapeHtml(topicLabel)}</span>` : ''}
          ${pageNumLabel ? `<span class="quiz-page-pill">📖 ${pageNumLabel}</span>` : ''}
        </div>
      ` : ''}

      <div style="font-size: 0.95rem; font-weight: 800; color: var(--slate-900); margin-bottom: 0.85rem; direction: ${textDir}; text-align: ${textAlign}; line-height: 1.65;">
        ${fmtQuiz(q.question)}
      </div>

      ${answerUiHtml}

      <div id="explanation-${q.id}" class="hidden" style="margin-top: 0.85rem; padding: 0.75rem 1rem; background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 8px; font-size: 0.82rem; color: var(--slate-700); direction: ${textDir}; text-align: ${textAlign}; line-height: 1.65; box-shadow: var(--shadow-sm);">
        <strong style="color: var(--primary);">💡 التفسير والشرح النموذجي: </strong><span>${fmtQuiz(q.explanation || 'إجابة مبنية على كتاب وزارة التربية العراقية.')}</span>
        ${(() => {
          if (!window.InlineDiagramEngine || !window.InlineDiagramEngine.hasSubjectSupport(currId)) return '';
          // معاملات المتباينات ومتجهات الانسحاب قد تُفسَّر آلياً كنقاط للرسم.
          if (Number(currId) === 8 && q.source === 'practice' && !q.diagram_id) return '';
          const quizDiag = window.InlineDiagramEngine.resolveForAnswer({
            currId,
            lessonId: null,
            questionText: q.question || '',
            answerText: q.explanation || '',
            explicitDiagramId: q.diagram_id || null,
            context: 'quiz'
          });
          if (!quizDiag) return '';
          const note = Number(currId) === 8 && !quizDiag.isDynamic
            ? '<p>هذه اللوحة لتوضيح الفكرة. اعتمد على معطيات السؤال عند الحل.</p>' : '';
          return note + window.InlineDiagramEngine.renderCardHTML(quizDiag, { mode: 'quiz' });
        })()}
        <div class="quiz-report-row">
          <button type="button" class="btn btn-ghost btn-sm" data-action="open-report-modal" data-qid="${q.id}">🚩 خطأ في هذا السؤال؟ بلّغ</button>
        </div>
      </div>
    `;
    container.appendChild(qDiv);
    wireRichQuizQuestion(qDiv, q);
  });

  renderQuestionJumpGrid();
}

// ربط التفاعلات الأصلية لأنماط الأسئلة الإضافية (أكمل الفراغ، المطابقة، الترتيب، تحديد موقع على الخريطة)
function wireRichQuizQuestion(qDiv, q) {
  const qType = q.qType || 'mcq';
  const norm = (s) => (typeof normalizeArabicSearchText === 'function' ? normalizeArabicSearchText(s) : String(s || '').trim().toLowerCase());
  const correctIdx = (q.correct !== undefined) ? q.correct : q.answer;
  const firstWrongIdx = q.options.findIndex((_, i) => i !== correctIdx);

  if (qType === 'fill') {
    const inp = qDiv.querySelector(`#fill-input-${q.id}`);
    const checkBtn = qDiv.querySelector(`#fill-check-${q.id}`);
    const toggleBtn = qDiv.querySelector(`#fill-toggle-opts-${q.id}`);
    const optsWrap = qDiv.querySelector(`#fill-opts-${q.id}`);
    const msg = qDiv.querySelector(`#fill-msg-${q.id}`);
    toggleBtn?.addEventListener('click', () => {
      optsWrap?.classList.toggle('hidden');
      toggleBtn.textContent = optsWrap?.classList.contains('hidden') ? '💡 أظهر خيارات مساعدة' : 'إخفاء الخيارات المساعدة';
    });
    const evaluate = () => {
      if (quizSubmitted || !inp) return;
      const val = norm(inp.value);
      if (!val) {
        if (msg) msg.textContent = 'اكتب إجابتك أولاً قبل التحقق.';
        return;
      }
      const accepted = (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length
        ? q.acceptedAnswers
        : [q.options[correctIdx]]).map(norm);
      const ok = accepted.some((a) => a === val || (a.length >= 3 && val.includes(a)));
      inp.classList.remove('is-ok', 'is-err');
      inp.classList.add(ok ? 'is-ok' : 'is-err');
      if (msg) {
        msg.textContent = ok
          ? `✔ أحسنت! الإجابة صحيحة: ${q.options[correctIdx]}`
          : `✖ ليست مطابقة — الإجابة الصحيحة هي: ${q.options[correctIdx]}`;
        msg.className = `quiz-widget-msg ${ok ? 'is-ok' : 'is-err'}`;
      }
      selectQuizAnswer(q.id, ok ? correctIdx : (firstWrongIdx >= 0 ? firstWrongIdx : 0));
    };
    checkBtn?.addEventListener('click', evaluate);
    inp?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); evaluate(); } });
  } else if (qType === 'match' && Array.isArray(q.pairs)) {
    const checkBtn = qDiv.querySelector(`#match-check-${q.id}`);
    const msg = qDiv.querySelector(`#match-msg-${q.id}`);
    checkBtn?.addEventListener('click', () => {
      if (quizSubmitted) return;
      const selects = Array.from(qDiv.querySelectorAll('.quiz-match-select'));
      if (selects.some((s) => !s.value)) {
        if (msg) msg.textContent = 'اختر مطابقة لكل صف أولاً.';
        return;
      }
      let okCount = 0;
      selects.forEach((sel, idx) => {
        const row = sel.closest('.quiz-match-row');
        const isRowOk = sel.value === q.pairs[idx][1];
        if (isRowOk) okCount++;
        row?.classList.remove('is-ok', 'is-err');
        row?.classList.add(isRowOk ? 'is-ok' : 'is-err');
      });
      const allOk = okCount === q.pairs.length;
      if (msg) {
        msg.textContent = allOk ? `✔ ممتاز! جميع المطابقات صحيحة (${okCount}/${q.pairs.length}).` : `✖ لديك ${okCount} من ${q.pairs.length} مطابقات صحيحة.`;
        msg.className = `quiz-widget-msg ${allOk ? 'is-ok' : 'is-err'}`;
      }
      selectQuizAnswer(q.id, allOk ? correctIdx : (firstWrongIdx >= 0 ? firstWrongIdx : 0));
    });
  } else if (qType === 'order' && Array.isArray(q.sequence)) {
    const list = qDiv.querySelector(`#order-list-${q.id}`);
    const checkBtn = qDiv.querySelector(`#order-check-${q.id}`);
    const msg = qDiv.querySelector(`#order-msg-${q.id}`);
    list?.addEventListener('click', (e) => {
      if (quizSubmitted) return;
      const btn = e.target.closest('.quiz-order-move');
      if (!btn) return;
      const li = btn.closest('.quiz-order-item');
      if (!li) return;
      if (btn.dataset.dir === 'up' && li.previousElementSibling) list.insertBefore(li, li.previousElementSibling);
      if (btn.dataset.dir === 'down' && li.nextElementSibling) list.insertBefore(li.nextElementSibling, li);
    });
    checkBtn?.addEventListener('click', () => {
      if (quizSubmitted || !list) return;
      const items = Array.from(list.querySelectorAll('.quiz-order-item'));
      let allOk = true;
      items.forEach((li, pos) => {
        const isOk = Number(li.dataset.orig) === pos;
        if (!isOk) allOk = false;
        li.classList.remove('is-ok', 'is-err');
        li.classList.add(isOk ? 'is-ok' : 'is-err');
      });
      if (msg) {
        msg.textContent = allOk ? '✔ ترتيب صحيح تماماً!' : '✖ الترتيب غير صحيح — راجع التفسير النموذجي بالأسفل.';
        msg.className = `quiz-widget-msg ${allOk ? 'is-ok' : 'is-err'}`;
      }
      selectQuizAnswer(q.id, allOk ? correctIdx : (firstWrongIdx >= 0 ? firstWrongIdx : 0));
    });
  } else if (qType === 'map_pin' && Array.isArray(q.pins)) {
    const dots = Array.from(qDiv.querySelectorAll('.quiz-mappin-dot'));
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        if (quizSubmitted) return;
        const lbl = dot.dataset.pinLabel || '';
        const isCorrectPin = lbl === q.correctPinLabel;
        dots.forEach((d) => {
          d.classList.remove('is-selected', 'is-ok', 'is-err');
          if (instantFeedbackMode && d.dataset.pinLabel === q.correctPinLabel) d.classList.add('is-ok');
        });
        dot.classList.add('is-selected', instantFeedbackMode ? (isCorrectPin ? 'is-ok' : 'is-err') : 'is-selected');
        const matchedIdx = q.options.findIndex((opt) => opt.includes(`«${lbl}»`));
        const chosenIdx = isCorrectPin ? correctIdx : (matchedIdx >= 0 ? matchedIdx : (firstWrongIdx >= 0 ? firstWrongIdx : 0));
        selectQuizAnswer(q.id, chosenIdx);
      });
    });
  }
}

// توليد شبكة أزرار القفز السريع بين الأسئلة (1 .. 10)
function renderQuestionJumpGrid() {
  const grid = document.getElementById('quizJumpGrid');
  if (!grid) return;
  grid.innerHTML = '';

  currentQuizQuestions.forEach((q, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `jump-btn-${q.id}`;
    btn.className = 'quiz-jump-btn';
    btn.textContent = (idx + 1);
    btn.title = `الذهاب للسؤال ${idx + 1}`;
    btn.onclick = () => jumpToQuizQuestion(q.id);
    grid.appendChild(btn);
  });
}

// القفز المباشر لسؤال محدد مع وميض التركيز
function jumpToQuizQuestion(qId) {
  const el = document.getElementById(`quiz-q-${qId}`);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.style.transition = 'all 0.3s ease';
  el.style.boxShadow = '0 0 0 3px #6366f1, 0 10px 25px rgba(99, 102, 241, 0.2)';
  setTimeout(() => {
    el.style.boxShadow = '';
  }, 1200);
}

// اختيار إجابة السؤال والتصحيح الفوري
function selectQuizAnswer(qId, optIdx) {
  if (quizSubmitted) return;
  selectedQuizAnswers[qId] = optIdx;
  const q = currentQuizQuestions.find(item => item.id === qId);
  if (!q) return;

  const correctTarget = (q.correct !== undefined) ? q.correct : q.answer;
  const isCorrect = (optIdx === correctTarget);

  // تحديث حالة الأزرار
  q.options.forEach((_, idx) => {
    const btn = document.getElementById(`opt-${qId}-${idx}`);
    if (btn) {
      btn.classList.remove('selected', 'correct', 'wrong');
      if (idx === optIdx) {
        btn.classList.add('selected');
      }
      // إذا كان نمط التصحيح الفوري مفعلاً
      if (instantFeedbackMode) {
        if (idx === correctTarget) {
          btn.classList.add('correct');
        } else if (idx === optIdx && !isCorrect) {
          btn.classList.add('wrong');
        }
      }
    }
  });

  // إظهار التفسير في نمط التصحيح الفوري
  const exp = document.getElementById(`explanation-${qId}`);
  if (exp && instantFeedbackMode) {
    exp.classList.remove('hidden');
    if (isCorrect) {
      exp.style.background = 'var(--success-light)';
      exp.style.borderColor = '#86efac';
    } else {
      exp.style.background = '#fef2f2';
      exp.style.borderColor = '#fca5a5';
    }
  }

  // تحديث شارة حالة السؤال
  const statusBadge = document.getElementById(`q-status-badge-${qId}`);
  if (statusBadge) {
    if (instantFeedbackMode) {
      statusBadge.innerHTML = isCorrect ? '<span style="color: #059669; font-weight: 800;">✓ إجابة صحيحة</span>' : '<span style="color: #dc2626; font-weight: 800;">✗ إجابة خاطئة</span>';
    } else {
      statusBadge.innerHTML = '<span style="color: var(--primary); font-weight: 800;">تمت الإجابة</span>';
    }
  }

  // تحديث زر القفز السريع
  const jumpBtn = document.getElementById(`jump-btn-${qId}`);
  if (jumpBtn) {
    jumpBtn.classList.add('answered');
    if (instantFeedbackMode) {
      if (isCorrect) {
        jumpBtn.classList.add('correct');
        jumpBtn.classList.remove('wrong');
      } else {
        jumpBtn.classList.add('wrong');
        jumpBtn.classList.remove('correct');
      }
    }
  }

  updateQuizProgressUI();
}

// تحديث مؤشرات شريط التقدم ونسبة الإنجاز
function updateQuizProgressUI() {
  const total = currentQuizQuestions.length;
  if (total === 0) return;
  const answeredCount = Object.keys(selectedQuizAnswers).length;
  const pct = Math.round((answeredCount / total) * 100);

  const progText = document.getElementById('quizProgressText');
  if (progText) progText.textContent = `تمت إجابة ${answeredCount} من ${total} أسئلة`;

  const accText = document.getElementById('quizAccuracyText');
  if (accText) accText.textContent = `نسبة الإنجاز: ${pct}%`;

  const bar = document.getElementById('quizProgressBar');
  if (bar) bar.style.width = `${pct}%`;
}

// تسليم الاختبار وحساب الدرجة وإظهار شهادة الإنجاز
function submitQuiz(restoring = false) {
  if (quizSubmitted || !currentQuizQuestions.length) return;
  quizSubmitted = true;
  stopQuizTimer();
  for (const id of ['btnToggleQuizTimer', 'btnToggleInstantFeedback']) {
    const control = document.getElementById(id);
    if (control) control.disabled = true;
  }
  let skipped = 0;

  let score = 0;
  let wrongQuestions = [];
  const total = currentQuizQuestions.length;

  currentQuizQuestions.forEach(q => {
    const userAns = selectedQuizAnswers[q.id];
    const correctTarget = (q.correct !== undefined) ? q.correct : q.answer;
    const isCorrect = (userAns === correctTarget);

    if (isCorrect) {
      score++;
    } else {
      if (userAns === undefined) skipped++;
      wrongQuestions.push(q);
    }

    // إبراز الإجابات النموذجية لجميع الأسئلة
    q.options.forEach((_, idx) => {
      const btn = document.getElementById(`opt-${q.id}-${idx}`);
      if (btn) {
        btn.disabled = true;
        btn.classList.remove('correct', 'wrong');
        if (idx === correctTarget) {
          btn.classList.add('correct');
        } else if (idx === userAns && !isCorrect) {
          btn.classList.add('wrong');
        }
      }
    });

    // إظهار التفسير لجميع الأسئلة
    const exp = document.getElementById(`explanation-${q.id}`);
    if (exp) {
      exp.classList.remove('hidden');
      if (isCorrect) {
        exp.style.background = 'var(--success-light)';
        exp.style.borderColor = '#86efac';
      } else {
        exp.style.background = '#fef2f2';
        exp.style.borderColor = '#fca5a5';
      }
    }

    // تحديث زر القفز بلون النتيجة
    const jumpBtn = document.getElementById(`jump-btn-${q.id}`);
    if (jumpBtn) {
      jumpBtn.classList.remove('correct', 'wrong');
      jumpBtn.classList.add(isCorrect ? 'correct' : 'wrong');
    }

    const statusBadge = document.getElementById(`q-status-badge-${q.id}`);
    if (statusBadge) {
      if (userAns === undefined) statusBadge.textContent = 'لم تُجب';
      else statusBadge.innerHTML = isCorrect ? '<span style="color: #059669; font-weight: 800;">✓ إجابة صحيحة</span>' : '<span style="color: #dc2626; font-weight: 800;">✗ إجابة خاطئة</span>';
    }
  });

  const pct = total > 0 ? Math.round((score / total) * 100) : 0;

  // حساب تحليل الأداء حسب الموضوع / الدرس وفصل الأسئلة غير المرتبطة دون تخمين
  const gradeId = (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.getGradeIdForCurr === 'function')
    ? SubjectRegistry.getGradeIdForCurr(currentQuizMeta.currId)
    : getCurrentGradeId();
  const lessonLookup = buildLessonLookupForSubject(currentQuizMeta.currId);
  const topicMap = new Map();
  const linkedLessonMap = new Map();
  let unlinkedCount = 0;

  currentQuizQuestions.forEach((q) => {
    const hasLinkedId = !q.chapterOnly && q.lessonId !== undefined && q.lessonId !== null && String(q.lessonId).trim() !== '';
    const linkedIdStr = hasLinkedId && lessonLookup.has(String(q.lessonId).trim()) ? String(q.lessonId).trim() : null;
    const info = linkedIdStr ? lessonLookup.get(linkedIdStr) : null;
    const tTitle = q.lessonTitle || (info && info.lesson && info.lesson.title) || q.topic || currentQuizMeta.title || 'موضوع عام';
    const tId = linkedIdStr !== null ? q.lessonId : null;
    const key = linkedIdStr !== null ? `id_${linkedIdStr}` : `title_${tTitle}`;
    if (!topicMap.has(key)) {
      topicMap.set(key, { lessonId: tId, lessonTitle: tTitle, total: 0, correct: 0, wrong: 0, skipped: 0 });
    }
    const entry = topicMap.get(key);
    entry.total++;
    const userAns = selectedQuizAnswers[q.id];
    const correctTarget = (q.correct !== undefined) ? q.correct : q.answer;
    const isOk = userAns === correctTarget;
    const isSkipped = userAns === undefined;
    if (isOk) entry.correct++;
    else if (isSkipped) entry.skipped++;
    else entry.wrong++;

    if (linkedIdStr !== null) {
      if (!linkedLessonMap.has(linkedIdStr)) {
        linkedLessonMap.set(linkedIdStr, {
          gradeId,
          currId: currentQuizMeta.currId,
          chapterId: q.chapterId ? Number(q.chapterId) : (info ? Number(info.chapterId) : currentQuizMeta.chapterId),
          lessonId: linkedIdStr,
          lessonTitle: tTitle,
          total: 0,
          answered: 0,
          correct: 0,
          wrong: 0,
          skipped: 0,
          qIds: []
        });
      }
      const lEntry = linkedLessonMap.get(linkedIdStr);
      lEntry.total++;
      if (isOk) { lEntry.correct++; lEntry.answered++; }
      else if (isSkipped) { lEntry.skipped++; }
      else { lEntry.wrong++; lEntry.answered++; }
      const qNumId = Number(q.id);
      if (Number.isFinite(qNumId) && qNumId > 0) lEntry.qIds.push(qNumId);
    } else {
      unlinkedCount++;
    }
  });
  const topicBreakdown = Array.from(topicMap.values()).map((item) => ({
    ...item,
    answered: item.correct + item.wrong,
    pct: item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0
  }));
  const lessonBreakdown = Array.from(linkedLessonMap.values());

  let savedVerifyResult = null;
  if (activeRemediation) {
    markRemediationQuestionsSeen(activeRemediation.key, currentQuizQuestions);
    delete remediationDrawerCache[activeRemediation.key];
    if (activeRemediation.mode === 'verify') {
      savedVerifyResult = window.ReportManager.recordRemediationCheck({
        gradeId: activeRemediation.gradeId,
        currId: activeRemediation.currId,
        chapterId: activeRemediation.chapterId,
        lessonId: activeRemediation.lessonId,
        lessonTitle: activeRemediation.lessonTitle,
        total,
        correct: score,
        wrong: wrongQuestions.length - skipped,
        skipped,
        baselinePct: activeRemediation.baseline ? activeRemediation.baseline.pct : null,
        baselineAnswered: activeRemediation.baseline ? activeRemediation.baseline.answered : 0,
        baselineTotal: activeRemediation.baseline ? activeRemediation.baseline.total : 0,
        baselineSkipped: activeRemediation.baseline ? activeRemediation.baseline.skipped : 0,
        baselineSource: activeRemediation.baseline ? activeRemediation.baseline.source : 'quiz',
        repeatedCount: activeRemediation.repeatedCount || 0,
        qIds: currentQuizQuestions.map((q) => Number(q.id)).filter((n) => Number.isFinite(n) && n > 0)
      });
    }
    if (!restoring && window.DailyPlanManager && typeof window.DailyPlanManager.onRemediationSubmitted === 'function') {
      window.DailyPlanManager.onRemediationSubmitted({
        gradeId: activeRemediation.gradeId,
        currId: activeRemediation.currId,
        lessonId: activeRemediation.lessonId,
        mode: activeRemediation.mode,
        answered: total - skipped,
        score,
        total
      });
    }
  } else if (!practiceOrigin && !restoring) {
    window.ReportManager.recordQuizResult({
      gradeId,
      currId: currentQuizMeta.currId,
      chapterId: currentQuizMeta.chapterId,
      subjectName: currentQuizMeta.subjectName,
      title: currentQuizMeta.title,
      score,
      total,
      pct,
      wrongCount: wrongQuestions.length - skipped,
      skippedCount: skipped,
      topicBreakdown,
      lessonBreakdown,
      unlinkedCount
    });
    Object.keys(remediationDrawerCache).forEach((k) => delete remediationDrawerCache[k]);
    const launchedDailyPlanTask = currentQuizMeta.dailyPlanTask || null;
    currentQuizMeta.dailyPlanTask = null;
    if (window.DailyPlanManager && typeof window.DailyPlanManager.onQuizSubmitted === 'function') {
      window.DailyPlanManager.onQuizSubmitted({
        gradeId,
        currId: currentQuizMeta.currId,
        chapterId: currentQuizMeta.chapterId,
        answered: total - skipped,
        dailyPlanTask: launchedDailyPlanTask
      });
    }
  }

  // عرض تحليل الأداء حسب الموضوع داخل بطاقة النتيجة
  const breakdownBox = document.getElementById('quizTopicBreakdownContainer');
  if (breakdownBox) {
    if (activeRemediation) {
      breakdownBox.innerHTML = renderRemediationOutcomeHTML(activeRemediation, {
        score,
        wrong: wrongQuestions.length - skipped,
        skipped,
        total,
        savedRecord: savedVerifyResult
      });
      breakdownBox.classList.remove('hidden');
      bindRemediationBreakdownActions(breakdownBox);
    } else if (topicBreakdown.length > 0 && (topicBreakdown.some(t => t.lessonId !== null) || topicBreakdown.length > 1)) {
      breakdownBox.innerHTML = `
        <div class="quiz-topic-breakdown-head">
          <span>📊 تحليل النتيجة والإتقان حسب الموضوع</span>
          <small>${topicBreakdown.length} موضوع</small>
        </div>
        <div class="quiz-topic-breakdown-list">
          ${topicBreakdown.map((t) => {
            const ansCnt = t.correct + t.wrong;
            const accPct = ansCnt > 0 ? Math.round((t.correct / ansCnt) * 100) : null;
            const tier = ansCnt === 0 ? 'mid' : (ansCnt < 3 ? (accPct >= 60 ? 'mid' : 'low') : (accPct >= 85 ? 'high' : (accPct >= 60 ? 'mid' : 'low')));
            const statusText = ansCnt === 0
              ? 'لم يُجب بعد'
              : (ansCnt < 3
                ? (accPct >= 85 ? 'صحيح · عينة قصيرة' : (accPct >= 60 ? 'متوسط · عينة قصيرة' : 'يحتاج مراجعة · عينة قصيرة'))
                : (accPct >= 85 ? 'متقن' : (accPct >= 60 ? 'جيد' : 'يحتاج تقوية')));
            const pctBadgeLabel = accPct !== null ? `${accPct}% (${statusText})` : statusText;
            const barWidth = accPct !== null ? accPct : 0;
            const lessonIdLiteral = Number(t.lessonId);
            const reviewBtn = Number.isSafeInteger(lessonIdLiteral) && lessonIdLiteral > 0
              ? `<button type="button" class="btn btn-secondary btn-sm quiz-topic-review-btn" data-action="open-lesson-for-review" data-curr-id="${currentQuizMeta.currId}" data-lesson-id="${lessonIdLiteral}">📖 مراجعة الدرس</button>`
              : '';
            return `
              <div class="quiz-topic-row tier-${tier}">
                <div class="quiz-topic-row-main">
                  <div class="quiz-topic-row-title">${safeDiagEsc(t.lessonTitle)}</div>
                  <div class="quiz-topic-row-stats">
                    <span class="quiz-topic-stat-ok">✓ ${t.correct} صح</span>
                    <span class="quiz-topic-stat-bad">✗ ${t.wrong} خطأ</span>
                    ${t.skipped ? `<span>بلا إجابة ${t.skipped}</span>` : ''}
                    <span class="quiz-topic-pct-badge tier-${tier}">${pctBadgeLabel}</span>
                  </div>
                  <div class="quiz-topic-bar-track">
                    <div class="quiz-topic-bar-fill tier-${tier}" style="width: ${barWidth}%;"></div>
                  </div>
                </div>
                ${reviewBtn}
              </div>
            `;
          }).join('')}
        </div>
      `;
      breakdownBox.classList.remove('hidden');
    } else {
      breakdownBox.classList.add('hidden');
      breakdownBox.innerHTML = '';
    }
  }

  // إظهار شهادة التميز ولوحة النتيجة
  const banner = document.getElementById('quizResultBanner');
  if (banner) {
    banner.classList.remove('hidden');
    banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const medalIcon = document.getElementById('quizMedalIcon');
  if (medalIcon) {
    medalIcon.textContent = pct >= 90 ? '🏆' : (pct >= 75 ? '🥇' : (pct >= 50 ? '🎖️' : '📚'));
  }

  const answeredNow = total - skipped;
  const pctOfAnsweredNow = answeredNow > 0 ? Math.round((score / answeredNow) * 100) : null;
  const gradeBadge = document.getElementById('quizGradeBadge');
  if (gradeBadge) {
    if (activeRemediation) {
      if (answeredNow === 0) {
        gradeBadge.textContent = 'لم تُجب عن أسئلة التحقق';
        gradeBadge.style.background = '#64748b';
      } else if (answeredNow < 3) {
        gradeBadge.textContent = `${pctOfAnsweredNow}% (عينة قصيرة: ${answeredNow} سؤال)`;
        gradeBadge.style.background = pctOfAnsweredNow >= 70 ? '#4f46e5' : '#d97706';
      } else if (pctOfAnsweredNow >= 85) {
        gradeBadge.textContent = `نتيجة مرتفعة (${pctOfAnsweredNow}%)`;
        gradeBadge.style.background = '#059669';
      } else if (pctOfAnsweredNow >= 70) {
        gradeBadge.textContent = `نتيجة جيدة (${pctOfAnsweredNow}%)`;
        gradeBadge.style.background = '#4f46e5';
      } else {
        gradeBadge.textContent = `يحتاج مراجعة إضافية (${pctOfAnsweredNow}%)`;
        gradeBadge.style.background = '#dc2626';
      }
    } else if (pct >= 90) {
      gradeBadge.textContent = `ممتاز (${pct}%)`;
      gradeBadge.style.background = '#059669';
    } else if (pct >= 75) {
      gradeBadge.textContent = `جيد جداً (${pct}%)`;
      gradeBadge.style.background = '#4f46e5';
    } else if (pct >= 50) {
      gradeBadge.textContent = `جيد (${pct}%)`;
      gradeBadge.style.background = '#d97706';
    } else {
      gradeBadge.textContent = `يحتاج مراجعة (${pct}%)`;
      gradeBadge.style.background = '#dc2626';
    }
  }

  const scoreTitle = document.getElementById('quizScoreTitle');
  if (scoreTitle) {
    if (activeRemediation) {
      scoreTitle.textContent = activeRemediation.mode === 'verify'
        ? `نتيجة اختبار التحقق القصير — ${activeRemediation.lessonTitle}`
        : `نتيجة التدريب العلاجي — ${activeRemediation.lessonTitle}`;
    } else if (pct >= 90) scoreTitle.textContent = 'ممتاز جداً! أداء استثنائي متكامل';
    else if (pct >= 75) scoreTitle.textContent = 'أحسنت! إتقان متقدم لمفاهيم الفصل';
    else if (pct >= 50) scoreTitle.textContent = 'جيد! تم اجتياز الاختبار بنجاح';
    else scoreTitle.textContent = 'تحتاج لمراجعة مفاهيم هذا الفصل مجدداً';
  }

  const scoreText = document.getElementById('quizScoreText');
  if (scoreText) {
    if (activeRemediation) {
      const modeName = activeRemediation.mode === 'verify' ? 'اختبار التحقق القصير' : 'التدريب العلاجي';
      const accTxt = pctOfAnsweredNow !== null ? `${pctOfAnsweredNow}% من المجاب عنه` : 'لا توجد إجابات مجابة';
      scoreText.textContent = `${modeName} لدرس «${activeRemediation.lessonTitle}»: صحيحة ${score} من ${answeredNow} مجاب (${accTxt}) · إجمالي الأسئلة ${total}`;
    } else {
      scoreText.textContent = `نتيجة التدريب في ${currentQuizMeta.subjectName} — ${currentQuizMeta.title}: درجتك ${score} من ${total} (${pct}%)`;
    }
  }

  const pedagogicalFeedback = document.getElementById('quizPedagogicalFeedback');
  if (pedagogicalFeedback) {
    let note;
    if (activeRemediation) {
      const shortWarn = answeredNow > 0 && answeredNow < 3 ? ' عينة الأسئلة قصيرة ولا تكفي وحدها لإثبات الإتقان.' : '';
      note = `هذا النشاط العلاجي لا يدخل في متوسط الاختبارات الأصلية وسجل الدرجات محفوظ دون تغيير.${shortWarn}`;
    } else if (practiceOrigin) {
      note = `درجتك الأصلية ${practiceOrigin.score} من ${practiceOrigin.questions.length} محفوظة دون تغيير. ${wrongQuestions.length ? 'تابع التدريب على ما تبقّى.' : 'أتممت جميع أسئلة المراجعة بنجاح.'}`;
    } else {
      note = 'تدخل الأسئلة بلا إجابة في مجموع الاختبار.';
    }
    pedagogicalFeedback.textContent = `صحيحة ${score} · خاطئة ${wrongQuestions.length - skipped} · بلا إجابة ${skipped}. ${note} إعداد المهندس أسامة خليل هاشم.`;
  }

  const retry = document.getElementById('btnPracticeMissed');
  if (retry) {
    const hideRetry = !wrongQuestions.length || (activeRemediation && activeRemediation.mode === 'verify');
    retry.classList.toggle('hidden', hideRetry);
    retry.textContent = `تدرّب على ما فاتك (${wrongQuestions.length})`;
  }
  const filter = document.getElementById('btnFilterMistakes');
  if (filter) {
    filter.style.display = wrongQuestions.length && score ? '' : 'none';
    filter.setAttribute('aria-pressed', 'false');
    filter.textContent = 'عرض ما فاتك فقط';
  }

  // إخفاء زر التسليم وتحديث لوحة التشخيص
  const submitBtn = document.getElementById('submitQuizBtn');
  if (submitBtn) submitBtn.classList.add('hidden');
  renderLessonDiagnosticsPanel(currentQuizMeta.currId);
}

// Keep the full attempt in memory across progressively smaller practice rounds.
function captureQuizOrigin() {
  return {
    questions: currentQuizQuestions,
    meta: currentQuizMeta,
    timerSeconds: currentQuizTimerDurationSeconds,
    settings: { timed: quizTimerActive, instant: instantFeedbackMode },
    score: currentQuizQuestions.filter(q => selectedQuizAnswers[q.id] === q.correct).length
  };
}

function practiceMissedQuestions() {
  if (!quizSubmitted) return;
  const pending = currentQuizQuestions.filter(q => selectedQuizAnswers[q.id] !== q.correct);
  if (!pending.length) return;
  const origin = practiceOrigin || captureQuizOrigin();
  const meta = origin.meta;
  const remOpts = activeRemediation ? { remediation: { ...activeRemediation, mode: 'practice' } } : {};
  setupQuizData(pending, `تدريب إضافي دون تغيير الدرجة — ${meta.title}`,
    meta.subjectName, meta.currId, meta.chapterId, { ...meta, dailyPlanTask: null, mode: 'instant', practiceOrigin: origin, ...remOpts });
  document.getElementById('interactiveQuizViewContainer')?.scrollIntoView({ block: 'start' });
}

function resetCurrentQuiz() {
  const origin = practiceOrigin || captureQuizOrigin();
  const meta = origin.meta;
  const remOpts = activeRemediation ? { remediation: activeRemediation } : {};
  setupQuizData(origin.questions, meta.title, meta.subjectName, meta.currId, meta.chapterId,
    { ...meta, dailyPlanTask: null, timerSeconds: origin.timerSeconds, restoreSettings: origin.settings, ...remOpts });
  document.getElementById('interactiveQuizViewContainer')?.scrollIntoView({ block: 'start' });
}

function filterIncorrectQuestionsOnly() {
  const filter = document.getElementById('btnFilterMistakes');
  if (!filter || !quizSubmitted) return;
  const onlyMissed = filter.getAttribute('aria-pressed') !== 'true';
  filter.setAttribute('aria-pressed', String(onlyMissed));
  filter.textContent = onlyMissed ? 'عرض جميع الأسئلة' : 'عرض ما فاتك فقط';
  currentQuizQuestions.forEach(q => {
    const hide = onlyMissed && selectedQuizAnswers[q.id] === q.correct;
    for (const id of [`quiz-q-${q.id}`, `jump-btn-${q.id}`]) {
      document.getElementById(id)?.classList.toggle('hidden', hide);
    }
  });
}

function printInteractiveQuiz() {
  if (window.ReportManager && typeof window.ReportManager.printInteractiveQuiz === 'function') {
    window.ReportManager.printInteractiveQuiz();
    return;
  }
  document.body.classList.add('printing-interactive-quiz');
  const cleanup = () => document.body.classList.remove('printing-interactive-quiz');
  window.addEventListener('afterprint', cleanup, { once: true });
  window.print();
  setTimeout(cleanup, 1000);
}

// قراءة السؤال صوتياً عبر محرك TTS (مخصص لأسئلة اللغة الإنجليزية فقط)
function speakQuizQuestion(qId) {
  const q = currentQuizQuestions.find(item => item.id === qId);
  if (!q) return;
  const isEnCurr = (typeof isEnglishCurriculum === 'function')
    ? isEnglishCurriculum(currentQuizMeta.currId)
    : (Number(currentQuizMeta.currId) === 3);
  const isEnglish = isEnCurr && !(/[\u0600-\u06FF]/.test(q.question));
  if (!isEnglish) return;

  const cleanPart = (s) => String(s || '')
    .replace(/_{2,}/g, ' blank ')
    .replace(/\([^)]*[\u0600-\u06FF][^)]*\)/g, '')
    .replace(/[\u0600-\u06FF]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const optionsSpeech = (q.options || [])
    .map((opt, i) => `Option ${String.fromCharCode(65 + i)}: ${cleanPart(opt)}`)
    .join('. ');
  const textToSpeak = `${cleanPart(q.question)}. ${optionsSpeech}`;

  if (typeof speakSnippet === 'function') {
    speakSnippet(textToSpeak, 'en');
  } else if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(textToSpeak);
    u.lang = 'en-US';
    window.speechSynthesis.speak(u);
  }
}

// تفعيل / إيقاف المؤقت التنازلي الذكي (15 دقيقة)
function toggleQuizTimer() {
  quizTimerActive = !quizTimerActive;
  const display = document.getElementById('quizTimerDisplay');
  const btn = document.getElementById('btnToggleQuizTimer');
  const minsLabel = Math.max(1, Math.round(currentQuizTimerDurationSeconds / 60));
  if (quizTimerActive) {
    if (display) display.classList.remove('hidden');
    if (btn) btn.innerHTML = '⏸️ إيقاف المؤقت';
    startQuizTimer();
  } else {
    if (btn) btn.innerHTML = `⏱️ تشغيل المؤقت (${minsLabel} دقيقة)`;
    stopQuizTimer();
  }
}

function startQuizTimer() {
  stopQuizTimer();
  const display = document.getElementById('quizTimerDisplay');
  quizTimerInterval = setInterval(() => {
    if (quizTimerSecondsRemaining > 0) {
      quizTimerSecondsRemaining--;
      const mins = Math.floor(quizTimerSecondsRemaining / 60);
      const secs = quizTimerSecondsRemaining % 60;
      if (display) {
        display.textContent = `⏳ ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        if (quizTimerSecondsRemaining <= 60) {
          display.style.background = '#fef2f2';
          display.style.color = '#dc2626';
          display.style.borderColor = '#fca5a5';
        }
      }
    } else {
      stopQuizTimer();
      alert('⏰ انتهى وقت الاختبار المحدد! سيتم تسليم إجاباتك الآن تلقائياً.');
      submitQuiz();
    }
  }, 1000);
}

function stopQuizTimer() {
  if (quizTimerInterval) {
    clearInterval(quizTimerInterval);
    quizTimerInterval = null;
  }
}

function resetQuizTimer() {
  stopQuizTimer();
  quizTimerSecondsRemaining = currentQuizTimerDurationSeconds || 900;
  const mins = Math.floor(quizTimerSecondsRemaining / 60);
  const secs = quizTimerSecondsRemaining % 60;
  const display = document.getElementById('quizTimerDisplay');
  if (display) {
    display.textContent = `⏳ ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    display.style.background = '';
    display.style.color = '';
    display.style.borderColor = '';
  }
  if (quizTimerActive) {
    startQuizTimer();
  }
}

// تفعيل / إلغاء نمط التصحيح الفوري
function toggleInstantFeedbackMode() {
  instantFeedbackMode = !instantFeedbackMode;
  const txt = document.getElementById('instantFeedbackStatusText');
  if (txt) {
    txt.textContent = instantFeedbackMode ? 'مفعّل' : 'معطّل';
    txt.style.color = instantFeedbackMode ? '#059669' : '#dc2626';
  }
}

// توليد اختبار فوري على الدرس المختار (يربط بالوحدة/الفصل)
async function generateQuizForCurrentLesson() {
  const currId = Number(appData.currentCurriculumId || 3);
  const lessonId = appData.currentLessonId;

  if (lessonId && BUILTIN_CURRICULUM_IDS.has(currId) && !CurriculumLoader.isCurriculumLoaded(currId)) {
    await CurriculumLoader.ensureCurriculumLoaded(currId, { includeDiagrams: [3, 4, 5, 6, 7, 8, 9, 10, 11].includes(currId) });
  }
  await CurriculumLoader.ensureQuizzesLoaded();

  let targetChapterId = null;

  // البحث عن الفصل التابع له الدرس المختار في هيكلية المنهج
  if (lessonId && typeof getCurriculumChapters === 'function') {
    const chapters = getCurriculumChapters(currId) || [];
    for (const ch of chapters) {
      if ((ch.lessons || []).some(l => String(l.id) === String(lessonId))) {
        targetChapterId = ch.id;
        break;
      }
    }
  }

  if (targetChapterId && typeof openCustomQuizBuilder === 'function') {
    await openCustomQuizBuilder(currId, targetChapterId, {
      lessonIds: lessonId ? [lessonId] : null
    });
    return;
  }

  alert('تعذّر تحديد الدرس. افتح الدرس من الفهرس وأعد المحاولة.');
}

// =========================================================================
// المرحلة الخامسة: التشخيص والتعلّم العلاجي عبر الجلسات
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

function safeDiagEsc(val) {
  if (typeof escapeHtml === 'function') return escapeHtml(val);
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCurrentGradeId() {
  if (typeof GradeRegistry !== 'undefined' && typeof GradeRegistry.getActiveId === 'function') {
    return GradeRegistry.getActiveId();
  }
  if (typeof appData !== 'undefined' && appData && appData.gradeId) {
    return String(appData.gradeId).trim() || 'g8';
  }
  return 'g8';
}

function makeLessonDiagKey(gradeId, currId, lessonId) {
  return `${String(gradeId || 'g8').trim() || 'g8'}::${Number(currId) || 3}::${String(lessonId).trim()}`;
}

function buildLessonLookupForSubject(currId) {
  const lookup = new Map();
  const chapters = getCurriculumChapters(currId);
  chapters.forEach((ch) => {
    (ch && Array.isArray(ch.lessons) ? ch.lessons : []).forEach((les) => {
      if (les && les.id !== undefined && les.id !== null) {
        lookup.set(String(les.id), { lesson: les, chapterId: ch.id, chapterTitle: ch.title || '' });
      }
    });
  });
  return lookup;
}

function enrichQuestionsLessonMeta(currId, chapterId, questions) {
  if (!Array.isArray(questions) || !questions.length) return [];
  const lookup = buildLessonLookupForSubject(currId);
  return questions.map((q) => {
    if (!q) return q;
    if (q.chapterOnly || q.lessonId === undefined || q.lessonId === null || String(q.lessonId).trim() === '') {
      return { ...q, lessonId: null };
    }
    const info = lookup.get(String(q.lessonId).trim());
    return {
      ...q,
      chapterId: q.chapterId != null ? Number(q.chapterId) : (info ? Number(info.chapterId) : (chapterId ? Number(chapterId) : null)),
      lessonTitle: q.lessonTitle || (info && info.lesson && info.lesson.title) || q.topic || ''
    };
  });
}

function stableRemediationQuestionId(currId, lessonId, source, questionText) {
  const norm = (typeof normalizeArabicSearchText === 'function')
    ? normalizeArabicSearchText(questionText)
    : String(questionText || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const key = norm
    .replace(/^(?:س\s*\d+|q\s*\d+|\d+|[\u0660-\u0669]+)\s*[).:\-–—]\s*/i, '')
    .replace(/[^\w\u0600-\u06ff]+/g, ' ')
    .trim();
  const input = `${Number(currId) || 0}|${String(lessonId ?? '')}|${String(source || 'q')}|${key}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return 400000000 + ((hash >>> 0) % 500000000);
}

function cleanRemediationDedupKey(txt) {
  return String(txt || '').toLowerCase()
    .replace(/[\u064b-\u065f\u0670ـ]/g, '')
    .replace(/[إأآ]/g, 'ا')
    .replace(/[^\w\u0600-\u06ff]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function markRemediationQuestionsSeen(key, questions) {
  if (!key || !Array.isArray(questions)) return;
  if (!remediationSessionSeen[key]) remediationSessionSeen[key] = new Set();
  questions.forEach((q) => {
    const dk = cleanRemediationDedupKey(q && q.question);
    if (dk) remediationSessionSeen[key].add(dk);
    const qId = Number(q && q.id);
    if (Number.isFinite(qId) && qId > 0) remediationSessionSeen[key].add(`id:${qId}`);
  });
}

function formatDiagShortDateAr(isoStr) {
  if (!isoStr) return 'غير محدد';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return String(isoStr);
  try {
    return d.toLocaleDateString('ar-IQ', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return isoStr.slice(0, 10);
  }
}

function computeSubjectDiagnostics(currId, gradeId = getCurrentGradeId(), nowMs = Date.now()) {
  const cId = Number(currId) || 3;
  const gId = String(gradeId || 'g8').trim() || 'g8';
  const evalNowMs = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  const progress = window.ReportManager.getProgressData();
  const lookup = buildLessonLookupForSubject(cId);
  const lessonsMap = new Map();
  let legacyAttempts = 0;
  let unlinkedQuestionsCount = 0;

  progress.quizHistory.forEach((rec) => {
    if (!rec) return;
    if (Number(rec.currId) !== cId) return;
    const recGrade = String(rec.gradeId || 'g8').trim() || 'g8';
    if (recGrade !== gId) return;

    if (!Array.isArray(rec.lessonBreakdown)) {
      legacyAttempts++;
      return;
    }
    unlinkedQuestionsCount += Math.max(0, Number(rec.unlinkedCount) || 0);

    rec.lessonBreakdown.forEach((lb) => {
      if (!lb || lb.unlinked || lb.chapterOnly) return;
      if (lb.lessonId === undefined || lb.lessonId === null) return;
      const lId = String(lb.lessonId).trim();
      if (!lId) return;
      const lbCurr = Number(lb.currId || cId);
      const lbGrade = String(lb.gradeId || recGrade);
      if (lbCurr !== cId || lbGrade !== gId) return;

      const key = makeLessonDiagKey(gId, cId, lId);
      const info = lookup.get(lId);
      if (!lessonsMap.has(key)) {
        lessonsMap.set(key, {
          key,
          gradeId: gId,
          currId: cId,
          chapterId: lb.chapterId ? Number(lb.chapterId) : (info ? Number(info.chapterId) : null),
          lessonId: lId,
          rawLessonId: info ? info.lesson.id : (/^\d+$/.test(lId) ? Number(lId) : lId),
          lessonTitle: lb.lessonTitle || (info && info.lesson && info.lesson.title) || `درس #${lId}`,
          attempts: 0,
          failedAttempts: 0,
          total: 0,
          answered: 0,
          correct: 0,
          wrong: 0,
          skipped: 0,
          lastAttemptDate: rec.date || null,
          seenQIds: new Set()
        });
      }
      const agg = lessonsMap.get(key);
      const c = Math.max(0, Number(lb.correct) || 0);
      const w = Math.max(0, Number(lb.wrong) || 0);
      const s = Math.max(0, Number(lb.skipped) || 0);
      const a = c + w;
      const t = Math.max(a + s, Number(lb.total) || 0);
      agg.attempts++;
      agg.total += t;
      agg.answered += a;
      agg.correct += c;
      agg.wrong += w;
      agg.skipped += s;
      if (a > 0 && (w > 0 && Math.round((c / a) * 100) < 75)) agg.failedAttempts++;
      if (!agg.chapterId && lb.chapterId) agg.chapterId = Number(lb.chapterId);
      if ((!agg.lessonTitle || agg.lessonTitle.startsWith('درس #')) && lb.lessonTitle) agg.lessonTitle = lb.lessonTitle;
      if (rec.date && (!agg.lastAttemptDate || Date.parse(rec.date) > Date.parse(agg.lastAttemptDate))) {
        agg.lastAttemptDate = rec.date;
      }
      if (Array.isArray(lb.qIds)) {
        lb.qIds.forEach((qid) => {
          const n = Number(qid);
          if (Number.isFinite(n) && n > 0) agg.seenQIds.add(n);
        });
      }
    });
  });

  let dueCount = 0;
  const items = Array.from(lessonsMap.values()).map((agg) => {
    const rem = (progress.remediation && progress.remediation[agg.key]) || null;
    if (rem && Array.isArray(rem.seenQIds)) {
      rem.seenQIds.forEach((qid) => {
        const n = Number(qid);
        if (Number.isFinite(n) && n > 0) agg.seenQIds.add(n);
      });
    }
    const accuracyPct = agg.answered > 0 ? Math.round((agg.correct / agg.answered) * 100) : null;
    const latestCheck = rem && Array.isArray(rem.checks) && rem.checks.length > 0 ? rem.checks[0] : null;
    const nextReviewAt = (rem && rem.nextReviewAt) || null;
    const nextMs = nextReviewAt ? Date.parse(nextReviewAt) : NaN;
    const isDue = Number.isFinite(nextMs) && evalNowMs >= nextMs;
    if (isDue) dueCount++;

    let status = 'needs_review';
    let statusLabel = 'يحتاج تثبيتاً ومراجعة';
    let tier = 'mid';
    let priorityRank = 2;

    if (agg.answered === 0) {
      status = 'unanswered';
      statusLabel = 'لم يُجب عن أسئلته';
      tier = 'mid';
      priorityRank = 3;
    } else if ((agg.attempts >= 2 && agg.wrong >= 2 && accuracyPct < 75) || (agg.answered >= 3 && agg.wrong >= 2 && accuracyPct < 70)) {
      status = 'repeated_struggle';
      statusLabel = agg.attempts >= 2 ? 'تعثر متكرر' : 'تعثر متكرر في عدة أسئلة';
      tier = 'low';
      priorityRank = 1;
    } else if (agg.answered < 3 || agg.seenQIds.size < 3) {
      status = 'low_evidence';
      statusLabel = agg.wrong > 0 ? 'قلة أدلة (تحتاج أسئلة إضافية)' : 'قلة أدلة (عينة قصيرة)';
      tier = 'mid';
      priorityRank = agg.wrong > 0 ? 4 : 5;
    } else if (accuracyPct < 85) {
      status = 'needs_review';
      statusLabel = 'يحتاج تثبيتاً ومراجعة';
      tier = 'mid';
      priorityRank = 2;
    } else {
      status = 'strong';
      statusLabel = 'أداء قوي';
      tier = 'high';
      priorityRank = 6;
    }

    const effectiveRank = isDue
      ? (status === 'repeated_struggle' ? 0 : (status === 'strong' ? 2.5 : priorityRank - 0.5))
      : priorityRank;

    return {
      ...agg,
      accuracyPct,
      remediation: rem,
      latestCheck,
      nextReviewAt,
      isDue,
      status,
      statusLabel,
      tier,
      priorityRank,
      effectiveRank
    };
  });

  items.sort((a, b) => {
    if (a.effectiveRank !== b.effectiveRank) return a.effectiveRank - b.effectiveRank;
    if (a.isDue !== b.isDue) return a.isDue ? -1 : 1;
    const accA = a.accuracyPct === null ? 101 : a.accuracyPct;
    const accB = b.accuracyPct === null ? 101 : b.accuracyPct;
    if (accA !== accB) return accA - accB;
    if (a.wrong !== b.wrong) return b.wrong - a.wrong;
    if (a.skipped !== b.skipped) return b.skipped - a.skipped;
    return (Date.parse(b.lastAttemptDate || 0) || 0) - (Date.parse(a.lastAttemptDate || 0) || 0);
  });

  return { gradeId: gId, currId: cId, items, legacyAttempts, unlinkedQuestionsCount, dueCount };
}

function extractLessonVerifiedPage(lesson, poolQuestions) {
  if (lesson && Array.isArray(lesson.chunks)) {
    const sb = [];
    const ab = [];
    lesson.chunks.forEach((ck) => {
      if (!ck) return;
      if (ck.is_activity_book || ck.activity_book) {
        const p = Number(ck.activity_book_page || ck.page || 0);
        if (p > 0) ab.push(p);
      } else if (ck.page) {
        const p = Number(ck.page);
        if (p > 0) sb.push(p);
      }
    });
    if (Array.isArray(lesson.activity_book_pages)) {
      lesson.activity_book_pages.forEach((p) => {
        const n = Number(p);
        if (n > 0) ab.push(n);
      });
    }
    const uSb = [...new Set(sb)].sort((a, b) => a - b);
    const uAb = [...new Set(ab)].sort((a, b) => a - b);
    if (uSb.length > 0) {
      return {
        page: uSb[0],
        bookType: 'student',
        rangeLabel: uSb.length > 1 ? `ص ${uSb[0]}–${uSb[uSb.length - 1]}` : `ص ${uSb[0]}`
      };
    }
    if (uAb.length > 0) {
      return {
        page: uAb[0],
        bookType: 'activity',
        rangeLabel: uAb.length > 1 ? `كراس النشاط ص ${uAb[0]}–${uAb[uAb.length - 1]}` : `كراس النشاط ص ${uAb[0]}`
      };
    }
    return null;
  }
  const qWithPage = (poolQuestions || []).find((q) => q && Number(q.page) > 0);
  if (qWithPage) {
    const p = Number(qWithPage.page);
    return {
      page: p,
      bookType: qWithPage.activityBook ? 'activity' : 'student',
      rangeLabel: qWithPage.activityBook ? `كراس النشاط ص ${p}` : `ص ${p}`
    };
  }
  return null;
}

function extractLessonSimpleExplanation(lesson, poolQuestions) {
  const parts = [];
  if (lesson && lesson.summary && String(lesson.summary).trim()) {
    parts.push(cleanQuizText(lesson.summary));
  }
  if (lesson && Array.isArray(lesson.chunks)) {
    for (const ck of lesson.chunks) {
      if (!ck || ck.is_activity_book) continue;
      const body = cleanQuizText(ck.content_text || ck.text || ck.display_text_before_exercises || '');
      if (body && body.length >= 20) {
        const snippet = body.length > 220 ? body.slice(0, 217).trim() + '...' : body;
        const head = ck.heading ? `${cleanQuizText(ck.heading)}: ` : '';
        parts.push(head + snippet);
      }
      if (parts.length >= 2) break;
    }
  }
  if (!parts.length && Array.isArray(poolQuestions)) {
    const seen = new Set();
    for (const q of poolQuestions) {
      const exp = cleanQuizText(q && q.explanation);
      if (exp && exp.length >= 15 && !seen.has(exp)) {
        seen.add(exp);
        parts.push(exp);
      }
      if (parts.length >= 2) break;
    }
  }
  return parts;
}

// أسئلة الدرس من بنوكه المكتوبة وحدها، تستعملها خطة العلاج وخطوة «أتقن»
function collectLessonBankQuestions(currId, lesson, chapterId, options = {}) {
  const cId = Number(currId);
  const rawLessonId = options.rawLessonId ?? (lesson && lesson.id);
  const lId = String(options.lessonKey ?? rawLessonId);
  const resolvedChapterId = chapterId;
  const item = { rawLessonId, lessonTitle: options.lessonTitle };
  const rawList = [];

  const chaptersMap = window.CHAPTER_QUIZZES ? window.CHAPTER_QUIZZES[cId] : null;
  if (chaptersMap) {
    Object.entries(chaptersMap).forEach(([chKey, chQuiz]) => {
      if (!chQuiz || !Array.isArray(chQuiz.questions)) return;
      chQuiz.questions.forEach((q) => {
        if (!q || q.chapterOnly || q.lessonId === undefined || q.lessonId === null) return;
        if (String(q.lessonId).trim() !== lId) return;
        rawList.push({
          ...q,
          chapterId: Number(chKey) || resolvedChapterId,
          lessonId: lesson ? lesson.id : item.rawLessonId,
          lessonTitle: (lesson && lesson.title) || item.lessonTitle,
          source: q.source || 'bank'
        });
      });
    });
  }

  if (lesson && Array.isArray(lesson.quiz)) {
    lesson.quiz.forEach((lq) => {
      if (!lq) return;
      rawList.push({
        ...lq,
        chapterId: resolvedChapterId,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        source: 'lesson_quiz'
      });
    });
  }

  if (options.between) rawList.push(...options.between());

  if (window.LESSON_QUESTION_BANK && window.LESSON_QUESTION_BANK[item.rawLessonId]) {
    const bankEntry = window.LESSON_QUESTION_BANK[item.rawLessonId];
    if (bankEntry && Number(bankEntry.currId) === cId && Array.isArray(bankEntry.questions)) {
      bankEntry.questions.forEach((bq) => {
        if (!bq || !bq.question || !Array.isArray(bq.options) || bq.options.length < 2) return;
        const isAb = Boolean(bq.activityBook);
        const pageNum = Number(bq.page);
        if (!Number.isFinite(pageNum)) return;
        const correctIdx = bq.correct ?? bq.answer;
        rawList.push({
          id: Number(bq.id) || stableRemediationQuestionId(cId, lesson ? lesson.id : item.rawLessonId, bq.source || 'practice', bq.question),
          question: bq.question,
          options: [...bq.options],
          correct: correctIdx,
          answer: correctIdx,
          explanation: bq.explanation || '',
          difficulty: bq.difficulty || 'medium',
          page: pageNum,
          activityBook: isAb,
          reference: isAb ? `كراس النشاط ص ${pageNum}` : `ص ${pageNum}`,
          chapterId: resolvedChapterId,
          lessonId: lesson ? lesson.id : item.rawLessonId,
          lessonTitle: (lesson && lesson.title) || item.lessonTitle,
          diagram_id: bq.diagram_id || null,
          source: bq.source || 'practice'
        });
      });
    }
  }

  if (window.LESSON_PRACTICE && window.LESSON_PRACTICE[item.rawLessonId]) {
    const p = window.LESSON_PRACTICE[item.rawLessonId];
    if (Array.isArray(p) && Number(p[0]) === cId) {
      rawList.push({
        id: stableRemediationQuestionId(cId, lesson ? lesson.id : item.rawLessonId, 'practice', p[2]),
        page: p[1],
        question: p[2],
        options: [p[3], p[4], p[5]],
        correct: 0,
        explanation: p[6] || '',
        activityBook: Boolean(p[7]),
        chapterId: resolvedChapterId,
        lessonId: lesson ? lesson.id : item.rawLessonId,
        lessonTitle: (lesson && lesson.title) || item.lessonTitle,
        source: 'practice'
      });
    }
  }

  return rawList;
}

function collectLessonExerciseQuestions(lesson, resolvedChapterId) {
  const rawList = [];
  if (lesson && Array.isArray(lesson.chunks) && !window.CustomQuizBuilder) {
    lesson.chunks.forEach((ck) => {
      if (!ck || !Array.isArray(ck.exercises)) return;
      const ckPage = Number(ck.is_activity_book ? (ck.activity_book_page || ck.page) : ck.page) || null;
      ck.exercises.forEach((ex) => {
        (ex && Array.isArray(ex.questions) ? ex.questions : []).forEach((qItem) => {
          if (!qItem || !qItem.q || !qItem.a || !Array.isArray(qItem.options) || qItem.options.length < 2) return;
          const ansNorm = cleanQuizText(String(qItem.a).replace(/^\s*(?:الحل النموذجي|الجواب|الإجابة|Answer)\s*[:：\-–]?\s*/i, ''));
          const opts = qItem.options.map(cleanQuizText);
          const idx = opts.indexOf(ansNorm);
          if (idx < 0) return;
          rawList.push({
            question: cleanQuizText(qItem.q),
            options: opts,
            correct: idx,
            answer: idx,
            explanation: cleanQuizText(qItem.a),
            page: ckPage,
            activityBook: Boolean(ck.is_activity_book),
            chapterId: resolvedChapterId,
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            source: 'exercise'
          });
        });
      });
    });
  }
  return rawList;
}

async function collectLessonRemediationBundle(item) {
  const cId = Number(item.currId) || 3;
  const lId = String(item.lessonId);
  if (window.CurriculumLoader) {
    try {
      if (typeof window.CurriculumLoader.ensureQuizzesLoaded === 'function' && !window.CurriculumLoader.isQuizzesLoaded()) {
        await window.CurriculumLoader.ensureQuizzesLoaded({ silent: true });
      }
      if (typeof window.CurriculumLoader.ensureCurriculumLoaded === 'function' && !window.CurriculumLoader.isCurriculumLoaded(cId)) {
        await window.CurriculumLoader.ensureCurriculumLoaded(cId, { includeDiagrams: false, silent: true });
      }
      if (!window.CustomQuizBuilder && typeof window.CurriculumLoader.ensureModuleLoaded === 'function') {
        await window.CurriculumLoader.ensureModuleLoaded('quiz_builder', { silent: true });
      }
      if (cId === 8 && typeof window.CurriculumLoader.ensureDiagramsLoaded === 'function') {
        await window.CurriculumLoader.ensureDiagramsLoaded('math', { silent: true });
      }
    } catch {}
  }

  const lookup = buildLessonLookupForSubject(cId);
  const info = lookup.get(lId) || null;
  const lesson = info ? info.lesson : null;
  const resolvedChapterId = item.chapterId || (info ? Number(info.chapterId) : null);
  const rawList = [];

  if (window.CustomQuizBuilder && typeof window.CustomQuizBuilder.extractChapterPools === 'function' && resolvedChapterId) {
    try {
      const extracted = window.CustomQuizBuilder.extractChapterPools(cId, resolvedChapterId);
      if (extracted && extracted.poolsByLesson) {
        let matchedPool = extracted.poolsByLesson.get(item.rawLessonId) || extracted.poolsByLesson.get(lId);
        if (!matchedPool) {
          for (const [k, v] of extracted.poolsByLesson.entries()) {
            if (String(k) === lId) { matchedPool = v; break; }
          }
        }
        if (matchedPool) {
          rawList.push(...(matchedPool.level1 || []), ...(matchedPool.level2 || []), ...(matchedPool.level3 || []));
        }
      }
    } catch {}
  }

  rawList.push(...collectLessonBankQuestions(cId, lesson, resolvedChapterId, {
    rawLessonId: item.rawLessonId,
    lessonKey: lId,
    lessonTitle: item.lessonTitle,
    between: () => collectLessonExerciseQuestions(lesson, resolvedChapterId)
  }));

  const deduped = [];
  const seenKeys = new Set();
  const assignedIds = new Set();
  rawList.forEach((raw) => {
    const valid = validateQuizQuestion(raw);
    if (!valid) return;
    const dk = cleanRemediationDedupKey(valid.question);
    if (!dk || seenKeys.has(dk)) return;
    seenKeys.add(dk);
    let numId = Number(valid.id);
    if (!Number.isSafeInteger(numId) || numId <= 0 || assignedIds.has(numId)) {
      numId = stableRemediationQuestionId(cId, lesson ? lesson.id : item.rawLessonId, valid.source, valid.question);
      while (assignedIds.has(numId)) numId++;
    }
    assignedIds.add(numId);
    deduped.push({
      ...valid,
      id: numId,
      chapterId: valid.chapterId || resolvedChapterId,
      lessonId: lesson ? lesson.id : item.rawLessonId,
      lessonTitle: (lesson && lesson.title) || item.lessonTitle
    });
  });

  const sessionSet = remediationSessionSeen[item.key] || new Set();
  const seenIds = item.seenQIds || new Set();
  const isSeen = (q) => seenIds.has(Number(q.id)) || sessionSet.has(`id:${q.id}`) || sessionSet.has(cleanRemediationDedupKey(q.question));
  const unseen = deduped.filter((q) => !isSeen(q));
  const seen = deduped.filter(isSeen);

  return {
    lesson,
    chapterId: resolvedChapterId,
    pageInfo: extractLessonVerifiedPage(lesson, deduped),
    explanationParts: extractLessonSimpleExplanation(lesson, deduped),
    pool: deduped,
    unseen,
    seen
  };
}

function selectRemediationQuestions(bundle, mode, itemKey) {
  const desired = mode === 'verify' ? 3 : 4;
  const pool = bundle.pool || [];
  if (!pool.length) {
    return {
      questions: [],
      freshCount: 0,
      repeatedCount: 0,
      totalPool: 0,
      isShortSample: true,
      honestyNote: 'لا تتوفر أسئلة مرتبطة بهذا الدرس في البنك المحلي حالياً.'
    };
  }
  const sessionSet = remediationSessionSeen[itemKey] || new Set();
  const usedInSession = (q) => sessionSet.has(`id:${q.id}`) || sessionSet.has(cleanRemediationDedupKey(q.question));

  const trulyFresh = pool.filter((q) => !usedInSession(q) && bundle.unseen.includes(q));
  const priorOnly = pool.filter((q) => !usedInSession(q) && !trulyFresh.includes(q));
  const sessionUsed = pool.filter((q) => usedInSession(q));
  const repeatPool = [...priorOnly, ...sessionUsed];

  const pickedFresh = trulyFresh.slice(0, desired);
  const needMore = Math.max(0, Math.min(desired, pool.length) - pickedFresh.length);
  const pickedRepeat = needMore > 0 ? repeatPool.slice(0, needMore) : [];
  const chosen = [...pickedFresh, ...pickedRepeat].map((q) => ({
    ...q,
    id: Number.isFinite(Number(q.id)) && Number(q.id) > 0
      ? Number(q.id)
      : stableRemediationQuestionId(0, q.lessonId, q.source, q.question)
  }));

  const notes = [];
  if (pickedRepeat.length > 0 && pickedFresh.length > 0) {
    notes.push(`توفّر ${pickedFresh.length} سؤال جديد فقط لهذا الدرس، وأُضيف ${pickedRepeat.length} من أسئلة سابقة بخيارات معاد خلطها.`);
  } else if (pickedRepeat.length > 0 && pickedFresh.length === 0) {
    notes.push(`لا توجد أسئلة جديدة غير مكررة لهذا الدرس حالياً؛ ستُعرض ${chosen.length} أسئلة من بنك الدرس بخيارات معاد خلطها.`);
  } else {
    notes.push(`أسئلة جديدة من نطاق الدرس نفسه (${pickedFresh.length} أسئلة).`);
  }
  if (chosen.length < 3) {
    notes.push(`عدد الأسئلة المتاح محدود (${chosen.length} فقط)، ولا يُوصف الأداء بالإتقان الكامل من عينة قصيرة.`);
  }

  return {
    questions: chosen,
    freshCount: pickedFresh.length,
    repeatedCount: pickedRepeat.length,
    totalPool: pool.length,
    isShortSample: chosen.length < 3,
    honestyNote: notes.join(' ')
  };
}

function renderRemediationOutcomeHTML(rem, stats) {
  const answered = stats.total - stats.skipped;
  const pctNow = answered > 0 ? Math.round((stats.score / answered) * 100) : null;
  const isVerify = rem.mode === 'verify';
  const base = rem.baseline || null;
  let comparisonLine = '';
  if (isVerify) {
    const prevLabel = base && base.source === 'check' ? 'التحقق السابق' : 'نتيجة الدرس السابقة';
    if (base && base.pct !== null && pctNow !== null) {
      const delta = pctNow - base.pct;
      const sign = `${delta > 0 ? '+' : ''}${delta} نقطة مئوية`;
      comparisonLine = `التحقق الآن: <strong>${pctNow}%</strong> (${stats.score} من ${answered} إجابة${stats.skipped ? ` · متروك ${stats.skipped}` : ''}) مقارنة بـ ${prevLabel}: <strong>${base.pct}%</strong> (${base.answered} إجابة${base.skipped ? ` · متروك ${base.skipped}` : ''}) — التغيّر: <strong>${sign}</strong>.`;
    } else if (base && base.answered === 0 && pctNow !== null) {
      comparisonLine = `التحقق الآن: <strong>${pctNow}%</strong> (${stats.score} من ${answered} إجابة). كان الدرس سابقاً بلا إجابات (${base.skipped} متروك).`;
    } else {
      comparisonLine = `التحقق الآن: ${pctNow !== null ? `<strong>${pctNow}%</strong> (${stats.score} من ${answered} إجابة)` : `لم تُجب عن الأسئلة (${stats.skipped} بلا إجابة)`}.`;
    }
  }
  const nextAt = stats.savedRecord && stats.savedRecord.nextReviewAt ? formatDiagShortDateAr(stats.savedRecord.nextReviewAt) : null;
  const intervalDays = stats.savedRecord && stats.savedRecord.reviewIntervalDays ? stats.savedRecord.reviewIntervalDays : null;
  const shortSampleNote = answered > 0 && answered < 3
    ? `<div style="margin-top:0.35rem;color:#92400e;font-weight:700;">⚠️ عينة التحقق قصيرة (${answered} سؤال) ولا تكفي وحدها لوصف الدرس بأنه متقن.</div>`
    : '';
  const repeatNote = rem.honestyNote
    ? `<div style="margin-top:0.3rem;font-size:0.78rem;color:var(--slate-600);">ℹ️ ${safeDiagEsc(rem.honestyNote)}</div>`
    : '';

  return `
    <div class="quiz-topic-breakdown-head">
      <span>${isVerify ? '✅ مقارنة نتيجة التحقق على نفس الدرس' : '🛠️ ملخص التدريب العلاجي للدرس'}</span>
      <small>${safeDiagEsc(rem.lessonTitle)}</small>
    </div>
    <div style="padding:0.75rem;text-align:right;font-size:0.84rem;line-height:1.65;">
      ${isVerify ? `<div>${comparisonLine}</div>` : `<div>أنهيت التدريب العلاجي (${stats.score} صحيحة · ${stats.wrong} خاطئة · ${stats.skipped} بلا إجابة). يمكنك الآن الانتقال إلى اختبار التحقق القصير لقياس التحسّن.</div>`}
      ${nextAt ? `<div style="margin-top:0.35rem;font-weight:700;color:var(--primary);">📅 موعد المراجعة اللاحقة: ${safeDiagEsc(nextAt)} (بعد ${intervalDays} ${intervalDays === 1 ? 'يوم' : 'أيام'})</div>` : ''}
      ${shortSampleNote}
      ${repeatNote}
      <div class="u-flex-wrap u-gap-xs" style="margin-top:0.75rem;">
        ${!isVerify ? `<button type="button" class="btn btn-primary btn-sm" data-rem-out-action="start-verify" data-lesson-key="${safeDiagEsc(rem.key)}">✅ بدء اختبار التحقق القصير</button>` : ''}
        <button type="button" class="btn btn-secondary btn-sm" data-rem-out-action="focus-diagnostics">📋 العودة لقائمة الأولويات</button>
        ${lastNormalQuizSnapshot ? `<button type="button" class="btn btn-secondary btn-sm" data-rem-out-action="return-normal">↩️ العودة للاختبار الأصلي</button>` : ''}
      </div>
    </div>
  `;
}

function bindRemediationBreakdownActions(container) {
  if (!container || container.dataset.remBound === '1') return;
  container.dataset.remBound = '1';
  container.addEventListener('click', (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest('[data-rem-out-action]') : null;
    if (!btn) return;
    const action = btn.getAttribute('data-rem-out-action');
    if (action === 'start-verify') {
      startLessonRemediationMode(btn.getAttribute('data-lesson-key'), 'verify');
    } else if (action === 'focus-diagnostics') {
      const card = document.getElementById('quizDiagnosticsCard');
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (action === 'return-normal') {
      returnFromRemediationToOriginalQuiz();
    }
  });
}

function ensureQuizDiagnosticsContainer() {
  const container = document.getElementById('interactiveQuizViewContainer');
  if (!container) return null;
  let card = document.getElementById('quizDiagnosticsCard');
  if (!card) {
    card = document.createElement('section');
    card.id = 'quizDiagnosticsCard';
    card.className = 'card quiz-controls-no-print no-print';
    card.setAttribute('dir', 'rtl');
    card.setAttribute('aria-label', 'تشخيص أولويات الدروس والتعلّم العلاجي');
    card.style.marginTop = '0.9rem';
    card.style.marginBottom = '0.9rem';
    const setupCard = container.querySelector('.quiz-setup-card');
    if (setupCard) {
      setupCard.insertAdjacentElement('afterend', card);
    } else {
      container.prepend(card);
    }
    card.addEventListener('click', onDiagnosticsCardClick);
  }
  return card;
}

function onDiagnosticsCardClick(ev) {
  const btn = ev.target && ev.target.closest ? ev.target.closest('[data-diag-action]') : null;
  if (!btn) return;
  const action = btn.getAttribute('data-diag-action');
  const key = btn.getAttribute('data-lesson-key') || '';
  if (action === 'toggle-drawer') {
    toggleRemediationDrawer(key);
  } else if (action === 'open-lesson') {
    const cId = Number(btn.getAttribute('data-curr-id')) || currentQuizMeta.currId || 3;
    const lIdRaw = btn.getAttribute('data-lesson-id') || '';
    const lId = /^\d+$/.test(lIdRaw) ? Number(lIdRaw) : lIdRaw;
    if (typeof openLessonForReview === 'function') {
      openLessonForReview(cId, lId);
    } else if (typeof appData !== 'undefined' && appData) {
      appData.currentCurriculumId = cId;
      appData.currentLessonId = lId;
      if (typeof saveData === 'function') saveData();
      if (typeof switchTab === 'function') switchTab('study');
    }
  } else if (action === 'open-page') {
    const pageNum = Number(btn.getAttribute('data-book-page'));
    const bookType = btn.getAttribute('data-book-type') || 'student';
    const cId = Number(btn.getAttribute('data-curr-id')) || currentQuizMeta.currId || 3;
    if (pageNum > 0 && typeof openBookPageModal === 'function') {
      openBookPageModal(pageNum, btn.dataset.lessonTitle || '', bookType, cId);
    }
  } else if (action === 'start-practice') {
    startLessonRemediationMode(key, 'practice');
  } else if (action === 'start-verify') {
    startLessonRemediationMode(key, 'verify');
  } else if (action === 'return-normal') {
    returnFromRemediationToOriginalQuiz();
  }
}

function parseDiagKey(key) {
  const parts = String(key || '').split('::');
  if (parts.length < 3) return null;
  return { gradeId: parts[0] || getCurrentGradeId(), currId: Number(parts[1]) || getActiveDiagnosticsCurrId(), lessonId: parts.slice(2).join('::') };
}

async function toggleRemediationDrawer(key) {
  if (!key) return;
  const parsed = parseDiagKey(key);
  const targetCurrId = parsed ? parsed.currId : getActiveDiagnosticsCurrId();
  if (expandedRemediationKey === key) {
    expandedRemediationKey = null;
    renderLessonDiagnosticsPanel(targetCurrId);
    return;
  }
  expandedRemediationKey = key;
  renderLessonDiagnosticsPanel(targetCurrId);

  const diag = computeSubjectDiagnostics(targetCurrId, parsed ? parsed.gradeId : getCurrentGradeId());
  const item = diag.items.find((x) => x.key === key);
  if (!item) return;
  const bundle = await collectLessonRemediationBundle(item);
  remediationDrawerCache[key] = bundle;
  if (expandedRemediationKey === key) {
    renderLessonDiagnosticsPanel(item.currId);
  }
}

function getActiveDiagnosticsCurrId() {
  if (lastDiagnosticsCurrId) return Number(lastDiagnosticsCurrId);
  const subSel = document.getElementById('quizSubjectSelect');
  if (subSel && subSel.value) return Number(subSel.value);
  if (currentQuizMeta && currentQuizMeta.currId) return Number(currentQuizMeta.currId);
  if (typeof appData !== 'undefined' && appData && appData.currentCurriculumId) return Number(appData.currentCurriculumId);
  return 3;
}

function returnFromRemediationToOriginalQuiz() {
  if (!lastNormalQuizSnapshot) {
    activeRemediation = null;
    renderLessonDiagnosticsPanel();
    return;
  }
  const snap = lastNormalQuizSnapshot;
  lastNormalQuizSnapshot = null;
  setupQuizData(snap.questions, snap.meta.title, snap.meta.subjectName, snap.meta.currId, snap.meta.chapterId, {
    ...snap.meta,
    timerSeconds: snap.timerSeconds,
    restoreSettings: snap.settings, resume: true, practiceOrigin: snap.practiceOrigin
  });
  quizTimerSecondsRemaining = snap.remaining;
  for (const q of currentQuizQuestions) {
    if (snap.answers[q.id] !== undefined) selectQuizAnswer(q.id, snap.answers[q.id]);
  }
  if (snap.submitted) submitQuiz(true);
  document.getElementById(snap.submitted ? 'quizResultBanner' : 'quizQuestionsContainer')?.scrollIntoView();
}

async function startLessonRemediationMode(key, mode) {
  if (!key) return;
  const parsed = parseDiagKey(key);
  const currId = parsed ? parsed.currId : getActiveDiagnosticsCurrId();
  const diag = computeSubjectDiagnostics(currId, parsed ? parsed.gradeId : getCurrentGradeId());
  const item = diag.items.find((x) => x.key === key);
  if (!item) return;

  const token = quizLoadToken;
  const bundle = await collectLessonRemediationBundle(item);
  if (token !== quizLoadToken || getActiveDiagnosticsCurrId() !== currId) return;
  remediationDrawerCache[key] = bundle;
  const selection = selectRemediationQuestions(bundle, mode, key);
  if (!selection.questions.length) {
    alert(selection.honestyNote);
    return;
  }

  if (!activeRemediation && currentQuizQuestions.length) {
    lastNormalQuizSnapshot = { ...captureQuizOrigin(), practiceOrigin,
      answers: { ...selectedQuizAnswers }, submitted: quizSubmitted, remaining: quizTimerSecondsRemaining };
  }

  const useCheckBaseline = Boolean(
    item.latestCheck &&
    item.latestCheck.date &&
    (!item.lastAttemptDate || Date.parse(item.latestCheck.date) >= Date.parse(item.lastAttemptDate))
  );
  const baseline = useCheckBaseline
    ? {
        pct: item.latestCheck.pctOfAnswered,
        answered: item.latestCheck.answered,
        total: item.latestCheck.total,
        skipped: item.latestCheck.skipped,
        source: 'check'
      }
    : {
        pct: item.accuracyPct,
        answered: item.answered,
        total: item.total,
        skipped: item.skipped,
        source: 'quiz'
      };

  const subjName = QUIZ_SUBJECT_NAMES[item.currId] || currentQuizMeta.subjectName || 'المادة الدراسية';
  const titlePrefix = mode === 'verify' ? 'اختبار تحقق قصير' : 'تدريب علاجي';
  setupQuizData(
    selection.questions,
    `${titlePrefix}: ${item.lessonTitle}`,
    subjName,
    item.currId,
    bundle.chapterId || item.chapterId,
    {
      mode: 'instant',
      remediation: {
        mode,
        key: item.key,
        gradeId: item.gradeId,
        currId: item.currId,
        chapterId: bundle.chapterId || item.chapterId,
        lessonId: item.lessonId,
        lessonTitle: item.lessonTitle,
        baseline,
        repeatedCount: selection.repeatedCount,
        isShortSample: selection.isShortSample,
        honestyNote: selection.honestyNote
      }
    }
  );
  document.getElementById('quizQuestionsContainer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderRemediationDrawerHTML(item, bundle) {
  if (!bundle) {
    return `<div style="margin-top:0.65rem;padding:0.65rem;border-top:1px dashed var(--slate-200);font-size:0.8rem;color:var(--slate-500);">جارٍ تجهيز الشرح وأسئلة الدرس المتاحة...</div>`;
  }
  const pracPreview = selectRemediationQuestions(bundle, 'practice', item.key);
  const verPreview = selectRemediationQuestions(bundle, 'verify', item.key);
  const canOpenPage = Boolean(bundle.pageInfo && typeof openBookPageModal === 'function');
  const fmtPart = (p) => isScientificFormulaCurriculum(item.currId) ? formatPhysicsMath(safeDiagEsc(p)) : safeDiagEsc(p);
  const explHtml = bundle.explanationParts.length
    ? bundle.explanationParts.map((p) => `<p style="margin:0.25rem 0;">${fmtPart(p)}</p>`).join('')
    : '<p style="margin:0.25rem 0;color:var(--slate-500);">لا يتوفر نص شرح تفصيلي لهذا الدرس في البيانات المحمّلة حالياً.</p>';

  return `
    <div class="quiz-remediation-drawer" style="margin-top:0.7rem;padding-top:0.7rem;border-top:1px dashed var(--slate-300);font-size:0.82rem;line-height:1.65;">
      <div style="font-weight:800;color:var(--primary);margin-bottom:0.25rem;">💡 شرح مبسّط من محتوى الدرس</div>
      <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:8px;padding:0.55rem 0.75rem;color:var(--slate-800);">
        ${explHtml}
      </div>

      <div class="u-flex-wrap u-gap-xs" style="margin-top:0.6rem;align-items:center;">
        <button type="button" class="btn btn-secondary btn-sm" data-diag-action="open-lesson" data-curr-id="${item.currId}" data-lesson-id="${safeDiagEsc(item.lessonId)}">
          📖 فتح الدرس
        </button>
        ${canOpenPage ? `
          <button type="button" class="btn btn-secondary btn-sm" data-diag-action="open-page" data-lesson-title="${safeDiagEsc(item.lessonTitle)}" data-curr-id="${item.currId}" data-book-page="${bundle.pageInfo.page}" data-book-type="${safeDiagEsc(bundle.pageInfo.bookType)}">
            📄 فتح صفحة الكتاب (${safeDiagEsc(bundle.pageInfo.rangeLabel)})
          </button>
        ` : (bundle.pageInfo ? `<span class="quiz-page-pill">📖 مرجع الكتاب الموثّق: ${safeDiagEsc(bundle.pageInfo.rangeLabel)}</span>` : `<span class="quiz-page-pill">📖 صفحة الكتاب غير محددة لهذا الدرس</span>`)}
      </div>

      <div style="margin-top:0.65rem;padding:0.55rem 0.75rem;border-radius:8px;background:var(--slate-50);border:1px solid var(--slate-200);">
        <div style="font-weight:800;color:var(--slate-800);margin-bottom:0.3rem;">
          🎯 التدريب العلاجي والتحقق القصير (متاح ${bundle.pool.length} سؤال · جديدة: ${bundle.unseen.length})
        </div>
        <div style="font-size:0.78rem;color:var(--slate-600);margin-bottom:0.5rem;">
          <div>• التدريب: ${safeDiagEsc(pracPreview.honestyNote)}</div>
          <div>• التحقق: ${safeDiagEsc(verPreview.honestyNote)}</div>
        </div>
        <div class="u-flex-wrap u-gap-xs">
          <button type="button" class="btn btn-secondary btn-sm" data-diag-action="start-practice" data-lesson-key="${safeDiagEsc(item.key)}" ${pracPreview.questions.length ? '' : 'disabled'}>
            🛠️ تدريب بأسئلة الدرس (${pracPreview.questions.length})
          </button>
          <button type="button" class="btn btn-primary btn-sm" data-diag-action="start-verify" data-lesson-key="${safeDiagEsc(item.key)}" ${verPreview.questions.length ? '' : 'disabled'}>
            ✅ اختبار تحقق قصير (${verPreview.questions.length})
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderLessonDiagnosticsPanel(currId = null) {
  const card = ensureQuizDiagnosticsContainer();
  if (!card) return;
  const targetCurrId = Number(currId || getActiveDiagnosticsCurrId()) || 3;
  lastDiagnosticsCurrId = targetCurrId;
  const subjName = QUIZ_SUBJECT_NAMES[targetCurrId] || (currentQuizMeta && currentQuizMeta.subjectName) || 'المادة المختارة';
  const diag = computeSubjectDiagnostics(targetCurrId, getCurrentGradeId());
  const previousPanel = card.querySelector('[aria-live="polite"]');
  const scrollPosition = previousPanel?.scrollTop || 0;
  const focused = card.contains(document.activeElement) ? document.activeElement : null;

  const activeBannerHtml = activeRemediation ? `
    <div style="margin-bottom:0.75rem;padding:0.65rem 0.85rem;border-radius:10px;background:#eef2ff;border:1px solid #c7d2fe;font-size:0.82rem;line-height:1.6;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
        <strong>${activeRemediation.mode === 'verify' ? '✅ اختبار تحقق قصير نشط' : '🛠️ تدريب علاجي نشط'}: ${safeDiagEsc(activeRemediation.lessonTitle)}</strong>
        ${lastNormalQuizSnapshot ? `<button type="button" class="btn btn-secondary btn-sm" data-diag-action="return-normal">↩️ العودة للاختبار الأصلي</button>` : ''}
      </div>
      <div style="color:var(--slate-700);margin-top:0.25rem;">${safeDiagEsc(activeRemediation.honestyNote || '')} لا يدخل هذا النشاط في متوسط الاختبارات الأصلية.</div>
    </div>
  ` : '';

  const notes = [];
  if (diag.legacyAttempts > 0) {
    notes.push(`توجد ${diag.legacyAttempts} محاولة سابقة قبل حفظ تفصيل الدروس؛ لا تُقدّر نتائج الدروس من الدرجة العامة.`);
  }
  if (diag.unlinkedQuestionsCount > 0) {
    notes.push(`هناك ${diag.unlinkedQuestionsCount} سؤال غير مرتبط بدرس محدد، ولا يُنسب إلى درس بالتخمين.`);
  }

  let bodyHtml = '';
  if (!diag.items.length) {
    bodyHtml = `
      <div style="padding:0.7rem 0.85rem;border-radius:8px;background:var(--slate-50);border:1px dashed var(--slate-300);font-size:0.82rem;color:var(--slate-600);line-height:1.65;">
        لا توجد بعد نتائج مفصّلة على مستوى الدروس لمادة <strong>${safeDiagEsc(subjName)}</strong>.
        سلّم اختباراً واحداً لتظهر هنا أولويات المراجعة والعلاج تلقائياً وتُحفظ عبر الجلسات.
        ${notes.length ? `<div style="margin-top:0.35rem;">${notes.map(safeDiagEsc).join(' ')}</div>` : ''}
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="quiz-topic-breakdown-list">
        ${diag.items.map((item) => {
          const isOpen = expandedRemediationKey === item.key;
          const accText = item.accuracyPct !== null ? `${item.accuracyPct}%` : 'لا توجد إجابات بعد';
          const barWidth = item.accuracyPct !== null ? item.accuracyPct : 0;
          const lc = item.latestCheck;
          let checkLine = '';
          if (lc) {
            const lcPct = lc.pctOfAnswered !== null ? `${lc.pctOfAnswered}%` : 'بلا إجابة';
            let deltaTxt = '';
            if (lc.baselinePct !== null && lc.pctOfAnswered !== null) {
              const d = lc.pctOfAnswered - lc.baselinePct;
              deltaTxt = ` · مقارنة بالسابق (${lc.baselinePct}% من ${lc.baselineAnswered}): ${d > 0 ? '+' + d : d} نقطة مئوية`;
            } else if (lc.baselineAnswered === 0 && lc.baselineSkipped > 0) {
              deltaTxt = ` · كان سابقاً بلا إجابات (${lc.baselineSkipped} متروك)`;
            }
            const shortTag = lc.isShortSample ? ' · عينة قصيرة لا تثبت الإتقان' : '';
            const duePart = item.isDue
              ? `<span class="quiz-topic-pct-badge tier-low">⏰ مستحق للمراجعة الآن (${safeDiagEsc(formatDiagShortDateAr(item.nextReviewAt))})</span>`
              : (item.nextReviewAt ? `<span class="quiz-page-pill">📅 المراجعة القادمة: ${safeDiagEsc(formatDiagShortDateAr(item.nextReviewAt))}</span>` : '');
            checkLine = `
              <div class="quiz-q-meta-pills" style="margin-top:0.35rem;">
                <span class="quiz-topic-pill">✅ آخر تحقق: ${lcPct} (${lc.correct}/${lc.answered} إجابة${lc.skipped ? ` · متروك ${lc.skipped}` : ''}${deltaTxt}${shortTag})</span>
                ${duePart}
              </div>
            `;
          }

          return `
            <div class="quiz-topic-row tier-${item.tier}" data-diag-lesson-key="${safeDiagEsc(item.key)}" style="flex-direction:column;align-items:stretch;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.6rem;flex-wrap:wrap;">
                <div class="quiz-topic-row-main" style="min-width:0;flex:1 1 220px;">
                  <div class="quiz-topic-row-title">
                    ${safeDiagEsc(item.lessonTitle)}
                    ${item.isDue ? ' <span class="quiz-topic-pct-badge tier-low">⏰ مستحق الآن</span>' : ''}
                  </div>
                  <div class="quiz-topic-row-stats" style="flex-wrap:wrap;">
                    <span>المجاب: <strong>${item.answered}</strong></span>
                    <span class="quiz-topic-stat-ok">✓ ${item.correct} صح</span>
                    <span class="quiz-topic-stat-bad">✗ ${item.wrong} خطأ</span>
                    <span>بلا إجابة: <strong>${item.skipped}</strong></span>
                    <span>المحاولات: ${item.attempts}</span>
                    <span class="quiz-topic-pct-badge tier-${item.tier}">${accText} (${safeDiagEsc(item.statusLabel)})</span>
                  </div>
                  <div class="quiz-topic-bar-track">
                    <div class="quiz-topic-bar-fill tier-${item.tier}" style="width:${barWidth}%;"></div>
                  </div>
                  ${checkLine}
                </div>
                <button type="button" class="btn btn-secondary btn-sm quiz-topic-review-btn" data-diag-action="toggle-drawer" data-lesson-key="${safeDiagEsc(item.key)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                  ${isOpen ? 'إخفاء خطة العلاج' : '🎯 خطة العلاج'}
                </button>
              </div>
              ${isOpen ? renderRemediationDrawerHTML(item, remediationDrawerCache[item.key] || null) : ''}
            </div>
          `;
        }).join('')}
      </div>
      ${notes.length ? `<div style="margin-top:0.55rem;font-size:0.76rem;color:var(--slate-500);">${notes.map(safeDiagEsc).join(' ')}</div>` : ''}
    `;
  }

  card.innerHTML = `
    <div class="quiz-topic-breakdown-head" style="margin-bottom:0.65rem;">
      <span>🧭 أولويات الدروس والتعلّم العلاجي — ${safeDiagEsc(subjName)}</span>
      <small>
        ${diag.items.length} درس مرصود${diag.dueCount > 0 ? ` · ⏰ مستحق للمراجعة: ${diag.dueCount}` : ''}
      </small>
    </div>
    ${activeBannerHtml}
    <div aria-live="polite" style="max-height:55dvh;overflow:auto;overscroll-behavior:contain">${bodyHtml}</div>
  `;
  const panel = card.querySelector('[aria-live="polite"]');
  panel.scrollTop = scrollPosition;
  if (focused?.dataset.lessonKey) {
    const replacement = Array.from(card.querySelectorAll('button[data-lesson-key]')).find(btn =>
      btn.dataset.lessonKey === focused.dataset.lessonKey && btn.dataset.diagAction === focused.dataset.diagAction);
    replacement?.focus({preventScroll: true});
  }
}

async function launchLessonRemediationFromPlan(lessonKey, mode = 'practice') {
  const parsed = parseDiagKey(lessonKey);
  if (!parsed) return false;
  const cId = Number(parsed.currId) || 3;
  await navigateToInteractiveExamsTab(cId);
  renderLessonDiagnosticsPanel(cId);
  await startLessonRemediationMode(lessonKey, mode === 'verify' ? 'verify' : 'practice');
  return true;
}

window.QuizDiagnostics = {
  render: renderLessonDiagnosticsPanel,
  getSubjectDiagnostics: computeSubjectDiagnostics,
  getCurrentGradeId,
  openDrawer: toggleRemediationDrawer,
  startPractice: (key) => startLessonRemediationMode(key, 'practice'),
  startVerify: (key) => startLessonRemediationMode(key, 'verify'),
  launchFromDailyPlan: launchLessonRemediationFromPlan,
  returnToOriginalQuiz: returnFromRemediationToOriginalQuiz
};
