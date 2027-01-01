(function (NS) {
  const L = NS.languages = NS.languages || {};
  L.viskran = {
    name: 'Viskran | Viskrônu',
    baseLang: "sk",
    title: 'Viskran Dictionary<br>Nikslof',
    statusReady: 'Ready · Avenypriprôx',
    searchLabel: 'Dathlak',
    noResults: 'No translations found | Ňeziaôx Ladyprek Eňenajtk',
    foundLabel: 'Eňenajtk $',
    translationLabel: 'translation | Laprek',
    wordCountLabel: 'Vaslo',
    shortName: 'Viskran',

    ipaMappings: {
      "a": "a", "á": "aː", "ä": "æ", "ą": "ɔ̃", "b": "b", "c": "t͡s", "ć": "t͡ɕ", "č": "t͡ʃ", "d": "d", "ď": "ɟ",
      "e": "e", "é": "eː", "ę": "ɛ̃", "f": "f", "g": "ɡ", "h": "ɦ", "i": "ɪ", "í": "iː",
      "j": "j", "k": "k", "l": "l", "ł": "w", "ľ": "ʎ", "m": "m", "n": "n", "ń": "ɲ", "ň": "ɲ", "o": "o", "ó": "oː", "ô": "wo",
      "p": "p", "q": "kv", "r": "r", "ŕ": "rː", "s": "s", "ś": "ɕ", "š": "ʃ", "t": "t", "ť": "c",
      "u": "u", "ú": "uː", "ü": "y", "v": "v", "w": "v", "x": "ks", "y": "ɪ", "ý": "iː", "z": "z",
      "ź": "ʑ", "ż": "ʐ", "ž": "ʒ", "-": " "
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
        .replace(/ą/g, 'ѫ').replace(/ę/g, 'ѧ').replace(/ł/g, 'ў').replace(/ń/g, 'нь')
        .replace(/ś/g, 'сь').replace(/ź/g, 'зь').replace(/ż/g, 'ж').replace(/ć/g, 'ч')
        .replace(/a/g, 'а').replace(/b/g, 'б').replace(/c/g, 'ц').replace(/d/g, 'д')
        .replace(/e/g, 'е').replace(/f/g, 'ф').replace(/g/g, 'ґ').replace(/h/g, 'г')
        .replace(/i/g, 'і').replace(/j/g, 'й').replace(/k/g, 'к').replace(/l/g, 'л')
        .replace(/m/g, 'м').replace(/n/g, 'н').replace(/o/g, 'о').replace(/p/g, 'п')
        .replace(/q/g, 'кв').replace(/r/g, 'р').replace(/s/g, 'с').replace(/t/g, 'т')
        .replace(/u/g, 'у').replace(/ü/g, 'ү').replace(/v/g, 'в').replace(/w/g, 'в').replace(/x/g, 'кс').replace(/y/g, 'и')
        .replace(/z/g, 'з').replace(/ä/g, 'ѣ').replace(/ô/g, 'уо');
      return x.charAt(0).toUpperCase() + x.substring(1);
    },

    preDefinedWords: [{ of: "sô" }],

    // 高度斯洛伐克化的数字（有 ä, ô, štyri）
    numbers: {
      0: 'kôl', 1: 'vôs', 2: 'tor', 3: 'kam', 4: 'dzô', 5: 'lok',
      6: 'suv', 7: 'xôm', 8: 'kol', 9: 'vôx', 10: 'tok',
      20: 'tork', 30: 'kamk', 40: 'dzôk', 50: 'lokk',
      60: 'suvk', 70: 'xômk', 80: 'kolk', 90: 'vôxk',
      100: 'kônt', 1000: 'tôx'
    },
    teens: {
      11: 'vôsak', 12: 'torak', 13: 'kamak', 14: 'dzôka', 15: 'lokak',
      16: 'suvak', 17: 'xômak', 18: 'kolak', 19: 'vôxak'
    },

    phonology: {
      consonantsForDegemination: 'bcčćdďfghíjklłľmnńňpqrŕsśštťvwxyýzźżž',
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
      suffix: [{ type: 'verb', suffix: 'k' }, { type: 'adj', suffix: 'ôx' }],
      // 纯正的斯洛伐克字母表（加入ľ, ŕ, ô，剔除ě, ů）
      allowedAlphabet: 'aáäąbcčćdďeéęfghiíjklłľmnńňoóôpqrŕsśštťuúüvwxyýzźżž'
    },

    typeLabel: { 'noun': 'Noun | Ňemenopodstat', 'verb': 'Verb | Esoslof', 'adj': 'Adjective | Ňemenopridaf', 'adv': 'Adverb | Okaprisl' },
    informalLabel: "Informal | Manyňeforôx",
    meaningLabel: "Navys",

    grammar: {
      conj: { and: 'u', or: 'vai', but: 'tok', because: 'kôm', so: 'kai', if: 'xôp' },
      prep: { to: 'kü', into: 'vô', towards: 'kü', from: 'xô', for: 'ko', in: 'vô', inside: 'vô', at: 'ka', on: 'ka', with: 'vo', of: 'xô' },
      otherPrep: ['pôk', 'ko', 'tôx', 'môx', 'zôv', 'kôl', 'bôx', 'tôm', 'xôl'],

      wh: { what: 'tam', who: 'kui', whose: 'kua', why: 'zôk', how: 'kar', which: 'län' },
      whObj: { what: 'tam', who: 'kui', which: 'län' },

      time: { yesterday: 'vôx', before: 'tôx', ago: 'tôx', earlier: 'tôx', previously: 'tôx', now: 'tôx', later: 'kor', soon: 'kox' },
      adv: { very: 'môk', also: 'tôp', too: 'top' },
      greet: { hello: 'Kôv', hi: 'Kôv', goodbye: 'Xol', bye: 'Xol' },

      pron: { i: 'kô', me: 'kô', we: 'kôm', us: 'kôm', you: 'tü', he: 'vô', him: 'vô', she: 'lô', her: 'lô', it: 'xô', this: 'xô', that: 'xô', these: 'xôm', those: 'xôt', they: 'kôn', them: 'kôn', mine: 'kôta', ours: 'kômta', yours: 'tüta', hers: 'lôta', theirs: 'kônta', his: 'vôta', its: 'xôta' },
      poss: { my: 'kôta', our: 'kômta', your: 'tüta', his: 'vôta', her: 'lôta', its: 'xôta', their: 'kônta' },

      numw: { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 },

      modalMap: { can: 'kôm', could: 'kôme', must: 'tôrx', should: 'lôk', may: 'xôm', might: 'xôme' },
      auxVerbs: { want: 'tôv', need: 'kôr', wouldLike: 'tôv' },

      numSuffix: { thousand: 'tôx', hundred: 'kônt', hundredOne: 'kônt' },
      suffixes: { past: 'ok', future: 'ux', progressive: 'ôs', perfect: 'om', passive: 'ôn', gerund: 'ôl' },

      copula: 'vô', have: 'mô', exist: 'xôv',

      relative: { subj: 'kot', obj: 'kotog', oblique: 'kotom', poss: 'kotog' },

      imperativePrefix: '', politeSuffix: 'kol', negationWord: 'xô', than: 'kôm',
      possessSuffix: 'ôk', defaultOrder: 'SVO',
      modifierPosition: 'before',
      adpositionPosition: 'before',
      advSuffix: 'ôk', demonymSuffix: 'xul',

      pluralize: function (word) {
        if (!word) return word;
        let w = word.toLowerCase();
        if (w.endsWith('k')) return w.slice(0, -1) + 'ki';
        if (w.endsWith('g')) return w.slice(0, -1) + 'gi';
        if (w.endsWith('h')) return w.slice(0, -1) + 'xi';
        if (w.endsWith('q')) return w.slice(0, -1) + 'ki';
        if (/[xrl]$/.test(w)) return w + 'ô';
        if (w.endsWith('a')) return w.slice(0, -1) + 'u';
        if (/[bdmnptvz]$/.test(w)) return w + 'i';
        return w + 'ô';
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
          .replace(/q/g, 'kv').replace(/x/g, 'ks')
          .replace(/ą/g, 'a').replace(/ę/g, 'e').replace(/ł/g, 'l').replace(/ń/g, 'n')
          .replace(/ś/g, 's').replace(/ź/g, 'z').replace(/ż/g, 'z').replace(/ć/g, 'c');
      }
    }
  };

  NS.polonizeLanguage(L.viskran, {
    a: 'ą', e: 'ę', o: 'ó', l: 'ł', n: 'ń', s: 'ś',
    x: 'ch', v: 'w', 'ë': 'ę'
  });
})(window.Conlang = window.Conlang || {});