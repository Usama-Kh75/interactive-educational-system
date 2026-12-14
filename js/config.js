// =========================================================================
// ثوابت النظام، المتغيرات العامة، الدوال المساعدة، وسجل المناهج الخفيف
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

const LEGACY_STORAGE_KEY = 'interactive_educational_system_v2';
const STORAGE_KEY = 'interactive_edu_state_v1';
const BUILTIN_CURRICULUM_IDS = new Set([3, 4, 5, 6, 7, 8, 9, 10, 11]);
const CURRENT_VERSION = '7.8.2';
const CURRENT_VERSION_LABEL = 'v7.8.2';
const CURRENT_FEATURES_VERSION = '7.8.0';
const SYSTEM_VERSION = 'v7.8.2';
const SYSTEM_AUTHOR = 'المهندس أسامة خليل هاشم';
const LAST_SEEN_VERSION_KEY = 'interactive_edu_last_seen_version';
const DISMISSED_UPDATE_KEY = 'interactive_edu_dismissed_update';
const LS_PREFIX = 'interactive_edu_';

// فحص بيئة التشغيل
const IS_LOCAL_SERVER = (
  window.location.protocol === 'http:' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
);

// سجل البيانات التعريفية الخفيف للمناهج التسعة المعتمدة (للإقلاع الفوري والتحميل الكسول)
const BUILTIN_CURRICULA_META = [
  {
    id: 3,
    name: 'اللغة الإنجليزية - الثاني متوسط (English for Iraq)',
    subject: 'English',
    grade: 'الثاني متوسط',
    status: 'approved',
    image_folder: '',
    description: 'المنهج الرسمي المعتمد لوزارة التربية متضمناً كافة الوحدات والقصص والقواعد والنصوص مع القراءة الصوتية.',
    scripts: ['curriculum_data.js'],
    diagramsScript: 'curriculum_diagrams_english.js',
    diagramsGlobalKey: 'ENGLISH_DIAGRAMS',
    globalKey: 'CURRICULUM_DATA',
    metaChaptersCount: 10,
    metaLessonsCount: 84,
    metaRulesCount: 43
  },
  {
    id: 4,
    name: 'اللغة العربية (الجزء الأول) - الثاني متوسط',
    subject: 'اللغة العربية',
    grade: 'الثاني متوسط',
    status: 'approved',
    image_folder: 'arabic_p1',
    description: 'المنهج الرسمي المعتمد لكتاب اللغة العربية (الجزء الأول): المطالعة والنصوص القرآنية والأدبية، قواعد اللغة العربية، الإملاء، والخط والتعبير مع القراءة الصوتية وعارض الصفحات الأصلية.',
    scripts: ['curriculum_data_arabic.js'],
    diagramsScript: 'curriculum_diagrams_arabic.js',
    diagramsGlobalKey: 'ARABIC_DIAGRAMS',
    globalKey: 'ARABIC_CURRICULUM_P1',
    metaChaptersCount: 10,
    metaLessonsCount: 40,
    metaRulesCount: 18
  },
  {
    id: 5,
    name: 'اللغة العربية (الجزء الثاني) - الثاني متوسط',
    subject: 'اللغة العربية',
    grade: 'الثاني متوسط',
    status: 'approved',
    image_folder: 'arabic_p2',
    description: 'المنهج الرسمي المعتمد لكتاب اللغة العربية (الجزء الثاني): نصوص الفداء والإحسان والربيع وإرادة الحياة، وقواعد النداء والاستفهام والمضارع والمثنى والجموع والمقصور والمنقوص والممدود والممنوع من الصرف.',
    scripts: ['curriculum_data_arabic.js'],
    diagramsScript: 'curriculum_diagrams_arabic.js',
    diagramsGlobalKey: 'ARABIC_DIAGRAMS',
    globalKey: 'ARABIC_CURRICULUM_P2',
    metaChaptersCount: 10,
    metaLessonsCount: 40,
    metaRulesCount: 0
  },
  {
    id: 6,
    name: 'التربية الإسلامية - الثاني متوسط',
    subject: 'التربية الإسلامية',
    grade: 'الثاني متوسط',
    status: 'approved',
    image_folder: 'islamic',
    description: 'المنهج الرسمي المعتمد لوزارة التربية العراقية لكتاب التربية الإسلامية: أحكام التلاوة والمد العارض للسكون، السور الكريمة (النبأ، القيامة، المزمل، الجمعة، والصف)، الأحاديث النبوية، العقيدة والمعجزات، فقه الصلاة والجماعة والليل والآيات والصوم والسجود، السيرة النبوية والتراجم، ومكارم الأخلاق والتهذيب.',
    scripts: ['curriculum_data_islamic.js'],
    diagramsScript: 'curriculum_diagrams_islamic.js',
    diagramsGlobalKey: 'ISLAMIC_DIAGRAMS',
    globalKey: 'ISLAMIC_CURRICULUM',
    metaChaptersCount: 6,
    metaLessonsCount: 31,
    metaRulesCount: 15
  },
  {
    id: 7,
    name: 'الفيزياء - الثاني متوسط',
    subject: 'الفيزياء',
    grade: 'الثاني متوسط',
    status: 'approved',
    image_folder: 'physics',
    description: 'المنهج الرسمي المعتمد لوزارة التربية العراقية لكتاب الفيزياء: الحركة والقوة، قوانين الحركة لنيوتن والجاذبية، الشغل والقدرة والطاقة، الآلات البسيطة والعتلات، الحركة الموجية والصوت، والضوء والمرايا والعدسات مع القراءة الصوتية وعارض الصفحات الأصلية.',
    scripts: ['curriculum_data_physics.js'],
    diagramsScript: 'curriculum_diagrams_physics.js',
    globalKey: 'PHYSICS_CURRICULUM',
    diagramsGlobalKey: 'PHYSICS_DIAGRAMS',
    metaChaptersCount: 6,
    metaLessonsCount: 20,
    metaRulesCount: 18
  },
  {
    id: 8,
    name: 'الرياضيات - الثاني متوسط',
    subject: 'الرياضيات',
    grade: 'الثاني متوسط',
    status: 'approved',
    image_folder: 'math',
    description: 'المنهج الرسمي المعتمد لوزارة التربية العراقية لكتاب الرياضيات الموحد (7 فصول كاملة • 196 صفحة أصلية): الأعداد النسبية، الأعداد الحقيقية، الحدوديات والمقادير الجبرية، المعادلات والمتباينات، الهندسة والقياس، الهندسة الإحداثية، والإحصاء والاحتمالات مع 17 لوحة هندسية وبيانية SVG وبنك القوانين والنظريات ونماذج الامتحانات والحلول النموذجية الشاملة.',
    scripts: ['curriculum_data_math.js'],
    diagramsScript: 'curriculum_diagrams_math.js',
    globalKey: 'MATH_CURRICULUM',
    diagramsGlobalKey: 'MATH_DIAGRAMS',
    metaChaptersCount: 7,
    metaLessonsCount: 51,
    metaRulesCount: 22
  },
  {
    id: 9,
    name: 'الاجتماعيات - الثاني متوسط',
    subject: 'الاجتماعيات',
    grade: 'الثاني متوسط',
    status: 'approved',
    image_folder: 'social',
    description: 'المنهج الرسمي المعتمد لوزارة التربية العراقية لكتاب الاجتماعيات (الباب الأول: جغرافية العالم العربي وتضاريسه ومناخه وموارده وسكانه ونشاطه الاقتصادي، والباب الثاني: تاريخ العالم العربي وشبه الجزيرة ومكة المكرمة والسيرة النبوية الشريفة في مكة والمدينة) مع ربط كافة صفحات المحتوى (4–139) و 71 بطاقة تمارين و 164 سؤالاً محلولاً والقراءة الصوتية.',
    scripts: ['curriculum_data_social.js'],
    diagramsScript: 'curriculum_diagrams_social.js',
    diagramsGlobalKey: 'SOCIAL_DIAGRAMS',
    globalKey: 'SOCIAL_CURRICULUM',
    metaChaptersCount: 6,
    metaLessonsCount: 39,
    metaRulesCount: 13
  },
  {
    id: 10,
    name: 'الكيمياء - الثاني متوسط',
    subject: 'الكيمياء',
    grade: 'الثاني متوسط',
    status: 'approved',
    image_folder: 'chemistry',
    description: 'المنهج الرسمي المعتمد لوزارة التربية العراقية لكتاب الكيمياء: العناصر والترابط الكيميائي، المركبات الأيونية والتساهمية وقوى الترابط، الصيغ والتفاعلات الكيميائية وموازنة المعادلات، المحاليل والذوبان وطرائق الفصل، الحوامض والقواعد، والدلائل ومقياس الرقم الهيدروجيني والأملاح مع الرسوم التوضيحية المتجهية وعارض الصفحات الأصلية والحلول النموذجية الشاملة.',
    scripts: ['curriculum_data_chemistry.js'],
    diagramsScript: 'curriculum_diagrams_chemistry.js',
    globalKey: 'CHEMISTRY_CURRICULUM',
    diagramsGlobalKey: 'CHEMISTRY_DIAGRAMS',
    metaChaptersCount: 6,
    metaLessonsCount: 21,
    metaRulesCount: 24
  },
  {
    id: 11,
    name: 'علم الأحياء - الثاني متوسط',
    subject: 'علم الأحياء',
    grade: 'الثاني متوسط',
    status: 'approved',
    image_folder: 'biology',
    description: 'المنهج الرسمي المعتمد لوزارة التربية العراقية لكتاب علم الأحياء: علم التصنيف وممالك الكائنات الحية الخمس، الكائنات الحية البسيطة (الطليعيات والفطريات والأشنات)، مملكة النباتات (الحزازيات والسرخسيات والبذرية)، مملكة الحيوانات (اللافقريات والفقريات)، والبيئة ومكوناتها وتوازنها ودورات العناصر في الطبيعة مع الرسوم التوضيحية المتجهية وعارض الصفحات الأصلية والحلول النموذجية الشاملة.',
    scripts: ['curriculum_data_biology.js'],
    diagramsScript: 'curriculum_diagrams_biology.js',
    globalKey: 'BIOLOGY_CURRICULUM',
    diagramsGlobalKey: 'BIOLOGY_DIAGRAMS',
    metaChaptersCount: 7,
    metaLessonsCount: 21,
    metaRulesCount: 28
  }
];

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeForAttribute(str) {
  return (str || '').replace(/"/g, '&quot;').replace(/`/g, '\\`').replace(/\n/g, ' ');
}

function lsGet(name, legacyKey = null) {
  const v = localStorage.getItem(LS_PREFIX + name);
  if (v !== null) return v;
  if (legacyKey) {
    const oldVal = localStorage.getItem(legacyKey);
    if (oldVal !== null) {
      localStorage.setItem(LS_PREFIX + name, oldVal);
      localStorage.removeItem(legacyKey);
      return oldVal;
    }
  }
  return null;
}

function lsSet(name, val) {
  localStorage.setItem(LS_PREFIX + name, String(val));
}

// التحقق مما إذا كان المنهج الحالي هو منهج اللغة الإنجليزية حصراً (المؤهل للقراءة الصوتية)
function isEnglishCurriculum(currId) {
  const id = Number(currId !== undefined ? currId : (window.appData ? appData.currentCurriculumId : 3));
  return id === 3;
}

// التحقق مما إذا كان المنهج من المواد العلمية أو الرياضية التي تتضمن صيغاً كيميائية أو أيونات أو معادلات (فيزياء، رياضيات، كيمياء، أحياء)
function isScientificFormulaCurriculum(currId) {
  const id = Number(currId !== undefined ? currId : (window.appData ? appData.currentCurriculumId : 3));
  return id === 7 || id === 8 || id === 10 || id === 11;
}

// دالة مساعدة لتنظيف وتطبيع النص العربي للبحث الذكي
function normalizeArabicSearchText(txt) {
  if (!txt) return '';
  return String(txt)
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

// مطابقة ذكية تدعم الكلمات المتعددة والتطبيع العربي الكامل
function matchesNormalizedQuery(haystack, query) {
  const normQ = normalizeArabicSearchText(query);
  if (!normQ) return true;
  const normH = normalizeArabicSearchText(haystack);
  if (!normH) return false;
  const tokens = normQ.split(' ').filter(Boolean);
  return tokens.every(tok => normH.includes(tok));
}

// دالة تهيئة وتنسيق الرموز والمعادلات الرياضية والفيزيائية ومنع أي تشوه في نصوص RTL
function formatPhysicsMath(text, options = {}) {
  if (!text || typeof text !== 'string') return text || '';
  text = text.replace(/\u20d7/g, '');

  function cleanFormula(s, isBlock) {
    if (!s) return '';
    let str = s.trim();
    for (let i = 0; i < 5; i++) {
      if (!str.includes('text{')) break;
      str = str.replace(/\\?text\{([^{}]+)\}/g, '$1');
    }
    for (let i = 0; i < 5; i++) {
      if (!str.includes('sqrt{')) break;
      str = str.replace(/\\?sqrt\{([^{}]+)\}/g, '√($1)');
    }
    for (let i = 0; i < 5; i++) {
      if (!str.includes('frac{')) break;
      str = str.replace(/\\?frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1 / $2)');
    }
    str = str.replace(/\\times/g, '×').replace(/\btimes\b/g, '×');
    str = str.replace(/\\cdot/g, '·').replace(/\bcdot\b/g, '·');
    str = str.replace(/\\approx/g, '≈').replace(/\bapprox\b/g, '≈');
    str = str.replace(/\\Rightarrow/g, ' ⇐ ').replace(/\bRightarrow\b/g, ' ⇐ ');
    str = str.replace(/\\mu\s*s/g, 'μs').replace(/\bmu\s*s\b/g, 'μs');
    str = str.replace(/\\mu/g, 'μ').replace(/\bmu\b/g, 'μ');
    str = str.replace(/\\theta/g, 'θ').replace(/\btheta\b/g, 'θ');
    str = str.replace(/\\eta/g, 'η').replace(/\beta\b/g, 'η');
    str = str.replace(/\\%/g, '%');
    str = str.replace(/\^\\circ/g, '°').replace(/\^circ/g, '°');
    str = str.replace(/\^{12}/g, '¹²').replace(/\^{-15}/g, '⁻¹⁵').replace(/\^{-12}/g, '⁻¹²').replace(/\^{-9}/g, '⁻⁹').replace(/\^{-6}/g, '⁻⁶').replace(/\^{-3}/g, '⁻³').replace(/\^{-2}/g, '⁻²');
    str = str.replace(/\^{9}/g, '⁹').replace(/\^{8}/g, '⁸').replace(/\^{6}/g, '⁶').replace(/\^{3}/g, '³').replace(/\^{2}/g, '²');
    str = str.replace(/\^12/g, '¹²').replace(/\^-15/g, '⁻¹⁵').replace(/\^-12/g, '⁻¹²').replace(/\^-9/g, '⁻⁹').replace(/\^-6/g, '⁻⁶').replace(/\^-3/g, '⁻³').replace(/\^-2/g, '⁻²');
    str = str.replace(/\^9/g, '⁹').replace(/\^8/g, '⁸').replace(/\^6/g, '⁶').replace(/\^3/g, '³').replace(/\^2/g, '²').replace(/\^1/g, '¹').replace(/\^0/g, '⁰');
    str = str.replace(/_1/g, '₁').replace(/_2/g, '₂').replace(/_3/g, '₃').replace(/_4/g, '₄');
    str = str.replace(/_f/g, '<sub>f</sub>').replace(/_i/g, '<sub>i</sub>').replace(/_R/g, '<sub>R</sub>');
    str = str.replace(/\\/g, '');
    str = str.replace(/\s+/g, ' ').trim();
    if (isBlock) {
      return `<div dir='ltr' class='phy-math-block'>${str}</div>`;
    }
    return `<span dir='ltr' class='phy-formula'>${str}</span>`;
  }

  text = text.replace(/\$\$([^\$]+)\$\$/g, (m, inner) => cleanFormula(inner, true));
  text = text.replace(/\$([^\$]+)\$/g, (m, inner) => cleanFormula(inner, false));

  if (options && options.skipInline) return text;
  return isolateInlineMathHTML(text);
}

// عزل التعابير والجذور والمعادلات الرياضية المضمنة داخل النصوص العربية باتجاه LTR معزول
function isolateInlineMathHTML(htmlText) {
  if (!htmlText || typeof htmlText !== 'string') return htmlText || '';

  const MARK_OPEN = '\uE001';
  const MARK_CLOSE = '\uE002';

  function stripTrailingPunct(s) {
    while (s.length > 0) {
      if (/(?:[=<>≤≥≈±×÷+−\-]\s*)(?:\.{3,}|_{3,})$/.test(s)) break;
      if (/[ \t.,:!?'"—–•●▪◆،؛؟]$/.test(s)) {
        if (s.endsWith(';') && /&(?:[A-Za-z]+|#\d+|#x[0-9A-Fa-f]+);$/.test(s)) break;
        s = s.slice(0, -1);
      } else {
        break;
      }
    }
    return s;
  }

  function splitAtUnmatchedParens(seg) {
    const parts = [];
    let start = 0;
    let bal = 0;
    let lastOpenAtBal0 = -1;
    for (let i = 0; i < seg.length; i++) {
      const ch = seg[i];
      if (ch === '(') {
        if (bal === 0) lastOpenAtBal0 = i;
        bal++;
      } else if (ch === ')') {
        if (bal === 0) {
          parts.push(seg.slice(start, i + 1));
          start = i + 1;
          lastOpenAtBal0 = -1;
        } else {
          bal--;
          if (bal === 0) lastOpenAtBal0 = -1;
        }
      }
    }
    let tail = seg.slice(start);
    if (bal > 0 && lastOpenAtBal0 >= start) {
      const rel = lastOpenAtBal0 - start;
      if (rel > 0) {
        parts.push(tail.slice(0, rel));
        tail = tail.slice(rel);
      }
    }
    if (tail) parts.push(tail);
    return parts;
  }

  function trimMathRun(raw, atLineStart, hasArabicBefore, hasArabicAfter) {
    let s = raw;
    s = s.replace(/^[ \t.,:;!?'"—–•●▪◆،؛؟]+/, '');
    s = s.replace(/^\d+[).:]\s+/, '');
    if (atLineStart) s = s.replace(/^-\s+/, '');
    s = s.replace(/^[ \t.,:;!?'"—–•●▪◆،؛؟]+/, '');
    s = stripTrailingPunct(s);

    if (hasArabicBefore) {
      s = s.replace(/^(?:[=×÷·→←➔⇒⇐↔⇌|][ \t]+|[+-][ \t]+)+/, '');
      s = s.replace(/^[ \t.,:;!?'"—–•●▪◆،؛؟]+/, '');
    }
    if (hasArabicAfter) {
      s = s.replace(/(?:[ \t]+[=+×÷·→←➔⇒⇐↔⇌|-]|[ \t]*[→←➔⇒⇐↔⇌])+$/, '');
      s = stripTrailingPunct(s);
    }

    let changed = true;
    while (changed && s.length > 0) {
      changed = false;
      const pairs = [['(', ')'], ['[', ']'], ['{', '}']];
      for (const [open, close] of pairs) {
        let bal = 0;
        for (const ch of s) {
          if (ch === open) bal++;
          else if (ch === close) bal--;
        }
        const isHalfOpen = (open === '[' && close === ']' && s.startsWith('[') && s.endsWith(')')) ||
                           (open === '(' && close === ')' && s.startsWith('(') && s.endsWith(']'));
        if (bal > 0) {
          if (s.endsWith(open)) {
            s = stripTrailingPunct(s.slice(0, -1));
            changed = true;
            break;
          }
          if (s.startsWith(open) && !isHalfOpen) {
            s = s.slice(1).replace(/^[ \t.,:;!?'"—–]+/, '');
            changed = true;
            break;
          }
        } else if (bal < 0) {
          if (s.startsWith(close)) {
            s = s.slice(1).replace(/^[ \t.,:;!?'"—–]+/, '');
            changed = true;
            break;
          }
          if (s.endsWith(close) && !isHalfOpen) {
            s = stripTrailingPunct(s.slice(0, -1));
            changed = true;
            break;
          }
        }
      }
      if (!changed && hasArabicBefore) {
        const next = s.replace(/^(?:[=×÷·→←➔⇒⇐↔⇌|][ \t]+|[+-][ \t]+)+/, '');
        if (next !== s) { s = next; changed = true; }
      }
      if (!changed && hasArabicAfter) {
        const next = stripTrailingPunct(s.replace(/(?:[ \t]+[=+×÷·→←➔⇒⇐↔⇌|-]|[ \t]*[→←➔⇒⇐↔⇌])+$/, ''));
        if (next !== s) { s = next; changed = true; }
      }
    }
    s = s.replace(/^[ \t.,:;!?'"—–•●▪◆،؛؟]+/, '');
    s = stripTrailingPunct(s);
    return s;
  }

  function isMathSpan(s) {
    const clean = s.replace(/[\uE001\uE002]/g, '');
    if (!clean) return false;
    if (!/[A-Za-z0-9⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉\u1D2C-\u1D6AⁿⁱπθλμηµδΔ∞∅√∛∜¼½¾⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/.test(clean)) return false;
    if (/[√∛∜⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾₀₁₂₃₄₅₆₇₈₉\u1D2C-\u1D6Aⁿⁱ¼½¾⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞⁄±×÷·=≠≈≡≤≥<>≪≫^∈∉⊂⊃⊆⊇∪∩∅∞Δπθλμηµδ∠°′″⇒⇐→➔↔⇌↑↓⊥\u0304]/.test(clean)) return true;
    if (/\|[^|\s](?:[^|]*[^|\s])?\|/.test(clean)) return true;
    if (/&(?:lt|gt);/.test(clean)) return true;
    if (/(?:^|[\s(\[{,])[+-]\d/.test(clean)) return true;
    if (/\(\s*\d+[+-]\s*\)/.test(clean)) return true;
    if (/[A-Za-z0-9)]\s*\/\s*[A-Za-z0-9(]/.test(clean)) return true;
    if (/[(\[{]\s*[-+A-Za-z0-9.]+\s*,\s*[-+A-Za-z0-9.]+/.test(clean)) return true;
    if (/(?:\d[A-Za-z]|[A-Za-z]\d|\b[A-Za-z]\b\s*[+-]\s*\b[A-Za-z0-9]\b)/.test(clean)) return true;
    if (/\b[A-Z][a-z]?(?:[A-Z][a-z]?)*\s*\+\s*[A-Z][a-z]?(?:[A-Z][a-z]?)*\b/.test(clean)) return true;
    if (/[A-Za-z\u1D2C-\u1D6A]_[A-Za-z0-9]/.test(clean)) return true;
    if (/(?:^|[\s(\[{,])[+-][A-Za-z](?:\b|$)/.test(clean)) return true;
    return false;
  }

  function isolatePlainSegment(seg) {
    if (!seg) return '';
    // حماية وسوم <mark class="search-hit"> أثناء العزل حتى لا ينكسر التظليل داخل المعادلات
    const hadMarks = seg.includes('<mark');
    let work = hadMarks
      ? seg.replace(/<mark class="search-hit">/g, MARK_OPEN).replace(/<\/mark>/g, MARK_CLOSE)
      : seg;

    const lines = work.split(/(\r?\n)/);
    const out = lines.map((part, idx) => {
      if (idx % 2 === 1) return part;
      const lineHasArabic = /[\u0600-\u06FF]/.test(part);
      return part.replace(/[^\u0600-\u06FF\u060C\u061B\u061F]+/g, (match, offset) => {
        const hasArabicBefore = offset > 0 && /[\u0600-\u06FF]/.test(part[offset - 1]);
        const endIdx = offset + match.length;
        const hasArabicAfter = endIdx < part.length && /[\u0600-\u06FF]/.test(part[endIdx]);

        const pipeChunks = lineHasArabic ? match.split(/([ \t]+\|[ \t]+)/) : [match];
        return pipeChunks.map((chunk, pIdx) => {
          if (lineHasArabic && pIdx % 2 === 1) return chunk;
          const chunkBeforeArabic = hasArabicBefore && pIdx === 0;
          const chunkAfterArabic = hasArabicAfter && pIdx === pipeChunks.length - 1;
          const subParts = splitAtUnmatchedParens(chunk);
          return subParts.map((sub, sIdx) => {
            const subBeforeArabic = (chunkBeforeArabic && sIdx === 0) || (chunkBeforeArabic && sIdx > 0 && /\)\s*$/.test(subParts[sIdx - 1]));
            const subAfterArabic = (chunkAfterArabic && sIdx === subParts.length - 1) || (chunkAfterArabic && sIdx < subParts.length - 1 && /^\s*\(/.test(subParts[sIdx + 1]));
            const trimmed = trimMathRun(sub, offset === 0 && pIdx === 0 && sIdx === 0, subBeforeArabic, subAfterArabic);
            if (!isMathSpan(trimmed)) return sub;
            const pos = sub.indexOf(trimmed);
            const prefix = sub.slice(0, pos);
            const suffix = sub.slice(pos + trimmed.length);
            return `${prefix}<span dir="ltr" class="math-ltr">${trimmed}</span>${suffix}`;
          }).join('');
        }).join('');
      });
    }).join('');

    return hadMarks
      ? out.replace(/\uE001/g, '<mark class="search-hit">').replace(/\uE002/g, '</mark>')
      : out;
  }

  // تجنب المساس بالكتل المعزولة مسبقاً أو وسوم HTML (باستثناء <mark class="search-hit"> و <code>)
  const tokenRe = /(<(?:span|div)\b[^>]*\bdir\s*=\s*['"]ltr['"][^>]*>[\s\S]*?<\/(?:span|div)>|<code\b[^>]*>[\s\S]*?<\/code>|<(?!\/?mark\b)(?:\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^>]*)?|!--[\s\S]*?--)>)/gi;
  let result = '';
  let lastIndex = 0;
  for (const m of htmlText.matchAll(tokenRe)) {
    const start = m.index || 0;
    if (start > lastIndex) {
      result += isolatePlainSegment(htmlText.slice(lastIndex, start));
    }
    const tagBlock = m[0];
    if (/^<code\b/i.test(tagBlock) && !/\bdir\s*=/i.test(tagBlock) && !/[\u0600-\u06FF]/.test(tagBlock)) {
      result += tagBlock.replace(/^<code\b/i, '<code dir="ltr" class="math-ltr-code"');
    } else {
      result += tagBlock;
    }
    lastIndex = start + tagBlock.length;
  }
  if (lastIndex < htmlText.length) {
    result += isolatePlainSegment(htmlText.slice(lastIndex));
  }
  return result;
}

// =========================================================================
// دوال البحث الدقيق عن صفحات الكتب (الطالب / النشاط) وتمييز كلمات الحل النموذجي
// =========================================================================

function normalizeDigitsForSearch(str) {
  return String(str || '')
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06F0));
}

function parseBookPageSearchQuery(rawQuery, currId = null, preferredBookType = 'all') {
  const q = normalizeDigitsForSearch(rawQuery)
    .replace(/\s+/g, ' ')
    .trim();
  if (!q) return null;

  const isEn = currId === null || Number(currId) === 3;
  const fallbackBook = (isEn && (preferredBookType === 'student' || preferredBookType === 'activity'))
    ? preferredBookType
    : 'all';

  const abTok = "(?:ab|activity\\s*book|activity|كتاب\\s*النشاط|كراس\\s*النشاط|كراس|النشاط|نشاط)";
  const sbTok = "(?:sb|student(?:'|’)?s?\\s*book|student\\s*book|student|كتاب\\s*الطالب|الطالب|طالب|المنهجي|منهجي)";
  const pagePrefix = "(?:(?:من\\s*)?(?:ص\\.?|صفح[ةه]|pp?\\.?|page))";

  const patterns = [
    { re: new RegExp(`^${abTok}\\s*(?:[:\\-–./]|\\s)*\\s*(?:${pagePrefix}\\s*)?(\\d{1,3})$`, 'i'), bookType: 'activity', explicitBook: true, explicitPagePrefix: true },
    { re: new RegExp(`^${sbTok}\\s*(?:[:\\-–./]|\\s)*\\s*(?:${pagePrefix}\\s*)?(\\d{1,3})$`, 'i'), bookType: 'student', explicitBook: true, explicitPagePrefix: true },
    { re: new RegExp(`^(?:${pagePrefix}\\s*)?(\\d{1,3})\\s*(?:من\\s*)?${abTok}$`, 'i'), bookType: 'activity', explicitBook: true, explicitPagePrefix: true },
    { re: new RegExp(`^(?:${pagePrefix}\\s*)?(\\d{1,3})\\s*(?:من\\s*)?${sbTok}$`, 'i'), bookType: 'student', explicitBook: true, explicitPagePrefix: true },
    { re: /^(?:ص\.?|صفح[ةه]|pp?\.?|page)\s*(\d{1,3})$/i, bookType: null, explicitBook: false, explicitPagePrefix: true },
    { re: /^(\d{1,3})$/, bookType: null, explicitBook: false, explicitPagePrefix: false }
  ];

  for (const pat of patterns) {
    const m = q.match(pat.re);
    if (!m) continue;
    const pageNum = parseInt(m[1], 10);
    if (!Number.isFinite(pageNum) || pageNum < 1 || pageNum > 300) return null;
    let bookType = pat.bookType || fallbackBook;
    if (currId !== null && Number(currId) !== 3) {
      bookType = 'student';
    }
    return {
      pageNum,
      bookType,
      explicitBook: pat.explicitBook,
      explicitPagePrefix: pat.explicitPagePrefix
    };
  }
  return null;
}

function formatPageRangeBadge(pagesArr) {
  if (!Array.isArray(pagesArr) || pagesArr.length === 0) return '';
  const nums = Array.from(new Set(
    pagesArr
      .map(n => Number(n))
      .filter(n => Number.isInteger(n) && n >= 1)
  )).sort((a, b) => a - b);
  if (nums.length === 0) return '';

  const parts = [];
  let start = nums[0];
  let prev = nums[0];
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === prev + 1) {
      prev = nums[i];
    } else {
      parts.push(start === prev ? `${start}` : `${start}–${prev}`);
      start = nums[i];
      prev = nums[i];
    }
  }
  parts.push(start === prev ? `${start}` : `${start}–${prev}`);
  return parts.join(', ');
}

function extractExercisePages(ex) {
  if (!ex || !ex.num) return [];
  const raw = normalizeDigitsForSearch(ex.num);
  const found = new Set();
  const clauseRe = /(?:pages?|pp\.?|ص\.?|صفح[ةه])\s*([0-9\s,\-–&وand]+)/gi;
  let m;
  while ((m = clauseRe.exec(raw)) !== null) {
    const seg = m[1] || '';
    const rangeRe = /(\d{1,3})\s*[-–]\s*(\d{1,3})/g;
    let rm;
    const segWithoutRanges = seg.replace(rangeRe, (_, aStr, bStr) => {
      const a = parseInt(aStr, 10);
      const b = parseInt(bStr, 10);
      if (a >= 1 && b >= a && b - a <= 15) {
        for (let p = a; p <= b; p++) found.add(p);
      } else {
        if (a >= 1 && a <= 300) found.add(a);
        if (b >= 1 && b <= 300) found.add(b);
      }
      return ' ';
    });
    const singleRe = /\b(\d{1,3})\b/g;
    let sm;
    while ((sm = singleRe.exec(segWithoutRanges)) !== null) {
      const n = parseInt(sm[1], 10);
      if (n >= 1 && n <= 300) found.add(n);
    }
  }
  return Array.from(found).sort((a, b) => a - b);
}

function formatHighlightedExerciseAnswer(rawQuestion, rawAnswer, meta = {}) {
  const ansStr = String(rawAnswer ?? '');
  if (!ansStr) return '';

  const useMath = Boolean(meta.useMathFmt) && typeof formatPhysicsMath === 'function';
  const applyMathOutsideMarks = (html) => {
    if (!useMath) return html;
    return String(html).split(/(<mark\b[^>]*>[\s\S]*?<\/mark>)/gi).map(seg => {
      if (!seg) return '';
      const markM = seg.match(/^<mark\b([^>]*)>([\s\S]*?)<\/mark>$/i);
      if (markM) {
        return `<mark${markM[1]}>${formatPhysicsMath(markM[2])}</mark>`;
      }
      return formatPhysicsMath(seg);
    }).join('');
  };

  // إذا كان الجواب يحتوي مسبقاً على وسوم HTML منسقة يدوياً فلا نعبث به
  if (/<[a-z][^>]*>/i.test(ansStr)) {
    return useMath ? formatPhysicsMath(ansStr) : ansStr;
  }

  const qStr = String(rawQuestion ?? '');
  const titleCombined = `${meta.exerciseTitle || ''} ${meta.exerciseTitleAr || ''}`;
  const isExcludedTitle = /\b(order|jumbled|punctuation|punctuate)\b|رتب\s*الكلمات|علامات\s*الترقيم|التنقيط/i.test(titleCombined);

  const hasBlank = /_{2,}|\.{3,}|…|\(\s*\)|\[\s*\]/.test(qStr);
  const hasInlineChoice = /\([^()]*[a-zA-Z\u0621-\u064A][^()]*\s*[/|]\s*[^()]*[a-zA-Z\u0621-\u064A][^()]*\)|\[[^\[\]]*[a-zA-Z\u0621-\u064A][^\[\]]*\s*[/|]\s*[^\[\]]*[a-zA-Z\u0621-\u064A][^\[\]]*\]/.test(qStr);
  const hasOptions = Array.isArray(meta.options) && meta.options.length > 0;
  const hasWordsBox = Array.isArray(meta.wordsBox) && meta.wordsBox.length > 0;
  const isFillChoiceTitle = /\b(complete|fill|blank|gap|choose|circle|correct\s+the)\b|أكمل|املأ|فراغ|اختر|المكان\s*الخالي|صحح\s*الأخطاء|صحح\s*الخطأ/i.test(titleCombined);

  const hasValidBracketFills = (str) => {
    const matches = String(str || '').match(/\[([^\[\]]+)\]/g);
    if (!matches) return false;
    return matches.some(tok => {
      const inner = tok.slice(1, -1).trim();
      return Boolean(inner) && !/^[✓✗✔✘xX•\s]+$/.test(inner);
    });
  };

  if (isExcludedTitle && !hasValidBracketFills(ansStr)) {
    return applyMathOutsideMarks(escapeHtml(ansStr));
  }
  if (!hasBlank && !hasInlineChoice && !hasOptions && !hasWordsBox && !isFillChoiceTitle) {
    return applyMathOutsideMarks(escapeHtml(ansStr));
  }

  const isEn = Boolean(meta.isEnglish);
  const wrapMark = (txt) => `<mark class="ans-blank-highlight">${escapeHtml(txt)}</mark>`;

  const replaceBracketFills = (text) => {
    let changed = false;
    let out = '';
    let last = 0;
    const re = /\[([^\[\]]+)\]/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const inner = m[1];
      const trimmed = inner.trim();
      if (!trimmed || /^[✓✗✔✘xX•\s]+$/.test(trimmed)) continue;
      out += escapeHtml(text.slice(last, m.index));
      out += wrapMark(inner);
      last = m.index + m[0].length;
      changed = true;
    }
    out += escapeHtml(text.slice(last));
    return { html: out, changed };
  };

  const normWord = (w, arabicMode) => {
    let s = String(w || '')
      .replace(/\^[a-z0-9]+/gi, '')
      .replace(/^["'«“‘(\[]+|["'»”’).,;:!?؟،؛\]]+$/g, '');
    if (!s) return '';
    return arabicMode ? normalizeArabicSearchText(s) : s.toLowerCase();
  };

  const tokenizeQuestion = (qText, arabicMode) => {
    let cleaned = String(qText || '')
      .replace(/^[a-z0-9٠-٩]+\s*[).\-–:]\s+/i, '')
      .replace(/\b(?:example|prompts?|correction)\s*:\s*/gi, ' ')
      .replace(/_{2,}(?:\s*\([a-z0-9]+\))?(?:\^[a-z0-9]+)?/gi, ' ')
      .replace(/\.{3,}|…/g, ' ')
      .replace(/\([^()]*[/|][^()]*\)|\[[^\[\]]*[/|][^\[\]]*\]/g, ' ')
      .replace(/\(\s*(?:not\s+)?[a-z']{1,25}(?:\s*,\s*[a-z']{1,25})*\s*\)(?=\s|$|[.,!?])/gi, ' ');
    const rawParts = cleaned.split(/\s+/).filter(Boolean);
    const toks = [];
    for (const part of rawParts) {
      const n = normWord(part, arabicMode);
      if (n) toks.push(n);
    }
    return toks;
  };

  const tokenizeAnswer = (aText, arabicMode) => {
    const tokens = [];
    const re = /\S+/g;
    let m;
    while ((m = re.exec(aText)) !== null) {
      const raw = m[0];
      const norm = normWord(raw, arabicMode);
      tokens.push({
        raw,
        norm,
        start: m.index,
        end: m.index + raw.length,
        hasCaretTag: /\^[a-z0-9]+/i.test(raw)
      });
    }
    return tokens;
  };

  const highlightSentenceAgainstQuestion = (qLine, aLine) => {
    const cleanA = String(aLine || '');
    if (!cleanA.trim()) return { html: escapeHtml(cleanA), changed: false };

    if ((hasBlank || hasInlineChoice || isFillChoiceTitle) && hasValidBracketFills(cleanA)) {
      return replaceBracketFills(cleanA);
    }

    // فصل التذييل أو الشرح العربي في نهاية الجملة الإنجليزية حتى لا يتشوه أو يتظلل
    let mainPart = cleanA;
    let trailingPart = '';
    if (isEn) {
      const nlMatch = mainPart.match(/^([\s\S]+?)(\n+[\u0600-\u06FF][\s\S]*)$/);
      if (nlMatch) {
        mainPart = nlMatch[1];
        trailingPart = nlMatch[2] + trailingPart;
      }
      const trailParenM = mainPart.match(/^([\s\S]+?)(\s*(?:[—–\-]|➔|→)?\s*\([^()]*[\u0600-\u06FF][^()]*\)[.!]?)$/);
      if (trailParenM && /[a-zA-Z]/.test(trailParenM[1])) {
        mainPart = trailParenM[1];
        trailingPart = trailParenM[2] + trailingPart;
      }
    }
    // حفظ البادئة التوضيحية أو رقم الفرع في بداية السطر
    let prefixPart = '';
    const prefixM = mainPart.match(/^((?:(?:Correction|Model answer|الحل النموذجي(?:\s*المعتمد)?)\s*:\s*)|(?:[a-z0-9٠-٩]+\s*[).\-–]\s+)|(?:[AB]\s*:\s+))/i);
    if (prefixM) {
      prefixPart = prefixM[1];
      mainPart = mainPart.slice(prefixPart.length);
    }

    if (!isEn) {
      // في النصوص العربية: إذا كان الجواب عبارة عن كلمة/عبارة قصيرة يتبعها تعليل بين قوسين، نُبرز الكلمة المختارة ونُبقي التعليل دون تظليل
      const arShortParenM = mainPart.match(/^([^\n()]{1,45}?)\s*(\([^()]{3,}\)[.،!]?)$/);
      if (arShortParenM && (hasBlank || hasInlineChoice || hasOptions || isFillChoiceTitle)) {
        const chosenWords = arShortParenM[1].trim().split(/\s+/).length;
        if (chosenWords <= 4) {
          return {
            html: escapeHtml(prefixPart) + wrapMark(arShortParenM[1].trim()) + ' ' + escapeHtml(arShortParenM[2]),
            changed: true
          };
        }
      }
    }

    const arabicMode = /[\u0600-\u06FF]/.test(mainPart) && !isEn;
    const qToks = tokenizeQuestion(qLine, arabicMode);
    const aToks = tokenizeAnswer(mainPart, arabicMode);

    if (qToks.length === 0 || aToks.length === 0) {
      return { html: escapeHtml(cleanA), changed: false };
    }

    // مصفوفة أطول تسلسل مشترك (LCS) لمطابقة كلمات السؤال الأصلية مع الجملة المعاد كتابتها
    const n = qToks.length;
    const mLen = aToks.length;
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(mLen + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = mLen - 1; j >= 0; j--) {
        if (qToks[i] && qToks[i] === aToks[j].norm) {
          dp[i][j] = dp[i + 1][j + 1] + 1;
        } else {
          dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
        }
      }
    }

    const matchedA = new Uint8Array(mLen);
    let i = 0;
    let j = 0;
    let lcsCount = 0;
    while (i < n && j < mLen) {
      if (qToks[i] && qToks[i] === aToks[j].norm) {
        matchedA[j] = 1;
        lcsCount++;
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        i++;
      } else {
        j++;
      }
    }

    // بالنسبة للعلامات الصريحة مثل ^d / ^e نضمن عدّ الكلمة الموسومة ككلمة مُضافة
    for (let k = 0; k < mLen; k++) {
      if (aToks[k].hasCaretTag) matchedA[k] = 0;
    }

    const changedIndices = [];
    for (let k = 0; k < mLen; k++) {
      if (!matchedA[k] && aToks[k].norm) changedIndices.push(k);
    }

    const minLcs = (qToks.length <= 2 && hasBlank) ? 1 : 2;
    if (lcsCount < minLcs || changedIndices.length === 0 || (changedIndices.length / mLen) > 0.78) {
      return { html: escapeHtml(cleanA), changed: false };
    }

    // تجميع التتابعات المتصلة من الكلمات المضافة/المختارة
    const spans = [];
    let runStartIdx = -1;
    let runEndIdx = -1;
    for (let k = 0; k < mLen; k++) {
      const isAdded = !matchedA[k] && Boolean(aToks[k].norm);
      if (isAdded) {
        if (runStartIdx === -1) runStartIdx = k;
        runEndIdx = k;
      } else if (!matchedA[k] && runStartIdx !== -1 && /^[\-&,]+$/.test(aToks[k].raw)) {
        runEndIdx = k;
      } else if (runStartIdx !== -1) {
        spans.push([aToks[runStartIdx].start, aToks[runEndIdx].end]);
        runStartIdx = -1;
        runEndIdx = -1;
      }
    }
    if (runStartIdx !== -1) {
      spans.push([aToks[runStartIdx].start, aToks[runEndIdx].end]);
    }
    if (spans.length === 0) {
      return { html: escapeHtml(cleanA), changed: false };
    }

    // فصل علامات الترقيم النهائية (. ? ! , :) عن حدود الإبراز عند تطابقها مع بنية الجملة
    const qEndsWithPunct = /[.?!)]["'»”]*\s*$/.test(qLine.trim());
    let bodyOut = '';
    let cursor = 0;
    for (const [sPos, ePos] of spans) {
      if (sPos > cursor) bodyOut += escapeHtml(mainPart.slice(cursor, sPos));
      let seg = mainPart.slice(sPos, ePos);
      let leadPunct = '';
      let trailPunct = '';
      const leadM = seg.match(/^(["'«“‘(\[]+)(.*)$/);
      if (leadM && leadM[2]) {
        leadPunct = leadM[1];
        seg = leadM[2];
      }
      const trailM = seg.match(/^([\s\S]*?)([.,;:!?؟،؛)"'»”\]\^a-z0-9]+)$/i);
      if (trailM && trailM[1]) {
        const suffixOnly = trailM[2];
        // إبقاء علامات ^d/^e خارج التظليل فقط إذا كانت علامة ترقيم خالصة
        if (/^[.,;:!?؟،؛)"'»”\]]+$/.test(suffixOnly) && (qEndsWithPunct || /[.,;:!?؟،؛]$/.test(suffixOnly))) {
          seg = trailM[1];
          trailPunct = suffixOnly;
        } else {
          const caretTail = seg.match(/^([\s\S]*?)(\^[a-z0-9]+[.,;:!?؟،؛]*)$/i);
          if (caretTail && caretTail[1]) {
            seg = caretTail[1];
            trailPunct = caretTail[2];
          }
        }
      }
      bodyOut += escapeHtml(leadPunct) + (seg ? wrapMark(seg) : '') + escapeHtml(trailPunct);
      cursor = ePos;
    }
    if (cursor < mainPart.length) {
      bodyOut += escapeHtml(mainPart.slice(cursor));
    }

    return {
      html: escapeHtml(prefixPart) + bodyOut + escapeHtml(trailingPart),
      changed: true
    };
  };

  // الحالة 1: إجابات بصيغة key -> "Full sentence" أو key ➔ Full sentence (مثل الوحدة 2 و 8)
  const arrowSplitM = ansStr.match(/^([^\n]{1,90}?)\s*(->|➔|→)\s*([\s\S]+)$/);
  if (arrowSplitM) {
    const [, rawKeyPart, arrowSym, rawRight] = arrowSplitM;
    const quotedM = rawRight.match(/^(["'«“])([\s\S]+?)(["'»”])([\s\S]*)$/);
    const renderKeyHtml = (kPart) => kPart.split(/(\s*\/\s*)/).map(part => {
      if (/^\s*\/\s*$/.test(part)) return escapeHtml(part);
      const parenSplit = part.match(/^([\s\S]*?)(\s*\([^()]*\)\s*)$/);
      if (parenSplit && parenSplit[1].trim()) {
        return wrapMark(parenSplit[1].trim()) + escapeHtml(parenSplit[2]);
      }
      return part.trim() ? wrapMark(part.trim()) : escapeHtml(part);
    }).join('');
    if (quotedM) {
      const [, qOpen, quotedSentence, qClose, restTail] = quotedM;
      const sentRes = highlightSentenceAgainstQuestion(qStr, quotedSentence);
      const fullHtml = `${renderKeyHtml(rawKeyPart)} ${escapeHtml(arrowSym)} ${escapeHtml(qOpen)}${sentRes.html}${escapeHtml(qClose)}${escapeHtml(restTail)}`;
      return applyMathOutsideMarks(fullHtml);
    }
    const rightSentRes = highlightSentenceAgainstQuestion(qStr, rawRight);
    if (rightSentRes.changed) {
      const fullHtml = `${renderKeyHtml(rawKeyPart)} ${escapeHtml(arrowSym)} ${rightSentRes.html}`;
      return applyMathOutsideMarks(fullHtml);
    }
  }

  // الحالة 2: إجابات مقطعية مفهرسة a: word | b: word (النص الكامل: '...')
  const labeledFullM = ansStr.match(/^((?:[a-z]\s*:\s*[^|\n]+(?:\s*\|\s*)?)+)\s*(\(النص الكامل:\s*['"«“])([\s\S]+?)(['"»”]\))([\s\S]*)$/i);
  if (labeledFullM) {
    const [, pairsPart, openLabel, fullBody, closeLabel, tail] = labeledFullM;
    const pairsHtml = pairsPart.replace(/([a-z]\s*:\s*)([^|\n]+)/gi, (_, lbl, val) => {
      const trimmedVal = val.trim();
      const spaceTail = val.slice(val.indexOf(trimmedVal) + trimmedVal.length);
      return `${escapeHtml(lbl)}${trimmedVal ? wrapMark(trimmedVal) : ''}${escapeHtml(spaceTail)}`;
    });
    const sentRes = highlightSentenceAgainstQuestion(qStr, fullBody);
    const fullHtml = `${pairsHtml} ${escapeHtml(openLabel)}${sentRes.html}${escapeHtml(closeLabel)}${escapeHtml(tail)}`;
    return applyMathOutsideMarks(fullHtml);
  }

  // الحالة 3: تمارين متعددة الأسطر مرقمة في السؤال والجواب
  const qLines = qStr.split('\n').map(s => s.trim()).filter(Boolean);
  const aLines = ansStr.split('\n').map(s => s.trim()).filter(Boolean);
  if (qLines.length > 1 && aLines.length > 1) {
    const qByNum = new Map();
    qLines.forEach(ql => {
      const nm = ql.match(/^([0-9٠-٩a-z]+)\s*[).\-–]/i);
      if (nm) qByNum.set(normalizeDigitsForSearch(nm[1]).toLowerCase(), ql);
    });
    if (qByNum.size > 0) {
      let anyLineChanged = false;
      const renderedLines = ansStr.split('\n').map(rawLine => {
        const nm = rawLine.trim().match(/^([0-9٠-٩a-z]+)\s*[).\-–]/i);
        const key = nm ? normalizeDigitsForSearch(nm[1]).toLowerCase() : null;
        const matchedQ = (key && qByNum.get(key)) || qStr;
        const res = highlightSentenceAgainstQuestion(matchedQ, rawLine);
        if (res.changed) anyLineChanged = true;
        return res.html;
      });
      if (anyLineChanged) {
        return applyMathOutsideMarks(renderedLines.join('\n'));
      }
    }
  }

  // الحالة 4: مواءمة الجملة الواحدة أو النص المعاد كتابته
  const singleRes = highlightSentenceAgainstQuestion(qStr, ansStr);
  if (singleRes.changed) {
    return applyMathOutsideMarks(singleRes.html);
  }

  // الحالة 5: إبراز الخيار المطابق عند وجود قائمة خيارات (options)
  if (hasOptions) {
    const ansLines = ansStr.split('\n');
    const firstLine = ansLines[0] || '';
    const candidates = [];
    meta.options.forEach(opt => {
      const rawOpt = String(opt || '').trim();
      if (!rawOpt) return;
      candidates.push(rawOpt);
      const stripped = rawOpt.replace(/^(?:[أ-يa-z0-9]{1,3}\s*[–\-.)]\s*)/i, '').trim();
      if (stripped && stripped !== rawOpt) candidates.push(stripped);
    });
    candidates.sort((a, b) => b.length - a.length);
    for (const cand of candidates) {
      const idx = firstLine.toLowerCase().indexOf(cand.toLowerCase());
      if (idx !== -1) {
        const before = firstLine.slice(0, idx);
        const exact = firstLine.slice(idx, idx + cand.length);
        const after = firstLine.slice(idx + cand.length);
        const rebuiltFirst = escapeHtml(before) + wrapMark(exact) + escapeHtml(after);
        const restLines = ansLines.slice(1).map(l => escapeHtml(l));
        const joined = [rebuiltFirst, ...restLines].join('\n');
        return applyMathOutsideMarks(joined);
      }
    }
  }

  return applyMathOutsideMarks(escapeHtml(ansStr));
}

// متغيرات الحالة المشتركة
var pendingUpdateData = null;
var pendingServiceWorker = null;

var appData = {
  curriculums: [],
  currentCurriculumId: 3,
  currentLessonId: null
};

var selectedQuizAnswers = {};
var currentQuizQuestions = [];
var currentActiveGrammarFilter = 'all';
var currentCurriculumViewTab = 3;
var currentExamSubjectMode = 'auto';
var currentSelectedPastExamId = null;
var allExamSolutionsVisible = false;
