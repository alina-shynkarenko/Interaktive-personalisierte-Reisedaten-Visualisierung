/* main.js — Orchestrator: UI, Formular, Reiselogik, i18n, Charts, Aufrufe an MapModule/Storage */
(() => {
  // =================== Config & Meta ===================
  const DEFAULT_LANG = 'de';
  const DEFAULT_THEME = 'dark';

  // Liste der Verkehrsmittel + Farben
  const TRANSPORTS = [
    'walk','bike','train','bus','carshare','car','moto','ferry','plane','balloon'
  ];

  const TRANSPORT_META = {
    walk:     { color:'#2ECC71', emoji:'🚶‍♀️',    i18n:{ de:'zu Fuß',                en:'Walk' },                   ef: 0    },
    bike:     { color:'#2ECC71', emoji:'🚲',    i18n:{ de:'Fahrrad',               en:'Bike' },                   ef: 0    },
    train:    { color:'#58D68D', emoji:'🚆',    i18n:{ de:'Zug',                   en:'Train' },                  ef: 20 },
    bus:      { color:'#F4D03F', emoji:'🚌',    i18n:{ de:'Bus',                   en:'Bus' },                    ef: 100  },
    moto:     { color:'#F5B041', emoji:'🛵',    i18n:{ de:'Motorrad / Scooter',    en:'Motorcycle / Scooter' },   ef: 110 },
    carshare: { color:'#E67E22', emoji:'🚖',    i18n:{ de:'Carsharing / Taxi / BlaBlaCar', en:'Carsharing / Taxi / BlaBlaCar' }, ef: 115 },
    ferry:    { color:'#D35400', emoji:'⛴️',    i18n:{ de:'Fähre',                 en:'Ferry' },                  ef: 120 },
    car:      { color:'#C0392B', emoji:'🚗',    i18n:{ de:'Auto',                  en:'Car' },                    ef: 150 },
    plane:    { color:'#922B21', emoji:'✈️',    i18n:{ de:'Flugzeug',              en:'Plane' },                  ef: 250 },
    balloon:  { color:'#641E16', emoji:'🎈',    i18n:{ de:'Heißluftballon',        en:'Hot Air Balloon' },        ef: 300 },
  };
  window.TRANSPORT_META = TRANSPORT_META; // damit charts.js die Farben sieht

  // =================== Helpers ===================
  const $  = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
  function uid(){ return Math.random().toString(36).slice(2,10); }
  function getTransportColor(key){ return (TRANSPORT_META[key]||{}).color || '#95a5a6'; }
  function getTransportEmoji(key){ return (TRANSPORT_META[key]||{}).emoji || '•'; }
  function getTransportName(key, lang){ return (TRANSPORT_META[key] && TRANSPORT_META[key].i18n[lang]) || key; }
  function getEmissionFactor(key){ return (TRANSPORT_META[key] && TRANSPORT_META[key].ef) || 0; }
  function calcTripCo2Kg(trip){
    let total = 0;
    (trip.segments||[]).forEach(s=>{
      const ef = getEmissionFactor(s.transport);
      const d  = s.distanceKm || 0;
      total += (ef * d) / 1000; // kg
    });
    return total;
  }
  function getTripCo2FromObj(trip){
    return (typeof trip.totalCo2Kg === 'number') ? trip.totalCo2Kg : calcTripCo2Kg(trip);
  }

  
  function parseHHMM(str){
    const m = /^\s*(\d{1,2}):(\d{2})\s*$/.exec(str||'');
    if(!m) return null;
    const h = parseInt(m[1],10), mm = parseInt(m[2],10);
    if(mm>59) return null;
    return h*60 + mm; // minutes
  }
  function formatMinutes(mins){
    if(mins==null || isNaN(mins)) return '00:00';
    const h = Math.floor(mins/60);
    const m = mins%60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  }
  function escapeHtml(s){ return (s||'').replace(/[&<>\"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;','\'':'&#39;' }[c])); }
  function formatDate(d, lang){ const dt=new Date(d); if(isNaN(dt.getTime())) return d; return dt.toLocaleDateString(lang==='de'?'de-DE':'en-GB', {year:'numeric',month:'2-digit',day:'2-digit'}); }

  // Haversine km
  function haversineKm(a,b){
    const R=6371, toRad=d=>d*Math.PI/180;
    const dLat=toRad(b.lat-a.lat), dLon=toRad(b.lon-a.lon);
    const lat1=toRad(a.lat), lat2=toRad(b.lat);
    const h=Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
    return 2*R*Math.asin(Math.sqrt(h));
  }

  // =================== State ===================
  let lang  = (window.Storage?.getLang?.() || DEFAULT_LANG);
  let theme = (window.Storage?.getTheme?.() || DEFAULT_THEME);
  const visibleTripIds = new Set();

  // =================== Geocoding ===================
 async function geocodePlace(place){
  const token = window.MAPBOX_TOKEN;
  if (!token || token === 'YOUR_MAPBOX_ACCESS_TOKEN_HERE') {
    throw new Error(lang==='de' ? 'Bitte ersetze YOUR_MAPBOX_ACCESS_TOKEN_HERE in index.html' : 'Please replace YOUR_MAPBOX_ACCESS_TOKEN_HERE in index.html');
  }
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(place)}.json?language=${lang}&limit=1&access_token=${token}`;
  const res = await fetch(url);
  if(!res.ok) throw new Error(i18n[lang].alerts_geocodeError);
  const data = await res.json();
  if(!data.features || !data.features.length) throw new Error(i18n[lang].alerts_notFound(place));
  const f = data.features[0];
  const [lon, lat] = f.center;
  const ctx = (f.context||[]);
  const cObj = ctx.find(x => x.id && x.id.startsWith('country'));
  const country = (cObj && cObj.short_code ? cObj.short_code.toUpperCase() : '') || '';
  const countryName = (cObj && cObj.text) || '';
  return { lon, lat, label: f.place_name, country, countryName };
}


  // Autocomplete for inputs with .place-input
  function attachAutocomplete(input){
    const wrapper = document.createElement('div'); wrapper.className='place-wrapper';
    input.parentNode.insertBefore(wrapper, input); wrapper.appendChild(input);

    const dropdown = document.createElement('div'); dropdown.className='ac-dropdown'; dropdown.style.display='none'; wrapper.appendChild(dropdown);

    let timer = null; let lastQuery='';
    input.addEventListener('input', () => {
      input.dataset.lon=''; input.dataset.lat='';
      const q = input.value.trim();
      if(q.length<2){ dropdown.style.display='none'; dropdown.innerHTML=''; return; }
      clearTimeout(timer);
      timer = setTimeout(async () => {
        if(q===lastQuery) return; lastQuery=q;
        try{
          const token=window.MAPBOX_TOKEN; if(!token||token==='YOUR_MAPBOX_ACCESS_TOKEN_HERE') return;
          const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(q)}.json?types=place,locality,region&limit=5&language=${lang}&access_token=${token}`;
          const res = await fetch(url); if(!res.ok) return; const data = await res.json();
          dropdown.innerHTML = (data.features||[]).map(f=>{
            const ctx = (f.context||[]);
            const cObj = ctx.find(x => x.id && x.id.startsWith('country'));
            const cCode = cObj?.short_code?.toUpperCase() || '';
            const cName = cObj?.text || '';
            const label = f.place_name.replace(/,/g, ',');
            return `<div class="ac-item" data-lon="${f.center[0]}" data-lat="${f.center[1]}"
              data-country="${cCode}" data-countryname="${escapeHtml(cName)}"
              data-label="${escapeHtml(label)}">${escapeHtml(label)}</div>`;
          }).join('');
          dropdown.style.display = data.features?.length? 'block':'none';
        }catch(e){ /* ignore */ }
      }, 250);
    });

    dropdown.addEventListener('click', e => {
      const item = e.target.closest('.ac-item'); if(!item) return;
      const label = item.getAttribute('data-label');
      input.value = label; input.dataset.lon=item.getAttribute('data-lon'); input.dataset.lat=item.getAttribute('data-lat');
      input.dataset.country = item.getAttribute('data-country') || '';
      input.dataset.countryName = item.getAttribute('data-countryname') || '';
      dropdown.style.display='none';
    });

    document.addEventListener('click', (e)=>{
      if(!wrapper.contains(e.target)) dropdown.style.display='none';
    });
  }

  // =================== UI Build ===================
  function rebuildTransportSelectors(){
    const container = $('#transport-legs'); container.innerHTML='';
    const stopsCount = $$('#zwischenstops .stop-row').length; const legs = 1 + stopsCount;

    for(let i=0;i<legs;i++){
      const div = document.createElement('div'); div.className='transport-leg';
      const labelText = i18n[lang].segLabel(i+1);
      const row = document.createElement('div'); row.className='row';
      const emojiSpan = document.createElement('span'); emojiSpan.className='transport-emoji'; emojiSpan.textContent='•';
      const select = document.createElement('select'); select.className='transport-select';
      select.innerHTML = TRANSPORTS.map(key => `<option value="${key}">${TRANSPORT_META[key].emoji} ${escapeHtml(getTransportName(key,lang))}</option>`).join('');
      select.addEventListener('change', ()=>{ emojiSpan.textContent = getTransportEmoji(select.value); });
      emojiSpan.textContent = getTransportEmoji(select.value);
      const label = document.createElement('label'); label.textContent = labelText;
      div.appendChild(label); row.appendChild(emojiSpan); row.appendChild(select); div.appendChild(row); container.appendChild(div);
    }
  }

  function addStopRow(value=''){ const wrap=$('#zwischenstops'); const row=document.createElement('div'); row.className='stop-row';
    const inp=document.createElement('input'); inp.type='text'; inp.className='stop-input place-input'; inp.placeholder= (lang==='de'?'Zwischenstopp':'Stop'); inp.autocomplete='off'; inp.value=value||'';
    const btn=document.createElement('button'); btn.type='button'; btn.textContent='×';
    row.appendChild(inp); row.appendChild(btn); wrap.appendChild(row);
    btn.addEventListener('click', ()=>{ row.remove(); rebuildTransportSelectors(); });
    attachAutocomplete(inp);
  }

  // =================== Rendering: Trips List ===================
  function renderTripsList(){
    const list=$('#trips-list'); list.innerHTML=''; const trips=Storage.loadTrips();
    if(!trips.length){ const li=document.createElement('li'); li.className='trip-item'; li.innerHTML=`<div class="trip-meta">${i18n[lang].noneSaved}</div>`; list.appendChild(li); return; }
    trips.sort((a,b)=>new Date(b.date)-new Date(a.date));

    for(const trip of trips){
      const li=document.createElement('li'); li.className='trip-item';
      const dist = typeof trip.totalDistanceKm==='number' ? i18n[lang].distanceKm(trip.totalDistanceKm) : '— km';
      const dur  = i18n[lang].durationHHMM(formatMinutes(trip.durationMin));
      const co2  = i18n[lang].co2Short( getTripCo2FromObj(trip) );
      const meta = i18n[lang].savedTripMeta(formatDate(trip.date, lang), dist, dur) + ' • ' + co2;
      li.innerHTML = `
        <div class="trip-top">
          <div>
            <div class="trip-title">${escapeHtml(trip.name)}</div>
            <div class="trip-meta">${meta}</div>
          </div>
          <div class="trip-actions">
            <button class="btn toggle-show" data-id="${trip.id}">${visibleTripIds.has(trip.id)? i18n[lang].hideFromMap : i18n[lang].showOnMap}</button>
            <button class="btn toggle-details" data-id="${trip.id}">${i18n[lang].expand}</button>
            <button class="btn edit-trip" data-id="${trip.id}">${i18n[lang].edit}</button>
            <button class="btn btn-danger delete-trip" data-id="${trip.id}">${i18n[lang].delete}</button>
          </div>
        </div>
        <div class="trip-details" id="det-${trip.id}"></div>
      `;
      list.appendChild(li);
    }

    $$('.toggle-show', list).forEach(btn=> btn.addEventListener('click', e=>{
      const id = e.currentTarget.getAttribute('data-id');
      if(visibleTripIds.has(id)){
        MapModule.hideTrip(id);
        visibleTripIds.delete(id);
      } else {
        const trip=Storage.loadTrips().find(t=>t.id===id);
        if(trip){ MapModule.showTrip(trip, getTransportColor); visibleTripIds.add(id); }
      }
      renderTripsList();
    }));

    $$('.delete-trip', list).forEach(btn=> btn.addEventListener('click', e=>{
      const id=e.target.getAttribute('data-id');
      const trips=Storage.loadTrips();
      const idx=trips.findIndex(t=>t.id===id);
      if(idx>=0){ MapModule.hideTrip(id,true); trips.splice(idx,1); Storage.saveTrips(trips); populateYearFilter(); updateCharts(); 
        if (window.Insights) Insights.updateSummary(Storage.loadTrips(), lang);
      renderTripsList(); }
    }));

    $$('.toggle-details', list).forEach(btn=> btn.addEventListener('click', e=>{
      const id=e.target.getAttribute('data-id'); const box=$(`#det-${id}`);
      if(!box) return; if(box.classList.contains('visible')){ box.classList.remove('visible'); e.target.textContent=i18n[lang].expand; return; }
      const trip=Storage.loadTrips().find(t=>t.id===id); if(!trip) return;
      const pts = trip.points.map((p,i)=>`<li>${escapeHtml(i18n[lang].segRow(i+1, p.name))}</li>`).join('');
      const segs = (trip.segments||[]).map((s,i)=>{
      const name = getTransportName(s.transport, lang);
      const km   = s.distanceKm || 0;
      const ef   = (typeof s.ef_gpkm==='number') ? s.ef_gpkm : getEmissionFactor(s.transport);
      const kg   = (typeof s.emissionsKg==='number') ? s.emissionsKg : (ef*km/1000);
      return `<li>${escapeHtml(i18n[lang].segInfoCO2(i+1, name, km, kg, ef))}</li>`;
      }).join('');
      const totalCo2 = getTripCo2FromObj(trip);
      box.innerHTML = `
      <div><b>${i18n[lang].detailsTitle}</b></div>
      <div><b>${i18n[lang].pointsList}:</b><ul>${pts}</ul></div>
      <div><b>${i18n[lang].segmentsList}:</b><ul>${segs}</ul></div>
      <div><b>${i18n[lang].co2Total}</b>: ${escapeHtml(i18n[lang].co2Short(totalCo2))}</div>`;
      box.classList.add('visible'); e.target.textContent=i18n[lang].collapse;
    }));

    $$('.edit-trip', list).forEach(btn=> btn.addEventListener('click', e=>{
      const id=e.target.getAttribute('data-id'); startEditTrip(id);
    }));
  }

  // =================== Form & Editing ===================
  let editingId = null;

  function startEditTrip(id){
    const trips = Storage.loadTrips();
    const trip  = trips.find(t => t.id === id);
    if(!trip) return;

    editingId = id;

    // 1) Basisfelder
    $('#trip-name').value     = trip.name || '';
    $('#trip-date').value     = trip.date || '';
    $('#trip-duration').value = formatMinutes(trip.durationMin);

    // 2) Routenpunkte: löschen und wiederherstellen (von, stops, nach)
    $('#zwischenstops').innerHTML = '';

    const von  = $('#trip-von');
    const nach = $('#trip-nach');

    function setPlaceInput(el, p){
      el.value = p.name || '';
      el.dataset.lon = p.lon;
      el.dataset.lat = p.lat;
      el.dataset.country     = p.country || '';
      el.dataset.countryName = p.countryName || '';
    }

    const pts = Array.isArray(trip.points) ? trip.points : [];
    if(pts.length >= 1) setPlaceInput(von, pts[0]);

    // Zwischenstopps
    for(let i=1; i<pts.length-1; i++){
      addStopRow(pts[i].name || '');
      const lastInp = $$('#zwischenstops .stop-input').slice(-1)[0];
      if(lastInp){
        lastInp.dataset.lon = pts[i].lon;
        lastInp.dataset.lat = pts[i].lat;
        lastInp.dataset.country     = pts[i].country || '';
        lastInp.dataset.countryName = pts[i].countryName || '';
      }
    }

    if(pts.length >= 2) setPlaceInput(nach, pts[pts.length-1]);

    // 3) Transport-Selektoren und Werte
    rebuildTransportSelectors();
    const segs = Array.isArray(trip.segments) ? trip.segments : [];
    const selects = $$('.transport-select');
    for(let i=0; i<segs.length && i<selects.length; i++){
      selects[i].value = segs[i].transport || selects[i].value;
      // damit das Emoji aktualisiert wird
      selects[i].dispatchEvent(new Event('change', { bubbles:true }));
    }

    // 4) Bearbeitungsmodus im UI
    $('#edit-actions').classList.remove('hidden');
    $('#save-trip').textContent = i18n[lang].saveTrip; 
    // 5) Zum Formular scrollen
    const panel = document.getElementById('trip-form-panel');
    if(panel) panel.scrollIntoView({ behavior:'smooth', block:'start' });
  }


  function setupForm(){
    $('#add-stop-btn').addEventListener('click', ()=> addStopRow());

    attachAutocomplete($('#trip-von'));
    attachAutocomplete($('#trip-nach'));

    $('#trip-von').addEventListener('input', rebuildTransportSelectors);
    $('#trip-nach').addEventListener('input', rebuildTransportSelectors);
    $('#zwischenstops').addEventListener('input', e=>{ if(e.target.classList.contains('stop-input')) rebuildTransportSelectors(); });

    rebuildTransportSelectors();

    $('#trip-form').addEventListener('submit', async (e)=>{
      e.preventDefault();
      const name=$('#trip-name').value.trim();
      const date=$('#trip-date').value;
      const durMin=parseHHMM($('#trip-duration').value);
      const von=$('#trip-von'); const nach=$('#trip-nach');
      if(!name || !date || durMin==null || !von.value.trim() || !nach.value.trim()){
        alert(i18n[lang].alerts_fillAll); return;
      }

      const stopInputs = $$('.stop-input');
      const pointElems = [von, ...stopInputs, nach];
      const points = [];
      for(const el of pointElems){
        let lon=parseFloat(el.dataset.lon), lat=parseFloat(el.dataset.lat), label=el.value.trim();
        let country = el.dataset.country || ''; let countryName = el.dataset.countryName || '';
        if(Number.isFinite(lon) && Number.isFinite(lat)){
          points.push({ name: label, lon, lat, country, countryName });
        } else {
          const g=await geocodePlace(label);
          points.push({
            name: g.label || label, lon: g.lon, lat: g.lat,
            country: g.country || '', countryName: g.countryName || ''
          });
        }
      }


      const transports = $$('.transport-select').map(s=>s.value);
      if(transports.length !== (points.length-1)){ alert('Segments mismatch'); return; }

      const segments=[]; let totalDistanceKm=0; let totalCo2Kg=0;
        for(let i=0;i<points.length-1;i++){
          const a=points[i], b=points[i+1];
          const d = haversineKm(a,b);
          const tr = transports[i];
          const ef = getEmissionFactor(tr);            // g/km
          const co2 = (ef * d) / 1000;                 // kg

          totalDistanceKm += d;
          totalCo2Kg     += co2;

          segments.push({
            fromIndex:i, toIndex:i+1,
            transport: tr,
            distanceKm: d,
            emissionsKg: co2,       
            ef_gpkm: ef            
          });
      }


      const trips=Storage.loadTrips();
      if(editingId){
        const idx=trips.findIndex(t=>t.id===editingId); if(idx>=0){
          const updated={ id: editingId, name, date, durationMin: durMin, points, segments, totalDistanceKm, totalCo2Kg };
          MapModule.hideTrip(editingId,true); trips[idx]=updated; Storage.saveTrips(trips);
          editingId=null; $('#edit-actions').classList.add('hidden'); $('#save-trip').textContent=i18n[lang].saveTrip; $('#trip-form').reset(); $('#zwischenstops').innerHTML=''; rebuildTransportSelectors();
          renderTripsList(); 
          populateYearFilter(); 
          updateCharts(); 
          if (window.Insights) Insights.updateSummary(Storage.loadTrips(), lang);
          visibleTripIds.add(updated.id); 
          MapModule.showTrip(updated, getTransportColor); 
          renderTripsList();
          alert(i18n[lang].alerts_saved);
          return;
        }
      }

      const trip={ id: uid(), name, date, durationMin: durMin, points, segments, totalDistanceKm, totalCo2Kg };
      trips.push(trip); 
      Storage.saveTrips(trips);
      renderTripsList(); 
      populateYearFilter(); 
      updateCharts(); 
      if (window.Insights) Insights.updateSummary(Storage.loadTrips(), lang);
      visibleTripIds.add(trip.id); 
      MapModule.showTrip(trip, getTransportColor); 
      renderTripsList();
      $('#trip-form').reset(); $('#zwischenstops').innerHTML=''; rebuildTransportSelectors();
      alert(i18n[lang].alerts_saved);
    });

    $('#cancel-edit').addEventListener('click', ()=>{
      editingId=null; $('#trip-form').reset(); $('#zwischenstops').innerHTML=''; rebuildTransportSelectors(); $('#edit-actions').classList.add('hidden'); $('#save-trip').textContent=i18n[lang].saveTrip;
    });
  }

  // =================== Charts (delegated) ===================
