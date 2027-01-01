// =========================================================================
// بنك القواعد والمفاهيم والنظريات الشامل
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

// عرض القواعد المهمة (Grammar & Rules View)
let activeGrammarSubjectMode = 'auto'; // 'auto', 'en', 'ar', 'is'
let grammarRenderToken = 0;

function setGrammarSubjectMode(mode, options = {}) {
  const reg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getByKey(mode) : null;
  if (mode === 'ar') {
    if (options.currId === 4 || options.currId === 5) {
      appData.currentCurriculumId = options.currId;
    } else if (appData.currentCurriculumId !== 4 && appData.currentCurriculumId !== 5) {
      appData.currentCurriculumId = 4;
    }
  } else if (reg) {
    appData.currentCurriculumId = reg.id;
  }
  activeGrammarSubjectMode = mode;
  currentActiveGrammarFilter = 'all';
  const searchInput = document.getElementById('grammarSearchInput');
  if (searchInput) searchInput.value = options.initialSearch ? String(options.initialSearch) : '';
  saveData();
  const activeCurrObj = (appData.curriculums || []).find(c => c.id === appData.currentCurriculumId) || { id: appData.currentCurriculumId };
  updateGlobalSubjectContextBars(activeCurrObj);
  if (!options.skipNavSync && window.NavManager && !window.NavManager.isApplyingRoute && window.NavManager.state.view === 'grammar') {
    window.NavManager.navigate(
      { view: 'grammar', mode },
      { force: Boolean(options.initialSearch), initialSearch: options.initialSearch || '', currId: options.currId || null }
    );
    return Promise.resolve();
  }
  return renderGrammarRules();
}

function syncGrammarSearchFromFocused(val) {
  const mainSearch = document.getElementById('grammarSearchInput');
  if (mainSearch) mainSearch.value = val;
  filterGrammarRules();
}

function matchesGrammarRuleSearch(r, search) {
  if (!search) return true;
  const exText = Array.isArray(r.examples)
    ? r.examples.map(ex => `${ex.en || ''} ${ex.ar || ''}`).join(' ')
    : '';
  const hay = `${r.title || ''} ${r.category || ''} ${r.summary || ''} ${r.details || ''} ${r.explanation || ''} ${r.formula || ''} ${r.rule || ''} ${exText}`;
  return (typeof matchesNormalizedQuery === 'function')
    ? matchesNormalizedQuery(hay, search)
    : hay.toLowerCase().includes(search.toLowerCase());
}

