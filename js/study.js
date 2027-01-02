// =========================================================================
// قاعة المذاكرة، عارض الدروس، المعرض البصري، والمكتبة الرقمية
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

function populateStudyCurriculumSelect() {
  const select = document.getElementById('studyCurrSelect');
  if (!select) return;
  select.innerHTML = '';
  const currs = (appData.curriculums || []).filter(c => 
    c && c.id !== 1 && 
    !(c.name && (c.name.includes('دليل وثيقة') || c.name.includes('وثيقة النظام'))) && 
    !(c.subject && (c.subject.includes('هندسة النظم') || c.subject.includes('وثيقة')))
  );

  const activeGradeId = (typeof GradeRegistry !== 'undefined' && typeof GradeRegistry.getActiveId === 'function')
    ? GradeRegistry.getActiveId()
    : 'g8';
  const registry = (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.forGrade === 'function')
    ? SubjectRegistry.forGrade(activeGradeId)
    : (typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : []);
  let arabicGroupEl = null;

  registry.forEach((s) => {
    const found = currs.find(c => Number(c.id) === s.id);
    if (!found) return;

    const opt = document.createElement('option');
    opt.value = s.id;
    opt.innerText = s.studyOptionLabel || `${s.icon} ${s.shortName}`;
    if (Number(appData.currentCurriculumId) === s.id) opt.selected = true;

    if (s.isArabic) {
      if (!arabicGroupEl) {
        arabicGroupEl = document.createElement('optgroup');
        arabicGroupEl.label = '📚 اللغة العربية';
        select.appendChild(arabicGroupEl);
      }
      arabicGroupEl.appendChild(opt);
    } else {
      select.appendChild(opt);
    }
  });

  // أي مناهج مخصصة أخرى
  currs.filter(c => !BUILTIN_CURRICULUM_IDS.has(Number(c.id))).forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.innerText = c.name;
    if (Number(c.id) === Number(appData.currentCurriculumId)) opt.selected = true;
    select.appendChild(opt);
  });
}

function syncStudySubjectContextBar(currId) {
  const idNum = Number(currId !== undefined ? currId : appData.currentCurriculumId) || 3;
  const activeCurrObj = (appData.curriculums || []).find(c => Number(c.id) === idNum)
    || (typeof BUILTIN_CURRICULA_META !== 'undefined' ? BUILTIN_CURRICULA_META.find(c => Number(c.id) === idNum) : null);
  if (activeCurrObj && typeof updateGlobalSubjectContextBars === 'function') {
    updateGlobalSubjectContextBars(activeCurrObj);
  }
}

let studyTreeSearchQuery = '';
let studyEnglishBookFilter = 'all';

function parseCurriculumPageQuery(rawQuery, currId, englishFilter = 'all') {
  if (typeof parseBookPageSearchQuery === 'function') {
    return parseBookPageSearchQuery(rawQuery, currId, englishFilter);
  }
  return null;
}

function onStudyTreeSearchInput(val) {
  studyTreeSearchQuery = String(val || '');
  const clearBtn = document.getElementById('studyTreeSearchClearBtn');
  if (clearBtn) clearBtn.classList.toggle('hidden', !studyTreeSearchQuery);
  applyStudyTreeFilter();
}

function clearStudyTreeSearch() {
  studyTreeSearchQuery = '';
  const input = document.getElementById('studyTreeSearchInput');
  const clearBtn = document.getElementById('studyTreeSearchClearBtn');
  if (input) {
    input.value = '';
    input.focus();
  }
  if (clearBtn) clearBtn.classList.add('hidden');
  applyStudyTreeFilter();
}