// ---------- Filters helpers ----------
function getTripCountry(trip){
  const last = (trip.points||[])[(trip.points||[]).length - 1];
  if(!last) return '';
  //  normalisierte Felder
  if(last.countryName) return last.countryName;
  // grober Fallback: der letzte Teil von place_name
  const parts = String(last.name||'').split(',').map(s=>s.trim()).filter(Boolean);
  return parts.length ? parts[parts.length-1] : '';
}

function matchesFilters(trip, F){
  // Wenn alle Felder leer sind — betrachten wir den Filter als deaktiviert (geben true zurück)
  const any =
    F.year || F.month || F.sameDay || F.transport ||
    F.over5h || F.under1h || F.country || F.over100km || F.co2;
  if(!any) return true;

  const d = new Date(trip.date);
  if(isNaN(d)) return false;

  // 1) Jahr
  if(F.year && d.getFullYear() !== Number(F.year)) return false;

  // 2) Monat (1..12)
  if(F.month && (d.getMonth()+1) !== Number(F.month)) return false;

  // 3) „An diesem Tag“ (ignoriert das Jahr)
  if(F.sameDay){
    const now = new Date();
    if(d.getMonth() !== now.getMonth() || d.getDate() !== now.getDate()) return false;
  }

  // 4) Transport (mindestens ein Segment mit dem gewählten Verkehrsmittel)
  if(F.transport){
    const ok = (trip.segments||[]).some(s => s.transport === F.transport);
    if(!ok) return false;
  }

  // 5–6) Dauer
  if(F.over5h && !(trip.durationMin > 5*60)) return false;
  if(F.under1h && !(trip.durationMin < 60)) return false;

  // 7) Zielland (nach dem letzten Punkt)
  if(F.country){
    const name = getTripCountry(trip).toLowerCase();
    if(!name || name !== String(F.country).toLowerCase()) return false;
  }

  // 8) Distanz > 100 km
  if(F.over100km && !(trip.totalDistanceKm > 100)) return false;

  // 9) CO2 — reserviert
  return true;
}

