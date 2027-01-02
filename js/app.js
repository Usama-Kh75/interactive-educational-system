// =========================================================================
// نقطة التشغيل الرئيسية، إدارة الحالة، التنقل، التحديثات الحية، والنسخ الاحتياطي
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

window.LOCAL_BACKEND_AVAILABLE = false;

// مزامنة شارات وأرقام الإصدار عبر شاشات ومخرجات النظام بالكامل
function syncSystemVersionBadges(verLabel = CURRENT_VERSION_LABEL) {
  const headerBadge = document.getElementById('headerVersionBadge');
  if (headerBadge) headerBadge.innerText = `${verLabel} ✨`;
  const modalTitle = document.getElementById('whatsNewModalTitle');
  if (modalTitle) modalTitle.innerText = `ما الجديد في الإصدار ${verLabel}؟`;
  const modalBadge = document.getElementById('whatsNewModalVersionBadge');
  if (modalBadge) modalBadge.innerText = verLabel;
}

// ربط فصول المنهج المحمّل كسولاً بكائن المنهج داخل appData.curriculums
function hydrateCurriculumChapters(currId) {
  const id = Number(currId);
  const idsToHydrate = (id === 4 || id === 5) ? [4, 5] : [id];
  idsToHydrate.forEach(targetId => {
    const meta = (BUILTIN_CURRICULA_META || []).find(m => m.id === targetId);
    if (!meta) return;
    const loadedChapters = window[meta.globalKey];
    if (!Array.isArray(loadedChapters) || loadedChapters.length === 0) return;
    const existing = (appData.curriculums || []).find(c => c && Number(c.id) === targetId);
    if (existing) {
      existing.chapters = loadedChapters;
    }
  });
}

// الدالة المساعدة لاسترجاع فصول المنهج النشط بذكاء ودقة
function getCurriculumChapters(currOrId) {
  const id = Number(typeof currOrId === 'object' ? (currOrId ? currOrId.id : null) : currOrId);
  const curr = (typeof currOrId === 'object' && currOrId) ? currOrId : (appData.curriculums || []).find(c => c.id === id);
  if (curr && Array.isArray(curr.chapters) && curr.chapters.length > 0) return curr.chapters;
  const reg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(id) : null;
  if (reg && reg.globalKey) return window[reg.globalKey] || [];
  return window.CURRICULUM_DATA || [];
}

// بناء وضمان وجود المناهج التسعة المعتمدة باستخدام السجل التعريفي الخفيف (بدون إجبار تحميل البيانات مسبقاً)
function ensureDefaultEnglishCurriculum() {
  if (Array.isArray(appData.curriculums)) {
    appData.curriculums = appData.curriculums.filter(c => {
      if (!c) return false;
      if (c.id === 1) return false;
      const nameStr = (c.name || '').toString();
      const subjStr = (c.subject || '').toString();
      if (nameStr.includes('دليل وثيقة') || nameStr.includes('وثيقة النظام') || nameStr.includes('هندسة النظم')) return false;
      if (subjStr.includes('هندسة النظم') || subjStr.includes('وثيقة')) return false;
      return true;
    });
  } else {
    appData.curriculums = [];
  }

  (BUILTIN_CURRICULA_META || []).forEach(meta => {
    const loadedChapters = window[meta.globalKey] || [];
    const baseRecord = {
      id: meta.id,
      name: meta.name,
      subject: meta.subject,
      grade: meta.grade,
      status: meta.status,
      image_folder: meta.image_folder,
      description: meta.description,
      metaChaptersCount: meta.metaChaptersCount,
      metaLessonsCount: meta.metaLessonsCount,
      metaRulesCount: meta.metaRulesCount,
      metaQuizQuestionsCount: meta.metaQuizQuestionsCount
    };

    const existingIdx = appData.curriculums.findIndex(c => c && Number(c.id) === meta.id);
    if (existingIdx >= 0) {
      const prevChapters = appData.curriculums[existingIdx].chapters || [];
      appData.curriculums[existingIdx] = {
        ...appData.curriculums[existingIdx],
        ...baseRecord,
        id: meta.id,
        chapters: loadedChapters.length > 0 ? loadedChapters : prevChapters
      };
    } else {
      appData.curriculums.push({
        ...baseRecord,
        chapters: loadedChapters
      });
    }
  });

  if (!appData.currentCurriculumId || !(appData.curriculums || []).some(c => Number(c.id) === Number(appData.currentCurriculumId))) {
    appData.currentCurriculumId = 3;
  }
  saveData();
}

function saveData() {
  try {
    const customCurriculums = (appData.curriculums || []).filter(c =>
      c && !BUILTIN_CURRICULUM_IDS.has(Number(c.id)) && Number(c.id) !== 1
    );
    const activeGradeId = (typeof GradeRegistry !== 'undefined' && GradeRegistry.getActiveId)
      ? GradeRegistry.getActiveId()
      : (appData.gradeId || 'g8');
    const lastByGrade = (appData.lastByGrade && typeof appData.lastByGrade === 'object' && !Array.isArray(appData.lastByGrade))
      ? { ...appData.lastByGrade }
      : {};
    if (appData.currentCurriculumId) {
      lastByGrade[activeGradeId] = {
        currId: Number(appData.currentCurriculumId),
        lessonId: appData.currentLessonId || null
      };
    }
    appData.gradeId = activeGradeId;
    appData.lastByGrade = lastByGrade;
    const compactState = {
      gradeId: activeGradeId,
      lastByGrade,
      currentCurriculumId: appData.currentCurriculumId || 3,
      currentLessonId: appData.currentLessonId || null,
      customCurriculums
    };
    if (window.StorageService) {
      window.StorageService.setJSON(STORAGE_KEY, compactState);
    } else {
      lsSetJSON(STORAGE_KEY, compactState);
    }
  } catch (e) {
    console.error('Save error', e);
  }
}

function setActiveGrade(nextGradeId, options = {}) {
  const targetId = String(nextGradeId || '').trim();
  const gradeDef = (typeof GradeRegistry !== 'undefined' && GradeRegistry.getById)
    ? GradeRegistry.getById(targetId)
    : null;
  if (!gradeDef) return false;

  const prevGradeId = (typeof GradeRegistry !== 'undefined' && GradeRegistry.getActiveId)
    ? GradeRegistry.getActiveId()
    : (appData.gradeId || 'g8');

  if (!appData.lastByGrade || typeof appData.lastByGrade !== 'object' || Array.isArray(appData.lastByGrade)) {
    appData.lastByGrade = {};
  }
  if (appData.currentCurriculumId && typeof SubjectRegistry !== 'undefined') {
    const currGrade = SubjectRegistry.getGradeIdForCurr(appData.currentCurriculumId);
    if (currGrade === prevGradeId) {
      appData.lastByGrade[prevGradeId] = {
        currId: Number(appData.currentCurriculumId),
        lessonId: appData.currentLessonId || null
      };
    }
  }

  appData.gradeId = targetId;
  const savedPos = appData.lastByGrade[targetId];
  const validSavedCurr = savedPos && savedPos.currId && typeof SubjectRegistry !== 'undefined' && SubjectRegistry.getGradeIdForCurr(savedPos.currId) === targetId;
  if (options.targetCurrId && typeof SubjectRegistry !== 'undefined' && SubjectRegistry.getGradeIdForCurr(options.targetCurrId) === targetId) {
    appData.currentCurriculumId = Number(options.targetCurrId);
    appData.currentLessonId = options.targetLessonId || null;
  } else if (validSavedCurr) {
    appData.currentCurriculumId = Number(savedPos.currId);
    appData.currentLessonId = savedPos.lessonId || null;
  } else {
    appData.currentCurriculumId = Number(gradeDef.defaultCurriculumId) || 3;
    appData.currentLessonId = null;
  }

  currentCurriculumViewTab = appData.currentCurriculumId;
  currentActiveGrammarFilter = 'all';
  window.dashboardSelectedCurrId = null;
  window.activeVisualPortal = null;
  saveData();

  if (typeof populateSubjectDerivedUI === 'function') populateSubjectDerivedUI(targetId);
  if (window.GlobalSearch && typeof window.GlobalSearch.resetForGrade === 'function') {
    window.GlobalSearch.resetForGrade(targetId);
  }
  if (typeof renderGradeSwitcherUI === 'function') renderGradeSwitcherUI();
  if (typeof renderDashboard === 'function') renderDashboard();
  if (typeof renderCurriculaTabsNav === 'function') renderCurriculaTabsNav();
  if (typeof renderCurriculumsList === 'function') renderCurriculumsList();
  if (typeof populateStudyCurriculumSelect === 'function') populateStudyCurriculumSelect();
  if (window.FlashcardsEngine && typeof window.FlashcardsEngine.syncDueBadges === 'function') {
    window.FlashcardsEngine.syncDueBadges();
  }
  if (window.DailyPlanManager && typeof window.DailyPlanManager.render === 'function') {
    window.DailyPlanManager.render();
  }
  if (typeof renderPortalResumeStrip === 'function') renderPortalResumeStrip();

  if (!options.skipNavigate && window.NavManager && !window.NavManager.isApplyingRoute && typeof window.NavManager.navigate === 'function') {
    if (options.view === 'study') {
      window.NavManager.navigate({ view: 'study', subjectId: appData.currentCurriculumId }, { force: true });
    } else if (!options.stayOnCurrentView) {
      window.NavManager.navigate({ view: 'home' }, { force: true });
    } else {
      window.NavManager.syncNavigationUI();
    }
  } else if (window.NavManager && typeof window.NavManager.syncNavigationUI === 'function') {
    window.NavManager.syncNavigationUI();
  }

  if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
    window.A11yManager.announce(`تم التبديل إلى ${gradeDef.fullName}`);
  }
  if (window.OfflineManager) window.OfflineManager.syncDataScope();
  return true;
}
window.setActiveGrade = setActiveGrade;

function updateOfflineStatusBadge() {
  const statusEl = document.getElementById('systemStatusText');
  const badgeEl = document.getElementById('systemStatusBadge');
  if (!navigator.onLine) {
    if (statusEl) statusEl.innerText = 'أوفلاين PWA (يعمل بدون إنترنت)';
    if (badgeEl) {
      badgeEl.style.borderColor = 'var(--warning, #d97706)';
      badgeEl.title = 'وضع العمل دون اتصال نشط بالكامل (PWA Offline 100%)';
    }
    return true;
  }
  return false;
}

// فحص الاتصال بالخادم
async function checkBackendConnection() {
  const statusEl = document.getElementById('systemStatusText');
  const badgeEl = document.getElementById('systemStatusBadge');
  if (updateOfflineStatusBadge()) {
    return;
  }
  const shouldProbeLocalBackend = IS_LOCAL_SERVER && (
    window.location.port === '8000' ||
    new URLSearchParams(window.location.search).get('backend') === '1'
  );
  if (!shouldProbeLocalBackend) {
    if (statusEl) statusEl.innerText = IS_LOCAL_SERVER ? 'أوفلاين محلي' : 'أوفلاين PWA';
    if (badgeEl) {
      badgeEl.style.borderColor = 'var(--primary)';
      badgeEl.title = IS_LOCAL_SERVER
        ? 'الوضع المحلي المستقل (أوفلاين 100%)'
        : 'وضع الويب السحابي التفاعلي (PWA أوفلاين 100%)';
    }
    return;
  }
  try {
    const res = await fetch('http://127.0.0.1:8000/api/health');
    if (res.ok) {
      window.LOCAL_BACKEND_AVAILABLE = true;
      if (statusEl) statusEl.innerText = 'خادم محلي نشط';
      if (badgeEl) {
        badgeEl.style.borderColor = 'var(--success)';
        badgeEl.title = 'الخادم المحلي متصل نشط (API & AI)';
      }

      const currsRes = await fetch('http://127.0.0.1:8000/api/curriculums');
      if (currsRes.ok) {
        const serverCurrs = await currsRes.json();
        if (serverCurrs && serverCurrs.length > 0) {
          const filtered = serverCurrs.filter(sc =>
            sc &&
            sc.id !== 1 &&
            !(sc.name && (sc.name.includes('دليل وثيقة') || sc.name.includes('وثيقة النظام'))) &&
            !(sc.subject && (sc.subject.includes('هندسة النظم') || sc.subject.includes('وثيقة')))
          );
          filtered.forEach(sc => {
            if (!sc.chapters || sc.chapters.length === 0) {
              sc.chapters = window.CURRICULUM_DATA || [];
            }
          });
          if (filtered.length > 0) {
            appData.curriculums = filtered;
            ensureDefaultEnglishCurriculum();
  if (typeof populateSubjectDerivedUI === 'function') populateSubjectDerivedUI();
            renderDashboard();
            renderCurriculumsList();
            populateStudyCurriculumSelect();
          }
        }
      }
    }
  } catch (e) {
    if (statusEl) statusEl.innerText = 'أوفلاين محلي';
    if (badgeEl) badgeEl.title = 'الوضع المحلي المستقل (أوفلاين 100%)';
  }
}

