// =========================================================================
// اختيار الصف وتنزيل الكتاب للعمل بلا إنترنت
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

(function (global) {
  'use strict';

  // الاسمان مطابقان لـ sw.js ويتحقق verify.mjs من ذلك
  const DATA_CACHE_NAME = 'interactive-edu-pwa-data-v1';
  const IMAGES_CACHE_NAME = 'interactive-edu-pwa-images-v2';
  const RECORDS_KEY = 'offline_books_v1';
  const WELCOME_PENDING_KEY = 'grade_welcome_pending';
  const QUIZ_BANK = './curriculum_chapter_quizzes.js';
  const PARALLEL = 4;
  const OFFLINE_ERROR = 'توقف التنزيل. تأكد من الاتصال ثم حاول مرة أخرى، وما نُزّل محفوظ.';
  const DELETE_ERROR = 'تعذّر الحذف. حاول مرة أخرى.';
  const DATA_ERROR = 'لم تُحفظ دروس الكتاب بعد. اضغط «أكمل».';
  const QUOTA_ERROR = 'امتلأت مساحة التخزين. احذف كتاباً لا تحتاجه ثم أكمل.';

  // ---------------------------------------------------------------- دوال خالصة
  function dataFilesForBook(entry) {
    if (!entry) return [];
    const files = (entry.scripts || []).concat(entry.diagramsScript || [])
      .filter(Boolean)
      .map((f) => './' + String(f).replace(/^\.\//, ''));
    return [...new Set(files)];
  }

  function dataFilesForGrade(gradeId, registry) {
    const files = (registry || [])
      .filter((s) => (s.gradeId || 'g8') === gradeId)
      .flatMap(dataFilesForBook);
    return [...new Set(files)];
  }

  function bookImageUrls(entry, manifestEntry) {
    if (!entry || entry.hasScannedPages === false) return [];
    const dir = (folder) => (folder ? `book_images/${String(folder).replace(/\/$/, '')}/` : 'book_images/');
    const pages = (folder, count) => Array.from({ length: Number(count) || 0 }, (_, i) => `${dir(folder)}page_${i + 1}.webp`);
    const activity = entry.activity_image_folder ? pages(entry.activity_image_folder, entry.activityPagesCount) : [];
    const figs = ((manifestEntry && manifestEntry.figs) || []).map((name) => `${dir(entry.image_folder)}fig/${name}.webp`);
    return pages(entry.image_folder, entry.pagesCount).concat(activity, figs);
  }

  function formatMB(bytes) {
    return `${((Number(bytes) || 0) / 1048576).toFixed(1)} م.ب`;
  }

  // «ناقص» لمن بدأ التنزيل فقط: الصور المخزنة بالتصفح لا تعني أن الطالب طلب الكتاب
  function bookState({ cached, total, dataSaved, record, active, queued }) {
    if (active) return 'downloading';
    if (queued) return 'queued';
    if (total > 0 && cached === total && dataSaved) return 'done';
    return record && cached > 0 ? 'partial' : 'none';
  }

  // ---------------------------------------------------------------- المتصفح
  let initialized = false;
  let active = null;
  const queue = [];
  const removing = new Set();
  const errors = new Map();
  let highlightId = null;
  let scrollPending = false;
  let renderSeq = 0;
  let statusTimer = null;
  let pendingFocusId = null;

  function el(id) {
    return global.document ? global.document.getElementById(id) : null;
  }

  function isOpen(id) {
    const modal = el(id);
    return Boolean(modal && !modal.classList.contains('hidden'));
  }

  function setHidden(id, hidden) {
    const modal = el(id);
    if (modal) modal.classList.toggle('hidden', hidden);
  }

  function esc(value) {
    return global.escapeHtml(String(value));
  }

  function registry() {
    return typeof SUBJECT_REGISTRY !== 'undefined' ? SUBJECT_REGISTRY : [];
  }

  function bookEntry(currId) {
    return registry().find((s) => s.id === Number(currId)) || null;
  }

  function activeGradeId() {
    return GradeRegistry.getActiveId();
  }

  function records() {
    const map = global.StorageService ? global.StorageService.getJSON(RECORDS_KEY, {}) : {};
    return map && typeof map === 'object' ? map : {};
  }

  function saveRecords(map) {
    if (global.StorageService) global.StorageService.setJSON(RECORDS_KEY, map);
  }

  function isSupported() {
    return 'caches' in global && Boolean(global.navigator && global.navigator.serviceWorker)
      && /^http/.test(global.location.protocol);
  }

  async function loadManifest() {
    await global.CurriculumLoader.loadScript('js/book_manifest.js', 'BOOK_MANIFEST');
    return global.BOOK_MANIFEST || null;
  }

  function absolutePath(url) {
    return new URL(url, global.location.href).pathname;
  }

  async function cachedPaths(cacheName) {
    const cache = await global.caches.open(cacheName);
    return new Set((await cache.keys()).map((req) => new URL(req.url).pathname));
  }

  function hasBookData(entry, dataPaths) {
    return dataFilesForBook(entry).every((file) => dataPaths.has(absolutePath(file)));
  }

  // ---------------------------------------------------------------- نطاق البيانات
  function syncDataScope() {
    if (!initialized || isOpen('gradeWelcomeModal') || !isSupported()) return;
    const files = dataFilesForGrade(activeGradeId(), registry())
      .concat(Object.keys(records()).flatMap((id) => dataFilesForBook(bookEntry(id))));
    const message = { type: 'set-data-scope', files: [...new Set(files)] };
    global.navigator.serviceWorker.ready.then((reg) => {
      if (reg.active) reg.active.postMessage(message);
    });
  }

  // ---------------------------------------------------------------- اختيار الصف
  function openWelcome() {
    const host = el('gradeWelcomeChoices');
    if (!host) return false;
    host.innerHTML = GradeRegistry.all().map((g) => {
      const count = registry().filter((s) => (s.gradeId || 'g8') === g.id).length;
      return `
        <button type="button" class="grade-welcome-btn" data-action="choose-grade" data-arg="${esc(g.id)}">
          <span class="grade-welcome-icon" aria-hidden="true">${esc(g.icon)}</span>
          <strong>${esc(g.fullName)}</strong>
          <span>${count} ${count >= 3 && count <= 10 ? 'كتب' : 'كتاباً'}</span>
        </button>`;
    }).join('');
    // يبقى السؤال معلّقاً إن أُغلق التطبيق قبل الجواب، فالزيارة التالية لا تبدو أولى
    if (global.StorageService) global.StorageService.set(WELCOME_PENDING_KEY, '1');
    setHidden('gradeWelcomeModal', false);
    return true;
  }

  function hideWelcome() {
    if (global.StorageService) global.StorageService.remove(WELCOME_PENDING_KEY);
    setHidden('gradeWelcomeModal', true);
  }

  function chooseGrade(gradeId) {
    hideWelcome();
    global.setActiveGrade(gradeId);
  }

  function closeWelcome() {
    hideWelcome();
    syncDataScope();
  }

  function init({ isFirstVisit = false, hadRoute = false } = {}) {
    // الاستيراد يستدعي initApp ثانية، فلا تُفتح النافذة من جديد
    if (!initialized) {
      initialized = true;
      // يُستأنف حفظ الدروس عند عودة الاتصال
      global.addEventListener('online', syncDataScope);
      const pending = global.StorageService && global.StorageService.get(WELCOME_PENDING_KEY) === '1';
      if ((isFirstVisit || pending) && !hadRoute && openWelcome()) return;
    }
    syncDataScope();
  }

  // ---------------------------------------------------------------- التنزيل
  function isDownloading(currId) {
    return Boolean(active && active.currId === currId && !active.controller.signal.aborted);
  }

  function startDownload(currId) {
    const id = Number(currId);
    if (!isSupported() || !bookEntry(id) || isDownloading(id) || queue.includes(id) || removing.has(id)) return;
    errors.delete(id);
    queue.push(id);
    if (global.StudentSafety) global.StudentSafety.protectStorage();
    pump();
    render();
  }

  function pump() {
    if (active || !queue.length) return;
    const job = { currId: queue.shift(), controller: new AbortController(), cached: 0, total: 0 };
    active = job;
    job.promise = runDownload(job)
      .catch((err) => {
        if (job.controller.signal.aborted) return;
        console.warn('[OfflineManager] Download stopped:', err);
        const name = err && err.name;
        reportError(job.currId, name === 'QuotaExceededError' ? QUOTA_ERROR : (name === 'DataNotSavedError' ? DATA_ERROR : OFFLINE_ERROR));
      })
      .then(() => settleRecord(job))
      .catch((err) => console.warn('[OfflineManager] Record check failed:', err))
      .finally(() => {
        active = null;
        pump();
        render();
      });
  }

  // قفل لكل كتاب لمنع سباق التسوية مع الحذف بين تبويبين، مع بقاء العمل على المتصفحات بلا Web Locks
  function withBookLock(id, fn) {
    const locks = global.navigator && global.navigator.locks;
    if (locks && typeof locks.request === 'function') {
      return locks.request(`offline-book-${id}`, () => fn());
    }
    return Promise.resolve().then(fn);
  }

  async function whenIdle() {
    while (active && active.promise) {
      await active.promise;
    }
  }

  // السجل يتبع ما في المخزن لا ما عدّه هذا التبويب، فقد يحفظ تبويب آخر صور الكتاب نفسه أو يحذفها
  function settleRecord(job) {
    const id = job.currId;
    return withBookLock(id, async () => {
      const have = await cachedPaths(IMAGES_CACHE_NAME);
      const urls = bookImageUrls(bookEntry(id), (global.BOOK_MANIFEST || {})[id]);
      if (urls.some((url) => have.has(absolutePath(url)))) {
        if (addRecord(id)) syncDataScope();
      } else if (job.isNew) {
        dropRecord(id);
      }
    });
  }

  function addRecord(id) {
    const map = records();
    if (map[id]) return false;
    map[id] = { startedAt: new Date().toISOString() };
    saveRecords(map);
    return true;
  }

  // محاولة أولى لم تحفظ صورة واحدة لا تترك سجلاً، وإلا بقيت دروس الكتاب في النطاق بلا زر حذف
  function dropRecord(id) {
    const map = records();
    delete map[id];
    saveRecords(map);
    syncDataScope();
  }

  // يُعلن الخطأ مرة واحدة عند وقوعه، لا مع كل إعادة رسم
  function reportError(id, message) {
    errors.set(id, message);
    const entry = bookEntry(id);
    if (global.A11yManager && entry) global.A11yManager.announce(`${entry.shortName}: ${message}`, 'assertive');
  }

  async function fetchInto(cache, url, signal) {
    for (let attempt = 1; ; attempt++) {
      try {
        // reload: عامل الخدمة لا يتدخل، والصفحة تكتب في المخزن بنفسها
        const res = await fetch(url, { cache: 'reload', signal });
        const type = res.headers.get('content-type') || '';
        if (!res.ok || res.status !== 200 || type.startsWith('text/html')) throw new Error(`Bad response for ${url}: ${res.status}`);
        await cache.put(url, res);
        return;
      } catch (err) {
        if (signal.aborted || err.name === 'QuotaExceededError' || attempt === 2) throw err;
      }
    }
  }

  // عامل الخدمة هو من يحفظ ملفات الدروس، وقد يتأخر أو يفشل بصمت، فنتأكد قبل إعلان الاكتمال
  async function waitForBookData(entry, signal) {
    for (let i = 0; i < 40 && !signal.aborted; i++) {
      if (hasBookData(entry, await cachedPaths(DATA_CACHE_NAME))) return;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    if (signal.aborted) return;
    const err = new Error(`Lesson data was not cached for book ${entry.id}`);
    err.name = 'DataNotSavedError';
    throw err;
  }

  async function runDownload(job) {
    const { signal } = job.controller;
    const entry = bookEntry(job.currId);
    // لا يُسجَّل الكتاب إلا حين يبدأ تنزيله فعلاً، فالملغى من الانتظار لا يترك أثراً
    job.isNew = addRecord(job.currId);
    syncDataScope();
    const manifest = await loadManifest();
    if (!manifest) throw new Error('Book manifest unavailable');

    await Promise.all(dataFilesForBook(entry).map(async (file) => {
      const res = await fetch(file, { signal });
      if (!res.ok) throw new Error(`Failed to fetch ${file}`);
      await res.arrayBuffer();
    }));

    const cache = await global.caches.open(IMAGES_CACHE_NAME);
    const urls = bookImageUrls(entry, manifest[job.currId]);
    const have = await cachedPaths(IMAGES_CACHE_NAME);
    const pending = urls.filter((url) => !have.has(absolutePath(url)));
    job.total = urls.length;
    job.cached = urls.length - pending.length;
    render();

    let next = 0;
    let failure = null;
    const worker = async () => {
      while (!failure && !signal.aborted && next < pending.length) {
        try {
          await fetchInto(cache, pending[next++], signal);
        } catch (err) {
          failure = failure || err;
          return;
        }
        job.cached++;
        showProgress(job);
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    if (failure) throw failure;
    await waitForBookData(entry, signal);
    if (!signal.aborted) notifyDone(entry);
  }

  function stopDownload(currId) {
    const id = Number(currId);
    const at = queue.indexOf(id);
    if (at >= 0) queue.splice(at, 1);
    if (isDownloading(id)) active.controller.abort();
    render();
  }

  async function removeBook(currId) {
    const id = Number(currId);
    const entry = bookEntry(id);
    if (!entry || !global.confirm(`حذف صور «${entry.shortName}» من جهازك؟ دروس الكتاب لا تُحذف.`)) return;
    // الصف مقفل حتى ينتهي الحذف، وإلا بدأ «أكمل» تنزيلاً يتخطى صوراً على وشك الحذف
    if (removing.has(id)) return;
    removing.add(id);
    stopDownload(id);
    try {
      await deleteBookImages(entry);
    } catch (err) {
      console.warn('[OfflineManager] Delete failed:', err);
      reportError(id, DELETE_ERROR);
    } finally {
      removing.delete(id);
    }
    syncDataScope();
    render();
  }

  async function deleteBookImages(entry) {
    const { id } = entry;
    // ننتظر انتهاء الطلبات الجارية خارج القفل كي لا يحدث جمود متبادل مع settleRecord
    if (active && active.currId === id) await active.promise;
    return withBookLock(id, async () => {
      const manifest = await loadManifest();
      if (!manifest) throw new Error('Book manifest unavailable');
      const cache = await global.caches.open(IMAGES_CACHE_NAME);
      await Promise.all(bookImageUrls(entry, manifest[id]).map((url) => cache.delete(url)));
      const map = records();
      delete map[id];
      saveRecords(map);
      errors.delete(id);
    });
  }

  function notifyDone(entry) {
    const message = `اكتمل تنزيل ${entry.shortName}`;
    if (global.A11yManager) global.A11yManager.announce(message);
    if (isOpen('offlineBooksModal')) return;
    const text = `✅ ${message}`;
    // الإشعار مشترك مع محرك التحميل: لا نكتب فوقه ولا نخفي ما كتبه بعدنا
    const toast = el('lazyLoadToast');
    if (!toast || !toast.classList.contains('hidden')) return;
    toast.textContent = text;
    toast.classList.remove('hidden');
    setTimeout(() => {
      if (toast.textContent === text) toast.classList.add('hidden');
    }, 4000);
  }

  // ---------------------------------------------------------------- النافذة
  function showProgress(job) {
    const row = global.document.querySelector(`[data-offline-book="${job.currId}"][data-state="downloading"]`);
    if (!row) return;
    const bar = row.querySelector('progress');
    const count = row.querySelector('.offline-count');
    if (bar) bar.value = job.cached;
    if (count) count.textContent = `${job.cached} من ${job.total}`;
  }

  function rowHtml(entry, manifestEntry, have, dataPaths, map, otherGrade) {
    const id = entry.id;
    const urls = bookImageUrls(entry, manifestEntry);
    const total = urls.length;
    const running = isDownloading(id);
    const cached = running && active.total ? active.cached : urls.filter((u) => have.has(absolutePath(u))).length;
    const state = removing.has(id)
      ? 'removing'
      : bookState({ cached, total, dataSaved: hasBookData(entry, dataPaths), record: map[id], active: running, queued: queue.includes(id) });
    const size = formatMB(manifestEntry && manifestEntry.bytes);
    const name = esc(entry.shortName);
    const grade = otherGrade ? GradeRegistry.getById(entry.gradeId || 'g8') : null;
    const gradeName = grade ? `${esc(grade.label || grade.fullName)} • ` : '';
    const icon = (symbol) => (symbol ? `<span aria-hidden="true">${symbol}</span> ` : '');
    const button = (action, symbol, label, tone = 'secondary') => `<button type="button" class="btn btn-${tone} btn-sm" data-action="${action}" data-curr-id="${id}" aria-label="${esc(label)} — ${name}">${icon(symbol)}${esc(label)}</button>`;
    const views = {
      removing: () => '<span>يجري الحذف…</span>',
      none: () => button('offline-start', '⬇️', `نزّل (${size})`, 'primary'),
      queued: () => `<span>في الانتظار</span>${button('offline-stop', '', 'إلغاء')}`,
      downloading: () => `<progress max="${total}" value="${cached}" aria-label="تقدم تنزيل ${name}"></progress><span class="offline-count">${cached} من ${total}</span>${button('offline-stop', '⏹️', 'إيقاف')}`,
      partial: () => `<span class="offline-count">${cached === total ? 'بقيت دروس الكتاب' : `نُزّل ${cached} من ${total}`}</span>${button('offline-start', '▶️', 'أكمل', 'primary')}${button('offline-remove', '🗑️', 'احذف')}`,
      done: () => `<span>${icon('✅')}منزّل</span>${button('offline-remove', '🗑️', 'احذف')}`
    };
    const error = ['none', 'partial', 'done'].includes(state) && errors.get(id);
    return `
      <li class="offline-book${highlightId === id ? ' is-highlighted' : ''}" data-offline-book="${id}" data-state="${state}">
        <div class="offline-book-name"><strong><span aria-hidden="true">${esc(entry.icon)}</span> ${name}</strong><span>${gradeName}${size} • ${total} صورة</span></div>
        <div class="offline-book-actions">${views[state]()}</div>
        ${error ? `<p class="offline-book-error">${esc(error)}</p>` : ''}
      </li>`;
  }

  async function renderDataStatus() {
    clearTimeout(statusTimer);
    const status = el('offlineDataStatus');
    if (!status || !isOpen('offlineBooksModal')) return;
    const gradeId = activeGradeId();
    const grade = GradeRegistry.getById(gradeId);
    const cache = await global.caches.open(DATA_CACHE_NAME);
    const files = dataFilesForGrade(gradeId, registry()).concat(QUIZ_BANK);
    const hits = await Promise.all(files.map((f) => cache.match(f, { ignoreSearch: true })));
    const saved = hits.every(Boolean);
    if (!isOpen('offlineBooksModal')) return;
    let text = `✅ دروس ${grade.fullName} وأسئلته محفوظة على جهازك`;
    if (!saved) {
      text = global.navigator.onLine === false
        ? `اتصل بالإنترنت لحفظ دروس ${grade.fullName} وأسئلته`
        : `⏳ يجري حفظ دروس ${grade.fullName} وأسئلته`;
    }
    // لا نعيد الكتابة بلا تغيير كي لا يكرر قارئ الشاشة النص
    if (status.textContent !== text) status.textContent = text;
    clearTimeout(statusTimer);
    if (!saved) statusTimer = setTimeout(renderDataStatus, 2000);
  }

  async function render() {
    const list = el('offlineBooksList');
    const status = el('offlineDataStatus');
    if (!list || !status || !isOpen('offlineBooksModal')) return;
    const note = el('offlineBooksNote');
    const supported = isSupported();
    if (note) note.classList.toggle('hidden', !supported);
    if (!supported) {
      status.textContent = 'هذا المتصفح لا يتيح التنزيل.';
      list.innerHTML = '';
      return;
    }
    const seq = ++renderSeq;
    renderDataStatus();
    const manifest = await loadManifest();
    const [have, dataPaths] = await Promise.all([cachedPaths(IMAGES_CACHE_NAME), cachedPaths(DATA_CACHE_NAME)]);
    if (seq !== renderSeq) return;
    if (!manifest) {
      list.innerHTML = '<li><p class="offline-book-error" role="alert">تعذّر تحميل قائمة الكتب. تأكد من الاتصال ثم أعد فتح النافذة.</p></li>';
      return;
    }
    const map = records();
    const gradeId = activeGradeId();
    const own = registry().filter((s) => (s.gradeId || 'g8') === gradeId);
    const others = registry().filter((s) => (s.gradeId || 'g8') !== gradeId && (map[s.id] || queue.includes(s.id) || s.id === highlightId));

    const focused = global.document.activeElement;
    const focusedRow = focused && list.contains(focused) ? focused.closest('[data-offline-book]') : null;
    const focusedId = focusedRow ? focusedRow.dataset.offlineBook : null;
    const focusedAction = focusedRow ? focused.dataset.action : null;
    list.innerHTML = own.concat(others)
      .filter((s) => s.hasScannedPages !== false)
      .map((s) => rowHtml(s, manifest[s.id], have, dataPaths, map, others.includes(s)))
      .join('');
    restoreFocus(list, focusedId, focusedAction);
    if (scrollPending) {
      scrollPending = false;
      const row = list.querySelector('.offline-book.is-highlighted');
      if (row) row.scrollIntoView({ block: 'nearest' });
    }
  }

  function restoreFocus(list, focusedId, focusedAction) {
    const current = global.document.activeElement;
    const lost = !current || current === global.document.body || list.contains(current);
    const id = focusedId || (lost ? pendingFocusId : null);
    if (!id) return;
    const row = list.querySelector(`[data-offline-book="${id}"]`);
    if (!row) {
      // كتاب الصف الآخر يخرج من القائمة بعد حذفه
      pendingFocusId = null;
      el('offlineBooksTitle').focus({ preventScroll: true });
      return;
    }
    const button = (row.querySelector(`button[data-action="${focusedAction}"]`) || row.querySelector('button'));
    // الصف بلا زر أثناء الحذف، فنعيد التركيز عند ظهوره
    pendingFocusId = button ? null : id;
    if (button) button.focus({ preventScroll: true });
  }

  function open(currId) {
    highlightId = Number(currId) || null;
    scrollPending = highlightId !== null;
    setHidden('offlineBooksModal', false);
    render();
  }

  function close() {
    clearTimeout(statusTimer);
    pendingFocusId = null;
    setHidden('offlineBooksModal', true);
  }

  global.OfflineManager = {
    DATA_CACHE_NAME,
    IMAGES_CACHE_NAME,
    dataFilesForGrade,
    dataFilesForBook,
    bookImageUrls,
    formatMB,
    bookState,
    init,
    chooseGrade,
    closeWelcome,
    syncDataScope,
    startDownload,
    stopDownload,
    removeBook,
    whenIdle,
    open,
    close
  };
})(typeof window !== 'undefined' ? window : globalThis);
