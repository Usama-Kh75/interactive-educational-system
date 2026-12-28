// =========================================================================
// بطاقات المفردات المصوّرة واختبار الاستماع (VocabCards) — وحدة كسولة
// إعداد المهندس أسامة خليل هاشم
// لا تحفظ شيئاً في التخزين.
// =========================================================================

window.VocabCards = (() => {
  const QUIZ_MAX = 10;
  const OPTIONS = 4;
  const esc = (v) => escapeHtml(v);
  const attr = (v) => escapeForAttribute(v);

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // قائمة الأصوات الفارغة لا تعني عدم وجود صوت، فهي تُحمَّل لاحقاً
  function hasEnglishVoice() {
    if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance === 'undefined') return false;
    const voices = window.speechSynthesis.getVoices() || [];
    return voices.length === 0 || voices.some((v) => String(v.lang).toLowerCase().startsWith('en'));
  }

  // في الاختبار: شريط القارئ وشاشة التتبع يكتبان النص المنطوق، أي الجواب، فيُخفيان
  function sayUnseen(text) {
    if (!hasEnglishVoice()) return;
    speakSnippet(text, 'en');
    audioPlayer.hideFloatingPlayer();
    const bar = document.getElementById('floatingAudioPlayerBar');
    if (bar) bar.style.display = 'none';
    const prompter = document.getElementById('teleprompterCurrentText');
    if (prompter) prompter.textContent = '';
  }

  function stopSound() {
    if (typeof audioPlayer !== 'undefined') audioPlayer.stop();
  }

  function img(item) {
    const size = item.w && item.h ? ` width="${attr(item.w)}" height="${attr(item.h)}"` : '';
    return `<img class="vocab-img" src="${attr(item.src)}" alt=""${size} decoding="async">`;
  }

  function word(item, cls) {
    return `<span class="${cls}" lang="en" dir="ltr">${esc(item.word)}</span>`;
  }

  // المشتتات من المجموعة نفسها، دون ما يصلح جواباً أيضاً (not في أيّ من الطرفين)
  function buildOptions(target, items) {
    const clashes = (a, b) => Array.isArray(a.not) && a.not.includes(b.word);
    const others = items.filter((x) => x.word !== target.word && !clashes(target, x) && !clashes(x, target));
    return shuffle([target, ...shuffle(others).slice(0, OPTIONS - 1)]);
  }

  function mount(host, data) {
    if (!host || !data || !Array.isArray(data.items) || data.items.length === 0) return;
    const items = data.items;

    host.innerHTML = `
      <section class="vocab-cards" dir="rtl">
        <h4 class="vocab-title">${esc(data.title)}</h4>
        <p class="vocab-count">عدد الكلمات: ${items.length}</p>
        <div class="vocab-tabs" role="group" aria-label="طريقة الدراسة">
          <button type="button" class="vocab-tab" data-view="cards" aria-pressed="true">البطاقات</button>
          <button type="button" class="vocab-tab" data-view="quiz" aria-pressed="false">اختبر نفسك</button>
        </div>
        <div class="vocab-panel-cards">
          <ul class="vocab-grid">
            ${items.map((item, i) => `
              <li class="vocab-card">
                <button type="button" class="vocab-card-main" data-word="${i}">
                  ${img(item)}
                  <span class="vocab-word-row" dir="ltr">${word(item, 'vocab-word')}<span class="vocab-speaker" aria-hidden="true">🔊</span></span>
                  <span class="sr-only">، استمع إلى الكلمة</span>
                </button>
                <p class="vocab-ar">${esc(item.ar)}</p>
                <div class="vocab-ex" dir="ltr">
                  <p lang="en">${esc(item.ex)}</p>
                  <button type="button" class="vocab-ex-speak" data-ex="${i}"><span aria-hidden="true">🔊</span><span class="sr-only">استمع إلى جملة ${word(item, '')}</span></button>
                </div>
              </li>`).join('')}
          </ul>
        </div>
        <div class="vocab-quiz" hidden></div>
      </section>
    `;

    const cardsPanel = host.querySelector('.vocab-panel-cards');
    const stage = host.querySelector('.vocab-quiz');
    const tabs = host.querySelectorAll('[data-view]');
    let view = 'cards';
    let order = [];
    let idx = 0;
    let score = 0;
    let wrong = [];

    const noVoice = document.createElement('p');
    noVoice.className = 'vocab-no-voice';
    noVoice.setAttribute('role', 'alert');
    noVoice.textContent = 'لا يوجد صوت إنجليزي في هذا الجهاز';

    function sayOnCard(btn, text) {
      if (hasEnglishVoice()) {
        noVoice.remove();
        speakSnippet(text, 'en');
      } else btn.closest('.vocab-card').append(noVoice);
    }

    host.querySelectorAll('[data-word]').forEach((btn) => {
      btn.addEventListener('click', () => sayOnCard(btn, items[Number(btn.dataset.word)].word));
    });
    host.querySelectorAll('[data-ex]').forEach((btn) => {
      btn.addEventListener('click', () => sayOnCard(btn, items[Number(btn.dataset.ex)].ex));
    });
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        if (tab.dataset.view === view) return;
        view = tab.dataset.view;
        tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
        cardsPanel.hidden = view !== 'cards';
        stage.hidden = view !== 'quiz';
        stopSound();
        if (view === 'quiz') start();
      });
    });

    function start() {
      order = shuffle(items).slice(0, QUIZ_MAX);
      idx = 0;
      score = 0;
      wrong = [];
      showQuestion();
    }

    function showQuestion() {
      const target = order[idx];
      const options = buildOptions(target, items);
      const sound = hasEnglishVoice();
      stage.innerHTML = `
        <div class="vocab-progress">
          <span>${idx + 1} من ${order.length}</span>
          <progress max="${order.length}" value="${idx + 1}" aria-label="التقدم في الاختبار"></progress>
        </div>
        <p class="vocab-prompt" tabindex="-1">${sound ? 'استمع ثم اختر الصورة' : 'لا يوجد صوت إنجليزي في هذا الجهاز، فاقرأ الكلمة'}</p>
        ${sound ? `
          <div class="vocab-quiz-actions">
            <button type="button" class="vocab-btn" data-replay><span aria-hidden="true">🔊</span> أعد الاستماع</button>
            <button type="button" class="vocab-btn" data-reveal><span aria-hidden="true">👁</span> أظهر الكلمة</button>
          </div>` : ''}
        <p class="vocab-asked" tabindex="-1"${sound ? ' hidden' : ''}>${word(target, 'vocab-asked-word')}</p>
        <div class="vocab-options">
          ${options.map((o, i) => `
            <button type="button" class="vocab-option" data-option="${i}" aria-label="الصورة ${i + 1}: ${attr(o.ar)}">${img(o)}<span class="vocab-mark"></span></button>`).join('')}
        </div>
        <div class="vocab-result"></div>
      `;
      const replay = stage.querySelector('[data-replay]');
      const reveal = stage.querySelector('[data-reveal]');
      if (replay) replay.addEventListener('click', () => sayUnseen(target.word));
      if (reveal) {
        reveal.addEventListener('click', () => {
          const asked = stage.querySelector('.vocab-asked');
          asked.hidden = false;
          reveal.disabled = true;
          asked.focus({ preventScroll: true });
        });
      }
      stage.querySelectorAll('[data-option]').forEach((btn) => {
        btn.addEventListener('click', () => choose(options, Number(btn.dataset.option)));
      });
      (replay || stage.querySelector('.vocab-prompt')).focus({ preventScroll: true });
      sayUnseen(target.word);
    }

    function choose(options, picked) {
      const target = order[idx];
      const ok = options[picked].word === target.word;
      if (ok) score++;
      else wrong.push(target);
      stage.querySelectorAll('[data-option]').forEach((btn, i) => {
        btn.disabled = true;
        const isTarget = options[i].word === target.word;
        const mark = isTarget ? '✔ الصحيحة' : (i === picked ? '✖ اختيارك' : '');
        if (isTarget) btn.classList.add('is-ok');
        else if (i === picked) btn.classList.add('is-err');
        btn.querySelector('.vocab-mark').textContent = mark;
        if (mark) btn.setAttribute('aria-label', `الصورة ${i + 1}: ${options[i].ar}، ${mark.slice(2)}`);
      });
      const reveal = stage.querySelector('[data-reveal]');
      if (reveal) reveal.disabled = true;
      stage.querySelector('.vocab-asked').hidden = false;
      const last = idx === order.length - 1;
      const result = stage.querySelector('.vocab-result');
      result.innerHTML = `
        <div class="vocab-feedback ${ok ? 'is-ok' : 'is-err'}" tabindex="-1">
          <strong><span aria-hidden="true">${ok ? '✔' : '✖'}</span> ${ok ? 'صحيح' : 'خطأ'}</strong>
          ${word(target, 'vocab-word')}
          <span>${esc(target.ar)}</span>
          <span lang="en" dir="ltr">${esc(target.ex)}</span>
        </div>
        <button type="button" class="vocab-btn vocab-next">${last ? 'النتيجة' : 'التالي'}</button>
      `;
      const next = result.querySelector('.vocab-next');
      next.addEventListener('click', () => {
        stopSound();
        if (last) showScore();
        else {
          idx++;
          showQuestion();
        }
      });
      // التركيز على النتيجة ليقرأها قارئ الشاشة، والزر بعدها مباشرة
      result.querySelector('.vocab-feedback').focus({ preventScroll: true });
    }

    function showScore() {
      const summary = `نتيجتك ${score} من ${order.length}`;
      stage.innerHTML = `
        <div class="vocab-summary" tabindex="-1">
          <strong class="vocab-score">${summary}</strong>
          ${wrong.length ? `
            <p>راجع هذه الكلمات:</p>
            <ul class="vocab-wrong">
              ${wrong.map((item) => `<li>${img(item)}<span>${word(item, 'vocab-word')}<br>${esc(item.ar)}</span></li>`).join('')}
            </ul>` : '<p>أحسنت، كل إجاباتك صحيحة.</p>'}
          <button type="button" class="vocab-btn vocab-again">أعد الاختبار</button>
        </div>
      `;
      stage.querySelector('.vocab-again').addEventListener('click', start);
      stage.querySelector('.vocab-summary').focus({ preventScroll: true });
    }
  }

  return { mount };
})();
window.__VOCAB_CARDS_MODULE_READY__ = true;