// التبديل بين التبويبات مع تفعيل التحميل الكسول عند الدخول الفعلي للتبويب
function switchTab(tabId, options = {}) {
  const resolvedTab = (tabId === 'curriculums') ? 'dashboard' : tabId;
  if (resolvedTab !== 'study') {
    if (typeof closeMobileStudyDrawers === 'function') closeMobileStudyDrawers(false);
    if (window.SocialMap && typeof window.SocialMap.exitAllFullscreen === 'function') {
      window.SocialMap.exitAllFullscreen();
    }
  }

  const tabs = ['dashboard', 'study', 'grammar', 'exams', 'settings'];
  tabs.forEach(t => {
    const sec = document.getElementById('tab-' + t);
    if (sec) sec.classList.add('hidden');
  });

  const activeSec = document.getElementById('tab-' + resolvedTab);
  if (activeSec) activeSec.classList.remove('hidden');
  if (window.StudentSafety) window.StudentSafety.onTabShown(resolvedTab);

  const targetActiveTab = resolvedTab;
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
    const oc = btn.getAttribute('onclick') || '';
    const dt = btn.getAttribute('data-tab') || '';
    const isMatched = (dt === targetActiveTab || oc.includes("'" + targetActiveTab + "'"));
    if (isMatched) {
      btn.classList.add('active');
    }
    if (btn.getAttribute('role') === 'tab') {
      btn.setAttribute('aria-selected', isMatched ? 'true' : 'false');
    }
  });

  document.querySelectorAll('#mobileBottomNav .mobile-bottom-btn').forEach(btn => {
    const bTab = btn.getAttribute('data-mobile-tab') || btn.getAttribute('data-tab') || '';
    const matched = (bTab === targetActiveTab);
    btn.classList.toggle('active', matched);
    if (matched) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  const activeCurrObj = (appData.curriculums || []).find(c => c.id === appData.currentCurriculumId) || { id: 3 };
  updateGlobalSubjectContextBars(activeCurrObj);

  if (!options.skipNavSync && window.NavManager && !window.NavManager.isApplyingRoute) {
    if (resolvedTab === 'dashboard') {
      window.NavManager.navigate({
        view: window.activeVisualPortal ? 'portal' : 'home',
        portal: window.activeVisualPortal || null
      }, { skipScroll: options.skipScroll });
    } else if (resolvedTab === 'study') {
      window.NavManager.navigate({
        view: 'study',
        subjectId: Number(appData.currentCurriculumId) || 3
      }, { skipScroll: options.skipScroll });
    } else if (resolvedTab === 'grammar') {
      const cid = Number(appData.currentCurriculumId) || 3;
      const gMeta = window.NavManager.SUBJECT_META_BY_ID && window.NavManager.SUBJECT_META_BY_ID[cid];
      window.NavManager.navigate({
        view: 'grammar',
        mode: (gMeta && gMeta.grammarMode) || 'en'
      }, { skipScroll: options.skipScroll });
    } else if (resolvedTab === 'exams') {
      const cid = Number(appData.currentCurriculumId) || 3;
      const eMeta = window.NavManager.SUBJECT_META_BY_ID && window.NavManager.SUBJECT_META_BY_ID[cid];
      window.NavManager.navigate({
        view: 'exams',
        mode: (eMeta && eMeta.examMode) || 'en'
      }, { skipScroll: options.skipScroll });
    } else if (resolvedTab === 'settings') {
      window.NavManager.navigate({ view: 'settings' }, { skipScroll: options.skipScroll });
    }
  }

  let tabPromise = null;
  if (resolvedTab === 'study') {
    if (typeof renderStudySubjectTools === 'function') {
      renderStudySubjectTools(Number(appData.currentCurriculumId) || 3);
    }
    tabPromise = renderStudyView();
  } else if (resolvedTab === 'grammar') {
    currentActiveGrammarFilter = 'all';
    if (!options.preserveGrammarSearch) {
      const searchInput = document.getElementById('grammarSearchInput');
      if (searchInput) searchInput.value = '';
      const focusedSearchInput = document.getElementById('grammarFocusedSearchInput');
      if (focusedSearchInput) focusedSearchInput.value = '';
    }
    if (!options.skipGrammarRender) {
      tabPromise = renderGrammarRules();
    }
  } else if (resolvedTab === 'exams') {
    if (!options.skipExamsRender) {
      tabPromise = renderExamsCenter();
    }
  } else if (resolvedTab === 'dashboard') {
    if (!options.preserveDashboardSelection && typeof resetHomeToNeutralState === 'function') {
      resetHomeToNeutralState();
    }
    renderDashboard();
  }

  const tabLabels = {
    dashboard: 'الرئيسية وبوابة المناهج',
    study: 'قاعة المذاكرة',
    grammar: 'القواعد والمفاهيم',
    exams: 'الاختبارات الشاملة',
    settings: 'الإعدادات والحفظ'
  };
  if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
    window.A11yManager.announce(`تم الانتقال إلى ${tabLabels[resolvedTab] || resolvedTab}`);
  }

  if (!options.skipScroll) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  return tabPromise;
}

// تهيئة التطبيق عند بدء التشغيل (إقلاع فوري خفيف بـ 0 ك.ب من ملفات المناهج)
function initApp() {
  // يُفحص قبل أي كتابة في التخزين أثناء الإقلاع، وإلا بدت الزيارة الأولى زيارة عائدة
  const isFirstVisit = isFirstEverVisit();
  // يُلتقط قبل NavManager.init لأنه يكتب رابطاً من عنده
  const hadRoute = !['', '#', '#/', '#dashboard', '#curriculums'].includes(window.location.hash);
  audioPlayer.init();
  try {
    const isCustomUserCurr = (c) => c &&
      !BUILTIN_CURRICULUM_IDS.has(Number(c.id)) &&
      Number(c.id) !== 1 &&
      !(c.name && (c.name.includes('دليل وثيقة') || c.name.includes('وثيقة النظام')));

    const savedCompact = window.StorageService ? window.StorageService.getRaw(STORAGE_KEY) : lsGet(STORAGE_KEY);
    const legacyRaw = window.StorageService ? window.StorageService.getRaw(LEGACY_STORAGE_KEY) : null;

    if (savedCompact) {
      const parsed = JSON.parse(savedCompact);
      if (parsed && typeof parsed === 'object') {
        appData.currentCurriculumId = Number(parsed.currentCurriculumId) || 3;
        appData.currentLessonId = parsed.currentLessonId || null;
        appData.lastByGrade = (parsed.lastByGrade && typeof parsed.lastByGrade === 'object' && !Array.isArray(parsed.lastByGrade))
          ? { ...parsed.lastByGrade }
          : {};
        if (parsed.gradeId && typeof GradeRegistry !== 'undefined' && GradeRegistry.getById(parsed.gradeId)) {
          appData.gradeId = String(parsed.gradeId);
        } else if (typeof SubjectRegistry !== 'undefined') {
          appData.gradeId = SubjectRegistry.getGradeIdForCurr(appData.currentCurriculumId);
        } else {
          appData.gradeId = 'g8';
        }
        appData.curriculums = Array.isArray(parsed.customCurriculums)
          ? parsed.customCurriculums.filter(isCustomUserCurr)
          : [];
      }
    } else if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw);
      if (legacyParsed && typeof legacyParsed === 'object') {
        appData.currentCurriculumId = Number(legacyParsed.currentCurriculumId) || 3;
        appData.currentLessonId = legacyParsed.currentLessonId || null;
        appData.gradeId = typeof SubjectRegistry !== 'undefined'
          ? SubjectRegistry.getGradeIdForCurr(appData.currentCurriculumId)
          : 'g8';
        appData.lastByGrade = {};
        appData.curriculums = Array.isArray(legacyParsed.curriculums)
          ? legacyParsed.curriculums.filter(isCustomUserCurr)
          : [];
      }
    }

    if (legacyRaw !== null && window.StorageService) {
      window.StorageService.removeRaw(LEGACY_STORAGE_KEY);
    }
  } catch (e) {
    console.warn('LocalStorage read error', e);
  }

  ensureDefaultEnglishCurriculum();
  if (typeof populateSubjectDerivedUI === 'function') populateSubjectDerivedUI();

  window.dashboardSelectedCurrId = null;
  renderDashboard();
  renderCurriculaTabsNav();
  renderCurriculumsList();
  if (typeof syncHeroPrimaryAction === 'function') syncHeroPrimaryAction();
  populateStudyCurriculumSelect();
  initAiChatPanelState();
  if (window.ThemeManager && typeof window.ThemeManager.init === 'function') window.ThemeManager.init();
  if (window.A11yManager && typeof window.A11yManager.init === 'function') window.A11yManager.init();
  if (window.ReportManager && typeof window.ReportManager.init === 'function') window.ReportManager.init();
  if (window.FlashcardsEngine && typeof window.FlashcardsEngine.init === 'function') window.FlashcardsEngine.init();
  if (window.GlobalSearch && typeof window.GlobalSearch.init === 'function') window.GlobalSearch.init();
  syncSystemVersionBadges();
  checkBackendConnection();

  // تفعيل محرك التنقل الموحد وسجل التاريخ والروابط العميقة (v6.1.0)
  if (window.NavManager && typeof window.NavManager.init === 'function') {
    window.NavManager.init();
  } else {
    const validHashTabs = new Set(['dashboard', 'curriculums', 'study', 'grammar', 'exams', 'settings']);
    const applyHashRoute = () => {
      const hashTab = window.location.hash.replace('#', '').trim();
      if (validHashTabs.has(hashTab)) {
        switchTab(hashTab);
      }
    };
    applyHashRoute();
    window.addEventListener('hashchange', applyHashRoute);
  }

  checkWhatsNewOnStartup(isFirstVisit);
  if (window.OfflineManager) window.OfflineManager.init({ isFirstVisit, hadRoute });

  setTimeout(() => {
    checkForSystemUpdate(false);
  }, 3500);

  setInterval(() => {
    checkForSystemUpdate(false);
  }, 30 * 60 * 1000);

  window.addEventListener('online', () => {
    checkBackendConnection();
    checkForSystemUpdate(false);
  });

  window.addEventListener('offline', () => {
    updateOfflineStatusBadge();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkForSystemUpdate(false);
    }
  });
}

// إدارة إضافة المناهج والمودال والنسخ الاحتياطي
function openAddModalWithPreset(name, subject, grade) {
  openAddModal();
  if (name) document.getElementById('newCurrName').value = name;
  if (subject) document.getElementById('newCurrSubject').value = subject;
  const gradeInput = document.getElementById('newCurrGrade');
  if (gradeInput) gradeInput.value = grade || 'الثاني متوسط';
}

function openAddModal() {
  document.getElementById('newCurrName').value = '';
  document.getElementById('newCurrSubject').value = '';
  document.getElementById('newCurrGrade').value = '';
  document.getElementById('selectedFileName').innerText = 'انقر لاختيار ملف المنهج من جهازك';
  document.getElementById('currFileInput').value = '';
  document.getElementById('addCurriculumModal').classList.remove('hidden');
}

function closeAddModal() {
  document.getElementById('addCurriculumModal').classList.add('hidden');
}

let selectedUploadFile = null;
function onFileSelected(e) {
  if (e.target.files && e.target.files[0]) {
    selectedUploadFile = e.target.files[0];
    document.getElementById('selectedFileName').innerText = selectedUploadFile.name;
    if (!document.getElementById('newCurrName').value) {
      document.getElementById('newCurrName').value = selectedUploadFile.name.replace(/\.[^/.]+$/, '');
    }
  }
}

async function saveNewCurriculum() {
  const name = document.getElementById('newCurrName').value.trim();
  const subject = document.getElementById('newCurrSubject').value.trim();
  const grade = document.getElementById('newCurrGrade').value.trim();

  if (!name || !subject) {
    alert('يرجى كتابة اسم المنهج والمادة الدراسية.');
    return;
  }

  const saveBtn = document.getElementById('saveCurrBtn');
  saveBtn.innerText = 'جارٍ الحفظ والمعالجة...';
  saveBtn.disabled = true;

  const newId = Date.now();
  let extractedChapters = [];

  if (selectedUploadFile) {
    const fileName = selectedUploadFile.name;
    if (IS_LOCAL_SERVER) {
      try {
        const createRes = await fetch('http://127.0.0.1:8000/api/curriculums', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, subject, grade, description: `منهج ${name}` })
        });

        if (createRes.ok) {
          const created = await createRes.json();
          const formData = new FormData();
          formData.append('file', selectedUploadFile);

          await fetch(`http://127.0.0.1:8000/api/curriculums/${created.id}/upload`, {
            method: 'POST',
            body: formData
          });

          const chapsRes = await fetch(`http://127.0.0.1:8000/api/curriculums/${created.id}/chapters`);
          if (chapsRes.ok) {
            const serverChaps = await chapsRes.json();
            extractedChapters = serverChaps.map(ch => ({
              id: ch.id,
              title: ch.title,
              lessons: (ch.lessons || []).map(l => ({
                id: l.id,
                title: l.title,
                chunks: [
                  { id: 1, page: 1, heading: l.title, text: `محتوى درس ${escapeHtml(l.title)} من ملف ${escapeHtml(fileName)}` }
                ]
              }))
            }));
          }
        }
      } catch (e) {
        console.log('Processed offline', e);
      }
    }

    if (extractedChapters.length === 0) {
      extractedChapters = [
        {
          id: 1,
          title: 'الوحدة الأولى: المفاهيم والأسس',
          lessons: [
            {
              id: newId + 1,
              title: `مدخل إلى ${name}`,
              chunks: [
                { id: 1, page: 1, heading: 'المقدمة والأهداف', text: `تم استخراج هذا الدرس محلياً من ملف: ${escapeHtml(fileName)}. يغطي المبادئ التأسيسية للمادة المقررة.` }
              ]
            }
          ]
        }
      ];
    }
  }

  const newCurriculum = {
    id: newId,
    name,
    subject,
    grade,
    status: 'approved',
    description: 'تم إضافته وحفظه محلياً بنجاح',
    chapters: extractedChapters
  };

  appData.curriculums.unshift(newCurriculum);
  appData.currentCurriculumId = newId;
  if (extractedChapters[0] && extractedChapters[0].lessons[0]) {
    appData.currentLessonId = extractedChapters[0].lessons[0].id;
  }
  saveData();

  saveBtn.innerText = 'حفظ ومعالجة المنهج';
  saveBtn.disabled = false;
  selectedUploadFile = null;

  closeAddModal();
  renderDashboard();
  renderActiveSubjectShowcase();
  renderCurriculumsList();
  populateStudyCurriculumSelect();
  switchTab('study');
}

