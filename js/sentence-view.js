(function (NS) {
  'use strict';
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };

  function wordTable(words) {
    const table = make('table','gloss-table target-table');
    const header = make('tr');
    for (const title of ['#','Conlang','English','Type']) header.append(make('th','',title));
    const head = make('thead'), body = make('tbody');
    head.append(header);
    for (const w of words) {
      const row = make('tr');
      const con = make('td','',w.con);
      if (w.how) {
        const details = make('details','word-origin');
        details.append(make('summary','','Built from'),make('span','',w.how));
        con.append(details);
      }
      row.append(make('td','',w.id),con,make('td','',w.en),make('td','',w.pos));
      body.append(row);
    }
    table.append(head,body);
    return table;
  }

  function syntaxTree(words) {
    const children = new Map();
    for (const w of words) {
      if (!children.has(w.head)) children.set(w.head,[]);
      children.get(w.head).push(w);
    }
    function branch(head) {
      const list = make('ul',head ? '' : 'target-tree');
      for (const w of children.get(head) || []) {
        const item = make('li'), node = make('div','target-node');
        node.title = w.en + ' · ' + w.pos;
        node.append(make('span','target-index',w.id),make('b','',w.con + " | " + w.en),make('span','target-rel',w.deprel));
        item.append(node);
        if (children.has(w.id)) item.append(branch(w.id));
        list.append(item);
      }
      return list;
    }
    const scroll = make('div','tree-scroll');
    scroll.append(branch(0));
    return scroll;
  }

  NS.showSentenceAnalysis = (container,sentences,spell) => {
    const section = make('section','sentence-analysis');
    const controls = make('div','analysis-switch');
    const words = make('button','', 'Words · ' + sentences.reduce((sum,s)=>sum+s.gloss.length,0));
    const tree = make('button','','Grammar Tree');
    const panels = [make('div'),make('div')];
    const buttons = [words,tree];
    function select(index) {
      buttons.forEach((btn,i)=>{
        btn.setAttribute('aria-pressed',String(i===index));
        panels[i].hidden = i!==index;
      });
    }
    buttons.forEach((btn,i)=>{
      btn.type = 'button';
      btn.addEventListener('click',()=>select(i));
      controls.append(btn);
    });
    sentences.forEach((sentence,i)=>{
      const entries = sentence.gloss.map(w=>({...w,con:spell(w.con)}));
      if (sentences.length>1) {
        for (const panel of panels) panel.append(make('h4','','Sentence '+(i+1)));
      }
      panels[0].append(wordTable(entries));
      panels[1].append(syntaxTree(entries));
    });
    select(0);
    section.append(controls,...panels);
    container.append(section);
  };
})(window.Conlang);
