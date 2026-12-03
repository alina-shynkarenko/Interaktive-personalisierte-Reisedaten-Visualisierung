README — Personal Mobility Visualizer (Mapbox + Plotly, ohne Backend)

Ein leichter, rein lokaler Web-Prototyp zur persönlichen Reflexion der eigenen Mobilität: Reisen erfassen, auf einer interaktiven Karte anschauen, Kilometer/Zeiten und grobe CO₂-Emissionen analysieren – inklusive kleiner, automatisch generierter “Stories”. Alle Daten bleiben ausschließlich im Browser (localStorage).

Funktionsumfang:
    Interaktive Karte (Mapbox GL JS): Marker für Punkte, farbige Linien je Abschnitt & Verkehrsmittel, Auto-Zoom auf Routen; helles/dunkles Karten-Theme.
    Reiseerfassung: Start → 0..N Zwischenstopps → Ziel, Datum, Dauer HH:MM, Transport pro Abschnitt.
    Orts-Autovervollständigung: Mapbox Geocoding (präzise Koordinaten & Zielland).
    Automatische Berechnungen: Distanz (Haversine, “Luftlinie”) & CO₂-Schätzung pro Abschnitt und Trip.
    Reiseliste (rechts): auf Karte zeigen/verbergen, Details, Bearbeiten, Löschen.
    Kartenfilter: Jahr, Monat, “heutiger Kalendertag (alle Jahre)”, Transport, Dauer (>5h / <1h), Zielland, Distanz (>100 km).
    Diagramme (Plotly): km/Monat, Stunden/Monat, Verteilung & Vergleich nach Verkehrsmitteln; einklappbare Karten mit Mini-Insights.
    Mehrsprachig: DE / EN (Umschalter oben rechts).
    Themes: Hell/Dunkel (Umschalter).
    Zusammenfassende Story: personalisierter Text unter den Diagrammen.
    Privat: rein lokal in localStorage.

Projektstruktur:
    /project-root
    ├─ index.html       # Seiten-Struktur & Script/CSS-Einbindung
    ├─ styles.css       # Layout, Farbthemen, Diagrammkarten usw.
    ├─ main.js          # zentrale Steuerlogik (Form, Liste, Filter, Events)
    ├─ map.js           # Mapbox-Init, Routen zeichnen, Stilwechsel
    ├─ storage.js       # localStorage (Schlüssel, Migrationen, Getter/Setter)
    ├─ i18n.js          # Texte (DE/EN), Monatsnamen
    ├─ charts.js        # Plotly-Diagramme + Mini-Storytelling je Chart
    ├─ insights.js      # Aggregationen & Abschluss-Story
    └─ README.md

Voraussetzungen:
    Aktueller Browser (Chrome / Edge / Firefox / Safari).
    Mapbox Access Token (Public).
    Ein lokaler Webserver für das Testen.

Lokaler Start:
    Mapbox-Token Erstellen: https://account.mapbox.com/
         → Tokens → Create token
         aktuelles Token für dieses Projekt: pk.eyJ1IjoiYWx5YTEzIiwiYSI6ImNteDg2bWNpNjA1cWEyenNjMGI0amlsbHQifQ.xU9STHxoeLNq06biUT993A

    In index.html Mapbox-Token einsetzen:
        <script>
            window.MAPBOX_TOKEN = "YOUR_MAPBOX_ACCESS_TOKEN_HERE";
        </script>

    Server im Projektordner starten:
        Extension "Live Server" → Go Live
    
Kurzes FAQ:
    Wie genau sind die CO₂-Werte?
        Es handelt sich um Schätzwerte auf Basis typischer Emissionsfaktoren (gCO₂e/Passagier-km). 
        emissionsKg = (emissionFactor_g_per_km * distanceKm) / 1000
        Sie sind für Vergleich & Reflexion gedacht, nicht für amtliche Berichte. Exakte Werte hängen von Fahrzeugtyp, Auslastung, Energieträger, Distanz und Reiseklasse ab.

    Wie werden Distanz berechnet?
        Pro Abschnitt (je zwei aufeinanderfolgende Punkte) wird die geodätische Distanz als Luftlinie via Haversine-Formel berechnet; der Trip addiert alle Abschnitte. Universell & reproduzierbar (inkl. Flüge).
        
    Warum “Luftlinie” statt Straßennavigation?
        Die Haversine-Distanz ist einheitlich, schnell, reproduzierbar und passt für gemischte Modi (inkl. Flug). Routing-APIs wären schwergewichtig, brauchen Server-Anfragen und sind für diesen reflektiven Use-Case nicht nötig.

    Warum bleiben Daten lokal?
        Datenschutz & Einfachheit. Die App ist ein persönliches Werkzeug; ohne Server sind Daten sofort verfügbar und verlassen das Gerät nicht.

    Kann ich mehrere Jahre gleichzeitig analysieren?
        Ja. In den Diagramm-Filtern können ein oder mehrere Jahre gewählt werden; die Visualisierungen aggregieren entsprechend.

Troubleshooting:
    Karte leer / Token-Fehler:
        Token in index.html prüfen; ggf. Allowed URLs ergänzen.

    Route wird nicht gezeichnet:
        Prüfen, ob alle Punkte Koordinaten haben (per Autocomplete gewählt oder erfolgreich geocodet).

    Linien “verschwinden” beim Theme-Wechsel:
        Beim Stilwechsel lädt Mapbox neu; Module zeichnen danach erneut. Wenn nicht: Browser-Konsole prüfen.

    Willkommensmodal erscheint nicht mehr:
        Einmalig. Zurücksetzen: 
            localStorage.removeItem('intro_seen_v2'); location.reload();
        Komplett zurücksetzen: 
            ['trips_v2','filters_v1','intro_seen_v2','lang_v2','theme_v2']
                .forEach(k=>localStorage.removeItem(k));
            location.reload();
        Fehler ansehen:
            Browser DevTools → Console
