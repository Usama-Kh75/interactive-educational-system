#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readExpectedSwRevisions() {
  const swSource = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const sandbox = {
    self: {
      addEventListener() {},
      location: { href: 'https://example.com/sw.js', origin: 'https://example.com' },
      clients: { claim: () => Promise.resolve() },
      skipWaiting: () => Promise.resolve()
    },
    URL,
    console: { log() {}, warn() {}, error() {} },
    Request: class Request {},
    Response: class Response {},
    caches: {},
    fetch: () => Promise.reject(new Error('disabled'))
  };
  vm.createContext(sandbox);
  return vm.runInContext(`${swSource}\n;({ CACHE_NAME, DATA_CACHE_NAME, IMAGES_CACHE_NAME, DATA_ASSET_REVISIONS });`, sandbox, { filename: 'sw.js' });
}

function startStaticServer() {
  const requestCounts = new Map();
  const abortedPaths = new Set();
  let imageDelayMs = 0;

  let newerPage = false;
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = decodeURIComponent(reqUrl.pathname);

    if (pathname === '/__test/abort-path') {
      const target = reqUrl.searchParams.get('path');
      if (target) abortedPaths.add(target);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, aborted: [...abortedPaths] }));
      return;
    }

    if (pathname === '/__test/image-delay') {
      imageDelayMs = Number(reqUrl.searchParams.get('ms')) || 0;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    // صفحة إصدار أحدث على الخادم
    if (pathname === '/__test/newer-page') {
      newerPage = true;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (pathname === '/__test/clear-abort') {
      abortedPaths.clear();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (abortedPaths.has(pathname)) {
      req.socket.destroy();
      return;
    }

    requestCounts.set(pathname, (requestCounts.get(pathname) || 0) + 1);

    let filePath = path.resolve(ROOT, pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, ''));
    if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    if (newerPage && filePath === path.join(ROOT, 'index.html')) {
      res.end(fs.readFileSync(filePath, 'utf8').replace('</head>', '<meta name="test-newer-page" content="1"></head>'));
      return;
    }
    const delay = pathname.startsWith('/book_images/') ? imageDelayMs : 0;
    if (delay) setTimeout(() => fs.createReadStream(filePath).pipe(res), delay);
    else fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr.port === 8000) {
        server.close(() => startStaticServer().then(resolve, reject));
        return;
      }
      resolve({ server, port: addr.port, requestCounts, abortedPaths });
    });
  });
}

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_PATH,
    'google-chrome',
    'chromium',
    'chromium-browser'
  ].filter(Boolean);
  return candidates;
}

function launchChrome(tmpDir) {
  const candidates = findChromeBinary();
  const args = [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--remote-debugging-port=0',
    `--user-data-dir=${tmpDir}`,
    'about:blank'
  ];

  return new Promise((resolve, reject) => {
    let idx = 0;

    const tryNext = () => {
      if (idx >= candidates.length) {
        reject(new Error(`Could not find Chrome/Chromium binary. Tried: ${candidates.join(', ')}`));
        return;
      }
      const bin = candidates[idx++];
      const proc = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
      let stderrBuf = '';
      let settled = false;

      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          proc.kill('SIGKILL');
          reject(new Error(`Timed out waiting for Chrome DevTools endpoint (${bin}): ${stderrBuf}`));
        }
      }, 15000);

      proc.on('error', (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (err.code === 'ENOENT') {
          tryNext();
        } else {
          reject(err);
        }
      });

      proc.stderr.on('data', (chunk) => {
        if (settled) return;
        stderrBuf += chunk.toString();
        const match = stderrBuf.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:(\d+)\/[^\s]+)/);
        if (match) {
          settled = true;
          clearTimeout(timer);
          resolve({ proc, port: Number(match[2]), browserWsUrl: match[1] });
        }
      });

      proc.on('exit', (code) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(new Error(`Chrome (${bin}) exited early with code ${code}: ${stderrBuf}`));
        }
      });
    };

    tryNext();
  });
}

async function connectCdpPage(debugPort) {
  let target = null;
  for (let i = 0; i < 20; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      const list = await res.json();
      target = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (target) break;
    } catch {}
    await sleep(150);
  }
  assert(target, 'No CDP page target found');

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  const eventHandlers = new Map();

  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(String(event.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) {
        reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      } else {
        resolve(msg.result);
      }
      return;
    }
    if (msg.method && eventHandlers.has(msg.method)) {
      for (const fn of eventHandlers.get(msg.method)) {
        fn(msg.params);
      }
    }
  });

  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

  const on = (method, fn) => {
    if (!eventHandlers.has(method)) eventHandlers.set(method, []);
    eventHandlers.get(method).push(fn);
  };

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    if (result.exceptionDetails) {
      const details = result.exceptionDetails;
      const text = details.exception?.description || details.text || 'Evaluation failed';
      throw new Error(text);
    }
    return result.result?.value;
  };

  return { ws, send, on, evaluate };
}

async function closeChromeCleanly(chromeProc, ws, debugPort, tmpDir) {
  const exitPromise = new Promise((resolve) => {
    if (chromeProc.exitCode !== null || chromeProc.signalCode !== null) {
      resolve();
      return;
    }
    chromeProc.once('exit', resolve);
  });

  try {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.close();
    }
  } catch {}

  try {
    const res = await fetch(`http://127.0.0.1:${debugPort}/json/version`);
    const info = await res.json();
    if (info.webSocketDebuggerUrl) {
      const browserWs = new WebSocket(info.webSocketDebuggerUrl);
      await new Promise((resolve) => {
        const t = setTimeout(resolve, 1000);
        browserWs.addEventListener('open', () => {
          clearTimeout(t);
          browserWs.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
          resolve();
        }, { once: true });
        browserWs.addEventListener('error', () => {
          clearTimeout(t);
          resolve();
        }, { once: true });
      });
      setTimeout(() => { try { browserWs.close(); } catch {} }, 100);
    }
  } catch {}

  await Promise.race([
    exitPromise,
    sleep(3000).then(() => {
      try { chromeProc.kill('SIGTERM'); } catch {}
    })
  ]);
  await Promise.race([
    exitPromise,
    sleep(2000).then(() => {
      try { chromeProc.kill('SIGKILL'); } catch {}
    })
  ]);

  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch (err) {
    console.warn(`Warning: failed to remove temp dir ${tmpDir}: ${err.message}`);
  }
}

