// =========================================================================
// محرك الرسومات التوضيحية المتجهية (SVG) المضمنة داخل الإجابات والحلول والمعلم الذكي
// الرياضيات (8) • الفيزياء (7) • الكيمياء (10) • علم الأحياء (11)
// إعداد المهندس أسامة خليل هاشم
// =========================================================================

window.InlineDiagramEngine = (() => {
  let svgScopeSeq = 0;
  let customTokenSeq = 0;
  const customRegistry = new Map();
  const MAX_CUSTOM_REGISTRY = 400;

  const SUBJECT_META = {
    3: { key: 'english', icon: '📘', label: 'اللغة الإنجليزية', accent: '#4f46e5', bg: '#eef2ff', border: '#c7d2fe', dark: '#3730a3' },
    4: { key: 'arabic', icon: '🖋️', label: 'اللغة العربية', accent: '#b45309', bg: '#fffbeb', border: '#fde68a', dark: '#92400e' },
    5: { key: 'arabic', icon: '🖋️', label: 'اللغة العربية', accent: '#b45309', bg: '#fffbeb', border: '#fde68a', dark: '#92400e' },
    6: { key: 'islamic', icon: '🕌', label: 'التربية الإسلامية', accent: '#047857', bg: '#ecfdf5', border: '#a7f3d0', dark: '#065f46' },
    7: { key: 'physics', icon: '⚛️', label: 'الفيزياء', accent: '#0284c7', bg: '#f0f9ff', border: '#bae6fd', dark: '#0369a1' },
    8: { key: 'math', icon: '📐', label: 'الرياضيات', accent: '#7e22ce', bg: '#faf5ff', border: '#d8b4fe', dark: '#581c87' },
    9: { key: 'social', icon: '🌍', label: 'الاجتماعيات', accent: '#0f766e', bg: '#f0fdfa', border: '#99f6e4', dark: '#115e59' },
    10: { key: 'chemistry', icon: '🧪', label: 'الكيمياء', accent: '#059669', bg: '#ecfdf5', border: '#a7f3d0', dark: '#065f46' },
    11: { key: 'biology', icon: '🧬', label: 'علم الأحياء', accent: '#16a34a', bg: '#f0fdf4', border: '#86efac', dark: '#166534' }
  };

  function hasSubjectSupport(currId) {
    return Boolean(SUBJECT_META[Number(currId)]);
  }

  function getSubjectMeta(currIdOrKey) {
    if (typeof currIdOrKey === 'string') {
      const k = currIdOrKey.toLowerCase();
      const entry = Object.values(SUBJECT_META).find(m => m.key === k);
      if (entry) return entry;
    }
    return SUBJECT_META[Number(currIdOrKey)] || SUBJECT_META[8];
  }

  function getSubjectKey(currId) {
    const meta = SUBJECT_META[Number(currId)];
    return meta ? meta.key : null;
  }

  function getBankList(subjectKey) {
    if (subjectKey === 'english') return window.ENGLISH_DIAGRAMS || [];
    if (subjectKey === 'arabic') return window.ARABIC_DIAGRAMS || [];
    if (subjectKey === 'islamic') return window.ISLAMIC_DIAGRAMS || [];
    if (subjectKey === 'physics') return window.PHYSICS_DIAGRAMS || [];
    if (subjectKey === 'math') return window.MATH_DIAGRAMS || [];
    if (subjectKey === 'social') return window.SOCIAL_DIAGRAMS || [];
    if (subjectKey === 'chemistry') return window.CHEMISTRY_DIAGRAMS || [];
    if (subjectKey === 'biology') return window.BIOLOGY_DIAGRAMS || [];
    return [];
  }

  function findBankDiagram(subjectKey, id) {
    if (!id) return null;
    return getBankList(subjectKey).find(d => d.id === id) || null;
  }

  function normAr(str) {
    if (!str) return '';
    if (typeof normalizeArabicSearchText === 'function') {
      return normalizeArabicSearchText(String(str));
    }
    return String(str)
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[إأآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function toAsciiDigits(str) {
    return String(str || '')
      .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/−/g, '-');
  }

  function stripTags(str) {
    return String(str || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function escSvg(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escHtmlStr(str) {
    if (typeof escapeHtml === 'function') return escapeHtml(str);
    return escSvg(str).replace(/'/g, '&#39;');
  }

  // تعقيم معرفات العناصر الداخلية في SVG لمنع تعارض التدرجات والأسهم عند تكرار الرسوم في الصفحة
  function scopeSvgIds(svgStr) {
    if (!svgStr || typeof svgStr !== 'string') return svgStr || '';
    const suffix = `_s${++svgScopeSeq}`;
    const idMap = new Map();
    let out = svgStr.replace(/\bid\s*=\s*(["'])([^"']+)\1/g, (m, q, idVal) => {
      if (!idMap.has(idVal)) idMap.set(idVal, `${idVal}${suffix}`);
      return `id=${q}${idMap.get(idVal)}${q}`;
    });
    if (idMap.size === 0) return out;
    out = out.replace(/url\(\s*#([^)\s]+)\s*\)/g, (m, ref) => {
      return idMap.has(ref) ? `url(#${idMap.get(ref)})` : m;
    });
    out = out.replace(/(\b(?:xlink:href|href)\s*=\s*)(["'])#([^"']+)\2/g, (m, attr, q, ref) => {
      return idMap.has(ref) ? `${attr}${q}#${idMap.get(ref)}${q}` : m;
    });
    return out;
  }

  function registerCustomSvg(diagObj) {
    const token = `dyn_svg_${++customTokenSeq}`;
    if (customRegistry.size >= MAX_CUSTOM_REGISTRY) {
      const oldestKey = customRegistry.keys().next().value;
      if (oldestKey) customRegistry.delete(oldestKey);
    }
    customRegistry.set(token, { ...diagObj, isDynamic: true, token });
    return token;
  }

  function getCustomSvg(token) {
    return customRegistry.get(token) || null;
  }

  function svgShell(width, height, accent, headerTitle, bodySvg, subjectLabel) {
    return `<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%" style="direction:ltr;text-align:left;display:block;width:100%;height:auto;background:#ffffff;border-radius:10px;font-family:system-ui,-apple-system,Cairo,Segoe UI,sans-serif;">
  <rect width="${width}" height="${height}" rx="10" fill="#f8fafc"/>
  <rect x="8" y="8" width="${width - 16}" height="${height - 16}" rx="8" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.4"/>
  <rect x="16" y="14" width="${width - 32}" height="32" rx="7" fill="${accent}"/>
  <text x="${width / 2}" y="35" fill="#ffffff" font-size="13.5" font-weight="800" text-anchor="middle">${escSvg(headerTitle)}</text>
  ${bodySvg}
  <text x="${width - 18}" y="${height - 15}" fill="#64748b" font-size="10" font-weight="700" text-anchor="end">إعداد المهندس أسامة خليل هاشم</text>
  <text x="18" y="${height - 15}" fill="${accent}" font-size="10" font-weight="700" text-anchor="start">النظام التعليمي التفاعلي • ${escSvg(subjectLabel)}</text>
</svg>`;
  }

  // =========================================================================
  // 1. المولدات المتجهية الديناميكية لمادة الرياضيات (currId === 8)
  // =========================================================================

  function tryBuildMathNumberLineSVG(qRaw, aRaw) {
    const qClean = normAr(stripTags(qRaw));
    const aClean = normAr(stripTags(aRaw));
    const combined = `${qClean} ${aClean}`;
    const qAsc = toAsciiDigits(stripTags(qRaw));
    const aAsc = toAsciiDigits(stripTags(aRaw));

    // أ) متباينات على مستقيم الأعداد
    if (combined.includes('متباين') || combined.includes('مستقيم الاعداد') || combined.includes('خط الاعداد') || combined.includes('مجموعه الحل')) {
      const compoundRe = /(-?\d+(?:\.\d+)?)\s*(<=|>=|≤|≥|<|>)\s*([a-zA-Z])\s*(<=|>=|≤|≥|<|>)\s*(-?\d+(?:\.\d+)?)/g;
      const simpleRe = /([a-zA-Z])\s*(<=|>=|≤|≥|<|>)\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)/g;
      const revSimpleRe = /(-?\d+(?:\.\d+)?)\s*(<=|>=|≤|≥|<|>)\s*([a-zA-Z])\b/g;

      function parseNumToken(tok) {
        if (tok.includes('/')) {
          const [n, d] = tok.split('/').map(Number);
          return d ? +(n / d).toFixed(2) : NaN;
        }
        return Number(tok);
      }

      let matchInfo = null;
      const searchSources = aAsc ? [aAsc, qAsc] : [qAsc];
      for (const src of searchSources) {
        const compMatches = [...src.matchAll(compoundRe)];
        if (compMatches.length > 0) {
          const m = compMatches[compMatches.length - 1];
          const v1 = Number(m[1]), op1 = m[2], vr = m[3], op2 = m[4], v2 = Number(m[5]);
          if (!Number.isNaN(v1) && !Number.isNaN(v2) && v1 < v2 && Math.abs(v1) <= 50 && Math.abs(v2) <= 50) {
            matchInfo = { kind: 'compound', v1, op1, vr, op2, v2 };
            break;
          }
        }
        const simpMatches = [...src.matchAll(simpleRe)];
        if (simpMatches.length > 0) {
          const m = simpMatches[simpMatches.length - 1];
          const vr = m[1], op = m[2], val = parseNumToken(m[3]);
          if (!Number.isNaN(val) && Math.abs(val) <= 60) {
            matchInfo = { kind: 'ray', vr, op, val, rawVal: m[3] };
            break;
          }
        }
        const revMatches = [...src.matchAll(revSimpleRe)];
        if (revMatches.length > 0) {
          const m = revMatches[revMatches.length - 1];
          const val = Number(m[1]), rawOp = m[2], vr = m[3];
          const flip = { '<': '>', '<=': '>=', '≤': '≥', '>': '<', '>=': '<=', '≥': '≤' };
          if (!Number.isNaN(val) && Math.abs(val) <= 60) {
            matchInfo = { kind: 'ray', vr, op: flip[rawOp] || rawOp, val, rawVal: String(val) };
            break;
          }
        }
      }

      if (matchInfo) {
        const W = 640, H = 185;
        const lineY = 104, xLeft = 58, xRight = 582;
        if (matchInfo.kind === 'ray') {
          const { vr, op, val, rawVal } = matchInfo;
          const isGte = op === '>=' || op === '≥';
          const isLte = op === '<=' || op === '≤';
          const isClosed = isGte || isLte;
          const isRight = op === '>' || isGte;
          const center = Math.round(val);
          const minTick = center - 5;
          const maxTick = center + 5;
          const span = maxTick - minTick;
          const toX = v => xLeft + ((v - minTick) / span) * (xRight - xLeft);
          const px = toX(val);

          let ticksSvg = '';
          for (let t = minTick; t <= maxTick; t++) {
            const tx = toX(t);
            const isZero = t === 0;
            ticksSvg += `<line x1="${tx.toFixed(1)}" y1="${lineY - (isZero ? 8 : 5)}" x2="${tx.toFixed(1)}" y2="${lineY + (isZero ? 8 : 5)}" stroke="${isZero ? '#0f172a' : '#64748b'}" stroke-width="${isZero ? 2 : 1.4}"/>`;
            ticksSvg += `<text x="${tx.toFixed(1)}" y="${lineY + 24}" fill="${isZero ? '#0f172a' : '#475569'}" font-size="11.5" font-weight="${isZero ? 900 : 700}" text-anchor="middle">${t}</text>`;
          }
          const rayEnd = isRight ? xRight + 10 : xLeft - 10;
          const arrowPts = isRight
            ? `${xRight + 14},${lineY} ${xRight + 2},${lineY - 6} ${xRight + 2},${lineY + 6}`
            : `${xLeft - 14},${lineY} ${xLeft - 2},${lineY - 6} ${xLeft - 2},${lineY + 6}`;
          const opSym = op === '>=' ? '≥' : (op === '<=' ? '≤' : op);
          const circleDesc = isClosed ? 'دائرة مغلقة ● (العدد مشمول)' : 'دائرة مفتوحة ○ (العدد غير مشمول)';

          const body = `
            <rect x="195" y="54" width="250" height="24" rx="6" fill="#faf5ff" stroke="#d8b4fe"/>
            <text x="320" y="70" fill="#581c87" font-size="12.5" font-weight="900" text-anchor="middle">${escSvg(vr)} ${escSvg(opSym)} ${escSvg(rawVal)}  •  ${circleDesc}</text>
            <line x1="${xLeft - 14}" y1="${lineY}" x2="${xRight + 14}" y2="${lineY}" stroke="#94a3b8" stroke-width="2.2"/>
            ${ticksSvg}
            <line x1="${px.toFixed(1)}" y1="${lineY}" x2="${rayEnd}" y2="${lineY}" stroke="#7e22ce" stroke-width="5" stroke-linecap="round"/>
            <polygon points="${arrowPts}" fill="#7e22ce"/>
            <circle cx="${px.toFixed(1)}" cy="${lineY}" r="6.5" fill="${isClosed ? '#7e22ce' : '#ffffff'}" stroke="#7e22ce" stroke-width="2.8"/>
            <text x="${px.toFixed(1)}" y="${lineY - 13}" fill="#7e22ce" font-size="11.5" font-weight="900" text-anchor="middle">${escSvg(rawVal)}</text>
          `;
          return {
            id: `dyn_math_nl_${vr}_${val}`,
            subjectKey: 'math',
            category: 'المعادلات والمتباينات',
            title: `تمثيل المتباينة (${vr} ${opSym} ${rawVal}) على مستقيم الأعداد`,
            formula: `${vr} ${opSym} ${rawVal}`,
            summary: `يمثّل الحل بشعاع يبدأ من النقطة (${rawVal}) ب${circleDesc} ويتجه نحو ${isRight ? 'اليمين (الأكبر)' : 'اليسار (الأصغر)'}.`,
            keyPoints: [
              isClosed ? 'وجود إشارة المساواة (≥ أو ≤) يعني تضليل الدائرة عند نقطة البداية.' : 'عدم وجود إشارة المساواة (> أو <) يعني إبقاء الدائرة مفتوحة.',
              isRight ? 'الاتجاه نحو اليمين يمثل القيم الأكبر من نقطة البداية.' : 'الاتجاه نحو اليسار يمثل القيم الأصغر من نقطة البداية.'
            ],
            svg: svgShell(W, H, '#7e22ce', `تمثيل حل المتباينة على مستقيم الأعداد: ${vr} ${opSym} ${rawVal}`, body, 'الرياضيات')
          };
        } else {
          const { v1, op1, vr, op2, v2 } = matchInfo;
          const c1 = op1 === '<=' || op1 === '≤';
          const c2 = op2 === '<=' || op2 === '≤';
          const pad = Math.max(2, Math.ceil((v2 - v1) * 0.4));
          const minTick = Math.floor(v1 - pad);
          const maxTick = Math.ceil(v2 + pad);
          const span = Math.max(4, maxTick - minTick);
          const toX = v => xLeft + ((v - minTick) / span) * (xRight - xLeft);
          const p1 = toX(v1), p2 = toX(v2);
          const step = span > 14 ? Math.ceil(span / 10) : 1;
          let ticksSvg = '';
          for (let t = minTick; t <= maxTick; t += step) {
            const tx = toX(t);
            ticksSvg += `<line x1="${tx.toFixed(1)}" y1="${lineY - 5}" x2="${tx.toFixed(1)}" y2="${lineY + 5}" stroke="#64748b" stroke-width="1.4"/>`;
            ticksSvg += `<text x="${tx.toFixed(1)}" y="${lineY + 24}" fill="#475569" font-size="11" font-weight="700" text-anchor="middle">${t}</text>`;
          }
          const op1S = op1 === '<=' ? '≤' : op1;
          const op2S = op2 === '<=' ? '≤' : op2;
          const body = `
            <rect x="200" y="54" width="240" height="24" rx="6" fill="#faf5ff" stroke="#d8b4fe"/>
            <text x="320" y="70" fill="#581c87" font-size="12.5" font-weight="900" text-anchor="middle">${v1} ${op1S} ${vr} ${op2S} ${v2}</text>
            <line x1="${xLeft - 14}" y1="${lineY}" x2="${xRight + 14}" y2="${lineY}" stroke="#94a3b8" stroke-width="2.2"/>
            ${ticksSvg}
            <line x1="${p1.toFixed(1)}" y1="${lineY}" x2="${p2.toFixed(1)}" y2="${lineY}" stroke="#7e22ce" stroke-width="5.5"/>
            <circle cx="${p1.toFixed(1)}" cy="${lineY}" r="6.5" fill="${c1 ? '#7e22ce' : '#ffffff'}" stroke="#7e22ce" stroke-width="2.8"/>
            <circle cx="${p2.toFixed(1)}" cy="${lineY}" r="6.5" fill="${c2 ? '#7e22ce' : '#ffffff'}" stroke="#7e22ce" stroke-width="2.8"/>
          `;
          return {
            id: `dyn_math_nl_int_${v1}_${v2}`,
            subjectKey: 'math',
            category: 'المعادلات والمتباينات',
            title: `تمثيل الفترة (${v1} ${op1S} ${vr} ${op2S} ${v2}) على مستقيم الأعداد`,
            formula: `${v1} ${op1S} ${vr} ${op2S} ${v2}`,
            summary: `فترة محصورة بين ${v1} و ${v2} على مستقيم الأعداد.`,
            keyPoints: ['النقطة المغلقة ● تعني الانتماء للفترة، والمفتوحة ○ تعني عدم الانتماء.'],
            svg: svgShell(W, H, '#7e22ce', `تمثيل المتباينة المركبة على مستقيم الأعداد`, body, 'الرياضيات')
          };
        }
      }
    }

    // ب) تمثيل الجذور والأعداد الحقيقية على مستقيم الأعداد (مثل √8 ≈ 2.8 أو -√2 ≈ -1.4)
    if (combined.includes('مستقيم الاعداد') || combined.includes('خط الاعداد')) {
      const rootM = (`${qAsc} ${aAsc}`).match(/(-?)√\(?(\d+(?:\.\d+)?)\)?(?:\s*[≈=]\s*(-?\d+(?:\.\d+)?))?/);
      if (rootM) {
        const sign = rootM[1] === '-' ? -1 : 1;
        const inner = Number(rootM[2]);
        const approx = rootM[3] ? Number(rootM[3]) : +(sign * Math.sqrt(inner)).toFixed(2);
        if (!Number.isNaN(approx) && Math.abs(approx) <= 25) {
          const W = 640, H = 180;
          const lineY = 104, xLeft = 58, xRight = 582;
          const center = Math.round(approx);
          const minTick = center - 4;
          const maxTick = center + 4;
          const toX = v => xLeft + ((v - minTick) / (maxTick - minTick)) * (xRight - xLeft);
          const px = toX(approx);
          let ticksSvg = '';
          for (let t = minTick; t <= maxTick; t++) {
            const tx = toX(t);
            const isZero = t === 0;
            ticksSvg += `<line x1="${tx.toFixed(1)}" y1="${lineY - (isZero ? 8 : 5)}" x2="${tx.toFixed(1)}" y2="${lineY + (isZero ? 8 : 5)}" stroke="${isZero ? '#0f172a' : '#64748b'}" stroke-width="${isZero ? 2 : 1.4}"/>`;
            ticksSvg += `<text x="${tx.toFixed(1)}" y="${lineY + 24}" fill="${isZero ? '#0f172a' : '#475569'}" font-size="11.5" font-weight="${isZero ? 900 : 700}" text-anchor="middle">${t}</text>`;
          }
          const lbl = `${sign < 0 ? '-' : ''}√${inner} ≈ ${approx}`;
          const body = `
            <rect x="210" y="54" width="220" height="24" rx="6" fill="#faf5ff" stroke="#d8b4fe"/>
            <text x="320" y="70" fill="#581c87" font-size="12.5" font-weight="900" text-anchor="middle">${escSvg(lbl)}</text>
            <line x1="${xLeft - 14}" y1="${lineY}" x2="${xRight + 14}" y2="${lineY}" stroke="#475569" stroke-width="2.2"/>
            ${ticksSvg}
            <line x1="${px.toFixed(1)}" y1="${lineY - 20}" x2="${px.toFixed(1)}" y2="${lineY - 6}" stroke="#7e22ce" stroke-width="2"/>
            <circle cx="${px.toFixed(1)}" cy="${lineY}" r="6.5" fill="#7e22ce" stroke="#ffffff" stroke-width="2"/>
            <text x="${px.toFixed(1)}" y="${lineY - 24}" fill="#7e22ce" font-size="12" font-weight="900" text-anchor="middle">${escSvg(sign < 0 ? `-√${inner}` : `√${inner}`)}</text>
          `;
          return {
            id: `dyn_math_nl_root_${inner}_${sign}`,
            subjectKey: 'math',
            category: 'الأعداد الحقيقية',
            title: `تمثيل العدد الحقيقي (${lbl}) على مستقيم الأعداد`,
            formula: lbl,
            summary: `يقع العدد ${lbl} بين العددين الصحيحين ${Math.floor(approx)} و ${Math.ceil(approx)} على مستقيم الأعداد.`,
            keyPoints: ['نقرب الجذر التربيعي لأقرب عُشر ثم نحدد موقعه بين العددين الصحيحين المتتاليين.'],
            svg: svgShell(W, H, '#7e22ce', `تمثيل الجذر على مستقيم الأعداد: ${lbl}`, body, 'الرياضيات')
          };
        }
      }
    }
    return null;
  }

  function tryBuildMathRightTriangleSVG(qRaw, aRaw) {
    const combined = normAr(stripTags(`${qRaw} ${aRaw}`));
    if (!(combined.includes('فيثاغورس') || combined.includes('مثلث قائم') || combined.includes('الوتر'))) return null;

    const cleanNumSrc = (s) => toAsciiDigits(stripTags(s))
      .replace(/\(\s*\d+\s*[-–]\s*\d+\s*\)/g, ' ')
      .replace(/(?:^|\s)\d+\s*\)/g, ' ');

    const qAsc = cleanNumSrc(qRaw);
    const aAsc = cleanNumSrc(aRaw);

    // إذا كان الجواب يعطي الوتر والضلع القائم صراحةً مثل: الوتر = 12 و b = √(12² - 6²) ≈ 10.4
    const hypExplicit = aAsc.match(/الوتر\s*=\s*(√?\d+(?:\.\d+)?)/);
    const diffRootM = aAsc.match(/([ab])\s*=\s*√\(\s*(√?\d+(?:\.\d+)?)²\s*-\s*(√?\d+(?:\.\d+)?)²\s*\)/i);

    let aLbl, bLbl, cLbl, isRightNote = '';
    if (diffRootM) {
      const cTok = hypExplicit ? hypExplicit[1] : diffRootM[2];
      const legTok = diffRootM[3];
      const cVal = cTok.startsWith('√') ? Math.sqrt(Number(cTok.slice(1))) : Number(cTok);
      const aVal = legTok.startsWith('√') ? Math.sqrt(Number(legTok.slice(1))) : Number(legTok);
      const diffSq = Math.round((cVal ** 2 - aVal ** 2) * 100) / 100;
      const diffRoot = diffSq > 0 ? Math.sqrt(diffSq) : NaN;
      const missingApprox = Number.isNaN(diffRoot) ? '?' : (Number.isInteger(diffRoot) ? String(diffRoot) : diffRoot.toFixed(1));
      const missingDisp = Number.isNaN(diffRoot) ? '?' : (Number.isInteger(diffRoot) ? String(diffRoot) : `√${diffSq} ≈ ${missingApprox}`);
      aLbl = legTok;
      bLbl = missingDisp;
      cLbl = cTok;
      isRightNote = `b = √(${cLbl}² - ${aLbl}²) = ${missingDisp}`;
    } else {
      const asc = `${qAsc} ${aAsc}`;
      const nums = [];
      const dimMatches = [...asc.matchAll(/(?:^|[\s،,=:(])(√?\d+(?:\.\d+)?)\s*(?:cm|m|km|سم|م|كم|وحد[ةه])?(?=[\s،,);.]|$)/gi)];
      for (const m of dimMatches) {
        const tok = m[1];
        const val = tok.startsWith('√') ? Math.sqrt(Number(tok.slice(1))) : Number(tok);
        if (!Number.isNaN(val) && val > 0 && val < 2000 && !nums.includes(tok)) {
          nums.push(tok);
        }
        if (nums.length >= 3) break;
      }
      if (nums.length < 2) return null;

      const parsed = nums.slice(0, 3).map(tok => ({
        tok,
        val: tok.startsWith('√') ? Math.sqrt(Number(tok.slice(1))) : Number(tok)
      }));
      parsed.sort((x, y) => x.val - y.val);

      if (parsed.length === 2) {
        aLbl = parsed[0].tok;
        bLbl = parsed[1].tok;
        const hypSq = Math.round((parsed[0].val ** 2 + parsed[1].val ** 2) * 100) / 100;
        const hyp = Math.sqrt(hypSq);
        cLbl = Number.isInteger(hyp) ? String(hyp) : `√${hypSq}`;
        isRightNote = `c = √(${aLbl}² + ${bLbl}²) = ${cLbl}`;
      } else {
        aLbl = parsed[0].tok;
        bLbl = parsed[1].tok;
        cLbl = parsed[2].tok;
        const left = Math.round(parsed[2].val ** 2);
        const right = Math.round(parsed[0].val ** 2 + parsed[1].val ** 2);
        isRightNote = (Math.abs(left - right) <= 0.1)
          ? `${cLbl}² = ${aLbl}² + ${bLbl}²  (مثلث قائم الزاوية ✓)`
          : `${cLbl}² ≠ ${aLbl}² + ${bLbl}²  (ليس قائم الزاوية ✗)`;
      }
    }

    const W = 640, H = 250;
    const body = `
      <polygon points="105,195 310,195 105,72" fill="#faf5ff" stroke="#7e22ce" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="105" y="179" width="16" height="16" fill="none" stroke="#dc2626" stroke-width="2"/>
      <circle cx="113" cy="187" r="2" fill="#dc2626"/>
      <text x="94" y="138" fill="#15803d" font-size="13" font-weight="900" text-anchor="end">a = ${escSvg(aLbl)}</text>
      <text x="208" y="214" fill="#1d4ed8" font-size="13" font-weight="900" text-anchor="middle">b = ${escSvg(bLbl)}</text>
      <text x="222" y="122" fill="#7e22ce" font-size="13.5" font-weight="900" text-anchor="start">الوتر c = ${escSvg(cLbl)}</text>
      <rect x="350" y="72" width="265" height="125" rx="8" fill="#f8fafc" stroke="#d8b4fe" stroke-width="1.5"/>
      <text x="482" y="98" fill="#581c87" font-size="13" font-weight="900" text-anchor="middle">علاقة فيثاغورس للمثلث</text>
      <rect x="366" y="112" width="233" height="32" rx="6" fill="#faf5ff" stroke="#a855f7"/>
      <text x="482" y="133" fill="#6b21a8" font-size="13" font-weight="900" text-anchor="middle">c² = a² + b²</text>
      <text x="482" y="174" fill="#0f172a" font-size="12" font-weight="800" text-anchor="middle">${escSvg(isRightNote)}</text>
    `;
    return {
      id: `dyn_math_tri_${aLbl}_${bLbl}_${cLbl}`,
      subjectKey: 'math',
      category: 'الهندسة والقياس',
      title: `رسم توضيحي لمثلث فيثاغورس (${aLbl}, ${bLbl}, ${cLbl})`,
      formula: isRightNote,
      summary: `الوتر (${cLbl}) يقابل الزاوية القائمة (90°) والضلعان القائمان هما (${aLbl}) و (${bLbl}).`,
      keyPoints: [
        'الزاوية القائمة (90°) تقع بين الضلعين القائمين وتقابل أطول ضلع (الوتر).',
        isRightNote
      ],
      svg: svgShell(W, H, '#7e22ce', `تمثيل المثلث القائم ومبرهنة فيثاغورس (${aLbl}, ${bLbl}, ${cLbl})`, body, 'الرياضيات')
    };
  }

  function tryBuildMathCoordinatePlaneSVG(qRaw, aRaw) {
    const combined = normAr(stripTags(`${qRaw} ${aRaw}`));
    const isCoordTopic = combined.includes('مستوي احداثي') || combined.includes('نقطت') || combined.includes('ميل') ||
      combined.includes('انعكاس') || combined.includes('دوران') || combined.includes('انسحاب') ||
      combined.includes('داله') || combined.includes('المسافه');
    if (!isCoordTopic) return null;

    const asc = toAsciiDigits(stripTags(`${qRaw} ${aRaw}`));
    const pairRe = /(?:([A-Za-z]'?)\s*)?\(\s*(-?\d+(?:\.\d+)?)\s*[,،]\s*(-?\d+(?:\.\d+)?)\s*\)/g;
    const points = [];
    const seenCoords = new Set();
    for (const m of asc.matchAll(pairRe)) {
      const label = m[1] || `P${points.length + 1}`;
      const x = Number(m[2]), y = Number(m[3]);
      if (Number.isNaN(x) || Number.isNaN(y) || Math.abs(x) > 20 || Math.abs(y) > 20) continue;
      const key = `${x},${y}`;
      if (!seenCoords.has(key)) {
        seenCoords.add(key);
        points.push({ label, x, y, isImage: label.includes("'") });
      }
      if (points.length >= 6) break;
    }
    if (points.length < 2) return null;

    const rawMaxAbs = Math.max(5, ...points.map(p => Math.max(Math.abs(p.x), Math.abs(p.y))));
    const maxAbs = Number.isFinite(rawMaxAbs) ? rawMaxAbs + 1 : 6;
    const range = Math.min(14, Math.ceil(maxAbs));
    const W = 640, H = 305;
    const cx = 210, cy = 166, halfSize = 104;
    const scale = halfSize / range;
    const toPx = x => cx + x * scale;
    const toPy = y => cy - y * scale;

    let grid = '';
    const step = range > 8 ? 2 : 1;
    for (let i = -range; i <= range; i += step) {
      const gx = toPx(i), gy = toPy(i);
      grid += `<line x1="${gx.toFixed(1)}" y1="${cy - halfSize}" x2="${gx.toFixed(1)}" y2="${cy + halfSize}" stroke="#e2e8f0" stroke-width="1"/>`;
      grid += `<line x1="${cx - halfSize}" y1="${gy.toFixed(1)}" x2="${cx + halfSize}" y2="${gy.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
      if (i !== 0 && i % (step * 2) === 0) {
        grid += `<text x="${gx.toFixed(1)}" y="${cy + 12}" fill="#64748b" font-size="9" text-anchor="middle">${i}</text>`;
        grid += `<text x="${cx - 6}" y="${gy.toFixed(1)}" fill="#64748b" font-size="9" text-anchor="end">${i}</text>`;
      }
    }

    let polySvg = '';
    if (points.length === 2) {
      const p1 = points[0], p2 = points[1];
      polySvg = `<line x1="${toPx(p1.x).toFixed(1)}" y1="${toPy(p1.y).toFixed(1)}" x2="${toPx(p2.x).toFixed(1)}" y2="${toPy(p2.y).toFixed(1)}" stroke="#7e22ce" stroke-width="2.5" stroke-dasharray="${p2.isImage ? '5 3' : 'none'}"/>`;
      if (combined.includes('مساف') || combined.includes('ميل')) {
        polySvg += `<line x1="${toPx(p1.x).toFixed(1)}" y1="${toPy(p1.y).toFixed(1)}" x2="${toPx(p2.x).toFixed(1)}" y2="${toPy(p1.y).toFixed(1)}" stroke="#2563eb" stroke-width="1.8" stroke-dasharray="4 3"/>`;
        polySvg += `<line x1="${toPx(p2.x).toFixed(1)}" y1="${toPy(p1.y).toFixed(1)}" x2="${toPx(p2.x).toFixed(1)}" y2="${toPy(p2.y).toFixed(1)}" stroke="#16a34a" stroke-width="1.8" stroke-dasharray="4 3"/>`;
      }
    } else if (points.length >= 3) {
      const origPts = points.filter(p => !p.isImage);
      const imgPts = points.filter(p => p.isImage);
      if (origPts.length >= 2) {
        const dStr = origPts.map(p => `${toPx(p.x).toFixed(1)},${toPy(p.y).toFixed(1)}`).join(' ');
        polySvg += `<polygon points="${dStr}" fill="rgba(126,34,206,0.12)" stroke="#7e22ce" stroke-width="2.2"/>`;
      }
      if (imgPts.length >= 2) {
        const dStr2 = imgPts.map(p => `${toPx(p.x).toFixed(1)},${toPy(p.y).toFixed(1)}`).join(' ');
        polySvg += `<polygon points="${dStr2}" fill="rgba(2,132,199,0.14)" stroke="#0284c7" stroke-width="2.2" stroke-dasharray="5 3"/>`;
      }
    }

    const dotsSvg = points.map(p => {
      const px = toPx(p.x), py = toPy(p.y);
      const col = p.isImage ? '#0284c7' : '#7e22ce';
      return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.8" fill="${col}" stroke="#ffffff" stroke-width="1.5"/>
      <text x="${(px + 6).toFixed(1)}" y="${(py - 6).toFixed(1)}" fill="${col}" font-size="10.5" font-weight="900">${escSvg(p.label)}(${p.x},${p.y})</text>`;
    }).join('');

    const listRows = points.map((p, idx) => {
      const col = p.isImage ? '#0284c7' : '#581c87';
      return `<text x="600" y="${96 + idx * 24}" fill="${col}" font-size="12" font-weight="800" text-anchor="end">• ${escSvg(p.label)} = (${p.x} , ${p.y})</text>`;
    }).join('');

    const body = `
      <rect x="64" y="54" width="292" height="222" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
      ${grid}
      <line x1="${cx - halfSize - 6}" y1="${cy}" x2="${cx + halfSize + 8}" y2="${cy}" stroke="#334155" stroke-width="1.8"/>
      <line x1="${cx}" y1="${cy + halfSize + 6}" x2="${cx}" y2="${cy - halfSize - 8}" stroke="#334155" stroke-width="1.8"/>
      <text x="${cx + halfSize + 12}" y="${cy + 4}" fill="#0f172a" font-size="11" font-weight="900">X</text>
      <text x="${cx}" y="${cy - halfSize - 11}" fill="#0f172a" font-size="11" font-weight="900" text-anchor="middle">Y</text>
      ${polySvg}
      ${dotsSvg}
      <rect x="374" y="54" width="242" height="222" rx="8" fill="#faf5ff" stroke="#d8b4fe" stroke-width="1.4"/>
      <text x="495" y="75" fill="#581c87" font-size="12.5" font-weight="900" text-anchor="middle">إحداثيات النقاط في المستوي</text>
      ${listRows}
      <text x="495" y="258" fill="#475569" font-size="10.5" font-weight="700" text-anchor="middle">الأزواج المرتبة (x , y) ممثلة بيانياً بدقة</text>
    `;

    return {
      id: `dyn_math_coord_${points.map(p => `${p.x}_${p.y}`).join('_')}`,
      subjectKey: 'math',
      category: 'الهندسة الإحداثية',
      title: `التمثيل البياني في المستوي الإحداثي (${points.length} نقاط)`,
      formula: points.map(p => `${p.label}(${p.x}, ${p.y})`).join(' • '),
      summary: `تمثيل إحداثيات النقاط في المستوي الديكارتي مع إبراز المحورين السيني (X) والصادي (Y).`,
      keyPoints: points.map(p => `النقطة ${p.label}(${p.x}, ${p.y})`),
      svg: svgShell(W, H, '#7e22ce', 'التمثيل البياني في المستوي الإحداثي (X , Y)', body, 'الرياضيات')
    };
  }

  // =========================================================================
  // 2. المولدات المتجهية الديناميكية لمادة الكيمياء (currId === 10)
  // =========================================================================

  const CHEM_ELEMENTS = [
    { z: 1, sym: 'H', ar: 'هيدروجين', aliases: ['هيدروجين', 'الهيدروجين'], shells: [1], ionCharge: '+1', ionSym: 'H⁺', ionShells: [], action: 'فقدان أو مساهمة 1 e⁻' },
    { z: 2, sym: 'He', ar: 'هيليوم', aliases: ['هيليوم', 'الهيليوم'], shells: [2], ionCharge: '0', ionSym: 'He', ionShells: [2], action: 'غلاف خارجي مشبع (مستقر)' },
    { z: 3, sym: 'Li', ar: 'ليثيوم', aliases: ['ليثيوم', 'الليثيوم'], shells: [2, 1], ionCharge: '+1', ionSym: 'Li⁺', ionShells: [2], action: 'فقدان 1 e⁻' },
    { z: 4, sym: 'Be', ar: 'بيريليوم', aliases: ['بيريليوم', 'البيريليوم', 'بريليوم'], shells: [2, 2], ionCharge: '+2', ionSym: 'Be²⁺', ionShells: [2], action: 'فقدان 2 e⁻' },
    { z: 5, sym: 'B', ar: 'بورون', aliases: ['بورون', 'البورون'], shells: [2, 3], ionCharge: '+3', ionSym: 'B³⁺', ionShells: [2], action: 'فقدان أو مساهمة 3 e⁻' },
    { z: 6, sym: 'C', ar: 'كربون', aliases: ['كربون', 'الكربون', 'كاربون'], shells: [2, 4], ionCharge: '±4', ionSym: 'C (تساهمي)', ionShells: [2, 4], action: 'مساهمة بـ 4 e⁻' },
    { z: 7, sym: 'N', ar: 'نتروجين', aliases: ['نتروجين', 'النتروجين', 'نيتروجين', 'النيتروجين'], shells: [2, 5], ionCharge: '-3', ionSym: 'N³⁻', ionShells: [2, 8], action: 'اكتساب 3 e⁻' },
    { z: 8, sym: 'O', ar: 'أوكسجين', aliases: ['اوكسجين', 'الاوكسجين', 'اكسجين', 'الاكسجين'], shells: [2, 6], ionCharge: '-2', ionSym: 'O²⁻', ionShells: [2, 8], action: 'اكتساب 2 e⁻' },
    { z: 9, sym: 'F', ar: 'فلور', aliases: ['فلور', 'الفلور', 'فلوريد'], shells: [2, 7], ionCharge: '-1', ionSym: 'F⁻', ionShells: [2, 8], action: 'اكتساب 1 e⁻' },
    { z: 10, sym: 'Ne', ar: 'نيون', aliases: ['نيون', 'النيون'], shells: [2, 8], ionCharge: '0', ionSym: 'Ne', ionShells: [2, 8], action: 'غلاف خارجي مشبع (مستقر)' },
    { z: 11, sym: 'Na', ar: 'صوديوم', aliases: ['صوديوم', 'الصوديوم'], shells: [2, 8, 1], ionCharge: '+1', ionSym: 'Na⁺', ionShells: [2, 8], action: 'فقدان 1 e⁻' },
    { z: 12, sym: 'Mg', ar: 'مغنيسيوم', aliases: ['مغنيسيوم', 'المغنيسيوم'], shells: [2, 8, 2], ionCharge: '+2', ionSym: 'Mg²⁺', ionShells: [2, 8], action: 'فقدان 2 e⁻' },
    { z: 13, sym: 'Al', ar: 'ألمنيوم', aliases: ['المنيوم', 'الالمنيوم', 'الومنيوم'], shells: [2, 8, 3], ionCharge: '+3', ionSym: 'Al³⁺', ionShells: [2, 8], action: 'فقدان 3 e⁻' },
    { z: 14, sym: 'Si', ar: 'سيليكون', aliases: ['سيليكون', 'السيليكون', 'سليكون'], shells: [2, 8, 4], ionCharge: '±4', ionSym: 'Si (تساهمي)', ionShells: [2, 8, 4], action: 'مساهمة بـ 4 e⁻' },
    { z: 15, sym: 'P', ar: 'فسفور', aliases: ['فسفور', 'الفسفور', 'فوسفور'], shells: [2, 8, 5], ionCharge: '-3', ionSym: 'P³⁻', ionShells: [2, 8, 8], action: 'اكتساب 3 e⁻' },
    { z: 16, sym: 'S', ar: 'كبريت', aliases: ['كبريت', 'الكبريت', 'كبريتيد'], shells: [2, 8, 6], ionCharge: '-2', ionSym: 'S²⁻', ionShells: [2, 8, 8], action: 'اكتساب 2 e⁻' },
    { z: 17, sym: 'Cl', ar: 'كلور', aliases: ['كلور', 'الكلور', 'كلوريد'], shells: [2, 8, 7], ionCharge: '-1', ionSym: 'Cl⁻', ionShells: [2, 8, 8], action: 'اكتساب 1 e⁻' },
    { z: 18, sym: 'Ar', ar: 'أرغون', aliases: ['ارغون', 'الارغون', 'ارجون'], shells: [2, 8, 8], ionCharge: '0', ionSym: 'Ar', ionShells: [2, 8, 8], action: 'غلاف خارجي مشبع (مستقر)' },
    { z: 19, sym: 'K', ar: 'بوتاسيوم', aliases: ['بوتاسيوم', 'البوتاسيوم'], shells: [2, 8, 8, 1], ionCharge: '+1', ionSym: 'K⁺', ionShells: [2, 8, 8], action: 'فقدان 1 e⁻' },
    { z: 20, sym: 'Ca', ar: 'كالسيوم', aliases: ['كالسيوم', 'الكالسيوم'], shells: [2, 8, 8, 2], ionCharge: '+2', ionSym: 'Ca²⁺', ionShells: [2, 8, 8], action: 'فقدان 2 e⁻' }
  ];

  function detectChemElements(rawText) {
    const clean = normAr(stripTags(rawText));
    const asc = toAsciiDigits(stripTags(rawText));
    const found = [];
    const seenZ = new Set();

    // 1. مطابقة حسب الأسماء العربية والأعداد الذرية
    for (const el of CHEM_ELEMENTS) {
      if (el.aliases.some(al => clean.includes(normAr(al)))) {
        if (!seenZ.has(el.z)) {
          seenZ.add(el.z);
          found.push(el);
        }
      }
    }
    // 2. مطابقة حسب العدد الذري الصريح (العدد الذري = 13 أو Z = 7)
    for (const m of asc.matchAll(/(?:العدد الذري|Z)\s*(?:له|لها|=|:|يساوي)?\s*(\d{1,2})/gi)) {
      const z = Number(m[1]);
      const el = CHEM_ELEMENTS.find(e => e.z === z);
      if (el && !seenZ.has(el.z)) {
        seenZ.add(el.z);
        found.push(el);
      }
    }
    // 3. مطابقة الرمز الكيميائي المستقل مثل Na, Al, Cl, Mg
    for (const el of CHEM_ELEMENTS) {
      if (el.sym.length === 2 && new RegExp(`(?:^|[^A-Za-z])${el.sym}(?:[^A-Za-z]|$)`, 'g').test(asc)) {
        if (!seenZ.has(el.z)) {
          seenZ.add(el.z);
          found.push(el);
        }
      }
    }
    return found.slice(0, 2);
  }

  function renderBohrShells(cx, cy, shells, label, badgeText, badgeBg, badgeColor, zNum, sym) {
    const radii = [26, 44, 62, 78];
    const shellNames = ['K', 'L', 'M', 'N'];
    let out = `
      <circle cx="${cx}" cy="${cy}" r="15" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
      <text x="${cx}" y="${cy + 3.5}" fill="#92400e" font-size="10.5" font-weight="900" text-anchor="middle">${escSvg(sym)}+${zNum}</text>
    `;
    shells.forEach((eCount, sIdx) => {
      const r = radii[sIdx] || (78 + (sIdx - 3) * 14);
      out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="${sIdx === shells.length - 1 ? 'none' : '3 2'}"/>`;
      const isOuter = sIdx === shells.length - 1;
      for (let i = 0; i < eCount; i++) {
        const angle = (2 * Math.PI * i) / eCount - Math.PI / 2;
        const ex = cx + r * Math.cos(angle);
        const ey = cy + r * Math.sin(angle);
        out += `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="3.6" fill="${isOuter ? '#059669' : '#0284c7'}" stroke="#ffffff" stroke-width="1"/>`;
      }
    });
    const shellDesc = shells.length > 0 ? shells.map((c, idx) => `${shellNames[idx]}=${c}`).join(' , ') : '0 e⁻';
    out += `
      <rect x="${cx - 72}" y="${cy + 86}" width="144" height="24" rx="6" fill="${badgeBg}" stroke="${badgeColor}"/>
      <text x="${cx}" y="${cy + 102}" fill="${badgeColor}" font-size="11" font-weight="900" text-anchor="middle">${escSvg(label)}</text>
      <text x="${cx}" y="${cy + 123}" fill="#475569" font-size="10.5" font-weight="700" text-anchor="middle">${escSvg(badgeText)} (${escSvg(shellDesc)})</text>
    `;
    return out;
  }

  function tryBuildChemBohrAtomSVG(qRaw, aRaw) {
    const combined = normAr(stripTags(`${qRaw} ${aRaw}`));
    const hasBohrCue = combined.includes('البنيه الالكترونيه') || combined.includes('التوزيع الالكتروني') ||
      combined.includes('توزيع الكتروني') || combined.includes('ارسم') || combined.includes('ذره وايون') ||
      combined.includes('غلاف') || combined.includes('اغلفه') || combined.includes('الكترونات التكافؤ') ||
      (combined.includes('العدد الذري') && combined.includes('ايون'));
    if (!hasBohrCue) return null;

    const elements = detectChemElements(`${qRaw} ${aRaw}`);
    if (elements.length === 0) return null;

    const W = 640;
    const rowH = 225;
    const H = elements.length === 1 ? 292 : 518;
    let body = '';

    elements.forEach((el, idx) => {
      const cy = 132 + idx * rowH;
      const isNoble = el.ionCharge === '0';
      const ionLabel = isNoble ? `ذرة ${el.ar} المستقرة (${el.sym})` : `أيون ${el.ar} (${el.ionSym})`;
      const ionBg = el.ionCharge.startsWith('+') ? '#dbeafe' : (el.ionCharge.startsWith('-') ? '#fee2e2' : '#dcfce7');
      const ionCol = el.ionCharge.startsWith('+') ? '#1d4ed8' : (el.ionCharge.startsWith('-') ? '#b91c1c' : '#15803d');

      body += renderBohrShells(165, cy, el.shells, `ذرة ${el.ar} المتعادلة (${el.sym})`, `Z=${el.z}`, '#ecfdf5', '#065f46', el.z, el.sym);
      body += `
        <line x1="258" y1="${cy}" x2="368" y2="${cy}" stroke="#059669" stroke-width="2.8"/>
        <polygon points="374,${cy} 362,${cy - 6} 362,${cy + 6}" fill="#059669"/>
        <rect x="255" y="${cy - 30}" width="122" height="22" rx="5" fill="#ecfdf5" stroke="#a7f3d0"/>
        <text x="316" y="${cy - 15}" fill="#065f46" font-size="10.5" font-weight="800" text-anchor="middle">${escSvg(el.action)}</text>
      `;
      body += renderBohrShells(472, cy, el.ionShells, ionLabel, `الشحنة ${el.ionCharge}`, ionBg, ionCol, el.z, el.sym);
      if (idx === 0 && elements.length > 1) {
        body += `<line x1="30" y1="${cy + 132}" x2="610" y2="${cy + 132}" stroke="#cbd5e1" stroke-dasharray="5 4"/>`;
      }
    });

    const elNames = elements.map(e => `${e.ar} (${e.sym} = ${e.z})`).join(' و ');
    return {
      id: `dyn_chem_bohr_${elements.map(e => e.sym).join('_')}`,
      subjectKey: 'chemistry',
      category: 'البناء الذري',
      title: `رسم التوزيع الإلكتروني لذرة وأيون ${elNames}`,
      formula: elements.map(e => `${e.sym}: [${e.shells.join(', ')}] ➔ ${e.ionSym}`).join('  |  '),
      summary: `يوضح الرسم توزيع الإلكترونات في الأغلفة الرئيسية (K, L, M, N) وتحوّل الذرة المتعادلة إلى أيون مستقر عبر ${elements.map(e => e.action).join(' و ')}.`,
      keyPoints: elements.map(e => `${e.ar} (Z=${e.z}): توزيع الذرة (${e.shells.join('، ')}) ➔ ${e.action} ➔ ${e.ionSym}`),
      svg: svgShell(W, H, '#059669', `البنية الإلكترونية لذرة وأيون ${elNames}`, body, 'الكيمياء')
    };
  }

  function tryBuildChemBondSVG(qRaw, aRaw) {
    const asc = toAsciiDigits(stripTags(`${qRaw} ${aRaw}`));
    const clean = normAr(stripTags(`${qRaw} ${aRaw}`));
    const normSub = asc.replace(/₀/g, '0').replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3').replace(/₄/g, '4');

    const BOND_SPECS = [
      { key: 'NaCl', match: /\bNaCl\b|كلوريد الصوديوم/i, type: 'ionic', title: 'الرابطة الأيونية في كلوريد الصوديوم (NaCl)', formula: 'Na⁺ + Cl⁻ ➔ NaCl', desc: 'تفقد ذرة الصوديوم 1 e⁻ لتصبح Na⁺ وتكتسبه ذرة الكلور لتصبح Cl⁻', left: 'Na (2,8,1) ➔ Na⁺', right: 'Cl (2,8,7) ➔ Cl⁻', transfer: 'انتقال 1 e⁻' },
      { key: 'Na2O', match: /\bNa2O\b|اوكسيد الصوديوم/i, type: 'ionic', title: 'الرابطة الأيونية في أوكسيد الصوديوم (Na₂O)', formula: '2Na⁺ + O²⁻ ➔ Na₂O', desc: 'تفقد ذرتا صوديوم إلكترونين وتكتسبهما ذرة الأوكسجين ليصبح O²⁻', left: '2 × Na⁺ (2,8)', right: 'O²⁻ (2,8)', transfer: 'انتقال 2 e⁻' },
      { key: 'MgO', match: /\bMgO\b|اوكسيد المغنيسيوم/i, type: 'ionic', title: 'الرابطة الأيونية في أوكسيد المغنيسيوم (MgO)', formula: 'Mg²⁺ + O²⁻ ➔ MgO', desc: 'تفقد ذرة المغنيسيوم 2 e⁻ لتصبح Mg²⁺ وتكتسبهما ذرة الأوكسجين لتصبح O²⁻', left: 'Mg²⁺ (2,8)', right: 'O²⁻ (2,8)', transfer: 'انتقال 2 e⁻' },
      { key: 'LiF', match: /\bLiF\b|فلوريد الليثيوم/i, type: 'ionic', title: 'الرابطة الأيونية في فلوريد الليثيوم (LiF)', formula: 'Li⁺ + F⁻ ➔ LiF', desc: 'تفقد ذرة الليثيوم 1 e⁻ وتكتسبه ذرة الفلور', left: 'Li⁺ (2)', right: 'F⁻ (2,8)', transfer: 'انتقال 1 e⁻' },
      { key: 'CaCl2', match: /\bCaCl2\b|كلوريد الكالسيوم/i, type: 'ionic', title: 'الرابطة الأيونية في كلوريد الكالسيوم (CaCl₂)', formula: 'Ca²⁺ + 2Cl⁻ ➔ CaCl₂', desc: 'تفقد ذرة الكالسيوم 2 e⁻ تكتسبها ذرتا كلور', left: 'Ca²⁺ (2,8,8)', right: '2 × Cl⁻ (2,8,8)', transfer: 'انتقال 2 e⁻' },
      { key: 'H2O', match: /\bH2O\b|جزيء الماء/i, type: 'covalent', title: 'الرابطة التساهمية في جزيء الماء (H₂O)', formula: 'H — O — H  (زوجان مشتركان)', desc: 'تساهم ذرة الأوكسجين بإلكترونين مع ذرتي هيدروجين', center: 'O', satellites: ['H', 'H'], pairs: 'رابطتان تساهميتان أحاديتان' },
      { key: 'NH3', match: /\bNH3\b|الامونيا|امونيا/i, type: 'covalent', title: 'الرابطة التساهمية في جزيء الأمونيا (NH₃)', formula: 'N مع 3 ذرات H (ثلاث روابط تساهمية)', desc: 'تساهم ذرة النتروجين بـ 3 إلكترونات مع 3 ذرات هيدروجين', center: 'N', satellites: ['H', 'H', 'H'], pairs: '3 أزواج إلكترونية مشتركة' },
      { key: 'CH4', match: /\bCH4\b|الميثان|ميثان/i, type: 'covalent', title: 'الرابطة التساهمية في جزيء الميثان (CH₄)', formula: 'C مع 4 ذرات H (أربع روابط تساهمية)', desc: 'تساهم ذرة الكربون بـ 4 إلكترونات مع 4 ذرات هيدروجين', center: 'C', satellites: ['H', 'H', 'H', 'H'], pairs: '4 أزواج إلكترونية مشتركة' },
      { key: 'HCl', match: /\bHCl\b|كلوريد الهيدروجين/i, type: 'covalent', title: 'الرابطة التساهمية في كلوريد الهيدروجين (HCl)', formula: 'H : Cl  (زوج مشترك واحد)', desc: 'تشارك ذرة H وذرة Cl بزوج إلكتروني مشترك واحد', center: 'Cl', satellites: ['H'], pairs: 'زوج إلكتروني مشترك' },
      { key: 'CO2', match: /\bCO2\b|ثنائي اوكسيد الكربون/i, type: 'covalent', title: 'الرابطة التساهمية المزدوجة في (CO₂)', formula: 'O = C = O', desc: 'تشارك ذرة الكربون برابطتين تساهميتين مزدوجتين مع ذرتي أوكسجين', center: 'C', satellites: ['O', 'O'], pairs: 'رابطتان تساهميتان مزدوجتان' }
    ];

    if (!(clean.includes('رابط') || clean.includes('ترابط') || clean.includes('ارسم') || clean.includes('وضح') || clean.includes('جزيء'))) {
      return null;
    }

    const spec = BOND_SPECS.find(s => s.match.test(normSub) || s.match.test(clean));
    if (!spec) return null;

    const W = 640, H = 240;
    let body = '';
    if (spec.type === 'ionic') {
      body = `
        <rect x="38" y="64" width="190" height="118" rx="10" fill="#eff6ff" stroke="#3b82f6" stroke-width="2"/>
        <text x="133" y="102" fill="#1d4ed8" font-size="16" font-weight="900" text-anchor="middle">${escSvg(spec.left)}</text>
        <text x="133" y="132" fill="#334155" font-size="11.5" font-weight="700" text-anchor="middle">أيون موجب (فقد إلكترونات)</text>
        <text x="133" y="162" fill="#1e40af" font-size="12" font-weight="900" text-anchor="middle">+</text>

        <line x1="238" y1="120" x2="394" y2="120" stroke="#059669" stroke-width="3"/>
        <polygon points="402,120 390,114 390,126" fill="#059669"/>
        <rect x="255" y="86" width="130" height="24" rx="6" fill="#ecfdf5" stroke="#059669"/>
        <text x="320" y="102" fill="#065f46" font-size="11.5" font-weight="900" text-anchor="middle">${escSvg(spec.transfer)}</text>
        <text x="320" y="148" fill="#047857" font-size="11.5" font-weight="800" text-anchor="middle">تجاذب إلكتروستاتيكي</text>

        <rect x="412" y="64" width="190" height="118" rx="10" fill="#fef2f2" stroke="#ef4444" stroke-width="2"/>
        <text x="507" y="102" fill="#b91c1c" font-size="16" font-weight="900" text-anchor="middle">${escSvg(spec.right)}</text>
        <text x="507" y="132" fill="#334155" font-size="11.5" font-weight="700" text-anchor="middle">أيون سالب (اكتسب إلكترونات)</text>
        <text x="507" y="162" fill="#991b1b" font-size="12" font-weight="900" text-anchor="middle">−</text>

        <rect x="110" y="192" width="420" height="26" rx="6" fill="#ecfdf5" stroke="#a7f3d0"/>
        <text x="320" y="209" fill="#064e3b" font-size="12" font-weight="900" text-anchor="middle">${escSvg(spec.formula)}</text>
      `;
    } else {
      const cx = 230, cy = 126;
      const offsets = spec.satellites.length === 1 ? [[85, 0]]
        : (spec.satellites.length === 2 ? [[-82, 0], [82, 0]]
          : (spec.satellites.length === 3 ? [[-78, 34], [78, 34], [0, -68]]
            : [[-80, 0], [80, 0], [0, -64], [0, 64]]));
      let molSvg = `<circle cx="${cx}" cy="${cy}" r="30" fill="#dcfce7" stroke="#059669" stroke-width="2.4"/>
        <text x="${cx}" y="${cy + 6}" fill="#065f46" font-size="17" font-weight="900" text-anchor="middle">${escSvg(spec.center)}</text>`;
      spec.satellites.forEach((sat, idx) => {
        const [dx, dy] = offsets[idx];
        const sx = cx + dx, sy = cy + dy;
        const mx = (cx + sx) / 2, my = (cy + sy) / 2;
        molSvg += `
          <line x1="${cx}" y1="${cy}" x2="${sx}" y2="${sy}" stroke="#0284c7" stroke-width="3.5" opacity="0.4"/>
          <circle cx="${sx}" cy="${sy}" r="20" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
          <text x="${sx}" y="${sy + 5}" fill="#0369a1" font-size="13.5" font-weight="900" text-anchor="middle">${escSvg(sat)}</text>
          <circle cx="${mx - 4}" cy="${my}" r="3.4" fill="#059669"/><circle cx="${mx + 4}" cy="${my}" r="3.4" fill="#0284c7"/>
        `;
      });
      body = `
        ${molSvg}
        <rect x="360" y="68" width="256" height="122" rx="10" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5"/>
        <text x="488" y="96" fill="#065f46" font-size="13" font-weight="900" text-anchor="middle">${escSvg(spec.formula)}</text>
        <text x="488" y="126" fill="#047857" font-size="11.5" font-weight="800" text-anchor="middle">${escSvg(spec.pairs)}</text>
        <text x="488" y="158" fill="#334155" font-size="10.5" font-weight="700" text-anchor="middle">مشاركة إلكترونية للوصول لحالة الاستقرار</text>
      `;
    }

    return {
      id: `dyn_chem_bond_${spec.key}`,
      subjectKey: 'chemistry',
      category: 'الروابط الكيميائية',
      title: spec.title,
      formula: spec.formula,
      summary: spec.desc,
      keyPoints: [spec.formula, spec.desc],
      svg: svgShell(W, H, '#059669', spec.title, body, 'الكيمياء')
    };
  }

  function tryBuildChemPhScaleSVG(qRaw, aRaw) {
    const asc = toAsciiDigits(stripTags(`${qRaw} ${aRaw}`));
    const clean = normAr(stripTags(`${qRaw} ${aRaw}`));
    if (!(clean.includes('ph') || clean.includes('الرقم الهيدروجيني') || clean.includes('الهيدروجيني'))) return null;
    const m = asc.match(/(?:pH(?:\s*له|\s*يساوي)?|الرقم الهيدروجيني(?:\s*له|\s*يساوي)?)\s*(?:=|يساوي|هو|:)?\s*(\d{1,2}(?:\.\d+)?)/i);
    if (!m) return null;
    const ph = Number(m[1]);
    if (Number.isNaN(ph) || ph < 0 || ph > 14) return null;

    const W = 640, H = 200;
    const xStart = 42, cellW = 37, barY = 98, barH = 32;
    const phColors = ['#b91c1c','#dc2626','#ea580c','#f97316','#f59e0b','#eab308','#84cc16','#22c55e','#14b8a6','#06b6d4','#0284c7','#2563eb','#4f46e5','#6d28d9','#581c87'];
    let cells = '';
    for (let i = 0; i <= 14; i++) {
      const cx = xStart + i * cellW;
      cells += `<rect x="${cx}" y="${barY}" width="${cellW - 2}" height="${barH}" rx="4" fill="${phColors[i]}"/>`;
      cells += `<text x="${cx + (cellW - 2) / 2}" y="${barY + 21}" fill="#ffffff" font-size="11.5" font-weight="900" text-anchor="middle">${i}</text>`;
    }
    const ptrX = xStart + ph * cellW + (cellW - 2) / 2;
    const kind = ph < 7 ? 'محلول حامضي (Acidic)' : (ph === 7 ? 'محلول متعادل (Neutral)' : 'محلول قاعدي (Basic)');
    const kindCol = ph < 7 ? '#dc2626' : (ph === 7 ? '#16a34a' : '#2563eb');
    const body = `
      <rect x="145" y="52" width="350" height="24" rx="6" fill="#f8fafc" stroke="${kindCol}"/>
      <text x="320" y="68" fill="${kindCol}" font-size="12" font-weight="900" text-anchor="middle">pH = ${ph}  •  ${kind}</text>
      ${cells}
      <polygon points="${ptrX.toFixed(1)},${barY - 2} ${(ptrX - 7).toFixed(1)},${barY - 14} ${(ptrX + 7).toFixed(1)},${barY - 14}" fill="#0f172a"/>
      <text x="95" y="${barY + 52}" fill="#dc2626" font-size="11" font-weight="800" text-anchor="middle">حامضي قوي (0–3)</text>
      <text x="320" y="${barY + 52}" fill="#16a34a" font-size="11" font-weight="800" text-anchor="middle">متعادل (pH = 7)</text>
      <text x="545" y="${barY + 52}" fill="#2563eb" font-size="11" font-weight="800" text-anchor="middle">قاعدي قوي (11–14)</text>
    `;
    return {
      id: `dyn_chem_ph_${ph}`,
      subjectKey: 'chemistry',
      category: 'الدلائل والأملاح',
      title: `تحديد قيمة (pH = ${ph}) على مقياس الرقم الهيدروجيني`,
      formula: `pH = ${ph} (${kind})`,
      summary: `تقع القيمة pH = ${ph} ضمن نطاق ${kind}.`,
      keyPoints: ['pH < 7 حامضي (يحمر زهرة الشمس)', 'pH = 7 متعادل', 'pH > 7 قاعدي (يزرق زهرة الشمس)'],
      svg: svgShell(W, H, '#059669', `مقياس الرقم الهيدروجيني عند القيمة pH = ${ph}`, body, 'الكيمياء')
    };
  }

  // =========================================================================
  // 3. المولدات المتجهية الديناميكية لمادة الفيزياء (currId === 7)
  // =========================================================================

  function tryBuildPhysicsDisplacementSVG(qRaw, aRaw) {
    const clean = normAr(stripTags(`${qRaw} ${aRaw}`));
    if (!(clean.includes('ازاح') && (clean.includes('محصل') || clean.includes('شرق') || clean.includes('غرب') || clean.includes('شمال') || clean.includes('جنوب')))) {
      return null;
    }
    const asc = toAsciiDigits(stripTags(`${qRaw} ${aRaw}`));
    const vecMatches = [...asc.matchAll(/(\d+(?:\.\d+)?)\s*(km|m|cm|كم|م)\s*(?:ب[إا]تجاه\s*)?(الشرق|شرقا|الغرب|غربا|الشمال|شمالا|الجنوب|جنوبا)/gi)];
    if (vecMatches.length < 2) return null;

    const normDir = d => {
      const s = normAr(d);
      if (s.includes('شرق')) return { dx: 1, dy: 0, label: 'شرقاً' };
      if (s.includes('غرب')) return { dx: -1, dy: 0, label: 'غرباً' };
      if (s.includes('شمال')) return { dx: 0, dy: -1, label: 'شمالاً' };
      return { dx: 0, dy: 1, label: 'جنوباً' };
    };

    const v1 = { val: Number(vecMatches[0][1]), unit: vecMatches[0][2], ...normDir(vecMatches[0][3]) };
    const v2 = { val: Number(vecMatches[1][1]), unit: vecMatches[1][2], ...normDir(vecMatches[1][3]) };
    const rx = v1.val * v1.dx + v2.val * v2.dx;
    const ry = -(v1.val * v1.dy + v2.val * v2.dy); // رياضي: الشمال موجب
    const magR = Math.round(Math.hypot(rx, ry) * 100) / 100;
    const isPerp = (v1.dx !== 0 && v2.dy !== 0) || (v1.dy !== 0 && v2.dx !== 0);

    const W = 640, H = 245;
    let body = '';
    if (isPerp) {
      const ox = 115, oy = 175, maxLen = 115;
      const scale = maxLen / Math.max(v1.val, v2.val, 1);
      const p1x = ox + v1.dx * v1.val * scale, p1y = oy + v1.dy * v1.val * scale;
      const p2x = p1x + v2.dx * v2.val * scale, p2y = p1y + v2.dy * v2.val * scale;
      body = `
        <rect x="44" y="54" width="290" height="162" rx="8" fill="#f0f9ff" stroke="#bae6fd"/>
        <line x1="${ox}" y1="${oy}" x2="${p1x.toFixed(1)}" y2="${p1y.toFixed(1)}" stroke="#2563eb" stroke-width="3.2"/>
        <line x1="${p1x.toFixed(1)}" y1="${p1y.toFixed(1)}" x2="${p2x.toFixed(1)}" y2="${p2y.toFixed(1)}" stroke="#16a34a" stroke-width="3.2"/>
        <line x1="${ox}" y1="${oy}" x2="${p2x.toFixed(1)}" y2="${p2y.toFixed(1)}" stroke="#dc2626" stroke-width="3.5" stroke-dasharray="6 3"/>
        <circle cx="${ox}" cy="${oy}" r="4.5" fill="#0f172a"/>
        <circle cx="${p2x.toFixed(1)}" cy="${p2y.toFixed(1)}" r="4.5" fill="#dc2626"/>
        <text x="${((ox + p1x) / 2).toFixed(1)}" y="${((oy + p1y) / 2 + 15).toFixed(1)}" fill="#1d4ed8" font-size="11.5" font-weight="900" text-anchor="middle">x₁=${v1.val}${v1.unit}</text>
        <text x="${((p1x + p2x) / 2 + 10).toFixed(1)}" y="${((p1y + p2y) / 2).toFixed(1)}" fill="#15803d" font-size="11.5" font-weight="900">x₂=${v2.val}${v2.unit}</text>
        <text x="${((ox + p2x) / 2 - 12).toFixed(1)}" y="${((oy + p2y) / 2 - 8).toFixed(1)}" fill="#dc2626" font-size="12" font-weight="900" text-anchor="end">xR=${magR}${v1.unit}</text>
      `;
    } else {
      const sameDir = (v1.dx === v2.dx && v1.dy === v2.dy);
      body = `
        <rect x="44" y="54" width="290" height="162" rx="8" fill="#f0f9ff" stroke="#bae6fd"/>
        <line x1="70" y1="100" x2="180" y2="100" stroke="#2563eb" stroke-width="4"/>
        <polygon points="186,100 175,94 175,106" fill="#2563eb"/>
        <text x="125" y="88" fill="#1d4ed8" font-size="11.5" font-weight="900" text-anchor="middle">x₁ = ${v1.val} ${v1.unit} ${v1.label}</text>
        <line x1="${sameDir ? 188 : 300}" y1="130" x2="${sameDir ? 298 : 190}" y2="130" stroke="#16a34a" stroke-width="4"/>
        <polygon points="${sameDir ? '304,130 293,124 293,136' : '184,130 195,124 195,136'}" fill="#16a34a"/>
        <text x="242" y="118" fill="#15803d" font-size="11.5" font-weight="900" text-anchor="middle">x₂ = ${v2.val} ${v2.unit} ${v2.label}</text>
        <line x1="70" y1="172" x2="290" y2="172" stroke="#dc2626" stroke-width="4.5"/>
        <polygon points="298,172 286,166 286,178" fill="#dc2626"/>
        <text x="184" y="196" fill="#b91c1c" font-size="12.5" font-weight="900" text-anchor="middle">المحصلة xR = ${magR} ${v1.unit}</text>
      `;
    }

    const formulaTxt = isPerp
      ? `xR = √(${v1.val}² + ${v2.val}²) = ${magR} ${v1.unit}`
      : (v1.dx === v2.dx && v1.dy === v2.dy ? `xR = x₁ + x₂ = ${v1.val} + ${v2.val} = ${magR} ${v1.unit}` : `xR = |x₁ - x₂| = ${magR} ${v1.unit}`);

    body += `
      <rect x="352" y="54" width="262" height="162" rx="8" fill="#ffffff" stroke="#7dd3fc" stroke-width="1.4"/>
      <text x="483" y="82" fill="#0369a1" font-size="13" font-weight="900" text-anchor="middle">حساب محصلة الإزاحتين</text>
      <text x="598" y="110" fill="#334155" font-size="11.5" font-weight="700" text-anchor="end">• الإزاحة الأولى: ${v1.val} ${v1.unit} ${v1.label}</text>
      <text x="598" y="132" fill="#334155" font-size="11.5" font-weight="700" text-anchor="end">• الإزاحة الثانية: ${v2.val} ${v2.unit} ${v2.label}</text>
      <rect x="366" y="150" width="234" height="34" rx="6" fill="#f0f9ff" stroke="#0284c7"/>
      <text x="483" y="172" fill="#0369a1" font-size="12" font-weight="900" text-anchor="middle">${escSvg(formulaTxt)}</text>
    `;

    return {
      id: `dyn_phy_disp_${v1.val}_${v2.val}`,
      subjectKey: 'physics',
      category: 'الحركة والقياس',
      title: `مخطط متجهات محصلة الإزاحة (${v1.val} و ${v2.val} ${v1.unit})`,
      formula: formulaTxt,
      summary: `رسم المتجهات يبين الإزاحة الأولى (${v1.val} ${v1.unit} ${v1.label}) والثانية (${v2.val} ${v2.unit} ${v2.label}) والمحصلة (${magR} ${v1.unit}).`,
      keyPoints: [formulaTxt],
      svg: svgShell(W, H, '#0284c7', 'مخطط حساب محصلة الإزاحتين بيانياً', body, 'الفيزياء')
    };
  }

  function tryBuildPhysicsLeverSVG(qRaw, aRaw) {
    const clean = normAr(stripTags(`${qRaw} ${aRaw}`));
    if (!clean.includes('عتل')) return null;

    let leverClass = null;
    if (clean.includes('النوع الاول') || clean.includes('نوع اول')) leverClass = 1;
    else if (clean.includes('النوع الثاني') || clean.includes('نوع ثاني')) leverClass = 2;
    else if (clean.includes('النوع الثالث') || clean.includes('نوع ثالث')) leverClass = 3;

    const asc = toAsciiDigits(stripTags(`${qRaw} ${aRaw}`));
    const f1M = asc.match(/F1\s*=\s*(\d+(?:\.\d+)?)/i);
    const f2M = asc.match(/F2\s*=\s*(\d+(?:\.\d+)?)/i);
    const d1M = asc.match(/d1\s*=\s*(\d+(?:\.\d+)?)/i);
    const d2M = asc.match(/d2\s*=\s*(\d+(?:\.\d+)?)/i);

    if (!leverClass && !(f1M || f2M)) return null;
    const cls = leverClass || 1;
    const W = 640, H = 230;
    const fulX = cls === 1 ? 320 : (cls === 2 ? 120 : 120);
    const f1X = cls === 1 ? 120 : (cls === 2 ? 520 : 320);
    const f2X = cls === 1 ? 520 : (cls === 2 ? 320 : 520);

    const body = `
      <rect x="70" y="106" width="500" height="12" rx="4" fill="#334155"/>
      <!-- Fulcrum -->
      <polygon points="${fulX},118 ${fulX - 20},152 ${fulX + 20},152" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
      <text x="${fulX}" y="170" fill="#92400e" font-size="11.5" font-weight="900" text-anchor="middle">المرتكز (F)</text>
      <!-- Effort F1 -->
      <line x1="${f1X}" y1="${cls === 1 ? 62 : 148}" x2="${f1X}" y2="${cls === 1 ? 102 : 70}" stroke="#0284c7" stroke-width="3.5"/>
      <polygon points="${f1X},${cls === 1 ? 105 : 64} ${f1X - 6},${cls === 1 ? 94 : 76} ${f1X + 6},${cls === 1 ? 94 : 76}" fill="#0284c7"/>
      <text x="${f1X}" y="56" fill="#0369a1" font-size="12" font-weight="900" text-anchor="middle">القوة F₁${f1M ? ' = ' + f1M[1] + 'N' : ''}</text>
      <!-- Load F2 -->
      <rect x="${f2X - 20}" y="82" width="40" height="24" rx="4" fill="#dc2626"/>
      <text x="${f2X}" y="74" fill="#b91c1c" font-size="12" font-weight="900" text-anchor="middle">المقاومة F₂${f2M ? ' = ' + f2M[1] + 'N' : ''}</text>
      <!-- Law Pill -->
      <rect x="130" y="182" width="380" height="26" rx="6" fill="#f0f9ff" stroke="#0284c7"/>
      <text x="320" y="199" fill="#0369a1" font-size="12" font-weight="900" text-anchor="middle">العتلة من النوع (${cls})  •  F₁ × d₁ = F₂ × d₂${d1M && d2M ? ` (d₁=${d1M[1]}m, d₂=${d2M[1]}m)` : ''}</text>
    `;
    return {
      id: `dyn_phy_lever_${cls}_${f1M ? f1M[1] : 'x'}`,
      subjectKey: 'physics',
      category: 'الآلات البسيطة',
      title: `مخطط العتلة من النوع (${cls}) وقانون العتلات`,
      formula: 'F₁ × d₁ = F₂ × d₂  |  MA = F₂ / F₁ = d₁ / d₂',
      summary: `تمثيل مواضع المرتكز والقوة F₁ والمقاومة F₂ في عتلة النوع ${cls}.`,
      keyPoints: ['قانون العتلات: القوة × ذراعها = المقاومة × ذراعها.'],
      svg: svgShell(W, H, '#0284c7', `مخطط العتلة من النوع (${cls}) وتوزيع القوى`, body, 'الفيزياء')
    };
  }

  function tryBuildPhysicsWaveOrEchoSVG(qRaw, aRaw) {
    const clean = normAr(stripTags(`${qRaw} ${aRaw}`));
    const asc = toAsciiDigits(stripTags(`${qRaw} ${aRaw}`));
    if ((clean.includes('صدى') || clean.includes('صدي') || clean.includes('سونار')) && (clean.includes('عمق') || clean.includes('قاع') || clean.includes('ت= ') || /t\s*=/.test(asc))) {
      const tM = asc.match(/t(?:_total)?\s*=\s*(\d+(?:\.\d+)?)/i);
      const dM = asc.match(/d\s*=\s*[^=\n]*?=\s*(\d+(?:\.\d+)?)\s*m/i);
      const tVal = tM ? tM[1] : '2';
      const dVal = dM ? dM[1] : '1500';
      const W = 640, H = 225;
      const body = `
        <rect x="40" y="54" width="560" height="145" rx="8" fill="#e0f2fe" stroke="#7dd3fc"/>
        <rect x="275" y="64" width="90" height="22" rx="6" fill="#0369a1"/>
        <text x="320" y="79" fill="#ffffff" font-size="11.5" font-weight="900" text-anchor="middle">السفينة (السونار)</text>
        <rect x="40" y="175" width="560" height="24" fill="#94a3b8"/>
        <text x="320" y="191" fill="#ffffff" font-size="11" font-weight="900" text-anchor="middle">قاع البحر (السطح العاكس)</text>
        <line x1="295" y1="88" x2="295" y2="170" stroke="#dc2626" stroke-width="3"/>
        <polygon points="295,174 289,163 301,163" fill="#dc2626"/>
        <text x="284" y="132" fill="#b91c1c" font-size="11.5" font-weight="900" text-anchor="end">الموجة الساقطة</text>
        <line x1="345" y1="170" x2="345" y2="92" stroke="#16a34a" stroke-width="3" stroke-dasharray="5 3"/>
        <polygon points="345,88 339,99 351,99" fill="#16a34a"/>
        <text x="358" y="132" fill="#15803d" font-size="11.5" font-weight="900">الصدى المنعكس</text>
        <rect x="420" y="102" width="168" height="52" rx="6" fill="#ffffff" stroke="#0284c7"/>
        <text x="504" y="123" fill="#0369a1" font-size="11.5" font-weight="900" text-anchor="middle">d = (v × t) / 2</text>
        <text x="504" y="143" fill="#0f172a" font-size="11" font-weight="800" text-anchor="middle">t=${tVal}s  ➔  d=${dVal}m</text>
      `;
      return {
        id: `dyn_phy_sonar_${tVal}_${dVal}`,
        subjectKey: 'physics',
        category: 'الحركة الموجية والصوت',
        title: `مخطط حساب العمق بظاهرة صدى الصوت (السونار)`,
        formula: `d = (v × t) / 2`,
        summary: `تقطع الموجة فوق الصوتية المسافة ذهاباً وإياباً خلال زمن (${tVal} s)، لذا نقسم المسافة الكلية على 2.`,
        keyPoints: ['d = (v × t) / 2 لأن الزمن المقاس يشمل الذهاب والإياب.'],
        svg: svgShell(W, H, '#0284c7', 'ظاهرة صدى الصوت وحساب الأعماق بالسونار', body, 'الفيزياء')
      };
    }
    return null;
  }

  // =========================================================================
  // 4. المولدات المتجهية الديناميكية لمادة علم الأحياء (currId === 11)
  // =========================================================================

  const BIO_LATIN_CATALOG = [
    { genus: 'Canis', species: 'familiaris', ar: 'الكلب الأليف' },
    { genus: 'Canis', species: 'lupus', ar: 'الذئب الرمادي' },
    { genus: 'Felis', species: 'catus', ar: 'القط الأليف' },
    { genus: 'Panthera', species: 'leo', ar: 'الأسد' },
    { genus: 'Musca', species: 'domestica', ar: 'الذبابة المنزلية' },
    { genus: 'Vicia', species: 'faba', ar: 'نبات الباقلاء' },
    { genus: 'Upupa', species: 'epops', ar: 'طائر الهدهد' },
    { genus: 'Homo', species: 'sapiens', ar: 'الإنسان' },
    { genus: 'Amoeba', species: 'proteus', ar: 'الأميبا الحرة' },
    { genus: 'Paramecium', species: 'caudatum', ar: 'البراميسيوم' },
    { genus: 'Euglena', species: 'viridis', ar: 'اليوغلينا الخضراء' }
  ];

  function tryBuildBioBinomialNameSVG(qRaw, aRaw) {
    const rawAll = stripTags(`${qRaw} ${aRaw}`);
    const cleanAll = normAr(rawAll);
    let matched = null;

    for (const item of BIO_LATIN_CATALOG) {
      const re = new RegExp(`\\b${item.genus}\\s+${item.species}\\b`, 'i');
      if (re.test(rawAll)) {
        matched = item;
        break;
      }
    }

    if (!matched && (cleanAll.includes('اسم علمي') || cleanAll.includes('تسميه ثنائي') || cleanAll.includes('لينيوس'))) {
      const genRe = /\b([A-Z][a-z]{2,})\s+([a-z]{3,})\b/g;
      for (const m of rawAll.matchAll(genRe)) {
        if (!['The', 'And', 'For', 'With', 'From', 'This', 'That'].includes(m[1])) {
          matched = { genus: m[1], species: m[2], ar: 'كائن حي' };
          break;
        }
      }
    }
    if (!matched) return null;

    const fullSci = `${matched.genus} ${matched.species}`;
    const W = 640, H = 250;
    const body = `
      <rect x="44" y="56" width="552" height="58" rx="9" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5"/>
      <text x="320" y="77" fill="#166534" font-size="11.5" font-weight="800" text-anchor="middle">الاسم العلمي المعتمد (${escSvg(matched.ar)}) وفق نظام التسمية الثنائية للينيوس</text>
      <text x="320" y="102" fill="#0f172a" font-size="20" font-style="italic" font-weight="900" text-anchor="middle">${escSvg(fullSci)}</text>

      <rect x="64" y="128" width="225" height="62" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="1.8"/>
      <text x="176" y="154" fill="#14532d" font-size="17" font-style="italic" font-weight="900" text-anchor="middle">${escSvg(matched.genus)}</text>
      <text x="176" y="177" fill="#15803d" font-size="11" font-weight="800" text-anchor="middle">1. اسم الجنس (Genus) • يبدأ بحرف كبير</text>

      <text x="320" y="166" fill="#16a34a" font-size="24" font-weight="900" text-anchor="middle">+</text>

      <rect x="351" y="128" width="225" height="62" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/>
      <text x="463" y="154" fill="#0c4a6e" font-size="17" font-style="italic" font-weight="900" text-anchor="middle">${escSvg(matched.species)}</text>
      <text x="463" y="177" fill="#0369a1" font-size="11" font-weight="800" text-anchor="middle">2. اسم النوع (species) • أحرف صغيرة</text>

      <rect x="64" y="198" width="512" height="24" rx="6" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="320" y="214" fill="#334155" font-size="10.8" font-weight="700" text-anchor="middle">في الطباعة يُكتب مائلاً (${escSvg(fullSci)}) • وبخط اليد يُوضع خط تحت كل كلمة</text>
    `;
    return {
      id: `dyn_bio_binom_${matched.genus}_${matched.species}`,
      subjectKey: 'biology',
      category: 'علم التصنيف والتسمية الثنائية',
      title: `تشريح الاسم العلمي: ${fullSci} (${matched.ar})`,
      formula: `${fullSci} = الجنس (${matched.genus}) + النوع (${matched.species})`,
      summary: `يتألف الاسم العلمي (${fullSci}) باللغة اللاتينية من كلمتين: اسم الجنس (${matched.genus}) بحرف أول كبير، واسم النوع (${matched.species}) بأحرف صغيرة.`,
      keyPoints: [
        `اسم الجنس (${matched.genus}): الكلمة الأولى وتبدأ بحرف كبير (Capital).`,
        `اسم النوع (${matched.species}): الكلمة الثانية وتبدأ بحرف صغير (small).`,
        'يكتب الاسم العلمي بالطباعة بخط مائل (Italic) أو يوضع خط تحته عند الكتابة باليد.'
      ],
      svg: svgShell(W, H, '#16a34a', `قواعد التسمية الثنائية للاسم العلمي: ${fullSci}`, body, 'علم الأحياء')
    };
  }

  function tryBuildBioProtistCompareSVG(qRaw, aRaw) {
    const clean = normAr(stripTags(`${qRaw} ${aRaw}`));
    const hasAmoeba = clean.includes('اميبا');
    const hasPara = clean.includes('براميسيوم');
    const hasEuglena = clean.includes('يوغلينا');
    const count = (hasAmoeba ? 1 : 0) + (hasPara ? 1 : 0) + (hasEuglena ? 1 : 0);
    if (count < 2) return null;

    const specs = [];
    if (hasAmoeba) {
      specs.push({
        key: 'amoeba',
        name: 'الأميبا (Amoeba)',
        phylum: 'شعبة اللحميات',
        move: 'الأقدام الكاذبة',
        feed: 'البلعمة (فجوة غذائية)',
        repro: 'انشطار ثنائي بسيط',
        special: 'شكل متغير + فجوة متقلصة',
        bg: '#f0fdf4',
        border: '#16a34a',
        titleCol: '#14532d',
        iconSvg: `<path d="M22,38 Q36,18 58,28 Q78,20 86,38 Q95,52 74,60 Q52,68 32,58 Q16,50 22,38 Z" fill="#bbf7d0" stroke="#16a34a" stroke-width="2"/><circle cx="52" cy="44" r="7" fill="#047857"/><circle cx="38" cy="48" r="4" fill="#38bdf8"/>`
      });
    }
    if (hasPara) {
      specs.push({
        key: 'para',
        name: 'البراميسيوم (Paramecium)',
        phylum: 'شعبة الهدبيات',
        move: 'الأهداب (Cilia)',
        feed: 'الميزاب الفمي',
        repro: 'انشطار مستعرض + اقتران',
        special: 'نواتان (كبيرة وصغيرة)',
        bg: '#eff6ff',
        border: '#2563eb',
        titleCol: '#1e3a8a',
        iconSvg: `<ellipse cx="55" cy="44" rx="34" ry="15" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/><ellipse cx="55" cy="44" rx="38" ry="18" fill="none" stroke="#60a5fa" stroke-width="1.4" stroke-dasharray="2 3"/><ellipse cx="54" cy="43" rx="9" ry="5" fill="#1d4ed8"/><circle cx="43" cy="48" r="3" fill="#1e3a8a"/>`
      });
    }
    if (hasEuglena) {
      specs.push({
        key: 'euglena',
        name: 'اليوغلينا (Euglena)',
        phylum: 'شعبة السوطيات',
        move: 'السوط (Flagellum)',
        feed: 'مزدوجة (ضوئي + امتصاص)',
        repro: 'انشطار ثنائي طولي',
        special: 'بقعة عينية + بلاستيدات',
        bg: '#ecfdf5',
        border: '#059669',
        titleCol: '#065f46',
        iconSvg: `<path d="M20,40 Q10,30 14,18" fill="none" stroke="#ca8a04" stroke-width="2.2"/><ellipse cx="56" cy="43" rx="34" ry="13" fill="#86efac" stroke="#059669" stroke-width="2"/><circle cx="30" cy="40" r="3.5" fill="#dc2626"/><ellipse cx="58" cy="43" rx="8" ry="6" fill="#047857"/><ellipse cx="44" cy="39" rx="5" ry="3" fill="#15803d"/><ellipse cx="70" cy="46" rx="5" ry="3" fill="#15803d"/>`
      });
    }

    const W = 640, H = 290;
    const gap = 14;
    const totalPad = 48;
    const cardW = Math.floor((W - totalPad - gap * (specs.length - 1)) / specs.length);
    let cardsSvg = '';
    specs.forEach((sp, idx) => {
      const x = 24 + idx * (cardW + gap);
      const cx = Math.floor(cardW / 2);
      cardsSvg += `
        <g transform="translate(${x}, 54)">
          <rect width="${cardW}" height="206" rx="10" fill="${sp.bg}" stroke="${sp.border}" stroke-width="1.6"/>
          <rect width="${cardW}" height="28" rx="10" fill="${sp.border}"/>
          <text x="${cx}" y="19" fill="#ffffff" font-size="11.5" font-weight="800" text-anchor="middle">${escSvg(sp.name)}</text>
          <g transform="translate(${cx - 55}, 30)">${sp.iconSvg}</g>
          <text x="${cx}" y="112" fill="${sp.titleCol}" font-size="10.5" font-weight="800" text-anchor="middle">${escSvg(sp.phylum)}</text>
          <line x1="12" y1="120" x2="${cardW - 12}" y2="120" stroke="${sp.border}" stroke-opacity="0.35"/>
          <text x="${cardW - 12}" y="138" fill="#1e293b" font-size="10" font-weight="700" text-anchor="end">• الحركة: ${escSvg(sp.move)}</text>
          <text x="${cardW - 12}" y="156" fill="#1e293b" font-size="10" font-weight="700" text-anchor="end">• التغذية: ${escSvg(sp.feed)}</text>
          <text x="${cardW - 12}" y="174" fill="#1e293b" font-size="10" font-weight="700" text-anchor="end">• التكاثر: ${escSvg(sp.repro)}</text>
          <text x="${cardW - 12}" y="192" fill="${sp.titleCol}" font-size="10" font-weight="800" text-anchor="end">★ ${escSvg(sp.special)}</text>
        </g>
      `;
    });

    const namesTitle = specs.map(s => s.name.split(' ')[0]).join(' و ');
    return {
      id: `dyn_bio_protist_cmp_${specs.map(s => s.key).join('_')}`,
      subjectKey: 'biology',
      category: 'مملكة الطليعيات',
      title: `مقارنة تشريحية ووظيفية بين ${namesTitle}`,
      formula: specs.map(s => `${s.name.split(' ')[0]}: ${s.move}`).join('  |  '),
      summary: `مقارنة مباشرة بين ${namesTitle} من حيث عضو الحركة وطريقة التغذية والتكاثر والتراكيب الخلوية المميزة.`,
      keyPoints: specs.map(s => `${s.name}: الحركة بـ(${s.move})، التغذية (${s.feed})، والتكاثر (${s.repro}).`),
      svg: svgShell(W, H, '#16a34a', `مقارنة الطليعيات: ${namesTitle}`, cardsSvg, 'علم الأحياء')
    };
  }

  function tryBuildBioFoodChainPyramidSVG(qRaw, aRaw) {
    const clean = normAr(stripTags(`${qRaw} ${aRaw}`));
    const asc = toAsciiDigits(stripTags(`${qRaw} ${aRaw}`));
    const isEcoFlow = clean.includes('هرم الطاقه') || clean.includes('سلسله غذائي') ||
      (clean.includes('مستويات غذائي') && (clean.includes('طاقه') || clean.includes('90%') || clean.includes('10%')));
    if (!isEcoFlow) return null;

    const energyM = asc.match(/(\d{3,6})\s*(?:kcal|j|سعر|جول|وحده طاقه|وحدة طاقة)/i);
    const baseEnergy = energyM ? Number(energyM[1]) : 10000;
    const unitLabel = energyM ? energyM[0].replace(/^\d+\s*/, '') : 'وحدة طاقة';
    const e1 = baseEnergy;
    const e2 = +(e1 * 0.1).toFixed(1);
    const e3 = +(e1 * 0.01).toFixed(2);
    const e4 = +(e1 * 0.001).toFixed(3);

    const W = 640, H = 265;
    const body = `
      <!-- هرم الطاقة المتدرج -->
      <polygon points="165,60 225,60 245,98 145,98" fill="#dc2626"/>
      <text x="195" y="83" fill="#ffffff" font-size="10.5" font-weight="800" text-anchor="middle">مستهلك ثالث (${e4})</text>

      <polygon points="145,101 245,101 272,141 118,141" fill="#f97316"/>
      <text x="195" y="125" fill="#ffffff" font-size="11" font-weight="800" text-anchor="middle">مستهلك ثانوي (${e3})</text>

      <polygon points="118,144 272,144 302,186 88,186" fill="#eab308"/>
      <text x="195" y="169" fill="#1e293b" font-size="11.5" font-weight="800" text-anchor="middle">مستهلك أولي - عواشب (${e2})</text>

      <polygon points="88,189 302,189 336,232 54,232" fill="#16a34a"/>
      <text x="195" y="214" fill="#ffffff" font-size="12" font-weight="800" text-anchor="middle">المنتجات - النباتات (${e1} ${escSvg(unitLabel)})</text>

      <!-- لوحة قاعدة 10% -->
      <rect x="360" y="58" width="256" height="174" rx="9" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5"/>
      <text x="488" y="82" fill="#14532d" font-size="12" font-weight="900" text-anchor="middle">تدفق الطاقة في السلسلة الغذائية</text>
      <text x="602" y="108" fill="#166534" font-size="10.5" font-weight="700" text-anchor="end">• تنتقل 10% فقط من الطاقة لكل مستوى أعلى.</text>
      <text x="602" y="130" fill="#b91c1c" font-size="10.5" font-weight="700" text-anchor="end">• يُفقد ~90% كحرارة وتنفس وفضلات.</text>
      <text x="602" y="152" fill="#1e293b" font-size="10.5" font-weight="700" text-anchor="end">• منتجات ➔ عواشب ➔ لواحم ➔ محللات.</text>
      <rect x="374" y="168" width="228" height="48" rx="6" fill="#ffffff" stroke="#16a34a"/>
      <text x="488" y="188" fill="#15803d" font-size="10.8" font-weight="800" text-anchor="middle">${e1} ➔ ${e2} ➔ ${e3} ➔ ${e4}</text>
      <text x="488" y="206" fill="#475569" font-size="10" font-weight="700" text-anchor="middle">المحللات (بكتيريا وفطريات) تعيد المغذيات</text>
    `;
    return {
      id: `dyn_bio_energy_pyr_${e1}`,
      subjectKey: 'biology',
      category: 'البيئة ومواردها',
      title: `هرم الطاقة وسلسلة انتقال المغذيات (${e1} ➔ ${e4})`,
      formula: `طاقة المستوى التالي = 10% من المستوى السابق (فقد 90% كحرارة)`,
      summary: `يوضح الهرم تناقص الطاقة المتاحة من قاعدة المنتجات (${e1}) حتى المستهلكات العليا (${e4}) مع دور المحللات في إعادة تدوير المواد.`,
      keyPoints: [
        `المنتجات (100%): ${e1} ${unitLabel}`,
        `المستهلكات الأولية (10%): ${e2} ${unitLabel}`,
        `المستهلكات الثانوية والعليا (1% ثم 0.1%): ${e3} ثم ${e4} ${unitLabel}`
      ],
      svg: svgShell(W, H, '#16a34a', 'هرم الطاقة وانتقال المغذيات في السلسلة الغذائية', body, 'علم الأحياء')
    };
  }

  function tryBuildBioTaxonomyCompareSVG(qRaw, aRaw) {
    const clean = normAr(stripTags(`${qRaw} ${aRaw}`));

    // 1. التماثل والمضاهاة
    if (clean.includes('تماثل') && clean.includes('مضاهاه')) {
      const W = 640, H = 240;
      const body = `
        <rect x="34" y="58" width="276" height="148" rx="9" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.6"/>
        <rect x="34" y="58" width="276" height="28" rx="9" fill="#16a34a"/>
        <text x="172" y="77" fill="#ffffff" font-size="12" font-weight="800" text-anchor="middle">التماثل (Homology)</text>
        <text x="296" y="108" fill="#14532d" font-size="10.8" font-weight="800" text-anchor="end">• التشابه في النشوء والتركيب التشريحي</text>
        <text x="296" y="130" fill="#166534" font-size="10.5" font-weight="700" text-anchor="end">• قد تختلف الوظيفة الحيوية الظاهرية</text>
        <text x="296" y="152" fill="#166534" font-size="10.5" font-weight="700" text-anchor="end">• يدل على سلف تشريحي مشترك</text>
        <rect x="48" y="166" width="248" height="28" rx="6" fill="#ffffff" stroke="#86efac"/>
        <text x="172" y="184" fill="#15803d" font-size="10.5" font-weight="800" text-anchor="middle">مثال: الأطراف الأمامية للإنسان والطير</text>

        <rect x="330" y="58" width="276" height="148" rx="9" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
        <rect x="330" y="58" width="276" height="28" rx="9" fill="#2563eb"/>
        <text x="468" y="77" fill="#ffffff" font-size="12" font-weight="800" text-anchor="middle">المضاهاة (Analogy)</text>
        <text x="592" y="108" fill="#1e3a8a" font-size="10.8" font-weight="800" text-anchor="end">• التشابه في الوظيفة فقط لا النشوء</text>
        <text x="592" y="130" fill="#1d4ed8" font-size="10.5" font-weight="700" text-anchor="end">• يختلف الأصل والتركيب الجنيني تماماً</text>
        <text x="592" y="152" fill="#1d4ed8" font-size="10.5" font-weight="700" text-anchor="end">• ناتج عن التكيف لبيئة متشابهة</text>
        <rect x="344" y="166" width="248" height="28" rx="6" fill="#ffffff" stroke="#93c5fd"/>
        <text x="468" y="184" fill="#1d4ed8" font-size="10.5" font-weight="800" text-anchor="middle">مثال: جناح الفراشة وجناح الطير</text>
      `;
      return {
        id: 'dyn_bio_homology_analogy',
        subjectKey: 'biology',
        category: 'علم التصنيف',
        title: 'المقارنة بين التماثل (Homology) والمضاهاة (Analogy)',
        formula: 'التماثل = تشابه في التركيب والنشوء  ⇋  المضاهاة = تشابه في الوظيفة فقط',
        summary: 'يميز علماء التصنيف بين التماثل (تشابه البنية التشريحية كأطراف الإنسان والطير) والمضاهاة (تشابه الوظيفة كأجنحة الفراشة والطير).',
        keyPoints: [
          'التماثل: تشابه بالنشوء والتركيب مع اختلاف الوظيفة غالباً (كالأطراف الأمامية للإنسان والطير).',
          'المضاهاة: تشابه بالوظيفة مع اختلاف التركيب والأصل (كجناح الفراشة وجناح الطير).'
        ],
        svg: svgShell(W, H, '#16a34a', 'الفرق العلمي بين التماثل والمضاهاة في علم التصنيف', body, 'علم الأحياء')
      };
    }

    // 2. أنظمة التصنيف الثلاثة (الاصطناعي، الطبيعي، التطوري)
    if (clean.includes('اصطناعي') && (clean.includes('طبيعي') || clean.includes('تطوري'))) {
      const W = 640, H = 240;
      const body = `
        <rect x="28" y="58" width="186" height="148" rx="9" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
        <rect x="28" y="58" width="186" height="28" rx="9" fill="#d97706"/>
        <text x="121" y="77" fill="#ffffff" font-size="11.5" font-weight="800" text-anchor="middle">1. النظام الاصطناعي</text>
        <text x="202" y="108" fill="#78350f" font-size="10.2" font-weight="700" text-anchor="end">• أقدم أنظمة التصنيف</text>
        <text x="202" y="130" fill="#78350f" font-size="10.2" font-weight="700" text-anchor="end">• يعتمد صفات ظاهرية فقط</text>
        <text x="202" y="152" fill="#78350f" font-size="10.2" font-weight="700" text-anchor="end">• اللون والشكل والحجم</text>
        <text x="202" y="180" fill="#92400e" font-size="10" font-weight="800" text-anchor="end">مثال: حيوانات مائية/برية</text>

        <rect x="227" y="58" width="186" height="148" rx="9" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.5"/>
        <rect x="227" y="58" width="186" height="28" rx="9" fill="#16a34a"/>
        <text x="320" y="77" fill="#ffffff" font-size="11.5" font-weight="800" text-anchor="middle">2. النظام الطبيعي</text>
        <text x="401" y="108" fill="#14532d" font-size="10.2" font-weight="700" text-anchor="end">• يعتمد التشابه التشريحي</text>
        <text x="401" y="130" fill="#14532d" font-size="10.2" font-weight="700" text-anchor="end">• التكوين الجنيني والأنسجة</text>
        <text x="401" y="152" fill="#14532d" font-size="10.2" font-weight="700" text-anchor="end">• التماثل ووظائف الأعضاء</text>
        <text x="401" y="180" fill="#15803d" font-size="10" font-weight="800" text-anchor="end">يبرز القرابة الحقيقية</text>

        <rect x="426" y="58" width="186" height="148" rx="9" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
        <rect x="426" y="58" width="186" height="28" rx="9" fill="#2563eb"/>
        <text x="519" y="77" fill="#ffffff" font-size="11.5" font-weight="800" text-anchor="middle">3. النظام التطوري</text>
        <text x="600" y="108" fill="#1e3a8a" font-size="10.2" font-weight="700" text-anchor="end">• العلاقات التطورية والوراثة</text>
        <text x="600" y="130" fill="#1e3a8a" font-size="10.2" font-weight="700" text-anchor="end">• يرتب من الأبسط للأرقى</text>
        <text x="600" y="152" fill="#1e3a8a" font-size="10.2" font-weight="700" text-anchor="end">• فحوص الحمض النووي DNA</text>
        <text x="600" y="180" fill="#1d4ed8" font-size="10" font-weight="800" text-anchor="end">الأساس المعتمد حديثاً</text>
      `;
      return {
        id: 'dyn_bio_taxonomy_systems',
        subjectKey: 'biology',
        category: 'علم التصنيف',
        title: 'مقارنة أنظمة التصنيف الثلاثة: الاصطناعي والطبيعي والتطوري',
        formula: 'اصطناعي (صفات ظاهرية) ➔ طبيعي (تشريح وتكوين جنيني) ➔ تطوري (قرابة تطورية وراثية)',
        summary: 'مقارنة بين أنظمة التصنيف الثلاثة في علم الأحياء من حيث الأسس المعتمدة ودقة القرابة بين الكائنات.',
        keyPoints: [
          'الاصطناعي: يعتمد الصفات المظهرية الخارجية فقط.',
          'الطبيعي: يعتمد التشابه التشريحي والتكوين الجنيني ووظائف الأعضاء.',
          'التطوري: يرتب الكائنات حسب علاقتها التطورية ودرجة تعقيدها وتركيبها الوراثي.'
        ],
        svg: svgShell(W, H, '#16a34a', 'مقارنة أنظمة التصنيف الثلاثة للكائنات الحية', body, 'علم الأحياء')
      };
    }

    // 3. دورة الماء في الطبيعة (عند السؤال عنها حصراً دون النيتروجين)
    if (clean.includes('دوره الماء') && !clean.includes('نيتروجين')) {
      const W = 640, H = 240;
      const body = `
        <rect x="34" y="56" width="572" height="150" rx="10" fill="#f0f9ff" stroke="#7dd3fc" stroke-width="1.5"/>
        <!-- 4 stages -->
        <rect x="50" y="76" width="122" height="72" rx="8" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.6"/>
        <text x="111" y="102" fill="#92400e" font-size="12" font-weight="900" text-anchor="middle">1. التبخر والنتح</text>
        <text x="111" y="122" fill="#78350f" font-size="10" font-weight="700" text-anchor="middle">من البحار وأوراق</text>
        <text x="111" y="137" fill="#78350f" font-size="10" font-weight="700" text-anchor="middle">النباتات بحرارة الشمس</text>

        <line x1="176" y1="112" x2="196" y2="112" stroke="#0284c7" stroke-width="2.5"/>
        <polygon points="200,112 192,107 192,117" fill="#0284c7"/>

        <rect x="202" y="76" width="122" height="72" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/>
        <text x="263" y="102" fill="#0369a1" font-size="12" font-weight="900" text-anchor="middle">2. التكاثف</text>
        <text x="263" y="122" fill="#0c4a6e" font-size="10" font-weight="700" text-anchor="middle">صعود البخار للطبقات</text>
        <text x="263" y="137" fill="#0c4a6e" font-size="10" font-weight="700" text-anchor="middle">الباردة وتكوين الغيوم</text>

        <line x1="328" y1="112" x2="348" y2="112" stroke="#0284c7" stroke-width="2.5"/>
        <polygon points="352,112 344,107 344,117" fill="#0284c7"/>

        <rect x="354" y="76" width="122" height="72" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="1.6"/>
        <text x="415" y="102" fill="#15803d" font-size="12" font-weight="900" text-anchor="middle">3. الهطول</text>
        <text x="415" y="122" fill="#14532d" font-size="10" font-weight="700" text-anchor="middle">سقوط الأمطار والثلوج</text>
        <text x="415" y="137" fill="#14532d" font-size="10" font-weight="700" text-anchor="middle">والبَرَد نحو الأرض</text>

        <line x1="480" y1="112" x2="500" y2="112" stroke="#0284c7" stroke-width="2.5"/>
        <polygon points="504,112 496,107 496,117" fill="#0284c7"/>

        <rect x="506" y="76" width="84" height="72" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
        <text x="548" y="102" fill="#1d4ed8" font-size="11.5" font-weight="900" text-anchor="middle">4. الجريان</text>
        <text x="548" y="122" fill="#1e3a8a" font-size="9.5" font-weight="700" text-anchor="middle">للأنهار والمياه</text>
        <text x="548" y="137" fill="#1e3a8a" font-size="9.5" font-weight="700" text-anchor="middle">الجوفية والبحار</text>

        <rect x="100" y="164" width="440" height="28" rx="6" fill="#ffffff" stroke="#0284c7"/>
        <text x="320" y="182" fill="#0369a1" font-size="11" font-weight="800" text-anchor="middle">حركة مستمرة للماء بين الغلاف الجوي واليابسة والمسطحات المائية بفضل الطاقة الشمسية</text>
      `;
      return {
        id: 'dyn_bio_water_cycle',
        subjectKey: 'biology',
        category: 'البيئة ومواردها',
        title: 'دورة الماء في الطبيعة (Water Cycle)',
        formula: 'التبخر والنتح ➔ التكاثف وتكون السحب ➔ الهطول (أمطار وثلوج) ➔ الجريان السطحي والجوفي',
        summary: 'دورة طبيعية مستمرة تغذيها الطاقة الشمسية وتضم التبخر من المسطحات والنتح من النباتات، ثم التكاثف، والهطول، والعودة للبحار والمياه الجوفية.',
        keyPoints: [
          'التبخر والنتح: ارتفاع بخار الماء من البحار والأنهار وأوراق النباتات.',
          'التكاثف والهطول: تحول البخار لغيوم ثم أمطار وثلوج تعود للأرض.'
        ],
        svg: svgShell(W, H, '#16a34a', 'مخطط دورة الماء في الطبيعة (التبخر • التكاثف • الهطول)', body, 'علم الأحياء')
      };
    }

    return null;
  }

  // =========================================================================
  // 5د. محرك توليد المخططات التفاعلية المخصصة للاجتماعيات والإسلامية والعربية
  // =========================================================================

  function tryBuildSocialRiverCompareSVG(qRaw, aRaw) {
    const c = normAr(`${qRaw || ''} ${aRaw || ''}`);
    if (!/(نهر\s+الفرات|نهر\s+دجله|نهر\s+النيل|شط\s+العرب|نهري\s+دجله|الانهار\s+الطويله)/.test(c)) return null;
    if (!/(مقارن|قارن|منبع|مصب|طول|فرات|دجله|نيل|روافد|شط)/.test(c)) return null;
    const svg = `
      <svg viewBox="0 0 640 250" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" dir="rtl" font-family="Cairo, Tajawal, sans-serif">
        <defs>
          <marker id="socRivArr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 Z" fill="#0284c7"/>
          </marker>
        </defs>
        <rect x="0" y="0" width="640" height="250" rx="14" fill="#f0fdfa"/>
        <text x="320" y="28" text-anchor="middle" font-size="14.5" font-weight="800" fill="#115e59">مخطط مقارنة الأنهار الطويلة في العالم العربي (المنبع ← المجرى ← المصب)</text>

        <rect x="24" y="46" width="184" height="184" rx="11" fill="#ffffff" stroke="#0ea5e9" stroke-width="1.8"/>
        <rect x="24" y="46" width="184" height="32" rx="11" fill="#0284c7"/>
        <text x="116" y="67" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">نهر الفرات (~2940 كم)</text>
        <text x="116" y="98" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">المنبع: مرتفعات شرق تركيا</text>
        <text x="116" y="117" text-anchor="middle" font-size="11" fill="#334155">(مراد صو + قرة صو)</text>
        <line x1="116" y1="125" x2="116" y2="147" stroke="#0284c7" stroke-width="2" marker-end="url(#socRivArr)"/>
        <text x="116" y="166" text-anchor="middle" font-size="11" fill="#0369a1">يمر بسوريا والعراق</text>
        <text x="116" y="186" text-anchor="middle" font-size="11" fill="#475569">الخابور والبليخ (في سوريا)</text>
        <rect x="38" y="198" width="156" height="22" rx="6" fill="#e0f2fe"/>
        <text x="116" y="213" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0c4a6e">يلتقي بدجلة في كرمة علي</text>

        <rect x="228" y="46" width="184" height="184" rx="11" fill="#ffffff" stroke="#14b8a6" stroke-width="1.8"/>
        <rect x="228" y="46" width="184" height="32" rx="11" fill="#0d9488"/>
        <text x="320" y="67" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">نهر دجلة (~1900 كم)</text>
        <text x="320" y="98" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">المنبع: جنوب شرق تركيا</text>
        <text x="320" y="117" text-anchor="middle" font-size="11" fill="#334155">(أراضي هضبة الأناضول)</text>
        <line x1="320" y1="125" x2="320" y2="147" stroke="#0d9488" stroke-width="2" marker-end="url(#socRivArr)"/>
        <text x="320" y="166" text-anchor="middle" font-size="11" fill="#0f766e">5 روافد مهمة داخل العراق</text>
        <text x="320" y="186" text-anchor="middle" font-size="10.5" fill="#475569">الخابور، الزابان، العظيم، ديالى</text>
        <rect x="242" y="198" width="156" height="22" rx="6" fill="#ccfbf1"/>
        <text x="320" y="213" text-anchor="middle" font-size="10.5" font-weight="700" fill="#134e4a">يكوّنان شط العرب ← الخليج</text>

        <rect x="432" y="46" width="184" height="184" rx="11" fill="#ffffff" stroke="#2563eb" stroke-width="1.8"/>
        <rect x="432" y="46" width="184" height="32" rx="11" fill="#1d4ed8"/>
        <text x="524" y="67" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">نهر النيل (~6700 كم)</text>
        <text x="524" y="98" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">أطول أنهار العالم</text>
        <text x="524" y="117" text-anchor="middle" font-size="11" fill="#334155">الهضبة الاستوائية والحبشة</text>
        <line x1="524" y1="125" x2="524" y2="147" stroke="#1d4ed8" stroke-width="2" marker-end="url(#socRivArr)"/>
        <text x="524" y="166" text-anchor="middle" font-size="11" fill="#1e40af">الأبيض + الأزرق (الخرطوم)</text>
        <text x="524" y="186" text-anchor="middle" font-size="11" fill="#475569">عبر السودان ومصر (السد العالي)</text>
        <rect x="446" y="198" width="156" height="22" rx="6" fill="#dbeafe"/>
        <text x="524" y="213" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1e3a8a">المصب: البحر المتوسط (الدلتا)</text>
      </svg>`;
    return {
      id: 'dyn_soc_rivers',
      title: 'مخطط مقارنة الأنهار الطويلة: الفرات ودجلة والنيل',
      formula: 'يلتقي دجلة والفرات في كرمة علي لتكوين شط العرب بطول 180 كم يصب في الخليج العربي',
      svg,
      isDynamic: true
    };
  }

  function tryBuildSocialGhazwaCompareSVG(qRaw, aRaw) {
    const c = normAr(`${qRaw || ''} ${aRaw || ''}`);
    if (!/(غزوه\s+بدر|غزوه\s+احد|غزوه\s+الخندق|الاحزاب|صلح\s+الحديبيه|فتح\s+مكه|الهجره\s+النبويه)/.test(c)) return null;
    if (!/(سنه|تاريخ|نتائج|اسباب|قارن|مقارنه|متى|خندق|سلمان|بدر|احد)/.test(c)) return null;
    const svg = `
      <svg viewBox="0 0 640 245" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" dir="rtl" font-family="Cairo, Tajawal, sans-serif">
        <rect x="0" y="0" width="640" height="245" rx="14" fill="#fffbeb"/>
        <text x="320" y="27" text-anchor="middle" font-size="14" font-weight="800" fill="#78350f">الخط الزمني لمحطات السيرة والغزوات النبوية في المدينة المنورة</text>
        <line x1="50" y1="88" x2="590" y2="88" stroke="#d97706" stroke-width="3.5" stroke-linecap="round"/>

        <circle cx="550" cy="88" r="14" fill="#047857"/>
        <text x="550" y="92" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">2 هـ</text>
        <rect x="490" y="112" width="120" height="114" rx="9" fill="#ffffff" stroke="#10b981" stroke-width="1.5"/>
        <text x="550" y="132" text-anchor="middle" font-size="12" font-weight="800" fill="#065f46">غزوة بدر</text>
        <text x="550" y="152" text-anchor="middle" font-size="10.5" fill="#334155">17 رمضان 2 هـ</text>
        <text x="550" y="170" text-anchor="middle" font-size="10.5" fill="#334155">313 مقابل 1000</text>
        <text x="550" y="190" text-anchor="middle" font-size="10.5" font-weight="700" fill="#047857">نصر حاسم للمسلمين</text>
        <text x="550" y="210" text-anchor="middle" font-size="10" fill="#64748b">فداء الأسرى بالتعليم</text>

        <circle cx="400" cy="88" r="14" fill="#b45309"/>
        <text x="400" y="92" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">3 هـ</text>
        <rect x="340" y="112" width="120" height="114" rx="9" fill="#ffffff" stroke="#f59e0b" stroke-width="1.5"/>
        <text x="400" y="132" text-anchor="middle" font-size="12" font-weight="800" fill="#92400e">غزوة أُحد</text>
        <text x="400" y="152" text-anchor="middle" font-size="10.5" fill="#334155">شوال سنة 3 هـ</text>
        <text x="400" y="170" text-anchor="middle" font-size="10.5" fill="#334155">700 مقابل 3000</text>
        <text x="400" y="190" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b91c1c">درس طاعة القائد</text>
        <text x="400" y="210" text-anchor="middle" font-size="10" fill="#64748b">ترك الرماة لمواقعهم</text>

        <circle cx="245" cy="88" r="14" fill="#0369a1"/>
        <text x="245" y="92" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">5 هـ</text>
        <rect x="185" y="112" width="120" height="114" rx="9" fill="#ffffff" stroke="#0ea5e9" stroke-width="1.5"/>
        <text x="245" y="132" text-anchor="middle" font-size="12" font-weight="800" fill="#075985">الخندق (الأحزاب)</text>
        <text x="245" y="152" text-anchor="middle" font-size="10.5" fill="#334155">شوال سنة 5 هـ</text>
        <text x="245" y="170" text-anchor="middle" font-size="10.5" fill="#334155">مقترح سلمان الفارسي</text>
        <text x="245" y="190" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0369a1">حفر الخندق شمالاً</text>
        <text x="245" y="210" text-anchor="middle" font-size="10" fill="#64748b">رد الله الأحزاب</text>

        <circle cx="90" cy="88" r="14" fill="#7c3aed"/>
        <text x="90" y="92" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">6-8هـ</text>
        <rect x="30" y="112" width="120" height="114" rx="9" fill="#ffffff" stroke="#8b5cf6" stroke-width="1.5"/>
        <text x="90" y="132" text-anchor="middle" font-size="12" font-weight="800" fill="#5b21b6">الحديبية والفتح</text>
        <text x="90" y="152" text-anchor="middle" font-size="10.5" fill="#334155">6 هـ صلح الحديبية</text>
        <text x="90" y="170" text-anchor="middle" font-size="10.5" fill="#334155">8 هـ فتح مكة (عشر آلاف)</text>
        <text x="90" y="190" text-anchor="middle" font-size="10.5" font-weight="700" fill="#6d28d9">«اذهبوا فأنتم الطلقاء»</text>
        <text x="90" y="210" text-anchor="middle" font-size="10" fill="#64748b">10 هـ حجة الوداع</text>
      </svg>`;
    return {
      id: 'dyn_soc_ghazawat',
      title: 'الخط الزمني للغزوات النبوية وصلح الحديبية وفتح مكة',
      formula: 'بدر (2 هـ) ← أُحد (3 هـ) ← الخندق (5 هـ) ← صلح الحديبية (6 هـ) ← فتح مكة (8 هـ)',
      svg,
      isDynamic: true
    };
  }

  function tryBuildIslamicMaddAridSVG(qRaw, aRaw) {
    const c = normAr(`${qRaw || ''} ${aRaw || ''}`);
    if (!/(المد\s+العارض\s+للسكون|مد\s+اللين|حروف\s+المد)/.test(c)) return null;
    // استخراج مثال من السؤال أو الجواب إن وجد
    const sampleMatches = String(`${qRaw || ''} ${aRaw || ''}`).match(/(العالمين|نستعين|المفلحون|الرحيم|الدين|المستقيم|خوف|بيت|الشتاء|البصير)/);
    const exWord = sampleMatches ? sampleMatches[1] : 'العالمين / خوف';
    const svg = `
      <svg viewBox="0 0 640 220" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" dir="rtl" font-family="Cairo, Tajawal, sans-serif">
        <rect x="0" y="0" width="640" height="220" rx="14" fill="#ecfdf5"/>
        <text x="320" y="28" text-anchor="middle" font-size="14.5" font-weight="800" fill="#065f46">المد العارض للسكون ومد اللين (مثال: ${escHtmlStr(exWord)})</text>
        <rect x="24" y="46" width="286" height="106" rx="11" fill="#ffffff" stroke="#10b981" stroke-width="1.8"/>
        <text x="167" y="70" text-anchor="middle" font-size="13" font-weight="800" fill="#047857">شروط المد العارض للسكون</text>
        <text x="167" y="94" text-anchor="middle" font-size="11.5" fill="#1e293b">1. حرف مد (ا، و، ي) ساكن ما قبله حركة مجانسة</text>
        <text x="167" y="114" text-anchor="middle" font-size="11.5" fill="#1e293b">2. يليه حرف أخير متحرك في الوصل</text>
        <text x="167" y="134" text-anchor="middle" font-size="11.5" font-weight="700" fill="#065f46">3. تسكينه بالسكون العارض للوقف</text>

        <rect x="330" y="46" width="286" height="106" rx="11" fill="#ffffff" stroke="#0d9488" stroke-width="1.8"/>
        <text x="473" y="70" text-anchor="middle" font-size="13" font-weight="800" fill="#0f766e">حكمه ومقدار مده</text>
        <rect x="355" y="84" width="66" height="32" rx="7" fill="#d1fae5"/>
        <text x="388" y="104" text-anchor="middle" font-size="12" font-weight="800" fill="#065f46">حركتان</text>
        <rect x="438" y="84" width="70" height="32" rx="7" fill="#a7f3d0"/>
        <text x="473" y="104" text-anchor="middle" font-size="12" font-weight="800" fill="#065f46">4 حركات</text>
        <rect x="525" y="84" width="70" height="32" rx="7" fill="#6ee7b7"/>
        <text x="560" y="104" text-anchor="middle" font-size="12" font-weight="800" fill="#064e3b">6 حركات</text>
        <text x="473" y="138" text-anchor="middle" font-size="11" fill="#334155">مد اللين: (و، ي) ساكنتان قبلهما فتح مثل: خَوْف، بَيْت</text>

        <rect x="24" y="164" width="592" height="40" rx="9" fill="#065f46"/>
        <text x="320" y="189" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">أمثلة تطبيقية: العَالَمِينْ ← ياء قبلها كسر + نون مسكّنة للوقف | المُفْلِحُونْ ← واو قبلها ضم + نون مسكّنة</text>
      </svg>`;
    return {
      id: 'dyn_is_madd_arid',
      title: `مخطط أحكام المد العارض للسكون: ${exWord}`,
      formula: 'مقدار المد العارض للسكون ومد اللين عند الوقف: حركتان (قصر) أو 4 حركات (توسط) أو 6 حركات (إشباع)',
      svg,
      isDynamic: true
    };
  }

  function tryBuildArabicMizanSarfiSVG(qRaw, aRaw) {
    const c = normAr(`${qRaw || ''} ${aRaw || ''}`);
    if (!/(الميزان\s+الصرفي|ميزان\s+الكلم|زن\s+الكلمات|وزن\s+الكلمه|فعلل|حذف\s+الاصول)/.test(c)) return null;
    const svg = `
      <svg viewBox="0 0 640 230" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" dir="rtl" font-family="Cairo, Tajawal, sans-serif">
        <rect x="0" y="0" width="640" height="230" rx="14" fill="#fffbeb"/>
        <text x="320" y="28" text-anchor="middle" font-size="14.5" font-weight="800" fill="#92400e">الميزان الصرفي: مقابلة أصول الكلمة بـ (ف ـ ع ـ ل)</text>

        <rect x="24" y="46" width="186" height="164" rx="10" fill="#ffffff" stroke="#d97706" stroke-width="1.6"/>
        <rect x="24" y="46" width="186" height="30" rx="10" fill="#d97706"/>
        <text x="117" y="66" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffffff">1. المجرد (ثلاثي/رباعي)</text>
        <text x="117" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">كَتَبَ ⟵ فَعَلَ</text>
        <text x="117" y="118" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">كَرُمَ ⟵ فَعُلَ</text>
        <text x="117" y="140" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">دَحْرَجَ ⟵ فَعْلَلَ</text>
        <text x="117" y="162" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">سَفَرْجَل ⟵ فَعَلَّل</text>
        <text x="117" y="192" text-anchor="middle" font-size="10.5" fill="#92400e">تُزاد لام في الرباعي ولامان بالخماسي</text>

        <rect x="227" y="46" width="186" height="164" rx="10" fill="#ffffff" stroke="#059669" stroke-width="1.6"/>
        <rect x="227" y="46" width="186" height="30" rx="10" fill="#059669"/>
        <text x="320" y="66" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffffff">2. المزيد (سألتمونيها)</text>
        <text x="320" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">أَكْرَمَ ⟵ أَفْعَلَ</text>
        <text x="320" y="118" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">اسْتَغْفَرَ ⟵ اسْتَفْعَلَ</text>
        <text x="320" y="140" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">مَكْتُوب ⟵ مَفْعُول</text>
        <text x="320" y="162" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">قَدَّمَ ⟵ فَعَّلَ (تضعيف)</text>
        <text x="320" y="192" text-anchor="middle" font-size="10.5" fill="#065f46">تُنزل أحرف الزيادة كما هي بالميزان</text>

        <rect x="430" y="46" width="186" height="164" rx="10" fill="#ffffff" stroke="#dc2626" stroke-width="1.6"/>
        <rect x="430" y="46" width="186" height="30" rx="10" fill="#dc2626"/>
        <text x="523" y="66" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffffff">3. الحذف في الأصول</text>
        <text x="523" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">قِفْ (وقف) ⟵ عِلْ</text>
        <text x="523" y="118" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">قُلْ (قال) ⟵ فُلْ</text>
        <text x="523" y="140" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">ارْمِ (رمى) ⟵ افْعِ</text>
        <text x="523" y="162" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">عِ / قِ (وعى/وقى) ⟵ عِ</text>
        <text x="523" y="192" text-anchor="middle" font-size="10.5" fill="#991b1b">يُحذف في الميزان ما يقابل المحذوف</text>
      </svg>`;
    return {
      id: 'dyn_ar_mizan',
      title: 'مخطط الميزان الصرفي (المجرد والمزيد والحذف)',
      formula: 'أصل الميزان (ف ـ ع ـ ل): يُزاد فيه ما زاد على الأصول (سألتمونيها) ويُحذف ما حُذف منها',
      svg,
      isDynamic: true
    };
  }

  // =========================================================================
  // 5هـ. محرك توليد المخططات التفاعلية المخصصة للغة الإنجليزية (currId === 3)
  // =========================================================================

  function tryBuildEnglishTenseTimelineSVG(qRaw, aRaw) {
    const raw = stripTags(`${qRaw || ''} ${aRaw || ''}`);
    const low = raw.toLowerCase();
    const ar = normAr(raw);

    let spec = null;
    if (/\b(?:since|for)\b/.test(low) && /(present\s+perfect|have\s+\w+|has\s+\w+|lived|been|how\s+long|مضارع\s+تام|منذ|لمده)/.test(low + ' ' + ar)) {
      spec = {
        id: 'dyn_en_tense_pp',
        accent: '#7c3aed',
        bg: '#f5f3ff',
        tenseEn: 'Present Perfect (For & Since)',
        tenseAr: 'المضارع التام: نقطة البداية مقابل المدة',
        formula: 'S + have / has + P.P.  •  since (point) / for (period)',
        leftLabel: 'SINCE (بداية الحدث)',
        leftEx: 'since 2018 / since I was born',
        midLabel: 'FOR (طول المدة)',
        midEx: 'for 3 years / for two hours',
        rightLabel: 'NOW (مستمر للآن)',
        rightEx: "I've lived here since 2018."
      };
    } else if (/(past\s+continuous|was\s+\w+ing|were\s+\w+ing|ماضي\s+مستمر)/.test(low + ' ' + ar) || (/\bwhen\b|\bwhile\b/.test(low) && /(was|were)/.test(low))) {
      spec = {
        id: 'dyn_en_tense_pc',
        accent: '#d97706',
        bg: '#fffbeb',
        tenseEn: 'Past Continuous & Past Simple',
        tenseAr: 'حدث طويل مستمر قطعه حدث قصير (When / While)',
        formula: 'While + was/were + V-ing, V2  |  was/were + V-ing + when + V2',
        leftLabel: 'WHILE / AS + مستمر',
        leftEx: 'While I was walking...',
        midLabel: 'WHEN + قاطع (V2)',
        midEx: '...when I slipped and fell.',
        rightLabel: 'القاعدة',
        rightEx: 'was (I/he/she/it) • were (you/we/they)'
      };
    } else if (/\bused\s+to\b|\buse\s+to\b|الاعتياد\s+في\s+الماضي/.test(low + ' ' + ar)) {
      spec = {
        id: 'dyn_en_tense_used_to',
        accent: '#b45309',
        bg: '#fffbeb',
        tenseEn: 'Used to (Past Habits vs Now)',
        tenseAr: 'الاعتياد في الماضي وتغيّر الحال الآن',
        formula: "(+) S + used to + V1  |  (-) didn't use to + V1  |  (?) Did + S + use to + V1?",
        leftLabel: 'الإثبات (+)',
        leftEx: 'I used to play for school.',
        midLabel: 'النفي والسؤال (-/?)',
        midEx: "didn't use to / Did ... use to?",
        rightLabel: 'الحاضر (Now)',
        rightEx: 'but now + Present Simple'
      };
    } else if (/\bgoing\s+to\b|المستقبل\s+المخطط/.test(low + ' ' + ar)) {
      spec = {
        id: 'dyn_en_tense_going_to',
        accent: '#0284c7',
        bg: '#f0f9ff',
        tenseEn: 'Future: be going to (+ When)',
        tenseAr: 'الخطط المستقبلية المؤكدة والتنبؤ بدليل',
        formula: 'S + am/is/are + going to + V1  |  When + Present Simple, be going to',
        leftLabel: 'الصيغة',
        leftEx: 'am / is / are + going to + V1',
        midLabel: 'مع When',
        midEx: 'When I finish, I am going to...',
        rightLabel: 'تنبيه مهم',
        rightEx: 'لا نضع will بعد When أبداً!'
      };
    } else if (/(present\s+simple|present\s+continuous|past\s+simple|مضارع\s+بسيط|مضارع\s+مستمر|ماضي\s+بسيط)/.test(low + ' ' + ar)) {
      const isPresCont = /(present\s+continuous|مضارع\s+مستمر)/.test(low + ' ' + ar);
      const isPastSimp = /(past\s+simple|ماضي\s+بسيط)/.test(low + ' ' + ar);
      spec = isPresCont ? {
        id: 'dyn_en_tense_pr_c',
        accent: '#4f46e5',
        bg: '#eef2ff',
        tenseEn: 'Present Continuous Tense',
        tenseAr: 'زمن المضارع المستمر (الحدث الآن)',
        formula: 'S + am / is / are + V-ing  (now, at the moment, Look!)',
        leftLabel: 'الإثبات',
        leftEx: 'We are writing an article now.',
        midLabel: 'النفي والسؤال',
        midEx: "isn't / aren't + V-ing | Is/Are + S...?",
        rightLabel: 'الدلالات',
        rightEx: 'now, today, at the moment'
      } : isPastSimp ? {
        id: 'dyn_en_tense_past_s',
        accent: '#dc2626',
        bg: '#fef2f2',
        tenseEn: 'Past Simple Tense',
        tenseAr: 'زمن الماضي البسيط (حدث منتهٍ)',
        formula: "S + V2 (ed / irregular)  |  (-) didn't + V1  |  (?) Did + S + V1?",
        leftLabel: 'الإثبات',
        leftEx: 'walked / went / wrote / saw',
        midLabel: 'النفي والسؤال',
        midEx: "didn't + V1  |  Did + S + V1?",
        rightLabel: 'الدلالات',
        rightEx: 'yesterday, last, ago, in 1926'
      } : {
        id: 'dyn_en_tense_pr_s',
        accent: '#059669',
        bg: '#ecfdf5',
        tenseEn: 'Present Simple Tense',
        tenseAr: 'زمن المضارع البسيط (العادات والحقائق)',
        formula: "S + V1 / V-s(es)  |  (-) don't / doesn't + V1",
        leftLabel: 'He / She / It',
        leftEx: 'adds -s / -es (works, goes)',
        midLabel: 'I / You / We / They',
        midEx: 'base V1 (work, go)',
        rightLabel: 'ظروف التكرار',
        rightEx: 'always, usually, often, never'
      };
    }

    if (!spec) return null;
    const body = `
      <rect x="24" y="54" width="592" height="30" rx="7" fill="${spec.bg}" stroke="${spec.accent}" stroke-width="1.2"/>
      <text x="320" y="73" fill="${spec.accent}" font-size="11.5" font-weight="800" text-anchor="middle">${escSvg(spec.tenseAr)} — ${escSvg(spec.formula)}</text>

      <rect x="24" y="96" width="186" height="82" rx="9" fill="#ffffff" stroke="${spec.accent}" stroke-width="1.5"/>
      <text x="117" y="118" fill="${spec.accent}" font-size="11.5" font-weight="800" text-anchor="middle">${escSvg(spec.leftLabel)}</text>
      <text x="117" y="148" fill="#1e293b" font-size="10.8" font-weight="700" text-anchor="middle">${escSvg(spec.leftEx)}</text>

      <rect x="227" y="96" width="186" height="82" rx="9" fill="#ffffff" stroke="${spec.accent}" stroke-width="1.5"/>
      <text x="320" y="118" fill="${spec.accent}" font-size="11.5" font-weight="800" text-anchor="middle">${escSvg(spec.midLabel)}</text>
      <text x="320" y="148" fill="#1e293b" font-size="10.8" font-weight="700" text-anchor="middle">${escSvg(spec.midEx)}</text>

      <rect x="430" y="96" width="186" height="82" rx="9" fill="#ffffff" stroke="${spec.accent}" stroke-width="1.5"/>
      <text x="523" y="118" fill="${spec.accent}" font-size="11.5" font-weight="800" text-anchor="middle">${escSvg(spec.rightLabel)}</text>
      <text x="523" y="148" fill="#1e293b" font-size="10.8" font-weight="700" text-anchor="middle">${escSvg(spec.rightEx)}</text>
    `;
    return {
      id: spec.id,
      subjectKey: 'english',
      category: 'الأزمنة الإنجليزية',
      title: `خط الزمن السريع: ${spec.tenseEn}`,
      formula: spec.formula,
      summary: spec.tenseAr,
      keyPoints: [spec.leftEx, spec.midEx, spec.rightEx],
      svg: svgShell(640, 215, spec.accent, spec.tenseEn, body, 'اللغة الإنجليزية'),
      isDynamic: true
    };
  }

  function tryBuildEnglishPassiveTransformSVG(qRaw, aRaw) {
    const raw = stripTags(`${qRaw || ''} ${aRaw || ''}`);
    const low = raw.toLowerCase();
    const ar = normAr(raw);
    if (!/(passive|مبني للمجهول|\bis\s+written\b|\bis\s+sent\b|\bare\s+printed\b|\bwas\s+invented\b|\bcan\s+be\s+used\b)/.test(low + ' ' + ar)) {
      return null;
    }
    const isPast = /(past\s+passive|\bwas\b|\bwere\b|1926|invented|ماضي)/.test(low + ' ' + ar);
    const isModal = /(can\s+be|can't\s+be|cannot\s+be|الناقص)/.test(low + ' ' + ar);
    const activeEx = isModal ? 'People can use mobile phones anywhere.' : (isPast ? 'Baird invented television in 1926.' : 'A reporter writes an article in Cairo.');
    const passiveEx = isModal ? 'Mobile phones can be used anywhere.' : (isPast ? 'Television was invented in 1926.' : 'An article is written in Cairo.');
    const ruleFormula = isModal ? 'Object + can / can\'t + be + P.P.' : (isPast ? 'Object + was / were + P.P.' : 'Object + is / are + P.P.');

    const body = `
      <rect x="28" y="60" width="246" height="86" rx="9" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.5"/>
      <text x="151" y="82" fill="#991b1b" font-size="11.5" font-weight="800" text-anchor="middle">1. Active (المبني للمعلوم)</text>
      <text x="151" y="108" fill="#1e293b" font-size="10.8" font-weight="700" text-anchor="middle">${escSvg(activeEx)}</text>
      <text x="151" y="130" fill="#64748b" font-size="10" text-anchor="middle">Subject + Verb + Object</text>

      <text x="320" y="110" fill="#7c3aed" font-size="22" font-weight="900" text-anchor="middle">➔</text>

      <rect x="366" y="60" width="246" height="86" rx="9" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="1.5"/>
      <text x="489" y="82" fill="#065f46" font-size="11.5" font-weight="800" text-anchor="middle">2. Passive (المبني للمجهول)</text>
      <text x="489" y="108" fill="#047857" font-size="10.8" font-weight="800" text-anchor="middle">${escSvg(passiveEx)}</text>
      <text x="489" y="130" fill="#334155" font-size="10" font-weight="700" text-anchor="middle">${escSvg(ruleFormula)}</text>

      <rect x="28" y="158" width="584" height="30" rx="7" fill="#f5f3ff" stroke="#c4b5fd"/>
      <text x="320" y="177" fill="#5b21b6" font-size="11" font-weight="800" text-anchor="middle">القاعدة: نبدأ بالمفعول به + فعل الكينونة (is/are • was/were • can be) + التصريف الثالث (P.P.)</text>
    `;
    return {
      id: `dyn_en_passive_${isModal ? 'can' : (isPast ? 'past' : 'pres')}`,
      subjectKey: 'english',
      category: 'الأزمنة الإنجليزية',
      title: 'مخطط التحويل إلى المبني للمجهول (Active ➔ Passive)',
      formula: ruleFormula,
      summary: 'تحويل الجملة من المعلوم إلى المجهول بتقديم المفعول به واستعمال التصريف الثالث (P.P.).',
      keyPoints: [activeEx, passiveEx],
      svg: svgShell(640, 220, '#7c3aed', 'Passive Voice Transformation — التحويل للمبني للمجهول', body, 'اللغة الإنجليزية'),
      isDynamic: true
    };
  }

  function tryBuildEnglishModalMeterSVG(qRaw, aRaw) {
    const raw = stripTags(`${qRaw || ''} ${aRaw || ''}`);
    const low = raw.toLowerCase();
    const ar = normAr(raw);
    if (!/(should|shouldn't|must|mustn't|have\s+to|has\s+to|\bmay\b|\bmight\b|الزام|نصيحه|احتماليه)/.test(low + ' ' + ar)) {
      return null;
    }
    const body = `
      <rect x="24" y="58" width="142" height="106" rx="9" fill="#f0f9ff" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="95" y="80" fill="#0369a1" font-size="12" font-weight="900" text-anchor="middle">May / Might</text>
      <text x="95" y="102" fill="#475569" font-size="10.2" text-anchor="middle">احتمال (25%)</text>
      <text x="95" y="128" fill="#1e293b" font-size="10" font-weight="700" text-anchor="middle">Sea levels may</text>
      <text x="95" y="144" fill="#1e293b" font-size="10" font-weight="700" text-anchor="middle">rise in future.</text>

      <rect x="174" y="58" width="142" height="106" rx="9" fill="#f0fdf4" stroke="#4ade80" stroke-width="1.5"/>
      <text x="245" y="80" fill="#15803d" font-size="12" font-weight="900" text-anchor="middle">Should / Shouldn't</text>
      <text x="245" y="102" fill="#475569" font-size="10.2" text-anchor="middle">نصيحة (55%)</text>
      <text x="245" y="128" fill="#1e293b" font-size="10" font-weight="700" text-anchor="middle">You should eat</text>
      <text x="245" y="144" fill="#1e293b" font-size="10" font-weight="700" text-anchor="middle">healthy food.</text>

      <rect x="324" y="58" width="142" height="106" rx="9" fill="#fffbeb" stroke="#fbbf24" stroke-width="1.5"/>
      <text x="395" y="80" fill="#b45309" font-size="12" font-weight="900" text-anchor="middle">Have / Has to</text>
      <text x="395" y="102" fill="#475569" font-size="10.2" text-anchor="middle">واجب مهني (80%)</text>
      <text x="395" y="128" fill="#1e293b" font-size="10" font-weight="700" text-anchor="middle">A pilot has to</text>
      <text x="395" y="144" fill="#1e293b" font-size="10" font-weight="700" text-anchor="middle">check the plane.</text>

      <rect x="474" y="58" width="142" height="106" rx="9" fill="#fef2f2" stroke="#f87171" stroke-width="1.5"/>
      <text x="545" y="80" fill="#b91c1c" font-size="12" font-weight="900" text-anchor="middle">Must / Mustn't</text>
      <text x="545" y="102" fill="#475569" font-size="10.2" text-anchor="middle">إلزام صارم (100%)</text>
      <text x="545" y="128" fill="#1e293b" font-size="10" font-weight="700" text-anchor="middle">You mustn't drop</text>
      <text x="545" y="144" fill="#1e293b" font-size="10" font-weight="700" text-anchor="middle">litter in rivers.</text>

      <text x="320" y="182" fill="#065f46" font-size="10.8" font-weight="800" text-anchor="middle">جميعها يُتبع دائماً بالفعل المجرد (Infinitive V1) بدون (to) ما عدا (have to)</text>
    `;
    return {
      id: 'dyn_en_modals_meter',
      subjectKey: 'english',
      category: 'القواعد والوظائف',
      title: 'مقياس قوة الأفعال الناقصة (May/Might < Should < Have to < Must)',
      formula: 'May/Might (possibility) < Should (advice) < Have to (duty) < Must (strict rule) + V1',
      summary: 'مقارنة سريعة بين الاحتمال والنصيحة والواجب المهني والإلزام القاطع.',
      keyPoints: ['may/might للاحتمال، should للنصيحة، have to للواجب، must للقوانين الصارمة.'],
      svg: svgShell(640, 212, '#047857', 'Modal Verbs Comparison — مقارنة الأفعال الناقصة', body, 'اللغة الإنجليزية'),
      isDynamic: true
    };
  }

  function tryBuildDynamicDiagram(currId, qRaw, aRaw) {
    const id = Number(currId);
    if (id === 3) {
      return tryBuildEnglishPassiveTransformSVG(qRaw, aRaw)
        || tryBuildEnglishTenseTimelineSVG(qRaw, aRaw)
        || tryBuildEnglishModalMeterSVG(qRaw, aRaw)
        || null;
    }
    if (id === 4 || id === 5) {
      return tryBuildArabicMizanSarfiSVG(qRaw, aRaw) || null;
    }
    if (id === 6) {
      return tryBuildIslamicMaddAridSVG(qRaw, aRaw) || null;
    }
    if (id === 9) {
      return tryBuildSocialRiverCompareSVG(qRaw, aRaw)
        || tryBuildSocialGhazwaCompareSVG(qRaw, aRaw)
        || null;
    }
    if (id === 8) {
      return tryBuildMathNumberLineSVG(qRaw, aRaw)
        || tryBuildMathRightTriangleSVG(qRaw, aRaw)
        || tryBuildMathCoordinatePlaneSVG(qRaw, aRaw)
        || null;
    }
    if (id === 10) {
      return tryBuildChemBohrAtomSVG(qRaw, aRaw)
        || tryBuildChemBondSVG(qRaw, aRaw)
        || tryBuildChemPhScaleSVG(qRaw, aRaw)
        || null;
    }
    if (id === 7) {
      return tryBuildPhysicsDisplacementSVG(qRaw, aRaw)
        || tryBuildPhysicsLeverSVG(qRaw, aRaw)
        || tryBuildPhysicsWaveOrEchoSVG(qRaw, aRaw)
        || null;
    }
    if (id === 11) {
      return tryBuildBioBinomialNameSVG(qRaw, aRaw)
        || tryBuildBioProtistCompareSVG(qRaw, aRaw)
        || tryBuildBioFoodChainPyramidSVG(qRaw, aRaw)
        || tryBuildBioTaxonomyCompareSVG(qRaw, aRaw)
        || null;
    }
    return null;
  }

  // =========================================================================
  // 4. قواعد مطابقة لوحات البنوك المنهجية (48 لوحة: 17 رياضيات + 15 فيزياء + 16 كيمياء)
  // =========================================================================

  const BANK_TOPIC_RULES = {
    english: [
      { id: 'diag_en_tenses_master_timeline', kw: ['master', 'tenses', 'timeline', 'الازمنه', 'ملخص الازمنه', 'semester 2 master', 'خلاصه القواعد'] },
      { id: 'diag_en_present_perfect_for_since', kw: ['for', 'since', 'present perfect', 'how long', 'المضارع التام', 'منذ', 'لمده', 'ashby'] },
      { id: 'diag_en_past_simple_vs_continuous', kw: ['when', 'while', 'past continuous', 'past simple', 'embarrassing', 'الماضي المستمر', 'الماضي البسيط', 'jalal'] },
      { id: 'diag_en_used_to_changes', kw: ['used to', 'use to', "didn't use to", 'الاعتياد في الماضي', 'changes', 'shy', 'confident'] },
      { id: 'diag_en_passive_voice_suite', kw: ['passive', 'مبني للمجهول', 'is written', 'is sent', 'are printed', 'was invented', 'can be used', 'cairo to baghdad', 'baird', 'marconi'] },
      { id: 'diag_en_future_going_to_when', kw: ['going to', 'be going to', "i'll", 'i will', 'making offers', 'career plans', 'المستقبل المخطط', 'العروض', 'firas', 'halla'] },
      { id: 'diag_en_possessive_s_likes_who', kw: ['possessive', "boy's", "boys'", "children's", 'likes', 'dislikes', 'enjoy', 'hate', 'avoid', 'relative', 'who', 'التملك', 'ضمائر الوصل', 'المهن'] },
      { id: 'diag_en_advice_obligation_modals', kw: ['should', "shouldn't", 'must', "mustn't", 'have to', 'has to', 'had to', 'may', 'might', 'imperatives', 'warmer world', 'aunt sally', 'الالزام', 'النصيحه', 'الاحتماليه'] },
      { id: 'diag_en_quantifiers_healthy_diet', kw: ['too many', 'too much', 'a few', 'a little', 'a lot of', 'how often', 'frequency', 'quantifiers', 'aches', 'headache', 'earache', 'want', 'محددات الكميه', 'التكرار', 'الاوجاع', 'الغذاء الصحي'] },
      { id: 'diag_en_sports_verbs_play_go_do', kw: ['play', 'go', 'do', 'judo', 'karate', 'swimming', 'cycling', 'athletics', 'gymnastics', 'olympic', 'sports centre', 'beat', 'draw', 'افعال الرياضات'] },
      { id: 'diag_en_dictionary_communication_skills', kw: ['dictionary', 'abbreviations', 'noun', 'verb', 'adjective', 'adverb', 'headline', 'headlines', 'telephone', 'etiquette', 'timetable', '24-hour', 'agree', 'disagree', 'قاموس', 'العناوين الصحفيه', 'الهاتفيه'] },
      { id: 'diag_en_writing_punctuation_intonation', kw: ['intonation', 'rising', 'falling', 'topic sentence', 'spidergram', 'punctuation', 'proofreading', 'limerick', 'aabba', 'نبرات الصوت', 'علامات الترقيم', 'الليمريك', 'المسوده'] },
      { id: 'diag_en_story_london_tour', kw: ['london', 'thames', 'dukw', 'tour of london', 'amphibious', 'sinking', 'لندن', 'التيمز', 'الحافله البرمائيه', 'جوله في لندن'] },
      { id: 'diag_en_story_stonehenge_camping', kw: ['stonehenge', 'camping', 'paolo', 'clara', 'alien', 'spaceships', 'sheep', 'ستونهنج', 'تخييم', 'الفضائيين', 'خراف'] },
      { id: 'diag_en_story_munich_football', kw: ['munich', 'germany', 'girls team', 'under-12', 'football match', 'ميونيخ', 'المانيا', 'مباراه كره القدم', 'فتيات ميونيخ'] },
      { id: 'diag_en_story_venice_gondola', kw: ['venice', 'gondola', 'canal', 'marcus', 'pizza', 'phone', 'sank', 'البندقيه', 'فينيسيا', 'الجندول', 'هاتف ماركوس'] },
      { id: 'diag_en_story_alps_skiing', kw: ['alps', 'ski lift', 'skiing', 'ski race', 'accident', 'taking photos', 'جبال الالب', 'التزلج', 'المصعد'] },
      { id: 'diag_en_story_paris_eiffel', kw: ['paris', 'eiffel', 'tower', 'use your hands', 'crowd', 'lift', 'برج ايفل', 'باريس', 'استخدم يديك'] }
    ],
    math: [
      { id: 'diag_math_pythagoras', kw: ['فيثاغورس', 'الوتر', 'ضلعين قائمين', 'عكس نظريه فيثاغورس', 'مثلث قائم'] },
      { id: 'diag_math_distance_formula', kw: ['قانون المسافه', 'مسافه بين نقطتين', 'المسافه بين النقطتين'] },
      { id: 'diag_math_parallel_angles', kw: ['متناظر', 'متبادل', 'داخليتان', 'عكس مبرهن', 'توازي', 'القاطع', 'متوازين'] },
      { id: 'diag_math_triangle_congruence', kw: ['تطابق المثلث', 'sss', 'sas', 'asa', 'ض.ض.ض', 'ض.ز.ض', 'ز.ض.ز'] },
      { id: 'diag_math_triangle_properties', kw: ['متساوي الساقين', 'متساوي الاضلاع', 'خواص المثلث'] },
      { id: 'diag_math_quadrilaterals', kw: ['متوازي الاضلاع', 'المعين', 'شبه المنحرف', 'الاشكال الرباعيه'] },
      { id: 'diag_math_regular_polygons', kw: ['مضلع منتظم', 'مضلعات منتظمه', 'الزاويه المركزيه', 'الزاويه الداخليه', 'ثماني منتظم', 'سداسي منتظم'] },
      { id: 'diag_math_cylinder_sphere', kw: ['اسطوانه', 'الاسطوانه', 'الكره', 'حجم الكره', 'المساحه السطحيه للاسطوانه'] },
      { id: 'diag_math_pyramid_cone', kw: ['الهرم', 'المخروط', 'المساحه الجانبيه للهرم', 'حجم المخروط', 'ارتفاع جانبي'] },
      { id: 'diag_math_composite_shapes', kw: ['الاشكال المركبه', 'شكل مركب', 'تجزئه هندسيه'] },
      { id: 'diag_math_coordinate_plane', kw: ['جدول داله', 'تمثيل الداله', 'الارباع الاربعه', 'المستوي الاحداثي'] },
      { id: 'diag_math_slope_functions', kw: ['ميل المستقيم', 'الميل موجب', 'الميل سالب', 'التغير الصادي', 'مخطط سهمي', 'الميل غير محدد'] },
      { id: 'diag_math_linear_functions', kw: ['داله خطيه', 'معادله المستقيم', 'المقطع الصادي', 'y = mx'] },
      { id: 'diag_math_reflection_rotation', kw: ['الانعكاس', 'الدوران', 'حول محور السينات', 'حول محور الصادات', 'بزاويه 90', 'بزاويه 180', 'بزاويه 270'] },
      { id: 'diag_math_translation', kw: ['الانسحاب', 'انسحاب النقطه', 'وحدات نحو اليمين', 'وحدات نحو اليسار', 'نحو الاعلى', 'نحو الاسفل'] },
      { id: 'diag_math_stats_box_pie', kw: ['الساق والورقه', 'الشاربين', 'القطاعات الدائريه', 'الربيع الادنى', 'الربيع الاعلى', 'الوسيط'] },
      { id: 'diag_math_probability_tree', kw: ['الرسم الشجري', 'فضاء العينه', 'تجربه عشوائيه', 'الاحتمال النظري', 'الاحتمال التجريبي', 'الحدث المتمم', 'مبدا العد'] }
    ],
    physics: [
      { id: 'diag_measurement_prefixes', kw: ['بادئ', 'تيرا', 'جيجا', 'ميجا', 'نانو', 'فيمتو', 'مايكرو', 'النظام الدولي', 'ادوات القياس', 'دقه القياس'] },
      { id: 'diag_distance_displacement', kw: ['المسافه', 'الازاحه', 'محصله ازاحتين', 'كميه اتجاهيه', 'كميه مقدارية'] },
      { id: 'diag_velocity_acceleration', kw: ['التعجيل', 'السرعه', 'الانطلاق', 'تسارعي', 'تباطئي'] },
      { id: 'diag_newton_laws', kw: ['قانون نيوتن', 'قوانين نيوتن', 'نيوتن', 'القصور الذاتي', 'فعل ورد فعل', 'يندف', 'عطاله'] },
      { id: 'diag_mass_vs_weight', kw: ['الوزن', 'الكتله', 'القبان الحلزوني', 'الجذب العام', 'السقوط الحر', 'انعدام الوزن'] },
      { id: 'diag_work_power', kw: ['الشغل', 'القدره', 'الجول', 'الواط', 'قدره حصانيه'] },
      { id: 'diag_pendulum_energy', kw: ['الطاقه الحركيه', 'الطاقه الكامنه', 'حفظ الطاقه', 'البندول', 'تحولات الطاقه'] },
      { id: 'diag_levers_classes', kw: ['عتل', 'المرتكز', 'ذراع القوه', 'الفائده الميكانيكيه', 'ربح قوه', 'ربح سرعه'] },
      { id: 'diag_pulleys_inclined_plane', kw: ['البكر', 'السطح المائل', 'البريمه', 'الاسفين', 'العجله والمحور', 'كفاءه الاله'] },
      { id: 'diag_waves_transverse_longitudinal', kw: ['موجه مستعرضه', 'موجه طوليه', 'طول موجي', 'تردد', 'سعه الموجه', 'تضاغط', 'تخلخل', 'قمه وقاع'] },
      { id: 'diag_sound_echo_sonar', kw: ['صدى', 'سونار', 'عمق البحر', 'فوق صوتيه', 'درجه الصوت', 'شده الصوت'] },
      { id: 'diag_shadows_eclipses', kw: ['الظل', 'شبه الظل', 'كسوف', 'خسوف', 'الاجسام المعتمه'] },
      { id: 'diag_reflection_mirrors', kw: ['انعكاس الضوء', 'مراه مستويه', 'مراه مقعره', 'مراه محدبه', 'زاويه السقوط', 'زاويه الانعكاس'] },
      { id: 'diag_refraction_lenses_vision', kw: ['انكسار الضوء', 'العدسه المحدبه', 'العدسه المقعره', 'قصر البصر', 'طول البصر', 'عيوب البصر'] },
      { id: 'diag_total_internal_reflection_prism', kw: ['الانعكاس الكلي', 'الزاويه الحرجه', 'الالياف البصريه', 'المنشور', 'قوس قزح', 'تحلل الضوء'] }
    ],
    chemistry: [
      { id: 'diag_electron_shells_bohr', kw: ['غلاف الكتروني', 'الاغلفه الالكترونيه', 'توزيع الكتروني', 'الكترونات التكافؤ', 'بنيه الكترونيه', 'مستويات الطاقه'] },
      { id: 'diag_ions_formation', kw: ['ايون موجب', 'ايون سالب', 'كاتيون', 'انيون', 'التاين', 'عدد التاكسد', 'اعداد التاكسد'] },
      { id: 'diag_ionic_bonding_nacl', kw: ['الرابطه الايونيه', 'مركب ايوني', 'كلوريد الصوديوم', 'nacl', 'بلوره الملح'] },
      { id: 'diag_covalent_bonding_molecules', kw: ['الرابطه التساهميه', 'مشاركه الالكترونات', 'جزيء الماء', 'الامونيا', 'الميثان'] },
      { id: 'diag_ionic_vs_covalent_properties', kw: ['خواص المركبات الايونيه', 'خواص المركبات التساهميه', 'درجه انصهار', 'التوصيل الكهربائي'] },
      { id: 'diag_intermolecular_forces_hbond', kw: ['فان در فال', 'الرابطه الهيدروجينيه', 'قوى الترابط بين الجزيئات', 'شذوذ الماء'] },
      { id: 'diag_chemical_formula_anatomy', kw: ['الصيغه الكيميائيه', 'المعامل', 'الرقم السفلي', 'حساب عدد الذرات'] },
      { id: 'diag_balancing_chemical_equations', kw: ['موازنه المعادله', 'حفظ الكتله', 'معادله كيميائيه موزونه'] },
      { id: 'diag_types_chemical_reactions', kw: ['انواع التفاعلات', 'تفاعل الاتحاد', 'تفاعل التفكك', 'استبدال احادي', 'استبدال ثنائي', 'باعث للحراره', 'ماص للحراره'] },
      { id: 'diag_mixtures_and_separation_methods', kw: ['مخلوط متجانس', 'مخلوط غير متجانس', 'الترشيح', 'التقطير', 'التبلور', 'طرائق الفصل', 'الكروماتوغرافيا'] },
      { id: 'diag_solubility_factors', kw: ['الذوبان', 'قابليه الذوبان', 'المحلول المشبع', 'سرعه الذوبان', 'التحريك', 'درجه الحراره'] },
      { id: 'diag_acids_bases_arrhenius', kw: ['ارهينيوس', 'حامض', 'الحوامض', 'القاعده', 'القواعد', 'ايون الهيدروجين', 'ايون الهيدروكسيل'] },
      { id: 'diag_ph_scale_indicators', kw: ['الرقم الهيدروجيني', 'ph', 'الكاشف العام', 'زهره الشمس', 'الفينولفثالين', 'الدلائل'] },
      { id: 'diag_salts_neutralization', kw: ['التعادل', 'تفاعل التعادل', 'الاملاح', 'ملح وماء', 'تسميه الاملاح'] },
      { id: 'diag_laboratory_glassware', kw: ['زجاجيات', 'ادوات المختبر', 'سحاحه', 'ماصه', 'دورق', 'مخبار مدرج'] },
      { id: 'diag_periodic_table_interactive', kw: ['الجدول الدوري', 'الزمر', 'الدورات', 'الفلزات القلويه', 'الهالوجينات', 'الغازات النبيله'] }
    ],
    biology: [
      { id: 'diag_bio_five_kingdoms', kw: ['الممالك الخمس', 'وايتكر', 'بدائيات', 'البدائيات', 'ممالك الحيه', 'مملكه البدائيات', 'حقيقيه النواه', 'بدائيه النواه'] },
      { id: 'diag_bio_taxonomic_hierarchy', kw: ['المراتب التصنيفيه', 'مراتب التصنيف', 'هرم التصنيف', 'مملكه', 'شعبه', 'رتبه', 'عائله', 'النوع', 'جنس'] },
      { id: 'diag_bio_binomial_nomenclature', kw: ['التسميه الثنائيه', 'الاسم العلمي', 'لينيوس', 'اللاتيني', 'canis', 'musca', 'vicia', 'panthera'] },
      { id: 'diag_bio_amoeba_anatomy', kw: ['اميبا', 'الاميبا', 'اقدام كاذبه', 'الاقدام الكاذبه', 'اللحميات', 'بلعمه', 'زحار اميبي', 'فجوه متقلصه'] },
      { id: 'diag_bio_paramecium_anatomy', kw: ['براميسيوم', 'البراميسيوم', 'اهداب', 'الاهداب', 'الهدبيات', 'ميزاب فمي', 'نواتان', 'نواه كبيره', 'نواه صغيره', 'اقتران'] },
      { id: 'diag_bio_euglena_anatomy', kw: ['يوغلينا', 'اليوغلينا', 'سوط', 'السوطيات', 'بقعه عينيه', 'البقعه العينيه', 'انشطار طولي'] },
      { id: 'diag_bio_fungi_types_spores', kw: ['فطريات', 'الفطريات', 'عفن الخبز', 'خميره', 'مشروم', 'عيش الغراب', 'اشنات', 'الاشنات', 'كايتين', 'بنسيليوم', 'ابواغ'] },
      { id: 'diag_bio_moss_alternation_generations', kw: ['تعاقب الاجيال', 'حزازيات', 'الحزازيات', 'سرخسيات', 'السرخسيات', 'فيوناريا', 'بوليبوديوم', 'جيل مشيجي', 'جيل بوغي', 'لابذريه'] },
      { id: 'diag_bio_plant_kingdom_classification', kw: ['مملكه النبات', 'النباتات', 'وعائيه', 'لاوعائيه', 'معرات البذور', 'عاريات البذور', 'مغطات البذور', 'صنوبر', 'الخشب واللحاء'] },
      { id: 'diag_bio_flower_seed_anatomy', kw: ['ذوات الفلقه', 'ذوات الفلقتين', 'فلقه واحده', 'فلقتين', 'تعرق متوازي', 'تعرق شبكي', 'جذر وتدي', 'جذور ليفيه'] },
      { id: 'diag_bio_invertebrates_diversity', kw: ['لافقريات', 'اللافقريات', 'اسفنجيات', 'جوفمعويات', 'لاسعات', 'هيدرا', 'ديدان مسطحه', 'ديدان حلقيه', 'مفصليات', 'رخويات', 'شوكيات الجلد'] },
      { id: 'diag_bio_vertebrates_classes', kw: ['فقريات', 'الفقريات', 'حبليات', 'اسماك', 'الاسماك', 'برمائيات', 'ضفدع', 'زواحف', 'الطيور', 'ثدييات', 'لبائن', 'حجاب حاجز'] },
      { id: 'diag_bio_ecosystem_energy_pyramid', kw: ['نظام بيئي', 'النظام البيئي', 'هرم الطاقه', 'سلسله غذائيه', 'شبكه غذائيه', 'منتجات', 'مستهلكات', 'محللات', 'عوامل غير حيه'] },
      { id: 'diag_bio_carbon_oxygen_cycle', kw: ['دوره الكربون', 'دوره الاكسجين', 'بناء ضوئي', 'تنفس خلوي', 'ثاني اوكسيد الكربون', 'غاز الاكسجين'] },
      { id: 'diag_bio_nitrogen_cycle', kw: ['دوره النيتروجين', 'تثبيت النيتروجين', 'عقد جذريه', 'ريزوبيوم', 'نترات', 'نزع النيتروجين', 'نترته'] },
      { id: 'diag_bio_environmental_pollution_greenhouse', kw: ['تلوث', 'التلوث', 'احتباس حراري', 'امطار حامضيه', 'مطر حامضي', 'اوزون', 'ثقب الاوزون', 'دفيئه', 'cfcs'] },
      { id: 'diag_bio_ecosystem_conservation_biodiversity', kw: ['استدامه', 'ترشيد', 'اعاده استخدام', 'اعاده تدوير', '3rs', 'محميات طبيعيه', 'تنوع احيائي', 'قائمه حمراء', 'انقراض'] }
    ],
    social: [
      { id: 'diag_soc_arab_world_map', kw: ['موقع العالم العربي', 'الموقع الجغرافي', 'الموقع الفلكي', 'مساحه العالم العربي', 'مضيق هرمز', 'باب المندب', 'جبل طارق', 'قناه السويس', 'خطوط الطول', 'دوائر العرض', 'الجناح الاسيوي', 'الجناح الافريقي'] },
      { id: 'diag_soc_mountains_relief_map', kw: ['تضاريس العالم العربي', 'السلاسل الجبليه', 'جبال شمال العراق', 'هلكرد', 'حصاروست', 'جبال بلاد الشام', 'طوبقال', 'جبال الاطلس', 'جبال البحر الاحمر', 'الهضبه الافريقيه', 'السهل الفيضي', 'السهول الساحليه'] },
      { id: 'diag_soc_climate_zones_map', kw: ['المناخ', 'الاقاليم المناخيه', 'اقليم البحر المتوسط', 'الاقليم الصحراوي', 'اقليم شبه الجاف', 'السهوب', 'الاقليم المداري', 'الاقليم الاستوائي', 'النبات الطبيعي', 'حاله الصيف', 'حاله الشتاء'] },
      { id: 'diag_soc_rivers_network_map', kw: ['الانهار الطويله', 'نهر دجله', 'نهر الفرات', 'شط العرب', 'كرمه علي', 'نهر النيل', 'النيل الابيض', 'النيل الازرق', 'المجاري المائيه', 'الزاب', 'ديالى', 'الخابور'] },
      { id: 'diag_soc_water_resources_chart', kw: ['الانهار القصيره', 'الانهار الداخليه', 'نهر الاردن', 'نهر بردى', 'البحيرات', 'المياه الجوفيه', 'العيون', 'الينابيع', 'الكاريز', 'الافلاج'] },
      { id: 'diag_soc_population_regions', kw: ['سكان العالم العربي', 'الاقاليم السكانيه', 'اقليم شبه الجزيره', 'اقليم الهلال الخصيب', 'اقليم وادي النيل', 'اقليم المغرب العربي', 'الكثافه السكانيه', 'المستقر الاول', 'الهجرات'] },
      { id: 'diag_soc_economy_resources_map', kw: ['النشاط الاقتصادي', 'الزراعه', 'الاقاليم الزراعيه', 'الثروه الحيوانيه', 'السمكيه', 'الثروات المعدنيه', 'النفط', 'الغاز الطبيعي', 'الفوسفات', 'الكبريت', 'الحديد', 'التجاره', 'الميزان التجاري', 'الصناعه'] },
      { id: 'diag_soc_arabia_pre_islam_map', kw: ['شبه الجزيره العربيه', 'قبل الاسلام', 'التنظيمات السياسيه', 'الغساسنه', 'المناذره', 'كنده', 'سبا', 'حمير', 'معين', 'طرق القوافل', 'سوق عكاظ', 'رحله الشتاء والصيف', 'الحنفاء'] },
      { id: 'diag_soc_makkah_admin_chart', kw: ['مكه المكرمه', 'قصي بن كلاب', 'دار الندوه', 'السقايه', 'الرفاده', 'الحجابه', 'السدانه', 'اللواء', 'ايلاف', 'هاشم بن عبد مناف', 'عبد المطلب', 'بئر زمزم', 'ابرهه'] },
      { id: 'diag_soc_seerah_makkah_timeline', kw: ['السيره النبويه في مكه', 'عام الفيل', 'حلف الفضول', 'حرب الفجار', 'غار حراء', 'الدعوه السريه', 'الهجره الى الحبشه', 'عام الحزن', 'الاسراء والمعراج', 'بيعه العقبه'] },
      { id: 'diag_soc_hijrah_route_map', kw: ['الهجره الى المدينه', 'الهجره النبويه', 'غار ثور', 'ام معبد', 'سراقه بن مالك', 'مسجد قباء', 'الاوس والخزرج', 'يثرب'] },
      { id: 'diag_soc_madinah_state_pillars', kw: ['بناء الدوله', 'وثيقه المدينه', 'المؤاخاه', 'المهاجرين والانصار', 'بناء المسجد', 'الصحيفه'] },
      { id: 'diag_soc_ghazawat_map_timeline', kw: ['الغزوات', 'غزوه بدر', 'غزوه احد', 'غزوه الخندق', 'الاحزاب', 'سلمان الفارسي', 'بئر بدر', 'جبل الرماه'] },
      { id: 'diag_soc_hudaybiyah_fath_timeline', kw: ['صلح الحديبيه', 'بيعه الرضوان', 'فتح مكه', 'الطلقاء', 'غزوه حنين', 'تبوك', 'حجه الوداع', 'مؤته'] }
    ],
    islamic: [
      { id: 'diag_is_madd_arid_chart', kw: ['المد العارض للسكون', 'مد اللين', 'حروف المد', 'علامات الوقف', 'الوقف الجائز', 'الوقف اللازم', 'ضبط المصحف', 'التجويد', 'احكام التلاوه'] },
      { id: 'diag_is_quran_surahs_map', kw: ['سوره النبا', 'سوره القيامه', 'سوره المزمل', 'سوره الجمعه', 'سوره الصف', 'يتساءلون', 'النبا العظيم', 'النفس اللوامه', 'قم الليل'] },
      { id: 'diag_is_miracle_conditions', kw: ['المعجزه', 'شروط المعجزه', 'معجزات الرسول', 'معجزات موسى', 'معجزات عيسى', 'انشقاق القمر', 'العصا', 'ابراء الاكمه', 'الابرص', 'التحدي'] },
      { id: 'diag_is_hypocrite_signs', kw: ['علامات المنافق', 'ايه المنافق ثلاث', 'حدث كذب', 'وعد اخلف', 'اؤتمن خان', 'النفاق'] },
      { id: 'diag_is_prayer_pillars', kw: ['فقه الصلاه', 'شروط الصلاه', 'اركان الصلاه', 'واجبات الصلاه', 'مبطلات الصلاه', 'تكبيره الاحرام', 'الركوع', 'الطمانينه', 'التشهد'] },
      { id: 'diag_is_jamaah_layl_prayer', kw: ['صلاه الجماعه', 'صلاه الليل', 'قيام الليل', 'سبع وعشرين', 'الشفع والوتر', 'التهجد', 'صلاه الفذ'] },
      { id: 'diag_is_ayat_prayer', kw: ['صلاه الايات', 'الكسوف', 'الخسوف', 'الزلزله', 'خمس ركوعات'] },
      { id: 'diag_is_fasting_fiqh', kw: ['فريضه الصوم', 'الصيام', 'اركان الصوم', 'مبطلات الصوم', 'المفطرات', 'الاعذار المبيحه', 'القضاء والكفاره', 'شهر رمضان'] },
      { id: 'diag_is_sujood_seven_bones', kw: ['السجود لله', 'الاعضاء السبعه', 'سجود السهو', 'سجود الشكر', 'سجود التلاوه', 'اعظم سبعه'] },
      { id: 'diag_is_hadith_ethics_map', kw: ['الامر بالمعروف', 'النهي عن المنكر', 'حرمه المسلم', 'كل المسلم على المسلم', 'في الاخلاق', 'اقربكم مني مجلسا', 'منع الضرر', 'لا ضرر ولا ضرار'] },
      { id: 'diag_is_seerah_companions', kw: ['فتح مكه', 'وفاه الرسول', 'امهات المؤمنين', 'عمر بن الخطاب', 'عثمان بن عفان', 'جعفر الطيار', 'اسماء بنت ابي بكر', 'جليبيب'] },
      { id: 'diag_is_tahdheeb_values', kw: ['الايثار', 'الاسراف والتبذير', 'صله الرحم', 'اصحاب البستان', 'التهذيب', 'الاداب العامه', 'اداب شخصيه'] }
    ],
    arabic: [
      { id: 'diag_ar_irab_signs', kw: ['علامات الاعراب', 'الضمه المقدره', 'الفتحه', 'الكسره', 'ثبوت النون', 'حذف النون', 'حذف حرف العله'] },
      { id: 'diag_ar_asmaa_khamsa', kw: ['الاسماء الخمسه', 'اب اخ', 'حم فو ذو', 'ياء المتكلم', 'شروط الاسماء الخمسه'] },
      { id: 'diag_ar_mizan_sarfi', kw: ['الميزان الصرفي', 'فعلل', 'سالتمونيها', 'حذف الاصول', 'الاحرف الاصليه', 'وزن الكلمه'] },
      { id: 'diag_ar_lazim_mutaaddi', kw: ['الفعل اللازم', 'الفعل المتعدي', 'مفعول به', 'هاء الغائب', 'ظن واخواتها', 'اعطى وكسا', 'ينصب مفعولين'] },
      { id: 'diag_ar_naib_fail', kw: ['نائب الفاعل', 'المبني للمجهول', 'ضم اوله', 'كسر ما قبل اخره', 'فتح ما قبل اخره'] },
      { id: 'diag_ar_mafail_chart', kw: ['المفعول فيه', 'ظرف الزمان', 'ظرف المكان', 'المفعول المطلق', 'مؤكد للفعل', 'مبين للنوع', 'مبين للعدد'] },
      { id: 'diag_ar_hal_istithna', kw: ['الحال', 'صاحب الحال', 'جمله الحال', 'واو الحال', 'الاستثناء', 'المستثنى', 'تام متصل', 'مفرغ'] },
      { id: 'diag_ar_hamza_p1', kw: ['الهمزه المتوسطه', 'اقوى الحركات', 'الهمزه على الواو', 'الهمزه على الياء', 'الهمزه على السطر', 'الخط القياسي'] },
      { id: 'diag_ar_nidaa_chart', kw: ['اسلوب النداء', 'المنادى', 'يا ايها', 'العلم المفرد', 'نكره مقصوده', 'نكره غير مقصوده', 'الشبيه بالمضاف'] },
      { id: 'diag_ar_istifham_chart', kw: ['اسلوب الاستفهام', 'التصديق', 'التصور', 'ام المعادله', 'اسماء الاستفهام', 'متى واين', 'كم وكيف'] },
      { id: 'diag_ar_mudari_binaa', kw: ['بناء الفعل المضارع', 'نون النسوه', 'نون التوكيد', 'الثقيله والخفيفه', 'شروط توكيد المضارع'] },
      { id: 'diag_ar_muthanna_chart', kw: ['المثنى', 'الملحق بالمثنى', 'اثنان', 'اثنتان', 'كلا وكلتا', 'تحذف نون المثنى'] },
      { id: 'diag_ar_jumoo_salim_chart', kw: ['جمع المذكر السالم', 'جمع المؤنث السالم', 'الملحق بجمع', 'اولو', 'عالمون', 'اهلون', 'اولات', 'الفاظ العقود'] },
      { id: 'diag_ar_jam_taksir', kw: ['جمع التكسير', 'اوزان القله', 'اوزان الكثره', 'افعله', 'افعل', 'فعله', 'افعال'] },
      { id: 'diag_ar_maqsour_manqous_mamdoud', kw: ['الاسم المقصور', 'الاسم المنقوص', 'الاسم الممدود', 'حذف ياء المنقوص', 'همزه الممدود', 'للتانيث'] },
      { id: 'diag_ar_mamnoo_sarf_imlaa', kw: ['الممنوع من الصرف', 'يجر بالفتحه', 'صيغه منتهى الجموع', 'علم مؤنث', 'الف لينه', 'علامات الترقيم', 'الضاد والظاء', 'الهمزه المتطرفه'] }
    ]
  };

  function scoreBankDiagrams(subjectKey, textStr) {
    const clean = normAr(stripTags(textStr));
    const rules = BANK_TOPIC_RULES[subjectKey] || [];
    const scored = [];
    for (const r of rules) {
      let score = 0;
      for (const kw of r.kw) {
        if (clean.includes(normAr(kw))) score++;
      }
      if (score > 0) {
        const diag = findBankDiagram(subjectKey, r.id);
        if (diag) scored.push({ diag, score });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored;
  }

  function hasVisualCue(textStr) {
    const c = normAr(stripTags(textStr));
    return /(ارسم|رسم|مثل بيانيا|مثل على|مخطط|شكل|لوحه|بالرسم|توزيع الكتروني|بنيه الكترونيه|تشريح|تركيب|قارن|مقارنه|دوره|هرم|شجره|مراتب|خريطه|خرائط|موقع|تضاريس|مسار|هجره|غزوه|سلاسل|مضيق|اقاليم|شروط|اركان|مبطلات|سجود|تجويد|مد عارض|ميزان صرفي|اعراب|منادى|همزه|اوزان|جمع|مثنى|ممدود|منقوص|مقصور|ممنوع من الصرف|tense|timeline|passive|modal|quantifier|story|jad|johnny|london|stonehenge|munich|venice|gondola|alps|eiffel|paris|used to|going to|for and since|when and while|play.*go.*do|limerick|intonation|ازمنه|المضارع التام|الماضي المستمر|جاد وجوني|مبني للمجهول)/.test(c);
  }

  // واجهة الحلول النموذجية في الدروس والمراجعات والاختبارات التفاعلية
  function resolveForAnswer({ currId, lessonId = null, questionText = '', answerText = '', explicitDiagramId = null, context = 'exercise', preferBank = false }) {
    const cId = Number(currId);
    const subjectKey = getSubjectKey(cId);
    if (!subjectKey) return null;

    if (explicitDiagramId) {
      const explicit = findBankDiagram(subjectKey, explicitDiagramId);
      if (explicit) return { ...explicit, subjectKey, isDynamic: false };
    }

    // 1. الأولوية للمولدات الديناميكية المطابقة لبيانات المسألة نفسها (ما لم يُطلب البنك مباشرة للبطاقات)
    if (!preferBank) {
      const dynamic = tryBuildDynamicDiagram(cId, questionText, answerText);
      if (dynamic) return { ...dynamic, isDynamic: true };
    }

    // 2. التطابق الموضوعي مع لوحات البنك المعتمد (بتطبيق بوابة جودة تمنع التكرار العشوائي في المسائل الحسابية البحتة)
    const combined = `${questionText} ${answerText}`;
    const scored = scoreBankDiagrams(subjectKey, combined);
    if (scored.length === 0) return null;

    const top = scored[0];
    const minScore = (context === 'exercise' || context === 'quiz')
      ? (hasVisualCue(combined) ? 1 : 2)
      : 1;

    if (top.score >= minScore) {
      return { ...top.diag, subjectKey, isDynamic: false };
    }
    return null;
  }

  // واجهة أسئلة الامتحانات الوزارية والشهرية (قد تتضمن أكثر من فرع علمي)
  function resolveForExamQuestion(currId, examQuestionObj) {
    const cId = Number(currId);
    const subjectKey = getSubjectKey(cId);
    if (!subjectKey || !examQuestionObj) return [];

    const qParts = [
      examQuestionObj.title || '',
      examQuestionObj.instructions || '',
      examQuestionObj.content || '',
      ...(examQuestionObj.items || []),
      examQuestionObj.branchA ? `${examQuestionObj.branchA.title || ''} ${(examQuestionObj.branchA.items || []).join(' ')}` : '',
      examQuestionObj.branchB ? `${examQuestionObj.branchB.title || ''} ${(examQuestionObj.branchB.items || []).join(' ')}` : '',
      examQuestionObj.branchC ? `${examQuestionObj.branchC.title || ''} ${(examQuestionObj.branchC.items || []).join(' ')}` : ''
    ].join(' ');
    const ansText = examQuestionObj.answer || examQuestionObj.solution || '';

    const results = [];
    const seenIds = new Set();

    const dyn = tryBuildDynamicDiagram(cId, qParts, ansText);
    if (dyn) {
      results.push({ ...dyn, isDynamic: true });
      seenIds.add(dyn.id);
    }

    const scored = scoreBankDiagrams(subjectKey, `${qParts} ${ansText}`);
    for (const item of scored) {
      if (results.length >= 2) break;
      if (item.score >= 2 && !seenIds.has(item.diag.id)) {
        seenIds.add(item.diag.id);
        results.push({ ...item.diag, subjectKey, isDynamic: false });
      }
    }
    return results;
  }

  // واجهة المعلم الذكي
  function resolveForTutor({ currId, lessonId = null, query = '', content = '' }) {
    const cId = Number(currId);
    const subjectKey = getSubjectKey(cId);
    if (!subjectKey) return [];

    const results = [];
    const dyn = tryBuildDynamicDiagram(cId, query, content);
    if (dyn) {
      results.push({ ...dyn, isDynamic: true });
      return results;
    }

    const scored = scoreBankDiagrams(subjectKey, `${query} ${content}`);
    if (scored.length > 0 && scored[0].score >= 1) {
      results.push({ ...scored[0].diag, subjectKey, isDynamic: false });
      return results;
    }

    if (lessonId && hasVisualCue(query)) {
      const list = getBankList(subjectKey);
      const lid = Number(lessonId);
      const lessonDiag = list.find(d => d.lessonId === lid || (Array.isArray(d.lessonIds) && d.lessonIds.includes(lid)));
      if (lessonDiag) results.push({ ...lessonDiag, subjectKey, isDynamic: false });
    }
    return results;
  }

  // =========================================================================
  // 5. مُخرج البطاقات التفاعلية الموحد (إجابات • معلم ذكي • اختبارات • تقارير)
  // =========================================================================

  function renderCardHTML(diagram, options = {}) {
    if (!diagram || !diagram.svg) return '';
    const mode = options.mode || 'answer';
    const subjectKey = diagram.subjectKey || options.subjectKey || 'math';
    const meta = getSubjectMeta(subjectKey);
    const isDynamic = Boolean(diagram.isDynamic);
    const scopedSvg = scopeSvgIds(diagram.svg);

    let openAction = '';
    if (isDynamic) {
      const token = diagram.token || registerCustomSvg({ ...diagram, subjectKey });
      openAction = `openInlineSvgInViewer('${token}')`;
    } else {
      openAction = `openDiagramViewerModal('${subjectKey}', '${diagram.id}')`;
    }

    if (mode === 'compact-pill') {
      return `
        <div class="inline-svg-pill-wrap">
          <button type="button" class="inline-svg-pill-btn" onclick="${openAction}" style="border-color: ${meta.border}; background: ${meta.bg}; color: ${meta.dark};">
            <span>${meta.icon}</span>
            <span>معاينة الرسم التوضيحي المرافق: ${escHtmlStr(diagram.title)}</span>
            <span class="inline-svg-pill-zoom">🔍 تكبير</span>
          </button>
        </div>
      `;
    }

    const isRtlFormula = Boolean(
      diagram.formula && subjectKey !== 'english' && (
        subjectKey === 'social' ||
        subjectKey === 'islamic' ||
        subjectKey === 'arabic' ||
        (/[\u0600-\u06FF]{2,}/.test(diagram.formula) && !/[=→⇌]/.test(diagram.formula))
      )
    );
    const formulaDir = isRtlFormula ? 'rtl' : 'ltr';

    if (mode === 'report') {
      return `
        <div class="inline-svg-card inline-svg-card--report" style="border-color: ${meta.border};">
          <div class="inline-svg-header" style="background: ${meta.bg}; border-bottom-color: ${meta.border};">
            <div class="inline-svg-title-group">
              <span>${meta.icon}</span>
              <strong style="color: ${meta.dark};">${escHtmlStr(diagram.title)}</strong>
            </div>
            <span class="inline-svg-badge" style="background: ${meta.accent}; color: #ffffff;">رسم متجهي SVG</span>
          </div>
          <div class="inline-svg-canvas">${scopedSvg}</div>
          ${diagram.formula ? `<div class="inline-svg-meta" style="color: ${meta.dark}; background: ${meta.bg};" dir="${formulaDir}">📐 ${escHtmlStr(diagram.formula)}</div>` : ''}
        </div>
      `;
    }

    const galleryMap = {
      english: 'openAllEnglishDiagramsGallery()',
      arabic: 'openAllArabicDiagramsGallery()',
      islamic: 'openAllIslamicDiagramsGallery()',
      physics: 'openAllPhysicsDiagramsGallery()',
      math: 'openAllMathDiagramsGallery()',
      social: 'openAllSocialDiagramsGallery()',
      chemistry: 'openAllChemistryDiagramsGallery()',
      biology: 'openAllBiologyDiagramsGallery()'
    };
    const galleryAction = galleryMap[subjectKey] || 'openAllMathDiagramsGallery()';
    const badgeLabel = isDynamic ? 'رسم تفاعلي مخصص SVG' : 'لوحة توضيحية معتمدة SVG';
    const formulaLabelMap = {
      english: '📘 القاعدة / الصيغة (Formula):',
      arabic: '🖋️ القاعدة النحوية / الإملائية:',
      islamic: '🕌 الخلاصة الشرعية / التجويدية:',
      social: '🌍 الخلاصة الجغرافية / التاريخية:',
      biology: '🧬 القاعدة / الخلاصة الحيوية:'
    };
    const formulaLabel = formulaLabelMap[subjectKey] || '📐 القانون / الصيغة:';

    return `
      <div class="inline-svg-card inline-svg-card--${mode}" style="border-color: ${meta.border};">
        <div class="inline-svg-header" style="background: ${meta.bg}; border-bottom-color: ${meta.border};">
          <div class="inline-svg-title-group">
            <span aria-hidden="true">${meta.icon}</span>
            <div style="min-width: 0;">
              <div class="inline-svg-title" style="color: ${meta.dark};">${escHtmlStr(diagram.title)}</div>
              <span class="inline-svg-badge" style="background: ${meta.accent};">${badgeLabel}</span>
            </div>
          </div>
          <div class="inline-svg-actions">
            <button type="button" class="inline-svg-zoom-btn" onclick="${openAction}" style="color: ${meta.dark}; border-color: ${meta.border};">
              🔍 تكبير
            </button>
            ${mode === 'tutor' ? `
              <button type="button" class="inline-svg-zoom-btn" onclick="${galleryAction}" style="color: ${meta.dark}; border-color: ${meta.border};">
                🎨 المعرض
              </button>
            ` : ''}
          </div>
        </div>
        <div class="inline-svg-canvas" role="button" tabindex="0" onclick="${openAction}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${openAction};}" title="انقر لتكبير وفحص الرسم التوضيحي">
          ${scopedSvg}
        </div>
        ${diagram.formula ? `
          <div class="inline-svg-meta" style="background: ${meta.bg}; color: ${meta.dark}; border-top-color: ${meta.border};">
            <strong>${formulaLabel}</strong> <span dir="${formulaDir}" class="phy-formula">${escHtmlStr(diagram.formula)}</span>
          </div>
        ` : ''}
      </div>
    `;
  }

  return {
    scopeSvgIds,
    registerCustomSvg,
    getCustomSvg,
    hasSubjectSupport,
    getSubjectKey,
    findBankDiagram,
    resolveForAnswer,
    resolveForExamQuestion,
    resolveForTutor,
    renderCardHTML
  };
})();

function openInlineSvgInViewer(token) {
  if (!window.InlineDiagramEngine) return;
  const diagObj = window.InlineDiagramEngine.getCustomSvg(token);
  if (diagObj && typeof openCustomDiagramViewerModal === 'function') {
    openCustomDiagramViewerModal(diagObj);
  }
}
