(function (NS) {
  const L = NS.languages = NS.languages || {};
  L.viskran = {
    name: 'Viskran | Viskránština',
    baseLang: "sk", // 斯洛伐克语基底
    title: 'Viskran Dictionary<br>Viskránština Nikslof',
    statusReady: 'Ready · Pripravený',
    searchLabel: 'Search',
    noResults: 'No translations found | Nenájdené Preklady',
    foundLabel: 'Nájdené $ Preklady',
    translationLabel: 'translation | preklad',
    wordCountLabel: 'Slová',
    shortName: 'Viskran',

    ipaMappings: {
      "a": "a", "á": "aː", "ä": "æ", "b": "b", "c": "t͡s", "č": "t͡ʃ", "d": "d", "ď": "ɟ",
      "e": "e", "é": "eː", "f": "f", "g": "ɡ", "h": "ɦ", "i": "ɪ", "í": "iː",
      "j": "j", "k": "k", "l": "l", "ľ": "ʎ", "m": "m", "n": "n", "ň": "ɲ", "o": "o", "ó": "oː", "ô": "wo",
      "p": "p", "q": "kv", "r": "r", "ŕ": "rː", "s": "s", "š": "ʃ", "t": "t", "ť": "c",
      "u": "u", "ú": "uː", "v": "v", "x": "ks", "y": "ɪ", "ý": "iː", "z": "z", "ž": "ʒ", "-": " "
    },

    firstOrthography: function (w) {
      var x = w.toLowerCase();
      return x.charAt(0).toUpperCase() + x.substring(1);
    },

    secondOrthography: function (w) {
      var x = w.toLowerCase();
      x = x.replace(/á/g, 'а́').replace(/é/g, 'е́').replace(/í/g, 'і́').replace(/ó/g, 'о́')
        .replace(/ú/g, 'у́').replace(/ý/g, 'и́').replace(/ŕ/g, 'р́')
        .replace(/č/g, 'ч').replace(/š/g, 'ш').replace(/ž/g, 'ж')
        .replace(/ď/g, 'дь').replace(/ť/g, 'ть').replace(/ň/g, 'нь').replace(/ľ/g, 'ль')
        .replace(/a/g, 'а').replace(/b/g, 'б').replace(/c/g, 'ц').replace(/d/g, 'д')
        .replace(/e/g, 'е').replace(/f/g, 'ф').replace(/g/g, 'ґ').replace(/h/g, 'г')
        .replace(/i/g, 'і').replace(/j/g, 'й').replace(/k/g, 'к').replace(/l/g, 'л')
        .replace(/m/g, 'м').replace(/n/g, 'н').replace(/o/g, 'о').replace(/p/g, 'п')
        .replace(/q/g, 'кв').replace(/r/g, 'р').replace(/s/g, 'с').replace(/t/g, 'т')
        .replace(/u/g, 'у').replace(/v/g, 'в').replace(/x/g, 'кс').replace(/y/g, 'и')
        .replace(/z/g, 'з').replace(/ä/g, 'ѣ').replace(/ô/g, 'уо');
      return x.charAt(0).toUpperCase() + x.substring(1);
    },

    preDefinedWords: [{ of: "zo" }],

    // 高度斯洛伐克化的数字（有 ä, ô, štyri）
    numbers: {
      0: 'nula', 1: 'jeden', 2: 'dva', 3: 'tri', 4: 'štyri', 5: 'päť', 
      6: 'šesť', 7: 'sedem', 8: 'osem', 9: 'deväť', 10: 'desať',
      20: 'dvadsať', 30: 'tridsať', 40: 'štyridsať', 50: 'päťdesiat', 
      60: 'šesťdesiat', 70: 'sedemdesiat', 80: 'osemdesiat', 90: 'deväťdesiat',
      100: 'sto', 1000: 'tisíc'
    },
    teens: { 
      11: 'jedenásť', 12: 'dvanásť', 13: 'trinásť', 14: 'štrnásť', 15: 'pätnásť', 
      16: 'šestnásť', 17: 'sedemnásť', 18: 'osemnásť', 19: 'devätnásť' 
    },

    phonology: {
      consonantsForDegemination: 'bčdďfgklľmnňpšťvzžx',
      simpleReplacements: [
        // 移除捷克式的 ie->ě, ou->ů，改为斯洛伐克规则
        { find: 'cz', replaceWith: 'č' }, { find: 'sz', replaceWith: 'š' },
        { find: 'w', replaceWith: 'v' }, { find: 'rz', replaceWith: 'rž' },
        { find: 'ch', replaceWith: 'h' }
      ],
      properNameReplacements: [
        { find: 'sh', replaceWith: 'š' }, { find: 'ch', replaceWith: 'č' },
        { find: 'th', replaceWith: 't' }, { find: 'w', replaceWith: 'v' },
        { find: 'x', replaceWith: 'ks' }, { find: 'c', replaceWith: 'k' }, { find: 'y', replaceWith: 'i' }
      ],
      contextualRules: [
        // 斯洛伐克式的腭化：d, t, n + e 变成 ď, ť, ň
        { pattern: /d([e])/g, replaceWith: 'ď$1' }, { pattern: /t([e])/g, replaceWith: 'ť$1' },
        { pattern: /n([e])/g, replaceWith: 'ň$1' }, { pattern: /l([e])/g, replaceWith: 'ľ$1' }
      ],
      syncope: { minWordLength: 5, vowelsToDrop: 'ei', consonantSet: 'bčdďfgklľmnňpšťvzž' },
      finalDevoicing: [
        { find: 'b', replaceWith: 'p' }, { find: 'd', replaceWith: 't' }, { find: 'g', replaceWith: 'k' }, 
        { find: 'v', replaceWith: 'f' }, { find: 'z', replaceWith: 's' }, { find: 'ž', replaceWith: 'š' }, { find: 'h', replaceWith: 'ch' }
      ],
      suffix: [{ type: 'verb', suffix: 'ť' }, { type: 'adj', suffix: 'ový' }],
      // 纯正的斯洛伐克字母表（加入ľ, ŕ, ô，剔除ě, ů）
      allowedAlphabet: 'aáäbcčdďeéfghiíjklľmnňoóôpqrŕsštťuúvwxyýzž'
    },

    typeLabel: { 'noun': 'Noun | Podstatné', 'verb': 'Verb | Sloveso', 'adj': 'Adjective | Prídavné', 'adv': 'Adverb | Príslovka' },
    informalLabel: "Informal | Neformálny",
    meaningLabel: "význam",

    grammar: {
      conj: { and: 'a', or: 'alebo', but: 'ale', because: 'pretože', so: 'tak', if: 'ak' },
      prep: { to: 'do', into: 'vo', towards: 'k', from: 'zo', for: 'pre', in: 'vo', inside: 'vo', at: 'na', on: 'na', with: 'so', of: 'zo' },
      otherPrep: ['cez', 'po', 'nad', 'pod', 'pred', 'za', 'medzi', 'okolo', 'bez', 'proti'],
      
      wh: { what: 'čo', who: 'Kto', whose: 'čí', why: 'prečo', how: 'ako', which: 'ktorý' },
      whObj: { what: 'čo', who: 'koho', which: 'ktorý' },
      
      time: { yesterday: 'včera', before: 'predtým', ago: 'predtým', earlier: 'skôr', previously: 'predtým', now: 'teraz', later: 'neskôr', soon: 'čoskoro' },
      adv: { very: 'veľmi', also: 'tiež', too: 'taky' },
      greet: { hello: 'Ahoj', hi: 'Ahoj', goodbye: 'Zbohom', bye: 'Čau' },
      
      pron: { 
        i: 'Ja', me: 'Mňa', we: 'My', us: 'Nás', you: 'Ty', he: 'On', him: 'Jeho', 
        she: 'Ona', her: 'Jej', it: 'Ono', this: 'To', that: 'To', these: 'Tieto', 
        those: 'Tamten', they: 'Oni', them: 'Ich', mine: 'Môj', ours: 'Náš', yours: 'Tvoj', 
        hers: 'Jej', theirs: 'Ich', his: 'Jeho', its: 'Jeho' 
      },
      poss: { my: 'Môj', our: 'Náš', your: 'Tvoj', his: 'Jeho', her: 'Jej', its: 'Jeho', their: 'Ich' },
      
      numw: { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 },
      
      modalMap: { can: 'môžem', could: 'mohol', must: 'musí', should: 'mal by', may: 'smie', might: 'mohol by' },
      auxVerbs: { want: 'chcieť', need: 'potrebovať', wouldLike: 'chcieť' },
      
      numSuffix: { thousand: 'tisíc', hundred: 'sto', hundredOne: 'sto' },
      suffixes: { past: 'l', future: 'bude', progressive: 'práve', perfect: 'už', passive: 'n', gerund: 'nie' },
      
      copula: 'je', have: 'má', exist: 'existuje',
      
      relative: { subj: 'ktorý', obj: 'ktorého', oblique: 'ktorom', poss: 'ktorého' },
      
      imperativePrefix: '', politeSuffix: 'prosím', negationWord: 'nie', than: 'ako',
      possessSuffix: 'ov', defaultOrder: 'SVO',
      modifierPosition: 'before', 
      adpositionPosition: 'before', 
      advSuffix: 'ne', demonymSuffix: 'ský',

      pluralize: function (word) {
        if (!word) return word;
        let w = word.toLowerCase();
        if (w.endsWith('k')) return w.slice(0, -1) + 'ci';
        if (w.endsWith('g')) return w.slice(0, -1) + 'zi';
        if (w.endsWith('h')) return w.slice(0, -1) + 'zi';
        if (w.endsWith('c')) return w.slice(0, -1) + 'ce';
        if (/[čšžďťňľ]$/.test(w)) return w + 'e';
        if (w.endsWith('a')) return w.slice(0, -1) + 'y';
        if (/[bdflmnprstvz]$/.test(w)) return w + 'y';
        return w + 'e';
      }
    },

    tts: {
      voice: 'sk-SK-LukasNeural', voicePrefix: 'sk-SK', rate: 0.7,
      spell: function (word) {
        if (!word) return '';
        var w = word.toLowerCase();
        // TTS 适配：让语音引擎正确发音
        return w.replace(/ô/g, 'uo')
          .replace(/ľ/g, 'l')
          .replace(/ŕ/g, 'r')
          .replace(/ä/g, 'a')
          .replace(/q/g, 'kv').replace(/x/g, 'ks');
      }
    }
  };
})(window.Conlang = window.Conlang || {});