(function (NS) {
  const L = NS.languages = NS.languages || {};
  L.krovalian = {
    name: 'Krovalian | Krovalimofat',
    baseLang: "pl",
    title: 'Krovalian Dictionary<br>Niksof',
    statusReady: 'Ready · Ovygotnü',
    searchLabel: 'Kaśuët',
    noResults: 'No translations found | Akbrnü Zeniatuma Ziononałeët',
    foundLabel: 'Ziononałeët $',
    translationLabel: 'translation | Zenetuma',
    wordCountLabel: 'Vaso',
    shortName: 'Krovalian',

    ipaMappings: {
      "a": "a", "ą": "ɔ̃", "ä": "æ", "b": "b", "c": "θ", "ć": "t͡ʃ", "d": "d", "ď": "ɟ",
      "e": "e", "ę": "ɛ̃", "ë": "ə", "g": "ɡ", "h": "ħ", "i": "i", "j": "j", "k": "k",
      "l": "l", "ł": "w", "m": "m", "n": "n", "ń": "ɲ", "o": "o", "ó": "u", "ö": "œ", "p": "p",
      "q": "q", "r": "r", "s": "s", "ś": "ʃ", "t": "t", "ť": "c", "u": "u",
      "ü": "y", "v": "v", "w": "v", "z": "z", "ź": "ʒ", "ż": "ʐ", "y": "ɨ", "-": " ", "f": "f",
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
        .replace(/ą/g, 'ѫ').replace(/ę/g, 'ѧ').replace(/ó/g, 'о́')
        .replace(/ń/g, 'нь').replace(/ż/g, 'ж')
        .replace(/q/g, 'ҟ').replace(/ł/g, 'ў')
        .replace(/a/g, 'а').replace(/b/g, 'б').replace(/v/g, 'в').replace(/w/g, 'в')
        .replace(/g/g, 'г').replace(/d/g, 'д').replace(/e/g, 'е')
        .replace(/z/g, 'з').replace(/i/g, 'и').replace(/j/g, 'й')
        .replace(/k/g, 'к').replace(/l/g, 'л').replace(/m/g, 'м')
        .replace(/n/g, 'н').replace(/o/g, 'ѡ').replace(/p/g, 'п')
        .replace(/r/g, 'р').replace(/s/g, 'с').replace(/t/g, 'т')
        .replace(/u/g, 'у').replace(/f/g, 'ф').replace(/c/g, 'ѳ')
        .replace(/y/g, 'ы').replace(/h/g, 'һ');
      return x.charAt(0).toUpperCase() + x.substring(1);
    },

    preDefinedWords: [{of: "fë"}],

    numbers: {
      0: 'qëł', 1: 'vës', 2: 'tör', 3: 'qam', 4: 'dźë', 5: 'łöq',
      6: 'śüv', 7: 'fëm', 8: 'qöł', 9: 'vëx', 10: 'töq',
      20: 'törq', 30: 'qamq', 40: 'dźëq', 50: 'łöqq',
      60: 'śüvq', 70: 'fëmq', 80: 'qöłq', 90: 'vëxq',
      100: 'qönt', 1000: 'töx'
    },
    teens: {
      11: 'vësaq', 12: 'töraq', 13: 'qamaq', 14: 'dźëqa', 15: 'łöqaq',
      16: 'śüvaq', 17: 'fëmaq', 18: 'qöłaq', 19: 'vëxaq'
    },

    phonology: {
      consonantsForDegemination: 'bćdďfghjklłmnńqrstvwśyzźż',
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
      allowedAlphabet: 'aąäbćdďeęëfghijklłmnńoóqrstuüvwśyzźż'
    },

    typeLabel: { 'noun': 'Noun | Ovnizeć', 'verb': 'Verb | Vnikćaso', 'adj': 'Adjective | Onizymi', 'adv': 'Adverb | Ovezys' },
    informalLabel: "Informal | Manynefornü",
    meaningLabel: "Enenać",

    grammar: {
      conj: { and: 'u', or: 'vai', but: 'tëk', because: 'këm', so: 'qai', if: 'fëp' },
      prep: { to: 'qü', into: 'vë', towards: 'qü', from: 'fë', for: 'qö', in: 'vë', inside: 'vë', at: 'qa', on: 'qa', with: 'vö', of: "fë" },
      otherPrep: ['qëv', 'xöq', 'töq', 'mëq', 'qöł', 'bëx', 'tëm', 'źëq', 'vöx'],

      wh: { what: 'tam', who: 'kui', whose: 'kua', why: 'zëk', how: 'qar', which: 'län' },
      whObj: { what: 'tam', who: 'kui', which: 'län' },

      time: { yesterday: 'vëx', before: 'tëx', ago: 'tëx', earlier: 'tëx', previously: 'tëx', now: 'tëx', later: 'qor', soon: 'qöx' },
      adv: { very: 'mëk', also: 'tëp', too: 'töp' },
      greet: { hello: 'Qëv', hi: 'Qëv', goodbye: 'Xöł', bye: 'Xöł' },

      pron: {
        i: 'që', me: 'që', we: 'qëm', us: 'qëm', you: 'tü', he: 'vë', him: 'vë',
        she: 'lë', her: 'lë', it: 'fë', this: 'fë', that: 'fë', these: 'fëm',
        those: 'fët', they: 'qön', them: 'qön', mine: 'qëta', ours: 'qëmta', yours: 'tüta',
        hers: 'lëta', theirs: 'qönta', his: 'vëta', its: 'fëta'
      },
      poss: { my: 'qëta', our: 'qëmta', your: 'tüta', his: 'vëta', her: 'lëta', its: 'fëta', their: 'qönta' },

      numw: { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 },

      modalMap: { can: 'qëm', could: 'qëmë', must: 'tërx', should: 'lëq', may: 'fëm', might: 'fëmë' },
      auxVerbs: { want: 'tëv', need: 'qër', wouldLike: 'tëv' },

      numSuffix: { thousand: 'töx', hundred: 'qönt', hundredOne: 'qönt' },
      suffixes: { past: 'aq', future: 'üx', progressive: 'ës', perfect: 'öm', passive: 'ën', gerund: 'ëł' },

      copula: 'vë', have: 'më', exist: 'fëv',

      relative: { subj: 'qöť', obj: 'qöťög', oblique: 'qöťöm', poss: 'qöťög' },

      imperativePrefix: '', politeSuffix: 'qöł', negationWord: 'fë', than: 'qëm',
      possessSuffix: 'ëk', defaultOrder: 'SVO',
      modifierPosition: 'before',
      adpositionPosition: 'before',
      advSuffix: 'ëk', demonymSuffix: 'xul',

      pluralize: function (word) {
        if (!word) return word;
        let w = word.toLowerCase();

        if (w.endsWith('k')) return w.slice(0, -1) + 'qi';
        if (w.endsWith('g')) return w.slice(0, -1) + 'gi';
        if (w.endsWith('h')) return w.slice(0, -1) + 'xi';
        if (w.endsWith('c')) return w.slice(0, -1) + 'ci';
        if (w.endsWith('q')) return w.slice(0, -1) + 'qi';

        if (/[ćďťśźł]$/.test(w)) return w + 'ë';

        if (w.endsWith('a')) return w.slice(0, -1) + 'u';
        if (w.endsWith('ë')) return w.slice(0, -1) + 'ö';

        if (/[bdfklmnprstvz]$/.test(w)) return w + 'i';

        return w + 'ë';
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
          .replace(/ë/g, 'y').replace(/q/g, 'k')
          .replace(/ź/g, 'rz').replace(/ä/g, 'a').replace(/ö/g, 'o');
      }
    }
  };

  NS.polonizeLanguage(L.krovalian, {
    a: 'ą', e: 'ę', o: 'ó', l: 'ł', n: 'ń', s: 'ś',
    x: 'ch', v: 'w', 'ë': 'ę', 'ö': 'ó'
  });
})(window.Conlang = window.Conlang || {});