function isRenderableTrip(trip){
  const pts = trip && trip.points;
  if(!Array.isArray(pts) || pts.length < 2) return false;
  return pts.every(p => Number.isFinite(p.lon) && Number.isFinite(p.lat));
}


function readFiltersFromUI(){
  const val = id => document.getElementById(id)?.value || '';
  const chk = id => !!document.getElementById(id)?.checked;
  return {
    year: val('flt-year'),
    month: val('flt-month'),
    sameDay: chk('flt-sameday'),
    transport: val('flt-transport'),
    over5h: chk('flt-over5h'),
    under1h: chk('flt-under1h'),
    country: val('flt-country'),
    over100km: chk('flt-over100km'),
    co2: document.getElementById('flt-co2')?.value || '' 
  };
}

function setFiltersUI(F){
  const setVal = (id, v) => { const el=document.getElementById(id); if(el) el.value = v ?? ''; };
  const setChk = (id, v) => { const el=document.getElementById(id); if(el) el.checked = !!v; };
  setVal('flt-year', F.year||'');
  setVal('flt-month', F.month||'');
  setChk('flt-sameday', F.sameDay);
  setVal('flt-transport', F.transport||'');
  setChk('flt-over5h', F.over5h);
  setChk('flt-under1h', F.under1h);
  setVal('flt-country', F.country||'');
  setChk('flt-over100km', F.over100km);
  if(document.getElementById('flt-co2')) document.getElementById('flt-co2').value = F.co2||'';
}

