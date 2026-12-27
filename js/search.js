// =========================================================================
// محرك البحث الشامل الموحّد عبر المناهج التسعة والبنوك المعرفية (Global Search)
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

window.GlobalSearch = (() => {
  const RECENT_SEARCHES_KEY = 'recent_searches';
  const MAX_RECENT_SEARCHES = 6;
  const MAX_RESULTS = 40;

  // مشتقة تلقائياً من سجل المواد الموحّد SUBJECT_REGISTRY
  const SUBJECT_META = Object.fromEntries(
    (typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : []).map((s) => [
      s.id,
      {
        label: s.compactLabel || s.shortName,
        icon: s.icon,
        color: s.colors.accentText || s.colors.accent,
        bg: s.colors.soft
      }
    ])
  );

  const TYPE_META = {
    chapter: { label: 'فصل / وحدة', icon: '📚', cls: 'type-chapter' },
    lesson: { label: 'درس ومقطع', icon: '📖', cls: 'type-lesson' },
    rule: { label: 'قاعدة ومفهوم', icon: '💡', cls: 'type-rule' },
    diagram: { label: 'خريطة / رسم توضيحي', icon: '🎨', cls: 'type-diagram' },
    quiz: { label: 'سؤال اختبار', icon: '🎯', cls: 'type-quiz' }
  };

  const QUICK_SUGGESTIONS_BY_GRADE = {
    g8: [
      'قوانين نيوتن',
      'الميزان الصرفي',
      'المد العارض',
      'فيثاغورس',
      'الرابطة التساهمية',
      'الطليعيات',
      'Passive Voice',
      'وثيقة المدينة'
    ],
    g5: [
      'الاختبار القبلي',
      'الأعداد ضمن المليارات',
      'الكسور العشرية',
      'النباتات الزهرية',
      'الجهاز الهضمي',
      'كان وأخواتها',
      'جمع المؤنث السالم',
      'Nationalities'
    ]
  };

  function getActiveGradeId() {
    if (typeof GradeRegistry !== 'undefined' && typeof GradeRegistry.getActiveId === 'function') {
      return GradeRegistry.getActiveId();
    }
    return (typeof appData !== 'undefined' && appData && appData.gradeId) ? String(appData.gradeId) : 'g8';
  }

  function getActiveGradeSubjects() {
    const gId = getActiveGradeId();
    if (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.forGrade === 'function') {
      return SubjectRegistry.forGrade(gId);
    }
    return (typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : []).filter(s => (s.gradeId || 'g8') === gId);
  }

  function getActiveGradeCurrIds() {
    return new Set(getActiveGradeSubjects().map(s => Number(s.id)));
  }

  function getActiveGradeDiagramKeys() {
    return [...new Set(getActiveGradeSubjects().map(s => s.key).filter(Boolean))];
  }

  function getRecentSearchesKey() {
    const gId = getActiveGradeId();
    return gId === 'g8' ? RECENT_SEARCHES_KEY : `${RECENT_SEARCHES_KEY}_${gId}`;
  }

  let lastBoundGradeId = null;

  const indexedSources = new Set();
  const entries = [];
  let customEntries = [];

  let currentQuery = '';
  let currentSubjectFilter = 'all';
  let currentTypeFilter = 'all';
  let currentEnglishBookFilter = 'all';
  let currentResults = [];
  let selectedResultIndex = -1;
  let searchDebounceTimer = null;
  let isBatchLoading = false;
  let initialized = false;

  function stripHtml(str) {
    return String(str || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function escapeRegExp(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function buildArabicTokenRegexPattern(normToken) {
    if (!normToken) return '';
    const diacritics = '[\\u064B-\\u065F\\u0670\\u0640]*';
    let pattern = '';
    for (const ch of normToken) {
      if (ch === 'ا') pattern += `[إأآٱا]${diacritics}`;
      else if (ch === 'ه') pattern += `[ةه]${diacritics}`;
      else if (ch === 'ي') pattern += `[ىئي]${diacritics}`;
      else if (ch === 'و') pattern += `[ؤو]${diacritics}`;
      else pattern += `${escapeRegExp(ch)}${diacritics}`;
    }
    return pattern;
  }

  function highlightMatches(rawText, query) {
    const text = stripHtml(rawText);
    if (!text) return '';
    const normQ = normalizeArabicSearchText(query);
    if (!normQ) return escapeHtml(text);

    const tokens = [...new Set(normQ.split(' ').filter(t => t.length >= 1))].sort((a, b) => b.length - a.length);
    const patterns = tokens.map(buildArabicTokenRegexPattern).filter(Boolean);
    if (patterns.length === 0) return escapeHtml(text);

    let regex;
    try {
      regex = new RegExp(`(${patterns.join('|')})`, 'gi');
    } catch {
      return escapeHtml(text);
    }

    let out = '';
    let lastIdx = 0;
    let matchCount = 0;
    for (const m of text.matchAll(regex)) {
      if (matchCount >= 18) break;
      const start = m.index || 0;
      const val = m[0];
      if (!val) continue;
      out += escapeHtml(text.slice(lastIdx, start));
      out += `<mark class="search-hit">${escapeHtml(val)}</mark>`;
      lastIdx = start + val.length;
      matchCount++;
    }
    out += escapeHtml(text.slice(lastIdx));
    return out;
  }

  function buildSnippet(fullText, query, maxLen = 155) {
    const clean = stripHtml(fullText);
    if (!clean) return '';
    if (clean.length <= maxLen) return clean;

    const normQ = normalizeArabicSearchText(query);
    const firstTok = normQ.split(' ').filter(Boolean)[0] || '';
    if (!firstTok) return clean.slice(0, maxLen) + '...';

    let matchPos = -1;
    try {
      const re = new RegExp(buildArabicTokenRegexPattern(firstTok), 'i');
      const m = clean.match(re);
      if (m && typeof m.index === 'number') matchPos = m.index;
    } catch {}

    if (matchPos === -1 || matchPos < 50) {
      return clean.slice(0, maxLen) + '...';
    }
    const start = Math.max(0, matchPos - 45);
    const slice = clean.slice(start, start + maxLen);
    return (start > 0 ? '...' : '') + slice + (start + maxLen < clean.length ? '...' : '');
  }

  function extractChunkPlainText(ch) {
    const parts = [];
    if (ch.heading) parts.push(ch.heading);
    if (ch.text || ch.content_text) parts.push(ch.text || ch.content_text);
    if (Array.isArray(ch.exercises)) {
      ch.exercises.forEach(ex => {
        if (ex.num) parts.push(ex.num);
        if (ex.title) parts.push(ex.title);
        if (ex.title_ar) parts.push(ex.title_ar);
        if (Array.isArray(ex.words_box) && ex.words_box.length > 0) {
          parts.push(ex.words_box.join(' '));
        }
        if (Array.isArray(ex.questions)) {
          ex.questions.forEach(qObj => {
            if (qObj.q) parts.push(qObj.q);
            if (qObj.q_ar) parts.push(qObj.q_ar);
            if (Array.isArray(qObj.options)) parts.push(qObj.options.join(' '));
            if (qObj.a) parts.push(qObj.a);
          });
        }
      });
    }
    return stripHtml(parts.join(' • '));
  }

  function createLessonEntry(currId, chap, les, ch, chunkIdx, lessonPageMeta = {}) {
    const cId = Number(currId);
    const isEn = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(cId) : (cId === 3);
    const isActivity = Boolean(ch && (ch.is_activity_book || ch.activity_book));
    const title = les.title || chap.title || 'درس';
    const subtitleParts = [chap.title || ''];
    if (ch && ch.heading && ch.heading !== title) subtitleParts.push(ch.heading);
    const page = ch ? (isActivity ? (ch.activity_book_page || ch.page || ch.page_number || '') : (ch.page || ch.page_number || '')) : '';
    const lesAbPages = (isEn && Array.isArray(les.activity_book_pages))
      ? les.activity_book_pages.map(Number).filter(n => Number.isInteger(n) && n >= 1)
      : [];

    let sbPages = [];
    let abPages = [];
    if (isEn) {
      if (isActivity) {
        const abSet = new Set();
        if (page) abSet.add(Number(page));
        if (ch && Array.isArray(ch.exercises) && typeof extractExercisePages === 'function') {
          ch.exercises.forEach(ex => {
            extractExercisePages(ex).forEach(p => abSet.add(p));
          });
        }
        if ((lessonPageMeta.abChunksCount || 0) <= 1) {
          lesAbPages.forEach(p => abSet.add(p));
        }
        abPages = Array.from(abSet).filter(n => Number.isInteger(n) && n >= 1).sort((a, b) => a - b);
      } else if (page) {
        sbPages = [Number(page)];
      }
    } else if (page) {
      sbPages = [Number(page)];
    }

    const fmtRange = (arr) => (typeof formatPageRangeBadge === 'function')
      ? formatPageRangeBadge(arr)
      : arr.join(', ');

    if (isEn) {
      if (isActivity && abPages.length > 0) {
        subtitleParts.push(`كتاب النشاط (AB) ص ${fmtRange(abPages)}`);
      } else if (!isActivity && sbPages.length > 0) {
        subtitleParts.push(`كتاب الطالب (SB) ص ${fmtRange(sbPages)}`);
        if (lesAbPages.length > 0) {
          subtitleParts.push(`مرفق AB ص ${fmtRange(lesAbPages)}`);
        }
      }
    } else if (page) {
      subtitleParts.push(`ص ${page}`);
    }

    const subtitle = subtitleParts.filter(Boolean).join(' • ');
    const body = ch ? extractChunkPlainText(ch) : stripHtml(les.summary || '');
    const pageSearchTokens = [
      ...sbPages.map(p => `ص ${p} صفحة ${p} sb ${p} sb${p} كتاب الطالب ${p} الطالب ${p} طالب ${p} student book ${p}`),
      ...abPages.map(p => `ص ${p} صفحة ${p} نشاط ${p} كراس ${p} كراس النشاط ${p} كتاب النشاط ${p} ab ${p} ab${p} activity book ${p}`)
    ].join(' ');

    return {
      type: 'lesson',
      currId: cId,
      chapterId: chap.id,
      lessonId: les.id,
      chunkIdx: Number.isInteger(chunkIdx) ? chunkIdx : 0,
      isFirstChunk: chunkIdx === 0,
      bookType: (isEn && isActivity) ? 'activity' : 'student',
      page: page || null,
      sbPages,
      abPages,
      relatedAbPages: (isEn && !isActivity) ? lesAbPages : [],
      lessonSbMin: lessonPageMeta.sbMin || null,
      lessonSbMax: lessonPageMeta.sbMax || null,
      lessonAbMin: lessonPageMeta.abMin || null,
      lessonAbMax: lessonPageMeta.abMax || null,
      title,
      subtitle,
      body,
      normTitle: normalizeArabicSearchText(title),
      normSub: normalizeArabicSearchText(`${subtitle} ${les.summary || ''}`),
      normAll: normalizeArabicSearchText(`${title} ${subtitle} ${les.summary || ''} ${pageSearchTokens} ${body}`)
    };
  }

  function indexCurriculumArray(currId, chapters) {
    if (!Array.isArray(chapters)) return [];
    const cId = Number(currId);
    const isEn = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(cId) : (cId === 3);
    const hasDualBook = (typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(cId) : isEn;
    const list = [];
    chapters.forEach(chap => {
      const lessons = Array.isArray(chap.lessons) ? chap.lessons : [];
      if (lessons.length > 0) {
        const sbPageSet = new Set();
        const abPageSet = new Set();
        const lessonTitles = [];
        lessons.forEach(l => {
          if (l.title) lessonTitles.push(l.title);
          if (hasDualBook && Array.isArray(l.activity_book_pages)) {
            l.activity_book_pages.forEach(p => { if (p) abPageSet.add(Number(p)); });
          }
          (l.chunks || []).forEach(ck => {
            const isAb = Boolean(ck.is_activity_book || ck.activity_book);
            const pg = isAb ? (ck.activity_book_page || ck.page || ck.page_number) : (ck.page || ck.page_number);
            if (pg) {
              if (isAb && hasDualBook) abPageSet.add(Number(pg));
              else sbPageSet.add(Number(pg));
            }
            if (hasDualBook && isAb && Array.isArray(ck.exercises) && typeof extractExercisePages === 'function') {
              ck.exercises.forEach(ex => extractExercisePages(ex).forEach(p => abPageSet.add(p)));
            }
          });
        });
        const sbSorted = Array.from(sbPageSet).sort((a, b) => a - b);
        const abSorted = Array.from(abPageSet).sort((a, b) => a - b);
        const subParts = [`${lessons.length} دروس`];
        if (sbSorted.length > 0) {
          const range = sbSorted[0] === sbSorted[sbSorted.length - 1] ? `${sbSorted[0]}` : `${sbSorted[0]}–${sbSorted[sbSorted.length - 1]}`;
          subParts.push(hasDualBook ? (isEn ? `كتاب الطالب ص ${range}` : `كتاب التلميذ ص ${range}`) : `ص ${range}`);
        }
        if (hasDualBook && abSorted.length > 0) {
          const abRange = abSorted[0] === abSorted[abSorted.length - 1] ? `${abSorted[0]}` : `${abSorted[0]}–${abSorted[abSorted.length - 1]}`;
          subParts.push(isEn ? `كتاب النشاط ص ${abRange}` : `كتاب التمرينات ص ${abRange}`);
        }
        const chapTitle = chap.title || 'فصل دراسي';
        const chapBody = lessonTitles.join(' • ');
        list.push({
          type: 'chapter',
          currId: cId,
          chapterId: chap.id,
          firstLessonId: lessons[0].id,
          sbPages: sbSorted,
          sbMinPage: sbSorted.length > 0 ? sbSorted[0] : null,
          sbMaxPage: sbSorted.length > 0 ? sbSorted[sbSorted.length - 1] : null,
          abPages: abSorted,
          abMinPage: abSorted.length > 0 ? abSorted[0] : null,
          abMaxPage: abSorted.length > 0 ? abSorted[abSorted.length - 1] : null,
          title: chapTitle,
          subtitle: subParts.join(' • '),
          body: chapBody,
          normTitle: normalizeArabicSearchText(chapTitle),
          normSub: normalizeArabicSearchText(subParts.join(' ')),
          normAll: normalizeArabicSearchText(`${chapTitle} ${subParts.join(' ')} ${chapBody}`)
        });
      }

      lessons.forEach(les => {
        const chunks = Array.isArray(les.chunks) ? les.chunks : [];
        const lSb = [];
        const lAb = (hasDualBook && Array.isArray(les.activity_book_pages)) ? les.activity_book_pages.map(Number).filter(Boolean) : [];
        let abChunksCount = 0;
        chunks.forEach(ck => {
          const isAb = Boolean(ck.is_activity_book || ck.activity_book);
          if (isAb) abChunksCount++;
          const pg = Number(isAb ? (ck.activity_book_page || ck.page || ck.page_number) : (ck.page || ck.page_number));
          if (pg) {
            if (isAb && hasDualBook) lAb.push(pg);
            else lSb.push(pg);
          }
          if (hasDualBook && isAb && Array.isArray(ck.exercises) && typeof extractExercisePages === 'function') {
            ck.exercises.forEach(ex => extractExercisePages(ex).forEach(p => lAb.push(p)));
          }
        });
        const lessonPageMeta = {
          sbMin: lSb.length ? Math.min(...lSb) : null,
          sbMax: lSb.length ? Math.max(...lSb) : null,
          abMin: lAb.length ? Math.min(...lAb) : null,
          abMax: lAb.length ? Math.max(...lAb) : null,
          abChunksCount
        };
        if (chunks.length === 0) {
          list.push(createLessonEntry(cId, chap, les, null, 0, lessonPageMeta));
        } else {
          chunks.forEach((ch, idx) => {
            list.push(createLessonEntry(cId, chap, les, ch, idx, lessonPageMeta));
          });
        }
      });
    });
    return list;
  }

  function indexRulesList(sourceKey, rulesArr, currIdResolver, grammarMode) {
    if (!Array.isArray(rulesArr) || indexedSources.has(sourceKey)) return;
    indexedSources.add(sourceKey);
    rulesArr.forEach((r, idx) => {
      const currId = typeof currIdResolver === 'function' ? currIdResolver(r) : currIdResolver;
      const title = r.title || `قاعدة ${idx + 1}`;
      const category = r.category || (r.unit ? `الوحدة ${r.unit}` : '');
      const pageTxt = r.page ? `ص ${r.page}` : '';
      const subtitle = [category, pageTxt].filter(Boolean).join(' • ');
      const examplesTxt = Array.isArray(r.examples)
        ? r.examples.map(ex => `${ex.en || ''} ${ex.ar || ''}`).join(' ')
        : '';
      const body = stripHtml([r.summary, r.explanation, r.details, r.formula, r.rule, examplesTxt].filter(Boolean).join(' • '));

      entries.push({
        type: 'rule',
        currId: Number(currId),
        grammarMode,
        ruleTitle: title,
        title,
        subtitle,
        body,
        normTitle: normalizeArabicSearchText(title),
        normSub: normalizeArabicSearchText(subtitle),
        normAll: normalizeArabicSearchText(`${title} ${subtitle} ${body}`)
      });
    });
  }

  function indexDiagramsList(sourceKey, diagArr, currIdOrFn, diagramSubject) {
    if (!Array.isArray(diagArr) || indexedSources.has(sourceKey)) return;
    indexedSources.add(sourceKey);
    diagArr.forEach(d => {
      const resolvedCurrId = typeof currIdOrFn === 'function' ? currIdOrFn(d) : currIdOrFn;
      const title = d.title || 'رسم توضيحي';
      const subtitle = d.category || 'لوحة علمية متجهية';
      const kp = Array.isArray(d.keyPoints) ? d.keyPoints.join(' • ') : '';
      const body = stripHtml([d.summary, d.formula, kp].filter(Boolean).join(' • '));

      entries.push({
        type: 'diagram',
        currId: Number(resolvedCurrId),
        diagramSubject,
        diagramId: d.id,
        title,
        subtitle,
        body,
        normTitle: normalizeArabicSearchText(title),
        normSub: normalizeArabicSearchText(subtitle),
        normAll: normalizeArabicSearchText(`${title} ${subtitle} ${body}`)
      });
    });
  }

  function indexAllLoadedSources() {
    const registry = typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : [];
    const primaryGroups = typeof SUBJECT_PRIMARY_GROUPS !== 'undefined' ? SUBJECT_PRIMARY_GROUPS : [];

    registry.forEach((s) => {
      const srcKey = `curr_${s.id}`;
      if (!indexedSources.has(srcKey) && s.globalKey && Array.isArray(window[s.globalKey])) {
        indexedSources.add(srcKey);
        entries.push(...indexCurriculumArray(s.id, window[s.globalKey]));
      }
    });

    // فهرسة المناهج المخصصة المضافة من المستخدم (إن وجدت)
    customEntries = [];
    if (typeof appData !== 'undefined' && appData && Array.isArray(appData.curriculums)) {
      appData.curriculums.forEach(c => {
        if (c && !BUILTIN_CURRICULUM_IDS.has(Number(c.id)) && Array.isArray(c.chapters)) {
          customEntries.push(...indexCurriculumArray(c.id, c.chapters));
        }
      });
    }

    primaryGroups.forEach((s) => {
      if (s.rulesKey) {
        const resolver = s.isArabic
          ? (r) => (r.category && r.category.includes('الجزء الثاني') ? 5 : 4)
          : s.id;
        indexRulesList(`rules_${s.isArabic ? 'ar' : s.id}`, window[s.rulesKey], resolver, s.grammarMode);
      }
      if (s.diagramsGlobalKey) {
        const diagResolver = s.isArabic
          ? (d) => Number(d && d.currId) || 4
          : s.id;
        indexDiagramsList(`diag_${s.id}`, window[s.diagramsGlobalKey], diagResolver, s.key);
      }
    });

    if (!indexedSources.has('quizzes') && window.CHAPTER_QUIZZES) {
      indexedSources.add('quizzes');
      Object.entries(window.CHAPTER_QUIZZES).forEach(([cIdStr, chaptersMap]) => {
        const currId = Number(cIdStr);
        Object.entries(chaptersMap || {}).forEach(([chIdStr, quizObj]) => {
          const chapId = Number(chIdStr);
          const chapTitle = (quizObj && quizObj.title) || `الفصل ${chapId}`;
          (quizObj && quizObj.questions ? quizObj.questions : []).forEach((q, qIdx) => {
            const qText = stripHtml(q.question || '');
            const expText = stripHtml(q.explanation || '');
            const optsText = Array.isArray(q.options) ? q.options.join(' • ') : '';
            entries.push({
              type: 'quiz',
              currId,
              chapterId: chapId,
              questionId: q.id,
              title: qText || `سؤال ${qIdx + 1} - ${chapTitle}`,
              subtitle: `اختبار ${chapTitle}`,
              body: `${optsText}${expText ? ' • ' + expText : ''}`,
              normTitle: normalizeArabicSearchText(qText),
              normSub: normalizeArabicSearchText(chapTitle),
              normAll: normalizeArabicSearchText(`${qText} ${chapTitle} ${optsText} ${expText}`)
            });
          });
        });
      });
    }
  }

  function isEverythingIndexed() {
    const gradeSubs = getActiveGradeSubjects();
    const allBuiltinsLoaded = gradeSubs.every(s => CurriculumLoader.isCurriculumLoaded(s.id));
    const allDiagsLoaded = getActiveGradeDiagramKeys().every(k => CurriculumLoader.isDiagramsLoaded(k));
    return allBuiltinsLoaded && allDiagsLoaded && CurriculumLoader.isQuizzesLoaded();
  }

  function getRecentSearches() {
    try {
      const raw = lsGet(getRecentSearchesKey());
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter(x => typeof x === 'string' && x.trim()) : [];
    } catch {
      return [];
    }
  }

  function saveRecentSearch(q) {
    const clean = String(q || '').trim();
    if (clean.length < 2) return;
    const prev = getRecentSearches().filter(item => item !== clean);
    const next = [clean, ...prev].slice(0, MAX_RECENT_SEARCHES);
    try {
      lsSet(getRecentSearchesKey(), JSON.stringify(next));
    } catch {}
  }

  function clearRecentSearches() {
    try {
      lsSet(getRecentSearchesKey(), '[]');
    } catch {}
    renderSearchUI();
  }

  function updateProgressBar(done, total, label) {
    const wrap = document.getElementById('globalSearchProgressWrap');
    const bar = document.getElementById('globalSearchProgressBar');
    const txt = document.getElementById('globalSearchProgressText');
    if (!wrap) return;
    if (done >= total) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    if (bar) bar.style.width = `${pct}%`;
    if (txt) {
      txt.innerText = label
        ? `جارٍ فهرسة المناهج وبنك الأسئلة (${done}/${total}): ${label}...`
        : `جارٍ تحميل الفهرس الشامل (${done}/${total})...`;
    }
  }

  async function ensureScopeLoaded(forceAll = false) {
    if (isBatchLoading) return;
    const scopeVal = forceAll ? 'all' : currentSubjectFilter;

    if (scopeVal !== 'all') {
      const currId = Number(scopeVal);
      const tasks = [];
      if (BUILTIN_CURRICULUM_IDS.has(currId) && !CurriculumLoader.isCurriculumLoaded(currId)) {
        tasks.push(CurriculumLoader.ensureCurriculumLoaded(currId, { silent: true }));
      }
      if (BUILTIN_CURRICULUM_IDS.has(currId) && !CurriculumLoader.isDiagramsLoaded(currId)) {
        tasks.push(CurriculumLoader.ensureDiagramsLoaded(currId, { silent: true }));
      }
      if ((currentTypeFilter === 'all' || currentTypeFilter === 'quiz') && !CurriculumLoader.isQuizzesLoaded()) {
        tasks.push(CurriculumLoader.ensureQuizzesLoaded({ silent: true }));
      }
      if (tasks.length === 0) return;
      isBatchLoading = true;
      updateProgressBar(0, tasks.length, 'بيانات المادة المختارة');
      try {
        await Promise.all(tasks);
      } finally {
        isBatchLoading = false;
        updateProgressBar(1, 1, '');
        indexAllLoadedSources();
        runSearch();
      }
      return;
    }

    if (isEverythingIndexed()) return;
    isBatchLoading = true;
    try {
      await CurriculumLoader.ensureAllSearchAssets({
        includeQuizzes: true,
        includeDiagrams: true,
        gradeId: getActiveGradeId(),
        onProgress: (done, total, label) => updateProgressBar(done, total, label)
      });
    } finally {
      isBatchLoading = false;
      updateProgressBar(1, 1, '');
      indexAllLoadedSources();
      runSearch();
    }
  }

  function parseSearchPageQuery(query) {
    const subjId = currentSubjectFilter === 'all' ? null : Number(currentSubjectFilter);
    const subjHasDual = subjId !== null && typeof hasActivityBookCurriculum === 'function' && hasActivityBookCurriculum(subjId);
    const prefBook = subjHasDual ? currentEnglishBookFilter : 'all';
    if (typeof parseBookPageSearchQuery === 'function') {
      return parseBookPageSearchQuery(query, subjId, prefBook);
    }
    return null;
  }

  function syncEnglishBookBar() {
    const bar = document.getElementById('globalSearchEnglishBookBar');
    if (!bar) return;
    const subjId = currentSubjectFilter === 'all' ? null : Number(currentSubjectFilter);
    const shouldShow = subjId !== null && ((typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(subjId) : subjId === 3);
    const isEn = subjId !== null && ((typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(subjId) : subjId === 3);
    bar.classList.toggle('hidden', !shouldShow);
    if (shouldShow) {
      const sbBtn = bar.querySelector('.global-search-en-btn[data-en-book="student"]');
      const abBtn = bar.querySelector('.global-search-en-btn[data-en-book="activity"]');
      if (sbBtn) sbBtn.innerText = isEn ? '📖 كتاب الطالب' : '📖 كتاب التلميذ';
      if (abBtn) abBtn.innerText = isEn ? '📝 كتاب النشاط' : '📝 كتاب التمرينات';
    }
    bar.querySelectorAll('.global-search-en-btn').forEach(btn => {
      const mode = btn.getAttribute('data-en-book');
      const isActive = mode === currentEnglishBookFilter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  function findNearestLessonFallback(pageNum, bookType, subjFilter, activeCurrId, pool) {
    const gradeCurrIds = getActiveGradeCurrIds();
    const gradeDualSubj = getActiveGradeSubjects().find(s => typeof hasActivityBookCurriculum === 'function' && hasActivityBookCurriculum(s.id));
    const targetCurr = subjFilter !== null
      ? subjFilter
      : (bookType === 'activity' && gradeDualSubj ? Number(gradeDualSubj.id) : (gradeCurrIds.has(activeCurrId) ? activeCurrId : Number((getActiveGradeSubjects()[0] || {}).id || activeCurrId)));
    const candidates = pool.filter(it => it.type === 'lesson' && it.currId === targetCurr && (it.isFirstChunk || it.chunkIdx === 0));
    if (candidates.length === 0) return null;
    let best = candidates[0];
    let bestDist = Infinity;
    for (const c of candidates) {
      const refPage = (bookType === 'activity' ? c.lessonAbMin : c.lessonSbMin) || Number(c.page) || 9999;
      const dist = Math.abs(refPage - pageNum);
      if (dist < bestDist) {
        bestDist = dist;
        best = c;
      }
    }
    return {
      ...best,
      subtitle: `${best.subtitle} • أقرب موضوع مطابق في النظام لرقم (${pageNum})`
    };
  }

  function scoreAndFilter(query) {
    const normQ = normalizeArabicSearchText(query);
    if (!normQ) {
      return { items: [], counts: { all: 0, chapter: 0, lesson: 0, rule: 0, diagram: 0, quiz: 0 } };
    }
    const tokens = normQ.split(' ').filter(Boolean);
    const activeGradeCurrIds = getActiveGradeCurrIds();
    const activeCurrId = Number((typeof appData !== 'undefined' && appData && appData.currentCurriculumId) || [...activeGradeCurrIds][0] || 3);
    const subjFilter = currentSubjectFilter === 'all' ? null : Number(currentSubjectFilter);
    const pageInfo = parseSearchPageQuery(query);
    const pool = entries.concat(customEntries);

    const matchedBySubject = [];
    const counts = { all: 0, chapter: 0, lesson: 0, rule: 0, diagram: 0, quiz: 0 };

    for (let i = 0; i < pool.length; i++) {
      const item = pool[i];
      if (subjFilter !== null) {
        if (BUILTIN_CURRICULUM_IDS.has(subjFilter) && !activeGradeCurrIds.has(subjFilter)) continue;
        if (subjFilter === 4 || subjFilter === 5) {
          if (item.currId !== subjFilter && !(item.type === 'rule' && item.grammarMode === 'ar')) continue;
        } else if (item.currId !== subjFilter) {
          continue;
        }
      } else if (BUILTIN_CURRICULUM_IDS.has(Number(item.currId)) && !activeGradeCurrIds.has(Number(item.currId))) {
        continue;
      }

      const itemHasDual = (typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(item.currId) : (item.currId === 3);
      if (pageInfo && (pageInfo.bookType === 'activity' || pageInfo.explicitBook) && !itemHasDual) {
        if (pageInfo.bookType === 'activity') continue;
      }

      const itemIsEn = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(item.currId) : (item.currId === 3);
      if (itemIsEn && currentEnglishBookFilter !== 'all' && (item.type === 'lesson' || item.type === 'chapter')) {
        if (currentEnglishBookFilter === 'student') {
          if (item.type === 'lesson' && item.bookType === 'activity') continue;
          if (!item.sbPages || item.sbPages.length === 0) continue;
        } else if (currentEnglishBookFilter === 'activity') {
          if (item.type === 'lesson' && item.bookType !== 'activity') continue;
          if (!item.abPages || item.abPages.length === 0) continue;
        }
      }

      let matchedByExactPage = false;
      let matchedByRangePage = false;
      let matchedByChapterPage = false;

      if (pageInfo) {
        const p = pageInfo.pageNum;
        if (item.type === 'lesson') {
          if (itemHasDual) {
            if (pageInfo.bookType === 'student') {
              matchedByExactPage = item.bookType !== 'activity' && (item.sbPages || []).includes(p);
              matchedByRangePage = !matchedByExactPage && item.bookType !== 'activity' && item.isFirstChunk && item.lessonSbMin && item.lessonSbMax && p >= item.lessonSbMin && p <= item.lessonSbMax;
            } else if (pageInfo.bookType === 'activity') {
              matchedByExactPage = item.bookType === 'activity' && (item.abPages || []).includes(p);
              matchedByRangePage = !matchedByExactPage && item.bookType === 'activity' && item.lessonAbMin && item.lessonAbMax && p >= item.lessonAbMin && p <= item.lessonAbMax;
            } else {
              matchedByExactPage = (item.sbPages || []).includes(p) || (item.abPages || []).includes(p);
              matchedByRangePage = !matchedByExactPage && (
                (item.bookType !== 'activity' && item.isFirstChunk && item.lessonSbMin && item.lessonSbMax && p >= item.lessonSbMin && p <= item.lessonSbMax) ||
                (item.bookType === 'activity' && item.lessonAbMin && item.lessonAbMax && p >= item.lessonAbMin && p <= item.lessonAbMax)
              );
            }
          } else if (pageInfo.bookType !== 'activity') {
            matchedByExactPage = (item.sbPages || []).includes(p);
            matchedByRangePage = !matchedByExactPage && item.isFirstChunk && item.lessonSbMin && item.lessonSbMax && p >= item.lessonSbMin && p <= item.lessonSbMax;
          }
        } else if (item.type === 'chapter') {
          if (itemHasDual) {
            if (pageInfo.bookType === 'student') {
              matchedByChapterPage = (item.sbPages || []).includes(p) || (item.sbMinPage && item.sbMaxPage && p >= item.sbMinPage && p <= item.sbMaxPage);
            } else if (pageInfo.bookType === 'activity') {
              matchedByChapterPage = (item.abPages || []).includes(p) || (item.abMinPage && item.abMaxPage && p >= item.abMinPage && p <= item.abMaxPage);
            } else {
              matchedByChapterPage = (item.sbPages || []).includes(p) || (item.abPages || []).includes(p) ||
                (item.sbMinPage && item.sbMaxPage && p >= item.sbMinPage && p <= item.sbMaxPage) ||
                (item.abMinPage && item.abMaxPage && p >= item.abMinPage && p <= item.abMaxPage);
            }
          } else if (pageInfo.bookType !== 'activity') {
            matchedByChapterPage = (item.sbPages || []).includes(p) || (item.sbMinPage && item.sbMaxPage && p >= item.sbMinPage && p <= item.sbMaxPage);
          }
        }
      }

      const matchedByPage = matchedByExactPage || matchedByRangePage || matchedByChapterPage;
      const strictPageOnly = Boolean(pageInfo && (pageInfo.explicitBook || pageInfo.explicitPagePrefix));
      let allTokensMatch = !strictPageOnly;
      if (!matchedByPage && allTokensMatch) {
        for (let t = 0; t < tokens.length; t++) {
          if (!item.normAll.includes(tokens[t])) {
            allTokensMatch = false;
            break;
          }
        }
      }
      if (!allTokensMatch && !matchedByPage) continue;

      let score = 10;
      if (matchedByExactPage) score += 260;
      else if (matchedByRangePage) score += 140;
      else if (matchedByChapterPage) score += 90;
      if (item.type === 'chapter') score += 18;
      if (item.normTitle === normQ) score += 100;
      else if (item.normTitle.includes(normQ)) score += 60;
      else if (tokens.every(tok => item.normTitle.includes(tok))) score += 40;
      if (item.normSub.includes(normQ)) score += 25;
      if (item.currId === activeCurrId) score += (pageInfo ? 45 : 5);

      counts.all++;
      if (counts[item.type] !== undefined) counts[item.type]++;

      if (currentTypeFilter === 'all' || item.type === currentTypeFilter) {
        matchedBySubject.push({ item, score });
      }
    }

    matchedBySubject.sort((a, b) => b.score - a.score);
    const items = matchedBySubject.slice(0, MAX_RESULTS).map(m => m.item);

    if (pageInfo && items.length === 0 && (currentTypeFilter === 'all' || currentTypeFilter === 'lesson')) {
      const fallbackLesson = findNearestLessonFallback(pageInfo.pageNum, pageInfo.bookType, subjFilter, activeCurrId, pool);
      if (fallbackLesson) {
        items.push(fallbackLesson);
        counts.all++;
        counts.lesson++;
      }
    }

    return { items, counts };
  }

  function renderTypeFilterPills(counts) {
    const container = document.getElementById('globalSearchTypeFilters');
    if (!container) return;
    const filters = [
      ['all', '🌐 الكل', counts.all],
      ['chapter', '📚 الفصول والوحدات', counts.chapter || 0],
      ['lesson', '📖 الدروس والمقاطع', counts.lesson],
      ['rule', '💡 القواعد والمفاهيم', counts.rule],
      ['diagram', '🎨 الخرائط والرسوم التوضيحية', counts.diagram],
      ['quiz', '🎯 أسئلة الاختبارات', counts.quiz]
    ];
    container.innerHTML = filters.map(([key, label, cnt]) => {
      const isActive = currentTypeFilter === key;
      const badgeHtml = currentQuery.trim() ? ` <span class="search-type-count">${cnt}</span>` : '';
      return `
        <button type="button" class="search-type-pill ${isActive ? 'active' : ''}" aria-pressed="${isActive ? 'true' : 'false'}" data-action="gs-type-filter" data-arg="${key}">
          <span>${label}</span>${badgeHtml}
        </button>
      `;
    }).join('');
  }

  function renderIdleState(resultsEl, statusEl) {
    renderTypeFilterPills({ all: 0, chapter: 0, lesson: 0, rule: 0, diagram: 0, quiz: 0 });
    const gId = getActiveGradeId();
    const gradeDef = (typeof GradeRegistry !== 'undefined' && GradeRegistry.getById) ? GradeRegistry.getById(gId) : null;
    const gradeLabel = gradeDef ? gradeDef.label : '';
    const gradeSubjects = getActiveGradeSubjects();
    const gradeCurrIds = new Set(gradeSubjects.map(s => Number(s.id)));
    const indexedCount = entries.concat(customEntries).filter(it => !BUILTIN_CURRICULUM_IDS.has(Number(it.currId)) || gradeCurrIds.has(Number(it.currId))).length;
    const allReady = isEverythingIndexed();
    const suggestions = QUICK_SUGGESTIONS_BY_GRADE[gId] || QUICK_SUGGESTIONS_BY_GRADE.g8;

    if (statusEl) {
      statusEl.innerHTML = allReady
        ? `<span>✅ الفهرس الشامل لصف ${escapeHtml(gradeLabel)} مكتمل (${indexedCount.toLocaleString('en-US')} عنصراً عبر ${gradeSubjects.length} كتب وبنك الأسئلة).</span>`
        : `<span>⚡ المفهرس حالياً (${escapeHtml(gradeLabel)}): <strong>${indexedCount.toLocaleString('en-US')}</strong> عنصراً • <button type="button" class="search-inline-link" data-action="gs-index-all">تحميل وفهرسة كتب ${escapeHtml(gradeLabel)} الـ ${gradeSubjects.length} الآن</button></span>`;
    }

    const recent = getRecentSearches();
    let html = '';

    if (recent.length > 0) {
      html += `
        <div class="search-idle-section">
          <div class="search-idle-header">
            <span>🕒 عمليات البحث الأخيرة</span>
            <button type="button" class="search-inline-link" data-action="gs-clear-recent">مسح السجل</button>
          </div>
          <div class="search-chips-wrap">
            ${recent.map(term => `
              <button type="button" class="search-suggestion-chip" data-term="${escapeHtml(term)}" data-action="gs-apply-query">
                <span>🔍</span> ${escapeHtml(term)}
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    const tipHtml = gId === 'g5'
      ? `💡 <strong>تلميح ذكي:</strong> ابحث بأي موضوع أو <code>الاختبار القبلي</code> أو رقم الصفحة في كتب الخامس الابتدائي (<code>كتاب التلميذ 79</code>، <code>كتاب التمرينات 23</code>، <code>كتاب النشاط 12</code>، أو <code>ص 79</code>) للانتقال مباشرة إلى <strong>الدرس والحلول النموذجية</strong>.`
      : `💡 <strong>تلميح ذكي:</strong> ابحث بأي موضوع أو فصل أو برقم الصفحة بدقة لكتابَي الإنجليزية (<code>كتاب الطالب 12</code>، <code>كتاب النشاط 12</code>، <code>SB 12</code>، <code>AB 12</code>، أو <code>ص 12</code>) للانتقال مباشرة إلى <strong>الدرس والحلول النموذجية</strong>.`;

    html += `
      <div class="search-idle-section">
        <div class="search-idle-header">
          <span>✨ اقتراحات سريعة لمناهج ${escapeHtml(gradeLabel)}</span>
        </div>
        <div class="search-chips-wrap">
          ${suggestions.map(term => `
            <button type="button" class="search-suggestion-chip" data-term="${escapeHtml(term)}" data-action="gs-apply-query">
              <span>⚡</span> ${escapeHtml(term)}
            </button>
          `).join('')}
        </div>
      </div>
      <div class="search-tip-box">
        ${tipHtml}
      </div>
    `;

    resultsEl.innerHTML = html;
    currentResults = [];
    selectedResultIndex = -1;
  }

  function renderSearchUI() {
    const resultsEl = document.getElementById('globalSearchResults');
    const statusEl = document.getElementById('globalSearchStatusBar');
    if (!resultsEl) return;

    const trimmed = currentQuery.trim();
    const pageInfo = trimmed ? parseSearchPageQuery(trimmed) : null;
    syncEnglishBookBar(pageInfo);

    if (!trimmed) {
      renderIdleState(resultsEl, statusEl);
      return;
    }

    const { items, counts } = scoreAndFilter(trimmed);
    currentResults = items;
    renderTypeFilterPills(counts);

    if (statusEl) {
      const activeCurrId = Number((typeof appData !== 'undefined' && appData && appData.currentCurriculumId) || 3);
      const activeIsEn = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(activeCurrId) : (activeCurrId === 3);
      const enQuickFilter = (currentSubjectFilter === 'all' && activeIsEn)
        ? ` • <button type="button" class="search-inline-link" data-action="gs-subject-filter-btn" data-arg="${activeCurrId}">📘 حصر النتائج في الإنجليزية فقط</button>`
        : '';
      if (isBatchLoading) {
        statusEl.innerHTML = `<span>⏳ جارٍ استكمال فهرسة بقية المواد... النتائج المعروضة حتى الآن: <strong>${items.length}</strong>${enQuickFilter}</span>`;
      } else {
        const shownNote = counts.all > MAX_RESULTS ? ` (يُعرض أفضل ${MAX_RESULTS})` : '';
        statusEl.innerHTML = `<span>🎯 تم العثور على <strong>${counts.all}</strong> نتيجة مطابقة${shownNote}${enQuickFilter}</span>`;
      }
    }

    if (items.length === 0) {
      selectedResultIndex = -1;
      resultsEl.innerHTML = `
        <div class="search-empty-state">
          <div style="font-size: 2rem; margin-bottom: 0.4rem;">🔎</div>
          <div style="font-weight: 800; color: var(--slate-800); margin-bottom: 0.25rem;">لم يُعثر على نتائج مطابقة لـ «${escapeHtml(trimmed)}»</div>
          <div style="font-size: 0.8rem; color: var(--slate-500);">جرّب كلمات أقصر أو اختر «كافة المواد الدراسية» من القائمة.</div>
        </div>
      `;
      return;
    }

    if (selectedResultIndex < 0 || selectedResultIndex >= items.length) {
      selectedResultIndex = 0;
    }

    const fmtRange = (arr) => (typeof formatPageRangeBadge === 'function')
      ? formatPageRangeBadge(arr)
      : (Array.isArray(arr) ? arr.join(', ') : '');

    resultsEl.innerHTML = items.map((item, idx) => {
      const subj = SUBJECT_META[item.currId] || { label: 'منهج', icon: '📚', color: '#4338ca', bg: '#eef2ff' };
      const tMeta = TYPE_META[item.type] || TYPE_META.lesson;
      const snippet = buildSnippet(item.body, trimmed);
      const isSelected = idx === selectedResultIndex;

      let pageBadgesHtml = '';
      const badgeHasDual = (typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(item.currId) : (item.currId === 3);
      const badgeIsEn = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(item.currId) : (item.currId === 3);
      if (badgeHasDual && item.type === 'lesson') {
        if (item.bookType === 'activity' && item.abPages && item.abPages.length > 0) {
          pageBadgesHtml = `<span class="search-page-badge ab">📝 ${badgeIsEn ? 'كتاب النشاط' : 'كتاب التمرينات'} ص ${escapeHtml(fmtRange(item.abPages))}</span>`;
        } else if (item.sbPages && item.sbPages.length > 0) {
          pageBadgesHtml = `<span class="search-page-badge sb">📖 ${badgeIsEn ? 'كتاب الطالب' : 'كتاب التلميذ'} ص ${escapeHtml(fmtRange(item.sbPages))}</span>`;
        }
      } else if (badgeHasDual && item.type === 'chapter') {
        const sbTxt = (item.sbPages && item.sbPages.length) ? `<span class="search-page-badge sb">📖 ${badgeIsEn ? 'الطالب' : 'التلميذ'} ص ${escapeHtml(fmtRange(item.sbPages))}</span>` : '';
        const abTxt = (item.abPages && item.abPages.length) ? `<span class="search-page-badge ab">📝 ${badgeIsEn ? 'النشاط' : 'التمرينات'} ص ${escapeHtml(fmtRange(item.abPages))}</span>` : '';
        pageBadgesHtml = `${sbTxt}${abTxt}`;
      } else if ((item.type === 'lesson' || item.type === 'chapter') && item.sbPages && item.sbPages.length > 0) {
        pageBadgesHtml = `<span class="search-page-badge sb">📄 ص ${escapeHtml(fmtRange(item.sbPages))}</span>`;
      }

      return `
        <button type="button"
          class="search-result-item ${isSelected ? 'is-selected' : ''}"
          role="option"
          aria-selected="${isSelected ? 'true' : 'false'}"
          data-type="${escapeHtml(item.type)}"
          data-result-idx="${idx}"
          data-action="gs-open-result" data-arg="${idx}">
          <div class="search-result-top">
            <div class="search-result-badges">
              <span class="search-subj-badge" style="background: ${subj.bg}; color: ${subj.color}; border-color: ${subj.color}33;">
                ${subj.icon} ${escapeHtml(subj.label)}
              </span>
              <span class="search-type-badge ${tMeta.cls}">
                ${tMeta.icon} ${tMeta.label}
              </span>
              ${pageBadgesHtml}
            </div>
            <span class="search-result-action-hint">فتح ⏎</span>
          </div>
          <div class="search-result-title">${(typeof isScientificFormulaCurriculum === 'function' ? isScientificFormulaCurriculum(item.currId) : (item.currId === 7 || item.currId === 8 || item.currId === 10 || item.currId === 11)) && typeof formatPhysicsMath === 'function' ? formatPhysicsMath(highlightMatches(item.title, trimmed)) : highlightMatches(item.title, trimmed)}</div>
          ${item.subtitle ? `<div class="search-result-sub">${(typeof isScientificFormulaCurriculum === 'function' ? isScientificFormulaCurriculum(item.currId) : (item.currId === 7 || item.currId === 8 || item.currId === 10 || item.currId === 11)) && typeof formatPhysicsMath === 'function' ? formatPhysicsMath(highlightMatches(item.subtitle, trimmed)) : highlightMatches(item.subtitle, trimmed)}</div>` : ''}
          ${snippet ? `<div class="search-result-snippet">${(typeof isScientificFormulaCurriculum === 'function' ? isScientificFormulaCurriculum(item.currId) : (item.currId === 7 || item.currId === 8 || item.currId === 10 || item.currId === 11)) && typeof formatPhysicsMath === 'function' ? formatPhysicsMath(highlightMatches(snippet, trimmed)) : highlightMatches(snippet, trimmed)}</div>` : ''}
        </button>
      `;
    }).join('');
  }

  function runSearch() {
    indexAllLoadedSources();
    renderSearchUI();
    if (currentQuery.trim() && window.A11yManager) {
      A11yManager.announce(`تم تحديث نتائج البحث: ${currentResults.length} نتيجة`);
    }
  }

  function updateSelectionVisual() {
    const resultsEl = document.getElementById('globalSearchResults');
    if (!resultsEl) return;
    const rows = resultsEl.querySelectorAll('.search-result-item');
    rows.forEach((row, idx) => {
      const active = idx === selectedResultIndex;
      row.classList.toggle('is-selected', active);
      row.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active) {
        row.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  async function openResult(idx) {
    const item = currentResults[idx];
    if (!item) return;

    saveRecentSearch(currentQuery);
    closeModal();

    if (item.type === 'chapter') {
      window._pendingSearchHighlight = null;
      if (typeof onCurriculumSelectChange === 'function') {
        onCurriculumSelectChange(item.currId, true);
      } else {
        appData.currentCurriculumId = item.currId;
      }
      appData.currentLessonId = item.firstLessonId || null;
      saveData();
      if (window.NavManager && !window.NavManager.isApplyingRoute) {
        window.NavManager.navigate({ view: 'study', subjectId: item.currId }, { force: true, skipScroll: true });
      } else {
        switchTab('study', { skipScroll: true });
      }
      return;
    }

    if (item.type === 'lesson') {
      const pInfo = parseSearchPageQuery(currentQuery);
      window._pendingSearchHighlight = {
        lessonId: item.lessonId,
        chunkIdx: item.chunkIdx || 0,
        bookType: item.bookType || 'student',
        targetPage: (pInfo && pInfo.pageNum) ? pInfo.pageNum : (item.page ? Number(item.page) : null),
        query: currentQuery.trim()
      };
      if (typeof onCurriculumSelectChange === 'function') {
        onCurriculumSelectChange(item.currId, true);
      } else {
        appData.currentCurriculumId = item.currId;
      }
      appData.currentLessonId = item.lessonId;
      saveData();
      if (window.NavManager && !window.NavManager.isApplyingRoute) {
        window.NavManager.navigate({ view: 'study', subjectId: item.currId }, { force: true, skipScroll: true });
      } else {
        switchTab('study', { skipScroll: true });
      }
      return;
    }

    if (item.type === 'rule') {
      const searchQ = item.ruleTitle || item.title || '';
      if (window.NavManager && !window.NavManager.isApplyingRoute) {
        await window.NavManager.navigate(
          { view: 'grammar', mode: item.grammarMode },
          { force: true, skipScroll: true, initialSearch: searchQ, currId: item.currId || null }
        );
      } else {
        switchTab('grammar', { preserveGrammarSearch: true, skipGrammarRender: true, skipNavSync: true });
        if (typeof setGrammarSubjectMode === 'function') {
          await setGrammarSubjectMode(item.grammarMode, { skipNavSync: true, initialSearch: searchQ, currId: item.currId || null });
        }
      }
      return;
    }

    if (item.type === 'diagram') {
      if (typeof openDiagramViewerModal === 'function') {
        await openDiagramViewerModal(item.diagramSubject, item.diagramId);
      }
      return;
    }

    if (item.type === 'quiz') {
      if (typeof startChapterQuiz === 'function') {
        await startChapterQuiz(item.currId, item.chapterId);
        if (item.questionId && typeof jumpToQuizQuestion === 'function') {
          requestAnimationFrame(() => jumpToQuizQuestion(item.questionId));
        }
      }
    }
  }

  function resetForGrade(gradeId = null) {
    const gId = gradeId ? String(gradeId).trim() : getActiveGradeId();
    lastBoundGradeId = gId;
    currentSubjectFilter = 'all';
    currentEnglishBookFilter = 'all';
    selectedResultIndex = -1;
    currentResults = [];
    if (typeof populateSubjectDerivedUI === 'function') populateSubjectDerivedUI(gId);
    const subjSel = document.getElementById('globalSearchSubjectSelect');
    if (subjSel) subjSel.value = 'all';
    syncEnglishBookBar();
    const modal = document.getElementById('globalSearchModal');
    if (modal && !modal.classList.contains('hidden')) {
      renderSearchUI();
    }
  }

  function openModal(initialQuery = null) {
    const modal = document.getElementById('globalSearchModal');
    if (!modal) return;
    const activeGId = getActiveGradeId();
    if (lastBoundGradeId !== activeGId) {
      resetForGrade(activeGId);
    } else if (typeof populateSubjectDerivedUI === 'function') {
      populateSubjectDerivedUI(activeGId);
    }
    indexAllLoadedSources();

    const input = document.getElementById('globalSearchInput');
    const clearBtn = document.getElementById('globalSearchClearBtn');
    const subjSel = document.getElementById('globalSearchSubjectSelect');

    if (currentSubjectFilter !== 'all' && BUILTIN_CURRICULUM_IDS.has(Number(currentSubjectFilter)) && !getActiveGradeCurrIds().has(Number(currentSubjectFilter))) {
      currentSubjectFilter = 'all';
      currentEnglishBookFilter = 'all';
    }
    if (subjSel) subjSel.value = currentSubjectFilter;
    if (typeof initialQuery === 'string') {
      currentQuery = initialQuery;
    }
    if (input) input.value = currentQuery;
    if (clearBtn) clearBtn.classList.toggle('hidden', !currentQuery);

    renderSearchUI();
    modal.classList.remove('hidden');

    if (currentQuery.trim().length >= 1) {
      ensureScopeLoaded(false);
    }

    if (input) {
      requestAnimationFrame(() => {
        input.focus({ preventScroll: true });
        if (input.value) input.select();
      });
    }
  }

  function closeModal() {
    const modal = document.getElementById('globalSearchModal');
    if (modal) modal.classList.add('hidden');
  }

  function onInputChange(val) {
    currentQuery = String(val || '');
    selectedResultIndex = 0;
    const clearBtn = document.getElementById('globalSearchClearBtn');
    if (clearBtn) clearBtn.classList.toggle('hidden', !currentQuery);

    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      runSearch();
      if (currentQuery.trim().length >= 1) {
        ensureScopeLoaded(false);
      }
    }, 140);
  }

  function clearInput() {
    currentQuery = '';
    selectedResultIndex = -1;
    const input = document.getElementById('globalSearchInput');
    const clearBtn = document.getElementById('globalSearchClearBtn');
    if (input) {
      input.value = '';
      input.focus();
    }
    if (clearBtn) clearBtn.classList.add('hidden');
    runSearch();
  }

  function applyQuery(q) {
    currentQuery = String(q || '');
    selectedResultIndex = 0;
    const input = document.getElementById('globalSearchInput');
    const clearBtn = document.getElementById('globalSearchClearBtn');
    if (input) {
      input.value = currentQuery;
      input.focus();
    }
    if (clearBtn) clearBtn.classList.toggle('hidden', !currentQuery);
    runSearch();
    ensureScopeLoaded(false);
  }

  function setSubjectFilter(val) {
    currentSubjectFilter = val || 'all';
    const subjId = currentSubjectFilter === 'all' ? null : Number(currentSubjectFilter);
    const hasDual = subjId !== null && ((typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(subjId) : subjId === 3);
    if (!hasDual) {
      currentEnglishBookFilter = 'all';
    }
    selectedResultIndex = 0;
    const subjSel = document.getElementById('globalSearchSubjectSelect');
    if (subjSel && subjSel.value !== currentSubjectFilter) {
      subjSel.value = currentSubjectFilter;
    }
    syncEnglishBookBar();
    runSearch();
    if (currentQuery.trim().length >= 1) {
      ensureScopeLoaded(false);
    }
  }

  function setEnglishBookFilter(mode) {
    currentEnglishBookFilter = (mode === 'student' || mode === 'activity') ? mode : 'all';
    selectedResultIndex = 0;
    syncEnglishBookBar(parseSearchPageQuery(currentQuery));
    runSearch();
  }

  function setTypeFilter(typeKey) {
    currentTypeFilter = typeKey || 'all';
    selectedResultIndex = 0;
    runSearch();
  }

  function indexAllNow() {
    return ensureScopeLoaded(true);
  }

  function handleModalKeydown(e) {
    const modal = document.getElementById('globalSearchModal');
    if (!modal || modal.classList.contains('hidden')) return;

    if (e.key === 'ArrowDown') {
      if (currentResults.length === 0) return;
      e.preventDefault();
      selectedResultIndex = (selectedResultIndex + 1) % currentResults.length;
      updateSelectionVisual();
    } else if (e.key === 'ArrowUp') {
      if (currentResults.length === 0) return;
      e.preventDefault();
      selectedResultIndex = (selectedResultIndex - 1 + currentResults.length) % currentResults.length;
      updateSelectionVisual();
    } else if (e.key === 'Enter') {
      const activeEl = document.activeElement;
      const isInput = activeEl && activeEl.id === 'globalSearchInput';
      if (isInput && currentResults.length > 0 && selectedResultIndex >= 0) {
        e.preventDefault();
        openResult(selectedResultIndex);
      }
    }
  }

  function init() {
    if (initialized) return;
    initialized = true;
    const modal = document.getElementById('globalSearchModal');
    if (modal) {
      modal.addEventListener('keydown', handleModalKeydown);
    }
  }

  return {
    init,
    openModal,
    closeModal,
    onInputChange,
    clearInput,
    applyQuery,
    setSubjectFilter,
    setEnglishBookFilter,
    setTypeFilter,
    indexAllNow,
    clearRecent: clearRecentSearches,
    openResult,
    runSearch,
    resetForGrade
  };
})();

function openGlobalSearchModal(initialQuery = null) {
  window.GlobalSearch.openModal(initialQuery);
}

function closeGlobalSearchModal() {
  window.GlobalSearch.closeModal();
}
