(function (NS) {
  const {
    translate, getDetectedLang, verbFormInfo, IRREGULAR_PAST,
    keepCase, isPluralNoun
  } = NS;
  const { lookupWord, numberToConlang } = NS;
  const { getSentenceEngine } = NS;
  const { speakConlang } = NS;

  const $ = id => document.getElementById(id);

  const wordInput = $('word-input');
  const searchBtn = $('search-btn');
  const resultContent = $('result-content');
  const loader = $('loader');
  const statusLabel = $('status-label');
  const placeholderLang = $('placeholder-lang');
  const brandSub = $('brand-sub');
  const outputLabel = $('output-label');
  const quickOutput = $('quick-output');
  const searchLabel = $('search-label');
  const suhavianManualLink = $('suhavian-manual-link');
  const tinvingManualLink = $('tinving-manual-link');
  const clearBtn = $('clear-btn');
  const copyBtn = $('copy-btn');
  const quickSpeak = $('quick-speak');
  const dictSidebar = $('dict-sidebar');
  const dictToggleBtn = $('dict-toggle-btn');
  const closeSidebarBtn = $('close-sidebar');
  const dictBadge = $('dict-badge');
  const dictTitle = $('dict-title');
  const dictSubtitle = $('dict-subtitle');
  const headerSpeak = $('header-speak');
  const translationRetry = $('translation-retry');
  const sourceGrammar = $('source-grammar');

  function updateGrammarHints() {
    if (!sourceGrammar) return;
    const text = wordInput.value.trim();
    if (!text || typeof NS.correctEnglishGrammar !== 'function') {
      sourceGrammar.style.display = 'none';
      sourceGrammar.textContent = '';
      return;
    }
    const { corrected, issues } = NS.correctEnglishGrammar(text);
    if (!issues.length) {
      sourceGrammar.style.display = 'none';
      sourceGrammar.textContent = '';
      return;
    }
    sourceGrammar.textContent = '';
    const fix = document.createElement('div');
    fix.className = 'grammar-fix';
    fix.textContent = '建议：' + corrected;
    sourceGrammar.appendChild(fix);
    issues.forEach(issue => {
      const line = document.createElement('div');
      line.className = 'grammar-detail';
      line.textContent = '· ' + issue.message;
      sourceGrammar.appendChild(line);
    });
    sourceGrammar.style.display = 'block';
  }

  const langSelect = $('lang-select');

  let currentLang = 'suhavian';
  let translationReady = false;
  let translationFailed = false;
  let queuedLookup = false;
  const getLang = () => NS.getLangData();
  const LOOKUP_DEBUG = typeof location !== 'undefined' && /[?&]pluralDebug=1/.test(location.search);


  function openSidebar() { dictSidebar.classList.add('open'); dictToggleBtn.classList.add('visible'); }
  function closeSidebar() { dictSidebar.classList.remove('open'); }
  function toggleSidebar() { dictSidebar.classList.toggle('open'); }

  closeSidebarBtn.addEventListener('click', closeSidebar);
  dictToggleBtn.addEventListener('click', toggleSidebar);
  headerSpeak.addEventListener('click', () => {
    const w = headerSpeak.dataset.word;
    if (w) speakConlang(w, currentLang, headerSpeak);
  });
  resultContent.addEventListener('click', e => {
    const btn = e.target.closest('.speak-btn');
    if (!btn) return;
    if (btn.dataset.word) speakConlang(btn.dataset.word, btn.dataset.lang, btn);
  });
  quickSpeak.addEventListener('click', () => {
    if (quickSpeak.dataset.word) speakConlang(quickSpeak.dataset.word, currentLang, quickSpeak);
  });
  copyBtn.addEventListener('click', () => {
    const text = quickOutput.dataset.copy || '';
    if (text) navigator.clipboard.writeText(text).then(() => {
      copyBtn.textContent = '✓';
      setTimeout(() => copyBtn.textContent = '📋', 1200);
    });
  });
  clearBtn.addEventListener('click', () => {
    wordInput.value = '';
    quickOutput.innerHTML = '<span style="color:var(--text-tertiary);font-size:1.1rem">Translation appears here</span>';
    quickOutput.dataset.copy = '';
    quickSpeak.disabled = true;
    copyBtn.disabled = true;
    displayResult(null);
    updateGrammarHints();
    wordInput.focus();
  });

  function updateQuickOutput(text, speakText) {
    if (!text) {
      quickOutput.innerHTML = '<span style="color:var(--text-tertiary);font-size:1.1rem">Translation appears here</span>';
      quickOutput.dataset.copy = '';
      quickSpeak.disabled = true;
      copyBtn.disabled = true;
      return;
    }
    quickOutput.innerHTML = text;
    quickOutput.dataset.copy = text.replace(/<[^>]+>/g, '');
    quickSpeak.dataset.word = speakText || text.replace(/<[^>]+>/g, '');
    quickSpeak.disabled = false;
    copyBtn.disabled = false;
  }

  function displayResult(result) {
    const lang = getLang();
    const escapeHtml = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    loader.style.display = 'none';
    if (!result) {
      resultContent.innerHTML =
        '<div class="result-placeholder"><span class="icon">🔍</span>Enter a word or a whole sentence<br>' +
        '<span id="placeholder-lang" style="opacity:.7">' + lang.placeholder + '</span></div>';
      statusLabel.innerHTML = lang.statusReady;
      updateQuickOutput(null);
      dictTitle.textContent = 'Dictionary';
      dictSubtitle.textContent = '';
      headerSpeak.style.display = 'none';
      dictBadge.style.display = 'none';
      dictToggleBtn.classList.remove('visible');
      closeSidebar();
      return;
    }
    if (result.error && result.results.length === 0) {
      dictTitle.textContent = result.english;
      dictSubtitle.textContent = 'No translations found';
      headerSpeak.style.display = 'none';
      openSidebar();
      dictBadge.style.display = 'none';
      resultContent.innerHTML =
        '<div class="no-results"><span class="icon">😕</span>' +
        '<div style="font-size:1.05rem;color:var(--error)">' + escapeHtml(result.error) + '</div></div>';
      statusLabel.innerHTML = '❌ ' + lang.noResults;
      updateQuickOutput(null);
      return;
    }

    const typeLabel = lang.typeLabel;
    let looksInflected = /ing$|ed$/i.test(result.english);
    try {
      const vi = verbFormInfo(result.english);
      if (vi && ['past', 'participle', 'gerund'].includes(vi.kind)) looksInflected = true;
    } catch (e) { }
    // 复数名词不要因为 -ing/-ed 结尾被误排到动词后面
    if (typeof isPluralNoun === 'function' && isPluralNoun(result.english)) looksInflected = false;
    if (!looksInflected && IRREGULAR_PAST.has(result.english.toLowerCase())) looksInflected = true;

    const posOrder = looksInflected ? ['verb', 'noun', 'adj', 'adv'] : ['noun', 'verb', 'adj', 'adv'];
    const cut = lang.cutResult || {};
    var firstConlang = '';
    var grouped = { noun: [], verb: [], adj: [], adv: [], greet: [] };
    for (const r of result.results) {
      if (cut[result.english] && cut[result.english] === r.type) continue;
      if (r && grouped[r.type]) grouped[r.type].push(r);
    }
    if (grouped.greet.length) posOrder.unshift('greet');
    for (const pos of posOrder) {
      if (grouped[pos].length) { firstConlang = grouped[pos][0].conlang; break; }
    }

    var html = '', totalShown = 0;
    for (const pos of posOrder) {
      const items = grouped[pos];
      if (!items.length) continue;
      const sectionLabel = typeLabel[pos] || (pos === 'greet' ? 'Greeting' : pos);
      html += '<div class="dict-section"><div class="dict-section-title">' + sectionLabel + '</div>';
      for (const r of items) {
        totalShown++;
        const ipa = '[' + r.conlang.split('').map(v => lang.ipaMappings[v.toLowerCase()] || '').join('') + ']';
        console.log(ipa)
        const firstOrth = lang.firstOrthography(r.conlang);
        const secondOrth = lang.secondOrthography(r.conlang);
        const alt = (secondOrth && (lang.romanized || secondOrth !== r.conlang) && secondOrth !== firstOrth)
          ? '<span class="alt">' + secondOrth + '</span>' : '';
        html +=
          '<div class="dict-entry-row">' +
          '<div class="dict-entry-main">' +
          '<div class="dict-entry-word">' + firstOrth + alt + '</div>' +
          '<div class="dict-entry-meta">' +
          '<span>IPA ' + ipa + '</span>' +
          (r.sense && r.sense.definition ? '<span>' + escapeHtml(r.sense.definition) + '</span>' : '') +
          (r.plural && r.singular ? '<span>' + result.english + ' → ' + r.singular + '</span>' : '') +
          (r.plural ? '<span>' + (lang.pluralLabel || 'Plural') + '</span>' : '') +
          (r.informal ? '<span>' + lang.informalLabel + '</span>' : '') +
          (r.trail && r.trail.length > 1 ? '<span>' + r.trail.join(' → ') + '</span>' : '') +
          '</div></div>' +
          '<button class="dict-entry-speak speak-btn" data-word="' +
          r.conlang.replace(/"/g, '&quot;') + '" data-lang="' + currentLang +
          '" title="Listen">🔊</button>' +
          '</div>';
      }
      html += '</div>';
    }
    if (totalShown === 0) {
      html = '<div class="no-results"><span class="icon">📭</span>No translations found for "' + result.english + '"</div>';
    }

    dictTitle.textContent = result.english;
    dictSubtitle.textContent = totalShown + ' translation' + (totalShown !== 1 ? 's' : '') +
      ' · ' + lang.wordCountLabel + ' ' +
      lang.firstOrthography(numberToConlang(totalShown, true, lang));
    if (firstConlang) {
      headerSpeak.style.display = 'flex';
      headerSpeak.dataset.word = firstConlang;
    } else {
      headerSpeak.style.display = 'none';
    }

    resultContent.innerHTML = html;
    statusLabel.innerHTML = 'Found ' + totalShown + ' translations · ' +
      lang.foundLabel.replace('$', totalShown.toString());

    if (firstConlang) updateQuickOutput(lang.firstOrthography(firstConlang), firstConlang);

    dictBadge.textContent = totalShown;
    dictBadge.style.display = totalShown > 0 ? 'inline' : 'none';
    openSidebar();
  }

  function sentenceOrthography(text, fn) {
    return text.replace(/[^\s.,!?]+/g, w => keepCase(w, fn(w)));
  }
  function sentenceIPA(text, lang) {
    return '[' +  text.toLowerCase().replace(/[.,!?]/g, '').split(/\s+/).filter(Boolean)
      .map(w => w.split('').map(c => lang.ipaMappings[c] || '').join('')).join(' ') + ']';
  }

  function displaySentence(english, res) {
    const lang = getLang();
    loader.style.display = 'none';
    const o1 = sentenceOrthography(res.text, lang.firstOrthography);
    const o2 = sentenceOrthography(res.text, lang.secondOrthography);
    const speakText = res.text.replace(/[.,!?]/g, '').replace(/"/g, '&quot;');

    var html =
      '<div class="result-entry"><div class="result-word-row">' +
      '<div class="result-word" style="font-size:1.5rem">' +
      o1 + (o2 && /[\p{L}\p{N}]/u.test(o2) && o2 !== o1 ? '<br><i style="font-style:normal;font-size:1rem;color:var(--text-secondary)">' + o2 + '</i>' : '') +
      '</div><button class="speak-btn" data-word="' + speakText + '" data-lang="' + currentLang +
      '" title="Listen">🔊</button></div>' +
      '<div class="result-details"><span>IPA: ' + sentenceIPA(res.text, lang) + '</span></div></div>';
    if (res.notes.length) html +=
      '<div class="sent-notes">' + res.notes.map(n => '<div>⚠️ ' + n + '</div>').join('') + '</div>';

    resultContent.innerHTML = html;
    NS.showSentenceAnalysis(resultContent,res.sentences,word=>sentenceOrthography(word,lang.firstOrthography));
    statusLabel.innerHTML = 'Sentence translated · ' + lang.statusReady;
    updateQuickOutput(o1, speakText);
    dictTitle.textContent = english.length > 40 ? english.slice(0, 40) + '…' : english;
    dictSubtitle.textContent = 'Sentence translation';
    headerSpeak.style.display = 'flex';
    headerSpeak.dataset.word = speakText;
    dictBadge.textContent = '1';
    dictBadge.style.display = 'inline';
    openSidebar();
  }

  async function performSentence(text) {
    var english = text;
    const t = await translate(text, 'en');
    if (t && getDetectedLang() !== 'en') english = t;
    if (LOOKUP_DEBUG) console.log('[lookup] sentence:', text, '→ english:', english);
    const engine = getSentenceEngine(currentLang);
    const langKey = currentLang;
    let res;
    statusLabel.textContent = 'Grammar Tree · Parsing…';
    try {
      res = await engine.translateWithGrammarTree(english);
    } catch (err) {
      loader.style.display = 'none';
      statusLabel.textContent = 'Grammar Tree · 翻译失败';
      resultContent.textContent = (err.stage === 'generation' ? '语法树已解析，生成译文时出错。' :
        '在线解析失败。') + ' ' + err.message;
      if (err.tokens) {
        const raw = document.createElement('textarea');
        raw.readOnly = true;
        raw.style.width = '100%';
        raw.value = JSON.stringify(err.tokens,null,2);
        resultContent.append(document.createElement('br'),err.sentence,raw);
      }
      updateQuickOutput(null);
      openSidebar();
      return;
    }
    if (langKey !== currentLang) return;
    displaySentence(english, res);
    const trees = res.sentences?.filter(s => s.tokens) || [];
    if (trees.length) {
      statusLabel.textContent = 'Translation Complete';
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = 'English source · JSON';
      details.className = 'source-dependencies';
      const raw = document.createElement('textarea');
      raw.readOnly = true;
      raw.style.width = '100%';
      raw.setAttribute('aria-label','Grammar Tree JSON');
      raw.value = JSON.stringify(trees.length === 1 ? trees[0].tokens : trees.map(s=>s.tokens),null,2);
      details.append(summary, raw);
      resultContent.append(details);
    }
  }

  var isLookingUp = false;
  var lookupTimeoutId = null;
  var pendingLookup = false;

  async function performLookup() {
    if (isLookingUp) {
      // 不要静默丢掉新查询：当前请求结束后再按输入框里的最新内容查一次。
      pendingLookup = true;
      return;
    }
    const word = wordInput.value.trim();
    if (!word) { displayResult(null); return; }
    isLookingUp = true;
    loader.style.display = 'block';
    resultContent.textContent = '🔍 Searching for "' + word + '"...';
    statusLabel.innerHTML = '⏳ Looking up...';

    lookupTimeoutId = setTimeout(() => {
      if (isLookingUp) {
        statusLabel.textContent = 'Still translating…';
      }
    }, 45000);

    try {
      if (/\s/.test(word) || /[.!?,]/.test(word)) { await performSentence(word); return; }

      const isNonSpacedScript = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uac00-\ud7af\u0e00-\u0e7f\u0600-\u06ff]/.test(word);
      if (isNonSpacedScript) {
        const en = await translate(word, 'en');
        const enText = (en || '').trim();
        const enWords = enText.split(/\s+/).filter(Boolean);
        if (enWords.length > 1 || /[.!?,]/.test(enText) || word.length >= 2) {
          await performSentence(word);
          return;
        }
      }

      if (!isNaN(parseInt(word)) && String(parseInt(word)) === word) {
        const lang = getLang();
        if (parseInt(word) > 9999) { displayResult(null); return; }
        displayResult({
          english: word, error: null,
          results: [
            { english: word, conlang: numberToConlang(parseInt(word), true, lang), type: 'noun', isProper: false },
            { english: word, conlang: numberToConlang(parseInt(word), false, lang), type: 'noun', isProper: false, informal: true }
          ]
        });
        return;
      }

      let translatedWord = (await translate(word, 'en'))?.toLowerCase() || word;
      // Google 的 en→en 词典结果偶尔会把复数归成单数；英文复数保留原词，
      // 否则 buildWord 看不到 Plural 输入。
      if (getDetectedLang() === 'en' && typeof isPluralNoun === 'function' && isPluralNoun(word)) {
        translatedWord = word.toLowerCase();
      }
      if (LOOKUP_DEBUG) console.log('[lookup] word:', word, '→ english:', translatedWord, '| detected:', getDetectedLang());
      // 单个英文单词永远按词典查，不要因为 en→en 偶尔返回短语就走去句子引擎，
      // 否则 games 可能被整词当成句子处理。
      const singleEnglishWord = getDetectedLang() === 'en' && /^[a-z][a-z'’-]*$/i.test(word);
      if (singleEnglishWord && /[\s.!?,]/.test(translatedWord)) translatedWord = word.toLowerCase();
      if (!singleEnglishWord && (/\s/.test(translatedWord) || /[.!?,]/.test(translatedWord))) { await performSentence(word); return; }

      const lang = getLang();
      const lookUp = lang.preDefinedWords.find(v => v[translatedWord]);
      if (lookUp) {
        const val = lookUp[translatedWord];
        const isGreeting = !!(lang.grammar && lang.grammar.greet &&
          lang.grammar.greet[translatedWord]);
        displayResult({
          english: translatedWord, error: null,
          results: [{
            english: translatedWord,
            conlang: val.charAt(0).toUpperCase() + val.slice(1),
            type: isGreeting ? 'greet' : (val.endsWith(lang.phonology.suffix[0].suffix) ? "verb" : "noun"),
            isProper: false
          }]
        });
        return;
      }
      const result = await lookupWord(translatedWord, lang);
      displayResult(result);
    } catch (e) {
      console.error(e);
      displayResult({ english: word, error: e.message || 'Lookup failed', results: [] });
    } finally {
      clearTimeout(lookupTimeoutId);
      lookupTimeoutId = null;
      isLookingUp = false;
      if (pendingLookup) {
        pendingLookup = false;
        setTimeout(performLookup, 0);
      }
    }
  }

  function setLanguage(lang) {
    currentLang = lang;
    NS.state.currentLang = lang;
    if (langSelect) langSelect.value = lang;
    suhavianManualLink.style.display = lang === 'suhavian' ? 'inline-flex' : 'none';
    tinvingManualLink.style.display = lang === 'tinving' ? 'inline-flex' : 'none';

    const data = getLang();
    brandSub.textContent = data.shortName;
    const orderLabel = (data.grammar && data.grammar.defaultOrder) || 'SOV';
    const modLabel = (data.grammar && data.grammar.modifierPosition) || 'after';
    const adpLabel = (data.grammar && data.grammar.adpositionPosition) || 'after';
    outputLabel.textContent = data.shortName;
    placeholderLang.textContent = data.placeholder;
    resultContent.innerHTML =
      '<div class="result-placeholder"><span class="icon">🔍</span>Enter a word or a whole sentence<br>' +
      '<span style="opacity:.7">' + data.placeholder + '</span></div>';
    updateQuickOutput(null);
    dictBadge.style.display = 'none';
    dictToggleBtn.classList.remove('visible');
    closeSidebar();
    wordInput.focus();
  }

  searchBtn.addEventListener('click', performLookup);
  wordInput.addEventListener('input', updateGrammarHints);
  wordInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); performLookup(); }
  });
  if (langSelect) {
    langSelect.addEventListener('change', e => setLanguage(e.target.value));
  }

  // =======================
  // 语系树弹窗交互（ECharts 渲染）
  // =======================
  const treeBtn = $('tree-btn');
  const treeModal = $('tree-modal');
  const closeTree = $('close-tree');
  const treeChartsEl = $('tree-charts');
  let treeGroup = null;
  let treeLoading = false;

  if (treeBtn && treeModal) {
    const openTree = async () => {
      treeModal.classList.add('open');
      // 等 modal 显示后再初始化/调整尺寸，避免 ECharts 拿到 0 宽高
      await new Promise(resolve => requestAnimationFrame(resolve));
      if (treeGroup) {
        treeGroup.resize();
        return;
      }
      if (treeLoading || !treeChartsEl || typeof NS.initFamilyTrees !== 'function') return;
      treeLoading = true;
      treeGroup = await NS.initFamilyTrees(treeChartsEl, langKey => {
        setLanguage(langKey);
        treeModal.classList.remove('open');
      });
      treeLoading = false;
    };

    treeBtn.addEventListener('click', openTree);
    closeTree.addEventListener('click', () => treeModal.classList.remove('open'));
    treeModal.addEventListener('click', (e) => {
      if (e.target === treeModal) treeModal.classList.remove('open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') treeModal.classList.remove('open');
    });
  }


  setLanguage('suhavian');
  console.log('📖 Conlang Dictionary loaded (build 20261104-50)');
})(window.Conlang = window.Conlang || {});
