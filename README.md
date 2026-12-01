
# Videomattie Insights — editie 01

Een frameworkvrije interne onderzoeksomgeving voor
Hokus Fokus. HTML5, CSS3, ES-modules en JSON;
geen installatie of build nodig.

## Starten

Open een terminal in deze map en voer uit:

    python -m http.server 8000

Windows eventueel:

    py -m http.server 8000

Open http://localhost:8000.

Dubbelklikken op index.html werkt niet door fetch
en ES-modules.

Upload voor publicatie de volledige map naar een
statische webhost.

Beperk toegang tot geautoriseerde betrokkenen;
de app bevat geen authenticatie.

## Gebruik

Explore: menu, filters, uitklapbare onderbouwingen
en gekoppelde inzicht-ID's.

Presentation: kies Presentation mode; gebruik
pijlen, spatie voor automatisch afspelen/pauzeren,
Escape om te pauzeren, en Volledig scherm voor
browserfullscreen.

Op lange secties kan worden gescrold.

Pauzeren en opnieuw afspelen start de tijd van
de huidige sectie opnieuw.

De presentatie stopt aan het einde.

## Structuur en onderhoud

- index.html: gedeelde applicatieschil,
  navigatie en bediening.

- sections/: 13 afzonderlijke HTML-fragmenten.
  Voeg een fragment toe en registreer id
  (bestandsnaam zonder .html), title en duration
  (seconden) in data/sections.json.
  De arrayvolgorde is de navigatievolgorde.
  Gebruik unieke id's.

- data/insights.json: één record per inzicht,
  met ID, thema, titel, finding, meaning, action,
  source, status, limitation en bars (label, aantal).
  Wijzig statistieken hier; pas surveyN in
  research-results.json alleen aan als de
  bijbehorende resultaten ook geactualiseerd zijn.
  De huidige grafieken hebben dezelfde
  enquêtenoemer; voor nieuwe steekproeven moet
  charts.js / section-loader.js een aparte
  noemer krijgen.

- data/recommendations.json: unieke advies-ID,
  gekoppeld insight-ID, actie, verwachte waarde,
  status en prioriteit. Status aanpassen in JSON;
  filters volgen automatisch. Houd conclusies
  voorlopig totdat bewijs beschikbaar is.

- data/research-results.json: kerncijfers en
  respondentprofiel.

- data/roadmap.json: stappen, status en omschrijving.

- css/variables.css: centrale kleuren en lettertype;
  global.css: layout, componenten, responsive
  en animaties; presentation.css: presentatievariant.
  Sectiespecifieke CSS kan als extra stylesheet
  worden gekoppeld.

- js/app.js: applicatie, navigatie en modus;
  section-loader.js: ophalen en renderen;
  data.js: ophalen en escapen;
  charts.js: visualisaties;
  presentation.js: timer.

- Voeg nieuwe ontwerpen en validaties toe in de
  bestaande sections/design-improvements.html en
  validation.html, of maak later eigen
  JSON-registers. Gebruik gekoppelde ID's
  en bronverwijzingen.

## Beslissingen en beperkingen

Bron: aangeleverd onderzoek & context,
hoofdstukken 1–13 en bijlage 1.

De bron bevat 8 enquêterespondenten en
3 interne stakeholderinterviews; niet representatief.

Geen betaalvraag, geen gevalideerde persona's,
geen usabilityresultaten.

Adviezen en roadmap zijn afgeleide voorstellen,
geen goedgekeurde prioriteiten.

Geen ruwe opnamen of persoonsgegevens meegeleverd.

Literatuurreferenties zijn uit de bron overgenomen,
niet extern geverifieerd.

De voorlopige rode/donkere huisstijl en het
systeemlettertype zijn gebruikt; officiële
merkassets ontbreken.

Beide modi delen dezelfde inhoud.

Lange inhoud wordt scrollbaar weergegeven in
plaats van geforceerd op één scherm te worden
verkleind.

HTML-fragmenten zijn vertrouwde lokale
projectbestanden; JSON-tekst wordt escaped.
Gebruik geen onbeheerde externe HTML.

Geen backend of opslag van persoonlijke data.

De eerste versie gebruikt CSS-baranimaties en
overgangen, geen aparte count-up of stapsgewijze
slide-onthulling.

Test fullscreen en toegankelijkheid op de beoogde
browsers en apparaten voor oplevering.
