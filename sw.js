const CACHE_NAME = 'interactive-edu-pwa-v8.14.0';
const DATA_CACHE_NAME = 'interactive-edu-pwa-data-v1';
const IMAGES_CACHE_NAME = 'interactive-edu-pwa-images-v2';

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './version.json',
  './css/tokens.css',
  './css/base.css',
  './css/layout.css',
  './css/portals.css',
  './css/study.css',
  './css/ai-anatomy.css',
  './css/features.css',
  './css/themes.css',
  './css/print.css',
  './js/storage.js',
  './js/security.js',
  './js/config.js',
  './js/events.js',
  './js/loader.js',
  './js/inline_diagrams.js',
  './js/interactive_anatomy.js',
  './js/theme.js',
  './js/audio.js',
  './js/navigation.js',
  './js/dashboard.js',
  './js/study.js',
  './js/lesson_steps.js',
  './js/photo_sort.js',
  './js/vocab_cards.js',
  './js/math_lab.js',
  './js/grammar_lab.js',
  './js/social_map.js',
  './js/tutor_solver.js',
  './js/tutor.js',
  './js/grammar.js',
  './js/quizzes.js',
  './js/quiz_builder.js',
  './js/flashcards.js',
  './js/exams.js',
  './js/modals.js',
  './js/a11y.js',
  './js/search.js',
  './js/reports.js',
  './js/safety.js',
  './js/offline.js',
  './js/book_manifest.js',
  './js/app.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-icon-512.png',
  './icons/icon.svg',
  './icons/g5-science-cover.svg',
  './icons/g5-math-cover.svg',
  './icons/g5-english-cover.svg',
  './icons/g5-arabic-grammar-cover.svg',
  './icons/g5-arabic-reading-cover.svg',
  './icons/g5-islamic-cover.svg',
  './icons/g5-social-cover.svg',
  './book_images/atmosphere_classroom.webp',
  './book_images/atmosphere_library.webp',
  './book_images/atmosphere_exam.webp',
  './book_images/atmosphere_daily_plan.webp',
  './book_images/atmosphere_digital_library.webp'
];

const CURRICULUM_DATA_ASSETS = [
  './curriculum_chapter_quizzes.js',
  './curriculum_data.js',
  './curriculum_diagrams_english.js',
  './curriculum_data_arabic.js',
  './curriculum_diagrams_arabic.js',
  './curriculum_data_islamic.js',
  './curriculum_diagrams_islamic.js',
  './curriculum_data_physics.js',
  './curriculum_diagrams_physics.js',
  './curriculum_data_math.js',
  './curriculum_diagrams_math.js',
  './curriculum_data_social.js',
  './curriculum_diagrams_social.js',
  './curriculum_diagrams_chemistry.js',
  './curriculum_data_chemistry.js',
  './curriculum_diagrams_biology.js',
  './curriculum_data_biology.js',
  './curriculum_diagrams_g5_science.js',
  './curriculum_data_g5_science.js',
  './curriculum_diagrams_g5_math.js',
  './curriculum_data_g5_math.js',
  './curriculum_diagrams_g5_english.js',
  './curriculum_data_g5_english.js',
  './curriculum_diagrams_g5_arabic_grammar.js',
  './curriculum_data_g5_arabic_grammar.js',
  './curriculum_diagrams_g5_arabic_reading.js',
  './curriculum_data_g5_arabic_reading.js',
  './curriculum_diagrams_g5_islamic.js',
  './curriculum_data_g5_islamic.js',
  './curriculum_diagrams_g5_social.js',
  './curriculum_data_g5_social.js'
];

