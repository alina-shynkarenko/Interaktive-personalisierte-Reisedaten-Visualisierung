/* map.js — Mapbox GL-Logik: Init, Themenwechsel, Anzeigen/Ausblenden von Reisen */
(function(){
  let map;
  let rendered = {};
  let markers = [];
  let isChangingStyle = false;

  function init({theme='dark', token, center=[11.58,49.89], zoom=5}={}){
    mapboxgl.accessToken = token;
    map = new mapboxgl.Map({
      container:'map',
      style: theme==='light' ? 'mapbox://styles/mapbox/light-v11' : 'mapbox://styles/mapbox/dark-v11',
      center, zoom
    });
    map.addControl(new mapboxgl.NavigationControl(), 'bottom-right');
  }

  function _removeOverlays(){
    Object.values(rendered).forEach(r=>{
      (r?.layerIds||[]).forEach(id=>{ if(map.getLayer(id)) map.removeLayer(id); });
      (r?.sourceIds||[]).forEach(id=>{ if(map.getSource(id)) map.removeSource(id); });
      (r?.markers||[]).forEach(m=> m.remove());
    });
    markers = [];
    rendered = {};
  }

  function applyTheme(theme, tripsToRestore=[]){
    if(!map || isChangingStyle) return;
    const newStyle = theme==='light' ? 'mapbox://styles/mapbox/light-v11' : 'mapbox://styles/mapbox/dark-v11';
    const sprite = map.getStyle() && map.getStyle().sprite || '';
    const alreadyLight = sprite.includes('light-v11');
    const alreadyDark  = sprite.includes('dark-v11');
    if ((theme==='light' && alreadyLight) || (theme==='dark' && alreadyDark)) return;

    _removeOverlays();
    isChangingStyle = true;
    map.setStyle(newStyle);
    map.once('load', ()=>{
      tripsToRestore.forEach(trip => showTrip(trip));
      isChangingStyle = false;
    });
  }

  function showTrip(trip, getColor, opts = { fit: true }){
    if(!map){ return; }
    if(!trip || !Array.isArray(trip.points) || trip.points.length < 2){ return; }

    // lokale eindeutige ID, auch falls es früher kein trip.id gab
    const tid = trip.id || (trip._tid || (trip._tid = Math.random().toString(36).slice(2,10)));

    if(!map.isStyleLoaded()){
      map.once('style.load', () => showTrip(trip, getColor, opts));
      return;
    }

    // Marker
    const localMarkers=[];
    trip.points.forEach((p,i)=>{
      if(typeof p.lon!=='number' || typeof p.lat!=='number') return;
      const m = new mapboxgl.Marker({ color:'#5dade2' })
        .setLngLat([p.lon,p.lat])
        .setPopup(new mapboxgl.Popup({offset:12}).setHTML(`<b>${escapeHtml(p.name||'')}</b><br/>#${i+1}`))
        .addTo(map);
      localMarkers.push(m);
    });
    markers.push(...localMarkers);

    // Fallback für segments: wenn nicht vorhanden oder die Länge nicht übereinstimmt — konstruieren wir über benachbarte Punkte
    const segs = (Array.isArray(trip.segments) && trip.segments.length === trip.points.length - 1)
      ? trip.segments
      : trip.points.slice(0, -1).map((_,i)=>({ fromIndex:i, toIndex:i+1, transport: (trip.segments?.[i]?.transport) || '' }));

    const layerIds=[]; const sourceIds=[];
    segs.forEach((seg,i)=>{
      const a = trip.points[seg.fromIndex], b = trip.points[seg.toIndex];
      if(!a || !b) return;
      const sid=`src-${tid}-${i}`, lid=`line-${tid}-${i}`;
      const geojson={ type:'Feature', geometry:{ type:'LineString', coordinates:[[a.lon,a.lat],[b.lon,b.lat]] } };
      if(map.getSource(sid)) map.removeSource(sid);
      map.addSource(sid,{type:'geojson',data:geojson}); sourceIds.push(sid);
      if(map.getLayer(lid)) map.removeLayer(lid);
      const color = (typeof getColor==='function') ? getColor(seg.transport) : '#95a5a6';
      map.addLayer({ id:lid, type:'line', source:sid, layout:{'line-join':'round','line-cap':'round'}, paint:{ 'line-width':4, 'line-color': color } });
      layerIds.push(lid);
    });

    // unter der echten ID speichern (nach unserer Migration sollte sie vorhanden sein)
    rendered[trip.id] = { layerIds, sourceIds, markers: localMarkers };

    if(opts.fit){
      try{
        const b=new mapboxgl.LngLatBounds();
        trip.points.forEach(p=> b.extend([p.lon,p.lat]));
        map.fitBounds(b,{padding:50,maxZoom:9,duration:700});
      }catch(e){}
    }
  }




function fitToTrips(trips){
  if(!map || !Array.isArray(trips) || !trips.length){ return; }
  if(!map.isStyleLoaded()){
    map.once('style.load', ()=> fitToTrips(trips));
    return;
  }
  try{
    const b=new mapboxgl.LngLatBounds();
    trips.forEach(t => (t.points||[]).forEach(p=> b.extend([p.lon,p.lat])));
    map.fitBounds(b,{padding:60,maxZoom:7,duration:700});
  }catch(e){}
}



  function hideTrip(tripId, removeState=true){
    const r = rendered[tripId];
    if(!r) return;
    (r.layerIds||[]).forEach(id=>{ if(map.getLayer(id)) map.removeLayer(id); });
    (r.sourceIds||[]).forEach(id=>{ if(map.getSource(id)) map.removeSource(id); });
    (r.markers||[]).forEach(m=> m.remove());
    if(removeState) delete rendered[tripId]; else rendered[tripId] = undefined;
  }

  function isReady(){ return !!map; }

function escapeHtml(s){
  return (s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

window.MapModule = { init, applyTheme, showTrip, hideTrip, fitToTrips, isReady };
})();