function exportDataBackup() {
  const backupPayload = {
    ...appData,
    backupVersion: typeof CURRENT_VERSION_LABEL !== 'undefined' ? CURRENT_VERSION_LABEL : 'v5.4.0',
    exportedAt: new Date().toISOString(),
    preferences: {
      themeMode: (window.ThemeManager && window.ThemeManager.getMode()) || 'light',
      darkDimMedia: window.ThemeManager ? window.ThemeManager.getDarkDimMedia() : true,
      fontScale: lsGet('a11y_font_scale') || 'normal',
      highContrast: lsGet('a11y_high_contrast') === 'true',
      reducedMotion: lsGet('a11y_reduced_motion') || 'auto'
    },
    studentProfile: window.ReportManager ? window.ReportManager.getStudentProfile() : null,
    progress: window.ReportManager ? window.ReportManager.getProgressData() : null,
    flashcardsSRS: (window.FlashcardsEngine && typeof window.FlashcardsEngine.exportState === 'function')
      ? window.FlashcardsEngine.exportState()
      : null,
    lessonSteps: window.LessonSteps ? window.LessonSteps.readStore() : null
  };
  const jsonText = JSON.stringify(backupPayload, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', url);
  downloadAnchor.setAttribute('download', `educational_system_backup_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  if (window.StudentSafety) window.StudentSafety.markBackupDone();
}

function importDataBackup(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(event) {
    try {
      const rawImported = JSON.parse(event.target.result);
      const check = (window.SecurityUtils && typeof window.SecurityUtils.validateBackupPayload === 'function')
        ? window.SecurityUtils.validateBackupPayload(rawImported)
        : (rawImported && Array.isArray(rawImported.curriculums)
          ? { ok: true, data: rawImported }
          : { ok: false, error: 'ملف النسخة الاحتياطية غير صالح.' });
      if (check.ok) {
        const imported = check.data;
        const importedCurrId = imported.currentCurriculumId || 3;
        const importedGradeId = (imported.gradeId && typeof GradeRegistry !== 'undefined' && GradeRegistry.getById(imported.gradeId))
          ? imported.gradeId
          : (typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getGradeIdForCurr(importedCurrId) : 'g8');
        appData = {
          gradeId: importedGradeId,
          lastByGrade: (imported.lastByGrade && typeof imported.lastByGrade === 'object') ? imported.lastByGrade : {},
          curriculums: imported.curriculums,
          currentCurriculumId: importedCurrId,
          currentLessonId: imported.currentLessonId || null
        };
        saveData();
        if (imported.preferences && typeof imported.preferences === 'object') {
          const p = imported.preferences;
          if (p.themeMode) lsSet('theme_mode', p.themeMode);
          if (typeof p.darkDimMedia === 'boolean') lsSet('dark_dim_media', p.darkDimMedia ? 'true' : 'false');
          if (p.fontScale) lsSet('a11y_font_scale', p.fontScale);
          if (typeof p.highContrast === 'boolean') lsSet('a11y_high_contrast', p.highContrast ? 'true' : 'false');
          if (p.reducedMotion) lsSet('a11y_reduced_motion', p.reducedMotion);
        }
        if (imported.studentProfile && window.ReportManager) {
          window.ReportManager.saveStudentProfile(imported.studentProfile);
        }
        if (imported.progress && typeof imported.progress === 'object') {
          lsSet('progress_v1', JSON.stringify(imported.progress));
        }
        if (imported.flashcardsSRS && window.FlashcardsEngine && typeof window.FlashcardsEngine.importState === 'function') {
          window.FlashcardsEngine.importState(imported.flashcardsSRS);
        }
        // نسخة قديمة بلا الحقل لا تمسح الموجود
        if (imported.lessonSteps && window.LessonSteps) {
          window.LessonSteps.replaceStore(imported.lessonSteps);
        }
        initApp();
        alert('تم استعادة النسخة الاحتياطية بنجاح!');
      } else {
        alert(check.error || 'ملف النسخة الاحتياطية غير صالح.');
      }
    } catch (err) {
      alert('خطأ أثناء قراءة ملف النسخة الاحتياطية.');
    }
  };
  reader.readAsText(file);
}

// =========================================================================
// نظام الكشف والاستقبال التلقائي للتحديثات الفورية (Live PWA Update System)
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

function compareVersions(v1, v2) {
  if (!v1 || !v2) return 0;
  const clean1 = String(v1).replace(/^v/i, '').trim();
  const clean2 = String(v2).replace(/^v/i, '').trim();
  const parts1 = clean1.split('.').map(n => parseInt(n, 10) || 0);
  const parts2 = clean2.split('.').map(n => parseInt(n, 10) || 0);
  const len = Math.max(parts1.length, parts2.length);
  for (let i = 0; i < len; i++) {
    const num1 = parts1[i] || 0;
    const num2 = parts2[i] || 0;
    if (num1 > num2) return 1;
    if (num1 < num2) return -1;
  }
  return 0;
}

function showUpdateBanner(updateData) {
  pendingUpdateData = updateData;
  const banner = document.getElementById('pwaUpdateNotification');
  if (!banner) return;

  const badge = document.getElementById('updateNewVersionBadge');
  if (badge && updateData && (updateData.versionLabel || updateData.version)) {
    badge.innerText = updateData.versionLabel || `v${updateData.version}`;
  }

  const body = document.getElementById('updateNotificationBody');
  if (body && updateData && updateData.title) {
    body.innerHTML = `<strong>${escapeHtml(updateData.title)}</strong><br>انقر على «تحديث الآن» لتطبيق الإصدار وتثبيته فوراً.`;
  }

  const modalApplyBtn = document.getElementById('modalApplyUpdateBtn');
  if (modalApplyBtn) modalApplyBtn.classList.remove('hidden');

  const whatsNewModal = document.getElementById('whatsNewModal');
  if (whatsNewModal && !whatsNewModal.classList.contains('hidden')) {
    _updateBannerPausedByWhatsNew = true;
    banner.classList.add('hidden');
    return;
  }

  banner.classList.remove('hidden');
}

function dismissUpdateBanner() {
  _updateBannerPausedByWhatsNew = false;
  const banner = document.getElementById('pwaUpdateNotification');
  if (banner) banner.classList.add('hidden');
  if (pendingUpdateData && pendingUpdateData.version) {
    lsSet(DISMISSED_UPDATE_KEY, String(pendingUpdateData.version));
  }
}

let _isApplyingSystemUpdate = false;
let _updateCheckInFlight = null;
let _whatsNewStartupScheduled = false;
let _updateBannerPausedByWhatsNew = false;

function requestServiceWorkerShellRefresh(worker, timeoutMs = 12000) {
  return new Promise((resolve) => {
    if (!worker || typeof MessageChannel === 'undefined') {
      resolve(false);
      return;
    }
    try {
      const channel = new MessageChannel();
      const timer = setTimeout(() => resolve(false), timeoutMs);
      channel.port1.onmessage = (evt) => {
        clearTimeout(timer);
        resolve(Boolean(evt && evt.data));
      };
      worker.postMessage('refresh-shell', [channel.port2]);
    } catch {
      resolve(false);
    }
  });
}

async function applySystemUpdate() {
  if (_isApplyingSystemUpdate) return;
  _isApplyingSystemUpdate = true;
  _updateBannerPausedByWhatsNew = false;

  const banner = document.getElementById('pwaUpdateNotification');
  if (banner) {
    banner.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.75rem; justify-content: center; width: 100%; padding: 0.6rem 0;">
        <span class="update-spinner"></span>
        <strong style="color: white; font-size: 0.88rem;">جارٍ تحميل وتثبيت التحديث الجديد...</strong>
      </div>
    `;
  }

  const modalApplyBtn = document.getElementById('modalApplyUpdateBtn');
  if (modalApplyBtn) {
    modalApplyBtn.disabled = true;
    modalApplyBtn.innerHTML = '<span class="update-spinner"></span> جارٍ التحديث...';
  }

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.update().catch(() => {});

        // انتظار اكتمال تثبيت عامل الخدمة الجديد قبل تفعيله وإعادة التحميل (حد أقصى 25 ثانية)
        const installing = reg.installing;
        if (installing && installing.state !== 'installed') {
          await new Promise((resolve) => {
            const timeoutId = setTimeout(resolve, 25000);
            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed' || installing.state === 'redundant') {
                clearTimeout(timeoutId);
                resolve();
              }
            });
          });
        }

        const waitingWorker = reg.waiting || (installing && installing.state === 'installed' ? installing : null) || (pendingServiceWorker && pendingServiceWorker.state === 'installed' ? pendingServiceWorker : null);
        if (waitingWorker) {
          waitingWorker.postMessage('skipWaiting');
          // سيعيد مستمع controllerchange التحميل مرة واحدة فور التفعيل، مع مؤقت احتياطي
          setTimeout(() => {
            window.location.reload();
          }, 2500);
          return;
        }

        const activeWorker = navigator.serviceWorker.controller || reg.active;
        if (activeWorker) {
          await requestServiceWorkerShellRefresh(activeWorker, 12000);
        }
      }
    }
  } catch (e) {
    console.warn('Error during update application:', e);
  }

  setTimeout(() => {
    window.location.reload();
  }, 300);
}

