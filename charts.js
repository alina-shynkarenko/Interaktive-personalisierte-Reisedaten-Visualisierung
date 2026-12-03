// charts.js — alle Diagramme + Einklappen/Ausklappen + Insights
(function(){
  let currentLang = 'de';

  // === helpers ===
  const MONTHS = window.I18N_MONTHS;
  const T_LABELS = {
    de:{ walk:'zu Fuß', bike:'Fahrrad', train:'Zug', bus:'Bus', carshare:'Carsharing/Taxi', car:'Auto', moto:'Motorrad', ferry:'Fähre', plane:'Flugzeug', balloon:'Heißluftballon' },
    en:{ walk:'Walk',   bike:'Bike',    train:'Train', bus:'Bus', carshare:'Carsharing/Taxi', car:'Car', moto:'Motorcycle', ferry:'Ferry', plane:'Plane', balloon:'Hot Air Balloon' }
  };

  function toMonthIndex(dateStr){ const d=new Date(dateStr); return isNaN(d.getTime())?null:d.getMonth(); }
  function getYear(dateStr){ const d=new Date(dateStr); return isNaN(d.getTime())?null:d.getFullYear(); }
  function fmtDate(dstr){ const d=new Date(dstr); return isNaN(d)?dstr:d.toLocaleDateString(currentLang==='de'?'de-DE':'en-GB',{year:'numeric',month:'2-digit',day:'2-digit'}); }
  function fontColor(){ return (getComputedStyle(document.body).getPropertyValue('--text').trim() || '#fff'); }
  function titleColorLayout(yTitle){
    return { margin:{l:40,r:10,t:10,b:30}, xaxis:{tickangle:-20}, yaxis: yTitle?{title:yTitle}:{}, paper_bgcolor:'rgba(0,0,0,0)', plot_bgcolor:'rgba(0,0,0,0)', font:{color:fontColor()} };
  }

  function aggByTransport(trips, years){
    const Y = new Set(years);
    const acc = {}; // key -> {km, hrs, co2}
    trips.filter(t=> Y.has(getYear(t.date))).forEach(t=>{
      const segs = Array.isArray(t.segments)? t.segments : [];
      if (segs.length){
        segs.forEach(s=>{
          const k = s.transport || 'other';
          acc[k] = acc[k] || {km:0, hrs:0, co2:0};
          const km = s.distanceKm||0;
          const co2 = (typeof s.emissionsKg==='number')? s.emissionsKg : 0;
          acc[k].km += km;
          acc[k].co2 += co2;
        });
      } else {
        acc.other = acc.other || {km:0, hrs:0, co2:0};
        acc.other.km += (t.totalDistanceKm||0);
      }
    });
    return acc;
  }

  function getSelectedYears(trips){
    const sel = document.getElementById('year-filter');
    if(!sel) return [];
    const opts = Array.from(sel.selectedOptions||[]);
    if(opts.length===0){
      // Nichts ausgewählt. wir nehmen an, dass ALLE vorhandenen Jahre ausgewählt sind 
      return Array.from(new Set(trips.map(t=>getYear(t.date)).filter(Boolean))).sort((a,b)=>a-b);
    }
    return opts.map(o=>parseInt(o.value,10)).filter(v=>!isNaN(v));
  }


  function totalKm(trips, years){
    const Y=new Set(years);
    return trips.filter(t=>Y.has(getYear(t.date))).reduce((s,t)=>s+(t.totalDistanceKm||0),0);
  }
  function totalHrs(trips, years){
    const Y=new Set(years);
    return trips.filter(t=>Y.has(getYear(t.date))).reduce((s,t)=>s+((t.durationMin||0)/60),0);
  }
  function totalCo2(trips, years){
    const Y=new Set(years);
    return trips.filter(t=>Y.has(getYear(t.date))).reduce((s,t)=>{
      const val = (typeof t.totalCo2Kg==='number')? t.totalCo2Kg :
        (Array.isArray(t.segments)? t.segments.reduce((x,s)=>x+((s.emissionsKg)||0),0) : 0);
      return s + val;
    },0);
  }

  function labelFor(key){
    const dict = T_LABELS[currentLang] || T_LABELS.de;
    return dict[key] || key;
  }

  // === Year filter ===
  function populateYearFilter(trips){
    const sel = document.getElementById('year-filter');
    if(!sel) return;
    sel.multiple = true; 
    const years = Array.from(new Set(trips.map(t => getYear(t.date)).filter(Boolean))).sort((a,b)=>a-b);
    const prev = new Set(Array.from(sel.selectedOptions||[]).map(o=>parseInt(o.value,10)).filter(v=>!isNaN(v)));
    sel.innerHTML = years.length
      ? years.map(y => `<option value="${y}" ${prev.has(y)?'selected':''}>${y}</option>`).join('')
      : `<option value="">—</option>`;
    // wenn nichts ausgewählt wurde — wählen wir beim ersten Start das letzte Jahr als Standard 
    if(!prev.size && years.length){
      Array.from(sel.options).forEach(o=> o.selected = (parseInt(o.value,10)===years[years.length-1]));
    }
  }

  // === Core updates (existing) ===
  function updateMonthly(trips){
    const years = getSelectedYears(trips);
    const months = (MONTHS && MONTHS[currentLang]) || MONTHS.de;
    const km = Array(12).fill(0), hrs = Array(12).fill(0);

    trips.filter(t => years.includes(getYear(t.date))).forEach(t => {
      const m = toMonthIndex(t.date); if(m==null) return;
      km[m] += (t.totalDistanceKm || 0);
      hrs[m] += ((t.durationMin || 0) / 60);
    });

    Plotly.react('km-by-month', [{ x: months, y: km.map(v=>Math.round(v*10)/10), type:'bar', name:'km' }], titleColorLayout('km'), { displayModeBar:false });
    Plotly.react('hours-by-month', [{ x: months, y: hrs.map(v=>Math.round(v*10)/10), type:'bar', name: currentLang==='de'?'Std':'hrs' }], titleColorLayout(currentLang==='de'?'Std':'hrs'), { displayModeBar:false });

    // Insights 
    fillStory('km-story', buildStoryMonthlyKm(km));
    fillStory('hours-story', buildStoryMonthlyHours(hrs));
  }

  // === New charts ===
  function drawPie(trips){
    const years = getSelectedYears(trips);
    const metric = document.getElementById('pie-metric')?.value || 'km';
    const agg = aggByTransport(trips, years);
    const keys = Object.keys(agg);
    const vals = keys.map(k => metric==='km' ? (agg[k].km||0) : (agg[k].co2||0));
    const labels = keys.map(k => labelFor(k));
    const layout = { showlegend:true, paper_bgcolor:'rgba(0,0,0,0)', font:{color:fontColor()} };

    if (!vals.some(v => v > 0)) {
      layout.annotations = [{ text: currentLang==='de'?'Keine Daten':'No data', showarrow:false }];
      Plotly.react('pie-by-transport', [], layout, { displayModeBar:false });
      fillStory('pie-story', buildStoryPie(trips, years, metric, agg));
      return;
    }
    const colors = keys.map(k => (window.TRANSPORT_META?.[k]?.color) || '#95a5a6');

    Plotly.react(
      'pie-by-transport',
      [{ type:'pie', labels, values: vals, hole:.35, marker:{ colors } }],
      layout,
      { displayModeBar:false }
    );
    fillStory('pie-story', buildStoryPie(trips, years, metric, agg));
  }

  function drawBar(trips){
    const years = getSelectedYears(trips);
    const metric = document.getElementById('bar-metric')?.value || 'km';
    const agg = aggByTransport(trips, years);
    const keys = Object.keys(agg);
    const x = keys.map(k => labelFor(k));
    const y = keys.map(k => metric==='km'? agg[k].km : agg[k].co2);

    const colors = keys.map(k => (window.TRANSPORT_META?.[k]?.color) || '#95a5a6');

    Plotly.react(
      'bar-transport',
      [{ type:'bar', x, y, marker:{ color: colors } }],
      titleColorLayout(metric==='km'?'km':'CO₂ (kg)'),
      { displayModeBar:false }
    );

    fillStory('bar-story', buildStoryBar(trips, years, metric, agg));
  }

  function drawLineTrend(trips){
    const years = new Set(getSelectedYears(trips));
    const sorted = trips.filter(t=>years.has(getYear(t.date))).sort((a,b)=>new Date(a.date)-new Date(b.date));
    const x = sorted.map(t=> new Date(t.date));
    const y = sorted.map(t=> t.totalDistanceKm||0);
    Plotly.react('line-trend', [{type:'scatter', mode:'lines+markers', x, y}], titleColorLayout('km'), {displayModeBar:false});
    fillStory('line-story', buildStoryLine(sorted));
  }

  function drawHist(trips){
    const years = new Set(getSelectedYears(trips));
    const hours = trips.filter(t=>years.has(getYear(t.date))).map(t=> (t.durationMin||0)/60 );
    Plotly.react('hist-duration', [{type:'histogram', x: hours, nbinsx: 10}], titleColorLayout(currentLang==='de'?'Std':'hrs'), {displayModeBar:false});
    fillStory('hist-story', buildStoryHist(hours));
  }

  function drawHeat(trips){
    const years = getSelectedYears(trips);
    const agg = aggByTransport(trips, years);
    const keys = Object.keys(agg);
    const labels = keys.map(k => labelFor(k));
    const z = [ keys.map(k => {
      const km=agg[k].km||0, co2=agg[k].co2||0;
      return km>0 ? (co2/km) : 0;
    }) ];
    Plotly.react('heat-eco', [{type:'heatmap', z, x:['CO₂/km'], y:labels, showscale:true, reversescale:false}], {paper_bgcolor:'rgba(0,0,0,0)', font:{color:fontColor()}}, {displayModeBar:false});
    fillStory('heat-story', buildStoryHeat(keys, z[0]));
  }

  function drawRadar(trips){
    const sel = document.getElementById('radar-transport');
    const years = getSelectedYears(trips);

    if(sel && !sel.dataset.filled){
      const allKeys = ['walk','bike','train','bus','carshare','car','moto','ferry','plane','balloon'];
      sel.innerHTML = allKeys.map(k=>`<option value="${k}">${labelFor(k)}</option>`).join('');
      sel.dataset.filled='1';
      sel.addEventListener('change', ()=> drawRadar(trips));
    }
    const chosen = sel ? sel.value : 'train';
    const agg = aggByTransport(trips, years);

    const kmMax = Object.values(agg).reduce((s,a)=>Math.max(s,a.km||0),0)||1;
    const co2Max= Object.values(agg).reduce((s,a)=>Math.max(s,a.co2||0),0)||1;

    const cntByTr = {};
    trips.filter(t=>years.includes(getYear(t.date))).forEach(t=>{
      (t.segments||[]).forEach(s=>{ cntByTr[s.transport]=(cntByTr[s.transport]||0)+1; });
    });
    const cntMax = Object.values(cntByTr).reduce((s,v)=>Math.max(s,v||0),0)||1;

    const a = agg[chosen] || {km:0,co2:0};
    const cnt = cntByTr[chosen]||0;
    const r = [ (a.km||0)/kmMax, (a.co2||0)/co2Max, cnt/cntMax ];
    const theta = ['km','CO₂','Trips'];

    Plotly.react('radar-one', [{
      type:'scatterpolar', r, theta, fill:'toself', name: labelFor(chosen)
    }], {polar:{radialaxis:{visible:true,range:[0,1]}}, paper_bgcolor:'rgba(0,0,0,0)', font:{color:fontColor()}}, {displayModeBar:false});

    fillStory('radar-story', buildStoryRadar(chosen, a, cnt));
  }

  // === Stories ===
  function fillStory(id, html){
    const box = document.getElementById(id);
    if(!box) return;
    box.innerHTML = html || '';
  }
  
  function buildStoryMonthlyKm(kmArr){
    if(!kmArr.length) return '';
    const total = kmArr.reduce((s,v)=>s+v,0);
    let maxI=0; for(let i=1;i<kmArr.length;i++) if(kmArr[i]>kmArr[maxI]) maxI=i;
    const months = (MONTHS && MONTHS[currentLang]) || MONTHS.de;
    return `<ul>
      <li>${i18n[currentLang].story_total_km(total)}</li>
      <li>${currentLang==='de'?'Spitzenmonat':'Peak month'}: ${months[maxI]} — ${kmArr[maxI].toFixed(1)} km</li>
    </ul>`;
  }
  function buildStoryMonthlyHours(hArr){
    if(!hArr.length) return '';
    const total = hArr.reduce((s,v)=>s+v,0);
    let maxI=0; for(let i=1;i<hArr.length;i++) if(hArr[i]>hArr[maxI]) maxI=i;
    const months = (MONTHS && MONTHS[currentLang]) || MONTHS.de;
    return `<ul>
      <li>${i18n[currentLang].story_total_hours(total)}</li>
      <li>${currentLang==='de'?'Spitzenmonat':'Peak month'}: ${months[maxI]} — ${hArr[maxI].toFixed(1)} ${currentLang==='de'?'Std':'hrs'}</li>
    </ul>`;
  }

  
  function buildStoryPie(trips, year, metric, agg){
    const metricKey = (metric === 'co2') ? 'co2' : 'km';
    // nur Nicht-Null-Werte nehmen 
    const entries = Object.entries(agg).filter(([k,a]) => (a && (a[metricKey]||0) > 0));
    if (entries.length === 0){
      return currentLang==='de'
        ? '<em>Keine Daten für das ausgewählte Jahr.</em>'
        : '<em>No data for the selected year.</em>';
    }

    const total = entries.reduce((s,[,a]) => s + (a[metricKey]||0), 0);
    let bestKey = entries[0][0], bestVal = entries[0][1][metricKey] || 0;
    for (const [k,a] of entries){
      const v = a[metricKey] || 0;
      if (v > bestVal){ bestKey = k; bestVal = v; }
    }
    const pct = Math.round((bestVal / Math.max(total,1)) * 100);
    const metricLabel = i18n[currentLang][ metric==='km' ? 'story_metric_km' : 'story_metric_co2' ];

    return `<ul>
      <li>${i18n[currentLang].story_most_used_tr(labelFor(bestKey), pct, metricLabel)}</li>
      <li>${i18n[currentLang].story_total_km( totalKm(trips, year) )}</li>
    </ul>`;
  }
  function buildStoryBar(trips, year, metric, agg){
    return `<ul>
      <li>${i18n[currentLang].story_total_km( totalKm(trips, year) )}</li>
      <li>${i18n[currentLang].story_total_hours( totalHrs(trips, year) )}</li>
    </ul>`;
  }
  function buildStoryLine(sortedTrips){
    if(!sortedTrips.length) return '';
    let longest=sortedTrips[0], shortest=sortedTrips[0];
    sortedTrips.forEach(t=>{
      if((t.totalDistanceKm||0) > (longest.totalDistanceKm||0)) longest=t;
      if((t.totalDistanceKm||0) < (shortest.totalDistanceKm||0)) shortest=t;
    });
    return `<ul>
      <li>${i18n[currentLang].story_longest(longest.name, longest.totalDistanceKm||0, fmtDate(longest.date))}</li>
      <li>${i18n[currentLang].story_shortest(shortest.name, shortest.totalDistanceKm||0, fmtDate(shortest.date))}</li>
    </ul>`;
  }
  function buildStoryHist(hours){
    const n = hours.length;
    const total = hours.reduce((s,v)=>s+v,0);
    const avg = n? total/n : 0;
    return `<ul>
      <li>${i18n[currentLang].story_total_hours(total)}</li>
      <li>${currentLang==='de'?'Durchschnittliche Dauer':'Average duration'}: ${avg.toFixed(1)} ${currentLang==='de'?'Std':'hrs'}</li>
    </ul>`;
  }
  function buildStoryHeat(keys, intens){
    if(!keys.length) return '';
    let bestIdx=0, min=Number.POSITIVE_INFINITY;
    intens.forEach((v,i)=>{ if(v<min && v>0){ min=v; bestIdx=i; } });
    return `<ul>
      <li>${i18n[currentLang].story_most_eco(labelFor(keys[bestIdx]))}</li>
    </ul>`;
  }
  function buildStoryRadar(trKey, a, cnt){
    return `<ul>
      <li>${(currentLang==='de'?'Ausgewählt':'Selected')}: ${labelFor(trKey)}</li>
      <li>${i18n[currentLang].story_metric_km}: ${(a.km||0).toFixed(1)}</li>
      <li>CO₂: ${(a.co2||0).toFixed(1)} kg</li>
      <li>${currentLang==='de'?'Anzahl Trips':'Trips count'}: ${cnt}</li>
    </ul>`;
  }

  // === Collapsible & Insights handlers ===
  function attachCardHandlers(){
    document.querySelectorAll('.chart-card.collapsible').forEach(card=>{
      const btn = card.querySelector('.btn-toggle');
      const insightBtn = card.querySelector('.btn-insight');
      if(btn && !btn.dataset.bound){
        btn.dataset.bound='1';
        btn.addEventListener('click', ()=>{
          const collapsed = card.classList.toggle('collapsed');
          btn.textContent = collapsed ? (currentLang==='de'?'Aufklappen':'Expand') : (currentLang==='de'?'Zuklappen':'Collapse');
          btn.setAttribute('aria-expanded', collapsed?'false':'true');
        });
      }
      if(insightBtn && !insightBtn.dataset.bound){
        insightBtn.dataset.bound='1';
        insightBtn.addEventListener('click', ()=>{
          const id = insightBtn.getAttribute('data-target');
          const el = document.getElementById(id);
          if(!el) return;
          el.classList.toggle('hidden');
        });
      }
    });

    const expAll = document.getElementById('charts-expand-all');
    const colAll = document.getElementById('charts-collapse-all');
    if(expAll && !expAll.dataset.bound){
      expAll.dataset.bound='1';
      expAll.addEventListener('click', ()=>{
        document.querySelectorAll('.chart-card.collapsible').forEach(c=>{
          c.classList.remove('collapsed');
          const b=c.querySelector('.btn-toggle'); if(b){ b.textContent = (currentLang==='de'?'Zuklappen':'Collapse'); b.setAttribute('aria-expanded','true'); }
        });
      });
    }
    if(colAll && !colAll.dataset.bound){
      colAll.dataset.bound='1';
      colAll.addEventListener('click', ()=>{
        document.querySelectorAll('.chart-card.collapsible').forEach(c=>{
          c.classList.add('collapsed');
          const b=c.querySelector('.btn-toggle'); if(b){ b.textContent = (currentLang==='de'?'Aufklappen':'Expand'); b.setAttribute('aria-expanded','false'); }
        });
      });
    }

    // metric selects
    document.getElementById('pie-metric')?.addEventListener('change', ()=> update(window.Storage.loadTrips()));
    document.getElementById('bar-metric')?.addEventListener('change', ()=> update(window.Storage.loadTrips()));

    const btnAll = document.getElementById('years-all');
    const btnClr = document.getElementById('years-clear');
    if(btnAll && !btnAll.dataset.bound){
      btnAll.dataset.bound='1';
      btnAll.addEventListener('click', ()=>{
        const sel = document.getElementById('year-filter');
        Array.from(sel.options).forEach(o=> o.selected=true);
        window.Charts.update(window.Storage.loadTrips());
      });
    }
    if(btnClr && !btnClr.dataset.bound){
      btnClr.dataset.bound='1';
      btnClr.addEventListener('click', ()=>{
        const sel = document.getElementById('year-filter');
        Array.from(sel.options).forEach(o=> o.selected=false);
        window.Charts.update(window.Storage.loadTrips());
      });
    }

  }

  // === Public API ===
  function setLang(lang){ currentLang = lang || 'de'; }
  function populateYearFilterPublic(trips){ populateYearFilter(trips); }
  function update(trips){
    // existing bars
    updateMonthly(trips);
    // new
    drawPie(trips);
    drawBar(trips);
    drawLineTrend(trips);
    drawHist(trips);
    drawHeat(trips);
    drawRadar(trips);
    attachCardHandlers();
  }
  function init(){
    attachCardHandlers();
  }

  window.Charts = { setLang, populateYearFilter: populateYearFilterPublic, update, init };
})();

