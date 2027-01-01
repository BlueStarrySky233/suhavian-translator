(function (NS) {
  NS.editDistance = function (s1, s2) {
    s1 = s1.toLowerCase(); s2 = s2.toLowerCase();
    var costs = [];
    for (var i = 0; i <= s1.length; i++) {
      var last = i;
      for (var j = 0; j <= s2.length; j++) {
        if (i === 0) costs[j] = j;
        else if (j > 0) {
          var newVal = costs[j - 1];
          if (s1.charAt(i - 1) !== s2.charAt(j - 1))
            newVal = Math.min(Math.min(newVal, last), costs[j]) + 1;
          costs[j - 1] = last;
          last = newVal;
        }
      }
      if (i > 0) costs[s2.length] = last;
    }
    return costs[s2.length];
  };

  NS.similarity = function (s1, s2) {
    var longer = s1, shorter = s2;
    if (s1.length < s2.length) { longer = s2; shorter = s1; }
    var len = longer.length;
    if (len === 0) return 1;
    return (len - NS.editDistance(longer, shorter)) / len;
  };

  NS.countSyllables = function (word) {
    const vowels = 'aeiouäöüëıī';
    var c = 0, prev = false;
    for (const ch of word) {
      var isV = vowels.includes(ch);
      if (isV && !prev) c++;
      prev = isV;
    }
    return c;
  };

  NS.scramble = function (word) {
    if (word.length <= 3) return word;
    const mid = Math.ceil(word.length / 2);
    return word.slice(mid) + word.slice(0, mid);
  };

  NS.removeFinalConsonant = function (word) {
    const vowels = ['a','e','i','o','u','ä','ö','ü','ë','ı'];
    if (!vowels.includes(word[word.length - 1])) return word.slice(0, -1);
    return word;
  };

  NS.keepCase = function (orig, out) {
    return orig.charAt(0) === orig.charAt(0).toLowerCase()
      ? out.charAt(0).toLowerCase() + out.slice(1)
      : out;
  };

  // Apply a Polish-style orthography to the explicitly defined Krovalic words.
  // Digraphs are protected so cz/sz/rz/dz do not become ć/ś/ź/... fragments.
  NS.polonizeLanguage = function (lang, map) {
    if (!lang || !map) return lang;

    function convert(text) {
      if (typeof text !== 'string') return text;
      const saved = [];
      let out = text.replace(/cz|sz|rz|dz|dź|dż/g, function (m) {
        saved.push(m);
        return '\uE000' + (saved.length - 1) + '\uE001';
      });
      Object.keys(map).forEach(function (from) {
        out = out.split(from).join(map[from]);
      });
      out = out.replace(/\uE000(\d+)\uE001/g, function (_, i) {
        return saved[Number(i)];
      });
      return out;
    }

    const skip = new Set([
      'defaultOrder', 'modifierPosition', 'adpositionPosition',
      'imperativePrefix'
    ]);

    function walk(value, key) {
      if (typeof value === 'string') return skip.has(key) ? value : convert(value);
      if (Array.isArray(value)) return value.map(function (v) { return walk(v, key); });
      if (value && typeof value === 'object') {
        const copy = {};
        Object.keys(value).forEach(function (k) {
          const v = value[k];
          if (typeof v === 'function') copy[k] = v;
          else copy[k] = walk(v, k);
        });
        return copy;
      }
      return value;
    }

    lang.numbers = walk(lang.numbers, 'numbers');
    lang.teens = walk(lang.teens, 'teens');
    lang.preDefinedWords = walk(lang.preDefinedWords, 'preDefinedWords');
    lang.grammar = walk(lang.grammar, 'grammar');
    return lang;
  };
})(window.Conlang = window.Conlang || {});