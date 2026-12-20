const CACHE_NAME = 'interactive-edu-pwa-v7.8.33';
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
  './js/app.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-icon-512.png',
  './icons/icon.svg',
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
  './curriculum_data_biology.js'
];

const SHELL_REFRESH_ASSETS = APP_SHELL_ASSETS.filter(
  (u) => u === './index.html' || u.startsWith('./css/') || u.startsWith('./js/')
);

function isCurriculumDataPath(pathname) {
  return /\/curriculum_(?:data|diagrams|chapter_quizzes)[^/]*\.js$/i.test(pathname);
}

async function warmCurriculumDataCache() {
  try {
    const dataCache = await caches.open(DATA_CACHE_NAME);
    await Promise.allSettled(
      CURRICULUM_DATA_ASSETS.map(async (url) => {
        const existing = await dataCache.match(url);
        if (existing) return;
        const res = await fetch(new Request(url, { cache: 'no-cache' }));
        if (res.ok) {
          await dataCache.put(url, res);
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
    // تجهيز بنك الأسئلة المتغيّر قبل التفعيل، من دون حذف المناهج أو صور الكتب المحفوظة.
    const bank = await fetch('./curriculum_chapter_quizzes.js?_sw=' + CACHE_NAME, { cache: 'no-store' });
    if (!bank.ok) throw new Error('Quiz bank refresh failed');
    await shellCache.put('./curriculum_chapter_quizzes.js', bank);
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
    })());
  }
});

// تفعيل وإزالة الكاش القديم فوراً ثم تدفئة بيانات المناهج في الخلفية دون إبطاء التثبيت
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const path = './curriculum_chapter_quizzes.js';
      const bank = await caches.match(path, { cacheName: CACHE_NAME });
      if (bank) await (await caches.open(DATA_CACHE_NAME)).put(path, bank);
      return caches.keys();
    })().then((cacheNames) => {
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

  // لصفحات HTML والتنقل: Network-First مع no-cache لضمان وصول التحديثات فوراً وعدم بقاء النسخ القديمة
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

  // لملفات بيانات المناهج والرسوم التوضيحية وبنوك الاختبارات: المخزن المستقل DATA_CACHE_NAME (Cache-First)
  if (isCurriculumDataPath(url.pathname)) {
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
