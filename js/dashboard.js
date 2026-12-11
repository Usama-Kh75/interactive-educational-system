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

// تصميم واجهة 2: شريط أزرار المناهج والمقررات بالصفحة الرئيسية
function renderDashboardCurriculaQuickBar() {
  const container = document.getElementById('dashboardCurriculaQuickBar');
  if (!container) return;

  const selectedId = window.dashboardSelectedCurrId !== null && window.dashboardSelectedCurrId !== undefined
    ? Number(window.dashboardSelectedCurrId)
    : null;
  const isEngActive = selectedId === 3;
  const isAr1Active = selectedId === 4;
  const isAr2Active = selectedId === 5;
  const isIsActive = selectedId === 6;
  const isPhyActive = selectedId === 7;
  const isMathActive = selectedId === 8;
  const isSocialActive = selectedId === 9;
  const isChemActive = selectedId === 10;
  const isBioActive = selectedId === 11;

  container.innerHTML = `
    <!-- زر 1: مادة اللغة الإنجليزية -->
    <button type="button" aria-pressed="${isEngActive ? 'true' : 'false'}" class="curr-nav-btn eng-btn ${isEngActive ? 'active-curr' : ''}" onclick="selectCurriculumInDashboard(3)" title="تحديد منهج اللغة الإنجليزية">
      <div class="curr-btn-icon-box" style="font-size: 1.6rem; width: 44px; height: 44px; border-radius: 10px; background: #eef2ff; color: #4338ca; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">📘</div>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.3rem;">
          <strong style="font-size: 0.92rem; color: var(--slate-900);">اللغة الإنجليزية</strong>
          ${isEngActive ? '<span style="background: #4f46e5; color: #fff; font-size: 0.65rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">النشط ✓</span>' : '<span style="background: #eef2ff; color: #4338ca; font-size: 0.65rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px;">English</span>'}
        </div>
        <div style="font-size: 0.74rem; color: var(--slate-500); font-weight: 600; margin-top: 0.15rem;">10 وحدات • 84 درساً • 120+127 ص</div>
      </div>
    </button>

    <!-- زر 2: اللغة العربية الجزء الأول -->
    <button type="button" aria-pressed="${isAr1Active ? 'true' : 'false'}" class="curr-nav-btn ar1-btn ${isAr1Active ? 'active-curr' : ''}" onclick="selectCurriculumInDashboard(4)" title="تحديد منهج اللغة العربية الجزء الأول">
      <div class="curr-btn-icon-box" style="font-size: 1.6rem; width: 44px; height: 44px; border-radius: 10px; background: #ecfdf5; color: #059669; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">📙</div>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.3rem;">
          <strong style="font-size: 0.92rem; color: var(--slate-900);">العربية (الجزء 1)</strong>
          ${isAr1Active ? '<span style="background: #059669; color: #fff; font-size: 0.65rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">النشط ✓</span>' : '<span style="background: #ecfdf5; color: #059669; font-size: 0.65rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px;">كتاب 1</span>'}
        </div>
        <div style="font-size: 0.74rem; color: var(--slate-500); font-weight: 600; margin-top: 0.15rem;">10 وحدات • 40 درساً • 136 ص</div>
      </div>
    </button>

    <!-- زر 3: اللغة العربية الجزء الثاني -->
    <button type="button" aria-pressed="${isAr2Active ? 'true' : 'false'}" class="curr-nav-btn ar2-btn ${isAr2Active ? 'active-curr' : ''}" onclick="selectCurriculumInDashboard(5)" title="تحديد منهج اللغة العربية الجزء الثاني">
      <div class="curr-btn-icon-box" style="font-size: 1.6rem; width: 44px; height: 44px; border-radius: 10px; background: #f0fdf4; color: #16a34a; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">📗</div>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.3rem;">
          <strong style="font-size: 0.92rem; color: var(--slate-900);">العربية (الجزء 2)</strong>
          ${isAr2Active ? '<span style="background: #16a34a; color: #fff; font-size: 0.65rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">النشط ✓</span>' : '<span style="background: #f0fdf4; color: #16a34a; font-size: 0.65rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px;">كتاب 2</span>'}
        </div>
        <div style="font-size: 0.74rem; color: var(--slate-500); font-weight: 600; margin-top: 0.15rem;">10 وحدات • 40 درساً • 136 ص</div>
      </div>
    </button>

    <!-- زر 4: مادة التربية الإسلامية -->
    <button type="button" aria-pressed="${isIsActive ? 'true' : 'false'}" class="curr-nav-btn is-btn ${isIsActive ? 'active-curr' : ''}" onclick="selectCurriculumInDashboard(6)" title="تحديد منهج التربية الإسلامية">
      <div class="curr-btn-icon-box" style="font-size: 1.6rem; width: 44px; height: 44px; border-radius: 10px; background: #f0fdfa; color: #0d9488; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">🕌</div>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.3rem;">
          <strong style="font-size: 0.92rem; color: var(--slate-900);">التربية الإسلامية</strong>
          ${isIsActive ? '<span style="background: #0d9488; color: #fff; font-size: 0.65rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">النشط ✓</span>' : '<span style="background: #f0fdfa; color: #0d9488; font-size: 0.65rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px;">معتمد</span>'}
        </div>
        <div style="font-size: 0.74rem; color: var(--slate-500); font-weight: 600; margin-top: 0.15rem;">6 وحدات • 31 درساً • 120 ص</div>
      </div>
    </button>

    <!-- زر 5: مادة الفيزياء -->
    <button type="button" aria-pressed="${isPhyActive ? 'true' : 'false'}" class="curr-nav-btn phy-btn ${isPhyActive ? 'active-curr' : ''}" onclick="selectCurriculumInDashboard(7)" title="تحديد منهج الفيزياء">
      <div class="curr-btn-icon-box" style="font-size: 1.6rem; width: 44px; height: 44px; border-radius: 10px; background: #f0f9ff; color: #0284c7; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">⚛️</div>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.3rem;">
          <strong style="font-size: 0.92rem; color: var(--slate-900);">الفيزياء</strong>
          ${isPhyActive ? '<span style="background: #0284c7; color: #fff; font-size: 0.65rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">النشط ✓</span>' : '<span style="background: #f0f9ff; color: #0284c7; font-size: 0.65rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px;">معتمد</span>'}
        </div>
        <div style="font-size: 0.74rem; color: var(--slate-500); font-weight: 600; margin-top: 0.15rem;">3 وحدات • 6 فصول • 88 ص</div>
      </div>
    </button>

    <!-- زر 6: مادة الرياضيات -->
    <button type="button" aria-pressed="${isMathActive ? 'true' : 'false'}" class="curr-nav-btn math-btn ${isMathActive ? 'active-curr' : ''}" onclick="selectCurriculumInDashboard(8)" title="تحديد منهج الرياضيات">
      <div class="curr-btn-icon-box" style="font-size: 1.6rem; width: 44px; height: 44px; border-radius: 10px; background: #faf5ff; color: #7e22ce; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">📐</div>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.3rem;">
          <strong style="font-size: 0.92rem; color: var(--slate-900);">الرياضيات</strong>
          ${isMathActive ? '<span style="background: #7e22ce; color: #fff; font-size: 0.65rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">النشط ✓</span>' : '<span style="background: #faf5ff; color: #7e22ce; font-size: 0.65rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px;">معتمد</span>'}
        </div>
        <div style="font-size: 0.74rem; color: var(--slate-500); font-weight: 600; margin-top: 0.15rem;">7 فصول • 51 درساً • 17 رسماً SVG</div>
      </div>
    </button>

    <!-- زر 7: مادة الاجتماعيات -->
    <button type="button" aria-pressed="${isSocialActive ? 'true' : 'false'}" class="curr-nav-btn soc-btn ${isSocialActive ? 'active-curr' : ''}" onclick="selectCurriculumInDashboard(9)" title="تحديد منهج الاجتماعيات">
      <div class="curr-btn-icon-box" style="font-size: 1.6rem; width: 44px; height: 44px; border-radius: 10px; background: #fffbeb; color: #b45309; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">🌍</div>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.3rem;">
          <strong style="font-size: 0.92rem; color: var(--slate-900);">الاجتماعيات</strong>
          ${isSocialActive ? '<span style="background: #b45309; color: #fff; font-size: 0.65rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">النشط ✓</span>' : '<span style="background: #fffbeb; color: #b45309; font-size: 0.65rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px;">معتمد</span>'}
        </div>
        <div style="font-size: 0.74rem; color: var(--slate-500); font-weight: 600; margin-top: 0.15rem;">6 فصول • 39 درساً • 140 ص</div>
      </div>
    </button>

    <!-- زر 8: مادة الكيمياء -->
    <button type="button" aria-pressed="${isChemActive ? 'true' : 'false'}" class="curr-nav-btn chem-btn ${isChemActive ? 'active-curr' : ''}" onclick="selectCurriculumInDashboard(10)" title="تحديد منهج الكيمياء">
      <div class="curr-btn-icon-box" style="font-size: 1.6rem; width: 44px; height: 44px; border-radius: 10px; background: #ecfdf5; color: #059669; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">🧪</div>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.3rem;">
          <strong style="font-size: 0.92rem; color: var(--slate-900);">الكيمياء</strong>
          ${isChemActive ? '<span style="background: #059669; color: #fff; font-size: 0.65rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">النشط ✓</span>' : '<span style="background: #ecfdf5; color: #059669; font-size: 0.65rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px;">معتمد</span>'}
        </div>
        <div style="font-size: 0.74rem; color: var(--slate-500); font-weight: 600; margin-top: 0.15rem;">3 وحدات • 6 فصول • 96 ص</div>
      </div>
    </button>

    <!-- زر 9: مادة علم الأحياء -->
    <button type="button" aria-pressed="${isBioActive ? 'true' : 'false'}" class="curr-nav-btn bio-btn ${isBioActive ? 'active-curr' : ''}" onclick="selectCurriculumInDashboard(11)" title="تحديد منهج علم الأحياء">
      <div class="curr-btn-icon-box" style="font-size: 1.6rem; width: 44px; height: 44px; border-radius: 10px; background: #f0fdf4; color: #16a34a; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">🧬</div>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.3rem;">
          <strong style="font-size: 0.92rem; color: var(--slate-900);">علم الأحياء</strong>
          ${isBioActive ? '<span style="background: #16a34a; color: #fff; font-size: 0.65rem; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">النشط ✓</span>' : '<span style="background: #f0fdf4; color: #16a34a; font-size: 0.65rem; font-weight: 700; padding: 0.15rem 0.45rem; border-radius: 4px;">معتمد</span>'}
        </div>
        <div style="font-size: 0.74rem; color: var(--slate-500); font-weight: 600; margin-top: 0.15rem;">3 وحدات • 7 فصول • 92 ص</div>
      </div>
    </button>
  `;
}

