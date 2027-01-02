// =========================================================================
// محرك وبنك الاختبارات التفاعلية المنهجية الشاملة لكافة المواد الـ 9
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

// =========================================================================
// محرك وبنك الاختبارات التفاعلية المنهجية الشاملة لكافة المواد الـ 9 (10+ أسئلة لكل فصل)
// إعداد المهندس أسامة خليل هاشم
// =========================================================================
// currentQuizQuestions معرف في النطاق العام
// selectedQuizAnswers معرف في النطاق العام
let quizTimerInterval = null;
let currentQuizTimerDurationSeconds = 900; // 15 دقيقة افتراضياً
let quizTimerSecondsRemaining = 900;
let quizTimerActive = false;
let instantFeedbackMode = true;
let quizLoadToken = 0;
let quizSubmitted = false;
let quizResponseState = {};
let quizQuestionStartMs = {};
let quizOrderTokenMap = new Map();
let quizOrderSeq = 0;
let quizLastAutoSubmitNotice = null;
let quizSessionNoticeText = '';
let quizTimedFeedbackLocked = false;
let quizPreTimerMode = null;
let practiceOrigin = null;
let activeRemediation = null;
let lastNormalQuizSnapshot = null;
let expandedRemediationKey = null;
let lastDiagnosticsCurrId = null;
const remediationSessionSeen = {};
const remediationDrawerCache = {};