async function runOfflineSuite({ send, evaluate, waitForPageLoad, baseUrl, requestCounts, swMeta, setExpectedAborts }) {
  // انتظار شرط داخل الصفحة مع مهلة واضحة
  const until = (expression, label, timeoutMs = 20000) => evaluate(`(async () => {
    const deadline = Date.now() + ${timeoutMs};
    while (Date.now() < deadline) {
      if (await (${expression})) return true;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error(${JSON.stringify(`Timed out: ${label}`)});
  })()`);
  const load = async (method, params) => {
    const loaded = waitForPageLoad();
    await send(method, params);
    await loaded;
  };
  const dataNames = () => evaluate(`(async () => {
    const cache = await caches.open(${JSON.stringify(swMeta.DATA_CACHE_NAME)});
    return [...new Set((await cache.keys()).map((r) => new URL(r.url).pathname).filter((p) => p.startsWith('/curriculum_')).map((p) => '.' + p))];
  })()`);
  const gradeFiles = (gradeId) => evaluate(`window.OfflineManager.dataFilesForGrade(${JSON.stringify(gradeId)}, window.SUBJECT_REGISTRY)`);
  const waitForData = (gradeId) => until(`(async () => {
    const cache = await caches.open(${JSON.stringify(swMeta.DATA_CACHE_NAME)});
    const files = window.OfflineManager.dataFilesForGrade(${JSON.stringify(gradeId)}, window.SUBJECT_REGISTRY);
    return (await Promise.all(files.map((f) => cache.match(f, { ignoreSearch: true })))).every(Boolean);
  })()`, `${gradeId} data files cached`);
  const cachedPages = (currId) => evaluate(`(async () => {
    await window.CurriculumLoader.loadScript('js/book_manifest.js', 'BOOK_MANIFEST');
    const entry = window.SUBJECT_REGISTRY.find((s) => s.id === ${currId});
    const urls = window.OfflineManager.bookImageUrls(entry, window.BOOK_MANIFEST[${currId}]);
    const cache = await caches.open(${JSON.stringify(swMeta.IMAGES_CACHE_NAME)});
    const have = new Set((await cache.keys()).map((r) => new URL(r.url).pathname));
    const paths = urls.map((u) => new URL(u, location.href).pathname);
    return { total: urls.length, cached: paths.filter((p) => have.has(p)) };
  })()`);
  const row = (currId) => `document.querySelector('[data-offline-book="${currId}"]')`;
  const waitState = (currId, state) => until(`${row(currId)}?.dataset.state === '${state}'`, `book ${currId} to be ${state}`);
  const clickRow = async (currId, action) => {
    await until(`Boolean(${row(currId)}?.querySelector('[data-action="${action}"]'))`, `${action} button of ${currId}`);
    await evaluate(`${row(currId)}.querySelector('[data-action="${action}"]').click()`);
  };
  const openBooks = (currId) => evaluate(`window.OfflineManager.open(${currId})`);
  const noOverflowAt320 = async (modalId) => {
    await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 2, mobile: true });
    const res = await evaluate(`(async () => {
      await new Promise((r) => setTimeout(r, 200));
      const box = document.querySelector('#${modalId} .modal-box');
      const small = [...box.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().height < 43.5).map((b) => b.textContent.trim());
      return { box: box.scrollWidth - box.clientWidth, right: box.getBoundingClientRect().right, small };
    })()`);
    assert(res.box <= 1 && res.right <= 321 && res.small.length === 0, `#${modalId} at 320px: ${JSON.stringify(res)}`);
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  };

  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await load('Page.navigate', { url: `${baseUrl}/` });
  await until(`Boolean(window.OfflineManager) && !document.getElementById('gradeWelcomeModal').classList.contains('hidden')`, 'welcome modal on first visit');
  await noOverflowAt320('gradeWelcomeModal');
  // إعادة تحميل تسبق أول تفعيل لعامل الخدمة قد تترك الصفحة خارج سيطرته حتى التحميل التالي
  await until(`Boolean(navigator.serviceWorker.controller)`, 'service worker controls the page');
  // من أغلق التطبيق قبل الجواب يُسأل ثانية، ولا تتراكب «ما الجديد» فوق السؤال
  const lastSeen = await evaluate(`lsGet('interactive_edu_last_seen_version')`);
  await evaluate(`lsSet('interactive_edu_last_seen_version', '1.0.0')`);
  await load('Page.reload', { ignoreCache: false });
  await until(`Boolean(window.OfflineManager) && !document.getElementById('gradeWelcomeModal').classList.contains('hidden')`, 'welcome modal asked again while unanswered');
  await sleep(1600);
  const stacked = await evaluate(`({ whatsNewHidden: document.getElementById('whatsNewModal').classList.contains('hidden'), welcomeInert: document.getElementById('gradeWelcomeModal').inert })`);
  assert(stacked.whatsNewHidden && stacked.welcomeInert !== true, `What's New froze the welcome modal: ${JSON.stringify(stacked)}`);
  await evaluate(`lsSet('interactive_edu_last_seen_version', ${JSON.stringify(lastSeen)})`);

  // 1 + 2: نطاق البيانات يتبع الصف
  await evaluate(`document.querySelector('[data-action="choose-grade"][data-arg="g5"]').click()`);
  await waitForData('g5');
  const g5 = await gradeFiles('g5');
  const afterG5 = await dataNames();
  const allowed = new Set([...g5, './curriculum_chapter_quizzes.js']);
  assert(afterG5.every((f) => allowed.has(f)), `Files outside g5 scope were cached: ${JSON.stringify(afterG5.filter((f) => !allowed.has(f)))}`);
  await evaluate(`window.setActiveGrade('g8')`);
  await waitForData('g8');
  const afterG8 = await dataNames();
  assert(g5.every((f) => afterG8.includes(f)), 'g5 files were removed after switching to g8');
  console.log('✓ Offline 1-2: data scope follows the chosen grade (g5 only, then g8 added)');

  // 3: تنزيل كامل ثم عرض صفحة يرفضها الخادم
  await openBooks(504);
  await until(`document.activeElement?.id === 'offlineBooksTitle'`, 'books modal focuses its title', 5000);
  await clickRow(504, 'offline-start');
  await waitState(504, 'done');
  const full = await cachedPages(504);
  assert(full.total === 97 && full.cached.length === 97, `504 expected 97 images, got ${full.cached.length}/${full.total}`);
  await noOverflowAt320('offlineBooksModal');
  const blocked = '/book_images/g5/arabic_grammar/page_50.webp';
  setExpectedAborts([blocked]);
  await fetch(`${baseUrl}/__test/abort-path?path=${encodeURIComponent(blocked)}`);
  await evaluate(`window.OfflineManager.close(); window.openBookPageModal(50, '', 'student', 504)`);
  await until(`(() => { const i = document.getElementById('bookPageModalImg'); return i.src.endsWith('/page_50.webp') && i.complete && i.naturalWidth > 0; })()`, 'downloaded page shown while the server refuses it');
  await evaluate(`window.closeBookPageModal()`);
  await fetch(`${baseUrl}/__test/clear-abort`);
  setExpectedAborts([]);
  console.log('✓ Offline 3: book 504 downloaded (97 images) and shown without the server');

  // صور كاملة بلا دروس ليست كتاباً منزّلاً
  await evaluate(`(async () => {
    const cache = await caches.open(${JSON.stringify(swMeta.DATA_CACHE_NAME)});
    for (const req of await cache.keys()) if (req.url.includes('g5_arabic_grammar')) await cache.delete(req);
  })()`);
  await openBooks(504);
  await waitState(504, 'partial');
  await clickRow(504, 'offline-start');
  await waitState(504, 'done');

  // 4: الإيقاف ثم الإكمال
  await fetch(`${baseUrl}/__test/image-delay?ms=80`);
  await openBooks(10);
  await clickRow(10, 'offline-start');
  await until(`Number(${row(10)}?.querySelector('progress')?.value) >= 8`, 'download in progress');
  // إلغاء كتاب في الانتظار لا يترك سجلاً
  await clickRow(9, 'offline-start');
  await waitState(9, 'queued');
  await clickRow(9, 'offline-stop');
  await waitState(9, 'none');
  const queuedRecords = await evaluate(`window.StorageService.getJSON('offline_books_v1', {})`);
  assert(!('9' in queuedRecords), `Cancelled queued book left a record: ${JSON.stringify(queuedRecords)}`);
  await clickRow(10, 'offline-stop');
  await waitState(10, 'partial');
  await sleep(600);
  const half = await cachedPages(10);
  assert(half.cached.length >= 8 && half.cached.length < half.total, `Stop did not keep a partial book: ${half.cached.length}/${half.total}`);
  const hitsBefore = half.cached.map((p) => requestCounts.get(p) || 0);
  await fetch(`${baseUrl}/__test/image-delay?ms=0`);
  await clickRow(10, 'offline-start');
  await waitState(10, 'done');
  const again = half.cached.filter((p, i) => (requestCounts.get(p) || 0) !== hitsBefore[i]);
  assert(again.length === 0, `Resume re-requested cached images: ${again.join(', ')}`);
  console.log(`✓ Offline 4: stopped at ${half.cached.length}/${half.total}, resumed without re-requesting cached images`);

  // 5: خطأ في صورة
  const broken = '/book_images/biology/page_30.webp';
  setExpectedAborts([broken]);
  await fetch(`${baseUrl}/__test/abort-path?path=${encodeURIComponent(broken)}`);
  await openBooks(11);
  await clickRow(11, 'offline-start');
  await waitState(11, 'partial');
  const message = await evaluate(`${row(11)}.querySelector('.offline-book-error')?.textContent || ''`);
  assert(message.includes('توقف التنزيل'), `Missing connection error message: "${message}"`);
  await fetch(`${baseUrl}/__test/clear-abort`);
  setExpectedAborts([]);
  await clickRow(11, 'offline-start');
  await waitState(11, 'done');
  console.log('✓ Offline 5: broken image leaves the book partial with a message, resume succeeds');

  // 6: الحذف
  await evaluate(`window.confirm = () => true`);
  await openBooks(504);
  // الصف مقفل أثناء الحذف: الضغط والطلب في دورة واحدة كي لا ينتهي الحذف بينهما
  await until(`Boolean(${row(504)}?.querySelector('[data-action="offline-remove"]'))`, 'offline-remove button of 504');
  await evaluate(`(() => {
    ${row(504)}.querySelector('[data-action="offline-remove"]').click();
    window.OfflineManager.startDownload(504);
  })()`);
  await waitState(504, 'none');
  const removed = await cachedPages(504);
  const kept = await cachedPages(10);
  assert(removed.cached.length === 0, `504 images left after delete: ${removed.cached.length}`);
  assert(kept.cached.length === kept.total, 'Deleting 504 removed images of another book');
  // إيقاف قبل حفظ أي صورة لا يترك سجلاً
  await evaluate(`(() => { window.OfflineManager.startDownload(504); window.OfflineManager.stopDownload(504); })()`);
  await until(`!('504' in window.StorageService.getJSON('offline_books_v1', {}))`, 'record dropped when nothing was downloaded', 5000);
  // تبويب آخر حذف الكتاب أثناء التنزيل: لا يعود سجله بلا صور
  const has504 = `('504' in window.StorageService.getJSON('offline_books_v1', {}))`;
  const drop504 = `(() => { const map = window.StorageService.getJSON('offline_books_v1', {}); delete map[504]; window.StorageService.setJSON('offline_books_v1', map); })()`;
  await fetch(`${baseUrl}/__test/image-delay?ms=1000`);
  await evaluate(`window.OfflineManager.startDownload(504)`);
  for (let i = 0; i < 100 && (await cachedPages(504)).cached.length < 4; i++) await sleep(50);
  const early = (await cachedPages(504)).cached;
  assert(early.length === 4, `Expected the first 4 images only, got ${early.length}`);
  await evaluate(`(async () => {
    const cache = await caches.open(${JSON.stringify(swMeta.IMAGES_CACHE_NAME)});
    for (const path of ${JSON.stringify(early)}) await cache.delete(path);
    ${drop504};
    window.OfflineManager.stopDownload(504);
  })()`);
  await evaluate(`window.OfflineManager.whenIdle()`);
  assert(!(await evaluate(has504)), 'A stopped download restored the record of a book deleted elsewhere');
  await fetch(`${baseUrl}/__test/image-delay?ms=0`);
  // كتاب الصف الآخر يختفي صفه بعد الحذف، فينتقل التركيز إلى العنوان
  await openBooks(0);
  // حذف السجل أثناء التنزيل كما يفعله تبويب آخر: يعود عند الانتهاء، وإلا لم يظهر صف الكتاب
  await evaluate(`(() => {
    window.OfflineManager.startDownload(504);
    ${drop504};
  })()`);
  await waitState(504, 'done');
  // تبويب أنشأ السجل ثم أُوقف بعد أن أكمل تبويب آخر الكتاب: السجل يبقى
  await evaluate(`(() => { ${drop504}; window.OfflineManager.startDownload(504); window.OfflineManager.stopDownload(504); })()`);
  await evaluate(`window.OfflineManager.whenIdle()`);
  assert(await evaluate(has504), 'A stopped download dropped the record of a fully downloaded book');
  await waitState(504, 'done');
  await evaluate(`(() => { const b = ${row(504)}.querySelector('[data-action="offline-remove"]'); b.focus(); b.click(); })()`);
  await until(`!${row(504)} && document.activeElement?.id === 'offlineBooksTitle'`, 'focus moves to the title when the row disappears', 10000);
  console.log('✓ Offline 6: deleting a book removes only its images');

  // 7: لا نافذة ترحيب بعد إعادة التحميل
  await load('Page.reload', { ignoreCache: false });
  await until(`Boolean(window.OfflineManager) && document.readyState === 'complete'`, 'reload');
  await sleep(500);
  assert(await evaluate(`document.getElementById('gradeWelcomeModal').classList.contains('hidden')`), 'Welcome modal reappeared after reload');
  console.log('✓ Offline 7: welcome modal not shown again');

  // زر الرجوع يغلق النافذة
  await evaluate(`window.NavManager.navigate({ view: 'settings' })`);
  await openBooks(504);
  await evaluate(`history.back()`);
  await until(`document.getElementById('offlineBooksModal').classList.contains('hidden')`, 'back button closes the books modal', 5000);

  // 8: زرّا الكتابين يحملان معرّف كتابهما
  const pills = await evaluate(`(async () => {
    window.setActiveGrade('g5');
    await new Promise((r) => setTimeout(r, 300));
    await window.openVisualPortal('library');
    await new Promise((r) => setTimeout(r, 300));
    return [502, 503].map((id) => [...document.querySelectorAll(\`.portal-wave-library-card[data-curr-id="\${id}"] .wave-lib-pill[data-book-type]\`)].map((b) => b.dataset.currId + ':' + b.dataset.bookType));
  })()`);
  assert(JSON.stringify(pills) === JSON.stringify([['502:student', '502:activity'], ['503:student', '503:activity']]), `Dual-book buttons are wrong: ${JSON.stringify(pills)}`);
  console.log('✓ Offline 8: dual-book buttons open their own book');

  // 9: بعد نشر إصدار أحدث تبقى الصفحة من إصدار الكود المحفوظ نفسه حتى يُطلب التحديث
  const isNewerPage = `Boolean(document.querySelector('meta[name="test-newer-page"]'))`;
  await fetch(`${baseUrl}/__test/newer-page`);
  for (const url of [`${baseUrl}/`, `${baseUrl}/index.html?from=home`]) {
    await load('Page.navigate', { url });
    await until(`Boolean(window.OfflineManager)`, 'app starts from the stored page');
    assert(!(await evaluate(isNewerPage)), `${url} mixed a newer page with the stored code`);
  }
  await evaluate(`new Promise((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = (e) => resolve(e.data);
    navigator.serviceWorker.controller.postMessage('refresh-shell', [channel.port2]);
  })`);
  await load('Page.reload', { ignoreCache: false });
  assert(await evaluate(isNewerPage), 'The newer page did not arrive after the update was requested');
  // صفحة غابت من المخزن تُحفظ من جديد عند أول فتح
  await evaluate(`(async () => {
    const cache = await caches.open(${JSON.stringify(swMeta.CACHE_NAME)});
    await cache.delete('./index.html');
    await cache.delete('./');
  })()`);
  await load('Page.reload', { ignoreCache: false });
  await until(`(async () => Boolean(await caches.match('./index.html', { cacheName: ${JSON.stringify(swMeta.CACHE_NAME)} })))()`, 'missing page stored again', 5000);
  // مخزن إصدار لم يكتمل تثبيته لا يُسقط مخزن العامل النشط
  await evaluate(`(async () => {
    pendingUpdateData = { version: '99.0.0' };
    await caches.open('interactive-edu-pwa-v99.0.0');
  })()`);
  const updated = waitForPageLoad();
  await evaluate(`void applySystemUpdate()`);
  await updated;
  // الملف المفحوص لا تطلبه الصفحة عند الفتح، وإلا أعادت إعادة التحميل تخزينه فأخفت حذف المخزن
  const kept99 = await evaluate(`(async () => ({ active: Boolean(await caches.match('./icons/maskable-icon-512.png',{ cacheName: ${JSON.stringify(swMeta.CACHE_NAME)} })), dropped: await caches.delete('interactive-edu-pwa-v99.0.0') }))()`);
  assert(kept99.active, 'The update removed the cache of the active service worker');
  console.log('✓ Offline 9: page and code come from the same release until the update');
}

