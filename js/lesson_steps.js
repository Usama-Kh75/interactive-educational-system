// =========================================================================
// الدرس خطوات وخطوة «أتقن» وحفظ موضع الطالب
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

(function (global) {
  'use strict';

  const STORE_KEY = 'lesson_steps_v1';
  const VIEW_KEY = 'lesson_view_mode';
  const MASTERY_SIZE = 4;
  const MAX_STEPS = 60;
  const MAX_LESSONS = 2000;

  // ---------------------------------------------------------------- دوال خالصة
  const isObj = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  const int = (v) => (Number.isInteger(v) && v >= 0 ? v : null);

  function normalizeMastery(m) {
    if (!isObj(m)) return null;
    const score = int(m.score);
    const total = int(m.total);
    if (score === null || !total || total > 20 || score > total) return null;
    const at = typeof m.at === 'string' && !Number.isNaN(Date.parse(m.at)) ? m.at.slice(0, 30) : null;
    return { score, total, at };
  }

  // n عدد المقاطع اليوم: إن تغير قُصّ الموضع والمنجز على المدى الجديد وبقي done
  function normalizeRecord(rec, n) {
    const source = isObj(rec) ? rec : {};
    const count = int(n) === null ? Math.min(int(source.n) || 0, MAX_STEPS) : n;
    const v = Array.isArray(source.v)
      ? [...new Set(source.v.filter((i) => int(i) !== null && i < count))].sort((a, b) => a - b)
      : [];
    const s = Math.min(int(source.s) || 0, count);
    return { n: count, s, v, done: source.done === true, m: normalizeMastery(source.m) };
  }

  function markCompleted(rec, n, index) {
    const out = normalizeRecord(rec, n);
    if (int(index) === null || index >= out.n) return out;
    if (!out.v.includes(index)) out.v = [...out.v, index].sort((a, b) => a - b);
    if (out.v.length === out.n) out.done = true;
    return out;
  }

  function setDone(rec, n, flag) {
    const out = normalizeRecord(rec, n);
    out.done = Boolean(flag);
    if (!flag) out.v = [];
    return out;
  }

  const isStarted = (rec) => Boolean(rec) && (rec.v.length > 0 || rec.s > 0);

  function sanitizeStore(raw) {
    const out = {};
    if (!isObj(raw)) return out;
    let lessons = 0;
    Object.keys(raw).slice(0, 100).forEach((currId) => {
      if (!/^\d{1,6}$/.test(currId) || !isObj(raw[currId])) return;
      Object.keys(raw[currId]).forEach((lessonId) => {
        if (!/^\d{1,9}$/.test(lessonId) || !isObj(raw[currId][lessonId]) || lessons >= MAX_LESSONS) return;
        lessons++;
        if (!out[currId]) out[currId] = {};
        out[currId][lessonId] = normalizeRecord(raw[currId][lessonId]);
      });
    });
    return out;
  }

  const questionKey = (q) => String((q && q.question) || '').replace(/\s+/g, ' ').trim();

  // غير المعروض في هذه الجلسة أولاً ثم الباقي
  function pickMasteryQuestions(pool, seenKeys, size = MASTERY_SIZE, random = Math.random) {
    const seen = seenKeys || new Set();
    const shuffle = (list) => {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    };
    const fresh = shuffle((pool || []).filter((q) => !seen.has(questionKey(q))));
    const old = shuffle((pool || []).filter((q) => seen.has(questionKey(q))));
    return fresh.concat(old).slice(0, size);
  }

  // ---------------------------------------------------------------- الحفظ
  function readStore() {
    const raw = global.StorageService ? global.StorageService.getJSON(STORE_KEY, {}) : {};
    return isObj(raw) ? raw : {};
  }

  function writeStore(store) {
    if (global.StorageService) global.StorageService.setJSON(STORE_KEY, store);
  }

  function rawRecord(currId, lessonId) {
    const subject = readStore()[String(currId)];
    return isObj(subject) ? subject[String(lessonId)] : null;
  }

  function getRecord(currId, lessonId, n) {
    const rec = rawRecord(currId, lessonId);
    return rec ? normalizeRecord(rec, n) : null;
  }

  // تُقرأ قبل كل كتابة لأن تبويباً آخر قد يكون كتب
  function updateRecord(currId, lessonId, n, change) {
    const store = readStore();
    const subject = isObj(store[String(currId)]) ? store[String(currId)] : {};
    const next = change(normalizeRecord(subject[String(lessonId)], n));
    subject[String(lessonId)] = next;
    store[String(currId)] = subject;
    writeStore(store);
    return next;
  }

  function viewMode() {
    return (global.StorageService && global.StorageService.get(VIEW_KEY)) === 'full' ? 'full' : 'steps';
  }

  // المعروض فعلاً في هذا التبويب: المحفوظ قد يغيّره تبويب آخر والدرس مفتوح هنا
  const shownMode = () => (wrapper().getAttribute('data-lesson-view') === 'full' ? 'full' : 'steps');

  // ---------------------------------------------------------------- المتصفح
  let ctx = null;
  let current = 0;
  let observer = null;
  let headerObserver = null;
  const rounds = new Map();

  const doc = () => global.document;
  const el = (id) => doc().getElementById(id);
  const wrapper = () => el('lessonChunksContainerWrapper');
  const stepItems = (selector) => Array.from(ctx.container.querySelectorAll(`:scope > ${selector}`));
  const sci = () => isScientificFormulaCurriculum(ctx.currId);
  const fmt = (value) => (sci() ? formatPhysicsMath(value) : value);
  const plain = (value) => String(value || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const roundKey = () => `${ctx.currId}:${ctx.lesson.id}`;
  const lastStep = () => ctx.chunks.length;
  const chunkTitle = (i) => ctx.chunks[i].heading || `المقطع ${i + 1}`;
  const stepName = (i) => (i === lastStep() ? 'أتقن' : chunkTitle(i));

  function create(tag, className, html) {
    const node = doc().createElement(tag);
    node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function reset() {
    ctx = null;
    if (observer) observer.disconnect();
    observer = null;
    if (headerObserver) headerObserver.disconnect();
    headerObserver = null;
    const host = doc() && wrapper();
    if (host) {
      host.removeAttribute('data-lesson-view');
      host.removeAttribute('data-step-first');
    }
  }

  function nextLesson() {
    const lessons = ctx.chapters.flatMap((chapter) => chapter.lessons || []);
    const index = lessons.findIndex((lesson) => String(lesson.id) === String(ctx.lesson.id));
    return index >= 0 ? lessons[index + 1] || null : null;
  }

  function buildHead() {
    const head = create('div', 'lesson-steps-head', `
      <div class="lesson-steps-line">
        <span class="lesson-steps-count"></span>
        <button type="button" class="btn btn-ghost btn-sm lesson-view-toggle" data-action="lesson-view-toggle"></button>
      </div>
      <div class="lesson-resume-note hidden">
        <span></span>
        <button type="button" class="btn btn-ghost btn-sm" data-action="lesson-step-restart">ابدأ من الأولى</button>
      </div>
      <nav class="lesson-rail" aria-label="خطوات الدرس"></nav>
      <h3 class="lesson-step-title" tabindex="-1"></h3>
    `);
    const rail = head.querySelector('.lesson-rail');
    for (let i = 0; i <= lastStep(); i++) {
      const button = create('button', 'lesson-rail-btn');
      button.type = 'button';
      button.dataset.action = 'lesson-step-go';
      button.dataset.step = String(i);
      rail.appendChild(button);
    }
    return head;
  }

  function mount(options) {
    reset();
    const { container, currId, lesson, chapter, chapters, chunks } = options;
    if (!container || !chunks || !chunks.length) return;
    ctx = { container, currId: Number(currId), lesson, chapter, chapters, chunks };
    const n = chunks.length;

    stepItems('.chunk-box').forEach((box, i) => { box.dataset.step = String(i); });
    const banner = container.querySelector(':scope > .study-chapter-quiz-banner');
    const source = container.querySelector(':scope > .lesson-quran-source');
    if (source) source.dataset.step = String(n);
    const mastery = create('section', 'lesson-mastery', `
      <h3 class="lesson-mastery-title" tabindex="-1">🎯 أتقن</h3>
      <p class="lesson-mastery-last hidden"></p>
      <div class="lesson-mastery-body"></div>
    `);
    mastery.dataset.step = String(n);
    container.insertBefore(mastery, banner);
    if (source) container.insertBefore(source, banner);
    if (banner) banner.dataset.step = String(n);

    const finish = create('button', 'btn btn-secondary lesson-finish', '✓ أنهيت الدرس');
    finish.type = 'button';
    finish.dataset.action = 'lesson-finish';
    container.appendChild(finish);

    const following = nextLesson();
    if (following) {
      const next = create('button', 'btn btn-primary lesson-next', `الدرس التالي: ${fmt(escapeHtml(following.title))}`);
      next.type = 'button';
      next.dataset.action = 'lesson-next';
      next.dataset.lessonId = String(following.id);
      next.dataset.step = String(n);
      container.appendChild(next);
    }

    const nav = create('div', 'lesson-step-nav', `
      <button type="button" class="btn btn-secondary lesson-prev" data-action="lesson-step-prev">السابق</button>
      <button type="button" class="btn btn-primary lesson-forward" data-action="lesson-step-forward"><span></span></button>
    `);
    container.appendChild(nav);
    container.insertBefore(buildHead(), container.firstChild);

    const rec = getRecord(ctx.currId, lesson.id, n);
    current = rec && !rec.done ? rec.s : 0;
    if (current > 0) {
      const note = container.querySelector('.lesson-resume-note');
      note.querySelector('span').textContent = `تابعتَ من الخطوة ${current + 1}`;
      note.classList.remove('hidden');
    }
    applyView();
    watchHeader();
  }

  function applyView() {
    const mode = viewMode();
    wrapper().setAttribute('data-lesson-view', mode);
    ctx.container.querySelector('.lesson-view-toggle').textContent = mode === 'full' ? 'عرض الدرس خطوات' : 'عرض الدرس كاملاً';
    if (observer) observer.disconnect();
    observer = null;
    paint();
    if (mode === 'full') {
      const mastery = ctx.container.querySelector(':scope > .lesson-mastery');
      if (global.IntersectionObserver) {
        observer = new IntersectionObserver((entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          observer = null;
          ensureMastery();
        }, { rootMargin: '400px' });
        observer.observe(mastery);
      } else {
        ensureMastery();
      }
    } else if (current === lastStep()) {
      ensureMastery();
    }
  }

  // على الهاتف تُنقل أزرار صفحات الخطوة الحالية إلى آخرها في DOM نفسه، فيطابق ترتيبُ القراءة المرئيَّ
  function placeMeta(printing = false) {
    if (!ctx) return;
    const bottom = !printing && shownMode() === 'steps' && Boolean(narrow && narrow.matches);
    stepItems('.chunk-box').forEach((box) => {
      const meta = box.querySelector(':scope > .chunk-meta');
      if (!meta) return;
      if (bottom && Number(box.dataset.step) === current) {
        if (box.lastElementChild !== meta) box.appendChild(meta);
      } else if (box.firstElementChild !== meta) {
        box.insertBefore(meta, box.firstChild);
      }
    });
  }

  function paint() {
    const n = lastStep();
    const rec = getRecord(ctx.currId, ctx.lesson.id, n) || normalizeRecord(null, n);
    const steps = shownMode() === 'steps';
    wrapper().setAttribute('data-step-first', String(current === 0));
    stepItems('[data-step]').forEach((item) => {
      item.classList.toggle('is-current', Number(item.dataset.step) === current);
    });

    const head = ctx.container.querySelector('.lesson-steps-head');
    head.querySelector('.lesson-steps-count').textContent = steps ? `الخطوة ${current + 1} من ${n + 1}` : '';
    // خطوة «أتقن» عنوانها داخلها
    const title = head.querySelector('.lesson-step-title');
    title.classList.toggle('hidden', current === n);
    title.innerHTML = current === n ? '' : fmt(chunkTitle(current));
    head.querySelectorAll('.lesson-rail-btn').forEach((button) => {
      const i = Number(button.dataset.step);
      const completed = i < n && rec.v.includes(i);
      button.textContent = i === n ? '🎯' : (completed ? '✓' : String(i + 1));
      button.classList.toggle('is-completed', completed);
      if (i === current) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      button.setAttribute('aria-label', `الخطوة ${i + 1}: ${plain(stepName(i))}${completed ? '، مكتملة' : ''}`);
    });

    ctx.container.querySelector('.lesson-prev').disabled = current === 0;
    const forward = ctx.container.querySelector('.lesson-forward');
    forward.classList.toggle('hidden', current === n);
    if (current < n) forward.querySelector('span').innerHTML = `التالي: ${current + 1 === n ? 'أتقن' : fmt(chunkTitle(current + 1))}`;
    ctx.container.querySelector('.lesson-finish').setAttribute('aria-pressed', String(rec.done));
    placeMeta();
    keepRailVisible();
  }

  function keepRailVisible() {
    const rail = ctx.container.querySelector('.lesson-rail');
    const button = rail && rail.querySelector('[aria-current="step"]');
    if (!button || !rail.clientWidth) return;
    const a = button.getBoundingClientRect();
    const b = rail.getBoundingClientRect();
    rail.scrollLeft += (a.left + a.width / 2) - (b.left + b.width / 2);
  }

  function reducedMotion() {
    const setting = doc().documentElement.getAttribute('data-reduced-motion');
    if (setting === 'true') return true;
    if (setting === 'false') return false;
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function scrollToHead() {
    ctx.container.querySelector('.lesson-steps-head')
      .scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  function stopSpeech() {
    if (typeof audioPlayer !== 'undefined' && (audioPlayer.isPlaying || audioPlayer.isLessonReading)) audioPlayer.stop();
  }

  // manual: تنقّل الطالب بنفسه، فيتوقف الصوت ويُمرَّر إلى الخطوة ويُنقل التركيز
  function goTo(step, { manual = false } = {}) {
    if (!ctx) return;
    const target = Math.max(0, Math.min(lastStep(), step));
    const changed = target !== current;
    if (manual) stopSpeech();
    current = target;
    ctx.container.querySelector('.lesson-resume-note').classList.add('hidden');
    if (changed) updateRecord(ctx.currId, ctx.lesson.id, lastStep(), (rec) => ({ ...rec, s: target }));
    paint();
    updateTreeItem(ctx.currId, ctx.lesson.id);
    if (shownMode() === 'steps' && current === lastStep()) ensureMastery();
    if (manual) {
      scrollToHead();
      ctx.container.querySelector(current === lastStep() ? '.lesson-mastery-title' : '.lesson-step-title').focus({ preventScroll: true });
    }
  }

  const go = (step) => goTo(Number(step), { manual: true });
  const prev = () => goTo(current - 1, { manual: true });

  function forward() {
    if (!ctx || current >= lastStep()) return;
    const index = current;
    updateRecord(ctx.currId, ctx.lesson.id, lastStep(), (rec) => markCompleted(rec, lastStep(), index));
    goTo(current + 1, { manual: true });
  }

  function restart() {
    goTo(0, { manual: true });
  }

  function toggleFinish() {
    if (!ctx) return;
    updateRecord(ctx.currId, ctx.lesson.id, lastStep(), (rec) => setDone(rec, lastStep(), !rec.done));
    paint();
    updateTreeItem(ctx.currId, ctx.lesson.id);
  }

  function toggleView() {
    if (!ctx) return;
    if (global.StorageService) global.StorageService.set(VIEW_KEY, shownMode() === 'full' ? 'steps' : 'full');
    applyView();
    scrollToHead();
  }

  function openPractice(box, open = true) {
    if (!box) return;
    const button = box.querySelector(':scope > .chunk-practice-toggle');
    if (!button) return;
    box.classList.toggle('is-practice-open', open);
    button.setAttribute('aria-expanded', String(open));
  }

  function togglePractice(button) {
    const box = button.closest('.chunk-box');
    openPractice(box, !box.classList.contains('is-practice-open'));
  }

  function openAllPractice() {
    doc().querySelectorAll('#lessonChunksContainer .chunk-box').forEach((box) => openPractice(box));
  }

  function reveal(node) {
    if (!ctx || !node || shownMode() !== 'steps') return current;
    if (node.closest('#lessonAnatomyContainer, #lessonGrammarAlert')) {
      goTo(0);
      return current;
    }
    const item = node.closest('#lessonChunksContainer > [data-step]');
    if (!item) return current;
    if (node.closest('.chunk-exercises')) openPractice(item);
    goTo(Number(item.dataset.step));
    return current;
  }

  // النص المقروء صوتياً يُجمع والعناصر كلها ظاهرة، فلا يختلف innerText عما كان
  function withAllShown(collect) {
    const host = wrapper();
    host.setAttribute('data-measuring', 'true');
    try {
      return collect();
    } finally {
      host.removeAttribute('data-measuring');
    }
  }

  const activeStep = () => (ctx && shownMode() === 'steps' ? current : null);

  // ---------------------------------------------------------------- أتقن
  const COUNT_FORMS = { one: 'سؤال واحد', two: 'سؤالان', few: 'أسئلة', many: 'سؤالاً', hundred: 'سؤال' };

  function buildPool() {
    const raw = collectLessonBankQuestions(ctx.currId, ctx.lesson, ctx.chapter && ctx.chapter.id);
    const keys = new Set();
    return raw.map(validateQuizQuestion).filter((q) => {
      if (!q) return false;
      const key = cleanRemediationDedupKey(q.question);
      if (!key || keys.has(key)) return false;
      keys.add(key);
      return true;
    });
  }

  function newRound(state) {
    const picked = pickMasteryQuestions(state.pool, state.seen);
    picked.forEach((q) => state.seen.add(questionKey(q)));
    state.questions = prepareShuffledQuizQuestions(picked);
    state.answers = {};
  }

  async function ensureMastery() {
    if (!ctx) return;
    const body = ctx.container.querySelector('.lesson-mastery-body');
    if (body.dataset.state === 'loading' || body.dataset.state === 'ready') return;
    const lessonCtx = ctx;
    let state = rounds.get(roundKey());
    if (!state) {
      body.dataset.state = 'loading';
      body.innerHTML = global.CurriculumLoader.renderLoadingHTML('أسئلة الدرس');
      let ok = false;
      try {
        ok = await global.CurriculumLoader.ensureQuizzesLoaded({ silent: true });
      } catch {}
      if (ctx !== lessonCtx || !body.isConnected) return;
      if (!ok || !global.CHAPTER_QUIZZES) {
        body.dataset.state = 'error';
        body.innerHTML = `
          <p>تعذّر تحميل الأسئلة</p>
          <button type="button" class="btn btn-primary btn-sm" data-action="mastery-retry">أعد المحاولة</button>`;
        return;
      }
      state = { pool: buildPool(), seen: new Set() };
      newRound(state);
      rounds.set(roundKey(), state);
    }
    body.dataset.state = 'ready';
    renderRound(state);
  }

  function renderRound(state) {
    const mastery = ctx.container.querySelector(':scope > .lesson-mastery');
    const body = mastery.querySelector('.lesson-mastery-body');
    const count = state.questions.length;
    mastery.querySelector('.lesson-mastery-title').textContent = count
      ? `🎯 أتقن: ${countAr(count, COUNT_FORMS)} من هذا الدرس`
      : '🎯 أتقن';
    const rec = getRecord(ctx.currId, ctx.lesson.id, lastStep());
    const last = mastery.querySelector('.lesson-mastery-last');
    const show = Boolean(rec && rec.m && !Object.keys(state.answers).length);
    last.textContent = show ? `آخر مرة: ${rec.m.score} من ${rec.m.total}` : '';
    last.classList.toggle('hidden', !show);
    if (!count) {
      body.innerHTML = '<p>لا توجد أسئلة لهذا الدرس بعد.</p>';
      return;
    }
    body.innerHTML = state.questions.map((q, i) => questionHtml(q, i)).join('')
      + '<div class="mastery-result" aria-live="polite"></div>';
    wireMasteryWidgets(state, body);
    Object.keys(state.answers).forEach((i) => showAnswer(state, Number(i)));
    showResult(state);
  }

  const masteryOrderMap = new Map();
  let masteryOrderSeq = 0;

  function questionHtml(q, i) {
    const english = isEnglishCurriculum(ctx.currId) && !/[\u0600-\u06FF]/.test(q.question);
    const dir = english ? 'ltr' : 'rtl';
    const qType = q.qType || 'mcq';
    const visualHtml = (qType === 'visual' && q.visualSrc)
      ? `<div class="quiz-visual-media"><img class="mastery-visual-img" src="${escapeForAttribute(q.visualSrc)}" alt="${escapeForAttribute(q.neutralAlt || 'صورة تعليمية توضيحية للسؤال')}" loading="lazy" decoding="async" /><div class="quiz-visual-error hidden" role="alert">⚠️ تعذّر تحميل الصورة.</div></div>`
      : '';
    if (qType === 'fill') {
      return `
        <fieldset class="mastery-q" dir="${dir}" data-q="${i}" data-qtype="fill">
          <legend>${i + 1}. ${fmt(q.question)}</legend>
          <div class="quiz-fill-row">
            <input type="text" class="quiz-fill-input mastery-fill-input" placeholder="اكتب الإجابة هنا..." autocomplete="off" dir="${dir}" />
            <button type="button" class="btn btn-primary btn-sm mastery-fill-check" data-q="${i}">تحقّق</button>
          </div>
          <div class="mastery-feedback" aria-live="polite"></div>
        </fieldset>`;
    }
    if (qType === 'match' && Array.isArray(q.pairs) && q.pairs.length >= 2) {
      const rightPool = q.pairs.map((p) => p[1]).slice();
      for (let k = rightPool.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [rightPool[k], rightPool[j]] = [rightPool[j], rightPool[k]];
      }
      return `
        <fieldset class="mastery-q" dir="${dir}" data-q="${i}" data-qtype="match">
          <legend>${i + 1}. ${fmt(q.question)}</legend>
          <div class="quiz-match-rows">
            ${q.pairs.map((pair, pi) => `
              <div class="quiz-match-row" data-pair-idx="${pi}">
                <span class="quiz-match-left">${escapeHtml(pair[0])}</span>
                <span class="quiz-match-arrow">←</span>
                <select class="quiz-match-select mastery-match-select" data-pair-idx="${pi}" aria-label="${escapeForAttribute('اختر المطابقة لـ ' + pair[0])}">
                  <option value="">-- اختر --</option>
                  ${rightPool.map((rv) => `<option value="${escapeForAttribute(rv)}">${escapeHtml(rv)}</option>`).join('')}
                </select>
                <span class="quiz-match-row-note hidden" data-row-note="${pi}"></span>
              </div>
            `).join('')}
          </div>
          <div class="quiz-widget-actions">
            <button type="button" class="btn btn-primary btn-sm mastery-match-check" data-q="${i}">تحقّق من المطابقة</button>
            <span class="quiz-widget-msg mastery-match-msg" aria-live="polite"></span>
          </div>
          <div class="mastery-feedback" aria-live="polite"></div>
        </fieldset>`;
    }
    if (qType === 'order' && Array.isArray(q.sequence) && q.sequence.length >= 2) {
      const items = q.sequence.map((txt, origIdx) => {
        const token = `mord_${++masteryOrderSeq}_${Math.random().toString(36).slice(2, 6)}`;
        masteryOrderMap.set(token, origIdx);
        return { txt, origIdx, token };
      });
      for (let k = items.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [items[k], items[j]] = [items[j], items[k]];
      }
      if (items.every((it, pos) => it.origIdx === pos) && items.length >= 2) {
        [items[0], items[1]] = [items[1], items[0]];
      }
      return `
        <fieldset class="mastery-q" dir="${dir}" data-q="${i}" data-qtype="order">
          <legend>${i + 1}. ${fmt(q.question)}</legend>
          <p class="quiz-order-tip">استخدم الأسهم أو مفاتيح (↑ ↓) للترتيب الصحيح:</p>
          <ul class="quiz-order-list mastery-order-list" role="listbox" aria-label="قائمة العناصر القابلة للترتيب">
            ${items.map((it) => `
              <li class="quiz-order-item" tabindex="0" data-token="${escapeForAttribute(it.token)}">
                <span class="quiz-order-text">${escapeHtml(it.txt)}</span>
                <span class="quiz-order-btns">
                  <button type="button" class="quiz-order-move" data-dir="up" aria-label="تحريك لأعلى">▲</button>
                  <button type="button" class="quiz-order-move" data-dir="down" aria-label="تحريك لأسفل">▼</button>
                </span>
              </li>
            `).join('')}
          </ul>
          <div class="quiz-widget-actions">
            <button type="button" class="btn btn-primary btn-sm mastery-order-check" data-q="${i}">تحقّق من الترتيب</button>
          </div>
          <div class="mastery-feedback" aria-live="polite"></div>
        </fieldset>`;
    }
    if (qType === 'map_pin' && q.mapSrc && Array.isArray(q.pins)) {
      const mapUrl = q.blankMapSrc || q.mapSrc;
      return `
        <fieldset class="mastery-q" dir="${dir}" data-q="${i}" data-qtype="map_pin">
          <legend>${i + 1}. ${fmt(q.question)}</legend>
          <div class="quiz-mappin-stage" dir="ltr" style="aspect-ratio: ${Number(q.w) || 800} / ${Number(q.h) || 600};">
            <img src="${escapeForAttribute(mapUrl)}" alt="خريطة صماء لتحديد الموقع" loading="lazy" decoding="async" draggable="false" />
            ${q.pins.map((pin) => {
              const px = (pin.x !== null && pin.x !== undefined && pin.x !== '' && Number.isFinite(Number(pin.x))) ? Number(pin.x) : 50;
              const py = (pin.y !== null && pin.y !== undefined && pin.y !== '' && Number.isFinite(Number(pin.y))) ? Number(pin.y) : 50;
              return `<button type="button" class="quiz-mappin-dot mastery-pin-dot" data-q="${i}" data-pin-label="${escapeForAttribute(pin.label)}" style="left:${px}%; top:${py}%;" aria-label="${escapeForAttribute('الموقع ' + pin.label)}">${escapeHtml(pin.label)}</button>`;
            }).join('')}
          </div>
          <div class="mastery-options">
            ${q.options.map((option, j) => `
              <button type="button" class="mastery-option" data-action="mastery-answer" data-q="${i}" data-opt="${j}">
                <span class="mastery-mark" aria-hidden="true"></span><span>${fmt(option)}</span><span class="sr-only mastery-mark-text"></span>
              </button>`).join('')}
          </div>
          <div class="mastery-feedback" aria-live="polite"></div>
        </fieldset>`;
    }
    return `
      <fieldset class="mastery-q" dir="${dir}" data-q="${i}" data-qtype="${escapeForAttribute(qType)}">
        <legend>${i + 1}. ${fmt(q.question)}</legend>
        ${visualHtml}
        ${english ? `<button type="button" class="mini-listen-btn" data-action="speak-snippet" data-text="${escapeForAttribute(q.question)}" data-lang="en">🔊 استمع للسؤال</button>` : ''}
        <div class="mastery-options">
          ${q.options.map((option, j) => {
            const tfKind = (qType === 'tf' && global.QuizGrader) ? global.QuizGrader.classifyTfOption(option) : '';
            const tfCls = tfKind === 'true' ? ' is-true' : (tfKind === 'false' ? ' is-false' : '');
            return `
            <button type="button" class="mastery-option${tfCls}" data-action="mastery-answer" data-q="${i}" data-opt="${j}">
              <span class="mastery-mark" aria-hidden="true"></span><span>${fmt(option)}</span><span class="sr-only mastery-mark-text"></span>
            </button>`;
          }).join('')}
        </div>
        <div class="mastery-feedback" aria-live="polite"></div>
      </fieldset>`;
  }

  function wireMasteryWidgets(state, body) {
    body.querySelectorAll('.mastery-visual-img').forEach((img) => {
      const fail = () => {
        img.classList.add('hidden');
        img.parentElement?.querySelector('.quiz-visual-error')?.classList.remove('hidden');
      };
      img.addEventListener('error', fail);
      if (img.complete && img.naturalWidth === 0) fail();
    });
    body.querySelectorAll('.mastery-fill-check').forEach((btn) => {
      const i = Number(btn.dataset.q);
      const q = state.questions[i];
      const field = btn.closest('.mastery-q');
      const inp = field?.querySelector('.mastery-fill-input');
      const submitFill = () => {
        if (!q || !inp || state.answers[i] !== undefined) return;
        const graded = global.QuizGrader ? global.QuizGrader.gradeFill(inp.value, q) : { status: inp.value.trim() ? 'wrong' : 'unanswered', isCorrect: false };
        if (graded.status === 'unanswered') return;
        state.answers[i] = { type: 'fill', value: inp.value, isCorrect: graded.isCorrect };
        inp.disabled = true;
        btn.disabled = true;
        inp.classList.add(graded.isCorrect ? 'is-ok' : 'is-err');
        ctx.container.querySelector('.lesson-mastery-last').classList.add('hidden');
        showAnswer(state, i);
        maybeFinishRound(state);
      };
      btn.addEventListener('click', submitFill);
      inp?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitFill(); } });
    });
    body.querySelectorAll('.mastery-match-check').forEach((btn) => {
      const i = Number(btn.dataset.q);
      const q = state.questions[i];
      const field = btn.closest('.mastery-q');
      const msg = field?.querySelector('.mastery-match-msg');
      btn.addEventListener('click', () => {
        if (!q || !field || state.answers[i] !== undefined) return;
        const selects = Array.from(field.querySelectorAll('.mastery-match-select'));
        const vals = selects.map((s) => s.value || '');
        const graded = global.QuizGrader ? global.QuizGrader.gradeMatch(vals, q.pairs) : { status: 'incomplete', isCorrect: false, rowResults: [] };
        if (graded.status === 'unanswered' || graded.status === 'incomplete') {
          if (msg) msg.textContent = 'اختر مطابقة لكل صف أولاً.';
          return;
        }
        if (msg) msg.textContent = '';
        state.answers[i] = { type: 'match', values: vals, isCorrect: graded.isCorrect, rowResults: graded.rowResults };
        btn.disabled = true;
        selects.forEach((sel, pi) => {
          sel.disabled = true;
          const row = sel.closest('.quiz-match-row');
          const okRow = Boolean(graded.rowResults[pi]);
          row?.classList.add(okRow ? 'is-ok' : 'is-err');
          const note = row?.querySelector(`[data-row-note="${pi}"]`);
          if (note) { note.classList.toggle('hidden', okRow); note.textContent = okRow ? '' : `الصواب: ${q.pairs[pi][1]}`; }
        });
        ctx.container.querySelector('.lesson-mastery-last').classList.add('hidden');
        showAnswer(state, i);
        maybeFinishRound(state);
      });
    });
    body.querySelectorAll('.mastery-order-list').forEach((list) => {
      const moveLi = (li, dir) => {
        const field = list.closest('.mastery-q');
        const i = Number(field?.dataset.q);
        if (!li || state.answers[i] !== undefined) return;
        if (dir === 'up' && li.previousElementSibling) { list.insertBefore(li, li.previousElementSibling); li.focus?.(); }
        if (dir === 'down' && li.nextElementSibling) { list.insertBefore(li.nextElementSibling, li); li.focus?.(); }
      };
      list.addEventListener('click', (e) => {
        const b = e.target.closest('.quiz-order-move');
        if (b) moveLi(b.closest('.quiz-order-item'), b.dataset.dir);
      });
      list.addEventListener('keydown', (e) => {
        const li = e.target.closest?.('.quiz-order-item');
        if (!li) return;
        if (e.key === 'ArrowUp') { e.preventDefault(); moveLi(li, 'up'); }
        if (e.key === 'ArrowDown') { e.preventDefault(); moveLi(li, 'down'); }
      });
    });
    body.querySelectorAll('.mastery-order-check').forEach((btn) => {
      const i = Number(btn.dataset.q);
      const q = state.questions[i];
      const field = btn.closest('.mastery-q');
      const list = field?.querySelector('.mastery-order-list');
      btn.addEventListener('click', () => {
        if (!q || !list || state.answers[i] !== undefined) return;
        const items = Array.from(list.querySelectorAll('.quiz-order-item'));
        const indices = items.map((li) => masteryOrderMap.get(li.dataset.token));
        const texts = items.map((li) => (li.querySelector('.quiz-order-text')?.textContent || '').trim());
        const graded = global.QuizGrader ? global.QuizGrader.gradeOrder(indices, q.sequence) : { isCorrect: false, itemResults: [] };
        state.answers[i] = { type: 'order', texts, isCorrect: graded.isCorrect, itemResults: graded.itemResults };
        btn.disabled = true;
        items.forEach((li, pos) => li.classList.add(graded.itemResults[pos] ? 'is-ok' : 'is-err'));
        list.querySelectorAll('.quiz-order-move').forEach((b) => { b.disabled = true; });
        ctx.container.querySelector('.lesson-mastery-last').classList.add('hidden');
        showAnswer(state, i);
        maybeFinishRound(state);
      });
    });
    body.querySelectorAll('.mastery-pin-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        const i = Number(dot.dataset.q);
        const q = state.questions[i];
        if (!q || state.answers[i] !== undefined) return;
        const lbl = dot.dataset.pinLabel || '';
        const matchedIdx = q.options.findIndex((opt) => opt.includes(`«${lbl}»`));
        const chosenIdx = matchedIdx >= 0 ? matchedIdx : (lbl === q.correctPinLabel ? q.correct : -1);
        answer(i, chosenIdx);
      });
    });
  }

  function isAnswerCorrect(q, ans) {
    if (ans && typeof ans === 'object' && (ans.type === 'fill' || ans.type === 'match' || ans.type === 'order')) {
      return Boolean(ans.isCorrect);
    }
    return ans === q.correct;
  }

  function maybeFinishRound(state) {
    if (Object.keys(state.answers).length === state.questions.length) {
      const m = { score: score(state), total: state.questions.length, at: new Date().toISOString() };
      updateRecord(ctx.currId, ctx.lesson.id, lastStep(), (rec) => ({ ...rec, m }));
      showResult(state);
    }
  }

  function sourceBox(q) {
    if (!q.page) return null;
    const book = q.activityBook ? 'activity' : 'student';
    return stepItems('.chunk-box').find((box) => box.dataset.chunkBook === book
      && (box.dataset.chunkPages || '').split(',').includes(String(q.page))) || null;
  }

  function diagramHtml(q) {
    const engine = global.InlineDiagramEngine;
    if (!engine || !engine.hasSubjectSupport(ctx.currId)) return '';
    if (ctx.currId === 8 && q.source === 'practice' && !q.diagram_id) return '';
    const diagram = engine.resolveForAnswer({
      currId: ctx.currId,
      lessonId: null,
      questionText: q.question || '',
      answerText: q.explanation || '',
      explicitDiagramId: q.diagram_id || null,
      context: 'quiz'
    });
    if (!diagram) return '';
    const note = ctx.currId === 8 && !diagram.isDynamic
      ? '<p>هذه اللوحة لتوضيح الفكرة. اعتمد على معطيات السؤال عند الحل.</p>' : '';
    return note + engine.renderCardHTML(diagram, { mode: 'quiz' });
  }

  function showAnswer(state, i) {
    const q = state.questions[i];
    const chosen = state.answers[i];
    const isRight = isAnswerCorrect(q, chosen);
    const field = ctx.container.querySelector(`.mastery-q[data-q="${i}"]`);
    if (q.qType === 'visual' && q.alt) {
      const img = field.querySelector('.mastery-visual-img');
      if (img) img.alt = q.alt;
    }
    if (q.qType === 'map_pin') {
      field.querySelectorAll('.mastery-pin-dot').forEach((d) => {
        d.disabled = true;
        d.classList.toggle('is-ok', d.dataset.pinLabel === q.correctPinLabel);
      });
    }
    field.querySelectorAll('.mastery-option').forEach((button) => {
      const j = Number(button.dataset.opt);
      button.setAttribute('aria-disabled', 'true');
      const right = j === q.correct;
      const wrong = j === chosen && !right;
      button.classList.toggle('is-right', right);
      button.classList.toggle('is-wrong', wrong);
      button.querySelector('.mastery-mark').textContent = right ? '✓' : (wrong ? '✗' : '');
      button.querySelector('.mastery-mark-text').textContent = right ? ' (الإجابة الصحيحة)' : (wrong ? ' (إجابتك، وهي خاطئة)' : '');
    });
    const extraDetail = (chosen && typeof chosen === 'object' && chosen.type === 'fill')
      ? `<p><b>إجابتك:</b> ${escapeHtml(chosen.value)} · <b>الصواب:</b> ${escapeHtml(q.options[q.correct])}</p>`
      : ((chosen && typeof chosen === 'object' && chosen.type === 'order')
        ? `<p><b>ترتيبك:</b> ${escapeHtml((chosen.texts || []).join(' ← '))}<br><b>الترتيب النموذجي:</b> ${escapeHtml((q.sequence || []).join(' ← '))}</p>`
        : '');
    field.querySelector('.mastery-feedback').innerHTML = `
      <div class="mastery-explanation">
        <strong>${isRight ? '✓ إجابة صحيحة' : '✗ إجابة خاطئة'}</strong>
        ${extraDetail}
        <p><b>💡 الشرح: </b>${fmt(q.explanation || 'إجابة مبنية على كتاب وزارة التربية العراقية.')}</p>
        ${diagramHtml(q)}
        <div class="mastery-actions">
          ${!isRight && sourceBox(q) ? `<button type="button" class="btn btn-secondary btn-sm" data-action="mastery-review" data-q="${i}">↩️ راجع الفكرة</button>` : ''}
          <button type="button" class="btn btn-ghost btn-sm" data-action="mastery-report" data-q="${i}">🚩 خطأ في هذا السؤال؟ بلّغ</button>
        </div>
      </div>`;
  }

  function score(state) {
    return state.questions.filter((q, i) => isAnswerCorrect(q, state.answers[i])).length;
  }

  function showResult(state) {
    const host = ctx.container.querySelector('.mastery-result');
    if (!host || Object.keys(state.answers).length < state.questions.length) return;
    const unseen = state.pool.some((q) => !state.seen.has(questionKey(q)));
    host.innerHTML = `
      <strong>${score(state)} من ${state.questions.length} صحيحة</strong>
      <button type="button" class="btn btn-secondary btn-sm" data-action="mastery-again">${unseen ? 'أسئلة أخرى' : 'أعد الأسئلة'}</button>`;
  }

  function answer(questionIndex, optionIndex) {
    const state = ctx && rounds.get(roundKey());
    const i = Number(questionIndex);
    if (!state || !state.questions[i] || state.answers[i] !== undefined) return;
    state.answers[i] = Number(optionIndex);
    ctx.container.querySelector('.lesson-mastery-last').classList.add('hidden');
    showAnswer(state, i);
    maybeFinishRound(state);
  }

  function again() {
    const state = ctx && rounds.get(roundKey());
    if (!state) return;
    newRound(state);
    renderRound(state);
    const first = ctx.container.querySelector('.mastery-option');
    if (first) first.focus();
  }

  function review(questionIndex) {
    const state = ctx && rounds.get(roundKey());
    const q = state && state.questions[Number(questionIndex)];
    const box = q && sourceBox(q);
    if (!box) return;
    if (shownMode() === 'steps') {
      goTo(Number(box.dataset.step), { manual: true });
    } else {
      stopSpeech();
      box.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function report(questionIndex) {
    const state = ctx && rounds.get(roundKey());
    const i = Number(questionIndex);
    const q = state && state.questions[i];
    if (q && global.StudentSafety) {
      global.StudentSafety.openReport(null, { ...q, number: i + 1, lessonId: ctx.lesson.id, lessonTitle: ctx.lesson.title });
    }
  }

  // ---------------------------------------------------------------- الفهرس
  function progressHtml(currId, lesson) {
    const n = (lesson.chunks || []).length;
    const rec = getRecord(currId, lesson.id, n);
    if (!rec) return '';
    if (rec.done) return '<span class="tree-item-progress is-done"><span aria-hidden="true">✓</span><span class="sr-only">مكتمل</span></span>';
    return isStarted(rec) && n ? `<span class="tree-item-progress">${rec.v.length} من ${n}</span>` : '';
  }

  function paintTreeItem(item, currId, lesson) {
    const row = item.firstElementChild;
    if (!row) return;
    const old = row.querySelector('.tree-item-progress');
    if (old) old.remove();
    row.insertAdjacentHTML('beforeend', progressHtml(currId, lesson));
  }

  function findLesson(currId, lessonId) {
    const chapters = ctx && ctx.currId === Number(currId) ? ctx.chapters : getCurriculumChapters(currId);
    return (chapters || []).flatMap((chapter) => chapter.lessons || [])
      .find((lesson) => String(lesson.id) === String(lessonId));
  }

  function updateTreeItem(currId, lessonId) {
    const item = doc().querySelector(`#chaptersTreeContainer .tree-item[data-lesson-id="${lessonId}"]`);
    const lesson = item && findLesson(currId, lessonId);
    if (lesson) paintTreeItem(item, currId, lesson);
  }

  function refreshTree() {
    const currId = Number(global.appData && global.appData.currentCurriculumId);
    doc().querySelectorAll('#chaptersTreeContainer .tree-item').forEach((item) => {
      updateTreeItem(currId, item.getAttribute('data-lesson-id'));
    });
  }

  // استعادة نسخة أو مسح التقدم: جولات «أتقن» المفتوحة تعود إلى السجل القديم فتُمسح معه
  function replaceStore(store) {
    writeStore(store);
    rounds.clear();
    if (!ctx) return;
    const rec = getRecord(ctx.currId, ctx.lesson.id, lastStep());
    current = rec && !rec.done ? rec.s : 0;
    ctx.container.querySelector('.lesson-resume-note').classList.add('hidden');
    const body = ctx.container.querySelector('.lesson-mastery-body');
    body.innerHTML = '';
    delete body.dataset.state;
    applyView();
    refreshTree();
  }

  const clearProgress = () => replaceStore({});

  function resumeLabel(currId, lessonId) {
    if (viewMode() !== 'steps') return '';
    const rec = rawRecord(currId, lessonId);
    if (!rec) return '';
    const clean = normalizeRecord(rec);
    return !clean.done && clean.s > 0 ? `الخطوة ${clean.s + 1} من ${clean.n + 1}` : '';
  }

  // ---------------------------------------------------------------- رأس الدرس على الهاتف
  // زر كتاب النشاط يبقى ظاهراً إن اتسع له الصف وإلا انتقل إلى «المزيد»
  function fitHeader() {
    const banner = el('lessonBreadcrumbBanner');
    const activity = banner && banner.querySelector('.lesson-activity-btn');
    const more = banner && banner.querySelector('.lesson-more-toggle');
    if (!activity || !more || !more.offsetParent) return;
    activity.classList.remove('lesson-more-item');
    const tops = Array.from(banner.querySelectorAll('button, .coord-badge'))
      .filter((node) => node.offsetParent && !node.classList.contains('lesson-more-item'))
      .map((node) => node.offsetTop);
    activity.classList.toggle('lesson-more-item', Math.max(...tops) - Math.min(...tops) > 12);
  }

  function watchHeader() {
    const banner = el('lessonBreadcrumbBanner');
    if (!banner || !global.ResizeObserver) return;
    let width = -1;
    headerObserver = new ResizeObserver(() => {
      if (banner.clientWidth === width) return;
      width = banner.clientWidth;
      global.requestAnimationFrame(() => {
        fitHeader();
        if (ctx) keepRailVisible();
      });
    });
    headerObserver.observe(banner);
  }

  function toggleMore(button) {
    const banner = el('lessonBreadcrumbBanner');
    const open = !banner.classList.contains('is-more-open');
    banner.classList.toggle('is-more-open', open);
    button.setAttribute('aria-expanded', String(open));
  }

  const narrow = global.matchMedia ? global.matchMedia('screen and (max-width: 768px)') : null;
  if (narrow && narrow.addEventListener) narrow.addEventListener('change', () => placeMeta());
  if (global.addEventListener) {
    global.addEventListener('beforeprint', () => placeMeta(true));
    global.addEventListener('afterprint', () => placeMeta());
  }

  global.LessonSteps = {
    normalizeRecord,
    markCompleted,
    setDone,
    sanitizeStore,
    pickMasteryQuestions,
    readStore,
    writeStore,
    replaceStore,
    getRecord,
    viewMode,
    mount,
    reset,
    go,
    prev,
    forward,
    restart,
    toggleFinish,
    toggleView,
    togglePractice,
    openPractice,
    openAllPractice,
    reveal,
    withAllShown,
    activeStep,
    ensureMastery,
    answer,
    again,
    review,
    report,
    progressHtml,
    paintTreeItem,
    refreshTree,
    clearProgress,
    resumeLabel,
    toggleMore
  };
})(typeof window !== 'undefined' ? window : globalThis);