// BEGIN DATA_ASSET_REVISIONS (auto-synced by .github/scripts/verify.mjs --sync-sw-hashes)
const DATA_ASSET_REVISIONS = Object.freeze({
  './curriculum_chapter_quizzes.js': '4facefb8b793',
  './curriculum_data.js': '3df09d31bf9d',
  './curriculum_diagrams_english.js': 'dd701e4a7fa0',
  './curriculum_data_arabic.js': 'dce88c3d164f',
  './curriculum_diagrams_arabic.js': '57e0e92e203e',
  './curriculum_data_islamic.js': '8f4022fd3735',
  './curriculum_diagrams_islamic.js': '37060f9527f7',
  './curriculum_data_physics.js': '83aad6538945',
  './curriculum_diagrams_physics.js': 'c414b8745164',
  './curriculum_data_math.js': '67d7c0760acb',
  './curriculum_diagrams_math.js': '18241ee210e6',
  './curriculum_data_social.js': 'e642803cc28a',
  './curriculum_diagrams_social.js': 'e2beb42bcba7',
  './curriculum_diagrams_chemistry.js': '5363325b7ec5',
  './curriculum_data_chemistry.js': '1789c415edec',
  './curriculum_diagrams_biology.js': '5523e1880576',
  './curriculum_data_biology.js': '1ab3c3dc7cab',
  './curriculum_diagrams_g5_science.js': '4c4adc9bf29b',
  './curriculum_data_g5_science.js': 'c9138be2231c',
  './curriculum_diagrams_g5_math.js': 'bc454a03476a',
  './curriculum_data_g5_math.js': '72fea7f30968',
  './curriculum_diagrams_g5_english.js': '865e792be550',
  './curriculum_data_g5_english.js': '831176a9ca24',
  './curriculum_diagrams_g5_arabic_grammar.js': '7b320e9adee7',
  './curriculum_data_g5_arabic_grammar.js': 'e4aa5e026c69',
  './curriculum_diagrams_g5_arabic_reading.js': '98e562b43a33',
  './curriculum_data_g5_arabic_reading.js': '84e69230b674',
  './curriculum_diagrams_g5_islamic.js': '0222d18d09ee',
  './curriculum_data_g5_islamic.js': '5367ea5ca793',
  './curriculum_diagrams_g5_social.js': '94a9982723f8',
  './curriculum_data_g5_social.js': '9f93ea9a85b5'
});
// END DATA_ASSET_REVISIONS

const SHELL_REFRESH_ASSETS = APP_SHELL_ASSETS.filter(
  (u) => u === './index.html' || u.startsWith('./css/') || u.startsWith('./js/')
);

function isCurriculumDataPath(pathname) {
  return /\/curriculum_(?:data|diagrams|chapter_quizzes)[^/]*\.js$/i.test(pathname);
}

function canonicalDataPath(pathname) {
  const match = String(pathname || '').match(/\/(curriculum_(?:data|diagrams|chapter_quizzes)[^/]*\.js)$/i);
  return match ? `./${match[1]}` : null;
}

function getVersionedDataUrl(canonicalPath) {
  if (!canonicalPath) return null;
  const rev = DATA_ASSET_REVISIONS[canonicalPath];
  return rev ? `${canonicalPath}?_rev=${encodeURIComponent(rev)}` : null;
}

async function pruneOldDataRevisions(dataCache, canonicalPath, keepRevUrl) {
  try {
    const targetPathname = new URL(canonicalPath, self.location.href).pathname;
    const keepHref = new URL(keepRevUrl, self.location.href).href;
    const keys = await dataCache.keys();
    await Promise.all(
      keys.map((req) => {
        const reqUrl = new URL(req.url);
        if (reqUrl.pathname === targetPathname && reqUrl.href !== keepHref) {
          return dataCache.delete(req);
        }
        return Promise.resolve(false);
      })
    );
  } catch (e) {
    console.warn('[Service Worker] Data cache prune error:', e);
  }
}

// ملفات صف الطالب كما أرسلتها الصفحة، فلا يُنزَّل منهج الصف الآخر
const DATA_SCOPE_KEY = './__data_scope__.json';

async function readDataScope(dataCache) {
  const saved = await dataCache.match(DATA_SCOPE_KEY);
  if (!saved) return [];
  const { files } = await saved.json();
  return Array.isArray(files) ? files : [];
}

async function warmCurriculumDataCache() {
  try {
    const dataCache = await caches.open(DATA_CACHE_NAME);
    const scope = await readDataScope(dataCache);
    // بلا نطاق لا تدفئة: بنك الأسئلة يُجهَّز في install
    if (!scope.length) return;
    const targets = CURRICULUM_DATA_ASSETS.filter((url) => url === './curriculum_chapter_quizzes.js' || scope.includes(url));
    await Promise.allSettled(
      targets.map(async (url) => {
        const revUrl = getVersionedDataUrl(url) || url;
        const existing = await dataCache.match(revUrl);
        if (existing) {
          await pruneOldDataRevisions(dataCache, url, revUrl);
          return;
        }
        const res = await fetch(new Request(revUrl, { cache: 'no-store' }));
        if (res && res.ok && res.status === 200 && res.type === 'basic') {
          await dataCache.put(revUrl, res);
          await pruneOldDataRevisions(dataCache, url, revUrl);
        }
      })
    );
  } catch (e) {
    console.warn('[Service Worker] Data cache warm-up error:', e);
  }
}

