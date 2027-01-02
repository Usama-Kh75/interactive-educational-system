// =========================================================================
// نظام بطاقات المراجعة الذكية بالتكرار المتباعد (SM-2) أوفلاين لجميع المواد التسعة
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

window.FlashcardsEngine = (() => {
  const SRS_STORAGE_KEY = 'flashcards_srs_v1';
  const STATS_STORAGE_KEY = 'flashcards_stats_v1';
  const CUSTOM_STORAGE_KEY = 'flashcards_custom_v1';
  const SIGNATURE_TEXT = 'إعداد المهندس أسامة خليل هاشم';
  const DAY_MS = 24 * 60 * 60 * 1000;

  // مشتقة تلقائياً من سجل المواد الموحّد SUBJECT_REGISTRY
  const SUBJECT_SPECS = (typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : []).map((s) => {
    const spec = {
      id: s.id,
      gradeId: s.gradeId || 'g8',
      icon: s.icon,
      name: s.flashcardsName || s.shortName,
      fullName: s.name,
      globalKey: s.globalKey,
      rulesKey: s.rulesKey,
      accent: (s.colors && s.colors.accent) || '#4f46e5',
      soft: (s.colors && s.colors.soft) || '#eef2ff',
      promptStyle: (s.flashcards && s.flashcards.promptStyle) || 'concept',
      approxCards: (s.flashcards && s.flashcards.approxCards) || '300+'
    };
    if (s.id === 4) {
      spec.ruleFilter = (r) => !String((r && r.category) || '').includes('الجزء الثاني');
    } else if (s.id === 5) {
      spec.ruleFilter = (r) => String((r && r.category) || '').includes('الجزء الثاني');
    }
    return spec;
  });

  const SPEC_BY_ID = new Map(SUBJECT_SPECS.map((s) => [s.id, s]));

  const SOURCE_LABELS = {
    all: 'الكل',
    concepts: 'المفاهيم والقواعد',
    quizzes: 'أسئلة الفصول',
    exercises: 'تمارين الدروس',
    starred: 'المميزة ⭐',
    custom: 'بطاقاتي ✍️'
  };

  const MODE_LABELS = {
    srs: 'التكرار المتباعد الذكي (SRS)',
    cram: 'مراجعة سريعة قبل الامتحان',
    hard: 'البطاقات الصعبة والمتكررة'
  };

  const STATE_LABELS = {
    new: 'جديدة',
    learning: 'قيد التعلم',
    review: 'مراجعة مجدولة',
    mastered: 'متقَنة 🏆'
  };

  const uiState = {
    view: 'hub', // 'hub' | 'setup' | 'study' | 'summary' | 'browse' | 'editor'
    currId: 3,
    chapterId: 'all',
    lessonId: 'all',
    sourceFilter: 'all',
    mode: 'srs',
    limit: 20,
    browseSearch: '',
    browseStatus: 'all',
    editingCustomId: null,
    isLoading: false,
    loadToken: 0,
    deckCache: new Map(), // currId -> Card[]
    session: null,
    lastUndoSnapshot: null,
    keydownBound: false
  };

  // -----------------------------------------------------------------------
  // أدوات التخزين والنصوص والحسابات الحتمية
  // -----------------------------------------------------------------------
  function safeGet(key) {
    if (window.StorageService && typeof window.StorageService.get === 'function') return window.StorageService.get(key);
    if (typeof lsGet === 'function') return lsGet(key);
    return null;
  }

  function safeSet(key, val) {
    if (window.StorageService && typeof window.StorageService.set === 'function') return window.StorageService.set(key, val);
    if (typeof lsSet === 'function') return lsSet(key, val);
    return false;
  }

  function esc(val) {
    if (typeof escapeHtml === 'function') return escapeHtml(val);
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCardRichText(text, currId) {
    const raw = String(text || '').trim();
    if (!raw) return '';
    const escaped = esc(raw);
    const useSciMath = typeof isScientificFormulaCurriculum === 'function'
      ? isScientificFormulaCurriculum(currId)
      : (currId === 7 || currId === 8 || currId === 10 || currId === 11);
    if (useSciMath && typeof formatPhysicsMath === 'function') {
      return formatPhysicsMath(escaped).replace(/\n/g, '<br>');
    }
    const isEnCurr = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(currId) : (Number(currId) === 3);
    if (typeof isolateInlineMathHTML === 'function' && !isEnCurr) {
      return isolateInlineMathHTML(escaped).replace(/\n/g, '<br>');
    }
    return escaped.replace(/\n/g, '<br>');
  }

  function stableHash(str) {
    const s = String(str || '');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function normSearchText(txt) {
    if (typeof normalizeArabicSearchText === 'function') {
      return normalizeArabicSearchText(txt);
    }
    return String(txt || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function cleanDedupKey(txt) {
    return normSearchText(txt)
      .replace(/^(?:س\s*\d+|q\s*\d+|\d+|[\u0660-\u0669]+)\s*[).:\-–—]\s*/i, '')
      .replace(/[^\w\u0600-\u06ff]+/g, ' ')
      .trim();
  }

  function cleanLeadingNumbering(txt) {
    return String(txt || '')
      .replace(/^\s*(?:س\s*\d+|Q\s*\d+)\s*[:\-–—.]\s*/i, '')
      .replace(/^\s*\d+\s*[).:]\s+/, '')
      .trim();
  }

  function getLocalDateKey(ts = Date.now()) {
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function isYesterdayKey(prevKey, todayKey) {
    if (!prevKey || !todayKey) return false;
    const p = new Date(prevKey + 'T12:00:00');
    const t = new Date(todayKey + 'T12:00:00');
    if (isNaN(p.getTime()) || isNaN(t.getTime())) return false;
    const diffDays = Math.round((t.getTime() - p.getTime()) / DAY_MS);
    return diffDays === 1;
  }

  function loadSRSMap() {
    try {
      const raw = safeGet(SRS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveSRSMap(map) {
    try {
      safeSet(SRS_STORAGE_KEY, JSON.stringify(map || {}));
    } catch (e) {
      console.warn('[Flashcards] Failed to save SRS state:', e);
    }
  }

  function sanitizeDailyReviews(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    Object.keys(raw)
      .filter((dk) => /^\d{4}-\d{2}-\d{2}$/.test(dk))
      .sort()
      .slice(-35)
      .forEach((dk) => {
        const n = Math.max(0, Math.round(Number(raw[dk]) || 0));
        if (n > 0) out[dk] = n;
      });
    return out;
  }

  function normalizeStats(raw) {
    const today = getLocalDateKey();
    const src = (raw && typeof raw === 'object') ? raw : {};
    const sameDay = src.todayDate === today;
    return {
      dailyGoal: Math.max(5, Math.min(100, Number(src.dailyGoal) || 20)),
      streakDays: Math.max(0, Number(src.streakDays) || 0),
      lastStudyDate: src.lastStudyDate || null,
      todayDate: today,
      todayReviewed: sameDay ? Math.max(0, Number(src.todayReviewed) || 0) : 0,
      totalReviewed: Math.max(0, Number(src.totalReviewed) || 0),
      bookmarks: Array.isArray(src.bookmarks) ? [...new Set(src.bookmarks.map(String))] : [],
      subjectTotals: (src.subjectTotals && typeof src.subjectTotals === 'object') ? { ...src.subjectTotals } : {},
      dailyReviews: sanitizeDailyReviews(src.dailyReviews)
    };
  }

  function loadStats() {
    try {
      const raw = safeGet(STATS_STORAGE_KEY);
      return normalizeStats(raw ? JSON.parse(raw) : {});
    } catch {
      return normalizeStats({});
    }
  }

  function saveStats(stats) {
    try {
      safeSet(STATS_STORAGE_KEY, JSON.stringify(normalizeStats(stats)));
    } catch (e) {
      console.warn('[Flashcards] Failed to save stats:', e);
    }
  }

  function loadCustomCards() {
    try {
      const raw = safeGet(CUSTOM_STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter((c) => c && c.id && c.front && c.back) : [];
    } catch {
      return [];
    }
  }

  function saveCustomCards(list) {
    try {
      safeSet(CUSTOM_STORAGE_KEY, JSON.stringify(Array.isArray(list) ? list : []));
    } catch (e) {
      console.warn('[Flashcards] Failed to save custom cards:', e);
    }
  }

  // -----------------------------------------------------------------------
  // خوارزمية التكرار المتباعد SM-2
  // -----------------------------------------------------------------------
  function getCardSRS(cardId, srsMap = null) {
    const map = srsMap || loadSRSMap();
    const rec = map[cardId];
    if (!rec) {
      return {
        reps: 0,
        interval: 0,
        ease: 2.5,
        lapses: 0,
        due: 0,
        lastReviewed: 0,
        state: 'new',
        currId: null
      };
    }
    const reps = Number(rec.r) || 0;
    const interval = Number(rec.i) || 0;
    const ease = Number(rec.e) || 2.5;
    const lapses = Number(rec.l) || 0;
    const due = Number(rec.d) || 0;
    const lastReviewed = Number(rec.lr) || 0;
    const state = rec.s || (interval >= 21 ? 'mastered' : (reps > 0 ? 'review' : 'learning'));
    return {
      reps,
      interval,
      ease,
      lapses,
      due,
      lastReviewed,
      state,
      currId: rec.c !== undefined ? Number(rec.c) : null
    };
  }

  function computeNextSM2(prevState, rating, nowMs = Date.now()) {
    const prev = prevState || { reps: 0, interval: 0, ease: 2.5, lapses: 0, state: 'new' };
    const r = Number(rating);
    let reps = Number(prev.reps) || 0;
    let interval = Number(prev.interval) || 0;
    let ease = Number(prev.ease) || 2.5;
    let lapses = Number(prev.lapses) || 0;
    let state = prev.state || 'new';
    let due = nowMs;

    if (r === 1) {
      // Again — نسيان أو خطأ
      reps = 0;
      lapses += 1;
      ease = Math.max(1.3, +(ease - 0.2).toFixed(2));
      interval = 0;
      state = 'learning';
      due = nowMs + 60 * 1000;
    } else if (r === 3) {
      // Hard
      if (reps === 0) {
        interval = 1;
        reps = 1;
        state = 'learning';
      } else {
        interval = Math.max(1, Math.round(interval * 1.2));
        reps += 1;
        state = interval >= 21 ? 'mastered' : 'review';
      }
      ease = Math.max(1.3, +(ease - 0.15).toFixed(2));
      due = nowMs + interval * DAY_MS;
    } else if (r === 4) {
      // Good
      if (reps === 0) {
        interval = 1;
        reps = 1;
        state = 'learning';
      } else if (reps === 1) {
        interval = 6;
        reps = 2;
        state = 'review';
      } else {
        interval = Math.max(1, Math.round(interval * ease));
        reps += 1;
        state = interval >= 21 ? 'mastered' : 'review';
      }
      due = nowMs + interval * DAY_MS;
    } else {
      // Easy (5)
      if (reps === 0) {
        interval = 4;
        reps = 2;
        state = 'review';
      } else {
        interval = Math.max(interval + 1, Math.round(interval * ease * 1.3));
        reps += 1;
        state = interval >= 21 ? 'mastered' : 'review';
      }
      ease = Math.min(3.2, +(ease + 0.15).toFixed(2));
      due = nowMs + interval * DAY_MS;
    }

    return {
      reps,
      interval,
      ease,
      lapses,
      due,
      lastReviewed: nowMs,
      state
    };
  }

  function formatIntervalAr(days, isAgain = false) {
    if (isAgain || days <= 0) return 'خلال دقائق';
    if (days === 1) return 'غداً (1 يوم)';
    if (days === 2) return 'يومان';
    if (days >= 3 && days <= 10) return `${days} أيام`;
    if (days < 30) return `${days} يوماً`;
    const months = Math.round(days / 30);
    if (months === 1) return 'شهر واحد';
    if (months === 2) return 'شهران';
    if (months <= 10) return `${months} أشهر`;
    return `${months} شهراً`;
  }

  function previewIntervals(cardId, srsMap = null) {
    const prev = getCardSRS(cardId, srsMap);
    const now = Date.now();
    return {
      1: formatIntervalAr(computeNextSM2(prev, 1, now).interval, true),
      3: formatIntervalAr(computeNextSM2(prev, 3, now).interval, false),
      4: formatIntervalAr(computeNextSM2(prev, 4, now).interval, false),
      5: formatIntervalAr(computeNextSM2(prev, 5, now).interval, false)
    };
  }

  function isCardDue(cardId, srsMap, nowMs = Date.now()) {
    const rec = srsMap[cardId];
    if (!rec) return false; // البطاقة الجديدة غير مجدولة بعد؛ المستحقة هي التي دُرست وحان وقت مراجعتها
    return (Number(rec.d) || 0) <= nowMs;
  }

  // -----------------------------------------------------------------------
  // استخلاص وبناء مجموعة البطاقات الحتمية لكل مادة (المواد الـ 9)
  // -----------------------------------------------------------------------
  function resolveChapters(currId) {
    const id = Number(currId);
    const spec = SPEC_BY_ID.get(id);
    if (spec && Array.isArray(window[spec.globalKey]) && window[spec.globalKey].length > 0) {
      return window[spec.globalKey];
    }
    if (typeof getCurriculumChapters === 'function') {
      const chs = getCurriculumChapters(id);
      if (Array.isArray(chs) && chs.length > 0) return chs;
    }
    return [];
  }

  function resolveRules(currId) {
    const id = Number(currId);
    const spec = SPEC_BY_ID.get(id);
    if (!spec || !spec.rulesKey) return [];
    const arr = Array.isArray(window[spec.rulesKey]) ? window[spec.rulesKey] : [];
    return typeof spec.ruleFilter === 'function' ? arr.filter(spec.ruleFilter) : arr;
  }

  function buildRuleFrontText(rule, spec) {
    const title = String(rule.title || '').trim();
    if (!title) return '';
    if (spec.promptStyle === 'english') {
      return `ما القاعدة أو الوظيفة اللغوية: ${title}؟`;
    }
    if (spec.promptStyle === 'formula') {
      return `اذكر القانون أو القاعدة العلمية: ${title}`;
    }
    return `اشرح القاعدة أو المفهوم: ${title}`;
  }

  function buildRuleBackAndExtra(rule) {
    const parts = [];
    if (rule.formula) parts.push(`الصيغة / القاعدة:\n${String(rule.formula).trim()}`);
    if (rule.rule) parts.push(String(rule.rule).trim());
    const body = String(rule.summary || rule.explanation || rule.details || '').trim();
    if (body) parts.push(body);

    const back = parts[0] || body || String(rule.title || '');
    const extraParts = parts.slice(1);
    if (Array.isArray(rule.examples) && rule.examples.length > 0) {
      const exLines = rule.examples.slice(0, 2).map((ex) => {
        if (typeof ex === 'string') return `• ${ex}`;
        const en = ex.en || ex.text || '';
        const ar = ex.ar || ex.translation || '';
        return `• ${en}${ar ? ` (${ar})` : ''}`;
      });
      extraParts.push('أمثلة توضيحية:\n' + exLines.join('\n'));
    }
    return {
      back: back.slice(0, 520),
      extra: extraParts.join('\n\n').slice(0, 520)
    };
  }

  function questionNeedsOptionsHint(qText) {
    const s = String(qText || '');
    return /(?:أيّ?\s*مما\s*(?:يلي|يأتي)|أي\s*من\s*(?:الآتي|التالي|الخيارات)|جميع\s*ما\s*سبق|كل\s*ما\s*سبق|ليس\s*مما\s*سبق|which\s+of\s+the\s+following|all\s+of\s+the\s+above|none\s+of\s+the\s+above)/i.test(s);
  }

  function isWeakExerciseCard(qText, aText) {
    const q = String(qText || '').trim();
    const a = String(aText || '').trim();
    if (q.length < 8 || a.length < 2) return true;
    if (a.length > 480) return true;
    if (/^(?:ارسم|رسماً|نشاط عملي في الصف)/i.test(a) && a.length < 20) return true;
    return false;
  }

  function buildDeckForSubject(currId, forceRebuild = false) {
    const id = Number(currId);
    const spec = SPEC_BY_ID.get(id);
    if (!spec) return [];
    if (!forceRebuild && uiState.deckCache.has(id)) {
      return uiState.deckCache.get(id);
    }

    const chapters = resolveChapters(id);
    const rules = resolveRules(id);
    const quizMap = (window.CHAPTER_QUIZZES && window.CHAPTER_QUIZZES[id]) || {};
    const customCards = loadCustomCards().filter((c) => Number(c.currId) === id);

    const cards = [];
    const seenKeys = new Set();
    const seenIds = new Set();
    const chapterTitleById = new Map();
    const lessonById = new Map();

    chapters.forEach((ch) => {
      chapterTitleById.set(String(ch.id), ch.title || `الفصل ${ch.id}`);
      (ch.lessons || []).forEach((les) => {
        lessonById.set(String(les.id), {
          lessonId: les.id,
          lessonTitle: les.title || '',
          chapterId: ch.id,
          chapterTitle: ch.title || ''
        });
      });
    });

    function pushCard(card) {
      if (!card || !card.id || !card.front || !card.back) return;
      if (seenIds.has(card.id)) return;
      const dKey = cleanDedupKey(card.front);
      if (card.source !== 'custom' && card.source !== 'native') {
        if (!dKey || seenKeys.has(dKey)) return;
      }
      if (dKey) seenKeys.add(dKey);
      seenIds.add(card.id);
      cards.push(card);
    }

    // 1. البطاقات الأصلية المدمجة داخل الدروس (مثل علم الأحياء)
    chapters.forEach((ch) => {
      (ch.lessons || []).forEach((les) => {
        if (!Array.isArray(les.flashcards) || les.flashcards.length === 0) return;
        const firstPage = (les.chunks && les.chunks[0] && les.chunks[0].page) ? Number(les.chunks[0].page) : null;
        les.flashcards.forEach((fc, idx) => {
          const front = String(fc.front || '').trim();
          const back = String(fc.back || '').trim();
          if (!front || !back) return;
          pushCard({
            id: `fc_native_${id}_${fc.id !== undefined ? fc.id : `${les.id}_${idx}`}`,
            currId: id,
            chapterId: ch.id,
            chapterTitle: ch.title || '',
            lessonId: les.id,
            lessonTitle: les.title || '',
            page: fc.page || firstPage,
            source: 'native',
            categoryGroup: 'concepts',
            sourceLabel: 'بطاقة مراجعة',
            front,
            frontSub: '',
            hint: les.title ? `من درس: ${les.title}` : '',
            choicesHint: null,
            back,
            extra: ''
          });
        });
      });
    });

    // 2. القواعد والقوانين والمفاهيم الأساسية للمادة
    rules.forEach((rule) => {
      const front = buildRuleFrontText(rule, spec);
      if (!front) return;
      const { back, extra } = buildRuleBackAndExtra(rule);
      if (!back) return;

      let matchedChapId = null;
      let matchedChapTitle = rule.category || '';
      if (rule.unit && chapters[Number(rule.unit) - 1]) {
        matchedChapId = chapters[Number(rule.unit) - 1].id;
        matchedChapTitle = chapters[Number(rule.unit) - 1].title || matchedChapTitle;
      } else if (rule.category) {
        const normCat = normSearchText(rule.category);
        const foundCh = chapters.find((c) => {
          const nt = normSearchText(c.title || '');
          return nt && (nt.includes(normCat) || normCat.includes(nt));
        });
        if (foundCh) {
          matchedChapId = foundCh.id;
          matchedChapTitle = foundCh.title;
        }
      }

      const ruleStableId = rule.id !== undefined && rule.id !== null ? String(rule.id) : stableHash(rule.title);
      pushCard({
        id: `fc_rule_${id}_${ruleStableId}`,
        currId: id,
        chapterId: matchedChapId,
        chapterTitle: matchedChapTitle,
        lessonId: null,
        lessonTitle: rule.category || (rule.unit ? `الوحدة ${rule.unit}` : 'بنك القواعد والمفاهيم'),
        page: rule.page || null,
        source: 'rule',
        categoryGroup: 'concepts',
        sourceLabel: 'قاعدة / مفهوم',
        front,
        frontSub: rule.level ? String(rule.level) : (rule.category ? String(rule.category) : ''),
        hint: rule.page ? `صفحة ${rule.page}` : '',
        choicesHint: null,
        back,
        extra
      });
    });

    // 3. أسئلة اختبارات الفصول المنهجية (640 سؤالاً عبر المواد الـ 9)
    Object.entries(quizMap).forEach(([chapKey, chapQuizObj]) => {
      const questions = Array.isArray(chapQuizObj)
        ? chapQuizObj
        : (chapQuizObj && Array.isArray(chapQuizObj.questions) ? chapQuizObj.questions : []);
      const chapIdNum = Number(chapKey) || chapKey;
      const resolvedChapTitle = chapterTitleById.get(String(chapIdNum)) || (chapQuizObj && chapQuizObj.title) || `الفصل ${chapKey}`;

      questions.forEach((q, qIdx) => {
        const qText = String(q.question || '').trim();
        const opts = Array.isArray(q.options) ? q.options : [];
        const correctIdx = q.correct !== undefined ? Number(q.correct) : Number(q.answer);
        const answerText = (opts[correctIdx] !== undefined) ? String(opts[correctIdx]).trim() : '';
        if (!qText || !answerText) return;

        const lesMeta = q.lessonId ? lessonById.get(String(q.lessonId)) : null;
        const qStableId = q.id !== undefined && q.id !== null ? String(q.id) : `${chapKey}_${qIdx}`;
        pushCard({
          id: `fc_quiz_${id}_${chapKey}_${qStableId}`,
          currId: id,
          chapterId: lesMeta ? lesMeta.chapterId : chapIdNum,
          chapterTitle: lesMeta ? lesMeta.chapterTitle : resolvedChapTitle,
          lessonId: q.lessonId || null,
          lessonTitle: (lesMeta && lesMeta.lessonTitle) || q.topic || '',
          page: q.page || null,
          source: 'quiz',
          categoryGroup: 'quizzes',
          sourceLabel: 'اختبار الفصل',
          front: qText,
          frontSub: q.topic ? `الموضوع: ${q.topic}` : '',
          hint: q.difficulty ? `المستوى: ${q.difficulty === 'hard' ? 'متقدم' : (q.difficulty === 'medium' ? 'متوسط' : 'سهل')}` : '',
          choicesHint: questionNeedsOptionsHint(qText) && opts.length > 0 ? opts.map((o) => String(o)) : null,
          back: answerText,
          extra: q.explanation ? String(q.explanation).trim() : ''
        });
      });
    });

    // 4. تمارين وحلول الدروس النموذجية
    chapters.forEach((ch) => {
      (ch.lessons || []).forEach((les) => {
        (les.chunks || []).forEach((ck, ckIdx) => {
          if (!Array.isArray(ck.exercises) || ck.exercises.length === 0) return;
          const ckPage = ck.is_activity_book ? (ck.activity_book_page || ck.page) : ck.page;
          ck.exercises.forEach((ex, exIdx) => {
            const exContextTitle = String(ex.title_ar || ex.title || (typeof formatExerciseNumDisplay === 'function' ? formatExerciseNumDisplay(ex.num) : ex.num) || '').trim();
            (ex.questions || []).forEach((qObj, qIdx) => {
              const rawQ = String(qObj && qObj.q ? qObj.q : '').trim();
              const rawA = String(qObj && qObj.a ? qObj.a : '').trim();
              if (isWeakExerciseCard(rawQ, rawA)) return;

              let cleanQ = cleanLeadingNumbering(rawQ);
              if (cleanQ.length < 8) cleanQ = rawQ;
              let frontSub = qObj.q_ar ? String(qObj.q_ar).trim() : '';
              if (!frontSub && exContextTitle && cleanQ.length < 36) {
                frontSub = exContextTitle;
              }
              const exKey = ex.id ? String(ex.id) : `c${ckIdx}_e${exIdx}`;
              pushCard({
                id: `fc_ex_${id}_${ch.id}_${les.id}_${exKey}_${qIdx}`,
                currId: id,
                chapterId: ch.id,
                chapterTitle: ch.title || '',
                lessonId: les.id,
                lessonTitle: les.title || '',
                page: ckPage || null,
                source: 'exercise',
                categoryGroup: 'exercises',
                sourceLabel: ck.is_activity_book ? 'كراس النشاط' : 'تمرين الدرس',
                front: cleanQ,
                frontSub,
                hint: exContextTitle || (les.title ? `من درس: ${les.title}` : ''),
                choicesHint: Array.isArray(qObj.options) && qObj.options.length > 0 && questionNeedsOptionsHint(cleanQ)
                  ? qObj.options.map((o) => String(o))
                  : null,
                back: rawA,
                extra: ''
              });
            });
          });
        });
      });
    });

    // 5. بطاقات الطالب المخصصة
    customCards.forEach((cc) => {
      const chapTitle = cc.chapterId ? (chapterTitleById.get(String(cc.chapterId)) || 'بطاقة مخصصة') : 'بطاقات الطالب المخصصة';
      pushCard({
        id: String(cc.id),
        currId: id,
        chapterId: cc.chapterId || null,
        chapterTitle: chapTitle,
        lessonId: null,
        lessonTitle: 'بطاقة مخصصة',
        page: null,
        source: 'custom',
        categoryGroup: 'custom',
        sourceLabel: 'بطاقتي ✍️',
        front: String(cc.front).trim(),
        frontSub: '',
        hint: cc.hint ? String(cc.hint).trim() : '',
        choicesHint: null,
        back: String(cc.back).trim(),
        extra: ''
      });
    });

    uiState.deckCache.set(id, cards);
    return cards;
  }

  function getLoadedDeckOrNull(currId) {
    const id = Number(currId);
    const spec = SPEC_BY_ID.get(id);
    if (!spec) return null;
    if (uiState.deckCache.has(id)) return uiState.deckCache.get(id);
    const dataReady = Array.isArray(window[spec.globalKey]) && window[spec.globalKey].length > 0;
    if (dataReady) {
      return buildDeckForSubject(id);
    }
    return null;
  }

  // -----------------------------------------------------------------------
  // تصفية البطاقات وبناء طابور الجلسة
  // -----------------------------------------------------------------------
  function filterDeck(cards, filters = {}) {
    const srsMap = filters.srsMap || loadSRSMap();
    const stats = filters.stats || loadStats();
    const bookmarkSet = new Set(stats.bookmarks || []);
    const chapId = filters.chapterId !== undefined ? filters.chapterId : uiState.chapterId;
    const lesId = filters.lessonId !== undefined ? filters.lessonId : uiState.lessonId;
    const srcFilter = filters.sourceFilter || uiState.sourceFilter;

    return cards.filter((c) => {
      if (chapId && chapId !== 'all' && String(c.chapterId) !== String(chapId)) return false;
      if (lesId && lesId !== 'all' && String(c.lessonId) !== String(lesId)) return false;
      if (srcFilter === 'starred') return bookmarkSet.has(c.id);
      if (srcFilter === 'concepts') return c.categoryGroup === 'concepts';
      if (srcFilter === 'quizzes') return c.categoryGroup === 'quizzes';
      if (srcFilter === 'exercises') return c.categoryGroup === 'exercises';
      if (srcFilter === 'custom') return c.categoryGroup === 'custom';
      return true;
    });
  }

  function computeScopeCounts(cards, srsMap, stats) {
    const now = Date.now();
    const bookmarkSet = new Set(stats.bookmarks || []);
    let dueCount = 0;
    let newCount = 0;
    let learningCount = 0;
    let reviewCount = 0;
    let masteredCount = 0;
    let starredCount = 0;

    cards.forEach((c) => {
      if (bookmarkSet.has(c.id)) starredCount++;
      const s = getCardSRS(c.id, srsMap);
      if (s.state === 'new') {
        newCount++;
      } else {
        if (s.due <= now) dueCount++;
        if (s.state === 'learning') learningCount++;
        else if (s.state === 'mastered') masteredCount++;
        else reviewCount++;
      }
    });

    return {
      total: cards.length,
      due: dueCount,
      newCount,
      learning: learningCount,
      review: reviewCount,
      mastered: masteredCount,
      starred: starredCount
    };
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildSessionQueue(cards, mode, limit) {
    const srsMap = loadSRSMap();
    const now = Date.now();
    const cap = Math.max(5, Math.min(80, Number(limit) || 20));

    if (mode === 'hard') {
      const hardCards = cards.filter((c) => {
        const s = getCardSRS(c.id, srsMap);
        return s.lapses >= 1 || (s.state !== 'new' && s.ease <= 2.2) || s.state === 'learning';
      });
      hardCards.sort((a, b) => {
        const sa = getCardSRS(a.id, srsMap);
        const sb = getCardSRS(b.id, srsMap);
        if (sb.lapses !== sa.lapses) return sb.lapses - sa.lapses;
        return sa.ease - sb.ease;
      });
      if (hardCards.length > 0) return hardCards.slice(0, cap);
      return shuffleArray(cards).slice(0, cap);
    }

    if (mode === 'cram') {
      // مزيج متوازن يعطي أولوية لغير المتقنة ثم البقية
      const nonMastered = cards.filter((c) => getCardSRS(c.id, srsMap).state !== 'mastered');
      const mastered = cards.filter((c) => getCardSRS(c.id, srsMap).state === 'mastered');
      return shuffleArray(nonMastered).concat(shuffleArray(mastered)).slice(0, cap);
    }

    // الوضع الافتراضي: التكرار المتباعد الذكي (SRS)
    // أولوية 1: البطاقات المستحقة الآن (الأقدم استحقاقاً أولاً)
    const dueCards = [];
    const newCards = [];
    const upcomingCards = [];

    cards.forEach((c) => {
      const s = getCardSRS(c.id, srsMap);
      if (s.state === 'new') {
        newCards.push(c);
      } else if (s.due <= now) {
        dueCards.push({ card: c, due: s.due });
      } else {
        upcomingCards.push({ card: c, due: s.due });
      }
    });

    dueCards.sort((a, b) => a.due - b.due);
    upcomingCards.sort((a, b) => a.due - b.due);

    const queue = dueCards.map((x) => x.card);
    if (queue.length < cap) {
      // تنويع البطاقات الجديدة (مفاهيم + أسئلة فصول + تمارين)
      const concepts = newCards.filter((c) => c.categoryGroup === 'concepts');
      const quizzes = newCards.filter((c) => c.categoryGroup === 'quizzes');
      const exercises = newCards.filter((c) => c.categoryGroup === 'exercises');
      const custom = newCards.filter((c) => c.categoryGroup === 'custom');
      const buckets = [custom, concepts, quizzes, exercises];
      const maxLen = Math.max(...buckets.map((b) => b.length), 0);
      for (let i = 0; i < maxLen && queue.length < cap; i++) {
        for (const b of buckets) {
          if (i < b.length && queue.length < cap) {
            queue.push(b[i]);
          }
        }
      }
    }
    if (queue.length < cap && upcomingCards.length > 0 && queue.length === 0) {
      // إذا لم توجد مستحقة أو جديدة في هذا النطاق، اعرض أقرب البطاقات للمراجعة
      upcomingCards.forEach((x) => {
        if (queue.length < cap) queue.push(x.card);
      });
    }
    return queue.slice(0, cap);
  }

  // -----------------------------------------------------------------------
  // القراءة الصوتية ثنائية اللغة (Bilingual Offline TTS)
  // -----------------------------------------------------------------------
  function stopSpeech() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  function detectLangForText(text, currId) {
    const s = String(text || '');
    const enCount = (s.match(/[A-Za-z]/g) || []).length;
    const arCount = (s.match(/[\u0600-\u06FF]/g) || []).length;
    const isEnCurr = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(currId) : (Number(currId) === 3);
    if (isEnCurr && enCount >= 4 && enCount >= arCount) return 'en';
    if (enCount > arCount * 1.4 && enCount >= 6) return 'en';
    return 'ar';
  }

  function speakCardText(text, currId) {
    const cleanText = String(text || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/[•📌📄🔹💡🔍📖⭐🔁🟠🟢🔵🏆🔥🎯⏰🗂️]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleanText) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      return;
    }
    try {
      if (typeof audioPlayer !== 'undefined' && audioPlayer && typeof audioPlayer.stop === 'function') {
        audioPlayer.stop();
      }
      window.speechSynthesis.cancel();
      const lang = detectLangForText(cleanText, currId);
      const utt = new SpeechSynthesisUtterance(cleanText);
      utt.lang = lang === 'en' ? 'en-GB' : 'ar-SA';
      utt.rate = lang === 'en' ? 0.85 : 0.95;
      utt.pitch = 1.0;

      const voices = typeof window.speechSynthesis.getVoices === 'function' ? window.speechSynthesis.getVoices() : [];
      if (voices && voices.length > 0) {
        const prefix = lang === 'en' ? 'en' : 'ar';
        const matched = voices.find((v) => v && v.lang && v.lang.toLowerCase().startsWith(prefix) && (v.name.includes('Natural') || v.name.includes('Google')))
          || voices.find((v) => v && v.lang && v.lang.toLowerCase().startsWith(prefix));
        if (matched) utt.voice = matched;
      }
      window.speechSynthesis.speak(utt);
    } catch (_) {}
  }

  // -----------------------------------------------------------------------
  // شارات المستحقة + إحصائيات التقارير + التصدير والاستيراد
  // -----------------------------------------------------------------------
  function countTotalDueAcrossStorage(nowMs = Date.now(), gradeId = null) {
    const srsMap = loadSRSMap();
    let totalDue = 0;
    let totalMastered = 0;
    let totalActive = 0;
    const bySubject = {};
    const specs = gradeId
      ? SUBJECT_SPECS.filter((s) => s.gradeId === String(gradeId))
      : SUBJECT_SPECS;
    const allowedIds = new Set(specs.map((s) => Number(s.id)));

    specs.forEach((s) => {
      bySubject[s.id] = { due: 0, mastered: 0, learning: 0, review: 0, totalTracked: 0 };
    });

    Object.entries(srsMap).forEach(([cardId, rec]) => {
      if (!rec) return;
      const cid = Number(rec.c) || parseCurrIdFromCardId(cardId);
      if (gradeId && !allowedIds.has(cid)) return;
      totalActive++;
      const bucket = bySubject[cid];
      const state = rec.s || ((Number(rec.i) || 0) >= 21 ? 'mastered' : 'review');
      const isDue = (Number(rec.d) || 0) <= nowMs;
      if (isDue) totalDue++;
      if (state === 'mastered') totalMastered++;

      if (bucket) {
        bucket.totalTracked++;
        if (isDue) bucket.due++;
        if (state === 'mastered') bucket.mastered++;
        else if (state === 'learning') bucket.learning++;
        else bucket.review++;
      }
    });

    return { totalDue, totalMastered, totalActive, bySubject };
  }

  function parseCurrIdFromCardId(cardId) {
    const m = String(cardId || '').match(/^fc_(?:native|rule|quiz|ex|custom)_(\d+)/);
    return m ? Number(m[1]) : 3;
  }

  function syncDueBadges() {
    const activeGrade = (typeof GradeRegistry !== 'undefined' && typeof GradeRegistry.getActiveId === 'function')
      ? GradeRegistry.getActiveId()
      : null;
    const { totalDue } = countTotalDueAcrossStorage(Date.now(), activeGrade);
    const badgeIds = ['headerFlashcardsDueBadge'];
    badgeIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (totalDue > 0) {
        el.innerText = totalDue > 99 ? '99+' : String(totalDue);
        el.classList.remove('hidden');
      } else {
        el.innerText = '0';
        el.classList.add('hidden');
      }
    });
  }

  function exportState() {
    return {
      srs: loadSRSMap(),
      stats: loadStats(),
      customCards: loadCustomCards()
    };
  }

  function importState(payload) {
    if (!payload || typeof payload !== 'object') return false;
    if (payload.srs && typeof payload.srs === 'object' && !Array.isArray(payload.srs)) {
      saveSRSMap(payload.srs);
    }
    if (payload.stats && typeof payload.stats === 'object') {
      saveStats(normalizeStats(payload.stats));
    }
    if (Array.isArray(payload.customCards)) {
      saveCustomCards(payload.customCards);
    }
    uiState.deckCache.clear();
    syncDueBadges();
    return true;
  }

  function getSummaryForReport(options = {}) {
    const gradeId = (options && options.gradeId) ? String(options.gradeId) : null;
    const stats = loadStats();
    const { totalDue, totalMastered, totalActive, bySubject } = countTotalDueAcrossStorage(Date.now(), gradeId);
    const specs = gradeId
      ? SUBJECT_SPECS.filter((s) => s.gradeId === gradeId)
      : SUBJECT_SPECS;
    const allowedIds = new Set(specs.map((s) => Number(s.id)));
    const customAll = loadCustomCards();
    const customCount = gradeId
      ? customAll.filter((c) => allowedIds.has(Number(c.currId))).length
      : customAll.length;
    const subjectRows = specs.map((spec) => {
      const b = bySubject[spec.id] || { due: 0, mastered: 0, learning: 0, review: 0, totalTracked: 0 };
      const reviewsCount = Number((stats.subjectTotals && stats.subjectTotals[spec.id]) || 0);
      return {
        id: spec.id,
        icon: spec.icon,
        name: spec.name,
        totalTracked: b.totalTracked,
        due: b.due,
        mastered: b.mastered,
        learning: b.learning,
        review: b.review,
        reviewsCount
      };
    });

    return {
      totalReviewed: stats.totalReviewed,
      todayReviewed: stats.todayReviewed,
      dailyGoal: stats.dailyGoal,
      streakDays: stats.streakDays,
      bookmarksCount: (stats.bookmarks || []).length,
      customCount,
      totalActive,
      totalDue,
      totalMastered,
      masteryPct: totalActive > 0 ? Math.round((totalMastered / totalActive) * 100) : 0,
      dailyReviews: { ...(stats.dailyReviews || {}) },
      srsLastReviewedByDate: (() => {
        const byDate = {};
        const srs = loadSRSMap();
        Object.values(srs).forEach((rec) => {
          const lr = Number(rec && rec.lr) || 0;
          if (lr <= 0) return;
          const dk = getLocalDateKey(lr);
          byDate[dk] = (byDate[dk] || 0) + 1;
        });
        return byDate;
      })(),
      subjectRows
    };
  }

  // -----------------------------------------------------------------------
  // تحميل بيانات المادة كسولاً وفتح النافذة
  // -----------------------------------------------------------------------
  async function ensureSubjectLoaded(currId) {
    const id = Number(currId) || 3;
    const spec = SPEC_BY_ID.get(id);
    if (!spec) return false;
    const token = ++uiState.loadToken;
    const needCurr = typeof CurriculumLoader !== 'undefined' && !CurriculumLoader.isCurriculumLoaded(id);
    const needQuizzes = typeof CurriculumLoader !== 'undefined' && !CurriculumLoader.isQuizzesLoaded();

    if (needCurr || needQuizzes) {
      uiState.isLoading = true;
      renderModalBody();
      const tasks = [];
      if (typeof CurriculumLoader !== 'undefined') {
        if (needCurr) tasks.push(CurriculumLoader.ensureCurriculumLoaded(id, { includeDiagrams: false, silent: true }));
        if (needQuizzes) tasks.push(CurriculumLoader.ensureQuizzesLoaded({ silent: true }));
      }
      if (tasks.length > 0) await Promise.all(tasks);
      if (token !== uiState.loadToken) return false;
      uiState.isLoading = false;
    }

    buildDeckForSubject(id, true);
    return true;
  }

  async function open(options = {}) {
    const modal = document.getElementById('flashcardsModal');
    if (!modal) return;

    stopSpeech();
    modal.classList.remove('hidden');

    if (options.currId !== undefined && options.currId !== null) {
      uiState.currId = SPEC_BY_ID.has(Number(options.currId)) ? Number(options.currId) : 3;
    } else if (typeof appData === 'object' && appData && SPEC_BY_ID.has(Number(appData.currentCurriculumId))) {
      uiState.currId = Number(appData.currentCurriculumId);
    }

    uiState.chapterId = options.chapterId !== undefined && options.chapterId !== null ? options.chapterId : 'all';
    uiState.lessonId = options.lessonId !== undefined && options.lessonId !== null ? options.lessonId : 'all';
    uiState.sourceFilter = options.sourceFilter || 'all';
    uiState.mode = options.mode || 'srs';

    const hasExplicitScope = Boolean(
      options.currId !== undefined ||
      options.chapterId !== undefined ||
      options.lessonId !== undefined ||
      options.sourceFilter ||
      options.autoStart
    );

    if (options.view) {
      uiState.view = options.view;
    } else if (hasExplicitScope) {
      uiState.view = 'setup';
    } else {
      uiState.view = 'hub';
    }

    if (uiState.view === 'setup' || uiState.view === 'browse' || uiState.view === 'editor' || options.autoStart) {
      const ok = await ensureSubjectLoaded(uiState.currId);
      if (!ok) return;
      if (options.autoStart) {
        startSession();
        return;
      }
    }

    renderModalBody();
  }

  function close() {
    stopSpeech();
    const modal = document.getElementById('flashcardsModal');
    if (modal) modal.classList.add('hidden');
  }

  // -----------------------------------------------------------------------
  // إدارة جلسة المراجعة والتقييم والتراجع (SM-2 Session)
  // -----------------------------------------------------------------------
  function startSession(overrideOptions = {}) {
    const id = Number(overrideOptions.currId || uiState.currId) || 3;
    uiState.currId = id;
    const deck = buildDeckForSubject(id);
    const filtered = filterDeck(deck, {
      chapterId: overrideOptions.chapterId !== undefined ? overrideOptions.chapterId : uiState.chapterId,
      lessonId: overrideOptions.lessonId !== undefined ? overrideOptions.lessonId : uiState.lessonId,
      sourceFilter: overrideOptions.sourceFilter || uiState.sourceFilter
    });

    const mode = overrideOptions.mode || uiState.mode || 'srs';
    const limit = overrideOptions.limit || uiState.limit || 20;
    const queue = buildSessionQueue(filtered, mode, limit);

    if (queue.length === 0) {
      alert('لا توجد بطاقات مطابقة للتصفية الحالية. جرّب اختيار «الكل» أو أضف بطاقة مخصصة.');
      uiState.view = 'setup';
      renderModalBody();
      return;
    }

    uiState.session = {
      currId: id,
      mode,
      queue,
      index: 0,
      flipped: false,
      hintOpen: false,
      reviewedCount: 0,
      ratingsCount: { 1: 0, 3: 0, 4: 0, 5: 0 },
      newlyMastered: 0,
      requeuedIds: new Set(),
      startedAt: Date.now()
    };
    uiState.lastUndoSnapshot = null;
    uiState.view = 'study';
    renderModalBody();

    if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
      const spec = SPEC_BY_ID.get(id);
      window.A11yManager.announce(`بدأت جلسة بطاقات المراجعة لمادة ${spec ? spec.name : ''}، عدد البطاقات ${queue.length}`);
    }
  }

  function flipCard(forceVal) {
    if (!uiState.session || uiState.view !== 'study') return;
    const next = typeof forceVal === 'boolean' ? forceVal : !uiState.session.flipped;
    if (uiState.session.flipped === next) return;
    uiState.session.flipped = next;
    const cardEl = document.getElementById('fcCard3D');
    const ratingsWrap = document.getElementById('fcRatingsWrap');
    const preFlipPrompt = document.getElementById('fcPreFlipPrompt');
    if (cardEl) cardEl.classList.toggle('is-flipped', next);
    if (ratingsWrap) ratingsWrap.classList.toggle('hidden', !next);
    if (preFlipPrompt) preFlipPrompt.classList.toggle('hidden', next);
  }

  function toggleHint() {
    if (!uiState.session || uiState.view !== 'study') return;
    uiState.session.hintOpen = !uiState.session.hintOpen;
    const box = document.getElementById('fcHintBox');
    if (box) box.classList.toggle('hidden', !uiState.session.hintOpen);
  }

  function rateCurrentCard(rating) {
    const sess = uiState.session;
    if (!sess || uiState.view !== 'study') return;
    const card = sess.queue[sess.index];
    if (!card) return;

    stopSpeech();

    const srsMap = loadSRSMap();
    const stats = loadStats();
    const now = Date.now();
    const today = getLocalDateKey(now);

    // حفظ لقطة للتراجع الفوري
    uiState.lastUndoSnapshot = {
      srsPrev: srsMap[card.id] ? { ...srsMap[card.id] } : null,
      cardId: card.id,
      statsPrev: JSON.parse(JSON.stringify(stats)),
      sessionPrev: {
        index: sess.index,
        flipped: sess.flipped,
        hintOpen: sess.hintOpen,
        reviewedCount: sess.reviewedCount,
        ratingsCount: { ...sess.ratingsCount },
        newlyMastered: sess.newlyMastered,
        queueLen: sess.queue.length
      }
    };

    const prev = getCardSRS(card.id, srsMap);
    const next = computeNextSM2(prev, rating, now);

    srsMap[card.id] = {
      r: next.reps,
      i: next.interval,
      e: next.ease,
      l: next.lapses,
      d: next.due,
      lr: next.lastReviewed,
      s: next.state,
      c: card.currId
    };
    saveSRSMap(srsMap);

    // تحديث الإحصائيات اليومية وسلسلة الأيام
    if (stats.lastStudyDate !== today) {
      if (isYesterdayKey(stats.lastStudyDate, today)) {
        stats.streakDays = (stats.streakDays || 0) + 1;
      } else {
        stats.streakDays = 1;
      }
      stats.lastStudyDate = today;
    }
    stats.todayDate = today;
    stats.todayReviewed = (stats.todayReviewed || 0) + 1;
    stats.totalReviewed = (stats.totalReviewed || 0) + 1;
    stats.dailyReviews = sanitizeDailyReviews(stats.dailyReviews);
    stats.dailyReviews[today] = (Number(stats.dailyReviews[today]) || 0) + 1;
    stats.subjectTotals[card.currId] = (Number(stats.subjectTotals[card.currId]) || 0) + 1;
    saveStats(stats);

    sess.reviewedCount++;
    sess.ratingsCount[rating] = (sess.ratingsCount[rating] || 0) + 1;
    if (prev.state !== 'mastered' && next.state === 'mastered') {
      sess.newlyMastered++;
    }

    // إعادة إدراج البطاقة الصعبة (Again) داخل نفس الجلسة بعد 3 بطاقات لمرة واحدة
    if (Number(rating) === 1 && !sess.requeuedIds.has(card.id)) {
      sess.requeuedIds.add(card.id);
      const insertAt = Math.min(sess.queue.length, sess.index + 3);
      sess.queue.splice(insertAt, 0, card);
    }

    sess.index++;
    sess.flipped = false;
    sess.hintOpen = false;

    if (sess.index >= sess.queue.length) {
      uiState.view = 'summary';
    }

    syncDueBadges();
    if (window.DailyPlanManager && typeof window.DailyPlanManager.onFlashcardsReviewed === 'function') {
      const dueSummary = countTotalDueAcrossStorage();
      const remainingDue = Number((dueSummary.bySubject && dueSummary.bySubject[card.currId] && dueSummary.bySubject[card.currId].due) || 0);
      window.DailyPlanManager.onFlashcardsReviewed({
        currId: card.currId,
        remainingDue,
        reviewedInSession: sess.reviewedCount,
        sessionCompleted: sess.index >= sess.queue.length
      });
    }
    renderModalBody();
  }

  function undoLastRating() {
    const snap = uiState.lastUndoSnapshot;
    const sess = uiState.session;
    if (!snap || !sess) return;

    stopSpeech();
    const srsMap = loadSRSMap();
    if (snap.srsPrev) {
      srsMap[snap.cardId] = snap.srsPrev;
    } else {
      delete srsMap[snap.cardId];
    }
    saveSRSMap(srsMap);
    saveStats(snap.statsPrev);

    if (sess.queue.length > snap.sessionPrev.queueLen) {
      sess.queue.length = snap.sessionPrev.queueLen;
      sess.requeuedIds.delete(snap.cardId);
    }
    sess.index = snap.sessionPrev.index;
    sess.flipped = true;
    sess.hintOpen = snap.sessionPrev.hintOpen;
    sess.reviewedCount = snap.sessionPrev.reviewedCount;
    sess.ratingsCount = snap.sessionPrev.ratingsCount;
    sess.newlyMastered = snap.sessionPrev.newlyMastered;

    uiState.lastUndoSnapshot = null;
    uiState.view = 'study';
    syncDueBadges();
    renderModalBody();
  }

  function toggleBookmark(cardId) {
    const stats = loadStats();
    const idx = stats.bookmarks.indexOf(cardId);
    let active = false;
    if (idx >= 0) {
      stats.bookmarks.splice(idx, 1);
    } else {
      stats.bookmarks.push(cardId);
      active = true;
    }
    saveStats(stats);
    if (uiState.view === 'study') {
      const btn = document.getElementById('fcStarBtn');
      if (btn) {
        btn.classList.toggle('is-starred', active);
        btn.innerHTML = active ? '⭐' : '☆';
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    } else {
      renderModalBody();
    }
  }

  function resetCardSRS(cardId) {
    const srsMap = loadSRSMap();
    if (srsMap[cardId]) {
      delete srsMap[cardId];
      saveSRSMap(srsMap);
      syncDueBadges();
      renderModalBody();
    }
  }

  function setDailyGoal(val) {
    const stats = loadStats();
    stats.dailyGoal = Math.max(5, Math.min(100, Number(val) || 20));
    saveStats(stats);
    renderModalBody();
  }

  // -----------------------------------------------------------------------
  // إدارة البطاقات المخصصة للطالب (CRUD)
  // -----------------------------------------------------------------------
  function saveCustomCardFromForm() {
    const currEl = document.getElementById('fcCustomCurrSelect');
    const chapEl = document.getElementById('fcCustomChapSelect');
    const frontEl = document.getElementById('fcCustomFrontInput');
    const backEl = document.getElementById('fcCustomBackInput');
    const hintEl = document.getElementById('fcCustomHintInput');

    const currId = Number(currEl ? currEl.value : uiState.currId) || 3;
    const chapterId = chapEl && chapEl.value !== 'all' ? chapEl.value : null;
    const front = frontEl ? frontEl.value.trim() : '';
    const back = backEl ? backEl.value.trim() : '';
    const hint = hintEl ? hintEl.value.trim() : '';

    if (!front || !back) {
      alert('يرجى كتابة نص السؤال (الوجه الأمامي) والإجابة (الوجه الخلفي).');
      return;
    }

    const list = loadCustomCards();
    if (uiState.editingCustomId) {
      const target = list.find((c) => c.id === uiState.editingCustomId);
      if (target) {
        target.currId = currId;
        target.chapterId = chapterId;
        target.front = front;
        target.back = back;
        target.hint = hint;
      }
    } else {
      list.unshift({
        id: `fc_custom_${currId}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        currId,
        chapterId,
        front,
        back,
        hint,
        createdAt: new Date().toISOString()
      });
    }

    saveCustomCards(list);
    uiState.editingCustomId = null;
    uiState.currId = currId;
    uiState.deckCache.delete(currId);
    buildDeckForSubject(currId, true);
    uiState.view = 'browse';
    uiState.browseStatus = 'all';
    renderModalBody();
  }

  function deleteCustomCard(cardId) {
    if (!confirm('هل تريد حذف هذه البطاقة المخصصة؟')) return;
    const list = loadCustomCards().filter((c) => c.id !== cardId);
    saveCustomCards(list);
    const srsMap = loadSRSMap();
    if (srsMap[cardId]) {
      delete srsMap[cardId];
      saveSRSMap(srsMap);
    }
    uiState.deckCache.delete(uiState.currId);
    buildDeckForSubject(uiState.currId, true);
    syncDueBadges();
    renderModalBody();
  }

  // -----------------------------------------------------------------------
  // فتح الدرس الأصلي من البطاقة + الطباعة الورقية A4
  // -----------------------------------------------------------------------
  function openSourceLesson(currId, lessonId) {
    const cid = Number(currId) || 3;
    const lid = lessonId ? Number(lessonId) : null;
    close();
    if (typeof appData === 'object' && appData) {
      appData.currentCurriculumId = cid;
      if (lid) appData.currentLessonId = lid;
      if (typeof saveData === 'function') saveData();
    }
    if (window.NavManager && typeof window.NavManager.navigate === 'function') {
      window.NavManager.navigate({ view: 'study', subjectId: cid }, { force: true });
    } else if (typeof openSubjectTab === 'function') {
      openSubjectTab(cid);
    }
  }

  function printCurrentDeckA4() {
    const id = Number(uiState.currId) || 3;
    const spec = SPEC_BY_ID.get(id) || SUBJECT_SPECS[0];
    const deck = buildDeckForSubject(id);
    const filtered = filterDeck(deck);
    const sample = filtered.slice(0, 40);
    if (sample.length === 0) {
      alert('لا توجد بطاقات في هذا النطاق للطباعة.');
      return;
    }

    const printArea = document.getElementById('printableReportArea');
    if (!printArea) {
      window.print();
      return;
    }

    const scopeText = uiState.chapterId !== 'all'
      ? (sample[0] && sample[0].chapterTitle ? sample[0].chapterTitle : 'الفصل المختار')
      : 'كامل المادة';

    printArea.innerHTML = `
      <div class="report-sheet fc-print-sheet" dir="rtl">
        <div class="report-doc-header">
          <div>
            <div class="report-doc-kicker">بطاقات المراجعة الذكية (A4) • ${esc(spec.icon)} ${esc(spec.fullName)}</div>
            <h2>ملخص بطاقات المراجعة — ${esc(scopeText)} (${sample.length} بطاقة)</h2>
            <div class="report-doc-meta">تاريخ الطباعة: ${new Date().toLocaleDateString('ar-IQ')}</div>
          </div>
          <div class="report-doc-brand">
            <div>النظام التعليمي التفاعلي الشامل</div>
            <small>${SIGNATURE_TEXT}</small>
          </div>
        </div>
        <div class="fc-print-cards-grid">
          ${sample.map((c, idx) => `
            <div class="fc-print-card">
              <div class="fc-print-card-head">
                <span>#${idx + 1} • ${esc(c.sourceLabel)}</span>
                <span>${c.page ? `ص ${esc(c.page)}` : ''}</span>
              </div>
              <div class="fc-print-q"><strong>س:</strong> ${formatCardRichText(c.front, id)}</div>
              <div class="fc-print-a"><strong>ج:</strong> ${formatCardRichText(c.back, id)}</div>
            </div>
          `).join('')}
        </div>
        <div class="report-doc-footer">
          <span>تُطوى الورقة أو تُراجع ثنائياً لاختبار الحفظ والاستدعاء النشط</span>
          <strong>${SIGNATURE_TEXT}</strong>
        </div>
      </div>
    `;

    document.body.classList.add('printing-report');
    const cleanup = () => document.body.classList.remove('printing-report');
    window.addEventListener('afterprint', cleanup, { once: true });
    setTimeout(() => window.print(), 120);
    setTimeout(cleanup, 6000);
  }

  // -----------------------------------------------------------------------
  // دوال التنقل والربط الداخلي لعناصر الواجهة
  // -----------------------------------------------------------------------
  async function selectSubjectFromHub(currId) {
    uiState.currId = Number(currId) || 3;
    uiState.chapterId = 'all';
    uiState.lessonId = 'all';
    uiState.sourceFilter = 'all';
    uiState.view = 'setup';
    const ok = await ensureSubjectLoaded(uiState.currId);
    if (ok) renderModalBody();
  }

  async function quickStartTodayReview() {
    const srsMap = loadSRSMap();
    const { bySubject } = countTotalDueAcrossStorage();
    let targetCurrId = uiState.currId || 3;
    let bestDue = -1;
    SUBJECT_SPECS.forEach((s) => {
      const d = bySubject[s.id] ? bySubject[s.id].due : 0;
      if (d > bestDue) {
        bestDue = d;
        targetCurrId = s.id;
      }
    });
    if (bestDue <= 0 && typeof appData === 'object' && appData && SPEC_BY_ID.has(Number(appData.currentCurriculumId))) {
      targetCurrId = Number(appData.currentCurriculumId);
    }
    uiState.currId = targetCurrId;
    uiState.chapterId = 'all';
    uiState.lessonId = 'all';
    uiState.sourceFilter = 'all';
    uiState.mode = 'srs';
    const ok = await ensureSubjectLoaded(targetCurrId);
    if (!ok) return;
    const deck = buildDeckForSubject(targetCurrId);
    const hasDue = deck.some((c) => isCardDue(c.id, srsMap));
    if (!hasDue && bestDue <= 0) {
      uiState.limit = 15;
    }
    startSession();
  }

  async function quickOpenStarred() {
    const stats = loadStats();
    let targetId = uiState.currId || 3;
    if (stats.bookmarks.length > 0) {
      targetId = parseCurrIdFromCardId(stats.bookmarks[0]);
    }
    uiState.currId = targetId;
    uiState.chapterId = 'all';
    uiState.lessonId = 'all';
    uiState.sourceFilter = 'starred';
    uiState.view = 'setup';
    const ok = await ensureSubjectLoaded(targetId);
    if (ok) renderModalBody();
  }

  async function changeSetupSubject(currId) {
    uiState.currId = Number(currId) || 3;
    uiState.chapterId = 'all';
    uiState.lessonId = 'all';
    const ok = await ensureSubjectLoaded(uiState.currId);
    if (ok) renderModalBody();
  }

  function changeSetupChapter(chapVal) {
    uiState.chapterId = chapVal === 'all' ? 'all' : chapVal;
    uiState.lessonId = 'all';
    renderModalBody();
  }

  function changeSetupLesson(lesVal) {
    uiState.lessonId = lesVal === 'all' ? 'all' : lesVal;
    renderModalBody();
  }

  function setSourceFilter(src) {
    uiState.sourceFilter = src || 'all';
    renderModalBody();
  }

  function setStudyMode(mode) {
    uiState.mode = mode || 'srs';
    renderModalBody();
  }

  function setSessionLimit(limit) {
    uiState.limit = Number(limit) || 20;
    renderModalBody();
  }

  function openView(viewName, extra = {}) {
    stopSpeech();
    if (extra.editingCustomId !== undefined) uiState.editingCustomId = extra.editingCustomId;
    uiState.view = viewName;
    renderModalBody();
  }

  // -----------------------------------------------------------------------
  // تصيير شاشات الواجهة الستة
  // -----------------------------------------------------------------------
  function renderHubView() {
    const activeGradeId = (typeof GradeRegistry !== 'undefined' && typeof GradeRegistry.getActiveId === 'function')
      ? GradeRegistry.getActiveId()
      : 'g8';
    const gradeSpecs = SUBJECT_SPECS.filter((s) => (s.gradeId || 'g8') === activeGradeId);
    const activeGradeDef = (typeof GradeRegistry !== 'undefined' && typeof GradeRegistry.getById === 'function')
      ? GradeRegistry.getById(activeGradeId)
      : null;
    const stats = loadStats();
    const { totalDue, totalMastered, bySubject } = countTotalDueAcrossStorage(Date.now(), activeGradeId);
    const goalPct = Math.min(100, Math.round((stats.todayReviewed / stats.dailyGoal) * 100));

    return `
      <div class="fc-hub-wrap">
        <div class="fc-kpi-grid">
          <div class="fc-kpi-card fc-kpi-streak">
            <div class="fc-kpi-icon">🔥</div>
            <div>
              <div class="fc-kpi-val">${stats.streakDays} ${stats.streakDays === 1 ? 'يوم' : 'أيام'}</div>
              <div class="fc-kpi-lbl">سلسلة المواظبة اليومية</div>
            </div>
          </div>

          <div class="fc-kpi-card fc-kpi-goal">
            <div class="fc-kpi-icon">🎯</div>
            <div style="flex:1;min-width:0;">
              <div class="fc-kpi-val">${stats.todayReviewed} / ${stats.dailyGoal}</div>
              <div class="fc-kpi-lbl">هدف اليوم (${goalPct}%)</div>
              <div class="fc-mini-progress"><span style="width:${goalPct}%"></span></div>
            </div>
            <select class="fc-goal-select" aria-label="تحديد هدف البطاقات اليومي" data-change-action="fc-set-daily-goal">
              ${[10, 20, 30, 50].map((g) => `<option value="${g}" ${stats.dailyGoal === g ? 'selected' : ''}>${g}</option>`).join('')}
            </select>
          </div>

          <div class="fc-kpi-card fc-kpi-due">
            <div class="fc-kpi-icon">⏰</div>
            <div>
              <div class="fc-kpi-val">${totalDue}</div>
              <div class="fc-kpi-lbl">بطاقات مستحقة الآن</div>
            </div>
          </div>

          <div class="fc-kpi-card fc-kpi-mastered">
            <div class="fc-kpi-icon">🏆</div>
            <div>
              <div class="fc-kpi-val">${totalMastered}</div>
              <div class="fc-kpi-lbl">بطاقات متقَنة</div>
            </div>
          </div>
        </div>

        <div class="fc-hub-quick-bar">
          <button type="button" class="btn btn-primary" data-action="fc-quick-start-today" style="font-weight:800;">
            <span>🚀</span> مراجعة اليوم الذكية ${totalDue > 0 ? `(${totalDue} مستحقة)` : ''}
          </button>
          <button type="button" class="btn btn-secondary" data-action="fc-quick-open-starred" style="font-weight:800;">
            <span>⭐</span> البطاقات المميزة (${stats.bookmarks.length})
          </button>
          <button type="button" class="btn btn-secondary" data-action="fc-open-editor" style="font-weight:800;">
            <span>➕</span> إنشاء بطاقة مخصصة
          </button>
        </div>

        <div class="fc-section-title">
          <span>📚 اختر المادة الدراسية لبدء المراجعة المتباعدة (${esc(activeGradeDef ? activeGradeDef.fullName : 'الصف النشط')} — ${gradeSpecs.length} ${gradeSpecs.length === 1 ? 'مادة' : 'مواد'})</span>
          <small>تُحمَّل بيانات كل مادة فور النقر وتُحفظ مراجعاتك محلياً 100% أوفلاين</small>
        </div>

        <div class="fc-subjects-grid">
          ${gradeSpecs.map((spec) => {
            const b = bySubject[spec.id] || { due: 0, mastered: 0, totalTracked: 0 };
            const loadedDeck = getLoadedDeckOrNull(spec.id);
            const totalLabel = loadedDeck ? `${loadedDeck.length} بطاقة` : `~${spec.approxCards} بطاقة`;
            const pct = loadedDeck && loadedDeck.length > 0
              ? Math.round((b.mastered / loadedDeck.length) * 100)
              : (b.totalTracked > 0 ? Math.round((b.mastered / b.totalTracked) * 100) : 0);

            return `
              <button type="button" class="fc-subject-card" style="--fc-accent:${spec.accent}; --fc-soft:${spec.soft};" data-action="fc-select-subject-hub" data-arg="${spec.id}">
                <div class="fc-subject-card-top">
                  <span class="fc-subject-icon" aria-hidden="true">${spec.icon}</span>
                  ${b.due > 0
                    ? `<span class="fc-subject-due-badge">${b.due} مستحقة</span>`
                    : `<span class="fc-subject-ready-badge">${totalLabel}</span>`}
                </div>
                <div class="fc-subject-name">${esc(spec.name)}</div>
                <div class="fc-subject-meta">
                  <span>متقَنة: <strong>${b.mastered}</strong></span>
                  <span>•</span>
                  <span>مدروسة: <strong>${b.totalTracked}</strong></span>
                </div>
                <div class="fc-subject-bar"><span style="width:${pct}%"></span></div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderSetupView() {
    const id = Number(uiState.currId) || 3;
    const spec = SPEC_BY_ID.get(id) || SUBJECT_SPECS[0];
    const chapters = resolveChapters(id);
    const fullDeck = buildDeckForSubject(id);
    const srsMap = loadSRSMap();
    const stats = loadStats();

    const activeChapterObj = uiState.chapterId !== 'all'
      ? chapters.find((c) => String(c.id) === String(uiState.chapterId))
      : null;
    const lessonsInChapter = activeChapterObj ? (activeChapterObj.lessons || []) : [];

    const filteredDeck = filterDeck(fullDeck, { srsMap, stats });
    const counts = computeScopeCounts(filteredDeck, srsMap, stats);

    return `
      <div class="fc-setup-wrap">
        <div class="fc-subview-nav">
          <button type="button" class="btn btn-secondary btn-sm" data-action="fc-open-view" data-arg="hub">← كل المواد (9)</button>
          <div class="fc-subview-title">${spec.icon} ${esc(spec.fullName)}</div>
          <div class="fc-subview-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-action="fc-open-view" data-arg="browse">📋 تصفح وبحث (${counts.total})</button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="fc-open-editor">➕ بطاقة مخصصة</button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="fc-print-deck">🖨️ طباعة A4</button>
          </div>
        </div>

        <div class="fc-setup-grid">
          <div class="fc-setup-panel">
            <div class="fc-field">
              <label for="fcSetupCurrSelect">1. المادة الدراسية:</label>
              <select id="fcSetupCurrSelect" class="form-control" data-change-action="fc-change-setup-subject">
                ${SUBJECT_SPECS.map((s) => `<option value="${s.id}" ${s.id === id ? 'selected' : ''}>${s.icon} ${esc(s.fullName)}</option>`).join('')}
              </select>
            </div>

            <div class="fc-field-row">
              <div class="fc-field">
                <label for="fcSetupChapSelect">2. الفصل / الوحدة:</label>
                <select id="fcSetupChapSelect" class="form-control" data-change-action="fc-change-setup-chapter">
                  <option value="all" ${uiState.chapterId === 'all' ? 'selected' : ''}>جميع الفصول والوحدات (${chapters.length})</option>
                  ${chapters.map((ch) => `<option value="${esc(ch.id)}" ${String(uiState.chapterId) === String(ch.id) ? 'selected' : ''}>${esc(ch.title)}</option>`).join('')}
                </select>
              </div>

              <div class="fc-field">
                <label for="fcSetupLesSelect">3. الدرس (اختياري):</label>
                <select id="fcSetupLesSelect" class="form-control" ${lessonsInChapter.length === 0 ? 'disabled' : ''} data-change-action="fc-change-setup-lesson">
                  <option value="all" ${uiState.lessonId === 'all' ? 'selected' : ''}>كل دروس النطاق</option>
                  ${lessonsInChapter.map((l) => `<option value="${esc(l.id)}" ${String(uiState.lessonId) === String(l.id) ? 'selected' : ''}>${esc(l.title)}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="fc-field">
              <label>4. نوع ومصدر البطاقات:</label>
              <div class="fc-pills-row">
                ${Object.entries(SOURCE_LABELS).map(([key, label]) => `
                  <button type="button" class="fc-pill-btn ${uiState.sourceFilter === key ? 'active' : ''}" data-action="fc-set-source-filter" data-arg="${key}">${label}</button>
                `).join('')}
              </div>
            </div>

            <div class="fc-field">
              <label>5. نمط الجلسة وعدد البطاقات:</label>
              <div class="fc-pills-row" style="margin-bottom:0.55rem;">
                ${Object.entries(MODE_LABELS).map(([key, label]) => `
                  <button type="button" class="fc-pill-btn ${uiState.mode === key ? 'active' : ''}" data-action="fc-set-study-mode" data-arg="${key}">${label}</button>
                `).join('')}
              </div>
              <div class="fc-pills-row">
                ${[10, 15, 25, 40].map((num) => `
                  <button type="button" class="fc-pill-btn ${Number(uiState.limit) === num ? 'active' : ''}" data-action="fc-set-session-limit" data-arg="${num}">${num} بطاقة</button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="fc-setup-summary-panel">
            <div class="fc-scope-header">ملخص النطاق المختار</div>
            <div class="fc-scope-stats">
              <div class="fc-scope-stat is-due"><strong>${counts.due}</strong><span>مستحقة الآن</span></div>
              <div class="fc-scope-stat is-new"><strong>${counts.newCount}</strong><span>جديدة</span></div>
              <div class="fc-scope-stat is-learning"><strong>${counts.learning + counts.review}</strong><span>قيد المراجعة</span></div>
              <div class="fc-scope-stat is-mastered"><strong>${counts.mastered}</strong><span>متقَنة 🏆</span></div>
            </div>
            <div class="fc-scope-total">إجمالي البطاقات المتاحة في هذا النطاق: <strong>${counts.total}</strong> بطاقة (⭐ مميزة: ${counts.starred})</div>

            <div class="fc-sm2-note">
              <strong>🧠 كيف يعمل التكرار المتباعد (SM-2)؟</strong>
              <span>عند قلب البطاقة، قيّم تذكرك لها (أعدها / صعبة / جيدة / سهلة) ليُجدول النظام ظهورها التالي تلقائياً قبل لحظة النسيان — أوفلاين بالكامل.</span>
            </div>

            <button type="button" class="btn btn-primary fc-start-btn" data-action="fc-start-session" ${counts.total === 0 ? 'disabled' : ''}>
              <span>🚀</span> بدء جلسة المراجعة الذكية (${Math.min(counts.total, Number(uiState.limit) || 20)} بطاقة)
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderStudyView() {
    const sess = uiState.session;
    if (!sess || !sess.queue || sess.queue.length === 0) return renderSetupView();

    const card = sess.queue[sess.index];
    if (!card) return renderSummaryView();

    const spec = SPEC_BY_ID.get(card.currId) || SUBJECT_SPECS[0];
    const srsMap = loadSRSMap();
    const stats = loadStats();
    const srs = getCardSRS(card.id, srsMap);
    const intervals = previewIntervals(card.id, srsMap);
    const isStarred = stats.bookmarks.includes(card.id);
    const totalQ = sess.queue.length;
    const progressPct = Math.round(((sess.index + (sess.flipped ? 0.5 : 0)) / totalQ) * 100);
    const isEnCard = detectLangForText(card.front, card.currId) === 'en';
    const isEnBack = detectLangForText(card.back, card.currId) === 'en';

    return `
      <div class="fc-study-wrap">
        <div class="fc-study-topbar">
          <button type="button" class="btn btn-secondary btn-sm" data-action="fc-open-view" data-arg="setup">✕ إنهاء الجلسة</button>
          <div class="fc-study-progress-box">
            <div class="fc-study-progress-meta">
              <span>${spec.icon} ${esc(spec.name)} — ${esc(MODE_LABELS[sess.mode] || '')}</span>
              <strong>بطاقة ${sess.index + 1} من ${totalQ}</strong>
            </div>
            <div class="fc-study-progress-track"><span style="width:${progressPct}%"></span></div>
          </div>
          <div class="fc-study-topbar-actions">
            ${uiState.lastUndoSnapshot ? `<button type="button" class="btn btn-secondary btn-sm" data-action="fc-undo-last-rating" title="تراجع عن آخر تقييم (Z)">↩️ تراجع</button>` : ''}
          </div>
        </div>

        <div class="fc-stage">
          <div id="fcCard3D" class="fc-card-3d ${sess.flipped ? 'is-flipped' : ''}" data-action="fc-flip-card-bg">
            <!-- الوجه الأمامي -->
            <div class="fc-card-face fc-card-front">
              <div class="fc-card-meta-row">
                <div class="fc-card-badges">
                  <span class="fc-badge fc-badge-source">${esc(card.sourceLabel)}</span>
                  ${card.chapterTitle ? `<span class="fc-badge fc-badge-chap">${esc(card.chapterTitle)}</span>` : ''}
                  ${card.page ? `<span class="fc-badge fc-badge-page">ص ${esc(card.page)}</span>` : ''}
                  <span class="fc-badge fc-badge-state is-${srs.state}">${STATE_LABELS[srs.state] || 'جديدة'}</span>
                  ${srs.lapses >= 3 ? `<span class="fc-badge fc-badge-leech">⚠️ تحتاج تركيزاً (${srs.lapses})</span>` : ''}
                </div>
                <div class="fc-card-tools">
                  <button type="button" id="fcStarBtn" class="fc-icon-btn ${isStarred ? 'is-starred' : ''}" aria-pressed="${isStarred ? 'true' : 'false'}" data-action="fc-toggle-bookmark" data-arg="${esc(card.id)}" data-stop-propagation="true" title="تمييز بنجمة">${isStarred ? '⭐' : '☆'}</button>
                  <button type="button" class="fc-icon-btn" data-action="fc-speak-front" data-stop-propagation="true" title="قراءة السؤال صوتياً">🔊</button>
                </div>
              </div>

              <div class="fc-card-body">
                <div class="fc-face-kicker">السؤال / الاستدعاء النشط</div>
                <div class="fc-card-main-text" ${isEnCard ? 'dir="ltr"' : 'dir="rtl"'}>${formatCardRichText(card.front, card.currId)}</div>
                ${card.frontSub ? `<div class="fc-card-sub-text">${formatCardRichText(card.frontSub, card.currId)}</div>` : ''}
                ${Array.isArray(card.choicesHint) && card.choicesHint.length > 0 ? `
                  <div class="fc-choices-hint" ${isEnCard ? 'dir="ltr"' : 'dir="rtl"'}>
                    ${card.choicesHint.map((opt, idx) => `<span class="fc-choice-chip">${['أ', 'ب', 'ج', 'د'][idx] || (idx + 1)}) ${formatCardRichText(opt, card.currId)}</span>`).join('')}
                  </div>
                ` : ''}
                ${card.hint ? `
                  <div style="margin-top:0.75rem;">
                    <button type="button" class="btn btn-secondary btn-sm" data-action="fc-toggle-hint" data-stop-propagation="true">💡 ${sess.hintOpen ? 'إخفاء التلميح' : 'إظهار تلميح'}</button>
                    <div id="fcHintBox" class="fc-hint-box ${sess.hintOpen ? '' : 'hidden'}">${formatCardRichText(card.hint, card.currId)}</div>
                  </div>
                ` : ''}
              </div>

              <div class="fc-card-footer-hint">انقر على البطاقة أو اضغط <kbd>Space</kbd> لإظهار الإجابة النموذجية</div>
            </div>

            <!-- الوجه الخلفي -->
            <div class="fc-card-face fc-card-back">
              <div class="fc-card-meta-row">
                <div class="fc-card-badges">
                  <span class="fc-badge fc-badge-answer">✓ الإجابة النموذجية</span>
                  ${card.lessonTitle ? `<span class="fc-badge fc-badge-chap">${esc(card.lessonTitle)}</span>` : ''}
                </div>
                <div class="fc-card-tools">
                  <button type="button" class="fc-icon-btn" data-action="fc-speak-back" data-stop-propagation="true" title="قراءة الإجابة صوتياً">🔊</button>
                  ${card.lessonId ? `<button type="button" class="btn btn-secondary btn-sm" data-action="fc-open-source-lesson" data-curr-id="${card.currId}" data-lesson-id="${card.lessonId}" data-stop-propagation="true">📖 الدرس الأصلي</button>` : ''}
                </div>
              </div>

              <div class="fc-card-body">
                <div class="fc-card-answer-box" ${isEnBack ? 'dir="ltr"' : 'dir="rtl"'}>
                  ${(card.source === 'exercise' && typeof formatHighlightedExerciseAnswer === 'function')
                    ? formatHighlightedExerciseAnswer(card.front, card.back, {
                        options: card.choicesHint,
                        exerciseTitle: card.hint,
                        isEnglish: (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(card.currId) : (Number(card.currId) === 3),
                        useMathFmt: typeof isScientificFormulaCurriculum === 'function' ? isScientificFormulaCurriculum(card.currId) : false
                      }).replace(/\n/g, '<br>')
                    : formatCardRichText(card.back, card.currId)}
                </div>
                ${card.extra ? `
                  <div class="fc-card-extra-box">
                    <strong>💡 الشرح والتوضيح:</strong>
                    <div>${formatCardRichText(card.extra, card.currId)}</div>
                  </div>
                ` : ''}
              </div>

              <div class="fc-card-footer-hint">قيّم مدى تذكرك للإجابة أدناه لجدولة المراجعة التالية</div>
            </div>
          </div>
        </div>

        <div id="fcPreFlipPrompt" class="fc-pre-flip-bar ${sess.flipped ? 'hidden' : ''}">
          <button type="button" class="btn btn-primary fc-flip-main-btn" data-action="fc-flip-card" data-arg="true">
            🔄 إظهار الإجابة النموذجية (<kbd>Space</kbd>)
          </button>
        </div>

        <div id="fcRatingsWrap" class="fc-ratings-wrap ${sess.flipped ? '' : 'hidden'}">
          <div class="fc-rating-grid">
            <button type="button" class="fc-rate-btn is-again" data-action="fc-rate-card" data-arg="1">
              <span class="fc-rate-title">🔁 أعدها</span>
              <span class="fc-rate-time">${intervals[1]}</span>
              <kbd>1</kbd>
            </button>
            <button type="button" class="fc-rate-btn is-hard" data-action="fc-rate-card" data-arg="3">
              <span class="fc-rate-title">🟠 صعبة</span>
              <span class="fc-rate-time">${intervals[3]}</span>
              <kbd>2</kbd>
            </button>
            <button type="button" class="fc-rate-btn is-good" data-action="fc-rate-card" data-arg="4">
              <span class="fc-rate-title">🟢 جيدة</span>
              <span class="fc-rate-time">${intervals[4]}</span>
              <kbd>3</kbd>
            </button>
            <button type="button" class="fc-rate-btn is-easy" data-action="fc-rate-card" data-arg="5">
              <span class="fc-rate-title">🔵 سهلة جداً</span>
              <span class="fc-rate-time">${intervals[5]}</span>
              <kbd>4</kbd>
            </button>
          </div>
          <div class="fc-kbd-legend">اختصارات لوحة المفاتيح: <kbd>Space</kbd> قلب البطاقة • <kbd>1–4</kbd> التقييم • <kbd>Z</kbd> تراجع</div>
        </div>
      </div>
    `;
  }

  function renderSummaryView() {
    const sess = uiState.session || { reviewedCount: 0, ratingsCount: {}, newlyMastered: 0, currId: uiState.currId };
    const stats = loadStats();
    const spec = SPEC_BY_ID.get(sess.currId) || SUBJECT_SPECS[0];
    const goodPlus = (sess.ratingsCount[4] || 0) + (sess.ratingsCount[5] || 0);
    const retentionPct = sess.reviewedCount > 0 ? Math.round((goodPlus / sess.reviewedCount) * 100) : 100;
    const goalDone = stats.todayReviewed >= stats.dailyGoal;

    return `
      <div class="fc-summary-wrap">
        <div class="fc-summary-hero">
          <div class="fc-summary-medal">${goalDone ? '🏆' : '🎉'}</div>
          <h3>أحسنت! أتممت جلسة المراجعة بنجاح</h3>
          <p>${spec.icon} ${esc(spec.fullName)}</p>
        </div>

        <div class="fc-summary-grid">
          <div class="fc-scope-stat is-due"><strong>${sess.reviewedCount}</strong><span>بطاقة تمت مراجعتها</span></div>
          <div class="fc-scope-stat is-mastered"><strong>${retentionPct}%</strong><span>نسبة التذكر المتقن</span></div>
          <div class="fc-scope-stat is-new"><strong>${sess.newlyMastered}</strong><span>بطاقات جديدة أُتقِنت</span></div>
          <div class="fc-scope-stat is-learning"><strong>🔥 ${stats.streakDays}</strong><span>سلسلة الأيام (${stats.todayReviewed}/${stats.dailyGoal} اليوم)</span></div>
        </div>

        <div class="fc-summary-breakdown">
          <span>🔁 أعدها: <strong>${sess.ratingsCount[1] || 0}</strong></span>
          <span>🟠 صعبة: <strong>${sess.ratingsCount[3] || 0}</strong></span>
          <span>🟢 جيدة: <strong>${sess.ratingsCount[4] || 0}</strong></span>
          <span>🔵 سهلة: <strong>${sess.ratingsCount[5] || 0}</strong></span>
        </div>

        <div class="fc-summary-actions">
          <button type="button" class="btn btn-primary" data-action="fc-open-view" data-arg="setup" style="font-weight:800;">📚 بدء جلسة أخرى</button>
          <button type="button" class="btn btn-secondary" data-action="fc-open-view" data-arg="hub" style="font-weight:800;">🏠 مركز البطاقات</button>
          <button type="button" class="btn btn-secondary" data-action="fc-open-reports" style="font-weight:800;">📊 عرض في التقارير</button>
        </div>
      </div>
    `;
  }

  function renderBrowseView() {
    const id = Number(uiState.currId) || 3;
    const spec = SPEC_BY_ID.get(id) || SUBJECT_SPECS[0];
    const deck = filterDeck(buildDeckForSubject(id));
    const srsMap = loadSRSMap();
    const stats = loadStats();
    const bookmarkSet = new Set(stats.bookmarks || []);
    const now = Date.now();
    const q = uiState.browseSearch.trim();

    const filtered = deck.filter((c) => {
      const s = getCardSRS(c.id, srsMap);
      if (uiState.browseStatus === 'due' && (s.state === 'new' || s.due > now)) return false;
      if (uiState.browseStatus === 'mastered' && s.state !== 'mastered') return false;
      if (uiState.browseStatus === 'starred' && !bookmarkSet.has(c.id)) return false;
      if (uiState.browseStatus === 'custom' && c.source !== 'custom') return false;
      if (q) {
        const hay = `${c.front} ${c.frontSub} ${c.back} ${c.extra} ${c.chapterTitle} ${c.lessonTitle}`;
        if (typeof matchesNormalizedQuery === 'function') return matchesNormalizedQuery(hay, q);
        return hay.toLowerCase().includes(q.toLowerCase());
      }
      return true;
    });

    const shown = filtered.slice(0, 80);

    return `
      <div class="fc-browse-wrap">
        <div class="fc-subview-nav">
          <button type="button" class="btn btn-secondary btn-sm" data-action="fc-open-view" data-arg="setup">← العودة لإعداد الجلسة</button>
          <div class="fc-subview-title">📋 متصفح بطاقات ${spec.icon} ${esc(spec.name)} (${filtered.length})</div>
          <div class="fc-subview-actions">
            <button type="button" class="btn btn-primary btn-sm" data-action="fc-open-editor">➕ بطاقة مخصصة</button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="fc-print-deck">🖨️ طباعة A4</button>
          </div>
        </div>

        <div class="fc-browse-toolbar">
          <input type="search" id="fcBrowseSearchInput" class="form-control" placeholder="ابحث في الأسئلة أو الإجابات أو الصفحات..." value="${esc(uiState.browseSearch)}" data-input-action="fc-set-browse-search">
          <div class="fc-pills-row">
            ${[
              ['all', 'الكل'],
              ['due', 'مستحقة'],
              ['mastered', 'متقَنة'],
              ['starred', 'مميزة ⭐'],
              ['custom', 'بطاقاتي ✍️']
            ].map(([k, lbl]) => `
              <button type="button" class="fc-pill-btn ${uiState.browseStatus === k ? 'active' : ''}" data-action="fc-set-browse-status" data-arg="${k}">${lbl}</button>
            `).join('')}
          </div>
        </div>

        <div class="fc-browse-list">
          ${shown.length === 0 ? `<div class="fc-empty-note">لا توجد بطاقات مطابقة لخيارات البحث الحالية.</div>` : shown.map((c) => {
            const s = getCardSRS(c.id, srsMap);
            const starred = bookmarkSet.has(c.id);
            return `
              <div class="fc-browse-item">
                <div class="fc-browse-item-head">
                  <div class="fc-card-badges">
                    <span class="fc-badge fc-badge-source">${esc(c.sourceLabel)}</span>
                    ${c.chapterTitle ? `<span class="fc-badge fc-badge-chap">${esc(c.chapterTitle)}</span>` : ''}
                    ${c.page ? `<span class="fc-badge fc-badge-page">ص ${esc(c.page)}</span>` : ''}
                    <span class="fc-badge fc-badge-state is-${s.state}">${STATE_LABELS[s.state] || 'جديدة'}</span>
                  </div>
                  <div class="fc-browse-item-actions">
                    <button type="button" class="fc-icon-btn ${starred ? 'is-starred' : ''}" data-action="fc-toggle-bookmark" data-arg="${esc(c.id)}" title="نجمة">${starred ? '⭐' : '☆'}</button>
                    ${s.state !== 'new' ? `<button type="button" class="btn btn-secondary btn-sm" data-action="fc-reset-card-srs" data-arg="${esc(c.id)}" title="إعادة جدولة البطاقة كجديدة">↺</button>` : ''}
                    ${c.source === 'custom' ? `
                      <button type="button" class="btn btn-secondary btn-sm" data-action="fc-open-editor" data-arg="${esc(c.id)}">✏️</button>
                      <button type="button" class="btn btn-secondary btn-sm" data-action="fc-delete-custom-card" data-arg="${esc(c.id)}" style="color:var(--danger);">🗑️</button>
                    ` : ''}
                  </div>
                </div>
                <div class="fc-browse-q"><strong>س:</strong> ${formatCardRichText(c.front, c.currId)}</div>
                <div class="fc-browse-a"><strong>ج:</strong> ${formatCardRichText(c.back, c.currId)}</div>
              </div>
            `;
          }).join('')}
          ${filtered.length > 80 ? `<div class="fc-empty-note">يُعرض أول 80 بطاقة من أصل ${filtered.length} — استخدم البحث لتضييق النتائج.</div>` : ''}
        </div>
      </div>
    `;
  }

  function renderEditorView() {
    const existing = uiState.editingCustomId
      ? loadCustomCards().find((c) => c.id === uiState.editingCustomId)
      : null;
    const currId = existing ? Number(existing.currId) : (Number(uiState.currId) || 3);
    const chapters = resolveChapters(currId);
    const chapVal = existing && existing.chapterId ? String(existing.chapterId) : (uiState.chapterId !== 'all' ? String(uiState.chapterId) : 'all');

    return `
      <div class="fc-editor-wrap">
        <div class="fc-subview-nav">
          <button type="button" class="btn btn-secondary btn-sm" data-action="fc-open-view" data-arg="setup">← إلغاء وعودة</button>
          <div class="fc-subview-title">${existing ? '✏️ تعديل بطاقة مخصصة' : '➕ إضافة بطاقة مراجعة مخصصة'}</div>
          <div></div>
        </div>

        <div class="fc-editor-card">
          <div class="fc-field-row">
            <div class="fc-field">
              <label for="fcCustomCurrSelect">المادة الدراسية:</label>
              <select id="fcCustomCurrSelect" class="form-control">
                ${SUBJECT_SPECS.map((s) => `<option value="${s.id}" ${s.id === currId ? 'selected' : ''}>${s.icon} ${esc(s.fullName)}</option>`).join('')}
              </select>
            </div>
            <div class="fc-field">
              <label for="fcCustomChapSelect">الفصل / الوحدة (اختياري):</label>
              <select id="fcCustomChapSelect" class="form-control">
                <option value="all" ${chapVal === 'all' ? 'selected' : ''}>عام للمادة</option>
                ${chapters.map((ch) => `<option value="${esc(ch.id)}" ${chapVal === String(ch.id) ? 'selected' : ''}>${esc(ch.title)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="fc-field">
            <label for="fcCustomFrontInput">السؤال / الوجه الأمامي للبطاقة:</label>
            <textarea id="fcCustomFrontInput" class="form-control" rows="3" placeholder="اكتب السؤال أو المصطلح أو القاعدة التي تريد استذكارها...">${esc(existing ? existing.front : '')}</textarea>
          </div>

          <div class="fc-field">
            <label for="fcCustomBackInput">الإجابة النموذجية / الوجه الخلفي:</label>
            <textarea id="fcCustomBackInput" class="form-control" rows="4" placeholder="اكتب الإجابة المختصرة الدقيقة أو القانون والمثال...">${esc(existing ? existing.back : '')}</textarea>
          </div>

          <div class="fc-field">
            <label for="fcCustomHintInput">تلميح مساعد (اختياري):</label>
            <input type="text" id="fcCustomHintInput" class="form-control" placeholder="مثال: رقم الصفحة أو كلمة مفتاحية..." value="${esc(existing ? (existing.hint || '') : '')}">
          </div>

          <div class="fc-editor-actions">
            <button type="button" class="btn btn-primary" data-action="fc-save-custom-card" style="font-weight:800;">💾 حفظ البطاقة وإدراجها في التكرار المتباعد</button>
            <button type="button" class="btn btn-secondary" data-action="fc-open-view" data-arg="setup">إلغاء</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderModalBody() {
    const body = document.getElementById('flashcardsModalBody');
    if (!body) return;

    if (uiState.isLoading) {
      const spec = SPEC_BY_ID.get(uiState.currId);
      body.innerHTML = `
        <div class="lazy-loading-card">
          <div class="lazy-spinner" aria-hidden="true"></div>
          <div style="font-weight:800;font-size:0.95rem;color:var(--slate-800);">جارٍ تجهيز بطاقات ${esc(spec ? spec.name : 'المادة')}...</div>
          <div style="font-size:0.78rem;color:var(--slate-500);">استخلاص القواعد وأسئلة الفصول والتمارين أوفلاين</div>
        </div>
      `;
      return;
    }

    if (uiState.view === 'setup') {
      body.innerHTML = renderSetupView();
    } else if (uiState.view === 'study') {
      body.innerHTML = renderStudyView();
    } else if (uiState.view === 'summary') {
      body.innerHTML = renderSummaryView();
    } else if (uiState.view === 'browse') {
      body.innerHTML = renderBrowseView();
      const inp = document.getElementById('fcBrowseSearchInput');
      if (inp && uiState.browseSearch) {
        inp.focus();
        const len = inp.value.length;
        try { inp.setSelectionRange(len, len); } catch (_) {}
      }
    } else if (uiState.view === 'editor') {
      body.innerHTML = renderEditorView();
    } else {
      body.innerHTML = renderHubView();
    }
  }

  // -----------------------------------------------------------------------
  // اختصارات لوحة المفاتيح داخل مسرح المراجعة
  // -----------------------------------------------------------------------
  function bindKeyboardShortcuts() {
    if (uiState.keydownBound) return;
    uiState.keydownBound = true;
    window.addEventListener('keydown', (e) => {
      const modal = document.getElementById('flashcardsModal');
      if (!modal || modal.classList.contains('hidden')) return;
      if (uiState.view !== 'study' || !uiState.session) return;

      const tag = (document.activeElement && document.activeElement.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        flipCard();
        return;
      }
      if (e.key === 'z' || e.key === 'Z' || e.key === 'ئ') {
        if (uiState.lastUndoSnapshot) {
          e.preventDefault();
          undoLastRating();
        }
        return;
      }
      if (!uiState.session.flipped) return;
      if (e.key === '1') { e.preventDefault(); rateCurrentCard(1); }
      else if (e.key === '2') { e.preventDefault(); rateCurrentCard(3); }
      else if (e.key === '3') { e.preventDefault(); rateCurrentCard(4); }
      else if (e.key === '4') { e.preventDefault(); rateCurrentCard(5); }
    });
  }

  function init() {
    bindKeyboardShortcuts();
    syncDueBadges();
  }

  return {
    SUBJECT_SPECS,
    init,
    open,
    close,
    buildDeckForSubject,
    computeNextSM2,
    previewIntervals,
    getCardSRS,
    exportState,
    importState,
    getSummaryForReport,
    syncDueBadges,
    selectSubjectFromHub,
    quickStartTodayReview,
    quickOpenStarred,
    changeSetupSubject,
    changeSetupChapter,
    changeSetupLesson,
    setSourceFilter,
    setStudyMode,
    setSessionLimit,
    setDailyGoal,
    startSession,
    flipCard,
    toggleHint,
    rateCurrentCard,
    undoLastRating,
    toggleBookmark,
    resetCardSRS,
    openView,
    openEditor(cardId = null) {
      uiState.editingCustomId = cardId;
      uiState.view = 'editor';
      renderModalBody();
    },
    setBrowseSearch(val) {
      uiState.browseSearch = String(val || '');
      renderModalBody();
    },
    setBrowseStatus(st) {
      uiState.browseStatus = st || 'all';
      renderModalBody();
    },
    saveCustomCardFromForm,
    deleteCustomCard,
    openSourceLesson,
    printCurrentDeckA4,
    speakCardFront() {
      const card = uiState.session && uiState.session.queue[uiState.session.index];
      if (card) speakCardText(card.front, card.currId);
    },
    speakCardBack() {
      const card = uiState.session && uiState.session.queue[uiState.session.index];
      if (card) speakCardText(card.back, card.currId);
    }
  };
})();

window.openFlashcardsModal = function (options = {}) {
  return window.FlashcardsEngine.open(options);
};

window.closeFlashcardsModal = function () {
  return window.FlashcardsEngine.close();
};

window.openFlashcardsForCurrentLesson = function () {
  const currId = (typeof appData === 'object' && appData && Number(appData.currentCurriculumId)) || 3;
  const lessonId = (typeof appData === 'object' && appData && appData.currentLessonId) || null;
  let chapterId = 'all';
  if (lessonId && typeof getCurriculumChapters === 'function') {
    const chs = getCurriculumChapters(currId) || [];
    const foundCh = chs.find((ch) => (ch.lessons || []).some((l) => String(l.id) === String(lessonId)));
    if (foundCh) chapterId = foundCh.id;
  }
  return window.FlashcardsEngine.open({
    currId,
    chapterId,
    lessonId: lessonId || 'all',
    view: 'setup'
  });
};
window.__FLASHCARDS_MODULE_READY__ = true;