async function checkForSystemUpdate(isManual = false) {
  if (_isApplyingSystemUpdate) return;
  if (!isManual && _updateCheckInFlight) return _updateCheckInFlight;

  const statusEl = document.getElementById('updateCheckStatus');
  if (isManual && statusEl) {
    statusEl.innerHTML = '<span class="update-spinner" style="border-top-color: var(--primary); width: 14px; height: 14px; vertical-align: middle;"></span> جارٍ فحص التحديثات من الخادم...';
    statusEl.style.color = 'var(--primary)';
  }

  const runCheck = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          reg.update().catch(() => {});
          if (reg.waiting) {
            pendingServiceWorker = reg.waiting;
          }
        }
      }

      const res = await fetch(`./version.json?_t=${Date.now()}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate' }
      });

      if (!res.ok) throw new Error('تعذر جلب ملف التحديث');
      const verData = await res.json();

      const isNewer = compareVersions(verData.version, CURRENT_VERSION) > 0;
      const dismissedVer = lsGet(DISMISSED_UPDATE_KEY);

      if (isNewer) {
        if (isManual || dismissedVer !== String(verData.version)) {
          showUpdateBanner(verData);
        }
        if (isManual && statusEl) {
          statusEl.innerHTML = `🎉 يتوفر تحديث جديد: <strong>${escapeHtml(verData.versionLabel || verData.version)}</strong>! تم إظهار إشعار التحديث.`;
          statusEl.style.color = 'var(--warning)';
        }
      } else {
        // التطبيق يعمل بالفعل على أحدث إصدار: إخفاء أي إشعار متبقٍ وعدم إعادة إظهاره بسبب pendingServiceWorker
        pendingUpdateData = null;
        const banner = document.getElementById('pwaUpdateNotification');
        if (banner && !_isApplyingSystemUpdate) banner.classList.add('hidden');
        if (isManual && statusEl) {
          statusEl.innerHTML = `✅ نظامك محدث بالكامل إلى آخر إصدار رسمي (${escapeHtml(CURRENT_VERSION_LABEL)}) - ${escapeHtml(verData.author || SYSTEM_AUTHOR)}.`;
          statusEl.style.color = 'var(--success)';
        }
      }
    } catch (err) {
      console.warn('Update check failed:', err);
      if (isManual && statusEl) {
        statusEl.innerText = 'تعذر الاتصال بالخادم للتحقق من التحديثات (تأكد من اتصالك بالإنترنت).';
        statusEl.style.color = 'var(--danger)';
      }
    } finally {
      if (!isManual) _updateCheckInFlight = null;
    }
  };

  const p = runCheck();
  if (!isManual) _updateCheckInFlight = p;
  return p;
}

// =========================================================================
// نافذة ما الجديد (What's New Modal)
// =========================================================================

async function showWhatsNewModal(fromUpdateBanner = false) {
  let dataToDisplay = null;

  try {
    const res = await fetch(`./version.json?_t=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      dataToDisplay = await res.json();
    }
  } catch (e) {
    console.log('Using local fallback for whatsNew');
  }

  if (!dataToDisplay) {
    dataToDisplay = {
      version: CURRENT_VERSION,
      versionLabel: CURRENT_VERSION_LABEL,
      featuresVersion: (typeof CURRENT_FEATURES_VERSION !== 'undefined' ? CURRENT_FEATURES_VERSION : CURRENT_VERSION),
      date: '2027-01-01',
      author: SYSTEM_AUTHOR,
      title: "الاجتماعيات للصف الخامس الابتدائي",
      whatsNew: [
        "مادة جديدة للصف الخامس الابتدائي: الاجتماعيات، كتاب الوزارة كاملاً (الطبعة الثانية عشرة 1447هـ / 2025م، 104 صفحات) في 8 فصول و34 درساً و40 مقطعاً، مع النصوص الأصلية وحلول 245 سؤالاً ونشاطاً.",
        "6 خرائط تفاعلية محلية معايرة على خرائط الكتاب (العراق والدول المجاورة، المحافظات الـ 18، التضاريس، المناخ والنبات، الأنهار، والعراق القديم) مع التكبير والتصغير والخريطة الصماء وتدريب تحديد الموقع.",
        "35 لوحة SVG توضيحية و36 مفهوماً ومصطلحاً، وبنك اختبارات يضم 272 سؤالاً متوازناً (136 فصل + 136 درس) موزعة على 7 أنماط تفاعلية، إضافة إلى 5 نماذج امتحانات تدريبية مؤلفة (غير رسمية) بحلولها.",
        "دمج كامل مع المعلم الذكي للخامس الابتدائي مع عزل تام عن اجتماعيات الثاني المتوسط، وإتاحة صفحات الكتاب والرسوم والخرائط دون اتصال."
      ],
      history: [
        {"version":"8.14.0","versionLabel":"v8.14.0","date":"2027-01-01","title":"الاجتماعيات للصف الخامس الابتدائي","notes":["مادة جديدة للصف الخامس الابتدائي: الاجتماعيات، كتاب الوزارة كاملاً (الطبعة الثانية عشرة 1447هـ / 2025م، 104 صفحات) في 8 فصول و34 درساً و40 مقطعاً، مع النصوص الأصلية وحلول 245 سؤالاً ونشاطاً.","6 خرائط تفاعلية محلية معايرة على خرائط الكتاب (العراق والدول المجاورة، المحافظات الـ 18، التضاريس، المناخ والنبات، الأنهار، والعراق القديم) مع التكبير والتصغير والخريطة الصماء وتدريب تحديد الموقع.","35 لوحة SVG توضيحية و36 مفهوماً ومصطلحاً، وبنك اختبارات يضم 272 سؤالاً متوازناً (136 فصل + 136 درس) موزعة على 7 أنماط تفاعلية، إضافة إلى 5 نماذج امتحانات تدريبية مؤلفة (غير رسمية) بحلولها.","دمج كامل مع المعلم الذكي للخامس الابتدائي مع عزل تام عن اجتماعيات الثاني المتوسط، وإتاحة صفحات الكتاب والرسوم والخرائط دون اتصال."]},
        {"version":"8.13.0","versionLabel":"v8.13.0","date":"2027-01-01","title":"القراءة العربية للصف الخامس الابتدائي","notes":["مادة جديدة للصف الخامس الابتدائي: القراءة العربية، كتاب الوزارة كاملاً (الطبعة السابعة عشرة، 162 صفحة) في المدخل و7 أقسام و58 درساً، مع النصوص والتشكيل وحلول جميع الحوارات والتدريبات والإملاء والخط.","شرح مبسّط وشرح للأبيات الشعرية بيتاً بيتاً، ومرادفات وأضداد ومفرد وجمع، وترتيب نموذجي لجميع موضوعات المحادثة والتعبير الكتابي الأربعة عشر.","37 لوحة ملونة مخصصة و30 مفهوماً ومهارة تلخّص الدروس، وبنك اختبارات يضم 220 سؤال فصل و152 سؤال تدريب (أتقن)، و5 نماذج امتحانات عراقية شاملة بحلولها.","اسأل المعلم الذكي عن أي درس أو قصيدة أو قصة أو مفردة أو قاعدة إملائية في القراءة العربية، فيجيبك مع رقم الصفحة."]},
        {"version":"8.12.0","versionLabel":"v8.12.0","date":"2026-12-29","title":"التربية الإسلامية للصف الخامس الابتدائي","notes":["مادة جديدة للصف الخامس الابتدائي: القرآن الكريم والتربية الإسلامية، كتاب الوزارة كاملاً (96 صفحة) في 26 درساً، مع حلول كل أسئلة المناقشة.","الآيات مضبوطة بالشكل ومعها معاني الكلمات، والأحاديث مشروحة، وصور من الكتاب تلمسها لتكبيرها.","30 لوحة ملونة و25 مفهوماً تلخص الدروس، واختبار لكل وحدة، و5 نماذج امتحانات بحلولها.","اسأل المعلم الذكي عن أي سورة أو حديث أو درس في المادة، فيجيبك مع رقم الصفحة."]},
        {"version":"8.11.0","versionLabel":"v8.11.0","date":"2026-12-29","title":"الدرس خطوات: فكرة واحدة في كل شاشة","notes":["«الدرس خطوات» في كل المواد: يعرض الدرس فكرة واحدة في كل خطوة، وتنتقل بينها بـ«التالي» و«السابق» أو من شريط الخطوات. ومن يفضّل الدرس كله يضغط «عرض الدرس كاملاً» فيُحفظ اختياره.","تابع من حيث وقفت: يفتح الدرس عند آخر خطوة وصلت إليها، ويظهر تقدمك وعلامة ✓ للدرس المكتمل في الفهرس.","«أتقن» في آخر كل درس: أسئلة قصيرة من الدرس نفسه مع شرح الإجابة، وتعيدها متى شئت.","رأس الدرس أقصر على الهاتف فيظهر المحتوى أسرع، والأدوات الإضافية في زر «المزيد»."]},
        {"version":"8.10.0","versionLabel":"v8.10.0","date":"2026-12-29","title":"اختر صفك ونزّل كتبك للقراءة بلا إنترنت","notes":["اختر صفك في أول زيارة: يحفظ التطبيق على جهازك دروس صفك وحدها بدل دروس كل الصفوف، فيستهلك بيانات أقل. ويمكنك تغيير الصف متى شئت.","«نزّل هذا الكتاب» في المكتبة: نزّل صور صفحات أي كتاب لتقرأه بلا إنترنت، ويمكنك إيقاف التنزيل وإكماله لاحقاً أو حذف الكتاب من جهازك."]},
        {"version":"8.9.0","versionLabel":"v8.9.0","date":"2026-12-29","title":"حماية تقدمك وزر «بلّغ عن خطأ»","notes":["احمِ تقدمك: تذكير على الرئيسية بأخذ نسخة احتياطية، وفي الإعدادات ترى تاريخ آخر تصدير وهل التخزين محمي من المسح.","«بلّغ عن خطأ» في كل درس وتحت شرح كل سؤال: يجهّز بلاغاً فيه المادة والدرس والصفحة والسؤال، فتشاركه أو تنسخه وترسله إلى مدرّسك."]},
        {"version": "8.8.0", "versionLabel": "v8.8.0", "date": "2026-12-29", "title": "مختبر القواعد التفاعلي ونصوص القراءة وصور الكتاب لقواعد العربية للخامس الابتدائي", "notes": ["جرّب «مختبر القواعد» داخل دروس قواعد العربية للخامس الابتدائي: غيّر العدد أو الموقع أو الزمن، وشاهد آخر الكلمة وعلامتها تتغير أمامك، ثم اختبر فهمك في «جرّب بنفسك».", "أعرب الجملة خطوة خطوة، واصطد الأفعال والأسماء والحروف من النص، ورتّب الكلمات، وصِل المبتدأ بخبره.", "أضفنا نصوص «اقرأ» كاملة كما في الكتاب إلى عشرة موضوعات، ومعها صور الكتاب. المس الصورة لتكبيرها.", "11 رسماً جديداً يشرح القواعد بالصورة.", "ثلاث ألعاب تصنيف جديدة: ماذا أفاد الفعل؟ ومثنى أم جمع؟ وأي نوع من الأسماء؟"]},
        {"version": "8.7.0", "versionLabel": "v8.7.0", "date": "2026-12-28", "title": "مختبر رياضيات تفاعلي وصور الكتاب لرياضيات الخامس الابتدائي", "notes": ["جرّب مختبر الرياضيات داخل دروس الخامس الابتدائي: 17 نشاطاً تحرّكه بيدك وترى النتيجة فوراً، وفي «جرّب بنفسك» أسئلة قصيرة تختبر فهمك.", "تابع القسمة خطوة خطوة، واجمع الكسور واطرحها بالشرائط، وابنِ شجرة العوامل، وقرّب الأعداد على مستقيم الأعداد.", "قِس الزوايا بالمنقلة، وحرّك رؤوس المثلث لتعرف نوعه ومجموع زواياه ومساحته، ومثّل البيانات بالنقاط المجمعة.", "أضفنا أكثر من 100 صورة من كتاب الرياضيات إلى نصوص الدروس. المس الصورة لتكبيرها.", "لعبتا تصنيف جديدتان: أنواع الزوايا، والمستقيمات المتوازية والمتقاطعة والمتعامدة. ومعهما رسوم جديدة تشرح دروس الرياضيات."]},
        {"version": "8.6.0", "versionLabel": "v8.6.0", "date": "2026-12-28", "title": "بطاقات مفردات مصورة بالصوت لإنجليزية الخامس الابتدائي", "notes": ["تعلّم 190 كلمة إنجليزية من كتاب الخامس الابتدائي ببطاقات مصورة داخل الدروس. المس البطاقة لتسمع الكلمة، ثم استمع إلى جملتها.", "اختبر نفسك: استمع إلى الكلمة واختر صورتها، ثم راجع الكلمات التي أخطأت فيها.", "حرّك عقربي الساعة التفاعلية وتعلّم قراءة الوقت بالإنجليزية.", "ألعاب تصنيف جديدة: play أو go أو do مع الرياضات، وما يُعدّ وما لا يُعدّ، والطعام الصحي وغير الصحي.", "أضفنا صور كتاب الإنجليزية وخرائطه إلى نصوص الدروس. المس الصورة لتكبيرها."]},
        {"version": "8.5.0", "versionLabel": "v8.5.0", "date": "2026-12-28", "title": "صور ونماذج تفاعلية لدروس علوم الخامس الابتدائي", "notes": ["أضفنا أكثر من 100 صورة إلى دروس علوم الخامس الابتدائي، مع شرح قصير تحت كل صورة. المس الصورة لتكبيرها.", "المس أجزاء النماذج التفاعلية وشاهد ما يحدث: الزهرة، ورحلة الدم في الجسم، والجهاز التنفسي، والكهربائية الساكنة، والدارة الكهربائية.", "العب بتصنيف الصور داخل الدرس، وتعرّف الجواب الصحيح فوراً.", "رسوم مبسطة جديدة تشرح دروس العلوم خطوة بخطوة، وتظهر قبل أسئلة الدرس."]},
        {"version": "8.4.0", "versionLabel": "v8.4.0", "date": "2026-12-28", "title": "المعلم الذكي يحل مسائلك بأرقامها، وأسئلة تدريب جديدة للخامس الابتدائي", "notes": ["اكتب مسألتك للمعلم الذكي في الفيزياء أو الرياضيات (الثاني المتوسط والخامس الابتدائي)، فيحدد المطلوب ووحدات القيم ويعرض الحل خطوة بخطوة. وإن نقصت معلومة ذكر لك ما يحتاجه.", "يحل في الفيزياء مسائل التعجيل والقوة والوزن والشغل والقدرة والطاقة والعتلات والموجات والصدى.", "يحل في رياضيات الخامس العمليات على الأعداد والكسور، والتقريب، والمضاعف والقاسم المشتركين، والمساحة والزوايا، وتحويل الوحدات.", "أضفنا 188 سؤال تدريب جديداً من مضمون الدروس للصف الخامس الابتدائي، معظمها في الإنجليزية والرياضيات، مع شرح كل جواب."]},
        {"version": "8.3.1", "versionLabel": "v8.3.1", "date": "2026-12-27", "title": "عزل البحث الشامل حسب الصف الدراسي + استكمال الاختبارات القبلية العشرة لرياضيات الخامس الابتدائي", "notes": ["عزلنا البحث الشامل وقائمة اختيار المواد وسجل البحث الأخير والاقتراحات السريعة بالكامل حسب الصف الدراسي النشط (عند اختيار الصف الخامس الابتدائي تظهر مواد الخامس الأربعة ونتائجها فقط دون تسرّب مواد الثاني المتوسط).", "أضفنا جميع الاختبارات القبلية العشرة (ص 7، 25، 43، 59، 79، 101، 123، 145، 163، 185) كدروس مستقلة كاملة في بداية كل فصل من فصول رياضيات الصف الخامس الابتدائي (ليرتفع عدد دروسه إلى 70 درساً) مع الحلول النموذجية خطوة بخطوة وتلميحاتها وأسئلة تدريبها.", "فعّلنا شريط التبديل بين كتاب التلميذ وكتاب التمرينات داخل البحث الشامل لرياضيات الخامس الابتدائي للانتقال الفوري إلى الصفحة المطلوبة (مثل «كتاب التلميذ 79»)."]},
        {"version": "8.3.0", "versionLabel": "v8.3.0", "date": "2026-12-27", "title": "المرحلة الرابعة عشرة: اكتمال منهج قواعد اللغة العربية للصف الخامس الابتدائي (84 صفحة WebP)", "notes": ["أضفنا منهج قواعد اللغة العربية الرسمي الكامل للصف الخامس الابتدائي (الطبعة السابعة عشرة 1447هـ / 2025م) بجميع صفحاته الـ 84 كصور WebP عالية الوضوح (6.36 MB) موزعة على المدخل + 11 موضوعاً نحوياً وإعرابياً (23 درساً).", "أرفقنا نصوص «اقرأ» والقاعدة والأمثلة المحلولة وجميع التمرينات مع الإعراب المفصّل والضبط بالشكل، إلى جانب 16 لوحة SVG نحوية وإعرابية (تشمل الجدول الذهبي لعلامات الإعراب وخطوات الإعراب الخمس).", "أضفنا 26 قاعدة نحوية مرجعية في بنك القواعد، و5 نماذج امتحانات عراقية شاملة، وبنك اختبارات تفاعلية يضم 118 سؤال فصل + 46 سؤال تدريب درس مع تغطية 100% للتلميحات المتدرجة وعزل كامل لنتائج الثاني المتوسط ومناهج الخامس الأخرى."]},
        {"version": "8.2.0", "versionLabel": "v8.2.0", "date": "2026-12-27", "title": "المرحلة الثالثة عشرة: اكتمال منهج اللغة الإنجليزية للصف الخامس الابتدائي بكتابيه (الطالب 132 ص + النشاط 108 ص)", "notes": ["أضفنا منهج اللغة الإنجليزية الرسمي الكامل للصف الخامس الابتدائي (English for Iraq — الطبعة المنقحة 2024) بكتابيه: كتاب الطالب (132 صفحة) وكراس النشاط (108 صفحات) بإجمالي 240 صورة WebP عالية الوضوح موزعة على المدخل + 8 وحدات + نصوص الاستماع والقاموس (59 درساً).", "عمّمنا دعم القراءة الصوتية لصفحات الكتاب واستوديو الصوت وبنك القواعد وأطلس المخططات والبحث الثنائي الكتابين ليعمل بسلاسة لجميع مناهج اللغة الإنجليزية (الثاني المتوسط والخامس الابتدائي).", "أرفقنا 18 لوحة SVG لغوية ووظيفية، و32 قاعدة ثنائية اللغة مع أمثلة منطوقة، و5 نماذج امتحانات شاملة بقطع استماع، وبنك اختبارات تفاعلية يضم 112 سؤال فصل + 118 سؤال تدريب درس مع تغطية 100% للتلميحات المتدرجة وعزل كامل لنتائج الثاني المتوسط والعلوم والرياضيات."]},
        {"version": "8.1.0", "versionLabel": "v8.1.0", "date": "2026-12-26", "title": "المرحلة الثانية عشرة: اكتمال منهج الرياضيات للصف الخامس الابتدائي بكتابيه (التلميذ 198 ص + التمرينات 54 ص)", "notes": ["أضفنا منهج الرياضيات الرسمي الكامل للصف الخامس الابتدائي بكتابيه: كتاب التلميذ (الطبعة السادسة، 198 صفحة) وكتاب التمرينات (الطبعة الخامسة، 54 صفحة) بإجمالي 252 صفحة WebP عالية الوضوح (16.28 MB) موزعة على المدخل + 10 فصول (60 درساً).", "عمّمنا دعم الكتابين (التلميذ والتمرينات) في قاعة المذاكرة والمكتبة الرقمية والبحث العام، بحيث تظهر أزرار وصور كتاب التمرينات المطابقة داخل كل درس من دروس الرياضيات مع التبديل الفوري بين الكتابين.", "أرفقنا 19 لوحة SVG هندسية وبيانية، و36 قاعدة رياضية، و5 نماذج امتحانات شاملة، وبنك اختبارات تفاعلية يضم 124 سؤال فصل + 120 سؤالاً إثرائياً + 60 تدريب درس، مع تغطية 100% للتلميحات المتدرجة وعزل كامل لنتائج الثاني المتوسط وعلوم الخامس."]},
        {"version": "8.0.0", "versionLabel": "v8.0.0", "date": "2026-12-26", "title": "المرحلة الحادية عشرة: اكتمال كتاب العلوم للصف الخامس الابتدائي 100% (200 صفحة رسمية مصوّرة WebP)", "notes": ["استوردنا كتاب العلوم الرسمي المعتمد للصف الخامس الابتدائي كاملاً (الطبعة التاسعة 1447هـ / 2025م): المدخل + 5 وحدات (10 فصول — 11 قسماً، 33 درساً) مع ربط جميع الصفحات الـ 200 (ص 1–200) كصور WebP عالية الوضوح في book_images/g5/science/ بحجم 14.69 MB فقط.", "وسّعنا الرسوم المتجهية لعلوم الخامس من 6 إلى 16 لوحة SVG، وبنك المفاهيم إلى 36 مفهوماً، وبنك الاختبارات التفاعلية إلى 114 سؤال فصل + 66 سؤال تدريب درس، مع 5 نماذج امتحانات شاملة وتغطية 100% للتلميحات المتدرجة.", "حافظنا على جميع معرّفات الصف الخامس (g5 / 501) وعزل كامل لنتائج الثاني المتوسط ودعم التصفح والعمل دون اتصال 100%."]},
        {"version": "7.9.0", "versionLabel": "v7.9.0", "date": "2026-12-26", "title": "المرحلة العاشرة: توسعة الصفوف الدراسية + الوحدة الأولى التجريبية للعلوم (الصف الخامس الابتدائي)", "notes": ["أضفنا مبدّل الصف الدراسي في الصفحة الرئيسية للتنقل بين الصف الثاني المتوسط (9 كتب مكتملة) والصف الخامس الابتدائي (وحدة تجريبية مستقلة)، مع تحديث تلقائي للبوابات والإحصائيات وقوائم المواد دون ازدحام في الترويسة.", "أضفنا الوحدة الأولى التجريبية لمادة العلوم — الصف الخامس الابتدائي (التصنيف والتنوع): فصلان و6 دروس شاملة (النباتات الزهرية واللازهرية، والحيوانات الفقرية واللافقرية) مع حلول نموذجية وتلميحات متدرجة و12 مفهوماً و6 لوحات SVG ونموذج امتحان شامل و24 سؤالاً في بنك الاختبارات التفاعلية.", "معرّفات مستقلة بالكامل للصف الخامس الابتدائي (g5 / currId: 501) مع حفظ وعزل كامل لنتائج وتقدم الثاني المتوسط (الاختبارات، الدروس المطالعة، الخطة اليومية، البطاقات الذكية، وملخص ولي الأمر) ودعم العمل دون اتصال 100%."]},
        {"version": "7.8.46", "versionLabel": "v7.8.46", "date": "2026-12-26", "title": "المرحلة التاسعة: متابعة ولي الأمر — ملخص أسبوعي محلي وأنشطة مقترحة وتصدير اختياري", "notes": ["أضفنا تبويب «متابعة ولي الأمر» داخل مركز التقارير (ومداخل سريعة من الرئيسية، خطتي اليومية، والإعدادات) لعرض ملخص أسبوعي محلي بالكامل لآخر 7 أيام أو الأسبوع السابق مع شريط نشاط يومي، مقارنة بالأسبوع السابق، نقاط القوة ونقاط المتابعة، وحالة كل مادة.", "يولّد الملخص حتى 3 أنشطة منزلية عملية مقترحة مع خطوات تنفيذ لولي الأمر ومدة تقديرية وروابط مباشرة للتدريب أو البطاقات المستحقة أو خطتي اليومية، مع فصل تمارين العلاج عن متوسط الاختبارات الأصلية.", "يتضمن الملخص خيار خصوصية لإخفاء اسم الطالب والمدرسة وتصديراً اختيارياً بصيغ HTML أو CSV أو JSON أو الطباعة A4 أو نسخ ملخص نصي يدوياً دون أي مشاركة تلقائية أو إرسال شبكي."]},
        {"version": "7.8.45", "versionLabel": "v7.8.45", "date": "2026-12-26", "title": "إكمال التلميحات المتدرجة لكامل منهج اللغة العربية — الجزء الثاني (الوحدات 1–9) — تغطية 100% لجميع المناهج", "notes": ["أضفنا تلميحين متدرجين وقاعدة مركّزة لجميع تمارين منهج اللغة العربية (الجزء الثاني) للصف الثاني المتوسط (الوحدات التسع: المطالعة والنصوص، القواعد النحوية والصرفية كالنداء والاستفهام وبناء المضارع والمثنى والجموع والمقصور والمنقوص والممدود والممنوع من الصرف، الإملاء والخط، والتعبير والنصوص التقويمية — 40 درساً، 148 تمريناً، و333 بنداً) بنسبة تغطية 100%، لتكتمل تغطية منهج اللغة العربية بجزأيه الأول والثاني (296 تمريناً و775 بنداً) وتبلغ تغطية التلميحات المتدرجة 100% لجميع مناهج المنظومة التسعة (1,436 تمريناً).", "أضفنا 239 تخصيصاً دقيقاً على مستوى البند في التمارين متعددة البنود للجزء الثاني دون حرق الإجابة (ليصل إجمالي تخصيصات العربية إلى 618 تخصيصاً)، مع قاعدة نحوية أو صرفية أو إملائية أو بلاغية مركّزة تظهر عند فتح الحل النموذجي."]},
        {"version": "7.8.44", "versionLabel": "v7.8.44", "date": "2026-12-26", "title": "إكمال التلميحات المتدرجة لكامل منهج اللغة العربية — الجزء الأول (الوحدات 1–9) — تغطية 100% للمنهج", "notes": ["أضفنا تلميحين متدرجين وقاعدة مركّزة لجميع تمارين منهج اللغة العربية (الجزء الأول) للصف الثاني المتوسط (الوحدات التسع: المطالعة والنصوص، القواعد النحوية والصرفية، الإملاء والخط، التعبير والنصوص التقويمية — 40 درساً، 148 تمريناً، و442 بنداً) بنسبة تغطية 100%.", "أضفنا 379 تخصيصاً دقيقاً على مستوى البند في التمارين متعددة البنود دون حرق الإجابة، مع قاعدة نحوية أو إملائية أو بلاغية أو معجمية مركّزة تظهر عند فتح الحل النموذجي."]},
        {"version": "7.8.43", "versionLabel": "v7.8.43", "date": "2026-12-26", "title": "إكمال التلميحات المتدرجة لكامل منهج التربية الإسلامية (أحكام التلاوة والوحدات 1–5) — تغطية 100% للمنهج", "notes": ["أضفنا تلميحين متدرجين وقاعدة مركّزة لجميع تمارين منهج التربية الإسلامية للصف الثاني المتوسط (أحكام التلاوة والوحدات الخمس: المد العارض للسكون ومد اللين، السور الكريمة، المعجزات، الأحاديث النبوية، فقه الصلاة والصوم، السيرة والتراجم، والآداب والتهذيب — 41 تمريناً و191 بنداً في 31 درساً) بنسبة تغطية 100%.", "أضفنا 184 تخصيصاً دقيقاً على مستوى البند لتغطية كل سؤال ومناقشة في جميع التمارين متعددة البنود على حدة دون حرق الإجابة، مع خلاصة منهجية مركّزة تظهر عند فتح الحل النموذجي."]},
        {"version": "7.8.42", "versionLabel": "v7.8.42", "date": "2026-12-25", "title": "إكمال التلميحات المتدرجة لكامل منهج الاجتماعيات (الفصول 1–6) — تغطية 100% للمنهج", "notes": ["أضفنا تلميحين متدرجين وقاعدة مركّزة لجميع تمارين منهج الاجتماعيات للصف الثاني المتوسط (الفصول الستة: موقع العالم العربي وخصائصه الطبيعية، السكان والنشاط الاقتصادي، أحوال شبه الجزيرة العربية قبل الإسلام، مكة المكرمة قبل الإسلام، والسيرة النبوية الشريفة في مكة والمدينة — 120 تمريناً و352 بنداً في 39 درساً) بنسبة تغطية 100%.", "أضفنا 302 تخصيص دقيق على مستوى البند لتغطية كل سؤال ونشاط وتدريب على حدة، بما يشمل التضاريس والأقاليم المناخية والأنهار، والكثافة السكانية والزراعة والصناعة والتجارة والفكر الجغرافي، والمجتمع القبلي والديانات ومكانة مكة ووظائفها، وأحداث السيرة والغزوات ووثيقة المدينة وحجة الوداع."]},
        {"version": "7.8.41", "versionLabel": "v7.8.41", "date": "2026-12-24", "title": "إكمال التلميحات المتدرجة لكامل منهج علم الأحياء (الفصول 1–7) — تغطية 100% للمنهج", "notes": ["أضفنا تلميحين متدرجين وقاعدة مركّزة لجميع تمارين منهج علم الأحياء للصف الثاني المتوسط (الفصول السبعة: علم التصنيف، كيف تصنف الكائنات الحية، الكائنات الحية البسيطة، مملكة النباتات، مملكة الحيوانات، البيئة ومكوناتها ودورات العناصر، والتوازن في النظام البيئي والمحافظة عليه — 106 تمارين و327 بنداً في 21 درساً) بنسبة تغطية 100%، لتكتمل ثلاثية مواد العلوم (الفيزياء والكيمياء وعلم الأحياء).", "أضفنا 289 تخصيصاً دقيقاً على مستوى البند لتغطية كل سؤال وتدريب ونشاط على حدة، بما يشمل التسمية الثنائية والممالك الخمس، والطليعيات والفطريات، والنباتات اللابذرية والبذرية والأنسجة الوعائية، واللافقريات والفقريات، ومكونات النظام البيئي ودورات العناصر، والمشكلات البيئية والمحميات الطبيعية."]},
        {"version": "7.8.40", "versionLabel": "v7.8.40", "date": "2026-12-24", "title": "إكمال التلميحات المتدرجة لكامل منهج الكيمياء (الفصول 1–6) — تغطية 100% للمنهج", "notes": ["أضفنا تلميحين متدرجين وقاعدة مركّزة لجميع تمارين منهج الكيمياء للصف الثاني المتوسط (الفصول الستة: العناصر والترابط الكيميائي، المركبات وقوى الترابط بين الجزيئات، الصيغ والتفاعلات الكيميائية، المحاليل والذوبان، الحوامض والقواعد، والدلائل الكيميائية والأملاح — 92 تمريناً و236 بنداً في 21 درساً) بنسبة تغطية 100%.", "أضفنا 194 تخصيصاً دقيقاً على مستوى البند لتغطية كل سؤال وتدريب ونشاط على حدة، بما يشمل البناء الذري وأعداد التأكسد، والروابط الأيونية والتساهمية، وقوى فان در فال والرابطة الهيدروجينية، وكتابة الصيغ وموازنة المعادلات، والمخاليط والمحاليل وعوامل الذوبان، والحوامض والقواعد (أرهينيوس)، والدلائل ومقياس pH، وتفاعلات التعادل والأملاح."]},
        {"version": "7.8.39", "versionLabel": "v7.8.39", "date": "2026-12-24", "title": "إكمال التلميحات المتدرجة لكامل منهج الفيزياء (الفصول 1–6) — تغطية 100% للمنهج", "notes": ["أضفنا تلميحين متدرجين وقاعدة مركّزة لجميع تمارين منهج الفيزياء للصف الثاني المتوسط (الفصول الستة: الحركة، قوانين الحركة، الشغل والقدرة والطاقة، الآلات البسيطة، الحركة الموجية والصوت، والضوء — 111 تمريناً و330 بنداً في 20 درساً) بنسبة تغطية 100%.", "أضفنا 286 تخصيصاً دقيقاً على مستوى البند لتغطية كل سؤال ومسألة ونشاط على حدة، بما يشمل تحويل البادئات، ومقارنة المسافة والإزاحة، وقوانين نيوتن والوزن، وحسابات الشغل والقدرة والطاقة، والعتلات والفائدة الميكانيكية والكفاءة، والصدى وسرعة الصوت بدلالة الحرارة، وانعكاس وانكسار الضوء والمرايا والعدسات."]},
        {"version": "7.8.38", "versionLabel": "v7.8.38", "date": "2026-12-24", "title": "إكمال التلميحات المتدرجة للجزء الثاني من الرياضيات (الفصول 5–7) — تغطية 100% للمنهج", "notes": ["أضفنا تلميحين متدرجين وقاعدة مركّزة لجميع تمارين الجزء الثاني من الرياضيات (الفصول الخامس والسادس والسابع: الهندسة والقياس + الهندسة الإحداثية + الإحصاء والاحتمالات — 145 تمريناً و481 بنداً في 23 درساً)، وبذلك اكتملت تغطية كامل منهج الرياضيات بجزأيه الأول والثاني (387 تمريناً و1,566 بنداً في 51 درساً) بنسبة 100%.", "أضفنا 397 تخصيصاً دقيقاً على مستوى البند للمهارات الهندسية والإحداثية والإحصائية، مثل عكس مبرهنات التوازي والأسطوانة والكرة واستبعاد القاعدة المشتركة، وقواعد الانعكاس والدوران والانسحاب، والتمثيل بالساق والورقة وبيان الشاربين والسحب دون إرجاع والفرق بين الاحتمال النظري والتجريبي."]},
        {"version": "7.8.37", "versionLabel": "v7.8.37", "date": "2026-12-24", "title": "إكمال التلميحات المتدرجة للجزء الأول من الرياضيات (الفصلان الثالث والرابع)", "notes": ["أضفنا تلميحين متدرجين وقاعدة مركّزة لجميع تمارين الفصلين الثالث والرابع من الرياضيات (الحدوديات والمقادير الجبرية + المعادلات والمتباينات — 116 تمريناً و550 بنداً في 14 درساً)، وبذلك اكتملت تغطية الجزء الأول من الرياضيات بنسبة 100%.", "خصّصنا تلميحات دقيقة على مستوى البند للمهارات المركّبة والحالات الخاصة مثل ضرب المقادير وقسمتها والتحليل، وحل معادلات القيمة المطلقة (بما فيها مجموعة الحل الخالية ∅)، وقلب رمز التباين عند الضرب أو القسمة على سالب، والضرب الصفري."]},
        {"version": "7.8.36", "versionLabel": "v7.8.36", "date": "2026-12-24", "title": "التلميحات المتدرجة للفصل الثاني من الرياضيات (الأعداد الحقيقية)", "notes": ["أضفنا تلميحين متدرجين وقاعدة مركّزة لجميع تمارين الفصل الثاني من الرياضيات (الأعداد الحقيقية — 59 تمريناً و286 بنداً في 7 دروس).", "خصّصنا تلميحات دقيقة على مستوى البند للتمارين المركّبة متعددة المهارات مثل تنسيب المقام والنظيرين الجمعي والضربي وعكس نظرية فيثاغورس وقانون المسافة."]},
        {"version": "7.8.35", "versionLabel": "v7.8.35", "date": "2026-12-24", "title": "ربط البطاقات المستحقة بالخطة اليومية وتلميحات الفصل الأول من الرياضيات", "notes": ["أصبحت بطاقات المراجعة المستحقة (SRS) تظهر تلقائياً ضمن خطة الطالب اليومية، وتفتح جلسة المراجعة بنقرة واحدة وتُنجَز تلقائياً عند إتمام المستحق.", "أضفنا تلميحين متدرجين وقاعدة مركّزة لجميع تمارين الفصل الأول من الرياضيات (الأعداد النسبية — 67 تمريناً في 7 دروس)، مع تعميم محرك التلميحات المتدرجة لبقية المواد.", "فعّلنا التحديث الانتقائي لكاش بيانات المناهج ببصمات SHA-256 وفحوصات الجودة الآلية CI لضمان وصول التحديثات دون إعادة تحميل صور الكتب."]},
        {"version": "7.8.29", "versionLabel": "v7.8.29", "date": "2026-12-20", "title": "إثراء اختبارات الفيزياء وعلم الأحياء", "notes": ["أضفنا 99 سؤالًا منهجيًا جديدًا (64 للفيزياء و35 لعلم الأحياء)؛ وبذلك اكتملت تغطية جميع المواد التسع بـ 5 أسئلة على الأقل لكل درس في المنظومة.", "صححنا إسناد الدروس وصفحات الكتاب للأسئلة السابقة في المادتين واستبدلنا أسئلة المراجعات المولّدة آليًا بأسئلة مرتبطة بنص الدروس."]},
        {"version": "7.8.28", "versionLabel": "v7.8.28", "date": "2026-12-20", "title": "إثراء اختبارات الكيمياء", "notes": ["أضفنا 59 سؤالًا للكيمياء للثاني المتوسط، وأصبح كل درس يتيح خمسة أسئلة على الأقل عند اختيار جميع المستويات.", "صححنا إسناد أسئلة سابقة وصفحاتها، وربطنا شرح الإجابة بالصيغ الكيميائية وموازنة المعادلات وخصائص المواد في المنهج."]},
        {"version": "7.8.27", "versionLabel": "v7.8.27", "date": "2026-12-20", "title": "إثراء اختبارات التربية الإسلامية", "notes": ["أضفنا 104 أسئلة للتربية الإسلامية للثاني المتوسط. يتيح كل درس خمسة أسئلة على الأقل عند اختيار جميع المستويات.", "صححنا إسناد أسئلة سابقة وصفحاتها، واستبدلنا أسئلة مولّدة كانت غير واضحة بأسئلة مرتبطة بنص الدرس."]},
        {"version": "7.8.26", "versionLabel": "v7.8.26", "date": "2026-12-19", "title": "التلميحات المتدرجة للمراجعة الشاملة الثانية", "notes": ["أضفنا تلميحين متدرجين في تمارين الوحدة الثامنة وأنشطة كتاب الطالب، وبذلك اكتملت تغطية الوحدات الثماني.", "ركّزنا شرح الحل على المطلوب في كل بند، مثل اختيار الزمن أو صياغة المبني للمجهول أو تمييز النصيحة من الإلزام."]},
        {"version": "7.8.25", "versionLabel": "v7.8.25", "date": "2026-12-19", "title": "تلميحات الوحدة السابعة وتوضيح بطاقات اللغة", "notes": ["أضفنا تلميحين متدرجين في تمارين العالم من حولنا والبيئة وأنشطة كتاب الطالب.", "أصبحت بطاقات اللغة تعرض نوع المهارة وعنوانها وشرحاً عربياً يتبعه مثال الكتاب، ومنها طلب الاقتراحات وتقديمها."]},
        {"version": "7.8.24", "versionLabel": "v7.8.24", "date": "2026-12-19", "title": "التلميحات المتدرجة لوحدة المهن والوظائف", "notes": ["أضفنا تلميحين متدرجين في تمارين الوحدة السادسة وأنشطة كتاب الطالب.", "يظهر شرح القاعدة عند طلب الحل، ويركّز على ما يحتاجه البند، مثل صياغة السؤال أو استخدام good at أو going to."]},
        {"version": "7.8.23", "versionLabel": "v7.8.23", "date": "2026-12-19", "title": "التلميحات المتدرجة لوحدة تلقي وإرسال المعلومات", "notes": ["أضفنا تلميحين متدرجين في تمارين الوحدة الخامسة وأنشطة كتاب الطالب.", "ركزنا شروح الحل على القرينة المناسبة لكل بند، مثل تحديد معنى الكلمة من السياق واختيار صيغة المبني للمجهول."]},
        {"version": "7.8.22", "versionLabel": "v7.8.22", "date": "2026-12-19", "title": "التلميحات المتدرجة للمراجعة الشاملة الأولى", "notes": ["أضفنا تلميحين متدرجين في أنشطة الاستماع والقراءة والتحدث والكتابة في الوحدة الرابعة، وتتوفر الإجابة أو طريقة العمل عند الطلب.", "راجعنا شروح الإجابات في المراجعة. يركّز الشرح على ما يحتاجه السؤال، مثل اختيار أداة الاستفهام أو صيغة used to."]},
        {"version": "7.8.21", "versionLabel": "v7.8.21", "date": "2026-12-19", "title": "التلميحات المتدرجة للوحدة الثالثة من الإنجليزية", "notes": ["أضفنا تلميحين متدرجين في أنشطة الرياضة والألعاب في كتاب الطالب وكراس النشاط.", "يظهر الحل أو شرح النشاط عند الطلب، وتتناول ملاحظات القواعد المركّزة أفعال الرياضة والمقارنة والعادات الماضية وصيغة الزمن المطلوبة في البند."]},
        {"version": "7.8.20", "versionLabel": "v7.8.20", "date": "2026-12-18", "title": "تصحيح تمارين القواعد السريعة", "notes": ["تظهر علامة الصح أو الخطأ عند اختيار إجابة في تمارين القواعد السريعة وأسئلة التحقق داخل المعلم الذكي، مع توضيح الإجابة الصحيحة."]},
        {"version": "7.8.19", "versionLabel": "v7.8.19", "date": "2026-12-18", "title": "تلميحات نمط الحياة الصحي وحلول إنجليزية أكثر تركيزاً", "notes": ["أضفنا تلميحين متدرجين في تمارين الوحدة الثانية من الإنجليزية وأنشطة كتاب الطالب.", "حل التمرين يعرض القاعدة التي يحتاجها البند، وتتوفر اللوحات الجامعة في معرض المراجعة.", "عند السؤال عن أداة محددة من أدوات الكمية، يشرح المعلم الأداة المطلوبة بمثال قصير."]},
        {"version": "7.8.18", "versionLabel": "v7.8.18", "date": "2026-12-17", "title": "التلميحات المتدرجة للوحدة الأولى من الإنجليزية", "notes": ["أضفنا تلميحين متدرجين في تمارين الوحدة الأولى من الإنجليزية، ويُفتح الحل عند الطلب.", "تتوفر التلميحات أيضاً في أنشطة كتاب الطالب، مع إرشاد ومرجع للصفحة، ورقم المقطع في أنشطة الاستماع الموثقة."]},
        {"version": "7.8.17", "versionLabel": "v7.8.17", "date": "2026-12-17", "title": "مراجع تمارين الإنجليزية وتلميحات المعلم الذكي", "notes": ["يعرض المعلم رقم التمرين واسم الكتاب والصفحة بالعربية، ويعرض نص السؤال الإنجليزي في سطر مستقل.", "يعتمد مرجع الصفحة على التمرين نفسه، مع توضيح نطاق الصفحات عند امتداده لأكثر من صفحة.", "تراعي التلميحات نوع المهمة، ومنها المقارنة وفهم المقروء والاستماع وإكمال الجمل."]},
        {"version": "7.8.16", "versionLabel": "v7.8.16", "date": "2026-12-16", "title": "بوابة خطة الطالب وتحسين المعلم الذكي", "notes": ["افتح خطتك اليومية من بوابة صورية تعرض المهام المتبقية والإنجاز والوقت المتاح.", "اقرأ رد المعلم من بدايته وتنقّل بين خطوات الحل في موضعها، مع إمكانية تكبير اللوحة.", "صححنا تعليل قسمة الكسور وتوحيد المقامات، ويظهر التعليل عندما تدل الخطوة على العملية."]},
        {"version": "7.8.15", "versionLabel": "v7.8.15", "date": "2026-12-16", "title": "تدريبات العربية للثاني المتوسط، الجزء الأول (المرحلة السابعة)", "notes": ["أصبح الجزء الأول من العربية يضم 255 سؤالاً في 40 درساً ومدخلاً، بحد أدنى خمسة أسئلة لكل مدخل عند اختيار جميع المستويات.", "أضفنا 156 سؤالاً بشرح للإجابات ومراجع للصفحات في المطالعة والقواعد والإملاء والتعبير والمعجم.", "صححنا أسئلة قديمة وإحالاتها، وأتحنا الأسئلة الجديدة في الاختبار المخصص والتدريب العلاجي."]},
        {"version": "7.8.14", "versionLabel": "v7.8.14", "date": "2026-12-15", "title": "تدريبات الاجتماعيات للثاني المتوسط (المرحلة السابعة)", "notes": ["يضم منهج الاجتماعيات 213 سؤالاً في 39 درساً ومراجعة، بخمسة أسئلة على الأقل لكل مدخل عند اختيار جميع المستويات.", "أضفنا 151 سؤالاً مع تفسير الإجابات ومراجع الصفحات، تشمل الجغرافيا والتاريخ والمراجعات.", "صححنا إحالات أسئلة سابقة إلى الدروس والصفحات، وأتحنا الأسئلة الجديدة في الاختبارات المخصصة والتدريب العلاجي."]},
        {"version": "7.8.13", "versionLabel": "v7.8.13", "date": "2026-12-15", "title": "تدريبات اللغة العربية للثاني المتوسط، الجزء الثاني (المرحلة السابعة)", "notes": ["يضم الجزء الثاني من العربية 244 سؤالاً في 40 درساً ومدخلاً، مع خمسة أسئلة على الأقل لكل درس عند اختيار جميع المستويات.", "أضفنا 145 سؤالاً في الفهم والاستنتاج والقواعد والإملاء والمعجم، مع تفسير الإجابة ومرجع الصفحة.", "نقلنا 12 سؤالاً إلى دروس القواعد المناسبة وصححنا مراجعها."]},
        {"version": "7.8.12", "versionLabel": "v7.8.12", "date": "2026-12-15", "title": "تدريبات الرياضيات للثاني المتوسط (المرحلة السابعة)", "notes": ["يتوفر 270 سؤالاً في الفصول السبعة، بحد أدنى خمسة أسئلة لكل درس أو مراجعة عند اختيار جميع المستويات.", "أضفنا 191 مسألة مع خطوات الحل ومراجع الصفحات، وربطنا 14 سؤالاً بلوحات توضيحية.", "تتوفر المسائل في الاختبار المخصص والتدريب العلاجي واختبار التحقق، مع تحسين عرض الأعداد السالبة والأزواج المرتبة."]},
        {"version": "7.8.11", "versionLabel": "v7.8.11", "date": "2026-12-15", "title": "تدقيق وإثراء بنك أسئلة اللغة الإنجليزية (المرحلة السابعة)", "notes": ["يتيح منشئ اختبار الإنجليزية 465 سؤالاً في 84 درساً ومدخلاً، بحد أدنى خمسة أسئلة لكل درس عند اختيار جميع المستويات.", "ترتبط 260 من هذه الأسئلة بصفحات كراس النشاط. وتعرض أسئلة الاستماع الجديدة المقتطف اللازم للإجابة.", "تتوفر الأسئلة الجديدة أيضاً للتدريب العلاجي واختبار التحقق، مع تثبيت معرّفات الأسئلة عند إعادة بناء الاختبار."]},
        {"version": "7.8.10", "versionLabel": "v7.8.10", "date": "2026-12-15", "title": "خطة الطالب اليومية", "notes": ["أضفنا «خطة الطالب اليومية» في الرئيسية: حدد وقتك بالدقائق لتظهر مهام قصيرة مرتّبة حسب المراجعات المستحقة وأولويات الدروس.", "توضح كل مهمة مدتها التقديرية وسبب اقتراحها والمطلوب فعله، مع أزرار مباشرة لفتح الدرس أو بدء التدريب أو التحقق.", "يمكنك إتمام المهام أو تأجيلها للغد واستئناف الخطة دون اتصال أو تكرار للمهام المنجزة، دون أي تغيير على متوسط درجات الاختبارات."]},
        {"version": "7.8.9", "versionLabel": "v7.8.9", "date": "2026-12-15", "title": "أولويات مراجعة الدروس والتدريب العلاجي", "notes": ["من الاختبارات، راجع أولويات الدروس في كل مادة. تُحسب دقة الدرس من الأسئلة المجاب عنها وتظهر المتروكة منفصلة.", "افتح الشرح والدرس وصفحة الكتاب عند توفرها، ثم جرّب التدريب واختبار تحقق قصيراً.", "تابع المقارنة وموعد المراجعة على الجهاز نفسه. لا تدخل نتائج العلاج في متوسط الاختبارات الأصلية."]},
        {"version": "7.8.8", "versionLabel": "v7.8.8", "date": "2026-12-15", "title": "مراجعة الاختبار والتدريب على ما فاتك", "notes": ["تعرض النتيجة عدد الإجابات الصحيحة والخاطئة والأسئلة التي تركتها دون إجابة.", "اختر «تدرّب على ما فاتك» لحل الأسئلة المتبقية مجدداً بترتيب جديد للخيارات دون تغيير درجتك الأصلية.", "بعد كل جولة يمكنك متابعة التدريب على ما تبقّى أو إعادة الاختبار كاملاً كمحاولة جديدة."]},
        {"version": "7.8.7", "versionLabel": "v7.8.7", "date": "2026-12-15", "title": "الدراسة بالهاتف • المعلم وفهرس الدروس", "notes": ["تتكيف لوحة المعلم والفهرس مع المساحة المتاحة عند ظهور لوحة المفاتيح.", "عند فتح الفهرس يظهر الدرس الحالي ضمن القائمة إذا كان متاحاً في نتائج البحث.", "أزرار أكبر للمس، مع اتجاه تلقائي للسؤال بالعربية والإنجليزية."]},
        {"version": "7.8.6", "versionLabel": "v7.8.6", "date": "2026-12-15", "title": "المعلم الذكي • إجابات مباشرة وتدريب على موضوع السؤال", "notes": ["اسأل عن معنى مفردة من بطاقات الإنجليزية بالعربية أو الإنجليزية، واستمع إلى نطقها ثم اختبر نفسك فيها.", "جرّب إعراب الأسماء الخمسة في جملة، أو احسب مسافة رحلة وإزاحتها من الأطوال والاتجاهات.", "اكتب «اختبرني» أو «خطوة بخطوة» لمتابعة آخر شرح في الدرس نفسه."]},
        {
          version: '7.8.0',
          versionLabel: 'v7.8.0',
          date: '2026-12-14',
          title: 'تطوير التشغيل السياقي للمنظومات التفاعلية وإصلاح شريط الترويسة — v7.8.0',
          notes: [
            'إصلاح قص واقتطاع زر «المكتبة» في شريط التنقل العلوي عند اختيار أي منهج وظهور زر «رجوع»، مع تحسين الاستجابة التلقائية للترويسة على مختلف الشاشات المكتبية.',
            'ترقية وضع «كيف يعمل؟» في جميع المنظومات التشريحية الـ 14 عبر المواد الثماني ليقتصر التشغيل التلقائي والخطوات المتتالية على العنصر أو الموضوع المختار فقط دون القفز العشوائي بين المواضيع.',
            'إضافة حقول إدخال رقمية مباشرة ومنزلقات تفاعلية متزامنة في المنظومات العلمية والرياضية مع تحديث حي لحظي للرسوم دون انقطاع أثناء السحب.'
          ]
        },
        {
          version: '7.7.1',
          versionLabel: 'v7.7.1',
          date: '2026-12-14',
          title: 'تحسين البحث بصفحات الإنجليزية (الطالب والنشاط) وتمييز كلمات الحل النموذجي — v7.7.1',
          notes: [
            'تطوير محرك البحث الشامل وفهرس اللغة الإنجليزية لتمييز صفحات كتاب الطالب (SB) وكتاب النشاط (AB) بشريط تصفية مخصص وشارات ملونة وأزرار انتقال سريعة لفتح الدرس أو صورة الصفحة.',
            'دعم صيغ البحث الطبيعية بالعربية والإنجليزية (مثل: كتاب الطالب 12، كتاب النشاط 12، ص 12، SB 12، AB 12) مع الانتقال والتمرير التلقائي نحو تمرين النشاط المطابق.',
            'تمييز الكلمات المختارة والمضافة في الحلول النموذجية لأسئلة الفراغات والاختيارات المعاد كتابتها بإبراز لوني وخط سفلي واضح في قاعة المذاكرة والبطاقات الذكية وملخصات الطباعة (A4).'
          ]
        },
        {
          version: '7.6.0',
          versionLabel: 'v7.6.0',
          date: '2026-12-14',
          title: 'بطاقات المراجعة الذكية بالتكرار المتباعد لجميع المواد التسعة — v7.6.0',
          notes: [
            'إطلاق منظومة «بطاقات المراجعة الذكية (Flashcards)» بنظام التكرار المتباعد (SM-2) أوفلاين 100% لجميع الكتب والمواد التسعة عبر الترويسة والرئيسية وقاعة المذاكرة.',
            'استخلاص تلقائي لآلاف البطاقات التفاعلية من القواعد والقوانين وبنك الاختبارات المنهجي (640 سؤالاً) وتمارين الدروس المحلولة مع دعم إنشاء وتعديل البطاقات المخصصة وطباعة A4.'
          ]
        },
        {
          version: '7.5.0',
          versionLabel: 'v7.5.0',
          date: '2026-12-14',
          title: 'تحسين واجهة قاعة المذاكرة والوصول لاختبارات الدروس والفصول وتنسيق التمارين والمعادلات',
          notes: [
            'تطوير زر «اختبار هذا الدرس» في فهرس المنهج ليفتح منشئ الاختبار المخصص مباشرةً مع تحديد الدرس الحالي تلقائياً وإتاحة التوسيع لكامل الفصل أو الطباعة الورقية (A4).',
            'توضيح مسمى تبويب «اختبارات الفصول (تفاعلي وورقي)» داخل مركز الامتحانات مع تحسين عرض التمارين والمعادلات الرياضية.'
          ]
        },
        {
          version: '7.4.0',
          versionLabel: 'v7.4.0',
          date: '2026-12-11',
          title: 'منشئ اختبار الفصل المخصص مع التوزيع المتوازن وتحليل الأداء وطباعة A4',
          notes: [
            'إضافة أداة «منشئ اختبار الفصل المخصص» في فهرس المنهج بقاعة المذاكرة ومركز الامتحانات لاختيار دروس الفصل ومستوى الصعوبة وعدد الأسئلة، مع التوزيع المتوازن وتحليل الإتقان وطباعة ورقية A4 مع مفتاح الحل.'
          ]
        },
        {
          version: '7.3.0',
          versionLabel: 'v7.3.0',
          date: '2026-12-11',
          title: 'تحسين واجهة عرض الدروس وتوحيد الشريط السياقي لقاعة المذاكرة',
          notes: [
            'توحيد أشرطة قاعة المذاكرة وترويسة الدرس في شريط سياقي نحيف، وإضافة زر طيّ وتوسيع سريع لفهرس المنهج مع تطوير لوحة المعلم الذكي كدرج جانبي.'
          ]
        },
        {
          version: '7.2.0',
          versionLabel: 'v7.2.0',
          date: '2026-12-11',
          title: 'توسعة مختبر المنظومات التفاعلية الشامل (14 منظومة تغطي الكتب التسعة والمواد الثماني)',
          notes: [
            'إضافة منظومات اللغة العربية الجزء الثاني وهرم الطاقة ودورات العناصر في علم الأحياء ليصل الإجمالي إلى 14 منظومة تفاعلية.'
          ]
        },
        {
          version: '7.1.0',
          versionLabel: 'v7.1.0',
          date: '2026-12-11',
          title: 'مختبر المنظومات التفاعلية الشامل (12 منظومة عبر المواد الثماني)',
          notes: [
            'إضافة 6 منظومات تفاعلية للرياضيات والإنجليزية والاجتماعيات والتربية الإسلامية وإطلاق المدخل الموحّد «🧩 مختبر المنظومات التفاعلية» مع القراءة الصوتية ثنائية اللغة.'
          ]
        },
        {
          version: '7.0.0',
          versionLabel: 'v7.0.0',
          date: '2026-12-11',
          title: 'مختبر التشريح التفاعلي للمنظومات (Interactive Anatomy) — الدفعة الأولى',
          notes: [
            'إطلاق 6 منظومات تفاعلية في الفيزياء والأحياء والكيمياء واللغة العربية داخل قاعة المذاكرة والمعلم الذكي ومعرض الرسوم.'
          ]
        },
        {
          version: '6.9.0',
          versionLabel: 'v6.9.0',
          date: '2026-12-08',
          title: 'المعلم الذكي التفاعلي السياقي — أزرار ومزايا مساعدة مباشرة',
          notes: [
            'أزرار «💡 تلميح» و«🤖 بسّط الحل» و«🪜 فكّك الخطوات» والشرح الفوري بتظليل النص والتحكم بمستوى الشرح وأزرار المتابعة.'
          ]
        },
        {
          version: '6.6.0',
          versionLabel: 'v6.6.0',
          date: '2026-12-02',
          title: 'تطوير الطباعة الورقية (A4) وتصدير التقارير والامتحانات أوفلاين',
          notes: [
            'إمكانية طباعة أوراق الامتحانات والتقارير مع الرسوم التوضيحية المتجهية وتصديرها للعمل بدون إنترنت.'
          ]
        },
        {
          version: '6.5.0',
          versionLabel: 'v6.5.0',
          date: '2026-12-02',
          title: 'البطاقات والمخططات التوضيحية التفاعلية للغة الإنجليزية',
          notes: [
            'إضافة 18 لوحة ومخططاً تفاعلياً (SVG) لقواعد وأزمنة وقصص اللغة الإنجليزية داخل الدروس ومعرض الرسوم.'
          ]
        },
        {
          version: '6.4.0',
          versionLabel: 'v6.4.0',
          date: '2026-12-02',
          title: 'الخرائط والمخططات التفاعلية للاجتماعيات والإسلامية والعربية',
          notes: [
            'إضافة 42 خريطة ومخططاً تفاعلياً داخل دروس الاجتماعيات والتربية الإسلامية واللغة العربية.'
          ]
        },
        {
          version: '6.3.0',
          versionLabel: 'v6.3.0',
          date: '2026-12-02',
          title: 'الرسوم التشريحية والتوضيحية المضمنة في علم الأحياء',
          notes: [
            'عرض الرسوم التوضيحية التفاعلية مباشرة داخل دروس وحلول علم الأحياء.'
          ]
        },
        {
          version: '6.2.0',
          versionLabel: 'v6.2.0',
          date: '2026-12-02',
          title: 'الرسوم التوضيحية التفاعلية داخل الحلول وردود المعلم الذكي',
          notes: [
            'دعم عرض الرسوم الهندسية والعلمية مباشرة داخل الحلول النموذجية وردود المعلم الذكي في الرياضيات والفيزياء والكيمياء.'
          ]
        },
        {
          version: '6.1.0',
          versionLabel: 'v6.1.0',
          date: '2026-12-02',
          title: 'واجهة البوابات الصورية الأربع ووضع التركيز الكامل',
          notes: [
            'تنظيم الصفحة الرئيسية في 4 بوابات صورية تفاعلية للتنقل السريع بين المناهج مع وضع التركيز الكامل أثناء المذاكرة.'
          ]
        },
        {
          version: '5.17.0',
          versionLabel: 'v5.17.0',
          date: '2026-12-01',
          title: 'البحث المباشر برقم الصفحة أو الفصل وتصفح الأغلفة',
          notes: [
            'إضافة البحث السريع برقم الصفحة أو الفصل داخل قاعة المذاكرة والبحث الشامل، وتفعيل النقر على أغلفة الكتب ومصغّرات الصفحات لفتحها فوراً.'
          ]
        },
        {
          version: '5.13.3',
          versionLabel: 'v5.13.3',
          date: '2026-11-27',
          title: 'القراءة المتتبعة جملةً بجملة في اللغة الإنجليزية',
          notes: [
            'تظليل الجمل وتتبّعها لحظياً بالتزامن مع القراءة الصوتية في نصوص اللغة الإنجليزية.'
          ]
        },
        {
          version: '5.4.0',
          versionLabel: 'v5.4.0',
          date: '2026-11-24',
          title: 'الوضع الليلي ومركز التقارير وتصدير النتائج',
          notes: [
            'إضافة زر التبديل بين الوضع النهاري والليلي والتلقائي، ومركز التقارير لتتبع تقدم الطالب وطباعة وتصدير النتائج.'
          ]
        },
        {
          version: '5.3.0',
          versionLabel: 'v5.3.0',
          date: '2026-11-24',
          title: 'البحث الشامل السريع (Ctrl+K) وتجربة الهاتف وإمكانية الوصول',
          notes: [
            'إضافة نافذة البحث الشامل عبر جميع الكتب، وشريط تنقل سفلي وأدراج منزلقة للهاتف، وأدوات تكبير الخط والتباين العالي.'
          ]
        },
        {
          version: '5.1.0',
          versionLabel: 'v5.1.0',
          date: '2026-11-03',
          title: 'منظومة الاختبارات التفاعلية المنهجية (640 سؤالاً)',
          notes: [
            'إضافة اختبارات تفاعلية شاملة لجميع الفصول والوحدات مع المؤقت والتصحيح الفوري والشهادة الرقمية.'
          ]
        }
      ]
    };
  }

  const hasCurrentFeatures = Array.isArray(dataToDisplay.whatsNew) && dataToDisplay.whatsNew.length > 0;
  const latestFeatureEntry = (!hasCurrentFeatures && Array.isArray(dataToDisplay.history) && dataToDisplay.history.length > 0)
    ? dataToDisplay.history[0]
    : null;
  const activeFeatureItems = hasCurrentFeatures
    ? dataToDisplay.whatsNew
    : (latestFeatureEntry ? (latestFeatureEntry.notes || latestFeatureEntry.whatsNew || []) : []);
  const activeFeatureTitle = hasCurrentFeatures
    ? dataToDisplay.title
    : (latestFeatureEntry ? `${latestFeatureEntry.title} (${latestFeatureEntry.versionLabel || ('v' + latestFeatureEntry.version)})` : dataToDisplay.title);

  const titleEl = document.getElementById('whatsNewModalTitle');
  if (titleEl) {
    titleEl.innerText = `ما الجديد في ${dataToDisplay.versionLabel || ('v' + dataToDisplay.version)}؟`;
  }

  const dateEl = document.getElementById('whatsNewModalDate');
  if (dateEl) {
    dateEl.innerText = dataToDisplay.date || 'ديسمبر 2026';
  }

  const badgeEl = document.getElementById('whatsNewModalVersionBadge');
  if (badgeEl) {
    badgeEl.innerText = dataToDisplay.versionLabel || ('v' + dataToDisplay.version);
  }

  const summaryTitle = document.getElementById('whatsNewReleaseSummaryTitle');
  if (summaryTitle && activeFeatureTitle) {
    summaryTitle.innerText = activeFeatureTitle;
  }

  const listEl = document.getElementById('whatsNewFeatureList');
  if (listEl && Array.isArray(activeFeatureItems)) {
    listEl.innerHTML = activeFeatureItems.map(item => `
      <div class="whatsnew-feature-item">
        <span class="whatsnew-feature-icon">✓</span>
        <div>${escapeHtml(item)}</div>
      </div>
    `).join('');
  }

  const historyEl = document.getElementById('whatsNewHistoryContent');
  if (historyEl && Array.isArray(dataToDisplay.history)) {
    historyEl.innerHTML = dataToDisplay.history.map(hist => {
      const rawVer = String(hist.version || '');
      const vLbl = hist.versionLabel || (rawVer.startsWith('v') ? rawVer : 'v' + rawVer);
      return `
        <div style="background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 8px; padding: 0.75rem; font-size: 0.8rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
            <strong style="color: var(--primary);">${escapeHtml(vLbl)} - ${escapeHtml(hist.title)}</strong>
            <span style="font-size: 0.72rem; color: var(--slate-500);">${escapeHtml(hist.date)}</span>
          </div>
          <ul style="margin: 0; padding-inline-start: 1.2rem; color: var(--slate-600); line-height: 1.5;">
            ${(hist.notes || hist.whatsNew || []).map(n => `<li>${escapeHtml(n)}</li>`).join('')}
          </ul>
        </div>
      `;
    }).join('');
  }

  const modalApplyBtn = document.getElementById('modalApplyUpdateBtn');
  if (modalApplyBtn) {
    if (fromUpdateBanner || (pendingUpdateData && compareVersions(pendingUpdateData.version, CURRENT_VERSION) > 0)) {
      modalApplyBtn.classList.remove('hidden');
    } else {
      modalApplyBtn.classList.add('hidden');
    }
  }

  const banner = document.getElementById('pwaUpdateNotification');
  if (banner && !banner.classList.contains('hidden')) {
    banner.classList.add('hidden');
    _updateBannerPausedByWhatsNew = true;
  }

  const modal = document.getElementById('whatsNewModal');
  if (modal) modal.classList.remove('hidden');
}

