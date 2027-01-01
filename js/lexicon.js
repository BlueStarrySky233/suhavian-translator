(function (NS) {
    const {
        translate, isCommonNoun, isProperNoun, verbFormInfo, nlpLemma
    } = NS;
    const { removeFinalConsonant } = NS;
    const { applyPhonology, applyFinalLimitations } = NS;

    const lexCache = new Map();
    const fiCache = new Map();
    const PLURAL_DEBUG = typeof location !== 'undefined' &&
        /[?&]pluralDebug=1/.test(location.search);

    async function fiRoot(w, lang) {
        const k = lang.shortName + '|' + w;
        if (!fiCache.has(k)) {
            const t = await translate(w, lang.baseLang);
            fiCache.set(k, t ? t.toLowerCase().replace(/[^a-zäö]/g, '') : null);
        }
        return fiCache.get(k);
    }

    const VOWEL = /[aäeëiíoöuü]/i;

    // 两个词形直接拼接时，元音相遇插入 h：Läde + ičoażf → Lädehičoażf。
    function joinWordParts(left, right) {
        if (!left || !right) return String(left || '') + String(right || '');
        const l = String(left);
        const r = String(right);
        return VOWEL.test(l.charAt(l.length - 1)) && VOWEL.test(r.charAt(0))
            ? l + 'h' + r
            : l + r;
    }

    async function relatedScore(word, stem, lang) {
        if (stem.length < 4) return 0;
        const a = await fiRoot(word, lang), b = await fiRoot(stem, lang);
        if (!a || !b || b === stem.toLowerCase() || a === word.toLowerCase()) return 0;
        var n = 0;
        while (n < a.length && n < b.length && a[n] === b[n]) n++;
        return n >= 4 ? n : 0;
    }

    const ADJ_RULES = [
        { suf: 'ial', reps: ['y', ''] }, { suf: 'ical', reps: ['y', ''] }, { suf: 'ic', reps: ['y', ''] },
        { suf: 'al', reps: ['', 'e'] }, { suf: 'ous', reps: ['', 'e', 'y'] }, { suf: 'ive', reps: ['', 'e'] }, { suf: 'ful', reps: [''] }
    ];

    // 通用 demonym 后缀规则 —— 绝不硬编码国家名
    // 候选按「最可能正确」的顺序排列
    const DEMONYM_RULES = [
        // chinese → china / chin ; japanese → japan ; vietnamese → vietnam
        {
            suf: 'ese', candidates: s => {
                const c = [];
                if (s.length >= 3) c.push(s + 'a');           // chin → china
                c.push(s);                                    // japan
                c.push(s + 'ia');
                if (s.endsWith('n') && s.length > 3) c.push(s.slice(0, -1));
                if (s.length >= 4) c.push(s.slice(0, -1) + 'a');
                return c;
            }
        },
        // russian → russia ; italian → italia / ital ; canadian → canada
        { suf: 'ian', candidates: s => [s + 'a', s + 'ia', s, s + 'y', s + 'ium'] },
        // european → europe ; chilean → chile
        { suf: 'ean', candidates: s => [s + 'e', s, s + 'a', s + 'ia'] },
        // american → america ; mexican → mexico ; german → germany
        {
            suf: 'an', candidates: s => {
                const c = [s + 'a', s + 'ia', s + 'y', s + 'o', s];
                if (s.endsWith('ic')) c.unshift(s.slice(0, -2) + 'o', s.slice(0, -2));
                return c;
            }
        },
        // english → england ; spanish → spain ; irish → ireland
        { suf: 'ish', candidates: s => [s + 'and', s + 'a', s + 'ia', s + 'e', s] },
        // israeli → israel ; saudi → saudi
        { suf: 'i', candidates: s => [s, s + 'a', s + 'ia'] }
    ];

    function adjSuffixOf(lang) {
        const s = lang.phonology.suffix.find(x => x.type === 'adj');
        return s ? s.suffix : 'ol';
    }

    // 民族/国籍形容词后缀（默认 -ujol）。
    // 每个语言都可以在 grammar.demonymSuffix 里单独设置，
    // 例如 suhavian.js / tinving.js 的 grammar.demonymSuffix。
    function demonymSuffixOf(lang) {
        const g = lang.grammar || {};
        return g.demonymSuffix != null ? g.demonymSuffix : 'ujol';
    }

    /**
     * 尝试把候选国家名变成 conlang 形式。
     * 1. 优先走正常 lexBuild（翻译 + 音变）
     * 2. 若翻译失败，则强制把候选当专有名词做音变（fallback）
     */
    async function tryCountryForm(cand, lang) {
        const b = await NS.lexBuild(cand.toLowerCase(), 'noun', true, lang);
        if (!b.failed && b.form && !b.form.startsWith('[')) {
            return b;
        }
        // Fallback：翻译失败时，直接把候选当专有名词过音变
        try {
            const forcedRoot = '*' + cand.charAt(0).toUpperCase() + cand.slice(1).toLowerCase();
            const form = applyPhonology(forcedRoot, 'noun', lang);
            if (form && form.length > 1 && !form.startsWith('[')) {
                return {
                    form: form,
                    trail: [cand + ' (' + form + ' · fallback)'],
                    derived: false,
                    failed: false
                };
            }
        } catch (e) { /* ignore */ }
        return null;
    }

    async function derive(word, pos, lang) {
        var base;
        const gr = lang.grammar || {};
        const lowerWord = word.toLowerCase();

        // 英语否定前缀不在这里拆；整词翻译优先，只有整词翻译失败才在
        // buildWord 末尾回退到 deriveNegativePrefix。

        // ---------- 名词 -ization ----------
        if (pos === 'noun' && /i[sz]ation$/.test(lowerWord)) {
            base = await NS.lexBuild(lowerWord.replace(/i[sz]ation$/, 'ize'), 'verb', false, lang);
            if (base.derived) {
                const suf = (gr.suffixes && gr.suffixes.gerund) || 'ilon';
                return {
                    form: base.form + suf,
                    trail: base.trail.concat(word + ' (' + base.form + suf + ')'),
                    derived: true
                };
            }
        }

        // ---------- 动词 -ize ----------
        if (pos === 'verb' && /i[sz]e$/.test(lowerWord)) {
            const stem = lowerWord.slice(0, -3);
            if (await relatedScore(lowerWord, stem, lang)) {
                const sp = /(al|ial|ic|ous|ive|ern|ar)$/.test(stem) ? 'adj' : 'noun';
                base = await NS.lexBuild(stem, sp, false, lang);
                if (!base.failed) {
                    const suf = lang.phonology.suffix[0].suffix;
                    return {
                        form: base.form + suf,
                        trail: base.trail.concat(word + ' (' + base.form + suf + ')'),
                        derived: true
                    };
                }
            }
        }

        // ---------- 通用 demonym（核心修复）----------
        // 不依赖任何国家名硬编码表。
        // 名词和形容词都要走这里：Chinese 应先切成 China + -ese 再派生为 Kinaujol，
        // 而不是把整词当专名做音译（Činese）。
        if (pos === 'adj' || pos === 'noun') {
            const demSuf = demonymSuffixOf(lang);
            let nounDemon = null;
            for (const rule of DEMONYM_RULES) {
                if (!lowerWord.endsWith(rule.suf)) continue;
                if (lowerWord.length <= rule.suf.length + 2) continue;

                // 名词只有被识别为民族/国籍词时才做切分，避免 polish、finish、
                // historian 之类以 -ish / -ian 结尾的普通名词被误派生。
                if (pos === 'noun') {
                    if (nounDemon === null) {
                        nounDemon = isProperNoun(lowerWord) ||
                            (typeof NS.isDemonymWord === 'function' && NS.isDemonymWord(lowerWord));
                    }
                    if (!nounDemon) continue;
                }

                const stem = lowerWord.slice(0, -rule.suf.length);
                const rawCands = rule.candidates(stem);

                const seen = new Set();
                const ordered = [];
                for (const c of rawCands) {
                    const k = c.toLowerCase();
                    if (c.length < 3 || seen.has(k)) continue;
                    seen.add(k);
                    ordered.push(c);
                }

                // 优先尝试能识别为国家名的候选：chinese → china，japanese → japan。
                const countries = ordered.filter(c =>
                    typeof NS.isCountryName === 'function' && NS.isCountryName(c));
                const ranked = countries.concat(ordered.filter(c => !countries.includes(c)));

                for (const cand of ranked) {
                    const country = await tryCountryForm(cand, lang);
                    if (country) {
                        return {
                            form: country.form + demSuf,
                            trail: (country.trail || []).concat(word + ' (' + country.form + demSuf + ')'),
                            derived: true
                        };
                    }
                }
            }
        }

        // ---------- 普通形容词后缀派生 ----------
        if (pos === 'adj') {
            const suf = adjSuffixOf(lang);
            for (const rule of ADJ_RULES) {
                if (!lowerWord.endsWith(rule.suf)) continue;
                const root = lowerWord.slice(0, -rule.suf.length);
                for (const rep of rule.reps) {
                    const stem = root + rep;
                    if (await relatedScore(lowerWord, stem, lang)) {
                        base = await NS.lexBuild(stem, 'noun', false, lang);
                        if (!base.failed) {
                            return {
                                form: base.form + suf,
                                trail: base.trail.concat(word + ' (' + base.form + suf + ')'),
                                derived: true
                            };
                        }
                    }
                }
            }
        }
        return null;
    }

    // 所有词都先切分，再查语言配置的前缀表。只有切出的第一个构件命中配置时
    // 才使用“配置前缀 + 词根”的派生；否则回退整词翻译。
    async function deriveNegativePrefix(word, pos, lang) {
        if (typeof NS.segmentWord !== 'function') return null;
        const lowerWord = String(word || '').toLowerCase();
        const prefixMap = (lang.grammar && lang.grammar.prefixes) || {};
        const parts = await NS.segmentWord(lowerWord);
        if (!Array.isArray(parts) || parts.length < 2) return null;
        const prefix = String(parts[0]).toLowerCase();
        if (!Object.prototype.hasOwnProperty.call(prefixMap, prefix)) return null;
        const stem = parts.slice(1).join('');
        if (!stem) return null;
        const stemBase = await NS.lexBuild(stem, pos, false, lang);
        if (stemBase.failed || !stemBase.form || stemBase.form.startsWith('[')) return null;
        const prefixForm = String(prefixMap[prefix]);
        const stemForm = stemBase.form.charAt(0).toLowerCase() + stemBase.form.slice(1);
        const combinedForm = joinWordParts(prefixForm, stemForm);
        return {
            form: combinedForm,
            trail: stemBase.trail.concat(word + ' (' + parts.join(' + ') + ' → ' + prefixForm + ' + ' + stemBase.form + ')'),
            derived: true
        };
    }

    NS.lexBuild = async function (lemma, pos, proper, lang) {
        const key = lang.shortName + '|' + lemma + '|' + pos + '|' + (proper ? 1 : 0);
        if (lexCache.has(key)) return lexCache.get(key);
        const b = await NS.buildWord(lemma, pos, proper, lang);
        if (!b) return { form: '[' + lemma + ']', trail: [], failed: true };
        const res = {
            form: b.conlang,
            trail: b.trail && b.trail.length ? b.trail : [lemma + ' (' + b.conlang + ')'],
            derived: !!(b.trail && b.trail.length)
        };
        lexCache.set(key, res);
        return res;
    };
    NS.buildWord = async function (word, type, forceProper, lang, options = {}) {
        const sourceWord = word;
        // 封闭类词：有固定词形才走 override；没有固定词形继续正常翻译。
        const ov = lang && String(lang.shortName || '').toLowerCase() === 'suhavian' && NS.overrides && NS.overrides[String(word).toLowerCase()];
        if (ov && ov.form) {
            return {
                conlang: ov.form,
                trail: [sourceWord + ' (' + ov.form + ')'],
                type: type || 'noun',
                override: true,
                provisional: !!ov.provisional
            };
        }
        // 国名/专名即使是 -s 结尾也不做单复数变换（如 Philippines、Smiths）。
        // 民族词（Americans 等）仍按普通复数处理。
        const countryName = typeof NS.isCountryName === 'function' && NS.isCountryName(word);
        const demonymWord = typeof NS.isDemonymWord === 'function' && NS.isDemonymWord(word);
        const properName = (isProperNoun(word) || forceProper) && !demonymWord;
        // 城市名、人名等普通专名：不找词根，直接按目标语言音变。
        // 国家名保留原来的翻译/派生逻辑（China → Kina → Kinaujol）。
        // Unconfirmed country names are treated as ordinary proper nouns.
        const directProper = type === 'noun' && (isProperNoun(word) || forceProper) && !countryName && !demonymWord;

        // 英文复数输入：必须先真正变成单数，再用单数词根构建，
        // 最后才在 finish 里走目标语言的 pluralize。
        let isPluralInput = false;

        if (type === 'noun' && !forceProper && !countryName && !properName) {
            const singular = typeof NS.singularizeNoun === 'function'
                ? NS.singularizeNoun(word)
                : NS.nlpLemma(word, 'noun');
            if (singular && singular.toLowerCase() !== word.toLowerCase()) {
                isPluralInput = true;
                word = singular;
            }
            if (PLURAL_DEBUG) console.log('[plural]', sourceWord, '→ singular:', word, '| isPlural:', isPluralInput);
        }

        // 统一的 noun 收尾：派生、翻译、专名兜底等所有返回路径都经过这里，
        // 避免 derive 提前 return 时漏掉复数后缀。
        const finish = function (result) {
            if (!result || !isPluralInput || result.type !== 'noun' ||
                !lang.grammar || typeof lang.grammar.pluralize !== 'function') {
                return result;
            }
            try {
                const plural = lang.grammar.pluralize(result.conlang);
                if (plural) {
                    // pluralize 可能返回全小写；保留原词首字母大小写，
                    // 否则句首的复数名词会被 sentenceOrthography 降成小写。
                    const upper = result.conlang.charAt(0) !== result.conlang.charAt(0).toLowerCase();
                    const form = upper ? plural.charAt(0).toUpperCase() + plural.slice(1) : plural;
                    const trail = Array.isArray(result.trail) && result.trail.length
                        ? result.trail.slice() : [];
                    if (trail.length) trail.push(sourceWord + ' (' + form + ')');
                    if (PLURAL_DEBUG) console.log('[plural]', result.conlang, '→', form);
                    return Object.assign({}, result, { conlang: form, trail, plural: true, singular: word });
                }
            } catch (e) { }
            return result;
        };


        // 专名直接音变：不 derive、不 translate，避免 shanghai → shangha + -ski。
        // 音变按读音归并（手册 14.20），见 js/proper-names.js。
        if (directProper) {
            const form = (typeof global !== 'undefined' && global.transliterateProper)
                ? global.transliterateProper(word)
                : (typeof window !== 'undefined' && window.transliterateProper)
                    ? window.transliterateProper(word)
                    : applyPhonology('*' + word, 'noun', lang);
            return {
                conlang: form,
                trail: [sourceWord + ' (' + form + ')'],
                isProper: true,
                type: 'noun'
            };
        }

        // Resolve authored and compiled vocabulary before generating a new
        // form. Both dictionary lookup and sentence translation use this path.
        const variantKey = word.toLowerCase() + '#' + type;
        if (lang.shortName === 'Suhavian' && NS.lexVariants?.[variantKey]) {
            const form = applyFinalLimitations(NS.lexVariants[variantKey], lang);
            return finish({ conlang: form, trail: [word + ' (' + form + ')'], type, isProper: false });
        }

        if (NS.offlineForms && lang.shortName === 'Suhavian') {
            const entry = NS.offlineForms.get(word.toLowerCase() + '#' + type) ||
                (countryName && NS.offlineForms.get(word.toLowerCase() + '#proper'));
            if (entry) return finish({ conlang: entry.form, trail: entry.trail, type });
        }
        // 以下为原有逻辑...
        // 所有词先经过 Index-Translate 切分；命中 grammar.prefixes 才派生。
        const dp = await deriveNegativePrefix(word, type, lang);
        if (dp) return finish({ conlang: dp.form, trail: dp.trail, isProper: false, type });

        if (type === 'adv' && /ly$/.test(word) && word.length > 4) {
            // ...
            const suf = (lang.grammar && lang.grammar.advSuffix) || 'ik';
            const adj = await NS.buildWord(word.replace(/ily$/, 'y').replace(/ly$/, ''), 'adj', false, lang, options);
            if (adj) return {
                conlang: adj.conlang + suf,
                trail: (adj.trail || []).concat(word + ' (' + adj.conlang + suf + ')'),
                isProper: false, type
            };
        }

        if (type === 'verb') {
            const info = verbFormInfo(word);
            if (info && info.stem && info.stem !== word.toLowerCase()) {
                const base = await NS.buildWord(info.stem, 'verb', forceProper, lang, options);
                if (base) {
                    const S = lang.grammar.suffixes;
                    if (info.kind === 'past' || info.kind === 'participle')
                        return { conlang: base.conlang + S.past, trail: (base.trail || []).concat(word + ' (' + base.conlang + S.past + ')'), isProper: false, type: 'verb' };
                    if (info.kind === 'gerund' || info.kind === 'progressive')
                        return { conlang: base.conlang + S.progressive, trail: (base.trail || []).concat(word + ' (' + base.conlang + S.progressive + ')'), isProper: false, type: 'verb' };
                    if (info.kind === 'present3sg' || info.kind === 'finite')
                        return { conlang: base.conlang, trail: (base.trail || []).concat(word + ' (' + base.conlang + ')'), isProper: false, type: 'verb' };
                }
            }
        }

        if (type !== 'adv') {
            const d = await derive(word, type, lang);
            if (d) return finish({ conlang: d.form, trail: d.trail, isProper: false, type });
        }

        const generateHash = (string) => {
            let hash = 0;
            for (const char of string) {
                hash = (hash << 5) - hash + char.charCodeAt(0);
                hash |= 0; // Constrain to 32bit integer
            }
            return hash;
        };

        const digitsToLetters = (num, letters, consonants, minLen, maxLen) => {
            const key = String(num).trim();
            if (!/^-?\d+$/.test(key)) throw new Error("num must be an integer");
            if (!Number.isInteger(minLen) || !Number.isInteger(maxLen) || minLen < 1 || maxLen < minLen) {
                throw new Error("need integers with 1 <= minLen <= maxLen");
            }

            const pool = [...new Set(letters)];
            const cons = pool.filter(ch => consonants.includes(ch));
            const vowels = pool.filter(ch => !consonants.includes(ch));
            if (!cons.length || !vowels.length) {
                throw new Error("letters needs at least one consonant and one vowel");
            }

            const random = seededRandom(key);
            const pick = list => list[Math.floor(random() * list.length)];

            const length = minLen + Math.floor(random() * (maxLen - minLen + 1));
            let useConsonant = random() < 0.75; // most words start with a consonant
            let word = "";

            while (word.length < length) {
                let ch = pick(useConsonant ? cons : vowels);
                // avoid repeats such as "lala" where there is another choice
                for (let i = 0; i < 5 && ch === word[word.length - 2]; i++) {
                    ch = pick(useConsonant ? cons : vowels);
                }
                word += ch;
                useConsonant = !useConsonant; // alternating keeps it readable
            }

            return word;
        }

        /** Seeded random generator: FNV-1a hash of the text, then mulberry32. */
        const seededRandom = (text) => {
            let seed = generateHash(generateHash(text).toString());
            for (const ch of text) {
                seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
            }
            return function () {
                seed = (seed + 0x6d2b79f5) | 0;
                let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
                t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
                return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
            };
        }


        var translatedText = (options && options.pivot)
            ? String(options.pivot)
            : await translate(word, lang.baseLang, null, { listSenses: false });
        if (!translatedText && lang.shortName === 'Suhavian' && NS.backupForms) {
            const form = NS.backupForms[word.toLowerCase() + '#' + type];
            if (form) return finish({ conlang: form, trail: [], type });
        }
        if (!translatedText && lang.shortName === 'Suhavian' && NS.offlinePivots && ['noun','adv','adj','verb'].includes(type)) {
            // Same lemma, different part of speech. Rebuild from the stored Finnish stem.
            const pivot = NS.offlinePivots.get(word.toLowerCase());
            if (pivot) {
                let stem = pivot.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
                if (type === 'verb' && stem.endsWith('ni')) stem = stem.slice(0,-2);
                if (stem) return finish({ conlang: applyPhonology(stem, type, lang), trail: [], type });
            }
        }
        if (!translatedText && type === 'adj' && lang.shortName === 'Suhavian') {
            // Reuse known stems only. Do not split arbitrary words that merely
            // start with the same letters as a negative prefix.
            const known = stem => NS.offlineForms?.has(stem+'#adj') || NS.backupForms?.[stem+'#adj'];
            const lemma = /ed$/.test(word) && NS.nlpLemma(word,'verb');
            if (lemma && lemma !== word && known(lemma)) return NS.buildWord(lemma,type,false,lang,options);
            const stem = word.slice(2);
            if (word.startsWith('un') && known(stem) && lang.grammar.prefixes?.un) {
                const b = await NS.lexBuild(stem,type,false,lang);
                if (!b.failed) return {
                    conlang:joinWordParts(lang.grammar.prefixes.un,b.form.toLowerCase()),
                    trail:b.trail.concat(word + ' (un + ' + stem + ')'),type
                };
            }
        }
        if (!translatedText) return null;

        var isCommon = await isCommonNoun(word);
        var salt = digitsToLetters(
            generateHash(translatedText), 
            lang.phonology.allowedAlphabet, 
            lang.phonology.consonantsForDegemination, 
            Math.ceil(translatedText.length / 2), 
            translatedText.length)
        if (translatedText.length <= 5 && !isCommon && !isProperNoun(word)) 
            translatedText = translatedText.substring(generateHash(translatedText) % translatedText.length) + salt

        var root = translatedText.replaceAll(' ', '').toLowerCase();

        if (type === 'verb' && root.endsWith('ni')) root = root.slice(0, -2);
        root = root.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zäöüë]/g, '');


        if (root.endsWith("lainen")) {
            const core = root.slice(0, -"lainen".length);
            if (core.length > 2) {
                const shortened = core.replace(/([aeiouäöüë])\1+/gi, '$1');
                root = shortened + "uj";
                isCommon = true;
                type = "adj";
            }
        }

        if (isProperNoun(word)) {
            root = "*" + word;
        } else if (isCommon) {
            root = "&" + root;
        }

        const finalConlang = applyPhonology(root, type, lang);

        return finish({
            conlang: finalConlang,
            trail: [],
            isProper: false,
            isCommon: isCommon,
            type: type
        });
    };

    NS.translateSingleWord = async function (word, type, lang, sourceWord, options = {}) {
        try {
            var source = sourceWord || word;
            const countryName = typeof NS.isCountryName === 'function' && NS.isCountryName(source);
            const demonymWord = typeof NS.isDemonymWord === 'function' && NS.isDemonymWord(source);
            // Compromise does not always tag a standalone capitalized name as
            // ProperNoun. Treat an unconfirmed capitalized noun as an ordinary
            // proper noun, unless it is a confirmed country/demonym.
            const properNoun =
                type === 'noun' &&
                !countryName &&
                !demonymWord &&
                typeof NS.isProperNoun === 'function' &&
                NS.isProperNoun(source);
            if (window.nlp && !NS.detectPOSExistence(word, type)) {
                // games 这类词可能被标成动词；只要它确实能单数化成名词，就仍走名词路径。
                const pluralNoun = type === 'noun' &&
                    typeof NS.isPluralNoun === 'function' && NS.isPluralNoun(source);
                if (!pluralNoun && !properNoun) return null;
            }
            const b = properNoun
                ? await NS.buildWord(source, type, true, lang, options)
                : await NS.buildWord(word, type, false, lang, options);
            if (!b) return null;
            return { english: word, conlang: b.conlang, type: b.type, isProper: b.isProper, trail: b.trail, plural: !!b.plural, singular: b.singular, sense: options && options.sense ? options.sense : null };
        } catch (e) { return null; }
    };

    NS.lookupWord = async function (word, lang) {
        if (!word.trim()) return null;
        const source = word.trim();
        const clean = source.toLowerCase();
        const posOrder = ['noun', 'verb', 'adj', 'adv'];

        const senseType = (pos) => {
            const p = String(pos || '').toLowerCase();
            if (/\badverb\b|\badverbial\b|副词/.test(p)) return 'adv';
            if (/\badjective\b|\badjectival\b|形容词/.test(p)) return 'adj';
            if (/\bverb\b|动词/.test(p)) return 'verb';
            if (/\bnoun\b|名词/.test(p)) return 'noun';
            return '';
        };

        let results = [];
        const canUseSenses = !!(NS.INDEX_TRANSLATE && NS.INDEX_TRANSLATE.useFullSenses) &&
            !NS.offlineForms &&
            !/\s/.test(clean) &&
            !(typeof NS.isProperNoun === 'function' && NS.isProperNoun(clean)) &&
            typeof NS.translateSenses === 'function';

        if (canUseSenses) {
            const all = await NS.translateSenses(clean, lang.baseLang);
            const usable = Array.isArray(all) ? all.filter(x => x && x.translation) : [];
            if (usable.length) {
                // 每个义项单独构建词形；同一个义项不会和其他义项合并。
                for (const item of usable) {
                    const type = senseType(item.sense && item.sense.pos);
                    const types = type ? [type] : posOrder;
                    for (const t of types) {
                        const r = await NS.translateSingleWord(clean, t, lang, source, {
                            pivot: item.translation,
                            sense: item.sense
                        });
                        if (r) results.push(r);
                    }
                }
            }
        }

        if (!results.length) {
            results = (await Promise.all(
                posOrder.map(t => NS.translateSingleWord(clean, t, lang, source))
            )).filter(Boolean);
        }

        const displayVerb = form => {
            if (!form) return form;
            const str = String(form);
            return /[ue]ţ$/.test(str) ? str.slice(0, -1) + 't' : str;
        };
        const suh = String(lang.shortName || '').toLowerCase() === 'suhavian';
        const caseForType = (form, type) => {
            if (!form || !suh) return form;
            const str = String(form);
            return type === 'noun' ? str.charAt(0).toUpperCase() + str.slice(1) : str.charAt(0).toLowerCase() + str.slice(1);
        };
        const valid = results.filter(r => r !== null).map(r => {
            let conlang = caseForType(r.conlang, r.type);
            if (r.type === 'verb') conlang = displayVerb(conlang);
            return { ...r, conlang };
        });
        if (valid.length === 0)
            return { english: clean, error: 'No translations found for any POS', results: [] };
        return { english: clean, error: null, results: valid };
    };

    NS.numberToConlang = function (num, formal, lang) {
        if (formal === undefined) formal = true;
        const NUMBERS = lang.numbers, TEENS = lang.teens;
        const NS2 = lang.grammar.numSuffix || { thousand: 'mal', hundred: 'hüdes', hundredOne: 'üdes' };

        if (num === 0) return NUMBERS[0];
        if (num < 0) return 'neg ' + NS.numberToConlang(Math.abs(num), formal, lang);
        if (!Number.isInteger(num)) return num.toString();

        const parts = [];
        var n = num;
        // 苏哈维语数词连接规则：元音结尾或鼻音 n/m 结尾直接连；其他辅音结尾加连接元音 a。
        const JOIN = lang.grammar && lang.grammar.numJoin;
        const DIRECT = (lang.grammar && lang.grammar.numJoinDirect) || '';
        const combine = (base, suf) => (JOIN === undefined)
            ? removeFinalConsonant(base) + suf
            : base + (/[aeiou\u00e4\u00f6\u00fc\u00eb]$/.test(base) || (DIRECT && DIRECT.includes(base.slice(-1))) ? '' : JOIN) + suf;
        if (n >= 1000) {
            const th = Math.floor(n / 1000);
            if (th === 1) parts.push(NS2.thousand);
            else parts.push(combine(NS.numberToConlang(th, formal, lang), NS2.thousand));
            n %= 1000;
        }
        if (n >= 100) {
            const h = Math.floor(n / 100);
            if (h === 1) parts.push(NS2.hundredOne);
            else parts.push(combine(NS.numberToConlang(h, formal, lang), NS2.hundredBound || NS2.hundred));
            n %= 100;
        }
        if (n >= 20) {
            const tens = Math.floor(n / 10) * 10, ones = n % 10;
            if (ones === 0) parts.push(NUMBERS[tens]);
            else if (formal) parts.push(NUMBERS[ones] + '-' + NUMBERS[tens]);
            else parts.push(NUMBERS[tens] + '-' + NUMBERS[ones]);
        } else if (n >= 11) parts.push(TEENS[n]);
        else if (n > 0) parts.push(NUMBERS[n]);

        if (formal) parts.reverse();
        return parts.join('-');
    };
})(window.Conlang = window.Conlang || {});
