(function(){
  var IN=window.IN,ex=IN.EXAM_SETS.H2020;
  function short(p,fields,per){p.inspera={type:'T',felt:fields,regel:{riktig:per,feil:0,blankt:0,min:0,maks:p.points},regelTekst:per+' poeng per riktig svar. Ingen minuspoeng på H2020.'};}
  ex.types={
    'H2020-2':function(p,i){
      if(i>=2){p.inspera={type:'F1',alternativer:['Ja','Nei'],svar:i===2?1:0,regel:{riktig:1,feil:0,blankt:0,min:0,maks:1},regelTekst:'1 poeng for riktig svar. Ingen minuspoeng.'};return;}
      short(p,[{etikett:'Svar på deloppgaven',godta:i===0?['C']:['5']}],1);
    },
    'H2020-3':function(p){
      var parts=IN.qsa('.et-parts >li:not(.et-note)',p.oppgave).slice(0,8),answers=[0,2,2,0,0,1,1,0];
      p.inspera={type:'M',kolonner:['Egenskapen gjelder allerede: ingenting','Legge til kanter','Fjerne kanter'],rader:parts.map(function(li,i){return {s:li.innerHTML,svar:answers[i],explain:(p.perfekt.svar[i]||{}).tekst};}),regel:{riktig:1,feil:0,blankt:0,min:0,maks:8},regelTekst:'1 poeng per riktig svar. Ingen minuspoeng.'};
      IN.qsa('.et-parts',p.oppgave).forEach(function(n){n.remove();});
    },
    'H2020-4':function(p){short(p,[{etikett:'Hele arrayet fra indeks 0 til 9 (_ = tom)',godta:['29,_,_,93,74,13,45,_,48,99','[29,_,_,93,74,13,45,_,48,99]','29,null,null,93,74,13,45,null,48,99']}],2);},
    'H2020-5':function(p){short(p,[{etikett:'(a) k = 1',godta:['Intersection1','1']},{etikett:'(b) k = log n',godta:['Intersection1','1','Intersection3','3']},{etikett:'(c) k = n',godta:['Intersection3','3']},{etikett:'(d) k = n²',godta:['Intersection3','3']}],3);}
  };
})();
