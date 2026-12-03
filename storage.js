/* storage.js — Modul für die Arbeit mit localStorage */
(function(){
  const KEYS = {
    trips:   'trips_v2',
    lang:    'lang_v2',
    theme:   'theme_v2',
    intro:   'intro_seen_v2',
    filters: 'filters_v1'
  };
  function uid(){ return Math.random().toString(36).slice(2,10); }
  
  function loadTrips(){
    try{
      const raw = localStorage.getItem(KEYS.trips);
      const arr = raw ? JSON.parse(raw) : [];
      let changed = false;

      arr.forEach(t => {
        if(!t.id){ t.id = uid(); changed = true; }           // Schlüssel-Migration: id
        if(t.durationHours!=null && t.durationMin==null){
          t.durationMin = Math.round((t.durationHours||0)*60);
          delete t.durationHours; changed = true;
        }
      });

      if(changed){ saveTrips(arr); } // Aktualisierung speichern
      return arr;
    }catch(e){ console.error(e); return []; }
  }

  function saveTrips(trips){
    try{ localStorage.setItem(KEYS.trips, JSON.stringify(trips)); }catch(e){ console.error(e); }
  }

  function getLang(){ return localStorage.getItem(KEYS.lang) || 'de'; }
  function setLang(v){ try{ localStorage.setItem(KEYS.lang, v); }catch(e){} }

  function getTheme(){ return localStorage.getItem(KEYS.theme) || 'dark'; }
  function setTheme(v){ try{ localStorage.setItem(KEYS.theme, v); }catch(e){} }

  function getIntroSeen(){ return localStorage.getItem(KEYS.intro) === '1'; }
  function setIntroSeen(){ try{ localStorage.setItem(KEYS.intro, '1'); }catch(e){} }

  function getFilters(){
    try{
      const raw = localStorage.getItem(KEYS.filters);
      return raw ? JSON.parse(raw) : null;
    }catch(e){ return null; }
  }
  function setFilters(f){
    try{ localStorage.setItem(KEYS.filters, JSON.stringify(f || {})); }catch(e){}
  }

  // API exportieren (überschreibt den Browser-Konstruktor „Storage“ im globalen Namensraum)
  window.Storage = {
    KEYS, loadTrips, saveTrips,
    getLang, setLang,
    getTheme, setTheme,
    getIntroSeen, setIntroSeen,
    getFilters, setFilters
  };
})();
