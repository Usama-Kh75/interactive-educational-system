// =========================================================================
// خدمة التخزين الموحّدة الآمنة (StorageService) — تمهيد IndexedDB
// إعداد المهندس أسامة خليل هاشم
// المرحلة 5 من التحسين الهيكلي
// =========================================================================

(function (global) {
  'use strict';

  const PREFIX = 'interactive_edu_';
  const DB_NAME = 'interactive_edu_db_v1';
  const DB_VERSION = 1;
  const STORE_NAME = 'kv_store';
  const PROBE_KEY = PREFIX + '__probe__';

  const memoryFallback = new Map();
  let _idbPromise = null;
  let _localStorageOk = null;

  function getLocalStorageRef() {
    try {
      return global.localStorage || null;
    } catch {
      return null;
    }
  }

  function toFullKey(name) {
    const raw = String(name || '');
    return raw.startsWith(PREFIX) ? raw : PREFIX + raw;
  }

  function toShortKey(fullKey) {
    const raw = String(fullKey || '');
    return raw.startsWith(PREFIX) ? raw.slice(PREFIX.length) : raw;
  }

  function isAvailable() {
    if (_localStorageOk !== null) return _localStorageOk;
    const ls = getLocalStorageRef();
    if (!ls) {
      _localStorageOk = false;
      return false;
    }
    try {
      ls.setItem(PROBE_KEY, '1');
      const v = ls.getItem(PROBE_KEY);
      ls.removeItem(PROBE_KEY);
      _localStorageOk = (v === '1');
    } catch {
      _localStorageOk = false;
    }
    return _localStorageOk;
  }

  function getRaw(rawKey) {
    const key = String(rawKey || '');
    if (!key) return null;
    const ls = getLocalStorageRef();
    if (ls) {
      try {
        const val = ls.getItem(key);
        if (val !== null && val !== undefined) return val;
      } catch {}
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : null;
  }

  function setRaw(rawKey, value) {
    const key = String(rawKey || '');
    if (!key) return false;
    const strVal = String(value);
    memoryFallback.set(key, strVal);
    const ls = getLocalStorageRef();
    if (ls) {
      try {
        ls.setItem(key, strVal);
        return true;
      } catch (e) {
        if (typeof console !== 'undefined' && console.warn) {
          console.warn('[StorageService] Falling back to memory for key:', key, e && e.name ? e.name : e);
        }
        return false;
      }
    }
    return false;
  }

  function removeRaw(rawKey) {
    const key = String(rawKey || '');
    if (!key) return;
    memoryFallback.delete(key);
    const ls = getLocalStorageRef();
    if (ls) {
      try {
        ls.removeItem(key);
      } catch {}
    }
  }

  function get(name, options) {
    let legacyKey = null;
    let defaultValue = null;
    if (typeof options === 'string') {
      legacyKey = options;
    } else if (options && typeof options === 'object') {
      legacyKey = options.legacyKey || null;
      if (Object.prototype.hasOwnProperty.call(options, 'defaultValue')) {
        defaultValue = options.defaultValue;
      }
    }

    const fullKey = toFullKey(name);
    const val = getRaw(fullKey);
    if (val !== null && val !== undefined) {
      return val;
    }

    if (legacyKey) {
      const oldVal = getRaw(legacyKey);
      if (oldVal !== null && oldVal !== undefined) {
        setRaw(fullKey, oldVal);
        removeRaw(legacyKey);
        return oldVal;
      }
    }
    return defaultValue;
  }

  function set(name, value) {
    const fullKey = toFullKey(name);
    return setRaw(fullKey, value);
  }

  function remove(name) {
    const fullKey = toFullKey(name);
    removeRaw(fullKey);
  }

  function getJSON(name, fallback = null, options = {}) {
    const raw = get(name, options);
    if (raw === null || raw === undefined || raw === '') return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function setJSON(name, value) {
    try {
      return set(name, JSON.stringify(value));
    } catch {
      return false;
    }
  }

  function keys() {
    const out = new Set();
    const ls = getLocalStorageRef();
    if (ls) {
      try {
        for (let i = 0; i < ls.length; i++) {
          const k = ls.key(i);
          if (k && k.startsWith(PREFIX) && k !== PROBE_KEY) {
            out.add(toShortKey(k));
          }
        }
      } catch {}
    }
    for (const k of memoryFallback.keys()) {
      if (k.startsWith(PREFIX) && k !== PROBE_KEY) {
        out.add(toShortKey(k));
      }
    }
    return Array.from(out).sort();
  }

  // يحذف مفاتيح بادئة التطبيق فقط لحماية التطبيقات المجاورة على الموقع المشترك
  function clearAppNamespace() {
    const appFullKeys = [];
    const ls = getLocalStorageRef();
    if (ls) {
      try {
        for (let i = 0; i < ls.length; i++) {
          const k = ls.key(i);
          if (k && k.startsWith(PREFIX)) appFullKeys.push(k);
        }
      } catch {}
    }
    for (const k of appFullKeys) {
      removeRaw(k);
    }
    for (const k of Array.from(memoryFallback.keys())) {
      if (k.startsWith(PREFIX)) memoryFallback.delete(k);
    }
    return appFullKeys.length;
  }

  function estimateUsageBytes() {
    let total = 0;
    const seen = new Set();
    const ls = getLocalStorageRef();
    if (ls) {
      try {
        for (let i = 0; i < ls.length; i++) {
          const k = ls.key(i);
          if (k && k.startsWith(PREFIX) && k !== PROBE_KEY) {
            const v = ls.getItem(k) || '';
            total += (k.length + v.length) * 2;
            seen.add(k);
          }
        }
      } catch {}
    }
    for (const [k, v] of memoryFallback.entries()) {
      if (k.startsWith(PREFIX) && k !== PROBE_KEY && !seen.has(k)) {
        total += (k.length + String(v).length) * 2;
      }
    }
    return total;
  }

  function exportNamespace() {
    const out = {};
    for (const shortKey of keys()) {
      out[shortKey] = get(shortKey);
    }
    return out;
  }

  // -----------------------------------------------------------------------
  // محوّل IndexedDB غير المتزامن (يمهّد لنقل البيانات الثقيلة بأمان أوفلاين)
  // -----------------------------------------------------------------------
  const idb = {
    isSupported() {
      try {
        return Boolean(global.indexedDB && typeof global.indexedDB.open === 'function');
      } catch {
        return false;
      }
    },
    open() {
      if (!idb.isSupported()) return Promise.reject(new Error('IndexedDB unavailable'));
      if (_idbPromise) return _idbPromise;
      _idbPromise = new Promise((resolve, reject) => {
        try {
          const req = global.indexedDB.open(DB_NAME, DB_VERSION);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
              db.createObjectStore(STORE_NAME);
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => {
            _idbPromise = null;
            reject(req.error || new Error('IndexedDB open failed'));
          };
        } catch (err) {
          _idbPromise = null;
          reject(err);
        }
      });
      return _idbPromise;
    }
  };

  async function getAsync(name, fallback = null) {
    const fullKey = toFullKey(name);
    if (idb.isSupported()) {
      try {
        const db = await idb.open();
        const val = await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(fullKey);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        if (val !== undefined && val !== null) return val;
      } catch {}
    }
    const syncVal = getRaw(fullKey);
    return syncVal !== null && syncVal !== undefined ? syncVal : fallback;
  }

  async function setAsync(name, value) {
    const fullKey = toFullKey(name);
    const strVal = typeof value === 'string' ? value : String(value);
    if (idb.isSupported()) {
      try {
        const db = await idb.open();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error);
          tx.objectStore(STORE_NAME).put(strVal, fullKey);
        });
        memoryFallback.set(fullKey, strVal);
        return true;
      } catch {}
    }
    return setRaw(fullKey, strVal);
  }

  async function removeAsync(name) {
    const fullKey = toFullKey(name);
    removeRaw(fullKey);
    if (idb.isSupported()) {
      try {
        const db = await idb.open();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error);
          tx.objectStore(STORE_NAME).delete(fullKey);
        });
      } catch {}
    }
  }

  async function getJSONAsync(name, fallback = null) {
    const raw = await getAsync(name, null);
    if (raw === null || raw === undefined || raw === '') return fallback;
    if (typeof raw === 'object') return raw;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  async function setJSONAsync(name, value) {
    try {
      return await setAsync(name, JSON.stringify(value));
    } catch {
      return false;
    }
  }

  const StorageService = {
    PREFIX,
    DB_NAME,
    STORE_NAME,
    toFullKey,
    toShortKey,
    isAvailable,
    get,
    set,
    remove,
    getRaw,
    setRaw,
    removeRaw,
    getJSON,
    setJSON,
    keys,
    clearAppNamespace,
    estimateUsageBytes,
    exportNamespace,
    idb,
    getAsync,
    setAsync,
    removeAsync,
    getJSONAsync,
    setJSONAsync
  };

  global.StorageService = StorageService;
})(typeof window !== 'undefined' ? window : globalThis);