async function main(suite) {
  const versionData = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8'));
  const expectedVerLabel = `v${versionData.version}`;
  const swMeta = readExpectedSwRevisions();
  const expectedCurriculumHash = swMeta.DATA_ASSET_REVISIONS['./curriculum_data.js'];
  assert(expectedCurriculumHash, 'Missing ./curriculum_data.js hash in sw.js');

  const { server, port, requestCounts } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'interactive-edu-smoke-'));

  let chromeProc = null;
  let debugPort = null;
  let ws = null;

  const exceptions = [];
  const consoleErrors = [];
  const httpErrors = [];
  let expectedAbortPaths = new Set();

  try {
    const launched = await launchChrome(tmpDir);
    chromeProc = launched.proc;
    debugPort = launched.port;

    const cdp = await connectCdpPage(debugPort);
    ws = cdp.ws;
    const { send, on, evaluate } = cdp;

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');

    on('Runtime.exceptionThrown', (params) => {
      const desc = params.exceptionDetails?.exception?.description || params.exceptionDetails?.text || 'Unknown exception';
      exceptions.push(desc);
    });

    on('Runtime.consoleAPICalled', (params) => {
      if (params.type === 'error') {
        const text = (params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        if (expectedAbortPaths.size > 0 && /ERR_EMPTY_RESPONSE|ERR_FAILED|Failed to fetch|Failed to load resource/i.test(text)) {
          return;
        }
        consoleErrors.push(text);
      }
    });

    on('Network.responseReceived', (params) => {
      const res = params.response;
      if (!res || !res.url.startsWith(baseUrl)) return;
      const pathname = new URL(res.url).pathname;
      if (pathname.startsWith('/__test/')) return;
      if (expectedAbortPaths.has(pathname)) return;
      if (res.status >= 400) {
        httpErrors.push(`${res.status} ${res.url}`);
      }
    });

    const waitForPageLoad = async (timeoutMs = 15000) => {
      await new Promise((resolve, reject) => {
        const t = setTimeout(() => reject(new Error('Timed out waiting for Page.loadEventFired')), timeoutMs);
        on('Page.loadEventFired', () => {
          clearTimeout(t);
          resolve();
        });
      });
    };

    if (suite === 'offline') {
      await runOfflineSuite({
        send, evaluate, waitForPageLoad, baseUrl, requestCounts, swMeta,
        setExpectedAborts: (paths) => { expectedAbortPaths = new Set(paths); }
      });
      assert(exceptions.length === 0, `Runtime exceptions detected:\n${exceptions.join('\n')}`);
      assert(consoleErrors.length === 0, `Console errors detected:\n${consoleErrors.join('\n')}`);
      assert(httpErrors.length === 0, `HTTP errors detected:\n${httpErrors.join('\n')}`);
      console.log('\n🎉 Offline suite passed (0 console errors, 0 exceptions, 0 HTTP errors).');
      return;
    }

    // Group A: Desktop 1280x800
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false
    });

    const loadPromiseA = waitForPageLoad();
    await send('Page.navigate', { url: `${baseUrl}/` });
    await loadPromiseA;

    // Wait for initApp and startup What's New timer (1200ms)
    await evaluate(`(async () => {
      const deadline = Date.now() + 8000;
      while (Date.now() < deadline) {
        if (window.SUBJECT_REGISTRY && window.CurriculumLoader && document.getElementById('headerVersionBadge')) {
          break;
        }
        await new Promise((r) => setTimeout(r, 100));
      }
      await new Promise((r) => setTimeout(r, 1500));
    })()`);

    const welcome = await evaluate(`(() => {
      const modal = document.getElementById('gradeWelcomeModal');
      const shown = !modal.classList.contains('hidden');
      document.querySelector('[data-action="choose-grade"][data-arg="g8"]')?.click();
      return { shown, closed: modal.classList.contains('hidden') };
    })()`);
    assert(welcome.shown && welcome.closed, `Grade welcome modal failed: ${JSON.stringify(welcome)}`);

    const groupA = await evaluate(`(async () => {
      const badge = document.getElementById('headerVersionBadge');
      const badgeText = badge ? badge.textContent.trim() : '';
      const noHorizontalOverflow = document.documentElement.scrollWidth <= window.innerWidth + 1;
      const globalsReady = {
        storage: Boolean(window.StorageService),
        security: Boolean(window.SecurityUtils),
        registryCount: Array.isArray(window.SUBJECT_REGISTRY) ? window.SUBJECT_REGISTRY.length : 0,
        loader: Boolean(window.CurriculumLoader)
      };

      const modal = document.getElementById('whatsNewModal');
      if (modal && modal.classList.contains('hidden') && badge) {
        badge.click();
        await new Promise((r) => setTimeout(r, 250));
      }
      const modalOpened = Boolean(modal && !modal.classList.contains('hidden'));
      const closeBtn = modal ? modal.querySelector('[data-action="close-whats-new"]') : null;
      if (closeBtn) closeBtn.click();
      await new Promise((r) => setTimeout(r, 150));
      const modalClosed = Boolean(modal && modal.classList.contains('hidden'));

      const studyPortalBtn = document.querySelector('[data-action="open-visual-portal"][data-arg="study"]');
      if (studyPortalBtn) studyPortalBtn.click();
      await new Promise((r) => setTimeout(r, 200));

      const currLoaded = await window.CurriculumLoader.ensureCurriculumLoaded(3);
      const hasEnglish = Array.isArray(window.CURRICULUM_DATA) && window.CURRICULUM_DATA.length > 0 && Boolean(window.ENGLISH_EXERCISE_HINTS);

      const quizzesLoaded = await window.CurriculumLoader.ensureQuizzesLoaded();
      const hasQuizzes = Boolean(window.CHAPTER_QUIZZES && Object.keys(window.CHAPTER_QUIZZES).length === 16);

      const lazyKeys = ['interactive_anatomy', 'tutor', 'reports', 'flashcards', 'quiz_builder', 'photo_sort', 'vocab_cards', 'math_lab', 'grammar_lab', 'social_map'];
      const lazyResults = {};
      for (const key of lazyKeys) {
        lazyResults[key] = Boolean(await window.CurriculumLoader.ensureModuleLoaded(key));
      }

      return {
        badgeText,
        noHorizontalOverflow,
        globalsReady,
        modalOpened,
        modalClosed,
        studyPortalFound: Boolean(studyPortalBtn),
        currLoaded,
        hasEnglish,
        quizzesLoaded,
        hasQuizzes,
        lazyResults
      };
    })()`);

    assert(groupA.badgeText.includes(expectedVerLabel), `Header version badge "${groupA.badgeText}" missing ${expectedVerLabel}`);
    assert(groupA.noHorizontalOverflow, 'Desktop 1280x800 has horizontal overflow');
    assert(groupA.globalsReady.storage && groupA.globalsReady.security && groupA.globalsReady.loader, `Core globals missing: ${JSON.stringify(groupA.globalsReady)}`);
    assert(groupA.globalsReady.registryCount === 16, `Expected 16 subjects in SUBJECT_REGISTRY, got ${groupA.globalsReady.registryCount}`);
    assert(groupA.modalOpened && groupA.modalClosed, `What's New modal toggle failed: opened=${groupA.modalOpened}, closed=${groupA.modalClosed}`);
    assert(groupA.studyPortalFound, 'Study portal trigger button not found');
    assert(groupA.currLoaded && groupA.hasEnglish, 'English curriculum / hints failed to load');
    assert(groupA.quizzesLoaded && groupA.hasQuizzes, 'CHAPTER_QUIZZES failed to load');
    for (const [k, ok] of Object.entries(groupA.lazyResults)) {
      assert(ok, `Lazy module "${k}" failed to load`);
    }
    console.log('✓ Group A (Desktop 1280x800, modal, English, quizzes, lazy modules) passed');

    // Group B: Mobile 390x844
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });

    const groupB = await evaluate(`(async () => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await new Promise((r) => setTimeout(r, 200));
      const scrollWidth = document.documentElement.scrollWidth;
      const innerWidth = window.innerWidth;
      const header = document.querySelector('header');
      const visibleControls = [];
      if (header) {
        const candidates = header.querySelectorAll('button, a, [role="button"]');
        for (const el of candidates) {
          if (el.offsetParent === null) continue;
          const style = getComputedStyle(el);
          if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width < 1 || rect.height < 1) continue;
          visibleControls.push({ el, rect, label: (el.id || el.textContent || '').trim().slice(0, 40) });
        }
      }
      const overlaps = [];
      for (let i = 0; i < visibleControls.length; i++) {
        for (let j = i + 1; j < visibleControls.length; j++) {
          const a = visibleControls[i];
          const b = visibleControls[j];
          if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
          const r1 = a.rect;
          const r2 = b.rect;
          const intersects = (r1.left + 1 < r2.right) && (r1.right - 1 > r2.left) && (r1.top + 1 < r2.bottom) && (r1.bottom - 1 > r2.top);
          if (intersects) {
            overlaps.push([a.label, b.label]);
          }
        }
      }
      return {
        scrollWidth,
        innerWidth,
        noHorizontalOverflow: scrollWidth <= innerWidth + 1,
        visibleControlCount: visibleControls.length,
        overlaps
      };
    })()`);

    assert(groupB.noHorizontalOverflow, `Mobile 390x844 has horizontal overflow: scrollWidth=${groupB.scrollWidth} > innerWidth=${groupB.innerWidth}`);
    assert(groupB.overlaps.length === 0, `Mobile header button overlaps detected: ${JSON.stringify(groupB.overlaps)}`);
    console.log(`✓ Group B (Mobile 390x844, ${groupB.visibleControlCount} header controls, 0 overlaps) passed`);

    // Group C: Service Worker selective cache upgrade, pruning, Cache-First, offline fallback, image cache preservation
    let hasController = await evaluate(`(async () => {
      if (!('serviceWorker' in navigator)) throw new Error('Service Worker unavailable');
      await navigator.serviceWorker.ready;
      return Boolean(navigator.serviceWorker.controller);
    })()`);

    if (!hasController) {
      const reloadPromise = waitForPageLoad();
      await send('Page.reload', { ignoreCache: false });
      await reloadPromise;
      hasController = await evaluate(`(async () => {
        await navigator.serviceWorker.ready;
        const deadline = Date.now() + 5000;
        while (!navigator.serviceWorker.controller && Date.now() < deadline) {
          await new Promise((r) => setTimeout(r, 100));
        }
        return Boolean(navigator.serviceWorker.controller);
      })()`);
    }
    assert(hasController, 'Service Worker controller did not become active');

    // Step C1-C4: Seed legacy stale cache + image cache, verify upgrade & pruning
    const upgradeRes = await evaluate(`(async () => {
      const dataCache = await caches.open(${JSON.stringify(swMeta.DATA_CACHE_NAME)});
      const imgCache = await caches.open(${JSON.stringify(swMeta.IMAGES_CACHE_NAME)});

      for (const req of await dataCache.keys()) {
        if (new URL(req.url).pathname.endsWith('/curriculum_data.js')) {
          await dataCache.delete(req);
        }
      }
      await dataCache.put('./curriculum_data.js', new Response('/* LEGACY_STALE_DATA */', {
        status: 200,
        headers: { 'Content-Type': 'application/javascript' }
      }));

      await imgCache.put('./book_images/__sw_smoke_keep__.webp', new Response('KEEP_IMAGE', {
        status: 200,
        headers: { 'Content-Type': 'image/webp' }
      }));

      const res1 = await fetch('./curriculum_data.js');
      const text1 = await res1.text();
      await new Promise((r) => setTimeout(r, 350));

      const dataKeysAfter = (await dataCache.keys()).map((req) => {
        const u = new URL(req.url);
        return u.pathname + u.search;
      }).filter((k) => k.startsWith('/curriculum_data.js'));

      return {
        status1: res1.status,
        hasLegacy: text1.includes('LEGACY_STALE_DATA'),
        hasHints: text1.includes('ENGLISH_EXERCISE_HINTS'),
        dataKeysAfter
      };
    })()`);

    assert(upgradeRes.status1 === 200, `Expected 200 for upgraded curriculum_data.js, got ${upgradeRes.status1}`);
    assert(!upgradeRes.hasLegacy, 'SW returned LEGACY_STALE_DATA instead of upgrading');
    assert(upgradeRes.hasHints, 'Upgraded curriculum_data.js missing ENGLISH_EXERCISE_HINTS');
    const expectedKey = `/curriculum_data.js?_rev=${expectedCurriculumHash}`;
    assert(upgradeRes.dataKeysAfter.includes(expectedKey), `Missing versioned cache key ${expectedKey}; found: ${JSON.stringify(upgradeRes.dataKeysAfter)}`);
    assert(!upgradeRes.dataKeysAfter.includes('/curriculum_data.js'), `Legacy unversioned key was not pruned: ${JSON.stringify(upgradeRes.dataKeysAfter)}`);

    // Step C5: Cache-First second fetch (0 new server requests)
    const serverHitsBefore = requestCounts.get('/curriculum_data.js') || 0;
    const secondFetch = await evaluate(`(async () => {
      const r = await fetch('./curriculum_data.js');
      const t = await r.text();
      return { status: r.status, length: t.length };
    })()`);
    const serverHitsAfter = requestCounts.get('/curriculum_data.js') || 0;
    assert(secondFetch.status === 200 && secondFetch.length > 0, 'Second Cache-First fetch failed');
    assert(serverHitsAfter === serverHitsBefore, `Expected 0 new server hits for Cache-First fetch, got ${serverHitsAfter - serverHitsBefore}`);

    // Step C6: Offline fallback using seeded unversioned entry in DATA_CACHE_NAME
    await evaluate(`(async () => {
      const dataCache = await caches.open(${JSON.stringify(swMeta.DATA_CACHE_NAME)});
      for (const req of await dataCache.keys()) {
        if (new URL(req.url).pathname.endsWith('/curriculum_diagrams_islamic.js')) {
          await dataCache.delete(req);
        }
      }
      await dataCache.put('./curriculum_diagrams_islamic.js', new Response('/* OFFLINE_FALLBACK_OK */', {
        status: 200,
        headers: { 'Content-Type': 'application/javascript' }
      }));
    })()`);

    expectedAbortPaths = new Set(['/curriculum_diagrams_islamic.js']);
    await fetch(`${baseUrl}/__test/abort-path?path=${encodeURIComponent('/curriculum_diagrams_islamic.js')}`);
    let fallbackRes;
    try {
      fallbackRes = await evaluate(`(async () => {
        const r = await fetch('./curriculum_diagrams_islamic.js');
        return { status: r.status, text: await r.text() };
      })()`);
    } finally {
      await fetch(`${baseUrl}/__test/clear-abort`);
      expectedAbortPaths.clear();
    }
    assert(fallbackRes.status === 200 && fallbackRes.text === '/* OFFLINE_FALLBACK_OK */', `Offline fallback failed: ${JSON.stringify(fallbackRes)}`);

    // Step C7: Image cache preserved untouched
    const imgKeep = await evaluate(`(async () => {
      const imgCache = await caches.open(${JSON.stringify(swMeta.IMAGES_CACHE_NAME)});
      const hit = await imgCache.match('./book_images/__sw_smoke_keep__.webp');
      return hit ? await hit.text() : null;
    })()`);
    assert(imgKeep === 'KEEP_IMAGE', `Image cache entry was not preserved: ${imgKeep}`);
    console.log('✓ Group C (SW upgrade, pruning, Cache-First 0 hits, offline fallback, image cache preserved) passed');

    // Group D: v7.8.35 features (Math Ch 1 progressive hints + SRS due flashcards in DailyPlanManager)
    const groupD = await evaluate(`(async () => {
      const mathLoaded = await window.CurriculumLoader.ensureCurriculumLoaded(8);
      if (!mathLoaded) throw new Error('Math curriculum failed to load');
      const guidance = window.getExerciseGuidance('math', 'math_1_1_taakad_1', 0);
      if (!guidance || !guidance.hint || !guidance.nextHint || !guidance.focus) {
        throw new Error('getExerciseGuidance missing fields for math_1_1_taakad_1');
      }

      if (typeof window.openLessonForReview === 'function') {
        await window.openLessonForReview(8, 8011);
      } else {
        throw new Error('openLessonForReview is not available');
      }
      await new Promise((r) => setTimeout(r, 300));

      const ctx = window.__currentStudyContext;
      if (!ctx || !Array.isArray(ctx.chunks)) {
        throw new Error('Study context unavailable after opening Math lesson 8011');
      }
      let targetChunkIdx = -1;
      let targetExIdx = -1;
      ctx.chunks.forEach((ch, ci) => {
        (ch.exercises || []).forEach((ex, ei) => {
          if (ex && ex.id === 'math_1_1_taakad_1' && targetChunkIdx === -1) {
            targetChunkIdx = ci;
            targetExIdx = ei;
          }
        });
      });
      if (targetChunkIdx === -1 || targetExIdx === -1) {
        throw new Error('Exercise math_1_1_taakad_1 not found in lesson 8011 study context');
      }

      window.askTutorForExercise(targetChunkIdx, targetExIdx, 0, 'hint');
      await new Promise((r) => setTimeout(r, 150));

      const msgs = document.querySelectorAll('#chatMessages .message.assistant');
      const lastMsg = msgs[msgs.length - 1];
      const hintBox = lastMsg ? lastMsg.querySelector('.tutor-hint-box') : null;
      const hint1Matches = Boolean(hintBox && hintBox.textContent.includes(guidance.hint));
      const nextBtn = lastMsg ? lastMsg.querySelector('.tutor-next-hint-btn') : null;
      const hasNextBtn = Boolean(nextBtn);
      if (nextBtn) nextBtn.click();
      await new Promise((r) => setTimeout(r, 100));
      const hint2Matches = Boolean(lastMsg && lastMsg.textContent.includes('التلميح الثاني') && lastMsg.textContent.includes(guidance.nextHint));

      const ch2ExGuidance = window.getExerciseGuidance('math', 'math_2_3_taakad_2', 0);
      const ch2BaseTest6 = window.MATH_EXERCISE_HINTS?.math_ch2_test_6;
      const ch2Q8Guidance = window.getExerciseGuidance('math', 'math_ch2_test_6', 8);
      const ch2OverrideDistinct = Boolean(
        ch2ExGuidance && ch2ExGuidance.hint && ch2ExGuidance.nextHint && ch2ExGuidance.focus
        && ch2BaseTest6 && ch2Q8Guidance
        && ch2Q8Guidance.hint !== ch2BaseTest6.hint
        && ch2Q8Guidance.focus.includes('المسافة')
      );

      if (typeof window.openLessonForReview === 'function') {
        await window.openLessonForReview(8, 8025);
      } else {
        throw new Error('openLessonForReview is not available');
      }
      await new Promise((r) => setTimeout(r, 300));
      const ctx2 = window.__currentStudyContext;
      let t6ChunkIdx = -1;
      let t6ExIdx = -1;
      (ctx2?.chunks || []).forEach((ch, ci) => {
        (ch.exercises || []).forEach((ex, ei) => {
          if (ex && ex.id === 'math_ch2_test_6' && t6ChunkIdx === -1) {
            t6ChunkIdx = ci;
            t6ExIdx = ei;
          }
        });
      });
      if (t6ChunkIdx === -1 || t6ExIdx === -1) {
        throw new Error('Exercise math_ch2_test_6 not found in lesson 8025 study context');
      }
      window.askTutorForExercise(t6ChunkIdx, t6ExIdx, 8, 'hint');
      await new Promise((r) => setTimeout(r, 150));
      const msgs2 = document.querySelectorAll('#chatMessages .message.assistant');
      const lastMsg2 = msgs2[msgs2.length - 1];
      const ch2HintBox = lastMsg2 ? lastMsg2.querySelector('.tutor-hint-box') : null;
      const ch2Hint1Matches = Boolean(ch2HintBox && ch2HintBox.textContent.includes(ch2Q8Guidance.hint));
      const ch2NextBtn = lastMsg2 ? lastMsg2.querySelector('.tutor-next-hint-btn') : null;
      const ch2HasNextBtn = Boolean(ch2NextBtn);
      if (ch2NextBtn) ch2NextBtn.click();
      await new Promise((r) => setTimeout(r, 100));
      const ch2Hint2Matches = Boolean(lastMsg2 && lastMsg2.textContent.includes('التلميح الثاني') && lastMsg2.textContent.includes(ch2Q8Guidance.nextHint));

      const ch3ExGuidance = window.getExerciseGuidance('math', 'math_3_5_taakad_gcf', 5);
      const ch3BaseMcq33 = window.MATH_EXERCISE_HINTS?.math_ch3_mcq_3_3;
      const ch3Q3Guidance = window.getExerciseGuidance('math', 'math_ch3_mcq_3_3', 3);
      const ch3OverrideDistinct = Boolean(
        ch3ExGuidance && ch3ExGuidance.hint && ch3ExGuidance.nextHint && ch3ExGuidance.focus
        && ch3BaseMcq33 && ch3Q3Guidance
        && ch3Q3Guidance.hint !== ch3BaseMcq33.hint
        && ch3Q3Guidance.focus.includes('مكعبين')
      );

      if (typeof window.openLessonForReview === 'function') {
        await window.openLessonForReview(8, 8035);
      } else {
        throw new Error('openLessonForReview is not available');
      }
      await new Promise((r) => setTimeout(r, 300));
      const ctx3 = window.__currentStudyContext;
      let m33ChunkIdx = -1;
      let m33ExIdx = -1;
      (ctx3?.chunks || []).forEach((ch, ci) => {
        (ch.exercises || []).forEach((ex, ei) => {
          if (ex && ex.id === 'math_ch3_mcq_3_3' && m33ChunkIdx === -1) {
            m33ChunkIdx = ci;
            m33ExIdx = ei;
          }
        });
      });
      if (m33ChunkIdx === -1 || m33ExIdx === -1) {
        throw new Error('Exercise math_ch3_mcq_3_3 not found in lesson 8035 study context');
      }
      window.askTutorForExercise(m33ChunkIdx, m33ExIdx, 3, 'hint');
      await new Promise((r) => setTimeout(r, 150));
      const msgs3 = document.querySelectorAll('#chatMessages .message.assistant');
      const lastMsg3 = msgs3[msgs3.length - 1];
      const ch3HintBox = lastMsg3 ? lastMsg3.querySelector('.tutor-hint-box') : null;
      const ch3Hint1Matches = Boolean(ch3HintBox && ch3HintBox.textContent.includes(ch3Q3Guidance.hint));
      const ch3NextBtn = lastMsg3 ? lastMsg3.querySelector('.tutor-next-hint-btn') : null;
      const ch3HasNextBtn = Boolean(ch3NextBtn);
      if (ch3NextBtn) ch3NextBtn.click();
      await new Promise((r) => setTimeout(r, 100));
      const ch3Hint2Matches = Boolean(lastMsg3 && lastMsg3.textContent.includes('التلميح الثاني') && lastMsg3.textContent.includes(ch3Q3Guidance.nextHint));

      const ch4ExGuidance = window.getExerciseGuidance('math', 'math_4_2_taakad_3', 2);
      const ch4BaseTest2 = window.MATH_EXERCISE_HINTS?.math_ch4_test_2;
      const ch4Q6Guidance = window.getExerciseGuidance('math', 'math_ch4_test_2', 6);
      const ch4OverrideDistinct = Boolean(
        ch4ExGuidance && ch4ExGuidance.hint && ch4ExGuidance.nextHint && ch4ExGuidance.focus
        && ch4BaseTest2 && ch4Q6Guidance
        && ch4Q6Guidance.hint !== ch4BaseTest2.hint
        && ch4Q6Guidance.focus.includes('خالية')
      );

      if (typeof window.openLessonForReview === 'function') {
        await window.openLessonForReview(8, 8045);
      } else {
        throw new Error('openLessonForReview is not available');
      }
      await new Promise((r) => setTimeout(r, 300));
      const ctx4 = window.__currentStudyContext;
      let t2ChunkIdx = -1;
      let t2ExIdx = -1;
      (ctx4?.chunks || []).forEach((ch, ci) => {
        (ch.exercises || []).forEach((ex, ei) => {
          if (ex && ex.id === 'math_ch4_test_2' && t2ChunkIdx === -1) {
            t2ChunkIdx = ci;
            t2ExIdx = ei;
          }
        });
      });
      if (t2ChunkIdx === -1 || t2ExIdx === -1) {
        throw new Error('Exercise math_ch4_test_2 not found in lesson 8045 study context');
      }
      window.askTutorForExercise(t2ChunkIdx, t2ExIdx, 6, 'hint');
      await new Promise((r) => setTimeout(r, 150));
      const msgs4 = document.querySelectorAll('#chatMessages .message.assistant');
      const lastMsg4 = msgs4[msgs4.length - 1];
      const ch4HintBox = lastMsg4 ? lastMsg4.querySelector('.tutor-hint-box') : null;
      const ch4Hint1Matches = Boolean(ch4HintBox && ch4HintBox.textContent.includes(ch4Q6Guidance.hint));
      const ch4NextBtn = lastMsg4 ? lastMsg4.querySelector('.tutor-next-hint-btn') : null;
      const ch4HasNextBtn = Boolean(ch4NextBtn);
      if (ch4NextBtn) ch4NextBtn.click();
      await new Promise((r) => setTimeout(r, 100));
      const ch4Hint2Matches = Boolean(lastMsg4 && lastMsg4.textContent.includes('التلميح الثاني') && lastMsg4.textContent.includes(ch4Q6Guidance.nextHint));

      const ch5BaseMcq53 = window.MATH_EXERCISE_HINTS?.math_ch5_mcq_5_3;
      const ch5Q5Guidance = window.getExerciseGuidance('math', 'math_ch5_mcq_5_3', 5);
      const ch5OverrideDistinct = Boolean(
        ch5BaseMcq53 && ch5Q5Guidance
        && ch5Q5Guidance.hint !== ch5BaseMcq53.hint
        && ch5Q5Guidance.focus.includes('فيثاغورس')
      );

      if (typeof window.openLessonForReview === 'function') {
        await window.openLessonForReview(8, 8055);
      } else {
        throw new Error('openLessonForReview is not available');
      }
      await new Promise((r) => setTimeout(r, 300));
      const ctx5 = window.__currentStudyContext;
      let m53ChunkIdx = -1;
      let m53ExIdx = -1;
      (ctx5?.chunks || []).forEach((ch, ci) => {
        (ch.exercises || []).forEach((ex, ei) => {
          if (ex && ex.id === 'math_ch5_mcq_5_3' && m53ChunkIdx === -1) {
            m53ChunkIdx = ci;
            m53ExIdx = ei;
          }
        });
      });
      if (m53ChunkIdx === -1 || m53ExIdx === -1) {
        throw new Error('Exercise math_ch5_mcq_5_3 not found in lesson 8055 study context');
      }
      window.askTutorForExercise(m53ChunkIdx, m53ExIdx, 5, 'hint');
      await new Promise((r) => setTimeout(r, 150));
      const msgs5 = document.querySelectorAll('#chatMessages .message.assistant');
      const lastMsg5 = msgs5[msgs5.length - 1];
      const ch5HintBox = lastMsg5 ? lastMsg5.querySelector('.tutor-hint-box') : null;
      const ch5Hint1Matches = Boolean(ch5HintBox && ch5HintBox.textContent.includes(ch5Q5Guidance.hint));
      const ch5NextBtn = lastMsg5 ? lastMsg5.querySelector('.tutor-next-hint-btn') : null;
      const ch5HasNextBtn = Boolean(ch5NextBtn);
      if (ch5NextBtn) ch5NextBtn.click();
      await new Promise((r) => setTimeout(r, 100));
      const ch5Hint2Matches = Boolean(lastMsg5 && lastMsg5.textContent.includes('التلميح الثاني') && lastMsg5.textContent.includes(ch5Q5Guidance.nextHint));

      const ch6BaseMcq64 = window.MATH_EXERCISE_HINTS?.math_ch6_mcq_6_4;
      const ch6Q3Guidance = window.getExerciseGuidance('math', 'math_ch6_mcq_6_4', 3);
      const ch6OverrideDistinct = Boolean(
        ch6BaseMcq64 && ch6Q3Guidance
        && ch6Q3Guidance.hint !== ch6BaseMcq64.hint
        && ch6Q3Guidance.focus.includes('عقارب الساعة')
      );

      if (typeof window.openLessonForReview === 'function') {
        await window.openLessonForReview(8, 8065);
      } else {
        throw new Error('openLessonForReview is not available');
      }
      await new Promise((r) => setTimeout(r, 300));
      const ctx6 = window.__currentStudyContext;
      let m64ChunkIdx = -1;
      let m64ExIdx = -1;
      (ctx6?.chunks || []).forEach((ch, ci) => {
        (ch.exercises || []).forEach((ex, ei) => {
          if (ex && ex.id === 'math_ch6_mcq_6_4' && m64ChunkIdx === -1) {
            m64ChunkIdx = ci;
            m64ExIdx = ei;
          }
        });
      });
      if (m64ChunkIdx === -1 || m64ExIdx === -1) {
        throw new Error('Exercise math_ch6_mcq_6_4 not found in lesson 8065 study context');
      }
      window.askTutorForExercise(m64ChunkIdx, m64ExIdx, 3, 'hint');
      await new Promise((r) => setTimeout(r, 150));
      const msgs6 = document.querySelectorAll('#chatMessages .message.assistant');
      const lastMsg6 = msgs6[msgs6.length - 1];
      const ch6HintBox = lastMsg6 ? lastMsg6.querySelector('.tutor-hint-box') : null;
      const ch6Hint1Matches = Boolean(ch6HintBox && ch6HintBox.textContent.includes(ch6Q3Guidance.hint));
      const ch6NextBtn = lastMsg6 ? lastMsg6.querySelector('.tutor-next-hint-btn') : null;
      const ch6HasNextBtn = Boolean(ch6NextBtn);
      if (ch6NextBtn) ch6NextBtn.click();
      await new Promise((r) => setTimeout(r, 100));
      const ch6Hint2Matches = Boolean(lastMsg6 && lastMsg6.textContent.includes('التلميح الثاني') && lastMsg6.textContent.includes(ch6Q3Guidance.nextHint));

      const ch7BaseMcq75 = window.MATH_EXERCISE_HINTS?.math_ch7_mcq_7_5;
      const ch7Q0Guidance = window.getExerciseGuidance('math', 'math_ch7_mcq_7_5', 0);
      const ch7OverrideDistinct = Boolean(
        ch7BaseMcq75 && ch7Q0Guidance
        && ch7Q0Guidance.hint !== ch7BaseMcq75.hint
        && ch7Q0Guidance.focus.includes('دون إرجاع')
      );

      if (typeof window.openLessonForReview === 'function') {
        await window.openLessonForReview(8, 8075);
      } else {
        throw new Error('openLessonForReview is not available');
      }
      await new Promise((r) => setTimeout(r, 300));
      const ctx7 = window.__currentStudyContext;
      let m75ChunkIdx = -1;
      let m75ExIdx = -1;
      (ctx7?.chunks || []).forEach((ch, ci) => {
        (ch.exercises || []).forEach((ex, ei) => {
          if (ex && ex.id === 'math_ch7_mcq_7_5' && m75ChunkIdx === -1) {
            m75ChunkIdx = ci;
            m75ExIdx = ei;
          }
        });
      });
      if (m75ChunkIdx === -1 || m75ExIdx === -1) {
        throw new Error('Exercise math_ch7_mcq_7_5 not found in lesson 8075 study context');
      }
      window.askTutorForExercise(m75ChunkIdx, m75ExIdx, 0, 'hint');
      await new Promise((r) => setTimeout(r, 150));
      const msgs7 = document.querySelectorAll('#chatMessages .message.assistant');
      const lastMsg7 = msgs7[msgs7.length - 1];
      const ch7HintBox = lastMsg7 ? lastMsg7.querySelector('.tutor-hint-box') : null;
      const ch7Hint1Matches = Boolean(ch7HintBox && ch7HintBox.textContent.includes(ch7Q0Guidance.hint));
      const ch7NextBtn = lastMsg7 ? lastMsg7.querySelector('.tutor-next-hint-btn') : null;
      const ch7HasNextBtn = Boolean(ch7NextBtn);
      if (ch7NextBtn) ch7NextBtn.click();
      await new Promise((r) => setTimeout(r, 100));
      const ch7Hint2Matches = Boolean(lastMsg7 && lastMsg7.textContent.includes('التلميح الثاني') && lastMsg7.textContent.includes(ch7Q0Guidance.nextHint));

      // Physics Ch 1–6 (100%) progressive hints, item overrides, and focus note in DOM
      const physicsSamples = [
        { ch: 1, lessonId: 7014, exId: 'phy_ch1_ex2', qIdx: 5 },
        { ch: 2, lessonId: 7023, exId: 'phy_ch2_ex4', qIdx: 1 },
        { ch: 3, lessonId: 7033, exId: 'phy_ch3_ex4', qIdx: 3 },
        { ch: 4, lessonId: 7043, exId: 'phy_ch4_ex4', qIdx: 2 },
        { ch: 5, lessonId: 7053, exId: 'phy_ch5_ex4', qIdx: 1 },
        { ch: 6, lessonId: 7064, exId: 'phy_ch6_ex3', qIdx: 6 }
      ];
      const physicsResults = [];
      for (const sample of physicsSamples) {
        await window.openLessonForReview(7, sample.lessonId);
        await new Promise((r) => setTimeout(r, 300));
        const baseHint = window.PHYSICS_EXERCISE_HINTS?.[sample.exId];
        const qGuidance = window.getExerciseGuidance('physics', sample.exId, sample.qIdx);
        const overrideDistinct = Boolean(
          baseHint && qGuidance
          && qGuidance.hint !== baseHint.hint
          && qGuidance.focus && qGuidance.focus !== baseHint.focus
        );
        const pCtx = window.__currentStudyContext;
        let pChunkIdx = -1;
        let pExIdx = -1;
        (pCtx?.chunks || []).forEach((ch, ci) => {
          (ch.exercises || []).forEach((ex, ei) => {
            if (ex && ex.id === sample.exId && pChunkIdx === -1) {
              pChunkIdx = ci;
              pExIdx = ei;
            }
          });
        });
        if (pChunkIdx === -1 || pExIdx === -1) {
          throw new Error('Exercise ' + sample.exId + ' not found in Physics lesson ' + sample.lessonId);
        }
        const focusEl = document.getElementById('sol_' + sample.exId + '_' + sample.qIdx)?.querySelector('.exercise-focus-note');
        const focusRendered = Boolean(focusEl && qGuidance && focusEl.textContent.includes(qGuidance.focus));
        window.askTutorForExercise(pChunkIdx, pExIdx, sample.qIdx, 'hint');
        await new Promise((r) => setTimeout(r, 150));
        const pMsgs = document.querySelectorAll('#chatMessages .message.assistant');
        const pLastMsg = pMsgs[pMsgs.length - 1];
        const pHintBox = pLastMsg ? pLastMsg.querySelector('.tutor-hint-box') : null;
        const pHint1Matches = Boolean(pHintBox && qGuidance && pHintBox.textContent.includes(qGuidance.hint));
        const pNextBtn = pLastMsg ? pLastMsg.querySelector('.tutor-next-hint-btn') : null;
        const pHasNextBtn = Boolean(pNextBtn);
        if (pNextBtn) pNextBtn.click();
        await new Promise((r) => setTimeout(r, 100));
        const pHint2Matches = Boolean(pLastMsg && qGuidance && pLastMsg.textContent.includes('التلميح الثاني') && pLastMsg.textContent.includes(qGuidance.nextHint));
        physicsResults.push({
          ch: sample.ch,
          exId: sample.exId,
          overrideDistinct,
          focusRendered,
          hint1Matches: pHint1Matches,
          hasNextBtn: pHasNextBtn,
          hint2Matches: pHint2Matches
        });
      }

      // Chemistry Ch 1–6 (100%) progressive hints, item overrides, and focus note in DOM
      const chemistrySamples = [
        { ch: 1, lessonId: 10013, exId: 'chem_rev_chap1_s2', qIdx: 2 },
        { ch: 2, lessonId: 10023, exId: 'chem_rev_chap2_s3_s5', qIdx: 1 },
        { ch: 3, lessonId: 10034, exId: 'chem_rev_chap3_s2', qIdx: 3 },
        { ch: 4, lessonId: 10043, exId: 'chem_rev_chap4_s2', qIdx: 2 },
        { ch: 5, lessonId: 10053, exId: 'chem_rev_chap5_s1', qIdx: 3 },
        { ch: 6, lessonId: 10065, exId: 'chem_rev_chap6_s2', qIdx: 4 }
      ];
      const chemistryResults = [];
      for (const sample of chemistrySamples) {
        await window.openLessonForReview(10, sample.lessonId);
        await new Promise((r) => setTimeout(r, 300));
        const baseHint = window.CHEMISTRY_EXERCISE_HINTS?.[sample.exId];
        const qGuidance = window.getExerciseGuidance('chemistry', sample.exId, sample.qIdx);
        const overrideDistinct = Boolean(
          baseHint && qGuidance
          && qGuidance.hint !== baseHint.hint
          && qGuidance.focus && qGuidance.focus !== baseHint.focus
        );
        const cCtx = window.__currentStudyContext;
        let cChunkIdx = -1;
        let cExIdx = -1;
        (cCtx?.chunks || []).forEach((ch, ci) => {
          (ch.exercises || []).forEach((ex, ei) => {
            if (ex && ex.id === sample.exId && cChunkIdx === -1) {
              cChunkIdx = ci;
              cExIdx = ei;
            }
          });
        });
        if (cChunkIdx === -1 || cExIdx === -1) {
          throw new Error('Exercise ' + sample.exId + ' not found in Chemistry lesson ' + sample.lessonId);
        }
        const focusEl = document.getElementById('sol_' + sample.exId + '_' + sample.qIdx)?.querySelector('.exercise-focus-note');
        const focusRendered = Boolean(focusEl && qGuidance && focusEl.textContent.includes(qGuidance.focus));
        window.askTutorForExercise(cChunkIdx, cExIdx, sample.qIdx, 'hint');
        await new Promise((r) => setTimeout(r, 150));
        const cMsgs = document.querySelectorAll('#chatMessages .message.assistant');
        const cLastMsg = cMsgs[cMsgs.length - 1];
        const cHintBox = cLastMsg ? cLastMsg.querySelector('.tutor-hint-box') : null;
        const cHint1Matches = Boolean(cHintBox && qGuidance && cHintBox.textContent.includes(qGuidance.hint));
        const cNextBtn = cLastMsg ? cLastMsg.querySelector('.tutor-next-hint-btn') : null;
        const cHasNextBtn = Boolean(cNextBtn);
        if (cNextBtn) cNextBtn.click();
        await new Promise((r) => setTimeout(r, 100));
        const cHint2Matches = Boolean(cLastMsg && qGuidance && cLastMsg.textContent.includes('التلميح الثاني') && cLastMsg.textContent.includes(qGuidance.nextHint));
        chemistryResults.push({
          ch: sample.ch,
          exId: sample.exId,
          overrideDistinct,
          focusRendered,
          hint1Matches: cHint1Matches,
          hasNextBtn: cHasNextBtn,
          hint2Matches: cHint2Matches
        });
      }

      // Biology Ch 1–7 (100%) progressive hints, item overrides, and focus note in DOM
      const biologySamples = [
        { ch: 1, lessonId: 11013, exId: 'bio_ch1_rev_s2', qIdx: 2 },
        { ch: 2, lessonId: 11023, exId: 'bio_ch2_rev_s2', qIdx: 1 },
        { ch: 3, lessonId: 11033, exId: 'bio_ch3_rev_s2', qIdx: 2 },
        { ch: 4, lessonId: 11043, exId: 'bio_ch4_rev_s2', qIdx: 2 },
        { ch: 5, lessonId: 11053, exId: 'bio_ch5_rev_s2', qIdx: 2 },
        { ch: 6, lessonId: 11063, exId: 'bio_ch6_rev_s2', qIdx: 1 },
        { ch: 7, lessonId: 11073, exId: 'bio_ch7_rev_s3', qIdx: 1 }
      ];
      const biologyResults = [];
      for (const sample of biologySamples) {
        await window.openLessonForReview(11, sample.lessonId);
        await new Promise((r) => setTimeout(r, 300));
        const baseHint = window.BIOLOGY_EXERCISE_HINTS?.[sample.exId];
        const qGuidance = window.getExerciseGuidance('biology', sample.exId, sample.qIdx);
        const overrideDistinct = Boolean(
          baseHint && qGuidance
          && qGuidance.hint !== baseHint.hint
          && qGuidance.focus && qGuidance.focus !== baseHint.focus
        );
        const bCtx = window.__currentStudyContext;
        let bChunkIdx = -1;
        let bExIdx = -1;
        (bCtx?.chunks || []).forEach((ch, ci) => {
          (ch.exercises || []).forEach((ex, ei) => {
            if (ex && ex.id === sample.exId && bChunkIdx === -1) {
              bChunkIdx = ci;
              bExIdx = ei;
            }
          });
        });
        if (bChunkIdx === -1 || bExIdx === -1) {
          throw new Error('Exercise ' + sample.exId + ' not found in Biology lesson ' + sample.lessonId);
        }
        const focusEl = document.getElementById('sol_' + sample.exId + '_' + sample.qIdx)?.querySelector('.exercise-focus-note');
        const focusRendered = Boolean(focusEl && qGuidance && focusEl.textContent.includes(qGuidance.focus));
        window.askTutorForExercise(bChunkIdx, bExIdx, sample.qIdx, 'hint');
        await new Promise((r) => setTimeout(r, 150));
        const bMsgs = document.querySelectorAll('#chatMessages .message.assistant');
        const bLastMsg = bMsgs[bMsgs.length - 1];
        const bHintBox = bLastMsg ? bLastMsg.querySelector('.tutor-hint-box') : null;
        const bHint1Matches = Boolean(bHintBox && qGuidance && bHintBox.textContent.includes(qGuidance.hint));
        const bNextBtn = bLastMsg ? bLastMsg.querySelector('.tutor-next-hint-btn') : null;
        const bHasNextBtn = Boolean(bNextBtn);
        if (bNextBtn) bNextBtn.click();
        await new Promise((r) => setTimeout(r, 100));
        const bHint2Matches = Boolean(bLastMsg && qGuidance && bLastMsg.textContent.includes('التلميح الثاني') && bLastMsg.textContent.includes(qGuidance.nextHint));
        biologyResults.push({
          ch: sample.ch,
          exId: sample.exId,
          overrideDistinct,
          focusRendered,
          hint1Matches: bHint1Matches,
          hasNextBtn: bHasNextBtn,
          hint2Matches: bHint2Matches
        });
      }

      // Social Studies Ch 1–6 (100%) progressive hints, item overrides, and focus note in DOM
      const socialSamples = [
        { ch: 1, lessonId: 9019, exId: 'soc_ch1_ex5_10', qIdx: 1 },
        { ch: 2, lessonId: 9027, exId: 'soc_ch2_ex8_17', qIdx: 1 },
        { ch: 3, lessonId: 9035, exId: 'soc_ch3_ex6', qIdx: 1 },
        { ch: 4, lessonId: 9044, exId: 'soc_ch4_ex6', qIdx: 1 },
        { ch: 5, lessonId: 9057, exId: 'soc_ch5_s5', qIdx: 1 },
        { ch: 6, lessonId: 9067, exId: 'soc_ch6_s9', qIdx: 1 }
      ];
      const socialResults = [];
      for (const sample of socialSamples) {
        await window.openLessonForReview(9, sample.lessonId);
        await new Promise((r) => setTimeout(r, 300));
        const baseHint = window.SOCIAL_EXERCISE_HINTS?.[sample.exId];
        const qGuidance = window.getExerciseGuidance('social', sample.exId, sample.qIdx);
        const overrideDistinct = Boolean(
          baseHint && qGuidance
          && qGuidance.hint !== baseHint.hint
          && qGuidance.focus && qGuidance.focus !== baseHint.focus
        );
        const sCtx = window.__currentStudyContext;
        let sChunkIdx = -1;
        let sExIdx = -1;
        (sCtx?.chunks || []).forEach((ch, ci) => {
          (ch.exercises || []).forEach((ex, ei) => {
            if (ex && ex.id === sample.exId && sChunkIdx === -1) {
              sChunkIdx = ci;
              sExIdx = ei;
            }
          });
        });
        if (sChunkIdx === -1 || sExIdx === -1) {
          throw new Error('Exercise ' + sample.exId + ' not found in Social Studies lesson ' + sample.lessonId);
        }
        const focusEl = document.getElementById('sol_' + sample.exId + '_' + sample.qIdx)?.querySelector('.exercise-focus-note');
        const focusRendered = Boolean(focusEl && qGuidance && focusEl.textContent.includes(qGuidance.focus));
        window.askTutorForExercise(sChunkIdx, sExIdx, sample.qIdx, 'hint');
        await new Promise((r) => setTimeout(r, 150));
        const sMsgs = document.querySelectorAll('#chatMessages .message.assistant');
        const sLastMsg = sMsgs[sMsgs.length - 1];
        const sHintBox = sLastMsg ? sLastMsg.querySelector('.tutor-hint-box') : null;
        const sHint1Matches = Boolean(sHintBox && qGuidance && sHintBox.textContent.includes(qGuidance.hint));
        const sNextBtn = sLastMsg ? sLastMsg.querySelector('.tutor-next-hint-btn') : null;
        const sHasNextBtn = Boolean(sNextBtn);
        if (sNextBtn) sNextBtn.click();
        await new Promise((r) => setTimeout(r, 100));
        const sHint2Matches = Boolean(sLastMsg && qGuidance && sLastMsg.textContent.includes('التلميح الثاني') && sLastMsg.textContent.includes(qGuidance.nextHint));
        socialResults.push({
          ch: sample.ch,
          exId: sample.exId,
          overrideDistinct,
          focusRendered,
          hint1Matches: sHint1Matches,
          hasNextBtn: sHasNextBtn,
          hint2Matches: sHint2Matches
        });
      }

      // Islamic Studies Units 600–605 (100%) progressive hints, item overrides, and focus note in DOM
      const islamicSamples = [
        { unit: 600, lessonId: 6001, exId: 'is_u0_ex2', qIdx: 1 },
        { unit: 601, lessonId: 6011, exId: 'is_u1_l1_disc', qIdx: 1 },
        { unit: 602, lessonId: 6021, exId: 'is_u2_l1_disc', qIdx: 1 },
        { unit: 603, lessonId: 6031, exId: 'is_u3_l1_disc', qIdx: 1 },
        { unit: 604, lessonId: 6041, exId: 'is_u4_l1_disc', qIdx: 1 },
        { unit: 605, lessonId: 6051, exId: 'is_u5_l1_disc', qIdx: 1 }
      ];
      const islamicResults = [];
      for (const sample of islamicSamples) {
        await window.openLessonForReview(6, sample.lessonId);
        await new Promise((r) => setTimeout(r, 300));
        const baseHint = window.ISLAMIC_EXERCISE_HINTS?.[sample.exId];
        const qGuidance = window.getExerciseGuidance('islamic', sample.exId, sample.qIdx);
        const overrideDistinct = Boolean(
          baseHint && qGuidance
          && qGuidance.hint !== baseHint.hint
          && qGuidance.focus && qGuidance.focus !== baseHint.focus
        );
        const iCtx = window.__currentStudyContext;
        let iChunkIdx = -1;
        let iExIdx = -1;
        (iCtx?.chunks || []).forEach((ch, ci) => {
          (ch.exercises || []).forEach((ex, ei) => {
            if (ex && ex.id === sample.exId && iChunkIdx === -1) {
              iChunkIdx = ci;
              iExIdx = ei;
            }
          });
        });
        if (iChunkIdx === -1 || iExIdx === -1) {
          throw new Error('Exercise ' + sample.exId + ' not found in Islamic Studies lesson ' + sample.lessonId);
        }
        const focusEl = document.getElementById('sol_' + sample.exId + '_' + sample.qIdx)?.querySelector('.exercise-focus-note');
        const focusRendered = Boolean(focusEl && qGuidance && focusEl.textContent.includes(qGuidance.focus));
        window.askTutorForExercise(iChunkIdx, iExIdx, sample.qIdx, 'hint');
        await new Promise((r) => setTimeout(r, 150));
        const iMsgs = document.querySelectorAll('#chatMessages .message.assistant');
        const iLastMsg = iMsgs[iMsgs.length - 1];
        const iHintBox = iLastMsg ? iLastMsg.querySelector('.tutor-hint-box') : null;
        const iHint1Matches = Boolean(iHintBox && qGuidance && iHintBox.textContent.includes(qGuidance.hint));
        const iNextBtn = iLastMsg ? iLastMsg.querySelector('.tutor-next-hint-btn') : null;
        const iHasNextBtn = Boolean(iNextBtn);
        if (iNextBtn) iNextBtn.click();
        await new Promise((r) => setTimeout(r, 100));
        const iHint2Matches = Boolean(iLastMsg && qGuidance && iLastMsg.textContent.includes('التلميح الثاني') && iLastMsg.textContent.includes(qGuidance.nextHint));
        islamicResults.push({
          unit: sample.unit,
          exId: sample.exId,
          overrideDistinct,
          focusRendered,
          hint1Matches: iHint1Matches,
          hasNextBtn: iHasNextBtn,
          hint2Matches: iHint2Matches
        });
      }

      // Arabic Part 1 Units 401–409 (100%) progressive hints, item overrides, and focus note in DOM
      const arabicP1Samples = [
        { unit: 401, lessonId: 4013, exId: 'ar_p1_u1_p15_ex1', qIdx: 1 },
        { unit: 402, lessonId: 4023, exId: 'ar_p1_u2_p29_ex1', qIdx: 1 },
        { unit: 403, lessonId: 4033, exId: 'ar_p1_u3_p42_ex1', qIdx: 1 },
        { unit: 404, lessonId: 4043, exId: 'ar_p1_u4_p58_ex1', qIdx: 1 },
        { unit: 405, lessonId: 4053, exId: 'ar_p1_u5_p72_ex1', qIdx: 1 },
        { unit: 406, lessonId: 4063, exId: 'ar_p1_u6_p87_ex1', qIdx: 1 },
        { unit: 407, lessonId: 4073, exId: 'ar_p1_u7_p100_ex1', qIdx: 1 },
        { unit: 408, lessonId: 4083, exId: 'ar_p1_u8_p113_ex1', qIdx: 1 },
        { unit: 409, lessonId: 4093, exId: 'ar_p1_u9_p127_ex1', qIdx: 1 }
      ];
      const arabicP1Results = [];
      for (const sample of arabicP1Samples) {
        await window.openLessonForReview(4, sample.lessonId);
        await new Promise((r) => setTimeout(r, 300));
        const baseHint = window.ARABIC_EXERCISE_HINTS?.[sample.exId];
        const qGuidance = window.getExerciseGuidance('arabic_p1', sample.exId, sample.qIdx);
        const overrideDistinct = Boolean(
          baseHint && qGuidance
          && qGuidance.hint !== baseHint.hint
          && qGuidance.focus && qGuidance.focus !== baseHint.focus
        );
        const aCtx = window.__currentStudyContext;
        let aChunkIdx = -1;
        let aExIdx = -1;
        (aCtx?.chunks || []).forEach((ch, ci) => {
          (ch.exercises || []).forEach((ex, ei) => {
            if (ex && ex.id === sample.exId && aChunkIdx === -1) {
              aChunkIdx = ci;
              aExIdx = ei;
            }
          });
        });
        if (aChunkIdx === -1 || aExIdx === -1) {
          throw new Error('Exercise ' + sample.exId + ' not found in Arabic P1 lesson ' + sample.lessonId);
        }
        const focusEl = document.getElementById('sol_' + sample.exId + '_' + sample.qIdx)?.querySelector('.exercise-focus-note');
        const focusRendered = Boolean(focusEl && qGuidance && focusEl.textContent.includes(qGuidance.focus));
        window.askTutorForExercise(aChunkIdx, aExIdx, sample.qIdx, 'hint');
        await new Promise((r) => setTimeout(r, 150));
        const aMsgs = document.querySelectorAll('#chatMessages .message.assistant');
        const aLastMsg = aMsgs[aMsgs.length - 1];
        const aHintBox = aLastMsg ? aLastMsg.querySelector('.tutor-hint-box') : null;
        const aHint1Matches = Boolean(aHintBox && qGuidance && aHintBox.textContent.includes(qGuidance.hint));
        const aNextBtn = aLastMsg ? aLastMsg.querySelector('.tutor-next-hint-btn') : null;
        const aHasNextBtn = Boolean(aNextBtn);
        if (aNextBtn) aNextBtn.click();
        await new Promise((r) => setTimeout(r, 100));
        const aHint2Matches = Boolean(aLastMsg && qGuidance && aLastMsg.textContent.includes('التلميح الثاني') && aLastMsg.textContent.includes(qGuidance.nextHint));
        arabicP1Results.push({
          unit: sample.unit,
          exId: sample.exId,
          overrideDistinct,
          focusRendered,
          hint1Matches: aHint1Matches,
          hasNextBtn: aHasNextBtn,
          hint2Matches: aHint2Matches
        });
      }

      // Arabic Part 2 Units 501–509 (100%) progressive hints, item overrides, and focus note in DOM
      const arabicP2Samples = [
        { unit: 501, lessonId: 5013, exId: 'ar_p2_u1_p12_ex1', qIdx: 1 },
        { unit: 502, lessonId: 5023, exId: 'ar_p2_u2_p27_ex1', qIdx: 1 },
        { unit: 503, lessonId: 5033, exId: 'ar_p2_u3_p42_ex1', qIdx: 1 },
        { unit: 504, lessonId: 5043, exId: 'ar_p2_u4_p57_ex4', qIdx: 1 },
        { unit: 505, lessonId: 5053, exId: 'ar_p2_u5_p70_ex3', qIdx: 1 },
        { unit: 506, lessonId: 5064, exId: 'ar_p2_u6_p92_ex2', qIdx: 1 },
        { unit: 507, lessonId: 5074, exId: 'ar_p2_u7_p105_ex2', qIdx: 1 },
        { unit: 508, lessonId: 5084, exId: 'ar_p2_u8_p120_ex2', qIdx: 1 },
        { unit: 509, lessonId: 5094, exId: 'ar_p2_u9_p132_ex2', qIdx: 1 }
      ];
      const arabicP2Results = [];
      for (const sample of arabicP2Samples) {
        await window.openLessonForReview(5, sample.lessonId);
        await new Promise((r) => setTimeout(r, 300));
        const baseHint = window.ARABIC_EXERCISE_HINTS?.[sample.exId];
        const qGuidance = window.getExerciseGuidance('arabic_p2', sample.exId, sample.qIdx);
        const overrideDistinct = Boolean(
          baseHint && qGuidance
          && qGuidance.hint !== baseHint.hint
          && qGuidance.focus && qGuidance.focus !== baseHint.focus
        );
        const aCtx = window.__currentStudyContext;
        let aChunkIdx = -1;
        let aExIdx = -1;
        (aCtx?.chunks || []).forEach((ch, ci) => {
          (ch.exercises || []).forEach((ex, ei) => {
            if (ex && ex.id === sample.exId && aChunkIdx === -1) {
              aChunkIdx = ci;
              aExIdx = ei;
            }
          });
        });
        if (aChunkIdx === -1 || aExIdx === -1) {
          throw new Error('Exercise ' + sample.exId + ' not found in Arabic P2 lesson ' + sample.lessonId);
        }
        const focusEl = document.getElementById('sol_' + sample.exId + '_' + sample.qIdx)?.querySelector('.exercise-focus-note');
        const focusRendered = Boolean(focusEl && qGuidance && focusEl.textContent.includes(qGuidance.focus));
        window.askTutorForExercise(aChunkIdx, aExIdx, sample.qIdx, 'hint');
        await new Promise((r) => setTimeout(r, 150));
        const aMsgs = document.querySelectorAll('#chatMessages .message.assistant');
        const aLastMsg = aMsgs[aMsgs.length - 1];
        const aHintBox = aLastMsg ? aLastMsg.querySelector('.tutor-hint-box') : null;
        const aHint1Matches = Boolean(aHintBox && qGuidance && aHintBox.textContent.includes(qGuidance.hint));
        const aNextBtn = aLastMsg ? aLastMsg.querySelector('.tutor-next-hint-btn') : null;
        const aHasNextBtn = Boolean(aNextBtn);
        if (aNextBtn) aNextBtn.click();
        await new Promise((r) => setTimeout(r, 100));
        const aHint2Matches = Boolean(aLastMsg && qGuidance && aLastMsg.textContent.includes('التلميح الثاني') && aLastMsg.textContent.includes(qGuidance.nextHint));
        arabicP2Results.push({
          unit: sample.unit,
          exId: sample.exId,
          overrideDistinct,
          focusRendered,
          hint1Matches: aHint1Matches,
          hasNextBtn: aHasNextBtn,
          hint2Matches: aHint2Matches
        });
      }

      // SRS Flashcards -> DailyPlanManager
      const now = Date.now();
      window.FlashcardsEngine.importState({
        srs: {
          fc_native_8_test1: { r: 1, i: 1, e: 2.5, l: 0, d: now - 60000, lr: now - 86400000, s: 'review', c: 8 },
          fc_native_8_test2: { r: 1, i: 1, e: 2.5, l: 0, d: now - 120000, lr: now - 86400000, s: 'review', c: 8 }
        }
      });
      window.DailyPlanManager.render();
      const snapBefore = window.DailyPlanManager.getSnapshot();
      const srsTask = (snapBefore.selected || []).find((t) => t.kind === 'srs_flashcards' && Number(t.currId) === 8);
      const dueBtn = document.querySelector('[data-dp-action="flashcards_due"][data-curr-id="8"]');
      const cardEl = srsTask ? document.querySelector(\`[data-task-key="\${srsTask.taskKey}"]\`) : null;
      const studyBtnHidden = Boolean(cardEl && !cardEl.querySelector('[data-dp-action="study"]'));

      window.DailyPlanManager.onFlashcardsReviewed({
        currId: 8,
        remainingDue: 0,
        reviewedInSession: 2,
        sessionCompleted: true
      });
      const snapAfter = window.DailyPlanManager.getSnapshot();
      const completedSrs = (snapAfter.completedEntries || []).find(
        (c) => srsTask && c.taskKey === srsTask.taskKey && c.source === 'flashcards'
      );

      return {
        hint1Matches,
        hasNextBtn,
        hint2Matches,
        ch2OverrideDistinct,
        ch2Hint1Matches,
        ch2HasNextBtn,
        ch2Hint2Matches,
        ch3OverrideDistinct,
        ch3Hint1Matches,
        ch3HasNextBtn,
        ch3Hint2Matches,
        ch4OverrideDistinct,
        ch4Hint1Matches,
        ch4HasNextBtn,
        ch4Hint2Matches,
        ch5OverrideDistinct,
        ch5Hint1Matches,
        ch5HasNextBtn,
        ch5Hint2Matches,
        ch6OverrideDistinct,
        ch6Hint1Matches,
        ch6HasNextBtn,
        ch6Hint2Matches,
        ch7OverrideDistinct,
        ch7Hint1Matches,
        ch7HasNextBtn,
        ch7Hint2Matches,
        physicsResults,
        chemistryResults,
        biologyResults,
        socialResults,
        islamicResults,
        arabicP1Results,
        arabicP2Results,
        srsTaskFound: Boolean(srsTask),
        dueCount: srsTask ? srsTask.dueCount : 0,
        dueBtnFound: Boolean(dueBtn),
        studyBtnHidden,
        completedSrsFound: Boolean(completedSrs)
      };
    })()`);

    assert(groupD.hint1Matches && groupD.hasNextBtn && groupD.hint2Matches, `Math Ch 1 progressive hints check failed: ${JSON.stringify(groupD)}`);
    assert(groupD.ch2OverrideDistinct && groupD.ch2Hint1Matches && groupD.ch2HasNextBtn && groupD.ch2Hint2Matches, `Math Ch 2 progressive hints & item override check failed: ${JSON.stringify(groupD)}`);
    assert(groupD.ch3OverrideDistinct && groupD.ch3Hint1Matches && groupD.ch3HasNextBtn && groupD.ch3Hint2Matches, `Math Ch 3 progressive hints & item override check failed: ${JSON.stringify(groupD)}`);
    assert(groupD.ch4OverrideDistinct && groupD.ch4Hint1Matches && groupD.ch4HasNextBtn && groupD.ch4Hint2Matches, `Math Ch 4 progressive hints & item override check failed: ${JSON.stringify(groupD)}`);
    assert(groupD.ch5OverrideDistinct && groupD.ch5Hint1Matches && groupD.ch5HasNextBtn && groupD.ch5Hint2Matches, `Math Ch 5 progressive hints & item override check failed: ${JSON.stringify(groupD)}`);
    assert(groupD.ch6OverrideDistinct && groupD.ch6Hint1Matches && groupD.ch6HasNextBtn && groupD.ch6Hint2Matches, `Math Ch 6 progressive hints & item override check failed: ${JSON.stringify(groupD)}`);
    assert(groupD.ch7OverrideDistinct && groupD.ch7Hint1Matches && groupD.ch7HasNextBtn && groupD.ch7Hint2Matches, `Math Ch 7 progressive hints & item override check failed: ${JSON.stringify(groupD)}`);
    assert(Array.isArray(groupD.physicsResults) && groupD.physicsResults.length === 6 && groupD.physicsResults.every((r) => r.overrideDistinct && r.focusRendered && r.hint1Matches && r.hasNextBtn && r.hint2Matches), `Physics Ch 1–6 progressive hints/overrides/focus check failed: ${JSON.stringify(groupD.physicsResults)}`);
    assert(Array.isArray(groupD.chemistryResults) && groupD.chemistryResults.length === 6 && groupD.chemistryResults.every((r) => r.overrideDistinct && r.focusRendered && r.hint1Matches && r.hasNextBtn && r.hint2Matches), `Chemistry Ch 1–6 progressive hints/overrides/focus check failed: ${JSON.stringify(groupD.chemistryResults)}`);
    assert(Array.isArray(groupD.biologyResults) && groupD.biologyResults.length === 7 && groupD.biologyResults.every((r) => r.overrideDistinct && r.focusRendered && r.hint1Matches && r.hasNextBtn && r.hint2Matches), `Biology Ch 1–7 progressive hints/overrides/focus check failed: ${JSON.stringify(groupD.biologyResults)}`);
    assert(Array.isArray(groupD.socialResults) && groupD.socialResults.length === 6 && groupD.socialResults.every((r) => r.overrideDistinct && r.focusRendered && r.hint1Matches && r.hasNextBtn && r.hint2Matches), `Social Ch 1–6 progressive hints/overrides/focus check failed: ${JSON.stringify(groupD.socialResults)}`);
    assert(Array.isArray(groupD.islamicResults) && groupD.islamicResults.length === 6 && groupD.islamicResults.every((r) => r.overrideDistinct && r.focusRendered && r.hint1Matches && r.hasNextBtn && r.hint2Matches), `Islamic Units 600–605 progressive hints/overrides/focus check failed: ${JSON.stringify(groupD.islamicResults)}`);
    assert(Array.isArray(groupD.arabicP1Results) && groupD.arabicP1Results.length === 9 && groupD.arabicP1Results.every((r) => r.overrideDistinct && r.focusRendered && r.hint1Matches && r.hasNextBtn && r.hint2Matches), `Arabic P1 Units 401–409 progressive hints/overrides/focus check failed: ${JSON.stringify(groupD.arabicP1Results)}`);
    assert(Array.isArray(groupD.arabicP2Results) && groupD.arabicP2Results.length === 9 && groupD.arabicP2Results.every((r) => r.overrideDistinct && r.focusRendered && r.hint1Matches && r.hasNextBtn && r.hint2Matches), `Arabic P2 Units 501–509 progressive hints/overrides/focus check failed: ${JSON.stringify(groupD.arabicP2Results)}`);
    assert(groupD.srsTaskFound && groupD.dueCount === 2 && groupD.dueBtnFound && groupD.studyBtnHidden, `DailyPlan SRS task check failed: ${JSON.stringify(groupD)}`);
    assert(groupD.completedSrsFound, `DailyPlan SRS completion check failed: ${JSON.stringify(groupD)}`);
    console.log('✓ Group D (v7.8.45: Math Ch 1–7, Physics Ch 1–6, Chemistry Ch 1–6, Biology Ch 1–7, Social Ch 1–6, Islamic Units 600–605 & Arabic P1 & P2 Units 401–409 & 501–509 (100%) progressive hints/overrides/focus & SRS DailyPlan integration) passed');

    // Group E: Phase 10 — Multi-grade switching (g8 <-> g5), isolation & offline cache availability
    const groupE = await evaluate(`(async () => {
      window.ReportManager.recordLessonVisit(3, 261);
      window.ReportManager.recordQuizResult({ currId: 3, chapterId: 190, subjectName: 'English', title: 'Smoke G8 Quiz', score: 9, total: 10, pct: 90, wrongCount: 1, skippedCount: 0 });
      const switchedToG5 = window.setActiveGrade('g5', { view: 'study' });
      const g5Loaded = await window.CurriculumLoader.ensureCurriculumLoaded(501, { includeDiagrams: true });
      const g5MathLoaded = await window.CurriculumLoader.ensureCurriculumLoaded(502, { includeDiagrams: true });
      const g5EnLoaded = await window.CurriculumLoader.ensureCurriculumLoaded(503, { includeDiagrams: true });
      const g5AgLoaded = await window.CurriculumLoader.ensureCurriculumLoaded(504, { includeDiagrams: true });
      const g5ReadLoaded = await window.CurriculumLoader.ensureCurriculumLoaded(505, { includeDiagrams: true });
      const g5IslLoaded = await window.CurriculumLoader.ensureCurriculumLoaded(506, { includeDiagrams: true });
      const g5SocLoaded = await window.CurriculumLoader.ensureCurriculumLoaded(507, { includeDiagrams: true });
      await new Promise((r) => setTimeout(r, 150));
      const g5HasData = Array.isArray(window.G5_SCIENCE_CURRICULUM) && window.G5_SCIENCE_CURRICULUM.length === 11;
      const g5HasDiagrams = Array.isArray(window.G5_SCIENCE_DIAGRAMS) && window.G5_SCIENCE_DIAGRAMS.length === 16;
      const g5MathHasData = Array.isArray(window.G5_MATH_CURRICULUM) && window.G5_MATH_CURRICULUM.length === 11;
      const g5MathHasDiagrams = Array.isArray(window.G5_MATH_DIAGRAMS) && window.G5_MATH_DIAGRAMS.length === 27;
      const g5EnHasData = Array.isArray(window.G5_ENGLISH_CURRICULUM) && window.G5_ENGLISH_CURRICULUM.length === 10;
      const g5EnHasDiagrams = Array.isArray(window.G5_ENGLISH_DIAGRAMS) && window.G5_ENGLISH_DIAGRAMS.length === 18;
      const g5AgHasData = Array.isArray(window.G5_ARABIC_GRAMMAR_CURRICULUM) && window.G5_ARABIC_GRAMMAR_CURRICULUM.length === 12;
      const g5AgHasDiagrams = Array.isArray(window.G5_ARABIC_GRAMMAR_DIAGRAMS) && window.G5_ARABIC_GRAMMAR_DIAGRAMS.length === 27;
      const g5ReadHasData = Array.isArray(window.G5_ARABIC_READING_CURRICULUM) && window.G5_ARABIC_READING_CURRICULUM.length === 8;
      const g5ReadHasDiagrams = Array.isArray(window.G5_ARABIC_READING_DIAGRAMS) && window.G5_ARABIC_READING_DIAGRAMS.length === 37;
      const g5IslHasData = Array.isArray(window.G5_ISLAMIC_CURRICULUM) && window.G5_ISLAMIC_CURRICULUM.length === 6;
      const g5IslHasDiagrams = Array.isArray(window.G5_ISLAMIC_DIAGRAMS) && window.G5_ISLAMIC_DIAGRAMS.length === 30;
      const g5SocHasData = Array.isArray(window.G5_SOCIAL_CURRICULUM) && window.G5_SOCIAL_CURRICULUM.length === 8;
      const g5SocHasDiagrams = Array.isArray(window.G5_SOCIAL_DIAGRAMS) && window.G5_SOCIAL_DIAGRAMS.length === 35;
      const g5Reg = window.SubjectRegistry ? window.SubjectRegistry.getById(501) : null;
      const g5MathReg = window.SubjectRegistry ? window.SubjectRegistry.getById(502) : null;
      const g5EnReg = window.SubjectRegistry ? window.SubjectRegistry.getById(503) : null;
      const g5AgReg = window.SubjectRegistry ? window.SubjectRegistry.getById(504) : null;
      const g5ReadReg = window.SubjectRegistry ? window.SubjectRegistry.getById(505) : null;
      const g5ReadOk = Boolean(g5ReadReg && g5ReadReg.hasScannedPages === true && g5ReadReg.isArabic === false && g5ReadReg.isEnglish === false);
      const g5IslReg = window.SubjectRegistry ? window.SubjectRegistry.getById(506) : null;
      const g5IslOk = Boolean(g5IslReg && g5IslReg.hasScannedPages === true && g5IslReg.isArabic === false && g5IslReg.isEnglish === false);
      const g5SocReg = window.SubjectRegistry ? window.SubjectRegistry.getById(507) : null;
      const g5SocOk = Boolean(g5SocReg && g5SocReg.hasScannedPages === true && g5SocReg.isArabic === false && g5SocReg.isEnglish === false);
      const g5ScannedOk = Boolean(g5Reg && g5Reg.hasScannedPages === true);
      const g5MathDualOk = Boolean(g5MathReg && g5MathReg.hasScannedPages === true && typeof window.hasActivityBookCurriculum === 'function' && window.hasActivityBookCurriculum(502));
      const g5EnDualOk = Boolean(g5EnReg && g5EnReg.hasScannedPages === true && g5EnReg.isEnglish === true && typeof window.hasActivityBookCurriculum === 'function' && window.hasActivityBookCurriculum(503) && typeof window.isEnglishCurriculum === 'function' && window.isEnglishCurriculum(503));
      const g5AgOk = Boolean(g5AgReg && g5AgReg.hasScannedPages === true && g5AgReg.isArabic === false && g5AgReg.isEnglish === false);
      const g5PageResp = await fetch('./book_images/g5/science/page_1.webp');
      const g5PageHttpOk = g5PageResp.ok;
      const g5MathSbResp = await fetch('./book_images/g5/math/page_1.webp');
      const g5MathAbResp = await fetch('./book_images/g5/math_activity/page_6.webp');
      const g5MathPagesHttpOk = g5MathSbResp.ok && g5MathAbResp.ok;
      const g5EnSbResp = await fetch('./book_images/g5/english/page_6.webp');
      const g5EnAbResp = await fetch('./book_images/g5/english_activity/page_4.webp');
      const g5EnPagesHttpOk = g5EnSbResp.ok && g5EnAbResp.ok;
      const g5AgResp = await fetch('./book_images/g5/arabic_grammar/page_4.webp');
      const g5AgPageHttpOk = g5AgResp.ok;
      const g5ReadResp = await fetch('./book_images/g5/arabic_reading/page_5.webp');
      const g5ReadPageHttpOk = g5ReadResp.ok;
      const g5IslResp = await fetch('./book_images/g5/islamic/page_4.webp');
      const g5IslPageHttpOk = g5IslResp.ok;
      const g5SocResp = await fetch('./book_images/g5/social/page_4.webp');
      const g5SocPageHttpOk = g5SocResp.ok;
      // v8.3.1: Verify GlobalSearch grade isolation & G5 Math Pretest page 79
      window.GlobalSearch.openModal('');
      const g5SearchOptVals = [...document.querySelectorAll('#globalSearchSubjectSelect option')].map(o => o.value);
      const g5SearchIsolatedOpts = g5SearchOptVals.length === 8 && g5SearchOptVals.every(v => v === 'all' || Number(v) >= 500);
      window.GlobalSearch.setSubjectFilter('502');
      window.GlobalSearch.applyQuery('79');
      await new Promise((r) => setTimeout(r, 120));
      const g5Search79Text = (document.getElementById('globalSearchResults') && document.getElementById('globalSearchResults').innerText) || '';
      const g5Search79HasPretest = g5Search79Text.includes('الاختبار القبلي للفصل 5');
      window.GlobalSearch.setSubjectFilter('all');
      window.GlobalSearch.applyQuery('قوانين نيوتن');
      await new Promise((r) => setTimeout(r, 120));
      const g5SearchNewtonText = (document.getElementById('globalSearchResults') && document.getElementById('globalSearchResults').innerText) || '';
      const g5SearchBlocksG8 = g5SearchNewtonText.includes('لم يُعثر على نتائج');
      window.GlobalSearch.closeModal();
      const g5CurrId = window.appData.currentCurriculumId;
      window.ReportManager.recordLessonVisit(501, 50111);
      window.ReportManager.recordQuizResult({ currId: 501, chapterId: 50101, subjectName: 'العلوم', title: 'Smoke G5 Quiz', score: 11, total: 12, pct: 92, wrongCount: 1, skippedCount: 0 });
      const g5Snap = window.ReportManager.buildGuardianWeeklySnapshot({ gradeId: 'g5' });
      const g8Snap = window.ReportManager.buildGuardianWeeklySnapshot({ gradeId: 'g8' });
      const switchedBackToG8 = window.setActiveGrade('g8');
      const g8CurrAfter = window.appData.currentCurriculumId;
      const g5Quiz = window.ReportManager.getProgressData().quizHistory.find((q) => q.title === 'Smoke G5 Quiz');
      const g8Quiz = window.ReportManager.getProgressData().quizHistory.find((q) => q.title === 'Smoke G8 Quiz');
      const swKeys = await caches.keys();
      let g5AssetsCached = { cover: false, data: false, diagrams: false, mathCover: false, mathData: false, mathDiagrams: false, enCover: false, enData: false, enDiagrams: false, agCover: false, agData: false, agDiagrams: false, readCover: false, readData: false, readDiagrams: false, islCover: false, islData: false, islDiagrams: false, socCover: false, socData: false, socDiagrams: false };
      for (const k of swKeys) {
        const c = await caches.open(k);
        if (await c.match('./icons/g5-science-cover.svg', { ignoreSearch: true })) g5AssetsCached.cover = true;
        if (await c.match('./curriculum_data_g5_science.js', { ignoreSearch: true })) g5AssetsCached.data = true;
        if (await c.match('./curriculum_diagrams_g5_science.js', { ignoreSearch: true })) g5AssetsCached.diagrams = true;
        if (await c.match('./icons/g5-math-cover.svg', { ignoreSearch: true })) g5AssetsCached.mathCover = true;
        if (await c.match('./curriculum_data_g5_math.js', { ignoreSearch: true })) g5AssetsCached.mathData = true;
        if (await c.match('./curriculum_diagrams_g5_math.js', { ignoreSearch: true })) g5AssetsCached.mathDiagrams = true;
        if (await c.match('./icons/g5-english-cover.svg', { ignoreSearch: true })) g5AssetsCached.enCover = true;
        if (await c.match('./curriculum_data_g5_english.js', { ignoreSearch: true })) g5AssetsCached.enData = true;
        if (await c.match('./curriculum_diagrams_g5_english.js', { ignoreSearch: true })) g5AssetsCached.enDiagrams = true;
        if (await c.match('./icons/g5-arabic-grammar-cover.svg', { ignoreSearch: true })) g5AssetsCached.agCover = true;
        if (await c.match('./curriculum_data_g5_arabic_grammar.js', { ignoreSearch: true })) g5AssetsCached.agData = true;
        if (await c.match('./curriculum_diagrams_g5_arabic_grammar.js', { ignoreSearch: true })) g5AssetsCached.agDiagrams = true;
        if (await c.match('./icons/g5-arabic-reading-cover.svg', { ignoreSearch: true })) g5AssetsCached.readCover = true;
        if (await c.match('./curriculum_data_g5_arabic_reading.js', { ignoreSearch: true })) g5AssetsCached.readData = true;
        if (await c.match('./curriculum_diagrams_g5_arabic_reading.js', { ignoreSearch: true })) g5AssetsCached.readDiagrams = true;
        if (await c.match('./icons/g5-islamic-cover.svg', { ignoreSearch: true })) g5AssetsCached.islCover = true;
        if (await c.match('./curriculum_data_g5_islamic.js', { ignoreSearch: true })) g5AssetsCached.islData = true;
        if (await c.match('./curriculum_diagrams_g5_islamic.js', { ignoreSearch: true })) g5AssetsCached.islDiagrams = true;
        if (await c.match('./icons/g5-social-cover.svg', { ignoreSearch: true })) g5AssetsCached.socCover = true;
        if (await c.match('./curriculum_data_g5_social.js', { ignoreSearch: true })) g5AssetsCached.socData = true;
        if (await c.match('./curriculum_diagrams_g5_social.js', { ignoreSearch: true })) g5AssetsCached.socDiagrams = true;
      }
      return {
        switchedToG5,
        g5Loaded,
        g5MathLoaded,
        g5EnLoaded,
        g5AgLoaded,
        g5HasData,
        g5HasDiagrams,
        g5MathHasData,
        g5MathHasDiagrams,
        g5EnHasData,
        g5EnHasDiagrams,
        g5AgHasData,
        g5AgHasDiagrams,
        g5CurrId,
        switchedBackToG8,
        g8CurrAfter,
        g5GradeSaved: g5Quiz ? g5Quiz.gradeId : null,
        g8GradeSaved: g8Quiz ? g8Quiz.gradeId : null,
        g5SnapQuizzes: g5Snap.metrics.totalQuizzes,
        g8SnapQuizzes: g8Snap.metrics.totalQuizzes,
        g5SnapRows: g5Snap.subjectRows.length,
        g8SnapRows: g8Snap.subjectRows.length,
        g5AssetsCached,
        g5ScannedOk,
        g5MathDualOk,
        g5EnDualOk,
        g5AgOk,
        g5PageHttpOk,
        g5MathPagesHttpOk,
        g5EnPagesHttpOk,
        g5AgPageHttpOk,
        g5ReadLoaded,
        g5ReadHasData,
        g5ReadHasDiagrams,
        g5ReadOk,
        g5ReadPageHttpOk,
        g5IslLoaded,
        g5IslHasData,
        g5IslHasDiagrams,
        g5IslOk,
        g5IslPageHttpOk,
        g5SocLoaded,
        g5SocHasData,
        g5SocHasDiagrams,
        g5SocOk,
        g5SocPageHttpOk,
        g5SearchIsolatedOpts,
        g5Search79HasPretest,
        g5SearchBlocksG8
      };
    })()`);
    assert(groupE.g5SearchIsolatedOpts, `G5 globalSearchSubjectSelect leaked other grade options: ${JSON.stringify(groupE)}`);
    assert(groupE.g5Search79HasPretest, `G5 Math search for "79" missing Pretest Ch 5: ${JSON.stringify(groupE)}`);
    assert(groupE.g5SearchBlocksG8, `G5 GlobalSearch leaked G8 "قوانين نيوتن": ${JSON.stringify(groupE)}`);
    assert(groupE.switchedToG5 && groupE.g5Loaded && groupE.g5HasData && groupE.g5HasDiagrams && groupE.g5CurrId === 501, `G5 load failed: ${JSON.stringify(groupE)}`);
    assert(groupE.g5MathLoaded && groupE.g5MathHasData && groupE.g5MathHasDiagrams && groupE.g5MathDualOk && groupE.g5MathPagesHttpOk, `G5 Math load/dual-book check failed: ${JSON.stringify(groupE)}`);
    assert(groupE.g5EnLoaded && groupE.g5EnHasData && groupE.g5EnHasDiagrams && groupE.g5EnDualOk && groupE.g5EnPagesHttpOk, `G5 English load/dual-book check failed: ${JSON.stringify(groupE)}`);
    assert(groupE.g5AgLoaded && groupE.g5AgHasData && groupE.g5AgHasDiagrams && groupE.g5AgOk && groupE.g5AgPageHttpOk, `G5 Arabic Grammar load check failed: ${JSON.stringify(groupE)}`);
    assert(groupE.g5ReadLoaded && groupE.g5ReadHasData && groupE.g5ReadHasDiagrams && groupE.g5ReadOk && groupE.g5ReadPageHttpOk, `G5 Arabic Reading load check failed: ${JSON.stringify(groupE)}`);
    assert(groupE.g5IslLoaded && groupE.g5IslHasData && groupE.g5IslHasDiagrams && groupE.g5IslOk && groupE.g5IslPageHttpOk, `G5 Islamic load check failed: ${JSON.stringify(groupE)}`);
    assert(groupE.g5SocLoaded && groupE.g5SocHasData && groupE.g5SocHasDiagrams && groupE.g5SocOk && groupE.g5SocPageHttpOk, `G5 Social load check failed: ${JSON.stringify(groupE)}`);
    assert(groupE.g5ScannedOk && groupE.g5PageHttpOk, `G5 scanned book page check failed: ${JSON.stringify(groupE)}`);
    assert(groupE.switchedBackToG8 && groupE.g8CurrAfter !== 501 && groupE.g8CurrAfter !== 502 && groupE.g8CurrAfter !== 503 && groupE.g8CurrAfter !== 504 && groupE.g8CurrAfter !== 505 && groupE.g8CurrAfter !== 506 && groupE.g8CurrAfter !== 507, `Return to G8 failed: ${JSON.stringify(groupE)}`);
    assert(groupE.g5GradeSaved === 'g5' && groupE.g8GradeSaved === 'g8', `Grade ID tagging failed: ${JSON.stringify(groupE)}`);
    assert(groupE.g5SnapRows === 7 && groupE.g8SnapRows === 9, `Guardian subject row isolation failed: ${JSON.stringify(groupE)}`);
    assert(groupE.g5SnapQuizzes >= 1 && groupE.g8SnapQuizzes >= 1, `Guardian quiz count isolation failed: ${JSON.stringify(groupE)}`);
    assert(groupE.g5AssetsCached.cover && groupE.g5AssetsCached.data && groupE.g5AssetsCached.diagrams && groupE.g5AssetsCached.mathCover && groupE.g5AssetsCached.mathData && groupE.g5AssetsCached.mathDiagrams && groupE.g5AssetsCached.enCover && groupE.g5AssetsCached.enData && groupE.g5AssetsCached.enDiagrams && groupE.g5AssetsCached.agCover && groupE.g5AssetsCached.agData && groupE.g5AssetsCached.agDiagrams && groupE.g5AssetsCached.readCover && groupE.g5AssetsCached.readData && groupE.g5AssetsCached.readDiagrams && groupE.g5AssetsCached.islCover && groupE.g5AssetsCached.islData && groupE.g5AssetsCached.islDiagrams && groupE.g5AssetsCached.socCover && groupE.g5AssetsCached.socData && groupE.g5AssetsCached.socDiagrams, `G5 offline cache missing assets: ${JSON.stringify(groupE.g5AssetsCached)}`);
    console.log('✓ Group E (Phase 10: g8 <-> g5 switching, data/report isolation, and G5 offline SW cache) passed');

    // Group F: الدرس خطوات وخطوة «أتقن» (390x844)
    const inPage = (code) => evaluate(`(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const shown = (el) => Boolean(el && el.getClientRects().length);
      const boxes = () => [...document.querySelectorAll('#lessonChunksContainer > .chunk-box')];
      const open = async () => {
        onCurriculumSelectChange(7, true);
        switchTab('study', { skipScroll: true });
        appData.currentLessonId = 7011;
        await renderStudyView();
        await wait(400);
        window.scrollTo(0, 0);
      };
      ${code}
    })()`);
    const reload = async () => {
      const loaded = waitForPageLoad();
      await send('Page.reload', {});
      await loaded;
      await evaluate(`(async () => {
        const deadline = Date.now() + 8000;
        while (Date.now() < deadline && !(window.LessonSteps && window.CurriculumLoader)) await new Promise((r) => setTimeout(r, 100));
        await new Promise((r) => setTimeout(r, 1500));
      })()`);
    };

    const stepsStart = await inPage(`
      window.StorageService.remove('lesson_steps_v1');
      window.StorageService.remove('lesson_view_mode');
      await open();
      const all = boxes();
      const practiced = all.find((b) => b.querySelector(':scope > .chunk-practice-toggle'));
      const first = [...document.querySelector('.chunk-box.is-current').children].find((el) => !el.classList.contains('chunk-meta'));
      // خط الجهاز قد يلفّ العنوانين إلى سطر ثانٍ، فيُطرح سطر واحد على الأكثر لكل منهما
      const wrappedLines = ['.study-lesson-main-title', '.lesson-step-title'].reduce((sum, selector) => {
        const title = document.querySelector(selector);
        const style = getComputedStyle(title);
        const line = parseFloat(style.lineHeight);
        const extra = title.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) - line;
        return sum + Math.min(line, Math.max(0, extra));
      }, 0);
      const out = {
        total: all.length,
        visible: all.filter(shown).length,
        firstContentTop: Math.round(first.getBoundingClientRect().top + window.scrollY - wrappedLines),
        wrappedLines: Math.round(wrappedLines),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        metaLast: document.querySelector('.chunk-box.is-current').lastElementChild.classList.contains('chunk-meta'),
        metaElsewhere: all.filter((b) => !b.classList.contains('is-current') && !b.firstElementChild.classList.contains('chunk-meta')).length,
        smallTargets: ['.lesson-view-toggle', '.study-tools-toggle', '.lesson-more-toggle', '.study-mobile-tool-btn']
          .filter((s) => document.querySelector(s).getBoundingClientRect().height < 43.5)
      };
      LessonSteps.go(Number(practiced.dataset.step));
      const exercises = practiced.querySelector('.chunk-exercises');
      out.collapsed = !shown(exercises);
      practiced.querySelector('.chunk-practice-toggle').click();
      out.opened = shown(exercises) && practiced.querySelector('.chunk-practice-toggle').getAttribute('aria-expanded') === 'true';
      LessonSteps.go(0);
      document.querySelector('.lesson-forward').click();
      out.tick = document.querySelector('.lesson-rail-btn[data-step="0"]').textContent;
      out.tree = document.querySelector('.tree-item[data-lesson-id="7011"] .tree-item-progress')?.textContent;
      return out;
    `);
    assert(stepsStart.visible === 1 && stepsStart.total > 1, `Steps view must show one chunk: ${JSON.stringify(stepsStart)}`);
    assert(stepsStart.collapsed && stepsStart.opened, `Practice collapse/expand failed: ${JSON.stringify(stepsStart)}`);
    assert(stepsStart.tick === '✓' && stepsStart.tree === `1 من ${stepsStart.total}`, `Progress mark failed: ${JSON.stringify(stepsStart)}`);
    assert(stepsStart.metaLast && stepsStart.metaElsewhere === 0, `Chunk meta DOM position: ${JSON.stringify(stepsStart)}`);
    assert(stepsStart.smallTargets.length === 0, `Touch targets under 44px: ${JSON.stringify(stepsStart)}`);
    // الهدف 470، والهامش 10 لاختلاف ارتفاع الأسطر بين الخطوط
    assert(stepsStart.overflow <= 1 && stepsStart.firstContentTop <= 480, `390 layout: ${JSON.stringify(stepsStart)}`);

    await reload();
    const stepsResume = await inPage(`
      await open();
      const resumed = boxes().findIndex((b) => b.classList.contains('is-current'));
      const note = document.querySelector('.lesson-resume-note').textContent;
      const label = LessonSteps.resumeLabel(7, 7011);
      for (let i = resumed; i < boxes().length; i++) document.querySelector('.lesson-forward').click();
      LessonSteps.go(0);
      for (let i = 0; i < resumed; i++) document.querySelector('.lesson-forward').click();
      return {
        resumed, note, label,
        done: Boolean(document.querySelector('.tree-item[data-lesson-id="7011"] .tree-item-progress.is-done'))
      };
    `);
    assert(stepsResume.resumed === 1 && stepsResume.note.includes('الخطوة 2') && stepsResume.label.startsWith('الخطوة 2 من'),
      `Resume failed: ${JSON.stringify(stepsResume)}`);
    assert(stepsResume.done, `Completed lesson not marked in tree: ${JSON.stringify(stepsResume)}`);

    const mastery = await inPage(`
      const before = JSON.stringify(window.ReportManager.getProgressData().quizHistory);
      LessonSteps.go(99);
      const deadline = Date.now() + 8000;
      while (Date.now() < deadline && !document.querySelector('.mastery-option')) await wait(100);
      const questions = [...document.querySelectorAll('.mastery-q')];
      questions.forEach((q) => q.querySelector('.mastery-option').click());
      return {
        count: questions.length,
        result: document.querySelector('.mastery-result')?.textContent || '',
        marked: document.querySelectorAll('.mastery-option.is-right').length,
        saved: LessonSteps.getRecord(7, 7011, boxes().length).m,
        historySame: before === JSON.stringify(window.ReportManager.getProgressData().quizHistory)
      };
    `);
    assert(mastery.count === 4 && mastery.marked === 4 && mastery.result.includes('من 4 صحيحة'), `Mastery failed: ${JSON.stringify(mastery)}`);
    assert(mastery.saved && mastery.saved.total === 4 && mastery.historySame, `Mastery storage failed: ${JSON.stringify(mastery)}`);

    const jump = await inPage(`
      await open();
      LessonSteps.go(0);
      const target = boxes().map((b, i) => ({ b, i })).reverse().find((x) => x.b.querySelector(':scope > .chunk-practice-toggle'));
      window._pendingSearchHighlight = { currId: 7, lessonId: 7011, chunkIdx: target.i, bookType: 'student' };
      await open();
      await wait(500);
      const box = boxes()[target.i];
      return { index: target.i, visible: shown(box), practice: shown(box.querySelector('.chunk-exercises')) };
    `);
    assert(jump.index > 0 && jump.visible && jump.practice, `Search jump into a step failed: ${JSON.stringify(jump)}`);

    await inPage(`document.querySelector('.lesson-view-toggle').click(); return true;`);
    await reload();
    const fullView = await inPage(`
      await open();
      const out = { total: boxes().length, visible: boxes().filter(shown).length, mode: LessonSteps.viewMode() };
      document.querySelector('.lesson-view-toggle').click();
      return out;
    `);
    assert(fullView.mode === 'full' && fullView.visible === fullView.total, `Full view failed: ${JSON.stringify(fullView)}`);

    await send('Emulation.setEmulatedMedia', { media: 'print' });
    // تغيّر وسيط العرض يصل الصفحة مع الإطار التالي
    const printed = await inPage(`
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return {
      total: boxes().length, visible: boxes().filter(shown).length, mode: LessonSteps.viewMode(),
      metaFirst: boxes().every((b) => b.firstElementChild.classList.contains('chunk-meta'))
    };`);
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert(printed.mode === 'steps' && printed.visible === printed.total && printed.metaFirst, `Print must show all chunks: ${JSON.stringify(printed)}`);

    await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 700, deviceScaleFactor: 2, mobile: true });
    const narrow = await inPage(`
      await open();
      const widths = [document.documentElement.scrollWidth - window.innerWidth];
      document.querySelector('.lesson-more-toggle').click();
      document.querySelector('.study-tools-toggle').click();
      await wait(200);
      widths.push(document.documentElement.scrollWidth - window.innerWidth);
      return widths;
    `);
    assert(narrow.every((extra) => extra <= 1), `320 horizontal overflow: ${JSON.stringify(narrow)}`);
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

    const backup = await inPage(`
      const original = LessonSteps.readStore();
      let blob = null;
      const createUrl = URL.createObjectURL;
      URL.createObjectURL = (value) => { blob = value; return createUrl(value); };
      exportDataBackup();
      URL.createObjectURL = createUrl;
      const json = await blob.text();
      const nativeAlert = window.alert;
      window.alert = () => {};
      const restore = async (text) => {
        importDataBackup({ target: { files: [new File([text], 'b.json')] } });
        await wait(1500);
        return JSON.stringify(LessonSteps.readStore());
      };
      LessonSteps.writeStore({});
      const restored = await restore(json);
      const old = JSON.parse(json);
      delete old.lessonSteps;
      const kept = await restore(JSON.stringify(old));
      const damaged = await restore(JSON.stringify({ ...JSON.parse(json), lessonSteps: [] }));

      const openMastery = async () => {
        await open();
        LessonSteps.go(99);
        for (let i = 0; i < 50 && !document.querySelector('.mastery-option'); i++) await wait(100);
      };
      await openMastery();
      const feedback = () => Array.from(document.querySelectorAll('.mastery-feedback')).filter((node) => node.textContent.trim()).length;
      document.querySelector('.mastery-option').click();
      const answered = feedback();
      await restore(json);
      await openMastery();
      const leftover = feedback();

      // تبويب آخر بدّل طريقة العرض: المعروض هنا ما زال خطوات
      await open();
      LessonSteps.go(0);
      window.StorageService.set('lesson_view_mode', 'full');
      LessonSteps.reveal(boxes()[2]);
      const revealed = shown(boxes()[2]);
      document.querySelector('.lesson-view-toggle').click();
      const toggled = boxes().every(shown);
      window.StorageService.set('lesson_view_mode', 'steps');
      window.alert = nativeAlert;
      window.ReportManager.clearProgressData();
      return {
        lessons: Object.keys(original['7'] || {}).length,
        restored: restored === JSON.stringify(original),
        kept: kept === restored,
        damagedKept: damaged === restored,
        answered, leftover, revealed, toggled,
        cleared: JSON.stringify(LessonSteps.readStore()) === '{}'
      };
    `);
    assert(backup.lessons > 0 && backup.restored && backup.kept && backup.cleared
      && backup.damagedKept && backup.answered === 1 && backup.leftover === 0 && backup.revealed && backup.toggled, `Backup round trip failed: ${JSON.stringify(backup)}`);
    console.log('✓ Group F (lesson steps, resume, mastery, search jump, full/print view, 320/390, backup) passed');

    assert(exceptions.length === 0, `Runtime exceptions detected:\n${exceptions.join('\n')}`);
    assert(consoleErrors.length === 0, `Console errors detected:\n${consoleErrors.join('\n')}`);
    assert(httpErrors.length === 0, `HTTP errors detected:\n${httpErrors.join('\n')}`);

    console.log('\n🎉 All browser & Service Worker smoke tests passed (0 console errors, 0 exceptions, 0 HTTP errors).');
  } finally {
    if (chromeProc && debugPort) {
      await closeChromeCleanly(chromeProc, ws, debugPort, tmpDir);
    } else {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
    }
    await new Promise((resolve) => server.close(resolve));
  }
}

const suiteArg = (process.argv.find((a) => a.startsWith('--suite=')) || '').slice('--suite='.length);
if (suiteArg && !['core', 'offline'].includes(suiteArg)) {
  console.error(`Unknown suite: ${suiteArg} (use core or offline)`);
  process.exit(1);
}

(async () => {
  for (const suite of suiteArg ? [suiteArg] : ['core', 'offline']) await main(suite);
})().catch((err) => {
  console.error(`\n❌ Smoke test failed: ${err.message}`);
  process.exit(1);
});
