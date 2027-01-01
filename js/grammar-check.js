(function (NS) {
  const MODALS = ['can', 'could', 'may', 'might', 'must', 'shall', 'should', 'will', 'would'];
  const MODAL_SET = new Set(MODALS);
  const AUX_WORDS = new Set([
    'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', "don't", "doesn't", "didn't"
  ]);

  function getNlp() {
    if (typeof globalThis !== 'undefined' && typeof globalThis.nlp === 'function') return globalThis.nlp;
    if (typeof window !== 'undefined' && typeof window.nlp === 'function') return window.nlp;
    try {
      if (typeof require === 'function') return require('compromise');
    } catch (e) {
      return null;
    }
    return null;
  }

  function toBase(word, nlp) {
    const w = String(word || '').toLowerCase().replace(/[’]/g, "'");
    if (!nlp) {
      const irregular = {
        has: 'have', had: 'have', goes: 'go', went: 'go', walked: 'walk',
        ate: 'eat', saw: 'see', wrote: 'write', spoke: 'speak', took: 'take'
      };
      return irregular[w] || w;
    }
    try {
      const base = nlp(w).verbs().toInfinitive().out('text');
      return base || w;
    } catch (e) {
      return w;
    }
  }

  function thirdPerson(word, nlp) {
    const w = String(word || '').toLowerCase();
    const special = { be: 'is', have: 'has', do: 'does' };
    if (special[w]) return special[w];
    if (!nlp) {
      if (/(s|x|z|ch|sh)$/.test(w)) return w + 'es';
      if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + 'ies';
      return w + 's';
    }
    try {
      const row = nlp(w).verbs().conjugate()[0];
      return row && row.PresentTense ? row.PresentTense : w;
    } catch (e) {
      return w;
    }
  }

  function articleFor(word) {
    const w = String(word || '').toLowerCase();
    if (/^(hour|honest|honor|honour|heir|herb)\b/.test(w)) return 'an';
    if (/^(one|once|ukulele|uranium|europ|eu|user|uniform|unique|unit|united|univers|useful|usual|url|usb|ufo)\b/.test(w)) return 'a';
    return /^[aeiou]/.test(w) ? 'an' : 'a';
  }

  function checkEnglishGrammar(text) {
    const src = String(text || '');
    const issues = [];
    const nlp = getNlp();
    if (!src.trim() || !/[A-Za-z]/.test(src)) return issues;
    if (/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uac00-\ud7af\u0e00-\u0e7f\u0600-\u06ff\u0400-\u04ff]/.test(src)) return issues;

    const add = (start, end, replacement, message) => {
      if (start == null || start < 0 || end > src.length || end <= start) return;
      const bad = src.slice(start, end);
      if (!bad || replacement === bad) return;
      if (issues.some(x => !(end <= x.start || start >= x.end))) return;
      issues.push({ start, end, original: bad, replacement, message });
    };

    // 1) 情态动词后不能接 has/had；应使用 have。优先用 compromise 判断动词原形。
    if (nlp) {
      let matches = [];
      try {
        matches = nlp(src).match('#Modal #Verb').json({ offset: true, terms: true }) || [];
      } catch (e) { matches = []; }
      for (const m of matches) {
        const terms = m.terms || [];
        if (terms.length < 2) continue;
        const modal = terms[0];
        const verb = terms[1];
        const vw = String(verb.text || '').toLowerCase();
        if (!MODAL_SET.has(String(modal.text || '').toLowerCase())) continue;
        if (vw === 'have' || vw === 'be' || vw === 'do') continue;
        const base = toBase(vw, nlp);
        if (!base || base === vw) continue;
        const start = modal.offset ? modal.offset.start : m.offset.start;
        const end = verb.offset ? verb.offset.start + verb.offset.length : m.offset.start + m.offset.length;
        const isHave = vw === 'has' || vw === 'had';
        add(start, end, modal.text + ' ' + base,
          isHave ? '情态动词后接完成体用 have，不用 has/had' : '情态动词后应使用动词原形');
      }
    } else {
      const re = /\b(can|could|may|might|must|shall|should|will|would)(\s+(?:not|n't))?\s+(has|had)\b/gi;
      let m;
      while ((m = re.exec(src))) {
        add(m.index, m.index + m[0].length, m[1] + (m[2] || '') + ' have', '情态动词后接完成体用 have，不用 has/had');
      }
    }

    // 2) 情态词 + not + has/had（compromise 的 #Modal #Verb 不一定覆盖）
    const modalHas = /\b(can|could|may|might|must|shall|should|will|would)(\s+(?:not|n't))?\s+(has|had)\b/gi;
    let mh;
    while ((mh = modalHas.exec(src))) {
      add(mh.index, mh.index + mh[0].length, mh[1] + (mh[2] || '') + ' have', '情态动词后接完成体用 have，不用 has/had');
    }

    // 3) 冠词 a/an
    const articleRe = /\b(a|an)\s+([A-Za-z][A-Za-z'-]*)/gi;
    let am;
    while ((am = articleRe.exec(src))) {
      const want = articleFor(am[2]);
      if (want !== am[1].toLowerCase()) {
        const cut = am[0].indexOf(' ');
        add(am.index, am.index + cut, want, '元音音素前用 an，辅音音素前用 a');
      }
    }

    // 4) 助动词 do/does/did + 过去式/第三人称形式
    const doRe = /\b(do|does|did|don't|doesn't|didn't)\s+([A-Za-z]+)\b/gi;
    let dm;
    while ((dm = doRe.exec(src))) {
      const verb = dm[2];
      const base = toBase(verb, nlp);
      if (base && base.toLowerCase() !== verb.toLowerCase()) {
        const start = dm.index + dm[0].length - verb.length;
        add(start, start + verb.length, base, '助动词后应使用动词原形');
      }
    }

    // 5) 第三人称单数 + don't（含常见专名）
    const dontRe = /\b(he|she|it|[A-Z][a-z]+)\s+don't\b/g;
    let dd;
    while ((dd = dontRe.exec(src))) {
      const dontStart = dd.index + dd[0].length - 5;
      add(dontStart, dontStart + 5, "doesn't", '第三人称单数主语需使用 doesn\'t');
    }

    // 6) 主谓一致（代词与专名）
    if (nlp) {
      const addAgreement = (match, subject, verb) => {
        const subj = String(subject.text || '').toLowerCase();
        const vw = String(verb.text || '').toLowerCase().replace(/[’]/g, "'");
        const isProper = /ProperNoun/i.test(String(subject.tags || ''));
        if (isProper) {
          const before = src.slice(Math.max(0, subject.offset.start - 8), subject.offset.start);
          if (/(?:\band|\bor|,)\s*$/i.test(before)) return;
          if (/s$/i.test(subj)) return;
        }
        if (MODAL_SET.has(vw)) return;
        let singular = false, plural = false, isI = false;
        if (['he', 'she', 'it'].includes(subj) || isProper) singular = true;
        else if (['i', 'you', 'we', 'they'].includes(subj)) { plural = true; isI = subj === 'i'; }
        else return;

        if (AUX_WORDS.has(vw) && !['be', 'have', 'do', 'is', 'are', 'was', 'were', 'am', 'has', 'had', 'does', 'did', 'have'].includes(vw)) return;
        let want = null;
        if (singular) {
          if (vw === "don't") want = "doesn't";
          else if (vw === 'have') want = 'has';
          else if (vw === 'do') want = 'does';
          else if (vw === 'be' || vw === 'am' || vw === 'are') want = 'is';
          else if (vw === 'were') want = 'was';
          else if (vw === 'is' || vw === 'was' || vw === 'has' || vw === 'does' || vw === "doesn't") want = null;
          else if (AUX_WORDS.has(vw)) want = null;
          else {
            const base = toBase(vw, nlp);
            if (base === vw) want = thirdPerson(vw, nlp);
          }
        } else if (plural) {
          if (vw === 'has') want = 'have';
          else if (vw === 'does') want = 'do';
          else if (vw === 'is') want = isI ? 'am' : 'are';
          else if (vw === 'am') want = isI ? null : 'are';
          else if (vw === 'was') want = 'were';
          else if (vw === "doesn't") want = "don't";
          else if (vw === 'have' || vw === 'are' || vw === 'do' || vw === 'were' || vw === "don't") want = null;
          else if (AUX_WORDS.has(vw)) want = null;
          else if (/s$/.test(vw) && !/(ss|us|is)$/.test(vw)) {
            const base = toBase(vw, nlp);
            if (base && base !== vw) want = base;
          }
        }
        if (want && want !== vw) {
          add(verb.offset.start, verb.offset.start + verb.offset.length, want,
            singular ? '第三人称单数主语需使用第三人称动词形式' : '复数/第一二人称主语需使用动词原形');
        }
      };

      for (const sel of ['#Pronoun #Verb', '#ProperNoun #Verb']) {
        let ms = [];
        try { ms = nlp(src).match(sel).json({ offset: true, terms: true }) || []; } catch (e) { ms = []; }
        for (const m of ms) {
          const terms = m.terms || [];
          if (terms.length < 2) continue;
          addAgreement(m, terms[0], terms[1]);
        }
      }
    }

    issues.sort((a, b) => a.start - b.start || a.end - b.end);
    return issues;
  }

  function correctEnglishGrammar(text) {
    const src = String(text || '');
    const issues = checkEnglishGrammar(src);
    let corrected = src;
    for (const issue of issues.slice().sort((a, b) => b.start - a.start)) {
      corrected = corrected.slice(0, issue.start) + issue.replacement + corrected.slice(issue.end);
    }
    return { corrected, issues };
  }

  NS.checkEnglishGrammar = checkEnglishGrammar;
  NS.correctEnglishGrammar = correctEnglishGrammar;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { checkEnglishGrammar, correctEnglishGrammar };
  }
})(typeof window !== 'undefined' ? (window.Conlang = window.Conlang || {}) : (globalThis.Conlang = globalThis.Conlang || {}));
