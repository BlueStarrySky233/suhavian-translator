(function (NS) {
    const { nlpLemma } = NS;
    function buildSentenceEngine(langKey) {
        const L = () => NS.getLangDataByKey(langKey);
        const initialLang = L();
        const G = initialLang.grammar;

        const CTX = { gloss: [], notes: [] };
        const note = m => { if (!CTX.notes.includes(m)) CTX.notes.push(m); };
        const isSuhavian = langKey === 'suhavian';
        const lowerFirst = s => {
            const str = String(s == null ? '' : s);
            return str ? str.charAt(0).toLowerCase() + str.slice(1) : str;
        };
        const upperFirst = s => {
            const str = String(s == null ? '' : s);
            return str ? str.charAt(0).toUpperCase() + str.slice(1) : str;
        };
        const caseForPos = (s, pos) => {
            if (!isSuhavian || s == null) return s;
            const str = String(s);
            const p = String(pos || '').toLowerCase();
            if (/^su[tţ](as|us|in|on|ak|ilon)?$/.test(str.toLowerCase())) return lowerFirst(str);
            const isNoun = p === 'noun' || p === 'proper' || p === 'propn';
            return isNoun ? str.charAt(0).toUpperCase() + str.slice(1) : lowerFirst(str);
        };
        const gl = (en, con, pos) => {
            const cased = caseForPos(con, pos);
            CTX.gloss.push({ en, con: cased, pos });
            return cased;
        };
        const addPoss = (s, suf) => (suf && !s.endsWith(suf)) ? s + suf : s;
        async function lexWordL(lemma, pos, proper) {
            const r = await NS.lexBuild(lemma, pos, proper, L());
            if (r.failed) note('Could not look up "' + lemma + '".');
            const form = gl(lemma, r.form, pos);
            if (r.trail.length > 1) CTX.gloss[CTX.gloss.length - 1].how = r.trail.join(' → ');
            return form;
        }

        // 14.12 副词小类：动词后次序为 程度 → 方式 → 频率
        const ADV_DEGREE = new Set(['very', 'really', 'quite', 'too', 'extremely', 'completely', 'totally',
            'absolutely', 'so', 'much', 'far', 'highly', 'deeply', 'slightly', 'rather', 'fairly', 'almost']);
        const ADV_FREQ = new Set(['always', 'never', 'often', 'usually', 'sometimes', 'rarely', 'seldom',
            'already', 'still', 'yet', 'soon', 'again', 'ever', 'recently', 'lately', 'now', 'twice', 'once']);
        function advClass(w) {
            if (ADV_DEGREE.has(w)) return 'degree';
            if (ADV_FREQ.has(w)) return 'frequency';
            return 'manner';
        }
        const ADV_RANK = { degree: 0, manner: 1, frequency: 2 };

        function inflect(base, f) {
            const S = L().grammar.suffixes;
            let s = base;
            if (f.past) s += S.past; else if (f.fut) s += S.future;
            if (f.perf) s += S.perfect;
            if (f.prog) s += S.progressive;
            if (f.pass) s += S.passive;
            if (f.ger) s += S.gerund;
            return s;
        }

        // 所有不定式/裸动词：uţ/eţ → ut/et。
        function bareVerbForm(s) {
            if (!s) return s;
            const str = String(s);
            return /[ue]ţ$/.test(str) ? str.slice(0, -1) + 't' : str;
        }

        async function advStr(t) {
            if (Object.hasOwn(G.adv,t.w)) return gl(t.w, G.adv[t.w], 'adv');
            return lexWordL(t.w, 'adv', false);
        }

        async function verbStr(f, exist) {
            let base;
            if (exist) base = G.exist;
            else if (f.lex === 'be') base = G.copula;
            else if (f.lex === 'have') base = G.have;
            else base = await lexWordL(f.lemma || nlpLemma(f.main.w, 'verb'), 'verb', false);
            // The legacy lexicalizer sometimes returns a finite verb even for
            // a lemma. The UD predicate owns the complete suffix chain.
            if (isSuhavian) base = lowerFirst(base).replace(/([ue]ţ)(?:as|us|on|in|ak|ilon)+$/,'$1');
            // 所有不定式/裸动词统一词尾；带时态等后缀的形式保持 -uţ-/-eţ-。
            const out = inflect(base, f);
            const hasInfl = !!(f.past || f.fut || f.prog || f.perf || f.pass || f.ger);
            const form = !hasInfl ? bareVerbForm(out) : f.ger && isSuhavian ? upperFirst(out) : out;
            const source = CTX.gloss.findLast(g=>g.con===base && g.pos==='verb');
            const parts = hasInfl ? [base,out.slice(base.length)].join(' + ') : base;
            return {form,how:[source?.how,parts].filter(Boolean).join(' → ')};
        }

        async function renderTree(tokens) {
            const {text,gloss} = await NS.renderDependencies(tokens, {
                derivation: form => CTX.gloss.findLast(g=>g.con===form)?.how || '',
                G, lang: initialLang, lex: lexWordL, note, verbStr, advStr, gl, inflect, bareVerbForm, addPoss, advClass, ADV_RANK
            });
            return { text, gloss, notes: CTX.notes, tokens };
        }

        async function translateWithGrammarTree(text, options = {}) {
            const parser = globalThis.GrammarTree;
            const parts = options.trees?.length === 1 ? [text.trim()] : Array.from(new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text),
                s => s.segment.trim()).filter(Boolean);
            if (options.trees && options.trees.length !== parts.length)
                throw new Error('Expected one tree per sentence.');
            const sentences = [];
            for (const [i, sentence] of parts.entries()) {
                let tokens;
                try {
                    const words = parser.tokenize(sentence);
                    tokens = options.trees
                        ? parser.read(JSON.stringify(options.trees[i]), words, {allowImplicitThat:true})
                        : options.local ? parser.read(JSON.stringify(NS.parseLocal(words)), words)
                        : await parser.parse(sentence, {workerUrl: options.workerUrl, allowImplicitThat:true});
                    // Each request owns its gloss and notes, including concurrent batch jobs.
                    const result = await buildSentenceEngine(langKey).renderTree(tokens);
                    result.parser = options.trees ? 'json' : options.local ? 'local' : 'worker';
                    sentences.push(result);
                } catch (error) {
                    if (tokens) {
                        error.stage = 'generation';
                        error.tokens = tokens;
                        error.sentence = sentence;
                    }
                    throw error;
                }
            }
            return {
                text: sentences.map(s => s.text).join(' '),
                gloss: sentences.flatMap(s => s.gloss || []),
                notes: sentences.flatMap(s => s.notes || []), sentences
            };
        }
        return { translateSentenceCore: translateWithGrammarTree, translateWithGrammarTree, renderTree };
    }

    const engineCache = {};
    NS.getSentenceEngine = function (langKey) {
        if (!engineCache[langKey]) {
            const { translateSentenceCore, translateWithGrammarTree } = buildSentenceEngine(langKey);
            engineCache[langKey] = { translateSentenceCore, translateWithGrammarTree };
        }
        return engineCache[langKey];
    };
})(window.Conlang = window.Conlang || {});
