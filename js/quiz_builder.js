// =========================================================================
// منشئ اختبار الفصل المخصص (Custom Chapter Quiz Builder)
// يعمل أوفلاين 100% لجميع المناهج التسعة (64 فصلاً ووحدة) مع التوزيع المتوازن
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

window.CustomQuizBuilder = (() => {
  // مشتقة تلقائياً من سجل المواد الموحّد SUBJECT_REGISTRY
  const SUBJECT_LABELS = Object.fromEntries(
    (typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : []).map((s) => [s.id, s.quizLabel || s.shortName])
  );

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

  function stableQuestionId(currId, lessonId, source, questionText) {
    const key = cleanDedupKey(questionText);
    const input = `${Number(currId) || 0}|${String(lessonId ?? '')}|${String(source || 'q')}|${key}`;
    let hash = 2166136261;
    for (let i = 0; i < input.length; i++) {
      hash ^= input.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return 400000000 + ((hash >>> 0) % 500000000);
  }

  // -----------------------------------------------------------------------
  // دوال مساعدة للتطبيع واستخراج النصوص والصفحات
  // -----------------------------------------------------------------------
  function normText(txt) {
    if (typeof normalizeArabicSearchText === 'function') {
      return normalizeArabicSearchText(txt);
    }
    return String(txt || '').toLowerCase().replace(/\s+/g, ' ').trim();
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
    const reg = (typeof SubjectRegistry !== 'undefined' && typeof SubjectRegistry.getById === 'function')
      ? SubjectRegistry.getById(id)
      : null;
    if (reg && reg.globalKey && Array.isArray(window[reg.globalKey])) {
      return window[reg.globalKey];
    }
    if (id === 4) return window.ARABIC_CURRICULUM_P1 || [];
    if (id === 5) return window.ARABIC_CURRICULUM_P2 || [];
    if (id === 6) return window.ISLAMIC_CURRICULUM || [];
    if (id === 7) return window.PHYSICS_CURRICULUM || [];
    if (id === 8) return window.MATH_CURRICULUM || [];
    if (id === 9) return window.SOCIAL_CURRICULUM || [];
    if (id === 10) return window.CHEMISTRY_CURRICULUM || [];
    if (id === 11) return window.BIOLOGY_CURRICULUM || [];
    if (id === 501) return window.G5_SCIENCE_CURRICULUM || [];
    if (id === 502) return window.G5_MATH_CURRICULUM || [];
    if (id === 503) return window.G5_ENGLISH_CURRICULUM || [];
    if (id === 504) return window.G5_ARABIC_GRAMMAR_CURRICULUM || [];
    if (id === 505) return window.G5_ARABIC_READING_CURRICULUM || [];
    if (id === 506) return window.G5_ISLAMIC_CURRICULUM || [];
    if (id === 507) return window.G5_SOCIAL_CURRICULUM || [];
    return id === 3 ? (window.CURRICULUM_DATA || []) : [];
  }

  function getLessonPageInfo(lesson) {
    const sbPages = [];
    const abPages = [];
    (lesson.chunks || []).forEach((ck) => {
      if (ck && ck.is_activity_book) {
        const p = Number(ck.activity_book_page || ck.page || 0);
        if (p > 0) abPages.push(p);
      } else if (ck && (ck.page || Array.isArray(ck.pages))) {
        const p = Number(ck.page);
        if (p > 0) sbPages.push(p);
        if (Array.isArray(ck.pages)) {
          ck.pages.forEach((extra) => {
            const num = Number(extra);
            if (num > 0) sbPages.push(num);
          });
        }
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

  // لا تُنسب أسئلة المراجعة العامة إلى درس لمجرد تشابه الكلمات أو تقارب أرقام الصفحات.
  function matchQuestionToLesson(q, lessons) {
    if (q.chapterOnly || q.lessonId == null) return null;
    const lesson = lessons.find(l => String(l.id) === String(q.lessonId));
    if (!lesson) return null;
    const pages = getLessonPageInfo(lesson);
    if (q.page && !(q.activityBook ? pages.abPages : pages.sbPages).includes(Number(q.page))) return null;
    return lesson;
  }

  function enrichBankQuestions(currId, chapterId, questions) {
    const chapter = resolveChaptersArray(currId).find(c => Number(c.id) === Number(chapterId));
    if (!chapter) return questions;
    return questions.map(q => {
      const lesson = matchQuestionToLesson(q, chapter.lessons);
      return { ...q, lessonId: lesson?.id ?? null, lessonTitle: lesson?.title || chapter.title,
        page: lesson || q.chapterOnly ? q.page : null, source: 'bank' };
    });
  }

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
    const ar = conceptText(ansText);
    if (/^(صح|صحيحه|صواب|خطا|خاطئه)(?:$|[.،:!])/.test(ar)) {
      return { options: ['صح', 'خطأ'], correct: ar.startsWith('ص') ? 0 : 1 };
    }
    if (/^(نعم|لا|كلا)$/.test(ar) && /^هل/.test(qText)) return {options: ['نعم','لا'], correct: ar === 'نعم' ? 0 : 1};
    const aNorm = normText(ansText);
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

  function resolveExistingMcqCorrectIndex(options, rawAnswer) {
    const answer = cleanQuizText(stripAnswerPrefixes(rawAnswer));
    const choices = cleanExistingOptionsList(options);
    const exact = choices.indexOf(answer);
    if (exact >= 0) return exact;
    // لا نطابق جزءاً من كلمة ولا نخمن الإجابة الأولى.
    const m = answer.match(/^\(?([A-Fa-fأبجدهو])(?:[).:–—-]\s*(.*)|$)/);
    if (!m) return -1;
    const i = Math.max('أبجدهو'.indexOf(m[1]), 'ABCDEF'.indexOf(m[1].toUpperCase()));
    return i < choices.length && (!m[2] || m[2] === choices[i]) ? i : -1;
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

  function cleanExistingOptionsList(options) {
    const texts = options.map(cleanQuizText);
    const prefix = /^\s*(?:\(([أبجدهوA-F])\)|([أبجدهوA-F])ـ?[).:]|([أبجدهوA-F])ـ?\s+[–—-])\s*/i;
    const labels = texts.map(t => (t.match(prefix) || []).slice(1).find(Boolean)?.toUpperCase());
    const labelled = ['أبجدهو', 'ABCDEF'].some(seq => labels.every((l,i) => l && l === seq[i]));
    return labelled ? texts.map(t => t.replace(prefix, '')) : texts;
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
      qClean.length < 22 || /punctuat|صحح|صحّح|أعد كتابة/i.test(titleClean) ||
      /[=:]$/.test(qClean) ||
      (/^(?:1\.|أ\.|•)/.test(String(rawQ || '').trim()) && qClean.split(/\s+/).length <= 4);

    if (needsContext && titleClean && titleClean.length >= 6 && titleClean.length <= 120) {
      if (!normText(qClean).includes(normText(titleClean).slice(0, 16))) {
        return `${titleClean}: ${qClean}`;
      }
    }
    return qClean;
  }

  // لا نخلط إجابات الدروس. يُستخدم صندوق الكلمات أو بدائل التمرين نفسه فقط.
  function pickDistractors(answer, candidates) {
    const style = classifyAnswerStyle(answer);
    if (style === 'numeric' || style === 'mixed' || /[=√×÷0-9٠-٩]/.test(answer)) return [];
    const seen = new Set([cleanQuizText(answer)]);
    const result = [];
    for (const raw of candidates) {
      const text = cleanQuizText(raw);
      if (!text || seen.has(text) || classifyAnswerStyle(text) !== style ||
          /[=√×÷0-9٠-٩]/.test(text) || text.length > answer.length * 3 || answer.length > text.length * 3) continue;
      seen.add(text);
      result.push(text);
    }
    return result;
  }

  // تدريبات إضافية مرتبطة بصفحة المفهوم. لا تُعرض على أنها نص أسئلة الكتاب.
  function topicQuestions(currId, lessonId) {
    const items = [];
    function add(page, question, options, correct, explanation) {
      items.push({ page, question, options, correct, explanation, source: 'practice', difficulty: 'medium' });
    }
    const practice = window.LESSON_PRACTICE?.[lessonId];
    if (practice && practice[0] === currId) {
      const [, page, question, answer, second, third, explanation, activityBook = false] = practice;
      items.push({ page, question, options: [answer, second, third], correct: 0, explanation,
        activityBook, difficulty: 'medium', source: 'practice' });
    }
    if (currId === 3 && lessonId === 262) {
      add(5, 'What does “project” mean in “A New Project”?',
        ['مقال', 'مشروع', 'غلاف', 'تقرير'], 1, 'A new project تعني مشروعاً جديداً، والمشروع هنا إعداد مجلة المدرسة.');
      add(5, 'Which word means a piece of writing in a magazine?',
        ['cover', 'printer', 'article', 'editor'], 2, 'An article is a piece of writing. The editor checks it.');
      add(5, 'Who checks and corrects writing before publication?',
        ['an editor', 'a printer', 'a photographer', 'a reader'], 0, 'An editor checks and corrects the text before it is printed.');
    }
    if (currId === 7 && lessonId === 7013) {
      add(15, 'مشى طالب 6 أمتار شرقاً ثم عاد 6 أمتار غرباً. كم بلغت المسافة والإزاحة على الترتيب؟',
        ['6 م، صفر', '12 م، 12 م شرقاً', '12 م، صفر', 'صفر، صفر'], 2,
        'المسافة مجموع المسارين 6 + 6 = 12 م. عاد الطالب إلى نقطة البداية فالإزاحة صفر.');
      add(18, 'أي علاقة تمثل التعجيل المتوسط؟',
        ['التغير في السرعة المتجهة ÷ الزمن المستغرق', 'المسافة ÷ الزمن المستغرق', 'الإزاحة ÷ الزمن المستغرق', 'السرعة النهائية × الزمن المستغرق'],
        0, 'نطرح السرعة الابتدائية من النهائية ثم نقسم الفرق على الزمن المستغرق.');
    }
    if (currId === 8 && lessonId === 8024) {
      add(41, 'سُلّم طوله 13 م يستند إلى جدار عمودي. تبعد قاعدته 5 م عن الجدار. ما ارتفاع طرفه العلوي عن الأرض؟',
        ['8 م', '12 م', '18 م', '14 م'], 1, 'السلم هو الوتر. مربع الارتفاع = 13² − 5² = 144، فالارتفاع 12 م.');
      add(41, 'مثلث قائم طول ضلعيه القائمين 9 سم و12 سم. ما طول الوتر؟',
        ['21 سم', '3 سم', '15 سم', '18 سم'], 2, 'مربع الوتر = 9² + 12² = 225، وطوله 15 سم.');
    }
    return items;
  }

  // ربط الأمثلة التي جرت مراجعتها بمعرّفات الأسئلة، ثم مطابقة كلمات السؤال ضمن الدرس وحده.
  const topicLinks = [
    [7013, /ازاح|مسافه/, [70106], /المسافه والازاحه/],
    [7013, /معدل الانطلاق/, [70103]],
    [7013, /تعجيل|تسارع/, [70104], /التعجيل المتوسط/],
    [8024, /فيثاغور|الوتر|مثلث قايم|مثلث قائم/, [80207, 80208], /السلم|طول الوتر/],
    [262, /project|مشروع/, [], /project/],
    [262, /مفردات|النشر|editor|article/, [], /publication|piece of writing/],
    [4023, /الخمسه|ابوك|اباك|ابيك|اخوك|اخاك|اخيك/, [40205, 40206, 40203]],
    [5013, /نداء|منادي|منادى/, [50104, 50102]],
    [6001, /العارض للسكون/, [60002, 60001]],
    [9011, /باب المندب|خليج عدن/, [90103]],
    [10011, /تكافؤ|صوديوم/, [100101, 100102]],
    [11011, /لينيوس|التسميه الثناييه/, [110103]]
  ];

  function conceptText(value) {
    return String(value || '').toLowerCase().replace(/[\u064b-\u065f\u0670ـ]/g, '')
      .replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  }

  function quickQuestion(ctx) {
    const {currId, chapterId, lessonId} = ctx;
    if (!currId || !chapterId || !lessonId) return null;
    const pool = extractChapterPools(currId, chapterId).poolsByLesson.get(lessonId);
    if (!pool) return null;
    const candidates = filterLessonPoolByDifficulty(pool, 'all');
    const query = conceptText(ctx.query);
    const link = topicLinks.find(([id, re]) => id === lessonId && re.test(query));
    let matches;
    if (link) {
      const [, , ids, prompt] = link;
      matches = candidates.filter(q => q.source === 'practice' && prompt?.test(conceptText(q.question)));
      if (!matches.length) matches = candidates.filter(q => q.source === 'bank' && ids.includes(q.id));
    } else {
      const ignored = new Set('اشرح وضح اريد كيف يمكن كلمه معني الدرس السؤال الاجابه صحيح اختر الاتيه التاليه ماذا الذي التي هذا هذه حساب خطوه please what does that this explain'.split(' '));
      const words = text => new Set((conceptText(text).match(/[a-z\u0621-\u064a]{4,}/g) || []).filter(w => !ignored.has(w)));
      const terms = [...words(query)];
      matches = candidates.filter(q => {
        const tokens = words(q.question);
        return terms.filter(t => tokens.has(t)).length >= 2;
      });
    }
    const chosen = matches.find(q => q.question !== ctx.meta?.miniQuiz?.question) || matches[0];
    if (!chosen) return null;
    return prepareShuffledQuizQuestions([chosen])[0];
  }

  // نشاط استرجاع نصّي للدروس التي لا تحتوي على اختبار مستقل.
  // البدائل من النص نفسه، والكلمة المحذوفة وحدها تعيد النص المعروض في الكتاب.
  function recallQuestions(lesson, currId = 0) {
    const out = [];
    for (const chunk of lesson.chunks || []) {
      if (chunk.is_activity_book || !chunk.page || !chunk.text) continue;
      const lines = chunk.text.replace(/([a-z,])\s*\n\s*([a-z])/g, '$1 $2').split(/[\n.!?؟؛]+/).map(t => t.trim())
        .filter(t => t.length >= 42 && t.length <= 165 && !/[<>{}﴿﴾۝=•_*#|:]/.test(t)
          && !/^(?:\d|[٠-٩]|اختر|أجب|استمع|اقرأ|أكمل|read |choose |listen |write )/i.test(t));
      const terms = text => text.match(/[a-zA-Z]{5,}|[\u0621-\u064a\u064b-\u0652]+/g) || [];
      const usable = t => conceptText(t).length >= 5 && !/^(?:there|would|which|their|where|these|الذين|عندما|التي|وكانت|الاول|الثاني|التالي)$/i.test(conceptText(t));
      const words = lines.flatMap(terms).filter(usable);
      for (const line of lines) {
        const tokens = terms(line);
        const target = tokens.slice(1,-1).filter(usable).sort((a,b) => conceptText(b).length - conceptText(a).length)[0];
        if (!target || line.split(target).length !== 2) continue;
        const choices = [target];
        for (const word of words) {
          if (line.includes(word) || /^[a-z]/i.test(word) !== /^[a-z]/i.test(target) ||
              choices.some(other => conceptText(other) === conceptText(word))) continue;
          choices.push(word);
          if (choices.length === 4) break;
        }
        if (choices.length < 3) continue;
        const qText = 'أكمل العبارة كما وردت في نص الدرس. «' + line.replace(target, '____') + '»';
        out.push({ id: stableQuestionId(currId, lesson.id, 'generated', qText), lessonId: lesson.id, lessonTitle: lesson.title,
          page: Number(chunk.page), question: qText,
          options: choices, correct: 0, explanation: line, difficulty: 'easy', source: 'generated' });
        break;
      }
      if (out.length === 2) break;
    }
    return out;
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

    const poolsByLesson = new Map();
    lessons.forEach((les) => {
      poolsByLesson.set(les.id, {
        lesson: les,
        pageInfo: getLessonPageInfo(les),
        level1: [], // بنك CHAPTER_QUIZZES + lesson.quiz
        level2: [], // تمارين MCQ الجاهزة من الكتاب
        level3: [] // تمارين قصيرة محولة إلى MCQ
      });
    });

    // 1. أسئلة البنك الثابت CHAPTER_QUIZZES
    const quizObj = (typeof getChapterQuiz === 'function')
      ? getChapterQuiz(cId, chId)
      : (window.CHAPTER_QUIZZES && window.CHAPTER_QUIZZES[cId] ? window.CHAPTER_QUIZZES[cId][chId] : null);

    if (quizObj && Array.isArray(quizObj.questions)) {
      quizObj.questions.forEach((q) => {
        const matched = matchQuestionToLesson(q, lessons);
        if (!matched) return;
        const pool = poolsByLesson.get(matched.id);
        if (!pool) return;
        pool.level1.push({
          ...q,
          id: Number(q.id) || stableQuestionId(cId, matched.id, 'bank', q.question),
          lessonId: matched.id,
          lessonTitle: matched.title,
          page: q.page || null,
          difficulty: q.difficulty || 'medium',
          source: 'bank'
        });
      });
    }

    // 2 & 3. أسئلة lesson.quiz وتمارين الدروس (chunks[].exercises)
    lessons.forEach((les) => {
      const pool = poolsByLesson.get(les.id);
      if (!pool) return;


      const bankEntry = window.LESSON_QUESTION_BANK && window.LESSON_QUESTION_BANK[les.id];
      const hasBankEntry = Boolean(bankEntry && Number(bankEntry.currId) === cId);
      const skipAutoLevel3 = Boolean(hasBankEntry && bankEntry.replaceAutoLevel3 === true);

      if (hasBankEntry && Array.isArray(bankEntry.questions)) {
        bankEntry.questions.forEach((bq) => {
          if (!bq || !bq.question || !Array.isArray(bq.options) || bq.options.length < 2) return;
          const isAb = Boolean(bq.activityBook);
          const pageNum = Number(bq.page);
          const allowedPages = isAb ? pool.pageInfo.abPages : pool.pageInfo.sbPages;
          if (!Number.isFinite(pageNum) || !allowedPages.includes(pageNum)) return;
          const src = bq.source || 'practice';
          const correctIdx = bq.correct ?? bq.answer;
          pool.level1.push({
            ...bq,
            id: Number(bq.id) || stableQuestionId(cId, les.id, src, bq.question),
            question: bq.question,
            options: [...bq.options],
            correct: correctIdx,
            answer: correctIdx,
            explanation: bq.explanation || `من درس «${les.title}».`,
            difficulty: bq.difficulty || 'medium',
            lessonId: les.id,
            lessonTitle: les.title,
            page: pageNum,
            activityBook: isAb,
            reference: isAb ? `كراس النشاط ص ${pageNum}` : `ص ${pageNum}`,
            diagram_id: bq.diagram_id || null,
            source: src
          });
        });
      }

      if (Array.isArray(les.quiz)) {
        les.quiz.forEach((lq) => {
          if (!lq || !lq.question || !Array.isArray(lq.options) || lq.options.length < 2) return;
          const correctIdx = lq.correct ?? lq.answer;
          pool.level1.push({
            id: Number(lq.id) || stableQuestionId(cId, les.id, 'lesson_quiz', lq.question),
            question: lq.question,
            options: [...lq.options],
            correct: correctIdx,
            answer: correctIdx,
            explanation: lq.explanation || `من درس «${les.title}».`,
            difficulty: lq.difficulty || 'medium',
            lessonId: les.id,
            lessonTitle: les.title,
            page: pool.pageInfo.sbPages.includes(Number(lq.page)) ? Number(lq.page) : null,
            reference: pool.pageInfo.sbPages.includes(Number(lq.page)) ? '' : 'نطاق الدرس ' + pool.pageInfo.rangeLabel,
            source: 'lesson_quiz'
          });
        });
      }

      (les.chunks || []).forEach((ck) => {
        const pages = ck.is_activity_book ? pool.pageInfo.abPages : pool.pageInfo.sbPages;
        const page = Number(ck.is_activity_book ? ck.activity_book_page : ck.page);
        if (!pages.includes(page)) return;
        (ck.exercises || []).forEach((ex) => {
          const exQs = Array.isArray(ex.questions) ? ex.questions : [];
          const explicitPage = Number(String(ex.num || '').match(/(?:Page|صفحة)\s*(\d+)/i)?.[1]);
          if (explicitPage && !pages.includes(explicitPage)) return;
          const ckPage = explicitPage || (ck.is_activity_book && pages.length > 1 ? null : page);
          const ref = ck.is_activity_book ? 'كراس النشاط ص ' + (ckPage || pages.join('، ')) : 'ص ' + ckPage;
          const metadata = { page: ckPage, activityBook: !!ck.is_activity_book, reference: ref };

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
                    id: stableQuestionId(cId, les.id, 'exercise', promptText),
                    question: promptText,
                    options: cleanedOpts,
                    correct: correctIdx,
                    answer: correctIdx,
                    explanation: `${stripAnswerPrefixes(rawA)} (${ref}).`,
                    difficulty: estimateExerciseDifficulty(rawQ, ex.title, ck),
                    lessonId: les.id,
                    lessonTitle: les.title,
                    ...metadata,
                    diagram_id: ck.diagram_id || qItem.diagram_id || null,
                    source: 'exercise'
                  });
                }
              }
              return;
            }

            if (skipAutoLevel3) return;

            // المستوى 3: استخلاص سؤال تكميلي موثق من التمرين القصير
            if (isOpenEndedPrompt(rawQ, ex.title)) return;
            const coreAns = cleanQuizText(extractShortCoreAnswer(rawA));
            if (!coreAns) return;

            const promptText = buildExerciseQuestionPrompt(rawQ, ex.title);
            if (!promptText || promptText.length < 6) return;

            const binary = detectBinaryOptionPair(coreAns, promptText);
            if (binary) {
              pool.level3.push({
                id: stableQuestionId(cId, les.id, 'generated', promptText),
                question: promptText,
                options: binary.options,
                correct: binary.correct,
                answer: binary.correct,
                explanation: `${stripAnswerPrefixes(rawA)} (${ref}).`,
                difficulty: 'easy',
                lessonId: les.id,
                lessonTitle: les.title,
                ...metadata,
                diagram_id: ck.diagram_id || null,
                source: 'exercise'
              });
              return;
            }

            const box = ex.words_box || qItem.words_box;
            const candidates = Array.isArray(box) ? box : exQs
              .filter(item => !item.options && !isOpenEndedPrompt(item.q, ex.title))
              .map(item => extractShortCoreAnswer(item.a));
            const distractors = pickDistractors(coreAns, candidates);

            if (distractors.length >= 2) {
              const options = [coreAns, ...distractors.slice(0, 3)];
              pool.level3.push({
                id: stableQuestionId(cId, les.id, 'generated', promptText),
                question: promptText,
                options,
                correct: 0,
                answer: 0,
                explanation: `${stripAnswerPrefixes(rawA)} (${ref}).`,
                difficulty: estimateExerciseDifficulty(rawQ, ex.title, ck),
                lessonId: les.id,
                lessonTitle: les.title,
                ...metadata,
                diagram_id: ck.diagram_id || null,
                source: 'exercise'
              });
            }
          });
        });
      });

      // أسئلة القواعد الجاهزة لا تتبع أرقام صفحات الكراس.
      if (cId === 3 && chId - 189 > 0) {
        for (const rule of (window.GRAMMAR_RULES || [])) {
          if (Number(rule.unit) !== chId - 189 || !rule.quiz ||
              !pool.pageInfo.sbPages.includes(Number(rule.page))) continue;
          pool.level2.push({ ...rule.quiz, id: stableQuestionId(cId, les.id, 'rule', rule.quiz.question), lessonId: les.id,
            lessonTitle: les.title, page: Number(rule.page), source: 'rule',
            explanation: rule.quiz.explanation || rule.summary });
        }
      }
      for (const q of topicQuestions(cId, les.id)) {
        if ((q.activityBook ? pool.pageInfo.abPages : pool.pageInfo.sbPages).includes(q.page)) {
          pool.level1.push({ ...q, id: Number(q.id) || stableQuestionId(cId, les.id, q.source || 'practice', q.question), lessonId: les.id, lessonTitle: les.title });
        }
      }
      for (const level of ['level1', 'level2', 'level3']) {
        pool[level] = pool[level].map(q => validateQuizQuestion({
          ...q, source: level === 'level3' ? 'generated' : q.source
        })).filter(Boolean);
      }
      if (!pool.level1.length && !pool.level2.length && !pool.level3.length && cId !== 6) {
        pool.level3.push(...recallQuestions(les, cId).map(validateQuizQuestion).filter(Boolean));
      }
    });

    return { chapter, lessons, poolsByLesson };
  }

  function filterLessonPoolByDifficulty(pool, difficulty) {
    if (!pool) return [];
    const matchDiff = (q) => difficulty === 'all' || (q.difficulty || 'medium') === difficulty;
    const l1 = shuffleArray(pool.level1.filter(matchDiff));
    const l2 = shuffleArray(pool.level2.filter(matchDiff));
    const l3 = shuffleArray(pool.level3.filter(matchDiff));
    const combined = [...l1, ...l2, ...l3];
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

    const targetLessonIds = Array.isArray(lessonIds)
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
        qId = stableQuestionId(cId, q.lessonId, q.source, q.question);
        while (usedIds.has(qId)) qId++;
      }
      usedIds.add(qId);

      const origOpts = Array.isArray(q.options) ? q.options : [];
      const origCorrect = q.correct;
      const tagged = origOpts.map((text, idx) => ({ text, isCorrect: idx === origCorrect }));
      for (let i = tagged.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
      }
      const newCorrect = tagged.findIndex(x => x.isCorrect);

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
              <input type="checkbox" value="${esc(les.id)}" ${isChecked ? 'checked' : ''} data-change-action="cqb-toggle-lesson" data-arg="${esc(String(les.id))}">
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
        : 'لا توجد أسئلة مطابقة لاختيارك. اختر درساً آخر أو غيّر مستوى الصعوبة.';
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
        els.timedHint.textContent = `سيتم تفعيل مؤقت تنازلي تلقائي (${mins} دقيقة) وإيقاف وقفل التصحيح الفوري حتى التسليم.`;
        els.timedHint.classList.remove('hidden');
      } else if (state.mode === 'exam') {
        els.timedHint.textContent = 'سيتم إخفاء التصحيح والتفسيرات والألوان حتى تضغط زر تسليم الاختبار.';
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
    let targetChap = chapters.find(c => Number(c.id) === chId) || null;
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
    if (Array.isArray(options.lessonIds)) {
      const matchedIds = options.lessonIds.map(id => String(id)).filter(id => validIds.has(id));
      state.selectedLessonIds = new Set(matchedIds);
    } else {
      state.selectedLessonIds = new Set(validIds);
    }

    const avail = getSelectedAvailableTotal();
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
    state.mode = ['instant', 'exam', 'timed'].includes(mode) ? mode : 'instant';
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
    quickQuestion,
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
window.__QUIZ_BUILDER_MODULE_READY__ = true;