// تثبيت Service Worker وتخزين واجهة التطبيق الأساسية فوراً مع كسر كاش CDN
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const shellCache = await caches.open(CACHE_NAME);
    const dataCache = await caches.open(DATA_CACHE_NAME);
    // تجهيز بنك الأسئلة المتغيّر قبل التفعيل فقط إذا تغيّرت بصمته، من دون حذف النسخ القديمة أثناء install.
    const quizPath = './curriculum_chapter_quizzes.js';
    const quizRevUrl = getVersionedDataUrl(quizPath) || quizPath;
    const cachedQuiz = await dataCache.match(quizRevUrl);
    if (!cachedQuiz) {
      const bank = await fetch(new Request(quizRevUrl, { cache: 'no-store' }));
      if (!bank.ok) throw new Error('Quiz bank refresh failed');
      await dataCache.put(quizRevUrl, bank);
    }
    console.log('[Service Worker] Caching core PWA shell with no-store:', CACHE_NAME);
    await Promise.all(
      APP_SHELL_ASSETS.map((url) => {
        const cacheBustUrl = `${url}${url.includes('?') ? '&' : '?'}_sw=${encodeURIComponent(CACHE_NAME)}`;
        const req = new Request(cacheBustUrl, { cache: 'no-store' });
        return fetch(req).then((res) => {
          if (res.ok) return shellCache.put(url, res);
          throw new Error(`Failed to fetch ${url} (status: ${res.status})`);
        });
      })
    );
  })());
});

// رسائل الصفحة لعامل الخدمة: التحديث اللحظي وتجاوز الانتظار
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'set-data-scope' && Array.isArray(event.data.files)) {
    const files = event.data.files.filter((f) => CURRICULUM_DATA_ASSETS.includes(f));
    if (files.length) {
      event.waitUntil((async () => {
        const dataCache = await caches.open(DATA_CACHE_NAME);
        await dataCache.put(DATA_SCOPE_KEY, new Response(JSON.stringify({ files }), {
          headers: { 'Content-Type': 'application/json' }
        }));
        await warmCurriculumDataCache();
      })());
    }
  }
  if (event.data === 'refresh-shell' && event.ports && event.ports[0]) {
    event.waitUntil((async () => {
      let ok = false;
      try {
        const c = await caches.open(CACHE_NAME);
        const ts = Date.now();
        await Promise.all(SHELL_REFRESH_ASSETS.map(async (assetUrl) => {
          const bustUrl = `${assetUrl}${assetUrl.includes('?') ? '&' : '?'}_sw_refresh=${ts}`;
          const res = await fetch(bustUrl, { cache: 'no-store' });
          if (!res.ok) throw new Error('Shell refresh failed: ' + assetUrl);
          if (assetUrl === './index.html') {
            await c.put('./index.html', res.clone());
            await c.put('./', res);
          } else {
            await c.put(assetUrl, res);
          }
        }));
        ok = true;
      } catch { }
      event.ports[0].postMessage(ok);
      await warmCurriculumDataCache();
    })());
  }
});

// تفعيل وإزالة الكاش القديم فوراً ثم تدفئة بيانات المناهج المتغيرة فقط وتنظيف بصماتها القديمة بأمان
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          // المخازن مشتركة بين كل تطبيقات usama-kh75.github.io: يُحذف القديم من مخازن هذا التطبيق وحده مع الحفاظ على مخزني البيانات والصور الثابتين
          if (
            cache.startsWith('interactive-edu-pwa-') &&
            cache !== CACHE_NAME &&
            cache !== DATA_CACHE_NAME &&
            cache !== IMAGES_CACHE_NAME
          ) {
            console.log('[Service Worker] Removing old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim()).then(() => warmCurriculumDataCache())
  );
});

