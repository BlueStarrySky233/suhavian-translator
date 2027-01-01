(function (NS) {
  const L = NS.languages = NS.languages || {};

  // Anakavucian is a daughter of the same Finnish-based proto-language as
  // Suhavian. Regular changes from Suhavian include:
  //   a > ä, e > i, o > u, u > ü, s > š, c > k, š > x,
  //   t/d > c/ď before front vowels, final j > i.
  // It has also diverged grammatically: SVO order, prenominal modifiers and
  // prepositions before their objects, unlike Suhavian's SOV/postpositional
  // pattern.
  L.anakavucian = {
    name: 'Anakavuci | Anakavuci Toli',
    baseLang: "fi",
    title: 'Anakavuci Dictionary<br>Anakavuci Toli Civišupšcä',
    statusReady: 'Ready · Mijšvälul',
    searchLabel: 'Eci',
    noResults: 'No translations found | Ij Käänüx Löydüx',
    foundLabel: 'Löydüx $',
    translationLabel: 'translation | käänüx',
    wordCountLabel: 'Šänäc',
    shortName: 'Anakavuci',

    ipaMappings: {
      "a": "a", "ä": "æ", "b": "b", "c": "t͡s", "č": "t͡ʃ", "d": "d", "ď": "ʒ",
      "e": "e", "ë": "ɤ", "f": "f", "g": "g", "h": "h", "x": "x", "i": "i", "j": "j",
      "k": "k", "l": "l", "m": "m", "n": "n", "o": "ɔ", "ö": "œ", "p": "p",
      "r": "ʐ", "s": "s", "š": "ʃ", "t": "t", "ť": "c", "u": "u", "ü": "y",
      "v": "v", "z": "z", "ž": "ʒ", "-": " "
    },

    firstOrthography: function (w) {
      var x = w.toLowerCase();
      return x.charAt(0).toUpperCase() + x.substring(1);
    },

    secondOrthography: function (w) {
      var x = w.toLowerCase();
      x = x.replace(/ä/g, 'ae').replace(/č/g, 'cz').replace(/ď/g, 'dz')
        .replace(/ë/g, 'ee').replace(/ü/g, 'uu').replace(/ö/g, 'oe')
        .replace(/š/g, 'sz').replace(/ť/g, 'tz').replace(/ž/g, 'zh');
      return x.charAt(0).toUpperCase() + x.substring(1);
    },

    preDefinedWords: [{
      "i": "ij", "me": "ij", "my": "ijä", "we": "ilij", "our": "ilijä", "ours": "ilijä",
      "you": "ün", "your": "ünä", "yours": "ünä", "they": "ni", "their": "niä", "theirs": "niä",
      "he": "xän", "it": "ši", "she": "län", "his": "xänä", "her": "länä", "its": "šiä", "hers": "länä",

      "hi": "čikoč", "hello": "čikoč", "bye": "väjkla", "goodbye": "väjkla",

      "zero": "nül", "one": "änš", "two": "kui", "three": "dvij", "four": "äpur", "five": "viv",
      "six": "šik", "seven": "čim", "eight": "uxt", "nine": "niv", "ten": "diš",
      "hundred": "üdiš", "thousand": "mäl",

      "am": "šüť", "is": "šüť", "are": "šüť",
      "to": "kün", "of": "vur", "in": "än",
      "not": "ij", "please": "iväulix", "than": "ikü"
    }],

    cutResult: { "mine": "noun" },

    numbers: {
      0: 'bog', 1: 'šan', 2: 'kui', 3: 'täx', 4: 'pöš', 5: 'veš',
      6: 'čuk', 7: 'mox', 8: 'žot', 9: 'xiš', 10: 'dup',
      20: 'kuiput', 30: 'täxaput', 40: 'pöšaput', 50: 'vešaput',
      60: 'čukaput', 70: 'moxaput', 80: 'žotaput', 90: 'xišaput',
      100: 'gus', 1000: 'gotan'
    },
    teens: {
      11: 'šandup', 12: 'kuidup', 13: 'täxadup', 14: 'pöšadup',
      15: 'vešadup', 16: 'čukadup', 17: 'moxadup', 18: 'žotadup', 19: 'xišadup'
    },

    phonology: {
      consonantsForDegemination: 'bcčdďgkhjlmnprštťvzžx',
      simpleReplacements: [
        { find: 'sz', replaceWith: 's' }, { find: 'z', replaceWith: 'ž' },
        { find: 'dh', replaceWith: 'ď' }, { find: 'y', replaceWith: 'i' },
        { find: 'uo', replaceWith: 'o' }, { find: 'šl', replaceWith: 'šel' },
        { find: 'oe', replaceWith: 'ö' }, { find: 'ai', replaceWith: 'äj' },
        { find: 'ua', replaceWith: 'au' }, { find: 'eu', replaceWith: 'je' },
        { find: 'iu', replaceWith: 'u' }, { find: 'ťi', replaceWith: 'ci' },
        { find: 'h', replaceWith: 'x' }, { find: 'ue', replaceWith: 'ü' },
        { find: 'ae', replaceWith: 'ä' }, { find: 'te', replaceWith: 'ce' },
        { find: 'ti', replaceWith: 'ci' }
      ],
      contextualRules: [
        { pattern: /t([äöüë])/g, replaceWith: 'c$1' },
        { pattern: /d([iäöüë])/g, replaceWith: 'ď$1' },
        { pattern: /i([aeouäöüë])/g, replaceWith: 'ij$1' },
        { pattern: /e([aeouäöüë])/g, replaceWith: 'ej$1' },
        { pattern: /([bdklštťv])e/g, replaceWith: '$1je' },
        { pattern: /x([bčdďgklmnprštťvzž])/g, replaceWith: '$1' },
        { pattern: /([aäbcčdďeëgijkmnoöprsštťuüvjzž])x/g, replaceWith: '$1' },
        { pattern: /č([aeouäöüë])č/g, replaceWith: 'č$1š' },
        { pattern: /([aeouäöüë])s([bčdďgklmnprštťvzž])/g, replaceWith: '$1š' },
        { pattern: /([ouäöë])k/g, replaceWith: '$1č' },
        { pattern: /c([ouäöë])/g, replaceWith: 'č$1' },
        { pattern: /([bčdďgklmnprštťvzž])j/g, replaceWith: '$1' },
        { pattern: /([jťcčszvbpm])a([ji])/g, replaceWith: '$1ä$2' },
        { pattern: /([jťcszvbpmlžď])ou/g, replaceWith: '$1öu' }
      ],
      syncope: {
        minWordLength: 5,
        vowelsToDrop: 'eëi',
        consonantSet: 'bčdďgklmnprštťvzžx'
      },
      finalDevoicing: [
        { find: 'b', replaceWith: 'p' }, { find: 'd', replaceWith: 't' },
        { find: 'g', replaceWith: 'k' }, { find: 'v', replaceWith: 'f' },
        { find: 'z', replaceWith: 's' }, { find: 'ž', replaceWith: 'š' }
      ],
      suffix: [{ type: 'verb', suffix: 'üc' }, { type: 'adj', suffix: 'ul' }],
      allowedAlphabet: 'aäbcčdďeëghxijklmnoöprsštťuüvzž'
    },

    typeLabel: {
      'noun': 'Noun | Civišupšcä', 'verb': 'Verb | Vipi',
      'adj': 'Adjective | Civikäďik', 'adv': 'Adverb | Ävipi'
    },
    informalLabel: "Informal | Ijlünimutulul",
    meaningLabel: "icijšmik",

    grammar: {
      conj: { and: 'jä', or: 'täj', but: 'cämüt', because: 'käkuš', so: 'inij', if: 'juš' },
      prep: { to: 'kün', into: 'kün', towards: 'kün', from: 'enäk', for: 'ťivär', in: 'än', inside: 'än', at: 'än', on: 'än', with: 'šäkän', of: 'vur' },
      otherPrep: ['vur', 'päj', 'äpüt', 'üvir', 'ündir', 'cürüx', 'äftir', 'äründ', 'pitvin', 'nir', 'ďürijn', 'vicüt', 'ägänšt', 'äkrüš'],
      wh: { what: 'Cämi', who: 'Vxu', whose: 'Vxä', why: 'Šimik', how: 'Imit', which: 'Käju' },
      whObj: { what: 'Cämis', who: 'Vxus', which: 'Käjus' },
      time: { yesterday: 'Inijl', before: 'Inin', ago: 'Inin', earlier: 'Inin', previously: 'Inin', now: 'Nic', later: 'Šücäc', soon: 'Šücäc' },
      adv: { very: 'Cäjniric', also: 'Uši', too: 'Uši' },
      greet: { hello: 'Čikoč', hi: 'Čikoč', goodbye: 'Väjkla', bye: 'Väjkla' },
      pron: { i: 'Ij', me: 'Ij', we: 'Ilij', us: 'Ilij', you: 'Ün', he: 'Xän', him: 'Xän', she: 'Län', her: 'Län', it: 'Ši', this: 'Klušk', that: 'Kluškau', these: 'Klum', those: 'Klumau', they: 'Ni', them: 'Ni', mine: 'Ijä', ours: 'Ilijä', yours: 'Ünä', hers: 'Länä', theirs: 'Niä', his: 'Xänä', its: 'Šiä' },
      poss: { my: 'Ijä', our: 'Ilijä', your: 'Ünä', his: 'Xänä', her: 'Länä', its: 'Šiä', their: 'Niä' },
      numw: { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 },
      modalMap: { can: 'vuüc', could: 'vuüc', must: 'kupäküc', should: 'išipicäüc', may: 'likäšälüc', might: 'likäšälüc' },
      auxVerbs: { want: 'äuxälüc', need: 'vicärüc', wouldLike: 'äuxälüc' },
      numSuffix: { thousand: 'gotan', hundred: 'gus', hundredOne: 'gus' },
      suffixes: { past: 'äš', future: 'üš', progressive: 'in', perfect: 'un', passive: 'äk', gerund: 'ilun' },
      copula: 'šüť', have: 'Unüc', exist: 'Äšäulimüc',
      relative: { subj: 'ťäc', obj: 'ťäci', oblique: 'ťänu', poss: 'ťäcä' },
      imperativePrefix: 'šu', politeSuffix: 'iväulix', negationWord: 'ij', than: 'ikü',
      possessSuffix: 'ä', defaultOrder: 'SVO',
      modifierPosition: 'before',
      adpositionPosition: 'before',
      advSuffix: 'ik', demonymSuffix: 'üjul'
    },

    tts: {
      voice: 'et-EE-KertNeural', voicePrefix: 'fi-FI', rate: 0.7,
      spell: function (word) {
        if (!word) return '';
        var w = word.toLowerCase();
        if (/[iaäeëoöuü]$/.test(w)) w += w.slice(-1);
        return w.replace(/č/g, 'tš').replace(/š/g, 'š').replace(/ž/g, 'ž')
          .replace(/ť/g, 'tši').replace(/ď/g, 'dž').replace(/c/g, 'ts')
          .replace(/x/g, 'h').replace(/ë/g, 'õ').replace(/r/g, 'ž');
      }
    }
  };
})(window.Conlang = window.Conlang || {});
