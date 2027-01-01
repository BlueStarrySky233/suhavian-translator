(function (NS) {
    const L = NS.languages = NS.languages || {};
    L.suhavian = {
        name: 'Suhavian | Suxavihaupux',
        baseLang: "fi",
        title: 'Suhavian Dictionary<br>Ëlasanak Suxavihaupux',
        placeholder: 'Nasa ans Piçuţ Nošan Soçatuţ cun',
        statusReady: 'Ready · Mivalol',
        searchLabel: 'Kuxa',
        noResults: 'No translations found | Taneix Nočan Talouţas',
        foundLabel: 'Talouţas $',
        translationLabel: 'translation | Nočan',
        wordCountLabel: 'Nasa',
        shortName: 'Suhavian',
        ipaMappings: {
            "a": "ä",      // 央低不圆唇元音（普通话典型 a）
            "ä": "ɛ",      // 前半低不圆唇元音
            "b": "b",      // 浊双唇塞音（保持你原有的浊音设定）
            "c": "t͡sʰ",     // 清不送气齿龈塞擦音（对应拼音 c）
            "č": "t͡ʂʰ",    // 清送气舌尖后（卷舌）塞擦音（对应拼音 ch）
            "ç": "t͡ɕ",     // 清不送气龈腭塞擦音（对应拼音 j）
            "d": "d",      // 浊齿龈塞音
            "e": "e̞",      // 前中不圆唇元音（普通话/多数语言中 e 的常见严式值）
            "ë": "ɤ",      // 后半高不圆唇元音（对应普通话单元音 e）
            "f": "f",      // 清唇齿擦音
            "g": "ɡ",      // 浊软腭塞音（标准 IPA 用单层 ɡ，不是普通 g）
            "h": ".",      // 音节分隔符（不发音；不需要显示点号可改为 ""）
            "x": "x",      // 清软腭擦音
            "i": "i",      // 前高不圆唇元音
            "j": "j",      // 硬腭近音
            "k": "k",      // 清不送气软腭塞音
            "l": "l",      // 齿龈边近音
            "m": "m",      // 双唇鼻音
            "n": "n",      // 齿龈鼻音
            "o": "ɔ",      // 后半低圆唇元音
            "ö": "œ",      // 前半低圆唇元音
            "p": "p",      // 清不送气双唇塞音
            "ż": "ʐ",      // 舌尖后（卷舌）近音（拼音 r 的严式音标，擦音成分弱时写作 ɻ；偏强摩擦则保持 ʐ）
            "s": "s",      // 清齿龈擦音
            "š": "ʂ",      // 清舌尖后（卷舌）擦音（对应拼音 sh）
            "ş": "ɕ",      // 清龈腭擦音（对应拼音 x）
            "t": "t",      // 清不送气齿龈塞音
            "ţ": "t͡ɕʰ",    // 清送气龈腭塞擦音（对应拼音 q）
            "u": "u",      // 后高圆唇元音
            "ü": "y",      // 前高圆唇元音
            "v": "v",      // 浊唇齿擦音
            "z": "z",      // 浊齿龈擦音
            "ž": "t͡ʂ",     // 清不送气舌尖后（卷舌）塞擦音（对应拼音 zh）
            "-": " "       // 词间/短语分隔空格
        },
        firstOrthography: w => w.charAt(0).toUpperCase() + w.substring(1),
        secondOrthography: () => "",
        preDefinedWords: [{
            "i": "i", "me": "i", "my": "ia", "we": "ili", "our": "ilia", "ours": "ilia",
            "you": "un", "your": "una", "yours": "una", "they": "ne", "their": "nea", "theirs": "nea",
            "he": "xan", "it": "şe", "she": "lan", "his": "xana", "her": "lana", "its": "şea", "hers": "lana",
            "hi": "çikok", "hello": "çikok", "bye": "Vajcla", "goodbye": "Vajcla",
            "zero": "nul", "one": "ans", "two": "coj", "three": "dvej", "four": "apoż", "five": "vif",
            "six": "šek", "seven": "čem", "eight": "oxt", "nine": "nef", "ten": "des",
            "hundred": "üdes", "thousand": "mal", "to": "cun", "am": "suţ", "is": "suţ", "are": "suţ",
            "was": "suţ", "were": "suţ", "be": "suţ", "been": "suţ", "being": "suţ",
            "of": "voż", "in": "an"
        }],
        cutResult: { "mine": "noun" },
        numbers: {
            0: 'bog', 1: 'şan', 2: 'këm', 3: 'täx', 4: 'pöš', 5: 'veš', 6: 'čug', 7: 'mox', 8: 'żot', 9: 'xiš', 10: 'dup',
            20: 'këmput', 30: 'täxaput', 40: 'pöšaput', 50: 'vešaput',
            60: 'čugaput', 70: 'moxaput', 80: 'żotaput', 90: 'xišaput',
            100: 'gus', 1000: 'gotan'
        },
        teens: { 11: 'şandup', 12: 'këmdup', 13: 'täxadup', 14: 'pöšadup', 15: 'vešadup', 16: 'čugadup', 17: 'moxadup', 18: 'żotadup', 19: 'xišadup' },
        phonology: {
            consonantsForDegemination: 'bcčdfgklhjmnpżsşçštţvzžx',
            // Proper names keep the retroflex rhotic as ż; otherwise Randy
            // would lose r and surface as Andi.
            properNameReplacements: [
                { find: 'r', replaceWith: 'ż' },
                { find: 'y', replaceWith: 'i' }, { find: 'q', replaceWith: 'kv' },
                { find: 'j', replaceWith: 'ž' }, { find: 'x', replaceWith: 'ks' },
                { find: 'f', replaceWith: 'v' }, { find: 'sh', replaceWith: 'š' },
                { find: 'ch', replaceWith: 'č' }, { find: 'zh', replaceWith: 'ž' },
                { find: 'h', replaceWith: 'x' }, { find: 'w', replaceWith: 'v' }
            ],
            simpleReplacements: [
                { find: 'sz', replaceWith: 's' }, { find: 'ir', replaceWith: 'ël' }, { find: 'r', replaceWith: 'ż' }, { find: 'z', replaceWith: 'ž' }, { find: 'q', replaceWith: 'k' },
                { find: 'w', replaceWith: 'v' }, { find: 'dh', replaceWith: 'd' },
                { find: 'y', replaceWith: 'i' }, { find: 'uo', replaceWith: 'o' }, { find: 'šl', replaceWith: 'šel' },
                { find: 'ai', replaceWith: 'aj' }, { find: 'ua', replaceWith: 'au' },
                { find: 'eu', replaceWith: 'je' }, { find: 'ţiu', replaceWith: 'ču' }, { find: 'iu', replaceWith: 'u' },
                { find: 'ţi', replaceWith: 'ti' }, { find: 'h', replaceWith: 'x' }, { find: 'ue', replaceWith: 'ü' },
                { find: 'uü', replaceWith: 'ü' }, { find: 'oe', replaceWith: 'ö' }, { find: 'oö', replaceWith: 'ö' },
                { find: 'ae', replaceWith: 'ä' }, { find: 'aä', replaceWith: 'ä' }, { find: 'xl', replaceWith: 'xil' }
            ],
            contextualRules: [
                { pattern: /s([iäöü])/g, replaceWith: 'ş$1' },
                { pattern: /g([iäöü])/g, replaceWith: 'ç$1' },
                { pattern: /t([iäöü])/g, replaceWith: 'ţ$1' }, { pattern: /i([aeouäöüë])/g, replaceWith: 'ic$1' },
                { pattern: /e([aeouäöüë])/g, replaceWith: 'ej$1' }, { pattern: /([bdklštţv])e/g, replaceWith: '$1je' },
                { pattern: /h([bčddfgjklmnprštţvwzž])/g, replaceWith: '$1' },
                { pattern: /([aäbcčddeëghijkmnoöprsštţuüvjzž])h/g, replaceWith: '$1' },
                { pattern: /č([aeouäöüë])č/g, replaceWith: 'č$1š' },
                { pattern: /([aeouäöüë])s([bčddfgjklmnprštţvwzž])/g, replaceWith: '$1š' },
                { pattern: /([ouäöë])k/g, replaceWith: '$1č' }, { pattern: /c([ouäöë])/g, replaceWith: 'č$1' },
                { pattern: /([bčddfgklmnprštţvwzž])j/g, replaceWith: '$1' },
                { pattern: /([jţcčszvbpm])a([ji])/g, replaceWith: '$1ä$2' },
                { pattern: /([jţcszvbpmlžd])ou/g, replaceWith: '$1öu' },
                { pattern: /([aeouäöüë])i/g, replaceWith: '$1j' },
            ],
            syncope: { minWordLength: 4, vowelsToDrop: 'ui', consonantSet: 'bčddfgjlmnpsşçštţvzž' },
            finalDevoicing: [
                { find: 'b', replaceWith: 'p' }, { find: 'd', replaceWith: 't' },
                { find: 'g', replaceWith: 'k' }, { find: 'v', replaceWith: 'f' }
            ],
            finalLimitations: [
                { pattern: /([aieouäöüë])[aieouäöüë]([aieouäöüë])/gi, replaceWith: '$1j$2' },
                { pattern: /(?<=\p{L})c\b/gu, replaceWith: 'ci' }
            ],
            suffix: [{ type: 'verb', suffix: 'uţ' }, { type: 'adj', suffix: 'ol' }],
            allowedAlphabet: 'aäbcčdeëfghxijkmnoöpżsşçštţuüvzž'
        },
        typeLabel: { 'noun': 'Noun | Tivisuta', 'verb': 'Verb | Veżbi', 'adj': 'Adjective | Tivicadek', 'adv': 'Adverb | Aveżbi' },
        informalLabel: "Informal | Eiosamotol",
        meaningLabel: "Itimeżk",
        grammar: {
            conj: { and: 'alt', or: 'taj', but: 'tamut', because: 'kakos', so: 'ini', if: 'jos' },
            prep: { to: 'cun', into: 'cun', towards: 'cun', from: 'änak', since: 'änak', for: 'ţevaż', in: 'an', inside: 'an', at: 'an', on: 'an', over: 'läde', under: 'lal', about: 'tojatice', with: 'sakan', before: 'enen', after: 'ejenak', between: 'lavali' },
            otherPrep: ['of', 'by', 'through', 'around', 'near', 'during', 'without', 'against', 'across'],
            wh: { what: 'Tami', who: 'Vjo', whose: 'Vja', why: 'Simik', how: 'Emit', which: 'Kajo' },
            whObj: { what: 'Tamis', who: 'Vjos', which: 'Kajos' },
            time: { yesterday: 'Eneil', before: 'Enen', ago: 'Enen', earlier: 'Enen', previously: 'Enen', now: 'Nit', later: 'Sutat', soon: 'Sutat' },
            adv: { very: 'Tajneżit', also: 'Oši', too: 'Oši' },
            greet: { hello: 'çikok', hi: 'çikok', goodbye: 'Vajcla', bye: 'Vajcla' },
            pron: { i: 'I', me: 'I', we: 'Ili', us: 'Ili', you: 'Un', he: 'Xan', him: 'Xan', she: 'Lan', her: 'Lan', it: 'şe', this: 'Klosk', that: 'Kloskau', these: 'Klom', those: 'Klomau', they: 'Ne', them: 'Ne', mine: 'Ia', ours: 'Ilia', yours: 'Una', hers: 'Lana', theirs: 'Nea', his: 'Xana', its: 'şea', nobody: 'Akuč', 'no one': 'Akuč' },
            poss: { my: 'Ia', our: 'Ilia', your: 'Una', his: 'Xana', her: 'Lana', its: 'şea', their: 'Nea' },
            numw: { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 },
            modalMap: { can: 'vouţ', could: 'vouţ', would: 'vouţ', must: 'kopakuţ', should: 'isipitauţ', may: 'licasaluţ', might: 'licasaluţ' },
            auxVerbs: { want: 'auxaluţ', need: 'vetażuţ', wouldLike: 'auxaluţ' },
            numSuffix: { thousand: 'gotan', hundred: 'gus', hundredOne: 'gus', hundredBound: 'hus' },
            numJoin: 'a',
            numJoinDirect: 'nm',
            suffixes: { past: 'as', future: 'us', progressive: 'in', perfect: 'on', passive: 'ak', gerund: 'ilon' },
            copula: 'suţ', have: 'Onuţ', exist: 'Asaolemuţ',
            relative: { subj: 'ţät', obj: 'ţäti', oblique: 'ţäno', poss: 'ţäta' },
            imperativePrefix: 'so', politeSuffix: 'ivaolex', negationWord: 'ei', than: 'iku',
            prefixes: { re: "mo", un: 'ei', dis: 'pata', in: 'ei', im: 'ei', il: 'ei', ir: 'ei', non: 'ei', anti: 'pata', over: 'läde', under: 'lal' },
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
                    .replace(/ţ/g, 'tšj').replace(/c/g, 'ts')
                    .replace(/x/g, 'h').replace(/ë/g, 'õ').replace(/ż/g, 'ž')
                    .replace(/ş/g, 's').replace(/ç/g, 'ts');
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