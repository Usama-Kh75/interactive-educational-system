// =========================================================================
// محرك مختبر التشريح التفاعلي للمنظومات (Interactive Anatomy Engine)
// أوضاع ثلاثية: استكشف الأجزاء بالنقر • كيف يعمل بالتحكم والخطوات • اختبر نفسك
// إعداد وتطوير: المهندس أسامة خليل هاشم
// =========================================================================

window.InteractiveAnatomyEngine = (() => {
  let instanceSeq = 0;
  const instances = new Map();

  function normAr(str) {
    if (!str) return '';
    if (typeof normalizeArabicSearchText === 'function') {
      return normalizeArabicSearchText(String(str));
    }
    return String(str)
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

  function escHtml(str) {
    if (typeof escapeHtml === 'function') return escapeHtml(str);
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escAttr(str) {
    return escHtml(str).replace(/`/g, '&#96;');
  }

  function subjectKeyFromInput(currIdOrKey) {
    if (typeof currIdOrKey === 'string') {
      const k = currIdOrKey.toLowerCase().trim();
      if (k === 'arabic_p1' || k === 'arabic_p2') return 'arabic';
      return k;
    }
    const id = Number(currIdOrKey);
    if (id === 7) return 'physics';
    if (id === 11) return 'biology';
    if (id === 10) return 'chemistry';
    if (id === 4 || id === 5) return 'arabic';
    if (id === 3) return 'english';
    if (id === 6) return 'islamic';
    if (id === 8) return 'math';
    if (id === 9) return 'social';
    return null;
  }

  function shuffleCopy(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function clearInstanceTimer(inst) {
    if (inst && inst.timerId) {
      clearInterval(inst.timerId);
      inst.timerId = null;
    }
    if (inst) inst.isAutoPlaying = false;
  }

  function cleanupContainerTimers(container) {
    if (!container) return;
    instances.forEach((inst, id) => {
      if (!inst.container || !document.body.contains(inst.container) || container === inst.container || container.contains(inst.container)) {
        clearInstanceTimer(inst);
        if (container === inst.container || !document.body.contains(inst.container)) {
          instances.delete(id);
        }
      }
    });
  }

  function cleanupAllTimers() {
    instances.forEach((inst) => clearInstanceTimer(inst));
  }

  // =======================================================================
  // تعريفات المنظومات التشريحية الست (Interactive Anatomy Models)
  // =======================================================================

  const ARABIC_MORPH_WORDS = {
    kataba: {
      id: 'kataba',
      word: 'كَتَبَ',
      weight: 'فَعَلَ',
      ruleTitle: 'فعل ثلاثي مجرد صحيح',
      summary: 'الحروف الثلاثة أصلية وتقابل (ف، ع، ل) بالترتيب مع مطابقة الحركات تماماً.',
      letters: [
        { ch: 'كَـ', w: 'فَـ', role: 'root_fa', label: 'فاء الكلمة (الحرف الأصلي الأول)', note: 'تُقابل الكاف المفتوحة فاءَ الميزان المفتوحة (فَـ).' },
        { ch: 'ـتَـ', w: 'ـعَـ', role: 'root_ayn', label: 'عين الكلمة (الحرف الأصلي الثاني)', note: 'تُقابل التاء المفتوحة عينَ الميزان المفتوحة (ـعَـ).' },
        { ch: 'ـبَ', w: 'ـلَ', role: 'root_lam', label: 'لام الكلمة (الحرف الأصلي الثالث)', note: 'تُقابل الباء المفتوحة لامَ الميزان المفتوحة (ـلَ).' }
      ]
    },
    istaghfara: {
      id: 'istaghfara',
      word: 'اِسْتَغْفَرَ',
      weight: 'اِسْتَفْعَلَ',
      ruleTitle: 'فعل ثلاثي مزيد بثلاثة أحرف (ا، س، ت)',
      summary: 'الأصل (غَفَرَ = فَعَلَ)، وزيدت في أوله أحرف الزيادة (ا، س، ت) من حروف «سألتمونيها» فتنزل كما هي في الميزان.',
      letters: [
        { ch: 'اِ', w: 'اِ', role: 'extra_letters', label: 'همزة وصل زائدة', note: 'حرف زائد من (سألتمونيها) ينزل بلفظه وحركته في الميزان.' },
        { ch: 'سْـ', w: 'سْـ', role: 'extra_letters', label: 'سين زائدة', note: 'حرف زائد ينزل كما هو في الميزان الصرفي.' },
        { ch: 'ـتَـ', w: 'ـتَـ', role: 'extra_letters', label: 'تاء زائدة', note: 'حرف زائد من حروف الزيادة، ويدل الثلاثي (استفعل) على الطلب.' },
        { ch: 'ـغْـ', w: 'ـفْـ', role: 'root_fa', label: 'فاء الكلمة (الغين الأصلية)', note: 'أول حروف الجذر (غ ف ر) وتقابل الفاء الساكنة.' },
        { ch: 'ـفَـ', w: 'ـعَـ', role: 'root_ayn', label: 'عين الكلمة (الفاء الأصلية)', note: 'ثاني حروف الجذر (غ ف ر) وتقابل العين المفتوحة.' },
        { ch: 'ـرَ', w: 'ـلَ', role: 'root_lam', label: 'لام الكلمة (الراء الأصلية)', note: 'ثالث حروف الجذر (غ ف ر) وتقابل اللام المفتوحة.' }
      ]
    },
    qatala: {
      id: 'qatala',
      word: 'قَاتَلَ',
      weight: 'فَاعَلَ',
      ruleTitle: 'فعل ثلاثي مزيد بالألف بين الفاء والعين',
      summary: 'الجذر الأصلي (قَتَلَ = فَعَلَ)، وزيدت الألف بعد الحرف الأول للمشاركة فتنزل الألف في موقعها.',
      letters: [
        { ch: 'قَـ', w: 'فَـ', role: 'root_fa', label: 'فاء الكلمة (القاف)', note: 'أصلها من الجذر (ق ت ل) وتقابل الفاء.' },
        { ch: 'ا', w: 'ا', role: 'extra_letters', label: 'ألف الزيادة (المفاعلة)', note: 'حرف زائد ينزل كما هو بين الفاء والعين.' },
        { ch: 'تَـ', w: 'عَـ', role: 'root_ayn', label: 'عين الكلمة (التاء)', note: 'ثاني حروف الجذر (ق ت ل) وتقابل العين.' },
        { ch: 'ـلَ', w: 'ـلَ', role: 'root_lam', label: 'لام الكلمة (اللام)', note: 'ثالث حروف الجذر (ق ت ل) وتقابل اللام.' }
      ]
    },
    maktoob: {
      id: 'maktoob',
      word: 'مَكْتُوب',
      weight: 'مَفْعُول',
      ruleTitle: 'اسم مفعول مزيد بالميم والواو',
      summary: 'الجذر (كَتَبَ = فَعَلَ)، زيدت الميم المفتوحة في أوله والواو الساكنة قبل آخره.',
      letters: [
        { ch: 'مَـ', w: 'مَـ', role: 'extra_letters', label: 'ميم اسم المفعول الزائدة', note: 'حرف زائد من (سألتمونيها) ينزل في الميزان بلفظه.' },
        { ch: 'ـكْـ', w: 'ـفْـ', role: 'root_fa', label: 'فاء الكلمة (الكاف)', note: 'الحرف الأول من الجذر (ك ت ب).' },
        { ch: 'ـتُـ', w: 'ـعُـ', role: 'root_ayn', label: 'عين الكلمة (التاء مضمومة)', note: 'الحرف الثاني من الجذر وتُنقل ضمته إلى العين.' },
        { ch: 'و', w: 'و', role: 'extra_letters', label: 'واو المفعول الزائدة', note: 'تنزل في الميزان الصرفي قبل اللام.' },
        { ch: 'ب', w: 'ل', role: 'root_lam', label: 'لام الكلمة (الباء)', note: 'الحرف الثالث من الجذر (ك ت ب).' }
      ]
    },
    qif: {
      id: 'qif',
      word: 'قِفْ',
      weight: 'عِلْ',
      ruleTitle: 'فعل أمر محذوف الفاء',
      summary: 'أصله الماضي (وَقَفَ = فَعَلَ). حُذفت الواو (فاء الكلمة) في المضارع والأمر، فيُحذف ما يقابلها في الميزان (الفاء) ليصبح الوزن (عِلْ).',
      letters: [
        { ch: '(و)', w: '(ف)', role: 'deleted_letter', deleted: true, label: 'حرف محذوف (الواو = فاء الكلمة)', note: 'عند حذف حرف أصلي من الكلمة يُحذف ما يقابله في الميزان الصرفي.' },
        { ch: 'قِـ', w: 'عِـ', role: 'root_ayn', label: 'عين الكلمة (القاف المكسورة)', note: 'أول حرف ظاهر في (قِفْ) وهو ثانٍ في الأصل (وَقَفَ) فيقابل العين.' },
        { ch: 'ـفْ', w: 'ـلْ', role: 'root_lam', label: 'لام الكلمة (الفاء الساكنة)', note: 'آخر حروف الجذر (و ق ف) ويقابل اللام الساكنة.' }
      ]
    },
    dahraja: {
      id: 'dahraja',
      word: 'دَحْرَجَ',
      weight: 'فَعْلَلَ',
      ruleTitle: 'فعل رباعي مجرد',
      summary: 'جميع حروفه الأربعة أصلية لا يمكن حذف أحدها، فنزيد لاماً ثانية في آخر الميزان ليصبح (فَعْلَلَ).',
      letters: [
        { ch: 'دَ', w: 'فَـ', role: 'root_fa', label: 'فاء الكلمة (الدال)', note: 'الحرف الأصلي الأول.' },
        { ch: 'حْـ', w: 'ـعْـ', role: 'root_ayn', label: 'عين الكلمة (الحاء)', note: 'الحرف الأصلي الثاني.' },
        { ch: 'ـرَ', w: 'ـلَـ', role: 'root_lam', label: 'اللام الأولى (الراء)', note: 'الحرف الأصلي الثالث.' },
        { ch: 'جَ', w: 'لَ', role: 'final_weight', label: 'اللام الثانية (الجيم)', note: 'تُزاد لامٌ ثانية في الميزان لمقابلة الحرف الأصلي الرابع في الرباعي المجرد.' }
      ]
    }
  };

  const ARABIC_SYNTAX_SENTENCES = {
    asmaa5: {
      id: 'asmaa5',
      sentence: 'جَاءَ أَخُوكَ مَسْرُوراً',
      topic: 'الأسماء الخمسة والحال (علامات الإعراب الفرعية)',
      ruleNote: '«أخوك» من الأسماء الخمسة، أُضيف إلى الضمير (الكاف) فرفع بالواو نيابة عن الضمة، و«مسروراً» حال منصوبة.',
      tokens: [
        { id: 'tok_1', text: 'جَاءَ', roleTitle: 'فعل ماضٍ', irab: 'فعل ماضٍ مبني على الفتح الظاهر على آخره.', sign: 'الفتحة الظاهرة (علامة أصلية)', linkTo: 'tok_2', linkLabel: 'يرفع فاعلاً' },
        { id: 'tok_2', text: 'أَخُو', roleTitle: 'فاعل (الأسماء الخمسة)', irab: 'فاعل مرفوع وعلامة رفعه الواو لأنه من الأسماء الخمسة، وهو مضاف.', sign: 'الواو (علامة فرعية)', linkTo: 'tok_3', linkLabel: 'مضاف إليه' },
        { id: 'tok_3', text: 'كَ', roleTitle: 'ضمير متصل', irab: 'ضمير متصل مبني على الفتح في محل جر بالإضافة.', sign: 'مبني في محل جر', linkTo: null, linkLabel: '' },
        { id: 'tok_4', text: 'مَسْرُوراً', roleTitle: 'حال منصوب', irab: 'حال منصوب وعلامة نصبه الفتحة الظاهرة (يبين هيئة الفاعل عند المجيء).', sign: 'الفتحة الظاهرة', linkTo: 'tok_2', linkLabel: 'يبيّن هيئة' }
      ]
    },
    naib: {
      id: 'naib',
      sentence: 'كُتِبَ الدَّرْسُ إِتْقَاناً',
      topic: 'نائب الفاعل والمفعول المطلق',
      ruleNote: 'الفعل «كُتِبَ» مبني للمجهول (ضُمّ أوله وكُسر ما قبل آخره)، فحذف الفاعل وناب المفعول به عنه مرفوعاً.',
      tokens: [
        { id: 'tok_1', text: 'كُتِبَ', roleTitle: 'فعل ماضٍ مبني للمجهول', irab: 'فعل ماضٍ مبني للمجهول مبني على الفتح (ضُمّ أوله وكُسر ما قبل آخره).', sign: 'الفتحة الظاهرة', linkTo: 'tok_2', linkLabel: 'يرفع نائب فاعل' },
        { id: 'tok_2', text: 'الدَّرْسُ', roleTitle: 'نائب فاعل مرفوع', irab: 'نائب فاعل مرفوع وعلامة رفعه الضمة الظاهرة على آخره (كان أصله مفعولاً به).', sign: 'الضمة الظاهرة', linkTo: null, linkLabel: '' },
        { id: 'tok_3', text: 'إِتْقَاناً', roleTitle: 'مفعول لأجله / مصدر مؤكد', irab: 'اسم منصوب يبيّن العلة أو التأكيد، منصوب وعلامة نصبه الفتحة الظاهرة.', sign: 'الفتحة الظاهرة', linkTo: 'tok_1', linkLabel: 'يوضح الفعل' }
      ]
    },
    muthanna: {
      id: 'muthanna',
      sentence: 'الطَّالِبَانِ مُجْتَهِدَانِ',
      topic: 'علامات الإعراب الفرعية (المثنى)',
      ruleNote: 'المثنى يُرفع بالألف نيابةً عن الضمة، ويُنصب ويُجرّ بالياء نيابةً عن الفتحة والكسرة.',
      tokens: [
        { id: 'tok_1', text: 'الطَّالِبَانِ', roleTitle: 'مبتدأ مرفوع (مثنى)', irab: 'مبتدأ مرفوع وعلامة رفعه الألف لأنه مثنى.', sign: 'الألف (علامة فرعية)', linkTo: 'tok_2', linkLabel: 'يُخبَر عنه بـ' },
        { id: 'tok_2', text: 'مُجْتَهِدَانِ', roleTitle: 'خبر مرفوع (مثنى)', irab: 'خبر مرفوع وعلامة رفعه الألف لأنه مثنى.', sign: 'الألف (علامة فرعية)', linkTo: 'tok_1', linkLabel: 'يتمّم معنى المبتدأ' }
      ]
    }
  };

  const MODELS = [
    // =====================================================================
    // 1. الفيزياء: منظومة العتلات الثلاث والفائدة الميكانيكية
    // =====================================================================
    {
      id: 'anatomy_phys_levers',
      currId: 7,
      subjectKey: 'physics',
      subjectLabel: 'الفيزياء',
      icon: '⚖️',
      accent: '#0284c7',
      lessonIds: [7041, 7043],
      title: 'منظومة العتلات الثلاث والفائدة الميكانيكية',
      subtitle: 'تشريح عناصر العتلة (المرتكز، القوة، المقاومة) وتغيّر الفائدة الميكانيكية لحظياً',
      keywords: [
        'عتلة', 'عتله', 'عتلات', 'المرتكز', 'مرتكز', 'ذراع القوة', 'ذراع المقاومة',
        'الفائدة الميكانيكية', 'فائده ميكانيكيه', 'النوع الاول', 'النوع الثاني',
        'النوع الثالث', 'مقص', 'كسارة', 'ملقط', 'قانون العتلات'
      ],
      parts: [
        {
          id: 'fulcrum',
          name: 'نقطة الارتكاز (المرتكز)',
          en: 'Fulcrum (F)',
          icon: '🔺',
          short: 'نقطة ثابتة تدور حولها ساق العتلة الصلبة.',
          desc: 'المحور الثابت الذي ترتكز عليه العتلة وتدور حوله. تحديد موقعه بالنسبة للقوة والمقاومة هو المعيار الأساسي لتصنيف العتلات إلى 3 أنواع.',
          examNote: 'سؤال وزاري متكرر: في عتلة النوع الأول يكون المرتكز في الوسط بين القوة والمقاومة (مثل المقص والميزان ذي الكفتين).',
          hint: 'المثلث الذي ترتكز عليه الساق وتدور حوله.'
        },
        {
          id: 'effort',
          name: 'القوة المؤثرة (F₁)',
          en: 'Effort Force (F₁)',
          icon: '💪',
          short: 'القوة التي يبذلها الشخص أو المحرك لتشغيل العتلة.',
          desc: 'تؤثر عند نقطة معينة على ساق العتلة وتُقاس بوحدة النيوتن (N). كلما ابتعدت نقطة تأثيرها عن المرتكز قلّ مقدار القوة اللازمة لرفع المقاومة.',
          examNote: 'في عتلة النوع الثالث (مثل الملقط وصنارة الصيد) تقع القوة في الوسط فتكون M.A < 1 ونحصل على ربح سرعة ودقة.',
          hint: 'السهم الملوّن الذي يدفع أو يسحب العتلة لتحريك الثقل.'
        },
        {
          id: 'load',
          name: 'المقاومة / الثقل (F₂)',
          en: 'Load / Resistance (F₂)',
          icon: '📦',
          short: 'وزن الجسم أو المقاومة المراد التغلب عليها أو تحريكها.',
          desc: 'القوة التي تقاوم الشغل وتقاس بالنيوتن (N). تقع في الوسط في عتلات النوع الثاني (مثل عربة اليد وكسارة الجوز)، مما يجعل ذراع القوة دائماً أكبر من ذراع المقاومة.',
          examNote: 'قانون العتلات: القوة × ذراعها = المقاومة × ذراعها (F₁ × d₁ = F₂ × d₂).',
          hint: 'الصندوق أو الثقل الموضوع على الساق.'
        },
        {
          id: 'effort_arm',
          name: 'ذراع القوة (d₁)',
          en: 'Effort Arm (d₁)',
          icon: '📏',
          short: 'البُعد العمودي بين نقطة تأثير القوة (F₁) ونقطة الارتكاز.',
          desc: 'يُقاس بالمتر أو السنتيمتر. بزيادته تزداد الفائدة الميكانيكية (M.A = d₁ / d₂) وتقل القوة المطلوبة للتغلب على مقاومة كبيرة.',
          examNote: 'نحصل على ربح قوة كلما كان ذراع القوة (d₁) أكبر من ذراع المقاومة (d₂).',
          hint: 'المسافة الممتدة بين المرتكز ونقطة القوة.'
        },
        {
          id: 'load_arm',
          name: 'ذراع المقاومة (d₂)',
          en: 'Load Arm (d₂)',
          icon: '📐',
          short: 'البُعد العمودي بين نقطة تأثير المقاومة (F₂) ونقطة الارتكاز.',
          desc: 'يمثل المسافة بين الثقل والمرتكز. عندما يكون أكبر من ذراع القوة نحصل على ربح سرعة كما في عتلات النوع الثالث.',
          examNote: 'إذا تساوى ذراع القوة مع ذراع المقاومة (d₁ = d₂) فإن M.A = 1 وتستعمل العتلة لتغيير اتجاه القوة فقط.',
          hint: 'المسافة الممتدة بين المرتكز وموضع الثقل.'
        }
      ],
      steps: [
        { title: 'تحديد العناصر الثلاثة', desc: 'تتألف كل عتلة من ساق صلبة تدور حول المرتكز، وتؤثر عليها قوتان: القوة (F₁) والمقاومة (F₂).', focusPart: 'fulcrum', state: { leverClass: 'first', d1: 60, d2: 30 } },
        { title: 'عتلة النوع الأول (المرتكز بالوسط)', desc: 'المرتكز بين القوة والمقاومة (مثل المقص). يمكن أن تعطي ربح قوة أو ربح سرعة حسب نسبة d₁ إلى d₂.', focusPart: 'effort_arm', state: { leverClass: 'first', d1: 70, d2: 35 } },
        { title: 'عتلة النوع الثاني (المقاومة بالوسط)', desc: 'المقاومة بين المرتكز والقوة (مثل عربة اليد). دائماً d₁ > d₂ لذلك تعطي ربح قوة دائماً (M.A > 1).', focusPart: 'load', state: { leverClass: 'second', d1: 80, d2: 35 } },
        { title: 'عتلة النوع الثالث (القوة بالوسط)', desc: 'القوة بين المرتكز والمقاومة (مثل الملقط). دائماً d₁ < d₂ لذلك تعطي ربح سرعة ودقة دائماً (M.A < 1).', focusPart: 'effort', state: { leverClass: 'third', d1: 35, d2: 80 } }
      ],
      initialState: () => ({ leverClass: 'first', d1: 60, d2: 30 }),
      renderControls(inst) {
        const s = inst.state;
        const ma = (s.d1 / s.d2);
        const maStr = ma.toFixed(2);
        const f1Needed = ((100 * s.d2) / s.d1).toFixed(1);
        let gainBadge = 'تغيير اتجاه القوة فقط (M.A = 1)';
        let gainColor = '#0284c7';
        if (ma > 1.02) { gainBadge = 'ربح قوة (M.A > 1) — قوة أقل لرفع ثقل أكبر'; gainColor = '#059669'; }
        else if (ma < 0.98) { gainBadge = 'ربح سرعة (M.A < 1) — حركة أسرع ومسافة أطول'; gainColor = '#d97706'; }
        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">نوع العتلة:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${s.leverClass === 'first' ? 'active' : ''}" data-act="setClass" data-val="first">النوع 1 (مقص)</button>
                <button type="button" class="anatomy-chip-btn ${s.leverClass === 'second' ? 'active' : ''}" data-act="setClass" data-val="second">النوع 2 (عربة يد)</button>
                <button type="button" class="anatomy-chip-btn ${s.leverClass === 'third' ? 'active' : ''}" data-act="setClass" data-val="third">النوع 3 (ملقط)</button>
              </div>
            </div>
            <div class="anatomy-sliders-grid">
              <label class="anatomy-slider-item">
                <span>ذراع القوة (d₁): <strong>${s.d1} cm</strong></span>
                <input type="range" min="15" max="95" step="5" value="${s.d1}" data-slider="d1" ${s.leverClass === 'second' ? '' : ''}>
              </label>
              <label class="anatomy-slider-item">
                <span>ذراع المقاومة (d₂): <strong>${s.d2} cm</strong></span>
                <input type="range" min="15" max="95" step="5" value="${s.d2}" data-slider="d2">
              </label>
            </div>
            <div class="anatomy-live-readout" style="border-color:${gainColor};">
              <div><strong>الفائدة الميكانيكية:</strong> <span dir="ltr">M.A = ${s.d1} / ${s.d2} = <b>${maStr}</b></span></div>
              <div><strong>القوة اللازمة لثقل 100 N:</strong> <span dir="ltr">F₁ = <b>${f1Needed} N</b></span></div>
              <div class="anatomy-readout-badge" style="color:${gainColor};">🎯 ${gainBadge}</div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setClass') {
          inst.state.leverClass = val;
          if (val === 'second' && inst.state.d1 <= inst.state.d2) {
            inst.state.d1 = 80;
            inst.state.d2 = 35;
          } else if (val === 'third' && inst.state.d1 >= inst.state.d2) {
            inst.state.d1 = 35;
            inst.state.d2 = 80;
          }
        } else if (act === 'd1') {
          let v = Number(val);
          if (inst.state.leverClass === 'second' && v <= inst.state.d2) v = Math.min(95, inst.state.d2 + 10);
          if (inst.state.leverClass === 'third' && v >= inst.state.d2) v = Math.max(15, inst.state.d2 - 10);
          inst.state.d1 = v;
        } else if (act === 'd2') {
          let v = Number(val);
          if (inst.state.leverClass === 'second' && v >= inst.state.d1) v = Math.max(15, inst.state.d1 - 10);
          if (inst.state.leverClass === 'third' && v <= inst.state.d1) v = Math.min(95, inst.state.d1 + 10);
          inst.state.d2 = v;
        }
      },
      renderSvg(inst, pfx) {
        const { leverClass, d1, d2 } = inst.state;
        const ma = d1 / d2;
        let fulcrumX = 330;
        let effortX = 150;
        let loadX = 480;
        let effDir = 1; // 1 down, -1 up
        let classTitle = 'عتلة من النوع الأول: المرتكز في الوسط (F بين F₁ و F₂)';

        if (leverClass === 'first') {
          fulcrumX = 330;
          effortX = Math.max(70, Math.round(fulcrumX - d1 * 2.4));
          loadX = Math.min(590, Math.round(fulcrumX + d2 * 2.4));
          effDir = 1;
        } else if (leverClass === 'second') {
          classTitle = 'عتلة من النوع الثاني: المقاومة في الوسط (F₂ بين F و F₁)';
          fulcrumX = 95;
          loadX = Math.min(500, Math.round(fulcrumX + d2 * 4.2));
          effortX = Math.min(600, Math.round(fulcrumX + d1 * 4.8));
          if (effortX <= loadX + 45) effortX = Math.min(605, loadX + 60);
          effDir = -1;
        } else {
          classTitle = 'عتلة من النوع الثالث: القوة في الوسط (F₁ بين F و F₂)';
          fulcrumX = 95;
          effortX = Math.min(480, Math.round(fulcrumX + d1 * 4.2));
          loadX = Math.min(600, Math.round(fulcrumX + d2 * 4.8));
          if (loadX <= effortX + 45) loadX = Math.min(605, effortX + 60);
          effDir = -1;
        }

        const beamY = 205;
        const tilt = leverClass === 'first'
          ? Math.max(-7, Math.min(7, (ma - 1) * -4))
          : (ma > 1 ? -3.5 : 3.5);

        const effArrowY1 = effDir === 1 ? beamY - 95 : beamY + 75;
        const effArrowY2 = effDir === 1 ? beamY - 14 : beamY - 85;
        const effLabelY = effDir === 1 ? beamY - 106 : beamY + 95;

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <defs>
              <linearGradient id="${pfx}_bg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#f0f9ff"/>
                <stop offset="100%" stop-color="#e0f2fe"/>
              </linearGradient>
              <linearGradient id="${pfx}_beam" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#475569"/>
                <stop offset="100%" stop-color="#1e293b"/>
              </linearGradient>
              <marker id="${pfx}_arrBlue" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7"/>
              </marker>
              <marker id="${pfx}_arrRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/>
              </marker>
            </defs>
            <rect width="680" height="390" rx="10" fill="url(#${pfx}_bg)"/>
            <rect x="20" y="14" width="640" height="36" rx="8" fill="#0369a1"/>
            <text x="340" y="37" fill="#ffffff" font-size="14" font-weight="800" text-anchor="middle">${classTitle}</text>

            <!-- Ground line -->
            <line x1="40" y1="278" x2="640" y2="278" stroke="#94a3b8" stroke-width="3" stroke-dasharray="8 5"/>

            <g transform="rotate(${tilt.toFixed(1)}, ${fulcrumX}, ${beamY})">
              <!-- Lever Beam -->
              <rect x="55" y="${beamY - 9}" width="570" height="18" rx="9" fill="url(#${pfx}_beam)" stroke="#0f172a" stroke-width="1.5"/>

              <!-- Effort Arm (d1) -->
              <g data-anatomy-part="effort_arm" class="anat-hotspot" tabindex="0" role="button" aria-label="ذراع القوة d1">
                <line x1="${Math.min(fulcrumX, effortX)}" y1="${beamY + 26}" x2="${Math.max(fulcrumX, effortX)}" y2="${beamY + 26}" stroke="#0284c7" stroke-width="4" stroke-dasharray="6 3"/>
                <circle cx="${effortX}" cy="${beamY + 26}" r="5" fill="#0284c7"/>
                <rect x="${(fulcrumX + effortX) / 2 - 58}" y="${beamY + 14}" width="116" height="24" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
                <text class="anat-label" x="${(fulcrumX + effortX) / 2}" y="${beamY + 30}" fill="#0369a1" font-size="11.5" font-weight="800" text-anchor="middle">ذراع القوة d₁ = ${d1}cm</text>
              </g>

              <!-- Load Arm (d2) -->
              <g data-anatomy-part="load_arm" class="anat-hotspot" tabindex="0" role="button" aria-label="ذراع المقاومة d2">
                <line x1="${Math.min(fulcrumX, loadX)}" y1="${beamY + 52}" x2="${Math.max(fulcrumX, loadX)}" y2="${beamY + 52}" stroke="#d97706" stroke-width="4" stroke-dasharray="6 3"/>
                <circle cx="${loadX}" cy="${beamY + 52}" r="5" fill="#d97706"/>
                <rect x="${(fulcrumX + loadX) / 2 - 60}" y="${beamY + 40}" width="120" height="24" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
                <text class="anat-label" x="${(fulcrumX + loadX) / 2}" y="${beamY + 56}" fill="#b45309" font-size="11.5" font-weight="800" text-anchor="middle">ذراع المقاومة d₂ = ${d2}cm</text>
              </g>

              <!-- Effort Force (F1) -->
              <g data-anatomy-part="effort" class="anat-hotspot" tabindex="0" role="button" aria-label="القوة المؤثرة F1">
                <line x1="${effortX}" y1="${effArrowY1}" x2="${effortX}" y2="${effArrowY2}" stroke="#0284c7" stroke-width="6" marker-end="url(#${pfx}_arrBlue)"/>
                <circle cx="${effortX}" cy="${beamY}" r="11" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
                <rect x="${effortX - 46}" y="${effLabelY - 16}" width="92" height="24" rx="6" fill="#0284c7"/>
                <text class="anat-label" x="${effortX}" y="${effLabelY}" fill="#ffffff" font-size="12" font-weight="800" text-anchor="middle">القوة F₁</text>
              </g>

              <!-- Load / Resistance (F2) -->
              <g data-anatomy-part="load" class="anat-hotspot" tabindex="0" role="button" aria-label="المقاومة F2">
                <rect x="${loadX - 30}" y="${beamY - 62}" width="60" height="52" rx="8" fill="#f59e0b" stroke="#b45309" stroke-width="2.5"/>
                <text class="anat-label" x="${loadX}" y="${beamY - 32}" fill="#ffffff" font-size="13" font-weight="900" text-anchor="middle">100 N</text>
                <line x1="${loadX}" y1="${beamY - 10}" x2="${loadX}" y2="${beamY + 38}" stroke="#dc2626" stroke-width="3.5" marker-end="url(#${pfx}_arrRed)"/>
                <text class="anat-label" x="${loadX}" y="${beamY - 70}" fill="#b45309" font-size="12" font-weight="800" text-anchor="middle">المقاومة F₂</text>
              </g>
            </g>

            <!-- Fulcrum (F) -->
            <g data-anatomy-part="fulcrum" class="anat-hotspot" tabindex="0" role="button" aria-label="نقطة الارتكاز">
              <polygon points="${fulcrumX},${beamY + 9} ${fulcrumX - 28},276 ${fulcrumX + 28},276" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/>
              <circle cx="${fulcrumX}" cy="${beamY + 9}" r="7" fill="#fef08a" stroke="#7f1d1d" stroke-width="2"/>
              <rect x="${fulcrumX - 44}" y="284" width="88" height="24" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
              <text class="anat-label" x="${fulcrumX}" y="300" fill="#991b1b" font-size="12" font-weight="800" text-anchor="middle">المرتكز (F)</text>
            </g>

            <!-- Formula Bar -->
            <rect x="40" y="325" width="600" height="48" rx="8" fill="#ffffff" stroke="#bae6fd" stroke-width="1.5"/>
            <text x="340" y="346" fill="#0f172a" font-size="12.5" font-weight="800" text-anchor="middle">قانون العتلات: F₁ × d₁ = F₂ × d₂  |  الفائدة الميكانيكية M.A = d₁ / d₂ = ${ma.toFixed(2)}</text>
            <text x="340" y="364" fill="${ma > 1.02 ? '#059669' : (ma < 0.98 ? '#d97706' : '#0284c7')}" font-size="11.5" font-weight="700" text-anchor="middle">انقر على أي عنصر في الرسم لاستكشاف وظيفته أو بدّل إلى وضع «كيف يعمل؟» لتجربة الأذرع</text>
          </svg>
        `;
      }
    },

    // =====================================================================
    // 2. الفيزياء: العين البشرية وعلاج عيوب البصر بالعدسات
    // =====================================================================
    {
      id: 'anatomy_phys_eye_lenses',
      currId: 7,
      subjectKey: 'physics',
      subjectLabel: 'الفيزياء',
      icon: '👁️',
      accent: '#0369a1',
      lessonIds: [7063, 7064],
      title: 'التشريح التفاعلي للعين البشرية وعلاج عيوب البصر بالعدسات',
      subtitle: 'تتبّع مسار الأشعة الضوئية داخل العين واكتشف كيف تصحح العدسة المقعرة والمحدبة البؤرة',
      keywords: [
        'عين', 'العين', 'قصر النظر', 'طول النظر', 'الشبكية', 'الشبكيه',
        'عدسة مقعرة', 'عدسه مقعره', 'عدسة محدبة', 'عدسه محدبه',
        'عيوب البصر', 'البؤرة', 'القرنية', 'القرنيه', 'انكسار الضوء'
      ],
      parts: [
        {
          id: 'cornea',
          name: 'القرنية الشفافة',
          en: 'Cornea',
          icon: '🛡️',
          short: 'الطبقة الأمامية الشفافة التي تستقبل الضوء وتبدأ بكسره.',
          desc: 'غشاء محدب شفاف في مقدمة العين يسمح بنفاذ الأشعة الضوئية ويُحدث الجزء الأكبر من انكسار الضوء نحو العدسة.',
          examNote: 'القرنية مع عدسة العين تعملان كعدسة لامّة (محدبة) تكوّن صورة حقيقية مقلوبة ومصغّرة على الشبكية.',
          hint: 'القوس الشفاف في أقصى مقدمة العين من جهة دخول الأشعة.'
        },
        {
          id: 'iris',
          name: 'القزحية والبؤبؤ',
          en: 'Iris & Pupil',
          icon: '🎯',
          short: 'تتحكم بكمية الضوء الداخل إلى العين.',
          desc: 'القزحية قرص ملوّن يتوسطه البؤبؤ؛ يتسع البؤبؤ في الظلام لإدخال ضوء أكثر، ويضيق في الضوء الساطع لحماية الشبكية.',
          examNote: 'تشبه وظيفة فتحة الغالق في آلة التصوير (الكاميرا) في تنظيم شدة الإضاءة.',
          hint: 'الحلقة الملوّنة خلف القرنية مباشرة.'
        },
        {
          id: 'eye_lens',
          name: 'عدسة العين البلورية',
          en: 'Crystalline Lens',
          icon: '🔍',
          short: 'عدسة محدبة مرنة تركز الأشعة على الشبكية.',
          desc: 'عدسة لامّة شفافة يتغيّر تحدبها بفعل العضلات الهدبية لتجميع الأشعة القادمة من الأجسام القريبة والبعيدة بدقة.',
          examNote: 'زيادة تحدب العدسة أو طول كرة العين يسبب قصر النظر، بينما قلة التحدب أو قصر كرة العين يسبب طول النظر.',
          hint: 'العدسة البيضوية الموجودة مباشرة خلف القزحية.'
        },
        {
          id: 'corrective_lens',
          name: 'العدسة الطبية المصحّحة',
          en: 'Corrective Lens',
          icon: '👓',
          short: 'عدسة مقعرة لقصر النظر أو محدبة لطول النظر توضع أمام العين.',
          desc: 'تعدّل مسار الأشعة قبل دخولها العين: فالعدسة المقعرة تفرّق الأشعة قليلاً لتتأخر البؤرة وتقع على الشبكية، والمحدبة تجمّعها لتتقدم البؤرة وتقع على الشبكية.',
          examNote: 'قاعدة ذهبية للامتحان: قصر النظر ← عدسة مقعّرة (مفرّقة) | طول النظر ← عدسة محدّبة (لامّة).',
          hint: 'النظارة أو العدسة الموضوعة أمام العين من الخارج.'
        },
        {
          id: 'retina',
          name: 'الشبكية',
          en: 'Retina',
          icon: '📽️',
          short: 'السطح الداخلي الحساس للضوء الذي تتكون عليه الصورة.',
          desc: 'تبطن الجزء الخلفي من العين وتحتوي على خلايا حساسة للضوء تستقبل الصورة المقلوبة وتحولها إلى إشارات كهربائية.',
          examNote: 'تكون الرؤية واضحة تماماً فقط عندما تقع بؤرة الأشعة المنكسرة على الشبكية مباشرة.',
          hint: 'الجدار الخلفي الداخلي المقوّس للعين.'
        },
        {
          id: 'optic_nerve',
          name: 'العصب البصري',
          en: 'Optic Nerve',
          icon: '⚡',
          short: 'ينقل الإشارات العصبية من الشبكية إلى الدماغ.',
          desc: 'حزمة من الألياف العصبية تنقل نبضات الصورة من الشبكية إلى مركز الإبصار في الدماغ الذي يفسّرها ويعيدها معتدلة.',
          examNote: 'الشبكية تكوّن صورة مقلوبة ومصغّرة، والدماغ يدركها معتدلة بحجمها الحقيقي.',
          hint: 'الأنبوب العصبي الخارج من خلف كرة العين.'
        }
      ],
      steps: [
        { title: 'العين السليمة (بؤرة على الشبكية)', desc: 'في العين السليمة تنكسر الأشعة عبر القرنية والعدسة البلورية وتتجمع بدقة على الشبكية فتُرى الأجسام واضحة.', focusPart: 'retina', state: { mode: 'normal', withLens: false } },
        { title: 'قصر النظر (البؤرة أمام الشبكية)', desc: 'يرى المصاب الأجسام القريبة بوضوح والبعيدة مشوشة لأن الأشعة تتجمع أمام الشبكية قبل وصولها إليها.', focusPart: 'eye_lens', state: { mode: 'myopia', withLens: false } },
        { title: 'العلاج بالعدسة المقعّرة', desc: 'توضع عدسة مقعّرة مفرّقة أمام العين فتباعد الأشعة قليلاً قبل دخولها، فتسقط البؤرة بدقة على الشبكية.', focusPart: 'corrective_lens', state: { mode: 'myopia', withLens: true } },
        { title: 'طول النظر وعلاجه بالمحدّبة', desc: 'تتجمع الأشعة خلف الشبكية، فتوضع عدسة محدّبة لامّة أمام العين لتقريب البؤرة وإعادتها إلى الشبكية.', focusPart: 'corrective_lens', state: { mode: 'hyperopia', withLens: true } }
      ],
      initialState: () => ({ mode: 'myopia', withLens: false }),
      renderControls(inst) {
        const { mode, withLens } = inst.state;
        let statusText = 'رؤية سليمة واضحة — الأشعة تتلاقى مباشرة على الشبكية.';
        let statusColor = '#059669';
        if (mode === 'myopia') {
          statusText = withLens
            ? 'تم تصحيح قصر النظر ✅: العدسة المقعّرة فرّقت الأشعة فأصابت البؤرةُ الشبكيةَ بدقة.'
            : 'قصر النظر ⚠️: الأشعة تتجمع أمام الشبكية (صورة مشوشة للأجسام البعيدة).';
          statusColor = withLens ? '#059669' : '#dc2626';
        } else if (mode === 'hyperopia') {
          statusText = withLens
            ? 'تم تصحيح طول النظر ✅: العدسة المحدّبة جمّعت الأشعة فأصابت البؤرةُ الشبكيةَ بدقة.'
            : 'طول النظر ⚠️: الأشعة تتجمع خلف الشبكية (صورة مشوشة للأجسام القريبة).';
          statusColor = withLens ? '#059669' : '#dc2626';
        }
        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">حالة العين:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${mode === 'normal' ? 'active' : ''}" data-act="setEyeMode" data-val="normal">👁️ عين سليمة</button>
                <button type="button" class="anatomy-chip-btn ${mode === 'myopia' ? 'active' : ''}" data-act="setEyeMode" data-val="myopia">🔭 قصر النظر</button>
                <button type="button" class="anatomy-chip-btn ${mode === 'hyperopia' ? 'active' : ''}" data-act="setEyeMode" data-val="hyperopia">📖 طول النظر</button>
              </div>
            </div>
            ${mode !== 'normal' ? `
              <div class="anatomy-ctrl-row">
                <button type="button" class="anatomy-toggle-btn ${withLens ? 'active' : ''}" data-act="toggleLens">
                  👓 ${withLens ? 'إزالة العدسة الطبية المصحّحة' : `وضع عدسة ${mode === 'myopia' ? 'مقعّرة (مفرّقة)' : 'محدّبة (لامّة)'}`}
                </button>
              </div>
            ` : ''}
            <div class="anatomy-live-readout" style="border-color:${statusColor};">
              <div class="anatomy-readout-badge" style="color:${statusColor};">${statusText}</div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setEyeMode') {
          inst.state.mode = val;
          if (val === 'normal') inst.state.withLens = false;
        } else if (act === 'toggleLens') {
          inst.state.withLens = !inst.state.withLens;
        }
      },
      renderSvg(inst, pfx) {
        const { mode, withLens } = inst.state;
        const showLens = (mode !== 'normal' && withLens);
        const focusOnRetina = (mode === 'normal' || withLens);
        // Eye center around (410, 195), cornea at x=255, lens at x=305, retina at x=538
        const retinaX = 536;
        let focusX = retinaX;
        if (mode === 'myopia' && !withLens) focusX = 468;
        if (mode === 'hyperopia' && !withLens) focusX = 582;

        // Ray path from x=35 through optional lens at x=165 -> cornea/eye_lens at x=305 -> focusX
        const yTop = 148;
        const yBot = 242;
        const lensEdgeTop = showLens ? (mode === 'myopia' ? 140 : 156) : yTop;
        const lensEdgeBot = showLens ? (mode === 'myopia' ? 250 : 234) : yBot;

        const rayColor = focusOnRetina ? '#16a34a' : '#dc2626';
        const focusLabel = focusOnRetina
          ? 'بؤرة واضحة على الشبكية'
          : (mode === 'myopia' ? 'تتلاقى أمام الشبكية' : 'تتلاقى خلف الشبكية');

        const lensShape = mode === 'myopia'
          ? 'M 152 128 Q 168 195 152 262 L 180 262 Q 164 195 180 128 Z'
          : 'M 166 128 Q 192 195 166 262 Q 140 195 166 128 Z';

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <defs>
              <linearGradient id="${pfx}_eyebg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#f8fafc"/>
                <stop offset="100%" stop-color="#eff6ff"/>
              </linearGradient>
              <radialGradient id="${pfx}_eyeball" cx="45%" cy="50%" r="55%">
                <stop offset="0%" stop-color="#ffffff"/>
                <stop offset="100%" stop-color="#e0f2fe"/>
              </radialGradient>
            </defs>
            <rect width="680" height="390" rx="10" fill="url(#${pfx}_eyebg)"/>
            <rect x="20" y="14" width="640" height="36" rx="8" fill="#0369a1"/>
            <text x="340" y="37" fill="#ffffff" font-size="14" font-weight="800" text-anchor="middle">تشريح العين ومسار الأشعة: ${mode === 'normal' ? 'عين سليمة' : (mode === 'myopia' ? 'قصر النظر' : 'طول النظر')}${showLens ? ' + عدسة مصحّحة' : ''}</text>

            <!-- Eyeball Outer Shell -->
            <circle cx="415" cy="195" r="126" fill="url(#${pfx}_eyeball)" stroke="#334155" stroke-width="4"/>

            <!-- Optic Nerve -->
            <g data-anatomy-part="optic_nerve" class="anat-hotspot" tabindex="0" role="button" aria-label="العصب البصري">
              <path d="M 538 176 L 635 168 L 635 222 L 538 214 Z" fill="#fde68a" stroke="#d97706" stroke-width="2.5"/>
              <line x1="545" y1="190" x2="628" y2="186" stroke="#b45309" stroke-width="1.5" stroke-dasharray="5 3"/>
              <line x1="545" y1="202" x2="628" y2="205" stroke="#b45309" stroke-width="1.5" stroke-dasharray="5 3"/>
              <text class="anat-label" x="595" y="156" fill="#b45309" font-size="11.5" font-weight="800" text-anchor="middle">العصب البصري</text>
            </g>

            <!-- Retina -->
            <g data-anatomy-part="retina" class="anat-hotspot" tabindex="0" role="button" aria-label="الشبكية">
              <path d="M 480 86 A 120 120 0 0 1 480 304" fill="none" stroke="#f97316" stroke-width="10" stroke-linecap="round"/>
              <text class="anat-label" x="515" y="88" fill="#c2410c" font-size="12" font-weight="800" text-anchor="middle">الشبكية</text>
            </g>

            <!-- Cornea -->
            <g data-anatomy-part="cornea" class="anat-hotspot" tabindex="0" role="button" aria-label="القرنية">
              <path d="M 294 134 C 258 158 258 232 294 256" fill="#bae6fd" fill-opacity="0.55" stroke="#0284c7" stroke-width="4"/>
              <text class="anat-label" x="258" y="122" fill="#0369a1" font-size="11.5" font-weight="800" text-anchor="middle">القرنية</text>
            </g>

            <!-- Iris & Pupil -->
            <g data-anatomy-part="iris" class="anat-hotspot" tabindex="0" role="button" aria-label="القزحية والبؤبؤ">
              <rect x="288" y="138" width="10" height="34" rx="4" fill="#1d4ed8"/>
              <rect x="288" y="218" width="10" height="34" rx="4" fill="#1d4ed8"/>
              <text class="anat-label" x="275" y="276" fill="#1e40af" font-size="11" font-weight="800" text-anchor="middle">القزحية والبؤبؤ</text>
            </g>

            <!-- Eye Crystalline Lens -->
            <g data-anatomy-part="eye_lens" class="anat-hotspot" tabindex="0" role="button" aria-label="عدسة العين البلورية">
              <path d="M 312 136 Q 336 195 312 254 Q 288 195 312 136 Z" fill="#7dd3fc" fill-opacity="0.78" stroke="#0284c7" stroke-width="2.5"/>
              <text class="anat-label" x="330" y="120" fill="#0369a1" font-size="11.5" font-weight="800" text-anchor="middle">عدسة العين</text>
            </g>

            <!-- Corrective Lens (Medical Lens) -->
            <g data-anatomy-part="corrective_lens" class="anat-hotspot" tabindex="0" role="button" aria-label="العدسة الطبية المصححة" opacity="${showLens ? '1' : '0.32'}">
              <path d="${lensShape}" fill="${showLens ? '#a7f3d0' : '#e2e8f0'}" fill-opacity="0.82" stroke="${showLens ? '#059669' : '#94a3b8'}" stroke-width="2.5" stroke-dasharray="${showLens ? 'none' : '5 4'}"/>
              <text class="anat-label" x="166" y="114" fill="${showLens ? '#047857' : '#64748b'}" font-size="11.5" font-weight="800" text-anchor="middle">${showLens ? (mode === 'myopia' ? 'عدسة مقعرة مصححة' : 'عدسة محدبة مصححة') : 'موضع العدسة الطبية'}</text>
            </g>

            <!-- Light Rays -->
            <g pointer-events="none">
              <line x1="35" y1="${yTop}" x2="166" y2="${yTop}" stroke="#f59e0b" stroke-width="3"/>
              <line x1="35" y1="195" x2="${focusX}" y2="195" stroke="${rayColor}" stroke-width="2" stroke-dasharray="5 3"/>
              <line x1="35" y1="${yBot}" x2="166" y2="${yBot}" stroke="#f59e0b" stroke-width="3"/>

              <line x1="166" y1="${yTop}" x2="312" y2="${lensEdgeTop}" stroke="#f59e0b" stroke-width="3"/>
              <line x1="166" y1="${yBot}" x2="312" y2="${lensEdgeBot}" stroke="#f59e0b" stroke-width="3"/>

              <line x1="312" y1="${lensEdgeTop}" x2="${focusX}" y2="195" stroke="${rayColor}" stroke-width="3"/>
              <line x1="312" y1="${lensEdgeBot}" x2="${focusX}" y2="195" stroke="${rayColor}" stroke-width="3"/>

              <!-- Focal point -->
              <circle cx="${focusX}" cy="195" r="7" fill="${rayColor}" stroke="#ffffff" stroke-width="2"/>
              <rect x="${focusX - 66}" y="208" width="132" height="22" rx="6" fill="${focusOnRetina ? '#dcfce7' : '#fee2e2'}" stroke="${rayColor}" stroke-width="1.2"/>
              <text x="${focusX}" y="223" fill="${focusOnRetina ? '#166534' : '#991b1b'}" font-size="10.5" font-weight="800" text-anchor="middle">${focusLabel}</text>
            </g>

            <!-- Footer -->
            <rect x="25" y="340" width="630" height="36" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
            <text x="340" y="363" fill="#334155" font-size="11.5" font-weight="700" text-anchor="middle">اضغط على أي جزء من العين للتشريح المفصل، أو جرّب تبديل الحالة والعدسة الطبية في وضع «كيف يعمل؟»</text>
          </svg>
        `;
      }
    },

    // =====================================================================
    // 3. علم الأحياء: التشريح التفاعلي لكائن اليوغلينا (تغذية مزدوجة)
    // =====================================================================
    {
      id: 'anatomy_bio_euglena',
      currId: 11,
      subjectKey: 'biology',
      subjectLabel: 'علم الأحياء',
      icon: '🦠',
      accent: '#16a34a',
      lessonIds: [11031, 11033],
      title: 'التشريح التفاعلي لكائن اليوغلينا (تغذية نباتية وحيوانية)',
      subtitle: 'استكشف عضيات السوطيات، وقارن سلوكها بين ضوء النهار والظلام',
      keywords: [
        'يوغلينا', 'اليوغلينا', 'السوط', 'البقعة العينية', 'البقعه العينيه',
        'بلاستيدات', 'طليعيات', 'السوطيات', 'انشطار ثنائي طولي', 'القشيرة'
      ],
      parts: [
        {
          id: 'flagellum',
          name: 'السوط',
          en: 'Flagellum',
          icon: '〰️',
          short: 'زائدة خيطية طويلة تدور لدفع اليوغلينا في الماء.',
          desc: 'عضو الحركة الرئيسي في اليوغلينا؛ يبرز من مقدمة الخلية عند القمع ويمكّنها من السباحة بحرية ونشاط في المياه العذبة (صفة حيوانية).',
          examNote: 'تنتمي اليوغلينا إلى شعبة السوطيات ضمن مملكة الطليعيات لأن وسيلة حركتها هي السوط.',
          hint: 'الخيط الطويل المتموّج الخارج من مقدمة الجسم.'
        },
        {
          id: 'eyespot',
          name: 'البقعة العينية',
          en: 'Eyespot / Stigma',
          icon: '🔴',
          short: 'بقعة صبغية حمراء حساسة للضوء توجّه الكائن نحوه.',
          desc: 'تستشعر شدة الضوء واتجاهه لتقود السوط في توجيه اليوغلينا نحو المنطقة المضيئة لإجراء عملية البناء الضوئي بكفاءة.',
          examNote: 'سؤال مهم: ما وظيفة البقعة العينية في اليوغلينا؟ الجواب: تحسس الضوء وتوجيه الكائن نحو مصدره.',
          hint: 'النقطة الحمراء القريبة من قاعدة السوط.'
        },
        {
          id: 'chloroplasts',
          name: 'البلاستيدات الخضراء',
          en: 'Chloroplasts',
          icon: '🌿',
          short: 'تحتوي على صبغة الكلوروفيل لصنع الغذاء بالبناء الضوئي.',
          desc: 'تعمل نهاراً عند توفر الضوء لصنع الغذاء من الماء وثنائي أكسيد الكربون، مما يمنح اليوغلينا تغذية ذاتية تشبه النباتات.',
          examNote: 'تجمع اليوغلينا صفات النبات والحيوان: نباتية لامتلاكها البلاستيدات الخضراء، وحيوانية لحركتها بالسوط وغياب الجدار السيليلوزي.',
          hint: 'الأجسام الخضراء البيضوية المنتشرة داخل السيتوبلازم.'
        },
        {
          id: 'nucleus',
          name: 'النواة الحقيقية والنوية',
          en: 'Nucleus & Nucleolus',
          icon: '🧬',
          short: 'تحمل المادة الوراثية وتنظّم التكاثر والأنشطة الحيوية.',
          desc: 'نواة مركزية واضحة محاطة بغشاء نووي (حقيقية النواة)، وتنقسم طولياً أثناء التكاثر اللاجنسي بالانشطار الثنائي الطولي.',
          examNote: 'تتكاثر اليوغلينا لاجنسياً بالانشطار الثنائي الطولي (بينما البراميسيوم بالانشطار الثنائي المستعرض).',
          hint: 'الجسم الدائري المركزي الكبير الذي بداخله نقطة داكنة.'
        },
        {
          id: 'contractile_vacuole',
          name: 'الفجوة المتقلصة',
          en: 'Contractile Vacuole',
          icon: '💧',
          short: 'تطرد الماء الزائد للحفاظ على التوازن الأسموزي.',
          desc: 'تجمع الماء الزائد المتسرب إلى داخل الخلية من المياه العذبة وتضخه إلى الخارج باستمرار لحماية اليوغلينا من الانفجار.',
          examNote: 'توجد الفجوة المتقلصة في الطليعيات التي تعيش في المياه العذبة (الأميبا، البراميسيوم، واليوغلينا).',
          hint: 'الدائرة الزرقاء المائية القريبة من مقدمة الخلية.'
        },
        {
          id: 'pellicle',
          name: 'القشيرة المرنة (الغشاء)',
          en: 'Pellicle',
          icon: '🫧',
          short: 'غلاف بروتيني مرن يعطي اليوغلينا شكلاً مغزلياً انسيابياً.',
          desc: 'تفتقر اليوغلينا إلى جدار خلوي سيليلوزي سميك، وتمتلك قشيرة مرنة تحافظ على شكلها وتسمح بامتصاص المواد العضوية الذائبة في الظلام.',
          examNote: 'في غياب الضوء تتغذى اليوغلينا تغذية حيوانية غير ذاتية بامتصاص المواد العضوية الذائبة عبر غشائها.',
          hint: 'الغلاف الخارجي المحيط بجسم اليوغلينا.'
        }
      ],
      steps: [
        { title: 'الحركة الموجّهة بالسوط', desc: 'يتحرك السوط في مقدمة الجسم ليدفع اليوغلينا برشاقة في المياه العذبة.', focusPart: 'flagellum', state: { lightMode: 'day' } },
        { title: 'استشعار الضوء بالبقعة العينية', desc: 'تلتقط البقعة العينية الحمراء أشعة الشمس وتوجه اليوغلينا نحو الضوء.', focusPart: 'eyespot', state: { lightMode: 'day' } },
        { title: 'البناء الضوئي نهاراً (صفة نباتية)', desc: 'تنشط البلاستيدات الخضراء في الضوء وتصنع الغذاء ذاتياً وتطلق الأكسجين.', focusPart: 'chloroplasts', state: { lightMode: 'day' } },
        { title: 'الامتصاص في الظلام (صفة حيوانية)', desc: 'عند غياب الضوء تتوقف البلاستيدات، وتمتص الخلية المواد العضوية الذائبة عبر القشيرة.', focusPart: 'pellicle', state: { lightMode: 'night' } }
      ],
      initialState: () => ({ lightMode: 'day' }),
      renderControls(inst) {
        const isDay = inst.state.lightMode === 'day';
        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">بيئة الإضاءة:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${isDay ? 'active' : ''}" data-act="setLight" data-val="day">☀️ وضع النهار (ضوء الشمس)</button>
                <button type="button" class="anatomy-chip-btn ${!isDay ? 'active' : ''}" data-act="setLight" data-val="night">🌙 وضع الليل (الظلام)</button>
              </div>
            </div>
            <div class="anatomy-live-readout" style="border-color:${isDay ? '#16a34a' : '#4f46e5'};">
              <div><strong>نمط التغذية الحالي:</strong> ${isDay ? '🌿 تغذية ذاتية (نباتية) بالبناء الضوئي' : '🍽️ تغذية غير ذاتية (حيوانية) بامتصاص المواد العضوية'}</div>
              <div class="anatomy-readout-badge" style="color:${isDay ? '#15803d' : '#4338ca'};">
                ${isDay ? 'البقعة العينية تقود الخلية نحو الضوء والبلاستيدات تُنتج الغذاء.' : 'في الظلام تتعطل البلاستيدات وتمتص القشيرة المواد العضوية المذابة في الماء.'}
              </div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setLight') inst.state.lightMode = val;
      },
      renderSvg(inst, pfx) {
        const isDay = inst.state.lightMode === 'day';
        const bgStart = isDay ? '#f0fdf4' : '#0f172a';
        const bgEnd = isDay ? '#dcfce7' : '#1e293b';
        const bodyFill = isDay ? '#bbf7d0' : '#334155';
        const bodyStroke = isDay ? '#15803d' : '#38bdf8';
        const chloroFill = isDay ? '#16a34a' : '#475569';
        const labelColor = isDay ? '#0f172a' : '#f1f5f9';

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <defs>
              <linearGradient id="${pfx}_ebg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="${bgStart}"/>
                <stop offset="100%" stop-color="${bgEnd}"/>
              </linearGradient>
              <marker id="${pfx}_arrFood" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b"/>
              </marker>
            </defs>
            <rect width="680" height="390" rx="10" fill="url(#${pfx}_ebg)"/>
            <rect x="20" y="14" width="640" height="36" rx="8" fill="${isDay ? '#15803d' : '#3730a3'}"/>
            <text x="340" y="37" fill="#ffffff" font-size="14" font-weight="800" text-anchor="middle">${isDay ? '☀️ اليوغلينا نهاراً: بناء ضوئي ذاتي (صفة نباتية)' : '🌙 اليوغلينا ليلاً: امتصاص المواد العضوية (صفة حيوانية)'}</text>

            ${isDay ? `
              <!-- Sunlight Rays -->
              <g pointer-events="none">
                <circle cx="80" cy="88" r="24" fill="#fde047" stroke="#f59e0b" stroke-width="2.5"/>
                <line x1="108" y1="98" x2="175" y2="148" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="6 4"/>
                <line x1="98" y1="115" x2="165" y2="164" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="6 4"/>
                <text x="80" y="126" fill="#b45309" font-size="11" font-weight="800" text-anchor="middle">أشعة الضوء</text>
              </g>
            ` : `
              <!-- Organic Nutrients in Dark Water -->
              <g pointer-events="none">
                <circle cx="290" cy="78" r="8" fill="#fbbf24"/>
                <circle cx="385" cy="74" r="7" fill="#fb923c"/>
                <circle cx="430" cy="312" r="8" fill="#fbbf24"/>
                <circle cx="305" cy="316" r="7" fill="#fb923c"/>
                <line x1="295" y1="88" x2="320" y2="132" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="4 3" marker-end="url(#${pfx}_arrFood)"/>
                <line x1="385" y1="84" x2="385" y2="134" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="4 3" marker-end="url(#${pfx}_arrFood)"/>
                <line x1="426" y1="302" x2="405" y2="262" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="4 3" marker-end="url(#${pfx}_arrFood)"/>
                <text x="345" y="72" fill="#fde68a" font-size="11.5" font-weight="800" text-anchor="middle">مواد عضوية مذابة تُمتص عبر القشيرة</text>
              </g>
            `}

            <!-- Flagellum -->
            <g data-anatomy-part="flagellum" class="anat-hotspot anat-wiggle" tabindex="0" role="button" aria-label="السوط">
              <path d="M 156 195 Q 112 150 86 196 T 34 195" fill="none" stroke="#eab308" stroke-width="5.5" stroke-linecap="round"/>
              <path d="M 156 195 Q 112 150 86 196 T 34 195" fill="none" stroke="transparent" stroke-width="18"/>
              <text class="anat-label" x="92" y="232" fill="${isDay ? '#a16207' : '#fde047'}" font-size="12" font-weight="800" text-anchor="middle">السوط (حركة)</text>
            </g>

            <!-- Pellicle / Outer Body -->
            <g data-anatomy-part="pellicle" class="anat-hotspot" tabindex="0" role="button" aria-label="القشيرة وغشاء الخلية">
              <path d="M 154 195 C 166 136, 260 112, 390 128 C 510 144, 588 175, 620 198 C 588 225, 510 256, 390 264 C 260 274, 166 248, 154 195 Z" fill="${bodyFill}" stroke="${bodyStroke}" stroke-width="4.5"/>
              <text class="anat-label" x="520" y="132" fill="${labelColor}" font-size="11.5" font-weight="800" text-anchor="middle">القشيرة المرنة</text>
            </g>

            <!-- Reservoir & Eyespot -->
            <ellipse cx="182" cy="195" rx="18" ry="12" fill="${isDay ? '#86efac' : '#475569'}" stroke="${bodyStroke}" stroke-width="1.5" pointer-events="none"/>
            <g data-anatomy-part="eyespot" class="anat-hotspot" tabindex="0" role="button" aria-label="البقعة العينية">
              <circle cx="204" cy="166" r="12" fill="#ef4444" stroke="#ffffff" stroke-width="2"/>
              <text class="anat-label" x="204" y="144" fill="${isDay ? '#dc2626' : '#fca5a5'}" font-size="11.5" font-weight="800" text-anchor="middle">البقعة العينية</text>
            </g>

            <!-- Contractile Vacuole -->
            <g data-anatomy-part="contractile_vacuole" class="anat-hotspot" tabindex="0" role="button" aria-label="الفجوة المتقلصة">
              <circle cx="222" cy="218" r="18" fill="#bae6fd" stroke="#0284c7" stroke-width="2.5"/>
              <circle cx="222" cy="218" r="7" fill="#38bdf8"/>
              <text class="anat-label" x="215" y="256" fill="${isDay ? '#0369a1' : '#7dd3fc'}" font-size="11.5" font-weight="800" text-anchor="middle">الفجوة المتقلصة</text>
            </g>

            <!-- Chloroplasts -->
            <g data-anatomy-part="chloroplasts" class="anat-hotspot" tabindex="0" role="button" aria-label="البلاستيدات الخضراء">
              <ellipse cx="290" cy="162" rx="22" ry="11" fill="${chloroFill}" stroke="#14532d" stroke-width="1.5"/>
              <ellipse cx="310" cy="230" rx="22" ry="11" fill="${chloroFill}" stroke="#14532d" stroke-width="1.5"/>
              <ellipse cx="445" cy="164" rx="22" ry="11" fill="${chloroFill}" stroke="#14532d" stroke-width="1.5"/>
              <ellipse cx="455" cy="224" rx="22" ry="11" fill="${chloroFill}" stroke="#14532d" stroke-width="1.5"/>
              <ellipse cx="525" cy="196" rx="20" ry="10" fill="${chloroFill}" stroke="#14532d" stroke-width="1.5"/>
              <text class="anat-label" x="305" y="138" fill="${isDay ? '#14532d' : '#86efac'}" font-size="11.5" font-weight="800" text-anchor="middle">البلاستيدات الخضراء</text>
            </g>

            <!-- Nucleus -->
            <g data-anatomy-part="nucleus" class="anat-hotspot" tabindex="0" role="button" aria-label="النواة الحقيقية">
              <ellipse cx="372" cy="195" rx="34" ry="27" fill="#a7f3d0" stroke="#047857" stroke-width="3"/>
              <circle cx="372" cy="195" r="12" fill="#065f46"/>
              <text class="anat-label" x="372" y="242" fill="${isDay ? '#065f46' : '#6ee7b7'}" font-size="12" font-weight="800" text-anchor="middle">النواة والنوية</text>
            </g>

            <rect x="25" y="340" width="630" height="36" rx="8" fill="${isDay ? '#ffffff' : '#0f172a'}" stroke="${isDay ? '#bbf7d0' : '#334155'}" stroke-width="1.2"/>
            <text x="340" y="363" fill="${labelColor}" font-size="11.5" font-weight="700" text-anchor="middle">${isDay ? '💡 نهاراً: بناء ضوئي ذاتي (مثل النباتات) • التكاثر بالانشطار الثنائي الطولي' : '💡 ليلاً: تتوقف البلاستيدات وتمتص اليوغلينا الغذاء المذاب عبر القشيرة (مثل الحيوانات)'}</text>
          </svg>
        `;
      }
    },

    // =====================================================================
    // 4. الكيمياء: تشريح الذرة وتكوين الرابطة الأيونية (NaCl)
    // =====================================================================
    {
      id: 'anatomy_chem_ionic_bond',
      currId: 10,
      subjectKey: 'chemistry',
      subjectLabel: 'الكيمياء',
      icon: '⚛️',
      accent: '#059669',
      lessonIds: [10011, 10012, 10013],
      title: 'تشريح الذرة وتكوين الرابطة الأيونية (ملح الطعام NaCl)',
      subtitle: 'تتبّع أغلفة الإلكترونات وانتقال إلكترون التكافؤ لتكوين الأيون الموجب والسالب',
      keywords: [
        'رابطة ايونية', 'رابطه ايونيه', 'الرابطة الايونية', 'ايون موجب', 'ايون سالب',
        'صوديوم', 'كلور', 'nacl', 'اغلفة الكترونية', 'غلاف التكافؤ',
        'بناء ذري', 'الكترون التكافؤ', 'تأين'
      ],
      parts: [
        {
          id: 'na_nucleus',
          name: 'نواة ذرة الصوديوم (Na = 11)',
          en: 'Sodium Nucleus (+11p)',
          icon: '🟠',
          short: 'تحتوي 11 بروتوناً موجباً وتتحكم بشحنة الذرة.',
          desc: 'تتركز في مركز ذرة الصوديوم وتحمل 11 شحنة موجبة. عندما تفقد الذرة إلكتروناً واحداً تصبح شحنة البروتونات الموجبة أكبر من الإلكترونات فتتكوّن شحنة (+1).',
          examNote: 'العدد الذري للصوديوم = 11، وتوزيعه الإلكتروني (2, 8, 1) لذلك يميل لفقد إلكترون واحد.',
          hint: 'المركز البرتقالي داخل ذرة الصوديوم اليسرى.'
        },
        {
          id: 'na_shells',
          name: 'الأغلفة الداخلية للصوديوم (K=2, L=8)',
          en: 'Inner Shells (K, L)',
          icon: '⭕',
          short: 'تحتوي 10 إلكترونات مشبعة ومستقرة (2 في الأول، 8 في الثاني).',
          desc: 'بعد فقد إلكترون الغلاف الثالث (M) يصبح الغلاف الثاني (L) المشبع بـ 8 إلكترونات هو الغلاف الخارجي المستقر لأيون الصوديوم الموجب Na⁺.',
          examNote: 'تسعى الذرات في التفاعل الكيميائي للوصول إلى الترتيب الإلكتروني المستقر (غلاف خارجي مشبع بـ 8 إلكترونات).',
          hint: 'الحلقات الداخلية المحيطة بنواة الصوديوم.'
        },
        {
          id: 'valence_electron',
          name: 'إلكترون التكافؤ المنتقل (M=1)',
          en: 'Valence Electron',
          icon: '⚡',
          short: 'الإلكترون الوحيد في الغلاف الخارجي للصوديوم وينتقل إلى الكلور.',
          desc: 'لأن جذبه للنواة ضعيف وسهولة فقده عالية، ينتقل هذا الإلكترون كلياً من غلاف التكافؤ الثالث للصوديوم إلى غلاف التكافؤ للكلور.',
          examNote: 'في الرابطة الأيونية يحدث انتقال كلي لإلكترون (أو أكثر) من الفلز إلى اللافلز، وليس مشاركة.',
          hint: 'الإلكترون المتوهج الذي يقفز من الصوديوم نحو الكلور.'
        },
        {
          id: 'cl_nucleus',
          name: 'نواة ذرة الكلور (Cl = 17)',
          en: 'Chlorine Nucleus (+17p)',
          icon: '🟢',
          short: 'تحتوي 17 بروتوناً موجباً وتجذب إلكترونات التكافؤ بقوة.',
          desc: 'مركز ذرة الكلور اللافلزية؛ بعد اكتسابها إلكتروناً يصبح لديها 18 إلكتروناً مقابل 17 بروتوناً فتظهر شحنة سالبة (-1) وتتحول إلى أيون الكلوريد Cl⁻.',
          examNote: 'الذرة التي تكتسب إلكترونات تتحول إلى أيون سالب الشحنة (Anion).',
          hint: 'المركز الأخضر داخل ذرة الكلور اليمنى.'
        },
        {
          id: 'cl_outer',
          name: 'غلاف التكافؤ للكلور (7 → 8 إلكترونات)',
          en: 'Chlorine Valence Shell',
          icon: '🧲',
          short: 'يمتلك 7 إلكترونات ويحتاج لإلكترون واحد فقط ليكتمل (8).',
          desc: 'اللافلزات ذات الأغلفة شبه الممتلئة (5، 6، 7 إلكترونات) تميل لاكتساب الإلكترونات لتحقيق الاستقرار الثماني.',
          examNote: 'عدد التأكسد للكلور في ملح الطعام هو (-1) وللصوديوم (+1).',
          hint: 'الغلاف الخارجي الكبير حول ذرة الكلور.'
        },
        {
          id: 'ionic_attraction',
          name: 'التجاذب الكهربائي وتكوّن NaCl',
          en: 'Ionic Bond Attraction',
          icon: '🔗',
          short: 'قوة الجذب الكهروستاتيكية بين الأيون الموجب Na⁺ والسالب Cl⁻.',
          desc: 'تنشأ الرابطة الأيونية نتيجة تجاذب الشحنتين المختلفتين (موجبة وسالبة) مكونةً شبكة بلورية صلبة متماسكة لملح الطعام (كلوريد الصوديوم).',
          examNote: 'تمتاز المركبات الأيونية بدرجات انصهار وغليان عالية، ومحاليلها المائية موصلة للتيار الكهربائي.',
          hint: 'منطقة التجاذب والشحنات (+ / -) بين الأيونين في المنتصف.'
        }
      ],
      steps: [
        { title: '1. ذرتان متعادلتان (Na و Cl)', desc: 'الصوديوم (2,8,1) يمتلك إلكتروناً زائداً، والكلور (2,8,7) ينقصه إلكترون واحد للاستقرار.', focusPart: 'na_nucleus', state: { stage: 1 } },
        { title: '2. انتقال إلكترون التكافؤ', desc: 'ينتقل إلكترون الغلاف الخارجي من ذرة الصوديوم الفلزية إلى ذرة الكلور اللافلزية.', focusPart: 'valence_electron', state: { stage: 2 } },
        { title: '3. تكون الأيونات المستقرة (Na⁺ و Cl⁻)', desc: 'يصبح الصوديوم أيوناً موجباً (2,8) والكلور أيون كلوريد سالباً (2,8,8) وكلاهما مستقر.', focusPart: 'cl_outer', state: { stage: 3 } },
        { title: '4. التجاذب وتكوّن ملح الطعام NaCl', desc: 'تتجاذب الشحنتان المختلفتان بقوة كهربائية لتكوين الرابطة الأيونية في بلورة NaCl.', focusPart: 'ionic_attraction', state: { stage: 4 } }
      ],
      initialState: () => ({ stage: 2 }),
      renderControls(inst) {
        const st = inst.state.stage;
        const descMap = {
          1: 'ذرتان متعادلتان كهربائياً: Na (11 إلكترون) و Cl (17 إلكترون).',
          2: 'انتقال إلكترون التكافؤ الوحيد من غلاف الصوديوم (M) نحو غلاف الكلور الخارجي.',
          3: 'تكوّن أيون الصوديوم الموجب Na⁺ (2,8) وأيون الكلوريد السالب Cl⁻ (2,8,8).',
          4: 'نشوء التجاذب الكهروستاتيكي (الرابطة الأيونية) وتكوّن مركب NaCl المستقر.'
        };
        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">مرحلة التفاعل:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${st === 1 ? 'active' : ''}" data-act="setStage" data-val="1">1. قبل التفاعل</button>
                <button type="button" class="anatomy-chip-btn ${st === 2 ? 'active' : ''}" data-act="setStage" data-val="2">2. انتقال الإلكترون</button>
                <button type="button" class="anatomy-chip-btn ${st === 3 ? 'active' : ''}" data-act="setStage" data-val="3">3. الأيونات المستقرة</button>
                <button type="button" class="anatomy-chip-btn ${st === 4 ? 'active' : ''}" data-act="setStage" data-val="4">4. الرابطة NaCl</button>
              </div>
            </div>
            <div class="anatomy-live-readout" style="border-color:#059669;">
              <div class="anatomy-readout-badge" style="color:#047857;">⚛️ ${descMap[st]}</div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setStage') inst.state.stage = Number(val) || 1;
      },
      renderSvg(inst, pfx) {
        const st = inst.state.stage;
        const naHasOuter = st <= 2;
        const electronInFlight = st === 2;
        const clGained = st >= 3;
        const showBond = st === 4;

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <defs>
              <linearGradient id="${pfx}_cbg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ecfdf5"/>
                <stop offset="100%" stop-color="#f0f9ff"/>
              </linearGradient>
              <marker id="${pfx}_arrTrans" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/>
              </marker>
            </defs>
            <rect width="680" height="390" rx="10" fill="url(#${pfx}_cbg)"/>
            <rect x="20" y="14" width="640" height="36" rx="8" fill="#047857"/>
            <text x="340" y="37" fill="#ffffff" font-size="14" font-weight="800" text-anchor="middle">تكوين الرابطة الأيونية في كلوريد الصوديوم (Na + Cl → Na⁺Cl⁻)</text>

            <!-- Sodium (Left, cx=165, cy=195) -->
            <g data-anatomy-part="na_shells" class="anat-hotspot" tabindex="0" role="button" aria-label="الأغلفة الداخلية للصوديوم">
              <circle cx="165" cy="195" r="46" fill="none" stroke="#0284c7" stroke-width="2.2"/>
              <circle cx="165" cy="195" r="78" fill="none" stroke="#0284c7" stroke-width="2.2"/>
              ${naHasOuter ? `<circle cx="165" cy="195" r="108" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="${st === 2 ? '5 4' : 'none'}"/>` : ''}
              <!-- K=2 -->
              <circle cx="165" cy="149" r="5.5" fill="#0284c7"/>
              <circle cx="165" cy="241" r="5.5" fill="#0284c7"/>
              <!-- L=8 -->
              <circle cx="165" cy="117" r="5.5" fill="#0284c7"/><circle cx="165" cy="273" r="5.5" fill="#0284c7"/>
              <circle cx="87" cy="195" r="5.5" fill="#0284c7"/><circle cx="243" cy="195" r="5.5" fill="#0284c7"/>
              <circle cx="110" cy="140" r="5.5" fill="#0284c7"/><circle cx="220" cy="140" r="5.5" fill="#0284c7"/>
              <circle cx="110" cy="250" r="5.5" fill="#0284c7"/><circle cx="220" cy="250" r="5.5" fill="#0284c7"/>
            </g>

            <g data-anatomy-part="na_nucleus" class="anat-hotspot" tabindex="0" role="button" aria-label="نواة ذرة الصوديوم">
              <circle cx="165" cy="195" r="24" fill="#f97316" stroke="#c2410c" stroke-width="2.5"/>
              <text x="165" y="199" fill="#ffffff" font-size="12" font-weight="900" text-anchor="middle">${st >= 3 ? 'Na⁺' : 'Na'}</text>
              <text class="anat-label" x="165" y="325" fill="#c2410c" font-size="12" font-weight="800" text-anchor="middle">${st >= 3 ? 'أيون الصوديوم Na⁺ (2,8)' : 'ذرة الصوديوم Na (2,8,1)'}</text>
            </g>

            <!-- Valence Electron (transfers from Na to Cl) -->
            <g data-anatomy-part="valence_electron" class="anat-hotspot" tabindex="0" role="button" aria-label="إلكترون التكافؤ المنتقل">
              ${st === 1 ? `
                <circle cx="273" cy="195" r="9" fill="#ef4444" stroke="#ffffff" stroke-width="2"/>
                <text class="anat-label" x="273" y="176" fill="#dc2626" font-size="11" font-weight="800" text-anchor="middle">e⁻ تكافؤ</text>
              ` : ''}
              ${electronInFlight ? `
                <path d="M 273 185 Q 332 105 390 185" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-dasharray="6 4" marker-end="url(#${pfx}_arrTrans)"/>
                <circle cx="332" cy="144" r="10" fill="#ef4444" stroke="#fef08a" stroke-width="2.5"/>
                <text class="anat-label" x="332" y="122" fill="#dc2626" font-size="11.5" font-weight="800" text-anchor="middle">انتقال إلكترون (e⁻)</text>
              ` : ''}
              ${clGained ? `
                <circle cx="397" cy="195" r="9" fill="#ef4444" stroke="#fef08a" stroke-width="2"/>
              ` : ''}
            </g>

            <!-- Chlorine (Right, cx=505, cy=195) -->
            <g data-anatomy-part="cl_outer" class="anat-hotspot" tabindex="0" role="button" aria-label="غلاف التكافؤ للكلور">
              <circle cx="505" cy="195" r="44" fill="none" stroke="#059669" stroke-width="2"/>
              <circle cx="505" cy="195" r="76" fill="none" stroke="#059669" stroke-width="2"/>
              <circle cx="505" cy="195" r="108" fill="none" stroke="${clGained ? '#059669' : '#10b981'}" stroke-width="3"/>
              <!-- K=2 -->
              <circle cx="505" cy="151" r="5" fill="#059669"/><circle cx="505" cy="239" r="5" fill="#059669"/>
              <!-- L=8 (4 main + 4 diag) -->
              <circle cx="505" cy="119" r="5" fill="#059669"/><circle cx="505" cy="271" r="5" fill="#059669"/>
              <circle cx="429" cy="195" r="5" fill="#059669"/><circle cx="581" cy="195" r="5" fill="#059669"/>
              <circle cx="451" cy="141" r="5" fill="#059669"/><circle cx="559" cy="141" r="5" fill="#059669"/>
              <circle cx="451" cy="249" r="5" fill="#059669"/><circle cx="559" cy="249" r="5" fill="#059669"/>
              <!-- M=7 original -->
              <circle cx="505" cy="87" r="6" fill="#047857"/><circle cx="505" cy="303" r="6" fill="#047857"/>
              <circle cx="613" cy="195" r="6" fill="#047857"/>
              <circle cx="429" cy="119" r="6" fill="#047857"/><circle cx="581" cy="119" r="6" fill="#047857"/>
              <circle cx="429" cy="271" r="6" fill="#047857"/><circle cx="581" cy="271" r="6" fill="#047857"/>
              ${!clGained ? `<circle cx="397" cy="195" r="8" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="3 3"/>` : ''}
            </g>

            <g data-anatomy-part="cl_nucleus" class="anat-hotspot" tabindex="0" role="button" aria-label="نواة ذرة الكلور">
              <circle cx="505" cy="195" r="24" fill="#16a34a" stroke="#14532d" stroke-width="2.5"/>
              <text x="505" y="199" fill="#ffffff" font-size="12" font-weight="900" text-anchor="middle">${clGained ? 'Cl⁻' : 'Cl'}</text>
              <text class="anat-label" x="505" y="325" fill="#065f46" font-size="12" font-weight="800" text-anchor="middle">${clGained ? 'أيون الكلوريد Cl⁻ (2,8,8)' : 'ذرة الكلور Cl (2,8,7)'}</text>
            </g>

            <!-- Ionic Attraction Indicator -->
            <g data-anatomy-part="ionic_attraction" class="anat-hotspot" tabindex="0" role="button" aria-label="التجاذب الكهربائي وتكون NaCl">
              <rect x="285" y="166" width="96" height="58" rx="10" fill="${showBond ? '#fef3c7' : '#ffffff'}" fill-opacity="${showBond ? '0.95' : '0.65'}" stroke="${showBond ? '#d97706' : '#94a3b8'}" stroke-width="2" stroke-dasharray="${showBond ? 'none' : '4 3'}"/>
              <text x="333" y="191" fill="${showBond ? '#b45309' : '#475569'}" font-size="13" font-weight="900" text-anchor="middle">${showBond ? 'Na⁺ ⇄ Cl⁻' : 'تجاذب أيوني'}</text>
              <text class="anat-label" x="333" y="211" fill="${showBond ? '#92400e' : '#64748b'}" font-size="10.5" font-weight="800" text-anchor="middle">${showBond ? 'رابطة أيونية NaCl' : 'أيون موجب + سالب'}</text>
            </g>

            <rect x="25" y="342" width="630" height="34" rx="8" fill="#ffffff" stroke="#a7f3d0" stroke-width="1.2"/>
            <text x="340" y="364" fill="#065f46" font-size="11.5" font-weight="700" text-anchor="middle">مبدأ الثبات الكيميائي: يفقد الصوديوم إلكترونه الوحيد ليشبع غلافه، ويكتسبه الكلور ليكمل 8 إلكترونات</text>
          </svg>
        `;
      }
    },

    // =====================================================================
    // 5. الكيمياء: مختبر مقياس الرقم الهيدروجيني (pH) والدلائل
    // =====================================================================
    {
      id: 'anatomy_chem_ph_scale',
      currId: 10,
      subjectKey: 'chemistry',
      subjectLabel: 'الكيمياء',
      icon: '🧪',
      accent: '#0d9488',
      lessonIds: [10061, 10062, 10065],
      title: 'مختبر مقياس الرقم الهيدروجيني (pH) والدلائل الكيميائية',
      subtitle: 'حرّك منزلق pH من 0 إلى 14 وشاهد تغيّر لون المحلول وورقة عباد الشمس والفينولفثالين',
      keywords: [
        'ph', 'الرقم الهيدروجيني', 'الاس الهيدروجيني', 'عباد الشمس', 'فينولفثالين',
        'حامض', 'حوامض', 'قاعدة', 'قواعد', 'تعادل', 'دلائل كيميائية', 'دلائل كيميائيه'
      ],
      parts: [
        {
          id: 'ph_bar',
          name: 'شريط مقياس pH (0 إلى 14)',
          en: 'pH Scale Bar',
          icon: '🌈',
          short: 'مقياس رقمي يحدّد درجة الحموضة أو القاعدية من 0 إلى 14.',
          desc: 'كل قيمة أقل من 7 تدل على وسط حامضي، والقيمة 7 تماماً تدل على التعادل، وكل قيمة أكبر من 7 تدل على وسط قاعدي.',
          examNote: 'تزداد قوة الحامض كلما اقترب الرقم الهيدروجيني من الصفر، وتزداد قوة القاعدة كلما اقترب من 14.',
          hint: 'الشريط اللوني المدرّج بالأرقام من 0 إلى 14 أعلى المختبر.'
        },
        {
          id: 'beaker',
          name: 'كأس المحلول وأيونات H⁺ و OH⁻',
          en: 'Solution Beaker & Ions',
          icon: '🧫',
          short: 'يُظهر التوازن بين أيونات الهيدروجين H⁺ والهيدروكسيد OH⁻.',
          desc: 'في المحاليل الحامضية يطغى تركيز أيونات H⁺ الموجبة، وفي المتعادلة يتساويان تماماً، وفي القاعدية يطغى تركيز أيونات OH⁻ السالبة.',
          examNote: 'وفق نظرية أرهينيوس: الحامض يطلق أيون H⁺ في الماء، والقاعدة تطلق أيون OH⁻.',
          hint: 'الكأس الزجاجي المحتوي على السائل والأيونات في الوسط.'
        },
        {
          id: 'litmus_strip',
          name: 'ورقتا عباد الشمس (الحمراء والزرقاء)',
          en: 'Litmus Paper Strips',
          icon: '📜',
          short: 'دليل طبيعي يتلون بالأحمر في الحوامض والأزرق في القواعد.',
          desc: 'الحامض يحوّل ورقة عباد الشمس الزرقاء إلى حمراء، والقاعدة تحوّل الحمراء إلى زرقاء، أما الماء المتعادل فلا يغيّر أياً منهما.',
          examNote: 'للحفظ السريع: حامض = حاء مع أحمر | قاعدة = أزرق (أو تبقى الزرقاء زرقاء وتزرقّ الحمراء).',
          hint: 'الشريطان الورقيان المغموسان يمين الكأس.'
        },
        {
          id: 'phenolphthalein',
          name: 'دليل الفينولفثالين',
          en: 'Phenolphthalein Indicator',
          icon: '💧',
          short: 'يبقى عديم اللون في الحوامض والمتعادل، ويتحول للوردي في القواعد.',
          desc: 'دليل كيميائي مختبري حساس جداً للقواعد؛ يظل شفافاً عديم اللون من pH 0 حتى 8، وينقلب إلى اللون الوردي القرمزي عند pH ≥ 9.',
          examNote: 'يُستخدم الفينولفثالين للتمييز الدقيق بين المحلول القاعدي (وردي) والحامضي أو المتعادل (عديم اللون).',
          hint: 'القطارة والدورق الصغير في الجانب الأيسر من المختبر.'
        },
        {
          id: 'examples_card',
          name: 'تطبيقات وأمثلة من الحياة اليومية',
          en: 'Daily Life Examples',
          icon: '🍋',
          short: 'مواد حامضية ومتعادلة وقاعدية شائعة وقيم pH الخاصة بها.',
          desc: 'مثل عصارة المعدة (pH≈1) والليمون (pH≈2) والخل (pH≈3) والماء المقطر (pH=7) ومحلول الصابون (pH≈10) وهيدروكسيد الصوديوم (pH≈13).',
          examNote: 'يتراوح الرقم الهيدروجيني لدم الإنسان الطبيعي بين 7.35 و 7.45 (متعادل يميل قليلاً للقاعدية).',
          hint: 'لوحة العينة والمثال الحياتي أسفل الكأس.'
        }
      ],
      steps: [
        { title: 'الوسط الحامضي القوي (pH = 2)', desc: 'تركيز أيونات H⁺ مرتفع جداً؛ يحمّر ورقة عباد الشمس الزرقاء ويبقى الفينولفثالين عديم اللون.', focusPart: 'litmus_strip', state: { ph: 2 } },
        { title: 'نقطة التعادل (pH = 7)', desc: 'يتساوى تركيز H⁺ مع OH⁻ كما في الماء المقطر؛ لا يتغير لون أي من الدلائل.', focusPart: 'beaker', state: { ph: 7 } },
        { title: 'الوسط القاعدي (pH = 11)', desc: 'يطغى أيون OH⁻؛ يزرقّ ورقة عباد الشمس الحمراء ويتحوّل الفينولفثالين إلى الوردي القرمزي.', focusPart: 'phenolphthalein', state: { ph: 11 } },
        { title: 'قراءة شريط الـ pH الكامل', desc: 'يُمكّن الشريط الملون من المقارنة السريعة لقوة الحامض أو القاعدة وتحديد المادة.', focusPart: 'ph_bar', state: { ph: 13 } }
      ],
      initialState: () => ({ ph: 2 }),
      renderControls(inst) {
        const ph = inst.state.ph;
        const info = ph < 3 ? 'حامض قوي' : (ph < 7 ? 'حامض ضعيف' : (ph === 7 ? 'متعادل تماماً' : (ph <= 10 ? 'قاعدة ضعيفة' : 'قاعدة قوية')));
        const badgeColor = ph < 7 ? '#dc2626' : (ph === 7 ? '#16a34a' : '#2563eb');
        const samples = [
          [1, 'عصارة معدة (1)'],
          [2, 'ليمون (2)'],
          [3, 'خل (3)'],
          [7, 'ماء مقطر (7)'],
          [10, 'صابون (10)'],
          [13, 'NaOH (13)']
        ];
        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-sliders-grid">
              <label class="anatomy-slider-item" style="grid-column: 1 / -1;">
                <span>قيمة الرقم الهيدروجيني (pH): <strong>${ph}</strong> (${info})</span>
                <input type="range" min="0" max="14" step="1" value="${ph}" data-slider="ph">
              </label>
            </div>
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">عينات سريعة:</span>
              <div class="anatomy-btn-group">
                ${samples.map(([v, lbl]) => `
                  <button type="button" class="anatomy-chip-btn ${ph === v ? 'active' : ''}" data-act="setPh" data-val="${v}">${lbl}</button>
                `).join('')}
              </div>
            </div>
            <div class="anatomy-live-readout" style="border-color:${badgeColor};">
              <div><strong>عباد الشمس:</strong> ${ph < 7 ? '🔴 تتحول الزرقاء إلى حمراء' : (ph === 7 ? '⚪ لا يتغير اللون' : '🔵 تتحول الحمراء إلى زرقاء')}</div>
              <div><strong>الفينولفثالين:</strong> ${ph >= 9 ? '💗 وردي قرمزي' : '💧 عديم اللون (شفاف)'}</div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setPh' || act === 'ph') inst.state.ph = Math.max(0, Math.min(14, Number(val)));
      },
      renderSvg(inst, pfx) {
        const ph = inst.state.ph;
        const phColors = [
          '#b91c1c', '#dc2626', '#ea580c', '#f59e0b', '#eab308', '#a3e635', '#65a30d',
          '#16a34a',
          '#14b8a6', '#06b6d4', '#0284c7', '#2563eb', '#4f46e5', '#7c3aed', '#6b21a8'
        ];
        const sampleNames = [
          'بطارية حامضية (0)', 'عصارة المعدة (1)', 'عصير الليمون (2)', 'الخل المنزلي (3)',
          'عصير الطماطم (4)', 'القهوة السوداء (5)', 'الحليب الطازج (6)', 'الماء المقطر النقي (7)',
          'ماء البحر (8)', 'صودا الخبز (9)', 'محلول الصابون (10)', 'الأمونيا المنزلية (11)',
          'مبيض الغسيل (12)', 'هيدروكسيد الصوديوم (13)', 'قلوي كاوٍ مركز (14)'
        ];
        const curColor = phColors[ph] || '#16a34a';
        const pointerX = 48 + ph * 41.7 + 19;
        const isAcid = ph < 7;
        const isNeutral = ph === 7;
        const blueTip = isAcid ? '#ef4444' : '#2563eb';
        const redTip = (!isAcid && !isNeutral) ? '#2563eb' : '#ef4444';
        const phenColor = ph >= 9 ? '#ec4899' : '#e2e8f0';
        const hCount = isAcid ? 5 : (isNeutral ? 3 : 1);
        const ohCount = isAcid ? 1 : (isNeutral ? 3 : 5);

        const bars = phColors.map((c, idx) => {
          const x = 48 + idx * 41.7;
          return `
            <rect x="${x.toFixed(1)}" y="74" width="39" height="30" rx="4" fill="${c}" stroke="${idx === ph ? '#0f172a' : 'none'}" stroke-width="${idx === ph ? '2.5' : '0'}"/>
            <text x="${(x + 19.5).toFixed(1)}" y="94" fill="#ffffff" font-size="12" font-weight="900" text-anchor="middle">${idx}</text>
          `;
        }).join('');

        let ionHtml = '';
        for (let i = 0; i < hCount; i++) {
          const ix = 262 + (i * 29) % 120;
          const iy = 212 + ((i * 23) % 58);
          ionHtml += `<circle cx="${ix}" cy="${iy}" r="11" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/><text x="${ix}" y="${iy + 4}" fill="#991b1b" font-size="10" font-weight="900" text-anchor="middle">H⁺</text>`;
        }
        for (let i = 0; i < ohCount; i++) {
          const ox = 278 + (i * 31) % 122;
          const oy = 225 + ((i * 19) % 56);
          ionHtml += `<circle cx="${ox}" cy="${oy}" r="12" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/><text x="${ox}" y="${oy + 4}" fill="#1e40af" font-size="9.5" font-weight="900" text-anchor="middle">OH⁻</text>`;
        }

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <rect width="680" height="390" rx="10" fill="#f8fafc"/>
            <rect x="20" y="14" width="640" height="36" rx="8" fill="#0f766e"/>
            <text x="340" y="37" fill="#ffffff" font-size="14" font-weight="800" text-anchor="middle">مختبر مقياس الرقم الهيدروجيني (pH = ${ph}) والكشف بالدلائل الكيميائية</text>

            <!-- pH Scale Bar -->
            <g data-anatomy-part="ph_bar" class="anat-hotspot" tabindex="0" role="button" aria-label="شريط مقياس الرقم الهيدروجيني">
              ${bars}
              <polygon points="${pointerX},106 ${pointerX - 8},120 ${pointerX + 8},120" fill="#0f172a"/>
              <text class="anat-label" x="140" y="66" fill="#dc2626" font-size="11.5" font-weight="800" text-anchor="middle">حامضي (H⁺ أكثر)</text>
              <text class="anat-label" x="340" y="66" fill="#16a34a" font-size="11.5" font-weight="800" text-anchor="middle">متعادل (7)</text>
              <text class="anat-label" x="540" y="66" fill="#2563eb" font-size="11.5" font-weight="800" text-anchor="middle">قاعدي (OH⁻ أكثر)</text>
            </g>

            <!-- Phenolphthalein Indicator (Left) -->
            <g data-anatomy-part="phenolphthalein" class="anat-hotspot" tabindex="0" role="button" aria-label="دليل الفينولفثالين">
              <rect x="38" y="148" width="155" height="145" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
              <path d="M 103 168 L 127 168 L 127 190 L 148 232 Q 152 246 136 246 L 94 246 Q 78 246 82 232 L 103 190 Z" fill="${phenColor}" stroke="#475569" stroke-width="2.2"/>
              <text class="anat-label" x="115" y="268" fill="#0f172a" font-size="11.5" font-weight="800" text-anchor="middle">الفينولفثالين</text>
              <text x="115" y="284" fill="${ph >= 9 ? '#be185d' : '#475569'}" font-size="11" font-weight="800" text-anchor="middle">${ph >= 9 ? 'وردي قرمزي (قاعدة)' : 'عديم اللون'}</text>
            </g>

            <!-- Solution Beaker (Center) -->
            <g data-anatomy-part="beaker" class="anat-hotspot" tabindex="0" role="button" aria-label="كأس المحلول والأيونات">
              <rect x="235" y="150" width="210" height="145" rx="8" fill="#ffffff" stroke="#64748b" stroke-width="3"/>
              <rect x="239" y="196" width="202" height="95" rx="5" fill="${curColor}" fill-opacity="0.28"/>
              ${ionHtml}
              <text class="anat-label" x="340" y="175" fill="#0f172a" font-size="12" font-weight="800" text-anchor="middle">كأس المحلول (pH = ${ph})</text>
            </g>

            <!-- Litmus Paper Strips (Right) -->
            <g data-anatomy-part="litmus_strip" class="anat-hotspot" tabindex="0" role="button" aria-label="ورقتا عباد الشمس">
              <rect x="485" y="148" width="155" height="145" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
              <!-- Blue paper -->
              <rect x="522" y="166" width="24" height="46" fill="#2563eb" rx="2"/>
              <rect x="522" y="212" width="24" height="32" fill="${blueTip}" rx="2"/>
              <!-- Red paper -->
              <rect x="576" y="166" width="24" height="46" fill="#ef4444" rx="2"/>
              <rect x="576" y="212" width="24" height="32" fill="${redTip}" rx="2"/>
              <text class="anat-label" x="562" y="268" fill="#0f172a" font-size="11.5" font-weight="800" text-anchor="middle">ورقتا عباد الشمس</text>
              <text x="562" y="284" fill="${isAcid ? '#dc2626' : (isNeutral ? '#16a34a' : '#2563eb')}" font-size="11" font-weight="800" text-anchor="middle">${isAcid ? 'تحمّر الزرقاء' : (isNeutral ? 'ثبات اللونين' : 'تزرقّ الحمراء')}</text>
            </g>

            <!-- Daily Life Example Card (Bottom) -->
            <g data-anatomy-part="examples_card" class="anat-hotspot" tabindex="0" role="button" aria-label="أمثلة من الحياة اليومية">
              <rect x="38" y="308" width="602" height="66" rx="10" fill="#ffffff" stroke="${curColor}" stroke-width="2"/>
              <text x="340" y="335" fill="${curColor}" font-size="13.5" font-weight="900" text-anchor="middle">🧪 مثال عند pH = ${ph}: ${sampleNames[ph]}</text>
              <text class="anat-label" x="340" y="358" fill="#475569" font-size="11.5" font-weight="700" text-anchor="middle">انقر على أي جزء في المختبر لفهم آلية عمل الدلائل والأيونات</text>
            </g>
          </svg>
        `;
      }
    },

    // =====================================================================
    // 6. اللغة العربية: تشريح الميزان الصرفي والجملة الإعرابية
    // =====================================================================
    {
      id: 'anatomy_arabic_morphology_syntax',
      currId: 4,
      subjectKey: 'arabic',
      subjectLabel: 'اللغة العربية',
      icon: '🖋️',
      accent: '#b45309',
      lessonIds: [4033, 4013, 4023, 4053],
      title: 'التشريح التفاعلي للميزان الصرفي والجملة الإعرابية',
      subtitle: 'تفكيك الكلمة إلى جذرها وحروف الزيادة والحذف، أو تحليل الجملة إعرابياً بالنقر',
      keywords: [
        'الميزان الصرفي', 'ميزان صرفي', 'سألتمونيها', 'حروف الزيادة',
        'اعراب', 'إعراب', 'تشريح الجملة', 'الاسماء الخمسة', 'الأسماء الخمسة',
        'نائب الفاعل', 'علامات الاعراب', 'وزن الكلمة'
      ],
      parts: [
        {
          id: 'root_fa',
          name: 'فاء الكلمة (الأصل الأول)',
          en: 'First Root Letter (ف)',
          icon: '1️⃣',
          short: 'تقابل الحرف الأصلي الأول من جذر الكلمة وتُضبط بحركته.',
          desc: 'كل فعل ثلاثي مجرد يُوزن بـ (فَعَلَ)، فيقابل الحرف الأصلي الأولُ الفاءَ في الميزان الصرفي.',
          examNote: 'إذا حُذف الحرف الأصلي الأول من الفعل (مثل: وَقَفَ ← قِفْ) حُذفت الفاء من الميزان (عِلْ).',
          hint: 'البطاقة المقابلة لحرف (ف) في الميزان الصرفي.'
        },
        {
          id: 'root_ayn',
          name: 'عين الكلمة (الأصل الثاني)',
          en: 'Second Root Letter (ع)',
          icon: '2️⃣',
          short: 'تقابل الحرف الأصلي الثاني وتنقل حركتها إلى الميزان.',
          desc: 'العمود الفقري للكلمة الثلاثية؛ تختلف حركتها في الماضي والمضارع (فَعَلَ / فَعِلَ / فَعُلَ) وتنعكس مباشرة في الميزان.',
          examNote: 'تُنقل الحركات والسكنات من الكلمة الموزونة إلى الميزان الصرفي بدقة تامة.',
          hint: 'البطاقة المقابلة لحرف (ع) في الميزان الصرفي.'
        },
        {
          id: 'root_lam',
          name: 'لام الكلمة (الأصل الثالث)',
          en: 'Third Root Letter (ل)',
          icon: '3️⃣',
          short: 'تقابل الحرف الأصلي الثالث في آخر الجذر الثلاثي.',
          desc: 'الحرف الثالث من الجذر الأصلي. وفي الفعل الرباعي المجرد (مثل دَحْرَجَ) يُقابل الحرف الرابع بلام ثانية (فَعْلَلَ).',
          examNote: 'انتبه: لام الكلمة هي الحرف الأخير من الجذر، وليست بالضرورة آخر حرف في الكلمة المزيدة.',
          hint: 'البطاقة المقابلة لحرف (ل) في الميزان الصرفي.'
        },
        {
          id: 'extra_letters',
          name: 'حروف الزيادة (سألتمونيها)',
          en: 'Augmented Letters',
          icon: '➕',
          short: 'حروف زائدة على الجذر تنزل بلفظها كما هي في الميزان.',
          desc: 'مجموعة في عبارة «سألتمونيها»؛ عند وزن كلمة مزيدة مثل (اِسْتَغْفَرَ) نضع الحروف الزائدة (ا، س، ت) في موضعها بالضبط: اِسْتَفْعَلَ.',
          examNote: 'الزيادة بالتضعيف (مثل عَلَّمَ) تقابل بتضعيف الحرف المقابل في الميزان (فَعَّلَ).',
          hint: 'البطاقات البنفسجية للحروف الزائدة عن الجذر.'
        },
        {
          id: 'deleted_letter',
          name: 'موضع الحذف الصرفي',
          en: 'Deleted Root Letter',
          icon: '✂️',
          short: 'ما يُحذف من أصل الكلمة يُحذف ما يقابله في الميزان.',
          desc: 'في أفعال الأمر والمضارع المجزوم المعتلة المثال أو الأجوف (مثل قِفْ من وَقَفَ، وقُلْ من قَالَ) يحذف حرف العلة ومعه مقابله في الميزان.',
          examNote: 'قِفْ = عِلْ | قُلْ = فُلْ | بِعْ = فِلْ | قِ = عِ.',
          hint: 'البطاقة الحمراء المتقطعة التي تشير إلى الحرف المحذوف.'
        },
        {
          id: 'final_weight',
          name: 'الوزن الصرفي النهائي / اللام الثانية',
          en: 'Final Pattern',
          icon: '⚖️',
          short: 'الميزان الكلي الناتج بعد مطابقة الأصول والزيادة والحذف.',
          desc: 'يجمع بين حروف الجذر (ف ع ل) وأحرف الزيادة والحركات ليعطي القالب القياسي الدقيق للكلمة.',
          examNote: 'الرباعي المجرد مثل (دَحْرَجَ، زَلْزَلَ) يُوزن على (فَعْلَلَ) بزيادة لام ثانية.',
          hint: 'البطاقة الذهبية للوزن الكلي أو اللام الثانية في الرباعي.'
        }
      ],
      syntaxParts: [
        { id: 'tok_1', name: 'المسند / المبتدأ (الكلمة الأولى)', en: 'First Constituent', icon: '1️⃣', short: 'الفعل أو المبتدأ الذي تبدأ به الجملة.', desc: 'يمثل الركن الأول في الجملة العربية ويحدد نوعها (فعلية أو اسمية) وما تطلبه من معمولات.', examNote: 'الفعل المبني للمجهول يرفع نائب فاعل بعده، والاسم المثنى يرفع بالألف.', hint: 'البطاقة الأولى من جهة اليمين.' },
        { id: 'tok_2', name: 'الفاعل / نائب الفاعل / الخبر (الكلمة الثانية)', en: 'Subject / Predicate', icon: '2️⃣', short: 'الركن المرفوع المكمل للجملة.', desc: 'قد يكون فاعلاً من الأسماء الخمسة (يرفع بالواو) أو نائب فاعل أو خبراً مثنى (يرفع بالألف).', examNote: 'الأسماء الخمسة (أبو، أخو، حمو، فو، ذو) تُرفع بالواو وتُنصب بالألف وتُجر بالياء.', hint: 'البطاقة الثانية في الجملة.' },
        { id: 'tok_3', name: 'المضاف إليه / المتمّم (الكلمة الثالثة)', en: 'Complement / Modifier', icon: '3️⃣', short: 'ما يرتبط بالكلمة السابقة من إضافة أو تأكيد.', desc: 'الضمائر المتصلة بالأسماء (مثل الكاف في أخوك) تكون دائماً في محل جر بالإضافة.', examNote: 'يشترط لإعراب الأسماء الخمسة بالحروف أن تكون مفردة ومكبرة ومضافة لغير ياء المتكلم.', hint: 'البطاقة الثالثة في الجملة.' },
        { id: 'tok_4', name: 'الحال / الفضلة المنصوبة', en: 'Adverbial (Hal)', icon: '4️⃣', short: 'اسم نكرة منصوب يبيّن هيئة صاحبه.', desc: 'يصلح أن يكون جواباً لسؤال (كيف؟)؛ ففي «جاء أخوك مسروراً» كيف جاء؟ الجواب: مسروراً.', examNote: 'صاحب الحال يكون معرفة دائماً، والحال يكون نكرة منصوبة.', hint: 'البطاقة الرابعة عند توفرها في الجملة.' }
      ],
      getQuizParts(inst) {
        const subTab = inst.state.subTab || 'morphology';
        if (subTab === 'syntax') {
          const sent = ARABIC_SYNTAX_SENTENCES[inst.state.sentenceId] || ARABIC_SYNTAX_SENTENCES.asmaa5;
          return sent.tokens.map((t, i) => ({
            id: t.id,
            name: `${t.text} (${t.roleTitle})`,
            short: t.irab,
            hint: `الكلمة رقم ${i + 1} في الجملة: ${t.sign}`
          }));
        }
        const wordObj = ARABIC_MORPH_WORDS[inst.state.wordId] || ARABIC_MORPH_WORDS.istaghfara;
        const usedRoles = new Set(wordObj.letters.map(l => l.role));
        return this.parts.filter(p => usedRoles.has(p.id));
      },
      steps: [
        { title: '1. وزن الثلاثي المجرد (كَتَبَ = فَعَلَ)', desc: 'نُقابل الحروف الثلاثة الأصلية بحروف الميزان (ف، ع، ل) مع الحركات.', focusPart: 'root_fa', state: { subTab: 'morphology', wordId: 'kataba' } },
        { title: '2. وزن المزيد (اِسْتَغْفَرَ = اِسْتَفْعَلَ)', desc: 'نُبقي حروف الجذر (ف، ع، ل) وننزل حروف الزيادة (ا، س، ت) بلفظها.', focusPart: 'extra_letters', state: { subTab: 'morphology', wordId: 'istaghfara' } },
        { title: '3. الحذف في الميزان (قِفْ = عِلْ)', desc: 'إذا حُذفت الواو (فاء الكلمة) من أصل (وَقَفَ)، حُذفت الفاء من الميزان.', focusPart: 'deleted_letter', state: { subTab: 'morphology', wordId: 'qif' } },
        { title: '4. تشريح الجملة والإعراب الفرعي', desc: 'ننقر على كل كلمة في «جاءَ أخوكَ مسروراً» لربط الفعل والفاعل والمضاف والحال.', focusPart: 'tok_2', state: { subTab: 'syntax', sentenceId: 'asmaa5' } }
      ],
      initialState: (opts) => {
        const lid = Number(opts && opts.lessonId);
        const startSyntax = (lid === 4013 || lid === 4023 || lid === 4053);
        const sentenceId = lid === 4053 ? 'naib' : (lid === 4013 ? 'muthanna' : 'asmaa5');
        return {
          subTab: startSyntax ? 'syntax' : 'morphology',
          wordId: 'istaghfara',
          sentenceId
        };
      },
      renderControls(inst) {
        const st = inst.state;
        const isMorph = st.subTab !== 'syntax';
        const wordObj = ARABIC_MORPH_WORDS[st.wordId] || ARABIC_MORPH_WORDS.istaghfara;
        const sentObj = ARABIC_SYNTAX_SENTENCES[st.sentenceId] || ARABIC_SYNTAX_SENTENCES.asmaa5;
        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">القسم:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${isMorph ? 'active' : ''}" data-act="setSubTab" data-val="morphology">⚖️ الميزان الصرفي</button>
                <button type="button" class="anatomy-chip-btn ${!isMorph ? 'active' : ''}" data-act="setSubTab" data-val="syntax">📝 تشريح الجملة الإعرابية</button>
              </div>
            </div>
            ${isMorph ? `
              <div class="anatomy-ctrl-row">
                <span class="anatomy-ctrl-label">اختر كلمة:</span>
                <div class="anatomy-btn-group">
                  ${Object.values(ARABIC_MORPH_WORDS).map(w => `
                    <button type="button" class="anatomy-chip-btn ${st.wordId === w.id ? 'active' : ''}" data-act="setWord" data-val="${w.id}">${w.word}</button>
                  `).join('')}
                </div>
              </div>
              <div class="anatomy-live-readout" style="border-color:#b45309;">
                <div><strong>${wordObj.word} ← ${wordObj.weight}</strong> (${wordObj.ruleTitle})</div>
                <div class="anatomy-readout-badge" style="color:#92400e;">${wordObj.summary}</div>
              </div>
            ` : `
              <div class="anatomy-ctrl-row">
                <span class="anatomy-ctrl-label">اختر جملة:</span>
                <div class="anatomy-btn-group">
                  ${Object.values(ARABIC_SYNTAX_SENTENCES).map(sn => `
                    <button type="button" class="anatomy-chip-btn ${st.sentenceId === sn.id ? 'active' : ''}" data-act="setSentence" data-val="${sn.id}">${sn.sentence}</button>
                  `).join('')}
                </div>
              </div>
              <div class="anatomy-live-readout" style="border-color:#b45309;">
                <div><strong>الموضوع:</strong> ${sentObj.topic}</div>
                <div class="anatomy-readout-badge" style="color:#92400e;">${sentObj.ruleNote}</div>
              </div>
            `}
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setSubTab') {
          inst.state.subTab = val;
          inst.selectedPartId = null;
          if (inst.mode === 'quiz') inst.quiz = null;
        } else if (act === 'setWord') {
          inst.state.wordId = val;
          inst.selectedPartId = null;
          if (inst.mode === 'quiz') inst.quiz = null;
        } else if (act === 'setSentence') {
          inst.state.sentenceId = val;
          inst.selectedPartId = null;
          if (inst.mode === 'quiz') inst.quiz = null;
        }
      },
      findPartInfo(inst, partId) {
        if (inst.state.subTab === 'syntax') {
          const sent = ARABIC_SYNTAX_SENTENCES[inst.state.sentenceId] || ARABIC_SYNTAX_SENTENCES.asmaa5;
          const tok = sent.tokens.find(t => t.id === partId);
          if (tok) {
            return {
              id: tok.id,
              name: `${tok.text} — ${tok.roleTitle}`,
              en: tok.sign,
              icon: '📝',
              short: tok.irab,
              desc: `${tok.irab}\nالعلامة الإعرابية: ${tok.sign}.`,
              examNote: sent.ruleNote
            };
          }
        } else {
          const wordObj = ARABIC_MORPH_WORDS[inst.state.wordId] || ARABIC_MORPH_WORDS.istaghfara;
          const letterHit = wordObj.letters.find(l => l.role === partId);
          const base = this.parts.find(p => p.id === partId);
          if (base && letterHit) {
            return {
              ...base,
              name: `${base.name}: «${letterHit.ch}» ⇠ «${letterHit.w}»`,
              desc: `${letterHit.note}\n\n${base.desc}`
            };
          }
          if (base) return base;
        }
        return null;
      },
      renderSvg(inst, pfx) {
        const st = inst.state;
        if (st.subTab === 'syntax') {
          const sent = ARABIC_SYNTAX_SENTENCES[st.sentenceId] || ARABIC_SYNTAX_SENTENCES.asmaa5;
          const n = sent.tokens.length;
          const cardW = n === 2 ? 220 : (n === 3 ? 172 : 136);
          const gap = 22;
          const totalW = n * cardW + (n - 1) * gap;
          const startX = (680 - totalW) / 2;
          // Arabic RTL order: index 0 on the right!
          const posMap = {};
          const cardsSvg = sent.tokens.map((tok, idx) => {
            const rtlIdx = (n - 1) - idx;
            const x = startX + rtlIdx * (cardW + gap);
            const y = 138;
            posMap[tok.id] = { cx: x + cardW / 2, x, y, w: cardW };
            return `
              <g data-anatomy-part="${tok.id}" class="anat-hotspot" tabindex="0" role="button" aria-label="${escAttr(tok.text + ' ' + tok.roleTitle)}">
                <rect x="${x}" y="${y}" width="${cardW}" height="122" rx="12" fill="#ffffff" stroke="#d97706" stroke-width="2.5"/>
                <rect x="${x}" y="${y}" width="${cardW}" height="32" rx="12" fill="#fef3c7"/>
                <text class="anat-label" x="${x + cardW / 2}" y="${y + 21}" fill="#92400e" font-size="11.5" font-weight="800" text-anchor="middle">${tok.roleTitle}</text>
                <text x="${x + cardW / 2}" y="${y + 72}" fill="#0f172a" font-size="22" font-weight="900" text-anchor="middle">${tok.text}</text>
                <rect x="${x + 8}" y="${y + 90}" width="${cardW - 16}" height="22" rx="6" fill="#fffbeb" stroke="#fde68a"/>
                <text class="anat-label" x="${x + cardW / 2}" y="${y + 105}" fill="#b45309" font-size="10.5" font-weight="800" text-anchor="middle">${tok.sign}</text>
              </g>
            `;
          }).join('');

          const linksSvg = sent.tokens.map(tok => {
            if (!tok.linkTo || !posMap[tok.id] || !posMap[tok.linkTo]) return '';
            const a = posMap[tok.id];
            const b = posMap[tok.linkTo];
            const midX = (a.cx + b.cx) / 2;
            return `
              <path d="M ${a.cx} 136 Q ${midX} 74 ${b.cx} 136" fill="none" stroke="#b45309" stroke-width="2.5" stroke-dasharray="5 3" marker-end="url(#${pfx}_arrAr)"/>
              <rect x="${midX - 42}" y="78" width="84" height="20" rx="6" fill="#fef3c7" stroke="#f59e0b"/>
              <text class="anat-label" x="${midX}" y="92" fill="#92400e" font-size="10" font-weight="800" text-anchor="middle">${tok.linkLabel}</text>
            `;
          }).join('');

          return `
            <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
              <defs>
                <marker id="${pfx}_arrAr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/>
                </marker>
              </defs>
              <rect width="680" height="390" rx="10" fill="#fffbeb"/>
              <rect x="20" y="14" width="640" height="36" rx="8" fill="#b45309"/>
              <text x="340" y="37" fill="#ffffff" font-size="14" font-weight="800" text-anchor="middle">تشريح الجملة الإعرابية: ${sent.sentence}</text>
              <g pointer-events="none">${linksSvg}</g>
              ${cardsSvg}
              <rect x="30" y="290" width="620" height="76" rx="10" fill="#ffffff" stroke="#fde68a" stroke-width="1.5"/>
              <text x="340" y="318" fill="#92400e" font-size="13" font-weight="900" text-anchor="middle">📌 القاعدة الإعرابية: ${sent.topic}</text>
              <text x="340" y="346" fill="#334155" font-size="11.5" font-weight="700" text-anchor="middle">انقر على أي كلمة في الجملة لإظهار موقعها الإعرابي وعلامتها وسببها</text>
            </svg>
          `;
        }

        // Morphology SVG
        const wordObj = ARABIC_MORPH_WORDS[st.wordId] || ARABIC_MORPH_WORDS.istaghfara;
        const letters = wordObj.letters;
        const n = letters.length;
        const boxW = Math.min(92, Math.floor(560 / n) - 12);
        const gap = 12;
        const totalW = n * boxW + (n - 1) * gap;
        const startX = (680 - totalW) / 2;

        const colsSvg = letters.map((lt, idx) => {
          const rtlIdx = (n - 1) - idx;
          const x = startX + rtlIdx * (boxW + gap);
          const isExtra = lt.role === 'extra_letters';
          const isDeleted = Boolean(lt.deleted);
          const fillTop = isDeleted ? '#fee2e2' : (isExtra ? '#f3e8ff' : '#dcfce7');
          const strokeTop = isDeleted ? '#dc2626' : (isExtra ? '#7e22ce' : '#16a34a');
          const textTop = isDeleted ? '#991b1b' : (isExtra ? '#6b21a8' : '#166534');
          const tag = isDeleted ? 'محذوف' : (isExtra ? 'زائد' : 'أصلي');

          return `
            <g data-anatomy-part="${lt.role}" class="anat-hotspot" tabindex="0" role="button" aria-label="${escAttr(lt.label)}">
              <!-- Top: Word letter -->
              <rect x="${x}" y="82" width="${boxW}" height="74" rx="10" fill="${fillTop}" stroke="${strokeTop}" stroke-width="2.5" stroke-dasharray="${isDeleted ? '5 4' : 'none'}"/>
              <text x="${x + boxW / 2}" y="124" fill="${textTop}" font-size="24" font-weight="900" text-anchor="middle">${lt.ch}</text>
              <text class="anat-label" x="${x + boxW / 2}" y="146" fill="${textTop}" font-size="10.5" font-weight="800" text-anchor="middle">${tag}</text>

              <!-- Arrow -->
              <line x1="${x + boxW / 2}" y1="158" x2="${x + boxW / 2}" y2="198" stroke="${strokeTop}" stroke-width="2.5" marker-end="url(#${pfx}_arrMorph)"/>

              <!-- Bottom: Weight letter -->
              <rect x="${x}" y="202" width="${boxW}" height="70" rx="10" fill="#ffffff" stroke="${strokeTop}" stroke-width="2.5" stroke-dasharray="${isDeleted ? '5 4' : 'none'}"/>
              <text class="anat-label" x="${x + boxW / 2}" y="244" fill="${textTop}" font-size="24" font-weight="900" text-anchor="middle">${lt.w}</text>
              <text class="anat-label" x="${x + boxW / 2}" y="264" fill="#475569" font-size="9.5" font-weight="700" text-anchor="middle">${isDeleted ? 'يُحذف بالميزان' : (isExtra ? 'ينزل بلفظه' : 'مقابل الأصل')}</text>
            </g>
          `;
        }).join('');

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <defs>
              <marker id="${pfx}_arrMorph" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/>
              </marker>
            </defs>
            <rect width="680" height="390" rx="10" fill="#fffbeb"/>
            <rect x="20" y="14" width="640" height="36" rx="8" fill="#b45309"/>
            <text x="340" y="37" fill="#ffffff" font-size="14" font-weight="800" text-anchor="middle">تشريح الميزان الصرفي: «${wordObj.word}» ⇠ وزنه «${wordObj.weight}»</text>

            ${colsSvg}

            <g data-anatomy-part="final_weight" class="anat-hotspot" tabindex="0" role="button" aria-label="الوزن الصرفي النهائي">
              <rect x="70" y="294" width="540" height="76" rx="12" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
              <text x="340" y="324" fill="#92400e" font-size="15" font-weight="900" text-anchor="middle">الكلمة: ${wordObj.word}  ═  الوزن الصرفي: ${wordObj.weight}</text>
              <text class="anat-label" x="340" y="352" fill="#475569" font-size="11.5" font-weight="700" text-anchor="middle">أحرف الزيادة مجموعة في «سألتمونيها» • الأخضر: حروف الجذر (ف ع ل) • البنفسجي: زائد • الأحمر: محذوف</text>
            </g>
          </svg>
        `;
      }
    }
  ];

  function getAll() {
    return MODELS.slice();
  }

  function getById(id) {
    return MODELS.find(m => m.id === id) || null;
  }

  function getForLesson(currId, lessonId) {
    const cid = Number(currId);
    const lid = Number(lessonId);
    if (!cid || !lid) return [];
    return MODELS.filter(m => m.currId === cid && Array.isArray(m.lessonIds) && m.lessonIds.includes(lid));
  }

  function getForSubject(subjectKeyOrCurrId) {
    const sk = subjectKeyFromInput(subjectKeyOrCurrId);
    if (!sk) return [];
    return MODELS.filter(m => m.subjectKey === sk);
  }

  function resolveForTutor({ currId, lessonId, query, content } = {}) {
    const sk = subjectKeyFromInput(currId);
    if (!sk) return null;
    const candidates = getForSubject(sk);
    if (candidates.length === 0) return null;

    const qNorm = normAr(query || '');
    const cNorm = normAr(content || '');
    const combined = `${qNorm} ${cNorm}`.trim();
    if (!combined) return null;

    let bestModel = null;
    let bestScore = 0;

    candidates.forEach(m => {
      let score = 0;
      let qHits = 0;
      let cHits = 0;
      (m.keywords || []).forEach(kw => {
        const kwN = normAr(kw);
        if (!kwN) return;
        if (qNorm.includes(kwN)) {
          qHits++;
          score += (kwN.length >= 6 ? 12 : 8);
        } else if (cNorm.includes(kwN)) {
          cHits++;
          score += (kwN.length >= 6 ? 5 : 3);
        }
      });
      if (lessonId && Array.isArray(m.lessonIds) && m.lessonIds.includes(Number(lessonId)) && (qHits > 0 || cHits >= 2)) {
        score += 4;
      }
      // عتبة واضحة تمنع الظهور العشوائي في الأسئلة غير ذات الصلة
      const passes = (qHits >= 1) || (cHits >= 2 && score >= 10);
      if (passes && score > bestScore) {
        bestScore = score;
        bestModel = m;
      }
    });

    return bestModel;
  }

  function getActivePartsList(inst) {
    const m = inst.model;
    if (typeof m.getQuizParts === 'function') {
      return m.getQuizParts(inst);
    }
    return m.parts || [];
  }

  function getPartDetails(inst, partId) {
    const m = inst.model;
    if (typeof m.findPartInfo === 'function') {
      const custom = m.findPartInfo(inst, partId);
      if (custom) return custom;
    }
    const list = getActivePartsList(inst);
    return list.find(p => p.id === partId) || (m.parts || []).find(p => p.id === partId) || null;
  }

  function ensureQuizState(inst) {
    const parts = getActivePartsList(inst);
    if (!inst.quiz || inst.quiz.total !== parts.length) {
      inst.quiz = {
        queue: shuffleCopy(parts.map(p => p.id)),
        idx: 0,
        score: 0,
        total: parts.length,
        finished: false,
        feedback: null,
        correctIds: []
      };
    }
    return inst.quiz;
  }

  function renderInspectorHTML(inst) {
    const m = inst.model;
    const parts = getActivePartsList(inst);

    if (inst.mode === 'explore') {
      const selectedId = inst.selectedPartId || (parts[0] && parts[0].id);
      const part = selectedId ? getPartDetails(inst, selectedId) : null;
      return `
        <div class="anatomy-inspector-card" dir="rtl">
          ${part ? `
            <div class="anatomy-part-header">
              <span class="anatomy-part-icon" aria-hidden="true">${part.icon || '🔍'}</span>
              <div>
                <h4 class="anatomy-part-title">${escHtml(part.name)}</h4>
                ${part.en ? `<div class="anatomy-part-en" dir="ltr">${escHtml(part.en)}</div>` : ''}
              </div>
            </div>
            <p class="anatomy-part-desc">${escHtml(part.desc || part.short || '')}</p>
            ${part.examNote ? `
              <div class="anatomy-exam-note">
                <strong>💡 ملاحظة امتحانية:</strong> ${escHtml(part.examNote)}
              </div>
            ` : ''}
            <div class="anatomy-part-actions">
              <button type="button" class="btn btn-secondary btn-sm anatomy-speak-btn" data-act="speakPart">
                🔊 استمع للشرح
              </button>
            </div>
          ` : `<p class="anatomy-empty-msg">انقر على أي جزء من الرسم لاستعراض شرحه.</p>`}

          <div class="anatomy-pills-section">
            <div class="anatomy-pills-label">أجزاء المنظومة (انقر للفحص):</div>
            <div class="anatomy-part-pills">
              ${parts.map(p => `
                <button type="button" class="anatomy-part-pill ${selectedId === p.id ? 'active' : ''}" data-act="selectPart" data-part="${escAttr(p.id)}">
                  <span>${p.icon || '•'}</span> ${escHtml(p.name)}
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    if (inst.mode === 'mechanism') {
      const steps = m.steps || [];
      const curStepIdx = Math.max(0, Math.min(steps.length - 1, inst.stepIdx || 0));
      const curStep = steps[curStepIdx];
      const controlsHtml = typeof m.renderControls === 'function' ? m.renderControls(inst) : '';
      return `
        <div class="anatomy-inspector-card" dir="rtl">
          ${controlsHtml}
          ${steps.length > 0 ? `
            <div class="anatomy-steps-box">
              <div class="anatomy-steps-top">
                <span class="anatomy-step-counter">الخطوة ${curStepIdx + 1} من ${steps.length}</span>
                <div class="anatomy-step-nav">
                  <button type="button" class="anatomy-step-btn" data-act="prevStep" ${curStepIdx === 0 ? 'disabled' : ''}>السابق</button>
                  <button type="button" class="anatomy-step-btn" data-act="toggleAuto">${inst.isAutoPlaying ? '⏸ إيقاف' : '▶ تشغيل تلقائي'}</button>
                  <button type="button" class="anatomy-step-btn" data-act="nextStep" ${curStepIdx >= steps.length - 1 ? 'disabled' : ''}>التالي</button>
                </div>
              </div>
              <div class="anatomy-step-title">${escHtml(curStep.title)}</div>
              <p class="anatomy-step-desc">${escHtml(curStep.desc)}</p>
            </div>
          ` : ''}
        </div>
      `;
    }

    // Quiz Mode
    const qz = ensureQuizState(inst);
    if (qz.finished) {
      const pct = Math.round((qz.score / Math.max(1, qz.total)) * 100);
      return `
        <div class="anatomy-inspector-card" dir="rtl">
          <div class="anatomy-quiz-done">
            <div class="anatomy-quiz-trophy">🏆</div>
            <h4>اكتمل اختبار التشريح التفاعلي!</h4>
            <div class="anatomy-quiz-score">النتيجة: <strong>${qz.score} / ${qz.total}</strong> (${pct}%)</div>
            <p>${pct >= 80 ? 'ممتاز! إتقان رائع لأجزاء المنظومة.' : 'جيد! يمكنك إعادة المحاولة أو مراجعة وضع «استكشف الأجزاء».'}</p>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;justify-content:center;">
              <button type="button" class="btn btn-primary btn-sm" data-act="restartQuiz">🔄 إعادة الاختبار</button>
              <button type="button" class="btn btn-secondary btn-sm" data-act="setMode" data-val="explore">🔍 مراجعة الأجزاء</button>
            </div>
          </div>
        </div>
      `;
    }

    const targetId = qz.queue[qz.idx];
    const targetPart = getPartDetails(inst, targetId);
    return `
      <div class="anatomy-inspector-card" dir="rtl">
        <div class="anatomy-quiz-banner">
          <div class="anatomy-quiz-meta">
            <span>السؤال ${qz.idx + 1} من ${qz.total}</span>
            <span>النتيجة: <strong>${qz.score} / ${qz.total}</strong></span>
          </div>
          <div class="anatomy-quiz-prompt">
            🎯 انقر على الرسم لتحديد الجزء المطلوب:
            <strong>${escHtml(targetPart ? targetPart.name : '')}</strong>
          </div>
          ${targetPart && targetPart.hint ? `
            <div class="anatomy-quiz-hint">💡 تلميح: ${escHtml(targetPart.hint)}</div>
          ` : ''}
        </div>
        ${qz.feedback ? `
          <div class="anatomy-quiz-feedback ${qz.feedback.ok ? 'is-ok' : 'is-err'}">
            ${escHtml(qz.feedback.msg)}
          </div>
        ` : ''}
        <div style="margin-top:0.6rem;display:flex;justify-content:space-between;align-items:center;gap:0.4rem;flex-wrap:wrap;">
          <span style="font-size:0.75rem;color:var(--slate-500);">التسميات مخفية مؤقتاً أثناء الاختبار</span>
          <button type="button" class="btn btn-secondary btn-sm" data-act="restartQuiz">🔄 تصفير</button>
        </div>
      </div>
    `;
  }

  function applySvgHotspotStates(inst) {
    const svgWrap = inst.container.querySelector('.anatomy-svg-wrap');
    if (!svgWrap) return;
    svgWrap.classList.toggle('anat-quiz-hide-labels', inst.mode === 'quiz');

    const hotspots = svgWrap.querySelectorAll('[data-anatomy-part]');
    const activeId = inst.mode === 'explore'
      ? (inst.selectedPartId || (getActivePartsList(inst)[0] && getActivePartsList(inst)[0].id))
      : (inst.mode === 'mechanism' && inst.model.steps && inst.model.steps[inst.stepIdx] ? inst.model.steps[inst.stepIdx].focusPart : null);

    hotspots.forEach(el => {
      const pid = el.getAttribute('data-anatomy-part');
      el.classList.toggle('is-selected', Boolean(activeId && pid === activeId));
      if (inst.mode === 'quiz' && inst.quiz) {
        el.classList.toggle('is-quiz-correct', inst.quiz.correctIds.includes(pid));
      } else {
        el.classList.remove('is-quiz-correct', 'is-quiz-wrong');
      }
    });
  }

  function renderInstance(inst) {
    const m = inst.model;
    const opts = inst.options || {};
    const pfx = inst.id;
    const svgHtml = m.renderSvg(inst, pfx);
    const inspectorHtml = renderInspectorHTML(inst);

    inst.container.innerHTML = `
      <div class="anatomy-card ${opts.compact ? 'anatomy-card-compact' : ''}" data-anatomy-instance="${pfx}" style="--anat-accent:${m.accent};">
        <div class="anatomy-header" dir="rtl">
          <div class="anatomy-header-info">
            <span class="anatomy-header-icon" aria-hidden="true">${m.icon}</span>
            <div>
              <div class="anatomy-header-badges">
                <span class="anatomy-subject-badge">${escHtml(m.subjectLabel)}</span>
                <span class="anatomy-type-badge">🧩 تشريح تفاعلي</span>
              </div>
              <h3 class="anatomy-title">${escHtml(m.title)}</h3>
              ${!opts.compact ? `<p class="anatomy-subtitle">${escHtml(m.subtitle)}</p>` : ''}
            </div>
          </div>
          <div class="anatomy-header-actions">
            ${opts.showFullscreenBtn !== false ? `
              <button type="button" class="btn btn-secondary btn-sm anatomy-expand-btn" data-act="openFullscreen" title="عرض في نافذة كاملة">
                ⛶ عرض موسّع
              </button>
            ` : ''}
          </div>
        </div>

        <div class="anatomy-mode-tabs" role="tablist" aria-label="أوضاع التشريح التفاعلي" dir="rtl">
          <button type="button" role="tab" aria-selected="${inst.mode === 'explore'}" class="anatomy-mode-btn ${inst.mode === 'explore' ? 'active' : ''}" data-act="setMode" data-val="explore">🔍 استكشف الأجزاء</button>
          <button type="button" role="tab" aria-selected="${inst.mode === 'mechanism'}" class="anatomy-mode-btn ${inst.mode === 'mechanism' ? 'active' : ''}" data-act="setMode" data-val="mechanism">⚙️ كيف يعمل؟</button>
          <button type="button" role="tab" aria-selected="${inst.mode === 'quiz'}" class="anatomy-mode-btn ${inst.mode === 'quiz' ? 'active' : ''}" data-act="setMode" data-val="quiz">🎯 اختبر نفسك</button>
        </div>

        <div class="anatomy-stage ${opts.compact ? 'anatomy-stage-compact' : ''}">
          <div class="anatomy-svg-wrap">${svgHtml}</div>
          <div class="anatomy-inspector">${inspectorHtml}</div>
        </div>
      </div>
    `;

    applySvgHotspotStates(inst);
    bindInstanceEvents(inst);
  }

  function handleHotspotPick(inst, partId) {
    if (!partId) return;
    if (inst.mode === 'quiz') {
      const qz = ensureQuizState(inst);
      if (qz.finished) return;
      const targetId = qz.queue[qz.idx];
      if (partId === targetId) {
        if (!qz.correctIds.includes(partId)) {
          qz.score++;
          qz.correctIds.push(partId);
        }
        const targetPart = getPartDetails(inst, targetId);
        qz.feedback = { ok: true, msg: `✔️ أحسنت! حدّدت «${targetPart ? targetPart.name : partId}» بدقة.` };
        qz.idx++;
        if (qz.idx >= qz.total) qz.finished = true;
        renderInstance(inst);
      } else {
        const pickedPart = getPartDetails(inst, partId);
        qz.feedback = { ok: false, msg: `❌ هذا الجزء هو «${pickedPart ? pickedPart.name : partId}». حاول مرة أخرى!` };
        renderInstance(inst);
        const wrongEl = inst.container.querySelector(`[data-anatomy-part="${partId}"]`);
        if (wrongEl) {
          wrongEl.classList.add('is-quiz-wrong');
          setTimeout(() => wrongEl.classList.remove('is-quiz-wrong'), 650);
        }
      }
      return;
    }

    if (inst.mode === 'mechanism') {
      // Allow clicking a part in mechanism mode to inspect or stay in mechanism; switch smoothly to explore for that part
      inst.mode = 'explore';
      clearInstanceTimer(inst);
    }
    inst.selectedPartId = partId;
    renderInstance(inst);
  }

  function bindInstanceEvents(inst) {
    const root = inst.container.querySelector(`[data-anatomy-instance="${inst.id}"]`);
    if (!root) return;

    // SVG hotspots
    root.querySelectorAll('[data-anatomy-part]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        handleHotspotPick(inst, el.getAttribute('data-anatomy-part'));
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleHotspotPick(inst, el.getAttribute('data-anatomy-part'));
        }
      });
    });

    // Buttons & actions
    root.querySelectorAll('[data-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-act');
        const val = btn.getAttribute('data-val');

        if (act === 'setMode') {
          clearInstanceTimer(inst);
          inst.mode = val || 'explore';
          if (inst.mode === 'quiz') ensureQuizState(inst);
          renderInstance(inst);
          return;
        }
        if (act === 'selectPart') {
          inst.selectedPartId = btn.getAttribute('data-part');
          renderInstance(inst);
          return;
        }
        if (act === 'speakPart') {
          const part = getPartDetails(inst, inst.selectedPartId || (getActivePartsList(inst)[0] && getActivePartsList(inst)[0].id));
          if (part && typeof speakSnippet === 'function') {
            const textToSpeak = `${part.name}. ${part.desc || part.short || ''} ${part.examNote || ''}`;
            speakSnippet(textToSpeak, 'ar');
          }
          return;
        }
        if (act === 'openFullscreen') {
          if (typeof window.openInteractiveAnatomyModal === 'function') {
            window.openInteractiveAnatomyModal(inst.model.id, inst.options && inst.options.lessonId);
          }
          return;
        }
        if (act === 'restartQuiz') {
          inst.quiz = null;
          ensureQuizState(inst);
          renderInstance(inst);
          return;
        }
        if (act === 'prevStep') {
          clearInstanceTimer(inst);
          inst.stepIdx = Math.max(0, (inst.stepIdx || 0) - 1);
          const step = (inst.model.steps || [])[inst.stepIdx];
          if (step && step.state) Object.assign(inst.state, step.state);
          renderInstance(inst);
          return;
        }
        if (act === 'nextStep') {
          clearInstanceTimer(inst);
          const steps = inst.model.steps || [];
          inst.stepIdx = Math.min(steps.length - 1, (inst.stepIdx || 0) + 1);
          const step = steps[inst.stepIdx];
          if (step && step.state) Object.assign(inst.state, step.state);
          renderInstance(inst);
          return;
        }
        if (act === 'toggleAuto') {
          if (inst.isAutoPlaying) {
            clearInstanceTimer(inst);
            renderInstance(inst);
          } else {
            const steps = inst.model.steps || [];
            if (steps.length === 0) return;
            inst.isAutoPlaying = true;
            if (inst.stepIdx >= steps.length - 1) inst.stepIdx = 0;
            const firstStep = steps[inst.stepIdx];
            if (firstStep && firstStep.state) Object.assign(inst.state, firstStep.state);
            renderInstance(inst);
            inst.timerId = setInterval(() => {
              if (!document.body.contains(inst.container)) {
                clearInstanceTimer(inst);
                return;
              }
              inst.stepIdx = (inst.stepIdx + 1) % steps.length;
              const s = steps[inst.stepIdx];
              if (s && s.state) Object.assign(inst.state, s.state);
              renderInstance(inst);
            }, 2600);
          }
          return;
        }

        if (typeof inst.model.handleControl === 'function') {
          clearInstanceTimer(inst);
          inst.model.handleControl(inst, act, val);
          renderInstance(inst);
        }
      });
    });

    // Range sliders (live update without losing focus abruptly; re-render on change/input cleanly)
    root.querySelectorAll('input[type="range"][data-slider]').forEach(slider => {
      slider.addEventListener('input', () => {
        const key = slider.getAttribute('data-slider');
        clearInstanceTimer(inst);
        if (typeof inst.model.handleControl === 'function') {
          inst.model.handleControl(inst, key, slider.value);
        }
        const activeKey = key;
        renderInstance(inst);
        const newSlider = inst.container.querySelector(`input[type="range"][data-slider="${activeKey}"]`);
        if (newSlider) {
          newSlider.focus();
        }
      });
    });
  }

  function mount(container, anatomyId, options = {}) {
    if (!container) return null;
    const model = getById(anatomyId);
    if (!model) return null;

    cleanupContainerTimers(container);

    const id = `anat_${++instanceSeq}`;
    const inst = {
      id,
      container,
      model,
      options,
      mode: options.initialMode || 'explore',
      stepIdx: 0,
      selectedPartId: null,
      isAutoPlaying: false,
      timerId: null,
      quiz: null,
      state: typeof model.initialState === 'function' ? model.initialState(options) : {}
    };

    const parts = getActivePartsList(inst);
    if (parts.length > 0) inst.selectedPartId = parts[0].id;

    instances.set(id, inst);
    renderInstance(inst);
    return inst;
  }

  function renderLessonPanel(container, currId, lessonId) {
    if (!container) return;
    cleanupContainerTimers(container);

    const list = getForLesson(currId, lessonId);
    if (list.length === 0) {
      container.innerHTML = '';
      container.classList.add('hidden');
      return;
    }

    container.classList.remove('hidden');
    let activeId = list[0].id;

    container.innerHTML = `
      <div class="lesson-anatomy-shell">
        <div class="lesson-anatomy-topbar" dir="rtl">
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <span style="font-size:1.15rem;" aria-hidden="true">🧩</span>
            <strong style="font-size:0.94rem;color:var(--slate-900);">مختبر التشريح التفاعلي للدرس</strong>
            <span class="badge" style="background:#eef2ff;color:#4338ca;font-size:0.7rem;font-weight:800;">${list.length} ${list.length === 1 ? 'منظومة تفاعلية' : 'منظومات تفاعلية'}</span>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;">
            <span style="font-size:0.72rem;color:var(--slate-500);font-weight:700;">إعداد المهندس أسامة خليل هاشم</span>
            <button type="button" class="btn btn-secondary btn-sm" id="lessonAnatomyToggleBtn" aria-expanded="true" style="font-size:0.74rem;padding:0.2rem 0.6rem;">
              🔽 طي المختبر
            </button>
          </div>
        </div>
        ${list.length > 1 ? `
          <div class="lesson-anatomy-switcher" dir="rtl">
            ${list.map((m, idx) => `
              <button type="button" class="anatomy-chip-btn ${idx === 0 ? 'active' : ''}" data-lesson-anat-id="${m.id}">
                ${m.icon} ${escHtml(m.title)}
              </button>
            `).join('')}
          </div>
        ` : ''}
        <div id="lessonAnatomyMountBody"></div>
      </div>
    `;

    const mountBody = container.querySelector('#lessonAnatomyMountBody');
    const toggleBtn = container.querySelector('#lessonAnatomyToggleBtn');
    if (toggleBtn && mountBody) {
      toggleBtn.addEventListener('click', () => {
        const isHidden = mountBody.classList.toggle('hidden');
        toggleBtn.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
        toggleBtn.innerHTML = isHidden ? '🔼 فتح المختبر التفاعلي' : '🔽 طي المختبر';
      });
    }

    container.querySelectorAll('[data-lesson-anat-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextId = btn.getAttribute('data-lesson-anat-id');
        if (!nextId || nextId === activeId) return;
        activeId = nextId;
        container.querySelectorAll('[data-lesson-anat-id]').forEach(b => b.classList.toggle('active', b === btn));
        mount(mountBody, activeId, { compact: false, lessonId });
      });
    });

    mount(mountBody, activeId, { compact: false, lessonId });
  }

  return {
    getAll,
    getById,
    getForLesson,
    getForSubject,
    resolveForTutor,
    mount,
    renderLessonPanel,
    cleanupAllTimers,
    cleanupContainerTimers
  };
})();
