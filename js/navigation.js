// =========================================================================
// محرك التنقل الموحّد، سجل التاريخ، الروابط العميقة، وشريط السياق
// إعداد المهندس أسامة خليل هاشم - الإصدار v6.1.0
// =========================================================================

(function () {
  const LAST_PORTAL_SUBJECTS_KEY = 'interactive_edu_last_portal_subjects';
  const MAX_STACK_LENGTH = 40;

  const _regAll = typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : [];
  const _regGroups = typeof SUBJECT_PRIMARY_GROUPS !== 'undefined' ? SUBJECT_PRIMARY_GROUPS : [];

  function getActiveGradeId() {
    if (typeof GradeRegistry !== 'undefined' && typeof GradeRegistry.getActiveId === 'function') {
      return GradeRegistry.getActiveId();
    }
    return 'g8';
  }

  function getGradeSubjects(gradeId = null) {
    const gId = gradeId || getActiveGradeId();
    if (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.forGrade === 'function') {
      return SubjectRegistry.forGrade(gId);
    }
    return _regAll;
  }

  function getGradeGroups(gradeId = null) {
    const gId = gradeId || getActiveGradeId();
    if (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.primaryGroupsForGrade === 'function') {
      return SubjectRegistry.primaryGroupsForGrade(gId);
    }
    return _regGroups;
  }

  function buildPortalConfig(gradeId = null) {
    const gId = gradeId || getActiveGradeId();
    const gSubs = getGradeSubjects(gId);
    const gGroups = getGradeGroups(gId);
    const books = gSubs.length || 1;
    const lessons = gSubs.reduce((acc, s) => acc + (s.metaLessonsCount || 0), 0);
    const rules = gSubs.reduce((acc, s) => acc + (s.metaRulesCount || 0), 0);
    const models = gGroups.reduce((acc, s) => acc + ((s.exams && s.exams.modelsCount) || 0), 0);
    const quizQuestions = gSubs.reduce((acc, s) => acc + (s.metaQuizQuestionsCount || 0), 0);
    const scannedPages = gSubs.filter(s => s.hasScannedPages !== false).reduce((acc, s) => acc + (s.pagesCount || 0) + (s.activityPagesCount || 0), 0);
    const isPilotGrade = Boolean(typeof GradeRegistry !== 'undefined' && GradeRegistry.getById(gId)?.isPilot);

    return {
      study: {
        id: 'study',
        title: 'بيئة تعليمية',
        shortTitle: 'المناهج والدروس',
        badge: isPilotGrade ? `${books} كتاب تجريبي • ${lessons} دروس` : `${books} كتب • ${lessons} درساً`,
        img: './book_images/atmosphere_classroom.webp',
        accent: '#4f46e5',
        icon: '🎓',
        instruction: isPilotGrade
          ? 'اختر الوحدة التجريبية للصف الخامس الابتدائي للدخول في وضع المذاكرة المركّزة'
          : 'اختر الكتاب أو المادة الدراسية للدخول في وضع المذاكرة المركّزة'
      },
      grammar: {
        id: 'grammar',
        title: isPilotGrade ? 'بنك المفاهيم' : 'بنك القواعد',
        shortTitle: 'القواعد والمفاهيم',
        badge: isPilotGrade ? `${rules} مفهوماً • ${gGroups.length} مادة` : `${rules} قاعدة • ${gGroups.length} مواد`,
        img: './book_images/atmosphere_library.webp',
        accent: '#059669',
        icon: '💡',
        instruction: 'اختر المادة لاستعراض قواعدها وقوانينها ومفاهيمها في وضع تركيز صافٍ'
      },
      exams: {
        id: 'exams',
        title: 'مركز الامتحانات',
        shortTitle: 'الامتحانات والتدريب',
        badge: `${models} نموذجاً • ${quizQuestions} سؤالاً`,
        img: './book_images/atmosphere_exam.webp',
        accent: '#d97706',
        icon: '📝',
        instruction: 'اختر المادة للتدرب على نماذجها واختباراتها التفاعلية'
      },
      plan: {
        id: 'plan',
        title: 'خطتي اليومية',
        shortTitle: 'الخطة اليومية',
        icon: '📅'
      },
      library: {
        id: 'library',
        title: isPilotGrade ? 'الرسوم والأطلس' : 'المكتبة الرقمية',
        shortTitle: isPilotGrade ? 'الرسوم التوضيحية' : 'المكتبة المصوّرة',
        badge: scannedPages > 0 ? `${books} كتب • ${scannedPages.toLocaleString('en-US')} صفحة` : '6 لوحات SVG • PDF قريباً',
        img: './book_images/atmosphere_digital_library.webp',
        accent: '#0284c7',
        icon: '📖',
        instruction: isPilotGrade
          ? 'تصفّح اللوحات التوضيحية المتجهية للوحدة الأولى (ستُضاف صور الـ PDF عند توفر الكتاب)'
          : 'اختر الكتاب المدرسي لفتح صفحاته الأصلية عالية الدقة مع التكبير والاستماع'
      }
    };
  }

  const PORTAL_CONFIG = buildPortalConfig('g8');

  // مشتقة تلقائياً من سجل المواد الموحّد SUBJECT_REGISTRY
  const SUBJECT_META_BY_ID = Object.fromEntries(
    _regAll.map((s) => [s.id, {
      id: s.id,
      icon: s.icon,
      label: s.navLabel || s.shortName,
      grammarMode: s.grammarMode,
      examMode: s.examMode,
      bookPage: s.defaultBookPage,
      bookType: s.defaultBookType || 'student'
    }])
  );

  const MODE_TO_CURR_ID = (() => {
    const map = {};
    _regGroups.forEach((s) => {
      if (s.grammarMode) map[s.grammarMode] = s.id;
      if (s.examMode) map[s.examMode] = s.id;
      if (s.key) map[s.key] = s.id;
    });
    return map;
  })();

  const GRAMMAR_SUBJECT_OPTIONS = _regGroups.map((s) => ({
    mode: s.grammarMode,
    currId: s.id,
    label: (s.grammar && s.grammar.switcherLabel) || `${s.icon} ${s.shortName}`
  }));

  const EXAMS_SUBJECT_OPTIONS = _regGroups.map((s) => ({
    mode: s.examMode,
    currId: s.id,
    label: (s.exams && s.exams.switcherLabel) || `${s.icon} ${s.shortName}`
  }));

  function normalizeRoute(route) {
    const src = (route && typeof route === 'object') ? route : {};
    const view = src.view || 'home';
    if (view === 'portal') {
      const p = PORTAL_CONFIG[src.portal] ? src.portal : 'study';
      return { view: 'portal', portal: p, subjectId: null, mode: null, subtab: null, examId: null };
    }
    if (view === 'study') {
      const sid = Number(src.subjectId || (typeof appData === 'object' && appData ? appData.currentCurriculumId : 3)) || 3;
      return { view: 'study', portal: 'study', subjectId: sid, mode: null, subtab: null, examId: null };
    }
    if (view === 'grammar') {
      let mode = src.mode || null;
      if (!mode) {
        const cid = Number(src.subjectId || (typeof appData === 'object' && appData ? appData.currentCurriculumId : 3)) || 3;
        mode = typeof SubjectRegistry !== 'undefined'
          ? SubjectRegistry.resolveGrammarMode(cid, 'en')
          : ((SUBJECT_META_BY_ID[cid] && SUBJECT_META_BY_ID[cid].grammarMode) || 'en');
      } else if (typeof SubjectRegistry !== 'undefined') {
        mode = SubjectRegistry.resolveGrammarMode(mode, mode);
      }
      const mappedCid = typeof SubjectRegistry !== 'undefined'
        ? SubjectRegistry.resolveId(mode, 3)
        : (MODE_TO_CURR_ID[mode] || 3);
      return { view: 'grammar', portal: 'grammar', subjectId: mappedCid, mode, subtab: null, examId: null };
    }
    if (view === 'exams') {
      let mode = src.mode || null;
      if (!mode) {
        const cid = Number(src.subjectId || (typeof appData === 'object' && appData ? appData.currentCurriculumId : 3)) || 3;
        mode = typeof SubjectRegistry !== 'undefined'
          ? SubjectRegistry.resolveExamMode(cid, 'en')
          : ((SUBJECT_META_BY_ID[cid] && SUBJECT_META_BY_ID[cid].examMode) || 'en');
      } else if (typeof SubjectRegistry !== 'undefined') {
        mode = SubjectRegistry.resolveExamMode(mode, mode);
      }
      const mappedCid = typeof SubjectRegistry !== 'undefined'
        ? SubjectRegistry.resolveId(mode, 3)
        : (MODE_TO_CURR_ID[mode] || 3);
      return {
        view: 'exams',
        portal: 'exams',
        subjectId: mappedCid,
        mode,
        subtab: src.subtab || 'past-exams',
        examId: src.examId || null
      };
    }
    if (view === 'settings') {
      return { view: 'settings', portal: null, subjectId: null, mode: null, subtab: null, examId: null };
    }
    return { view: 'home', portal: null, subjectId: null, mode: null, subtab: null, examId: null };
  }

  function routesEqual(a, b) {
    if (!a || !b) return false;
    return a.view === b.view &&
      (a.portal || null) === (b.portal || null) &&
      (a.subjectId || null) === (b.subjectId || null) &&
      (a.mode || null) === (b.mode || null) &&
      (a.subtab || null) === (b.subtab || null) &&
      (a.examId || null) === (b.examId || null);
  }

  function routeToHash(route) {
    const r = normalizeRoute(route);
    if (r.view === 'portal') return `#/portal/${r.portal}`;
    if (r.view === 'study') return `#/study/${r.subjectId || 3}`;
    if (r.view === 'grammar') return `#/grammar/${r.mode || 'en'}`;
    if (r.view === 'exams') return `#/exams/${r.mode || 'en'}`;
    if (r.view === 'settings') return '#/settings';
    return '#/';
  }

  function parseHashToRoute(hashStr) {
    const raw = String(hashStr || '').trim();
    if (!raw || raw === '#' || raw === '#/' || raw === '#dashboard' || raw === '#curriculums') {
      return normalizeRoute({ view: 'home' });
    }
    // دعم اختصارات manifest.json القديمة
    if (raw === '#study') return normalizeRoute({ view: 'portal', portal: 'study' });
    if (raw === '#grammar') return normalizeRoute({ view: 'portal', portal: 'grammar' });
    if (raw === '#exams') return normalizeRoute({ view: 'portal', portal: 'exams' });
    if (raw === '#library') return normalizeRoute({ view: 'portal', portal: 'library' });
    if (raw === '#settings') return normalizeRoute({ view: 'settings' });

    const cleaned = raw.replace(/^#\/?/, '');
    const parts = cleaned.split('/').filter(Boolean);
    if (parts[0] === 'portal' && PORTAL_CONFIG[parts[1]]) {
      return normalizeRoute({ view: 'portal', portal: parts[1] });
    }
    if (parts[0] === 'study') {
      const sid = Number(parts[1]);
      if (sid) return normalizeRoute({ view: 'study', subjectId: sid });
      return normalizeRoute({ view: 'portal', portal: 'study' });
    }
    if (parts[0] === 'grammar') {
      if (parts[1]) return normalizeRoute({ view: 'grammar', mode: parts[1] });
      return normalizeRoute({ view: 'portal', portal: 'grammar' });
    }
    if (parts[0] === 'exams') {
      if (parts[1]) return normalizeRoute({ view: 'exams', mode: parts[1] });
      return normalizeRoute({ view: 'portal', portal: 'exams' });
    }
    if (parts[0] === 'settings') {
      return normalizeRoute({ view: 'settings' });
    }
    return normalizeRoute({ view: 'home' });
  }

  function getOpenModalCloser() {
    const modalCloseMap = [
      ['gradeWelcomeModal', () => window.OfflineManager && window.OfflineManager.closeWelcome()],
      ['offlineBooksModal', () => window.OfflineManager && window.OfflineManager.close()],
      ['reportErrorModal', () => window.StudentSafety && window.StudentSafety.closeReport()],
      ['flashcardsModal', () => typeof closeFlashcardsModal === 'function' && closeFlashcardsModal()],
      ['diagramViewerModal', () => typeof closeDiagramViewerModal === 'function' && closeDiagramViewerModal()],
      ['diagramsGalleryModal', () => typeof closeDiagramsGalleryModal === 'function' && closeDiagramsGalleryModal()],
      ['chapterReviewsModal', () => typeof closeChapterReviewsModal === 'function' && closeChapterReviewsModal()],
      ['bookPageModal', () => typeof closeBookPageModal === 'function' && closeBookPageModal()],
      ['globalSearchModal', () => typeof closeGlobalSearchModal === 'function' && closeGlobalSearchModal()],
      ['reportsCenterModal', () => typeof closeReportsCenterModal === 'function' && closeReportsCenterModal()],
      ['voiceStudioModal', () => typeof closeVoiceStudioModal === 'function' && closeVoiceStudioModal()],
      ['addCurriculumModal', () => typeof closeAddModal === 'function' && closeAddModal()],
      ['whatsNewModal', () => typeof closeWhatsNewModal === 'function' && closeWhatsNewModal()]
    ];
    for (const [id, closeFn] of modalCloseMap) {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) {
        return closeFn;
      }
    }
    return null;
  }

  function getSubjectDisplayLabel(currId, mode) {
    if (currId && SUBJECT_META_BY_ID[Number(currId)]) {
      return `${SUBJECT_META_BY_ID[Number(currId)].icon} ${SUBJECT_META_BY_ID[Number(currId)].label}`;
    }
    if (typeof appData === 'object' && appData && Array.isArray(appData.curriculums)) {
      const custom = appData.curriculums.find(c => c && Number(c.id) === Number(currId));
      if (custom) return `📘 ${custom.subject || custom.name}`;
    }
    if (mode && MODE_TO_CURR_ID[mode]) {
      const meta = SUBJECT_META_BY_ID[MODE_TO_CURR_ID[mode]];
      if (meta) {
        return mode === 'ar' ? '📚 اللغة العربية (الجزآن)' : `${meta.icon} ${meta.label}`;
      }
    }
    return '📘 المنهج المختار';
  }

  const NavManager = {
    state: normalizeRoute({ view: 'home' }),
    stack: [{ ...normalizeRoute({ view: 'home' }), scrollY: 0 }],
    isApplyingRoute: false,
    _pendingPopFallbackTimer: null,
    PORTAL_CONFIG,
    getPortalConfig: buildPortalConfig,
    SUBJECT_META_BY_ID,
    MODE_TO_CURR_ID,

    init() {
      const initialRoute = parseHashToRoute(window.location.hash);
      this.state = { ...initialRoute };
      this.stack = [{ ...initialRoute, scrollY: 0 }];
      try {
        history.replaceState({ navIndex: 0, route: initialRoute }, '', routeToHash(initialRoute));
      } catch (_) {}

      window.addEventListener('popstate', (event) => {
        if (this._pendingPopFallbackTimer) {
          clearTimeout(this._pendingPopFallbackTimer);
          this._pendingPopFallbackTimer = null;
        }
        const closeModalFn = getOpenModalCloser();
        if (closeModalFn) {
          closeModalFn();
        }
        const targetRoute = (event.state && event.state.route)
          ? normalizeRoute(event.state.route)
          : parseHashToRoute(window.location.hash);

        let restoredScroll = 0;
        if (this.stack.length > 1) {
          this.stack.pop();
          const top = this.stack[this.stack.length - 1];
          if (top) restoredScroll = Number(top.scrollY) || 0;
        } else {
          this.stack = [{ ...targetRoute, scrollY: 0 }];
        }
        this.applyRoute(targetRoute, {
          fromPopState: true,
          restoreScroll: true,
          scrollY: restoredScroll
        });
      });

      this.applyRoute(initialRoute, { fromPopState: true, skipScroll: true });
    },

    rememberSubject(portalId, value) {
      if (!portalId || value === undefined || value === null) return;
      const store = window.StorageService;
      if (store) {
        const map = store.getJSON(LAST_PORTAL_SUBJECTS_KEY, {}) || {};
        map[portalId] = value;
        store.setJSON(LAST_PORTAL_SUBJECTS_KEY, map);
      } else if (typeof lsGetJSON === 'function' && typeof lsSetJSON === 'function') {
        const map = lsGetJSON(LAST_PORTAL_SUBJECTS_KEY, {}) || {};
        map[portalId] = value;
        lsSetJSON(LAST_PORTAL_SUBJECTS_KEY, map);
      }
    },

    getRememberedSubject(portalId) {
      const store = window.StorageService;
      const map = store
        ? store.getJSON(LAST_PORTAL_SUBJECTS_KEY, null)
        : (typeof lsGetJSON === 'function' ? lsGetJSON(LAST_PORTAL_SUBJECTS_KEY, null) : null);
      return (map && map[portalId] !== undefined) ? map[portalId] : null;
    },

    navigate(nextRoute, options = {}) {
      const normalized = normalizeRoute(nextRoute);
      if (this.isApplyingRoute) return Promise.resolve();
      if (!options.force && routesEqual(this.state, normalized)) {
        this.syncNavigationUI();
        return Promise.resolve();
      }

      if (this.stack.length > 0) {
        this.stack[this.stack.length - 1].scrollY = window.scrollY || 0;
      }

      if (!options.fromPopState) {
        if (options.replace) {
          this.stack[Math.max(0, this.stack.length - 1)] = { ...normalized, scrollY: 0 };
          try {
            history.replaceState({ navIndex: this.stack.length - 1, route: normalized }, '', routeToHash(normalized));
          } catch (_) {}
        } else {
          this.stack.push({ ...normalized, scrollY: 0 });
          if (this.stack.length > MAX_STACK_LENGTH) {
            this.stack.shift();
          }
          try {
            history.pushState({ navIndex: this.stack.length - 1, route: normalized }, '', routeToHash(normalized));
          } catch (_) {}
        }
      }

      return this.applyRoute(normalized, options);
    },

    openPortal(portalId) {
      const pid = PORTAL_CONFIG[portalId] ? portalId : 'study';
      if (this.state.view === 'portal' && this.state.portal === pid) {
        return this.goHome();
      }
      return this.navigate({ view: 'portal', portal: pid });
    },

    goBack() {
      const closeModalFn = getOpenModalCloser();
      if (closeModalFn) {
        closeModalFn();
        this.syncNavigationUI();
        return;
      }

      if (typeof window.A11yManager === 'object' && window.A11yManager &&
          typeof window.A11yManager.hasOpenMobileDrawer === 'function' &&
          window.A11yManager.hasOpenMobileDrawer()) {
        if (typeof closeMobileStudyDrawers === 'function') closeMobileStudyDrawers(true);
        return;
      }

      if (this.stack.length > 1) {
        const prevIdx = this.stack.length - 2;
        const expectedPrev = this.stack[prevIdx];
        let poppedViaEvent = false;
        const onPopOnce = () => { poppedViaEvent = true; };
        window.addEventListener('popstate', onPopOnce, { once: true });
        try {
          history.back();
        } catch (_) {}
        this._pendingPopFallbackTimer = setTimeout(() => {
          this._pendingPopFallbackTimer = null;
          window.removeEventListener('popstate', onPopOnce);
          if (!poppedViaEvent && this.stack.length > 1) {
            this.stack.pop();
            const top = this.stack[this.stack.length - 1] || normalizeRoute({ view: 'home' });
            this.applyRoute(top, {
              fromPopState: true,
              restoreScroll: true,
              scrollY: Number(top.scrollY) || 0
            });
          } else if (poppedViaEvent && expectedPrev) {
            this.syncNavigationUI();
          }
        }, 90);
        return;
      }

      if (this.state.view === 'study' || this.state.view === 'grammar' || this.state.view === 'exams') {
        this.navigate({ view: 'portal', portal: this.state.view }, { replace: true });
      } else if (this.state.view !== 'home') {
        this.goHome({ replace: true });
      }
    },

    goHome(options = {}) {
      const closeModalFn = getOpenModalCloser();
      if (closeModalFn) closeModalFn();
      if (options.clearResume && typeof clearLastResumeState === 'function') {
        clearLastResumeState();
      }
      if (typeof resetHomeToNeutralState === 'function') {
        resetHomeToNeutralState();
      }
      return this.navigate({ view: 'home' }, options);
    },

    async applyRoute(route, options = {}) {
      const r = normalizeRoute(route);
      this.isApplyingRoute = true;
      this.state = { ...r };

      try {
        if (r.view === 'home') {
          window.activeVisualPortal = null;
          if (typeof resetHomeToNeutralState === 'function') {
            resetHomeToNeutralState();
          }
          if (typeof switchTab === 'function') {
            await switchTab('dashboard', { skipNavSync: true, skipScroll: true });
          }
          if (typeof renderPortalStage === 'function') renderPortalStage(null);
        } else if (r.view === 'portal') {
          window.activeVisualPortal = r.portal;
          if (typeof audioPlayer !== 'undefined' && typeof audioPlayer.stop === 'function') {
            audioPlayer.stop();
          }
          if (typeof switchTab === 'function') {
            await switchTab('dashboard', { skipNavSync: true, preserveDashboardSelection: true, skipScroll: true });
          }
          if (typeof renderPortalStage === 'function') renderPortalStage(r.portal);
        } else if (r.view === 'study') {
          window.activeVisualPortal = null;
          const sid = Number(r.subjectId) || 3;
          const targetGrade = (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.getGradeIdForCurr === 'function')
            ? SubjectRegistry.getGradeIdForCurr(sid)
            : 'g8';
          if (typeof appData === 'object' && appData) {
            if (appData.gradeId !== targetGrade) {
              appData.gradeId = targetGrade;
              if (typeof populateSubjectDerivedUI === 'function') populateSubjectDerivedUI(targetGrade);
              if (typeof renderGradeSwitcherUI === 'function') renderGradeSwitcherUI();
              if (typeof populateStudyCurriculumSelect === 'function') populateStudyCurriculumSelect();
            }
            if (Number(appData.currentCurriculumId) !== sid) {
              appData.currentLessonId = null;
            }
            appData.currentCurriculumId = sid;
            if (typeof saveData === 'function') saveData();
          }
          this.rememberSubject(`study_${targetGrade}`, sid);
          this.rememberSubject('study', sid);
          if (typeof switchTab === 'function') {
            await switchTab('study', { skipNavSync: true, skipScroll: true });
          }
          if (typeof renderStudySubjectTools === 'function') {
            renderStudySubjectTools(sid);
          }
        } else if (r.view === 'grammar') {
          window.activeVisualPortal = null;
          const mode = r.mode || 'en';
          const mappedCid = (typeof SubjectRegistry !== 'undefined') ? SubjectRegistry.resolveId(mode, 3) : (MODE_TO_CURR_ID[mode] || 3);
          const targetGrade = (typeof SubjectRegistry !== 'undefined') ? SubjectRegistry.getGradeIdForCurr(mappedCid) : 'g8';
          if (typeof appData === 'object' && appData && appData.gradeId !== targetGrade) {
            appData.gradeId = targetGrade;
            if (typeof populateSubjectDerivedUI === 'function') populateSubjectDerivedUI(targetGrade);
            if (typeof renderGradeSwitcherUI === 'function') renderGradeSwitcherUI();
          }
          this.rememberSubject(`grammar_${targetGrade}`, mode);
          this.rememberSubject('grammar', mode);
          if (typeof switchTab === 'function') {
            await switchTab('grammar', { skipNavSync: true, skipGrammarRender: true, skipScroll: true });
          }
          if (typeof setGrammarSubjectMode === 'function') {
            await setGrammarSubjectMode(mode, {
              skipNavSync: true,
              initialSearch: options.initialSearch || '',
              currId: options.currId || null
            });
          }
        } else if (r.view === 'exams') {
          window.activeVisualPortal = null;
          const mode = r.mode || 'en';
          const mappedCid = (typeof SubjectRegistry !== 'undefined') ? SubjectRegistry.resolveId(mode, 3) : (MODE_TO_CURR_ID[mode] || 3);
          const targetGrade = (typeof SubjectRegistry !== 'undefined') ? SubjectRegistry.getGradeIdForCurr(mappedCid) : 'g8';
          if (typeof appData === 'object' && appData && appData.gradeId !== targetGrade) {
            appData.gradeId = targetGrade;
            if (typeof populateSubjectDerivedUI === 'function') populateSubjectDerivedUI(targetGrade);
            if (typeof renderGradeSwitcherUI === 'function') renderGradeSwitcherUI();
          }
          this.rememberSubject(`exams_${targetGrade}`, mode);
          this.rememberSubject('exams', mode);
          if (typeof switchTab === 'function') {
            await switchTab('exams', { skipNavSync: true, skipExamsRender: true, skipScroll: true });
          }
          if (typeof setExamSubjectMode === 'function') {
            await setExamSubjectMode(mode, false, r.examId || null, { skipNavSync: true });
          }
          if (r.subtab && typeof switchExamSubtab === 'function') {
            await switchExamSubtab(r.subtab, Boolean(options.skipSubtabAutoLoad), { skipNavSync: true });
          }
        } else if (r.view === 'settings') {
          window.activeVisualPortal = null;
          if (typeof switchTab === 'function') {
            await switchTab('settings', { skipNavSync: true, skipScroll: true });
          }
        }
      } finally {
        this.isApplyingRoute = false;
        this.syncNavigationUI();
        if (options.restoreScroll) {
          const y = Number(options.scrollY) || 0;
          requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'auto' }));
        } else if (!options.skipScroll) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    },

    syncNavigationUI() {
      const r = this.state;
      const isHome = (r.view === 'home');
      const isFocused = (r.view === 'study' || r.view === 'grammar' || r.view === 'exams');

      document.body.classList.toggle('portal-focus-active', isFocused);
      document.body.classList.toggle('portal-stage-expanded', r.view === 'portal');
      document.body.dataset.navView = r.view;

      // زر الرجوع في الترويسة وشريط الجوال
      const headerBackBtn = document.getElementById('globalBackBtn');
      if (headerBackBtn) {
        headerBackBtn.classList.toggle('hidden', isHome);
      }
      const headerHomeBtn = document.getElementById('globalHomeBtn');
      if (headerHomeBtn) {
        headerHomeBtn.classList.toggle('active', isHome);
        headerHomeBtn.setAttribute('aria-pressed', isHome ? 'true' : 'false');
      }
      const mobileBackBtn = document.getElementById('mobileBackBtn');
      if (mobileBackBtn) {
        mobileBackBtn.disabled = isHome;
        mobileBackBtn.classList.toggle('is-disabled', isHome);
      }

      // إبراز أزرار البوابات السريعة في الترويسة
      document.querySelectorAll('.header-quick-portal-btn').forEach(btn => {
        const p = btn.getAttribute('data-portal');
        const active = (r.portal && r.portal === p) || (r.view === p);
        btn.classList.toggle('active', Boolean(active));
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      // تحديث شريط التنقل السفلي للجوال
      document.querySelectorAll('#mobileBottomNav .mobile-bottom-btn[data-mobile-view]').forEach(btn => {
        const mv = btn.getAttribute('data-mobile-view');
        const matched = (mv === 'home' && isHome) ||
          (mv === 'grammar' && (r.view === 'grammar' || r.portal === 'grammar')) ||
          (mv === 'exams' && (r.view === 'exams' || r.portal === 'exams'));
        btn.classList.toggle('active', Boolean(matched));
        if (matched) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
      });

      // شريط السياق العلوي (يظهر في وضع التركيز للمادة فقط دون تكرار أزرار الترويسة)
      const contextBar = document.getElementById('globalContextNavBar');
      if (contextBar) {
        contextBar.classList.toggle('hidden', !isFocused);
      }
      if (!isFocused) return;

      // الصورة المصغرة للبوابة الحالية في شريط السياق
      const activeGradeId = getActiveGradeId();
      const activeGradeDef = (typeof GradeRegistry !== 'undefined' && GradeRegistry.getById) ? GradeRegistry.getById(activeGradeId) : null;
      const thumbEl = document.getElementById('contextPortalThumb');
      const portalKey = r.portal || (r.view === 'settings' ? null : r.view);
      const portalMetaMap = buildPortalConfig(activeGradeId);
      const portalMeta = portalKey ? portalMetaMap[portalKey] : null;
      if (thumbEl) {
        if (portalMeta) {
          thumbEl.src = portalMeta.img;
          thumbEl.alt = portalMeta.title;
          thumbEl.classList.remove('hidden');
        } else {
          thumbEl.classList.add('hidden');
        }
      }

      // مسار التنقل القابل للنقر (Breadcrumb) مع شارة الصف النشط
      const bcEl = document.getElementById('contextBreadcrumb');
      if (bcEl) {
        const crumbs = [];
        if (activeGradeDef) {
          crumbs.push(`<button type="button" class="ctx-crumb-link ctx-grade-pill" data-action="go-home-nav" title="العودة لتبديل الصف الدراسي">${activeGradeDef.icon} ${activeGradeDef.label}</button>`);
          crumbs.push(`<span class="ctx-crumb-sep" aria-hidden="true">‹</span>`);
        }
        if (portalMeta) {
          crumbs.push(`<button type="button" class="ctx-crumb-link" data-action="open-visual-portal" data-arg="${portalMeta.id}">${portalMeta.icon} ${portalMeta.title}</button>`);
          crumbs.push(`<span class="ctx-crumb-sep" aria-hidden="true">‹</span>`);
        }
        crumbs.push(`<span class="ctx-crumb-current">${getSubjectDisplayLabel(r.subjectId, r.mode)}</span>`);
        bcEl.innerHTML = crumbs.join('');
      }

      // مبدّل المادة السريع (مقيد بمواد الصف النشط)
      const switcherWrap = document.getElementById('contextSubjectSwitcherWrap');
      const switcher = document.getElementById('contextSubjectSwitcher');
      if (switcherWrap && switcher) {
        if (isFocused) {
          switcherWrap.classList.remove('hidden');
          const gSubs = getGradeSubjects(activeGradeId);
          const gGroups = getGradeGroups(activeGradeId);
          if (r.view === 'study') {
            const currs = (typeof appData === 'object' && appData && Array.isArray(appData.curriculums)) ? appData.curriculums : [];
            const customCurrs = currs.filter(c => c && typeof BUILTIN_CURRICULUM_IDS !== 'undefined' && !BUILTIN_CURRICULUM_IDS.has(Number(c.id)) && Number(c.id) !== 1);
            const builtInOpts = gSubs.map(s => `<option value="${s.id}">${s.icon} ${s.navLabel || s.shortName}</option>`);
            const customOpts = customCurrs.map(c => `<option value="${Number(c.id)}">📘 ${typeof escapeHtml === 'function' ? escapeHtml(c.name) : c.name}</option>`);
            switcher.innerHTML = builtInOpts.concat(customOpts).join('');
            switcher.value = String(r.subjectId || (gSubs[0] ? gSubs[0].id : 3));
          } else if (r.view === 'grammar') {
            switcher.innerHTML = gGroups.map(s => `<option value="${s.grammarMode}">${(s.grammar && s.grammar.switcherLabel) || s.shortName}</option>`).join('');
            switcher.value = r.mode || (gGroups[0] ? gGroups[0].grammarMode : 'en');
          } else if (r.view === 'exams') {
            switcher.innerHTML = gGroups.map(s => `<option value="${s.examMode}">${(s.exams && s.exams.switcherLabel) || s.shortName}</option>`).join('');
            switcher.value = r.mode || (gGroups[0] ? gGroups[0].examMode : 'en');
          }
        } else {
          switcherWrap.classList.add('hidden');
        }
      }

      // روابط عرضية سريعة بين المذاكرة والقواعد والامتحانات والكتاب/الأطلس لنفس المادة
      const crossEl = document.getElementById('contextCrossLinks');
      if (crossEl) {
        if (isFocused) {
          const cid = Number(r.subjectId || MODE_TO_CURR_ID[r.mode] || 3);
          const reg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(cid) : null;
          const meta = SUBJECT_META_BY_ID[cid] || SUBJECT_META_BY_ID[3];
          const links = [];
          if (r.view !== 'study') {
            links.push(`<button type="button" class="ctx-cross-pill" data-action="open-subject-tab" data-arg="${cid}" title="الانتقال إلى قاعة المذاكرة لهذه المادة">📖 قاعة المذاكرة</button>`);
          }
          if (r.view !== 'grammar' && meta) {
            links.push(`<button type="button" class="ctx-cross-pill" data-action="nav-grammar" data-arg="${meta.grammarMode}" title="فتح قواعد ومفاهيم هذه المادة">💡 القواعد والمفاهيم</button>`);
          }
          if (r.view !== 'exams' && meta) {
            links.push(`<button type="button" class="ctx-cross-pill" data-action="nav-exams" data-arg="${meta.examMode}" title="فتح امتحانات هذه المادة">📝 الامتحانات</button>`);
          }
          if (meta) {
            links.push(`<button type="button" class="ctx-cross-pill" data-action="open-flashcards" data-curr-id="${cid}" title="فتح بطاقات المراجعة الذكية لهذه المادة">🗂️ بطاقات المادة</button>`);
            if (reg && reg.hasScannedPages === false) {
              links.push(`<button type="button" class="ctx-cross-pill" data-action="open-diagrams-gallery" data-subject="${reg.key}" title="فتح أطلس الرسوم التوضيحية المتجهية">🎨 الرسوم التوضيحية</button>`);
            } else {
              links.push(`<button type="button" class="ctx-cross-pill" data-action="open-digital-library-reader" data-curr-id="${cid}" data-page="${meta.bookPage}" data-book-type="${meta.bookType}" title="تصفح الكتاب المصور الأصلي">📚 الكتاب المصور</button>`);
            }
          }
          crossEl.innerHTML = links.join('');
          crossEl.classList.remove('hidden');
        } else {
          crossEl.innerHTML = '';
          crossEl.classList.add('hidden');
        }
      }
    }
  };

  window.NavManager = NavManager;
  window.goBackNav = function () { return NavManager.goBack(); };
  window.goHomeNav = function () { return NavManager.goHome({ clearResume: true }); };
  window.openVisualPortal = function (portalId) { return NavManager.openPortal(portalId); };
  window.onContextSubjectSwitcherChange = function (val) {
    const view = NavManager.state.view;
    if (view === 'study') {
      const sid = Number(val) || 3;
      if (typeof openSubjectTab === 'function') openSubjectTab(sid);
    } else if (view === 'grammar') {
      NavManager.navigate({ view: 'grammar', mode: String(val || 'en') });
    } else if (view === 'exams') {
      NavManager.navigate({ view: 'exams', mode: String(val || 'en') });
    }
  };
})();