async function renderGrammarRules() {
  const reqToken = ++grammarRenderToken;
  const container = document.getElementById('grammarContainer');
  if (!container) return;
  container.innerHTML = '';

  // ضمان توليد أزرار المواد من السجل الموحّد عند الحاجة
  if (!document.getElementById('btnGrammarSubject_en') && typeof populateSubjectDerivedUI === 'function') {
    populateSubjectDerivedUI();
  }

  // تحديد نمط المادة حصراً للمنهج النشط حالياً لمنع أي تداخل بين المواد
  const currId = Number(appData.currentCurriculumId || 3);
  const currentReg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(currId) : null;
  const currentMode = currentReg ? currentReg.grammarMode : 'en';

  // تحديث حالة أزرار اختيار المادة في شريط بنك القواعد والمفاهيم
  const activeGradeId = (typeof GradeRegistry !== 'undefined' && typeof GradeRegistry.getActiveId === 'function')
    ? GradeRegistry.getActiveId()
    : 'g8';
  const gradeGroups = (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.primaryGroupsForGrade === 'function')
    ? SubjectRegistry.primaryGroupsForGrade(activeGradeId)
    : (typeof SUBJECT_PRIMARY_GROUPS !== 'undefined' ? SUBJECT_PRIMARY_GROUPS : []);
  const grammarBar = document.getElementById('grammarBankSelectorBar');
  const needsRebuild = gradeGroups.some(s => !document.getElementById('btnGrammarSubject_' + s.grammarMode))
    || (grammarBar && grammarBar.querySelectorAll('button[data-action="set-grammar-subject-mode"]').length !== gradeGroups.length);
  if (needsRebuild && typeof populateSubjectDerivedUI === 'function') {
    populateSubjectDerivedUI(activeGradeId);
  }
  const grammarModes = gradeGroups.length > 0
    ? gradeGroups.map(s => s.grammarMode)
    : ['en', 'ar', 'is', 'phy', 'math', 'social', 'chem', 'bio'];
  grammarModes.forEach(m => {
    const btn = document.getElementById('btnGrammarSubject_' + m);
    if (btn) {
      const isActive = (m === currentMode);
      btn.className = isActive ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-secondary';
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }
  });

  // تحديث العناوين ونصوص البحث بحسب المنهج المختار من السجل الموحّد
  const titleEl = document.getElementById('grammarSectionTitle');
  const subTitleEl = document.getElementById('grammarSectionSubtitle');
  const searchInput = document.getElementById('grammarSearchInput');
  const voiceStudioBtn = document.getElementById('grammarVoiceStudioBtn');
  const focusedTitleEl = document.getElementById('grammarFocusedTitle');
  const focusedSubEl = document.getElementById('grammarFocusedSubtitle');
  const focusedSearchInput = document.getElementById('grammarFocusedSearchInput');
  const focusedVoiceBtn = document.getElementById('grammarFocusedVoiceStudioBtn');
  if (voiceStudioBtn) {
    voiceStudioBtn.style.display = (currentMode === 'en' || currentMode === 'g5_en') ? 'inline-flex' : 'none';
  }
  if (focusedVoiceBtn) {
    focusedVoiceBtn.style.display = (currentMode === 'en' || currentMode === 'g5_en') ? 'inline-flex' : 'none';
  }
  if (focusedSearchInput && searchInput && focusedSearchInput.value !== searchInput.value) {
    focusedSearchInput.value = searchInput.value;
  }

  const grammarMeta = (currentReg && currentReg.grammar) || {};
  const nextTitle = grammarMeta.sectionTitle || '';
  const nextSub = grammarMeta.sectionSubtitle || '';
  const nextPlaceholder = grammarMeta.searchPlaceholder || '';

  if (titleEl && nextTitle) titleEl.innerText = nextTitle;
  if (subTitleEl && nextSub) subTitleEl.innerText = nextSub;
  if (searchInput && nextPlaceholder) searchInput.placeholder = nextPlaceholder;
  if (focusedTitleEl && nextTitle) focusedTitleEl.innerText = nextTitle;
  if (focusedSubEl && nextSub) focusedSubEl.innerText = nextSub;
  if (focusedSearchInput && nextPlaceholder) focusedSearchInput.placeholder = nextPlaceholder;

  // التحميل الكسول لبيانات المادة عند الطلب قبل عرض قواعدها
  if (BUILTIN_CURRICULUM_IDS.has(currId) && !CurriculumLoader.isCurriculumLoaded(currId)) {
    const filtersLoadingEl = document.getElementById('grammarUnitFilters');
    if (filtersLoadingEl) filtersLoadingEl.innerHTML = '';
    const currObj = (appData.curriculums || []).find(c => c.id === currId);
    const subjLabel = (currObj && (currObj.subject || currObj.name)) || 'قواعد المادة';
    container.innerHTML = CurriculumLoader.renderLoadingHTML(subjLabel);
    const ok = await CurriculumLoader.ensureCurriculumLoaded(currId);
    if (reqToken !== grammarRenderToken) return;
    if (!ok) {
      container.innerHTML = CurriculumLoader.renderErrorHTML(subjLabel, 'renderGrammarRules()');
      return;
    }
    container.innerHTML = '';
  }

  if (currentMode === 'g5_social') {
    const g5SocRules = window.G5_SOCIAL_RULES || [];
    const search = ((document.getElementById('grammarSearchInput') && document.getElementById('grammarSearchInput').value) || '').toLowerCase().trim();
    const filteredG5Soc = g5SocRules.filter(r => {
      const matchesFilter = currentActiveGrammarFilter === 'all' || r.category === currentActiveGrammarFilter;
      return matchesFilter && matchesGrammarRuleSearch(r, search);
    });

    const filtersContainer = document.getElementById('grammarUnitFilters');
    if (filtersContainer) {
      const cats = [
        ['all', `كل المفاهيم (${g5SocRules.length})`],
        ...[...new Set(g5SocRules.map(r => r.category).filter(Boolean))].map(c => [c, c])
      ];
      filtersContainer.innerHTML = cats.map(([val, label]) =>
        `<button class="grammar-filter-pill ${currentActiveGrammarFilter === val ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="${escapeForAttribute(val)}" aria-pressed="${currentActiveGrammarFilter === val ? 'true' : 'false'}">${escapeHtml(label)}</button>`
      ).join('') +
      `<button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="g5_social" style="background: #c2410c; color: #ffffff; font-weight: 800; border: none; margin-right: 0.5rem; border-radius: 6px; padding: 0.25rem 0.65rem;">🎨 أطلس الخرائط والمخططات</button>`;
    }

    if (filteredG5Soc.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد مفاهيم مطابقة للبحث أو الفئة المحددة.';
      container.appendChild(empty);
      return;
    }

    filteredG5Soc.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #c2410c; border-radius: 12px; padding: 1.25rem; box-shadow: 0 2px 8px rgba(0,0,0,0.04); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      const examplesHtml = (rule.examples || []).map(ex => `
        <div style="background: #fff7ed; border: 1px solid #fed7aa; border-radius: 8px; padding: 0.55rem 0.75rem; margin-top: 0.4rem;">
          <div style="font-weight:800; color: #7c2d12; font-size:0.9rem; line-height:1.9;">${escapeHtml(ex.sentence || '')}</div>
          <div style="font-size:0.78rem; color: #475569; margin-top:0.2rem;">${escapeHtml(ex.parse || '')}</div>
        </div>
      `).join('');
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 0.35rem;">
            <span style="background: #fff7ed; color: #9a3412; font-size: 0.74rem; font-weight: 800; padding: 0.2rem 0.55rem; border-radius: 6px; border: 1px solid #fdba74;">${escapeHtml(rule.category)}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">اجتماعيات الخامس الابتدائي</span>
          </div>
          <h3 style="font-size: 1.02rem; font-weight: 900; color: #7c2d12; margin-bottom: 0.45rem;">${escapeHtml(rule.title)}</h3>
          ${rule.formula ? `<div style="font-size: 0.86rem; font-weight: 800; color: #9a3412; background: #ffedd5; border: 1px solid #fdba74; border-radius: 7px; padding: 0.4rem 0.65rem; margin-bottom: 0.55rem; line-height: 1.9;">${escapeHtml(rule.formula)}</div>` : ''}
          <p style="font-size: 0.84rem; color: var(--slate-700); line-height: 1.8; margin-bottom: 0.55rem; background: #f8fafc; padding: 0.55rem 0.8rem; border-radius: 8px;">${escapeHtml(rule.summary)}</p>
          <div style="font-size: 0.82rem; color: var(--slate-600); line-height: 1.75;">${escapeHtml(rule.details || '')}</div>
          ${examplesHtml}
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  if (currentMode === 'g5_ar_read') {
    const g5ReadRules = window.G5_ARABIC_READING_RULES || [];
    const search = ((document.getElementById('grammarSearchInput') && document.getElementById('grammarSearchInput').value) || '').toLowerCase().trim();
    const filteredG5Read = g5ReadRules.filter(r => {
      const matchesFilter = currentActiveGrammarFilter === 'all' || r.category === currentActiveGrammarFilter;
      return matchesFilter && matchesGrammarRuleSearch(r, search);
    });

    const filtersContainer = document.getElementById('grammarUnitFilters');
    if (filtersContainer) {
      const cats = [
        ['all', `كل المفاهيم (${g5ReadRules.length})`],
        ...[...new Set(g5ReadRules.map(r => r.category).filter(Boolean))].map(c => [c, c])
      ];
      filtersContainer.innerHTML = cats.map(([val, label]) =>
        `<button class="grammar-filter-pill ${currentActiveGrammarFilter === val ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="${escapeForAttribute(val)}" aria-pressed="${currentActiveGrammarFilter === val ? 'true' : 'false'}">${escapeHtml(label)}</button>`
      ).join('') +
      `<button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="g5_arabic_reading" style="background: #be123c; color: #ffffff; font-weight: 800; border: none; margin-right: 0.5rem; border-radius: 6px; padding: 0.25rem 0.65rem;">🎨 أطلس المخططات</button>`;
    }

    if (filteredG5Read.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد مفاهيم مطابقة للبحث أو الفئة المحددة.';
      container.appendChild(empty);
      return;
    }

    filteredG5Read.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #be123c; border-radius: 12px; padding: 1.25rem; box-shadow: 0 2px 8px rgba(0,0,0,0.04); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      const examplesHtml = (rule.examples || []).map(ex => `
        <div style="background: #fff1f2; border: 1px solid #fecdd3; border-radius: 8px; padding: 0.55rem 0.75rem; margin-top: 0.4rem;">
          <div style="font-weight:800; color: #881337; font-size:0.9rem; line-height:1.9;">${escapeHtml(ex.sentence || '')}</div>
          <div style="font-size:0.78rem; color: #475569; margin-top:0.2rem;">${escapeHtml(ex.parse || '')}</div>
        </div>
      `).join('');
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 0.35rem;">
            <span style="background: #fff1f2; color: #9f1239; font-size: 0.74rem; font-weight: 800; padding: 0.2rem 0.55rem; border-radius: 6px; border: 1px solid #fda4af;">${escapeHtml(rule.category)}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">قراءة الخامس الابتدائي</span>
          </div>
          <h3 style="font-size: 1.02rem; font-weight: 900; color: #881337; margin-bottom: 0.45rem;">${escapeHtml(rule.title)}</h3>
          ${rule.formula ? `<div style="font-size: 0.86rem; font-weight: 800; color: #9f1239; background: #ffe4e6; border: 1px solid #fda4af; border-radius: 7px; padding: 0.4rem 0.65rem; margin-bottom: 0.55rem; line-height: 1.9;">${escapeHtml(rule.formula)}</div>` : ''}
          <p style="font-size: 0.84rem; color: var(--slate-700); line-height: 1.8; margin-bottom: 0.55rem; background: #f8fafc; padding: 0.55rem 0.8rem; border-radius: 8px;">${escapeHtml(rule.summary)}</p>
          <div style="font-size: 0.82rem; color: var(--slate-600); line-height: 1.9; white-space: pre-line; background: #ffffff; border: 1px dashed #cbd5e1; padding: 0.65rem; border-radius: 8px;">${escapeHtml(rule.details)}</div>
          ${examplesHtml}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--slate-100); padding-top: 0.6rem; font-size: 0.72rem; color: #9f1239; font-weight: 700;">
          <span>📖 القراءة العربية — الخامس الابتدائي</span>
          <span>إعداد المهندس أسامة خليل هاشم</span>
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  if (currentMode === 'g5_islamic') {
    const g5IslRules = window.G5_ISLAMIC_RULES || [];
    const search = ((document.getElementById('grammarSearchInput') && document.getElementById('grammarSearchInput').value) || '').toLowerCase().trim();
    const filteredG5Isl = g5IslRules.filter(r => {
      const matchesFilter = currentActiveGrammarFilter === 'all' || r.category === currentActiveGrammarFilter;
      return matchesFilter && matchesGrammarRuleSearch(r, search);
    });

    const filtersContainer = document.getElementById('grammarUnitFilters');
    if (filtersContainer) {
      const cats = [
        ['all', `كل المفاهيم (${g5IslRules.length})`],
        ...[...new Set(g5IslRules.map(r => r.category).filter(Boolean))].map(c => [c, c])
      ];
      filtersContainer.innerHTML = cats.map(([val, label]) =>
        `<button class="grammar-filter-pill ${currentActiveGrammarFilter === val ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="${escapeForAttribute(val)}" aria-pressed="${currentActiveGrammarFilter === val ? 'true' : 'false'}">${escapeHtml(label)}</button>`
      ).join('') +
      `<button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="g5_islamic" style="background: #065f46; color: #ffffff; font-weight: 800; border: none; margin-right: 0.5rem; border-radius: 6px; padding: 0.25rem 0.65rem;">🎨 أطلس المخططات</button>`;
    }

    if (filteredG5Isl.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد مفاهيم مطابقة للبحث أو الوحدة المحددة.';
      container.appendChild(empty);
      return;
    }

    filteredG5Isl.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #065f46; border-radius: 12px; padding: 1.25rem; box-shadow: 0 2px 8px rgba(0,0,0,0.04); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      const examplesHtml = (rule.examples || []).map(ex => `
        <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 0.55rem 0.75rem; margin-top: 0.4rem;">
          <div style="font-weight:800; color: #064e3b; font-size:0.9rem; line-height:1.9;">${escapeHtml(ex.sentence || '')}</div>
          <div style="font-size:0.78rem; color: #475569; margin-top:0.2rem;">${escapeHtml(ex.parse || '')}</div>
        </div>
      `).join('');
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 0.35rem;">
            <span style="background: #ecfdf5; color: #065f46; font-size: 0.74rem; font-weight: 800; padding: 0.2rem 0.55rem; border-radius: 6px; border: 1px solid #6ee7b7;">${escapeHtml(rule.category)}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">مفاهيم إسلامية الخامس</span>
          </div>
          <h3 style="font-size: 1.02rem; font-weight: 900; color: #064e3b; margin-bottom: 0.45rem;">${escapeHtml(rule.title)}</h3>
          ${rule.formula ? `<div style="font-size: 0.86rem; font-weight: 800; color: #065f46; background: #d1fae5; border: 1px solid #6ee7b7; border-radius: 7px; padding: 0.4rem 0.65rem; margin-bottom: 0.55rem; line-height: 1.9;">${escapeHtml(rule.formula)}</div>` : ''}
          <p style="font-size: 0.84rem; color: var(--slate-700); line-height: 1.8; margin-bottom: 0.55rem; background: #f8fafc; padding: 0.55rem 0.8rem; border-radius: 8px;">${escapeHtml(rule.summary)}</p>
          <div style="font-size: 0.82rem; color: var(--slate-600); line-height: 1.9; white-space: pre-line; background: #ffffff; border: 1px dashed #cbd5e1; padding: 0.65rem; border-radius: 8px;">${escapeHtml(rule.details)}</div>
          ${examplesHtml}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--slate-100); padding-top: 0.6rem; font-size: 0.72rem; color: #065f46; font-weight: 700;">
          <span>🕌 القرآن الكريم والتربية الإسلامية — الخامس الابتدائي</span>
          <span>إعداد المهندس أسامة خليل هاشم</span>
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  if (currentMode === 'g5_ar_gram') {
    const g5AgRules = window.G5_ARABIC_GRAMMAR_RULES || [];
    const search = ((document.getElementById('grammarSearchInput') && document.getElementById('grammarSearchInput').value) || '').toLowerCase().trim();
    const filteredG5Ag = g5AgRules.filter(r => {
      const matchesFilter = currentActiveGrammarFilter === 'all' || r.category === currentActiveGrammarFilter;
      return matchesFilter && matchesGrammarRuleSearch(r, search);
    });

    const filtersContainer = document.getElementById('grammarUnitFilters');
    if (filtersContainer) {
      const cats = [
        ['all', `كل القواعد (${g5AgRules.length})`],
        ['أقسام الفعل', 'أقسام الفعل'],
        ['الفاعل', 'الفاعل'],
        ['المفعول به', 'المفعول به'],
        ['المبتدأ والخبر', 'المبتدأ والخبر'],
        ['كان وأخواتها', 'كان وأخواتها'],
        ['إنّ وكأنّ', 'إنّ وكأنّ'],
        ['الجار والمجرور', 'الجار والمجرور'],
        ['الاسم المثنى', 'المثنى'],
        ['جمع المذكر السالم', 'المذكر السالم'],
        ['جمع المؤنث السالم', 'المؤنث السالم'],
        ['العطف', 'العطف']
      ];
      filtersContainer.innerHTML = cats.map(([val, label]) =>
        `<button class="grammar-filter-pill ${currentActiveGrammarFilter === val ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="${escapeForAttribute(val)}">${escapeHtml(label)}</button>`
      ).join('') +
      `<button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="g5_arabic_grammar" style="background: #b45309; color: #ffffff; font-weight: 800; border: none; margin-right: 0.5rem; border-radius: 6px; padding: 0.25rem 0.65rem;">🎨 أطلس المخططات (27)</button>`;
    }

    if (filteredG5Ag.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد قواعد مطابقة للبحث أو الموضوع المحدد.';
      container.appendChild(empty);
      return;
    }

    filteredG5Ag.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #b45309; border-radius: 12px; padding: 1.25rem; box-shadow: 0 2px 8px rgba(0,0,0,0.04); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      const examplesHtml = (rule.examples || []).map(ex => `
        <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 0.55rem 0.75rem; margin-top: 0.4rem;">
          <div style="font-weight:800; color:#78350f; font-size:0.86rem;">${escapeHtml(ex.sentence || '')}</div>
          <div style="font-size:0.78rem; color:#475569; margin-top:0.2rem;">${escapeHtml(ex.parse || '')}</div>
        </div>
      `).join('');
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 0.35rem;">
            <span style="background: #fffbeb; color: #92400e; font-size: 0.74rem; font-weight: 800; padding: 0.2rem 0.55rem; border-radius: 6px; border: 1px solid #fcd34d;">${escapeHtml(rule.category)}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">قواعد الخامس الابتدائي</span>
          </div>
          <h3 style="font-size: 1.02rem; font-weight: 900; color: #78350f; margin-bottom: 0.45rem;">${escapeHtml(rule.title)}</h3>
          ${rule.formula ? `<div style="font-size: 0.8rem; font-weight: 800; color: #92400e; background: #fef3c7; border: 1px solid #fcd34d; border-radius: 7px; padding: 0.4rem 0.65rem; margin-bottom: 0.55rem;">${escapeHtml(rule.formula)}</div>` : ''}
          <p style="font-size: 0.84rem; color: var(--slate-700); line-height: 1.6; margin-bottom: 0.55rem; background: #f8fafc; padding: 0.55rem 0.8rem; border-radius: 8px;">${escapeHtml(rule.summary)}</p>
          <div style="font-size: 0.8rem; color: var(--slate-600); line-height: 1.6; white-space: pre-line; background: #ffffff; border: 1px dashed #cbd5e1; padding: 0.65rem; border-radius: 8px;">${escapeHtml(rule.details)}</div>
          ${examplesHtml}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--slate-100); padding-top: 0.6rem; font-size: 0.72rem; color: #92400e; font-weight: 700;">
          <span>🖋️ قواعد اللغة العربية — الخامس الابتدائي</span>
          <span>إعداد المهندس أسامة خليل هاشم</span>
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  if (currentMode === 'g5_en') {
    const g5EnRules = window.G5_ENGLISH_RULES || [];
    const search = ((document.getElementById('grammarSearchInput') && document.getElementById('grammarSearchInput').value) || '').toLowerCase().trim();
    const filteredG5E = g5EnRules.filter(r => {
      let matchesFilter = true;
      if (currentActiveGrammarFilter === 'all') matchesFilter = true;
      else matchesFilter = r.category === currentActiveGrammarFilter;
      return matchesFilter && matchesGrammarRuleSearch(r, search);
    });

    const filtersContainer = document.getElementById('grammarUnitFilters');
    if (filtersContainer) {
      filtersContainer.innerHTML = `
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'all' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="all">كل القواعد (${g5EnRules.length})</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'Unit 1' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="Unit 1">Unit 1</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'Unit 2' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="Unit 2">Unit 2</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'Unit 3' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="Unit 3">Unit 3</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'Unit 5' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="Unit 5">Unit 5</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'Unit 6' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="Unit 6">Unit 6</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'Unit 7' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="Unit 7">Unit 7</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'Unit 8' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="Unit 8">Unit 8</button>
        <button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="g5_english" style="background: #4f46e5; color: #ffffff; font-weight: 800; border: none; margin-right: 0.5rem; border-radius: 6px; padding: 0.25rem 0.65rem;">🎨 أطلس المخططات (18)</button>
      `;
    }

    if (filteredG5E.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد قواعد مطابقة للبحث أو الوحدة المحددة.';
      container.appendChild(empty);
      return;
    }

    filteredG5E.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #4f46e5; border-radius: 12px; padding: 1.25rem; box-shadow: 0 2px 8px rgba(0,0,0,0.04); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      const examplesHtml = (rule.examples || []).map(ex => `
        <div style="background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 8px; padding: 0.55rem 0.75rem; margin-top: 0.4rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
            <span dir="ltr" style="font-weight:800; color:#312e81; font-size:0.86rem;">${escapeHtml(ex.en || '')}</span>
            <button type="button" class="btn btn-ghost btn-sm" data-action="speak-snippet" data-text="${escapeForAttribute(ex.en || '')}" data-lang="en" title="استمع للمثال" style="padding:0.15rem 0.4rem; font-size:0.75rem;">🔊</button>
          </div>
          <div style="font-size:0.78rem; color:#475569; margin-top:0.2rem;">${escapeHtml(ex.ar || '')}</div>
        </div>
      `).join('');
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 0.35rem;">
            <span style="background: #eef2ff; color: #3730a3; font-size: 0.74rem; font-weight: 800; padding: 0.2rem 0.55rem; border-radius: 6px; border: 1px solid #a5b4fc;">${escapeHtml(rule.category)}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">English for Iraq • G5</span>
          </div>
          <h3 style="font-size: 1.02rem; font-weight: 900; color: #312e81; margin-bottom: 0.45rem;">${escapeHtml(rule.title)}</h3>
          ${rule.formula ? `<div dir="ltr" style="font-size: 0.8rem; font-weight: 800; color: #4338ca; background: #f8fafc; border: 1px solid #c7d2fe; border-radius: 7px; padding: 0.4rem 0.65rem; margin-bottom: 0.55rem; text-align: left;">${escapeHtml(rule.formula)}</div>` : ''}
          <p style="font-size: 0.84rem; color: var(--slate-700); line-height: 1.6; margin-bottom: 0.55rem; background: #f8fafc; padding: 0.55rem 0.8rem; border-radius: 8px;">${escapeHtml(rule.summary)}</p>
          <div style="font-size: 0.8rem; color: var(--slate-600); line-height: 1.6; white-space: pre-line; background: #ffffff; border: 1px dashed #cbd5e1; padding: 0.65rem; border-radius: 8px;">${escapeHtml(rule.details)}</div>
          ${examplesHtml}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--slate-100); padding-top: 0.6rem; font-size: 0.72rem; color: #4338ca; font-weight: 700;">
          <span>📘 اللغة الإنجليزية — الخامس الابتدائي</span>
          <span>إعداد المهندس أسامة خليل هاشم</span>
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  if (currentMode === 'g5_math') {
    const g5MathRules = window.G5_MATH_RULES || [];
    const search = ((document.getElementById('grammarSearchInput') && document.getElementById('grammarSearchInput').value) || '').toLowerCase().trim();
    const filteredG5M = g5MathRules.filter(r => {
      let matchesFilter = true;
      if (currentActiveGrammarFilter === 'all') matchesFilter = true;
      else if (currentActiveGrammarFilter === 'numbers') matchesFilter = r.category === 'الأعداد الكبيرة' || r.category === 'الجمع والطرح' || r.category === 'الضرب والقسمة';
      else if (currentActiveGrammarFilter === 'fractions') matchesFilter = r.category === 'الكسور العشرية' || r.category === 'الكسور والعمليات';
      else if (currentActiveGrammarFilter === 'factors') matchesFilter = r.category === 'القواسم والمضاعفات';
      else if (currentActiveGrammarFilter === 'geometry') matchesFilter = r.category === 'الهندسة' || r.category === 'القياس';
      else if (currentActiveGrammarFilter === 'stats') matchesFilter = r.category === 'الإحصاء والاحتمالات';
      return matchesFilter && matchesGrammarRuleSearch(r, search);
    });

    const filtersContainer = document.getElementById('grammarUnitFilters');
    if (filtersContainer) {
      filtersContainer.innerHTML = `
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'all' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="all">كل القواعد (${g5MathRules.length})</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'numbers' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="numbers">🔢 الأعداد والعمليات</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'fractions' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="fractions">🍰 الكسور</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'factors' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="factors">🧮 القواسم والمضاعفات</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'geometry' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="geometry">📐 الهندسة والقياس</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'stats' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="stats">📊 الإحصاء والاحتمالات</button>
        <button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="g5_math" style="background: #2563eb; color: #ffffff; font-weight: 800; border: none; margin-right: 0.5rem; border-radius: 6px; padding: 0.25rem 0.65rem;">🎨 أطلس الرسوم (19)</button>
      `;
    }

    if (filteredG5M.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد قواعد مطابقة للبحث أو التصنيف المحدد.';
      container.appendChild(empty);
      return;
    }

    filteredG5M.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #2563eb; border-radius: 12px; padding: 1.25rem; box-shadow: 0 2px 8px rgba(0,0,0,0.04); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 0.35rem;">
            <span style="background: #eff6ff; color: #1e40af; font-size: 0.74rem; font-weight: 800; padding: 0.2rem 0.55rem; border-radius: 6px; border: 1px solid #93c5fd;">${escapeHtml(rule.category)}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">قاعدة رياضية</span>
          </div>
          <h3 style="font-size: 1.05rem; font-weight: 900; color: #1e3a8a; margin-bottom: 0.5rem;">${formatPhysicsMath(escapeHtml(rule.title))}</h3>
          <p style="font-size: 0.84rem; color: var(--slate-700); line-height: 1.6; margin-bottom: 0.75rem; background: #f8fafc; padding: 0.6rem 0.85rem; border-radius: 8px;">${formatPhysicsMath(escapeHtml(rule.summary))}</p>
          <div style="font-size: 0.8rem; color: var(--slate-600); line-height: 1.65; white-space: pre-line; background: #ffffff; border: 1px dashed #cbd5e1; padding: 0.75rem; border-radius: 8px;">${formatPhysicsMath(escapeHtml(rule.details))}</div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--slate-100); padding-top: 0.6rem; font-size: 0.72rem; color: #1d4ed8; font-weight: 700;">
          <span>📐 الرياضيات — الخامس الابتدائي</span>
          <span>إعداد المهندس أسامة خليل هاشم</span>
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  if (currentMode === 'g5_sci') {
    const g5Rules = window.G5_SCIENCE_RULES || [];
    const search = ((document.getElementById('grammarSearchInput') && document.getElementById('grammarSearchInput').value) || '').toLowerCase().trim();
    const filteredG5 = g5Rules.filter(r => {
      let matchesFilter = true;
      if (currentActiveGrammarFilter === 'all') matchesFilter = true;
      else if (currentActiveGrammarFilter === 'flowering') matchesFilter = r.category === 'النباتات الزهرية';
      else if (currentActiveGrammarFilter === 'nonflowering') matchesFilter = r.category === 'النباتات اللازهرية';
      else if (currentActiveGrammarFilter === 'vertebrates') matchesFilter = r.category === 'الحيوانات الفقرية';
      else if (currentActiveGrammarFilter === 'invertebrates') matchesFilter = r.category === 'الحيوانات اللافقرية';
      return matchesFilter && matchesGrammarRuleSearch(r, search);
    });

    const filtersContainer = document.getElementById('grammarUnitFilters');
    if (filtersContainer) {
      filtersContainer.innerHTML = `
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'all' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="all">كل المفاهيم (${g5Rules.length})</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'flowering' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="flowering">🌸 النباتات الزهرية</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'nonflowering' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="nonflowering">🌿 النباتات اللازهرية</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'vertebrates' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="vertebrates">🦴 الحيوانات الفقرية</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'invertebrates' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="invertebrates">🦋 الحيوانات اللافقرية</button>
        <button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="g5_science" style="background: #059669; color: #ffffff; font-weight: 800; border: none; margin-right: 0.5rem; border-radius: 6px; padding: 0.25rem 0.65rem;">🎨 أطلس الرسوم (6)</button>
      `;
    }

    if (filteredG5.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد مفاهيم مطابقة للبحث أو التصنيف المحدد.';
      container.appendChild(empty);
      return;
    }

    filteredG5.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #059669; border-radius: 12px; padding: 1.25rem; box-shadow: 0 2px 8px rgba(0,0,0,0.04); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 0.35rem;">
            <span style="background: #ecfdf5; color: #065f46; font-size: 0.74rem; font-weight: 800; padding: 0.2rem 0.55rem; border-radius: 6px; border: 1px solid #6ee7b7;">${escapeHtml(rule.category)}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">مفهوم وحدة تجريبية</span>
          </div>
          <h3 style="font-size: 1.05rem; font-weight: 900; color: #064e3b; margin-bottom: 0.5rem;">${escapeHtml(rule.title)}</h3>
          <p style="font-size: 0.84rem; color: var(--slate-700); line-height: 1.6; margin-bottom: 0.75rem; background: #f8fafc; padding: 0.6rem 0.85rem; border-radius: 8px;">${escapeHtml(rule.summary)}</p>
          <div style="font-size: 0.8rem; color: var(--slate-600); line-height: 1.65; white-space: pre-line; background: #ffffff; border: 1px dashed #cbd5e1; padding: 0.75rem; border-radius: 8px;">${escapeHtml(rule.details)}</div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--slate-100); padding-top: 0.6rem; font-size: 0.72rem; color: #047857; font-weight: 700;">
          <span>🌱 العلوم — الخامس الابتدائي (و1)</span>
          <span>إعداد المهندس أسامة خليل هاشم</span>
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  if (currentMode === 'bio') {

    const bioRules = window.BIOLOGY_RULES || [];
    const search = (document.getElementById('grammarSearchInput').value || '').toLowerCase().trim();
    const filteredBio = bioRules.filter(r => {
      let matchesFilter = true;
      if (currentActiveGrammarFilter === 'all') matchesFilter = true;
      else if (currentActiveGrammarFilter === 'taxonomy') matchesFilter = r.category && (r.category.includes('التصنيف') || r.category.includes('الصحة'));
      else if (currentActiveGrammarFilter === 'protista_fungi') matchesFilter = r.category && (r.category.includes('الطليعيات') || r.category.includes('الفطريات'));
      else if (currentActiveGrammarFilter === 'plants') matchesFilter = r.category && r.category.includes('النبات');
      else if (currentActiveGrammarFilter === 'animals') matchesFilter = r.category && r.category.includes('الحيوان');
      else if (currentActiveGrammarFilter === 'ecology') matchesFilter = r.category && (r.category.includes('البيئة ومواردها') || r.category.includes('التوازن البيئي'));

      const matchesSearch = matchesGrammarRuleSearch(r, search);
      return matchesFilter && matchesSearch;
    });

    // Unit filters
    const filtersContainer = document.getElementById('grammarUnitFilters');
    if (filtersContainer) {
      filtersContainer.innerHTML = `
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'all' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="all">كل المفاهيم (${bioRules.length})</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'taxonomy' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="taxonomy">علم التصنيف</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'protista_fungi' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="protista_fungi">الطليعيات والفطريات</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'plants' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="plants">مملكة النبات</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'animals' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="animals">مملكة الحيوان</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'ecology' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="ecology">البيئة والتوازن</button>
        <button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="biology" style="background: #16a34a; color: #ffffff; font-weight: 800; border: none; box-shadow: 0 2px 6px rgba(22,163,74,0.3); margin-right: 0.5rem; border-radius: 6px; padding: 0.25rem 0.65rem;">🔬 أطلس الرسوم (17)</button>
      `;
    }

    if (filteredBio.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد مفاهيم أو قواعد بيولوجية مطابقة للفلتر أو البحث المحدد.';
      container.appendChild(empty);
      return;
    }

    filteredBio.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #16a34a; border-radius: 12px; padding: 1.25rem; box-shadow: 0 2px 8px rgba(0,0,0,0.04); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 0.35rem;">
            <span style="background: #f0fdf4; color: #166534; font-size: 0.74rem; font-weight: 800; padding: 0.2rem 0.55rem; border-radius: 6px; border: 1px solid #86efac;">${rule.category}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">قاعدة علمية</span>
          </div>
          <h3 style="font-size: 1.05rem; font-weight: 900; color: #14532d; margin-bottom: 0.5rem;">${formatPhysicsMath(rule.title)}</h3>
          <p style="font-size: 0.84rem; color: var(--slate-700); line-height: 1.6; margin-bottom: 0.75rem; background: #f8fafc; padding: 0.6rem 0.85rem; border-radius: 8px;">
            ${formatPhysicsMath(rule.summary)}
          </p>
          <div style="font-size: 0.8rem; color: var(--slate-600); line-height: 1.6; white-space: pre-line; background: #ffffff; border: 1px dashed #cbd5e1; padding: 0.75rem; border-radius: 8px;">
            ${formatPhysicsMath(rule.details)}
          </div>
          ${(() => {
            let diag = null;
            if (window.InlineDiagramEngine && window.BIOLOGY_DIAGRAMS) {
              diag = window.InlineDiagramEngine.resolveForAnswer({
                currId: 11,
                questionText: rule.title || '',
                answerText: rule.summary || '',
                context: 'rule'
              });
            }
            return (diag && !diag.isDynamic && diag.id) ? `
              <button type="button" class="btn btn-sm" data-action="open-diagram-modal" data-subject="biology" data-id="${diag.id}" style="background: #16a34a; color: white; border: none; font-size: 0.74rem; padding: 0.35rem 0.75rem; border-radius: 6px; font-weight: 700; display: inline-flex; align-items: center; gap: 0.4rem; margin-top: 0.6rem; cursor: pointer; box-shadow: 0 1px 3px rgba(22,163,74,0.3);">
                <span>🧬</span> عرض الرسم التوضيحي (${escapeHtml(diag.title.substring(0, 32))}...)
              </button>
            ` : '';
          })()}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--slate-100); padding-top: 0.6rem; font-size: 0.72rem; color: #15803d; font-weight: 700;">
          <span>🌱 علم الأحياء - الثاني متوسط</span>
          <span>إعداد المهندس أسامة خليل هاشم</span>
        </div>
      `;
      container.appendChild(card);
    });
    return;
  } else if (currentMode === 'chem') {
    if (titleEl) titleEl.innerText = '🧪 المرجع الشامل لقواعد ومفاهيم الكيمياء (الصف الثاني المتوسط)';
    if (subTitleEl) subTitleEl.innerText = 'المرجع الأساسي للبناء الذري، إلكترونات التكافؤ، الروابط الكيميائية، المعادلات وتفاعلاتها، المحاليل، والحوامض والقواعد والأملاح.';
    if (searchInput) searchInput.placeholder = 'ابحث في مفاهيم وقواعد الكيمياء (مثلاً: إلكترونات التكافؤ، الرابطة التساهمية، موازنة المعادلة، الهيدروجيني، أرهينيوس)...';

    const chemRules = window.CHEMISTRY_RULES || [];
    const search = (document.getElementById('grammarSearchInput').value || '').toLowerCase().trim();
    const filteredChem = chemRules.filter(r => {
      let matchesFilter = true;
      if (currentActiveGrammarFilter === 'all') matchesFilter = true;
      else if (currentActiveGrammarFilter === 'bonding') matchesFilter = r.category && (r.category.includes('البناء الذري') || r.category.includes('الترابط') || r.category.includes('التكافؤ'));
      else if (currentActiveGrammarFilter === 'compounds') matchesFilter = r.category && (r.category.includes('المركبات') || r.category.includes('الترابط الكيميائي') || r.category.includes('فان در فال'));
      else if (currentActiveGrammarFilter === 'reactions') matchesFilter = r.category && (r.category.includes('الصيغ') || r.category.includes('المعادلات') || r.category.includes('التفاعلات'));
      else if (currentActiveGrammarFilter === 'solutions') matchesFilter = r.category && (r.category.includes('المحاليل') || r.category.includes('المخاليط') || r.category.includes('الذوبان'));
      else if (currentActiveGrammarFilter === 'acids') matchesFilter = r.category && (r.category.includes('الحوامض') || r.category.includes('القواعد'));
      else if (currentActiveGrammarFilter === 'salts') matchesFilter = r.category && (r.category.includes('الدلائل') || r.category.includes('الأملاح') || r.category.includes('الهيدروجيني'));

      const matchesSearch = matchesGrammarRuleSearch(r, search);
      return matchesFilter && matchesSearch;
    });

    // Unit filters for Chemistry
    const filtersContainer = document.getElementById('grammarUnitFilters');
    if (filtersContainer) {
      filtersContainer.innerHTML = `
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'all' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="all">جميع المفاهيم والقواعد (${chemRules.length})</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'bonding' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="bonding">⚛️ البناء الذري والترابط</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'compounds' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="compounds">🧪 المركبات وقوى الجذب</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'reactions' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="reactions">🔥 المعادلات والتفاعلات</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'solutions' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="solutions">💧 المحاليل والذوبان</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'acids' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="acids">🍋 الحوامض والقواعد</button>
        <button class="grammar-filter-pill ${currentActiveGrammarFilter === 'salts' ? 'active' : ''}" data-action="filter-grammar-unit" data-arg="salts">⚗️ الأملاح والـ pH</button>
        <button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="chemistry" style="background: #059669; color: #ffffff; font-weight: 800; border: none; box-shadow: 0 2px 6px rgba(5,150,105,0.3); margin-right: 0.5rem; border-radius: 6px; padding: 0.25rem 0.65rem;">🎨 بنك الرسوم (16)</button>
      `;
    }

    if (filteredChem.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد مفاهيم أو قواعد كيميائية مطابقة للفلتر أو البحث المحدد.';
      container.appendChild(empty);
      return;
    }

    filteredChem.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #059669; border-radius: 12px; padding: 1.15rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.4rem;">
            <span class="badge" style="background: #ecfdf5; color: #065f46; font-size: 0.72rem; font-weight: 800;">${rule.category}</span>
            <span class="badge" style="background: #f8fafc; color: #64748b; font-size: 0.7rem; border: 1px solid #e2e8f0;">صفحة ${rule.page || ''}</span>
          </div>
          <h3 style="margin: 0 0 0.4rem 0; font-size: 1.05rem; font-weight: 800; color: #064e3b; display: flex; align-items: center; gap: 0.4rem;">
            <span>🧪</span> ${formatPhysicsMath(rule.title)}
          </h3>
          <p style="margin: 0 0 0.6rem 0; font-size: 0.84rem; color: #047857; font-weight: 600; line-height: 1.5;">${formatPhysicsMath(rule.summary)}</p>
          <div style="white-space: pre-wrap; font-size: 0.82rem; color: var(--slate-700); line-height: 1.7; background: #f8fafc; padding: 0.75rem; border-radius: 8px; border: 1px solid var(--slate-200);">
            ${formatPhysicsMath(rule.details)}
          </div>
          ${(() => {
            let diag = null;
            if (window.CHEMISTRY_DIAGRAMS) {
              const t = rule.title || '';
              if (t.includes('التأين') || t.includes('التأكسد') || t.includes('التكافؤ وعدد')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_ions_formation');
              else if (t.includes('الذري') || t.includes('الأغلفة') || t.includes('التكافؤ')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_electron_shells_bohr');
              else if (t.includes('خواص المركبات')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_ionic_vs_covalent_properties');
              else if (t.includes('الأيونية')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_ionic_bonding_nacl');
              else if (t.includes('التساهمية')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_covalent_bonding_molecules');
              else if (t.includes('الهيدروجينية') || t.includes('فان در فال')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_intermolecular_forces_hbond');
              else if (t.includes('الصيغة') || t.includes('الصيغ الكيميائية')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_chemical_formula_anatomy');
              else if (t.includes('المعادلات') || t.includes('موازنة')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_balancing_chemical_equations');
              else if (t.includes('الاتحاد') || t.includes('الاستبدال') || t.includes('الحرارة') || t.includes('تفاعلات')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_types_chemical_reactions');
              else if (t.includes('المخاليط') || t.includes('فصل')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_mixtures_and_separation_methods');
              else if (t.includes('المحاليل') || t.includes('الذوبان')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_solubility_factors');
              else if (t.includes('الحوامض') || t.includes('القواعد') || t.includes('أرهينيوس')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_acids_bases_arrhenius');
              else if (t.includes('الدلائل') || t.includes('الهيدروجيني') || t.includes('pH')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_ph_scale_indicators');
              else if (t.includes('التعادل') || t.includes('الأملاح')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_salts_neutralization');
              else if (t.includes('الجدول الدوري')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_periodic_table_interactive');
              else if (t.includes('المختبرية')) diag = window.CHEMISTRY_DIAGRAMS.find(d => d.id === 'diag_laboratory_glassware');
            }
            return diag ? `
              <button class="btn btn-sm" data-action="open-diagram-modal" data-subject="chemistry" data-id="${diag.id}" style="background: #059669; color: white; border: none; font-size: 0.74rem; padding: 0.35rem 0.75rem; border-radius: 6px; font-weight: 700; display: inline-flex; align-items: center; gap: 0.4rem; margin-top: 0.6rem; cursor: pointer; box-shadow: 0 1px 3px rgba(5,150,105,0.3);">
                <span>🧪</span> عرض الرسم التوضيحي (${diag.title.substring(0, 32)}...)
              </button>
            ` : '';
          })()}
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  if (currentMode === 'social') {
    if (titleEl) titleEl.innerText = '🌍 المرجع الشامل لمفاهيم ومصطلحات الاجتماعيات (الصف الثاني المتوسط)';
    if (subTitleEl) subTitleEl.innerText = 'المرجع الأساسي للمفاهيم الجغرافية، الأقاليم والمناخ، الثروات والاقتصاد، أحوال العرب والجاهلية، وتاريخ وسيرة النبي ﷺ بمكة والمدينة المنورة.';
    if (searchInput) searchInput.placeholder = 'ابحث في المفاهيم والمصطلحات والوقائع (مثلاً: طوبقال، الهلال الخصيب، حلف الفضول، دار الندوة، وثيقة المدينة)...';
  }

  // تحديث وتوليد فلاتر الوحدات والأقسام المخصصة لكل منهج ديناميكياً
  const filtersEl = document.getElementById('grammarUnitFilters');
  if (filtersEl) {
    if (currentMode === 'en') {
      filtersEl.innerHTML = `
        <button class="btn ${currentActiveGrammarFilter === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="all">جميع القواعد (43)</button>
        <button class="btn ${currentActiveGrammarFilter === 'tenses' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="tenses" style="border: 1px solid #c7d2fe;">⏱️ قواعد الأزمنة (Tenses)</button>
        <button class="btn ${currentActiveGrammarFilter == 1 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="1">الوحدة 1</button>
        <button class="btn ${currentActiveGrammarFilter == 2 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="2">الوحدة 2</button>
        <button class="btn ${currentActiveGrammarFilter == 3 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="3">الوحدة 3</button>
        <button class="btn ${currentActiveGrammarFilter == 4 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="4">الوحدة 4</button>
        <button class="btn ${currentActiveGrammarFilter == 5 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="5">الوحدة 5</button>
        <button class="btn ${currentActiveGrammarFilter == 6 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="6">الوحدة 6</button>
        <button class="btn ${currentActiveGrammarFilter == 7 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="7">الوحدة 7</button>
        <button class="btn ${currentActiveGrammarFilter == 8 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="8">الوحدة 8</button>
        <button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="english" style="background: #4f46e5; color: #ffffff; font-weight: 800; border: none; box-shadow: 0 2px 6px rgba(79,70,229,0.3); margin-right: 0.5rem;">🎨 استعراض أطلس المخططات والقصص (18 لوحة)</button>
      `;
    } else if (currentMode === 'ar') {
      filtersEl.innerHTML = `
        <button class="btn ${currentActiveGrammarFilter === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="all">جميع قواعد العربية (18)</button>
        <button class="btn ${currentActiveGrammarFilter === 'p1' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="p1">📙 قواعد الجزء الأول (9)</button>
        <button class="btn ${currentActiveGrammarFilter === 'p2' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="p2">📗 قواعد الجزء الثاني (9)</button>
        <button class="btn ${currentActiveGrammarFilter == 1 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="1">الوحدة 1</button>
        <button class="btn ${currentActiveGrammarFilter == 2 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="2">الوحدة 2</button>
        <button class="btn ${currentActiveGrammarFilter == 3 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="3">الوحدة 3</button>
        <button class="btn ${currentActiveGrammarFilter == 4 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="4">الوحدة 4</button>
        <button class="btn ${currentActiveGrammarFilter == 5 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="5">الوحدة 5</button>
        <button class="btn ${currentActiveGrammarFilter == 6 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="6">الوحدة 6</button>
        <button class="btn ${currentActiveGrammarFilter == 7 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="7">الوحدة 7</button>
        <button class="btn ${currentActiveGrammarFilter == 8 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="8">الوحدة 8</button>
        <button class="btn ${currentActiveGrammarFilter == 9 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="9">الوحدة 9</button>
        <button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="arabic" style="background: #b45309; color: #ffffff; font-weight: 800; border: none; box-shadow: 0 2px 6px rgba(180,83,9,0.3); margin-right: 0.5rem;">🎨 استعراض بنك المخططات النحوية (16 لوحة)</button>
      `;
    } else if (currentMode === 'is') {
      filtersEl.innerHTML = `
        <button class="btn ${currentActiveGrammarFilter === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="all">جميع الأحكام والقواعد (15)</button>
        <button class="btn ${currentActiveGrammarFilter === 'tilawa' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="tilawa">📖 أحكام التلاوة والتجويد</button>
        <button class="btn ${currentActiveGrammarFilter === 'aqeeda' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="aqeeda">🌟 العقيدة والمعجزات</button>
        <button class="btn ${currentActiveGrammarFilter === 'hadith' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="hadith">📜 الحديث النبوي الشريف</button>
        <button class="btn ${currentActiveGrammarFilter === 'fiqh' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="fiqh">🕌 الفقه والعبادات</button>
        <button class="btn ${currentActiveGrammarFilter === 'seerah' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="seerah">🕊️ السيرة والآداب الإسلامية</button>
        <button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="islamic" style="background: #047857; color: #ffffff; font-weight: 800; border: none; box-shadow: 0 2px 6px rgba(4,120,87,0.3); margin-right: 0.5rem;">🎨 استعراض بنك المخططات الإسلامية (12 لوحة)</button>
      `;
    } else if (currentMode === 'phy') {
      filtersEl.innerHTML = `
        <button class="btn ${currentActiveGrammarFilter === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="all">جميع قوانين ومفاهيم الفيزياء (18)</button>
        <button class="btn ${currentActiveGrammarFilter === 'motion' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="motion">🏃‍♂️ الحركة والقياس (فصل 1)</button>
        <button class="btn ${currentActiveGrammarFilter === 'newton' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="newton">🎯 قوانين نيوتن والجاذبية (فصل 2)</button>
        <button class="btn ${currentActiveGrammarFilter === 'energy' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="energy">⚙️ الشغل والقدرة والطاقة (فصل 3)</button>
        <button class="btn ${currentActiveGrammarFilter === 'machines' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="machines">🏗️ الآلات البسيطة والعتلات (فصل 4)</button>
        <button class="btn ${currentActiveGrammarFilter === 'sound' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="sound">🌊 الموجات والصوت (فصل 5)</button>
        <button class="btn ${currentActiveGrammarFilter === 'light' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="light">💡 الضوء والمرايا والعدسات (فصل 6)</button>
        <button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="physics" style="background: #0284c7; color: #ffffff; font-weight: 800; border: none; box-shadow: 0 2px 6px rgba(2,132,199,0.3); margin-right: 0.5rem;">🎨 استعراض بنك الرسوم التوضيحية (15 لوحة)</button>
      `;
    } else if (currentMode === 'math') {
      filtersEl.innerHTML = `
        <button class="btn ${currentActiveGrammarFilter === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="all">جميع القوانين والنظريات (22)</button>
        <button class="btn ${currentActiveGrammarFilter === 'numbers' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="numbers">🔢 الأعداد والعمليات (فصل 1 و 2)</button>
        <button class="btn ${currentActiveGrammarFilter === 'algebra' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="algebra">🔣 الجبر والحدوديات (فصل 3)</button>
        <button class="btn ${currentActiveGrammarFilter === 'equations' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="equations">⚖️ المعادلات والمتباينات (فصل 4)</button>
        <button class="btn ${currentActiveGrammarFilter === 'geometry' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="geometry">📐 الهندسة والقياس (فصل 5)</button>
        <button class="btn ${currentActiveGrammarFilter === 'coord' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="coord">📈 الهندسة الإحداثية والميل (فصل 6)</button>
        <button class="btn ${currentActiveGrammarFilter === 'stats' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="stats">📊 الإحصاء والاحتمالات (فصل 7)</button>
      `;
    } else if (currentMode === 'social') {
      filtersEl.innerHTML = `
        <button class="btn ${currentActiveGrammarFilter === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="all">جميع المفاهيم والمصطلحات (13)</button>
        <button class="btn ${currentActiveGrammarFilter === 'geo' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="geo">🗺️ جغرافية وطبيعة (فصل 1)</button>
        <button class="btn ${currentActiveGrammarFilter === 'econ' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="econ">📈 سكان واقتصاد (فصل 2)</button>
        <button class="btn ${currentActiveGrammarFilter === 'history' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="history">🏺 شبه الجزيرة ومكة (فصل 3 و 4)</button>
        <button class="btn ${currentActiveGrammarFilter === 'seerah' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="seerah">🕊️ السيرة النبوية والغزوات (فصل 5 و 6)</button>
        <button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="social" style="background: #0f766e; color: #ffffff; font-weight: 800; border: none; box-shadow: 0 2px 6px rgba(15,118,110,0.3); margin-right: 0.5rem;">🗺️ استعراض الخرائط والمخططات التفاعلية (14 لوحة)</button>
      `;
    } else if (currentMode === 'chem') {
      filtersEl.innerHTML = `
        <button class="btn ${currentActiveGrammarFilter === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="all">جميع المفاهيم والقواعد (24)</button>
        <button class="btn ${currentActiveGrammarFilter === 'bonding' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="bonding">⚛️ البناء الذري والترابط (فصل 1)</button>
        <button class="btn ${currentActiveGrammarFilter === 'compounds' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="compounds">🧪 المركبات وقوى الجذب (فصل 2)</button>
        <button class="btn ${currentActiveGrammarFilter === 'reactions' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="reactions">🔥 الصيغ والمعادلات والتفاعلات (فصل 3)</button>
        <button class="btn ${currentActiveGrammarFilter === 'solutions' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="solutions">💧 المحاليل والذوبان (فصل 4)</button>
        <button class="btn ${currentActiveGrammarFilter === 'acids' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="acids">🍋 الحوامض والقواعد (فصل 5)</button>
        <button class="btn ${currentActiveGrammarFilter === 'salts' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-grammar-unit" data-arg="salts">⚗️ الدلائل والأملاح والـ pH (فصل 6)</button>
        <button class="btn btn-sm" data-action="open-diagrams-gallery" data-subject="chemistry" style="background: #059669; color: #ffffff; font-weight: 800; border: none; box-shadow: 0 2px 6px rgba(5,150,105,0.3); margin-right: 0.5rem;">🎨 استعراض بنك الرسوم التوضيحية (16 لوحة)</button>
      `;
    }
  }

  if (currentMode === 'social') {
    const socialTerms = window.SOCIAL_TERMS_BANK || [];
    const search = (document.getElementById('grammarSearchInput').value || '').toLowerCase().trim();
    const filteredSocial = socialTerms.filter(r => {
      let matchesFilter = true;
      if (currentActiveGrammarFilter === 'all') {
        matchesFilter = true;
      } else if (currentActiveGrammarFilter === 'geo') {
        matchesFilter = r.category && (r.category.includes('جغرافيا') || r.category.includes('تضاريس') || r.category.includes('مناخ') || r.category.includes('مياه') || r.category.includes('طبيعة'));
      } else if (currentActiveGrammarFilter === 'econ') {
        matchesFilter = r.category && (r.category.includes('سكان') || r.category.includes('أقاليم') || r.category.includes('اقتصاد') || r.category.includes('تجارة'));
      } else if (currentActiveGrammarFilter === 'history') {
        matchesFilter = r.category && (r.category.includes('ما قبل الإسلام') || r.category.includes('مكة') || r.category.includes('عقائد') || r.category.includes('سياسة'));
      } else if (currentActiveGrammarFilter === 'seerah') {
        matchesFilter = r.category && (r.category.includes('الدولة') || r.category.includes('السيرة') || r.category.includes('معاهدات') || r.category.includes('غزوات'));
      }
      const matchesSearch = matchesGrammarRuleSearch(r, search);
      return matchesFilter && matchesSearch;
    });

    if (filteredSocial.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد مفاهيم أو مصطلحات مطابقة للفلتر أو البحث المحدد.';
      container.appendChild(empty);
      return;
    }

    filteredSocial.forEach(term => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #b45309; border-radius: 12px; padding: 1.15rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.4rem;">
            <span class="badge" style="background: #fffbeb; color: #b45309; font-size: 0.72rem; font-weight: 800;">${term.category}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">الاجتماعيات</span>
          </div>
          <h4 style="margin: 0 0 0.5rem 0; font-size: 1.15rem; font-weight: 900; color: #78350f;">${term.title}</h4>
          <div style="background: #fffbeb; border: 1px solid #fef3c7; padding: 0.6rem 0.8rem; border-radius: 8px; font-size: 0.83rem; color: #92400e; line-height: 1.6; margin-bottom: 0.65rem;">
            <strong>💡 التعريف والمفهوم:</strong> ${term.summary}
          </div>
          <div style="white-space: pre-wrap; font-size: 0.82rem; color: var(--slate-700); line-height: 1.7; background: #f8fafc; padding: 0.75rem; border-radius: 8px; border: 1px solid var(--slate-200);">
            ${term.details}
          </div>
          ${(() => {
            let diag = null;
            if (window.InlineDiagramEngine && window.SOCIAL_DIAGRAMS) {
              diag = window.InlineDiagramEngine.resolveForAnswer({
                currId: 9,
                questionText: term.title || '',
                answerText: `${term.summary || ''} ${term.details || ''}`,
                context: 'rule',
                preferBank: true
              });
            }
            return (diag && !diag.isDynamic && diag.id) ? `
              <button type="button" class="btn btn-sm" data-action="open-diagram-modal" data-subject="social" data-id="${diag.id}" style="background: #0f766e; color: white; border: none; font-size: 0.74rem; padding: 0.35rem 0.75rem; border-radius: 6px; font-weight: 700; display: inline-flex; align-items: center; gap: 0.4rem; margin-top: 0.6rem; cursor: pointer; box-shadow: 0 1px 3px rgba(15,118,110,0.3);">
                <span>🗺️</span> عرض الخريطة / المخطط (${escapeHtml(diag.title.substring(0, 32))}...)
              </button>
            ` : '';
          })()}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--slate-100); padding-top: 0.6rem; margin-top: 0.4rem;">
          <span style="font-size: 0.72rem; color: var(--slate-500); font-weight: 700;">الصف الثاني المتوسط • وفق كتاب الوزارة</span>
          <button class="btn btn-sm btn-secondary" data-action="open-subject-tab" data-arg="9" style="font-size: 0.72rem; padding: 0.2rem 0.6rem; color: #b45309; border-color: #fde68a; font-weight: 700;">
            📖 استعراض في الدروس
          </button>
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  if (currentMode === 'math') {
    // عرض بنك قوانين ونظريات ومفاهيم الرياضيات
    const mathRules = window.MATH_RULES || [];
    const search = (document.getElementById('grammarSearchInput').value || '').toLowerCase().trim();
    const filteredMath = mathRules.filter(r => {
      let matchesFilter = true;
      if (currentActiveGrammarFilter === 'all') {
        matchesFilter = true;
      } else if (currentActiveGrammarFilter === 'numbers') {
        matchesFilter = r.category && (r.category.includes('الأعداد') || r.category.includes('العمليات') || r.category.includes('فصل 1') || r.category.includes('فصل 2'));
      } else if (currentActiveGrammarFilter === 'algebra') {
        matchesFilter = r.category && (r.category.includes('الجبر') || r.category.includes('الحدوديات') || r.category.includes('فصل 3'));
      } else if (currentActiveGrammarFilter === 'equations') {
        matchesFilter = r.category && (r.category.includes('المعادلات') || r.category.includes('المتباينات') || r.category.includes('فصل 4'));
      } else if (currentActiveGrammarFilter === 'geometry') {
        matchesFilter = r.category && (r.category.includes('الهندسة والقياس') || r.category.includes('فصل 5'));
      } else if (currentActiveGrammarFilter === 'coord') {
        matchesFilter = r.category && (r.category.includes('الهندسة الإحداثية') || r.category.includes('فصل 6'));
      } else if (currentActiveGrammarFilter === 'stats') {
        matchesFilter = r.category && (r.category.includes('الإحصاء') || r.category.includes('الاحتمالات') || r.category.includes('فصل 7'));
      }
      const matchesSearch = matchesGrammarRuleSearch(r, search);
      return matchesFilter && matchesSearch;
    });

    if (filteredMath.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد قوانين أو نظريات رياضية مطابقة للفلتر أو البحث المحدد.';
      container.appendChild(empty);
      return;
    }

    filteredMath.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #7e22ce; border-radius: 12px; padding: 1.15rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.4rem;">
            <span class="badge" style="background: #faf5ff; color: #7e22ce; font-size: 0.72rem; font-weight: 800;">${rule.category}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">الرياضيات</span>
          </div>
          <h4 style="margin: 0 0 0.5rem 0; font-size: 1.15rem; font-weight: 900; color: #581c87;">${formatPhysicsMath(rule.title)}</h4>
          <div style="background: #faf5ff; border: 1px solid #e9d5ff; padding: 0.6rem 0.8rem; border-radius: 8px; font-size: 0.83rem; color: #6b21a8; line-height: 1.6; margin-bottom: 0.65rem;">
            <strong>💡 نص القانون والنظرية:</strong> ${formatPhysicsMath(rule.summary)}
          </div>
          <div style="white-space: pre-wrap; font-size: 0.82rem; color: var(--slate-700); line-height: 1.7; background: #f8fafc; padding: 0.75rem; border-radius: 8px; border: 1px solid var(--slate-200);">
            ${formatPhysicsMath(rule.details)}
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--slate-100); padding-top: 0.6rem; margin-top: 0.4rem;">
          <span style="font-size: 0.72rem; color: var(--slate-500); font-weight: 700;">الصف الثاني المتوسط • وفق كتاب الوزارة</span>
          <button class="btn btn-sm btn-secondary" data-action="open-subject-tab" data-arg="8" style="font-size: 0.72rem; padding: 0.2rem 0.6rem; color: #7e22ce; border-color: #d8b4fe; font-weight: 700;">
            📖 تطبيق في الدروس
          </button>
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  if (currentMode === 'phy') {
    // عرض بنك قوانين ومفاهيم الفيزياء
    const phyRules = window.PHYSICS_RULES || [];
    const search = (document.getElementById('grammarSearchInput').value || '').toLowerCase().trim();
    const filteredPhy = phyRules.filter(r => {
      let matchesFilter = true;
      if (currentActiveGrammarFilter === 'all') {
        matchesFilter = true;
      } else if (currentActiveGrammarFilter === 'motion') {
        matchesFilter = r.category && (r.category.includes('الحركة') || r.category.includes('القياس'));
      } else if (currentActiveGrammarFilter === 'newton') {
        matchesFilter = r.category && (r.category.includes('نيوتن') || r.category.includes('الجاذبية') || r.category.includes('القوة'));
      } else if (currentActiveGrammarFilter === 'energy') {
        matchesFilter = r.category && (r.category.includes('الشغل') || r.category.includes('الطاقة') || r.category.includes('القدرة'));
      } else if (currentActiveGrammarFilter === 'machines') {
        matchesFilter = r.category && (r.category.includes('الآلات') || r.category.includes('العتلات'));
      } else if (currentActiveGrammarFilter === 'sound') {
        matchesFilter = r.category && (r.category.includes('الموجات') || r.category.includes('الصوت'));
      } else if (currentActiveGrammarFilter === 'light') {
        matchesFilter = r.category && (r.category.includes('الضوء') || r.category.includes('البصريات') || r.category.includes('المرايا') || r.category.includes('العدسات'));
      }
      const matchesSearch = matchesGrammarRuleSearch(r, search);
      return matchesFilter && matchesSearch;
    });

    if (filteredPhy.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد قوانين فيزيائية مطابقة للفلتر أو البحث المحدد.';
      container.appendChild(empty);
      return;
    }

    filteredPhy.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #0284c7; border-radius: 12px; padding: 1.15rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.4rem;">
            <span class="badge" style="background: #f0f9ff; color: #0369a1; font-size: 0.72rem; font-weight: 800;">${rule.category}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">الفيزياء</span>
          </div>
          <h4 style="margin: 0 0 0.5rem 0; font-size: 1.15rem; font-weight: 900; color: #075985;">${formatPhysicsMath(rule.title)}</h4>
          <div style="background: #f0f9ff; border: 1px solid #bae6fd; padding: 0.6rem 0.8rem; border-radius: 8px; font-size: 0.83rem; color: #0369a1; line-height: 1.6; margin-bottom: 0.65rem;">
            <strong>💡 خلاصة القانون والمفهوم:</strong> ${formatPhysicsMath(rule.summary)}
          </div>
          <div style="white-space: pre-wrap; font-size: 0.82rem; color: var(--slate-700); line-height: 1.7; background: #f8fafc; padding: 0.75rem; border-radius: 8px; border: 1px solid var(--slate-200);">
            ${formatPhysicsMath(rule.details)}
          </div>
          ${(() => {
            let diag = null;
            if (window.PHYSICS_DIAGRAMS) {
              const t = rule.title || '';
              if (t.includes('المسافة') || t.includes('الإزاحة')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_distance_displacement');
              else if (t.includes('السرعة') || t.includes('التعجيل')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_velocity_acceleration');
              else if (t.includes('نيوتن')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_newton_laws');
              else if (t.includes('الجاذبية') || t.includes('الوزن')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_mass_vs_weight');
              else if (t.includes('الشغل') || t.includes('القدرة')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_work_power');
              else if (t.includes('الطاقة') || t.includes('البندول')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_pendulum_energy');
              else if (t.includes('العتلات')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_levers_classes');
              else if (t.includes('الآلات') || t.includes('البكر') || t.includes('السطح المائل')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_pulleys_inclined_plane');
              else if (t.includes('الموجات') || t.includes('الموجية')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_waves_transverse_longitudinal');
              else if (t.includes('الصوت') || t.includes('الصدى')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_sound_echo_sonar');
              else if (t.includes('الظل') || t.includes('الكسوف') || t.includes('الخسوف')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_shadows_eclipses');
              else if (t.includes('الانعكاس') || t.includes('المرايا')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_reflection_mirrors');
              else if (t.includes('الانكسار') || t.includes('العدسات')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_refraction_lenses_vision');
              else if (t.includes('الألياف') || t.includes('المنشور') || t.includes('الطيف')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_total_internal_reflection_prism');
              else if (t.includes('البادئات') || t.includes('القياس')) diag = window.PHYSICS_DIAGRAMS.find(d => d.id === 'diag_measurement_prefixes');
            }
            return diag ? `
              <button class="btn btn-sm" data-action="open-diagram-modal" data-subject="physics" data-id="${diag.id}" style="background: #0284c7; color: white; border: none; font-size: 0.74rem; padding: 0.35rem 0.75rem; border-radius: 6px; font-weight: 700; display: inline-flex; align-items: center; gap: 0.4rem; margin-top: 0.6rem; cursor: pointer; box-shadow: 0 1px 3px rgba(2,132,199,0.3);">
                <span>🔬</span> عرض الرسم التوضيحي للظاهرة (${diag.title.substring(0, 32)}...)
              </button>
            ` : '';
          })()}
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  if (currentMode === 'is') {
    // عرض بنك أحكام التربية الإسلامية
    const isRules = window.ISLAMIC_RULES || [];
    const search = (document.getElementById('grammarSearchInput').value || '').toLowerCase().trim();
    const filteredIs = isRules.filter(r => {
      let matchesFilter = true;
      if (currentActiveGrammarFilter === 'all') {
        matchesFilter = true;
      } else if (currentActiveGrammarFilter === 'tilawa') {
        matchesFilter = r.category && (r.category.includes('تلاوة') || r.category.includes('تجويد'));
      } else if (currentActiveGrammarFilter === 'aqeeda') {
        matchesFilter = r.category && (r.category.includes('عقيدة') || r.category.includes('معجز'));
      } else if (currentActiveGrammarFilter === 'hadith') {
        matchesFilter = r.category && r.category.includes('حديث');
      } else if (currentActiveGrammarFilter === 'fiqh') {
        matchesFilter = r.category && (r.category.includes('فقه') || r.category.includes('عباد') || r.category.includes('صلاة') || r.category.includes('صوم'));
      } else if (currentActiveGrammarFilter === 'seerah') {
        matchesFilter = r.category && (r.category.includes('سيرة') || r.category.includes('صحاب') || r.category.includes('آداب') || r.category.includes('أخلاق'));
      }
      const matchesSearch = matchesGrammarRuleSearch(r, search);
      return matchesFilter && matchesSearch;
    });

    if (filteredIs.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد أحكام إسلامية مطابقة للفلتر أو البحث المحدد.';
      container.appendChild(empty);
      return;
    }

    filteredIs.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #0d9488; border-radius: 12px; padding: 1.15rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.4rem;">
            <span class="badge" style="background: #f0fdfa; color: #0f766e; font-size: 0.72rem; font-weight: 800;">${rule.category}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">التربية الإسلامية</span>
          </div>
          <h4 style="margin: 0 0 0.5rem 0; font-size: 1.15rem; font-weight: 900; color: #115e59;">${rule.title}</h4>
          <div style="background: #f0fdfa; border: 1px solid #99f6e4; padding: 0.6rem 0.8rem; border-radius: 8px; font-size: 0.83rem; color: #134e4a; line-height: 1.6; margin-bottom: 0.65rem;">
            <strong>💡 خلاصة الحكم والضابط الشرعي:</strong> ${rule.summary}
          </div>
          <div style="white-space: pre-wrap; font-size: 0.82rem; color: var(--slate-700); line-height: 1.7; background: #f8fafc; padding: 0.75rem; border-radius: 8px; border: 1px solid var(--slate-200);">
            ${rule.details}
          </div>
          ${(() => {
            let diag = null;
            if (window.InlineDiagramEngine && window.ISLAMIC_DIAGRAMS) {
              diag = window.InlineDiagramEngine.resolveForAnswer({
                currId: 6,
                questionText: rule.title || '',
                answerText: `${rule.summary || ''} ${rule.details || ''}`,
                context: 'rule',
                preferBank: true
              });
            }
            return (diag && !diag.isDynamic && diag.id) ? `
              <button type="button" class="btn btn-sm" data-action="open-diagram-modal" data-subject="islamic" data-id="${diag.id}" style="background: #047857; color: white; border: none; font-size: 0.74rem; padding: 0.35rem 0.75rem; border-radius: 6px; font-weight: 700; display: inline-flex; align-items: center; gap: 0.4rem; margin-top: 0.6rem; cursor: pointer; box-shadow: 0 1px 3px rgba(4,120,87,0.3);">
                <span>🕌</span> عرض المخطط التوضيحي (${escapeHtml(diag.title.substring(0, 32))}...)
              </button>
            ` : '';
          })()}
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  if (currentMode === 'ar') {
    // عرض بنك قواعد اللغة العربية
    const arRules = window.ARABIC_GRAMMAR_RULES || [];
    const search = (document.getElementById('grammarSearchInput').value || '').toLowerCase().trim();
    const filteredAr = arRules.filter(r => {
      let matchesFilter = true;
      if (currentActiveGrammarFilter === 'all') {
        matchesFilter = true;
      } else if (currentActiveGrammarFilter === 'p1') {
        matchesFilter = r.category && r.category.includes('الجزء الأول');
      } else if (currentActiveGrammarFilter === 'p2') {
        matchesFilter = r.category && r.category.includes('الجزء الثاني');
      } else if (currentActiveGrammarFilter !== undefined && !isNaN(Number(currentActiveGrammarFilter))) {
        matchesFilter = r.category && r.category.includes(`الوحدة ${currentActiveGrammarFilter}`);
      }
      const matchesSearch = matchesGrammarRuleSearch(r, search);
      return matchesFilter && matchesSearch;
    });

    if (filteredAr.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;';
      empty.innerText = 'لا توجد قواعد عربية مطابقة للفلتر أو البحث المحدد.';
      container.appendChild(empty);
      return;
    }

    filteredAr.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.style.cssText = 'background: white; border: 1px solid var(--slate-200); border-right: 4px solid #059669; border-radius: 12px; padding: 1.15rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;';
      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.4rem;">
            <span class="badge" style="background: #ecfdf5; color: #065f46; font-size: 0.72rem; font-weight: 800;">${rule.category}</span>
            <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 700;">منهج اللغة العربية</span>
          </div>
          <h4 style="margin: 0 0 0.5rem 0; font-size: 1.15rem; font-weight: 900; color: #064e3b;">${rule.title}</h4>
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 0.6rem 0.8rem; border-radius: 8px; font-size: 0.83rem; color: #14532d; line-height: 1.6; margin-bottom: 0.65rem;">
            <strong>💡 الخلاصة والقاعدة:</strong> ${rule.summary}
          </div>
          <div style="white-space: pre-wrap; font-size: 0.82rem; color: var(--slate-700); line-height: 1.7; background: #f8fafc; padding: 0.75rem; border-radius: 8px; border: 1px solid var(--slate-200);">
            ${rule.details}
          </div>
          ${(() => {
            let diag = null;
            const arCurrId = (rule.category && rule.category.includes('الجزء الثاني')) ? 5 : 4;
            if (window.InlineDiagramEngine && window.ARABIC_DIAGRAMS) {
              diag = window.InlineDiagramEngine.resolveForAnswer({
                currId: arCurrId,
                questionText: rule.title || '',
                answerText: `${rule.summary || ''} ${rule.details || ''}`,
                context: 'rule',
                preferBank: true
              });
            }
            return (diag && !diag.isDynamic && diag.id) ? `
              <button type="button" class="btn btn-sm" data-action="open-diagram-modal" data-subject="arabic" data-id="${diag.id}" style="background: #b45309; color: white; border: none; font-size: 0.74rem; padding: 0.35rem 0.75rem; border-radius: 6px; font-weight: 700; display: inline-flex; align-items: center; gap: 0.4rem; margin-top: 0.6rem; cursor: pointer; box-shadow: 0 1px 3px rgba(180,83,9,0.3);">
                <span>🖋️</span> عرض المخطط النحوي (${escapeHtml(diag.title.substring(0, 32))}...)
              </button>
            ` : '';
          })()}
        </div>
      `;
      container.appendChild(card);
    });
    return;
  }

  // القواعد الإنجليزية
  if (window.CurriculumLoader && !window.CurriculumLoader.isDiagramsLoaded('english')) {
    await window.CurriculumLoader.ensureDiagramsLoaded('english', { silent: true });
  }
  const rules = window.GRAMMAR_RULES || [];
  const search = (document.getElementById('grammarSearchInput').value || '').toLowerCase().trim();

  const filtered = rules.filter(r => {
    let matchesUnit = false;
    if (currentActiveGrammarFilter === 'all') {
      matchesUnit = true;
    } else if (currentActiveGrammarFilter === 'tenses') {
      matchesUnit = r.category === 'tenses' || r.isTense || (r.title && (r.title.includes('زمن') || r.title.includes('المضارع') || r.title.includes('الماضي') || r.title.includes('المستقبل')));
    } else {
      matchesUnit = r.unit === Number(currentActiveGrammarFilter);
    }
    const matchesSearch = matchesGrammarRuleSearch(r, search);
    return matchesUnit && matchesSearch;
  });

  // ترتيب تسلسلي صارم ومضمون دائماً حسب رقم الوحدة ثم رقم الصفحة
  filtered.sort((a, b) => {
    if (a.unit !== b.unit) {
      return a.unit - b.unit;
    }
    return (a.page || 0) - (b.page || 0);
  });

  if (filtered.length === 0) {
    container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: var(--slate-400); padding: 3rem;">لا توجد قواعد مطابقة للبحث المحدد.</div>';
    return;
  }

  const UNIT_META = {
    1: { title: 'الوحدة الأولى: مجلة المدرسة', titleEn: 'Unit 1: A School Magazine', icon: '📰', color: '#4f46e5', bg: '#eef2ff' },
    2: { title: 'الوحدة الثانية: نمط الحياة الصحي', titleEn: 'Unit 2: Healthy Lifestyle', icon: '🥗', color: '#059669', bg: '#ecfdf5' },
    3: { title: 'الوحدة الثالثة: الرياضة والألعاب', titleEn: 'Unit 3: Sports and Games', icon: '⚽', color: '#d97706', bg: '#fffbeb' },
    4: { title: 'الوحدة الرابعة: المراجعة الشاملة 1', titleEn: 'Unit 4: Review 1', icon: '🔄', color: '#0284c7', bg: '#f0f9ff' },
    5: { title: 'الوحدة الخامسة: تلقي وإرسال المعلومات', titleEn: 'Unit 5: Getting & Sending Info', icon: '📡', color: '#7c3aed', bg: '#f5f3ff' },
    6: { title: 'الوحدة السادسة: المهن والوظائف', titleEn: 'Unit 6: Jobs and Occupations', icon: '💼', color: '#dc2626', bg: '#fef2f2' },
    7: { title: 'الوحدة السابعة: العالم من حولنا والبيئة', titleEn: 'Unit 7: The World Around Us', icon: '🌍', color: '#16a34a', bg: '#f0fdf4' },
    8: { title: 'الوحدة الثامنة: المراجعة الشاملة 2', titleEn: 'Unit 8: Review 2', icon: '🎯', color: '#7c3aed', bg: '#f5f3ff' }
  };

  let lastRenderedUnit = null;

  filtered.forEach(rule => {
    // فاصل وعنوان الوحدة التسلسلي المنظم
    if (rule.unit !== lastRenderedUnit) {
      const meta = UNIT_META[rule.unit] || { title: `الوحدة ${rule.unit}`, titleEn: `Unit ${rule.unit}`, icon: '📘', color: '#4f46e5', bg: '#eef2ff' };
      const unitCount = filtered.filter(x => x.unit === rule.unit).length;

      const sectionHeader = document.createElement('div');
      sectionHeader.className = 'grammar-unit-section-banner';
      sectionHeader.style.cssText = `grid-column: 1 / -1; margin-top: ${lastRenderedUnit === null ? '0.25rem' : '1.75rem'}; margin-bottom: 0.25rem; background: ${meta.bg}; border: 1px solid ${meta.color}33; border-right: 5px solid ${meta.color}; border-radius: 10px; padding: 0.75rem 1.15rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.03);`;
      sectionHeader.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.6rem;">
          <span style="font-size: 1.3rem;">${meta.icon}</span>
          <div>
            <div style="font-weight: 800; font-size: 1.05rem; color: #1e293b;">${meta.title}</div>
            <div style="font-size: 0.75rem; color: var(--slate-500); direction: ltr; text-align: right;">${meta.titleEn}</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          ${currentActiveGrammarFilter === 'tenses' ? '<span style="background: #e0e7ff; color: #3730a3; font-weight: 800; font-size: 0.75rem; padding: 0.2rem 0.6rem; border-radius: 999px;">⏱️ أزمنة مقررة</span>' : ''}
          <span style="background: white; border: 1px solid ${meta.color}55; color: ${meta.color}; font-weight: 800; font-size: 0.75rem; padding: 0.25rem 0.75rem; border-radius: 999px;">
            ${unitCount} ${unitCount === 1 ? 'قاعدة واحدة' : unitCount === 2 ? 'قاعدتان' : 'قواعد موثقة'}
          </span>
        </div>
      `;
      container.appendChild(sectionHeader);
      lastRenderedUnit = rule.unit;
    }

    const card = document.createElement('div');
    card.className = 'grammar-card';
    card.innerHTML = `
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 0.35rem;">
          <div style="display: flex; gap: 0.35rem; align-items: center;">
            ${rule.category === 'tenses' ? '<span class="curr-badge" style="background: #e0e7ff; color: #3730a3; font-weight: 800; border: 1px solid #c7d2fe;">⏱️ زمن</span>' : ''}
            <span class="curr-badge" style="background: #fef3c7; color: #92400e;">${rule.page >= 110 ? `الوحدة ${rule.unit} • مرجع القواعد (ص ${rule.page})` : `الوحدة ${rule.unit} • صفحة ${rule.page}`}</span>
          </div>
          <span style="font-size: 0.72rem; color: var(--slate-400); font-weight: 700;">${rule.level}</span>
        </div>

        <h3 style="font-size: 1.05rem; font-weight: 800; color: var(--slate-900); margin-bottom: 0.35rem;">
          ${rule.title}
        </h3>

        ${(rule.formula || rule.rule) ? `<div class="formula-box">${rule.formula || rule.rule}</div>` : ''}

        <p style="font-size: 0.83rem; color: var(--slate-600); margin-bottom: 0.75rem; line-height: 1.6; white-space: pre-line;">
          ${rule.explanation || rule.summary || rule.rule || ''}
        </p>

        <div style="margin-bottom: 0.75rem;">
          <div style="font-size: 0.75rem; font-weight: 700; color: var(--slate-700); margin-bottom: 0.35rem;">أمثلة من الكتاب:</div>
          ${rule.examples.map(ex => `
            <div class="grammar-example-item">
              <div>
                <div style="font-weight: 700; color: #1e1b4b; direction: ltr; text-align: left;">${ex.en}</div>
                <div style="font-size: 0.75rem; color: var(--slate-500);">${ex.ar}</div>
              </div>
              <button class="mini-listen-btn" data-action="speak-snippet" data-text="${escapeForAttribute(ex.en)}" data-lang="en">
                🔊 استمع
              </button>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="grammar-quick-test">
        <div style="font-size: 0.75rem; font-weight: 800; color: var(--primary); margin-bottom: 0.35rem;">✍️ تمرين سريع: تحقق من فهمك</div>
        <div style="font-size: 0.8rem; font-weight: 700; color: var(--slate-800); margin-bottom: 0.4rem; direction: ltr; text-align: left;">${rule.quiz.question}</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.35rem;">
          ${rule.quiz.options.map((opt, index) => `
            <button type="button" class="quiz-option" data-grammar-option="${index}" style="padding: 0.35rem 0.5rem; font-size: 0.75rem; text-align: center; direction: ltr;">
              <span class="grammar-answer-mark" aria-hidden="true"></span>${escapeHtml(opt)}
            </button>
          `).join('')}
        </div>
        <div class="grammar-quiz-feedback" role="status" aria-atomic="true"></div>
      </div>
      ${(() => {
        let diag = null;
        if (window.InlineDiagramEngine && window.ENGLISH_DIAGRAMS) {
          diag = window.InlineDiagramEngine.resolveForAnswer({
            currId: 3,
            questionText: rule.title || '',
            answerText: `${rule.formula || rule.rule || ''} ${rule.explanation || rule.summary || ''}`,
            context: 'rule',
            preferBank: true
          });
        }
        return (diag && !diag.isDynamic && diag.id) ? `
          <button type="button" class="btn btn-sm" data-action="open-diagram-modal" data-subject="english" data-id="${diag.id}" style="background: #4f46e5; color: #ffffff; border: none; font-size: 0.74rem; padding: 0.35rem 0.75rem; border-radius: 6px; font-weight: 700; display: inline-flex; align-items: center; gap: 0.4rem; margin-top: 0.6rem; cursor: pointer; box-shadow: 0 1px 3px rgba(79,70,229,0.3); align-self: flex-start;">
            <span>📘</span> عرض المخطط التوضيحي (${escapeHtml(diag.title.substring(0, 32))}...)
          </button>
        ` : '';
      })()}
    `;
    const quiz = card.querySelector('.grammar-quick-test');
    const options = [...quiz.querySelectorAll('[data-grammar-option]')];
    const feedback = quiz.querySelector('.grammar-quiz-feedback');
    options.forEach((button, selectedIndex) => {
      button.addEventListener('click', () => {
        const correct = selectedIndex === Number(rule.quiz.correct);
        options.forEach((option, index) => {
          const isAnswer = index === Number(rule.quiz.correct);
          const isWrong = index === selectedIndex && !correct;
          option.classList.toggle('correct', isAnswer);
          option.classList.toggle('wrong', isWrong);
          option.querySelector('.grammar-answer-mark').textContent = isAnswer ? '✓ ' : isWrong ? '✗ ' : '';
        });
        const answer = rule.quiz.options[rule.quiz.correct];
        const explanation = rule.quiz.explanation || '';
        feedback.classList.toggle('is-correct', correct);
        feedback.classList.toggle('is-wrong', !correct);
        feedback.textContent = correct
          ? '✓ إجابة صحيحة. ' + explanation
          : '✗ إجابة غير صحيحة. الإجابة الصحيحة هي ' + answer + ' ' + explanation;
      });
    });
    container.appendChild(card);
  });
}

function filterGrammarByUnit(unit, btn) {
  currentActiveGrammarFilter = unit;
  renderGrammarRules();
}

function filterGrammarRules() {
  renderGrammarRules();
}
