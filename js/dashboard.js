// =========================================================================
// لوحة التحكم، قائمة المناهج، الواجهة النشطة، وأشرطة السياق
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

window.dashboardSelectedCurrId = null;
window.activeVisualPortal = null;
const LAST_RESUME_STORAGE_KEY = 'interactive_edu_last_resume';

function resetHomeToNeutralState() {
  if (typeof audioPlayer !== 'undefined' && typeof audioPlayer.stop === 'function') {
    audioPlayer.stop();
  }
  if (typeof closeMobileStudyDrawers === 'function') {
    closeMobileStudyDrawers(false);
  }
  window.dashboardSelectedCurrId = null;
  window.activeVisualPortal = null;
  if (typeof appData === 'object' && appData) {
    appData.currentLessonId = null;
  }
  if (typeof saveData === 'function') {
    saveData();
  }
  if (typeof NavManager === 'undefined' && window.location.hash && window.location.hash !== '#dashboard') {
    try {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch (_) {}
  }
}

function clearDashboardCurriculumSelection() {
  window.dashboardSelectedCurrId = null;
  renderDashboardCurriculaQuickBar();
  renderActiveSubjectShowcase();
  syncHeroPrimaryAction();
}

function scrollToCurriculaPicker() {
  const sec = document.getElementById('dashboardCurriculaSection');
  if (sec) {
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  const bar = document.getElementById('dashboardCurriculaQuickBar');
  if (bar) {
    bar.classList.remove('curricula-focus-ring');
    void bar.offsetWidth;
    bar.classList.add('curricula-focus-ring');
    setTimeout(() => bar.classList.remove('curricula-focus-ring'), 1100);
  }
}

function syncHeroPrimaryAction() {
  const btn = document.getElementById('heroContinueStudyBtn');
  const label = document.getElementById('heroContinueStudyLabel');
  if (!btn || !label) return;
  const iconEl = btn.querySelector('.hero-cta-icon');
  const arrowEl = btn.querySelector('.hero-cta-arrow');
  const selectedId = window.dashboardSelectedCurrId;

  if (selectedId) {
    const idNum = Number(selectedId);
    const cfg = SUBJECT_SHOWCASE_CONFIG[idNum];
    const curr = (appData.curriculums || []).find(c => c && Number(c.id) === idNum);
    const shortName = cfg ? cfg.shortName : (curr ? (curr.subject || curr.name) : 'المادة المختارة');
    label.innerText = `دخول قاعة المذاكرة: ${shortName}`;
    if (iconEl) iconEl.innerText = '📖';
    if (arrowEl) arrowEl.innerText = '⮞';
    btn.onclick = () => openSubjectTab(idNum);
  } else {
    label.innerText = 'استكشف المناهج وابدأ الدراسة';
    if (iconEl) iconEl.innerText = '📚';
    if (arrowEl) arrowEl.innerText = '⌄';
    btn.onclick = () => scrollToCurriculaPicker();
  }
}

// تصميم واجهة 2: شريط أزرار المناهج والمقررات بالصفحة الرئيسية (مشتق تلقائياً من SUBJECT_REGISTRY)
function renderDashboardCurriculaQuickBar() {
  const container = document.getElementById('dashboardCurriculaQuickBar');
  if (!container) return;

  const selectedId = window.dashboardSelectedCurrId !== null && window.dashboardSelectedCurrId !== undefined
    ? Number(window.dashboardSelectedCurrId)
    : null;

  const registry = typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : [];
  container.innerHTML = registry.map((s) => {
    const isActive = selectedId === s.id;
    const c = s.colors || {};
    const badgeHtml = isActive
      ? `<span style="background: ${c.accent}; color: #fff; font-size: 0.65rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">النشط ✓</span>`
      : `<span style="background: ${c.soft}; color: ${c.accentText}; font-size: 0.65rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px;">${escapeHtml(s.quickBadge || 'وفق الكتاب')}</span>`;

    return `
    <button type="button" aria-pressed="${isActive ? 'true' : 'false'}" class="curr-nav-btn ${s.navBtnClass} ${isActive ? 'active-curr' : ''}" data-action="select-curriculum-dashboard" data-arg="${s.id}" title="تحديد منهج ${escapeHtml(s.shortName)}">
      <div class="curr-btn-icon-box" style="font-size: 1.6rem; width: 44px; height: 44px; border-radius: 10px; background: ${c.soft}; color: ${c.accentText}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">${s.icon}</div>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.3rem;">
          <strong style="font-size: 0.92rem; color: var(--slate-900);">${escapeHtml(s.shortName)}</strong>
          ${badgeHtml}
        </div>
        <div style="font-size: 0.74rem; color: var(--slate-500); font-weight: 600; margin-top: 0.15rem;">${escapeHtml(s.quickSummary)}</div>
      </div>
    </button>`;
  }).join('');
}

// شريط تبويبات المناهج الفردية في بوابة المناهج والمواد (مشتق تلقائياً من SUBJECT_PRIMARY_GROUPS)
function renderCurriculaTabsNav() {
  const nav = document.getElementById('curriculaTabsNav');
  if (!nav) return;

  if (!currentCurriculumViewTab) {
    const activeReg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(appData.currentCurriculumId) : null;
    currentCurriculumViewTab = activeReg ? activeReg.curriculaTabId : 3;
  }

  const groups = typeof SUBJECT_PRIMARY_GROUPS !== 'undefined' ? SUBJECT_PRIMARY_GROUPS : [];
  const tabsHtml = groups.map((s) => {
    const isAct = currentCurriculumViewTab === s.curriculaTabId;
    const c = s.colors || {};
    const tabArg = typeof s.curriculaTabId === 'string' ? `'${s.curriculaTabId}'` : s.curriculaTabId;
    const badgeStyle = isAct
      ? `background: ${c.tabBadgeBg}; color: ${c.tabBadgeText};`
      : 'background: #e2e8f0; color: #475569;';
    return `
    <button type="button" role="tab" aria-selected="${isAct ? 'true' : 'false'}" class="curricula-tab-btn ${isAct ? 'active ' + s.curriculaTabClass : ''}" data-action="set-curriculum-view-tab" data-arg="${tabArg}">
      <span>${s.groupIcon || s.icon}</span>
      <span>${escapeHtml(s.tabLabel || s.shortName)}</span>
      <span class="curr-pill-badge" style="font-size:0.68rem; padding: 0.15rem 0.45rem; border-radius: 4px; ${badgeStyle}">${escapeHtml(s.tabBadge)}</span>
    </button>`;
  }).join('');

  nav.innerHTML = tabsHtml + `
    <button type="button" role="tab" aria-selected="${currentCurriculumViewTab === 'all' ? 'true' : 'false'}" class="curricula-tab-btn ${currentCurriculumViewTab === 'all' ? 'active all' : ''}" data-action="set-curriculum-view-tab" data-arg="'all'">
      <span>🌐</span>
      <span>عرض كافة المناهج</span>
    </button>
  `;
}

function setCurriculumViewTab(tabMode) {
  currentCurriculumViewTab = tabMode;
  renderCurriculaTabsNav();
  renderCurriculumsList();
}

function getDashboardActiveGradeId() {
  if (typeof GradeRegistry !== 'undefined' && typeof GradeRegistry.getActiveId === 'function') {
    return GradeRegistry.getActiveId();
  }
  return 'g8';
}

function renderGradeSwitcherUI() {
  const activeGradeId = getDashboardActiveGradeId();
  const gradeReg = (typeof GradeRegistry !== 'undefined' && GradeRegistry.all) ? GradeRegistry.all() : [];
  const gradeDef = (typeof GradeRegistry !== 'undefined' && GradeRegistry.getById) ? GradeRegistry.getById(activeGradeId) : null;
  const gSubs = (typeof SubjectRegistry !== 'undefined' && SubjectRegistry.forGrade)
    ? SubjectRegistry.forGrade(activeGradeId)
    : [];
  const gGroups = (typeof SubjectRegistry !== 'undefined' && SubjectRegistry.primaryGroupsForGrade)
    ? SubjectRegistry.primaryGroupsForGrade(activeGradeId)
    : [];

  const pillsWrap = document.getElementById('gradeSwitcherPills');
  if (pillsWrap && gradeReg.length > 0) {
    pillsWrap.innerHTML = gradeReg.map((g) => {
      const isAct = g.id === activeGradeId;
      const count = (typeof SubjectRegistry !== 'undefined' && SubjectRegistry.forGrade)
        ? SubjectRegistry.forGrade(g.id).length
        : 0;
      const tagLabel = g.isPilot ? 'تجريبي' : `${count} كتب`;
      return `
        <button type="button" class="grade-pill-btn ${isAct ? 'active' : ''}" data-action="select-grade" data-arg="${g.id}" aria-pressed="${isAct ? 'true' : 'false'}">
          <span>${g.icon}</span><span>${escapeHtml(g.label)}</span><span class="grade-pill-tag ${g.isPilot ? 'is-pilot' : ''}">${escapeHtml(tagLabel)}</span>
        </button>
      `;
    }).join('');
  }

  const hintEl = document.getElementById('gradeSwitcherHint');
  if (hintEl) {
    if (gradeDef && gradeDef.isPilot) {
      hintEl.textContent = gradeDef.description;
      hintEl.classList.remove('hidden');
    } else {
      hintEl.textContent = '';
      hintEl.classList.add('hidden');
    }
  }

  const totalLessons = gSubs.reduce((acc, s) => acc + (s.metaLessonsCount || 0), 0);
  const totalRules = gSubs.reduce((acc, s) => acc + (s.metaRulesCount || 0), 0);
  const totalQuizQuestions = gSubs.reduce((acc, s) => acc + (s.metaQuizQuestionsCount || 0), 0);
  const totalModels = gGroups.reduce((acc, s) => acc + ((s.exams && s.exams.modelsCount) || 0), 0);
  const totalScannedPages = gSubs.filter(s => s.hasScannedPages !== false).reduce((acc, s) => acc + (s.pagesCount || 0) + (s.activityPagesCount || 0), 0);
  const isPilot = Boolean(gradeDef && gradeDef.isPilot);

  const eyebrowText = document.getElementById('portalHomeEyebrowText');
  if (eyebrowText) {
    eyebrowText.textContent = isPilot
      ? `${gradeDef.fullName} • وحدة تجريبية مستقلة (المرحلة العاشرة) • مع حفظ كامل لنتائج الثاني المتوسط`
      : homeEyebrowText();
  }

  const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  setTxt('portalStudyBadge', isPilot ? `${gSubs.length} كتاب تجريبي • ${totalLessons} دروس` : `${gSubs.length} كتب • ${totalLessons} درساً`);
  setTxt('portalStudyTitle', 'بيئة تعليمية');
  setTxt('portalStudyDesc', isPilot
    ? 'الوحدة الأولى التجريبية للعلوم (النباتات والحيوانات) بالتمارين المحلولة والتلميحات والرسوم'
    : 'المناهج الدراسية، القارئ الصوتي، والمعلم الذكي الموثق');
  setTxt('portalStudyMiniIcons', gGroups.map(s => s.icon).join(' '));

  setTxt('portalGrammarBadge', isPilot ? `${totalRules} مفهوماً • ${gGroups.length} مادة` : `${totalRules} قاعدة • ${gGroups.length} مواد`);
  setTxt('sectionGrammarPill', `${totalRules} قاعدة • ${gGroups.length} مواد`);
  setTxt('portalGrammarTitle', isPilot ? 'بنك المفاهيم' : 'بنك القواعد');
  setTxt('portalGrammarDesc', isPilot
    ? 'مفاهيم النباتات الزهرية واللازهرية والحيوانات الفقرية واللافقرية مبسّطة ومصنّفة'
    : 'القواعد النحوية، القوانين الفيزيائية، النظريات الرياضية، والمفاهيم');
  setTxt('portalGrammarMiniIcons', isPilot ? '🌱 12 مفهوماً موثقاً للوحدة الأولى' : `💡 ${gGroups.map(s => s.metaRulesCount || 0).join('+')}`);

  setTxt('portalExamsBadge', isPilot ? `${totalModels} نموذج • ${totalQuizQuestions} سؤالاً` : `${totalModels} نموذجاً • ${totalQuizQuestions} سؤالاً`);
  setTxt('sectionExamsPill', `${totalModels} نموذجاً • ${totalQuizQuestions} سؤالاً`);
  setTxt('portalExamsDesc', isPilot
    ? 'نموذج اختبار الوحدة الأولى وحلوله النموذجية مع 24 سؤالاً تفاعلياً مستقلاً'
    : 'نماذج تدريبية شاملة وشهرية بالحلول النموذجية واختبارات تدريبية فورية');
  setTxt('portalExamsMiniIcons', isPilot ? '🏆 معرّفات مستقلة (g5 / 501)' : `🏆 ${totalModels} نموذجاً • ${totalQuizQuestions} سؤالاً`);

  setTxt('portalLibraryBadge', totalScannedPages > 0 ? `${gSubs.length} كتب • ${totalScannedPages.toLocaleString('en-US')} صفحة` : '6 لوحات SVG • PDF قريباً');
  setTxt('portalLibraryTitle', isPilot ? 'الرسوم والأطلس' : 'المكتبة الرقمية');
  setTxt('portalLibraryDesc', isPilot
    ? 'استعرض الرسوم التوضيحية المتجهية الستة للوحدة الأولى ريثما يُضاف ملف الكتاب المصوّر'
    : 'تصفح صفحات الكتب المدرسية الأصلية عالية الدقة مع التكبير والاستماع');
  setTxt('portalLibraryMiniIcons', isPilot ? '🎨 رسوم SVG جاهزة أوفلاين 100%' : '📚 كتاب الطالب وكراس النشاط');
}
window.renderGradeSwitcherUI = renderGradeSwitcherUI;

// تحديث إحصائيات لوحة التحكم الشاملة لمناهج الصف النشط
function renderDashboard() {
  const activeGradeId = getDashboardActiveGradeId();
  renderGradeSwitcherUI();

  const currs = (appData.curriculums || []).filter(c => {
    if (!c || c.id === 1) return false;
    if (c.name && (c.name.includes('دليل وثيقة') || c.name.includes('وثيقة النظام'))) return false;
    if (c.subject && (c.subject.includes('هندسة النظم') || c.subject.includes('وثيقة'))) return false;
    const reg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(c.id) : null;
    if (reg) return (reg.gradeId || 'g8') === activeGradeId;
    return activeGradeId === 'g8';
  });
  // حساب عدد المواد والمناهج المعتمدة تلقائياً عبر SUBJECT_REGISTRY للصف النشط
  const officialSubjects = new Set();
  currs.forEach(c => {
    const reg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(c.id) : null;
    if (reg) {
      officialSubjects.add(reg.key);
    } else {
      officialSubjects.add(c.id);
    }
  });
  document.getElementById('statCurriculums').innerText = officialSubjects.size || 1;
  
  let totalChapters = 0;
  let totalLessons = 0;

  currs.forEach(c => {
    const chaps = getCurriculumChapters(c);
    if (chaps && chaps.length > 0) {
      totalChapters += chaps.length;
      chaps.forEach(ch => {
        totalLessons += (ch.lessons || []).length;
      });
    } else {
      totalChapters += (c.metaChaptersCount || 0);
      totalLessons += (c.metaLessonsCount || 0);
    }
  });

  const groupsForRules = (typeof SubjectRegistry !== 'undefined' && SubjectRegistry.primaryGroupsForGrade)
    ? SubjectRegistry.primaryGroupsForGrade(activeGradeId)
    : (typeof SUBJECT_PRIMARY_GROUPS !== 'undefined' ? SUBJECT_PRIMARY_GROUPS : []);
  let totalGrammarCount = 0;
  const ruleBreakdownParts = [];
  groupsForRules.forEach((s) => {
    const loadedArr = s.rulesKey && Array.isArray(window[s.rulesKey]) ? window[s.rulesKey] : null;
    const cnt = (loadedArr && loadedArr.length) ? loadedArr.length : (s.metaRulesCount || 0);
    totalGrammarCount += cnt;
    ruleBreakdownParts.push(`${cnt} ${s.compactLabel || s.shortName}`);
  });

  document.getElementById('statChapters').innerText = totalChapters || 0;
  document.getElementById('statLessons').innerText = totalLessons || 0;
  
  const statGrammarEl = document.getElementById('statGrammar');
  if (statGrammarEl) {
    statGrammarEl.innerText = totalGrammarCount + ' قاعدة ومفهوماً';
    statGrammarEl.title = `إجمالي القواعد والمفاهيم الموثقة لهذا الصف: ${ruleBreakdownParts.join(' + ')}`;
  }

  renderDashboardCurriculaQuickBar();
  renderActiveSubjectShowcase();
  if (typeof renderPortalResumeStrip === 'function') renderPortalResumeStrip();
  if (window.DailyPlanManager && typeof window.DailyPlanManager.render === 'function') window.DailyPlanManager.render();
  if (typeof renderPortalStage === 'function') renderPortalStage(window.activeVisualPortal || null);
}

// عرض بطاقات المناهج بأسلوب المنصات العالمية بدون تكرار
function renderCurriculumsList() {
  const container = document.getElementById('curriculumsContainer');
  if (!container) return;
  container.innerHTML = '';

  const currs = (appData.curriculums || []).filter(c => 
    c && c.id !== 1 && 
    !(c.name && (c.name.includes('دليل وثيقة') || c.name.includes('وثيقة النظام'))) && 
    !(c.subject && (c.subject.includes('هندسة النظم') || c.subject.includes('وثيقة')))
  );

  const showEng = currentCurriculumViewTab === 3 || currentCurriculumViewTab === 'all';
  const showArab = currentCurriculumViewTab === 'arabic' || currentCurriculumViewTab === 'all';
  const showIslamic = currentCurriculumViewTab === 6 || currentCurriculumViewTab === 'all';
  const showPhysics = currentCurriculumViewTab === 7 || currentCurriculumViewTab === 'all';
  const showMath = currentCurriculumViewTab === 8 || currentCurriculumViewTab === 'all';
  const showSocial = currentCurriculumViewTab === 9 || currentCurriculumViewTab === 'all';
  const showChemistry = currentCurriculumViewTab === 10 || currentCurriculumViewTab === 'all';
  const showBiology = currentCurriculumViewTab === 11 || currentCurriculumViewTab === 'all';

  // 1. بطاقة منهج اللغة الإنجليزية
  if (showEng) {
  const engCurr = currs.find(c => c.id === 3);
  if (engCurr) {
    const div = document.createElement('div');
    div.className = 'card curr-card';
    div.style.cssText = 'padding: 0; overflow: hidden; border-radius: 18px; border: 1px solid var(--slate-200); box-shadow: var(--shadow); transition: transform 0.25s ease, box-shadow 0.25s ease; grid-column: 1 / -1; margin-bottom: 1.5rem;';
    div.innerHTML = `
      <div style="display: flex; gap: 1.5rem; padding: 1.5rem; align-items: stretch; background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); flex-wrap: wrap;">
        <div class="book-cover-clickable" role="button" tabindex="0" data-action="open-digital-library-reader" data-curr-id="${engCurr.id}" data-page="1" data-book-type="student" data-activate-keys="true" title="انقر لتصفح صفحات كتاب اللغة الإنجليزية" aria-label="تصفح صفحات ${escapeHtml(engCurr.name)}" style="width: 125px; height: 180px; border-radius: 10px; overflow: hidden; flex-shrink: 0; box-shadow: -8px 10px 22px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06); background: #1e1b4b;">
          <img src="./book_images/page_1.webp" alt="${escapeHtml(engCurr.name)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" data-hide-on-error="true">
        </div>
        <div style="flex: 1 1 380px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.4rem;">
              <span class="curr-badge" style="background: var(--primary-light); color: var(--primary); font-weight: 800; font-size: 0.75rem; padding: 0.25rem 0.65rem; border-radius: 6px;">English for Iraq</span>
              <span style="background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">✅ وفق كتاب الوزارة • مكتمل 100%</span>
              <span style="background: var(--slate-100); color: var(--slate-700); padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.72rem; font-weight: 700;">الصف: ${engCurr.grade || 'الثاني متوسط'}</span>
            </div>
            <h3 style="font-size: 1.35rem; font-weight: 900; margin-bottom: 0.4rem; color: var(--slate-900); display: flex; align-items: center; gap: 0.5rem;">
              <span>📘</span>
              <span>${engCurr.name}</span>
            </h3>
            <p style="font-size: 0.86rem; color: var(--slate-600); line-height: 1.65; margin-bottom: 0.85rem;">
              منهاج تفاعلي متكامل يشمل قراءة نصوص كتاب الطالب وكتاب النشاط بصوت بشري فصيح طبيعي، تتبع الكلمات اللحظي، بنك القواعد النحوية الشامل (43 قاعدة ومفهوماً)، ونماذج الامتحانات الشاملة والشهرية وحلولها النموذجية مع ميزة الطباعة الورقية والتدريب التفاعلي.
            </p>
            <div style="display: flex; gap: 0.45rem; flex-wrap: wrap; margin-bottom: 0.5rem;">
              <span style="background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 800;">📚 8 وحدات و 76 درساً</span>
              <span style="background: #fef3c7; color: #92400e; border: 1px solid #fde68a; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 800;">💡 43 قاعدة ومفهوماً</span>
              <span style="background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 800;">📝 الامتحان النهائي الشامل 100 درجة</span>
            </div>
          </div>
          
          <div style="display: flex; gap: 0.6rem; border-top: 1px solid var(--slate-100); padding-top: 0.85rem; margin-top: 0.5rem; flex-wrap: wrap;">
            <button class="btn btn-primary" data-action="open-subject-tab" data-arg="${engCurr.id}" style="font-weight: 800; background: linear-gradient(135deg, #4338ca, #6366f1); border: none; padding: 0.65rem 1.4rem; font-size: 0.92rem; box-shadow: 0 4px 14px rgba(67, 56, 202, 0.3);">
              📖 دخول قاعة المذاكرة والدروس ⮞
            </button>
            <button class="btn btn-secondary" data-action="open-reviews-modal" data-arg="english" style="background: #eef2ff; color: #4338ca; border-color: #c7d2fe; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
              🎯 تمارين الكراس والمراجعات (8 وحدات)
            </button>
            <button class="btn btn-secondary" data-action="open-past-exams-tab" data-arg="midyear" style="background: #ecfdf5; color: #065f46; border-color: #a7f3d0; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
              📝 نماذج الامتحانات والأسئلة
            </button>
            <button class="btn btn-secondary" data-action="switch-tab" data-arg="grammar" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
              💡 بنك القواعد النحوية
            </button>
            <button class="btn btn-secondary" data-action="open-diagrams-gallery" data-subject="english" style="background: #eef2ff; color: #4338ca; border-color: #c7d2fe; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
              🎨 المخططات والقصص (18 لوحة)
            </button>
          </div>
        </div>
      </div>
    `;
    container.appendChild(div);
  }

  }

  // 2. بطاقة موحدة لمنهج اللغة العربية يتفرع منها الجزء الأول والجزء الثاني
  if (showArab) {
  const arP1Curr = currs.find(c => c.id === 4);
  const arP2Curr = currs.find(c => c.id === 5);

  if (arP1Curr || arP2Curr) {
    const div = document.createElement('div');
    div.className = 'card curr-card';
    div.style.cssText = 'padding: 0; overflow: hidden; border-radius: 18px; border: 1.5px solid #a7f3d0; box-shadow: 0 10px 25px -5px rgba(5, 150, 105, 0.12); grid-column: 1 / -1; margin-bottom: 1.75rem; background: #ffffff;';
    div.innerHTML = `
      <!-- رأس البطاقة الموحدة لمادة اللغة العربية -->
      <div style="padding: 1.5rem 1.75rem 1.25rem; background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%); border-bottom: 1.5px solid #d1fae5;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.75rem;">
          <div>
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.4rem;">
              <span class="curr-badge" style="background: #059669; color: #ffffff; font-weight: 900; font-size: 0.78rem; padding: 0.25rem 0.75rem; border-radius: 6px;">وفق كتاب الوزارة</span>
              <span style="background: #ffffff; color: #065f46; border: 1px solid #a7f3d0; padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">✅ المنهج الشامل بجزأيه الأول والثاني • مكتمل 100%</span>
              <span style="background: #ffffff; color: var(--slate-700); border: 1px solid var(--slate-200); padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 700;">الصف: الثاني متوسط</span>
            </div>
            <h3 style="font-size: 1.5rem; font-weight: 900; margin: 0 0 0.4rem; color: #064e3b; display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.75rem;">📚</span>
              <span>مادة اللغة العربية - الصف الثاني المتوسط</span>
            </h3>
            <p style="font-size: 0.88rem; color: #065f46; line-height: 1.65; margin: 0; max-width: 900px;">
              مبني على كتابي اللغة العربية الصادرين عن وزارة التربية العراقية، بكامل أجزائه ونصوصه المشكولة بالحركات، متضمناً 20 وحدة دراسية و 80 درساً شاملاً و 272 صفحة أصلية بدقة فائقة 130 DPI، بنك القواعد النحوية والإملائية (18 قاعدة تفصيلية مع الأمثلة والشواهد والإعراب)، والقراءة الصوتية الفصيحة التفاعلية.
            </p>
          </div>

          <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
            <span style="background: #ffffff; color: #047857; border: 1.5px solid #a7f3d0; font-weight: 800; font-size: 0.8rem; padding: 0.4rem 0.85rem; border-radius: 9999px;">
              📖 272 صفحة أصلية
            </span>
            <span style="background: #ffffff; color: #92400e; border: 1.5px solid #fde68a; font-weight: 800; font-size: 0.8rem; padding: 0.4rem 0.85rem; border-radius: 9999px;">
              💡 18 قاعدة نحوية وإملائية
            </span>
          </div>
        </div>
      </div>

      <!-- تفريع المنهج: الفرعان المتفرعان (كتاب الجزء الأول وكتاب الجزء الثاني) -->
      <div style="padding: 1.5rem 1.75rem; background: #ffffff;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem;">
          <span style="font-size: 0.92rem; font-weight: 900; color: var(--slate-800); display: flex; align-items: center; gap: 0.4rem;">
            <span>🌿</span> يتفرع المنهج إلى كتابين مقررين:
          </span>
          <span style="font-size: 0.78rem; color: var(--slate-500);">اختر الجزء المطلوب لمباشرة قاعة المذاكرة والدروس</span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 1.25rem;">
          
          <!-- الفرع الأول: كتاب الجزء الأول -->
          <div class="arabic-branch-card ${appData.currentCurriculumId === 4 ? 'active-card' : ''}">
            <div style="display: flex; gap: 1rem; align-items: stretch;">
              <div class="book-cover-clickable" role="button" tabindex="0" data-action="open-digital-library-reader" data-curr-id="4" data-page="1" data-book-type="student" data-activate-keys="true" title="انقر لتصفح كتاب اللغة العربية - الجزء الأول" aria-label="تصفح كتاب اللغة العربية الجزء الأول" style="width: 105px; height: 152px; border-radius: 8px; overflow: hidden; flex-shrink: 0; box-shadow: -4px 6px 14px rgba(5,150,105,0.2), 0 0 0 1px rgba(0,0,0,0.06); background: #064e3b;">
                <img src="./book_images/arabic_p1/page_1.webp" alt="غلاف الجزء الأول" style="width: 100%; height: 100%; object-fit: cover; display: block;" data-hide-on-error="true">
              </div>
              <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                  <div style="display: flex; gap: 0.35rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.25rem;">
                    <span style="background: #ecfdf5; color: #065f46; font-size: 0.7rem; font-weight: 800; padding: 0.15rem 0.5rem; border-radius: 4px;">الكورس الأول</span>
                    <span style="background: var(--slate-100); color: var(--slate-600); font-size: 0.68rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px;">136 صفحة</span>
                  </div>
                  <h4 style="font-size: 1.15rem; font-weight: 900; color: #064e3b; margin: 0 0 0.35rem; display: flex; align-items: center; gap: 0.4rem;">
                    <span>📙</span>
                    <span>كتاب الجزء الأول</span>
                  </h4>
                  <p style="font-size: 0.78rem; color: var(--slate-600); line-height: 1.55; margin: 0 0 0.5rem;">
                    المطالعة والنصوص القرآنية والأدبية، علامات الإعراب الأصلية والفرعية، جمع المذكر، جمع المؤنث، المثنى، الأسماء الخمسة، الأفعال الخمسة، والميزان الصرفي.
                  </p>
                </div>
                <div style="display: flex; gap: 0.3rem; flex-wrap: wrap;">
                  <span style="background: #f0fdf4; color: #166534; font-size: 0.7rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 9999px; border: 1px solid #bbf7d0;">📚 10 وحدات و 40 درساً</span>
                  <span style="background: #fef3c7; color: #92400e; font-size: 0.7rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 9999px; border: 1px solid #fde68a;">💡 9 قواعد تخصصية</span>
                </div>
              </div>
            </div>
            
            <div style="border-top: 1px solid #e2e8f0; padding-top: 0.85rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <button type="button" class="btn btn-primary" data-action="open-subject-tab" data-arg="4" style="flex: 1; min-width: 140px; font-weight: 800; background: linear-gradient(135deg, #059669, #10b981); border: none; padding: 0.55rem 1rem; font-size: 0.88rem; box-shadow: 0 4px 12px rgba(5, 150, 105, 0.25);">
                📖 مذاكرة الجزء الأول ⮞
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="open-reviews-modal" data-arg="arabic_p1" style="background: #ecfdf5; color: #065f46; border-color: #a7f3d0; font-weight: 800; padding: 0.55rem 0.85rem;" title="مراجعات وحلول الوحدات">
                🎯 المراجعات والحلول (9 وحدات)
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="open-subject-grammar" data-curr-id="4" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-weight: 800; padding: 0.55rem 0.85rem;" title="قواعد الجزء الأول">
                💡 القواعد
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="open-diagrams-gallery" data-subject="arabic" data-filter="قواعد الجزء الأول" style="background: #fffbeb; color: #b45309; border-color: #fde68a; font-weight: 800; padding: 0.55rem 0.85rem;" title="المخططات النحوية والإملائية">
                🎨 المخططات النحوية (16)
              </button>
            </div>
          </div>

          <!-- الفرع الثاني: كتاب الجزء الثاني -->
          <div class="arabic-branch-card ${appData.currentCurriculumId === 5 ? 'active-card' : ''}">
            <div style="display: flex; gap: 1rem; align-items: stretch;">
              <div class="book-cover-clickable" role="button" tabindex="0" data-action="open-digital-library-reader" data-curr-id="5" data-page="1" data-book-type="student" data-activate-keys="true" title="انقر لتصفح كتاب اللغة العربية - الجزء الثاني" aria-label="تصفح كتاب اللغة العربية الجزء الثاني" style="width: 105px; height: 152px; border-radius: 8px; overflow: hidden; flex-shrink: 0; box-shadow: -4px 6px 14px rgba(4,120,87,0.2), 0 0 0 1px rgba(0,0,0,0.06); background: #064e3b;">
                <img src="./book_images/arabic_p2/page_1.webp" alt="غلاف الجزء الثاني" style="width: 100%; height: 100%; object-fit: cover; display: block;" data-hide-on-error="true">
              </div>
              <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                  <div style="display: flex; gap: 0.35rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.25rem;">
                    <span style="background: #ecfdf5; color: #065f46; font-size: 0.7rem; font-weight: 800; padding: 0.15rem 0.5rem; border-radius: 4px;">الكورس الثاني</span>
                    <span style="background: var(--slate-100); color: var(--slate-600); font-size: 0.68rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px;">136 صفحة</span>
                  </div>
                  <h4 style="font-size: 1.15rem; font-weight: 900; color: #047857; margin: 0 0 0.35rem; display: flex; align-items: center; gap: 0.4rem;">
                    <span>📗</span>
                    <span>كتاب الجزء الثاني</span>
                  </h4>
                  <p style="font-size: 0.78rem; color: var(--slate-600); line-height: 1.55; margin: 0 0 0.5rem;">
                    نصوص الفداء، سورة الرحمن، نساء في القمة، الربيع، إرادة الحياة، النداء، الاستفهام، بناء المضارع، المثنى، الجموع، المقصور والمنقوص والممدود، والممنوع من الصرف.
                  </p>
                </div>
                <div style="display: flex; gap: 0.3rem; flex-wrap: wrap;">
                  <span style="background: #f0fdf4; color: #166534; font-size: 0.7rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 9999px; border: 1px solid #bbf7d0;">📚 10 وحدات و 40 درساً</span>
                  <span style="background: #fef3c7; color: #92400e; font-size: 0.7rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 9999px; border: 1px solid #fde68a;">💡 9 قواعد تخصصية</span>
                </div>
              </div>
            </div>
            
            <div style="border-top: 1px solid #e2e8f0; padding-top: 0.85rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <button type="button" class="btn btn-primary" data-action="open-subject-tab" data-arg="5" style="flex: 1; min-width: 140px; font-weight: 800; background: linear-gradient(135deg, #047857, #059669); border: none; padding: 0.55rem 1rem; font-size: 0.88rem; box-shadow: 0 4px 12px rgba(4, 120, 87, 0.25);">
                📖 مذاكرة الجزء الثاني ⮞
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="open-reviews-modal" data-arg="arabic_p2" style="background: #ecfdf5; color: #065f46; border-color: #a7f3d0; font-weight: 800; padding: 0.55rem 0.85rem;" title="مراجعات وحلول الوحدات">
                🎯 المراجعات والحلول (9 وحدات)
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="open-subject-grammar" data-curr-id="5" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-weight: 800; padding: 0.55rem 0.85rem;" title="قواعد الجزء الثاني">
                💡 القواعد
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="open-diagrams-gallery" data-subject="arabic" data-filter="قواعد الجزء الثاني" style="background: #fffbeb; color: #b45309; border-color: #fde68a; font-weight: 800; padding: 0.55rem 0.85rem;" title="المخططات النحوية">
                🎨 المخططات النحوية (16)
              </button>
            </div>
          </div>

        </div>

        <!-- شريط الأدوات المشترك لمادة اللغة العربية -->
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.25rem; padding-top: 1rem; border-top: 1.5px dashed #e2e8f0;">
          <button class="btn btn-secondary" data-action="open-subject-grammar" data-curr-id="4" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-weight: 800; font-size: 0.88rem; padding: 0.6rem 1.2rem;">
            💡 بنك قواعد اللغة العربية الشامل لكلا الجزأين (18 قاعدة تفصيلية) ⮞
          </button>
          <span style="font-size: 0.8rem; color: #047857; font-weight: 800; display: inline-flex; align-items: center; gap: 0.35rem;">
            <span>🎙️</span> قراءة صوتية باللغة العربية الفصحى مشكولة ومضبوطة بالشكل
          </span>
        </div>
      </div>
    `;
    container.appendChild(div);
  }

  }

  // 3. أي مناهج أخرى مخصصة مضافة من المستخدم (دون تكرار المناهج الوزارية الـ 9 المعتمدة)
  if (currentCurriculumViewTab === 'all') {
    currs.filter(c => !BUILTIN_CURRICULUM_IDS.has(Number(c.id))).forEach(curr => {
    const div = document.createElement('div');
    div.className = 'card curr-card';
    div.style.cssText = 'padding: 0; overflow: hidden; border-radius: 18px; border: 1px solid var(--slate-200); box-shadow: var(--shadow); grid-column: 1 / -1; margin-bottom: 1.5rem;';
    div.innerHTML = `
      <div style="display: flex; gap: 1.5rem; padding: 1.5rem; align-items: stretch; background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); flex-wrap: wrap;">
        <div style="width: 125px; height: 180px; border-radius: 10px; overflow: hidden; flex-shrink: 0; background: #334155; display: flex; align-items: center; justify-content: center; color: #e2e8f0; font-size: 2.5rem;">📘</div>
        <div style="flex: 1 1 380px;">
          <h3>${escapeHtml(curr.name)}</h3>
          <p>${escapeHtml(curr.description || '')}</p>
          <button class="btn btn-primary" data-action="open-subject-tab" data-arg="${Number(curr.id)}">📖 دخول قاعة المذاكرة والدروس ⮞</button>
        </div>
      </div>
    `;
    container.appendChild(div);
    });
  }

  // 3. بطاقة منهج التربية الإسلامية
  if (showIslamic) {
  const islamicCardCurr = currs.find(c => c.id === 6);
  if (islamicCardCurr) {
    const div = document.createElement('div');
    div.className = 'card curr-card';
    div.style.cssText = 'padding: 0; overflow: hidden; border-radius: 18px; border: 1.5px solid #99f6e4; box-shadow: 0 10px 25px -5px rgba(13, 148, 136, 0.15); grid-column: 1 / -1; margin-bottom: 1.75rem; background: #ffffff;';
    div.innerHTML = `
      <div style="padding: 1.5rem 1.75rem 1.25rem; background: linear-gradient(135deg, #f0fdfa 0%, #ecfdf5 100%); border-bottom: 1.5px solid #ccfbf1;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.75rem;">
          <div>
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.4rem;">
              <span class="curr-badge" style="background: #0d9488; color: #ffffff; font-weight: 900; font-size: 0.78rem; padding: 0.25rem 0.75rem; border-radius: 6px;">وفق كتاب الوزارة</span>
              <span style="background: #ffffff; color: #0f766e; border: 1px solid #99f6e4; padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">✅ المنهج الكامل (6 وحدات) • مكتمل 100%</span>
              <span style="background: #ffffff; color: var(--slate-700); border: 1px solid var(--slate-200); padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 700;">الصف: الثاني متوسط</span>
            </div>
            <h3 style="font-size: 1.5rem; font-weight: 900; margin: 0 0 0.4rem; color: #115e59; display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.75rem;">🕌</span>
              <span>مادة التربية الإسلامية والقرآن الكريم - الصف الثاني المتوسط</span>
            </h3>
            <p style="font-size: 0.88rem; color: #134e4a; line-height: 1.65; margin: 0; max-width: 900px;">
              مبني على كتاب التربية الإسلامية الصادر عن وزارة التربية العراقية، بكامل نصوصه المشكولة بالحركات وتفاسيره: أحكام التلاوة والمد العارض للسكون، السور الكريمة (النبأ، القيامة، المزمل، الجمعة، والصف)، الأحاديث النبوية الشريفة وأهم ما ترشد إليه، العقيدة والمعجزات، فقه الصلاة والجماعة والليل والآيات والصوم والسجود، السيرة النبوية والتراجم، ومكارم الأخلاق والتهذيب (31 درساً تفاعلياً، 111 مقطعاً، 120 صفحة أصلية، و 15 حكماً وقاعدة فقهية وعقدية).
            </p>
          </div>

          <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
            <span style="background: #ffffff; color: #0d9488; border: 1.5px solid #99f6e4; font-weight: 800; font-size: 0.8rem; padding: 0.4rem 0.85rem; border-radius: 9999px;">
              📖 120 صفحة أصلية
            </span>
            <span style="background: #ffffff; color: #92400e; border: 1.5px solid #fde68a; font-weight: 800; font-size: 0.8rem; padding: 0.4rem 0.85rem; border-radius: 9999px;">
              💡 15 حكماً وقاعدة فقهية
            </span>
          </div>
        </div>
      </div>

      <div style="padding: 1.25rem 1.75rem; background: #ffffff; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
        <div style="display: flex; gap: 1rem; align-items: center;">
          <div class="book-cover-clickable" role="button" tabindex="0" data-action="open-digital-library-reader" data-curr-id="6" data-page="1" data-book-type="student" data-activate-keys="true" title="انقر لتصفح كتاب التربية الإسلامية" aria-label="تصفح كتاب التربية الإسلامية" style="width: 75px; height: 105px; border-radius: 8px; overflow: hidden; flex-shrink: 0; box-shadow: -3px 4px 10px rgba(13,148,136,0.2); background: #134e4a;">
            <img src="./book_images/islamic/page_1.webp" alt="كتاب التربية الإسلامية" style="width: 100%; height: 100%; object-fit: cover; display: block;" data-hide-on-error="true">
          </div>
          <div>
            <div style="font-weight: 900; font-size: 1.05rem; color: #0f766e; margin-bottom: 0.25rem;">كتاب الطالب</div>
            <div style="font-size: 0.82rem; color: var(--slate-600); line-height: 1.5;">6 وحدات شاملة متضمنة أحكام التلاوة، السور القرآنية للحفظ والشرح، وبنك الأحكام والبطاقات المفاهيمية.</div>
          </div>
        </div>

        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
          <button class="btn btn-primary" data-action="open-subject-tab" data-arg="6" style="font-weight: 800; background: linear-gradient(135deg, #0d9488, #0f766e); border: none; padding: 0.65rem 1.25rem; font-size: 0.88rem; box-shadow: 0 4px 12px rgba(13, 148, 136, 0.25);">
            📖 دخول قاعة المذاكرة والدروس ⮞
          </button>
          <button class="btn btn-secondary" data-action="open-reviews-modal" data-arg="islamic" style="background: #f0fdfa; color: #0d9488; border-color: #99f6e4; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎯 مناقشات ومراجعات الفصول والحلول النموذجية (6 وحدات)
          </button>
          <button class="btn btn-secondary" data-action="open-subject-grammar" data-curr-id="6" data-mode="is" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            💡 بنك أحكام وقواعد التربية الإسلامية
          </button>
          <button class="btn btn-secondary" data-action="open-diagrams-gallery" data-subject="islamic" style="background: #ecfdf5; color: #047857; border-color: #a7f3d0; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🕌 المخططات الإسلامية والتجويدية (12 لوحة)
          </button>
          <button class="btn btn-secondary" data-action="open-digital-library-reader" data-curr-id="6" data-page="4" style="background: #ffffff; color: #0f766e; border-color: #99f6e4; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            📖 تصفح صفحات الكتاب (120 صفحة)
          </button>
        </div>
      </div>
    `;
    container.appendChild(div);
  }
  }

  // 4. بطاقة منهج الفيزياء
  if (showPhysics) {
  const phyCardCurr = currs.find(c => c.id === 7);
  if (phyCardCurr) {
    const div = document.createElement('div');
    div.className = 'card curr-card';
    div.style.cssText = 'padding: 0; overflow: hidden; border-radius: 18px; border: 1.5px solid #7dd3fc; box-shadow: 0 10px 25px -5px rgba(2, 132, 199, 0.15); grid-column: 1 / -1; margin-bottom: 1.75rem; background: #ffffff;';
    div.innerHTML = `
      <div style="padding: 1.5rem 1.75rem 1.25rem; background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border-bottom: 1.5px solid #bae6fd;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.75rem;">
          <div>
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.4rem;">
              <span class="curr-badge" style="background: #0284c7; color: #ffffff; font-weight: 900; font-size: 0.78rem; padding: 0.25rem 0.75rem; border-radius: 6px;">وفق كتاب الوزارة</span>
              <span style="background: #ffffff; color: #0369a1; border: 1px solid #7dd3fc; padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">✅ المنهج الكامل (3 وحدات • 6 فصول) • مكتمل 100%</span>
              <span style="background: #ffffff; color: var(--slate-700); border: 1px solid var(--slate-200); padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 700;">الصف: الثاني متوسط</span>
            </div>
            <h3 style="font-size: 1.5rem; font-weight: 900; margin: 0 0 0.4rem; color: #075985; display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.75rem;">⚛️</span>
              <span>مادة الفيزياء - الصف الثاني المتوسط</span>
            </h3>
            <p style="font-size: 0.88rem; color: #0369a1; line-height: 1.65; margin: 0; max-width: 900px;">
              مبني على كتاب الفيزياء الصادر عن وزارة التربية العراقية، بكامل فصوله ومسائله وقوانينه: الحركة والقوة، قوانين نيوتن والجاذبية، الشغل والقدرة والطاقة وتحولاتها، الآلات البسيطة والعتلات وكفاءة الآلة، الحركة الموجية وخصائص الصوت والصدى، والضوء وانعكاسه والمرايا وانكسار الضوء والعدسات (20 درساً تفاعلياً، 60 بطاقة تمارين و 259 سؤالاً محلولاً، 88 صفحة أصلية، 15 لوحة SVG، و18 قانوناً فيزيائياً).
            </p>
          </div>

          <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
            <span style="background: #ffffff; color: #0284c7; border: 1.5px solid #7dd3fc; font-weight: 800; font-size: 0.8rem; padding: 0.4rem 0.85rem; border-radius: 9999px;">
              📖 88 صفحة أصلية
            </span>
            <span style="background: #ffffff; color: #b45309; border: 1.5px solid #fde68a; font-weight: 800; font-size: 0.8rem; padding: 0.4rem 0.85rem; border-radius: 9999px;">
              💡 18 قانوناً ومفهوماً فيزيائياً
            </span>
          </div>
        </div>
      </div>

      <div style="padding: 1.25rem 1.75rem; background: #ffffff; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
        <div style="display: flex; gap: 1rem; align-items: center;">
          <div class="book-cover-clickable" role="button" tabindex="0" data-action="open-digital-library-reader" data-curr-id="${phyCardCurr.id}" data-page="1" data-book-type="student" data-activate-keys="true" title="انقر لتصفح كتاب الفيزياء" aria-label="تصفح كتاب الفيزياء" style="width: 75px; height: 105px; border-radius: 8px; overflow: hidden; flex-shrink: 0; box-shadow: -3px 4px 10px rgba(2,132,199,0.2); background: #0c4a6e;">
            <img src="./book_images/physics/page_1.webp" alt="كتاب الفيزياء" style="width: 100%; height: 100%; object-fit: cover; display: block;" data-hide-on-error="true">
          </div>
          <div>
            <div style="font-weight: 900; font-size: 1.05rem; color: #0369a1; margin-bottom: 0.25rem;">كتاب الطالب</div>
            <div style="font-size: 0.82rem; color: var(--slate-500); font-weight: 700;">3 وحدات دراسية • 6 فصول • 20 درساً تفاعلياً • 60 بطاقة (259 سؤالاً) • 88 صفحة ملونة</div>
            <div style="font-size: 0.76rem; color: #0284c7; font-weight: 800; margin-top: 0.2rem;">إعداد وتطوير: إعداد المهندس أسامة خليل هاشم</div>
          </div>
        </div>

        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
          <button class="btn btn-primary" data-action="open-subject-tab" data-arg="${phyCardCurr.id}" style="font-weight: 800; background: linear-gradient(135deg, #0284c7, #0369a1); border: none; padding: 0.65rem 1.4rem; font-size: 0.92rem; box-shadow: 0 4px 14px rgba(2, 132, 199, 0.3);">
            📖 دخول قاعة المذاكرة والدروس ⮞
          </button>
          <button class="btn btn-secondary" data-action="open-subject-grammar" data-curr-id="${phyCardCurr.id}" data-mode="phy" style="background: #f0f9ff; color: #0369a1; border-color: #7dd3fc; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            💡 بنك القوانين والمفاهيم
          </button>
          <button class="btn btn-secondary" data-action="open-reviews-modal" data-arg="physics" style="background: #e0f2fe; color: #0284c7; border-color: #bae6fd; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎯 مراجعات الدروس والفصول (259 سؤالاً)
          </button>
          <button class="btn btn-secondary" data-action="open-digital-library-reader" data-curr-id="${phyCardCurr.id}" data-page="1" style="background: #ffffff; color: var(--slate-700); border-color: var(--slate-300); font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            📖 تصفح الكتاب الأصلي
          </button>
        </div>
      </div>
    `;
    container.appendChild(div);
  }
  }

  // 5. بطاقة منهج الرياضيات
  if (showMath) {
  const mathCardCurr = currs.find(c => c.id === 8);
  if (mathCardCurr) {
    const div = document.createElement('div');
    div.className = 'card curr-card';
    div.style.cssText = 'padding: 0; overflow: hidden; border-radius: 18px; border: 1.5px solid #d8b4fe; box-shadow: 0 10px 25px -5px rgba(126, 34, 206, 0.15); grid-column: 1 / -1; margin-bottom: 1.75rem; background: #ffffff;';
    div.innerHTML = `
      <div style="padding: 1.5rem 1.75rem 1.25rem; background: linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%); border-bottom: 1.5px solid #e9d5ff;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.75rem;">
          <div>
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.4rem;">
              <span class="curr-badge" style="background: #7e22ce; color: #ffffff; font-weight: 900; font-size: 0.78rem; padding: 0.25rem 0.75rem; border-radius: 6px;">وفق كتاب الوزارة</span>
              <span style="background: #ffffff; color: #6b21a8; border: 1px solid #d8b4fe; padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">✅ المنهج الكامل (كتاب موحد • 7 فصول) • مكتمل 100%</span>
              <span style="background: #ffffff; color: #581c87; border: 1px solid #d8b4fe; padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">📐 17 لوحة هندسية وبيانية SVG</span>
              <span style="background: #ffffff; color: var(--slate-700); border: 1px solid var(--slate-200); padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 700;">الصف: الثاني متوسط</span>
            </div>
            <h3 style="font-size: 1.5rem; font-weight: 900; margin: 0 0 0.4rem; color: #581c87; display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.75rem;">📐</span>
              <span>مادة الرياضيات - الصف الثاني المتوسط</span>
            </h3>
            <p style="font-size: 0.88rem; color: #6b21a8; line-height: 1.65; margin: 0; max-width: 900px;">
              مبني على كتاب الرياضيات الصادر عن وزارة التربية العراقية، بكامل فصوله ومسائله ونظرياته: الأعداد النسبية، الأعداد الحقيقية وخواص العمليات، الحدوديات والتحليل الجبري، المعادلات والمتباينات في R، الهندسة والقياس وتطابق المثلثات، الهندسة الإحداثية والميل، والإحصاء والاحتمالات (51 درساً تفاعلياً، 635 سؤالاً محلولاً، 17 لوحة هندسية وبيانية SVG، و22 قانوناً ونظرية ومفهوماً).
            </p>
          </div>

          <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
            <span style="background: #ffffff; color: #7e22ce; border: 1.5px solid #d8b4fe; font-weight: 800; font-size: 0.8rem; padding: 0.4rem 0.85rem; border-radius: 9999px;">
              📖 196 صفحة أصلية • 7 فصول • 51 درساً
            </span>
            <span style="background: #ffffff; color: #b45309; border: 1.5px solid #fde68a; font-weight: 800; font-size: 0.8rem; padding: 0.4rem 0.85rem; border-radius: 9999px;">
              💡 22 قانوناً ونظرية
            </span>
          </div>
        </div>
      </div>

      <div style="padding: 1.25rem 1.75rem; background: #ffffff; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
        <div style="display: flex; gap: 1rem; align-items: center;">
          <div class="book-cover-clickable" role="button" tabindex="0" data-action="open-digital-library-reader" data-curr-id="${mathCardCurr.id}" data-page="1" data-book-type="student" data-activate-keys="true" title="انقر لتصفح كتاب الرياضيات" aria-label="تصفح كتاب الرياضيات" style="width: 75px; height: 105px; border-radius: 8px; overflow: hidden; flex-shrink: 0; box-shadow: -3px 4px 10px rgba(126,34,206,0.2); background: #581c87;">
            <img src="./book_images/math/page_1.webp" alt="غلاف كتاب الرياضيات" style="width: 100%; height: 100%; object-fit: cover; display: block;" data-hide-on-error="true">
          </div>
          <div>
            <div style="font-weight: 900; font-size: 1.05rem; color: #581c87; margin-bottom: 0.25rem;">كتاب الطالب (كتاب موحد • 196 صفحة • 7 فصول)</div>
            <div style="font-size: 0.82rem; color: var(--slate-500); font-weight: 700;">4 وحدات كبرى • 7 فصول • 51 درساً تفاعلياً • 17 لوحة SVG • بنك النظريات</div>
            <div style="font-size: 0.76rem; color: #7e22ce; font-weight: 800; margin-top: 0.2rem;">إعداد وتطوير: إعداد المهندس أسامة خليل هاشم</div>
          </div>
        </div>

        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
          <button class="btn btn-primary" data-action="open-subject-tab" data-arg="${mathCardCurr.id}" style="font-weight: 800; background: linear-gradient(135deg, #7e22ce, #6b21a8); border: none; padding: 0.65rem 1.4rem; font-size: 0.92rem; box-shadow: 0 4px 14px rgba(126, 34, 206, 0.3);">
            📖 دخول قاعة المذاكرة والدروس ⮞
          </button>
          <button class="btn btn-secondary" data-action="open-digital-library-reader" data-curr-id="${mathCardCurr.id}" data-page="1" data-book-type="student" style="background: #ffffff; color: #581c87; border-color: #d8b4fe; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            📖 تصفح الكتاب (196 صفحة)
          </button>
          <button class="btn btn-secondary" data-action="open-diagrams-gallery" data-subject="math" style="background: #ffffff; color: #7e22ce; border-color: #d8b4fe; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎨 الرسوم الهندسية SVG (17 لوحة)
          </button>
          <button class="btn btn-secondary" data-action="open-subject-grammar" data-curr-id="${mathCardCurr.id}" data-mode="math" style="background: #faf5ff; color: #6b21a8; border-color: #d8b4fe; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            💡 بنك القوانين والنظريات
          </button>
          <button class="btn btn-secondary" data-action="open-reviews-modal" data-arg="math" style="background: #f3e8ff; color: #7e22ce; border-color: #e9d5ff; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎯 مراجعات الفصول والحلول النموذجية (7 فصول)
          </button>
          <button class="btn btn-secondary" data-action="open-subject-exams" data-curr-id="${mathCardCurr.id}" data-mode="math" style="background: #ffffff; color: var(--slate-700); border-color: var(--slate-300); font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            📝 الامتحانات
          </button>
        </div>
      </div>
    `;
    container.appendChild(div);
  }
  }

  // 6. بطاقة منهج الاجتماعيات
  if (showSocial) {
  const socCardCurr = currs.find(c => c.id === 9);
  if (socCardCurr) {
    const div = document.createElement('div');
    div.className = 'card curr-card';
    div.style.cssText = 'padding: 0; overflow: hidden; border-radius: 18px; border: 1.5px solid #fde68a; box-shadow: 0 10px 25px -5px rgba(180, 83, 9, 0.15); grid-column: 1 / -1; margin-bottom: 1.75rem; background: #ffffff;';
    div.innerHTML = `
      <div style="display: flex; gap: 1.5rem; padding: 1.75rem; align-items: stretch; background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); flex-wrap: wrap;">
        <div class="book-cover-clickable" role="button" tabindex="0" data-action="open-digital-library-reader" data-curr-id="${socCardCurr.id}" data-page="1" data-book-type="student" data-activate-keys="true" title="انقر لتصفح كتاب الاجتماعيات" aria-label="تصفح كتاب الاجتماعيات" style="width: 135px; height: 195px; border-radius: 12px; overflow: hidden; flex-shrink: 0; box-shadow: -4px 6px 16px rgba(180,83,9,0.3); background: #78350f; position: relative;">
          <img src="./book_images/social/page_1.webp" alt="غلاف كتاب الاجتماعيات" style="width: 100%; height: 100%; object-fit: cover; display: block;" data-hide-on-error="true">
          <div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, rgba(120,53,15,0.95), transparent); padding: 0.5rem; text-align: center;">
            <span style="color: white; font-size: 0.72rem; font-weight: 800;">140 صفحة أصلية</span>
          </div>
        </div>

        <div style="flex: 1 1 420px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.6rem;">
              <span class="badge" style="background: #b45309; color: #ffffff; font-size: 0.8rem; font-weight: 800; padding: 0.25rem 0.75rem; border-radius: 6px;">وفق كتاب الوزارة • مكتمل 100%</span>
              <span class="badge" style="background: #ffffff; color: #92400e; border: 1px solid #fde68a; font-size: 0.76rem; font-weight: 800;">🌍 6 فصول كاملة (140 صفحة)</span>
              <span class="badge" style="background: #ffffff; color: #065f46; border: 1px solid #a7f3d0; font-size: 0.76rem; font-weight: 800;">💡 أطلس الخرائط وبنك المصطلحات</span>
            </div>
            <h2 style="font-size: 1.6rem; font-weight: 900; color: #78350f; margin: 0 0 0.5rem; display: flex; align-items: center; gap: 0.6rem;">
              <span>🌍</span>
              <span>الاجتماعيات - الصف الثاني المتوسط</span>
            </h2>
            <p style="font-size: 0.92rem; color: #92400e; line-height: 1.7; margin: 0 0 1rem; font-weight: 600;">
              مبني على كتاب الاجتماعيات الصادر عن وزارة التربية العراقية (الباب الأول: جغرافية العالم العربي الطبيعية والاقتصادية، والباب الثاني: تاريخ العالم العربي وشبه الجزيرة ومكة المكرمة والسيرة النبوية الشريفة في مكة والمدينة) • 6 فصول شاملة، 39 درساً تفاعلياً، 71 بطاقة تمارين و 164 سؤالاً محلولاً، وربط كافة صفحات المحتوى (4–139) وبنك المصطلحات والمفاهيم.
            </p>
          </div>

          <div style="display: flex; gap: 0.8rem; align-items: center; flex-wrap: wrap; background: rgba(255,255,255,0.7); padding: 0.75rem 1rem; border-radius: 10px; border: 1px solid #fde68a;">
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; color: #92400e; font-weight: 800;">
              <span>📚 6 فصول</span>
            </div>
            <div style="width: 1px; height: 16px; background: #fde68a;"></div>
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; color: #92400e; font-weight: 800;">
              <span>📖 39 درساً تفاعلياً</span>
            </div>
            <div style="width: 1px; height: 16px; background: #fde68a;"></div>
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; color: #92400e; font-weight: 800;">
              <span>🎯 71 بطاقة (164 سؤالاً)</span>
            </div>
            <div style="width: 1px; height: 16px; background: #fde68a;"></div>
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; color: #92400e; font-weight: 800;">
              <span>🖼️ 140 صفحة أصلية</span>
            </div>
          </div>
        </div>
      </div>

      <div style="padding: 1.25rem 1.75rem; background: #ffffff; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
        <div style="display: flex; gap: 1rem; align-items: center;">
          <div style="width: 75px; height: 105px; border-radius: 8px; overflow: hidden; flex-shrink: 0; box-shadow: -3px 4px 10px rgba(180,83,9,0.2); background: #78350f; cursor: default; display: flex; flex-direction: column; align-items: center; justify-content: center; color: white;">
            <span style="font-size: 2.2rem;">🌍</span>
            <span style="font-size: 0.65rem; font-weight: 800; margin-top: 0.2rem;">الاجتماعيات</span>
          </div>
          <div>
            <div style="font-weight: 900; font-size: 1.05rem; color: #78350f; margin-bottom: 0.25rem;">كتاب الطالب (الباب الأول والباب الثاني)</div>
            <div style="font-size: 0.82rem; color: var(--slate-500); font-weight: 700;">بابان رئيسيان • 6 فصول • 39 درساً تفاعلياً • أطلس الخرائط وبنك المصطلحات</div>
            <div style="font-size: 0.76rem; color: #b45309; font-weight: 800; margin-top: 0.2rem;">إعداد وتطوير: إعداد المهندس أسامة خليل هاشم</div>
          </div>
        </div>

        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
          <button class="btn btn-primary" data-action="open-subject-tab" data-arg="${socCardCurr.id}" style="font-weight: 800; background: linear-gradient(135deg, #b45309, #92400e); border: none; padding: 0.65rem 1.4rem; font-size: 0.92rem; box-shadow: 0 4px 14px rgba(180, 83, 9, 0.3);">
            📖 دخول قاعة المذاكرة والدروس ⮞
          </button>
          <button class="btn btn-secondary" data-action="open-subject-grammar" data-curr-id="${socCardCurr.id}" data-mode="social" style="background: #fffbeb; color: #92400e; border-color: #fde68a; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            💡 بنك المصطلحات والمفاهيم
          </button>
          <button class="btn btn-secondary" data-action="open-diagrams-gallery" data-subject="social" style="background: #f0fdfa; color: #0f766e; border-color: #99f6e4; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🗺️ الخرائط والمخططات التفاعلية (14 لوحة)
          </button>
          <button class="btn btn-secondary" data-action="open-reviews-modal" data-arg="social" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎯 مراجعات الدروس والفصول (164 سؤالاً)
          </button>
          <button class="btn btn-secondary" data-action="open-subject-exams" data-curr-id="${socCardCurr.id}" data-mode="soc" style="background: #ffffff; color: var(--slate-700); border-color: var(--slate-300); font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            📝 الامتحانات الشاملة والشهرية
          </button>
        </div>
      </div>
    `;
    container.appendChild(div);
  }
  }

  // 7. بطاقة منهج الكيمياء
  if (showChemistry) {
  const chemCardCurr = currs.find(c => c.id === 10);
  if (chemCardCurr) {
    const div = document.createElement('div');
    div.className = 'card curr-card';
    div.style.cssText = 'padding: 0; overflow: hidden; border-radius: 18px; border: 1.5px solid #a7f3d0; box-shadow: 0 10px 25px -5px rgba(5, 150, 105, 0.15); grid-column: 1 / -1; margin-bottom: 1.75rem; background: #ffffff;';
    div.innerHTML = `
      <div style="display: flex; gap: 1.5rem; padding: 1.75rem; align-items: stretch; background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); flex-wrap: wrap;">
        <div class="book-cover-clickable" role="button" tabindex="0" data-action="open-digital-library-reader" data-curr-id="${chemCardCurr.id}" data-page="1" data-book-type="student" data-activate-keys="true" title="انقر لتصفح كتاب الكيمياء" aria-label="تصفح كتاب الكيمياء" style="width: 135px; height: 195px; border-radius: 12px; overflow: hidden; flex-shrink: 0; box-shadow: -4px 6px 16px rgba(5,150,105,0.3); background: #064e3b; position: relative;">
          <img src="./book_images/chemistry/page_1.webp" alt="غلاف كتاب الكيمياء" style="width: 100%; height: 100%; object-fit: cover; display: block;" data-hide-on-error="true">
          <div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, rgba(6,78,59,0.95), transparent); padding: 0.5rem; text-align: center;">
            <span style="color: white; font-size: 0.72rem; font-weight: 800;">96 صفحة أصلية</span>
          </div>
        </div>

        <div style="flex: 1 1 420px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.6rem;">
              <span class="badge" style="background: #059669; color: #ffffff; font-size: 0.8rem; font-weight: 800; padding: 0.25rem 0.75rem; border-radius: 6px;">وفق كتاب الوزارة • مكتمل 100%</span>
              <span class="badge" style="background: #ffffff; color: #065f46; border: 1px solid #a7f3d0; font-size: 0.76rem; font-weight: 800;">🧪 3 وحدات • 6 فصول (96 صفحة)</span>
              <span class="badge" style="background: #ffffff; color: #047857; border: 1px solid #6ee7b7; font-size: 0.76rem; font-weight: 800;">⚗️ 16 رسماً علمياً متجهياً</span>
            </div>
            <h2 style="font-size: 1.6rem; font-weight: 900; color: #064e3b; margin: 0 0 0.5rem; display: flex; align-items: center; gap: 0.6rem;">
              <span>🧪</span>
              <span>الكيمياء - الصف الثاني المتوسط</span>
            </h2>
            <p style="font-size: 0.92rem; color: #065f46; line-height: 1.7; margin: 0 0 1rem; font-weight: 600;">
              مبني على كتاب الكيمياء الصادر عن وزارة التربية العراقية (الوحدة 1: العناصر والترابط الكيميائي، الوحدة 2: التفاعلات الكيميائية والمحاليل، الوحدة 3: الحوامض والقواعد والأملاح) • 6 فصول شاملة، 21 درساً تفاعلياً، 48 بطاقة تمارين و 203 سؤالاً محلولاً، ربط كافة صفحات المحتوى (5–96)، 16 لوحة توضيحية علمية متجهة، وبنك المفاهيم والقواعد الكيميائية.
            </p>
          </div>

          <div style="display: flex; gap: 0.8rem; align-items: center; flex-wrap: wrap; background: rgba(255,255,255,0.7); padding: 0.75rem 1rem; border-radius: 10px; border: 1px solid #a7f3d0;">
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; color: #065f46; font-weight: 800;">
              <span>📚 3 وحدات و 6 فصول</span>
            </div>
            <div style="width: 1px; height: 16px; background: #a7f3d0;"></div>
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; color: #065f46; font-weight: 800;">
              <span>📖 21 درساً تفاعلياً</span>
            </div>
            <div style="width: 1px; height: 16px; background: #a7f3d0;"></div>
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; color: #065f46; font-weight: 800;">
              <span>🎯 48 بطاقة (203 سؤالاً)</span>
            </div>
            <div style="width: 1px; height: 16px; background: #a7f3d0;"></div>
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; color: #065f46; font-weight: 800;">
              <span>🎨 16 رسماً متجهياً</span>
            </div>
            <div style="width: 1px; height: 16px; background: #a7f3d0;"></div>
            <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; color: #065f46; font-weight: 800;">
              <span>🖼️ 96 صفحة أصلية</span>
            </div>
          </div>
        </div>
      </div>

      <div style="padding: 1.25rem 1.75rem; background: #ffffff; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
        <div style="display: flex; gap: 1rem; align-items: center;">
          <div style="width: 75px; height: 105px; border-radius: 8px; overflow: hidden; flex-shrink: 0; box-shadow: -3px 4px 10px rgba(5,150,105,0.2); background: #064e3b; cursor: default; display: flex; flex-direction: column; align-items: center; justify-content: center; color: white;">
            <span style="font-size: 2.2rem;">🧪</span>
            <span style="font-size: 0.65rem; font-weight: 800; margin-top: 0.2rem;">الكيمياء</span>
          </div>
          <div>
            <div style="font-weight: 900; font-size: 1.05rem; color: #064e3b; margin-bottom: 0.25rem;">كتاب الطالب (الوحدات 1، 2، 3)</div>
            <div style="font-size: 0.82rem; color: var(--slate-500); font-weight: 700;">3 وحدات كبرى • 6 فصول • 21 درساً تفاعلياً • 48 بطاقة (203 سؤالاً) • 16 رسماً متجهياً</div>
            <div style="font-size: 0.76rem; color: #059669; font-weight: 800; margin-top: 0.2rem;">إعداد وتطوير: إعداد المهندس أسامة خليل هاشم</div>
          </div>
        </div>

        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
          <button class="btn btn-primary" data-action="open-subject-tab" data-arg="${chemCardCurr.id}" style="font-weight: 800; background: linear-gradient(135deg, #059669, #047857); border: none; padding: 0.65rem 1.4rem; font-size: 0.92rem; box-shadow: 0 4px 14px rgba(5, 150, 105, 0.3);">
            📖 دخول قاعة المذاكرة والدروس ⮞
          </button>
          <button class="btn btn-secondary" data-action="open-subject-grammar" data-curr-id="${chemCardCurr.id}" data-mode="chem" style="background: #ecfdf5; color: #065f46; border-color: #a7f3d0; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            💡 بنك المفاهيم والقواعد (24)
          </button>
          <button class="btn btn-secondary" data-action="open-reviews-modal" data-arg="chemistry" style="background: #d1fae5; color: #064e3b; border-color: #a7f3d0; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎯 مراجعات الدروس والفصول (203 سؤالاً)
          </button>
          <button class="btn btn-secondary" data-action="open-diagrams-gallery" data-subject="chemistry" style="background: #ffffff; color: #059669; border-color: #a7f3d0; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎨 الرسوم التوضيحية (16 لوحة)
          </button>
          <button class="btn btn-secondary" data-action="open-subject-exams" data-curr-id="${chemCardCurr.id}" data-mode="chem" style="background: #ffffff; color: var(--slate-700); border-color: var(--slate-300); font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            📝 الامتحانات الشاملة والشهرية
          </button>
        </div>
      </div>
    `;
    container.appendChild(div);
  }
  }

  // 8. بطاقة منهج علم الأحياء
  if (showBiology) {
    const bioCurr = currs.find(c => c.id === 11);
    if (bioCurr) {
      const div = document.createElement('div');
      div.className = 'card curr-card';
      div.style.cssText = 'padding: 0; overflow: hidden; border-radius: 18px; border: 1px solid var(--slate-200); box-shadow: var(--shadow); transition: transform 0.25s ease, box-shadow 0.25s ease; grid-column: 1 / -1; margin-bottom: 1.5rem;';
      div.innerHTML = `
        <div style="display: flex; gap: 1.5rem; padding: 1.5rem; align-items: stretch; background: linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%); flex-wrap: wrap;">
          <div class="book-cover-clickable" role="button" tabindex="0" data-action="open-digital-library-reader" data-curr-id="11" data-page="1" data-book-type="student" data-activate-keys="true" title="انقر لتصفح كتاب علم الأحياء" aria-label="تصفح كتاب علم الأحياء" style="width: 125px; height: 180px; border-radius: 10px; overflow: hidden; flex-shrink: 0; box-shadow: -8px 10px 22px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06); background: #14532d;">
            <img src="./book_images/biology/page_1.webp" alt="${escapeHtml(bioCurr.name)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" data-hide-on-error="true">
          </div>
          <div style="flex: 1 1 380px; display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.4rem;">
                <span class="curr-badge" style="background: #dcfce7; color: #15803d; font-weight: 800; font-size: 0.75rem; padding: 0.25rem 0.65rem; border-radius: 6px;">علم الأحياء - الثاني متوسط</span>
                <span style="background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">✅ وفق كتاب الوزارة • 7 فصول • 21 درساً تفاعلياً</span>
                <span style="background: #e0f2fe; color: #0369a1; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">🔬 17 لوحة توضيحية حيوية</span>
              </div>
              <h3 style="font-size: 1.25rem; font-weight: 900; color: #14532d; margin-bottom: 0.4rem;">علم الأحياء - الصف الثاني المتوسط</h3>
              <p style="color: var(--slate-600); font-size: 0.86rem; line-height: 1.6; margin-bottom: 0.75rem;">
                مبني على كتاب علم الأحياء الصادر عن وزارة التربية العراقية (3 وحدات كبرى، 7 فصول، 21 درساً تفاعلياً، 92 صفحة أصلية مربوطة بالكامل): علم التصنيف وممالك الكائنات الحية الخمس، الكائنات الحية البسيطة (الطليعيات والفطريات والأشنات)، مملكة النباتات (الحزازيات والسرخسيات والبذرية)، مملكة الحيوانات (اللافقريات والفقريات)، والبيئة ومكوناتها ودورات العناصر في الطبيعة ومشكلات التوازن البيئي مع الرسوم التوضيحية المتجهية التفاعلية وبنك المفاهيم والتمارين التفاعلية والحلول النموذجية الشاملة لكافة مراجعات الدروس والفصول.
              </p>
            </div>
            <div style="display: flex; gap: 0.6rem; align-items: center; flex-wrap: wrap;">
              <button class="btn btn-primary" data-action="open-subject-tab" data-arg="11" style="font-weight: 800; padding: 0.65rem 1.25rem; font-size: 0.88rem; background: #15803d; border-color: #14532d;">
                🚀 فتح ودراسة علم الأحياء
              </button>
              <button class="btn btn-secondary" data-action="open-diagrams-gallery" data-subject="biology" style="background: #dcfce7; color: #14532d; border-color: #86efac; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
                🔬 أطلس الرسوم الحيوية (17 لوحة)
              </button>
              <button class="btn btn-secondary" data-action="open-reviews-modal" data-arg="biology" style="background: #dcfce7; color: #14532d; border-color: #86efac; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
                🎯 مراجعات الدروس والفصول (260 سؤالاً)
              </button>
              <button class="btn btn-secondary" data-action="open-book-page-modal" data-page="1" data-title="غلاف كتاب علم الأحياء" data-book-type="student" data-curr-id="11" style="font-weight: 800; padding: 0.65rem 1rem; font-size: 0.85rem;">
                📖 تصفح الكتاب الأصلي (92 ص)
              </button>
            </div>
          </div>
        </div>
      `;
      container.appendChild(div);
    }
  }
}

function selectCurriculumInDashboard(currId) {
  const idNum = Number(currId);
  if (window.dashboardSelectedCurrId === idNum) {
    clearDashboardCurriculumSelection();
    return;
  }
  window.dashboardSelectedCurrId = idNum;
  appData.currentCurriculumId = idNum;
  appData.currentLessonId = null;
  currentActiveGrammarFilter = 'all';
  const searchInput = document.getElementById('grammarSearchInput');
  if (searchInput) searchInput.value = '';
  saveData();
  renderDashboardCurriculaQuickBar();
  renderActiveSubjectShowcase();
  syncHeroPrimaryAction();
  const activeCurrObj = (appData.curriculums || []).find(c => c.id === idNum) || { id: idNum };
  updateGlobalSubjectContextBars(activeCurrObj);
  const sc = document.getElementById('activeSubjectShowcase');
  if (sc && !sc.classList.contains('is-empty')) {
    sc.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  const grammarTab = document.getElementById('tab-grammar');
  if (grammarTab && !grammarTab.classList.contains('hidden') && typeof renderGrammarRules === 'function') {
    renderGrammarRules();
  }
  const examsTab = document.getElementById('tab-exams');
  if (examsTab && !examsTab.classList.contains('hidden') && typeof renderExamsCenter === 'function') {
    renderExamsCenter();
  }
}

const SUBJECT_SHOWCASE_EXTRAS = {
  3: {
    actions: [
      { icon: '🎯', label: 'المراجعات والكراس (8 وحدات)', action: 'open-reviews-modal', arg: 'english', title: 'عرض تمارين كراس النشاط ومراجعات الوحدات' },
      { icon: '📖', label: 'كتاب الطالب (120 ص)', action: 'open-digital-library-reader', arg: '3', arg2: '4', arg3: 'student', title: 'تصفح صفحات كتاب الطالب الأصلية' },
      { icon: '📝', label: 'كراس النشاط (127 ص)', action: 'open-digital-library-reader', arg: '3', arg2: '4', arg3: 'activity', title: 'تصفح صفحات كراس النشاط الأصلية' },
      { icon: '🎨', label: 'المخططات والقصص (18 لوحة)', action: 'open-diagrams-gallery', arg: 'english', title: 'فتح أطلس المخططات والبطاقات المتجهية للغة الإنجليزية' },
      { icon: '💡', label: 'القواعد (43)', action: 'switch-tab', arg: 'grammar', title: 'فتح بنك القواعد والوظائف اللغوية' },
      { icon: '📝', label: 'الامتحانات', action: 'open-past-exams-tab', arg: 'final', title: 'فتح نماذج الامتحانات' }
    ],
    metrics: [
      { label: 'الوحدات والمحتوى', value: '10 وحدات (100%)' },
      { label: 'الدروس التفاعلية', value: '84 درساً شاملاً' },
      { label: 'القواعد والمفاهيم', value: '43 قاعدة ومفهوماً' },
      { label: 'الصفحات الأصلية', value: '247 صفحة مصورة' }
    ]
  },
  4: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (9 وحدات)', action: 'open-reviews-modal', arg: 'arabic_p1', title: 'عرض حلول مراجعات الجزء الأول' },
      { icon: '📖', label: 'تصفح الكتاب (136 ص)', action: 'open-digital-library-reader', arg: '4', arg2: '1', arg3: 'student', title: 'تصفح صفحات الكتاب الأصلي' },
      { icon: '🎨', label: 'المخططات النحوية (16 لوحة)', action: 'open-diagrams-gallery', arg: 'arabic', arg2: 'قواعد الجزء الأول', title: 'فتح أطلس المخططات النحوية والإملائية' },
      { icon: '💡', label: 'القواعد (18)', action: 'open-subject-grammar', arg: '4', title: 'فتح بنك قواعد اللغة العربية' },
      { icon: '📝', label: 'الامتحانات', action: 'open-subject-exams', arg: '4', title: 'فتح مركز الامتحانات' }
    ],
    metrics: [
      { label: 'الوحدات المقررة', value: '10 وحدات دراسية' },
      { label: 'الدروس والنصوص', value: '40 درساً شاملاً' },
      { label: 'الأسئلة المحلولة', value: '255 سؤالاً وتمريناً' },
      { label: 'الصفحات الأصلية', value: '136 صفحة مصورة' }
    ]
  },
  5: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (9 وحدات)', action: 'open-reviews-modal', arg: 'arabic_p2', title: 'عرض حلول مراجعات الجزء الثاني' },
      { icon: '📖', label: 'تصفح الكتاب (136 ص)', action: 'open-digital-library-reader', arg: '5', arg2: '1', arg3: 'student', title: 'تصفح صفحات الكتاب الأصلي' },
      { icon: '🎨', label: 'المخططات النحوية (16 لوحة)', action: 'open-diagrams-gallery', arg: 'arabic', arg2: 'قواعد الجزء الثاني', title: 'فتح أطلس المخططات النحوية والإملائية' },
      { icon: '💡', label: 'القواعد (18)', action: 'open-subject-grammar', arg: '5', title: 'فتح بنك قواعد اللغة العربية' },
      { icon: '📝', label: 'الامتحانات', action: 'open-subject-exams', arg: '5', title: 'فتح مركز الامتحانات' }
    ],
    metrics: [
      { label: 'الوحدات المقررة', value: '10 وحدات دراسية' },
      { label: 'الدروس والنصوص', value: '40 درساً شاملاً' },
      { label: 'الأسئلة المحلولة', value: '142 سؤالاً وتمريناً' },
      { label: 'الصفحات الأصلية', value: '136 صفحة مصورة' }
    ]
  },
  6: {
    actions: [
      { icon: '🎯', label: 'المناقشات والحلول (6 وحدات)', action: 'open-reviews-modal', arg: 'islamic', title: 'عرض حلول مناقشات الوحدات الست' },
      { icon: '📖', label: 'تصفح الكتاب (120 ص)', action: 'open-digital-library-reader', arg: '6', arg2: '4', arg3: 'student', title: 'تصفح صفحات كتاب التربية الإسلامية' },
      { icon: '🕌', label: 'المخططات الإسلامية (12 لوحة)', action: 'open-diagrams-gallery', arg: 'islamic', title: 'فتح أطلس المخططات الإسلامية والتجويدية' },
      { icon: '💡', label: 'الأحكام والقواعد (15)', action: 'open-subject-grammar', arg: '6', arg2: 'is', title: 'فتح بنك الأحكام والقواعد' },
      { icon: '📝', label: 'الامتحانات', action: 'open-subject-exams', arg: '6', title: 'فتح مركز الامتحانات' }
    ],
    metrics: [
      { label: 'الوحدات الدراسية', value: '6 وحدات شاملة' },
      { label: 'الدروس والمباحث', value: '31 درساً تفاعلياً' },
      { label: 'المناقشات والأسئلة', value: '193 سؤالاً محلولاً' },
      { label: 'الصفحات الأصلية', value: '120 صفحة مصورة' }
    ]
  },
  7: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (259 سؤالاً)', action: 'open-reviews-modal', arg: 'physics', title: 'عرض حلول مراجعات الفصول الستة' },
      { icon: '📖', label: 'تصفح الكتاب (88 ص)', action: 'open-digital-library-reader', arg: '7', arg2: '1', arg3: 'student', title: 'تصفح صفحات كتاب الفيزياء' },
      { icon: '🎨', label: 'الرسوم العلمية (15 لوحة)', action: 'open-diagrams-gallery', arg: 'physics', title: 'فتح معرض الرسوم التوضيحية للفيزياء' },
      { icon: '💡', label: 'القوانين (18)', action: 'open-subject-grammar', arg: '7', arg2: 'phy', title: 'فتح بنك القوانين الفيزيائية' },
      { icon: '📝', label: 'الامتحانات', action: 'open-subject-exams', arg: '7', title: 'فتح مركز الامتحانات' }
    ],
    metrics: [
      { label: 'الوحدات والفصول', value: '3 وحدات • 6 فصول' },
      { label: 'الدروس التفاعلية', value: '20 درساً شاملاً' },
      { label: 'الرسوم والقوانين', value: '15 لوحة • 18 قانوناً' },
      { label: 'الصفحات الأصلية', value: '88 صفحة مصورة' }
    ]
  },
  8: {
    actions: [
      { icon: '🎯', label: 'مراجعات الفصول (7 فصول)', action: 'open-reviews-modal', arg: 'math', title: 'عرض حلول مراجعات فصول الرياضيات' },
      { icon: '📖', label: 'تصفح الكتاب (196 ص)', action: 'open-digital-library-reader', arg: '8', arg2: '1', arg3: 'student', title: 'تصفح صفحات كتاب الرياضيات' },
      { icon: '🎨', label: 'الرسوم الهندسية (17 لوحة)', action: 'open-diagrams-gallery', arg: 'math', title: 'فتح معرض الرسوم الهندسية والبيانية' },
      { icon: '💡', label: 'القوانين والنظريات (22)', action: 'open-subject-grammar', arg: '8', arg2: 'math', title: 'فتح بنك القوانين والنظريات' },
      { icon: '📝', label: 'الامتحانات', action: 'open-subject-exams', arg: '8', arg2: 'math', title: 'فتح امتحانات الرياضيات' }
    ],
    metrics: [
      { label: 'الفصول', value: '7 فصول شاملة' },
      { label: 'الدروس التفاعلية', value: '51 درساً شاملاً' },
      { label: 'التمارين والرسوم', value: '635 سؤالاً • 17 لوحة' },
      { label: 'الصفحات الأصلية', value: '196 صفحة مصورة' }
    ]
  },
  9: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (164 سؤالاً)', action: 'open-reviews-modal', arg: 'social', title: 'عرض حلول مراجعات فصول الاجتماعيات' },
      { icon: '📖', label: 'تصفح الكتاب (140 ص)', action: 'open-digital-library-reader', arg: '9', arg2: '1', arg3: 'student', title: 'تصفح صفحات كتاب الاجتماعيات' },
      { icon: '🗺️', label: 'الخرائط والمخططات (14 لوحة)', action: 'open-diagrams-gallery', arg: 'social', title: 'فتح أطلس الخرائط والمخططات التفاعلية للاجتماعيات' },
      { icon: '💡', label: 'المصطلحات (13)', action: 'open-subject-grammar', arg: '9', arg2: 'social', title: 'فتح بنك المصطلحات الجغرافية والتاريخية' },
      { icon: '📝', label: 'الامتحانات', action: 'open-subject-exams', arg: '9', arg2: 'soc', title: 'فتح امتحانات الاجتماعيات' }
    ],
    metrics: [
      { label: 'الفصول', value: '6 فصول (بابان)' },
      { label: 'الدروس التفاعلية', value: '39 درساً شاملاً' },
      { label: 'المصطلحات والحلول', value: '164 سؤالاً • 13 مصطلحاً' },
      { label: 'الصفحات الأصلية', value: '140 صفحة مصورة' }
    ]
  },
  10: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (203 سؤالاً)', action: 'open-reviews-modal', arg: 'chemistry', title: 'عرض حلول مراجعات فصول الكيمياء' },
      { icon: '📖', label: 'تصفح الكتاب (96 ص)', action: 'open-digital-library-reader', arg: '10', arg2: '4', arg3: 'student', title: 'تصفح صفحات كتاب الكيمياء' },
      { icon: '🎨', label: 'الرسوم العلمية (16 لوحة)', action: 'open-diagrams-gallery', arg: 'chemistry', title: 'فتح معرض الرسوم التوضيحية للكيمياء' },
      { icon: '💡', label: 'المفاهيم والقواعد (24)', action: 'open-subject-grammar', arg: '10', arg2: 'chem', title: 'فتح بنك المفاهيم الكيميائية' },
      { icon: '📝', label: 'الامتحانات', action: 'open-subject-exams', arg: '10', arg2: 'chem', title: 'فتح امتحانات الكيمياء' }
    ],
    metrics: [
      { label: 'الوحدات والفصول', value: '3 وحدات • 6 فصول' },
      { label: 'الدروس التفاعلية', value: '21 درساً شاملاً' },
      { label: 'الرسوم والقواعد', value: '16 لوحة • 24 قاعدة' },
      { label: 'الصفحات الأصلية', value: '96 صفحة مصورة' }
    ]
  },
  11: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (260 سؤالاً)', action: 'open-reviews-modal', arg: 'biology', title: 'عرض حلول مراجعات فصول علم الأحياء' },
      { icon: '📖', label: 'تصفح الكتاب (92 ص)', action: 'open-digital-library-reader', arg: '11', arg2: '4', arg3: 'student', title: 'تصفح صفحات كتاب علم الأحياء' },
      { icon: '🎨', label: 'الرسوم الحيوية (17 لوحة)', action: 'open-diagrams-gallery', arg: 'biology', title: 'فتح أطلس الرسوم الحيوية' },
      { icon: '💡', label: 'المفاهيم البيولوجية (28)', action: 'open-subject-grammar', arg: '11', arg2: 'bio', title: 'فتح بنك المفاهيم البيولوجية' },
      { icon: '📝', label: 'الامتحانات', action: 'open-subject-exams', arg: '11', title: 'فتح امتحانات علم الأحياء' }
    ],
    metrics: [
      { label: 'الوحدات والفصول', value: '3 وحدات • 7 فصول' },
      { label: 'الدروس التفاعلية', value: '21 درساً شاملاً' },
      { label: 'الرسوم والمفاهيم', value: '17 لوحة • 28 مفهوماً' },
      { label: 'الصفحات الأصلية', value: '92 صفحة مصورة' }
    ]
  },
  501: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (10 فصول)', action: 'open-reviews-modal', arg: 'g5_science', title: 'عرض حلول مراجعات فصول علوم الخامس الابتدائي' },
      { icon: '🎨', label: 'الرسوم التوضيحية (16 لوحة)', action: 'open-diagrams-gallery', arg: 'g5_science', title: 'فتح أطلس رسوم علوم الخامس الابتدائي' },
      { icon: '💡', label: 'المفاهيم العلمية (36)', action: 'open-subject-grammar', arg: '501', arg2: 'g5_sci', title: 'فتح بنك مفاهيم علوم الخامس' },
      { icon: '📝', label: 'الامتحانات (5 نماذج)', action: 'open-subject-exams', arg: '501', arg2: 'g5_sci', title: 'فتح امتحانات علوم الخامس الابتدائي' }
    ],
    metrics: [
      { label: 'الوحدات والفصول', value: '5 وحدات • 10 فصول + المدخل' },
      { label: 'الدروس التفاعلية', value: '33 درساً شاملاً' },
      { label: 'الرسوم والمفاهيم', value: '16 لوحة SVG • 36 مفهوماً' },
      { label: 'الصفحات الأصلية', value: '200 صفحة مصوّرة WebP' }
    ]
  },
  502: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (10 فصول)', action: 'open-reviews-modal', arg: 'g5_math', title: 'عرض حلول مراجعات فصول رياضيات الخامس الابتدائي' },
      { icon: '🎨', label: 'الرسوم الهندسية (27 لوحة)', action: 'open-diagrams-gallery', arg: 'g5_math', title: 'فتح أطلس رسوم رياضيات الخامس الابتدائي' },
      { icon: '💡', label: 'القواعد الرياضية (36)', action: 'open-subject-grammar', arg: '502', arg2: 'g5_math', title: 'فتح بنك قواعد رياضيات الخامس' },
      { icon: '📝', label: 'الامتحانات (5 نماذج)', action: 'open-subject-exams', arg: '502', arg2: 'g5_math', title: 'فتح امتحانات رياضيات الخامس الابتدائي' }
    ],
    metrics: [
      { label: 'الفصول والدروس', value: '10 فصول + المدخل • 70 درساً' },
      { label: 'الكتابان', value: 'التلميذ 198 ص + التمرينات 54 ص' },
      { label: 'الرسوم والقواعد', value: '27 لوحة SVG • 36 قاعدة' },
      { label: 'الاختبارات التفاعلية', value: '124 سؤال فصل + 70 تدريباً' }
    ]
  },
  503: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (8 وحدات)', action: 'open-reviews-modal', arg: 'g5_english', title: 'عرض حلول مراجعات وحدات إنجليزية الخامس الابتدائي' },
      { icon: '🎨', label: 'أطلس المخططات (18 لوحة)', action: 'open-diagrams-gallery', arg: 'g5_english', title: 'فتح أطلس مخططات إنجليزية الخامس الابتدائي' },
      { icon: '💡', label: 'القواعد اللغوية (32)', action: 'open-subject-grammar', arg: '503', arg2: 'g5_en', title: 'فتح بنك قواعد إنجليزية الخامس' },
      { icon: '📝', label: 'الامتحانات (5 نماذج)', action: 'open-subject-exams', arg: '503', arg2: 'g5_en', title: 'فتح امتحانات إنجليزية الخامس الابتدائي' }
    ],
    metrics: [
      { label: 'الوحدات والدروس', value: '8 وحدات + المدخل والقاموس • 59 درساً' },
      { label: 'الكتابان', value: 'الطالب 132 ص + النشاط 108 ص' },
      { label: 'المخططات والقواعد', value: '18 لوحة SVG • 32 قاعدة' },
      { label: 'الاختبارات التفاعلية', value: '112 سؤال فصل + 59 تدريباً' }
    ]
  },
  504: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (11 موضوعاً)', action: 'open-reviews-modal', arg: 'g5_arabic_grammar', title: 'عرض حلول تمرينات موضوعات قواعد الخامس الابتدائي' },
      { icon: '🎨', label: 'أطلس المخططات (27 لوحة)', action: 'open-diagrams-gallery', arg: 'g5_arabic_grammar', title: 'فتح أطلس مخططات قواعد الخامس الابتدائي' },
      { icon: '💡', label: 'القواعد الإعرابية (26)', action: 'open-subject-grammar', arg: '504', arg2: 'g5_ar_gram', title: 'فتح بنك قواعد الخامس الابتدائي' },
      { icon: '📝', label: 'الامتحانات (5 نماذج)', action: 'open-subject-exams', arg: '504', arg2: 'g5_ar_gram', title: 'فتح امتحانات قواعد الخامس الابتدائي' }
    ],
    metrics: [
      { label: 'الموضوعات والدروس', value: '11 موضوعاً + المدخل • 23 درساً' },
      { label: 'الكتاب', value: 'القواعد 84 صفحة (طبعة 17)' },
      { label: 'المخططات والقواعد', value: '27 لوحة SVG • 26 قاعدة' },
      { label: 'الاختبارات التفاعلية', value: '118 سؤال فصل + 46 تدريباً' }
    ]
  },
  505: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (7 أقسام)', action: 'open-reviews-modal', arg: 'g5_arabic_reading', title: 'عرض حلول تمرينات وحوارات قراءة الخامس الابتدائي' },
      { icon: '🎨', label: 'أطلس المخططات (37 لوحة)', action: 'open-diagrams-gallery', arg: 'g5_arabic_reading', title: 'فتح أطلس مخططات قراءة الخامس الابتدائي' },
      { icon: '💡', label: 'المفاهيم والمهارات (30)', action: 'open-subject-grammar', arg: '505', arg2: 'g5_ar_read', title: 'فتح بنك مفاهيم ومهارات قراءة الخامس' },
      { icon: '📝', label: 'الامتحانات (5 نماذج)', action: 'open-subject-exams', arg: '505', arg2: 'g5_ar_read', title: 'فتح امتحانات قراءة الخامس الابتدائي' }
    ],
    metrics: [
      { label: 'الأقسام والدروس', value: '7 أقسام + المدخل • 58 درساً' },
      { label: 'الكتاب', value: 'القراءة العربية 162 صفحة (طبعة 17)' },
      { label: 'المخططات والمفاهيم', value: '37 لوحة SVG • 30 مفهوماً' },
      { label: 'الاختبارات التفاعلية', value: '220 سؤال فصل + 152 تدريباً' }
    ]
  },
  506: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (5 وحدات)', action: 'open-reviews-modal', arg: 'g5_islamic', title: 'عرض حلول تمرينات وحدات إسلامية الخامس الابتدائي' },
      { icon: '🎨', label: 'أطلس المخططات (30 لوحة)', action: 'open-diagrams-gallery', arg: 'g5_islamic', title: 'فتح أطلس مخططات إسلامية الخامس الابتدائي' },
      { icon: '💡', label: 'بنك المفاهيم (25)', action: 'open-subject-grammar', arg: '506', arg2: 'g5_islamic', title: 'فتح بنك مفاهيم إسلامية الخامس' },
      { icon: '📝', label: 'الامتحانات (5 نماذج)', action: 'open-subject-exams', arg: '506', arg2: 'g5_islamic', title: 'فتح امتحانات إسلامية الخامس الابتدائي' }
    ],
    metrics: [
      { label: 'الوحدات والدروس', value: '5 وحدات + المدخل • 26 درساً' },
      { label: 'الكتاب', value: 'التربية الإسلامية 96 صفحة (طبعة 9)' },
      { label: 'المخططات والمفاهيم', value: '30 لوحة SVG • 25 مفهوماً' },
      { label: 'الاختبارات التفاعلية', value: '132 سؤال فصل + 53 تدريباً' }
    ]
  },
  507: {
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (3 وحدات)', action: 'open-reviews-modal', arg: 'g5_social', title: 'عرض حلول أنشطة وأسئلة فصول اجتماعيات الخامس الابتدائي' },
      { icon: '🎨', label: 'أطلس الخرائط والمخططات (35 لوحة)', action: 'open-diagrams-gallery', arg: 'g5_social', title: 'فتح أطلس خرائط ومخططات اجتماعيات الخامس الابتدائي' },
      { icon: '💡', label: 'بنك المفاهيم (36)', action: 'open-subject-grammar', arg: '507', arg2: 'g5_social', title: 'فتح بنك مفاهيم اجتماعيات الخامس' },
      { icon: '📝', label: 'الامتحانات (5 نماذج)', action: 'open-subject-exams', arg: '507', arg2: 'g5_social', title: 'فتح امتحانات اجتماعيات الخامس الابتدائي' }
    ],
    metrics: [
      { label: 'الوحدات والدروس', value: '3 وحدات + المدخل • 34 درساً' },
      { label: 'الكتاب', value: 'الاجتماعيات 104 صفحات (طبعة 12)' },
      { label: 'الخرائط والمخططات', value: '6 خرائط تفاعلية • 35 لوحة SVG' },
      { label: 'الاختبارات التفاعلية', value: '136 سؤال فصل + 136 تدريباً (7 أنماط)' }
    ]
  }
};

