(function (NS) {
    const L = NS.languages = NS.languages || {};
    L.suhavian = {
        name: 'Suhavian | Suxavihaupux',
        baseLang: "fi",
        title: 'Suhavian Dictionary<br>Ëlasanak Suxavihaupux',
        placeholder: 'Nasa ans Pičuť Nošan Sočatuť cun',
        statusReady: 'Ready · Misvalol',
        searchLabel: 'Search',
        noResults: 'No translations found | Nošan Anixt Talouťasonak',
        foundLabel: 'Nošan $ Talouťason',
        translationLabel: 'translation | Talouťason',
        wordCountLabel: 'Nošan',
        shortName: 'Suhavian',
        ipaMappings: {
            "a": "a", "ä": "ɛ", "b": "b", "c": "t͡sʰ", "č": "t̠͡ʂʰ", "d": "d", "ď": "ʒ", "e": "e",
            "ë": "ɤ", "g": "g", "h": "'", "x": "x", "i": "i", "j": "j", "k": "k", "l": "l", "m": "m",
            "n": "n", "o": "ɔ", "ö": "œ", "p": "p", "r": "ʐ", "s": "s", "š": "ʂ", "t": "t", "ť": "t͡ɕʰ",
            "u": "u", "ü": "y", "v": "v", "z": "z", "ž": "t̠͡ʂ", "-": " "
        },
        firstOrthography: w => w.charAt(0).toUpperCase() + w.substring(1),
        secondOrthography: function (w) {
            var x = w.toLowerCase();
            x = x.replaceAll(/ä/g, 'ae').replaceAll(/č/g, 'cz').replaceAll(/ď/g, 'dz')
                .replaceAll(/ë/g, 'ee').replaceAll(/ü/g, 'uu').replaceAll(/ö/g, 'oe')
                .replaceAll(/š/g, 'sz').replaceAll(/ť/g, 'tz').replaceAll(/ž/g, 'zh');
            return x.charAt(0).toUpperCase() + x.substring(1);
        },
        preDefinedWords: [{
            "i": "i", "me": "i", "my": "ia", "we": "ili", "our": "ilia", "ours": "ilia",
            "you": "un", "your": "una", "yours": "una", "they": "ne", "their": "nea", "theirs": "nea",
            "he": "xan", "it": "se", "she": "lan", "his": "xana", "her": "lana", "its": "sea", "hers": "lana",
            "hi": "češ", "hello": "češ", "bye": "Vajcla", "goodbye": "Vajcla",
            "zero": "nul", "one": "ans", "two": "coj", "three": "dvej", "four": "apor", "five": "vif",
            "six": "šek", "seven": "čem", "eight": "oxt", "nine": "nef", "ten": "des",
            "hundred": "üdes", "thousand": "mal", "to": "cun", "am": "suť", "is": "suť", "are": "suť", "of": "vor", "in": "an"
        }],
        cutResult: { "mine": "noun" },
        numbers: {
            0: 'nul', 1: 'ans', 2: 'coj', 3: 'dvej', 4: 'apor', 5: 'vif', 6: 'šek', 7: 'čem', 8: 'oxt', 9: 'nef', 10: 'des',
            20: 'copiť', 30: 'dvepiť', 40: 'apopiť', 50: 'vipiť', 60: 'šepiť', 70: 'čepiť', 80: 'oxpiť', 90: 'nepiť',
            100: 'üdes', 1000: 'mal'
        },
        teens: { 11: 'andes', 12: 'codes', 13: 'dvedes', 14: 'apodes', 15: 'vides', 16: 'šedes', 17: 'čedes', 18: 'oxdes', 19: 'nedes' },
        phonology: {
            consonantsForDegemination: 'bčdďfgklmnprštťvzžx',
            simpleReplacements: [
                { find: 'sz', replaceWith: 's' }, { find: 'z', replaceWith: 'ž' }, { find: 'q', replaceWith: 'k' },
                { find: 'w', replaceWith: 'v' }, { find: 'dh', replaceWith: 'ď' }, { find: 'ir', replaceWith: 'ël' },
                { find: 'y', replaceWith: 'i' }, { find: 'uo', replaceWith: 'o' }, { find: 'šl', replaceWith: 'šel' },
                { find: 'oe', replaceWith: 'ose' }, { find: 'ai', replaceWith: 'aj' }, { find: 'ua', replaceWith: 'au' },
                { find: 'eu', replaceWith: 'je' }, { find: 'ťiu', replaceWith: 'ču' }, { find: 'iu', replaceWith: 'u' },
                { find: 'ťi', replaceWith: 'ti' }, { find: 'h', replaceWith: 'x' }, { find: 'ue', replaceWith: 'ü' },
                { find: 'uü', replaceWith: 'ü' }, { find: 'oe', replaceWith: 'ö' }, { find: 'oö', replaceWith: 'ö' },
                { find: 'ae', replaceWith: 'ä' }, { find: 'aä', replaceWith: 'ä' }, { find: 'xl', replaceWith: 'xil' }
            ],
            contextualRules: [
                { pattern: /t([ieäöüë])/g, replaceWith: 'ť$1' }, { pattern: /i([aeouäöüë])/g, replaceWith: 'ic$1' },
                { pattern: /e([aeouäöüë])/g, replaceWith: 'ej$1' }, { pattern: /([bdklštťv])e/g, replaceWith: '$1je' },
                { pattern: /h([bčdďfgjklmnprštťvwzž])/g, replaceWith: '$1' },
                { pattern: /([aäbcčdďeëghijkmnoöprsštťuüvjzž])h/g, replaceWith: '$1' },
                { pattern: /č([aeouäöüë])č/g, replaceWith: 'č$1š' },
                { pattern: /([aeouäöüë])s([bčdďfgjklmnprštťvwzž])/g, replaceWith: '$1š' },
                { pattern: /([ouäöë])k/g, replaceWith: '$1č' }, { pattern: /c([ouäöë])/g, replaceWith: 'č$1' },
                { pattern: /([bčdďfgklmnprštťvwzž])j/g, replaceWith: '$1' },
                { pattern: /([jťcčszvbpm])a([ji])/g, replaceWith: '$1ä$2' },
                { pattern: /([jťcszvbpmlžď])ou/g, replaceWith: '$1öu' }
            ],
            syncope: { minWordLength: 4, vowelsToDrop: 'ui', consonantSet: 'bčdďfgjlmnprštťvzž' },
            finalDevoicing: [
                { find: 'b', replaceWith: 'p' }, { find: 'd', replaceWith: 't' },
                { find: 'g', replaceWith: 'k' }, { find: 'v', replaceWith: 'f' }
            ],
            suffix: [{ type: 'verb', suffix: 'uť' }, { type: 'adj', suffix: 'ol' }],
            allowedAlphabet: 'aäbcčdďeëg-hxijk-mn-oöprsštťuüvzž'
        },
        typeLabel: { 'noun': 'Noun | Tivisubsta', 'verb': 'Verb | Vebi', 'adj': 'Adjective | Tivicadek', 'adv': 'Adverb | Avebi' },
        informalLabel: "Informal | Ejlinemodolol",
        meaningLabel: "itismek",
        grammar: {
            conj: { and: 'ja', or: 'taj', but: 'tamut', because: 'kakos', so: 'ini', if: 'jos' },
            prep: { to: 'cun', into: 'cun', towards: 'cun', from: 'änak', for: 'ťevar', in: 'an', inside: 'an', at: 'an', on: 'an', with: 'sakan' },
            otherPrep: ['of', 'by', 'about', 'over', 'under', 'through', 'after', 'around', 'between', 'near', 'during', 'without', 'against', 'across'],
            wh: { what: 'Tami', who: 'Vxo', whose: 'Vxa', why: 'Simik', how: 'Emit', which: 'Kajo' },
            whObj: { what: 'Tamis', who: 'Vxos', which: 'Kajos' },
            time: { yesterday: 'Eneil', before: 'Enen', ago: 'Enen', earlier: 'Enen', previously: 'Enen', now: 'Nit', later: 'Sutat', soon: 'Sutat' },
            adv: { very: 'Tajnerit', also: 'Oši', too: 'Oši' },
            greet: { hello: 'Češ', hi: 'Češ', goodbye: 'Vajcla', bye: 'Vajcla' },
            pron: { i: 'I', me: 'I', we: 'Ili', us: 'Ili', you: 'Un', he: 'Xan', him: 'Xan', she: 'Lan', her: 'Lan', it: 'Se', this: 'Se', that: 'Se', these: 'Ne', those: 'Ne', they: 'Ne', them: 'Ne', mine: 'Ia', ours: 'Ilia', yours: 'Una', hers: 'Lana', theirs: 'Nea', his: 'Xana', its: 'Sea' },
            poss: { my: 'Ia', our: 'Ilia', your: 'Una', his: 'Xana', her: 'Lana', its: 'Sea', their: 'Nea' },
            numw: { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 },
            modalMap: { can: 'vouť', could: 'vouť', must: 'kopakuť', should: 'isipitauť', may: 'licasaluť', might: 'licasaluť' },
            auxVerbs: { want: 'auxaluť', need: 'vetaruť', wouldLike: 'auxaluť' },
            numSuffix: { thousand: 'mal', hundred: 'hüdes', hundredOne: 'üdes' },
            suffixes: { past: 'as', future: 'us', progressive: 'in', perfect: 'on', passive: 'ak', gerund: 'ilon' },
            copula: 'suť', have: 'Onuť', exist: 'Asaolemuť',
            relative: { subj: 'ťät', obj: 'ťäti', oblique: 'ťäno', poss: 'ťäta' },
            imperativePrefix: 'so', politeSuffix: 'ivaolex', negationWord: 'ei', than: 'iku',
            possessSuffix: 'a', defaultOrder: 'SOV',
            modifierPosition: 'after', // 'before' = 前置，'after' = 后置
            adpositionPosition: 'after', // 'before' = 前置介词，'after' = 后置词
            advSuffix: 'ik', demonymSuffix: 'ujol'
        },
        tts: {
            voice: 'et-EE-KertNeural', voicePrefix: 'et-EE', rate: 0.7,
            spell: function (word) {
                if (!word) return '';
                var w = word.toLowerCase();
                if (/[iaäeëoöuü]$/.test(w)) w += w.slice(-1);
                return w.replace(/č/g, 'tš').replace(/š/g, 'š').replace(/ž/g, 'ž')
                    .replace(/ť/g, 'tšj').replace(/ď/g, 'dž').replace(/c/g, 'ts')
                    .replace(/x/g, 'h').replace(/ë/g, 'õ').replace(/r/g, 'ž');
            }
        }
    };

    // Pre-defined word augmentation from grammar tables
    (function () {
        const pd = L.suhavian.preDefinedWords[0];
        const G = L.suhavian.grammar;
        const extra = Object.assign(
            { not: G.negationWord, please: G.politeSuffix, than: G.than },
            G.conj, G.prep, G.wh, G.time, G.adv, G.pron, G.greet
        );
        Object.keys(extra).forEach(k => { if (!(k in pd)) pd[k] = extra[k]; });
    })();
})(window.Conlang = window.Conlang || {});