function closeWhatsNewModal() {
  const modal = document.getElementById('whatsNewModal');
  if (modal) modal.classList.add('hidden');
  lsSet(LAST_SEEN_VERSION_KEY, CURRENT_VERSION);

  if (_updateBannerPausedByWhatsNew) {
    _updateBannerPausedByWhatsNew = false;
    const banner = document.getElementById('pwaUpdateNotification');
    const dismissedVer = lsGet(DISMISSED_UPDATE_KEY);
    if (
      banner &&
      !_isApplyingSystemUpdate &&
      pendingUpdateData &&
      dismissedVer !== String(pendingUpdateData.version)
    ) {
      banner.classList.remove('hidden');
    }
  }
}

function toggleWhatsNewHistory() {
  const hist = document.getElementById('whatsNewHistoryContent');
  const icon = document.getElementById('historyToggleIcon');
  if (!hist) return;
  if (hist.classList.contains('hidden')) {
    hist.classList.remove('hidden');
    if (icon) icon.innerText = '▲';
  } else {
    hist.classList.add('hidden');
    if (icon) icon.innerText = '▼';
  }
}

// زيارة أولى = لا إصدار مقروء ولا أي بيانات سابقة للتطبيق (بما فيها مفتاح الحالة القديم)
function isFirstEverVisit() {
  const store = window.StorageService;
  if (!store) return false;
  return store.keys().length === 0 && store.getRaw(LEGACY_STORAGE_KEY) === null;
}

