(function (NS) {
  'use strict';
  const states = new Set(('tired bored excited interested surprised worried pleased satisfied scared confused ' +
    'disappointed embarrassed frightened amazed annoyed exhausted relaxed depressed determined qualified married ' +
    'divorced retired experienced talented gifted dedicated committed supposed used accustomed').split(' '));
  const classifiers = new Set(('train bus flight room gate seat page chapter section unit model version ' +
    'code number ship plane car truck boat line route case item order').split(' '));
  const directives = new Set('demand suggest insist require propose recommend'.split(' '));
  const articles = new Set(['the', 'a', 'an']);
  const degrees = ['more', 'most', 'less', 'least', 'as'];
  // Keep each occurrence attached to its source as phrases change order.
  const join = (...parts) => parts.flat(Infinity).filter(Boolean);
  const upper = s => s.charAt(0).toUpperCase() + s.slice(1);
  function punctuate(phrase, punctuation) {
    const words = join(phrase);
    if (words.length) words.at(-1).after += punctuation;
    return words;
  }
  function finish(words, punctuation, nodes) {
    const bySource = new Map();
    words.forEach((w,i) => {
      w.id = i+1;
      if (w.source && !w.synthetic) bySource.set(w.source.id,w.id);
    });
    // Map skipped English articles and fused auxiliaries to the nearest
    // surviving head. A promoted predicate can replace a dropped root.
    const resolve = id => {
      while (id && !bySource.has(id)) id = nodes[id-1].head;
      return bySource.get(id) || 0;
    };
    for (const w of words) w.head = resolve(w.parent);
    const root = words.find(w=>!w.head && !w.synthetic && /^(root|xcomp|ccomp|parataxis)$/.test(w.rel))
      || words.find(w=>!w.head && !w.synthetic) || words[0];
    if (!root) throw new Error('No translated words');
    words[0].con = upper(words[0].con);
    const gloss = words.map(w=>({
      id:w.id, en:w.en, con:w.con, pos:w.pos, how:w.how, sourceId:w.source?.id || null,
      head:w===root ? 0 : w.head || root.id, deprel:w===root ? 'root' : w.rel
    }));
    const body = words.map(w=>w.before+w.con+w.after).join(' ').replace(/,+/g,',').replace(/[,;:]+$/,'').trim();
    return {text:body+punctuation,gloss};
  }
  const has = (map, key) => map && Object.hasOwn(map, key);
  const isVerb = t => /^VB/.test(t?.pos);
  const isWh = t => /^W/.test(t?.pos);
  const identifier = t => /\d/.test(t.word) && /\p{L}/u.test(t.word);
  const negator = t => ['not', "n't"].includes(t.w);
  const numeric = { thirteen:13, fourteen:14, fifteen:15, sixteen:16, seventeen:17, eighteen:18, nineteen:19 };
  const advBases = { better:'well', worse:'badly', further:'far', farther:'far', earlier:'early', closer:'close' };
  const legacyRelations = new Map([
    ['dobj','obj'], ['attr','obj'], ['acomp','xcomp'], ['oprd','xcomp'],
    ['nsubjpass','nsubj:pass'], ['csubjpass','csubj:pass'], ['auxpass','aux:pass'],
    ['poss','nmod:poss'], ['possessive','case'], ['predet','det:predet'],
    ['nn','compound'], ['num','nummod'], ['number','compound'],
    ['rcmod','acl:relcl'], ['relcl','acl:relcl'],
    ['prt','compound:prt'], ['particle','compound:prt'],
    ['mwe','fixed'], ['abbrev','appos'], ['intj','discourse'], ['preconj','cc:preconj']
  ]);

  // Convert validated parser output on a private copy. Old Stanford and
  // spaCy labels sometimes require moving an edge as well as renaming it.
  function normalizeDependencies(tokens) {
    const nodes = tokens.map(t => ({
      ...t,
      deprel:legacyRelations.get(t.deprel) ?? t.deprel,
      w:t.word.toLowerCase().replace(/’/g, "'"), children:[]
    }));

    for (const preposition of nodes) {
      const head = nodes[preposition.head - 1];
      if (!head) continue;
      const nominal = /^(NN|PRP)/.test(head.pos);
      const legacyPrep = ['prep','agent','dative'].includes(preposition.deprel) && /^(IN|TO|ADP)$/.test(preposition.pos);
      const reversedOf = nominal && preposition.w === 'of' && preposition.deprel === 'case' && preposition.pos === 'IN';
      if (!legacyPrep && !reversedOf) continue;
      const complements = nodes.filter(node => node.head === preposition.id && (legacyPrep
        ? ['pobj','pcomp'].includes(node.deprel)
        : node.deprel === 'nmod' && /^(NN|PRP)/.test(node.pos)));
      if (complements.length !== 1) continue;
      const [complement] = complements;
      const clausal = complement.deprel === 'pcomp';
      complement.head = head.id;
      complement.deprel = clausal ? (nominal ? 'acl' : 'advcl') :
        nominal ? 'nmod' : preposition.deprel === 'agent' ? 'obl:agent' : 'obl';
      preposition.head = complement.id;
      preposition.deprel = clausal ? 'mark' : 'case';
    }

    for (const node of nodes) {
      const head = nodes[node.head-1];
      if (!head) continue;
      const nominal = /^(NN|PRP)/.test(head.pos);
      if (node.deprel === 'dative' && /^(NN|PRP)/.test(node.pos)) node.deprel = 'iobj';
      else if (node.deprel === 'agent' && /^(NN|PRP)/.test(node.pos)) node.deprel = 'obl:agent';
      else if (node.deprel === 'tmod') node.deprel = nominal ? 'nmod' : 'obl:tmod';
      else if (node.deprel === 'npadvmod') node.deprel = nominal ? 'nmod' : 'obl:npmod';
      else if (['vmod','partmod','infmod'].includes(node.deprel) && isVerb(node)) {
        node.deprel = nominal ? 'acl' : 'advcl';
      } else if (/^(nsubj|csubj)(:|$)/.test(node.deprel) && head.deprel === 'cop' &&
        !nodes.some(t => t.head === head.head && /^(nsubj|csubj)(:|$)/.test(t.deprel))) {
        node.head = head.head;
      }
    }
    // For a nominal fragment, some parsers choose a later conjunct as root.
    // Put the first conjunct in charge of the group without moving modifiers.
    const parsedRoot = nodes.find(node => node.head === 0);
    const rootDependents = nodes.filter(node => node.head === parsedRoot.id);
    const rootConjuncts = rootDependents.filter(node => node.deprel === 'conj');
    const nominalCoordination = [parsedRoot,...rootConjuncts].every(node => /^(NN|PRP)/.test(node.pos) &&
      !nodes.some(child => child.head === node.id && /^(cop|nsubj|csubj)(:|$)/.test(child.deprel)));
    const firstConjunct = rootConjuncts.find(node => node.id < parsedRoot.id);
    if (firstConjunct && nominalCoordination) {
      firstConjunct.head = 0;
      firstConjunct.deprel = 'root';
      parsedRoot.head = firstConjunct.id;
      parsedRoot.deprel = 'conj';
      for (const node of rootDependents) {
        if (node !== firstConjunct && ['conj','cc'].includes(node.deprel)) node.head = firstConjunct.id;
      }
    }
    // Some parsers attach a coordinator to the first conjunct. Move it to
    // the next conjunct in source order so both attachment styles render alike.
    for (const coordinator of nodes) {
      if (coordinator.deprel !== 'cc' || coordinator.id <= coordinator.head) continue;
      const nextConjunct = nodes.find(node => node.head === coordinator.head &&
        node.deprel === 'conj' && node.id > coordinator.id);
      if (nextConjunct) coordinator.head = nextConjunct.id;
    }
    for (const n of nodes) if (n.head) nodes[n.head-1].children.push(n);
    return nodes;
  }

  NS.renderDependencies = async function (tokens, helpers) {
    const { G, lang, lex, note, verbStr, advStr, gl, inflect, bareVerbForm, addPoss, advClass, ADV_RANK } = helpers;
    const nodes = normalizeDependencies(tokens);
    let root = nodes.find(n => !n.head);
    const all = (n, rel) => n.children.filter(c => c.deprel === rel);
    const one = (n, rel) => n?.children.find(c => c.deprel === rel);
    const used = new Set();
    const take = n => { if (n) used.add(n); return n; };
    const before = field => ['before','pre','前置'].includes(String(G[field]).toLowerCase());
    const pre = before('modifierPosition'), svo = G.defaultOrder === 'SVO';
    const post = (noun, marker) => before('adpositionPosition') ? join(marker,noun) : join(noun,marker);
    const subject = n => n.children.find(c => /^(nsubj|csubj)(:|$)/.test(c.deprel));
    const fixed = (map, w, pos) => has(map,w) ? gl(w,map[w],pos) :
      lex(w,['wh','conj','prep'].includes(pos) ? 'adv' : pos,false);
    const word = (source,con,pos,en=source?.word,how='') => ({
      source, con, pos, en, how:how || helpers.derivation(con), parent:source.head,
      rel:source.deprel, before:'', after:''
    });
    const particle = (parent,con,pos,en,rel,source) => con && ({
      source, con, pos, en:source?.word || en, how:'', parent:parent.id, rel,
      before:'', after:'', synthetic:true
    });
    const closed = async (n, map, pos) => {
      const group = [take(n)];
      for (const item of group) group.push(...all(item,'fixed').map(take));
      group.sort((a,b)=>a.id-b.id);
      const english = group.map(item=>item.word).join(' ');
      return word(n,await fixed(map,group.map(item=>item.w).join(' '),pos),pos,english);
    };
    const adp = n => {
      const alias = {by:'with',during:'in',through:'in',among:'in',outside:'in',near:'in'}[n.w];
      if (!one(n,'fixed') && !has(G.prep,n.w) && alias && has(G.prep,alias)) {
        return word(n,gl(take(n).w,G.prep[alias],'prep'),'prep');
      }
      return closed(n,G.prep,'prep');
    };
    const marker = n => one(n,'mark') || one(n,'case');
    const relative = n => n.deprel === 'acl:relcl';
    const quote = n => /^["“”«»]$/.test(n.word);
    const quotes = nodes.filter(quote);
    const inQuote = n => quotes.length>=2 && quotes[0].id<n.id && n.id<quotes.at(-1).id;
    // UD also permits a quoted root with an attached reporting clause.
    const report = all(root,'parataxis').find(t=>!inQuote(t));
    if (report && inQuote(root)) {
      root.children = root.children.filter(t=>t!==report);
      root.deprel='ccomp';
      root.head=report.id;
      report.head=0;
      report.deprel='root';
      report.children.push(root);
      root=report;
    }
    const end = nodes.filter(n => !quote(n)).at(-1);
    const punctuation = /^[.!?]+$/.test(end.word) ? end.word : '';
    const numberWords = { ...numeric, ...G.numw };
    const cardinal = t => /^\d+(,\d{3})*(\.\d+)?$/.test(t.w) || has(numberWords,t.w);
    const isPredicate = t => isVerb(t) || one(t,'cop') || subject(t);
    const nominalTitle = /^NN/.test(root.pos) && !isPredicate(root);
    if (nominalTitle) {
      for (const node of nodes) {
        if (node.deprel === 'compound') {
          // The local parser can tag a capitalized adjective as a noun compound.
          const probe = {orig:node.w,tags:[]};
          NS.tagTokens([probe]);
          if (probe.tags.includes('Adjective')) node.deprel = 'amod';
        }
        if (!/^NNP/.test(node.pos)) continue;
        const recognizedName = NS.isProperNoun(node.word) || NS.isCountryName(node.word) ||
          NS.looksLikeProperName(node.word);
        const nameLink = /^(flat(:name)?|name)$/.test(node.deprel) ||
          node.children.some(child => /^(flat(:name)?|name)$/.test(child.deprel));
        const modified = node.children.some(child => ['det','amod','nmod','conj'].includes(child.deprel));
        const listedName = !modified && NS.knownProperNames?.has(node.w);
        const bareOfComplement = !modified && node.deprel === 'nmod' && one(node,'case')?.w === 'of';
        if (!recognizedName && !nameLink && !listedName && !bareOfComplement) {
          node.pos = node.pos === 'NNPS' ? 'NNS' : 'NN';
        }
      }
    }
    const comparative = t => t.w === 'more' || /^(JJ|RB)R$/.test(t.pos) || one(t,'advmod')?.w === 'more';
    const proportional = nodes.filter(t => comparative(t) && nodes[t.id-2]?.w === 'the').length >= 2;
    for (const n of nodes) {
      if (/^VB/.test(n.pos) && states.has(n.w)) {
        const be = n.children.find(c => c.deprel.startsWith('aux') && [...NS.BE,"'m","'s","'re"].includes(c.w));
        if (be) { be.deprel = 'cop'; n.pos = 'JJ'; }
      }
      if (classifiers.has(n.w) && /\d/.test(nodes[n.id]?.word)) n.pos = 'NN';
      if (n.deprel === 'punct') take(n);
    }

    function number(n, siblings = []) {
      const group = [];
      function gather(t) {
        if (group.includes(t)) return;
        group.push(take(t));
        for (const c of t.children) {
          if (cardinal(c) && ['compound','flat','nummod','conj'].includes(c.deprel)) gather(c);
          else if (c.w === 'and' && c.deprel === 'cc') take(c);
        }
      }
      gather(n);
      for (const other of siblings) gather(other);
      let total = 0, part = 0;
      for (const t of group.sort((a,b) => a.id-b.id)) {
        const value = numberWords[t.w] ?? Number(t.w.replace(/,/g,''));
        if (t.w === 'hundred') part = (part || 1) * value;
        else if (t.w === 'thousand') { total += (part || 1) * value; part = 0; }
        else part += value;
      }
      const value = total + part;
      const form = value > 9999 ? String(value) : NS.numberToConlang(value,true,lang);
      const en = group.map(t=>t.word).join(' ');
      return word(n,gl(en,form,'num'),'num',en);
    }

    async function questionWord(n) {
      const w = take(n).w === 'whom' ? 'who' : n.w;
      const obj = ['obj','iobj'].includes(n.deprel);
      return word(n,await fixed(obj && has(G.whObj,w) ? G.whObj : G.wh,w,'wh'),'wh');
    }

    async function modifier(n, adverb = false) {
      take(n);
      const mods = [];
      let degree = /R$/.test(n.pos) && /^(JJ|RB)/.test(n.pos) ? 'alis' :
        /^(JJS|RBS)$/.test(n.pos) ? 'imat' : '';
      for (const c of n.children) {
        if (used.has(c) || !['advmod','det','fixed'].includes(c.deprel)) continue;
        if (articles.has(c.w)) take(c);
        else if (degrees.includes(c.w)) {
          take(c);
          degree = {more:'alis',most:'imat',less:G.negationWord,least:'imat',as:''}[c.w];
        } else if (!negator(c) && !(one(n,'cop') && (has(G.time,c.w) || advClass(c.w)==='frequency' || isWh(c))))
          mods.push(await modifier(c,true));
      }
      if (proportional && comparative(n)) degree = 'imat';
      let base = n.w;
      if (/^(JJR|JJS|RBR|RBS)$/.test(n.pos) && !degrees.includes(n.w)) {
        base = adverb && advBases[n.w] || NS.nlpLemma(n.w,'adj');
        if (base === n.w && adverb) base = n.w.replace(/(er|est)$/,'');
      }
      let form = adverb ? await advStr({w:base}) : await lex(base,'adj',false);
      const suffix = lang.phonology.suffix.find(s => s.type === 'adj')?.suffix;
      if (!adverb && suffix && form.endsWith(suffix+suffix)) form = form.slice(0,-suffix.length);
      if (degree && !form.endsWith(degree)) form += degree;
      const item = word(n,form,adverb?'adv':'adj',n.word,degree ? base+' + '+degree : '');
      return pre ? join(mods,item) : join(item,mods);
    }

    async function coordinate(n, first, render, deferClauses = false) {
      const preconj = [];
      for (const marker of all(n,'cc:preconj')) {
        if (!used.has(marker)) preconj.push(await closed(marker,G.conj,'conj'));
      }
      let out = join(preconj,first);
      const peers = all(n,'conj');
      for (const c of peers) {
        if (used.has(c) || deferClauses && isPredicate(c)) continue;
        const cc = one(c,'cc');
        const sep = cc ? await closed(cc,G.conj,'conj') : proportional && particle(c,G.conj.or,'conj','or','cc');
        out = join(punctuate(out,sep && (peers.length===1 || isPredicate(c)) ? '' : ','),sep,await render(c));
      }
      return out;
    }

    async function nominal(n, predicate = false) {
      if (!n || used.has(n)) return '';
      if (!predicate && (isVerb(n) || n.deprel.startsWith('csubj'))) return clause(n,{ger:true});
      take(n);
      const dets = [], owners = [], compounds = [], adjectives = [], nums = [], after = [];
      const nameParts = [];
      let noOne = false;
      for (const c of n.children) {
        if (used.has(c)) continue;
        if (c.deprel === 'det' || c.deprel === 'det:predet') {
          if (articles.has(c.w)) { take(c); continue; }
          if (c.w === 'no' && n.w === 'one') { take(c); noOne = true; continue; }
          const d = isWh(c) ? await questionWord(c) : await closed(c,G.pron,'det');
          const not = [one(c,'advmod'),nodes[c.id-2]].find(t => t && negator(t) && !used.has(t));
          dets.push(join(d,not && word(take(not),G.negationWord,'neg')));
        } else if (c.deprel === 'nmod:poss' || (c.deprel === 'nmod' && one(c,'case')?.w === 'of')) {
          take(one(c,'case'));
          if (has(G.poss,c.w)) owners.push(await closed(c,G.poss,'poss'));
          else if (isWh(c)) owners.push(await questionWord(c));
          else {
            const owner = join(await nominal(c));
            if (owner.length) owner.at(-1).con = addPoss(owner.at(-1).con,G.possessSuffix);
            owners.push(owner);
          }
        } else if (['compound','flat','flat:name','name','nummod','fixed'].includes(c.deprel)) {
          if (identifier(c)) after.push(word(take(c),c.word,'id'));
          else if (cardinal(c)) nums.push(number(c,all(n,'nummod').filter(t=>!used.has(t) && cardinal(t))));
          else if (/^NNP/.test(n.pos) && /^NNP/.test(c.pos)) nameParts.push([c.id,await nominal(c)]);
          else compounds.push(await nominal(c));
        } else if (c.deprel === 'amod') {
          adjectives.push(await coordinate(c,await modifier(c),t=>modifier(t)));
        } else if (c.deprel === 'appos') after.push(await nominal(c));
        else if (/^nmod(?::|$)/.test(c.deprel) && !['as','than'].includes(marker(c)?.w)) {
          const p = one(c,'case');
          const noun = await nominal(c);
          after.push(p ? post(noun,await adp(p)) : noun);
        } else if (relative(c) || c.deprel === 'acl') {
          const args = [c,...c.children,...c.children.flatMap(t=>t.children.filter(x=>x.deprel==='nmod:poss'))];
          const gap = args.find(t => !used.has(t) && (isWh(t) || t.w === 'that' && ['mark','obj','nsubj'].includes(t.deprel)));
          const role = gap?.w === 'whose' ? 'poss' : gap?.deprel.startsWith('obl') || gap?.deprel === 'iobj' ? 'oblique'
            : !subject(c) || subject(c) === gap ? 'subj' : 'obj';
          take(gap);
          const prep = one(gap,'case');
          const link = one(c,'mark');
          const infinitive = link?.w === 'to';
          if (infinitive) take(link);
          after.push(join(!infinitive && particle(c,G.relative[role],'relative','(relative)','ref',gap),
            await clause(c,{inf:infinitive,reduced:!relative(c),ger:!relative(c) && c.pos==='VBG'}),
            !relative(c) && link && !infinitive && !used.has(link) && await adp(link),prep && await adp(prep)));
        }
      }
      let head;
      const proper = /^NNP/.test(n.pos);
      if (noOne) head = await fixed(G.pron,'no one','pron');
      else if (identifier(n)) head = n.word;
      else if (isWh(n)) head = await questionWord(n);
      else if (has(G.pron,n.w)) head = gl(n.w,G.pron[n.w],'pron');
      else if (cardinal(n)) head = number(n);
      else if (/^JJ/.test(n.pos) || predicate && /^VB/.test(n.pos)) head = await modifier(n);
      else if (/^RB/.test(n.pos)) head = await modifier(n,true);
      else if (has(G.greet,n.w)) head = gl(n.w,G.greet[n.w],'greet');
      else if (['none','nothing','all','both','each','some','any'].includes(n.w)) head = await lex(n.w,'det',false);
      else head = await lex(proper ? n.word : nums.length && n.pos === 'NNS' ? NS.nlpLemma(n.w,'noun') : n.w,'noun',proper);
      if (typeof head==='string') {
        const pos = noOne || has(G.pron,n.w) ? 'pron' : identifier(n) ? 'id' : has(G.greet,n.w) ? 'greet' :
          ['none','nothing','all','both','each','some','any'].includes(n.w) ? 'det' : proper ? 'proper' : 'noun';
        head = word(n,head,pos,noOne?'no one':n.word);
      }
      if (nameParts.length) head = [...nameParts,[n.id,head]].sort((a,b)=>a[0]-b[0]).map(p=>p[1]);
      const core = pre ? join(compounds,head) : join(head,compounds.reverse());
      const phrase = pre ? join(dets,owners,nums,adjectives,core,after) : join(dets,owners,core,nums,adjectives.reverse(),after);
      return coordinate(n,phrase,c => isPredicate(c) ? clause(c) : nominal(c),predicate);
    }

    // 4.6, 14.14–16, 14.26–29. Only finite heads carry absolute tense.
    async function predicate(n, ctx, cop, exist) {
      const pred = cop || n;
      take(pred);
      const aux = n.children.filter(c => /^aux(:pass)?$/.test(c.deprel)).map(take);
      const words = aux.map((a,i) => {
        const next = aux[i+1] || cop || n;
        const perfect = next.pos === 'VBN' || next.w === 'been';
        return { ca:'can', wo:'will', "'ve":'have', "'ll":'will', "'re":'are', "'m":'am',
          "'d": perfect ? 'had' : 'would', "'s": a.deprel === 'aux' && perfect ? 'has' : 'is' }[a.w] || a.w;
      });
      for (const w of words) if (![...NS.HAVE,...NS.BE,...NS.DO,'will','shall'].includes(w) && !has(G.modalMap,w))
        throw new Error('Unsupported auxiliary ' + w);
      const modal = words.find(w => has(G.modalMap,w)) || (ctx.directive && 'should');
      const passive = !!one(n,'aux:pass') || (!cop && !!one(n,'nsubj:pass')) || (ctx.reduced && n.pos === 'VBN');
      const perf = words.some(w => NS.HAVE.includes(w)) || ctx.counter;
      const prog = (pred.pos === 'VBG' && words.some(w => NS.BE.includes(w))) ||
        words.includes('being') && words.some(w=>w!=='being' && NS.BE.includes(w));
      const past = ctx.wish || ctx.counter || ctx.habitual || words.includes('had') || pred.pos === 'VBD' || aux.some(a => a.pos === 'VBD') ||
        modal === 'could' || modal === 'would' && (perf || ctx.hypothetical);
      const lemma = cop ? 'be' : NS.nlpLemma(n.w,'verb');
      const action = one(n,'xcomp');
      const cause = action && isVerb(action) && one(n,'obj') && ['make','let','have','get'].includes(lemma);
      const semi = action && has(G.auxVerbs,lemma) && G.auxVerbs[lemma];
      const finite = !ctx.ger && !ctx.inf && lemma !== 'wish';
      const flags = {
        main:pred, lemma:cause ? 'cause' : lemma, lex: !cause && (cop || NS.BE.includes(n.w) || ["'s","'m","'re"].includes(n.w) ? 'be' : NS.HAVE.includes(n.w) ? 'have' : null),
        past:finite && !modal && past, fut:finite && (ctx.future || words.some(w=>['will','shall'].includes(w))),
        pass:passive, prog:prog && !(modal && perf), perf:!modal && perf, ger:ctx.ger
      };
      const verb = semi ? {form:flags.past || flags.fut || flags.prog || flags.perf ? inflect(semi,flags) : bareVerbForm(semi),how:semi}
        : await verbStr(flags,exist);
      const modalWord = modal && (finite && past || perf ? inflect(G.modalMap[modal],{past:finite && past,perf,prog:perf && prog})
        : bareVerbForm(G.modalMap[modal]));
      const modalIndex = words.indexOf(modal);
      const en = [...aux.filter((_,i)=>i!==modalIndex),pred].map(t=>t.word).join(' ');
      const main = word(pred,verb.form,cop?'cop':ctx.ger?'gerund':'verb',en,verb.how);
      const modalItem = modalWord && particle(n,modalWord,'modal',modal,'aux',aux[modalIndex]);
      return { vp:join(main,modalItem), lemma, semi, passive };
    }

    async function clause(n, ctx = {}) {
      const sub = subject(n), cop = one(n,'cop'), expl = one(n,'expl');
      // Habitual "used to" is tense. "Be used to" remains a state.
      const habit = one(n,'xcomp');
      if (n.w === 'going' && marker(habit)?.w === 'to' && !subject(habit) && all(n,'aux').some(a=>[...NS.BE,"'m","'re","'s"].includes(a.w))) {
        take(n); take(marker(habit));
        for (const aux of all(n,'aux')) take(aux);
        habit.children.push(...n.children.filter(c=>c!==habit && !used.has(c)));
        return clause(habit,{...ctx,future:true});
      }
      if (n.w === 'used' && !cop && !one(n,'aux:pass') && marker(habit)?.w === 'to' && !subject(habit)) {
        take(n); take(marker(habit));
        habit.children.push(...n.children.filter(c=>c!==habit && !used.has(c)));
        return clause(habit,{...ctx,habitual:true});
      }
      if ((n === root && nominalTitle) || (!isVerb(n) && !cop && !sub && !NS.verbLexicon?.has(n.w))) {
        return nominal(n,true);
      }
      const exists = expl?.w === 'there';
      if (exists) take(expl);
      const conditions = all(n,'advcl').filter(c => marker(c)?.w === 'if' || (!marker(c) && one(c,'aux')?.w === 'had'));
      const hypothetical = conditions.length && all(n,'aux').some(a => ['would','could','might',"'d"].includes(a.w)) &&
        conditions.some(c => [c,...c.children].some(t => t.pos==='VBD' || t.w==='had'));
      const whPhrase = [sub,one(n,'obj'),one(n,'iobj')].find(t=>t &&
        t.children.some(c=>isWh(c) && !used.has(c) && ['det','nmod:poss'].includes(c.deprel)));
      const wh = [n,...n.children].find(t => isWh(t) && !used.has(t) && !['mark','conj','advcl','ccomp'].includes(t.deprel));
      const direct = n === root || ctx.quote || ctx.habitual || ctx.future;
      const question = direct && (ctx.quote ? ctx.question : punctuation.includes('?') || wh || whPhrase);
      let front = wh && question && (NS.BE.includes(n.w) || n.w==="'s" || cop ? await closed(wh,G.wh,'wh') : await questionWord(wh));
      if (whPhrase && question) {
        const determiner = whPhrase.children.find(t=>isWh(t) && !used.has(t));
        const map = whPhrase!==sub && has(G.whObj,determiner.w) ? G.whObj : G.wh;
        front = join(await closed(determiner,map,'wh'),await nominal(whPhrase));
      }
      if (wh?.w === 'how' && question && one(wh,'fixed')) front = join(front,await modifier(one(wh,'fixed')));
      if (wh?.w === 'how' && question && cop && /^JJ/.test(n.pos)) front = join(front,await modifier(n));
      const {vp,lemma,semi,passive} = await predicate(n,{...ctx,hypothetical},cop,exists);
      const lead = [], objects = [], tail = [], adverbs = [], time = [], comparisons = [], next = [];
      let neg = false, polite = false, quoted = '', ppCount = 0;
      if (expl && !exists) objects.push(await nominal(expl));
      const subj = sub?.deprel.startsWith('csubj') && subject(sub)
        ? join(await clause(sub),particle(sub,G.relative.oblique,'mark','(clause)','mark')) : await nominal(sub);
      if (ctx.ger && subj) throw new Error('A gerund cannot take a separate subject');
      const recipient = one(n,'iobj') || (['give','send','show','tell','offer','lend','bring','teach','write'].includes(lemma) &&
        one(n,'obj') && all(n,'obl').find(c=>marker(c)?.w === 'to'));
      if (recipient) {
        take(marker(recipient));
        objects.push(await nominal(recipient));
        tail.push(particle(recipient,G.prep.to,'prep','(to)','case',marker(recipient)));
      }
      objects.push(await nominal(one(n,'obj')));
      if (cop && !used.has(n)) {
        const prep = one(n,'case');
        objects.push(await nominal(n,true));
        if (prep) tail.push(await adp(prep));
      }
      for (const c of n.children) {
        if (used.has(c) || ['conj','cc:preconj'].includes(c.deprel)) continue;
        const mark = marker(c);
        const rel = c.deprel.split(':')[0];
        if (['ccomp','xcomp','parataxis','advcl'].includes(rel)) {
          const quotedClause = !inQuote(n) && inQuote(c);
          if (quotedClause) {
            const p = nodes[quotes.at(-1).id-2]?.word;
            const speech = await clause(c,{quote:true,question:p==='?'});
            quoted = punctuate(speech,(/^[.!?]$/.test(p) ? p : '.') + '»');
            quoted[0].before = '«';
            quoted[0].con = upper(quoted[0].con);
          } else if (rel === 'parataxis') {
            const sep = nodes.slice(Math.min(n.id,c.id),Math.max(n.id,c.id)-1).find(t=>/^[;:]$/.test(t.w));
            next.push([sep?.w || ',',await clause(c)]);
          } else if (rel === 'advcl') {
            if (mark?.w === 'than' || mark?.w === 'as' && (comparative(n) || all(n,'advmod').some(t=>t.w==='as'))) {
              take(mark);
              comparisons.push(join(await clause(c,{ger:!subject(c)}),word(mark,mark.w==='as' ? 'ekut' : G.than,'comparison')));
            } else if (proportional) {
              lead.push(join(await clause(c),particle(c,G.conj.or,'conj','or','cc')));
            } else {
              const conditional = conditions.includes(c);
              const link = conditional ? particle(c,G.conj.if,'conj','(if)','mark',take(mark)) : ['to','as'].includes(mark?.w) ? (take(mark),'') :
                mark && await closed(mark,has(G.conj,mark.w) ? G.conj : G.prep,'conj');
              const dependent = await clause(c,{counter:conditional && hypothetical,ger:!subject(c) && !conditional});
              lead.push(punctuate(join(link,dependent),','));
            }
          } else {
            const finite = rel === 'ccomp' || !!subject(c);
            const infinitive = !finite && (semi || passive);
            const link = mark?.w === 'whether' ? word(mark,G.conj.if,'conj') :
              mark && !['that','to'].includes(mark.w) ? await closed(mark,G.conj,'conj') : '';
            take(mark);
            const subordinate = await clause(c,{ger:!finite && !infinitive,inf:infinitive,
              directive:finite && directives.has(lemma),wish:lemma === 'wish'});
            objects.push(join(link,subordinate,finite && lemma !== 'wish' &&
              particle(c,G.relative.oblique,'mark','(that)','mark',mark?.w==='that' ? mark : null)));
          }
        } else if (rel === 'obl' || rel === 'nmod') {
          if (['than','as'].includes(mark?.w)) {
            take(mark);
            comparisons.push(join(await nominal(c),word(mark,mark.w === 'as' ? 'ekut' : G.than,'comparison')));
          } else if (!mark) {
            if (has(G.time,c.w)) time.push(await closed(c,G.time,'time'));
            else if (/tmod|npmod/.test(c.deprel) || /^(day|week|month|year|today|tomorrow|tonight)$/.test(c.w)) time.push(await nominal(c));
            else objects.push(await nominal(c));
          } else {
            const p = await adp(mark), noun = await nominal(c);
            ppCount++;
            if (['with','without','for','by','via','during'].includes(mark.w)) tail.push(post(noun,p));
            else if (before('adpositionPosition')) objects.push(post(noun,p));
            else { objects.push(noun); tail.push(p); }
          }
        } else if (c.w === 'please') polite = word(take(c),G.politeSuffix,'polite');
        else if (rel === 'advmod' || rel === 'neg') {
          if (negator(c)) neg = word(take(c),G.negationWord,'neg');
          else if (has(G.time,c.w)) time.push(await closed(c,G.time,'time'));
          else if (isWh(c)) objects.push(await questionWord(c));
          else adverbs.push(c);
        } else if (rel === 'discourse' || rel === 'vocative') lead.push(punctuate(await nominal(c),','));
        else if (rel === 'compound' && c.deprel === 'compound:prt') tail.push(await adp(c));
        else if (rel === 'mark' || rel === 'cc') lead.push(await closed(c,G.conj,'conj'));
        else if (rel === 'obj' || rel === 'appos') objects.push(await nominal(c));
      }
      if (ppCount > 2) note('§14.13 · More than two adpositions. Consider splitting the clause.');
      const imperative = direct && !sub && !question && (cop || n).pos === 'VB' &&
        (!one(n,'aux') || NS.DO.includes(one(n,'aux').w));
      const body = quoted ? join(quoted,vp,subj,objects) : question ? join(front,vp,subj,objects) :
        svo ? join(subj,vp,objects) : join(subj,objects,vp);
      const rank = a => comparative(a) ? 0 : ADV_RANK[advClass(a.w)];
      const mods = [];
      for (const a of adverbs.sort((a,b)=>rank(a)-rank(b))) mods.push(await modifier(a,true));
      let out = join(lead,imperative && particle(n,G.imperativePrefix,'imperative','(imperative)','mark'),body,mods,neg,
        comparisons,tail,time,polite);
      for (const [sep,part] of next) out = join(punctuate(out,sep),part);
      return coordinate(n,out,c=>clause(c));
    }

    const result = await clause(root);
    const missing = nodes.filter(n=>!used.has(n));
    if (missing.length) {
      const error = new Error('Unhandled dependencies: ' + missing.map(t=>t.id+'/'+tokens[t.id-1].deprel).join(', '));
      error.code = 'UNHANDLED_DEPENDENCIES';
      throw error;
    }
    const words = join(result);
    const final = quote(nodes.at(-1)) && words[0]?.before==='«' ? '.' : punctuation;
    return finish(words,final,nodes);
  };
})(window.Conlang);
