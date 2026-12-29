// =========================================================================
// أدوات تحصين الأمان والتنقية والتحقق من المدخلات (SecurityUtils)
// إعداد المهندس أسامة خليل هاشم
// المرحلة 5 من التحسين الهيكلي
// =========================================================================

(function (global) {
  'use strict';

  const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
  const FORBIDDEN_TAGS = new Set([
    'script', 'iframe', 'object', 'embed', 'applet', 'base', 'meta', 'link', 'form'
  ]);
  const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'formaction', 'poster']);

  const ALLOWED_THEME_MODES = new Set(['light', 'dark', 'auto']);
  const ALLOWED_FONT_SCALES = new Set(['normal', 'large', 'xlarge']);
  const ALLOWED_REDUCED_MOTION = new Set(['auto', 'true', 'false']);

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/`/g, '&#96;')
      .replace(/\r?\n/g, ' ');
  }

  function sanitizeUrl(url, options = {}) {
    const allowDataImage = Boolean(options && options.allowDataImage);
    const raw = String(url ?? '').trim();
    if (!raw) return '';

    // إزالة محارف التحكم والمسافات المخفية قبل فحص المخطط
    const compact = raw.replace(/[\u0000-\u0020\u007F]+/g, '');
    if (!compact) return '';

    if (compact.startsWith('#')) return raw;

    const schemeMatch = compact.match(/^([a-zA-Z][a-zA-Z0-9+.\-]*):/);
    if (!schemeMatch) {
      // مسارات نسبية أو جذرية محلية
      if (/^\/\//.test(compact)) return '';
      return raw;
    }

    const scheme = schemeMatch[1].toLowerCase();
    if (scheme === 'http' || scheme === 'https') {
      return raw;
    }
    if (scheme === 'data' && allowDataImage) {
      if (/^data:image\/(?:png|jpe?g|webp|gif|svg\+xml);/i.test(compact)) {
        return raw;
      }
      return '';
    }
    return '';
  }

  function cleanObject(value, depth = 0) {
    if (depth > 25) return null;
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) {
      return value.map((item) => cleanObject(item, depth + 1));
    }
    const clean = {};
    for (const key of Object.keys(value)) {
      if (FORBIDDEN_PROTO_KEYS.has(key)) continue;
      clean[key] = cleanObject(value[key], depth + 1);
    }
    return clean;
  }

  function sanitizeHtmlFallback(html) {
    let out = String(html ?? '');
    out = out.replace(/<(script|iframe|object|embed|applet|form)[^>]*>[\s\S]*?<\/\1>/gi, '');
    out = out.replace(/<(script|iframe|object|embed|applet|base|meta|link|form)\b[^>]*\/?>/gi, '');
    out = out.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    out = out.replace(/(href|src|xlink:href|formaction)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"']*\2/gi, '$1=""');
    out = out.replace(/(href|src|xlink:href|formaction)\s*=\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^\s>]*/gi, '$1=""');
    return out;
  }

  function sanitizeHtml(html, options = {}) {
    const raw = String(html ?? '');
    if (!raw) return '';
    const allowSvg = options.allowSvg !== false;
    const allowDataImage = Boolean(options.allowDataImage);

    const doc = global.document;
    if (!doc || typeof doc.createElement !== 'function') {
      return sanitizeHtmlFallback(raw);
    }

    const template = doc.createElement('template');
    template.innerHTML = raw;

    const walk = (node) => {
      const children = Array.from(node.childNodes || []);
      for (const child of children) {
        if (child.nodeType === 1) {
          const tag = (child.tagName || '').toLowerCase();
          if (FORBIDDEN_TAGS.has(tag) || (!allowSvg && tag === 'svg')) {
            child.remove();
            continue;
          }
          if (child.attributes) {
            for (const attr of Array.from(child.attributes)) {
              const attrName = attr.name.toLowerCase();
              if (attrName.startsWith('on')) {
                child.removeAttribute(attr.name);
                continue;
              }
              if (URL_ATTRS.has(attrName)) {
                const safe = sanitizeUrl(attr.value, { allowDataImage: allowDataImage || attrName === 'src' });
                if (!safe && attr.value && attr.value.trim()) {
                  child.removeAttribute(attr.name);
                } else if (safe !== attr.value) {
                  child.setAttribute(attr.name, safe);
                }
              }
            }
          }
          walk(child);
        }
      }
    };

    if (template.content) {
      walk(template.content);
      return template.innerHTML;
    }
    return sanitizeHtmlFallback(raw);
  }

  function setSafeHtml(el, html, options = {}) {
    if (!el) return;
    if (html === null || html === undefined || html === '') {
      el.textContent = '';
      return;
    }
    el.innerHTML = sanitizeHtml(html, options);
  }

  function setText(el, text) {
    if (!el) return;
    el.textContent = text === null || text === undefined ? '' : String(text);
  }

  function validateBackupPayload(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { ok: false, error: 'ملف النسخة الاحتياطية ليس كائناً صالحاً.' };
    }
    const clean = cleanObject(raw);
    if (!Array.isArray(clean.curriculums)) {
      return { ok: false, error: 'ملف النسخة الاحتياطية يفتقد قائمة المناهج.' };
    }
    if (clean.curriculums.length > 50) {
      return { ok: false, error: 'عدد المناهج في النسخة الاحتياطية يتجاوز الحد المسموح.' };
    }

    const curriculums = clean.curriculums
      .filter((c) => c && typeof c === 'object' && Number.isFinite(Number(c.id)))
      .map((c) => ({
        ...c,
        id: Number(c.id),
        name: typeof c.name === 'string' ? c.name.slice(0, 300) : '',
        subject: typeof c.subject === 'string' ? c.subject.slice(0, 200) : '',
        description: typeof c.description === 'string' ? c.description.slice(0, 2000) : '',
        chapters: Array.isArray(c.chapters) ? c.chapters : []
      }));

    if (curriculums.length === 0) {
      return { ok: false, error: 'لا توجد مناهج صالحة داخل النسخة الاحتياطية.' };
    }

    const out = {
      curriculums,
      currentCurriculumId: Number.isFinite(Number(clean.currentCurriculumId)) ? Number(clean.currentCurriculumId) : 3,
      currentLessonId: clean.currentLessonId !== undefined && clean.currentLessonId !== null ? Number(clean.currentLessonId) || clean.currentLessonId : null
    };

    if (typeof clean.gradeId === 'string' && /^[a-z0-9_-]{1,20}$/i.test(clean.gradeId.trim())) {
      out.gradeId = clean.gradeId.trim();
    }
    if (clean.lastByGrade && typeof clean.lastByGrade === 'object' && !Array.isArray(clean.lastByGrade)) {
      const lbg = {};
      Object.entries(clean.lastByGrade).forEach(([gk, gv]) => {
        if (!/^[a-z0-9_-]{1,20}$/i.test(gk) || !gv || typeof gv !== 'object' || Array.isArray(gv)) return;
        lbg[gk] = {
          currId: Number.isFinite(Number(gv.currId)) ? Number(gv.currId) : null,
          lessonId: gv.lessonId !== undefined && gv.lessonId !== null ? (Number(gv.lessonId) || String(gv.lessonId)) : null
        };
      });
      out.lastByGrade = lbg;
    }

    if (clean.preferences && typeof clean.preferences === 'object' && !Array.isArray(clean.preferences)) {
      const p = clean.preferences;
      const prefs = {};
      if (ALLOWED_THEME_MODES.has(p.themeMode)) prefs.themeMode = p.themeMode;
      if (typeof p.darkDimMedia === 'boolean') prefs.darkDimMedia = p.darkDimMedia;
      if (ALLOWED_FONT_SCALES.has(p.fontScale)) prefs.fontScale = p.fontScale;
      if (typeof p.highContrast === 'boolean') prefs.highContrast = p.highContrast;
      if (ALLOWED_REDUCED_MOTION.has(String(p.reducedMotion))) prefs.reducedMotion = String(p.reducedMotion);
      out.preferences = prefs;
    }

    if (clean.studentProfile && typeof clean.studentProfile === 'object' && !Array.isArray(clean.studentProfile)) {
      out.studentProfile = clean.studentProfile;
    }
    if (clean.progress && typeof clean.progress === 'object' && !Array.isArray(clean.progress)) {
      out.progress = clean.progress;
    }
    if (clean.flashcardsSRS && typeof clean.flashcardsSRS === 'object' && !Array.isArray(clean.flashcardsSRS)) {
      out.flashcardsSRS = clean.flashcardsSRS;
    }

    if (clean.lessonSteps && typeof clean.lessonSteps === 'object' && !Array.isArray(clean.lessonSteps) && global.LessonSteps) {
      out.lessonSteps = global.LessonSteps.sanitizeStore(clean.lessonSteps);
    }

    return { ok: true, data: out };
  }

  const SecurityUtils = {
    escapeHtml,
    escapeAttr,
    sanitizeUrl,
    cleanObject,
    sanitizeHtml,
    setSafeHtml,
    setText,
    validateBackupPayload
  };

  global.SecurityUtils = SecurityUtils;
})(typeof window !== 'undefined' ? window : globalThis);