function checkWhatsNewOnStartup(isFirstVisit = false) {
  if (_whatsNewStartupScheduled) return;
  const targetFeaturesVer = (typeof CURRENT_FEATURES_VERSION !== 'undefined' && CURRENT_FEATURES_VERSION)
    ? CURRENT_FEATURES_VERSION
    : CURRENT_VERSION;
  if (isFirstVisit) {
    lsSet(LAST_SEEN_VERSION_KEY, targetFeaturesVer);
    return;
  }
  const lastSeen = lsGet(LAST_SEEN_VERSION_KEY);
  if (!lastSeen || compareVersions(targetFeaturesVer, lastSeen) > 0) {
    _whatsNewStartupScheduled = true;
    setTimeout(() => {
      // نافذة اختيار الصف فوقها فتتجمد، فتظهر «ما الجديد» في التشغيل التالي
      const welcome = document.getElementById('gradeWelcomeModal');
      if (welcome && !welcome.classList.contains('hidden')) return;
      const currentLastSeen = lsGet(LAST_SEEN_VERSION_KEY);
      if (!currentLastSeen || compareVersions(targetFeaturesVer, currentLastSeen) > 0) {
        showWhatsNewModal();
      }
    }, 1200);
  }
}

window.addEventListener('DOMContentLoaded', initApp);

