// =========================================================================
// وحدة الخرائط التفاعلية لمادة الاجتماعيات (SocialMap) — وحدة كسولة محلية 100%
// تدعم: أوضاع الاستكشاف والتسميات والخريطة الصماء الحقيقية وتدريب «حدّد الموقع»
// ومراجعة الإجابات بعد التدريب، والتكبير والتصغير، والسحب للتحريك (فأرة ولمس)،
// وملء الشاشة، ومنع تداخل التسميات، وإمكانية الوصول بلوحة المفاتيح.
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

window.SocialMap = (() => {
  const esc = (v) => (typeof escapeHtml === 'function' ? escapeHtml(v) : String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const attr = (v) => (typeof escapeForAttribute === 'function' ? escapeForAttribute(v) : esc(v));
  const ZOOM_LEVELS = [1, 1.4, 1.8, 2.3];

  function finiteNum(value, fallback) {
    if (value === null || value === undefined || value === '') return fallback;
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function computeLabelPositions(pins) {
    const placement = new Map();
    const sorted = pins.slice().sort((a, b) => (a.curY - b.curY) || (a.curX - b.curX));
    const placed = [];
    for (const p of sorted) {
      let cls = '';
      if (p.curX > 76) cls = 'is-label-left';
      for (const prev of placed) {
        const dx = Math.abs(p.curX - prev.curX);
        const dy = Math.abs(p.curY - prev.curY);
        if (dx < 16 && dy < 7.5) {
          if (p.curY <= prev.curY) {
            cls = [cls, 'is-stagger-up'].filter(Boolean).join(' ');
          } else {
            cls = [cls, 'is-stagger-down'].filter(Boolean).join(' ');
          }
          break;
        }
      }
      placement.set(p.id, cls);
      placed.push(p);
    }
    return placement;
  }

  function mount(host, data) {
    if (!host || !data || !data.mapSrc || !Array.isArray(data.pins) || data.pins.length === 0) return;

    const mapId = String(data.id || `smap_${Math.random().toString(36).slice(2, 8)}`);
    const resolvedCurrId = finiteNum(data.currId, (window.appData && finiteNum(window.appData.currentCurriculumId, 0)) || 0);
    const hasTrueBlank = Boolean(data.blankSrc && String(data.blankSrc).trim());
    const basePage = finiteNum(data.page, 0);

    const pins = data.pins.map((p, i) => {
      const x = finiteNum(p.x, 50);
      const y = finiteNum(p.y, 50);
      return {
        id: String(p.id || `pin_${i}`),
        name: String(p.name || ''),
        x,
        y,
        bx: finiteNum(p.bx, x),
        by: finiteNum(p.by, y),
        color: p.color || '#c2410c',
        category: String(p.category || ''),
        info: String(p.info || ''),
        page: finiteNum(p.page, basePage || 1)
      };
    });

    const aspectW = finiteNum(data.w, 800);
    const aspectH = finiteNum(data.h, 700);
    const blankW = finiteNum(data.blankW, aspectW);
    const blankH = finiteNum(data.blankH, aspectH);

    let zoomIdx = 0;
    let labelsVisible = data.defaultBlank ? false : true;
    let mode = 'explore'; // 'explore' | 'locate' | 'review'
    let activePinId = pins[0].id;
    let quizOrder = [];
    let quizIdx = 0;
    let quizScore = 0;
    let quizAnswered = false;
    let quizDone = false;
    let quizHistory = []; // [{ target, picked, isCorrect }]
    let reviewFocusPinId = null;
    let isFullscreen = false;

    const activeSrc = () => ((mode === 'locate' || mode === 'review' || !labelsVisible) && hasTrueBlank) ? data.blankSrc : data.mapSrc;
    const isUsingBlank = () => hasTrueBlank && (mode === 'locate' || mode === 'review' || !labelsVisible);
    const activeCoords = (p) => (isUsingBlank() ? { curX: p.bx, curY: p.by } : { curX: p.x, curY: p.y });

    host.innerHTML = `
      <section class="social-map-widget" dir="rtl" data-map-id="${attr(mapId)}" data-mode="explore" data-blank="${isUsingBlank() ? '1' : '0'}" data-has-true-blank="${hasTrueBlank ? '1' : '0'}">
        <div class="social-map-head">
          <div class="social-map-title-wrap">
            <h4 class="social-map-title">🗺️ ${esc(data.title || 'خريطة تفاعلية')}</h4>
            <p class="social-map-sub">${esc(data.subtitle || 'المس أي علامة على الخريطة لعرض معلوماتها.')}${data.sourceNote ? ` <span class="social-map-src">(${esc(data.sourceNote)})</span>` : ''}</p>
          </div>
          <div class="social-map-toolbar" role="toolbar" aria-label="أدوات الخريطة">
            <button type="button" class="smap-btn" data-smap="zoom-in" title="تكبير الخريطة" aria-label="تكبير الخريطة">🔍+</button>
            <button type="button" class="smap-btn" data-smap="zoom-out" title="تصغير الخريطة" aria-label="تصغير الخريطة">🔍−</button>
            <button type="button" class="smap-btn" data-smap="zoom-reset" title="إعادة ضبط التكبير والموقع" aria-label="إعادة ضبط التكبير والموقع">↺</button>
            <button type="button" class="smap-btn ${labelsVisible ? 'is-active' : ''}" data-smap="toggle-labels" aria-pressed="${labelsVisible ? 'true' : 'false'}">🏷️ ${labelsVisible ? 'خريطة صماء' : 'إظهار التسميات'}</button>
            <button type="button" class="smap-btn smap-btn-accent" data-smap="toggle-quiz">🎯 تدريب: حدّد الموقع</button>
            <button type="button" class="smap-btn" data-smap="toggle-fullscreen" aria-pressed="false" title="عرض الخريطة بملء الشاشة" aria-label="عرض الخريطة بملء الشاشة">⛶ ملء الشاشة</button>
            ${basePage && resolvedCurrId ? `<button type="button" class="smap-btn" data-action="open-book-page-modal" data-curr-id="${resolvedCurrId}" data-book-type="student" data-page="${basePage}">📖 ص ${basePage}</button>` : ''}
          </div>
        </div>

        <div class="smap-mode-tabs" role="tablist" aria-label="أوضاع الخريطة">
          <button type="button" role="tab" class="smap-mode-tab ${labelsVisible ? 'is-active' : ''}" data-smap-mode="labeled" aria-selected="${labelsVisible ? 'true' : 'false'}">🗺️ بالتسميات</button>
          <button type="button" role="tab" class="smap-mode-tab ${!labelsVisible ? 'is-active' : ''}" data-smap-mode="blank" aria-selected="${!labelsVisible ? 'true' : 'false'}" ${hasTrueBlank ? '' : 'title="تتوفر تسميات مخفية فقط لهذه الخريطة"'}>⬜ صماء</button>
          <button type="button" role="tab" class="smap-mode-tab" data-smap-mode="locate" aria-selected="false">🎯 تحديد المواقع</button>
          <button type="button" role="tab" class="smap-mode-tab" data-smap-mode="review" aria-selected="false" disabled>📋 مراجعة الإجابات</button>
        </div>

        <div class="social-map-quiz-bar hidden" aria-live="polite"></div>

        <div class="social-map-viewport" tabindex="0" aria-label="منطقة عرض الخريطة القابلة للتكبير والتحريك">
          <div class="social-map-stage" dir="ltr" style="aspect-ratio: ${isUsingBlank() ? blankW : aspectW} / ${isUsingBlank() ? blankH : aspectH};">
            <img class="social-map-img" src="${attr(activeSrc())}" alt="${attr(data.title || 'خريطة تفاعلية')}" loading="lazy" decoding="async" draggable="false" />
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
            <div class="social-map-pins" dir="ltr" role="group" aria-label="علامات المواقع على الخريطة"></div>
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

    const widget = host.querySelector('.social-map-widget');
    const viewport = host.querySelector('.social-map-viewport');
    const stage = host.querySelector('.social-map-stage');
    const mapImg = host.querySelector('.social-map-img');
    const pinsLayer = host.querySelector('.social-map-pins');
    const infoBox = host.querySelector('.social-map-info');
    const quizBar = host.querySelector('.social-map-quiz-bar');
    const btnLabels = host.querySelector('[data-smap="toggle-labels"]');
    const btnQuiz = host.querySelector('[data-smap="toggle-quiz"]');
    const btnFs = host.querySelector('[data-smap="toggle-fullscreen"]');
    const tabReview = host.querySelector('[data-smap-mode="review"]');

    function syncImageAndModeUI() {
      const usingBlank = isUsingBlank();
      const targetSrc = activeSrc();
      if (mapImg && mapImg.getAttribute('src') !== targetSrc) {
        mapImg.setAttribute('src', targetSrc);
      }
      if (stage) {
        stage.style.aspectRatio = `${usingBlank ? blankW : aspectW} / ${usingBlank ? blankH : aspectH}`;
      }
      if (widget) {
        widget.setAttribute('data-mode', mode);
        widget.setAttribute('data-blank', usingBlank ? '1' : '0');
      }
      if (btnLabels) {
        btnLabels.disabled = mode === 'locate' || mode === 'review';
        btnLabels.classList.toggle('is-active', labelsVisible && mode === 'explore');
        btnLabels.setAttribute('aria-pressed', (labelsVisible && mode === 'explore') ? 'true' : 'false');
        btnLabels.textContent = labelsVisible ? '⬜ خريطة صماء' : '🏷️ إظهار التسميات';
      }
      if (btnQuiz) {
        const inQuizFlow = mode === 'locate' || mode === 'review';
        btnQuiz.classList.toggle('is-active', inQuizFlow);
        btnQuiz.textContent = inQuizFlow ? '✖ إنهاء التدريب' : '🎯 تدريب: حدّد الموقع';
      }
      host.querySelectorAll('.smap-mode-tab').forEach((tab) => {
        const tm = tab.getAttribute('data-smap-mode');
        const active = (tm === 'labeled' && mode === 'explore' && labelsVisible)
          || (tm === 'blank' && mode === 'explore' && !labelsVisible)
          || (tm === 'locate' && mode === 'locate')
          || (tm === 'review' && mode === 'review');
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (tabReview) tabReview.disabled = quizHistory.length === 0;
    }

    function applyZoom() {
      const z = ZOOM_LEVELS[zoomIdx];
      stage.style.width = `${Math.round(z * 100)}%`;
      const btnIn = host.querySelector('[data-smap="zoom-in"]');
      const btnOut = host.querySelector('[data-smap="zoom-out"]');
      if (btnIn) btnIn.disabled = zoomIdx >= ZOOM_LEVELS.length - 1;
      if (btnOut) btnOut.disabled = zoomIdx <= 0;
      if (viewport) {
        viewport.classList.toggle('is-zoomed', z > 1);
        if (z === 1) {
          viewport.scrollLeft = 0;
          viewport.scrollTop = 0;
        }
      }
    }

    function renderPins() {
      syncImageAndModeUI();
      const showNames = mode === 'explore' && labelsVisible;
      const positioned = pins.map((p) => Object.assign({}, p, activeCoords(p)));
      const placements = showNames ? computeLabelPositions(positioned) : new Map();

      const reviewByTarget = new Map();
      const reviewWrongPicked = new Set();
      if (mode === 'review') {
        for (const h of quizHistory) {
          reviewByTarget.set(h.target.id, h);
          if (!h.isCorrect && h.picked) reviewWrongPicked.add(h.picked.id);
        }
      }

      pinsLayer.innerHTML = positioned.map((p, idx) => {
        const isActive = (mode === 'explore' && activePinId === p.id)
          || (mode === 'review' && reviewFocusPinId === p.id);
        const rItem = reviewByTarget.get(p.id);
        const showReviewLabel = mode === 'review' && Boolean(rItem);
        const label = showNames
          ? `<span class="smap-pin-label">${esc(p.name)}</span>`
          : (showReviewLabel ? `<span class="smap-pin-label is-reveal">${esc(p.name)}</span>` : '');
        const numBadge = (mode === 'locate' || mode === 'review') ? `<span class="smap-pin-num">${idx + 1}</span>` : '';
        const staggerCls = showNames ? (placements.get(p.id) || '') : '';
        const reviewCls = mode === 'review'
          ? (rItem ? (rItem.isCorrect ? 'is-correct' : 'is-review-missed') : (reviewWrongPicked.has(p.id) ? 'is-wrong' : 'is-muted'))
          : '';
        const cls = ['smap-pin', isActive ? 'is-active' : '', showNames ? 'has-label' : 'is-blank', staggerCls, reviewCls].filter(Boolean).join(' ');
        const ariaText = mode === 'locate'
          ? `موقع رقم ${idx + 1}`
          : (mode === 'review'
            ? `${p.name} — ${rItem ? (rItem.isCorrect ? 'إجابة صحيحة' : 'لم يُحدَّد بصورة صحيحة') : 'خارج أسئلة التدريب'}`
            : `${p.name}${p.category ? ' — ' + p.category : ''}`);
        return `
          <button type="button"
            class="${cls}"
            data-pin-id="${attr(p.id)}"
            data-pin-idx="${idx}"
            style="left:${p.curX}%; top:${p.curY}%; --pin-color:${attr(p.color)};"
            aria-label="${attr(ariaText)}"
            aria-pressed="${isActive ? 'true' : 'false'}">
            <span class="smap-pin-dot">${numBadge}</span>
            ${label}
          </button>
        `;
      }).join('');

      pinsLayer.querySelectorAll('.smap-pin').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (viewport && viewport.dataset.wasDragging === '1') return;
          onPinClick(btn.getAttribute('data-pin-id'), btn);
        });
        btn.addEventListener('keydown', (e) => handlePinKeydown(e, Number(btn.getAttribute('data-pin-idx'))));
      });
    }

    function handlePinKeydown(e, idx) {
      const buttons = Array.from(pinsLayer.querySelectorAll('.smap-pin:not(:disabled)'));
      if (!buttons.length) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = (idx + 1) % buttons.length;
        buttons[next]?.focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = (idx - 1 + buttons.length) % buttons.length;
        buttons[prev]?.focus();
      }
    }

    function renderInfo(pin) {
      if (mode === 'locate') {
        if (quizDone) {
          infoBox.innerHTML = `
            <div class="smap-info-card is-done">
              <strong>🎉 انتهى التدريب: حصلت على ${quizScore} من ${quizOrder.length}</strong>
              <p>أحسنت! افتح مراجعة الإجابات للاطلاع على كل موقع، أو أعد التدريب لتحسين نتيجتك.</p>
              <div class="smap-info-actions">
                <button type="button" class="btn btn-primary btn-sm" data-smap="open-review">📋 مراجعة الإجابات</button>
                <button type="button" class="btn btn-secondary btn-sm" data-smap="retry-quiz">🔄 أعد التدريب</button>
                <button type="button" class="btn btn-secondary btn-sm" data-smap="exit-quiz">🗺️ العودة للاستكشاف</button>
              </div>
            </div>
          `;
          infoBox.querySelector('[data-smap="open-review"]')?.addEventListener('click', openReview);
          infoBox.querySelector('[data-smap="retry-quiz"]')?.addEventListener('click', startQuiz);
          infoBox.querySelector('[data-smap="exit-quiz"]')?.addEventListener('click', exitQuiz);
        } else {
          infoBox.innerHTML = `<div class="smap-info-card"><p>اضغط على الدائرة الصحيحة على الخريطة الصماء لتحديد الموقع المطلوب أعلاه. (عدد المواقع: ${quizOrder.length})</p></div>`;
        }
        return;
      }

      if (mode === 'review') {
        infoBox.innerHTML = `
          <div class="smap-info-card smap-review-card">
            <div class="smap-info-head">
              <strong>📋 مراجعة نتائج التدريب (${quizScore} / ${quizOrder.length})</strong>
              <div class="smap-info-actions" style="margin-top:0; margin-right:auto;">
                <button type="button" class="btn btn-primary btn-sm" data-smap="retry-quiz">🔄 أعد التدريب</button>
                <button type="button" class="btn btn-secondary btn-sm" data-smap="exit-quiz">🗺️ العودة للاستكشاف</button>
              </div>
            </div>
            <div class="smap-review-list">
              ${quizHistory.map((h, i) => `
                <button type="button" class="smap-review-row ${h.isCorrect ? 'is-ok' : 'is-err'} ${reviewFocusPinId === h.target.id ? 'is-focused' : ''}" data-review-pin="${attr(h.target.id)}">
                  <span class="smap-review-badge">${i + 1}. ${h.isCorrect ? '✔' : '✖'}</span>
                  <span class="smap-review-target">${esc(h.target.name)}</span>
                  <span class="smap-review-picked">${h.isCorrect ? 'إجابة صحيحة' : `اخترت: ${esc(h.picked?.name || '—')}`}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `;
        infoBox.querySelector('[data-smap="retry-quiz"]')?.addEventListener('click', startQuiz);
        infoBox.querySelector('[data-smap="exit-quiz"]')?.addEventListener('click', exitQuiz);
        infoBox.querySelectorAll('[data-review-pin]').forEach((row) => {
          row.addEventListener('click', () => {
            reviewFocusPinId = row.getAttribute('data-review-pin');
            renderPins();
            renderInfo(null);
          });
        });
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
      if (mode === 'explore') {
        quizBar.classList.add('hidden');
        quizBar.innerHTML = '';
        return;
      }
      quizBar.classList.remove('hidden');
      if (mode === 'review') {
        quizBar.innerHTML = `<span><strong>📋 وضع المراجعة:</strong> الأخضر موقع أُجيب عنه بصورة صحيحة، والأحمر اختيار خاطئ أو موقع لم يُحدَّد.</span>`;
        return;
      }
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

      if (mode === 'review') {
        reviewFocusPinId = pin.id;
        renderPins();
        renderInfo(null);
        return;
      }

      if (quizDone || quizAnswered) return;
      quizAnswered = true;
      const target = quizOrder[quizIdx];
      const isOk = pin.id === target.id;
      if (isOk) quizScore++;
      quizHistory.push({ target, picked: pin, isCorrect: isOk });

      pinsLayer.querySelectorAll('.smap-pin').forEach((b) => {
        b.disabled = true;
        const bid = b.getAttribute('data-pin-id');
        if (bid === target.id) {
          b.classList.add('is-correct');
          const lbl = document.createElement('span');
          lbl.className = 'smap-pin-label is-reveal';
          lbl.textContent = target.name;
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
          <button type="button" class="btn btn-primary btn-sm" data-smap="next-quiz">${isLast ? 'عرض النتيجة والمراجعة' : 'الموقع التالي'}</button>
        `;
        fb.querySelector('[data-smap="next-quiz"]')?.addEventListener('click', () => {
          quizIdx++;
          quizAnswered = false;
          if (quizIdx >= quizOrder.length) {
            quizDone = true;
            openReview();
          } else {
            renderQuizBar();
            renderPins();
          }
        });
      }
      if (btnEl) btnEl.classList.add('is-selected');
    }

    function startQuiz() {
      mode = 'locate';
      const maxTargets = Math.min(pins.length, finiteNum(data.quizCount, 8));
      quizOrder = shuffle(pins).slice(0, maxTargets);
      quizIdx = 0;
      quizScore = 0;
      quizAnswered = false;
      quizDone = false;
      quizHistory = [];
      reviewFocusPinId = null;
      renderQuizBar();
      renderPins();
      renderInfo(null);
    }

    function openReview() {
      if (!quizHistory.length) return;
      mode = 'review';
      reviewFocusPinId = quizHistory[0]?.target?.id || null;
      renderQuizBar();
      renderPins();
      renderInfo(null);
    }

    function exitQuiz() {
      mode = 'explore';
      reviewFocusPinId = null;
      renderQuizBar();
      renderPins();
      renderInfo(pins.find(p => p.id === activePinId) || pins[0]);
    }

    function setFullscreen(next) {
      isFullscreen = Boolean(next);
      widget.classList.toggle('is-fullscreen', isFullscreen);
      document.body.classList.toggle('smap-fullscreen-open', isFullscreen);
      if (btnFs) {
        btnFs.setAttribute('aria-pressed', isFullscreen ? 'true' : 'false');
        btnFs.textContent = isFullscreen ? '⤢ إنهاء الملء' : '⛶ ملء الشاشة';
        btnFs.title = isFullscreen ? 'إغلاق وضع ملء الشاشة' : 'عرض الخريطة بملء الشاشة';
      }
    }

    // Drag-to-pan (mouse & touch via pointer events when zoomed > 1x)
    if (viewport) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let startScrollLeft = 0;
      let startScrollTop = 0;
      let movedDist = 0;

      viewport.addEventListener('pointerdown', (e) => {
        if (ZOOM_LEVELS[zoomIdx] <= 1) return;
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        dragging = true;
        movedDist = 0;
        viewport.dataset.wasDragging = '0';
        startX = e.clientX;
        startY = e.clientY;
        startScrollLeft = viewport.scrollLeft;
        startScrollTop = viewport.scrollTop;
        viewport.classList.add('is-dragging');
      });
      viewport.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        movedDist = Math.max(movedDist, Math.hypot(dx, dy));
        if (movedDist > 6) {
          viewport.dataset.wasDragging = '1';
          viewport.scrollLeft = startScrollLeft - dx;
          viewport.scrollTop = startScrollTop - dy;
        }
      });
      const stopDrag = () => {
        if (!dragging) return;
        dragging = false;
        viewport.classList.remove('is-dragging');
        if (viewport.dataset.wasDragging === '1') {
          setTimeout(() => { viewport.dataset.wasDragging = '0'; }, 60);
        }
      };
      viewport.addEventListener('pointerup', stopDrag);
      viewport.addEventListener('pointercancel', stopDrag);
      viewport.addEventListener('pointerleave', stopDrag);
    }

    const onDocKeydown = (e) => {
      if (e.key === 'Escape' && isFullscreen) {
        if (!document.body.contains(widget)) {
          document.removeEventListener('keydown', onDocKeydown);
          return;
        }
        setFullscreen(false);
      }
    };
    document.addEventListener('keydown', onDocKeydown);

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
      renderPins();
    });
    btnQuiz?.addEventListener('click', () => {
      if (mode === 'locate' || mode === 'review') exitQuiz();
      else startQuiz();
    });
    btnFs?.addEventListener('click', () => setFullscreen(!isFullscreen));

    host.querySelectorAll('.smap-mode-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const tm = tab.getAttribute('data-smap-mode');
        if (tm === 'labeled') {
          mode = 'explore';
          labelsVisible = true;
          renderQuizBar();
          renderPins();
          renderInfo(pins.find(p => p.id === activePinId) || pins[0]);
        } else if (tm === 'blank') {
          mode = 'explore';
          labelsVisible = false;
          renderQuizBar();
          renderPins();
          renderInfo(pins.find(p => p.id === activePinId) || pins[0]);
        } else if (tm === 'locate') {
          startQuiz();
        } else if (tm === 'review') {
          openReview();
        }
      });
    });

    applyZoom();
    renderQuizBar();
    renderPins();
    renderInfo(pins[0]);
  }

  return { mount };
})();

window.__SOCIAL_MAP_MODULE_READY__ = true;
