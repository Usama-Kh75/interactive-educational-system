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
    if (typeof SubjectRegistry !== 'undefined') {
      return SubjectRegistry.resolveKey(currIdOrKey, null);
    }
    if (typeof currIdOrKey === 'string') {
      const k = currIdOrKey.toLowerCase().trim();
      if (k === 'arabic_p1' || k === 'arabic_p2') return 'arabic';
      return k;
    }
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

  function speakAnatomyText(text, lang = 'ar') {
    const cleanText = String(text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanText) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      return;
    }
    try {
      if (typeof audioPlayer !== 'undefined' && audioPlayer && typeof audioPlayer.stop === 'function') {
        audioPlayer.stop();
      }
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(cleanText);
      const isEn = lang === 'en';
      utt.lang = isEn ? 'en-US' : 'ar-SA';
      utt.rate = isEn ? 0.88 : 0.95;
      utt.pitch = 1.0;
      const voices = typeof window.speechSynthesis.getVoices === 'function' ? window.speechSynthesis.getVoices() : [];
      if (voices && voices.length > 0) {
        const prefix = isEn ? 'en' : 'ar';
        const matched = voices.find(v => v && v.lang && v.lang.toLowerCase().startsWith(prefix));
        if (matched) utt.voice = matched;
      }
      window.speechSynthesis.speak(utt);
    } catch (_) {}
  }

  // =======================================================================
  // تعريفات المنظومات التشريحية التفاعلية الـ 12 (Interactive Anatomy Models)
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

  // إطار ونص مشترك لنماذج العلوم - الخامس الابتدائي
  function g5Note(x, y, text, size = 17) {
    return `<text x="${x}" y="${y}" direction="rtl" text-anchor="middle" font-size="${size}" font-weight="800" fill="#1e293b" stroke="#ffffff" stroke-width="4" paint-order="stroke">${text}</text>`;
  }

  function g5Frame(cls, body) {
    return `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 440" width="100%" class="${cls}" style="direction:ltr;display:block;width:100%;height:auto;max-height:460px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
      <rect width="480" height="440" rx="10" fill="#f8fafc"/>
      ${body}
      <text x="388" y="432" direction="rtl" text-anchor="middle" font-size="11" fill="#475569">إعداد المهندس أسامة خليل هاشم</text>
    </svg>`;
  }

  const MODELS = [
    {
      id: 'anatomy_g5_sci_flower',
      currId: 501,
      subjectKey: 'g5_science',
      subjectLabel: 'العلوم - الخامس الابتدائي',
      icon: '🌸',
      accent: '#be185d',
      lessonIds: [50111],
      title: 'أجزاء الزهرة',
      subtitle: 'المس كل جزء لتعرف اسمه وعمله، ثم شاهد كيف تتكون الثمرة',
      keywords: ['الزهرة', 'أجزاء الزهرة', 'التويج', 'كأس الزهرة', 'الطلع', 'المتاع', 'حبوب اللقاح', 'المبيض', 'التلقيح', 'الإخصاب'],
      parts: [
        { id: 'corolla', name: 'التويج', en: 'Corolla', icon: '🌸', desc: 'أوراق ملوّنة تجذب الحشرات والطيور لتساعد في التكاثر.', hint: 'الأوراق الوردية الكبيرة.' },
        { id: 'calyx', name: 'الكأس', en: 'Calyx', icon: '🌿', desc: 'أوراق خضر تحمي الزهرة.', hint: 'الأوراق الخضر أسفل الزهرة.' },
        { id: 'stamen', name: 'الطلع', en: 'Stamen', icon: '🟡', desc: 'عضو التكاثر الذكري. يكوّن حبوب اللقاح.', hint: 'الخيوط الصفر وفي رؤوسها حبوب اللقاح.' },
        { id: 'pistil', name: 'المتاع', en: 'Pistil', icon: '🟢', desc: 'عضو التكاثر الأنثوي. فيه المبيض وبداخله البويضات.', hint: 'العمود الأخضر وسط الزهرة، أسفله منتفخ.' }
      ],
      getStepScopeLabel() {
        return 'كيف تتكون الثمرة؟';
      },
      steps: [
        { title: '1. النحلة تزور الزهرة', desc: 'تنجذب النحلة إلى ألوان التويج ورائحته.', focusPart: 'corolla' },
        { title: '2. التلقيح', desc: 'تنتقل حبوب اللقاح من الطلع إلى المتاع.', focusPart: 'stamen' },
        { title: '3. الإخصاب', desc: 'تتحد حبة اللقاح بالبويضة داخل المبيض.', focusPart: 'pistil' },
        { title: '4. الثمرة والبذور', desc: 'ينتفخ المبيض فيصير ثمرة، وتصير البويضات بذوراً.', focusPart: null }
      ],
      renderSvg(inst) {
        const step = inst.mode === 'mechanism' ? (inst.stepIdx || 0) + 1 : 0;
        const art = `<path d="M240 330V430" stroke="#15803d" stroke-width="13" stroke-linecap="round" fill="none"/>
<g data-anatomy-part="corolla" class="anat-hotspot" tabindex="0" role="button" aria-label="التويج"><path d="M0 0C-78 -58 -66 -168 0 -205C66 -168 78 -58 0 0Z" transform="translate(240 322) rotate(-72)" fill="#f472b6" stroke="#be185d" stroke-width="2.5"/><path d="M0 0C-78 -58 -66 -168 0 -205C66 -168 78 -58 0 0Z" transform="translate(240 322) rotate(72)" fill="#f472b6" stroke="#be185d" stroke-width="2.5"/><path d="M0 0C-78 -58 -66 -168 0 -205C66 -168 78 -58 0 0Z" transform="translate(240 322) rotate(0)" fill="#f9a8d4" stroke="#be185d" stroke-width="2.5"/><path d="M0 0C-78 -58 -66 -168 0 -205C66 -168 78 -58 0 0Z" transform="translate(240 322) rotate(-36)" fill="#ec4899" stroke="#be185d" stroke-width="2.5"/><path d="M0 0C-78 -58 -66 -168 0 -205C66 -168 78 -58 0 0Z" transform="translate(240 322) rotate(36)" fill="#ec4899" stroke="#be185d" stroke-width="2.5"/></g>
<g data-anatomy-part="calyx" class="anat-hotspot" tabindex="0" role="button" aria-label="الكأس"><path d="M0 0C-26 -30 -22 -84 0 -118C22 -84 26 -30 0 0Z" transform="translate(240 330) rotate(-108)" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/><path d="M0 0C-26 -30 -22 -84 0 -118C22 -84 26 -30 0 0Z" transform="translate(240 330) rotate(108)" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/><path d="M0 0C-26 -30 -22 -84 0 -118C22 -84 26 -30 0 0Z" transform="translate(240 330) rotate(-150)" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/><path d="M0 0C-26 -30 -22 -84 0 -118C22 -84 26 -30 0 0Z" transform="translate(240 330) rotate(150)" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/><ellipse cx="240" cy="332" rx="30" ry="16" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/></g>
<g data-anatomy-part="stamen" class="anat-hotspot" tabindex="0" role="button" aria-label="الطلع"><path d="M226 316Q180 251 158 180" fill="none" stroke="transparent" stroke-width="24"/><path d="M232 316Q201 237 194 152" fill="none" stroke="transparent" stroke-width="24"/><path d="M248 316Q279 237 286 152" fill="none" stroke="transparent" stroke-width="24"/><path d="M254 316Q300 251 322 180" fill="none" stroke="transparent" stroke-width="24"/><path d="M226 316Q180 251 158 186" fill="none" stroke="#ca8a04" stroke-width="5" stroke-linecap="round"/><ellipse cx="158" cy="180" rx="13" ry="9" fill="#facc15" stroke="#a16207" stroke-width="2.5"/><path d="M232 316Q201 237 194 158" fill="none" stroke="#ca8a04" stroke-width="5" stroke-linecap="round"/><ellipse cx="194" cy="152" rx="13" ry="9" fill="#facc15" stroke="#a16207" stroke-width="2.5"/><path d="M248 316Q279 237 286 158" fill="none" stroke="#ca8a04" stroke-width="5" stroke-linecap="round"/><ellipse cx="286" cy="152" rx="13" ry="9" fill="#facc15" stroke="#a16207" stroke-width="2.5"/><path d="M254 316Q300 251 322 186" fill="none" stroke="#ca8a04" stroke-width="5" stroke-linecap="round"/><ellipse cx="322" cy="180" rx="13" ry="9" fill="#facc15" stroke="#a16207" stroke-width="2.5"/></g>
<g data-anatomy-part="pistil" class="anat-hotspot" tabindex="0" role="button" aria-label="المتاع"><rect x="222" y="125" width="36" height="130" fill="transparent"/><path d="M233 262V142H247V262Z" fill="#a3e635" stroke="#4d7c0f" stroke-width="2.5"/><ellipse cx="240" cy="138" rx="17" ry="9" fill="#84cc16" stroke="#4d7c0f" stroke-width="2.5"/><path d="M240 248C214 258 206 288 214 308C222 326 258 326 266 308C274 288 266 258 240 248Z" fill="#bef264" stroke="#4d7c0f" stroke-width="2.5"/><circle cx="231" cy="284" r="7" fill="#fefce8" stroke="#4d7c0f" stroke-width="2"/><circle cx="249" cy="284" r="7" fill="#fefce8" stroke="#4d7c0f" stroke-width="2"/><circle cx="240" cy="301" r="7" fill="#fefce8" stroke="#4d7c0f" stroke-width="2"/></g>`;
        const note = (x, y, text) => `<text x="${x}" y="${y}" direction="rtl" text-anchor="middle" font-size="17" font-weight="800" fill="#1e293b" stroke="#ffffff" stroke-width="4" paint-order="stroke">${text}</text>`;
        const grain = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>`;
        const arrow = (d, head) => `<path d="${d}" fill="none" stroke="#b45309" stroke-width="3" stroke-dasharray="7 5"/><path d="${head}" fill="#b45309"/>`;
        let scene = '';
        if (step === 1) {
          scene = `<path d="M28 40Q90 30 96 92" fill="none" stroke="#64748b" stroke-width="2.5" stroke-dasharray="6 6"/>
            <path d="M150 140q-14-8-8-22M164 128q-14-8-8-22" fill="none" stroke="#be185d" stroke-width="3" stroke-linecap="round"/>
            <g class="anat-flower-bee"><g transform="translate(100 112)">
              <ellipse cx="-6" cy="-18" rx="11" ry="16" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/>
              <ellipse cx="12" cy="-17" rx="10" ry="14" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/>
              <ellipse rx="27" ry="17" fill="#facc15" stroke="#1e293b" stroke-width="2.5"/>
              <path d="M-7-16V16M8-16V16" stroke="#1e293b" stroke-width="6"/>
              <circle cx="28" cy="0" r="10" fill="#1e293b"/>
              <circle cx="31" cy="-3" r="2.5" fill="#ffffff"/>
            </g></g>${note(100, 158, 'نحلة')}`;
        } else if (step === 2) {
          scene = `${arrow('M196 138Q212 100 232 124', 'M236 130l-12-5 10-9Z')}${arrow('M284 138Q268 100 248 124', 'M244 130l12-5-10-9Z')}
            <g class="anat-flower-grain" style="--dx:-44px;--dy:20px;">${grain(232, 132)}</g>
            <g class="anat-flower-grain" style="--dx:38px;--dy:20px;">${grain(248, 132)}</g>
            ${note(240, 92, 'حبوب اللقاح')}`;
        } else if (step === 3) {
          scene = `<circle cx="240" cy="301" r="15" fill="none" stroke="#dc2626" stroke-width="3.5"/>
            ${arrow('M262 140Q286 210 262 282', 'M255 292l3-14 11 8Z')}
            <g class="anat-flower-tube" style="--dy:-163px;">${grain(240, 301)}</g>
            ${note(338, 302, 'البويضة')}`;
        } else if (step === 4) {
          scene = `<g class="anat-flower-fruit">
              <ellipse cx="240" cy="284" rx="66" ry="70" fill="#fb923c" stroke="#9a3412" stroke-width="3.5"/>
              <ellipse cx="240" cy="284" rx="46" ry="50" fill="#fed7aa"/>
              <g fill="#78350f"><ellipse cx="220" cy="270" rx="9" ry="13"/><ellipse cx="260" cy="270" rx="9" ry="13"/><ellipse cx="240" cy="304" rx="9" ry="13"/></g>
            </g>
            <path d="M306 256L352 238M262 270L350 296" stroke="#475569" stroke-width="2" fill="none"/>
            ${note(382, 240, 'ثمرة')}${note(380, 306, 'بذور')}`;
        }
        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 440" width="100%" class="anat-flower${step ? ` anat-flower-step${step}` : ''}" style="direction:ltr;display:block;width:100%;height:auto;max-height:460px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <rect width="480" height="440" rx="10" fill="#f0fdf4"/>
            ${art}
            <g pointer-events="none">${scene}</g>
            <text x="388" y="430" direction="rtl" text-anchor="middle" font-size="11" fill="#475569">إعداد المهندس أسامة خليل هاشم</text>
          </svg>
        `;
      }
    },
    {
      id: 'anatomy_g5_sci_circulation',
      currId: 501,
      subjectKey: 'g5_science',
      subjectLabel: 'العلوم - الخامس الابتدائي',
      icon: '🫀',
      accent: '#b91c1c',
      lessonIds: [50131],
      title: 'رحلة الدم في الجسم',
      subtitle: 'المس كل جزء لتعرف عمله، ثم تابع الدم من القلب وإليه',
      keywords: ['الدم', 'القلب', 'الشرايين', 'الأوردة', 'الرئتان', 'الدورة الدموية', 'جهاز الدوران'],
      parts: [
        { id: 'heart', name: 'القلب', en: 'Heart', icon: '🫀', desc: 'عضلة تنقبض وتنبسط فتدفع الدم إلى أنحاء الجسم.', hint: 'العضلة التي في الوسط.' },
        { id: 'arteries', name: 'الشرايين', en: 'Arteries', icon: '🔴', desc: 'تنقل الدم المحمّل بالغذاء والأوكسجين من القلب إلى أنحاء الجسم.', hint: 'الأنبوب الأحمر النازل إلى الجسم.' },
        { id: 'veins', name: 'الأوردة', en: 'Veins', icon: '🔵', desc: 'تعيد الدم المحمّل بالفضلات وثنائي أوكسيد الكاربون إلى القلب.', hint: 'الأنبوب الأزرق الصاعد من الجسم.' },
        { id: 'lungs', name: 'الرئتان', en: 'Lungs', icon: '🫁', desc: 'يترك فيهما الدم ثنائي أوكسيد الكاربون ويأخذ الأوكسجين.', hint: 'العضوان في أعلى الرسم.' }
      ],
      getStepScopeLabel() {
        return 'كيف يدور الدم؟';
      },
      steps: [
        { title: '1. القلب ينبض', desc: 'تنقبض عضلات القلب فتدفع الدم.', focusPart: 'heart' },
        { title: '2. إلى أنحاء الجسم', desc: 'تحمل الشرايين الدم والأوكسجين والغذاء.', focusPart: 'arteries' },
        { title: '3. العودة إلى القلب', desc: 'تعيد الأوردة الدم ومعه الفضلات.', focusPart: 'veins' },
        { title: '4. إلى الرئتين ثم القلب', desc: 'يتجدد الأوكسجين، ويعود الدم إلى القلب لتبدأ الدورة من جديد.', focusPart: 'lungs' }
      ],
      renderSvg(inst) {
        const step = inst.mode === 'mechanism' ? (inst.stepIdx || 0) + 1 : 0;
        const dim = (...on) => (step && !on.includes(step) ? ' opacity="0.22"' : '');
        const pipe = (d, fill, edge) => `<path d="${d}" fill="none" stroke="transparent" stroke-width="40"/><path d="${d}" fill="none" stroke="${edge}" stroke-width="24" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="18" stroke-linejoin="round"/>`;
        const flow = (d, core) => `<g class="anat-g5-flow" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.1 31.9" pointer-events="none"><path d="${d}" stroke="#ffffff" stroke-width="15"/><path d="${d}" stroke="${core}" stroke-width="10"/></g>`;
        const head = (x, y, angle) => `<path d="M-6-8L5 0L-6 8" transform="translate(${x} ${y}) rotate(${angle})" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
        const body = 'M272 228H390V355H318';
        const back = 'M162 355H90V228H208';
        const toLungs = 'M208 188H90V82H166';
        const fromLungs = 'M314 82H390V188H272';
        const lung = 'M222 40C190 26 152 62 150 104C148 138 160 146 186 140C212 134 228 130 228 112V58C228 48 227 42 222 40Z';
        return g5Frame(`anat-circ${step ? ` anat-circ-step${step}` : ''}`, `
<g data-anatomy-part="arteries" class="anat-hotspot" tabindex="0" role="button" aria-label="الشرايين"><g${dim(1, 2)}>${pipe(body, '#ef4444', '#991b1b')}${head(345, 228, 0)}${head(390, 296, 90)}${head(350, 355, 180)}${step === 1 || step === 2 ? flow(body, '#7f1d1d') : ''}</g></g>
<g data-anatomy-part="veins" class="anat-hotspot" tabindex="0" role="button" aria-label="الأوردة"><g${dim(3)}>${pipe(back, '#3b82f6', '#1e40af')}${head(130, 355, 180)}${head(90, 296, -90)}${head(150, 228, 0)}${step === 3 ? flow(back, '#1e3a8a') : ''}</g></g>
<g data-anatomy-part="lungs" class="anat-hotspot" tabindex="0" role="button" aria-label="الرئتان"><g${dim(1, 4)}><g pointer-events="none">${pipe(toLungs, '#3b82f6', '#1e40af')}${pipe(fromLungs, '#ef4444', '#991b1b')}</g><path d="${lung}" fill="#f9a8d4" stroke="#be185d" stroke-width="3"/><path d="${lung}" transform="translate(480 0) scale(-1 1)" fill="#f9a8d4" stroke="#be185d" stroke-width="3"/>${head(128, 188, 180)}${head(90, 135, -90)}${head(128, 82, 0)}${head(352, 82, 0)}${head(390, 135, 90)}${head(340, 188, 180)}${step === 1 || step === 4 ? flow(toLungs, '#1e3a8a') : ''}${step === 4 ? flow(fromLungs, '#7f1d1d') : ''}</g></g>
<g data-anatomy-part="heart" class="anat-hotspot" tabindex="0" role="button" aria-label="القلب"><g class="${step === 1 ? 'anat-g5-beat' : ''}"><path d="M240 176C224 156 182 160 182 200C182 236 214 258 240 276Z" fill="#60a5fa" stroke="#1e40af" stroke-width="3.5" stroke-linejoin="round"/><path d="M240 176C256 156 298 160 298 200C298 236 266 258 240 276Z" fill="#f87171" stroke="#991b1b" stroke-width="3.5" stroke-linejoin="round"/></g></g>
<rect x="162" y="322" width="156" height="66" rx="30" fill="#fde68a" stroke="#b45309" stroke-width="3"${dim(2, 3)}/>
<g class="anat-label" pointer-events="none">${g5Note(240, 362, 'أنحاء الجسم')}${g5Note(240, 162, 'القلب')}${g5Note(240, 24, 'الرئتان')}</g>
${g5Note(240, 408, 'اللون الأزرق للتمييز فقط، فالدم كله أحمر', 17)}`);
      }
    },
    {
      id: 'anatomy_g5_sci_lung_model',
      currId: 501,
      subjectKey: 'g5_science',
      subjectLabel: 'العلوم - الخامس الابتدائي',
      icon: '🎈',
      accent: '#0f766e',
      lessonIds: [50133],
      title: 'أنموذج الجهاز التنفسي',
      subtitle: 'المس الغشاء لتسحبه، وشاهد البالونين',
      keywords: ['التنفس', 'الجهاز التنفسي', 'الشهيق', 'الزفير', 'الحجاب الحاجز', 'الرئتان', 'القصبة الهوائية'],
      parts: [
        { id: 'tube', name: 'التوصيلة الثلاثية', icon: '🔱', desc: 'تمثل القصبة الهوائية وفرعيها.', hint: 'الأنبوبة المتفرعة.' },
        { id: 'balloons', name: 'البالونان', icon: '🎈', desc: 'يمثلان الرئتين.', hint: 'الكيسان المنتفخان داخل القارورة.' },
        { id: 'membrane', name: 'الغشاء المطاطي', icon: '🟣', desc: 'يمثل عضلة الحجاب الحاجز.', hint: 'المشدود أسفل القارورة.' },
        { id: 'bottle', name: 'القارورة', icon: '🧴', desc: 'تمثل القفص الصدري.', hint: 'الوعاء الشفاف الذي يحيط بالبالونين.' }
      ],
      initialState: () => ({ pulled: null }),
      onPick(inst, partId) {
        if (partId === 'membrane') inst.state.pulled = !inst.state.pulled;
      },
      getStepScopeLabel() {
        return 'كيف نتنفس؟';
      },
      steps: [
        { title: '1. قبل السحب', desc: 'الغشاء مستوٍ والبالونان صغيران.', focusPart: 'balloons' },
        { title: '2. الشهيق', desc: 'نسحب الغشاء إلى الأسفل فيدخل الهواء وينتفخ البالونان.', focusPart: 'membrane' },
        { title: '3. الزفير', desc: 'نترك الغشاء فيعود إلى مكانه ويخرج الهواء من البالونين.', focusPart: 'membrane' }
      ],
      renderSvg(inst) {
        const step = inst.mode === 'mechanism' ? (inst.stepIdx || 0) + 1 : 0;
        const pulled = step ? step === 2 : Boolean(inst.state.pulled);
        // الحركة عند لمس الغشاء أو في خطوتي الشرح فقط، وإلا فالرسم على حالته النهائية
        const moving = step ? step > 1 : inst.mode === 'explore' && inst.selectedPartId === 'membrane' && inst.state.pulled !== null;
        const pick = (inhale, exhale, rest) => (moving ? (pulled ? inhale : exhale) : pulled ? '' : rest);
        const balloonCls = pick('anat-lung-inflate', 'anat-lung-deflate', 'anat-lung-small');
        const membraneCls = pick('anat-lung-pull', 'anat-lung-release', 'anat-lung-flat');
        const knobCls = pick('anat-lung-knob-down', 'anat-lung-knob-up', 'anat-lung-knob-rest');
        const balloon = (cx, fill) => `<g class="${balloonCls}"><path d="M${cx - 7} 198H${cx + 7}V212C${cx + 30} 216 ${cx + 46} 240 ${cx + 46} 266C${cx + 46} 298 ${cx + 24} 320 ${cx} 320C${cx - 24} 320 ${cx - 46} 298 ${cx - 46} 266C${cx - 46} 240 ${cx - 30} 216 ${cx - 7} 212Z" fill="${fill}" stroke="#9f1239" stroke-width="3" stroke-linejoin="round"/><ellipse cx="${cx - 20}" cy="250" rx="8" ry="15" fill="#ffffff" opacity="0.55"/></g>`;
        const air = (down) => `<g class="${down ? 'anat-air-in' : 'anat-air-out'}"><path d="${down ? 'M190 22V62M176 48L190 64L204 48' : 'M190 66V26M176 40L190 24L204 40'}" fill="none" stroke="#0284c7" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
        const yTube = 'M240 30V150M240 150L188 198M240 150L292 198';
        return g5Frame(`anat-lung${step ? ` anat-lung-step${step}` : ''}`, `
<g data-anatomy-part="bottle" class="anat-hotspot" tabindex="0" role="button" aria-label="القارورة"><path d="M218 72H262V96C262 116 356 122 356 168V340H124V168C124 122 218 116 218 96Z" fill="#e0f2fe" fill-opacity="0.65" stroke="#0369a1" stroke-width="4" stroke-linejoin="round"/><path d="M140 180V322" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/></g>
<g data-anatomy-part="membrane" class="anat-hotspot" tabindex="0" role="button" aria-label="الغشاء المطاطي، ${pulled ? 'مسحوب والبالونان منتفخان' : 'مستوٍ والبالونان صغيران'}"><rect x="124" y="322" width="232" height="80" fill="transparent"/><path class="${membraneCls}" d="M124 340Q240 440 356 340Z" fill="#c084fc" stroke="#6b21a8" stroke-width="3.5" vector-effect="non-scaling-stroke"/><path d="M122 340H358" stroke="#6b21a8" stroke-width="7" stroke-linecap="round"/><g class="${knobCls}"><path d="M240 390V398" stroke="#6b21a8" stroke-width="7"/><circle cx="240" cy="405" r="11" fill="#a855f7" stroke="#6b21a8" stroke-width="3"/></g></g>
<g data-anatomy-part="tube" class="anat-hotspot" tabindex="0" role="button" aria-label="التوصيلة الثلاثية"><path d="${yTube}" fill="none" stroke="transparent" stroke-width="40"/><path d="${yTube}" fill="none" stroke="#334155" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path d="${yTube}" fill="none" stroke="#cbd5e1" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><rect x="214" y="66" width="52" height="16" rx="5" fill="#475569"/></g>
<g data-anatomy-part="balloons" class="anat-hotspot" tabindex="0" role="button" aria-label="البالونان">${balloon(188, '#fb7185')}${balloon(292, '#fb7185')}</g>
<g pointer-events="none">${pick(`${air(true)}${g5Note(318, 50, 'شهيق', 24)}`, `${air(false)}${g5Note(318, 50, 'زفير', 24)}`, '')}</g>`);
      }
    },
    {
      id: 'anatomy_g5_sci_static',
      currId: 501,
      subjectKey: 'g5_science',
      subjectLabel: 'العلوم - الخامس الابتدائي',
      icon: '⚡',
      accent: '#7c3aed',
      lessonIds: [50181],
      title: 'الكهربائية الساكنة',
      subtitle: 'المس الصوف لتدلك به المسطرة، وراقب الشحنات',
      keywords: ['الكهربائية الساكنة', 'الشحنات', 'الدلك', 'التجاذب', 'التنافر', 'مسطرة', 'صوف'],
      parts: [
        { id: 'ruler', name: 'المسطرة', icon: '📏', desc: 'تكتسب شحنات سالبة عند دلكها بالصوف.', hint: 'القطعة البلاستيكية الطويلة.' },
        { id: 'wool', name: 'الصوف', icon: '🧶', desc: 'يفقد شحنات سالبة عند الدلك فيصير موجب الشحنة.', hint: 'القطعة الناعمة في الأعلى.' },
        { id: 'paper', name: 'قصاصات الورق', icon: '📄', desc: 'متعادلة كهربائياً، وتنجذب إلى المسطرة المشحونة.', hint: 'القطع الصغيرة.' }
      ],
      initialState: () => ({ rubbed: false }),
      onPick(inst, partId) {
        if (partId === 'wool') inst.state.rubbed = true; // إعادة الدلك تعيد الحركة ولا تفرّغ الشحنة
      },
      getStepScopeLabel() {
        return 'كيف يُشحن الجسم؟';
      },
      steps: [
        { title: '1. قبل الدلك', desc: 'عدد الشحنات الموجبة والسالبة متساوٍ، فالجسمان متعادلان.', focusPart: null },
        { title: '2. الدلك', desc: 'تنتقل شحنات سالبة من الصوف إلى المسطرة.', focusPart: null },
        { title: '3. الجذب', desc: 'المسطرة المشحونة تجذب قصاصات الورق.', focusPart: 'paper' },
        { title: '4. قاعدة الشحنات', desc: 'المتشابهة تتنافر، والمختلفة تتجاذب.', focusPart: null }
      ],
      renderSvg(inst) {
        const step = inst.mode === 'mechanism' ? (inst.stepIdx || 0) + 1 : 0;
        // الموجبة ثابتة في مكانها دائماً؛ السالبة وحدها تنتقل
        const charge = (x, y, plus, r = 13) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${plus ? '#dc2626' : '#2563eb'}" stroke="#ffffff" stroke-width="2"/><path d="M${x - r * 0.55} ${y}H${x + r * 0.55}${plus ? `M${x} ${y - r * 0.55}V${y + r * 0.55}` : ''}" stroke="#ffffff" stroke-width="${r > 16 ? 6 : 3.5}" stroke-linecap="round"/>`;
        if (step === 4) {
          const hang = (x, angle, plus) => `<g class="anat-static-swing" style="--a:${angle}deg;transform-origin:${x}px 90px;"><path d="M${x} 90V250" stroke="#64748b" stroke-width="3"/>${charge(x, 260, plus, 24)}</g>`;
          return g5Frame('anat-static anat-static-step4', `
<path d="M24 88H216M264 88H456" stroke="#78350f" stroke-width="9" stroke-linecap="round"/>
${hang(334, 16, false)}${hang(386, -16, false)}${hang(60, -10, true)}${hang(180, 10, false)}
${g5Note(360, 342, 'تتنافر', 24)}${g5Note(120, 342, 'تتجاذب', 24)}`);
        }
        const rubbed = step ? step === 2 : Boolean(inst.state.rubbed);
        const rubbing = step ? step === 2 : rubbed && inst.mode === 'explore' && inst.selectedPartId === 'wool';
        const charged = rubbed || step === 3;
        const slots = [180, 220, 260, 300];
        const woolMinus = (charged ? slots.slice(0, 1) : slots).map(x => charge(x, 118, false)).join('');
        const rulerCharges = [95, 175, 255, 335].map(x => charge(x, 222, true) + charge(x, 254, false)).join('');
        // ثلاث شحنات سالبة: من مواضعها في الصوف إلى المسطرة
        const moved = charged ? [[135, 220], [215, 260], [295, 300]].map(([to, from]) => `<g class="${rubbing ? 'anat-static-hop' : ''}" style="--dx:${from - to}px;--dy:-136px;">${charge(to, 254, false)}</g>`).join('') : '';
        const up = step === 3;
        const scraps = [[118, 0], [158, 1], [200, 2], [244, 0], [284, 1], [322, 2]].map(([x, k]) => {
          const y = up ? 288 : 384 + (k === 1 ? 6 : 0);
          const shape = ['M-13-7L11-9L14 8L-9 10Z', 'M-12-9L13-4L6 11L-14 5Z', 'M-8-11L13-7L9 9L-13 6Z'][k];
          return `<path d="${shape}" transform="translate(${x} ${y})" fill="#ffffff" stroke="#475569" stroke-width="2.5"/>`;
        }).join('');
        return g5Frame(`anat-static${step ? ` anat-static-step${step}` : ''}`, `
<g data-anatomy-part="wool" class="anat-hotspot" tabindex="0" role="button" aria-label="الصوف، ${charged ? 'موجب الشحنة بعد الدلك' : 'متعادل'}"><g class="${rubbing ? 'anat-static-rub' : ''}"><path d="M160 66Q170 36 204 52Q224 26 250 50Q282 30 298 56Q334 48 332 80Q356 96 334 116Q344 148 310 144Q294 164 266 146Q240 168 214 146Q186 164 170 142Q136 146 146 116Q124 94 148 82Q140 62 160 66Z" fill="#fde68a" stroke="#b45309" stroke-width="3.5" stroke-linejoin="round"/>${slots.map(x => charge(x, 84, true)).join('')}${woolMinus}</g></g>
<g data-anatomy-part="ruler" class="anat-hotspot" tabindex="0" role="button" aria-label="المسطرة"><rect x="62" y="202" width="356" height="72" rx="8" fill="#a7f3d0" stroke="#047857" stroke-width="3.5"/><path d="M82 204v10M112 204v10M142 204v10M172 204v10M202 204v10M232 204v10M262 204v10M292 204v10M322 204v10M352 204v10M382 204v10" stroke="#047857" stroke-width="2"/>${rulerCharges}</g>
<g pointer-events="none">${moved}</g>
<path d="M60 404H390" stroke="#a16207" stroke-width="6" stroke-linecap="round"/>
<g data-anatomy-part="paper" class="anat-hotspot" tabindex="0" role="button" aria-label="قصاصات الورق"><rect x="98" y="${up ? 276 : 356}" width="244" height="44" fill="transparent"/><g class="${up ? 'anat-static-lift' : ''}">${scraps}</g></g>
<g class="anat-label" pointer-events="none">${g5Note(388, 88, 'صوف')}${g5Note(449, 244, 'مسطرة')}${g5Note(up ? 372 : 428, up ? 300 : 390, 'ورق')}</g>
<g pointer-events="none">${step === 1 ? `${g5Note(86, 100, 'متعادل')}${g5Note(116, 312, 'متعادلة')}` : ''}${charged ? g5Note(86, 100, 'موجب') : ''}${rubbed ? g5Note(116, 312, 'سالبة') : ''}${up ? g5Note(68, 300, 'سالبة') : ''}</g>`);
      }
    },
    {
      id: 'anatomy_g5_sci_circuit',
      currId: 501,
      subjectKey: 'g5_science',
      subjectLabel: 'العلوم - الخامس الابتدائي',
      icon: '💡',
      accent: '#b45309',
      lessonIds: [50182],
      title: 'الدارة الكهربائية البسيطة',
      subtitle: 'المس المفتاح لتغلق الدارة وتضيء المصباح',
      keywords: ['الدارة الكهربائية', 'البطارية', 'المفتاح', 'المصباح', 'الأسلاك', 'التيار الكهربائي'],
      parts: [
        { id: 'battery', name: 'البطارية', icon: '🔋', desc: 'مصدر الطاقة في الدارة.', hint: 'عليها علامتا + و−.' },
        { id: 'switch', name: 'المفتاح', icon: '🔘', desc: 'يفتح الدارة أو يغلقها.', hint: 'له ذراع متحرك.' },
        { id: 'bulb', name: 'المصباح', icon: '💡', desc: 'يضيء عندما يمر فيه التيار.', hint: 'الكرة الزجاجية.' },
        { id: 'wires', name: 'الأسلاك', icon: '➰', desc: 'توصل التيار بين أجزاء الدارة.', hint: 'الخطوط التي تربط الأجزاء.' }
      ],
      initialState: () => ({ closed: false }),
      onPick(inst, partId) {
        if (partId === 'switch') inst.state.closed = !inst.state.closed;
      },
      getStepScopeLabel() {
        return 'متى يضيء المصباح؟';
      },
      steps: [
        { title: '1. المفتاح مفتوح', desc: 'المسار مقطوع، فلا يمر التيار ولا يضيء المصباح.', focusPart: 'switch' },
        { title: '2. نغلق المفتاح', desc: 'صار المسار مغلقاً، فيمر التيار ويضيء المصباح.', focusPart: 'bulb' },
        { title: '3. سلك مقطوع', desc: 'المفتاح مغلق لكن السلك مقطوع، فلا يضيء المصباح.', focusPart: 'wires' }
      ],
      renderSvg(inst) {
        const step = inst.mode === 'mechanism' ? (inst.stepIdx || 0) + 1 : 0;
        const closed = step ? step > 1 : Boolean(inst.state.closed);
        const cut = step === 3;
        const lit = closed && !cut;
        // المسار من القطب الموجب إلى السالب خارج البطارية
        const wire = cut ? 'M80 160V100H400V178M400 246V320H80V280' : 'M80 160V100H400V320H80V280';
        return g5Frame(`anat-circuit${step ? ` anat-circuit-step${step}` : ''}`, `
<g data-anatomy-part="wires" class="anat-hotspot" tabindex="0" role="button" aria-label="الأسلاك"><path d="${wire}" fill="none" stroke="transparent" stroke-width="40"/><path d="M80 160V100H204M276 100H400V${cut ? '178M400 246V' : ''}320H282M198 320H80V280" fill="none" stroke="#1e293b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>${cut ? '<path d="M400 178l-13 15M400 178l2 19M400 178l15 13M400 246l-15-13M400 246l-2-19M400 246l13-15" stroke="#c2410c" stroke-width="4" stroke-linecap="round"/>' : ''}</g>
${lit ? '<g class="anat-g5-flow" fill="none" stroke="#f59e0b" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.1 31.9" pointer-events="none"><path d="M80 160V100H204"/><path d="M276 100H400V320H282"/><path d="M198 320H80V280"/></g>' : ''}
<g data-anatomy-part="bulb" class="anat-hotspot" tabindex="0" role="button" aria-label="المصباح">${lit ? '<g class="anat-circuit-glow"><circle cx="240" cy="66" r="52" fill="#fde047" opacity="0.4"/><path d="M168 66H184M296 66H312M189 26l11 9M291 26l-11 9M240 6V14" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/></g>' : ''}<circle${lit ? ' class="anat-circuit-bulb"' : ''} cx="240" cy="62" r="38" fill="${lit ? '#facc15' : '#f1f5f9'}" stroke="#475569" stroke-width="3.5"/><path d="M226 92L228 70L234 58L240 70L246 58L252 70L254 92" fill="none" stroke="${lit ? '#b45309' : '#64748b'}" stroke-width="3" stroke-linejoin="round"/><rect x="218" y="92" width="44" height="28" rx="5" fill="#94a3b8" stroke="#475569" stroke-width="3"/><path d="M204 100H218M262 100H276" stroke="#1e293b" stroke-width="9" stroke-linecap="round"/></g>
<g data-anatomy-part="battery" class="anat-hotspot" tabindex="0" role="button" aria-label="البطارية"><rect x="68" y="156" width="24" height="16" rx="3" fill="#94a3b8" stroke="#475569" stroke-width="3"/><rect x="50" y="170" width="60" height="110" rx="10" fill="#334155" stroke="#0f172a" stroke-width="3"/><rect x="50" y="170" width="60" height="46" rx="10" fill="#f97316" stroke="#0f172a" stroke-width="3"/><path d="M68 193H92M80 181V205M68 254H92" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/></g>
<g data-anatomy-part="switch" class="anat-hotspot" tabindex="0" role="button" aria-label="المفتاح، ${closed ? 'مغلق' : 'مفتوح'}، ${lit ? 'المصباح مضيء' : 'المصباح مطفأ'}"><rect x="176" y="260" width="128" height="88" rx="10" fill="transparent"/><rect x="186" y="326" width="108" height="16" rx="5" fill="#d6a86c" stroke="#78350f" stroke-width="2.5"/><path class="${step === 2 ? 'anat-circuit-close' : ''}" d="${closed ? 'M200 320H280' : 'M200 320L263 271'}" stroke="#0369a1" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="200" cy="320" r="9" fill="#e2e8f0" stroke="#1e293b" stroke-width="3.5"/><circle cx="280" cy="320" r="9" fill="#e2e8f0" stroke="#1e293b" stroke-width="3.5"/></g>
<g pointer-events="none"><g class="${step === 2 ? 'anat-circuit-glow' : ''}">${g5Note(240, 204, lit ? 'الدارة مغلقة' : 'الدارة مفتوحة', 22)}</g>${cut ? g5Note(332, 256, 'سلك مقطوع') : ''}</g>`);
      }
    },
    // =====================================================================
    // إنجليزية الخامس: الساعة التفاعلية — إعداد المهندس أسامة خليل هاشم
    // الوقت محفوظ دقائقَ من 12:00 (من 0 إلى 719)
    // =====================================================================
    {
      id: 'anatomy_g5_en_clock',
      currId: 503,
      subjectKey: 'g5_english',
      subjectLabel: 'اللغة الإنجليزية - الخامس الابتدائي',
      icon: '🕒',
      accent: '#4338ca',
      lessonIds: [503021],
      title: 'الساعة التفاعلية',
      subtitle: 'حرّك العقربين واقرأ الوقت بالإنجليزية',
      keywords: ['الساعة', 'الوقت', 'clock', 'time', "o'clock"],
      typeBadge: '⏰ ساعة تفاعلية',
      modeLabels: { explore: '🔍 استكشف', mechanism: '⚙️ كيف نقرأ الوقت' },
      keepFocus: true,
      parts: [
        { id: 'hour', name: 'عقرب الساعات', icon: '🔴', desc: 'القصير الأحمر، ويدل على الساعة.' },
        { id: 'minute', name: 'عقرب الدقائق', icon: '🔵', desc: 'الطويل الأزرق، ويدل على الدقائق.' }
      ],
      // أوقات الكتاب ص22
      bookTimes: [180, 570, 675, 465, 0, 75, 165, 510],
      initialState: () => ({ minutes: 180, game: null }),
      steps: [
        { title: '1. العقرب القصير', desc: 'العقرب القصير الأحمر يدل على الساعة، وهو هنا عند 3.', focusPart: 'hour', time: 180 },
        { title: '2. العقرب الطويل', desc: 'العقرب الطويل الأزرق يدل على الدقائق: عند 3 ربع ساعة، وعند 6 نصف ساعة، وعند 9 خمس وأربعون دقيقة.', focusPart: 'minute', time: 675 },
        { title: '3. الساعة أولاً ثم الدقائق', desc: 'نقول الساعة أولاً ثم الدقائق. ولاحظ أن العقرب القصير تجاوز 9 إلى منتصف المسافة نحو 10.', focusPart: 'hour', time: 570 },
        { title: "4. متى نقول o'clock؟", desc: "حين تكون الدقائق صفراً، أي والعقرب الطويل عند 12.", focusPart: 'minute', time: 0 }
      ],
      digital(t) {
        return `${Math.floor(t / 60) || 12}:${String(t % 60).padStart(2, '0')}`;
      },
      words(t) {
        const hours = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
        const minutes = { 0: "o'clock", 15: 'fifteen', 30: 'thirty', 45: 'forty-five' };
        return `It's ${hours[Math.floor(t / 60)]} ${minutes[t % 60]}`;
      },
      currentTime(inst) {
        if (inst.mode === 'mechanism') return this.steps[inst.stepIdx || 0].time;
        if (inst.mode === 'quiz' && inst.state.game) return inst.state.game.minutes;
        return inst.state.minutes;
      },
      newGame() {
        // يبدأ العقربان عند 6:00، وليست من أوقات الكتاب
        return { queue: shuffleCopy(this.bookTimes), idx: 0, score: 0, minutes: 360, result: null, missed: false };
      },
      handleControl(inst, act, val) {
        if (act === 'clockRestart') {
          inst.state.game = this.newGame();
          return;
        }
        const game = inst.mode === 'quiz' ? inst.state.game : null;
        if (act === 'clockSet') inst.state.minutes = Number(val);
        if (act === 'clockStep') {
          const holder = game || inst.state;
          holder.minutes = (holder.minutes + Number(val) + 720) % 720;
          if (game && game.result === 'err') game.result = null;
        }
        if (!game) return;
        if (act === 'clockCheck' && game.result !== 'ok') {
          const ok = game.minutes === game.queue[game.idx];
          // النقطة للمحاولة الأولى وحدها
          if (ok && !game.missed) game.score++;
          if (!ok) game.missed = true;
          game.result = ok ? 'ok' : 'err';
        }
        if (act === 'clockNext') {
          Object.assign(game, { idx: game.idx + 1, minutes: 360, result: null, missed: false });
        }
      },
      renderStepper(disabled) {
        const btn = (delta, sign, label) => `<button type="button" class="anatomy-clock-btn" data-act="clockStep" data-val="${delta}" aria-label="${label}" ${disabled ? 'disabled' : ''}>${sign}</button>`;
        const row = (name, delta, less, more) => `<div class="anatomy-clock-row"><span>${name}</span><span class="anatomy-clock-pair" dir="ltr">${btn(-delta, '−', less)}${btn(delta, '+', more)}</span></div>`;
        return `<div class="anatomy-clock-stepper">${row('ساعة', 60, 'أنقص ساعة', 'زد ساعة')}${row('ربع ساعة', 15, 'أنقص ربع ساعة', 'زد ربع ساعة')}</div>`;
      },
      renderReadout(t) {
        return `<div class="anatomy-clock-readout" dir="ltr" aria-live="polite">
          <strong class="anatomy-clock-digital">${this.digital(t)}</strong>
          <span class="anatomy-clock-words" lang="en">${escHtml(this.words(t))}</span>
        </div>
        <button type="button" class="anatomy-clock-btn" data-act="speakEnglish" data-val="${escAttr(this.words(t))}">🔊 استمع</button>`;
      },
      renderControls(inst) {
        return `<div class="anatomy-clock">${this.renderReadout(this.currentTime(inst))}</div>`;
      },
      renderInspector(inst) {
        if (inst.mode === 'mechanism') return null;
        if (inst.mode === 'explore') {
          const part = this.parts.find((p) => p.id === inst.selectedPartId) || this.parts[0];
          return `<div class="anatomy-inspector-card anatomy-clock" dir="rtl">
            ${this.renderReadout(inst.state.minutes)}
            ${this.renderStepper(false)}
            <p class="anatomy-clock-note">أوقات الكتاب:</p>
            <div class="anatomy-clock-times" dir="ltr">
              ${this.bookTimes.map((t) => `<button type="button" class="anatomy-clock-btn" data-act="clockSet" data-val="${t}" aria-pressed="${t === inst.state.minutes}">${this.digital(t)}</button>`).join('')}
            </div>
            <p class="anatomy-clock-note"><strong>${escHtml(part.name)}:</strong> ${escHtml(part.desc)}</p>
            <p class="anatomy-clock-note">نقول الساعة أولاً ثم الدقائق، ونقول <bdi lang="en">o'clock</bdi> حين تكون الدقائق صفراً.</p>
          </div>`;
        }
        if (!inst.state.game) inst.state.game = this.newGame();
        const game = inst.state.game;
        if (game.idx >= game.queue.length) {
          return `<div class="anatomy-inspector-card anatomy-clock" dir="rtl">
            <p class="anatomy-clock-result is-ok" role="status">نتيجتك من المحاولة الأولى: <strong>${game.score} من ${game.queue.length}</strong></p>
            <button type="button" class="anatomy-clock-btn" data-act="clockRestart" data-focus>🔄 أعد الاختبار</button>
          </div>`;
        }
        const words = this.words(game.queue[game.idx]);
        const solved = game.result === 'ok';
        return `<div class="anatomy-inspector-card anatomy-clock" dir="rtl">
          <p class="anatomy-clock-note">السؤال ${game.idx + 1} من ${game.queue.length}. اضبط العقربين على:</p>
          <div class="anatomy-clock-readout" dir="ltr"><span class="anatomy-clock-words" lang="en">${escHtml(words)}</span></div>
          <button type="button" class="anatomy-clock-btn" data-act="speakEnglish" data-val="${escAttr(words)}">🔊 استمع</button>
          ${this.renderStepper(solved)}
          <button type="button" class="anatomy-clock-btn anatomy-clock-check" data-act="clockCheck" ${solved ? 'disabled' : ''}>✔ تحقق</button>
          <div role="status">${game.result ? `<p class="anatomy-clock-result ${solved ? 'is-ok' : 'is-err'}">${solved ? '✔ أحسنت، الوقت صحيح.' : '✖ ليس بعد. انظر إلى العقربين وحاول ثانية.'}</p>` : ''}</div>
          ${game.result ? `<button type="button" class="anatomy-clock-btn" data-act="clockNext" data-focus>${game.idx === game.queue.length - 1 ? 'النتيجة' : 'التالي'}</button>` : ''}
        </div>`;
      },
      renderSvg(inst) {
        const t = this.currentTime(inst);
        const quiz = inst.mode === 'quiz';
        const hourAngle = t * 0.5;
        const minuteAngle = (t % 60) * 6;
        const at = (r, deg) => [240 + r * Math.sin(deg * Math.PI / 180), 210 - r * Math.cos(deg * Math.PI / 180)].map((v) => v.toFixed(1));
        const ticks = Array.from({ length: 60 }, (_, i) => {
          const [x1, y1] = at(i % 5 ? 180 : 173, i * 6);
          const [x2, y2] = at(188, i * 6);
          return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#475569" stroke-width="${i % 5 ? 1.5 : 4}"/>`;
        }).join('');
        const numbers = Array.from({ length: 12 }, (_, i) => {
          const [x, y] = at(148, (i + 1) * 30);
          return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="34" font-weight="800" fill="#0f172a">${i + 1}</text>`;
        }).join('');
        const hand = (part, name, angle, length, width, color) => {
          const hot = quiz ? '' : ` data-anatomy-part="${part}" class="anat-hotspot" tabindex="0" role="button" aria-label="${name}"`;
          return `<g${hot}><g transform="rotate(${angle} 240 210)" data-hand="${part}"><path d="M240 210V${210 - length}" stroke="transparent" stroke-width="30"/><path d="M240 228V${210 - length}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/></g></g>`;
        };
        const label = quiz
          ? `ساعة: العقرب القصير عند ${Math.floor(t / 60) || 12}${t % 60 ? ' وما بعدها' : ''}، والعقرب الطويل عند ${(t % 60) / 5 || 12}`
          : `ساعة تشير إلى ${this.digital(t)}`;
        return g5Frame('anat-clock', `
<g role="img" aria-label="${label}"><circle cx="240" cy="210" r="196" fill="#ffffff" stroke="#4338ca" stroke-width="10"/>${ticks}${numbers}</g>
${hand('minute', 'عقرب الدقائق', minuteAngle, 168, 8, '#2563eb')}
${hand('hour', 'عقرب الساعات', hourAngle, 98, 15, '#dc2626')}
<circle cx="240" cy="210" r="11" fill="#0f172a" pointer-events="none"/>`);
      }
    },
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
          examNote: 'سؤال مهم للامتحان: في عتلة النوع الأول يكون المرتكز في الوسط بين القوة والمقاومة (مثل المقص والميزان ذي الكفتين).',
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
      getStepScopeLabel(inst) {
        const labels = { first: 'النوع 1 (مقص)', second: 'النوع 2 (عربة يد)', third: 'النوع 3 (ملقط)' };
        return labels[inst.state.leverClass] || labels.first;
      },
      getSteps(inst) {
        const s = inst.state;
        const lc = s.leverClass || 'first';
        const f2 = Number(s.f2) || 100;
        const curMa = (s.d1 / s.d2).toFixed(2);
        const curF1 = ((f2 * s.d2) / s.d1).toFixed(1);
        if (lc === 'second') {
          return [
            { title: '1. موضع العناصر في النوع الثاني', desc: `المقاومة (${f2} N) تقع في الوسط بين المرتكز والقوة، لذا يكون ذراع القوة d₁ دائماً أكبر من ذراع المقاومة d₂.`, focusPart: 'load', state: { animPhase: 0 } },
            { title: '2. ربح القوة الدائم (M.A > 1)', desc: `عند d₁ = ${s.d1} cm و d₂ = ${s.d2} cm تكون الفائدة الميكانيكية ${curMa} وتكفي قوة ${curF1} N لرفع ${f2} N.`, focusPart: 'effort_arm', state: { animPhase: 1 } },
            { title: '3. أثر إطالة ذراع القوة (d₁)', desc: 'كلما زاد ذراع القوة واقتربت المقاومة من المرتكز ارتفعت الفائدة الميكانيكية وقلّ الجهد المبذول.', focusPart: 'effort', state: { d1: Math.max(s.d1, 85), d2: Math.min(s.d2, 30), animPhase: 2 } },
            { title: '4. قانون العتلات في النوع الثاني', desc: `يتحقق التوازن دائماً وفق العلاقة: F₁ × d₁ = F₂ × d₂ (مثل عربة اليد وكسارة الجوز).`, focusPart: 'fulcrum', state: { d1: s.d1, d2: s.d2, animPhase: 0 } }
          ];
        }
        if (lc === 'third') {
          return [
            { title: '1. موضع العناصر في النوع الثالث', desc: `القوة (F₁) تقع في الوسط بين المرتكز والمقاومة (${f2} N)، لذا يكون ذراع القوة d₁ دائماً أصغر من d₂.`, focusPart: 'effort', state: { animPhase: 0 } },
            { title: '2. ربح السرعة والدقة (M.A < 1)', desc: `عند d₁ = ${s.d1} cm و d₂ = ${s.d2} cm تكون M.A = ${curMa} (< 1)، ونحتاج قوة ${curF1} N مقابل سرعة ومدى حركة أكبر.`, focusPart: 'load_arm', state: { animPhase: 1 } },
            { title: '3. أثر تحريك القوة نحو الثقل', desc: 'تقريب القوة نحو المقاومة يزيد d₁ قليلاً فتقل القوة المطلوبة مع بقاء M.A < 1 (مثل الملقط وصنارة الصيد).', focusPart: 'effort_arm', state: { d1: Math.min(80, Math.max(25, s.d2 - 20)), animPhase: 2 } },
            { title: '4. قانون العتلات في النوع الثالث', desc: `تبقى المعادلة F₁ × d₁ = F₂ × d₂ محققة، وتُستخدم لالتقاط الأجسام الدقيقة أو قذفها بسرعة.`, focusPart: 'fulcrum', state: { d1: s.d1, d2: s.d2, animPhase: 0 } }
          ];
        }
        return [
          { title: '1. موضع العناصر في النوع الأول', desc: `المرتكز (F) يقع بين القوة (F₁) والمقاومة (${f2} N) مثل المقص والعتلة والميزان ذي الكفتين.`, focusPart: 'fulcrum', state: { animPhase: 0 } },
          { title: '2. ربح القوة أو تغيير الاتجاه', desc: `حالياً d₁ = ${s.d1} cm و d₂ = ${s.d2} cm ← الفائدة الميكانيكية M.A = ${curMa} والقوة اللازمة ${curF1} N.`, focusPart: 'effort_arm', state: { animPhase: 1 } },
          { title: '3. مقارنة حالتي الربح والتوازن', desc: 'في النوع الأول قد يكون d₁ > d₂ (ربح قوة)، أو d₁ = d₂ (تغيير اتجاه)، أو d₁ < d₂ (ربح سرعة).', focusPart: 'load_arm', state: { d1: 80, d2: 40, animPhase: 2 } },
          { title: '4. تطبيق قانون العتلات (F₁×d₁ = F₂×d₂)', desc: `بتعديل d₁ أو d₂ أو الثقل F₂ يدوياً يتغير عزم التوازن ومقدار القوة F₁ لحظياً على الرسم.`, focusPart: 'effort', state: { d1: s.d1, d2: s.d2, animPhase: 0 } }
        ];
      },
      steps: [
        { title: 'تحديد العناصر الثلاثة', desc: 'تتألف كل عتلة من ساق صلبة تدور حول المرتكز، وتؤثر عليها قوتان: القوة (F₁) والمقاومة (F₂).', focusPart: 'fulcrum', state: { leverClass: 'first', d1: 60, d2: 30 } }
      ],
      initialState: () => ({ leverClass: 'first', d1: 60, d2: 30, f2: 100, animPhase: 0 }),
      renderControls(inst) {
        const s = inst.state;
        const f2 = Number(s.f2) || 100;
        const ma = (s.d1 / s.d2);
        const maStr = ma.toFixed(2);
        const f1Needed = ((f2 * s.d2) / s.d1).toFixed(1);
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
                <div class="anatomy-slider-head">
                  <span data-slider-label>ذراع القوة (d₁): <strong>${s.d1} cm</strong></span>
                  <input type="number" class="anatomy-num-input" min="15" max="95" step="5" value="${s.d1}" data-num-input="d1" aria-label="قيمة ذراع القوة d1">
                </div>
                <input type="range" min="15" max="95" step="5" value="${s.d1}" data-slider="d1">
              </label>
              <label class="anatomy-slider-item">
                <div class="anatomy-slider-head">
                  <span data-slider-label>ذراع المقاومة (d₂): <strong>${s.d2} cm</strong></span>
                  <input type="number" class="anatomy-num-input" min="15" max="95" step="5" value="${s.d2}" data-num-input="d2" aria-label="قيمة ذراع المقاومة d2">
                </div>
                <input type="range" min="15" max="95" step="5" value="${s.d2}" data-slider="d2">
              </label>
              <label class="anatomy-slider-item" style="grid-column: 1 / -1;">
                <div class="anatomy-slider-head">
                  <span data-slider-label>المقاومة / الثقل (F₂): <strong>${f2} N</strong></span>
                  <input type="number" class="anatomy-num-input" min="20" max="200" step="10" value="${f2}" data-num-input="f2" aria-label="قيمة المقاومة F2">
                </div>
                <input type="range" min="20" max="200" step="10" value="${f2}" data-slider="f2">
              </label>
            </div>
            <div class="anatomy-live-readout" style="border-color:${gainColor};">
              <div><strong>الفائدة الميكانيكية:</strong> <span dir="ltr">M.A = ${s.d1} / ${s.d2} = <b>${maStr}</b></span></div>
              <div><strong>القوة اللازمة لثقل ${f2} N:</strong> <span dir="ltr">F₁ = <b>${f1Needed} N</b></span></div>
              <div class="anatomy-readout-badge" style="color:${gainColor};">🎯 ${gainBadge}</div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setClass') {
          inst.state.leverClass = val;
          inst.state.animPhase = 0;
          inst.stepIdx = 0;
          if (val === 'second' && inst.state.d1 <= inst.state.d2) {
            inst.state.d1 = 80;
            inst.state.d2 = 35;
          } else if (val === 'third' && inst.state.d1 >= inst.state.d2) {
            inst.state.d1 = 35;
            inst.state.d2 = 80;
          }
        } else if (act === 'd1') {
          let v = Math.max(15, Math.min(95, Number(val) || 15));
          if (inst.state.leverClass === 'second' && v <= inst.state.d2) v = Math.min(95, inst.state.d2 + 10);
          if (inst.state.leverClass === 'third' && v >= inst.state.d2) v = Math.max(15, inst.state.d2 - 10);
          inst.state.d1 = v;
          inst.state.animPhase = 0;
        } else if (act === 'd2') {
          let v = Math.max(15, Math.min(95, Number(val) || 15));
          if (inst.state.leverClass === 'second' && v >= inst.state.d1) v = Math.max(15, inst.state.d1 - 10);
          if (inst.state.leverClass === 'third' && v <= inst.state.d1) v = Math.min(95, inst.state.d1 + 10);
          inst.state.d2 = v;
          inst.state.animPhase = 0;
        } else if (act === 'f2') {
          inst.state.f2 = Math.max(20, Math.min(200, Number(val) || 100));
          inst.state.animPhase = 0;
        }
      },
      renderSvg(inst, pfx) {
        const { leverClass, d1, d2 } = inst.state;
        const f2 = Number(inst.state.f2) || 100;
        const animPhase = Number(inst.state.animPhase) || 0;
        const ma = d1 / d2;
        const f1Num = (f2 * d2) / d1;
        const f1Needed = f1Num.toFixed(1);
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
        const phaseOffset = animPhase === 1 ? -2.2 : (animPhase === 2 ? 2.2 : 0);
        const baseTilt = leverClass === 'first'
          ? Math.max(-7, Math.min(7, (ma - 1) * -4))
          : (ma > 1 ? -3.5 : 3.5);
        const tilt = Math.max(-9, Math.min(9, baseTilt + phaseOffset));

        const arrowSpan = Math.max(46, Math.min(96, Math.round(40 + Math.min(f1Num, 300) * 0.18)));
        const effArrowY1 = effDir === 1 ? beamY - arrowSpan - 14 : beamY + arrowSpan - 10;
        const effArrowY2 = effDir === 1 ? beamY - 14 : beamY - arrowSpan + 10;
        const effLabelY = effDir === 1 ? effArrowY1 - 10 : effArrowY1 + 20;
        const loadBoxH = Math.max(44, Math.min(64, Math.round(42 + (f2 / 200) * 20)));
        const loadBoxW = Math.max(58, Math.min(74, Math.round(56 + (f2 / 200) * 16)));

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
                <rect x="${effortX - 54}" y="${effLabelY - 16}" width="108" height="24" rx="6" fill="#0284c7"/>
                <text class="anat-label" x="${effortX}" y="${effLabelY}" fill="#ffffff" font-size="11.5" font-weight="800" text-anchor="middle">F₁ = ${f1Needed} N</text>
              </g>

              <!-- Load / Resistance (F2) -->
              <g data-anatomy-part="load" class="anat-hotspot" tabindex="0" role="button" aria-label="المقاومة F2">
                <rect x="${loadX - loadBoxW / 2}" y="${beamY - loadBoxH - 10}" width="${loadBoxW}" height="${loadBoxH}" rx="8" fill="#f59e0b" stroke="#b45309" stroke-width="2.5"/>
                <text class="anat-label" x="${loadX}" y="${beamY - loadBoxH / 2 - 5}" fill="#ffffff" font-size="13" font-weight="900" text-anchor="middle">${f2} N</text>
                <line x1="${loadX}" y1="${beamY - 10}" x2="${loadX}" y2="${beamY + 38}" stroke="#dc2626" stroke-width="3.5" marker-end="url(#${pfx}_arrRed)"/>
                <text class="anat-label" x="${loadX}" y="${beamY - loadBoxH - 18}" fill="#b45309" font-size="12" font-weight="800" text-anchor="middle">المقاومة F₂</text>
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
            <text x="340" y="346" fill="#0f172a" font-size="12.2" font-weight="800" text-anchor="middle">F₁ (${f1Needed} N) × d₁ (${d1}) = F₂ (${f2} N) × d₂ (${d2})  |  M.A = ${ma.toFixed(2)}</text>
            <text x="340" y="364" fill="${ma > 1.02 ? '#059669' : (ma < 0.98 ? '#d97706' : '#0284c7')}" font-size="11.5" font-weight="700" text-anchor="middle">انقر على أي عنصر في الرسم لاستكشافه أو حرّك الأذرع والثقل في وضع «كيف يعمل؟»</text>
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
      getStepScopeLabel(inst) {
        const m = inst.state.mode;
        return m === 'normal' ? 'العين السليمة' : (m === 'hyperopia' ? 'طول النظر' : 'قصر النظر');
      },
      getSteps(inst) {
        const mode = inst.state.mode || 'myopia';
        if (mode === 'normal') {
          return [
            { title: '1. استقبال الضوء عبر القرنية', desc: 'تستقبل القرنية الشفافة الأشعة المتوازية وتبدأ بكسرها نحو عدسة العين.', focusPart: 'cornea', state: { lightLevel: 65 } },
            { title: '2. تنظيم شدة الضوء بالبؤبؤ', desc: 'يضيق البؤبؤ في الضوء الساطع لحماية الشبكية ويتسع في الإضاءة الخافتة.', focusPart: 'iris', state: { lightLevel: 95 } },
            { title: '3. تجميع البؤرة على الشبكية', desc: 'تركّز العدسة البلورية الأشعة بدقة على الشبكية فتُرى الأجسام القريبة والبعيدة بوضوح.', focusPart: 'retina', state: { lightLevel: 45 } }
          ];
        }
        if (mode === 'hyperopia') {
          return [
            { title: '1. دخول الأشعة من القرنية', desc: 'تدخل الأشعة من الأجسام القريبة عبر القرنية إلى عدسة العين.', focusPart: 'cornea', state: { withLens: false, lensPower: 0 } },
            { title: '2. الخلل: البؤرة خلف الشبكية', desc: 'بسبب قصر كرة العين أو قلة تحدب العدسة، تتلاقى الأشعة خلف الشبكية فتتشوش الرؤية القريبة.', focusPart: 'retina', state: { withLens: false, lensPower: 0 } },
            { title: '3. تقريب البؤرة بالعدسة المحدّبة', desc: 'تجمع العدسة المحدّبة الأشعة قبل دخولها العين لتتقدم البؤرة تدريجياً نحو الشبكية.', focusPart: 'corrective_lens', state: { withLens: true, lensPower: 2 } },
            { title: '4. استقرار البؤرة بدقة (+3.0 D)', desc: 'عند القوة المناسبة تسقط البؤرة مباشرة على الشبكية وتعود الرؤية القريبة واضحة تماماً.', focusPart: 'optic_nerve', state: { withLens: true, lensPower: 3 } }
          ];
        }
        return [
          { title: '1. دخول الأشعة من القرنية', desc: 'تدخل الأشعة المتوازية من الأجسام البعيدة عبر القرنية الشفافة.', focusPart: 'cornea', state: { withLens: false, lensPower: 0 } },
          { title: '2. الخلل: البؤرة أمام الشبكية', desc: 'بسبب طول كرة العين أو زيادة تحدب العدسة، تتجمع الأشعة قبل الوصول إلى الشبكية.', focusPart: 'eye_lens', state: { withLens: false, lensPower: 0 } },
          { title: '3. تفريق الأشعة بالعدسة المقعّرة', desc: 'تباعد العدسة المقعّرة الأشعة قليلاً قبل دخول العين لتتأخر البؤرة نحو الشبكية.', focusPart: 'corrective_lens', state: { withLens: true, lensPower: -2 } },
          { title: '4. استقرار البؤرة بدقة (-3.0 D)', desc: 'عند القوة المناسبة تقع البؤرة على الشبكية مباشرةً وتُرى الأجسام البعيدة بوضوح.', focusPart: 'retina', state: { withLens: true, lensPower: -3 } }
        ];
      },
      steps: [
        { title: 'قصر النظر (البؤرة أمام الشبكية)', desc: 'يرى المصاب الأجسام القريبة بوضوح والبعيدة مشوشة لأن الأشعة تتجمع أمام الشبكية.', focusPart: 'eye_lens', state: { mode: 'myopia', withLens: false, lensPower: 0 } }
      ],
      initialState: () => ({ mode: 'myopia', withLens: false, lensPower: 0, lightLevel: 65 }),
      renderControls(inst) {
        const { mode, withLens } = inst.state;
        const lensPower = Number(inst.state.lensPower) || 0;
        const lightLevel = Number(inst.state.lightLevel) || 65;
        let focusX = 536;
        if (mode === 'myopia') focusX = Math.round(468 + Math.min(5, Math.max(0, -lensPower)) * (68 / 3));
        else if (mode === 'hyperopia') focusX = Math.round(582 - Math.min(5, Math.max(0, lensPower)) * (46 / 3));
        const deltaRetina = focusX - 536;

        let statusText = `رؤية سليمة واضحة — البؤرة على الشبكية (شدة الإضاءة ${lightLevel}%).`;
        let statusColor = '#059669';
        if (mode === 'myopia') {
          if (Math.abs(deltaRetina) <= 6) {
            statusText = `تم تصحيح قصر النظر ✅: عند (${lensPower.toFixed(1)} D) تسقط البؤرة بدقة على الشبكية.`;
            statusColor = '#059669';
          } else if (deltaRetina < -6) {
            statusText = `قصر النظر ⚠️: البؤرة أمام الشبكية — حرّك قوة العدسة المقعّرة نحو -3.0 D.`;
            statusColor = '#dc2626';
          } else {
            statusText = `تصحيح زائد ⚠️: العدسة قوية جداً (${lensPower.toFixed(1)} D) فتجاوزت البؤرة الشبكية!`;
            statusColor = '#d97706';
          }
        } else if (mode === 'hyperopia') {
          if (Math.abs(deltaRetina) <= 6) {
            statusText = `تم تصحيح طول النظر ✅: عند (+${lensPower.toFixed(1)} D) تسقط البؤرة بدقة على الشبكية.`;
            statusColor = '#059669';
          } else if (deltaRetina > 6) {
            statusText = `طول النظر ⚠️: البؤرة خلف الشبكية — ارفع قوة العدسة المحدّبة نحو +3.0 D.`;
            statusColor = '#dc2626';
          } else {
            statusText = `تصحيح زائد ⚠️: العدسة قوية جداً (+${lensPower.toFixed(1)} D) فتقدمت البؤرة أمام الشبكية!`;
            statusColor = '#d97706';
          }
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
            ${mode === 'normal' ? `
              <div class="anatomy-sliders-grid">
                <label class="anatomy-slider-item" style="grid-column: 1 / -1;">
                  <div class="anatomy-slider-head">
                    <span data-slider-label>شدة الإضاءة (تغيّر اتساع البؤبؤ): <strong>${lightLevel}%</strong></span>
                    <input type="number" class="anatomy-num-input" min="10" max="100" step="5" value="${lightLevel}" data-num-input="lightLevel" aria-label="شدة الإضاءة">
                  </div>
                  <input type="range" min="10" max="100" step="5" value="${lightLevel}" data-slider="lightLevel">
                </label>
              </div>
            ` : `
              <div class="anatomy-ctrl-row">
                <button type="button" class="anatomy-toggle-btn ${withLens ? 'active' : ''}" data-act="toggleLens">
                  👓 ${withLens ? 'إزالة العدسة الطبية المصحّحة' : `وضع عدسة ${mode === 'myopia' ? 'مقعّرة (-3.0 D)' : 'محدّبة (+3.0 D)'}`}
                </button>
              </div>
              <div class="anatomy-sliders-grid">
                <label class="anatomy-slider-item" style="grid-column: 1 / -1;">
                  <div class="anatomy-slider-head">
                    <span data-slider-label>قوة العدسة الطبية (Diopter): <strong dir="ltr">${lensPower > 0 ? '+' : ''}${lensPower.toFixed(1)} D</strong></span>
                    <input type="number" class="anatomy-num-input" min="${mode === 'myopia' ? -5 : 0}" max="${mode === 'myopia' ? 0 : 5}" step="0.5" value="${lensPower}" data-num-input="lensPower" aria-label="قوة العدسة بالديوبتر">
                  </div>
                  <input type="range" min="${mode === 'myopia' ? -5 : 0}" max="${mode === 'myopia' ? 0 : 5}" step="0.5" value="${lensPower}" data-slider="lensPower">
                </label>
              </div>
            `}
            <div class="anatomy-live-readout" style="border-color:${statusColor};">
              <div class="anatomy-readout-badge" style="color:${statusColor};">${statusText}</div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setEyeMode') {
          inst.state.mode = val;
          inst.state.withLens = false;
          inst.state.lensPower = 0;
          inst.stepIdx = 0;
        } else if (act === 'toggleLens') {
          inst.state.withLens = !inst.state.withLens;
          if (inst.state.withLens) {
            inst.state.lensPower = inst.state.mode === 'myopia' ? -3 : 3;
          } else {
            inst.state.lensPower = 0;
          }
        } else if (act === 'lensPower') {
          const raw = Number(val);
          if (inst.state.mode === 'myopia') {
            inst.state.lensPower = Math.max(-5, Math.min(0, Number.isFinite(raw) ? raw : 0));
          } else {
            inst.state.lensPower = Math.max(0, Math.min(5, Number.isFinite(raw) ? raw : 0));
          }
          inst.state.withLens = Math.abs(inst.state.lensPower) > 0.05;
        } else if (act === 'lightLevel') {
          const raw = Number(val);
          inst.state.lightLevel = Math.max(10, Math.min(100, Number.isFinite(raw) ? raw : 65));
        }
      },
      renderSvg(inst, pfx) {
        const { mode, withLens } = inst.state;
        const lensPower = Number(inst.state.lensPower) || 0;
        const lightLevel = Number(inst.state.lightLevel) || 65;
        const showLens = (mode !== 'normal' && (withLens || Math.abs(lensPower) > 0.05));
        const retinaX = 536;
        let focusX = retinaX;
        if (mode === 'myopia') focusX = Math.round(468 + Math.min(5, Math.max(0, -lensPower)) * (68 / 3));
        if (mode === 'hyperopia') focusX = Math.round(582 - Math.min(5, Math.max(0, lensPower)) * (46 / 3));

        const focusOnRetina = Math.abs(focusX - retinaX) <= 6;
        const pupilClose = mode === 'normal' ? Math.round(((lightLevel - 10) / 90) * 14) : 0;
        const irisH = 34 + pupilClose;
        const irisBotY = 218 - pupilClose;

        const yTop = 148;
        const yBot = 242;
        const powerFactor = mode === 'normal' ? 0 : Math.min(1.5, Math.abs(lensPower) / 3);
        const lensEdgeTop = showLens ? (mode === 'myopia' ? Math.round(yTop - 8 * powerFactor) : Math.round(yTop + 8 * powerFactor)) : yTop;
        const lensEdgeBot = showLens ? (mode === 'myopia' ? Math.round(yBot + 8 * powerFactor) : Math.round(yBot - 8 * powerFactor)) : yBot;

        const rayColor = focusOnRetina ? '#16a34a' : (Math.abs(focusX - retinaX) <= 20 ? '#d97706' : '#dc2626');
        const rayOpacity = mode === 'normal' ? (0.45 + (lightLevel / 100) * 0.55).toFixed(2) : '1';
        const focusLabel = focusOnRetina
          ? 'بؤرة واضحة على الشبكية'
          : (focusX < retinaX ? 'تتلاقى أمام الشبكية' : 'تتلاقى خلف الشبكية');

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
            <text x="340" y="37" fill="#ffffff" font-size="14" font-weight="800" text-anchor="middle">تشريح العين ومسار الأشعة: ${mode === 'normal' ? `عين سليمة (إضاءة ${lightLevel}%)` : (mode === 'myopia' ? 'قصر النظر' : 'طول النظر')}${showLens ? ` (${lensPower > 0 ? '+' : ''}${lensPower.toFixed(1)} D)` : ''}</text>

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
              <rect x="288" y="138" width="10" height="${irisH}" rx="4" fill="#1d4ed8"/>
              <rect x="288" y="${irisBotY}" width="10" height="${irisH}" rx="4" fill="#1d4ed8"/>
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
              <text class="anat-label" x="166" y="114" fill="${showLens ? '#047857' : '#64748b'}" font-size="11.5" font-weight="800" text-anchor="middle">${showLens ? (mode === 'myopia' ? `مقعرة (${lensPower.toFixed(1)} D)` : `محدبة (+${lensPower.toFixed(1)} D)`) : 'موضع العدسة الطبية'}</text>
            </g>

            <!-- Light Rays -->
            <g pointer-events="none" opacity="${rayOpacity}">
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
            <text x="340" y="363" fill="#334155" font-size="11.5" font-weight="700" text-anchor="middle">اضغط على أي جزء من العين للتشريح المفصل، أو عدّل قوة العدسة والإضاءة في وضع «كيف يعمل؟»</text>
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
      getStepScopeLabel(inst) {
        return inst.state.lightMode === 'night' ? 'وضع الليل (الظلام)' : 'وضع النهار (ضوء الشمس)';
      },
      getSteps(inst) {
        const isNight = inst.state.lightMode === 'night';
        if (isNight) {
          return [
            { title: '1. استمرار الحركة بالسوط ليلاً', desc: 'تواصل اليوغلينا السباحة بنشاط عبر دوران السوط للبحث عن الغذاء أو الضوء.', focusPart: 'flagellum', state: { lightIntensity: 0 } },
            { title: '2. توقف البناء الضوئي مؤقتاً', desc: 'في غياب ضوء الشمس تخمل البلاستيدات الخضراء وتتوقف عن إنتاج الغذاء ذاتياً.', focusPart: 'chloroplasts', state: { lightIntensity: 0 } },
            { title: '3. امتصاص المواد العضوية عبر القشيرة', desc: 'تتحول إلى تغذية غير ذاتية (حيوانية) بامتصاص المواد العضوية المذابة عبر القشيرة المرنة.', focusPart: 'pellicle', state: { lightIntensity: 0 } },
            { title: '4. تنظيم التوازن المائي والتكاثر', desc: 'تطرد الفجوة المتقلصة الماء الزائد باستمرار بينما تنظم النواة العمليات الحيوية والانشطار.', focusPart: 'contractile_vacuole', state: { lightIntensity: 0 } }
          ];
        }
        return [
          { title: '1. الحركة الموجّهة بالسوط', desc: 'يتحرك السوط في مقدمة الجسم ليدفع اليوغلينا برشاقة في المياه العذبة.', focusPart: 'flagellum', state: { lightIntensity: Math.max(40, inst.state.lightIntensity || 80) } },
          { title: '2. استشعار الضوء بالبقعة العينية', desc: 'تلتقط البقعة العينية الحمراء أشعة الشمس وتوجه اليوغلينا نحو مصدر الضوء.', focusPart: 'eyespot', state: { lightIntensity: Math.max(60, inst.state.lightIntensity || 80) } },
          { title: '3. البناء الضوئي نهاراً (صفة نباتية)', desc: 'تنشط البلاستيدات الخضراء وتصنع الغذاء ذاتياً من الماء وCO₂ وتطلق فقاعات الأكسجين.', focusPart: 'chloroplasts', state: { lightIntensity: 100 } },
          { title: '4. التوازن الأسموزي بالفجوة المتقلصة', desc: 'تجمع الفجوة المتقلصة الماء الزائد الداخل للخلية وتضخه للخارج لحمايتها من الانفجار.', focusPart: 'contractile_vacuole', state: { lightIntensity: Math.max(50, inst.state.lightIntensity || 80) } }
        ];
      },
      steps: [
        { title: 'الحركة الموجّهة بالسوط', desc: 'يتحرك السوط في مقدمة الجسم ليدفع اليوغلينا برشاقة في المياه العذبة.', focusPart: 'flagellum', state: { lightMode: 'day', lightIntensity: 80 } }
      ],
      initialState: () => ({ lightMode: 'day', lightIntensity: 80 }),
      renderControls(inst) {
        const intensity = Number.isFinite(Number(inst.state.lightIntensity)) ? Number(inst.state.lightIntensity) : (inst.state.lightMode === 'night' ? 0 : 80);
        const isDay = inst.state.lightMode !== 'night' && intensity >= 20;
        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">بيئة الإضاءة:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${isDay ? 'active' : ''}" data-act="setLight" data-val="day">☀️ وضع النهار (ضوء الشمس)</button>
                <button type="button" class="anatomy-chip-btn ${!isDay ? 'active' : ''}" data-act="setLight" data-val="night">🌙 وضع الليل (الظلام)</button>
              </div>
            </div>
            <div class="anatomy-sliders-grid">
              <label class="anatomy-slider-item" style="grid-column: 1 / -1;">
                <div class="anatomy-slider-head">
                  <span data-slider-label>شدة الإضاءة المحيطة: <strong>${intensity}%</strong></span>
                  <input type="number" class="anatomy-num-input" min="0" max="100" step="5" value="${intensity}" data-num-input="lightIntensity" aria-label="شدة الإضاءة">
                </div>
                <input type="range" min="0" max="100" step="5" value="${intensity}" data-slider="lightIntensity">
              </label>
            </div>
            <div class="anatomy-live-readout" style="border-color:${isDay ? '#16a34a' : '#4f46e5'};">
              <div><strong>نمط التغذية الحالي:</strong> ${isDay ? `🌿 تغذية ذاتية (نباتية) — نشاط البناء الضوئي ${intensity}%` : '🍽️ تغذية غير ذاتية (حيوانية) بامتصاص المواد العضوية'}</div>
              <div class="anatomy-readout-badge" style="color:${isDay ? '#15803d' : '#4338ca'};">
                ${isDay ? 'البقعة العينية تقود الخلية نحو الضوء والبلاستيدات تُنتج الغذاء والأكسجين.' : 'في الظلام تتوقف البلاستيدات وتمتص القشيرة المواد العضوية المذابة في الماء.'}
              </div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setLight') {
          inst.state.lightMode = val;
          inst.state.lightIntensity = val === 'night' ? 0 : 80;
          inst.stepIdx = 0;
        } else if (act === 'lightIntensity') {
          const v = Math.max(0, Math.min(100, Number(val) || 0));
          inst.state.lightIntensity = v;
          inst.state.lightMode = v >= 20 ? 'day' : 'night';
        }
      },
      renderSvg(inst, pfx) {
        const intensity = Number.isFinite(Number(inst.state.lightIntensity)) ? Number(inst.state.lightIntensity) : (inst.state.lightMode === 'night' ? 0 : 80);
        const isDay = inst.state.lightMode !== 'night' && intensity >= 20;
        const sunOpacity = Math.max(0.25, intensity / 100).toFixed(2);
        const bgStart = isDay ? '#f0fdf4' : '#0f172a';
        const bgEnd = isDay ? '#dcfce7' : '#1e293b';
        const bodyFill = isDay ? '#bbf7d0' : '#334155';
        const bodyStroke = isDay ? '#15803d' : '#38bdf8';
        const chloroFill = isDay ? (intensity >= 65 ? '#16a34a' : '#4ade80') : '#475569';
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
            <text x="340" y="37" fill="#ffffff" font-size="14" font-weight="800" text-anchor="middle">${isDay ? `☀️ اليوغلينا نهاراً (إضاءة ${intensity}%): بناء ضوئي ذاتي` : '🌙 اليوغلينا ليلاً: امتصاص المواد العضوية (صفة حيوانية)'}</text>

            ${isDay ? `
              <!-- Sunlight Rays & O2 output -->
              <g pointer-events="none" opacity="${sunOpacity}">
                <circle cx="80" cy="88" r="${18 + Math.round(intensity * 0.08)}" fill="#fde047" stroke="#f59e0b" stroke-width="2.5"/>
                <line x1="108" y1="98" x2="175" y2="148" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="6 4"/>
                <line x1="98" y1="115" x2="165" y2="164" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="6 4"/>
                <text x="80" y="128" fill="#b45309" font-size="11" font-weight="800" text-anchor="middle">أشعة الضوء (${intensity}%)</text>
                ${intensity >= 45 ? `
                  <circle cx="485" cy="96" r="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
                  <text x="485" y="100" fill="#0369a1" font-size="9" font-weight="900" text-anchor="middle">O₂</text>
                ` : ''}
                ${intensity >= 75 ? `
                  <circle cx="525" cy="82" r="11" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
                  <text x="525" y="86" fill="#0369a1" font-size="9.5" font-weight="900" text-anchor="middle">O₂</text>
                ` : ''}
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
      getStepScopeLabel() {
        return 'تفاعل Na + Cl → Na⁺Cl⁻';
      },
      steps: [
        { title: '1. ذرتان متعادلتان (Na و Cl)', desc: 'الصوديوم (2,8,1) يمتلك إلكتروناً زائداً، والكلور (2,8,7) ينقصه إلكترون واحد للاستقرار.', focusPart: 'na_nucleus', state: { stage: 1, transferPct: 0 } },
        { title: '2. انتقال إلكترون التكافؤ', desc: 'ينتقل إلكترون الغلاف الخارجي من ذرة الصوديوم الفلزية إلى ذرة الكلور اللافلزية.', focusPart: 'valence_electron', state: { stage: 2, transferPct: 45 } },
        { title: '3. تكون الأيونات المستقرة (Na⁺ و Cl⁻)', desc: 'يصبح الصوديوم أيوناً موجباً (2,8) والكلور أيون كلوريد سالباً (2,8,8) وكلاهما مستقر.', focusPart: 'cl_outer', state: { stage: 3, transferPct: 85 } },
        { title: '4. التجاذب وتكوّن ملح الطعام NaCl', desc: 'تتجاذب الشحنتان المختلفتان بقوة كهربائية لتكوين الرابطة الأيونية في بلورة NaCl.', focusPart: 'ionic_attraction', state: { stage: 4, transferPct: 100 } }
      ],
      initialState: () => ({ stage: 2, transferPct: 45 }),
      renderControls(inst) {
        const st = inst.state.stage;
        const pct = Number.isFinite(Number(inst.state.transferPct)) ? Number(inst.state.transferPct) : 45;
        const descMap = {
          1: 'ذرتان متعادلتان كهربائياً: Na (11 إلكترون) و Cl (17 إلكترون).',
          2: `انتقال إلكترون التكافؤ الوحيد من غلاف الصوديوم نحو الكلور (${pct}%).`,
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
            <div class="anatomy-sliders-grid">
              <label class="anatomy-slider-item" style="grid-column: 1 / -1;">
                <div class="anatomy-slider-head">
                  <span data-slider-label>تقدم انتقال الإلكترون (e⁻): <strong>${pct}%</strong></span>
                  <input type="number" class="anatomy-num-input" min="0" max="100" step="5" value="${pct}" data-num-input="transferPct" aria-label="تقدم انتقال الإلكترون">
                </div>
                <input type="range" min="0" max="100" step="5" value="${pct}" data-slider="transferPct">
              </label>
            </div>
            <div class="anatomy-live-readout" style="border-color:#059669;">
              <div class="anatomy-readout-badge" style="color:#047857;">⚛️ ${descMap[st]}</div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setStage') {
          const st = Math.max(1, Math.min(4, Number(val) || 1));
          const pctMap = { 1: 0, 2: 45, 3: 85, 4: 100 };
          inst.state.stage = st;
          inst.state.transferPct = pctMap[st];
          inst.stepIdx = st - 1;
        } else if (act === 'transferPct') {
          const pct = Math.max(0, Math.min(100, Number(val) || 0));
          inst.state.transferPct = pct;
          inst.state.stage = pct < 10 ? 1 : (pct < 75 ? 2 : (pct < 95 ? 3 : 4));
          inst.stepIdx = inst.state.stage - 1;
        }
      },
      renderSvg(inst, pfx) {
        const st = inst.state.stage;
        const pct = Number.isFinite(Number(inst.state.transferPct)) ? Number(inst.state.transferPct) : (st === 1 ? 0 : (st === 2 ? 45 : (st === 3 ? 85 : 100)));
        const t = pct / 100;
        const naHasOuter = pct < 75;
        const clGained = pct >= 75;
        const showBond = pct >= 95;
        // Quadratic Bezier P0(273,195), P1(332,96), P2(397,195)
        const ex = Math.round((1 - t) * (1 - t) * 273 + 2 * (1 - t) * t * 332 + t * t * 397);
        const ey = Math.round((1 - t) * (1 - t) * 195 + 2 * (1 - t) * t * 96 + t * t * 195);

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
            <text x="340" y="37" fill="#ffffff" font-size="14" font-weight="800" text-anchor="middle">تكوين الرابطة الأيونية في كلوريد الصوديوم (Na + Cl → Na⁺Cl⁻ • ${pct}%)</text>

            <!-- Sodium (Left, cx=165, cy=195) -->
            <g data-anatomy-part="na_shells" class="anat-hotspot" tabindex="0" role="button" aria-label="الأغلفة الداخلية للصوديوم">
              <circle cx="165" cy="195" r="46" fill="none" stroke="#0284c7" stroke-width="2.2"/>
              <circle cx="165" cy="195" r="78" fill="none" stroke="#0284c7" stroke-width="2.2"/>
              ${naHasOuter ? `<circle cx="165" cy="195" r="108" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="${pct > 10 ? '5 4' : 'none'}" opacity="${Math.max(0.25, 1 - t).toFixed(2)}"/>` : ''}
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
              <text x="165" y="199" fill="#ffffff" font-size="12" font-weight="900" text-anchor="middle">${clGained ? 'Na⁺' : 'Na'}</text>
              <text class="anat-label" x="165" y="325" fill="#c2410c" font-size="12" font-weight="800" text-anchor="middle">${clGained ? 'أيون الصوديوم Na⁺ (2,8)' : 'ذرة الصوديوم Na (2,8,1)'}</text>
            </g>

            <!-- Valence Electron (transfers smoothly along arc from Na to Cl) -->
            <g data-anatomy-part="valence_electron" class="anat-hotspot" tabindex="0" role="button" aria-label="إلكترون التكافؤ المنتقل">
              ${pct > 5 && pct < 95 ? `<path d="M 273 190 Q 332 96 393 188" fill="none" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#${pfx}_arrTrans)"/>` : ''}
              <circle cx="${ex}" cy="${ey}" r="9.5" fill="#ef4444" stroke="#fef08a" stroke-width="2.2"/>
              <text class="anat-label" x="${ex}" y="${ey - 16}" fill="#dc2626" font-size="11" font-weight="800" text-anchor="middle">${pct < 10 ? 'e⁻ تكافؤ' : (pct < 95 ? `e⁻ (${pct}%)` : 'e⁻ مكتسب')}</text>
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
      getStepScopeLabel(inst) {
        const ph = Number(inst.state.ph);
        return `محلول pH = ${ph}`;
      },
      getSteps(inst) {
        const ph = Number(inst.state.ph);
        const typeTxt = ph < 7 ? 'وسط حامضي' : (ph === 7 ? 'وسط متعادل تماماً' : 'وسط قاعدي');
        const ionTxt = ph < 7 ? 'يطغى تركيز أيونات الهيدروجين الموجبة (H⁺) على أيونات (OH⁻).' : (ph === 7 ? 'يتساوى تركيز أيونات الهيدروجين (H⁺) والهيدروكسيد (OH⁻).' : 'يطغى تركيز أيونات الهيدروكسيد السالبة (OH⁻) على أيونات (H⁺).');
        const litmusTxt = ph < 7 ? 'تتحول ورقة عباد الشمس الزرقاء إلى حمراء، وتبقى الحمراء حمراء.' : (ph === 7 ? 'لا يتغير لون ورقتي عباد الشمس الحمراء أو الزرقاء عند pH = 7.' : 'تتحول ورقة عباد الشمس الحمراء إلى زرقاء، وتبقى الزرقاء زرقاء.');
        const phenTxt = ph >= 9 ? 'يتحول دليل الفينولفثالين الشفاف إلى اللون الوردي القرمزي (وسط قاعدي قوي).' : 'يبقى دليل الفينولفثالين عديم اللون (شفافاً) في هذه القيمة.';
        return [
          { title: `1. موضع pH = ${ph} على المقياس`, desc: `القيمة ${ph} تصنّف المحلول ضمن (${typeTxt}) على مقياس الرقم الهيدروجيني المدرج من 0 إلى 14.`, focusPart: 'ph_bar' },
          { title: `2. توازن الأيونات عند pH = ${ph}`, desc: ionTxt, focusPart: 'beaker' },
          { title: `3. استجابة ورقتي عباد الشمس`, desc: litmusTxt, focusPart: 'litmus_strip' },
          { title: `4. استجابة دليل الفينولفثالين`, desc: phenTxt, focusPart: 'phenolphthalein' }
        ];
      },
      steps: [
        { title: 'قراءة شريط الـ pH الكامل', desc: 'يُمكّن الشريط الملون من المقارنة السريعة لقوة الحامض أو القاعدة وتحديد المادة.', focusPart: 'ph_bar' }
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
                <div class="anatomy-slider-head">
                  <span data-slider-label>قيمة الرقم الهيدروجيني (pH): <strong>${ph}</strong> (${info})</span>
                  <input type="number" class="anatomy-num-input" min="0" max="14" step="1" value="${ph}" data-num-input="ph" aria-label="قيمة pH">
                </div>
                <input type="range" min="0" max="14" step="1" value="${ph}" data-slider="ph">
              </label>
            </div>
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">تعديل تدريجي وعينات سريعة:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn" data-act="shiftPh" data-val="-1">➖ حامضية (-1)</button>
                <button type="button" class="anatomy-chip-btn" data-act="shiftPh" data-val="1">➕ قاعدية (+1)</button>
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
        if (act === 'setPh' || act === 'ph') {
          const parsed = Number(val);
          inst.state.ph = Math.max(0, Math.min(14, Math.round(Number.isFinite(parsed) ? parsed : 7)));
        } else if (act === 'shiftPh') {
          inst.state.ph = Math.max(0, Math.min(14, Number(inst.state.ph) + (Number(val) || 0)));
        }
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
      getStepScopeLabel(inst) {
        if (inst.state.subTab === 'syntax') {
          const sent = ARABIC_SYNTAX_SENTENCES[inst.state.sentenceId] || ARABIC_SYNTAX_SENTENCES.asmaa5;
          return `إعراب: ${sent.sentence}`;
        }
        const wordObj = ARABIC_MORPH_WORDS[inst.state.wordId] || ARABIC_MORPH_WORDS.istaghfara;
        return `وزن: ${wordObj.word} (${wordObj.weight})`;
      },
      getSteps(inst) {
        const st = inst.state;
        if (st.subTab === 'syntax') {
          const sent = ARABIC_SYNTAX_SENTENCES[st.sentenceId] || ARABIC_SYNTAX_SENTENCES.asmaa5;
          return sent.tokens.map((tok, i) => ({
            title: `${i + 1}. تحليل «${tok.text}» (${tok.roleTitle})`,
            desc: `${tok.irab} العلامة: ${tok.sign}.`,
            focusPart: tok.id
          }));
        }
        const wordObj = ARABIC_MORPH_WORDS[st.wordId] || ARABIC_MORPH_WORDS.istaghfara;
        const steps = [
          {
            title: `1. عزل حروف الجذر الأصلية في «${wordObj.word}»`,
            desc: `${wordObj.ruleTitle}: نحدّد الحروف الأصلية المقابلة لـ (ف، ع، ل) باللون الأخضر.`,
            focusPart: 'root_fa',
            state: { isolateRoot: true }
          }
        ];
        const hasExtra = wordObj.letters.some(l => l.role === 'extra_letters');
        const hasDeleted = wordObj.letters.some(l => l.role === 'deleted_letter');
        if (hasExtra) {
          const extras = wordObj.letters.filter(l => l.role === 'extra_letters').map(l => l.ch).join('، ');
          steps.push({
            title: `2. إنزال أحرف الزيادة (${extras})`,
            desc: 'الحروف الزائدة من «سألتمونيها» تنزل بلفظها وحركاتها في الميزان الصرفي باللون البنفسجي.',
            focusPart: 'extra_letters',
            state: { isolateRoot: false }
          });
        }
        if (hasDeleted) {
          steps.push({
            title: '2. تطبيق قاعدة الحذف الصرفي',
            desc: 'ما يُحذف من أصل الكلمة يُحذف ما يقابله تماماً في الميزان الصرفي.',
            focusPart: 'deleted_letter',
            state: { isolateRoot: false }
          });
        }
        const ayn = wordObj.letters.find(l => l.role === 'root_ayn');
        if (ayn) {
          steps.push({
            title: `${steps.length + 1}. مطابقة الحركات لعين الكلمة (${ayn.ch} ⇠ ${ayn.w})`,
            desc: `${ayn.note} تُنقل الحركات والسكنات بدقة إلى الميزان الصرفي.`,
            focusPart: 'root_ayn',
            state: { isolateRoot: false }
          });
        }
        steps.push({
          title: `${steps.length + 1}. الوزن الصرفي النهائي: ${wordObj.word} ⇠ ${wordObj.weight}`,
          desc: wordObj.summary,
          focusPart: 'final_weight',
          state: { isolateRoot: false }
        });
        return steps;
      },
      steps: [
        { title: 'وزن المزيد (اِسْتَغْفَرَ = اِسْتَفْعَلَ)', desc: 'نُبقي حروف الجذر (ف، ع، ل) وننزل حروف الزيادة (ا، س، ت) بلفظها.', focusPart: 'extra_letters' }
      ],
      initialState: (opts) => {
        const lid = Number(opts && opts.lessonId);
        const startSyntax = (lid === 4013 || lid === 4023 || lid === 4053);
        const sentenceId = lid === 4053 ? 'naib' : (lid === 4013 ? 'muthanna' : 'asmaa5');
        return {
          subTab: startSyntax ? 'syntax' : 'morphology',
          wordId: 'istaghfara',
          sentenceId,
          isolateRoot: false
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
              <div class="anatomy-ctrl-row">
                <button type="button" class="anatomy-toggle-btn ${st.isolateRoot ? 'active' : ''}" data-act="toggleIsolateRoot">
                  🌱 ${st.isolateRoot ? 'إظهار حروف الزيادة والحذف كاملة' : 'عزل حروف الجذر الأصلية فقط (ف ع ل)'}
                </button>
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
          inst.state.isolateRoot = false;
          inst.selectedPartId = null;
          inst.stepIdx = 0;
          if (inst.mode === 'quiz') inst.quiz = null;
        } else if (act === 'setWord') {
          inst.state.wordId = val;
          inst.state.isolateRoot = false;
          inst.selectedPartId = null;
          inst.stepIdx = 0;
          if (inst.mode === 'quiz') inst.quiz = null;
        } else if (act === 'setSentence') {
          inst.state.sentenceId = val;
          inst.selectedPartId = null;
          inst.stepIdx = 0;
          if (inst.mode === 'quiz') inst.quiz = null;
        } else if (act === 'toggleIsolateRoot') {
          inst.state.isolateRoot = !inst.state.isolateRoot;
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
          const isDimmed = Boolean(st.isolateRoot && (isExtra || isDeleted));
          const fillTop = isDeleted ? '#fee2e2' : (isExtra ? '#f3e8ff' : '#dcfce7');
          const strokeTop = isDeleted ? '#dc2626' : (isExtra ? '#7e22ce' : '#16a34a');
          const textTop = isDeleted ? '#991b1b' : (isExtra ? '#6b21a8' : '#166534');
          const tag = isDeleted ? 'محذوف' : (isExtra ? 'زائد' : 'أصلي');

          return `
            <g data-anatomy-part="${lt.role}" class="anat-hotspot" tabindex="0" role="button" aria-label="${escAttr(lt.label)}" opacity="${isDimmed ? '0.24' : '1'}">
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
    },

    // =====================================================================
    // 7. الرياضيات (أ): المستوي الإحداثي والتحويلات الهندسية والدالة الخطية
    // =====================================================================
    {
      id: 'anatomy_math_coord_transforms',
      currId: 8,
      subjectKey: 'math',
      subjectLabel: 'الرياضيات',
      icon: '📐',
      accent: '#7e22ce',
      lessonIds: [8026, 8061, 8062, 8063, 8064, 8066, 8065],
      title: 'مختبر المستوي الإحداثي والتحويلات الهندسية والدالة الخطية',
      subtitle: 'حرّك المثلث وشاهد الانعكاس والدوران والانسحاب لحظياً، أو استكشف ميل المستقيم y = mx + b',
      keywords: [
        'المستوي الاحداثي', 'المستوي الإحداثي', 'الانعكاس', 'الدوران', 'الانسحاب',
        'التحويلات الهندسية', 'التحويلات الهندسيه', 'ميل المستقيم', 'الدالة الخطية',
        'الداله الخطيه', 'y = mx + b', 'معادلة المستقيم', 'محور السينات', 'محور الصادات', 'الربع'
      ],
      parts: [
        {
          id: 'origin',
          name: 'نقطة الأصل (0, 0)',
          en: 'Origin (0, 0)',
          icon: '🎯',
          short: 'نقطة تقاطع المحورين السيني والصادي وهي مركز الإحداثيات.',
          desc: 'النقطة التي إحداثياها (0, 0)، عندها يتعامد محور السينات الأفقي مع محور الصادات العمودي، وتُعد مركز الدوران في التحويلات الهندسية.',
          examNote: 'الدوران حول نقطة الأصل (0, 0) بزاوية 90° أو 180° أو 270° يغيّر إشارات ومواقع (x, y) وفق قاعدة ثابتة.',
          hint: 'نقطة تقاطع المحورين في منتصف الشبكة الإحداثية.'
        },
        {
          id: 'x_axis',
          name: 'محور السينات (X-axis)',
          en: 'Horizontal X-Axis',
          icon: '↔️',
          short: 'المحور الأفقي الذي يحدّد الإحداثي السيني (x) ويمينُه موجب ويسارُه سالب.',
          desc: 'يمثل المحور الأفقي في المستوي الإحداثي. عند الانعكاس حول محور السينات يثبت الإحداثي السيني وتُعكس إشارة الصادي: Rx(x, y) = (x, -y).',
          examNote: 'قاعدة مهمة: الانعكاس حول محور السينات يغيّر إشارة y فقط، أما الانعكاس حول الصادات فيغيّر إشارة x فقط.',
          hint: 'المحور الأفقي المرقّم يميناً ويساراً.'
        },
        {
          id: 'y_axis',
          name: 'محور الصادات (Y-axis)',
          en: 'Vertical Y-Axis',
          icon: '↕️',
          short: 'المحور العمودي الذي يحدّد الإحداثي الصادي (y) وأعلاه موجب وأسفله سالب.',
          desc: 'يتعامد مع محور السينات في نقطة الأصل. عند الانعكاس حول محور الصادات تتحول النقطة (x, y) إلى (-x, y)، وتقع عليه نقطة المقطع الصادي (0, b).',
          examNote: 'أي نقطة تقع على محور الصادات يكون إحداثيها السيني x = 0، مثل (0, b).',
          hint: 'المحور العمودي المرقّم صعوداً وهبوطاً.'
        },
        {
          id: 'quadrants',
          name: 'الأرباع الأربعة في المستوي',
          en: 'Four Quadrants (I–IV)',
          icon: '🧭',
          short: 'تقسيم المستوي الإحداثي إلى 4 أرباع تبعاً لإشارتي (x, y).',
          desc: 'الربع الأول (+, +)، الربع الثاني (-, +)، الربع الثالث (-, -)، والربع الرابع (+, -). معرفة إشارات الأرباع تساعدك على التحقق السريع من صحة التحويل الهندسي.',
          examNote: 'إذا كانت النقطة في الربع الأول (x>0, y>0)، فإن انعكاسها حول محور السينات ينقلها إلى الربع الرابع (+, -).',
          hint: 'تسميات الأرباع I, II, III, IV في زوايا الشبكة.'
        },
        {
          id: 'original_shape',
          name: 'الشكل الأصلي △ABC',
          en: 'Original Triangle (Pre-image)',
          icon: '🔷',
          short: 'المثلث الأصلي قبل إجراء الانعكاس أو الدوران أو الانسحاب.',
          desc: 'يمثل الشكل الأساسي المرسوم بالأزرق برؤوسه الثلاثة A, B, C. جميع التحويلات الهندسية المدروسة هي تحويلات تطابق تحافظ على الأطوال والزوايا.',
          examNote: 'الانعكاس والدوران والانسحاب تحافظ على المسافات وقياسات الزوايا؛ لذا الصورة تطابق الأصل دائماً.',
          hint: 'المثلث الأزرق الصلب ذو الرؤوس A, B, C.'
        },
        {
          id: 'transformed_shape',
          name: "الصورة الناتجة △A'B'C'",
          en: 'Transformed Image',
          icon: '🟣',
          short: 'موقع الشكل الجديد بعد تطبيق قاعدة التحويل الهندسي.',
          desc: "تُحسب إحداثيات كل رأس جديد (A', B', C') بتطبيق قاعدة التحويل المختارة على كل نقطة (x, y) من الشكل الأصلي.",
          examNote: 'تأكّد من كتابة التسمية بالشرطة (A\', B\', C\') عند تمثيل الصورة في المستوي الإحداثي.',
          hint: "المثلث البنفسجي/الزمردي المرسوم بحد متقطع وبرؤوس A', B', C'."
        }
      ],
      linearParts: [
        {
          id: 'origin',
          name: 'نقطة الأصل (0, 0)',
          en: 'Origin (0, 0)',
          icon: '🎯',
          short: 'نقطة تقاطع المحورين؛ يمر بها المستقيم عندما يكون b = 0.',
          desc: 'إذا كانت الدالة من الصورة y = mx (أي المقطع الصادي b = 0) فإن المستقيم يمر بنقطة الأصل مباشرة (تناسب طردي).',
          examNote: 'كل مستقيم معادلته y = mx يمر بالنقطة (0, 0).',
          hint: 'نقطة تقاطع المحورين (0, 0).'
        },
        {
          id: 'x_axis',
          name: 'محور السينات (X-axis)',
          en: 'Horizontal X-Axis',
          icon: '↔️',
          short: 'يمثل قيم المدخلات x في جدول الدالة الخطية.',
          desc: 'المحور الأفقي للمتغير المستقل x. المستقيم الموازي لمحور السينات يكون ميله صفراً (m = 0) ومعادلته y = b.',
          examNote: 'الميل الصفر (m = 0) يعني دالة ثابتة أفقية موازية لمحور السينات.',
          hint: 'المحور الأفقي X.'
        },
        {
          id: 'y_axis',
          name: 'محور الصادات (Y-axis)',
          en: 'Vertical Y-Axis',
          icon: '↕️',
          short: 'يمثل قيم المخرجات y = mx + b.',
          desc: 'المحور العمودي للمتغير التابع y. يتقاطع معه المستقيم عند نقطة المقطع الصادي (0, b).',
          examNote: 'المستقيم الموازي لمحور الصادات يكون ميله غير معرّف لأن المقام (x₂ - x₁) = 0.',
          hint: 'المحور العمودي Y.'
        },
        {
          id: 'line_graph',
          name: 'المستقيم الممثِّل للدالة (y = mx + b)',
          en: 'Linear Function Line',
          icon: '📈',
          short: 'الخط المستقيم الذي يضم جميع الأزواج المرتبة (x, y) المحققة للمعادلة.',
          desc: 'كل دالة من الدرجة الأولى تُرسم على شكل خط مستقيم. يكون صاعداً لليمين إذا كان الميل موجباً (m > 0)، ونازلاً إذا كان سالباً (m < 0).',
          examNote: 'يكفي تعيين نقطتين فقط (مثل المقطع الصادي ونقطة ثانية) لرسم أي مستقيم في المستوي الإحداثي.',
          hint: 'الخط المستقيم الملوّن المرسوم عبر الشبكة.'
        },
        {
          id: 'y_intercept',
          name: 'نقطة المقطع الصادي (0, b)',
          en: 'Y-Intercept (0, b)',
          icon: '📍',
          short: 'النقطة التي يقطع فيها المستقيم محور الصادات عندما x = 0.',
          desc: 'بتعويض x = 0 في المعادلة y = mx + b نحصل على y = b، وهي نقطة الانطلاق الأسهل لرسم المستقيم.',
          examNote: 'في المعادلة y = 2x - 3، الميل m = 2 والمقطع الصادي هو -3 عند النقطة (0, -3).',
          hint: 'النقطة البرتقالية البارزة على محور الصادات.'
        },
        {
          id: 'slope_tri',
          name: 'مثلث الميل (m = Δy / Δx)',
          en: 'Slope Triangle (Rise / Run)',
          icon: '📐',
          short: 'التغير العمودي (Δy) مقسوماً على التغير الأفقي (Δx) بين نقطتين.',
          desc: 'يقيس انحدار المستقيم واتجاهه: m = (y₂ - y₁) / (x₂ - x₁). عند التقدم وحدة واحدة يميناً (Δx = 1) يتغير y بمقدار m.',
          examNote: 'أنواع الميل الأربعة: موجب (يصعد)، سالب (ينزل)، صفر (أفقي)، غير معرّف (عمودي).',
          hint: 'المثلث القائم المتقطع المرسوم تحت/فوق المستقيم لإيضاح Δx وΔy.'
        }
      ],
      getQuizParts(inst) {
        return (inst.state.subTab === 'linear') ? this.linearParts : this.parts;
      },
      findPartInfo(inst, partId) {
        const list = (inst.state.subTab === 'linear') ? this.linearParts : this.parts;
        return list.find(p => p.id === partId) || this.parts.find(p => p.id === partId) || null;
      },
      getStepScopeLabel(inst) {
        const st = inst.state;
        if (st.subTab === 'linear') {
          return `الدالة الخطية (m=${st.m}, b=${st.b})`;
        }
        const names = {
          reflect_x: 'انعكاس حول X',
          reflect_y: 'انعكاس حول Y',
          rotate_90: 'دوران 90°',
          rotate_180: 'دوران 180°',
          rotate_270: 'دوران 270°',
          translate: `انسحاب (${st.dx}, ${st.dy})`
        };
        return names[st.transformType] || 'التحويلات الهندسية';
      },
      getSteps(inst) {
        const st = inst.state;
        if (st.subTab === 'linear') {
          const m = Number(st.m);
          const b = Number(st.b);
          const dirText = m > 0 ? 'موجب (يصعد يميناً)' : (m < 0 ? 'سالب (يهبط يميناً)' : 'صفري (أفقي يوازي X)');
          return [
            { title: `1. نقطة الأصل (0, 0) والمحوران`, desc: 'يتعامد محور السينات الأفقي (X) ومحور الصادات العمودي (Y) في نقطة الأصل لتحديد مواقع النقاط.', focusPart: 'origin' },
            { title: `2. تعيين المقطع الصادي (0, ${b})`, desc: `نبدأ برسم النقطة الأولى على محور الصادات عند y = ${b} لأن x = 0 دائماً على هذا المحور.`, focusPart: 'y_intercept' },
            { title: `3. مثلث الميل (m = ${m})`, desc: `الميل ${dirText}: من النقطة (0, ${b}) نتحرك Δx = 1 أفقياً و Δy = ${m} عمودياً لتحديد النقطة الثانية.`, focusPart: 'slope_tri' },
            { title: `4. رسم المستقيم وجدول القيم`, desc: `بمدّ الخط الواصل بين النقطتين نحصل على التمثيل البياني الكامل للمعادلة المطابق لجدول القيم.`, focusPart: 'line_graph' }
          ];
        }
        const tt = st.transformType || 'reflect_x';
        const ruleDesc = {
          reflect_x: `في الانعكاس حول محور السينات (X) يثبت الإحداثي السيني وتُعكس إشارة الصادي: (x, y) ← (x, -y).`,
          reflect_y: `في الانعكاس حول محور الصادات (Y) يثبت الإحداثي الصادي وتُعكس إشارة السيني: (x, y) ← (-x, y).`,
          rotate_90: `في الدوران بزاوية 90° عكس عقارب الساعة حول الأصل (0,0) تتحول النقطة (x, y) إلى (-y, x).`,
          rotate_180: `في الدوران بزاوية 180° حول نقطة الأصل (0,0) تنعكس إشارتا الإحداثيين معاً: (x, y) ← (-x, -y).`,
          rotate_270: `في الدوران بزاوية 270° عكس عقارب الساعة حول الأصل تتحول النقطة (x, y) إلى (y, -x).`,
          translate: `في الانسحاب بمقدار (dx=${st.dx}, dy=${st.dy}) نجمع الإزاحة الأفقية مع x والعمودية مع y: (x+${st.dx}, y+${st.dy}).`
        };
        const axisFocus = tt === 'reflect_x' ? 'x_axis' : (tt === 'reflect_y' ? 'y_axis' : 'origin');
        return [
          { title: `1. المثلث الأصلي ABC (A = (${st.px}, ${st.py}))`, desc: 'نبدأ بتحديد رؤوس المثلث الأصلي A و B و C على الشبكة الإحداثية.', focusPart: 'original_shape', state: { animProgress: 0 } },
          { title: '2. تطبيق قاعدة التحويل الهندسي', desc: ruleDesc[tt] || '', focusPart: axisFocus, state: { animProgress: 45 } },
          { title: '3. انتقال الرؤوس مع الحفاظ على التطابق', desc: 'تتحرك جميع الرؤوس بالقاعدة نفسها فتبقى أطوال الأضلاع وقياسات الزوايا متطابقة تماماً.', focusPart: 'transformed_shape', state: { animProgress: 80 } },
          { title: '4. الصورة النهائية ومقارنة الإحداثيات', desc: 'اكتمال الصورة A\'B\'C\' مع إمكانية تحريك إحداثيات A أو منزلق التقدم يدوياً للملاحظة الفورية.', focusPart: 'transformed_shape', state: { animProgress: 100 } }
        ];
      },
      steps: [
        { title: 'الانعكاس حول محور السينات Rx', desc: 'يثبت الإحداثي السيني وتُعكس إشارة الإحداثي الصادي: (x, y) ← (x, -y).', focusPart: 'transformed_shape' }
      ],
      initialState: (opts) => {
        const lid = Number(opts && opts.lessonId);
        const q = normAr((opts && opts.query) || '');
        const startLinear = [8061, 8062, 8063].includes(lid) || q.includes('ميل') || q.includes('خطيه') || q.includes('داله') || q.includes('mx');
        return {
          subTab: startLinear ? 'linear' : 'transforms',
          transformType: 'reflect_x',
          px: 1,
          py: 1,
          dx: 2,
          dy: -2,
          m: 1,
          b: 1,
          animProgress: 100
        };
      },
      renderControls(inst) {
        const st = inst.state;
        const isLinear = st.subTab === 'linear';
        if (!isLinear) {
          const animPct = Number.isFinite(Number(st.animProgress)) ? Number(st.animProgress) : 100;
          const pts = [
            { lbl: 'A', x: st.px, y: st.py },
            { lbl: 'B', x: st.px + 2, y: st.py },
            { lbl: 'C', x: st.px, y: st.py + 2 }
          ];
          const applyT = (x, y) => {
            if (st.transformType === 'reflect_x') return [x, -y];
            if (st.transformType === 'reflect_y') return [-x, y];
            if (st.transformType === 'rotate_90') return [-y, x];
            if (st.transformType === 'rotate_180') return [-x, -y];
            if (st.transformType === 'rotate_270') return [y, -x];
            return [x + st.dx, y + st.dy];
          };
          const ruleMap = {
            reflect_x: 'Rx(x, y) = (x, -y)',
            reflect_y: 'Ry(x, y) = (-x, y)',
            rotate_90: 'R(90°)(x, y) = (-y, x)',
            rotate_180: 'R(180°)(x, y) = (-x, -y)',
            rotate_270: 'R(270°)(x, y) = (y, -x)',
            translate: `T(x, y) = (x ${st.dx >= 0 ? '+ ' + st.dx : '- ' + Math.abs(st.dx)}, y ${st.dy >= 0 ? '+ ' + st.dy : '- ' + Math.abs(st.dy)})`
          };
          const mappedText = pts.map(p => {
            const [nx, ny] = applyT(p.x, p.y);
            return `${p.lbl}(${p.x},${p.y}) → ${p.lbl}'(${nx},${ny})`;
          }).join('  |  ');
          return `
            <div class="anatomy-controls-box">
              <div class="anatomy-ctrl-row">
                <span class="anatomy-ctrl-label">المختبر:</span>
                <div class="anatomy-btn-group">
                  <button type="button" class="anatomy-chip-btn active" data-act="setSubTab" data-val="transforms">🔄 التحويلات الهندسية</button>
                  <button type="button" class="anatomy-chip-btn" data-act="setSubTab" data-val="linear">📈 الميل والدالة الخطية</button>
                </div>
              </div>
              <div class="anatomy-ctrl-row">
                <span class="anatomy-ctrl-label">نوع التحويل:</span>
                <div class="anatomy-btn-group">
                  <button type="button" class="anatomy-chip-btn ${st.transformType === 'reflect_x' ? 'active' : ''}" data-act="setTransform" data-val="reflect_x">انعكاس X</button>
                  <button type="button" class="anatomy-chip-btn ${st.transformType === 'reflect_y' ? 'active' : ''}" data-act="setTransform" data-val="reflect_y">انعكاس Y</button>
                  <button type="button" class="anatomy-chip-btn ${st.transformType === 'rotate_90' ? 'active' : ''}" data-act="setTransform" data-val="rotate_90">دوران 90°</button>
                  <button type="button" class="anatomy-chip-btn ${st.transformType === 'rotate_180' ? 'active' : ''}" data-act="setTransform" data-val="rotate_180">دوران 180°</button>
                  <button type="button" class="anatomy-chip-btn ${st.transformType === 'rotate_270' ? 'active' : ''}" data-act="setTransform" data-val="rotate_270">دوران 270°</button>
                  <button type="button" class="anatomy-chip-btn ${st.transformType === 'translate' ? 'active' : ''}" data-act="setTransform" data-val="translate">انسحاب</button>
                </div>
              </div>
              <div class="anatomy-sliders-grid">
                <label class="anatomy-slider-item" style="grid-column: 1 / -1;">
                  <div class="anatomy-slider-head">
                    <span data-slider-label>تقدم التحويل الهندسي: <strong>${animPct}%</strong></span>
                    <input type="number" class="anatomy-num-input" min="0" max="100" step="10" value="${animPct}" data-num-input="animProgress" aria-label="تقدم التحويل">
                  </div>
                  <input type="range" min="0" max="100" step="10" value="${animPct}" data-slider="animProgress">
                </label>
                <label class="anatomy-slider-item">
                  <div class="anatomy-slider-head">
                    <span data-slider-label>إحداثي الرأس A (x): <strong dir="ltr">${st.px}</strong></span>
                    <input type="number" class="anatomy-num-input" min="-3" max="3" step="1" value="${st.px}" data-num-input="px" aria-label="إحداثي x">
                  </div>
                  <input type="range" min="-3" max="3" step="1" value="${st.px}" data-slider="px">
                </label>
                <label class="anatomy-slider-item">
                  <div class="anatomy-slider-head">
                    <span data-slider-label>إحداثي الرأس A (y): <strong dir="ltr">${st.py}</strong></span>
                    <input type="number" class="anatomy-num-input" min="-3" max="3" step="1" value="${st.py}" data-num-input="py" aria-label="إحداثي y">
                  </div>
                  <input type="range" min="-3" max="3" step="1" value="${st.py}" data-slider="py">
                </label>
                ${st.transformType === 'translate' ? `
                  <label class="anatomy-slider-item">
                    <div class="anatomy-slider-head">
                      <span data-slider-label>إزاحة أفقية (dx): <strong dir="ltr">${st.dx}</strong></span>
                      <input type="number" class="anatomy-num-input" min="-3" max="3" step="1" value="${st.dx}" data-num-input="dx" aria-label="إزاحة dx">
                    </div>
                    <input type="range" min="-3" max="3" step="1" value="${st.dx}" data-slider="dx">
                  </label>
                  <label class="anatomy-slider-item">
                    <div class="anatomy-slider-head">
                      <span data-slider-label>إزاحة عمودية (dy): <strong dir="ltr">${st.dy}</strong></span>
                      <input type="number" class="anatomy-num-input" min="-3" max="3" step="1" value="${st.dy}" data-num-input="dy" aria-label="إزاحة dy">
                    </div>
                    <input type="range" min="-3" max="3" step="1" value="${st.dy}" data-slider="dy">
                  </label>
                ` : ''}
              </div>
              <div class="anatomy-live-readout" style="border-color:#7e22ce;">
                <div><strong>القاعدة:</strong> <span dir="ltr"><b>${ruleMap[st.transformType]}</b></span></div>
                <div class="anatomy-readout-badge" style="color:#6b21a8;" dir="ltr">${mappedText}</div>
              </div>
            </div>
          `;
        }

        const mVal = Number(st.m);
        const bVal = Number(st.b);
        const bText = bVal === 0 ? '' : (bVal > 0 ? ` + ${bVal}` : ` - ${Math.abs(bVal)}`);
        const mText = mVal === 0 ? `${bVal}` : (mVal === 1 ? `x${bText}` : (mVal === -1 ? `-x${bText}` : `${mVal}x${bText}`));
        const slopeType = mVal > 0 ? 'موجب (المستقيم صاعد نحو الأعلى يميناً)' : (mVal < 0 ? 'سالب (المستقيم نازل نحو الأسفل يميناً)' : 'صفري (مستقيم أفقي يوازي محور السينات)');
        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">المختبر:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn" data-act="setSubTab" data-val="transforms">🔄 التحويلات الهندسية</button>
                <button type="button" class="anatomy-chip-btn active" data-act="setSubTab" data-val="linear">📈 الميل والدالة الخطية</button>
              </div>
            </div>
            <div class="anatomy-sliders-grid">
              <label class="anatomy-slider-item">
                <div class="anatomy-slider-head">
                  <span data-slider-label>الميل (m): <strong dir="ltr">${mVal}</strong></span>
                  <input type="number" class="anatomy-num-input" min="-3" max="3" step="0.5" value="${mVal}" data-num-input="m" aria-label="الميل m">
                </div>
                <input type="range" min="-3" max="3" step="0.5" value="${mVal}" data-slider="m">
              </label>
              <label class="anatomy-slider-item">
                <div class="anatomy-slider-head">
                  <span data-slider-label>المقطع الصادي (b): <strong dir="ltr">${bVal}</strong></span>
                  <input type="number" class="anatomy-num-input" min="-4" max="4" step="1" value="${bVal}" data-num-input="b" aria-label="المقطع الصادي b">
                </div>
                <input type="range" min="-4" max="4" step="1" value="${bVal}" data-slider="b">
              </label>
            </div>
            <div class="anatomy-live-readout" style="border-color:#7e22ce;">
              <div><strong>معادلة المستقيم:</strong> <span dir="ltr"><b>y = ${mText}</b></span> | المقطع الصادي: <span dir="ltr">(0, ${bVal})</span></div>
              <div class="anatomy-readout-badge" style="color:#6b21a8;">نوع الميل: ${slopeType}</div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setSubTab') {
          inst.state.subTab = val;
          inst.state.animProgress = 100;
          inst.selectedPartId = null;
          inst.stepIdx = 0;
          if (inst.mode === 'quiz') inst.quiz = null;
        } else if (act === 'setTransform') {
          inst.state.transformType = val;
          inst.state.animProgress = 100;
          inst.stepIdx = 0;
        } else if (act === 'px' || act === 'py' || act === 'dx' || act === 'dy') {
          const parsed = Number(val);
          inst.state[act] = Math.max(-3, Math.min(3, Math.round(Number.isFinite(parsed) ? parsed : 0)));
        } else if (act === 'm') {
          const parsed = Number(val);
          inst.state.m = Math.max(-3, Math.min(3, Number.isFinite(parsed) ? parsed : 1));
        } else if (act === 'b') {
          const parsed = Number(val);
          inst.state.b = Math.max(-4, Math.min(4, Math.round(Number.isFinite(parsed) ? parsed : 0)));
        } else if (act === 'animProgress') {
          const parsed = Number(val);
          inst.state.animProgress = Math.max(0, Math.min(100, Math.round(Number.isFinite(parsed) ? parsed : 100)));
        }
      },
      renderSvg(inst, pfx) {
        const st = inst.state;
        const ox = 230;
        const oy = 212;
        const stepPx = 25;
        const gx = (x) => ox + x * stepPx;
        const gy = (y) => oy - y * stepPx;

        // Grid lines [-6..6]
        const gridLines = [];
        for (let i = -6; i <= 6; i++) {
          const xp = gx(i);
          const yp = gy(i);
          gridLines.push(`<line x1="${xp}" y1="${gy(6)}" x2="${xp}" y2="${gy(-6)}" stroke="${i === 0 ? '#334155' : '#e2e8f0'}" stroke-width="${i === 0 ? 2 : 1}"/>`);
          gridLines.push(`<line x1="${gx(-6)}" y1="${yp}" x2="${gx(6)}" y2="${yp}" stroke="${i === 0 ? '#334155' : '#e2e8f0'}" stroke-width="${i === 0 ? 2 : 1}"/>`);
          if (i !== 0 && i % 2 === 0) {
            gridLines.push(`<text x="${xp}" y="${oy + 14}" fill="#64748b" font-size="9.5" font-weight="700" text-anchor="middle">${i}</text>`);
            gridLines.push(`<text x="${ox - 12}" y="${yp + 3}" fill="#64748b" font-size="9.5" font-weight="700" text-anchor="end">${i}</text>`);
          }
        }

        if (st.subTab === 'linear') {
          const m = Number(st.m);
          const b = Number(st.b);
          const x1 = -6;
          const y1 = m * x1 + b;
          const x2 = 6;
          const y2 = m * x2 + b;
          const bStr = b === 0 ? '' : (b > 0 ? ` + ${b}` : ` - ${Math.abs(b)}`);
          const eqStr = `y = ${m === 0 ? b : (m === 1 ? 'x' + bStr : (m === -1 ? '-x' + bStr : m + 'x' + bStr))}`;
          const p0x = gx(0), p0y = gy(b);
          const p1x = gx(1), p1y = gy(m + b);
          const pCornerX = gx(1), pCornerY = gy(b);

          return `
            <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
              <defs>
                <clipPath id="${pfx}_plotClip"><rect x="${gx(-6)}" y="${gy(6)}" width="${stepPx * 12}" height="${stepPx * 12}" rx="6"/></clipPath>
              </defs>
              <rect width="680" height="390" rx="10" fill="#faf5ff"/>
              <rect x="20" y="12" width="640" height="34" rx="8" fill="#6b21a8"/>
              <text x="340" y="34" fill="#ffffff" font-size="13.5" font-weight="800" text-anchor="middle">مختبر الدالة الخطية وميل المستقيم: ${eqStr}</text>

              <rect x="${gx(-6)}" y="${gy(6)}" width="${stepPx * 12}" height="${stepPx * 12}" rx="6" fill="#ffffff" stroke="#d8b4fe" stroke-width="1.5"/>
              <g pointer-events="none">${gridLines.join('')}</g>

              <g data-anatomy-part="x_axis" class="anat-hotspot" tabindex="0" role="button" aria-label="محور السينات X">
                <line x1="${gx(-6)}" y1="${oy}" x2="${gx(6)}" y2="${oy}" stroke="#0284c7" stroke-width="3"/>
                <rect x="${gx(5.2)}" y="${oy - 22}" width="22" height="16" rx="4" fill="#e0f2fe"/>
                <text class="anat-label" x="${gx(5.2) + 11}" y="${oy - 10}" fill="#0369a1" font-size="10.5" font-weight="900" text-anchor="middle">X</text>
              </g>
              <g data-anatomy-part="y_axis" class="anat-hotspot" tabindex="0" role="button" aria-label="محور الصادات Y">
                <line x1="${ox}" y1="${gy(6)}" x2="${ox}" y2="${gy(-6)}" stroke="#059669" stroke-width="3"/>
                <rect x="${ox + 6}" y="${gy(5.8)}" width="22" height="16" rx="4" fill="#dcfce7"/>
                <text class="anat-label" x="${ox + 17}" y="${gy(5.8) + 12}" fill="#047857" font-size="10.5" font-weight="900" text-anchor="middle">Y</text>
              </g>

              <g clip-path="url(#${pfx}_plotClip)">
                <g data-anatomy-part="line_graph" class="anat-hotspot" tabindex="0" role="button" aria-label="المستقيم الممثل للدالة">
                  <line x1="${gx(x1)}" y1="${gy(y1)}" x2="${gx(x2)}" y2="${gy(y2)}" stroke="transparent" stroke-width="16"/>
                  <line x1="${gx(x1)}" y1="${gy(y1)}" x2="${gx(x2)}" y2="${gy(y2)}" stroke="#7e22ce" stroke-width="3.5"/>
                </g>

                <g data-anatomy-part="slope_tri" class="anat-hotspot" tabindex="0" role="button" aria-label="مثلث الميل">
                  <polygon points="${p0x},${p0y} ${pCornerX},${pCornerY} ${p1x},${p1y}" fill="rgba(217,119,6,0.22)" stroke="#d97706" stroke-width="2" stroke-dasharray="4 3"/>
                  <circle cx="${p1x}" cy="${p1y}" r="5" fill="#d97706"/>
                  <text class="anat-label" x="${(p0x + pCornerX) / 2}" y="${pCornerY + (m >= 0 ? 14 : -6)}" fill="#b45309" font-size="10" font-weight="800" text-anchor="middle">Δx=1</text>
                  <text class="anat-label" x="${p1x + 18}" y="${(pCornerY + p1y) / 2 + 3}" fill="#b45309" font-size="10" font-weight="800" text-anchor="middle">Δy=${m}</text>
                </g>
              </g>

              <g data-anatomy-part="y_intercept" class="anat-hotspot" tabindex="0" role="button" aria-label="نقطة المقطع الصادي">
                <circle cx="${p0x}" cy="${p0y}" r="7.5" fill="#ea580c" stroke="#ffffff" stroke-width="2"/>
                <rect x="${p0x - 42}" y="${p0y - 24}" width="42" height="16" rx="4" fill="#ffedd5" stroke="#ea580c"/>
                <text class="anat-label" x="${p0x - 21}" y="${p0y - 12}" fill="#9a3412" font-size="9.5" font-weight="800" text-anchor="middle">(0,${b})</text>
              </g>

              <g data-anatomy-part="origin" class="anat-hotspot" tabindex="0" role="button" aria-label="نقطة الأصل">
                <circle cx="${ox}" cy="${oy}" r="6" fill="#0f172a" stroke="#ffffff" stroke-width="1.5"/>
                <text class="anat-label" x="${ox - 16}" y="${oy + 15}" fill="#0f172a" font-size="9.5" font-weight="800" text-anchor="middle">(0,0)</text>
              </g>

              <!-- Side Formula & Value Table -->
              <rect x="430" y="56" width="230" height="314" rx="12" fill="#ffffff" stroke="#d8b4fe" stroke-width="1.5"/>
              <rect x="430" y="56" width="230" height="34" rx="12" fill="#f3e8ff"/>
              <text x="545" y="78" fill="#6b21a8" font-size="12.5" font-weight="900" text-anchor="middle">بطاقة تحليل الدالة الخطية</text>
              <text x="545" y="114" fill="#0f172a" font-size="15" font-weight="900" text-anchor="middle">${eqStr}</text>
              <text x="545" y="140" fill="#7e22ce" font-size="12" font-weight="800" text-anchor="middle">الميل m = ${m}  |  المقطع b = ${b}</text>
              <line x1="448" y1="156" x2="642" y2="156" stroke="#e2e8f0"/>
              <text x="545" y="178" fill="#334155" font-size="11.5" font-weight="800" text-anchor="middle">جدول القيم (x, y)</text>
              ${[-1, 0, 1, 2].map((xv, idx) => {
                const yv = m * xv + b;
                const ry = 194 + idx * 32;
                return `
                  <rect x="452" y="${ry}" width="186" height="25" rx="6" fill="${xv === 0 ? '#ffedd5' : '#f8fafc'}" stroke="#e2e8f0"/>
                  <text x="545" y="${ry + 17}" fill="#1e293b" font-size="11.5" font-weight="800" text-anchor="middle">x = ${xv}  ⟹  y = ${yv}</text>
                `;
              }).join('')}
              <text x="545" y="344" fill="#64748b" font-size="10" font-weight="700" text-anchor="middle">انقر على المستقيم أو مثلث الميل للتفاصيل</text>
            </svg>
          `;
        }

        // Transforms SVG
        const animPct = Number.isFinite(Number(st.animProgress)) ? Number(st.animProgress) : 100;
        const tAnim = Math.max(0, Math.min(1, animPct / 100));
        const origPts = [
          { lbl: 'A', x: st.px, y: st.py },
          { lbl: 'B', x: st.px + 2, y: st.py },
          { lbl: 'C', x: st.px, y: st.py + 2 }
        ];
        const mapPt = (x, y) => {
          if (st.transformType === 'reflect_x') return [x, -y];
          if (st.transformType === 'reflect_y') return [-x, y];
          if (st.transformType === 'rotate_90') return [-y, x];
          if (st.transformType === 'rotate_180') return [-x, -y];
          if (st.transformType === 'rotate_270') return [y, -x];
          return [x + st.dx, y + st.dy];
        };
        const mapAnimPt = (x, y) => {
          if (st.transformType === 'reflect_x') return [x, +(y * (1 - 2 * tAnim)).toFixed(2)];
          if (st.transformType === 'reflect_y') return [+(x * (1 - 2 * tAnim)).toFixed(2), y];
          if (st.transformType === 'rotate_90' || st.transformType === 'rotate_180' || st.transformType === 'rotate_270') {
            const targetAngle = st.transformType === 'rotate_90' ? Math.PI / 2 : (st.transformType === 'rotate_180' ? Math.PI : 1.5 * Math.PI);
            const th = targetAngle * tAnim;
            return [+(x * Math.cos(th) - y * Math.sin(th)).toFixed(2), +(x * Math.sin(th) + y * Math.cos(th)).toFixed(2)];
          }
          return [+(x + st.dx * tAnim).toFixed(2), +(y + st.dy * tAnim).toFixed(2)];
        };
        const imgPts = origPts.map(p => {
          const [nx, ny] = mapPt(p.x, p.y);
          return { lbl: p.lbl + "'", x: nx, y: ny };
        });
        const animPts = origPts.map(p => {
          const [ax, ay] = mapAnimPt(p.x, p.y);
          return { lbl: p.lbl + "'", x: ax, y: ay };
        });
        const origPoly = origPts.map(p => `${gx(p.x)},${gy(p.y)}`).join(' ');
        const imgPoly = animPts.map(p => `${gx(p.x)},${gy(p.y)}`).join(' ');

        const titleByType = {
          reflect_x: 'الانعكاس حول محور السينات (x, y) ← (x, -y)',
          reflect_y: 'الانعكاس حول محور الصادات (x, y) ← (-x, y)',
          rotate_90: 'الدوران 90° عكس عقارب الساعة (x, y) ← (-y, x)',
          rotate_180: 'الدوران 180° حول نقطة الأصل (x, y) ← (-x, -y)',
          rotate_270: 'الدوران 270° عكس عقارب الساعة (x, y) ← (y, -x)',
          translate: `الانسحاب بمقدار (dx=${st.dx}, dy=${st.dy})`
        };

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <rect width="680" height="390" rx="10" fill="#faf5ff"/>
            <rect x="20" y="12" width="640" height="34" rx="8" fill="#6b21a8"/>
            <text x="340" y="34" fill="#ffffff" font-size="13.5" font-weight="800" text-anchor="middle">${titleByType[st.transformType] || ''}</text>

            <rect x="${gx(-6)}" y="${gy(6)}" width="${stepPx * 12}" height="${stepPx * 12}" rx="6" fill="#ffffff" stroke="#d8b4fe" stroke-width="1.5"/>
            <g pointer-events="none">${gridLines.join('')}</g>

            <!-- Quadrants labels -->
            <g data-anatomy-part="quadrants" class="anat-hotspot" tabindex="0" role="button" aria-label="الأرباع الأربعة">
              <rect x="${gx(3.7)}" y="${gy(5.6)}" width="54" height="20" rx="5" fill="#f1f5f9" stroke="#cbd5e1"/>
              <text class="anat-label" x="${gx(3.7) + 27}" y="${gy(5.6) + 14}" fill="#475569" font-size="9.5" font-weight="800" text-anchor="middle">I (+,+)</text>
              <rect x="${gx(-5.7)}" y="${gy(5.6)}" width="54" height="20" rx="5" fill="#f1f5f9" stroke="#cbd5e1"/>
              <text class="anat-label" x="${gx(-5.7) + 27}" y="${gy(5.6) + 14}" fill="#475569" font-size="9.5" font-weight="800" text-anchor="middle">II (-,+)</text>
              <rect x="${gx(-5.7)}" y="${gy(-4.9)}" width="54" height="20" rx="5" fill="#f1f5f9" stroke="#cbd5e1"/>
              <text class="anat-label" x="${gx(-5.7) + 27}" y="${gy(-4.9) + 14}" fill="#475569" font-size="9.5" font-weight="800" text-anchor="middle">III (-,-)</text>
              <rect x="${gx(3.7)}" y="${gy(-4.9)}" width="54" height="20" rx="5" fill="#f1f5f9" stroke="#cbd5e1"/>
              <text class="anat-label" x="${gx(3.7) + 27}" y="${gy(-4.9) + 14}" fill="#475569" font-size="9.5" font-weight="800" text-anchor="middle">IV (+,-)</text>
            </g>

            <!-- Axes -->
            <g data-anatomy-part="x_axis" class="anat-hotspot" tabindex="0" role="button" aria-label="محور السينات X">
              <line x1="${gx(-6)}" y1="${oy}" x2="${gx(6)}" y2="${oy}" stroke="#0284c7" stroke-width="${st.transformType === 'reflect_x' ? 4 : 2.8}"/>
              <rect x="${gx(5.2)}" y="${oy - 22}" width="22" height="16" rx="4" fill="#e0f2fe"/>
              <text class="anat-label" x="${gx(5.2) + 11}" y="${oy - 10}" fill="#0369a1" font-size="10.5" font-weight="900" text-anchor="middle">X</text>
            </g>
            <g data-anatomy-part="y_axis" class="anat-hotspot" tabindex="0" role="button" aria-label="محور الصادات Y">
              <line x1="${ox}" y1="${gy(6)}" x2="${ox}" y2="${gy(-6)}" stroke="#059669" stroke-width="${st.transformType === 'reflect_y' ? 4 : 2.8}"/>
              <rect x="${ox + 6}" y="${gy(5.8)}" width="22" height="16" rx="4" fill="#dcfce7"/>
              <text class="anat-label" x="${ox + 17}" y="${gy(5.8) + 12}" fill="#047857" font-size="10.5" font-weight="900" text-anchor="middle">Y</text>
            </g>

            <!-- Guide connector for vertex A -> A' -->
            <line x1="${gx(origPts[0].x)}" y1="${gy(origPts[0].y)}" x2="${gx(animPts[0].x)}" y2="${gy(animPts[0].y)}" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4 3" pointer-events="none"/>

            <!-- Original Shape -->
            <g data-anatomy-part="original_shape" class="anat-hotspot" tabindex="0" role="button" aria-label="الشكل الأصلي ABC">
              <polygon points="${origPoly}" fill="rgba(2,132,199,0.24)" stroke="#0284c7" stroke-width="3"/>
              ${origPts.map(p => `
                <circle cx="${gx(p.x)}" cy="${gy(p.y)}" r="4.5" fill="#0284c7"/>
                <text class="anat-label" x="${gx(p.x) + 7}" y="${gy(p.y) - 6}" fill="#0369a1" font-size="10.5" font-weight="900">${p.lbl}</text>
              `).join('')}
            </g>

            <!-- Transformed Shape -->
            <g data-anatomy-part="transformed_shape" class="anat-hotspot" tabindex="0" role="button" aria-label="الصورة الناتجة">
              <polygon points="${imgPoly}" fill="rgba(126,34,206,0.24)" stroke="#7e22ce" stroke-width="3" stroke-dasharray="5 3"/>
              ${animPts.map(p => `
                <circle cx="${gx(p.x)}" cy="${gy(p.y)}" r="4.5" fill="#7e22ce"/>
                <text class="anat-label" x="${gx(p.x) + 7}" y="${gy(p.y) + 12}" fill="#6b21a8" font-size="10.5" font-weight="900">${p.lbl}</text>
              `).join('')}
            </g>

            <g data-anatomy-part="origin" class="anat-hotspot" tabindex="0" role="button" aria-label="نقطة الأصل">
              <circle cx="${ox}" cy="${oy}" r="6" fill="#0f172a" stroke="#ffffff" stroke-width="1.5"/>
              <text class="anat-label" x="${ox - 16}" y="${oy + 15}" fill="#0f172a" font-size="9.5" font-weight="800" text-anchor="middle">(0,0)</text>
            </g>

            <!-- Coordinates Side Panel -->
            <rect x="430" y="56" width="230" height="314" rx="12" fill="#ffffff" stroke="#d8b4fe" stroke-width="1.5"/>
            <rect x="430" y="56" width="230" height="34" rx="12" fill="#f3e8ff"/>
            <text x="545" y="78" fill="#6b21a8" font-size="12.5" font-weight="900" text-anchor="middle">مقارنة الرؤوس لحظياً</text>
            ${origPts.map((op, i) => {
              const ip = imgPts[i];
              const yRow = 104 + i * 54;
              return `
                <rect x="444" y="${yRow}" width="202" height="44" rx="8" fill="#f8fafc" stroke="#e2e8f0"/>
                <text x="545" y="${yRow + 18}" fill="#0369a1" font-size="11.5" font-weight="800" text-anchor="middle">${op.lbl}(${op.x}, ${op.y})</text>
                <text x="545" y="${yRow + 36}" fill="#7e22ce" font-size="11.5" font-weight="900" text-anchor="middle">⟹  ${ip.lbl}(${ip.x}, ${ip.y})</text>
              `;
            }).join('')}
            <rect x="444" y="274" width="202" height="82" rx="8" fill="#faf5ff" stroke="#e9d5ff"/>
            <text x="545" y="296" fill="#581c87" font-size="11" font-weight="800" text-anchor="middle">الأزرق: الشكل الأصلي</text>
            <text x="545" y="316" fill="#7e22ce" font-size="11" font-weight="800" text-anchor="middle">البنفسجي: الصورة بعد التحويل</text>
            <text x="545" y="340" fill="#475569" font-size="10" font-weight="700" text-anchor="middle">انقر على أي عنصر بالشبكة لاستكشافه</text>
          </svg>
        `;
      }
    },

    // =====================================================================
    // 8. الرياضيات (ب): تشريح المجسمات الهندسية وفرد الشبكة (المساحة والحجم)
    // =====================================================================
    {
      id: 'anatomy_math_solids_nets',
      currId: 8,
      subjectKey: 'math',
      subjectLabel: 'الرياضيات',
      icon: '🧊',
      accent: '#9333ea',
      lessonIds: [8056, 8057, 8055],
      title: 'تشريح المجسمات الهندسية وفرد الشبكة (المساحة والحجم)',
      subtitle: 'افرد شبكة الأسطوانة والمخروط والهرم المنتظم وشاهد المساحة السطحية والحجم يتحدثان لحظياً',
      keywords: [
        'الاسطوانة', 'الأسطوانة', 'المخروط', 'الهرم', 'الهرم المنتظم', 'المجسمات',
        'فرد الشبكة', 'المساحة السطحية', 'المساحة الجانبية', 'الحجم',
        'نصف القطر', 'الارتفاع الجانبي', 'حجم الاسطوانة', 'حجم المخروط', 'حجم الهرم'
      ],
      parts: [
        {
          id: 'base',
          name: 'قاعدة المجسم',
          en: 'Solid Base (B)',
          icon: '⭕',
          short: 'الوجه السفلي الذي يرتكز عليه المجسم (دائرة أو مربع منتظم).',
          desc: 'في الأسطوانة والمخروط تكون القاعدة دائرية مساحتها πr²، وفي الهرم الرباعي المنتظم تكون مربعة مساحتها a². تُضاف مساحة القاعدة للمساحة الجانبية لحساب المساحة السطحية الكلية.',
          examNote: 'الأسطوانة لها قاعدتان متطابقتان (2πr²)، بينما المخروط والهرم لهما قاعدة واحدة فقط.',
          hint: 'الدائرة السفلية في الأسطوانة والمخروط، أو المربع المركزي في الهرم.'
        },
        {
          id: 'lateral_face',
          name: 'السطح الجانبي / الأوجه الجانبية',
          en: 'Lateral Surface / Faces',
          icon: '📐',
          short: 'السطح المحيط بالمجسم والذي يتكوّن عند الفرد كمستطيل أو قطاع دائري أو 4 مثلثات.',
          desc: 'عند فرد السطح الجانبي للأسطوانة ينتج مستطيل عرضه يساوي محيط القاعدة (2πr) وارتفاعه h، وعند فرد المخروط ينتج قطاع دائري، وعند فرد الهرم الرباعي تنتج 4 مثلثات متطابقة.',
          examNote: 'المساحة الجانبية: للأسطوانة L.A = 2πrh | للمخروط L.A = πrl | للهرم المنتظم L.A = ½ × محيط القاعدة × l.',
          hint: 'السطح الوسطي الملوّن (أو المستطيل/المثلثات/القطاع عند الفرد).'
        },
        {
          id: 'height_h',
          name: 'الارتفاع العمودي (h)',
          en: 'Vertical Height (h)',
          icon: '📏',
          short: 'البعد العمودي من مركز القاعدة إلى القاعدة العليا أو الرأس.',
          desc: 'يدخل الارتفاع العمودي (h) في حساب حجم المجسمات الثلاثة، وكذلك في المساحة الجانبية للأسطوانة. أما في المخروط والهرم فنستعمله مع فيثاغورس لإيجاد الارتفاع الجانبي l.',
          examNote: 'الحجم: V = πr²h للأسطوانة | V = ⅓πr²h للمخروط | V = ⅓a²h للهرم.',
          hint: 'الخط المتقطع العمودي داخل المجسم أو شارة الارتفاع h.'
        },
        {
          id: 'dim_r',
          name: 'نصف القطر (r) / طول ضلع القاعدة (a)',
          en: 'Radius (r) / Base Edge (a)',
          icon: '📐',
          short: 'البعد الأساسي للقاعدة الذي يحدد مساحتها ومحيطها.',
          desc: 'نصف القطر (r) في الأسطوانة والمخروط يحدد محيط القاعدة (2πr) ومساحتها (πr²). وفي الهرم الرباعي المنتظم يحدد ضلع القاعدة (a) المحيط (4a) والمساحة (a²).',
          examNote: 'مضاعفة نصف القطر r تجعل الحجم يتضاعف 4 مرات لأن r مربع في قانون الحجم!',
          hint: 'القطعة الممتدة من مركز القاعدة إلى حافتها (أو ضلع القاعدة المربعة).'
        },
        {
          id: 'apex_top',
          name: 'القمة / القاعدة العليا والارتفاع الجانبي (l)',
          en: 'Top Base / Apex & Slant Height (l)',
          icon: '🔺',
          short: 'القاعدة الدائرية العليا للأسطوانة أو رأس المخروط والهرم مع الارتفاع الجانبي (l).',
          desc: 'في المخروط والهرم، الارتفاع الجانبي (l) هو طول المائل على السطح الخارجي ويُحسب من فيثاغورس: l = √(r² + h²) للمخروط و l = √((a/2)² + h²) للهرم، ويُستعمل في المساحة الجانبية.',
          examNote: 'احذر الخلط: نستخدم h للحجم و l (الارتفاع الجانبي) للمساحة الجانبية في المخروط والهرم.',
          hint: 'الدائرة العليا للأسطوانة أو الرأس العلوي والضلع المائل في المخروط والهرم.'
        }
      ],
      getStepScopeLabel(inst) {
        const labels = { cylinder: 'الأسطوانة القائمة', cone: 'المخروط القائم', pyramid: 'الهرم الرباعي المنتظم' };
        return labels[inst.state.solidType] || labels.cylinder;
      },
      getSteps(inst) {
        const { solidType, r, h } = inst.state;
        const pi = 3.14;
        if (solidType === 'cone') {
          const l = Math.sqrt(r * r + h * h);
          const la = (pi * r * l).toFixed(1);
          const ta = (pi * r * l + pi * r * r).toFixed(1);
          const vol = ((pi * r * r * h) / 3).toFixed(1);
          return [
            { title: `1. القاعدة الدائرية للمخروط (r = ${r} cm)`, desc: `للمخروط قاعدة دائرية واحدة فقط مساحتها πr² ≈ ${(pi * r * r).toFixed(1)} cm².`, focusPart: 'base', state: { unfold: 0 } },
            { title: `2. الارتفاع العمودي (h = ${h}) والجانبي (l ≈ ${l.toFixed(2)})`, desc: 'يُحسب الارتفاع الجانبي l من نظرية فيثاغورس l = √(r² + h²)، ونستخدم h للحجم و l للمساحة الجانبية.', focusPart: 'apex_top', state: { unfold: 30 } },
            { title: '3. فرد شبكة المخروط إلى قطاع دائري', desc: `عند فرد السطح الجانبي يتكون قطاع دائري مساحته الجانبية L.A = πrl ≈ ${la} cm².`, focusPart: 'lateral_face', state: { unfold: 100 } },
            { title: '4. المساحة الكلية والحجم للمخروط', desc: `المساحة السطحية الكلية T.A ≈ ${ta} cm²، والحجم V = ⅓πr²h ≈ ${vol} cm³ (ثلث الأسطوانة).`, focusPart: 'height_h', state: { unfold: 100 } }
          ];
        }
        if (solidType === 'pyramid') {
          const a = r;
          const l = Math.sqrt((a / 2) * (a / 2) + h * h);
          const la = (2 * a * l).toFixed(1);
          const ta = (2 * a * l + a * a).toFixed(1);
          const vol = ((a * a * h) / 3).toFixed(1);
          return [
            { title: `1. القاعدة المربعة للهرم (a = ${a} cm)`, desc: `قاعدة الهرم الرباعي المنتظم مربع مساحته a² = ${a * a} cm² ومحيطه 4a = ${4 * a} cm.`, focusPart: 'base', state: { unfold: 0 } },
            { title: `2. الارتفاع العمودي (h = ${h}) والجانبي (l ≈ ${l.toFixed(2)})`, desc: 'يتوسط الارتفاع العمودي القاعدةَ إلى القمة، والارتفاع الجانبي l = √((a/2)² + h²) يمثل ارتفاع كل مثلث جانبي.', focusPart: 'apex_top', state: { unfold: 30 } },
            { title: '3. فرد شبكة الهرم (مربع + 4 مثلثات)', desc: `تنفرد الأوجه الجانبية إلى 4 مثلثات متطابقة مجموع مساحتها الجانبية L.A = 2al ≈ ${la} cm².`, focusPart: 'lateral_face', state: { unfold: 100 } },
            { title: '4. المساحة الكلية والحجم للهرم', desc: `المساحة الكلية T.A = L.A + a² ≈ ${ta} cm²، والحجم V = ⅓a²h ≈ ${vol} cm³.`, focusPart: 'height_h', state: { unfold: 100 } }
          ];
        }
        const la = (2 * pi * r * h).toFixed(1);
        const ta = (2 * pi * r * h + 2 * pi * r * r).toFixed(1);
        const vol = (pi * r * r * h).toFixed(1);
        return [
          { title: `1. القاعدتان الدائريتان للأسطوانة (r = ${r} cm)`, desc: `للاسطوانة قاعدتان دائريتان متطابقتان مساحة الواحدة πr² ≈ ${(pi * r * r).toFixed(1)} cm².`, focusPart: 'dim_r', state: { unfold: 0 } },
          { title: '2. بدء تفكيك الأسطوانة والفرد التدريجي', desc: `عند البدء بفرد السطح الجانبي تبتعد القاعدتان ويظهر الارتفاع h = ${h} cm.`, focusPart: 'height_h', state: { unfold: 35 } },
          { title: '3. شبكة الأسطوانة المفرودة (2D Net)', desc: `ينفرد السطح الجانبي إلى مستطيل عرضه يساوي محيط القاعدة 2πr ≈ ${(2 * pi * r).toFixed(1)} cm وارتفاعه ${h} cm.`, focusPart: 'lateral_face', state: { unfold: 100 } },
          { title: '4. القوانين الحسابية بالأبعاد الحالية', desc: `الجانبية L.A ≈ ${la} cm² | الكلية T.A ≈ ${ta} cm² | الحجم V = πr²h ≈ ${vol} cm³.`, focusPart: 'base', state: { unfold: 100 } }
        ];
      },
      steps: [
        { title: 'الأسطوانة الدائرية القائمة (3D)', desc: 'مجسم له قاعدتان دائريتان متوازيتان متطابقتان، حجمه V = πr²h.', focusPart: 'dim_r' }
      ],
      initialState: () => ({ solidType: 'cylinder', unfold: 0, r: 4, h: 6 }),
      renderControls(inst) {
        const { solidType, unfold, r, h } = inst.state;
        const pi = 3.14;
        let formulas = '';
        let nums = '';
        if (solidType === 'cylinder') {
          const la = (2 * pi * r * h).toFixed(1);
          const ta = (2 * pi * r * h + 2 * pi * r * r).toFixed(1);
          const vol = (pi * r * r * h).toFixed(1);
          formulas = 'L.A = 2πrh | T.A = 2πrh + 2πr² | V = πr²h';
          nums = `المساحة الجانبية ≈ ${la} | الكلية ≈ ${ta} | الحجم ≈ ${vol}`;
        } else if (solidType === 'cone') {
          const l = Math.sqrt(r * r + h * h);
          const la = (pi * r * l).toFixed(1);
          const ta = (pi * r * l + pi * r * r).toFixed(1);
          const vol = ((pi * r * r * h) / 3).toFixed(1);
          formulas = `l = √(r²+h²) ≈ ${l.toFixed(2)} | L.A = πrl | T.A = πrl + πr² | V = ⅓πr²h`;
          nums = `الجانبية ≈ ${la} | الكلية ≈ ${ta} | الحجم ≈ ${vol}`;
        } else {
          const a = r;
          const l = Math.sqrt((a / 2) * (a / 2) + h * h);
          const la = (2 * a * l).toFixed(1);
          const ta = (2 * a * l + a * a).toFixed(1);
          const vol = ((a * a * h) / 3).toFixed(1);
          formulas = `l = √((a/2)²+h²) ≈ ${l.toFixed(2)} | L.A = 2al | T.A = 2al + a² | V = ⅓a²h`;
          nums = `الجانبية ≈ ${la} | الكلية ≈ ${ta} | الحجم ≈ ${vol}`;
        }

        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">اختر المجسم:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${solidType === 'cylinder' ? 'active' : ''}" data-act="setSolid" data-val="cylinder">🛢️ الأسطوانة</button>
                <button type="button" class="anatomy-chip-btn ${solidType === 'cone' ? 'active' : ''}" data-act="setSolid" data-val="cone">🔺 المخروط</button>
                <button type="button" class="anatomy-chip-btn ${solidType === 'pyramid' ? 'active' : ''}" data-act="setSolid" data-val="pyramid">🏜️ الهرم المنتظم</button>
              </div>
            </div>
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">وضع العرض:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${unfold < 50 ? 'active' : ''}" data-act="setUnfold" data-val="0">🧊 مجسم 3D</button>
                <button type="button" class="anatomy-chip-btn ${unfold >= 50 ? 'active' : ''}" data-act="setUnfold" data-val="100">🗺️ شبكة مفرودة 2D</button>
              </div>
            </div>
            <div class="anatomy-sliders-grid">
              <label class="anatomy-slider-item">
                <div class="anatomy-slider-head">
                  <span data-slider-label>نسبة الفرد: <strong>${unfold}%</strong></span>
                  <input type="number" class="anatomy-num-input" min="0" max="100" step="5" value="${unfold}" data-num-input="unfold" aria-label="نسبة الفرد">
                </div>
                <input type="range" min="0" max="100" step="5" value="${unfold}" data-slider="unfold">
              </label>
              <label class="anatomy-slider-item">
                <div class="anatomy-slider-head">
                  <span data-slider-label>${solidType === 'pyramid' ? 'طول ضلع القاعدة (a)' : 'نصف القطر (r)'}: <strong>${r} cm</strong></span>
                  <input type="number" class="anatomy-num-input" min="2" max="8" step="1" value="${r}" data-num-input="r" aria-label="نصف القطر أو ضلع القاعدة">
                </div>
                <input type="range" min="2" max="8" step="1" value="${r}" data-slider="r">
              </label>
              <label class="anatomy-slider-item">
                <div class="anatomy-slider-head">
                  <span data-slider-label>الارتفاع (h): <strong>${h} cm</strong></span>
                  <input type="number" class="anatomy-num-input" min="3" max="10" step="1" value="${h}" data-num-input="h" aria-label="الارتفاع h">
                </div>
                <input type="range" min="3" max="10" step="1" value="${h}" data-slider="h">
              </label>
            </div>
            <div class="anatomy-live-readout" style="border-color:#9333ea;">
              <div dir="ltr" style="font-weight:800;">${formulas}</div>
              <div class="anatomy-readout-badge" style="color:#6b21a8;">${nums}</div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setSolid') {
          inst.state.solidType = val;
          inst.stepIdx = 0;
        } else if (act === 'setUnfold') {
          inst.state.unfold = Math.max(0, Math.min(100, Number(val) || 0));
        } else if (act === 'unfold') {
          inst.state.unfold = Math.max(0, Math.min(100, Math.round(Number(val) || 0)));
        } else if (act === 'r') {
          inst.state.r = Math.max(2, Math.min(8, Math.round(Number(val) || 4)));
        } else if (act === 'h') {
          inst.state.h = Math.max(3, Math.min(10, Math.round(Number(val) || 6)));
        }
      },
      renderSvg(inst, pfx) {
        const { solidType, unfold, r, h } = inst.state;
        const isNet = unfold >= 50;
        const pi = 3.14;
        const solidTitles = {
          cylinder: isNet ? 'شبكة الأسطوانة المفرودة: مستطيل (2πr × h) + دائرتان' : 'تشريح الأسطوانة الدائرية القائمة (3D)',
          cone: isNet ? 'شبكة المخروط المفرودة: قطاع دائري + قاعدة دائرية' : 'تشريح المخروط الدائري القائم (3D)',
          pyramid: isNet ? 'شبكة الهرم الرباعي المنتظم: مربع + 4 مثلثات' : 'تشريح الهرم الرباعي المنتظم (3D)'
        };

        let mainGraphic = '';
        if (solidType === 'cylinder') {
          if (!isNet) {
            const rx = 52 + r * 7;
            const cyTop = 100 - Math.min(20, (h - 6) * 4);
            const cyBot = 248 + Math.min(24, (h - 6) * 4);
            const spread = unfold * 0.6;
            mainGraphic = `
              <g data-anatomy-part="lateral_face" class="anat-hotspot" tabindex="0" role="button" aria-label="السطح الجانبي للأسطوانة">
                <path d="M ${340 - rx} ${cyTop} L ${340 - rx} ${cyBot} A ${rx} 24 0 0 0 ${340 + rx} ${cyBot} L ${340 + rx} ${cyTop} Z" fill="rgba(147,51,234,0.18)" stroke="#7e22ce" stroke-width="2.5"/>
                <text class="anat-label" x="340" y="${(cyTop + cyBot) / 2 + 4}" fill="#581c87" font-size="12.5" font-weight="800" text-anchor="middle">السطح الجانبي (2πrh)</text>
              </g>
              <g data-anatomy-part="base" class="anat-hotspot" tabindex="0" role="button" aria-label="القاعدة السفلية">
                <ellipse cx="340" cy="${cyBot + spread * 0.25}" rx="${rx}" ry="24" fill="#ddd6fe" stroke="#6b21a8" stroke-width="2.5"/>
                <text class="anat-label" x="340" y="${cyBot + spread * 0.25 + 4}" fill="#4c1d95" font-size="11" font-weight="800" text-anchor="middle">القاعدة (πr²)</text>
              </g>
              <g data-anatomy-part="apex_top" class="anat-hotspot" tabindex="0" role="button" aria-label="القاعدة العليا">
                <ellipse cx="340" cy="${cyTop - spread * 0.35}" rx="${rx}" ry="24" fill="#ede9fe" stroke="#7e22ce" stroke-width="2.5"/>
                <text class="anat-label" x="340" y="${cyTop - spread * 0.35 + 4}" fill="#5b21b6" font-size="11" font-weight="800" text-anchor="middle">القاعدة العليا</text>
              </g>
              <g data-anatomy-part="height_h" class="anat-hotspot" tabindex="0" role="button" aria-label="الارتفاع h">
                <line x1="${340 + rx + 24}" y1="${cyTop}" x2="${340 + rx + 24}" y2="${cyBot}" stroke="#0284c7" stroke-width="3" stroke-dasharray="5 3"/>
                <rect x="${340 + rx + 32}" y="${(cyTop + cyBot) / 2 - 12}" width="66" height="24" rx="6" fill="#e0f2fe" stroke="#0284c7"/>
                <text class="anat-label" x="${340 + rx + 65}" y="${(cyTop + cyBot) / 2 + 4}" fill="#0369a1" font-size="11.5" font-weight="800" text-anchor="middle">h = ${h}cm</text>
              </g>
              <g data-anatomy-part="dim_r" class="anat-hotspot" tabindex="0" role="button" aria-label="نصف القطر r">
                <line x1="340" y1="${cyBot + spread * 0.25}" x2="${340 + rx}" y2="${cyBot + spread * 0.25}" stroke="#dc2626" stroke-width="3"/>
                <circle cx="340" cy="${cyBot + spread * 0.25}" r="4.5" fill="#dc2626"/>
                <rect x="${340 + rx / 2 - 28}" y="${cyBot + spread * 0.25 + 26}" width="62" height="20" rx="5" fill="#fee2e2" stroke="#dc2626"/>
                <text class="anat-label" x="${340 + rx / 2 + 3}" y="${cyBot + spread * 0.25 + 40}" fill="#991b1b" font-size="10.5" font-weight="800" text-anchor="middle">r = ${r}cm</text>
              </g>
            `;
          } else {
            const rectW = 190 + r * 12;
            const rectH = 85 + h * 5;
            const rectX = 340 - rectW / 2;
            const rectY = 148;
            const rad = 26 + r * 3;
            mainGraphic = `
              <g data-anatomy-part="lateral_face" class="anat-hotspot" tabindex="0" role="button" aria-label="المستطيل الجانبي في الشبكة">
                <rect x="${rectX}" y="${rectY}" width="${rectW}" height="${rectH}" rx="4" fill="#ede9fe" stroke="#7e22ce" stroke-width="2.5"/>
                <text class="anat-label" x="340" y="${rectY + rectH / 2 - 6}" fill="#581c87" font-size="13" font-weight="900" text-anchor="middle">مستطيل السطح الجانبي</text>
                <text class="anat-label" x="340" y="${rectY + rectH / 2 + 14}" fill="#6b21a8" font-size="11.5" font-weight="800" text-anchor="middle">العرض = 2πr ≈ ${(2 * pi * r).toFixed(1)} cm</text>
              </g>
              <g data-anatomy-part="apex_top" class="anat-hotspot" tabindex="0" role="button" aria-label="القاعدة العليا المفرودة">
                <circle cx="340" cy="${rectY - rad - 6}" r="${rad}" fill="#ddd6fe" stroke="#7e22ce" stroke-width="2.5"/>
                <text class="anat-label" x="340" y="${rectY - rad - 2}" fill="#4c1d95" font-size="10.5" font-weight="800" text-anchor="middle">قاعدة عليا (πr²)</text>
              </g>
              <g data-anatomy-part="base" class="anat-hotspot" tabindex="0" role="button" aria-label="القاعدة السفلية المفرودة">
                <circle cx="340" cy="${rectY + rectH + rad + 6}" r="${rad}" fill="#ddd6fe" stroke="#6b21a8" stroke-width="2.5"/>
                <text class="anat-label" x="340" y="${rectY + rectH + rad + 10}" fill="#4c1d95" font-size="10.5" font-weight="800" text-anchor="middle">قاعدة سفلية (πr²)</text>
              </g>
              <g data-anatomy-part="height_h" class="anat-hotspot" tabindex="0" role="button" aria-label="ارتفاع المستطيل h">
                <line x1="${rectX + rectW + 14}" y1="${rectY}" x2="${rectX + rectW + 14}" y2="${rectY + rectH}" stroke="#0284c7" stroke-width="3"/>
                <rect x="${rectX + rectW + 22}" y="${rectY + rectH / 2 - 11}" width="58" height="22" rx="5" fill="#e0f2fe" stroke="#0284c7"/>
                <text class="anat-label" x="${rectX + rectW + 51}" y="${rectY + rectH / 2 + 4}" fill="#0369a1" font-size="10.5" font-weight="800" text-anchor="middle">h=${h}cm</text>
              </g>
              <g data-anatomy-part="dim_r" class="anat-hotspot" tabindex="0" role="button" aria-label="نصف القطر r">
                <line x1="340" y1="${rectY + rectH + rad + 6}" x2="${340 + rad}" y2="${rectY + rectH + rad + 6}" stroke="#dc2626" stroke-width="3"/>
                <text class="anat-label" x="${340 + rad + 34}" y="${rectY + rectH + rad + 10}" fill="#991b1b" font-size="10.5" font-weight="800" text-anchor="middle">r=${r}cm</text>
              </g>
            `;
          }
        } else if (solidType === 'cone') {
          if (!isNet) {
            const rx = 56 + r * 7;
            const apexY = 92 - Math.min(18, (h - 6) * 4);
            const baseY = 258 + Math.min(18, (h - 6) * 3);
            const lVal = Math.sqrt(r * r + h * h).toFixed(2);
            mainGraphic = `
              <g data-anatomy-part="lateral_face" class="anat-hotspot" tabindex="0" role="button" aria-label="السطح الجانبي للمخروط">
                <path d="M 340 ${apexY} L ${340 - rx} ${baseY} A ${rx} 24 0 0 0 ${340 + rx} ${baseY} Z" fill="rgba(147,51,234,0.18)" stroke="#7e22ce" stroke-width="2.5"/>
                <text class="anat-label" x="305" y="${(apexY + baseY) / 2 + 12}" fill="#581c87" font-size="12" font-weight="800" text-anchor="middle">سطح جانبي (πrl)</text>
              </g>
              <g data-anatomy-part="base" class="anat-hotspot" tabindex="0" role="button" aria-label="القاعدة الدائرية للمخروط">
                <ellipse cx="340" cy="${baseY}" rx="${rx}" ry="24" fill="#ddd6fe" stroke="#6b21a8" stroke-width="2.5"/>
                <text class="anat-label" x="340" y="${baseY + 4}" fill="#4c1d95" font-size="11" font-weight="800" text-anchor="middle">قاعدة دائرية (πr²)</text>
              </g>
              <g data-anatomy-part="height_h" class="anat-hotspot" tabindex="0" role="button" aria-label="الارتفاع العمودي h">
                <line x1="340" y1="${apexY}" x2="340" y2="${baseY}" stroke="#0284c7" stroke-width="3" stroke-dasharray="5 3"/>
                <rect x="346" y="${(apexY + baseY) / 2 - 12}" width="64" height="22" rx="5" fill="#e0f2fe" stroke="#0284c7"/>
                <text class="anat-label" x="378" y="${(apexY + baseY) / 2 + 3}" fill="#0369a1" font-size="10.5" font-weight="800" text-anchor="middle">h=${h}cm</text>
              </g>
              <g data-anatomy-part="dim_r" class="anat-hotspot" tabindex="0" role="button" aria-label="نصف القطر r">
                <line x1="340" y1="${baseY}" x2="${340 + rx}" y2="${baseY}" stroke="#dc2626" stroke-width="3"/>
                <text class="anat-label" x="${340 + rx / 2}" y="${baseY + 38}" fill="#991b1b" font-size="11" font-weight="800" text-anchor="middle">r = ${r}cm</text>
              </g>
              <g data-anatomy-part="apex_top" class="anat-hotspot" tabindex="0" role="button" aria-label="رأس المخروط والارتفاع الجانبي l">
                <line x1="340" y1="${apexY}" x2="${340 + rx}" y2="${baseY}" stroke="#d97706" stroke-width="3.5"/>
                <circle cx="340" cy="${apexY}" r="6" fill="#d97706"/>
                <rect x="${340 + rx / 2 + 12}" y="${(apexY + baseY) / 2 - 20}" width="78" height="22" rx="5" fill="#fef3c7" stroke="#d97706"/>
                <text class="anat-label" x="${340 + rx / 2 + 51}" y="${(apexY + baseY) / 2 - 5}" fill="#92400e" font-size="10.5" font-weight="800" text-anchor="middle">l ≈ ${lVal}</text>
              </g>
            `;
          } else {
            const rad = 28 + r * 3;
            const lVal = Math.sqrt(r * r + h * h).toFixed(2);
            mainGraphic = `
              <g data-anatomy-part="lateral_face" class="anat-hotspot" tabindex="0" role="button" aria-label="القطاع الدائري للمخروط">
                <path d="M 340 76 L 200 202 A 185 185 0 0 0 480 202 Z" fill="#ede9fe" stroke="#7e22ce" stroke-width="2.5"/>
                <text class="anat-label" x="340" y="168" fill="#581c87" font-size="13" font-weight="900" text-anchor="middle">قطاع دائري (L.A = πrl)</text>
              </g>
              <g data-anatomy-part="base" class="anat-hotspot" tabindex="0" role="button" aria-label="القاعدة الدائرية المفرودة">
                <circle cx="340" cy="${226 + rad + 18}" r="${rad}" fill="#ddd6fe" stroke="#6b21a8" stroke-width="2.5"/>
                <text class="anat-label" x="340" y="${226 + rad + 22}" fill="#4c1d95" font-size="10.5" font-weight="800" text-anchor="middle">قاعدة (πr²)</text>
              </g>
              <g data-anatomy-part="apex_top" class="anat-hotspot" tabindex="0" role="button" aria-label="القمة والارتفاع الجانبي l">
                <line x1="340" y1="76" x2="480" y2="202" stroke="#d97706" stroke-width="3.5"/>
                <circle cx="340" cy="76" r="6" fill="#d97706"/>
                <rect x="424" y="112" width="84" height="22" rx="5" fill="#fef3c7" stroke="#d97706"/>
                <text class="anat-label" x="466" y="127" fill="#92400e" font-size="10.5" font-weight="800" text-anchor="middle">l ≈ ${lVal}cm</text>
              </g>
              <g data-anatomy-part="height_h" class="anat-hotspot" tabindex="0" role="button" aria-label="الارتفاع العمودي h">
                <rect x="135" y="112" width="90" height="24" rx="6" fill="#e0f2fe" stroke="#0284c7"/>
                <text class="anat-label" x="180" y="128" fill="#0369a1" font-size="11" font-weight="800" text-anchor="middle">h = ${h} cm</text>
              </g>
              <g data-anatomy-part="dim_r" class="anat-hotspot" tabindex="0" role="button" aria-label="نصف القطر r">
                <line x1="340" y1="${226 + rad + 18}" x2="${340 + rad}" y2="${226 + rad + 18}" stroke="#dc2626" stroke-width="3"/>
                <text class="anat-label" x="${340 + rad + 36}" y="${226 + rad + 22}" fill="#991b1b" font-size="10.5" font-weight="800" text-anchor="middle">r=${r}cm</text>
              </g>
            `;
          }
        } else {
          // Regular square pyramid
          const lVal = Math.sqrt((r / 2) * (r / 2) + h * h).toFixed(2);
          if (!isNet) {
            const halfW = 54 + r * 6;
            const apexY = 82 - Math.min(16, (h - 6) * 3);
            mainGraphic = `
              <g data-anatomy-part="base" class="anat-hotspot" tabindex="0" role="button" aria-label="القاعدة المربعة للهرم">
                <polygon points="${340 - halfW},252 ${340 + halfW - 22},252 ${340 + halfW + 22},218 ${340 - halfW + 44},218" fill="#ddd6fe" stroke="#6b21a8" stroke-width="2.5"/>
                <text class="anat-label" x="340" y="242" fill="#4c1d95" font-size="10.5" font-weight="800" text-anchor="middle">قاعدة مربعة (a²)</text>
              </g>
              <g data-anatomy-part="lateral_face" class="anat-hotspot" tabindex="0" role="button" aria-label="الأوجه المثلثية الجانبية">
                <polygon points="340,${apexY} ${340 - halfW},252 ${340 + halfW - 22},252" fill="rgba(147,51,234,0.22)" stroke="#7e22ce" stroke-width="2.5"/>
                <polygon points="340,${apexY} ${340 + halfW - 22},252 ${340 + halfW + 22},218" fill="rgba(126,34,206,0.32)" stroke="#7e22ce" stroke-width="2"/>
                <text class="anat-label" x="305" y="${(apexY + 252) / 2 + 18}" fill="#581c87" font-size="11" font-weight="800" text-anchor="middle">4 أوجه مثلثية</text>
              </g>
              <g data-anatomy-part="height_h" class="anat-hotspot" tabindex="0" role="button" aria-label="الارتفاع العمودي h">
                <line x1="340" y1="${apexY}" x2="340" y2="236" stroke="#0284c7" stroke-width="3" stroke-dasharray="5 3"/>
                <rect x="348" y="${(apexY + 236) / 2 - 12}" width="64" height="22" rx="5" fill="#e0f2fe" stroke="#0284c7"/>
                <text class="anat-label" x="380" y="${(apexY + 236) / 2 + 3}" fill="#0369a1" font-size="10.5" font-weight="800" text-anchor="middle">h=${h}cm</text>
              </g>
              <g data-anatomy-part="dim_r" class="anat-hotspot" tabindex="0" role="button" aria-label="طول ضلع القاعدة a">
                <line x1="${340 - halfW}" y1="258" x2="${340 + halfW - 22}" y2="258" stroke="#dc2626" stroke-width="3.5"/>
                <text class="anat-label" x="330" y="276" fill="#991b1b" font-size="11" font-weight="800" text-anchor="middle">ضلع القاعدة a = ${r}cm</text>
              </g>
              <g data-anatomy-part="apex_top" class="anat-hotspot" tabindex="0" role="button" aria-label="رأس الهرم والارتفاع الجانبي l">
                <line x1="340" y1="${apexY}" x2="${330}" y2="252" stroke="#d97706" stroke-width="3"/>
                <circle cx="340" cy="${apexY}" r="6" fill="#d97706"/>
                <rect x="200" y="136" width="82" height="22" rx="5" fill="#fef3c7" stroke="#d97706"/>
                <text class="anat-label" x="241" y="151" fill="#92400e" font-size="10.5" font-weight="800" text-anchor="middle">l ≈ ${lVal}</text>
              </g>
            `;
          } else {
            const s = 54 + r * 4;
            const cx = 340, cy = 192;
            const x0 = cx - s / 2, y0 = cy - s / 2;
            const wing = 52 + h * 3;
            mainGraphic = `
              <g data-anatomy-part="base" class="anat-hotspot" tabindex="0" role="button" aria-label="القاعدة المربعة في الشبكة">
                <rect x="${x0}" y="${y0}" width="${s}" height="${s}" fill="#ddd6fe" stroke="#6b21a8" stroke-width="2.5"/>
                <text class="anat-label" x="${cx}" y="${cy + 4}" fill="#4c1d95" font-size="11" font-weight="800" text-anchor="middle">القاعدة a²</text>
              </g>
              <g data-anatomy-part="lateral_face" class="anat-hotspot" tabindex="0" role="button" aria-label="الأوجه المثلثية الأربع">
                <polygon points="${x0},${y0} ${x0 + s},${y0} ${cx},${y0 - wing}" fill="#ede9fe" stroke="#7e22ce" stroke-width="2"/>
                <polygon points="${x0},${y0 + s} ${x0 + s},${y0 + s} ${cx},${y0 + s + wing}" fill="#ede9fe" stroke="#7e22ce" stroke-width="2"/>
                <polygon points="${x0},${y0} ${x0},${y0 + s} ${x0 - wing},${cy}" fill="#ede9fe" stroke="#7e22ce" stroke-width="2"/>
                <polygon points="${x0 + s},${y0} ${x0 + s},${y0 + s} ${x0 + s + wing},${cy}" fill="#ede9fe" stroke="#7e22ce" stroke-width="2"/>
                <text class="anat-label" x="${cx}" y="${y0 - 16}" fill="#581c87" font-size="10" font-weight="800" text-anchor="middle">مثلث 1</text>
                <text class="anat-label" x="${cx}" y="${y0 + s + 24}" fill="#581c87" font-size="10" font-weight="800" text-anchor="middle">مثلث 2</text>
              </g>
              <g data-anatomy-part="apex_top" class="anat-hotspot" tabindex="0" role="button" aria-label="الارتفاع الجانبي l">
                <line x1="${cx}" y1="${y0}" x2="${cx}" y2="${y0 - wing}" stroke="#d97706" stroke-width="3" stroke-dasharray="4 3"/>
                <rect x="${cx + 12}" y="${y0 - wing / 2 - 10}" width="78" height="20" rx="5" fill="#fef3c7" stroke="#d97706"/>
                <text class="anat-label" x="${cx + 51}" y="${y0 - wing / 2 + 4}" fill="#92400e" font-size="10" font-weight="800" text-anchor="middle">l ≈ ${lVal}cm</text>
              </g>
              <g data-anatomy-part="dim_r" class="anat-hotspot" tabindex="0" role="button" aria-label="ضلع القاعدة a">
                <line x1="${x0}" y1="${y0 + s}" x2="${x0 + s}" y2="${y0 + s}" stroke="#dc2626" stroke-width="4"/>
                <text class="anat-label" x="${cx + s / 2 + 44}" y="${y0 + s + 12}" fill="#991b1b" font-size="10.5" font-weight="800" text-anchor="middle">a=${r}cm</text>
              </g>
              <g data-anatomy-part="height_h" class="anat-hotspot" tabindex="0" role="button" aria-label="الارتفاع العمودي h">
                <rect x="86" y="88" width="94" height="24" rx="6" fill="#e0f2fe" stroke="#0284c7"/>
                <text class="anat-label" x="133" y="104" fill="#0369a1" font-size="11" font-weight="800" text-anchor="middle">h = ${h} cm</text>
              </g>
            `;
          }
        }

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <rect width="680" height="390" rx="10" fill="#faf5ff"/>
            <rect x="20" y="12" width="640" height="34" rx="8" fill="#7e22ce"/>
            <text x="340" y="34" fill="#ffffff" font-size="13.5" font-weight="800" text-anchor="middle">${solidTitles[solidType]}</text>
            ${mainGraphic}
            <rect x="40" y="330" width="600" height="44" rx="8" fill="#ffffff" stroke="#d8b4fe" stroke-width="1.5"/>
            <text x="340" y="350" fill="#581c87" font-size="12" font-weight="800" text-anchor="middle">اسحب «نسبة الفرد» لملاحظة تحول المجسم ثلاثي الأبعاد إلى شبكة مستوية 2D</text>
            <text x="340" y="366" fill="#475569" font-size="10.5" font-weight="700" text-anchor="middle">انقر على القاعدة أو السطح الجانبي أو الارتفاع لاستعراض القوانين والملاحظات</text>
          </svg>
        `;
      }
    },

    // =====================================================================
    // 9. اللغة الإنجليزية: تشريح الجملة والتحويل القواعدي (Grammar & Passive Anatomy)
    // =====================================================================
    {
      id: 'anatomy_english_grammar_passive',
      currId: 3,
      subjectKey: 'english',
      subjectLabel: 'اللغة الإنجليزية',
      icon: '📘',
      accent: '#4f46e5',
      lessonIds: [2965, 2966, 2967, 2969, 316, 267, 276, 313, 315],
      title: 'تشريح الجملة والتحويل القواعدي (Grammar & Passive Anatomy)',
      subtitle: 'تحويل الجملة خطوة بخطوة بين Active و Passive وتكوين السؤال والنفي ومقارنة Past Simple و Past Continuous',
      keywords: [
        'passive', 'active', 'المبني للمجهول', 'المبني للمعلوم', 'present passive',
        'past passive', 'passive with can', 'past simple', 'past continuous',
        'الماضي البسيط', 'الماضي المستمر', 'تكوين السؤال', 'النفي', 'question', 'negative'
      ],
      parts: [
        {
          id: 'subj_slot',
          name: 'الفاعل / نائب الفاعل (Subject Slot)',
          en: 'Subject / Passive Subject',
          icon: '👤',
          short: 'يبدأ الجملة الإنجليزية؛ في المبني للمعلوم هو من قام بالفعل، وفي المجهول هو المفعول به المنقول.',
          desc: 'عند التحويل من Active إلى Passive، نضع المفعول به في أول الجملة ليصبح الفاعل الجديد (Passive Subject)، ويتحدد الفعل المساعد (is/are أو was/were) وفق عدده (مفرد/جمع).',
          examNote: 'انتبه: إذا كان المفعول به جمعاً مثل (articles / messages) نستخدم are أو were وليس is أو was.',
          hint: 'البطاقة الأولى في بداية الجملة الخبرية.'
        },
        {
          id: 'aux_slot',
          name: 'الفعل المساعد (Auxiliary Verb)',
          en: 'Auxiliary (is/are/was/were/can)',
          icon: '🔧',
          short: 'العنصر المسؤول عن تحديد الزمن، والنفي بإضافة not، وتكوين السؤال بتقديمه.',
          desc: 'في المبني للمجهول يظهر فعل الكينونة (is/are للمضارع، was/were للماضي، أو can be). لنفي الجملة نضع not بعد المساعد، ولتكوين السؤال نقدّم الفعل المساعد قبل الفاعل.',
          examNote: 'في المبني للمجهول مع can تبقى القاعدة: Object + can + be + P.P.',
          hint: 'بطاقة الفعل المساعد (is / are / was / were / can / do).'
        },
        {
          id: 'verb_slot',
          name: 'الفعل الأساسي / التصريف الثالث (Main Verb / P.P.)',
          en: 'Base Verb vs Past Participle (P.P.)',
          icon: '⚡',
          short: 'يتحول في المبني للمجهول دائماً إلى التصريف الثالث (Past Participle).',
          desc: 'في المبني للمعلوم يتغير شكل الفعل مع الزمن، أما في المبني للمجهول فيبقى الفعل الأساسي ثابتاً في صيغة التصريف الثالث (P.P. مثل written, invented, sent) دائماً حتى في النفي والسؤال.',
          examNote: 'احفظ التصاريف الشاذة: write → written | send → sent | make → made | see → seen.',
          hint: 'بطاقة الفعل الرئيسي الملوّنة بالأخضر.'
        },
        {
          id: 'obj_slot',
          name: 'المفعول به / الفاعل الأصلي (Object / Agent)',
          en: 'Object ↔ by + Agent',
          icon: '🎯',
          short: 'ينتقل من نهاية جملة المعلوم إلى بداية جملة المجهول.',
          desc: 'في جملة المعلوم يأتي المفعول به بعد الفعل. عند التحويل للمجهول يتحول إلى بداية الجملة، ويمكن ذكر الفاعل الأصلي في النهاية مسبوقاً بكلمة (by) عند الحاجة.',
          examNote: 'غالباً ما يُحذف (by + الفاعل) في المبني للمجهول إذا كان الفاعل عاماً مثل people أو someone.',
          hint: 'البطاقة الأخيرة الخاصة بالمفعول به أو عبارة (by ...).'
        },
        {
          id: 'formula_bar',
          name: 'القاعدة البنيوية للجملة (Grammar Formula)',
          en: 'Sentence Structure Formula',
          icon: '📐',
          short: 'الصيغة القياسية التي تلخص ترتيب عناصر الجملة حسب الزمن والحالة.',
          desc: 'توضح التركيب الصحيح للإثبات والنفي والاستفهام في كل زمن من أزمنة الوحدة الخامسة في المنهج.',
          examNote: 'Present Passive: O + is/are + P.P. | Past Passive: O + was/were + P.P. | Can Passive: O + can be + P.P.',
          hint: 'الشريط السفلي الذي يعرض القاعدة الرمزية.'
        }
      ],
      tenseParts: [
        {
          id: 'timeline_cont',
          name: 'الماضي المستمر (Past Continuous)',
          en: 'was / were + V-ing (Long Action)',
          icon: '🌊',
          short: 'حدث طويل مستمر في الماضي كان يقع عندما قطعه حدث آخر.',
          desc: 'يُصاغ من (was/were + verb-ing) ويمثّل على خط الزمن بموجة ممتدة لأنه يستغرق وقتاً في الماضي (مثل: was walking / were watching).',
          examNote: 'مع I, he, she, it نستخدم was، ومع you, we, they نستخدم were.',
          hint: 'الشريط الموجي الممتد على خط الزمن العلوي.'
        },
        {
          id: 'timeline_simple',
          name: 'الماضي البسيط (Past Simple)',
          en: 'V2 / V-ed (Short Interrupting Action)',
          icon: '⚡',
          short: 'حدث قصير ومكتمل في الماضي وقع فجأة أو انتهى في وقت محدد.',
          desc: 'يُصاغ بالتصريف الثاني للفعل (V-ed أو شاذ مثل played / started)، وفي النفي والسؤال نستخدم الفعل المساعد (did) مع إعادة الفعل إلى مصدره المجرد.',
          examNote: 'انتبه: بعد didn\'t وفي السؤال بـ Did يعود الفعل إلى المصدر المجرد بدون -ed!',
          hint: 'نقطة الحدث القاطع باللون الأحمر على خط الزمن.'
        },
        {
          id: 'connector_slot',
          name: 'أداة الربط الزمنية (when / while)',
          en: 'Time Connectors: when / while',
          icon: '🔗',
          short: 'تربط الحدث الطويل المستمر بالحدث القصير القاطع.',
          desc: 'تأتي (when) غالباً قبل الماضي البسيط (الحدث القاطع)، بينما تأتي (while) قبل الماضي المستمر (الحدث الطويل).',
          examNote: 'القاعدة الذهبية: Past Continuous + when + Past Simple | while + Past Continuous, Past Simple.',
          hint: 'الشارة الرابطة بين الجزأين أو مؤشر الزمن.'
        },
        {
          id: 'tense_form_box',
          name: 'تركيب الجملة في الحالة المختارة',
          en: 'Affirmative / Negative / Question Structure',
          icon: '🧩',
          short: 'يعرض كيف تتغير أركان الجملة بين الإثبات والنفي والسؤال.',
          desc: 'في Past Continuous ننفي بـ wasn\'t/weren\'t ونسأل بتقديم Was/Were. أما في Past Simple فننفي بـ didn\'t + مصدر ونسأل بـ Did + فاعل + مصدر.',
          examNote: 'قارن: Was he walking? (يبقى ing) | Did he play? (يُحذف ed).',
          hint: 'بطاقة تفكيك الجملة الكاملة أسفل خط الزمن.'
        },
        {
          id: 'formula_bar',
          name: 'القاعدة المقارنة للأزمنة',
          en: 'Past Simple vs Past Continuous Formula',
          icon: '📐',
          short: 'ملخص القاعدة الزمنية واستخدامها في الامتحان.',
          desc: 'يوضح الفرق البنيوي والدلالي بين الحدث المكتمل والحدث المستمر في الماضي.',
          examNote: 'استخدم Past Simple للأحداث المتسلسلة المنتهية، وPast Continuous للخلفية المستمرة.',
          hint: 'شريط القاعدة في أسفل الرسم.'
        }
      ],
      getQuizParts(inst) {
        return (inst.state.subTab === 'tenses') ? this.tenseParts : this.parts;
      },
      findPartInfo(inst, partId) {
        const list = (inst.state.subTab === 'tenses') ? this.tenseParts : this.parts;
        return list.find(p => p.id === partId) || this.parts.find(p => p.id === partId) || null;
      },
      getPassiveBuilt(st) {
        const cases = {
          present: {
            subj: 'Reporters', auxAct: '(do)', verbAct: 'write', obj: 'the articles',
            auxPass: 'are', verbPass: 'written', byAgent: 'by reporters',
            negActAux: "don't", negPassAux: "aren't", qActAux: 'Do', qPassAux: 'Are',
            formulaAct: 'Subject + Verb (present) + Object',
            formulaPass: 'Object + is / are + P.P. (+ by Agent)'
          },
          past: {
            subj: 'Marconi', auxAct: '(did)', verbAct: 'invent', verbActPast: 'invented', obj: 'the radio',
            auxPass: 'was', verbPass: 'invented', byAgent: 'by Marconi',
            negActAux: "didn't", negPassAux: "wasn't", qActAux: 'Did', qPassAux: 'Was',
            formulaAct: 'Subject + V2 (past) + Object',
            formulaPass: 'Object + was / were + P.P. (+ by Agent)'
          },
          can: {
            subj: 'People', auxAct: 'can', verbAct: 'send', obj: 'messages',
            auxPass: 'can be', verbPass: 'sent', byAgent: 'quickly',
            negActAux: "can't", negPassAux: "can't be", qActAux: 'Can', qPassAux: 'Can',
            formulaAct: 'Subject + can + Base Verb + Object',
            formulaPass: 'Object + can + be + P.P.'
          }
        };
        const c = cases[st.passiveTense] || cases.present;
        const isPass = st.voice === 'passive';
        const form = st.form || 'affirmative';

        if (!isPass) {
          if (form === 'affirmative') {
            const vDisp = (st.passiveTense === 'past') ? c.verbActPast : c.verbAct;
            const sentence = st.passiveTense === 'can'
              ? `${c.subj} ${c.auxAct} ${vDisp} ${c.obj}.`
              : `${c.subj} ${vDisp} ${c.obj}.`;
            return { slots: [c.subj, c.auxAct, vDisp, c.obj], formula: c.formulaAct, sentence, isPass: false };
          }
          if (form === 'negative') {
            const sentence = `${c.subj} ${c.negActAux} ${c.verbAct} ${c.obj}.`;
            return { slots: [c.subj, c.negActAux, c.verbAct, c.obj], formula: 'Negative: Subject + Aux + not + Base Verb + Object', sentence, isPass: false };
          }
          const sentence = `${c.qActAux} ${c.subj.toLowerCase()} ${c.verbAct} ${c.obj}?`;
          return { slots: [c.qActAux, c.subj.toLowerCase(), c.verbAct, c.obj + '?'], formula: 'Question: Aux + Subject + Base Verb + Object?', sentence, isPass: false };
        }

        const capObj = c.obj.charAt(0).toUpperCase() + c.obj.slice(1);
        if (form === 'affirmative') {
          const sentence = `${capObj} ${c.auxPass} ${c.verbPass} ${c.byAgent}.`;
          return { slots: [capObj, c.auxPass, c.verbPass, c.byAgent], formula: c.formulaPass, sentence, isPass: true };
        }
        if (form === 'negative') {
          const sentence = `${capObj} ${c.negPassAux} ${c.verbPass} ${c.byAgent}.`;
          return { slots: [capObj, c.negPassAux, c.verbPass, c.byAgent], formula: 'Passive Negative: Object + Aux + not + (be) + P.P.', sentence, isPass: true };
        }
        if (st.passiveTense === 'can') {
          const sentence = `${c.qPassAux} ${c.obj} be ${c.verbPass} ${c.byAgent}?`;
          return { slots: [c.qPassAux, c.obj, 'be ' + c.verbPass, c.byAgent + '?'], formula: 'Passive Question: Can + Object + be + P.P.?', sentence, isPass: true };
        }
        const sentence = `${c.qPassAux} ${c.obj} ${c.verbPass} ${c.byAgent}?`;
        return { slots: [c.qPassAux, c.obj, c.verbPass, c.byAgent + '?'], formula: 'Passive Question: Is/Are/Was/Were + Object + P.P.?', sentence, isPass: true };
      },
      getTenseBuilt(st) {
        const form = st.form || 'affirmative';
        const tc = st.tenseCase || 'interrupted';
        if (tc === 'simple') {
          if (form === 'affirmative') return { sentence: 'Jalal played football yesterday.', connector: 'yesterday (منتهٍ)', formula: 'Past Simple: Subject + V2 / V-ed', label: 'ماضٍ بسيط — حدث مكتمل' };
          if (form === 'negative') return { sentence: "Jalal didn't play football yesterday.", connector: "didn't + Base Verb", formula: "Past Simple Negative: Subject + didn't + Base Verb", label: 'نفي الماضي البسيط' };
          return { sentence: 'Did Jalal play football yesterday?', connector: 'Did + Subject + Base', formula: 'Past Simple Question: Did + Subject + Base Verb?', label: 'سؤال الماضي البسيط' };
        }
        if (tc === 'continuous') {
          if (form === 'affirmative') return { sentence: 'They were watching TV at 8 p.m.', connector: 'at 8 p.m. (مستمر)', formula: 'Past Continuous: Subject + was/were + V-ing', label: 'ماضٍ مستمر — حدث ممتد' };
          if (form === 'negative') return { sentence: "They weren't watching TV at 8 p.m.", connector: "weren't + V-ing", formula: "Past Continuous Negative: Subject + wasn't/weren't + V-ing", label: 'نفي الماضي المستمر' };
          return { sentence: 'Were they watching TV at 8 p.m.?', connector: 'Were + Subject + V-ing', formula: 'Past Continuous Question: Was/Were + Subject + V-ing?', label: 'سؤال الماضي المستمر' };
        }
        if (form === 'affirmative') return { sentence: 'I was walking to school when it started to rain.', connector: 'when (نقطة التقاطع)', formula: 'Past Continuous (was/were + V-ing) + when + Past Simple (V2)', label: 'حدث مستمر قطعه حدث بسيط' };
        if (form === 'negative') return { sentence: "I wasn't walking to school when it started to rain.", connector: "wasn't + V-ing ... when", formula: "Negative: Subject + wasn't/weren't + V-ing + when + Past Simple", label: 'نفي الحدث المستمر المتقاطع' };
        return { sentence: 'Were you walking to school when it started to rain?', connector: 'Were you ... when', formula: 'Question: Was/Were + Subject + V-ing + when + Past Simple?', label: 'سؤال الحدث المستمر المتقاطع' };
      },
      getSpeakEnglishText(inst) {
        if (inst.state.subTab === 'tenses') return this.getTenseBuilt(inst.state).sentence;
        return this.getPassiveBuilt(inst.state).sentence;
      },
      getStepScopeLabel(inst) {
        const st = inst.state;
        if (st.subTab === 'tenses') {
          const lbls = { interrupted: 'تقاطع الحدثين (when)', simple: 'Past Simple', continuous: 'Past Continuous' };
          return lbls[st.tenseCase] || lbls.interrupted;
        }
        const pLbls = { present: 'Present Passive', past: 'Past Passive', can: 'Modal (can be)' };
        return pLbls[st.passiveTense] || pLbls.present;
      },
      getSteps(inst) {
        const st = inst.state;
        if (st.subTab === 'tenses') {
          const tc = st.tenseCase || 'interrupted';
          const aff = this.getTenseBuilt({ ...st, tenseCase: tc, form: 'affirmative' });
          const neg = this.getTenseBuilt({ ...st, tenseCase: tc, form: 'negative' });
          const que = this.getTenseBuilt({ ...st, tenseCase: tc, form: 'question' });
          const focusMain = tc === 'simple' ? 'timeline_simple' : 'timeline_cont';
          return [
            { title: `1. صيغة الإثبات (${aff.label})`, desc: `${aff.sentence} — ${aff.formula}`, focusPart: focusMain, state: { form: 'affirmative' } },
            { title: `2. المؤشر الزمني / أداة الربط (${aff.connector})`, desc: 'تحدد أداة الربط أو الظرف الزمني العلاقة بين الحدث المستمر والحدث القصير على خط الزمن.', focusPart: 'connector_slot', state: { form: 'affirmative' } },
            { title: '3. صيغة النفي (Negative)', desc: `${neg.sentence} — ${neg.formula}`, focusPart: 'tense_form_box', state: { form: 'negative' } },
            { title: '4. صيغة السؤال (Question)', desc: `${que.sentence} — ${que.formula}`, focusPart: 'formula_bar', state: { form: 'question' } }
          ];
        }
        const pt = st.passiveTense || 'present';
        const actAff = this.getPassiveBuilt({ ...st, passiveTense: pt, voice: 'active', form: 'affirmative' });
        const pasAff = this.getPassiveBuilt({ ...st, passiveTense: pt, voice: 'passive', form: 'affirmative' });
        const pasNeg = this.getPassiveBuilt({ ...st, passiveTense: pt, voice: 'passive', form: 'negative' });
        const pasQue = this.getPassiveBuilt({ ...st, passiveTense: pt, voice: 'passive', form: 'question' });
        return [
          { title: '1. الجملة في المبني للمعلوم (Active)', desc: `نبدأ بالفاعل الحقيقي: ${actAff.sentence}`, focusPart: 'subj_slot', state: { voice: 'active', form: 'affirmative' } },
          { title: '2. التحويل إلى المبني للمجهول (Passive)', desc: `ننقل المفعول به للمقدمة + الفعل المساعد + التصريف الثالث: ${pasAff.sentence}`, focusPart: 'obj_slot', state: { voice: 'passive', form: 'affirmative' } },
          { title: '3. نفي المبني للمجهول (Negative)', desc: `نضيف not بعد الفعل المساعد مع بقاء التصريف الثالث ثابتاً: ${pasNeg.sentence}`, focusPart: 'aux_slot', state: { voice: 'passive', form: 'negative' } },
          { title: '4. السؤال في المبني للمجهول (Question)', desc: `نقدّم الفعل المساعد قبل نائب الفاعل: ${pasQue.sentence}`, focusPart: 'verb_slot', state: { voice: 'passive', form: 'question' } }
        ];
      },
      steps: [
        { title: '1. الجملة في المبني للمعلوم (Active)', desc: 'نبدأ بالفاعل الحقيقي ثم الفعل ثم المفعول به.', focusPart: 'subj_slot' }
      ],
      initialState: (opts) => {
        const lid = Number(opts && opts.lessonId);
        const q = normAr((opts && opts.query) || '');
        const startTenses = [267, 276, 313, 315].includes(lid) || q.includes('continuous') || q.includes('مستمر') || q.includes('بسيط') || q.includes('when') || q.includes('while');
        return {
          subTab: startTenses ? 'tenses' : 'passive',
          passiveTense: lid === 2966 ? 'past' : (lid === 2967 ? 'can' : 'present'),
          voice: 'passive',
          form: 'affirmative',
          tenseCase: 'interrupted'
        };
      },
      renderControls(inst) {
        const st = inst.state;
        const isTenses = st.subTab === 'tenses';
        if (!isTenses) {
          const built = this.getPassiveBuilt(st);
          return `
            <div class="anatomy-controls-box">
              <div class="anatomy-ctrl-row">
                <span class="anatomy-ctrl-label">القسم:</span>
                <div class="anatomy-btn-group">
                  <button type="button" class="anatomy-chip-btn active" data-act="setSubTab" data-val="passive">🔄 Active ↔ Passive</button>
                  <button type="button" class="anatomy-chip-btn" data-act="setSubTab" data-val="tenses">⏱️ Past Simple vs Continuous</button>
                </div>
              </div>
              <div class="anatomy-ctrl-row">
                <span class="anatomy-ctrl-label">الزمن (Unit 5):</span>
                <div class="anatomy-btn-group">
                  <button type="button" class="anatomy-chip-btn ${st.passiveTense === 'present' ? 'active' : ''}" data-act="setPassiveTense" data-val="present">Present (is/are)</button>
                  <button type="button" class="anatomy-chip-btn ${st.passiveTense === 'past' ? 'active' : ''}" data-act="setPassiveTense" data-val="past">Past (was/were)</button>
                  <button type="button" class="anatomy-chip-btn ${st.passiveTense === 'can' ? 'active' : ''}" data-act="setPassiveTense" data-val="can">Modal (can be)</button>
                </div>
              </div>
              <div class="anatomy-ctrl-row">
                <span class="anatomy-ctrl-label">البناء والحالة:</span>
                <div class="anatomy-btn-group">
                  <button type="button" class="anatomy-chip-btn ${st.voice === 'active' ? 'active' : ''}" data-act="setVoice" data-val="active">Active معلوم</button>
                  <button type="button" class="anatomy-chip-btn ${st.voice === 'passive' ? 'active' : ''}" data-act="setVoice" data-val="passive">Passive مجهول</button>
                  <button type="button" class="anatomy-chip-btn ${st.form === 'affirmative' ? 'active' : ''}" data-act="setForm" data-val="affirmative">إثبات (+)</button>
                  <button type="button" class="anatomy-chip-btn ${st.form === 'negative' ? 'active' : ''}" data-act="setForm" data-val="negative">نفي (-)</button>
                  <button type="button" class="anatomy-chip-btn ${st.form === 'question' ? 'active' : ''}" data-act="setForm" data-val="question">سؤال (?)</button>
                </div>
              </div>
              <div class="anatomy-live-readout" style="border-color:#4f46e5;">
                <div dir="ltr" style="font-weight:800;font-size:0.88rem;">${escHtml(built.sentence)}</div>
                <div style="margin-top:0.35rem;display:flex;justify-content:space-between;align-items:center;gap:0.4rem;flex-wrap:wrap;">
                  <span class="anatomy-readout-badge" style="color:#4338ca;" dir="ltr">${escHtml(built.formula)}</span>
                  <button type="button" class="btn btn-secondary btn-sm" data-act="speakEnglish">🔊 نطق الجملة</button>
                </div>
              </div>
            </div>
          `;
        }

        const tb = this.getTenseBuilt(st);
        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">القسم:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn" data-act="setSubTab" data-val="passive">🔄 Active ↔ Passive</button>
                <button type="button" class="anatomy-chip-btn active" data-act="setSubTab" data-val="tenses">⏱️ Past Simple vs Continuous</button>
              </div>
            </div>
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">اختر الحالة:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${st.tenseCase === 'interrupted' ? 'active' : ''}" data-act="setTenseCase" data-val="interrupted">تقاطع الحدثين (when)</button>
                <button type="button" class="anatomy-chip-btn ${st.tenseCase === 'simple' ? 'active' : ''}" data-act="setTenseCase" data-val="simple">Past Simple فقط</button>
                <button type="button" class="anatomy-chip-btn ${st.tenseCase === 'continuous' ? 'active' : ''}" data-act="setTenseCase" data-val="continuous">Past Continuous فقط</button>
              </div>
            </div>
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">الصيغة:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${st.form === 'affirmative' ? 'active' : ''}" data-act="setForm" data-val="affirmative">إثبات (+)</button>
                <button type="button" class="anatomy-chip-btn ${st.form === 'negative' ? 'active' : ''}" data-act="setForm" data-val="negative">نفي (-)</button>
                <button type="button" class="anatomy-chip-btn ${st.form === 'question' ? 'active' : ''}" data-act="setForm" data-val="question">سؤال (?)</button>
              </div>
            </div>
            <div class="anatomy-live-readout" style="border-color:#4f46e5;">
              <div dir="ltr" style="font-weight:800;font-size:0.88rem;">${escHtml(tb.sentence)}</div>
              <div style="margin-top:0.35rem;display:flex;justify-content:space-between;align-items:center;gap:0.4rem;flex-wrap:wrap;">
                <span class="anatomy-readout-badge" style="color:#4338ca;" dir="ltr">${escHtml(tb.formula)}</span>
                <button type="button" class="btn btn-secondary btn-sm" data-act="speakEnglish">🔊 نطق الجملة</button>
              </div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setSubTab') {
          inst.state.subTab = val;
          inst.selectedPartId = null;
          inst.stepIdx = 0;
          if (inst.mode === 'quiz') inst.quiz = null;
        } else if (act === 'setPassiveTense') {
          inst.state.passiveTense = val;
          inst.stepIdx = 0;
        } else if (act === 'setVoice') inst.state.voice = val;
        else if (act === 'setForm') inst.state.form = val;
        else if (act === 'setTenseCase') {
          inst.state.tenseCase = val;
          inst.stepIdx = 0;
        }
      },
      renderSvg(inst, pfx) {
        const st = inst.state;
        if (st.subTab === 'tenses') {
          const tb = this.getTenseBuilt(st);
          const showContWave = st.tenseCase !== 'simple';
          const showSimpleDot = st.tenseCase !== 'continuous';
          return `
            <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
              <defs>
                <marker id="${pfx}_arrEnT" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#4f46e5"/>
                </marker>
              </defs>
              <rect width="680" height="390" rx="10" fill="#eef2ff"/>
              <rect x="20" y="12" width="640" height="36" rx="8" fill="#4338ca"/>
              <text x="340" y="35" fill="#ffffff" font-size="13.5" font-weight="800" text-anchor="middle">خط الزمن والمقارنة: Past Continuous vs Past Simple</text>

              <!-- Timeline Base -->
              <rect x="36" y="62" width="608" height="144" rx="12" fill="#ffffff" stroke="#c7d2fe" stroke-width="1.5"/>
              <line x1="65" y1="148" x2="615" y2="148" stroke="#64748b" stroke-width="3" marker-end="url(#${pfx}_arrEnT)"/>
              <line x1="485" y1="80" x2="485" y2="192" stroke="#334155" stroke-width="2" stroke-dasharray="4 3"/>
              <text x="110" y="176" fill="#475569" font-size="11.5" font-weight="800" text-anchor="middle">PAST (الماضي)</text>
              <text x="485" y="198" fill="#0f172a" font-size="11.5" font-weight="900" text-anchor="middle">NOW (الآن)</text>
              <text x="580" y="176" fill="#64748b" font-size="11" font-weight="700" text-anchor="middle">FUTURE</text>

              <!-- Past Continuous Wave -->
              <g data-anatomy-part="timeline_cont" class="anat-hotspot" tabindex="0" role="button" aria-label="الماضي المستمر">
                <rect x="82" y="88" width="265" height="44" rx="10" fill="${showContWave ? '#dbeafe' : '#f1f5f9'}" stroke="${showContWave ? '#0284c7' : '#cbd5e1'}" stroke-width="2" opacity="${showContWave ? 1 : 0.45}"/>
                <path d="M 96 110 Q 116 96 136 110 T 176 110 T 216 110 T 256 110 T 296 110 T 334 110" fill="none" stroke="#0284c7" stroke-width="3"/>
                <text class="anat-label" x="214" y="83" fill="#0369a1" font-size="11" font-weight="900" text-anchor="middle">Past Continuous (was/were + V-ing)</text>
              </g>

              <!-- Past Simple Interrupting Point -->
              <g data-anatomy-part="timeline_simple" class="anat-hotspot" tabindex="0" role="button" aria-label="الماضي البسيط">
                <circle cx="315" cy="148" r="14" fill="${showSimpleDot ? '#fee2e2' : '#f1f5f9'}" stroke="${showSimpleDot ? '#dc2626' : '#cbd5e1'}" stroke-width="3" opacity="${showSimpleDot ? 1 : 0.45}"/>
                <circle cx="315" cy="148" r="6" fill="${showSimpleDot ? '#dc2626' : '#94a3b8'}"/>
                <text class="anat-label" x="380" y="138" fill="#991b1b" font-size="11" font-weight="900" text-anchor="start">Past Simple (V2)</text>
              </g>

              <!-- Connector -->
              <g data-anatomy-part="connector_slot" class="anat-hotspot" tabindex="0" role="button" aria-label="أداة الربط والمؤشر الزمني">
                <rect x="242" y="164" width="146" height="28" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
                <text class="anat-label" x="315" y="182" fill="#92400e" font-size="11" font-weight="900" text-anchor="middle">${escHtml(tb.connector)}</text>
              </g>

              <!-- Full Sentence Box -->
              <g data-anatomy-part="tense_form_box" class="anat-hotspot" tabindex="0" role="button" aria-label="تركيب الجملة الكاملة">
                <rect x="36" y="220" width="608" height="74" rx="12" fill="#ffffff" stroke="#4f46e5" stroke-width="2"/>
                <text class="anat-label" x="340" y="242" fill="#4338ca" font-size="11.5" font-weight="800" text-anchor="middle">${escHtml(tb.label)}</text>
                <text x="340" y="272" fill="#0f172a" font-size="17" font-weight="900" text-anchor="middle">${escHtml(tb.sentence)}</text>
              </g>

              <!-- Formula Bar -->
              <g data-anatomy-part="formula_bar" class="anat-hotspot" tabindex="0" role="button" aria-label="القاعدة الزمنية">
                <rect x="36" y="308" width="608" height="62" rx="10" fill="#f8fafc" stroke="#c7d2fe" stroke-width="1.5"/>
                <text class="anat-label" x="340" y="334" fill="#312e81" font-size="12.5" font-weight="900" text-anchor="middle">${escHtml(tb.formula)}</text>
                <text x="340" y="356" fill="#475569" font-size="11" font-weight="700" text-anchor="middle">انقر على الموجة أو نقطة الماضي البسيط أو أداة الربط لاستعراض القاعدة الامتحانية</text>
              </g>
            </svg>
          `;
        }

        const built = this.getPassiveBuilt(st);
        const isQ = st.form === 'question';
        const labels = built.isPass
          ? (isQ ? ['Aux (تقديم)', 'Passive Subject', 'P.P. (التصريف 3)', 'Agent / Time'] : ['Passive Subject', 'Aux (be/can)', 'P.P. (التصريف 3)', 'by + Agent'])
          : (isQ ? ['Aux (تقديم)', 'Subject', 'Base Verb', 'Object'] : ['Subject (الفاعل)', 'Aux (المساعد)', 'Main Verb', 'Object (المفعول)']);
        const slotIds = isQ ? ['aux_slot', 'subj_slot', 'verb_slot', 'obj_slot'] : ['subj_slot', 'aux_slot', 'verb_slot', 'obj_slot'];
        const colors = [
          { bg: '#dbeafe', br: '#0284c7', tx: '#0369a1' },
          { bg: '#fef3c7', br: '#d97706', tx: '#92400e' },
          { bg: '#dcfce7', br: '#16a34a', tx: '#166534' },
          { bg: '#f3e8ff', br: '#7e22ce', tx: '#6b21a8' }
        ];

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <defs>
              <marker id="${pfx}_arrEn" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#7e22ce"/>
              </marker>
            </defs>
            <rect width="680" height="390" rx="10" fill="#eef2ff"/>
            <rect x="20" y="12" width="640" height="36" rx="8" fill="#4f46e5"/>
            <text x="340" y="35" fill="#ffffff" font-size="13.5" font-weight="800" text-anchor="middle">${built.isPass ? 'Passive Voice (المبني للمجهول)' : 'Active Voice (المبني للمعلوم)'} — ${st.form.toUpperCase()}</text>

            <!-- Swap arrow illustrating transformation -->
            <path d="M 555 112 Q 340 52 125 112" fill="none" stroke="#7e22ce" stroke-width="2.5" stroke-dasharray="5 3" marker-end="url(#${pfx}_arrEn)" pointer-events="none"/>
            <rect x="242" y="64" width="196" height="22" rx="6" fill="#f3e8ff" stroke="#c084fc" pointer-events="none"/>
            <text x="340" y="79" fill="#6b21a8" font-size="10.5" font-weight="800" text-anchor="middle">${built.isPass ? 'Object ← Subject + be + P.P.' : 'Subject + Verb + Object'}</text>

            ${built.slots.map((word, idx) => {
              const x = 36 + idx * 156;
              const y = 118;
              const col = colors[idx];
              const isImplicitAux = !built.isPass && st.form === 'affirmative' && idx === 1 && st.passiveTense !== 'can';
              return `
                <g data-anatomy-part="${slotIds[idx]}" class="anat-hotspot" tabindex="0" role="button" aria-label="${escAttr(labels[idx])}">
                  <rect x="${x}" y="${y}" width="142" height="106" rx="12" fill="#ffffff" stroke="${col.br}" stroke-width="2.5" stroke-dasharray="${isImplicitAux ? '5 4' : 'none'}"/>
                  <rect x="${x}" y="${y}" width="142" height="30" rx="12" fill="${col.bg}"/>
                  <text class="anat-label" x="${x + 71}" y="${y + 19}" fill="${col.tx}" font-size="10.5" font-weight="800" text-anchor="middle">${escHtml(labels[idx])}</text>
                  <text x="${x + 71}" y="${y + 72}" fill="${isImplicitAux ? '#94a3b8' : '#0f172a'}" font-size="${word.length > 10 ? 15 : 18.5}" font-weight="900" text-anchor="middle">${escHtml(word)}</text>
                </g>
              `;
            }).join('')}

            <!-- Assembled Sentence -->
            <rect x="36" y="240" width="608" height="48" rx="10" fill="#ffffff" stroke="#c7d2fe" stroke-width="1.5"/>
            <text x="340" y="270" fill="#1e1b4b" font-size="17" font-weight="900" text-anchor="middle">${escHtml(built.sentence)}</text>

            <!-- Formula Bar -->
            <g data-anatomy-part="formula_bar" class="anat-hotspot" tabindex="0" role="button" aria-label="القاعدة البنيوية">
              <rect x="36" y="302" width="608" height="68" rx="10" fill="#f8fafc" stroke="#a5b4fc" stroke-width="2"/>
              <text class="anat-label" x="340" y="330" fill="#4338ca" font-size="13" font-weight="900" text-anchor="middle">${escHtml(built.formula)}</text>
              <text x="340" y="354" fill="#475569" font-size="11" font-weight="700" text-anchor="middle">انقر على أي ركن من أركان الجملة لفهم دوره القواعدي عند التحويل والنفي والسؤال</text>
            </g>
          </svg>
        `;
      }
    },

    // =====================================================================
    // 10. الاجتماعيات (أ): الخريطة التشريحية لمضائق وأنهار العالم العربي
    // =====================================================================
    {
      id: 'anatomy_social_arab_waterways',
      currId: 9,
      subjectKey: 'social',
      subjectLabel: 'الاجتماعيات',
      icon: '🗺️',
      accent: '#0f766e',
      lessonIds: [9011, 9017, 9018, 9019],
      title: 'الخريطة التشريحية التفاعلية لمضائق وأنهار العالم العربي',
      subtitle: 'استكشف المضائق والممرات البحرية الأربع والأنهار الطويلة الكبرى (دجلة، الفرات، النيل) على الخريطة',
      keywords: [
        'مضيق هرمز', 'باب المندب', 'مضيق جبل طارق', 'قناة السويس', 'المضائق',
        'نهر دجلة', 'نهر الفرات', 'نهر النيل', 'الانهار الطويلة', 'الأنهار الطويلة',
        'شط العرب', 'خريطة العالم العربي', 'الموارد المائية'
      ],
      parts: [
        {
          id: 'strait_hormuz',
          name: 'مضيق هرمز',
          en: 'Strait of Hormuz',
          icon: '⚓',
          short: 'يربط الخليج العربي بخليج عُمان فالمحيط الهندي.',
          desc: 'من أهم الممرات المائية الاستراتيجية في الجناح الآسيوي للعالم العربي؛ تتحكم عبره صادرات النفط من الخليج العربي إلى خليج عُمان وبحر العرب.',
          examNote: 'يصل مضيق هرمز بين الخليج العربي وخليج عُمان.',
          hint: 'الممر المائي الواقع عند مدخل الخليج العربي في الشرق.'
        },
        {
          id: 'strait_mandeb',
          name: 'مضيق باب المندب',
          en: 'Bab el-Mandeb Strait',
          icon: '🚢',
          short: 'يربط البحر الأحمر بخليج عدن فبحر العرب والمحيط الهندي.',
          desc: 'مضيق استراتيجي يقع بين اليمن (الجناح الآسيوي) وجيبوتي والصومال (الجناح الإفريقي)، ويمثل البوابة الجنوبية للتجارة المارة عبر البحر الأحمر وقناة السويس.',
          examNote: 'يصل باب المندب بين البحر الأحمر وخليج عدن.',
          hint: 'الممر الواقع عند الطرف الجنوبي للبحر الأحمر.'
        },
        {
          id: 'suez_canal',
          name: 'قناة السويس',
          en: 'Suez Canal',
          icon: '🛳️',
          short: 'ممر مائي اصطناعي في مصر يربط البحر المتوسط بالبحر الأحمر.',
          desc: 'تختصر المسافة البحرية بين أوروبا وآسيا عبر أراضي جمهورية مصر العربية دون الحاجة للدوران حول إفريقيا، وهي شريان رئيسي للتجارة العالمية.',
          examNote: 'تربط قناة السويس بين البحر المتوسط والبحر الأحمر داخل الأراضي المصرية.',
          hint: 'الممر الواصل بين البحر الأحمر والبحر المتوسط في مصر.'
        },
        {
          id: 'strait_gibraltar',
          name: 'مضيق جبل طارق',
          en: 'Strait of Gibraltar',
          icon: '🌊',
          short: 'يربط البحر المتوسط بالمحيط الأطلسي بين المغرب وإسبانيا.',
          desc: 'يمثل البوابة الغربية للعالم العربي ويفصل بين المملكة المغربية في شمال إفريقيا وشبه الجزيرة الأيبيرية في أوروبا.',
          examNote: 'يصل مضيق جبل طارق بين البحر المتوسط والمحيط الأطلسي.',
          hint: 'الممر الواقع في أقصى غرب البحر المتوسط.'
        },
        {
          id: 'river_tigris',
          name: 'نهر دجلة',
          en: 'Tigris River',
          icon: '🏞️',
          short: 'ينبع من المرتفعات التركية ويدخل العراق عند فيشخابور ويلتقي بالفرات ليكوّنا شط العرب.',
          desc: 'من الأنهار الطويلة في العالم العربي؛ تصب فيه في العراق خمسة روافد رئيسية (الخابور، الزاب الكبير، الزاب الصغير، العظيم، وديالى) قبل التقائه بالفرات عند كرمة علي.',
          examNote: 'روافد نهر دجلة الخمسة تقع جميعها على الجانب الأيسر (الشرقي) داخل الأراضي العراقية.',
          hint: 'المجرى الشرقي في بلاد الرافدين المتجه نحو شط العرب.'
        },
        {
          id: 'river_euphrates',
          name: 'نهر الفرات',
          en: 'Euphrates River',
          icon: '💧',
          short: 'ينبع من تركيا ويمر بسوريا (جرابلس) ويدخل العراق عند القائم ليلتقي بدجلة في شط العرب.',
          desc: 'يمر عبر ثلاث دول (تركيا وسوريا والعراق)، ويصب فيه بسوريا نهرا البليخ والخابور، وأُقيم عليه في العراق سد حديثة وسد الرمادي والفلوجة والهندية.',
          examNote: 'يدخل نهر الفرات الأراضي السورية عند جرابلس، ويدخل الأراضي العراقية عند مدينة القائم.',
          hint: 'المجرى الغربي في بلاد الرافدين المار بسوريا ثم العراق.'
        },
        {
          id: 'river_nile',
          name: 'نهر النيل',
          en: 'Nile River',
          icon: '🌾',
          short: 'أطول أنهار العالم العربي، ينبع من هضبة البحيرات والحبشة ويصب في البحر المتوسط.',
          desc: 'يتكون من النيل الأبيض والنيل الأزرق اللذين يلتقيان عند الخرطوم في السودان، ثم يتجه شمالاً عبر مصر ليصب في البحر المتوسط مكوناً دلتا خصبة.',
          examNote: 'يلتقي النيل الأبيض والنيل الأزرق في مدينة الخرطوم عاصمة السودان.',
          hint: 'المجرى الطويل الممتد من الجنوب إلى الشمال عبر السودان ومصر.'
        }
      ],
      getQuizParts(inst) {
        const layer = inst.state.layer || 'all';
        if (layer === 'straits') return this.parts.filter(p => p.id.startsWith('strait_') || p.id === 'suez_canal');
        if (layer === 'rivers') return this.parts.filter(p => p.id.startsWith('river_'));
        return this.parts;
      },
      getStepScopeLabel(inst) {
        const layer = inst.state.layer || 'all';
        return layer === 'straits' ? 'المضائق الأربعة' : (layer === 'rivers' ? 'الأنهار الطويلة' : 'كل المعالم (7)');
      },
      getSteps(inst) {
        const layer = inst.state.layer || 'all';
        if (layer === 'straits') {
          return [
            { title: '1. مضيق هرمز (البوابة الشرقية)', desc: 'يصل الخليج العربي بخليج عُمان والمحيط الهندي، ويُعد أهم ممر لتصدير النفط العربي.', focusPart: 'strait_hormuz', state: { highlightRoute: 'trade' } },
            { title: '2. مضيق باب المندب (البوابة الجنوبية)', desc: 'يصل البحر الأحمر بخليج عدن وبحر العرب بين اليمن وجيبوتي والصومال.', focusPart: 'strait_mandeb', state: { highlightRoute: 'trade' } },
            { title: '3. قناة السويس (الممر الاصطناعي في مصر)', desc: 'تربط البحر الأحمر بالبحر المتوسط وتختصر المسافة الملاحية بين آسيا وأوروبا.', focusPart: 'suez_canal', state: { highlightRoute: 'trade' } },
            { title: '4. مضيق جبل طارق (البوابة الغربية)', desc: 'يصل البحر المتوسط بالمحيط الأطلسي بين المغرب وإسبانيا ويكمل خط الملاحة العالمي.', focusPart: 'strait_gibraltar', state: { highlightRoute: 'trade' } }
          ];
        }
        if (layer === 'rivers') {
          return [
            { title: '1. نهر دجلة وروافده الخمسة', desc: 'ينبع من تركيا ويدخل العراق عند فيشخابور، وتصب فيه خمسة روافد على جانبه الأيسر.', focusPart: 'river_tigris', state: { highlightRoute: 'mesopotamia' } },
            { title: '2. نهر الفرات عبر ثلاث دول', desc: 'ينبع من تركيا ويمر بسوريا (جرابلس) ويدخل العراق عند القائم ثم يلتقي بدجلة ليكوّنا شط العرب.', focusPart: 'river_euphrates', state: { highlightRoute: 'mesopotamia' } },
            { title: '3. نهر النيل (أطول أنهار العالم العربي)', desc: 'يلتقي النيل الأبيض والأزرق في الخرطوم ويمتد شمالاً عبر مصر ليصب في البحر المتوسط.', focusPart: 'river_nile', state: { highlightRoute: 'nile' } }
          ];
        }
        return [
          { title: '1. الموقع الاستراتيجي والمسطحات المائية', desc: 'يشرف العالم العربي على المحيط الأطلسي والهندي والبحرين المتوسط والأحمر والخليج العربي.', focusPart: 'suez_canal', state: { highlightRoute: 'trade' } },
          { title: '2. البوابة الشرقية والجنوبية (هرمز وباب المندب)', desc: 'يمر النفط والتجارة العالمية عبر مضيق هرمز وباب المندب نحو البحر الأحمر.', focusPart: 'strait_hormuz', state: { highlightRoute: 'trade' } },
          { title: '3. البوابة الغربية (السويس وجبل طارق)', desc: 'تربط قناة السويس البحر الأحمر بالمتوسط ثم يخرج المسار عبر جبل طارق للأطلسي.', focusPart: 'strait_gibraltar', state: { highlightRoute: 'trade' } },
          { title: '4. الأنهار الطويلة الكبرى (دجلة، الفرات، النيل)', desc: 'أنهار كوّنت السهول الفيضية والرسوبية الخصبة في حوضي الرافدين ووادي النيل.', focusPart: 'river_tigris', state: { highlightRoute: 'mesopotamia' } }
        ];
      },
      steps: [
        { title: 'الموقع الاستراتيجي الشامل', desc: 'يشرف العالم العربي على مسطحات مائية كبرى ويتحكم بأهم 4 ممرات بحرية في العالم مع 3 أنهار طويلة.', focusPart: 'suez_canal' }
      ],
      initialState: (opts) => {
        const lid = Number(opts && opts.lessonId);
        const q = normAr((opts && opts.query) || '');
        const startRivers = (lid === 9017 || lid === 9018) || q.includes('نهر') || q.includes('دجله') || q.includes('فرات') || q.includes('نيل');
        return {
          layer: startRivers ? 'rivers' : 'all',
          highlightRoute: startRivers ? 'mesopotamia' : 'trade'
        };
      },
      renderControls(inst) {
        const { layer, highlightRoute } = inst.state;
        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">طبقة الخريطة:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${layer === 'all' ? 'active' : ''}" data-act="setLayer" data-val="all">🗺️ الكل (7 معالم)</button>
                <button type="button" class="anatomy-chip-btn ${layer === 'straits' ? 'active' : ''}" data-act="setLayer" data-val="straits">⚓ المضائق الأربعة</button>
                <button type="button" class="anatomy-chip-btn ${layer === 'rivers' ? 'active' : ''}" data-act="setLayer" data-val="rivers">🏞️ الأنهار الطويلة</button>
              </div>
            </div>
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">إبراز المسار:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${highlightRoute === 'trade' ? 'active' : ''}" data-act="setRoute" data-val="trade">🚢 الملاحة العالمية</button>
                <button type="button" class="anatomy-chip-btn ${highlightRoute === 'mesopotamia' ? 'active' : ''}" data-act="setRoute" data-val="mesopotamia">🇮🇶 حوض الرافدين</button>
                <button type="button" class="anatomy-chip-btn ${highlightRoute === 'nile' ? 'active' : ''}" data-act="setRoute" data-val="nile">🇪🇬 حوض النيل</button>
              </div>
            </div>
            <div class="anatomy-live-readout" style="border-color:#0f766e;">
              <div class="anatomy-readout-badge" style="color:#0f766e;">
                ${highlightRoute === 'trade' ? 'مسار الملاحة: المحيط الهندي ⟵ باب المندب ⟵ البحر الأحمر ⟵ السويس ⟵ المتوسط ⟵ جبل طارق.' : (highlightRoute === 'mesopotamia' ? 'حوض الرافدين: ينبع دجلة والفرات من المرتفعات التركية ويلتقيان في شط العرب.' : 'حوض النيل: يلتقي النيل الأبيض والأزرق في الخرطوم ويصب النيل في البحر المتوسط.')}
              </div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setLayer') {
          inst.state.layer = val;
          inst.selectedPartId = null;
          inst.stepIdx = 0;
          if (inst.mode === 'quiz') inst.quiz = null;
        } else if (act === 'setRoute') {
          inst.state.highlightRoute = val;
        }
      },
      renderSvg(inst, pfx) {
        const { layer, highlightRoute } = inst.state;
        const showStraits = layer === 'all' || layer === 'straits';
        const showRivers = layer === 'all' || layer === 'rivers';

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <defs>
              <linearGradient id="${pfx}_sea" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#bae6fd"/>
                <stop offset="100%" stop-color="#e0f2fe"/>
              </linearGradient>
              <marker id="${pfx}_arrShip" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/>
              </marker>
            </defs>

            <!-- Seas Background -->
            <rect width="680" height="390" rx="10" fill="url(#${pfx}_sea)"/>
            <rect x="20" y="12" width="640" height="34" rx="8" fill="#0f766e"/>
            <text x="340" y="34" fill="#ffffff" font-size="13.5" font-weight="800" text-anchor="middle">الخريطة التشريحية التفاعلية للعالم العربي: المضائق والأنهار الطويلة</text>

            <!-- Stylized Arab World Landmasses (North Africa + Levant/Iraq + Arabian Peninsula) -->
            <!-- North Africa -->
            <path d="M 88 122 L 152 108 L 240 120 L 325 130 L 388 134 L 408 214 L 434 275 L 408 328 L 296 312 L 188 296 L 86 276 L 74 202 Z" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
            <!-- Arabian Peninsula & Fertile Crescent -->
            <path d="M 412 130 L 462 96 L 548 86 L 574 134 L 545 162 L 605 200 L 600 248 L 545 288 L 466 296 L 444 268 L 416 184 Z" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/>
            <!-- Arabian Gulf Cutout -->
            <path d="M 544 150 Q 575 166 594 192 L 560 198 Q 536 176 534 156 Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="1.5"/>

            <!-- Sea Labels -->
            <text x="235" y="96" fill="#0369a1" font-size="11.5" font-weight="800" text-anchor="middle">البحر المتوسط</text>
            <text x="52" y="210" fill="#0369a1" font-size="10.5" font-weight="800" text-anchor="middle">المحيط</text>
            <text x="52" y="224" fill="#0369a1" font-size="10.5" font-weight="800" text-anchor="middle">الأطلسي</text>
            <text x="430" y="226" fill="#0284c7" font-size="10" font-weight="800" text-anchor="middle" transform="rotate(66,430,226)">البحر الأحمر</text>
            <text x="568" y="182" fill="#0369a1" font-size="9.5" font-weight="800" text-anchor="middle">الخليج العربي</text>
            <text x="574" y="320" fill="#0369a1" font-size="11" font-weight="800" text-anchor="middle">بحر العرب والمحيط الهندي</text>

            <!-- Maritime Trade Route Highlight -->
            ${highlightRoute === 'trade' ? `
              <path d="M 608 212 L 588 192 M 574 304 L 464 294 L 448 268 L 410 140 L 240 112 L 92 118" fill="none" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#${pfx}_arrShip)" pointer-events="none"/>
            ` : ''}

            <!-- Rivers Layer -->
            ${showRivers ? `
              <g data-anatomy-part="river_nile" class="anat-hotspot" tabindex="0" role="button" aria-label="نهر النيل">
                <path d="M 358 320 Q 374 265 368 220 Q 362 175 378 134" fill="none" stroke="${highlightRoute === 'nile' ? '#2563eb' : '#0284c7'}" stroke-width="${highlightRoute === 'nile' ? 6.5 : 4.5}" stroke-linecap="round"/>
                <path d="M 398 280 Q 380 264 368 250" fill="none" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round"/>
                <rect x="272" y="218" width="84" height="22" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
                <text class="anat-label" x="314" y="233" fill="#0369a1" font-size="11" font-weight="900" text-anchor="middle">نهر النيل</text>
              </g>
              <g data-anatomy-part="river_euphrates" class="anat-hotspot" tabindex="0" role="button" aria-label="نهر الفرات">
                <path d="M 484 82 Q 486 112 504 128 Q 524 142 540 154" fill="none" stroke="${highlightRoute === 'mesopotamia' ? '#1d4ed8' : '#0284c7'}" stroke-width="${highlightRoute === 'mesopotamia' ? 5.5 : 4}" stroke-linecap="round"/>
                <rect x="424" y="106" width="76" height="20" rx="5" fill="#dbeafe" stroke="#2563eb"/>
                <text class="anat-label" x="462" y="120" fill="#1e40af" font-size="10.5" font-weight="900" text-anchor="middle">نهر الفرات</text>
              </g>
              <g data-anatomy-part="river_tigris" class="anat-hotspot" tabindex="0" role="button" aria-label="نهر دجلة">
                <path d="M 522 76 Q 532 108 538 132 L 542 154" fill="none" stroke="${highlightRoute === 'mesopotamia' ? '#0f766e' : '#0d9488'}" stroke-width="${highlightRoute === 'mesopotamia' ? 5.5 : 4}" stroke-linecap="round"/>
                <rect x="536" y="88" width="74" height="20" rx="5" fill="#ccfbf1" stroke="#0f766e"/>
                <text class="anat-label" x="573" y="102" fill="#115e59" font-size="10.5" font-weight="900" text-anchor="middle">نهر دجلة</text>
              </g>
            ` : `
              <path d="M 358 320 Q 374 265 368 220 Q 362 175 378 134" fill="none" stroke="#93c5fd" stroke-width="3" pointer-events="none"/>
              <path d="M 484 82 Q 486 112 504 128 Q 524 142 540 154" fill="none" stroke="#93c5fd" stroke-width="3" pointer-events="none"/>
              <path d="M 522 76 Q 532 108 538 132 L 542 154" fill="none" stroke="#93c5fd" stroke-width="3" pointer-events="none"/>
            `}

            <!-- Straits Layer -->
            ${showStraits ? `
              <g data-anatomy-part="strait_gibraltar" class="anat-hotspot" tabindex="0" role="button" aria-label="مضيق جبل طارق">
                <circle cx="96" cy="116" r="14" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>
                <text x="96" y="121" font-size="13" text-anchor="middle">⚓</text>
                <rect x="44" y="76" width="104" height="22" rx="6" fill="#ffffff" stroke="#dc2626" stroke-width="1.5"/>
                <text class="anat-label" x="96" y="91" fill="#991b1b" font-size="10.5" font-weight="900" text-anchor="middle">مضيق جبل طارق</text>
              </g>
              <g data-anatomy-part="suez_canal" class="anat-hotspot" tabindex="0" role="button" aria-label="قناة السويس">
                <circle cx="406" cy="144" r="14" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>
                <text x="406" y="149" font-size="13" text-anchor="middle">🛳️</text>
                <rect x="330" y="106" width="84" height="22" rx="6" fill="#ffffff" stroke="#dc2626" stroke-width="1.5"/>
                <text class="anat-label" x="372" y="121" fill="#991b1b" font-size="10.5" font-weight="900" text-anchor="middle">قناة السويس</text>
              </g>
              <g data-anatomy-part="strait_mandeb" class="anat-hotspot" tabindex="0" role="button" aria-label="مضيق باب المندب">
                <circle cx="452" cy="284" r="14" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>
                <text x="452" y="289" font-size="13" text-anchor="middle">⚓</text>
                <rect x="394" y="302" width="108" height="22" rx="6" fill="#ffffff" stroke="#dc2626" stroke-width="1.5"/>
                <text class="anat-label" x="448" y="317" fill="#991b1b" font-size="10.5" font-weight="900" text-anchor="middle">مضيق باب المندب</text>
              </g>
              <g data-anatomy-part="strait_hormuz" class="anat-hotspot" tabindex="0" role="button" aria-label="مضيق هرمز">
                <circle cx="596" cy="196" r="14" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>
                <text x="596" y="201" font-size="13" text-anchor="middle">⚓</text>
                <rect x="556" y="216" width="90" height="22" rx="6" fill="#ffffff" stroke="#dc2626" stroke-width="1.5"/>
                <text class="anat-label" x="601" y="231" fill="#991b1b" font-size="10.5" font-weight="900" text-anchor="middle">مضيق هرمز</text>
              </g>
            ` : ''}

            <!-- Footer Bar -->
            <rect x="36" y="340" width="608" height="36" rx="8" fill="rgba(255,255,255,0.92)" stroke="#0f766e" stroke-width="1.5"/>
            <text x="340" y="363" fill="#134e4a" font-size="11.5" font-weight="800" text-anchor="middle">انقر على أي مضيق أو نهر على الخريطة لاستعراض امتداده وأهميته الاستراتيجية والامتحانية</text>
          </svg>
        `;
      }
    },

    // =====================================================================
    // 11. الاجتماعيات (ب): المخطط التكتيكي التفاعلي للغزوات الكبرى (بدر، أحد، الخندق)
    // =====================================================================
    {
      id: 'anatomy_social_battles_tactics',
      currId: 9,
      subjectKey: 'social',
      subjectLabel: 'الاجتماعيات',
      icon: '⚔️',
      accent: '#b45309',
      lessonIds: [9063, 9064, 9067],
      title: 'المخطط التكتيكي التفاعلي للغزوات الكبرى (بدر، أحد، الخندق)',
      subtitle: 'تتبّع خطط الجيوش وتضاريس الميدان والتحول التكتيكي في غزوات بدر الكبرى وأحد والخندق خطوة بخطوة',
      keywords: [
        'غزوة بدر', 'بدر الكبرى', 'يوم الفرقان', 'غزوة احد', 'غزوة أحد',
        'جبل الرماة', 'جبل احد', 'غزوة الخندق', 'الأحزاب', 'الاحزاب',
        'سلمان الفارسي', 'حفر الخندق', 'الغزوات الكبرى', 'المعارك'
      ],
      parts: [
        { id: 'muslim_army', name: 'جيش المسلمين وقيادة النبي ﷺ', en: 'Muslim Forces', icon: '🕌', short: 'تموضع جيش المسلمين وتنظيم الصفوف.', desc: 'تغيّر عدد المسلمين وخطة قيادتهم في كل غزوة مع الالتزام بالشورى والثبات الميداني.', examNote: 'في بدر 313 مقاتلاً، وفي أحد ~700، وفي الخندق نحو 3000 مقاتل.', hint: 'التشكيل الأخضر الخاص بجيش المسلمين.' },
        { id: 'quraish_army', name: 'جيش قريش وحلفاؤها', en: 'Quraish & Allies', icon: '🛡️', short: 'القوة المهاجمة وتشكيلاتها الميدانية.', desc: 'خرجت قريش في بدر بألف مقاتل، وفي أحد بثلاثة آلاف، وفي الخندق جمعت الأحزاب بعشرة آلاف مقاتل.', examNote: 'سمّيت غزوة الخندق بغزوة الأحزاب لتجمّع قريش وغطفان وغيرهم لحصار المدينة.', hint: 'التشكيل الأحمر الخاص بجيش قريش والأحزاب.' },
        { id: 'key_terrain', name: 'المعالم الجغرافية الحاسمة في الميدان', en: 'Decisive Terrain', icon: '⛰️', short: 'الآبار أو الجبال أو الخندق الذي حسم طبيعة المعركة.', desc: 'استثمر المسلمون التضاريس بذكاء: آبار بدر للسيطرة على الماء، جبل أحد وجبل الرماة لحماية الظهر، وحفر الخندق في الجهة الشمالية المكشوفة للمدينة.', examNote: 'المشير بآبار بدر هو الحباب بن المنذر، والمشير بالخندق هو سلمان الفارسي (رض).', hint: 'المعلَم التضاريسي المرسوم في الوسط (الآبار / جبل الرماة / الخندق).' },
        { id: 'tactical_move', name: 'الحركة التكتيكية والتحول الميداني', en: 'Tactical Maneuver', icon: '🧭', short: 'مسار الالتفاف أو الصد أو الهجوم وفق المرحلة الزمنية.', desc: 'تُظهر الأسهم التكتيكية كيف جرت المناورة في اللحظة الحاسمة لكل غزوة.', examNote: 'مخالفة الرماة لأمر النبي ﷺ بالنزول من جبل الرماة في غزوة أحد كانت سبب التحول المفاجئ.', hint: 'أسهم الحركة والمناورة داخل الميدان.' },
        { id: 'battle_outcome', name: 'النتيجة والدروس التاريخية', en: 'Outcome & Lessons', icon: '📜', short: 'خلاصة المعركة وأثرها في بناء الدولة الإسلامية.', desc: 'لكل غزوة نتائج عسكرية وسياسية وتربوية غيّرت موازين القوى في شبه الجزيرة العربية.', examNote: 'سُمّيت غزوة بدر بيوم الفرقان لأن الله فرّق فيها بين الحق والباطل.', hint: 'بطاقة النتيجة والدرس التاريخي في أسفل المخطط.' }
      ],
      battleDetails: {
        badr: {
          title: 'غزوة بدر الكبرى (17 رمضان 2 هـ / 624 م) — يوم الفرقان',
          muslim_army: { name: 'جيش المسلمين (313 مقاتلاً)', desc: 'قاد النبي ﷺ 313 من المهاجرين والأنصار، ونظّمهم في صفوف متراصة ورفع روحهم المعنوية.', examNote: 'أُخذ بمشورة الحباب بن المنذر للنزول عند أقرب بئر إلى العدو.' },
          quraish_army: { name: 'جيش قريش (نحو 1000 مقاتل)', desc: 'أصرت قريش على القتال بعد نجاة قافلتها لتأكيد هيبتها فواجهت جيش المسلمين عند بدر.', examNote: 'عدد المشركين كان قرابة ثلاثة أضعاف عدد المسلمين.' },
          key_terrain: { name: 'آبار بدر (السيطرة على المياه)', desc: 'بمقترح الحباب بن المنذر، عسكر المسلمون عند أدنى بئر من ماء بدر وبنوا حوضاً للشرب وغوّروا الآبار الأخرى.', examNote: 'السيطرة على مورد الماء منحت المسلمين تفوقاً معنوياً وتكتيكياً.' },
          tactical_move: { name: 'القتال المنظم والمبارزة ثم الهجوم', desc: 'بعد المبارزة الأولى ثبت المسلمون في صفوفهم ثم شنّوا الهجوم الموحّد الذي أربك صفوف قريش.', examNote: 'أطلق القرآن الكريم على بدر اسم (يوم الفرقان).' },
          battle_outcome: { name: 'انتصار حاسم للمسلمين في يوم الفرقان', desc: 'انتصر المسلمون انتصاراً باهراً وقُتل كبار قادة قريش وأُسر نحو سبعين منهم، فعظم شأن الدولة الإسلامية.', examNote: 'أسس النبي ﷺ مبدأ فداء الأسرى بتعليم عشرة من أبناء المسلمين القراءة والكتابة.' }
        },
        uhud: {
          title: 'غزوة أحد (3 هـ / 624 م) — جبل أحد وجبل الرماة',
          muslim_army: { name: 'جيش المسلمين (~700 مقاتل و50 رامياً)', desc: 'وزّع النبي ﷺ الجيش عند سفح جبل أحد وجعل ظهورهم إلى الجبل، وأقام 50 رامياً على تل جبل الرماة.', examNote: 'أمر النبي ﷺ الرماة ألا يبرحوا أماكنهم في حالتي النصر أو الهزيمة.' },
          quraish_army: { name: 'جيش قريش وحلفاؤها (3000 مقاتل)', desc: 'جاءت قريش للثأر من هزيمة بدر بقيادة أبي سفيان، مع كتيبة فرسان يقودها خالد بن الوليد.', examNote: 'التف خالد بن الوليد بفرسانه خلف جبل الرماة بعد نزول أغلب الرماة.' },
          key_terrain: { name: 'جبل أحد وجبل الرماة', desc: 'شكّل جبل أحد درعاً طبيعياً خلف المسلمين، وجبل الرماة نقطة مرتفعة تمنع التفاف فرسان العدو.', examNote: 'تقع ساحة المعركة شمال غرب المدينة المنورة.' },
          tactical_move: { name: 'نزول الرماة والتفاف الفرسان', desc: 'تقدّم المسلمون أولاً، لكن نزول الرماة لجمع الغنائم فتح الثغرة فالتف فرسان قريش من خلف الجبل.', examNote: 'الدرس التربوي الأعظم: وجوب طاعة القيادة العسكرية وعدم الانشغال بالمغانم.' },
          battle_outcome: { name: 'درس في الطاعة والثبات بعد التمحيص', desc: 'استشهد سبعون من الصحابة ومنهم حمزة بن عبد المطلب، وأثبت المسلمون ثباتهم حول النبي ﷺ.', examNote: 'تعلّم المسلمون أن النصر مقترن بالانضباط والطاعة.' }
        },
        khandaq: {
          title: 'غزوة الخندق / الأحزاب (5 هـ / 627 م) — الدفاع الاستراتيجي',
          muslim_army: { name: 'جيش المسلمين (نحو 3000 مقاتل)', desc: 'رابط المسلمون خلف الخندق شمال المدينة المنورة للدفاع عن عاصمة الدولة الإسلامية.', examNote: 'شارك النبي ﷺ بنفسه في حفر الخندق مع الصحابة.' },
          quraish_army: { name: 'تحالف الأحزاب (10,000 مقاتل)', desc: 'اجتمعت قريش وغطفان وحلفاؤها لحصار المدينة والقضاء على الدعوة، لكنهم فوجئوا بالخندق.', examNote: 'استمر الحصار قرابة شهر دون قدرة الأحزاب على اقتحام المدينة.' },
          key_terrain: { name: 'الخندق والحرّتان وجبل سلع', desc: 'كانت المدينة محصنة طبيعياً بالحرتين البركانيتين شرقاً وغرباً وبالبنيان جنوباً، فحُفر الخندق في الجبهة الشمالية المكشوفة.', examNote: 'صاحب فكرة حفر الخندق هو الصحابي سلمان الفارسي (رض).' },
          tactical_move: { name: 'الدفاع عبر الخندق وتفكيك التحالف', desc: 'أعاق الخندق خيول الأحزاب ومنع الاقتحام، ثم أرسل الله ريحاً باردة فرّقت شملهم وشتّت خيامهم.', examNote: 'لم تعرف العرب أسلوب الخنادق في حروبها قبل هذه الغزوة.' },
          battle_outcome: { name: 'انسحاب الأحزاب وانتقال المسلمين للمبادرة', desc: 'انتهت الغزوة بانسحاب قريش وحلفائها خائبين، وقال النبي ﷺ: الآن نغزوهم ولا يغزوننا.', examNote: 'مثّلت غزوة الخندق نقطة التحول من الدفاع إلى فتح مكة.' }
        }
      },
      findPartInfo(inst, partId) {
        const base = this.parts.find(p => p.id === partId);
        const bd = this.battleDetails[inst.state.battle] || this.battleDetails.badr;
        const custom = bd[partId];
        if (!base) return null;
        if (!custom) return base;
        return {
          ...base,
          name: custom.name || base.name,
          desc: custom.desc || base.desc,
          examNote: custom.examNote || base.examNote
        };
      },
      getStepScopeLabel(inst) {
        const names = { badr: 'غزوة بدر الكبرى (2 هـ)', uhud: 'غزوة أحد (3 هـ)', khandaq: 'غزوة الخندق (5 هـ)' };
        return names[inst.state.battle] || names.badr;
      },
      getSteps(inst) {
        const b = inst.state.battle || 'badr';
        if (b === 'uhud') {
          return [
            { title: '1. التموضع الأولي على جبل الرماة', desc: 'رتّب النبي ﷺ الجيش (~700 مقاتل) ووضع 50 رامياً على جبل الرماة لحماية ظهر المسلمين.', focusPart: 'muslim_army', state: { phase: 1 } },
            { title: '2. اللحظة الحاسمة: التفاف الفرسان', desc: 'عند نزول أغلب الرماة من الجبل ظناً أن المعركة انتهت، التفّت خيل قريش حول الجبل من الخلف.', focusPart: 'tactical_move', state: { phase: 2 } },
            { title: '3. النتيجة والدروس المستفادة في أحد', desc: 'ثبت النبي ﷺ في قلب الميدان وتعلّم المسلمون وجوب طاعة القيادة والالتزام بالتعليمات.', focusPart: 'battle_outcome', state: { phase: 3 } }
          ];
        }
        if (b === 'khandaq') {
          return [
            { title: '1. حفر الخندق شمال المدينة (مشورة سلمان)', desc: 'بمقترح سلمان الفارسي (رض)، حفر المسلمون خندقاً دفاعياً عميقاً في الجهة الشمالية المكشوفة.', focusPart: 'key_terrain', state: { phase: 1 } },
            { title: '2. فشل اقتحام الأحزاب للخندق', desc: 'توقفت خيول جيش الأحزاب (10,000 مقاتل) عاجزةً عن عبور الخندق الدفاعي واكتفت بالحصار.', focusPart: 'tactical_move', state: { phase: 2 } },
            { title: '3. تفرّق الأحزاب وانتهاء الحصار', desc: 'أرسل الله ريحاً باردة قلعت خيامهم فتفرّقت الأحزاب وبدأت مرحلة المبادرة الإسلامية.', focusPart: 'battle_outcome', state: { phase: 3 } }
          ];
        }
        return [
          { title: '1. السبق إلى آبار بدر (مشورة الحباب بن المنذر)', desc: 'عسكر المسلمون (313 مقاتلاً) أمام أقرب آبار بدر وسيطروا على مصدر المياه.', focusPart: 'key_terrain', state: { phase: 1 } },
          { title: '2. التقدم المنظم وكسر صفوف قريش', desc: 'تراصّت صفوف المسلمين وثبتت تحت قيادة النبي ﷺ رغم تفوق قريش العددي (1000 مقاتل).', focusPart: 'tactical_move', state: { phase: 2 } },
          { title: '3. نصر يوم الفرقان (17 رمضان 2 هـ)', desc: 'انتصار حاسم للمسلمين وتثبيت هيبة الدولة الإسلامية في المدينة المنورة.', focusPart: 'battle_outcome', state: { phase: 3 } }
        ];
      },
      steps: [
        { title: 'غزوة بدر الكبرى (2 هـ)', desc: 'السيطرة على آبار بدر وتراصّ الصفوف في يوم الفرقان.', focusPart: 'key_terrain' }
      ],
      initialState: (opts) => {
        const lid = Number(opts && opts.lessonId);
        const q = normAr((opts && opts.query) || '');
        let battle = 'badr';
        if (lid === 9064 || q.includes('خندق') || q.includes('احزاب') || q.includes('سلمان')) battle = 'khandaq';
        else if (q.includes('احد') || q.includes('رماه')) battle = 'uhud';
        return { battle, phase: 2 };
      },
      renderControls(inst) {
        const { battle, phase } = inst.state;
        const bd = this.battleDetails[battle] || this.battleDetails.badr;
        const phaseLabels = {
          1: 'المرحلة 1: الانتشار والتموضع الأولي',
          2: 'المرحلة 2: اللحظة الحاسمة والتحول التكتيكي',
          3: 'المرحلة 3: النتيجة والدروس المستفادة'
        };
        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">اختر الغزوة الكبرى:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${battle === 'badr' ? 'active' : ''}" data-act="setBattle" data-val="badr">⚔️ بدر الكبرى (2 هـ)</button>
                <button type="button" class="anatomy-chip-btn ${battle === 'uhud' ? 'active' : ''}" data-act="setBattle" data-val="uhud">⛰️ غزوة أحد (3 هـ)</button>
                <button type="button" class="anatomy-chip-btn ${battle === 'khandaq' ? 'active' : ''}" data-act="setBattle" data-val="khandaq">🛡️ الخندق (5 هـ)</button>
              </div>
            </div>
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">المرحلة الزمنية:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${phase === 1 ? 'active' : ''}" data-act="setPhase" data-val="1">1. التموضع</button>
                <button type="button" class="anatomy-chip-btn ${phase === 2 ? 'active' : ''}" data-act="setPhase" data-val="2">2. التحول الحاسم</button>
                <button type="button" class="anatomy-chip-btn ${phase === 3 ? 'active' : ''}" data-act="setPhase" data-val="3">3. النتيجة</button>
              </div>
            </div>
            <div class="anatomy-live-readout" style="border-color:#b45309;">
              <div><strong>${bd.title}</strong></div>
              <div class="anatomy-readout-badge" style="color:#92400e;">${phaseLabels[phase]}</div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setBattle') {
          inst.state.battle = val;
          inst.state.phase = 1;
          inst.selectedPartId = null;
          inst.stepIdx = 0;
        } else if (act === 'setPhase') {
          const p = Math.max(1, Math.min(3, Number(val) || 1));
          inst.state.phase = p;
          inst.stepIdx = p - 1;
        }
      },
      renderSvg(inst, pfx) {
        const { battle, phase } = inst.state;
        const bd = this.battleDetails[battle] || this.battleDetails.badr;

        let terrainSvg = '';
        let moveSvg = '';
        let outcomeText = 'النتيجة: انتصار المسلمين وتثبيت أركان الدولة الإسلامية';
        let muslimLabel = 'جيش المسلمين (313)';
        let quraishLabel = 'جيش قريش (1000)';

        if (battle === 'badr') {
          terrainSvg = `
            <ellipse cx="340" cy="186" rx="58" ry="30" fill="#bae6fd" stroke="#0284c7" stroke-width="2.5"/>
            <circle cx="318" cy="184" r="7" fill="#0369a1"/>
            <circle cx="362" cy="188" r="7" fill="#0369a1"/>
            <text class="anat-label" x="340" y="180" fill="#0c4a6e" font-size="11.5" font-weight="900" text-anchor="middle">آبار بدر</text>
            <text class="anat-label" x="340" y="198" fill="#0369a1" font-size="9.5" font-weight="800" text-anchor="middle">(مشورة الحباب بن المنذر)</text>
          `;
          moveSvg = phase === 1
            ? `<line x1="218" y1="186" x2="278" y2="186" stroke="#059669" stroke-width="3.5" marker-end="url(#${pfx}_arrSocG)"/><text class="anat-label" x="248" y="172" fill="#065f46" font-size="10" font-weight="800" text-anchor="middle">السبق للبئر</text>`
            : `<line x1="218" y1="186" x2="430" y2="186" stroke="#059669" stroke-width="4" marker-end="url(#${pfx}_arrSocG)"/><text class="anat-label" x="340" y="138" fill="#065f46" font-size="11" font-weight="900" text-anchor="middle">${phase === 2 ? 'تقدم موحد منظم وكسر صفوف قريش' : 'تراجع قريش وانتصار يوم الفرقان'}</text>`;
          outcomeText = 'يوم الفرقان (17 رمضان 2 هـ): نصر حاسم للمسلمين وأسر 70 من قريش';
        } else if (battle === 'uhud') {
          muslimLabel = 'جيش المسلمين (~700)';
          quraishLabel = 'قريش وحلفاؤها (3000)';
          terrainSvg = `
            <polygon points="95,94 148,66 206,94" fill="#d6d3d1" stroke="#57534e" stroke-width="2"/>
            <text class="anat-label" x="150" y="88" fill="#292524" font-size="10.5" font-weight="900" text-anchor="middle">جبل أحد</text>
            <polygon points="274,262 332,226 390,262" fill="#fde68a" stroke="#b45309" stroke-width="2.5"/>
            <text class="anat-label" x="332" y="253" fill="#78350f" font-size="10.5" font-weight="900" text-anchor="middle">جبل الرماة (50 رامياً)</text>
          `;
          if (phase === 1) {
            moveSvg = `<line x1="220" y1="176" x2="365" y2="176" stroke="#059669" stroke-width="3.5" marker-end="url(#${pfx}_arrSocG)"/><text class="anat-label" x="332" y="162" fill="#065f46" font-size="10.5" font-weight="800" text-anchor="middle">تقدم المسلمين وحماية الرماة للظهر</text>`;
          } else {
            moveSvg = `<path d="M 480 226 Q 368 296 232 210" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-dasharray="5 3" marker-end="url(#${pfx}_arrSocR)"/><text class="anat-label" x="355" y="286" fill="#991b1b" font-size="10.5" font-weight="900" text-anchor="middle">التفاف الفرسان بعد نزول الرماة</text>`;
          }
          outcomeText = 'درس أحد (3 هـ): وجوب طاعة القيادة والثبات حول النبي ﷺ في الشدائد';
        } else {
          muslimLabel = 'المدافعون (3000)';
          quraishLabel = 'الأحزاب (10,000)';
          terrainSvg = `
            <rect x="314" y="96" width="50" height="176" rx="8" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="6 3"/>
            <text class="anat-label" x="339" y="188" fill="#1e3a8a" font-size="11.5" font-weight="900" text-anchor="middle" transform="rotate(-90,339,188)">الخندق الدفاعي (سلمان الفارسي)</text>
          `;
          moveSvg = phase === 1
            ? `<line x1="468" y1="184" x2="380" y2="184" stroke="#dc2626" stroke-width="3.5" marker-end="url(#${pfx}_arrSocR)"/><text class="anat-label" x="424" y="166" fill="#991b1b" font-size="10" font-weight="800" text-anchor="middle">تقدم الأحزاب</text>`
            : `<path d="M 382 146 Q 430 120 470 142" fill="none" stroke="#dc2626" stroke-width="3" stroke-dasharray="4 3" marker-end="url(#${pfx}_arrSocR)"/><text class="anat-label" x="430" y="114" fill="#1e40af" font-size="10.5" font-weight="900" text-anchor="middle">${phase === 2 ? 'عجز الخيل عن العبور' : 'ريح باردة وتفرق الأحزاب'}</text>`;
          outcomeText = 'غزوة الخندق (5 هـ): فشل الحصار وانسحاب الأحزاب وبداية مرحلة المبادرة';
        }

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <defs>
              <marker id="${pfx}_arrSocG" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669"/>
              </marker>
              <marker id="${pfx}_arrSocR" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/>
              </marker>
            </defs>
            <rect width="680" height="390" rx="10" fill="#fffbeb"/>
            <rect x="20" y="12" width="640" height="36" rx="8" fill="#b45309"/>
            <text x="340" y="35" fill="#ffffff" font-size="13" font-weight="800" text-anchor="middle">${escHtml(bd.title)}</text>

            <!-- Battlefield Arena -->
            <rect x="36" y="60" width="608" height="236" rx="12" fill="#fefce8" stroke="#fde68a" stroke-width="2"/>

            <!-- Muslim Army -->
            <g data-anatomy-part="muslim_army" class="anat-hotspot" tabindex="0" role="button" aria-label="جيش المسلمين">
              <rect x="54" y="128" width="164" height="106" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>
              <text x="136" y="166" font-size="24" text-anchor="middle">🕌</text>
              <text class="anat-label" x="136" y="196" fill="#166534" font-size="12" font-weight="900" text-anchor="middle">${muslimLabel}</text>
              <text class="anat-label" x="136" y="216" fill="#15803d" font-size="10" font-weight="700" text-anchor="middle">قيادة النبي ﷺ</text>
            </g>

            <!-- Key Terrain -->
            <g data-anatomy-part="key_terrain" class="anat-hotspot" tabindex="0" role="button" aria-label="التضاريس الحاسمة">
              ${terrainSvg}
            </g>

            <!-- Quraish Army -->
            <g data-anatomy-part="quraish_army" class="anat-hotspot" tabindex="0" role="button" aria-label="جيش قريش والأحزاب">
              <rect x="462" y="128" width="164" height="106" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>
              <text x="544" y="166" font-size="24" text-anchor="middle">🛡️</text>
              <text class="anat-label" x="544" y="196" fill="#991b1b" font-size="12" font-weight="900" text-anchor="middle">${quraishLabel}</text>
              <text class="anat-label" x="544" y="216" fill="#b91c1c" font-size="10" font-weight="700" text-anchor="middle">القوة المهاجمة</text>
            </g>

            <!-- Tactical Maneuver -->
            <g data-anatomy-part="tactical_move" class="anat-hotspot" tabindex="0" role="button" aria-label="الحركة التكتيكية">
              <rect x="234" y="96" width="212" height="48" rx="8" fill="rgba(255,255,255,0.72)" stroke="#f59e0b" stroke-dasharray="4 3"/>
              ${moveSvg}
            </g>

            <!-- Outcome Banner -->
            <g data-anatomy-part="battle_outcome" class="anat-hotspot" tabindex="0" role="button" aria-label="نتيجة الغزوة ودروسها">
              <rect x="36" y="310" width="608" height="62" rx="10" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
              <text class="anat-label" x="340" y="336" fill="#92400e" font-size="12.5" font-weight="900" text-anchor="middle">${outcomeText}</text>
              <text x="340" y="358" fill="#475569" font-size="11" font-weight="700" text-anchor="middle">انقر على أي قوة أو تضاريس في الميدان لمعرفة الدور التكتيكي والأسئلة الامتحانية</text>
            </g>
          </svg>
        `;
      }
    },

    // =====================================================================
    // 12. التربية الإسلامية: تشريح أحكام التلاوة (المد العارض) ومنظومة الصلاة والصوم
    // =====================================================================
    {
      id: 'anatomy_islamic_tajweed_worship',
      currId: 6,
      subjectKey: 'islamic',
      subjectLabel: 'التربية الإسلامية',
      icon: '🕌',
      accent: '#047857',
      lessonIds: [6001, 6014, 6044],
      title: 'مختبر تشريح أحكام التلاوة (المد العارض) ومنظومة الصلاة والصوم',
      subtitle: 'فكّك شروط المد العارض للسكون وقارن أزمنة المد (2 / 4 / 6 حركات) واستكشف أركان الصلاة ومبطلات الصوم',
      keywords: [
        'المد العارض للسكون', 'المد العارض', 'مد اللين', 'احكام التلاوة', 'أحكام التلاوة',
        'حركتان', 'اربع حركات', 'ست حركات', 'علامات الوقف', 'اركان الصلاة', 'أركان الصلاة',
        'مبطلات الصلاة', 'الصلاة', 'مبطلات الصوم', 'مفسدات الصوم', 'الصوم', 'الأعذار المبيحة'
      ],
      tajweedWords: {
        alameen: { id: 'alameen', full: 'الْعَالَمِينَ', prefix: 'الْعَالَـ', prev: 'مِـ', madd: 'يـ', last: 'نَ ⇠ نْ', prevTitle: 'ميم مكسورة (ـِ)', maddChar: 'الياء الساكنة', verse: '﴿الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ﴾' },
        khalidoon: { id: 'khalidoon', full: 'خَالِدُونَ', prefix: 'خَالِـ', prev: 'دُ', madd: 'و', last: 'نَ ⇠ نْ', prevTitle: 'دال مضمومة (ـُ)', maddChar: 'الواو الساكنة', verse: '﴿وَكُلٌّ فِيهَا خَالِدُونَ﴾ (الأنبياء: 99)' },
        amthal: { id: 'amthal', full: 'الْأَمْثَالَ', prefix: 'الْأَمْـ', prev: 'ثَـ', madd: 'ا', last: 'لَ ⇠ لْ', prevTitle: 'ثاء مفتوحة (ـَ)', maddChar: 'الألف الساكنة', verse: '﴿يَضْرِبُ اللَّهُ الْأَمْثَالَ﴾ (الرعد: 17)' },
        rahim: { id: 'rahim', full: 'الرَّحِيمِ', prefix: 'الرَّ', prev: 'حِـ', madd: 'يـ', last: 'مِ ⇠ مْ', prevTitle: 'حاء مكسورة (ـِ)', maddChar: 'الياء الساكنة', verse: '﴿الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ﴾' }
      },
      parts: [
        { id: 'prev_vowel', name: 'الحرف الممدود وحركته المجانسة', en: 'Preceding Vowelized Letter', icon: '🔤', short: 'الحرف الذي يسبق حرف المد مباشرة وتجانس حركته حرف المد.', desc: 'يشترط في حروف المد أن يسبق الألفَ فتحٌ، والواوَ ضمٌ، والياءَ كسرٌ؛ فالحرف السابق هنا هو الممدود.', examNote: 'إذا فُتح ما قبل الواو أو الياء الساكنتين (مثل: قُرَيْشٍ، خَوْفٍ) سُمّي مدّاً باللين عند الوقف.', hint: 'البطاقة الخضراء السابقة لحرف المد مباشرة.' },
        { id: 'madd_letter', name: 'حرف المد (الألف، الواو، الياء)', en: 'Madd Letter (ا / و / ي)', icon: '〰️', short: 'أحد حروف المد الثلاثة (ا، و، ي) الساكنة المجانس لما قبلها.', desc: 'يمتد الصوت بحرف المد بمقدار 4 حركات عند الوقف على الحرف الأخير الذي يليه، وبمقدار حركتين فقط عند الوصل.', examNote: 'حروف المد الثلاثة هي: الألف الساكنة المفتوح ما قبلها، والواو الساكنة المضموم ما قبلها، والياء الساكنة المكسور ما قبلها.', hint: 'البطاقة الوسطى الذهبية لحرف المد.' },
        { id: 'last_letter', name: 'الحرف الأخير (السكون العارض)', en: 'Final Consonant (Temporary Sukoon)', icon: '🛑', short: 'الحرف الأخير الذي يلي حرف المد ويسكن عرضاً بسبب الوقف.', desc: 'في الأصل يكون هذا الحرف متحركاً (بالفتح أو الضم أو الكسر)، وعند الوقف عليه بالسكون العارض يتحقق شرط المد العارض للسكون.', examNote: 'سبب التسمية: لأن سكون الحرف الأخير عارضٌ بسبب الوقف لا أصلي، ويزول بالوصل.', hint: 'البطاقة اليسرى ذات علامة السكون العارض عند الوقف.' },
        { id: 'duration_meter', name: 'مقياس زمن المد (2 / 4 / 6 حركات)', en: 'Duration Meter (2 / 4 / 6 Beats)', icon: '⏱️', short: 'الفرق الزمني بين المد الطبيعي (حركتان) والمد العارض (4 حركات وسطاً، أو 2 أو 6).', desc: 'عند الوصل يُمد حركتين فقط (مد طبيعي). وعند الوقف يُمد في المنهج المعتمد بمقدار أربع حركات توسطاً (ويجوز فيه القصر حركتان والإشباع ست حركات).', examNote: 'مثال الكتاب ص 4: في «الرحمنِ الرحيمِ مالكِ يومِ الدين» إذا وصلت «الرحيمِ» فمد طبيعي (2)، وإذا وقفت عندها فمد عارض للسكون (4).', hint: 'شريط النبضات الزمنية الأخضر/الذهبي في أسفل الرسم.' },
        { id: 'waqf_rule', name: 'حكم القراءة وعلامات الوقف', en: 'Stopping vs Continuing Rule', icon: '📖', short: 'الربط بين علامات الوقف في المصحف وتحقق المد العارض.', desc: 'تُطبق أحكام المد العارض عند التوقف عند رؤوس الآيات أو عند علامات الوقف (مـ الوقف اللازم، قلى الوقف أولى، ج جواز الوقف).', examNote: 'علامة (لا) تفيد النهي عن الوقف، وعلامة (صلى) تفيد أن الوصل أولى مع جواز الوقف.', hint: 'بطاقة الخلاصة الشرعية في أسفل المختبر.' }
      ],
      prayerData: {
        pillars: [
          { id: 'pr_1', name: '1. النية وتكبيرة الإحرام', icon: '🤲', short: 'القصد القلبي للطاعة ثم قول «الله أكبر» للدخول في الصلاة.', desc: 'النية محلها القلب وهي شرط قبول العبادة، وتكبيرة الإحرام هي أول ركن فعلي قولي يفتتح به المصلي صلاته.', examNote: 'من مبطلات الصلاة: ترك ركن من أركانها عمداً دون عذر.' },
          { id: 'pr_2', name: '2. القيام وقراءة الفاتحة', icon: '📖', short: 'الوقوف معتدلاً وقراءة سورة الفاتحة وسورة قصيرة في الأوليين.', desc: 'القيام مع القدرة ركن في الفريضة، وقراءة الفاتحة في الركعتين الأوليين واجبة لصحة الصلاة.', examNote: 'في الركعة الثانية يُستحب القنوت قبل الركوع بدعاء قرآني مثل ﴿ربنا آتنا في الدنيا حسنة...﴾.' },
          { id: 'pr_3', name: '3. الركوع والاعتدال منه', icon: '🙇', short: 'الانحناء حتى تصل الكفان إلى الركبتين مع الذكر والطمأنينة.', desc: 'الركوع ركن أساسي يسبح فيه المصلي (سبحان ربي العظيم وبحمده)، ثم يرفع معتدلاً مطمئناً.', examNote: 'الطُمأنينة (استقرار البدن لحظة في كل ركن) واجبة في الركوع والسجود.' },
          { id: 'pr_4', name: '4. السجود على الأعضاء السبعة', icon: '🕌', short: 'السجود مرتين في كل ركعة على الجبهة والكفين والركبتين وأطراف القدمين.', desc: 'أقرب ما يكون العبد من ربه وهو ساجد، ويجب استقرار الجبهة والسبعة أعضاء على الأرض.', examNote: 'تكبيرتان وسجدتان في كل ركعة مع الذكر: سبحان ربي الأعلى وبحمده.' },
          { id: 'pr_5', name: '5. التشهد والتسليم', icon: '🕊️', short: 'الجلوس للتشهد الأخير والصلاة على النبي ﷺ ثم التسليم للخروج من الصلاة.', desc: 'يُختم بالتشهد والتسليم «السلام عليكم ورحمة الله وبركاته»، وبه تكتمل أركان الصلاة.', examNote: 'الصلاة عمود الدين؛ إن قُبلت قُبل ما سواها وإن رُدت رُد ما سواها (الحديث ص16).' }
        ],
        invalidators: [
          { id: 'pr_1', name: '1. ترك ركن أو شرط عمداً', icon: '⚠️', short: 'الإخلال بأحد أركان الصلاة أو شروطها كالوضوء أو استقبال القبلة عمداً.', desc: 'من ترك ركناً كالركوع أو السجود أو شرطاً كالطهارة عمداً ومن دون عذر بطلت صلاته.', examNote: 'سؤال مهم للامتحان: اذكر 5 من مبطلات الصلاة (ص17).' },
          { id: 'pr_2', name: '2. الأكل والشرب عمداً', icon: '🚫', short: 'تناول أي طعام أو شراب عمداً أثناء أداء الصلاة.', desc: 'ينافي الخشوع وهيئة الصلاة، فيبطلها فوراً إذا وقع عمداً.', examNote: 'من مبطلات الصلاة المشتركة مع مبطلات الصوم.' },
          { id: 'pr_3', name: '3. الكلام عمداً', icon: '🗣️', short: 'التلفظ بكلام الناس غير الأذكار والأدعية المشروعة عمداً.', desc: 'الصلاة مناجاة لله تعالى، فلا يجوز فيها مخاطبة البشر أو الكلام المتعمد.', examNote: 'الكلام عمداً يبطل الصلاة حتى لو كان كلمة واحدة مفهمة.' },
          { id: 'pr_4', name: '4. الالتفات بكامل البدن', icon: '↩️', short: 'الاستدارة بالبدن عن جهة القبلة أثناء الصلاة عمداً.', desc: 'استقبال القبلة شرط في الصلاة؛ فإذا التفت المصلي ببدنه كله انحرف عن القبلة وبطلت صلاته.', examNote: 'أما الالتفات بالرأس فقط بغير عذر فمكروه وقد يُنقص أجر الصلاة.' },
          { id: 'pr_5', name: '5. الضحك في الصلاة', icon: '🔇', short: 'القهقهة أو الضحك بصوت أثناء الصلاة.', desc: 'الضحك ينافي وقار الصلاة وخشوعها فيبطلها، بخلاف التبسم الخفيف.', examNote: 'التقرب إلى الله في الصلاة يتطلب الوقار والسكينة.' }
        ]
      },
      fastingData: {
        invalidators: [
          { id: 'fs_1', name: '1. تعمد الأكل والشرب', icon: '🍽️', short: 'إدخال الطعام أو الشراب إلى الجوف عمداً في نهار رمضان.', desc: 'يفسد الصوم ويوجب القضاء والكفارة إذا كان متعمداً، أما الناسي فلا يبطل صومه ويتمه.', examNote: 'من أكل أو شرب ناسياً فليُتمّ صومه فإنما أطعمه الله وسقاه.' },
          { id: 'fs_2', name: '2. تعمد الكذب على الله ورسوله', icon: '📜', short: 'نسبة قول أو حكم كذباً إلى الله تعالى أو رسوله ﷺ أو الأئمة.', desc: 'من مفسدات الصوم المعنوية الخطيرة الواردة في المنهج المعتمد.', examNote: 'الصوم ليس ترك الطعام فحسب، بل صيانة اللسان عن الكذب والزور.' },
          { id: 'fs_3', name: '3. تعمد القيء', icon: '🤢', short: 'إخراج ما في المعدة عمداً في نهار الصوم.', desc: 'يُبطل الصوم إذا استدعاه الصائم عمداً، أما من ذرعه القيء غصباً عنه فلا يبطل صومه.', examNote: 'ميّز في الامتحان بين المتعمّد والمغلوب غير المتعمد.' },
          { id: 'fs_4', name: '4. وصول الدخان والغبار الغليظ', icon: '💨', short: 'تعمد استنشاق الدخان أو الغبار الكثيف حتى يصل إلى الحلق والجوف.', desc: 'يمثل كل ما يُدخل جرماً أو مادة كثيفة إلى الجوف عبر الحلق عمداً.', examNote: 'بخلاف الغبار الخفيف الذي لا يمكن التحرز منه في الطريق.' },
          { id: 'fs_5', name: '5. البقاء على الجنابة عمداً', icon: '🚿', short: 'تعمد البقاء دون غسل إلى طلوع الفجر في شهر رمضان.', desc: 'يجب الاغتسال قبل طلوع الفجر الصادق للدخول في الصوم على طهارة.', examNote: 'الصوم إمساك بنية عن المفطرات من طلوع الفجر الصادق إلى غروب الشمس.' }
        ],
        excuses: [
          { id: 'fs_1', name: '1. المرض والشيخوخة', icon: '🩺', short: 'المريض الذي يتضرر بالصوم وكبير السن العاجز عنه.', desc: 'رخّص الله للمريض أن يفطر ويقضي بعد شفائه، وللشيخ الكبير العاجز الفدية.', examNote: 'قال تعالى: ﴿فَمَن كَانَ مِنكُم مَّرِيضًا أَوْ عَلَىٰ سَفَرٍ فَعِدَّةٌ مِّنْ أَيَّامٍ أُخَرَ﴾.' },
          { id: 'fs_2', name: '2. السفر الشرعي', icon: '✈️', short: 'المسافر مسافة القصر الشرعية تيسيراً ورفعاً للمشقة.', desc: 'يُباح للمسافر الإفطار ثم يقضي ما فاته من أيام بعد شهر رمضان.', examNote: 'تُشترط مسافة السفر المعتبرة شرعاً ومغادرة حد الترخص.' },
          { id: 'fs_3', name: '3. الحامل والمرضع الخائفتان', icon: '🤱', short: 'إذا خافت المرأة الحامل أو المرضع على نفسها أو على جنينها/رضيعها.', desc: 'يُباح لها الإفطار رعايةً لصحتها وصحة الطفل مع القضاء والفدية وفق الحكم.', examNote: 'دليل على يسر الشريعة الإسلامية ومراعاة الأحوال الإنسانية.' },
          { id: 'fs_4', name: '4. العطش الشديد المُهلك', icon: '💧', short: 'من غلبه عطش شديد خاف معه على نفسه الهلاك أو الضرر البالغ.', desc: 'يشرب بقدر الضرورة للحفاظ على حياته ثم يقضي ذلك اليوم لاحقاً.', examNote: 'حفظ النفس مقصد شرعي عظيم مقدم عند الضرورة.' },
          { id: 'fs_5', name: '5. الصغر (غير البالغ)', icon: '🧒', short: 'الصغير قبل بلوغ سن التكليف الشرعي.', desc: 'لا يجب الصوم على غير البالغ، لكن يُعوّد عليه تدريجياً متى ما أطاق.', examNote: 'أركان الإسلام الخمسة: الشهادتان، الصلاة، الزكاة، الصوم، الحج.' }
        ]
      },
      getQuizParts(inst) {
        const sub = inst.state.subTab || 'tajweed';
        if (sub === 'prayer') return this.prayerData[inst.state.prayerView || 'pillars'];
        if (sub === 'fasting') return this.fastingData[inst.state.fastingView || 'invalidators'];
        return this.parts;
      },
      findPartInfo(inst, partId) {
        const sub = inst.state.subTab || 'tajweed';
        if (sub === 'prayer') return this.prayerData[inst.state.prayerView || 'pillars'].find(p => p.id === partId) || null;
        if (sub === 'fasting') return this.fastingData[inst.state.fastingView || 'invalidators'].find(p => p.id === partId) || null;
        return this.parts.find(p => p.id === partId) || null;
      },
      getStepScopeLabel(inst) {
        const st = inst.state;
        const sub = st.subTab || 'tajweed';
        if (sub === 'prayer') return st.prayerView === 'invalidators' ? 'مبطلات الصلاة' : 'أركان الصلاة';
        if (sub === 'fasting') return st.fastingView === 'excuses' ? 'الأعذار المبيحة للإفطار' : 'مبطلات الصوم';
        const wObj = this.tajweedWords[st.wordId] || this.tajweedWords.alameen;
        return `التلاوة: ${wObj.full}`;
      },
      getSteps(inst) {
        const st = inst.state;
        const sub = st.subTab || 'tajweed';
        if (sub === 'prayer') {
          const list = this.prayerData[st.prayerView || 'pillars'];
          return list.map(item => ({
            title: item.name,
            desc: `${item.desc} (${item.examNote})`,
            focusPart: item.id
          }));
        }
        if (sub === 'fasting') {
          const list = this.fastingData[st.fastingView || 'invalidators'];
          return list.map(item => ({
            title: item.name,
            desc: `${item.desc} (${item.examNote})`,
            focusPart: item.id
          }));
        }
        const wObj = this.tajweedWords[st.wordId] || this.tajweedWords.alameen;
        const isStop = st.stopMode !== 'continue';
        const beats = isStop ? (Number(st.beats) || 4) : 2;
        return [
          { title: `1. الحرف الممدود في «${wObj.full}»`, desc: `${wObj.prevTitle} (${wObj.prev}) تسبق حرف المد وتجانس حركته.`, focusPart: 'prev_vowel' },
          { title: `2. حرف المد (${wObj.maddChar})`, desc: `يمتد الصوت بحرف المد (${wObj.madd}) تبعاً لحالة الوقف أو الوصل في القراءة.`, focusPart: 'madd_letter' },
          { title: `3. الحرف الأخير (${isStop ? 'سكون عارض بالوقف' : 'متحرك عند الوصل'})`, desc: isStop ? 'عند الوقف يسكن الحرف الأخير سكوناً عارضاً فيتحقق شرط المد العارض للسكون.' : 'عند الوصل يتحرك الحرف الأخير ويزول السكون العارض فيرجع المد طبيعياً.', focusPart: 'last_letter' },
          { title: `4. مقدار المد الحالي (${beats} حركات)`, desc: isStop ? `عند الوقف يُمد بمقدار ${beats} حركات (والتوسط 4 حركات هو المعتمد في المنهج).` : 'عند الوصل يُمد حركتين فقط كمد طبيعي.', focusPart: 'duration_meter' }
        ];
      },
      steps: [
        { title: 'المد العارض للسكون عند الوقف', desc: 'عند الوقف على الكلمة يسكن الحرف الأخير عارضاً فيُمد حرف المد 4 حركات.', focusPart: 'madd_letter' }
      ],
      initialState: (opts) => {
        const lid = Number(opts && opts.lessonId);
        const q = normAr((opts && opts.query) || '');
        let subTab = 'tajweed';
        if (lid === 6014 || q.includes('صلاه') || q.includes('ركوع') || q.includes('سجود')) subTab = 'prayer';
        else if (lid === 6044 || q.includes('صوم') || q.includes('افطار') || q.includes('مفطرات')) subTab = 'fasting';
        return {
          subTab,
          wordId: 'alameen',
          stopMode: 'stop',
          beats: 4,
          prayerView: 'pillars',
          fastingView: 'invalidators'
        };
      },
      renderControls(inst) {
        const st = inst.state;
        const sub = st.subTab || 'tajweed';
        const headerTabs = `
          <div class="anatomy-ctrl-row">
            <span class="anatomy-ctrl-label">القسم:</span>
            <div class="anatomy-btn-group">
              <button type="button" class="anatomy-chip-btn ${sub === 'tajweed' ? 'active' : ''}" data-act="setSubTab" data-val="tajweed">📖 المد العارض للسكون</button>
              <button type="button" class="anatomy-chip-btn ${sub === 'prayer' ? 'active' : ''}" data-act="setSubTab" data-val="prayer">🕌 أركان ومبطلات الصلاة</button>
              <button type="button" class="anatomy-chip-btn ${sub === 'fasting' ? 'active' : ''}" data-act="setSubTab" data-val="fasting">🌙 أحكام الصوم</button>
            </div>
          </div>
        `;

        if (sub === 'tajweed') {
          const wObj = this.tajweedWords[st.wordId] || this.tajweedWords.alameen;
          const isStop = st.stopMode !== 'continue';
          const effBeats = isStop ? st.beats : 2;
          return `
            <div class="anatomy-controls-box">
              ${headerTabs}
              <div class="anatomy-ctrl-row">
                <span class="anatomy-ctrl-label">الكلمة القرآنية:</span>
                <div class="anatomy-btn-group">
                  ${Object.values(this.tajweedWords).map(w => `
                    <button type="button" class="anatomy-chip-btn ${st.wordId === w.id ? 'active' : ''}" data-act="setTajWord" data-val="${w.id}">${w.full}</button>
                  `).join('')}
                </div>
              </div>
              <div class="anatomy-ctrl-row">
                <span class="anatomy-ctrl-label">حالة القراءة وزمن المد:</span>
                <div class="anatomy-btn-group">
                  <button type="button" class="anatomy-chip-btn ${isStop ? 'active' : ''}" data-act="setStopMode" data-val="stop">🛑 عند الوقف (مد عارض)</button>
                  <button type="button" class="anatomy-chip-btn ${!isStop ? 'active' : ''}" data-act="setStopMode" data-val="continue">🔗 عند الوصل (مد طبيعي)</button>
                  ${isStop ? [2, 4, 6].map(b => `
                    <button type="button" class="anatomy-chip-btn ${st.beats === b ? 'active' : ''}" data-act="setBeats" data-val="${b}">${b} حركات${b === 4 ? ' (معتمد)' : ''}</button>
                  `).join('') : ''}
                </div>
              </div>
              ${isStop ? `
                <div class="anatomy-sliders-grid">
                  <label class="anatomy-slider-item" style="grid-column: 1 / -1;">
                    <div class="anatomy-slider-head">
                      <span data-slider-label>ضبط مقدار المد يدوياً: <strong>${effBeats} حركات</strong></span>
                    </div>
                    <input type="range" min="2" max="6" step="2" value="${effBeats}" data-slider="beats">
                  </label>
                </div>
              ` : ''}
              <div class="anatomy-live-readout" style="border-color:#047857;">
                <div><strong>${wObj.verse}</strong></div>
                <div class="anatomy-readout-badge" style="color:#065f46;">
                  الحكم: ${isStop ? `مد عارض للسكون بمقدار ${effBeats} حركات (${effBeats === 4 ? 'التوسط المعتمد بالمنهج' : (effBeats === 2 ? 'القصر' : 'الإشباع')})` : 'مد طبيعي بمقدار حركتين (لعدم الوقف وزوال السكون العارض)'}
                </div>
              </div>
            </div>
          `;
        }

        if (sub === 'prayer') {
          const pv = st.prayerView || 'pillars';
          return `
            <div class="anatomy-controls-box">
              ${headerTabs}
              <div class="anatomy-ctrl-row">
                <span class="anatomy-ctrl-label">الوضع:</span>
                <div class="anatomy-btn-group">
                  <button type="button" class="anatomy-chip-btn ${pv === 'pillars' ? 'active' : ''}" data-act="setPrayerView" data-val="pillars">🕌 أركان الصلاة الأساسية (5)</button>
                  <button type="button" class="anatomy-chip-btn ${pv === 'invalidators' ? 'active' : ''}" data-act="setPrayerView" data-val="invalidators">⚠️ مبطلات الصلاة (5)</button>
                </div>
              </div>
            </div>
          `;
        }

        const fv = st.fastingView || 'invalidators';
        return `
          <div class="anatomy-controls-box">
            ${headerTabs}
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">الوضع:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${fv === 'invalidators' ? 'active' : ''}" data-act="setFastingView" data-val="invalidators">🚫 مفسدات ومبطلات الصوم (5)</button>
                <button type="button" class="anatomy-chip-btn ${fv === 'excuses' ? 'active' : ''}" data-act="setFastingView" data-val="excuses">🩺 الأعذار المبيحة للإفطار (5)</button>
              </div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setSubTab') {
          inst.state.subTab = val;
          inst.selectedPartId = null;
          inst.stepIdx = 0;
          if (inst.mode === 'quiz') inst.quiz = null;
        } else if (act === 'setTajWord') {
          inst.state.wordId = val;
          inst.stepIdx = 0;
        } else if (act === 'setStopMode') {
          inst.state.stopMode = val;
        } else if (act === 'setBeats' || act === 'beats') {
          const b = Number(val);
          inst.state.beats = [2, 4, 6].includes(b) ? b : 4;
        } else if (act === 'setPrayerView') {
          inst.state.prayerView = val;
          inst.selectedPartId = null;
          inst.stepIdx = 0;
          if (inst.mode === 'quiz') inst.quiz = null;
        } else if (act === 'setFastingView') {
          inst.state.fastingView = val;
          inst.selectedPartId = null;
          inst.stepIdx = 0;
          if (inst.mode === 'quiz') inst.quiz = null;
        }
      },
      renderSvg(inst, pfx) {
        const st = inst.state;
        const sub = st.subTab || 'tajweed';
        if (sub === 'prayer' || sub === 'fasting') {
          const isPrayer = sub === 'prayer';
          const list = isPrayer ? this.prayerData[st.prayerView || 'pillars'] : this.fastingData[st.fastingView || 'invalidators'];
          const isWarn = (isPrayer && st.prayerView === 'invalidators') || (!isPrayer && st.fastingView === 'invalidators');
          const title = isPrayer
            ? (st.prayerView === 'pillars' ? 'منظومة أركان الصلاة الأساسية (الترتيب والأداء)' : 'منظومة مبطلات الصلاة (صفحة 17)')
            : (st.fastingView === 'invalidators' ? 'منظومة مفسدات ومبطلات الصوم (صفحة 88)' : 'الأعذار الشرعية المبيحة للإفطار (صفحة 88)');
          const accentFill = isWarn ? '#dc2626' : '#047857';
          const cardBg = isWarn ? '#fef2f2' : '#ecfdf5';

          // 5 interactive cards arranged cleanly in 2 rows (3 top RTL, 2 bottom centered)
          const coords = [
            { x: 454, y: 74, w: 190, h: 112 },
            { x: 245, y: 74, w: 190, h: 112 },
            { x: 36, y: 74, w: 190, h: 112 },
            { x: 350, y: 210, w: 230, h: 112 },
            { x: 100, y: 210, w: 230, h: 112 }
          ];
          return `
            <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
              <rect width="680" height="390" rx="10" fill="#f0fdf4"/>
              <rect x="20" y="12" width="640" height="36" rx="8" fill="${accentFill}"/>
              <text x="340" y="35" fill="#ffffff" font-size="13.5" font-weight="800" text-anchor="middle">${title}</text>
              ${list.map((item, idx) => {
                const c = coords[idx];
                return `
                  <g data-anatomy-part="${item.id}" class="anat-hotspot" tabindex="0" role="button" aria-label="${escAttr(item.name)}">
                    <rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="12" fill="#ffffff" stroke="${accentFill}" stroke-width="2.5"/>
                    <rect x="${c.x}" y="${c.y}" width="${c.w}" height="30" rx="12" fill="${cardBg}"/>
                    <text x="${c.x + c.w / 2}" y="${c.y + 58}" font-size="22" text-anchor="middle">${item.icon}</text>
                    <text class="anat-label" x="${c.x + c.w / 2}" y="${c.y + 20}" fill="${accentFill}" font-size="11" font-weight="900" text-anchor="middle">${escHtml(item.name)}</text>
                    <text class="anat-label" x="${c.x + c.w / 2}" y="${c.y + 92}" fill="#334155" font-size="10" font-weight="700" text-anchor="middle">${escHtml(item.short.slice(0, 38))}${item.short.length > 38 ? '...' : ''}</text>
                  </g>
                `;
              }).join('')}
              <rect x="36" y="336" width="608" height="38" rx="8" fill="#ffffff" stroke="${accentFill}" stroke-width="1.5"/>
              <text x="340" y="360" fill="#0f172a" font-size="11.5" font-weight="800" text-anchor="middle">انقر على أي بطاقة لعرض الحكم الشرعي التفصيلي والملاحظة الامتحانية (أو اختبر نفسك!)</text>
            </svg>
          `;
        }

        // Tajweed SVG
        const wObj = this.tajweedWords[st.wordId] || this.tajweedWords.alameen;
        const isStop = st.stopMode !== 'continue';
        const effBeats = isStop ? st.beats : 2;
        const meterW = Math.round((effBeats / 6) * 440);
        const meterColor = isStop ? (effBeats === 4 ? '#059669' : (effBeats === 6 ? '#0284c7' : '#d97706')) : '#64748b';

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <rect width="680" height="390" rx="10" fill="#f0fdf4"/>
            <rect x="20" y="12" width="640" height="36" rx="8" fill="#047857"/>
            <text x="340" y="35" fill="#ffffff" font-size="13.5" font-weight="800" text-anchor="middle">تشريح المد العارض للسكون: ${wObj.full} (${isStop ? 'عند الوقف' : 'عند الوصل'})</text>

            <!-- Prefix Context Box (rightmost in RTL word flow) -->
            <rect x="526" y="76" width="118" height="106" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" pointer-events="none"/>
            <text x="585" y="102" fill="#64748b" font-size="10.5" font-weight="800" text-anchor="middle">بداية الكلمة</text>
            <text x="585" y="146" fill="#334155" font-size="24" font-weight="900" text-anchor="middle">${wObj.prefix}</text>

            <!-- Preceding Vowelized Letter -->
            <g data-anatomy-part="prev_vowel" class="anat-hotspot" tabindex="0" role="button" aria-label="الحرف الممدود وحركته">
              <rect x="366" y="76" width="144" height="106" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>
              <text class="anat-label" x="438" y="100" fill="#166534" font-size="10.5" font-weight="800" text-anchor="middle">1. الحرف الممدود</text>
              <text x="438" y="144" fill="#064e3b" font-size="28" font-weight="900" text-anchor="middle">${wObj.prev}</text>
              <text class="anat-label" x="438" y="170" fill="#15803d" font-size="10" font-weight="800" text-anchor="middle">${wObj.prevTitle}</text>
            </g>

            <!-- Madd Letter -->
            <g data-anatomy-part="madd_letter" class="anat-hotspot" tabindex="0" role="button" aria-label="حرف المد">
              <rect x="206" y="76" width="144" height="106" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="3"/>
              <text class="anat-label" x="278" y="100" fill="#92400e" font-size="10.5" font-weight="900" text-anchor="middle">2. حرف المد</text>
              <text x="278" y="144" fill="#b45309" font-size="30" font-weight="900" text-anchor="middle">${wObj.madd}</text>
              <text class="anat-label" x="278" y="170" fill="#92400e" font-size="10" font-weight="800" text-anchor="middle">${wObj.maddChar}</text>
            </g>

            <!-- Final Letter (Temporary Sukoon) -->
            <g data-anatomy-part="last_letter" class="anat-hotspot" tabindex="0" role="button" aria-label="الحرف الأخير الساكن عرضاً">
              <rect x="36" y="76" width="154" height="106" rx="12" fill="${isStop ? '#fee2e2' : '#e0f2fe'}" stroke="${isStop ? '#dc2626' : '#0284c7'}" stroke-width="2.5" stroke-dasharray="${isStop ? '5 3' : 'none'}"/>
              <text class="anat-label" x="113" y="100" fill="${isStop ? '#991b1b' : '#0369a1'}" font-size="10.5" font-weight="900" text-anchor="middle">3. الحرف الأخير</text>
              <text x="113" y="144" fill="${isStop ? '#7f1d1d' : '#0c4a6e'}" font-size="22" font-weight="900" text-anchor="middle">${wObj.last}</text>
              <text class="anat-label" x="113" y="170" fill="${isStop ? '#991b1b' : '#0369a1'}" font-size="10" font-weight="800" text-anchor="middle">${isStop ? 'سكون عارض بالوقف' : 'متحرك عند الوصل'}</text>
            </g>

            <!-- Duration Meter -->
            <g data-anatomy-part="duration_meter" class="anat-hotspot" tabindex="0" role="button" aria-label="مقياس زمن المد">
              <rect x="36" y="202" width="608" height="84" rx="12" fill="#ffffff" stroke="${meterColor}" stroke-width="2"/>
              <text class="anat-label" x="340" y="226" fill="#0f172a" font-size="12.5" font-weight="900" text-anchor="middle">مقياس زمن المد: ${effBeats} حركات ${isStop ? '(مد عارض للسكون)' : '(مد طبيعي عند الوصل)'}</text>
              <rect x="120" y="238" width="440" height="18" rx="9" fill="#e2e8f0"/>
              <rect x="120" y="238" width="${meterW}" height="18" rx="9" fill="${meterColor}"/>
              ${[1, 2, 3, 4, 5, 6].map(b => {
                const bx = 120 + (b / 6) * 440 - 36;
                return `<text x="${bx}" y="274" fill="${b <= effBeats ? meterColor : '#94a3b8'}" font-size="10.5" font-weight="800" text-anchor="middle">${b}</text>`;
              }).join('')}
            </g>

            <!-- Waqf Rule Summary -->
            <g data-anatomy-part="waqf_rule" class="anat-hotspot" tabindex="0" role="button" aria-label="حكم القراءة وعلامات الوقف">
              <rect x="36" y="302" width="608" height="70" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="1.5"/>
              <text class="anat-label" x="340" y="328" fill="#065f46" font-size="12.5" font-weight="900" text-anchor="middle">${isStop ? 'الوقف يسكن الحرف الأخير عارضاً ← يُمدّ حرف المد 4 حركات (أو 2 أو 6)' : 'الوصل يُبقي حركة الحرف الأخير ← يُمدّ حرف المد حركتين فقط (مد طبيعي)'}</text>
              <text x="340" y="354" fill="#334155" font-size="11" font-weight="700" text-anchor="middle">انقر على الحرف الممدود أو حرف المد أو الحرف الأخير أو مقياس الزمن لاستكشاف التفاصيل</text>
            </g>
          </svg>
        `;
      }
    },

    // =====================================================================
    // 13. اللغة العربية (الجزء الثاني): النداء، الاستفهام، الجموع، والممنوع من الصرف
    // =====================================================================
    {
      id: 'anatomy_arabic_p2_grammar',
      currId: 5,
      subjectKey: 'arabic',
      subjectLabel: 'اللغة العربية (الجزء الثاني)',
      icon: '📜',
      accent: '#b45309',
      lessonIds: [5013, 5023, 5043, 5053, 5063, 5073, 5093],
      title: 'التشريح التفاعلي لقواعد اللغة العربية — الجزء الثاني (النداء، الاستفهام، الجموع، والممنوع من الصرف)',
      subtitle: 'فكّك جمل النداء والاستفهام وقارن المثنى والجموع والممنوع من الصرف تفاعلياً مع العلامات الإعرابية',
      keywords: [
        'اسلوب النداء', 'أسلوب النداء', 'المنادى', 'علم مفرد', 'نكرة مقصودة', 'نكرة غير مقصودة',
        'الشبيه بالمضاف', 'اسلوب الاستفهام', 'أسلوب الاستفهام', 'التصديق', 'التصور', 'ام المعادلة',
        'أم المعادلة', 'المثنى', 'الملحق بالمثنى', 'كلا وكلتا', 'جمع المذكر السالم', 'اولوا', 'أولو',
        'جمع المؤنث السالم', 'اولات', 'أولات', 'جمع التكسير', 'اوزان القلة', 'أوزان القلة',
        'الممنوع من الصرف', 'صيغة منتهى الجموع', 'يجر بالفتحة'
      ],
      topicsData: {
        nidaa: {
          tabLabel: '📣 النداء والمنادى',
          cases: {
            alam: {
              label: 'العلم المفرد (يَا زَيْدُ)',
              sentence: 'يَا زَيْدُ أَقْبِلْ',
              rule: 'المنادى العلم المفرد يُبنى على ما يُرفع به (الضم) في محل نصب.',
              cards: [
                { id: 'nidaa_tool', title: 'أداة النداء', word: 'يَا', sign: 'حرف نداء', irab: 'حرف نداء مبني على السكون لا محل له من الإعراب، يُستعمل للقريب والبعيد.', examNote: 'أحرف النداء: (يا) للقريب والبعيد، و(الهمزة، أي) للقريب، و(أيا، هيا) للبعيد.' },
                { id: 'munada_word', title: 'المنادى', word: 'زَيْدُ', sign: 'مبني على الضم', irab: 'منادى علم مفرد مبني على الضم في محل نصب لأنه غير مضاف ولا شبيه بالمضاف.', examNote: 'العلم المفرد يُبنى على الضم أو الألف (يَا زَيْدَانِ) أو الواو (يَا زَيْدُونَ) في محل نصب.' },
                { id: 'munada_type', title: 'نوع المنادى وحكمه', word: 'علم مفرد', sign: 'البناء في محل نصب', irab: 'يُبنى المنادى في محل نصب في موضعين فقط: العلم المفرد، والنكرة المقصودة.', examNote: 'انتبه: العلم المفرد المقصود به ما ليس مضافاً ولا شبيهاً بالمضاف حتى لو كان مثنى أو جمعاً.' },
                { id: 'nidaa_complement', title: 'جواب النداء', word: 'أَقْبِلْ', sign: 'فعل أمر مبني', irab: 'فعل أمر مبني على السكون والفاعل ضمير مستتر تقديره أنت؛ وهي الجملة المقصودة بالنداء.', examNote: 'إذا نادينا المعرف بـ (أل) نأتي بـ (أيّها) للمذكر و(أيّتها) للمؤنث، مثل: يَا أَيُّهَا الإِنْسَانُ.' }
              ]
            },
            maqsuda: {
              label: 'النكرة المقصودة (يَا رَجُلُ)',
              sentence: 'يَا رَجُلُ اتَّقِ اللَّهَ',
              rule: 'النكرة المقصودة منادى مبني على الضم في محل نصب لأنه يدل على معيّن.',
              cards: [
                { id: 'nidaa_tool', title: 'أداة النداء', word: 'يَا', sign: 'حرف نداء', irab: 'حرف نداء مبني على السكون لا محل له من الإعراب.', examNote: 'قد تُحذف أداة النداء للعلم بها في السياق مثل: «رَبَّنَا اغْفِرْ لَنَا».' },
                { id: 'munada_word', title: 'المنادى', word: 'رَجُلُ', sign: 'مبني على الضم', irab: 'منادى نكرة مقصودة مبني على الضم في محل نصب (بدون تنوين).', examNote: 'الفرق الدقيق: (يَا رَجُلُ) بضمة واحدة نكرة مقصودة مبنية، أما (يَا رَجُلاً) بتنوين الفتح فغير مقصودة معربة.' },
                { id: 'munada_type', title: 'نوع المنادى وحكمه', word: 'نكرة مقصودة', sign: 'مبني في محل نصب', irab: 'نكرة اتجه النداء فيها إلى شخص معين مقصود أمام المتكلم، فبُنيت على ما ترفع به.', examNote: 'علامة البناء تكون الضم للمفرد، والألف للمثنى (يَا رَجُلَانِ)، والواو للجمع (يَا مُسْلِمُونَ).' },
                { id: 'nidaa_complement', title: 'جواب النداء', word: 'اتَّقِ اللَّهَ', sign: 'جملة فعلية', irab: 'فعل أمر مبني على حذف حرف العلة، ولفظ الجلالة مفعول به منصوب.', examNote: 'تكتمل دلالة النداء بجوابه الطلبي أو الخبري بعد المنادى.' }
              ]
            },
            ghair: {
              label: 'النكرة غير المقصودة (يَا طَالِباً)',
              sentence: 'يَا طَالِباً اِجْتَهِدْ',
              rule: 'النكرة غير المقصودة منادى معرب منصوب بالفتحة الظاهرة.',
              cards: [
                { id: 'nidaa_tool', title: 'أداة النداء', word: 'يَا', sign: 'حرف نداء', irab: 'حرف نداء مبني على السكون لا محل له من الإعراب.', examNote: 'تُستعمل (يا) في النداء العام والمواعظ والنصائح.' },
                { id: 'munada_word', title: 'المنادى', word: 'طَالِباً', sign: 'منصوب بالفتحة', irab: 'منادى نكرة غير مقصودة منصوب وعلامة نصبه الفتحة الظاهرة على آخره.', examNote: 'التنوين بالفتح هو العلامة المميزة الفارقة للنكرة غير المقصودة المفردة.' },
                { id: 'munada_type', title: 'نوع المنادى وحكمه', word: 'نكرة غير مقصودة', sign: 'معرب منصوب', irab: 'لا يُقصد بها طالب محدد بل تشمل كل طالب، لذا جاءت معربة منصوبة.', examNote: 'يُنصب بالياء إذا كان مثنى (يَا طَالِبَيْنِ) أو جمع مذكر (يَا مُجْتَهِدِينَ) وبالكسرة في جمع المؤنث.' },
                { id: 'nidaa_complement', title: 'جواب النداء', word: 'اِجْتَهِدْ', sign: 'فعل أمر', irab: 'فعل أمر مبني على السكون والفاعل ضمير مستتر تقديره أنت.', examNote: 'المنادى المعرب المنصوب يشمل ثلاثة أنواع: النكرة غير المقصودة، والمضاف، والشبيه بالمضاف.' }
              ]
            },
            mudaf: {
              label: 'المنادى المضاف (يَا رَفِيقَ الدَّرْبِ)',
              sentence: 'يَا رَفِيقَ الدَّرْبِ اِصْبِرْ',
              rule: 'المنادى المضاف معرب منصوب دائماً وما بعده مضاف إليه مجرور.',
              cards: [
                { id: 'nidaa_tool', title: 'أداة النداء', word: 'يَا', sign: 'حرف نداء', irab: 'حرف نداء مبني على السكون لا محل له من الإعراب.', examNote: 'يدخل حرف النداء على الأسماء فقط.' },
                { id: 'munada_word', title: 'المنادى المضاف', word: 'رَفِيقَ', sign: 'منصوب بالفتحة', irab: 'منادى مضاف منصوب وعلامة نصبه الفتحة الظاهرة (ويُحذف تنوينه للإضافة).', examNote: 'الأسماء المضافة لياء المتكلم مثل (يَا صَدِيقِي) تُعرب منادى مضافاً منصوباً بفتحة مقدرة.' },
                { id: 'munada_type', title: 'نوع المنادى وحكمه', word: 'مُضَاف', sign: 'معرب منصوب', irab: 'اتصل به اسم يوضحه (مضاف إليه) فصار معرباً منصوباً لا مبنياً.', examNote: 'أما الشبيه بالمضاف فينوّن ويأتي بعده معمول يكمل معناه، مثل: (يَا رَافِعاً رَايَةَ الحَقِّ).' },
                { id: 'nidaa_complement', title: 'المضاف إليه والجواب', word: 'الدَّرْبِ', sign: 'مجرور بالكسرة', irab: 'مضاف إليه مجرور وعلامة جره الكسرة الظاهرة في آخره.', examNote: 'تحذف النون من المنادى المضاف إذا كان مثنى أو جمع مذكر سالماً: (يَا مُعَلِّمِي المَدْرَسَةِ).' }
              ]
            }
          }
        },
        istifham: {
          tabLabel: '❓ الاستفهام وأدواته',
          cases: {
            tasdiq: {
              label: 'استفهام التصديق (هَلْ)',
              sentence: 'هَلْ حَضَرَ الطَّالِبُ؟',
              rule: 'استفهام التصديق يُجاب عنه بحرف جواب (نَعَمْ أو لَا)، وتأتي معه (هَلْ) أو (الهمزة) بلا أم المعادلة.',
              cards: [
                { id: 'ist_tool', title: 'أداة الاستفهام', word: 'هَلْ', sign: 'حرف استفهام', irab: 'حرف استفهام مبني على السكون لا محل له من الإعراب (للتصديق فقط).', examNote: 'الحرفان (هل والهمزة) لا محل لهما من الإعراب، أما أسماء الاستفهام فلها محل إعرابي.' },
                { id: 'ist_kind', title: 'نوع الاستفهام', word: 'تَصْدِيق', sign: 'إثبات أو نفي', irab: 'طلب معرفة وقوع النسبة في الذهن (هل حصل الحضور أم لم يحصل؟).', examNote: 'تدخل (هل) على الجمل المثبتة فقط، ولا تدخل على النفي ولا يأتي معها (أم المعادلة).' },
                { id: 'ist_answer', title: 'طريقة الإجابة', word: 'نَعَمْ / لَا', sign: 'حروف الجواب', irab: 'يُجاب عن الاستفهام المثبت بـ (نعم) للإثبات و(لا) للنفي، و(بلى) لإبطال المنفي.', examNote: 'السؤال بالهمزة المنفية مثل (أَلَمْ تَحْضُرْ؟) يُجاب عنه بـ (بلى) للإثبات و(نعم) لتقرير النفي.' },
                { id: 'ist_am', title: 'أحرف الجواب والهمزة', word: 'بلا أَمْ', sign: 'تمييز التصديق', irab: 'الهمزة تصلح للتصديق (أَحَضَرَ زيدٌ؟) وللتصور إذا اقترنت بـ (أم المعادلة).', examNote: 'لا تقع (أم المعادلة) المتصلة في جملة (هل) إطلاقاً في الفصحى.' }
              ]
            },
            tasawwur: {
              label: 'استفهام التصور (الهمزة + أم)',
              sentence: 'أَشِعْراً قَرَأْتَ أَمْ نَثْراً؟',
              rule: 'استفهام التصور يُجاب عنه بالتعيين، وتكون أداته الهمزة مقترنة بـ (أم المعادلة) أو أحد أسماء الاستفهام.',
              cards: [
                { id: 'ist_tool', title: 'أداة الاستفهام', word: 'الهمزة (أَ)', sign: 'حرف استفهام', irab: 'الهمزة حرف استفهام مبني على الفتح لا محل له من الإعراب، ويليها المستفهم عنه مباشرة.', examNote: 'المستفهم عنه يقع بعد الهمزة مباشرة ويعادله الاسم الواقع بعد (أم المعادلة).' },
                { id: 'ist_kind', title: 'نوع الاستفهام', word: 'تَصَوُّر', sign: 'تعيين أحد الأمرين', irab: 'السائل يعلم بوقوع القراءة لكنه يطلب تعيين المفعول: أهو شعر أم نثر؟', examNote: 'إذا وردت (أم المعادلة) مع الهمزة فنوع الاستفهام (تصوّر) حتماً.' },
                { id: 'ist_answer', title: 'طريقة الإجابة', word: 'التعيين', sign: 'شعراً أو نثراً', irab: 'لا يُجاب عنه بـ (نعم/لا) لأن ذلك يفسد المعنى، بل بتحديد أحد الخيارين.', examNote: 'الجواب الصحيح: «شعراً قرأتُ» أو «قرأتُ نثراً».' },
                { id: 'ist_am', title: 'أم المعادلة العاطفة', word: 'أَمْ نَثْراً', sign: 'حرف عطف متصل', irab: '(أم) حرف عطف متصل معادل يعطف ما بعده على المستفهم عنه بعد الهمزة.', examNote: 'الهمزة لها الصدارة على أحرف العطف: (أَفَلَا، أَوَلَمْ، أَثُمَّ) بخلاف (هل).' }
              ]
            },
            ism: {
              label: 'أسماء الاستفهام (مَتَى، أَيْنَ، مَنْ)',
              sentence: 'مَتَى يَبْدَأُ الامْتِحَانُ؟',
              rule: 'جميع أسماء الاستفهام تفيد التصور وتُجاب بالتعيين، وكلها مبنية ما عدا (أَيُّ) فهي معربة.',
              cards: [
                { id: 'ist_tool', title: 'اسم الاستفهام', word: 'مَتَى', sign: 'للزمان (تصوّر)', irab: 'اسم استفهام مبني على السكون في محل نصب مفعول فيه (ظرف زمان).', examNote: 'دلالات الأسماء: مَنْ (للعاقل)، ما (لغير العاقل)، أين (للمكان)، متى (للزمان)، كيف (للحال)، كم (للعدد).' },
                { id: 'ist_kind', title: 'نوع الاستفهام', word: 'تَصَوُّر', sign: 'أسماء الاستفهام', irab: 'كل استفهام يبدأ باسم من أسماء الاستفهام هو استفهام تصور دائماً.', examNote: 'الاسم الوحيد المعرب بالحركات الثلاث هو (أيُّ / أيَّ / أيِّ) ويضاف دائماً لما بعده.' },
                { id: 'ist_answer', title: 'طريقة الإجابة', word: 'غَداً / صَبَاحاً', sign: 'تعيين الزمان', irab: 'يُجاب عنه بتعيين الوقت المحدد لأن المستفهم عنه زمان مجهول.', examNote: '(كَمْ) الاستفهامية يأتي تمييزها مفرداً منصوباً دائماً، مثل: كَمْ كِتَاباً قَرَأْتَ؟' },
                { id: 'ist_am', title: 'البناء والإعراب', word: 'مبني عدا أَيّ', sign: 'محل إعرابي', irab: 'تقع أسماء الاستفهام في محل رفع أو نصب أو جر بحسب موقعها وما يليها.', examNote: 'احفظ القاعدة الذهبية: الحروف (هل، الهمزة) لا محل لها، والأسماء مبنية ما عدا (أيّ) معربة.' }
              ]
            }
          }
        },
        jumoo: {
          tabLabel: '👥 المثنى والجموع',
          cases: {
            muthanna: {
              label: 'المثنى والملحق به',
              sentence: 'حَضَرَ طَالِبَانِ وَاثْنَانِ',
              rule: 'المثنى يرفع بالألف وينصب ويجر بالياء، وتحذف نونه عند الإضافة، ويلحق به (اثنان، اثنتان، كلا، كلتا).',
              cards: [
                { id: 'jm_form', title: 'بنية المفرد والمثنى', word: 'طَالِبَانِ', sign: 'ألف ونون / ياء ونون', irab: 'اسم دلّ على اثنين أو اثنتين بزيادة (انِ) أو (يْنِ) على مفرده مع سلامة المفرد.', examNote: 'الألفاظ الدالة على المثنى دون زيادة على مفرد لها مفرداً تُسمى «ملحقاً بالمثنى».' },
                { id: 'jm_raf', title: 'علامة الرفع', word: 'الأَلِف', sign: 'طَالِبَانِ', irab: 'مرفوع وعلامة رفعه الألف لأنه مثنى (أو ملحق بالمثنى مثل: اِثْنَانِ).', examNote: 'نون المثنى مكسورة دائماً (طالبانِ، طالبَيْنِ) بخلاف نون جمع المذكر المفتوحة.' },
                { id: 'jm_nasb_jarr', title: 'علامتا النصب والجر', word: 'اليَاء', sign: 'طَالِبَيْنِ', irab: 'يُنصب ويُجر المثنى والملحق به بالياء المفتوح ما قبلها المكسور ما بعدها.', examNote: 'تُعرب (كلا وكلتا) إعراب المثنى بالألف والياء إذا أضيفتا إلى ضمير (كِلَاهُمَا، كِلَيْهِمَا).' },
                { id: 'jm_mulhaq', title: 'الملحق وحذف النون', word: 'اِثْنَانِ / كِلَاهُمَا', sign: 'تحذف النون للإضافة', irab: 'تُحذف نون المثنى عند الإضافة: (صَاحِبَا العِلْمِ)، و(كِلَا الرَّجُلَيْنِ) تعرب بالحركات المقدرة إذا أضيفت لاسم ظاهر.', examNote: 'سؤال مهم للامتحان: «كِلَا الطَّالِبَيْنِ» ← مرفوع بضمة مقدرة، أما «الطَّالِبَانِ كِلَاهُمَا» ← مرفوع بالألف.' }
              ]
            },
            mudhakkar: {
              label: 'جمع المذكر السالم',
              sentence: 'أَفْلَحَ المُؤْمِنُونَ وَأُولُو العِلْمِ',
              rule: 'جمع المذكر السالم يرفع بالواو وينصب ويجر بالياء، وتحذف نونه عند الإضافة، ويلحق به (أولو، عالمون، أهلون، بنون، ألفاظ العقود).',
              cards: [
                { id: 'jm_form', title: 'بنية الجمع السالم', word: 'المُؤْمِنُونَ', sign: 'واو ونون / ياء ونون', irab: 'اسم دلّ على أكثر من اثنين بزيادة (ونَ) أو (ينَ) على مفرده العاقل المذكر.', examNote: 'تُفتح نون جمع المذكر السالم دائماً (المؤمنونَ، المؤمنينَ) للتمييز عن المثنى.' },
                { id: 'jm_raf', title: 'علامة الرفع', word: 'الوَاو', sign: 'المُؤْمِنُونَ', irab: 'فاعل مرفوع وعلامة رفعه الواو لأنه جمع مذكر سالم (وأُولُو: ملحق به مرفوع بالواو).', examNote: 'لا يُجمع هذا الجمع إلا العلم لمذكر عاقل أو الصفة لمذكر عاقل بشروطها.' },
                { id: 'jm_nasb_jarr', title: 'علامتا النصب والجر', word: 'اليَاء', sign: 'المُؤْمِنِينَ', irab: 'يُنصب ويُجر بالياء المكسور ما قبلها المفتوح ما بعدها، مثل: «لِلْمُجْتَهِدِينَ».', examNote: 'كلمة (مساكين، شياطين) جمع تكسير لا مذكر سالم لأن نونها أصلية ومفردها لم يسلم.' },
                { id: 'jm_mulhaq', title: 'الملحق وحذف النون', word: 'أُولُو / عَالَمُونَ', sign: 'حذف النون عند الإضافة', irab: 'الملحقات: (أولو، بنون، عالمون، أهلون، أرضون، سنون، عشرون إلى تسعون). وتُحذف النون عند الإضافة: (مُعَلِّمُو المَدْرَسَةِ).', examNote: 'احفظ أشهر الملحقات: أُولُو (بمعنى أصحاب)، عَالَمُونَ، أَهْلُونَ، أَلْفَاظ العُقُود (20–90).' }
              ]
            },
            muannath: {
              label: 'جمع المؤنث السالم',
              sentence: 'كَرَّمْنَا المُتَفَوِّقَاتِ وَأُولَاتِ العِلْمِ',
              rule: 'جمع المؤنث السالم يرفع بالضمة وينصب ويجر بالكسرة، ويلحق به (أولات، عرفات، أذرعات، بركات إذا سُمّي به).',
              cards: [
                { id: 'jm_form', title: 'بنية الجمع بالألف والتاء', word: 'المُتَفَوِّقَاتِ', sign: 'زيادة (ات) على المفرد', irab: 'ما جُمع بألف وتاء مزيدتين على مفرده للدلالة على أكثر من اثنتين.', examNote: 'تُحذف تاء التأنيث المربوطة عند الجمع: فاطمة ← فاطمات، مجتهدة ← مجتهدات.' },
                { id: 'jm_raf', title: 'علامة الرفع', word: 'الضَّمَّة', sign: 'مرفوع بالضمة', irab: 'يرفع جمع المؤنث السالم بالضمة الظاهرة، مثل: «الطَّالِبَاتُ مُجْتَهِدَاتٌ».', examNote: 'العلامة الأصلية للرفع هي الضمة، والفرعية الوحيدة هنا هي الكسرة في حالة النصب.' },
                { id: 'jm_nasb_jarr', title: 'علامتا النصب والجر', word: 'الكَسْرَة', sign: 'منصوب بالكسرة', irab: 'يُنصب وعلامة نصبه الكسرة بدل الفتحة، ويُجر بالكسرة الظاهرة أيضاً.', examNote: 'علامة نصب جمع المؤنث السالم (الكسرة بدل الفتحة) هي من أشهر الأسئلة الامتحانية.' },
                { id: 'jm_mulhaq', title: 'الملحق بالمؤنث السالم', word: 'أُولَاتُ / عَرَفَات', sign: 'ملحق بجمع المؤنث', irab: 'أولات (بمعنى صاحبات) لا مفرد لها من لفظها، وما سُمّي به المفرد من هذا الجمع كـ(عرفات، أذرعات).', examNote: 'كلمات (أبيات، أصوات، أموات) جمع تكسير لأن تاؤها أصلية في المفرد (بيت، صوت، موت).' }
              ]
            },
            taksir: {
              label: 'جمع التكسير (القلة والكثرة)',
              sentence: 'حَضَرَ أَبْطَالٌ وَكُتُبٌ وَمَصَابِيحُ',
              rule: 'جمع التكسير تتغير فيه صورة مفرده بالزيادة أو النقص أو تغيير الشكل، وله أوزان قلة (4) وأوزان كثرة.',
              cards: [
                { id: 'jm_form', title: 'تغيّر صورة المفرد', word: 'أَبْطَال / كُتُب', sign: 'تكسّر بناء المفرد', irab: 'سُمّي تكسيرًا لأن صورة المفرد تتكسر عند الجمع (بَطَل ← أَبْطَال، كِتَاب ← كُتُب).', examNote: 'يكون التغيير إما بالزيادة (قلم ← أقلام) أو النقص (كتاب ← كتب) أو تبديل الحركات (أسَد ← أُسْد).' },
                { id: 'jm_raf', title: 'الإعراب في الرفع', word: 'الضَّمَّة', sign: 'إعراب المفرد', irab: 'يُعرب جمع التكسير بالحركات الظاهرة كالاسم المفرد: يُرفع بالضمة.', examNote: 'إذا كان جمع التكسير على صيغة منتهى الجموع (مثل مساجد) امتنع من الصرف.' },
                { id: 'jm_nasb_jarr', title: 'النصب والجر', word: 'الفتحة والكسرة', sign: 'إعراب أصلي', irab: 'يُنصب بالفتحة ويُجر بالكسرة (ما لم يكن ممنوعاً من الصرف فيُجر بالفتحة).', examNote: 'قارن: كَرَّمْتُ الأَبْطَالَ (فتحة) مقابل سَلَّمْتُ عَلَى الأَبْطَالِ (كسرة).' },
                { id: 'jm_mulhaq', title: 'أوزان القلة الأربعة', word: 'أَفْعِلَة/أَفْعُل/فِعْلَة/أَفْعَال', sign: 'من 3 إلى 10', irab: 'أوزان القلة أربعة: أَفْعِلَة (أَسْئِلَة)، أَفْعُل (أَنْفُس)، فِعْلَة (فِتْيَة)، أَفْعَال (أَقْلَام). وما عداها فأوزان كثرة.', examNote: 'أوزان القلة الأربعة مهمة جداً للامتحان: أَفْعِلَة، أَفْعُل، فِعْلَة، أَفْعَال.' }
              ]
            }
          }
        },
        mamnoo: {
          tabLabel: '🚫 الممنوع من الصرف',
          cases: {
            alam_wasf: {
              label: 'العلم والصفة الممنوعان',
              sentence: 'سَلَّمْتُ عَلَى إِبْرَاهِيمَ وَفَاطِمَةَ',
              rule: 'يُمنع العلم من الصرف لعلتين (العلمية + التأنيث أو العجمة أو التركيب المزجي أو وزن الفعل أو الألف والنون أو وزن فُعَل).',
              cards: [
                { id: 'mm_meaning', title: 'معنى المنع من الصرف', word: 'بِلَا تَنْوِين', sign: 'لا يُنوَّن أبداً', irab: 'الصرف يعني التنوين، والاسم الممنوع من الصرف هو اسم معرب لا يقبل التنوين.', examNote: 'تقول: هَذَا إِبْرَاهِيمُ (بضمة واحدة) لا إِبْرَاهِيمٌ.' },
                { id: 'mm_jarr', title: 'علامة الجر الأصلية', word: 'الفَتْحَة', sign: 'نيابة عن الكسرة', irab: 'يُرفع بالضمة، ويُنصب بالفتحة، ويُجر بالفتحة نيابة عن الكسرة إذا خلا من (أل) والإضافة.', examNote: 'إعراب «عَلَى إِبْرَاهِيمَ»: اسم مجرور وعلامة جره الفتحة بدل الكسرة لأنه ممنوع من الصرف.' },
                { id: 'mm_reasons', title: 'علل العلم والصفة', word: 'علتان فرعيتان', sign: '6 أعلام / 3 صفات', irab: 'الأعلام: فاطمة (مؤنث)، إبراهيم (أعجمي)، بعلبك (مركب مزجي)، أحمد (وزن الفعل)، عثمان (ألف ونون)، عمر (فُعَل). والصفات: عطشان، أحسن، أُخَر.', examNote: 'العلم المؤنث الثلاثي ساكن الوسط مثل (هِنْد) يجوز صرفه ومنعه.' },
                { id: 'mm_exception', title: 'متى يُصرف أو يُجر بالكسرة؟', word: 'أل / الإضافة', sign: 'عودة الكسرة', irab: 'إذا دخلت عليه (أل) أو أُضيف إلى اسم بعده جُرّ بالكسرة الظاهرة كالاسم المنصرف.', examNote: 'الأنبياء أسماؤهم ممنوعة من الصرف ما عدا ستة يجمعها قولهم (صن شملة): صالح، نوح، شعيب، محمد، لوط، هود.' }
              ]
            },
            muntaha: {
              label: 'صيغة منتهى الجموع',
              sentence: 'صَلَّيْتُ فِي مَسَاجِدَ وَاسِعَةٍ',
              rule: 'كل جمع تكسير بعد ألفه حرفان (مَفَاعِل: مَسَاجِد) أو ثلاثة أحرف أوسطها ياء ساكنة (مَفَاعِيل: مَصَابِيح) يُمنع من الصرف لعلة واحدة.',
              cards: [
                { id: 'mm_meaning', title: 'الاسم غير المنوّن', word: 'مَسَاجِدَ', sign: 'علة واحدة تكفي', irab: 'صيغة منتهى الجموع تقوم مقام علتين فتمنع الاسم من التنوين (الصرف) وحدها.', examNote: 'إذا تحرك وسط الثلاثة بعد الألف (مثل: عَبَاقِرَة، فَلَاسِفَة، تَلَامِذَة) يُصرف ويجر بالكسرة!' },
                { id: 'mm_jarr', title: 'الجر بالفتحة', word: 'فِي مَسَاجِدَ', sign: 'مجرور بالفتحة', irab: 'اسم مجرور بحرف الجر (في) وعلامة جره الفتحة بدل الكسرة لأنه صيغة منتهى الجموع.', examNote: 'لاحظ النعت بعده: «وَاسِعَةٍ» جُرَّت بالكسرة والتنوين لأنها كلمة منصرفة.' },
                { id: 'mm_reasons', title: 'وزن منتهى الجموع', word: 'مَفَاعِل / مَفَاعِيل', sign: 'حرفان أو 3 أوسطها ياء', irab: 'أمثلة: مَدَارِس، مَنَازِل، قَنَادِيل، عَصَافِير، مَيَادِين، دَوَاوِين.', examNote: 'شرط الأوزان الثلاثية بعد الألف أن يكون الحرف الأوسط ياءً ساكنة (مثل مَصَابِيح).' },
                { id: 'mm_exception', title: 'المقارنة مع المعرف', word: 'فِي المَسَاجِدِ', sign: 'تعود الكسرة', irab: 'عند إضافة (أل) أو المضاف إليه نقول: «فِي المَسَاجِدِ» أو «فِي مَسَاجِدِ المَدِينَةِ» بالكسرة.', examNote: 'مقارنة مهمة للامتحان: «مررتُ بحدائقَ جميلةٍ» (بالفتحة) ← «مررتُ بحدائقِ المدينةِ» (بالكسرة).' }
              ]
            },
            alif_tanith: {
              label: 'ألف التأنيث المقصورة والممدودة',
              sentence: 'مَرَرْتُ بِصَحْرَاءَ وَاسِعَةٍ وَسَلْمَى',
              rule: 'الاسم المختوم بألف التأنيث المقصورة الزائدة (سلمى، ذكرى) أو الممدودة الزائدة (صحراء، علماء) يُمنع من الصرف لعلة واحدة.',
              cards: [
                { id: 'mm_meaning', title: 'عدم قبول التنوين', word: 'صَحْرَاءَ', sign: 'علة واحدة', irab: 'ألف التأنيث الممدودة أو المقصورة الزائدة تمنع الاسم من الصرف مفرداً أو جمعاً.', examNote: 'تُشترط زيادة الألف للتأنيث؛ أما كلمة (سماء) فليست ممنوعة لأن همزتها منقلبة عن أصل.' },
                { id: 'mm_jarr', title: 'الجر بالفتحة', word: 'بِصَحْرَاءَ', sign: 'فتحة ظاهرة / مقدرة', irab: 'صَحْرَاءَ مجرور بالفتحة الظاهرة، وسَلْمَى مجرور بالفتحة المقدرة على الألف للتعذر.', examNote: 'الممنوع من الصرف المختوم بألف ممدودة يُظهر الفتحة في الجر: (فِي صَحْرَاءَ).' },
                { id: 'mm_reasons', title: 'نوعا ألف التأنيث', word: 'مقصورة / ممدودة', sign: 'فُعْلَى / فَعْلَاء / فُعَلَاء', irab: 'أمثلة المقصورة: ذِكْرَى، سَلْمَى، جَرْحَى. وأمثلة الممدودة: صَحْرَاء، حَمْرَاء، عُلَمَاء، أَصْدِقَاء.', examNote: 'تأكد من أن قبل الألف ثلاثة حروف أصلية (ص ح ر + اء ← صحراء).' },
                { id: 'mm_exception', title: 'الجر بالكسرة عند التعريف', word: 'فِي الصَّحْرَاءِ', sign: 'بـ أل أو الإضافة', irab: 'بمجرد دخول (أل) مثل (فِي الصَّحْرَاءِ) أو الإضافة (فِي صَحْرَاءِ العِرَاقِ) يجر بالكسرة.', examNote: 'تبقى الكلمة بلا تنوين طبعاً مع (أل) والإضافة، ولكن تتغير حركة الجر من الفتحة إلى الكسرة.' }
              ]
            },
            kasra_return: {
              label: 'شرط الجر بالكسرة (أل / الإضافة)',
              sentence: 'صَلَّيْتُ فِي مَسَاجِدِ المَدِينَةِ',
              rule: 'يُجرّ الممنوع من الصرف بالكسرة في حالتين فقط: إذا عُرِّف بـ (أل) أو إذا أُضيف إلى ما بعده.',
              cards: [
                { id: 'mm_meaning', title: 'الحكم الأساسي', word: 'مَسَاجِدَ ← مَسَاجِدِ', sign: 'تغيّر حركة الجر', irab: 'الأصل في الممنوع من الصرف الجر بالفتحة، لكنه يعود إلى الأصل (الكسرة) بالتعريف أو الإضافة.', examNote: 'انتبه لهذه المقارنة لأنها سؤال أساسي في امتحان نصف السنة ونهاية العام.' },
                { id: 'mm_jarr', title: 'حركة الجر مع الإضافة', word: 'فِي مَسَاجِدِ', sign: 'مجرور بالكسرة', irab: 'اسم مجرور وعلامة جره الكسرة الظاهرة لأنه مضاف، والمَدِينَةِ مضاف إليه مجرور.', examNote: 'وجود المضاف إليه يُعيد الكسرة إلى الممنوع من الصرف فوراً.' },
                { id: 'mm_reasons', title: 'حالة التعريف بـ (أل)', word: 'فِي المَسَاجِدِ', sign: 'دخول أل التعريف', irab: 'إذا اقترن الاسم بـ (أل) نحو: «وَأَنتُمْ عَاكِفُونَ فِي المَسَاجِدِ» جُرَّ بالكسرة.', examNote: 'كذلك مع الضمائر: «فِي مَدَارِسِنَا» مجرور بالكسرة لإضافته إلى الضمير (نا).' },
                { id: 'mm_exception', title: 'خلاصة القاعدة', word: 'أل أو الإضافة', sign: 'قاعدة عامة', irab: 'جر بالفتحة = نكرة مجردة من أل والإضافة • جر بالكسرة = معرف بـ أل أو مضاف.', examNote: 'تُطبق هذه القاعدة على صيغة منتهى الجموع وألف التأنيث والصفة الممنوعة من الصرف.' }
              ]
            }
          }
        }
      },
      parts: [
        { id: 'nidaa_tool', name: 'أداة النداء', en: 'Vocative Particle', icon: '📣', short: 'حرف نداء مبني لا محل له من الإعراب (يا، أيا، هيا، أي، أ).', desc: 'أحرف النداء تسبق المنادى وتحدد القرب أو البعد، وأشهرها «يا» للقريب والبعيد.', examNote: 'أحرف النداء: (يا) للقريب والبعيد، (أ، أي) للقريب، (أيا، هيا) للبعيد.' },
        { id: 'munada_word', name: 'المنادى وإعرابه', en: 'The Addressed Noun', icon: '🏷️', short: 'الاسم الواقع بعد حرف النداء إما مبني في محل نصب أو معرب منصوب.', desc: 'يتحدد إعرابه بحسب نوعه؛ فإن كان علماً مفرداً أو نكرة مقصودة بُني على ما يُرفع به في محل نصب، وإن كان نكرة غير مقصودة أو مضافاً أو شبيهاً بالمضاف نُصب.', examNote: 'الفرق بين «يا طالبُ» (مقصودة مبنية على الضم) و«يا طالباً» (غير مقصودة منصوبة بالفتحة).' },
        { id: 'munada_type', name: 'نوع المنادى وحكمه', en: 'Vocative Classification', icon: '⚖️', short: 'تصنيف المنادى إلى مبني (علم/نكرة مقصودة) ومعرب منصوب (مضاف/غير مقصودة).', desc: 'تصنيف المنادى هو المفتاح لمعرفة علامة آخره في الضبط والإعراب.', examNote: 'المنادى المبني لا يُنوَّن أبداً، بينما النكرة غير المقصودة المفردة تُنوَّن بالفتح.' },
        { id: 'nidaa_complement', name: 'جواب النداء / المضاف إليه', en: 'Vocative Complement', icon: '🔗', short: 'ما يتمم معنى النداء من مضاف إليه مجرور أو جملة الجواب.', desc: 'في المنادى المضاف يتبع المنادى اسمٌ مجرور بالإضافه ثم يأتي جواب النداء.', examNote: 'تحذف نون المثنى وجمع المذكر السالم من المنادى عند إضافته.' }
      ],
      getQuizParts(inst) {
        const subTab = inst.state.subTab || 'nidaa';
        const topic = this.topicsData[subTab] || this.topicsData.nidaa;
        const caseKeys = Object.keys(topic.cases);
        const curCaseKey = topic.cases[inst.state.caseKey] ? inst.state.caseKey : caseKeys[0];
        const curCase = topic.cases[curCaseKey];
        return curCase.cards.map(c => ({
          id: c.id,
          name: `${c.title}: «${c.word}»`,
          en: c.sign,
          icon: '📜',
          short: c.irab,
          desc: c.irab,
          examNote: c.examNote,
          hint: `${c.title} — العلامة: ${c.sign}`
        }));
      },
      findPartInfo(inst, partId) {
        const subTab = inst.state.subTab || 'nidaa';
        const topic = this.topicsData[subTab] || this.topicsData.nidaa;
        const caseKeys = Object.keys(topic.cases);
        const curCaseKey = topic.cases[inst.state.caseKey] ? inst.state.caseKey : caseKeys[0];
        const curCase = topic.cases[curCaseKey];
        const hit = curCase.cards.find(c => c.id === partId);
        if (hit) {
          return {
            id: hit.id,
            name: `${hit.title} — «${hit.word}»`,
            en: hit.sign,
            icon: '📜',
            short: hit.irab,
            desc: `${hit.irab}\nالشاهد: «${curCase.sentence}»`,
            examNote: hit.examNote
          };
        }
        return null;
      },
      getStepScopeLabel(inst) {
        const subTab = this.topicsData[inst.state.subTab] ? inst.state.subTab : 'nidaa';
        const topic = this.topicsData[subTab];
        const caseKeys = Object.keys(topic.cases);
        const curCaseKey = topic.cases[inst.state.caseKey] ? inst.state.caseKey : caseKeys[0];
        return topic.cases[curCaseKey].label;
      },
      getSteps(inst) {
        const subTab = this.topicsData[inst.state.subTab] ? inst.state.subTab : 'nidaa';
        const topic = this.topicsData[subTab];
        const caseKeys = Object.keys(topic.cases);
        const curCaseKey = topic.cases[inst.state.caseKey] ? inst.state.caseKey : caseKeys[0];
        const curCase = topic.cases[curCaseKey];
        return curCase.cards.map((c, idx) => ({
          title: `${idx + 1}. ${c.title}: «${c.word}» (${c.sign})`,
          desc: `${c.irab} — ${c.examNote}`,
          focusPart: c.id
        }));
      },
      steps: [
        { title: 'أسلوب النداء: المبني مقابل المعرب', desc: 'يُبنى المنادى في محل نصب إن كان علماً مفرداً أو نكرة مقصودة، ويُنصب إن كان نكرة غير مقصودة أو مضافاً.', focusPart: 'munada_word' }
      ],
      initialState: (opts) => {
        const lid = Number(opts && opts.lessonId);
        const q = normAr((opts && opts.query) || '');
        if (lid === 5023 || q.includes('استفهام') || q.includes('تصديق') || q.includes('تصور')) {
          return { subTab: 'istifham', caseKey: q.includes('تصور') || q.includes('معادل') ? 'tasawwur' : 'tasdiq' };
        }
        if (lid === 5043 || q.includes('مثنى') || q.includes('كلا')) {
          return { subTab: 'jumoo', caseKey: 'muthanna' };
        }
        if (lid === 5053 || q.includes('مذكر سالم') || q.includes('اولو')) {
          return { subTab: 'jumoo', caseKey: 'mudhakkar' };
        }
        if (lid === 5063 || q.includes('مؤنث سالم') || q.includes('اولات')) {
          return { subTab: 'jumoo', caseKey: 'muannath' };
        }
        if (lid === 5073 || q.includes('تكسير') || q.includes('قله')) {
          return { subTab: 'jumoo', caseKey: 'taksir' };
        }
        if (lid === 5093 || q.includes('ممنوع') || q.includes('منتهى الجموع')) {
          return { subTab: 'mamnoo', caseKey: q.includes('منتهى') ? 'muntaha' : 'alam_wasf' };
        }
        return { subTab: 'nidaa', caseKey: q.includes('مضاف') ? 'mudaf' : (q.includes('غير مقصود') ? 'ghair' : 'alam') };
      },
      renderControls(inst) {
        const st = inst.state;
        const subTab = this.topicsData[st.subTab] ? st.subTab : 'nidaa';
        const topic = this.topicsData[subTab];
        const caseKeys = Object.keys(topic.cases);
        const curCaseKey = topic.cases[st.caseKey] ? st.caseKey : caseKeys[0];
        const curCase = topic.cases[curCaseKey];

        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">الموضوع:</span>
              <div class="anatomy-btn-group">
                ${Object.entries(this.topicsData).map(([k, t]) => `
                  <button type="button" class="anatomy-chip-btn ${subTab === k ? 'active' : ''}" data-act="setSubTab" data-val="${k}">${t.tabLabel}</button>
                `).join('')}
              </div>
            </div>
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">الحالة / المثال:</span>
              <div class="anatomy-btn-group">
                ${caseKeys.map(ck => `
                  <button type="button" class="anatomy-chip-btn ${curCaseKey === ck ? 'active' : ''}" data-act="setCase" data-val="${ck}">${topic.cases[ck].label}</button>
                `).join('')}
              </div>
            </div>
            <div class="anatomy-live-readout" style="border-color:#b45309;">
              <div><strong>الشاهد المنهجي:</strong> «${curCase.sentence}»</div>
              <div class="anatomy-readout-badge" style="color:#92400e;">${curCase.rule}</div>
            </div>
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setSubTab' && this.topicsData[val]) {
          inst.state.subTab = val;
          inst.state.caseKey = Object.keys(this.topicsData[val].cases)[0];
          inst.selectedPartId = null;
          inst.stepIdx = 0;
          if (inst.mode === 'quiz') inst.quiz = null;
        } else if (act === 'setCase') {
          const topic = this.topicsData[inst.state.subTab] || this.topicsData.nidaa;
          if (topic.cases[val]) {
            inst.state.caseKey = val;
            inst.selectedPartId = null;
            inst.stepIdx = 0;
            if (inst.mode === 'quiz') inst.quiz = null;
          }
        }
      },
      renderSvg(inst, pfx) {
        const st = inst.state;
        const subTab = this.topicsData[st.subTab] ? st.subTab : 'nidaa';
        const topic = this.topicsData[subTab];
        const caseKeys = Object.keys(topic.cases);
        const curCaseKey = topic.cases[st.caseKey] ? st.caseKey : caseKeys[0];
        const curCase = topic.cases[curCaseKey];
        const cards = curCase.cards;
        const n = cards.length;
        const cardW = 144;
        const gap = 16;
        const totalW = n * cardW + (n - 1) * gap;
        const startX = (680 - totalW) / 2;
        const palette = [
          { bg: '#fef3c7', br: '#d97706', tx: '#92400e' },
          { bg: '#dcfce7', br: '#16a34a', tx: '#166534' },
          { bg: '#e0f2fe', br: '#0284c7', tx: '#0369a1' },
          { bg: '#f3e8ff', br: '#7e22ce', tx: '#6b21a8' }
        ];

        const cardsSvg = cards.map((c, idx) => {
          const rtlIdx = (n - 1) - idx;
          const x = startX + rtlIdx * (cardW + gap);
          const y = 122;
          const col = palette[idx % palette.length];
          const wordFontSize = c.word.length > 16 ? 13 : (c.word.length > 10 ? 15.5 : 19);
          return `
            <g data-anatomy-part="${c.id}" class="anat-hotspot" tabindex="0" role="button" aria-label="${escAttr(c.title)}">
              <rect x="${x}" y="${y}" width="${cardW}" height="142" rx="12" fill="#ffffff" stroke="${col.br}" stroke-width="2.5"/>
              <rect x="${x}" y="${y}" width="${cardW}" height="34" rx="12" fill="${col.bg}"/>
              <text class="anat-label" x="${x + cardW / 2}" y="${y + 21}" fill="${col.tx}" font-size="10.5" font-weight="900" text-anchor="middle">${escHtml(c.title)}</text>
              <text x="${x + cardW / 2}" y="${y + 78}" fill="#0f172a" font-size="${wordFontSize}" font-weight="900" text-anchor="middle">${escHtml(c.word)}</text>
              <rect x="${x + 8}" y="${y + 102}" width="${cardW - 16}" height="28" rx="6" fill="${col.bg}" stroke="${col.br}" stroke-width="1"/>
              <text class="anat-label" x="${x + cardW / 2}" y="${y + 120}" fill="${col.tx}" font-size="9.8" font-weight="800" text-anchor="middle">${escHtml(c.sign)}</text>
            </g>
          `;
        }).join('');

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <defs>
              <marker id="${pfx}_arrAr2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/>
              </marker>
            </defs>
            <rect width="680" height="390" rx="10" fill="#fffbeb"/>
            <rect x="20" y="14" width="640" height="36" rx="8" fill="#b45309"/>
            <text x="340" y="37" fill="#ffffff" font-size="13.5" font-weight="800" text-anchor="middle">${escHtml(topic.tabLabel)} — ${escHtml(curCase.label)}</text>

            <rect x="46" y="60" width="588" height="44" rx="10" fill="#ffffff" stroke="#f59e0b" stroke-width="1.8"/>
            <text x="340" y="88" fill="#78350f" font-size="16" font-weight="900" text-anchor="middle">« ${escHtml(curCase.sentence)} »</text>

            ${cardsSvg}

            <rect x="28" y="282" width="624" height="90" rx="12" fill="#ffffff" stroke="#fde68a" stroke-width="1.6"/>
            <text x="340" y="312" fill="#92400e" font-size="12.5" font-weight="900" text-anchor="middle">📌 القاعدة النحوية المقررة</text>
            <text x="340" y="338" fill="#1e293b" font-size="11.5" font-weight="800" text-anchor="middle">${escHtml(curCase.rule)}</text>
            <text x="340" y="360" fill="#64748b" font-size="10.5" font-weight="700" text-anchor="middle">انقر على أي بطاقة لتحليلها إعرابياً أو انتقل إلى «⚙️ كيف يعمل؟» للتبديل بين النداء والاستفهام والجموع والممنوع من الصرف</text>
          </svg>
        `;
      }
    },

    // =====================================================================
    // 14. علم الأحياء (ب): هرم الطاقة (قاعدة 10%) ودورات العناصر في الطبيعة
    // =====================================================================
    {
      id: 'anatomy_bio_energy_cycles',
      currId: 11,
      subjectKey: 'biology',
      subjectLabel: 'علم الأحياء',
      icon: '🌿',
      accent: '#16a34a',
      lessonIds: [11061, 11062, 11063],
      title: 'مختبر هرم الطاقة (قاعدة 10%) ودورات العناصر في الطبيعة',
      subtitle: 'تحكم بطاقة المنتجات لحساب المستويات الغذائية لحظياً، واستكشف دورات الكربون والأكسجين والنيتروجين والماء',
      keywords: [
        'هرم الطاقة', 'السلسلة الغذائية', 'الشبكة الغذائية', 'النظام البيئي', 'قاعدة 10%',
        'المنتجات', 'المستهلكات', 'المحللات', 'دورات العناصر', 'دورة الكربون', 'دورة الأكسجين',
        'دورة الاوكسجين', 'دورة النيتروجين', 'دورة النتروجين', 'ريزوبيوم', 'عقد جذرية',
        'دورة الماء', 'التبخر', 'النتح', 'التكاثف', 'الهطول'
      ],
      cyclesData: {
        carbon_oxygen: {
          title: 'دورتا الكربون والأكسجين في الطبيعة',
          formula: 'بناء ضوئي (يمتص CO₂ ويطلق O₂) ⇄ تنفس خلوي واحتراق (يمتص O₂ ويطلق CO₂)',
          nodes: [
            { id: 'co_atmosphere', title: 'الغلاف الجوي (CO₂ / O₂)', icon: '☁️', short: 'خزان غاز ثاني أوكسيد الكربون وغاز الأوكسجين في الهواء والماء.', desc: 'يحتوي الغلاف الجوي على الأوكسجين (O₂) اللازم للتنفس وعلى ثاني أوكسيد الكربون (CO₂) اللازم للبناء الضوئي.', examNote: 'يحفظ التوازن بين البناء الضوئي والتنفس نسبة الغازين ثابتة تقريباً في الطبيعة.' },
            { id: 'co_photosynthesis', title: 'البناء الضوئي (النباتات)', icon: '🌱', short: 'تمتص النباتات والطحالب CO₂ وتنتج الغذاء العضوي وتطلق O₂.', desc: 'في وجود ضوء الشمس والكلوروفيل، تثبّت المنتجات غاز CO₂ على هيئة كربوهيدرات وتطلق الأوكسجين.', examNote: 'النباتات والطحالب هي المصدر الرئيسي لتجديد الأوكسجين على سطح الأرض.' },
            { id: 'co_respiration', title: 'التنفس الخلوي والاحتراق', icon: '🌬️', short: 'تستهلك الكائنات O₂ لإنتاج الطاقة وتطلق CO₂، وتزيده المصانع والوقود.', desc: 'تتنفس الحيوانات والنباتات والأحياء الدقيقة الأوكسجين وتُرجع CO₂ إلى الجو، كما يطلقه احتراق الوقود الأحفوري.', examNote: 'حرق الوقود الأحفوري وإزالة الغابات يرفعان CO₂ ويسببان الاحتباس الحراري.' },
            { id: 'co_decomposers', title: 'المحللات وتدوير الكربون', icon: '🍄', short: 'تحلل البكتيريا والفطريات الأجسام الميتة وتعيد الكربون للتربة والجو.', desc: 'تقوم المحللات بتفكيك بقايا الكائنات الحية وفضلاتها فتعيد الكربون والعناصر المعدنية إلى الدورة الحيوية.', examNote: 'لولا المحللات لتراكمت الجثث والمواد العضوية وانقطع تدوير العناصر.' }
          ]
        },
        nitrogen: {
          title: 'دورة النيتروجين في الطبيعة',
          formula: 'تثبيت النيتروجين (بكتيريا الريزوبيوم / البرق) ← نترتة ← امتصاص النبات ← نزع النيتروجين',
          nodes: [
            { id: 'n_fixation', title: '1. تثبيت النيتروجين (N₂)', icon: '⚡', short: 'تحويل غاز N₂ الجوي إلى مركبات أمونيا عبر بكتيريا العقد الجذرية والبرق.', desc: 'يشكل غاز النيتروجين ~78% من الهواء لكن النبات لا يمتصه مباشرة، فتثبته بكتيريا العقد الجذرية (مثل البقوليات) أو طاقة البرق.', examNote: 'تعيش بكتيريا التثبيت معيشة تكافلية في العقد الجذرية لنباتات مثل الباقلاء والفاصولياء.' },
            { id: 'n_nitrification', title: '2. النترتة (أمونيا ← نترات)', icon: '🦠', short: 'بكتيريا التربة تحوّل الأمونيا (NH₃) إلى نتريت ثم إلى نترات (NO₃⁻) صالحة للنبات.', desc: 'بعد تحلل البروتينات وتكون الأمونيا، تؤكسدها بكتيريا النترتة إلى نترات يسهل على الجذور امتصاصها.', examNote: 'الصورة المفضلة لامتصاص النيتروجين في معظم النباتات هي أيون النترات (NO₃⁻).' },
            { id: 'n_assimilation', title: '3. الامتصاص وبناء البروتين', icon: '🌾', short: 'يمتص النبات النترات لصنع الأحماض الأمينية والبروتينات وينقلها للحيوانات.', desc: 'يدخل النيتروجين في تركيب البروتينات والأحماض النووية (DNA)، وتحصُل عليه الحيوانات بالتغذية على النباتات.', examNote: 'يُعد النيتروجين عنصراً أساسياً لبناء البروتينات والأحماض النووية في كل خلية حية.' },
            { id: 'n_denitrification', title: '4. نزع النيتروجين وعودته للجو', icon: '🌬️', short: 'بكتيريا لا هوائية تعيد تحويل النترات في التربة إلى غاز N₂ يعود للغلاف الجوي.', desc: 'تغلق بكتيريا نزع النيتروجين الدورة بإرجاع جزء من النترات إلى غاز النيتروجين في الهواء.', examNote: 'البرق، بكتيريا العقد الجذرية، والنترتة تُغني التربة بالنترات، بينما نزع النيتروجين يعيدها للجو.' }
          ]
        },
        water: {
          title: 'دورة الماء في الطبيعة (الهيدرولوجية)',
          formula: 'التبخر والنتح (بطاقة الشمس) ← التكاثف وتكون السحب ← الهطول ← الجريان والمياه الجوفية',
          nodes: [
            { id: 'w_evaporation', title: '1. التبخر والنتح', icon: '☀️', short: 'صعود بخار الماء من البحار والأنهار (تبخر) ومن ثغور النباتات (نتح).', desc: 'تسخن أشعة الشمس المسطحات المائية فيتبخر الماء إلى الجو، كما تطرح أوراق النباتات بخار الماء بعملية النتح.', examNote: 'الطاقة الشمسية هي المحرك الرئيسي لدورة الماء في الطبيعة.' },
            { id: 'w_condensation', title: '2. التكاثف وتكوّن الغيوم', icon: '☁️', short: 'يبرد بخار الماء الصاعد في طبقات الجو العليا ويتكثف لقطيرات تشكّل السحب.', desc: 'عند ارتفاع البخار البارد يتكاثف حول دقائق الغبار العالقة مكوناً الغيوم والضباب.', examNote: 'التكاثف هو تحوّل المادة من الحالة الغازية (بخار) إلى الحالة السائلة (قطيرات).' },
            { id: 'w_precipitation', title: '3. الهطول (أمطار وثلوج)', icon: '🌧️', short: 'سقوط الماء من السحب نحو الأرض على شكل مطر أو ثلج أو بَرَد عند ثقل القطرات.', desc: 'عندما تكبر قطرات الماء في الغيوم ولا يقوى الهواء على حملها تهطل بفعل الجاذبية الأرضية.', examNote: 'أشكال الهطول: المطر، الثلج، والبرد.' },
            { id: 'w_collection', title: '4. الجريان والمياه الجوفية', icon: '🌊', short: 'عودة المياه عبر الأنهار إلى البحار وتسرّب جزء منها لتغذية المياه الجوفية.', desc: 'يتجمع الماء الهاطل في الجداول والأنهار والبحيرات أو يتخلل مسامات الصخور مكوناً الخزانات الجوفية.', examNote: 'تُعد دورة الماء عملية تنقية طبيعية مستمرة للماء على كوكب الأرض.' }
          ]
        }
      },
      parts: [
        { id: 'producers', name: 'المنتجات (100% طاقة)', en: 'Producers (Autotrophs)', icon: '🌱', short: 'النباتات والطحالب التي تصنع الغذاء بالبناء الضوئي وتمثل قاعدة الهرم.', desc: 'تمثل قاعدة هرم الطاقة وتختزن أكبر قدر من الطاقة الكيميائية المحوّلة من ضوء الشمس.', examNote: 'تمتلك المنتجات 100% من طاقة السلسلة الغذائية.' },
        { id: 'primary_consumers', name: 'المستهلكات الأولية — العواشب (10%)', en: 'Primary Consumers', icon: '🐇', short: 'حيوانات تتغذى على النباتات ولا يصلها سوى 10% من طاقة المنتجات.', desc: 'تستفيد العواشب من 10% فقط من طاقة النباتات التي تأكلها، بينما يُفقد نحو 90% في التنفس والحرارة والفضلات.', examNote: 'إذا كانت طاقة المنتجات 10,000 وحدة، تصل العواشب 1,000 وحدة فقط.' },
        { id: 'secondary_consumers', name: 'المستهلكات الثانوية — اللواحم (1%)', en: 'Secondary Consumers', icon: '🦊', short: 'حيوانات تتغذى على العواشب ويصلها 1% من الطاقة الأصلية.', desc: 'تتناقص كمية الطاقة المتاحة كلما ارتفعنا نحو قمة الهرم لأن كل مستوى يفقد قرابة 90% من طاقته.', examNote: 'طاقة المستوى الثاني × 0.1 = طاقة المستوى الثالث.' },
        { id: 'tertiary_consumers', name: 'المستهلكات العليا (0.1%)', en: 'Tertiary Consumers', icon: '🦅', short: 'قمة الهرم الغذائي وأقل المستويات نصيباً من الطاقة والكتلة الحية.', desc: 'لأن الطاقة تتناقص بنسبة 90% في كل خطوة، يكون عدد المفترسات العليا في البيئة أقل بكثير من عدد النباتات والعواشب.', examNote: 'يفسّر تناقص الطاقة قصر عدد حلقات السلسلة الغذائية (غالباً 3–5 مستويات).' },
        { id: 'decomposers', name: 'المحللات (مُعيدة المغذيات)', en: 'Decomposers', icon: '🍄', short: 'بكتيريا وفطريات تفكك البقايا وتعيد الأملاح والمغذيات للتربة.', desc: 'تعمل على تحرير العناصر الكيميائية من الكائنات الميتة لتمتصها المنتجات من جديد، فتحافظ على استدامة النظام البيئي.', examNote: 'الطاقة تتدفق باتجاه واحد وتنقص، أما العناصر والمادة فتدور في حلقات مغلقة بفضل المحللات.' }
      ],
      getQuizParts(inst) {
        if (inst.state.subTab === 'cycles') {
          const cyc = this.cyclesData[inst.state.cycle] || this.cyclesData.carbon_oxygen;
          return cyc.nodes.map(n => ({ ...n, name: n.name || n.title }));
        }
        return this.parts;
      },
      findPartInfo(inst, partId) {
        if (inst.state.subTab === 'cycles') {
          const cyc = this.cyclesData[inst.state.cycle] || this.cyclesData.carbon_oxygen;
          const hit = cyc.nodes.find(n => n.id === partId);
          return hit ? { ...hit, name: hit.name || hit.title } : null;
        }
        return this.parts.find(p => p.id === partId) || null;
      },
      getStepScopeLabel(inst) {
        if (inst.state.subTab === 'cycles') {
          const cyc = this.cyclesData[inst.state.cycle] || this.cyclesData.carbon_oxygen;
          return cyc.title;
        }
        return `هرم الطاقة (القاعدة = ${(Number(inst.state.baseEnergy) || 10000).toLocaleString('en-US')})`;
      },
      getSteps(inst) {
        const st = inst.state;
        if (st.subTab === 'cycles') {
          const cyc = this.cyclesData[st.cycle] || this.cyclesData.carbon_oxygen;
          return cyc.nodes.map(nd => ({
            title: nd.title,
            desc: `${nd.desc} — ${nd.examNote}`,
            focusPart: nd.id
          }));
        }
        const baseE = Number(st.baseEnergy) || 10000;
        const e2 = Math.round(baseE * 0.1);
        const e3 = Math.round(baseE * 0.01);
        const e4 = +(baseE * 0.001).toFixed(1);
        return [
          { title: `1. المنتجات في القاعدة (${baseE.toLocaleString('en-US')} — 100%)`, desc: 'تثبّت النباتات والطحالب طاقة الشمس بالبناء الضوئي وتشكّل قاعدة هرم الطاقة.', focusPart: 'producers' },
          { title: `2. المستهلكات الأولية — العواشب (${e2.toLocaleString('en-US')} — 10%)`, desc: `ينتقل 10% فقط من طاقة المنتجات إلى العواشب بينما يُفقد 90% في التنفس والحرارة.`, focusPart: 'primary_consumers' },
          { title: `3. المستهلكات الثانوية — اللواحم (${e3.toLocaleString('en-US')} — 1%)`, desc: `تصل ${e3.toLocaleString('en-US')} وحدة طاقة فقط إلى اللواحم الثانوية في المستوى الثالث.`, focusPart: 'secondary_consumers' },
          { title: `4. المستهلكات العليا (${e4} — 0.1%)`, desc: `في قمة الهرم لا يتبقى سوى ${e4} وحدة طاقة، ما يفسّر قلة عدد المفترسات العليا.`, focusPart: 'tertiary_consumers' },
          { title: '5. المحللات وإغلاق دورة المادة', desc: 'تفكك المحللات بقايا جميع المستويات وتعيد الأملاح المغذية للتربة لإدامة النظام البيئي.', focusPart: 'decomposers' }
        ];
      },
      steps: [
        { title: 'قاعدة الهرم: المنتجات (100%)', desc: 'تثبّت النباتات طاقة الشمس في قاعدة الهرم وتنتقل 10% فقط لكل مستوى أعلى.', focusPart: 'producers' }
      ],
      initialState: (opts) => {
        const lid = Number(opts && opts.lessonId);
        const q = normAr((opts && opts.query) || '');
        const wantsCycles = lid === 11062 || q.includes('دوره') || q.includes('كربون') || q.includes('اكسجين') ||
          q.includes('نيتروجين') || q.includes('نتروجين') || q.includes('ريزوبيوم') || q.includes('ماء') ||
          q.includes('تبخر') || q.includes('تكاثف') || q.includes('هطول');
        let cycle = 'carbon_oxygen';
        if (q.includes('نيتروجين') || q.includes('نتروجين') || q.includes('ريزوبيوم') || q.includes('عقد')) cycle = 'nitrogen';
        else if (q.includes('ماء') || q.includes('تبخر') || q.includes('تكاثف') || q.includes('هطول')) cycle = 'water';
        return {
          subTab: wantsCycles ? 'cycles' : 'pyramid',
          baseEnergy: 10000,
          cycle
        };
      },
      renderControls(inst) {
        const st = inst.state;
        const isPyramid = st.subTab !== 'cycles';
        const baseE = Number(st.baseEnergy) || 10000;
        const e2 = Math.round(baseE * 0.1);
        const e3 = Math.round(baseE * 0.01);
        const e4 = +(baseE * 0.001).toFixed(1);
        const cyc = this.cyclesData[st.cycle] || this.cyclesData.carbon_oxygen;

        return `
          <div class="anatomy-controls-box">
            <div class="anatomy-ctrl-row">
              <span class="anatomy-ctrl-label">القسم:</span>
              <div class="anatomy-btn-group">
                <button type="button" class="anatomy-chip-btn ${isPyramid ? 'active' : ''}" data-act="setSubTab" data-val="pyramid">🔺 هرم الطاقة (قاعدة 10%)</button>
                <button type="button" class="anatomy-chip-btn ${!isPyramid ? 'active' : ''}" data-act="setSubTab" data-val="cycles">♻️ دورات العناصر</button>
              </div>
            </div>
            ${isPyramid ? `
              <div class="anatomy-sliders-grid">
                <label class="anatomy-slider-item" style="grid-column: 1 / -1;">
                  <div class="anatomy-slider-head">
                    <span data-slider-label>طاقة المنتجات عند القاعدة (100%): <strong>${baseE.toLocaleString('en-US')} وحدة طاقة</strong></span>
                    <input type="number" class="anatomy-num-input" min="1000" max="100000" step="1000" value="${baseE}" data-num-input="baseEnergy" aria-label="طاقة القاعدة">
                  </div>
                  <input type="range" min="1000" max="100000" step="1000" value="${baseE}" data-slider="baseEnergy">
                </label>
              </div>
              <div class="anatomy-ctrl-row">
                <span class="anatomy-ctrl-label">قيم سريعة:</span>
                <div class="anatomy-btn-group">
                  ${[1000, 10000, 50000, 100000].map(val => `
                    <button type="button" class="anatomy-chip-btn ${baseE === val ? 'active' : ''}" data-act="setEnergy" data-val="${val}">${val.toLocaleString('en-US')}</button>
                  `).join('')}
                </div>
              </div>
              <div class="anatomy-live-readout" style="border-color:#16a34a;">
                <div><strong>تدرّج الطاقة:</strong> ${baseE.toLocaleString('en-US')} ➔ ${e2.toLocaleString('en-US')} ➔ ${e3.toLocaleString('en-US')} ➔ ${e4}</div>
                <div class="anatomy-readout-badge" style="color:#15803d;">تنتقل 10% فقط من مستوى لآخر ويُفقد 90% كحرارة وتنفس</div>
              </div>
            ` : `
              <div class="anatomy-ctrl-row">
                <span class="anatomy-ctrl-label">اختر الدورة:</span>
                <div class="anatomy-btn-group">
                  <button type="button" class="anatomy-chip-btn ${st.cycle === 'carbon_oxygen' ? 'active' : ''}" data-act="setCycle" data-val="carbon_oxygen">🌱 الكربون والأكسجين</button>
                  <button type="button" class="anatomy-chip-btn ${st.cycle === 'nitrogen' ? 'active' : ''}" data-act="setCycle" data-val="nitrogen">🦠 النيتروجين</button>
                  <button type="button" class="anatomy-chip-btn ${st.cycle === 'water' ? 'active' : ''}" data-act="setCycle" data-val="water">💧 الماء</button>
                </div>
              </div>
              <div class="anatomy-live-readout" style="border-color:#16a34a;">
                <div><strong>${cyc.title}</strong></div>
                <div class="anatomy-readout-badge" style="color:#15803d;">${cyc.formula}</div>
              </div>
            `}
          </div>
        `;
      },
      handleControl(inst, act, val) {
        if (act === 'setSubTab') {
          inst.state.subTab = val;
          inst.selectedPartId = null;
          inst.stepIdx = 0;
          if (inst.mode === 'quiz') inst.quiz = null;
        } else if (act === 'baseEnergy' || act === 'setEnergy') {
          const n = parseInt(val, 10);
          inst.state.baseEnergy = Number.isFinite(n) ? Math.max(1000, Math.min(100000, n)) : 10000;
        } else if (act === 'setCycle' && this.cyclesData[val]) {
          inst.state.cycle = val;
          inst.selectedPartId = null;
          inst.stepIdx = 0;
          if (inst.mode === 'quiz') inst.quiz = null;
        }
      },
      renderSvg(inst, pfx) {
        const st = inst.state;
        if (st.subTab === 'cycles') {
          const cyc = this.cyclesData[st.cycle] || this.cyclesData.carbon_oxygen;
          const nodes = cyc.nodes;
          const coords = [
            { x: 225, y: 66, w: 230, h: 86, bg: '#e0f2fe', br: '#0284c7', tx: '#0369a1' },
            { x: 425, y: 170, w: 220, h: 86, bg: '#dcfce7', br: '#16a34a', tx: '#166534' },
            { x: 225, y: 274, w: 230, h: 86, bg: '#fef3c7', br: '#d97706', tx: '#92400e' },
            { x: 35, y: 170, w: 220, h: 86, bg: '#f3e8ff', br: '#7e22ce', tx: '#6b21a8' }
          ];
          const nodesSvg = nodes.map((nd, idx) => {
            const c = coords[idx];
            return `
              <g data-anatomy-part="${nd.id}" class="anat-hotspot" tabindex="0" role="button" aria-label="${escAttr(nd.title)}">
                <rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="12" fill="#ffffff" stroke="${c.br}" stroke-width="2.5"/>
                <rect x="${c.x}" y="${c.y}" width="${c.w}" height="28" rx="12" fill="${c.bg}"/>
                <text class="anat-label" x="${c.x + c.w / 2}" y="${c.y + 19}" fill="${c.tx}" font-size="11" font-weight="900" text-anchor="middle">${nd.icon} ${escHtml(nd.title)}</text>
                <text class="anat-label" x="${c.x + c.w / 2}" y="${c.y + 52}" fill="#1e293b" font-size="10" font-weight="700" text-anchor="middle">${escHtml(nd.short.slice(0, 38))}${nd.short.length > 38 ? '...' : ''}</text>
                <text class="anat-label" x="${c.x + c.w / 2}" y="${c.y + 72}" fill="#64748b" font-size="9.5" font-weight="700" text-anchor="middle">انقر للاستكشاف</text>
              </g>
            `;
          }).join('');

          return `
            <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
              <defs>
                <marker id="${pfx}_arrBioCyc" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#16a34a"/>
                </marker>
              </defs>
              <rect width="680" height="390" rx="10" fill="#f0fdf4"/>
              <rect x="20" y="12" width="640" height="36" rx="8" fill="#16a34a"/>
              <text x="340" y="35" fill="#ffffff" font-size="13.5" font-weight="800" text-anchor="middle">${escHtml(cyc.title)}</text>

              <!-- Cycle arrows -->
              <g pointer-events="none" fill="none" stroke="#16a34a" stroke-width="2.8">
                <path d="M 462 109 Q 535 120 540 162" marker-end="url(#${pfx}_arrBioCyc)"/>
                <path d="M 540 262 Q 535 308 462 317" marker-end="url(#${pfx}_arrBioCyc)"/>
                <path d="M 218 317 Q 145 308 140 262" marker-end="url(#${pfx}_arrBioCyc)"/>
                <path d="M 140 162 Q 145 120 218 109" marker-end="url(#${pfx}_arrBioCyc)"/>
              </g>

              <!-- Center Badge -->
              <circle cx="340" cy="213" r="48" fill="#ffffff" stroke="#16a34a" stroke-width="2.2" pointer-events="none"/>
              <text x="340" y="208" fill="#15803d" font-size="11.5" font-weight="900" text-anchor="middle">دورة مستمرة</text>
              <text x="340" y="226" fill="#475569" font-size="10" font-weight="700" text-anchor="middle">توازن بيئي ♻️</text>

              ${nodesSvg}
            </svg>
          `;
        }

        const baseE = Number(st.baseEnergy) || 10000;
        const e1 = baseE;
        const e2 = Math.round(baseE * 0.1);
        const e3 = Math.round(baseE * 0.01);
        const e4 = +(baseE * 0.001).toFixed(1);

        return `
          <svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 390" width="100%" style="direction:ltr;display:block;width:100%;height:auto;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
            <defs>
              <marker id="${pfx}_arrPyr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#f97316"/>
              </marker>
            </defs>
            <rect width="680" height="390" rx="10" fill="#f0fdf4"/>
            <rect x="20" y="12" width="640" height="36" rx="8" fill="#16a34a"/>
            <text x="340" y="35" fill="#ffffff" font-size="13.5" font-weight="800" text-anchor="middle">هرم الطاقة البيئي (قاعدة انتقال 10% • طاقة القاعدة = ${e1.toLocaleString('en-US')})</text>

            <!-- Level 4: Tertiary Consumers -->
            <g data-anatomy-part="tertiary_consumers" class="anat-hotspot" tabindex="0" role="button" aria-label="المستهلكات العليا">
              <polygon points="195,64 275,64 302,118 168,118" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
              <text class="anat-label" x="235" y="96" fill="#ffffff" font-size="11.5" font-weight="900" text-anchor="middle">عليا: ${e4} (0.1%)</text>
            </g>

            <!-- Level 3: Secondary Consumers -->
            <g data-anatomy-part="secondary_consumers" class="anat-hotspot" tabindex="0" role="button" aria-label="المستهلكات الثانوية">
              <polygon points="168,124 302,124 335,180 135,180" fill="#f97316" stroke="#c2410c" stroke-width="2"/>
              <text class="anat-label" x="235" y="157" fill="#ffffff" font-size="12" font-weight="900" text-anchor="middle">لواحم ثانوية: ${e3.toLocaleString('en-US')} (1%)</text>
            </g>

            <!-- Level 2: Primary Consumers -->
            <g data-anatomy-part="primary_consumers" class="anat-hotspot" tabindex="0" role="button" aria-label="المستهلكات الأولية">
              <polygon points="135,186 335,186 372,246 98,246" fill="#eab308" stroke="#a16207" stroke-width="2"/>
              <text class="anat-label" x="235" y="221" fill="#0f172a" font-size="12.5" font-weight="900" text-anchor="middle">عواشب أولية: ${e2.toLocaleString('en-US')} (10%)</text>
            </g>

            <!-- Level 1: Producers -->
            <g data-anatomy-part="producers" class="anat-hotspot" tabindex="0" role="button" aria-label="المنتجات">
              <polygon points="98,252 372,252 414,316 56,316" fill="#16a34a" stroke="#14532d" stroke-width="2"/>
              <text class="anat-label" x="235" y="289" fill="#ffffff" font-size="13.5" font-weight="900" text-anchor="middle">المنتجات (نباتات): ${e1.toLocaleString('en-US')} (100%)</text>
            </g>

            <!-- Heat loss arrows on left -->
            <g pointer-events="none">
              <line x1="94" y1="278" x2="48" y2="262" stroke="#f97316" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#${pfx}_arrPyr)"/>
              <line x1="126" y1="214" x2="72" y2="198" stroke="#f97316" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#${pfx}_arrPyr)"/>
              <line x1="158" y1="150" x2="104" y2="134" stroke="#f97316" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#${pfx}_arrPyr)"/>
              <text x="64" y="122" fill="#c2410c" font-size="10.5" font-weight="900" text-anchor="middle">فقد 90%</text>
              <text x="64" y="136" fill="#9a3412" font-size="9.5" font-weight="700" text-anchor="middle">(حرارة وتنفس)</text>
            </g>

            <!-- Decomposers Side Panel -->
            <g data-anatomy-part="decomposers" class="anat-hotspot" tabindex="0" role="button" aria-label="المحللات">
              <rect x="442" y="76" width="214" height="240" rx="12" fill="#ffffff" stroke="#16a34a" stroke-width="2.2"/>
              <rect x="442" y="76" width="214" height="34" rx="12" fill="#dcfce7"/>
              <text class="anat-label" x="549" y="98" fill="#166534" font-size="12.5" font-weight="900" text-anchor="middle">🍄 المحللات (إغلاق الدورة)</text>
              <text class="anat-label" x="549" y="132" fill="#0f172a" font-size="11" font-weight="800" text-anchor="middle">بكتيريا وفطريات رمّية</text>
              <text class="anat-label" x="549" y="156" fill="#334155" font-size="10.5" font-weight="700" text-anchor="middle">تفكك بقايا كل المستويات</text>
              <text class="anat-label" x="549" y="178" fill="#334155" font-size="10.5" font-weight="700" text-anchor="middle">وتعيد الأملاح المعدنية</text>
              <text class="anat-label" x="549" y="200" fill="#334155" font-size="10.5" font-weight="700" text-anchor="middle">إلى التربة للمنتجات 🌱</text>
              <rect x="458" y="226" width="182" height="72" rx="8" fill="#f0fdf4" stroke="#86efac"/>
              <text x="549" y="248" fill="#15803d" font-size="10.8" font-weight="900" text-anchor="middle">الخلاصة الامتحانية:</text>
              <text x="549" y="268" fill="#1e293b" font-size="10.2" font-weight="800" text-anchor="middle">• الطاقة تنقص بنسبة 90%</text>
              <text x="549" y="286" fill="#1e293b" font-size="10.2" font-weight="800" text-anchor="middle">• المادة تدور ولا تضيع</text>
            </g>

            <rect x="34" y="334" width="612" height="40" rx="8" fill="#ffffff" stroke="#86efac" stroke-width="1.4"/>
            <text x="340" y="359" fill="#14532d" font-size="11.5" font-weight="800" text-anchor="middle">انقر على أي مستوى في الهرم أو المحللات، أو افتح «⚙️ كيف يعمل؟» لتغيير طاقة القاعدة والتبديل لدورات العناصر</text>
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
      if (currId && m.currId === Number(currId) && (qHits > 0 || cHits >= 2)) {
        score += 2;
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

  function getActiveSteps(inst) {
    const m = inst.model;
    if (typeof m.getSteps === 'function') {
      const dynamicSteps = m.getSteps(inst);
      if (Array.isArray(dynamicSteps) && dynamicSteps.length > 0) {
        return dynamicSteps;
      }
    }
    return m.steps || [];
  }

  function getStepScopeLabel(inst) {
    const m = inst.model;
    if (typeof m.getStepScopeLabel === 'function') {
      return m.getStepScopeLabel(inst) || '';
    }
    return '';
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
    // نموذج يرسم لوحته الجانبية بنفسه (كالساعة)، وإلا فاللوحة العامة
    const custom = typeof m.renderInspector === 'function' ? m.renderInspector(inst) : null;
    if (custom) return custom;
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
      const steps = getActiveSteps(inst);
      const curStepIdx = steps.length > 0 ? Math.max(0, Math.min(steps.length - 1, inst.stepIdx || 0)) : 0;
      inst.stepIdx = curStepIdx;
      const curStep = steps[curStepIdx];
      const scopeLabel = getStepScopeLabel(inst);
      const controlsHtml = typeof m.renderControls === 'function' ? m.renderControls(inst) : '';
      return `
        <div class="anatomy-inspector-card" dir="rtl">
          ${controlsHtml}
          ${steps.length > 0 ? `
            <div class="anatomy-steps-box">
              <div class="anatomy-steps-top">
                <div style="display:flex;align-items:center;gap:0.35rem;flex-wrap:wrap;">
                  <span class="anatomy-step-counter">الخطوة ${curStepIdx + 1} من ${steps.length}</span>
                  ${scopeLabel ? `<span class="anatomy-step-scope-badge">🎯 ${escHtml(scopeLabel)}</span>` : ''}
                </div>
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
    const steps = inst.mode === 'mechanism' ? getActiveSteps(inst) : [];
    const curStep = steps.length > 0 ? steps[Math.max(0, Math.min(steps.length - 1, inst.stepIdx || 0))] : null;
    const activeId = inst.mode === 'explore'
      ? (inst.selectedPartId || (getActivePartsList(inst)[0] && getActivePartsList(inst)[0].id))
      : (inst.mode === 'mechanism' && curStep ? curStep.focusPart : null);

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
                <span class="anatomy-type-badge">${escHtml(m.typeBadge || '🧩 تشريح تفاعلي')}</span>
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
          <button type="button" role="tab" aria-selected="${inst.mode === 'explore'}" class="anatomy-mode-btn ${inst.mode === 'explore' ? 'active' : ''}" data-act="setMode" data-val="explore">${(m.modeLabels && m.modeLabels.explore) || '🔍 استكشف الأجزاء'}</button>
          <button type="button" role="tab" aria-selected="${inst.mode === 'mechanism'}" class="anatomy-mode-btn ${inst.mode === 'mechanism' ? 'active' : ''}" data-act="setMode" data-val="mechanism">${(m.modeLabels && m.modeLabels.mechanism) || '⚙️ كيف يعمل؟'}</button>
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
    } else if (typeof inst.model.onPick === 'function') {
      // تفاعل خاص بالنموذج (كمفتاح الدارة) عند لمس الجزء في وضع الاستكشاف؛ نعيد التركيز لمستخدم لوحة المفاتيح
      inst.model.onPick(inst, partId);
      inst.selectedPartId = partId;
      renderInstance(inst);
      const picked = inst.container.querySelector(`[data-anatomy-part="${partId}"]`);
      if (picked) picked.focus({ preventScroll: true });
      return;
    }
    inst.selectedPartId = partId;
    renderInstance(inst);
  }

  function bindSvgHotspots(inst) {
    const svgWrap = inst.container.querySelector('.anatomy-svg-wrap');
    if (!svgWrap) return;
    svgWrap.querySelectorAll('[data-anatomy-part]').forEach(el => {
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
  }

  function updateLiveVisuals(inst, activeKey, sourceType) {
    const root = inst.container.querySelector(`[data-anatomy-instance="${inst.id}"]`);
    if (!root) return;

    const svgWrap = root.querySelector('.anatomy-svg-wrap');
    if (svgWrap) {
      svgWrap.innerHTML = inst.model.renderSvg(inst, inst.id);
      bindSvgHotspots(inst);
      applySvgHotspotStates(inst);
    }

    const tmp = document.createElement('div');
    tmp.innerHTML = renderInspectorHTML(inst);

    const curReadouts = root.querySelectorAll('.anatomy-live-readout');
    const nextReadouts = tmp.querySelectorAll('.anatomy-live-readout');
    curReadouts.forEach((el, idx) => {
      const next = nextReadouts[idx];
      if (next) {
        el.innerHTML = next.innerHTML;
        if (next.style && next.style.borderColor) {
          el.style.borderColor = next.style.borderColor;
        }
      }
    });

    const curLabels = root.querySelectorAll('.anatomy-slider-item > span:first-child, .anatomy-slider-item [data-slider-label]');
    const nextLabels = tmp.querySelectorAll('.anatomy-slider-item > span:first-child, .anatomy-slider-item [data-slider-label]');
    curLabels.forEach((el, idx) => {
      if (nextLabels[idx]) el.innerHTML = nextLabels[idx].innerHTML;
    });

    root.querySelectorAll('input[type="range"][data-slider]').forEach(slider => {
      const key = slider.getAttribute('data-slider');
      const nextSlider = tmp.querySelector(`input[type="range"][data-slider="${key}"]`);
      if (nextSlider && slider.value !== nextSlider.value) {
        slider.value = nextSlider.value;
      }
    });

    root.querySelectorAll('input[type="number"][data-num-input]').forEach(numInput => {
      const key = numInput.getAttribute('data-num-input');
      if (sourceType === 'number' && key === activeKey && document.activeElement === numInput) return;
      const nextNum = tmp.querySelector(`input[type="number"][data-num-input="${key}"]`);
      if (nextNum && numInput.value !== nextNum.value) {
        numInput.value = nextNum.value;
      }
    });

    const stepSelectors = ['.anatomy-step-counter', '.anatomy-step-scope-badge', '.anatomy-step-title', '.anatomy-step-desc'];
    stepSelectors.forEach(sel => {
      const curEl = root.querySelector(sel);
      const nextEl = tmp.querySelector(sel);
      if (curEl && nextEl) curEl.textContent = nextEl.textContent;
    });

    const autoBtn = root.querySelector('[data-act="toggleAuto"]');
    const nextAutoBtn = tmp.querySelector('[data-act="toggleAuto"]');
    if (autoBtn && nextAutoBtn) autoBtn.textContent = nextAutoBtn.textContent;

    const prevBtn = root.querySelector('[data-act="prevStep"]');
    const nextPrevBtn = tmp.querySelector('[data-act="prevStep"]');
    if (prevBtn && nextPrevBtn) prevBtn.disabled = nextPrevBtn.disabled;

    const nextBtn = root.querySelector('[data-act="nextStep"]');
    const nextNextBtn = tmp.querySelector('[data-act="nextStep"]');
    if (nextBtn && nextNextBtn) nextBtn.disabled = nextNextBtn.disabled;
  }

  function bindInstanceEvents(inst) {
    const root = inst.container.querySelector(`[data-anatomy-instance="${inst.id}"]`);
    if (!root) return;

    bindSvgHotspots(inst);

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
          if (part) {
            const textToSpeak = `${part.name}. ${part.desc || part.short || ''} ${part.examNote || ''}`;
            speakAnatomyText(textToSpeak, 'ar');
          }
          return;
        }
        if (act === 'speakEnglish') {
          const customText = val || (typeof inst.model.getSpeakEnglishText === 'function' ? inst.model.getSpeakEnglishText(inst) : '');
          if (customText) {
            speakAnatomyText(customText, 'en');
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
          const steps = getActiveSteps(inst);
          inst.stepIdx = Math.max(0, (inst.stepIdx || 0) - 1);
          const step = steps[inst.stepIdx];
          if (step && step.state) Object.assign(inst.state, step.state);
          renderInstance(inst);
          return;
        }
        if (act === 'nextStep') {
          clearInstanceTimer(inst);
          const steps = getActiveSteps(inst);
          if (steps.length === 0) return;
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
            const steps = getActiveSteps(inst);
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
              const liveSteps = getActiveSteps(inst);
              if (liveSteps.length === 0) {
                clearInstanceTimer(inst);
                renderInstance(inst);
                return;
              }
              inst.stepIdx = (inst.stepIdx + 1) % liveSteps.length;
              const s = liveSteps[inst.stepIdx];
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
          if (inst.model.keepFocus) {
            // إعادة الرسم تحذف الزر المضغوط، فيعود التركيز إلى نظيره أو إلى الزر التالي المعلَّم
            const sel = `[data-act="${act}"]${val === null ? '' : `[data-val="${val}"]`}:not([disabled])`;
            const again = inst.container.querySelector(sel) || inst.container.querySelector('[data-focus]');
            if (again) again.focus({ preventScroll: true });
          }
        }
      });
    });

    // Range sliders (live in-place patching preserves active drag without losing focus)
    root.querySelectorAll('input[type="range"][data-slider]').forEach(slider => {
      slider.addEventListener('input', () => {
        const key = slider.getAttribute('data-slider');
        clearInstanceTimer(inst);
        if (typeof inst.model.handleControl === 'function') {
          inst.model.handleControl(inst, key, slider.value);
        }
        updateLiveVisuals(inst, key, 'range');
      });
    });

    // Direct numeric inputs paired with controls
    root.querySelectorAll('input[type="number"][data-num-input]').forEach(numInput => {
      numInput.addEventListener('input', () => {
        const raw = String(numInput.value || '').trim();
        if (raw === '' || raw === '-' || raw.endsWith('.')) return;
        const parsed = Number(raw);
        if (!Number.isFinite(parsed)) return;
        const key = numInput.getAttribute('data-num-input');
        clearInstanceTimer(inst);
        if (typeof inst.model.handleControl === 'function') {
          inst.model.handleControl(inst, key, raw);
        }
        updateLiveVisuals(inst, key, 'number');
      });
      numInput.addEventListener('change', () => {
        const key = numInput.getAttribute('data-num-input');
        const minAttr = numInput.getAttribute('min');
        const maxAttr = numInput.getAttribute('max');
        let parsed = Number(numInput.value);
        if (!Number.isFinite(parsed)) parsed = Number(minAttr || 0);
        if (minAttr !== null && minAttr !== '' && parsed < Number(minAttr)) parsed = Number(minAttr);
        if (maxAttr !== null && maxAttr !== '' && parsed > Number(maxAttr)) parsed = Number(maxAttr);
        clearInstanceTimer(inst);
        if (typeof inst.model.handleControl === 'function') {
          inst.model.handleControl(inst, key, String(parsed));
        }
        renderInstance(inst);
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
    getActiveSteps,
    mount,
    renderLessonPanel,
    cleanupAllTimers,
    cleanupContainerTimers
  };
})();
window.__ANATOMY_MODULE_READY__ = true;
