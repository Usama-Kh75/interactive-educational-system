// =========================================================================
// حماية تقدم الطالب والإبلاغ عن خطأ
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

(function (global) {
  'use strict';

  const DAY_MS = 86400000;
  const BACKUP_AFTER_DAYS = 30;
  const SNOOZE_DAYS = 14;
  const MIN_LESSONS_FOR_REMINDER = 5;
  const LAST_BACKUP_KEY = 'last_backup_at';
  const SNOOZE_KEY = 'backup_snooze_until';

  const REPORT_TYPES = Object.freeze({
    text: 'نص أو شرح',
    answer: 'جواب أو حل',
    image: 'صورة أو رسم',
    app: 'شيء لا يعمل',
    other: 'غير ذلك'
  });

  // ---------------------------------------------------------------- دوال خالصة
  function countVisitedLessons(progress) {
    const map = progress && progress.visitedLessons;
    if (!map || typeof map !== 'object') return 0;
    return Object.values(map).reduce((n, list) => n + (Array.isArray(list) ? list.length : 0), 0);
  }

  function shouldRemindBackup({ lessonCount, lastBackupAt, snoozeUntil, now }) {
    if (!(lessonCount >= MIN_LESSONS_FOR_REMINDER)) return false;
    if (Date.parse(snoozeUntil) > now) return false;
    const last = Date.parse(lastBackupAt);
    return !(now - last < BACKUP_AFTER_DAYS * DAY_MS);
  }

  function describeLastBackup(lastBackupAt, now) {
    const last = Date.parse(lastBackupAt);
    if (Number.isNaN(last)) return 'لم تُؤخذ نسخة احتياطية بعد';
    const days = Math.max(0, Math.floor((now - last) / DAY_MS));
    let when = 'اليوم';
    if (days === 1) when = 'قبل يوم';
    else if (days === 2) when = 'قبل يومين';
    else if (days >= 3 && days <= 10) when = `قبل ${days} أيام`;
    else if (days > 10) when = `قبل ${days} يوماً`;
    return 'آخر تصدير لنسخة احتياطية: ' + when;
  }

  function plainText(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/<\/?(?:b|i|u|em|strong|br|span|div|p|sub|sup|mark|code|small|ul|ol|li)(?:\s+[\w-]+\s*=\s*(?:"[^"]*"|'[^']*'))*\s*\/?>/gi, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/\*\*/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // البلاغ من الدرس يذكر مدى صفحاته لا أولها، فالدرس يُعرض كله معاً
  function lessonPages(lesson) {
    const l = lesson || {};
    const pages = [l.page].concat((l.chunks || []).map((ch) => ch.page)).map(Number).filter((n) => n > 0);
    if (!pages.length) return '';
    const first = Math.min(...pages);
    const last = Math.max(...pages);
    return first === last ? String(first) : `${first}–${last}`;
  }

  function buildReportText(ctx) {
    const c = ctx || {};
    const note = String(c.note || '').trim();
    const named = (title, id) => (title ? `${plainText(title)}${id ? ` (${id})` : ''}` : '');
    const rows = [
      ['النوع', REPORT_TYPES[c.type] || REPORT_TYPES.other],
      ['الصف', plainText(c.grade)],
      ['المادة', named(c.subject, c.currId)],
      ['الدرس', named(c.lessonTitle, c.lessonId)],
      [String(c.page || '').includes('–') ? 'الصفحات' : 'الصفحة', c.page ? String(c.page) : ''],
      [c.questionNumber ? `السؤال ${c.questionNumber}` : 'السؤال', plainText(c.questionText)],
      ['الملاحظة', note]
    ];
    return [`بلاغ عن خطأ — النظام التعليمي التفاعلي ${c.version || ''}`.trim()]
      // عزل القيم التي فيها لاتينية كي لا تنقلب علامة ترقيمها داخل سطر عربي
      .concat(rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${/[A-Za-z]/.test(v) ? `\u2068${v}\u2069` : v}`))
      .join('\n');
  }

  // ---------------------------------------------------------------- المتصفح
  function read(key) {
    return global.StorageService ? global.StorageService.get(key) : null;
  }

  function write(key, value) {
    if (global.StorageService) global.StorageService.set(key, value);
  }

  function el(id) {
    return global.document ? global.document.getElementById(id) : null;
  }

  function lessonCount() {
    return countVisitedLessons(global.StorageService ? global.StorageService.getJSON('progress_v1', null) : null);
  }

  function renderReminder() {
    const host = el('backupReminder');
    if (!host) return;
    host.classList.toggle('hidden', !shouldRemindBackup({
      lessonCount: lessonCount(),
      lastBackupAt: read(LAST_BACKUP_KEY),
      snoozeUntil: read(SNOOZE_KEY),
      now: Date.now()
    }));
  }

  async function renderProtectionStatus() {
    const lastEl = el('lastBackupStatus');
    if (lastEl) lastEl.textContent = describeLastBackup(read(LAST_BACKUP_KEY), Date.now());
    const statusEl = el('storageProtectionStatus');
    const button = el('protectStorageBtn');
    if (!statusEl) return;
    const storage = global.navigator && global.navigator.storage;
    let persisted = null;
    try {
      if (storage && storage.persisted) persisted = await storage.persisted();
    } catch {}
    if (persisted === true) {
      statusEl.textContent = '🛡️ التخزين محمي: لا يمسح المتصفح تقدمك من تلقاء نفسه.';
    } else if (persisted === false) {
      statusEl.textContent = '⚠️ التخزين غير محمي بعد: قد يمسحه المتصفح إذا امتلأ الجهاز. ثبّت التطبيق على الشاشة الرئيسية وخذ نسخة احتياطية.';
    } else {
      statusEl.textContent = 'هذا المتصفح لا يتيح حماية التخزين، فاعتمد على النسخة الاحتياطية.';
    }
    if (button) button.classList.toggle('hidden', persisted !== false);
  }

  async function protectStorage() {
    const storage = global.navigator && global.navigator.storage;
    try {
      if (storage && storage.persist) await storage.persist();
    } catch {}
    await renderProtectionStatus();
  }

  function markBackupDone() {
    write(LAST_BACKUP_KEY, new Date().toISOString());
    renderReminder();
    renderProtectionStatus();
  }

  function snoozeReminder() {
    write(SNOOZE_KEY, new Date(Date.now() + SNOOZE_DAYS * DAY_MS).toISOString());
    renderReminder();
  }

  function onTabShown(tabId) {
    if (tabId === 'dashboard') renderReminder();
    if (tabId === 'settings') renderProtectionStatus();
  }

  // ---------------------------------------------------------------- البلاغ
  let reportContext = null;

  function collectContext(questionId, question) {
    const data = global.appData || {};
    const quizMeta = global.currentQuizMeta || {};
    const inQuiz = questionId !== undefined && questionId !== null;
    const currId = Number((inQuiz && quizMeta.currId) || data.currentCurriculumId) || null;
    const curriculum = (data.curriculums || []).find((c) => Number(c.id) === currId);
    const gradeId = currId && typeof SubjectRegistry !== 'undefined' ? SubjectRegistry.getGradeIdForCurr(currId) : null;
    const grade = gradeId && typeof GradeRegistry !== 'undefined' ? GradeRegistry.getById(gradeId) : null;
    const ctx = {
      version: typeof CURRENT_VERSION_LABEL !== 'undefined' ? CURRENT_VERSION_LABEL : '',
      grade: grade ? grade.label : '',
      subject: curriculum ? curriculum.name : '',
      currId
    };

    if (inQuiz) {
      const questions = global.currentQuizQuestions || [];
      const index = questions.findIndex((q) => String(q.id) === String(questionId));
      const q = questions[index];
      if (q) {
        ctx.lessonTitle = q.lessonTitle || q.topic || quizMeta.title;
        ctx.lessonId = q.lessonId || null;
        ctx.page = q.page || null;
        ctx.questionNumber = index + 1;
        ctx.questionText = q.question;
      }
      return ctx;
    }

    // سؤال من خطوة «أتقن» ليس ضمن اختبار جارٍ
    if (question) {
      ctx.lessonTitle = question.lessonTitle;
      ctx.lessonId = question.lessonId;
      ctx.page = question.page || null;
      ctx.questionNumber = question.number;
      ctx.questionText = question.question;
      return ctx;
    }

    const chapters = (curriculum && curriculum.chapters) || [];
    for (const chapter of chapters) {
      const lesson = (chapter.lessons || []).find((l) => Number(l.id) === Number(data.currentLessonId));
      if (lesson) {
        ctx.lessonTitle = lesson.title;
        ctx.lessonId = lesson.id;
        ctx.page = lessonPages(lesson);
        break;
      }
    }
    return ctx;
  }

  function currentReportText() {
    const type = el('reportType');
    const note = el('reportNote');
    return buildReportText({
      ...reportContext,
      type: type ? type.value : 'other',
      note: note ? note.value : ''
    });
  }

  function refreshReportPreview() {
    const preview = el('reportPreview');
    if (preview) preview.value = currentReportText();
  }

  function openReport(questionId, question) {
    const modal = el('reportErrorModal');
    if (!modal) return;
    reportContext = collectContext(questionId, question);
    const type = el('reportType');
    const note = el('reportNote');
    const status = el('reportStatus');
    if (type) type.value = reportContext.questionText ? 'answer' : 'text';
    if (note) note.value = '';
    if (status) status.textContent = '';
    const share = el('shareReportBtn');
    if (share) share.classList.toggle('hidden', !(global.navigator && global.navigator.share));
    refreshReportPreview();
    modal.classList.remove('hidden');
  }

  function closeReport() {
    const modal = el('reportErrorModal');
    if (modal) modal.classList.add('hidden');
  }

  async function copyReport() {
    const status = el('reportStatus');
    const preview = el('reportPreview');
    let copied = false;
    try {
      await global.navigator.clipboard.writeText(currentReportText());
      copied = true;
    } catch {
      if (preview) {
        preview.select();
        try { copied = global.document.execCommand('copy'); } catch {}
      }
    }
    if (status) {
      status.textContent = copied
        ? '✅ نُسخ البلاغ. الصقه في رسالة إلى مدرّسك أو إلى من أعطاك التطبيق.'
        : 'تعذّر النسخ. حدّد النص أعلاه وانسخه يدوياً.';
    }
  }

  async function shareReport() {
    try {
      await global.navigator.share({ title: 'بلاغ عن خطأ', text: currentReportText() });
    } catch (err) {
      if (!err || err.name !== 'AbortError') await copyReport();
    }
  }

  function init() {
    const note = el('reportNote');
    const type = el('reportType');
    if (note) note.addEventListener('input', refreshReportPreview);
    if (type) type.addEventListener('change', refreshReportPreview);
    renderReminder();
    renderProtectionStatus();
    // الطلب الصامت في متصفحات Chromium والتطبيق المثبّت فقط؛ غيرها يُظهر سؤالاً فيبقى بزر الإعدادات
    const nav = global.navigator;
    const installed = global.matchMedia && global.matchMedia('(display-mode: standalone)').matches;
    if (nav && (nav.userAgentData || installed)) protectStorage();
  }

  global.StudentSafety = {
    REPORT_TYPES,
    countVisitedLessons,
    shouldRemindBackup,
    describeLastBackup,
    lessonPages,
    buildReportText,
    renderReminder,
    renderProtectionStatus,
    protectStorage,
    markBackupDone,
    snoozeReminder,
    onTabShown,
    openReport,
    closeReport,
    copyReport,
    shareReport
  };

  if (global.document) {
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
