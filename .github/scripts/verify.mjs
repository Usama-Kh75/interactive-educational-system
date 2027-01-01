#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');

const SW_BEGIN_MARKER = '// BEGIN DATA_ASSET_REVISIONS (auto-synced by .github/scripts/verify.mjs --sync-sw-hashes)';
const SW_END_MARKER = '// END DATA_ASSET_REVISIONS';

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function fileExists(relPath) {
  const full = path.join(ROOT, relPath);
  return fs.existsSync(full) && fs.statSync(full).isFile();
}

function sha256Short(relPath) {
  const full = path.join(ROOT, relPath);
  const text = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 12);
}

function evaluateServiceWorker(swSource) {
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
    fetch: () => Promise.reject(new Error('fetch disabled in static verify'))
  };
  vm.createContext(sandbox);
  const wrapped = `${swSource}\n;({ CACHE_NAME, DATA_CACHE_NAME, IMAGES_CACHE_NAME, APP_SHELL_ASSETS, CURRICULUM_DATA_ASSETS, DATA_ASSET_REVISIONS });`;
  return vm.runInContext(wrapped, sandbox, { filename: 'sw.js' });
}

function syncSwHashes() {
  const swPath = path.join(ROOT, 'sw.js');
  const swSource = fs.readFileSync(swPath, 'utf8');
  const beginIdx = swSource.indexOf(SW_BEGIN_MARKER);
  const endIdx = swSource.indexOf(SW_END_MARKER);
  if (beginIdx === -1 || endIdx === -1 || endIdx < beginIdx) {
    console.error('❌ Could not find DATA_ASSET_REVISIONS markers in sw.js');
    process.exit(1);
  }

  const swMeta = evaluateServiceWorker(swSource);
  const lines = [];
  const entries = [];
  for (const asset of swMeta.CURRICULUM_DATA_ASSETS) {
    const cleanRel = asset.replace(/^\.\//, '');
    if (!fileExists(cleanRel)) {
      console.error(`❌ Missing curriculum data asset listed in sw.js: ${asset}`);
      process.exit(1);
    }
    const hash = sha256Short(cleanRel);
    lines.push(`  '${asset}': '${hash}'`);
    entries.push([asset, hash]);
  }

  const replacement = `${SW_BEGIN_MARKER}\nconst DATA_ASSET_REVISIONS = Object.freeze({\n${lines.join(',\n')}\n});\n${SW_END_MARKER}`;
  const updated = swSource.slice(0, beginIdx) + replacement + swSource.slice(endIdx + SW_END_MARKER.length);
  fs.writeFileSync(swPath, updated, 'utf8');

  console.log(`✅ Synced ${entries.length} curriculum data hashes in sw.js:`);
  for (const [asset, hash] of entries) {
    console.log(`   ${asset}: ${hash}`);
  }
}

const BOOK_MANIFEST_PATH = 'js/book_manifest.js';

// يبني بيان صور الكتب من القرص، ويعيد معه الصفحات الناقصة
function buildBookManifest() {
  const sandbox = { window: { location: { protocol: 'file:', hostname: '' } }, console: { log() {}, warn() {}, error() {} } };
  vm.createContext(sandbox);
  const registry = vm.runInContext(`${readText('js/config.js')}\n;SUBJECT_REGISTRY`, sandbox, { filename: 'js/config.js' });
  const missing = [];
  const rows = [];
  for (const s of [...registry].sort((a, b) => a.id - b.id)) {
    if (s.hasScannedPages === false) continue;
    let bytes = 0;
    const addPages = (folder, count) => {
      for (let p = 1; p <= (Number(count) || 0); p++) {
        const rel = path.posix.join('book_images', folder || '', `page_${p}.webp`);
        if (fileExists(rel)) bytes += fs.statSync(path.join(ROOT, rel)).size;
        else missing.push(rel);
      }
    };
    addPages(s.image_folder, s.pagesCount);
    if (s.activity_image_folder) addPages(s.activity_image_folder, s.activityPagesCount);

    const figDir = path.join(ROOT, 'book_images', s.image_folder || '', 'fig');
    const figs = fs.existsSync(figDir)
      ? fs.readdirSync(figDir).filter((f) => f.endsWith('.webp')).sort()
      : [];
    for (const f of figs) bytes += fs.statSync(path.join(figDir, f)).size;
    rows.push(`  ${s.id}: { bytes: ${bytes}, figs: [${figs.map((f) => `'${f.slice(0, -5)}'`).join(', ')}] }`);
  }
  const source = [
    '// =========================================================================',
    '// بيان صور الكتب (مولَّد: node .github/scripts/verify.mjs --sync-books)',
    '// إعداد المهندس أسامة خليل هاشم',
    '// =========================================================================',
    'window.BOOK_MANIFEST = Object.freeze({',
    rows.join(',\n'),
    '});',
    ''
  ].join('\n');
  return { source, missing, count: rows.length };
}

function syncBookManifest() {
  const { source, missing, count } = buildBookManifest();
  if (missing.length) {
    console.error(`❌ Missing book pages (${missing.length}): ${missing.slice(0, 5).join(', ')}`);
    process.exit(1);
  }
  fs.writeFileSync(path.join(ROOT, BOOK_MANIFEST_PATH), source, 'utf8');
  console.log(`✅ Wrote ${BOOK_MANIFEST_PATH} for ${count} books`);
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractElementInnerTextById(html, id) {
  const re = new RegExp(`id="${escapeRegExp(id)}"[^>]*>([^<]*)<`);
  const match = html.match(re);
  return match ? match[1] : null;
}

function runVerification() {
  const errors = [];
  const fail = (msg) => errors.push(msg);

  // 1. JSON syntax + version consistency across 5 files
  let versionData = null;
  let manifestData = null;
  try {
    versionData = JSON.parse(readText('version.json'));
  } catch (e) {
    fail(`[JSON] Invalid version.json: ${e.message}`);
  }
  try {
    manifestData = JSON.parse(readText('manifest.json'));
    if (!manifestData || typeof manifestData !== 'object') {
      fail('[JSON] manifest.json must be a JSON object');
    }
  } catch (e) {
    fail(`[JSON] Invalid manifest.json: ${e.message}`);
  }

  const configSource = readText('js/config.js');
  const swSource = readText('sw.js');
  const indexHtml = readText('index.html');
  const readmeText = readText('README.md');

  let swMeta = null;
  try {
    swMeta = evaluateServiceWorker(swSource);
  } catch (e) {
    fail(`[SW] Failed to evaluate sw.js in sandbox: ${e.message}`);
  }

  if (versionData && swMeta) {
    const ver = versionData.version;
    const expectedLabel = `v${ver}`;
    if (!ver || typeof ver !== 'string') {
      fail('[Version] version.json missing string field "version"');
    }
    if (versionData.versionLabel !== expectedLabel) {
      fail(`[Version] version.json versionLabel (${versionData.versionLabel}) !== ${expectedLabel}`);
    }
    if (!versionData.featuresVersion || typeof versionData.featuresVersion !== 'string') {
      fail('[Version] version.json missing string field "featuresVersion"');
    }

    const extractConst = (name) => {
      const m = configSource.match(new RegExp(`const\\s+${name}\\s*=\\s*'([^']+)'`));
      return m ? m[1] : null;
    };
    const cfgVer = extractConst('CURRENT_VERSION');
    const cfgLabel = extractConst('CURRENT_VERSION_LABEL');
    const cfgFeat = extractConst('CURRENT_FEATURES_VERSION');
    const cfgSys = extractConst('SYSTEM_VERSION');

    if (cfgVer !== ver) fail(`[Version] js/config.js CURRENT_VERSION (${cfgVer}) !== ${ver}`);
    if (cfgLabel !== expectedLabel) fail(`[Version] js/config.js CURRENT_VERSION_LABEL (${cfgLabel}) !== ${expectedLabel}`);
    if (cfgFeat !== versionData.featuresVersion) {
      fail(`[Version] js/config.js CURRENT_FEATURES_VERSION (${cfgFeat}) !== ${versionData.featuresVersion}`);
    }
    if (cfgSys !== expectedLabel) fail(`[Version] js/config.js SYSTEM_VERSION (${cfgSys}) !== ${expectedLabel}`);

    const expectedCacheName = `interactive-edu-pwa-v${ver}`;
    if (swMeta.CACHE_NAME !== expectedCacheName) {
      fail(`[Version] sw.js CACHE_NAME (${swMeta.CACHE_NAME}) !== ${expectedCacheName}`);
    }

    for (const id of ['headerVersionBadge', 'updateNewVersionBadge', 'whatsNewModalTitle', 'whatsNewModalVersionBadge']) {
      const txt = extractElementInnerTextById(indexHtml, id);
      if (!txt || !txt.includes(expectedLabel)) {
        fail(`[Version] index.html #${id} text (${txt}) does not include ${expectedLabel}`);
      }
    }

    const readmeTop = readmeText.split(/\r?\n/).slice(0, 10).join('\n');
    if (!readmeTop.includes(`\`${expectedLabel}\``)) {
      fail(`[Version] README.md header does not include \`${expectedLabel}\``);
    }
  }
  console.log('✓ Check 1: Version consistency & JSON parsing checked');

  // 2. JavaScript syntax integrity
  const jsFiles = fs.readdirSync(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js')).sort().map((f) => `js/${f}`);
  const curriculumFiles = fs.readdirSync(ROOT).filter((f) => /^curriculum_.*\.js$/.test(f)).sort();
  const syntaxTargets = ['sw.js', ...jsFiles, ...curriculumFiles];
  for (const rel of syntaxTargets) {
    try {
      new vm.Script(readText(rel), { filename: rel });
    } catch (e) {
      fail(`[Syntax] ${rel}: ${e.message}`);
    }
  }
  console.log(`✓ Check 2: JS syntax validated across ${syntaxTargets.length} files`);

  // 3. Service Worker cache integrity & SHA-256 hash parity
  if (swMeta) {
    const shellSet = new Set(swMeta.APP_SHELL_ASSETS);
    for (const asset of swMeta.APP_SHELL_ASSETS) {
      if (asset === './') continue;
      const cleanRel = asset.replace(/^\.\//, '');
      if (!fileExists(cleanRel)) {
        fail(`[SW] APP_SHELL_ASSETS missing file on disk: ${asset}`);
      }
    }

    const htmlCssRefs = [...indexHtml.matchAll(/href="(css\/[^"]+)"/g)].map((m) => `./${m[1]}`);
    const htmlJsRefs = [...indexHtml.matchAll(/src="(js\/[^"]+)"/g)].map((m) => `./${m[1]}`);
    const loaderSource = readText('js/loader.js');
    const lazyMatch = loaderSource.match(/const\s+OPTIONAL_MODULES\s*=\s*\{([\s\S]*?)\n  \};/);
    const lazyRefs = lazyMatch
      ? [...lazyMatch[1].matchAll(/src:\s*'((?:js|css)\/[^']+)'/g)].map((m) => `./${m[1]}`)
      : [];
    if (!lazyMatch) {
      fail('[SW] Could not parse OPTIONAL_MODULES in js/loader.js');
    }

    for (const ref of new Set([...htmlCssRefs, ...htmlJsRefs, ...lazyRefs])) {
      if (!shellSet.has(ref)) {
        fail(`[SW] Asset referenced by index.html/loader.js missing from APP_SHELL_ASSETS: ${ref}`);
      }
    }

    const dataSet = new Set(swMeta.CURRICULUM_DATA_ASSETS);
    for (const asset of swMeta.CURRICULUM_DATA_ASSETS) {
      const cleanRel = asset.replace(/^\.\//, '');
      if (!fileExists(cleanRel)) {
        fail(`[SW] CURRICULUM_DATA_ASSETS missing file on disk: ${asset}`);
        continue;
      }
      const actualHash = sha256Short(cleanRel);
      const declaredHash = swMeta.DATA_ASSET_REVISIONS && swMeta.DATA_ASSET_REVISIONS[asset];
      if (!declaredHash) {
        fail(`[SW] Missing DATA_ASSET_REVISIONS entry for ${asset}. Run: node .github/scripts/verify.mjs --sync-sw-hashes`);
      } else if (declaredHash !== actualHash) {
        fail(`[SW] Hash mismatch for ${asset}: sw.js has ${declaredHash}, actual is ${actualHash}. Run: node .github/scripts/verify.mjs --sync-sw-hashes`);
      }
    }

    for (const f of curriculumFiles) {
      const asset = `./${f}`;
      if (!dataSet.has(asset)) {
        fail(`[SW] Root curriculum file missing from CURRICULUM_DATA_ASSETS: ${asset}`);
      }
    }

    if (swMeta.DATA_ASSET_REVISIONS) {
      for (const revKey of Object.keys(swMeta.DATA_ASSET_REVISIONS)) {
        if (!dataSet.has(revKey)) {
          fail(`[SW] Extra key in DATA_ASSET_REVISIONS not in CURRICULUM_DATA_ASSETS: ${revKey}`);
        }
      }
    }
  }
  console.log('✓ Check 3: Service Worker cache manifest & SHA-256 hashes checked');

  // 4. Curriculum data, quiz banks, hints, and diagrams integrity
  const sandbox = { window: {} };
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  for (const f of curriculumFiles) {
    try {
      vm.runInContext(readText(f), sandbox, { filename: f });
    } catch (e) {
      fail(`[Curriculum] Runtime load error in ${f}: ${e.message}`);
    }
  }
  const w = sandbox.window;
  const curriculumMap = {
    3: ['CURRICULUM_DATA', w.CURRICULUM_DATA],
    4: ['ARABIC_CURRICULUM_P1', w.ARABIC_CURRICULUM_P1],
    5: ['ARABIC_CURRICULUM_P2', w.ARABIC_CURRICULUM_P2],
    6: ['ISLAMIC_CURRICULUM', w.ISLAMIC_CURRICULUM],
    7: ['PHYSICS_CURRICULUM', w.PHYSICS_CURRICULUM],
    8: ['MATH_CURRICULUM', w.MATH_CURRICULUM],
    9: ['SOCIAL_CURRICULUM', w.SOCIAL_CURRICULUM],
    10: ['CHEMISTRY_CURRICULUM', w.CHEMISTRY_CURRICULUM],
    11: ['BIOLOGY_CURRICULUM', w.BIOLOGY_CURRICULUM],
    501: ['G5_SCIENCE_CURRICULUM', w.G5_SCIENCE_CURRICULUM],
    502: ['G5_MATH_CURRICULUM', w.G5_MATH_CURRICULUM],
    503: ['G5_ENGLISH_CURRICULUM', w.G5_ENGLISH_CURRICULUM],
    504: ['G5_ARABIC_GRAMMAR_CURRICULUM', w.G5_ARABIC_GRAMMAR_CURRICULUM],
    505: ['G5_ARABIC_READING_CURRICULUM', w.G5_ARABIC_READING_CURRICULUM],
    506: ['G5_ISLAMIC_CURRICULUM', w.G5_ISLAMIC_CURRICULUM],
    507: ['G5_SOCIAL_CURRICULUM', w.G5_SOCIAL_CURRICULUM]
  };

  const validChapters = new Map();
  const validLessons = new Map();

  for (const [idStr, [globalName, chapters]] of Object.entries(curriculumMap)) {
    const currId = Number(idStr);
    if (!Array.isArray(chapters) || chapters.length === 0) {
      fail(`[Curriculum] ${globalName} (id=${currId}) must be a non-empty array`);
      continue;
    }
    const chIds = new Set();
    const lIds = new Set();
    for (const ch of chapters) {
      if (ch == null || ch.id == null) {
        fail(`[Curriculum] ${globalName} has chapter without id`);
        continue;
      }
      const chId = Number(ch.id);
      if (chIds.has(chId)) {
        fail(`[Curriculum] ${globalName} has duplicate chapter id: ${chId}`);
      }
      chIds.add(chId);
      if (!Array.isArray(ch.lessons) || ch.lessons.length === 0) {
        fail(`[Curriculum] ${globalName} chapter ${chId} has no lessons`);
        continue;
      }
      for (const l of ch.lessons) {
        if (l == null || l.id == null) {
          fail(`[Curriculum] ${globalName} chapter ${chId} has lesson without id`);
          continue;
        }
        const lid = Number(l.id);
        if (lIds.has(lid)) {
          fail(`[Curriculum] ${globalName} has duplicate lesson id: ${lid}`);
        }
        lIds.add(lid);
      }
    }
    validChapters.set(currId, chIds);
    validLessons.set(currId, lIds);
  }

  const seenQuestionIds = new Set();
  const validateQuestion = (label, q) => {
    if (!q || typeof q.question !== 'string' || !q.question.trim()) {
      fail(`[Quiz] ${label}: missing or empty question text`);
      return;
    }
    if (!Array.isArray(q.options) || q.options.length < 2) {
      fail(`[Quiz] ${label}: options must be an array with at least 2 items`);
      return;
    }
    if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= q.options.length) {
      fail(`[Quiz] ${label}: invalid correct index (${q.correct}) for ${q.options.length} options`);
    }
    if (q.id != null) {
      if (seenQuestionIds.has(q.id)) {
        fail(`[Quiz] ${label}: duplicate question id ${q.id}`);
      }
      seenQuestionIds.add(q.id);
    }
  };

  if (!w.CHAPTER_QUIZZES || typeof w.CHAPTER_QUIZZES !== 'object') {
    fail('[Quiz] Missing CHAPTER_QUIZZES');
  } else {
    for (const currId of Object.keys(curriculumMap).map(Number)) {
      const chMap = w.CHAPTER_QUIZZES[currId] || w.CHAPTER_QUIZZES[String(currId)];
      if (!chMap || typeof chMap !== 'object' || Object.keys(chMap).length === 0) {
        fail(`[Quiz] CHAPTER_QUIZZES missing subject ${currId}`);
        continue;
      }
      for (const [chIdStr, chObj] of Object.entries(chMap)) {
        const chId = Number(chIdStr);
        if (!validChapters.get(currId)?.has(chId)) {
          fail(`[Quiz] CHAPTER_QUIZZES[${currId}][${chIdStr}]: unknown chapter id`);
        }
        const qs = chObj && chObj.questions;
        if (!Array.isArray(qs)) {
          fail(`[Quiz] CHAPTER_QUIZZES[${currId}][${chIdStr}]: questions must be an array`);
          continue;
        }
        qs.forEach((q, idx) => {
          const label = `CHAPTER_QUIZZES[${currId}][${chIdStr}].questions[${idx}] (id=${q?.id})`;
          validateQuestion(label, q);
          if (q && q.lessonId != null && !validLessons.get(currId)?.has(Number(q.lessonId))) {
            fail(`[Quiz] ${label}: unknown lessonId ${q.lessonId}`);
          }
        });
      }
    }
  }

  if (!w.LESSON_QUESTION_BANK || typeof w.LESSON_QUESTION_BANK !== 'object') {
    fail('[Quiz] Missing LESSON_QUESTION_BANK');
  } else {
    for (const [lidStr, entry] of Object.entries(w.LESSON_QUESTION_BANK)) {
      const lid = Number(lidStr);
      const currId = Number(entry && entry.currId);
      if (!validLessons.get(currId)?.has(lid)) {
        fail(`[Quiz] LESSON_QUESTION_BANK[${lidStr}]: unknown lesson id for currId=${currId}`);
      }
      const qs = entry && entry.questions;
      if (!Array.isArray(qs)) {
        fail(`[Quiz] LESSON_QUESTION_BANK[${lidStr}]: questions must be an array`);
        continue;
      }
      qs.forEach((q, idx) => {
        validateQuestion(`LESSON_QUESTION_BANK[${lidStr}].questions[${idx}] (id=${q?.id})`, q);
      });
    }
  }

  if (!w.LESSON_PRACTICE || typeof w.LESSON_PRACTICE !== 'object') {
    fail('[Quiz] Missing LESSON_PRACTICE');
  } else {
    for (const [lidStr, item] of Object.entries(w.LESSON_PRACTICE)) {
      const lid = Number(lidStr);
      if (!Array.isArray(item) || item.length < 7) {
        fail(`[Quiz] LESSON_PRACTICE[${lidStr}]: expected tuple array of length >= 7`);
        continue;
      }
      const currId = Number(item[0]);
      const question = item[2];
      const options = [item[3], item[4], item[5]];
      if (!validLessons.get(currId)?.has(lid)) {
        fail(`[Quiz] LESSON_PRACTICE[${lidStr}]: unknown lesson id for currId=${currId}`);
      }
      if (typeof question !== 'string' || !question.trim()) {
        fail(`[Quiz] LESSON_PRACTICE[${lidStr}]: empty question text`);
      }
      if (options.some((opt) => typeof opt !== 'string' || !opt.trim())) {
        fail(`[Quiz] LESSON_PRACTICE[${lidStr}]: options must be non-empty strings`);
      }
    }
  }

  if (!w.ENGLISH_EXERCISE_HINTS || typeof w.ENGLISH_EXERCISE_HINTS !== 'object' || Object.keys(w.ENGLISH_EXERCISE_HINTS).length === 0) {
    fail('[Hints] Missing or empty ENGLISH_EXERCISE_HINTS');
  } else {
    for (const [key, val] of Object.entries(w.ENGLISH_EXERCISE_HINTS)) {
      if (!val || typeof val.hint !== 'string' || !val.hint.trim()) {
        fail(`[Hints] ENGLISH_EXERCISE_HINTS.${key} missing non-empty "hint"`);
      }
    }
  }

  if (!w.MATH_EXERCISE_HINTS || typeof w.MATH_EXERCISE_HINTS !== 'object' || Object.keys(w.MATH_EXERCISE_HINTS).length === 0) {
    fail('[Hints] Missing or empty MATH_EXERCISE_HINTS');
  } else if (Array.isArray(w.MATH_CURRICULUM)) {
    const mathExQuestionCounts = new Map();
    const requiredMathChapters = new Set([801, 802, 803, 804, 805, 806, 807]);
    const requiredMathExIds = new Set();
    for (const ch of w.MATH_CURRICULUM) {
      const chId = Number(ch.id);
      for (const l of (ch.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              mathExQuestionCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (requiredMathChapters.has(chId)) requiredMathExIds.add(ex.id);
            }
          }
        }
      }
    }
    for (const exId of requiredMathExIds) {
      if (!Object.prototype.hasOwnProperty.call(w.MATH_EXERCISE_HINTS, exId)) {
        fail(`[Hints] MATH_EXERCISE_HINTS missing required exercise (Ch 1–7): ${exId}`);
      }
    }
    for (const [key, val] of Object.entries(w.MATH_EXERCISE_HINTS)) {
      if (!mathExQuestionCounts.has(key)) {
        fail(`[Hints] MATH_EXERCISE_HINTS has unknown exercise id: ${key}`);
      }
      if (!val || typeof val.hint !== 'string' || !val.hint.trim()) {
        fail(`[Hints] MATH_EXERCISE_HINTS.${key} missing non-empty "hint"`);
      }
      if (!val || typeof val.nextHint !== 'string' || !val.nextHint.trim()) {
        fail(`[Hints] MATH_EXERCISE_HINTS.${key} missing non-empty "nextHint"`);
      }
      if (!val || typeof val.focus !== 'string' || !val.focus.trim()) {
        fail(`[Hints] MATH_EXERCISE_HINTS.${key} missing non-empty "focus"`);
      }
    }

    if (w.MATH_QUESTION_HINTS && typeof w.MATH_QUESTION_HINTS === 'object') {
      for (const [qKey, val] of Object.entries(w.MATH_QUESTION_HINTS)) {
        const match = qKey.match(/^(.+):(\d+)$/);
        if (!match) {
          fail(`[Hints] MATH_QUESTION_HINTS has invalid key format (expected exId:qIdx): ${qKey}`);
          continue;
        }
        const exId = match[1];
        const qIdx = Number(match[2]);
        if (!mathExQuestionCounts.has(exId)) {
          fail(`[Hints] MATH_QUESTION_HINTS references unknown exercise id: ${qKey}`);
          continue;
        }
        const qCount = mathExQuestionCounts.get(exId);
        if (!Number.isInteger(qIdx) || qIdx < 0 || qIdx >= qCount) {
          fail(`[Hints] MATH_QUESTION_HINTS index out of range (${qIdx} not in 0..${qCount - 1}): ${qKey}`);
          continue;
        }
        if (!val || typeof val !== 'object') {
          fail(`[Hints] MATH_QUESTION_HINTS.${qKey} must be an object`);
          continue;
        }
        for (const field of ['hint', 'nextHint', 'focus']) {
          if (Object.prototype.hasOwnProperty.call(val, field)) {
            if (typeof val[field] !== 'string' || !val[field].trim()) {
              fail(`[Hints] MATH_QUESTION_HINTS.${qKey} has empty "${field}"`);
            }
          }
        }
      }
    }
  }

  if (!w.PHYSICS_EXERCISE_HINTS || typeof w.PHYSICS_EXERCISE_HINTS !== 'object' || Object.keys(w.PHYSICS_EXERCISE_HINTS).length === 0) {
    fail('[Hints] Missing or empty PHYSICS_EXERCISE_HINTS');
  } else if (Array.isArray(w.PHYSICS_CURRICULUM)) {
    const physicsExQuestionCounts = new Map();
    const requiredPhysicsChapters = new Set([701, 702, 703, 704, 705, 706]);
    const requiredPhysicsExIds = new Set();
    for (const ch of w.PHYSICS_CURRICULUM) {
      const chId = Number(ch.id);
      for (const l of (ch.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              physicsExQuestionCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (requiredPhysicsChapters.has(chId)) requiredPhysicsExIds.add(ex.id);
            }
          }
        }
      }
    }
    for (const exId of requiredPhysicsExIds) {
      if (!Object.prototype.hasOwnProperty.call(w.PHYSICS_EXERCISE_HINTS, exId)) {
        fail(`[Hints] PHYSICS_EXERCISE_HINTS missing required exercise (Ch 1–6): ${exId}`);
      }
    }
    for (const [key, val] of Object.entries(w.PHYSICS_EXERCISE_HINTS)) {
      if (!physicsExQuestionCounts.has(key)) {
        fail(`[Hints] PHYSICS_EXERCISE_HINTS has unknown exercise id: ${key}`);
      }
      if (!val || typeof val.hint !== 'string' || !val.hint.trim()) {
        fail(`[Hints] PHYSICS_EXERCISE_HINTS.${key} missing non-empty "hint"`);
      }
      if (!val || typeof val.nextHint !== 'string' || !val.nextHint.trim()) {
        fail(`[Hints] PHYSICS_EXERCISE_HINTS.${key} missing non-empty "nextHint"`);
      }
      if (!val || typeof val.focus !== 'string' || !val.focus.trim()) {
        fail(`[Hints] PHYSICS_EXERCISE_HINTS.${key} missing non-empty "focus"`);
      }
    }

    if (w.PHYSICS_QUESTION_HINTS && typeof w.PHYSICS_QUESTION_HINTS === 'object') {
      for (const [qKey, val] of Object.entries(w.PHYSICS_QUESTION_HINTS)) {
        const match = qKey.match(/^(.+):(\d+)$/);
        if (!match) {
          fail(`[Hints] PHYSICS_QUESTION_HINTS has invalid key format (expected exId:qIdx): ${qKey}`);
          continue;
        }
        const exId = match[1];
        const qIdx = Number(match[2]);
        if (!physicsExQuestionCounts.has(exId)) {
          fail(`[Hints] PHYSICS_QUESTION_HINTS references unknown exercise id: ${qKey}`);
          continue;
        }
        const qCount = physicsExQuestionCounts.get(exId);
        if (!Number.isInteger(qIdx) || qIdx < 0 || qIdx >= qCount) {
          fail(`[Hints] PHYSICS_QUESTION_HINTS index out of range (${qIdx} not in 0..${qCount - 1}): ${qKey}`);
          continue;
        }
        if (!val || typeof val !== 'object') {
          fail(`[Hints] PHYSICS_QUESTION_HINTS.${qKey} must be an object`);
          continue;
        }
        for (const field of ['hint', 'nextHint', 'focus']) {
          if (Object.prototype.hasOwnProperty.call(val, field)) {
            if (typeof val[field] !== 'string' || !val[field].trim()) {
              fail(`[Hints] PHYSICS_QUESTION_HINTS.${qKey} has empty "${field}"`);
            }
          }
        }
      }
    }
  }

  if (!w.CHEMISTRY_EXERCISE_HINTS || typeof w.CHEMISTRY_EXERCISE_HINTS !== 'object' || Object.keys(w.CHEMISTRY_EXERCISE_HINTS).length === 0) {
    fail('[Hints] Missing or empty CHEMISTRY_EXERCISE_HINTS');
  } else if (Array.isArray(w.CHEMISTRY_CURRICULUM)) {
    const chemistryExQuestionCounts = new Map();
    const requiredChemistryChapters = new Set([1001, 1002, 1003, 1004, 1005, 1006]);
    const requiredChemistryExIds = new Set();
    for (const ch of w.CHEMISTRY_CURRICULUM) {
      const chId = Number(ch.id);
      for (const l of (ch.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              chemistryExQuestionCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (requiredChemistryChapters.has(chId)) requiredChemistryExIds.add(ex.id);
            }
          }
        }
      }
    }
    for (const exId of requiredChemistryExIds) {
      if (!Object.prototype.hasOwnProperty.call(w.CHEMISTRY_EXERCISE_HINTS, exId)) {
        fail(`[Hints] CHEMISTRY_EXERCISE_HINTS missing required exercise (Ch 1–6): ${exId}`);
      }
    }
    for (const [key, val] of Object.entries(w.CHEMISTRY_EXERCISE_HINTS)) {
      if (!chemistryExQuestionCounts.has(key)) {
        fail(`[Hints] CHEMISTRY_EXERCISE_HINTS has unknown exercise id: ${key}`);
      }
      if (!val || typeof val.hint !== 'string' || !val.hint.trim()) {
        fail(`[Hints] CHEMISTRY_EXERCISE_HINTS.${key} missing non-empty "hint"`);
      }
      if (!val || typeof val.nextHint !== 'string' || !val.nextHint.trim()) {
        fail(`[Hints] CHEMISTRY_EXERCISE_HINTS.${key} missing non-empty "nextHint"`);
      }
      if (!val || typeof val.focus !== 'string' || !val.focus.trim()) {
        fail(`[Hints] CHEMISTRY_EXERCISE_HINTS.${key} missing non-empty "focus"`);
      }
    }

    if (w.CHEMISTRY_QUESTION_HINTS && typeof w.CHEMISTRY_QUESTION_HINTS === 'object') {
      for (const [qKey, val] of Object.entries(w.CHEMISTRY_QUESTION_HINTS)) {
        const match = qKey.match(/^(.+):(\d+)$/);
        if (!match) {
          fail(`[Hints] CHEMISTRY_QUESTION_HINTS has invalid key format (expected exId:qIdx): ${qKey}`);
          continue;
        }
        const exId = match[1];
        const qIdx = Number(match[2]);
        if (!chemistryExQuestionCounts.has(exId)) {
          fail(`[Hints] CHEMISTRY_QUESTION_HINTS references unknown exercise id: ${qKey}`);
          continue;
        }
        const qCount = chemistryExQuestionCounts.get(exId);
        if (!Number.isInteger(qIdx) || qIdx < 0 || qIdx >= qCount) {
          fail(`[Hints] CHEMISTRY_QUESTION_HINTS index out of range (${qIdx} not in 0..${qCount - 1}): ${qKey}`);
          continue;
        }
        if (!val || typeof val !== 'object') {
          fail(`[Hints] CHEMISTRY_QUESTION_HINTS.${qKey} must be an object`);
          continue;
        }
        for (const field of ['hint', 'nextHint', 'focus']) {
          if (Object.prototype.hasOwnProperty.call(val, field)) {
            if (typeof val[field] !== 'string' || !val[field].trim()) {
              fail(`[Hints] CHEMISTRY_QUESTION_HINTS.${qKey} has empty "${field}"`);
            }
          }
        }
      }
    }
  }

  if (!w.BIOLOGY_EXERCISE_HINTS || typeof w.BIOLOGY_EXERCISE_HINTS !== 'object' || Object.keys(w.BIOLOGY_EXERCISE_HINTS).length === 0) {
    fail('[Hints] Missing or empty BIOLOGY_EXERCISE_HINTS');
  } else if (Array.isArray(w.BIOLOGY_CURRICULUM)) {
    const biologyExQuestionCounts = new Map();
    const requiredBiologyChapters = new Set([1101, 1102, 1103, 1104, 1105, 1106, 1107]);
    const requiredBiologyExIds = new Set();
    for (const ch of w.BIOLOGY_CURRICULUM) {
      const chId = Number(ch.id);
      for (const l of (ch.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              biologyExQuestionCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (requiredBiologyChapters.has(chId)) requiredBiologyExIds.add(ex.id);
            }
          }
        }
      }
    }
    for (const exId of requiredBiologyExIds) {
      if (!Object.prototype.hasOwnProperty.call(w.BIOLOGY_EXERCISE_HINTS, exId)) {
        fail(`[Hints] BIOLOGY_EXERCISE_HINTS missing required exercise (Ch 1–7): ${exId}`);
      }
    }
    for (const [key, val] of Object.entries(w.BIOLOGY_EXERCISE_HINTS)) {
      if (!biologyExQuestionCounts.has(key)) {
        fail(`[Hints] BIOLOGY_EXERCISE_HINTS has unknown exercise id: ${key}`);
      }
      if (!val || typeof val.hint !== 'string' || !val.hint.trim()) {
        fail(`[Hints] BIOLOGY_EXERCISE_HINTS.${key} missing non-empty "hint"`);
      }
      if (!val || typeof val.nextHint !== 'string' || !val.nextHint.trim()) {
        fail(`[Hints] BIOLOGY_EXERCISE_HINTS.${key} missing non-empty "nextHint"`);
      }
      if (!val || typeof val.focus !== 'string' || !val.focus.trim()) {
        fail(`[Hints] BIOLOGY_EXERCISE_HINTS.${key} missing non-empty "focus"`);
      }
    }

    if (w.BIOLOGY_QUESTION_HINTS && typeof w.BIOLOGY_QUESTION_HINTS === 'object') {
      for (const [qKey, val] of Object.entries(w.BIOLOGY_QUESTION_HINTS)) {
        const match = qKey.match(/^(.+):(\d+)$/);
        if (!match) {
          fail(`[Hints] BIOLOGY_QUESTION_HINTS has invalid key format (expected exId:qIdx): ${qKey}`);
          continue;
        }
        const exId = match[1];
        const qIdx = Number(match[2]);
        if (!biologyExQuestionCounts.has(exId)) {
          fail(`[Hints] BIOLOGY_QUESTION_HINTS references unknown exercise id: ${qKey}`);
          continue;
        }
        const qCount = biologyExQuestionCounts.get(exId);
        if (!Number.isInteger(qIdx) || qIdx < 0 || qIdx >= qCount) {
          fail(`[Hints] BIOLOGY_QUESTION_HINTS index out of range (${qIdx} not in 0..${qCount - 1}): ${qKey}`);
          continue;
        }
        if (!val || typeof val !== 'object') {
          fail(`[Hints] BIOLOGY_QUESTION_HINTS.${qKey} must be an object`);
          continue;
        }
        for (const field of ['hint', 'nextHint', 'focus']) {
          if (Object.prototype.hasOwnProperty.call(val, field)) {
            if (typeof val[field] !== 'string' || !val[field].trim()) {
              fail(`[Hints] BIOLOGY_QUESTION_HINTS.${qKey} has empty "${field}"`);
            }
          }
        }
      }
    }
  }

  if (!w.SOCIAL_EXERCISE_HINTS || typeof w.SOCIAL_EXERCISE_HINTS !== 'object' || Object.keys(w.SOCIAL_EXERCISE_HINTS).length === 0) {
    fail('[Hints] Missing or empty SOCIAL_EXERCISE_HINTS');
  } else if (Array.isArray(w.SOCIAL_CURRICULUM)) {
    const socialExQuestionCounts = new Map();
    const requiredSocialChapters = new Set([901, 902, 903, 904, 905, 906]);
    const requiredSocialExIds = new Set();
    for (const ch of w.SOCIAL_CURRICULUM) {
      const chId = Number(ch.id);
      for (const l of (ch.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              socialExQuestionCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (requiredSocialChapters.has(chId)) requiredSocialExIds.add(ex.id);
            }
          }
        }
      }
    }
    for (const exId of requiredSocialExIds) {
      if (!Object.prototype.hasOwnProperty.call(w.SOCIAL_EXERCISE_HINTS, exId)) {
        fail(`[Hints] SOCIAL_EXERCISE_HINTS missing required exercise (Ch 1–6): ${exId}`);
      }
    }
    for (const [key, val] of Object.entries(w.SOCIAL_EXERCISE_HINTS)) {
      if (!socialExQuestionCounts.has(key)) {
        fail(`[Hints] SOCIAL_EXERCISE_HINTS has unknown exercise id: ${key}`);
      }
      if (!val || typeof val.hint !== 'string' || !val.hint.trim()) {
        fail(`[Hints] SOCIAL_EXERCISE_HINTS.${key} missing non-empty "hint"`);
      }
      if (!val || typeof val.nextHint !== 'string' || !val.nextHint.trim()) {
        fail(`[Hints] SOCIAL_EXERCISE_HINTS.${key} missing non-empty "nextHint"`);
      }
      if (!val || typeof val.focus !== 'string' || !val.focus.trim()) {
        fail(`[Hints] SOCIAL_EXERCISE_HINTS.${key} missing non-empty "focus"`);
      }
    }

    if (w.SOCIAL_QUESTION_HINTS && typeof w.SOCIAL_QUESTION_HINTS === 'object') {
      for (const [qKey, val] of Object.entries(w.SOCIAL_QUESTION_HINTS)) {
        const match = qKey.match(/^(.+):(\d+)$/);
        if (!match) {
          fail(`[Hints] SOCIAL_QUESTION_HINTS has invalid key format (expected exId:qIdx): ${qKey}`);
          continue;
        }
        const exId = match[1];
        const qIdx = Number(match[2]);
        if (!socialExQuestionCounts.has(exId)) {
          fail(`[Hints] SOCIAL_QUESTION_HINTS references unknown exercise id: ${qKey}`);
          continue;
        }
        const qCount = socialExQuestionCounts.get(exId);
        if (!Number.isInteger(qIdx) || qIdx < 0 || qIdx >= qCount) {
          fail(`[Hints] SOCIAL_QUESTION_HINTS index out of range (${qIdx} not in 0..${qCount - 1}): ${qKey}`);
          continue;
        }
        if (!val || typeof val !== 'object') {
          fail(`[Hints] SOCIAL_QUESTION_HINTS.${qKey} must be an object`);
          continue;
        }
        for (const field of ['hint', 'nextHint', 'focus']) {
          if (Object.prototype.hasOwnProperty.call(val, field)) {
            if (typeof val[field] !== 'string' || !val[field].trim()) {
              fail(`[Hints] SOCIAL_QUESTION_HINTS.${qKey} has empty "${field}"`);
            }
          }
        }
      }
    }
  }

  if (!w.ISLAMIC_EXERCISE_HINTS || typeof w.ISLAMIC_EXERCISE_HINTS !== 'object' || Object.keys(w.ISLAMIC_EXERCISE_HINTS).length === 0) {
    fail('[Hints] Missing or empty ISLAMIC_EXERCISE_HINTS');
  } else if (Array.isArray(w.ISLAMIC_CURRICULUM)) {
    const islamicExQuestionCounts = new Map();
    const requiredIslamicUnits = new Set([600, 601, 602, 603, 604, 605]);
    const requiredIslamicExIds = new Set();
    for (const u of w.ISLAMIC_CURRICULUM) {
      const uId = Number(u.id);
      for (const l of (u.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              islamicExQuestionCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (requiredIslamicUnits.has(uId)) requiredIslamicExIds.add(ex.id);
            }
          }
        }
      }
    }
    for (const exId of requiredIslamicExIds) {
      if (!Object.prototype.hasOwnProperty.call(w.ISLAMIC_EXERCISE_HINTS, exId)) {
        fail(`[Hints] ISLAMIC_EXERCISE_HINTS missing required exercise (Units 600–605): ${exId}`);
      }
    }
    for (const [key, val] of Object.entries(w.ISLAMIC_EXERCISE_HINTS)) {
      if (!islamicExQuestionCounts.has(key)) {
        fail(`[Hints] ISLAMIC_EXERCISE_HINTS has unknown exercise id: ${key}`);
      }
      if (!val || typeof val.hint !== 'string' || !val.hint.trim()) {
        fail(`[Hints] ISLAMIC_EXERCISE_HINTS.${key} missing non-empty "hint"`);
      }
      if (!val || typeof val.nextHint !== 'string' || !val.nextHint.trim()) {
        fail(`[Hints] ISLAMIC_EXERCISE_HINTS.${key} missing non-empty "nextHint"`);
      }
      if (!val || typeof val.focus !== 'string' || !val.focus.trim()) {
        fail(`[Hints] ISLAMIC_EXERCISE_HINTS.${key} missing non-empty "focus"`);
      }
    }

    if (w.ISLAMIC_QUESTION_HINTS && typeof w.ISLAMIC_QUESTION_HINTS === 'object') {
      for (const [qKey, val] of Object.entries(w.ISLAMIC_QUESTION_HINTS)) {
        const match = qKey.match(/^(.+):(\d+)$/);
        if (!match) {
          fail(`[Hints] ISLAMIC_QUESTION_HINTS has invalid key format (expected exId:qIdx): ${qKey}`);
          continue;
        }
        const exId = match[1];
        const qIdx = Number(match[2]);
        if (!islamicExQuestionCounts.has(exId)) {
          fail(`[Hints] ISLAMIC_QUESTION_HINTS references unknown exercise id: ${qKey}`);
          continue;
        }
        const qCount = islamicExQuestionCounts.get(exId);
        if (!Number.isInteger(qIdx) || qIdx < 0 || qIdx >= qCount) {
          fail(`[Hints] ISLAMIC_QUESTION_HINTS index out of range (${qIdx} not in 0..${qCount - 1}): ${qKey}`);
          continue;
        }
        if (!val || typeof val !== 'object') {
          fail(`[Hints] ISLAMIC_QUESTION_HINTS.${qKey} must be an object`);
          continue;
        }
        for (const field of ['hint', 'nextHint', 'focus']) {
          if (Object.prototype.hasOwnProperty.call(val, field)) {
            if (typeof val[field] !== 'string' || !val[field].trim()) {
              fail(`[Hints] ISLAMIC_QUESTION_HINTS.${qKey} has empty "${field}"`);
            }
          }
        }
      }
    }
  }

  if (!w.ARABIC_EXERCISE_HINTS || typeof w.ARABIC_EXERCISE_HINTS !== 'object' || Object.keys(w.ARABIC_EXERCISE_HINTS).length === 0) {
    fail('[Hints] Missing or empty ARABIC_EXERCISE_HINTS');
  } else if (Array.isArray(w.ARABIC_CURRICULUM_P1)) {
    const arabicExQuestionCounts = new Map();
    const requiredArabicP1Units = new Set([401, 402, 403, 404, 405, 406, 407, 408, 409]);
    const requiredArabicP1ExIds = new Set();
    const requiredArabicP2Units = new Set([501, 502, 503, 504, 505, 506, 507, 508, 509]);
    const requiredArabicP2ExIds = new Set();
    for (const u of w.ARABIC_CURRICULUM_P1) {
      const uId = Number(u.id);
      for (const l of (u.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              arabicExQuestionCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (requiredArabicP1Units.has(uId)) requiredArabicP1ExIds.add(ex.id);
            }
          }
        }
      }
    }
    if (Array.isArray(w.ARABIC_CURRICULUM_P2)) {
      for (const u of w.ARABIC_CURRICULUM_P2) {
        const uId = Number(u.id);
        for (const l of (u.lessons || [])) {
          for (const c of (l.chunks || [])) {
            for (const ex of (c.exercises || [])) {
              if (ex && ex.id) {
                arabicExQuestionCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
                if (requiredArabicP2Units.has(uId)) requiredArabicP2ExIds.add(ex.id);
              }
            }
          }
        }
      }
    }
    for (const exId of requiredArabicP1ExIds) {
      if (!Object.prototype.hasOwnProperty.call(w.ARABIC_EXERCISE_HINTS, exId)) {
        fail(`[Hints] ARABIC_EXERCISE_HINTS missing required exercise (P1 Units 401–409): ${exId}`);
      }
    }
    for (const exId of requiredArabicP2ExIds) {
      if (!Object.prototype.hasOwnProperty.call(w.ARABIC_EXERCISE_HINTS, exId)) {
        fail(`[Hints] ARABIC_EXERCISE_HINTS missing required exercise (P2 Units 501–509): ${exId}`);
      }
    }
    for (const [key, val] of Object.entries(w.ARABIC_EXERCISE_HINTS)) {
      if (!arabicExQuestionCounts.has(key)) {
        fail(`[Hints] ARABIC_EXERCISE_HINTS has unknown exercise id: ${key}`);
      }
      if (!val || typeof val.hint !== 'string' || !val.hint.trim()) {
        fail(`[Hints] ARABIC_EXERCISE_HINTS.${key} missing non-empty "hint"`);
      }
      if (!val || typeof val.nextHint !== 'string' || !val.nextHint.trim()) {
        fail(`[Hints] ARABIC_EXERCISE_HINTS.${key} missing non-empty "nextHint"`);
      }
      if (!val || typeof val.focus !== 'string' || !val.focus.trim()) {
        fail(`[Hints] ARABIC_EXERCISE_HINTS.${key} missing non-empty "focus"`);
      }
    }

    if (w.ARABIC_QUESTION_HINTS && typeof w.ARABIC_QUESTION_HINTS === 'object') {
      for (const [qKey, val] of Object.entries(w.ARABIC_QUESTION_HINTS)) {
        const match = qKey.match(/^(.+):(\d+)$/);
        if (!match) {
          fail(`[Hints] ARABIC_QUESTION_HINTS has invalid key format (expected exId:qIdx): ${qKey}`);
          continue;
        }
        const exId = match[1];
        const qIdx = Number(match[2]);
        if (!arabicExQuestionCounts.has(exId)) {
          fail(`[Hints] ARABIC_QUESTION_HINTS references unknown exercise id: ${qKey}`);
          continue;
        }
        const qCount = arabicExQuestionCounts.get(exId);
        if (!Number.isInteger(qIdx) || qIdx < 0 || qIdx >= qCount) {
          fail(`[Hints] ARABIC_QUESTION_HINTS index out of range (${qIdx} not in 0..${qCount - 1}): ${qKey}`);
          continue;
        }
        if (!val || typeof val !== 'object') {
          fail(`[Hints] ARABIC_QUESTION_HINTS.${qKey} must be an object`);
          continue;
        }
        for (const field of ['hint', 'nextHint', 'focus']) {
          if (Object.prototype.hasOwnProperty.call(val, field)) {
            if (typeof val[field] !== 'string' || !val[field].trim()) {
              fail(`[Hints] ARABIC_QUESTION_HINTS.${qKey} has empty "${field}"`);
            }
          }
        }
      }
    }
  }

  const diagramNames = [
    'ENGLISH_DIAGRAMS',
    'ARABIC_DIAGRAMS',
    'ISLAMIC_DIAGRAMS',
    'PHYSICS_DIAGRAMS',
    'MATH_DIAGRAMS',
    'SOCIAL_DIAGRAMS',
    'CHEMISTRY_DIAGRAMS',
    'BIOLOGY_DIAGRAMS',
    'G5_SCIENCE_DIAGRAMS',
    'G5_MATH_DIAGRAMS',
    'G5_ENGLISH_DIAGRAMS',
    'G5_ARABIC_GRAMMAR_DIAGRAMS',
    'G5_ARABIC_READING_DIAGRAMS',
    'G5_ISLAMIC_DIAGRAMS',
    'G5_SOCIAL_DIAGRAMS'
  ];
  // Grade 5 Primary Science pilot hints coverage check
  if (!w.G5_SCIENCE_EXERCISE_HINTS || typeof w.G5_SCIENCE_EXERCISE_HINTS !== 'object') {
    fail('[Hints] Missing G5_SCIENCE_EXERCISE_HINTS');
  } else if (Array.isArray(w.G5_SCIENCE_CURRICULUM)) {
    const g5ExCounts = new Map();
    for (const ch of w.G5_SCIENCE_CURRICULUM) {
      for (const l of (ch.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              g5ExCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (!Object.prototype.hasOwnProperty.call(w.G5_SCIENCE_EXERCISE_HINTS, ex.id)) {
                fail(`[Hints] G5_SCIENCE_EXERCISE_HINTS missing exercise: ${ex.id}`);
              }
            }
          }
        }
      }
    }
    for (const [k, v] of Object.entries(w.G5_SCIENCE_EXERCISE_HINTS)) {
      if (!g5ExCounts.has(k)) fail(`[Hints] G5_SCIENCE_EXERCISE_HINTS unknown exercise id: ${k}`);
      if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
        fail(`[Hints] G5_SCIENCE_EXERCISE_HINTS.${k} missing hint/nextHint/focus`);
      }
    }
    if (w.G5_SCIENCE_QUESTION_HINTS && typeof w.G5_SCIENCE_QUESTION_HINTS === 'object') {
      for (const [qk, v] of Object.entries(w.G5_SCIENCE_QUESTION_HINTS)) {
        const m = qk.match(/^(.+):(\d+)$/);
        if (!m || !g5ExCounts.has(m[1])) {
          fail(`[Hints] G5_SCIENCE_QUESTION_HINTS invalid key: ${qk}`);
          continue;
        }
        const idx = Number(m[2]);
        if (idx < 0 || idx >= g5ExCounts.get(m[1])) {
          fail(`[Hints] G5_SCIENCE_QUESTION_HINTS index out of range: ${qk}`);
        }
        if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
          fail(`[Hints] G5_SCIENCE_QUESTION_HINTS.${qk} missing hint/nextHint/focus`);
        }
      }
    }
  }
  // Grade 5 Primary Math hints coverage check (Ch 1–10 + Intro, Student + Activity)
  if (!w.G5_MATH_EXERCISE_HINTS || typeof w.G5_MATH_EXERCISE_HINTS !== 'object') {
    fail('[Hints] Missing G5_MATH_EXERCISE_HINTS');
  } else if (Array.isArray(w.G5_MATH_CURRICULUM)) {
    const g5MathExCounts = new Map();
    for (const ch of w.G5_MATH_CURRICULUM) {
      for (const l of (ch.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              g5MathExCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (!Object.prototype.hasOwnProperty.call(w.G5_MATH_EXERCISE_HINTS, ex.id)) {
                fail(`[Hints] G5_MATH_EXERCISE_HINTS missing exercise: ${ex.id}`);
              }
            }
          }
        }
      }
    }
    for (const [k, v] of Object.entries(w.G5_MATH_EXERCISE_HINTS)) {
      if (!g5MathExCounts.has(k)) fail(`[Hints] G5_MATH_EXERCISE_HINTS unknown exercise id: ${k}`);
      if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
        fail(`[Hints] G5_MATH_EXERCISE_HINTS.${k} missing hint/nextHint/focus`);
      }
    }
    if (w.G5_MATH_QUESTION_HINTS && typeof w.G5_MATH_QUESTION_HINTS === 'object') {
      for (const [qk, v] of Object.entries(w.G5_MATH_QUESTION_HINTS)) {
        const m = qk.match(/^(.+):(\d+)$/);
        if (!m || !g5MathExCounts.has(m[1])) {
          fail(`[Hints] G5_MATH_QUESTION_HINTS invalid key: ${qk}`);
          continue;
        }
        const idx = Number(m[2]);
        if (idx < 0 || idx >= g5MathExCounts.get(m[1])) {
          fail(`[Hints] G5_MATH_QUESTION_HINTS index out of range: ${qk}`);
        }
        if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
          fail(`[Hints] G5_MATH_QUESTION_HINTS.${qk} missing hint/nextHint/focus`);
        }
      }
    }
  }
  // Grade 5 Primary English hints coverage check (Units 1–8 + Intro + Transcripts/Dict)
  if (!w.G5_ENGLISH_EXERCISE_HINTS || typeof w.G5_ENGLISH_EXERCISE_HINTS !== 'object') {
    fail('[Hints] Missing G5_ENGLISH_EXERCISE_HINTS');
  } else if (Array.isArray(w.G5_ENGLISH_CURRICULUM)) {
    const g5EnExCounts = new Map();
    for (const ch of w.G5_ENGLISH_CURRICULUM) {
      for (const l of (ch.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              g5EnExCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (!Object.prototype.hasOwnProperty.call(w.G5_ENGLISH_EXERCISE_HINTS, ex.id)) {
                fail(`[Hints] G5_ENGLISH_EXERCISE_HINTS missing exercise: ${ex.id}`);
              }
            }
          }
        }
      }
    }
    for (const [k, v] of Object.entries(w.G5_ENGLISH_EXERCISE_HINTS)) {
      if (!g5EnExCounts.has(k)) fail(`[Hints] G5_ENGLISH_EXERCISE_HINTS unknown exercise id: ${k}`);
      if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
        fail(`[Hints] G5_ENGLISH_EXERCISE_HINTS.${k} missing hint/nextHint/focus`);
      }
    }
    if (w.G5_ENGLISH_QUESTION_HINTS && typeof w.G5_ENGLISH_QUESTION_HINTS === 'object') {
      for (const [qk, v] of Object.entries(w.G5_ENGLISH_QUESTION_HINTS)) {
        const m = qk.match(/^(.+):(\d+)$/);
        if (!m || !g5EnExCounts.has(m[1])) {
          fail(`[Hints] G5_ENGLISH_QUESTION_HINTS invalid key: ${qk}`);
          continue;
        }
        const idx = Number(m[2]);
        if (idx < 0 || idx >= g5EnExCounts.get(m[1])) {
          fail(`[Hints] G5_ENGLISH_QUESTION_HINTS index out of range: ${qk}`);
        }
        if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
          fail(`[Hints] G5_ENGLISH_QUESTION_HINTS.${qk} missing hint/nextHint/focus`);
        }
      }
    }
  }
  // Grade 5 Primary Arabic Grammar hints coverage check (Intro + 11 Topics)
  if (!w.G5_ARABIC_GRAMMAR_EXERCISE_HINTS || typeof w.G5_ARABIC_GRAMMAR_EXERCISE_HINTS !== 'object') {
    fail('[Hints] Missing G5_ARABIC_GRAMMAR_EXERCISE_HINTS');
  } else if (Array.isArray(w.G5_ARABIC_GRAMMAR_CURRICULUM)) {
    const g5AgExCounts = new Map();
    for (const ch of w.G5_ARABIC_GRAMMAR_CURRICULUM) {
      for (const l of (ch.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              g5AgExCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (!Object.prototype.hasOwnProperty.call(w.G5_ARABIC_GRAMMAR_EXERCISE_HINTS, ex.id)) {
                fail(`[Hints] G5_ARABIC_GRAMMAR_EXERCISE_HINTS missing exercise: ${ex.id}`);
              }
            }
          }
        }
      }
    }
    for (const [k, v] of Object.entries(w.G5_ARABIC_GRAMMAR_EXERCISE_HINTS)) {
      if (!g5AgExCounts.has(k)) fail(`[Hints] G5_ARABIC_GRAMMAR_EXERCISE_HINTS unknown exercise id: ${k}`);
      if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
        fail(`[Hints] G5_ARABIC_GRAMMAR_EXERCISE_HINTS.${k} missing hint/nextHint/focus`);
      }
    }
    if (w.G5_ARABIC_GRAMMAR_QUESTION_HINTS && typeof w.G5_ARABIC_GRAMMAR_QUESTION_HINTS === 'object') {
      for (const [qk, v] of Object.entries(w.G5_ARABIC_GRAMMAR_QUESTION_HINTS)) {
        const m = qk.match(/^(.+):(\d+)$/);
        if (!m || !g5AgExCounts.has(m[1])) {
          fail(`[Hints] G5_ARABIC_GRAMMAR_QUESTION_HINTS invalid key: ${qk}`);
          continue;
        }
        const idx = Number(m[2]);
        if (idx < 0 || idx >= g5AgExCounts.get(m[1])) {
          fail(`[Hints] G5_ARABIC_GRAMMAR_QUESTION_HINTS index out of range: ${qk}`);
        }
        if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
          fail(`[Hints] G5_ARABIC_GRAMMAR_QUESTION_HINTS.${qk} missing hint/nextHint/focus`);
        }
      }
    }
  }
  // Grade 5 Primary Arabic Reading hints coverage check (Intro + 7 Sections)
  if (!w.G5_ARABIC_READING_EXERCISE_HINTS || typeof w.G5_ARABIC_READING_EXERCISE_HINTS !== 'object') {
    fail('[Hints] Missing G5_ARABIC_READING_EXERCISE_HINTS');
  } else if (Array.isArray(w.G5_ARABIC_READING_CURRICULUM)) {
    const g5ReadExCounts = new Map();
    for (const ch of w.G5_ARABIC_READING_CURRICULUM) {
      for (const l of (ch.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              g5ReadExCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (!Object.prototype.hasOwnProperty.call(w.G5_ARABIC_READING_EXERCISE_HINTS, ex.id)) {
                fail(`[Hints] G5_ARABIC_READING_EXERCISE_HINTS missing exercise: ${ex.id}`);
              }
            }
          }
        }
      }
    }
    for (const [k, v] of Object.entries(w.G5_ARABIC_READING_EXERCISE_HINTS)) {
      if (!g5ReadExCounts.has(k)) fail(`[Hints] G5_ARABIC_READING_EXERCISE_HINTS unknown exercise id: ${k}`);
      if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
        fail(`[Hints] G5_ARABIC_READING_EXERCISE_HINTS.${k} missing hint/nextHint/focus`);
      }
    }
    if (w.G5_ARABIC_READING_QUESTION_HINTS && typeof w.G5_ARABIC_READING_QUESTION_HINTS === 'object') {
      for (const [qk, v] of Object.entries(w.G5_ARABIC_READING_QUESTION_HINTS)) {
        const m = qk.match(/^(.+):(\d+)$/);
        if (!m || !g5ReadExCounts.has(m[1])) {
          fail(`[Hints] G5_ARABIC_READING_QUESTION_HINTS invalid key: ${qk}`);
          continue;
        }
        const idx = Number(m[2]);
        if (idx < 0 || idx >= g5ReadExCounts.get(m[1])) {
          fail(`[Hints] G5_ARABIC_READING_QUESTION_HINTS index out of range: ${qk}`);
        }
        if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
          fail(`[Hints] G5_ARABIC_READING_QUESTION_HINTS.${qk} missing hint/nextHint/focus`);
        }
      }
    }
  }
  // Grade 5 Primary Islamic hints coverage check (Intro + 5 Units)
  if (!w.G5_ISLAMIC_EXERCISE_HINTS || typeof w.G5_ISLAMIC_EXERCISE_HINTS !== 'object') {
    fail('[Hints] Missing G5_ISLAMIC_EXERCISE_HINTS');
  } else if (Array.isArray(w.G5_ISLAMIC_CURRICULUM)) {
    const g5IslExCounts = new Map();
    for (const ch of w.G5_ISLAMIC_CURRICULUM) {
      for (const l of (ch.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              g5IslExCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (!Object.prototype.hasOwnProperty.call(w.G5_ISLAMIC_EXERCISE_HINTS, ex.id)) {
                fail(`[Hints] G5_ISLAMIC_EXERCISE_HINTS missing exercise: ${ex.id}`);
              }
            }
          }
        }
      }
    }
    for (const [k, v] of Object.entries(w.G5_ISLAMIC_EXERCISE_HINTS)) {
      if (!g5IslExCounts.has(k)) fail(`[Hints] G5_ISLAMIC_EXERCISE_HINTS unknown exercise id: ${k}`);
      if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
        fail(`[Hints] G5_ISLAMIC_EXERCISE_HINTS.${k} missing hint/nextHint/focus`);
      }
    }
    if (w.G5_ISLAMIC_QUESTION_HINTS && typeof w.G5_ISLAMIC_QUESTION_HINTS === 'object') {
      for (const [qk, v] of Object.entries(w.G5_ISLAMIC_QUESTION_HINTS)) {
        const m = qk.match(/^(.+):(\d+)$/);
        if (!m || !g5IslExCounts.has(m[1])) {
          fail(`[Hints] G5_ISLAMIC_QUESTION_HINTS invalid key: ${qk}`);
          continue;
        }
        const idx = Number(m[2]);
        if (idx < 0 || idx >= g5IslExCounts.get(m[1])) {
          fail(`[Hints] G5_ISLAMIC_QUESTION_HINTS index out of range: ${qk}`);
        }
        if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
          fail(`[Hints] G5_ISLAMIC_QUESTION_HINTS.${qk} missing hint/nextHint/focus`);
        }
      }
    }
  }
  // Grade 5 Primary Social Studies hints coverage check (Intro + 7 Chapters / 34 Lessons)
  if (!w.G5_SOCIAL_EXERCISE_HINTS || typeof w.G5_SOCIAL_EXERCISE_HINTS !== 'object') {
    fail('[Hints] Missing G5_SOCIAL_EXERCISE_HINTS');
  } else if (Array.isArray(w.G5_SOCIAL_CURRICULUM)) {
    const g5SocExCounts = new Map();
    for (const ch of w.G5_SOCIAL_CURRICULUM) {
      for (const l of (ch.lessons || [])) {
        for (const c of (l.chunks || [])) {
          for (const ex of (c.exercises || [])) {
            if (ex && ex.id) {
              g5SocExCounts.set(ex.id, Array.isArray(ex.questions) ? ex.questions.length : 0);
              if (!Object.prototype.hasOwnProperty.call(w.G5_SOCIAL_EXERCISE_HINTS, ex.id)) {
                fail(`[Hints] G5_SOCIAL_EXERCISE_HINTS missing exercise: ${ex.id}`);
              }
            }
          }
        }
      }
    }
    for (const [k, v] of Object.entries(w.G5_SOCIAL_EXERCISE_HINTS)) {
      if (!g5SocExCounts.has(k)) fail(`[Hints] G5_SOCIAL_EXERCISE_HINTS unknown exercise id: ${k}`);
      if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
        fail(`[Hints] G5_SOCIAL_EXERCISE_HINTS.${k} missing hint/nextHint/focus`);
      }
    }
    if (w.G5_SOCIAL_QUESTION_HINTS && typeof w.G5_SOCIAL_QUESTION_HINTS === 'object') {
      for (const [qk, v] of Object.entries(w.G5_SOCIAL_QUESTION_HINTS)) {
        const m = qk.match(/^(.+):(\d+)$/);
        if (!m || !g5SocExCounts.has(m[1])) {
          fail(`[Hints] G5_SOCIAL_QUESTION_HINTS invalid key: ${qk}`);
          continue;
        }
        const idx = Number(m[2]);
        if (idx < 0 || idx >= g5SocExCounts.get(m[1])) {
          fail(`[Hints] G5_SOCIAL_QUESTION_HINTS index out of range: ${qk}`);
        }
        if (!v || !v.hint?.trim() || !v.nextHint?.trim() || !v.focus?.trim()) {
          fail(`[Hints] G5_SOCIAL_QUESTION_HINTS.${qk} missing hint/nextHint/focus`);
        }
      }
    }
  }
  for (const name of diagramNames) {
    const val = w[name];
    const size = Array.isArray(val) ? val.length : (val && typeof val === 'object' ? Object.keys(val).length : 0);
    if (size === 0) {
      fail(`[Diagrams] ${name} is missing or empty`);
    }
  }
  // صور المقاطع والوسائل التفاعلية داخلها
  const manifestBlock = readText('js/loader.js').match(/const\s+ANATOMY_MANIFEST\s*=\s*\[([\s\S]*?)\n  \];/);
  if (!manifestBlock) fail('[Aids] Could not parse ANATOMY_MANIFEST in js/loader.js');
  const anatomyIds = new Set([...(manifestBlock ? manifestBlock[1] : '').matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]));
  const filled = (v) => typeof v === 'string' && v.trim().length > 0;
  // فحص أعداد نماذج مختبر الرياضيات (البيانات الأصلية وكل مثال)
  const int = (v, min, max = Number.MAX_SAFE_INTEGER) => Number.isInteger(v) && v >= min && v <= max;
  const fraction = (f, minDen, maxDen) => Array.isArray(f) && int(f[1], minDen, maxDen) && int(f[0], 1, f[1]);
  const labRules = {
    place: (d) => /^\d{1,10}$/.test(d.digits) && int(d.decimals || 0, 0, 3) && d.digits.length > (d.decimals || 0),
    round: (d) => int(d.value, 0) && int(d.unit, 1) && int(d.scale ?? 1, 1) && [d.unit, d.scale ?? 1].every((v) => /^10*$/.test(v)) && filled(d.unitLabel),
    divide: (d) => int(d.dividend, 0, 999999) && int(d.divisor, 1, 99),
    fracbars: (d) => ['+', '-', '−'].includes(d.op) && fraction(d.a, 2, 12) && fraction(d.b, 2, 12)
      && (d.op === '+' || d.a[0] * d.b[1] >= d.b[0] * d.a[1]),
    fracarea: (d) => fraction(d.a, 1, 10) && fraction(d.b, 1, 10),
    rect: (d, lab) => int(d.n, 1, lab.max || (lab.mode === 'square' ? 144 : 60)),
    tree: (d) => int(d.n, 2, 200),
    triangle: (d, lab) => lab.mode !== 'area' || (int(d.base, 1, 12) && int(d.height, 1, 10)),
    protractor: (d) => int(d.angle, 0, 180),
    stats: (d, lab) => (lab.mode === 'mean'
      ? Array.isArray(d.values) && d.values.length >= 3 && d.values.length <= 7 && d.values.every((v) => int(v, 0, 12))
      : Array.isArray(d.items) && d.items.length > 0 && d.items.every((it) => filled(String(it.label ?? '')) && int(it.count, 0, 12)))
  };
  const labModes = { rect: ['factors', 'square'], triangle: ['classify', 'sum', 'area'], stats: ['dots', 'mean'] };
  const labProblems = (lab) => {
    if (!Object.prototype.hasOwnProperty.call(labRules, lab.type)) return [`has unknown type "${lab.type}"`];
    if (labModes[lab.type] && !labModes[lab.type].includes(lab.mode)) return [`${lab.type} has unknown mode "${lab.mode}"`];
    return [lab, ...(lab.examples || [])]
      .map((d, i) => (labRules[lab.type](d, lab) && (i === 0 || filled(d.label)) ? null : `${lab.type} has bad numbers in ${i ? `example ${i}` : 'data'}`))
      .filter(Boolean);
  };
  // فحص بنية نماذج مختبر القواعد
  const CASES = ['raf', 'nasb', 'jar', 'mabni', 'harf'];
  const list = (v, min = 1) => Array.isArray(v) && v.length >= min;
  const grammarRules = {
    switch: (m) => {
      if (!list(m.groups) || !m.groups.every((g) => filled(g.label) && list(g.options) && g.options.every((o) => filled(o.id) && filled(o.label)))) {
        return ['needs groups with labelled options'];
      }
      if (!list(m.sentences)) return ['needs sentences'];
      const problems = [];
      m.sentences.forEach((s) => {
        const states = Object.entries(s.states || {});
        const forms = new Map();
        if (!filled(s.label)) problems.push('has a sentence without label');
        if (!s.states?.[m.start]) problems.push(`start "${m.start}" is missing in sentence ${s.label}`);
        for (const [key, state] of states) {
          const parts = key.split('|');
          if (parts.length !== m.groups.length || !parts.every((id, i) => m.groups[i].options.some((o) => o.id === id))) {
            problems.push(`has unknown state key ${key}`);
          }
          if (!list(state.tiles)) {
            problems.push(`has no tiles in state ${key}`);
            continue;
          }
          for (const t of state.tiles) {
            if (!filled(t.w)) problems.push(`has an empty tile in state ${key}`);
            if (t.cas !== undefined && !CASES.includes(t.cas)) problems.push(`has unknown cas ${t.cas}`);
            if (t.k) forms.set(t.k, (forms.get(t.k) || new Set()).add(t.w));
          }
        }
        if (![...forms.values()].some((set) => set.size > 1)) problems.push(`sentence ${s.label} has no k with two forms`);
        // الأزرار تغيّر مجموعة واحدة في كل ضغطة، فكل حالة يجب أن تُبلغ من start هكذا
        const seen = new Set([m.start]);
        for (const from of seen) {
          const a = from.split('|');
          for (const [key] of states) {
            if (key.split('|').filter((id, i) => id !== a[i]).length === 1) seen.add(key);
          }
        }
        for (const [key] of states) {
          if (!seen.has(key)) problems.push(`sentence ${s.label}: state ${key} cannot be reached from start`);
        }
      });
      return problems;
    },
    parse: (m) => {
      if (!list(m.sentences)) return ['needs sentences'];
      const problems = [];
      const offered = (key, value) => list(m.options?.[key], 2) && m.options[key].includes(value);
      for (const w of m.sentences.flatMap((s) => s.words || [])) {
        if (!['noun', 'verb', 'particle'].includes(w.kind)) problems.push(`word ${w.w} has unknown kind`);
        if (!filled(w.w) || !filled(w.full)) problems.push(`word ${w.w} needs w and full`);
        if (w.cas !== undefined && !CASES.includes(w.cas)) problems.push(`word ${w.w} has unknown cas`);
        if (!offered(w.kind, w.role)) problems.push(`word ${w.w}: role not in options.${w.kind} (2 or more)`);
        if (w.kind !== 'particle' && !offered(`${w.kind}Sign`, w.sign)) {
          problems.push(`word ${w.w}: sign not in options.${w.kind}Sign (2 or more)`);
        }
      }
      if (!m.sentences.every((s) => list(s.words))) problems.push('has a sentence without words');
      return problems;
    },
    hunt: (m) => {
      if (!list(m.tags) || !m.tags.every((t) => filled(t.id) && filled(t.label))) return ['needs labelled tags'];
      if (!list(m.text)) return ['needs text'];
      const problems = [];
      const ids = new Set(m.tags.map((t) => t.id));
      const targets = m.text.filter(Array.isArray);
      for (const [word, tag] of targets) {
        if (!filled(word)) problems.push('has an empty target word');
        if (tag !== null && !ids.has(tag)) problems.push(`has unknown tag ${tag}`);
      }
      for (const id of ids) {
        if (!targets.some((t) => t[1] === id)) problems.push(`tag ${id} has no target`);
      }
      return problems;
    },
    order: (m) => {
      if (!list(m.items)) return ['needs items'];
      // مصفوفة مرتبة لا نص موصول: تقسيم الكلمات نفسه في كل الأجوبة
      const same = (a) => JSON.stringify([...a].sort());
      const ok = (it) => list(it.answers) && list(it.answers[0], 3)
        && it.answers.every((a) => Array.isArray(a) && a.every(filled) && same(a) === same(it.answers[0]));
      return m.items.every(ok) ? [] : ['items need 3 or more words, answers being permutations of them'];
    },
    match: (m) => {
      if (!list(m.pairs, 3) || !filled(m.aLabel) || !filled(m.bLabel)) return ['needs aLabel, bLabel and 3 or more pairs'];
      if (!m.pairs.every((p) => Array.isArray(p) && p.length === 3 && p.every(filled))) return ['pairs need two words and a sentence'];
      const unique = [0, 1].every((side) => new Set(m.pairs.map((p) => p[side])).size === m.pairs.length);
      return unique ? [] : ['has repeated words in pairs'];
    }
  };
  const grammarProblems = (model) => {
    if (!model || !Object.prototype.hasOwnProperty.call(grammarRules, model.type)) return [`unknown type "${model?.type}"`];
    const head = filled(model.title) && filled(model.prompt) ? [] : ['needs title and prompt'];
    return [...head, ...grammarRules[model.type](model)];
  };

  for (const [, [globalName, chapters]] of Object.entries(curriculumMap)) {
    for (const ch of Array.isArray(chapters) ? chapters : []) {
      for (const l of ch?.lessons || []) {
        for (const chunk of l?.chunks || []) {
          const label = `${globalName} chunk ${chunk.id}`;
          const lines = String(chunk.content_text || chunk.text || '').split('\n');
          for (const fig of chunk.figures || []) {
            if (!filled(fig.src) || !fileExists(fig.src)) fail(`[Aids] ${label}: missing figure file ${fig.src}`);
            if (!filled(fig.alt) || !filled(fig.caption)) fail(`[Aids] ${label}: figure ${fig.src} needs alt and caption`);
            if (fig.after && !lines.some((line) => line.startsWith(fig.after))) {
              fail(`[Aids] ${label}: "after" matches no line start: ${fig.after}`);
            }
          }
          if (chunk.vocab) {
            const items = chunk.vocab.items || [];
            const words = new Set(items.map((item) => item.word));
            if (!filled(chunk.vocab.title)) fail(`[Aids] ${label}: vocab needs a title`);
            if (items.length < 3) fail(`[Aids] ${label}: vocab needs at least 3 items`);
            if (words.size !== items.length) fail(`[Aids] ${label}: vocab has a repeated word`);
            for (const item of items) {
              if (!filled(item.src) || !fileExists(item.src)) fail(`[Aids] ${label}: missing vocab image ${item.src}`);
              if (!filled(item.word) || !filled(item.ar) || !filled(item.ex)) {
                fail(`[Aids] ${label}: vocab item ${item.word || item.src} needs word, ar and ex`);
              }
              for (const other of item.not || []) {
                if (!words.has(other)) fail(`[Aids] ${label}: vocab "not" entry ${other} is not in the set`);
              }
            }
          }
          if (chunk.sort) {
            const bins = new Set((chunk.sort.bins || []).map((b) => b.id));
            if (!(chunk.sort.items || []).length) fail(`[Aids] ${label}: sort has no items`);
            if (![undefined, true, false].includes(chunk.sort.words)) fail(`[Aids] ${label}: sort.words must be true or false`);
            for (const item of chunk.sort.items || []) {
              if (chunk.sort.words) {
                if (!filled(item.name) || !filled(item.why)) fail(`[Aids] ${label}: word sort item needs name and why`);
              } else if (!filled(item.src) || !fileExists(item.src)) {
                fail(`[Aids] ${label}: missing sort image ${item.src}`);
              }
              if (!bins.has(item.bin)) fail(`[Aids] ${label}: sort item ${item.name} has unknown bin ${item.bin}`);
            }
          }
          if (chunk.grammar !== undefined) {
            if (!Array.isArray(chunk.grammar) || !chunk.grammar.length) {
              fail(`[Aids] ${label}: grammar must be a non-empty array`);
            } else {
              chunk.grammar.forEach((model, i) => {
                for (const problem of grammarProblems(model)) fail(`[Aids] ${label}: grammar[${i}] ${problem}`);
              });
            }
          }
          if (chunk.lab) {
            if (!filled(chunk.lab.title) || !filled(chunk.lab.prompt)) fail(`[Aids] ${label}: lab needs title and prompt`);
            for (const problem of labProblems(chunk.lab)) fail(`[Aids] ${label}: lab ${problem}`);
          }
          if (chunk.interactive && !anatomyIds.has(chunk.interactive)) {
            fail(`[Aids] ${label}: interactive "${chunk.interactive}" not in ANATOMY_MANIFEST`);
          }
        }
      }
    }
  }
  console.log('✓ Check 4: Curricula, quiz banks, hints, and diagrams integrity checked');

  // 5. Phase 5 security guard: no inline event handlers in index.html
  const inlineHandlerMatches = [...indexHtml.matchAll(/\bon(?:click|change|input|submit|keydown|keyup)\s*=/gi)];
  if (inlineHandlerMatches.length > 0) {
    fail(`[Security] index.html contains ${inlineHandlerMatches.length} inline event handler(s): ${inlineHandlerMatches.map((m) => m[0]).join(', ')}`);
  }
  console.log('✓ Check 5: Security guard (no inline handlers in index.html) checked');

  // 6. Offline books: manifest matches disk, cache names match sw.js
  try {
    const { source, missing } = buildBookManifest();
    for (const rel of missing) fail(`[Books] Missing book page: ${rel}`);
    if (!fileExists(BOOK_MANIFEST_PATH) || readText(BOOK_MANIFEST_PATH).replace(/\r\n/g, '\n') !== source) {
      fail(`[Books] ${BOOK_MANIFEST_PATH} does not match book_images. Run: node .github/scripts/verify.mjs --sync-books`);
    }
  } catch (e) {
    fail(`[Books] Failed to build book manifest: ${e.message}`);
  }
  if (swMeta) {
    const offlineSource = readText('js/offline.js');
    for (const name of ['DATA_CACHE_NAME', 'IMAGES_CACHE_NAME']) {
      if (!offlineSource.includes(`const ${name} = '${swMeta[name]}';`)) {
        fail(`[Books] js/offline.js ${name} does not match sw.js (${swMeta[name]})`);
      }
    }
  }
  console.log('✓ Check 6: Offline book manifest & cache names checked');

  if (errors.length > 0) {
    console.error(`\n❌ Verification failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`\n🎉 All 6 static verification checks passed (v${versionData.version}, ${seenQuestionIds.size} unique quiz IDs).`);
}

if (process.argv.includes('--sync-sw-hashes')) {
  syncSwHashes();
} else if (process.argv.includes('--sync-books')) {
  syncBookManifest();
} else {
  runVerification();
}
