#!/usr/bin/env node
// فحص توازن بدائل الاختبارات — إعداد المهندس أسامة خليل هاشم
// يمنع أن يُعرف الجواب من شكله لا من معناه: «اختر الأطول»، «اختر الأقصر»، «الخيار الوحيد ذو القوسين».
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const LIMIT = 40;
// درجة النجاح: لا يجوز أن ينجح الطالب في فصل باختيار الخيار الأطول وحده
export const CHAPTER_LIMIT = 50;

// مواد لم تُراجع بدائلها بعد: السقف هو نسبتها الحالية، فلا تزيد. احذف المادة من هنا عند إنجازها.
const PENDING = {};

export function measure(questions) {
  let longest = 0, second = 0, shortest = 0, onlyParen = 0;
  for (const q of questions) {
    const lengths = q.options.map(o => o.length);
    const own = lengths[q.correct];
    const others = lengths.filter((_, i) => i !== q.correct);
    if (own > Math.max(...others)) longest++;
    if (others.filter(l => l > own).length === 1) second++;
    if (own < Math.min(...others)) shortest++;
    const parens = q.options.map(o => /[(（]/.test(o));
    if (parens[q.correct] && parens.filter(Boolean).length === 1) onlyParen++;
  }
  const pct = n => (100 * n) / questions.length;
  return { longest: pct(longest), second: pct(second), shortest: pct(shortest), onlyParen: pct(onlyParen) };
}

const LABELS = { longest: 'الجواب هو الأطول', second: 'الجواب هو ثاني أطول خيار', shortest: 'الجواب هو الأقصر', onlyParen: 'الجواب وحده بين قوسين' };

export function check(quizzes, pending = PENDING) {
  const errors = [], rows = [];
  for (const [currId, chapters] of Object.entries(quizzes)) {
    const questions = Object.values(chapters).flatMap(c => c.questions || []);
    if (!questions.length) continue;
    const m = measure(questions);
    rows.push({ currId, n: questions.length, ...m });
    for (const [chapterId, chapter] of Object.entries(pending[currId] ? {} : chapters)) {
      if (!(chapter.questions || []).length) continue;
      const value = measure(chapter.questions).longest;
      if (value >= CHAPTER_LIMIT) errors.push(`المادة ${currId}، الفصل ${chapterId}: ${LABELS.longest} في ${value.toFixed(1)}% من الأسئلة (يجب أن يقل عن ${CHAPTER_LIMIT}%)`);
    }
    for (const key of Object.keys(LABELS)) {
      const cap = pending[currId]?.[key];
      if (m[key] > (cap ?? LIMIT)) errors.push(`المادة ${currId}: ${LABELS[key]} في ${m[key].toFixed(1)}% من الأسئلة (الحد ${cap ?? LIMIT}%)`);
      if (cap !== undefined && m[key] <= LIMIT) errors.push(`المادة ${currId}: صارت ضمن الحد في «${LABELS[key]}»، فاحذف سقفها من PENDING`);
    }
  }
  return { errors, rows };
}

// بنك أسئلة الدروس، ومنه خطوة «أتقن»: الحد نفسه لكل مادة
export function checkLessonBank(bank) {
  const byCurr = {}, errors = [], rows = [];
  for (const entry of Object.values(bank)) (byCurr[entry.currId] ??= []).push(...entry.questions);
  for (const [currId, questions] of Object.entries(byCurr)) {
    if (!questions.length) continue;
    const m = measure(questions);
    rows.push({ currId, n: questions.length, ...m });
    for (const key of Object.keys(LABELS)) {
      if (m[key] > LIMIT) errors.push(`بنك الدروس، المادة ${currId}: ${LABELS[key]} في ${m[key].toFixed(1)}% من الأسئلة (الحد ${LIMIT}%)`);
    }
  }
  return { errors, rows };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'curriculum_chapter_quizzes.js'), 'utf8'), sandbox);
  const { errors, rows } = check(sandbox.window.CHAPTER_QUIZZES);
  for (const r of rows) {
    console.log(`${PENDING[r.currId] ? '…' : '✓'} ${r.currId} (${r.n}): الأطول ${r.longest.toFixed(1)}%، ثاني أطول ${r.second.toFixed(1)}%، الأقصر ${r.shortest.toFixed(1)}%، القوسان ${r.onlyParen.toFixed(1)}%`);
  }
  if (!rows.length) errors.push('لم يُعثر على أسئلة');
  const lessons = checkLessonBank(sandbox.window.LESSON_QUESTION_BANK || {});
  console.log('\nبنك أسئلة الدروس:');
  for (const r of lessons.rows) {
    console.log(`${r.currId} (${r.n}): الأطول ${r.longest.toFixed(1)}%، ثاني أطول ${r.second.toFixed(1)}%، الأقصر ${r.shortest.toFixed(1)}%، القوسان ${r.onlyParen.toFixed(1)}%`);
  }
  if (!lessons.rows.length) errors.push('لم يُعثر على بنك أسئلة الدروس');
  errors.push(...lessons.errors);
  if (errors.length) {
    console.error('\n❌ ' + errors.join('\n❌ '));
    process.exit(1);
  }
  console.log(`\n✅ توازن البدائل ضمن الحدود (بقي ${Object.keys(PENDING).length} مواد بسقف مؤقت).`);
}
