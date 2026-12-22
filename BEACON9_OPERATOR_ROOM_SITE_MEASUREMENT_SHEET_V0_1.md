# BEACON 9 — site-meetblad operatorruimte v0.1

**Doel:** de laatste locatiegegevens vastleggen voor de fysieke fitcheck van O-01. Dit blad is bewust leeg waar de ruimte nog niet is opgemeten. De gebruiker heeft aangegeven dat de site/bay nog niet ter plaatse is gemeten.

## Vastgelegde ontwerpbesluiten

- Eén hoofdcomputer staat fysiek in O-01; een vervangen unit verlaat de operatorruimte.
- IBM PC/AT gebruikt de centrale plank-proxy; HP Z800 en WINBOT zijn alternatieve occupants van de rechter service-retour.
- Life-support-, route- en comms/receipt-display zijn **drie afzonderlijke fysieke schermen**, naast één primaire monitor per upgrade-state.
- OP-03 relay/monitor-bus is een **apart fysiek apparaat** (12 poorten); bekende 650×360×220 mm is oude projectgeometrie, geen gemeten apparaat-/installatiemaat.
- De oude radio/traffic-tafel is geen extra bureau in O-01; de huidige comms/control-layout dekt die functie.
- WINBOT-productmaten zijn al vastgelegd; die hoeven niet opnieuw te worden ingevuld.

## Invulinstructie

1. Vul alleen een daadwerkelijke locatie-/apparaatmeting in onder **Gemeten waarde**. Schrijf bij gebrek aan een meting `TBD`; kopieer geen nominale bron- of fabrikantmaat naar dit veld.
2. Noteer assen expliciet: kamerplan `breedte × diepte`, bay `breedte × hoogte × diepte`, plank `breedte × diepte`, scherm inclusief gekozen stand `breedte × hoogtebereik × diepte`.
3. Leg bij elke meting datum, meetmiddel, meetpunten/referentievlakken en eventuele foto-ID vast. Meet vrije netto opening mét deur volledig open, niet alleen de ruwbouwmaat.
4. Meet minima langs de volledige route. Noteer obstakels, drempels, hoeken, draaibeweging en ruimte om een unit veilig vast te pakken.
5. Gebruik `BEACON9_OPERATOR_ROOM_SITE_MEASUREMENT_CAPTURE_V0_1.csv` als machineleesbare meetregistratie; behoud per veld de meet-ID en vul alleen waarden met bijbehorende methode/referentie in.

## 1. O-01 kamer en toegang

| Meetpunt | Project-/bronreferentie (niet ter plaatse gemeten) | Gemeten waarde | Datum / meetmethode / foto-ID | Opmerking |
|---|---|---|---|---|
| Vrije binnenbreedte tussen afgewerkte wanden | v0.7.2-rastercheck: horizontale X-contour ≈5,20 m (ruwe rasteruitkomst 5,195 m); nominaal plan, geen site-M | TBD | TBD | Meet afgewerkte vrije breedte langs plan-X en noteer datum/meetpunten. |
| Vrije binnendiepte tussen afgewerkte wanden | v0.7.2-rastercheck: verticale Z-contour 6,00 m; nominaal plan, geen site-M | TBD | TBD | Meet afgewerkte vrije diepte langs plan-Z en noteer datum/meetpunten. |
| Vrije hoogte vloer tot laagste obstakel | v0.7.2-bron noemt 2,94 m nominaal | TBD | TBD | Noteer balken, leidingen, verlichting, plafondranden. |
| Vloer-/wand-/retourobstakels en vaste installaties | Geen actuele opmeting aangetroffen | TBD | TBD | Voeg foto of eenvoudige schets met referentiepunten toe. |
| Deur naar aangrenzende werkmodule: netto breedte × hoogte | Bronparameter: 1,50 m breed × 2,15 m hoog; geen gegarandeerde vrije opening | TBD | TBD | Benoem de specifieke deur en de open/dichte stand. |
| Overige relevante doorgangen | Dock/EVA-bronparameter: 1,60 m breed × 2,15 m hoog; route naar O-01 niet bevestigd | TBD | TBD | Alleen deuren op de echte verwijderroute meten. |

**Bronconflict:** de v0.7.2-rastercheck bevestigt alleen de nominale tekeningproportie X≈5,2×Z≈6,0 m; hij maakt die niet tot as-built meting. De herstelde oude 3D-prototypecode maakt O-01 als 10×10 m met circa 3,2 m hoge wanden; dat is geen site-meting en is niet verzoend met de v0.7.2-plaat. De v0.3-blockout is 720×540 relatieve units zonder mm-transformatie.

## 2. Draagvlakken en bays

Vul draagvermogen in als **toelaatbare last van de gemonteerde ondersteuning**, niet als geschat gewicht van alleen het apparaat. Laat een constructieve veiligheidsfactor door een bevoegd constructeur bepalen.