// مشتق تلقائياً من SUBJECT_REGISTRY مع الإجراءات والمقاييس المختصرة لكل مادة
const SUBJECT_SHOWCASE_CONFIG = Object.fromEntries(
  (typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : []).map((s) => {
    const ext = SUBJECT_SHOWCASE_EXTRAS[s.id] || { actions: [], metrics: [] };
    const c = s.colors || {};
    return [s.id, {
      icon: s.icon,
      shortName: s.shortName,
      title: s.showcaseTitle || s.name,
      gradeBadge: s.gradeBadge,
      metaBadge: s.metaBadge,
      coverSrc: s.coverSrc,
      coverAlt: s.coverAlt,
      coverPagesText: s.coverPagesText,
      accent: c.accent,
      accentDark: c.accentDark,
      accentSoft: c.soft,
      accentBorder: c.border,
      isArabic: Boolean(s.isArabic),
      activePartNum: s.activePartNum,
      description: s.showcaseDescription || s.description,
      actions: s.hasScannedPages === false ? ext.actions : ext.actions.concat({ icon: '⬇️', label: 'نزّل هذا الكتاب', action: 'open-offline-books', arg: String(s.id), title: 'حفظ صور الكتاب للقراءة بلا إنترنت' }),
      metrics: ext.metrics
    }];
  })
);