// =========================================================================
// محرك التصحيح المشترك لجميع أنماط الأسئلة السبعة (QuizGrader)
// مطابقة كاملة بعد تطبيع لغوي/عددي دقيق بلا includes غير منضبط وبلا خلط بين الكلمات المختلفة
// إعداد المهندس أسامة خليل هاشم
// =========================================================================
window.QuizGrader = (() => {
  const ARABIC_GUARD_TOKENS = new Set([
    'ليست', 'ليس', 'غير', 'لا', 'ما', 'لم', 'لن', 'بدون', 'دون', 'مو', 'مش',
    'خلاف', 'عكس', 'او', 'اما', 'ربما', 'يمكن', 'احتمال', 'الكل', 'كلها', 'جميعها'
  ]);
  const ENGLISH_GUARD_TOKENS = new Set([
    'not', 'no', 'never', 'neither', 'nor', 'or', 'maybe', 'wrong', 'except', 'without'
  ]);

  const UNIT_CANON_MAP = {
    'ه': 'hijri', 'هـ': 'hijri', 'هجري': 'hijri', 'هجرية': 'hijri', 'هجريه': 'hijri',
    'م': 'meter_or_ce', 'ميلادي': 'ce', 'ميلادية': 'ce', 'ميلاديه': 'ce', 'متر': 'meter', 'مترا': 'meter', 'أمتار': 'meter', 'امتار': 'meter', 'meter': 'meter', 'meters': 'meter',
    'معبد': 'temple', 'معبدا': 'temple', 'معابد': 'temple',
    'كم': 'km', 'كيلومتر': 'km', 'كيلومترا': 'km', 'km': 'km',
    'سم': 'cm', 'cm': 'cm',
    'كغم': 'kg', 'كجم': 'kg', 'kg': 'kg',
    'غم': 'g', 'غ': 'g', 'جرام': 'g', 'g': 'g',
    'درجة': 'deg', 'درجه': 'deg', '°': 'deg',
    'شمالا': 'north', 'جنوبا': 'south', 'شرقا': 'east', 'غربا': 'west',
    'نسبة': 'pct', '%': 'pct', 'بالمئة': 'pct', 'بالمئه': 'pct', '٪': 'pct',
    'سنة': 'year', 'سنه': 'year', 'عام': 'year', 'عاما': 'year',
    'دور': 'story', 'أدوار': 'story', 'ادوار': 'story', 'طابق': 'story'
  };

  const RANGE_SEPS = new Set(['-', '–', '—', '~', 'الى', 'إلى', 'حتى', 'و', 'to']);

  function convertArabicDigits(str) {
    return String(str ?? '')
      .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
      .replace(/\u066B/g, '.')
      .replace(/\u066C/g, ',')
      .replace(/\u066A/g, '%');
  }

  function hasArabic(str) {
    return /[\u0600-\u06FF]/.test(String(str ?? ''));
  }

  function hasLatin(str) {
    return /[A-Za-z]/.test(String(str ?? ''));
  }

  // تطبيع عربي منضبط: يزيل التشكيل والتطويل وعلامات الترقيم ويوحد الهمزة في الألف فقط
  // ولا يخلط أبداً بين (ة/ه) أو (ى/ي) أو (ؤ/و) أو (ئ/ي) لتفادي الخلط بين كلمات مختلفة المعنى
  function normalizeFillArabic(str) {
    return convertArabicDigits(String(str ?? '').normalize('NFC'))
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[إأآٱ]/g, 'ا')
      .replace(/[.,،؛:!?؟«»“”"'`()[\]{}_\/\\|•]+/g, ' ')
      .replace(/[–—-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function normalizeFillEnglish(str) {
    return convertArabicDigits(String(str ?? '').normalize('NFC'))
      .replace(/[’‘`]/g, "'")
      .replace(/[“”]/g, '"')
      .trim()
      .replace(/^["'.,;:!?()[\]{}]+|["'.,;:!?()[\]{}]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function tokenGuardNormalize(str) {
    return convertArabicDigits(String(str ?? '').normalize('NFC'))
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[إأآٱ]/g, 'ا')
      .replace(/[.,،؛:!?؟«»“”"'`()[\]{}_\/\\|•–—-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function parseNumericScalar(str) {
    const raw = convertArabicDigits(String(str ?? '').normalize('NFC'))
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/(\d)\s*½/g, '$1 1/2')
      .replace(/½/g, '1/2')
      .replace(/(\d)\s*¼/g, '$1 1/4')
      .replace(/¼/g, '1/4')
      .replace(/(\d)\s*¾/g, '$1 3/4')
      .replace(/¾/g, '3/4')
      .replace(/(\d)\s*⅓/g, '$1 1/3')
      .replace(/⅓/g, '1/3')
      .replace(/(\d)\s*⅔/g, '$1 2/3')
      .replace(/⅔/g, '2/3')
      .replace(/[إأآٱ]/g, 'ا')
      .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
      .replace(/^([\s«»“”"'`()[\]{}]*)([+-]?)[.,](?=\d)/, (_, open, sign) => `${open}${sign}0.`)
      .replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2')
      .replace(/[«»“”"'`()[\]{},،؛:!؟?]/g, ' ')
      // التلميذ يختم جوابه بنقطة أو شرطة: تُحذف من الطرف وحده فتبقى الفاصلة العشرية والإشارة السالبة
      .replace(/[\s.\-–—]+$/, '')
      .replace(/^[\s.]+/, '')
      .replace(/(\d)(هـ|ه|م|%|°|كم|سم|متر|مترا|كغم|غم)(?=\s|$)/gi, '$1 $2')
      .replace(/\s+/g, ' ')
      .trim();
    if (!raw) return null;
    const parts = raw.split(' ');
    let val = NaN;
    let unitStart = 1;
    const mixedFracMatch = parts.length >= 2 && /^[+-]?\d+$/.test(parts[0])
      ? parts[1].match(/^(\d+)\/(\d+)$/)
      : null;
    if (mixedFracMatch) {
      const denom = Number(mixedFracMatch[2]);
      if (!denom) return null;
      const whole = Number(parts[0]);
      const sign = parts[0].startsWith('-') ? -1 : 1;
      val = whole + sign * (Number(mixedFracMatch[1]) / denom);
      unitStart = 2;
    } else {
      const numTok = parts[0];
      const fracMatch = numTok.match(/^([+-]?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
      if (fracMatch) {
        const denom = Number(fracMatch[2]);
        if (!denom) return null;
        val = Number(fracMatch[1]) / denom;
      } else if (/^[+-]?\d+(?:\.\d+)?$/.test(numTok)) {
        val = Number(numTok);
      } else {
        return null;
      }
    }
    const unitParts = parts.slice(unitStart).map((u) => u.toLowerCase());
    if (unitParts.length > 2) return null;
    const unitCanon = [];
    for (const u of unitParts) {
      const cleanedU = u.replace(/[ًٌٍَُِّْـ]/g, '').replace(/[ة]/g, 'ة');
      const key = Object.prototype.hasOwnProperty.call(UNIT_CANON_MAP, cleanedU)
        ? cleanedU
        : cleanedU.replace(/\.+$/g, '');
      if (Object.prototype.hasOwnProperty.call(UNIT_CANON_MAP, key)) {
        unitCanon.push(UNIT_CANON_MAP[key]);
      } else {
        return null;
      }
    }
    return { value: val, units: unitCanon };
  }

  function unitCompatible(uUser, uCand) {
    if (uUser.length === 0) return true;
    if (uCand.length === 0) return false;
    return uUser.every((u) => {
      if (uCand.includes(u)) return true;
      if (u === 'meter_or_ce' && (uCand.includes('meter') || uCand.includes('ce'))) return true;
      if ((u === 'meter' || u === 'ce') && uCand.includes('meter_or_ce')) return true;
      return false;
    });
  }

  function parseNumericRange(str) {
    let raw = convertArabicDigits(String(str ?? '').normalize('NFC'))
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[إأآٱ]/g, 'ا')
      .replace(/°|درجة|درجه/g, ' ')
      .replace(/\b(?:شمالا|جنوبا|شرقا|غربا|عرض|طول)\b/g, ' ')
      .replace(/\s*([\-–—~])\s*/g, ' $1 ')
      .replace(/\s+و(?=\d)/g, ' و ')
      .replace(/^([\s«»“”"'`()[\]{}]*)([+-]?)[.,](?=\d)/, (_, open, sign) => `${open}${sign}0.`)
      .replace(/[،,;«»“”"'`()[\]{}!؟?:؛]+/g, ' ')
      .replace(/[\s.\-–—~]+$/, '')
      .replace(/^[\s.]+/, '')
      .replace(/\s+/g, ' ')
      .trim();
    const parts = raw.split(' ').filter(Boolean);
    if (parts.length !== 3) return null;
    if (!/^[+-]?\d+(?:\.\d+)?$/.test(parts[0]) || !/^[+-]?\d+(?:\.\d+)?$/.test(parts[2])) return null;
    if (!RANGE_SEPS.has(parts[1].toLowerCase())) return null;
    return [Number(parts[0]), Number(parts[2])];
  }

  function hasForbiddenGuardToken(rawInput, candidates) {
    const uTokens = tokenGuardNormalize(rawInput).split(' ').filter(Boolean);
    const allowedGuard = new Set();
    for (const c of candidates) {
      for (const tok of tokenGuardNormalize(c).split(' ').filter(Boolean)) {
        if (ARABIC_GUARD_TOKENS.has(tok) || ENGLISH_GUARD_TOKENS.has(tok)) allowedGuard.add(tok);
      }
    }
    return uTokens.some((tok) =>
      (ARABIC_GUARD_TOKENS.has(tok) || ENGLISH_GUARD_TOKENS.has(tok)) && !allowedGuard.has(tok)
    );
  }

  function gradeFill(rawInput, question) {
    const rawStr = String(rawInput ?? '');
    if (!rawStr.trim()) {
      return { status: 'unanswered', isCorrect: false, rawInput: rawStr, normalizedInput: '', matchedCandidate: null };
    }
    const q = question || {};
    const correctIdx = q.correct !== undefined ? q.correct : q.answer;
    const canonical = Array.isArray(q.options) && Number.isInteger(correctIdx) ? String(q.options[correctIdx] || '') : '';
    const rawCandidates = [];
    if (Array.isArray(q.acceptedAnswers)) {
      q.acceptedAnswers.forEach((a) => { if (String(a || '').trim()) rawCandidates.push(String(a)); });
    }
    if (canonical.trim()) rawCandidates.push(canonical);
    const candidates = [...new Set(rawCandidates)];
    if (!candidates.length) {
      return { status: 'technical_error', isCorrect: false, rawInput: rawStr, normalizedInput: '', matchedCandidate: null };
    }

    if (hasForbiddenGuardToken(rawStr, candidates)) {
      return {
        status: 'wrong',
        isCorrect: false,
        rawInput: rawStr,
        normalizedInput: hasArabic(rawStr) ? normalizeFillArabic(rawStr) : normalizeFillEnglish(rawStr),
        matchedCandidate: null,
        reason: 'negation_or_disjunction'
      };
    }

    // 1. مطابقة النطاقات العددية (مثل 29°–37° أو 29 إلى 37 أو ٢٩-٣٧)
    const userRange = parseNumericRange(rawStr);
    if (userRange) {
      for (const cand of candidates) {
        const candRange = parseNumericRange(cand);
        if (candRange && Math.abs(userRange[0] - candRange[0]) < 1e-9 && Math.abs(userRange[1] - candRange[1]) < 1e-9) {
          return { status: 'correct', isCorrect: true, rawInput: rawStr, normalizedInput: `${userRange[0]}-${userRange[1]}`, matchedCandidate: cand };
        }
      }
      return { status: 'wrong', isCorrect: false, rawInput: rawStr, normalizedInput: `${userRange[0]}-${userRange[1]}`, matchedCandidate: null };
    }

    // 2. مطابقة الأعداد والكسور والنسب المئوية مع الوحدات المعتمدة
    const userNum = parseNumericScalar(rawStr);
    if (userNum) {
      let candHasNumeric = false;
      for (const cand of candidates) {
        const candNum = parseNumericScalar(cand);
        if (candNum) {
          candHasNumeric = true;
          if (Math.abs(userNum.value - candNum.value) < 1e-6 && unitCompatible(userNum.units, candNum.units)) {
            return { status: 'correct', isCorrect: true, rawInput: rawStr, normalizedInput: String(userNum.value), matchedCandidate: cand };
          }
        }
      }
      if (candHasNumeric) {
        return { status: 'wrong', isCorrect: false, rawInput: rawStr, normalizedInput: String(userNum.value), matchedCandidate: null, reason: 'numeric_or_unit_mismatch' };
      }
    }

    // 3. مطابقة نصية دقيقة حسب اللغة (إنجليزي منفصل عن عربي)
    // إذا كانت جميع الإجابات المعتمدة أعداداً أو نطاقات عددية فلا يُنتقل إلى المطابقة النصية التي تحذف الشرطة والنقطة
    const textCandidates = candidates.filter((cand) => !parseNumericScalar(cand) && !parseNumericRange(cand));
    if (textCandidates.length === 0) {
      return {
        status: 'wrong',
        isCorrect: false,
        rawInput: rawStr,
        normalizedInput: hasArabic(rawStr) ? normalizeFillArabic(rawStr) : normalizeFillEnglish(rawStr),
        matchedCandidate: null,
        reason: 'numeric_expected'
      };
    }

    const inputIsPureEnglish = hasLatin(rawStr) && !hasArabic(rawStr);
    if (inputIsPureEnglish) {
      const uEn = normalizeFillEnglish(rawStr);
      for (const cand of textCandidates) {
        if (hasLatin(cand) && !hasArabic(cand) && normalizeFillEnglish(cand) === uEn) {
          return { status: 'correct', isCorrect: true, rawInput: rawStr, normalizedInput: uEn, matchedCandidate: cand };
        }
      }
      return { status: 'wrong', isCorrect: false, rawInput: rawStr, normalizedInput: uEn, matchedCandidate: null };
    }

    const uAr = normalizeFillArabic(rawStr);
    if (!uAr) {
      return { status: 'unanswered', isCorrect: false, rawInput: rawStr, normalizedInput: '', matchedCandidate: null };
    }
    for (const cand of textCandidates) {
      if (normalizeFillArabic(cand) === uAr) {
        return { status: 'correct', isCorrect: true, rawInput: rawStr, normalizedInput: uAr, matchedCandidate: cand };
      }
    }
    return { status: 'wrong', isCorrect: false, rawInput: rawStr, normalizedInput: uAr, matchedCandidate: null };
  }

  function classifyTfOption(optText) {
    const cleaned = convertArabicDigits(String(optText ?? '').normalize('NFC'))
      .replace(/[\u064B-\u065F\u0670\u0640\uFE0F]/g, '')
      .replace(/^[✓✔✅✗✖×❌\[\]()\s]+/gu, '')
      .replace(/[إأآٱ]/g, 'ا')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    // فحص النفي والخطأ أولاً حتى لا يُصنَّف «غير صحيح» أو «ليست صحيحة» أو «not true» كخيار صحيح
    if (/^(?:العبارة\s+)?(?:غير\s+صحيح(?:ة|ه)?|ليست\s+صحيح(?:ة|ه)?|ليس\s+صحيح(?:ا|اً|ه|ة)?|لا\s+تصح|لا\s+يصح|خاطئ(?:ة|ه)?|خطا|غير\s+صائب(?:ة|ه)?|not\s+true|not\s+correct|false|incorrect|wrong)(?:\s|$|[.!،:])/i.test(cleaned)) {
      return 'false';
    }
    if (/^(?:العبارة\s+)?(?:صحيح(?:ة|ه)?|صح|صواب|صائب(?:ة|ه)?|true|correct)(?:\s|$|[.!،:])/i.test(cleaned)) {
      return 'true';
    }
    return '';
  }

  function gradeMatch(valuesByIdx, pairs) {
    if (!Array.isArray(pairs) || pairs.length === 0) return { status: 'technical_error', isCorrect: false, okCount: 0, total: 0, rowResults: [] };
    const vals = pairs.map((_, i) => String((valuesByIdx && valuesByIdx[i]) || '').trim());
    const filledCount = vals.filter(Boolean).length;
    if (filledCount === 0) return { status: 'unanswered', isCorrect: false, okCount: 0, total: pairs.length, rowResults: pairs.map(() => null) };
    const rowResults = pairs.map((p, i) => vals[i] === String(p[1]).trim());
    const okCount = rowResults.filter(Boolean).length;
    if (filledCount < pairs.length) {
      return { status: 'incomplete', isCorrect: false, okCount, total: pairs.length, rowResults };
    }
    return { status: okCount === pairs.length ? 'correct' : 'wrong', isCorrect: okCount === pairs.length, okCount, total: pairs.length, rowResults };
  }

  function gradeOrder(orderOrigIndices, sequence) {
    if (!Array.isArray(sequence) || sequence.length === 0) return { status: 'technical_error', isCorrect: false, itemResults: [] };
    if (!Array.isArray(orderOrigIndices) || orderOrigIndices.length !== sequence.length) {
      return { status: 'incomplete', isCorrect: false, itemResults: [] };
    }
    const itemResults = orderOrigIndices.map((origIdx, pos) => Number(origIdx) === pos);
    const allOk = itemResults.every(Boolean);
    return { status: allOk ? 'correct' : 'wrong', isCorrect: allOk, itemResults };
  }

  function gradeMapPin(selectedLabel, correctPinLabel) {
    const picked = String(selectedLabel ?? '').trim();
    if (!picked) return { status: 'unanswered', isCorrect: false, selectedLabel: '' };
    const ok = picked === String(correctPinLabel ?? '').trim();
    return { status: ok ? 'correct' : 'wrong', isCorrect: ok, selectedLabel: picked };
  }

  return {
    convertArabicDigits,
    normalizeFillArabic,
    normalizeFillEnglish,
    parseNumericScalar,
    parseNumericRange,
    classifyTfOption,
    gradeFill,
    gradeMatch,
    gradeOrder,
    gradeMapPin
  };
})();

var currentQuizMeta = {
  currId: 3,
  chapterId: null,
  title: '',
  subjectName: '',
  isCustom: false,
  difficulty: 'all',
  mode: 'instant',
  sessionMode: 'free_practice',
  selectedTopics: null,
  dailyPlanTask: null
};

// أسماء المواد المعتمدة بالنظام (مشتقة تلقائياً من SUBJECT_REGISTRY)
const QUIZ_SUBJECT_NAMES = Object.fromEntries(
  (typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : []).map((s) => [s.id, s.quizLabel || s.shortName])
);

async function ensureQuizzesReady(reqToken) {
  if (CurriculumLoader.isQuizzesLoaded()) return true;
  const container = document.getElementById('quizQuestionsContainer');
  if (container) {
    const gradeQuestions = SubjectRegistry.forGrade(GradeRegistry.getActiveId())
      .reduce((acc, s) => acc + (s.metaQuizQuestionsCount || 0), 0);
    container.innerHTML = CurriculumLoader.renderLoadingHTML(`بنك الاختبارات التفاعلية (${gradeQuestions} سؤالاً)`);
  }
  const ok = await CurriculumLoader.ensureQuizzesLoaded();
  if (reqToken !== quizLoadToken) return false;
  if (!ok) {
    if (container) {
      container.innerHTML = CurriculumLoader.renderErrorHTML('بنك الاختبارات التفاعلية', 'startSelectedChapterQuiz()');
    }
    return false;
  }
  return true;
}

// تعبئة قائمة فصول المادة المحددة في واجهة الاختبار
function populateQuizChaptersDropdown(currId, selectedChapId = null) {
  const select = document.getElementById('quizChapterSelect');
  if (!select) return;
  select.innerHTML = '';

  const chaptersMap = window.CHAPTER_QUIZZES ? window.CHAPTER_QUIZZES[currId] : null;
  if (!chaptersMap) {
    select.innerHTML = '<option value="">-- لا تتوفر فصول --</option>';
    return;
  }

  const chapterIds = Object.keys(chaptersMap).map(Number).sort((a, b) => a - b);
  chapterIds.forEach((chapId, idx) => {
    const quizObj = chaptersMap[chapId];
    const opt = document.createElement('option');
    opt.value = chapId;
    opt.textContent = `${quizObj.title} (${quizObj.questions.length} أسئلة)`;
    if (selectedChapId && Number(selectedChapId) === chapId) {
      opt.selected = true;
    } else if (!selectedChapId && idx === 0) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
}

// عند تغيير المادة من القائمة المنسدلة في شاشة الاختبار
async function onQuizSubjectChanged() {
  const reqToken = ++quizLoadToken;
  const subSelect = document.getElementById('quizSubjectSelect');
  if (!subSelect) return;
  const currId = Number(subSelect.value) || 3;
  appData.currentCurriculumId = currId;
  saveData();
  expandedRemediationKey = null;
  renderLessonDiagnosticsPanel(currId);
  if (!(await ensureQuizzesReady(reqToken))) return;
  populateQuizChaptersDropdown(currId);
  const chapSelect = document.getElementById('quizChapterSelect');
  if (chapSelect && chapSelect.value) {
    await loadChapterQuiz(currId, Number(chapSelect.value));
  }
}

// بدء اختبار الفصل المحدد في القوائم المنسدلة
async function startSelectedChapterQuiz() {
  const subSelect = document.getElementById('quizSubjectSelect');
  const chapSelect = document.getElementById('quizChapterSelect');
  const currId = Number(subSelect ? subSelect.value : (appData.currentCurriculumId || 3));
  const chapId = Number(chapSelect ? chapSelect.value : null);
  if (chapId) {
    await startChapterQuiz(currId, chapId);
  } else {
    await startRandomSubjectQuiz(currId);
  }
}

async function navigateToInteractiveExamsTab(currId) {
  const cId = Number(currId) || 3;
  if (typeof appData !== 'undefined' && appData) {
    appData.currentCurriculumId = cId;
    if (typeof saveData === 'function') saveData();
  }
  const examMode = (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.resolveExamMode === 'function')
    ? SubjectRegistry.resolveExamMode(cId, 'en')
    : 'en';
  if (window.NavManager && !window.NavManager.isApplyingRoute && typeof window.NavManager.navigate === 'function') {
    await window.NavManager.navigate({ view: 'exams', mode: examMode, subtab: 'interactive' }, { force: true, skipSubtabAutoLoad: true });
  } else if (typeof switchTab === 'function') {
    await switchTab('exams', { skipExamsRender: true });
  }
  // إعادة تثبيت المادة المختارة بعد التوجيه (خاصة اللغة العربية الجزء الثاني id=5)
  if (typeof appData !== 'undefined' && appData) {
    appData.currentCurriculumId = cId;
    if (typeof saveData === 'function') saveData();
  }
  if (typeof switchExamSubtab === 'function') {
    await switchExamSubtab('interactive', true);
  }
  const subSelect = document.getElementById('quizSubjectSelect');
  if (subSelect) subSelect.value = String(cId);
}

// بدء اختبار الفصل والانتقال لشاشة الاختبارات
async function startChapterQuiz(currId, chapterId, options = {}) {
  const cId = Number(currId) || 3;
  const chId = Number(chapterId);

  await navigateToInteractiveExamsTab(cId);
  const reqToken = ++quizLoadToken;

  const quizView = document.getElementById('interactiveQuizViewContainer');
  if (quizView) {
    quizView.classList.remove('hidden');
    quizView.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (!(await ensureQuizzesReady(reqToken))) return;

  populateQuizChaptersDropdown(cId, chId);
  await loadChapterQuiz(cId, chId, options);

  const subSelect = document.getElementById('quizSubjectSelect');
  if (subSelect) subSelect.value = String(cId);
  const chapSelect = document.getElementById('quizChapterSelect');
  if (chapSelect && chId) chapSelect.value = String(chId);
}

// توليد اختبار عشوائي من فصول المادة المختارة
async function startRandomSubjectQuiz(specificCurrId = null, options = {}) {
  const currId = Number(specificCurrId || (document.getElementById('quizSubjectSelect')?.value) || (appData.currentCurriculumId || 3));

  await navigateToInteractiveExamsTab(currId);
  const reqToken = ++quizLoadToken;

  const quizView = document.getElementById('interactiveQuizViewContainer');
  if (quizView) {
    quizView.classList.remove('hidden');
    quizView.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (!(await ensureQuizzesReady(reqToken))) return;

  const diagSubjKey = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.resolveKey(currId, '') : '';
  if (diagSubjKey) {
    await CurriculumLoader.ensureDiagramsLoaded(diagSubjKey, { silent: true });
    if (reqToken !== quizLoadToken) return;
  }
  if (window.CurriculumLoader && typeof window.CurriculumLoader.isCurriculumLoaded === 'function' && !window.CurriculumLoader.isCurriculumLoaded(currId)) {
    await CurriculumLoader.ensureCurriculumLoaded(currId, { includeDiagrams: false, silent: true });
    if (reqToken !== quizLoadToken) return;
  }

  populateQuizChaptersDropdown(currId);

  const rawQs = (typeof getRandomQuestionsForCurriculum === 'function')
    ? getRandomQuestionsForCurriculum(currId, 10)
    : [];
  const qs = enrichQuestionsLessonMeta(currId, null, rawQs);

  if (!qs || qs.length === 0) {
    alert('لا تتوفر أسئلة عشوائية لهذه المادة حالياً.');
    return;
  }

  const subjName = QUIZ_SUBJECT_NAMES[currId] || 'المادة المحددة';
  setupQuizData(qs, `اختبار عشوائي شامل - ${subjName}`, subjName, currId, null, {
    dailyPlanTask: options.dailyPlanTask || null
  });
}

// تحميل اختبار الفصل من بنك الاختبارات
async function loadChapterQuiz(currId, chapterId, options = {}) {
  const reqToken = ++quizLoadToken;
  const cId = Number(currId);
  const chId = Number(chapterId);

  if (!(await ensureQuizzesReady(reqToken))) return;

  const diagSubjKey = typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.resolveKey(cId, '') : '';
  if (diagSubjKey) {
    await CurriculumLoader.ensureDiagramsLoaded(diagSubjKey, { silent: true });
    if (reqToken !== quizLoadToken) return;
  }
  if (window.CurriculumLoader && typeof window.CurriculumLoader.isCurriculumLoaded === 'function' && !window.CurriculumLoader.isCurriculumLoaded(cId)) {
    await CurriculumLoader.ensureCurriculumLoaded(cId, { includeDiagrams: false, silent: true });
    if (reqToken !== quizLoadToken) return;
  }

  const quizData = (typeof getChapterQuiz === 'function') ? getChapterQuiz(cId, chId) : null;
  if (!quizData) {
    console.warn('Quiz not found for curr:', cId, 'chap:', chId);
    return;
  }

  const enrichedQuestions = (window.CustomQuizBuilder && typeof window.CustomQuizBuilder.enrichBankQuestions === 'function')
    ? enrichQuestionsLessonMeta(cId, chId, window.CustomQuizBuilder.enrichBankQuestions(cId, chId, quizData.questions))
    : enrichQuestionsLessonMeta(cId, chId, quizData.questions);

  const subjName = QUIZ_SUBJECT_NAMES[cId] || 'المادة الدراسية';
  setupQuizData(enrichedQuestions, quizData.title, subjName, cId, chId, {
    dailyPlanTask: options.dailyPlanTask || null
  });
}

// يُفحص المفتاح قبل الخلط، وتُحفظ الرموز الرياضية والتشكيل الفارق بين البدائل.
function cleanQuizText(value) {
  return String(value ?? '').normalize('NFC')
    .replace(/[\[(]\s*[✓✔✅❌]\s*[\])]|[✓✔✅❌☑✗✘\uFE0F]|\*\*/gu, '')
    .replace(/<\/?(?:span|u|b|strong|em|i|br|mark|div|p)\b[^>]*>/gi, ' ')
    .replace(/\s+/g, ' ').trim();
}

function validateQuizQuestion(q) {
  if (!q || !Array.isArray(q.options) || q.options.length < 2) return null;
  const correct = q.correct ?? q.answer;
  if (!Number.isInteger(correct) || correct < 0 || correct >= q.options.length) return null;
  const options = q.options.map(cleanQuizText);
  const question = cleanQuizText(q.question);
  if (!question || options.some(t => !t) || new Set(options).size !== options.length) return null;
  if (q.source === 'generated' && options.some(t => /^[أبجدهوA-F]ـ?\s*[–—-]\s+/i.test(t))) return null;
  const qType = q.qType || 'mcq';
  if (qType === 'match' && (!Array.isArray(q.pairs) || q.pairs.length < 2)) return null;
  if (qType === 'order' && (!Array.isArray(q.sequence) || q.sequence.length < 2)) return null;
  if (qType === 'map_pin' && (!q.mapSrc || !Array.isArray(q.pins) || q.pins.length < 2)) return null;
  return {
    ...q,
    qType,
    question,
    options,
    correct,
    answer: correct,
    source: q.source || 'bank',
    ...(Array.isArray(q.acceptedAnswers) ? { acceptedAnswers: q.acceptedAnswers.map(a => String(a)) } : {}),
    ...(Array.isArray(q.pairs) ? { pairs: q.pairs.map(p => [String(p[0]), String(p[1])]) } : {}),
    ...(Array.isArray(q.sequence) ? { sequence: q.sequence.map(s => String(s)) } : {}),
    ...(Array.isArray(q.pins) ? { pins: q.pins.map(p => ({ ...p })) } : {}),
    ...(q.neutralAlt ? { neutralAlt: String(q.neutralAlt) } : {}),
    ...(q.blankMapSrc ? { blankMapSrc: String(q.blankMapSrc) } : {})
  };
}

function getQuizSessionModeLabel(sessionMode) {
  return ({
    free_practice: 'تدريب حر (تصحيح فوري)',
    deferred_exam: 'اختبار دون تصحيح فوري',
    timed_exam: 'امتحان مؤقت (مقفل)',
    remediation_practice: 'تدريب علاجي',
    remediation_verify: 'اختبار تحقق قصير (مقفل)'
  })[sessionMode] || 'اختبار تفاعلي';
}

function cloneQuizData(val) {
  if (val === undefined) return undefined;
  if (val === null) return null;
  try {
    return JSON.parse(JSON.stringify(val));
  } catch {
    return Array.isArray(val) ? val.slice() : { ...val };
  }
}

function formatQuizAnswerText(val) {
  if (Array.isArray(val)) return val.map((s) => String(s ?? '').trim()).join(' | ');
  if (val === undefined || val === null) return '';
  return String(val).trim();
}

function maybeLatchTimedLock() {
  if (quizTimerActive || (currentQuizMeta && currentQuizMeta.sessionMode === 'timed_exam')) {
    quizTimedFeedbackLocked = true;
  }
}

function captureOrderLayouts() {
  const layouts = {};
  for (const q of (currentQuizQuestions || [])) {
    if ((q.qType || 'mcq') === 'order') {
      const list = document.getElementById(`order-list-${q.id}`);
      if (list) {
        const idx = getOrderListIndices(list);
        if (idx.length === (q.sequence || []).length) layouts[q.id] = idx;
      }
    }
  }
  return layouts;
}

function isInstantFeedbackLocked() {
  const sm = currentQuizMeta && currentQuizMeta.sessionMode;
  return quizSubmitted || quizTimerActive || quizTimedFeedbackLocked || sm === 'timed_exam' || sm === 'remediation_verify';
}

function updateQuizSubtitleChip() {
  const subtitle = document.getElementById('examSubtitle');
  if (subtitle && currentQuizMeta) {
    subtitle.innerHTML = `<strong>${escapeHtml(currentQuizMeta.subjectName)}:</strong> ${escapeHtml(currentQuizMeta.title)} (${currentQuizQuestions.length} أسئلة منهجية) · <span class="quiz-mode-chip">${escapeHtml(getQuizSessionModeLabel(currentQuizMeta.sessionMode))}</span>`;
  }
}

function syncQuizModeControlsUI() {
  const fbBtn = document.getElementById('btnToggleInstantFeedback');
  const fbTxt = document.getElementById('instantFeedbackStatusText');
  const locked = isInstantFeedbackLocked();
  if (fbTxt) {
    fbTxt.textContent = instantFeedbackMode ? 'مفعّل' : (locked && !quizSubmitted ? 'مقفل (امتحان)' : 'معطّل');
    fbTxt.style.color = instantFeedbackMode ? '#059669' : '#dc2626';
  }
  if (fbBtn) {
    fbBtn.disabled = locked;
    fbBtn.title = locked && !quizSubmitted
      ? 'لا يمكن تفعيل التصحيح الفوري أثناء الامتحان المؤقت أو اختبار التحقق حتى التسليم أو بدء اختبار جديد'
      : '';
  }
  const timerDisplay = document.getElementById('quizTimerDisplay');
  const timerBtn = document.getElementById('btnToggleQuizTimer');
  if (quizTimerActive) {
    if (timerDisplay) timerDisplay.classList.remove('hidden');
    if (timerBtn) timerBtn.innerHTML = '⏸️ إيقاف المؤقت';
  } else {
    if (timerDisplay) timerDisplay.classList.add('hidden');
    if (timerBtn) {
      const mins = Math.max(1, Math.round(currentQuizTimerDurationSeconds / 60));
      timerBtn.innerHTML = `⏱️ تشغيل المؤقت (${mins} دقيقة)`;
    }
  }
  if (timerBtn) timerBtn.disabled = quizSubmitted;
  // تحديث أزرار التحقق والمساعدة داخل بطاقات الأسئلة قبل التسليم
  if (!quizSubmitted) {
    document.querySelectorAll('.quiz-fill-hint-wrap, .quiz-fill-opts').forEach((el) => {
      if (!instantFeedbackMode) el.classList.add('hidden');
      else if (el.classList.contains('quiz-fill-hint-wrap')) el.classList.remove('hidden');
    });
    for (const q of (currentQuizQuestions || [])) {
      const qt = q.qType || 'mcq';
      if (qt === 'fill') {
        const b = document.getElementById(`fill-check-${q.id}`);
        if (b) b.textContent = instantFeedbackMode ? 'تحقّق' : 'حفظ الإجابة';
      } else if (qt === 'match') {
        const b = document.getElementById(`match-check-${q.id}`);
        if (b) b.textContent = instantFeedbackMode ? 'تحقّق من المطابقة' : 'حفظ المطابقة';
      } else if (qt === 'order') {
        const b = document.getElementById(`order-check-${q.id}`);
        if (b) b.textContent = instantFeedbackMode ? 'تحقّق من الترتيب' : 'حفظ الترتيب';
      }
    }
  }
}

function showQuizSessionNotice(text, tone = 'warn') {
  quizSessionNoticeText = text || '';
  const container = document.getElementById('interactiveQuizViewContainer');
  if (!container) return;
  let bar = document.getElementById('quizSessionNoticeBar');
  if (!text) {
    if (bar) bar.classList.add('hidden');
    return;
  }
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'quizSessionNoticeBar';
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    const setupCard = container.querySelector('.quiz-setup-card');
    if (setupCard) setupCard.insertAdjacentElement('afterend', bar);
    else container.prepend(bar);
  }
  bar.className = `quiz-session-notice is-${tone}`;
  bar.textContent = text;
}

function quizSourceLabel(q) {
  return ({ generated: 'تدريب مولّد', exercise: 'تمرين الكتاب', rule: 'بنك القواعد',
    lesson_quiz: 'أسئلة الدرس', practice: 'تدريب إضافي', bank: 'بنك الفصل' })[q.source || 'bank'] || 'تدريب';
}

function quizReference(q) {
  return [quizSourceLabel(q), q.reference || (q.page ? (q.activityBook ? 'كراس النشاط ص ' : 'ص ') + q.page : '')].filter(Boolean).join(' · ');
}

function prepareShuffledQuizQuestions(rawQuestions) {
  return (rawQuestions || []).map(validateQuizQuestion).filter(Boolean).map((q) => {
    const origOpts = Array.isArray(q.options) ? q.options : [];
    const origCorrect = q.correct;
    const tagged = origOpts.map((text, idx) => ({ text, isCorrect: idx === origCorrect }));
    for (let i = tagged.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
    }
    const newCorrect = tagged.findIndex((item) => item.isCorrect);
    return {
      ...q,
      options: tagged.map((item) => item.text),
      correct: newCorrect,
      answer: newCorrect
    };
  });
}

// تهيئة بيانات الاختبار وتحديث الواجهة
function setupQuizData(questions, title, subjectName, currId = 3, chapterId = null, options = {}) {
  const checked = options.resume ? questions : prepareShuffledQuizQuestions(questions);
  if (!checked.length) {
    alert('لا توجد أسئلة صالحة لهذا الاختيار.');
    return;
  }
  quizSubmitted = false;
  quizResponseState = {};
  quizQuestionStartMs = {};
  quizOrderTokenMap = new Map();
  quizOrderSeq = 0;
  quizLastAutoSubmitNotice = null;
  quizTimedFeedbackLocked = Boolean(options.restoreTimedLock);
  quizPreTimerMode = null;
  showQuizSessionNotice('');
  practiceOrigin = options.practiceOrigin || null;
  activeRemediation = options.remediation || null;
  if (!activeRemediation && !practiceOrigin) {
    lastNormalQuizSnapshot = null;
  }
  for (const id of ['btnToggleQuizTimer', 'btnToggleInstantFeedback']) {
    const control = document.getElementById(id);
    if (control) control.disabled = false;
  }
  currentQuizQuestions = checked;
  selectedQuizAnswers = {};
  const nowMs = Date.now();
  checked.forEach((q) => { quizQuestionStartMs[q.id] = nowMs; });
  const quizMode = options.mode === 'timed' ? 'timed' : (options.mode === 'exam' ? 'exam' : 'instant');
  const customTimerSecs = Number(options.timerSeconds) > 0 ? Number(options.timerSeconds) : 900;

  let sessionMode = 'free_practice';
  if (activeRemediation) {
    sessionMode = activeRemediation.mode === 'verify' ? 'remediation_verify' : 'remediation_practice';
  } else if (quizMode === 'timed') {
    sessionMode = 'timed_exam';
  } else if (quizMode === 'exam') {
    sessionMode = 'deferred_exam';
  }

  currentQuizMeta = {
    currId: Number(currId),
    chapterId: chapterId ? Number(chapterId) : null,
    title: title || 'اختبار تفاعلي منهجي',
    subjectName: subjectName || QUIZ_SUBJECT_NAMES[currId] || '',
    isCustom: Boolean(options.isCustom),
    difficulty: options.difficulty || 'all',
    mode: quizMode,
    sessionMode,
    selectedTopics: options.selectedTopics || null,
    dailyPlanTask: options.dailyPlanTask || null
  };

  currentQuizTimerDurationSeconds = customTimerSecs;
  if (sessionMode === 'remediation_verify') {
    instantFeedbackMode = false;
    quizTimerActive = false;
  } else if (sessionMode === 'remediation_practice') {
    instantFeedbackMode = true;
    quizTimerActive = false;
  } else if (sessionMode === 'timed_exam') {
    instantFeedbackMode = false;
    quizTimerActive = true;
  } else if (sessionMode === 'deferred_exam') {
    instantFeedbackMode = false;
    quizTimerActive = false;
  } else {
    instantFeedbackMode = true;
    quizTimerActive = false;
  }

  if (options.restoreSettings) {
    instantFeedbackMode = sessionMode === 'timed_exam' || sessionMode === 'remediation_verify'
      ? false
      : Boolean(options.restoreSettings.instant);
    quizTimerActive = Boolean(options.restoreSettings.timed);
    if (quizTimerActive) {
      instantFeedbackMode = false;
      if (!activeRemediation) currentQuizMeta.sessionMode = 'timed_exam';
    }
  }
  syncQuizModeControlsUI();

  // تحديث العناوين
  const subtitle = document.getElementById('examSubtitle');
  if (subtitle) {
    subtitle.innerHTML = `<strong>${escapeHtml(currentQuizMeta.subjectName)}:</strong> ${escapeHtml(currentQuizMeta.title)} (${currentQuizQuestions.length} أسئلة منهجية) · <span class="quiz-mode-chip">${escapeHtml(getQuizSessionModeLabel(currentQuizMeta.sessionMode))}</span>`;
  }

  // إخفاء بطاقة النتيجة وتحليل المواضيع وإظهار زر الإرسال
  const banner = document.getElementById('quizResultBanner');
  if (banner) banner.classList.add('hidden');
  const breakdownBox = document.getElementById('quizTopicBreakdownContainer');
  if (breakdownBox) {
    breakdownBox.classList.add('hidden');
    breakdownBox.innerHTML = '';
  }
  const filterMistakesBtn = document.getElementById('btnFilterMistakes');
  if (filterMistakesBtn) filterMistakesBtn.style.display = '';
  const submitBtn = document.getElementById('submitQuizBtn');
  if (submitBtn) {
    submitBtn.classList.remove('hidden');
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<span>✅</span> تسليم الإجابات وإنهاء الاختبار';
  }

  // إعادة ضبط المؤقت
  resetQuizTimer();

  // رسم الأسئلة وشريط التقدم وشبكة القفز ولوحة التشخيص والعلاج
  // الاستعادة قبل الرسم: معالجات الأسئلة تمسك بسجلاتها عند الربط
  if (options.restoreResponseState) {
    quizResponseState = cloneQuizData(options.restoreResponseState) || {};
  }
  renderQuizQuestions({ orderLayouts: options.orderLayouts });
  if (options.restoreQuestionStartMs) {
    quizQuestionStartMs = { ...options.restoreQuestionStartMs };
  }
  updateQuizProgressUI();
  renderLessonDiagnosticsPanel(currentQuizMeta.currId);
}

// رسم أسئلة الاختبار في الحاوية التفاعلية
function renderQuizQuestions(renderOpts = {}) {
  const container = document.getElementById('quizQuestionsContainer');
  if (!container) return;
  container.innerHTML = '';

  if (!currentQuizQuestions || currentQuizQuestions.length === 0) {
    container.innerHTML = '<div style="text-align: center; padding: 2rem; color: var(--slate-500); font-weight: 700;">لا توجد أسئلة متوفرة لهذا الفصل حالياً.</div>';
    return;
  }

  const currId = currentQuizMeta.currId || Number(appData.currentCurriculumId || 3);
  const useMathFmt = (typeof isScientificFormulaCurriculum === 'function' ? isScientificFormulaCurriculum(currId) : (currId === 7 || currId === 8 || currId === 10 || currId === 11)) && typeof formatPhysicsMath === 'function';
  const isEnCurr = (typeof isEnglishCurriculum === 'function') ? isEnglishCurriculum(currId) : (currId === 3);

  currentQuizQuestions.forEach((q, idx) => {
    const isArabicText = !isEnCurr || /[\u0600-\u06FF]/.test(q.question);
    const textDir = isArabicText ? 'rtl' : 'ltr';
    const textAlign = isArabicText ? 'right' : 'left';
    const optionLetters = isArabicText ? ['أ', 'ب', 'ج', 'د', 'هـ', 'و'] : ['A', 'B', 'C', 'D', 'E', 'F'];
    const fmtQuiz = (s) => useMathFmt ? formatPhysicsMath(s) : s;

    const qDiv = document.createElement('div');
    qDiv.className = 'quiz-question';
    qDiv.id = `quiz-q-${q.id}`;
    qDiv.style.position = 'relative';

    const diffKey = q.difficulty === 'easy' ? 'easy' : (q.difficulty === 'hard' ? 'hard' : 'medium');
    const diffLabel = diffKey === 'easy' ? 'سهل' : (diffKey === 'hard' ? 'متقدم' : 'متوسط');
    const topicLabel = q.lessonTitle || q.topic || '';
    const pageNumLabel = escapeHtml(quizReference(q));
    const qType = q.qType || 'mcq';
    const typeLabelMap = {
      tf: 'صح أو خطأ',
      fill: 'أكمل الفراغ',
      match: 'مطابقة',
      order: 'ترتيب زمني',
      map_pin: 'تحديد على الخريطة',
      visual: 'تعرّف على الصورة'
    };
    const typeBadgeHtml = typeLabelMap[qType]
      ? `<span class="quiz-type-pill type-${escapeForAttribute(qType)}">${typeLabelMap[qType]}</span>`
      : '';

    const correctIdx = (q.correct !== undefined) ? q.correct : q.answer;
    const modelAnswerSummary = getModelAnswerDisplayText(q);
    quizResponseState[q.id] = quizResponseState[q.id] || {
      qId: q.id,
      currId,
      lessonId: q.lessonId ?? null,
      qType,
      question: q.question,
      studentAnswer: null,
      modelAnswer: modelAnswerSummary,
      firstAttempt: null,
      finalAttempt: null,
      attempts: 0,
      solutionRevealed: false,
      status: 'unanswered',
      answeredAt: null,
      responseTimeMs: null,
      mediaLoadFailed: false,
      touched: false
    };

    let answerUiHtml = '';
    if (qType === 'tf') {
      answerUiHtml = `
        <div class="options-group quiz-tf-group">
          ${q.options.map((opt, optIdx) => {
            const tfKind = window.QuizGrader.classifyTfOption(opt);
            const cls = tfKind === 'true' ? 'is-true' : (tfKind === 'false' ? 'is-false' : '');
            return `
              <button type="button" class="quiz-option quiz-tf-btn ${cls}" id="opt-${q.id}-${optIdx}" data-action="select-quiz-answer" data-qid="${q.id}" data-opt-idx="${optIdx}" style="direction: ${textDir};">
                ${fmtQuiz(opt)}
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (qType === 'fill') {
      const showHelpBtn = Boolean(instantFeedbackMode);
      answerUiHtml = `
        <div class="quiz-fill-box" data-qid="${q.id}">
          <div class="quiz-fill-row">
            <input type="text" class="quiz-fill-input" id="fill-input-${q.id}" placeholder="اكتب الإجابة هنا..." autocomplete="off" dir="${textDir}">
            <button type="button" class="btn btn-primary btn-sm" id="fill-check-${q.id}" data-qid="${q.id}">${instantFeedbackMode ? 'تحقّق' : 'حفظ الإجابة'}</button>
          </div>
          ${showHelpBtn ? `
            <div class="quiz-fill-hint-wrap">
              <button type="button" class="btn btn-ghost btn-sm" id="fill-toggle-opts-${q.id}">💡 أظهر خيارات مساعدة</button>
            </div>
            <div class="options-group quiz-fill-opts hidden" id="fill-opts-${q.id}">
              ${q.options.map((opt, optIdx) => `
                <button type="button" class="quiz-option" id="opt-${q.id}-${optIdx}" data-action="select-quiz-answer" data-qid="${q.id}" data-opt-idx="${optIdx}" style="direction: ${textDir}; text-align: ${textAlign}; font-size: 0.86rem; font-weight: 600;">
                  <span style="display: inline-block; width: 22px; height: 22px; line-height: 22px; text-align: center; border-radius: 50%; background: rgba(0,0,0,0.06); font-size: 0.72rem; font-weight: 800; margin-left: 0.5rem; margin-right: 0.5rem;">
                    ${optionLetters[optIdx] || String.fromCharCode(65 + optIdx)}
                  </span>
                  ${fmtQuiz(opt)}
                </button>
              `).join('')}
            </div>
          ` : ''}
          <div class="quiz-widget-msg" id="fill-msg-${q.id}" aria-live="polite"></div>
          <div class="quiz-answer-compare hidden" id="fill-compare-${q.id}"></div>
        </div>
      `;
    } else if (qType === 'match' && Array.isArray(q.pairs) && q.pairs.length >= 2) {
      const rightPool = q.pairs.map((p) => p[1]).slice();
      for (let i = rightPool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rightPool[i], rightPool[j]] = [rightPool[j], rightPool[i]];
      }
      answerUiHtml = `
        <div class="quiz-match-box" id="match-box-${q.id}">
          <div class="quiz-match-rows">
            ${q.pairs.map((pair, pi) => `
              <div class="quiz-match-row" data-pair-idx="${pi}">
                <span class="quiz-match-left">${escapeHtml(pair[0])}</span>
                <span class="quiz-match-arrow">←</span>
                <select class="quiz-match-select" data-pair-idx="${pi}" aria-label="${escapeForAttribute('اختر المطابقة لـ ' + pair[0])}">
                  <option value="">-- اختر --</option>
                  ${rightPool.map((rv) => `<option value="${escapeForAttribute(rv)}">${escapeHtml(rv)}</option>`).join('')}
                </select>
                <span class="quiz-match-row-note hidden" data-row-note="${pi}"></span>
              </div>
            `).join('')}
          </div>
          <div class="quiz-widget-actions">
            <button type="button" class="btn btn-primary btn-sm" id="match-check-${q.id}">${instantFeedbackMode ? 'تحقّق من المطابقة' : 'حفظ المطابقة'}</button>
            <span class="quiz-widget-msg" id="match-msg-${q.id}" aria-live="polite"></span>
          </div>
        </div>
      `;
    } else if (qType === 'order' && Array.isArray(q.sequence) && q.sequence.length >= 2) {
      const savedOrder = renderOpts && renderOpts.orderLayouts && Array.isArray(renderOpts.orderLayouts[q.id]) && renderOpts.orderLayouts[q.id].length === q.sequence.length
        ? renderOpts.orderLayouts[q.id]
        : null;
      let initialOrder;
      if (savedOrder) {
        initialOrder = savedOrder.map((origIdx) => {
          const token = `ord_${++quizOrderSeq}_${Math.random().toString(36).slice(2, 7)}`;
          quizOrderTokenMap.set(token, origIdx);
          return { txt: q.sequence[origIdx], origIdx, token };
        });
      } else {
        initialOrder = q.sequence.map((txt, origIdx) => {
          const token = `ord_${++quizOrderSeq}_${Math.random().toString(36).slice(2, 7)}`;
          quizOrderTokenMap.set(token, origIdx);
          return { txt, origIdx, token };
        });
        for (let i = initialOrder.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [initialOrder[i], initialOrder[j]] = [initialOrder[j], initialOrder[i]];
        }
        if (initialOrder.every((it, k) => it.origIdx === k) && initialOrder.length >= 2) {
          [initialOrder[0], initialOrder[1]] = [initialOrder[1], initialOrder[0]];
        }
      }
      answerUiHtml = `
        <div class="quiz-order-box" id="order-box-${q.id}">
          <p class="quiz-order-tip">اسحب البطاقات أو استخدم الأسهم أو مفاتيح الأسهم (↑ ↓) للترتيب الصحيح:</p>
          <ul class="quiz-order-list" id="order-list-${q.id}" role="listbox" aria-label="قائمة العناصر القابلة للترتيب">
            ${initialOrder.map((it) => `
              <li class="quiz-order-item" draggable="true" tabindex="0" data-token="${escapeForAttribute(it.token)}">
                <span class="quiz-order-handle" aria-hidden="true">⋮⋮</span>
                <span class="quiz-order-text">${escapeHtml(it.txt)}</span>
                <span class="quiz-order-btns">
                  <button type="button" class="quiz-order-move" data-dir="up" aria-label="تحريك لأعلى">▲</button>
                  <button type="button" class="quiz-order-move" data-dir="down" aria-label="تحريك لأسفل">▼</button>
                </span>
              </li>
            `).join('')}
          </ul>
          <div class="quiz-widget-actions">
            <button type="button" class="btn btn-primary btn-sm" id="order-check-${q.id}">${instantFeedbackMode ? 'تحقّق من الترتيب' : 'حفظ الترتيب'}</button>
            <span class="quiz-widget-msg" id="order-msg-${q.id}" aria-live="polite"></span>
          </div>
          <div class="quiz-answer-compare hidden" id="order-compare-${q.id}"></div>
        </div>
      `;
    } else if (qType === 'map_pin' && q.mapSrc && Array.isArray(q.pins)) {
      const quizMapSrc = q.blankMapSrc || q.mapSrc;
      answerUiHtml = `
        <div class="quiz-mappin-box" id="mappin-box-${q.id}">
          <div class="quiz-mappin-stage" id="mappin-stage-${q.id}" dir="ltr" style="aspect-ratio: ${Number(q.w) || 800} / ${Number(q.h) || 600};">
            <img id="mappin-img-${q.id}" src="${escapeForAttribute(quizMapSrc)}" alt="خريطة صماء لتحديد الموقع المطلوب" loading="eager" decoding="async" draggable="false" />
            ${q.pins.map((pin) => {
              const px = (pin.x !== null && pin.x !== undefined && pin.x !== '' && Number.isFinite(Number(pin.x))) ? Number(pin.x) : 50;
              const py = (pin.y !== null && pin.y !== undefined && pin.y !== '' && Number.isFinite(Number(pin.y))) ? Number(pin.y) : 50;
              return `<button type="button" class="quiz-mappin-dot" data-pin-label="${escapeForAttribute(pin.label)}" style="left:${px}%; top:${py}%;" aria-label="${escapeForAttribute('الموقع ' + pin.label)}">${escapeHtml(pin.label)}</button>`;
            }).join('')}
          </div>
          <div class="quiz-visual-error hidden" id="mappin-err-${q.id}" role="alert">
            ⚠️ تعذّر تحميل صورة الخريطة لهذا السؤال — لن يُحتسب عليك خطأً إن تُرك دون إجابة.
            <button type="button" class="btn btn-secondary btn-sm" id="mappin-retry-${q.id}">🔄 إعادة تحميل الخريطة</button>
          </div>
          <p class="quiz-order-tip">اضغط على الدبوس الصحيح على الخريطة أو اختر رمز الموقع أدناه:</p>
          <div class="options-group">
            ${q.options.map((opt, optIdx) => `
              <button type="button" class="quiz-option" id="opt-${q.id}-${optIdx}" data-action="select-quiz-answer" data-qid="${q.id}" data-opt-idx="${optIdx}" style="direction: ${textDir}; text-align: ${textAlign}; font-size: 0.86rem; font-weight: 600;">
                <span style="display: inline-block; width: 22px; height: 22px; line-height: 22px; text-align: center; border-radius: 50%; background: rgba(0,0,0,0.06); font-size: 0.72rem; font-weight: 800; margin-left: 0.5rem; margin-right: 0.5rem;">
                  ${optionLetters[optIdx] || String.fromCharCode(65 + optIdx)}
                </span>
                ${fmtQuiz(opt)}
              </button>
            `).join('')}
          </div>
          <div class="quiz-answer-compare hidden" id="mappin-compare-${q.id}"></div>
        </div>
      `;
    } else {
      const neutralAlt = q.neutralAlt || 'صورة تعليمية توضيحية للسؤال';
      const visualHtml = (qType === 'visual' && q.visualSrc)
        ? `
          <div class="quiz-visual-media" id="visual-wrap-${q.id}">
            <img id="visual-img-${q.id}" src="${escapeForAttribute(q.visualSrc)}" alt="${escapeForAttribute(neutralAlt)}" loading="eager" decoding="async" />
            <div class="quiz-visual-actions">
              <button type="button" class="btn btn-ghost btn-sm quiz-visual-zoom-btn" data-action="zoom-quiz-visual" data-qid="${q.id}">🔍 تكبير الصورة</button>
            </div>
            <div class="quiz-visual-error hidden" id="visual-err-${q.id}" role="alert">
              ⚠️ تعذّر تحميل الصورة لهذا السؤال — لن يُحتسب عليك خطأً إن تُرك دون إجابة.
              <button type="button" class="btn btn-secondary btn-sm" id="visual-retry-${q.id}">🔄 إعادة تحميل الصورة</button>
            </div>
          </div>
        `
        : '';
      answerUiHtml = `
        ${visualHtml}
        <div class="options-group">
          ${q.options.map((opt, optIdx) => `
            <button type="button" class="quiz-option" id="opt-${q.id}-${optIdx}" data-action="select-quiz-answer" data-qid="${q.id}" data-opt-idx="${optIdx}" style="direction: ${textDir}; text-align: ${textAlign}; font-size: 0.88rem; font-weight: 600;">
              <span style="display: inline-block; width: 22px; height: 22px; line-height: 22px; text-align: center; border-radius: 50%; background: rgba(0,0,0,0.06); font-size: 0.72rem; font-weight: 800; margin-left: 0.5rem; margin-right: 0.5rem;">
                ${optionLetters[optIdx] || String.fromCharCode(65 + optIdx)}
              </span>
              ${fmtQuiz(opt)}
            </button>
          `).join('')}
        </div>
      `;
    }

    qDiv.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.45rem; flex-wrap: wrap; gap: 0.35rem;">
        <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
          <span style="font-size: 0.75rem; font-weight: 800; background: var(--primary-light); color: var(--primary); padding: 0.15rem 0.55rem; border-radius: 9999px;">
            سؤال ${idx + 1} من ${currentQuizQuestions.length}
          </span>
          <span class="quiz-diff-pill diff-${diffKey}">${diffLabel}</span>
          ${typeBadgeHtml}
          <span id="q-status-badge-${q.id}" style="font-size: 0.72rem; font-weight: 700; color: var(--slate-400);">لم يُجب بعد</span>
        </div>
        ${!isArabicText ? `
          <button type="button" class="mini-listen-btn" data-action="speak-quiz-question" data-arg="${q.id}" style="font-size: 0.72rem; padding: 0.2rem 0.6rem;" title="استمع للسؤال باللغة الإنجليزية">
            🔊 استمع للسؤال
          </button>
        ` : ''}
      </div>

      ${(topicLabel || pageNumLabel) ? `
        <div class="quiz-q-meta-pills">
          ${topicLabel ? `<span class="quiz-topic-pill" title="${escapeHtml(topicLabel)}">📌 ${escapeHtml(topicLabel)}</span>` : ''}
          ${pageNumLabel ? `<span class="quiz-page-pill">📖 ${pageNumLabel}</span>` : ''}
        </div>
      ` : ''}

      <div style="font-size: 0.95rem; font-weight: 800; color: var(--slate-900); margin-bottom: 0.85rem; direction: ${textDir}; text-align: ${textAlign}; line-height: 1.65;">
        ${fmtQuiz(q.question)}
      </div>

      ${answerUiHtml}

      <div id="explanation-${q.id}" class="hidden" style="margin-top: 0.85rem; padding: 0.75rem 1rem; background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 8px; font-size: 0.82rem; color: var(--slate-700); direction: ${textDir}; text-align: ${textAlign}; line-height: 1.65; box-shadow: var(--shadow-sm);">
        <strong style="color: var(--primary);">💡 التفسير والشرح النموذجي: </strong><span>${fmtQuiz(q.explanation || 'إجابة مبنية على كتاب وزارة التربية العراقية.')}</span>
        ${(() => {
          if (!window.InlineDiagramEngine || !window.InlineDiagramEngine.hasSubjectSupport(currId)) return '';
          // معاملات المتباينات ومتجهات الانسحاب قد تُفسَّر آلياً كنقاط للرسم.
          if (Number(currId) === 8 && q.source === 'practice' && !q.diagram_id) return '';
          const quizDiag = window.InlineDiagramEngine.resolveForAnswer({
            currId,
            lessonId: null,
            questionText: q.question || '',
            answerText: q.explanation || '',
            explicitDiagramId: q.diagram_id || null,
            context: 'quiz'
          });
          if (!quizDiag) return '';
          const note = Number(currId) === 8 && !quizDiag.isDynamic
            ? '<p>هذه اللوحة لتوضيح الفكرة. اعتمد على معطيات السؤال عند الحل.</p>' : '';
          return note + window.InlineDiagramEngine.renderCardHTML(quizDiag, { mode: 'quiz' });
        })()}
        <div class="quiz-report-row">
          <button type="button" class="btn btn-ghost btn-sm" data-action="open-report-modal" data-qid="${q.id}">🚩 خطأ في هذا السؤال؟ بلّغ</button>
        </div>
      </div>
    `;
    container.appendChild(qDiv);
    wireRichQuizQuestion(qDiv, q);
  });

  renderQuestionJumpGrid();
}

function getModelAnswerDisplayText(q) {
  if (!q) return '';
  const correctIdx = (q.correct !== undefined) ? q.correct : q.answer;
  if (q.qType === 'match' && Array.isArray(q.pairs)) {
    return q.pairs.map((p) => `${p[0]} ← ${p[1]}`).join(' | ');
  }
  if (q.qType === 'order' && Array.isArray(q.sequence)) {
    return q.sequence.map((s, i) => `${i + 1}. ${s}`).join(' ← ');
  }
  if (q.qType === 'map_pin' && q.correctPinLabel) {
    return `الموقع «${q.correctPinLabel}»`;
  }
  return Array.isArray(q.options) && Number.isInteger(correctIdx) ? String(q.options[correctIdx] || '') : '';
}

function ensureQuizResponseRecord(q) {
  if (!q) return null;
  if (!quizResponseState[q.id]) {
    quizResponseState[q.id] = {
      qId: q.id,
      currId: currentQuizMeta.currId,
      lessonId: q.lessonId ?? null,
      qType: q.qType || 'mcq',
      question: q.question || '',
      studentAnswer: null,
      modelAnswer: getModelAnswerDisplayText(q),
      firstAttempt: null,
      finalAttempt: null,
      attempts: 0,
      solutionRevealed: false,
      status: 'unanswered',
      answeredAt: null,
      responseTimeMs: null,
      mediaLoadFailed: false,
      touched: false
    };
  }
  return quizResponseState[q.id];
}

function recordGradedAttempt(q, studentAnswer, isCorrect, baseStatus, { revealNow = false, silentSave = false } = {}) {
  const rec = ensureQuizResponseRecord(q);
  if (!rec) return null;
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  rec.studentAnswer = studentAnswer;
  rec.answeredAt = nowIso;
  if (rec.responseTimeMs === null && quizQuestionStartMs[q.id]) {
    rec.responseTimeMs = Math.max(0, nowMs - quizQuestionStartMs[q.id]);
  }

  if (silentSave) {
    // حفظ تلقائي في وضع الامتحان أو قبل الضغط على تحقق: لا يكشف الحل ولا يجمّد المحاولة الأولى
    if (baseStatus !== 'unanswered') maybeLatchTimedLock();
    if (!rec.firstAttempt) {
      rec.status = baseStatus === 'unanswered'
        ? (rec.mediaLoadFailed ? 'technical_error' : 'unanswered')
        : (baseStatus === 'incomplete' ? 'incomplete' : 'answered_pending');
    }
    return rec;
  }

  if (baseStatus !== 'unanswered') maybeLatchTimedLock();
  rec.attempts = (rec.attempts || 0) + 1;
  const attemptObj = { answer: studentAnswer, isCorrect: Boolean(isCorrect), status: baseStatus, at: nowIso };
  if (!rec.firstAttempt) {
    rec.firstAttempt = attemptObj;
    if (revealNow) rec.solutionRevealed = true;
    rec.finalAttempt = attemptObj;
    if (baseStatus === 'unanswered') {
      rec.status = rec.mediaLoadFailed ? 'technical_error' : 'unanswered';
    } else if (baseStatus === 'incomplete') {
      rec.status = 'incomplete';
    } else {
      rec.status = isCorrect ? 'first_attempt_correct' : 'wrong';
    }
  } else {
    rec.finalAttempt = attemptObj;
    if (revealNow) rec.solutionRevealed = true;
    if (rec.firstAttempt.isCorrect) {
      rec.status = 'first_attempt_correct';
    } else if (rec.solutionRevealed && isCorrect) {
      rec.status = 'corrected_after_reveal';
    } else if (baseStatus === 'unanswered') {
      rec.status = rec.mediaLoadFailed ? 'technical_error' : 'unanswered';
    } else if (baseStatus === 'incomplete') {
      rec.status = 'incomplete';
    } else {
      rec.status = 'wrong';
    }
  }
  return rec;
}

function updateNeutralJumpAndBadge(qId, hasAnswer, labelText = 'تم الحفظ') {
  const statusBadge = document.getElementById(`q-status-badge-${qId}`);
  if (statusBadge) {
    statusBadge.innerHTML = hasAnswer
      ? `<span style="color: var(--primary); font-weight: 800;">${escapeHtml(labelText)}</span>`
      : 'لم يُجب بعد';
  }
  const jumpBtn = document.getElementById(`jump-btn-${qId}`);
  if (jumpBtn) {
    jumpBtn.classList.toggle('answered', Boolean(hasAnswer));
    jumpBtn.classList.remove('correct', 'wrong');
  }
}

function updateRevealedJumpAndBadge(qId, rec) {
  const statusBadge = document.getElementById(`q-status-badge-${qId}`);
  const jumpBtn = document.getElementById(`jump-btn-${qId}`);
  if (!rec) return;
  if (statusBadge) {
    if (rec.status === 'first_attempt_correct') {
      statusBadge.innerHTML = '<span style="color: #059669; font-weight: 800;">✓ إجابة صحيحة (المحاولة الأولى)</span>';
    } else if (rec.status === 'corrected_after_reveal') {
      statusBadge.innerHTML = '<span style="color: #d97706; font-weight: 800;">↺ تم التصحيح بعد كشف الحل (لا يُحتسب نجاحاً أولياً)</span>';
    } else if (rec.status === 'technical_error') {
      statusBadge.innerHTML = '<span style="color: #64748b; font-weight: 800;">⚠ تعذّر عرض الصورة (لا يُحتسب خطأً)</span>';
    } else if (rec.status === 'incomplete') {
      statusBadge.innerHTML = '<span style="color: #d97706; font-weight: 800;">◐ إجابة غير مكتملة</span>';
    } else if (rec.status === 'unanswered') {
      statusBadge.textContent = 'متروك دون إجابة';
    } else {
      statusBadge.innerHTML = '<span style="color: #dc2626; font-weight: 800;">✗ إجابة خاطئة</span>';
    }
  }
  if (jumpBtn) {
    const isAnswered = rec.status !== 'unanswered' && rec.status !== 'technical_error';
    jumpBtn.classList.toggle('answered', isAnswered);
    jumpBtn.classList.remove('correct', 'wrong');
    if (rec.status === 'first_attempt_correct') jumpBtn.classList.add('correct');
    else if (rec.status === 'wrong' || rec.status === 'incomplete' || rec.status === 'corrected_after_reveal') jumpBtn.classList.add('wrong');
  }
}

function getOrderListIndices(listEl) {
  if (!listEl) return [];
  return Array.from(listEl.querySelectorAll('.quiz-order-item'))
    .map((li) => quizOrderTokenMap.get(li.dataset.token))
    .filter((n) => Number.isInteger(n));
}

function getOrderListTexts(listEl) {
  if (!listEl) return [];
  return Array.from(listEl.querySelectorAll('.quiz-order-item'))
    .map((li) => (li.querySelector('.quiz-order-text')?.textContent || '').trim());
}

function openQuizVisualZoom(qId) {
  const q = currentQuizQuestions.find((item) => Number(item.id) === Number(qId));
  if (!q || !q.visualSrc) return;
  const revealed = quizSubmitted || Boolean(quizResponseState[q.id] && quizResponseState[q.id].solutionRevealed);
  const title = revealed && q.alt ? q.alt : (q.neutralAlt || 'صورة تعليمية توضيحية');
  let modal = document.getElementById('quizVisualZoomModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'quizVisualZoomModal';
    modal.className = 'modal-overlay hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'تكبير صورة السؤال');
    modal.innerHTML = `
      <div class="modal-box quiz-visual-zoom-box">
        <div class="quiz-visual-zoom-head">
          <strong id="quizVisualZoomTitle">صورة تعليمية</strong>
          <button type="button" class="btn btn-secondary btn-sm" id="quizVisualZoomCloseBtn">✕ إغلاق</button>
        </div>
        <div class="quiz-visual-zoom-body">
          <img id="quizVisualZoomImg" src="" alt="" />
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
    modal.querySelector('#quizVisualZoomCloseBtn')?.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
  }
  const titleEl = modal.querySelector('#quizVisualZoomTitle');
  const imgEl = modal.querySelector('#quizVisualZoomImg');
  if (titleEl) titleEl.textContent = title;
  if (imgEl) { imgEl.src = q.visualSrc; imgEl.alt = title; }
  modal.classList.remove('hidden');
}

// ربط التفاعلات الأصلية لأنماط الأسئلة السبعة مع الفصل التام بين التدريب والامتحان
function wireRichQuizQuestion(qDiv, q) {
  const qType = q.qType || 'mcq';
  const correctIdx = (q.correct !== undefined) ? q.correct : q.answer;
  const rec = ensureQuizResponseRecord(q);

  if (qType === 'fill') {
    const inp = qDiv.querySelector(`#fill-input-${q.id}`);
    const checkBtn = qDiv.querySelector(`#fill-check-${q.id}`);
    const toggleBtn = qDiv.querySelector(`#fill-toggle-opts-${q.id}`);
    const optsWrap = qDiv.querySelector(`#fill-opts-${q.id}`);
    const msg = qDiv.querySelector(`#fill-msg-${q.id}`);
    const compare = qDiv.querySelector(`#fill-compare-${q.id}`);
    toggleBtn?.addEventListener('click', () => {
      if (!instantFeedbackMode || quizSubmitted) return;
      optsWrap?.classList.toggle('hidden');
      toggleBtn.textContent = optsWrap?.classList.contains('hidden') ? '💡 أظهر خيارات مساعدة' : 'إخفاء الخيارات المساعدة';
    });

    const saveDraft = () => {
      if (quizSubmitted || !inp) return;
      const raw = inp.value;
      const hasVal = raw.trim().length > 0;
      if (hasVal) {
        selectedQuizAnswers[q.id] = { type: 'fill', value: raw };
        rec.touched = true;
      } else {
        delete selectedQuizAnswers[q.id];
      }
      recordGradedAttempt(q, raw, false, hasVal ? 'answered_pending' : 'unanswered', { silentSave: true });
      if (!instantFeedbackMode) {
        inp.classList.remove('is-ok', 'is-err');
        if (msg) { msg.textContent = hasVal ? 'تم حفظ إجابتك (تُصحَّح عند التسليم).' : ''; msg.className = 'quiz-widget-msg'; }
        updateNeutralJumpAndBadge(q.id, hasVal, 'تم الحفظ');
      }
      updateQuizProgressUI();
    };
    inp?.addEventListener('input', saveDraft);

    const evaluate = () => {
      if (quizSubmitted || !inp) return;
      const raw = inp.value;
      const graded = window.QuizGrader.gradeFill(raw, q);
      if (graded.status === 'unanswered') {
        delete selectedQuizAnswers[q.id];
        if (msg) { msg.textContent = 'اكتب إجابتك أولاً قبل التحقق.'; msg.className = 'quiz-widget-msg'; }
        inp.classList.remove('is-ok', 'is-err');
        recordGradedAttempt(q, '', false, 'unanswered', { silentSave: true });
        updateNeutralJumpAndBadge(q.id, false);
        updateQuizProgressUI();
        return;
      }
      selectedQuizAnswers[q.id] = { type: 'fill', value: raw };
      rec.touched = true;

      if (!instantFeedbackMode) {
        // وضع الامتحان: حفظ محايد دون أي لون أخضر/أحمر أو كشف حل
        inp.classList.remove('is-ok', 'is-err');
        if (msg) { msg.textContent = '✓ تم حفظ إجابتك مؤقتاً — سيظهر التصحيح بعد التسليم.'; msg.className = 'quiz-widget-msg'; }
        recordGradedAttempt(q, raw, false, 'answered_pending', { silentSave: true });
        updateNeutralJumpAndBadge(q.id, true, 'تم الحفظ');
        updateQuizProgressUI();
        return;
      }

      const updated = recordGradedAttempt(q, raw, graded.isCorrect, graded.isCorrect ? 'correct' : 'wrong', { revealNow: true });
      inp.classList.remove('is-ok', 'is-err');
      inp.classList.add(graded.isCorrect ? 'is-ok' : 'is-err');
      if (msg) {
        if (updated && updated.status === 'corrected_after_reveal') {
          msg.textContent = `↺ تم التصحيح بعد كشف الحل (لا يُحتسب نجاحاً من المحاولة الأولى) — إجابتك الحالية: ${raw}`;
          msg.className = 'quiz-widget-msg is-warn';
        } else if (graded.isCorrect) {
          msg.textContent = `✔ أحسنت! الإجابة صحيحة: ${q.options[correctIdx]}`;
          msg.className = 'quiz-widget-msg is-ok';
        } else {
          msg.textContent = `✖ إجابة غير مطابقة — إجابتك: «${raw}» | الإجابة الصحيحة: «${q.options[correctIdx]}»`;
          msg.className = 'quiz-widget-msg is-err';
        }
      }
      if (compare) {
        compare.classList.remove('hidden');
        compare.innerHTML = `<div><strong>إجابتك:</strong> ${escapeHtml(raw)}</div><div><strong>الإجابة النموذجية:</strong> ${escapeHtml(q.options[correctIdx])}</div>`;
      }
      const exp = document.getElementById(`explanation-${q.id}`);
      if (exp) {
        exp.classList.remove('hidden');
        exp.style.background = graded.isCorrect && updated.status !== 'corrected_after_reveal' ? 'var(--success-light)' : '#fef2f2';
        exp.style.borderColor = graded.isCorrect && updated.status !== 'corrected_after_reveal' ? '#86efac' : '#fca5a5';
      }
      updateRevealedJumpAndBadge(q.id, updated);
      updateQuizProgressUI();
    };
    checkBtn?.addEventListener('click', evaluate);
    inp?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); evaluate(); } });
  } else if (qType === 'match' && Array.isArray(q.pairs)) {
    const selects = Array.from(qDiv.querySelectorAll('.quiz-match-select'));
    const checkBtn = qDiv.querySelector(`#match-check-${q.id}`);
    const msg = qDiv.querySelector(`#match-msg-${q.id}`);

    const readMatchValues = () => selects.map((s) => s.value || '');
    const saveDraft = () => {
      if (quizSubmitted) return;
      const vals = readMatchValues();
      const anyFilled = vals.some(Boolean);
      const allFilled = vals.every(Boolean);
      if (anyFilled) {
        selectedQuizAnswers[q.id] = { type: 'match', values: vals };
        rec.touched = true;
      } else {
        delete selectedQuizAnswers[q.id];
      }
      recordGradedAttempt(q, vals, false, anyFilled ? (allFilled ? 'answered_pending' : 'incomplete') : 'unanswered', { silentSave: true });
      if (!instantFeedbackMode) {
        selects.forEach((s) => s.closest('.quiz-match-row')?.classList.remove('is-ok', 'is-err'));
        if (msg) {
          msg.textContent = anyFilled ? (allFilled ? 'تم حفظ مطابقاتك (تُصحَّح عند التسليم).' : 'إجابة غير مكتملة — اختر بقية الصفوف قبل التسليم.') : '';
          msg.className = 'quiz-widget-msg';
        }
        updateNeutralJumpAndBadge(q.id, anyFilled, allFilled ? 'تم الحفظ' : 'غير مكتمل');
      }
      updateQuizProgressUI();
    };
    selects.forEach((s) => s.addEventListener('change', saveDraft));

    checkBtn?.addEventListener('click', () => {
      if (quizSubmitted) return;
      const vals = readMatchValues();
      const graded = window.QuizGrader.gradeMatch(vals, q.pairs);
      if (graded.status === 'unanswered') {
        if (msg) { msg.textContent = 'اختر مطابقة لكل صف أولاً.'; msg.className = 'quiz-widget-msg'; }
        return;
      }
      selectedQuizAnswers[q.id] = { type: 'match', values: vals };
      rec.touched = true;

      if (!instantFeedbackMode) {
        selects.forEach((s) => s.closest('.quiz-match-row')?.classList.remove('is-ok', 'is-err'));
        if (msg) {
          msg.textContent = graded.status === 'incomplete'
            ? '✓ تم حفظ اختياراتك مؤقتاً (توجد صفوف غير مكتملة).'
            : '✓ تم حفظ مطابقاتك مؤقتاً — سيظهر التصحيح بعد التسليم.';
          msg.className = 'quiz-widget-msg';
        }
        recordGradedAttempt(q, vals, false, graded.status === 'incomplete' ? 'incomplete' : 'answered_pending', { silentSave: true });
        updateNeutralJumpAndBadge(q.id, true, graded.status === 'incomplete' ? 'غير مكتمل' : 'تم الحفظ');
        updateQuizProgressUI();
        return;
      }

      if (graded.status === 'incomplete') {
        if (msg) { msg.textContent = 'اختر مطابقة لكل صف أولاً لإتمام التحقق.'; msg.className = 'quiz-widget-msg is-warn'; }
        recordGradedAttempt(q, vals, false, 'incomplete', { silentSave: true });
        updateNeutralJumpAndBadge(q.id, true, 'غير مكتمل');
        updateQuizProgressUI();
        return;
      }

      selects.forEach((sel, idx) => {
        const row = sel.closest('.quiz-match-row');
        const okRow = Boolean(graded.rowResults[idx]);
        row?.classList.remove('is-ok', 'is-err');
        row?.classList.add(okRow ? 'is-ok' : 'is-err');
        const note = row?.querySelector(`[data-row-note="${idx}"]`);
        if (note) {
          note.classList.toggle('hidden', okRow);
          note.textContent = okRow ? '' : `الصواب: ${q.pairs[idx][1]}`;
        }
      });
      const updated = recordGradedAttempt(q, vals, graded.isCorrect, graded.isCorrect ? 'correct' : 'wrong', { revealNow: true });
      if (msg) {
        if (updated.status === 'corrected_after_reveal') {
          msg.textContent = `↺ تم التصحيح بعد كشف الحل (${graded.okCount}/${graded.total}) — لا يُحتسب نجاحاً أولياً.`;
          msg.className = 'quiz-widget-msg is-warn';
        } else {
          msg.textContent = graded.isCorrect
            ? `✔ ممتاز! جميع المطابقات صحيحة (${graded.okCount}/${graded.total}).`
            : `✖ لديك ${graded.okCount} من ${graded.total} مطابقات صحيحة.`;
          msg.className = `quiz-widget-msg ${graded.isCorrect ? 'is-ok' : 'is-err'}`;
        }
      }
      const exp = document.getElementById(`explanation-${q.id}`);
      if (exp) {
        exp.classList.remove('hidden');
        exp.style.background = graded.isCorrect && updated.status !== 'corrected_after_reveal' ? 'var(--success-light)' : '#fef2f2';
        exp.style.borderColor = graded.isCorrect && updated.status !== 'corrected_after_reveal' ? '#86efac' : '#fca5a5';
      }
      updateRevealedJumpAndBadge(q.id, updated);
      updateQuizProgressUI();
    });
  } else if (qType === 'order' && Array.isArray(q.sequence)) {
    const list = qDiv.querySelector(`#order-list-${q.id}`);
    const checkBtn = qDiv.querySelector(`#order-check-${q.id}`);
    const msg = qDiv.querySelector(`#order-msg-${q.id}`);
    const compare = qDiv.querySelector(`#order-compare-${q.id}`);

    const persistOrder = () => {
      if (quizSubmitted || !list) return;
      const indices = getOrderListIndices(list);
      const texts = getOrderListTexts(list);
      rec.touched = true;
      selectedQuizAnswers[q.id] = { type: 'order', indices, texts };
      recordGradedAttempt(q, texts, false, 'answered_pending', { silentSave: true });
      if (!instantFeedbackMode) {
        Array.from(list.querySelectorAll('.quiz-order-item')).forEach((li) => li.classList.remove('is-ok', 'is-err'));
        if (msg) { msg.textContent = 'تم حفظ ترتيبك (يُصحَّح عند التسليم).'; msg.className = 'quiz-widget-msg'; }
        updateNeutralJumpAndBadge(q.id, true, 'تم الحفظ');
      }
      updateQuizProgressUI();
    };

    const moveItem = (li, dir) => {
      if (quizSubmitted || !list || !li) return;
      if (dir === 'up' && li.previousElementSibling) {
        list.insertBefore(li, li.previousElementSibling);
        persistOrder();
        li.focus?.();
      } else if (dir === 'down' && li.nextElementSibling) {
        list.insertBefore(li.nextElementSibling, li);
        persistOrder();
        li.focus?.();
      }
    };

    list?.addEventListener('click', (e) => {
      const btn = e.target.closest('.quiz-order-move');
      if (!btn) return;
      moveItem(btn.closest('.quiz-order-item'), btn.dataset.dir);
    });

    list?.addEventListener('keydown', (e) => {
      const li = e.target.closest?.('.quiz-order-item');
      if (!li || quizSubmitted) return;
      if (e.key === 'ArrowUp') { e.preventDefault(); moveItem(li, 'up'); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); moveItem(li, 'down'); }
    });

    // سحب وإفلات بالفأرة
    let draggedLi = null;
    list?.addEventListener('dragstart', (e) => {
      if (quizSubmitted) { e.preventDefault(); return; }
      draggedLi = e.target.closest('.quiz-order-item');
      if (draggedLi) draggedLi.classList.add('is-dragging');
    });
    list?.addEventListener('dragover', (e) => {
      if (quizSubmitted || !draggedLi) return;
      e.preventDefault();
      const target = e.target.closest('.quiz-order-item');
      if (!target || target === draggedLi) return;
      const rect = target.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      list.insertBefore(draggedLi, after ? target.nextSibling : target);
    });
    list?.addEventListener('dragend', () => {
      if (draggedLi) {
        draggedLi.classList.remove('is-dragging');
        draggedLi = null;
        persistOrder();
      }
    });

    checkBtn?.addEventListener('click', () => {
      if (quizSubmitted || !list) return;
      const indices = getOrderListIndices(list);
      const texts = getOrderListTexts(list);
      rec.touched = true;
      selectedQuizAnswers[q.id] = { type: 'order', indices, texts };

      if (!instantFeedbackMode) {
        Array.from(list.querySelectorAll('.quiz-order-item')).forEach((li) => li.classList.remove('is-ok', 'is-err'));
        if (msg) { msg.textContent = '✓ تم حفظ ترتيبك مؤقتاً — سيظهر التصحيح بعد التسليم.'; msg.className = 'quiz-widget-msg'; }
        recordGradedAttempt(q, texts, false, 'answered_pending', { silentSave: true });
        updateNeutralJumpAndBadge(q.id, true, 'تم الحفظ');
        updateQuizProgressUI();
        return;
      }

      const graded = window.QuizGrader.gradeOrder(indices, q.sequence);
      Array.from(list.querySelectorAll('.quiz-order-item')).forEach((li, pos) => {
        li.classList.remove('is-ok', 'is-err');
        li.classList.add(graded.itemResults[pos] ? 'is-ok' : 'is-err');
      });
      const updated = recordGradedAttempt(q, texts, graded.isCorrect, graded.isCorrect ? 'correct' : 'wrong', { revealNow: true });
      if (msg) {
        if (updated.status === 'corrected_after_reveal') {
          msg.textContent = '↺ تم التصحيح بعد كشف الحل — لا يُحتسب نجاحاً أولياً.';
          msg.className = 'quiz-widget-msg is-warn';
        } else {
          msg.textContent = graded.isCorrect ? '✔ ترتيب صحيح تماماً!' : '✖ الترتيب غير صحيح — راجع الترتيب النموذجي أدناه.';
          msg.className = `quiz-widget-msg ${graded.isCorrect ? 'is-ok' : 'is-err'}`;
        }
      }
      if (compare) {
        compare.classList.remove('hidden');
        compare.innerHTML = `<div><strong>ترتيبك:</strong> ${escapeHtml(texts.join(' ← '))}</div><div><strong>الترتيب النموذجي:</strong> ${escapeHtml(q.sequence.join(' ← '))}</div>`;
      }
      const exp = document.getElementById(`explanation-${q.id}`);
      if (exp) {
        exp.classList.remove('hidden');
        exp.style.background = graded.isCorrect && updated.status !== 'corrected_after_reveal' ? 'var(--success-light)' : '#fef2f2';
        exp.style.borderColor = graded.isCorrect && updated.status !== 'corrected_after_reveal' ? '#86efac' : '#fca5a5';
      }
      updateRevealedJumpAndBadge(q.id, updated);
      updateQuizProgressUI();
    });
  } else if (qType === 'map_pin' && Array.isArray(q.pins)) {
    const stage = qDiv.querySelector(`#mappin-stage-${q.id}`);
    const img = qDiv.querySelector(`#mappin-img-${q.id}`);
    const errBox = qDiv.querySelector(`#mappin-err-${q.id}`);
    const retryBtn = qDiv.querySelector(`#mappin-retry-${q.id}`);
    const quizMapSrc = q.blankMapSrc || q.mapSrc;
    const markMapFailed = () => {
      rec.mediaLoadFailed = true;
      if (stage) stage.classList.add('hidden');
      if (errBox) errBox.classList.remove('hidden');
      if (rec.status === 'unanswered') rec.status = 'technical_error';
    };
    const markMapLoaded = () => {
      rec.mediaLoadFailed = false;
      if (stage) stage.classList.remove('hidden');
      if (errBox) errBox.classList.add('hidden');
      if (rec.status === 'technical_error') rec.status = 'unanswered';
    };
    if (img) {
      img.addEventListener('error', markMapFailed);
      img.addEventListener('load', markMapLoaded);
      if (img.complete && img.naturalWidth === 0) markMapFailed();
    }
    retryBtn?.addEventListener('click', () => {
      if (!img || !quizMapSrc) return;
      errBox?.classList.add('hidden');
      stage?.classList.remove('hidden');
      const sep = quizMapSrc.includes('?') ? '&' : '?';
      img.src = `${quizMapSrc}${sep}_retry=${Date.now()}`;
    });
    const dots = Array.from(qDiv.querySelectorAll('.quiz-mappin-dot'));
    const compare = qDiv.querySelector(`#mappin-compare-${q.id}`);
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        if (quizSubmitted) return;
        const lbl = dot.dataset.pinLabel || '';
        const matchedIdx = q.options.findIndex((opt) => opt.includes(`«${lbl}»`));
        const isCorrectPin = lbl === q.correctPinLabel;
        selectedQuizAnswers[q.id] = { type: 'map_pin', label: lbl, optIdx: matchedIdx >= 0 ? matchedIdx : null };
        rec.touched = true;

        dots.forEach((d) => {
          d.classList.remove('is-selected', 'is-ok', 'is-err');
          if (instantFeedbackMode && d.dataset.pinLabel === q.correctPinLabel) d.classList.add('is-ok');
        });
        dot.classList.add('is-selected');
        if (instantFeedbackMode) dot.classList.add(isCorrectPin ? 'is-ok' : 'is-err');

        q.options.forEach((_, idx) => {
          const optBtn = document.getElementById(`opt-${q.id}-${idx}`);
          if (!optBtn) return;
          optBtn.classList.remove('selected', 'correct', 'wrong');
          if (idx === matchedIdx) optBtn.classList.add('selected');
          if (instantFeedbackMode) {
            if (idx === correctIdx) optBtn.classList.add('correct');
            else if (idx === matchedIdx && !isCorrectPin) optBtn.classList.add('wrong');
          }
        });

        if (!instantFeedbackMode) {
          recordGradedAttempt(q, `الموقع «${lbl}»`, false, 'answered_pending', { silentSave: true });
          updateNeutralJumpAndBadge(q.id, true, `تم اختيار «${lbl}»`);
          updateQuizProgressUI();
          return;
        }
        const updated = recordGradedAttempt(q, `الموقع «${lbl}»`, isCorrectPin, isCorrectPin ? 'correct' : 'wrong', { revealNow: true });
        if (compare) {
          compare.classList.remove('hidden');
          compare.innerHTML = `<div><strong>اختيارك:</strong> الموقع «${escapeHtml(lbl)}»</div><div><strong>الموقع الصحيح:</strong> الموقع «${escapeHtml(q.correctPinLabel || '')}»</div>`;
        }
        const exp = document.getElementById(`explanation-${q.id}`);
        if (exp) {
          exp.classList.remove('hidden');
          exp.style.background = isCorrectPin && updated.status !== 'corrected_after_reveal' ? 'var(--success-light)' : '#fef2f2';
          exp.style.borderColor = isCorrectPin && updated.status !== 'corrected_after_reveal' ? '#86efac' : '#fca5a5';
        }
        updateRevealedJumpAndBadge(q.id, updated);
        updateQuizProgressUI();
      });
    });
  } else if (qType === 'visual') {
    const img = qDiv.querySelector(`#visual-img-${q.id}`);
    const errBox = qDiv.querySelector(`#visual-err-${q.id}`);
    const retryBtn = qDiv.querySelector(`#visual-retry-${q.id}`);
    const markFailed = () => {
      rec.mediaLoadFailed = true;
      if (img) img.classList.add('hidden');
      if (errBox) errBox.classList.remove('hidden');
      if (rec.status === 'unanswered') rec.status = 'technical_error';
    };
    const markLoaded = () => {
      rec.mediaLoadFailed = false;
      if (img) img.classList.remove('hidden');
      if (errBox) errBox.classList.add('hidden');
      if (rec.status === 'technical_error') rec.status = 'unanswered';
    };
    if (img) {
      img.addEventListener('error', markFailed);
      img.addEventListener('load', markLoaded);
      if (img.complete && img.naturalWidth === 0) markFailed();
    }
    retryBtn?.addEventListener('click', () => {
      if (!img || !q.visualSrc) return;
      errBox?.classList.add('hidden');
      img.classList.remove('hidden');
      const sep = q.visualSrc.includes('?') ? '&' : '?';
      img.src = `${q.visualSrc}${sep}_retry=${Date.now()}`;
    });
  }
}

// توليد شبكة أزرار القفز السريع بين الأسئلة (1 .. 10)
function renderQuestionJumpGrid() {
  const grid = document.getElementById('quizJumpGrid');
  if (!grid) return;
  grid.innerHTML = '';

  currentQuizQuestions.forEach((q, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `jump-btn-${q.id}`;
    btn.className = 'quiz-jump-btn';
    btn.textContent = (idx + 1);
    btn.title = `الذهاب للسؤال ${idx + 1}`;
    btn.onclick = () => jumpToQuizQuestion(q.id);
    grid.appendChild(btn);
  });
}

// القفز المباشر لسؤال محدد مع وميض التركيز
function jumpToQuizQuestion(qId) {
  const el = document.getElementById(`quiz-q-${qId}`);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.style.transition = 'all 0.3s ease';
  el.style.boxShadow = '0 0 0 3px #6366f1, 0 10px 25px rgba(99, 102, 241, 0.2)';
  setTimeout(() => {
    el.style.boxShadow = '';
  }, 1200);
}

// اختيار إجابة السؤال والتصحيح الفوري (مع حفظ المحاولة الأولى ومنع الغش بعد كشف الحل)
function selectQuizAnswer(qId, optIdx) {
  if (quizSubmitted) return;
  const q = currentQuizQuestions.find(item => item.id === qId);
  if (!q) return;

  const correctTarget = (q.correct !== undefined) ? q.correct : q.answer;
  const isCorrect = (optIdx === correctTarget);
  const chosenText = Array.isArray(q.options) ? String(q.options[optIdx] || '') : String(optIdx);
  selectedQuizAnswers[qId] = optIdx;

  // مزامنة الدبوس المختار على الخريطة إن كان السؤال map_pin
  if (q.qType === 'map_pin' && Array.isArray(q.pins)) {
    const matchedPin = q.pins.find((p) => chosenText.includes(`«${p.label}»`));
    const dots = Array.from(document.querySelectorAll(`#mappin-box-${q.id} .quiz-mappin-dot`));
    dots.forEach((d) => {
      d.classList.remove('is-selected', 'is-ok', 'is-err');
      if (matchedPin && d.dataset.pinLabel === matchedPin.label) d.classList.add('is-selected');
      if (instantFeedbackMode && d.dataset.pinLabel === q.correctPinLabel) d.classList.add('is-ok');
      else if (instantFeedbackMode && matchedPin && d.dataset.pinLabel === matchedPin.label && !isCorrect) d.classList.add('is-err');
    });
  }

  // تحديث حالة الأزرار
  q.options.forEach((_, idx) => {
    const btn = document.getElementById(`opt-${qId}-${idx}`);
    if (btn) {
      btn.classList.remove('selected', 'correct', 'wrong');
      if (idx === optIdx) {
        btn.classList.add('selected');
      }
      if (instantFeedbackMode) {
        if (idx === correctTarget) {
          btn.classList.add('correct');
        } else if (idx === optIdx && !isCorrect) {
          btn.classList.add('wrong');
        }
      }
    }
  });

  if (!instantFeedbackMode) {
    recordGradedAttempt(q, chosenText, false, 'answered_pending', { silentSave: true });
    updateNeutralJumpAndBadge(qId, true, 'تمت الإجابة');
    updateQuizProgressUI();
    return;
  }

  const updated = recordGradedAttempt(q, chosenText, isCorrect, isCorrect ? 'correct' : 'wrong', { revealNow: true });

  // إظهار التفسير في نمط التصحيح الفوري وكشف الاسم الحقيقي للصورة بعد الحل فقط
  if (q.qType === 'visual' && q.alt) {
    const imgEl = document.getElementById(`visual-img-${q.id}`);
    if (imgEl) imgEl.alt = q.alt;
  }
  const exp = document.getElementById(`explanation-${qId}`);
  if (exp) {
    exp.classList.remove('hidden');
    if (isCorrect && updated.status !== 'corrected_after_reveal') {
      exp.style.background = 'var(--success-light)';
      exp.style.borderColor = '#86efac';
    } else if (updated.status === 'corrected_after_reveal') {
      exp.style.background = '#fffbeb';
      exp.style.borderColor = '#fcd34d';
    } else {
      exp.style.background = '#fef2f2';
      exp.style.borderColor = '#fca5a5';
    }
  }

  updateRevealedJumpAndBadge(qId, updated);
  updateQuizProgressUI();
}

// تحديث مؤشرات شريط التقدم ونسبة الإنجاز
function updateQuizProgressUI() {
  const total = currentQuizQuestions.length;
  if (total === 0) return;
  const answeredCount = currentQuizQuestions.filter((q) => {
    const raw = selectedQuizAnswers[q.id];
    if (raw === undefined || raw === null) return false;
    if (typeof raw === 'object' && raw.type === 'fill') return String(raw.value || '').trim().length > 0;
    if (typeof raw === 'object' && raw.type === 'match') return Array.isArray(raw.values) && raw.values.some(Boolean);
    return true;
  }).length;
  const pct = Math.round((answeredCount / total) * 100);

  const progText = document.getElementById('quizProgressText');
  if (progText) progText.textContent = `تمت إجابة ${answeredCount} من ${total} أسئلة`;

  const accText = document.getElementById('quizAccuracyText');
  if (accText) accText.textContent = `نسبة الإنجاز: ${pct}%`;

  const bar = document.getElementById('quizProgressBar');
  if (bar) bar.style.width = `${pct}%`;
}

// مزامنة كافة الإجابات المكتوبة/المختارة غير المُحقَّق منها قبل التسليم أو انتهاء الوقت
function syncPendingWidgetAnswers() {
  currentQuizQuestions.forEach((q) => {
    const qType = q.qType || 'mcq';
    const rec = ensureQuizResponseRecord(q);
    if (qType === 'fill') {
      const inp = document.getElementById(`fill-input-${q.id}`);
      if (inp && typeof inp.value === 'string') {
        const raw = inp.value;
        if (raw.trim()) {
          selectedQuizAnswers[q.id] = { type: 'fill', value: raw };
          rec.touched = true;
        } else if (typeof selectedQuizAnswers[q.id] === 'object' && selectedQuizAnswers[q.id]?.type === 'fill') {
          delete selectedQuizAnswers[q.id];
        }
      }
    } else if (qType === 'match' && Array.isArray(q.pairs)) {
      const box = document.getElementById(`match-box-${q.id}`);
      if (box) {
        const vals = Array.from(box.querySelectorAll('.quiz-match-select')).map((s) => s.value || '');
        if (vals.some(Boolean)) {
          selectedQuizAnswers[q.id] = { type: 'match', values: vals };
          rec.touched = true;
        }
      }
    } else if (qType === 'order' && Array.isArray(q.sequence)) {
      const list = document.getElementById(`order-list-${q.id}`);
      if (list && (rec.touched || (selectedQuizAnswers[q.id] && selectedQuizAnswers[q.id].type === 'order'))) {
        selectedQuizAnswers[q.id] = {
          type: 'order',
          indices: getOrderListIndices(list),
          texts: getOrderListTexts(list)
        };
      }
    }
  });
}

function gradeCurrentAnswer(q) {
  const rec = ensureQuizResponseRecord(q);
  const qType = q.qType || 'mcq';
  const correctTarget = (q.correct !== undefined) ? q.correct : q.answer;
  const rawAns = selectedQuizAnswers[q.id];

  if (qType === 'fill') {
    if (typeof rawAns === 'number' && Array.isArray(q.options)) {
      const chosenTxt = String(q.options[rawAns] || '');
      const ok = rawAns === correctTarget;
      return { isCorrect: ok, status: ok ? 'first_attempt_correct' : 'wrong', studentAnswer: chosenTxt, modelAnswer: rec.modelAnswer };
    }
    const textVal = (rawAns && typeof rawAns === 'object' && rawAns.type === 'fill') ? rawAns.value : '';
    const graded = window.QuizGrader.gradeFill(textVal, q);
    if (graded.status === 'unanswered') return { isCorrect: false, status: 'unanswered', studentAnswer: '', modelAnswer: rec.modelAnswer };
    return { isCorrect: graded.isCorrect, status: graded.isCorrect ? 'first_attempt_correct' : 'wrong', studentAnswer: textVal, modelAnswer: rec.modelAnswer };
  }

  if (qType === 'match' && Array.isArray(q.pairs)) {
    const vals = (rawAns && typeof rawAns === 'object' && rawAns.type === 'match') ? rawAns.values : [];
    const graded = window.QuizGrader.gradeMatch(vals, q.pairs);
    if (graded.status === 'unanswered') return { isCorrect: false, status: 'unanswered', studentAnswer: [], modelAnswer: rec.modelAnswer, matchResult: graded };
    if (graded.status === 'incomplete') return { isCorrect: false, status: 'incomplete', studentAnswer: vals, modelAnswer: rec.modelAnswer, matchResult: graded };
    return { isCorrect: graded.isCorrect, status: graded.isCorrect ? 'first_attempt_correct' : 'wrong', studentAnswer: vals, modelAnswer: rec.modelAnswer, matchResult: graded };
  }

  if (qType === 'order' && Array.isArray(q.sequence)) {
    if (!rawAns || typeof rawAns !== 'object' || rawAns.type !== 'order') {
      return { isCorrect: false, status: 'unanswered', studentAnswer: [], modelAnswer: rec.modelAnswer };
    }
    const graded = window.QuizGrader.gradeOrder(rawAns.indices, q.sequence);
    return { isCorrect: graded.isCorrect, status: graded.isCorrect ? 'first_attempt_correct' : 'wrong', studentAnswer: rawAns.texts || [], modelAnswer: rec.modelAnswer, orderResult: graded };
  }

  if (qType === 'map_pin') {
    if (rawAns && typeof rawAns === 'object' && rawAns.type === 'map_pin') {
      const graded = window.QuizGrader.gradeMapPin(rawAns.label, q.correctPinLabel);
      return { isCorrect: graded.isCorrect, status: graded.isCorrect ? 'first_attempt_correct' : 'wrong', studentAnswer: `الموقع «${rawAns.label}»`, modelAnswer: rec.modelAnswer, chosenLabel: rawAns.label };
    }
    if (typeof rawAns === 'number') {
      const ok = rawAns === correctTarget;
      const chosenTxt = Array.isArray(q.options) ? String(q.options[rawAns] || '') : '';
      return { isCorrect: ok, status: ok ? 'first_attempt_correct' : 'wrong', studentAnswer: chosenTxt, modelAnswer: rec.modelAnswer };
    }
    return { isCorrect: false, status: rec.mediaLoadFailed ? 'technical_error' : 'unanswered', studentAnswer: '', modelAnswer: rec.modelAnswer };
  }

  // MCQ / TF / Visual
  if (rawAns === undefined || rawAns === null) {
    return { isCorrect: false, status: rec.mediaLoadFailed ? 'technical_error' : 'unanswered', studentAnswer: '', modelAnswer: rec.modelAnswer };
  }
  const ok = rawAns === correctTarget;
  const chosenTxt = Array.isArray(q.options) ? String(q.options[rawAns] || '') : String(rawAns);
  return { isCorrect: ok, status: ok ? 'first_attempt_correct' : 'wrong', studentAnswer: chosenTxt, modelAnswer: rec.modelAnswer };
}

function evaluateQuestionFinalResult(q) {
  const rec = ensureQuizResponseRecord(q);
  const latest = gradeCurrentAnswer(q);

  // إذا كان الطالب قد أجاب سابقاً في وضع التدريب الحر فالمحاولة الأولى هي المعيار الحقيقي للدرجة
  // لكن آخر إجابة تُصحَّح دائماً وتُحفظ في finalAttempt وتُعرض في التقرير بلا تناقض
  if (rec.firstAttempt) {
    const firstOk = Boolean(rec.firstAttempt.isCorrect);
    const status = firstOk
      ? 'first_attempt_correct'
      : (rec.solutionRevealed && latest.isCorrect
        ? 'corrected_after_reveal'
        : (rec.firstAttempt.status === 'incomplete'
          ? 'incomplete'
          : (rec.firstAttempt.status === 'unanswered' ? (rec.mediaLoadFailed ? 'technical_error' : 'unanswered') : 'wrong')));
    return {
      isCorrect: firstOk,
      status,
      studentAnswer: latest.studentAnswer,
      firstAnswer: rec.firstAttempt.answer,
      finalAnswer: latest.studentAnswer,
      finalIsCorrect: Boolean(latest.isCorrect),
      finalStatus: latest.status,
      modelAnswer: rec.modelAnswer,
      chosenLabel: latest.chosenLabel,
      matchResult: latest.matchResult,
      orderResult: latest.orderResult
    };
  }

  return {
    ...latest,
    firstAnswer: latest.studentAnswer,
    finalAnswer: latest.studentAnswer,
    finalIsCorrect: Boolean(latest.isCorrect),
    finalStatus: latest.status
  };
}

// تسليم الاختبار وحساب الدرجة وإظهار شهادة الإنجاز
function submitQuiz(restoring = false, submitOpts = {}) {
  if (quizSubmitted || !currentQuizQuestions.length) return;
  syncPendingWidgetAnswers();
  quizSubmitted = true;
  stopQuizTimer();
  const autoSubmitted = Boolean(submitOpts && submitOpts.autoSubmitted);
  for (const id of ['btnToggleQuizTimer', 'btnToggleInstantFeedback']) {
    const control = document.getElementById(id);
    if (control) control.disabled = true;
  }
  let skipped = 0;
  let incompleteCount = 0;
  let correctedAfterRevealCount = 0;
  let technicalErrorCount = 0;
  let score = 0;
  let wrongQuestions = [];
  const total = currentQuizQuestions.length;
  const responseRecords = [];

  currentQuizQuestions.forEach(q => {
    const qType = q.qType || 'mcq';
    const userAns = selectedQuizAnswers[q.id];
    const correctTarget = (q.correct !== undefined) ? q.correct : q.answer;
    const evalRes = evaluateQuestionFinalResult(q);
    const rec = ensureQuizResponseRecord(q);
    rec.status = evalRes.status;
    rec.studentAnswer = evalRes.studentAnswer;
    rec.solutionRevealed = true;
    const submitNowIso = new Date().toISOString();
    if (!rec.firstAttempt) {
      rec.firstAttempt = {
        answer: evalRes.firstAnswer ?? evalRes.studentAnswer,
        isCorrect: evalRes.isCorrect,
        status: evalRes.status,
        at: submitNowIso
      };
    }
    rec.finalAttempt = {
      answer: evalRes.finalAnswer ?? evalRes.studentAnswer,
      isCorrect: Boolean(evalRes.finalIsCorrect),
      status: evalRes.finalStatus || evalRes.status,
      at: submitNowIso
    };

    const isCorrect = evalRes.isCorrect;
    if (evalRes.status === 'technical_error') {
      technicalErrorCount++;
    } else if (isCorrect) {
      score++;
    } else {
      if (evalRes.status === 'unanswered') skipped++;
      else if (evalRes.status === 'incomplete') incompleteCount++;
      else if (evalRes.status === 'corrected_after_reveal') correctedAfterRevealCount++;
      wrongQuestions.push(q);
    }

    // قفل وإظهار الإجابات النموذجية وإجابة الطالب لكل نمط
    if (qType === 'fill') {
      const inp = document.getElementById(`fill-input-${q.id}`);
      const chk = document.getElementById(`fill-check-${q.id}`);
      const tog = document.getElementById(`fill-toggle-opts-${q.id}`);
      const cmp = document.getElementById(`fill-compare-${q.id}`);
      const fillMsg = document.getElementById(`fill-msg-${q.id}`);
      if (fillMsg) { fillMsg.textContent = ''; fillMsg.className = 'quiz-widget-msg'; }
      if (inp) {
        inp.disabled = true;
        inp.classList.remove('is-ok', 'is-err');
        if (evalRes.status !== 'unanswered') inp.classList.add(isCorrect ? 'is-ok' : 'is-err');
      }
      if (chk) chk.disabled = true;
      if (tog) tog.disabled = true;
      if (cmp) {
        cmp.classList.remove('hidden');
        const firstTxt = formatQuizAnswerText(rec.firstAttempt?.answer) || '— (لم تُكتب إجابة)';
        const finalTxt = formatQuizAnswerText(rec.finalAttempt?.answer) || '— (لم تُكتب إجابة)';
        if (firstTxt !== finalTxt) {
          cmp.innerHTML = `<div><strong>محاولتك الأولى (المحتسبة):</strong> ${escapeHtml(firstTxt)}</div><div><strong>إجابتك الأخيرة:</strong> ${escapeHtml(finalTxt)}</div><div><strong>الإجابة النموذجية:</strong> ${escapeHtml(rec.modelAnswer)}</div>`;
        } else {
          cmp.innerHTML = `<div><strong>إجابتك:</strong> ${escapeHtml(finalTxt)}</div><div><strong>الإجابة النموذجية:</strong> ${escapeHtml(rec.modelAnswer)}</div>`;
        }
      }
    } else if (qType === 'match' && Array.isArray(q.pairs)) {
      const box = document.getElementById(`match-box-${q.id}`);
      const chk = document.getElementById(`match-check-${q.id}`);
      if (chk) chk.disabled = true;
      if (box) {
        const selects = Array.from(box.querySelectorAll('.quiz-match-select'));
        selects.forEach((sel, idx) => {
          sel.disabled = true;
          const row = sel.closest('.quiz-match-row');
          const rowOk = sel.value === q.pairs[idx][1];
          row?.classList.remove('is-ok', 'is-err');
          row?.classList.add(rowOk ? 'is-ok' : 'is-err');
          const note = row?.querySelector(`[data-row-note="${idx}"]`);
          if (note) {
            note.classList.toggle('hidden', rowOk);
            note.textContent = rowOk ? '' : `الصواب: ${q.pairs[idx][1]}`;
          }
        });
      }
    } else if (qType === 'order' && Array.isArray(q.sequence)) {
      const list = document.getElementById(`order-list-${q.id}`);
      const chk = document.getElementById(`order-check-${q.id}`);
      const cmp = document.getElementById(`order-compare-${q.id}`);
      if (chk) chk.disabled = true;
      if (list) {
        const indices = getOrderListIndices(list);
        const texts = getOrderListTexts(list);
        Array.from(list.querySelectorAll('.quiz-order-item')).forEach((li, pos) => {
          li.setAttribute('draggable', 'false');
          li.classList.remove('is-ok', 'is-err');
          if (evalRes.status !== 'unanswered') li.classList.add(indices[pos] === pos ? 'is-ok' : 'is-err');
        });
        list.querySelectorAll('.quiz-order-move').forEach((b) => { b.disabled = true; });
        if (cmp) {
          cmp.classList.remove('hidden');
          const firstSeq = formatQuizAnswerText(rec.firstAttempt?.answer) || '— (لم يُعدَّل الترتيب)';
          const studentSeq = evalRes.status === 'unanswered' ? '— (لم يُعدَّل الترتيب)' : texts.join(' ← ');
          const finalCmp = formatQuizAnswerText(rec.finalAttempt?.answer);
          if (firstSeq && finalCmp && firstSeq !== finalCmp) {
            cmp.innerHTML = `<div><strong>ترتيبك الأول (المحتسب):</strong> ${escapeHtml(firstSeq.replace(/\s*\|\s*/g, ' ← '))}</div><div><strong>ترتيبك الأخير:</strong> ${escapeHtml(studentSeq)}</div><div><strong>الترتيب النموذجي:</strong> ${escapeHtml(q.sequence.join(' ← '))}</div>`;
          } else {
            cmp.innerHTML = `<div><strong>ترتيبك:</strong> ${escapeHtml(studentSeq)}</div><div><strong>الترتيب النموذجي:</strong> ${escapeHtml(q.sequence.join(' ← '))}</div>`;
          }
        }
      }
    } else if (qType === 'map_pin') {
      const dots = Array.from(document.querySelectorAll(`#mappin-box-${q.id} .quiz-mappin-dot`));
      const cmp = document.getElementById(`mappin-compare-${q.id}`);
      const chosenLbl = evalRes.chosenLabel || '';
      dots.forEach((d) => {
        d.disabled = true;
        d.classList.remove('is-ok', 'is-err');
        if (d.dataset.pinLabel === q.correctPinLabel) d.classList.add('is-ok');
        else if (chosenLbl && d.dataset.pinLabel === chosenLbl && !isCorrect) d.classList.add('is-err');
      });
      if (cmp) {
        cmp.classList.remove('hidden');
        const firstTxt = formatQuizAnswerText(rec.firstAttempt?.answer) || '— (لم يُحدَّد موقع)';
        const finalTxt = formatQuizAnswerText(evalRes.studentAnswer) || '— (لم يُحدَّد موقع)';
        if (firstTxt !== finalTxt) {
          cmp.innerHTML = `<div><strong>اختيارك الأول (المحتسب):</strong> ${escapeHtml(firstTxt)}</div><div><strong>اختيارك الأخير:</strong> ${escapeHtml(finalTxt)}</div><div><strong>الموقع الصحيح:</strong> الموقع «${escapeHtml(q.correctPinLabel || '')}»</div>`;
        } else {
          cmp.innerHTML = `<div><strong>اختيارك:</strong> ${escapeHtml(finalTxt)}</div><div><strong>الموقع الصحيح:</strong> الموقع «${escapeHtml(q.correctPinLabel || '')}»</div>`;
        }
      }
    } else if (qType === 'visual' && q.alt) {
      const imgEl = document.getElementById(`visual-img-${q.id}`);
      if (imgEl) imgEl.alt = q.alt;
    }

    // إبراز خيارات MCQ / TF / Visual / MapPin option buttons
    q.options.forEach((_, idx) => {
      const btn = document.getElementById(`opt-${q.id}-${idx}`);
      if (btn) {
        btn.disabled = true;
        btn.classList.remove('correct', 'wrong');
        if (idx === correctTarget) {
          btn.classList.add('correct');
        } else if (idx === userAns && !isCorrect) {
          btn.classList.add('wrong');
        }
      }
    });

    const exp = document.getElementById(`explanation-${q.id}`);
    if (exp) {
      exp.classList.remove('hidden');
      if (evalRes.status === 'technical_error') {
        exp.style.background = '#f8fafc';
        exp.style.borderColor = '#cbd5e1';
      } else if (isCorrect) {
        exp.style.background = 'var(--success-light)';
        exp.style.borderColor = '#86efac';
      } else if (evalRes.status === 'corrected_after_reveal') {
        exp.style.background = '#fffbeb';
        exp.style.borderColor = '#fcd34d';
      } else {
        exp.style.background = '#fef2f2';
        exp.style.borderColor = '#fca5a5';
      }
    }

    updateRevealedJumpAndBadge(q.id, rec);

    responseRecords.push({
      qId: Number(q.id),
      lessonId: q.lessonId ?? null,
      qType,
      question: String(q.question || '').slice(0, 220),
      studentAnswer: formatQuizAnswerText(evalRes.studentAnswer).slice(0, 160),
      firstAnswer: formatQuizAnswerText(rec.firstAttempt?.answer).slice(0, 160),
      finalAnswer: formatQuizAnswerText(rec.finalAttempt?.answer).slice(0, 160),
      modelAnswer: String(rec.modelAnswer || '').slice(0, 160),
      firstAttemptCorrect: Boolean(rec.firstAttempt && rec.firstAttempt.isCorrect),
      finalCorrect: Boolean(rec.finalAttempt && rec.finalAttempt.isCorrect),
      attempts: rec.attempts || (evalRes.status === 'unanswered' || evalRes.status === 'technical_error' ? 0 : 1),
      solutionRevealed: Boolean(rec.solutionRevealed),
      status: evalRes.status,
      responseTimeMs: rec.responseTimeMs
    });
  });

  const effectiveTotal = Math.max(0, total - technicalErrorCount);
  const pct = effectiveTotal > 0 ? Math.round((score / effectiveTotal) * 100) : 0;

  if (autoSubmitted) {
    quizLastAutoSubmitNotice = '⏰ انتهى وقت الامتحان المحدد وتم تسليم جميع إجاباتك المحفوظة تلقائياً.';
    showQuizSessionNotice(quizLastAutoSubmitNotice, 'warn');
    if (window.A11yManager && typeof window.A11yManager.announce === 'function') {
      window.A11yManager.announce(quizLastAutoSubmitNotice);
    }
  }

  // حساب تحليل الأداء حسب الموضوع / الدرس وفصل الأسئلة غير المرتبطة دون تخمين
  const gradeId = (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.getGradeIdForCurr === 'function')
    ? SubjectRegistry.getGradeIdForCurr(currentQuizMeta.currId)
    : getCurrentGradeId();
  const lessonLookup = buildLessonLookupForSubject(currentQuizMeta.currId);
  const topicMap = new Map();
  const linkedLessonMap = new Map();
  let unlinkedCount = 0;

  currentQuizQuestions.forEach((q) => {
    const rec = ensureQuizResponseRecord(q);
    if (rec.status === 'technical_error') return;
    const hasLinkedId = !q.chapterOnly && q.lessonId !== undefined && q.lessonId !== null && String(q.lessonId).trim() !== '';
    const linkedIdStr = hasLinkedId && lessonLookup.has(String(q.lessonId).trim()) ? String(q.lessonId).trim() : null;
    const info = linkedIdStr ? lessonLookup.get(linkedIdStr) : null;
    const tTitle = q.lessonTitle || (info && info.lesson && info.lesson.title) || q.topic || currentQuizMeta.title || 'موضوع عام';
    const tId = linkedIdStr !== null ? q.lessonId : null;
    const key = linkedIdStr !== null ? `id_${linkedIdStr}` : `title_${tTitle}`;
    if (!topicMap.has(key)) {
      topicMap.set(key, { lessonId: tId, lessonTitle: tTitle, total: 0, correct: 0, wrong: 0, skipped: 0 });
    }
    const entry = topicMap.get(key);
    entry.total++;
    const isOk = Boolean(rec.firstAttempt && rec.firstAttempt.isCorrect);
    const isSkipped = rec.status === 'unanswered';
    if (isOk) entry.correct++;
    else if (isSkipped) entry.skipped++;
    else entry.wrong++;

    if (linkedIdStr !== null) {
      if (!linkedLessonMap.has(linkedIdStr)) {
        linkedLessonMap.set(linkedIdStr, {
          gradeId,
          currId: currentQuizMeta.currId,
          chapterId: q.chapterId ? Number(q.chapterId) : (info ? Number(info.chapterId) : currentQuizMeta.chapterId),
          lessonId: linkedIdStr,
          lessonTitle: tTitle,
          total: 0,
          answered: 0,
          correct: 0,
          wrong: 0,
          skipped: 0,
          qIds: []
        });
      }
      const lEntry = linkedLessonMap.get(linkedIdStr);
      lEntry.total++;
      if (isOk) { lEntry.correct++; lEntry.answered++; }
      else if (isSkipped) { lEntry.skipped++; }
      else { lEntry.wrong++; lEntry.answered++; }
      const qNumId = Number(q.id);
      if (Number.isFinite(qNumId) && qNumId > 0) lEntry.qIds.push(qNumId);
    } else {
      unlinkedCount++;
    }
  });
  const topicBreakdown = Array.from(topicMap.values()).map((item) => ({
    ...item,
    answered: item.correct + item.wrong,
    pct: item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0
  }));
  const lessonBreakdown = Array.from(linkedLessonMap.values());
  const wrongOnlyCount = Math.max(0, wrongQuestions.length - skipped - incompleteCount - correctedAfterRevealCount);

  let savedVerifyResult = null;
  if (activeRemediation) {
    markRemediationQuestionsSeen(activeRemediation.key, currentQuizQuestions);
    delete remediationDrawerCache[activeRemediation.key];
    if (activeRemediation.mode === 'verify') {
      savedVerifyResult = window.ReportManager.recordRemediationCheck({
        gradeId: activeRemediation.gradeId,
        currId: activeRemediation.currId,
        chapterId: activeRemediation.chapterId,
        lessonId: activeRemediation.lessonId,
        lessonTitle: activeRemediation.lessonTitle,
        total: effectiveTotal,
        correct: score,
        wrong: wrongOnlyCount + incompleteCount + correctedAfterRevealCount,
        skipped,
        baselinePct: activeRemediation.baseline ? activeRemediation.baseline.pct : null,
        baselineAnswered: activeRemediation.baseline ? activeRemediation.baseline.answered : 0,
        baselineTotal: activeRemediation.baseline ? activeRemediation.baseline.total : 0,
        baselineSkipped: activeRemediation.baseline ? activeRemediation.baseline.skipped : 0,
        baselineSource: activeRemediation.baseline ? activeRemediation.baseline.source : 'quiz',
        repeatedCount: activeRemediation.repeatedCount || 0,
        qIds: currentQuizQuestions.map((q) => Number(q.id)).filter((n) => Number.isFinite(n) && n > 0)
      });
    }
    if (!restoring && window.DailyPlanManager && typeof window.DailyPlanManager.onRemediationSubmitted === 'function') {
      window.DailyPlanManager.onRemediationSubmitted({
        gradeId: activeRemediation.gradeId,
        currId: activeRemediation.currId,
        lessonId: activeRemediation.lessonId,
        mode: activeRemediation.mode,
        answered: effectiveTotal - skipped,
        score,
        total: effectiveTotal
      });
    }
  } else if (!practiceOrigin && !restoring) {
    window.ReportManager.recordQuizResult({
      schemaVersion: 2,
      sessionMode: currentQuizMeta.sessionMode || 'free_practice',
      gradeId,
      currId: currentQuizMeta.currId,
      chapterId: currentQuizMeta.chapterId,
      subjectName: currentQuizMeta.subjectName,
      title: currentQuizMeta.title,
      score,
      total: effectiveTotal,
      pct,
      wrongCount: wrongOnlyCount + incompleteCount + correctedAfterRevealCount,
      skippedCount: skipped,
      incompleteCount,
      correctedAfterRevealCount,
      technicalErrorCount,
      responses: responseRecords.slice(0, 40),
      topicBreakdown,
      lessonBreakdown,
      unlinkedCount
    });
    Object.keys(remediationDrawerCache).forEach((k) => delete remediationDrawerCache[k]);
    const launchedDailyPlanTask = currentQuizMeta.dailyPlanTask || null;
    currentQuizMeta.dailyPlanTask = null;
    if (window.DailyPlanManager && typeof window.DailyPlanManager.onQuizSubmitted === 'function') {
      window.DailyPlanManager.onQuizSubmitted({
        gradeId,
        currId: currentQuizMeta.currId,
        chapterId: currentQuizMeta.chapterId,
        answered: effectiveTotal - skipped,
        dailyPlanTask: launchedDailyPlanTask
      });
    }
  }

  // عرض تحليل الأداء حسب الموضوع داخل بطاقة النتيجة
  const breakdownBox = document.getElementById('quizTopicBreakdownContainer');
  if (breakdownBox) {
    if (activeRemediation) {
      breakdownBox.innerHTML = renderRemediationOutcomeHTML(activeRemediation, {
        score,
        wrong: wrongOnlyCount + incompleteCount + correctedAfterRevealCount,
        skipped,
        total: effectiveTotal,
        savedRecord: savedVerifyResult
      });
      breakdownBox.classList.remove('hidden');
      bindRemediationBreakdownActions(breakdownBox);
    } else if (topicBreakdown.length > 0 && (topicBreakdown.some(t => t.lessonId !== null) || topicBreakdown.length > 1)) {
      breakdownBox.innerHTML = `
        <div class="quiz-topic-breakdown-head">
          <span>📊 تحليل النتيجة والإتقان حسب الموضوع</span>
          <small>${topicBreakdown.length} موضوع</small>
        </div>
        <div class="quiz-topic-breakdown-list">
          ${topicBreakdown.map((t) => {
            const ansCnt = t.correct + t.wrong;
            const accPct = ansCnt > 0 ? Math.round((t.correct / ansCnt) * 100) : null;
            const tier = ansCnt === 0 ? 'mid' : (ansCnt < 3 ? (accPct >= 60 ? 'mid' : 'low') : (accPct >= 85 ? 'high' : (accPct >= 60 ? 'mid' : 'low')));
            const statusText = ansCnt === 0
              ? 'لم يُجب بعد'
              : (ansCnt < 3
                ? (accPct >= 85 ? 'صحيح · عينة قصيرة' : (accPct >= 60 ? 'متوسط · عينة قصيرة' : 'يحتاج مراجعة · عينة قصيرة'))
                : (accPct >= 85 ? 'متقن' : (accPct >= 60 ? 'جيد' : 'يحتاج تقوية')));
            const pctBadgeLabel = accPct !== null ? `${accPct}% (${statusText})` : statusText;
            const barWidth = accPct !== null ? accPct : 0;
            const lessonIdLiteral = Number(t.lessonId);
            const reviewBtn = Number.isSafeInteger(lessonIdLiteral) && lessonIdLiteral > 0
              ? `<button type="button" class="btn btn-secondary btn-sm quiz-topic-review-btn" data-action="open-lesson-for-review" data-curr-id="${currentQuizMeta.currId}" data-lesson-id="${lessonIdLiteral}">📖 مراجعة الدرس</button>`
              : '';
            return `
              <div class="quiz-topic-row tier-${tier}">
                <div class="quiz-topic-row-main">
                  <div class="quiz-topic-row-title">${safeDiagEsc(t.lessonTitle)}</div>
                  <div class="quiz-topic-row-stats">
                    <span class="quiz-topic-stat-ok">✓ ${t.correct} صح</span>
                    <span class="quiz-topic-stat-bad">✗ ${t.wrong} خطأ</span>
                    ${t.skipped ? `<span>بلا إجابة ${t.skipped}</span>` : ''}
                    <span class="quiz-topic-pct-badge tier-${tier}">${pctBadgeLabel}</span>
                  </div>
                  <div class="quiz-topic-bar-track">
                    <div class="quiz-topic-bar-fill tier-${tier}" style="width: ${barWidth}%;"></div>
                  </div>
                </div>
                ${reviewBtn}
              </div>
            `;
          }).join('')}
        </div>
      `;
      breakdownBox.classList.remove('hidden');
    } else {
      breakdownBox.classList.add('hidden');
      breakdownBox.innerHTML = '';
    }
  }

  // إظهار شهادة التميز ولوحة النتيجة
  const banner = document.getElementById('quizResultBanner');
  if (banner) {
    banner.classList.remove('hidden');
    banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const medalIcon = document.getElementById('quizMedalIcon');
  if (medalIcon) {
    medalIcon.textContent = pct >= 90 ? '🏆' : (pct >= 75 ? '🥇' : (pct >= 50 ? '🎖️' : '📚'));
  }

  const answeredNow = effectiveTotal - skipped;
  const pctOfAnsweredNow = answeredNow > 0 ? Math.round((score / answeredNow) * 100) : null;
  const gradeBadge = document.getElementById('quizGradeBadge');
  if (gradeBadge) {
    if (activeRemediation) {
      if (answeredNow === 0) {
        gradeBadge.textContent = 'لم تُجب عن أسئلة التحقق';
        gradeBadge.style.background = '#64748b';
      } else if (answeredNow < 3) {
        gradeBadge.textContent = `${pctOfAnsweredNow}% (عينة قصيرة: ${answeredNow} سؤال)`;
        gradeBadge.style.background = pctOfAnsweredNow >= 70 ? '#4f46e5' : '#d97706';
      } else if (pctOfAnsweredNow >= 85) {
        gradeBadge.textContent = `نتيجة مرتفعة (${pctOfAnsweredNow}%)`;
        gradeBadge.style.background = '#059669';
      } else if (pctOfAnsweredNow >= 70) {
        gradeBadge.textContent = `نتيجة جيدة (${pctOfAnsweredNow}%)`;
        gradeBadge.style.background = '#4f46e5';
      } else {
        gradeBadge.textContent = `يحتاج مراجعة إضافية (${pctOfAnsweredNow}%)`;
        gradeBadge.style.background = '#dc2626';
      }
    } else if (pct >= 90) {
      gradeBadge.textContent = `ممتاز (${pct}%)`;
      gradeBadge.style.background = '#059669';
    } else if (pct >= 75) {
      gradeBadge.textContent = `جيد جداً (${pct}%)`;
      gradeBadge.style.background = '#4f46e5';
    } else if (pct >= 50) {
      gradeBadge.textContent = `جيد (${pct}%)`;
      gradeBadge.style.background = '#d97706';
    } else {
      gradeBadge.textContent = `يحتاج مراجعة (${pct}%)`;
      gradeBadge.style.background = '#dc2626';
    }
  }

  const scoreTitle = document.getElementById('quizScoreTitle');
  if (scoreTitle) {
    if (autoSubmitted) {
      scoreTitle.textContent = 'انتهى الوقت — تم تسليم إجاباتك تلقائياً';
    } else if (activeRemediation) {
      scoreTitle.textContent = activeRemediation.mode === 'verify'
        ? `نتيجة اختبار التحقق القصير — ${activeRemediation.lessonTitle}`
        : `نتيجة التدريب العلاجي — ${activeRemediation.lessonTitle}`;
    } else if (pct >= 90) scoreTitle.textContent = 'ممتاز جداً! أداء استثنائي متكامل';
    else if (pct >= 75) scoreTitle.textContent = 'أحسنت! إتقان متقدم لمفاهيم الفصل';
    else if (pct >= 50) scoreTitle.textContent = 'جيد! تم اجتياز الاختبار بنجاح';
    else scoreTitle.textContent = 'تحتاج لمراجعة مفاهيم هذا الفصل مجدداً';
  }

  const scoreText = document.getElementById('quizScoreText');
  if (scoreText) {
    if (activeRemediation) {
      const modeName = activeRemediation.mode === 'verify' ? 'اختبار التحقق القصير' : 'التدريب العلاجي';
      const accTxt = pctOfAnsweredNow !== null ? `${pctOfAnsweredNow}% من المجاب عنه` : 'لا توجد إجابات مجابة';
      scoreText.textContent = `${modeName} لدرس «${activeRemediation.lessonTitle}»: صحيحة ${score} من ${answeredNow} مجاب (${accTxt}) · إجمالي الأسئلة المحتسبة ${effectiveTotal}`;
    } else {
      scoreText.textContent = `نتيجة التدريب في ${currentQuizMeta.subjectName} — ${currentQuizMeta.title}: درجتك ${score} من ${effectiveTotal} (${pct}%)`;
    }
  }

  const pedagogicalFeedback = document.getElementById('quizPedagogicalFeedback');
  if (pedagogicalFeedback) {
    const extraParts = [];
    if (correctedAfterRevealCount) extraParts.push(`صُحِّحت بعد كشف الحل ${correctedAfterRevealCount}`);
    if (incompleteCount) extraParts.push(`غير مكتملة ${incompleteCount}`);
    if (technicalErrorCount) extraParts.push(`مستبعدة لعطل صورة ${technicalErrorCount}`);
    const extraTxt = extraParts.length ? ` · ${extraParts.join(' · ')}` : '';
    let note;
    if (activeRemediation) {
      const shortWarn = answeredNow > 0 && answeredNow < 3 ? ' عينة الأسئلة قصيرة ولا تكفي وحدها لإثبات الإتقان.' : '';
      note = `هذا النشاط العلاجي لا يدخل في متوسط الاختبارات الأصلية وسجل الدرجات محفوظ دون تغيير.${shortWarn}`;
    } else if (practiceOrigin) {
      note = `درجتك الأصلية ${practiceOrigin.score} من ${practiceOrigin.questions.length} محفوظة دون تغيير. ${wrongQuestions.length ? 'تابع التدريب على ما تبقّى.' : 'أتممت جميع أسئلة المراجعة بنجاح.'}`;
    } else {
      note = 'تُحتسب النتيجة على أساس المحاولة الأولى دون احتساب التصحيح بعد كشف الحل.';
    }
    pedagogicalFeedback.textContent = `صحيحة من المحاولة الأولى ${score} · خاطئة ${wrongOnlyCount} · بلا إجابة ${skipped}${extraTxt}. ${note} إعداد المهندس أسامة خليل هاشم.`;
  }

  const retry = document.getElementById('btnPracticeMissed');
  if (retry) {
    const hideRetry = !wrongQuestions.length || (activeRemediation && activeRemediation.mode === 'verify');
    retry.classList.toggle('hidden', hideRetry);
    retry.textContent = `تدرّب على ما فاتك (${wrongQuestions.length})`;
  }
  const filter = document.getElementById('btnFilterMistakes');
  if (filter) {
    filter.style.display = wrongQuestions.length && score ? '' : 'none';
    filter.setAttribute('aria-pressed', 'false');
    filter.textContent = 'عرض ما فاتك فقط';
  }

  const submitBtn = document.getElementById('submitQuizBtn');
  if (submitBtn) submitBtn.classList.add('hidden');
  syncQuizModeControlsUI();
  renderLessonDiagnosticsPanel(currentQuizMeta.currId);
}

// Keep the full attempt in memory across progressively smaller practice rounds.
function captureQuizOrigin() {
  return {
    questions: currentQuizQuestions,
    meta: currentQuizMeta,
    timerSeconds: currentQuizTimerDurationSeconds,
    settings: { timed: quizTimerActive, instant: instantFeedbackMode },
    score: currentQuizQuestions.filter(q => Boolean(quizResponseState[q.id]?.firstAttempt?.isCorrect)).length
  };
}

function practiceMissedQuestions() {
  if (!quizSubmitted) return;
  const pending = currentQuizQuestions.filter(q => {
    const st = quizResponseState[q.id]?.status;
    return st !== 'first_attempt_correct' && st !== 'technical_error';
  });
  if (!pending.length) return;
  const origin = practiceOrigin || captureQuizOrigin();
  const meta = origin.meta;
  const remOpts = activeRemediation ? { remediation: { ...activeRemediation, mode: 'practice' } } : {};
  setupQuizData(pending, `تدريب إضافي دون تغيير الدرجة — ${meta.title}`,
    meta.subjectName, meta.currId, meta.chapterId, { ...meta, dailyPlanTask: null, mode: 'instant', practiceOrigin: origin, ...remOpts });
  document.getElementById('interactiveQuizViewContainer')?.scrollIntoView({ block: 'start' });
}

function resetCurrentQuiz() {
  const origin = practiceOrigin || captureQuizOrigin();
  const meta = origin.meta;
  const remOpts = activeRemediation ? { remediation: activeRemediation } : {};
  setupQuizData(origin.questions, meta.title, meta.subjectName, meta.currId, meta.chapterId,
    { ...meta, dailyPlanTask: null, timerSeconds: origin.timerSeconds, restoreSettings: origin.settings, ...remOpts });
  document.getElementById('interactiveQuizViewContainer')?.scrollIntoView({ block: 'start' });
}

function filterIncorrectQuestionsOnly() {
  const filter = document.getElementById('btnFilterMistakes');
  if (!filter || !quizSubmitted) return;
  const onlyMissed = filter.getAttribute('aria-pressed') !== 'true';
  filter.setAttribute('aria-pressed', String(onlyMissed));
  filter.textContent = onlyMissed ? 'عرض جميع الأسئلة' : 'عرض ما فاتك فقط';
  currentQuizQuestions.forEach(q => {
    const hide = onlyMissed && quizResponseState[q.id]?.status === 'first_attempt_correct';
    for (const id of [`quiz-q-${q.id}`, `jump-btn-${q.id}`]) {
      document.getElementById(id)?.classList.toggle('hidden', hide);
    }
  });
}

function printInteractiveQuiz() {
  if (window.ReportManager && typeof window.ReportManager.printInteractiveQuiz === 'function') {
    window.ReportManager.printInteractiveQuiz();
    return;
  }
  document.body.classList.add('printing-interactive-quiz');
  const cleanup = () => document.body.classList.remove('printing-interactive-quiz');
  window.addEventListener('afterprint', cleanup, { once: true });
  window.print();
  setTimeout(cleanup, 1000);
}

// قراءة السؤال صوتياً عبر محرك TTS (مخصص لأسئلة اللغة الإنجليزية فقط)
function speakQuizQuestion(qId) {
  const q = currentQuizQuestions.find(item => item.id === qId);
  if (!q) return;
  const isEnCurr = (typeof isEnglishCurriculum === 'function')
    ? isEnglishCurriculum(currentQuizMeta.currId)
    : (Number(currentQuizMeta.currId) === 3);
  const isEnglish = isEnCurr && !(/[\u0600-\u06FF]/.test(q.question));
  if (!isEnglish) return;

  const cleanPart = (s) => String(s || '')
    .replace(/_{2,}/g, ' blank ')
    .replace(/\([^)]*[\u0600-\u06FF][^)]*\)/g, '')
    .replace(/[\u0600-\u06FF]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const optionsSpeech = (q.options || [])
    .map((opt, i) => `Option ${String.fromCharCode(65 + i)}: ${cleanPart(opt)}`)
    .join('. ');
  const textToSpeak = `${cleanPart(q.question)}. ${optionsSpeech}`;

  if (typeof speakSnippet === 'function') {
    speakSnippet(textToSpeak, 'en');
  } else if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(textToSpeak);
    u.lang = 'en-US';
    window.speechSynthesis.speak(u);
  }
}

// تفعيل / إيقاف المؤقت التنازلي الذكي (ويمنع التصحيح الفوري أثناء الامتحان المؤقت)
function toggleQuizTimer() {
  if (quizSubmitted) return;
  quizTimerActive = !quizTimerActive;
  if (quizTimerActive) {
    quizPreTimerMode = currentQuizMeta.sessionMode === 'timed_exam' ? null
      : { sessionMode: currentQuizMeta.sessionMode, mode: currentQuizMeta.mode, instant: instantFeedbackMode };
    instantFeedbackMode = false;
    if (!activeRemediation) {
      currentQuizMeta.sessionMode = 'timed_exam';
      currentQuizMeta.mode = 'timed';
    }
    showQuizSessionNotice('⏱️ تم تفعيل الامتحان المؤقت — تم إيقاف التصحيح الفوري وقفله لمنع كشف الحلول قبل التسليم.', 'info');
    startQuizTimer();
  } else {
    stopQuizTimer();
    const shouldStayLocked = quizTimedFeedbackLocked || (activeRemediation && activeRemediation.mode === 'verify');
    if (shouldStayLocked) {
      quizTimedFeedbackLocked = true;
      instantFeedbackMode = false;
      if (!activeRemediation && currentQuizMeta.sessionMode === 'timed_exam') {
        currentQuizMeta.sessionMode = 'deferred_exam';
        currentQuizMeta.mode = 'exam';
      }
      showQuizSessionNotice('🔒 يبقى التصحيح الفوري مقفلاً لأنك بدأت الإجابة في امتحان مؤقت، ويُفتح فقط بعد التسليم أو بدء اختبار جديد.', 'warn');
    } else {
      quizTimedFeedbackLocked = false;
      // جلسة بدأت مؤقتة ولم يُجَب فيها تصير تدريباً حراً، وغيرها تعود كما كانت
      const prev = quizPreTimerMode || { sessionMode: 'free_practice', mode: 'instant', instant: true };
      if (!activeRemediation) {
        currentQuizMeta.sessionMode = prev.sessionMode;
        currentQuizMeta.mode = prev.mode;
      }
      instantFeedbackMode = prev.instant;
      showQuizSessionNotice('');
    }
  }
  updateQuizSubtitleChip();
  syncQuizModeControlsUI();
}

function startQuizTimer() {
  stopQuizTimer();
  const display = document.getElementById('quizTimerDisplay');
  quizTimerInterval = setInterval(() => {
    if (quizTimerSecondsRemaining > 0) {
      quizTimerSecondsRemaining--;
      const mins = Math.floor(quizTimerSecondsRemaining / 60);
      const secs = quizTimerSecondsRemaining % 60;
      if (display) {
        display.textContent = `⏳ ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        if (quizTimerSecondsRemaining <= 60) {
          display.style.background = '#fef2f2';
          display.style.color = '#dc2626';
          display.style.borderColor = '#fca5a5';
        }
      }
    } else {
      stopQuizTimer();
      submitQuiz(false, { autoSubmitted: true });
    }
  }, 1000);
}

function stopQuizTimer() {
  if (quizTimerInterval) {
    clearInterval(quizTimerInterval);
    quizTimerInterval = null;
  }
}

function resetQuizTimer() {
  stopQuizTimer();
  quizTimerSecondsRemaining = currentQuizTimerDurationSeconds || 900;
  const mins = Math.floor(quizTimerSecondsRemaining / 60);
  const secs = quizTimerSecondsRemaining % 60;
  const display = document.getElementById('quizTimerDisplay');
  if (display) {
    display.textContent = `⏳ ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    display.style.background = '';
    display.style.color = '';
    display.style.borderColor = '';
  }
  if (quizTimerActive) {
    startQuizTimer();
  }
}

// تفعيل / إلغاء نمط التصحيح الفوري (ممنوع أثناء الامتحان المؤقت أو اختبار التحقق)
function toggleInstantFeedbackMode() {
  if (isInstantFeedbackLocked()) {
    showQuizSessionNotice('🔒 لا يمكن تفعيل التصحيح الفوري أثناء الامتحان المؤقت أو اختبار التحقق القصير.', 'warn');
    syncQuizModeControlsUI();
    return false;
  }
  instantFeedbackMode = !instantFeedbackMode;
  if (!activeRemediation) {
    currentQuizMeta.sessionMode = instantFeedbackMode ? 'free_practice' : 'deferred_exam';
    currentQuizMeta.mode = instantFeedbackMode ? 'instant' : 'exam';
  }
  syncQuizModeControlsUI();
  return true;
}

// توليد اختبار فوري على الدرس المختار (يربط بالوحدة/الفصل)
async function generateQuizForCurrentLesson() {
  const currId = Number(appData.currentCurriculumId || 3);
  const lessonId = appData.currentLessonId;

  if (lessonId && BUILTIN_CURRICULUM_IDS.has(currId) && !CurriculumLoader.isCurriculumLoaded(currId)) {
    await CurriculumLoader.ensureCurriculumLoaded(currId, { includeDiagrams: [3, 4, 5, 6, 7, 8, 9, 10, 11].includes(currId) });
  }
  await CurriculumLoader.ensureQuizzesLoaded();

  let targetChapterId = null;

  // البحث عن الفصل التابع له الدرس المختار في هيكلية المنهج
  if (lessonId && typeof getCurriculumChapters === 'function') {
    const chapters = getCurriculumChapters(currId) || [];
    for (const ch of chapters) {
      if ((ch.lessons || []).some(l => String(l.id) === String(lessonId))) {
        targetChapterId = ch.id;
        break;
      }
    }
  }

  if (targetChapterId && typeof openCustomQuizBuilder === 'function') {
    await openCustomQuizBuilder(currId, targetChapterId, {
      lessonIds: lessonId ? [lessonId] : null
    });
    return;
  }

  alert('تعذّر تحديد الدرس. افتح الدرس من الفهرس وأعد المحاولة.');
}

// =========================================================================
// المرحلة الخامسة: التشخيص والتعلّم العلاجي عبر الجلسات
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

function safeDiagEsc(val) {
  if (typeof escapeHtml === 'function') return escapeHtml(val);
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCurrentGradeId() {
  if (typeof GradeRegistry !== 'undefined' && typeof GradeRegistry.getActiveId === 'function') {
    return GradeRegistry.getActiveId();
  }
  if (typeof appData !== 'undefined' && appData && appData.gradeId) {
    return String(appData.gradeId).trim() || 'g8';
  }
  return 'g8';
}

function makeLessonDiagKey(gradeId, currId, lessonId) {
  return `${String(gradeId || 'g8').trim() || 'g8'}::${Number(currId) || 3}::${String(lessonId).trim()}`;
}

function buildLessonLookupForSubject(currId) {
  const lookup = new Map();
  const chapters = getCurriculumChapters(currId);
  chapters.forEach((ch) => {
    (ch && Array.isArray(ch.lessons) ? ch.lessons : []).forEach((les) => {
      if (les && les.id !== undefined && les.id !== null) {
        lookup.set(String(les.id), { lesson: les, chapterId: ch.id, chapterTitle: ch.title || '' });
      }
    });
  });
  return lookup;
}

function enrichQuestionsLessonMeta(currId, chapterId, questions) {
  if (!Array.isArray(questions) || !questions.length) return [];
  const lookup = buildLessonLookupForSubject(currId);
  return questions.map((q) => {
    if (!q) return q;
    if (q.chapterOnly || q.lessonId === undefined || q.lessonId === null || String(q.lessonId).trim() === '') {
      return { ...q, lessonId: null };
    }
    const info = lookup.get(String(q.lessonId).trim());
    return {
      ...q,
      chapterId: q.chapterId != null ? Number(q.chapterId) : (info ? Number(info.chapterId) : (chapterId ? Number(chapterId) : null)),
      lessonTitle: q.lessonTitle || (info && info.lesson && info.lesson.title) || q.topic || ''
    };
  });
}

function stableRemediationQuestionId(currId, lessonId, source, questionText) {
  const norm = (typeof normalizeArabicSearchText === 'function')
    ? normalizeArabicSearchText(questionText)
    : String(questionText || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const key = norm
    .replace(/^(?:س\s*\d+|q\s*\d+|\d+|[\u0660-\u0669]+)\s*[).:\-–—]\s*/i, '')
    .replace(/[^\w\u0600-\u06ff]+/g, ' ')
    .trim();
  const input = `${Number(currId) || 0}|${String(lessonId ?? '')}|${String(source || 'q')}|${key}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return 400000000 + ((hash >>> 0) % 500000000);
}

function cleanRemediationDedupKey(txt) {
  return String(txt || '').toLowerCase()
    .replace(/[\u064b-\u065f\u0670ـ]/g, '')
    .replace(/[إأآ]/g, 'ا')
    .replace(/[^\w\u0600-\u06ff]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function markRemediationQuestionsSeen(key, questions) {
  if (!key || !Array.isArray(questions)) return;
  if (!remediationSessionSeen[key]) remediationSessionSeen[key] = new Set();
  questions.forEach((q) => {
    const dk = cleanRemediationDedupKey(q && q.question);
    if (dk) remediationSessionSeen[key].add(dk);
    const qId = Number(q && q.id);
    if (Number.isFinite(qId) && qId > 0) remediationSessionSeen[key].add(`id:${qId}`);
  });
}

function formatDiagShortDateAr(isoStr) {
  if (!isoStr) return 'غير محدد';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return String(isoStr);
  try {
    return d.toLocaleDateString('ar-IQ', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return isoStr.slice(0, 10);
  }
}

function computeSubjectDiagnostics(currId, gradeId = getCurrentGradeId(), nowMs = Date.now()) {
  const cId = Number(currId) || 3;
  const gId = String(gradeId || 'g8').trim() || 'g8';
  const evalNowMs = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  const progress = window.ReportManager.getProgressData();
  const lookup = buildLessonLookupForSubject(cId);
  const lessonsMap = new Map();
  let legacyAttempts = 0;
  let unlinkedQuestionsCount = 0;

  progress.quizHistory.forEach((rec) => {
    if (!rec) return;
    if (Number(rec.currId) !== cId) return;
    const recGrade = String(rec.gradeId || 'g8').trim() || 'g8';
    if (recGrade !== gId) return;

    if (!Array.isArray(rec.lessonBreakdown)) {
      legacyAttempts++;
      return;
    }
    unlinkedQuestionsCount += Math.max(0, Number(rec.unlinkedCount) || 0);

    rec.lessonBreakdown.forEach((lb) => {
      if (!lb || lb.unlinked || lb.chapterOnly) return;
      if (lb.lessonId === undefined || lb.lessonId === null) return;
      const lId = String(lb.lessonId).trim();
      if (!lId) return;
      const lbCurr = Number(lb.currId || cId);
      const lbGrade = String(lb.gradeId || recGrade);
      if (lbCurr !== cId || lbGrade !== gId) return;

      const key = makeLessonDiagKey(gId, cId, lId);
      const info = lookup.get(lId);
      if (!lessonsMap.has(key)) {
        lessonsMap.set(key, {
          key,
          gradeId: gId,
          currId: cId,
          chapterId: lb.chapterId ? Number(lb.chapterId) : (info ? Number(info.chapterId) : null),
          lessonId: lId,
          rawLessonId: info ? info.lesson.id : (/^\d+$/.test(lId) ? Number(lId) : lId),
          lessonTitle: lb.lessonTitle || (info && info.lesson && info.lesson.title) || `درس #${lId}`,
          attempts: 0,
          failedAttempts: 0,
          total: 0,
          answered: 0,
          correct: 0,
          wrong: 0,
          skipped: 0,
          lastAttemptDate: rec.date || null,
          seenQIds: new Set()
        });
      }
      const agg = lessonsMap.get(key);
      const c = Math.max(0, Number(lb.correct) || 0);
      const w = Math.max(0, Number(lb.wrong) || 0);
      const s = Math.max(0, Number(lb.skipped) || 0);
      const a = c + w;
      const t = Math.max(a + s, Number(lb.total) || 0);
      agg.attempts++;
      agg.total += t;
      agg.answered += a;
      agg.correct += c;
      agg.wrong += w;
      agg.skipped += s;
      if (a > 0 && (w > 0 && Math.round((c / a) * 100) < 75)) agg.failedAttempts++;
      if (!agg.chapterId && lb.chapterId) agg.chapterId = Number(lb.chapterId);
      if ((!agg.lessonTitle || agg.lessonTitle.startsWith('درس #')) && lb.lessonTitle) agg.lessonTitle = lb.lessonTitle;
      if (rec.date && (!agg.lastAttemptDate || Date.parse(rec.date) > Date.parse(agg.lastAttemptDate))) {
        agg.lastAttemptDate = rec.date;
      }
      if (Array.isArray(lb.qIds)) {
        lb.qIds.forEach((qid) => {
          const n = Number(qid);
          if (Number.isFinite(n) && n > 0) agg.seenQIds.add(n);
        });
      }
    });
  });

  let dueCount = 0;
  const items = Array.from(lessonsMap.values()).map((agg) => {
    const rem = (progress.remediation && progress.remediation[agg.key]) || null;
    if (rem && Array.isArray(rem.seenQIds)) {
      rem.seenQIds.forEach((qid) => {
        const n = Number(qid);
        if (Number.isFinite(n) && n > 0) agg.seenQIds.add(n);
      });
    }
    const accuracyPct = agg.answered > 0 ? Math.round((agg.correct / agg.answered) * 100) : null;
    const latestCheck = rem && Array.isArray(rem.checks) && rem.checks.length > 0 ? rem.checks[0] : null;
    const nextReviewAt = (rem && rem.nextReviewAt) || null;
    const nextMs = nextReviewAt ? Date.parse(nextReviewAt) : NaN;
    const isDue = Number.isFinite(nextMs) && evalNowMs >= nextMs;
    if (isDue) dueCount++;

    let status = 'needs_review';
    let statusLabel = 'يحتاج تثبيتاً ومراجعة';
    let tier = 'mid';
    let priorityRank = 2;

    if (agg.answered === 0) {
      status = 'unanswered';
      statusLabel = 'لم يُجب عن أسئلته';
      tier = 'mid';
      priorityRank = 3;
    } else if ((agg.attempts >= 2 && agg.wrong >= 2 && accuracyPct < 75) || (agg.answered >= 3 && agg.wrong >= 2 && accuracyPct < 70)) {
      status = 'repeated_struggle';
      statusLabel = agg.attempts >= 2 ? 'تعثر متكرر' : 'تعثر متكرر في عدة أسئلة';
      tier = 'low';
      priorityRank = 1;
    } else if (agg.answered < 3 || agg.seenQIds.size < 3) {
      status = 'low_evidence';
      statusLabel = agg.wrong > 0 ? 'قلة أدلة (تحتاج أسئلة إضافية)' : 'قلة أدلة (عينة قصيرة)';
      tier = 'mid';
      priorityRank = agg.wrong > 0 ? 4 : 5;
    } else if (accuracyPct < 85) {
      status = 'needs_review';
      statusLabel = 'يحتاج تثبيتاً ومراجعة';
      tier = 'mid';
      priorityRank = 2;
    } else {
      status = 'strong';
      statusLabel = 'أداء قوي';
      tier = 'high';
      priorityRank = 6;
    }

    const effectiveRank = isDue
      ? (status === 'repeated_struggle' ? 0 : (status === 'strong' ? 2.5 : priorityRank - 0.5))
      : priorityRank;

    return {
      ...agg,
      accuracyPct,
      remediation: rem,
      latestCheck,
      nextReviewAt,
      isDue,
      status,
      statusLabel,
      tier,
      priorityRank,
      effectiveRank
    };
  });

  items.sort((a, b) => {
    if (a.effectiveRank !== b.effectiveRank) return a.effectiveRank - b.effectiveRank;
    if (a.isDue !== b.isDue) return a.isDue ? -1 : 1;
    const accA = a.accuracyPct === null ? 101 : a.accuracyPct;
    const accB = b.accuracyPct === null ? 101 : b.accuracyPct;
    if (accA !== accB) return accA - accB;
    if (a.wrong !== b.wrong) return b.wrong - a.wrong;
    if (a.skipped !== b.skipped) return b.skipped - a.skipped;
    return (Date.parse(b.lastAttemptDate || 0) || 0) - (Date.parse(a.lastAttemptDate || 0) || 0);
  });

  return { gradeId: gId, currId: cId, items, legacyAttempts, unlinkedQuestionsCount, dueCount };
}

function extractLessonVerifiedPage(lesson, poolQuestions) {
  if (lesson && Array.isArray(lesson.chunks)) {
    const sb = [];
    const ab = [];
    lesson.chunks.forEach((ck) => {
      if (!ck) return;
      if (ck.is_activity_book || ck.activity_book) {
        const p = Number(ck.activity_book_page || ck.page || 0);
        if (p > 0) ab.push(p);
      } else if (ck.page) {
        const p = Number(ck.page);
        if (p > 0) sb.push(p);
      }
    });
    if (Array.isArray(lesson.activity_book_pages)) {
      lesson.activity_book_pages.forEach((p) => {
        const n = Number(p);
        if (n > 0) ab.push(n);
      });
    }
    const uSb = [...new Set(sb)].sort((a, b) => a - b);
    const uAb = [...new Set(ab)].sort((a, b) => a - b);
    if (uSb.length > 0) {
      return {
        page: uSb[0],
        bookType: 'student',
        rangeLabel: uSb.length > 1 ? `ص ${uSb[0]}–${uSb[uSb.length - 1]}` : `ص ${uSb[0]}`
      };
    }
    if (uAb.length > 0) {
      return {
        page: uAb[0],
        bookType: 'activity',
        rangeLabel: uAb.length > 1 ? `كراس النشاط ص ${uAb[0]}–${uAb[uAb.length - 1]}` : `كراس النشاط ص ${uAb[0]}`
      };
    }
    return null;
  }
  const qWithPage = (poolQuestions || []).find((q) => q && Number(q.page) > 0);
  if (qWithPage) {
    const p = Number(qWithPage.page);
    return {
      page: p,
      bookType: qWithPage.activityBook ? 'activity' : 'student',
      rangeLabel: qWithPage.activityBook ? `كراس النشاط ص ${p}` : `ص ${p}`
    };
  }
  return null;
}

function extractLessonSimpleExplanation(lesson, poolQuestions) {
  const parts = [];
  if (lesson && lesson.summary && String(lesson.summary).trim()) {
    parts.push(cleanQuizText(lesson.summary));
  }
  if (lesson && Array.isArray(lesson.chunks)) {
    for (const ck of lesson.chunks) {
      if (!ck || ck.is_activity_book) continue;
      const body = cleanQuizText(ck.content_text || ck.text || ck.display_text_before_exercises || '');
      if (body && body.length >= 20) {
        const snippet = body.length > 220 ? body.slice(0, 217).trim() + '...' : body;
        const head = ck.heading ? `${cleanQuizText(ck.heading)}: ` : '';
        parts.push(head + snippet);
      }
      if (parts.length >= 2) break;
    }
  }
  if (!parts.length && Array.isArray(poolQuestions)) {
    const seen = new Set();
    for (const q of poolQuestions) {
      const exp = cleanQuizText(q && q.explanation);
      if (exp && exp.length >= 15 && !seen.has(exp)) {
        seen.add(exp);
        parts.push(exp);
      }
      if (parts.length >= 2) break;
    }
  }
  return parts;
}

// أسئلة الدرس من بنوكه المكتوبة وحدها، تستعملها خطة العلاج وخطوة «أتقن»
function collectLessonBankQuestions(currId, lesson, chapterId, options = {}) {
  const cId = Number(currId);
  const rawLessonId = options.rawLessonId ?? (lesson && lesson.id);
  const lId = String(options.lessonKey ?? rawLessonId);
  const resolvedChapterId = chapterId;
  const item = { rawLessonId, lessonTitle: options.lessonTitle };
  const rawList = [];

  const chaptersMap = window.CHAPTER_QUIZZES ? window.CHAPTER_QUIZZES[cId] : null;
  if (chaptersMap) {
    Object.entries(chaptersMap).forEach(([chKey, chQuiz]) => {
      if (!chQuiz || !Array.isArray(chQuiz.questions)) return;
      chQuiz.questions.forEach((q) => {
        if (!q || q.chapterOnly || q.lessonId === undefined || q.lessonId === null) return;
        if (String(q.lessonId).trim() !== lId) return;
        rawList.push({
          ...q,
          chapterId: Number(chKey) || resolvedChapterId,
          lessonId: lesson ? lesson.id : item.rawLessonId,
          lessonTitle: (lesson && lesson.title) || item.lessonTitle,
          source: q.source || 'bank'
        });
      });
    });
  }

  if (lesson && Array.isArray(lesson.quiz)) {
    lesson.quiz.forEach((lq) => {
      if (!lq) return;
      rawList.push({
        ...lq,
        chapterId: resolvedChapterId,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        source: 'lesson_quiz'
      });
    });
  }

  if (options.between) rawList.push(...options.between());

  if (window.LESSON_QUESTION_BANK && window.LESSON_QUESTION_BANK[item.rawLessonId]) {
    const bankEntry = window.LESSON_QUESTION_BANK[item.rawLessonId];
    if (bankEntry && Number(bankEntry.currId) === cId && Array.isArray(bankEntry.questions)) {
      bankEntry.questions.forEach((bq) => {
        if (!bq || !bq.question || !Array.isArray(bq.options) || bq.options.length < 2) return;
        const isAb = Boolean(bq.activityBook);
        const pageNum = Number(bq.page);
        if (!Number.isFinite(pageNum)) return;
        const correctIdx = bq.correct ?? bq.answer;
        rawList.push({
          ...bq,
          id: Number(bq.id) || stableRemediationQuestionId(cId, lesson ? lesson.id : item.rawLessonId, bq.source || 'practice', bq.question),
          question: bq.question,
          options: [...bq.options],
          correct: correctIdx,
          answer: correctIdx,
          explanation: bq.explanation || '',
          difficulty: bq.difficulty || 'medium',
          page: pageNum,
          activityBook: isAb,
          reference: isAb ? `كراس النشاط ص ${pageNum}` : `ص ${pageNum}`,
          chapterId: resolvedChapterId,
          lessonId: lesson ? lesson.id : item.rawLessonId,
          lessonTitle: (lesson && lesson.title) || item.lessonTitle,
          diagram_id: bq.diagram_id || null,
          source: bq.source || 'practice'
        });
      });
    }
  }

  if (window.LESSON_PRACTICE && window.LESSON_PRACTICE[item.rawLessonId]) {
    const p = window.LESSON_PRACTICE[item.rawLessonId];
    if (Array.isArray(p) && Number(p[0]) === cId) {
      rawList.push({
        id: stableRemediationQuestionId(cId, lesson ? lesson.id : item.rawLessonId, 'practice', p[2]),
        page: p[1],
        question: p[2],
        options: [p[3], p[4], p[5]],
        correct: 0,
        explanation: p[6] || '',
        activityBook: Boolean(p[7]),
        chapterId: resolvedChapterId,
        lessonId: lesson ? lesson.id : item.rawLessonId,
        lessonTitle: (lesson && lesson.title) || item.lessonTitle,
        source: 'practice'
      });
    }
  }

  return rawList;
}

function collectLessonExerciseQuestions(lesson, resolvedChapterId) {
  const rawList = [];
  if (lesson && Array.isArray(lesson.chunks) && !window.CustomQuizBuilder) {
    lesson.chunks.forEach((ck) => {
      if (!ck || !Array.isArray(ck.exercises)) return;
      const ckPage = Number(ck.is_activity_book ? (ck.activity_book_page || ck.page) : ck.page) || null;
      ck.exercises.forEach((ex) => {
        (ex && Array.isArray(ex.questions) ? ex.questions : []).forEach((qItem) => {
          if (!qItem || !qItem.q || !qItem.a || !Array.isArray(qItem.options) || qItem.options.length < 2) return;
          const ansNorm = cleanQuizText(String(qItem.a).replace(/^\s*(?:الحل النموذجي|الجواب|الإجابة|Answer)\s*[:：\-–]?\s*/i, ''));
          const opts = qItem.options.map(cleanQuizText);
          const idx = opts.indexOf(ansNorm);
          if (idx < 0) return;
          rawList.push({
            question: cleanQuizText(qItem.q),
            options: opts,
            correct: idx,
            answer: idx,
            explanation: cleanQuizText(qItem.a),
            page: ckPage,
            activityBook: Boolean(ck.is_activity_book),
            chapterId: resolvedChapterId,
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            source: 'exercise'
          });
        });
      });
    });
  }
  return rawList;
}

async function collectLessonRemediationBundle(item) {
  const cId = Number(item.currId) || 3;
  const lId = String(item.lessonId);
  if (window.CurriculumLoader) {
    try {
      if (typeof window.CurriculumLoader.ensureQuizzesLoaded === 'function' && !window.CurriculumLoader.isQuizzesLoaded()) {
        await window.CurriculumLoader.ensureQuizzesLoaded({ silent: true });
      }
      if (typeof window.CurriculumLoader.ensureCurriculumLoaded === 'function' && !window.CurriculumLoader.isCurriculumLoaded(cId)) {
        await window.CurriculumLoader.ensureCurriculumLoaded(cId, { includeDiagrams: false, silent: true });
      }
      if (!window.CustomQuizBuilder && typeof window.CurriculumLoader.ensureModuleLoaded === 'function') {
        await window.CurriculumLoader.ensureModuleLoaded('quiz_builder', { silent: true });
      }
      if (cId === 8 && typeof window.CurriculumLoader.ensureDiagramsLoaded === 'function') {
        await window.CurriculumLoader.ensureDiagramsLoaded('math', { silent: true });
      }
    } catch {}
  }

  const lookup = buildLessonLookupForSubject(cId);
  const info = lookup.get(lId) || null;
  const lesson = info ? info.lesson : null;
  const resolvedChapterId = item.chapterId || (info ? Number(info.chapterId) : null);
  const rawList = [];

  if (window.CustomQuizBuilder && typeof window.CustomQuizBuilder.extractChapterPools === 'function' && resolvedChapterId) {
    try {
      const extracted = window.CustomQuizBuilder.extractChapterPools(cId, resolvedChapterId);
      if (extracted && extracted.poolsByLesson) {
        let matchedPool = extracted.poolsByLesson.get(item.rawLessonId) || extracted.poolsByLesson.get(lId);
        if (!matchedPool) {
          for (const [k, v] of extracted.poolsByLesson.entries()) {
            if (String(k) === lId) { matchedPool = v; break; }
          }
        }
        if (matchedPool) {
          rawList.push(...(matchedPool.level1 || []), ...(matchedPool.level2 || []), ...(matchedPool.level3 || []));
        }
      }
    } catch {}
  }

  rawList.push(...collectLessonBankQuestions(cId, lesson, resolvedChapterId, {
    rawLessonId: item.rawLessonId,
    lessonKey: lId,
    lessonTitle: item.lessonTitle,
    between: () => collectLessonExerciseQuestions(lesson, resolvedChapterId)
  }));

  const deduped = [];
  const seenKeys = new Set();
  const assignedIds = new Set();
  rawList.forEach((raw) => {
    const valid = validateQuizQuestion(raw);
    if (!valid) return;
    const dk = cleanRemediationDedupKey(valid.question);
    if (!dk || seenKeys.has(dk)) return;
    seenKeys.add(dk);
    let numId = Number(valid.id);
    if (!Number.isSafeInteger(numId) || numId <= 0 || assignedIds.has(numId)) {
      numId = stableRemediationQuestionId(cId, lesson ? lesson.id : item.rawLessonId, valid.source, valid.question);
      while (assignedIds.has(numId)) numId++;
    }
    assignedIds.add(numId);
    deduped.push({
      ...valid,
      id: numId,
      chapterId: valid.chapterId || resolvedChapterId,
      lessonId: lesson ? lesson.id : item.rawLessonId,
      lessonTitle: (lesson && lesson.title) || item.lessonTitle
    });
  });

  const sessionSet = remediationSessionSeen[item.key] || new Set();
  const seenIds = item.seenQIds || new Set();
  const isSeen = (q) => seenIds.has(Number(q.id)) || sessionSet.has(`id:${q.id}`) || sessionSet.has(cleanRemediationDedupKey(q.question));
  const unseen = deduped.filter((q) => !isSeen(q));
  const seen = deduped.filter(isSeen);

  return {
    lesson,
    chapterId: resolvedChapterId,
    pageInfo: extractLessonVerifiedPage(lesson, deduped),
    explanationParts: extractLessonSimpleExplanation(lesson, deduped),
    pool: deduped,
    unseen,
    seen
  };
}

function selectRemediationQuestions(bundle, mode, itemKey) {
  const desired = mode === 'verify' ? 3 : 4;
  const pool = bundle.pool || [];
  if (!pool.length) {
    return {
      questions: [],
      freshCount: 0,
      repeatedCount: 0,
      totalPool: 0,
      isShortSample: true,
      honestyNote: 'لا تتوفر أسئلة مرتبطة بهذا الدرس في البنك المحلي حالياً.'
    };
  }
  const sessionSet = remediationSessionSeen[itemKey] || new Set();
  const usedInSession = (q) => sessionSet.has(`id:${q.id}`) || sessionSet.has(cleanRemediationDedupKey(q.question));

  const trulyFresh = pool.filter((q) => !usedInSession(q) && bundle.unseen.includes(q));
  const priorOnly = pool.filter((q) => !usedInSession(q) && !trulyFresh.includes(q));
  const sessionUsed = pool.filter((q) => usedInSession(q));
  const repeatPool = [...priorOnly, ...sessionUsed];

  const pickedFresh = trulyFresh.slice(0, desired);
  const needMore = Math.max(0, Math.min(desired, pool.length) - pickedFresh.length);
  const pickedRepeat = needMore > 0 ? repeatPool.slice(0, needMore) : [];
  const chosen = [...pickedFresh, ...pickedRepeat].map((q) => ({
    ...q,
    id: Number.isFinite(Number(q.id)) && Number(q.id) > 0
      ? Number(q.id)
      : stableRemediationQuestionId(0, q.lessonId, q.source, q.question)
  }));

  const notes = [];
  if (pickedRepeat.length > 0 && pickedFresh.length > 0) {
    notes.push(`توفّر ${pickedFresh.length} سؤال جديد فقط لهذا الدرس، وأُضيف ${pickedRepeat.length} من أسئلة سابقة بخيارات معاد خلطها.`);
  } else if (pickedRepeat.length > 0 && pickedFresh.length === 0) {
    notes.push(`لا توجد أسئلة جديدة غير مكررة لهذا الدرس حالياً؛ ستُعرض ${chosen.length} أسئلة من بنك الدرس بخيارات معاد خلطها.`);
  } else {
    notes.push(`أسئلة جديدة من نطاق الدرس نفسه (${pickedFresh.length} أسئلة).`);
  }
  if (chosen.length < 3) {
    notes.push(`عدد الأسئلة المتاح محدود (${chosen.length} فقط)، ولا يُوصف الأداء بالإتقان الكامل من عينة قصيرة.`);
  }

  return {
    questions: chosen,
    freshCount: pickedFresh.length,
    repeatedCount: pickedRepeat.length,
    totalPool: pool.length,
    isShortSample: chosen.length < 3,
    honestyNote: notes.join(' ')
  };
}

function renderRemediationOutcomeHTML(rem, stats) {
  const answered = stats.total - stats.skipped;
  const pctNow = answered > 0 ? Math.round((stats.score / answered) * 100) : null;
  const isVerify = rem.mode === 'verify';
  const base = rem.baseline || null;
  let comparisonLine = '';
  if (isVerify) {
    const prevLabel = base && base.source === 'check' ? 'التحقق السابق' : 'نتيجة الدرس السابقة';
    if (base && base.pct !== null && pctNow !== null) {
      const delta = pctNow - base.pct;
      const sign = `${delta > 0 ? '+' : ''}${delta} نقطة مئوية`;
      comparisonLine = `التحقق الآن: <strong>${pctNow}%</strong> (${stats.score} من ${answered} إجابة${stats.skipped ? ` · متروك ${stats.skipped}` : ''}) مقارنة بـ ${prevLabel}: <strong>${base.pct}%</strong> (${base.answered} إجابة${base.skipped ? ` · متروك ${base.skipped}` : ''}) — التغيّر: <strong>${sign}</strong>.`;
    } else if (base && base.answered === 0 && pctNow !== null) {
      comparisonLine = `التحقق الآن: <strong>${pctNow}%</strong> (${stats.score} من ${answered} إجابة). كان الدرس سابقاً بلا إجابات (${base.skipped} متروك).`;
    } else {
      comparisonLine = `التحقق الآن: ${pctNow !== null ? `<strong>${pctNow}%</strong> (${stats.score} من ${answered} إجابة)` : `لم تُجب عن الأسئلة (${stats.skipped} بلا إجابة)`}.`;
    }
  }
  const nextAt = stats.savedRecord && stats.savedRecord.nextReviewAt ? formatDiagShortDateAr(stats.savedRecord.nextReviewAt) : null;
  const intervalDays = stats.savedRecord && stats.savedRecord.reviewIntervalDays ? stats.savedRecord.reviewIntervalDays : null;
  const shortSampleNote = answered > 0 && answered < 3
    ? `<div style="margin-top:0.35rem;color:#92400e;font-weight:700;">⚠️ عينة التحقق قصيرة (${answered} سؤال) ولا تكفي وحدها لوصف الدرس بأنه متقن.</div>`
    : '';
  const repeatNote = rem.honestyNote
    ? `<div style="margin-top:0.3rem;font-size:0.78rem;color:var(--slate-600);">ℹ️ ${safeDiagEsc(rem.honestyNote)}</div>`
    : '';

  return `
    <div class="quiz-topic-breakdown-head">
      <span>${isVerify ? '✅ مقارنة نتيجة التحقق على نفس الدرس' : '🛠️ ملخص التدريب العلاجي للدرس'}</span>
      <small>${safeDiagEsc(rem.lessonTitle)}</small>
    </div>
    <div style="padding:0.75rem;text-align:right;font-size:0.84rem;line-height:1.65;">
      ${isVerify ? `<div>${comparisonLine}</div>` : `<div>أنهيت التدريب العلاجي (${stats.score} صحيحة · ${stats.wrong} خاطئة · ${stats.skipped} بلا إجابة). يمكنك الآن الانتقال إلى اختبار التحقق القصير لقياس التحسّن.</div>`}
      ${nextAt ? `<div style="margin-top:0.35rem;font-weight:700;color:var(--primary);">📅 موعد المراجعة اللاحقة: ${safeDiagEsc(nextAt)} (بعد ${intervalDays} ${intervalDays === 1 ? 'يوم' : 'أيام'})</div>` : ''}
      ${shortSampleNote}
      ${repeatNote}
      <div class="u-flex-wrap u-gap-xs" style="margin-top:0.75rem;">
        ${!isVerify ? `<button type="button" class="btn btn-primary btn-sm" data-rem-out-action="start-verify" data-lesson-key="${safeDiagEsc(rem.key)}">✅ بدء اختبار التحقق القصير</button>` : ''}
        <button type="button" class="btn btn-secondary btn-sm" data-rem-out-action="focus-diagnostics">📋 العودة لقائمة الأولويات</button>
        ${lastNormalQuizSnapshot ? `<button type="button" class="btn btn-secondary btn-sm" data-rem-out-action="return-normal">↩️ العودة للاختبار الأصلي</button>` : ''}
      </div>
    </div>
  `;
}

function bindRemediationBreakdownActions(container) {
  if (!container || container.dataset.remBound === '1') return;
  container.dataset.remBound = '1';
  container.addEventListener('click', (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest('[data-rem-out-action]') : null;
    if (!btn) return;
    const action = btn.getAttribute('data-rem-out-action');
    if (action === 'start-verify') {
      startLessonRemediationMode(btn.getAttribute('data-lesson-key'), 'verify');
    } else if (action === 'focus-diagnostics') {
      const card = document.getElementById('quizDiagnosticsCard');
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (action === 'return-normal') {
      returnFromRemediationToOriginalQuiz();
    }
  });
}

function ensureQuizDiagnosticsContainer() {
  const container = document.getElementById('interactiveQuizViewContainer');
  if (!container) return null;
  let card = document.getElementById('quizDiagnosticsCard');
  if (!card) {
    card = document.createElement('section');
    card.id = 'quizDiagnosticsCard';
    card.className = 'card quiz-controls-no-print no-print';
    card.setAttribute('dir', 'rtl');
    card.setAttribute('aria-label', 'تشخيص أولويات الدروس والتعلّم العلاجي');
    card.style.marginTop = '0.9rem';
    card.style.marginBottom = '0.9rem';
    const setupCard = container.querySelector('.quiz-setup-card');
    if (setupCard) {
      setupCard.insertAdjacentElement('afterend', card);
    } else {
      container.prepend(card);
    }
    card.addEventListener('click', onDiagnosticsCardClick);
  }
  return card;
}

function onDiagnosticsCardClick(ev) {
  const btn = ev.target && ev.target.closest ? ev.target.closest('[data-diag-action]') : null;
  if (!btn) return;
  const action = btn.getAttribute('data-diag-action');
  const key = btn.getAttribute('data-lesson-key') || '';
  if (action === 'toggle-drawer') {
    toggleRemediationDrawer(key);
  } else if (action === 'open-lesson') {
    const cId = Number(btn.getAttribute('data-curr-id')) || currentQuizMeta.currId || 3;
    const lIdRaw = btn.getAttribute('data-lesson-id') || '';
    const lId = /^\d+$/.test(lIdRaw) ? Number(lIdRaw) : lIdRaw;
    if (typeof openLessonForReview === 'function') {
      openLessonForReview(cId, lId);
    } else if (typeof appData !== 'undefined' && appData) {
      appData.currentCurriculumId = cId;
      appData.currentLessonId = lId;
      if (typeof saveData === 'function') saveData();
      if (typeof switchTab === 'function') switchTab('study');
    }
  } else if (action === 'open-page') {
    const pageNum = Number(btn.getAttribute('data-book-page'));
    const bookType = btn.getAttribute('data-book-type') || 'student';
    const cId = Number(btn.getAttribute('data-curr-id')) || currentQuizMeta.currId || 3;
    if (pageNum > 0 && typeof openBookPageModal === 'function') {
      openBookPageModal(pageNum, btn.dataset.lessonTitle || '', bookType, cId);
    }
  } else if (action === 'start-practice') {
    startLessonRemediationMode(key, 'practice');
  } else if (action === 'start-verify') {
    startLessonRemediationMode(key, 'verify');
  } else if (action === 'return-normal') {
    returnFromRemediationToOriginalQuiz();
  }
}

function parseDiagKey(key) {
  const parts = String(key || '').split('::');
  if (parts.length < 3) return null;
  return { gradeId: parts[0] || getCurrentGradeId(), currId: Number(parts[1]) || getActiveDiagnosticsCurrId(), lessonId: parts.slice(2).join('::') };
}

async function toggleRemediationDrawer(key) {
  if (!key) return;
  const parsed = parseDiagKey(key);
  const targetCurrId = parsed ? parsed.currId : getActiveDiagnosticsCurrId();
  if (expandedRemediationKey === key) {
    expandedRemediationKey = null;
    renderLessonDiagnosticsPanel(targetCurrId);
    return;
  }
  expandedRemediationKey = key;
  renderLessonDiagnosticsPanel(targetCurrId);

  const diag = computeSubjectDiagnostics(targetCurrId, parsed ? parsed.gradeId : getCurrentGradeId());
  const item = diag.items.find((x) => x.key === key);
  if (!item) return;
  const bundle = await collectLessonRemediationBundle(item);
  remediationDrawerCache[key] = bundle;
  if (expandedRemediationKey === key) {
    renderLessonDiagnosticsPanel(item.currId);
  }
}

function getActiveDiagnosticsCurrId() {
  if (lastDiagnosticsCurrId) return Number(lastDiagnosticsCurrId);
  const subSel = document.getElementById('quizSubjectSelect');
  if (subSel && subSel.value) return Number(subSel.value);
  if (currentQuizMeta && currentQuizMeta.currId) return Number(currentQuizMeta.currId);
  if (typeof appData !== 'undefined' && appData && appData.currentCurriculumId) return Number(appData.currentCurriculumId);
  return 3;
}

function restoreSingleQuestionDOM(q, ans, rec) {
  const qType = q.qType || 'mcq';
  const correctTarget = (q.correct !== undefined) ? q.correct : q.answer;
  const revealed = Boolean(rec && rec.solutionRevealed);

  if (qType === 'visual' && rec && rec.mediaLoadFailed) {
    document.getElementById(`visual-img-${q.id}`)?.classList.add('hidden');
    document.getElementById(`visual-err-${q.id}`)?.classList.remove('hidden');
  }
  if (qType === 'map_pin' && rec && rec.mediaLoadFailed) {
    document.getElementById(`mappin-stage-${q.id}`)?.classList.add('hidden');
    document.getElementById(`mappin-err-${q.id}`)?.classList.remove('hidden');
  }

  if (qType === 'fill') {
    const inp = document.getElementById(`fill-input-${q.id}`);
    const msg = document.getElementById(`fill-msg-${q.id}`);
    const cmp = document.getElementById(`fill-compare-${q.id}`);
    if (ans && typeof ans === 'object' && ans.type === 'fill' && inp) {
      inp.value = ans.value || '';
      if (revealed) {
        const latestOk = Boolean(rec.finalAttempt ? rec.finalAttempt.isCorrect : rec.firstAttempt?.isCorrect);
        inp.classList.add(latestOk ? 'is-ok' : 'is-err');
        if (msg) {
          if (rec.status === 'corrected_after_reveal') {
            msg.textContent = `↺ تم التصحيح بعد كشف الحل (لا يُحتسب نجاحاً من المحاولة الأولى) — إجابتك الحالية: ${ans.value || ''}`;
            msg.className = 'quiz-widget-msg is-warn';
          } else {
            msg.textContent = latestOk ? `✔ أحسنت! الإجابة صحيحة: ${rec.modelAnswer}` : `✖ إجابة غير مطابقة — الإجابة الصحيحة: «${rec.modelAnswer}»`;
            msg.className = `quiz-widget-msg ${latestOk ? 'is-ok' : 'is-err'}`;
          }
        }
        if (cmp) {
          cmp.classList.remove('hidden');
          cmp.innerHTML = `<div><strong>إجابتك:</strong> ${escapeHtml(ans.value || '')}</div><div><strong>الإجابة النموذجية:</strong> ${escapeHtml(rec.modelAnswer)}</div>`;
        }
      }
    } else if (typeof ans === 'number') {
      q.options.forEach((_, idx) => {
        const btn = document.getElementById(`opt-${q.id}-${idx}`);
        if (!btn) return;
        btn.classList.toggle('selected', idx === ans);
        if (revealed) {
          if (idx === correctTarget) btn.classList.add('correct');
          else if (idx === ans && ans !== correctTarget) btn.classList.add('wrong');
        }
      });
    }
  } else if (qType === 'match' && Array.isArray(q.pairs)) {
    const box = document.getElementById(`match-box-${q.id}`);
    if (box && ans && typeof ans === 'object' && ans.type === 'match' && Array.isArray(ans.values)) {
      const sels = Array.from(box.querySelectorAll('.quiz-match-select'));
      sels.forEach((sel, idx) => {
        sel.value = ans.values[idx] || '';
        if (revealed) {
          const row = sel.closest('.quiz-match-row');
          const rowOk = sel.value === q.pairs[idx][1];
          row?.classList.remove('is-ok', 'is-err');
          row?.classList.add(rowOk ? 'is-ok' : 'is-err');
          const note = row?.querySelector(`[data-row-note="${idx}"]`);
          if (note) {
            note.classList.toggle('hidden', rowOk);
            note.textContent = rowOk ? '' : `الصواب: ${q.pairs[idx][1]}`;
          }
        }
      });
    }
  } else if (qType === 'order' && Array.isArray(q.sequence)) {
    const list = document.getElementById(`order-list-${q.id}`);
    const cmp = document.getElementById(`order-compare-${q.id}`);
    if (list && revealed) {
      const indices = getOrderListIndices(list);
      const texts = getOrderListTexts(list);
      Array.from(list.querySelectorAll('.quiz-order-item')).forEach((li, pos) => {
        li.classList.remove('is-ok', 'is-err');
        li.classList.add(indices[pos] === pos ? 'is-ok' : 'is-err');
      });
      if (cmp) {
        cmp.classList.remove('hidden');
        cmp.innerHTML = `<div><strong>ترتيبك:</strong> ${escapeHtml(texts.join(' ← '))}</div><div><strong>الترتيب النموذجي:</strong> ${escapeHtml(q.sequence.join(' ← '))}</div>`;
      }
    }
  } else if (qType === 'map_pin' && Array.isArray(q.pins)) {
    const chosenLbl = (ans && typeof ans === 'object' && ans.type === 'map_pin')
      ? ans.label
      : (typeof ans === 'number' && Array.isArray(q.options)
        ? (q.pins.find((p) => String(q.options[ans] || '').includes(`«${p.label}»`))?.label || '')
        : '');
    const matchedIdx = (ans && typeof ans === 'object' && ans.type === 'map_pin')
      ? (Number.isInteger(ans.optIdx) ? ans.optIdx : q.options.findIndex((opt) => opt.includes(`«${chosenLbl}»`)))
      : (typeof ans === 'number' ? ans : -1);
    const isCorrectPin = chosenLbl === q.correctPinLabel;
    document.querySelectorAll(`#mappin-box-${q.id} .quiz-mappin-dot`).forEach((d) => {
      d.classList.remove('is-selected', 'is-ok', 'is-err');
      if (chosenLbl && d.dataset.pinLabel === chosenLbl) d.classList.add('is-selected');
      if (revealed) {
        if (d.dataset.pinLabel === q.correctPinLabel) d.classList.add('is-ok');
        else if (chosenLbl && d.dataset.pinLabel === chosenLbl && !isCorrectPin) d.classList.add('is-err');
      }
    });
    q.options.forEach((_, idx) => {
      const optBtn = document.getElementById(`opt-${q.id}-${idx}`);
      if (!optBtn) return;
      optBtn.classList.remove('selected', 'correct', 'wrong');
      if (idx === matchedIdx) optBtn.classList.add('selected');
      if (revealed) {
        if (idx === correctTarget) optBtn.classList.add('correct');
        else if (idx === matchedIdx && !isCorrectPin) optBtn.classList.add('wrong');
      }
    });
    if (revealed && chosenLbl) {
      const cmp = document.getElementById(`mappin-compare-${q.id}`);
      if (cmp) {
        cmp.classList.remove('hidden');
        cmp.innerHTML = `<div><strong>اختيارك:</strong> الموقع «${escapeHtml(chosenLbl)}»</div><div><strong>الموقع الصحيح:</strong> الموقع «${escapeHtml(q.correctPinLabel || '')}»</div>`;
      }
    }
  } else if (typeof ans === 'number') {
    q.options.forEach((_, idx) => {
      const optBtn = document.getElementById(`opt-${q.id}-${idx}`);
      if (!optBtn) return;
      optBtn.classList.remove('selected', 'correct', 'wrong');
      if (idx === ans) optBtn.classList.add('selected');
      if (revealed) {
        if (idx === correctTarget) optBtn.classList.add('correct');
        else if (idx === ans && ans !== correctTarget) optBtn.classList.add('wrong');
      }
    });
  }

  if (revealed) {
    if (qType === 'visual' && q.alt) {
      const imgEl = document.getElementById(`visual-img-${q.id}`);
      if (imgEl) imgEl.alt = q.alt;
    }
    const exp = document.getElementById(`explanation-${q.id}`);
    if (exp) {
      exp.classList.remove('hidden');
      if (rec.status === 'technical_error') {
        exp.style.background = '#f8fafc';
        exp.style.borderColor = '#cbd5e1';
      } else if (rec.status === 'first_attempt_correct') {
        exp.style.background = 'var(--success-light)';
        exp.style.borderColor = '#86efac';
      } else if (rec.status === 'corrected_after_reveal') {
        exp.style.background = '#fffbeb';
        exp.style.borderColor = '#fcd34d';
      } else {
        exp.style.background = '#fef2f2';
        exp.style.borderColor = '#fca5a5';
      }
    }
    updateRevealedJumpAndBadge(q.id, rec);
  } else if (ans !== undefined && ans !== null) {
    const lbl = rec && rec.status === 'incomplete' ? 'غير مكتمل' : 'تم الحفظ';
    updateNeutralJumpAndBadge(q.id, true, lbl);
  }
}

function returnFromRemediationToOriginalQuiz() {
  if (!lastNormalQuizSnapshot) {
    activeRemediation = null;
    renderLessonDiagnosticsPanel();
    return;
  }
  const snap = lastNormalQuizSnapshot;
  lastNormalQuizSnapshot = null;
  setupQuizData(snap.questions, snap.meta.title, snap.meta.subjectName, snap.meta.currId, snap.meta.chapterId, {
    ...snap.meta,
    timerSeconds: snap.timerSeconds,
    restoreSettings: snap.settings,
    resume: true,
    practiceOrigin: snap.practiceOrigin,
    orderLayouts: snap.orderLayouts,
    restoreResponseState: snap.responseState,
    restoreQuestionStartMs: snap.questionStartMs,
    restoreTimedLock: snap.timedLockActive
  });
  quizTimerSecondsRemaining = Number.isFinite(snap.remaining) ? snap.remaining : currentQuizTimerDurationSeconds;
  const display = document.getElementById('quizTimerDisplay');
  if (display) {
    const mins = Math.floor(quizTimerSecondsRemaining / 60);
    const secs = quizTimerSecondsRemaining % 60;
    display.textContent = `⏳ ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  quizPreTimerMode = snap.preTimerMode || null;
  selectedQuizAnswers = cloneQuizData(snap.answers) || {};
  quizLastAutoSubmitNotice = snap.lastAutoSubmitNotice || null;
  showQuizSessionNotice(snap.sessionNoticeText || '');
  for (const q of currentQuizQuestions) {
    restoreSingleQuestionDOM(q, selectedQuizAnswers[q.id], quizResponseState[q.id]);
  }
  updateQuizProgressUI();
  if (snap.submitted) submitQuiz(true);
  document.getElementById(snap.submitted ? 'quizResultBanner' : 'quizQuestionsContainer')?.scrollIntoView();
}

async function startLessonRemediationMode(key, mode) {
  if (!key) return;
  const parsed = parseDiagKey(key);
  const currId = parsed ? parsed.currId : getActiveDiagnosticsCurrId();
  const diag = computeSubjectDiagnostics(currId, parsed ? parsed.gradeId : getCurrentGradeId());
  const item = diag.items.find((x) => x.key === key);
  if (!item) return;

  const token = quizLoadToken;
  const bundle = await collectLessonRemediationBundle(item);
  if (token !== quizLoadToken || getActiveDiagnosticsCurrId() !== currId) return;
  remediationDrawerCache[key] = bundle;
  const selection = selectRemediationQuestions(bundle, mode, key);
  if (!selection.questions.length) {
    alert(selection.honestyNote);
    return;
  }

  if (!activeRemediation && currentQuizQuestions.length) {
    lastNormalQuizSnapshot = {
      ...captureQuizOrigin(),
      practiceOrigin,
      answers: cloneQuizData(selectedQuizAnswers),
      responseState: cloneQuizData(quizResponseState),
      questionStartMs: { ...quizQuestionStartMs },
      orderLayouts: captureOrderLayouts(),
      timedLockActive: quizTimedFeedbackLocked,
      preTimerMode: quizPreTimerMode,
      sessionNoticeText: quizSessionNoticeText,
      lastAutoSubmitNotice: quizLastAutoSubmitNotice,
      submitted: quizSubmitted,
      remaining: quizTimerSecondsRemaining
    };
  }

  const useCheckBaseline = Boolean(
    item.latestCheck &&
    item.latestCheck.date &&
    (!item.lastAttemptDate || Date.parse(item.latestCheck.date) >= Date.parse(item.lastAttemptDate))
  );
  const baseline = useCheckBaseline
    ? {
        pct: item.latestCheck.pctOfAnswered,
        answered: item.latestCheck.answered,
        total: item.latestCheck.total,
        skipped: item.latestCheck.skipped,
        source: 'check'
      }
    : {
        pct: item.accuracyPct,
        answered: item.answered,
        total: item.total,
        skipped: item.skipped,
        source: 'quiz'
      };

  const subjName = QUIZ_SUBJECT_NAMES[item.currId] || currentQuizMeta.subjectName || 'المادة الدراسية';
  const titlePrefix = mode === 'verify' ? 'اختبار تحقق قصير' : 'تدريب علاجي';
  setupQuizData(
    selection.questions,
    `${titlePrefix}: ${item.lessonTitle}`,
    subjName,
    item.currId,
    bundle.chapterId || item.chapterId,
    {
      mode: 'instant',
      remediation: {
        mode,
        key: item.key,
        gradeId: item.gradeId,
        currId: item.currId,
        chapterId: bundle.chapterId || item.chapterId,
        lessonId: item.lessonId,
        lessonTitle: item.lessonTitle,
        baseline,
        repeatedCount: selection.repeatedCount,
        isShortSample: selection.isShortSample,
        honestyNote: selection.honestyNote
      }
    }
  );
  document.getElementById('quizQuestionsContainer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderRemediationDrawerHTML(item, bundle) {
  if (!bundle) {
    return `<div style="margin-top:0.65rem;padding:0.65rem;border-top:1px dashed var(--slate-200);font-size:0.8rem;color:var(--slate-500);">جارٍ تجهيز الشرح وأسئلة الدرس المتاحة...</div>`;
  }
  const pracPreview = selectRemediationQuestions(bundle, 'practice', item.key);
  const verPreview = selectRemediationQuestions(bundle, 'verify', item.key);
  const canOpenPage = Boolean(bundle.pageInfo && typeof openBookPageModal === 'function');
  const fmtPart = (p) => isScientificFormulaCurriculum(item.currId) ? formatPhysicsMath(safeDiagEsc(p)) : safeDiagEsc(p);
  const explHtml = bundle.explanationParts.length
    ? bundle.explanationParts.map((p) => `<p style="margin:0.25rem 0;">${fmtPart(p)}</p>`).join('')
    : '<p style="margin:0.25rem 0;color:var(--slate-500);">لا يتوفر نص شرح تفصيلي لهذا الدرس في البيانات المحمّلة حالياً.</p>';

  return `
    <div class="quiz-remediation-drawer" style="margin-top:0.7rem;padding-top:0.7rem;border-top:1px dashed var(--slate-300);font-size:0.82rem;line-height:1.65;">
      <div style="font-weight:800;color:var(--primary);margin-bottom:0.25rem;">💡 شرح مبسّط من محتوى الدرس</div>
      <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:8px;padding:0.55rem 0.75rem;color:var(--slate-800);">
        ${explHtml}
      </div>

      <div class="u-flex-wrap u-gap-xs" style="margin-top:0.6rem;align-items:center;">
        <button type="button" class="btn btn-secondary btn-sm" data-diag-action="open-lesson" data-curr-id="${item.currId}" data-lesson-id="${safeDiagEsc(item.lessonId)}">
          📖 فتح الدرس
        </button>
        ${canOpenPage ? `
          <button type="button" class="btn btn-secondary btn-sm" data-diag-action="open-page" data-lesson-title="${safeDiagEsc(item.lessonTitle)}" data-curr-id="${item.currId}" data-book-page="${bundle.pageInfo.page}" data-book-type="${safeDiagEsc(bundle.pageInfo.bookType)}">
            📄 فتح صفحة الكتاب (${safeDiagEsc(bundle.pageInfo.rangeLabel)})
          </button>
        ` : (bundle.pageInfo ? `<span class="quiz-page-pill">📖 مرجع الكتاب الموثّق: ${safeDiagEsc(bundle.pageInfo.rangeLabel)}</span>` : `<span class="quiz-page-pill">📖 صفحة الكتاب غير محددة لهذا الدرس</span>`)}
      </div>

      <div style="margin-top:0.65rem;padding:0.55rem 0.75rem;border-radius:8px;background:var(--slate-50);border:1px solid var(--slate-200);">
        <div style="font-weight:800;color:var(--slate-800);margin-bottom:0.3rem;">
          🎯 التدريب العلاجي والتحقق القصير (متاح ${bundle.pool.length} سؤال · جديدة: ${bundle.unseen.length})
        </div>
        <div style="font-size:0.78rem;color:var(--slate-600);margin-bottom:0.5rem;">
          <div>• التدريب: ${safeDiagEsc(pracPreview.honestyNote)}</div>
          <div>• التحقق: ${safeDiagEsc(verPreview.honestyNote)}</div>
        </div>
        <div class="u-flex-wrap u-gap-xs">
          <button type="button" class="btn btn-secondary btn-sm" data-diag-action="start-practice" data-lesson-key="${safeDiagEsc(item.key)}" ${pracPreview.questions.length ? '' : 'disabled'}>
            🛠️ تدريب بأسئلة الدرس (${pracPreview.questions.length})
          </button>
          <button type="button" class="btn btn-primary btn-sm" data-diag-action="start-verify" data-lesson-key="${safeDiagEsc(item.key)}" ${verPreview.questions.length ? '' : 'disabled'}>
            ✅ اختبار تحقق قصير (${verPreview.questions.length})
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderLessonDiagnosticsPanel(currId = null) {
  const card = ensureQuizDiagnosticsContainer();
  if (!card) return;
  const targetCurrId = Number(currId || getActiveDiagnosticsCurrId()) || 3;
  lastDiagnosticsCurrId = targetCurrId;
  const subjName = QUIZ_SUBJECT_NAMES[targetCurrId] || (currentQuizMeta && currentQuizMeta.subjectName) || 'المادة المختارة';
  const diag = computeSubjectDiagnostics(targetCurrId, getCurrentGradeId());
  const previousPanel = card.querySelector('[aria-live="polite"]');
  const scrollPosition = previousPanel?.scrollTop || 0;
  const focused = card.contains(document.activeElement) ? document.activeElement : null;

  const activeBannerHtml = activeRemediation ? `
    <div style="margin-bottom:0.75rem;padding:0.65rem 0.85rem;border-radius:10px;background:#eef2ff;border:1px solid #c7d2fe;font-size:0.82rem;line-height:1.6;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
        <strong>${activeRemediation.mode === 'verify' ? '✅ اختبار تحقق قصير نشط' : '🛠️ تدريب علاجي نشط'}: ${safeDiagEsc(activeRemediation.lessonTitle)}</strong>
        ${lastNormalQuizSnapshot ? `<button type="button" class="btn btn-secondary btn-sm" data-diag-action="return-normal">↩️ العودة للاختبار الأصلي</button>` : ''}
      </div>
      <div style="color:var(--slate-700);margin-top:0.25rem;">${safeDiagEsc(activeRemediation.honestyNote || '')} لا يدخل هذا النشاط في متوسط الاختبارات الأصلية.</div>
    </div>
  ` : '';

  const notes = [];
  if (diag.legacyAttempts > 0) {
    notes.push(`توجد ${diag.legacyAttempts} محاولة سابقة قبل حفظ تفصيل الدروس؛ لا تُقدّر نتائج الدروس من الدرجة العامة.`);
  }
  if (diag.unlinkedQuestionsCount > 0) {
    notes.push(`هناك ${diag.unlinkedQuestionsCount} سؤال غير مرتبط بدرس محدد، ولا يُنسب إلى درس بالتخمين.`);
  }

  let bodyHtml = '';
  if (!diag.items.length) {
    bodyHtml = `
      <div style="padding:0.7rem 0.85rem;border-radius:8px;background:var(--slate-50);border:1px dashed var(--slate-300);font-size:0.82rem;color:var(--slate-600);line-height:1.65;">
        لا توجد بعد نتائج مفصّلة على مستوى الدروس لمادة <strong>${safeDiagEsc(subjName)}</strong>.
        سلّم اختباراً واحداً لتظهر هنا أولويات المراجعة والعلاج تلقائياً وتُحفظ عبر الجلسات.
        ${notes.length ? `<div style="margin-top:0.35rem;">${notes.map(safeDiagEsc).join(' ')}</div>` : ''}
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="quiz-topic-breakdown-list">
        ${diag.items.map((item) => {
          const isOpen = expandedRemediationKey === item.key;
          const accText = item.accuracyPct !== null ? `${item.accuracyPct}%` : 'لا توجد إجابات بعد';
          const barWidth = item.accuracyPct !== null ? item.accuracyPct : 0;
          const lc = item.latestCheck;
          let checkLine = '';
          if (lc) {
            const lcPct = lc.pctOfAnswered !== null ? `${lc.pctOfAnswered}%` : 'بلا إجابة';
            let deltaTxt = '';
            if (lc.baselinePct !== null && lc.pctOfAnswered !== null) {
              const d = lc.pctOfAnswered - lc.baselinePct;
              deltaTxt = ` · مقارنة بالسابق (${lc.baselinePct}% من ${lc.baselineAnswered}): ${d > 0 ? '+' + d : d} نقطة مئوية`;
            } else if (lc.baselineAnswered === 0 && lc.baselineSkipped > 0) {
              deltaTxt = ` · كان سابقاً بلا إجابات (${lc.baselineSkipped} متروك)`;
            }
            const shortTag = lc.isShortSample ? ' · عينة قصيرة لا تثبت الإتقان' : '';
            const duePart = item.isDue
              ? `<span class="quiz-topic-pct-badge tier-low">⏰ مستحق للمراجعة الآن (${safeDiagEsc(formatDiagShortDateAr(item.nextReviewAt))})</span>`
              : (item.nextReviewAt ? `<span class="quiz-page-pill">📅 المراجعة القادمة: ${safeDiagEsc(formatDiagShortDateAr(item.nextReviewAt))}</span>` : '');
            checkLine = `
              <div class="quiz-q-meta-pills" style="margin-top:0.35rem;">
                <span class="quiz-topic-pill">✅ آخر تحقق: ${lcPct} (${lc.correct}/${lc.answered} إجابة${lc.skipped ? ` · متروك ${lc.skipped}` : ''}${deltaTxt}${shortTag})</span>
                ${duePart}
              </div>
            `;
          }

          return `
            <div class="quiz-topic-row tier-${item.tier}" data-diag-lesson-key="${safeDiagEsc(item.key)}" style="flex-direction:column;align-items:stretch;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.6rem;flex-wrap:wrap;">
                <div class="quiz-topic-row-main" style="min-width:0;flex:1 1 220px;">
                  <div class="quiz-topic-row-title">
                    ${safeDiagEsc(item.lessonTitle)}
                    ${item.isDue ? ' <span class="quiz-topic-pct-badge tier-low">⏰ مستحق الآن</span>' : ''}
                  </div>
                  <div class="quiz-topic-row-stats" style="flex-wrap:wrap;">
                    <span>المجاب: <strong>${item.answered}</strong></span>
                    <span class="quiz-topic-stat-ok">✓ ${item.correct} صح</span>
                    <span class="quiz-topic-stat-bad">✗ ${item.wrong} خطأ</span>
                    <span>بلا إجابة: <strong>${item.skipped}</strong></span>
                    <span>المحاولات: ${item.attempts}</span>
                    <span class="quiz-topic-pct-badge tier-${item.tier}">${accText} (${safeDiagEsc(item.statusLabel)})</span>
                  </div>
                  <div class="quiz-topic-bar-track">
                    <div class="quiz-topic-bar-fill tier-${item.tier}" style="width:${barWidth}%;"></div>
                  </div>
                  ${checkLine}
                </div>
                <button type="button" class="btn btn-secondary btn-sm quiz-topic-review-btn" data-diag-action="toggle-drawer" data-lesson-key="${safeDiagEsc(item.key)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                  ${isOpen ? 'إخفاء خطة العلاج' : '🎯 خطة العلاج'}
                </button>
              </div>
              ${isOpen ? renderRemediationDrawerHTML(item, remediationDrawerCache[item.key] || null) : ''}
            </div>
          `;
        }).join('')}
      </div>
      ${notes.length ? `<div style="margin-top:0.55rem;font-size:0.76rem;color:var(--slate-500);">${notes.map(safeDiagEsc).join(' ')}</div>` : ''}
    `;
  }

  card.innerHTML = `
    <div class="quiz-topic-breakdown-head" style="margin-bottom:0.65rem;">
      <span>🧭 أولويات الدروس والتعلّم العلاجي — ${safeDiagEsc(subjName)}</span>
      <small>
        ${diag.items.length} درس مرصود${diag.dueCount > 0 ? ` · ⏰ مستحق للمراجعة: ${diag.dueCount}` : ''}
      </small>
    </div>
    ${activeBannerHtml}
    <div aria-live="polite" style="max-height:55dvh;overflow:auto;overscroll-behavior:contain">${bodyHtml}</div>
  `;
  const panel = card.querySelector('[aria-live="polite"]');
  panel.scrollTop = scrollPosition;
  if (focused?.dataset.lessonKey) {
    const replacement = Array.from(card.querySelectorAll('button[data-lesson-key]')).find(btn =>
      btn.dataset.lessonKey === focused.dataset.lessonKey && btn.dataset.diagAction === focused.dataset.diagAction);
    replacement?.focus({preventScroll: true});
  }
}

async function launchLessonRemediationFromPlan(lessonKey, mode = 'practice') {
  const parsed = parseDiagKey(lessonKey);
  if (!parsed) return false;
  const cId = Number(parsed.currId) || 3;
  await navigateToInteractiveExamsTab(cId);
  renderLessonDiagnosticsPanel(cId);
  await startLessonRemediationMode(lessonKey, mode === 'verify' ? 'verify' : 'practice');
  return true;
}

window.openQuizVisualZoom = openQuizVisualZoom;
window.getQuizResponseState = () => ({ ...quizResponseState });
window.QuizDiagnostics = {
  render: renderLessonDiagnosticsPanel,
  getSubjectDiagnostics: computeSubjectDiagnostics,
  getCurrentGradeId,
  openDrawer: toggleRemediationDrawer,
  startPractice: (key) => startLessonRemediationMode(key, 'practice'),
  startVerify: (key) => startLessonRemediationMode(key, 'verify'),
  launchFromDailyPlan: launchLessonRemediationFromPlan,
  returnToOriginalQuiz: returnFromRemediationToOriginalQuiz
};
