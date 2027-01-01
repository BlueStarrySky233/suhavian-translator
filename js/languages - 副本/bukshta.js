(function (NS) {
  const L = NS.languages = NS.languages || {};
  L.bukshta = {
    name: 'Bukshta | Bukštitlu',
    baseLang: "cs",
    title: 'Bukshta Dictionary<br>Bukštitlu Nikslof',
    statusReady: 'Ready · Avenorirový',
    searchLabel: 'Search',
    noResults: 'No translations found | Nyzat Lareci Eztnaltl',
    foundLabel: 'Eztnaltl $ Larek',
    translationLabel: 'translation | larek',
    wordCountLabel: 'Voslo',
    shortName: 'Bukshta',

    ipaMappings: {
      "a": "a", "á": "aː", "ä": "æ", "b": "b", "c": "t͡s", "č": "t͡ʃ", "d": "d", "ď": "ɟ",
      "e": "e", "é": "eː", "ě": "ɛ", "f": "f", "g": "ɡ", "h": "ɦ", "i": "ɪ", "í": "iː",
      "j": "j", "k": "k", "l": "l", "m": "m", "n": "n", "ň": "ɲ", "o": "o", "ó": "oː",
      "p": "p", "q": "kv", "r": "r", "ř": "r̝", "s": "s", "š": "ʃ", "t": "t", "ť": "c",
      "u": "u", "ú": "uː", "ů": "uː", "v": "v", "x": "ks", "y": "ɪ", "ý": "iː", "z": "z",
      "ž": "ʒ", "ô": "wo", "-": " "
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
        .replace(/č/g, 'ч').replace(/š/g, 'ш').replace(/ž/g, 'ж')
        .replace(/ď/g, 'дь').replace(/ť/g, 'ть').replace(/ň/g, 'нь')
        .replace(/a/g, 'а').replace(/b/g, 'б').replace(/c/g, 'ц').replace(/d/g, 'д')
        .replace(/e/g, 'е').replace(/f/g, 'ф').replace(/g/g, 'ґ').replace(/h/g, 'г')
        .replace(/i/g, 'і').replace(/j/g, 'й').replace(/k/g, 'к').replace(/l/g, 'л')
        .replace(/m/g, 'м').replace(/n/g, 'н').replace(/o/g, 'о').replace(/p/g, 'п')
        .replace(/q/g, 'кв').replace(/r/g, 'р').replace(/s/g, 'с').replace(/t/g, 'т')
        .replace(/u/g, 'у').replace(/v/g, 'в').replace(/x/g, 'кс').replace(/y/g, 'и')
        .replace(/z/g, 'з').replace(/ä/g, 'ѣ').replace(/ô/g, 'во');
      return x.charAt(0).toUpperCase() + x.substring(1);
    },

    preDefinedWords: [{ of: "ze" }],

    // 【同源改造】数字系统与克罗瓦尔语呈现清晰的血缘映射
    numbers: {
      0: 'nüla', 1: 'jěd', 2: 'dvě', 3: 'třiq', 4: 'čtyř', 5: 'pěť', 
      6: 'šest', 7: 'sedm', 8: 'ôsm', 9: 'děvět', 10: 'děsěť',
      20: 'dvěcet', 30: 'třicet', 40: 'čtyřicet', 50: 'padesát', 
      60: 'šedesát', 70: 'sedmdesát', 80: 'osmdesát', 90: 'devadesát',
      100: 'stö', 1000: 'tisíć'
    },
    teens: { 
      11: 'jědenáct', 12: 'dvěnáct', 13: 'třináct', 14: 'čtyrnáct', 15: 'pětnáct', 
      16: 'šestnáct', 17: 'sedmnáct', 18: 'ôsmnáct', 19: 'devětnáct' 
    },

    phonology: {
      consonantsForDegemination: 'bčdďfgklmnňprřšťvzžx',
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
      suffix: [{ type: 'verb', suffix: 't' }, { type: 'adj', suffix: 'ový' }],
      allowedAlphabet: 'aáäbcčdďeéěfghijklmnňoópqrřsštťuúůvwxyzž'
    },

    typeLabel: { 'noun': 'Noun | Ňějmenopodstat', 'verb': 'Verb | Esoslof', 'adj': 'Adjective | Ejmenoridan', 'adv': 'Adverb | Ovcerisl' },
    informalLabel: "Informal | Něulafomový",
    meaningLabel: "mysłimenaëtjüś",

    grammar: {
      // 【同源改造】高频虚词与克罗瓦尔语对应
      // Kro: e, łö, ał, bö, täq, żë
      conj: { and: 'a', or: 'libö', but: 'alě', because: 'bo', so: 'těk', if: 'žě' },
      
      // Kro: dü, vë, qü, zë, dła, sö
      prep: { to: 'do', into: 'vě', towards: 'kü', from: 'ze', for: 'dla', in: 'vě', inside: 'vě', at: 'na', on: 'na', with: 'sö', of: 'ze' },
      otherPrep: ['přes', 'po', 'nad', 'pod', 'před', 'za', 'mezi', 'kolem', 'bez', 'proti'],
      
      // Kro: ćö, qto, ćä, pöć, qaq
      wh: { what: 'čö', who: 'kto', whose: 'čä', why: 'proč', how: 'jak', which: 'kerý' },
      whObj: { what: 'čö', who: 'koho', which: 'kerý' },
      
      // Kro: vćä, rań, tëź, pöź, śqö
      time: { yesterday: 'včä', before: 'dřiv', ago: 'dřiv', earlier: 'dřiv', previously: 'dřiv', now: 'těď', later: 'pozdě', soon: 'skoro' },
      adv: { very: 'čmö', also: 'těž', too: 'töž' },
      greet: { hello: 'Ahoj', hi: 'Ahoj', goodbye: 'Sbohem', bye: 'Čau' },
      
      // Kro: Ëg, Më, Mëq, Ü, Vą, Öna, Ön, Õ
      pron: { i: 'Jě', me: 'Mňe', we: 'Mëq', us: 'Näs', you: 'Ťü', he: 'Vön', him: 'Jěh', she: 'Öna', her: 'Jí', it: 'Ön', this: 'Tö', that: 'Tö', these: 'Tě', those: 'Tä', they: 'Õni', them: 'Jěh', mine: 'Můq', ours: 'Näq', yours: 'Tvüq', hers: 'Jíq', theirs: 'Jěh', his: 'Jěh', its: 'Jěh' },
      poss: { my: 'Můq', our: 'Näq', your: 'Tvüq', his: 'Jěh', her: 'Jíq', its: 'Jěh', their: 'Jěh' },
      
      numw: { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 },
      
      // Kro: möq, döżn, śłë, xćët, tëb
      modalMap: { can: 'müžu', could: 'mühl', must: 'dlužen', should: 'měl by', may: 'smí', might: 'mühl by' },
      auxVerbs: { want: 'chtěť', need: 'třeb', wouldLike: 'chtěť' },
      
      numSuffix: { thousand: 'tisíć', hundred: 'stö', hundredOne: 'stö' },
      suffixes: { past: 'l', future: 'budě', progressive: 'prave', perfect: 'juž', passive: 'n', gerund: 'ní' },
      
      // Kro: vë (is), më (have), büdź (exist)
      copula: 'vě', have: 'má', exist: 'být',
      
      relative: { subj: 'kerý', obj: 'kerého', oblique: 'kerém', poss: 'jehož' },
      
      // Kro: në, ćëm
      imperativePrefix: '', politeSuffix: 'prosím', negationWord: 'ně', than: 'čem',
      possessSuffix: 'ův', defaultOrder: 'SVO',
      modifierPosition: 'before', 
      adpositionPosition: 'before', 
      advSuffix: 'ně', demonymSuffix: 'ský',

      pluralize: function (word) {
        if (!word) return word;
        let w = word.toLowerCase();
        if (w.endsWith('k')) return w.slice(0, -1) + 'ci';
        if (w.endsWith('g')) return w.slice(0, -1) + 'zi';
        if (w.endsWith('h')) return w.slice(0, -1) + 'zi';
        if (w.endsWith('c')) return w.slice(0, -1) + 'ce';
        if (/[čřšžďťň]$/.test(w)) return w + 'e';
        if (w.endsWith('a')) return w.slice(0, -1) + 'y';
        if (/[bdflmnprstvz]$/.test(w)) return w + 'y';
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
          .replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ä/g, 'a');
      }
    }
  };
})(window.Conlang = window.Conlang || {});