// تسجيل Service Worker وتفعيل المراقبة اللحظية للتحديثات
if ('serviceWorker' in navigator && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
      .then(reg => {
        console.log('PWA Service Worker registered:', reg.scope);

        if (reg.waiting) {
          pendingServiceWorker = reg.waiting;
          checkForSystemUpdate(false);
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                pendingServiceWorker = newWorker;
                console.log('New PWA update installed and waiting!');
                checkForSystemUpdate(false);
              }
            });
          }
        });

        reg.update().catch(() => {});
      })
      .catch(err => console.log('Service Worker registration failed:', err));

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!refreshing && _isApplyingSystemUpdate) {
        refreshing = true;
        window.location.reload();
      }
    });
  });
}

// إدارة تثبيت تطبيق PWA (الزر المعتمد الموحد في شريط العنوان العلوي)
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const navBtn = document.getElementById('pwaInstallBtn');
  if (navBtn) navBtn.style.display = 'inline-flex';
});

async function installPWA() {
  if (!deferredPrompt) {
    alert('تطبيق النظام التعليمي جاهز! يمكنك تثبيته مباشرة عبر أيقونة التثبيت (Install App) في شريط عنوان المتصفح أو قائمة الخيارات.');
    return;
  }
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === 'accepted') {
    const navBtn = document.getElementById('pwaInstallBtn');
    if (navBtn) navBtn.style.display = 'none';
  }
  deferredPrompt = null;
}

