(function (NS) {
  const L = NS.languages = NS.languages || {};
  L.krovalian = {
    name: 'Krovalian | Krovalimofat',
    baseLang: "pl",
    title: 'Krovalian Dictionary<br>Krovalimofat Niksof',
    statusReady: 'Ready · Ovygotnü',
    searchLabel: 'Search',
    noResults: 'No translations found | Ne Zenetumy Ovanajtëtł',
    foundLabel: 'Ovanajtëtł $ Zenetuma',
    translationLabel: 'translation | zenetuma',
    wordCountLabel: 'Voso',
    shortName: 'Krovalian',

    ipaMappings: {
      "a": "a", "ä": "æ", "b": "b", "c": "θ", "ć": "t͡ʃ", "d": "d", "ď": "ɟ",
      "e": "e", "ë": "ə", "g": "ɡ", "h": "ħ", "i": "i", "j": "j", "k": "k",
      "l": "l", "ł": "w", "m": "m", "n": "n", "o": "o", "ö": "œ", "p": "p",
      "q": "q", "r": "r", "s": "s", "ś": "ʃ", "t": "t", "ť": "c", "u": "u",
      "ü": "y", "v": "v", "z": "z", "ź": "ʒ", "y": "ɨ", "-": " ", "f": "f",
    },

    firstOrthography: function (w) {
      var x = w.toLowerCase();
      return x.charAt(0).toUpperCase() + x.substring(1);
    },

    secondOrthography: function (w) {
      var x = w.toLowerCase();
      x = x.replace(/ä/g, 'ѣ').replace(/ć/g, 'ч').replace(/ď/g, 'дь')
        .replace(/ë/g, 'ъ').replace(/ü/g, 'ү').replace(/ö/g, 'ө')
        .replace(/ś/g, 'ш').replace(/ť/g, 'ть').replace(/ź/g, 'ж')
        .replace(/q/g, 'ҟ').replace(/ł/g, 'ў')
        .replace(/a/g, 'а').replace(/b/g, 'б').replace(/v/g, 'в')
        .replace(/g/g, 'г').replace(/d/g, 'д').replace(/e/g, 'е')
        .replace(/z/g, 'з').replace(/i/g, 'и').replace(/j/g, 'й')
        .replace(/k/g, 'к').replace(/l/g, 'л').replace(/m/g, 'м')
        .replace(/n/g, 'н').replace(/o/g, 'ѡ').replace(/p/g, 'п')
        .replace(/r/g, 'р').replace(/s/g, 'с').replace(/t/g, 'т')
        .replace(/u/g, 'у').replace(/f/g, 'ф').replace(/c/g, 'ѳ')
        .replace(/y/g, 'ы').replace(/h/g, 'һ');
      return x.charAt(0).toUpperCase() + x.substring(1);
    },

    preDefinedWords: [{of: "zë"}], // 波兰语 z，极度压缩

    // 深度压缩与异域化的数字（基于波兰语变形）
    numbers: {
      0: 'nüł', 1: 'ëd', 2: 'dü', 3: 'ťiq', 4: 'ćëł', 5: 'pëć', 
      6: 'śëq', 7: 'śëm', 8: 'öś', 9: 'źët', 10: 'źëq',
      20: 'dücat', 30: 'ťicat', 40: 'ćëłcat', 50: 'pëćźëq', 
      60: 'śëqźëq', 70: 'śëmźëq', 80: 'öśźëq', 90: 'źëtźëq',
      100: 'stö', 1000: 'tiść'
    },
    teens: { 
      11: 'ëdnać', 12: 'dünać', 13: 'ťiqnać', 14: 'ćëłnać', 15: 'pëtnać', 
      16: 'śëtnać', 17: 'śëmnać', 18: 'öśnać', 19: 'źëtnać' 
    },

    phonology: {
      consonantsForDegemination: 'bćdďfgklłmnprśtťvzźqh',
      simpleReplacements: [
        { find: 'cz', replaceWith: 'ć' }, { find: 'sz', replaceWith: 'ś' }, { find: 'rz', replaceWith: 'ź' },
        { find: 'w', replaceWith: 'v' }, { find: 'ts', replaceWith: 'c' }, { find: 'ch', replaceWith: 'h' },
        { find: 'ai', replaceWith: 'aj' }, { find: 'au', replaceWith: 'av' }, { find: 'eu', replaceWith: 'ev' },
        { find: 'iu', replaceWith: 'ju' }, { find: 'ie', replaceWith: 'e' }, { find: 'uo', replaceWith: 'ö' },
        { find: 'ku', replaceWith: 'q' }, { find: 'l', replaceWith: 'ł' }
      ],
      properNameReplacements: [
        { find: 'x', replaceWith: 'ks' }, { find: 'sh', replaceWith: 'ś' }, { find: 'ch', replaceWith: 'ć' },
        { find: 'zh', replaceWith: 'ź' }, { find: 'w', replaceWith: 'v' }, { find: 'f', replaceWith: 'v' },
        { find: 'j', replaceWith: 'ź' }, { find: 'q', replaceWith: 'k' }, { find: 'y', replaceWith: 'j' }
      ],
      contextualRules: [
        { pattern: /k([ieäöüë])/g, replaceWith: 'ć$1' },
        { pattern: /g([ieäöüë])/g, replaceWith: 'ź$1' },
        { pattern: /t([ieäöüë])/g, replaceWith: 'ť$1' },
        { pattern: /d([ieäöüë])/g, replaceWith: 'ď$1' },
        { pattern: /([stkpgbdvz])([rlmn])/g, replaceWith: '$1$2' },
        { pattern: /([rlmn])([stkpgbdvz])/g, replaceWith: '$1$2' }
      ],
      syncope: { minWordLength: 5, vowelsToDrop: 'eo', consonantSet: 'bćdďfgklłmnprśtťvzźqh' },
      finalDevoicing: [
        { find: 'b', replaceWith: 'p' }, { find: 'd', replaceWith: 't' },
        { find: 'g', replaceWith: 'k' }, { find: 'v', replaceWith: 'f' }, 
        { find: 'z', replaceWith: 's' }, { find: 'ź', replaceWith: 'ś' }
      ],
      suffix: [{ type: 'verb', suffix: 'ët' }, { type: 'adj', suffix: 'nü' }],
      allowedAlphabet: 'aäbćdďeëfghijklłmnopqrstuüvśyzź'
    },

    typeLabel: { 'noun': 'Noun | Ovnizeć', 'verb': 'Verb | Vnikćaso', 'adj': 'Adjective | Onizymi', 'adv': 'Adverb | Ovezys' },
    informalLabel: "Informal | Nëłafomunü",
    meaningLabel: "Ajayonać",

    grammar: {
      // 连词与介词全部异域化
      conj: { and: 'e', or: 'łö', but: 'ał', because: 'bö', so: 'täq', if: 'żë' },
      prep: { to: 'dü', into: 'vë', towards: 'qü', from: 'zë', for: 'dła', in: 'vë', inside: 'vë', at: 'na', on: 'na', with: 'sö', of: "zë" },
      otherPrep: ['zav', 'ćëź', 'pö', 'nad', 'pöd', 'pët', 'za', 'mëź', 'öqöł', 'bëz'],
      
      // 疑问词极度简化
      wh: { what: 'ćö', who: 'qto', whose: 'ćä', why: 'pöć', how: 'qaq', which: 'qaqy' },
      whObj: { what: 'ćö', who: 'qöqö', which: 'qaqy' },
      
      // 副词与时间词
      time: { yesterday: 'vćä', before: 'rań', ago: 'rań', earlier: 'rań', previously: 'rań', now: 'tëź', later: 'pöź', soon: 'śqö' },
      adv: { very: 'ćmö', also: 'täż', too: 'töż' },
      greet: { hello: 'Zdü', hi: 'Zdü', goodbye: 'Pa', bye: 'Pa' },
      
      // 代词与所有格（斩断 Ja/Ty/My 的联想）
      pron: { 
        i: 'Ëg', me: 'Më', we: 'Mëq', us: 'Nës', you: 'Ü', he: 'Vą', him: 'Jëg', 
        she: 'Öna', her: 'Jä', it: 'Ön', this: 'Tö', that: 'Tö', these: 'Të', 
        those: 'Tä', they: 'Õ', them: 'Jëx', mine: 'Möq', ours: 'Näq', yours: 'Tvöq', 
        hers: 'Jäq', theirs: 'Jëx', his: 'Jëg', its: 'Jëg' 
      },
      poss: { my: 'Möq', our: 'Näq', your: 'Tvöq', his: 'Jëg', her: 'Jäq', its: 'Jëg', their: 'Jëx' },
      
      numw: { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 },
      
      // 情态动词
      modalMap: { can: 'möq', could: 'möqł', must: 'döżn', should: 'śłë', may: 'möć', might: 'möć' },
      auxVerbs: { want: 'xćët', need: 'tëb', wouldLike: 'xćët' },
      
      // 构词后缀
      numSuffix: { thousand: 'tiść', hundred: 'stö', hundredOne: 'stö' },
      suffixes: { past: 'ł', future: 'ët', progressive: 'jüś', perfect: 'ëł', passive: 'ën', gerund: 'ńë' },
      
      // 核心动词
      copula: 'vë', have: 'më', exist: 'büdź',
      
      // 关系从句标记
      relative: { subj: 'qöť', obj: 'qöťög', oblique: 'qöťöm', poss: 'qöťög' },
      
      // 语法虚词
      imperativePrefix: '', politeSuffix: 'pöźäł', negationWord: 'në', than: 'ćëm',
      possessSuffix: 'ä', defaultOrder: 'SVO',
      modifierPosition: 'before', 
      adpositionPosition: 'before', 
      advSuffix: 'nö', demonymSuffix: 'śqi',

      // 基于新词干的复数变化逻辑
      pluralize: function (word) {
        if (!word) return word;
        let w = word.toLowerCase();

        // 软腭音音变（异域化规则）
        if (w.endsWith('k')) return w.slice(0, -1) + 'ći';
        if (w.endsWith('g')) return w.slice(0, -1) + 'źi';
        if (w.endsWith('h')) return w.slice(0, -1) + 'śi';
        if (w.endsWith('c')) return w.slice(0, -1) + 'cy';
        if (w.endsWith('q')) return w.slice(0, -1) + 'ći';

        // 软辅音结尾加 -e
        if (/[ćďťśźł]$/.test(w)) return w + 'e';

        // 元音交替
        if (w.endsWith('a')) return w.slice(0, -1) + 'y';
        if (w.endsWith('ë')) return w.slice(0, -1) + 'e';

        // 硬辅音结尾加 y
        if (/[bdfklmnprstvz]$/.test(w)) return w + 'y';

        return w + 'e';
      }
    },

    tts: {
      voice: 'pl-PL-MarekNeural', voicePrefix: 'pl-PL', rate: 0.7,
      spell: function (word) {
        if (!word) return '';
        var w = word.toLowerCase();
        // TTS 适配：替换极端异域字母，让波兰语语音能读出来
        return w.replace(/ć/g, 'cz').replace(/ś/g, 'sz').replace(/c/g, 'ts')
          .replace(/h/g, 'ch').replace(/ť/g, 't').replace(/ď/g, 'd')
          .replace(/ë/g, 'y').replace(/q/g, 'k').replace(/ł/g, 'w')
          .replace(/ź/g, 'rz').replace(/ä/g, 'a').replace(/ö/g, 'o');
      }
    }
  };
})(window.Conlang = window.Conlang || {});