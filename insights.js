// insights.js — große zusammenfassende Karte (personalisierter Text)
(function(){
  function getYear(d){ const x=new Date(d); return isNaN(x)?null:x.getFullYear(); }
  function fmtDate(d, lang){
    const x=new Date(d); if(isNaN(x)) return d||'';
    const loc = lang==='de' ? 'de-DE' : 'en-GB';
    return x.toLocaleDateString(loc, {year:'numeric',month:'2-digit',day:'2-digit'});
  }
  const nf1 = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });
  function fmtKm(v){ return nf1.format(v||0)+' km'; }
  function fmtHrs(minTotal){ const h=(minTotal||0)/60; return nf1.format(h)+' '+(window.Storage?.getLang?.()==='de'?'Std':'hrs'); }
  function fmtKg(v){ return nf1.format(v||0)+' kg'; }

  function selectedYearsFromDOM(trips){
    const sel = document.getElementById('year-filter');
    if(!sel){ return []; }
    const chosen = Array.from(sel.selectedOptions||[]).map(o=>parseInt(o.value,10)).filter(v=>!isNaN(v));
    if(chosen.length) return chosen;
    // wenn nichts ausgewählt wurde — betrachten wir alle vorhandenen als ausgewählt
    return Array.from(new Set(trips.map(t=>getYear(t.date)).filter(Boolean))).sort((a,b)=>a-b);
  }

  function yearsLabel(years, lang){
    if(!years || !years.length) return lang==='de'?'im ausgewählten Zeitraum':'in the selected period';
    const ys = [...years].sort((a,b)=>a-b);
    if(ys.length===1) return (lang==='de'?'im Jahr ':'in ')+ys[0];
    const all = (lang==='de'?'im Zeitraum ':'in ')+ys[0]+'–'+ys[ys.length-1];
    return all;
  }

  function uniqDestCountries(trips){
    const set = new Set();
    trips.forEach(t=>{
      const pts = t.points||[];
      const last = pts[pts.length-1];
      const name = (last&&last.countryName)||'';
      if(name) set.add(name);
    });
    return set.size;
  }

  function aggByTransport(trips){
    const acc={}; // k -> {km, co2}
    trips.forEach(t=>{
      const segs = t.segments||[];
      if(segs.length){
        segs.forEach(s=>{
          const k=s.transport||'other';
          const km = s.distanceKm||0;
          const co2= (typeof s.emissionsKg==='number')? s.emissionsKg : 0;
          (acc[k]||(acc[k]={km:0,co2:0})).km += km;
          acc[k].co2 += co2;
        });
      }else{
        (acc.other||(acc.other={km:0,co2:0})).km += (t.totalDistanceKm||0);
      }
    });
    return acc;
  }

  function topTransport(agg, lang){
    let key=null, best=-1, sum=0;
    Object.values(agg).forEach(v=> sum += v.km||0);
    for(const [k,v] of Object.entries(agg)){
      const km=v.km||0; if(km>best){ best=km; key=k; }
    }
    if(!key || sum<=0) return null;
    const share = Math.round( ( (agg[key].km||0) / sum ) * 100 );
    const name = (window.TRANSPORT_META?.[key]?.i18n?.[lang]) || key;
    return { name, share };
  }

  function ecoBest(agg, lang){
    let key=null, best=Infinity;
    for(const [k,v] of Object.entries(agg)){
      const km=v.km||0, co2=v.co2||0;
      if(km>0){
        const inten = co2/km;
        if(inten>0 && inten<best){ best=inten; key=k; }
      }
    }
    if(!key) return null;
    return (window.TRANSPORT_META?.[key]?.i18n?.[lang]) || key;
  }

  function longestTrip(trips, lang){
    if(!trips.length) return null;
    let lg=trips[0];
    trips.forEach(t=>{ if((t.totalDistanceKm||0)>(lg.totalDistanceKm||0)) lg=t; });
    return {
      name: lg.name||'',
      km: fmtKm(lg.totalDistanceKm||0),
      date: fmtDate(lg.date, lang)
    };
  }

  function buildSummaryHTML(trips, years, lang){
    const box = document.getElementById('summary-text');
    if(!box) return;

    const chosenYears = new Set(years);
    const sel = trips.filter(t=> chosenYears.has(getYear(t.date)));
    if(!sel.length){
      box.innerHTML = `<p>${i18n[lang].summaryNoData}</p>`;
      return;
    }

    const period = yearsLabel(years, lang);
    const tripsCount = sel.length;
    const countries = uniqDestCountries(sel);
    const totalKm = sel.reduce((s,t)=>s+(t.totalDistanceKm||0),0);
    const totalMin = sel.reduce((s,t)=>s+(t.durationMin||0),0);
    const totalCo2 = sel.reduce((s,t)=>{
      if(typeof t.totalCo2Kg==='number') return s + t.totalCo2Kg;
      const segs=t.segments||[]; return s + segs.reduce((x,s)=>x+((s.emissionsKg)||0),0);
    },0);

    const agg = aggByTransport(sel);
    const top = topTransport(agg, lang);
    const eco = ecoBest(agg, lang);
    const lg  = longestTrip(sel, lang);

    const text = i18n[lang].summaryPraise({
      period,
      trips: tripsCount,
      countries,
      km: fmtKm(totalKm),
      hrs: fmtHrs(totalMin),
      co2: totalCo2>0 ? fmtKg(totalCo2) : '',
      topTr: top ? top.name : '',
      topShare: top ? String(top.share) : '',
      ecoBest: eco || '',
      longestName: lg? lg.name : '',
      longestKm:   lg? lg.km   : '',
      longestDate: lg? lg.date : ''
    });

    box.innerHTML = `<p>${text}</p>`;
  }

  function updateSummary(trips, lang){
    const years = selectedYearsFromDOM(trips);
    buildSummaryHTML(trips, years, lang||'de');
  }

  window.Insights = { updateSummary };
})();
