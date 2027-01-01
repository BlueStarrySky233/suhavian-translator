(function (NS) {
  NS.state = { currentLang: 'suhavian' };

  // 统一把 grammar 里的连词、代词、介词等注入到 preDefinedWords
  // 确保单字查询（如 and, you, to）与句子引擎的结果完全一致
  Object.keys(NS.languages).forEach(k => {
    const lang = NS.languages[k];
    const pd = lang.preDefinedWords[0];
    const G = lang.grammar;
    if (!G || !pd) return;

    // 汇总所有的语法词
    const extra = Object.assign(
      { not: G.negationWord, please: G.politeSuffix, than: G.than },
      G.conj, G.prep, G.wh, G.time, G.adv, G.pron, G.greet
    );

    // 注入到 preDefinedWords
    Object.keys(extra).forEach(grammarKey => {
      if (extra[grammarKey] != null && !(grammarKey in pd)) {
        pd[grammarKey] = extra[grammarKey];
      }
    });
  });

  NS.getLangData = () =>
    NS.languages[NS.state.currentLang] || NS.languages.suhavian;

  NS.getLangDataByKey = k =>
    NS.languages[k] || NS.languages.suhavian;

})(window.Conlang = window.Conlang || {});