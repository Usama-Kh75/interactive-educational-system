// =========================================================================
// منشئ اختبار الفصل المخصص (Custom Chapter Quiz Builder)
// يعمل أوفلاين 100% لجميع المناهج التسعة (64 فصلاً ووحدة) مع التوزيع المتوازن
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

window.CustomQuizBuilder = (() => {
  const SUBJECT_LABELS = {
    3: 'اللغة الإنجليزية (English for Iraq)',
    4: 'اللغة العربية - الجزء الأول',
    5: 'اللغة العربية - الجزء الثاني',
    6: 'التربية الإسلامية وأحكام التلاوة',
    7: 'مادة الفيزياء',
    8: 'مادة الرياضيات',
    9: 'مادة الاجتماعيات',
    10: 'مادة الكيمياء',
    11: 'مادة علم الأحياء'
  };

  const DIFFICULTY_LABELS = {
    all: 'جميع المستويات',
    easy: 'سهل',
    medium: 'متوسط',
    hard: 'متقدم'
  };

  const state = {
    currId: 3,
    chapterId: null,
    chapterTitle: '',
    lessons: [],
    poolsByLesson: new Map(),
    selectedLessonIds: new Set(),
    difficulty: 'all',
    mode: 'instant', // 'instant' | 'timed'
    count: 10,
    includeAnswerKeyInPrint: false,
    loadToken: 0,
    isLoading: false
  };

  let generatedIdCounter = 900001;

  // -----------------------------------------------------------------------
  // دوال مساعدة للتطبيع واستخراج النصوص والصفحات
  // -----------------------------------------------------------------------
  function normText(txt) {
    if (typeof normalizeArabicSearchText === 'function') {
      return normalizeArabicSearchText(txt);
    }
    return String(txt || '')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[إأآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanDedupKey(txt) {
    return normText(txt)
      .replace(/^(?:س\s*\d+|q\s*\d+|\d+|[\u0660-\u0669]+)\s*[).:\-–—]\s*/i, '')
      .replace(/[^\w\u0600-\u06ff]+/g, ' ')
      .trim();
  }

  function shuffleArray(arr) {
    const copy = Array.isArray(arr) ? [...arr] : [];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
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

  function resolveChaptersArray(currId) {
    const id = Number(currId);
    if (typeof getCurriculumChapters === 'function') {
      const list = getCurriculumChapters(id);
      if (Array.isArray(list) && list.length > 0) return list;
    }
    if (id === 4) return window.ARABIC_CURRICULUM_P1 || [];
    if (id === 5) return window.ARABIC_CURRICULUM_P2 || [];
    if (id === 6) return window.ISLAMIC_CURRICULUM || [];
    if (id === 7) return window.PHYSICS_CURRICULUM || [];
    if (id === 8) return window.MATH_CURRICULUM || [];
    if (id === 9) return window.SOCIAL_CURRICULUM || [];
    if (id === 10) return window.CHEMISTRY_CURRICULUM || [];
    if (id === 11) return window.BIOLOGY_CURRICULUM || [];
    return window.CURRICULUM_DATA || [];
  }

  function resolveSubjectRulesArray(currId) {
    const id = Number(currId);
    if (id === 3) return window.GRAMMAR_RULES || [];
    if (id === 4 || id === 5) return window.ARABIC_GRAMMAR_RULES || [];
    if (id === 6) return window.ISLAMIC_RULES || [];
    if (id === 7) return window.PHYSICS_RULES || [];
    if (id === 8) return window.MATH_RULES || [];
    if (id === 9) return window.SOCIAL_TERMS_BANK || [];
    if (id === 10) return window.CHEMISTRY_RULES || [];
    if (id === 11) return window.BIOLOGY_RULES || [];
    return [];
  }

  function getLessonPageInfo(lesson) {
    const sbPages = [];
    const abPages = [];
    (lesson.chunks || []).forEach((ck) => {
      if (ck && ck.is_activity_book) {
        const p = Number(ck.activity_book_page || ck.page || 0);
        if (p > 0) abPages.push(p);
      } else if (ck && ck.page) {
        const p = Number(ck.page);
        if (p > 0) sbPages.push(p);
      }
    });
    if (Array.isArray(lesson.activity_book_pages)) {
      lesson.activity_book_pages.forEach((p) => {
        const num = Number(p);
        if (num > 0) abPages.push(num);
      });
    }
    const uniqueSb = [...new Set(sbPages)].sort((a, b) => a - b);
    const uniqueAb = [...new Set(abPages)].sort((a, b) => a - b);
    const primaryPages = uniqueSb.length > 0 ? uniqueSb : uniqueAb;
    let label = '';
    if (primaryPages.length === 1) {
      label = `ص ${primaryPages[0]}`;
    } else if (primaryPages.length > 1) {
      label = `ص ${primaryPages[0]}–${primaryPages[primaryPages.length - 1]}`;
    }
    return {
      sbPages: uniqueSb,
      abPages: uniqueAb,
      firstPage: primaryPages[0] || 1,
      rangeLabel: label
    };
  }

  function extractPagesFromText(text) {
    const s = String(text || '');
    const sbPages = [];
    const abPages = [];
    const anyPages = [];
    let m;
    const abRe = /\bAB\s*Pages?\s*(\d+)(?:\s*[-–&,و]\s*(\d+))?/gi;
    while ((m = abRe.exec(s)) !== null) {
      abPages.push(Number(m[1]));
      if (m[2]) abPages.push(Number(m[2]));
    }
    const sbRe = /\bSB\s*Pages?\s*(\d+)(?:\s*[-–&,و]\s*(\d+))?/gi;
    while ((m = sbRe.exec(s)) !== null) {
      sbPages.push(Number(m[1]));
      if (m[2]) sbPages.push(Number(m[2]));
    }
    const genRe = /(?:Page|Pages|ص\.?|صفحة|الصفحة)\s*(\d+)(?:\s*[-–&,و]\s*(\d+))?/gi;
    while ((m = genRe.exec(s)) !== null) {
      anyPages.push(Number(m[1]));
      if (m[2]) anyPages.push(Number(m[2]));
    }
    return { sbPages, abPages, anyPages };
  }

  function extractLessonRefNumber(text) {
    const s = String(text || '');
    const m1 = s.match(/Lesson\s*(\d+)/i);
    if (m1) return Number(m1[1]);
    const m2 = s.match(/الدرس\s*(?:رقم\s*)?(\d+)/);
    if (m2) return Number(m2[1]);
    return null;
  }

  function buildLessonMatcherIndex(chapter) {
    const lessons = (chapter && Array.isArray(chapter.lessons)) ? chapter.lessons : [];
    return lessons.map((les) => {
      const pInfo = getLessonPageInfo(les);
      const titleNorm = normText(les.title);
      const headingNorm = normText((les.chunks || []).map(c => c.heading || '').join(' '));
      const bodyNorm = normText(
        (les.summary || '') + ' ' +
        (les.chunks || []).map(c =>
          (c.text || '') + ' ' +
          (c.exercises || []).map(ex =>
            (ex.title || '') + ' ' +
            (ex.questions || []).map(qq => (qq.q || '') + ' ' + (qq.a || '')).join(' ')
          ).join(' ')
        ).join(' ')
      );
      return {
        lesson: les,
        sbPages: new Set(pInfo.sbPages),
        abPages: new Set(pInfo.abPages),
        firstPage: pInfo.firstPage,
        titleNorm,
        headingNorm,
        bodyNorm
      };
    });
  }

  function matchQuestionToLesson(q, matcherIndex) {
    if (!matcherIndex || matcherIndex.length === 0) return null;
    if (q.lessonId !== undefined && q.lessonId !== null) {
      const direct = matcherIndex.find(item => String(item.lesson.id) === String(q.lessonId));
      if (direct) {
        return {
          lesson: direct.lesson,
          page: q.page || direct.firstPage
        };
      }
    }

    const combined = `${q.question || ''} ${q.explanation || ''}`;
    const { sbPages, abPages, anyPages } = extractPagesFromText(combined);
    const allPages = [...new Set([...sbPages, ...anyPages])];
    const correctOpt = (Array.isArray(q.options) && q.options[q.correct !== undefined ? q.correct : q.answer]) || '';
    const tokens = normText(`${combined} ${correctOpt}`)
      .split(/[^a-z0-9\u0600-\u06ff]+/)
      .filter(t => t.length >= 3);

    const scoreKeywords = (lm) => {
      let sc = 0;
      for (const tk of tokens) {
        if (lm.titleNorm.includes(tk)) sc += 3;
        if (lm.headingNorm.includes(tk)) sc += 2;
        if (lm.bodyNorm.includes(tk)) sc += 1;
      }
      return sc;
    };

    const pickBest = (cands) => {
      if (cands.length === 1) return cands[0];
      let best = cands[0];
      let bestSc = -1;
      for (const c of cands) {
        const sc = scoreKeywords(c);
        if (sc > bestSc) {
          bestSc = sc;
          best = c;
        }
      }
      return best;
    };

    let matched = null;
    const lNum = extractLessonRefNumber(combined);
    if (lNum !== null) {
      const re = new RegExp(`(?:Lesson|الدرس)\\s*(?:\\d+-)?${lNum}\\b`, 'i');
      const refCand = matcherIndex.filter(lm => re.test(lm.lesson.title || ''));
      if (refCand.length > 0) matched = pickBest(refCand);
    }

    if (!matched && allPages.length > 0) {
      const sbCand = matcherIndex.filter(lm => allPages.some(p => lm.sbPages.has(p)));
      if (sbCand.length > 0) {
        matched = pickBest(sbCand);
      } else if (abPages.length > 0 || anyPages.length > 0) {
        const checkAb = abPages.length > 0 ? abPages : anyPages;
        const abCand = matcherIndex.filter(lm => checkAb.some(p => lm.abPages.has(p)));
        if (abCand.length > 0) matched = pickBest(abCand);
      }
    }

    if (!matched && allPages.length > 0) {
      let bestDist = 999;
      let nearCands = [];
      for (const lm of matcherIndex) {
        let minD = 999;
        for (const p of allPages) {
          for (const lp of lm.sbPages) {
            const d = Math.abs(lp - p);
            if (d < minD) minD = d;
          }
        }
        if (minD <= 3) {
          if (minD < bestDist) {
            bestDist = minD;
            nearCands = [lm];
          } else if (minD === bestDist) {
            nearCands.push(lm);
          }
        }
      }
      if (nearCands.length > 0) matched = pickBest(nearCands);
    }

    if (!matched) {
      let best = null;
      let bestSc = 0;
      for (const lm of matcherIndex) {
        const sc = scoreKeywords(lm);
        if (sc > bestSc) {
          bestSc = sc;
          best = lm;
        }
      }
      matched = best || matcherIndex[0];
    }

    return {
      lesson: matched.lesson,
      page: q.page || sbPages[0] || anyPages[0] || abPages[0] || matched.firstPage || 1
    };
  }

  // إثراء أسئلة بنك الاختبارات الحالي بوسوم الموضوع والصفحة لاستخدامها في quizzes.js
  function enrichBankQuestions(currId, chapterId, questions) {
    const chaps = resolveChaptersArray(currId);
    const chapter = chaps.find(c => Number(c.id) === Number(chapterId));
    if (!chapter || !Array.isArray(questions)) return questions || [];
    const matcherIndex = buildLessonMatcherIndex(chapter);

    return questions.map((q) => {
      const m = matchQuestionToLesson(q, matcherIndex);
      return {
        ...q,
        lessonId: q.lessonId || (m && m.lesson ? m.lesson.id : null),
        lessonTitle: q.lessonTitle || q.topic || (m && m.lesson ? m.lesson.title : chapter.title),
        page: q.page || (m ? m.page : null),
        difficulty: q.difficulty || 'medium',
        source: q.source || 'bank'
      };
    });
  }

  // -----------------------------------------------------------------------
  // محرك استخراج الأسئلة التكميلية الذكية من تمارين ومفاهيم الدروس
  // -----------------------------------------------------------------------
  function stripLeadingQuestionNumber(str) {
    return String(str || '')
      .replace(/^\s*(?:س\s*\d+|q\s*\d+|[\d\u0660-\u0669]+)\s*[).:\-–—]+\s*/i, '')
      .replace(/^\s*[-•●▪]\s*/, '')
      .trim();
  }

  function stripAnswerPrefixes(str) {
    return String(str || '')
      .replace(/^\s*(?:الحل النموذجي|الجواب النموذجي|الإجابة النموذجية|الجواب|الإجابة|الحل|Answer|Solution)\s*[:：\-–]?\s*/i, '')
      .trim();
  }

  function isOpenEndedPrompt(qText, exTitle) {
    const combined = `${exTitle || ''} ${qText || ''}`;
    return /(?:اكتب إنشاء|اكتب مقال|اكتب فقرة|اكتب رسالة|ناقش مع زملائك|تحاور مع|ارسم مخططاً|ارسم خريطة|عبر بأسلوبك|لخص القصة|أعرب الجمل الآتية إعراباً كاملاً|write an email|write a paragraph|write a story|write about|work with a partner|in pairs|discuss with|roleplay)/i.test(combined);
  }

  function extractShortCoreAnswer(rawAns) {
    if (!rawAns) return '';
    let s = stripAnswerPrefixes(rawAns);
    if (!s) return '';

    // إذا كان الجواب متعدد الأسطر، نتجاهل المقدمات التوضيحية التي تنتهي بنقطتين أو القوائم الطويلة
    const lines = s.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length > 1) {
      if (lines.length >= 4 && lines[0].length > 45) return '';
      if (/[:：]\s*$/.test(lines[0])) return '';
      if (/^[•\-*1-9١-٩📌📐🔹✅]/.test(lines[0])) return '';
      s = lines[0];
    }

    // إزالة علامات الاختيار الجاهزة مثل [✓] أو (✓) حتى لا تكشف الإجابة داخل الخيار
    s = s
      .replace(/\[\s*[✓✔]\s*\]/g, '')
      .replace(/\(\s*[✓✔]\s*\)/g, '')
      .replace(/[✓✔]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (/[:：]\s*$/.test(s)) return '';
    if (s.length > 98 || s.length < 1) return '';
    return s;
  }

  function detectBinaryOptionPair(ansText, qText) {
    const aNorm = normText(ansText);
    const qNorm = normText(qText);
    if (/^(?:صح|صحيحة|صواب)\b/.test(aNorm) || /^(?:خطأ|خاطئة)\b/.test(aNorm)) {
      const isCorrect = /^(?:صح|صحيحة|صواب)\b/.test(aNorm);
      return {
        options: ['صح (عبارة صحيحة)', 'خطأ (عبارة خاطئة)'],
        correct: isCorrect ? 0 : 1
      };
    }
    if (/^(?:نعم)\b/.test(aNorm) || /^(?:لا|كلا)\b/.test(aNorm)) {
      if (/^(?:هل|أ)/.test(qNorm) || qNorm.includes('نعم ام لا') || qNorm.includes('نعم أو لا')) {
        return {
          options: ['نعم', 'لا'],
          correct: /^(?:نعم)\b/.test(aNorm) ? 0 : 1
        };
      }
    }
    if (/^(?:true|t)\b/i.test(aNorm) || /^(?:false|f)\b/i.test(aNorm)) {
      if (/\b(?:true|false|t\/f)\b/i.test(qText || '') || /^(?:true|false)$/i.test(aNorm)) {
        return {
          options: ['True', 'False'],
          correct: /^(?:true|t)\b/i.test(aNorm) ? 0 : 1
        };
      }
    }
    if (/^(?:yes)\b/i.test(aNorm) || /^(?:no)\b/i.test(aNorm)) {
      if (aNorm === 'yes' || aNorm === 'no') {
        return {
          options: ['Yes', 'No'],
          correct: aNorm === 'yes' ? 0 : 1
        };
      }
    }
    return null;
  }

  function classifyAnswerStyle(ans) {
    const s = String(ans || '').trim();
    const hasAr = /[\u0600-\u06FF]/.test(s);
    const hasEn = /[A-Za-z]/.test(s);
    const isNumeric = /^[\s+\-−=().,/\\^%°0-9\u0660-\u0669]+(?:\s*(?:cm|m|km|kg|g|s|ms|N|J|W|Hz|m\/s|°|سم|م|كم|كغم|غم|ث|نيوتن|جول|واط|هرتز|درجة|وحدة)?)?$/i.test(s);
    if (isNumeric) return 'numeric';
    if (hasEn && !hasAr) return 'en';
    if (hasAr && !hasEn) return 'ar';
    return 'mixed';
  }

  function synthesizeNumericDistractors(correctAns) {
    const m = String(correctAns || '').match(/^([^\d\-−]*)([\-−]?\d+(?:\.\d+)?)(.*)$/);
    if (!m) return [];
    const prefix = m[1] || '';
    const num = parseFloat(m[2].replace('−', '-'));
    const suffix = m[3] || '';
    if (Number.isNaN(num)) return [];

    const isInt = Number.isInteger(num);
    const abs = Math.abs(num);
    const deltas = abs >= 100
      ? [-20, -10, 10, 20, 15, -15]
      : abs >= 20
        ? [-5, -3, 3, 5, 4, -4]
        : abs >= 5
          ? [-2, -1, 1, 2, 3, -3]
          : [-1, 1, 2, -2, 0.5, -0.5];

    const out = [];
    const seen = new Set([normText(correctAns)]);
    for (const d of deltas) {
      let cand = num + d;
      if (num >= 0 && cand < 0) cand = Math.abs(cand) + 1;
      const valStr = isInt ? String(Math.round(cand)) : String(Number(cand.toFixed(2)));
      const full = `${prefix}${valStr}${suffix}`.trim();
      const k = normText(full);
      if (!seen.has(k)) {
        seen.add(k);
        out.push(full);
      }
      if (out.length >= 3) break;
    }
    return out;
  }

  function resolveExistingMcqCorrectIndex(options, rawAnswer) {
    if (!Array.isArray(options) || options.length < 2) return -1;
    const cleanedAns = stripAnswerPrefixes(rawAnswer);
    const ansNorm = normText(cleanedAns);
    if (!ansNorm) return -1;

    // 1. تطابق مباشر مع أحد الخيارات
    let idx = options.findIndex(opt => normText(opt) === ansNorm);
    if (idx !== -1) return idx;

    // 2. إزالة بادئة الحرف (أ) أو (A)
    const strippedLetter = ansNorm.replace(/^[أبجدهـa-d]\s*[).:\-]\s*/i, '').trim();
    if (strippedLetter) {
      idx = options.findIndex(opt => normText(opt) === strippedLetter);
      if (idx !== -1) return idx;
    }

    // 3. تطابق احتوائي واضح لنص الخيار داخل الإجابة
    const letterPrefix = ansNorm.match(/^([أبجدهa-d])(?:\s*[).:\-]|\s|$)/i);
    if (letterPrefix) {
      const mapIdx = { 'أ': 0, 'ا': 0, 'a': 0, 'ب': 1, 'b': 1, 'ج': 2, 'c': 2, 'د': 3, 'd': 3, 'ه': 4, 'e': 4 };
      const mapped = mapIdx[letterPrefix[1].toLowerCase()];
      if (mapped !== undefined && mapped < options.length) return mapped;
    }

    let bestIdx = -1;
    let bestLen = 0;
    options.forEach((opt, i) => {
      const oNorm = normText(opt);
      if (oNorm.length >= 2 && (ansNorm.includes(oNorm) || oNorm.includes(ansNorm))) {
        if (oNorm.length > bestLen) {
          bestLen = oNorm.length;
          bestIdx = i;
        }
      }
    });
    return bestIdx;
  }

  function estimateExerciseDifficulty(qText, exTitle, chunk) {
    const combined = `${exTitle || ''} ${chunk && chunk.heading ? chunk.heading : ''} ${qText || ''}`;
    if (/(?:تفكير ناقد|ناقد|تحد|فكر|أثبت|برهن|علل|فسر|قارن|challenge|critical|explain why)/i.test(combined) || (chunk && chunk.is_review)) {
      return 'hard';
    }
    if (/(?:_{2,}|\.{3,}|أكمل|اختر|المرادف|المعاكس|مضاد|مفرد|جمع|opposite|synonym|complete|fill in)/i.test(combined) || String(qText || '').length < 65) {
      return 'easy';
    }
    return 'medium';
  }

  function stripOptionLetterPrefix(optText) {
    return String(optText || '')
      .replace(/^\s*(?:\([أبجدهـa-fA-F]\)|[أبجدهـa-fA-F]\s*[).:\-–—]+)\s*/i, '')
      .trim();
  }

  function cleanExistingOptionsList(options) {
    if (!Array.isArray(options)) return [];
    const hasLetterPrefixes = options.filter(o => /^\s*(?:\([أبجدهـa-fA-F]\)|[أبجدهـa-fA-F]\s*[).:\-–—]+)/i.test(String(o || ''))).length >= 2;
    return options.map((o) => {
      const base = hasLetterPrefixes ? stripOptionLetterPrefix(o) : String(o || '').trim();
      return base.replace(/\[\s*[✓✔]\s*\]|\(\s*[✓✔]\s*\)|[✓✔]/g, '').replace(/\s+/g, ' ').trim();
    });
  }

  function buildExerciseQuestionPrompt(rawQ, exTitle) {
    let qClean = stripLeadingQuestionNumber(rawQ);
    if (!qClean) return '';
    const titleClean = String(exTitle || '')
      .replace(/^\s*(?:نشاط|تمرين|تدريب|سؤال)\s*[\d٠-٩]*\s*[:：\-–]?\s*/i, '')
      .replace(/\((?:صفحة|ص\.?|Page|SB|AB)[^)]*\)/gi, '')
      .replace(/[:：\s]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const needsContext =
      qClean.length < 22 ||
      /[=:]$/.test(qClean) ||
      (/^(?:1\.|أ\.|•)/.test(String(rawQ || '').trim()) && qClean.split(/\s+/).length <= 4);

    if (needsContext && titleClean && titleClean.length >= 6 && titleClean.length <= 120) {
      if (!normText(qClean).includes(normText(titleClean).slice(0, 16))) {
        return `${titleClean}: ${qClean}`;
      }
    }
    return qClean;
  }

  function collectAnswerCandidatesForScope(lessons) {
    const out = [];
    (lessons || []).forEach((les) => {
      (les.chunks || []).forEach((ck) => {
        (ck.exercises || []).forEach((ex) => {
          (ex.questions || []).forEach((qq) => {
            const core = extractShortCoreAnswer(qq.a);
            if (core && !detectBinaryOptionPair(core, qq.q || '')) {
              out.push({
                text: core,
                style: classifyAnswerStyle(core),
                lessonId: les.id,
                exTitle: ex.title || ''
              });
            }
            if (Array.isArray(qq.options)) {
              cleanExistingOptionsList(qq.options).forEach((o) => {
                if (o && o.length <= 95 && !detectBinaryOptionPair(o, '')) {
                  out.push({
                    text: o,
                    style: classifyAnswerStyle(o),
                    lessonId: les.id,
                    exTitle: ex.title || ''
                  });
                }
              });
            }
          });
        });
      });
    });
    return out;
  }

  function pickDistractors(correctAns, preferredPools, fallbackCandidates) {
    const cNorm = normText(correctAns);
    const cStyle = classifyAnswerStyle(correctAns);
    const cLen = String(correctAns).length;
    const seen = new Set([cNorm]);
    const distractors = [];

    const tryAdd = (candText, style) => {
      if (distractors.length >= 3) return;
      const t = String(candText || '').trim();
      if (!t) return;
      const k = normText(t);
      if (!k || seen.has(k)) return;
      if (k.length >= 3 && cNorm.length >= 3 && (k === cNorm || (k.length > 6 && cNorm.includes(k)) || (cNorm.length > 6 && k.includes(cNorm)))) {
        return;
      }
      // توافق اللغة والأسلوب
      if (cStyle === 'en' && style === 'ar') return;
      if (cStyle === 'ar' && style === 'en') return;
      if (cStyle === 'numeric' && style !== 'numeric' && t.length > 28) return;
      // تجنب تفاوت الطول المفرط
      if (cLen <= 25 && t.length > 75) return;
      if (cLen >= 35 && t.length < 8) return;

      seen.add(k);
      distractors.push(t);
    };

    for (const pool of preferredPools) {
      const shuffled = shuffleArray(pool);
      for (const item of shuffled) {
        tryAdd(item.text, item.style || classifyAnswerStyle(item.text));
        if (distractors.length >= 3) break;
      }
      if (distractors.length >= 3) break;
    }

    if (distractors.length < 3 && cStyle === 'numeric') {
      const numSynth = synthesizeNumericDistractors(correctAns);
      for (const s of numSynth) {
        tryAdd(s, 'numeric');
        if (distractors.length >= 3) break;
      }
    }

    if (distractors.length < 3 && Array.isArray(fallbackCandidates)) {
      const shuffledFb = shuffleArray(fallbackCandidates);
      for (const item of shuffledFb) {
        tryAdd(item.text, item.style || classifyAnswerStyle(item.text));
        if (distractors.length >= 3) break;
      }
    }

    return distractors;
  }

  function matchRulesToLessons(currId, chapter, rulesArray) {
    const outByLesson = new Map();
    const lessons = (chapter && Array.isArray(chapter.lessons)) ? chapter.lessons : [];
    if (lessons.length === 0 || !Array.isArray(rulesArray) || rulesArray.length === 0) return outByLesson;

    const matcherIndex = buildLessonMatcherIndex(chapter);

    if (Number(currId) === 3) {
      // قواعد الإنجليزية تملك unit (1..8) و page
      const unitNum = Number(chapter.id) - 189;
      rulesArray.forEach((rule) => {
        if (!rule) return;
        const matchesUnit = Number(chapter.id) === 199 || Number(rule.unit) === unitNum;
        if (!matchesUnit) return;
        let targetLm = matcherIndex[0];
        if (rule.page) {
          const byPage = matcherIndex.find(lm => lm.sbPages.has(Number(rule.page)) || lm.abPages.has(Number(rule.page)));
          if (byPage) targetLm = byPage;
        }
        if (!targetLm) return;
        if (!outByLesson.has(targetLm.lesson.id)) outByLesson.set(targetLm.lesson.id, []);
        outByLesson.get(targetLm.lesson.id).push(rule);
      });
      return outByLesson;
    }

    // باقي المواد: ربط القاعدة بالدرس صاحب أعلى تطابق كلمات مفتاحية في العنوان والملخص
    const chapTitleNorm = normText(chapter.title);
    const chapNumMatch = String(chapter.title || '').match(/(?:الوحدة|الفصل)\s*(الأولى|الثانية|الثالثة|الرابعة|الخامسة|السادسة|السابعة|الثامنة|التاسعة|\d+)/);
    const ordMap = { 'الأولى': 1, 'الثانية': 2, 'الثالثة': 3, 'الرابعة': 4, 'الخامسة': 5, 'السادسة': 6, 'السابعة': 7, 'الثامنة': 8, 'التاسعة': 9 };
    const currentChapNum = chapNumMatch ? (ordMap[chapNumMatch[1]] || Number(chapNumMatch[1])) : null;

    rulesArray.forEach((rule) => {
      if (!rule || !rule.title || !rule.summary) return;
      const catStr = String(rule.category || '');
      const catUnitMatch = catStr.match(/(?:الوحدة|فصل|الفصل)\s*(\d+)/i);
      if (catUnitMatch && currentChapNum && Number(catUnitMatch[1]) !== currentChapNum) {
        return;
      }
      if ((Number(currId) === 4 || Number(currId) === 5) && catStr.includes('الجزء الأول') && Number(currId) === 5) return;
      if ((Number(currId) === 4 || Number(currId) === 5) && catStr.includes('الجزء الثاني') && Number(currId) === 4) return;

      const rTokens = normText(`${rule.title} ${catStr}`)
        .split(/[^a-z0-9\u0600-\u06ff]+/)
        .filter(t => t.length >= 3);
      if (rTokens.length === 0) return;

      let bestLm = null;
      let bestScore = 0;
      matcherIndex.forEach((lm) => {
        let sc = 0;
        let headingHits = 0;
        rTokens.forEach((tk) => {
          if (lm.titleNorm.includes(tk)) { sc += 3; headingHits++; }
          else if (lm.headingNorm.includes(tk)) { sc += 2; headingHits++; }
          else if (lm.bodyNorm.includes(tk)) sc += 0.2;
        });
        if (headingHits === 0) return;
        if (catStr && chapTitleNorm && normText(catStr).split(' ').some(w => w.length >= 4 && chapTitleNorm.includes(w))) {
          sc += 1.5;
        }
        if (sc > bestScore) {
          bestScore = sc;
          bestLm = lm;
        }
      });

      if (bestLm && bestScore >= 3.5) {
        if (!outByLesson.has(bestLm.lesson.id)) outByLesson.set(bestLm.lesson.id, []);
        outByLesson.get(bestLm.lesson.id).push(rule);
      }
    });

    return outByLesson;
  }

  function extractChapterPools(currId, chapterId) {
    const cId = Number(currId);
    const chId = Number(chapterId);
    const chapters = resolveChaptersArray(cId);
    const chapter = chapters.find(c => Number(c.id) === chId) || null;
    if (!chapter) {
      return { chapter: null, lessons: [], poolsByLesson: new Map() };
    }

    const lessons = Array.isArray(chapter.lessons) ? chapter.lessons : [];
    const matcherIndex = buildLessonMatcherIndex(chapter);
    const poolsByLesson = new Map();
    lessons.forEach((les) => {
      poolsByLesson.set(les.id, {
        lesson: les,
        pageInfo: getLessonPageInfo(les),
        level1: [], // بنك CHAPTER_QUIZZES + lesson.quiz
        level2: [], // تمارين MCQ الجاهزة من الكتاب
        level3: [], // تمارين قصيرة محولة إلى MCQ
        level4: []  // قواعد ومصطلحات وبطاقات مراجعة
      });
    });

    // 1. أسئلة البنك الثابت CHAPTER_QUIZZES
    const quizObj = (typeof getChapterQuiz === 'function')
      ? getChapterQuiz(cId, chId)
      : (window.CHAPTER_QUIZZES && window.CHAPTER_QUIZZES[cId] ? window.CHAPTER_QUIZZES[cId][chId] : null);

    if (quizObj && Array.isArray(quizObj.questions)) {
      quizObj.questions.forEach((q) => {
        const matched = matchQuestionToLesson(q, matcherIndex);
        if (!matched || !matched.lesson) return;
        const pool = poolsByLesson.get(matched.lesson.id);
        if (!pool) return;
        pool.level1.push({
          ...q,
          id: Number(q.id) || generatedIdCounter++,
          lessonId: matched.lesson.id,
          lessonTitle: matched.lesson.title,
          page: q.page || matched.page || pool.pageInfo.firstPage,
          difficulty: q.difficulty || 'medium',
          source: 'bank'
        });
      });
    }

    // تحضير مجمّعات المشتتات على مستوى الفصل والمادة
    const chapterCandidates = collectAnswerCandidatesForScope(lessons);
    const subjectCandidates = collectAnswerCandidatesForScope(chapters.flatMap(c => c.lessons || []));

    // 2 & 3. أسئلة lesson.quiz وتمارين الدروس (chunks[].exercises)
    lessons.forEach((les) => {
      const pool = poolsByLesson.get(les.id);
      if (!pool) return;
      const lessonCandidates = collectAnswerCandidatesForScope([les]);

      if (Array.isArray(les.quiz)) {
        les.quiz.forEach((lq) => {
          if (!lq || !lq.question || !Array.isArray(lq.options) || lq.options.length < 2) return;
          const correctIdx = lq.correct !== undefined ? Number(lq.correct) : Number(lq.answer ?? 0);
          pool.level1.push({
            id: Number(lq.id) || generatedIdCounter++,
            question: lq.question,
            options: [...lq.options],
            correct: correctIdx,
            answer: correctIdx,
            explanation: lq.explanation || `إجابة موثّقة من درس «${les.title}» (ص ${pool.pageInfo.firstPage}).`,
            difficulty: lq.difficulty || 'medium',
            lessonId: les.id,
            lessonTitle: les.title,
            page: lq.page || pool.pageInfo.firstPage,
            source: 'lesson_quiz'
          });
        });
      }

      (les.chunks || []).forEach((ck) => {
        const ckPage = Number(ck && (ck.is_activity_book ? (ck.activity_book_page || ck.page) : ck.page)) || pool.pageInfo.firstPage;
        (ck.exercises || []).forEach((ex) => {
          const exQs = Array.isArray(ex.questions) ? ex.questions : [];
          const exCandidates = [];
          exQs.forEach((qq) => {
            const core = extractShortCoreAnswer(qq.a);
            if (core && !detectBinaryOptionPair(core, qq.q || '')) {
              exCandidates.push({ text: core, style: classifyAnswerStyle(core) });
            }
            if (Array.isArray(qq.options)) {
              cleanExistingOptionsList(qq.options).forEach(o => {
                if (o) exCandidates.push({ text: o, style: classifyAnswerStyle(o) });
              });
            }
          });

          exQs.forEach((qItem) => {
            if (!qItem || !qItem.q || !qItem.a) return;
            const rawQ = String(qItem.q).trim();
            const rawA = String(qItem.a).trim();

            // المستوى 2: تمرين اختيار من متعدد جاهز في بيانات الكتاب
            if (Array.isArray(qItem.options) && qItem.options.length >= 2) {
              const correctIdx = resolveExistingMcqCorrectIndex(qItem.options, rawA);
              if (correctIdx !== -1) {
                const promptText = buildExerciseQuestionPrompt(rawQ, ex.title);
                const cleanedOpts = cleanExistingOptionsList(qItem.options);
                if (promptText && cleanedOpts.every(Boolean)) {
                  pool.level2.push({
                    id: generatedIdCounter++,
                    question: promptText,
                    options: cleanedOpts,
                    correct: correctIdx,
                    answer: correctIdx,
                    explanation: `${stripAnswerPrefixes(rawA)} (${ck.is_activity_book ? 'كراس النشاط ' : ''}ص ${ckPage}).`,
                    difficulty: estimateExerciseDifficulty(rawQ, ex.title, ck),
                    lessonId: les.id,
                    lessonTitle: les.title,
                    page: ckPage,
                    diagram_id: ck.diagram_id || qItem.diagram_id || null,
                    source: 'exercise'
                  });
                }
                return;
              }
            }

            // المستوى 3: استخلاص سؤال تكميلي موثق من التمرين القصير
            if (isOpenEndedPrompt(rawQ, ex.title)) return;
            const coreAns = extractShortCoreAnswer(rawA);
            if (!coreAns) return;

            const promptText = buildExerciseQuestionPrompt(rawQ, ex.title);
            if (!promptText || promptText.length < 6) return;

            const binary = detectBinaryOptionPair(coreAns, promptText);
            if (binary) {
              pool.level3.push({
                id: generatedIdCounter++,
                question: promptText,
                options: binary.options,
                correct: binary.correct,
                answer: binary.correct,
                explanation: `${stripAnswerPrefixes(rawA)} (${ck.is_activity_book ? 'كراس النشاط ' : ''}ص ${ckPage}).`,
                difficulty: 'easy',
                lessonId: les.id,
                lessonTitle: les.title,
                page: ckPage,
                diagram_id: ck.diagram_id || null,
                source: 'exercise'
              });
              return;
            }

            // تضمين words_box إن وُجد كمصدر ممتاز للمشتتات المتجانسة
            const wordsBoxPool = Array.isArray(ex.words_box)
              ? ex.words_box.map(w => ({ text: String(w).trim(), style: classifyAnswerStyle(w) }))
              : (Array.isArray(qItem.words_box)
                  ? qItem.words_box.map(w => ({ text: String(w).trim(), style: classifyAnswerStyle(w) }))
                  : []);

            const distractors = pickDistractors(
              coreAns,
              [wordsBoxPool, exCandidates, lessonCandidates, chapterCandidates],
              subjectCandidates
            );

            if (distractors.length >= 2) {
              const options = [coreAns, ...distractors.slice(0, 3)];
              pool.level3.push({
                id: generatedIdCounter++,
                question: promptText,
                options,
                correct: 0,
                answer: 0,
                explanation: `${stripAnswerPrefixes(rawA)} (${ck.is_activity_book ? 'كراس النشاط ' : ''}ص ${ckPage}).`,
                difficulty: estimateExerciseDifficulty(rawQ, ex.title, ck),
                lessonId: les.id,
                lessonTitle: les.title,
                page: ckPage,
                diagram_id: ck.diagram_id || null,
                source: 'exercise'
              });
            }
          });
        });
      });

      // 4A. بطاقات المراجعة (flashcards) داخل الدرس
      if (Array.isArray(les.flashcards) && les.flashcards.length > 0) {
        const fcBackPool = chapters.flatMap(c => (c.lessons || []).flatMap(l => (l.flashcards || []).map(fc => ({
          text: extractShortCoreAnswer(fc.back),
          style: classifyAnswerStyle(fc.back)
        }))).filter(x => x.text));

        les.flashcards.forEach((fc) => {
          if (!fc || !fc.front || !fc.back) return;
          const shortBack = extractShortCoreAnswer(fc.back);
          if (!shortBack) return;
          const distractors = pickDistractors(shortBack, [fcBackPool, lessonCandidates, chapterCandidates], subjectCandidates);
          if (distractors.length >= 2) {
            pool.level4.push({
              id: generatedIdCounter++,
              question: String(fc.front).trim(),
              options: [shortBack, ...distractors.slice(0, 3)],
              correct: 0,
              answer: 0,
              explanation: `${fc.back} (بطاقة مراجعة — ص ${pool.pageInfo.firstPage}).`,
              difficulty: 'medium',
              lessonId: les.id,
              lessonTitle: les.title,
              page: pool.pageInfo.firstPage,
              source: 'concept'
            });
          }
        });
      }
    });

    // 4B. بنك القواعد والمصطلحات المعتمد للمادة
    const rulesArray = resolveSubjectRulesArray(cId);
    const matchedRulesMap = matchRulesToLessons(cId, chapter, rulesArray);
    const ruleSummaryPool = rulesArray
      .map(r => ({ text: extractShortCoreAnswer(r.summary), style: classifyAnswerStyle(r.summary) }))
      .filter(x => x.text);

    matchedRulesMap.forEach((rulesList, lesId) => {
      const pool = poolsByLesson.get(lesId);
      if (!pool) return;
      rulesList.forEach((rule) => {
        // قواعد الإنجليزية تحتوي أحياناً على كائن quiz جاهز
        if (rule.quiz && rule.quiz.question && Array.isArray(rule.quiz.options) && rule.quiz.options.length >= 2) {
          const cIdx = rule.quiz.correct !== undefined ? Number(rule.quiz.correct) : Number(rule.quiz.answer ?? 0);
          pool.level2.push({
            id: generatedIdCounter++,
            question: rule.quiz.question,
            options: [...rule.quiz.options],
            correct: cIdx,
            answer: cIdx,
            explanation: rule.quiz.explanation || rule.explanation || rule.summary || '',
            difficulty: 'medium',
            lessonId: lesId,
            lessonTitle: pool.lesson.title,
            page: rule.page || pool.pageInfo.firstPage,
            source: 'concept'
          });
        }
        const shortSummary = extractShortCoreAnswer(rule.summary);
        if (shortSummary && rule.title) {
          const distractors = pickDistractors(shortSummary, [ruleSummaryPool], subjectCandidates);
          if (distractors.length >= 2) {
            pool.level4.push({
              id: generatedIdCounter++,
              question: `أيٌّ مما يلي يعبّر بدقة عن مفهوم/قاعدة «${rule.title}»؟`,
              options: [shortSummary, ...distractors.slice(0, 3)],
              correct: 0,
              answer: 0,
              explanation: `${rule.summary}${rule.page ? ` (ص ${rule.page})` : ''}.`,
              difficulty: 'medium',
              lessonId: lesId,
              lessonTitle: pool.lesson.title,
              page: rule.page || pool.pageInfo.firstPage,
              source: 'concept'
            });
          }
        }
      });
    });

    return { chapter, lessons, poolsByLesson };
  }

  function filterLessonPoolByDifficulty(pool, difficulty) {
    if (!pool) return [];
    const matchDiff = (q) => difficulty === 'all' || (q.difficulty || 'medium') === difficulty;
    const l1 = shuffleArray(pool.level1.filter(matchDiff));
    const l2 = shuffleArray(pool.level2.filter(matchDiff));
    const l3 = shuffleArray(pool.level3.filter(matchDiff));
    const l4 = shuffleArray(pool.level4.filter(matchDiff));

    const combined = [...l1, ...l2, ...l3, ...l4];
    const deduped = [];
    const seen = new Set();
    for (const q of combined) {
      const k = cleanDedupKey(q.question);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      deduped.push(q);
    }
    return deduped;
  }

  // بناء اختبار متوازن عبر الدروس المختارة بطريقة التوزيع الدائري (Round-Robin)
  function buildBalancedQuiz({ currId, chapterId, lessonIds = null, count = 10, difficulty = 'all' }) {
    const cId = Number(currId);
    const chId = Number(chapterId);
    const extracted = extractChapterPools(cId, chId);
    if (!extracted.chapter) {
      return { questions: [], availableCount: 0, chapterTitle: '', topicStats: [] };
    }

    const targetLessonIds = (Array.isArray(lessonIds) && lessonIds.length > 0)
      ? new Set(lessonIds.map(String))
      : new Set(extracted.lessons.map(l => String(l.id)));

    const activeQueues = [];
    let totalAvailable = 0;
    const topicStats = [];

    extracted.lessons.forEach((les) => {
      if (!targetLessonIds.has(String(les.id))) return;
      const pool = extracted.poolsByLesson.get(les.id);
      const filtered = filterLessonPoolByDifficulty(pool, difficulty);
      totalAvailable += filtered.length;
      topicStats.push({
        lessonId: les.id,
        lessonTitle: les.title,
        available: filtered.length,
        pageRange: pool ? pool.pageInfo.rangeLabel : ''
      });
      if (filtered.length > 0) {
        activeQueues.push({
          lesson: les,
          items: filtered,
          cursor: 0
        });
      }
    });

    const requested = Math.max(1, Number(count) || 10);
    const chosen = [];
    const globalSeen = new Set();
    const shuffledQueues = shuffleArray(activeQueues);

    // توزيع دائري متوازن: سؤال واحد من كل موضوع في كل دورة
    let progressed = true;
    while (chosen.length < requested && progressed) {
      progressed = false;
      for (const qObj of shuffledQueues) {
        if (chosen.length >= requested) break;
        while (qObj.cursor < qObj.items.length) {
          const candidate = qObj.items[qObj.cursor++];
          const dk = cleanDedupKey(candidate.question);
          if (dk && !globalSeen.has(dk)) {
            globalSeen.add(dk);
            chosen.push(candidate);
            progressed = true;
            break;
          }
        }
      }
    }

    // خلط الأسئلة النهائية وخيارات كل سؤال مع ضمان معرفات رقمية موجبة وفريدة
    const usedIds = new Set();
    const finalQuestions = shuffleArray(chosen).map((q) => {
      let qId = Number(q.id);
      if (!Number.isFinite(qId) || qId <= 0 || usedIds.has(qId)) {
        qId = generatedIdCounter++;
      }
      usedIds.add(qId);

      const origOpts = Array.isArray(q.options) ? q.options : [];
      const origCorrect = q.correct !== undefined ? Number(q.correct) : Number(q.answer ?? 0);
      const tagged = origOpts.map((text, idx) => ({ text, isCorrect: idx === origCorrect }));
      for (let i = tagged.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
      }
      const newCorrect = Math.max(0, tagged.findIndex(x => x.isCorrect));

      return {
        ...q,
        id: qId,
        options: tagged.map(x => x.text),
        correct: newCorrect,
        answer: newCorrect
      };
    });

    return {
      questions: finalQuestions,
      availableCount: totalAvailable,
      chapterTitle: extracted.chapter.title,
      topicStats
    };
  }

  // -----------------------------------------------------------------------
  // إدارة واجهة نافذة «منشئ اختبار الفصل المخصص»
  // -----------------------------------------------------------------------
  function getModalEls() {
    return {
      overlay: document.getElementById('customQuizBuilderModal'),
      title: document.getElementById('cqbModalTitle'),
      subtitle: document.getElementById('cqbModalSubtitle'),
      loadingBox: document.getElementById('cqbLoadingState'),
      contentBox: document.getElementById('cqbBodyContent'),
      topicsList: document.getElementById('cqbTopicsList'),
      summaryStrip: document.getElementById('cqbSelectionSummary'),
      countInput: document.getElementById('cqbCustomCountInput'),
      maxCountHint: document.getElementById('cqbMaxCountHint'),
      timedHint: document.getElementById('cqbTimedHint'),
      answerKeyToggle: document.getElementById('cqbPrintAnswerKeyCheck'),
      startBtn: document.getElementById('cqbStartQuizBtn'),
      printBtn: document.getElementById('cqbPrintPaperBtn')
    };
  }

  function getSelectedAvailableTotal() {
    let total = 0;
    const seen = new Set();
    state.lessons.forEach((les) => {
      if (!state.selectedLessonIds.has(String(les.id))) return;
      const pool = state.poolsByLesson.get(les.id);
      const filtered = filterLessonPoolByDifficulty(pool, state.difficulty);
      filtered.forEach((q) => {
        const k = cleanDedupKey(q.question);
        if (k && !seen.has(k)) {
          seen.add(k);
          total++;
        }
      });
    });
    return total;
  }

  function renderBuilderModalUI() {
    const els = getModalEls();
    if (!els.overlay) return;

    const subjName = SUBJECT_LABELS[state.currId] || 'المادة الدراسية';
    if (els.title) {
      els.title.textContent = `منشئ اختبار الفصل المخصص`;
    }
    if (els.subtitle) {
      els.subtitle.textContent = `${subjName} • ${state.chapterTitle || 'الفصل الدراسي'}`;
    }

    if (els.loadingBox) els.loadingBox.classList.toggle('hidden', !state.isLoading);
    if (els.contentBox) els.contentBox.classList.toggle('hidden', state.isLoading);
    if (state.isLoading) return;

    // رسم قائمة الدروس/المواضيع
    if (els.topicsList) {
      if (!state.lessons || state.lessons.length === 0) {
        els.topicsList.innerHTML = '<div class="cqb-empty-note">لا تتوفر دروس في هذا الفصل حالياً.</div>';
      } else {
        els.topicsList.innerHTML = state.lessons.map((les, idx) => {
          const pool = state.poolsByLesson.get(les.id);
          const avail = filterLessonPoolByDifficulty(pool, state.difficulty).length;
          const isChecked = state.selectedLessonIds.has(String(les.id));
          const pageBadge = pool && pool.pageInfo && pool.pageInfo.rangeLabel
            ? `<span class="cqb-topic-page">${esc(pool.pageInfo.rangeLabel)}</span>`
            : '';
          const availCls = avail === 0 ? 'zero' : '';
          return `
            <label class="cqb-topic-item ${isChecked ? 'selected' : ''} ${avail === 0 ? 'no-questions' : ''}">
              <input type="checkbox" value="${esc(les.id)}" ${isChecked ? 'checked' : ''} onchange="CustomQuizBuilder.toggleLesson('${esc(String(les.id))}', this.checked)">
              <span class="cqb-topic-main">
                <span class="cqb-topic-title">${idx + 1}. ${esc(les.title)}</span>
                <span class="cqb-topic-meta">
                  ${pageBadge}
                  <span class="cqb-topic-badge ${availCls}">${avail} سؤال متاح</span>
                </span>
              </span>
            </label>
          `;
        }).join('');
      }
    }

    const availableTotal = getSelectedAvailableTotal();
    const selectedTopicsCount = state.selectedLessonIds.size;

    // ضبط العدد تلقائياً ضمن المتاح
    if (availableTotal > 0 && state.count > availableTotal) {
      state.count = availableTotal;
    } else if (availableTotal > 0 && state.count < 1) {
      state.count = Math.min(10, availableTotal);
    }

    if (els.summaryStrip) {
      els.summaryStrip.innerHTML = `
        <span>المواضيع المختارة: <strong>${selectedTopicsCount}</strong> من ${state.lessons.length}</span>
        <span>•</span>
        <span>الأسئلة المتاحة للتوليد: <strong class="${availableTotal === 0 ? 'text-danger' : ''}">${availableTotal}</strong> سؤالاً</span>
      `;
    }

    if (els.countInput) {
      els.countInput.max = Math.max(1, availableTotal);
      els.countInput.value = availableTotal > 0 ? state.count : 0;
      els.countInput.disabled = availableTotal === 0;
    }

    if (els.maxCountHint) {
      els.maxCountHint.textContent = availableTotal > 0
        ? `الحد الأقصى المتاح حالياً: ${availableTotal} سؤالاً`
        : 'اختر موضوعاً واحداً على الأقل يحتوي على أسئلة';
    }

    // تحديث أزرار العدد السريعة
    document.querySelectorAll('.cqb-preset-btn').forEach((btn) => {
      const val = Number(btn.getAttribute('data-count'));
      const disabled = availableTotal === 0;
      const cappedActive = Number(state.count) === val;
      btn.disabled = disabled;
      btn.classList.toggle('active', !disabled && cappedActive);
      btn.setAttribute('aria-pressed', (!disabled && cappedActive) ? 'true' : 'false');
    });

    // تحديث أزرار مستوى الصعوبة
    document.querySelectorAll('.cqb-diff-btn').forEach((btn) => {
      const d = btn.getAttribute('data-diff');
      const active = state.difficulty === d;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    // تحديث أزرار نمط الاختبار
    document.querySelectorAll('.cqb-mode-btn').forEach((btn) => {
      const m = btn.getAttribute('data-mode');
      const active = state.mode === m;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (els.timedHint) {
      if (state.mode === 'timed') {
        const mins = Math.max(5, Math.ceil(Math.max(1, state.count) * 1.5));
        els.timedHint.textContent = `سيتم تفعيل مؤقت تنازلي تلقائي (${mins} دقيقة) وإخفاء التصحيح حتى التسليم.`;
        els.timedHint.classList.remove('hidden');
      } else {
        els.timedHint.classList.add('hidden');
      }
    }

    if (els.answerKeyToggle) {
      els.answerKeyToggle.checked = Boolean(state.includeAnswerKeyInPrint);
    }

    const canExecute = selectedTopicsCount > 0 && availableTotal > 0;
    if (els.startBtn) els.startBtn.disabled = !canExecute;
    if (els.printBtn) els.printBtn.disabled = !canExecute;
  }

  async function open(currId, chapterId, options = {}) {
    const cId = Number(currId || (window.appData ? window.appData.currentCurriculumId : 3) || 3);
    const chId = Number(chapterId);
    const token = ++state.loadToken;

    state.currId = cId;
    state.chapterId = chId;
    state.difficulty = options.difficulty || 'all';
    state.mode = options.mode || 'instant';
    state.count = Number(options.count) || 10;
    state.includeAnswerKeyInPrint = Boolean(options.includeAnswerKeyInPrint);
    state.isLoading = true;

    const els = getModalEls();
    if (els.overlay) {
      els.overlay.classList.remove('hidden');
    }
    renderBuilderModalUI();

    if (window.CurriculumLoader) {
      await Promise.all([
        window.CurriculumLoader.ensureCurriculumLoaded(cId, { includeDiagrams: true, silent: true }),
        window.CurriculumLoader.ensureQuizzesLoaded({ silent: true })
      ]);
    }
    if (token !== state.loadToken) return;

    const chapters = resolveChaptersArray(cId);
    let targetChap = chapters.find(c => Number(c.id) === chId) || chapters[0] || null;
    if (!targetChap) {
      state.isLoading = false;
      state.lessons = [];
      state.poolsByLesson = new Map();
      state.selectedLessonIds = new Set();
      renderBuilderModalUI();
      return;
    }

    state.chapterId = Number(targetChap.id);
    state.chapterTitle = targetChap.title || 'الفصل الدراسي';
    const extracted = extractChapterPools(cId, state.chapterId);
    state.lessons = extracted.lessons;
    state.poolsByLesson = extracted.poolsByLesson;

    const validIds = new Set(extracted.lessons.map(l => String(l.id)));
    if (Array.isArray(options.lessonIds) && options.lessonIds.length > 0) {
      const matchedIds = options.lessonIds.map(id => String(id)).filter(id => validIds.has(id));
      state.selectedLessonIds = matchedIds.length > 0 ? new Set(matchedIds) : new Set(validIds);
    } else {
      state.selectedLessonIds = new Set(validIds);
    }

    let avail = getSelectedAvailableTotal();
    if (avail === 0 && state.selectedLessonIds.size < validIds.size) {
      // احتياط تلقائي: إذا خلا الدرس المحدد (كمقدمة) من الأسئلة، نُحدّد كامل الفصل
      state.selectedLessonIds = new Set(validIds);
      avail = getSelectedAvailableTotal();
    }
    const requestedCount = Number(options.count) || 10;
    state.count = avail > 0 ? Math.min(requestedCount, avail) : 0;
    state.isLoading = false;
    renderBuilderModalUI();
  }

  function close() {
    state.loadToken++;
    const overlay = document.getElementById('customQuizBuilderModal');
    if (overlay) overlay.classList.add('hidden');
  }

  function toggleLesson(lessonId, checked) {
    const key = String(lessonId);
    if (checked) state.selectedLessonIds.add(key);
    else state.selectedLessonIds.delete(key);
    renderBuilderModalUI();
  }

  function selectAllLessons(selectAll = true) {
    if (selectAll) {
      state.selectedLessonIds = new Set(state.lessons.map(l => String(l.id)));
    } else {
      state.selectedLessonIds = new Set();
    }
    renderBuilderModalUI();
  }

  function setDifficulty(diff) {
    state.difficulty = ['all', 'easy', 'medium', 'hard'].includes(diff) ? diff : 'all';
    const avail = getSelectedAvailableTotal();
    if (avail > 0 && state.count === 0) state.count = Math.min(10, avail);
    renderBuilderModalUI();
  }

  function setMode(mode) {
    state.mode = mode === 'timed' ? 'timed' : 'instant';
    renderBuilderModalUI();
  }

  function setCount(val) {
    const avail = getSelectedAvailableTotal();
    const num = Math.max(1, Math.min(avail || 1, Number(val) || 1));
    state.count = avail > 0 ? num : 0;
    renderBuilderModalUI();
  }

  function setPrintAnswerKey(val) {
    state.includeAnswerKeyInPrint = Boolean(val);
  }

  async function launchInteractiveQuiz() {
    const built = buildBalancedQuiz({
      currId: state.currId,
      chapterId: state.chapterId,
      lessonIds: Array.from(state.selectedLessonIds),
      count: state.count,
      difficulty: state.difficulty
    });

    if (!built.questions || built.questions.length === 0) {
      alert('لم يتم العثور على أسئلة كافية ضمن المواضيع والمستوى المحددين.');
      return;
    }

    const cId = state.currId;
    const chId = state.chapterId;
    const diffLabel = DIFFICULTY_LABELS[state.difficulty] || 'جميع المستويات';
    const selectedMode = state.mode;
    const timerMins = Math.max(5, Math.ceil(built.questions.length * 1.5));
    const customTitle = `اختبار مخصص: ${built.chapterTitle} (${diffLabel})`;
    const subjName = SUBJECT_LABELS[cId] || 'المادة الدراسية';

    close();

    if (window.appData) {
      window.appData.currentCurriculumId = cId;
      if (typeof saveData === 'function') saveData();
    }

    if (window.NavManager && !window.NavManager.isApplyingRoute && typeof window.NavManager.navigate === 'function') {
      const eMeta = window.NavManager.SUBJECT_META_BY_ID && window.NavManager.SUBJECT_META_BY_ID[cId];
      await window.NavManager.navigate({
        view: 'exams',
        mode: (eMeta && eMeta.examMode) || 'en',
        subtab: 'interactive'
      }, { force: true, skipScroll: true });
    } else if (typeof switchTab === 'function') {
      switchTab('exams', { skipExamsRender: true });
    }

    if (typeof switchExamSubtab === 'function') {
      await switchExamSubtab('interactive', true);
    }

    const subSelect = document.getElementById('quizSubjectSelect');
    if (subSelect) subSelect.value = cId;
    if (typeof populateQuizChaptersDropdown === 'function') {
      populateQuizChaptersDropdown(cId, chId);
    }

    if (typeof setupQuizData === 'function') {
      setupQuizData(built.questions, customTitle, subjName, cId, chId, {
        isCustom: true,
        difficulty: state.difficulty,
        mode: selectedMode,
        timerSeconds: timerMins * 60,
        selectedTopics: built.topicStats
      });
    }

    const quizView = document.getElementById('interactiveQuizViewContainer');
    if (quizView) quizView.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function printPaper() {
    const built = buildBalancedQuiz({
      currId: state.currId,
      chapterId: state.chapterId,
      lessonIds: Array.from(state.selectedLessonIds),
      count: state.count,
      difficulty: state.difficulty
    });

    if (!built.questions || built.questions.length === 0) {
      alert('لم يتم العثور على أسئلة كافية لطباعة ورقة الاختبار.');
      return;
    }

    const payload = {
      currId: state.currId,
      chapterId: state.chapterId,
      subjectName: SUBJECT_LABELS[state.currId] || 'المادة الدراسية',
      chapterTitle: built.chapterTitle,
      difficulty: state.difficulty,
      difficultyLabel: DIFFICULTY_LABELS[state.difficulty] || 'جميع المستويات',
      questions: built.questions,
      topicStats: built.topicStats,
      includeAnswerKey: Boolean(state.includeAnswerKeyInPrint)
    };

    if (window.ReportManager && typeof window.ReportManager.printCustomQuizPaper === 'function') {
      await window.ReportManager.printCustomQuizPaper(payload);
    } else {
      alert('محرك الطباعة غير جاهز حالياً.');
    }
  }

  async function openFromExams() {
    const subSelect = document.getElementById('quizSubjectSelect');
    const chapSelect = document.getElementById('quizChapterSelect');
    const cId = Number((subSelect && subSelect.value) || (window.appData ? window.appData.currentCurriculumId : 3) || 3);
    let chId = Number(chapSelect && chapSelect.value ? chapSelect.value : 0);

    if (!chId && window.CurriculumLoader) {
      await window.CurriculumLoader.ensureCurriculumLoaded(cId, { includeDiagrams: false, silent: true });
      const chaps = resolveChaptersArray(cId);
      if (chaps[0]) chId = Number(chaps[0].id);
    }
    await open(cId, chId);
  }

  // الانتقال المباشر إلى درس محدد من تحليل النتيجة مع منع NavManager من تصفير currentLessonId
  async function goToLessonReview(currId, lessonId) {
    const cId = Number(currId) || 3;
    if (window.appData) {
      window.appData.currentCurriculumId = cId;
      window.appData.currentLessonId = lessonId;
      if (typeof saveData === 'function') saveData();
    }
    if (window.NavManager && !window.NavManager.isApplyingRoute && typeof window.NavManager.navigate === 'function') {
      await window.NavManager.navigate({ view: 'study', subjectId: cId }, { force: true });
    } else if (typeof switchTab === 'function') {
      switchTab('study');
    }
    const contentEl = document.getElementById('studyContentArea');
    if (contentEl) {
      contentEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return {
    open,
    close,
    openFromExams,
    toggleLesson,
    selectAllLessons,
    setDifficulty,
    setMode,
    setCount,
    setPrintAnswerKey,
    launchInteractiveQuiz,
    printPaper,
    buildBalancedQuiz,
    extractChapterPools,
    enrichBankQuestions,
    goToLessonReview,
    DIFFICULTY_LABELS,
    SUBJECT_LABELS
  };
})();

function openCustomQuizBuilder(currId, chapterId, options = {}) {
  return window.CustomQuizBuilder.open(currId, chapterId, options);
}

function closeCustomQuizBuilder() {
  return window.CustomQuizBuilder.close();
}

function openCustomQuizBuilderFromExams() {
  return window.CustomQuizBuilder.openFromExams();
}

function openLessonForReview(currId, lessonId) {
  return window.CustomQuizBuilder.goToLessonReview(currId, lessonId);
}
