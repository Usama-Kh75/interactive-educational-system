// =========================================================================
// وحدة الخرائط التفاعلية لمادة الاجتماعيات (SocialMap) — وحدة كسولة محلية 100%
// تدعم: التكبير والتصغير، إخفاء/إظهار التسميات (خريطة صماء)، مفتاح الخريطة،
// اتجاه الشمال، النقر لاستكشاف المواقع، وتدريب «حدّد الموقع على الخريطة».
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

window.SocialMap = (() => {
  const esc = (v) => (typeof escapeHtml === 'function' ? escapeHtml(v) : String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const attr = (v) => (typeof escapeForAttribute === 'function' ? escapeForAttribute(v) : esc(v));
  const ZOOM_LEVELS = [1, 1.4, 1.8, 2.3];

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function mount(host, data) {
    if (!host || !data || !data.mapSrc || !Array.isArray(data.pins) || data.pins.length === 0) return;

    const mapId = String(data.id || `smap_${Math.random().toString(36).slice(2, 8)}`);
    const pins = data.pins.map((p, i) => ({
      id: String(p.id || `pin_${i}`),
      name: String(p.name || ''),
      x: Number(p.x) || 50,
      y: Number(p.y) || 50,
      color: p.color || '#c2410c',
      category: String(p.category || ''),
      info: String(p.info || ''),
      page: Number(p.page) || Number(data.page) || 1
    }));

    let zoomIdx = 0;
    let labelsVisible = data.defaultBlank ? false : true;
    let mode = 'explore'; // 'explore' | 'locate'
    let activePinId = pins[0].id;
    let quizOrder = [];
    let quizIdx = 0;
    let quizScore = 0;
    let quizAnswered = false;
    let quizDone = false;

    const aspectW = Number(data.w) || 800;
    const aspectH = Number(data.h) || 700;

    host.innerHTML = `
      <section class="social-map-widget" dir="rtl" data-map-id="${attr(mapId)}">
        <div class="social-map-head">
          <div class="social-map-title-wrap">
            <h4 class="social-map-title">🗺️ ${esc(data.title || 'خريطة تفاعلية')}</h4>
            <p class="social-map-sub">${esc(data.subtitle || 'المس أي علامة على الخريطة لعرض معلوماتها.')}${data.sourceNote ? ` <span class="social-map-src">(${esc(data.sourceNote)})</span>` : ''}</p>
          </div>
          <div class="social-map-toolbar" role="toolbar" aria-label="أدوات الخريطة">
            <button type="button" class="smap-btn" data-smap="zoom-in" title="تكبير الخريطة" aria-label="تكبير الخريطة">🔍+</button>
            <button type="button" class="smap-btn" data-smap="zoom-out" title="تصغير الخريطة" aria-label="تصغير الخريطة">🔍−</button>
            <button type="button" class="smap-btn" data-smap="zoom-reset" title="إعادة ضبط التكبير" aria-label="إعادة ضبط التكبير">↺</button>
            <button type="button" class="smap-btn is-active" data-smap="toggle-labels" aria-pressed="${labelsVisible ? 'true' : 'false'}">🏷️ ${labelsVisible ? 'إخفاء التسميات' : 'إظهار التسميات'}</button>
            <button type="button" class="smap-btn smap-btn-accent" data-smap="toggle-quiz">🎯 تدريب: حدّد الموقع</button>
            ${data.page ? `<button type="button" class="smap-btn" data-action="open-book-page-modal" data-curr-id="507" data-book-type="student" data-page="${Number(data.page)}">📖 ص ${Number(data.page)}</button>` : ''}
          </div>
        </div>

        <div class="social-map-quiz-bar hidden" aria-live="polite"></div>

        <div class="social-map-viewport">
          <div class="social-map-stage" style="aspect-ratio: ${aspectW} / ${aspectH};">
            <img class="social-map-img" src="${attr(data.mapSrc)}" alt="${attr(data.title || 'خريطة العراق')}" loading="lazy" decoding="async" draggable="false" />
            ${data.hideCompass ? '' : `
              <div class="social-map-compass" aria-hidden="true" title="اتجاه الشمال">
                <span>ش</span>
                <svg viewBox="0 0 28 28" width="22" height="22">
                  <polygon points="14,2 18,14 14,12 10,14" fill="#dc2626"/>
                  <polygon points="14,26 18,14 14,16 10,14" fill="#334155"/>
                  <circle cx="14" cy="14" r="2.2" fill="#f8fafc" stroke="#334155" stroke-width="1"/>
                </svg>
              </div>
            `}
            <div class="social-map-pins" role="group" aria-label="علامات المواقع على الخريطة"></div>
          </div>
        </div>

        ${Array.isArray(data.legend) && data.legend.length > 0 ? `
          <div class="social-map-legend" aria-label="مفتاح الخريطة">
            <strong class="smap-legend-title">مفتاح الخريطة:</strong>
            ${data.legend.map(l => `
              <span class="smap-legend-item">
                <i style="background:${attr(l.color || '#c2410c')};"></i>
                ${esc(l.label || '')}
              </span>
            `).join('')}
          </div>
        ` : ''}

        <div class="social-map-info" aria-live="polite"></div>
      </section>
    `;

    const viewport = host.querySelector('.social-map-viewport');
    const stage = host.querySelector('.social-map-stage');
    const pinsLayer = host.querySelector('.social-map-pins');
    const infoBox = host.querySelector('.social-map-info');
    const quizBar = host.querySelector('.social-map-quiz-bar');
    const btnLabels = host.querySelector('[data-smap="toggle-labels"]');
    const btnQuiz = host.querySelector('[data-smap="toggle-quiz"]');

    function applyZoom() {
      const z = ZOOM_LEVELS[zoomIdx];
      stage.style.width = `${Math.round(z * 100)}%`;
      const btnIn = host.querySelector('[data-smap="zoom-in"]');
      const btnOut = host.querySelector('[data-smap="zoom-out"]');
      if (btnIn) btnIn.disabled = zoomIdx >= ZOOM_LEVELS.length - 1;
      if (btnOut) btnOut.disabled = zoomIdx <= 0;
      if (z === 1 && viewport) {
        viewport.scrollLeft = 0;
        viewport.scrollTop = 0;
      }
    }

    function renderPins() {
      const showNames = mode === 'explore' && labelsVisible;
      const target = (mode === 'locate' && !quizDone && quizOrder[quizIdx]) ? quizOrder[quizIdx] : null;
      pinsLayer.innerHTML = pins.map((p, idx) => {
        const isActive = mode === 'explore' && activePinId === p.id;
        const label = showNames ? `<span class="smap-pin-label">${esc(p.name)}</span>` : '';
        const numBadge = mode === 'locate' ? `<span class="smap-pin-num">${idx + 1}</span>` : '';
        const cls = ['smap-pin', isActive ? 'is-active' : '', showNames ? 'has-label' : 'is-blank'].filter(Boolean).join(' ');
        const ariaText = mode === 'locate'
          ? `موقع رقم ${idx + 1}`
          : `${p.name}${p.category ? ' — ' + p.category : ''}`;
        return `
          <button type="button"
            class="${cls}"
            data-pin-id="${attr(p.id)}"
            style="left:${p.x}%; top:${p.y}%; --pin-color:${attr(p.color)};"
            aria-label="${attr(ariaText)}"
            aria-pressed="${isActive ? 'true' : 'false'}"
            data-target="${target && target.id === p.id ? '1' : '0'}">
            <span class="smap-pin-dot">${numBadge}</span>
            ${label}
          </button>
        `;
      }).join('');

      pinsLayer.querySelectorAll('.smap-pin').forEach((btn) => {
        btn.addEventListener('click', () => onPinClick(btn.getAttribute('data-pin-id'), btn));
      });
    }

    function renderInfo(pin) {
      if (mode === 'locate') {
        if (quizDone) {
          infoBox.innerHTML = `
            <div class="smap-info-card is-done">
              <strong>🎉 انتهى التدريب: حصلت على ${quizScore} من ${quizOrder.length}</strong>
              <p>أحسنت! يمكنك إعادة التدريب أو العودة إلى وضع الاستكشاف لقراءة معلومات كل موقع.</p>
              <div class="smap-info-actions">
                <button type="button" class="btn btn-primary btn-sm" data-smap="retry-quiz">🔄 أعد التدريب</button>
                <button type="button" class="btn btn-secondary btn-sm" data-smap="exit-quiz">🗺️ العودة للاستكشاف</button>
              </div>
            </div>
          `;
          infoBox.querySelector('[data-smap="retry-quiz"]')?.addEventListener('click', startQuiz);
          infoBox.querySelector('[data-smap="exit-quiz"]')?.addEventListener('click', exitQuiz);
        } else {
          infoBox.innerHTML = `<div class="smap-info-card"><p>اضغط على الدائرة الصحيحة على الخريطة لتحديد الموقع المطلوب أعلاه. (عدد المواقع: ${quizOrder.length})</p></div>`;
        }
        return;
      }

      if (!pin) return;
      infoBox.innerHTML = `
        <div class="smap-info-card" style="--pin-color:${attr(pin.color)};">
          <div class="smap-info-head">
            <span class="smap-info-dot" style="background:${attr(pin.color)};"></span>
            <strong>${esc(pin.name)}</strong>
            ${pin.category ? `<span class="smap-info-cat">${esc(pin.category)}</span>` : ''}
            <span class="smap-info-page">ص ${pin.page}</span>
          </div>
          <p class="smap-info-desc">${esc(pin.info)}</p>
        </div>
      `;
    }

    function renderQuizBar() {
      if (mode !== 'locate') {
        quizBar.classList.add('hidden');
        quizBar.innerHTML = '';
        return;
      }
      quizBar.classList.remove('hidden');
      if (quizDone) {
        quizBar.innerHTML = `<span><strong>النتيجة:</strong> ${quizScore} / ${quizOrder.length}</span>`;
        return;
      }
      const target = quizOrder[quizIdx];
      quizBar.innerHTML = `
        <div class="smap-quiz-prompt">
          <span class="smap-quiz-step">${quizIdx + 1} من ${quizOrder.length}</span>
          <span>أين يقع: <strong>${esc(target.name)}</strong>؟</span>
          <span class="smap-quiz-score">النقاط: ${quizScore}</span>
        </div>
        <div class="smap-quiz-feedback"></div>
      `;
    }

    function onPinClick(pinId, btnEl) {
      const pin = pins.find(p => p.id === pinId);
      if (!pin) return;

      if (mode === 'explore') {
        activePinId = pin.id;
        renderPins();
        renderInfo(pin);
        return;
      }

      if (quizDone || quizAnswered) return;
      quizAnswered = true;
      const target = quizOrder[quizIdx];
      const isOk = pin.id === target.id;
      if (isOk) quizScore++;

      pinsLayer.querySelectorAll('.smap-pin').forEach((b) => {
        b.disabled = true;
        const bid = b.getAttribute('data-pin-id');
        if (bid === target.id) {
          b.classList.add('is-correct');
          const lbl = docCreateSpan(target.name);
          b.appendChild(lbl);
        } else if (bid === pin.id && !isOk) {
          b.classList.add('is-wrong');
        }
      });

      const fb = quizBar.querySelector('.smap-quiz-feedback');
      if (fb) {
        const isLast = quizIdx >= quizOrder.length - 1;
        fb.innerHTML = `
          <span class="${isOk ? 'is-ok' : 'is-err'}">
            ${isOk ? '✔ إجابة صحيحة!' : `✖ غير صحيح — اخترت «${esc(pin.name)}»، والصواب موضَّح بالأخضر.`}
            ${target.info ? ` (${esc(target.info)})` : ''}
          </span>
          <button type="button" class="btn btn-primary btn-sm" data-smap="next-quiz">${isLast ? 'عرض النتيجة' : 'الموقع التالي'}</button>
        `;
        fb.querySelector('[data-smap="next-quiz"]')?.addEventListener('click', () => {
          quizIdx++;
          quizAnswered = false;
          if (quizIdx >= quizOrder.length) {
            quizDone = true;
            renderQuizBar();
            renderInfo(null);
            pinsLayer.querySelectorAll('.smap-pin').forEach(b => { b.disabled = true; });
          } else {
            renderQuizBar();
            renderPins();
          }
        });
      }
      if (btnEl) btnEl.classList.add('is-selected');
    }

    function docCreateSpan(text) {
      const s = document.createElement('span');
      s.className = 'smap-pin-label is-reveal';
      s.textContent = text;
      return s;
    }

    function startQuiz() {
      mode = 'locate';
      const maxTargets = Math.min(pins.length, Number(data.quizCount) || 8);
      quizOrder = shuffle(pins).slice(0, maxTargets);
      quizIdx = 0;
      quizScore = 0;
      quizAnswered = false;
      quizDone = false;
      btnQuiz.classList.add('is-active');
      btnQuiz.textContent = '✖ إنهاء التدريب';
      if (btnLabels) btnLabels.disabled = true;
      renderQuizBar();
      renderPins();
      renderInfo(null);
    }

    function exitQuiz() {
      mode = 'explore';
      btnQuiz.classList.remove('is-active');
      btnQuiz.textContent = '🎯 تدريب: حدّد الموقع';
      if (btnLabels) btnLabels.disabled = false;
      renderQuizBar();
      renderPins();
      renderInfo(pins.find(p => p.id === activePinId) || pins[0]);
    }

    host.querySelector('[data-smap="zoom-in"]')?.addEventListener('click', () => {
      if (zoomIdx < ZOOM_LEVELS.length - 1) { zoomIdx++; applyZoom(); }
    });
    host.querySelector('[data-smap="zoom-out"]')?.addEventListener('click', () => {
      if (zoomIdx > 0) { zoomIdx--; applyZoom(); }
    });
    host.querySelector('[data-smap="zoom-reset"]')?.addEventListener('click', () => {
      zoomIdx = 0; applyZoom();
    });
    btnLabels?.addEventListener('click', () => {
      labelsVisible = !labelsVisible;
      btnLabels.classList.toggle('is-active', labelsVisible);
      btnLabels.setAttribute('aria-pressed', labelsVisible ? 'true' : 'false');
      btnLabels.textContent = `🏷️ ${labelsVisible ? 'إخفاء التسميات' : 'إظهار التسميات'}`;
      renderPins();
    });
    btnQuiz?.addEventListener('click', () => {
      if (mode === 'locate') exitQuiz();
      else startQuiz();
    });

    applyZoom();
    renderQuizBar();
    renderPins();
    renderInfo(pins[0]);
  }

  return { mount };
})();

window.__SOCIAL_MAP_MODULE_READY__ = true;
