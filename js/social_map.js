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

  const activeInstances = new Set();
  let detachObserver = null;

  function ensureDetachObserver() {
    if (detachObserver || typeof MutationObserver !== 'function' || !document.body) return;
    detachObserver = new MutationObserver(() => {
      for (const inst of Array.from(activeInstances)) {
        if (!inst.widget || !inst.widget.isConnected) {
          inst.cleanup();
        }
      }
      if (activeInstances.size === 0 && detachObserver) {
        detachObserver.disconnect();
        detachObserver = null;
      }
    });
    detachObserver.observe(document.body, { childList: true, subtree: true });
  }

  function syncBodyFullscreenClass() {
    let anyFs = false;
    for (const inst of activeInstances) {
      if (inst.isFullscreen() && inst.widget && inst.widget.isConnected && !inst.widget.closest('.hidden')) {
        anyFs = true;
        break;
      }
    }
    document.body.classList.toggle('smap-fullscreen-open', anyFs);
  }

  // ما بين القوسين يُخفى في الخرائط المزدحمة على الهاتف، ويبقى كاملاً في بطاقة المعلومات وزر الدبوس
  function shortableName(name) {
    const m = String(name ?? '').match(/^(.*?)(\s*\([^()]*\))$/);
    return m && m[1] ? `${esc(m[1])}<span class="smap-lbl-extra">${esc(m[2])}</span>` : esc(name);
  }

  function mount(host, data) {
    if (!host || !data || !data.mapSrc || !Array.isArray(data.pins) || data.pins.length === 0) return;

    if (typeof host.__smapCleanup === 'function') {
      host.__smapCleanup();
    }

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

    const isDenseMap = pins.length >= 12;

    host.innerHTML = `
      <section class="social-map-widget${isDenseMap ? ' is-dense-map' : ''}" dir="rtl" data-map-id="${attr(mapId)}" data-mode="explore" data-blank="${isUsingBlank() ? '1' : '0'}" data-has-true-blank="${hasTrueBlank ? '1' : '0'}">
        <div class="social-map-head">
          <div class="social-map-title-wrap">
            <h4 class="social-map-title">🗺️ ${esc(data.title || 'خريطة تفاعلية')}</h4>
            <p class="social-map-sub">${esc(data.subtitle || 'المس أي علامة على الخريطة لعرض معلوماتها.')}${data.sourceNote ? ` <span class="social-map-src">(${esc(data.sourceNote)})</span>` : ''}</p>
          </div>
          <div class="social-map-toolbar" role="toolbar" aria-label="أدوات الخريطة">
            <button type="button" class="smap-btn" data-smap="zoom-in" title="تكبير الخريطة" aria-label="تكبير الخريطة">🔍+</button>
            <button type="button" class="smap-btn" data-smap="zoom-out" title="تصغير الخريطة" aria-label="تصغير الخريطة">🔍−</button>
            <button type="button" class="smap-btn" data-smap="zoom-reset" title="إعادة ضبط التكبير والموقع" aria-label="إعادة ضبط التكبير والموقع">↺</button>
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
    const btnFs = host.querySelector('[data-smap="toggle-fullscreen"]');
    const tabReview = host.querySelector('[data-smap-mode="review"]');

    function rectsOverlap(a, b, pad = 2) {
      return !(a.right + pad <= b.left || b.right + pad <= a.left || a.bottom + pad <= b.top || b.bottom + pad <= a.top);
    }

    function resolveLabelOverlaps() {
      if (!stage || !pinsLayer) return;
      const stageRect = stage.getBoundingClientRect();
      if (stageRect.width < 40 || stageRect.height < 40) return;

      // تصفير أي إزاحة سابقة وإزالة خطوط الدليل قبل إعادة الحساب
      const oldLeaders = stage.querySelector('.smap-leaders');
      if (oldLeaders) oldLeaders.remove();
      const rawPins = Array.from(pinsLayer.querySelectorAll('.smap-pin'));
      for (const pinEl of rawPins) {
        pinEl.style.removeProperty('--pin-ox');
        pinEl.style.removeProperty('--pin-oy');
      }

      // كل الدبابيس تدخل الحساب ولو بلا تسمية، فالتسمية قد تُقرأ لجارها
      const allPins = rawPins.map((pinEl) => {
        const lbl = pinEl.querySelector('.smap-pin-label');
        const dot = pinEl.querySelector('.smap-pin-dot');
        if (!dot) return null;
        const pctX = parseFloat(pinEl.style.left);
        const pctY = parseFloat(pinEl.style.top);
        const gx = Number.isFinite(pctX) ? (pctX / 100) * stageRect.width : 0;
        const gy = Number.isFinite(pctY) ? (pctY / 100) * stageRect.height : 0;
        const dotSize = Math.ceil(Math.max(dot.offsetWidth || 15, dot.offsetHeight || 15));
        const r = dotSize / 2;
        return {
          pinEl,
          dot,
          lbl,
          gx,
          gy,
          cx: gx,
          cy: gy,
          r,
          dotSize,
          dotBox: { left: gx - r, right: gx + r, top: gy - r, bottom: gy + r },
          w: lbl ? lbl.offsetWidth : 0,
          h: lbl ? lbl.offsetHeight : 0
        };
      }).filter(Boolean);

      // إزاحة بصرية طفيفة فقط للدبابيس التي تتلامس نقاطها المرئية دون تغيير الإحداثيات الجغرافية (left/top)
      if (allPins.length > 1) {
        const pad = 1.5;
        const margin = 2;
        for (let iter = 0; iter < 60; iter++) {
          let moved = false;
          for (let i = 0; i < allPins.length; i++) {
            for (let j = i + 1; j < allPins.length; j++) {
              const a = allPins[i];
              const b = allPins[j];
              const minSep = Math.max(a.dotSize, b.dotSize) + pad;
              const dx = b.cx - a.cx;
              const dy = b.cy - a.cy;
              const ox = minSep - Math.abs(dx);
              const oy = minSep - Math.abs(dy);
              if (ox > 0 && oy > 0) {
                moved = true;
                if (ox < oy) {
                  const push = (ox / 2) + 0.1;
                  const dir = dx === 0 ? (i < j ? -1 : 1) : (dx > 0 ? 1 : -1);
                  a.cx -= dir * push;
                  b.cx += dir * push;
                } else {
                  const push = (oy / 2) + 0.1;
                  const dir = dy === 0 ? (i < j ? -1 : 1) : (dy > 0 ? 1 : -1);
                  a.cy -= dir * push;
                  b.cy += dir * push;
                }
                const clamp = (p) => {
                  p.cx = Math.max(p.r + margin, Math.min(stageRect.width - p.r - margin, p.cx));
                  p.cy = Math.max(p.r + margin, Math.min(stageRect.height - p.r - margin, p.cy));
                };
                clamp(a);
                clamp(b);
              }
            }
          }
          if (!moved) break;
        }
      }

      const leaderParts = [];
      for (const e of allPins) {
        const ox = e.cx - e.gx;
        const oy = e.cy - e.gy;
        if (Math.hypot(ox, oy) >= 0.5) {
          const rx = Math.round(ox * 10) / 10;
          const ry = Math.round(oy * 10) / 10;
          e.pinEl.style.setProperty('--pin-ox', `${rx}px`);
          e.pinEl.style.setProperty('--pin-oy', `${ry}px`);
          const color = e.pinEl.style.getPropertyValue('--pin-color').trim() || '#334155';
          leaderParts.push(
            `<line x1="${e.gx.toFixed(1)}" y1="${e.gy.toFixed(1)}" x2="${(e.gx + rx).toFixed(1)}" y2="${(e.gy + ry).toFixed(1)}" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>`,
            `<line x1="${e.gx.toFixed(1)}" y1="${e.gy.toFixed(1)}" x2="${(e.gx + rx).toFixed(1)}" y2="${(e.gy + ry).toFixed(1)}" stroke="${attr(color)}" stroke-width="1.3" stroke-linecap="round"/>`,
            `<circle cx="${e.gx.toFixed(1)}" cy="${e.gy.toFixed(1)}" r="2.2" fill="${attr(color)}" stroke="#ffffff" stroke-width="1"/>`
          );
        }
        e.dotBox = { left: e.cx - e.r, right: e.cx + e.r, top: e.cy - e.r, bottom: e.cy + e.r };
      }
      if (leaderParts.length > 0 && typeof document.createElementNS === 'function') {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'smap-leaders');
        svg.setAttribute('viewBox', `0 0 ${stageRect.width.toFixed(1)} ${stageRect.height.toFixed(1)}`);
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = leaderParts.join('');
        stage.insertBefore(svg, pinsLayer);
      }

      const entries = allPins.filter((e) => e.lbl && e.w > 0 && e.h > 0);

      // تكبير مساحة لمس كل دبوس بتمريرين دون تغيير حجم الدبوس المرئي أو مواضع الأسماء
      for (const e of allPins) {
        const dotSize = e.dotSize;
        const dotR = dotSize / 2;
        let minCheb = Infinity;
        for (const o of allPins) {
          if (o === e) continue;
          const d = Math.max(Math.abs(e.cx - o.cx), Math.abs(e.cy - o.cy));
          if (d < minCheb) minCheb = d;
        }
        e.minCheb = minCheb;
        e.rad = Number.isFinite(minCheb) ? Math.max(dotR, Math.min(22, (minCheb - 1) / 2)) : 22;
      }
      const relaxOrder = allPins.slice().sort((a, b) => b.minCheb - a.minCheb);
      for (const e of relaxOrder) {
        let avail = 22;
        for (const o of allPins) {
          if (o === e) continue;
          const d = Math.max(Math.abs(e.cx - o.cx), Math.abs(e.cy - o.cy)) - o.rad - 1;
          if (d < avail) avail = d;
        }
        e.rad = Math.max(e.rad, Math.min(22, Math.floor(avail)));
        e.pinEl.style.setProperty('--pin-hit', `${Math.round(e.rad * 2)}px`);
      }

      if (!entries.length) return;
      // الأكثر ازدحاماً يوضع أولاً وحوله متسع
      const crowd = (a) => Math.min(...allPins.filter((o) => o !== a).map((o) => Math.hypot(o.cx - a.cx, o.cy - a.cy)), Infinity);
      entries.forEach((e) => { e.crowd = crowd(e); });
      entries.sort((a, b) => (a.crowd - b.crowd) || (a.cy - b.cy) || (a.cx - b.cx));
      const gapToBox = (x, y, box) => Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));

      const placedLabels = [];
      const allDots = allPins.map((e) => e.dotBox);
      const maxX = stageRect.width - 2;
      const maxY = stageRect.height - 2;
      const minX = 2;
      const minY = 2;

      for (const e of entries) {
        const { cx, cy, w, h, lbl } = e;
        const gap = isDenseMap ? 5 : 7;
        const baseCandidates = [
          [gap + e.dotBox.right - cx, -h / 2],          // right
          [-(gap + (cx - e.dotBox.left) + w), -h / 2],  // left
          [-w / 2, -(gap + (cy - e.dotBox.top) + h)],   // above
          [-w / 2, gap + e.dotBox.bottom - cy],         // below
          [e.dotBox.right - cx, e.dotBox.bottom - cy - 3],          // قطرية ملاصقة
          [e.dotBox.right - cx, e.dotBox.top - cy - h + 3],
          [e.dotBox.left - cx - w, e.dotBox.bottom - cy - 3],
          [e.dotBox.left - cx - w, e.dotBox.top - cy - h + 3]
        ];
        const offsets = [];
        for (const [bx, by] of baseCandidates) offsets.push([bx, by]);
        // Expanded grid search if dense pins collide nearby
        const stepY = h + 4;
        const stepX = Math.max(14, Math.round(w * 0.45));
        for (let ring = 1; ring <= 4; ring++) {
          for (const [bx, by] of baseCandidates) {
            offsets.push([bx, by - ring * stepY]);
            offsets.push([bx, by + ring * stepY]);
          }
          offsets.push([-(w / 2) - ring * stepX, -(h + gap + 6)]);
          offsets.push([-(w / 2) + ring * stepX, -(h + gap + 6)]);
          offsets.push([-(w / 2) - ring * stepX, gap + 8]);
          offsets.push([-(w / 2) + ring * stepX, gap + 8]);
        }

        let best = null;
        let bestPenalty = Infinity;
        for (const [dxRaw, dyRaw] of offsets) {
          let left = cx + dxRaw;
          let top = cy + dyRaw;
          // Clamp within stage bounds
          if (left < minX) left = minX;
          if (left + w > maxX) left = Math.max(minX, maxX - w);
          if (top < minY) top = minY;
          if (top + h > maxY) top = Math.max(minY, maxY - h);
          const box = { left, top, right: left + w, bottom: top + h };

          let labelHits = 0;
          for (const pl of placedLabels) {
            if (rectsOverlap(box, pl, 1)) labelHits++;
          }
          let dotHits = 0;
          for (const db of allDots) {
            if (rectsOverlap(box, db, 1)) dotHits++;
          }
          const dist = Math.hypot((left + w / 2) - cx, (top + h / 2) - cy);
          // تسمية أقرب إلى دبوس غيرها تُقرأ له، فهي أسوأ من تغطية دبوس
          const own = gapToBox(cx, cy, box);
          let misread = 0;
          for (const o of allPins) {
            if (o !== e && gapToBox(o.cx, o.cy, box) <= own + 2) misread++;
          }
          const penalty = labelHits * 100000 + misread * 600 + dotHits * 400 + own * 12 + dist * 0.1;
          if (penalty < bestPenalty) {
            bestPenalty = penalty;
            best = { dx: Math.round(left - cx), dy: Math.round(top - cy), box };
            if (labelHits === 0 && dotHits === 0 && misread === 0 && own <= gap + 1) break;
          }
        }
        if (best) {
          lbl.style.setProperty('--lbl-x', `${best.dx}px`);
          lbl.style.setProperty('--lbl-y', `${best.dy}px`);
          placedLabels.push(best.box);
        }
      }
    }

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
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => resolveLabelOverlaps());
      } else {
        resolveLabelOverlaps();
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
          ? `<span class="smap-pin-label">${shortableName(p.name)}</span>`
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
      resolveLabelOverlaps();
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => resolveLabelOverlaps());
      }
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
      syncBodyFullscreenClass();
      if (btnFs) {
        btnFs.setAttribute('aria-pressed', isFullscreen ? 'true' : 'false');
        btnFs.textContent = isFullscreen ? '⤢ إنهاء الملء' : '⛶ ملء الشاشة';
        btnFs.title = isFullscreen ? 'إغلاق وضع ملء الشاشة' : 'عرض الخريطة بملء الشاشة';
      }
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => resolveLabelOverlaps());
      } else {
        resolveLabelOverlaps();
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

    let cleaned = false;
    let resizeObserver = null;
    const onDocKeydown = (e) => {
      if (!widget.isConnected) {
        cleanup();
        return;
      }
      if (e.key === 'Escape' && isFullscreen) {
        setFullscreen(false);
      }
    };
    const instance = {
      widget,
      isFullscreen: () => isFullscreen,
      exitFullscreen: () => { if (isFullscreen) setFullscreen(false); },
      cleanup
    };
    function cleanup() {
      if (cleaned) return;
      cleaned = true;
      document.removeEventListener('keydown', onDocKeydown);
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      if (isFullscreen) {
        isFullscreen = false;
        widget.classList.remove('is-fullscreen');
      }
      activeInstances.delete(instance);
      if (host.__smapCleanup === cleanup) {
        delete host.__smapCleanup;
      }
      syncBodyFullscreenClass();
      if (activeInstances.size === 0 && detachObserver) {
        detachObserver.disconnect();
        detachObserver = null;
      }
    }
    host.__smapCleanup = cleanup;
    activeInstances.add(instance);
    ensureDetachObserver();
    document.addEventListener('keydown', onDocKeydown);
    if (typeof ResizeObserver === 'function' && stage) {
      resizeObserver = new ResizeObserver(() => resolveLabelOverlaps());
      resizeObserver.observe(stage);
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

  function unmount(host) {
    if (host && typeof host.__smapCleanup === 'function') {
      host.__smapCleanup();
    }
  }

  function exitAllFullscreen() {
    for (const inst of Array.from(activeInstances)) {
      if (typeof inst.exitFullscreen === 'function') inst.exitFullscreen();
    }
    syncBodyFullscreenClass();
  }

  return { mount, unmount, exitAllFullscreen };
})();

window.__SOCIAL_MAP_MODULE_READY__ = true;
