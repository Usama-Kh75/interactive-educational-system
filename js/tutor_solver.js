// محلّل المسائل الحسابية للمعلم الذكي — إعداد المهندس أسامة خليل هاشم
// دوال نقية بلا DOM وبلا eval. solve(query, currId) ترجع ناتجاً محلولاً (meta.solver)،
// أو امتناعاً يسمّي ما ينقص (meta.uncertain)، أو null إن لم يكن السؤال حسابياً.
// القاعدة: لا حساب إلا حين يُعرف المطلوب، وينطبق قانون واحد يستعمل كل المعطيات.
var TutorSolver = (() => {
  // ---------------- أدوات مشتركة ----------------
  const NUM = '\\d+(?:\\.\\d+)?';

  function clean(query) {
    return String(query || '')
      .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
      .replace(/[\u064B-\u065F\u0670\u0640\u200e\u200f]/g, '')
      .replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[−–]/g, '-').replace(/٫/g, '.').replace(/٬/g, ',').replace(/٪/g, '%')
      .toLowerCase().replace(/\s+/g, ' ').trim()
      .replace(/^\d{1,2}\s*[.)\-]\s+(?=[ء-ي])/, '');
  }
  const joinThousands = s => s.replace(/(^|[^\d.,])(\d{1,3}(?:,\d{3})+)(?![\d,])/g, (m, p, n) => p + n.replace(/,/g, ''));
  const round = x => Number(x.toPrecision(12));
  const isShort = x => Math.abs(round(x) - Number(round(x).toFixed(4))) < 1e-12;
  // القيم الصغيرة جداً تُعرض بأربعة أرقام معنوية حتى لا تظهر صفراً
  const fmt = x => x !== 0 && Math.abs(x) < 0.001 && !isShort(x)
    ? x.toFixed(Math.min(20, 3 - Math.floor(Math.log10(Math.abs(x))))).replace(/0+$/, '')
    : String(Number((isShort(x) ? round(x) : x).toFixed(4)));
  const eq = x => Number(fmt(x)) === round(x) ? '=' : '≈';
  const ltr = s => '<span dir="ltr" class="phy-formula">' + s + '</span>';
  const step = (title, body, why) => ({ title, body, why });

  function solved(o) {
    return {
      content: o.content,
      sources: [{ page: o.page, heading: o.heading }],
      meta: {
        subjectKey: o.subject || 'math', direct: true, skipAutoDiagram: true, topic: o.topic,
        steps: o.steps, ruleBox: o.rule,
        solver: { target: o.target, value: o.value, unit: o.unit || '' }
      }
    };
  }
  function refuse(message) {
    return {
      content: message, sources: [],
      meta: { direct: true, disableFollowups: true, skipAutoDiagram: true, uncertain: true, solverRefusal: true }
    };
  }

  // ---------------- الأعداد النسبية الدقيقة ----------------
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const LIMIT = 10n ** 300n; // يمنع تجمّد التطبيق بقوى متداخلة
  function R(n, d = 1n) {
    if (d === 0n) throw new Error('DIV0');
    if (d < 0n) { n = -n; d = -d; }
    if (n > LIMIT || n < -LIMIT || d > LIMIT) throw new Error('BIG');
    const g = gcd(n, d) || 1n;
    return { n: n / g, d: d / g };
  }
  const parseR = s => {
    const [i, f = ''] = String(s).split('.');
    if (i.length + f.length > 30) throw new Error('BIG');
    return R(BigInt(i + f), 10n ** BigInt(f.length));
  };
  const radd = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d);
  const rneg = a => ({ n: -a.n, d: a.d });
  const rsub = (a, b) => radd(a, rneg(b));
  const rmul = (a, b) => R(a.n * b.n, a.d * b.d);
  const rdiv = (a, b) => R(a.n * b.d, a.d * b.n);
  const rnum = a => Number(a.n) / Number(a.d);
  const rabs = a => (a.n < 0n ? rneg(a) : a);
  function rstr(a) {
    if (a.d === 1n) return String(a.n);
    let d = a.d, two = 0, five = 0;
    while (d % 2n === 0n) { d /= 2n; two++; }
    while (d % 5n === 0n) { d /= 5n; five++; }
    const places = Math.max(two, five);
    if (d !== 1n || places > 12) return a.n + '/' + a.d;
    const scaled = String((a.n < 0n ? -a.n : a.n) * 10n ** BigInt(places) / a.d).padStart(places + 1, '0');
    return (a.n < 0n ? '-' : '') + scaled.slice(0, -places) + '.' + scaled.slice(-places);
  }
  function iroot(n, k) {
    if (n < 2n) return n;
    let x = BigInt(Math.round(Math.pow(Number(n), 1 / Number(k))));
    for (let t = x - 2n; t <= x + 2n; t++) if (t >= 0n && t ** k === n) return t;
    return null;
  }

  // ---------------- محلّل التعبيرات (كثير حدود حتى الدرجة الثانية) ----------------
  const Z = R(0n), ONE = R(1n);
  const konst = r => ({ p: [r, Z, Z], abs: null, approx: false });
  const isConst = v => !v.abs && v.p[1].n === 0n && v.p[2].n === 0n;
  function vadd(a, b) {
    if (a.abs && b.abs) throw new Error('ABS');
    return { p: a.p.map((c, i) => radd(c, b.p[i])), abs: a.abs || b.abs, approx: a.approx || b.approx };
  }
  function vmul(a, b) {
    if (b.abs) [a, b] = [b, a];
    const approx = a.approx || b.approx;
    if (a.abs) {
      if (!isConst(b)) throw new Error('ABS');
      return { p: a.p.map(c => rmul(c, b.p[0])), abs: { k: rmul(a.abs.k, b.p[0]), inner: a.abs.inner }, approx };
    }
    const p = [Z, Z, Z, Z, Z];
    a.p.forEach((x, i) => b.p.forEach((y, j) => { p[i + j] = radd(p[i + j], rmul(x, y)); }));
    if (p[3].n !== 0n || p[4].n !== 0n) throw new Error('DEGREE');
    return { p: p.slice(0, 3), abs: null, approx };
  }
  const vneg = a => vmul(a, konst(rneg(ONE)));
  function vpow(a, b) {
    if (!isConst(b) || b.p[0].d !== 1n) throw new Error('EXP');
    const e = b.p[0].n;
    if (e > 64n || e < -64n) throw new Error('BIG');
    if (isConst(a)) {
      const x = a.p[0], k = e < 0n ? -e : e;
      const r = R(x.n ** k, x.d ** k);
      return { ...konst(e < 0n ? rdiv(ONE, r) : r), approx: a.approx };
    }
    if (e < 0n || e > 2n) throw new Error('DEGREE');
    let out = konst(ONE);
    for (let i = 0n; i < e; i++) out = vmul(out, a);
    return out;
  }
  function vroot(a, k) {
    if (!isConst(a)) throw new Error('ROOT');
    const x = a.p[0], neg = x.n < 0n;
    if (neg && k === 2n) throw new Error('NEGROOT');
    const n = iroot(neg ? -x.n : x.n, k), d = iroot(x.d, k);
    if (n !== null && d !== null) return { ...konst(R(neg ? -n : n, d)), approx: a.approx };
    const f = Math.sign(rnum(x)) * Math.pow(Math.abs(rnum(x)), 1 / Number(k));
    const size = parseR(Math.abs(f).toFixed(10));
    return { ...konst(f < 0 ? rneg(size) : size), approx: true };
  }

  function evaluate(source) {
    const text = source.replace(/²/g, '^2').replace(/³/g, '^3').replace(/[×*]/g, '*').replace(/÷/g, '/');
    const tokens = text.match(/\d+(?:\.\d+)?|[xy+\-*/^()|√∛]|\S/g) || [];
    if (!tokens.length || tokens.length > 80) throw new Error('SYNTAX');
    let i = 0, inAbs = 0;
    const take = t => { if (tokens[i++] !== t) throw new Error('SYNTAX'); };
    function expr() {
      let v = term();
      while (tokens[i] === '+' || tokens[i] === '-') v = tokens[i++] === '+' ? vadd(v, term()) : vadd(v, vneg(term()));
      return v;
    }
    function term() {
      let v = unary();
      for (;;) {
        const t = tokens[i];
        if (t === '*') { i++; v = vmul(v, unary()); }
        else if (t === '/') {
          i++;
          const d = unary();
          if (!isConst(d)) throw new Error('DIVVAR');
          v = vmul(v, konst(rdiv(ONE, d.p[0])));
        } else if (t && (/^[xy(√∛]$/.test(t) || (t === '|' && !inAbs))) v = vmul(v, power());
        else return v;
      }
    }
    function unary() {
      if (tokens[i] === '-') { i++; return vneg(unary()); }
      if (tokens[i] === '+') { i++; return unary(); }
      return power();
    }
    function power() {
      const v = primary();
      if (tokens[i] !== '^') return v;
      i++;
      const sign = tokens[i] === '-' ? (i++, true) : false;
      const e = primary();
      if (tokens[i] === '^') throw new Error('SYNTAX'); // a^b^c ملتبسة بلا أقواس
      return vpow(v, sign ? vneg(e) : e);
    }
    function primary() {
      const t = tokens[i++];
      if (/^\d/.test(t || '')) return konst(parseR(t));
      if (t === 'x' || t === 'y') return { p: [Z, ONE, Z], abs: null, approx: false };
      if (t === '(') { const v = expr(); take(')'); return v; }
      if (t === '√' || t === '∛') {
        const negative = tokens[i] === '-' ? (i++, true) : false;
        const inside = primary();
        return vroot(negative ? vneg(inside) : inside, t === '√' ? 2n : 3n);
      }
      if (t === '|') {
        inAbs++;
        const v = expr();
        inAbs--;
        take('|');
        if (isConst(v)) return { ...konst(rabs(v.p[0])), approx: v.approx };
        if (v.abs || v.p[2].n !== 0n) throw new Error('ABS');
        return { p: [Z, Z, Z], abs: { k: ONE, inner: v.p }, approx: v.approx };
      }
      throw new Error('SYNTAX');
    }
    const value = expr();
    if (i !== tokens.length) throw new Error('SYNTAX');
    return value;
  }

  // ---------------- الفيزياء ----------------
  const UNIT_DEFS = [
    // [النوع، النمط، معامل التحويل إلى SI]
    ['accel', '(?:متر|م|m)\\s*/\\s*(?:ثانيه|ثا|ث|s)\\s*(?:²|\\^\\s*2|2|تربيع|/\\s*(?:ثانيه|ثا|ث|s))', 1],
    ['accel', '(?:متر|م|m) (?:لكل|في) ثانيه (?:تربيع|مربعه)', 1],
    ['accel', '(?:نيوتن|n)\\s*/\\s*(?:كغم|كغ|kg)', 1],
    ['speed', '(?:كيلو ?متر|كم|km)\\s*(?:/|لكل|في ال)\\s*(?:ساعه|سا|س|h)', 1 / 3.6],
    ['speed', '(?:متر|م|m)\\s*(?:/|لكل|في ال)\\s*(?:ثانيه|ثا|ث|s)', 1],
    ['speed', '(?:كيلو ?متر|كم|km)\\s*(?:/|لكل|في ال)\\s*(?:ثانيه|ثا|ث|s)', 1000],
    ['temp', '(?:°\\s*(?:c|م|س)?|(?:درجه )?(?:سيليزيه|سليزيه|سيلسيوس|سلسيوس|مييويه|مءويه|ميويه))', 1],
    ['mass', '(?:كيلو ?غرام|كيلو ?جرام|كيلو ?غم|كغم|كغ|kg)(?:ا|ات)?', 1],
    ['mass', '(?:ملغم|ملي ?غرام|mg)', 1e-6],
    ['mass', '(?:غرام(?:ا|ات)?|جرام(?:ا|ات)?|غم|g)', 1e-3],
    ['mass', '(?:طن(?:ا)?|اطنان)', 1000],
    ['force', '(?:كيلو ?نيوتن(?:ا)?|kn)', 1000],
    ['force', '(?:نيوتن(?:ا|ات)?|n)', 1],
    ['energy', '(?:كيلو ?جول(?:ا)?|kj)', 1000],
    ['energy', '(?:جول(?:ا|ات)?|j)', 1],
    ['power', '(?:كيلو ?واط|كيلو ?وات|kw)', 1000],
    ['power', '(?:واط(?:ا)?|وات|w)', 1],
    ['freq', '(?:كيلو ?(?:هرتز|هيرتز)|khz)', 1000],
    ['freq', '(?:هرتز|هيرتز|hz)', 1],
    ['time', '(?:دقيقه|دقايق|min)', 60],
    ['time', '(?:ساعه|ساعات|h)', 3600],
    ['time', '(?:ثانيه|ثواني|ثوان|ثا|ث|sec|s)', 1],
    ['length', '(?:كيلو ?متر(?:ا|ات)?|كم|km)', 1000],
    ['length', '(?:سنتي ?متر(?:ا|ات)?|سنتمتر(?:ا|ات)?|سم|cm)', 0.01],
    ['length', '(?:ملي ?متر(?:ا|ات)?|ملم|مم|mm)', 0.001],
    ['length', '(?:امتار|متر(?:ا)?|م|m)', 1],
    ['pct', '(?:%|بالميه|بالمايه)', 1]
  ];
  const QUANTITY = new RegExp('(-?' + NUM + ')\\s*(?:' + UNIT_DEFS.map(u => '(' + u[1] + ')(?![a-zء-ي²^/])').join('|') + ')', 'g');

  const NAMES = {
    m: 'الكتلة', F: 'القوة', w: 'الوزن', a: 'التعجيل', v1: 'السرعة الابتدائية', v2: 'السرعة النهائية', v: 'السرعة',
    t: 'الزمن', d: 'المسافة', h: 'الارتفاع', W: 'الشغل', P: 'القدرة', KE: 'الطاقة الحركية', PE: 'الطاقة الكامنة',
    Ein: 'الطاقة الداخلة', Eout: 'الطاقة الخارجة', eff: 'الكفاءة', MA: 'الفائدة الميكانيكية', load: 'المقاومة',
    L: 'طول السطح المائل', dF: 'ذراع القوة', dR: 'ذراع المقاومة', lambda: 'الطول الموجي', f: 'التردد',
    T: 'درجة الحرارة', S: 'انطلاق الصوت', g: 'تعجيل الجاذبية'
  };
  const UNITS = {
    m: ['kg', 'كغم'], F: ['N', 'نيوتن'], w: ['N', 'نيوتن'], a: ['m/s²', 'م/ث²'], v1: ['m/s', 'م/ث'], v2: ['m/s', 'م/ث'],
    v: ['m/s', 'م/ث'], S: ['m/s', 'م/ث'], t: ['s', 'ثانية'], d: ['m', 'م'], h: ['m', 'م'], L: ['m', 'م'], lambda: ['m', 'م'], dF: ['m', 'م'], dR: ['m', 'م'],
    W: ['J', 'جول'], KE: ['J', 'جول'], PE: ['J', 'جول'], Ein: ['J', 'جول'], Eout: ['J', 'جول'], P: ['W', 'واط'],
    f: ['Hz', 'هرتز'], T: ['°C', '°C'], load: ['N', 'نيوتن'], eff: ['%', '%'], MA: ['', ''], g: ['m/s²', 'م/ث²']
  };

  // [المطلوب، المعطيات، الدالة، الصيغة، الصفحة، عنوان المصدر، المجال]
  const LAWS = [];
  const law = (target, need, fn, formula, page, heading, mode = '') => LAWS.push({ target, need: need.split(' '), fn, formula, page, heading, mode });
  const P_ACC = [18, 'السرعة وأنواعها ومفهوم التعجيل'];
  law('a', 'v2 v1 t', x => (x.v2 - x.v1) / x.t, 'a = (v₂ - v₁) / t', ...P_ACC);
  law('v2', 'v1 a t', x => x.v1 + x.a * x.t, 'v₂ = v₁ + a × t', ...P_ACC);
  law('v1', 'v2 a t', x => x.v2 - x.a * x.t, 'v₁ = v₂ - a × t', ...P_ACC);
  law('t', 'v2 v1 a', x => (x.v2 - x.v1) / x.a, 't = (v₂ - v₁) / a', ...P_ACC);
  const P_F = [25, 'قانون الحركة الثاني لنيوتن'];
  law('F', 'm a', x => x.m * x.a, 'F = m × a', ...P_F);
  law('m', 'F a', x => x.F / x.a, 'm = F / a', ...P_F);
  law('a', 'F m', x => x.F / x.m, 'a = F / m', ...P_F);
  const P_W = [27, 'وزن الجسم والجاذبية الأرضية'];
  law('w', 'm', x => x.m * x.g, 'w = m × g', ...P_W);
  law('m', 'w', x => x.w / x.g, 'm = w / g', ...P_W);
  const P_WORK = [36, 'الشغل الفيزيائي وقانونه'];
  law('W', 'F d', x => x.F * x.d, 'W = F × d', ...P_WORK);
  law('F', 'W d', x => x.W / x.d, 'F = W / d', ...P_WORK);
  law('d', 'W F', x => x.W / x.F, 'd = W / F', ...P_WORK);
  law('W', 'w d', x => x.w * x.d, 'W = w × d', ...P_WORK, 'lift');
  law('W', 'w h', x => x.w * x.h, 'W = w × h', ...P_WORK);
  law('W', 'm h', x => x.m * x.g * x.h, 'W = m × g × h', ...P_WORK, 'lift');
  const P_POW = [37, 'القدرة وقانونها'];
  law('P', 'W t', x => x.W / x.t, 'P = W / t', ...P_POW);
  law('W', 'P t', x => x.P * x.t, 'W = P × t', ...P_POW);
  law('t', 'W P', x => x.W / x.P, 't = W / P', ...P_POW);
  const P_KE = [39, 'الطاقة الحركية'];
  law('KE', 'm v', x => 0.5 * x.m * x.v * x.v, 'KE = ½ × m × v²', ...P_KE);
  law('m', 'KE v', x => 2 * x.KE / (x.v * x.v), 'm = 2KE / v²', ...P_KE);
  law('v', 'KE m', x => Math.sqrt(2 * x.KE / x.m), 'v = √(2KE / m)', ...P_KE);
  const P_PE = [40, 'الطاقة الكامنة'];
  law('PE', 'm h', x => x.m * x.g * x.h, 'PE = m × g × h', ...P_PE);
  law('PE', 'w h', x => x.w * x.h, 'PE = w × h', ...P_PE);
  law('h', 'PE m', x => x.PE / (x.m * x.g), 'h = PE / (m × g)', ...P_PE);
  law('m', 'PE h', x => x.PE / (x.g * x.h), 'm = PE / (g × h)', ...P_PE);
  const P_EFF = [52, 'كفاءة الآلة'];
  law('eff', 'Eout Ein', x => x.Eout / x.Ein * 100, 'η = (E_out / E_in) × 100%', ...P_EFF);
  law('Eout', 'eff Ein', x => x.eff * x.Ein / 100, 'E_out = η × E_in / 100', ...P_EFF);
  law('Ein', 'Eout eff', x => x.Eout * 100 / x.eff, 'E_in = E_out × 100 / η', ...P_EFF);
  law('MA', 'load F', x => x.load / x.F, 'MA = Load / Force', 46, 'العتلات والفائدة الميكانيكية');
  law('MA', 'L h', x => x.L / x.h, 'MA = L / h', 49, 'السطح المائل');
  law('MA', 'dF dR', x => x.dF / x.dR, 'MA = d_F / d_R', 46, 'قانون العتلات');
  const P_LEVER = [46, 'قانون العتلات'];
  law('F', 'load dR dF', x => x.load * x.dR / x.dF, 'F = (Load × d_R) / d_F', ...P_LEVER, 'lever');
  law('load', 'F dF dR', x => x.F * x.dF / x.dR, 'Load = (F × d_F) / d_R', ...P_LEVER, 'lever');
  law('dF', 'load dR F', x => x.load * x.dR / x.F, 'd_F = (Load × d_R) / F', ...P_LEVER, 'lever');
  law('dR', 'F dF load', x => x.F * x.dF / x.load, 'd_R = (F × d_F) / Load', ...P_LEVER, 'lever');
  const P_WAVE = [58, 'الحركة الموجية وسرعة الموجة'];
  law('v', 'lambda f', x => x.lambda * x.f, 'v = λ × f', ...P_WAVE);
  law('lambda', 'v f', x => x.v / x.f, 'λ = v / f', ...P_WAVE);
  law('f', 'v lambda', x => x.v / x.lambda, 'f = v / λ', ...P_WAVE);
  const P_ECHO = [63, 'انعكاس الصوت والصدى'];
  law('d', 'v t', x => x.v * x.t / 2, 'd = (v × t) / 2', ...P_ECHO, 'echo');
  law('t', 'd v', x => 2 * x.d / x.v, 't = 2d / v', ...P_ECHO, 'echo');
  law('v', 'd t', x => 2 * x.d / x.t, 'v = 2d / t', ...P_ECHO, 'echo');
  const P_SOUND = [63, 'سرعة الصوت ودرجة الحرارة'];
  law('S', 'T', x => 331 + 0.6 * x.T, 'S = 331 + 0.6 × T', ...P_SOUND);
  law('T', 'v', x => (x.v - 331) / 0.6, 'T = (S - 331) / 0.6', ...P_SOUND, 'temp');
  const P_DIST = [14, 'المسافة والانطلاق'];
  law('d', 'v t', x => x.v * x.t, 'd = v × t', ...P_DIST, 'uniform');
  law('t', 'd v', x => x.d / x.v, 't = d / v', ...P_DIST, 'uniform');
  law('v', 'd t', x => x.d / x.t, 'v = d / t', ...P_DIST, 'uniform');

  const TARGETS = [
    ['dF', '(?:ذراع|بعد) (?:ال)?قو[هت]'], ['dR', '(?:ذراع|بعد) (?:ال)?مقاوم'],
    ['eff', 'كفاء'], ['MA', 'فايده(?:ها)? ?(?:ال)?ميكانيك|الفايده الاليه'], ['lambda', 'طول\\S* ?(?:ال)?موجي'],
    ['KE', 'طاقت?\\S* ?(?:ال)?حركي'], ['PE', 'طاقت?\\S* ?(?:ال)?(?:كامن|وضع)'], ['T', 'درج\\S* (?:ال)?حرار'],
    ['S', 'انطلاق (?:ال)?صوت|سرعه (?:ال)?صوت'], ['Ein', 'طاقت?\\S* (?:ال)?داخل'], ['Eout', 'طاقت?\\S* (?:ال)?خارج'],
    ['a', 'تعجيل|تسارع'], ['m', 'كتل'], ['w', 'وزن|ثقل'], ['W', 'شغل'], ['P', 'قدر[هت]'], ['f', 'تردد'], ['F', 'قوه|قوت|محصله (?:ال)?قوي'],
    ['v', 'سرع|انطلاق'], ['t', 'زمن|(?:ال)?مده|وقت'], ['h', 'ارتفاع'], ['d', 'مساف|عمق'], ['load', 'مقاوم'], ['E', 'طاقه|طاقت']
  ];
  const ASK = /(?:^|[\s،,.؟?:(])(?:و|ف)?(?:احسب(?:ي)?|احسبوا|جد(?:ي)?|اوجد(?:ي)?|استخرج|حدد|ماهو|ماهي|ما|كم)(?=\s)/g;

  // «كم نيوتناً / جولاً / واطاً»: الوحدة بعد «كم» تدل على المطلوب
  const UNIT_ASKED = [[/^(?:كيلو ?)?نيوتن/, 'F'], [/^(?:كيلو ?)?جول/, 'E'], [/^(?:كيلو ?)?(?:واط|وات)/, 'P'],
    [/^(?:كيلو ?)?(?:هرتز|هيرتز)/, 'f'], [/^(?:ثانيه|ثواني|ثوان|دقيقه|ساعه)/, 't'], [/^(?:كيلو ?)?(?:متر|امتار)/, 'd'],
    [/^(?:كيلو ?)?(?:غرام|كغم|غم)/, 'm']];

  function findTargets(text, types) {
    const found = new Set();
    if (/بعد كم/.test(text) || /(?:^|\s)متي(?:\s|$)/.test(text)) found.add('t');
    if (/(?:^|\s)(?:كم|ما) (?:هو )?(?:بعد (?!كم)|يبعد|تبعد)/.test(text)) found.add('d');
    const pick = segment => {
      let best = null;
      for (const [key, pattern] of TARGETS) {
        const hit = segment.match(new RegExp(pattern));
        if (hit && (!best || hit.index < best.index)) best = { key, index: hit.index, end: hit.index + hit[0].length };
      }
      if (!best) return;
      // اسم يتبعه رقم مباشرة أو يسبقه رقم معطى لا مطلوب
      if (/\d/.test(segment.slice(0, best.index)) || /^\S*\s*(?:مقداره?ا?\s*)?-?\d/.test(segment.slice(best.end))) return;
      let key = best.key;
      if (key === 'v') {
        const tail = segment.slice(best.index);
        key = /نهايي/.test(tail) ? 'v2' : /ابتدايي/.test(tail) ? 'v1' : 'v';
      }
      found.add(key);
    };
    if (/(?:^|\s)كم (?:س|ت|ي)?قطع/.test(text)) found.add('d');
    for (const hit of text.matchAll(ASK)) {
      const segment = text.slice(hit.index + hit[0].length).split(/[،,؟?!:=]|\.(?!\d)| اذا | علما | حيث /)[0].slice(0, 60);
      const asked = /كم$/.test(hit[0]) && UNIT_ASKED.find(([re]) => re.test(segment.trim()));
      if (asked) {
        let key = asked[1];
        if (key === 'F' && /وزن/.test(text)) key = 'w';
        if (key === 'd' && /ارتفاع/.test(segment)) key = 'h';
        found.add(key);
        continue;
      }
      pick(segment);
      const second = segment.match(/ و(?:ما |كم )?(?=ال)(.*)$/);
      if (second) pick(second[1]);
    }
    if (!found.size) {
      const tail = text.match(/(?:^|[،,.]\s*)([^،,.؟?\d]{2,40})\s*[؟?]\s*$/);
      if (tail) pick(tail[1]);
    }
    if (!found.size) {
      // عنوان المسألة هو المطلوب بلا فعل سؤال: «كفاءة آلة …»، بشرط ألا تكون الكمية معطاة
      const head = text.match(/^(?:ال)?(كفاء|فايده|تعجيل|شغل|قدره|وزن|تردد)/);
      const key = head && { كفاء: 'eff', فايده: 'MA', تعجيل: 'a', شغل: 'W', قدره: 'P', وزن: 'w', تردد: 'f' }[head[1]];
      const type = { a: 'accel', W: 'energy', P: 'power', w: 'force', f: 'freq', eff: 'pct' }[key];
      if (key && !types.has(type)) found.add(key);
    }
    return [...found];
  }

  function lastMarker(prefix, markers) {
    let best = null, at = -1;
    for (const [role, re] of markers) {
      for (const hit of prefix.matchAll(new RegExp(re, 'g'))) if (hit.index >= at) { at = hit.index; best = role; }
    }
    return best;
  }

  function physics(query) {
    let text = joinThousands(clean(query))
      .replace(/(دقيقت|ساعت|ثانيت)(?:ين|ان)(?![ء-ي])/g, (m, u) => '2 ' + ({ دقيقت: 'دقيقه', ساعت: 'ساعه', ثانيت: 'ثانيه' })[u])
      .replace(/نصف (دقيقه|ساعه)/g, '0.5 $1')
      .replace(/ربع ساعه/g, '0.25 ساعه')
      .replace(/(لمده|خلال) (دقيقه|ساعه|ثانيه)(?: واحده)?(?![ء-ي])/g, '$1 1 $2')
      .replace(/(درج\S* (?:ال)?حرار\S*(?: الهواء)?(?: هي| تساوي)? )(-?\d+(?:\.\d+)?)(?!\d|\.\d|\s*(?:°|درجه|سيليز|سليز|سلسي|سيلسي|مي))/g, '$1$2 سيليزيه')
      .replace(new RegExp('من (' + NUM + ') (الي|حتي) (' + NUM + ')(\\s*(?:م|متر|كم)\\s*/\\s*(?:ثانيه|ث|ساعه|س)(?![ء-ي²2]))', 'g'), 'من $1$4 $2 $3$4');

    if (!/\d/.test(text) || /تلميح|لا تعط/.test(text)) return null;
    if (/اشرح|وضح|عرف |علل|لماذا|اذكر|قارن|ما الفرق|ما معني|وحده قياس|ما وحده|نص قانون|المقصود|يقصد/.test(text) &&
        !/احسب|اوجد|(?:^|\s)جد\s/.test(text)) return null;

    const list = [];
    let previousEnd = 0;
    for (const hit of text.matchAll(QUANTITY)) {
      const index = hit.slice(2).findIndex(Boolean);
      const [type, , factor] = UNIT_DEFS[index];
      list.push({ type, value: Number(hit[1]) * factor, raw: Number(hit[1]), factor, unit: hit[index + 2],
        prefix: text.slice(previousEnd, hit.index) });
      previousEnd = hit.index + hit[0].length;
    }
    if (!list.length) return null;

    const targets = findTargets(text, new Set(list.map(q => q.type)));
    if (/ازاح/.test(text)) return null;
    if (targets.length > 1) return refuse('حدّد مطلوباً واحداً في كل سؤال: ' + targets.map(k => NAMES[k] || 'الطاقة').join(' أم ') + '؟');
    let target = targets[0];
    const rest = text.replace(QUANTITY, ' ');
    if (/\d/.test(rest)) return refuse('في السؤال رقم بلا وحدة أو بوحدة لا أعرفها. اكتب كل قيمة مع وحدتها (كغم، نيوتن، م/ث، ثانية).');
    if (/عمودي/.test(text) && /قوه|شغل/.test(text)) return refuse('القوة العمودية على اتجاه الحركة لا تنجز شغلاً. تأكد من اتجاه القوة قبل الحساب.');
    // الاحتكاك يُعفى حين يصرّح السؤال بإهماله. نفي الإهمال (ليس، لم، لا في الجملة نفسها، أو غير وأخواتها قريبة) يمنع الحساب.
    const DRAG = '(?:(?:ال)?احتكاك|مقاومه الهواء)';
    const present = text.replace(new RegExp('(?:بدون|بلا|عديم|عديمه|دون|لا يوجد) (?:قوه |قوي )?' + DRAG, 'g'), ' ');
    const kept = present.replace(new RegExp('(?:اهمال|اهملنا|اهمل) (?:قوه |قوي )?' + DRAG + '(?: و' + DRAG + ')?|' + DRAG + ' (?:ال)?مهمله?', 'g'), ' ');
    // «ليس بدون احتكاك» تُفحص في النص الأصلي لأن present يحذف «بدون احتكاك»
    const doubled = new RegExp('(?<![ء-ي])[وف]?(?:ليس|ليست|لم|لا|لن|غير) (?:[^ ]+ ){0,2}(?:بدون|بلا|دون|عديم|عديمه) (?:قوه |قوي )?' + DRAG);
    const DROPPED = '(?:احتكاك|مقاومه الهواء|همل|همال)';
    const negated = new RegExp('(?<![ء-ي])[وف]?(?:(?:ليس|ليست|لم|لا|لن)(?![ء-ي])(?:[^.؛،,؟?]|\\.(?=\\d))*' + DROPPED + '|(?:غير|عدم|دون|بدون|بلا) [^ ]*' + DROPPED +
      // قبل الإهمال تُقبل كلمتان بينهما، أما قبل الاحتكاك فالملاصقة فقط
      '|(?:عدم|دون|بدون|بلا) (?:[^ ]+ ){1,2}[^ ]*(?:همل|همال))|' +
      // «ما» نافية مع كان/تم/يمكن أو فعل الإهمال فقط، لا في «اذا ما» ولا «ما الاحتكاك»
      '(?<!اذا )(?<![ء-ي])[وف]?ما (?:(?:كان|تم|يمكن) (?:[^ ]+ )?[^ ]*' + DROPPED + '|[ينت]?همل|اهمل)|' +
      DRAG + '[،,]? (?:و?ه[وي] )?(?:ليس|ليست|لم|لا|لن|غير)(?![ء-ي])');
    const resisted = new RegExp(DRAG).test(kept) || (new RegExp(DRAG).test(text) && (doubled.test(text) || negated.test(present)));
    if (list.some(q => q.type === 'force') && (resisted || /(?:عكس|ضد) (?:ال)?(?:اتجاه|حرك)|معاكس/.test(text)))
      return refuse('في السؤال قوة تعاكس الحركة، وإشارتها تغيّر الجواب. حدّد القوة المحصلة واتجاهها، ثم اسأل عنها وحدها.');
    if (/القمر|المريخ|الكواكب|كوكب/.test(text) && !list.some(q => q.type === 'accel')) return refuse('أحتاج مقدار تعجيل الجاذبية في ذلك المكان.');
    if (!target && list.length < 2 && !/احسب|اوجد|(?:^|\s)جد\s/.test(text)) return null;
    if (!target) return refuse('ما المطلوب حسابه؟ اذكره بالاسم، مثل «احسب التعجيل».');

    const startsAtRest = /من (?:حاله )?(?:ال)?سكون|(?:جسم|صندوق|عربه|سياره) ساكن/.test(text);
    const stops = /توقف|تتوقف|يتوقف|سكنت|فسكن|ثم سكن|حتي سكن|الي (?:حاله )?(?:ال)?سكون/.test(text);
    const echo = /صدي|الصدي|ارتد|انعكس الصوت|عاد الصوت/.test(text);
    const wave = /موج|تردد|هرتز|hz/.test(text) && !echo;
    const accelContext = ['a', 'v1', 'v2'].includes(target) || startsAtRest || stops || /تعجيل|تسارع/.test(text.replace(/تعجيل (?:ال)?(?:جاذبيه|ارضي)/g, ''));
    if (target === 'v' && accelContext && !echo) target = 'v2';

    const given = {}, shown = [], speeds = [];
    let conflict = null;
    const put = (key, value) => {
      if (key in given && Math.abs(given[key] - value) > 1e-9) conflict = key;
      given[key] = value;
    };
    for (const q of list) {
      const p = q.prefix;
      let key = { mass: 'm', freq: 'f', temp: 'T', pct: 'eff', time: 't' }[q.type];
      if (q.type === 'accel') key = /جاذبيه|الارضي|(?:^|\s)g\s*=?/.test(p) || /n|نيوتن/.test(q.unit) ? 'g' : 'a';
      if (q.type === 'force') key = lastMarker(p, [['F', 'قوه|قوت'], ['load', 'مقاوم'], ['w', 'وزن|ثقل']]) || 'F';
      if (q.type === 'energy') {
        key = lastMarker(p, [['Ein', 'داخل|مبذول|المعطي|المجهز|اعطيت|زودت'], ['Eout', 'خارج|الناتج|المفيد|انتج|اعطت'], ['KE', 'حركيه'], ['PE', 'كامنه|الوضع'], ['W', 'شغل']]) || 'W';
        if (target === 'eff' && key === 'W') key = lastMarker(p, [['Eout', 'منجز']]) || 'W';
      }
      if (q.type === 'power') key = 'P';
      if (q.type === 'length') {
        key = lastMarker(p, [['lambda', 'موجي'], ['h', 'ارتفاع'], ['d', 'مساف|عمق|بعد|يبعد'], ['L', 'طول'], ['arm', 'ذراعها'],
          ['dF', '(?:ذراع(?:ها)?|بعد) (?:ال)?قو'], ['dR', '(?:ذراع(?:ها)?|بعد) (?:ال)?مقاوم']]) || 'd';
        if (key === 'arm') {
          const owner = shown.filter(s => s.key === 'load' || s.key === 'F').pop();
          key = !owner ? 'd' : owner.key === 'load' ? 'dR' : 'dF';
        }
        if (key === 'L' && wave) key = 'lambda';
        if (key === 'L' && !/مايل/.test(text)) key = 'd';
      }
      if (q.type === 'speed') { speeds.push({ q, role: lastMarker(p, [['v1', '(?:^|\\s)من(?=\\s*$)|ابتدايي|كانت'], ['v2', '(?:^|\\s)(?:الي|حتي)(?=\\s)|نهايي|اصبح|صارت|صار |بلغ|تصبح|يصبح|وصل|تصل|ثم ']]) }); continue; }
      put(key, q.value);
      shown.push({ key, q });
    }

    if (speeds.length) {
      if (accelContext && !echo) {
        if (speeds.length > 2) conflict = 'v';
        else if (speeds.length === 2) {
          const [a, b] = speeds;
          if (!a.role && b.role) a.role = b.role === 'v1' ? 'v2' : 'v1';
          if (!b.role && a.role) b.role = a.role === 'v1' ? 'v2' : 'v1';
          if (!a.role || a.role === b.role) conflict = 'v';
        } else {
          const only = speeds[0];
          if (startsAtRest) only.role = 'v2';
          else if (stops) only.role = 'v1';
          else if (!only.role) only.role = target === 'v1' ? 'v2' : 'v1';
        }
      } else {
        if (speeds.length > 1) conflict = 'v';
        speeds[0].role = 'v';
      }
      for (const s of speeds) {
        const key = s.role || 'v';
        put(key, s.q.value);
        shown.push({ key, q: s.q });
      }
    }
    if (conflict) return refuse('وردت أكثر من قيمة لـ«' + (NAMES[conflict] || conflict) + '» ولا أعرف دور كل منها. اسأل عن جسم واحد وحالة واحدة.');

    // المعطيات الضمنية من الكلمات (اختيارية: لا تُعدّ معطى غير مستعمل)
    const implied = {};
    if (accelContext && !echo) {
      if (startsAtRest && !('v1' in given)) implied.v1 = 0;
      if (stops && !('v2' in given)) implied.v2 = 0;
    }
    if (target === 'F' && 'W' in given === false && 'w' in given) return refuse('لحساب القوة أحتاج التعجيل مع الكتلة، أو الشغل مع المسافة.');
    if (target === 'E') target = /حركي/.test(text) ? 'KE' : /كامن/.test(text) ? 'PE' : 'W';
    if (target === 'h' && !('PE' in given)) target = 'd';
    if (target === 'v' && /صوت/.test(text) && 'T' in given) target = 'S';
    if (target === 'S' && !('T' in given)) target = 'v';
    if (target in given) return refuse('«' + NAMES[target] + '» معطاة في السؤال. ما المطلوب حسابه؟');

    for (const [key, value] of Object.entries(given)) {
      if (['m', 't', 'g', 'd', 'h', 'L', 'dF', 'dR', 'lambda', 'f', 'load', 'Ein'].includes(key) && !(value > 0))
        return refuse('قيمة «' + NAMES[key] + '» يجب أن تكون أكبر من صفر.');
    }

    const keys = Object.keys(given).filter(k => k !== 'g');
    const values = { g: 9.8, ...implied, ...given };
    const candidates = LAWS.filter(l => l.target === target &&
      (l.mode === 'echo' ? echo : l.mode === 'uniform' ? !echo && !wave && !accelContext : l.mode === 'temp' ? /صوت/.test(text) : l.mode === 'lift' ? /رفع|يرتفع|صعد|تسلق/.test(text) && !/افقي/.test(text) : l.mode === 'lever' ? /عتله|ذراع|مرتكز/.test(text) : !(echo && ['d', 't', 'v'].includes(target))));
    const fits = candidates.filter(l => l.need.every(n => n in values) && keys.every(k => l.need.includes(k)) &&
      (!('g' in given) || /g|m ×|PE|w/.test(l.formula)));

    if (fits.length !== 1) {
      if (accelContext && ['d', 't'].includes(target) && /تعجيل|تسارع|سكون/.test(text) && !candidates.some(l => l.need.every(n => n in values)))
        return refuse('مسائل المسافة أو الزمن مع التعجيل لا أحلّها آلياً بعد.');
      if (!candidates.length) return refuse('لا أملك قانوناً أحسب به هذا المطلوب من هذه المعطيات.');
      const score = l => l.need.filter(n => n in values).length;
      const best = [...candidates].sort((a, b) => score(b) - score(a))[0];
      const missing = best.need.filter(n => !(n in values)).map(n => NAMES[n]);
      const have = best.need.filter(n => n in values).map(n => NAMES[n]);
      if (missing.length) return refuse('لحساب ' + NAMES[target] + ' أحتاج ' + missing.join(' و') + (have.length ? ' مع ' + have.join(' و') : '') + '.');
      return refuse('المعطيات أكثر مما يحتاجه حساب ' + NAMES[target] + ' أو لا تنسجم مع قانون واحد. تأكد من المطلوب ومن كل قيمة.');
    }

    const chosen = fits[0];
    const result = chosen.fn(values);
    if (!Number.isFinite(result)) return refuse('لا يمكن القسمة على صفر. راجع قيم المسألة.');
    if (['m', 't', 'd', 'h', 'lambda', 'f', 'load', 'Ein'].includes(target) && !(result > 0))
      return refuse('الناتج غير معقول فيزيائياً (' + NAMES[target] + ' غير موجبة). راجع القيم.');
    if (target === 'eff' && (result > 100 || result < 0)) return refuse('الطاقة الخارجة لا تزيد على الداخلة. راجع القيمتين.');

    const [symbolUnit, arabicUnit] = UNITS[target];
    const value = round(result);
    const usesG = /g/.test(chosen.formula);
    const data = shown.map(s => NAMES[s.key] + ' = ' + fmt(values[s.key]) + ' ' + UNITS[s.key][1] +
      (s.q.factor !== 1 ? ' (من ' + fmt(s.q.raw) + ' ' + s.q.unit + ')' : ''));
    for (const n of chosen.need) if (n in implied) data.push(NAMES[n] + ' = 0 ' + UNITS[n][1]);
    if (usesG) data.push('g = ' + fmt(values.g) + ' م/ث²');
    const substitution = chosen.need.map(n => NAMES[n] + ' = ' + fmt(values[n])).join('، ') + (usesG ? '، g = ' + fmt(values.g) : '');
    const answerText = NAMES[target] + ' ' + eq(result) + ' ' + fmt(result) + (arabicUnit ? ' ' + arabicUnit : '') +
      (symbolUnit && symbolUnit !== arabicUnit ? ' (' + symbolUnit + ')' : '');
    return solved({
      subject: 'physics', topic: NAMES[target], target, value, unit: symbolUnit,
      page: chosen.page, heading: chosen.heading, rule: ltr(chosen.formula),
      content: '**' + answerText + '.**\nالقانون: ' + ltr(chosen.formula),
      steps: [
        step('المعطيات بالنظام الدولي', data.join('، '), 'نحوّل كل قيمة إلى وحدات النظام الدولي قبل التعويض.'),
        step('اختيار القانون', ltr(chosen.formula), 'هو القانون الذي تكفي معطيات السؤال لحساب مطلوبه.'),
        step('التعويض والناتج', substitution + ' ← <strong>' + answerText + '</strong>', 'نعوّض القيم في القانون ونكتب الوحدة مع الناتج.')
      ]
    });
  }

  // ---------------- الرياضيات ----------------
  const LENGTH_UNIT = /\d\s*(سم|مم|كم|متر|امتار|م|cm|mm|km|m)(?![a-zء-ي.])/g;
  const LENGTH_LABEL = { cm: 'سم', mm: 'مم', km: 'كم', m: 'م', متر: 'م', امتار: 'م' };
  function lengthUnit(text) {
    const set = new Set([...text.matchAll(LENGTH_UNIT)].map(m => LENGTH_LABEL[m[1]] || m[1]));
    return set.size > 1 ? null : [...set][0] || '';
  }
  const numbersIn = text => (text.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  const PAGES = {
    math: {
      stats: [148, 'مقاييس النزعة المركزية والمدى'], pythagoras: [41, 'نظرية فيثاغورس'], slope: [129, 'ميل المستقيم'],
      distance: [46, 'المسافة بين نقطتين'], linear: [75, 'حل معادلات الدرجة الأولى'], linear2: [79, 'معادلات بعدة خطوات'],
      abs: [80, 'معادلات القيمة المطلقة'], quadratic: [83, 'معادلات الدرجة الثانية'], power: [14, 'خصائص القوى'],
      negative: [10, 'القوى السالبة'], order: [6, 'ترتيب العمليات'], root: [30, 'الجذور التربيعية'],
      cylinder: [114, 'الأسطوانة والمخروط'], sphere: [115, 'الكرة'], area: [118, 'مساحة الأشكال المستوية'], angle: [98, 'علاقة الزوايا'], fraction: [6, 'العمليات على الأعداد النسبية']
    },
    g5: {
      add: [26, 'جمع الأعداد وطرحها'], mult: [50, 'ضرب الأعداد'], div: [63, 'قسمة الأعداد'], decimal: [108, 'جمع الأعداد العشرية وطرحها'],
      fraction: [102, 'جمع الكسور وطرحها'], fractionMult: [111, 'ضرب الكسور الاعتيادية'], lcm: [136, 'القاسم والمضاعف المشترك'],
      round: [14, 'تقريب الأعداد'], roundDecimal: [86, 'تقريب الكسور العشرية'], sqrt: [130, 'الجذر التربيعي'], cbrt: [133, 'الجذر التكعيبي'],
      area: [170, 'مساحة المثلث'], angle: [167, 'مجموع زوايا المثلث'], stats: [189, 'الوسط والوسيط والمنوال والمدى'],
      mass: [173, 'وحدات الكتلة'], time: [176, 'التحويل بين وحدات الزمن'], power: [127, 'الصورة الأسية'], order: [26, 'العمليات على الأعداد']
    }
  };
  const src = (g5, key) => {
    const [page, heading] = (g5 ? PAGES.g5 : PAGES.math)[key];
    return { page, heading };
  };

  // الأعداد المتجاورة (بفواصل أو «و») تكوّن قائمة قيم؛ غير ذلك قد يكون وصفاً أو عدداً للقيم
  function singleList(text) {
    const runs = text.match(/-?\d+(?:\.\d+)?(?:(?:\s*[،,؛]\s*|\s+و\s*|\s+)-?\d+(?:\.\d+)?)*/g) || [];
    return runs.length === 1 ? numbersIn(runs[0].replace(/,/g, ' ')) : null;
  }
  const DESCRIBED = /منها|منهم|احدها|احدهما|المجهول|الاخر|الرابع|الخامس|مجموع|اضيف|اضفنا|حذف|(?<![ء-ي])(?:هو|يساوي|اصبح)(?![ء-ي])|=|(?:ثلاثه|اربعه|خمسه|سته|سبعه|ثمانيه|تسعه|عشره)(?![ء-ي])|(?<![ء-ي])[سص](?![ء-ي])|[a-z]/;

  function statistics(text, g5) {
    const kinds = [['mean', 'الوسط الحسابي', /(?:ال)?وسط(?: ال?حسابي)?(?![ء-ي])|(?:ال)?متوسط|(?:ال)?معدل/], ['median', 'الوسيط', /وسيط/],
      ['mode', 'المنوال', /منوال/], ['range', 'المدى', /(?:^|\s)(?:ال)?مدي(?![ء-ي])/]].filter(k => k[2].test(text));
    if (!kinds.length || !/\d/.test(text) || /تكرار|جدول|ساق|قطاع|احتمال/.test(text)) return null;
    if (kinds.length > 1) return refuse('اطلب مقياساً واحداً في كل سؤال: الوسط أو الوسيط أو المنوال أو المدى.');
    const [key, name] = kinds[0];
    const nums = singleList(text);
    if (!nums || DESCRIBED.test(text)) return refuse('أحسب ' + name + ' حين تُكتب القيم كلها في قائمة واحدة، مثل «' + name + ' للقيم 4، 6، 8». هذه الصيغة تصف المقياس أو عدد القيم.');
    if (nums.length < 2) return refuse('أحتاج قيمتين على الأقل لحساب ' + name + '.');
    const sorted = [...nums].sort((a, b) => a - b), n = sorted.length;
    let value, how;
    if (key === 'mean') {
      const sum = round(nums.reduce((s, x) => s + x, 0));
      value = sum / n;
      how = 'مجموع القيم ' + fmt(sum) + ' ÷ عددها ' + n;
    } else if (key === 'median') {
      value = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
      how = n % 2 ? 'القيمة الوسطى بعد الترتيب' : 'معدل القيمتين الوسطيين ' + fmt(sorted[n / 2 - 1]) + ' و' + fmt(sorted[n / 2]);
    } else if (key === 'range') {
      value = sorted[n - 1] - sorted[0];
      how = 'أكبر قيمة ' + fmt(sorted[n - 1]) + ' - أصغر قيمة ' + fmt(sorted[0]);
    } else {
      const count = new Map();
      for (const x of sorted) count.set(x, (count.get(x) || 0) + 1);
      const top = Math.max(...count.values());
      const modes = [...count].filter(([, c]) => c === top).map(([x]) => x);
      if (top === 1 || (modes.length === count.size && count.size > 1)) return refuse('لا يوجد منوال لأن القيم تتكرر بالتساوي.');
      value = modes.length === 1 ? modes[0] : modes;
      how = 'القيمة الأكثر تكراراً (' + top + ' مرات)';
    }
    const list = [value].flat().map(fmt);
    const clean6 = Array.isArray(value) ? value : round(value);
    return solved({
      ...src(g5, 'stats'), topic: name, target: key, value: clean6, unit: '', rule: how,
      content: '**' + name + ' ' + eq([value].flat()[0]) + ' ' + list.join(' و ') + '.**\n' + how + '.',
      steps: [step('ترتيب القيم', sorted.map(fmt).join('، '), 'الترتيب يسهّل قراءة القيم.'),
        step('حساب ' + name, how + ' ← ' + list.join(' و '), 'نطبّق تعريف المقياس.')]
    });
  }

  function pythagoras(text) {
    if (!/فيثاغور|مثلث.*قايم|قايم.*مثلث|وتر(?![ء-ي])|وتره/.test(text) || /°|قياس|مساح[هت]|محيط|عكس|متوازي|دايره|حجم|ضعف|امثال|مجموع|الفرق/.test(text) ||
        /زاوي|زوايا/.test(text.replace(/قايم(?:ه)? الزاويه/g, ''))) return null;
    const nums = numbersIn(text);
    if (!nums.length || nums.length > 2) return null;
    const unit = lengthUnit(text);
    if (unit === null) return refuse('اكتب الطولين بالوحدة نفسها.');
    if (nums.some(n => !(n > 0))) return refuse('الأطوال يجب أن تكون أعداداً موجبة.');
    const filler = '(?:\\s*(?:طوله|طولها|يساوي|مقداره|قياسه|فيه|في (?:ال)?مثلث(?: (?:ال)?قايم)?(?: الزاويه)?|هو|=|:))*\\s*';
    const hit = text.match(new RegExp('وتر(?:ه|ها)?' + filler + '(' + NUM + ')')) || text.match(new RegExp('(' + NUM + ')\\s*(?:سم|م|كم|مم|cm|m)?\\s*(?:طول )?(?:لل|ال)وتر(?!\\s*\\d)'));
    const askHyp = /(?:ما|احسب|جد|اوجد|كم)(?: هو| مقدار| قياس)?(?: طول)? (?:ال)?وتر(?!\S*\s*\d)/.test(text);
    const askLeg = /الاخر|المتبقي|الثالث|الثاني|المجهول|(?:ما|احسب|جد|اوجد|كم)(?: هو| مقدار)?(?: طول)? (?:الضلع|القاعده|الارتفاع)/.test(text);
    if (nums.length < 2) return askHyp || askLeg ? refuse('أحتاج طولَي ضلعين من المثلث القائم لحساب الثالث.') : null;
    const suffix = unit ? ' ' + unit : '';
    let value, content, steps;
    if (hit && !askHyp && askLeg) {
      const c = Number(hit[1]), a = nums[0] === c ? nums[1] : nums[0];
      if (a >= c) return refuse('الوتر أطول من كل ضلع قائم. راجع الطولين.');
      const square = round(c * c - a * a);
      value = round(Math.sqrt(square));
      content = '**طول الضلع الآخر ' + eq(value) + ' ' + fmt(value) + suffix + '.**\nمربع الضلع المطلوب = ' + fmt(c) + '² − ' + fmt(a) + '² = ' + fmt(square) + '.';
      steps = [step('القانون', ltr('b² = c² - a²'), 'مربع الوتر يساوي مجموع مربعي الضلعين القائمين.'),
        step('التعويض', ltr('b² = ' + fmt(c) + '² - ' + fmt(a) + '² = ' + fmt(square)), 'نطرح مربع الضلع المعلوم من مربع الوتر.'),
        step('الجذر الموجب', ltr('b = √' + fmt(square) + ' ' + eq(value) + ' ' + fmt(value)) + suffix, 'الأطوال موجبة دائماً.')];
    } else if (askHyp && !hit) {
      const [a, b] = nums, square = round(a * a + b * b);
      value = round(Math.sqrt(square));
      content = '**طول الوتر c ' + eq(value) + ' ' + fmt(value) + suffix + '.**\nc² = ' + fmt(a) + '² + ' + fmt(b) + '² = ' + fmt(square) + '.';
      steps = [step('القانون', ltr('c² = a² + b²'), 'مربع الوتر يساوي مجموع مربعي الضلعين القائمين.'),
        step('التعويض', ltr('c² = ' + fmt(a) + '² + ' + fmt(b) + '² = ' + fmt(square)), 'نربّع الضلعين ونجمعهما.'),
        step('الجذر الموجب', ltr('c = √' + fmt(square) + ' ' + eq(value) + ' ' + fmt(value)) + suffix, 'الأطوال موجبة دائماً.')];
    } else return refuse('أيّ الطولين هو الوتر، وما الضلع المطلوب؟ اكتب مثلاً «الوتر 13 سم والضلع 5 سم، ما الضلع الآخر؟».');
    return solved({ ...src(false, 'pythagoras'), topic: 'فيثاغورس', target: hit ? 'leg' : 'hypotenuse', value, unit, content, steps, rule: ltr('c² = a² + b²') });
  }

  function points(text) {
    const pts = [...text.matchAll(/\(\s*(-?\d+(?:\.\d+)?)\s*[,،]\s*(-?\d+(?:\.\d+)?)\s*\)/g)].map(m => [Number(m[1]), Number(m[2])]);
    const slope = /ميل/.test(text), distance = /مساف|البعد|طول القطعه/.test(text);
    if (!slope && !distance) return null;
    if (pts.length !== 2) return pts.length ? refuse('أحتاج نقطتين بصيغة (x, y).') : null;
    if (slope && distance) return refuse('اطلب الميل أو المسافة، واحداً في كل سؤال.');
    const [[x1, y1], [x2, y2]] = pts, dx = round(x2 - x1), dy = round(y2 - y1);
    const p = n => (n < 0 ? '(' + fmt(n) + ')' : fmt(n));
    if (slope) {
      if (!dx) return { content: '**الميل غير معرّف لأن المستقيم رأسي.**', sources: [src(false, 'slope')], meta: { subjectKey: 'math', direct: true, skipAutoDiagram: true } };
      const value = round(dy / dx);
      return solved({ ...src(false, 'slope'), topic: 'ميل المستقيم', target: 'slope', value, unit: '', rule: ltr('m = (y₂ - y₁) / (x₂ - x₁)'),
        content: '**ميل المستقيم m ' + eq(value) + ' ' + fmt(value) + '.**\n' + ltr('m = (y₂ - y₁) / (x₂ - x₁)'),
        steps: [step('القانون', ltr('m = (y₂ - y₁) / (x₂ - x₁)'), 'الميل هو التغير الصادي على التغير السيني.'),
          step('التعويض', ltr('m = (' + fmt(y2) + ' - ' + p(y1) + ') / (' + fmt(x2) + ' - ' + p(x1) + ') = ' + fmt(dy) + ' / ' + fmt(dx) + ' ' + eq(value) + ' ' + fmt(value)), 'نطرح إحداثيات النقطة الأولى من الثانية بالترتيب نفسه.')] });
    }
    const square = round(dx * dx + dy * dy), value = round(Math.sqrt(square));
    return solved({ ...src(false, 'distance'), topic: 'المسافة بين نقطتين', target: 'distance', value, unit: '', rule: ltr('d = √(Δx² + Δy²)'),
      content: '**المسافة d ' + eq(value) + ' ' + fmt(value) + '.**\n' + ltr('d = √(Δx² + Δy²)'),
      steps: [step('الفرقان', ltr('Δx = ' + fmt(dx) + ' , Δy = ' + fmt(dy)), 'نجد التغير الأفقي والرأسي.'),
        step('التعويض', ltr('d = √(' + fmt(dx * dx) + ' + ' + fmt(dy * dy) + ') = √' + fmt(square) + ' ' + eq(value) + ' ' + fmt(value)), 'نطبّق فيثاغورس على فرقي الإحداثيات.')] });
  }

  const SHAPES = [['cylinder', /اسطوان/, 'الأسطوانة'], ['cone', /مخروط/, 'المخروط'], ['sphere', /(?:^|\s)(?:ال)?كره|كرويه/, 'الكرة'],
    ['triangle', /مثلث/, 'المثلث'], ['rectangle', /مستطيل/, 'المستطيل']];
  const ROLE_NAMES = { r: 'نصف القطر', D: 'القطر', h: 'الارتفاع', b: 'القاعدة', L: 'الطول', W: 'العرض', V: 'الحجم', A: 'المساحة', P: 'المحيط' };
  const ROLES = [['r', 'نصف (?:ال)?قطر'], ['D', '(?<!نصف )(?<!نصف ال)قطر'], ['h', 'ارتفاع'], ['b', 'قاعد'], ['L', 'طول'], ['W', 'عرض'],
    ['V', 'حجم'], ['A', 'مساح'], ['P', 'محيط']];
  // لكل شكل: [المطلوب، المعطيات، الدالة، الصيغة]
  const GEOMETRY = {
    triangle: [['A', 'b h', (x) => x.b * x.h / 2, 'A = ½ × b × h'], ['b', 'A h', x => 2 * x.A / x.h, 'b = 2A / h'], ['h', 'A b', x => 2 * x.A / x.b, 'h = 2A / b']],
    rectangle: [['A', 'L W', x => x.L * x.W, 'A = L × W'], ['P', 'L W', x => 2 * (x.L + x.W), 'P = 2 × (L + W)'],
      ['L', 'A W', x => x.A / x.W, 'L = A / W'], ['W', 'A L', x => x.A / x.L, 'W = A / L'],
      ['L', 'P W', x => x.P / 2 - x.W, 'L = P/2 - W'], ['W', 'P L', x => x.P / 2 - x.L, 'W = P/2 - L']],
    cylinder: [['V', 'r h', (x, pi) => pi * x.r * x.r * x.h, 'V = π r² h'], ['h', 'V r', (x, pi) => x.V / (pi * x.r * x.r), 'h = V / (π r²)'],
      ['r', 'V h', (x, pi) => Math.sqrt(x.V / (pi * x.h)), 'r = √(V / (π h))']],
    cone: [['V', 'r h', (x, pi) => pi * x.r * x.r * x.h / 3, 'V = (1/3) π r² h'], ['h', 'V r', (x, pi) => 3 * x.V / (pi * x.r * x.r), 'h = 3V / (π r²)'],
      ['r', 'V h', (x, pi) => Math.sqrt(3 * x.V / (pi * x.h)), 'r = √(3V / (π h))']],
    sphere: [['V', 'r', (x, pi) => 4 * pi * x.r * x.r * x.r / 3, 'V = (4/3) π r³']]
  };

  function geometry(text, g5) {
    const shapes = SHAPES.filter(s => s[1].test(text));
    if (!shapes.length || !/\d/.test(text) || !/حجم|مساح|محيط|ارتفاع|قاعد|طول|عرض|قطر/.test(text)) return null;
    // ما لا تغطيه هذه القوانين: لا نخمّن
    if (shapes.length > 1 || /بدلاله|جانبي|سطحي|كليه|مجموع|ضلع|ضعف|امثال|مثلي|يزيد|ينقص|زاد|نقص|اكثر|اقل|الفرق|سعر|تكلف|كلف|بلاط|لتر|سعه|كثاف|نسبه|متوازي|منحرف|مربع(?![ء-ي])|زاوي|زوايا/.test(
      text.replace(/(سم|مم|كم|متر|م) ?(?:مربع|مكعب)(?:ا|ه)?/g, '$1').replace(/قايم(?:ه)? الزاويه/g, ''))) return null;
    const [shape, , name] = shapes[0];
    const usesSevens = /22\s*\/\s*7/.test(text);
    const body = text
      .replace(/(?:π|باي|النسبه الثابته|ط)\s*=?\s*(?:3\.14|22\s*\/\s*7)|3\.14|22\s*\/\s*7/g, ' ')
      .replace(/(سم|مم|كم|متر|م|cm|mm|km|m) ?(?:مربع(?:ا|ه)?|\^ ?2|2(?!\d))/g, '$1²')
      .replace(/(سم|مم|كم|متر|م|cm|mm|km|m) ?(?:مكعب(?:ا|ه)?|\^ ?3|3(?!\d))/g, '$1³')
      .replace(/(قطر\S*)(?: ال)? ?قاعد\S*/g, '$1')
      .replace(/طول (?=(?:ال)?(?:قاعد|نصف|قطر|ارتفاع|عرض))/g, '');
    const given = {}, units = new Set(), used = new Set();
    let previousEnd = 0, problem = '';
    for (const hit of body.matchAll(/(-?\d+(?:\.\d+)?)\s*(?:(سم|مم|كم|متر|امتار|م|cm|mm|km|m)([²³])?(?![a-zء-ي]))?/g)) {
      const prefix = body.slice(previousEnd, hit.index);
      previousEnd = hit.index + hit[0].length;
      let role = null, at = -1;
      for (const [key, pattern] of ROLES) {
        for (const m of prefix.matchAll(new RegExp(pattern, 'g'))) if (m.index >= at) { at = m.index; role = key; }
      }
      const power = hit[3] === '²' ? 'A' : hit[3] === '³' ? 'V' : null;
      if (!role) role = power;
      if (!role || (power && power !== role) || (hit[2] && !power && (role === 'A' || role === 'V'))) { problem = 'role'; continue; }
      if (role in given) problem = 'twice';
      given[role] = Number(hit[1]);
      if (hit[2]) units.add(LENGTH_LABEL[hit[2]] || hit[2]);
    }
    for (const [key, pattern] of ROLES) if (new RegExp(pattern).test(body) && !(key in given)) used.add(key);
    if (!Object.keys(given).length) return null;
    if (problem) return refuse('لا أعرف دور كل رقم في السؤال. اكتب كل قيمة بعد اسمها، مثل «قاعدته 10 سم وارتفاعه 6 سم».');
    if (units.size > 1) return refuse('اكتب الأبعاد بالوحدة نفسها.');
    let targets = [...used];
    if (shape === 'triangle' && targets.includes('L')) targets = targets.filter(k => k !== 'L');
    if (!targets.length) return refuse('ما المطلوب حسابه في ' + name + '؟ القيم المذكورة كلها معطاة.');
    if (targets.length > 1) {
      return refuse('لحساب ' + ROLE_NAMES[targets.includes('V') ? 'V' : targets.includes('A') ? 'A' : targets[0]] + ' أحتاج ' +
        targets.filter(k => !['V', 'A', 'P'].includes(k)).map(k => ROLE_NAMES[k]).join(' و') + ' بقيمته، أو حدّد مطلوباً واحداً.');
    }
    const target = targets[0];
    const values = { ...given };
    if ('D' in values) { if ('r' in values) return null; values.r = values.D / 2; delete values.D; }
    const want = target === 'D' ? 'r' : target;
    const rows = (GEOMETRY[shape] || []).filter(row => row[0] === want);
    if (!rows.length) return null;
    const keys = Object.keys(values);
    const row = rows.find(([, need]) => need.split(' ').length === keys.length && need.split(' ').every(k => k in values));
    if (!row) {
      const best = rows[0][1].split(' ');
      const missing = best.filter(k => !(k in values)).map(k => ROLE_NAMES[k]);
      return refuse(missing.length ? 'لحساب ' + ROLE_NAMES[target] + ' في ' + name + ' أحتاج ' + missing.join(' و') + '.'
        : 'في السؤال قيم لا يستعملها قانون ' + ROLE_NAMES[target] + '.');
    }
    if (Object.values(values).some(v => !(v > 0))) return refuse('الأبعاد يجب أن تكون موجبة.');
    const pi = usesSevens ? 22 / 7 : 3.14;
    const raw = row[2](values, pi) * (target === 'D' ? 2 : 1);
    if (!(raw > 0) || !Number.isFinite(raw)) return refuse('القيم لا تنسجم مع شكل حقيقي. راجعها.');
    const value = round(raw);
    const base = [...units][0] || '';
    const unit = base ? base + (target === 'A' ? '²' : target === 'V' ? '³' : '') : '';
    const round3 = shape === 'cylinder' || shape === 'cone' || shape === 'sphere';
    const page = shape === 'sphere' ? 'sphere' : round3 ? 'cylinder' : 'area';
    const formula = row[3];
    const data = row[1].split(' ').map(k => ROLE_NAMES[k] + ' = ' + fmt(values[k])).join('، ') + (round3 ? '، π = ' + (usesSevens ? '22/7' : '3.14') : '');
    return solved({ ...src(g5 && !round3, page), topic: ROLE_NAMES[target] + ' — ' + name,
      target: target === 'V' ? 'volume' : target === 'A' ? 'area' : target, value, unit, rule: ltr(formula),
      content: '**' + ROLE_NAMES[target] + ' (' + name + ') ' + eq(value) + ' ' + fmt(value) + (unit ? ' ' + unit : '') + '.**\n' + ltr(formula),
      steps: [step('القانون', ltr(formula), 'القانون الذي يربط المطلوب بالمعطيات.'),
        step('التعويض', data + ' ← ' + ROLE_NAMES[target] + ' ' + eq(value) + ' ' + fmt(value), 'نعوّض القيم في القانون.')] });
  }

  // الكلمات التي لا تغيّر معنى المعادلة. أي كلمة غيرها (جذر، مربع، ضعف، ميل، جا...) تمنع الحل.
  const EQUATION_WORDS = /^(?:حل|حلل|حلي|ا?حسب|ا?وجد|جد|عين|ما|هي|هو|كم|قيمه|قيم|مجموعه|الحل|المعادله|معادله|للمعادله|الاتيه|التاليه|الاتي|التالي|اذا|كان|كانت|علما|ان|علمت|حيث|لان|عدد|عددا|حقيقي|حقيقيا|الاعداد|الحقيقيه|في|من|المجهول|المتغير|باستخدام|باستعمال|القانون|العام|التحليل|بالتحليل|تحقق|الناتج|لي|لو|سمحت|رجاء|التي|يحقق|تجعل|يجعل|صحيحه|ممكن|اريد|ارجو|تحل|احل|نحل|لنا|معي|فضلك|رجاءا|شكرا|خطوه|بخطوه|خطوات|بخطوات|بالخطوات|مع|الخطوات|الدرجه|الاولي|الثانيه|التربيعيه|الخطيه|البسيطه|بخطوتين)$/;

  function equation(text) {
    const s = text.replace(/(?<![ء-ي])س(?![ء-ي])/g, 'x').replace(/(?<![ء-ي])ص(?![ء-ي])/g, 'y').replace(/\s*=\s*[؟?]\s*$/, '');
    if (!s.includes('=')) return null;
    const runs = s.match(/[\dxy.+\-*×÷/^²³()|√∛=\s]+/g) || [];
    const run = runs.find(r => r.includes('=') && /[xy]/.test(r));
    const unclear = () => /(?:^|\s)حل\s/.test(text) ? refuse('اكتب المعادلة وحدها وبمجهول واحد، مثل «حل المعادلة 2x + 3 = 7».') : null;
    if (!run || run.split('=').length !== 2) return null;
    if (/x/.test(run) && /y/.test(run)) return unclear();
    const asked = run.includes('y') ? 'y' : 'x';
    if (runs.some(r => r !== run && (/\d/.test(r) || (/[xy]/.test(r) && r.replace(/[\s.]/g, '') !== asked)))) return null;
    const around = s.replace(run, ' ').replace(/(?:في|∈) ?r(?![a-z])/g, ' ').match(/[ء-يa-z]+|[^\sء-يa-z\d،,؛:؟?!.()«»"']/g) || [];
    if (around.some(t => t !== asked && !EQUATION_WORDS.test(t.replace(/^[فو](?=ما$|كم$|جد$|اوجد$|احسب$|عين$|ان$|هي$|هو$|تحقق$)/, '')))) return unclear();
    const expression = run.trim().replace(/\.+$/, '');
    const [left, right] = expression.split('=');
    const letter = expression.includes('y') ? 'y' : 'x';
    const L = evaluate(left), Rv = evaluate(right);
    const diff = vadd(L, vneg(Rv));
    const shownEq = ltr(expression);
    let roots, key, topic, steps;
    if (diff.abs) {
      if (diff.p[1].n || diff.p[2].n) return null;
      const [b, a] = diff.abs.inner;
      if (!diff.abs.k.n || !a.n) return null;
      const target = rdiv(rneg(diff.p[0]), diff.abs.k);
      if (target.n < 0n) return refuse('لا يوجد حل، لأن القيمة المطلقة لا تساوي عدداً سالباً.');
      roots = [rdiv(rsub(target, b), a), rdiv(rsub(rneg(target), b), a)];
      if (!target.n) roots.pop();
      key = 'abs'; topic = 'معادلة القيمة المطلقة';
      steps = [step('عزل القيمة المطلقة', '|المقدار| = ' + rstr(target), 'نجعل القيمة المطلقة وحدها في طرف.'),
        step('حالتان', 'المقدار = ' + rstr(target) + ' أو المقدار = ' + rstr(rneg(target)), 'العدد ومعكوسه لهما القيمة المطلقة نفسها.')];
    } else if (diff.p[2].n) {
      const [c, b, a] = diff.p;
      const disc = rsub(rmul(b, b), rmul(R(4n), rmul(a, c)));
      if (disc.n < 0n) return refuse('لا يوجد حل في الأعداد الحقيقية، لأن مربع العدد الحقيقي لا يكون سالباً.');
      const rootDisc = vroot(konst(disc), 2n);
      const half = rdiv(ONE, rmul(R(2n), a));
      roots = [rmul(radd(rneg(b), rootDisc.p[0]), half), rmul(rsub(rneg(b), rootDisc.p[0]), half)];
      if (!disc.n) roots.pop();
      key = 'quadratic'; topic = 'معادلة الدرجة الثانية';
      steps = b.n ? [step('الصورة القياسية', 'a = ' + rstr(a) + '، b = ' + rstr(b) + '، c = ' + rstr(c), 'ننقل كل الحدود إلى طرف واحد.'),
        step('المميز والجذران', ltr('b² - 4ac = ' + rstr(disc)), 'نطبّق القانون العام.')]
        : [step('عزل المربع', ltr(letter + '² = ' + rstr(rdiv(rneg(c), a))), 'نجعل المربع وحده في طرف.'),
          step('الجذران', 'نأخذ الجذر التربيعي بإشارتيه.', 'للعدد الموجب جذران متعاكسان.')];
    } else {
      const [c, a] = diff.p;
      if (!a.n) return refuse(c.n ? 'هذه المعادلة لا حل لها لأن المجهول يُلغى ويبقى تساوٍ خاطئ.' : 'كل عدد حقيقي حل لهذه المعادلة.');
      roots = [rdiv(rneg(c), a)];
      key = /[xy]/.test(right) ? 'linear2' : 'linear'; topic = 'معادلة خطية';
      steps = [step('تجميع الحدود', ltr(rstr(a) + letter + ' = ' + rstr(rneg(c))), 'ننقل حدود المجهول إلى طرف والأعداد إلى الآخر بعكس الإشارة.'),
        step('القسمة على المعامل', ltr(letter + ' = ' + rstr(rneg(c)) + ' ÷ ' + rstr(a) + ' = ' + rstr(roots[0])), 'ليبقى المجهول وحده.')];
    }
    roots.sort((a, b) => rnum(a) - rnum(b));
    const values = roots.map(r => round(rnum(r)));
    const answer = roots.map(r => letter + ' = ' + rstr(r)).join(' أو ') +
      (roots.some(r => !isShort(rnum(r))) ? ' (≈ ' + values.map(fmt).join(' ، ') + ')' : '');
    steps.push(step('مجموعة الحل', ltr(answer), 'نعوّض الناتج في المعادلة للتحقق.'));
    return solved({ ...src(false, key), topic, target: letter, value: values.length === 1 ? values[0] : values, unit: '',
      content: '**مجموعة الحل: ' + answer + '.**\nالمعادلة: ' + shownEq, steps, rule: 'ما يُجرى على طرف المعادلة يُجرى على الطرف الآخر.' });
  }

  const COMMAND_WORDS = /(?<![ء-ي])(?:ا?حسب|جد|اوجد|بسط|ناتج|قيمه|ما|هو|كم|يساوي|حل|المعادله|التعبير|العباره|المقدار|العدد|اضرب|اجمع|اقسم|حاصل|ضرب|جمع|اطرح|التمرين|التالي|الاتي|مايلي|يلي)(?![ء-ي])/g;

  // صيغ لفظية لعملية واحدة فقط: النص كله يجب أن يطابق الصيغة
  function spoken(text) {
    const n = '(\\d+(?:\\.\\d+)?(?:\\s*/\\s*\\d+)?)';
    const body = text.replace(/[؟?!:]/g, ' ').replace(/\.\s*$/, '')
      .replace(/(?<![ء-ي])(?:ا?حسب|جد|اوجد|ناتج|قيمه|ما|هو|كم|يساوي)(?![ء-ي])/g, ' ').replace(/\s+/g, ' ').trim();
    const forms = [
      ['اقسم ' + n + ' علي ' + n, '$1÷$2'], ['(?:حاصل )?قسمه ' + n + ' علي ' + n, '$1÷$2'],
      ['(?:اطرح|حاصل طرح|طرح) ' + n + ' من ' + n, '$2-$1'],
      ['(?:اضرب|حاصل ضرب|ضرب) ' + n + ' (?:في|ب|و|×) ?' + n, '$1×$2'],
      ['(?:اجمع|حاصل جمع|جمع) ' + n + ' (?:و|مع|الي) ?' + n, '$1+$2'],
      [n + ' (?:ضرب|في|مضروبا في) ' + n, '$1×$2'], [n + ' (?:تقسيم|مقسوما علي) ' + n, '$1÷$2'],
      [n + ' زايد ' + n, '$1+$2'], [n + ' ناقص ' + n, '$1-$2']
    ];
    for (const [pattern, out] of forms) {
      const re = new RegExp('^' + pattern + '$');
      if (re.test(body)) return body.replace(re, out);
    }
    return text;
  }

  function arithmetic(text, g5) {
    let s = spoken(text).replace(/(الجذر (?:التربيعي|التكعيبي) (?:لل|ل)?(?:عدد )?)(\d+)\s*\/\s*(\d+)(?!\s*[\^²³/]|[\d.])/g, '$1($2/$3)').replace(/الجذر التربيعي (?:لل|ل)?(?:عدد )?/g, '√').replace(/الجذر التكعيبي (?:لل|ل)?(?:عدد )?/g, '∛')
      .replace(COMMAND_WORDS, ' ').replace(/(\d)\s*x\s*(?=\d)/g, '$1×').replace(/=\s*[؟?]?\s*$/, '').replace(/[؟?!:،]/g, ' ').replace(/\.\s*$/, '').trim();
    if (!/^[\d\s+\-*×÷/^²³()|√∛.]+$/.test(s) || !/\d/.test(s) || !/[+\-*×÷/^²³√∛]/.test(s.replace(/^-/, ''))) return null;
    const hasFraction = /(?<![\d.])\d+\s*\/\s*\d+(?![\d.])/.test(s);
    const expression = s;
    // العدد الكسري (2 1/2) والمقسوم عليه (÷ 1/2) وحدة واحدة، وما عداهما يتبع أولوية العمليات
    s = s.replace(/\s*\^\s*/g, '^')
      .replace(/(?<![\d.^√∛]|\^-)(\d+)\s+(\d+)\s*\/\s*(\d+)(?!\s*[\^²³]|[\d.])/g, '($1+$2/$3)')
      .replace(/÷\s*(\d+)\s*\/\s*(\d+)(?!\s*[\^²³/]|[\d.])/g, '÷($1/$2)');
    if (/\d\s+\d/.test(s)) return null;
    const loose = s.replace(/\(\d+\/\d+\)|\(\d+\+\d+\/\d+\)/g, '1');
    if (/[√∛]\s*[\d.]+\s*\//.test(loose) || /÷[^+\-×*÷()]*\//.test(loose)) return refuse('العبارة تحتمل معنيين. ضع البسط والمقام بين أقواس، مثل «√(16/4)» أو «(√16)/4».');
    const mixed = /[\^²³]/.test(loose) && /[×÷*/]/.test(loose);
    const v = evaluate(s);
    if (!isConst(v)) return null;
    const r = v.p[0], number = rnum(r);
    if (!Number.isFinite(number)) return null;
    const asText = hasFraction && r.d !== 1n;
    const shown = v.approx ? fmt(number) : asText ? r.n + '/' + r.d : (r.d === 1n ? String(r.n) : rstr(r));
    const sign = v.approx ? '≈' : '=';
    const ops = expression.replace(/\s/g, '');
    let key = 'order', rule = 'الأقواس ثم القوى ثم الضرب والقسمة ثم الجمع والطرح.', topic = 'ترتيب العمليات';
    const powers = ops.match(/^(\d+)(?:\^(\d+)|([²³]))?([×÷*])(\d+)(?:\^(\d+)|([²³]))?$/);
    const exponent = (a, b) => Number(a || (b === '²' ? 2 : b === '³' ? 3 : 1));
    if (/^√/.test(ops) && !/[+\-×÷*]/.test(ops)) { key = g5 ? 'sqrt' : 'root'; topic = 'الجذر التربيعي'; rule = 'الجذر التربيعي عدد إذا ضُرب في نفسه أعطى العدد.'; }
    else if (/^∛/.test(ops) && !/[+\-×÷*]/.test(ops)) { key = g5 ? 'cbrt' : 'root'; topic = 'الجذر التكعيبي'; rule = 'الجذر التكعيبي عدد إذا ضُرب في نفسه ثلاث مرات أعطى العدد.'; }
    else if (powers && powers[1] === powers[5] && (powers[2] || powers[3] || powers[6] || powers[7])) {
      const division = powers[4] === '÷', m = exponent(powers[2], powers[3]), n = exponent(powers[6], powers[7]);
      key = 'power'; topic = 'قوانين الأسس';
      rule = (division ? 'عند القسمة على أساس واحد نطرح الأسس: ' : 'عند الضرب في أساس واحد نجمع الأسس: ') +
        ltr(powers[1] + '^(' + m + (division ? ' - ' : ' + ') + n + ')');
    } else if (/\^-/.test(ops)) { key = g5 ? 'power' : 'negative'; topic = 'الأس السالب'; rule = ltr('a^-n = 1 / a^n'); }
    else if (mixed) { /* تبقى قاعدة ترتيب العمليات */ }
    else if (/\^|[²³]/.test(ops) && !/[+\-]/.test(ops)) { key = 'power'; topic = 'قوانين الأسس'; rule = ltr('(a^m)^n = a^(m×n)'); }
    else if (hasFraction) { key = g5 ? (/[×*]/.test(ops) ? 'fractionMult' : 'fraction') : 'fraction'; topic = 'الكسور الاعتيادية'; rule = 'في الجمع والطرح نوحّد المقامات، ثم نبسّط الناتج.'; }
    else if (g5) {
      key = /^[\d.]+[+\-][\d.]+$/.test(ops) ? (ops.includes('.') ? 'decimal' : 'add') : /^\d+[×*]\d+$/.test(ops) ? 'mult' : /^\d+÷\d+$/.test(ops) ? 'div' : 'order';
      topic = { add: 'الجمع والطرح', decimal: 'الأعداد العشرية', mult: 'الضرب', div: 'القسمة', order: 'ترتيب العمليات' }[key];
      if (key !== 'order') rule = 'نرتّب الأعداد حسب القيمة المكانية ثم ننفّذ العملية.';
    }
    const line = ltr(expression + ' ' + sign + ' ' + shown);
    let answer = sign + ' ' + shown;
    const division = g5 && ops.match(/^(\d+)÷(\d+)$/);
    if (division && r.d !== 1n) {
      const a = BigInt(division[1]), b = BigInt(division[2]);
      answer = '= ' + (a / b) + ' والباقي ' + (a % b) + ' (' + (isShort(number) ? '= ' : '≈ ') + fmt(number) + ')';
    } else if (asText && !v.approx) {
      const top = r.n < 0n ? -r.n : r.n;
      if (top > r.d) answer += ' = ' + (r.n < 0n ? '-' : '') + (top / r.d) + ' ' + (top % r.d) + '/' + r.d;
    }
    return solved({ ...src(g5, key), topic, target: 'result', value: asText && !v.approx ? shown : round(number), unit: '', rule,
      content: '**الناتج ' + answer + '.**\n' + line,
      steps: [step('القاعدة', rule, 'نحدد القاعدة قبل الحساب.'), step('الحساب', line, 'ننفّذ العمليات حسب أولويتها.')] });
  }

  // ---------------- رياضيات الخامس ----------------
  function lcmGcf(text) {
    const lcm = /(?:^|\s)م\s*\.?\s*م\s*\.?\s*ا(?![ء-ي])|المضاعف المشترك|مضاعف مشترك|(?:^|\s)ممم?ا(?:\s|$)/.test(text);
    const gcf = /(?:^|\s)ق\s*\.?\s*م\s*\.?\s*ا(?![ء-ي])|القاسم المشترك|قاسم مشترك|العامل المشترك الاكبر|(?:^|\s)قمم?ا(?:\s|$)/.test(text);
    if ((!lcm && !gcf) || !/\d/.test(text)) return null;
    if (lcm && gcf) return refuse('اطلب م.م.أ أو ق.م.أ، واحداً في كل سؤال.');
    const nums = singleList(text.replace(/(?:^|\s)[مق]\s*\.?\s*م\s*\.?\s*ا(?![ء-ي])/g, ' '));
    if (!nums || /منها|احدهما|الاخر|(?<![ء-ي])(?:هو|يساوي)(?![ء-ي])|=/.test(text)) return refuse('أحسبه للأعداد المكتوبة في قائمة واحدة، مثل «م.م.أ للعددين 4 و 6».');
    if (nums.length < 2 || nums.some(n => !Number.isInteger(n) || n <= 0 || n > 1e9)) return refuse('أحتاج عددين صحيحين موجبين على الأقل.');
    const big = nums.map(BigInt);
    const value = Number(big.reduce((a, b) => (lcm ? a / gcd(a, b) * b : gcd(a, b))));
    const name = lcm ? 'المضاعف المشترك الأصغر (م.م.أ)' : 'القاسم المشترك الأكبر (ق.م.أ)';
    const factors = n => {
      const out = [];
      for (let p = 2; p * p <= n; p++) while (n % p === 0) { out.push(p); n /= p; }
      if (n > 1) out.push(n);
      return out.join(' × ') || '1';
    };
    return solved({ ...src(true, 'lcm'), topic: name, target: lcm ? 'lcm' : 'gcf', value, unit: '',
      rule: lcm ? 'نأخذ العوامل المشتركة وغير المشتركة بأكبر أس.' : 'نأخذ العوامل المشتركة فقط بأصغر أس.',
      content: '**' + name + ' = ' + value + '.**\nللأعداد: ' + nums.join('، ') + '.',
      steps: [step('التحليل إلى العوامل الأولية', nums.map(n => n + ' = ' + factors(n)).join(' ؛ '), 'نحلل كل عدد.'),
        step(name, String(value), lcm ? 'نضرب العوامل بأكبر تكرار لها.' : 'نضرب العوامل المشتركة.')] });
  }

  function rounding(text) {
    if (!/(?:^|\s)(?:ت?قرب|تقريب)/.test(text) || !/\d/.test(text)) return null;
    if (/يصبح|يساوي|اصغر|اكبر|الذي (?:اذا )?قرب|ناتج/.test(text)) return null;
    const places = [
      ['جزء من (?:الف|1000)|ثلاث منازل', '0.001', 'جزء من ألف'], ['جزء من (?:ميه|مايه|100)|منزلتين', '0.01', 'جزء من مئة'],
      ['جزء من (?:عشره|10)|منزله(?: عشريه)?(?: واحده)?', '0.1', 'جزء من عشرة'], ['عدد (?:صحيح|كلي)', '1', 'عدد صحيح'],
      ['(?:ميه|مايه) مليون', '100000000', 'مئة مليون'], ['عشر(?:ه)? (?:ملايين|مليون)', '10000000', 'عشرة ملايين'], ['مليار', '1000000000', 'مليار'],
      ['(?:ميه|مايه) الف', '100000', 'مئة ألف'], ['عشر(?:ه)? (?:الاف|الف)', '10000', 'عشرة آلاف'], ['مليون', '1000000', 'مليون'],
      ['الف', '1000', 'ألف'], ['(?:ميه|مايه)', '100', 'مئة'], ['عشره', '10', 'عشرة']
    ];
    let found = null, body = text;
    for (const [pattern, unit, label] of places) {
      const re = new RegExp('(?:لاقرب|الي اقرب|اقرب|الي) (?:ال)?(?:' + pattern + ')(?![ء-ي])');
      if (re.test(text)) { found = { unit, label }; body = text.replace(re, ' '); break; }
    }
    if (!found) {
      const digits = text.match(/اقرب (10|100|1000|10000|100000|1000000)(?!\d)/);
      if (digits) { found = { unit: digits[1], label: digits[1] }; body = text.replace(digits[0], ' '); }
    }
    const nums = body.match(/\d+(?:\.\d+)?/g) || [];
    if (/(?:^|[^\d])-\s*\d/.test(body)) return refuse('أقرّب الأعداد الموجبة فقط.');
    if (!found) return refuse('إلى أي مرتبة أقرّب؟ مثل «لأقرب مليون» أو «لأقرب جزء من عشرة».');
    if (nums.length !== 1) return refuse('اكتب عدداً واحداً لتقريبه.');
    const x = parseR(nums[0]), unit = parseR(found.unit), q = rdiv(x, unit);
    const result = rmul(R((2n * q.n + q.d) / (2n * q.d)), unit);
    const value = rnum(result);
    return solved({ ...src(true, found.unit.includes('.') ? 'roundDecimal' : 'round'), topic: 'التقريب', target: 'round', value, unit: '',
      rule: 'إذا كان الرقم التالي للمرتبة 5 أو أكثر نزيد المرتبة واحداً، وإلا تبقى.',
      content: '**العدد بعد التقريب لأقرب ' + found.label + ' = ' + rstr(result) + '.**\n' + nums[0] + ' ≈ ' + rstr(result),
      steps: [step('تحديد المرتبة', 'أقرب ' + found.label, 'ننظر إلى الرقم الذي يلي المرتبة مباشرة.'),
        step('التقريب', ltr(nums[0] + ' ≈ ' + rstr(result)), 'نطبّق قاعدة الخمسة.')] });
  }

  function missingAngle(text, g5) {
    const quad = /رباعي/.test(text);
    if (!(quad || /مثلث/.test(text)) || !/زاوي|زوايا/.test(text) || !/\d/.test(text) ||
        !(quad ? /الرابع|المتبقي|الاخري/ : /الثالث|المتبقي|الاخري/).test(text)) return null;
    if (/ضعف|امثال|مثلي|يزيد|ينقص|اكثر|اقل|متساوي|خارجي|نسبه|(?:سم|متر)(?![ء-ي])/.test(text)) return null;
    const nums = numbersIn(text);
    if (!quad && nums.length === 1 && /قايم/.test(text)) nums.push(90);
    const need = quad ? 3 : 2, total = quad ? 360 : 180;
    if (nums.length !== need) return refuse('أحتاج قياسات ' + (quad ? 'ثلاث زوايا لحساب الرابعة.' : 'زاويتين لحساب الثالثة.'));
    const sum = round(nums.reduce((a, b) => a + b, 0)), value = round(total - sum);
    if (nums.some(n => !(n > 0)) || !(value > 0) || (quad && value >= 360)) return refuse('مجموع الزوايا المعطاة يجب أن يقل عن ' + total + '°. راجع القياسات.');
    const name = quad ? 'الرابعة' : 'الثالثة', shape = quad ? 'الشكل الرباعي' : 'المثلث';
    return solved({ ...src(g5, 'angle'), topic: 'زوايا ' + shape, target: 'angle', value, unit: '°', rule: 'مجموع زوايا ' + shape + ' ' + total + '°',
      content: '**قياس الزاوية ' + name + ' = ' + fmt(value) + '°.**\nمجموع زوايا ' + shape + ' ' + total + '°.',
      steps: [step('القاعدة', 'مجموع زوايا ' + shape + ' = ' + total + '°', 'قاعدة ثابتة للشكل.'),
        step('الطرح', ltr(total + ' - (' + nums.map(fmt).join(' + ') + ') = ' + fmt(value)), 'نطرح مجموع المعلومة من ' + total + '.')] });
  }

  const CONVERT = [
    ['mass', 'طن', '(?:طن|اطنان)', 1000000000n], ['mass', 'كغم', '(?:كيلو ?غرام|كيلو ?جرام|كغم|كغ|kg)(?:ا|ات)?', 1000000n],
    ['mass', 'ملغم', '(?:ملغم|ملي ?غرام|mg)', 1n], ['mass', 'غم', '(?:غرام(?:ا|ات)?|جرام(?:ا|ات)?|غم|g)', 1000n],
    ['time', 'أسبوع', '(?:اسبوع|اسابيع)', 604800n], ['time', 'يوم', '(?:يوم(?:ا)?|ايام)', 86400n], ['time', 'ساعة', '(?:ساعه|ساعات)', 3600n],
    ['time', 'دقيقة', '(?:دقيقه|دقايق)', 60n], ['time', 'ثانية', '(?:ثانيه|ثواني|ثوان)', 1n]
  ];
  function conversion(text) {
    const body = text.replace(/(دقيقت|ساعت)(?:ين|ان)/g, (m, u) => '2 ' + (u === 'ساعت' ? 'ساعه' : 'دقيقه'));
    if (!/(?:^|\s)(?:حول|كم)\s/.test(body) || !/\d/.test(body)) return null;
    const unitAt = '(?:' + CONVERT.map(u => '(' + u[2] + ')').join('|') + ')(?![ء-يa-z])';
    const target = body.match(new RegExp('(?:(?:^|\\s)كم |الي (?:ال)?|(?:^|\\s)(?:ب|ل)(?:ال)?|لل)' + unitAt));
    if (!target) return null;
    const to = CONVERT[target.slice(1).findIndex(Boolean)];
    const rest = body.replace(target[0], ' ');
    const sources = [];
    const left = rest.replace(new RegExp('(' + NUM + ')\\s*' + unitAt, 'g'), (...m) => {
      sources.push({ n: m[1], unit: CONVERT[m.slice(2, 2 + CONVERT.length).findIndex(Boolean)] });
      return ' ';
    }).replace(/(?<![ء-ي])(?:حول|في|من|و|تساوي|يساوي|يوجد|هناك|الي|ما|هو)(?![ء-ي])/g, ' ').replace(/[\s؟?.،:=]/g, '');
    if (!sources.length || left || sources.some(s => s.unit[0] !== to[0])) return null;
    const total = sources.reduce((sum, s) => radd(sum, rmul(parseR(s.n), R(s.unit[3]))), Z);
    const result = rdiv(total, R(to[3]));
    const exact = !rstr(result).includes('/');
    if (!exact && fmt(rnum(result)) === '0') return refuse('الناتج أصغر من أن يُعرض بهذه الوحدة. اختر وحدة أصغر.');
    const value = round(rnum(result)), shown = (exact ? '= ' + rstr(result) : '≈ ' + fmt(value)) + ' ' + to[1], line = sources.map(s => s.n + ' ' + s.unit[1]).join(' و ');
    return solved({ ...src(true, to[0]), topic: 'تحويل الوحدات', target: 'convert', value, unit: to[1],
      rule: 'عند التحويل إلى وحدة أصغر نضرب، وإلى وحدة أكبر نقسم.',
      content: '**' + shown.replace(/^= /, '') + '.**\n' + line + ' ' + shown,
      steps: [step('علاقة الوحدات', sources.map(s => '1 ' + s.unit[1] + ' = ' + rstr(R(s.unit[3], to[3])) + ' ' + to[1]).join('، '), 'نحدد كم في الوحدة الواحدة.'),
        step('التحويل', line + ' ' + shown, 'نضرب كل قيمة في معامل تحويلها ثم نجمع.')] });
  }

  function math(query, g5) {
    const raw = clean(query);
    if (/تلميح|لا تعط/.test(raw) || /[<>≥≤]/.test(raw)) return null;
    if (!/[\d√]|دقيقت[يا]ن|ساعت[يا]ن/.test(raw)) return null;
    if (/اشرح|وضح|عرف |علل|لماذا|اذكر|قارن|ما الفرق|ما معني|ما نص(?![ء-ي])|المقصود/.test(raw) && !/=|احسب|اوجد|(?:^|\s)جد\s/.test(raw)) return null;
    const merged = joinThousands(raw);
    const found = statistics(raw, g5) || missingAngle(merged, g5) || (g5
      ? lcmGcf(merged) || rounding(merged) || geometry(merged, g5) || conversion(merged)
      : pythagoras(merged) || points(raw) || geometry(merged, g5) || equation(merged));
    return found || arithmetic(merged, g5);
  }

  function solve(query, currId) {
    const id = Number(currId);
    if (String(query || '').length > 400) return null;
    try {
      if (id === 7) return physics(query);
      if (id === 8 || id === 502) return math(query, id === 502);
    } catch (error) {
      if (error.message === 'DIV0') return refuse('لا يمكن القسمة على صفر.');
      if (error.message === 'NEGROOT') return refuse('لا يوجد جذر تربيعي حقيقي لعدد سالب.');
      return null;
    }
    return null;
  }

  return { solve };
})();
if (typeof window !== 'undefined') window.TutorSolver = TutorSolver;
