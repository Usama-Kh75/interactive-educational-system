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
  let currentNearestSuggestion = null;
  let currentPageStatus = null;
  let selectedResultIndex = -1;
  let searchDebounceTimer = null;
  let isBatchLoading = false;
  let loadGeneration = 0;
  let inFlightKey = null;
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

  function resolveEntryGradeId(currId) {
    if (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.getGradeIdForCurr === 'function') {
      return SubjectRegistry.getGradeIdForCurr(Number(currId));
    }
    return getActiveGradeId();
  }

  function createLessonEntry(currId, chap, les, ch, chunkIdx, lessonPageMeta = {}) {
    const cId = Number(currId);
    const hasDualBook = (typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(cId) : (cId === 3);
    const labels = (typeof getBookLabelsForCurriculum === 'function')
      ? getBookLabelsForCurriculum(cId)
      : {
          hasDual: hasDualBook,
          isEnglish: cId === 3,
          studentShort: hasDualBook ? 'كتاب الطالب' : 'الكتاب',
          activityShort: hasDualBook ? 'كتاب النشاط' : ''
        };
    const ckInfo = (typeof extractChunkBookPages === 'function')
      ? extractChunkBookPages(cId, ch, les, { abChunksCount: lessonPageMeta.abChunksCount })
      : {
          bookType: (hasDualBook && ch && (ch.is_activity_book || ch.activity_book)) ? 'activity' : 'student',
          isActivity: Boolean(hasDualBook && ch && (ch.is_activity_book || ch.activity_book)),
          pages: ch && (ch.page || ch.page_number) ? [Number(ch.page || ch.page_number)] : [],
          sbPages: [],
          abPages: [],
          primaryPage: ch && (ch.page || ch.page_number) ? Number(ch.page || ch.page_number) : null,
          hasExplicitPages: Boolean(ch && Array.isArray(ch.pages) && ch.pages.length > 0)
        };
    const isActivity = ckInfo.isActivity;
    const sbPages = ckInfo.sbPages || (isActivity ? [] : (ckInfo.pages || []));
    const abPages = ckInfo.abPages || (isActivity ? (ckInfo.pages || []) : []);
    const lesAbPages = Array.isArray(lessonPageMeta.abPages) ? lessonPageMeta.abPages : [];
    const lesSbPages = Array.isArray(lessonPageMeta.sbPages) ? lessonPageMeta.sbPages : [];
    const page = ckInfo.primaryPage || null;
    const title = les.title || chap.title || 'درس';
    const subtitleParts = [chap.title || ''];
    if (ch && ch.heading && ch.heading !== title) subtitleParts.push(ch.heading);

    const fmtRange = (arr) => (typeof formatPageRangeBadge === 'function')
      ? formatPageRangeBadge(arr)
      : arr.join(', ');

    if (hasDualBook) {
      if (isActivity && abPages.length > 0) {
        const abTag = labels.isEnglish ? 'كتاب النشاط (AB)' : labels.activityShort;
        subtitleParts.push(`${abTag} ص ${fmtRange(abPages)}`);
      } else if (!isActivity && sbPages.length > 0) {
        const sbTag = labels.isEnglish ? 'كتاب الطالب (SB)' : labels.studentShort;
        subtitleParts.push(`${sbTag} ص ${fmtRange(sbPages)}`);
        if (lesAbPages.length > 0) {
          subtitleParts.push(`مرفق ${labels.isEnglish ? 'AB' : labels.activityCompact} ص ${fmtRange(lesAbPages)}`);
        }
      }
    } else if (sbPages.length > 0) {
      subtitleParts.push(`ص ${fmtRange(sbPages)}`);
    }

    const subtitle = subtitleParts.filter(Boolean).join(' • ');
    const body = ch ? extractChunkPlainText(ch) : stripHtml(les.summary || '');
    const pageSearchTokens = [
      ...sbPages.map(p => `ص ${p} صفحة ${p} sb ${p} sb${p} كتاب الطالب ${p} الطالب ${p} طالب ${p} كتاب التلميذ ${p} التلميذ ${p} تلميذ ${p} student book ${p}`),
      ...abPages.map(p => `ص ${p} صفحة ${p} نشاط ${p} كراس ${p} كراس النشاط ${p} كتاب النشاط ${p} التمرينات ${p} تمرينات ${p} كتاب التمرينات ${p} ab ${p} ab${p} activity book ${p}`)
    ].join(' ');

    return {
      type: 'lesson',
      gradeId: resolveEntryGradeId(cId),
      currId: cId,
      chapterId: chap.id,
      lessonId: les.id,
      chunkIdx: Number.isInteger(chunkIdx) ? chunkIdx : 0,
      chunkId: (ch && ch.id !== undefined && ch.id !== null) ? ch.id : null,
      isFirstChunk: chunkIdx === 0,
      bookType: ckInfo.bookType,
      page,
      sbPages,
      abPages,
      hasExplicitPages: Boolean(ckInfo.hasExplicitPages),
      lessonHasExplicitPages: Boolean(lessonPageMeta.hasExplicitPages),
      lessonSbPages: lesSbPages,
      lessonAbPages: lesAbPages,
      relatedAbPages: (hasDualBook && !isActivity) ? lesAbPages : [],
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
    const hasDualBook = (typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(cId) : (cId === 3);
    const labels = (typeof getBookLabelsForCurriculum === 'function')
      ? getBookLabelsForCurriculum(cId)
      : { isEnglish: cId === 3, studentShort: 'كتاب الطالب', activityShort: 'كتاب النشاط' };
    const fmtRange = (arr) => (typeof formatPageRangeBadge === 'function')
      ? formatPageRangeBadge(arr)
      : arr.join(', ');
    const gradeId = resolveEntryGradeId(cId);
    const list = [];

    chapters.forEach(chap => {
      const lessons = Array.isArray(chap.lessons) ? chap.lessons : [];
      if (lessons.length > 0) {
        const chapPages = (typeof extractChapterBookPages === 'function')
          ? extractChapterBookPages(cId, chap)
          : { sbPages: [], abPages: [], sbMin: null, sbMax: null, abMin: null, abMax: null, hasExplicitPages: false };
        const lessonTitles = [];
        const lessonRefs = [];

        lessons.forEach(l => {
          if (l.title) lessonTitles.push(l.title);
          const lp = (typeof extractLessonBookPages === 'function')
            ? extractLessonBookPages(cId, l)
            : { sbPages: [], abPages: [], abChunksCount: 0, hasExplicitPages: false };
          const chunks = Array.isArray(l.chunks) ? l.chunks : [];
          const chunkRefs = chunks.map((ck, ckIdx) => {
            const ckp = (typeof extractChunkBookPages === 'function')
              ? extractChunkBookPages(cId, ck, l, { abChunksCount: lp.abChunksCount })
              : { bookType: 'student', pages: [], hasExplicitPages: false };
            return {
              chunkIdx: ckIdx,
              chunkId: (ck && ck.id !== undefined && ck.id !== null) ? ck.id : null,
              bookType: ckp.bookType,
              pages: ckp.pages,
              hasExplicitPages: Boolean(ckp.hasExplicitPages)
            };
          });
          lessonRefs.push({
            lessonId: l.id,
            sbPages: lp.sbPages,
            abPages: lp.abPages,
            hasExplicitPages: Boolean(lp.hasExplicitPages),
            chunks: chunkRefs
          });
        });

        const sbSorted = chapPages.sbPages || [];
        const abSorted = chapPages.abPages || [];
        const subParts = [`${lessons.length} دروس`];
        if (sbSorted.length > 0) {
          const range = fmtRange(sbSorted);
          subParts.push(hasDualBook ? `${labels.studentShort} ص ${range}` : `ص ${range}`);
        }
        if (hasDualBook && abSorted.length > 0) {
          const abRange = fmtRange(abSorted);
          subParts.push(`${labels.activityShort} ص ${abRange}`);
        }
        const chapTitle = chap.title || 'فصل دراسي';
        const chapBody = lessonTitles.join(' • ');
        list.push({
          type: 'chapter',
          gradeId,
          currId: cId,
          chapterId: chap.id,
          firstLessonId: lessons[0].id,
          lessonRefs,
          sbPages: sbSorted,
          sbMinPage: chapPages.sbMin || null,
          sbMaxPage: chapPages.sbMax || null,
          abPages: abSorted,
          abMinPage: chapPages.abMin || null,
          abMaxPage: chapPages.abMax || null,
          hasExplicitPages: Boolean(chapPages.hasExplicitPages),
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
        const lessonPageMeta = (typeof extractLessonBookPages === 'function')
          ? extractLessonBookPages(cId, les)
          : { sbPages: [], abPages: [], sbMin: null, sbMax: null, abMin: null, abMax: null, abChunksCount: 0, hasExplicitPages: false };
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
    const myGrade = getActiveGradeId();
    const scopeVal = forceAll ? 'all' : currentSubjectFilter;
    const reqKey = `${myGrade}:${scopeVal}:${currentTypeFilter}`;
    if (isBatchLoading && inFlightKey === reqKey) return;

    const finishLoad = (gen) => {
      if (gen !== loadGeneration) return;
      isBatchLoading = false;
      inFlightKey = null;
      updateProgressBar(1, 1, '');
      if (getActiveGradeId() !== myGrade) return;
      indexAllLoadedSources();
      runSearch();
    };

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
      const myGen = ++loadGeneration;
      inFlightKey = reqKey;
      isBatchLoading = true;
      updateProgressBar(0, tasks.length, 'بيانات المادة المختارة');
      try {
        await Promise.all(tasks);
      } catch (err) {
        console.warn('[GlobalSearch] Scope load failed:', err);
      } finally {
        finishLoad(myGen);
      }
      return;
    }

    if (isEverythingIndexed()) return;
    const myGen = ++loadGeneration;
    inFlightKey = reqKey;
    isBatchLoading = true;
    try {
      await CurriculumLoader.ensureAllSearchAssets({
        includeQuizzes: true,
        includeDiagrams: true,
        gradeId: myGrade,
        onProgress: (done, total, label) => {
          if (myGen !== loadGeneration || getActiveGradeId() !== myGrade) return;
          updateProgressBar(done, total, label);
        }
      });
    } catch (err) {
      console.warn('[GlobalSearch] Full index load failed:', err);
    } finally {
      finishLoad(myGen);
    }
  }

  function parseSearchPageQuery(query, overrideBookPref = null) {
    const subjId = currentSubjectFilter === 'all' ? null : Number(currentSubjectFilter);
    const subjHasDual = subjId !== null && typeof hasActivityBookCurriculum === 'function' && hasActivityBookCurriculum(subjId);
    const prefBook = overrideBookPref !== null
      ? overrideBookPref
      : (subjHasDual ? currentEnglishBookFilter : 'all');
    if (typeof parseBookPageSearchQuery === 'function') {
      return parseBookPageSearchQuery(query, subjId, prefBook);
    }
    return null;
  }

  function syncBookFilterFromExplicitQuery(pageInfo) {
    if (!pageInfo || !pageInfo.explicitBook) return;
    const subjId = currentSubjectFilter === 'all' ? null : Number(currentSubjectFilter);
    const subjHasDual = subjId !== null && ((typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(subjId) : subjId === 3);
    if (!subjHasDual) return;
    if ((pageInfo.bookType === 'student' || pageInfo.bookType === 'activity') && currentEnglishBookFilter !== pageInfo.bookType) {
      currentEnglishBookFilter = pageInfo.bookType;
    }
  }

  function syncEnglishBookBar(pageInfo = null) {
    const bar = document.getElementById('globalSearchEnglishBookBar');
    if (!bar) return;
    const subjId = currentSubjectFilter === 'all' ? null : Number(currentSubjectFilter);
    const shouldShow = subjId !== null && ((typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(subjId) : subjId === 3);
    const labels = (shouldShow && typeof getBookLabelsForCurriculum === 'function')
      ? getBookLabelsForCurriculum(subjId)
      : { isEnglish: subjId === 3, studentShort: 'كتاب الطالب', activityShort: 'كتاب النشاط', barLabel: '📘 كتب الإنجليزية:' };
    if (shouldShow && pageInfo) {
      syncBookFilterFromExplicitQuery(pageInfo);
    }
    bar.classList.toggle('hidden', !shouldShow);
    if (shouldShow) {
      const barLabelText = labels.barLabel || (labels.isEnglish ? '📘 كتب الإنجليزية:' : '📚 كتب المادة:');
      bar.setAttribute('aria-label', `تصفية ${barLabelText.replace(/[:]/g, '').trim()} في البحث`);
      const labelEl = bar.querySelector('.global-search-en-bar-label');
      if (labelEl) labelEl.innerText = barLabelText;
      const sbBtn = bar.querySelector('.global-search-en-btn[data-en-book="student"]');
      const abBtn = bar.querySelector('.global-search-en-btn[data-en-book="activity"]');
      if (sbBtn) sbBtn.innerText = `📖 ${labels.studentShort}`;
      if (abBtn) abBtn.innerText = `📝 ${labels.activityShort}`;
    }
    bar.querySelectorAll('.global-search-en-btn').forEach(btn => {
      const mode = btn.getAttribute('data-en-book');
      const isActive = mode === currentEnglishBookFilter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  function getMaxBoundForScope(subjFilter, bookType) {
    if (typeof getCurriculumPageBounds !== 'function') return null;
    if (subjFilter !== null) {
      return getCurriculumPageBounds(subjFilter, bookType);
    }
    const subjects = getActiveGradeSubjects().filter(s => {
      if (bookType === 'activity') {
        return typeof hasActivityBookCurriculum === 'function' && hasActivityBookCurriculum(s.id);
      }
      return true;
    });
    if (subjects.length === 0) return 0;
    let maxFound = 0;
    for (const s of subjects) {
      const b = getCurriculumPageBounds(s.id, bookType);
      if (b && b > maxFound) maxFound = b;
    }
    return maxFound > 0 ? maxFound : null;
  }

  function resolveChapterMatchedLesson(chapItem, pageNum, bookType) {
    const refs = Array.isArray(chapItem.lessonRefs) ? chapItem.lessonRefs : [];
    const checkBook = (ckBook) => bookType === 'all' || ckBook === bookType;
    // 1. Exact chunk membership
    for (const ref of refs) {
      for (const ck of (ref.chunks || [])) {
        if (!checkBook(ck.bookType)) continue;
        if (Array.isArray(ck.pages) && ck.pages.includes(pageNum)) {
          return {
            matchedLessonId: ref.lessonId,
            matchedChunkIdx: ck.chunkIdx,
            matchedChunkId: ck.chunkId,
            matchedBookType: ck.bookType
          };
        }
      }
    }
    // 2. Exact lesson membership (e.g. lesson.activity_book_pages without matching chunk)
    for (const ref of refs) {
      const targetPages = bookType === 'activity'
        ? (ref.abPages || [])
        : (bookType === 'student' ? (ref.sbPages || []) : [...(ref.sbPages || []), ...(ref.abPages || [])]);
      if (targetPages.includes(pageNum)) {
        const preferredBook = (bookType === 'all')
          ? ((ref.sbPages || []).includes(pageNum) ? 'student' : 'activity')
          : bookType;
        return {
          matchedLessonId: ref.lessonId,
          matchedChunkIdx: 0,
          matchedChunkId: null,
          matchedBookType: preferredBook
        };
      }
    }
    // 3. Legacy inferred range (only when lesson has no explicit pages array)
    if (typeof isPageInInferredRange === 'function') {
      for (const ref of refs) {
        if (ref.hasExplicitPages) continue;
        const candidates = bookType === 'activity'
          ? [['activity', ref.abPages || []]]
          : (bookType === 'student' ? [['student', ref.sbPages || []]] : [['student', ref.sbPages || []], ['activity', ref.abPages || []]]);
        for (const [bk, arr] of candidates) {
          if (isPageInInferredRange(arr, pageNum, 4)) {
            return {
              matchedLessonId: ref.lessonId,
              matchedChunkIdx: 0,
              matchedChunkId: null,
              matchedBookType: bk
            };
          }
        }
      }
    }
    return {
      matchedLessonId: chapItem.firstLessonId,
      matchedChunkIdx: 0,
      matchedChunkId: null,
      matchedBookType: bookType === 'activity' ? 'activity' : 'student'
    };
  }

  function findNearestLessonFallback(pageNum, bookType, subjFilter, activeCurrId, pool) {
    const gradeCurrIds = getActiveGradeCurrIds();
    // لا نختار أول مادة ذات كتابين تلقائياً عندما يكون النطاق «الكل»
    if (subjFilter === null) {
      if (!gradeCurrIds.has(activeCurrId)) return null;
      const activeHasDual = (typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(activeCurrId) : (activeCurrId === 3);
      if (bookType === 'activity' && !activeHasDual) return null;
    }
    const targetCurr = subjFilter !== null ? subjFilter : activeCurrId;
    if (!gradeCurrIds.has(targetCurr)) return null;

    const targetHasDual = (typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(targetCurr) : (targetCurr === 3);
    if (bookType === 'activity' && !targetHasDual) return null;

    const maxBound = (typeof getCurriculumPageBounds === 'function') ? getCurriculumPageBounds(targetCurr, bookType) : null;
    if (maxBound !== null && (maxBound === 0 || pageNum > maxBound)) return null;

    const candidates = pool.filter(it => {
      if (it.type !== 'lesson' || it.currId !== targetCurr) return false;
      if (bookType === 'activity') return it.bookType === 'activity' && Array.isArray(it.abPages) && it.abPages.length > 0;
      if (bookType === 'student') return it.bookType !== 'activity' && Array.isArray(it.sbPages) && it.sbPages.length > 0;
      return ((it.sbPages && it.sbPages.length > 0) || (it.abPages && it.abPages.length > 0));
    });
    if (candidates.length === 0) return null;

    let best = null;
    let bestDist = Infinity;
    let bestPage = null;
    for (const c of candidates) {
      const pgs = bookType === 'activity'
        ? c.abPages
        : (bookType === 'student' ? c.sbPages : (c.bookType === 'activity' ? c.abPages : c.sbPages));
      for (let i = 0; i < pgs.length; i++) {
        const dist = Math.abs(pgs[i] - pageNum);
        if (dist < bestDist) {
          bestDist = dist;
          best = c;
          bestPage = pgs[i];
        }
      }
    }
    if (!best) return null;
    return {
      ...best,
      isNearestSuggestion: true,
      matchedPage: bestPage,
      matchKind: 'nearest-suggestion',
      querySnapshot: String(currentQuery || '').trim(),
      subtitle: `${best.subtitle} • اقتراح قريب لرقم (${pageNum})`
    };
  }

  function scoreAndFilter(query) {
    const trimmedQuery = String(query || '').trim();
    const normQ = normalizeArabicSearchText(trimmedQuery);
    if (!normQ) {
      return {
        items: [],
        counts: { all: 0, chapter: 0, lesson: 0, rule: 0, diagram: 0, quiz: 0 },
        nearestSuggestion: null,
        pageStatus: null
      };
    }
    const tokens = normQ.split(' ').filter(Boolean);
    const activeGradeId = getActiveGradeId();
    const activeGradeCurrIds = getActiveGradeCurrIds();
    const activeCurrId = Number((typeof appData !== 'undefined' && appData && appData.currentCurriculumId) || [...activeGradeCurrIds][0] || 3);
    const subjFilter = currentSubjectFilter === 'all' ? null : Number(currentSubjectFilter);
    const pageInfo = parseSearchPageQuery(trimmedQuery);
    const counts = { all: 0, chapter: 0, lesson: 0, rule: 0, diagram: 0, quiz: 0 };

    if (pageInfo) {
      syncBookFilterFromExplicitQuery(pageInfo);
      const effectiveBook = pageInfo.bookType || 'all';
      const skipOutOfRangeForCustom = subjFilter === null && customEntries.length > 0;
      const maxBound = skipOutOfRangeForCustom ? null : getMaxBoundForScope(subjFilter, effectiveBook);
      if (maxBound !== null && maxBound > 0 && pageInfo.pageNum > maxBound) {
        const subjMeta = subjFilter !== null ? SUBJECT_META[subjFilter] : null;
        const labels = subjFilter !== null && typeof getBookLabelsForCurriculum === 'function'
          ? getBookLabelsForCurriculum(subjFilter)
          : null;
        const bookLabel = effectiveBook === 'activity'
          ? (labels && labels.activityShort ? labels.activityShort : 'كتاب النشاط / التمرينات')
          : (effectiveBook === 'student'
              ? (labels && labels.studentShort ? labels.studentShort : 'الكتاب')
              : 'الكتاب');
        return {
          items: [],
          counts,
          nearestSuggestion: null,
          pageStatus: {
            kind: 'out-of-range',
            pageNum: pageInfo.pageNum,
            maxPages: maxBound,
            bookType: effectiveBook,
            bookLabel,
            subjectLabel: subjMeta ? subjMeta.label : ''
          }
        };
      }
      if (maxBound === 0 && effectiveBook === 'activity') {
        return {
          items: [],
          counts,
          nearestSuggestion: null,
          pageStatus: {
            kind: 'out-of-range',
            pageNum: pageInfo.pageNum,
            maxPages: 0,
            bookType: 'activity',
            bookLabel: 'كتاب النشاط / التمرينات',
            subjectLabel: subjFilter !== null && SUBJECT_META[subjFilter] ? SUBJECT_META[subjFilter].label : ''
          }
        };
      }
    }

    const pool = entries.concat(customEntries);
    const matchedBySubject = [];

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
      if (pageInfo && pageInfo.bookType === 'activity' && !itemHasDual) continue;

      if (itemHasDual && currentEnglishBookFilter !== 'all' && (item.type === 'lesson' || item.type === 'chapter')) {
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
      let matchedByChapterRangePage = false;
      let resolvedBookType = item.bookType || 'student';

      if (pageInfo) {
        const p = pageInfo.pageNum;
        if (item.type === 'lesson') {
          if (itemHasDual) {
            if (pageInfo.bookType === 'student') {
              matchedByExactPage = item.bookType !== 'activity' && (item.sbPages || []).includes(p);
              matchedByRangePage = !matchedByExactPage && !item.lessonHasExplicitPages && item.bookType !== 'activity' && item.isFirstChunk &&
                typeof isPageInInferredRange === 'function' && isPageInInferredRange(item.lessonSbPages || [], p, 4);
              resolvedBookType = 'student';
            } else if (pageInfo.bookType === 'activity') {
              matchedByExactPage = item.bookType === 'activity' && (item.abPages || []).includes(p);
              matchedByRangePage = !matchedByExactPage && !item.lessonHasExplicitPages && item.bookType === 'activity' &&
                typeof isPageInInferredRange === 'function' && isPageInInferredRange(item.lessonAbPages || [], p, 4);
              resolvedBookType = 'activity';
            } else {
              const hitSb = item.bookType !== 'activity' && (item.sbPages || []).includes(p);
              const hitAb = item.bookType === 'activity' && (item.abPages || []).includes(p);
              matchedByExactPage = hitSb || hitAb;
              if (hitAb) resolvedBookType = 'activity';
              else if (hitSb) resolvedBookType = 'student';
              if (!matchedByExactPage && !item.lessonHasExplicitPages && typeof isPageInInferredRange === 'function') {
                if (item.bookType !== 'activity' && item.isFirstChunk && isPageInInferredRange(item.lessonSbPages || [], p, 4)) {
                  matchedByRangePage = true;
                  resolvedBookType = 'student';
                } else if (item.bookType === 'activity' && isPageInInferredRange(item.lessonAbPages || [], p, 4)) {
                  matchedByRangePage = true;
                  resolvedBookType = 'activity';
                }
              }
            }
          } else if (pageInfo.bookType !== 'activity') {
            matchedByExactPage = (item.sbPages || []).includes(p);
            matchedByRangePage = !matchedByExactPage && !item.lessonHasExplicitPages && item.isFirstChunk &&
              typeof isPageInInferredRange === 'function' && isPageInInferredRange(item.lessonSbPages || [], p, 4);
            resolvedBookType = 'student';
          }
        } else if (item.type === 'chapter') {
          if (itemHasDual) {
            if (pageInfo.bookType === 'student') {
              matchedByChapterPage = (item.sbPages || []).includes(p);
              matchedByChapterRangePage = !matchedByChapterPage && !item.hasExplicitPages &&
                typeof isPageInInferredRange === 'function' && isPageInInferredRange(item.sbPages || [], p, 4);
            } else if (pageInfo.bookType === 'activity') {
              matchedByChapterPage = (item.abPages || []).includes(p);
              matchedByChapterRangePage = !matchedByChapterPage && !item.hasExplicitPages &&
                typeof isPageInInferredRange === 'function' && isPageInInferredRange(item.abPages || [], p, 4);
            } else {
              matchedByChapterPage = (item.sbPages || []).includes(p) || (item.abPages || []).includes(p);
              matchedByChapterRangePage = !matchedByChapterPage && !item.hasExplicitPages &&
                typeof isPageInInferredRange === 'function' && (
                  isPageInInferredRange(item.sbPages || [], p, 4) ||
                  isPageInInferredRange(item.abPages || [], p, 4)
                );
            }
          } else if (pageInfo.bookType !== 'activity') {
            matchedByChapterPage = (item.sbPages || []).includes(p);
            matchedByChapterRangePage = !matchedByChapterPage && !item.hasExplicitPages &&
              typeof isPageInInferredRange === 'function' && isPageInInferredRange(item.sbPages || [], p, 4);
          }
        }
      }

      const matchedByPage = matchedByExactPage || matchedByRangePage || matchedByChapterPage || matchedByChapterRangePage;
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
      if (matchedByExactPage) score += 420;
      else if (matchedByRangePage) score += 180;
      else if (matchedByChapterPage) score += 110;
      else if (matchedByChapterRangePage) score += 60;
      if (!pageInfo && item.type === 'chapter') score += 18;
      if (item.normTitle === normQ) score += 100;
      else if (item.normTitle.includes(normQ)) score += 60;
      else if (tokens.every(tok => item.normTitle.includes(tok))) score += 40;
      if (item.normSub.includes(normQ)) score += 25;
      if (item.currId === activeCurrId) score += (pageInfo ? 45 : 5);

      counts.all++;
      if (counts[item.type] !== undefined) counts[item.type]++;

      if (currentTypeFilter === 'all' || item.type === currentTypeFilter) {
        const snapshot = {
          ...item,
          gradeId: item.gradeId || activeGradeId,
          querySnapshot: trimmedQuery,
          matchedPage: matchedByPage ? pageInfo.pageNum : (item.page ? Number(item.page) : null),
          matchKind: matchedByExactPage
            ? 'exact-page'
            : (matchedByRangePage
                ? 'inferred-range'
                : (matchedByChapterPage
                    ? 'exact-chapter-page'
                    : (matchedByChapterRangePage ? 'inferred-chapter-range' : 'text')))
        };
        if (item.type === 'lesson') {
          snapshot.bookType = resolvedBookType;
        } else if (item.type === 'chapter' && matchedByPage) {
          const chapMatch = resolveChapterMatchedLesson(item, pageInfo.pageNum, pageInfo.bookType || 'all');
          snapshot.matchedLessonId = chapMatch.matchedLessonId;
          snapshot.matchedChunkIdx = chapMatch.matchedChunkIdx;
          snapshot.matchedChunkId = chapMatch.matchedChunkId;
          snapshot.matchedBookType = chapMatch.matchedBookType;
        }
        const spanLen = item.type === 'lesson'
          ? ((resolvedBookType === 'activity' ? item.abPages : item.sbPages) || []).length || 999
          : 9999;
        matchedBySubject.push({ item: snapshot, score, spanLen });
      }
    }

    matchedBySubject.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (pageInfo) {
        if (a.item.type !== b.item.type) {
          if (a.item.type === 'lesson') return -1;
          if (b.item.type === 'lesson') return 1;
        }
        if (a.spanLen !== b.spanLen) return a.spanLen - b.spanLen;
        if (Number(a.item.lessonId || 0) !== Number(b.item.lessonId || 0)) {
          return Number(a.item.lessonId || 0) - Number(b.item.lessonId || 0);
        }
        return Number(a.item.chunkIdx || 0) - Number(b.item.chunkIdx || 0);
      }
      return 0;
    });
    const items = matchedBySubject.slice(0, MAX_RESULTS).map(m => m.item);

    let nearestSuggestion = null;
    let pageStatus = null;
    if (pageInfo && items.length === 0) {
      pageStatus = {
        kind: 'no-exact-match',
        pageNum: pageInfo.pageNum,
        bookType: pageInfo.bookType || 'all'
      };
      if (currentTypeFilter === 'all' || currentTypeFilter === 'lesson') {
        nearestSuggestion = findNearestLessonFallback(pageInfo.pageNum, pageInfo.bookType || 'all', subjFilter, activeCurrId, pool);
      }
    }

    return { items, counts, nearestSuggestion, pageStatus };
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

  function renderResultCardHtml(item, trimmed, opts = {}) {
    const fmtRange = (arr) => (typeof formatPageRangeBadge === 'function')
      ? formatPageRangeBadge(arr)
      : (Array.isArray(arr) ? arr.join(', ') : '');
    const subj = SUBJECT_META[item.currId] || { label: 'منهج', icon: '📚', color: '#4338ca', bg: '#eef2ff' };
    const tMeta = TYPE_META[item.type] || TYPE_META.lesson;
    const snippet = buildSnippet(item.body, trimmed);
    const isSelected = Boolean(opts.isSelected);
    const isSuggestion = Boolean(opts.isSuggestion);

    let pageBadgesHtml = '';
    const badgeHasDual = (typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(item.currId) : (item.currId === 3);
    const labels = (typeof getBookLabelsForCurriculum === 'function')
      ? getBookLabelsForCurriculum(item.currId)
      : { studentShort: 'كتاب الطالب', studentCompact: 'الطالب', activityShort: 'كتاب النشاط', activityCompact: 'النشاط' };
    if (badgeHasDual && item.type === 'lesson') {
      if (item.bookType === 'activity' && item.abPages && item.abPages.length > 0) {
        pageBadgesHtml = `<span class="search-page-badge ab">📝 ${escapeHtml(labels.activityShort)} ص ${escapeHtml(fmtRange(item.abPages))}</span>`;
      } else if (item.sbPages && item.sbPages.length > 0) {
        pageBadgesHtml = `<span class="search-page-badge sb">📖 ${escapeHtml(labels.studentShort)} ص ${escapeHtml(fmtRange(item.sbPages))}</span>`;
      }
    } else if (badgeHasDual && item.type === 'chapter') {
      const sbTxt = (item.sbPages && item.sbPages.length) ? `<span class="search-page-badge sb">📖 ${escapeHtml(labels.studentCompact)} ص ${escapeHtml(fmtRange(item.sbPages))}</span>` : '';
      const abTxt = (item.abPages && item.abPages.length) ? `<span class="search-page-badge ab">📝 ${escapeHtml(labels.activityCompact)} ص ${escapeHtml(fmtRange(item.abPages))}</span>` : '';
      pageBadgesHtml = `${sbTxt}${abTxt}`;
    } else if ((item.type === 'lesson' || item.type === 'chapter') && item.sbPages && item.sbPages.length > 0) {
      pageBadgesHtml = `<span class="search-page-badge sb">📄 ص ${escapeHtml(fmtRange(item.sbPages))}</span>`;
    }

    const actionAttr = isSuggestion
      ? 'data-action="gs-open-suggestion"'
      : `data-result-idx="${opts.idx}" data-action="gs-open-result" data-arg="${opts.idx}"`;
    const isSciFmt = (typeof isScientificFormulaCurriculum === 'function' ? isScientificFormulaCurriculum(item.currId) : (item.currId === 7 || item.currId === 8 || item.currId === 10 || item.currId === 11)) && typeof formatPhysicsMath === 'function';
    const titleHtml = isSciFmt ? formatPhysicsMath(highlightMatches(item.title, trimmed)) : highlightMatches(item.title, trimmed);
    const subHtml = item.subtitle ? (isSciFmt ? formatPhysicsMath(highlightMatches(item.subtitle, trimmed)) : highlightMatches(item.subtitle, trimmed)) : '';
    const snippetHtml = snippet ? (isSciFmt ? formatPhysicsMath(highlightMatches(snippet, trimmed)) : highlightMatches(snippet, trimmed)) : '';

    return `
      <button type="button"
        class="search-result-item ${isSelected ? 'is-selected' : ''} ${isSuggestion ? 'is-nearest-suggestion' : ''}"
        role="option"
        aria-selected="${isSelected ? 'true' : 'false'}"
        data-type="${escapeHtml(item.type)}"
        ${actionAttr}>
        <div class="search-result-top">
          <div class="search-result-badges">
            <span class="search-subj-badge" style="background: ${subj.bg}; color: ${subj.color}; border-color: ${subj.color}33;">
              ${subj.icon} ${escapeHtml(subj.label)}
            </span>
            <span class="search-type-badge ${tMeta.cls}">
              ${isSuggestion ? '🧭 اقتراح قريب' : `${tMeta.icon} ${tMeta.label}`}
            </span>
            ${pageBadgesHtml}
          </div>
          <span class="search-result-action-hint">${isSuggestion ? 'انتقال' : 'فتح ⏎'}</span>
        </div>
        <div class="search-result-title">${titleHtml}</div>
        ${subHtml ? `<div class="search-result-sub">${subHtml}</div>` : ''}
        ${snippetHtml ? `<div class="search-result-snippet">${snippetHtml}</div>` : ''}
      </button>
    `;
  }

  function renderSearchUI() {
    const resultsEl = document.getElementById('globalSearchResults');
    const statusEl = document.getElementById('globalSearchStatusBar');
    if (!resultsEl) return;

    const trimmed = currentQuery.trim();
    const pageInfo = trimmed ? parseSearchPageQuery(trimmed) : null;
    syncEnglishBookBar(pageInfo);

    if (!trimmed) {
      currentNearestSuggestion = null;
      currentPageStatus = null;
      renderIdleState(resultsEl, statusEl);
      return;
    }

    const { items, counts, nearestSuggestion, pageStatus } = scoreAndFilter(trimmed);
    currentResults = items;
    currentNearestSuggestion = nearestSuggestion || null;
    currentPageStatus = pageStatus || null;
    renderTypeFilterPills(counts);

    if (statusEl) {
      const activeCurrId = Number((typeof appData !== 'undefined' && appData && appData.currentCurriculumId) || 3);
      const activeIsEn = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(activeCurrId) : (activeCurrId === 3);
      const enQuickFilter = (currentSubjectFilter === 'all' && activeIsEn)
        ? ` • <button type="button" class="search-inline-link" data-action="gs-subject-filter-btn" data-arg="${activeCurrId}">📘 حصر النتائج في الإنجليزية فقط</button>`
        : '';
      if (isBatchLoading) {
        statusEl.innerHTML = `<span>⏳ جارٍ استكمال فهرسة بقية المواد... النتائج المعروضة حتى الآن: <strong>${items.length}</strong>${enQuickFilter}</span>`;
      } else if (pageStatus && pageStatus.kind === 'out-of-range') {
        statusEl.innerHTML = `<span>⚠️ الصفحة <strong>${pageStatus.pageNum}</strong> خارج نطاق الكتاب المحدد (0 نتيجة مطابقة).</span>`;
      } else {
        const shownNote = counts.all > MAX_RESULTS ? ` (يُعرض أفضل ${MAX_RESULTS})` : '';
        statusEl.innerHTML = `<span>🎯 تم العثور على <strong>${counts.all}</strong> نتيجة مطابقة${shownNote}${enQuickFilter}</span>`;
      }
    }

    const links = pageInfo && ['all', 'lesson', 'chapter'].includes(currentTypeFilter)
      ? getActiveGradeSubjects()
        .filter(s => currentSubjectFilter === 'all' || Number(currentSubjectFilter) === Number(s.id))
        .map(s => bookPageLinks(s.id, pageInfo, SUBJECT_META[s.id].label)).join('')
      : '';
    const scans = links ? `<div class="book-page-links" role="group" aria-label="فتح صورة الصفحة">${links}</div>` : '';

    if (items.length === 0) {
      selectedResultIndex = -1;
      if (pageStatus && pageStatus.kind === 'out-of-range') {
        const rangeTxt = pageStatus.maxPages > 0
          ? `نطاق ${escapeHtml(pageStatus.bookLabel)}${pageStatus.subjectLabel ? ` (${escapeHtml(pageStatus.subjectLabel)})` : ''} هو من 1 إلى ${pageStatus.maxPages}.`
          : `هذا المنهج لا يضم ${escapeHtml(pageStatus.bookLabel)}.`;
        resultsEl.innerHTML = `
          <div class="search-empty-state">
            <div style="font-size: 2rem; margin-bottom: 0.4rem;">📵</div>
            <div style="font-weight: 800; color: var(--slate-800); margin-bottom: 0.25rem;">الصفحة (${pageStatus.pageNum}) خارج نطاق الكتاب</div>
            <div style="font-size: 0.82rem; color: var(--slate-500);">${rangeTxt} لا توجد نتيجة مطابقة.</div>
          </div>
        `;
        return;
      }

      if (pageStatus && pageStatus.kind === 'no-exact-match') {
        const suggestionHtml = nearestSuggestion
          ? `<div class="search-suggestion-box" style="margin-top: 1rem; text-align: right; border-top: 1px dashed var(--slate-300); padding-top: 0.85rem;">
               <div style="font-size: 0.78rem; font-weight: 800; color: var(--slate-600); margin-bottom: 0.45rem;">اقتراح قريب (غير محسوب ضمن نتائج المطابقة):</div>
               ${renderResultCardHtml(nearestSuggestion, trimmed, { isSuggestion: true })}
             </div>`
          : '';
        resultsEl.innerHTML = scans + `
          <div class="search-empty-state">
            <div style="font-size: 2rem; margin-bottom: 0.4rem;">🔎</div>
            <div style="font-weight: 800; color: var(--slate-800); margin-bottom: 0.25rem;">لا يوجد مقطع مرتبط مباشرة بالصفحة (${pageStatus.pageNum}) ضمن نطاق البحث الحالي</div>
            <div style="font-size: 0.8rem; color: var(--slate-500);">جرّب اختيار كتاب آخر أو البحث بعنوان الدرس.</div>
          </div>
          ${suggestionHtml}
        `;
        return;
      }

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

    resultsEl.innerHTML = scans + items.map((item, idx) =>
      renderResultCardHtml(item, trimmed, { idx, isSelected: idx === selectedResultIndex })
    ).join('');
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

  async function navigateToStudyItem(item) {
    if (!item) return;
    const savedQuery = item.querySnapshot || currentQuery;
    saveRecentSearch(savedQuery);
    closeModal();

    if (item.type === 'chapter') {
      const targetLessonId = item.matchedLessonId || item.firstLessonId || null;
      if (item.matchedPage && targetLessonId) {
        window._pendingSearchHighlight = {
          gradeId: item.gradeId || getActiveGradeId(),
          currId: item.currId,
          lessonId: targetLessonId,
          chunkIdx: Number.isInteger(item.matchedChunkIdx) ? item.matchedChunkIdx : 0,
          chunkId: item.matchedChunkId !== undefined ? item.matchedChunkId : null,
          bookType: item.matchedBookType || 'student',
          targetPage: Number(item.matchedPage),
          query: savedQuery
        };
      } else {
        window._pendingSearchHighlight = null;
      }
      if (typeof onCurriculumSelectChange === 'function') {
        onCurriculumSelectChange(item.currId, true);
      } else {
        appData.currentCurriculumId = item.currId;
      }
      appData.currentLessonId = targetLessonId;
      saveData();
      if (window.NavManager && !window.NavManager.isApplyingRoute) {
        window.NavManager.navigate({ view: 'study', subjectId: item.currId }, { force: true, skipScroll: true });
      } else {
        switchTab('study', { skipScroll: true });
      }
      return;
    }

    if (item.type === 'lesson') {
      window._pendingSearchHighlight = {
        gradeId: item.gradeId || getActiveGradeId(),
        currId: item.currId,
        lessonId: item.lessonId,
        chunkIdx: Number.isInteger(item.chunkIdx) ? item.chunkIdx : 0,
        chunkId: item.chunkId !== undefined ? item.chunkId : null,
        bookType: item.bookType || 'student',
        targetPage: item.matchedPage ? Number(item.matchedPage) : (item.page ? Number(item.page) : null),
        query: savedQuery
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

  async function openResult(idx) {
    return navigateToStudyItem(currentResults[idx]);
  }

  async function openNearestSuggestion() {
    return navigateToStudyItem(currentNearestSuggestion);
  }

  function resetForGrade(gradeId = null) {
    const gId = gradeId ? String(gradeId).trim() : getActiveGradeId();
    loadGeneration++;
    inFlightKey = null;
    isBatchLoading = false;
    clearTimeout(searchDebounceTimer);
    lastBoundGradeId = gId;
    currentSubjectFilter = 'all';
    currentTypeFilter = 'all';
    currentEnglishBookFilter = 'all';
    selectedResultIndex = -1;
    currentResults = [];
    currentNearestSuggestion = null;
    currentPageStatus = null;
    updateProgressBar(1, 1, '');
    if (typeof populateSubjectDerivedUI === 'function') populateSubjectDerivedUI(gId);
    const subjSel = document.getElementById('globalSearchSubjectSelect');
    if (subjSel) subjSel.value = 'all';
    syncEnglishBookBar();
    const modal = document.getElementById('globalSearchModal');
    if (modal && !modal.classList.contains('hidden')) {
      renderSearchUI();
      if (currentQuery.trim().length >= 1) {
        ensureScopeLoaded(false);
      }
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
    const nextMode = (mode === 'student' || mode === 'activity') ? mode : 'all';
    currentEnglishBookFilter = nextMode;
    const subjId = currentSubjectFilter === 'all' ? null : Number(currentSubjectFilter);
    const hasDual = subjId !== null && ((typeof hasActivityBookCurriculum === 'function') ? hasActivityBookCurriculum(subjId) : subjId === 3);
    if (hasDual && currentQuery.trim()) {
      const pInfo = parseSearchPageQuery(currentQuery, 'all');
      if (pInfo && pInfo.explicitBook && pInfo.bookType !== nextMode) {
        const labels = (typeof getBookLabelsForCurriculum === 'function')
          ? getBookLabelsForCurriculum(subjId)
          : { studentShort: 'كتاب الطالب', activityShort: 'كتاب النشاط' };
        currentQuery = nextMode === 'student'
          ? `${labels.studentShort} ${pInfo.pageNum}`
          : (nextMode === 'activity' ? `${labels.activityShort} ${pInfo.pageNum}` : `ص ${pInfo.pageNum}`);
        const input = document.getElementById('globalSearchInput');
        if (input) input.value = currentQuery;
      }
    }
    selectedResultIndex = 0;
    syncEnglishBookBar();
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
    openNearestSuggestion,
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
