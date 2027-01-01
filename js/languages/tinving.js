(function (NS) {
  const L = NS.languages = NS.languages || {};
  L.tinving = {
    name: 'Tinving | ژەبەسوقتين',
    baseLang: "hu",
    title: 'Tinving Dictionary<br>تارشو ژەبەسوقتينولق',
    placeholder: 'اكتب كلمة أو جملة...',
    statusReady: 'Ready · سچەولق',
    searchLabel: 'Search',
    noResults: 'No translations found | تاشفوت نەم لەلوقاش',
    foundLabel: 'تاشفوت $ لەلوقاش',
    translationLabel: 'translation | تاشفوت',
    wordCountLabel: 'تاشفوت',
    shortName: 'Tinving',
    ipaMappings: {
      "a":"a","ä":"ɛ","b":"b","c":"t͡s","č":"t͡ʃ","d":"d","ď":"ʒ","e":"e",
      "ë":"ɤ","f":"f","g":"ɡ","h":"h","x":"x","i":"i","j":"j","k":"k",
      "l":"l","m":"m","n":"n","o":"ɔ","ö":"œ","p":"p","r":"r","s":"s",
      "š":"ʃ","t":"t","ť":"c","u":"u","ü":"y","v":"v","z":"z","ž":"ʒ",
      "q":"q","ġ":"ɣ","ḥ":"ʁ","-":" "
    },
    firstOrthography: function (word) {
      var map = {a:'ا',ä:'ە',b:'ب',c:'تس',č:'چ',d:'د',ď:'ژ',e:'ە',ë:'ۆ',
                 f:'ف',g:'گ',h:'ه',x:'خ',i:'ي',j:'ي',k:'ك',l:'ل',m:'م',n:'ن',
                 o:'و',ö:'ۆ',p:'پ',r:'ر',s:'س',š:'ش',t:'ت',ť:'ط',u:'و',ü:'ۈ',
                 v:'ڤ',z:'ز',ž:'ژ',q:'ق',ġ:'غ',ḥ:'ح','-':' '};
      var w = word.toLowerCase(), out = '';
      for (var i = 0; i < w.length; i++) out += map[w[i]] || w[i];
      return out.charAt(0).toUpperCase() + out.slice(1);
    },
    secondOrthography: w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
    preDefinedWords: [{
      "i":"ik","me":"ik","my":"ikra","we":"iln","our":"ilnra","ours":"ilnra",
      "you":"ün","your":"ünra","yours":"ünra","they":"nek","their":"nekra","theirs":"nekra",
      "he":"xon","it":"së","she":"lon","his":"xonra","her":"lonra","its":"sëra","hers":"lonra",
      "hi":"čikoq","hello":"čikoq","bye":"vajkl","goodbye":"vajkl",
      "zero":"nül","one":"ëns","two":"cü","three":"dvë","four":"apr","five":"vüf",
      "six":"šëk","seven":"čëm","eight":"ëxt","nine":"nëf","ten":"dës",
      "hundred":"üds","thousand":"mlk","to":"cün",
      "am":"sut","is":"sut","are":"sut","of":"vr","in":"ën",
      "not":"eiq","please":"ivlq","than":"ikun"
    }],
    cutResult: { "mine": "noun" },
    numbers: {
      0:'bug',1:'šën',2:'kü',3:'tëx',4:'püš',5:'veš',6:'čuk',7:'mux',8:'žut',9:'xiš',10:'düp',
      20:'küpt',30:'tëxpt',40:'püšpt',50:'vešpt',60:'čukpt',70:'muxpt',80:'žutpt',90:'xišpt',
      100:'gus',1000:'xotan'
    },
    teens: {11:'šënds',12:'küds',13:'tëxds',14:'püšds',15:'vešds',16:'čukds',17:'muxds',18:'žutds',19:'xišds'},
    phonology: {
      consonantsForDegemination: 'bčdďfgklmnprštťvzžxqġḥ',
      simpleReplacements: [
        {find:'th',replaceWith:'ť'},{find:'dh',replaceWith:'ď'},{find:'kh',replaceWith:'x'},
        {find:'gh',replaceWith:'ġ'},{find:'ph',replaceWith:'f'},{find:'sz',replaceWith:'š'},
        {find:'z',replaceWith:'ž'},{find:'w',replaceWith:'v'},{find:'h',replaceWith:'x'},
        {find:'y',replaceWith:'i'},{find:'aa',replaceWith:'a'},{find:'ee',replaceWith:'e'},
        {find:'ii',replaceWith:'i'},{find:'oo',replaceWith:'o'},{find:'uu',replaceWith:'u'},
        {find:'ir',replaceWith:'ër'},{find:'uo',replaceWith:'o'},{find:'ai',replaceWith:'aj'},
        {find:'ua',replaceWith:'wa'},{find:'eu',replaceWith:'ev'},{find:'iu',replaceWith:'iv'},
        {find:'ue',replaceWith:'ü'},{find:'oe',replaceWith:'ö'},{find:'ae',replaceWith:'ä'}
      ],
      contextualRules: [
        {pattern:/t([ieäöüë])/g,replaceWith:'ť$1'},
        {pattern:/d([ieäöüë])/g,replaceWith:'ď$1'},
        {pattern:/k([ieäöüë])/g,replaceWith:'č$1'},
        {pattern:/i([aeouäöüë])/g,replaceWith:'j$1'},
        {pattern:/e([aeouäöüë])/g,replaceWith:'j$1'},
        {pattern:/([bdklmnprstv])e/g,replaceWith:'$1je'},
        
        // 仅针对极度弱化的央元音 ë 进行脱落，保留 a, e, i, o, u
        {pattern:/^[eië](?=[bčdďfgklmnprštťvzžxqġḥ])/g,replaceWith:''},
        {pattern:/([bčdďfgklmnprštťvzžxqġḥ])ë([bčdďfgklmnprštťvzžxqġḥ])/g,replaceWith:'$1$3'},

        {pattern:/([aeiouäöüë])s([bčdďfgklmnprštťvzž])/g,replaceWith:'$1š$2'},
        {pattern:/([ouäöë])k/g,replaceWith:'$1q'},
        {pattern:/c([ouäöë])/g,replaceWith:'q$1'},
        {pattern:/([bčdďfgklmnprštťvzž])j/g,replaceWith:'$1'},
        
        // 去掉了无条件词尾脱元音的规则，保证基础词汇不被砍得太碎
        {pattern:/([bdg])$/g,replaceWith:'$1'},
        {pattern:/n([kgq])/g,replaceWith:'n$1'},
        {pattern:/m([ptk])/g,replaceWith:'m$1'}
      ],
      // 智能元音脱落：只对长词（>=5）的词中弱元音进行脱落
      syncope: {minWordLength:5, vowelsToDrop:'eiëui', consonantSet:'bčdďfgjklmnprštťvzžxqġḥ'},
      finalDevoicing: [
        {find:'b',replaceWith:'p'},{find:'d',replaceWith:'t'},
        {find:'g',replaceWith:'k'},{find:'v',replaceWith:'f'},
        {find:'ž',replaceWith:'š'},{find:'z',replaceWith:'s'},{find:'ġ',replaceWith:'x'}
      ],
      suffix: [{type:'verb',suffix:'uq'},{type:'adj',suffix:'olq'}],
      // 【关键修复】补上了 š 和 f，防止字符被 allowedAlphabet 过滤掉
      allowedAlphabet: 'aäbcčdďeëfghxijklmnoöpqrsštťuüvzžġḥ'
    },
    typeLabel: {'noun':'Noun | فون','verb':'Verb | يگە','adj':'Adjective | نەمەلە','adv':'Adverb | ژوشوخاتارو'},
    informalLabel: "Informal | الوسخيڤاتەيق",
    meaningLabel: "گوسالاوقۆن",
    romanized: true,
    grammar: {
      conj: {and:'ja', or:'taj', but:'tamut', because:'kakos', so:'ini', if:'jos'},
      prep: {to:'cün', into:'cün', towards:'cün', from:'ënk', for:'ťevr', in:'ën', inside:'ën', at:'ën', on:'ën', with:'skn'},
      otherPrep: ['of','by','about','over','under','through','after','around','between','near','during','without','against','across'],
      wh: {what:'Tami', who:'Vxü', whose:'Vxa', why:'Simik', how:'Emit', which:'Kaj'},
      whObj: {what:'Tamis', who:'Vxüs', which:'Kajs'},
      time: {yesterday:'Enl', before:'En', ago:'En', earlier:'En', previously:'En', now:'Nit', later:'Sut', soon:'Sut'},
      adv: {very:'Tajnr', also:'Öši', too:'Öši'},
      greet: {hello:'Čikoq', hi:'Čikoq', goodbye:'Vajkl', bye:'Vajkl'},
      pron: {i:'Ik',me:'Ik',we:'Iln',us:'Iln',you:'Ün',he:'Xon',him:'Xon',she:'Lon',her:'Lon',it:'Së',this:'Klošk',that:'Klošq',these:'Klom',those:'Klomq',they:'Nek',them:'Nek',mine:'Ikra',ours:'Ilnra',yours:'Ünra',hers:'Lonra',theirs:'Nekra',his:'Xonra',its:'Sëra'},
      poss: {my:'Ikra',our:'Ilnra',your:'Ünra',his:'Xonra',her:'Lonra',its:'Sëra',their:'Nekra'},
      numw: {zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100,thousand:1000},
      modalMap: {can:'vouq', could:'vouq', must:'kopakuq', should:'isipitauq', may:'licasaluq', might:'licasaluq'},
      auxVerbs: {want:'auxaluq', need:'vetaruq', wouldLike:'auxaluq'},
      numSuffix: {thousand:'xotan', hundred:'gus', hundredOne:'gus'},
      suffixes: {past:'aš', future:'üš', progressive:'ën', perfect:'ön', passive:'aq', gerund:'ilq'},
      copula: 'sut', have: 'Onuq', exist: 'Asaolemuq',
      relative: {subj:'ťet', obj:'ťeti', oblique:'ťeno', poss:'ťeta'},
      imperativePrefix: 'so', politeSuffix: 'ivlq', negationWord: 'eiq', than: 'ikun',
      possessSuffix: 'ra', defaultOrder: 'SOV',
      modifierPosition: 'after', // 'before' = 前置，'after' = 后置
      adpositionPosition: 'after', // 'before' = 前置介词，'after' = 后置词
      advSuffix: 'ik', demonymSuffix: 'ölolq'
    },
    tts: {
      voice: 'et-EE-KertNeural', voicePrefix: 'et-EE', rate: 0.7,
      spell: function (word) {
        if (!word) return '';
        var w = word.toLowerCase();
        if (/[aeiouıöüä]$/.test(w)) w += w.slice(-1);
        return w.replace(/ḥ/g, 'h')
         .replace(/ġ/g, 'g')
         .replace(/q/g, 'k')
         .replace(/č/g, 'tš')
         .replace(/š/g, 'š')
         .replace(/ž/g, 'ž')
         .replace(/ť/g, 'tj')
         .replace(/ď/g, 'dj')
         .replace(/c/g, 'ts')
         .replace(/x/g, 'h')
         .replace(/ë/g, 'õ')    // 映射到爱沙尼亚语的 Õ [ɤ] 闭中元音
         .replace(/ä/g, 'ä')
         .replace(/ö/g, 'ö')
         .replace(/ü/g, 'ü');
      }
    }
  };
})(window.Conlang = window.Conlang || {});