const CACHE_NAME = 'interactive-edu-pwa-v6.6.0';
const IMAGES_CACHE_NAME = 'interactive-edu-pwa-images-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './version.json',
  './css/styles.css',
  './js/config.js',
  './js/loader.js',
  './js/inline_diagrams.js',
  './js/theme.js',
  './js/audio.js',
  './js/navigation.js',
  './js/dashboard.js',
  './js/study.js',
  './js/tutor.js',
  './js/grammar.js',
  './js/quizzes.js',
  './js/exams.js',
  './js/modals.js',
  './js/a11y.js',
  './js/search.js',
  './js/reports.js',
  './js/app.js',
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
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-icon-512.png',
  './icons/icon.svg',
  './book_images/atmosphere_classroom.jpeg',
  './book_images/atmosphere_library.jpeg',
  './book_images/atmosphere_exam.jpeg',
  './book_images/atmosphere_digital_library.jpeg'
];

// تثبيت Service Worker وتخزين الموارد الأساسية فوراً مع فرض جلب أحدث نسخة بدون كاش
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Caching core PWA assets with reload:', CACHE_NAME);
      return Promise.all(
        ASSETS_TO_CACHE.map((url) => {
          const req = new Request(url, { cache: 'reload' });
          return fetch(req).then((res) => {
            if (res.ok) return cache.put(url, res);
            throw new Error(`Failed to fetch ${url} (status: ${res.status})`);
          });
        })
      );
    })
  );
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
        const shellAssets = [
          './index.html',
          './css/styles.css',
          './js/config.js',
          './js/loader.js',
          './js/inline_diagrams.js',
          './js/theme.js',
          './js/audio.js',
          './js/navigation.js',
          './js/dashboard.js',
          './js/study.js',
          './js/tutor.js',
          './js/grammar.js',
          './js/quizzes.js',
          './js/exams.js',
          './js/modals.js',
          './js/a11y.js',
          './js/search.js',
          './js/reports.js',
          './js/app.js'
        ];
        const c = await caches.open(CACHE_NAME);
        await Promise.all(shellAssets.map(async (assetUrl) => {
          const res = await fetch(assetUrl, { cache: 'reload' });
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

// تفعيل وإزالة الكاش القديم فوراً دون انتظار إغلاق التبويبات
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          // المخازن مشتركة بين كل تطبيقات usama-kh75.github.io: يُحذف القديم من مخازن هذا التطبيق وحده مع الحفاظ على مخزن الصور الثابت
          if (cache.startsWith('interactive-edu-pwa-') && cache !== CACHE_NAME && cache !== IMAGES_CACHE_NAME) {
            console.log('[Service Worker] Removing old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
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

  // لباقي الموارد الثابتة (بيانات المناهج والأيقونات): Cache-First ضمن مخزن هذا التطبيق فقط مع تحديث بالخلفية
  event.respondWith(
    caches.match(event.request, { cacheName: CACHE_NAME }).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, networkResponse);
            });
          }
        }).catch(() => {/* Offline */});
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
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