function setStudyEnglishBookFilter(mode) {
  studyEnglishBookFilter = (mode === 'student' || mode === 'activity') ? mode : 'all';
  document.querySelectorAll('#studyEnglishBookFilter .study-en-filter-btn').forEach(btn => {
    const active = btn.getAttribute('data-book-filter') === studyEnglishBookFilter;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  applyStudyTreeFilter();
}

function syncStudyTreeSearchControls(currId) {
  const hasDual = (typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(currId) : (Number(currId) === 3);
  const isEn = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(currId) : (Number(currId) === 3);
  const enBar = document.getElementById('studyEnglishBookFilter');
  if (enBar) {
    enBar.style.display = hasDual ? 'flex' : 'none';
    enBar.querySelectorAll('.study-en-filter-btn').forEach(btn => {
      const bf = btn.getAttribute('data-book-filter');
      if (bf === 'student') btn.textContent = isEn ? '📖 الطالب' : '📖 التلميذ';
      else if (bf === 'activity') btn.textContent = isEn ? '📝 النشاط' : '📝 التمرينات';
      const active = bf === (hasDual ? studyEnglishBookFilter : 'all');
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }
  const input = document.getElementById('studyTreeSearchInput');
  if (input) {
    if (input.value !== studyTreeSearchQuery) input.value = studyTreeSearchQuery;
    input.placeholder = isEn
      ? 'ابحث بدرس أو صفحة (12 / طالب 12 / نشاط 12)...'
      : hasDual
        ? 'ابحث بدرس أو صفحة (12 / تلميذ 12 / تمرينات 12)...'
        : 'ابحث بدرس أو فصل أو صفحة...';
  }
  const clearBtn = document.getElementById('studyTreeSearchClearBtn');
  if (clearBtn) clearBtn.classList.toggle('hidden', !studyTreeSearchQuery);
}

function applyStudyTreeFilter() {
  const treeContainer = document.getElementById('chaptersTreeContainer');
  if (!treeContainer) return;

  const currId = Number(appData.currentCurriculumId) || 3;
  const hasDual = (typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(currId) : (currId === 3);
  const labels = (typeof getBookLabelsForCurriculum === 'function')
    ? getBookLabelsForCurriculum(currId)
    : {
        hasDual,
        isEnglish: currId === 3,
        studentShort: hasDual ? 'كتاب الطالب' : 'الكتاب',
        activityShort: hasDual ? 'كتاب النشاط' : ''
      };
  const rawQ = studyTreeSearchQuery.trim();
  const pageInfo = parseCurriculumPageQuery(rawQ, currId, studyEnglishBookFilter);
  const quickBar = document.getElementById('studyQuickJumpBar');
  const statusEl = document.getElementById('studyTreeFilterStatus');

  const resolvedQueryBook = pageInfo
    ? (hasDual ? (pageInfo.bookType || 'all') : 'student')
    : 'all';
  const queryMaxBound = (pageInfo && typeof getCurriculumPageBounds === 'function')
    ? getCurriculumPageBounds(currId, resolvedQueryBook)
    : null;
  const isPageOutOfRange = Boolean(
    pageInfo && queryMaxBound !== null && ((queryMaxBound === 0 && resolvedQueryBook === 'activity') || (queryMaxBound > 0 && pageInfo.pageNum > queryMaxBound))
  );

  const groups = treeContainer.querySelectorAll('.chapter-group');
  let visibleLessons = 0;
  let visibleChapters = 0;
  let firstVisibleItem = null;
  let firstSbMatchItem = null;
  let firstAbMatchItem = null;
  const hasActiveFilter = Boolean(rawQ) || (hasDual && studyEnglishBookFilter !== 'all');
  const normRawQ = normalizeArabicSearchText(rawQ);
  const isChapterPhraseQ = /^(?:الفصل|الوحده|الباب|unit|chapter|ch)\s+\S+/i.test(normRawQ);
  const arabicOrdinals = {
    '1': 'الاول', '2': 'الثاني', '3': 'الثالث', '4': 'الرابع', '5': 'الخامس',
    '6': 'السادس', '7': 'السابع', '8': 'الثامن', '9': 'التاسع', '10': 'العاشر'
  };
  const ordinalToDigit = Object.fromEntries(Object.entries(arabicOrdinals).map(([k, v]) => [v, k]));
  let altChapPhrase = '';
  if (isChapterPhraseQ) {
    const ordM = normRawQ.match(/^((?:الفصل|الوحده|الباب)\s+)(\d+)$/);
    const revM = normRawQ.match(/^((?:الفصل|الوحده|الباب)\s+)(\S+)$/);
    if (ordM && arabicOrdinals[ordM[2]]) {
      altChapPhrase = ordM[1] + arabicOrdinals[ordM[2]];
    } else if (revM && ordinalToDigit[revM[2]]) {
      altChapPhrase = revM[1] + ordinalToDigit[revM[2]];
    }
  }

  function matchPageList(listArr, hasExplicit, p) {
    if (!Array.isArray(listArr) || listArr.length === 0) return false;
    if (listArr.includes(p)) return true;
    if (!hasExplicit && typeof isPageInInferredRange === 'function') {
      return isPageInInferredRange(listArr, p, 4);
    }
    return false;
  }

  groups.forEach(group => {
    const chapText = group.getAttribute('data-chap-search') || '';
    const normChap = normalizeArabicSearchText(chapText);
    const chapMatchedByText = Boolean(
      rawQ && !pageInfo && (
        isChapterPhraseQ
          ? (normChap.includes(normRawQ) || (altChapPhrase && normChap.includes(altChapPhrase)))
          : matchesNormalizedQuery(chapText, rawQ)
      )
    );
    const items = group.querySelectorAll('.tree-item');
    let groupMatches = 0;

    items.forEach(item => {
      const sbNums = (item.getAttribute('data-sb-pages') || '').split(',').filter(Boolean).map(Number).filter(n => Number.isInteger(n) && n >= 1);
      const abNums = (item.getAttribute('data-ab-pages') || '').split(',').filter(Boolean).map(Number).filter(n => Number.isInteger(n) && n >= 1);
      const hasExplicit = item.getAttribute('data-has-explicit-pages') === '1';
      const itemSearch = item.getAttribute('data-search-text') || '';

      let matchesBookType = true;
      if (hasDual && studyEnglishBookFilter === 'student') {
        matchesBookType = sbNums.length > 0;
      } else if (hasDual && studyEnglishBookFilter === 'activity') {
        matchesBookType = abNums.length > 0;
      }

      const sbMatchedPage = (pageInfo && !isPageOutOfRange)
        ? matchPageList(sbNums, hasExplicit, pageInfo.pageNum)
        : false;
      const abMatchedPage = (hasDual && pageInfo && !isPageOutOfRange)
        ? matchPageList(abNums, hasExplicit, pageInfo.pageNum)
        : false;

      let matchesQuery = true;
      if (pageInfo) {
        if (isPageOutOfRange) {
          matchesQuery = false;
        } else if (hasDual) {
          if (pageInfo.bookType === 'student') {
            matchesQuery = sbMatchedPage;
          } else if (pageInfo.bookType === 'activity') {
            matchesQuery = abMatchedPage;
          } else {
            matchesQuery = sbMatchedPage || abMatchedPage;
          }
        } else {
          matchesQuery = sbMatchedPage;
        }
      } else if (rawQ) {
        if (isChapterPhraseQ) {
          const normItem = normalizeArabicSearchText(itemSearch);
          matchesQuery = chapMatchedByText || normItem.includes(normRawQ) || (altChapPhrase && normItem.includes(altChapPhrase));
        } else {
          matchesQuery = chapMatchedByText || matchesNormalizedQuery(itemSearch, rawQ);
        }
      }

      // إبراز شارة الكتاب المطابقة داخل شجرة الدروس عند البحث برقم صفحة
      item.querySelectorAll('.tree-page-pill').forEach(pill => {
        const pBook = pill.getAttribute('data-pill-book');
        const pNums = (pill.getAttribute('data-pill-pages') || '').split(',').filter(Boolean).map(Number).filter(n => Number.isInteger(n) && n >= 1);
        let isMatch = false;
        if (pageInfo && !isPageOutOfRange) {
          if (pBook === 'student' && pageInfo.bookType !== 'activity') {
            isMatch = matchPageList(pNums, hasExplicit, pageInfo.pageNum);
          } else if (pBook === 'activity' && pageInfo.bookType !== 'student') {
            isMatch = matchPageList(pNums, hasExplicit, pageInfo.pageNum);
          }
        }
        pill.classList.toggle('is-page-match', isMatch);
      });

      const showItem = matchesBookType && matchesQuery;
      item.style.display = showItem ? '' : 'none';
      if (showItem) {
        groupMatches++;
        if (!firstVisibleItem) firstVisibleItem = item;
        if (hasDual && pageInfo) {
          if (sbMatchedPage && !firstSbMatchItem && pageInfo.bookType !== 'activity') firstSbMatchItem = item;
          if (abMatchedPage && !firstAbMatchItem && pageInfo.bookType !== 'student') firstAbMatchItem = item;
        }
      }
    });

    const showGroup = groupMatches > 0;
    group.style.display = showGroup ? '' : 'none';
    if (showGroup) {
      visibleChapters++;
      visibleLessons += groupMatches;
    }
  });

  if (quickBar) {
    if (isPageOutOfRange) {
      quickBar.innerHTML = '';
      quickBar.classList.add('hidden');
    } else if (pageInfo && firstVisibleItem) {
      if (hasDual) {
        const jumpRows = [];
        if (firstSbMatchItem && pageInfo.bookType !== 'activity') {
          const sbLesId = firstSbMatchItem.getAttribute('data-lesson-id') || '';
          const sbTitle = firstSbMatchItem.getAttribute('data-lesson-title') || 'الدرس المطابق';
          jumpRows.push(`
            <div class="study-quick-jump-row">
              <button type="button" class="study-quick-jump-btn sb" data-action="jump-study-tree-lesson" data-lesson-id="${escapeForAttribute(sbLesId)}" data-book-type="student" data-page="${pageInfo.pageNum}">📖 ${escapeHtml(labels.studentShort)} ص ${pageInfo.pageNum}: ${escapeHtml(sbTitle)}</button>
              <button type="button" class="study-quick-jump-img-btn sb" data-action="open-book-page-modal" data-page="${pageInfo.pageNum}" data-title="${escapeForAttribute(sbTitle)}" data-book-type="student" data-curr-id="${currId}" title="فتح صورة صفحة ${escapeForAttribute(labels.studentShort)} (${pageInfo.pageNum})" aria-label="فتح صورة صفحة ${escapeForAttribute(labels.studentShort)}">🖼️</button>
            </div>
          `);
        }
        if (firstAbMatchItem && pageInfo.bookType !== 'student') {
          const abLesId = firstAbMatchItem.getAttribute('data-lesson-id') || '';
          const abTitle = firstAbMatchItem.getAttribute('data-lesson-title') || 'الدرس المطابق';
          jumpRows.push(`
            <div class="study-quick-jump-row">
              <button type="button" class="study-quick-jump-btn ab" data-action="jump-study-tree-lesson" data-lesson-id="${escapeForAttribute(abLesId)}" data-book-type="activity" data-page="${pageInfo.pageNum}">📝 ${escapeHtml(labels.activityShort)} ص ${pageInfo.pageNum}: ${escapeHtml(abTitle)}</button>
              <button type="button" class="study-quick-jump-img-btn ab" data-action="open-book-page-modal" data-page="${pageInfo.pageNum}" data-title="${escapeForAttribute(abTitle)}" data-book-type="activity" data-curr-id="${currId}" title="فتح صورة صفحة ${escapeForAttribute(labels.activityShort)} (${pageInfo.pageNum})" aria-label="فتح صورة صفحة ${escapeForAttribute(labels.activityShort)}">🖼️</button>
            </div>
          `);
        }
        if (jumpRows.length > 0) {
          quickBar.innerHTML = jumpRows.join('');
          quickBar.classList.remove('hidden');
        } else {
          const targetLesId = firstVisibleItem.getAttribute('data-lesson-id') || '';
          const targetTitle = firstVisibleItem.getAttribute('data-lesson-title') || 'الدرس المطابق في النظام';
          quickBar.innerHTML = `<button type="button" class="study-quick-jump-btn sb" data-action="jump-study-tree-lesson" data-lesson-id="${escapeForAttribute(targetLesId)}">📖 فتح الدرس والشرح في النظام: ${escapeHtml(targetTitle)}</button>`;
          quickBar.classList.remove('hidden');
        }
      } else {
        const targetLesId = firstVisibleItem.getAttribute('data-lesson-id') || '';
        const targetTitle = firstVisibleItem.getAttribute('data-lesson-title') || 'الدرس المطابق في النظام';
        quickBar.innerHTML = `<button type="button" class="study-quick-jump-btn sb" data-action="jump-study-tree-lesson" data-lesson-id="${escapeForAttribute(targetLesId)}" data-book-type="student" data-page="${pageInfo.pageNum}">📖 فتح الدرس والشرح في النظام: ${escapeHtml(targetTitle)}</button>`;
        quickBar.classList.remove('hidden');
      }
    } else if (pageInfo && !firstVisibleItem) {
      const allItems = Array.from(treeContainer.querySelectorAll('.tree-item'));
      let fallbackItem = null;
      let bestDist = Infinity;
      const pageAttr = pageInfo.bookType === 'activity' ? 'data-ab-pages' : 'data-sb-pages';
      allItems.forEach(it => {
        const rawNums = (it.getAttribute(pageAttr) || '')
          .split(',').map(Number).filter(n => !Number.isNaN(n) && n > 0);
        rawNums.forEach(p => {
          const dist = Math.abs(p - pageInfo.pageNum);
          if (dist < bestDist) {
            bestDist = dist;
            fallbackItem = it;
          }
        });
      });
      if (fallbackItem) {
        const fbId = fallbackItem.getAttribute('data-lesson-id') || '';
        const fbTitle = fallbackItem.getAttribute('data-lesson-title') || 'أول درس في المنهج';
        const fbBook = pageInfo.bookType === 'activity' ? 'activity' : 'student';
        quickBar.innerHTML = `<button type="button" class="study-quick-jump-btn ${fbBook === 'activity' ? 'ab' : 'sb'}" data-action="jump-study-tree-lesson" data-lesson-id="${escapeForAttribute(fbId)}" data-book-type="${fbBook}" data-page="${pageInfo.pageNum}">🧭 الانتقال إلى أقرب درس في الكتاب: ${escapeHtml(fbTitle)}</button>`;
        quickBar.classList.remove('hidden');
      } else {
        quickBar.innerHTML = '';
        quickBar.classList.add('hidden');
      }
    } else {
      quickBar.innerHTML = '';
      quickBar.classList.add('hidden');
    }
  }

  if (quickBar && pageInfo && !isPageOutOfRange) {
    const links = ['student', 'activity'].map(bookType => {
      if (pageInfo.bookType !== 'all' && pageInfo.bookType !== bookType) return '';
      if (quickBar.querySelector('[data-action="open-book-page-modal"][data-book-type="' + bookType + '"]')) return '';
      return bookPageLinks(currId, { ...pageInfo, bookType });
    }).join('');
    if (links) {
      quickBar.insertAdjacentHTML('afterbegin', `<div class="book-page-links">${links}</div>`);
      quickBar.classList.remove('hidden');
    }
  }

  const oldEmpty = treeContainer.querySelector('.study-tree-empty-msg');
  if (oldEmpty) oldEmpty.remove();

  if (groups.length > 0 && visibleLessons === 0) {
    const emptyEl = document.createElement('div');
    emptyEl.className = 'study-tree-empty-msg';
    if (isPageOutOfRange) {
      emptyEl.innerHTML = queryMaxBound > 0
        ? `الصفحة <strong>${pageInfo.pageNum}</strong> خارج نطاق الكتاب (1–${queryMaxBound}).`
        : `هذا المنهج لا يضم كتاب نشاط / تمرينات.`;
    } else if (pageInfo) {
      emptyEl.innerHTML = `لا يوجد درس مرتبط مباشرة بالرقم <strong>${pageInfo.pageNum}</strong> في الفهرس؛ جرّب البحث باسم الدرس.`;
    } else {
      emptyEl.innerHTML = `لم يُعثر على فصول أو دروس مطابقة لـ «${escapeHtml(rawQ)}».`;
    }
    treeContainer.appendChild(emptyEl);
  }

  if (statusEl) {
    if (hasActiveFilter && groups.length > 0) {
      statusEl.innerText = `النتائج المطابقة: ${visibleLessons} درساً في ${visibleChapters} فصول/وحدات`;
      statusEl.classList.remove('hidden');
    } else {
      statusEl.innerText = '';
      statusEl.classList.add('hidden');
    }
  }
}

function jumpToStudyTreeLesson(lessonId, bookType = null, targetPage = null) {
  const treeContainer = document.getElementById('chaptersTreeContainer');
  if (!treeContainer) return;
  const targetBtn = Array.from(treeContainer.querySelectorAll('.tree-item'))
    .find(el => String(el.getAttribute('data-lesson-id')) === String(lessonId));
  if (targetBtn) {
    if (bookType || targetPage) {
      window._pendingSearchHighlight = {
        lessonId,
        bookType: bookType || 'student',
        targetPage: targetPage || null
      };
    }
    targetBtn.click();
  }
}

function onCurriculumSelectChange(currId, skipRender = false) {
  const idNum = Number(currId);
  appData.currentCurriculumId = idNum;
  appData.currentLessonId = null;
  studyTreeSearchQuery = '';
  studyEnglishBookFilter = 'all';
  saveData();
  if (idNum === 11) currentCurriculumViewTab = 11;
  else if (idNum === 10) currentCurriculumViewTab = 10;
  else if (idNum === 9) currentCurriculumViewTab = 9;
  else if (idNum === 8) currentCurriculumViewTab = 8;
  else if (idNum === 7) currentCurriculumViewTab = 7;
  else if (idNum === 6) currentCurriculumViewTab = 6;
  else if (idNum === 4 || idNum === 5) currentCurriculumViewTab = 'arabic';
  else if (idNum === 3) currentCurriculumViewTab = 3;
  renderDashboardCurriculaQuickBar();
  renderCurriculaTabsNav();
  syncStudySubjectContextBar(idNum);
  if (typeof renderStudySubjectTools === 'function') {
    renderStudySubjectTools(idNum);
  }
  if (!skipRender) {
    if (window.NavManager && !window.NavManager.isApplyingRoute && window.NavManager.state.view === 'study') {
      window.NavManager.navigate({ view: 'study', subjectId: idNum });
    } else {
      renderStudyView();
    }
  }
}

function selectCurriculumForStudy(currId) {
  const idNum = Number(currId) || 3;
  onCurriculumSelectChange(idNum, true);
  if (window.NavManager && !window.NavManager.isApplyingRoute) {
    window.NavManager.navigate({ view: 'study', subjectId: idNum });
  } else {
    switchTab('study');
  }
}

function openSubjectTab(currId = 3) {
  selectCurriculumForStudy(currId);
}

function scrollToStudyContent() {
  const el = document.getElementById('lessonChunksContainerWrapper') || document.querySelector('.study-layout');
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

let studyRenderToken = 0;

// عرض شاشة المذاكرة المتكاملة
async function renderStudyView() {
  const reqToken = ++studyRenderToken;
  audioPlayer.stop();
  // تُعاد كتابة الحاوية بعد هذا، فيبطل سياق الخطوات ومراقبوه قبلها
  if (window.LessonSteps) window.LessonSteps.reset();
  populateStudyCurriculumSelect();
  const currId = Number(appData.currentCurriculumId) || 3;
  syncStudySubjectContextBar(currId);
  const isEnglish = isEnglishCurriculum(currId);
  const useSciMathFmt = (typeof isScientificFormulaCurriculum === 'function')
    ? isScientificFormulaCurriculum(currId)
    : (currId === 7 || currId === 8 || currId === 10 || currId === 11);

  // إظهار أو إخفاء شريط القارئ الصوتي وشاشة التتبع الصوتي المباشر (حصراً لمنهج اللغة الإنجليزية)
  const audioBar = document.getElementById('audioPlayerBar');
  const teleprompterBox = document.getElementById('liveTeleprompterBox');
  if (audioBar) {
    audioBar.style.display = isEnglish ? 'flex' : 'none';
  }
  if (teleprompterBox && !isEnglish) {
    teleprompterBox.style.display = 'none';
  }

  const treeContainer = document.getElementById('chaptersTreeContainer');
  const chunksContainer = document.getElementById('lessonChunksContainer');

  let chapters = [];

  // 1. محاولة جلب الفصول من الخادم أولاً إذا كان محلياً ومتاحاً
  if (IS_LOCAL_SERVER && window.LOCAL_BACKEND_AVAILABLE) {
    try {
      const chapsRes = await fetch(`http://127.0.0.1:8000/api/curriculums/${currId}/chapters`);
      if (reqToken !== studyRenderToken) return;
      if (chapsRes.ok) {
        chapters = await chapsRes.json();
      }
    } catch (e) {
      console.log('Using local embedded chapters');
    }
  }

  // 2. التحميل الكسول لملفات المادة عند الطلب إذا لم تكن محمّلة بعد
  if ((!chapters || chapters.length === 0) && BUILTIN_CURRICULUM_IDS.has(currId) && !CurriculumLoader.isCurriculumLoaded(currId)) {
    const currObj = (appData.curriculums || []).find(c => c.id === currId);
    const subjLabel = (currObj && (currObj.subject || currObj.name)) || 'بيانات المنهج';
    if (treeContainer) {
      treeContainer.innerHTML = '<div style="color: var(--slate-500); font-size: 0.8rem; text-align: center; padding: 1.25rem;">جارٍ تحميل فهرس الفصول...</div>';
    }
    if (chunksContainer) {
      chunksContainer.innerHTML = CurriculumLoader.renderLoadingHTML(subjLabel);
    }
    const ok = await CurriculumLoader.ensureCurriculumLoaded(currId);
    if (reqToken !== studyRenderToken) return;
    if (!ok) {
      if (treeContainer) {
        treeContainer.innerHTML = '<div style="color: #dc2626; font-size: 0.8rem; text-align: center; padding: 1rem;">تعذر تحميل الفصول.</div>';
      }
      if (chunksContainer) {
        chunksContainer.innerHTML = CurriculumLoader.renderErrorHTML(subjLabel, 'renderStudyView()');
      }
      return;
    }
  }

  // إذا لم يتصل بالخادم، استخدم المنهج المدمج محلياً
  if (!chapters || chapters.length === 0) {
    chapters = getCurriculumChapters(currId);
  }
  if (reqToken !== studyRenderToken) return;

  treeContainer.innerHTML = '';
  if (!chapters || chapters.length === 0) {
    treeContainer.innerHTML = '<div style="color: var(--slate-400); font-size: 0.8rem; text-align: center; padding: 1rem;">لا توجد فصول مستخرجة بعد.</div>';
    return;
  }

  // إذا لم يُحدد درس حالي، اختر الدرس الأول
  if (!appData.currentLessonId) {
    for (const ch of chapters) {
      if (ch.lessons && ch.lessons.length > 0) {
        appData.currentLessonId = ch.lessons[0].id;
        break;
      }
    }
  }

  // بناء شجرة الفصول والدروس
  const summaryBadge = document.getElementById('studySidebarSummaryBadge');
  if (summaryBadge) {
    const totalLessonsCount = chapters.reduce((acc, ch) => acc + ((ch.lessons && ch.lessons.length) || 0), 0);
    summaryBadge.textContent = `${chapters.length} فصول • ${totalLessonsCount} درساً`;
  }

  chapters.forEach(chap => {
    const group = document.createElement('div');
    group.className = 'chapter-group';
    group.setAttribute('data-chap-search', `${chap.title || ''}`);

    const header = document.createElement('div');
    header.className = 'chapter-title-header';
    header.innerHTML = `<span class="chapter-title-text">${escapeHtml(chap.title)}</span><span class="chapter-lessons-count">${(chap.lessons || []).length} دروس</span>`;
    group.appendChild(header);

    (chap.lessons || []).forEach(les => {
      const item = document.createElement('button');
      item.type = 'button';
      const isReviewLes = les.title && les.title.includes('مراجعة');
      const isCurrentLes = (les.id === appData.currentLessonId);
      item.className = `tree-item ${isCurrentLes ? 'active' : ''}`;
      if (isCurrentLes) item.setAttribute('aria-current', 'page');

      const hasDualBook = (typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(currId) : isEnglish;
      const treeLabels = (typeof getBookLabelsForCurriculum === 'function')
        ? getBookLabelsForCurriculum(currId)
        : { studentCompact: isEnglish ? 'الطالب' : 'التلميذ', activityCompact: isEnglish ? 'النشاط' : 'التمرينات' };
      const lesPages = (typeof extractLessonBookPages === 'function')
        ? extractLessonBookPages(currId, les)
        : { sbPages: [], abPages: [], hasExplicitPages: false };
      const chunkHeadings = [];
      const exTitles = [];
      (les.chunks || []).forEach(ck => {
        if (ck.heading) chunkHeadings.push(ck.heading);
        if (Array.isArray(ck.exercises)) {
          ck.exercises.forEach(ex => {
            if (ex && ex.title) exTitles.push(ex.title);
          });
        }
      });
      const lessonDiags = getStudyDiagramsForLessonByCurr(appData.currentCurriculumId, les.id);
      const diagTitles = lessonDiags.map(d => `${d.title || ''} ${d.category || ''}`.trim()).filter(Boolean);
      const sbNums = lesPages.sbPages || [];
      const abNums = lesPages.abPages || [];
      const sbArr = sbNums.map(String);
      const abArr = abNums.map(String);
      const fmtRange = (arr) => (typeof formatPageRangeBadge === 'function') ? formatPageRangeBadge(arr) : arr.join(', ');
      item.setAttribute('data-lesson-id', String(les.id));
      item.setAttribute('data-lesson-title', les.title || '');
      item.setAttribute('data-sb-pages', sbArr.join(','));
      item.setAttribute('data-ab-pages', abArr.join(','));
      item.setAttribute('data-has-explicit-pages', lesPages.hasExplicitPages ? '1' : '0');
      item.setAttribute('data-search-text', `${chap.title || ''} ${les.title || ''} ${les.summary || ''} ${chunkHeadings.join(' ')} ${exTitles.join(' ')} ${diagTitles.join(' ')} ${sbArr.map(p => 'ص ' + p + ' كتاب الطالب ' + p + ' كتاب التلميذ ' + p + ' sb ' + p).join(' ')} ${abArr.map(p => 'نشاط ' + p + ' كتاب النشاط ' + p + ' التمرينات ' + p + ' كتاب التمرينات ' + p + ' ab ' + p).join(' ')}`);

      const lesTitleHtml = useSciMathFmt ? formatPhysicsMath(escapeHtml(les.title)) : escapeHtml(les.title);
      const lesSummaryHtml = useSciMathFmt ? formatPhysicsMath(escapeHtml(les.summary || '')) : escapeHtml(les.summary || '');
      const pageMetaHtml = hasDualBook
        ? `<div class="tree-page-pills">
            ${sbNums.length ? `<span class="tree-page-pill sb" data-pill-book="student" data-pill-pages="${sbNums.join(',')}">📖 ${escapeHtml(treeLabels.studentCompact)} ص ${escapeHtml(fmtRange(sbNums))}</span>` : ''}
            ${abNums.length ? `<span class="tree-page-pill ab" data-pill-book="activity" data-pill-pages="${abNums.join(',')}">📝 ${escapeHtml(treeLabels.activityCompact)} ص ${escapeHtml(fmtRange(abNums))}</span>` : ''}
          </div>`
        : `<span style="font-size: 0.68rem; color: var(--slate-400);">${lesSummaryHtml}</span>`;
      item.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; gap: 0.35rem;">
          <span>${lesTitleHtml}</span>
          ${isReviewLes ? '<span style="background: #e0f2fe; color: #0284c7; border: 1px solid #bae6fd; font-size: 0.62rem; font-weight: 800; padding: 0.1rem 0.35rem; border-radius: 4px; white-space: nowrap; flex-shrink: 0;">🎯 حلول نموذجية</span>' : ''}
        </div>
        ${pageMetaHtml}
      `;
      item.onclick = () => {
        if (!window._pendingSearchHighlight || String(window._pendingSearchHighlight.lessonId) !== String(les.id)) {
          const curPageInfo = parseCurriculumPageQuery(studyTreeSearchQuery, currId, hasDualBook ? studyEnglishBookFilter : 'all');
          if (curPageInfo) {
            let resolvedBook = 'student';
            if (hasDualBook) {
              resolvedBook = curPageInfo.bookType === 'activity' ? 'activity' : 'student';
              if (curPageInfo.bookType === 'all') {
                const pStr = String(curPageInfo.pageNum);
                if (abArr.includes(pStr) && !sbArr.includes(pStr)) resolvedBook = 'activity';
              }
            }
            window._pendingSearchHighlight = {
              currId,
              lessonId: les.id,
              bookType: resolvedBook,
              targetPage: curPageInfo.pageNum
            };
          } else if (hasDualBook && studyEnglishBookFilter === 'activity') {
            window._pendingSearchHighlight = { currId, lessonId: les.id, bookType: 'activity', targetPage: null };
          }
        }
        appData.currentLessonId = les.id;
        saveData();
        renderStudyView();
        if (window.innerWidth <= 1100 && typeof closeMobileStudyDrawers === 'function') {
          closeMobileStudyDrawers(false);
          if (typeof scrollToStudyContent === 'function') scrollToStudyContent();
        }
      };
      if (window.LessonSteps) window.LessonSteps.paintTreeItem(item, currId, les);
      group.appendChild(item);
    });

    // إضافة زر منشئ اختبار الفصل المخصص المباشر - إعداد المهندس أسامة خليل هاشم
    const chapterQuizItem = document.createElement('button');
    chapterQuizItem.type = 'button';
    chapterQuizItem.className = 'chapter-quiz-tree-item';
    chapterQuizItem.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.4rem; min-width: 0; flex: 1; line-height: 1.35;">
        <span style="flex-shrink: 0;">📝</span>
        <span style="font-weight: 800; min-width: 0; overflow-wrap: anywhere;">اختبار ${chap.title}</span>
      </div>
      <span class="badge chapter-quiz-tree-badge">تخصيص 🛠️</span>
    `;
    chapterQuizItem.onclick = (e) => {
      e.stopPropagation();
      if (window.innerWidth <= 1100 && typeof closeMobileStudyDrawers === 'function') {
        closeMobileStudyDrawers(false);
      }
      if (typeof openCustomQuizBuilder === 'function') {
        openCustomQuizBuilder(currId, chap.id);
      } else {
        startChapterQuiz(currId, chap.id);
      }
    };
    group.appendChild(chapterQuizItem);

    treeContainer.appendChild(group);
  });

  syncStudyTreeSearchControls(currId);
  applyStudyTreeFilter();

  // جلب وعرض نصوص الدرس المختار
  await renderCurrentLessonContent(currId, chapters);
}

const ENGLISH_PRIMARY_READABLE_KINDS = new Set(['reading', 'notice', 'story', 'dialogue', 'transcript']);
const ENGLISH_SECONDARY_READABLE_KINDS = new Set(['tips', 'vocabulary', 'grammar']);

function getEnglishChunkReadableText(ch) {
  if (!ch || ch.is_activity_book || ch.activity_book || ch.hide_text_when_exercises) return '';
  if (Array.isArray(ch.sections) && ch.sections.length > 0) {
    const primary = ch.sections.filter(s => s && ENGLISH_PRIMARY_READABLE_KINDS.has(s.kind) && s.text);
    const chosen = primary.length > 0
      ? primary
      : ch.sections.filter(s => s && ENGLISH_SECONDARY_READABLE_KINDS.has(s.kind) && s.text);
    return chosen.map(s => s.text).join('\n\n').trim();
  }
  return (ch.content_text || ch.text || '').trim();
}

function renderEnglishSectionsHTML(ch, isEnCurr, chunkIdx) {
  const sections = Array.isArray(ch.sections) ? ch.sections : [];
  if (sections.length === 0) return '';
  const hasPrimary = sections.some(s => s && ENGLISH_PRIMARY_READABLE_KINDS.has(s.kind) && s.text);

  const kindMeta = {
    reading:    { icon: '📖', label: 'نص القراءة (Reading)', btn: '🔊 استماع للقطعة' },
    notice:     { icon: '📰', label: 'إعلان / لوحة معلومات', btn: '🔊 استماع للنص' },
    story:      { icon: '📚', label: 'نص القصة (Story)', btn: '🔊 استماع للقصة' },
    dialogue:   { icon: '💬', label: 'الحوار (Dialogue)', btn: '🔊 استماع للحوار' },
    transcript: { icon: '🎙️', label: 'نص الاستماع (Transcript)', btn: '🔊 استماع للنص' },
    questions:  { icon: '❓', label: 'أسئلة ونشاطات الكتاب', btn: '🔊 قراءة الأسئلة' },
    grammar:    { icon: '💡', label: 'ملاحظة لغوية', btn: '🔊 استماع للملاحظة' },
    vocabulary: { icon: '📝', label: 'مفردات ومعاني الدرس', btn: '🔊 استماع للمفردات' },
    tips:       { icon: '✨', label: 'إرشادات ومهارات', btn: '🔊 استماع للإرشادات' }
  };

  return `<div class="chunk-sections-stack">` + sections.map((sec, sectionIdx) => {
    const kind = sec.kind || 'reading';
    const meta = kindMeta[kind] || kindMeta.reading;
    const isReadable = ENGLISH_PRIMARY_READABLE_KINDS.has(kind) || (!hasPrimary && ENGLISH_SECONDARY_READABLE_KINDS.has(kind));
    const secText = sec.text || '';
    const languageNote = isEnCurr && kind === 'grammar' && window.ENGLISH_LANGUAGE_NOTES?.[ch.id + ':' + sectionIdx];
    const formatted = languageNote ? escapeHtml(secText) : formatTextHighlights(secText, isEnCurr);
    const isLtr = isEnCurr && /[a-zA-Z]{2,}/.test(secText);
    const guided = isEnCurr && kind === 'questions' && window.ENGLISH_SECTION_HINTS?.[ch.id + ':' + sectionIdx];
    const sectionTitle = sec.title || '';
    const titleStr = kind === 'grammar'
      ? languageNote?.title || sectionTitle.replace(/^(?:القاعدة\s*\/\s*)?(?:الملاحظة اللغوية|قاعدة وملاحظة لغوية|ملاحظة لغوية)\s*:?\s*/, '')
      : sectionTitle.includes(meta.label.split(' ')[0]) ? '' : sectionTitle;

    return `
      <div class="chunk-section-card kind-${escapeHtml(kind)} ${isReadable ? 'chunk-speech-reading' : 'chunk-speech-nonreading'}">
        <div class="chunk-section-header">
          <div class="chunk-section-title-group">
            <span class="chunk-section-badge kind-${escapeHtml(kind)}">${meta.icon} ${escapeHtml(languageNote?.category || meta.label)}</span>
            ${titleStr ? `<span class="chunk-section-subtitle">${escapeHtml(titleStr)}</span>` : ''}
          </div>
          ${isEnCurr ? `
            <button type="button" class="mini-listen-btn" data-action="speak-snippet" data-text="${escapeForAttribute(secText)}" data-lang="en">
              ${languageNote ? '🔊 استماع لنص الكتاب' : meta.btn}
            </button>
          ` : ''}
          ${guided ? `<button type="button" class="ex-tutor-btn ex-tutor-hint-btn" data-action="ask-tutor-en-section" data-chunk-idx="${chunkIdx}" data-section-idx="${sectionIdx}">💡 تلميح للنشاط</button>` : ''}
        </div>
        ${languageNote ? `<p class="english-language-note" dir="rtl">${escapeHtml(languageNote.summary)}</p>` : ''}
        <div class="chunk-content-text ${isReadable ? 'chunk-reading-body' : ''}" style="white-space: pre-wrap; font-size: 0.95rem; line-height: 1.85; color: var(--slate-800); direction: ${isLtr ? 'ltr' : 'rtl'}; text-align: ${isLtr ? 'left' : 'right'}; unicode-bidi: plaintext;">${formatted}</div>
      </div>
    `;
  }).join('') + `</div>`;
}

async function renderCurrentLessonContent(currId, chapters) {
  const chunksContainer = document.getElementById('lessonChunksContainer');
  const headerSpan = document.getElementById('currentLessonHeader');
  const countBadge = document.getElementById('lessonChunksCountBadge');
  const breadcrumbEl = document.getElementById('lessonBreadcrumbBanner');

  if (window.LessonSteps) window.LessonSteps.reset();
  if (breadcrumbEl) breadcrumbEl.classList.remove('is-more-open');
  document.querySelector('.study-unified-bar')?.classList.remove('is-tools-open');
  document.querySelector('.study-tools-toggle')?.setAttribute('aria-expanded', 'false');

  // البحث عن الدرس المختار في الهيكلية
  let activeLesson = null;
  let activeChapter = null;
  for (const ch of chapters) {
    for (const l of ch.lessons || []) {
      if (l.id === appData.currentLessonId) {
        activeLesson = l;
        activeChapter = ch;
        break;
      }
    }
    if (activeLesson) break;
  }

  if (!activeLesson) {
    if (chunksContainer) chunksContainer.innerHTML = '<div style="text-align: center; color: var(--slate-400); padding: 3rem 1rem;">يرجى اختيار درس من القائمة.</div>';
    return;
  }

  const unitTitle = activeChapter ? activeChapter.title : 'الوحدة الدراسية';
  const lessonTitle = activeLesson.title;

  if (window.ReportManager && typeof window.ReportManager.recordLessonVisit === 'function') {
    window.ReportManager.recordLessonVisit(currId, activeLesson.id);
  }
  if (typeof saveLastResumeState === 'function') {
    saveLastResumeState({
      currId,
      lessonId: activeLesson.id,
      lessonTitle,
      unitTitle
    });
  }

  const useSciMathFmt = (typeof isScientificFormulaCurriculum === 'function')
    ? isScientificFormulaCurriculum(currId)
    : (currId === 7 || currId === 8 || currId === 10 || currId === 11);

  if (headerSpan) {
    headerSpan.innerHTML = useSciMathFmt
      ? formatPhysicsMath(escapeHtml(lessonTitle))
      : escapeHtml(lessonTitle);
  }

  // فحص القواعد المرتبطة بهذا الدرس
  updateLessonGrammarAlert(activeLesson);

  let chunks = [];

  // 1. محاولة جلب المقاطع من الخادم إذا كان محلياً ومتاحاً
  if (IS_LOCAL_SERVER && window.LOCAL_BACKEND_AVAILABLE) {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/curriculums/${currId}/chunks?lesson_id=${activeLesson.id}`);
      if (res.ok) {
        chunks = await res.json();
      }
    } catch (e) {
      // Fallback
    }
  }

  // إذا لم يتصل، استخرج المقاطع من الكائن المحلي
  if (!chunks || chunks.length === 0) {
    chunks = activeLesson.chunks || [];
  }

  // حفظ سياق الدرس الحالي لربط التمارين والفقرات والتحديد بالمعلم الذكي
  window.__currentStudyContext = {
    currId: Number(currId),
    chapter: activeChapter,
    lesson: activeLesson,
    chunks: chunks || []
  };

  // تحديث رقائق الأسئلة المقترحة وتخصيص رسالة ترحيب المعلم الذكي عند جاهزية الوحدة فقط (التحميل الكسول v7.8.2)
  if (window.__TUTOR_MODULE_READY__) {
    if (typeof updateSuggestedChips === 'function') updateSuggestedChips(activeLesson, chunks);
    if (typeof resetAiChatForLesson === 'function') resetAiChatForLesson(activeLesson);
    window.__tutorSyncedLessonKey = `${Number(currId)}_${activeLesson.id}`;
  }

  const isEnCurr = isEnglishCurriculum(currId);
  const hasDualBookCurr = (typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(currId) : isEnCurr;
  const bookLabels = (typeof getBookLabelsForCurriculum === 'function')
    ? getBookLabelsForCurriculum(currId)
    : { isEnglish: isEnCurr, studentShort: 'كتاب الطالب', activityShort: 'كتاب النشاط' };
  const lessonPageSummary = (typeof extractLessonBookPages === 'function')
    ? extractLessonBookPages(currId, { ...activeLesson, chunks })
    : { sbPages: [], abPages: [], abChunksCount: 0, hasExplicitPages: false };
  const pages = lessonPageSummary.sbPages || [];
  const abPagesList = lessonPageSummary.abPages || [];
  const fmtPageRange = (arr) => (typeof formatPageRangeBadge === 'function')
    ? formatPageRangeBadge(arr)
    : arr.join(', ');
  const studentPageText = pages.length > 0 ? fmtPageRange(pages) : '';
  const activityBookText = abPagesList.length > 0 ? fmtPageRange(abPagesList) : '';

  // تحديث بطاقة موقع الدرس والوحدة والصفحة في الكتاب المعتمد
  let bookCoordHtml = '';
  if (hasDualBookCurr) {
    const sbTag = isEnCurr ? '<strong>SB</strong> كتاب الطالب' : escapeHtml(bookLabels.studentShort);
    const abTag = isEnCurr ? '<strong>AB</strong> كتاب النشاط' : escapeHtml(bookLabels.activityShort);
    bookCoordHtml = `
      ${pages.length > 0 ? `
        <span class="coord-badge student-book" id="breadcrumbStudentBookPage">
          📖 <span class="coord-book-name">${sbTag}</span> ص ${studentPageText}
        </span>
      ` : ''}
      ${activityBookText ? `
        <span class="coord-badge activity-book lesson-more-item" id="breadcrumbActivityBookPage">
          📝 ${abTag} ص ${activityBookText}
        </span>
      ` : ''}
    `;
  } else if (currId === 4 || currId === 5) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #ecfdf5; color: #065f46; border-color: #a7f3d0;">
        ${currId === 5 ? '📗' : '📙'} ص ${studentPageText}
      </span>
    `;
  } else if (currId === 6) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #f0fdfa; color: #0f766e; border-color: #99f6e4;">
        🕌 ص ${studentPageText}
      </span>
    `;
  } else if (currId === 7) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #f0f9ff; color: #0369a1; border-color: #bae6fd;">
        ⚛️ ص ${studentPageText}
      </span>
    `;
  } else if (currId === 8) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #faf5ff; color: #6b21a8; border-color: #d8b4fe;">
        📐 ص ${studentPageText}
      </span>
    `;
  } else if (currId === 9) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #fffbeb; color: #92400e; border-color: #fde68a;">
        🌍 ص ${studentPageText}
      </span>
    `;
  } else if (currId === 10) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #ecfdf5; color: #065f46; border-color: #a7f3d0;">
        🧪 ص ${studentPageText}
      </span>
    `;
  } else if (currId === 11) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #f0fdf4; color: #166534; border-color: #86efac;">
        🧬 ص ${studentPageText}
      </span>
    `;
  } else if (currId === 501) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #ecfdf5; color: #065f46; border-color: #6ee7b7;">
        🌱 ص ${studentPageText}
      </span>
    `;
  } else if (currId === 502) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #eff6ff; color: #1e40af; border-color: #93c5fd;">
        📐 ص ${studentPageText}
      </span>
    `;
  } else if (currId === 503) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #eef2ff; color: #3730a3; border-color: #a5b4fc;">
        📘 p. ${studentPageText}
      </span>
    `;
  } else if (currId === 504) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #fffbeb; color: #92400e; border-color: #fcd34d;">
        🖋️ ص ${studentPageText}
      </span>
    `;
  } else if (currId === 505) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #fff1f2; color: #9f1239; border-color: #fda4af;">
        📖 ص ${studentPageText}
      </span>
    `;
  } else if (currId === 506) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #ecfdf5; color: #065f46; border-color: #6ee7b7;">
        🕌 ص ${studentPageText}
      </span>
    `;
  } else if (currId === 507) {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage" style="background: #fff7ed; color: #9a3412; border-color: #fdba74;">
        🗺️ ص ${studentPageText}
      </span>
    `;
  } else {
    bookCoordHtml = `
      <span class="coord-badge student-book" id="breadcrumbStudentBookPage">
        📖 ص ${studentPageText}
      </span>
    `;
  }

  if (breadcrumbEl) {
    const actPages = abPagesList;
    const hasDualBookActive = hasDualBookCurr;
    const hasActPages = hasDualBookActive && actPages.length > 0;
    const actBtnLabel = isEnCurr ? 'كراس النشاط' : bookLabels.activityShort;
    const activeSubjReg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(currId) : null;
    const hasScannedBookPages = !activeSubjReg || activeSubjReg.hasScannedPages !== false;
    breadcrumbEl.innerHTML = `
      <div class="breadcrumb-coords-row compact-lesson-strip-row">
        <div class="compact-lesson-meta">
          <span class="breadcrumb-unit-badge lesson-more-item" id="breadcrumbUnitBadge">
            <span>📚</span> ${escapeHtml(unitTitle)}
          </span>
          ${bookCoordHtml}
        </div>
        <div class="compact-lesson-actions">
          ${(hasScannedBookPages && (!hasDualBookActive || pages.length > 0 || !hasActPages)) ? `
            <button type="button" class="btn btn-primary btn-sm lesson-book-btn" data-action="open-book-page-modal" data-page="${pages[0] || 4}" data-title="${escapeForAttribute(lessonTitle)}" data-book-type="student" data-curr-id="${currId}" style="font-size: 0.74rem; padding: 0.24rem 0.65rem;">
              📖 فتح الكتاب (${pages[0] || 4})
            </button>
          ` : ''}
          ${hasActPages ? `
            <button type="button" class="btn btn-sm lesson-activity-btn" data-action="open-book-page-modal" data-page="${actPages[0]}" data-title="${escapeForAttribute(lessonTitle)}" data-book-type="activity" data-curr-id="${currId}" style="font-size: 0.74rem; padding: 0.24rem 0.65rem; background: #0d9488; color: #ffffff; border: none; font-weight: 700; border-radius: 6px; box-shadow: 0 1px 3px rgba(13,148,136,0.3);">
              📝 ${escapeHtml(actBtnLabel)} (${escapeHtml(fmtPageRange(actPages))})
            </button>
          ` : ''}
          <button type="button" class="btn btn-ghost btn-sm lesson-more-item" id="toggleVisualBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" style="font-size: 0.74rem; padding: 0.24rem 0.6rem;">
            🎨 المعرض البصري
          </button>
          <button type="button" class="btn btn-ghost btn-sm lesson-report-btn lesson-more-item" data-action="open-report-modal" aria-label="بلّغ عن خطأ في هذا الدرس" title="بلّغ عن خطأ في هذا الدرس">
            🚩 بلّغ
          </button>
          ${(appData.currentCurriculumId === 3 && window.getEnglishDiagramsForLesson && window.getEnglishDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleEnglishDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="englishDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #4f46e5; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(79,70,229,0.3);">
              📘 المخطط التفاعلي
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 7 && window.getPhysicsDiagram && window.getPhysicsDiagram(activeLesson.id)) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="togglePhysicsDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="physicsDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #0284c7; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(2,132,199,0.3);">
              🔬 الرسم التوضيحي
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 8 && window.getMathDiagramsForLesson && window.getMathDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleMathDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="mathDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #7e22ce; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(126,34,206,0.3);">
              📐 الرسم الهندسي
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 10 && window.getChemistryDiagramsForLesson && window.getChemistryDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleChemistryDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="chemistryDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #059669; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(5,150,105,0.3);">
              🧪 الرسم التوضيحي
            </button>
          ` : ''}
          ${((appData.currentCurriculumId === 4 || appData.currentCurriculumId === 5) && window.getArabicDiagramsForLesson && window.getArabicDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleArabicDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="arabicDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #b45309; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(180,83,9,0.3);">
              🖋️ المخطط النحوي
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 6 && window.getIslamicDiagramsForLesson && window.getIslamicDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleIslamicDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="islamicDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #047857; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(4,120,87,0.3);">
              🕌 المخطط التوضيحي
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 9 && window.getSocialDiagramsForLesson && window.getSocialDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleSocialDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="socialDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #0f766e; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(15,118,110,0.3);">
              🗺️ الخريطة التفاعلية
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 11 && window.getBiologyDiagramsForLesson && window.getBiologyDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleBiologyDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="biologyDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #16a34a; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(22,163,74,0.3);">
              🧬 الرسم التوضيحي
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 501 && window.getG5ScienceDiagramsForLesson && window.getG5ScienceDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleG5ScienceDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="g5ScienceDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #059669; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(5,150,105,0.3);">
              🌱 الرسم التوضيحي
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 502 && window.getG5MathDiagramsForLesson && window.getG5MathDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleG5MathDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="g5MathDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #2563eb; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(37,99,235,0.3);">
              📐 الرسم التوضيحي
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 503 && window.getG5EnglishDiagramsForLesson && window.getG5EnglishDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleG5EnglishDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="g5EnglishDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #4f46e5; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(79,70,229,0.3);">
              📘 المخطط اللغوي
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 504 && window.getG5ArabicGrammarDiagramsForLesson && window.getG5ArabicGrammarDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleG5ArabicGrammarDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="g5ArabicGrammarDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #b45309; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(180,83,9,0.3);">
              🖋️ المخطط النحوي
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 505 && window.getG5ArabicReadingDiagramsForLesson && window.getG5ArabicReadingDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleG5ArabicReadingDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="g5ArabicReadingDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #be123c; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(190,18,60,0.3);">
              📖 المخطط التوضيحي
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 506 && window.getG5IslamicDiagramsForLesson && window.getG5IslamicDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleG5IslamicDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="g5IslamicDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #065f46; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(6,95,70,0.3);">
              🕌 المخطط التوضيحي
            </button>
          ` : ''}
          ${(appData.currentCurriculumId === 507 && window.getG5SocialDiagramsForLesson && window.getG5SocialDiagramsForLesson(activeLesson.id).length > 0) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleG5SocialDiagramBtn" data-action="toggle-media-section" data-target="lessonMediaVisualContainer" data-section="g5SocialDiagramSec" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #c2410c; color: #ffffff; border: none; font-weight: 700; box-shadow: 0 1px 3px rgba(194,65,12,0.3);">
              🗺️ المخطط التوضيحي
            </button>
          ` : ''}
          ${((window.InteractiveAnatomyEngine && window.InteractiveAnatomyEngine.getForLesson(appData.currentCurriculumId, activeLesson.id).length > 0) || (!window.InteractiveAnatomyEngine && window.CurriculumLoader && window.CurriculumLoader.hasAnatomyForLesson(appData.currentCurriculumId, activeLesson.id))) ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="scrollToLessonAnatomyBtn" data-action="scroll-to-lesson-anatomy" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: linear-gradient(135deg, #4338ca, #0284c7); color: #ffffff; border: none; font-weight: 800; box-shadow: 0 1px 4px rgba(67,56,202,0.35);">
              🧩 التشريح التفاعلي
            </button>
          ` : ''}
          ${(chunks || []).filter(ch => ch.exercises && ch.exercises.length > 0).length > 1 ? `
            <button type="button" class="btn btn-sm lesson-more-item" id="toggleAllChunkReviewSolsBtn" data-action="toggle-all-review-solutions-in-page" style="font-size: 0.74rem; padding: 0.24rem 0.6rem; background: #0284c7; color: #ffffff; border: none; font-weight: 800; box-shadow: 0 1px 3px rgba(2,132,199,0.3); border-radius: 6px;">
              🎯 إظهار كافة الحلول
            </button>
          ` : ''}
          <button type="button" class="btn btn-ghost btn-sm lesson-more-item lesson-more-only" data-action="print-current-lesson" data-arg="true">🖨️ طباعة</button>
          <button type="button" class="btn btn-ghost btn-sm lesson-more-item lesson-more-only" data-action="open-reports-center" data-arg="lesson">📄 تصدير</button>
          <button type="button" class="btn btn-ghost btn-sm lesson-more-toggle" data-action="lesson-more-toggle" aria-expanded="false">⋯ المزيد</button>
        </div>
      </div>
    `;
  }

  // تحديث المعرض البصري والرسوم التوضيحية لصفحات الكتاب والبطاقات المصممة
  renderLessonMediaGallery(activeLesson, activeChapter, chunks);
  cacheCurriculumFigures(appData.currentCurriculumId);

  // تحديث مختبر التشريح التفاعلي للمنظومات المرتبطة بالدرس (Interactive Anatomy - تحميل كسول عند الحاجة)
  const anatomyHostEl = document.getElementById('lessonAnatomyContainer');
  const lessonHasAnatomy = window.InteractiveAnatomyEngine
    ? window.InteractiveAnatomyEngine.getForLesson(appData.currentCurriculumId, activeLesson.id).length > 0
    : Boolean(window.CurriculumLoader && window.CurriculumLoader.hasAnatomyForLesson(appData.currentCurriculumId, activeLesson.id));
  // إذا كان المختبر مضمّناً داخل أحد المقاطع فلا يُكرَّر أعلى الدرس
  const hasInlineAnatomy = (chunks || []).some(ch => ch && ch.interactive);
  if (anatomyHostEl && lessonHasAnatomy && !hasInlineAnatomy) {
    if (window.InteractiveAnatomyEngine) {
      window.InteractiveAnatomyEngine.renderLessonPanel(anatomyHostEl, appData.currentCurriculumId, activeLesson.id);
    } else if (window.CurriculumLoader && typeof window.CurriculumLoader.ensureModuleLoaded === 'function') {
      const targetCurrId = Number(appData.currentCurriculumId);
      const targetLessonId = activeLesson.id;
      anatomyHostEl.classList.remove('hidden');
      anatomyHostEl.innerHTML = window.CurriculumLoader.renderLoadingHTML('مختبر التشريح التفاعلي للدرس');
      window.CurriculumLoader.ensureModuleLoaded('interactive_anatomy', { silent: true }).then((ok) => {
        const stillSameLesson = Number(appData.currentCurriculumId) === targetCurrId && String(appData.currentLessonId) === String(targetLessonId);
        if (!stillSameLesson) return;
        if (ok && window.InteractiveAnatomyEngine) {
          window.InteractiveAnatomyEngine.renderLessonPanel(anatomyHostEl, targetCurrId, targetLessonId);
        } else {
          anatomyHostEl.innerHTML = '';
          anatomyHostEl.classList.add('hidden');
        }
      });
    }
  } else if (anatomyHostEl) {
    anatomyHostEl.innerHTML = '';
    anatomyHostEl.classList.add('hidden');
  }

  if (countBadge) countBadge.innerText = `${chunks.length} مقاطع`;
  if (window.InteractiveAnatomyEngine) {
    window.InteractiveAnatomyEngine.cleanupContainerTimers(chunksContainer);
  }
  chunksContainer.innerHTML = '';

  if (chunks.length === 0) {
    chunksContainer.innerHTML = '<div style="text-align: center; color: var(--slate-400); padding: 2rem;">لا توجد نصوص مسجلة لهذا الدرس حالياً.</div>';
    return;
  }

  chunks.forEach((ch, idx) => {
    const text = ch.content_text || ch.text || '';
    const ckInfo = (typeof extractChunkBookPages === 'function')
      ? extractChunkBookPages(currId, ch, activeLesson, { abChunksCount: lessonPageSummary.abChunksCount })
      : {
          bookType: (hasDualBookCurr && (ch.is_activity_book || ch.activity_book)) ? 'activity' : 'student',
          isActivity: Boolean(hasDualBookCurr && (ch.is_activity_book || ch.activity_book)),
          pages: ch.page || ch.page_number ? [Number(ch.page || ch.page_number)] : [],
          primaryPage: Number(ch.page || ch.page_number) || 1
        };
    const page = ckInfo.primaryPage || ch.page || ch.page_number || 1;
    const heading = ch.heading || `المقطع ${idx + 1}`;
    const isActivity = ckInfo.isActivity;

    const hasExercises = Boolean(ch.exercises && ch.exercises.length > 0);
    const isReviewChunk = Boolean(ch.is_review || (activeLesson && activeLesson.title && activeLesson.title.includes('مراجعة')));
    const box = document.createElement('div');
    box.className = (isActivity || isReviewChunk) ? 'chunk-box chunk-box-activity' : 'chunk-box';
    box.id = `chunk-box-${idx}`;
    box.setAttribute('data-chunk-idx', String(idx));
    if (ch.id !== undefined && ch.id !== null) {
      box.setAttribute('data-chunk-id', String(ch.id));
    }
    box.setAttribute('data-chunk-book', ckInfo.bookType);
    box.setAttribute('data-chunk-page', String(page));
    box.setAttribute('data-chunk-pages', (ckInfo.pages || []).join(','));

    const hasStructuredSections = isEnCurr && !isActivity && !ch.hide_text_when_exercises && Array.isArray(ch.sections) && ch.sections.length > 0;
    let textContentHtml = '';
    const hasChunkFigures = Array.isArray(ch.figures) && ch.figures.length > 0;
    // نص المقطع في إنجليزية الخامس وقواعده وقراءته وإسلاميته هو الشرح نفسه (القاعدة والحوار والنص)، فيظهر مع أسئلته
    const textIsLesson = [503, 504, 505, 506, 507].includes(Number(currId)) && Boolean(String(text || '').trim());
    if (hasStructuredSections) {
      textContentHtml = renderEnglishSectionsHTML(ch, isEnCurr, idx);
    } else if (!hasExercises || hasChunkFigures || textIsLesson || (ch.display_text_before_exercises && ch.display_text_before_exercises.trim())) {
      // مقطع له صور وتمارين معاً يعرض نصه، فالصور بلا نص لا معنى لها
      const displayText = (hasExercises && String(ch.display_text_before_exercises || '').trim())
        ? ch.display_text_before_exercises
        : text;
      const formatPart = (part) => useSciMathFmt
        ? formatPhysicsMath(formatTextHighlights(part, false))
        : formatTextHighlights(part, isEnCurr);
      const formattedChunkText = hasChunkFigures
        ? buildChunkFiguresHtml(displayText, ch.figures, formatPart, currId)
        : formatPart(displayText);
      textContentHtml = `<div class="chunk-content-text" style="white-space: pre-wrap; font-size: 0.95rem; line-height: 1.85; color: var(--slate-800); direction: ${(isEnCurr && /[a-zA-Z]{2,}/.test(displayText)) ? 'ltr' : 'rtl'}; text-align: ${(isEnCurr && /[a-zA-Z]{2,}/.test(displayText)) ? 'left' : 'right'}; unicode-bidi: plaintext;">${formattedChunkText}</div>`;
    }

    let exercisesContentHtml = '';

    if (hasExercises) {
      let bannerHtml = '';
      const isArP1 = (appData.currentCurriculumId === 4);
      const isArP2 = (appData.currentCurriculumId === 5);
      const isArCurr = isArP1 || isArP2;
      const isMathCurr = (appData.currentCurriculumId === 8);
      const isSocCurr = (appData.currentCurriculumId === 9);
      const isChemCurr = (appData.currentCurriculumId === 10);
      const isBioCurr = (appData.currentCurriculumId === 11);
      const useMathFmt = useSciMathFmt;
      if (isActivity) {
        const abBannerLbl = isEnCurr
          ? 'تمارين كتاب النشاط الرسمية والحلول النموذجية'
          : 'تمارين كتاب التمرينات الرسمي والحلول النموذجية';
        bannerHtml = `
          <div style="margin-bottom: 0.75rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; background: #e6fffa; border: 1px solid #b2f5ea; padding: 0.45rem 0.75rem; border-radius: 8px;">
            <span style="font-size: 0.82rem; font-weight: 800; color: #0d9488;">
              🎯 ${abBannerLbl}
            </span>
            <button class="btn btn-secondary btn-sm" data-action="toggle-all-activity-solutions" data-arg="${idx}" style="font-size: 0.72rem; padding: 0.2rem 0.6rem; font-weight: 700; background: white;">
              👁️ إظهار / إخفاء جميع الحلول
            </button>
          </div>
        `;
      } else if (isArCurr) {
        bannerHtml = `
          <div style="margin-bottom: 0.85rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%); border: 1.5px solid #a7f3d0; padding: 0.55rem 0.9rem; border-radius: 10px; box-shadow: 0 2px 6px rgba(5,150,105,0.08);">
            <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
              <span style="font-size: 0.88rem; font-weight: 800; color: #065f46; display: inline-flex; align-items: center; gap: 0.35rem;">
                <span>${isArP2 ? '📗' : '📙'}</span> تمرينات ومراجعة الوحدة والحلول النموذجية (اللغة العربية - ${isArP2 ? 'الجزء الثاني' : 'الجزء الأول'})
              </span>
              <span class="badge" style="background: ${isArP2 ? '#047857' : '#059669'}; color: white; font-size: 0.68rem; font-weight: 800; padding: 0.15rem 0.5rem; border-radius: 4px;">
                ✨ حل نموذجي
              </span>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="toggle-all-activity-solutions" data-arg="${idx}" style="font-size: 0.74rem; padding: 0.25rem 0.75rem; font-weight: 800; background: white; color: ${isArP2 ? '#047857' : '#059669'}; border: 1px solid #a7f3d0; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
              👁️ إظهار / إخفاء كافة حلول التمرينات
            </button>
          </div>
        `;
      } else if (appData.currentCurriculumId === 502) {
        bannerHtml = `
          <div style="margin-bottom: 0.85rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border: 1.5px solid #93c5fd; padding: 0.55rem 0.9rem; border-radius: 10px; box-shadow: 0 2px 6px rgba(37,99,235,0.08);">
            <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
              <span style="font-size: 0.88rem; font-weight: 800; color: #1e3a8a; display: inline-flex; align-items: center; gap: 0.35rem;">
                <span>📐</span> ${isReviewChunk ? 'مراجعة واختبار الفصل والحلول النموذجية (رياضيات الخامس الابتدائي)' : 'تمارين الدرس والحلول النموذجية (أتأكد • أتحدث • أحل • أفكر • أكتب)'}
              </span>
              <span class="badge" style="background: #2563eb; color: white; font-size: 0.68rem; font-weight: 800; padding: 0.15rem 0.5rem; border-radius: 4px;">
                ✨ حل نموذجي
              </span>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="toggle-all-activity-solutions" data-arg="${idx}" style="font-size: 0.74rem; padding: 0.25rem 0.75rem; font-weight: 800; background: white; color: #1d4ed8; border: 1px solid #93c5fd; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
              👁️ إظهار / إخفاء كافة الحلول
            </button>
          </div>
        `;
      } else if (isMathCurr) {
        bannerHtml = `
          <div style="margin-bottom: 0.85rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; background: linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%); border: 1.5px solid #d8b4fe; padding: 0.55rem 0.9rem; border-radius: 10px; box-shadow: 0 2px 6px rgba(126,34,206,0.08);">
            <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
              <span style="font-size: 0.88rem; font-weight: 800; color: #581c87; display: inline-flex; align-items: center; gap: 0.35rem;">
                <span>📐</span> ${isReviewChunk ? 'مراجعة واختبار الفصل والحلول النموذجية (الرياضيات)' : 'تمارين الدرس والحلول النموذجية (تأكد من فهمك • تدرب • مسائل حياتية • فكّر)'}
              </span>
              <span class="badge" style="background: #7e22ce; color: white; font-size: 0.68rem; font-weight: 800; padding: 0.15rem 0.5rem; border-radius: 4px;">
                ✨ حل نموذجي
              </span>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="toggle-all-activity-solutions" data-arg="${idx}" style="font-size: 0.74rem; padding: 0.25rem 0.75rem; font-weight: 800; background: white; color: #7e22ce; border: 1px solid #d8b4fe; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
              👁️ إظهار / إخفاء كافة الحلول
            </button>
          </div>
        `;
      } else if (isSocCurr) {
        bannerHtml = `
          <div style="margin-bottom: 0.85rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); border: 1.5px solid #fde68a; padding: 0.55rem 0.9rem; border-radius: 10px; box-shadow: 0 2px 6px rgba(180,83,9,0.08);">
            <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
              <span style="font-size: 0.88rem; font-weight: 800; color: #78350f; display: inline-flex; align-items: center; gap: 0.35rem;">
                <span>🌍</span> ${isReviewChunk ? 'مراجعة الفصل والحلول النموذجية (الاجتماعيات)' : 'مراجعة الدرس والأنشطة الصفية والحلول النموذجية (الاجتماعيات)'}
              </span>
              <span class="badge" style="background: #b45309; color: white; font-size: 0.68rem; font-weight: 800; padding: 0.15rem 0.5rem; border-radius: 4px;">
                ✨ حل نموذجي
              </span>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="toggle-all-activity-solutions" data-arg="${idx}" style="font-size: 0.74rem; padding: 0.25rem 0.75rem; font-weight: 800; background: white; color: #92400e; border: 1px solid #fde68a; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
              👁️ إظهار / إخفاء كافة الحلول
            </button>
          </div>
        `;
      } else if (isChemCurr) {
        bannerHtml = `
          <div style="margin-bottom: 0.85rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); border: 1.5px solid #a7f3d0; padding: 0.55rem 0.9rem; border-radius: 10px; box-shadow: 0 2px 6px rgba(5,150,105,0.08);">
            <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
              <span style="font-size: 0.88rem; font-weight: 800; color: #064e3b; display: inline-flex; align-items: center; gap: 0.35rem;">
                <span>🧪</span> ${isReviewChunk ? 'مراجعة الفصل والحلول النموذجية (الكيمياء)' : 'مراجعة الدرس والأنشطة والتفكير الناقد والحلول النموذجية (الكيمياء)'}
              </span>
              <span class="badge" style="background: #059669; color: white; font-size: 0.68rem; font-weight: 800; padding: 0.15rem 0.5rem; border-radius: 4px;">
                ✨ حل نموذجي
              </span>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="toggle-all-activity-solutions" data-arg="${idx}" style="font-size: 0.74rem; padding: 0.25rem 0.75rem; font-weight: 800; background: white; color: #065f46; border: 1px solid #a7f3d0; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
              👁️ إظهار / إخفاء كافة الحلول
            </button>
          </div>
        `;
      } else if (isBioCurr) {
        bannerHtml = `
          <div style="margin-bottom: 0.85rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); border: 1.5px solid #86efac; padding: 0.55rem 0.9rem; border-radius: 10px; box-shadow: 0 2px 6px rgba(22,163,74,0.08);">
            <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
              <span style="font-size: 0.88rem; font-weight: 800; color: #14532d; display: inline-flex; align-items: center; gap: 0.35rem;">
                <span>🧬</span> ${isReviewChunk ? 'مراجعة الفصل والحلول النموذجية (علم الأحياء)' : 'مراجعة الدرس وأسئلة التفكير الناقد والحلول النموذجية (علم الأحياء)'}
              </span>
              <span class="badge" style="background: #16a34a; color: white; font-size: 0.68rem; font-weight: 800; padding: 0.15rem 0.5rem; border-radius: 4px;">
                ✨ حل نموذجي
              </span>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="toggle-all-activity-solutions" data-arg="${idx}" style="font-size: 0.74rem; padding: 0.25rem 0.75rem; font-weight: 800; background: white; color: #15803d; border: 1px solid #86efac; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
              👁️ إظهار / إخفاء كافة الحلول
            </button>
          </div>
        `;
      } else if (appData.currentCurriculumId === 7) {
        bannerHtml = `
          <div style="margin-bottom: 0.85rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border: 1.5px solid #7dd3fc; padding: 0.55rem 0.9rem; border-radius: 10px; box-shadow: 0 2px 6px rgba(2,132,199,0.08);">
            <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
              <span style="font-size: 0.88rem; font-weight: 800; color: #0369a1; display: inline-flex; align-items: center; gap: 0.35rem;">
                <span>⚛️</span> ${isReviewChunk ? 'مراجعة الفصل والحلول النموذجية (الفيزياء)' : 'مراجعة الدرس (أختبر معلوماتي والتفكير الناقد) والحلول النموذجية (الفيزياء)'}
              </span>
              <span class="badge" style="background: #0284c7; color: white; font-size: 0.68rem; font-weight: 800; padding: 0.15rem 0.5rem; border-radius: 4px;">
                ✨ حل نموذجي
              </span>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="toggle-all-activity-solutions" data-arg="${idx}" style="font-size: 0.74rem; padding: 0.25rem 0.75rem; font-weight: 800; background: white; color: #0284c7; border: 1px solid #7dd3fc; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
              👁️ إظهار / إخفاء كافة حلول المراجعة
            </button>
          </div>
        `;
      } else {
        bannerHtml = `
          <div style="margin-bottom: 0.75rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; background: #f8fafc; border: 1px solid #e2e8f0; padding: 0.45rem 0.75rem; border-radius: 8px;">
            <span style="font-size: 0.82rem; font-weight: 800; color: var(--slate-800);">
              🎯 الأسئلة والحلول النموذجية
            </span>
            <button class="btn btn-secondary btn-sm" data-action="toggle-all-activity-solutions" data-arg="${idx}" style="font-size: 0.72rem; padding: 0.2rem 0.6rem; font-weight: 700; background: white;">
              👁️ إظهار / إخفاء جميع الحلول
            </button>
          </div>
        `;
      }

      exercisesContentHtml = bannerHtml + `<div class="activity-exercises-list" id="activityExercisesList_${idx}">`;

      ch.exercises.forEach((ex, exIdx) => {
        const exId = ex.id || `ex_${idx}_${exIdx}`;
        let wordsBoxHtml = '';
        if (ex.words_box && ex.words_box.length > 0) {
          const wbBorder = isEnCurr ? '#cbd5e1' : ((isArCurr || isBioCurr) ? '#86efac' : (isChemCurr ? '#a7f3d0' : (isSocCurr ? '#fde68a' : (isMathCurr ? '#d8b4fe' : '#7dd3fc'))));
          const wbTitleColor = isEnCurr ? 'var(--slate-700)' : (isBioCurr ? '#14532d' : (isChemCurr ? '#064e3b' : (isSocCurr ? '#78350f' : (isArCurr ? '#065f46' : (isMathCurr ? '#6b21a8' : '#0369a1')))));
          const wbTagBg = isEnCurr ? '#f1f5f9' : (isBioCurr ? '#f0fdf4' : (isChemCurr ? '#ecfdf5' : (isSocCurr ? '#fffbeb' : (isArCurr ? '#ecfdf5' : (isMathCurr ? '#faf5ff' : '#f0f9ff')))));
          const wbTagBorder = isEnCurr ? '#e2e8f0' : (isBioCurr ? '#86efac' : (isChemCurr ? '#a7f3d0' : (isSocCurr ? '#fde68a' : (isArCurr ? '#a7f3d0' : (isMathCurr ? '#d8b4fe' : '#bae6fd')))));
          const wbTagColor = isEnCurr ? '#0f172a' : (isBioCurr ? '#14532d' : (isChemCurr ? '#064e3b' : (isSocCurr ? '#78350f' : (isArCurr ? '#064e3b' : (isMathCurr ? '#581c87' : '#0c4a6e')))));

          wordsBoxHtml = `
            <div style="background: #ffffff; border: 1px dashed ${wbBorder}; border-radius: 8px; padding: 0.45rem 0.75rem; margin: 0.45rem 0; font-size: 0.84rem; display: flex; flex-wrap: wrap; gap: 0.45rem; align-items: center;">
              <strong style="color: ${wbTitleColor};">📦 الكلمات / الخيارات المتاحة:</strong>
              ${ex.words_box.map(w => `<span style="background: ${wbTagBg}; border: 1px solid ${wbTagBorder}; padding: 0.18rem 0.5rem; border-radius: 5px; font-weight: 700; color: ${wbTagColor};">${useMathFmt ? formatPhysicsMath(w) : w}</span>`).join('')}
            </div>
          `;
        }

        let qListHtml = '';
        if (ex.questions && ex.questions.length > 0) {
          const seenStaticDiagIds = new Set();
          const useInlineSvg = Boolean(window.InlineDiagramEngine && window.InlineDiagramEngine.hasSubjectSupport && window.InlineDiagramEngine.hasSubjectSupport(appData.currentCurriculumId));
          qListHtml = ex.questions.map((qObj, qIdx) => {
            const isEnglishText = /[a-zA-Z]{3,}/.test(qObj.q) && isEnCurr;
            const qDir = isEnglishText ? 'ltr' : 'rtl';
            const qAlign = isEnglishText ? 'left' : 'right';
            const ansIsEnglish = /[a-zA-Z]{3,}/.test(qObj.a) && isEnCurr;
            const aDir = ansIsEnglish ? 'ltr' : 'rtl';
            const aAlign = ansIsEnglish ? 'left' : 'right';

            const solBorderColor = isEnCurr ? '#0d9488' : (isBioCurr ? '#16a34a' : (isChemCurr ? '#059669' : (isSocCurr ? '#b45309' : (isArCurr ? '#059669' : (isMathCurr ? '#7e22ce' : '#0284c7')))));
            const solBgColor = isEnCurr ? '#f0fdfa' : (isBioCurr ? '#f0fdf4' : (isChemCurr ? '#ecfdf5' : (isSocCurr ? '#fffdf5' : (isArCurr ? '#f0fdf4' : (isMathCurr ? '#fdf4ff' : '#f0f9ff')))));
            const solHeaderColor = isEnCurr ? '#0d9488' : (isBioCurr ? '#15803d' : (isChemCurr ? '#065f46' : (isSocCurr ? '#92400e' : (isArCurr ? '#059669' : (isMathCurr ? '#7e22ce' : '#0284c7')))));
            const solBodyColor = isEnCurr ? '#065f46' : (isBioCurr ? '#14532d' : (isChemCurr ? '#064e3b' : (isSocCurr ? '#78350f' : (isArCurr ? '#064e3b' : (isMathCurr ? '#701a75' : '#0c4a6e')))));

            const focusNote = (typeof window.getExerciseGuidance === 'function')
              ? window.getExerciseGuidance(appData.currentCurriculumId, ex.id, qIdx)?.focus
              : (isEnCurr && (window.ENGLISH_QUESTION_HINTS?.[ex.id + ':' + qIdx]?.focus
                  || window.ENGLISH_EXERCISE_HINTS?.[ex.id]?.focus));
            let inlineSvgHtml = '';
            if (useInlineSvg) {
              const ansDiag = window.InlineDiagramEngine.resolveForAnswer({
                currId: appData.currentCurriculumId,
                lessonId: activeLesson.id,
                questionText: `${ex.title || ''} ${qObj.q || ''}`,
                answerText: qObj.a || '',
                explicitDiagramId: qObj.diagram_id || null,
                context: 'exercise'
              });
              if (ansDiag) {
                const isDupStatic = !ansDiag.isDynamic && seenStaticDiagIds.has(ansDiag.id);
                if (!ansDiag.isDynamic) seenStaticDiagIds.add(ansDiag.id);
                inlineSvgHtml = window.InlineDiagramEngine.renderCardHTML(ansDiag, {
                  mode: isDupStatic ? 'compact-pill' : 'answer'
                });
              }
            }

            const qTrimmed = String(qObj.q || '').trim();
            const qNumMatch = (qDir === 'rtl') ? qTrimmed.match(/^(\d+|[\u0660-\u0669]+)\s*[).\-–]\s+([\s\S]+)$/) : null;
            const qPromptHtml = qNumMatch
              ? `<div class="ex-q-prompt-row"><span class="ex-q-num-badge">${qNumMatch[1]}</span><span class="ex-q-body">${useMathFmt ? formatPhysicsMath(qNumMatch[2].trim()) : qNumMatch[2].trim()}</span></div>`
              : `<div class="ex-q-body">${useMathFmt ? formatPhysicsMath(qTrimmed) : qTrimmed}</div>`;
            const aTrimmed = String(qObj.a || '').trim();

            return `
              <div class="ex-question-item">
                <div class="ex-question-prompt" style="direction: ${qDir}; text-align: ${qAlign};">${qPromptHtml}</div>
                ${(qObj.options && qObj.options.length > 0) ? `
                  <div style="display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0.35rem 0 0.2rem; font-size: 0.8rem; direction: ${qDir};">
                    ${qObj.options.map(opt => `<span style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 0.15rem 0.45rem; border-radius: 4px; color: var(--slate-700); font-weight: 600;">${useMathFmt ? formatPhysicsMath(opt) : opt}</span>`).join('')}
                  </div>
                ` : ''}
                ${qObj.q_ar ? `<div style="font-size: 0.76rem; color: var(--slate-500); margin-top: 0.15rem;">${useMathFmt ? formatPhysicsMath(qObj.q_ar) : qObj.q_ar}</div>` : ''}
                <div class="ex-tutor-actions">
                  <button type="button" class="ex-tutor-btn ex-tutor-hint-btn" data-action="ask-tutor-exercise" data-chunk-idx="${idx}" data-ex-idx="${exIdx}" data-q-idx="${qIdx}" data-mode="hint">💡 تلميح</button>
                  <button type="button" class="ex-tutor-btn ex-tutor-simplify-btn" data-action="ask-tutor-exercise" data-chunk-idx="${idx}" data-ex-idx="${exIdx}" data-q-idx="${qIdx}" data-mode="simplify">🤖 بسّط الحل</button>
                </div>
                <div class="exam-model-answer-box hidden" id="sol_${exId}_${qIdx}" style="margin-top: 0.45rem; padding: 0.6rem 0.85rem; font-size: 0.85rem; border-left: 3.5px solid ${solBorderColor}; background: ${solBgColor}; border-radius: 6px;">
                  <div class="sol-tutor-header-row" style="color: ${solHeaderColor};">
                    <span style="display: inline-flex; align-items: center; gap: 0.3rem;"><span>✅</span> الحل النموذجي والشرح:</span>
                    <button type="button" class="sol-tutor-simplify-btn" data-action="ask-tutor-exercise" data-chunk-idx="${idx}" data-ex-idx="${exIdx}" data-q-idx="${qIdx}" data-mode="step_by_step">🪜 فكّك الخطوات مع المعلم</button>
                  </div>
                  <div style="direction: ${aDir}; text-align: ${aAlign}; font-weight: 600; color: ${solBodyColor}; white-space: pre-wrap; line-height: 1.7;">${typeof formatHighlightedExerciseAnswer === 'function' ? formatHighlightedExerciseAnswer(qTrimmed, aTrimmed, { options: qObj.options, wordsBox: ex.words_box, exerciseTitle: ex.title, exerciseTitleAr: ex.title_ar, isEnglish: isEnCurr, useMathFmt }) : (useMathFmt ? formatPhysicsMath(typeof formatInlineBoldHtml === 'function' ? formatInlineBoldHtml(aTrimmed) : aTrimmed) : (typeof formatInlineBoldHtml === 'function' ? formatInlineBoldHtml(aTrimmed) : aTrimmed))}</div>
                  ${focusNote ? `<p class="exercise-focus-note"><strong>قاعدة هذا البند</strong> ${(() => { const fnHtml = typeof formatInlineBoldHtml === 'function' ? formatInlineBoldHtml(escapeHtml(focusNote)) : escapeHtml(focusNote); return useMathFmt ? formatPhysicsMath(fnHtml) : fnHtml; })()}</p>` : ''}
                  ${inlineSvgHtml}
                </div>
              </div>
            `;
          }).join('');
        }

        const cardBorder = isEnCurr ? '#e2e8f0' : (isBioCurr ? '#86efac' : (isChemCurr ? '#a7f3d0' : (isSocCurr ? '#fde68a' : (isArCurr ? '#a7f3d0' : (isMathCurr ? '#e9d5ff' : '#bae6fd')))));
        const cardBadgeBg = isEnCurr ? '#ccfbf1' : (isBioCurr ? '#dcfce7' : (isChemCurr ? '#d1fae5' : (isSocCurr ? '#fef3c7' : (isArCurr ? '#ecfdf5' : (isMathCurr ? '#f3e8ff' : '#e0f2fe')))));
        const cardBadgeColor = isEnCurr ? '#0f766e' : (isBioCurr ? '#15803d' : (isChemCurr ? '#064e3b' : (isSocCurr ? '#92400e' : (isArCurr ? '#065f46' : (isMathCurr ? '#6b21a8' : '#0284c7')))));
        const exPagesAttr = (typeof extractExercisePages === 'function') ? extractExercisePages(ex).join(',') : '';

        exercisesContentHtml += `
          <div class="activity-exercise-card" data-ex-pages="${escapeHtml(exPagesAttr)}" style="background: #ffffff; border: 1.5px solid ${cardBorder}; border-radius: 12px; padding: 0.95rem; margin-bottom: 0.85rem; box-shadow: 0 2px 6px rgba(0,0,0,0.03);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.45rem; flex-wrap: wrap; gap: 0.4rem;">
              <div>
                <span class="badge" style="background: ${cardBadgeBg}; color: ${cardBadgeColor}; font-weight: 800; font-size: 0.76rem; padding: 0.2rem 0.55rem; border-radius: 5px;">${typeof formatExerciseNumDisplay === 'function' ? formatExerciseNumDisplay(ex.num || `التمرين ${exIdx+1}`) : (ex.num || `التمرين ${exIdx+1}`)}</span>
                <h4 style="display: inline; font-size: 0.94rem; font-weight: 800; margin-right: 0.4rem; color: var(--slate-900);">${useMathFmt ? formatPhysicsMath(ex.title) : ex.title}</h4>
                ${ex.title_ar ? `<div style="font-size: 0.78rem; color: ${isBioCurr ? '#15803d' : (isChemCurr ? '#065f46' : (isSocCurr ? '#92400e' : (isArCurr ? '#059669' : (isMathCurr ? '#6b21a8' : 'var(--slate-500)'))))}; margin-top: 0.15rem; font-weight: 600;">${ex.title_ar}</div>` : ''}
              </div>
              <div style="display: flex; gap: 0.35rem; align-items: center;">
                <button class="exam-toggle-sol-btn" id="btn_sol_${exId}" data-action="toggle-activity-card-solutions" data-arg="${exId}" data-count="${ex.questions ? ex.questions.length : 0}" ${isBioCurr ? 'style="background: #f0fdf4; color: #15803d; border: 1px solid #86efac;"' : (isChemCurr ? 'style="background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0;"' : (isSocCurr ? 'style="background: #fffbeb; color: #92400e; border: 1px solid #fde68a;"' : (isArCurr ? 'style="background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0;"' : (isMathCurr ? 'style="background: #faf5ff; color: #6b21a8; border: 1px solid #d8b4fe;"' : ''))))}>
                  <span>👁️</span> إظهار الحل
                </button>
                ${isEnCurr ? `
                  <button class="mini-listen-btn" data-action="speak-snippet" data-text="${escapeForAttribute(ex.title + '. ' + (ex.questions || []).map(q => q.q).join(' '))}" data-lang="en">
                    🔊 استماع
                  </button>
                ` : ''}
              </div>
            </div>
            ${wordsBoxHtml}
            <div style="margin-top: 0.6rem;">
              ${qListHtml}
            </div>
          </div>
        `;
      });

      exercisesContentHtml += `</div>`;
    }

            let chunkDiagramHtml = '';
    // الوسيلة التفاعلية (الزهرة أو لعبة التصنيف بالصور) تغني عن بطاقة اللوحة في مقطعها
    if (ch.diagram_id && !ch.interactive && (!ch.sort || ch.sort.words)) {
      const diagPools = [
        window.ENGLISH_DIAGRAMS,
        window.G5_SCIENCE_DIAGRAMS,
        window.G5_MATH_DIAGRAMS,
        window.G5_ENGLISH_DIAGRAMS,
        window.G5_ARABIC_GRAMMAR_DIAGRAMS,
        window.G5_ARABIC_READING_DIAGRAMS,
        window.G5_ISLAMIC_DIAGRAMS,
        window.G5_SOCIAL_DIAGRAMS,
        window.BIOLOGY_DIAGRAMS,
        window.CHEMISTRY_DIAGRAMS,
        window.MATH_DIAGRAMS,
        window.PHYSICS_DIAGRAMS,
        window.SOCIAL_DIAGRAMS,
        window.ISLAMIC_DIAGRAMS,
        window.ARABIC_DIAGRAMS
      ];
      let diag = null;
      for (const pool of diagPools) {
        if (!diag && Array.isArray(pool)) diag = pool.find(d => d.id === ch.diagram_id);
      }
      if (diag) {
        const did = String(diag.id || '');
        const cid = Number(appData.currentCurriculumId);
        const isEnDiag = did.startsWith('diag_en_') || cid === 3;
        const isG5SciDiag = did.startsWith('diag_g5_sci_') || cid === 501;
        const isG5MathDiag = did.startsWith('diag_g5_math_') || cid === 502;
        const isG5EnDiag = did.startsWith('diag_g5_en_') || cid === 503;
        const isG5ArGramDiag = did.startsWith('diag_g5_argram_') || cid === 504;
        const isG5ArReadDiag = did.startsWith('diag_g5_read_') || cid === 505;
        const isG5IslDiag = did.startsWith('diag_g5_isl_') || cid === 506;
        const isG5SocDiag = did.startsWith('diag_g5_soc_') || cid === 507;
        const isSocDiag = did.startsWith('diag_soc_') || cid === 9;
        const isIsDiag = did.startsWith('diag_is_') || cid === 6;
        const isArDiag = did.startsWith('diag_ar_') || cid === 4 || cid === 5;
        const isBioDiag = did.startsWith('diag_bio_') || cid === 11;
        const isMathDiag = did.startsWith('diag_math_') || cid === 8;
        const isPhysicsDiag = did.startsWith('diag_phy_') || cid === 7 || (window.PHYSICS_DIAGRAMS && window.PHYSICS_DIAGRAMS.some(p => p.id === did));
        const themeCfg = isG5SocDiag
          ? { borderCol: '#c2410c', bgLight: '#fff7ed', textDark: '#7c2d12', icon: '🗺️', diagTypeLabel: 'مخطط وخريطة — اجتماعيات الخامس الابتدائي', diagExplainLabel: '💡 خلاصة اللوحة: ', openSubject: 'g5_social' }
          : isG5ArReadDiag
          ? { borderCol: '#be123c', bgLight: '#fff1f2', textDark: '#881337', icon: '📖', diagTypeLabel: 'مخطط توضيحي — قراءة الخامس الابتدائي', diagExplainLabel: '💡 خلاصة اللوحة: ', openSubject: 'g5_arabic_reading' }
          : isG5IslDiag
          ? { borderCol: '#065f46', bgLight: '#ecfdf5', textDark: '#064e3b', icon: '🕌', diagTypeLabel: 'مخطط توضيحي — إسلامية الخامس الابتدائي', diagExplainLabel: '💡 خلاصة اللوحة: ', openSubject: 'g5_islamic' }
          : isG5ArGramDiag
          ? { borderCol: '#b45309', bgLight: '#fffbeb', textDark: '#78350f', icon: '🖋️', diagTypeLabel: 'مخطط نحوي — قواعد الخامس الابتدائي', diagExplainLabel: '💡 الخلاصة النحوية للوحة: ', openSubject: 'g5_arabic_grammar' }
          : isG5EnDiag
          ? { borderCol: '#4f46e5', bgLight: '#eef2ff', textDark: '#312e81', icon: '📘', diagTypeLabel: 'مخطط لغوي — إنجليزية الخامس الابتدائي', diagExplainLabel: '💡 الخلاصة اللغوية للوحة: ', openSubject: 'g5_english' }
          : isG5MathDiag
          ? { borderCol: '#2563eb', bgLight: '#eff6ff', textDark: '#1e3a8a', icon: '📐', diagTypeLabel: 'لوحة هندسية وبيانية — رياضيات الخامس الابتدائي', diagExplainLabel: '💡 الخلاصة الرياضية للوحة: ', openSubject: 'g5_math' }
          : isG5SciDiag
          ? { borderCol: '#059669', bgLight: '#ecfdf5', textDark: '#065f46', icon: '🌱', diagTypeLabel: 'لوحة توضيحية — علوم الخامس الابتدائي', diagExplainLabel: '💡 الخلاصة العلمية للوحة: ', openSubject: 'g5_science' }
          : isEnDiag
          ? { borderCol: '#4f46e5', bgLight: '#eef2ff', textDark: '#3730a3', icon: '📘', diagTypeLabel: 'مخطط / بطاقة إنجليزية', diagExplainLabel: '💡 الخلاصة اللغوية والتطبيقية: ', openSubject: 'english' }
          : isSocDiag
          ? { borderCol: '#0f766e', bgLight: '#f0fdfa', textDark: '#115e59', icon: '🗺️', diagTypeLabel: 'خريطة / لوحة تفاعلية', diagExplainLabel: '💡 الخلاصة الجغرافية / التاريخية: ', openSubject: 'social' }
          : isIsDiag
          ? { borderCol: '#047857', bgLight: '#ecfdf5', textDark: '#065f46', icon: '🕌', diagTypeLabel: 'لوحة إسلامية وتجويدية', diagExplainLabel: '💡 الخلاصة الشرعية المرافقة: ', openSubject: 'islamic' }
          : isArDiag
          ? { borderCol: '#b45309', bgLight: '#fffbeb', textDark: '#92400e', icon: '🖋️', diagTypeLabel: 'مخطط نحوي / إملائي', diagExplainLabel: '💡 الخلاصة النحوية المرافقة: ', openSubject: 'arabic' }
          : isMathDiag
          ? { borderCol: '#7e22ce', bgLight: '#faf5ff', textDark: '#581c87', icon: '📐', diagTypeLabel: 'لوحة هندسية وبيانية', diagExplainLabel: '💡 الشرح الهندسي المرافق للرسم: ', openSubject: 'math' }
          : isPhysicsDiag
          ? { borderCol: '#0284c7', bgLight: '#f0f9ff', textDark: '#0369a1', icon: '⚛️', diagTypeLabel: 'لوحة توضيحية فيزيائية', diagExplainLabel: '💡 الشرح العلمي المرافق للرسم: ', openSubject: 'physics' }
          : isBioDiag
          ? { borderCol: '#16a34a', bgLight: '#f0fdf4', textDark: '#166534', icon: '🧬', diagTypeLabel: 'لوحة توضيحية علمية', diagExplainLabel: '💡 الشرح العلمي المرافق للرسم: ', openSubject: 'biology' }
          : { borderCol: '#059669', bgLight: '#ecfdf5', textDark: '#065f46', icon: '🧪', diagTypeLabel: 'لوحة توضيحية علمية', diagExplainLabel: '💡 الشرح العلمي المرافق للرسم: ', openSubject: 'chemistry' };
        const { borderCol, bgLight, textDark, icon, diagTypeLabel, diagExplainLabel, openSubject } = themeCfg;
        const scopedChunkSvg = window.InlineDiagramEngine ? window.InlineDiagramEngine.scopeSvgIds(diag.svg) : diag.svg;

        chunkDiagramHtml = `
          <div class="chunk-diagram-card" style="margin: 0.85rem 0; background: #ffffff; border: 2px solid ${borderCol}; border-radius: 12px; padding: 0.85rem; box-shadow: 0 4px 14px rgba(0,0,0,0.06); max-width: 100%; min-width: 0; overflow: hidden;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem; border-bottom: 1px dashed #cbd5e1; padding-bottom: 0.45rem; flex-wrap: wrap; gap: 0.4rem;">
              <div style="display: flex; align-items: center; gap: 0.45rem; min-width: 0; flex: 1 1 180px;">
                <span style="font-size: 1.3rem; flex-shrink: 0;">${icon}</span>
                <div style="min-width: 0; flex: 1;">
                  <strong style="display: block; color: #0f172a; font-size: 0.95rem; overflow-wrap: anywhere; word-break: break-word;">${useSciMathFmt ? formatPhysicsMath(diag.title) : diag.title}</strong>
                  <div style="font-size: 0.72rem; color: ${textDark}; font-weight: 700;">${diagTypeLabel} • ${diag.category}</div>
                </div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-action="open-diagram-modal" data-subject="${openSubject}" data-id="${diag.id}" style="font-size: 0.74rem; padding: 0.25rem 0.65rem; background: ${bgLight}; border: 1px solid ${borderCol}; color: ${textDark}; font-weight: 800; flex-shrink: 0;">
                🔍 تكبير وفحص اللوحة التوضيحية
              </button>
            </div>
            <div role="button" tabindex="0" aria-label="تكبير وفحص ${escapeForAttribute(diag.title)}" data-activate-keys="true" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.5rem; display: flex; justify-content: center; align-items: center; cursor: pointer; min-width: 0; max-width: 100%; overflow: hidden;" data-action="open-diagram-modal" data-subject="${openSubject}" data-id="${diag.id}" title="انقر لتكبير وفحص اللوحة التوضيحية">
              <div style="width: 100%; max-width: 650px; min-width: 0; overflow: hidden;">
                ${scopedChunkSvg}
              </div>
            </div>
            <div style="margin-top: 0.5rem; background: ${bgLight}; border-right: 4px solid ${borderCol}; padding: 0.45rem 0.75rem; border-radius: 6px; font-size: 0.82rem; color: ${textDark}; line-height: 1.5; overflow-wrap: anywhere;">
              <strong>${diagExplainLabel}</strong>${useSciMathFmt ? formatPhysicsMath(diag.summary) : diag.summary}
            </div>
          </div>
        `;
      }
    }

    const ckPagesList = (ckInfo.pages && ckInfo.pages.length > 0) ? ckInfo.pages : [page];
    const ckRangeTxt = ckPagesList.length > 0 ? fmtPageRange(ckPagesList) : String(page);
    const pageLabel = isActivity
      ? `${isEnCurr ? 'كراس النشاط' : bookLabels.activityShort} ص (${ckRangeTxt})`
      : `${hasDualBookCurr ? bookLabels.studentShort : 'الكتاب'} ص (${ckRangeTxt})`;
    const pageImgBtn = ckPagesList.length > 1
      ? ckPagesList.map((p) => (
          isActivity
            ? `<button type="button" class="mini-listen-btn chunk-page-img-btn" style="background: #0d9488; color: #ffffff; font-weight: 700;" data-action="open-book-page-modal" data-curr-id="${currId}" data-page="${p}" data-title="${escapeForAttribute(activeLesson.title)}" data-book-type="activity">📝 ${isEnCurr ? 'النشاط' : 'التمرينات'} ص ${p}</button>`
            : `<button type="button" class="mini-listen-btn chunk-page-img-btn" style="background: var(--slate-200); color: var(--slate-700);" data-action="open-book-page-modal" data-curr-id="${currId}" data-page="${p}" data-title="${escapeForAttribute(activeLesson.title)}" data-book-type="student">📖 ص ${p}</button>`
        )).join(' ')
      : (isActivity
          ? `<button type="button" class="mini-listen-btn chunk-page-img-btn" style="background: #0d9488; color: #ffffff; font-weight: 700;" data-action="open-book-page-modal" data-curr-id="${currId}" data-page="${page}" data-title="${escapeForAttribute(activeLesson.title)}" data-book-type="activity">📝 صورة صفحة ${isEnCurr ? 'النشاط' : 'التمرينات'} (${page})</button>`
          : `<button type="button" class="mini-listen-btn chunk-page-img-btn" style="background: var(--slate-200); color: var(--slate-700);" data-action="open-book-page-modal" data-curr-id="${currId}" data-page="${page}" data-title="${escapeForAttribute(activeLesson.title)}" data-book-type="student">📖 صورة صفحة (${page})</button>`);

    const chunkReadableText = isEnCurr ? getEnglishChunkReadableText(ch) : '';
    const hasReadableAudio = isEnCurr && !isActivity && /[a-zA-Z]{3,}/.test(chunkReadableText);

    const rawHeading = heading.length > 50 ? heading.substring(0, 48) + '...' : heading;
    const displayHeading = useSciMathFmt ? formatPhysicsMath(rawHeading) : rawHeading;
    const plainChunkLen = String(text || '').replace(/<[^>]+>/g, '').trim().length;
    const canSimplifyChunk = !hasExercises && plainChunkLen > 60;

    // اللوحة بعد الشرح وقبل الأسئلة
    const diagramAfterText = textContentHtml ? chunkDiagramHtml : '';

    // التمارين تُطوى في عرض الخطوات إن سبقها شرح، وإلا فهي خطوة التدريب نفسها
    let exercisesBlockHtml = '';
    if (exercisesContentHtml) {
      exercisesBlockHtml = `<div class="chunk-exercises" id="chunkExercises_${idx}">${exercisesContentHtml}</div>`;
      if (textContentHtml) {
        const questionCount = ch.exercises.reduce((sum, ex) => sum + ((ex && ex.questions) || []).length, 0);
        const countLabel = questionCount
          ? countAr(questionCount, { one: 'سؤال واحد', two: 'سؤالان', few: 'أسئلة', many: 'سؤالاً', hundred: 'سؤال' })
          : 'التمارين';
        exercisesBlockHtml = `<button type="button" class="chunk-practice-toggle" data-action="chunk-practice-toggle" aria-expanded="false" aria-controls="chunkExercises_${idx}">✏️ تدرّب (${countLabel})</button>` + exercisesBlockHtml;
      }
    }
    const innerContentHtml = [textContentHtml + diagramAfterText, exercisesBlockHtml]
      .filter(Boolean)
      .join('<div style="margin-top: 0.85rem;"></div>');

    box.innerHTML = `
      <div class="chunk-meta" ${isActivity ? 'style="background: #e6fffa; border-color: #b2f5ea;"' : ''}>
        <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
          <span>📌 <span class="chunk-meta-heading">${displayHeading} - </span>${pageLabel}</span>
          ${pageImgBtn}
        </div>
        <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">
          ${canSimplifyChunk ? `
            <button type="button" class="chunk-tutor-btn" data-action="ask-tutor-chunk" data-chunk-idx="${idx}" data-mode="simplify">
              🤖 بسّط الفقرة
            </button>
          ` : ''}
          ${hasReadableAudio ? `
            <button class="mini-listen-btn" data-action="speak-snippet" data-text="${escapeForAttribute(chunkReadableText)}" data-lang="en">
              🔊 قراءة نصوص القطعة
            </button>
          ` : ''}
        </div>
      </div>
      ${innerContentHtml}
      ${diagramAfterText ? '' : chunkDiagramHtml}
    `;
    chunksContainer.appendChild(box);
    mountChunkWidgets(box, ch, currId, activeLesson.id);
  });

  // إسناد نص القرآن الكريم (شرط ترخيص مشروع تنزيل): في نهاية الدرس كاملاً وفي خطوته الأخيرة
  if (activeLesson.quranSource === true) {
    const source = document.createElement('p');
    source.className = 'lesson-quran-source';
    source.innerHTML = 'نص الآيات: <a href="https://tanzil.net" target="_blank" rel="noopener">مشروع تنزيل</a>';
    chunksContainer.appendChild(source);
  }

  // بطاقة التحدي واختبار الفصل المخصص المباشر بنهاية الدرس - إعداد المهندس أسامة خليل هاشم
  if (activeChapter) {
    const quizBanner = document.createElement('div');
    quizBanner.className = 'study-chapter-quiz-banner';
    quizBanner.style.cssText = 'margin-top: 2rem; background: linear-gradient(135deg, #eff6ff 0%, #e0e7ff 100%); border: 2px dashed #6366f1; border-radius: 12px; padding: 1.25rem 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; box-shadow: var(--shadow-sm);';
    quizBanner.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.85rem;">
        <div style="width: 44px; height: 44px; border-radius: 10px; background: #4f46e5; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 1.35rem; font-weight: 800; flex-shrink: 0;">📝</div>
        <div>
          <div style="font-weight: 800; font-size: 0.95rem; color: #1e1b4b;">اختبر معلوماتك في "${activeChapter.title}"</div>
          <div style="font-size: 0.78rem; color: #4338ca; margin-top: 0.15rem;">منشئ الاختبار المخصص: اختر الدروس وعدد الأسئلة والصعوبة أو اطبع ورقة (A4) — إعداد المهندس أسامة خليل هاشم</div>
        </div>
      </div>
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
        <button type="button" class="btn btn-primary" style="background: #4f46e5; font-size: 0.85rem; padding: 0.6rem 1.15rem; font-weight: 800; border-radius: 8px; box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);" data-action="open-custom-quiz-builder" data-curr-id="${currId}" data-chapter-id="${activeChapter.id}">
          🛠️ تخصيص وبدء اختبار الفصل
        </button>
        <button type="button" class="btn btn-secondary" style="font-size: 0.8rem; padding: 0.55rem 0.9rem; font-weight: 800; border-radius: 8px;" data-action="start-chapter-quiz" data-curr-id="${currId}" data-chapter-id="${activeChapter.id}">
          ⚡ اختبار سريع (10 أسئلة)
        </button>
        <button type="button" class="btn btn-secondary" style="font-size: 0.8rem; padding: 0.55rem 0.9rem; font-weight: 800; border-radius: 8px; background: #ffffff; color: #3730a3; border-color: #a5b4fc;" data-action="open-flashcards" data-curr-id="${currId}" data-chapter-id="${escapeHtml(String(activeChapter.id))}">
          🗂️ بطاقات مراجعة الفصل (SRS)
        </button>
      </div>
    `;
    chunksContainer.appendChild(quizBanner);
  }

  if (window.LessonSteps) {
    window.LessonSteps.mount({ container: chunksContainer, currId, lesson: activeLesson, chapter: activeChapter, chapters, chunks });
  }

  // القفز والوميض عند الانتقال من محرك البحث الشامل أو شريط القفز السريع إلى مقطع أو تمرين محدد
  if (
    window._pendingSearchHighlight &&
    (!window._pendingSearchHighlight.currId || Number(window._pendingSearchHighlight.currId) === Number(currId)) &&
    String(window._pendingSearchHighlight.lessonId) === String(activeLesson.id)
  ) {
    const pending = window._pendingSearchHighlight;
    window._pendingSearchHighlight = null;
    requestAnimationFrame(() => {
      const targetPageStr = pending.targetPage ? String(pending.targetPage) : '';
      const targetBook = pending.bookType || null;
      const allBoxes = Array.from(chunksContainer.querySelectorAll('.chunk-box'));
      const boxMatchesBook = (box) => !targetBook || targetBook === 'all' || box.getAttribute('data-chunk-book') === targetBook;
      const boxContainsPage = (box) => {
        if (!targetPageStr) return true;
        const list = (box.getAttribute('data-chunk-pages') || '').split(',').filter(Boolean);
        return list.includes(targetPageStr);
      };

      let targetBox = null;
      // 1. البحث بمعرّف المقطع مع التحقق من الكتاب وعضوية الصفحة
      if (pending.chunkId !== undefined && pending.chunkId !== null) {
        const byId = allBoxes.find(b => b.getAttribute('data-chunk-id') === String(pending.chunkId));
        if (byId && boxMatchesBook(byId) && boxContainsPage(byId)) targetBox = byId;
      }
      // 2. البحث بفهرس المقطع مع التحقق من الكتاب وعضوية الصفحة
      if (!targetBox && Number.isInteger(pending.chunkIdx)) {
        const byIdx = allBoxes.find(b => b.getAttribute('data-chunk-idx') === String(pending.chunkIdx));
        if (byIdx && boxMatchesBook(byIdx) && boxContainsPage(byIdx)) targetBox = byIdx;
      }
      // 3. مسح جميع مقاطع الكتاب المطلوب للعثور على المقطع أو بطاقة التمرين التي تضم الصفحة المطلوبة
      let targetEl = null;
      if (!targetBox && targetBook === 'activity' && targetPageStr) {
        const abBoxes = allBoxes.filter(b => b.getAttribute('data-chunk-book') === 'activity');
        for (const abBox of abBoxes) {
          const matchedCard = Array.from(abBox.querySelectorAll('.activity-exercise-card')).find(card => {
            const pList = (card.getAttribute('data-ex-pages') || '').split(',').filter(Boolean);
            return pList.includes(targetPageStr);
          });
          if (matchedCard) {
            targetBox = abBox;
            targetEl = matchedCard;
            break;
          }
        }
        if (!targetBox) {
          targetBox = abBoxes.find(b => boxContainsPage(b)) || null;
        }
      } else if (!targetBox && targetPageStr) {
        targetBox = allBoxes.find(b => boxMatchesBook(b) && boxContainsPage(b)) || null;
      } else if (!targetBox && targetBook === 'activity' && !targetPageStr) {
        targetBox = allBoxes.find(b => b.getAttribute('data-chunk-book') === 'activity') || null;
      } else if (!targetBox && !targetPageStr && Number.isInteger(pending.chunkIdx)) {
        const byIdx = allBoxes.find(b => b.getAttribute('data-chunk-idx') === String(pending.chunkIdx));
        if (byIdx && boxMatchesBook(byIdx)) targetBox = byIdx;
      }

      if (targetBox && !targetEl && targetBook === 'activity' && targetPageStr) {
        const matchedCard = Array.from(targetBox.querySelectorAll('.activity-exercise-card')).find(card => {
          const pList = (card.getAttribute('data-ex-pages') || '').split(',').filter(Boolean);
          return pList.includes(targetPageStr);
        });
        targetEl = matchedCard || targetBox;
      } else if (!targetEl) {
        targetEl = targetBox;
      }

      // قدّم الصفحة المطلوبة من دون استبدال زر الصفحة الأولى.
      if (targetBox && targetPageStr && boxContainsPage(targetBox)) {
        const buttons = Array.from(targetBox.querySelectorAll('.chunk-page-img-btn'));
        const selected = buttons.find(btn => btn.dataset.page === targetPageStr);
        if (selected) {
          selected.classList.add('book-page-selected');
          selected.setAttribute('aria-current', 'page');
          if (selected !== buttons[0]) buttons[0].before(selected);
        }
      }

      if (targetEl) {
        if (window.LessonSteps) {
          window.LessonSteps.openPractice(targetBox);
          window.LessonSteps.reveal(targetEl);
        }
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetEl.classList.remove('search-target-flash');
        void targetEl.offsetWidth;
        targetEl.classList.add('search-target-flash');
        setTimeout(() => targetEl.classList.remove('search-target-flash'), 2200);
      }
    });
  }

  const studyTab = document.getElementById('tab-study');
  if (studyTab && !studyTab.classList.contains('hidden') && window.A11yManager && typeof window.A11yManager.announce === 'function') {
    window.A11yManager.announce(`تم تحميل الدرس: ${activeLesson.title}`);
  }
  initLessonSelectionTutorPopover();
}

// ----------------------------------------------------
// إدارة المعرض البصري وقارئ المكتبة الرقمية وتصفح الكتب المدرسية
// ----------------------------------------------------
let currentBookZoom = 1;
let currentPageAudioText = '';
let currentModalBookCurrId = 3;
let currentModalEnglishBookType = 'student'; // 'student' or 'activity'
let currentModalBookPage = 1;

function bindBookModalSwipe() {
  const wrapper = document.getElementById('bookPageImgWrapper');
  if (!wrapper || wrapper.dataset.swipeBound === '1') return;
  wrapper.dataset.swipeBound = '1';
  let startX = 0;
  let startY = 0;
  wrapper.addEventListener('touchstart', (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  wrapper.addEventListener('touchend', (e) => {
    if (!e.changedTouches || e.changedTouches.length !== 1) return;
    if (currentBookZoom > 1.05) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 60 && Math.abs(dy) < 70 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) navModalBookPage(1);
      else navModalBookPage(-1);
    }
  }, { passive: true });
}

// دالة مساعدة لتحديد إجمالي صفحات الكتاب المعتمد بدقة
function getCurriculumMaxPages(currId, bookType = 'student') {
  const id = Number(currId);
  const reg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(id) : null;
  if (reg) {
    if (bookType === 'activity' && reg.activityPagesCount) {
      return reg.activityPagesCount;
    }
    if (reg.pagesCount) return reg.pagesCount;
  }
  return 100;
}

// فتح المكتبة الرقمية العامة وتصفح صفحات الكتب المدرسية المعتمدة
function openDigitalLibraryReader(currId = 3, pageNum = 4, bookType = 'student') {
  currentModalBookCurrId = Number(currId) || 3;
  currentModalEnglishBookType = bookType || 'student';
  currentModalBookPage = Number(pageNum) || 1;
  bindBookModalSwipe();
  renderDigitalLibraryPage();
  const modal = document.getElementById('bookPageModal');
  if (modal) modal.classList.remove('hidden');
}

function switchEnglishBookType(type) {
  if (audioPlayer.isPlaying) audioPlayer.stop();
  currentModalEnglishBookType = type;
  currentModalBookPage = 1;
  renderDigitalLibraryPage();
}

function switchModalBookCurr(currId) {
  if (audioPlayer.isPlaying) audioPlayer.stop();
  currentModalBookCurrId = Number(currId);
  currentModalBookPage = 1;
  renderDigitalLibraryPage();
}

function navModalBookPage(delta) {
  if (audioPlayer.isPlaying) audioPlayer.stop();
  const maxPages = getCurriculumMaxPages(currentModalBookCurrId, currentModalEnglishBookType);
  let nextP = currentModalBookPage + delta;
  if (nextP < 1) nextP = 1;
  if (nextP > maxPages) nextP = maxPages;
  currentModalBookPage = nextP;
  renderDigitalLibraryPage();
}

function goToModalBookPage(p) {
  if (audioPlayer.isPlaying) audioPlayer.stop();
  const maxPages = getCurriculumMaxPages(currentModalBookCurrId, currentModalEnglishBookType);
  let targetP = Number(p);
  if (isNaN(targetP) || targetP < 1) targetP = 1;
  if (targetP > maxPages) targetP = maxPages;
  currentModalBookPage = targetP;
  renderDigitalLibraryPage();
}

function renderDigitalLibraryPage(lessonTitle = '') {
  bindBookModalSwipe();
  const modal = document.getElementById('bookPageModal');
  const img = document.getElementById('bookPageModalImg');
  const title = document.getElementById('bookPageModalTitle');
  const subtitle = document.getElementById('bookPageModalSubtitle');
  const currSelect = document.getElementById('modalBookCurrSelect');
  const pageSelect = document.getElementById('modalBookPageSelect');
  const totalLbl = document.getElementById('modalBookTotalPagesLbl');

  if (!modal || !img) return;

  const currId = currentModalBookCurrId;
  const pageNum = currentModalBookPage;
  const reg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(currId) : null;
  const isEn = reg ? Boolean(reg.isEnglish) : (currId === 3);
  const hasDualBook = Boolean(reg && reg.activityPagesCount && reg.activity_image_folder);
  const isActivity = hasDualBook && (currentModalEnglishBookType === 'activity');

  let folder = '';
  let bookName = (reg && reg.bookName) || "كتاب اللغة الإنجليزية (Student's Book)";
  let maxPages = getCurriculumMaxPages(currId, currentModalEnglishBookType);

  if (isActivity) {
    folder = (reg.activity_image_folder.endsWith('/') ? reg.activity_image_folder : reg.activity_image_folder + '/');
    bookName = (reg && reg.activityBookName) || 'كراس النشاط (Activity Book)';
  } else if (reg && reg.image_folder) {
    folder = reg.image_folder + '/';
  }

  // محول نمط الكتاب للمناهج ذات الكتابين (كتاب الطالب/التلميذ مقابل كراس النشاط/التمرينات)
  const engTypeWrapper = document.getElementById('modalEnglishBookTypeWrapper');
  if (engTypeWrapper) {
    engTypeWrapper.style.display = hasDualBook ? 'inline-flex' : 'none';
    const btnSb = document.getElementById('modalBtnStudentBook');
    const btnAb = document.getElementById('modalBtnActivityBook');
    if (btnSb && btnAb) {
      btnSb.textContent = isEn ? "📖 كتاب الطالب (SB)" : "📖 كتاب التلميذ";
      btnAb.textContent = isEn ? "📝 كراس النشاط (AB)" : "📝 كتاب التمرينات";
      if (isActivity) {
        btnAb.style.background = '#0f766e';
        btnAb.style.color = '#ffffff';
        btnAb.style.border = '1px solid #115e59';
        btnSb.style.background = 'var(--surface)';
        btnSb.style.color = 'var(--slate-700)';
        btnSb.style.border = '1px solid var(--slate-300)';
      } else {
        btnSb.style.background = '#4338ca';
        btnSb.style.color = '#ffffff';
        btnSb.style.border = '1px solid var(--primary-dark)';
        btnAb.style.background = 'var(--surface)';
        btnAb.style.color = 'var(--slate-700)';
        btnAb.style.border = '1px solid var(--slate-300)';
      }
    }
  }

  if (title) title.innerText = `📖 المكتبة الرقمية: ${bookName}`;
  if (subtitle) {
    subtitle.innerText = lessonTitle 
      ? `صفحة (${pageNum} من ${maxPages}) • ${lessonTitle} - إعداد المهندس أسامة خليل هاشم`
      : `صفحة (${pageNum} من ${maxPages}) • وفق كتاب الوزارة - إعداد المهندس أسامة خليل هاشم`;
  }

  const missingNotice = document.getElementById('bookPageMissingNotice');
  const missingTitle = document.getElementById('bookPageMissingTitle');
  const missingDesc = document.getElementById('bookPageMissingDesc');
  const missingActions = document.getElementById('bookPageMissingActions');

  if (missingNotice) missingNotice.classList.add('hidden');
  if (reg && reg.hasScannedPages === false) {
    img.style.display = 'none';
    img.removeAttribute('src');
    if (missingNotice) {
      if (missingTitle) missingTitle.innerText = 'صور صفحات الكتاب غير مرفقة بعد لهذه الوحدة التجريبية';
      if (missingDesc) missingDesc.innerText = 'تعتمد هذه الوحدة التجريبية على المحتوى التفاعلي الكامل والرسوم التوضيحية المتجهية (SVG). ستُربط صور الصفحات الأصلية فور توفير ملف PDF.';
      if (missingActions) {
        missingActions.innerHTML = `
          <button type="button" class="btn btn-primary btn-sm" data-action="book-modal-goto-study" data-curr-id="${currId}">📚 الانتقال لقاعة المذاكرة</button>
          <button type="button" class="btn btn-secondary btn-sm" data-action="open-diagrams-gallery" data-subject="${reg.key}">🎨 فتح أطلس الرسوم (SVG)</button>
        `;
      }
      missingNotice.classList.remove('hidden');
    }
    return;
  }
  img.style.display = 'block';
  img.onerror = function() {
    img.style.display = 'none';
    if (missingNotice) {
      if (missingTitle) missingTitle.innerText = `تعذر عرض صفحة الكتاب (ص ${pageNum})`;
      if (missingDesc) missingDesc.innerText = 'تأكد من الاتصال بالإنترنت عند فتح الصفحة لأول مرة ليتم تخزينها محلياً، أو انتقل لقاعة المذاكرة لقراءة النص الكامل.';
      if (missingActions) {
        missingActions.innerHTML = `
          <button type="button" class="btn btn-primary btn-sm" data-action="book-modal-goto-study" data-curr-id="${currId}">📚 الانتقال لقاعة المذاكرة</button>
          <button type="button" class="btn btn-secondary btn-sm" data-action="open-offline-books" data-curr-id="${currId}">⬇️ نزّل هذا الكتاب</button>
        `;
      }
      missingNotice.classList.remove('hidden');
    }
  };
  img.src = `book_images/${folder}page_${pageNum}.webp`;
  resetBookPageZoom();

  if (currSelect) currSelect.value = currId;
  if (totalLbl) totalLbl.innerText = `/ ${maxPages}`;

  if (pageSelect) {
    let optHtml = '';
    for (let p = 1; p <= maxPages; p++) {
      optHtml += `<option value="${p}" ${p === pageNum ? 'selected' : ''}>صفحة ${p}</option>`;
    }
    pageSelect.innerHTML = optHtml;
  }

  // جمع نص الصفحة للاستماع الصوتي (حصراً للمنهج الإنجليزي)
  const listenBtn = document.getElementById('bookPageModalListenBtn');
  const stopBtn = document.getElementById('bookPageModalStopBtn');
  const statusBanner = document.getElementById('bookPageAudioStatusBanner');

  if (!isEn) {
    if (listenBtn) listenBtn.style.display = 'none';
    if (stopBtn) stopBtn.style.display = 'none';
    if (statusBanner) statusBanner.style.display = 'none';
    if (audioPlayer.isPlaying) audioPlayer.stop();
    currentPageAudioText = '';
  } else {
    const audioCurrId = Number(currentModalBookCurrId || 3);
    if (listenBtn) listenBtn.style.display = 'inline-flex';
    if (CurriculumLoader.isCurriculumLoaded(audioCurrId)) {
      currentPageAudioText = extractEnglishBookPageAudioText(pageNum, audioCurrId);
    } else {
      currentPageAudioText = '';
      CurriculumLoader.ensureCurriculumLoaded(audioCurrId, { silent: true }).then((ok) => {
        if (ok && Number(currentModalBookCurrId) === audioCurrId && currentModalBookPage === pageNum) {
          currentPageAudioText = extractEnglishBookPageAudioText(pageNum, audioCurrId);
        }
      });
    }
    updateBookPageAudioUI(audioPlayer.isPlaying);
  }
}

function extractEnglishBookPageAudioText(pageNum, targetCurrId = null) {
  let pageText = '';
  const cid = Number(targetCurrId || currentModalBookCurrId || 3);
  const currObj = (appData.curriculums || []).find(c => Number(c.id) === cid) || { id: cid };
  const activeChapters = getCurriculumChapters(currObj);
  for (const ch of activeChapters) {
    for (const l of (ch.lessons || [ch])) {
      if (l.chunks) {
        const pageChunks = l.chunks.filter(c =>
          !(c.is_activity_book || c.activity_book) &&
          !c.hide_text_when_exercises &&
          ((c.page_number || c.page) === pageNum || (Array.isArray(c.pages) && c.pages.includes(pageNum)))
        );
        if (pageChunks.length > 0) {
          pageText = pageChunks.map(c => getEnglishChunkReadableText(c)).filter(Boolean).join('\n\n');
          break;
        }
      }
    }
    if (pageText) break;
  }
  return pageText;
}

function openBookPageModal(pageNum, lessonTitle, bookType = 'student', customCurrId = null) {
  currentModalBookCurrId = Number(customCurrId || appData.currentCurriculumId) || 3;
  currentModalEnglishBookType = bookType || 'student';
  currentModalBookPage = Number(pageNum) || 1;
  renderDigitalLibraryPage(lessonTitle);
  const modal = document.getElementById('bookPageModal');
  if (modal) modal.classList.remove('hidden');
}


// دوال إظهار وإخفاء الحلول النموذجية لتمارين كراس النشاط
function toggleActivityCardSolutions(exId, count) {
  let anyHidden = false;
  for (let i = 0; i < count; i++) {
    const box = document.getElementById(`sol_${exId}_${i}`);
    if (box && box.classList.contains('hidden')) {
      anyHidden = true;
      break;
    }
  }
  for (let i = 0; i < count; i++) {
    const box = document.getElementById(`sol_${exId}_${i}`);
    if (box) {
      if (anyHidden) box.classList.remove('hidden');
      else box.classList.add('hidden');
    }
  }
  const btn = document.getElementById(`btn_sol_${exId}`);
  if (btn) {
    btn.innerHTML = anyHidden 
      ? '<span>🙈</span> إخفاء الحل' 
      : '<span>👁️</span> إظهار الحل';
  }
}

function toggleAllActivitySolutions(chunkIdx) {
  const container = document.getElementById(`activityExercisesList_${chunkIdx}`);
  if (!container) return;
  const solBoxes = container.querySelectorAll('.exam-model-answer-box, .activity-solution-block, .exercise-solution-box');
  let anyHidden = false;
  solBoxes.forEach(b => { if (b.classList.contains('hidden')) anyHidden = true; });
  solBoxes.forEach(b => {
    if (anyHidden) b.classList.remove('hidden');
    else b.classList.add('hidden');
  });
  const toggleBtns = container.querySelectorAll('.exam-toggle-sol-btn, .math-toggle-sol-btn, [id^="btn_sol_"]');
  toggleBtns.forEach(btn => {
    btn.innerHTML = anyHidden 
      ? '<span>🙈</span> إخفاء الحل' 
      : '<span>👁️</span> إظهار الحل';
  });
}

function toggleAllReviewSolutionsInPage() {
  const container = document.getElementById('lessonChunksContainer');
  if (!container) return;
  const solBoxes = container.querySelectorAll('.exam-model-answer-box');
  let anyHidden = false;
  solBoxes.forEach(b => { if (b.classList.contains('hidden')) anyHidden = true; });
  if (anyHidden && window.LessonSteps) window.LessonSteps.openAllPractice();
  solBoxes.forEach(b => {
    if (anyHidden) b.classList.remove('hidden');
    else b.classList.add('hidden');
  });
  const toggleBtns = container.querySelectorAll('.exam-toggle-sol-btn');
  toggleBtns.forEach(btn => {
    btn.innerHTML = anyHidden 
      ? '<span>🙈</span> إخفاء الحل' 
      : '<span>👁️</span> إظهار الحل';
  });
  const topBtn = document.getElementById('toggleAllChunkReviewSolsBtn');
  if (topBtn) {
    topBtn.innerText = anyHidden ? '🙈 إخفاء كافة الحلول النموذجية' : '🎯 إظهار كافة الحلول النموذجية';
  }
}

function updateBookPageAudioUI(isPlaying) {
  const listenBtn = document.getElementById('bookPageModalListenBtn');
  const stopBtn = document.getElementById('bookPageModalStopBtn');
  const statusBanner = document.getElementById('bookPageAudioStatusBanner');

  if (!listenBtn) return;

  const isEn = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(currentModalBookCurrId) : (Number(currentModalBookCurrId) === 3);
  if (!isEn) {
    listenBtn.style.display = 'none';
    if (stopBtn) stopBtn.style.display = 'none';
    if (statusBanner) statusBanner.style.display = 'none';
    return;
  }

  if (isPlaying) {
    if (audioPlayer.isPaused) {
      listenBtn.innerHTML = '<span>▶️</span> استئناف القراءة';
      listenBtn.style.background = '#0284c7';
      listenBtn.style.borderColor = '#0369a1';
    } else {
      listenBtn.innerHTML = '<span>⏸️</span> إيقاف مؤقت';
      listenBtn.style.background = '#d97706';
      listenBtn.style.borderColor = '#b45309';
    }
    if (stopBtn) stopBtn.style.display = 'inline-flex';
    if (statusBanner) statusBanner.style.display = 'flex';
  } else {
    listenBtn.innerHTML = '<span>🔊</span> استماع لصفحة الكتاب';
    listenBtn.style.background = '';
    listenBtn.style.borderColor = '';
    if (stopBtn) stopBtn.style.display = 'none';
    if (statusBanner) statusBanner.style.display = 'none';
  }
}

async function toggleBookPageAudio() {
  const modalCid = Number(currentModalBookCurrId || 0);
  const isModalEn = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(modalCid) : (modalCid === 3);
  if (!isModalEn) return;
  if (audioPlayer.isPlaying && !audioPlayer.isPaused) {
    audioPlayer.pause();
  } else if (audioPlayer.isPaused) {
    audioPlayer.resume();
  } else {
    if (!CurriculumLoader.isCurriculumLoaded(modalCid)) {
      await CurriculumLoader.ensureCurriculumLoaded(modalCid);
      currentPageAudioText = extractEnglishBookPageAudioText(currentModalBookPage, modalCid);
    } else if (!currentPageAudioText) {
      currentPageAudioText = extractEnglishBookPageAudioText(currentModalBookPage, modalCid);
    }
    if (currentPageAudioText && currentPageAudioText.trim()) {
      audioPlayer.stop();
      const isEn = isModalEn || /[a-zA-Z]{3,}/.test(currentPageAudioText);
      audioPlayer.speakSmart(currentPageAudioText, isEn ? 'en' : 'ar', () => {
        updateBookPageAudioUI(false);
      });
      updateBookPageAudioUI(true);
    } else {
      alert('تنبيه: لم يتم العثور على نص مسجل لهذه الصفحة في المنهج.');
    }
  }
}

function stopBookPageAudio() {
  audioPlayer.stop();
  updateBookPageAudioUI(false);
}

function closeBookPageModal() {
  if (audioPlayer.isPlaying) {
    audioPlayer.stop();
  }
  updateBookPageAudioUI(false);
  const modal = document.getElementById('bookPageModal');
  if (modal) modal.classList.add('hidden');
}

function zoomBookPage(delta) {
  currentBookZoom = Math.max(0.6, Math.min(2.5, currentBookZoom + delta));
  const img = document.getElementById('bookPageModalImg');
  if (img) img.style.transform = `scale(${currentBookZoom})`;
}


function resetBookPageZoom() {
  currentBookZoom = 1;
  const img = document.getElementById('bookPageModalImg');
  if (img) img.style.transform = `scale(1)`;
}

function toggleMediaSection(secId, childId) {
  const el = document.getElementById(secId);
  const btn = document.getElementById('toggleVisualBtn');
  if (el) {
    if (childId) {
      el.style.display = 'block';
      const childEl = document.getElementById(childId);
      if (childEl) {
        childEl.style.display = 'block';
        childEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      if (btn) btn.innerHTML = '<span>🔼</span> إخفاء المعرض البصري';
      return;
    }
    const isHidden = (el.style.display === 'none' || !el.style.display);
    el.style.display = isHidden ? 'block' : 'none';
    if (btn) {
      btn.innerHTML = isHidden ? '<span>🔼</span> إخفاء المعرض' : '<span>🎨</span> المعرض البصري';
    }
    if (isHidden) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
}

function toggleChaptersPanel(forceState) {
  if (window.innerWidth <= 1100 && typeof toggleMobileStudyDrawer === 'function') {
    toggleMobileStudyDrawer('chapters', forceState);
    return;
  }

  const studyLayout = document.querySelector('.study-layout');
  const btn = document.getElementById('toggleChaptersPanelBtn');
  if (!studyLayout) return;

  const isCurrentlyHidden = studyLayout.classList.contains('hide-chapters-panel');
  const shouldShow = (typeof forceState === 'boolean') ? forceState : isCurrentlyHidden;

  if (shouldShow) {
    studyLayout.classList.remove('hide-chapters-panel');
    if (btn) {
      btn.classList.remove('is-collapsed');
      btn.setAttribute('aria-expanded', 'true');
    }
  } else {
    studyLayout.classList.add('hide-chapters-panel');
    if (btn) {
      btn.classList.add('is-collapsed');
      btn.setAttribute('aria-expanded', 'false');
    }
  }
}

function toggleFocusMode() {
  const studyLayout = document.querySelector('.study-layout');
  const btn = document.getElementById('focusModeBtn');
  const chapBtn = document.getElementById('toggleChaptersPanelBtn');
  if (!studyLayout) return;
  studyLayout.classList.toggle('focus-mode');
  const isFocused = studyLayout.classList.contains('focus-mode');
  if (btn) {
    btn.innerHTML = isFocused ? '<span>↩</span>' : '<span>⛶</span>';
    btn.title = isFocused ? 'إنهاء وضع التركيز' : 'وضع التركيز (ملء الشاشة)';
    btn.setAttribute('aria-label', isFocused ? 'إنهاء وضع التركيز' : 'وضع التركيز');
    btn.classList.toggle('active', isFocused);
    btn.setAttribute('aria-pressed', isFocused ? 'true' : 'false');
  }
  if (chapBtn) {
    chapBtn.setAttribute('aria-expanded', isFocused ? 'false' : (studyLayout.classList.contains('hide-chapters-panel') ? 'false' : 'true'));
  }
}

function toggleAiChatPanel(forceState) {
  const panelEl = document.getElementById('aiChatPanel');
  if (forceState === false && panelEl && panelEl.classList.contains('mobile-drawer-open') && typeof closeMobileStudyDrawers === 'function') {
    closeMobileStudyDrawers(true);
    return;
  }
  if (window.innerWidth <= 1100 && typeof toggleMobileStudyDrawer === 'function') {
    toggleMobileStudyDrawer('ai', forceState);
    return;
  }

  const studyLayout = document.querySelector('.study-layout');
  const panel = document.getElementById('aiChatPanel');
  const btn = document.getElementById('toggleAiPanelBtn');
  if (!studyLayout || !panel) return;

  const isCurrentlyHidden = studyLayout.classList.contains('hide-ai-panel') || panel.style.display === 'none';
  const shouldShow = (typeof forceState === 'boolean') ? forceState : isCurrentlyHidden;

  if (shouldShow) {
    if (studyLayout.classList.contains('focus-mode')) {
      toggleFocusMode();
    }
    studyLayout.classList.remove('hide-ai-panel');
    panel.style.display = 'flex';
    if (btn) {
      btn.innerHTML = '<span>🤖</span><span>المعلم الذكي</span>';
      btn.classList.add('active');
      btn.setAttribute('aria-expanded', 'true');
    }
    if (window.CurriculumLoader && !window.CurriculumLoader.isModuleLoaded('tutor')) {
      const chatMessages = document.getElementById('chatMessages');
      if (chatMessages && chatMessages.children.length === 0) {
        chatMessages.innerHTML = `<div class="message assistant tutor-lazy-placeholder">${window.CurriculumLoader.renderLoadingHTML('المعلم الذكي التفاعلي')}</div>`;
      }
      window.CurriculumLoader.ensureTutorReadyForCurrentLesson({ silent: true }).then((ok) => {
        const placeholder = document.querySelector('#chatMessages .tutor-lazy-placeholder');
        if (placeholder) {
          if (!ok) {
            placeholder.innerHTML = '<span style="color:#b91c1c;font-weight:700;">تعذر تحميل وحدة المعلم الذكي.</span>';
          } else {
            placeholder.remove();
          }
        }
      });
    }
  } else {
    studyLayout.classList.add('hide-ai-panel');
    panel.style.display = 'none';
    if (btn) {
      btn.innerHTML = '<span>🤖</span><span>المعلم الذكي</span>';
      btn.classList.remove('active');
      btn.setAttribute('aria-expanded', 'false');
    }
  }
}

function initAiChatPanelState() {
  const studyLayout = document.querySelector('.study-layout');
  const panel = document.getElementById('aiChatPanel');
  const btn = document.getElementById('toggleAiPanelBtn');
  if (window.innerWidth <= 1100) {
    if (btn) btn.setAttribute('aria-expanded', 'false');
    return;
  }
  // إبقاء المعلم الذكي مطوياً افتراضياً لمنح محتوى الدرس أقصى مساحة قراءة، ويفتح فوراً عند الطلب
  if (studyLayout) studyLayout.classList.add('hide-ai-panel');
  if (panel) panel.style.display = 'none';
  if (btn) {
    btn.innerHTML = '<span>🤖</span><span>المعلم الذكي</span>';
    btn.classList.remove('active');
    btn.setAttribute('aria-expanded', 'false');
  }
}

function getStudyDiagramsForLessonByCurr(currId, lessonId) {
  const cid = Number(currId);
  if (cid === 3 && window.getEnglishDiagramsForLesson) return window.getEnglishDiagramsForLesson(lessonId) || [];
  if (cid === 503 && window.getG5EnglishDiagramsForLesson) return window.getG5EnglishDiagramsForLesson(lessonId) || [];
  if (cid === 504 && window.getG5ArabicGrammarDiagramsForLesson) return window.getG5ArabicGrammarDiagramsForLesson(lessonId) || [];
  if (cid === 505 && window.getG5ArabicReadingDiagramsForLesson) return window.getG5ArabicReadingDiagramsForLesson(lessonId) || [];
  if (cid === 506 && window.getG5IslamicDiagramsForLesson) return window.getG5IslamicDiagramsForLesson(lessonId) || [];
  if (cid === 507 && window.getG5SocialDiagramsForLesson) return window.getG5SocialDiagramsForLesson(lessonId) || [];
  if ((cid === 4 || cid === 5) && window.getArabicDiagramsForLesson) return window.getArabicDiagramsForLesson(lessonId) || [];
  if (cid === 6 && window.getIslamicDiagramsForLesson) return window.getIslamicDiagramsForLesson(lessonId) || [];
  if (cid === 7 && window.getPhysicsDiagram) {
    const d = window.getPhysicsDiagram(lessonId);
    return d ? [d] : [];
  }
  if (cid === 8 && window.getMathDiagramsForLesson) return window.getMathDiagramsForLesson(lessonId) || [];
  if (cid === 9 && window.getSocialDiagramsForLesson) return window.getSocialDiagramsForLesson(lessonId) || [];
  if (cid === 10 && window.getChemistryDiagramsForLesson) return window.getChemistryDiagramsForLesson(lessonId) || [];
  if (cid === 11 && window.getBiologyDiagramsForLesson) return window.getBiologyDiagramsForLesson(lessonId) || [];
  if (cid === 501 && window.getG5ScienceDiagramsForLesson) return window.getG5ScienceDiagramsForLesson(lessonId) || [];
  if (cid === 502 && window.getG5MathDiagramsForLesson) return window.getG5MathDiagramsForLesson(lessonId) || [];
  return [];
}

function renderGalleryDiagramCardsHtml(list, cfg) {
  if (!Array.isArray(list) || list.length === 0) return '';
  return list.map((diag, idx) => {
    const scopedSvg = window.InlineDiagramEngine ? window.InlineDiagramEngine.scopeSvgIds(diag.svg) : diag.svg;
    return `
      <div ${idx === 0 ? `id="${cfg.secId}"` : ''} class="${cfg.cardClass}" style="background: white; border: 2px solid ${cfg.accent}; border-radius: 12px; padding: 0.85rem; box-shadow: 0 4px 12px rgba(15,23,42,0.08); margin-bottom: 1rem; grid-column: 1 / -1; max-width: 100%; min-width: 0; overflow: hidden;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; border-bottom: 1px solid ${cfg.borderSoft}; padding-bottom: 0.5rem; flex-wrap: wrap; gap: 0.5rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem; min-width: 0; flex: 1 1 180px;">
            <span style="font-size: 1.4rem; flex-shrink: 0;">${cfg.icon}</span>
            <div style="min-width: 0; flex: 1;">
              <h4 style="margin: 0; font-size: 0.98rem; font-weight: 800; color: #0f172a; overflow-wrap: anywhere;">${escapeHtml(diag.title || '')}</h4>
              <span style="font-size: 0.72rem; color: ${cfg.dark}; font-weight: 700;">${cfg.subtitlePrefix} • ${escapeHtml(diag.category || '')}</span>
            </div>
          </div>
          <div style="display: flex; gap: 0.4rem; align-items: center; flex-shrink: 0;">
            <span style="font-size: 0.68rem; background: ${cfg.bgSoft}; color: ${cfg.dark}; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">لوحة متجهية تفاعلية</span>
            <button type="button" class="btn btn-secondary btn-sm" data-action="open-diagram-modal" data-open-fn="${cfg.openFn}" data-id="${diag.id}" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: ${cfg.bgSoft}; border: 1px solid ${cfg.accent}; color: ${cfg.dark}; font-weight: 700;">
              🔍 تكبير وفحص اللوحة
            </button>
          </div>
        </div>
        <div role="button" tabindex="0" aria-label="تكبير وفحص ${escapeForAttribute(diag.title || '')}" data-activate-keys="true" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; display: flex; justify-content: center; align-items: center; cursor: pointer; padding: 0.4rem; min-width: 0; max-width: 100%;" data-action="open-diagram-modal" data-open-fn="${cfg.openFn}" data-id="${diag.id}" title="انقر لتكبير وفحص اللوحة">
          <div style="width: 100%; max-width: 680px; min-width: 0; overflow: hidden;">
            ${scopedSvg}
          </div>
        </div>
        <div style="background: ${cfg.bgSoft}; border-right: 4px solid ${cfg.accent}; padding: 0.5rem 0.75rem; border-radius: 4px; font-size: 0.8rem; color: ${cfg.dark}; margin-top: 0.5rem; margin-bottom: 0.5rem; line-height: 1.5;">
          <strong>💡 ${cfg.explainLabel}: </strong>${escapeHtml(diag.summary || '')}
        </div>
        ${diag.formula ? `
          <div style="background: #f8fafc; border: 1px solid ${cfg.borderSoft}; border-radius: 6px; padding: 0.4rem 0.75rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <span style="font-size: 1rem;">${cfg.icon}</span>
            <strong style="font-size: 0.82rem; color: ${cfg.dark};">${cfg.formulaLabel}:</strong>
            <span dir="${((typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(diag.currId) : (Number(diag.currId) === 3)) ? 'ltr' : 'rtl'}" style="font-size: 0.82rem; font-weight: 800; color: ${cfg.dark};">${escapeHtml(diag.formula)}</span>
          </div>
        ` : ''}
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 0.4rem;">
          ${(diag.keyPoints || []).map(pt => `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 0.35rem 0.6rem; font-size: 0.74rem; color: #334155; line-height: 1.4;">
              <span style="color: ${cfg.accent}; font-weight: 800;">✔️</span> ${escapeHtml(pt)}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');
}

function renderLessonMediaGallery(lesson, chapter, chunks) {
  const container = document.getElementById('lessonMediaVisualContainer');
  if (!container) return;

  const curr = (appData.curriculums || []).find(c => Number(c.id) === Number(appData.currentCurriculumId)) || {};
  const reg = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(curr.id) : null;
  const isEnglish = reg ? Boolean(reg.isEnglish) : (curr.id === 3);
  const isP1 = curr.id === 4 || curr.image_folder === 'arabic_p1';
  const isP2 = curr.id === 5 || curr.image_folder === 'arabic_p2';
  const isIslamic = curr.id === 6 || curr.image_folder === 'islamic';
  const isPhysics = curr.id === 7 || curr.image_folder === 'physics';
  const isMath = curr.id === 8 || curr.image_folder === 'math';
  const isSocial = curr.id === 9 || curr.image_folder === 'social';
  const isChemistry = curr.id === 10 || curr.image_folder === 'chemistry';
  const isBiology = curr.id === 11 || curr.image_folder === 'biology';
  const isG5Science = curr.id === 501 || curr.image_folder === 'g5/science';
  const isG5Math = curr.id === 502 || curr.image_folder === 'g5/math';
  const isG5English = curr.id === 503 || curr.image_folder === 'g5/english';
  const isG5ArabicGrammar = curr.id === 504 || curr.image_folder === 'g5/arabic_grammar';
  const isG5ArabicReading = curr.id === 505 || curr.image_folder === 'g5/arabic_reading';
  const isG5Islamic = curr.id === 506 || curr.image_folder === 'g5/islamic';
  const isG5Social = curr.id === 507 || curr.image_folder === 'g5/social';
  const hasDualBookGallery = Boolean(reg && reg.activityPagesCount && reg.activity_image_folder);
  const hasScannedPages = !reg || reg.hasScannedPages !== false;
  const rawFolder = (reg && reg.image_folder) || curr.image_folder || '';
  const imgFolder = rawFolder ? (rawFolder.endsWith('/') ? rawFolder : rawFolder + '/') : '';
  const bookLabel = (reg && reg.studyBookLabel) || 'كتاب الطالب';

  const galleryPageSummary = (hasScannedPages && typeof extractLessonBookPages === 'function')
    ? extractLessonBookPages(curr.id, { ...lesson, chunks })
    : { sbPages: [], abPages: [] };
  const pages = hasScannedPages ? (galleryPageSummary.sbPages || []) : [];
  const galleryAbPages = (hasScannedPages && hasDualBookGallery) ? (galleryPageSummary.abPages || []) : [];
  const mathDiagramsList = (isMath && window.getMathDiagramsForLesson) ? window.getMathDiagramsForLesson(lesson.id) : [];
  const topicCardsDict = (reg && reg.topicCardsKey && window[reg.topicCardsKey]) ? window[reg.topicCardsKey] : null;
  const cardData = topicCardsDict ? (topicCardsDict[lesson.id] || null) : null;

  // توحيد إخفاء المعرض البصري افتراضياً لجميع المواد مع مزامنة نص زر التبديل (الرسوم المربوطة بالمقاطع تظهر داخل الدرس تلقائياً)
  container.style.display = 'none';
  const toggleVisualBtn = document.getElementById('toggleVisualBtn');
  if (toggleVisualBtn) {
    toggleVisualBtn.innerHTML = '<span>🎨</span> المعرض البصري والمفاهيم';
  }

  let html = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem; flex-wrap: wrap; gap: 0.5rem;">
      <div style="display: flex; align-items: center; gap: 0.5rem;">
        <span style="font-size: 1.15rem;">🎨</span>
        <span style="font-weight: 800; font-size: 0.92rem; color: var(--slate-800);">المعرض البصري التوضيحي للدرس</span>
      </div>
      <div style="display: flex; gap: 0.35rem; align-items: center; flex-wrap: wrap;">
        <span style="font-size: 0.72rem; color: var(--slate-500); margin-left: 0.25rem;">إعداد م. أسامة خليل هاشم</span>
        ${pages.length > 0 ? `
          <button class="btn btn-secondary btn-sm" data-action="toggle-media-section" data-target="bookPagesSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem;">
            📖 صور الكتاب (${pages.join(', ')})
          </button>
        ` : ''}
        ${cardData ? `
          <button class="btn btn-primary btn-sm" data-action="toggle-media-section" data-target="topicCardSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: ${cardData.themeColor || 'var(--primary)'};">
            ✨ بطاقة المفهوم المصورة
          </button>
        ` : ''}
        ${(isEnglish && Number(curr.id) === 3 && window.getEnglishDiagramsForLesson && window.getEnglishDiagramsForLesson(lesson.id).length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="englishDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #4f46e5; color: #ffffff; font-weight: 700;">
            📘 المخططات والبطاقات
          </button>
        ` : ''}
        ${(isPhysics && window.getPhysicsDiagram && window.getPhysicsDiagram(lesson.id)) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="physicsDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #0284c7; color: #ffffff; font-weight: 700;">
            🔬 الرسم التوضيحي
          </button>
        ` : ''}
        ${(isMath && mathDiagramsList.length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="mathDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #7e22ce; color: #ffffff; font-weight: 700;">
            📐 الرسوم الهندسية
          </button>
        ` : ''}
        ${(isChemistry && window.getChemistryDiagramsForLesson && window.getChemistryDiagramsForLesson(lesson.id).length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="chemistryDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #059669; color: #ffffff; font-weight: 700;">
            🧪 الرسوم التوضيحية
          </button>
        ` : ''}
        ${((isP1 || isP2) && window.getArabicDiagramsForLesson && window.getArabicDiagramsForLesson(lesson.id).length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="arabicDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #b45309; color: #ffffff; font-weight: 700;">
            🖋️ المخططات النحوية
          </button>
        ` : ''}
        ${(isIslamic && window.getIslamicDiagramsForLesson && window.getIslamicDiagramsForLesson(lesson.id).length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="islamicDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #047857; color: #ffffff; font-weight: 700;">
            🕌 المخططات الإسلامية
          </button>
        ` : ''}
        ${(isSocial && window.getSocialDiagramsForLesson && window.getSocialDiagramsForLesson(lesson.id).length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="socialDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #0f766e; color: #ffffff; font-weight: 700;">
            🗺️ الخرائط والمخططات
          </button>
        ` : ''}
        ${(isBiology && window.getBiologyDiagram && window.getBiologyDiagram(lesson.id)) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="biologyDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #16a34a; color: #ffffff; font-weight: 700;">
            🧬 الرسوم التوضيحية
          </button>
        ` : ''}
        ${(isG5Science && window.getG5ScienceDiagramsForLesson && window.getG5ScienceDiagramsForLesson(lesson.id).length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="g5ScienceDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #059669; color: #ffffff; font-weight: 700;">
            🌱 الرسوم التوضيحية
          </button>
        ` : ''}
        ${(isG5Math && window.getG5MathDiagramsForLesson && window.getG5MathDiagramsForLesson(lesson.id).length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="g5MathDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #2563eb; color: #ffffff; font-weight: 700;">
            📐 الرسوم التوضيحية
          </button>
        ` : ''}
        ${(isG5English && window.getG5EnglishDiagramsForLesson && window.getG5EnglishDiagramsForLesson(lesson.id).length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="g5EnglishDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #4f46e5; color: #ffffff; font-weight: 700;">
            📘 المخططات اللغوية
          </button>
        ` : ''}
        ${(isG5ArabicGrammar && window.getG5ArabicGrammarDiagramsForLesson && window.getG5ArabicGrammarDiagramsForLesson(lesson.id).length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="g5ArabicGrammarDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #b45309; color: #ffffff; font-weight: 700;">
            🖋️ المخططات النحوية
          </button>
        ` : ''}
        ${(isG5ArabicReading && window.getG5ArabicReadingDiagramsForLesson && window.getG5ArabicReadingDiagramsForLesson(lesson.id).length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="g5ArabicReadingDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #be123c; color: #ffffff; font-weight: 700;">
            📖 المخططات التوضيحية
          </button>
        ` : ''}
        ${(isG5Islamic && window.getG5IslamicDiagramsForLesson && window.getG5IslamicDiagramsForLesson(lesson.id).length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="g5IslamicDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #065f46; color: #ffffff; font-weight: 700;">
            🕌 المخططات التوضيحية
          </button>
        ` : ''}
        ${(isG5Social && window.getG5SocialDiagramsForLesson && window.getG5SocialDiagramsForLesson(lesson.id).length > 0) ? `
          <button class="btn btn-sm" data-action="toggle-media-section" data-target="g5SocialDiagramSec" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #c2410c; color: #ffffff; font-weight: 700;">
            🗺️ الخرائط والمخططات
          </button>
        ` : ''}
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 0.75rem;">
  `;

  // 1. بطاقات صفحات الكتاب الأصلية
  pages.forEach((p, idx) => {
    html += `
      <div ${idx === 0 ? 'id="bookPagesSec"' : ''} class="book-pages-media-card" style="background: white; border: 1px solid var(--slate-200); border-radius: 10px; padding: 0.6rem; display: flex; gap: 0.75rem; align-items: center; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
        <div class="lesson-thumb-clickable" role="button" tabindex="0" data-action="open-book-page-modal" data-page="${p}" data-title="${escapeForAttribute(lesson.title)}" data-book-type="student" data-activate-keys="true" title="انقر لتكبير صفحة ${p}" aria-label="تكبير صفحة ${p}" style="width: 72px; height: 98px; border-radius: 6px; overflow: hidden; background: #e2e8f0; flex-shrink: 0; border: 1px solid var(--slate-300);">
          <img src="book_images/${imgFolder}page_${p}.webp" alt="صفحة ${p}" style="width: 100%; height: 100%; object-fit: cover;" data-fallback-src="icons/icon-192.png">
        </div>
        <div style="flex: 1;">
          <div style="display: flex; align-items: center; gap: 0.4rem; margin-bottom: 0.25rem;">
            <span class="badge" style="background: var(--primary-light); color: var(--primary); font-size: 0.7rem; font-weight: 700;">صفحة ${p}</span>
            <span style="font-size: 0.72rem; color: var(--slate-500);">${escapeHtml(bookLabel)}</span>
          </div>
          <p style="font-size: 0.78rem; font-weight: 700; color: var(--slate-800); margin: 0 0 0.45rem 0; line-height: 1.3;">${escapeHtml(lesson.title)}</p>
          <button type="button" class="btn btn-secondary btn-sm" data-action="open-book-page-modal" data-page="${p}" data-title="${escapeForAttribute(lesson.title)}" data-book-type="student" style="font-size: 0.7rem; padding: 0.2rem 0.5rem; width: 100%;">
            🔍 تكبير ومطالعة الصفحة
          </button>
        </div>
      </div>
    `;
  });

  // 1.2. بطاقات صفحات كراس النشاط / كتاب التمرينات (Activity / Workbook Pages)
  if (hasDualBookGallery && galleryAbPages.length > 0) {
    const abFolder = reg.activity_image_folder.endsWith('/') ? reg.activity_image_folder : reg.activity_image_folder + '/';
    const abShortTitle = isEnglish ? 'كراس النشاط' : 'كتاب التمرينات';
    const abSubBadge = isEnglish ? 'Activity Book' : 'الرياضيات';
    galleryAbPages.forEach((abP, abIdx) => {
      html += `
        <div ${abIdx === 0 ? 'id="activityBookPagesSec"' : ''} class="activity-book-media-card" style="background: #f0fdfa; border: 1.5px solid #99f6e4; border-radius: 10px; padding: 0.6rem; display: flex; gap: 0.75rem; align-items: center; box-shadow: 0 1px 3px rgba(13,148,136,0.06);">
          <div class="lesson-thumb-clickable" role="button" tabindex="0" data-action="open-book-page-modal" data-page="${abP}" data-title="${escapeForAttribute(lesson.title)}" data-book-type="activity" data-activate-keys="true" title="انقر لتكبير ${abShortTitle} ص ${abP}" aria-label="تكبير ${abShortTitle} صفحة ${abP}" style="width: 72px; height: 98px; border-radius: 6px; overflow: hidden; background: #e2e8f0; flex-shrink: 0; border: 1px solid #5eead4;">
            <img src="book_images/${abFolder}page_${abP}.webp" alt="${abShortTitle} ص ${abP}" style="width: 100%; height: 100%; object-fit: cover;" data-fallback-src="icons/icon-192.png">
          </div>
          <div style="flex: 1;">
            <div style="display: flex; align-items: center; gap: 0.4rem; margin-bottom: 0.25rem;">
              <span class="badge" style="background: #ccfbf1; color: #0f766e; font-size: 0.7rem; font-weight: 800;">${abShortTitle} ص ${abP}</span>
              <span style="font-size: 0.72rem; color: #0d9488; font-weight: 700;">${abSubBadge}</span>
            </div>
            <p style="font-size: 0.78rem; font-weight: 700; color: var(--slate-800); margin: 0 0 0.45rem 0; line-height: 1.3;">تمارين وتطبيقات الدرس</p>
            <button type="button" class="btn btn-sm" data-action="open-book-page-modal" data-page="${abP}" data-title="${escapeForAttribute(lesson.title)}" data-book-type="activity" style="font-size: 0.7rem; padding: 0.2rem 0.5rem; width: 100%; background: #0d9488; color: #ffffff; border: none; font-weight: 700; border-radius: 6px;">
              🔍 تكبير ومطالعة ${isEnglish ? 'النشاط' : 'التمرينات'}
            </button>
          </div>
        </div>
      `;
    });
  }

  // 1.5. الرسوم التوضيحية واللوحات الفيزيائية المعتمدة (Physics Visual Diagrams)
  const physDiagram = (isPhysics && window.getPhysicsDiagram) ? window.getPhysicsDiagram(lesson.id) : null;
  if (physDiagram) {
    html += `
      <div id="physicsDiagramSec" class="physics-diagram-media-card" style="background: white; border: 2px solid #0284c7; border-radius: 12px; padding: 0.85rem; box-shadow: 0 4px 12px rgba(2,132,199,0.08); grid-column: 1 / -1; margin-bottom: 0.5rem; max-width: 100%; min-width: 0; overflow: hidden;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem; border-bottom: 1px dashed #cbd5e1; padding-bottom: 0.45rem; flex-wrap: wrap; gap: 0.4rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem; min-width: 0; flex: 1 1 180px;">
            <span style="font-size: 1.4rem; flex-shrink: 0;">🔬</span>
            <div style="min-width: 0; flex: 1;">
              <h4 style="margin: 0; font-size: 0.98rem; font-weight: 800; color: #0f172a; overflow-wrap: anywhere;">${physDiagram.title}</h4>
              <span style="font-size: 0.72rem; color: #0284c7; font-weight: 700;">لوحة توضيحية علمية • ${physDiagram.category}</span>
            </div>
          </div>
          <div style="display: flex; gap: 0.4rem; align-items: center; flex-shrink: 0;">
            <span class="badge" style="background: #e0f2fe; color: #0369a1; font-size: 0.7rem; font-weight: 800;">
              رسم فيزيائي دقيق
            </span>
            <button type="button" class="btn btn-secondary btn-sm" data-action="open-diagram-modal" data-subject="physics" data-id="${physDiagram.id}" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #f0f9ff; border: 1px solid #bae6fd; color: #0284c7; font-weight: 700;">
              🔍 تكبير وفحص الرسم
            </button>
          </div>
        </div>

        <!-- SVG Container -->
        <div role="button" tabindex="0" aria-label="تكبير وفحص ${escapeForAttribute(physDiagram.title)}" data-activate-keys="true" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; margin-bottom: 0.75rem; display: flex; justify-content: center; align-items: center; cursor: pointer; padding: 0.4rem; min-width: 0; max-width: 100%;" data-action="open-diagram-modal" data-subject="physics" data-id="${physDiagram.id}" title="انقر لتكبير وفحص الرسم التوضيحي">
          <div style="width: 100%; max-width: 680px; min-width: 0; overflow: hidden;">
            ${window.InlineDiagramEngine ? window.InlineDiagramEngine.scopeSvgIds(physDiagram.svg) : physDiagram.svg}
          </div>
        </div>

        <!-- Summary & Formula -->
        <div style="background: #f0fdf4; border-right: 4px solid #10b981; padding: 0.5rem 0.75rem; border-radius: 6px; font-size: 0.82rem; color: #065f46; margin-bottom: 0.5rem; line-height: 1.5;">
          <strong>💡 الشرح العلمي: </strong>${formatPhysicsMath(physDiagram.summary)}
        </div>

        ${physDiagram.formula ? `
          <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 0.4rem 0.75rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
            <span style="font-size: 0.85rem;">📐</span>
            <span style="font-size: 0.82rem; font-weight: 800; color: #1d4ed8;">القانون الرياضي: ${formatPhysicsMath(physDiagram.formula)}</span>
          </div>
        ` : ''}

        <!-- Takeaway Points -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 0.4rem;">
          ${(physDiagram.keyPoints || []).map(pt => `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 0.35rem 0.6rem; font-size: 0.76rem; color: #334155; line-height: 1.4;">
              <span style="color: #0284c7; font-weight: 800;">•</span> ${formatPhysicsMath(pt)}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // 1.7. الرسوم التوضيحية واللوحات البيولوجية المعتمدة (Biology Visual Diagrams)
  const g5SciDiagramsList = (isG5Science && window.getG5ScienceDiagramsForLesson) ? window.getG5ScienceDiagramsForLesson(lesson.id) : [];
  if (g5SciDiagramsList.length > 0) {
    html += renderGalleryDiagramCardsHtml(g5SciDiagramsList, {
      secId: 'g5ScienceDiagramSec',
      cardClass: 'g5-science-diagram-media-card',
      accent: '#059669',
      dark: '#065f46',
      borderSoft: '#a7f3d0',
      badgeBg: '#d1fae5',
      badgeText: '#065f46',
      bgSoft: '#ecfdf5',
      icon: '🌱',
      openFn: 'openG5ScienceDiagramModal',
      subtitlePrefix: 'لوحة توضيحية متجهية (علوم الخامس الابتدائي)',
      explainLabel: 'الخلاصة العلمية',
      formulaLabel: 'القاعدة / الملاحظة'
    });
  }
  const g5MathDiagramsList = (isG5Math && window.getG5MathDiagramsForLesson) ? window.getG5MathDiagramsForLesson(lesson.id) : [];
  if (g5MathDiagramsList.length > 0) {
    html += renderGalleryDiagramCardsHtml(g5MathDiagramsList, {
      secId: 'g5MathDiagramSec',
      cardClass: 'g5-math-diagram-media-card',
      accent: '#2563eb',
      dark: '#1e3a8a',
      borderSoft: '#93c5fd',
      badgeBg: '#dbeafe',
      badgeText: '#1e40af',
      bgSoft: '#eff6ff',
      icon: '📐',
      openFn: 'openG5MathDiagramModal',
      subtitlePrefix: 'لوحة هندسية وبيانية (رياضيات الخامس الابتدائي)',
      explainLabel: 'الخلاصة الرياضية',
      formulaLabel: 'القانون / القاعدة'
    });
  }
  const g5EnDiagramsList = (isG5English && window.getG5EnglishDiagramsForLesson) ? window.getG5EnglishDiagramsForLesson(lesson.id) : [];
  if (g5EnDiagramsList.length > 0) {
    html += renderGalleryDiagramCardsHtml(g5EnDiagramsList, {
      secId: 'g5EnglishDiagramSec',
      cardClass: 'g5-english-diagram-media-card',
      accent: '#4f46e5',
      dark: '#312e81',
      borderSoft: '#a5b4fc',
      badgeBg: '#e0e7ff',
      badgeText: '#3730a3',
      bgSoft: '#eef2ff',
      icon: '📘',
      openFn: 'openG5EnglishDiagramModal',
      subtitlePrefix: 'مخطط لغوي (إنجليزية الخامس الابتدائي)',
      explainLabel: 'الخلاصة اللغوية',
      formulaLabel: 'القاعدة / التركيب'
    });
  }
  const g5AgDiagramsList = (isG5ArabicGrammar && window.getG5ArabicGrammarDiagramsForLesson) ? window.getG5ArabicGrammarDiagramsForLesson(lesson.id) : [];
  if (g5AgDiagramsList.length > 0) {
    html += renderGalleryDiagramCardsHtml(g5AgDiagramsList, {
      secId: 'g5ArabicGrammarDiagramSec',
      cardClass: 'g5-arabic-grammar-diagram-media-card',
      accent: '#b45309',
      dark: '#78350f',
      borderSoft: '#fcd34d',
      badgeBg: '#fef3c7',
      badgeText: '#92400e',
      bgSoft: '#fffbeb',
      icon: '🖋️',
      openFn: 'openG5ArabicGrammarDiagramModal',
      subtitlePrefix: 'مخطط نحوي (قواعد الخامس الابتدائي)',
      explainLabel: 'الخلاصة النحوية',
      formulaLabel: 'الضابط النحوي'
    });
  }
  const g5ReadDiagramsList = (isG5ArabicReading && window.getG5ArabicReadingDiagramsForLesson) ? window.getG5ArabicReadingDiagramsForLesson(lesson.id) : [];
  if (g5ReadDiagramsList.length > 0) {
    html += renderGalleryDiagramCardsHtml(g5ReadDiagramsList, {
      secId: 'g5ArabicReadingDiagramSec',
      cardClass: 'g5-arabic-reading-diagram-media-card',
      accent: '#be123c',
      dark: '#881337',
      borderSoft: '#fda4af',
      badgeBg: '#ffe4e6',
      badgeText: '#9f1239',
      bgSoft: '#fff1f2',
      icon: '📖',
      openFn: 'openG5ArabicReadingDiagramModal',
      subtitlePrefix: 'مخطط توضيحي (قراءة الخامس الابتدائي)',
      explainLabel: 'خلاصة اللوحة',
      formulaLabel: 'الخلاصة المركزة'
    });
  }
  const g5IslDiagramsList = (isG5Islamic && window.getG5IslamicDiagramsForLesson) ? window.getG5IslamicDiagramsForLesson(lesson.id) : [];
  if (g5IslDiagramsList.length > 0) {
    html += renderGalleryDiagramCardsHtml(g5IslDiagramsList, {
      secId: 'g5IslamicDiagramSec',
      cardClass: 'g5-islamic-diagram-media-card',
      accent: '#065f46',
      dark: '#064e3b',
      borderSoft: '#6ee7b7',
      badgeBg: '#d1fae5',
      badgeText: '#065f46',
      bgSoft: '#ecfdf5',
      icon: '🕌',
      openFn: 'openG5IslamicDiagramModal',
      subtitlePrefix: 'مخطط توضيحي (إسلامية الخامس الابتدائي)',
      explainLabel: 'خلاصة اللوحة',
      formulaLabel: 'الخلاصة المركزة'
    });
  }
  const g5SocDiagramsList = (isG5Social && window.getG5SocialDiagramsForLesson) ? window.getG5SocialDiagramsForLesson(lesson.id) : [];
  if (g5SocDiagramsList.length > 0) {
    html += renderGalleryDiagramCardsHtml(g5SocDiagramsList, {
      secId: 'g5SocialDiagramSec',
      cardClass: 'g5-social-diagram-media-card',
      accent: '#c2410c',
      dark: '#7c2d12',
      borderSoft: '#fdba74',
      badgeBg: '#ffedd5',
      badgeText: '#9a3412',
      bgSoft: '#fff7ed',
      icon: '🗺️',
      openFn: 'openG5SocialDiagramModal',
      subtitlePrefix: 'خريطة ومخطط (اجتماعيات الخامس الابتدائي)',
      explainLabel: 'خلاصة اللوحة',
      formulaLabel: 'الخلاصة المركزة'
    });
  }
  const bioDiagramsList = (isBiology && window.getBiologyDiagramsForLesson) ? window.getBiologyDiagramsForLesson(lesson.id) : 
                         ((isBiology && window.getBiologyDiagram && window.getBiologyDiagram(lesson.id)) ? [window.getBiologyDiagram(lesson.id)] : []);
  if (bioDiagramsList.length > 0) {
    bioDiagramsList.forEach((bioDiagram, bioIdx) => {
      html += `
        <div ${bioIdx === 0 ? 'id="biologyDiagramSec"' : ''} class="biology-diagram-media-card" style="background: white; border: 2px solid #16a34a; border-radius: 12px; padding: 0.85rem; box-shadow: 0 4px 12px rgba(22,163,74,0.1); margin-bottom: 1rem; grid-column: 1 / -1; max-width: 100%; min-width: 0; overflow: hidden;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; border-bottom: 1px solid #dcfce7; padding-bottom: 0.5rem; flex-wrap: wrap; gap: 0.5rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem; min-width: 0; flex: 1 1 180px;">
              <span style="font-size: 1.4rem; flex-shrink: 0;">🧬</span>
              <div style="min-width: 0; flex: 1;">
                <h4 style="margin: 0; font-size: 0.98rem; font-weight: 800; color: #0f172a; overflow-wrap: anywhere;">${formatPhysicsMath(bioDiagram.title)}</h4>
                <span style="font-size: 0.72rem; color: #15803d; font-weight: 700;">لوحة توضيحية علمية • ${bioDiagram.category}</span>
              </div>
            </div>
            <div style="display: flex; gap: 0.4rem; align-items: center; flex-shrink: 0;">
              <span style="font-size: 0.68rem; background: #dcfce7; color: #166534; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">رسم متجهي دقيق</span>
              <button type="button" class="btn btn-secondary btn-sm" data-action="open-diagram-modal" data-subject="biology" data-id="${bioDiagram.id}" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #f0fdf4; border: 1px solid #86efac; color: #166534; font-weight: 700;">
                🔍 تكبير وفحص الرسم
              </button>
            </div>
          </div>

          <!-- SVG Container -->
          <div role="button" tabindex="0" aria-label="تكبير وفحص ${escapeForAttribute(bioDiagram.title)}" data-activate-keys="true" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; display: flex; justify-content: center; align-items: center; cursor: pointer; padding: 0.4rem; min-width: 0; max-width: 100%;" data-action="open-diagram-modal" data-subject="biology" data-id="${bioDiagram.id}" title="انقر لتكبير وفحص الرسم التوضيحي">
            <div style="width: 100%; max-width: 680px; min-width: 0; overflow: hidden;">
              ${window.InlineDiagramEngine ? window.InlineDiagramEngine.scopeSvgIds(bioDiagram.svg) : bioDiagram.svg}
            </div>
          </div>

          <!-- Summary & Formula -->
          <div style="background: #f0fdf4; border-right: 4px solid #16a34a; padding: 0.5rem 0.75rem; border-radius: 4px; font-size: 0.8rem; color: #14532d; margin-top: 0.5rem; margin-bottom: 0.5rem; line-height: 1.5;">
            <strong>💡 الشرح العلمي: </strong>${formatPhysicsMath(bioDiagram.summary)}
          </div>

          ${bioDiagram.formula ? `
            <div style="background: #ecfeff; border: 1px solid #a5f3fc; border-radius: 6px; padding: 0.4rem 0.75rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
              <span style="font-size: 1rem;">🔬</span>
              <span style="font-size: 0.82rem; font-weight: 800; color: #0e7490;">المعادلة / القاعدة الحيوية: ${formatPhysicsMath(bioDiagram.formula)}</span>
            </div>
          ` : ''}

          <!-- Takeaway Points -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 0.4rem;">
            ${(bioDiagram.keyPoints || []).map(pt => `
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 0.35rem 0.6rem; font-size: 0.74rem; color: #334155; line-height: 1.4;">
                <span style="color: #16a34a; font-weight: 800;">✔️</span> ${formatPhysicsMath(pt)}
              </div>
            `).join('')}
          </div>
        </div>
      `;
    });
  }

  // 1.6. الرسوم التوضيحية واللوحات الكيميائية المعتمدة (Chemistry Visual Diagrams)
  const chemDiagramsList = (isChemistry && window.getChemistryDiagramsForLesson) ? window.getChemistryDiagramsForLesson(lesson.id) :
                           ((isChemistry && window.getChemistryDiagram && window.getChemistryDiagram(lesson.id)) ? [window.getChemistryDiagram(lesson.id)] : []);
  if (chemDiagramsList.length > 0) {
    chemDiagramsList.forEach((chemDiagram, chemIdx) => {
      html += `
      <div ${chemIdx === 0 ? 'id="chemistryDiagramSec"' : ''} class="chemistry-diagram-media-card" style="background: white; border: 2px solid #059669; border-radius: 12px; padding: 0.85rem; box-shadow: 0 4px 12px rgba(5,150,105,0.08); grid-column: 1 / -1; margin-bottom: 0.5rem; max-width: 100%; min-width: 0; overflow: hidden;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem; border-bottom: 1px dashed #cbd5e1; padding-bottom: 0.45rem; flex-wrap: wrap; gap: 0.4rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem; min-width: 0; flex: 1 1 180px;">
            <span style="font-size: 1.4rem; flex-shrink: 0;">🧪</span>
            <div style="min-width: 0; flex: 1;">
              <h4 style="margin: 0; font-size: 0.98rem; font-weight: 800; color: #0f172a; overflow-wrap: anywhere;">${formatPhysicsMath(chemDiagram.title)}</h4>
              <span style="font-size: 0.72rem; color: #059669; font-weight: 700;">لوحة توضيحية علمية • ${chemDiagram.category}</span>
            </div>
          </div>
          <div style="display: flex; gap: 0.4rem; align-items: center; flex-shrink: 0;">
            <span class="badge" style="background: #ecfdf5; color: #065f46; font-size: 0.7rem; font-weight: 800;">
              رسم كيميائي متجهي دقيق
            </span>
            <button type="button" class="btn btn-secondary btn-sm" data-action="open-diagram-modal" data-subject="chemistry" data-id="${chemDiagram.id}" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #ecfdf5; border: 1px solid #a7f3d0; color: #059669; font-weight: 700;">
              🔍 تكبير وفحص الرسم
            </button>
          </div>
        </div>

        <!-- SVG Container -->
        <div role="button" tabindex="0" aria-label="تكبير وفحص ${escapeForAttribute(chemDiagram.title)}" data-activate-keys="true" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; margin-bottom: 0.75rem; display: flex; justify-content: center; align-items: center; cursor: pointer; padding: 0.4rem; min-width: 0; max-width: 100%;" data-action="open-diagram-modal" data-subject="chemistry" data-id="${chemDiagram.id}" title="انقر لتكبير وفحص الرسم التوضيحي">
          <div style="width: 100%; max-width: 680px; min-width: 0; overflow: hidden;">
            ${window.InlineDiagramEngine ? window.InlineDiagramEngine.scopeSvgIds(chemDiagram.svg) : chemDiagram.svg}
          </div>
        </div>

        <!-- Summary & Formula -->
        <div style="background: #f0fdf4; border-right: 4px solid #10b981; padding: 0.5rem 0.75rem; border-radius: 6px; font-size: 0.82rem; color: #065f46; margin-bottom: 0.5rem; line-height: 1.5;">
          <strong>💡 الشرح العلمي: </strong>${formatPhysicsMath(chemDiagram.summary)}
        </div>

        ${chemDiagram.formula ? `
          <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 0.4rem 0.75rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
            <span style="font-size: 0.85rem;">⚗️</span>
            <span style="font-size: 0.82rem; font-weight: 800; color: #1d4ed8;">الصيغة / المعادلة الكيميائية: ${formatPhysicsMath(chemDiagram.formula)}</span>
          </div>
        ` : ''}

        <!-- Takeaway Points -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 0.4rem;">
            ${(chemDiagram.keyPoints || []).map(pt => `
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 0.35rem 0.6rem; font-size: 0.76rem; color: #334155; line-height: 1.4;">
                <span style="color: #059669; font-weight: 800;">•</span> ${formatPhysicsMath(pt)}
              </div>
            `).join('')}
          </div>
        </div>
      `;
    });
  }

  // 1.8. الرسوم الهندسية والبيانية للرياضيات (Math Geometric & Coordinate SVG Diagrams)
  if (mathDiagramsList.length > 0) {
    mathDiagramsList.forEach((mathDiagram, mIdx) => {
      html += `
        <div ${mIdx === 0 ? 'id="mathDiagramSec"' : ''} class="math-diagram-media-card" style="background: white; border: 2px solid #7e22ce; border-radius: 12px; padding: 0.85rem; box-shadow: 0 4px 12px rgba(126,34,206,0.1); margin-bottom: 1rem; grid-column: 1 / -1; max-width: 100%; min-width: 0; overflow: hidden;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; border-bottom: 1px solid #e9d5ff; padding-bottom: 0.5rem; flex-wrap: wrap; gap: 0.5rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem; min-width: 0; flex: 1 1 180px;">
              <span style="font-size: 1.4rem; flex-shrink: 0;">📐</span>
              <div style="min-width: 0; flex: 1;">
                <h4 style="margin: 0; font-size: 0.98rem; font-weight: 800; color: #0f172a; overflow-wrap: anywhere;">${mathDiagram.title}</h4>
                <span style="font-size: 0.72rem; color: #6b21a8; font-weight: 700;">لوحة هندسية وبيانية • ${mathDiagram.category}</span>
              </div>
            </div>
            <div style="display: flex; gap: 0.4rem; align-items: center; flex-shrink: 0;">
              <span style="font-size: 0.68rem; background: #f3e8ff; color: #581c87; font-weight: 800; padding: 0.15rem 0.45rem; border-radius: 4px;">رسم متجهي دقيق</span>
              <button type="button" class="btn btn-secondary btn-sm" data-action="open-diagram-modal" data-subject="math" data-id="${mathDiagram.id}" style="font-size: 0.72rem; padding: 0.2rem 0.55rem; background: #faf5ff; border: 1px solid #d8b4fe; color: #7e22ce; font-weight: 700;">
                🔍 تكبير وفحص الرسم
              </button>
            </div>
          </div>

          <div role="button" tabindex="0" aria-label="تكبير وفحص ${escapeForAttribute(mathDiagram.title)}" data-activate-keys="true" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; display: flex; justify-content: center; align-items: center; cursor: pointer; padding: 0.4rem; min-width: 0; max-width: 100%;" data-action="open-diagram-modal" data-subject="math" data-id="${mathDiagram.id}" title="انقر لتكبير وفحص الرسم التوضيحي">
            <div style="width: 100%; max-width: 680px; min-width: 0; overflow: hidden;">
              ${window.InlineDiagramEngine ? window.InlineDiagramEngine.scopeSvgIds(mathDiagram.svg) : mathDiagram.svg}
            </div>
          </div>

          <div style="background: #faf5ff; border-right: 4px solid #7e22ce; padding: 0.5rem 0.75rem; border-radius: 4px; font-size: 0.8rem; color: #581c87; margin-top: 0.5rem; margin-bottom: 0.5rem; line-height: 1.5;">
            <strong>💡 الشرح الهندسي: </strong>${formatPhysicsMath(mathDiagram.summary)}
          </div>

          ${mathDiagram.formula ? `
            <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 0.4rem 0.75rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
              <span style="font-size: 0.85rem;">📐</span>
              <span style="font-size: 0.82rem; font-weight: 800; color: #1d4ed8;">القانون الرياضي: ${formatPhysicsMath(mathDiagram.formula)}</span>
            </div>
          ` : ''}

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 0.4rem;">
            ${(mathDiagram.keyPoints || []).map(pt => `
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 0.35rem 0.6rem; font-size: 0.74rem; color: #334155; line-height: 1.4;">
                <span style="color: #7e22ce; font-weight: 800;">✔️</span> ${formatPhysicsMath(pt)}
              </div>
            `).join('')}
          </div>
        </div>
      `;
    });
  }

  // 1.9. الخرائط والمخططات التفاعلية للغة الإنجليزية والاجتماعيات والتربية الإسلامية واللغة العربية
  if (isEnglish && Number(curr.id) === 3 && window.getEnglishDiagramsForLesson) {
    html += renderGalleryDiagramCardsHtml(window.getEnglishDiagramsForLesson(lesson.id), {
      secId: 'englishDiagramSec',
      cardClass: 'english-diagram-media-card',
      accent: '#4f46e5',
      dark: '#3730a3',
      bgSoft: '#eef2ff',
      borderSoft: '#c7d2fe',
      icon: '📘',
      subtitlePrefix: 'مخطط / بطاقة متجهية',
      explainLabel: 'الخلاصة اللغوية والتطبيقية',
      formulaLabel: 'القاعدة / الصيغة',
      openFn: 'openEnglishDiagramModal'
    });
  }
  if (isSocial && window.getSocialDiagramsForLesson) {
    html += renderGalleryDiagramCardsHtml(window.getSocialDiagramsForLesson(lesson.id), {
      secId: 'socialDiagramSec',
      cardClass: 'social-diagram-media-card',
      accent: '#0f766e',
      dark: '#115e59',
      bgSoft: '#f0fdfa',
      borderSoft: '#99f6e4',
      icon: '🗺️',
      subtitlePrefix: 'خريطة / لوحة تفاعلية',
      explainLabel: 'الخلاصة الجغرافية / التاريخية',
      formulaLabel: 'المحور الأساسي',
      openFn: 'openSocialDiagramModal'
    });
  }
  if (isIslamic && window.getIslamicDiagramsForLesson) {
    html += renderGalleryDiagramCardsHtml(window.getIslamicDiagramsForLesson(lesson.id), {
      secId: 'islamicDiagramSec',
      cardClass: 'islamic-diagram-media-card',
      accent: '#047857',
      dark: '#065f46',
      bgSoft: '#ecfdf5',
      borderSoft: '#a7f3d0',
      icon: '🕌',
      subtitlePrefix: 'لوحة إسلامية وتجويدية',
      explainLabel: 'الخلاصة الشرعية المرافقة',
      formulaLabel: 'الضابط الشرعي / التجويدي',
      openFn: 'openIslamicDiagramModal'
    });
  }
  if ((isP1 || isP2) && window.getArabicDiagramsForLesson) {
    html += renderGalleryDiagramCardsHtml(window.getArabicDiagramsForLesson(lesson.id), {
      secId: 'arabicDiagramSec',
      cardClass: 'arabic-diagram-media-card',
      accent: '#b45309',
      dark: '#92400e',
      bgSoft: '#fffbeb',
      borderSoft: '#fde68a',
      icon: '🖋️',
      subtitlePrefix: 'مخطط نحوي / إملائي',
      explainLabel: 'الخلاصة النحوية المرافقة',
      formulaLabel: 'القاعدة النحوية / الإملائية',
      openFn: 'openArabicDiagramModal'
    });
  }

  // 2. البطاقة البصرية المصممة للموضوع
  if (cardData) {
    html += `
      <div id="topicCardSec" style="background: white; border: 2px solid ${cardData.themeColor || 'var(--primary)'}; border-radius: 10px; padding: 0.75rem; box-shadow: 0 2px 6px rgba(0,0,0,0.06); grid-column: 1 / -1;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem; border-bottom: 1px dashed var(--slate-200); padding-bottom: 0.45rem; flex-wrap: wrap; gap: 0.4rem;">
          <div style="display: flex; align-items: center; gap: 0.4rem;">
            <span style="font-size: 1.35rem;">${cardData.icon || '📌'}</span>
            <div>
              <h4 style="margin: 0; font-size: 0.95rem; font-weight: 800; color: var(--slate-900);">${cardData.titleAr || cardData.title}</h4>
              ${cardData.titleEn ? `<span style="font-size: 0.72rem; color: var(--slate-500); font-weight: 600;">${cardData.titleEn}</span>` : ''}
            </div>
          </div>
          <span class="badge" style="background: ${cardData.themeColor || '#059669'}22; color: ${cardData.themeColor || '#059669'}; font-size: 0.7rem; font-weight: 800;">
            بطاقة المفاهيم البصرية
          </span>
        </div>

        ${cardData.summary ? `
          <div style="background: #f8fafc; border-right: 4px solid ${cardData.themeColor || 'var(--primary)'}; padding: 0.5rem 0.75rem; border-radius: 6px; font-size: 0.8rem; color: var(--slate-700); margin-bottom: 0.6rem; line-height: 1.5;">
            ${cardData.summary}
          </div>
        ` : ''}

        <!-- شبكة المفاهيم أو النقاط التوضيحية -->
        ${cardData.sections ? `
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 0.5rem; margin-bottom: 0.6rem;">
            ${(cardData.sections || []).map(sec => `
              <div style="background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 6px; padding: 0.45rem 0.6rem;">
                <div style="display: flex; align-items: center; justify-content: space-between;">
                  <span style="font-size: 0.8rem; font-weight: 800; color: var(--slate-900);">${sec.icon || '🔹'} ${sec.name}</span>
                  <span style="font-size: 0.72rem; color: var(--primary); font-weight: 700;">${sec.ar}</span>
                </div>
                <p style="margin: 0.2rem 0 0 0; font-size: 0.7rem; color: var(--slate-600); line-height: 1.3;">${sec.def}</p>
              </div>
            `).join('')}
          </div>
        ` : (cardData.points ? `
          <div style="display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 0.6rem;">
            ${(cardData.points || []).map(pt => `
              <div style="display: flex; align-items: center; gap: 0.45rem; font-size: 0.78rem; color: var(--slate-800); background: #f0fdf4; padding: 0.35rem 0.6rem; border-radius: 6px; border: 1px solid #dcfce7;">
                <span style="color: #059669;">✔️</span>
                <span>${pt}</span>
              </div>
            `).join('')}
          </div>
        ` : '')}

        <!-- صندوق القاعدة النحوية المميز -->
        ${cardData.grammarFocus ? `
          <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 0.5rem 0.75rem;">
            <div style="display: flex; align-items: center; gap: 0.35rem; margin-bottom: 0.25rem;">
              <span style="font-size: 0.9rem;">💡</span>
              <strong style="font-size: 0.8rem; color: #92400e;">${cardData.grammarFocus.title}</strong>
              <span style="font-size: 0.7rem; color: #b45309;">(${cardData.grammarFocus.rule})</span>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 0.4rem;">
              ${(cardData.grammarFocus.examples || []).map(ex => `
                <span style="background: white; border: 1px solid #fcd34d; border-radius: 4px; padding: 0.15rem 0.45rem; font-size: 0.73rem; color: #78350f;">
                  <strong>${ex.en}</strong> ➔ ${ex.ar}
                </span>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  html += `</div>`;
  container.innerHTML = html;
}

function formatTextHighlights(text, highlightEnglish = true) {
  if (!text) return '';
  // تنقية النص من الرموز والتشكيلات المركبة غير المتوافقة مع خطوط العرض (مثل سهم المتجهات U+20D7)
  let clean = String(text).replace(/\u20d7/g, '');
  if (typeof window !== 'undefined' && window.SecurityUtils && typeof window.SecurityUtils.sanitizeHtml === 'function') {
    clean = window.SecurityUtils.sanitizeHtml(clean);
  }
  // **نص** في بيانات المناهج يعني خطاً غليظاً
  clean = clean.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  if (!highlightEnglish) return clean;
  // إبراز الكلمات المفتاحية النحوية بأسلوب جمالي دون المساس بسمات HTML
  return clean.replace(/(<[^>]+>)|([^<]+)/g, (match, tag, txt) => {
    if (tag) return tag;
    return txt.replace(/\b(Possessive 's'|A school magazine|article|cover|edit|editor|print|printer|report|reporter|for|since|used to|should|shouldn't|too much|too many|a few|a little|a lot of|headache|stomach ache|toothache|earache|painkiller|dentist|appendicitis|limerick|limericks|Stonehenge|healthy|unfit|exercise|regularly|fried|grilled|baked|boiled|starters|desserts|curry|marshmallow|marshmallows|ambulance|must|mustn't|play|go|do|passive|be going to)\b/gi,
      '<span style="background: #fef3c7; color: #92400e; font-weight: 700; padding: 0.05rem 0.25rem; border-radius: 3px;">$1</span>');
  });
}

// صورة واحدة بجانب فقرتها؛ النقر يكبّرها
function buildChunkFigureHtml(fig, currId) {
  return `<figure class="chunk-fig"><button type="button" class="chunk-fig-btn" data-action="open-figure" data-page="${Number(fig.page) || 1}" data-curr-id="${Number(currId)}" aria-label="${escapeForAttribute('تكبير الصورة: ' + fig.alt)}"><img loading="lazy" decoding="async" width="${Number(fig.w) || 4}" height="${Number(fig.h) || 3}" src="${escapeForAttribute(fig.src)}" alt="${escapeForAttribute(fig.alt)}"></button><figcaption dir="auto">${isScientificFormulaCurriculum(currId) ? formatPhysicsMath(escapeHtml(fig.caption)) : escapeHtml(fig.caption)}</figcaption></figure>`;
}

// يقسم النص بحسب الأسطر: كل سطر له صور يصير صفاً (النص + صوره)، والباقي يبقى كتلاً متصلة
function buildChunkFiguresHtml(displayText, figures, formatPart, currId) {
  const lines = String(displayText || '').split('\n');
  const byLine = new Map();
  const tail = [];
  figures.forEach((fig) => {
    const at = fig.after ? lines.findIndex(line => line.startsWith(fig.after)) : -1;
    if (at < 0) tail.push(fig);
    else byLine.set(at, [...(byLine.get(at) || []), fig]);
  });
  const figsHtml = (list) => `<div class="chunk-figs${list.length > 1 ? ' is-multi' : ''}">${list.map(f => buildChunkFigureHtml(f, currId)).join('')}</div>`;
  let html = '';
  let buffer = [];
  const flush = (beforeRow) => {
    if (buffer.length) html += `<div>${formatPart(buffer.join('\n') + (beforeRow ? '\n' : ''))}</div>`;
    buffer = [];
  };
  lines.forEach((line, i) => {
    if (!byLine.has(i)) {
      buffer.push(line);
      return;
    }
    flush(true);
    html += `<div class="chunk-fig-row"><div class="chunk-fig-text">${formatPart(line)}</div>${figsHtml(byLine.get(i))}</div>`;
  });
  flush(false);
  if (tail.length) html += figsHtml(tail);
  return html;
}

// تنزيل صور الوسائل المقتطعة للمادة المفتوحة في الخلفية كي تعمل دروسها كلها بلا إنترنت.
// يخزّنها عامل الخدمة في مخزن الصور، ولا يُنزَّل شيء لمن لا يفتح المادة أو يفعّل توفير البيانات.
const cachedFigureCurricula = new Set();

function cacheCurriculumFigures(currId) {
  const id = Number(currId);
  if (cachedFigureCurricula.has(id) || !navigator.onLine) return;
  if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return;
  if (navigator.connection && navigator.connection.saveData) return;
  const meta = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getById(id) : null;
  if (!meta || !window[meta.globalKey]) return;
  cachedFigureCurricula.add(id);

  const run = async () => {
    const source = JSON.stringify([window[meta.globalKey], window[meta.diagramsGlobalKey] || []]);
    const urls = [...new Set(source.match(/book_images\/[\w/-]+\/fig\/[\w.-]+\.webp/g) || [])];
    let failed = false;
    for (const url of urls) {
      if (!navigator.onLine) {
        failed = true;
        break;
      }
      try {
        const res = await fetch(url);
        if (res.ok) await res.blob();
        else failed = true;
      } catch {
        failed = true;
      }
    }
    // صورة تعذّرت لا توقف ما بعدها، وتُعاد المحاولة عند فتح الدرس التالي
    if (failed) cachedFigureCurricula.delete(id);
  };
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(run, { timeout: 5000 });
  else setTimeout(run, 2000);
}

// تركيب الوسائل التفاعلية داخل المقطع بعد النص (تحميل كسول)
function mountChunkWidgets(box, ch, currId, lessonId) {
  if (!ch.vocab && !ch.interactive && !ch.lab && !ch.grammar && !ch.sort && !ch.socialMap) return;
  const addHost = (className) => {
    const host = document.createElement('div');
    host.className = className;
    // في المقطع المقسّم تُدرج الوسيلة بعد الأقسام كلها لا داخل القسم الأول
    const textEl = box.querySelector('.chunk-sections-stack') || box.querySelector('.chunk-content-text');
    if (textEl) textEl.after(host);
    else box.appendChild(host);
    return host;
  };
  const load = (moduleKey, host, label, mountFn) => {
    host.innerHTML = window.CurriculumLoader.renderLoadingHTML(label);
    window.CurriculumLoader.ensureModuleLoaded(moduleKey, { silent: true }).then((ok) => {
      const stillSameLesson = host.isConnected
        && Number(appData.currentCurriculumId) === Number(currId)
        && String(appData.currentLessonId) === String(lessonId);
      if (!stillSameLesson) return;
      if (!ok) {
        host.innerHTML = window.CurriculumLoader.renderErrorHTML(label, 'renderStudyView()');
        return;
      }
      host.innerHTML = '';
      mountFn();
    });
  };
  // الترتيب معكوس لأن كل حاوية تُدرج مباشرة بعد النص
  if (ch.socialMap) {
    const host = addHost('chunk-social-map-host');
    load('social_map', host, 'الخريطة التفاعلية', () => window.SocialMap.mount(host, ch.socialMap));
  }
  if (ch.sort) {
    const host = addHost('chunk-sort-host');
    const label = ch.sort.words ? 'لعبة التصنيف' : 'لعبة التصنيف بالصور';
    load('photo_sort', host, label, () => window.PhotoSort.mount(host, ch.sort));
  }
  if (ch.grammar) {
    const host = addHost('chunk-grammar-host');
    load('grammar_lab', host, 'مختبر القواعد', () => window.GrammarLab.mount(host, ch.grammar));
  }
  if (ch.lab) {
    const host = addHost('chunk-lab-host');
    load('math_lab', host, 'مختبر الرياضيات', () => window.MathLab.mount(host, ch.lab));
  }
  if (ch.interactive) {
    const host = addHost('chunk-anatomy-host');
    load('interactive_anatomy', host, 'مختبر التشريح التفاعلي', () => {
      window.InteractiveAnatomyEngine.mount(host, ch.interactive, { compact: false, lessonId });
    });
  }
  if (ch.vocab) {
    const host = addHost('chunk-vocab-host');
    load('vocab_cards', host, 'بطاقات المفردات', () => window.VocabCards.mount(host, ch.vocab));
  }
}

// نافذة تكبير صورة المقطع (تُنشأ عند أول استعمال)
let figureDialogOpener = null;

function openFigureDialog(button) {
  const img = button.querySelector('img');
  if (!img) return;
  let dialog = document.getElementById('figureDialog');
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'figureDialog';
    dialog.className = 'figure-dialog';
    dialog.setAttribute('aria-labelledby', 'figureDialogCaption');
    dialog.innerHTML = `<div class="figure-dialog-body" dir="rtl"><img alt=""><p id="figureDialogCaption" dir="auto"></p><div class="figure-dialog-actions"><button type="button" class="btn btn-secondary" data-action="open-figure-page">📖 افتح صفحة الكتاب</button><button type="button" class="btn btn-primary" data-action="close-figure">إغلاق</button></div></div>`;
    // النقر على الخلفية يصيب عنصر dialog نفسه لا محتواه
    dialog.addEventListener('click', (e) => { if (e.target === dialog) closeFigureDialog(); });
    dialog.addEventListener('keydown', (e) => { if (e.key === 'Escape') e.stopPropagation(); });
    dialog.addEventListener('close', () => {
      if (figureDialogOpener && figureDialogOpener.isConnected) figureDialogOpener.focus();
      figureDialogOpener = null;
    });
    document.body.appendChild(dialog);
  }
  const caption = button.parentElement.querySelector('figcaption');
  const big = dialog.querySelector('img');
  big.src = img.getAttribute('src');
  big.alt = img.alt;
  dialog.querySelector('p').replaceChildren(...(caption ? caption.cloneNode(true).childNodes : []));
  dialog.dataset.page = button.dataset.page;
  dialog.dataset.currId = button.dataset.currId;
  figureDialogOpener = button;
  dialog.showModal();
}

function closeFigureDialog() {
  const dialog = document.getElementById('figureDialog');
  if (dialog && dialog.open) dialog.close();
}

function openFigureBookPage() {
  const dialog = document.getElementById('figureDialog');
  if (!dialog) return;
  const page = Number(dialog.dataset.page);
  const currId = Number(dialog.dataset.currId);
  closeFigureDialog();
  openBookPageModal(page, dialog.querySelector('p').textContent, 'student', currId);
}

// تنبيه القواعد المرتبطة بالدرس
function updateLessonGrammarAlert(lesson) {
  const alertDiv = document.getElementById('lessonGrammarAlert');
  const textDiv = document.getElementById('lessonGrammarAlertText');
  const t = lesson.title.toLowerCase();

  let matchedRule = null;
  if (t.includes('school magazine')) {
    matchedRule = 's التملك (Possessive \'s\') - صفحة 4';
  } else if (t.includes('a new project')) {
    matchedRule = 'تقديم الاقتراحات (Why don\'t we / Let\'s / What shall we) - صفحة 5';
  } else if (t.includes('for & since') || (t.includes('interview') && t.includes('part b'))) {
    matchedRule = 'المضارع التام مع For و Since والتعبير عن الإعجاب - صفحة 7';
  } else if (t.includes('problems') && !t.includes('world problems')) {
    matchedRule = 'تقديم النصائح باستخدام Should و Shouldn\'t - صفحة 8';
  } else if (t.includes('keep fit')) {
    matchedRule = 'إعطاء النصيحة باستخدام Should و Shouldn\'t - صفحة 17';
  } else if (t.includes('eat the right food')) {
    matchedRule = 'محددات الكمية (Too much, Too many, A few, A little, A lot of) - صفحة 18';
  } else if (t.includes('restaurant')) {
    matchedRule = 'أساليب الطلب المؤدب وطرق الطهي (fried, grilled, baked) - صفحة 19';
  } else if (t.includes('aches') || t.includes('pains')) {
    matchedRule = 'التعبير عن الأوجاع والأعراض (have got a headache / hurts) - صفحة 20';
  } else if (t.includes('jalal')) {
    matchedRule = 'السرد القصصي وقاعدة الرغبة (want + pronoun + to + verb) - صفحة 21 و 25';
  } else if (t.includes('get well')) {
    matchedRule = 'عبارات التمني والدعاء بالشفاء العاجل (Get well soon) - صفحة 22';
  } else if (t.includes('informal letter')) {
    matchedRule = 'هيكل وكتابة الرسالة غير الرسمية لصديق مريض - صفحة 23';
  } else if (t.includes('limerick')) {
    matchedRule = 'قواعد وهيكل قصائد الليمريك الفكاهية (قافية AABBA) - صفحة 24';
  } else if (t.includes('unit 2 round up')) {
    matchedRule = 'المراجعة الشاملة لقواعد الوحدة الثانية - صفحة 25';
  } else if (t.includes('stonehenge')) {
    matchedRule = 'السرد القصصي والماضي المستمر (was/were + -ing) - صفحة 26 و 27';
  } else if (t.includes('sports centre') || t.includes('booking lessons')) {
    matchedRule = 'أفعال الرياضات (play, go, do) والتعبير عن الرغبة (would like to) - صفحة 28 و 30';
  } else if (t.includes('changes') || t.includes('used to')) {
    matchedRule = 'قاعدة الاعتياد في الماضي (Used to) - صفحة 34';
  } else if (t.includes('from cairo to baghdad') || t.includes('great inventions') || t.includes('telephones') || t.includes('passive')) {
    matchedRule = 'المبني للمجهول (Present & Past Passive, Passive with can) - صفحات 50-54';
  } else if (t.includes('what are they going to be') || t.includes('career plans')) {
    matchedRule = 'المستقبل المخطط له (be going to) والربط بـ when والمهارات (good at) - صفحات 65-67';
  } else if (t.includes('world problems')) {
    matchedRule = 'قواعد العناوين الصحفية (Headlines Grammar) - صفحة 71';
  } else if (t.includes('how can we help')) {
    matchedRule = 'قواعد الإلزام والنصيحة (must vs should) - صفحة 72';
  } else if (t.includes('warmer world') || t.includes('may و might')) {
    matchedRule = 'قواعد الاحتمالية في الحاضر والمستقبل (may & might) - صفحة 76';
  } else if (t.includes('علامات الإعراب') || t.includes('العلامات الأصلية')) {
    matchedRule = 'علامات الإعراب الأصلية (الضمة، الفتحة، الكسرة، السكون) والفرعية (الواو، الألف، الياء، النون، حذف العلة) - الجزء 1 ص 9-16';
  } else if (t.includes('الأسماء الخمسة')) {
    matchedRule = 'الأسماء الخمسة (أبو، أخو، حمو، فو، ذو) وإعرابها بالحروف بشرط الإضافة - الجزء 1 ص 26-30';
  } else if (t.includes('الميزان الصرفي')) {
    matchedRule = 'الميزان الصرفي (فَعَلَ) وأوزان الكلمات الثلاثية والرباعية والمزيدة والمحذوفة - ص 38-43 و 125-129';
  } else if (t.includes('اللازم') || t.includes('المتعدي')) {
    matchedRule = 'الفعل اللازم (يكتفي بفاعله) والفعل المتعدي (ينصب مفعولاً به) - الجزء 1 ص 55-59';
  } else if (t.includes('نائب الفاعل') || t.includes('المجهول')) {
    matchedRule = 'نائب الفاعل وبناء الفعل الماضي والمضارع للمجهول - الجزء 1 ص 69-73';
  } else if (t.includes('المفعول فيه') || t.includes('الزمان') || t.includes('المكان')) {
    matchedRule = 'المفعول فيه: ظرف الزمان وظرف المكان متضمناً معنى (في) - الجزء 1 ص 85-88';
  } else if (t.includes('المفعول المطلق')) {
    matchedRule = 'المفعول المطلق: المؤكد لفعله، المبين لنوعه، المبين لعدد مراته - الجزء 1 ص 98-101';
  } else if (t.includes('الحال')) {
    matchedRule = 'الحال: اسم نكرة مشتق منصوب يبين هيئة صاحب الحال المعرفة - الجزء 1 ص 110-114';
  } else if (t.includes('الاستثناء') || t.includes('إلا')) {
    matchedRule = 'أسلوب الاستثناء بـ (إلا): التام المتصل والمنقطع والمفرغ - الجزء 1 ص 123-127';
  } else if (t.includes('الخط القياسي') || t.includes('غير القياسي')) {
    matchedRule = 'الإملاء والخط: الخط القياسي والخط غير القياسي العثماني في القرآن الكريم - الجزء 1 ص 17-19';
  } else if (t.includes('النداء') || t.includes('المنادى')) {
    matchedRule = 'أسلوب النداء وأحكام المنادى: المبني على الضم والمعرب المنصوب - الجزء 2 ص 8-12';
  } else if (t.includes('الاستفهام')) {
    matchedRule = 'أسلوب الاستفهام: التصديق (هل والهمزة) والتصور (أسماء الاستفهام) - الجزء 2 ص 23-29';
  } else if (t.includes('بناء الفعل المضارع') || t.includes('المضارع')) {
    matchedRule = 'بناء الفعل المضارع على السكون مع نون النسوة وعلى الفتح مع نوني التوكيد - الجزء 2 ص 39-43';
  } else if (t.includes('المثنى')) {
    matchedRule = 'المثنى والملحق به (اثنان واثنتان، وكلا وكلتا المضافتان لضمير) - الجزء 2 ص 53-57';
  } else if (t.includes('جمع المذكر السالم')) {
    matchedRule = 'جمع المذكر السالم والملحق به وألفاظ العقود (عشرون إلى تسعون) - الجزء 2 ص 66-72';
  } else if (t.includes('جمع المؤنث السالم')) {
    matchedRule = 'جمع المؤنث السالم وإعرابه بالكسرة نيابة عن الفتحة والملحق به - الجزء 2 ص 84-88';
  } else if (t.includes('جمع التكسير')) {
    matchedRule = 'جمع التكسير: أوزان القلة الأربعة وأوزان الكثرة وصيغ منتهى الجموع - الجزء 2 ص 98-102';
  } else if (t.includes('المقصور') || t.includes('المنقوص') || t.includes('الممدود')) {
    matchedRule = 'الأسماء المقصور والمنقوص والممدود وأحكام إعرابها بالحركات المقدرة والظاهرة - الجزء 2 ص 111-117';
  }

  if (matchedRule) {
    alertDiv.classList.remove('hidden');
    textDiv.innerHTML = `💡 <strong>قواعد هذا الدرس:</strong> ${matchedRule}`;
  } else {
    alertDiv.classList.add('hidden');
  }
}

// تهيئة الزر العائم «اشرح للمعلم الذكي» عند تحديد نص داخل الدرس
function initLessonSelectionTutorPopover() {
  if (window.__tutorSelectionPopoverInit) return;
  const container = document.getElementById('lessonChunksContainer');
  const popover = document.getElementById('tutorSelectionPopover');
  if (!container || !popover) return;
  window.__tutorSelectionPopoverInit = true;

  let pendingSelection = { text: '', chunkIdx: 0 };

  function hidePopover() {
    popover.classList.add('hidden');
    pendingSelection.text = '';
  }

  function updatePopoverFromSelection() {
    const sel = window.getSelection ? window.getSelection() : null;
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      hidePopover();
      return;
    }
    const raw = String(sel.toString() || '').replace(/\s+/g, ' ').trim();
    if (raw.length < 3 || raw.length > 240) {
      hidePopover();
      return;
    }
    const anchorNode = sel.anchorNode;
    const anchorEl = anchorNode && (anchorNode.nodeType === 1 ? anchorNode : anchorNode.parentElement);
    if (!anchorEl || !container.contains(anchorEl)) {
      hidePopover();
      return;
    }
    const chunkEl = anchorEl.closest ? anchorEl.closest('.chunk-box') : null;
    const chunkIdx = chunkEl && chunkEl.id ? Number(chunkEl.id.replace('chunk-box-', '')) || 0 : 0;

    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      hidePopover();
      return;
    }

    pendingSelection = { text: raw, chunkIdx };
    popover.classList.remove('hidden');
    const popRect = popover.getBoundingClientRect();
    const popW = popRect.width || 165;
    const popH = popRect.height || 34;
    let left = rect.left + (rect.width / 2) - (popW / 2);
    left = Math.max(10, Math.min(window.innerWidth - popW - 10, left));
    let top = rect.top - popH - 10;
    if (top < 10) top = Math.min(window.innerHeight - popH - 10, rect.bottom + 10);

    popover.style.left = `${Math.round(left)}px`;
    popover.style.top = `${Math.round(top)}px`;
  }

  container.addEventListener('mouseup', () => setTimeout(updatePopoverFromSelection, 20));
  container.addEventListener('touchend', () => setTimeout(updatePopoverFromSelection, 60));

  popover.addEventListener('click', (e) => {
    e.stopPropagation();
    const txt = pendingSelection.text;
    const cIdx = pendingSelection.chunkIdx;
    hidePopover();
    if (window.getSelection) {
      try { window.getSelection().removeAllRanges(); } catch (_) {}
    }
    if (txt && typeof askTutorAboutSelection === 'function') {
      askTutorAboutSelection(txt, cIdx);
    }
  });

  document.addEventListener('mousedown', (e) => {
    if (e.target !== popover && !popover.contains(e.target) && !container.contains(e.target)) {
      hidePopover();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hidePopover();
  });
  window.addEventListener('scroll', hidePopover, true);
}
