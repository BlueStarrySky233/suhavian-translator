// Lightweight offline English front end. Produces the same indexed UD format as Grammar Tree.
(function (NS) {
  'use strict';
  const set = s => new Set(s.split(' '));
  const pron = set('i me he him she her we us you they them it nobody nothing everyone someone mine yours theirs');
  const det = set('a an the all some any every both each no this that these those');
  const prep = set('in into to over under at on about of with without for by from as than towards between near before after through during across around inside');
  const cc = set('and or but so');
  const mark = set('if because when while unless although');
  const wh = set('who whom whose what which why how when where');
  const times = set('yesterday tomorrow now later soon today tonight earlier');
  const possessive = set('my your his its our their');
  const recipients = set('give show send tell offer lend teach bring');
  const clauseVerbs = set('say know tell think ask believe hope wish demand suggest insist require propose recommend see hear feel claim');
  const modifiers = set('very too also always often sometimes never not really more most less quite just already still please');
  const manner = set('hard fast well late early high low deep close long straight');
  const dummy = {w:'',pos:''};
  const aux = t => t && (NS.BE.includes(t.w) || NS.HAVE.includes(t.w) || NS.DO.includes(t.w) || t.pos === 'MD');
  const verb = t => /^VB/.test(t.pos) || t.pos === 'MD';
  const attach = (n,h,rel) => { n.head = h ? h.id : 0; n.deprel = rel; return n; };
  const noun = t => /^(NN|PRP$|CD|WP|DT)/.test(t.pos);
  const base = t => NS.nlpLemma(t.w,'verb');

  NS.parseLocal = function(words) {
    const tokens = words.map((word,i)=>({id:i+1,word,orig:word,w:word.toLowerCase().replace(/’/g,"'"),tags:[]}));
    const ts = tokens.filter(t=>/[\p{L}\d]/u.test(t.w));
    NS.tagTokens(ts);
    for (const [i,t] of ts.entries()) {
      const w = t.w, prev = ts[i-1] || dummy, next = ts[i+1] || dummy;
      const tag = k => t.tags.includes(k);
      if (w === "'s" && !pron.has(prev.w) && !wh.has(prev.w) && !next.tags.includes('Adjective') &&
          !/ing$/.test(next.w) && next.w!=='been') t.pos = 'POS';
      else if (["'m","'re","'s","'ve"].includes(w)) t.pos = 'VBP';
      else if (['ca','wo','will','shall',"'ll","'d",...NS.MODAL].includes(w)) t.pos = 'MD';
      else if (NS.BE.includes(w) || NS.HAVE.includes(w) || NS.DO.includes(w)) t.pos = ['was','were','did','had'].includes(w) ? 'VBD' : w === 'been' ? 'VBN' : w === 'being' ? 'VBG' : ['be','do','have'].includes(w) ? 'VB' : 'VBP';
      else if (cc.has(w)) t.pos = 'CC';
      else if (wh.has(w)) t.pos = ['why','how','when','where'].includes(w) ? 'WRB' : 'WP';
      else if (possessive.has(w) || w === 'her' && next.tags.includes('Noun')) t.pos = 'PRP$';
      else if (pron.has(w)) t.pos = 'PRP';
      else if (det.has(w)) t.pos = 'DT';
      else if (prep.has(w) || mark.has(w)) t.pos = 'IN';
      else if (times.has(w) || modifiers.has(w) || w === "n't" || tag('Adverb')) t.pos = 'RB';
      else if (/^\d+([.,]\d+)*$/.test(w) || tag('Value') && !/\D\d/.test(w)) t.pos = 'CD';
      else if (/\d/.test(w)) t.pos = 'NNP';
      else if (tag('ProperNoun') || NS.looksLikeProperName(t.word) ||
          /^[A-Z]/.test(t.word) && (NS.knownProperNames?.has(w) || tag('Person'))) t.pos = 'NNP';
      else if (NS.PARTS.includes(w) && aux(prev)) t.pos='VBN';
      else if (tag('Adjective') && !(w === 'left' && !NS.BE.includes(prev.w))) t.pos = tag('Comparative') ? 'JJR' : tag('Superlative') ? 'JJS' : 'JJ';
      else if (prev.pos !== 'DT' && prev.pos !== 'PRP$' && !/\d/.test(next.w) &&
          (tag('Verb') || NS.IRREGULAR_PAST.has(w) || NS.verbLexicon?.has(w) &&
           (!i || aux(prev) || prev.pos === 'PRP' || prev.pos === 'NNP' || prev.w === 'to' || prev.pos === 'CC'))) {
        t.pos = /ing$/.test(w) ? 'VBG' : NS.IRREGULAR_PAST.has(w) || tag('PastTense') || /ed$/.test(w) ? 'VBD' :
          /s$/.test(w) ? 'VBZ' : 'VB';
      } else t.pos = tag('Plural') ? 'NNS' : 'NN';
    }

    for (const [i,t] of ts.entries()) {
      const prev = ts[i-1], next = ts[i+1];
      if (prev && /^(?:'m|'s|'re)$/.test(prev.w) && /ing$/.test(t.w)) t.pos='VBG';
      if (!i && /ing$/.test(t.w) && NS.verbLexicon?.has(base(t))) t.pos='VBG';
      if (t.w === 'one' && prev?.w === 'no') t.pos='NN';
      if (prev?.w==='that' && NS.IRREGULAR_PAST.has(t.w)) t.pos='VBD';
      if (t.w==='her' && prev && ['make','let','see','hear'].includes(base(prev)) && next) {
        t.pos='PRP'; next.pos='VB';
      }
      if (prev?.pos==='POS' && /ed$/.test(t.w) && /^NN/.test(next?.pos)) t.pos='JJ';
      if (prev && verb(prev) && !aux(prev) && t.pos==='JJR' && next?.w==='than') t.pos='RBR';
      if (manner.has(t.w) && !/^NN/.test(next?.pos) && prev && (verb(prev) && !aux(prev) ||
          prev.pos==='RB' && ts[i-2] && verb(ts[i-2]) && !aux(ts[i-2]))) t.pos='RB';
      if (prev?.w === 'one' && ts[i-2]?.w === 'no' && NS.verbLexicon?.has(base(t))) t.pos='VBZ';
      if (t.w==='welcome' && (!prev || tokens[t.id-2]?.word===',')) t.pos='VB';
      if (prev && verb(prev) && !aux(prev) && !/^'/.test(prev.w) && t.pos==='VB' &&
          !['make','let','help','see','hear'].includes(base(prev))) t.pos='NN';
      if (t.w === 'as' && /^JJ/.test(next?.pos)) t.pos='RB';
    }

    function phrase(a) {
      if (!a.length) return null;
      const appos = a.findIndex((t,i)=>i && tokens[t.id-2]?.word===',' && t.pos!=='CC');
      if (appos>0 && !a.some(t=>t.pos==='CC')) {
        const head=phrase(a.slice(0,appos));
        attach(phrase(a.slice(appos)),head,'appos');
        return head;
      }
      const conj = a.findIndex((t,i)=>i && i<a.length-1 && t.pos==='CC' &&
        !(a[i-1].pos==='CD' && a[i+1].pos==='CD' && ['hundred','thousand'].includes(a[i-1].w)));
      if (conj>0) {
        if (appos>0 && appos<conj) {
          const head=phrase(a.slice(0,appos));
          attach(phrase(a.slice(appos,conj)),head,'conj');
          const last=phrase(a.slice(conj+1));
          attach(a[conj],last,'cc'); attach(last,head,'conj'); return head;
        }
        const left = phrase(a.slice(0,conj)), right = phrase(a.slice(conj+1));
        attach(a[conj],right,'cc'); attach(right,left,'conj'); return left;
      }
      const of = a.findIndex((t,i)=>i && i<a.length-1 && t.w==='of');
      if (of>0) {
        const head = phrase(a.slice(0,of)), owner = phrase(a.slice(of+1));
        attach(a[of],owner,'case'); attach(owner,head,'nmod'); return head;
      }
      const poss = a.findIndex((t,i)=>i && i<a.length-1 && t.pos==='POS');
      if (poss>0) {
        const owner = phrase(a.slice(0,poss)), head = phrase(a.slice(poss+1));
        attach(a[poss],owner,'case'); attach(owner,head,'nmod:poss'); return head;
      }
      const head = a.length>1 && /\d/.test(a.at(-1).word) && /^NN/.test(a.at(-2).pos) ? a.at(-2) : a.at(-1);
      for (const [i,t] of a.entries()) {
        if (t===head) continue;
        if (t.pos==='CC' && a[i+1]?.pos==='CD') { attach(t,a[i+1],'cc'); continue; }
        const rel = t.pos==='DT' ? 'det' : t.pos==='PRP$' ? 'nmod:poss' : t.pos==='CD' ? 'nummod' :
          /^JJ/.test(t.pos) ? 'amod' : t.pos==='RB' ? 'advmod' : 'compound';
        attach(t,rel==='advmod' && a[i+1] && /^(JJ|DT)/.test(a[i+1].pos) ? a[i+1] : head,rel);
      }
      return head;
    }

    function parse(a, embedded = false) {
      if (!a.length) throw new Error('Expected a clause');
      const first = a[0], vi = a.findIndex(verb);
      if (/^["“«]$/.test(tokens[first.id-2]?.word)) {
        const close = a.findIndex((t,i)=>i && /^["”»]$/.test(tokens[t.id-2]?.word));
        if (close>0 && a.slice(close).some(verb)) {
          const speech=parse(a.slice(0,close)), report=parse(a.slice(close));
          attach(speech,report,'ccomp'); return report;
        }
      }
      if (first.pos==='VBG' && !embedded) {
        const finite = a.findIndex((t,i)=>i>0 && verb(t) && t.pos!=='VBG');
        if (finite>0) {
          const gerund=parse(a.slice(0,finite),true), main=parse(a.slice(finite),true);
          attach(gerund,main,'csubj'); return main;
        }
      }
      if (['hi','hello','goodbye','bye'].includes(first.w) && a.length>1 && tokens[first.id]?.word===',') {
        const main=parse(a.slice(1));
        attach(first,main,'discourse'); return main;
      }
      if (vi<0) return phrase(a);
      const comma = a.findIndex((t,i)=>i && tokens[t.id-2]?.word===',');
      const split = a.findIndex((t,i)=>i>vi && [';',':'].includes(tokens[t.id-2]?.word));
      if (split>0 && a.slice(split).some(verb)) {
        const left=parse(a.slice(0,split)), right=parse(a.slice(split));
        attach(right,left,'parataxis'); return left;
      }
      if (comma>1 && first.w==='had' && a.slice(comma).some(verb)) {
        const sub=parse(a.slice(0,comma)), main=parse(a.slice(comma));
        attach(sub,main,'advcl'); return main;
      }
      if (comma>2 && first.w==='the' && a[comma].w==='the' && a.slice(comma+2).some(verb)) {
        const half = group => {
          const pred=parse(group.slice(2));
          group[1].pos='RBR';
          attach(group[0],group[1],'det'); attach(group[1],pred,'advmod');
          return pred;
        };
        const sub=half(a.slice(0,comma)), main=half(a.slice(comma));
        attach(sub,main,'advcl'); return main;
      }
      if (mark.has(first.w) && comma>1 && a.slice(comma).some(verb)) {
        const sub = parse(a.slice(1,comma)), main = parse(a.slice(comma));
        attach(first,sub,'mark'); attach(sub,main,'advcl'); return main;
      }
      const rel = a.findIndex((t,i)=>i && i<vi && ['who','which','whom','that','whose'].includes(t.w));
      const finalVerb = a.findLastIndex(verb);
      if (vi>1 && a[vi-1].pos==='PRP' && /^NN/.test(a[vi-2].pos) && finalVerb>vi && !aux(a[vi])) {
        const head=phrase(a.slice(0,vi-1)), rc=parse(a.slice(vi-1,finalVerb)), main=parse(a.slice(finalVerb),true);
        attach(head,main,'nsubj'); attach(rc,head,'acl:relcl'); return main;
      }
      if (rel>0 && finalVerb>vi && (!aux(a[vi]) || finalVerb>vi+1)) {
        const rc = parse(a.slice(rel+1,finalVerb),true), head = phrase(a.slice(0,rel));
        const main = parse(a.slice(finalVerb),true);
        attach(a[rel],rc,verb(a[rel+1]) ? 'nsubj':'obj');
        attach(rc,head,'acl:relcl'); attach(head,main,'nsubj'); return main;
      }
      const boundary = a.findIndex((t,i)=>i>vi && (cc.has(t.w) || mark.has(t.w) || t.w==='as' && !aux(a[vi])) && a.slice(i+1).some(verb));
      if (boundary>0) {
        const left = parse(a.slice(0,boundary)), right = parse(a.slice(boundary+1));
        const coord = cc.has(a[boundary].w);
        attach(a[boundary],right,coord?'cc':'mark'); attach(right,left,coord?'conj':'advcl'); return left;
      }

      let v = a[vi], k = vi;
      const inverted = !embedded && (vi===0 || wh.has(first.w));
      const chain = [];
      while (aux(v) || /^'/.test(v.w)) {
        const j = a.findIndex((t,i)=>i>k && verb(t));
        if (j<0 || a.slice(k+1,j).some(t=>t.w==='to' || t.w==='that' || !inverted && noun(t))) break;
        chain.push(v); v=a[j]; k=j;
      }
      let before = a.slice(0,vi), rest = a.slice(k+1);
      const between = a.slice(vi,k).filter(t=>!chain.includes(t));
      const whFront = wh.has(first.w) && before.length ? before.shift() : null;
      if (whFront?.w==='what' && before[0]?.w==='if') attach(before.shift(),v,'mark');
      const whObject = whFront && inverted && before.length && chain.length ? phrase(before.splice(0)) : null;
      if (inverted && chain.length) before.push(...between.filter(t=>noun(t) || t.pos==='PRP$'));
      const advs = between.filter(t=>!before.includes(t));
      const isCop = NS.BE.includes(v.w) || ["'s","'re","'m"].includes(v.w);
      const exists = before[0]?.w === 'there' ? before.shift() : rest[0]?.w === 'there' ? rest.shift() : null;
      if (inverted && isCop && !before.length && rest.length && !exists) {
        let size = rest[0].pos==='DT' && /^NN/.test(rest[1]?.pos) ? 2 : 1;
        if (whFront && ['the','a','an'].includes(rest[0].w)) {
          const nounIndex=rest.findIndex(t=>/^NN/.test(t.pos));
          if (nounIndex>0) size=rest[nounIndex+1]?.w==='of' ? rest.length : nounIndex+1;
        }
        before=rest.splice(0,size);
      }
      while (before.length && before.at(-1).pos==='RB') advs.push(before.pop());
      let main = v;
      if (isCop && !exists && rest.length) {
        while (rest.length>1 && ['not',"n't",'still','also'].includes(rest[0].w)) advs.push(rest.shift());
        const stop = rest.findIndex((t,i)=>i && prep.has(t.w) && t.w!=='of' || times.has(t.w));
        const group = rest.splice(0,stop<0 ? rest.length : stop);
        const p = group.length>1 && prep.has(group[0].w) && group[0].w!=='as' ? group.shift():null;
        if (group.length) {
          if (p?.w==='to' && verb(group[0])) rest.unshift(p,...group);
          else { main=phrase(group); attach(v,main,'cop'); if(p) attach(p,main,'case'); }
        }
      }
      let passive = false;
      for (const t of chain) {
        const pass = NS.BE.includes(t.w) && ['VBD','VBN'].includes(v.pos) && t===chain.at(-1);
        if (pass) passive=true;
        attach(t,main,pass?'aux:pass':'aux');
      }
      if (chain.length && v.pos==='VBD') v.pos='VBN';
      if (exists) attach(exists,main,'expl');
      const sub = before.length && attach(phrase(before),main,passive?'nsubj:pass':'nsubj');
      if (whFront) {
        if (whObject && whFront.w==='how') attach(whObject,whFront,'fixed');
        else if (whObject) attach(whObject,main,'obj');
        if (whObject && whFront.w!=='how') attach(whFront,whObject,whFront.w==='whose'?'nmod:poss':'det');
        else attach(whFront,main,whFront.pos==='WRB'?'advmod':before.length?'obj':'nsubj');
      }
      for (const t of advs) attach(t,main,'advmod');
      const lemma = base(v);
      if (sub && whFront && isCop && rest[0]?.w==='to' && verb(rest[1] || dummy)) {
        const infinitive=parse(rest.slice(1),true);
        attach(rest[0],infinitive,'mark'); attach(infinitive,sub,'acl');
        rest=[];
      }
      if (['tell','ask','show'].includes(lemma) && rest[0]?.pos==='PRP' &&
          (wh.has(rest[1]?.w) || rest[1]?.w==='that')) attach(rest.shift(),main,'iobj');
      const rcIndex = rest.findIndex((t,i)=>i && i<=rest.findIndex(verb) && ['who','which','whom','that'].includes(t.w));
      if (rcIndex>0 && rest.slice(rcIndex+1).some(verb) &&
          (!clauseVerbs.has(lemma) || rest[0].pos==='DT' || ['who','which','whom'].includes(rest[rcIndex].w))) {
        const head=phrase(rest.slice(0,rcIndex)), rc=parse(rest.slice(rcIndex+1));
        attach(head,main,'obj'); attach(rc,head,'acl:relcl');
        attach(rest[rcIndex],rc,verb(rest[rcIndex+1])?'nsubj':'obj');
        rest=[];
      }
      const child = rest.findIndex(verb);
      if (lemma==='get' && rest[0]?.w==='used' && rest[1]?.w==='to' && rest.length>2 && !verb(rest[2])) {
        attach(rest.shift(),main,'xcomp');
      } else if (child>=0) {
        const link = rest.findIndex((t,i)=>i<child && ['to','that','whether'].includes(t.w));
        const finite = clauseVerbs.has(lemma) && rest[link]?.w!=='to' && rest[child].pos!=='VBG';
        const start = link>=0 && link<child ? link+1 : finite ? 0 : child;
        const quoted = /^["“«]$/.test(tokens[rest[start].id-2]?.word);
        const sub = parse(rest.slice(start),!quoted);
        if (start && start===link+1) attach(rest[link],sub,'mark');
        attach(sub,main,finite?'ccomp':'xcomp');
        rest = rest.slice(0,start && start===link+1 ? link : start);
      }
      let received = false;
      if (rest.length>=2 && ['each','every','this'].includes(rest.at(-2).w) &&
          /^(day|week|year|month|night|morning)$/.test(rest.at(-1).w)) {
        attach(phrase(rest.splice(-2)),main,'obl:tmod');
      }
      while (rest.length) {
        const t=rest[0];
        if (/^RB/.test(t.pos)) { attach(rest.shift(),main,'advmod'); continue; }
        const p=prep.has(t.w) && rest.length>1 ? rest.shift() : null;
        let count=rest.findIndex((x,i)=>i && (prep.has(x.w) && x.w!=='of' || x.pos==='RB'));
        if (count<0) count=rest.length;
        const second = rest.findIndex((x,i)=>i>0 && i<count && ['DT','PRP$'].includes(x.pos) && /^NN/.test(rest[i-1].pos));
        const indirect = !p && !received && recipients.has(lemma) && count>1 &&
          (second>0 || ['PRP','NNP'].includes(t.pos));
        if (indirect) count=second>0 ? second : 1;
        const obj=phrase(rest.splice(0,count));
        if (p) attach(p,obj,'case');
        attach(obj,main,p?'obl':exists?'nsubj':indirect?'iobj':'obj');
        received=true;
      }
      return main;
    }
    if (!ts.length) throw new Error('No words found');
    const root = attach(parse(ts),null,'root');
    for (const t of tokens) if (!t.deprel) {
      if (t.pos) throw new Error('Unattached word ' + t.id);
      t.pos='.'; attach(t,root,'punct');
    }
    return tokens.map(({id,word,pos,head,deprel})=>({id,word,pos,head,deprel}));
  };
})(window.Conlang);
