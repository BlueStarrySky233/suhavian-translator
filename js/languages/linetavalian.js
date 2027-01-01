(function (NS) {
  const L = NS.languages = NS.languages || {};
  L.linetavalian = {
    name: 'Linetavalian | Линөтавалгөрама',
    baseLang: "et",
    title: 'Linetavalian Dictionary<br>Сҭиксна Линөтавалгөрамаьине',
    statusReady: 'Ready · Мисвалне',
    searchLabel: 'Search',
    noResults: 'No translations found | Гөтол Xтөгимиҭеу Далеимаьасонак',
    foundLabel: 'Гөтол $ Далеимаьон',
    translationLabel: 'translation | Далеимаьон',
    wordCountLabel: 'Гөтол',
    shortName: 'Linetavalian',
    ipaMappings: {
      "a":"a","ä":"ɛ","b":"b","c":"t͡sʰ","č":"t̠͡ʂʰ","d":"d","ď":"ʒ","e":"e",
      "ë":"ɤ","f":"f","g":"g","h":"'","x":"x","i":"i","j":"j","k":"k","l":"l","m":"m",
      "n":"n","o":"ɔ","ö":"œ","p":"p","r":"ʐ","s":"s","š":"ʂ","t":"t","ť":"t͡ɕʰ",
      "u":"u","ü":"y","v":"v","z":"z","ž":"t̠͡ʂ","-":" "
    },
    firstOrthography: function (word) {
      var map = {a:'а',ä:'ә',b:'б',c:'ц',č:'ч',d:'д',ď:'џ',e:'е',ë:'ө',
                 f:'ф',g:'г',h:'ь',i:'и',j:'ј',k:'к',l:'л',m:'м',n:'н',
                 o:'о',p:'п',r:'р',s:'с',t:'т',ť:'ҭ',u:'у',ü:'ү',v:'в',z:'з',ž:'ж'};
      var w = word.toLowerCase(), out = '';
      for (var i = 0; i < w.length; i++) out += map[w[i]] || w[i];
      return out.charAt(0).toUpperCase() + out.substring(1);
    },
    secondOrthography: () => "",
    preDefinedWords: [{
      "i":"a","me":"a","my":"au","we":"asa","our":"asau","ours":"asau",
      "you":"ün","your":"ünu","yours":"ünu","they":"ke","their":"kehu","theirs":"kehu",
      "he":"xam","it":"fe","she":"pan","his":"xamu","her":"panu","its":"fehu","hers":"panu",
      "hi":"čikok","hello":"čikok","bye":"Vanca","goodbye":"Vanca",
      "zero":"nuj","one":"uns","two":"cvel","three":"dit","four":"abis","five":"fij",
      "six":"cec","seven":"čan","eight":"olk","nine":"naf","ten":"drent",
      "hundred":"odrent","thousand":"kalo","to":"zun","not":"ei",
      "am":"uma","is":"uma","are":"uma","of":"vo","in":"an"
    }],
    cutResult: { "mine": "noun" },
    numbers: {
      0:'bo',1:'sa',2:'ke',3:'tek',4:'po',5:'ve',6:'ču',7:'mo',8:'žo',9:'ki',10:'du',
      20:'keput',30:'tekaput',40:'poput',50:'veput',60:'čuput',70:'moput',80:'žoput',90:'kiput',
      100:'gu',1000:'gota'
    },
    teens: {11:'sadup',12:'kedup',13:'tekadup',14:'podup',15:'vedup',16:'čudup',17:'modup',18:'žodup',19:'kidup'},
    phonology: {
      consonantsForDegemination: 'bčdďfgklmnprštťvzžx',
      simpleReplacements: [
        {find:'sz',replaceWith:'s'},{find:'z',replaceWith:'ž'},{find:'q',replaceWith:'k'},
        {find:'w',replaceWith:'v'},{find:'dh',replaceWith:'ď'},{find:'dj',replaceWith:'ď'},
        {find:'dg',replaceWith:'ď'},{find:'eo',replaceWith:'ë'},{find:'ee',replaceWith:'ë'},
        {find:'ea',replaceWith:'ë'},{find:'er',replaceWith:'ël'},{find:'ir',replaceWith:'ër'},
        {find:'th',replaceWith:'ť'},{find:'ite',replaceWith:'iťe'},{find:'y',replaceWith:'i'},
        {find:'uo',replaceWith:'o'},{find:'ai',replaceWith:'ai'},{find:'ua',replaceWith:'ua'},
        {find:'eu',replaceWith:'eu'},{find:'iu',replaceWith:'iu'},{find:'ue',replaceWith:'ü'},
        {find:'ou',replaceWith:'ü'},{find:'oe',replaceWith:'ö'},{find:'oö',replaceWith:'ö'},
        {find:'ae',replaceWith:'ä'},{find:'aä',replaceWith:'ä'},{find:'šl',replaceWith:'sl'},
        {find:'žč',replaceWith:'ž'},{find:'ts',replaceWith:'c'},{find:'h',replaceWith:'x'}
      ],
      contextualRules: [
        {pattern:/t([iüë])/g,replaceWith:'ť$1'},{pattern:/d([iüë])/g,replaceWith:'ď$1'},
        {pattern:/([čďgklxrštwzž])e/g,replaceWith:'$1ë'},
        {pattern:/([jťcčszvbpm])a/g,replaceWith:'$1ä'},
        {pattern:/([jťcszvbpmlžď])o/g,replaceWith:'$1ö'},
        {pattern:/([jťďčšžszc])u/g,replaceWith:'$1ü'},
        {pattern:/i([aeouäöüë])/g,replaceWith:'i$1'},{pattern:/e([aeouäöüë])/g,replaceWith:'e$1'},
        {pattern:/([bdklmnprstv])e/g,replaceWith:'$1e'},
        {pattern:/h([bčdďfgjklmnprštťvwzž])/g,replaceWith:'$1'},
        {pattern:/([aäeëi])h/g,replaceWith:'$1'},
        {pattern:/č([aeouäöüë])č/g,replaceWith:'č$1'},
        {pattern:/([aeouäöüë])s([bčdďfgjklmnprštťvwzž])/g,replaceWith:'$1s'},
        {pattern:/([ouäöë])k/g,replaceWith:'$1k'},{pattern:/c([ouäöë])/g,replaceWith:'c$1'},
        {pattern:/([bčdďfgklmnprštťvwzž])j/g,replaceWith:'$1'},
        {pattern:/a([i])/g,replaceWith:'ä$1'},{pattern:/([äöü])a/g,replaceWith:'$1'},
        {pattern:/([jťcčszvbpm])a([ji])/g,replaceWith:'$1ä$2'},
        {pattern:/([jťcszvbpmlžď])ou/g,replaceWith:'$1öu'}
      ],
      syncope: {minWordLength:5, vowelsToDrop:'uië', consonantSet:'bčdďfgjlmnprštťvzž'},
      finalDevoicing: [
        {find:'b',replaceWith:'p'},{find:'d',replaceWith:'t'},
        {find:'g',replaceWith:'k'},{find:'v',replaceWith:'f'}
      ],
      suffix: [{type:"verb",suffix:"ma"},{type:"adj",suffix:"ine"}],
      allowedAlphabet: 'aäbcčdďeëghxijklmnoprstťuüvzž'
    },
    typeLabel: {'noun':'Noun | Сонаними','verb':'Verb | Сонатегу','adj':'Adjective | Сонаомаdу','adv':'Adverb | Сонамар'},
    informalLabel: "Informal | Еиликамөтне",
    meaningLabel: "Dусесаxен",
    grammar: {
      conj: {and:'ja', or:'taj', but:'tamut', because:'kakos', so:'ini', if:'jos'},
      prep: {to:'zun', into:'zun', towards:'zun', from:'änak', for:'ťevar', in:'an', inside:'an', at:'an', on:'an', with:'sakan'},
      otherPrep: ['of','by','about','over','under','through','after','around','between','near','during','without','against','across'],
      wh: {what:'Tami', who:'Vxo', whose:'Vxa', why:'Simik', how:'Emit', which:'Kajo'},
      whObj: {what:'Tamis', who:'Vxos', which:'Kajos'},
      time: {yesterday:'Eneil', before:'Enen', ago:'Enen', earlier:'Enen', previously:'Enen', now:'Nit', later:'Sutat', soon:'Sutat'},
      adv: {very:'Tajnerit', also:'Oši', too:'Oši'},
      greet: {hello:'Čikok', hi:'Čikok', goodbye:'Vanca', bye:'Vanca'},
      pron: {i:'A',me:'A',we:'Asa',us:'Asa',you:'Ün',he:'Xam',him:'Xam',she:'Pan',her:'Pan',it:'Fe',this:'Klösk',that:'Klöskau',these:'Klöm',those:'Klömau',they:'Ke',them:'Ke',mine:'Au',ours:'Asau',yours:'Ünu',hers:'Panu',theirs:'Kehu',his:'Xamu',its:'Fehu'},
      poss: {my:'Au',our:'Asau',your:'Ünu',his:'Xamu',her:'Panu',its:'Fehu',their:'Kehu'},
      numw: {zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100,thousand:1000},
      modalMap: {can:'vouma', could:'vouma', must:'kopakuma', should:'isipitauma', may:'licasaluma', might:'licasaluma'},
      auxVerbs: {want:'auxaluma', need:'vetaruma', wouldLike:'auxaluma'},
      numSuffix: {thousand:'gota', hundred:'gu', hundredOne:'gu'},
      suffixes: {past:'ma', future:'uma', progressive:'in', perfect:'on', passive:'ak', gerund:'ilon'},
      copula: 'uma', have: 'Onuma', exist: 'Asaolema',
      relative: {subj:'sät', obj:'säti', oblique:'säno', poss:'säta'},
      imperativePrefix: 'so', politeSuffix: 'ivaolex', negationWord: 'ei', than: 'iku',
      possessSuffix: 'u', defaultOrder: 'SOV',
      modifierPosition: 'after', // 'before' = 前置，'after' = 后置
      adpositionPosition: 'after', // 'before' = 前置介词，'after' = 后置词
      advSuffix: 'ik', demonymSuffix: 'odine'
    },
    tts: {
      voice: 'et-EE-KertNeural', voicePrefix: 'et-EE', rate: 0.7,
      spell: function (word) {
        if (!word) return '';
        var w = word.toLowerCase();
        if (/[iaäeëoöuü]$/.test(w)) w += w.slice(-1);
        return w.replace(/č/g,'tš').replace(/š/g,'š').replace(/ž/g,'ž')
          .replace(/ť/g,'tšj').replace(/ď/g,'dž').replace(/c/g,'ts')
          .replace(/x/g,'h').replace(/ë/g,'õ').replace(/r/g,'ž');
      }
    }
  };
})(window.Conlang = window.Conlang || {});