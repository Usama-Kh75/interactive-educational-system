// =========================================================================
// لعبة التصنيف بالصور أو بالكلمات (PhotoSort) — وحدة كسولة
// إعداد المهندس أسامة خليل هاشم
// لا تحفظ شيئاً في التخزين.
// =========================================================================

window.PhotoSort = (() => {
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

  // الاسم مكتوب بجانب الصورة دائماً، فالبديل فارغ كي لا يقرأه قارئ الشاشة مرتين
  function img(item, cls) {
    return `<img class="${cls}" src="${attr(item.src)}" alt="" decoding="async">`;
  }

  function mount(host, data) {
    if (!host || !data || !Array.isArray(data.items) || data.items.length === 0 || !Array.isArray(data.bins)) return;

    host.innerHTML = `
      <section class="photo-sort" dir="rtl">
        <h4 class="photo-sort-title">${esc(data.title)}</h4>
        <p class="photo-sort-prompt">${esc(data.prompt)}</p>
        <div class="photo-sort-stage"></div>
        <div class="photo-sort-live" aria-live="polite"></div>
      </section>
    `;
    const stage = host.querySelector('.photo-sort-stage');
    const live = host.querySelector('.photo-sort-live');
    // words: عناصر بلا صور، تُعرض الكلمة أو الجملة كبيرة
    const words = data.words === true;
    let order = [];
    let idx = 0;
    let score = 0;
    let wrong = [];

    function start() {
      order = shuffle(data.items);
      idx = 0;
      score = 0;
      wrong = [];
      live.textContent = '';
      showCard();
    }

    function showCard() {
      const item = order[idx];
      stage.innerHTML = `
        <div class="photo-sort-progress">
          <span>${idx + 1} من ${order.length}</span>
          <progress max="${order.length}" value="${idx + 1}" aria-label="التقدم في اللعبة"></progress>
        </div>
        <div class="photo-sort-card" tabindex="-1">
          ${words ? '' : img(item, 'photo-sort-img')}
          <strong class="photo-sort-name${words ? ' is-word' : ''}">${esc(item.name)}</strong>
        </div>
        <div class="photo-sort-bins">
          ${data.bins.map((b) => `
            <button type="button" class="photo-sort-bin" data-bin="${attr(b.id)}">
              <span class="photo-sort-bin-label">${esc(b.label)}</span>
              <span class="photo-sort-bin-note">${esc(b.note)}</span>
            </button>`).join('')}
        </div>
        <div class="photo-sort-result"></div>
      `;
      stage.querySelectorAll('[data-bin]').forEach((btn) => {
        btn.addEventListener('click', () => choose(btn.getAttribute('data-bin')));
      });
    }

    function choose(binId) {
      const item = order[idx];
      const ok = binId === item.bin;
      if (ok) score++;
      else wrong.push(item);
      stage.querySelectorAll('[data-bin]').forEach((btn) => {
        btn.disabled = true;
        if (btn.getAttribute('data-bin') === binId) btn.classList.add('is-chosen', ok ? 'is-ok' : 'is-err');
      });
      const verdict = ok ? '✔ صحيح' : '✖ ليس كذلك';
      const last = idx === order.length - 1;
      const result = stage.querySelector('.photo-sort-result');
      result.innerHTML = `
        <div class="photo-sort-feedback ${ok ? 'is-ok' : 'is-err'}">
          <strong>${verdict}</strong>
          <span>${esc(item.why)}</span>
        </div>
        <button type="button" class="btn btn-primary photo-sort-next">${last ? 'النتيجة' : 'التالي'}</button>
      `;
      live.textContent = `${verdict}. ${item.why}`;
      const next = result.querySelector('.photo-sort-next');
      next.addEventListener('click', () => {
        idx++;
        live.textContent = '';
        if (idx < order.length) {
          showCard();
          stage.querySelector('.photo-sort-card').focus();
        } else {
          showEnd();
        }
      });
      next.focus();
    }

    function showEnd() {
      const summary = `أجبت عن ${score} من ${order.length} إجابة صحيحة.`;
      stage.innerHTML = `
        <div class="photo-sort-card photo-sort-end" tabindex="-1">
          <strong class="photo-sort-score">${summary}</strong>
          ${wrong.length ? `
            <p>راجع هذه ${words ? 'الكلمات' : 'الصور'}:</p>
            <ul class="photo-sort-wrong">
              ${wrong.map((item) => `
                <li>${words ? '' : img(item, 'photo-sort-thumb')}<span><strong>${esc(item.name)}:</strong> ${esc(item.why)}</span></li>`).join('')}
            </ul>` : `<p>لم تخطئ في أي ${words ? 'كلمة' : 'صورة'}.</p>`}
          <button type="button" class="btn btn-primary photo-sort-again">أعد اللعب</button>
        </div>
      `;
      stage.querySelector('.photo-sort-again').addEventListener('click', () => {
        start();
        stage.querySelector('.photo-sort-card').focus();
      });
      stage.querySelector('.photo-sort-end').focus();
    }

    start();
  }

  return { mount };
})();
window.__PHOTO_SORT_MODULE_READY__ = true;
