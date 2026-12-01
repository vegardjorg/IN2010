/* Beskrivende opptelling. Ingen prøveoppgaver får telle som historikk. */
(function(){
  "use strict";
  var IN=window.IN,el=IN.el,years=Object.keys(IN.EXAM_SETS).filter(function(y){return /^H\d{4}$/.test(y);}).sort();
  var labels={begreper:'Oppvarming',sortering:'Sortering',sok:'Søk og arrayproblemer',heap:'Heap og prioritetskø',traer:'Trær',hashing:'Hashing',grafer:'Grafer',lister:'Lister og stakk',strategi:'Kompleksitet / strategier',del1:'Blandet sant/usant'};
  var data=years.map(function(y){
    var ex=IN.EXAM_SETS[y],themes={},groups=[];
    ex.groups.forEach(function(g){
      var theme,points,title;
      if(g.custom){var custom=typeof g.custom==='function'?g.custom():g.custom;theme=custom[0].theme;points=custom.reduce(function(s,o){return s+o.points;},0);title=g.title;}
      else{var entries=IN.KORT_DATA[g.key]||[];if(g.side)entries=entries.filter(function(e){return e.side===g.side;});var specs=entries.map(function(e){return {side:e.side,d:e.fn()};}).sort(function(a,b){return b.d.points-a.d.points;});var best=specs[0];theme=g.key==='H2025-1'?'begreper':best.side;points=best.d.points;title=best.d.title;}
      themes[theme]=(themes[theme]||0)+points;groups.push({key:g.key,title:title,theme:theme,points:points});
    });
    return {year:y,themes:themes,groups:groups,published:groups.reduce(function(s,g){return s+g.points;},0),total:ex.total||100,missing:ex.missing||null};
  });
  IN.EXAM_HISTORY=data;
  var host=IN.qs('#exam-analysis');
  function table(headers,rows){var t=el('table');t.appendChild(el('thead',null,[el('tr',null,headers.map(function(h){return el('th',{scope:'col',text:h});}))]));t.appendChild(el('tbody',null,rows.map(function(r){return el('tr',null,r.map(function(v,i){return el(i?'td':'th',i?{text:String(v)}:{scope:'row',text:String(v)});}));})));host.appendChild(el('div',{class:'table-wrap'},[t]));}
  host.appendChild(el('h2',{text:'Hva inngår i analysen?'}));
  host.appendChild(el('p',{text:'Seks ordinære høstsett, H2020–H2025, fra de lokale eksamens- og sensor-PDF-ene. H2025-påstandene er supplert fra materialet brukeren fant. H2023 og H2024 mangler de blandede Inspera-påstandene. Årets egenlagde prøveeksamen inngår ikke i tellingene.'}));
  table(['Sett','Publiserte råpoeng','Trykt total','Dekning / merknad'],data.map(function(d){return [d.year,d.published,d.total,d.year==='H2020'?'Hjemmeeksamen, 110 råpoeng':d.year==='H2022'?'100 nominelt; én grafpåstand strøket av sensor, øvingen retter 99':d.missing?'Blandet T/F-del ikke tilgjengelig':'Alle oppgaver tilgjengelige'];}));
  host.appendChild(el('h2',{text:'Egne oppgaver per hovedtema'}));
  host.appendChild(el('p',{text:'En hel oppgave klassifiseres under hovedtemaet i kortbanken. Subanagram-oppgaven i 2020 er fordelt mellom hashing (a–c) og sortering (d), slik den er delt i materialet. Delpoeng telles ikke som nye uavhengige observasjoner. Blandet T/F gir ikke separate treff for hvert tema som nevnes i én påstand. Tall i årskolonnene er nominelle poeng; frekvens er antall år med minst én slik oppgave.'}));
  var themes=Object.keys(labels).filter(function(t){return data.some(function(d){return d.themes[t];});});
  var stats=themes.map(function(t){var count=data.filter(function(d){return d.themes[t]>0;}).length;return {theme:t,count:count,points:data.reduce(function(s,d){return s+(d.themes[t]||0);},0)};}).sort(function(a,b){return b.count-a.count||b.points-a.points;});
  table(['Hovedtema'].concat(years).concat(['Antall år','Andel av sett']),stats.map(function(s){return [labels[s.theme]].concat(data.map(function(d){return d.themes[s.theme]||'–';})).concat([s.count+'/6',Math.round(s.count/6*100)+' %']);}));
  host.appendChild(el('h2',{text:'Hva betyr frekvensene for 2026?'}));
  host.appendChild(el('p',{text:'Dette er beskrivende statistikk, ikke en kalibrert sannsynlighetsmodell. Seks sett er et lite og avhengig utvalg: samme kurs og ofte samme oppgaveforfatter gjenbruker mønstre. Pensum, tid og eksamensformat kan endres. «5 av 6» betyr derfor ikke «83 prosent sjanse på eksamen». Manglende T/F-påstander gjør særlig begrepsdekningen i 2023–2024 ukjent.'}));
  host.appendChild(el('p',{text:'H2020 skiller seg ut som hjemmeeksamen med hjelpemidler og 110 råpoeng. H2021–H2022 har flere navngitte, automatisk rettede småoppgaver. H2023–H2025 er det nærmeste strukturelle grunnlaget for prøveeksamenen: oppvarming 2 poeng, blandet T/F 22–32 poeng og 6–7 større oppgaver. T/F-andelen i disse tre settene har minimum 22, median 26 og maksimum 32 poeng. Del 2 har henholdsvis 66, 76 og 72 poeng.'}));
  host.appendChild(el('h2',{text:'Hvorfor disse oppgavene i prøveeksamen 2026?'}));
  table(['Oppgave / poeng','Valg og historisk grunnlag'],[
    ['Oppvarming · 2','Samme to begreper går igjen i alle seks sett.'],
    ['Blandet T/F · 26','Medianen for H2023–H2025 er 26. Egenlagde påstander tester sentrale begreper uten å utgi seg for å være tidligere eksamen.'],
    ['Linear probing · 10','Hashing har egne oppgaver i H2020, H2021, H2022, H2024 og H2025; probing i H2020/H2022, chaining i H2025.'],
    ['Avhengigheter / topologisk sortering · 11','Sykler, avhengigheter og rekkefølge går igjen, blant annet H2021 13, H2023 7 og H2025 3.'],
    ['Kontroller søketre · 12','Treoppgaver går igjen. Valgt algoritmisk mønster fra H2022 11, med nye delspørsmål og eksplisitt analyse av stakkplass.'],
    ['Median med heaps · 12','Prioritetskøer og heaps er gjennomgående; mønsteret bygger på H2024 7 med nye invarianter og formuleringer.'],
    ['Finn gjentatt verdi · 12','Kjøretrappen kvadratisk → sortering → hashing er sentral, særlig H2023 3 og H2025 6.'],
    ['Beredskapsnett · 15','Sammensatte grafscenarier går igjen i alle seks år. Kombinerer nåbarhet, MST, separasjonsnoder og negative sykler.']]);
  host.appendChild(el('p',{class:'callout',text:'Sum: 100 poeng. Dette er et begrunnet øvingsutvalg, ikke et forslag til den offisielle eksamenen. Prøvesettets poeng og rubrikker er egne anslag. Sensorfanene viser eksplisitt hvilke tidligere oppgaver kriteriene kommer fra.'}));
  var trace=el('details');trace.appendChild(el('summary',{text:'Vis oppgavene som er talt (etterprøvbar opptelling)'}));
  data.forEach(function(d){trace.appendChild(el('h3',{text:d.year}));trace.appendChild(el('ul',null,d.groups.map(function(g){return el('li',null,[el('a',{href:IN.EXAM_SETS[d.year].href,text:g.title}), ' · '+g.points+' p · '+labels[g.theme]]);})));});host.appendChild(trace);
})();