| Zone / item | Product-/bron-envelope | Gemeten vrije opening of steunvlak | Hoogte boven vloer | Toelaatbare last / bewijs | Bevestiging, contactvlak en servicezijde |
|---|---|---|---|---|---|
| Centrale IBM-plank | IBM 5170 case: 540×162×439 mm B×H×D; gepubliceerde massabovengrens 19,5 kg over genoemde varianten | TBD | TBD | TBD | TBD |
| Rechter HP/WINBOT-servicebay | HP Z800: 203×444×525 mm; WINBOT: 685×700×648 mm B×H×D; HP maximaal 29 kg, WINBOT 22,46 kg | TBD | TBD | TBD | TBD |
| OP-03 relay/monitor-bus, eigen module | 650×360×220 mm is prototypebronmaat, niet apparaatmeting; 12 poorten | TBD | TBD | TBD | TBD; meet kabel-/stekkeruitsteek en handtoegang tot alle 12 poorten. |
| Primaire monitorsteun/rail | Kandidaat-envelope tot 815,25 mm breed × 582,77 mm hoog; max. kandidaatmassa 10,37 kg; exacte stand-/armkeuze open | TBD | TBD | TBD | TBD; IBM 5151-stand en HP-standvoeten zijn niet afzonderlijk bemaat. |
| Life-support-display (los device 1/3) | Model/envelope nog niet geselecteerd | TBD | TBD | TBD | TBD |
| Route/trade-off-display (los device 2/3) | Model/envelope nog niet geselecteerd | TBD | TBD | TBD | TBD |
| Comms/receipt-display (los device 3/3) | Model/envelope nog niet geselecteerd | TBD | TBD | TBD | TBD |
| Keyboard/inputtray | IBM Enhanced 84-key referentie: 467×211 mm in plattegrond; HP-keyboard niet gekozen; trayconcept 550×300 mm | TBD | TBD | TBD | TBD; noteer exact keyboard-SKU, polsruimte en kabeluitgang. |
| Control rail / bediening | 292×26 relatieve blockout-units; geen fysieke maat | TBD | TBD | TBD | TBD; meet selector, adjuster, connect/disconnect-bediening en reach. |

De drie vaste displays zijn als aparte apparaten bevestigd, maar modellen/SKU’s, schermmaten, massa’s, voetafdrukken, montage en exacte fysieke plaatsing zijn nog niet gekozen. Leg per scherm de beoogde positie/hoogte, service-toegang en stand-, beugel- of console-inbouw vast; leid geen hardwaremaat of fysieke plaatsing af uit de relatieve 2D-zones.

## 3. Bedienings-, lucht- en kabelruimte

| Onderdeel | Minimaal benodigde gemeten ruimte / envelope | Gemeten waarde | Meetwijze / foto-ID | Opmerking |
|---|---|---|---|---|
| WINBOT openen-/draai-sweep | Volledige bewegingsenvelop van exacte behuizing/revisie | TBD | TBD | Geen numerieke sweep uit geraadpleegde InWin-bron; test de echte kast of betrouwbare CAD. |
| WINBOT achterzijde/handgreep/bediening | Vrije hand-/serviceruimte rondom achterbediening | TBD | TBD | Neem ook toegang voor hanteren/veilig uitnemen mee. |
| Inlaat-/uitlaatlucht voor iedere actieve computer | Vrije afstand tot wanden, schermen en kabels | TBD | TBD | Vraag exact model-/installatieadvies op; noteer inlet/outlet. |
| Kabels en connectoren | Aansluitdiepte, buigradius, trekontlasting, servicelus en route tot aansluiting | TBD | TBD | Meet met gekozen kabels en connectoren, niet alleen lege kast. |
| Monitorverstelling | Volledige stand-/armbeweging en kijk-/bedieningsruimte | TBD | TBD | AW3423DW blijft kandidaat; AW3225QF blijft optionele Nexuz-keuze. |
| OP-03 relaybus | Vrije toegang tot alle 12 poorten, stekkers en kabelbuigingen | TBD | TBD | Apart apparaat; niet samenvoegen met comms-display of control rail. |
| Zittende operatorreach | Stoelpositie, keyboard, drie vaste displays, primaire monitor en controls | TBD | TBD | Meet referentiepersoon/werkhouding en noteer welke consolezone wordt gebruikt. |

## 4. Installatie- en verwijderroute

Loop de route vanaf **iedere actieve computerpositie** tot buiten O-01. De nominale bron-deurwaarden hierboven zijn geen netto routegoedkeuring.

| Segment / deur-ID | Netto vrije breedte × hoogte | Drempel / hoogteverschil | Smalste diepte / obstakel | Bocht, draaipunt en benodigde draaicirkel | Handgreep-/tilruimte | Foto-ID / notities |
|---|---|---|---|---|---|---|
| Bay → O-01-deuropening | TBD | TBD | TBD | TBD | TBD | TBD |
| O-01-deur → eerstvolgende corridor | TBD | TBD | TBD | TBD | TBD | TBD |
| Corridor → eindbestemming / transportpunt | TBD | TBD | TBD | TBD | TBD | TBD |

Na invullen: controleer een fysieke doos/mock-up of CAD-swept volume voor kast én gekozen verpakkings-/draagoriëntatie. Noteer ook of deurblad, tafel, stoel of displaysteun tijdelijk verwijderd moet worden.

## 5. Goedkeuringsgate vóór fysieke pass/fail

- [ ] O-01 netto binnenmaat en aslabels ter plaatse vastgesteld.
- [ ] Centrale plank en rechter servicebay-opening/steunvlak gemeten.
- [ ] Draagvermogen/bevestiging onderbouwd voor de actieve computer plus gemonteerde onderdelen.
- [ ] Exacte WINBOT sweep, luchtstroom, kabels en servicezijde gecontroleerd.
- [ ] Primaire monitor en drie vaste displays als fysieke SKU’s/montages bemaat.
- [ ] OP-03 relaybus als eigen apparaat gemeten en geplaatst; geen dubbeltelling met controls.
- [ ] Volledige installatie-/verwijderroute gemeten en fysiek of met betrouwbare CAD gecontroleerd.
- [ ] Gemeten punten gekoppeld aan de 720×540 blockout met gedocumenteerde schaalbrug.

Pas als alle relevante vakken zijn afgevinkt is een fysieke pass/fail mogelijk. Tot die tijd blijven de maatconcepten voorlopig en blijven scènegeometrie en geaccepteerde v27-arrangementen ongewijzigd.
