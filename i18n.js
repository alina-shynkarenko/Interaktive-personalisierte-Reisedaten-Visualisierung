/* i18n.js — Modul der Übersetzungsstrings + Monatsnamen */
(function(){
  window.I18N_MONTHS = {
    de: ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'],
    en: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
  };

  // Globales Wörterbuch wie zuvor in main.js, um die API nicht zu brechen: i18n[lang].key 
  window.i18n = {
    de: {
      appTitle: 'Meine Mobilität — Karte & Diagramme',
      headerTitle: 'Personalisierte Mobilitätsvisualisierung',
      headerSubtitle: 'Einzelbenutzer-App: Reisen eingeben, auf der Karte sehen und in Diagrammen analysieren.',
      introTitle: 'Willkommen!',
      introLead: 'Schön, dass du hier bist. Dieser Raum gehört ganz dir: Er sammelt deine Wege und formt daraus ein persönliches, sanftes Bild deiner Mobilität.',
      introCharts: 'Unten entstehen aus deinen Einträgen automatisch verständliche Diagramme. Sie zeigen, wann und wie du unterwegs bist – nach Monaten, nach Verkehrsmitteln und mit einer behutsam geschätzten CO₂-Bilanz. So erkennst du leicht Muster, feierst Meilensteine und entdeckst Chancen, deinen Alltag noch bewusster und nachhaltiger zu gestalten.',
      introStep1: 'Gib Name, Datum und Dauer <b>(HH:MM)</b> ein.',
      introStep2: 'Wähle Start, optionale Zwischenstopps und Ziel (mit Autovervollständigung).',
      introStep3: 'Wähle für jeden Abschnitt ein Verkehrsmittel.',
      introStep4: 'Speichere – die Route erscheint auf der Karte. Alles bleibt lokal (localStorage).',
      introOk: 'Los geht’s',

      newTrip: 'Neue Reise',
      tripName: 'Reisetitel',
      tripDate: 'Datum',
      tripDuration: 'Dauer (HH:MM)',
      start: 'Start (von)',
      stops: 'Zwischenstopps',
      addStop: 'Stopp hinzufügen',
      finish: 'Ziel (nach)',
      segLabel: n => `Abschnitt ${n} — Verkehrsmittel`,
      saveTrip: 'Reise speichern',
      cancelEdit: 'Bearbeitung abbrechen',
      co2Short: v => `CO₂ ${v.toFixed(1)} kg`,
      co2Total: 'CO₂ gesamt',
      segInfoCO2: (i, trName, km, co2kg, ef) => `Abschnitt ${i}: ${trName} — ${km.toFixed(1)} km, CO₂ ${co2kg.toFixed(1)} kg (${ef} g/km)`,


      savedTrips: 'Gespeicherte Reisen',
      showOnMap: 'Auf Karte zeigen',
      hideFromMap: 'Von Karte ausblenden',
      delete: 'Löschen',
      expand: 'Aufklappen',
      collapse: 'Zuklappen',
      edit: 'Bearbeiten',

      statsByMonth: 'Monatsstatistik',
      year: 'Jahr',
      kmByMonth: 'Kilometer pro Monat',
      hoursByMonth: 'Reisedauer (Std) pro Monat',
      footerNote: 'Lokal — Daten bleiben im Browser (localStorage).',

      expandAll: 'Alle aufklappen',
      collapseAll: 'Alle zuklappen',
      insights: 'Einblicke',
      metric: 'Metrik',
      metricKm: 'Kilometer',
      metricCo2: 'CO₂',
      pieByTransport: 'Verteilung nach Verkehrsmittel',
      barTransport: 'Vergleich pro Verkehrsmittel',
      lineTrend: 'Trend der Gesamtdistanz über die Zeit',
      histDuration: 'Verteilung der Reisedauer',
      heatEco: 'Öko-Intensität (CO₂/km)',
      radarTitle: 'Profil nach Metriken',
      transport: 'Verkehrsmittel',

      // Storytelling helpers
      story_longest: (name, km, date) => `Die längste Reise war „${name}“: ${km.toFixed(1)} km am ${date}.`,
      story_shortest: (name, km, date) => `Die kürzeste Reise war „${name}“: ${km.toFixed(1)} km am ${date}.`,
      story_total_km: km => `Insgesamt zurückgelegt: ${km.toFixed(1)} km.`,
      story_total_hours: h => `Gesamte Reisezeit: ${h.toFixed(1)} Std.`,
      story_most_used_tr: (tr, pct, metric) => `Am häufigsten genutzt nach ${metric}: ${tr} (${pct}%).`,
      story_most_eco: tr => `Am ökologischsten war: ${tr} (geringste CO₂-Intensität unter den verwendeten).`,
      story_metric_km: 'Kilometer',
      story_metric_co2: 'CO₂',


      filtersTitle: 'Kartenfilter',
      filterYear: 'Jahr',
      filterMonth: 'Monat',
      filterSameDay: 'Am heutigen Kalendertag (alle Jahre)',
      filterTransport: 'Verkehrsmittel',
      filterOver5h: 'Über 5 Stunden',
      filterUnder1h: 'Unter 1 Stunde',
      filterCountry: 'Zielland',
      filterOver100km: 'Über 100 km',
      filterCO2: 'CO₂ (bald verfügbar)',
      filtersApply: 'Anwenden',
      filtersClear: 'Zurücksetzen',
      filtersResults: '—',

      yearsAll: 'Alle Jahre',
      yearsClear: 'Leeren',
      collapse: 'Zuklappen',
      expand: 'Aufklappen',


      noneSaved: 'Noch keine gespeicherten Reisen.',
      savedTripMeta: (date, dist, dur) => `${date} • ${dist} • ${dur}`,
      distanceKm: v => `${v.toFixed(1)} km`,
      durationHHMM: v => v,
      detailsTitle: 'Details',
      pointsList: 'Punkte',
      segmentsList: 'Abschnitte',
      segRow: (i, name) => `Punkt ${i}: ${name}`,
      segInfo: (i, trName, km) => `Abschnitt ${i}: ${trName} — ${km.toFixed(1)} km`,

      alerts_fillAll: 'Bitte fülle alle Pflichtfelder korrekt aus (Dauer im Format HH:MM).',
      alerts_notFound: p => `Nicht gefunden: ${p}`,
      alerts_geocodeError: 'Fehler bei der Geokodierung',
      alerts_saved: 'Reise gespeichert!',

      summaryTitle: 'Dein Zeitraum auf einen Blick',
      summaryNoData: 'Für den ausgewählten Zeitraum liegen noch keine Daten vor. Lege einfach eine Reise an – dann erscheint hier deine persönliche Zusammenfassung.',
      summaryPraise: ({period, trips, countries, km, hrs, co2, topTr, topShare, ecoBest, longestName, longestKm, longestDate}) =>
        `Stark! ${period} hast du ${trips} Reise(n) unternommen und insgesamt ${km} in ${hrs} zurückgelegt${co2 ? ` (≈ ${co2} CO₂).` : '.'} ` +
        `${topTr ? `Am häufigsten warst du mit ${topTr} unterwegs (${topShare}%). ` : ''}` +
        `${ecoBest ? `Besonders nachhaltig war ${ecoBest} mit der geringsten CO₂-Intensität. ` : ''}` +
        `${longestName ? `Deine längste Reise „${longestName}“ führte über ${longestKm} am ${longestDate}. ` : ''}` +
        `${countries ? `Du hast Ziele in ${countries} Ländern erreicht. ` : ''}` +
        `Weiter so – deine Mobilität ist transparent und reflektiert!`,

    },

    en: {
      appTitle: 'My Mobility — Map & Charts',
      headerTitle: 'Personalized Mobility Visualization',
      headerSubtitle: 'Single-user app: enter your trips, see them on the map, and analyze with charts.',
      introTitle: 'Welcome!',
      introLead: 'So glad you’re here. This space is just for you: it brings your journeys together and turns them into a gentle, personal picture of your mobility.',
      introCharts: 'Below, clear charts appear automatically from your entries. They show when and how you move — by month, by transport mode, and with a careful estimate of CO₂. They help you notice patterns, celebrate milestones, and spot opportunities to make your routine even more mindful and sustainable.',
      introStep1: 'Enter name, date, and duration <b>(HH:MM)</b>.',
      introStep2: 'Choose start, optional stops, and destination (with autocomplete).',
      introStep3: 'Pick a transport mode for each segment.',
      introStep4: 'Save — the route appears on the map. Everything stays local (localStorage).',
      introOk: "Let's start",

      newTrip: 'New Trip',
      tripName: 'Trip name',
      tripDate: 'Date',
      tripDuration: 'Duration (HH:MM)',
      start: 'Start (from)',
      stops: 'Stops',
      addStop: 'Add stop',
      finish: 'Finish (to)',
      segLabel: n => `Segment ${n} — Transport`,
      saveTrip: 'Save trip',
      cancelEdit: 'Cancel edit',
      co2Short: v => `CO₂ ${v.toFixed(1)} kg`,
      co2Total: 'Total CO₂',
      segInfoCO2: (i, trName, km, co2kg, ef) => `Segment ${i}: ${trName} — ${km.toFixed(1)} km, CO₂ ${co2kg.toFixed(1)} kg (${ef} g/km)`,


      savedTrips: 'Saved trips',
      showOnMap: 'Show on map',
      hideFromMap: 'Hide from map',
      delete: 'Delete',
      expand: 'Expand',
      collapse: 'Collapse',
      edit: 'Edit',

      statsByMonth: 'Monthly statistics',
      year: 'Year',
      kmByMonth: 'Kilometers per month',
      hoursByMonth: 'Travel time (hrs) per month',
      footerNote: 'Local — data stays in your browser (localStorage).',

      expandAll: 'Expand all',
      collapseAll: 'Collapse all',
      insights: 'Insights',
      metric: 'Metric',
      metricKm: 'Kilometers',
      metricCo2: 'CO₂',
      pieByTransport: 'Share by transport',
      barTransport: 'Comparison by transport',
      lineTrend: 'Total distance trend over time',
      histDuration: 'Distribution of travel time',
      heatEco: 'Eco intensity (CO₂/km)',
      radarTitle: 'Profile by metrics',
      transport: 'Transport',

      // Storytelling helpers
      story_longest: (name, km, date) => `Longest trip: “${name}” — ${km.toFixed(1)} km on ${date}.`,
      story_shortest: (name, km, date) => `Shortest trip: “${name}” — ${km.toFixed(1)} km on ${date}.`,
      story_total_km: km => `Total distance: ${km.toFixed(1)} km.`,
      story_total_hours: h => `Total travel time: ${h.toFixed(1)} hrs.`,
      story_most_used_tr: (tr, pct, metric) => `Most used by ${metric}: ${tr} (${pct}%).`,
      story_most_eco: tr => `Most eco-friendly: ${tr} (lowest CO₂ intensity among used).`,
      story_metric_km: 'kilometers',
      story_metric_co2: 'CO₂',


      filtersTitle: 'Map filters',
      filterYear: 'Year',
      filterMonth: 'Month',
      filterSameDay: 'On today’s calendar day (all years)',
      filterTransport: 'Transport',
      filterOver5h: 'Over 5 hours',
      filterUnder1h: 'Under 1 hour',
      filterCountry: 'Destination country',
      filterOver100km: 'Over 100 km',
      filterCO2: 'CO₂ (coming soon)',
      filtersApply: 'Apply',
      filtersClear: 'Clear',
      filtersResults: '—',

      yearsAll: 'All years',
      yearsClear: 'Clear',
      collapse: 'Collapse',
      expand: 'Expand',


      noneSaved: 'No trips saved yet.',
      savedTripMeta: (date, dist, dur) => `${date} • ${dist} • ${dur}`,
      distanceKm: v => `${v.toFixed(1)} km`,
      durationHHMM: v => v,
      detailsTitle: 'Details',
      pointsList: 'Points',
      segmentsList: 'Segments',
      segRow: (i, name) => `Point ${i}: ${name}`,
      segInfo: (i, trName, km) => `Segment ${i}: ${trName} — ${km.toFixed(1)} km`,

      alerts_fillAll: 'Please fill in all required fields correctly (duration HH:MM).',
      alerts_notFound: p => `Not found: ${p}`,
      alerts_geocodeError: 'Geocoding error',
      alerts_saved: 'Trip saved!',

      summaryTitle: 'Your period at a glance',
      summaryNoData: 'No data for the selected period yet. Add a trip and your personal summary will appear here.',
      summaryPraise: ({period, trips, countries, km, hrs, co2, topTr, topShare, ecoBest, longestName, longestKm, longestDate}) =>
        `Nice work! ${period} you took ${trips} trip(s) and covered ${km} in ${hrs}${co2 ? ` (≈ ${co2} CO₂).` : '.'} ` +
        `${topTr ? `Your most used transport was ${topTr} (${topShare}%). ` : ''}` +
        `${ecoBest ? `${ecoBest} stood out as the most eco-friendly (lowest CO₂ intensity). ` : ''}` +
        `${longestName ? `Your longest trip “${longestName}” spanned ${longestKm} on ${longestDate}. ` : ''}` +
        `${countries ? `You reached destinations in ${countries} countries. ` : ''}` +
        `Keep it up — your mobility is clear and mindful!`,

    }
  };
})();
