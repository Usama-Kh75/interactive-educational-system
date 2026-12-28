// =========================================================================
// مختبر القواعد (GrammarLab) — وحدة كسولة: خمسة نماذج لقواعد العربية
// إعداد المهندس أسامة خليل هاشم
// لا تحفظ شيئاً في التخزين.
// قاعدة ثابتة: لا تُقسَّم كلمة عربية بين عنصرين أبداً.
// =========================================================================

window.GrammarLab = (() => {
  const esc = (v) => escapeHtml(v);
  const attr = (v) => escapeForAttribute(v);

  const SIGNS = {
    'الضمة': 'ـُ', 'الفتحة': 'ـَ', 'الكسرة': 'ـِ', 'السكون': 'ـْ',
    'الألف': 'ا', 'الواو': 'و', 'الياء': 'ي', 'الكسرة بدل الفتحة': 'ـِ'
  };
  const KIND_LABELS = { noun: 'اسم', verb: 'فعل', particle: 'حرف' };
  const KIND_HINT = 'الاسم يدل على إنسان أو حيوان أو شيء، والفعل عمل له زمن، والحرف لا يتم معناه وحده.';
  const ROLE_QUESTIONS = { noun: 'ما موقعها؟', verb: 'ما نوع الفعل؟', particle: 'ما هذا الحرف؟' };

  const signHtml = (sign) => {
    if (!sign) return '';
    const mark = Object.prototype.hasOwnProperty.call(SIGNS, sign) ? SIGNS[sign] : '';
    return `<span class="gl-sign">${esc(sign)}${mark ? ` <span class="gl-mark" aria-hidden="true">${mark}</span>` : ''}</span>`;
  };

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  // خلط يخالف كل الترتيبات الممنوعة
  function shuffleAway(list, isBad) {
    let out = shuffle(list);
    for (let i = 0; i < 40 && isBad(out); i++) out = shuffle(list);
    for (let i = 1; i < list.length && isBad(out); i++) out = out.slice(1).concat(out[0]);
    return out;
  }

  function el(tag, className, html) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function button(html, onClick, className = '') {
    const b = el('button', `gl-btn ${className}`.trim(), html);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  // aria-disabled بدل disabled كي لا يضيع التركيز من الزر
  const isOff = (b) => b.getAttribute('aria-disabled') === 'true';
  const setOff = (b, off) => b.setAttribute('aria-disabled', String(off));
  const pressed = (b, on) => b.setAttribute('aria-pressed', String(on));
  const focus = (node) => node && node.focus({ preventScroll: true });

  function group(label, className = '') {
    const node = el('div', `gl-row ${className}`.trim());
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', label);
    return node;
  }

  function verdictHtml(ok, reason) {
    return `<strong>${ok ? '✔ صحيح' : '✖ ليس كذلك'}</strong>${reason ? ` <span>${esc(reason)}</span>` : ''}`;
  }

  function showFeedback(box, ok, reason) {
    box.hidden = false;
    box.className = `gl-feedback ${ok ? 'is-ok' : 'is-err'}`;
    box.innerHTML = verdictHtml(ok, reason);
  }

  // =======================================================================
  // المشاهد الصغيرة (SVG). المشهد من اليمين إلى اليسار
  // =======================================================================
  const txt = (x, y, text, cls = '') =>
    `<text x="${x}" y="${y}" class="${cls}" direction="rtl" text-anchor="middle">${esc(text)}</text>`;
  const line = (x1, y1, x2, y2, cls = 'gl-line') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
  const box = (x, y, w, h, cls = 'gl-box') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="${cls}"/>`;
  // رأس سهم يشير إلى اليسار عند (x,y)
  const headLeft = (x, y) => `<path class="gl-head" d="M${x} ${y} l10 -6 v12 z"/>`;

  const ICONS = {
    person: '<circle cx="0" cy="-22" r="10" class="gl-ink"/><path d="M-15 22 v-18 q0 -13 15 -13 t15 13 v18 z" class="gl-ink"/>',
    woman: '<circle cx="0" cy="-22" r="10" class="gl-ink"/><path d="M0 -10 L18 22 H-18 Z" class="gl-ink"/>',
    tree: '<rect x="-4" y="2" width="8" height="22" class="gl-wood"/><circle cx="0" cy="-12" r="18" class="gl-leafy"/>',
    book: '<rect x="-15" y="-20" width="30" height="42" rx="3" class="gl-ink"/><path d="M-8 -20 v42 M-2 -10 h11 M-2 -2 h11" class="gl-page"/>'
  };
  const ICON_NAMES = { person: 'شخص', woman: 'امرأة', tree: 'شجرة', book: 'كتاب' };

  const scenes = {
    count(s) {
      const icon = Object.prototype.hasOwnProperty.call(ICONS, s.icon) ? s.icon : 'person';
      const n = s.n >= 3 ? 4 : (s.n === 2 ? 2 : 1);
      const female = icon === 'woman' || icon === 'tree';
      const label = n === 1 ? (female ? 'واحدة' : 'واحد')
        : (n === 2 ? (female ? 'اثنتان' : 'اثنان') : `أكثر من ${female ? 'اثنتين' : 'اثنين'}`);
      let art = '';
      for (let i = 0; i < n; i++) {
        art += `<g transform="translate(${160 + ((n - 1) / 2 - i) * 56} 48)">${ICONS[icon]}</g>`;
      }
      return { art: art + txt(160, 101, label), label: `${ICON_NAMES[icon]}: ${label}` };
    },

    time(s) {
      const NOW = 160;
      const at = s.at === 'past' || s.at === 'command' ? s.at : 'present';
      let art = '';
      if (at === 'past') art += '<rect x="185" y="48" width="100" height="28" class="gl-shade"/><circle cx="235" cy="62" r="8" class="gl-event"/>';
      if (at === 'present') art += '<rect x="45" y="48" width="129" height="28" class="gl-shade"/><circle cx="160" cy="62" r="8" class="gl-event"/>';
      if (at === 'command') art += `${box(176, 6, 94, 32)}<path class="gl-box" d="M190 38 l-10 10 l24 -10"/>${txt(223, 28, 'افعل!')}<rect x="45" y="48" width="95" height="28" class="gl-shade"/><circle cx="100" cy="62" r="8" class="gl-event"/>`;
      art += line(300, 62, 26, 62) + headLeft(20, 62) + line(NOW, 44, NOW, 80, 'gl-now')
        + txt(NOW, 97, 'الآن') + txt(276, 97, 'الماضي', 'gl-small') + txt(48, 97, 'المستقبل', 'gl-small');
      const said = {
        past: 'خط الزمن: الحدث وقع قبل الآن',
        present: 'خط الزمن: الحدث يقع الآن وما بعده',
        command: 'خط الزمن: طلب يقال الآن، والحدث بعده'
      }[at];
      return { art, label: said };
    },

    gap(s) {
      // الحدث الأول على اليمين
      const event = (x, y, name) => box(x, y, 84, 30) + txt(x + 42, y + 21, name);
      let art = line(300, 78, 26, 78) + headLeft(20, 78);
      let caption;
      if (s.rel === 'with') {
        art += event(118, 6, s.a) + event(118, 40, s.b);
        caption = 'معاً، بلا ترتيب';
      } else if (s.rel === 'next') {
        art += event(162, 36, s.a) + event(74, 36, s.b);
        caption = 'أولاً، ثم بعده مباشرة';
      } else {
        art += event(208, 36, s.a) + event(28, 36, s.b)
          + '<path class="gl-dash" d="M208 51 H112"/>' + txt(160, 40, 'مهلة', 'gl-small');
        caption = 'أولاً، ثم بعده بمهلة';
      }
      return { art: art + txt(160, 101, caption), label: `${s.a} و ${s.b}: ${caption}` };
    },

    act(s) {
      const art = box(206, 38, 104, 38) + txt(258, 63, s.from) + box(10, 38, 104, 38) + txt(62, 63, s.to)
        + line(206, 57, 124, 57) + headLeft(116, 57) + txt(160, 36, s.verb)
        + txt(258, 98, 'من قام بالفعل', 'gl-small') + txt(62, 98, 'من وقع عليه', 'gl-small');
      return { art, label: `${s.from} ${s.verb} ${s.to}` };
    },

    place(s) {
      // قط بسيط مركزه (x, y) عند قاعدته
      const cat = (x, y) => `<g transform="translate(${x} ${y})">
        <path class="gl-tail" d="M14 -6 q18 -4 12 -24"/>
        <ellipse cx="0" cy="-13" rx="17" ry="13" class="gl-cat"/>
        <path class="gl-cat" d="M-14 -34 l2 -15 l8 8 h8 l8 -8 l2 15 z"/>
        <circle cx="0" cy="-31" r="13" class="gl-cat"/>
        <circle cx="-5" cy="-33" r="2" class="gl-ink"/><circle cx="5" cy="-33" r="2" class="gl-ink"/></g>`;
      const crate = (x) => `<rect x="${x}" y="48" width="80" height="36" class="gl-crate"/>`;
      const arrow = (x1, x2, dashed) => line(x1, 66, x2 + 6, 66, dashed ? 'gl-dash' : 'gl-line') + headLeft(x2, 66);
      const views = {
        in: ['القط داخل الصندوق', cat(160, 72) + crate(120)],
        on: ['القط فوق الصندوق', crate(120) + cat(160, 48)],
        from: ['القط يخرج من الصندوق', crate(190) + arrow(186, 118, false) + cat(80, 84)],
        to: ['القط يتجه إلى الصندوق', cat(240, 84) + arrow(204, 122, false) + crate(36)],
        away: ['القط يبتعد عن الصندوق', crate(234) + arrow(228, 100, true) + cat(52, 84)]
      };
      const [caption, art] = views[s.rel] || views.in;
      return { art: line(10, 84, 310, 84) + art + txt(160, 104, caption), label: caption };
    }
  };

  function sceneHtml(scene) {
    if (!scene || !Object.prototype.hasOwnProperty.call(scenes, scene.kind)) return '';
    const { art, label } = scenes[scene.kind](scene);
    return `<svg class="gl-scene" viewBox="0 -4 320 114" role="img" aria-label="${attr(label)}">${art}</svg>`;
  }

  // =======================================================================
  // هيكل النموذج
  // =======================================================================
  function shell(data) {
    const section = el('section', 'grammar-lab', `
      <h4 class="gl-title">${esc(data.title)}</h4>
      <p class="gl-prompt">${esc(data.prompt)}</p>
      <div class="gl-body"></div>
      <div class="sr-only" aria-live="polite"></div>`);
    section.dir = 'rtl';
    const live = section.querySelector('[aria-live]');
    let timer = 0;
    return {
      section,
      body: section.querySelector('.gl-body'),
      announce(text) {
        clearTimeout(timer);
        live.textContent = '';
        timer = setTimeout(() => { live.textContent = text; }, 120);
      }
    };
  }

  const models = {};

  // ---------- 1. بدّل ولاحظ ----------
  const caseWords = (cas, feminine) => {
    const words = { raf: ['مرفوع', 'رفع'], nasb: ['منصوب', 'نصب'], jar: ['مجرور', 'جر'] }[cas];
    if (!words) return null;
    return {
      adjective: words[0] + (feminine ? 'ة' : ''),
      sign: `${words[1]}${feminine ? 'ها' : 'ه'}`
    };
  };
  const BUILT_ON = { 'الفتحة': 'الفتح', 'السكون': 'السكون', 'الضمة': 'الضم', 'الكسرة': 'الكسر' };

  function explain(tile) {
    const role = tile.role || '';
    const head = `${tile.w}: `;
    if (tile.cas === 'mabni') {
      const on = tile.sign ? `على ${BUILT_ON[tile.sign] || tile.sign}` : '';
      return `${head}${role}${role ? '، ' : ''}مبني ${on}`.trim() + '.';
    }
    const words = caseWords(tile.cas, /ة$/.test(role.split(' ')[0]));
    if (!words) return `${head}${role || 'حرف'}.`;
    // الدور قد يتضمن الحالة (مثل «اسم مجرور») فلا تُكرَّر
    const said = role.includes(words.adjective) ? role : `${role} ${words.adjective}`.trim();
    return `${head}${said}${tile.sign ? `، وعلامة ${words.sign} ${tile.sign}` : ''}.`;
  }

  models.switch = (ui, data) => {
    const groups = data.groups;
    const sentences = data.sentences;
    let sentence = 0;
    let key = '';
    let previous = null;
    let quiz = null;

    const controls = el('div', 'gl-controls');
    const scene = el('div', 'gl-scene-box');
    const tiles = el('div', 'gl-tiles');
    const changed = el('p', 'gl-changed-line');
    const note = el('p', 'gl-note');
    const tryBox = el('div', 'gl-try');

    const startKey = (s) => (s.states[data.start] ? data.start : Object.keys(s.states)[0]);

    const sentenceRow = group('الجملة');
    const sentenceButtons = sentences.map((s, i) => button(esc(s.label), () => {
      if (isOff(sentenceButtons[i])) return;
      closeQuiz();
      sentence = i;
      if (!s.states[key]) key = startKey(s);
      previous = null;
      update();
    }));
    sentenceRow.append(...sentenceButtons);
    if (sentences.length > 1) controls.append(sentenceRow);

    const withOption = (g, id) => {
      const parts = key.split('|');
      parts[g] = id;
      return parts.join('|');
    };
    const groupButtons = groups.map((g, gi) => {
      const node = group(g.label);
      node.append(el('span', 'gl-row-label', `${esc(g.label)}:`));
      const buttons = g.options.map((o) => {
        const b = button(esc(o.label), () => {
          const next = withOption(gi, o.id);
          if (isOff(b) || next === key) return;
          closeQuiz();
          previous = sentences[sentence].states[key];
          key = next;
          update(true);
        });
        b.dataset.option = o.id;
        return b;
      });
      node.append(...buttons);
      controls.append(node);
      return buttons;
    });

    function tileHtml(tile, mark, blank) {
      return `<div class="gl-tile${mark ? ' is-changed' : ''}" data-cas="${attr(blank ? '' : (tile.cas || ''))}">
        <span class="gl-word">${blank ? '<span aria-hidden="true">؟</span><span class="sr-only">الكلمة المطلوبة</span>' : esc(tile.w)}</span>
        ${tile.role ? `<span class="gl-role">${esc(tile.role)}</span>` : ''}
        ${blank ? '' : signHtml(tile.sign)}
      </div>`;
    }

    function update(say) {
      const s = sentences[sentence];
      const state = s.states[key];
      const asking = quiz && !quiz.done;
      const changes = [];
      const before = new Map((previous ? previous.tiles : []).filter((t) => t.k).map((t) => [t.k, t.w]));
      tiles.innerHTML = state.tiles.map((t) => {
        const old = t.k ? before.get(t.k) : undefined;
        const mark = old !== undefined && old !== t.w;
        if (mark) changes.push(`${old} ← ${t.w}`);
        return tileHtml(t, mark, asking && t.k === quiz.k);
      }).join('');
      scene.innerHTML = sceneHtml(state.scene);
      changed.hidden = asking || !previous;
      changed.innerHTML = `<strong>ما الذي تغيّر؟</strong> ${changes.length
        ? changes.map((c) => `<span class="gl-change">${esc(c)}</span>`).join(' ')
        : 'لم تتغيّر أي كلمة.'}`;
      note.hidden = asking || !state.note;
      note.innerHTML = `<strong>ماذا نلاحظ:</strong> ${esc(state.note)}`;
      sentenceButtons.forEach((b, i) => {
        pressed(b, i === sentence);
        setOff(b, Boolean(asking));
      });
      groupButtons.forEach((buttons, gi) => {
        const chosen = key.split('|')[gi];
        buttons.forEach((b) => {
          pressed(b, b.dataset.option === chosen);
          setOff(b, Boolean(asking) || !s.states[withOption(gi, b.dataset.option)]);
        });
      });
      if (say) ui.announce(`${changes.join('، ')} ${state.note || ''}`.trim());
    }

    // أسئلة ممكنة: بلاطة لها k وله صيغتان مختلفتان على الأقل بين حالات الجملة
    const candidates = [];
    sentences.forEach((s, si) => {
      const forms = new Map();
      Object.values(s.states).forEach((state) => state.tiles.forEach((t) => {
        if (!t.k) return;
        if (!forms.has(t.k)) forms.set(t.k, new Set());
        forms.get(t.k).add(t.w);
      }));
      Object.entries(s.states).forEach(([stateKey, state]) => state.tiles.forEach((t) => {
        if (t.k && forms.get(t.k).size > 1) candidates.push({ si, stateKey, tile: t, forms: [...forms.get(t.k)] });
      }));
    });

    const wanted = (stateKey) => stateKey.split('|')
      .map((id, gi) => (groups[gi].options.find((o) => o.id === id) || {}).label)
      .filter(Boolean).join('، ');

    let opener = null;
    let panel = null;
    let saved = null;
    let last = '';

    // restore: زر «أنهِ التحدي» يعيد الحالة السابقة، أما الضغط على زر حالة فيبقى على المعروض
    function closeQuiz(restore) {
      if (!quiz) return;
      if (restore) ({ sentence, key, previous } = saved);
      quiz = null;
      panel.innerHTML = '';
      panel.hidden = true;
      opener.hidden = false;
      update();
    }

    function ask() {
      if (!quiz) saved = { sentence, key, previous };
      const fresh = candidates.filter((c) => `${c.si}|${c.stateKey}|${c.tile.k}` !== last);
      const c = pick(fresh.length ? fresh : candidates);
      last = `${c.si}|${c.stateKey}|${c.tile.k}`;
      quiz = { k: c.tile.k, done: false };
      sentence = c.si;
      key = c.stateKey;
      previous = null;
      opener.hidden = true;
      panel.hidden = false;
      panel.innerHTML = '';
      update();

      const question = el('p', 'gl-question', `المطلوب: <strong>${esc(wanted(c.stateKey))}</strong>. اختر الكلمة المناسبة للمكان «؟».`);
      question.tabIndex = -1;
      const answers = group('خيارات الجواب', 'gl-answers');
      const feedback = el('div', 'gl-feedback');
      feedback.tabIndex = -1;
      feedback.hidden = true;
      const next = button('سؤال آخر', () => ask(), 'gl-primary');
      next.hidden = true;
      const close = button('أنهِ التحدي', () => {
        closeQuiz(true);
        focus(opener);
      });
      const others = shuffle(c.forms.filter((w) => w !== c.tile.w)).slice(0, 3);
      const options = shuffle([c.tile.w, ...others]).map((w) => {
        const b = button(esc(w), () => {
          if (quiz.done) return;
          quiz.done = true;
          const ok = w === c.tile.w;
          options.forEach((x) => {
            setOff(x, true);
            if (x.dataset.word === c.tile.w) x.classList.add('is-ok');
          });
          if (!ok) b.classList.add('is-err');
          update();
          showFeedback(feedback, ok, explain(c.tile));
          next.hidden = false;
          focus(feedback);
        }, 'gl-answer');
        b.dataset.word = w;
        return b;
      });
      answers.append(...options);
      const actions = el('div', 'gl-row');
      actions.append(next, close);
      panel.append(question, answers, feedback, actions);
      focus(question);
    }

    ui.body.append(controls, scene, tiles, changed, note);
    if (candidates.length) {
      opener = button('🎯 جرّب بنفسك', ask, 'gl-primary');
      panel = el('div', 'gl-quiz');
      panel.hidden = true;
      tryBox.append(opener, panel);
      ui.body.append(tryBox);
    }
    key = startKey(sentences[0]);
    update();
  };

  // ---------- 2. أعرب خطوة خطوة ----------
  models.parse = (ui, data) => {
    const sentences = data.sentences;
    // لكل كلمة: عدد الخطوات المنجزة، والخيارات الخاطئة في الخطوة الحالية
    const progress = sentences.map((s) => s.words.map(() => ({ step: 0, wrong: new Set() })));
    let si = 0;
    let wi = 0;
    let said = null;

    const stepsOf = (w) => {
      const roles = (data.options && data.options[w.kind]) || [];
      const signs = (data.options && data.options[`${w.kind}Sign`]) || [];
      const steps = [{
        id: 'kind',
        question: 'اسم أم فعل أم حرف؟',
        list: Object.values(KIND_LABELS),
        right: KIND_LABELS[w.kind]
      }, { id: 'role', question: ROLE_QUESTIONS[w.kind], list: roles, right: w.role }];
      if (w.kind !== 'particle' && w.sign) steps.push({ id: 'sign', question: 'ما علامة إعرابه؟', list: signs, right: w.sign });
      return steps;
    };
    const words = () => sentences[si].words;
    const done = (i) => progress[si][i].step >= stepsOf(words()[i]).length;

    const top = el('div', 'gl-controls');
    const picker = group('اختر الجملة');
    const pickers = sentences.map((s, i) => button(`الجملة ${i + 1}`, () => {
      si = i;
      wi = 0;
      said = null;
      build();
    }));
    picker.append(...pickers);
    if (sentences.length > 1) top.append(picker);
    const tools = el('div', 'gl-row');
    tools.append(
      button('أعد', () => {
        progress[si] = words().map(() => ({ step: 0, wrong: new Set() }));
        wi = 0;
        said = null;
        update();
        ui.announce('بدأنا من جديد.');
      }),
      button('أظهر الإعراب كاملاً', () => {
        words().forEach((w, i) => { progress[si][i].step = stepsOf(w).length; });
        said = null;
        update();
        ui.announce(words().map((w) => w.full).join(' '));
      })
    );
    top.append(tools);

    const sentenceBox = group('كلمات الجملة', 'gl-sentence');
    const work = el('div', 'gl-work');
    const table = el('div', 'gl-parse-table');
    ui.body.append(top, sentenceBox, work, table);

    let wordButtons = [];

    function build() {
      sentenceBox.innerHTML = '';
      wordButtons = words().map((w, i) => button(`<span class="gl-word">${esc(w.w)}</span>`, () => {
        wi = i;
        said = null;
        update();
      }, 'gl-wordbtn'));
      sentenceBox.append(...wordButtons);
      update();
    }

    function answer(step, value, optionButton) {
      if (isOff(optionButton)) return;
      const w = words()[wi];
      const state = progress[si][wi];
      let why = (w.why && w.why[step.id]) || '';
      if (value !== step.right) {
        if (step.id === 'kind' && !why) why = KIND_HINT;
        state.wrong.add(value);
        setOff(optionButton, true);
        optionButton.classList.add('is-err');
        said = { ok: false, why };
        showFeedback(work.querySelector('.gl-feedback'), false, why);
        ui.announce(`ليس كذلك. ${why}`);
        return;
      }
      state.step++;
      state.wrong = new Set();
      said = { ok: true, why };
      update();
      focus(work.querySelector('.gl-next, .gl-option, .gl-feedback'));
      ui.announce(done(wi) ? `صحيح. ${w.full}` : `صحيح. ${why} ${work.querySelector('.gl-question').textContent}`);
    }

    function update() {
      pickers.forEach((b, i) => pressed(b, i === si));
      wordButtons.forEach((b, i) => {
        pressed(b, i === wi);
        b.classList.toggle('is-done', done(i));
        b.dataset.cas = done(i) ? (words()[i].cas || (words()[i].kind === 'particle' ? 'harf' : '')) : '';
        b.setAttribute('aria-label', `${words()[i].w}${done(i) ? '، أُعربت' : ''}`);
      });
      const w = words()[wi];
      const state = progress[si][wi];
      work.innerHTML = '';
      const feedback = el('div', 'gl-feedback');
      feedback.tabIndex = -1;
      feedback.hidden = true;
      if (said) showFeedback(feedback, said.ok, said.why);
      if (!done(wi)) {
        const step = stepsOf(w)[state.step];
        const options = group(step.question, 'gl-answers');
        step.list.forEach((value) => {
          const html = step.id === 'sign' ? signHtml(value) : esc(value);
          const b = button(html, () => answer(step, value, b), 'gl-option');
          if (state.wrong.has(value)) {
            setOff(b, true);
            b.classList.add('is-err');
          }
          options.append(b);
        });
        work.append(el('p', 'gl-question', `«${esc(w.w)}»: ${esc(step.question)}`), options, feedback);
      } else {
        const full = el('p', 'gl-note', esc(w.full));
        work.append(feedback, full);
        const rest = words().map((_, k) => (wi + 1 + k) % words().length).find((k) => !done(k));
        if (rest === undefined) {
          work.append(el('p', 'gl-finished', '✔ اكتمل إعراب الجملة.'));
        } else {
          const row = el('div', 'gl-row');
          row.append(button('الكلمة التالية', () => {
            wi = rest;
            said = null;
            update();
            focus(work.querySelector('.gl-option'));
          }, 'gl-primary gl-next'));
          work.append(row);
        }
      }
      const rows = words().map((x, i) => (done(i) ? `<li>${esc(x.full)}</li>` : '')).join('');
      table.innerHTML = rows ? `<p class="gl-table-title">إعراب الجملة</p><ul>${rows}</ul>` : '';
    }

    build();
  };

  // ---------- 3. صائد الكلمات ----------
  const PUNCT_HEAD = /^[«"'(\[﴿]+/;
  const PUNCT_TAIL = /[.,،؛:!?؟»"')\]…﴾]+$/;

  function huntPieces(text) {
    const pieces = [];
    text.forEach((part) => {
      if (Array.isArray(part)) {
        pieces.push({ type: 'word', w: part[0], tag: part[1] || null, why: part[2] || '' });
        return;
      }
      String(part).split(/(\s+)/).forEach((chunk) => {
        if (!chunk) return;
        if (/^\s+$/.test(chunk)) {
          pieces.push({ type: chunk.includes('\n') ? 'br' : 'space' });
          return;
        }
        const head = (chunk.match(PUNCT_HEAD) || [''])[0];
        let core = chunk.slice(head.length);
        const tail = (core.match(PUNCT_TAIL) || [''])[0];
        core = core.slice(0, core.length - tail.length);
        if (head) pieces.push({ type: 'punct', w: head });
        // شرطة أو رمز منفرد ليس كلمة
        if (core) pieces.push(/\p{L}|\p{N}/u.test(core) ? { type: 'word', w: core, tag: null, why: '' } : { type: 'punct', w: core });
        if (tail) pieces.push({ type: 'punct', w: tail });
      });
    });
    return pieces;
  }

  models.hunt = (ui, data) => {
    const tags = data.tags;
    const tagOf = (id) => tags.find((t) => t.id === id);
    let tag = tags[0].id;
    let current = 0;
    const words = [];

    const tagRow = group('نوع الكلمة المطلوبة', 'gl-tags');
    const tagButtons = tags.map((t) => {
      const b = button('', () => {
        tag = t.id;
        update();
        ui.announce(`ابحث عن: ${t.label}`);
      }, 'gl-tagbtn');
      b.dataset.cas = t.cas || '';
      return b;
    });
    tagRow.append(...tagButtons);

    const text = el('p', 'gl-hunt-text');
    text.setAttribute('role', 'group');
    text.setAttribute('aria-label', 'النص: تنقّل بين الكلمات بالأسهم');
    let token = null;
    huntPieces(data.text).forEach((piece) => {
      if (piece.type === 'space' || piece.type === 'br') {
        token = null;
        text.append(piece.type === 'br' ? document.createElement('br') : document.createTextNode(' '));
        return;
      }
      // الكلمة وعلامات ترقيمها لا يفصلها سطر
      if (!token) {
        token = el('span', 'gl-token');
        text.append(token);
      }
      if (piece.type === 'punct') {
        token.append(el('span', 'gl-punct', esc(piece.w)));
        return;
      }
      const index = words.length;
      const word = { ...piece, state: '' };
      word.button = button('', () => choose(index), 'gl-huntword');
      words.push(word);
      token.append(word.button);
    });

    const feedback = el('div', 'gl-feedback');
    feedback.hidden = true;
    const tools = el('div', 'gl-row');
    tools.append(
      button('أظهر الباقي', () => {
        words.forEach((w) => { if (w.tag && !w.state) w.state = 'shown'; });
        update();
        feedback.hidden = true;
        ui.announce('ظهرت الكلمات الباقية.');
      }),
      button('أعد', () => {
        words.forEach((w) => { w.state = ''; });
        update();
        feedback.hidden = true;
        ui.announce('بدأنا من جديد.');
      })
    );
    ui.body.append(tagRow, text, feedback, tools);

    function move(to) {
      current = Math.min(words.length - 1, Math.max(0, to));
      words.forEach((w, i) => { w.button.tabIndex = i === current ? 0 : -1; });
      focus(words[current].button);
    }

    text.addEventListener('keydown', (e) => {
      const to = {
        ArrowLeft: current + 1, ArrowDown: current + 1,
        ArrowRight: current - 1, ArrowUp: current - 1,
        Home: 0, End: words.length - 1
      }[e.key];
      if (to === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      move(to);
    });
    text.addEventListener('focusin', (e) => {
      const i = words.findIndex((w) => w.button === e.target);
      if (i < 0) return;
      current = i;
      words.forEach((w, k) => { w.button.tabIndex = k === i ? 0 : -1; });
    });

    function choose(i) {
      current = i;
      const word = words[i];
      let ok = false;
      let reason;
      if (word.state) {
        // كلمة مكشوفة من نوع آخر ليست جواباً صحيحاً للنوع المختار
        ok = word.tag === tag;
        reason = `${word.w}: ${tagOf(word.tag).label}. ${word.why}`;
      } else if (word.tag === tag) {
        word.state = 'found';
        ok = true;
        reason = `${word.w}: ${word.why || tagOf(tag).label}`;
      } else if (word.tag) {
        reason = 'هذه من نوع آخر، فكّر في نوعها واختره من الأعلى.';
      } else {
        reason = `ليست من المطلوب. ${word.why}`.trim();
      }
      update();
      showFeedback(feedback, ok, reason);
      ui.announce(`${ok ? 'صحيح' : 'ليس كذلك'}. ${reason}`);
    }

    function update() {
      tags.forEach((t, i) => {
        const all = words.filter((w) => w.tag === t.id);
        const got = all.filter((w) => w.state).length;
        tagButtons[i].innerHTML = `<span>${esc(t.label)}</span> <span class="gl-count">${got} من ${all.length}</span>`;
        pressed(tagButtons[i], t.id === tag);
      });
      words.forEach((w, i) => {
        const found = w.state ? tagOf(w.tag) : null;
        w.button.innerHTML = `<span class="gl-word">${esc(w.w)}</span>${found ? `<span class="gl-badge">${esc(found.label)}</span>` : ''}`;
        w.button.dataset.cas = found ? (found.cas || '') : '';
        w.button.classList.toggle('is-found', Boolean(found));
        w.button.classList.toggle('is-shown', w.state === 'shown');
        w.button.tabIndex = i === current ? 0 : -1;
      });
    }

    update();
  };

  // ---------- 4. رتّب الجملة ----------
  models.order = (ui, data) => {
    let item = 0;
    const head = el('p', 'gl-progress');
    const lineBox = group('جملتك', 'gl-line-box');
    const bank = group('الكلمات المبعثرة', 'gl-bank');
    const feedback = el('div', 'gl-feedback');
    feedback.tabIndex = -1;
    const tools = el('div', 'gl-row');
    const check = button('تحقّق', verify, 'gl-primary');
    const next = button('', () => {
      item = (item + 1) % data.items.length;
      load();
      focus(bank.querySelector('button'));
    }, 'gl-primary');
    tools.append(check, next);
    ui.body.append(head, lineBox, bank, feedback, tools);

    let solved = false;

    function load() {
      const { answers } = data.items[item];
      solved = false;
      head.textContent = data.items.length > 1 ? `الجملة ${item + 1} من ${data.items.length}` : '';
      lineBox.innerHTML = '';
      bank.innerHTML = '';
      const isAnswer = (list) => answers.some((a) => a.join(' ') === list.join(' '));
      shuffleAway(answers[0], isAnswer).forEach((w) => {
        const b = button(`<span class="gl-word">${esc(w)}</span>`, () => toggle(b), 'gl-piece-btn');
        b.dataset.word = w;
        bank.append(b);
      });
      feedback.hidden = true;
      next.hidden = true;
      check.hidden = false;
      setOff(check, true);
    }

    function toggle(b) {
      if (solved) return;
      const placing = b.parentElement === bank;
      const neighbour = b.nextElementSibling || b.previousElementSibling;
      (placing ? lineBox : bank).append(b);
      b.setAttribute('aria-label', placing ? `${b.dataset.word}، في الجملة، اضغط لإعادتها` : b.dataset.word);
      feedback.hidden = true;
      setOff(check, bank.children.length > 0);
      // عند الوضع ننتقل إلى الكلمة المجاورة، وعند الإعادة نبقى على الكلمة نفسها
      focus(placing ? (neighbour || check) : b);
      ui.announce(`جملتك: ${Array.from(lineBox.children, (x) => x.dataset.word).join(' ') || 'فارغة'}`);
    }

    function verify() {
      if (isOff(check) || solved) return;
      const { answers, done } = data.items[item];
      const mine = Array.from(lineBox.children, (b) => b.dataset.word);
      const prefix = Math.max(...answers.map((a) => {
        let n = 0;
        while (n < mine.length && a[n] === mine[n]) n++;
        return n;
      }));
      if (prefix === mine.length) {
        solved = true;
        lineBox.querySelectorAll('button').forEach((b) => setOff(b, true));
        check.hidden = true;
        next.hidden = data.items.length < 2;
        next.textContent = item === data.items.length - 1 ? 'من البداية' : 'الجملة التالية';
        showFeedback(feedback, true, done);
      } else {
        showFeedback(feedback, false, `انظر إلى الكلمة رقم ${prefix + 1} في جملتك: «${mine[prefix]}».`);
      }
      focus(feedback);
    }

    load();
  };

  // ---------- 5. صِل ----------
  models.match = (ui, data) => {
    const pairs = data.pairs;
    let chosen = null;

    const columns = el('div', 'gl-match');
    const made = el('ul', 'gl-made');
    const feedback = el('div', 'gl-feedback');
    feedback.tabIndex = -1;
    const tools = el('div', 'gl-row');
    tools.append(button('أعد', load));
    ui.body.append(columns, feedback, made, tools);

    function load() {
      chosen = null;
      columns.innerHTML = '';
      made.innerHTML = '';
      feedback.hidden = true;
      const order = pairs.map((_, i) => i);
      const orders = [order, shuffleAway(order, (list) => list.every((v, i) => v === i))];
      [data.aLabel, data.bLabel].forEach((label, side) => {
        const column = group(label, 'gl-column');
        column.append(el('p', 'gl-column-title', esc(label)));
        orders[side].forEach((i) => {
          const b = button(`<span class="gl-word">${esc(pairs[i][side])}</span>`, () => choose(b), 'gl-card');
          b.dataset.side = side;
          b.dataset.index = i;
          pressed(b, false);
          column.append(b);
        });
        columns.append(column);
      });
    }

    function choose(b) {
      if (isOff(b)) return;
      if (!chosen || chosen.dataset.side === b.dataset.side) {
        const same = chosen === b;
        if (chosen) pressed(chosen, false);
        chosen = same ? null : b;
        pressed(b, !same);
        return;
      }
      const [a, c] = b.dataset.side === '1' ? [chosen, b] : [b, chosen];
      pressed(chosen, false);
      chosen = null;
      if (a.dataset.index !== c.dataset.index) {
        showFeedback(feedback, false, 'جرّب كلمة أنسب للمعنى.');
        ui.announce('ليس كذلك. جرّب كلمة أنسب للمعنى.');
        return;
      }
      const sentence = pairs[Number(a.dataset.index)][2];
      [a, c].forEach((x) => {
        setOff(x, true);
        x.classList.add('is-ok');
      });
      made.append(el('li', '', esc(sentence)));
      const waiting = columns.querySelector('[data-side="0"]:not([aria-disabled="true"])');
      showFeedback(feedback, true, waiting ? sentence : `${sentence} أحسنت، وصلت كل الأزواج.`);
      focus(waiting || feedback);
      ui.announce(`صحيح. ${sentence}${waiting ? '' : ' أحسنت، وصلت كل الأزواج.'}`);
    }

    load();
  };

  function mount(host, data) {
    if (!host || !Array.isArray(data)) return;
    host.innerHTML = '';
    data.forEach((model) => {
      if (!model || !Object.prototype.hasOwnProperty.call(models, model.type)) return;
      const ui = shell(model);
      host.append(ui.section);
      models[model.type](ui, model);
    });
  }

  return { mount, types: Object.keys(models) };
})();
window.__GRAMMAR_LAB_MODULE_READY__ = true;
