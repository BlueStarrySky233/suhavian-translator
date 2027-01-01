(function (NS) {
  const nlp = window.nlp;

  NS.BE = ['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being'];
  NS.HAVE = ['have', 'has', 'had'];
  NS.DO = ['do', 'does', 'did'];
  NS.FUT = ['will', 'shall'];
  NS.MODAL = ['can', 'could', 'must', 'should', 'may', 'might', 'would'];
  NS.AUXALL = [...NS.BE, ...NS.HAVE, ...NS.DO, ...NS.FUT, ...NS.MODAL];

  NS.IRREGULAR_PAST_MAP = {
    went: 'go', gone: 'go', came: 'come', saw: 'see', seen: 'see', ate: 'eat', eaten: 'eat',
    drank: 'drink', drunk: 'drink', wrote: 'write', written: 'write', spoke: 'speak', spoken: 'speak',
    took: 'take', taken: 'take', gave: 'give', given: 'give', knew: 'know', known: 'know',
    found: 'find', made: 'make', said: 'say', told: 'tell', thought: 'think', brought: 'bring',
    bought: 'buy', caught: 'catch', taught: 'teach', fought: 'fight', sought: 'seek',
    felt: 'feel', kept: 'keep', slept: 'sleep', left: 'leave', meant: 'mean', met: 'meet',
    sent: 'send', spent: 'spend', built: 'build', heard: 'hear', held: 'hold', lost: 'lose',
    paid: 'pay', read: 'read', ran: 'run', sat: 'sit', stood: 'stand', swam: 'swim',
    sang: 'sing', sung: 'sing', rang: 'ring', began: 'begin', begun: 'begin',
    broke: 'break', broken: 'break', chose: 'choose', chosen: 'choose', drove: 'drive', driven: 'drive',
    flew: 'fly', flown: 'fly', forgot: 'forget', forgotten: 'forget', froze: 'freeze', frozen: 'freeze',
    grew: 'grow', grown: 'grow', hid: 'hide', hidden: 'hide', rode: 'ride', ridden: 'ride',
    rose: 'rise', risen: 'rise', sold: 'sell', shook: 'shake', shaken: 'shake', shone: 'shine',
    shot: 'shoot', shut: 'shut', stole: 'steal', stolen: 'steal', stuck: 'stick', struck: 'strike',
    tore: 'tear', torn: 'tear', threw: 'throw', thrown: 'throw', woke: 'wake', woken: 'wake',
    wore: 'wear', worn: 'wear', won: 'win', drew: 'draw', drawn: 'draw', fell: 'fall',
    fallen: 'fall', bit: 'bite', bitten: 'bite', blew: 'blow', blown: 'blow', did: 'do',
    done: 'do', had: 'have', was: 'be', were: 'be', been: 'be', got: 'get', gotten: 'get',
    led: 'lead', lent: 'lend', lit: 'light', put: 'put', quit: 'quit', set: 'set', cut: 'cut',
    hit: 'hit', hurt: 'hurt', let: 'let', cost: 'cost', beat: 'beat', became: 'become',
    understood: 'understand', withdrew: 'withdraw', quoth: 'quethe', spake: 'speak',
    bore: 'bear', born: 'bear', slew: 'slay', slain: 'slay', stank: 'stink', stunk: 'stink',
    shrank: 'shrink', shrunk: 'shrink', sprang: 'spring', sprung: 'spring', strove: 'strive',
    striven: 'strive', trod: 'tread', trodden: 'tread', wove: 'weave', woven: 'weave',
    spat: 'spit', forbade: 'forbid', forbidden: 'forbid', forsook: 'forsake', forsaken: 'forsake',
    mistook: 'mistake', mistaken: 'mistake', undertook: 'undertake', undertaken: 'undertake',
    overcame: 'overcome', overran: 'overrun', outdid: 'outdo', outdone: 'outdo',
    rebuilt: 'rebuild', rewritten: 'rewrite', rewrote: 'rewrite'
  };
  NS.IRREGULAR_PAST = new Set(Object.keys(NS.IRREGULAR_PAST_MAP));
  NS.PARTS = Object.keys(NS.IRREGULAR_PAST_MAP).filter(k =>
    /en$|n$|t$|d$|ng$|nk$|ught$|elt$|ept$|eft$|ost$|old$|ade$|aid$|ought$/.test(k) ||
    ['gone', 'done', 'been', 'seen', 'known', 'taken', 'given', 'written', 'spoken', 'eaten',
      'driven', 'flown', 'sung', 'begun'].includes(k)
  );

  // 英文不规则复数兜底（compromise 的 toSingular 对部分词会原样返回）
  const IRREGULAR_PLURALS = {
    children: 'child', people: 'person', men: 'man', women: 'woman', mice: 'mouse',
    geese: 'goose', feet: 'foot', teeth: 'tooth', oxen: 'ox', lice: 'louse', dice: 'die',
    criteria: 'criterion', phenomena: 'phenomenon', data: 'datum', media: 'medium',
    analyses: 'analysis', bases: 'basis', crises: 'crisis', diagnoses: 'diagnosis',
    hypotheses: 'hypothesis', theses: 'thesis', indices: 'index', matrices: 'matrix',
    vertices: 'vertex', appendices: 'appendix', alumni: 'alumnus', cacti: 'cactus',
    fungi: 'fungus', nuclei: 'nucleus', radii: 'radius', stimuli: 'stimulus',
    syllabi: 'syllabus', bacteria: 'bacterium', curricula: 'curriculum',
    memoranda: 'memorandum', ova: 'ovum',
    buses: 'bus', gases: 'gas', lenses: 'lens', statuses: 'status', campuses: 'campus',
    viruses: 'virus', biases: 'bias', canvases: 'canvas', aliases: 'alias',
    octopuses: 'octopus', cactuses: 'cactus', focuses: 'focus', bonuses: 'bonus',
    circuses: 'circus', geniuses: 'genius'
  };

  // 这些词本身以 -s 结尾，但是单数/不可数/集合名词，不能做单数化。
  const SINGULAR_S = new Set([
    'bus', 'gas', 'lens', 'bias', 'canvas', 'chaos', 'atlas', 'alias', 'alas',
    'corps', 'cosmos', 'pathos', 'ethos', 'kudos', 'bathos', 'news', 'series',
    'species', 'means', 'headquarters', 'premises', 'scissors', 'pants', 'clothes',
    'goods', 'thanks', 'measles', 'diabetes', 'rabies', 'herpes', 'mumps',
    'billiards', 'darts', 'physics', 'mathematics', 'politics', 'economics',
    'ethics', 'athletics', 'gymnastics', 'linguistics', 'statistics'
  ]);

  function fallbackSingular(word) {
    const w = word.toLowerCase();
    if (IRREGULAR_PLURALS[w]) return IRREGULAR_PLURALS[w];
    if (SINGULAR_S.has(w)) return w;
    if (w.length <= 3) return w;
    if (/(ss|us|is|ous|ics)$/.test(w)) return w;
    if (/ies$/.test(w)) {
      if (/(movies|cookies|pies|ties|lies|dies|series|species|calories|zombies|rookies|selfies|brownies)$/.test(w))
        return w.slice(0, -1);
      return w.slice(0, -3) + 'y';
    }
    if (/(ches|shes|xes|zes|sses)$/.test(w)) return w.slice(0, -2);
    if (/ves$/.test(w)) {
      const stem = w.slice(0, -3);
      return /(?:kni|wi|li)$/.test(stem) ? stem + 'fe' : stem + 'f';
    }
    if (/oes$/.test(w)) {
      if (/(sho|cano|toe|foe|woe|hoe)$/.test(w)) return w.slice(0, -1);
      return w.slice(0, -2);
    }
    if (/s$/.test(w)) return w.slice(0, -1);
    return w;
  }

  const nounSingularCache = new Map();

  // 英文名词单数化：先让 compromise 判断；它原样返回时再用保守兜底，
  // 保证 games → game 这类词一定能先得到单数，再进入目标语言 pluralize。
  NS.singularizeNoun = function (word) {
    if (!word) return word;
    const key = word.toLowerCase().trim();
    if (!key) return word;
    if (nounSingularCache.has(key)) return nounSingularCache.get(key);

    let singular = word;
    try {
      const r = nlp(key).nouns().toSingular().text();
      if (r && r.toLowerCase() !== key) singular = r;
      else singular = fallbackSingular(key);
    } catch (e) {
      singular = fallbackSingular(key);
    }

    nounSingularCache.set(key, singular);
    return singular;
  };

  // 是否为复数：唯一标准就是“单数化后确实变了”。
  NS.isPluralNoun = function (word) {
    if (!word) return false;
    const key = word.toLowerCase().trim();
    if (!key) return false;
    return NS.singularizeNoun(word).toLowerCase() !== key;
  };

  NS.nlpLemma = function (w, pos) {
    try {
      if (pos === 'verb') {
        const low = w.toLowerCase();
        if (NS.IRREGULAR_PAST_MAP[low]) return NS.IRREGULAR_PAST_MAP[low];
        const r = nlp('they ' + w).verbs().toInfinitive().text();
        if (r) {
          const stem = r.replace(/^(they|to)\s+/i, '').trim();
          if (stem) return stem;
        }
      }
      if (pos === 'noun') {
        return NS.singularizeNoun(w);
      }
      if (pos === 'adj') {
        const c = nlp(w).adjectives().conjugate()[0];
        if (c && c.Adjective) return c.Adjective;
      }
    } catch (e) { }
    return w;
  };

  NS.verbFormInfo = function (word) {
    if (!word || !window.nlp) return null;
    const w = word.toLowerCase().trim();
    if (!w) return null;
    if (NS.IRREGULAR_PAST_MAP[w]) return { stem: NS.IRREGULAR_PAST_MAP[w], kind: 'past' };
    try {
      const doc = nlp(w);
      if (!doc.verbs().found && !/ing$|ed$/i.test(w)) {
        if (!nlp('they ' + w).verbs().found) return null;
      }
      const stemRaw = nlp('they ' + w).verbs().toInfinitive().text();
      let stem = (stemRaw || '').replace(/^(they|to)\s+/i, '').trim().toLowerCase();
      if (!stem) stem = w;
      if (NS.IRREGULAR_PAST_MAP[w]) stem = NS.IRREGULAR_PAST_MAP[w];
      if (stem === w) return null;
      let tags = [];
      try {
        const json = nlp(w).json();
        if (json[0] && json[0].terms && json[0].terms[0]) tags = json[0].terms[0].tags || [];
      } catch (e) { }
      const tagStr = tags.join(' ');
      if (tagStr.includes('Gerund') || /ing$/i.test(w)) return { stem, kind: 'gerund' };
      if (tagStr.includes('PastTense') || tagStr.includes('PastParticiple') || /ed$/i.test(w))
        return { stem, kind: tagStr.includes('PastParticiple') ? 'participle' : 'past' };
      if (tagStr.includes('PresentTense') && (/[sxzh]es$/i.test(w) || /[^s]s$/i.test(w)))
        return { stem, kind: 'present3sg' };
      try {
        const conj = nlp(stem).verbs().conjugate();
        if (conj && conj[0]) {
          const c = conj[0];
          const past = (c.PastTense || '').toLowerCase();
          const part = (c.Participle || c.PastParticiple || '').toLowerCase();
          const ger = (c.Gerund || '').toLowerCase();
          const pres = (c.PresentTense || '').toLowerCase();
          if (w === past || w === part) return { stem, kind: w === part ? 'participle' : 'past' };
          if (w === ger) return { stem, kind: 'gerund' };
          if (w === pres && w !== stem) return { stem, kind: 'present3sg' };
        }
      } catch (e) { }
      if (stem !== w) return { stem, kind: 'finite' };
    } catch (e) { }
    if (/ing$/i.test(w) && w.length > 4) {
      const s = NS.nlpLemma(w, 'verb');
      if (s && s.toLowerCase() !== w) return { stem: s.toLowerCase(), kind: 'gerund' };
    }
    if (/ed$/i.test(w) && w.length > 3) {
      const s = NS.nlpLemma(w, 'verb');
      if (s && s.toLowerCase() !== w) return { stem: s.toLowerCase(), kind: 'past' };
    }
    return null;
  };

  NS.expand = function (s) {
    return s.replace(/[’‘]/g, "'")
      .replace(/\bcannot\b/gi, 'can not')
      .replace(/\bwon't\b/gi, 'will not')
      .replace(/\bcan't\b/gi, 'can not')
      .replace(/\bshan't\b/gi, 'shall not')
      .replace(/n't\b/gi, ' not')
      .replace(/\bI'm\b/gi, 'I am')
      .replace(/'re\b/gi, ' are')
      .replace(/'ve\b/gi, ' have')
      .replace(/'ll\b/gi, ' will')
      .replace(/'d\b/gi, ' would')
      .replace(/\b(it|he|she|that|there|what|who|where|how|here|let)'s\b/gi, '$1 is');
  };

  NS.tokenize = function (body) {
    return body.split(/\s+/).filter(Boolean).map(raw => {
      let w = raw.replace(/^["“(]+|["”)]+$/g, '');
      const punctMatch = w.match(/[,;:]+$/);
      const punct = punctMatch ? punctMatch[0] : '';
      const comma = !!punct;
      w = w.replace(/[,;:]+$/, '');
      let poss = false;
      if (/'s$/i.test(w) && w.length > 2) { w = w.slice(0, -2); poss = true; }
      return { raw, orig: w, w: w.toLowerCase(), comma, punct, poss, tags: [], cls: '' };
    });
  };

  NS.tagTokens = function (toks) {
    try {
      const terms = nlp(toks.map(t => t.orig).join(' ')).json().flatMap(s => s.terms);
      if (terms.length === toks.length) {
        toks.forEach((t, i) => t.tags = terms[i].tags || []);
        return;
      }
    } catch (e) { }
    toks.forEach(t => {
      try { t.tags = nlp(t.orig).json()[0].terms[0].tags || []; } catch (e) { }
    });
  };

  NS.isProperNoun = function (word) {
    try {
      const terms = nlp(word).terms().json();
      if (!terms.length) return false;
      const t = terms[0].terms[0] || {};
      const tagStr = (t.tags || []).join(' ') + ' ' + (t.chunk || '') +
        ' ' + (typeof t.switch === 'string' ? t.switch : '');
      // 民族/国籍词不是专名：Chinese 要继续走 demonym 派生（China + -ese），
      // 不能被当作专名整词音译成 Činese。
      if (/Nationality|Demonym/.test(tagStr)) return false;
      if ((/Person|ProperNoun/.test(tagStr) && /^[A-ZÀ-Ý]/.test(word.substring(0, 1))) && !/Country/.test(tagStr)) return true;
    } catch (e) { }
    return false;
  };

  // 通用专名判定（批量）：NER 标签仅在句子上下文里有，这里补充词形模式与
  // 从审核语料学到的专名表，避免只靠逐个手工 white-list。
  NS.looksLikeProperName = function (word) {
    if (!word) return false;
    const s = String(word);
    if (s === 'I' || /'/.test(s)) return false;
    try {
      if (NS.isDemonymWord && NS.isDemonymWord(s)) return false;
      if (NS.isCountryName && NS.isCountryName(s)) return false;
    } catch (e) { }
    // 内部大写/品牌拼写（YouTube, iPhone, eBay, TikTok）与缩写（NASA/UN）
    if (/^[a-z]+[A-Z]/.test(s) || /^[A-Z][a-z0-9]+[A-Z]/.test(s)) return true;
    if (/^[A-Z]{2,}$/.test(s) && s !== 'I') return true;
    return false;
  };

  // 民族/国籍词（Chinese、Japanese…）。它们不是专名，
  // 必须继续走 demonym 切分，而不是整词音译。
  NS.isDemonymWord = function (word) {
    if (!window.nlp || !word) return false;
    try {
      const terms = nlp(word).terms().json();
      if (!terms.length) return false;
      const t = terms[0].terms[0] || {};
      const tagStr = (t.tags || []).join(' ') + ' ' + (t.chunk || '');
      return /Nationality|Demonym/.test(tagStr);
    } catch (e) { return false; }
  };

  // 判断一个候选词是否是国家名。用于 demonym 切分：
  // chinese → china（国家）✓ ；historian → historia（不是国家）✗
  NS.isCountryName = function (word) {
    if (!window.nlp || !word) return false;
    try {
      const terms = nlp(word).terms().json();
      if (!terms.length) return false;
      const tags = terms[0].terms[0].tags || [];
      return tags.includes('Country');
    } catch (e) { return false; }
  };

  const commonNounCache = new Map();

  NS.isCommonNoun = async function (word, _) {
    const key = String(word == null ? '' : word).trim().toLowerCase();
    if (!key || typeof NS.modelReasoning !== 'function') return false;
    if (commonNounCache.has(key)) return commonNounCache.get(key);
    const pending = (async () => {
      // Latin-script languages from mostly different families, and no 'en'
      return (await NS.modelReasoning(key, 'internationalism')) == "true";
    })();
    commonNounCache.set(key, pending);
    try {
      return await pending;
    } catch (e) {
      commonNounCache.delete(key);
      throw e;
    }
  };

  NS.detectPOSExistence = function (word, posType) {
    if (!window.nlp) return false;
    try {
      const terms = nlp(word).terms().json();
      if (terms.length === 0) return false;
      const t = terms[0].terms[0] || {};
      // 关键：tags 里可能同时有 Noun / Verb。不能用 switch 覆盖 tags，
      // 否则 games 这种“名词复数 + 动词三单”的词会被判成没有名词。
      const tagStr = (t.tags || []).join(' ') + ' ' + (t.chunk || '') +
        ' ' + (typeof t.switch === 'string' ? t.switch : '');
      switch (posType) {
        case 'noun':
          return tagStr.includes('Noun') || tagStr.includes('Pivot') ||
            tagStr.includes('Gerund') || tagStr.includes('Plural');
        case 'verb':
          if (tagStr.includes('Verb') || tagStr.includes('Present') ||
            tagStr.includes('Past') || tagStr.includes('Future') ||
            tagStr.includes('Gerund') || tagStr.includes('Infinitive') ||
            /ing$/i.test(word) || /ed$/i.test(word)) return true;
          try { if (NS.verbFormInfo(word)) return true; } catch (e) { }
          return NS.IRREGULAR_PAST.has(word.toLowerCase());
        case 'adj':
          return tagStr.includes('Adjective') || tagStr.includes('Adj');
        case 'adv':
          return tagStr.includes('Adverb') || tagStr.includes('Adv');
        default:
          return false;
      }
    } catch (e) { return false; }
  };
})(window.Conlang = window.Conlang || {});