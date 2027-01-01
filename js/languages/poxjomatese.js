(function (NS) {
  const L = NS.languages = NS.languages || {};
  L.poxjomatese = {
    name: 'Poxjomatese | Poxjomapucut',
    baseLang: "fi",
    title: 'Poxjomatese Dictionary<br>Eyrjasanak Poxjomapucutine',
    placeholder: 'Nasa ont Pijuta Noan Sokcatuta čun',
    statusReady: 'Ready · Misvaline',
    searchLabel: 'Search',
    noResults: 'No translations found | Noan Anit Talojutahasonak',
    foundLabel: 'Noan $ Talojutahon',
    translationLabel: 'translation | Talojutahon',
    wordCountLabel: 'Noan',
    shortName: 'Poxjomatese',
    ipaMappings: {
      "a":"a","ä":"ɛ","b":"b","c":"t͡sʰ","č":"t̠͡ʂʰ","d":"d","ď":"ʒ","e":"e",
      "ë":"ɤ","f":"f","g":"g","h":"'","x":"x","i":"i","j":"j","k":"k","l":"l","m":"m",
      "n":"n","o":"ɔ","ö":"œ","p":"p","r":"ʐ","s":"s","š":"ʂ","t":"t","ť":"t͡ɕʰ",
      "u":"u","ü":"y","v":"v","z":"z","ž":"t̠͡ʂ","-":" "
    },
    firstOrthography: function (w) {
      var x = w.toLowerCase();
      x = x.replace(/ä/g,'ay').replace(/č/g,'cy').replace(/ď/g,'dy')
        .replace(/ë/g,'ey').replace(/ü/g,'uy').replace(/ö/g,'oy')
        .replace(/š/g,'sy').replace(/ť/g,'ty').replace(/ž/g,'zy');
      return x.charAt(0).toUpperCase() + x.substring(1);
    },
    secondOrthography: () => "",
    preDefinedWords: [{
      "i":"el","me":"el","my":"elo","we":"ila","our":"ilao","ours":"ilao",
      "you":"jun","your":"juna","yours":"juna","they":"pe","their":"peo","theirs":"peo",
      "he":"san","it":"te","she":"len","his":"sano","her":"leno","its":"teo","hers":"leno",
      "hi":"čikokč","hello":"čikokč","bye":"Vačla","goodbye":"Vačla",
      "zero":"noj","one":"ont","two":"čol","three":"drel","four":"abir","five":"vil",
      "six":"ček","seven":"čam","eight":"ot","nine":"niv","ten":"dis",
      "hundred":"udis","thousand":"fal","to":"čun",
      "am":"zuta","is":"zuta","are":"zuta","of":"vol","in":"an","or":"gal"
    }],
    cutResult: { "mine": "noun" },
    numbers: {
      0:'bog',1:'san',2:'kve',3:'täk',4:'pes',5:'ves',6:'čug',7:'mok',8:'žot',9:'gis',10:'dup',
      20:'kveput',30:'täkaput',40:'pesaput',50:'vesaput',60:'čugaput',70:'mokaput',80:'žotaput',90:'gisaput',
      100:'gus',1000:'gotan'
    },
    teens: {11:'sandup',12:'kvedup',13:'täkadup',14:'pesadup',15:'vesadup',16:'čugadup',17:'mokadup',18:'žotadup',19:'gisadup'},
    phonology: {
      consonantsForDegemination: 'bčdďfgklmnprštťvzžx',
      simpleReplacements: [
        {find:'sz',replaceWith:'s'},{find:'z',replaceWith:'ž'},{find:'q',replaceWith:'k'},
        {find:'w',replaceWith:'v'},{find:'dh',replaceWith:'ď'},{find:'ir',replaceWith:'ër'},
        {find:'y',replaceWith:'i'},{find:'uo',replaceWith:'o'},{find:'ai',replaceWith:'äi'},
        {find:'ua',replaceWith:'oa'},{find:'eu',replaceWith:'eu'},{find:'iu',replaceWith:'ju'},
        {find:'ťi',replaceWith:'ti'},{find:'ue',replaceWith:'ü'},{find:'uü',replaceWith:'ü'},
        {find:'oe',replaceWith:'ö'},{find:'oö',replaceWith:'ö'},{find:'ae',replaceWith:'ä'},
        {find:'aä',replaceWith:'ä'},{find:'šl',replaceWith:'šel'},{find:'žč',replaceWith:'šč'},
        {find:'ts',replaceWith:'c'},{find:'kk',replaceWith:'k'},{find:'pp',replaceWith:'p'},
        {find:'tt',replaceWith:'t'},{find:'h',replaceWith:'c'},{find:'cl',replaceWith:'cil'}
      ],
      contextualRules: [
        {pattern:/t([ieäöüë])/g,replaceWith:'ť$1'},{pattern:/i([aeouäöüë])/g,replaceWith:'ij$1'},
        {pattern:/e([aeouäöüë])/g,replaceWith:'ej$1'},{pattern:/([bdklmnprstv])e/g,replaceWith:'$1je'},
        {pattern:/h([bčdďfgjklmnprštťvwzž])/g,replaceWith:'h$1'},
        {pattern:/([aäeëi])h/g,replaceWith:'$1'},
        {pattern:/č([aeouäöüë])č/g,replaceWith:'č$1š'},
        {pattern:/([aeouäöüë])s([bčdďfgjklmnprštťvwzž])/g,replaceWith:'$1š'},
        {pattern:/([ouäöë])k/g,replaceWith:'$1kch'},{pattern:/c([ouäöë])/g,replaceWith:'c$1'},
        {pattern:/([bčdďfgklmnprštťvwzž])j/g,replaceWith:'$1j'},
        {pattern:/([aäoöuü])r/g,replaceWith:'$1rr'},{pattern:/([mn])b/g,replaceWith:'$1p'},
        {pattern:/([aäeë])l([aäeë])/g,replaceWith:'$1ll$2'}
      ],
      syncope: {minWordLength:5, vowelsToDrop:'uë', consonantSet:'bčdďfgjklmnprštťvzž'},
      finalDevoicing: [
        {find:'b',replaceWith:'p'},{find:'d',replaceWith:'t'},
        {find:'g',replaceWith:'k'},{find:'v',replaceWith:'f'},{find:'ž',replaceWith:'š'}
      ],
      suffix: [{type:'verb',suffix:'uta'},{type:'adj',suffix:'ine'}],
      allowedAlphabet: 'aäbcčdďeëghijklmnoprstuüvzž'
    },
    typeLabel: {'noun':'Noun | Ivisubsta','verb':'Verb | Vjebi','adj':'Adjective | Ivijadjek','adv':'Adverb | Avjebi'},
    informalLabel: "Informal | Ejlinjemodoline",
    meaningLabel: "ismjek",
    grammar: {
      conj: {and:'ja', or:'gal', but:'tamut', because:'kakos', so:'ini', if:'jos'},
      prep: {to:'čun', into:'čun', towards:'čun', from:'änak', for:'ťevar', in:'an', inside:'an', at:'an', on:'an', with:'sakan'},
      otherPrep: ['of','by','about','over','under','through','after','around','between','near','during','without','against','across'],
      wh: {what:'Tami', who:'Vxo', whose:'Vxa', why:'Simik', how:'Emit', which:'Kajo'},
      whObj: {what:'Tamis', who:'Vxos', which:'Kajos'},
      time: {yesterday:'Eneil', before:'Enen', ago:'Enen', earlier:'Enen', previously:'Enen', now:'Nit', later:'Sutat', soon:'Sutat'},
      adv: {very:'Tajnerit', also:'Oši', too:'Oši'},
      greet: {hello:'Čikokch', hi:'Čikokch', goodbye:'Vačla', bye:'Vačla'},
      pron: {i:'El',me:'El',we:'Ila',us:'Ila',you:'Jun',he:'San',him:'San',she:'Len',her:'Len',it:'Te',this:'Klošk',that:'Kloško',these:'Klom',those:'Klomo',they:'Pe',them:'Pe',mine:'Elo',ours:'Ilao',yours:'Juna',hers:'Leno',theirs:'Peo',his:'Sano',its:'Teo'},
      poss: {my:'Elo',our:'Ilao',your:'Juna',his:'Sano',her:'Leno',its:'Teo',their:'Peo'},
      numw: {zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100,thousand:1000},
      modalMap: {can:'voutu', could:'voutu', must:'kopakuta', should:'isipitauta', may:'licasaluta', might:'licasaluta'},
      auxVerbs: {want:'auxaluta', need:'vetaruta', wouldLike:'auxaluta'},
      numSuffix: {thousand:'gotan', hundred:'gus', hundredOne:'gus'},
      suffixes: {past:'az', future:'uz', progressive:'in', perfect:'on', passive:'ak', gerund:'ilon'},
      copula: 'zuta', have: 'Onuta', exist: 'Asaolemuta',
      relative: {subj:'sät', obj:'säti', oblique:'säno', poss:'säta'},
      imperativePrefix: 'so', politeSuffix: 'ivaolex', negationWord: 'ei', than: 'iku',
      possessSuffix: 'o', defaultOrder: 'SOV',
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
        return w.replace(/č/g,'tš').replace(/š/g,'š').replace(/ž/g,'ž')
          .replace(/ť/g,'tšj').replace(/ď/g,'dž').replace(/c/g,'ts')
          .replace(/x/g,'h').replace(/ë/g,'õ').replace(/r/g,'ž');
      }
    }
  };
})(window.Conlang = window.Conlang || {});