// استراتيجية التعامل مع الطلبات
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // ملف version.json يُجلب من الشبكة بدون تخزين مؤقت ثم يُخزَّن أحدث إصدار محلياً للعمل أوفلاين
  if (url.pathname.endsWith('/version.json') || url.pathname.endsWith('version.json')) {
    event.respondWith(
      fetch(event.request, { cache: 'no-store' }).then((networkResponse) => {
        if (networkResponse && networkResponse.ok) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put('./version.json', clone);
          });
        }
        return networkResponse;
      }).catch(() => caches.match('./version.json', { cacheName: CACHE_NAME }).then((cached) => cached || caches.match(event.request, { cacheName: CACHE_NAME })))
    );
    return;
  }

  // إذا كان طلب API للخادم المحلي
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request, { cacheName: CACHE_NAME }))
    );
    return;
  }

  // صفحة التطبيق من مخزن هذا الإصدار كملفات css وjs، فلا تختلط صفحة أحدث بكود أقدم. الجديد يصل مع «تحديث الآن»
  const appRoot = new URL('./', self.location.href).pathname;
  if (event.request.mode === 'navigate' && (url.pathname === appRoot || url.pathname === `${appRoot}index.html`)) {
    event.respondWith(
      caches.match('./index.html', { cacheName: CACHE_NAME })
        .then((cached) => cached || fetch(event.request, { cache: 'no-cache' }).then((networkResponse) => {
          if (networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', responseToCache)));
          }
          return networkResponse;
        }))
    );
    return;
  }

  // لبقية صفحات HTML والتنقل: Network-First مع no-cache لضمان وصول التحديثات فوراً وعدم بقاء النسخ القديمة
  if (event.request.mode === 'navigate' || event.request.destination === 'document' || url.pathname.endsWith('.html') || url.pathname === '/' || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' }).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        return caches.match(event.request, { cacheName: CACHE_NAME }).then((cached) => cached || caches.match('./index.html', { cacheName: CACHE_NAME }));
      })
    );
    return;
  }

  // لصور صفحات الكتب المدرسية الثابتة وخلفيات الواجهة: البحث في مخزن الصور ثم مخزن التطبيق الأساسي
  if (url.pathname.includes('/book_images/')) {
    // تنزيل الكتاب يطلب بـ reload ويكتب في المخزن بنفسه
    if (event.request.cache === 'reload') return;
    event.respondWith(
      caches.match(event.request, { cacheName: IMAGES_CACHE_NAME })
        .then((cached) => cached || caches.match(event.request, { cacheName: CACHE_NAME }))
        .then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          return fetch(event.request).then((networkResponse) => {
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }
            const responseToCache = networkResponse.clone();
            caches.open(IMAGES_CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
            return networkResponse;
          }).catch(() => new Response('', { status: 503, statusText: 'Offline' }));
        })
    );
    return;
  }

  // لملفات بيانات المناهج والرسوم التوضيحية وبنوك الاختبارات: المخزن المستقل DATA_CACHE_NAME (تحديث انتقائي بالبصمة)
  if (isCurriculumDataPath(url.pathname)) {
    const canonical = canonicalDataPath(url.pathname);
    const revUrl = getVersionedDataUrl(canonical);
    if (revUrl) {
      event.respondWith(
        caches.match(revUrl, { cacheName: DATA_CACHE_NAME })
          .then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            return fetch(new Request(revUrl, { cache: 'no-store' })).then((networkResponse) => {
              if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                return networkResponse;
              }
              const responseToCache = networkResponse.clone();
              const cacheWork = caches.open(DATA_CACHE_NAME).then(async (cache) => {
                await cache.put(revUrl, responseToCache);
                await pruneOldDataRevisions(cache, canonical, revUrl);
              }).catch((err) => {
                console.warn('[Service Worker] Data cache update error:', err);
              });
              event.waitUntil(cacheWork);
              return networkResponse;
            });
          })
          .catch(() => {
            return caches.match(canonical, { cacheName: DATA_CACHE_NAME, ignoreSearch: true })
              .then((fallback) => fallback || caches.match(event.request, { cacheName: CACHE_NAME, ignoreSearch: true }))
              .then((fallback) => fallback || new Response('', { status: 503, statusText: 'Offline' }));
          })
      );
      return;
    }

    event.respondWith(
      caches.match(event.request, { cacheName: DATA_CACHE_NAME })
        .then((cached) => cached || caches.match(event.request, { cacheName: CACHE_NAME }))
        .then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          return fetch(event.request, { cache: 'no-cache' }).then((networkResponse) => {
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }
            const responseToCache = networkResponse.clone();
            caches.open(DATA_CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
            return networkResponse;
          });
        })
        .catch(() => {
          return caches.match(event.request, { cacheName: DATA_CACHE_NAME, ignoreSearch: true })
            .then((fallback) => fallback || new Response('', { status: 503, statusText: 'Offline' }));
        })
    );
    return;
  }

  // لباقي الموارد الثابتة (واجهة التطبيق والأيقونات): Cache-First ضمن مخزن هذا الإصدار الموثّق
  event.respondWith(
    caches.match(event.request, { cacheName: CACHE_NAME }).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request, { cache: 'no-cache' }).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return networkResponse;
      });
    }).catch(() => {
      return caches.match(event.request, { cacheName: CACHE_NAME, ignoreSearch: true }).then((fallback) => {
        if (fallback) return fallback;
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html', { cacheName: CACHE_NAME });
        }
        return new Response('', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