function renderActiveSubjectShowcase() {
  const container = document.getElementById('activeSubjectShowcase');
  if (!container) return;

  const selectedId = window.dashboardSelectedCurrId;
  if (!selectedId) {
    container.innerHTML = '';
    container.classList.add('is-empty');
    syncHeroPrimaryAction();
    return;
  }

  const currs = (appData.curriculums || []).filter(c => 
    c && c.id !== 1 && 
    !(c.name && (c.name.includes('دليل وثيقة') || c.name.includes('وثيقة النظام'))) && 
    !(c.subject && (c.subject.includes('هندسة النظم') || c.subject.includes('وثيقة')))
  );
  const curr = currs.find(c => Number(c.id) === Number(selectedId));
  if (!curr) {
    container.innerHTML = '';
    container.classList.add('is-empty');
    syncHeroPrimaryAction();
    return;
  }

  container.classList.remove('is-empty');
  updateGlobalSubjectContextBars(curr);

  const closePreviewBtnHtml = `
    <button type="button" class="unified-subject-close-btn" data-action="clear-dashboard-curriculum" title="إغلاق معاينة المادة والعودة للوضع المحايد" aria-label="إغلاق معاينة المادة">
      <span aria-hidden="true">✕</span> إغلاق المعاينة
    </button>
  `;

  const cfg = SUBJECT_SHOWCASE_CONFIG[Number(curr.id)];
  if (!cfg) {
    const chaps = getCurriculumChapters(curr);
    const totalLessons = chaps.reduce((sum, ch) => sum + ((ch.lessons || []).length), 0);
    container.innerHTML = `
      <div class="unified-subject-card" style="--subj-accent: #4f46e5; --subj-dark: #312e81; --subj-soft: #eef2ff; --subj-border: #c7d2fe;">
        <div class="unified-subject-header">
          <div class="unified-subject-badges">
            <span class="unified-badge-official">منهج مضاف • ${escapeHtml(curr.grade || 'الثاني متوسط')}</span>
            <span class="unified-badge-meta">${chaps.length} فصول • ${totalLessons} دروس</span>
          </div>
          <div class="unified-subject-header-controls">
            ${closePreviewBtnHtml}
          </div>
        </div>
        <div class="unified-subject-body">
          <div class="unified-subject-main" style="flex: 1 1 100%;">
            <h3 class="unified-subject-title"><span>📘</span><span>${escapeHtml(curr.name)}</span></h3>
            <p class="unified-subject-desc">${escapeHtml(curr.description || 'منهج دراسي مضاف محلياً جاهز للمذاكرة.')}</p>
            <div class="unified-subject-actions">
              <button type="button" class="btn unified-subject-primary-btn" data-action="open-subject-tab" data-arg="${Number(curr.id)}">
                📖 دخول قاعة المذاكرة والدروس ⮞
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    syncHeroPrimaryAction();
    return;
  }

  const arabicSwitcherHtml = cfg.isArabic ? `
    <div class="arabic-part-switcher" role="group" aria-label="اختيار جزء اللغة العربية">
      <button type="button" class="branch-pill-btn ${cfg.activePartNum === 1 ? 'active-branch' : ''}" data-action="select-curriculum-dashboard" data-arg="4">
        <span>📙</span> <strong>الجزء الأول</strong> ${cfg.activePartNum === 1 ? '✓' : ''}
      </button>
      <button type="button" class="branch-pill-btn ${cfg.activePartNum === 2 ? 'active-branch' : ''}" data-action="select-curriculum-dashboard" data-arg="5">
        <span>📗</span> <strong>الجزء الثاني</strong> ${cfg.activePartNum === 2 ? '✓' : ''}
      </button>
    </div>
  ` : '';

  const secondaryActionsHtml = cfg.actions.map(act => `
    <button type="button" class="btn btn-secondary btn-sm unified-subject-secondary-btn" data-action="${act.action}"${act.arg !== undefined ? ` data-arg="${escapeHtml(String(act.arg))}"` : ''}${act.arg2 !== undefined ? ` data-arg2="${escapeHtml(String(act.arg2))}"` : ''}${act.arg3 !== undefined ? ` data-arg3="${escapeHtml(String(act.arg3))}"` : ''} title="${escapeHtml(act.title || act.label)}">
      <span>${act.icon}</span>
      <span>${escapeHtml(act.label)}</span>
    </button>
  `).join('');

  const metricsHtml = cfg.metrics.map(m => `
    <div class="unified-metric-item">
      <div class="unified-metric-label">${escapeHtml(m.label)}</div>
      <div class="unified-metric-value">${escapeHtml(m.value)}</div>
    </div>
  `).join('');

  container.innerHTML = `
    <div class="unified-subject-card" style="--subj-accent: ${cfg.accent}; --subj-dark: ${cfg.accentDark}; --subj-soft: ${cfg.accentSoft}; --subj-border: ${cfg.accentBorder};">
      <div class="unified-subject-header">
        <div class="unified-subject-badges">
          <span class="unified-badge-official">✅ وفق كتاب الوزارة • مكتمل 100%</span>
          <span class="unified-badge-grade">${escapeHtml(cfg.gradeBadge)}</span>
          <span class="unified-badge-meta">${escapeHtml(cfg.metaBadge)}</span>
        </div>
        <div class="unified-subject-header-controls">
          ${arabicSwitcherHtml}
          ${closePreviewBtnHtml}
        </div>
      </div>

      <div class="unified-subject-body">
        <div class="book-cover-clickable unified-subject-cover" role="button" tabindex="0" data-action="open-digital-library-reader" data-curr-id="${Number(curr.id)}" data-page="1" data-book-type="student" data-activate-keys="true" title="انقر لتصفح ${escapeHtml(cfg.title)}" aria-label="تصفح ${escapeHtml(cfg.title)}">
          <img src="${cfg.coverSrc}" alt="${escapeHtml(cfg.coverAlt)}" data-hide-on-error="true">
          <div class="unified-cover-caption">${escapeHtml(cfg.coverPagesText)}</div>
        </div>

        <div class="unified-subject-main">
          <div>
            <h3 class="unified-subject-title">
              <span class="unified-subject-icon">${cfg.icon}</span>
              <span>${escapeHtml(cfg.title)}</span>
            </h3>
            <p class="unified-subject-desc">${escapeHtml(cfg.description)}</p>
          </div>

          <div class="unified-subject-actions">
            <button type="button" class="btn unified-subject-primary-btn" data-action="open-subject-tab" data-arg="${Number(curr.id)}">
              <span>📖</span> دخول قاعة المذاكرة والدروس ⮞
            </button>
            ${secondaryActionsHtml}
          </div>
        </div>
      </div>

      <div class="unified-subject-metrics">
        ${metricsHtml}
      </div>
    </div>
  `;
  syncHeroPrimaryAction();
}

function updateGlobalSubjectContextBars(curr) {
  if (!curr) return;
  const currIdNum = Number(curr.id);
  const regEntry = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(currIdNum) : null;
  let icon = regEntry ? regEntry.icon : '📘';
  if (!regEntry) {
    const sLower = (curr.subject || '').toLowerCase() + ' ' + (curr.name || '').toLowerCase();
    if (sLower.includes('eng') || sLower.includes('انجل')) icon = '📘';
    else if (sLower.includes('arab') || sLower.includes('عرب')) icon = '📙';
    else if (sLower.includes('scien') || sLower.includes('علوم')) icon = '🔬';
    else if (sLower.includes('math') || sLower.includes('رياض')) icon = '📐';
    else if (sLower.includes('comp') || sLower.includes('حاسوب')) icon = '💻';
    else if (sLower.includes('islam') || sLower.includes('إسلام')) icon = '🕌';
    else if (sLower.includes('physic') || sLower.includes('فيزياء')) icon = '⚛️';
    else if (sLower.includes('social') || sLower.includes('اجتماع')) icon = '🌍';
    else if (sLower.includes('chem') || sLower.includes('كيمياء')) icon = '🧪';
    else if (sLower.includes('bio') || sLower.includes('أحياء') || sLower.includes('احياء')) icon = '🧬';
  }
  const rawName = String(curr.name || '').trim();
  const rawGrade = String(curr.grade || '').trim();
  const titleText = (rawGrade && !rawName.includes(rawGrade))
    ? `${rawName} (${rawGrade})`
    : rawName;

  if (typeof syncHeroPrimaryAction === 'function') {
    syncHeroPrimaryAction();
  }

  // قاعة المذاكرة
  const studyTitle = document.getElementById('studyActiveSubjectTitle');
  const studyIcon = document.getElementById('studyActiveSubjectIcon');
  const arabicQuickBar = document.getElementById('studyArabicQuickBranches');
  const btnP1 = document.getElementById('btnStudyBranchP1');
  const btnP2 = document.getElementById('btnStudyBranchP2');

  const isArCurr = currIdNum === 4 || currIdNum === 5;
  if (isArCurr) {
    if (studyTitle) studyTitle.innerHTML = 'مادة اللغة العربية - ' + (currIdNum === 4 ? '<span style="color:#059669; font-weight:900;">كتاب الجزء الأول</span>' : '<span style="color:#047857; font-weight:900;">كتاب الجزء الثاني</span>') + ' <span style="font-size:0.75rem; color:var(--slate-500); font-weight:700;">(136 صفحة)</span>';
    if (studyIcon) studyIcon.innerText = '📚';
    if (arabicQuickBar) {
      arabicQuickBar.style.display = 'flex';
      if (btnP1) btnP1.className = 'branch-pill-btn ' + (currIdNum === 4 ? 'active-branch' : '');
      if (btnP2) btnP2.className = 'branch-pill-btn ' + (currIdNum === 5 ? 'active-branch' : '');
    }
  } else {
    if (studyTitle) studyTitle.innerText = titleText;
    if (studyIcon) studyIcon.innerText = icon;
    if (arabicQuickBar) arabicQuickBar.style.display = 'none';
  }

  // القواعد
  const grammarTitle = document.getElementById('grammarActiveSubjectTitle');
  const grammarIcon = document.getElementById('grammarActiveSubjectIcon');
  if (grammarTitle) grammarTitle.innerText = titleText;
  if (grammarIcon) grammarIcon.innerText = icon;

  const voiceStudioBtn = document.getElementById('grammarVoiceStudioBtn');
  const focusedVoiceStudioBtn = document.getElementById('grammarFocusedVoiceStudioBtn');
  const isEnContext = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(currIdNum) : (currIdNum === 3);
  if (voiceStudioBtn) {
    voiceStudioBtn.style.display = isEnContext ? 'inline-flex' : 'none';
  }
  if (focusedVoiceStudioBtn) {
    focusedVoiceStudioBtn.style.display = isEnContext ? 'inline-flex' : 'none';
  }
  const audioBar = document.getElementById('audioPlayerBar');
  if (audioBar) {
    audioBar.style.display = isEnContext ? 'flex' : 'none';
  }

  // الامتحانات
  const examsTitle = document.getElementById('examsActiveSubjectTitle');
  const examsIcon = document.getElementById('examsActiveSubjectIcon');
  if (examsTitle) examsTitle.innerText = titleText;
  if (examsIcon) examsIcon.innerText = icon;

  const examsVoiceStudioBtn = document.getElementById('examsVoiceStudioBtn');
  const examsFocusedVoiceBtn = document.getElementById('examsFocusedVoiceStudioBtn');
  if (examsVoiceStudioBtn) {
    examsVoiceStudioBtn.style.display = isEnContext ? 'inline-flex' : 'none';
  }
  if (examsFocusedVoiceBtn) {
    examsFocusedVoiceBtn.style.display = isEnContext ? 'inline-flex' : 'none';
  }
}

// =========================================================================
// بوابات العرض الصورية والحركة الموجية وشريط المتابعة وأدوات التركيز (v6.1.0)
// =========================================================================

// بطاقات بوابات القواعد والامتحانات والكتب مشتقة تلقائياً من SUBJECT_REGISTRY
const PORTAL_GRAMMAR_CARDS = (typeof SUBJECT_PRIMARY_GROUPS !== 'undefined' ? SUBJECT_PRIMARY_GROUPS : []).map((s) => ({
  mode: s.grammarMode,
  currId: s.id,
  icon: s.groupIcon || s.icon,
  title: (s.grammar && s.grammar.cardTitle) || s.shortName,
  badge: (s.grammar && s.grammar.cardBadge) || '',
  meta: (s.grammar && s.grammar.cardMeta) || '',
  accent: (s.colors && s.colors.accent) || '#4f46e5',
  soft: (s.colors && s.colors.soft) || '#eef2ff'
}));

const PORTAL_EXAMS_CARDS = (typeof SUBJECT_PRIMARY_GROUPS !== 'undefined' ? SUBJECT_PRIMARY_GROUPS : []).map((s) => ({
  mode: s.examMode,
  currId: s.id,
  icon: s.groupIcon || s.icon,
  title: (s.exams && s.exams.cardTitle) || s.shortName,
  badge: (s.exams && s.exams.cardBadge) || '',
  meta: (s.exams && s.exams.cardMeta) || '',
  accent: (s.colors && s.colors.accent) || '#4f46e5',
  soft: (s.colors && s.colors.soft) || '#eef2ff'
}));

const PORTAL_BOOK_IDS = (typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : []).map((s) => s.id);

function clearLastResumeState(gradeId = null) {
  const targetGrade = gradeId || getDashboardActiveGradeId();
  let map = {};
  try {
    const raw = window.StorageService
      ? window.StorageService.getJSON(LAST_RESUME_STORAGE_KEY, null)
      : (typeof lsGetJSON === 'function' ? lsGetJSON(LAST_RESUME_STORAGE_KEY, null) : null);
    if (raw && raw.byGrade && typeof raw.byGrade === 'object') {
      map = { ...raw.byGrade };
    } else if (raw && raw.currId) {
      const legacyGrade = (typeof SubjectRegistry !== 'undefined') ? SubjectRegistry.getGradeIdForCurr(raw.currId) : 'g8';
      map[legacyGrade] = raw;
    }
  } catch (_) {}
  delete map[targetGrade];
  if (Object.keys(map).length === 0) {
    if (window.StorageService) {
      window.StorageService.remove(LAST_RESUME_STORAGE_KEY);
    } else if (typeof lsRemove === 'function') {
      lsRemove(LAST_RESUME_STORAGE_KEY);
    }
  } else if (window.StorageService) {
    window.StorageService.setJSON(LAST_RESUME_STORAGE_KEY, { byGrade: map });
  } else if (typeof lsSetJSON === 'function') {
    lsSetJSON(LAST_RESUME_STORAGE_KEY, { byGrade: map });
  }
  const strip = document.getElementById('portalResumeStrip');
  if (strip) {
    strip.classList.add('hidden');
    strip.innerHTML = '';
  }
}

function dismissLastResumePrompt() {
  clearLastResumeState();
  if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
    window.A11yManager.announce('تم إغلاق تنبيه العودة للدرس والبقاء في وضع الاستعداد بالرئيسية.');
  }
}

function saveLastResumeState(info) {
  if (!info || !info.currId) return;
  try {
    const currId = Number(info.currId);
    const gradeId = (typeof SubjectRegistry !== 'undefined')
      ? SubjectRegistry.getGradeIdForCurr(currId)
      : getDashboardActiveGradeId();
    const raw = window.StorageService
      ? window.StorageService.getJSON(LAST_RESUME_STORAGE_KEY, null)
      : (typeof lsGetJSON === 'function' ? lsGetJSON(LAST_RESUME_STORAGE_KEY, null) : null);
    const byGrade = (raw && raw.byGrade && typeof raw.byGrade === 'object') ? { ...raw.byGrade } : {};
    if (raw && !raw.byGrade && raw.currId) {
      const legacyGrade = (typeof SubjectRegistry !== 'undefined') ? SubjectRegistry.getGradeIdForCurr(raw.currId) : 'g8';
      byGrade[legacyGrade] = raw;
    }
    byGrade[gradeId] = {
      gradeId,
      currId,
      lessonId: info.lessonId ? Number(info.lessonId) : null,
      lessonTitle: String(info.lessonTitle || ''),
      unitTitle: String(info.unitTitle || ''),
      ts: Date.now()
    };
    if (window.StorageService) {
      window.StorageService.setJSON(LAST_RESUME_STORAGE_KEY, { byGrade });
    } else if (typeof lsSetJSON === 'function') {
      lsSetJSON(LAST_RESUME_STORAGE_KEY, { byGrade });
    }
  } catch (_) {}
}

function getLastResumeState(gradeId = null) {
  try {
    const targetGrade = gradeId || getDashboardActiveGradeId();
    const parsed = window.StorageService
      ? window.StorageService.getJSON(LAST_RESUME_STORAGE_KEY, null)
      : (typeof lsGetJSON === 'function' ? lsGetJSON(LAST_RESUME_STORAGE_KEY, null) : null);
    if (!parsed) return null;
    if (parsed.byGrade && typeof parsed.byGrade === 'object') {
      const entry = parsed.byGrade[targetGrade];
      return (entry && entry.currId) ? entry : null;
    }
    if (parsed.currId) {
      const legacyGrade = (typeof SubjectRegistry !== 'undefined') ? SubjectRegistry.getGradeIdForCurr(parsed.currId) : 'g8';
      return legacyGrade === targetGrade ? parsed : null;
    }
    return null;
  } catch (_) {
    return null;
  }
}

function resumeLastStudyPosition() {
  const last = getLastResumeState();
  if (!last || !last.currId) {
    openVisualPortal('study');
    return;
  }
  if (typeof appData === 'object' && appData) {
    appData.currentCurriculumId = Number(last.currId);
    if (last.lessonId) appData.currentLessonId = Number(last.lessonId);
    if (typeof saveData === 'function') saveData();
  }
  if (window.NavManager && typeof window.NavManager.navigate === 'function') {
    window.NavManager.navigate({ view: 'study', subjectId: Number(last.currId) });
  } else if (typeof openSubjectTab === 'function') {
    openSubjectTab(Number(last.currId));
  }
}

// أعداد النظام كله، فلا تتغير بتبديل الصف
function homeEyebrowText() {
  const subjects = SubjectRegistry.all();
  const pages = subjects.filter(s => s.hasScannedPages !== false)
    .reduce((acc, s) => acc + (s.pagesCount || 0) + (s.activityPagesCount || 0), 0);
  const grades = countAr(GradeRegistry.all().length, { one: 'صف دراسي واحد', two: 'صفّان دراسيان', few: 'صفوف دراسية', many: 'صفاً دراسياً', hundred: 'صف دراسي' });
  const books = countAr(subjects.length, { one: 'كتاب واحد', two: 'كتابان', few: 'كتب', many: 'كتاباً', hundred: 'كتاب' });
  const pagesText = countAr(pages, { one: 'صفحة واحدة', two: 'صفحتان', few: 'صفحات', many: 'صفحة', hundred: 'صفحة' });
  return `نظام تعليمي تفاعلي مبني على كتب وزارة التربية العراقية • ${grades} • ${books} • ${pagesText}`;
}

function renderPortalResumeStrip() {
  const strip = document.getElementById('portalResumeStrip');
  if (!strip) return;
  const last = getLastResumeState();
  if (!last || !last.currId || window.activeVisualPortal) {
    strip.classList.add('hidden');
    strip.innerHTML = '';
    return;
  }
  const cfg = SUBJECT_SHOWCASE_CONFIG[Number(last.currId)];
  const subjName = cfg ? cfg.shortName : 'المادة الدراسية';
  const subjIcon = cfg ? cfg.icon : '📘';
  const stepLabel = window.LessonSteps ? window.LessonSteps.resumeLabel(last.currId, last.lessonId) : '';
  const lessonPart = (last.lessonTitle ? ` — ${escapeHtml(last.lessonTitle)}` : '') + (stepLabel ? ` • ${stepLabel}` : '');

  strip.classList.remove('hidden');
  strip.innerHTML = `
    <div class="resume-strip-info">
      <span class="resume-strip-pill">🔔 هل تريد العودة؟</span>
      <span class="resume-strip-label">هل تريد العودة إلى آخر درس توقفت عنده؟ (${subjIcon} <strong>${escapeHtml(subjName)}</strong>${lessonPart})</span>
    </div>
    <div class="resume-strip-actions">
      <button type="button" class="btn btn-primary btn-sm resume-strip-btn" data-action="resume-last-study">
        <span>✓ نعم، العودة للدرس</span>
      </button>
      <button type="button" class="btn btn-secondary btn-sm resume-strip-dismiss-btn" data-action="dismiss-last-resume" title="إنهاء التنبيه والبقاء في وضع الاستعداد">
        <span>✕ لا، البقاء في الرئيسية</span>
      </button>
    </div>
  `;
}

function renderPortalStage(activePortalId) {
  const stage = document.getElementById('visualPortalsStage');
  const wavePanel = document.getElementById('portalWavePanel');
  const waveGrid = document.getElementById('portalWaveSubjectsGrid');
  const panelTitle = document.getElementById('portalWavePanelTitle');
  const panelSub = document.getElementById('portalWavePanelSubtitle');
  const homeHeader = document.getElementById('portalHomeHeader');
  const statsSection = document.getElementById('dashboardStatsSection');
  const resumeStrip = document.getElementById('portalResumeStrip');
  const dailyPlanSec = document.getElementById('dailyPlanSection');
  if (!stage || !wavePanel || !waveGrid) return;

  const activeGradeId = getDashboardActiveGradeId();
  const portalMetaMap = (window.NavManager && typeof window.NavManager.getPortalConfig === 'function')
    ? window.NavManager.getPortalConfig(activeGradeId)
    : ((window.NavManager && window.NavManager.PORTAL_CONFIG) ? window.NavManager.PORTAL_CONFIG : {});
  const isExpanded = Boolean(activePortalId && portalMetaMap[activePortalId]);

  const isPlan = activePortalId === 'plan';
  stage.classList.toggle('hidden', isPlan);
  stage.setAttribute('data-stage-mode', isExpanded ? 'expanded' : 'home');
  if (homeHeader) homeHeader.classList.toggle('hidden', isExpanded);
  if (statsSection) statsSection.classList.toggle('hidden', isExpanded);
  if (dailyPlanSec) {
    dailyPlanSec.classList.toggle('hidden', !isPlan);
    if ((!isExpanded || isPlan) && window.DailyPlanManager && typeof window.DailyPlanManager.render === 'function') {
      window.DailyPlanManager.render();
    }
  }
  if (resumeStrip) {
    if (isExpanded) resumeStrip.classList.add('hidden');
    else renderPortalResumeStrip();
  }

  document.querySelectorAll('#visualPortalsGrid .portal-card').forEach(card => {
    const pid = card.getAttribute('data-portal');
    const isThis = isExpanded && (pid === activePortalId);
    card.classList.toggle('is-portal-active', isThis);
    card.classList.toggle('is-portal-hidden', isExpanded && !isThis);
    card.setAttribute('aria-expanded', isThis ? 'true' : 'false');
  });

  if (!isExpanded || isPlan) {
    wavePanel.classList.add('hidden');
    waveGrid.innerHTML = '';
    return;
  }

  const portalMeta = portalMetaMap[activePortalId];
  if (panelTitle) panelTitle.innerText = `${portalMeta.icon} ${portalMeta.title}`;
  if (panelSub) panelSub.innerText = portalMeta.instruction;

  const remembered = (window.NavManager && typeof window.NavManager.getRememberedSubject === 'function')
    ? (window.NavManager.getRememberedSubject(`${activePortalId}_${activeGradeId}`) || window.NavManager.getRememberedSubject(activePortalId))
    : null;

  const gradeBookIds = (typeof SubjectRegistry !== 'undefined' && SubjectRegistry.forGrade)
    ? SubjectRegistry.forGrade(activeGradeId).map(s => s.id)
    : PORTAL_BOOK_IDS;
  const gradeGrammarCards = PORTAL_GRAMMAR_CARDS.filter(c => {
    const reg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(c.currId) : null;
    return !reg || (reg.gradeId || 'g8') === activeGradeId;
  });
  const gradeExamsCards = PORTAL_EXAMS_CARDS.filter(c => {
    const reg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(c.currId) : null;
    return !reg || (reg.gradeId || 'g8') === activeGradeId;
  });

  let cardsHtml = '';

  if (activePortalId === 'study') {
    const customCurrs = activeGradeId === 'g8'
      ? (appData.curriculums || []).filter(c =>
          c && typeof BUILTIN_CURRICULUM_IDS !== 'undefined' && !BUILTIN_CURRICULUM_IDS.has(Number(c.id)) && Number(c.id) !== 1
        )
      : [];
    const items = gradeBookIds.map(id => {
      const cfg = SUBJECT_SHOWCASE_CONFIG[id];
      return {
        id,
        icon: cfg.icon,
        title: cfg.shortName,
        meta: cfg.metaBadge,
        badge: cfg.coverPagesText,
        coverSrc: cfg.coverSrc,
        accent: cfg.accent,
        soft: cfg.accentSoft
      };
    }).concat(customCurrs.map(c => ({
      id: Number(c.id),
      icon: '📘',
      title: c.name,
      meta: c.grade || 'منهج مضاف',
      badge: 'محلي',
      coverSrc: '',
      accent: '#4f46e5',
      soft: '#eef2ff'
    })));

    cardsHtml = items.map((item, idx) => {
      const isLast = Number(remembered) === Number(item.id);
      return `
        <button type="button" class="portal-wave-card ${isLast ? 'is-last-visited' : ''}" style="--wave-i: ${idx}; --wave-accent: ${item.accent}; --wave-soft: ${item.soft};" data-action="select-subject-portal" data-portal="study" data-arg="${item.id}">
          <div class="portal-wave-card-thumb">
            ${item.coverSrc ? `<img src="${item.coverSrc}" alt="${escapeHtml(item.title)}" loading="lazy" data-hide-on-error="true">` : `<span>${item.icon}</span>`}
          </div>
          <div class="portal-wave-card-body">
            <div class="portal-wave-card-top">
              <strong>${item.icon} ${escapeHtml(item.title)}</strong>
              ${isLast ? '<span class="wave-last-pill">آخر زيارة</span>' : `<span class="wave-meta-pill">${escapeHtml(item.badge)}</span>`}
            </div>
            <div class="portal-wave-card-sub">${escapeHtml(item.meta)}</div>
          </div>
        </button>
      `;
    }).join('');
  } else if (activePortalId === 'grammar') {
    cardsHtml = gradeGrammarCards.map((item, idx) => {
      const isLast = remembered === item.mode;
      return `
        <button type="button" class="portal-wave-card ${isLast ? 'is-last-visited' : ''}" style="--wave-i: ${idx}; --wave-accent: ${item.accent}; --wave-soft: ${item.soft};" data-action="select-subject-portal" data-portal="grammar" data-arg="${item.mode}">
          <div class="portal-wave-card-icon">${item.icon}</div>
          <div class="portal-wave-card-body">
            <div class="portal-wave-card-top">
              <strong>${escapeHtml(item.title)}</strong>
              ${isLast ? '<span class="wave-last-pill">آخر زيارة</span>' : `<span class="wave-meta-pill">${escapeHtml(item.badge)}</span>`}
            </div>
            <div class="portal-wave-card-sub">${escapeHtml(item.meta)}</div>
          </div>
        </button>
      `;
    }).join('');
  } else if (activePortalId === 'exams') {
    cardsHtml = gradeExamsCards.map((item, idx) => {
      const isLast = remembered === item.mode;
      return `
        <button type="button" class="portal-wave-card ${isLast ? 'is-last-visited' : ''}" style="--wave-i: ${idx}; --wave-accent: ${item.accent}; --wave-soft: ${item.soft};" data-action="select-subject-portal" data-portal="exams" data-arg="${item.mode}">
          <div class="portal-wave-card-icon">${item.icon}</div>
          <div class="portal-wave-card-body">
            <div class="portal-wave-card-top">
              <strong>${escapeHtml(item.title)}</strong>
              ${isLast ? '<span class="wave-last-pill">آخر زيارة</span>' : `<span class="wave-meta-pill">${escapeHtml(item.badge)}</span>`}
            </div>
            <div class="portal-wave-card-sub">${escapeHtml(item.meta)}</div>
          </div>
        </button>
      `;
    }).join('');
  } else if (activePortalId === 'library') {
    cardsHtml = gradeBookIds.map((id, idx) => {
      const cfg = SUBJECT_SHOWCASE_CONFIG[id];
      const isLast = Number(remembered) === id;
      const regEntry = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(id) : null;
      const defaultPage = (regEntry && regEntry.defaultBookPage) || 1;
      const isEng = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(id) : (id === 3);
      const hasScanned = !regEntry || regEntry.hasScannedPages !== false;
      if (!hasScanned && regEntry) {
        return `
          <div class="portal-wave-card portal-wave-library-card ${isLast ? 'is-last-visited' : ''}" data-curr-id="${id}" style="--wave-i: ${idx}; --wave-accent: ${cfg.accent}; --wave-soft: ${cfg.accentSoft};">
            <div class="portal-wave-card-thumb">
              <img src="${cfg.coverSrc}" alt="${escapeHtml(cfg.coverAlt)}" loading="lazy" data-hide-on-error="true">
            </div>
            <div class="portal-wave-card-body">
              <div class="portal-wave-card-top">
                <button type="button" class="portal-wave-card-primary" data-action="open-diagrams-gallery" data-subject="${regEntry.key}">
                  <strong>${cfg.icon} ${escapeHtml(cfg.shortName)}</strong>
                </button>
                <span class="wave-meta-pill">رسوم SVG • PDF قريباً</span>
              </div>
              <div class="portal-wave-card-sub">استعرض الرسوم التوضيحية للوحدة الأولى (لم يُرفق ملف PDF بعد)</div>
              <div class="wave-lib-subbtns">
                <button type="button" class="wave-lib-pill" data-action="open-diagrams-gallery" data-subject="${regEntry.key}" data-stop-propagation="true">🎨 أطلس الرسوم (6)</button>
                <button type="button" class="wave-lib-pill" data-action="open-subject-tab" data-arg="${id}" data-stop-propagation="true">📖 قاعة المذاكرة</button>
              </div>
            </div>
          </div>
        `;
      }
      const hasDual = typeof hasActivityBookCurriculum === 'function' && hasActivityBookCurriculum(id);
      const dualPill = (bookType, label) => `<button type="button" class="wave-lib-pill" data-action="select-library-book-portal" data-curr-id="${id}" data-page="${defaultPage}" data-book-type="${bookType}" data-stop-propagation="true">${label}</button>`;
      return `
        <div class="portal-wave-card portal-wave-library-card ${isLast ? 'is-last-visited' : ''}" data-curr-id="${id}" style="--wave-i: ${idx}; --wave-accent: ${cfg.accent}; --wave-soft: ${cfg.accentSoft};">
          <div class="portal-wave-card-thumb">
            <img src="${cfg.coverSrc}" alt="${escapeHtml(cfg.coverAlt)}" loading="lazy" data-hide-on-error="true">
          </div>
          <div class="portal-wave-card-body">
            <div class="portal-wave-card-top">
              <button type="button" class="portal-wave-card-primary" data-action="select-library-book-portal" data-curr-id="${id}" data-page="${defaultPage}" data-book-type="student">
                <strong>${cfg.icon} ${escapeHtml(cfg.shortName)}</strong>
              </button>
              ${isLast ? '<span class="wave-last-pill">آخر كتاب</span>' : `<span class="wave-meta-pill">${escapeHtml(cfg.coverPagesText)}</span>`}
            </div>
            <div class="portal-wave-card-sub">${isEng ? 'كتاب الطالب (SB) وكراس النشاط (AB)' : (hasDual ? 'كتاب التلميذ وكتاب التمرينات' : 'تصفح صفحات الكتاب الأصلية بالصوت والتكبير')}</div>
            <div class="wave-lib-subbtns">
              ${hasDual ? dualPill('student', isEng ? '📖 الطالب SB' : '📖 كتاب التلميذ') + dualPill('activity', isEng ? '📝 الكراس AB' : '📝 التمرينات') : ''}
              <button type="button" class="wave-lib-pill" data-action="open-offline-books" data-curr-id="${id}" data-stop-propagation="true" aria-label="نزّل هذا الكتاب — ${escapeHtml(cfg.shortName)}"><span aria-hidden="true">⬇️</span> نزّل هذا الكتاب</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  waveGrid.innerHTML = cardsHtml;
  wavePanel.classList.remove('hidden');
  wavePanel.classList.remove('wave-retrigger');
  void wavePanel.offsetWidth;
  wavePanel.classList.add('wave-retrigger');
}

function selectSubjectFromPortal(portalId, targetVal) {
  if (window.NavManager && typeof window.NavManager.rememberSubject === 'function') {
    window.NavManager.rememberSubject(portalId, targetVal);
  }
  if (portalId === 'study') {
    if (typeof openSubjectTab === 'function') openSubjectTab(Number(targetVal));
  } else if (portalId === 'grammar') {
    if (window.NavManager) window.NavManager.navigate({ view: 'grammar', mode: String(targetVal) });
  } else if (portalId === 'exams') {
    if (window.NavManager) window.NavManager.navigate({ view: 'exams', mode: String(targetVal) });
  }
}

function selectLibraryBookFromPortal(currId, pageNum, bookType) {
  if (window.NavManager && typeof window.NavManager.rememberSubject === 'function') {
    window.NavManager.rememberSubject('library', Number(currId));
  }
  if (typeof openDigitalLibraryReader === 'function') {
    openDigitalLibraryReader(Number(currId), Number(pageNum) || 1, bookType || 'student');
  }
}

function renderStudySubjectTools(currId) {
  const strip = document.getElementById('studySubjectToolsStrip');
  if (!strip) return;
  const cfg = SUBJECT_SHOWCASE_CONFIG[Number(currId)];
  if (!cfg || !Array.isArray(cfg.actions)) {
    strip.innerHTML = '';
    return;
  }
  // عرض أزرار الأدوات المتخصصة للمادة (المراجعات، الأطلس، الكتاب) داخل شريط سياق قاعة المذاكرة
  const relevant = cfg.actions.filter(a =>
    a && a.action && a.action !== 'switch-tab' && a.action !== 'open-subject-grammar' && a.action !== 'open-subject-exams' && a.action !== 'open-past-exams-tab' && a.action !== 'open-digital-library-reader' && a.action !== 'open-offline-books'
  );
  strip.innerHTML = relevant.map(act => `
    <button type="button" class="btn btn-ghost btn-sm study-tool-pill" data-action="${act.action}"${act.arg !== undefined ? ` data-arg="${escapeHtml(String(act.arg))}"` : ''}${act.arg2 !== undefined ? ` data-arg2="${escapeHtml(String(act.arg2))}"` : ''}${act.arg3 !== undefined ? ` data-arg3="${escapeHtml(String(act.arg3))}"` : ''} title="${escapeHtml(act.title || act.label)}">
      <span>${act.icon}</span>
      <span>${escapeHtml(act.label)}</span>
    </button>
  `).join('');
}

// =========================================================================
// المرحلة السادسة: خطة الطالب اليومية (DailyPlanManager)
// إعداد المهندس أسامة خليل هاشم
// =========================================================================
window.DailyPlanManager = (() => {
  const TIME_PRESETS = [10, 20, 30, 45];
  const STARTER_LESSONS_BY_SUBJECT = {
    3: { chapterId: 190, lessonId: 261, lessonTitle: 'Lesson 1: A School Magazine (مجلة المدرسة وأقسامها)' },
    4: { chapterId: 401, lessonId: 4012, lessonTitle: 'الدرس الأول: المطالعة والنصوص (سورة القصص - قصة موسى عليه السلام)' },
    5: { chapterId: 501, lessonId: 5012, lessonTitle: 'الدرس الأول: المطالعة والنصوص (يا مدرك الثارات - تميم البرغوثي)' },
    6: { chapterId: 600, lessonId: 6001, lessonTitle: 'الدرس التمهيدي: أحكام المد العارض للسكون وعلامات الوقف' },
    7: { chapterId: 701, lessonId: 7011, lessonTitle: 'الدرس الأول: القياس وأدواته والنظام الدولي للوحدات' },
    8: { chapterId: 801, lessonId: 8011, lessonTitle: 'الدرس [1-1]: ترتيب العمليات على الأعداد النسبية' },
    9: { chapterId: 901, lessonId: 9011, lessonTitle: 'الدرس 1: الموقع الفلكي والجغرافي وأهمية موقع العالم العربي ومساحته' },
    10: { chapterId: 1001, lessonId: 10011, lessonTitle: 'الدرس 1: البناء الذري للعناصر (إلكترونات التكافؤ والأيونات وأعداد التأكسد)' },
    11: { chapterId: 1101, lessonId: 11011, lessonTitle: 'الدرس 1: لمحة تأريخية عن علم التصنيف (أرسطو، راي، لينيوس، وايتكر)' },
    501: { chapterId: 50101, lessonId: 50111, lessonTitle: 'الدرس 1: النباتات الزهرية' },
    502: { chapterId: 50201, lessonId: 502011, lessonTitle: 'الدرس 1: الأعداد ضمن المليارات' },
    503: { chapterId: 50301, lessonId: 503011, lessonTitle: "Lesson 1: I'm from ..." },
    504: { chapterId: 50401, lessonId: 504011, lessonTitle: 'أقسام الفعل: الشرح والقاعدة والتمرين المحلول' },
    505: { chapterId: 50501, lessonId: 505011, lessonTitle: 'من القرآن الكريم: سورة الحجرات (11–13)' },
    506: { chapterId: 50601, lessonId: 506011, lessonTitle: 'الدرس الأول: من سورة المُلك' },
    507: { chapterId: 50701, lessonId: 507011, lessonTitle: 'موقع العراق والدول المجاورة وأهميته' }
  };

  function resolveStarterLessonFromCurriculum(currId, seed, fallbackId, fallbackTitle) {
    const targetId = fallbackId || (seed && seed.lessonId);
    let resolvedTitle = fallbackTitle || (seed && seed.lessonTitle) || '';
    if (typeof getCurriculumChapters === 'function') {
      const chapters = getCurriculumChapters(Number(currId));
      if (Array.isArray(chapters) && chapters.length > 0) {
        for (const ch of chapters) {
          const hit = (ch && Array.isArray(ch.lessons))
            ? ch.lessons.find((l) => l && String(l.id) === String(targetId))
            : null;
          if (hit && hit.title) {
            resolvedTitle = String(hit.title);
            break;
          }
        }
      }
    }
    return { lessonId: targetId, lessonTitle: resolvedTitle };
  }

  let nowProvider = null;
  let boundContainer = null;
  let customTimeExpanded = false;
  let pendingFocusSpec = null;

  function getNowMs() {
    if (typeof nowProvider === 'function') {
      const val = Number(nowProvider());
      if (Number.isFinite(val)) return val;
    }
    return Date.now();
  }

  function getGradeId() {
    if (window.QuizDiagnostics && typeof window.QuizDiagnostics.getCurrentGradeId === 'function') {
      return window.QuizDiagnostics.getCurrentGradeId();
    }
    if (typeof appData !== 'undefined' && appData && appData.gradeId) {
      return String(appData.gradeId).trim() || 'g8';
    }
    return 'g8';
  }

  function getLocalDateKey(nowMs = getNowMs()) {
    if (window.ReportManager && typeof window.ReportManager.getLocalDateKey === 'function') {
      return window.ReportManager.getLocalDateKey(nowMs);
    }
    const d = new Date(nowMs);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addDaysToLocalDateKey(dateKey, daysOffset = 1) {
    const parts = String(dateKey || '').split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return getLocalDateKey(getNowMs() + daysOffset * 86400000);
    const dt = new Date(parts[0], parts[1] - 1, parts[2] + daysOffset);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function formatDateDisplayAr(dateKey) {
    const parts = String(dateKey || '').split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return String(dateKey || '');
    try {
      const dt = new Date(parts[0], parts[1] - 1, parts[2]);
      return dt.toLocaleDateString('ar-IQ', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return dateKey;
    }
  }

  function getRegistrySubjects() {
    if (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.forGrade === 'function') {
      return SubjectRegistry.forGrade(getGradeId());
    }
    return typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : [];
  }

  function getSubjectInfo(currId) {
    const cid = Number(currId) || 3;
    const reg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(cid) : null;
    if (reg) {
      return {
        id: reg.id,
        icon: reg.icon || '📘',
        shortName: reg.shortName || reg.name || `مادة #${cid}`,
        accent: (reg.colors && reg.colors.accent) || '#4f46e5'
      };
    }
    const custom = (typeof appData !== 'undefined' && appData && Array.isArray(appData.curriculums))
      ? appData.curriculums.find((c) => c && Number(c.id) === cid)
      : null;
    return {
      id: cid,
      icon: '📘',
      shortName: custom ? (custom.subject || custom.name) : `مادة #${cid}`,
      accent: '#4f46e5'
    };
  }

  function makeLessonKey(gradeId, currId, lessonId) {
    return `${String(gradeId || 'g8').trim() || 'g8'}::${Number(currId) || 3}::${String(lessonId).trim()}`;
  }

  function buildTaskFromDiagnostic(item, priorDeferredMap) {
    const subj = getSubjectInfo(item.currId);
    const lessonKey = item.key || makeLessonKey(item.gradeId, item.currId, item.lessonId);
    const carryover = priorDeferredMap[lessonKey] || null;
    const isCarryover = Boolean(carryover);

    let kind = 'review';
    let priorityGroup = 3;
    let tierClass = 'tier-review';
    let badgeClass = 'is-review';
    let badgeLabel = 'تثبيت ومراجعة';
    let estimatedMinutes = 7;
    let primaryAction = 'practice';
    let primaryLabel = '🛠️ تدريب علاجي';
    let reasonText = '';
    let todoText = 'أكمل جولة تدريب قصيرة على أسئلة الدرس ثم ثبّت الفهم.';
    let limitedWarning = '';

    if (item.isDue) {
      kind = 'due_review';
      priorityGroup = 1;
      tierClass = 'tier-due';
      badgeClass = 'is-due';
      badgeLabel = '⏰ مراجعة مستحقة';
      const lastCheckPct = item.latestCheck && item.latestCheck.pctOfAnswered !== null ? item.latestCheck.pctOfAnswered : null;
      estimatedMinutes = (item.status === 'repeated_struggle' || (lastCheckPct !== null && lastCheckPct < 70)) ? 8 : 6;
      primaryAction = 'verify';
      primaryLabel = '✅ اختبار تحقق قصير';
      reasonText = `حان موعد المراجعة الدورية لهذا الدرس${lastCheckPct !== null ? ` (آخر تحقق: ${lastCheckPct}%)` : ''}.`;
      todoText = 'أجب عن اختبار التحقق القصير من نطاق الدرس لقياس التثبيت.';
    } else if (item.status === 'repeated_struggle') {
      kind = 'repeated_struggle';
      priorityGroup = 2;
      tierClass = 'tier-struggle';
      badgeClass = 'is-struggle';
      badgeLabel = '🔴 تعثر متكرر';
      estimatedMinutes = 8;
      primaryAction = 'practice';
      primaryLabel = '🛠️ تدريب علاجي';
      reasonText = `تكرر التعثر في هذا الدرس (${item.accuracyPct !== null ? `${item.accuracyPct}%` : 'دقة منخفضة'} من ${item.answered} إجابة عبر ${item.attempts} محاولة).`;
      todoText = 'راجع الشرح المبسّط أو الدرس ثم حل جولة تدريب علاجي.';
    } else if (item.status === 'needs_review') {
      kind = 'needs_review';
      priorityGroup = 3;
      tierClass = 'tier-review';
      badgeClass = 'is-review';
      badgeLabel = '🟠 يحتاج تثبيتاً';
      estimatedMinutes = 7;
      primaryAction = 'practice';
      primaryLabel = '🛠️ تدريب علاجي';
      reasonText = `نسبة الإجابات الصحيحة ${item.accuracyPct}% من ${item.answered} إجابة؛ تثبيت سريع يرفع الإتقان.`;
      todoText = 'جرّب أسئلة إضافية من الدرس نفسه لتثبيت الفكرة.';
    } else if (item.status === 'unanswered') {
      kind = 'unanswered';
      priorityGroup = 4;
      tierClass = 'tier-unanswered';
      badgeClass = '';
      badgeLabel = '⚪ لم يُجب عنه';
      estimatedMinutes = 6;
      primaryAction = 'study';
      primaryLabel = '📖 فتح الدرس';
      reasonText = `تُرِكت ${item.skipped} أسئلة من هذا الدرس دون إجابة في الاختبار السابق.`;
      todoText = 'اقرأ ملخص الدرس ثم جرّب التدريب عليه.';
    } else if (item.status === 'low_evidence') {
      kind = 'low_evidence';
      priorityGroup = 5;
      tierClass = 'tier-evidence';
      badgeClass = 'is-evidence';
      badgeLabel = '🔎 أدلة محدودة';
      estimatedMinutes = 5;
      primaryAction = 'practice';
      primaryLabel = '🎯 استكمال التقييم';
      reasonText = item.wrong > 0
        ? `أدلة محدودة (${item.answered} إجابة فقط) مع خطأ مسجل — لا يُفترض ضعف ثابت بعد.`
        : `أدلة محدودة (${item.answered} إجابة فقط)؛ لا يُوصَف بالإتقان أو الضعف قبل أسئلة إضافية.`;
      todoText = 'حل 3 إلى 4 أسئلة إضافية من الدرس لتكوين تقييم دقيق.';
      limitedWarning = 'عينة الأسئلة لهذا الدرس محدودة؛ قد تتكرر الأسئلة المتاحة بخيارات معاد خلطها عند قلة الأسئلة في البنك.';
    } else {
      return null;
    }

    if (item.seenQIds && item.seenQIds.size <= 1 && (item.attempts >= 1 || item.latestCheck)) {
      limitedWarning = limitedWarning || 'إذا كان لهذا الدرس سؤال واحد أو أسئلة قليلة في البنك المحلي فقد تتكرر بخيارات معاد خلطها.';
    }

    const innerAcc = item.accuracyPct === null ? 101 : item.accuracyPct;
    return {
      taskKey: lessonKey,
      lessonKey,
      gradeId: item.gradeId,
      currId: item.currId,
      chapterId: item.chapterId || null,
      lessonId: item.lessonId,
      rawLessonId: item.rawLessonId,
      subjectName: subj.shortName,
      subjectIcon: subj.icon,
      title: item.lessonTitle || `درس #${item.lessonId}`,
      kind,
      tierClass,
      badgeClass,
      badgeLabel,
      estimatedMinutes,
      priorityGroup,
      isCarryover,
      carryoverFromDate: carryover ? carryover.fromDate : null,
      innerRank: [
        priorityGroup,
        isCarryover ? 0 : 1,
        innerAcc,
        -(Number(item.wrong) || 0),
        -(Number(item.skipped) || 0)
      ],
      primaryAction,
      primaryLabel,
      reasonText,
      todoText,
      limitedWarning,
      isStarter: false
    };
  }

  function buildSrsFlashcardTasks(gradeId, subjectFilter, priorDeferredMap) {
    const fcSummary = (window.FlashcardsEngine && typeof window.FlashcardsEngine.getSummaryForReport === 'function')
      ? window.FlashcardsEngine.getSummaryForReport({ gradeId })
      : null;
    if (!fcSummary || !Array.isArray(fcSummary.subjectRows)) return [];
    const tasks = [];
    fcSummary.subjectRows.forEach((row) => {
      const dueCount = Number(row && row.due) || 0;
      const cid = Number(row && row.id);
      if (!cid || dueCount <= 0) return;
      if (subjectFilter !== 'all' && Number(subjectFilter) !== cid) return;
      const subj = getSubjectInfo(cid);
      const taskKey = `srs_flashcards::${gradeId}::${cid}`;
      const lessonKey = `${gradeId}::${cid}::srs_due`;
      const carryover = priorDeferredMap[taskKey] || priorDeferredMap[lessonKey] || null;
      const isCarryover = Boolean(carryover);
      const estimatedMinutes = Math.min(8, Math.max(3, Math.ceil(dueCount / 3)));
      const countLabel = dueCount === 1
        ? 'بطاقة واحدة'
        : (dueCount === 2 ? 'بطاقتان' : (dueCount <= 10 ? `${dueCount} بطاقات` : `${dueCount} بطاقة`));
      tasks.push({
        taskKey,
        lessonKey,
        gradeId,
        currId: cid,
        chapterId: null,
        lessonId: 'srs_due',
        rawLessonId: 'srs_due',
        subjectName: subj.shortName,
        subjectIcon: subj.icon,
        title: `مراجعة بطاقات ${subj.shortName} (${countLabel})`,
        kind: 'srs_flashcards',
        tierClass: 'tier-due',
        badgeClass: 'is-due',
        badgeLabel: '🗂️ بطاقات مستحقة',
        estimatedMinutes,
        priorityGroup: 1,
        isCarryover,
        carryoverFromDate: carryover ? carryover.fromDate : null,
        innerRank: [1, isCarryover ? 0 : 1, 102, -dueCount, 0],
        primaryAction: 'flashcards_due',
        primaryLabel: '🗂️ راجع البطاقات الآن',
        reasonText: `لديك ${countLabel} مستحقة للمراجعة بالتكرار المتباعد (SRS) في ${subj.shortName} لتثبيتها قبل نسيانها.`,
        todoText: 'افتح جلسة البطاقات المستحقة وقيّم استرجاعك لكل بطاقة؛ تُعدّ المهمة منجزة تلقائياً عند إنهاء المستحق.',
        limitedWarning: '',
        isStarter: false,
        dueCount
      });
    });
    return tasks;
  }

  function buildStarterTasks(gradeId, subjectFilter, priorDeferredMap) {
    const progress = window.ReportManager ? window.ReportManager.getProgressData() : { visitedLessons: {} };
    const lastResume = (typeof getLastResumeState === 'function') ? getLastResumeState() : null;
    const preferredOrder = [];

    if (subjectFilter !== 'all') {
      preferredOrder.push(Number(subjectFilter));
    } else {
      if (lastResume && lastResume.currId) preferredOrder.push(Number(lastResume.currId));
      if (typeof appData !== 'undefined' && appData && appData.currentCurriculumId) {
        preferredOrder.push(Number(appData.currentCurriculumId));
      }
      [3, 7, 4, 8, 6, 9, 10, 11, 5, 501, 502, 503, 504, 505, 506, 507].forEach((id) => preferredOrder.push(id));
    }

    const gradeSubjectIds = new Set(getRegistrySubjects().map((s) => Number(s.id)));
    const uniqueIds = [...new Set(preferredOrder)].filter((id) => STARTER_LESSONS_BY_SUBJECT[id] && gradeSubjectIds.has(Number(id)));
    const tasks = [];

    uniqueIds.slice(0, subjectFilter === 'all' ? 4 : 1).forEach((cid, idx) => {
      const seed = STARTER_LESSONS_BY_SUBJECT[cid];
      const subj = getSubjectInfo(cid);
      const visitedArr = Array.isArray(progress.visitedLessons && progress.visitedLessons[String(cid)])
        ? progress.visitedLessons[String(cid)]
        : [];
      const resolvedStarter = (lastResume && Number(lastResume.currId) === cid && lastResume.lessonId)
        ? resolveStarterLessonFromCurriculum(cid, seed, lastResume.lessonId, lastResume.lessonTitle)
        : resolveStarterLessonFromCurriculum(cid, seed, seed.lessonId, seed.lessonTitle);
      const lessonId = resolvedStarter.lessonId;
      const lessonTitle = resolvedStarter.lessonTitle;
      const lessonKey = makeLessonKey(gradeId, cid, lessonId);
      const studyKey = `starter_study::${lessonKey}`;
      const quizKey = `starter_quiz::${gradeId}::${cid}::${seed.chapterId}`;
      const carryoverStudy = priorDeferredMap[studyKey] || null;
      const carryoverQuiz = priorDeferredMap[quizKey] || null;

      tasks.push({
        taskKey: studyKey,
        lessonKey,
        gradeId,
        currId: cid,
        chapterId: seed.chapterId,
        lessonId,
        rawLessonId: lessonId,
        subjectName: subj.shortName,
        subjectIcon: subj.icon,
        title: lessonTitle,
        kind: 'starter_study',
        tierClass: 'tier-starter',
        badgeClass: 'is-starter',
        badgeLabel: '🌱 بداية مقترحة',
        estimatedMinutes: 5,
        priorityGroup: 6,
        isCarryover: Boolean(carryoverStudy),
        carryoverFromDate: carryoverStudy ? carryoverStudy.fromDate : null,
        innerRank: [6, carryoverStudy ? 0 : 1, idx, 0, 0],
        primaryAction: 'study',
        primaryLabel: '📖 فتح الدرس',
        reasonText: visitedArr.length > 0
          ? 'توجد دروس مطالَعة محلياً دون سجل اختبارات مفصّل بعد؛ يمكنك متابعة القراءة قبل الاختبار.'
          : 'لا توجد سجلات اختبارات بعد — هذه بداية خفيفة دون افتراض أي ضعف أو درجات سابقة.',
        todoText: 'تصفّح الدرس ومفاهيمه الأساسية ثم ضع علامة «أتممت المهمة» عند الانتهاء.',
        limitedWarning: '',
        isStarter: true
      });

      tasks.push({
        taskKey: quizKey,
        lessonKey: makeLessonKey(gradeId, cid, `ch_${seed.chapterId}`),
        gradeId,
        currId: cid,
        chapterId: seed.chapterId,
        lessonId,
        rawLessonId: lessonId,
        subjectName: subj.shortName,
        subjectIcon: subj.icon,
        title: `اختبار تشخيصي أول: ${subj.shortName}`,
        kind: 'starter_quiz',
        tierClass: 'tier-starter',
        badgeClass: 'is-starter',
        badgeLabel: '📝 قياس مبدئي',
        estimatedMinutes: 8,
        priorityGroup: 7,
        isCarryover: Boolean(carryoverQuiz),
        carryoverFromDate: carryoverQuiz ? carryoverQuiz.fromDate : null,
        innerRank: [7, carryoverQuiz ? 0 : 1, idx, 1, 0],
        primaryAction: 'chapter_quiz',
        primaryLabel: '📝 ابدأ اختبار الفصل',
        reasonText: 'يُنشئ تسليم اختبار واحد خريطة أولويات حقيقية لدروس هذه المادة في خطتك القادمة.',
        todoText: 'افتح اختبار الفصل الأول وأجب عن الأسئلة لتحديد الدروس التي تحتاج مراجعة.',
        limitedWarning: '',
        isStarter: true
      });
    });

    return tasks;
  }

  function compareRanks(a, b) {
    const ra = a.innerRank || [99];
    const rb = b.innerRank || [99];
    const len = Math.max(ra.length, rb.length);
    for (let i = 0; i < len; i++) {
      const va = ra[i] ?? 0;
      const vb = rb[i] ?? 0;
      if (va !== vb) return va - vb;
    }
    return String(a.taskKey).localeCompare(String(b.taskKey));
  }

  function buildPlanSnapshot() {
    const nowMs = getNowMs();
    const gradeId = getGradeId();
    const dateKey = getLocalDateKey(nowMs);
    const state = (window.ReportManager && typeof window.ReportManager.getDailyPlanState === 'function')
      ? window.ReportManager.getDailyPlanState(gradeId, dateKey)
      : { gradeId, dateKey, minutes: 20, subjectFilter: 'all', day: { completed: {}, deferred: {}, opened: {} }, priorDeferred: {} };

    const availableMinutes = state.minutes;
    const subjectFilter = state.subjectFilter || 'all';
    const day = state.day || { completed: {}, deferred: {}, opened: {} };
    const priorDeferred = state.priorDeferred || {};
    const completedMap = day.completed || {};
    const deferredMap = day.deferred || {};
    const openedMap = day.opened || {};

    const subjects = subjectFilter === 'all'
      ? getRegistrySubjects()
      : getRegistrySubjects().filter((s) => Number(s.id) === Number(subjectFilter));

    const allDiagnostics = [];
    let hasAnyDiagHistory = false;
    if (window.QuizDiagnostics && typeof window.QuizDiagnostics.getSubjectDiagnostics === 'function') {
      getRegistrySubjects().forEach((s) => {
        const d = window.QuizDiagnostics.getSubjectDiagnostics(s.id, gradeId, nowMs);
        if (d && Array.isArray(d.items) && d.items.length > 0) {
          hasAnyDiagHistory = true;
          if (subjectFilter === 'all' || Number(subjectFilter) === Number(s.id)) {
            allDiagnostics.push(...d.items);
          }
        }
      });
    }

    const rawCandidates = [];
    allDiagnostics.forEach((item) => {
      const task = buildTaskFromDiagnostic(item, priorDeferred);
      if (task) rawCandidates.push(task);
    });
    rawCandidates.push(...buildSrsFlashcardTasks(gradeId, subjectFilter, priorDeferred));

    const isStarterMode = rawCandidates.length === 0;
    if (isStarterMode && rawCandidates.length === 0) {
      rawCandidates.push(...buildStarterTasks(gradeId, subjectFilter, priorDeferred));
    }

    // استبعاد المهام المنجزة أو المؤجلة اليوم (مع مطابقة مفتاح الدرس لتفادي تكراره)
    const completedLessonKeys = new Set(
      Object.values(completedMap).map((c) => c && c.lessonKey).filter(Boolean)
    );
    const deferredLessonKeys = new Set(
      Object.values(deferredMap).map((d) => d && d.lessonKey).filter(Boolean)
    );

    const eligible = rawCandidates.filter((t) => {
      if (completedMap[t.taskKey] || deferredMap[t.taskKey]) return false;
      if (t.lessonKey && (completedLessonKeys.has(t.lessonKey) || deferredLessonKeys.has(t.lessonKey))) return false;
      return true;
    }).sort(compareRanks);

    const completedEntries = Object.entries(completedMap).map(([taskKey, info]) => ({
      taskKey,
      ...(info || {})
    })).sort((a, b) => (Date.parse(b.at || 0) || 0) - (Date.parse(a.at || 0) || 0));

    const deferredEntries = Object.entries(deferredMap).map(([taskKey, info]) => ({
      taskKey,
      ...(info || {})
    }));

    const completedMinutes = completedEntries.reduce((sum, c) => sum + (Number(c.estimatedMinutes) || 0), 0);
    const remainingBudget = Math.max(0, availableMinutes - completedMinutes);

    const selected = [];
    let selectedMinutes = 0;
    let smallestEligibleMinutes = eligible.length ? Math.min(...eligible.map((t) => t.estimatedMinutes)) : 0;

    for (const task of eligible) {
      if (selectedMinutes + task.estimatedMinutes <= remainingBudget) {
        selected.push({
          ...task,
          wasOpenedOnly: Boolean(openedMap[task.taskKey])
        });
        selectedMinutes += task.estimatedMinutes;
      }
    }

    const totalPlannedDayMinutes = completedMinutes + selectedMinutes;
    const completedExceedsTarget = completedMinutes > availableMinutes;
    const tooShortForAny = !completedExceedsTarget && eligible.length > 0 && selected.length === 0 && remainingBudget < smallestEligibleMinutes;

    return {
      gradeId,
      dateKey,
      availableMinutes,
      subjectFilter,
      subjectsCount: subjects.length,
      hasAnyDiagHistory,
      isStarterMode,
      eligible,
      selected,
      selectedMinutes,
      completedEntries,
      completedMinutes,
      deferredEntries,
      totalPlannedDayMinutes,
      completedExceedsTarget,
      remainingBudget,
      smallestEligibleMinutes,
      tooShortForAny
    };
  }

  function updateHeaderBadge(count) {
    const badge = document.getElementById('homeDailyPlanBadge');
    if (!badge) return;
    if (count > 0) {
      badge.textContent = count === 1 ? 'مهمة واحدة اليوم' : `${count} مهام اليوم`;
      badge.classList.remove('hidden');
    } else {
      badge.textContent = '';
      badge.classList.add('hidden');
    }
  }

  function render() {
    const host = document.getElementById('dailyPlanContent');
    if (!host) return;
    bindEvents(host);

    const snap = buildPlanSnapshot();
    updateHeaderBadge(snap.selected.length);
    const summary = document.getElementById('dailyPlanPortalSummary');
    if (summary) {
      const total = snap.completedEntries.length + snap.selected.length;
      const progress = total ? Math.round(100 * snap.completedEntries.length / total) : 0;
      summary.textContent = `المهام المتبقية: ${snap.selected.length} · الإنجاز: ${progress}٪ · الوقت المتبقي: ${snap.remainingBudget} د`;
    }

    const esc = (v) => (typeof escapeHtml === 'function' ? escapeHtml(v) : String(v ?? ''));
    const subjects = getRegistrySubjects();
    const isPreset = TIME_PRESETS.includes(snap.availableMinutes);
    const showCustom = customTimeExpanded || !isPreset;

    const tasksHtml = snap.selected.length > 0
      ? `
        <div class="dp-tasks-list">
          ${snap.selected.map((task) => {
            const carryoverPill = task.isCarryover
              ? `<span class="dp-badge is-carryover">📌 مؤجّلة من ${esc(task.carryoverFromDate)}</span>`
              : '';
            const openedNotice = task.wasOpenedOnly
              ? `<div class="dp-task-notice is-opened">ℹ️ فتحت الدرس اليوم — فتح الدرس وحده لا يُعدّ دليلاً على الإتقان؛ أكمل التدريب أو ضع علامة الإتمام بعد المراجعة.</div>`
              : '';
            const limitNotice = task.limitedWarning
              ? `<div class="dp-task-notice">⚠️ ${esc(task.limitedWarning)}</div>`
              : '';
            const showSecondaryStudy = task.primaryAction !== 'study' && task.primaryAction !== 'flashcards_due';
            return `
              <article class="dp-task-card ${esc(task.tierClass)}" data-task-key="${esc(task.taskKey)}">
                <div>
                  <div class="dp-task-top">
                    <div class="dp-task-badges">
                      <span class="dp-badge ${esc(task.badgeClass)}">${esc(task.badgeLabel)}</span>
                      <span class="dp-badge">${task.subjectIcon} ${esc(task.subjectName)}</span>
                      ${carryoverPill}
                    </div>
                    <span class="dp-duration-pill">⏱ ~${task.estimatedMinutes} د (تقديري)</span>
                  </div>
                  <h4 class="dp-task-title">${esc(task.title)}</h4>
                  <p class="dp-task-reason"><strong>لماذا الآن:</strong> ${esc(task.reasonText)}</p>
                  <p class="dp-task-todo"><strong>المطلوب:</strong> ${esc(task.todoText)}</p>
                  ${openedNotice}
                  ${limitNotice}
                </div>
                <div class="dp-task-actions">
                  <button type="button" class="btn btn-primary btn-sm dp-action-btn" data-dp-action="${esc(task.primaryAction)}" data-task-key="${esc(task.taskKey)}" data-lesson-key="${esc(task.lessonKey)}" data-curr-id="${task.currId}" data-chapter-id="${task.chapterId || ''}" data-lesson-id="${esc(task.lessonId)}">
                    ${esc(task.primaryLabel)}
                  </button>
                  ${showSecondaryStudy ? `
                    <button type="button" class="btn btn-secondary btn-sm dp-action-btn" data-dp-action="study" data-task-key="${esc(task.taskKey)}" data-lesson-key="${esc(task.lessonKey)}" data-curr-id="${task.currId}" data-chapter-id="${task.chapterId || ''}" data-lesson-id="${esc(task.lessonId)}">
                      📖 فتح الدرس
                    </button>
                  ` : ''}
                  <button type="button" class="btn btn-secondary btn-sm dp-action-btn" data-dp-action="complete" data-task-key="${esc(task.taskKey)}">
                    ✓ تمّت المهمة
                  </button>
                  <button type="button" class="btn btn-ghost btn-sm dp-action-btn" data-dp-action="defer" data-task-key="${esc(task.taskKey)}">
                    ⏭️ تأجيل للغد
                  </button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `
      : `
        <div class="dp-empty-state" role="status">
          ${snap.completedExceedsTarget ? `
            <div><strong>الوقت المنجز اليوم (${snap.completedMinutes} د) تجاوز الهدف المعدّل (${snap.availableMinutes} د).</strong></div>
            <div>حُفظ إنجازك كاملاً كما هو، ولن تُضاف مهام جديدة إلا عند رفع الوقت المتاح فوق ${snap.completedMinutes} دقيقة.</div>
            ${snap.eligible.length > 0 ? `
              <div class="dp-empty-actions">
                <button type="button" class="btn btn-primary btn-sm dp-action-btn" data-dp-action="set-time" data-minutes="${snap.completedMinutes + snap.smallestEligibleMinutes}">⏱️ رفع الوقت إلى ${snap.completedMinutes + snap.smallestEligibleMinutes} دقيقة</button>
              </div>
            ` : ''}
          ` : (snap.tooShortForAny ? `
            <div><strong>${snap.completedMinutes > 0
              ? `الوقت المتبقي (${snap.remainingBudget} د من أصل ${snap.availableMinutes} د) أقصر من أصغر مهمة متبقية (${snap.smallestEligibleMinutes} دقائق تقديرياً).`
              : `الوقت المتاح (${snap.availableMinutes} دقيقة) أقصر من أصغر مهمة مقترحة حالياً (${snap.smallestEligibleMinutes} دقائق تقديرياً).`}</strong></div>
            <div>لديك ${snap.eligible.length} مهام بانتظارك${snap.completedMinutes > 0 ? ` (أنجزت اليوم ${snap.completedMinutes} د)` : ''}. اختر وقتاً أطول لإدراجها دون تجاوز وقتك:</div>
            <div class="dp-empty-actions">
              <button type="button" class="btn btn-primary btn-sm dp-action-btn" data-dp-action="set-time" data-minutes="${Math.max(5, snap.completedMinutes + snap.smallestEligibleMinutes)}">⏱️ التبديل إلى ${Math.max(5, snap.completedMinutes + snap.smallestEligibleMinutes)} دقيقة</button>
              <button type="button" class="btn btn-secondary btn-sm dp-action-btn" data-dp-action="set-time" data-minutes="15">⏱️ 15 دقيقة</button>
            </div>
          ` : (snap.completedEntries.length > 0 ? `
            <div><strong>أحسنت! أتممت مهام خطة اليوم المتاحة ضمن وقتك (${snap.completedMinutes} / ${snap.availableMinutes} دقيقة).</strong></div>
            <div>تبقى المهام المنجزة محفوظة لليوم ولن تتكرر عند تغيير الوقت أو إعادة فتح التطبيق.</div>
          ` : (snap.deferredEntries.length > 0 ? `
            <div><strong>أجّلت مهام هذه القائمة إلى يوم غد.</strong> يمكنك استعادة أي مهمة مؤجلة أدناه إذا أردت إنجازها اليوم.</div>
          ` : `
            <div>لا توجد مهام نشطة ضمن النطاق المختار حالياً. غيّر تصفية المادة أو ابدأ اختباراً قصيراً لتحديث أولوياتك.</div>
          `)))}
        </div>
      `;

    const secondaryHtml = (snap.completedEntries.length > 0 || snap.deferredEntries.length > 0)
      ? `
        <div class="dp-secondary-panels">
          ${snap.completedEntries.length > 0 ? `
            <div class="dp-sublist-box">
              <div class="dp-sublist-title">
                <span>✅ المنجز اليوم (${snap.completedEntries.length})</span>
                <span>${snap.completedMinutes} د</span>
              </div>
              <div class="dp-sublist-items">
                ${snap.completedEntries.map((c) => `
                  <div class="dp-sublist-row">
                    <span class="dp-sublist-name">${esc(c.subjectIcon || '📘')} ${esc(c.title || c.taskKey)} (${Number(c.estimatedMinutes) || 0} د)</span>
                    <span class="dp-badge is-starter">${c.source === 'flashcards' ? 'بطاقات' : (c.source === 'verify' ? 'تحقق' : (c.source === 'practice' ? 'تدريب' : (c.source === 'quiz' ? 'اختبار' : 'منجز')))}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
          ${snap.deferredEntries.length > 0 ? `
            <div class="dp-sublist-box">
              <div class="dp-sublist-title">
                <span>⏭️ المؤجل ليوم غد (${snap.deferredEntries.length})</span>
                <span>يعود تلقائياً غداً</span>
              </div>
              <div class="dp-sublist-items">
                ${snap.deferredEntries.map((d) => `
                  <div class="dp-sublist-row">
                    <span class="dp-sublist-name">${esc(d.subjectIcon || '📘')} ${esc(d.title || d.taskKey)}</span>
                    <button type="button" class="btn btn-secondary btn-sm dp-restore-btn" data-dp-action="restore" data-task-key="${esc(d.taskKey)}">↩️ استعادة لليوم</button>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `
      : '';

    host.innerHTML = `
      <div class="dp-card" id="dailyPlanCard" dir="rtl">
        <div class="dp-header">
          <div class="dp-title-wrap">
            <h3 class="dp-title">
              <span>📅 خطة الطالب اليومية</span>
              <span class="dp-date-pill" id="dpDateLabel">${esc(formatDateDisplayAr(snap.dateKey))}</span>
            </h3>
            <p class="dp-subtitle">
              مهام قصيرة مرتّبة حسب المراجعات المستحقة وأولويات الدروس، بمدد زمنية تقديرية لا تدخل في متوسط الاختبارات الأصلية.
            </p>
          </div>
          <div class="dp-summary-pills">
            <span class="dp-stat-pill ${snap.completedExceedsTarget ? 'is-done' : ''}" id="dpTimeSummaryPill">${snap.completedExceedsTarget
              ? `⏱ منجز ${snap.completedMinutes} د (تجاوز الهدف المعدّل ${snap.availableMinutes} د)`
              : `⏱ ${snap.totalPlannedDayMinutes} من ${snap.availableMinutes} د`}</span>
            ${snap.completedEntries.length > 0 ? `<span class="dp-stat-pill is-done">✓ منجز: ${snap.completedEntries.length}</span>` : ''}
            ${snap.deferredEntries.length > 0 ? `<span class="dp-stat-pill is-deferred">⏭ مؤجل: ${snap.deferredEntries.length}</span>` : ''}
          </div>
        </div>

        <div class="dp-controls">
          <div class="dp-time-group" role="group" aria-label="الوقت المتاح اليوم بالدقائق">
            <span class="dp-control-label">⏱ وقتك المتاح:</span>
            <div class="dp-presets">
              ${TIME_PRESETS.map((m) => `
                <button type="button" class="dp-time-btn ${snap.availableMinutes === m ? 'active' : ''}" data-dp-action="set-time" data-minutes="${m}" aria-pressed="${snap.availableMinutes === m ? 'true' : 'false'}">${m} د</button>
              `).join('')}
              <button type="button" class="dp-time-btn ${showCustom && !isPreset ? 'active' : ''}" data-dp-action="toggle-custom-time" aria-expanded="${showCustom ? 'true' : 'false'}">مخصص</button>
            </div>
            ${showCustom ? `
              <label class="dp-custom-time-wrap" for="dpCustomMinutesInput">
                <span>دقيقة:</span>
                <input type="number" id="dpCustomMinutesInput" class="dp-custom-time-input" min="1" max="180" value="${snap.availableMinutes}" aria-label="الوقت المتاح بالدقائق">
              </label>
            ` : ''}
          </div>

          <div class="dp-filter-group">
            <label class="dp-control-label" for="dpSubjectFilterSelect">📚 المادة:</label>
            <select id="dpSubjectFilterSelect" class="dp-subject-select" aria-label="تصفية الخطة حسب المادة">
              <option value="all" ${snap.subjectFilter === 'all' ? 'selected' : ''}>جميع المواد (${subjects.length} ${subjects.length === 1 ? 'كتاب' : 'كتب'})</option>
              ${subjects.map((s) => `
                <option value="${s.id}" ${String(snap.subjectFilter) === String(s.id) ? 'selected' : ''}>${s.icon} ${esc(s.shortName)}</option>
              `).join('')}
            </select>
          </div>
        </div>

        <div class="dp-summary-strip">
          <span class="dp-honesty-note">
            ترتيب الأولوية: المراجعة المستحقة والبطاقات ← التعثر المتكرر ← التثبيت ← المتروك ← استكمال الأدلة ← البداية المقترحة. جميع المدد تقديرية.
          </span>
        </div>

        ${tasksHtml}
        ${secondaryHtml}

        <div class="dp-footer-note">
          <span>المهام المؤجّلة تختفي لبقية اليوم وتعود تلقائياً في أولويات اليوم التالي. محفوظة محلياً دون اتصال.</span>
          <button type="button" class="btn btn-secondary btn-sm" data-action="open-reports-center" data-arg="guardian">👨‍👩‍👧 ملخص ولي الأمر الأسبوعي</button>
          <strong>إعداد المهندس أسامة خليل هاشم</strong>
        </div>
      </div>
    `;

    restorePendingFocus(host);
  }

  function restorePendingFocus(host) {
    if (!pendingFocusSpec || !host) return;
    const spec = pendingFocusSpec;
    pendingFocusSpec = null;
    let target = null;
    if (spec.id) target = host.querySelector(`#${spec.id}`);
    if (!target && spec.action && spec.minutes) {
      target = host.querySelector(`[data-dp-action="${spec.action}"][data-minutes="${spec.minutes}"]`);
    }
    if (!target && spec.action && spec.taskKey) {
      target = Array.from(host.querySelectorAll(`[data-dp-action="${spec.action}"]`))
        .find((el) => el.getAttribute('data-task-key') === spec.taskKey);
    }
    if (!target) {
      target = host.querySelector('.dp-task-card button, #dpCustomMinutesInput, .dp-time-btn');
    }
    if (target && typeof target.focus === 'function') {
      target.focus({ preventScroll: true });
    }
  }

  function findTaskInCurrentSnapshot(taskKey) {
    const snap = buildPlanSnapshot();
    return snap.selected.find((t) => t.taskKey === taskKey)
      || snap.eligible.find((t) => t.taskKey === taskKey)
      || null;
  }

  function setAvailableMinutes(mins, focusTargetSpec = null) {
    const num = Number(mins);
    if (!Number.isFinite(num) || num < 1) return;
    const clamped = Math.max(1, Math.min(180, Math.round(num)));
    if (!TIME_PRESETS.includes(clamped)) customTimeExpanded = true;
    const gradeId = getGradeId();
    const dateKey = getLocalDateKey();
    if (window.ReportManager && typeof window.ReportManager.saveDailyPlanState === 'function') {
      window.ReportManager.saveDailyPlanState(gradeId, dateKey, { minutes: clamped });
    }
    pendingFocusSpec = focusTargetSpec;
    render();
    if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
      window.A11yManager.announce(`تم ضبط وقت الخطة اليومية على ${clamped} دقيقة`);
    }
  }

  function setSubjectFilter(val) {
    const gradeId = getGradeId();
    const dateKey = getLocalDateKey();
    const clean = val && val !== 'all' ? String(Number(val) || 'all') : 'all';
    if (window.ReportManager && typeof window.ReportManager.saveDailyPlanState === 'function') {
      window.ReportManager.saveDailyPlanState(gradeId, dateKey, { subjectFilter: clean });
    }
    pendingFocusSpec = { id: 'dpSubjectFilterSelect' };
    render();
  }

  function markTaskCompleted(taskKey, source = 'manual', taskMeta = null) {
    if (!taskKey) return;
    const task = taskMeta || findTaskInCurrentSnapshot(taskKey);
    const gradeId = (task && task.gradeId) || getGradeId();
    const dateKey = getLocalDateKey();
    if (window.ReportManager && typeof window.ReportManager.saveDailyPlanState === 'function') {
      window.ReportManager.saveDailyPlanState(gradeId, dateKey, (state) => {
        delete state.day.deferred[taskKey];
        state.day.completed[taskKey] = {
          title: (task && task.title) || taskKey,
          lessonKey: (task && task.lessonKey) || taskKey,
          currId: (task && task.currId) || 3,
          subjectIcon: (task && task.subjectIcon) || '📘',
          estimatedMinutes: (task && task.estimatedMinutes) || 5,
          source,
          at: new Date(getNowMs()).toISOString()
        };
        return state;
      });
    }
    pendingFocusSpec = {};
    render();
    if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
      window.A11yManager.announce(`تم إتمام المهمة: ${(task && task.title) || ''}`);
    }
  }

  function deferTask(taskKey) {
    if (!taskKey) return;
    const task = findTaskInCurrentSnapshot(taskKey);
    const gradeId = (task && task.gradeId) || getGradeId();
    const dateKey = getLocalDateKey();
    const nextDateKey = addDaysToLocalDateKey(dateKey, 1);
    if (window.ReportManager && typeof window.ReportManager.saveDailyPlanState === 'function') {
      window.ReportManager.saveDailyPlanState(gradeId, dateKey, (state) => {
        state.day.deferred[taskKey] = {
          title: (task && task.title) || taskKey,
          lessonKey: (task && task.lessonKey) || taskKey,
          currId: (task && task.currId) || 3,
          subjectIcon: (task && task.subjectIcon) || '📘',
          estimatedMinutes: (task && task.estimatedMinutes) || 5,
          deferUntilDate: nextDateKey,
          at: new Date(getNowMs()).toISOString()
        };
        return state;
      });
    }
    pendingFocusSpec = {};
    render();
    if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
      window.A11yManager.announce(`تم تأجيل المهمة إلى الغد: ${(task && task.title) || ''}`);
    }
  }

  function restoreDeferredTask(taskKey) {
    if (!taskKey) return;
    const gradeId = getGradeId();
    const dateKey = getLocalDateKey();
    if (window.ReportManager && typeof window.ReportManager.saveDailyPlanState === 'function') {
      window.ReportManager.saveDailyPlanState(gradeId, dateKey, (state) => {
        delete state.day.deferred[taskKey];
        return state;
      });
    }
    pendingFocusSpec = { action: 'defer', taskKey };
    render();
    if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
      window.A11yManager.announce('تمت استعادة المهمة المؤجلة إلى خطة اليوم');
    }
  }

  function recordOpenedOnly(taskKey, task) {
    const gradeId = (task && task.gradeId) || getGradeId();
    const dateKey = getLocalDateKey();
    if (window.ReportManager && typeof window.ReportManager.saveDailyPlanState === 'function') {
      window.ReportManager.saveDailyPlanState(gradeId, dateKey, (state) => {
        state.day.opened[taskKey] = {
          lessonKey: (task && task.lessonKey) || taskKey,
          at: new Date(getNowMs()).toISOString()
        };
        return state;
      });
    }
  }

  async function handleActionClick(btn) {
    const action = btn.getAttribute('data-dp-action');
    const taskKey = btn.getAttribute('data-task-key') || '';

    if (action === 'set-time') {
      const mins = Number(btn.getAttribute('data-minutes'));
      setAvailableMinutes(mins, { action: 'set-time', minutes: String(mins) });
      return;
    }
    if (action === 'toggle-custom-time') {
      customTimeExpanded = !customTimeExpanded;
      pendingFocusSpec = customTimeExpanded ? { id: 'dpCustomMinutesInput' } : { action: 'toggle-custom-time' };
      render();
      return;
    }
    if (action === 'complete') {
      markTaskCompleted(taskKey, 'manual');
      return;
    }
    if (action === 'defer') {
      deferTask(taskKey);
      return;
    }
    if (action === 'restore') {
      restoreDeferredTask(taskKey);
      return;
    }

    const task = findTaskInCurrentSnapshot(taskKey);
    const cId = Number(btn.getAttribute('data-curr-id')) || (task && task.currId) || 3;
    const chId = Number(btn.getAttribute('data-chapter-id')) || (task && task.chapterId) || null;
    const lIdRaw = btn.getAttribute('data-lesson-id') || (task && task.lessonId) || '';
    const lId = /^\d+$/.test(lIdRaw) ? Number(lIdRaw) : lIdRaw;
    const lessonKey = btn.getAttribute('data-lesson-key') || (task && task.lessonKey) || makeLessonKey(getGradeId(), cId, lId);

    if (action === 'study') {
      recordOpenedOnly(taskKey, task || { gradeId: getGradeId(), lessonKey });
      if (typeof openLessonForReview === 'function') {
        await openLessonForReview(cId, lId);
      } else if (typeof openSubjectTab === 'function') {
        if (typeof appData === 'object' && appData) {
          appData.currentCurriculumId = cId;
          appData.currentLessonId = lId;
        }
        await openSubjectTab(cId);
      }
      return;
    }

    if (action === 'practice' || action === 'verify') {
      if (window.QuizDiagnostics && typeof window.QuizDiagnostics.launchFromDailyPlan === 'function') {
        await window.QuizDiagnostics.launchFromDailyPlan(lessonKey, action);
      }
      return;
    }

    if (action === 'flashcards_due') {
      recordOpenedOnly(taskKey, task || { gradeId: getGradeId(), lessonKey });
      if (window.FlashcardsEngine && typeof window.FlashcardsEngine.open === 'function') {
        await window.FlashcardsEngine.open({ currId: cId, mode: 'srs', autoStart: true });
      } else if (typeof openFlashcardsModal === 'function') {
        await openFlashcardsModal({ currId: cId, mode: 'srs', autoStart: true });
      }
      return;
    }

    if (action === 'chapter_quiz') {
      const dailyPlanTask = task ? {
        taskKey: task.taskKey,
        lessonKey: task.lessonKey,
        gradeId: task.gradeId,
        currId: task.currId,
        chapterId: task.chapterId || chId,
        title: task.title,
        subjectIcon: task.subjectIcon,
        estimatedMinutes: task.estimatedMinutes || 8,
        dateKey: getLocalDateKey()
      } : null;
      if (typeof startChapterQuiz === 'function' && chId) {
        await startChapterQuiz(cId, chId, { dailyPlanTask });
      } else if (typeof startRandomSubjectQuiz === 'function') {
        await startRandomSubjectQuiz(cId, { dailyPlanTask });
      }
    }
  }

  function bindEvents(host) {
    if (!host || boundContainer === host) return;
    boundContainer = host;
    host.addEventListener('click', (ev) => {
      const btn = ev.target && ev.target.closest ? ev.target.closest('[data-dp-action]') : null;
      if (!btn) return;
      handleActionClick(btn);
    });
    host.addEventListener('change', (ev) => {
      const target = ev.target;
      if (!target) return;
      if (target.id === 'dpCustomMinutesInput') {
        setAvailableMinutes(target.value, { id: 'dpCustomMinutesInput' });
      } else if (target.id === 'dpSubjectFilterSelect') {
        setSubjectFilter(target.value);
      }
    });
  }

  function onRemediationSubmitted(info = {}) {
    if (!info || info.lessonId === undefined || info.lessonId === null) return;
    if ((Number(info.answered) || 0) <= 0) {
      render();
      return;
    }
    const gradeId = String(info.gradeId || getGradeId()).trim() || 'g8';
    const currId = Number(info.currId) || 3;
    const lessonKey = makeLessonKey(gradeId, currId, info.lessonId);
    const snap = buildPlanSnapshot();
    const matching = snap.eligible.find((t) => t.lessonKey === lessonKey || t.taskKey === lessonKey)
      || snap.selected.find((t) => t.lessonKey === lessonKey || t.taskKey === lessonKey);
    if (matching) {
      markTaskCompleted(matching.taskKey, info.mode === 'verify' ? 'verify' : 'practice', matching);
    } else {
      render();
    }
  }

  function onQuizSubmitted(info = {}) {
    if (!info) return;
    const gradeId = String(info.gradeId || getGradeId()).trim() || 'g8';
    const currId = Number(info.currId) || 3;
    const chId = Number(info.chapterId) || 0;
    const launched = info.dailyPlanTask;
    const answered = Number(info.answered) || 0;
    if (
      launched &&
      launched.taskKey &&
      answered > 0 &&
      Number(launched.currId) === currId &&
      (!chId || !launched.chapterId || Number(launched.chapterId) === chId)
    ) {
      markTaskCompleted(launched.taskKey, 'quiz', {
        ...launched,
        gradeId: launched.gradeId || gradeId,
        currId,
        chapterId: chId || launched.chapterId || null,
        estimatedMinutes: Number(launched.estimatedMinutes) || 8
      });
      return;
    }
    render();
  }

  function onFlashcardsReviewed(info = {}) {
    const currId = Number(info && info.currId);
    const remainingDue = Number(info && info.remainingDue);
    if (currId && remainingDue === 0) {
      const gradeId = getGradeId();
      const dateKey = getLocalDateKey();
      const taskKey = `srs_flashcards::${gradeId}::${currId}`;
      const state = (window.ReportManager && typeof window.ReportManager.getDailyPlanState === 'function')
        ? window.ReportManager.getDailyPlanState(gradeId, dateKey)
        : null;
      const alreadyDone = Boolean(state && state.day && state.day.completed && state.day.completed[taskKey]);
      if (!alreadyDone) {
        const snap = buildPlanSnapshot();
        const matching = snap.eligible.find((t) => t.taskKey === taskKey)
          || snap.selected.find((t) => t.taskKey === taskKey);
        const subj = getSubjectInfo(currId);
        const fallbackMeta = {
          taskKey,
          lessonKey: `${gradeId}::${currId}::srs_due`,
          gradeId,
          currId,
          title: `مراجعة بطاقات ${subj.shortName}`,
          subjectIcon: subj.icon,
          estimatedMinutes: 5
        };
        markTaskCompleted(taskKey, 'flashcards', matching || fallbackMeta);
        return;
      }
    }
    render();
  }

  async function focusSection() {
    await openVisualPortal('plan');
    const section = document.getElementById('dailyPlanSection');
    if (section && !section.classList.contains('hidden')) section.focus({ preventScroll: true });
  }

  async function closeSection() {
    await goHomeNav();
    document.getElementById('portalCard-plan')?.focus();
  }

  return {
    render,
    focusSection,
    closeSection,
    getSnapshot: buildPlanSnapshot,
    setAvailableMinutes,
    setSubjectFilter,
    markTaskCompleted,
    deferTask,
    restoreDeferredTask,
    onRemediationSubmitted,
    onQuizSubmitted,
    onFlashcardsReviewed,
    setNowProvider(fn) {
      nowProvider = typeof fn === 'function' ? fn : null;
    },
    getLocalDateKey
  };
})();