// شريط تبويبات المناهج الفردية في بوابة المناهج والمواد
function renderCurriculaTabsNav() {
  const nav = document.getElementById('curriculaTabsNav');
  if (!nav) return;

  if (!currentCurriculumViewTab) {
    if (appData.currentCurriculumId === 4 || appData.currentCurriculumId === 5) {
      currentCurriculumViewTab = 'arabic';
    } else if (appData.currentCurriculumId === 6) {
      currentCurriculumViewTab = 6;
    } else if (appData.currentCurriculumId === 7) {
      currentCurriculumViewTab = 7;
    } else if (appData.currentCurriculumId === 8) {
      currentCurriculumViewTab = 8;
    } else if (appData.currentCurriculumId === 9) {
      currentCurriculumViewTab = 9;
    } else if (appData.currentCurriculumId === 10) {
      currentCurriculumViewTab = 10;
    } else if (appData.currentCurriculumId === 11) {
      currentCurriculumViewTab = 11;
    } else {
      currentCurriculumViewTab = 3;
    }
  }

  nav.innerHTML = `
    <button type="button" role="tab" aria-selected="${currentCurriculumViewTab === 3 ? 'true' : 'false'}" class="curricula-tab-btn ${currentCurriculumViewTab === 3 ? 'active eng' : ''}" onclick="setCurriculumViewTab(3)">
      <span>📘</span>
      <span>اللغة الإنجليزية</span>
      <span class="curr-pill-badge" style="font-size:0.68rem; padding: 0.15rem 0.45rem; border-radius: 4px; ${currentCurriculumViewTab === 3 ? 'background: #e0e7ff; color: #4338ca;' : 'background: #e2e8f0; color: #475569;'}">English</span>
    </button>
    <button type="button" role="tab" aria-selected="${currentCurriculumViewTab === 'arabic' ? 'true' : 'false'}" class="curricula-tab-btn ${currentCurriculumViewTab === 'arabic' ? 'active arab' : ''}" onclick="setCurriculumViewTab('arabic')">
      <span>📚</span>
      <span>اللغة العربية</span>
      <span class="curr-pill-badge" style="font-size:0.68rem; padding: 0.15rem 0.45rem; border-radius: 4px; ${currentCurriculumViewTab === 'arabic' ? 'background: #d1fae5; color: #065f46;' : 'background: #e2e8f0; color: #475569;'}">كتابان</span>
    </button>
    <button type="button" role="tab" aria-selected="${currentCurriculumViewTab === 6 ? 'true' : 'false'}" class="curricula-tab-btn ${currentCurriculumViewTab === 6 ? 'active islamic' : ''}" onclick="setCurriculumViewTab(6)">
      <span>🕌</span>
      <span>التربية الإسلامية</span>
      <span class="curr-pill-badge" style="font-size:0.68rem; padding: 0.15rem 0.45rem; border-radius: 4px; ${currentCurriculumViewTab === 6 ? 'background: #ccfbf1; color: #0f766e;' : 'background: #e2e8f0; color: #475569;'}">120 ص</span>
    </button>
    <button type="button" role="tab" aria-selected="${currentCurriculumViewTab === 7 ? 'true' : 'false'}" class="curricula-tab-btn ${currentCurriculumViewTab === 7 ? 'active physics' : ''}" onclick="setCurriculumViewTab(7)">
      <span>⚛️</span>
      <span>الفيزياء</span>
      <span class="curr-pill-badge" style="font-size:0.68rem; padding: 0.15rem 0.45rem; border-radius: 4px; ${currentCurriculumViewTab === 7 ? 'background: #e0f2fe; color: #0369a1;' : 'background: #e2e8f0; color: #475569;'}">88 ص</span>
    </button>
    <button type="button" role="tab" aria-selected="${currentCurriculumViewTab === 8 ? 'true' : 'false'}" class="curricula-tab-btn ${currentCurriculumViewTab === 8 ? 'active math' : ''}" onclick="setCurriculumViewTab(8)">
      <span>📐</span>
      <span>الرياضيات</span>
      <span class="curr-pill-badge" style="font-size:0.68rem; padding: 0.15rem 0.45rem; border-radius: 4px; ${currentCurriculumViewTab === 8 ? 'background: #f3e8ff; color: #7e22ce;' : 'background: #e2e8f0; color: #475569;'}">7 فصول</span>
    </button>
    <button type="button" role="tab" aria-selected="${currentCurriculumViewTab === 9 ? 'true' : 'false'}" class="curricula-tab-btn ${currentCurriculumViewTab === 9 ? 'active social' : ''}" onclick="setCurriculumViewTab(9)">
      <span>🌍</span>
      <span>الاجتماعيات</span>
      <span class="curr-pill-badge" style="font-size:0.68rem; padding: 0.15rem 0.45rem; border-radius: 4px; ${currentCurriculumViewTab === 9 ? 'background: #fef3c7; color: #92400e;' : 'background: #e2e8f0; color: #475569;'}">6 فصول</span>
    </button>
    <button type="button" role="tab" aria-selected="${currentCurriculumViewTab === 10 ? 'true' : 'false'}" class="curricula-tab-btn ${currentCurriculumViewTab === 10 ? 'active chemistry' : ''}" onclick="setCurriculumViewTab(10)">
      <span>🧪</span>
      <span>الكيمياء</span>
      <span class="curr-pill-badge" style="font-size:0.68rem; padding: 0.15rem 0.45rem; border-radius: 4px; ${currentCurriculumViewTab === 10 ? 'background: #d1fae5; color: #065f46;' : 'background: #e2e8f0; color: #475569;'}">6 فصول</span>
    </button>
    <button type="button" role="tab" aria-selected="${currentCurriculumViewTab === 11 ? 'true' : 'false'}" class="curricula-tab-btn ${currentCurriculumViewTab === 11 ? 'active bio' : ''}" onclick="setCurriculumViewTab(11)">
      <span>🧬</span>
      <span>علم الأحياء</span>
      <span class="curr-pill-badge" style="font-size:0.68rem; padding: 0.15rem 0.45rem; border-radius: 4px; ${currentCurriculumViewTab === 11 ? 'background: #dcfce7; color: #15803d;' : 'background: #e2e8f0; color: #475569;'}">7 فصول</span>
    </button>
    <button type="button" role="tab" aria-selected="${currentCurriculumViewTab === 'all' ? 'true' : 'false'}" class="curricula-tab-btn ${currentCurriculumViewTab === 'all' ? 'active all' : ''}" onclick="setCurriculumViewTab('all')">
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

// تحديث إحصائيات لوحة التحكم الشاملة لكافة مناهج المنظومة
function renderDashboard() {
  const currs = (appData.curriculums || []).filter(c => 
    c && c.id !== 1 && 
    !(c.name && (c.name.includes('دليل وثيقة') || c.name.includes('وثيقة النظام'))) && 
    !(c.subject && (c.subject.includes('هندسة النظم') || c.subject.includes('وثيقة')))
  );
  // حساب عدد المواد والمناهج المعتمدة (الإنجليزية، العربية بجزأيها، الإسلامية، الفيزياء، الرياضيات، الاجتماعيات، الكيمياء، علم الأحياء)
  const officialSubjects = new Set();
  currs.forEach(c => {
    const n = (c.name || '').toLowerCase();
    const s = (c.subject || '').toLowerCase();
    if (n.includes('أحياء') || s.includes('أحياء') || c.id === 11) {
      officialSubjects.add('biology');
    } else if (n.includes('كيمياء') || s.includes('كيمياء') || c.id === 10) {
      officialSubjects.add('chemistry');
    } else if (n.includes('اجتماع') || s.includes('اجتماع') || c.id === 9) {
      officialSubjects.add('social');
    } else if (n.includes('رياضيات') || s.includes('رياض') || c.id === 8) {
      officialSubjects.add('math');
    } else if (n.includes('فيزياء') || s.includes('فيزياء') || c.id === 7) {
      officialSubjects.add('physics');
    } else if (n.includes('إسلامية') || s.includes('إسلام') || c.id === 6) {
      officialSubjects.add('islamic');
    } else if (n.includes('عربية') || s.includes('عرب') || c.id === 4 || c.id === 5) {
      officialSubjects.add('arabic');
    } else if (n.includes('إنجليزية') || n.includes('انجليزية') || s.includes('eng') || c.id === 3) {
      officialSubjects.add('english');
    } else {
      officialSubjects.add(c.id);
    }
  });
  document.getElementById('statCurriculums').innerText = officialSubjects.size || 8;
  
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

  const engGrammarCount = (window.GRAMMAR_RULES || []).length || 43;
  const arGrammarCount = (window.ARABIC_GRAMMAR_RULES || []).length || 18;
  const isGrammarCount = (window.ISLAMIC_RULES || []).length || 15;
  const phyRulesCount = (window.PHYSICS_RULES || []).length || 18;
  const mathRulesCount = (window.MATH_RULES || []).length || 22;
  const socRulesCount = (window.SOCIAL_TERMS_BANK || []).length || 13;
  const chemRulesCount = (window.CHEMISTRY_RULES || []).length || 24;
  const bioRulesCount = (window.BIOLOGY_RULES || []).length || 28;
  const totalGrammarCount = engGrammarCount + arGrammarCount + isGrammarCount + phyRulesCount + mathRulesCount + socRulesCount + chemRulesCount + bioRulesCount;

  document.getElementById('statChapters').innerText = totalChapters || 42;
  document.getElementById('statLessons').innerText = totalLessons || 214;
  
  const statGrammarEl = document.getElementById('statGrammar');
  if (statGrammarEl) {
    statGrammarEl.innerText = totalGrammarCount + ' قاعدة ومفهوماً';
    statGrammarEl.title = `إجمالي القواعد والمفاهيم الموثقة في المنظومة: ${engGrammarCount} إنجليزية + ${arGrammarCount} عربية + ${isGrammarCount} إسلامية + ${phyRulesCount} فيزياء + ${mathRulesCount} رياضيات + ${socRulesCount} اجتماعيات + ${chemRulesCount} كيمياء + ${bioRulesCount} علم أحياء`;
  }

  renderDashboardCurriculaQuickBar();
  renderActiveSubjectShowcase();
  if (typeof renderPortalResumeStrip === 'function') renderPortalResumeStrip();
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
        <div class="book-cover-clickable" role="button" tabindex="0" onclick="openDigitalLibraryReader(${engCurr.id}, 1, 'student')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openDigitalLibraryReader(${engCurr.id}, 1, 'student');}" title="انقر لتصفح صفحات كتاب اللغة الإنجليزية" aria-label="تصفح صفحات ${escapeHtml(engCurr.name)}" style="width: 125px; height: 180px; border-radius: 10px; overflow: hidden; flex-shrink: 0; box-shadow: -8px 10px 22px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06); background: #1e1b4b;">
          <img src="./book_images/page_1.webp" alt="${escapeHtml(engCurr.name)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none';">
        </div>
        <div style="flex: 1 1 380px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.4rem;">
              <span class="curr-badge" style="background: var(--primary-light); color: var(--primary); font-weight: 800; font-size: 0.75rem; padding: 0.25rem 0.65rem; border-radius: 6px;">English for Iraq</span>
              <span style="background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">✅ المنهج الوزاري المعتمد • مكتمل 100%</span>
              <span style="background: var(--slate-100); color: var(--slate-700); padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.72rem; font-weight: 700;">الصف: ${engCurr.grade || 'الثاني متوسط'}</span>
            </div>
            <h3 style="font-size: 1.35rem; font-weight: 900; margin-bottom: 0.4rem; color: var(--slate-900); display: flex; align-items: center; gap: 0.5rem;">
              <span>📘</span>
              <span>${engCurr.name}</span>
            </h3>
            <p style="font-size: 0.86rem; color: var(--slate-600); line-height: 1.65; margin-bottom: 0.85rem;">
              منهاج تفاعلي متكامل يشمل قراءة نصوص كتاب الطالب وكتاب النشاط بصوت بشري فصيح طبيعي، تتبع الكلمات اللحظي، بنك القواعد النحوية الشامل (43 قاعدة ومفهوماً)، ونماذج الامتحانات الوزارية والشهرية السابقة وحلولها النموذجية مع ميزة الطباعة الورقية والتدريب التفاعلي.
            </p>
            <div style="display: flex; gap: 0.45rem; flex-wrap: wrap; margin-bottom: 0.5rem;">
              <span style="background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 800;">📚 8 وحدات و 76 درساً</span>
              <span style="background: #fef3c7; color: #92400e; border: 1px solid #fde68a; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 800;">💡 43 قاعدة ومفهوماً</span>
              <span style="background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 800;">📝 الامتحان النهائي الشامل 100 درجة</span>
            </div>
          </div>
          
          <div style="display: flex; gap: 0.6rem; border-top: 1px solid var(--slate-100); padding-top: 0.85rem; margin-top: 0.5rem; flex-wrap: wrap;">
            <button class="btn btn-primary" onclick="openSubjectTab(${engCurr.id})" style="font-weight: 800; background: linear-gradient(135deg, #4338ca, #6366f1); border: none; padding: 0.65rem 1.4rem; font-size: 0.92rem; box-shadow: 0 4px 14px rgba(67, 56, 202, 0.3);">
              📖 دخول قاعة المذاكرة والدروس ⮞
            </button>
            <button class="btn btn-secondary" onclick="openEnglishReviewsModal()" style="background: #eef2ff; color: #4338ca; border-color: #c7d2fe; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
              🎯 تمارين الكراس والمراجعات (8 وحدات)
            </button>
            <button class="btn btn-secondary" onclick="openPastExamsTab('midyear')" style="background: #ecfdf5; color: #065f46; border-color: #a7f3d0; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
              📝 نماذج الامتحانات والأسئلة
            </button>
            <button class="btn btn-secondary" onclick="switchTab('grammar')" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
              💡 بنك القواعد النحوية
            </button>
            <button class="btn btn-secondary" onclick="openAllEnglishDiagramsGallery()" style="background: #eef2ff; color: #4338ca; border-color: #c7d2fe; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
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
              <span class="curr-badge" style="background: #059669; color: #ffffff; font-weight: 900; font-size: 0.78rem; padding: 0.25rem 0.75rem; border-radius: 6px;">مقرر وزاري معتمد</span>
              <span style="background: #ffffff; color: #065f46; border: 1px solid #a7f3d0; padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">✅ المنهج الشامل بجزأيه الأول والثاني • مكتمل 100%</span>
              <span style="background: #ffffff; color: var(--slate-700); border: 1px solid var(--slate-200); padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 700;">الصف: الثاني متوسط</span>
            </div>
            <h3 style="font-size: 1.5rem; font-weight: 900; margin: 0 0 0.4rem; color: #064e3b; display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.75rem;">📚</span>
              <span>مادة اللغة العربية - الصف الثاني المتوسط</span>
            </h3>
            <p style="font-size: 0.88rem; color: #065f46; line-height: 1.65; margin: 0; max-width: 900px;">
              المنهج الرسمي المعتمد لوزارة التربية العراقية بكامل أجزائه ونصوصه المشكولة بالحركات، متضمناً 20 وحدة دراسية و 80 درساً شاملاً و 272 صفحة أصلية بدقة فائقة 130 DPI، بنك القواعد النحوية والإملائية (18 قاعدة تفصيلية مع الأمثلة والشواهد والإعراب)، والقراءة الصوتية الفصيحة التفاعلية.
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
            <span>🌿</span> يتفرع المنهج إلى كتابين مقررين معتمدين:
          </span>
          <span style="font-size: 0.78rem; color: var(--slate-500);">اختر الجزء المطلوب لمباشرة قاعة المذاكرة والدروس</span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 1.25rem;">
          
          <!-- الفرع الأول: كتاب الجزء الأول -->
          <div class="arabic-branch-card ${appData.currentCurriculumId === 4 ? 'active-card' : ''}">
            <div style="display: flex; gap: 1rem; align-items: stretch;">
              <div class="book-cover-clickable" role="button" tabindex="0" onclick="openDigitalLibraryReader(4, 1, 'student')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openDigitalLibraryReader(4, 1, 'student');}" title="انقر لتصفح كتاب اللغة العربية - الجزء الأول" aria-label="تصفح كتاب اللغة العربية الجزء الأول" style="width: 105px; height: 152px; border-radius: 8px; overflow: hidden; flex-shrink: 0; box-shadow: -4px 6px 14px rgba(5,150,105,0.2), 0 0 0 1px rgba(0,0,0,0.06); background: #064e3b;">
                <img src="./book_images/arabic_p1/page_1.webp" alt="غلاف الجزء الأول" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none';">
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
              <button type="button" class="btn btn-primary" onclick="openSubjectTab(4)" style="flex: 1; min-width: 140px; font-weight: 800; background: linear-gradient(135deg, #059669, #10b981); border: none; padding: 0.55rem 1rem; font-size: 0.88rem; box-shadow: 0 4px 12px rgba(5, 150, 105, 0.25);">
                📖 مذاكرة الجزء الأول ⮞
              </button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="openArabicP1ReviewsModal()" style="background: #ecfdf5; color: #065f46; border-color: #a7f3d0; font-weight: 800; padding: 0.55rem 0.85rem;" title="مراجعات وحلول الوحدات">
                🎯 المراجعات والحلول (9 وحدات)
              </button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="selectCurriculumForStudy(4); switchTab('grammar');" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-weight: 800; padding: 0.55rem 0.85rem;" title="قواعد الجزء الأول">
                💡 القواعد
              </button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="openAllArabicDiagramsGallery('قواعد الجزء الأول')" style="background: #fffbeb; color: #b45309; border-color: #fde68a; font-weight: 800; padding: 0.55rem 0.85rem;" title="المخططات النحوية والإملائية">
                🎨 المخططات النحوية (16)
              </button>
            </div>
          </div>

          <!-- الفرع الثاني: كتاب الجزء الثاني -->
          <div class="arabic-branch-card ${appData.currentCurriculumId === 5 ? 'active-card' : ''}">
            <div style="display: flex; gap: 1rem; align-items: stretch;">
              <div class="book-cover-clickable" role="button" tabindex="0" onclick="openDigitalLibraryReader(5, 1, 'student')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openDigitalLibraryReader(5, 1, 'student');}" title="انقر لتصفح كتاب اللغة العربية - الجزء الثاني" aria-label="تصفح كتاب اللغة العربية الجزء الثاني" style="width: 105px; height: 152px; border-radius: 8px; overflow: hidden; flex-shrink: 0; box-shadow: -4px 6px 14px rgba(4,120,87,0.2), 0 0 0 1px rgba(0,0,0,0.06); background: #064e3b;">
                <img src="./book_images/arabic_p2/page_1.webp" alt="غلاف الجزء الثاني" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none';">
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
              <button type="button" class="btn btn-primary" onclick="openSubjectTab(5)" style="flex: 1; min-width: 140px; font-weight: 800; background: linear-gradient(135deg, #047857, #059669); border: none; padding: 0.55rem 1rem; font-size: 0.88rem; box-shadow: 0 4px 12px rgba(4, 120, 87, 0.25);">
                📖 مذاكرة الجزء الثاني ⮞
              </button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="openArabicP2ReviewsModal()" style="background: #ecfdf5; color: #065f46; border-color: #a7f3d0; font-weight: 800; padding: 0.55rem 0.85rem;" title="مراجعات وحلول الوحدات">
                🎯 المراجعات والحلول (9 وحدات)
              </button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="selectCurriculumForStudy(5); switchTab('grammar');" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-weight: 800; padding: 0.55rem 0.85rem;" title="قواعد الجزء الثاني">
                💡 القواعد
              </button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="openAllArabicDiagramsGallery('قواعد الجزء الثاني')" style="background: #fffbeb; color: #b45309; border-color: #fde68a; font-weight: 800; padding: 0.55rem 0.85rem;" title="المخططات النحوية">
                🎨 المخططات النحوية (16)
              </button>
            </div>
          </div>

        </div>

        <!-- شريط الأدوات المشترك لمادة اللغة العربية -->
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.25rem; padding-top: 1rem; border-top: 1.5px dashed #e2e8f0;">
          <button class="btn btn-secondary" onclick="selectCurriculumForStudy(4); switchTab('grammar');" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-weight: 800; font-size: 0.88rem; padding: 0.6rem 1.2rem;">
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
          <button class="btn btn-primary" onclick="openSubjectTab(${Number(curr.id)})">📖 دخول قاعة المذاكرة والدروس ⮞</button>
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
              <span class="curr-badge" style="background: #0d9488; color: #ffffff; font-weight: 900; font-size: 0.78rem; padding: 0.25rem 0.75rem; border-radius: 6px;">مقرر وزاري معتمد</span>
              <span style="background: #ffffff; color: #0f766e; border: 1px solid #99f6e4; padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">✅ المنهج الكامل (6 وحدات) • مكتمل 100%</span>
              <span style="background: #ffffff; color: var(--slate-700); border: 1px solid var(--slate-200); padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 700;">الصف: الثاني متوسط</span>
            </div>
            <h3 style="font-size: 1.5rem; font-weight: 900; margin: 0 0 0.4rem; color: #115e59; display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.75rem;">🕌</span>
              <span>مادة التربية الإسلامية والقرآن الكريم - الصف الثاني المتوسط</span>
            </h3>
            <p style="font-size: 0.88rem; color: #134e4a; line-height: 1.65; margin: 0; max-width: 900px;">
              المنهج الرسمي المعتمد لوزارة التربية العراقية بكامل نصوصه المشكولة بالحركات وتفاسيره المعتمدة: أحكام التلاوة والمد العارض للسكون، السور الكريمة (النبأ، القيامة، المزمل، الجمعة، والصف)، الأحاديث النبوية الشريفة وأهم ما ترشد إليه، العقيدة والمعجزات، فقه الصلاة والجماعة والليل والآيات والصوم والسجود، السيرة النبوية والتراجم، ومكارم الأخلاق والتهذيب (31 درساً تفاعلياً، 111 مقطعاً، 120 صفحة أصلية، و 15 حكماً وقاعدة فقهية وعقدية).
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
          <div class="book-cover-clickable" role="button" tabindex="0" onclick="openDigitalLibraryReader(6, 1, 'student')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openDigitalLibraryReader(6, 1, 'student');}" title="انقر لتصفح كتاب التربية الإسلامية" aria-label="تصفح كتاب التربية الإسلامية" style="width: 75px; height: 105px; border-radius: 8px; overflow: hidden; flex-shrink: 0; box-shadow: -3px 4px 10px rgba(13,148,136,0.2); background: #134e4a;">
            <img src="./book_images/islamic/page_1.webp" alt="كتاب التربية الإسلامية" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none';">
          </div>
          <div>
            <div style="font-weight: 900; font-size: 1.05rem; color: #0f766e; margin-bottom: 0.25rem;">كتاب الطالب الرسمي المعتمد</div>
            <div style="font-size: 0.82rem; color: var(--slate-600); line-height: 1.5;">6 وحدات شاملة متضمنة أحكام التلاوة، السور القرآنية للحفظ والشرح، وبنك الأحكام والبطاقات المفاهيمية.</div>
          </div>
        </div>

        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
          <button class="btn btn-primary" onclick="openSubjectTab(6)" style="font-weight: 800; background: linear-gradient(135deg, #0d9488, #0f766e); border: none; padding: 0.65rem 1.25rem; font-size: 0.88rem; box-shadow: 0 4px 12px rgba(13, 148, 136, 0.25);">
            📖 دخول قاعة المذاكرة والدروس ⮞
          </button>
          <button class="btn btn-secondary" onclick="openIslamicReviewsModal()" style="background: #f0fdfa; color: #0d9488; border-color: #99f6e4; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎯 مناقشات ومراجعات الفصول والحلول النموذجية (6 وحدات)
          </button>
          <button class="btn btn-secondary" onclick="selectCurriculumForStudy(6); switchTab('grammar'); setGrammarSubjectMode('is');" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            💡 بنك أحكام وقواعد التربية الإسلامية
          </button>
          <button class="btn btn-secondary" onclick="openAllIslamicDiagramsGallery()" style="background: #ecfdf5; color: #047857; border-color: #a7f3d0; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🕌 المخططات الإسلامية والتجويدية (12 لوحة)
          </button>
          <button class="btn btn-secondary" onclick="openDigitalLibraryReader(6, 4)" style="background: #ffffff; color: #0f766e; border-color: #99f6e4; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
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
              <span class="curr-badge" style="background: #0284c7; color: #ffffff; font-weight: 900; font-size: 0.78rem; padding: 0.25rem 0.75rem; border-radius: 6px;">مقرر وزاري معتمد</span>
              <span style="background: #ffffff; color: #0369a1; border: 1px solid #7dd3fc; padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">✅ المنهج الكامل (3 وحدات • 6 فصول) • مكتمل 100%</span>
              <span style="background: #ffffff; color: var(--slate-700); border: 1px solid var(--slate-200); padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 700;">الصف: الثاني متوسط</span>
            </div>
            <h3 style="font-size: 1.5rem; font-weight: 900; margin: 0 0 0.4rem; color: #075985; display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.75rem;">⚛️</span>
              <span>مادة الفيزياء - الصف الثاني المتوسط</span>
            </h3>
            <p style="font-size: 0.88rem; color: #0369a1; line-height: 1.65; margin: 0; max-width: 900px;">
              المنهج الرسمي المعتمد لوزارة التربية العراقية بكامل فصوله ومسائله وقوانينه: الحركة والقوة، قوانين نيوتن والجاذبية، الشغل والقدرة والطاقة وتحولاتها، الآلات البسيطة والعتلات وكفاءة الآلة، الحركة الموجية وخصائص الصوت والصدى، والضوء وانعكاسه والمرايا وانكسار الضوء والعدسات (20 درساً تفاعلياً، 60 بطاقة تمارين و 259 سؤالاً محلولاً، 88 صفحة أصلية، 15 لوحة SVG، و18 قانوناً فيزيائياً).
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
          <div class="book-cover-clickable" role="button" tabindex="0" onclick="openDigitalLibraryReader(${phyCardCurr.id}, 1, 'student')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openDigitalLibraryReader(${phyCardCurr.id}, 1, 'student');}" title="انقر لتصفح كتاب الفيزياء" aria-label="تصفح كتاب الفيزياء" style="width: 75px; height: 105px; border-radius: 8px; overflow: hidden; flex-shrink: 0; box-shadow: -3px 4px 10px rgba(2,132,199,0.2); background: #0c4a6e;">
            <img src="./book_images/physics/page_1.webp" alt="كتاب الفيزياء" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none';">
          </div>
          <div>
            <div style="font-weight: 900; font-size: 1.05rem; color: #0369a1; margin-bottom: 0.25rem;">كتاب الطالب الرسمي المعتمد</div>
            <div style="font-size: 0.82rem; color: var(--slate-500); font-weight: 700;">3 وحدات دراسية • 6 فصول • 20 درساً تفاعلياً • 60 بطاقة (259 سؤالاً) • 88 صفحة ملونة</div>
            <div style="font-size: 0.76rem; color: #0284c7; font-weight: 800; margin-top: 0.2rem;">إعداد وتطوير: إعداد المهندس أسامة خليل هاشم</div>
          </div>
        </div>

        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
          <button class="btn btn-primary" onclick="openSubjectTab(${phyCardCurr.id})" style="font-weight: 800; background: linear-gradient(135deg, #0284c7, #0369a1); border: none; padding: 0.65rem 1.4rem; font-size: 0.92rem; box-shadow: 0 4px 14px rgba(2, 132, 199, 0.3);">
            📖 دخول قاعة المذاكرة والدروس ⮞
          </button>
          <button class="btn btn-secondary" onclick="selectCurriculumForStudy(${phyCardCurr.id}); switchTab('grammar'); setGrammarSubjectMode('phy');" style="background: #f0f9ff; color: #0369a1; border-color: #7dd3fc; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            💡 بنك القوانين والمفاهيم
          </button>
          <button class="btn btn-secondary" onclick="openPhysicsReviewsModal()" style="background: #e0f2fe; color: #0284c7; border-color: #bae6fd; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎯 مراجعات الدروس والفصول (259 سؤالاً)
          </button>
          <button class="btn btn-secondary" onclick="openDigitalLibraryReader(${phyCardCurr.id}, 1)" style="background: #ffffff; color: var(--slate-700); border-color: var(--slate-300); font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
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
              <span class="curr-badge" style="background: #7e22ce; color: #ffffff; font-weight: 900; font-size: 0.78rem; padding: 0.25rem 0.75rem; border-radius: 6px;">مقرر وزاري معتمد</span>
              <span style="background: #ffffff; color: #6b21a8; border: 1px solid #d8b4fe; padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">✅ المنهج الكامل (كتاب موحد • 7 فصول) • مكتمل 100%</span>
              <span style="background: #ffffff; color: #581c87; border: 1px solid #d8b4fe; padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">📐 17 لوحة هندسية وبيانية SVG</span>
              <span style="background: #ffffff; color: var(--slate-700); border: 1px solid var(--slate-200); padding: 0.2rem 0.65rem; border-radius: 6px; font-size: 0.72rem; font-weight: 700;">الصف: الثاني متوسط</span>
            </div>
            <h3 style="font-size: 1.5rem; font-weight: 900; margin: 0 0 0.4rem; color: #581c87; display: flex; align-items: center; gap: 0.6rem;">
              <span style="font-size: 1.75rem;">📐</span>
              <span>مادة الرياضيات - الصف الثاني المتوسط</span>
            </h3>
            <p style="font-size: 0.88rem; color: #6b21a8; line-height: 1.65; margin: 0; max-width: 900px;">
              المنهج الرسمي المعتمد لوزارة التربية العراقية بكامل فصوله ومسائله ونظرياته: الأعداد النسبية، الأعداد الحقيقية وخواص العمليات، الحدوديات والتحليل الجبري، المعادلات والمتباينات في R، الهندسة والقياس وتطابق المثلثات، الهندسة الإحداثية والميل، والإحصاء والاحتمالات (51 درساً تفاعلياً، 635 سؤالاً محلولاً، 17 لوحة هندسية وبيانية SVG، و22 قانوناً ونظرية ومفهوماً).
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
          <div class="book-cover-clickable" role="button" tabindex="0" onclick="openDigitalLibraryReader(${mathCardCurr.id}, 1, 'student')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openDigitalLibraryReader(${mathCardCurr.id}, 1, 'student');}" title="انقر لتصفح كتاب الرياضيات" aria-label="تصفح كتاب الرياضيات" style="width: 75px; height: 105px; border-radius: 8px; overflow: hidden; flex-shrink: 0; box-shadow: -3px 4px 10px rgba(126,34,206,0.2); background: #581c87;">
            <img src="./book_images/math/page_1.webp" alt="غلاف كتاب الرياضيات" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none';">
          </div>
          <div>
            <div style="font-weight: 900; font-size: 1.05rem; color: #581c87; margin-bottom: 0.25rem;">كتاب الطالب الرسمي المعتمد (كتاب موحد • 196 صفحة • 7 فصول)</div>
            <div style="font-size: 0.82rem; color: var(--slate-500); font-weight: 700;">4 وحدات كبرى • 7 فصول • 51 درساً تفاعلياً • 17 لوحة SVG • بنك النظريات</div>
            <div style="font-size: 0.76rem; color: #7e22ce; font-weight: 800; margin-top: 0.2rem;">إعداد وتطوير: إعداد المهندس أسامة خليل هاشم</div>
          </div>
        </div>

        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
          <button class="btn btn-primary" onclick="openSubjectTab(${mathCardCurr.id})" style="font-weight: 800; background: linear-gradient(135deg, #7e22ce, #6b21a8); border: none; padding: 0.65rem 1.4rem; font-size: 0.92rem; box-shadow: 0 4px 14px rgba(126, 34, 206, 0.3);">
            📖 دخول قاعة المذاكرة والدروس ⮞
          </button>
          <button class="btn btn-secondary" onclick="openDigitalLibraryReader(${mathCardCurr.id}, 1, 'student')" style="background: #ffffff; color: #581c87; border-color: #d8b4fe; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            📖 تصفح الكتاب (196 صفحة)
          </button>
          <button class="btn btn-secondary" onclick="openAllMathDiagramsGallery()" style="background: #ffffff; color: #7e22ce; border-color: #d8b4fe; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎨 الرسوم الهندسية SVG (17 لوحة)
          </button>
          <button class="btn btn-secondary" onclick="selectCurriculumForStudy(${mathCardCurr.id}); switchTab('grammar'); setGrammarSubjectMode('math');" style="background: #faf5ff; color: #6b21a8; border-color: #d8b4fe; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            💡 بنك القوانين والنظريات
          </button>
          <button class="btn btn-secondary" onclick="openMathReviewsModal()" style="background: #f3e8ff; color: #7e22ce; border-color: #e9d5ff; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎯 مراجعات الفصول والحلول النموذجية (7 فصول)
          </button>
          <button class="btn btn-secondary" onclick="selectCurriculumForStudy(${mathCardCurr.id}); switchTab('exams'); setExamSubjectMode('math');" style="background: #ffffff; color: var(--slate-700); border-color: var(--slate-300); font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            📝 الامتحانات الوزارية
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
        <div class="book-cover-clickable" role="button" tabindex="0" onclick="openDigitalLibraryReader(${socCardCurr.id}, 1, 'student')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openDigitalLibraryReader(${socCardCurr.id}, 1, 'student');}" title="انقر لتصفح كتاب الاجتماعيات" aria-label="تصفح كتاب الاجتماعيات" style="width: 135px; height: 195px; border-radius: 12px; overflow: hidden; flex-shrink: 0; box-shadow: -4px 6px 16px rgba(180,83,9,0.3); background: #78350f; position: relative;">
          <img src="./book_images/social/page_1.webp" alt="غلاف كتاب الاجتماعيات" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none';">
          <div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, rgba(120,53,15,0.95), transparent); padding: 0.5rem; text-align: center;">
            <span style="color: white; font-size: 0.72rem; font-weight: 800;">140 صفحة أصلية</span>
          </div>
        </div>

        <div style="flex: 1 1 420px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.6rem;">
              <span class="badge" style="background: #b45309; color: #ffffff; font-size: 0.8rem; font-weight: 800; padding: 0.25rem 0.75rem; border-radius: 6px;">مقرر وزاري معتمد • مكتمل 100%</span>
              <span class="badge" style="background: #ffffff; color: #92400e; border: 1px solid #fde68a; font-size: 0.76rem; font-weight: 800;">🌍 6 فصول كاملة (140 صفحة)</span>
              <span class="badge" style="background: #ffffff; color: #065f46; border: 1px solid #a7f3d0; font-size: 0.76rem; font-weight: 800;">💡 أطلس الخرائط وبنك المصطلحات</span>
            </div>
            <h2 style="font-size: 1.6rem; font-weight: 900; color: #78350f; margin: 0 0 0.5rem; display: flex; align-items: center; gap: 0.6rem;">
              <span>🌍</span>
              <span>الاجتماعيات - الصف الثاني المتوسط</span>
            </h2>
            <p style="font-size: 0.92rem; color: #92400e; line-height: 1.7; margin: 0 0 1rem; font-weight: 600;">
              المنهج الرسمي المعتمد لوزارة التربية العراقية لكتاب الاجتماعيات (الباب الأول: جغرافية العالم العربي الطبيعية والاقتصادية، والباب الثاني: تاريخ العالم العربي وشبه الجزيرة ومكة المكرمة والسيرة النبوية الشريفة في مكة والمدينة) • 6 فصول شاملة، 39 درساً تفاعلياً، 71 بطاقة تمارين و 164 سؤالاً محلولاً، وربط كافة صفحات المحتوى (4–139) وبنك المصطلحات والمفاهيم.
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
            <div style="font-weight: 900; font-size: 1.05rem; color: #78350f; margin-bottom: 0.25rem;">كتاب الطالب الرسمي المعتمد (الباب الأول والباب الثاني)</div>
            <div style="font-size: 0.82rem; color: var(--slate-500); font-weight: 700;">بابان رئيسيان • 6 فصول • 39 درساً تفاعلياً • أطلس الخرائط وبنك المصطلحات</div>
            <div style="font-size: 0.76rem; color: #b45309; font-weight: 800; margin-top: 0.2rem;">إعداد وتطوير: إعداد المهندس أسامة خليل هاشم</div>
          </div>
        </div>

        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
          <button class="btn btn-primary" onclick="openSubjectTab(${socCardCurr.id})" style="font-weight: 800; background: linear-gradient(135deg, #b45309, #92400e); border: none; padding: 0.65rem 1.4rem; font-size: 0.92rem; box-shadow: 0 4px 14px rgba(180, 83, 9, 0.3);">
            📖 دخول قاعة المذاكرة والدروس ⮞
          </button>
          <button class="btn btn-secondary" onclick="selectCurriculumForStudy(${socCardCurr.id}); switchTab('grammar'); setGrammarSubjectMode('social');" style="background: #fffbeb; color: #92400e; border-color: #fde68a; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            💡 بنك المصطلحات والمفاهيم
          </button>
          <button class="btn btn-secondary" onclick="openAllSocialDiagramsGallery()" style="background: #f0fdfa; color: #0f766e; border-color: #99f6e4; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🗺️ الخرائط والمخططات التفاعلية (14 لوحة)
          </button>
          <button class="btn btn-secondary" onclick="openSocialReviewsModal()" style="background: #fef3c7; color: #92400e; border-color: #fde68a; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎯 مراجعات الدروس والفصول (164 سؤالاً)
          </button>
          <button class="btn btn-secondary" onclick="selectCurriculumForStudy(${socCardCurr.id}); switchTab('exams'); setExamSubjectMode('soc');" style="background: #ffffff; color: var(--slate-700); border-color: var(--slate-300); font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            📝 الامتحانات الوزارية والشهرية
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
        <div class="book-cover-clickable" role="button" tabindex="0" onclick="openDigitalLibraryReader(${chemCardCurr.id}, 1, 'student')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openDigitalLibraryReader(${chemCardCurr.id}, 1, 'student');}" title="انقر لتصفح كتاب الكيمياء" aria-label="تصفح كتاب الكيمياء" style="width: 135px; height: 195px; border-radius: 12px; overflow: hidden; flex-shrink: 0; box-shadow: -4px 6px 16px rgba(5,150,105,0.3); background: #064e3b; position: relative;">
          <img src="./book_images/chemistry/page_1.webp" alt="غلاف كتاب الكيمياء" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none';">
          <div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, rgba(6,78,59,0.95), transparent); padding: 0.5rem; text-align: center;">
            <span style="color: white; font-size: 0.72rem; font-weight: 800;">96 صفحة أصلية</span>
          </div>
        </div>

        <div style="flex: 1 1 420px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.6rem;">
              <span class="badge" style="background: #059669; color: #ffffff; font-size: 0.8rem; font-weight: 800; padding: 0.25rem 0.75rem; border-radius: 6px;">مقرر وزاري معتمد • مكتمل 100%</span>
              <span class="badge" style="background: #ffffff; color: #065f46; border: 1px solid #a7f3d0; font-size: 0.76rem; font-weight: 800;">🧪 3 وحدات • 6 فصول (96 صفحة)</span>
              <span class="badge" style="background: #ffffff; color: #047857; border: 1px solid #6ee7b7; font-size: 0.76rem; font-weight: 800;">⚗️ 16 رسماً علمياً متجهياً</span>
            </div>
            <h2 style="font-size: 1.6rem; font-weight: 900; color: #064e3b; margin: 0 0 0.5rem; display: flex; align-items: center; gap: 0.6rem;">
              <span>🧪</span>
              <span>الكيمياء - الصف الثاني المتوسط</span>
            </h2>
            <p style="font-size: 0.92rem; color: #065f46; line-height: 1.7; margin: 0 0 1rem; font-weight: 600;">
              المنهج الرسمي المعتمد لوزارة التربية العراقية لكتاب الكيمياء (الوحدة 1: العناصر والترابط الكيميائي، الوحدة 2: التفاعلات الكيميائية والمحاليل، الوحدة 3: الحوامض والقواعد والأملاح) • 6 فصول شاملة، 21 درساً تفاعلياً، 48 بطاقة تمارين و 203 سؤالاً محلولاً، ربط كافة صفحات المحتوى (5–96)، 16 لوحة توضيحية علمية متجهة، وبنك المفاهيم والقواعد الكيميائية.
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
            <div style="font-weight: 900; font-size: 1.05rem; color: #064e3b; margin-bottom: 0.25rem;">كتاب الطالب الرسمي المعتمد (الوحدات 1، 2، 3)</div>
            <div style="font-size: 0.82rem; color: var(--slate-500); font-weight: 700;">3 وحدات كبرى • 6 فصول • 21 درساً تفاعلياً • 48 بطاقة (203 سؤالاً) • 16 رسماً متجهياً</div>
            <div style="font-size: 0.76rem; color: #059669; font-weight: 800; margin-top: 0.2rem;">إعداد وتطوير: إعداد المهندس أسامة خليل هاشم</div>
          </div>
        </div>

        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
          <button class="btn btn-primary" onclick="openSubjectTab(${chemCardCurr.id})" style="font-weight: 800; background: linear-gradient(135deg, #059669, #047857); border: none; padding: 0.65rem 1.4rem; font-size: 0.92rem; box-shadow: 0 4px 14px rgba(5, 150, 105, 0.3);">
            📖 دخول قاعة المذاكرة والدروس ⮞
          </button>
          <button class="btn btn-secondary" onclick="selectCurriculumForStudy(${chemCardCurr.id}); switchTab('grammar'); setGrammarSubjectMode('chem');" style="background: #ecfdf5; color: #065f46; border-color: #a7f3d0; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            💡 بنك المفاهيم والقواعد (24)
          </button>
          <button class="btn btn-secondary" onclick="openChemistryReviewsModal()" style="background: #d1fae5; color: #064e3b; border-color: #a7f3d0; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎯 مراجعات الدروس والفصول (203 سؤالاً)
          </button>
          <button class="btn btn-secondary" onclick="openAllChemistryDiagramsGallery()" style="background: #ffffff; color: #059669; border-color: #a7f3d0; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            🎨 الرسوم التوضيحية (16 لوحة)
          </button>
          <button class="btn btn-secondary" onclick="selectCurriculumForStudy(${chemCardCurr.id}); switchTab('exams'); setExamSubjectMode('chem');" style="background: #ffffff; color: var(--slate-700); border-color: var(--slate-300); font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
            📝 الامتحانات الوزارية والشهرية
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
          <div class="book-cover-clickable" role="button" tabindex="0" onclick="openDigitalLibraryReader(11, 1, 'student')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openDigitalLibraryReader(11, 1, 'student');}" title="انقر لتصفح كتاب علم الأحياء" aria-label="تصفح كتاب علم الأحياء" style="width: 125px; height: 180px; border-radius: 10px; overflow: hidden; flex-shrink: 0; box-shadow: -8px 10px 22px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06); background: #14532d;">
            <img src="./book_images/biology/page_1.webp" alt="${escapeHtml(bioCurr.name)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none';">
          </div>
          <div style="flex: 1 1 380px; display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.4rem;">
                <span class="curr-badge" style="background: #dcfce7; color: #15803d; font-weight: 800; font-size: 0.75rem; padding: 0.25rem 0.65rem; border-radius: 6px;">علم الأحياء - الثاني متوسط</span>
                <span style="background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">✅ المنهج الوزاري المعتمد • 7 فصول • 21 درساً تفاعلياً</span>
                <span style="background: #e0f2fe; color: #0369a1; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.72rem; font-weight: 800;">🔬 17 لوحة توضيحية حيوية</span>
              </div>
              <h3 style="font-size: 1.25rem; font-weight: 900; color: #14532d; margin-bottom: 0.4rem;">علم الأحياء - الصف الثاني المتوسط</h3>
              <p style="color: var(--slate-600); font-size: 0.86rem; line-height: 1.6; margin-bottom: 0.75rem;">
                المنهج الدراسي الرسمي الكامل الصادر عن وزارة التربية العراقية (3 وحدات كبرى، 7 فصول، 21 درساً تفاعلياً، 92 صفحة أصلية مربوطة بالكامل): علم التصنيف وممالك الكائنات الحية الخمس، الكائنات الحية البسيطة (الطليعيات والفطريات والأشنات)، مملكة النباتات (الحزازيات والسرخسيات والبذرية)، مملكة الحيوانات (اللافقريات والفقريات)، والبيئة ومكوناتها ودورات العناصر في الطبيعة ومشكلات التوازن البيئي مع الرسوم التوضيحية المتجهية التفاعلية وبنك المفاهيم والتمارين التفاعلية والحلول النموذجية الشاملة لكافة مراجعات الدروس والفصول.
              </p>
            </div>
            <div style="display: flex; gap: 0.6rem; align-items: center; flex-wrap: wrap;">
              <button class="btn btn-primary" onclick="openSubjectTab(11)" style="font-weight: 800; padding: 0.65rem 1.25rem; font-size: 0.88rem; background: #15803d; border-color: #14532d;">
                🚀 فتح ودراسة علم الأحياء
              </button>
              <button class="btn btn-secondary" onclick="openAllBiologyDiagramsGallery()" style="background: #dcfce7; color: #14532d; border-color: #86efac; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
                🔬 أطلس الرسوم الحيوية (17 لوحة)
              </button>
              <button class="btn btn-secondary" onclick="openBiologyReviewsModal()" style="background: #dcfce7; color: #14532d; border-color: #86efac; font-weight: 800; padding: 0.65rem 1.1rem; font-size: 0.85rem;">
                🎯 مراجعات الدروس والفصول (260 سؤالاً)
              </button>
              <button class="btn btn-secondary" onclick="openBookPageModal(1, 'غلاف كتاب علم الأحياء', 'student', 11)" style="font-weight: 800; padding: 0.65rem 1rem; font-size: 0.85rem;">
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

const SUBJECT_SHOWCASE_CONFIG = {
  3: {
    icon: '📘',
    shortName: 'اللغة الإنجليزية',
    title: 'اللغة الإنجليزية - الثاني متوسط (English for Iraq)',
    gradeBadge: 'الصف الثاني متوسط • English for Iraq',
    metaBadge: '10 وحدات • 84 درساً • 120+127 ص',
    coverSrc: './book_images/page_1.webp',
    coverAlt: 'غلاف كتاب اللغة الإنجليزية',
    coverPagesText: '120 + 127 صفحة',
    accent: '#4f46e5',
    accentDark: '#3730a3',
    accentSoft: '#eef2ff',
    accentBorder: '#c7d2fe',
    description: 'منهاج تفاعلي متكامل لكتاب الطالب وكراس النشاط بالصوت البشري الفصيح، مع التتبع المتزامن جملةً بجملة، وبنك القواعد النحوية الشامل (43 قاعدة)، ونماذج الامتحانات الوزارية والشهرية وحلولها النموذجية.',
    actions: [
      { icon: '🎯', label: 'المراجعات والكراس (8 وحدات)', onclick: 'openEnglishReviewsModal()', title: 'عرض تمارين كراس النشاط ومراجعات الوحدات' },
      { icon: '📖', label: 'كتاب الطالب (120 ص)', onclick: "openDigitalLibraryReader(3, 4, 'student')", title: 'تصفح صفحات كتاب الطالب الأصلية' },
      { icon: '📝', label: 'كراس النشاط (127 ص)', onclick: "openDigitalLibraryReader(3, 4, 'activity')", title: 'تصفح صفحات كراس النشاط الأصلية' },
      { icon: '🎨', label: 'المخططات والقصص (18 لوحة)', onclick: 'openAllEnglishDiagramsGallery()', title: 'فتح أطلس المخططات والبطاقات المتجهية للغة الإنجليزية' },
      { icon: '💡', label: 'القواعد (43)', onclick: "switchTab('grammar')", title: 'فتح بنك القواعد والوظائف اللغوية' },
      { icon: '📝', label: 'الامتحانات', onclick: "openPastExamsTab('final')", title: 'فتح نماذج الامتحانات الوزارية' }
    ],
    metrics: [
      { label: 'الوحدات والمحتوى', value: '10 وحدات (100%)' },
      { label: 'الدروس التفاعلية', value: '84 درساً شاملاً' },
      { label: 'القواعد والمفاهيم', value: '43 قاعدة ومفهوماً' },
      { label: 'الصفحات الأصلية', value: '247 صفحة مصورة' }
    ]
  },
  4: {
    icon: '📙',
    shortName: 'العربية (الجزء 1)',
    title: 'كتاب اللغة العربية (الجزء الأول)',
    gradeBadge: 'الصف الثاني متوسط • الكورس الأول',
    metaBadge: '10 وحدات • 40 درساً • 136 ص',
    coverSrc: './book_images/arabic_p1/page_1.webp',
    coverAlt: 'غلاف كتاب اللغة العربية - الجزء الأول',
    coverPagesText: '136 صفحة أصلية',
    accent: '#059669',
    accentDark: '#064e3b',
    accentSoft: '#ecfdf5',
    accentBorder: '#a7f3d0',
    isArabic: true,
    activePartNum: 1,
    description: 'المطالعة والنصوص القرآنية والأدبية، علامات الإعراب الأصلية والفرعية، الأسماء الخمسة، الميزان الصرفي، اللازم والمتعدي، نائب الفاعل، المفعول فيه، المفعول المطلق، الحال، والاستثناء بـ إلا مع 70 بطاقة تمارين و255 سؤالاً محلولاً.',
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (9 وحدات)', onclick: 'openArabicP1ReviewsModal()', title: 'عرض حلول مراجعات الجزء الأول' },
      { icon: '📖', label: 'تصفح الكتاب (136 ص)', onclick: "openDigitalLibraryReader(4, 1, 'student')", title: 'تصفح صفحات الكتاب الأصلي' },
      { icon: '🎨', label: 'المخططات النحوية (16 لوحة)', onclick: "openAllArabicDiagramsGallery('قواعد الجزء الأول')", title: 'فتح أطلس المخططات النحوية والإملائية' },
      { icon: '💡', label: 'القواعد (18)', onclick: "selectCurriculumForStudy(4); switchTab('grammar');", title: 'فتح بنك قواعد اللغة العربية' },
      { icon: '📝', label: 'الامتحانات', onclick: "selectCurriculumForStudy(4); switchTab('exams');", title: 'فتح مركز الامتحانات' }
    ],
    metrics: [
      { label: 'الوحدات المقررة', value: '10 وحدات دراسية' },
      { label: 'الدروس والنصوص', value: '40 درساً شاملاً' },
      { label: 'الأسئلة المحلولة', value: '255 سؤالاً وتمريناً' },
      { label: 'الصفحات الأصلية', value: '136 صفحة مصورة' }
    ]
  },
  5: {
    icon: '📗',
    shortName: 'العربية (الجزء 2)',
    title: 'كتاب اللغة العربية (الجزء الثاني)',
    gradeBadge: 'الصف الثاني متوسط • الكورس الثاني',
    metaBadge: '10 وحدات • 40 درساً • 136 ص',
    coverSrc: './book_images/arabic_p2/page_1.webp',
    coverAlt: 'غلاف كتاب اللغة العربية - الجزء الثاني',
    coverPagesText: '136 صفحة أصلية',
    accent: '#16a34a',
    accentDark: '#064e3b',
    accentSoft: '#f0fdf4',
    accentBorder: '#bbf7d0',
    isArabic: true,
    activePartNum: 2,
    description: 'نصوص الفداء، سورة الرحمن، نساء في القمة، الربيع، إرادة الحياة، النداء، الاستفهام، بناء المضارع، المثنى، جمع المذكر والمؤنث والتكسير، المقصور والمنقوص والممدود، والممنوع من الصرف مع 70 بطاقة تمارين و142 سؤالاً محلولاً.',
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (9 وحدات)', onclick: 'openArabicP2ReviewsModal()', title: 'عرض حلول مراجعات الجزء الثاني' },
      { icon: '📖', label: 'تصفح الكتاب (136 ص)', onclick: "openDigitalLibraryReader(5, 1, 'student')", title: 'تصفح صفحات الكتاب الأصلي' },
      { icon: '🎨', label: 'المخططات النحوية (16 لوحة)', onclick: "openAllArabicDiagramsGallery('قواعد الجزء الثاني')", title: 'فتح أطلس المخططات النحوية والإملائية' },
      { icon: '💡', label: 'القواعد (18)', onclick: "selectCurriculumForStudy(5); switchTab('grammar');", title: 'فتح بنك قواعد اللغة العربية' },
      { icon: '📝', label: 'الامتحانات', onclick: "selectCurriculumForStudy(5); switchTab('exams');", title: 'فتح مركز الامتحانات' }
    ],
    metrics: [
      { label: 'الوحدات المقررة', value: '10 وحدات دراسية' },
      { label: 'الدروس والنصوص', value: '40 درساً شاملاً' },
      { label: 'الأسئلة المحلولة', value: '142 سؤالاً وتمريناً' },
      { label: 'الصفحات الأصلية', value: '136 صفحة مصورة' }
    ]
  },
  6: {
    icon: '🕌',
    shortName: 'التربية الإسلامية',
    title: 'التربية الإسلامية والقرآن الكريم - الثاني متوسط',
    gradeBadge: 'الصف الثاني متوسط • المنهج المعتمد',
    metaBadge: '6 وحدات • 31 درساً • 120 ص',
    coverSrc: './book_images/islamic/page_1.webp',
    coverAlt: 'غلاف كتاب التربية الإسلامية',
    coverPagesText: '120 صفحة أصلية',
    accent: '#0d9488',
    accentDark: '#115e59',
    accentSoft: '#f0fdfa',
    accentBorder: '#99f6e4',
    description: 'أحكام التلاوة والمد العارض للسكون، السور الكريمة (النبأ، القيامة، المزمل، الجمعة، الصف)، الأحاديث النبوية الشريفة، العقيدة والمعجزات، فقه الصلاة والصوم، السيرة النبوية والتراجم، ومكارم الأخلاق والتهذيب.',
    actions: [
      { icon: '🎯', label: 'المناقشات والحلول (6 وحدات)', onclick: 'openIslamicReviewsModal()', title: 'عرض حلول مناقشات الوحدات الست' },
      { icon: '📖', label: 'تصفح الكتاب (120 ص)', onclick: "openDigitalLibraryReader(6, 4, 'student')", title: 'تصفح صفحات كتاب التربية الإسلامية' },
      { icon: '🕌', label: 'المخططات الإسلامية (12 لوحة)', onclick: 'openAllIslamicDiagramsGallery()', title: 'فتح أطلس المخططات الإسلامية والتجويدية' },
      { icon: '💡', label: 'الأحكام والقواعد (15)', onclick: "selectCurriculumForStudy(6); switchTab('grammar'); setGrammarSubjectMode('is');", title: 'فتح بنك الأحكام والقواعد' },
      { icon: '📝', label: 'الامتحانات', onclick: "selectCurriculumForStudy(6); switchTab('exams');", title: 'فتح مركز الامتحانات' }
    ],
    metrics: [
      { label: 'الوحدات الدراسية', value: '6 وحدات شاملة' },
      { label: 'الدروس والمباحث', value: '31 درساً تفاعلياً' },
      { label: 'المناقشات والأسئلة', value: '193 سؤالاً محلولاً' },
      { label: 'الصفحات الأصلية', value: '120 صفحة مصورة' }
    ]
  },
  7: {
    icon: '⚛️',
    shortName: 'الفيزياء',
    title: 'الفيزياء - الصف الثاني المتوسط',
    gradeBadge: 'الصف الثاني متوسط • 3 وحدات',
    metaBadge: '6 فصول • 20 درساً • 88 ص',
    coverSrc: './book_images/physics/page_1.webp',
    coverAlt: 'غلاف كتاب الفيزياء',
    coverPagesText: '88 صفحة أصلية',
    accent: '#0284c7',
    accentDark: '#075985',
    accentSoft: '#f0f9ff',
    accentBorder: '#7dd3fc',
    description: 'الحركة والقوة، قوانين نيوتن والجاذبية، الشغل والقدرة والطاقة، الآلات البسيطة والعتلات، الحركة الموجية والصوت والصدى، والضوء والمرايا والعدسات مع 60 بطاقة تمارين و259 مسألة محلولة و15 لوحة علمية متجهة.',
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (259 سؤالاً)', onclick: 'openPhysicsReviewsModal()', title: 'عرض حلول مراجعات الفصول الستة' },
      { icon: '📖', label: 'تصفح الكتاب (88 ص)', onclick: "openDigitalLibraryReader(7, 1, 'student')", title: 'تصفح صفحات كتاب الفيزياء' },
      { icon: '🎨', label: 'الرسوم العلمية (15 لوحة)', onclick: 'openAllPhysicsDiagramsGallery()', title: 'فتح معرض الرسوم التوضيحية للفيزياء' },
      { icon: '💡', label: 'القوانين (18)', onclick: "selectCurriculumForStudy(7); switchTab('grammar'); setGrammarSubjectMode('phy');", title: 'فتح بنك القوانين الفيزيائية' },
      { icon: '📝', label: 'الامتحانات', onclick: "selectCurriculumForStudy(7); switchTab('exams');", title: 'فتح مركز الامتحانات' }
    ],
    metrics: [
      { label: 'الوحدات والفصول', value: '3 وحدات • 6 فصول' },
      { label: 'الدروس التفاعلية', value: '20 درساً شاملاً' },
      { label: 'الرسوم والقوانين', value: '15 لوحة • 18 قانوناً' },
      { label: 'الصفحات الأصلية', value: '88 صفحة مصورة' }
    ]
  },
  8: {
    icon: '📐',
    shortName: 'الرياضيات',
    title: 'الرياضيات - الصف الثاني المتوسط',
    gradeBadge: 'الصف الثاني متوسط • كتاب موحد',
    metaBadge: '7 فصول • 51 درساً • 17 لوحة SVG',
    coverSrc: './book_images/math/page_1.webp',
    coverAlt: 'غلاف كتاب الرياضيات',
    coverPagesText: '196 صفحة أصلية',
    accent: '#7e22ce',
    accentDark: '#581c87',
    accentSoft: '#faf5ff',
    accentBorder: '#d8b4fe',
    description: 'الأعداد النسبية والحقيقية، الحدوديات والمقادير الجبرية، المعادلات والمتباينات، الهندسة والقياس، الهندسة الإحداثية، والإحصاء والاحتمالات مع 218 بطاقة تمارين و635 سؤالاً محلولاً و17 لوحة هندسية وبيانية SVG.',
    actions: [
      { icon: '🎯', label: 'مراجعات الفصول (7 فصول)', onclick: 'openMathReviewsModal()', title: 'عرض حلول مراجعات فصول الرياضيات' },
      { icon: '📖', label: 'تصفح الكتاب (196 ص)', onclick: "openDigitalLibraryReader(8, 1, 'student')", title: 'تصفح صفحات كتاب الرياضيات' },
      { icon: '🎨', label: 'الرسوم الهندسية (17 لوحة)', onclick: 'openAllMathDiagramsGallery()', title: 'فتح معرض الرسوم الهندسية والبيانية' },
      { icon: '💡', label: 'القوانين والنظريات (22)', onclick: "selectCurriculumForStudy(8); switchTab('grammar'); setGrammarSubjectMode('math');", title: 'فتح بنك القوانين والنظريات' },
      { icon: '📝', label: 'الامتحانات', onclick: "selectCurriculumForStudy(8); switchTab('exams'); setExamSubjectMode('math');", title: 'فتح امتحانات الرياضيات' }
    ],
    metrics: [
      { label: 'الفصول المعتمدة', value: '7 فصول شاملة' },
      { label: 'الدروس التفاعلية', value: '51 درساً شاملاً' },
      { label: 'التمارين والرسوم', value: '635 سؤالاً • 17 لوحة' },
      { label: 'الصفحات الأصلية', value: '196 صفحة مصورة' }
    ]
  },
  9: {
    icon: '🌍',
    shortName: 'الاجتماعيات',
    title: 'الاجتماعيات - الصف الثاني المتوسط',
    gradeBadge: 'الصف الثاني متوسط • بابان معتمدان',
    metaBadge: '6 فصول • 39 درساً • 140 ص',
    coverSrc: './book_images/social/page_1.webp',
    coverAlt: 'غلاف كتاب الاجتماعيات',
    coverPagesText: '140 صفحة أصلية',
    accent: '#b45309',
    accentDark: '#78350f',
    accentSoft: '#fffbeb',
    accentBorder: '#fde68a',
    description: 'جغرافية العالم العربي الطبيعية والبشرية والاقتصادية، وأحوال شبه الجزيرة العربية قبل الإسلام، وتاريخ مكة المكرمة، والسيرة النبوية الشريفة بمكة والمدينة المنورة مع 71 بطاقة تمارين و164 سؤالاً محلولاً.',
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (164 سؤالاً)', onclick: 'openSocialReviewsModal()', title: 'عرض حلول مراجعات فصول الاجتماعيات' },
      { icon: '📖', label: 'تصفح الكتاب (140 ص)', onclick: "openDigitalLibraryReader(9, 1, 'student')", title: 'تصفح صفحات كتاب الاجتماعيات' },
      { icon: '🗺️', label: 'الخرائط والمخططات (14 لوحة)', onclick: 'openAllSocialDiagramsGallery()', title: 'فتح أطلس الخرائط والمخططات التفاعلية للاجتماعيات' },
      { icon: '💡', label: 'المصطلحات (13)', onclick: "selectCurriculumForStudy(9); switchTab('grammar'); setGrammarSubjectMode('social');", title: 'فتح بنك المصطلحات الجغرافية والتاريخية' },
      { icon: '📝', label: 'الامتحانات', onclick: "selectCurriculumForStudy(9); switchTab('exams'); setExamSubjectMode('soc');", title: 'فتح امتحانات الاجتماعيات' }
    ],
    metrics: [
      { label: 'الفصول المعتمدة', value: '6 فصول (بابان)' },
      { label: 'الدروس التفاعلية', value: '39 درساً شاملاً' },
      { label: 'المصطلحات والحلول', value: '164 سؤالاً • 13 مصطلحاً' },
      { label: 'الصفحات الأصلية', value: '140 صفحة مصورة' }
    ]
  },
  10: {
    icon: '🧪',
    shortName: 'الكيمياء',
    title: 'الكيمياء - الصف الثاني المتوسط',
    gradeBadge: 'الصف الثاني متوسط • 3 وحدات',
    metaBadge: '6 فصول • 21 درساً • 96 ص',
    coverSrc: './book_images/chemistry/page_1.webp',
    coverAlt: 'غلاف كتاب الكيمياء',
    coverPagesText: '96 صفحة أصلية',
    accent: '#059669',
    accentDark: '#064e3b',
    accentSoft: '#ecfdf5',
    accentBorder: '#a7f3d0',
    description: 'العناصر والترابط الكيميائي، المركبات الأيونية والتساهمية وقوى الجذب، الصيغ وموازنة المعادلات والتفاعلات، المحاليل والذوبان، الحوامض والقواعد، والدلائل ومقياس pH والأملاح مع 203 سؤالاً محلولاً و16 لوحة متجهة.',
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (203 سؤالاً)', onclick: 'openChemistryReviewsModal()', title: 'عرض حلول مراجعات فصول الكيمياء' },
      { icon: '📖', label: 'تصفح الكتاب (96 ص)', onclick: "openDigitalLibraryReader(10, 4, 'student')", title: 'تصفح صفحات كتاب الكيمياء' },
      { icon: '🎨', label: 'الرسوم العلمية (16 لوحة)', onclick: 'openAllChemistryDiagramsGallery()', title: 'فتح معرض الرسوم التوضيحية للكيمياء' },
      { icon: '💡', label: 'المفاهيم والقواعد (24)', onclick: "selectCurriculumForStudy(10); switchTab('grammar'); setGrammarSubjectMode('chem');", title: 'فتح بنك المفاهيم الكيميائية' },
      { icon: '📝', label: 'الامتحانات', onclick: "selectCurriculumForStudy(10); switchTab('exams'); setExamSubjectMode('chem');", title: 'فتح امتحانات الكيمياء' }
    ],
    metrics: [
      { label: 'الوحدات والفصول', value: '3 وحدات • 6 فصول' },
      { label: 'الدروس التفاعلية', value: '21 درساً شاملاً' },
      { label: 'الرسوم والقواعد', value: '16 لوحة • 24 قاعدة' },
      { label: 'الصفحات الأصلية', value: '96 صفحة مصورة' }
    ]
  },
  11: {
    icon: '🧬',
    shortName: 'علم الأحياء',
    title: 'علم الأحياء - الصف الثاني المتوسط',
    gradeBadge: 'الصف الثاني متوسط • 3 وحدات',
    metaBadge: '7 فصول • 21 درساً • 92 ص',
    coverSrc: './book_images/biology/page_1.webp',
    coverAlt: 'غلاف كتاب علم الأحياء',
    coverPagesText: '92 صفحة أصلية',
    accent: '#16a34a',
    accentDark: '#14532d',
    accentSoft: '#f0fdf4',
    accentBorder: '#86efac',
    description: 'علم التصنيف وممالك الكائنات الحية الخمس، الكائنات البسيطة (الطليعيات والفطريات)، المملكة النباتية، المملكة الحيوانية، والنظام البيئي ودورات العناصر والاستدامة مع 260 سؤالاً محلولاً و17 لوحة حيوية تشريحية متجهة.',
    actions: [
      { icon: '🎯', label: 'المراجعات والحلول (260 سؤالاً)', onclick: 'openBiologyReviewsModal()', title: 'عرض حلول مراجعات فصول علم الأحياء' },
      { icon: '📖', label: 'تصفح الكتاب (92 ص)', onclick: "openDigitalLibraryReader(11, 4, 'student')", title: 'تصفح صفحات كتاب علم الأحياء' },
      { icon: '🎨', label: 'الرسوم الحيوية (17 لوحة)', onclick: 'openAllBiologyDiagramsGallery()', title: 'فتح أطلس الرسوم الحيوية' },
      { icon: '💡', label: 'المفاهيم البيولوجية (28)', onclick: "selectCurriculumForStudy(11); switchTab('grammar'); setGrammarSubjectMode('bio');", title: 'فتح بنك المفاهيم البيولوجية' },
      { icon: '📝', label: 'الامتحانات', onclick: "selectCurriculumForStudy(11); switchTab('exams');", title: 'فتح امتحانات علم الأحياء' }
    ],
    metrics: [
      { label: 'الوحدات والفصول', value: '3 وحدات • 7 فصول' },
      { label: 'الدروس التفاعلية', value: '21 درساً شاملاً' },
      { label: 'الرسوم والمفاهيم', value: '17 لوحة • 28 مفهوماً' },
      { label: 'الصفحات الأصلية', value: '92 صفحة مصورة' }
    ]
  }
};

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
    <button type="button" class="unified-subject-close-btn" onclick="clearDashboardCurriculumSelection()" title="إغلاق معاينة المادة والعودة للوضع المحايد" aria-label="إغلاق معاينة المادة">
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
              <button type="button" class="btn unified-subject-primary-btn" onclick="openSubjectTab(${Number(curr.id)})">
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
      <button type="button" class="branch-pill-btn ${cfg.activePartNum === 1 ? 'active-branch' : ''}" onclick="selectCurriculumInDashboard(4)">
        <span>📙</span> <strong>الجزء الأول</strong> ${cfg.activePartNum === 1 ? '✓' : ''}
      </button>
      <button type="button" class="branch-pill-btn ${cfg.activePartNum === 2 ? 'active-branch' : ''}" onclick="selectCurriculumInDashboard(5)">
        <span>📗</span> <strong>الجزء الثاني</strong> ${cfg.activePartNum === 2 ? '✓' : ''}
      </button>
    </div>
  ` : '';

  const secondaryActionsHtml = cfg.actions.map(act => `
    <button type="button" class="btn btn-secondary btn-sm unified-subject-secondary-btn" onclick="${act.onclick}" title="${escapeHtml(act.title || act.label)}">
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
          <span class="unified-badge-official">✅ المنهج الوزاري المعتمد • مكتمل 100%</span>
          <span class="unified-badge-grade">${escapeHtml(cfg.gradeBadge)}</span>
          <span class="unified-badge-meta">${escapeHtml(cfg.metaBadge)}</span>
        </div>
        <div class="unified-subject-header-controls">
          ${arabicSwitcherHtml}
          ${closePreviewBtnHtml}
        </div>
      </div>

      <div class="unified-subject-body">
        <div class="book-cover-clickable unified-subject-cover" role="button" tabindex="0" onclick="openDigitalLibraryReader(${Number(curr.id)}, 1, 'student')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openDigitalLibraryReader(${Number(curr.id)}, 1, 'student');}" title="انقر لتصفح ${escapeHtml(cfg.title)}" aria-label="تصفح ${escapeHtml(cfg.title)}">
          <img src="${cfg.coverSrc}" alt="${escapeHtml(cfg.coverAlt)}" onerror="this.style.display='none';">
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
            <button type="button" class="btn unified-subject-primary-btn" onclick="openSubjectTab(${Number(curr.id)})">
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
  const sLower = (curr.subject || '').toLowerCase() + ' ' + (curr.name || '').toLowerCase();
  let icon = '📘';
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

  const currIdNum = Number(curr.id);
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
  if (voiceStudioBtn) {
    voiceStudioBtn.style.display = (currIdNum === 3) ? 'inline-flex' : 'none';
  }
  if (focusedVoiceStudioBtn) {
    focusedVoiceStudioBtn.style.display = (currIdNum === 3) ? 'inline-flex' : 'none';
  }
  const audioBar = document.getElementById('audioPlayerBar');
  if (audioBar) {
    audioBar.style.display = (currIdNum === 3) ? 'flex' : 'none';
  }

  // الامتحانات
  const examsTitle = document.getElementById('examsActiveSubjectTitle');
  const examsIcon = document.getElementById('examsActiveSubjectIcon');
  if (examsTitle) examsTitle.innerText = titleText;
  if (examsIcon) examsIcon.innerText = icon;

  const examsVoiceStudioBtn = document.getElementById('examsVoiceStudioBtn');
  const examsFocusedVoiceBtn = document.getElementById('examsFocusedVoiceStudioBtn');
  if (examsVoiceStudioBtn) {
    examsVoiceStudioBtn.style.display = (currIdNum === 3) ? 'inline-flex' : 'none';
  }
  if (examsFocusedVoiceBtn) {
    examsFocusedVoiceBtn.style.display = (currIdNum === 3) ? 'inline-flex' : 'none';
  }
}

// =========================================================================
// بوابات العرض الصورية والحركة الموجية وشريط المتابعة وأدوات التركيز (v6.1.0)
// =========================================================================

const PORTAL_GRAMMAR_CARDS = [
  { mode: 'en', currId: 3, icon: '📘', title: 'اللغة الإنجليزية', badge: '43 قاعدة', meta: 'الأزمنة والوظائف اللغوية', accent: '#4f46e5', soft: '#eef2ff' },
  { mode: 'ar', currId: 4, icon: '📚', title: 'اللغة العربية', badge: '18 قاعدة', meta: 'النحو والصرف والإملاء (الجزآن)', accent: '#059669', soft: '#ecfdf5' },
  { mode: 'is', currId: 6, icon: '🕌', title: 'التربية الإسلامية', badge: '15 حكماً', meta: 'التلاوة والعقيدة والفقه والآداب', accent: '#0d9488', soft: '#f0fdfa' },
  { mode: 'phy', currId: 7, icon: '⚛️', title: 'الفيزياء', badge: '18 قانوناً', meta: 'الحركة، الشغل، الآلات، الصوت والضوء', accent: '#0284c7', soft: '#f0f9ff' },
  { mode: 'math', currId: 8, icon: '📐', title: 'الرياضيات', badge: '22 نظرية', meta: 'الجبر، الهندسة، الإحداثيات، الإحصاء', accent: '#7e22ce', soft: '#faf5ff' },
  { mode: 'social', currId: 9, icon: '🌍', title: 'الاجتماعيات', badge: '13 مفهوماً', meta: 'الجغرافية الطبيعية والسيرة النبوية', accent: '#b45309', soft: '#fffbeb' },
  { mode: 'chem', currId: 10, icon: '🧪', title: 'الكيمياء', badge: '24 مفهوماً', meta: 'الروابط، المعادلات، المحاليل، الحوامض', accent: '#059669', soft: '#ecfdf5' },
  { mode: 'bio', currId: 11, icon: '🧬', title: 'علم الأحياء', badge: '28 مفهوماً', meta: 'التصنيف والممالك والتوازن البيئي', accent: '#16a34a', soft: '#f0fdf4' }
];

const PORTAL_EXAMS_CARDS = [
  { mode: 'en', currId: 3, icon: '📘', title: 'اللغة الإنجليزية', badge: '5 نماذج', meta: 'وزاري وفصلي + اختبار تفاعلي', accent: '#4f46e5', soft: '#eef2ff' },
  { mode: 'ar', currId: 4, icon: '📚', title: 'اللغة العربية', badge: '4 نماذج', meta: 'القواعد والمطالعة والإملاء', accent: '#059669', soft: '#ecfdf5' },
  { mode: 'is', currId: 6, icon: '🕌', title: 'التربية الإسلامية', badge: '4 نماذج', meta: 'القرآن والحديث والفقه والسيرة', accent: '#0d9488', soft: '#f0fdfa' },
  { mode: 'phy', currId: 7, icon: '⚛️', title: 'الفيزياء', badge: '5 نماذج', meta: 'مسائل وتعاليل وقوانين الحركة والضوء', accent: '#0284c7', soft: '#f0f9ff' },
  { mode: 'math', currId: 8, icon: '📐', title: 'الرياضيات', badge: 'نموذجان', meta: 'وزاري وفصلي + مسائل شاملة', accent: '#7e22ce', soft: '#faf5ff' },
  { mode: 'soc', currId: 9, icon: '🌍', title: 'الاجتماعيات', badge: 'نموذجان', meta: 'الجغرافية والتاريخ والسيرة النبوية', accent: '#b45309', soft: '#fffbeb' },
  { mode: 'chem', currId: 10, icon: '🧪', title: 'الكيمياء', badge: 'نموذجان', meta: 'المعادلات والروابط والمحاليل', accent: '#059669', soft: '#ecfdf5' },
  { mode: 'bio', currId: 11, icon: '🧬', title: 'علم الأحياء', badge: 'نموذجان', meta: 'التصنيف والممالك والبيئة', accent: '#16a34a', soft: '#f0fdf4' }
];

const PORTAL_BOOK_IDS = [3, 4, 5, 6, 7, 8, 9, 10, 11];

function clearLastResumeState() {
  try {
    localStorage.removeItem(LAST_RESUME_STORAGE_KEY);
  } catch (_) {}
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
    const payload = {
      currId: Number(info.currId),
      lessonId: info.lessonId ? Number(info.lessonId) : null,
      lessonTitle: String(info.lessonTitle || ''),
      unitTitle: String(info.unitTitle || ''),
      ts: Date.now()
    };
    localStorage.setItem(LAST_RESUME_STORAGE_KEY, JSON.stringify(payload));
  } catch (_) {}
}

function getLastResumeState() {
  try {
    const raw = localStorage.getItem(LAST_RESUME_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.currId) return null;
    return parsed;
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
  const lessonPart = last.lessonTitle ? ` — ${escapeHtml(last.lessonTitle)}` : '';

  strip.classList.remove('hidden');
  strip.innerHTML = `
    <div class="resume-strip-info">
      <span class="resume-strip-pill">🔔 هل تريد العودة؟</span>
      <span class="resume-strip-label">هل تريد العودة إلى آخر درس توقفت عنده؟ (${subjIcon} <strong>${escapeHtml(subjName)}</strong>${lessonPart})</span>
    </div>
    <div class="resume-strip-actions">
      <button type="button" class="btn btn-primary btn-sm resume-strip-btn" onclick="resumeLastStudyPosition()">
        <span>✓ نعم، العودة للدرس</span>
      </button>
      <button type="button" class="btn btn-secondary btn-sm resume-strip-dismiss-btn" onclick="dismissLastResumePrompt()" title="إنهاء التنبيه والبقاء في وضع الاستعداد">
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
  if (!stage || !wavePanel || !waveGrid) return;

  const portalMetaMap = (window.NavManager && window.NavManager.PORTAL_CONFIG) ? window.NavManager.PORTAL_CONFIG : {};
  const isExpanded = Boolean(activePortalId && portalMetaMap[activePortalId]);

  stage.setAttribute('data-stage-mode', isExpanded ? 'expanded' : 'home');
  if (homeHeader) homeHeader.classList.toggle('hidden', isExpanded);
  if (statsSection) statsSection.classList.toggle('hidden', isExpanded);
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

  if (!isExpanded) {
    wavePanel.classList.add('hidden');
    waveGrid.innerHTML = '';
    return;
  }

  const portalMeta = portalMetaMap[activePortalId];
  if (panelTitle) panelTitle.innerText = `${portalMeta.icon} ${portalMeta.title}`;
  if (panelSub) panelSub.innerText = portalMeta.instruction;

  const remembered = (window.NavManager && typeof window.NavManager.getRememberedSubject === 'function')
    ? window.NavManager.getRememberedSubject(activePortalId)
    : null;

  let cardsHtml = '';

  if (activePortalId === 'study') {
    const customCurrs = (appData.curriculums || []).filter(c =>
      c && typeof BUILTIN_CURRICULUM_IDS !== 'undefined' && !BUILTIN_CURRICULUM_IDS.has(Number(c.id)) && Number(c.id) !== 1
    );
    const items = PORTAL_BOOK_IDS.map(id => {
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
        <button type="button" class="portal-wave-card ${isLast ? 'is-last-visited' : ''}" style="--wave-i: ${idx}; --wave-accent: ${item.accent}; --wave-soft: ${item.soft};" onclick="selectSubjectFromPortal('study', ${item.id})">
          <div class="portal-wave-card-thumb">
            ${item.coverSrc ? `<img src="${item.coverSrc}" alt="${escapeHtml(item.title)}" loading="lazy" onerror="this.style.display='none';">` : `<span>${item.icon}</span>`}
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
    cardsHtml = PORTAL_GRAMMAR_CARDS.map((item, idx) => {
      const isLast = remembered === item.mode;
      return `
        <button type="button" class="portal-wave-card ${isLast ? 'is-last-visited' : ''}" style="--wave-i: ${idx}; --wave-accent: ${item.accent}; --wave-soft: ${item.soft};" onclick="selectSubjectFromPortal('grammar', '${item.mode}')">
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
    cardsHtml = PORTAL_EXAMS_CARDS.map((item, idx) => {
      const isLast = remembered === item.mode;
      return `
        <button type="button" class="portal-wave-card ${isLast ? 'is-last-visited' : ''}" style="--wave-i: ${idx}; --wave-accent: ${item.accent}; --wave-soft: ${item.soft};" onclick="selectSubjectFromPortal('exams', '${item.mode}')">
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
    cardsHtml = PORTAL_BOOK_IDS.map((id, idx) => {
      const cfg = SUBJECT_SHOWCASE_CONFIG[id];
      const isLast = Number(remembered) === id;
      const defaultPage = (id === 3 || id === 6 || id === 8 || id === 9 || id === 11) ? 4 : (id === 7 || id === 10 ? 5 : 1);
      const isEng = (id === 3);
      return `
        <div class="portal-wave-card portal-wave-library-card ${isLast ? 'is-last-visited' : ''}" role="button" tabindex="0" style="--wave-i: ${idx}; --wave-accent: ${cfg.accent}; --wave-soft: ${cfg.accentSoft};" onclick="selectLibraryBookFromPortal(${id}, ${defaultPage}, 'student')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectLibraryBookFromPortal(${id}, ${defaultPage}, 'student');}">
          <div class="portal-wave-card-thumb">
            <img src="${cfg.coverSrc}" alt="${escapeHtml(cfg.coverAlt)}" loading="lazy" onerror="this.style.display='none';">
          </div>
          <div class="portal-wave-card-body">
            <div class="portal-wave-card-top">
              <strong>${cfg.icon} ${escapeHtml(cfg.shortName)}</strong>
              ${isLast ? '<span class="wave-last-pill">آخر كتاب</span>' : `<span class="wave-meta-pill">${escapeHtml(cfg.coverPagesText)}</span>`}
            </div>
            <div class="portal-wave-card-sub">${isEng ? 'كتاب الطالب (SB) وكراس النشاط (AB)' : 'تصفح صفحات الكتاب الأصلية بالصوت والتكبير'}</div>
            ${isEng ? `
              <div class="wave-lib-subbtns">
                <button type="button" class="wave-lib-pill" onclick="event.stopPropagation(); selectLibraryBookFromPortal(3, 4, 'student')">📖 الطالب SB</button>
                <button type="button" class="wave-lib-pill" onclick="event.stopPropagation(); selectLibraryBookFromPortal(3, 4, 'activity')">📝 الكراس AB</button>
              </div>
            ` : ''}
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
    a && a.onclick && !a.onclick.includes("switchTab('grammar')") && !a.onclick.includes("switchTab('exams')")
  );
  strip.innerHTML = relevant.map(act => `
    <button type="button" class="btn btn-ghost btn-sm study-tool-pill" onclick="${act.onclick}" title="${escapeHtml(act.title || act.label)}">
      <span>${act.icon}</span>
      <span>${escapeHtml(act.label)}</span>
    </button>
  `).join('');
}