function buildFiltersUI(){
  const trips = Storage.loadTrips();

  // Jahre
  const ySel = document.getElementById('flt-year');
  if(ySel){
    const years = Array.from(new Set(trips.map(t => (new Date(t.date)).getFullYear()).filter(x=>!isNaN(x)))).sort((a,b)=>a-b);
    ySel.innerHTML = `<option value=""></option>` + years.map(y=>`<option value="${y}">${y}</option>`).join('');
  }

  // Monate
  const mSel = document.getElementById('flt-month');
  if(mSel){
    const months = (window.I18N_MONTHS && window.I18N_MONTHS[lang]) || window.I18N_MONTHS.de;
    mSel.innerHTML = `<option value=""></option>` + months.map((m,idx)=>`<option value="${idx+1}">${m}</option>`).join('');
  }

  // Verkehrsmittel
  const tSel = document.getElementById('flt-transport');
  if(tSel){
    tSel.innerHTML = `<option value=""></option>` + TRANSPORTS.map(k => `<option value="${k}">${TRANSPORT_META[k].emoji} ${escapeHtml(getTransportName(k,lang))}</option>`).join('');
  }

  // Länder (nach dem letzten Punkt)
  const cSel = document.getElementById('flt-country');
  if(cSel){
    const names = Array.from(new Set(trips.map(getTripCountry).filter(Boolean))).sort((a,b)=>a.localeCompare(b));
    cSel.innerHTML = `<option value=""></option>` + names.map(n=>`<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
  }

  // Gespeicherte Filter wiederherstellen (falls vorhanden)
  const saved = Storage.getFilters();
  if(saved){ setFiltersUI(saved); }
}

function applyFiltersToMap(){
  const trips = Storage.loadTrips();
  const F = readFiltersFromUI();
  Storage.setFilters(F);

  // Alles ausblenden und Set leeren
  Array.from(visibleTripIds).forEach(id => { MapModule.hideTrip(id); });
  visibleTripIds.clear();

  // Nach Bedingungen filtern
  const matched = trips.filter(t => matchesFilters(t, F));
  // Davon — die, die tatsächlich gezeichnet werden können
  const drawable = matched.filter(isRenderableTrip);

  // Alle hinzufügen (ohne individuelles Fit)
  drawable.forEach(t => { MapModule.showTrip(t, getTransportColor, { fit:false }); visibleTripIds.add(t.id); });

  // Einmal die Kamera auf alle anpassen
  if(drawable.length){ MapModule.fitToTrips(drawable); }

  // Beschriftung — wir zeigen genau die Anzahl der auf der Karte sichtbaren
  const box = document.getElementById('flt-result');
  if(box){
    const n = drawable.length;
    box.textContent = (lang==='de') ? `${n} Reise(n) auf der Karte` : `${n} trip(s) on map`;
  }

  renderTripsList();
}




function clearFiltersUI(){
  setFiltersUI({}); // Bedienelemente zurücksetzen
  Storage.setFilters({});
}




  function populateYearFilter(){
    if (window.Charts) window.Charts.populateYearFilter(Storage.loadTrips());
  }
  function updateCharts(){
    if (window.Charts) window.Charts.update(Storage.loadTrips());
  }

  // =================== I18N Apply ===================
  function applyI18n(){
    $$('[data-i18n]').forEach(el=>{
      const key=el.getAttribute('data-i18n'); const val=i18n[lang][key];
      if(typeof val==='function') return;
      if(val!=null) el.innerHTML = val;
    });
    document.documentElement.lang = lang;
    $('#btn-lang-de').classList.toggle('active', lang==='de');
    $('#btn-lang-en').classList.toggle('active', lang==='en');
    rebuildTransportSelectors();
    renderTripsList();
    buildFiltersUI();
    if (window.Charts) window.Charts.setLang(lang);
    updateCharts();
    if (window.Insights) Insights.updateSummary(Storage.loadTrips(), lang);
  }

  // =================== Intro Modal ===================
  function maybeShowIntro(){ const seen=Storage.getIntroSeen(); if(!seen){ $('#intro-modal').classList.remove('hidden'); } }

  // =================== Init ===================
  window.addEventListener('DOMContentLoaded', ()=>{
    // Theme
    document.body.setAttribute('data-theme', theme);

    // Map
    MapModule.init({ theme, token: window.MAPBOX_TOKEN });

    // Form
    setupForm();

    // Lists & Charts
    renderTripsList(); populateYearFilter(); updateCharts(); buildFiltersUI();
    if (window.Charts && Charts.init) Charts.init();
    if (window.Insights) Insights.updateSummary(Storage.loadTrips(), lang);



    // Year change
    $('#year-filter').addEventListener('change', ()=>{
      updateCharts();
      if (window.Insights) Insights.updateSummary(Storage.loadTrips(), lang);
    });

    // Language toggle
    $('#btn-lang-de').addEventListener('click', ()=>{ lang='de'; Storage.setLang(lang); applyI18n(); });
    $('#btn-lang-en').addEventListener('click', ()=>{ lang='en'; Storage.setLang(lang); applyI18n(); });
    const storedLang=Storage.getLang(); if(storedLang){ lang=storedLang; } applyI18n();

    // Theme toggle
    $('#theme-toggle').addEventListener('click', ()=>{
      theme = (theme==='dark')?'light':'dark';
      Storage.setTheme(theme);
      document.body.setAttribute('data-theme', theme);
      const toRestore = Storage.loadTrips().filter(t => visibleTripIds.has(t.id));
      MapModule.applyTheme(theme, toRestore);
      updateCharts();
    });

    const btnApply = document.getElementById('flt-apply');
    if(btnApply) btnApply.addEventListener('click', applyFiltersToMap);

const btnClear = document.getElementById('flt-clear');
if(btnClear) btnClear.addEventListener('click', ()=>{
  clearFiltersUI();
  buildFiltersUI();
  applyFiltersToMap(); 
});


    // Intro modal
    maybeShowIntro();
    $('#intro-ok').addEventListener('click', ()=>{ $('#intro-modal').classList.add('hidden'); Storage.setIntroSeen(); });
  });
})();

