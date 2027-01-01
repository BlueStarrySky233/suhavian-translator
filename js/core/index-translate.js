(function (NS) {
  // Bilibili Index-Translate: OpenAI-compatible free public API.
  // Docs: https://github.com/bilibili/Index-Translate
  const LANG_NAMES = {
    en: '英语', fi: '芬兰语', de: '德语', fr: '法语', it: '意大利语', es: '西班牙语',
    pt: '葡萄牙语', ru: '俄语', zh: '中文', ja: '日语', ko: '韩语', cs: '捷克语',
    pl: '波兰语', et: '爱沙尼亚语', hu: '匈牙利语', sk: '斯洛伐克语', sv: '瑞典语',
    nl: '荷兰语', da: '丹麦语', no: '挪威语', tr: '土耳其语', ar: '阿拉伯语',
    he: '希伯来语', hi: '印地语', th: '泰语', vi: '越南语', id: '印尼语', sw: "斯瓦希里语", sq: "阿尔巴尼亚语"
  };

  function langName(code) {
    const c = String(code || '').toLowerCase();
    return LANG_NAMES[c] || c || '英语';
  }

  function buildPrompt(text, to, senses = '') {
    // Prompt format from docs/prompts_zh.md: default translation, output only.
    if (to == "en") {
      return '请将以下文本翻译为自然、地道且语法准确的英语。\n规则：\n如果原文是中文或其他外语，请忠实原意进行翻译。\n如果原文已经是自然且语法正确的英语，请直接原样输出，严禁做同义词替换或改写。\n仅直接输出最终结果，严禁添加任何解释、引号、前缀或多余文字。\n待翻译文本： ' + String(text) + '\n输出：';
    }
    let prompt = '请将以下文本翻译为' + langName(to) + '，直接输出翻译结果，不要进行任何解释' + `${!text.includes(" ") ? "，仅输出一个单词，不要输出多余的东西" : ""}`;
    if (senses) {
      prompt += '\n该词的当前义项如下（每个请求只提供一个义项）。请按该义项翻译文本，不要把义项列表译出：\n' + String(senses);
    }
    prompt += `${!text.includes(" ") ? "\n仅输出一个单词，不要输出多余的东西\n仅输出一个单词，不要输出多余的东西\n仅输出一个单词，不要输出多余的东西" : ""}`
    prompt += '\n待翻译文本： ' + String(text) + '\n输出：';
    return prompt;
  }

  function buildSensesPrompt(lemma) {
    return `你是一位专业的英语词典编纂专家。请识别并列出英语单词 "${lemma}" 的词典义项。

**义项识别要求：**

1. 按实际存在的词性分组，逐条列出各词性下独立、明确的义项。
2. 尽可能完整地覆盖现代英语中的常见义项，包括基本义、引申义、比喻义及常见专业用法。
3. 仅收录目标单词本身真实存在的词典义项，不得收录其派生词、复合词、近义词或语义相关词的义项。
4. 如果输入为屈折形式，应识别其词典原形，并分析原形的义项。
5. 不得虚构词性。名词作定语不等于形容词，形容词作状语也不一定构成独立的副词义项。
6. 同一词性下的不同义项应分别列出，但不得将同一义项的不同使用场景机械拆分为多个义项。
7. 如果某个义项必须依赖特定介词、固定搭配或短语才能成立，应明确标注该搭配，不得将整个短语的含义直接归属于目标单词。
8. 优先列出常见义项，其次列出较少见但确实存在的义项。不得为了增加数量而编造义项。

**释义要求：**

如果两个含义仅在用途、对象、来源或使用场景上不同，而核心概念相同，则必须合并。

只有当两个含义表达不同的核心概念，或在其他语言中通常需要不同词汇表达时，才将其拆分。

不收录派生词、复合词及短语独有的含义。

仅收录真实存在的词性和常用义项。

不追求数量，不重复，不编造。

生成后逐项比较，合并语义重复的义项，并检查是否遗漏具有实质性语义差异的常用义项。

**输出要求：**

- 按词性分组，同一词性的义项连续排列，每个义项单独编号。
- 不设置最低义项数量，以真实性和完整性为准。
- 不输出目标单词的统一译名、例句、词源、音标或任务说明。
- 输出前检查每个义项的真实性、词性归属及独立性，删除错误、重复或不确定的义项。
- 只输出如下 JSON 对象，不要 Markdown 代码围栏、不要解释、不要添加任何其他内容；不要使用尾逗号或 JSON 注释：

{
  "senses": [
    {"id": 1, "pos": "noun", "definition": "..."},
    {"id": 2, "pos": "verb", "definition": "..."}
  ]
}

- senses 是数组；每个义项一个对象；pos 使用英文词性名，definition 使用中文释义（必要时可附简短英文定义）。`;
  }

  function buildCommonNounPrompt(word) {
    return `你是一位专门研究跨语言词汇借用与国际语（Internationalism）的语言学专家。你的任务是判断输入的词是否属于 **universally shared word（跨语言音形共用词/国际借词）**。\n### 核心防错原则（极重要）：\n- **绝对不要**因为“所有语言都有这个概念”就判为 true！\n- 例如 'water'、'sun'、'eat'、'house'、'mother' 都是人类基础概念，但各语系读音/拼写完全不同（如水：water / 水 shuǐ / ماء mā' / air / su），它们**不是** universally shared word，必须判为 **false**。\n- 只有像 'coffee'、'taxi'、'hotel'、'radio'、'chocolate'、'internet' 这样在不同语系中**读音或拼写高度相似**的词，才算 **true**。\n### 判断流程：\n1. 列出该词在至少 4 个不同语系中的日常表达（至少覆盖：英语、汉语、阿拉伯语、土耳其语/印尼语、日语）。\n2. 检查这些词的**发音**是否高度相似（至少 3 个以上不同语系保留了相同的音形词根）。\n3. 给出最终布尔值。\n### 输出格式（严格按格式输出，不要多余解释！严格按格式输出，不要多余解释！严格按格式输出，不要多余解释！）：\ntrue | false\n输入：${word}`;
  }

  function buildSegmentPrompt(text) {
    return '请将以下英文单词拆解为常见词缀 + 独立的合法英文单词。\n拆分必须同时满足两个条件：\n形态独立：去掉词缀后，剩余部分必须是现代英语中可独立使用的合法单词。\n语义关联：拆分出的单词与原词在现代英语中必须有直接的语义关联（如无关则不拆分）。\n输出要求：仅输出最终结果，使用英文逗号分隔（无空格），严禁输出任何解释、标点或多余文字。\n示例：\n输入：disrespect\n输出：dis,respect\n输入：disrupt\n输出：disrupt\n输入：disaster\n输出：disaster\n输入：' + String(text) + '\n输出：';
  }

  function cleanOutput(s) {
    let t = String(s == null ? '' : s).trim();
    t = t.replace(/^```[a-zA-Z0-9_-]*\s*\n?/, '').replace(/\n?```\s*$/, '').trim();
    if (/^"[\s\S]*"$/.test(t) || /^'[\s\S]*'$/.test(t)) t = t.slice(1, -1).trim();
    return t;
  }

  function parseResponse(data) {
    if (!data) return null;
    const choice = data.choices && data.choices[0];
    const msg = choice && choice.message;
    let content = msg && msg.content;
    if (Array.isArray(content)) content = content.map(x => (x && (x.text || x.content)) || '').join('');
    if (content == null && data.text != null) content = data.text;
    const out = cleanOutput(content);
    return out || null;
  }

  function parseSenses(raw) {
    let t = cleanOutput(String(raw == null ? '' : raw))
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .trim();
    const start = t.search(/[\[{]/);
    if (start < 0) return [];
    const end = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
    if (end < start) return [];
    let data;
    try {
      data = JSON.parse(t.slice(start, end + 1));
    } catch (e) {
      return [];
    }

    const result = [];
    const add = (x, posFallback) => {
      let pos = posFallback || '';
      let definition = '';
      let id = null;
      if (typeof x === 'string') {
        definition = x;
      } else if (x && typeof x === 'object') {
        pos = x.pos || x.partOfSpeech || x.type || pos || '';
        definition = x.definition || x.meaning || x.gloss || x.zh || x.translation || '';
        id = x.id;
      }
      definition = String(definition || '').trim();
      if (!definition) return;
      const n = Number(id);
      result.push({
        id: Number.isFinite(n) && n > 0 ? n : result.length + 1,
        pos: String(pos || '').trim(),
        definition
      });
    };

    const addCollection = (value, posFallback) => {
      if (Array.isArray(value)) value.forEach(x => add(x, posFallback));
      else if (value && typeof value === 'object') add(value, posFallback);
    };

    if (Array.isArray(data)) {
      data.forEach(x => add(x));
    } else if (Array.isArray(data.senses)) {
      data.senses.forEach(x => add(x));
    } else if (data.senses && typeof data.senses === 'object') {
      Object.entries(data.senses).forEach(([pos, value]) => addCollection(value, pos));
    } else if (data && typeof data === 'object') {
      Object.entries(data).forEach(([pos, value]) => {
        if (Array.isArray(value)) addCollection(value, pos);
      });
    }
    return result;
  }

  NS.INDEX_TRANSLATE = {
    baseUrl: 'https://index-translate.bilibili.com/v1',
    translation_model: 'Index-Translate-2B',
    reasoning_model: 'Index-Translate-9B',
    high_reasoning_model: 'Index-Translate-35B-A3B',
    // 是否先查询完整义项并逐义项翻译。默认关闭，保持旧的单次翻译路径。
    useFullSenses: false,
    langName,
    buildPrompt,
    buildSensesPrompt,
    buildCommonNounPrompt,
    buildSegmentPrompt,
    cleanOutput,
    parseResponse,
    parseSenses
  };
})(typeof window !== 'undefined' ? (window.Conlang = window.Conlang || {}) : (globalThis.Conlang = globalThis.Conlang || {}));
