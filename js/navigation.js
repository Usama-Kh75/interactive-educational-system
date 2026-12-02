// =========================================================================
// محرك التنقل الموحّد، سجل التاريخ، الروابط العميقة، وشريط السياق
// إعداد المهندس أسامة خليل هاشم - الإصدار v6.1.0
// =========================================================================

(function () {
  const LAST_PORTAL_SUBJECTS_KEY = 'interactive_edu_last_portal_subjects';
  const MAX_STACK_LENGTH = 40;

  const PORTAL_CONFIG = {
    study: {
      id: 'study',
      title: 'بيئة تعليمية',
      shortTitle: 'المناهج والدروس',
      badge: '9 كتب • 347 درساً',
      img: './book_images/atmosphere_classroom.jpeg',
      accent: '#4f46e5',
      icon: '🎓',
      instruction: 'اختر الكتاب أو المادة الدراسية للدخول في وضع المذاكرة المركّزة'
    },
    grammar: {
      id: 'grammar',
      title: 'بنك القواعد',
      shortTitle: 'القواعد والمفاهيم',
      badge: '181 قاعدة • 8 مواد',
      img: './book_images/atmosphere_library.jpeg',
      accent: '#059669',
      icon: '💡',
      instruction: 'اختر المادة لاستعراض قواعدها وقوانينها ومفاهيمها في وضع تركيز صافٍ'
    },
    exams: {
      id: 'exams',
      title: 'مركز الامتحانات',
      shortTitle: 'الامتحانات والتدريب',
      badge: '26 نموذجاً • 640 سؤالاً',
      img: './book_images/atmosphere_exam.jpeg',
      accent: '#d97706',
      icon: '📝',
      instruction: 'اختر المادة للتدرب على نماذجها الوزارية والشهرية واختباراتها التفاعلية'
    },
    library: {
      id: 'library',
      title: 'المكتبة الرقمية',
      shortTitle: 'المكتبة المصوّرة',
      badge: '9 كتب • 1,251 صفحة',
      img: './book_images/atmosphere_digital_library.jpeg',
      accent: '#0284c7',
      icon: '📖',
      instruction: 'اختر الكتاب المدرسي لفتح صفحاته الأصلية عالية الدقة مع التكبير والاستماع'
    }
  };

  const SUBJECT_META_BY_ID = {
    3: { id: 3, icon: '📘', label: 'اللغة الإنجليزية', grammarMode: 'en', examMode: 'en', bookPage: 4, bookType: 'student' },
    4: { id: 4, icon: '📙', label: 'اللغة العربية (الجزء 1)', grammarMode: 'ar', examMode: 'ar', bookPage: 1, bookType: 'student' },
    5: { id: 5, icon: '📗', label: 'اللغة العربية (الجزء 2)', grammarMode: 'ar', examMode: 'ar', bookPage: 1, bookType: 'student' },
    6: { id: 6, icon: '🕌', label: 'التربية الإسلامية', grammarMode: 'is', examMode: 'is', bookPage: 4, bookType: 'student' },
    7: { id: 7, icon: '⚛️', label: 'الفيزياء', grammarMode: 'phy', examMode: 'phy', bookPage: 5, bookType: 'student' },
    8: { id: 8, icon: '📐', label: 'الرياضيات', grammarMode: 'math', examMode: 'math', bookPage: 4, bookType: 'student' },
    9: { id: 9, icon: '🌍', label: 'الاجتماعيات', grammarMode: 'social', examMode: 'soc', bookPage: 4, bookType: 'student' },
    10: { id: 10, icon: '🧪', label: 'الكيمياء', grammarMode: 'chem', examMode: 'chem', bookPage: 5, bookType: 'student' },
    11: { id: 11, icon: '🧬', label: 'علم الأحياء', grammarMode: 'bio', examMode: 'bio', bookPage: 4, bookType: 'student' }
  };

  const MODE_TO_CURR_ID = {
    en: 3,
    ar: 4,
    is: 6,
    phy: 7,
    math: 8,
    social: 9,
    soc: 9,
    chem: 10,
    chemistry: 10,
    bio: 11,
    biology: 11
  };

  const GRAMMAR_SUBJECT_OPTIONS = [
    { mode: 'en', currId: 3, label: '📘 اللغة الإنجليزية (43)' },
    { mode: 'ar', currId: 4, label: '📙 اللغة العربية (18)' },
    { mode: 'is', currId: 6, label: '🕌 التربية الإسلامية (15)' },
    { mode: 'phy', currId: 7, label: '⚛️ الفيزياء (18)' },
    { mode: 'math', currId: 8, label: '📐 الرياضيات (22)' },
    { mode: 'social', currId: 9, label: '🌍 الاجتماعيات (13)' },
    { mode: 'chem', currId: 10, label: '🧪 الكيمياء (24)' },
    { mode: 'bio', currId: 11, label: '🧬 علم الأحياء (28)' }
  ];

  const EXAMS_SUBJECT_OPTIONS = [
    { mode: 'en', currId: 3, label: '📘 اللغة الإنجليزية (5 نماذج)' },
    { mode: 'ar', currId: 4, label: '📙 اللغة العربية (4 نماذج)' },
    { mode: 'is', currId: 6, label: '🕌 التربية الإسلامية (4 نماذج)' },
    { mode: 'phy', currId: 7, label: '⚛️ الفيزياء (5 نماذج)' },
    { mode: 'math', currId: 8, label: '📐 الرياضيات (نموذجان)' },
    { mode: 'soc', currId: 9, label: '🌍 الاجتماعيات (نموذجان)' },
    { mode: 'chem', currId: 10, label: '🧪 الكيمياء (نموذجان)' },
    { mode: 'bio', currId: 11, label: '🧬 علم الأحياء (نموذجان)' }
  ];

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
        mode = (SUBJECT_META_BY_ID[cid] && SUBJECT_META_BY_ID[cid].grammarMode) || 'en';
      }
      if (mode === 'soc') mode = 'social';
      if (mode === 'chemistry') mode = 'chem';
      if (mode === 'biology') mode = 'bio';
      const mappedCid = MODE_TO_CURR_ID[mode] || 3;
      return { view: 'grammar', portal: 'grammar', subjectId: mappedCid, mode, subtab: null, examId: null };
    }
    if (view === 'exams') {
      let mode = src.mode || null;
      if (!mode) {
        const cid = Number(src.subjectId || (typeof appData === 'object' && appData ? appData.currentCurriculumId : 3)) || 3;
        mode = (SUBJECT_META_BY_ID[cid] && SUBJECT_META_BY_ID[cid].examMode) || 'en';
      }
      if (mode === 'social') mode = 'soc';
      if (mode === 'chemistry') mode = 'chem';
      if (mode === 'biology') mode = 'bio';
      const mappedCid = MODE_TO_CURR_ID[mode] || 3;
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
      try {
        const raw = localStorage.getItem(LAST_PORTAL_SUBJECTS_KEY);
        const map = raw ? JSON.parse(raw) : {};
        map[portalId] = value;
        localStorage.setItem(LAST_PORTAL_SUBJECTS_KEY, JSON.stringify(map));
      } catch (_) {}
    },

    getRememberedSubject(portalId) {
      try {
        const raw = localStorage.getItem(LAST_PORTAL_SUBJECTS_KEY);
        if (!raw) return null;
        const map = JSON.parse(raw);
        return (map && map[portalId] !== undefined) ? map[portalId] : null;
      } catch (_) {
        return null;
      }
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
          this.rememberSubject('study', sid);
          if (typeof appData === 'object' && appData) {
            if (Number(appData.currentCurriculumId) !== sid) {
              appData.currentLessonId = null;
            }
            appData.currentCurriculumId = sid;
            if (typeof saveData === 'function') saveData();
          }
          if (typeof switchTab === 'function') {
            await switchTab('study', { skipNavSync: true, skipScroll: true });
          }
          if (typeof renderStudySubjectTools === 'function') {
            renderStudySubjectTools(sid);
          }
        } else if (r.view === 'grammar') {
          window.activeVisualPortal = null;
          const mode = r.mode || 'en';
          this.rememberSubject('grammar', mode);
          if (typeof switchTab === 'function') {
            await switchTab('grammar', { skipNavSync: true, skipGrammarRender: true, skipScroll: true });
          }
          if (typeof setGrammarSubjectMode === 'function') {
            await setGrammarSubjectMode(mode, { skipNavSync: true });
          }
        } else if (r.view === 'exams') {
          window.activeVisualPortal = null;
          const mode = r.mode || 'en';
          this.rememberSubject('exams', mode);
          if (typeof switchTab === 'function') {
            await switchTab('exams', { skipNavSync: true, skipExamsRender: true, skipScroll: true });
          }
          if (typeof setExamSubjectMode === 'function') {
            await setExamSubjectMode(mode, false, r.examId || null, { skipNavSync: true });
          }
          if (r.subtab && typeof switchExamSubtab === 'function') {
            await switchExamSubtab(r.subtab, false, { skipNavSync: true });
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

      // شريط السياق العلوي (يظهر خارج الشاشة الرئيسية)
      const contextBar = document.getElementById('globalContextNavBar');
      if (contextBar) {
        contextBar.classList.toggle('hidden', isHome);
      }
      if (isHome) return;

      // الصورة المصغرة للبوابة الحالية في شريط السياق
      const thumbEl = document.getElementById('contextPortalThumb');
      const portalKey = r.portal || (r.view === 'settings' ? null : r.view);
      const portalMeta = portalKey ? PORTAL_CONFIG[portalKey] : null;
      if (thumbEl) {
        if (portalMeta) {
          thumbEl.src = portalMeta.img;
          thumbEl.alt = portalMeta.title;
          thumbEl.classList.remove('hidden');
        } else {
          thumbEl.classList.add('hidden');
        }
      }

      // مسار التنقل القابل للنقر (Breadcrumb)
      const bcEl = document.getElementById('contextBreadcrumb');
      if (bcEl) {
        const crumbs = [];
        crumbs.push(`<button type="button" class="ctx-crumb-link" onclick="goHomeNav()">🏠 الرئيسية</button>`);
        if (r.view === 'portal' && portalMeta) {
          crumbs.push(`<span class="ctx-crumb-sep" aria-hidden="true">‹</span>`);
          crumbs.push(`<span class="ctx-crumb-current">${portalMeta.icon} ${portalMeta.title}</span>`);
        } else if (isFocused && portalMeta) {
          crumbs.push(`<span class="ctx-crumb-sep" aria-hidden="true">‹</span>`);
          crumbs.push(`<button type="button" class="ctx-crumb-link" onclick="openVisualPortal('${portalMeta.id}')">${portalMeta.icon} ${portalMeta.title}</button>`);
          crumbs.push(`<span class="ctx-crumb-sep" aria-hidden="true">‹</span>`);
          crumbs.push(`<span class="ctx-crumb-current">${getSubjectDisplayLabel(r.subjectId, r.mode)}</span>`);
        } else if (r.view === 'settings') {
          crumbs.push(`<span class="ctx-crumb-sep" aria-hidden="true">‹</span>`);
          crumbs.push(`<span class="ctx-crumb-current">⚙️ الإعدادات والتخصيص</span>`);
        }
        bcEl.innerHTML = crumbs.join('');
      }

      // مبدّل المادة السريع
      const switcherWrap = document.getElementById('contextSubjectSwitcherWrap');
      const switcher = document.getElementById('contextSubjectSwitcher');
      if (switcherWrap && switcher) {
        if (isFocused) {
          switcherWrap.classList.remove('hidden');
          if (r.view === 'study') {
            const currs = (typeof appData === 'object' && appData && Array.isArray(appData.curriculums)) ? appData.curriculums : [];
            const customCurrs = currs.filter(c => c && typeof BUILTIN_CURRICULUM_IDS !== 'undefined' && !BUILTIN_CURRICULUM_IDS.has(Number(c.id)) && Number(c.id) !== 1);
            const builtInOpts = Object.values(SUBJECT_META_BY_ID).map(m => `<option value="${m.id}">${m.icon} ${m.label}</option>`);
            const customOpts = customCurrs.map(c => `<option value="${Number(c.id)}">📘 ${typeof escapeHtml === 'function' ? escapeHtml(c.name) : c.name}</option>`);
            switcher.innerHTML = builtInOpts.concat(customOpts).join('');
            switcher.value = String(r.subjectId || 3);
          } else if (r.view === 'grammar') {
            switcher.innerHTML = GRAMMAR_SUBJECT_OPTIONS.map(o => `<option value="${o.mode}">${o.label}</option>`).join('');
            switcher.value = r.mode || 'en';
          } else if (r.view === 'exams') {
            switcher.innerHTML = EXAMS_SUBJECT_OPTIONS.map(o => `<option value="${o.mode}">${o.label}</option>`).join('');
            switcher.value = r.mode || 'en';
          }
        } else {
          switcherWrap.classList.add('hidden');
        }
      }

      // روابط عرضية سريعة بين المذاكرة والقواعد والامتحانات والكتاب لنفس المادة
      const crossEl = document.getElementById('contextCrossLinks');
      if (crossEl) {
        if (isFocused) {
          const cid = Number(r.subjectId || MODE_TO_CURR_ID[r.mode] || 3);
          const meta = SUBJECT_META_BY_ID[cid] || SUBJECT_META_BY_ID[3];
          const links = [];
          if (r.view !== 'study') {
            links.push(`<button type="button" class="ctx-cross-pill" onclick="openSubjectTab(${cid})" title="الانتقال إلى قاعة المذاكرة لهذه المادة">📖 قاعة المذاكرة</button>`);
          }
          if (r.view !== 'grammar' && meta) {
            links.push(`<button type="button" class="ctx-cross-pill" onclick="NavManager.navigate({ view: 'grammar', mode: '${meta.grammarMode}' })" title="فتح قواعد ومفاهيم هذه المادة">💡 القواعد</button>`);
          }
          if (r.view !== 'exams' && meta) {
            links.push(`<button type="button" class="ctx-cross-pill" onclick="NavManager.navigate({ view: 'exams', mode: '${meta.examMode}' })" title="فتح امتحانات هذه المادة">📝 الامتحانات</button>`);
          }
          if (meta) {
            links.push(`<button type="button" class="ctx-cross-pill" onclick="openDigitalLibraryReader(${cid}, ${meta.bookPage}, '${meta.bookType}')" title="تصفح الكتاب المصور الأصلي">📚 الكتاب المصور</button>`);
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
  window.goHomeNav = function () { return NavManager.goHome(); };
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
