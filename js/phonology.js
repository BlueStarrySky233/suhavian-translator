(function (NS) {
  const { countSyllables, scramble } = NS;

  // 专有名词默认转写规则（苏哈维语风格）；各语言可用
  // phonology.properNameReplacements 覆盖。
  const DEFAULT_PROPER_REPLACEMENTS = [
    { find: 'y', replaceWith: 'i' }, { find: 'q', replaceWith: 'kv' },
    { find: 'j', replaceWith: 'ž' }, { find: 'x', replaceWith: 'ks' },
    { find: 'f', replaceWith: 'v' }, { find: 'sh', replaceWith: 'š' },
    { find: 'ch', replaceWith: 'č' }, { find: 'zh', replaceWith: 'ž' },
    { find: 'h', replaceWith: 'x' }, { find: 'w', replaceWith: 'v' }
  ];

  const PROPER_CHAR_FALLBACK = {
    'š': 's', 'č': 'c', 'ž': 'z', 'ď': 'd', 'ť': 't', 'ł': 'l',
    'ö': 'o', 'ü': 'u', 'ä': 'a', 'ë': 'e'
  };

  // 专有名词也不能留下目标语言字母表之外的字符。
  function sanitizeProperName(word, cfg) {
    const allowed = new Set(String(cfg.allowedAlphabet || '').replace(/-/g, '').split(''));
    return word.split('').map(function (ch) {
      if (allowed.has(ch)) return ch;
      const base = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (allowed.has(base)) return base;
      const fallback = PROPER_CHAR_FALLBACK[ch];
      if (fallback && allowed.has(fallback)) return fallback;
      return '';
    }).join('');
  }

  function applySyncopeSmart(word, cfg) {
    const vowels = cfg.syncope.vowelsToDrop;
    const consonants = cfg.syncope.consonantSet;
    // 少于等于 4 个字母的单词不执行脱落
    if (word.length <= 4) return word;
    if (countSyllables(word) < 2) return word; // 至少保证 2 个音节才能脱落

    const pronounceable = [
      'tr', 'pr', 'kr', 'br', 'gr', 'dr', 'fr', 'vr', 'tl', 'pl', 'kl', 'bl', 'gl', 'dl', 'fl', 'vl',
      'tn', 'pn', 'kn', 'bn', 'gn', 'dn', 'fn', 'vn', 'ts', 'ps', 'ks', 'bs', 'gs', 'ds', 'fs', 'vs',
      'št', 'šp', 'šk', 'šb', 'šg', 'šd', 'šf', 'šv', 'str', 'spr', 'skr', 'sbr', 'sgr', 'sdr', 'sfr', 'svr'
    ];
    const unpronounceable = [
      'mt', 'nt', 'rt', 'lt', 'mp', 'np', 'rp', 'lp', 'mk', 'nk', 'rk', 'lk', 'mf', 'nf', 'rf', 'lf',
      'mb', 'nb', 'rb', 'lb', 'mg', 'ng', 'rg', 'lg', 'md', 'nd', 'rd', 'ld', 'mv', 'nv', 'rv', 'lv', 'xl'
    ];
    var cand = [];
    for (var i = 1; i < word.length - 1; i++) {
      const ch = word[i];
      if (vowels.includes(ch)) {
        const prev = word[i - 1], next = word[i + 1];
        if (consonants.includes(prev) && consonants.includes(next)) {
          const isStress = (i === 1 && word.length <= 5) || (i === 2 && word.length <= 4);
          if (!isStress) {
            const cl = prev + next;
            const pron = pronounceable.some(c => cl === c || cl.includes(c) || c.includes(cl));
            const unpron = unpronounceable.some(c => cl === c || cl.includes(c) || cl.includes(cl));
            if (pron && !unpron) cand.push({ index: i, cluster: cl });
          }
        }
      }
    }
    if (cand.length > 0) {
      cand.sort((a, b) =>
        Math.abs(a.index - word.length / 2) - Math.abs(b.index - word.length / 2));
      const best = cand[0];
      const res = word.slice(0, best.index) + word.slice(best.index + 1);
      if (res.length >= 3 && countSyllables(res) >= 2) return res;
    }
    return word;
  }

  NS.applyFinalLimitations = function (form, lang) {
    for (const rule of lang.phonology.finalLimitations || []) {
      form = form.replace(rule.pattern, rule.replaceWith);
    }
    return form;
  };

  NS.applyPhonology = function (word, type, lang) {
    if (!word) return word;
    const cfg = lang.phonology;
    var processed = word.toLowerCase();

    if (processed.startsWith("*")) {
      processed = processed.substring(1);
      const replacements = Array.isArray(cfg.properNameReplacements)
        ? cfg.properNameReplacements
        : DEFAULT_PROPER_REPLACEMENTS;
      replacements.forEach(r => {
        processed = processed.replace(new RegExp(r.find, 'g'), r.replaceWith);
      });
      processed = sanitizeProperName(processed, cfg);
      if (!processed) processed = word.replace(/^\*/, '').toLowerCase();
      return processed.charAt(0).toUpperCase() + processed.slice(1);
    }

    const isProtected = processed.startsWith('&');
    if (isProtected) processed = processed.substring(1);
    else processed = scramble(processed);

    // 【关键】保存 scramble 后的形态，作为防止被削太短的“保底”素材
    const scrambledSeed = processed;

    const degemRegex = new RegExp('([' + cfg.consonantsForDegemination + ']){2,}', 'gi');
    processed = processed.replace(degemRegex, '$1');

    cfg.simpleReplacements.forEach(r =>
      processed = processed.replace(new RegExp(r.find, 'g'), r.replaceWith));
    cfg.contextualRules.forEach(r =>
      processed = processed.replace(r.pattern, r.replaceWith));

    processed = applySyncopeSmart(processed, cfg);

    cfg.finalDevoicing.forEach(r => {
      if (processed.endsWith(r.find))
        processed = processed.slice(0, -r.find.length) + r.replaceWith;
    });

    const filterRegex = new RegExp('[' + cfg.allowedAlphabet + ']', 'g');
    processed = (processed.match(filterRegex) || []).join('');

    // 【长度保底机制】如果被天荣语等激进规则削得只剩 2 个字母及以下
    if (processed.length <= 2 && word.length >= 3) {
      let fallback = (scrambledSeed.match(filterRegex) || []).join('');
      if (fallback.length <= 2) {
         // 如果 scramble 之后本来就很短，直接用原词过滤
         fallback = (word.toLowerCase().match(filterRegex) || []).join('');
      }
      if (fallback.length > 0) {
        processed = fallback;
      }
    }

    // 加上动词/形容词后缀
    cfg.suffix.forEach(v => {
      if (type === v.type) {
        if (processed.endsWith(v.suffix.substring(0, 1))) processed += 'h';
        processed += v.suffix;
      }
    });
    
    cfg.simpleReplacements.forEach(r =>
      processed = processed.replace(new RegExp(r.find, 'g'), r.replaceWith));
    processed = NS.applyFinalLimitations(processed, lang);
    processed = processed.replace(/([^.])\1+/gi, '$1');
    return processed.charAt(0).toUpperCase() + processed.slice(1) || word;
  };
})(window.Conlang = window.Conlang || {});
