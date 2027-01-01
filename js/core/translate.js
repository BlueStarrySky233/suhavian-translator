(function (NS) {
  let _detectedLang = 'en';

  function normLangText(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  NS.getDetectedLang = () => _detectedLang;

  const sensesCache = new Map();

  // 在把英文词翻译到目标语言之前，先用 Grammar Tree 的高推理模型
  // 以 JSON 列出该词的全部义项，再逐义项送入翻译模型。
  NS.getWordSenses = async function (word) {
    const displayWord = String(word == null ? '' : word).trim();
    const key = displayWord.toLowerCase();
    if (!key) return [];
    const cfg = NS.INDEX_TRANSLATE;
    if (!cfg || !cfg.useFullSenses) return [];
    if (sensesCache.has(key)) return sensesCache.get(key);
    if (typeof NS.modelReasoning !== 'function') return [];
    const out = await NS.modelReasoning(displayWord, 'senses');
    const senses = out ? cfg.parseSenses(out) : [];
    sensesCache.set(key, senses);
    return senses;
  };

  NS.translateSenses = async function (word, lang, options = {}, max_tokens = 1024, baseURL = null, apiKey = "index") {
    const cfg = NS.INDEX_TRANSLATE;
    if (!cfg || !cfg.useFullSenses) return [];
    const sourceWord = String(word == null ? '' : word).trim();
    const targetLang = String(lang || '').toLowerCase();
    if (!sourceWord || !targetLang || targetLang === 'en') return [];
    const senses = await NS.getWordSenses(sourceWord);
    if (!Array.isArray(senses) || !senses.length) return [];

    const translations = [];
    for (const sense of senses) {
      // 每次只传一个义项，确保翻译模型不会把多个义项混在一起判断。
      const oneSense = JSON.stringify({ pos: sense.pos, definition: sense.definition });
      const sensePrompt = cfg.buildPrompt(sourceWord, lang, oneSense);
      const translated = await NS.translate(
        sourceWord,
        lang,
        sensePrompt,
        Object.assign({}, options, { listSenses: false }),
        max_tokens,
        baseURL,
        apiKey
      );
      translations.push({
        sense,
        translation: translated
      });
    }
    return translations;
  };

  NS.translate = async function (word, lang, prompt = null, options = {}, max_tokens = 1024, baseURL = null, apiKey = "index") {
    const cfg = NS.INDEX_TRANSLATE;
    const targetLang = String(lang || '').toLowerCase();
    const sourceWord = String(word == null ? '' : word).trim();
    const isSingleLexicalWord = /^[A-Za-z][A-Za-z'’-]*$/.test(sourceWord);
    let senses = '';
    // 源语言检测（to === 'en'）不重复做义项枚举；只对目标是目标语言的
    // 单词翻译执行“先义项、后逐义项翻译”的流程。
    if (!prompt && options.listSenses !== false && cfg.useFullSenses && targetLang && targetLang !== 'en' &&
        isSingleLexicalWord && typeof NS.getWordSenses === 'function') {
      const senseList = await NS.getWordSenses(sourceWord);
      if (Array.isArray(senseList) && senseList.length) {
        const results = await NS.translateSenses(
          sourceWord,
          lang,
          options,
          max_tokens,
          baseURL,
          apiKey
        );
        const first = results.find(x => x.translation);
        if (first) return first.translation;
        return null;
      }
    }
    const content = prompt
      ? (senses ? prompt + '\n\n该词的当前义项如下。请按该义项翻译文本，不要把义项列表译出：\n' + senses : prompt)
      : cfg.buildPrompt(word, lang, senses);
    baseURL = baseURL ?? cfg.baseUrl + '/chat/completions'
    try {
      const req = await fetch(baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: cfg.translation_model,
          messages: [{ role: 'user', content }],
          temperature: 0,
          max_tokens: max_tokens,
          stream: false
        })
      });
      if (!req.ok) return null;
      const data = await req.json();
      const out = cfg.parseResponse(data);
      // 源语言检测：把输入译成英语；若与原文（忽略大小写/标点）不同，
      // 说明源文本很可能不是英语，UI 会改用这个英语译文送入后续翻译。
      if (out && String(lang || '').toLowerCase() === 'en') {
        _detectedLang = (normLangText(word) === normLangText(out)) ? 'en' : 'auto';
      }
      return out;
    } catch (e) {
      return null;
    }
  };

  NS.modelReasoning = function (word, task) {
    return globalThis.GrammarTree.reasonAboutWord(word, task);
  };

  const segmentCache = new Map();
  NS.segmentWord = async function (word) {
    const w = String(word == null ? '' : word).trim().toLowerCase();
    if (!w) return null;
    if (segmentCache.has(w)) return segmentCache.get(w);
    const cfg = NS.INDEX_TRANSLATE;
    try {
      const req = await fetch(cfg.baseUrl + '/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer index'
        },
        body: JSON.stringify({
          model: cfg.reasoning_model,
          messages: [{ role: 'user', content: cfg.buildSegmentPrompt(w) }],
          temperature: 0,
          max_tokens: 10240,
          stream: false
        })
      });
      if (!req.ok) return null;
      const data = await req.json();
      const out = cfg.parseResponse(data);
      if (!out) return null;
      const parts = out.split(/[,，、]/).map(s => s.trim().toLowerCase()).filter(Boolean);
      const valid = parts.length >= 2 &&
        parts.every(p => /^[a-z]+$/.test(p)) &&
        parts.join('') === w;
      const res = valid ? parts : [w];
      segmentCache.set(w, res);
      return res;
    } catch (e) {
      return null;
    }
  };
})(window.Conlang = window.Conlang || {});
