# Interaktive personalisierte Reisedaten-Visualisierung

**Masterarbeit | Web Development · UX/UI Design · Data Visualization · Human-Computer Interaction**

Ein interaktiver Web-Prototyp, mit dem Menschen ihre eigenen Reisen erfassen, auf einer Karte ansehen, analysieren und reflektieren können: Kilometer, Zeiten, Verkehrsmittel und grobe CO₂-Schätzungen, ergänzt durch automatisch erzeugte kurze „Geschichten“. Alle Daten bleiben ausschließlich im Browser.

👉 **[Live-Demo ansehen](https://alina-shynkarenko.github.io/Interaktive-personalisierte-Reisedaten-Visualisierung/)**

## Worum es geht

Mobilität besteht nicht nur aus Zahlen. Jede Reise ist eine Geschichte, vom Fahrradausflug bis zum Flug. Reise-Apps konzentrieren sich aber meist auf Navigation und Planung. Dieser Prototyp zeigt dagegen, **wie** man reist: welche Verkehrsmittel man nutzt, wie viel Zeit man unterwegs verbringt und wie sich die eigenen Muster verändern. Das soll persönliche Reflexion und bewusstere Mobilitätsentscheidungen unterstützen.


## Funktionen

- **Interaktive Karte (Mapbox GL JS):** Marker für Orte, farbige Linien je Abschnitt und Verkehrsmittel, automatischer Zoom auf die Route, helles und dunkles Karten-Design
- **Reiseerfassung:** Start → beliebig viele Zwischenstopps → Ziel, mit Datum, Dauer und Verkehrsmittel pro Abschnitt
- **Ortssuche mit Autovervollständigung** (Mapbox Geocoding API) für genaue Koordinaten, Eingabefehler werden abgefangen
- **Automatische Berechnungen:** Distanz pro Abschnitt (Luftlinie nach Haversine-Formel) und eine CO₂-Schätzung
- **Reiseliste:** Reisen auf der Karte ein- und ausblenden, Details ansehen, bearbeiten, löschen
- **Kartenfilter:** Jahr, Monat, heutiger Kalendertag in allen Jahren, Verkehrsmittel, Dauer, Zielland, Distanz
- **Diagramme (Plotly.js):** Kilometer und Stunden pro Monat, Verteilung und Vergleich der Verkehrsmittel, einklappbar, je mit kurzer Text-Zusammenfassung
- **Abschluss-Geschichte:** automatisch erzeugter Text mit Kilometern, Zeit, dominierendem Verkehrsmittel, längster Reise, besuchten Ländern und einem Hinweis auf nachhaltigere Optionen
- **Deutsch und Englisch**, helles und dunkles Design
- **Privat:** keine Server, keine Datenübertragung (LocalStorage)

## UX/UI-Entscheidungen

- **Farbcodierung wie eine Ampel:** umweltfreundliche Verkehrsmittel (zu Fuß, Fahrrad, Zug) in Grün, CO₂-intensivere (Auto, Flugzeug) in warmen und roten Tönen. Das Prinzip zieht sich durch die gesamte Anwendung.
- **Icons und Emojis** (🚆 ✈️ 🚲 🚶) für sofortige Wiedererkennung
- **Filter statt Datensuche:** Informationen lassen sich schnell eingrenzen
- **Kurze Insights** unter jedem Diagramm fassen die Hauptaussage zusammen und senken die kognitive Belastung
- **Schrittweise Einführung:** Begrüßungsfenster beim ersten Start, klare Hierarchie, Blöcke ein- und ausblendbar
- **Sofortiges Feedback** bei Eingaben, Fehlern und Speichern
- **Bewusste Reduktion:** Eine geplante jahreszeitliche Farbpalette für das Kreisdiagramm habe ich wieder verworfen, um die Nutzenden nicht mit zu vielen Farbtönen zu belasten. Die ökologische Logik der Farben blieb erhalten.

## Technik

| Bereich | Technologien |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (modular) |
| Karte | Mapbox GL JS |
| Ortssuche | Mapbox Geocoding API |
| Diagramme | Plotly.js |
| Datenspeicherung | LocalStorage |

```
index.html     Struktur und Einbindung
styles.css     Layout, Farbthemen, Diagrammkarten
main.js        Steuerlogik (Formular, Liste, Filter, Events)
map.js         Karte, Routen, Stilwechsel
storage.js     LocalStorage
i18n.js        Texte (DE/EN)
charts.js      Plotly-Diagramme mit Mini-Storytelling
insights.js    Aggregationen und Abschluss-Geschichte
```

**Zu den Berechnungen:** Die Distanz wird als Luftlinie (Haversine) berechnet. Das ist einheitlich, schnell und funktioniert für alle Verkehrsmittel, auch für Flüge. Die CO₂-Werte sind Schätzungen mit typischen Emissionsfaktoren (g CO₂e pro Passagierkilometer) und dienen der Reflexion, nicht amtlichen Berichten.

## Methodik und Evaluation

Entwickelt nach **Design-Based Research** (Ideen ausprobieren, reflektieren, verbessern) und **User-Centered Design** (Zielgruppe: eine Einzelperson, die die eigene Mobilität verstehen will). Als Datengrundlage dienten eigene Reiseerfahrungen für ein realistisches, persönliches Szenario.

**Usability-Studie mit 6 Teilnehmenden:** Think-Aloud, kurzes freies Kennenlernen, Szenarioaufgaben und ein Fragebogen.

**Ergebnisse**
- Alle Teilnehmenden haben die Aufgaben ohne Hilfe gelöst.
- Positiv: einfache, moderne und schnelle Oberfläche, intuitive Karte, sofortiges Feedback, helles und dunkles Design, ein- und ausblendbare Blöcke.
- Verbesserungswünsche: Start- und Enddatum statt nur Dauer, realistischere Routen statt gerader Linien, Start- und Zielmarker, besser unterscheidbare Rottöne, klarerer Abschlussblock, verständlichere Bezeichnung statt „Einblicke“, Option „Transport für alle Segmente übernehmen“, Zurücksetzen-Taste für gezoomte Diagramme.
- Fazit: Die Probleme liegen nicht in der Logik, sondern in Details der Umsetzung (Farben, Beschriftungen, Zeitformat).

**Einschränkungen:** lokale Anwendung ohne Server, Daten müssen manuell eingegeben werden, Prototyp statt fertiges Produkt.

## Screenshots

<img width="1437" height="779" alt="1" src="https://github.com/user-attachments/assets/7e7186d1-49a7-4590-bba0-7335f9684029" />
<img width="1440" height="777" alt="4" src="https://github.com/user-attachments/assets/e3d481aa-fdb7-471c-b4e7-afc5893500e6" />
<img width="424" height="535" alt="7" src="https://github.com/user-attachments/assets/b4655f96-90f7-4acd-8916-49ebe9c0cacd" />
<img width="943" height="395" alt="9" src="https://github.com/user-attachments/assets/3fa55235-2826-4abd-9a35-d1961f6a9815" />
<img width="422" height="378" alt="11" src="https://github.com/user-attachments/assets/9a503c48-9c9a-434e-8145-bc6882dc6b11" />
<img width="1437" height="545" alt="10" src="https://github.com/user-attachments/assets/bf18ce08-8f2e-46b8-9df5-b69f4ecf840b" />
<img width="1440" height="611" alt="13" src="https://github.com/user-attachments/assets/52f55cdd-4bfc-4fe7-939e-692b626212b0" />
<img width="1440" height="699" alt="12" src="https://github.com/user-attachments/assets/06190c28-3c17-4488-8e2e-be64a73b8d38" />
<img width="1440" height="579" alt="14" src="https://github.com/user-attachments/assets/58b5a3e5-a22d-4369-9749-5439237b6ef0" />
<img width="1429" height="634" alt="15" src="https://github.com/user-attachments/assets/96c00d77-a06e-4394-9492-c5bc49ec035e" />
<img width="1440" height="114" alt="16" src="https://github.com/user-attachments/assets/76bd1732-487a-4022-bb1b-45c9d371a5fe" />


## Ideen für die Weiterentwicklung

- Distanzen über reale Landrouten statt Luftlinie
- Genauere CO₂-Berechnung (Auslastung, Flugklasse, Treibstoff, Energiemix)
- Mehr Storytelling-Elemente (Fotos, Texte, automatische Reiseberichte)
- Datenimport aus anderen Quellen und Datenexport
- App-Version und Tests mit mehr Personen

## Lokal ausführen

1. Repository klonen oder herunterladen
2. In `index.html` den eigenen