window.addEventListener('appinstalled', () => {
  console.log('PWA installed successfully');
  const navBtn = document.getElementById('pwaInstallBtn');
  if (navBtn) navBtn.style.display = 'none';
  alert('تم تثبيت التطبيق بنجاح على جهازك!');
});

// معالج لوحة المفاتيح الموحّد: اختصارات البحث الشامل + تقليب صفحات الكتاب + Escape
window.addEventListener('keydown', (e) => {
  const activeTag = (document.activeElement && document.activeElement.tagName) ? document.activeElement.tagName.toUpperCase() : '';
  const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable);

  // اختصار البحث الشامل Ctrl+K / Cmd+K أو '/' خارج حقول الكتابة
  if (((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) || (!isTyping && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === '/')) {
    if (typeof openGlobalSearchModal === 'function') {
      e.preventDefault();
      openGlobalSearchModal();
      return;
    }
  }

  // تقليب صفحات عارض الكتاب بالأسهم (RTL: اليسار للصفحة التالية، اليمين للسابقة)
  const bookModal = document.getElementById('bookPageModal');
  if (bookModal && !bookModal.classList.contains('hidden') && !isTyping && typeof navModalBookPage === 'function') {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      navModalBookPage(1);
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      navModalBookPage(-1);
      return;
    }
  }

  if (e.key !== 'Escape') return;
  const modalCloseMap = [
    ['gradeWelcomeModal', () => window.OfflineManager && window.OfflineManager.closeWelcome()],
    ['offlineBooksModal', () => window.OfflineManager && window.OfflineManager.close()],
    ['reportErrorModal', () => window.StudentSafety && window.StudentSafety.closeReport()],
    ['flashcardsModal',() => typeof closeFlashcardsModal === 'function' && closeFlashcardsModal()],
    ['customQuizBuilderModal', () => typeof closeCustomQuizBuilder === 'function' && closeCustomQuizBuilder()],
    ['globalSearchModal', () => typeof closeGlobalSearchModal === 'function' && closeGlobalSearchModal()],
    ['reportsCenterModal', () => typeof closeReportsCenterModal === 'function' && closeReportsCenterModal()],
    ['bookPageModal', () => closeBookPageModal()],
    ['diagramViewerModal', () => closeDiagramViewerModal()],
    ['anatomyLabModal', () => closeInteractiveAnatomyModal()],
    ['anatomyHubModal', () => closeAnatomyHubModal()],
    ['diagramsGalleryModal', () => closeDiagramsGalleryModal()],
    ['chapterReviewsModal', () => closeChapterReviewsModal()],
    ['voiceStudioModal', () => closeVoiceStudioModal()],
    ['addCurriculumModal', () => closeAddModal()],
    ['whatsNewModal', () => closeWhatsNewModal()]
  ];
  for (const [id, closeFn] of modalCloseMap) {
    const el = document.getElementById(id);
    if (el && !el.classList.contains('hidden')) {
      closeFn();
      return;
    }
  }
  if (window.A11yManager && typeof window.A11yManager.hasOpenMobileDrawer === 'function' && window.A11yManager.hasOpenMobileDrawer()) {
    closeMobileStudyDrawers(true);
  }
});
