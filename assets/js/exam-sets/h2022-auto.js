(function () {
  var IN=window.IN, ex=IN.EXAM_SETS.H2022;
  function matrix(p, columns, rows, max, rule) {
    p.points=max;
    p.inspera={type:"M",kolonner:columns,rader:rows,regel:rule||{riktig:1,feil:0,blankt:0,min:0,maks:max,alleRiktig:max},regelTekst:"Riktig svar gir "+(rule?rule.riktig:1)+" poeng per rad. Feil og ubesvart gir 0. Maks "+max+" poeng."};
  }
  ex.types={
    "H2022-3":function(p){
      var columns=["Ingen","G1","G2","Begge"], keys=[3,0,1,1,2,0,0,2,2,3];
      var parts=IN.qsa('.et-parts >li:not(.et-note)',p.oppgave).slice(0,10);
      var rows=parts.map(function(li,i){return {s:li.innerHTML.replace(/<span class="et-p">[\s\S]*?<\/span>/g,''),svar:keys[i],explain:(p.perfekt.svar[i]||{}).tekst};}).filter(function(r,i){return i!==8;});
      IN.qsa('.et-parts',p.oppgave).forEach(function(n){n.remove();});
      p.oppgave.appendChild(IN.el('p',{class:'small muted',text:'Utgått fra sensuren: «Grafen blir ett tre hvis vi fjerner én kant». Den er bevart her som informasjon, men inngår ikke i rettingen. Øvingen gir maks 9 råpoeng for de ni vurderte påstandene.'}));
      matrix(p,columns,rows,9);
    },
    "H2022-4":function(p){
      p.inspera={type:"T",felt:[{etikett:"(a) Nummer på treet",godta:["5","(5)"]},{etikett:"(b) Sum av trenumrene",godta:["6"]},{etikett:"(c) Sum av trenumrene",godta:["11"]}],regel:{riktig:2,feil:0,blankt:0,min:0,maks:6},regelTekst:"2 poeng per riktig deloppgave. Ingen minuspoeng."};
    },
    "H2022-6":function(p){
      var cols=["O(1)","O(|V| + |E|)","O((|V| + |E|) · log |V|)","O(|V| · |E|)"],names=["DFSFull","Prim","TopSort","BellmanFord"],answers=[1,2,1,3];
      matrix(p,cols,names.map(function(n,i){return {s:n,svar:answers[i],explain:(p.perfekt.svar[i]||{}).tekst};}),8,{riktig:2,feil:0,blankt:0,min:0,maks:8});
    }
  };
})();
