// =========================================================================
// نظام تفويض الأحداث المركزي الآمن (EventDelegator)
// إعداد المهندس أسامة خليل هاشم
// المرحلة 5 من التحسين الهيكلي (خالي من eval/new Function ومعالجات inline)
// =========================================================================

(function (global) {
  'use strict';

  const actions = new Map();
  let initialized = false;

  function register(name, fn) {
    if (!name || typeof fn !== 'function') return;
    actions.set(String(name), fn);
  }

  function registerAll(map) {
    if (!map || typeof map !== 'object') return;
    Object.keys(map).forEach((name) => register(name, map[name]));
  }

  function has(name) {
    return actions.has(String(name));
  }

  function listActions() {
    return Array.from(actions.keys()).sort();
  }

  function dispatch(name, el, event) {
    const fn = actions.get(String(name || ''));
    if (!fn) {
      if (typeof console !== 'undefined' && console.warn) {
        console.warn('[EventDelegator] Unregistered action:', name);
      }
      return false;
    }
    try {
      fn(el, event);
      return true;
    } catch (err) {
      if (typeof console !== 'undefined' && console.error) {
        console.error('[EventDelegator] Action error for', name, err);
      }
      return false;
    }
  }

  function callGlobal(fnName, ...args) {
    const fn = global[fnName];
    if (typeof fn === 'function') return fn(...args);
    return undefined;
  }

  function safeObj(name) {
    return global[name] || null;
  }

  function parseBool(v) {
    return v === 'true' || v === '1';
  }

  function numOrRaw(v) {
    if (v === undefined || v === null || v === '') return v;
    const n = Number(v);
    return Number.isFinite(n) && String(n) === String(v).trim() ? n : v;
  }

  function parseJsonAttr(val, fallback) {
    if (!val) return fallback;
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }

  function openDiagramGalleryBySubject(subj, filterArg) {
    const map = {
      english: 'openAllEnglishDiagramsGallery',
      arabic: 'openAllArabicDiagramsGallery',
      islamic: 'openAllIslamicDiagramsGallery',
      physics: 'openAllPhysicsDiagramsGallery',
      math: 'openAllMathDiagramsGallery',
      social: 'openAllSocialDiagramsGallery',
      chemistry: 'openAllChemistryDiagramsGallery',
      biology: 'openAllBiologyDiagramsGallery',
      g5_science: 'openAllG5ScienceDiagramsGallery',
      g5_math: 'openAllG5MathDiagramsGallery',
      g5_english: 'openAllG5EnglishDiagramsGallery',
      g5_arabic_grammar: 'openAllG5ArabicGrammarDiagramsGallery',
      g5_arabic_reading: 'openAllG5ArabicReadingDiagramsGallery',
      g5_islamic: 'openAllG5IslamicDiagramsGallery',
      g5_social: 'openAllG5SocialDiagramsGallery'
    };
    const fnName = map[subj];
    if (fnName) {
      if (filterArg !== undefined && filterArg !== '') callGlobal(fnName, filterArg);
      else callGlobal(fnName);
    } else if (subj) {
      callGlobal('openDiagramsGalleryModal', subj, filterArg || 'all');
    }
  }

  function openDiagramModalBySubject(subj, id) {
    const map = {
      english: 'openEnglishDiagramModal',
      arabic: 'openArabicDiagramModal',
      islamic: 'openIslamicDiagramModal',
      physics: 'openPhysicsDiagramModal',
      math: 'openMathDiagramModal',
      social: 'openSocialDiagramModal',
      chemistry: 'openChemistryDiagramModal',
      biology: 'openBiologyDiagramModal',
      g5_science: 'openG5ScienceDiagramModal',
      g5_math: 'openG5MathDiagramModal',
      g5_english: 'openG5EnglishDiagramModal',
      g5_arabic_grammar: 'openG5ArabicGrammarDiagramModal',
      g5_arabic_reading: 'openG5ArabicReadingDiagramModal',
      g5_islamic: 'openG5IslamicDiagramModal',
      g5_social: 'openG5SocialDiagramModal'
    };
    const fnName = map[subj];
    if (fnName) callGlobal(fnName, id);
    else if (subj && id) callGlobal('openDiagramViewerModal', subj, id);
  }

  function openReviewsModalByKey(key) {
    const map = {
      english: 'openEnglishReviewsModal',
      arabic_p1: 'openArabicP1ReviewsModal',
      arabic_p2: 'openArabicP2ReviewsModal',
      islamic: 'openIslamicReviewsModal',
      physics: 'openPhysicsReviewsModal',
      math: 'openMathReviewsModal',
      social: 'openSocialReviewsModal',
      chemistry: 'openChemistryReviewsModal',
      biology: 'openBiologyReviewsModal',
      g5_science: 'openG5ScienceReviewsModal',
      g5_math: 'openG5MathReviewsModal',
      g5_english: 'openG5EnglishReviewsModal',
      g5_arabic_grammar: 'openG5ArabicGrammarReviewsModal',
      g5_arabic_reading: 'openG5ArabicReadingReviewsModal',
      g5_islamic: 'openG5IslamicReviewsModal',
      g5_social: 'openG5SocialReviewsModal'
    };
    if (map[key]) callGlobal(map[key]);
  }

  // تسجيل قائمة السماح المركزية لكافة إجراءات الواجهة
  registerAll({
    // --- التنقل والرأس والبوابات ---
    'show-whats-new': (el) => {
      const fromBanner = el.dataset.arg === 'true';
      if (fromBanner) callGlobal('showWhatsNewModal', true);
      else callGlobal('showWhatsNewModal');
    },
    'close-whats-new': () => callGlobal('closeWhatsNewModal'),
    'toggle-whats-new-history': () => callGlobal('toggleWhatsNewHistory'),
    'go-back-nav': () => callGlobal('goBackNav'),
    'go-home-nav': () => callGlobal('goHomeNav'),
    'open-visual-portal': (el) => callGlobal('openVisualPortal', el.dataset.arg),
    'select-grade': (el) => callGlobal('setActiveGrade', el.dataset.arg),
    'report-grade-change': (el) => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.setActiveReportGrade === 'function') rm.setActiveReportGrade(el.dataset.arg || el.value);
    },
    'nav-settings': () => {
      const nm = safeObj('NavManager');
      if (nm && typeof nm.navigate === 'function') nm.navigate({ view: 'settings' });
    },
    'nav-grammar': (el) => {
      const nm = safeObj('NavManager');
      if (nm && typeof nm.navigate === 'function') nm.navigate({ view: 'grammar', mode: el.dataset.arg });
    },
    'nav-exams': (el) => {
      const nm = safeObj('NavManager');
      if (nm && typeof nm.navigate === 'function') nm.navigate({ view: 'exams', mode: el.dataset.arg });
    },
    'switch-tab': (el) => callGlobal('switchTab', el.dataset.arg),
    'install-pwa': () => callGlobal('installPWA'),
    'context-subject-change': (el) => callGlobal('onContextSubjectSwitcherChange', el.value),
    'open-subject-tab': (el) => callGlobal('openSubjectTab', Number(el.dataset.arg)),
    'set-curriculum-view-tab': (el) => callGlobal('setCurriculumViewTab', numOrRaw(el.dataset.arg)),
    'select-curriculum-study': (el) => callGlobal('selectCurriculumForStudy', Number(el.dataset.arg)),
    'select-curriculum-dashboard': (el) => callGlobal('selectCurriculumInDashboard', Number(el.dataset.arg)),
    'clear-dashboard-curriculum': () => callGlobal('clearDashboardCurriculumSelection'),
    'select-curriculum-change': (el) => callGlobal('onCurriculumSelectChange', el.value),
    'select-curriculum-btn': (el) => callGlobal('onCurriculumSelectChange', Number(el.dataset.arg)),
    'select-subject-portal': (el) => callGlobal('selectSubjectFromPortal', el.dataset.portal, numOrRaw(el.dataset.arg)),
    'select-library-book-portal': (el) => {
      const currId = Number(el.dataset.currId || el.dataset.arg);
      const page = Number(el.dataset.page || el.dataset.arg2 || 1);
      const bookType = el.dataset.bookType || el.dataset.arg3 || 'student';
      callGlobal('selectLibraryBookFromPortal', currId, page, bookType);
    },
    'open-digital-library-reader': (el) => {
      const currId = Number(el.dataset.currId || el.dataset.arg);
      const page = Number(el.dataset.page || el.dataset.arg2 || 1);
      const bookType = el.dataset.bookType || el.dataset.arg3;
      if (bookType) callGlobal('openDigitalLibraryReader', currId, page, bookType);
      else callGlobal('openDigitalLibraryReader', currId, page);
    },
    'open-subject-grammar': (el) => {
      const currId = Number(el.dataset.currId || el.dataset.arg);
      const mode = el.dataset.mode || el.dataset.arg2;
      callGlobal('selectCurriculumForStudy', currId);
      callGlobal('switchTab', 'grammar');
      if (mode) callGlobal('setGrammarSubjectMode', mode);
    },
    'open-subject-exams': (el) => {
      const currId = Number(el.dataset.currId || el.dataset.arg);
      const mode = el.dataset.mode || el.dataset.arg2;
      callGlobal('selectCurriculumForStudy', currId);
      callGlobal('switchTab', 'exams');
      if (mode) callGlobal('setExamSubjectMode', mode);
    },
    'open-past-exams-tab': (el) => callGlobal('openPastExamsTab', el.dataset.arg || 'midyear'),
    'open-reviews-modal': (el) => openReviewsModalByKey(el.dataset.arg),
    'open-diagrams-gallery': (el) => openDiagramGalleryBySubject(el.dataset.subject || el.dataset.arg, el.dataset.filter || el.dataset.arg2),
    'open-diagram-modal': (el) => {
      const fnAllow = new Set([
        'openEnglishDiagramModal', 'openArabicDiagramModal', 'openIslamicDiagramModal',
        'openPhysicsDiagramModal', 'openMathDiagramModal', 'openSocialDiagramModal',
        'openChemistryDiagramModal', 'openBiologyDiagramModal', 'openG5ScienceDiagramModal',
        'openG5MathDiagramModal', 'openG5EnglishDiagramModal', 'openG5ArabicGrammarDiagramModal', 'openG5ArabicReadingDiagramModal', 'openG5IslamicDiagramModal', 'openG5SocialDiagramModal'
      ]);
      if (el.dataset.openFn && fnAllow.has(el.dataset.openFn)) {
        callGlobal(el.dataset.openFn, el.dataset.id || el.dataset.arg2);
      } else {
        openDiagramModalBySubject(el.dataset.subject || el.dataset.arg, el.dataset.id || el.dataset.arg2);
      }
    },
    'open-diagram-viewer': (el) => callGlobal('openDiagramViewerModal', el.dataset.subject || el.dataset.arg, el.dataset.id || el.dataset.arg2),
    'open-inline-svg': (el) => callGlobal('openInlineSvgInViewer', el.dataset.token || el.dataset.arg),
    'filter-unified-diagrams': (el) => callGlobal('filterUnifiedDiagrams', el.dataset.arg, el),

    // --- خطة الطالب اليومية والاستئناف ---
    'daily-plan-focus': () => {
      const dp = safeObj('DailyPlanManager');
      if (dp && typeof dp.focusSection === 'function') dp.focusSection();
    },
    'daily-plan-close': () => {
      const dp = safeObj('DailyPlanManager');
      if (dp && typeof dp.closeSection === 'function') dp.closeSection();
    },
    'resume-last-study': () => callGlobal('resumeLastStudyPosition'),
    'dismiss-last-resume': () => callGlobal('dismissLastResumePrompt'),

    // --- المظهر وإمكانية الوصول ---
    'toggle-theme-quick': () => callGlobal('toggleThemeQuick'),
    'set-theme-mode': (el) => callGlobal('setThemeMode', el.dataset.arg),
    'toggle-dark-dim-media': () => callGlobal('toggleDarkDimMedia'),
    'cycle-quick-font-scale': () => callGlobal('cycleQuickFontScale'),
    'reset-a11y': () => callGlobal('resetA11yPreferences'),
    'set-a11y-font-scale': (el) => callGlobal('setA11yFontScale', el.dataset.arg),
    'toggle-a11y-high-contrast': () => callGlobal('toggleA11yHighContrast'),
    'set-a11y-reduced-motion': (el) => callGlobal('setA11yReducedMotion', el.dataset.arg),

    // --- قاعة المذاكرة وشجرة الدروس ---
    'toggle-mobile-study-drawer': (el) => callGlobal('toggleMobileStudyDrawer', el.dataset.arg),
    'close-mobile-study-drawers': () => callGlobal('closeMobileStudyDrawers'),
    'mobile-drawer-goto-content': () => {
      callGlobal('closeMobileStudyDrawers', false);
      callGlobal('scrollToStudyContent');
    },
    'mobile-drawer-goto-quiz': () => {
      callGlobal('closeMobileStudyDrawers', false);
      callGlobal('generateQuizForCurrentLesson');
    },
    'mobile-drawer-goto-flashcards': () => {
      callGlobal('closeMobileStudyDrawers', false);
      callGlobal('openFlashcardsForCurrentLesson');
    },
    'mobile-drawer-goto-grammar': () => {
      callGlobal('closeMobileStudyDrawers', false);
      callGlobal('switchTab', 'grammar');
    },
    'study-tree-search-input': (el) => callGlobal('onStudyTreeSearchInput', el.value),
    'clear-study-tree-search': () => callGlobal('clearStudyTreeSearch'),
    'set-study-en-book-filter': (el) => callGlobal('setStudyEnglishBookFilter', el.dataset.arg),
    'toggle-chapters-panel': () => callGlobal('toggleChaptersPanel'),
    'toggle-ai-chat-panel': (el) => {
      if (el.dataset.arg === 'false') callGlobal('toggleAiChatPanel', false);
      else callGlobal('toggleAiChatPanel');
    },
    'toggle-focus-mode': () => callGlobal('toggleFocusMode'),
    'print-current-lesson': (el) => callGlobal('printCurrentLesson', el.dataset.arg !== 'false'),
    'jump-study-tree-lesson': (el) => {
      const lesId = el.dataset.lessonId || el.dataset.arg;
      const bookType = el.dataset.bookType || el.dataset.arg2;
      const pageNum = el.dataset.page || el.dataset.arg3;
      if (pageNum !== undefined && pageNum !== '') callGlobal('jumpToStudyTreeLesson', lesId, bookType, Number(pageNum));
      else if (bookType) callGlobal('jumpToStudyTreeLesson', lesId, bookType);
      else callGlobal('jumpToStudyTreeLesson', lesId);
    },
    'toggle-media-section': (el) => {
      const targetId = el.dataset.target || el.dataset.arg;
      const sectionId = el.dataset.section;
      if (sectionId) callGlobal('toggleMediaSection', targetId, sectionId);
      else callGlobal('toggleMediaSection', targetId);
    },
    'open-figure': (el) => callGlobal('openFigureDialog', el),
    'close-figure': () => callGlobal('closeFigureDialog'),
    'open-figure-page': () => callGlobal('openFigureBookPage'),
    'lesson-step-go': (el) => global.LessonSteps.go(el.dataset.step),
    'lesson-step-prev': () => global.LessonSteps.prev(),
    'lesson-step-forward': () => global.LessonSteps.forward(),
    'lesson-step-restart': () => global.LessonSteps.restart(),
    'lesson-view-toggle': () => global.LessonSteps.toggleView(),
    'lesson-finish': () => global.LessonSteps.toggleFinish(),
    'lesson-next': (el) => {
      callGlobal('jumpToStudyTreeLesson', el.dataset.lessonId);
      const wrapper = global.document.getElementById('lessonChunksContainerWrapper');
      if (wrapper) {
        wrapper.scrollTop = 0;
        callGlobal('scrollToStudyContent');
      }
    },
    'chunk-practice-toggle': (el) => global.LessonSteps.togglePractice(el),
    'mastery-answer': (el) => global.LessonSteps.answer(el.dataset.q, el.dataset.opt),
    'mastery-again': () => global.LessonSteps.again(),
    'mastery-retry': () => global.LessonSteps.ensureMastery(),
    'mastery-review': (el) => global.LessonSteps.review(el.dataset.q),
    'mastery-report': (el) => global.LessonSteps.report(el.dataset.q),
    'lesson-more-toggle': (el) => global.LessonSteps.toggleMore(el),
    'toggle-study-tools': (el) => {
      const bar = el.closest('.study-unified-bar');
      const open = !bar.classList.contains('is-tools-open');
      bar.classList.toggle('is-tools-open', open);
      el.setAttribute('aria-expanded', String(open));
    },
    'scroll-to-lesson-anatomy': () => {
      const inline = global.document.querySelector('#lessonChunksContainer .chunk-anatomy-host');
      if (inline) {
        if (global.LessonSteps) global.LessonSteps.reveal(inline);
        inline.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const host = global.document.getElementById('lessonAnatomyContainer');
      const sec = global.document.getElementById('lessonAnatomySec');
      if (host) {
        host.classList.remove('hidden');
        if (global.LessonSteps) global.LessonSteps.reveal(host);
        (sec || host).scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    'book-modal-goto-study': (el) => {
      callGlobal('closeBookPageModal');
      callGlobal('selectCurriculumForStudy', Number(el.dataset.currId || el.dataset.arg));
      callGlobal('scrollToStudyContent');
    },
    'ask-tutor-chunk': (el) => callGlobal('askTutorForChunk', Number(el.dataset.chunkIdx), el.dataset.mode || 'simplify'),
    'open-custom-quiz-builder': (el) => callGlobal('openCustomQuizBuilder', Number(el.dataset.currId), numOrRaw(el.dataset.chapterId)),
    'start-chapter-quiz': (el) => callGlobal('startChapterQuiz', Number(el.dataset.currId), numOrRaw(el.dataset.chapterId)),
    'toggle-all-activity-solutions': (el) => callGlobal('toggleAllActivitySolutions', el.dataset.arg),
    'toggle-activity-card-solutions': (el) => {
      if (el.dataset.count !== undefined) callGlobal('toggleActivityCardSolutions', el.dataset.arg, Number(el.dataset.count));
      else callGlobal('toggleActivityCardSolutions', el.dataset.arg);
    },
    'toggle-all-review-solutions-in-page': (el) => callGlobal('toggleAllReviewSolutionsInPage', el),
    'switch-chapter-reviews-item': (el) => callGlobal('switchChapterReviewsItem', Number(el.dataset.arg)),
    'toggle-unified-review-section': (el) => callGlobal('toggleUnifiedReviewSection', Number(el.dataset.arg)),
    'toggle-all-unified-review-solutions': () => callGlobal('toggleAllUnifiedReviewSolutions'),
    'print-current-chapter-review': (el) => callGlobal('printCurrentChapterReview', el.dataset.arg !== 'false'),
    'export-current-chapter-review-html': () => callGlobal('exportCurrentChapterReviewHTML'),
    'close-chapter-reviews-modal': () => callGlobal('closeChapterReviewsModal'),
    'open-unified-review-in-study': () => callGlobal('openUnifiedReviewInStudy'),
    'open-unified-review-book-page': () => callGlobal('openUnifiedReviewBookPage'),
    'open-book-page-modal': (el) => {
      if (el.closest('#globalSearchModal')) callGlobal('closeGlobalSearchModal');
      const page = Number(el.dataset.page || el.dataset.arg);
      const title = el.dataset.title || el.dataset.arg2 || '';
      const bookType = el.dataset.bookType || el.dataset.arg3 || 'student';
      const currId = el.dataset.currId || el.dataset.arg4;
      if (currId !== undefined && currId !== '') {
        callGlobal('openBookPageModal', page, title, bookType, Number(currId));
      } else {
        callGlobal('openBookPageModal', page, title, bookType);
      }
    },
    'close-book-page-modal': () => callGlobal('closeBookPageModal'),
    'zoom-book-page': (el) => callGlobal('zoomBookPage', Number(el.dataset.arg)),
    'reset-book-page-zoom': () => callGlobal('resetBookPageZoom'),
    'toggle-book-page-audio': () => callGlobal('toggleBookPageAudio'),
    'stop-book-page-audio': () => callGlobal('stopBookPageAudio'),
    'switch-modal-book-curr': (el) => callGlobal('switchModalBookCurr', Number(el.value)),
    'switch-en-book-type': (el) => callGlobal('switchEnglishBookType', el.dataset.arg),
    'nav-modal-book-page': (el) => callGlobal('navModalBookPage', Number(el.dataset.arg)),
    'goto-modal-book-page': (el) => callGlobal('goToModalBookPage', Number(el.value)),

    // --- الصوت واستوديو النطق ---
    'open-voice-studio': () => callGlobal('openVoiceStudioModal'),
    'close-voice-studio': () => callGlobal('closeVoiceStudioModal'),
    'audio-stop': () => {
      const ap = safeObj('audioPlayer');
      if (ap && typeof ap.stop === 'function') ap.stop();
    },
    'audio-toggle-pause': () => {
      const ap = safeObj('audioPlayer');
      if (ap && typeof ap.togglePause === 'function') ap.togglePause();
    },
    'audio-play-lesson': () => {
      const ap = safeObj('audioPlayer');
      if (ap && typeof ap.playCurrentLesson === 'function') ap.playCurrentLesson();
    },
    'audio-set-voice': (el) => {
      const ap = safeObj('audioPlayer');
      if (ap && typeof ap.setSelectedVoice === 'function') ap.setSelectedVoice(el.value);
    },
    'audio-set-speed': (el) => {
      const ap = safeObj('audioPlayer');
      if (ap && typeof ap.setSpeed === 'function') ap.setSpeed(el.value);
    },
    'audio-set-pitch': (el) => {
      const ap = safeObj('audioPlayer');
      if (ap && typeof ap.setPitch === 'function') ap.setPitch(el.value);
    },
    'audio-set-sentence-sync': (el) => {
      const ap = safeObj('audioPlayer');
      if (ap && typeof ap.setSentenceSync === 'function') ap.setSentenceSync(Boolean(el.checked));
    },
    'audio-set-multi-speaker': (el) => {
      const ap = safeObj('audioPlayer');
      if (ap && typeof ap.setMultiSpeaker === 'function') ap.setMultiSpeaker(Boolean(el.checked));
    },
    'test-studio-sample': (el) => callGlobal('testStudioSample', el.dataset.arg),
    'reset-studio-defaults': () => callGlobal('resetStudioDefaults'),
    'save-studio-settings': () => callGlobal('saveStudioSettings'),
    'speak-snippet': (el) => callGlobal('speakSnippet', el.dataset.text || el.dataset.arg || '', el.dataset.lang || el.dataset.arg2 || 'en'),
    'speak-exam-passage': (el) => callGlobal('speakExamPassage', el.dataset.passage || el.dataset.text || ''),
    'speak-quiz-question': (el) => callGlobal('speakQuizQuestion', Number(el.dataset.arg)),

    // --- المعلم الذكي ---
    'toggle-tutor-expanded': () => callGlobal('toggleTutorExpanded'),
    'explanation-level-change': () => callGlobal('onExplanationLevelChanged'),
    'clear-tutor-context': () => callGlobal('clearTutorActiveContext'),
    'send-chat-message': () => callGlobal('sendChatMessage'),
    'ask-tutor-en-section': (el) => {
      const chunkIdx = Number(el.dataset.chunkIdx);
      const sectionIdx = Number(el.dataset.sectionIdx);
      if (el.dataset.reveal === 'true') callGlobal('askTutorForEnglishSection', chunkIdx, sectionIdx, true);
      else callGlobal('askTutorForEnglishSection', chunkIdx, sectionIdx);
    },
    'ask-tutor-exercise': (el) => {
      callGlobal(
        'askTutorForExercise',
        Number(el.dataset.chunkIdx),
        Number(el.dataset.exIdx),
        Number(el.dataset.qIdx),
        el.dataset.mode || 'step_by_step'
      );
    },
    'advance-tutor-stepper': (el) => {
      const sid = el.dataset.stepperId || el.dataset.arg;
      if (el.dataset.delta !== undefined) callGlobal('advanceTutorStepper', sid, Number(el.dataset.delta));
      else callGlobal('advanceTutorStepper', sid);
    },
    'reveal-all-tutor-steps': (el) => callGlobal('revealAllTutorSteps', el.dataset.stepperId || el.dataset.arg),
    'tutor-mini-quiz-answer': (el) => callGlobal('handleTutorMiniQuizAnswer', Number(el.dataset.quizId), Number(el.dataset.optIdx), el),
    'tutor-followup': (el) => callGlobal('triggerTutorFollowup', Number(el.dataset.ctxId), el.dataset.followupAction || el.dataset.arg),

    // --- بنك القواعد ---
    'set-grammar-subject-mode': (el) => callGlobal('setGrammarSubjectMode', el.dataset.arg),
    'filter-grammar-rules': () => callGlobal('filterGrammarRules'),
    'sync-grammar-search': (el) => callGlobal('syncGrammarSearchFromFocused', el.value),
    'filter-grammar-unit': (el) => callGlobal('filterGrammarByUnit', numOrRaw(el.dataset.arg), el),

    // --- الامتحانات والاختبارات ---
    'set-exam-subject-mode': (el) => callGlobal('setExamSubjectMode', el.dataset.arg),
    'switch-exam-subtab': (el) => callGlobal('switchExamSubtab', el.dataset.arg),
    'select-past-exam': (el) => callGlobal('selectPastExam', el.dataset.arg),
    'toggle-exam-solution': (el) => callGlobal('toggleExamSolution', el.dataset.arg),
    'toggle-all-exam-solutions': () => callGlobal('toggleAllExamSolutions'),
    'print-exam-paper': (el) => callGlobal('printExamPaper', parseBool(el.dataset.arg)),
    'export-exam-html': (el) => callGlobal('exportCurrentExamHTML', parseBool(el.dataset.arg)),
    'toggle-quiz-timer': () => callGlobal('toggleQuizTimer'),
    'toggle-instant-feedback': () => callGlobal('toggleInstantFeedbackMode'),
    'quiz-subject-changed': () => callGlobal('onQuizSubjectChanged'),
    'start-selected-chapter-quiz': () => callGlobal('startSelectedChapterQuiz'),
    'start-random-subject-quiz': () => callGlobal('startRandomSubjectQuiz'),
    'practice-missed-questions': () => callGlobal('practiceMissedQuestions'),
    'reset-current-quiz': () => callGlobal('resetCurrentQuiz'),
    'filter-incorrect-questions': () => callGlobal('filterIncorrectQuestionsOnly'),
    'print-interactive-quiz': () => callGlobal('printInteractiveQuiz'),
    'submit-quiz': () => callGlobal('submitQuiz'),
    'select-quiz-answer': (el) => callGlobal('selectQuizAnswer', Number(el.dataset.qid), Number(el.dataset.optIdx)),
    'zoom-quiz-visual': (el) => callGlobal('openQuizVisualZoom', Number(el.dataset.qid)),
    'open-lesson-for-review': (el) => callGlobal('openLessonForReview', Number(el.dataset.currId), numOrRaw(el.dataset.lessonId)),

    // --- منشئ الاختبار المخصص ---
    'open-custom-quiz-builder-exams': () => callGlobal('openCustomQuizBuilderFromExams'),
    'close-custom-quiz-builder': () => callGlobal('closeCustomQuizBuilder'),
    'cqb-select-all': (el) => {
      const cqb = safeObj('CustomQuizBuilder');
      if (cqb && typeof cqb.selectAllLessons === 'function') cqb.selectAllLessons(parseBool(el.dataset.arg));
    },
    'cqb-toggle-lesson': (el) => {
      const cqb = safeObj('CustomQuizBuilder');
      if (cqb && typeof cqb.toggleLesson === 'function') cqb.toggleLesson(el.dataset.arg, Boolean(el.checked));
    },
    'cqb-set-count': (el) => {
      const cqb = safeObj('CustomQuizBuilder');
      if (cqb && typeof cqb.setCount === 'function') cqb.setCount(el.dataset.arg !== undefined ? el.dataset.arg : el.value);
    },
    'cqb-set-difficulty': (el) => {
      const cqb = safeObj('CustomQuizBuilder');
      if (cqb && typeof cqb.setDifficulty === 'function') cqb.setDifficulty(el.dataset.arg);
    },
    'cqb-set-mode': (el) => {
      const cqb = safeObj('CustomQuizBuilder');
      if (cqb && typeof cqb.setMode === 'function') cqb.setMode(el.dataset.arg);
    },
    'cqb-set-print-key': (el) => {
      const cqb = safeObj('CustomQuizBuilder');
      if (cqb && typeof cqb.setPrintAnswerKey === 'function') cqb.setPrintAnswerKey(Boolean(el.checked));
    },
    'cqb-launch': () => {
      const cqb = safeObj('CustomQuizBuilder');
      if (cqb && typeof cqb.launchInteractiveQuiz === 'function') cqb.launchInteractiveQuiz();
    },
    'cqb-print': () => {
      const cqb = safeObj('CustomQuizBuilder');
      if (cqb && typeof cqb.printPaper === 'function') cqb.printPaper();
    },

    // --- الإعدادات وإدارة المناهج والنسخ الاحتياطي والتحديث ---
    'save-student-profile-settings': () => callGlobal('saveStudentProfileFromSettings'),
    'clear-student-progress': () => callGlobal('clearStudentProgressHistory'),
    'export-backup': () => callGlobal('exportDataBackup'),
    'protect-storage': () => global.StudentSafety && global.StudentSafety.protectStorage(),
    'snooze-backup-reminder': () => global.StudentSafety && global.StudentSafety.snoozeReminder(),
    'choose-grade': (el) => global.OfflineManager && global.OfflineManager.chooseGrade(el.dataset.arg),
    'close-grade-welcome': () => global.OfflineManager && global.OfflineManager.closeWelcome(),
    'open-offline-books': (el) => global.OfflineManager && global.OfflineManager.open(el.dataset.currId || el.dataset.arg),
    'close-offline-books': () => global.OfflineManager && global.OfflineManager.close(),
    'offline-start': (el) => global.OfflineManager && global.OfflineManager.startDownload(el.dataset.currId),
    'offline-stop': (el) => global.OfflineManager && global.OfflineManager.stopDownload(el.dataset.currId),
    'offline-remove': (el) => global.OfflineManager && global.OfflineManager.removeBook(el.dataset.currId),
    'open-report-modal': (el) => global.StudentSafety && global.StudentSafety.openReport(el.dataset.qid),
    'close-report-modal': () => global.StudentSafety && global.StudentSafety.closeReport(),
    'copy-report': () => global.StudentSafety && global.StudentSafety.copyReport(),
    'share-report': () => global.StudentSafety && global.StudentSafety.shareReport(),
    'trigger-file-input': (el) => {
      const targetId = el.dataset.target || el.dataset.arg;
      const inp = targetId ? global.document.getElementById(targetId) : null;
      if (inp) inp.click();
    },
    'import-backup': (el, event) => callGlobal('importDataBackup', event),
    'check-system-update': (el) => callGlobal('checkForSystemUpdate', el.dataset.arg !== 'false'),
    'dismiss-update-banner': () => callGlobal('dismissUpdateBanner'),
    'apply-system-update': () => callGlobal('applySystemUpdate'),
    'close-add-modal': () => callGlobal('closeAddModal'),
    'curriculum-file-selected': (el, event) => callGlobal('onFileSelected', event),
    'save-new-curriculum': () => callGlobal('saveNewCurriculum'),

    // --- البحث الشامل ---
    'open-global-search': () => callGlobal('openGlobalSearchModal'),
    'close-global-search': () => callGlobal('closeGlobalSearchModal'),
    'gs-input': (el) => {
      const gs = safeObj('GlobalSearch');
      if (gs && typeof gs.onInputChange === 'function') gs.onInputChange(el.value);
    },
    'gs-clear': () => {
      const gs = safeObj('GlobalSearch');
      if (gs && typeof gs.clearInput === 'function') gs.clearInput();
    },
    'gs-subject-filter': (el) => {
      const gs = safeObj('GlobalSearch');
      if (gs && typeof gs.setSubjectFilter === 'function') gs.setSubjectFilter(el.value || el.dataset.arg);
    },
    'gs-subject-filter-btn': (el) => {
      const gs = safeObj('GlobalSearch');
      if (gs && typeof gs.setSubjectFilter === 'function') gs.setSubjectFilter(el.dataset.arg);
    },
    'gs-en-book-filter': (el) => {
      const gs = safeObj('GlobalSearch');
      if (gs && typeof gs.setEnglishBookFilter === 'function') gs.setEnglishBookFilter(el.dataset.arg);
    },
    'gs-type-filter': (el) => {
      const gs = safeObj('GlobalSearch');
      if (gs && typeof gs.setTypeFilter === 'function') gs.setTypeFilter(el.dataset.arg);
    },
    'gs-index-all': () => {
      const gs = safeObj('GlobalSearch');
      if (gs && typeof gs.indexAllNow === 'function') gs.indexAllNow();
    },
    'gs-clear-recent': () => {
      const gs = safeObj('GlobalSearch');
      if (gs && typeof gs.clearRecent === 'function') gs.clearRecent();
    },
    'gs-apply-query': (el) => {
      const gs = safeObj('GlobalSearch');
      if (gs && typeof gs.applyQuery === 'function') gs.applyQuery(el.dataset.term || el.dataset.arg || '');
    },
    'gs-open-result': (el) => {
      const gs = safeObj('GlobalSearch');
      if (gs && typeof gs.openResult === 'function') gs.openResult(Number(el.dataset.arg));
    },
    'gs-open-suggestion': () => {
      const gs = safeObj('GlobalSearch');
      if (gs && typeof gs.openNearestSuggestion === 'function') gs.openNearestSuggestion();
    },

    // --- الرسوم التوضيحية ومختبر المنظومات التفاعلية ---
    'close-diagrams-gallery': () => callGlobal('closeDiagramsGalleryModal'),
    'close-diagram-viewer': () => callGlobal('closeDiagramViewerModal'),
    'zoom-unified-diagram': (el) => callGlobal('zoomUnifiedDiagram', Number(el.dataset.arg)),
    'reset-unified-diagram-zoom': () => callGlobal('resetUnifiedDiagramZoom'),
    'open-anatomy-hub': () => callGlobal('openAnatomyHubModal'),
    'close-anatomy-hub': () => callGlobal('closeAnatomyHubModal'),
    'anatomy-hub-search': (el) => callGlobal('onAnatomyHubSearchInput', el.value),
    'filter-anatomy-hub': (el) => callGlobal('filterAnatomyHubBySubject', el.dataset.arg, el),
    'open-interactive-anatomy': (el) => callGlobal('openInteractiveAnatomyModal', el.dataset.arg),
    'close-interactive-anatomy': () => callGlobal('closeInteractiveAnatomyModal'),

    // --- مركز التقارير ---
    'open-reports-center': (el) => callGlobal('openReportsCenterModal', el.dataset.arg || 'progress'),
    'close-reports-center': () => callGlobal('closeReportsCenterModal'),
    'switch-report-tab': (el) => callGlobal('switchReportTab', el.dataset.arg),
    'report-print': () => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.printActiveReport === 'function') rm.printActiveReport();
    },
    'report-export-html': () => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.exportReportHTML === 'function') rm.exportReportHTML();
    },
    'report-export-csv': () => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.exportReportCSV === 'function') rm.exportReportCSV();
    },
    'report-export-json': () => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.exportReportJSON === 'function') rm.exportReportJSON();
    },
    'report-save-profile': (el) => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.saveProfileFromInputs === 'function') rm.saveProfileFromInputs(el.dataset.arg || 'report');
    },
    'report-refresh-audit': () => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.refreshAudit === 'function') rm.refreshAudit();
    },
    'report-set-include-solutions': (el) => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.setIncludeLessonSolutions === 'function') rm.setIncludeLessonSolutions(Boolean(el.checked));
    },
    'report-toggle-quiz-review': (el) => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.toggleQuizReview === 'function') rm.toggleQuizReview(el.dataset.arg);
    },
    'report-guardian-week': (el) => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.setGuardianWeekOffset === 'function') rm.setGuardianWeekOffset(Number(el.dataset.arg) || 0);
    },
    'report-guardian-subject': (el) => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.setGuardianSubjectFilter === 'function') rm.setGuardianSubjectFilter(el.value || 'all');
    },
    'report-guardian-hide-identity': (el) => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.setGuardianHideIdentity === 'function') rm.setGuardianHideIdentity(Boolean(el.checked));
    },
    'report-guardian-copy-text': (el) => {
      const rm = safeObj('ReportManager');
      if (rm && typeof rm.copyGuardianTextSummary === 'function') rm.copyGuardianTextSummary(el);
    },
    'guardian-open-activity': (el) => {
      const kind = el.dataset.kind || '';
      const gradeReg = safeObj('GradeRegistry');
      const activeGrade = (gradeReg && typeof gradeReg.getActiveId === 'function' && typeof gradeReg.getById === 'function')
        ? gradeReg.getById(gradeReg.getActiveId())
        : null;
      const defaultCurrId = (activeGrade && Number(activeGrade.defaultCurriculumId)) || 3;
      const currId = Number(el.dataset.currId) || defaultCurrId;
      const lessonId = numOrRaw(el.dataset.lessonId);
      const lessonKey = el.dataset.lessonKey || '';
      callGlobal('closeReportsCenterModal');
      if (kind === 'study' && lessonId) {
        callGlobal('openLessonForReview', currId, lessonId);
      } else if (kind === 'daily_plan') {
        const dp = safeObj('DailyPlanManager');
        if (dp && typeof dp.focusSection === 'function') dp.focusSection();
      } else if (kind === 'flashcards_due') {
        callGlobal('openFlashcardsModal', { currId, studyMode: 'srs' });
      } else if (kind === 'exams_remediation' && lessonKey) {
        const qd = safeObj('QuizDiagnostics');
        if (qd && typeof qd.launchFromDailyPlan === 'function') qd.launchFromDailyPlan(lessonKey, 'practice');
        else callGlobal('openVisualPortal', 'exams');
      } else if (kind === 'chapter_quiz') {
        callGlobal('startRandomSubjectQuiz', currId);
      }
    },

    // --- بطاقات المراجعة الذكية (Flashcards SRS) ---
    'open-flashcards': (el) => {
      if (el && el.dataset && el.dataset.currId) {
        const opts = { currId: Number(el.dataset.currId) };
        if (el.dataset.chapterId !== undefined && el.dataset.chapterId !== '') {
          opts.chapterId = numOrRaw(el.dataset.chapterId);
        }
        callGlobal('openFlashcardsModal', opts);
      } else {
        callGlobal('openFlashcardsModal');
      }
    },
    'close-flashcards': () => callGlobal('closeFlashcardsModal'),
    'fc-set-daily-goal': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.setDailyGoal === 'function') fc.setDailyGoal(el.value);
    },
    'fc-quick-start-today': () => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.quickStartTodayReview === 'function') fc.quickStartTodayReview();
    },
    'fc-quick-open-starred': () => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.quickOpenStarred === 'function') fc.quickOpenStarred();
    },
    'fc-open-editor': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.openEditor === 'function') {
        if (el.dataset.arg) fc.openEditor(el.dataset.arg);
        else fc.openEditor();
      }
    },
    'fc-select-subject-hub': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.selectSubjectFromHub === 'function') fc.selectSubjectFromHub(Number(el.dataset.arg));
    },
    'fc-open-view': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.openView === 'function') fc.openView(el.dataset.arg);
    },
    'fc-print-deck': () => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.printCurrentDeckA4 === 'function') fc.printCurrentDeckA4();
    },
    'fc-change-setup-subject': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.changeSetupSubject === 'function') fc.changeSetupSubject(el.value);
    },
    'fc-change-setup-chapter': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.changeSetupChapter === 'function') fc.changeSetupChapter(el.value);
    },
    'fc-change-setup-lesson': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.changeSetupLesson === 'function') fc.changeSetupLesson(el.value);
    },
    'fc-set-source-filter': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.setSourceFilter === 'function') fc.setSourceFilter(el.dataset.arg);
    },
    'fc-set-study-mode': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.setStudyMode === 'function') fc.setStudyMode(el.dataset.arg);
    },
    'fc-set-session-limit': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.setSessionLimit === 'function') fc.setSessionLimit(Number(el.dataset.arg));
    },
    'fc-start-session': () => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.startSession === 'function') fc.startSession();
    },
    'fc-undo-last-rating': () => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.undoLastRating === 'function') fc.undoLastRating();
    },
    'fc-flip-card-bg': (el, event) => {
      if (event && event.target && event.target.closest('button')) return;
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.flipCard === 'function') fc.flipCard();
    },
    'fc-flip-card': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.flipCard === 'function') {
        if (el.dataset.arg === 'true') fc.flipCard(true);
        else fc.flipCard();
      }
    },
    'fc-toggle-bookmark': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.toggleBookmark === 'function') fc.toggleBookmark(el.dataset.arg);
    },
    'fc-speak-front': () => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.speakCardFront === 'function') fc.speakCardFront();
    },
    'fc-speak-back': () => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.speakCardBack === 'function') fc.speakCardBack();
    },
    'fc-toggle-hint': () => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.toggleHint === 'function') fc.toggleHint();
    },
    'fc-open-source-lesson': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.openSourceLesson === 'function') {
        fc.openSourceLesson(Number(el.dataset.currId), numOrRaw(el.dataset.lessonId));
      }
    },
    'fc-rate-card': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.rateCurrentCard === 'function') fc.rateCurrentCard(Number(el.dataset.arg));
    },
    'fc-open-reports': () => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.close === 'function') fc.close();
      callGlobal('openReportsCenterModal', 'progress');
    },
    'fc-set-browse-search': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.setBrowseSearch === 'function') fc.setBrowseSearch(el.value);
    },
    'fc-set-browse-status': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.setBrowseStatus === 'function') fc.setBrowseStatus(el.dataset.arg);
    },
    'fc-reset-card-srs': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.resetCardSRS === 'function') fc.resetCardSRS(el.dataset.arg);
    },
    'fc-delete-custom-card': (el) => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.deleteCustomCard === 'function') fc.deleteCustomCard(el.dataset.arg);
    },
    'fc-save-custom-card': () => {
      const fc = safeObj('FlashcardsEngine');
      if (fc && typeof fc.saveCustomCardFromForm === 'function') fc.saveCustomCardFromForm();
    },

    // --- إعادة المحاولة للتحميل الكسول (CurriculumLoader.renderErrorHTML) ---
    'loader-retry': (el) => {
      const retryAction = el.dataset.retryAction;
      if (!retryAction) return;
      const args = parseJsonAttr(el.dataset.retryArgs, []);
      if (retryAction === 'openChapterReviewsModal') callGlobal('openChapterReviewsModal', ...args);
      else if (retryAction === 'openDiagramViewerModal') callGlobal('openDiagramViewerModal', ...args);
      else if (retryAction === 'openDiagramsGalleryModal') callGlobal('openDiagramsGalleryModal', ...args);
      else if (retryAction === 'openInteractiveAnatomyModal') callGlobal('openInteractiveAnatomyModal', ...args);
      else if (retryAction === 'openAnatomyHubModal') callGlobal('openAnatomyHubModal', ...args);
      else if (retryAction === 'openReportsCenterModal') callGlobal('openReportsCenterModal', ...args);
      else if (retryAction === 'openFlashcardsModal') callGlobal('openFlashcardsModal', ...args);
      else if (retryAction === 'openFlashcardsForCurrentLesson') callGlobal('openFlashcardsForCurrentLesson');
      else if (retryAction === 'setExamSubjectMode') callGlobal('setExamSubjectMode', ...args);
      else if (retryAction === 'renderGrammarRules') callGlobal('renderGrammarRules');
      else if (retryAction === 'startSelectedChapterQuiz') callGlobal('startSelectedChapterQuiz');
      else if (retryAction === 'renderStudyView') callGlobal('renderStudyView');
      else if (actions.has(retryAction)) dispatch(retryAction, el, null);
    }
  });

  function isElementDisabled(el) {
    if (!el) return false;
    if (el.disabled) return true;
    return false;
  }

  function handleClick(e) {
    const target = e.target;
    if (!target) return;

    // 1. إغلاق النوافذ المنبثقة عند النقر المباشر على الخلفية المعتمة
    if (target.dataset && target.dataset.overlayClose) {
      dispatch(target.dataset.overlayClose, target, e);
      return;
    }

    // 2. تفويض النقر عبر data-action
    const el = target.closest ? target.closest('[data-action]') : null;
    if (!el) return;
    if (isElementDisabled(el)) return;
    if (el.dataset.stopPropagation === 'true') {
      e.stopPropagation();
    }
    dispatch(el.dataset.action, el, e);
  }

  function handleChange(e) {
    const target = e.target;
    if (!target || !target.closest) return;
    const el = target.closest('[data-change-action]');
    if (!el) return;
    dispatch(el.dataset.changeAction, el, e);
  }

  function handleInput(e) {
    const target = e.target;
    if (!target || !target.closest) return;
    const el = target.closest('[data-input-action]');
    if (!el) return;
    dispatch(el.dataset.inputAction, el, e);
  }

  function handleKeydown(e) {
    const target = e.target;
    if (!target || !target.closest) return;

    const enterEl = target.closest('[data-enter-action]');
    if (enterEl && e.key === 'Enter' && !e.isComposing) {
      dispatch(enterEl.dataset.enterAction, enterEl, e);
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      const btnEl = target.closest('[data-activate-keys="true"]');
      if (btnEl && e.target === btnEl) {
        const tag = (btnEl.tagName || '').toUpperCase();
        if (tag !== 'BUTTON' && tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA' && tag !== 'A') {
          e.preventDefault();
          if (typeof btnEl.click === 'function') btnEl.click();
          else if (btnEl.dataset.action) dispatch(btnEl.dataset.action, btnEl, e);
        }
      }
    }
  }

  function handleCaptureError(e) {
    const target = e.target;
    if (!target || !target.tagName || target.tagName.toUpperCase() !== 'IMG') return;
    if (target.dataset && target.dataset.hideOnError === 'true') {
      target.style.display = 'none';
      return;
    }
    if (target.dataset && target.dataset.fallbackSrc) {
      const fallback = target.dataset.fallbackSrc;
      delete target.dataset.fallbackSrc;
      if (target.getAttribute && target.getAttribute('src') !== fallback) {
        target.src = fallback;
      }
    }
  }

  function init() {
    if (initialized) return;
    if (!global.document || typeof global.document.addEventListener !== 'function') return;
    initialized = true;
    global.document.addEventListener('click', handleClick);
    global.document.addEventListener('change', handleChange);
    global.document.addEventListener('input', handleInput);
    global.document.addEventListener('keydown', handleKeydown);
    global.document.addEventListener('error', handleCaptureError, true);
  }

  const EventDelegator = {
    register,
    registerAll,
    has,
    listActions,
    dispatch,
    init,
    _handleClick: handleClick,
    _handleChange: handleChange,
    _handleInput: handleInput,
    _handleKeydown: handleKeydown,
    _handleCaptureError: handleCaptureError
  };

  global.EventDelegator = EventDelegator;
  init();
})(typeof window !== 'undefined' ? window : globalThis);
