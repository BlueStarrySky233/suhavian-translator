(function (NS) {
  const L = NS.languages = NS.languages || {};
  L.bukshta = {
    name: 'Bukshta | Bukshtalu',
    baseLang: "cs",
    title: 'Bukshta Dictionary<br>Nikslof',
    statusReady: 'Ready · Avenorirex',
    searchLabel: 'Dathlek',
    noResults: 'No translations found | Ňězatex Ladyrek Zenonalek',
    foundLabel: 'Zenonalek $',
    translationLabel: 'translation | Larek',
    wordCountLabel: 'Vaslo',
    shortName: 'Bukshta',

    ipaMappings: {
      "a": "a", "á": "aː", "ä": "æ", "ą": "ɔ̃", "b": "b", "c": "t͡s", "ć": "t͡ɕ", "č": "t͡ʃ", "d": "d", "ď": "ɟ",
      "e": "e", "é": "eː", "ę": "ɛ̃", "ě": "ɛ", "f": "f", "g": "ɡ", "h": "ɦ", "i": "ɪ", "í": "iː",
      "j": "j", "k": "k", "l": "l", "ł": "w", "m": "m", "n": "n", "ń": "ɲ", "ň": "ɲ", "o": "o", "ó": "oː",
      "p": "p", "q": "kv", "r": "r", "ř": "r̝", "s": "s", "ś": "ɕ", "š": "ʃ", "t": "t", "ť": "c",
      "u": "u", "ú": "uː", "ů": "uː", "ü": "y", "v": "v", "w": "v", "x": "ks", "y": "ɪ", "ý": "iː", "z": "z",
      "ź": "ʑ", "ż": "ʐ", "ž": "ʒ", "ô": "wo", "ë": "ə", "-": " "
    },

    firstOrthography: function (w) {
      var x = w.toLowerCase();
      return x.charAt(0).toUpperCase() + x.substring(1);
    },

    secondOrthography: function (w) {
      var x = w.toLowerCase();
      x = x.replace(/á/g, 'а́').replace(/é/g, 'е́').replace(/í/g, 'і́').replace(/ó/g, 'о́')
        .replace(/ú/g, 'у́').replace(/ý/g, 'и́')
        .replace(/ě/g, 'є').replace(/ř/g, 'рь').replace(/ů/g, 'ў')
        .replace(/č/g, 'ч').replace(/š/g, 'ш').replace(/ž/g, 'ж').replace(/ë/g, 'ъ')
        .replace(/ą/g, 'ѫ').replace(/ę/g, 'ѧ').replace(/ł/g, 'ў').replace(/ń/g, 'нь')
        .replace(/ś/g, 'сь').replace(/ź/g, 'зь').replace(/ż/g, 'ж').replace(/ć/g, 'ч')
        .replace(/ď/g, 'дь').replace(/ť/g, 'ть').replace(/ň/g, 'нь')
        .replace(/a/g, 'а').replace(/b/g, 'б').replace(/c/g, 'ц').replace(/d/g, 'д')
        .replace(/e/g, 'е').replace(/f/g, 'ф').replace(/g/g, 'ґ').replace(/h/g, 'г')
        .replace(/i/g, 'і').replace(/j/g, 'й').replace(/k/g, 'к').replace(/l/g, 'л')
        .replace(/m/g, 'м').replace(/n/g, 'н').replace(/o/g, 'о').replace(/p/g, 'п')
        .replace(/q/g, 'кв').replace(/r/g, 'р').replace(/s/g, 'с').replace(/t/g, 'т')
        .replace(/u/g, 'у').replace(/ü/g, 'ү').replace(/v/g, 'в').replace(/w/g, 'в').replace(/x/g, 'кс').replace(/y/g, 'и')
        .replace(/z/g, 'з').replace(/ä/g, 'ѣ').replace(/ô/g, 'во');
      return x.charAt(0).toUpperCase() + x.substring(1);
    },

    preDefinedWords: [{ of: "xan" }],

    // 【同源改造】数字系统与克罗瓦尔语呈现清晰的血缘映射
    numbers: {
      0: 'kel', 1: 'ves', 2: 'tor', 3: 'kam', 4: 'dze', 5: 'lok',
      6: 'suv', 7: 'xem', 8: 'kol', 9: 'vex', 10: 'tok',
      20: 'tork', 30: 'kamk', 40: 'dzek', 50: 'lokk',
      60: 'suvk', 70: 'xemk', 80: 'kolk', 90: 'vexk',
      100: 'kont', 1000: 'tokx'
    },
    teens: {
      11: 'vesak', 12: 'torak', 13: 'kamak', 14: 'dzeka', 15: 'lokak',
      16: 'suvak', 17: 'xemak', 18: 'kolak', 19: 'vexak'
    },

    phonology: {
      consonantsForDegemination: 'bcčćdďfghjklłmnńňpqrřsśštťvwxyzźżž',
      simpleReplacements: [
        { find: 'cz', replaceWith: 'č' }, { find: 'sz', replaceWith: 'š' }, { find: 'rz', replaceWith: 'ř' },
        { find: 'w', replaceWith: 'v' }, { find: 'ie', replaceWith: 'ě' }, { find: 'je', replaceWith: 'ě' },
        { find: 'ou', replaceWith: 'ů' }, { find: 'uo', replaceWith: 'ů' }
      ],
      properNameReplacements: [
        { find: 'sh', replaceWith: 'š' }, { find: 'ch', replaceWith: 'č' },
        { find: 'th', replaceWith: 't' }, { find: 'w', replaceWith: 'v' },
        { find: 'x', replaceWith: 'ks' }, { find: 'c', replaceWith: 'k' }, { find: 'y', replaceWith: 'i' }
      ],
      contextualRules: [
        { pattern: /d([ěe])/g, replaceWith: 'ď$1' }, { pattern: /t([ěe])/g, replaceWith: 'ť$1' },
        { pattern: /n([ěe])/g, replaceWith: 'ň$1' }, { pattern: /([aeiouyáéíóúůý])v/g, replaceWith: '$1v' },
        { pattern: /([čřšžďťň])e/g, replaceWith: '$1ě' }
      ],
      syncope: { minWordLength: 5, vowelsToDrop: 'eěi', consonantSet: 'bčdďfgklmnňprřšťvzž' },
      finalDevoicing: [
        { find: 'b', replaceWith: 'p' }, { find: 'd', replaceWith: 't' }, { find: 'g', replaceWith: 'k' }, 
        { find: 'v', replaceWith: 'f' }, { find: 'z', replaceWith: 's' }, { find: 'ž', replaceWith: 'š' }, { find: 'h', replaceWith: 'ch' }
      ],
      finalLimitations: [
        { pattern: /ch/g, replaceWith: 'ceh' }
      ],
      suffix: [{ type: 'verb', suffix: 'k' }, { type: 'adj', suffix: 'ex' }],
      allowedAlphabet: 'aáäąbcčćdďeéěęfghijklłmnńňoópqrřsśštťuúůüvwxyzźżžë'
    },

    typeLabel: { 'noun': 'Noun | Ňějmenopodstat', 'verb': 'Verb | Esoslof', 'adj': 'Adjective | Ejmenoridan', 'adv': 'Adverb | Ovcerisl' },
    informalLabel: "Informal | Maniňěforex",
    meaningLabel: "Navys",

    grammar: {
      conj: { and: 'u', or: 'vai', but: 'tek', because: 'kem', so: 'kai', if: 'xep' },

      prep: { to: 'kü', into: 've', towards: 'kü', from: 'xe', for: 'ko', in: 've', inside: 've', at: 'ka', on: 'ka', with: 'vo', of: 'xe' },
      otherPrep: ['pek', 'ko', 'tex', 'mex', 'zev', 'kel', 'bex', 'tem', 'xel'],

      wh: { what: 'tam', who: 'kui', whose: 'kua', why: 'zek', how: 'kar', which: 'lan' },
      whObj: { what: 'tam', who: 'kui', which: 'lan' },

      time: { yesterday: 'vex', before: 'tex', ago: 'tex', earlier: 'tex', previously: 'tex', now: 'tex', later: 'kor', soon: 'kox' },
      adv: { very: 'mek', also: 'tep', too: 'top' },
      greet: { hello: 'Kev', hi: 'Kev', goodbye: 'Xol', bye: 'Xol' },

      pron: { i: 'ke', me: 'ke', we: 'kem', us: 'kem', you: 'tü', he: 've', him: 've', she: 'le', her: 'le', it: 'xe', this: 'xe', that: 'xe', these: 'xem', those: 'xet', they: 'kon', them: 'kon', mine: 'keta', ours: 'kemta', yours: 'tüta', hers: 'leta', theirs: 'konta', his: 'veta', its: 'xeta' },
      poss: { my: 'keta', our: 'kemta', your: 'tüta', his: 'veta', her: 'leta', its: 'xeta', their: 'konta' },

      numw: { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 },

      modalMap: { can: 'kem', could: 'keme', must: 'terx', should: 'lek', may: 'xem', might: 'xeme' },
      auxVerbs: { want: 'tev', need: 'ker', wouldLike: 'tev' },

      numSuffix: { thousand: 'tokx', hundred: 'kont', hundredOne: 'kont' },
      suffixes: { past: 'ok', future: 'ux', progressive: 'es', perfect: 'om', passive: 'en', gerund: 'el' },

      copula: 've', have: 'me', exist: 'xev',

      relative: { subj: 'kot', obj: 'kotog', oblique: 'kotom', poss: 'kotog' },

      imperativePrefix: '', politeSuffix: 'kol', negationWord: 'xe', than: 'kem',
      possessSuffix: 'ek', defaultOrder: 'SVO',
      modifierPosition: 'before',
      adpositionPosition: 'before',
      advSuffix: 'ek', demonymSuffix: 'xul',

      pluralize: function (word) {
        if (!word) return word;
        let w = word.toLowerCase();
        if (w.endsWith('k')) return w.slice(0, -1) + 'ki';
        if (w.endsWith('g')) return w.slice(0, -1) + 'gi';
        if (w.endsWith('h')) return w.slice(0, -1) + 'xi';
        if (w.endsWith('q')) return w.slice(0, -1) + 'ki';
        if (/[xrl]$/.test(w)) return w + 'e';
        if (w.endsWith('a')) return w.slice(0, -1) + 'u';
        if (/[bdmnptvz]$/.test(w)) return w + 'i';
        return w + 'e';
      }
    },

    tts: {
      voice: 'cs-CZ-AntoninNeural', voicePrefix: 'cs-CZ', rate: 0.7,
      spell: function (word) {
        if (!word) return '';
        var w = word.toLowerCase();
        return w.replace(/ř/g, 'rzz').replace(/ě/g, 'je').replace(/ů/g, 'ou')
          .replace(/ý/g, 'í').replace(/q/g, 'kv').replace(/x/g, 'ks')
          .replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ä/g, 'a').replace(/ë/g, 'e')
          .replace(/ą/g, 'a').replace(/ę/g, 'e').replace(/ł/g, 'l').replace(/ń/g, 'n')
          .replace(/ś/g, 's').replace(/ź/g, 'z').replace(/ż/g, 'z').replace(/ć/g, 'c');
      }
    }
  };

  NS.polonizeLanguage(L.bukshta, {
    a: 'ą', e: 'ę', o: 'ó', l: 'ł', n: 'ń', s: 'ś',
    x: 'ch', v: 'w', 'ë': 'ę', 'ô': 'ó'
  });
})(window.Conlang = window.Conlang || {});