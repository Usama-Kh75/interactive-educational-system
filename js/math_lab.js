// =========================================================================
// مختبر الرياضيات (MathLab) — وحدة كسولة: عشرة نماذج يحرّكها الطالب
// إعداد المهندس أسامة خليل هاشم
// لا تحفظ شيئاً في التخزين.
// =========================================================================

window.MathLab = (() => {
  // =======================================================================
  // 1) دوال الحساب الخالصة (بأعداد صحيحة، بلا واجهة)
  // =======================================================================
  const NNBSP = '\u202F';

  // فصل الأرقام ثلاثاً بمسافة ضيقة
  const group = (value) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, NNBSP);

  // عرض عدد مخزَّن مضروباً في scale (قوة للعشرة). places يثبّت عدد المراتب العشرية
  function fmtScaled(value, scale = 1, places = null) {
    const width = String(scale).length - 1;
    const whole = Math.floor(value / scale);
    let part = width ? String(value % scale).padStart(width, '0') : '';
    part = places === null ? part.replace(/0+$/, '') : part.padEnd(places, '0').slice(0, places);
    return group(whole) + (part ? `.${part}` : '');
  }

  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const simplify = (n, d) => {
    const g = gcd(n, d) || 1;
    return [n / g, d / g];
  };

  // جمع كسرين أو طرحهما: المقام الموحّد ثم الناتج ثم أبسط صورة
  function addFractions(a, b, op = '+') {
    const den = lcm(a[1], b[1]);
    const left = a[0] * (den / a[1]);
    const right = b[0] * (den / b[1]);
    const num = op === '+' ? left + right : left - right;
    return { den, left, right, num, simple: simplify(num, den) };
  }

  // خطوات القسمة المطوّلة: لكل خطوة عمود آخر رقم مستعمل، والعدد المقسوم، ورقم الناتج
  function divisionSteps(dividend, divisor) {
    const digits = String(dividend).split('').map(Number);
    let col = 0;
    let partial = digits[0];
    while (partial < divisor && col < digits.length - 1) {
      col++;
      partial = partial * 10 + digits[col];
    }
    const start = col;
    const steps = [];
    for (;;) {
      const q = Math.floor(partial / divisor);
      const product = q * divisor;
      const rem = partial - product;
      steps.push({ col, partial, q, product, rem });
      if (col === digits.length - 1) break;
      col++;
      partial = rem * 10 + digits[col];
    }
    const quotient = steps.reduce((acc, s) => acc * 10 + s.q, 0);
    return { digits, start, steps, quotient, remainder: steps[steps.length - 1].rem };
  }

  // التقريب إلى مضاعف unit، والنصف يقرَّب إلى الأعلى
  function roundTo(value, unit) {
    const low = Math.floor(value / unit) * unit;
    const rest = value - low;
    const digit = unit >= 10 ? Math.floor(rest / (unit / 10)) : 0;
    return { low, high: low + unit, rest, digit, result: rest * 2 >= unit ? low + unit : low };
  }

  // التحليل إلى عوامل أولية: [[عامل، أسّ], ...]
  function factorize(n) {
    const out = [];
    let rest = n;
    for (let p = 2; rest > 1; p++) {
      let power = 0;
      while (rest % p === 0) {
        rest /= p;
        power++;
      }
      if (power) out.push([p, power]);
    }
    return out;
  }

  const divisors = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
  const isPrime = (n) => n > 1 && divisors(n).length === 2;

  // تقريب زوايا المثلث إلى أعداد صحيحة مجموعها 180 بالضبط (أكبر باقٍ)
  function roundAngles(raw) {
    const out = raw.map(Math.floor);
    const order = raw.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]);
    const missing = 180 - out.reduce((s, v) => s + v, 0);
    for (let i = 0; i < missing; i++) out[order[i % 3][1]]++;
    return out;
  }

  function triAngles(points) {
    return points.map((p, i) => {
      const a = points[(i + 1) % 3];
      const b = points[(i + 2) % 3];
      const u = [a[0] - p[0], a[1] - p[1]];
      const v = [b[0] - p[0], b[1] - p[1]];
      return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) * 180 / Math.PI;
    });
  }

  // نوع المثلث مع تسامح 1° للقائم و2% للأضلاع، والزوايا المعروضة توافق النوع
  function classifyTriangle(points) {
    const raw = triAngles(points);
    const len = (i) => Math.hypot(
      points[(i + 1) % 3][0] - points[(i + 2) % 3][0],
      points[(i + 1) % 3][1] - points[(i + 2) % 3][1]
    );
    const sides = [0, 1, 2].map(len); // الضلع i مقابل الرأس i
    const near = (x, y) => Math.abs(x - y) <= 0.02 * Math.max(x, y);
    const equal = [0, 1, 2].filter((i) => near(sides[(i + 1) % 3], sides[(i + 2) % 3]));
    const equilateral = equal.length === 3 || (near(sides[0], sides[1]) && near(sides[1], sides[2]));
    const right = raw.findIndex((a) => Math.abs(a - 90) <= 1);
    let angles = roundAngles(raw);
    let apex = -1;
    let equalSides = [];
    if (equilateral) {
      angles = [60, 60, 60];
      equalSides = [0, 1, 2];
    } else if (equal.length) {
      apex = equal[0];
      equalSides = [(apex + 1) % 3, (apex + 2) % 3];
      const base = right === apex ? 45 : Math.round((180 - raw[apex]) / 2);
      angles = [0, 1, 2].map((i) => (i === apex ? 180 - 2 * base : base));
    } else if (right >= 0) {
      const other = (right + 1) % 3;
      const first = Math.round(raw[other]);
      angles = [0, 1, 2].map((i) => (i === right ? 90 : (i === other ? first : 90 - first)));
    }
    const max = Math.max(...angles);
    const byAngle = max === 90 ? 'right' : (max > 90 ? 'obtuse' : 'acute');
    const bySide = equilateral ? 'equilateral' : (equal.length ? 'isosceles' : 'scalene');
    return { angles, equalSides, rightAt: angles.indexOf(90), byAngle, bySide };
  }

  function median(values) {
    const s = values.slice().sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  // قائمة فارغة تعني أنه لا يوجد منوال
  function modes(values) {
    const counts = new Map();
    values.forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
    const top = Math.max(...counts.values());
    if (top < 2) return [];
    return [...counts.keys()].filter((v) => counts.get(v) === top).sort((a, b) => a - b);
  }

  const range = (values) => Math.max(...values) - Math.min(...values);

  // نقل كرة كل مرة من الأكثر إلى الأقل حتى لا يزيد الفرق على 1
  function evenMoves(values) {
    const now = values.slice();
    const moves = [];
    while (range(now) > 1) {
      const from = now.indexOf(Math.max(...now));
      const to = now.indexOf(Math.min(...now));
      now[from]--;
      now[to]++;
      moves.push([from, to]);
    }
    return moves;
  }

  // =======================================================================
  // 2) أدوات العرض المشتركة
  // =======================================================================
  const esc = (v) => escapeHtml(v);
  const attr = (v) => escapeForAttribute(v);
  const bdi = (text) => `<bdi dir="ltr">${text}</bdi>`;
  const num = (v) => bdi(group(v));
  const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const pick = (list) => list[randInt(0, list.length - 1)];
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const reducedMotion = () => document.documentElement.getAttribute('data-reduced-motion') === 'true'
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // مطابقة العدد والمعدود: واحد، مثنى، جمع (3-10)، تمييز مفرد (11 فأكثر)
  function counted(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    const tail = n % 100;
    return `${n} ${tail >= 3 && tail <= 10 ? few : many}`;
  }

  // كسر عمودي ومعه نص لقارئ الشاشة
  function frac(n, d) {
    return `<span class="ml-frac" dir="ltr"><span aria-hidden="true">${n}</span><span aria-hidden="true">${d}</span><span class="sr-only">${n} من ${d}</span></span>`;
  }

  function el(tag, className, html) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function button(label, onClick, className = '') {
    const b = el('button', `ml-btn ${className}`.trim(), label);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  function row(className, ...children) {
    const node = el('div', `ml-row ${className || ''}`.trim());
    node.append(...children);
    return node;
  }

  // إن تعطّل الزر الذي عليه التركيز ننقله إلى بديله كي لا يضيع
  function setDisabled(btn, disabled, fallback) {
    const hadFocus = disabled && document.activeElement === btn;
    btn.disabled = disabled;
    if (hadFocus && fallback) fallback.focus({ preventScroll: true });
  }

  // أزرار أحدها مختار (aria-pressed)
  function choices(list, onPick, groupLabel, className = '') {
    const buttons = list.map((item) => button(item.label, () => {
      select(item.value);
      onPick(item.value);
    }, item.className || ''));
    const select = (value) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(list[i].value === value)));
    const node = row(className, ...buttons);
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', groupLabel);
    return { el: node, select };
  }

  // عدّاد − / +. valid يمنع القيم المرفوضة
  function stepper(label, { get, set, min, max, valid }) {
    const value = el('bdi', 'ml-step-value');
    value.dir = 'ltr';
    const ok = (v) => v >= limit(min) && v <= limit(max) && (!valid || valid(v));
    const limit = (x) => (typeof x === 'function' ? x() : x);
    const change = (delta) => {
      if (ok(get() + delta)) set(get() + delta);
    };
    const minus = button('−', () => change(-1), 'ml-square');
    const plus = button('+', () => change(1), 'ml-square');
    minus.setAttribute('aria-label', `أنقص ${label}`);
    plus.setAttribute('aria-label', `زد ${label}`);
    const node = el('div', 'ml-stepper');
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', label);
    const caption = el('span', 'ml-step-label', esc(label));
    const box = el('span', 'ml-step-box');
    box.dir = 'ltr';
    box.append(minus, value, plus);
    node.append(caption, box);
    return {
      el: node,
      caption,
      sync() {
        value.textContent = get();
        setDisabled(minus, !ok(get() - 1), plus);
        setDisabled(plus, !ok(get() + 1), minus);
      }
    };
  }

  function slider(label, onInput) {
    const input = el('input', 'ml-range');
    input.type = 'range';
    input.dir = 'ltr';
    const output = el('bdi', 'ml-range-value');
    output.dir = 'ltr';
    const head = el('span', 'ml-range-head', `<span>${esc(label)}</span>`);
    head.append(output);
    const node = el('label', 'ml-slider');
    node.append(head, input);
    input.addEventListener('input', () => onInput(Number(input.value)));
    return {
      el: node,
      set({ min, max, step = 1, value, text }) {
        input.min = min;
        input.max = max;
        input.step = step;
        input.value = value;
        const shown = text === undefined ? String(value) : text;
        output.textContent = shown;
        input.setAttribute('aria-valuetext', shown);
      }
    };
  }

  function numberField(label, max) {
    const input = el('input', 'ml-input');
    input.type = 'text';
    input.inputMode = 'numeric';
    input.dir = 'ltr';
    input.maxLength = String(max).length;
    const node = el('label', 'ml-field', `<span>${esc(label)}</span>`);
    node.append(input);
    // لوحة المفاتيح العربية تكتب ٠-٩ (وبعضها ۰-۹)، فتُحوَّل إلى 0-9
    const read = () => {
      const text = input.value.trim().replace(/[٠-٩۰-۹]/g, (c) => c.charCodeAt(0) & 15);
      return /^\d+$/.test(text) ? Number(text) : NaN;
    };
    return { el: node, input, read };
  }

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svg(width, height, className) {
    const node = document.createElementNS(SVG_NS, 'svg');
    node.setAttribute('viewBox', `0 0 ${width} ${height}`);
    node.setAttribute('class', `ml-svg ${className || ''}`.trim());
    node.setAttribute('role', 'img');
    return node;
  }

  function svgEl(tag, attributes, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attributes || {}).forEach(([k, v]) => node.setAttribute(k, v));
    if (parent) parent.appendChild(node);
    return node;
  }

  const svgText = (x, y, text, className = '', dir = 'ltr') =>
    `<text x="${x}" y="${y}" class="${className}" direction="${dir}" text-anchor="middle">${text}</text>`;
  const svgLine = (x1, y1, x2, y2, className) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${className}"/>`;

  // مقبض يُسحب بالإصبع أو الفأرة. يبقى العنصر نفسه طوال السحب كي لا ينقطع الالتقاط
  function drag(canvas, handle, onMove) {
    handle.classList.add('ml-handle');
    const move = (e) => {
      const matrix = canvas.getScreenCTM();
      if (!matrix) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
      onMove(p.x, p.y);
    };
    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', (e) => {
      if (handle.hasPointerCapture(e.pointerId) && !handle.closest('.is-locked')) move(e);
    });
  }

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = randInt(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // خيارات بلا تكرار: الصحيح ومعه ما يكفي من المشتتات
  function options(right, others, count = 3) {
    const wrong = [...new Set(others)].filter((x) => x !== right);
    return shuffle([right, ...shuffle(wrong).slice(0, count - 1)]).map((label) => ({ label, ok: label === right }));
  }

  // هيكل النموذج: العنوان والعمل والملاحظة والتحدي ومنطقة الإعلان الواحدة
  function shell(host, data) {
    host.innerHTML = `
      <section class="math-lab" dir="rtl">
        <h4 class="math-lab-title">${esc(data.title)}</h4>
        <p class="math-lab-prompt">${esc(data.prompt)}</p>
        <div class="math-lab-examples"></div>
        <div class="math-lab-stage"></div>
        <div class="math-lab-controls"></div>
        <div class="math-lab-note"></div>
        <div class="math-lab-try"></div>
        <div class="sr-only" aria-live="polite"></div>
      </section>
    `;
    const section = host.querySelector('.math-lab');
    const find = (cls) => section.querySelector(cls);
    const noteBox = find('.math-lab-note');
    const tryBox = find('.math-lab-try');
    const live = find('[aria-live]');
    let timer = 0;
    let quiet = true;

    // الإعلان بعد توقف الحركة لا أثناءها
    function announce(node) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const copy = node.cloneNode(true);
        copy.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove());
        live.textContent = Array.from(copy.children.length ? copy.children : [copy], (x) => x.textContent.trim()).join(' ');
      }, 600);
    }

    // أثناء سؤال مبني على الرسم لا يتغير الرسم، وإلا صُحّحت الإجابة على قيم لم تعد ظاهرة
    const lock = (on) => {
      if (section.classList.contains('is-locked') === on) return;
      section.classList.toggle('is-locked', on);
      find('.math-lab-stage').querySelectorAll('[data-delta], .ml-square').forEach((b) => {
        if (on) b.dataset.was = b.getAttribute('aria-disabled') || 'false';
        b.setAttribute('aria-disabled', on ? 'true' : b.dataset.was);
      });
    };
    ['click', 'pointerdown', 'keydown'].forEach((type) => find('.math-lab-stage').addEventListener(type, (e) => {
      if (!section.classList.contains('is-locked') || e.key === 'Tab') return;
      e.preventDefault();
      e.stopPropagation();
    }, true));

    const lab = {
      section,
      stage: find('.math-lab-stage'),
      noteBox,
      controls: find('.math-lab-controls'),
      closeQuiz: () => {},
      note(html) {
        noteBox.innerHTML = html;
        if (!quiet && !section.classList.contains('is-hiding')) announce(noteBox);
      },
      // أزرار أمثلة الكتاب
      examples(list, apply) {
        if (!Array.isArray(list) || !list.length) return;
        const set = choices(list.map((ex, i) => ({ label: `<bdi dir="auto">${esc(ex.label)}</bdi>`, value: i })), (i) => {
          lab.closeQuiz();
          apply(list[i]);
        }, 'أمثلة الكتاب');
        set.select(-1);
        find('.math-lab-examples').append(set.el);
        lab.clearExample = () => set.select(-1);
      },
      clearExample: () => {},
      // «جرّب بنفسك»: make تعيد {prompt, options|check, why, hide, lock, done}
      quiz(make) {
        const opener = button('🎯 جرّب بنفسك', () => ask(), 'ml-primary');
        const panel = el('div', 'ml-quiz');
        panel.hidden = true;
        tryBox.append(opener, panel);
        let current = null;

        function finish() {
          if (!current) return;
          section.classList.remove('is-hiding');
          lock(false);
          if (current.done) current.done();
          current = null;
        }

        lab.closeQuiz = () => {
          finish();
          panel.hidden = true;
          panel.innerHTML = '';
          opener.hidden = false;
        };

        function ask() {
          finish();
          current = make();
          const q = current;
          section.classList.toggle('is-hiding', Boolean(q.hide));
          lock(Boolean(q.hide || q.lock));
          // إعلان الملاحظة المؤجل قد يكشف الجواب لمستخدم قارئ الشاشة
          clearTimeout(timer);
          live.textContent = '';
          opener.hidden = true;
          panel.hidden = false;
          panel.innerHTML = `<p class="ml-question" tabindex="-1">${q.prompt}</p>`;
          const answers = el('div', 'ml-row ml-answers');
          const feedback = el('div', 'ml-feedback');
          feedback.tabIndex = -1;
          feedback.hidden = true;
          const next = button('سؤال آخر', () => ask(), 'ml-primary');
          next.hidden = true;
          const close = button('إنهاء', () => {
            lab.closeQuiz();
            opener.focus({ preventScroll: true });
          });
          let rightButton = null;
          const answer = (ok, chosen) => {
            answers.querySelectorAll('button').forEach((b) => { b.disabled = true; });
            if (chosen) chosen.classList.add(ok ? 'is-ok' : 'is-err');
            // بعد الخطأ يُعلَّم الجواب الصحيح أيضاً
            if (rightButton) rightButton.classList.add('is-ok');
            feedback.hidden = false;
            feedback.className = `ml-feedback ${ok ? 'is-ok' : 'is-err'}`;
            feedback.innerHTML = `<strong>${ok ? '✔ صحيح' : '✖ ليس كذلك'}</strong> <span>${q.why}</span>`;
            next.hidden = false;
            section.classList.remove('is-hiding');
            lock(false);
            // التركيز يقرأ النتيجة، فلا تُعلن مرة ثانية
            clearTimeout(timer);
            feedback.focus({ preventScroll: true });
          };
          if (q.options) {
            q.options.forEach((o) => {
              const b = button(o.label, () => answer(o.ok, b));
              if (o.ok) rightButton = b;
              answers.append(b);
            });
          } else {
            const check = button('تحقّق', () => answer(q.check(), check), 'ml-primary');
            answers.append(check);
          }
          panel.append(answers, feedback, row('', next, close));
          panel.querySelector('.ml-question').focus({ preventScroll: true });
        }
      },
      ready() {
        quiet = false;
      }
    };
    return lab;
  }

  // =======================================================================
  // 3) النماذج
  // =======================================================================
  const models = {};

  // ---------- 1. القيمة المكانية ----------
  const PLACE_NAMES = {
    0: 'الآحاد', 1: 'العشرات', 2: 'المئات', 3: 'آحاد الألوف', 4: 'عشرات الألوف', 5: 'مئات الألوف',
    6: 'آحاد الملايين', 7: 'عشرات الملايين', 8: 'مئات الملايين', 9: 'آحاد المليارات',
    '-1': 'الأجزاء من عشرة', '-2': 'الأجزاء من مئة', '-3': 'الأجزاء من ألف'
  };
  const PLACE_SHORT = ['آحاد', 'عشرات', 'مئات'];
  const PLACE_GROUPS = ['الوحدات', 'الألوف', 'الملايين', 'مليار'];

  models.place = (lab, data) => {
    let digits = [];
    let decimals = 0;
    let selected = 0;
    let marked = -1;
    const power = (i) => digits.length - decimals - 1 - i;
    const scale = () => 10 ** decimals;
    const valueOf = (i) => digits[i] * 10 ** (power(i) + decimals);
    const full = () => fmtScaled(Number(digits.join('')), scale(), decimals);

    const table = el('div', 'ml-place');
    table.dir = 'ltr';
    const summary = el('div', 'ml-place-sum');
    lab.stage.append(table, summary);
    const single = stepper('الرقم المختار', {
      get: () => digits[selected], set: (v) => change(selected, v), min: 0, max: 9
    });
    single.el.classList.add('ml-narrow-only');
    lab.controls.append(single.el);

    function load(source) {
      digits = String(source.digits).split('').map(Number);
      decimals = source.decimals || 0;
      selected = 0;
      marked = -1;
      build();
      update();
    }

    // يُبنى الجدول مرة لكل مثال ثم تُحدَّث خلاياه فقط
    function build() {
      const columns = digits.map((_, i) => power(i));
      const groups = [];
      columns.forEach((p) => {
        const id = p < 0 ? 'part' : Math.floor(p / 3);
        const last = groups[groups.length - 1];
        if (last && last.id === id) last.span++;
        else groups.push({ id, span: 1 });
      });
      const comma = (p, html) => (p === -1 ? `<td class="ml-comma">${html}</td>` : '');
      const stepRow = (delta, sign, word) => `<tr class="ml-wide-only">${columns.map((p, i) => `${comma(p, '')}
        <td><button type="button" class="ml-btn ml-mini" data-col="${i}" data-delta="${delta}" aria-label="${word} رقم ${PLACE_NAMES[p]}">${sign}</button></td>`).join('')}</tr>`;
      table.innerHTML = `
        <table class="${columns.length > 7 ? 'is-dense' : ''}">
          <thead>
            <tr>${groups.map((g) => `${g.id === 'part' ? '<th class="ml-comma" rowspan="2"><span class="sr-only">الفارزة</span></th>' : ''}
              <th colspan="${g.span}" scope="colgroup" class="ml-group-${g.id}" dir="rtl">${g.id === 'part' ? 'الأجزاء' : PLACE_GROUPS[g.id]}</th>`).join('')}</tr>
            <tr>${columns.map((p) => `<th scope="col" class="ml-group-${p < 0 ? 'part' : Math.floor(p / 3)}" dir="rtl">${p < 0 ? PLACE_NAMES[p].replace('الأجزاء ', '') : PLACE_SHORT[p % 3]}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${stepRow(1, '+', 'زد')}
            <tr>${columns.map((p, i) => `${comma(p, '.')}<td><button type="button" class="ml-btn ml-digit" data-pick="${i}"></button></td>`).join('')}</tr>
            ${stepRow(-1, '−', 'أنقص')}
          </tbody>
        </table>`;
      table.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
        selected = Number(b.dataset.pick);
        update();
      }));
      table.querySelectorAll('[data-delta]').forEach((b) => b.addEventListener('click', () => {
        if (b.getAttribute('aria-disabled') === 'true') return;
        const i = Number(b.dataset.col);
        selected = i;
        change(i, clamp(digits[i] + Number(b.dataset.delta), 0, 9));
      }));
    }

    function change(i, v) {
      digits[i] = v;
      lab.clearExample();
      update();
    }

    function update() {
      table.querySelectorAll('[data-pick]').forEach((b) => {
        const i = Number(b.dataset.pick);
        b.textContent = digits[i];
        b.setAttribute('aria-pressed', String(i === selected));
        b.setAttribute('aria-label', `${PLACE_NAMES[power(i)]}: ${digits[i]}`);
        b.classList.toggle('is-marked', i === marked);
      });
      table.querySelectorAll('[data-delta]').forEach((b) => {
        const next = digits[Number(b.dataset.col)] + Number(b.dataset.delta);
        b.setAttribute('aria-disabled', String(next < 0 || next > 9));
      });
      single.caption.textContent = `رقم ${PLACE_NAMES[power(selected)]}`;
      single.sync();
      const parts = digits.map((d, i) => (d ? fmtScaled(valueOf(i), scale()) : null)).filter((x) => x !== null);
      summary.innerHTML = `
        <p>العدد: <strong>${bdi(full())}</strong></p>
        <p class="ml-expanded">الصورة التحليلية: ${bdi(parts.join(' + ') || '0')}</p>`;
      lab.note(`<p>الرقم ${bdi(digits[selected])} في مرتبة <strong>${PLACE_NAMES[power(selected)]}</strong>، فقيمته ${bdi(fmtScaled(valueOf(selected), scale()))}.</p>`);
    }

    lab.examples(data.examples, load);
    load(data);

    lab.quiz(() => {
      const i = randInt(0, digits.length - 1);
      if (Math.random() < 0.5) {
        const target = randInt(1, 9);
        return {
          prompt: `اجعل الرقم ${bdi(target)} في مرتبة ${PLACE_NAMES[power(i)]}، ثم اضغط «تحقّق».`,
          hide: false,
          check: () => digits[i] === target,
          why: `مرتبة ${PLACE_NAMES[power(i)]} يجب أن يكون فيها الرقم ${bdi(target)}.`
        };
      }
      // رقم غير الصفر كي تختلف الخيارات
      const before = digits[i];
      if (!before) digits[i] = randInt(1, 9);
      marked = i;
      update();
      const d = digits[i];
      const shown = (p) => bdi(fmtScaled(d * 10 ** (p + decimals), scale()));
      const places = digits.map((_, k) => power(k)).concat(digits.length < 3 ? [2, 3] : []);
      return {
        prompt: 'ما قيمة الرقم الملوّن؟',
        hide: true,
        options: options(shown(power(i)), places.map(shown)),
        why: `الرقم ${bdi(d)} في مرتبة ${PLACE_NAMES[power(i)]}، فقيمته ${shown(power(i))}.`,
        done: () => {
          marked = -1;
          if (!before && digits[i] === d) digits[i] = before;
          update();
        }
      };
    });
  };

  // ---------- 2. التقريب على مستقيم الأعداد ----------
  models.round = (lab, data) => {
    let unit;
    let scale;
    let label;
    let value;
    let low;
    let step;
    const places = () => (scale === 1 ? null : Math.max(0, String(scale).length - String(unit).length));
    const end = (v) => fmtScaled(v, scale, places());
    const shown = (v) => fmtScaled(v, scale);
    const X0 = 50;
    const X1 = 310;
    const xOf = (v) => X0 + ((v - low) / unit) * (X1 - X0);

    const goal = el('p', 'ml-goal');
    const canvas = svg(360, 130, 'ml-line-svg');
    const art = svgEl('g', {}, canvas);
    const handle = svgEl('g', {}, canvas);
    svgEl('circle', { r: 30, class: 'ml-hit' }, handle);
    svgEl('circle', { r: 8, class: 'ml-dot' }, handle);
    lab.stage.append(goal, canvas);
    const range = slider('حرّك العدد', (v) => move(v));
    lab.controls.append(range.el);
    drag(canvas, handle, (x) => {
      const raw = ((clamp(x, X0, X1) - X0) / (X1 - X0)) * unit;
      move(low + Math.round(raw / step) * step);
    });

    function load(source) {
      unit = source.unit;
      scale = source.scale || data.scale || 1;
      label = source.unitLabel;
      value = source.value;
      low = roundTo(value, unit).low;
      step = unit % 100 === 0 ? unit / 100 : Math.max(1, Math.floor(unit / 10));
      if ((value - low) % step) step = 1;
      goal.innerHTML = `نقرّب إلى أقرب <strong>${esc(label)}</strong>`;
      update();
    }

    function move(v) {
      value = clamp(v, low, low + unit);
      lab.clearExample();
      update();
    }

    function update() {
      const high = low + unit;
      // عند الحد الأعلى يبقى العدد على المستقيم نفسه
      const info = value === high ? { rest: unit, digit: 0, result: high } : roundTo(value, unit);
      const x = xOf(value);
      const target = xOf(info.result);
      let html = svgLine(X0, 80, X1, 80, 'ml-axis');
      for (let i = 0; i <= 10; i++) {
        const tx = X0 + (i / 10) * (X1 - X0);
        const tall = i === 0 || i === 10 || i === 5;
        html += svgLine(tx, tall ? 68 : 74, tx, tall ? 92 : 86, i === 5 ? 'ml-mid' : 'ml-axis');
      }
      html += svgText(X0, 112, end(low), 'ml-num') + svgText(X1, 112, end(high), 'ml-num')
        + svgText((X0 + X1) / 2, 112, 'المنتصف', 'ml-small', 'rtl')
        + svgText((X0 + X1) / 2, 126, shown(low + unit / 2), 'ml-small');
      if (Math.abs(target - x) > 14) {
        const dir = target > x ? 1 : -1;
        html += svgLine(x, 52, target, 52, 'ml-arrow')
          + `<path class="ml-arrow-head" d="M${target} 52 l${-9 * dir} -5 v10 z"/>`;
      }
      html += svgText(clamp(x, 50, 310), 35, shown(value), 'ml-num ml-strong');
      art.innerHTML = html;
      handle.setAttribute('transform', `translate(${x} 80)`);
      canvas.setAttribute('aria-label', `مستقيم الأعداد من ${end(low)} إلى ${end(high)}، والعدد ${shown(value)}`);
      range.set({ min: low, max: high, step, value, text: shown(value) });

      let why;
      if (value === low || value === high) why = `العدد ${bdi(end(value))} من مضاعفات مرتبة التقريب، فيبقى كما هو.`;
      else if (info.rest * 2 === unit) why = `العدد في المنتصف تماماً. الرقم على يمين مرتبة التقريب 5 أو أكبر: نقرّب إلى الأعلى، إلى ${bdi(end(high))}.`;
      else if (info.result === low) why = `الرقم على يمين مرتبة التقريب هو ${bdi(info.digit)}، وهو أصغر من 5، فالعدد أقرب إلى ${bdi(end(low))}.`;
      else why = `الرقم على يمين مرتبة التقريب هو ${bdi(info.digit)}، وهو 5 أو أكبر، فنقرّب إلى الأعلى، إلى ${bdi(end(high))}.`;
      lab.note(`<p>${why}</p>`);
    }

    lab.examples(data.examples, load);
    load(data);

    lab.quiz(() => {
      const saved = { low, value };
      low = Math.max(0, saved.low + unit * randInt(-3, 3));
      let offset = step * randInt(1, Math.max(1, Math.floor(unit / step) - 1));
      if (offset * 2 === unit) offset += step;
      value = low + offset;
      update();
      const result = roundTo(value, unit).result;
      return {
        prompt: `قرّب العدد ${bdi(shown(value))} إلى أقرب ${esc(label)}.`,
        hide: true,
        options: [low, low + unit].map((v) => ({ label: bdi(end(v)), ok: v === result })),
        why: `الناتج ${bdi(end(result))}، لأنه الأقرب على مستقيم الأعداد${offset * 2 === unit ? ' (وفي المنتصف نقرّب إلى الأعلى)' : ''}.`,
        done: () => {
          low = saved.low;
          value = saved.value;
          update();
        }
      };
    });
  };

  // ---------- 3. القسمة المطوّلة ----------
  const PHASES = ['divide', 'multiply', 'subtract', 'down'];
  const times = (q) => (q === 0 ? 'ولا مرة' : counted(q, 'مرة واحدة', 'مرتين', 'مرات', 'مرة'));

  models.divide = (lab, data) => {
    let dividend;
    let divisor;
    let plan;
    let actions;
    let pos = 0;
    let self = false;

    const board = el('div', 'ml-divide');
    board.dir = 'ltr';
    const picker = el('div', 'ml-picker');
    // شرح الخطوة تحت الشبكة مباشرة لا تحت الأزرار
    lab.stage.append(board, lab.noteBox, picker);

    const next = button('الخطوة التالية', () => go(pos + 1), 'ml-primary');
    const prev = button('السابقة', () => go(pos - 1));
    const restart = button('من البداية', () => go(0));
    const selfToggle = button('أحلّ بنفسي', () => {
      self = !self;
      selfToggle.setAttribute('aria-pressed', String(self));
      go(0);
    });
    selfToggle.setAttribute('aria-pressed', 'false');
    const first = numberField('المقسوم', 999999);
    const second = numberField('المقسوم عليه', 99);
    const error = el('p', 'ml-error');
    error.setAttribute('role', 'alert');
    const form = row('ml-form', first.el, second.el, button('اقسم', () => {
      const a = first.read();
      const b = second.read();
      if (!(a >= 0 && a <= 999999) || !(b >= 1 && b <= 99)) {
        error.textContent = 'اكتب مقسوماً من 6 مراتب على الأكثر، ومقسوماً عليه من 1 إلى 99.';
        return;
      }
      lab.closeQuiz();
      lab.clearExample();
      load({ dividend: a, divisor: b });
    }));
    form.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT') form.querySelector('button').click();
    });
    lab.controls.append(row('', next, prev, restart, selfToggle), form, error);

    for (let d = 0; d <= 9; d++) picker.append(button(String(d), () => tryDigit(d), 'ml-square'));
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', 'اختر رقم الناتج');

    function load(source) {
      dividend = source.dividend;
      divisor = source.divisor;
      plan = divisionSteps(dividend, divisor);
      actions = [];
      plan.steps.forEach((s, i) => PHASES.forEach((phase) => {
        if (phase !== 'down' || i < plan.steps.length - 1) actions.push({ i, phase });
      }));
      first.input.value = dividend;
      second.input.value = divisor;
      error.textContent = '';
      go(0);
    }

    function tryDigit(d) {
      const s = plan.steps[actions[pos].i];
      if (d === s.q) {
        go(pos + 1);
        return;
      }
      const product = d * divisor;
      const why = product > s.partial
        ? `${bdi(`${d} × ${divisor} = ${product}`)}، وهو أكبر من ${num(s.partial)}. جرّب رقماً أصغر.`
        : `${bdi(`${d} × ${divisor} = ${product}`)}، ويبقى ${num(s.partial - product)}، وهو ليس أصغر من ${num(divisor)}. جرّب رقماً أكبر.`;
      lab.note(`<p class="ml-bad">✖ ليس كذلك: ${why}</p>`);
    }

    function describe(action) {
      const s = plan.steps[action.i];
      if (action.phase === 'divide') {
        const head = action.i === 0 && plan.start > 0
          ? `${num(plan.digits.slice(0, plan.start).join(''))} أصغر من ${num(divisor)}، فنأخذ ${num(s.partial)}. ` : '';
        const tail = s.q === 0
          ? `ولا مرة، لأن ${num(s.partial)} أصغر من ${num(divisor)}. نكتب ${bdi(0)} في الناتج.`
          : `${times(s.q)}، لأن ${bdi(`${s.q} × ${divisor} = ${group(s.product)}`)}.`;
        return `${head}<strong>اقسم:</strong> كم ${num(divisor)} في ${num(s.partial)}؟ ${tail}`;
      }
      if (action.phase === 'multiply') return `<strong>اضرب:</strong> ${bdi(`${s.q} × ${divisor} = ${group(s.product)}`)}`;
      if (action.phase === 'subtract') return `<strong>اطرح:</strong> ${bdi(`${group(s.partial)} − ${group(s.product)} = ${group(s.rem)}`)}`;
      const after = plan.steps[action.i + 1];
      return `<strong>أنزل</strong> الرقم ${bdi(plan.digits[after.col])}، فيصير العدد ${num(after.partial)}.`;
    }

    // الشبكة: عمود المقسوم عليه ثم عمود لكل رقم من المقسوم
    function draw() {
      const n = plan.digits.length;
      const current = pos ? actions[pos - 1] : null;
      const done = (i, phase) => actions.slice(0, pos).some((a) => a.i === i && a.phase === phase);
      const active = (i, ...phases) => Boolean(current) && current.i === i && phases.includes(current.phase);
      const cells = (text, endCol, cls, sign = false) => {
        const out = Array(n + 1).fill('<td></td>');
        const chars = String(text).split('');
        const from = endCol + 1 - (chars.length - 1);
        chars.forEach((ch, k) => { out[from + k] = `<td class="${cls}">${ch}</td>`; });
        if (sign) out[from - 1] = '<td class="ml-sign">−</td>';
        return out;
      };
      const quotient = Array(n + 1).fill('<td></td>');
      plan.steps.forEach((s, i) => {
        if (done(i, 'divide')) quotient[s.col + 1] = `<td class="ml-quotient${active(i, 'divide') ? ' is-active' : ''}">${s.q}</td>`;
      });
      const head = [`<td class="ml-divisor">${divisor}</td>`].concat(plan.digits.map((d, k) => {
        const lit = current && current.phase === 'divide' && current.i === 0 && k <= plan.start;
        return `<td class="ml-dividend${lit ? ' is-active' : ''}">${d}</td>`;
      }));
      const rows = [quotient, head];
      plan.steps.forEach((s, i) => {
        if (done(i, 'multiply')) rows.push(cells(s.product, s.col, active(i, 'multiply') ? 'is-active' : '', true));
        if (!done(i, 'subtract')) return;
        const line = cells(s.rem, s.col, `ml-ruled${active(i, 'subtract') ? ' is-active' : ''}`);
        if (done(i, 'down')) {
          const after = plan.steps[i + 1];
          line[after.col + 1] = `<td class="${active(i, 'down') ? 'is-active' : ''}">${plan.digits[after.col]}</td>`;
        }
        rows.push(line);
      });
      board.innerHTML = `<table role="img" aria-label="قسمة ${dividend} على ${divisor}">${rows.map((r) => `<tr>${r.join('')}</tr>`).join('')}</table>`;
    }

    function go(to) {
      pos = clamp(to, 0, actions.length);
      const ask = self && pos < actions.length && actions[pos].phase === 'divide';
      const hadPickerFocus = picker.contains(document.activeElement);
      picker.hidden = !ask;
      draw();
      setDisabled(next, ask || pos === actions.length, restart);
      setDisabled(prev, pos === 0, next.disabled ? restart : next);
      if (hadPickerFocus && !ask) next.focus({ preventScroll: true });
      const shown = pos ? describe(actions[pos - 1]) : `نقسم ${num(dividend)} على ${num(divisor)}.`;
      let question = '';
      if (ask) {
        const s = plan.steps[actions[pos].i];
        question = ` <strong>اختر رقم الناتج:</strong> كم ${num(divisor)} في ${num(s.partial)}؟`;
      }
      if (pos === actions.length) {
        lab.note(`
          <p>${shown}</p>
          <p>ناتج القسمة ${num(plan.quotient)} والباقي ${num(plan.remainder)}.</p>
          <p>التحقق: ناتج القسمة × المقسوم عليه + الباقي = المقسوم</p>
          <p>${bdi(`${group(plan.quotient)} × ${group(divisor)} + ${group(plan.remainder)} = ${group(dividend)}`)}</p>`);
      } else {
        lab.note(`<p>${shown}${question}</p>`);
      }
    }

    lab.examples(data.examples, load);
    load(data);

    lab.quiz(() => {
      const b = randInt(3, 9);
      const a = randInt(100, 999);
      const q = Math.floor(a / b);
      const r = a % b;
      const show = (x, y) => `الناتج ${num(x)} والباقي ${num(y)}`;
      return {
        prompt: `ما ناتج ${bdi(`${a} ÷ ${b}`)} وما الباقي؟`,
        options: options(show(q, r), [show(q + 1, r), show(q - 1, r), show(q, (r + 1) % b), show(q + 10, r)]),
        why: `${bdi(`${q} × ${b} + ${r} = ${a}`)}، والباقي ${num(r)} أصغر من ${num(b)}.`
      };
    });
  };

  // ---------- 4. جمع الكسور وطرحها بالشرائط ----------
  function barSvg(cells, filled, removedFrom, second = filled) {
    const W = 300;
    const x = (k) => (k / cells) * W;
    // القطع: [من، إلى، صنف]
    const parts = [[0, Math.min(filled, second), 'ml-fill-a']];
    if (second > filled) parts.push([filled, second, 'ml-fill-b']);
    if (removedFrom !== undefined) parts.push([removedFrom, filled, 'ml-removed']);
    let html = `<rect x="0" y="0" width="${W}" height="34" class="ml-empty"/>`;
    parts.forEach(([from, to, cls]) => {
      if (to > from) html += `<rect x="${x(from)}" y="0" width="${x(to) - x(from)}" height="34" class="${cls}"/>`;
    });
    if (removedFrom !== undefined) {
      for (let k = removedFrom; k < filled; k++) html += svgLine(x(k), 34, x(k + 1), 0, 'ml-strike');
    }
    for (let k = 0; k <= cells; k++) html += svgLine(x(k), 0, x(k), 34, 'ml-cut');
    return `<svg class="ml-svg ml-bar" viewBox="-1 -1 302 36" preserveAspectRatio="none" aria-hidden="true">${html}</svg>`;
  }

  // كسر، وإن زاد على الواحد فمعه العدد الكسري
  function fractionResult(n, d) {
    const [sn, sd] = simplify(n, d);
    const parts = [frac(n, d)];
    if (n === 0) parts.push('0');
    else if (sd !== d) parts.push(sd === 1 ? String(sn) : frac(sn, sd));
    if (sn > sd && sd !== 1) parts.push(`<span class="ml-mixed">${Math.floor(sn / sd)} ${frac(sn % sd, sd)}</span>`);
    return parts.join(' = ');
  }

  models.fracbars = (lab, data) => {
    let a;
    let b;
    let op;
    let phase = 0;
    const view = el('div', 'ml-bars');
    lab.stage.append(view);

    const opChoice = choices([{ label: 'جمع', value: '+' }, { label: 'طرح', value: '−' }], (value) => {
      op = value;
      // الطرح من الأكبر كي لا يكون الناتج سالباً
      const swap = op === '−' && a[0] * b[1] < b[0] * a[1];
      if (swap) [a, b] = [b, a];
      changed();
      if (swap) lab.note(`<p>وضعنا الكسر الأكبر أولاً لنطرح منه الأصغر.</p>${lab.noteBox.innerHTML}`);
    }, 'العملية');
    const allowed = (x, y) => op === '+' || x[0] * y[1] >= y[0] * x[1];
    const part = (label, pair, idx, max, min) => stepper(label, {
      get: () => pair()[idx],
      set: (v) => {
        pair()[idx] = v;
        if (pair()[0] > pair()[1]) pair()[0] = pair()[1];
        changed();
      },
      min,
      max: typeof max === 'number' ? max : () => pair()[1],
      valid: (v) => {
        const next = pair().slice();
        next[idx] = v;
        if (next[0] > next[1]) next[0] = next[1];
        return pair() === a ? allowed(next, b) : allowed(a, next);
      }
    });
    const steppers = [
      part('بسط الأول', () => a, 0, null, 1), part('مقام الأول', () => a, 1, 12, 2),
      part('بسط الثاني', () => b, 0, null, 1), part('مقام الثاني', () => b, 1, 12, 2)
    ];
    const unify = button('وحّد المقامات', () => setPhase(1), 'ml-primary');
    const combine = button('اجمع', () => setPhase(2), 'ml-primary');
    const restart = button('من البداية', () => setPhase(0));
    const fracCol = (numStep, denStep) => {
      const col = el('div', 'ml-frac-col');
      col.append(numStep.el, denStep.el);
      return col;
    };
    lab.controls.append(opChoice.el, row('ml-grid-2', fracCol(steppers[0], steppers[1]), fracCol(steppers[2], steppers[3])), row('', unify, combine, restart));

    function load(source) {
      op = source.op === '+' ? '+' : '−';
      a = source.a.slice();
      b = source.b.slice();
      phase = 0;
      update();
    }

    function changed() {
      phase = 0;
      lab.clearExample();
      update();
    }

    function setPhase(p) {
      phase = p;
      update();
    }

    function barRow(title, bar) {
      return `<div class="ml-bar-row"><span class="ml-bar-label">${title}</span>${bar}</div>`;
    }

    function update() {
      const r = addFractions(a, b, op === '+' ? '+' : '-');
      const same = a[1] === b[1];
      const unified = phase >= 1;
      const rows = [[a, r.left, 'ml-a'], [b, r.right, 'ml-b']].map(([f, converted, cls]) => {
        const cells = unified ? r.den : f[1];
        const filled = unified ? converted : f[0];
        const bar = cls === 'ml-a' ? barSvg(cells, filled) : barSvg(cells, 0, undefined, filled);
        return barRow(frac(filled, cells), bar);
      });
      let result = '';
      if (phase === 2) {
        if (op === '+') {
          result = barRow('الناتج', barSvg(r.den, r.left, undefined, Math.min(r.num, r.den)));
          if (r.num > r.den) {
            result += barRow('', barSvg(r.den, Math.max(0, r.left - r.den), undefined, r.num - r.den));
          }
        } else {
          result = barRow('الناتج', barSvg(r.den, r.left, r.num));
        }
      }
      view.innerHTML = rows.join(`<div class="ml-op" aria-hidden="true">${op}</div>`)
        + (result ? `<div class="ml-result-bars">${result}</div>` : '');
      opChoice.select(op);
      steppers.forEach((s) => s.sync());
      combine.textContent = op === '+' ? 'اجمع' : 'اطرح';
      setDisabled(unify, unified || same, combine);
      setDisabled(combine, phase === 2 || (!unified && !same), phase === 2 ? restart : unify);
      setDisabled(restart, phase === 0, unify.disabled ? combine : unify);

      const convert = (f) => `${frac(f[0], f[1])} = ${frac(`${f[0]}×${r.den / f[1]}`, `${f[1]}×${r.den / f[1]}`)} = ${frac(f[0] * (r.den / f[1]), r.den)}`;
      if (phase === 0) {
        lab.note(same
          ? `<p>المقامان متساويان، فنستطيع أن ${op === '+' ? 'نجمع' : 'نطرح'} البسطين مباشرة.</p>`
          : '<p>قطع الشريطين مختلفة الطول. وحّد المقامات أولاً.</p>');
      } else if (phase === 1) {
        lab.note(`
          <p>المقام الموحّد هو ${num(r.den)}، وهو أصغر مضاعف مشترك للمقامين.</p>
          ${[a, b].map((f) => `<p>${f[1] === r.den ? `${frac(f[0], f[1])} مقامه ${num(r.den)} فيبقى كما هو.` : bdi(convert(f))}</p>`).join('')}`);
      } else {
        lab.note(`<p>${bdi(`${frac(r.left, r.den)} ${op} ${frac(r.right, r.den)} = ${fractionResult(r.num, r.den)}`)}</p>`);
      }
    }

    lab.examples(data.examples, load);
    load(data);

    lab.quiz(() => {
      const d1 = randInt(2, 9);
      let d2 = randInt(2, 9);
      if (d2 === d1) d2++;
      const den = lcm(d1, d2);
      return {
        prompt: `ما أصغر مقام موحّد للكسرين ${frac(1, d1)} و ${frac(1, d2)}؟`,
        options: options(String(den), [d1 + d2, d1 * d2, den * 2, Math.max(d1, d2), den + d1, den + 1].map(String), 4)
          .map((o) => ({ label: bdi(o.label), ok: o.ok })),
        why: `${num(den)} هو أصغر عدد يقبل القسمة على ${num(d1)} وعلى ${num(d2)}.`
      };
    });
  };

  // ---------- 5. ضرب كسرين بمربع ----------
  models.fracarea = (lab, data) => {
    let a;
    let b;
    const layers = [true, true];
    const canvas = svg(300, 300, 'ml-area-svg');
    const legend = el('div', 'ml-legend');
    lab.stage.append(canvas, legend);

    const part = (label, pair, idx) => stepper(label, {
      get: () => pair()[idx],
      set: (v) => {
        pair()[idx] = v;
        if (pair()[0] > pair()[1]) pair()[0] = pair()[1];
        lab.clearExample();
        update();
      },
      min: 1,
      max: idx ? 10 : () => pair()[1]
    });
    const steppers = [
      part('بسط الأول', () => a, 0), part('مقام الأول', () => a, 1),
      part('بسط الثاني', () => b, 0), part('مقام الثاني', () => b, 1)
    ];
    const toggles = ['طبقة الكسر الأول', 'طبقة الكسر الثاني'].map((label, i) => {
      const t = button(label, () => {
        layers[i] = !layers[i];
        update();
      });
      return t;
    });
    const fracCol = (numStep, denStep) => {
      const col = el('div', 'ml-frac-col');
      col.append(numStep.el, denStep.el);
      return col;
    };
    lab.controls.append(row('', ...toggles), row('ml-grid-2', fracCol(steppers[0], steppers[1]), fracCol(steppers[2], steppers[3])));

    function load(source) {
      a = source.a.slice();
      b = source.b.slice();
      layers[0] = true;
      layers[1] = true;
      update();
    }

    function update() {
      const [n1, d1] = a;
      const [n2, d2] = b;
      const w = 300 / d2;
      const h = 300 / d1;
      let html = '';
      for (let r = 0; r < d1; r++) {
        for (let c = 0; c < d2; c++) {
          const first = layers[0] && r < n1;
          const second = layers[1] && c < n2;
          const cls = first && second ? 'ml-fill-both' : (first ? 'ml-fill-a' : (second ? 'ml-fill-b' : 'ml-empty'));
          html += `<rect x="${c * w}" y="${r * h}" width="${w}" height="${h}" class="${cls} ml-cell"/>`;
          if (first && second) html += `<circle cx="${c * w + w / 2}" cy="${r * h + h / 2}" r="${Math.min(w, h) / 7}" class="ml-mark-dot"/>`;
        }
      }
      canvas.innerHTML = html;
      canvas.setAttribute('viewBox', '-2 -2 304 304');
      const both = layers[0] && layers[1];
      canvas.setAttribute('aria-label', `مربع عدد صفوفه ${d1} وعدد أعمدته ${d2}، ${both
        ? `المشترك ${n1 * n2} من ${d1 * d2}`
        : (layers[0] ? `الملوّن ${n1} من الصفوف` : (layers[1] ? `الملوّن ${n2} من الأعمدة` : 'بلا تلوين'))}`);
      legend.innerHTML = `
        <span><i class="ml-fill-a"></i>الأول ${frac(n1, d1)}</span>
        <span><i class="ml-fill-b"></i>الثاني ${frac(n2, d2)}</span>
        <span><i class="ml-fill-both" aria-hidden="true">●</i>المشترك</span>`;
      toggles.forEach((t, i) => t.setAttribute('aria-pressed', String(layers[i])));
      steppers.forEach((s) => s.sync());
      if (!both) {
        lab.note('<p>أظهر الطبقتين معاً لترى الجزء المشترك، فهو ناتج الضرب.</p>');
        return;
      }
      const [sn, sd] = simplify(n1 * n2, d1 * d2);
      const simple = sd === d1 * d2 ? '' : ` = ${sd === 1 ? sn : frac(sn, sd)}`;
      lab.note(`
        <p>عدد المربعات الخضراء = البسط × البسط = ${bdi(`${n1} × ${n2} = ${n1 * n2}`)}</p>
        <p>عدد المربعات كلها = المقام × المقام = ${bdi(`${d1} × ${d2} = ${d1 * d2}`)}</p>
        <p>${bdi(`${frac(n1, d1)} × ${frac(n2, d2)} = ${frac(n1 * n2, d1 * d2)}${simple}`)}</p>`);
    }

    lab.examples(data.examples, load);
    load(data);

    lab.quiz(() => {
      const d1 = randInt(2, 5);
      const d2 = randInt(3, 6);
      const n1 = randInt(1, d1 - 1);
      const n2 = randInt(1, d2 - 1);
      const show = (n, d) => bdi(frac(n, d));
      const right = show(n1 * n2, d1 * d2);
      return {
        prompt: `ما ناتج ${bdi(`${frac(n1, d1)} × ${frac(n2, d2)}`)}؟`,
        options: options(right, [show(n1 + n2, d1 + d2), show(n1 * n2, d1 + d2), show(n1 + n2, d1 * d2), show(n1 * n2 + 1, d1 * d2)]),
        why: `نضرب البسط في البسط والمقام في المقام: ${right}`
      };
    });
  };

  // ---------- 6. المستطيلات: القواسم والمربع الكامل ----------
  const squaresWord = (n) => counted(n, 'مربع واحد', 'مربعان', 'مربعات', 'مربعاً');
  const divisorsWord = (n) => counted(n, 'قاسم واحد', 'قاسمان', 'قواسم', 'قاسماً');

  function gridSvg(cols, rows, cell, extra = 0) {
    // extra: مربعات باقية تُرسم عموداً بعد عمود على يمين المربع
    const extraCols = Math.ceil(extra / rows);
    const width = (cols + (extra ? extraCols + 0.5 : 0)) * 10;
    let html = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) html += `<rect x="${c * 10}" y="${r * 10}" width="10" height="10" class="ml-fill-a ml-cell"/>`;
    }
    for (let k = 0; k < extra; k++) {
      const x = (cols + 0.5 + Math.floor(k / rows)) * 10;
      html += `<rect x="${x}" y="${(k % rows) * 10}" width="10" height="10" class="ml-fill-b ml-cell ml-left-over"/>`;
    }
    return `<svg class="ml-svg ml-tiles" viewBox="-1 -1 ${width + 2} ${rows * 10 + 2}" width="${(width + 2) * cell / 10}" aria-hidden="true">${html}</svg>`;
  }

  models.rect = (lab, data) => {
    const square = data.mode === 'square';
    const max = data.max || (square ? 144 : 60);
    let n = data.n;
    const view = el('div', 'ml-rects');
    lab.stage.append(view);
    const range = slider(square ? 'طول ضلع المربع' : 'عدد المربعات', (v) => set(square ? v * v : v));
    lab.controls.append(range.el);
    let steps = null;
    let field = null;
    if (square) {
      field = numberField('عدد المربعات', max);
      const arrange = () => {
        const v = field.read();
        if (v >= 1 && v <= max) set(v);
        else lab.note(`<p class="ml-bad">اكتب عدداً من 1 إلى ${num(max)}.</p>`);
      };
      field.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') arrange(); });
      lab.controls.append(row('ml-form', field.el, button('رتّب في مربع', arrange, 'ml-primary')));
    } else {
      steps = stepper('عدد المربعات', { get: () => n, set, min: 1, max });
      lab.controls.append(steps.el);
    }

    function set(v) {
      n = v;
      lab.clearExample();
      update();
    }

    function update() {
      if (square) {
        const side = Math.floor(Math.sqrt(n));
        const left = n - side * side;
        view.innerHTML = gridSvg(side, side, Math.min(26, 250 / (side + (left ? Math.ceil(left / side) + 1 : 0))), left);
        range.set({ min: 1, max: Math.floor(Math.sqrt(max)), value: side });
        field.input.value = n;
        lab.note(left
          ? `<p>أكبر مربع نستطيع تكوينه من ${num(n)} هو ${bdi(`${side} × ${side} = ${side * side}`)}، ويبقى ${squaresWord(left)}.</p><p>فالعدد ${num(n)} <strong>ليس مربعاً كاملاً</strong>.</p>`
          : `<p>${bdi(`${side} × ${side} = ${n}`)}، فالعدد ${num(n)} <strong>مربع كامل</strong>.</p><p>الجذر التربيعي للعدد ${num(n)} هو ${num(side)}: ${bdi(`√${n} = ${side}`)}</p>`);
        return;
      }
      const list = divisors(n);
      const cell = Math.min(14, 240 / n);
      view.innerHTML = list.map((r) => `<figure>${gridSvg(n / r, r, cell)}<figcaption>${bdi(`${r} × ${n / r}`)}</figcaption></figure>`).join('');
      range.set({ min: 1, max, value: n });
      steps.sync();
      const shapes = counted(list.length, 'مستطيل واحد', 'مستطيلين', 'مستطيلات', 'مستطيلاً');
      let verdict;
      if (n === 1) verdict = `العدد ${num(1)} <strong>ليس أولياً</strong>، فله قاسم واحد.`;
      else if (list.length === 2) verdict = `العدد ${num(n)} <strong>أولي</strong>، فله قاسمان فقط.`;
      else verdict = `العدد ${num(n)} <strong>غير أولي</strong>، فله ${divisorsWord(list.length)}.`;
      lab.note(`
        <p>يمكن ترتيب ${squaresWord(n)} في ${shapes}.</p>
        <p>قواسم العدد ${num(n)}: ${list.map(num).join('، ')}</p>
        <p>${verdict}</p>`);
    }

    lab.examples(data.examples, (ex) => {
      n = ex.n;
      update();
    });
    update();

    lab.quiz(() => {
      if (square) {
        const side = randInt(2, 10);
        const right = side * side;
        return {
          prompt: 'أي عدد من هذه الأعداد مربع كامل؟',
          options: options(String(right), [right + 1, right - 1, right + 2, side * (side + 1), 2 * side + 1 === right ? right + 3 : right + side].filter((x) => !Number.isInteger(Math.sqrt(x))).map(String))
            .map((o) => ({ label: bdi(o.label), ok: o.ok })),
          why: `${bdi(`${side} × ${side} = ${right}`)}`
        };
      }
      const value = Math.random() < 0.5 ? pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]) : pick([1, 9, 15, 21, 25, 27, 33, 35, 39, 49]);
      const count = divisors(value).length;
      return {
        prompt: `هل العدد ${num(value)} أولي؟`,
        hide: false,
        options: [{ label: 'نعم، أولي', ok: isPrime(value) }, { label: 'لا، ليس أولياً', ok: !isPrime(value) }],
        why: `قواسم ${num(value)}: ${divisors(value).map(num).join('، ')}، أي ${divisorsWord(count)}.`
      };
    });
  };

  // ---------- 7. شجرة العوامل ----------
  const power = (list) => list.map(([p, e]) => (e > 1 ? `${p}<sup aria-hidden="true">${e}</sup><span class="sr-only"> أس ${e}</span>` : String(p))).join(' × ');

  models.tree = (lab, data) => {
    let root;
    let open = null;
    const view = el('div', 'ml-tree');
    view.dir = 'ltr';
    const pairs = el('div', 'ml-pairs');
    lab.stage.append(view, pairs);
    const field = numberField('عدد آخر (من 2 إلى 200)', 200);
    const start = () => {
      const v = field.read();
      if (v >= 2 && v <= 200) {
        lab.closeQuiz();
        lab.clearExample();
        load({ n: v });
      } else lab.note('<p class="ml-bad">اكتب عدداً من 2 إلى 200.</p>');
    };
    field.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') start(); });
    lab.controls.append(row('ml-form', field.el, button('ابدأ الشجرة', start), button('أعد', () => load({ n: root.v }), 'ml-primary')));

    function load(source) {
      root = { v: source.n, kids: null };
      open = null;
      update();
    }

    const leaves = (node) => (node.kids ? node.kids.flatMap(leaves) : [node]);

    function nodeElement(node) {
      const li = el('div', 'ml-node');
      const leaf = !node.kids;
      let top;
      if (leaf && !isPrime(node.v)) {
        top = button(String(node.v), () => {
          open = node;
          update();
          const firstPair = pairs.querySelector('button');
          if (firstPair) firstPair.focus({ preventScroll: true });
        }, 'ml-leaf');
        top.setAttribute('aria-label', `${node.v}، غير أولي، اضغط لتحليله`);
        top.setAttribute('aria-pressed', String(node === open));
      } else {
        const prime = isPrime(node.v);
        top = el('span', prime ? 'ml-leaf ml-prime' : 'ml-leaf ml-split', `<span aria-hidden="true">${node.v}</span><span class="sr-only">${node.v}${prime ? ' أولي' : ''}</span>`);
      }
      li.append(top);
      if (node.kids) {
        const kids = el('div', 'ml-kids');
        kids.append(...node.kids.map(nodeElement));
        li.append(kids);
      }
      return li;
    }

    function choose(x, y) {
      open.kids = [{ v: x, kids: null }, { v: y, kids: null }];
      open = null;
      update();
      const waiting = view.querySelector('button.ml-leaf');
      if (waiting) waiting.focus({ preventScroll: true });
      else {
        const done = lab.section.querySelector('.math-lab-note');
        done.tabIndex = -1;
        done.focus({ preventScroll: true });
      }
    }

    function update() {
      view.innerHTML = '';
      view.append(nodeElement(root));
      pairs.innerHTML = '';
      if (open) {
        pairs.append(el('p', '', `اختر عاملين حاصل ضربهما ${num(open.v)}:`));
        const list = divisors(open.v).filter((d) => d > 1 && d * d <= open.v);
        pairs.append(row('', ...list.map((d) => button(bdi(`${d} × ${open.v / d}`), () => choose(d, open.v / d)))));
      }
      const waiting = leaves(root).some((x) => !isPrime(x.v));
      if (isPrime(root.v)) {
        lab.note(`<p>العدد ${num(root.v)} أولي، فلا يتفرّع.</p>`);
      } else if (waiting) {
        lab.note('<p>اضغط على عدد غير أولي لتحلّله إلى عاملين. العدد الأولي في دائرة خضراء.</p>');
      } else {
        const primes = leaves(root).map((x) => x.v).sort((x, y) => x - y);
        const list = factorize(root.v);
        lab.note(`
          <p>اكتملت الشجرة: ${bdi(`${root.v} = ${primes.join(' × ')}`)}</p>
          <p>الصورة الأسية: <strong>${bdi(`${root.v} = ${power(list)}`)}</strong></p>
          <p>كل طريق تختاره يوصل إلى العوامل الأولية نفسها.</p>`);
      }
    }

    lab.examples(data.examples, load);
    load(data);

    lab.quiz(() => {
      const value = pick([12, 18, 20, 24, 28, 36, 40, 50, 54, 72, 100]);
      const list = factorize(value);
      const show = (l) => bdi(power(l));
      const bumped = list.map(([p, e], i) => (i === 0 ? [p, e + 1] : [p, e]));
      const swapped = list.map(([p], i) => [p, list[(i + 1) % list.length][1]]);
      const lowered = list.map(([p, e], i) => (i === 0 ? [p, e - 1 || 3] : [p, e]));
      return {
        prompt: `ما الصورة الأسية للعدد ${num(value)}؟`,
        hide: true,
        options: options(show(list), [show(bumped), show(swapped), show(lowered)]),
        why: `${bdi(`${value} = ${power(list)}`)}`
      };
    });
  };

  // ---------- 8. المثلث ----------
  const SIDE_NAMES = { equilateral: 'متساوي الأضلاع', isosceles: 'متساوي الساقين', scalene: 'مختلف الأضلاع' };
  const ANGLE_NAMES = { acute: 'حاد الزوايا', right: 'قائم الزاوية', obtuse: 'منفرج الزاوية' };
  const VERTEX_NAMES = ['أ', 'ب', 'ج', 'د'];
  const PRESETS = [
    { label: 'متساوي الأضلاع', points: [[160, 61], [80, 200], [240, 200]] },
    { label: 'متساوي الساقين منفرج', points: [[160, 100.7], [40, 170], [280, 170]] },
    { label: 'قائم مختلف الأضلاع', points: [[70, 70], [70, 190], [270, 190]] }
  ];
  const START_TRIANGLE = [[130, 55], [60, 190], [270, 190]];
  const START_QUAD = [[100, 55], [55, 185], [265, 195], [235, 65]];

  const unitVector = (from, to) => {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    return [(to[0] - from[0]) / len, (to[1] - from[1]) / len];
  };

  // قطاع زاوية بين اتجاهين من الرأس
  function wedge(p, u, v, radius, cls) {
    const sweep = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
    return `<path class="${cls}" d="M${p[0]} ${p[1]} L${p[0] + u[0] * radius} ${p[1] + u[1] * radius} A${radius} ${radius} 0 0 ${sweep} ${p[0] + v[0] * radius} ${p[1] + v[1] * radius} Z"/>`;
  }

  // التقاط لطيف: قائم أو متساوي الساقين عند الاقتراب
  function snapPoint(p, others) {
    const [a, b] = others;
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const base = unitVector(a, b);
    const onLine = (origin, dir) => {
      const t = (p[0] - origin[0]) * dir[0] + (p[1] - origin[1]) * dir[1];
      return [origin[0] + dir[0] * t, origin[1] + dir[1] * t];
    };
    const normal = [-base[1], base[0]];
    const dir = unitVector(mid, p);
    const radius = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
    const candidates = [
      [mid[0] + dir[0] * radius, mid[1] + dir[1] * radius],
      onLine(a, normal),
      onLine(b, normal),
      onLine(mid, normal)
    ];
    return candidates.find((c) => Math.hypot(c[0] - p[0], c[1] - p[1]) < 5) || p;
  }

  // رباعي محدّب: كل الانعطافات في الاتجاه نفسه
  function isConvex(points) {
    const turns = points.map((p, i) => {
      const q = points[(i + 1) % points.length];
      const r = points[(i + 2) % points.length];
      return Math.sign((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]));
    });
    return turns.every((t) => t === turns[0] && t !== 0);
  }

  const usable = (tri) => Math.min(...triAngles(tri)) >= 12;

  function vertexModel(lab, data) {
    const sum = data.mode === 'sum';
    let quad = false;
    let points = (sum ? START_TRIANGLE : PRESETS[0].points).map((p) => p.slice());
    let selected = 0;
    let aligned = false;

    const canvas = svg(320, 240, 'ml-triangle');
    const art = svgEl('g', {}, canvas);
    const handles = [0, 1, 2, 3].map((i) => {
      const handle = svgEl('g', {}, canvas);
      svgEl('circle', { r: 30, class: 'ml-hit' }, handle);
      svgEl('circle', { r: 7, class: 'ml-dot' }, handle);
      drag(canvas, handle, (x, y) => move(i, [x, y], true));
      return handle;
    });
    const lineUp = el('div', 'ml-lineup');
    lab.stage.append(canvas, lineUp);

    const vertex = choices(VERTEX_NAMES.map((name, i) => ({ label: `الرأس ${name}`, value: i })), (i) => { selected = i; }, 'الرأس الذي تحرّكه');
    const arrows = [['←', -5, 0, 'يساراً'], ['↑', 0, -5, 'إلى الأعلى'], ['↓', 0, 5, 'إلى الأسفل'], ['→', 5, 0, 'يميناً']].map(([sign, dx, dy, word]) => {
      const b = button(sign, () => move(selected, [points[selected][0] + dx, points[selected][1] + dy], false), 'ml-square');
      b.setAttribute('aria-label', `حرّك الرأس ${word}`);
      return b;
    });
    const arrowRow = row('', ...arrows);
    arrowRow.dir = 'ltr';
    lab.controls.append(vertex.el, arrowRow);
    vertex.select(0);

    let shapeChoice = null;
    let alignButton = null;
    if (sum) {
      shapeChoice = choices([{ label: 'مثلث', value: false }, { label: 'شكل رباعي', value: true }], (value) => {
        quad = value;
        points = (quad ? START_QUAD : START_TRIANGLE).map((p) => p.slice());
        selected = 0;
        aligned = false;
        vertex.select(0);
        lab.closeQuiz();
        update();
      }, 'الشكل');
      alignButton = button('ضع الزوايا جنباً إلى جنب', () => {
        aligned = !aligned;
        update();
        if (aligned) spread();
      }, 'ml-primary');
      lab.controls.prepend(shapeChoice.el);
      lab.controls.append(row('', alignButton));
    } else {
      lab.controls.prepend(row('', ...PRESETS.map((preset) => button(preset.label, () => {
        lab.closeQuiz();
        points = preset.points.map((p) => p.slice());
        update();
      }))));
    }

    function move(i, target, snap) {
      let p = [clamp(target[0], 30, 290), clamp(target[1], 34, 206)];
      if (snap && !quad) p = snapPoint(p, points.filter((_, k) => k !== i));
      p = [clamp(p[0], 30, 290), clamp(p[1], 34, 206)];
      const next = points.map((q, k) => (k === i ? p : q));
      const ok = quad
        ? isConvex(next) && usable([next[0], next[1], next[2]]) && usable([next[0], next[2], next[3]])
        : usable(next);
      if (!ok) return;
      points = next;
      update();
    }

    // زوايا الرباعي من مثلثيه، فيبقى المجموع 360 بالضبط
    function quadAngles() {
      const [a, b, c, d] = points;
      const first = roundAngles(triAngles([a, b, c]));
      const second = roundAngles(triAngles([a, c, d]));
      return { first, second, angles: [first[0] + second[0], first[1], first[2] + second[1], second[2]] };
    }

    function labels(angles) {
      const center = [0, 1].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
      return points.map((p, i) => {
        const out = unitVector(center, p);
        const x = clamp(p[0] + out[0] * 22, 18, 302);
        const y = clamp(p[1] + out[1] * 22, 16, 224);
        return svgText(x, y - 2, VERTEX_NAMES[i], 'ml-small', 'rtl') + svgText(x, y + 12, `${angles[i]}°`, 'ml-num');
      }).join('');
    }

    function arcs(angles, radius) {
      return points.map((p, i) => {
        const u = unitVector(p, points[(i + points.length - 1) % points.length]);
        const v = unitVector(p, points[(i + 1) % points.length]);
        return angles[i] === 90 && !sum
          ? `<path class="ml-right-mark" d="M${p[0] + u[0] * 14} ${p[1] + u[1] * 14} L${p[0] + (u[0] + v[0]) * 14} ${p[1] + (u[1] + v[1]) * 14} L${p[0] + v[0] * 14} ${p[1] + v[1] * 14}"/>`
          : wedge(p, u, v, radius, `ml-angle-${sum ? i : 'x'}`);
      }).join('');
    }

    // شرطات على الأضلاع المتساوية (الضلع i مقابل الرأس i)
    function ticks(equalSides) {
      return equalSides.map((i) => {
        const a = points[(i + 1) % 3];
        const b = points[(i + 2) % 3];
        const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const u = unitVector(a, b);
        return svgLine(m[0] - u[1] * 8, m[1] + u[0] * 8, m[0] + u[1] * 8, m[1] - u[0] * 8, 'ml-tick');
      }).join('');
    }

    let lastAngles = [];

    function update() {
      const info = quad ? quadAngles() : classifyTriangle(points);
      lastAngles = info.angles;
      const outline = `<polygon class="ml-shape" points="${points.map((p) => p.join(',')).join(' ')}"/>`;
      let html = outline + arcs(info.angles, 24);
      if (quad) html += svgLine(points[0][0], points[0][1], points[2][0], points[2][1], 'ml-diagonal');
      if (!sum) html += ticks(info.equalSides);
      art.innerHTML = html + labels(info.angles);
      handles.forEach((h, i) => {
        h.style.display = i < points.length ? '' : 'none';
        if (points[i]) h.setAttribute('transform', `translate(${points[i][0]} ${points[i][1]})`);
      });
      vertex.el.querySelectorAll('button')[3].hidden = !quad;
      canvas.setAttribute('aria-label', `${quad ? 'شكل رباعي' : 'مثلث'} زواياه ${info.angles.map((x) => `${x} درجة`).join('، ')}`);
      const total = info.angles.map((x) => `${x}°`).join(' + ');
      if (!sum) {
        lab.note(`
          <p>حسب الزوايا: <strong>${ANGLE_NAMES[info.byAngle]}</strong>.</p>
          <p>حسب الأضلاع: <strong>${SIDE_NAMES[info.bySide]}</strong>.</p>
          <p>الزوايا: ${bdi(`${total} = 180°`)}</p>`);
        return;
      }
      shapeChoice.select(quad);
      alignButton.hidden = quad;
      lineUp.hidden = quad || !aligned;
      alignButton.setAttribute('aria-pressed', String(aligned));
      if (quad) {
        lab.note(`
          <p>القطر يقسم الشكل الرباعي إلى مثلثين، ومجموع زوايا كل مثلث ${bdi('180°')}.</p>
          <p>${bdi('180° + 180° = 360°')}</p>
          <p>زوايا الشكل: ${bdi(`${total} = 360°`)}</p>`);
      } else {
        if (aligned && lineUp.firstChild) spread();
        lab.note(`<p>مجموع زوايا المثلث: ${bdi(`${total} = 180°`)}</p>`);
      }
    }

    // ثلاث قطع تدور فتتلاصق على خط مستقيم
    function spread() {
      if (!lineUp.firstChild) {
        const board = svg(320, 110, 'ml-lineup-svg');
        board.setAttribute('aria-label', 'الزوايا الثلاث جنباً إلى جنب تكوّن زاوية مستقيمة');
        svgEl('line', { x1: 40, y1: 95, x2: 280, y2: 95, class: 'ml-axis' }, board);
        [0, 1, 2].forEach((i) => svgEl('path', { class: `ml-angle-${i} ml-piece` }, board));
        lineUp.append(board);
        board.getBoundingClientRect();
      }
      let start = 0;
      lineUp.querySelectorAll('.ml-piece').forEach((piece, i) => {
        const rad = (lastAngles[i] * Math.PI) / 180;
        piece.setAttribute('d', `M160 95 L245 95 A85 85 0 0 0 ${160 + 85 * Math.cos(rad)} ${95 - 85 * Math.sin(rad)} Z`);
        piece.style.transform = `rotate(${-start}deg)`;
        start += lastAngles[i];
      });
    }

    update();

    lab.quiz(() => {
      if (sum) {
        const x = randInt(3, 10) * 10;
        const y = randInt(3, 9) * 5 + 10;
        const z = 180 - x - y;
        const deg = (v) => bdi(`${v}°`);
        return {
          prompt: `في مثلث زاويتان قياسهما ${deg(x)} و ${deg(y)}. ما قياس الزاوية الثالثة؟`,
          hide: true,
          options: options(deg(z), [z + 10, z - 10, 180 - x, 180 - y, z + 5].filter((v) => v > 0).map(deg)),
          why: bdi(`180° − ${x}° − ${y}° = ${z}°`)
        };
      }
      const preset = pick([
        { angles: [90, 40, 50], type: 'right' }, { angles: [60, 70, 50], type: 'acute' },
        { angles: [110, 30, 40], type: 'obtuse' }, { angles: [80, 45, 55], type: 'acute' },
        { angles: [25, 90, 65], type: 'right' }, { angles: [20, 45, 115], type: 'obtuse' }
      ]);
      return {
        prompt: `مثلث زواياه ${preset.angles.map((v) => bdi(`${v}°`)).join(' و ')}. ما نوعه حسب الزوايا؟`,
        hide: true,
        options: Object.keys(ANGLE_NAMES).map((key) => ({ label: ANGLE_NAMES[key], ok: key === preset.type })),
        why: `أكبر زاوية فيه ${bdi(`${Math.max(...preset.angles)}°`)}، فهو ${ANGLE_NAMES[preset.type]}.`
      };
    });
  }

  const unitsWord = (v) => {
    if (!Number.isInteger(v)) return `${v} وحدة مربعة`;
    return counted(v, 'وحدة مربعة واحدة', 'وحدتان مربعتان', 'وحدات مربعة', 'وحدة مربعة');
  };

  function areaModel(lab, data) {
    const U = 20;
    const X = 3 * U;
    const Y = 11 * U;
    let base = data.base;
    let height = data.height;
    let apex = Math.min(2, base);

    const canvas = svg(360, 250, 'ml-triangle');
    const art = svgEl('g', {}, canvas);
    const handle = svgEl('g', {}, canvas);
    svgEl('circle', { r: 30, class: 'ml-hit' }, handle);
    svgEl('circle', { r: 7, class: 'ml-dot' }, handle);
    lab.stage.append(canvas);
    const setter = (fn) => (v) => {
      fn(v);
      apex = clamp(apex, -3, base + 3);
      update();
    };
    const baseSlider = slider('القاعدة', setter((v) => { base = v; lab.clearExample(); }));
    const heightSlider = slider('الارتفاع', setter((v) => { height = v; lab.clearExample(); }));
    const apexSlider = slider('موضع الرأس (أفقياً)', setter((v) => { apex = v; }));
    lab.controls.append(baseSlider.el, heightSlider.el, apexSlider.el);
    drag(canvas, handle, (x) => setter((v) => { apex = v; })(clamp(Math.round((x - X) / U), -3, base + 3)));

    function update() {
      const top = [X + apex * U, Y - height * U];
      const right = X + base * U;
      let html = '';
      for (let gx = 0; gx <= 360; gx += U) html += svgLine(gx, 0, gx, 240, 'ml-grid');
      for (let gy = 0; gy <= 240; gy += U) html += svgLine(0, gy, 360, gy, 'ml-grid');
      html += `<rect class="ml-box" x="${X}" y="${top[1]}" width="${base * U}" height="${height * U}"/>`;
      html += `<polygon class="ml-shape ml-shape-fill" points="${X},${Y} ${right},${Y} ${top.join(',')}"/>`;
      if (apex < 0) html += svgLine(top[0], Y, X, Y, 'ml-extend');
      if (apex > base) html += svgLine(right, Y, top[0], Y, 'ml-extend');
      html += svgLine(top[0], top[1], top[0], Y, 'ml-height');
      const side = apex >= base ? -1 : 1;
      html += `<path class="ml-right-mark" d="M${top[0] + side * 9} ${Y} v-9 h${-side * 9}"/>`;
      html += svgText(X + (base * U) / 2, Y + 17, base, 'ml-num ml-strong ml-halo');
      html += svgText(top[0] + side * 12, Y - (height * U) / 2 + 5, height, 'ml-num ml-strong ml-halo');
      art.innerHTML = html;
      handle.setAttribute('transform', `translate(${top[0]} ${top[1]})`);
      canvas.setAttribute('aria-label', `مثلث قاعدته ${base} وارتفاعه ${height} على شبكة مربعات`);
      baseSlider.set({ min: 1, max: 12, value: base });
      heightSlider.set({ min: 1, max: 10, value: height });
      apexSlider.set({ min: -3, max: base + 3, value: apex });
      const area = (base * height) / 2;
      lab.note(`
        <p>المساحة = نصف القاعدة × الارتفاع</p>
        <p>${bdi(`½ × ${base} × ${height} = ${area}`)}، أي ${unitsWord(area)}.</p>
        <p>حرّك الرأس أفقياً: القاعدة والارتفاع لا يتغيران، فالمساحة لا تتغير.</p>`);
    }

    lab.examples(data.examples, (ex) => {
      base = ex.base;
      height = ex.height;
      apex = Math.min(2, base);
      update();
    });
    update();

    lab.quiz(() => {
      const b = randInt(2, 6) * 2;
      const h = randInt(3, 9);
      const area = (b * h) / 2;
      const show = (v) => bdi(v);
      return {
        prompt: `مثلث قاعدته ${num(b)} وارتفاعه ${num(h)}. ما مساحته بالوحدات المربعة؟`,
        hide: true,
        options: options(show(area), [b * h, b + h, area + b, area + 2].map(show)),
        why: bdi(`½ × ${b} × ${h} = ${area}`)
      };
    });
  }

  models.triangle = (lab, data) => (data.mode === 'area' ? areaModel(lab, data) : vertexModel(lab, data));

  // ---------- 9. المنقلة ----------
  const angleType = (a) => {
    if (a === 0) return 'زاوية صفرية';
    if (a < 90) return 'زاوية حادة';
    if (a === 90) return 'زاوية قائمة';
    return a < 180 ? 'زاوية منفرجة' : 'زاوية مستقيمة';
  };

  models.protractor = (lab, data) => {
    const CX = 180;
    const CY = 186;
    const R = 166;
    let angle = data.angle;
    let side = 'right';
    let locked = false;
    const polar = (theta, radius) => {
      const rad = (theta * Math.PI) / 180;
      return [+(CX + radius * Math.cos(rad)).toFixed(2), +(CY - radius * Math.sin(rad)).toFixed(2)];
    };

    const canvas = svg(360, 204, 'ml-protractor');
    const face = svgEl('g', {}, canvas);
    const rays = svgEl('g', {}, canvas);
    const handle = svgEl('g', {}, canvas);
    svgEl('circle', { r: 30, class: 'ml-hit' }, handle);
    svgEl('circle', { r: 8, class: 'ml-dot' }, handle);
    const badge = el('p', 'ml-badge');
    lab.stage.append(canvas, badge);
    const range = slider('قياس الزاوية', (v) => set(v));
    const sides = choices([{ label: 'الضلع الثابت إلى اليمين', value: 'right' }, { label: 'الضلع الثابت إلى اليسار', value: 'left' }], (v) => {
      side = v;
      update();
    }, 'اتجاه الضلع الثابت');
    lab.controls.append(range.el, sides.el);
    drag(canvas, handle, (x, y) => {
      if (locked) return;
      const theta = Math.round((Math.atan2(Math.max(0, CY - y), x - CX) * 180) / Math.PI);
      set(side === 'right' ? theta : 180 - theta);
    });

    // وجه المنقلة: التدريج الصحيح هو الذي يبدأ بالصفر عند الضلع الثابت
    function drawFace() {
      const inner = side === 'right';
      let html = `<path class="ml-face" d="M${CX - R} ${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY} Z"/>`;
      const band = inner ? R - 38 : R - 18;
      html += `<path class="ml-band" d="M${CX - band} ${CY} A${band} ${band} 0 0 1 ${CX + band} ${CY}"/>`;
      for (let t = 0; t <= 180; t++) {
        const len = t % 10 === 0 ? 10 : (t % 5 === 0 ? 7 : 4);
        const [x1, y1] = polar(t, R);
        const [x2, y2] = polar(t, R - len);
        html += svgLine(x1, y1, x2, y2, 'ml-tickmark');
      }
      for (let t = 0; t <= 180; t += 10) {
        const [ox, oy] = polar(t, R - 18);
        const [ix, iy] = polar(t, R - 38);
        html += svgText(ox, oy + (t % 180 === 0 ? -2 : 4), 180 - t, inner ? 'ml-scale' : 'ml-scale is-read');
        html += svgText(ix, iy + (t % 180 === 0 ? -2 : 4), t, inner ? 'ml-scale is-read' : 'ml-scale');
      }
      face.innerHTML = html;
    }

    function set(v) {
      angle = clamp(v, 0, 180);
      lab.clearExample();
      update();
    }

    function update() {
      const theta = side === 'right' ? angle : 180 - angle;
      const base = side === 'right' ? 0 : 180;
      drawFace();
      const [bx, by] = polar(base, R - 2);
      const [mx, my] = polar(theta, R - 2);
      const [ax, ay] = polar(theta, 34);
      const [sx, sy] = polar(base, 34);
      rays.innerHTML = `<path class="ml-angle-x" d="M${CX} ${CY} L${sx} ${sy} A34 34 0 0 ${side === 'right' ? 0 : 1} ${ax} ${ay} Z"/>`
        + svgLine(CX, CY, bx, by, 'ml-ray ml-ray-fixed') + svgLine(CX, CY, mx, my, 'ml-ray')
        + `<circle cx="${CX}" cy="${CY}" r="4" class="ml-center"/>`;
      const [hx, hy] = polar(theta, R - 62);
      handle.setAttribute('transform', `translate(${hx} ${hy})`);
      canvas.setAttribute('aria-label', locked ? 'منقلة عليها زاوية، اقرأ قياسها' : `منقلة عليها زاوية قياسها ${angle} درجة`);
      range.set({ min: 0, max: 180, value: angle, text: `${angle}°` });
      sides.select(side);
      badge.innerHTML = `${bdi(`${angle}°`)} ${angleType(angle)}`;
      lab.note(`
        <p>ابدأ من الصفر الذي على الضلع الثابت: اقرأ التدريج <strong>${side === 'right' ? 'الداخلي' : 'الخارجي'}</strong> المظلَّل.</p>
        <p>قياس الزاوية ${bdi(`${angle}°`)}، فهي ${angleType(angle)}.</p>`);
    }

    lab.examples(data.examples, (ex) => {
      angle = ex.angle;
      update();
    });
    update();

    lab.quiz(() => {
      const saved = angle;
      const target = randInt(2, 16) * 10 + pick([0, 5]);
      const restore = () => {
        angle = saved;
        locked = false;
        update();
      };
      if (Math.random() < 0.5) {
        angle = 0;
        update();
        return {
          prompt: `ارسم زاوية قياسها ${bdi(`${target}°`)} ثم اضغط «تحقّق».`,
          hide: false,
          check: () => Math.abs(angle - target) <= 2,
          why: `المطلوب ${bdi(`${target}°`)} وهي ${angleType(target)}. اقرأ من الصفر الذي على الضلع الثابت.`
        };
      }
      angle = target === 90 ? 45 : target;
      locked = true;
      update();
      const right = angle;
      return {
        prompt: 'اقرأ الزاوية المرسومة. كم قياسها؟',
        hide: true,
        options: [right, 180 - right].sort((x, y) => x - y).map((v) => ({ label: bdi(`${v}°`), ok: v === right })),
        why: `هذه ${angleType(right)}، وقياسها ${bdi(`${right}°`)}، ونقرؤه من الصفر الذي على الضلع الثابت.`,
        done: restore
      };
    });
  };

  // ---------- 10. الإحصاء ----------
  // حزم الخمسة: أربعة أعمدة والخامسة مائلة
  function tally(count) {
    if (!count) return '<span aria-hidden="true">—</span>';
    let html = '';
    let x = 3;
    for (let k = 0; k < count; k++) {
      if (k % 5 === 4) {
        html += svgLine(x - 27, 19, x - 1, 5, 'ml-tally');
        x += 8;
      } else {
        html += svgLine(x, 3, x, 21, 'ml-tally');
        x += 6;
      }
    }
    return `<svg class="ml-svg ml-tally-svg" viewBox="0 0 ${x} 24" width="${x}" height="24" aria-hidden="true">${html}</svg>`;
  }

  function dotsModel(lab, data) {
    const MAX = 12;
    let items = [];
    let axis = '';
    const plot = el('div', 'ml-plot');
    plot.dir = 'ltr';
    const axisName = el('p', 'ml-axis-name');
    const table = el('div', 'ml-tally-table');
    lab.stage.append(plot, axisName, table);
    const most = button('أيّها الأكثر؟', () => answer(Math.max), 'ml-primary');
    const least = button('أيّها الأقل؟', () => answer(Math.min));
    lab.controls.append(row('', most, least));

    function load(source) {
      axis = source.axis || data.axis || '';
      items = source.items.map((it) => ({ label: String(it.label), count: it.count }));
      plot.innerHTML = '';
      items.forEach((item) => {
        const column = el('div', 'ml-column');
        const marks = el('div', 'ml-marks');
        const change = (delta) => {
          item.count = clamp(item.count + delta, 0, MAX);
          lab.clearExample();
          update();
        };
        const plus = button('+', () => change(1), 'ml-square');
        const minus = button('−', () => change(-1), 'ml-square');
        plus.setAttribute('aria-label', `أضف إشارة عند ${item.label}`);
        minus.setAttribute('aria-label', `احذف إشارة من ${item.label}`);
        column.append(marks, el('bdi', 'ml-column-label', esc(item.label)), plus, minus);
        item.view = { marks, plus, minus };
        plot.append(column);
      });
      update();
    }

    function answer(fn) {
      const value = fn(...items.map((it) => it.count));
      const names = items.filter((it) => it.count === value).map((it) => bdi(esc(it.label))).join(' و ');
      lab.note(`<p>${fn === Math.max ? 'الأكثر' : 'الأقل'}: ${names}، وعدد الإشارات ${num(value)}.</p>`);
    }

    function update() {
      items.forEach((item) => {
        const { marks, plus, minus } = item.view;
        marks.innerHTML = `<span aria-hidden="true">${'<b>×</b>'.repeat(item.count)}</span><span class="sr-only">${esc(item.label)}: ${item.count}</span>`;
        setDisabled(plus, item.count >= MAX, minus);
        setDisabled(minus, item.count <= 0, plus);
      });
      axisName.textContent = axis;
      table.innerHTML = `
        <table>
          <thead><tr><th>${esc(axis)}</th><th>الإشارات</th><th>العدد</th></tr></thead>
          <tbody>${items.map((it) => `<tr><th>${bdi(esc(it.label))}</th><td dir="ltr">${tally(it.count)}</td><td>${num(it.count)}</td></tr>`).join('')}</tbody>
        </table>`;
      lab.note(`<p>مجموع الإشارات ${num(items.reduce((s, it) => s + it.count, 0))}. كل ${bdi('×')} تمثّل مرة واحدة، والحزمة المشطوبة تساوي 5.</p>`);
    }

    lab.examples(data.examples, load);
    load(data);

    lab.quiz(() => {
      const top = Math.max(...items.map((it) => it.count));
      const winners = items.filter((it) => it.count === top);
      if (winners.length === 1 && items.length >= 3) {
        const show = (it) => bdi(esc(it.label));
        return {
          prompt: 'أيّها الأكثر؟',
          hide: true,
          options: options(show(winners[0]), items.map(show)),
          why: `عند ${show(winners[0])} أكبر عدد من الإشارات، وهو ${num(top)}.`
        };
      }
      const item = pick(items);
      return {
        prompt: `كم إشارة عند ${bdi(esc(item.label))}؟`,
        lock: true,
        options: options(num(item.count), [item.count + 1, item.count + 2, Math.max(0, item.count - 1), item.count + 5].map(num)),
        why: `عدد الإشارات ${num(item.count)}.`
      };
    });
  }

  function meanModel(lab, data) {
    let values = [];
    let balls = [];
    let timer = 0;
    const plot = el('div', 'ml-plot');
    plot.dir = 'ltr';
    const facts = el('div', 'ml-facts');
    lab.stage.append(plot, facts);
    const share = button('وزّع بالتساوي', () => spread(), 'ml-primary');
    const reset = button('أعد القيم', () => rebuild());
    const add = button('أضف قيمة', () => {
      values.push(randInt(1, 9));
      edited();
    });
    const remove = button('احذف قيمة', () => {
      values.pop();
      edited();
    });
    lab.controls.append(row('', share, reset), row('', add, remove));

    function edited() {
      lab.clearExample();
      rebuild();
    }

    function load(source) {
      values = source.values.slice();
      rebuild();
    }

    function rebuild() {
      clearTimeout(timer);
      balls = values.slice();
      plot.innerHTML = '';
      values.forEach((_, i) => {
        const column = el('div', 'ml-column');
        const change = (delta) => {
          values[i] = clamp(values[i] + delta, 0, 12);
          lab.clearExample();
          clearTimeout(timer);
          balls = values.slice();
          update();
        };
        const plus = button('+', () => change(1), 'ml-square');
        const minus = button('−', () => change(-1), 'ml-square');
        plus.setAttribute('aria-label', `زد القيمة ${i + 1}`);
        minus.setAttribute('aria-label', `أنقص القيمة ${i + 1}`);
        column.append(el('div', 'ml-marks'), el('bdi', 'ml-column-label'), plus, minus);
        plot.append(column);
      });
      update();
    }

    function drawBalls() {
      Array.from(plot.children).forEach((column, i) => {
        column.querySelector('.ml-marks').innerHTML = `<span aria-hidden="true">${'<i class="ml-ball"></i>'.repeat(balls[i])}</span><span class="sr-only">القيمة ${i + 1}: ${balls[i]}</span>`;
        column.querySelector('.ml-column-label').textContent = balls[i];
      });
    }

    function summary() {
      const sum = values.reduce((s, v) => s + v, 0);
      const count = values.length;
      const tenths = Math.floor((sum * 20 + count) / (2 * count));
      const exact = (sum * 10) % count === 0;
      return { sum, count, even: sum % count === 0, text: `${sum} ÷ ${count} ${exact ? '=' : '≈'} ${fmtScaled(tenths, 10)}` };
    }

    function update() {
      drawBalls();
      const columns = Array.from(plot.children);
      columns.forEach((column, i) => {
        const [plus, minus] = column.querySelectorAll('button');
        setDisabled(plus, values[i] >= 12, minus);
        setDisabled(minus, values[i] <= 0, plus);
      });
      setDisabled(add, values.length >= 7, remove);
      setDisabled(remove, values.length <= 3, add);
      const sorted = values.slice().sort((a, b) => a - b);
      const n = sorted.length;
      const middle = n % 2 ? [Math.floor(n / 2)] : [n / 2 - 1, n / 2];
      const mode = modes(values);
      const mid = median(values);
      facts.innerHTML = `
        <p>القيم مرتبة: <span class="ml-sorted" dir="ltr">${sorted.map((v, i) => `<bdi class="${middle.includes(i) ? 'is-middle' : ''}">${v}</bdi>`).join('')}</span></p>
        <p>الوسيط: <strong>${bdi(mid)}</strong>${n % 2 ? '' : ` ، وهو معدل الوسطيين ${bdi(`(${sorted[middle[0]]} + ${sorted[middle[1]]}) ÷ 2`)}`}</p>
        <p>المنوال: ${mode.length ? `<strong>${mode.map(num).join(' و ')}</strong>` : '<strong>لا منوال</strong> (لم تتكرر أي قيمة)'}</p>
        <p>المدى: ${bdi(`${sorted[n - 1]} − ${sorted[0]} = ${range(values)}`)}</p>`;
      const s = summary();
      lab.note(`<p>الوسط الحسابي = المجموع ÷ العدد = ${bdi(s.text)}</p>`);
    }

    function spread() {
      clearTimeout(timer);
      balls = values.slice();
      drawBalls();
      const moves = evenMoves(values);
      const step = () => {
        if (!plot.isConnected) return;
        const move = moves.shift();
        if (move) {
          balls[move[0]]--;
          balls[move[1]]++;
          if (!reducedMotion()) {
            drawBalls();
            timer = setTimeout(step, 450);
          } else step();
          return;
        }
        drawBalls();
        const s = summary();
        lab.note(s.even
          ? `<p>صارت الأعمدة متساوية، في كل منها ${num(s.sum / s.count)}.</p><p>الوسط الحسابي = ${bdi(s.text)}</p>`
          : `<p>لا تتساوى الأعمدة بأعداد صحيحة، فالفرق بينها كرة واحدة.</p><p>الوسط الحسابي = ${bdi(s.text)}</p>`);
      };
      step();
    }

    lab.examples(data.examples, load);
    load(data);

    lab.quiz(() => {
      const count = randInt(3, 5);
      const mean = randInt(3, 8);
      const list = Array(count).fill(mean);
      for (let k = 0; k < 6; k++) {
        const i = randInt(0, count - 1);
        const j = randInt(0, count - 1);
        if (list[i] > 0 && i !== j) {
          list[i]--;
          list[j]++;
        }
      }
      return {
        prompt: `ما الوسط الحسابي للقيم ${list.map(num).join('، ')}؟`,
        hide: true,
        options: options(num(mean), [mean + 1, mean - 1, mean + 2, mean * count].map(num)),
        why: bdi(`${mean * count} ÷ ${count} = ${mean}`)
      };
    });
  }

  models.stats = (lab, data) => (data.mode === 'mean' ? meanModel(lab, data) : dotsModel(lab, data));

  function mount(host, data) {
    if (!host || !data || !Object.prototype.hasOwnProperty.call(models, data.type)) return;
    const lab = shell(host, data);
    models[data.type](lab, data);
    lab.ready();
  }

  return {
    mount,
    types: Object.keys(models),
    _calc: {
      group, fmtScaled, gcd, lcm, simplify, addFractions, divisionSteps, roundTo, factorize, divisors,
      isPrime, roundAngles, triAngles, classifyTriangle, median, modes, range, evenMoves
    }
  };
})();
window.__MATH_LAB_MODULE_READY__ = true;
