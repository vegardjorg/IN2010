(function () {
  var IN=window.IN, ex=IN.EXAM_SETS.H2021;
  var tf=[
    ['Etter i iterasjoner av den ytre loopen i Bubble sort, er de i første elementene sortert.',false,'Bubble sort plasserer de største sist, ikke først.'],
    ['Etter i iterasjoner av den ytre loopen i Bubble sort, er de i siste elementene sortert.',true,'Etter hver runde ligger det største av de gjenværende elementene bakerst.'],
    ['Bubble sort bytter kun elementer som står direkte ved siden av hverandre.',true,'Algoritmen sammenligner og bytter naboelementer.'],
    ['Bubble sort garanterer et minimalt antall bytter.',false,'Den kan bruke flere nabobytter der ett direkte bytte hadde vært nok.'],
    ['Etter i iterasjoner av den ytre loopen i Selection sort, er de i første elementene sortert.',true,'Hver runde velger neste minste og plasserer det i prefikset.'],
    ['Etter i iterasjoner av den ytre loopen i Selection sort, er de i siste elementene sortert.',false,'Det er prefikset som er ferdig, ikke suffikset.'],
    ['Selection sort bytter kun elementer som står direkte ved siden av hverandre.',false,'Den bytter med minste element i resten, som kan være langt unna.'],
    ['Selection sort garanterer et minimalt antall bytter.',true,'Dette er sensors svar for kursets Selection sort-variant, som plasserer neste minste med direkte bytter.'],
    ['Etter i iterasjoner av den ytre loopen i Insertion sort, er de i første elementene sortert.',true,'Et sortert prefiks utvides én plass av gangen.'],
    ['Etter i iterasjoner av den ytre loopen i Insertion sort, er de i siste elementene sortert.',false,'Elementene bakerst er ennå ikke ferdig behandlet.'],
    ['Insertion sort bytter kun elementer som står direkte ved siden av hverandre.',true,'Kursets variant bytter elementet bakover ett nabopar om gangen.'],
    ['Insertion sort garanterer et minimalt antall bytter.',false,'Mange nabobytter kan erstattes av færre direkte bytter i andre algoritmer.']
  ];
  IN.EXAM_2021_SORTERING=function(){return [{key:'SET-H2021-3',id:'o-SET-H2021-3',year:'H2021',parent:'H2021-3',theme:'sortering',oppgave_nr:'Oppgave 3',title:'Litt sortering',points:10,
    kilde:'Oppgavetekst: UiO, IN2010 H2021, Litt sortering, side 5. Fasit: sensorveiledningen side 5–6.',ordrett:true,
    oppgave:IN.el('div',{html:'<p>For hver av påstandene nedenfor kan du anta at A er et array med n elementer, og at i er et heltall 0 ≤ i &lt; n. Svar Sant eller Usant.</p>'}),
    perfekt:{type:'eksamen',svar:tf.map(function(r,i){return {del:'('+String.fromCharCode(97+i)+')',tekst:'<p><b>'+(r[1]?'Sant.':'Usant.')+'</b> '+r[2]+'</p>'};}),sensor:{kilde:'Kilde: sensorveiledning IN2010 H2021, Litt sortering, side 5–6.',deler:tf.map(function(r,i){return {del:'('+String.fromCharCode(97+i)+')',fasit:'<p>'+(r[1]?'Sant':'Usant')+'</p>'};}),merknad:'Det gis 1 poeng for riktig svar og −1 for feil eller ubesvart. Maksimalt får man 10 poeng, som vil si at man kan få full uttelling med én feil. Man kan ikke få mindre enn 0 poeng totalt.'}},
    inspera:{type:'M',kolonner:['Sant','Usant'],rader:tf.map(function(r,i){return {s:'('+String.fromCharCode(97+i)+') '+r[0],svar:r[1]?0:1,explain:r[2]};}),regelTekst:'1 poeng for riktig, −1 for feil eller ubesvart. Maks 10 og minst 0 poeng (12 påstander).',regel:{riktig:1,feil:-1,blankt:-1,min:0,maks:10}}}];};
  function short(p, fields, per) {p.inspera={type:'T',felt:fields,regel:{riktig:per,feil:0,blankt:0,min:0,maks:p.points},regelTekst:per+' poeng per riktig deloppgave. Ingen minuspoeng.'};}
  ex.types={
    'H2021-2':function(p){short(p,[{etikett:'(a) Stabil sortering?',godta:['nei','usant','false']},{etikett:'(b) Alder i A[8]',godta:['22','22 år']},{etikett:'(c) Sorteringsalgoritme',godta:['Bucket sort','bøttesortering','bucketsort']}],1);},
    'H2021-4':function(p){short(p,[{etikett:'(a) Array etter RemoveMin',godta:['11,28,27,43,32,66,55,59','[11,28,27,43,32,66,55,59]']},{etikett:'(b) Array etter Insert(7)',godta:['4,7,11,43,28,27,55,59,66,32','[4,7,11,43,28,27,55,59,66,32]']},{etikett:'(c) Minste mulige verdi på dybde 4',godta:['27']}],2);},
    'H2021-5':function(p){short(p,[{etikett:'(a) Høyde',godta:['4']},{etikett:'(b) Dybden til e',godta:['2']},{etikett:'(c) Lengden på kodet tekst',godta:['26','26 bits']},{etikett:'(d) Antall noder med åtte symboler',godta:['15']},{etikett:'(e) Største høyde med åtte symboler',godta:['7']}],1);},
    'H2021-7':function(p){p.inspera={type:'M',kolonner:['Bredde-først søk','Dijkstra','Bellman-Ford','Topologisk sortering'],rader:[{s:'Ingen negative kantvekter',svar:1},{s:'Vektet DAG',svar:3},{s:'Uvektet graf',svar:0},{s:'Ingen negative sykler (negative kanter tillatt)',svar:2}],regel:{riktig:2,feil:0,blankt:0,min:0,maks:8},regelTekst:'2 poeng per riktig svar. Ingen minuspoeng.'};}
  };
})();
