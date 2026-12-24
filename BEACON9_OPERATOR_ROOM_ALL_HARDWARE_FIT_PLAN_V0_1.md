# BEACON 9 — meetregister en maatconcept voor de volledige operatorruimte v0.1

**Peildatum: 2026-12-21. Status: document-/fabrikantmaten verzameld; fysieke fit en baymaat nog niet goedgekeurd.** De gebruiker heeft bevestigd: één computer in O-01 tegelijk; een vervangen unit gaat uit de operatorruimte; fysieke site-/baymaten zijn nog niet ter plaatse gemeten. OP-03 is een apart fysiek apparaat, OP-08-radio/traffic krijgt geen extra tafel en de drie secundaire functies hebben elk een eigen scherm. Dit is de maatronde vóór een eventuele wijziging van de relatieve 2D-blockout. Er zijn geen scènecoördinaten, schalen of geometrieën aangepast.

## 1. Beslisstatus en afbakening

De huidige 2D-blockout (`BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_3.measurefirst.json`) beschrijft vier beeld-/upgrade-staten en toont in iedere staat **één complete hoofdcomputer**. IBM PC/AT 5170 staat op de centrale plank; HP Z800 en WINBOT gebruiken afzonderlijke proxies in dezelfde rechter service-retour, waarbij de WINBOT de grotere envelop vraagt. De primaire monitor is per staat kandidaat-art; life-support-, route- en comms/receipt-displays zijn aparte functies.

De gevonden Drive-inventaris noemt HP en WINBOT alternatieven voor dezelfde hoofdcomputer. De gebruiker heeft nu bevestigd dat ook de fysieke ruimte één actieve computer bevat: bij een upgrade verlaat de vervangen unit O-01; die kan elders worden opgeslagen of verwijderd, maar de bestemming is buiten deze fit-scope. **Er is dus geen gelijktijdige opslag-/bedrijfsbay voor de drie machines in O-01 nodig.** Het voorstel houdt de geaccepteerde relatieve compositie intact en dimensioneert de IBM-plank en de rechter HP/WINBOT-servicezone voor hun afzonderlijke staten.

Aanvullende fysieke-inventarisbesluiten: OP-03 relaybus is een eigen apparaat; de oude radio/traffic-tafel wordt niet als extra bureau opgenomen; life-support, route/trade-off en comms/receipt zijn drie afzonderlijke fysieke displays naast de primaire monitor. De ondersteunende audit-, selectie-, meet- en rekenbestanden leggen deze keuzes en open punten vast zonder er scènegeometrie uit af te leiden.

## 2. Meetstatus en bronklassen

- **P — product-/archiefmaat:** gepubliceerd door fabrikant of in een historische productaankondiging. Dit is geen maat van de geïnstalleerde ruimte.
- **S — projectbron-/prototypegeometrie:** maat uit een ontwerpplaat, register of oude Godot-primitief. Dit is geen site-opmeting en kan een eerdere/andere revisie zijn.
- **R — relatieve blockout-unit:** compositorische 2D-eenheid zonder millimetertransformatie.
- **M — gemeten installatie:** fysieke ruimte, meubel, montage en/of geïnstalleerd apparaat daadwerkelijk op locatie gemeten. **In deze inventaris is nog geen M-maat gevonden.**

## 3. Ruimte, bay en toegangsroute — wat de projectbestanden wel en niet zeggen

| Gegeven | Waarde | Classificatie en gevolg |
|---|---:|---|
| O-01 Operator in `plattegrond-v0.7.2.png` | bronlabel 5,2 × 6,0 m vloerplan; hoogte 2,94 m | **S, geen M.** Ik heb de PNG-rastering aan de ingebedde 5 m-schaalbalk geijkt (43,5 px/m): de getekende contour meet 226 px horizontaal X = 5,195 m en 261 px verticaal Z = 6,000 m als ruwe rasterrekenuitkomst; op tekeningniveau is dat circa 5,2 × 6,0 m. Raster/strookprecisie ondersteunt geen millimeternauwkeurigheid. De 2,94 m staat alleen als tekstlabel en is niet geometrisch uit het bovenaanzicht gemeten. De plaat noemt zichzelf nominale bron, geen aparte goedgekeurde as-built-maattekening; netto vrije binnenmaat, wanddikte, kozijnen en inrichting ontbreken. Zie `BEACON9_OPERATOR_ROOM_SOURCE_PLAN_RASTER_MEASUREMENTS_V0_1.csv`. |
| Dezelfde operatorruimte in de herstelde oude `game.gd` | `room(Vector3.ZERO, Vector2(10,10), ...)`; wanden circa 3,2 m hoog | **S, oude prototypegeometrie.** Niet als ruimte-opmeting gebruiken. Dit wijkt sterk af van de nominale v0.7.2-plaat en bevestigt dat geen van beide bronnen een gekalibreerde maatbrug naar de nieuwe blockout is. |
| Werkmoduledeur volgens v0.7.2-plaat | nominaal 1,50 m breed; bronparameter deurhoogte 2,15 m | **S, geen gegarandeerde vrije opening.** De plaat waarschuwt dat kozijn, netto doorgang en omliggende inrichting niet zijn uitgetekend. Welke specifieke deuropening onderdeel is van een WINBOT-verwijderroute moet ter plaatse worden vastgesteld. |
| Drukdeur dock/EVA volgens v0.7.2-plaat | nominaal 1,60 m breed; dezelfde nominale deurhoogte 2,15 m | **S, geen routegoedkeuring.** De route door eventuele deuren, draaipunten en aangrenzende ruimte is niet gemeten. |
| v0.3 Operator Room blockout | 720 × 540 relatieve 2D-units | **R.** Geen mm/m-schaal, geen bewezen projectie naar de v0.7.2-plattegrond of oude 10×10m-prototypekamer. |
| `plattegrond-voorstel-logistiek.png` | conceptueel bovenaanzicht | Geen maatvoering toegevoegd en geen nieuwe indeling goedgekeurd; geen fysieke fit-evidentie. |

De officiële InWin-verpakking is 920 × 720 × 720 mm (H×B×D). Een zuivere rechthoekvergelijking met de nominale brondeur (2.150 mm hoog × 1.500 mm breed) laat zien dat de doos kleiner is dan die brongetallen. Dat is **geen** bewijs dat hij door de echte deuropening, bochten, inrichting en verwijderroute past; de opgegeven deuropening is geen netto-opmeting.

## 4. Product-/archiefmaten van hoofdcomputerprogressie

Maten in de tabel staan als **B × H × D**. Het betreft de apparaatbuitenenvelop, tenzij anders aangegeven.

| Staat / apparaat | Buitenmaat | Massa | Montage- en maatkanttekeningen | Basis |
|---|---:|---:|---|---|
| IBM PC/AT 5170 system unit, vroege Model 68/99 (1984) | 540 × 162 × 439 mm | Model 68: 16,80 kg; Model 99: 19,01 kg | Desktoporiëntatie. De geometrie is gelijk in de aankondiging; drive-/modelconfiguratie beïnvloedt de massa. Het exacte 5170-submodel in de kandidaatstaat is niet vastgelegd. | IBM PC/AT Announcement Letter 184-097. |
| Latere IBM PC/AT 5170 Model 319/339 | 540 × 162 × 439 mm | 19,5 kg | Latere configuratie; niet automatisch de kandidaatstaat. | IBM Announcement Letter 186-052. |
| HP Z800 Workstation | 203 × 444 × 525 mm | 19,5 kg minimum; 21 kg typisch; 29 kg maximum | Verticale minitower. Massa is configuratieafhankelijk; gebruik 29 kg als bovengrens voor de kale computer bij draagvlakontwerp, exclusief plank/montage. | HP Z800 QuickSpecs / HP Customer Support. |
| InWin WINBOT-behuizing | 685 × 700 × 648 mm | 22,46 kg netto | Fabrikantvolgorde H×B×D is 700×685×648 mm. Geen aparte contact-/voetbasis of projectbeugelmaat gevonden. Dit is alleen de case, zonder monitor. | Officiële InWin-productspecificatie. Verpakking apart: 920×720×720 mm H×B×D. |

## 5. Primaire monitoren en input

| Staat / kandidaat | Met fabrieksstand, B × H × D | Massa | Stand/voet en montage | Status |
|---|---:|---:|---|---|
| IBM 5151 monochrome CRT | 380 × 280 × 350 mm | 7,9 kg | Maat is de monitorbehuizing. IBM-stand P/N 0216 is optioneel en kan kantelen/draaien; de standvoet is niet apart bemaat in de geraadpleegde IBM-specificatie. | IBM-kandidaat bij PC/AT; geïnstalleerde stand niet gekozen. |
| HP ZR22w | 507,4 × 366,2–456,2 × 229,6 mm | 7,0 kg max. in de handleiding; 7,24 kg in een HP-vermelding | Totale buitenmaat met base; afneembare voet, HP Quick Release / VESA 100 mm. Geen afzonderlijke voetafdruk gevonden. | Huidige HP-kandidaat; nog niet definitief. |
| HP LP2475w | 556,4 × 421,6–521,6 × 253 mm | 9,1 kg in QuickSpecs; user guide noemt max. 9,3 kg | Totale maat met stand; Quick Release / VESA 100 mm. Geen afzonderlijke voetafdruk gevonden. | HP-alternatief; nog niet definitief. |
| Alienware AW3423DW | 815,25 × 415,57–525,57 × 305,71 mm | 10,37 kg | Standvoet 430,72 × 305,71 mm; VESA 100 mm. | Normale WINBOT-monitor-kandidaat; keuze open. |
| Alienware AW3225QF | 715,56 × 472,77–582,77 × 305,72 mm | 9,35 kg | Standvoet 430,72 × 305,72 mm; VESA 100 mm. | Alleen optionele Nexuz-kandidaat; front- en ¾-view blijven inspectiekandidaten. |

**Primaire schermzone als product-envelop:** de kandidaatset vraagt maximaal 815,25 mm breedte (AW3423DW), 582,77 mm hoogte (AW3225QF) en 350 mm kale diepte (IBM 5151-body). Dit zijn geen afgeronde opening-/serviceafmetingen: IBM-standvoet en HP-standvoeten ontbreken, hoogte-/verstelbeweging, kabelbuiging en vrije kijk-/bedieningsruimte zijn niet meegerekend.

### Toetsenbord

Een IBM AT/370-facts folder vermeldt een Enhanced 84-key keyboard van circa **467 × 38 × 211 mm (B×H×D), 2,72 kg**. Dat is een bruikbare 84-toetsen productreferentie, maar de exacte keyboard-SKU van de 5170-kandidaatstaat moet worden bevestigd. De HP-keyboard-SKU is niet gekozen en heeft daarom geen verifieerbare maat.

De oude `workplace.gd`-terminal gebruikt een generieke keyboard-primitief van **1.020 × 65 × 360 mm** met een kunstmatige 20-koloms/vijf-rijenlayout. Dat is geen IBM-, HP- of geïnstalleerde toetsenbordmaat en wordt niet gebruikt voor de traydimensionering.

## 6. Overige operatorapparatuur — actuele blockout versus oude bron

### 6.1 Huidige v0.3 blockout (allemaal R, geen fysieke maten)

- Eén primaire schermzone per staat.
- De gebruiker bevestigt **drie afzonderlijke fysieke displays**: life-support (56 × 68 relatieve units), route/trade-off (50 × 43) en comms/receipt (50 × 43). Eén device per zone; model/SKU, buitenmaten, massa, steun/montage en exacte fysieke plaatsing zijn nog niet gekozen.
- Controle-rail: 292 × 26 relatieve units; route-selector, route-adjuster, connect- en disconnect-bediening zijn relatieve punten.
- Doorlopende U/¾-console met rechter service-retour; de retour hoort bij dezelfde console, niet bij een tweede computerkast.
- Stoel, taaklamp, persoonlijke opslag en service-interactie zijn kwalitatieve proxies.

De beeld-/hitboxafmetingen hierboven zijn **geen** lcd-maat, paneelmaat, voetmaat of ergonomische reach-berekening. De gebruiker heeft de drie zones als drie aparte fysieke schermen bevestigd; model/SKU, buitenmaten, massa en steun-/montage per scherm ontbreken. Houd ze naast de ene primaire PC-monitor als vier afzonderlijke displays in de operatorruimte.

### 6.2 Oude operatorprototype-inventaris (S, niet model-/installatiereferentie)

| Onderdeel uit `workplace.gd` / Drive-register | Oude bronmaat | Beperking voor het nieuwe fitplan |
|---|---:|---|
| Hoofdbureau | blad 2.850 × 1.280 × 75 mm; centrumhoogte 780 mm | Oude prototype-primitief, niet een op locatie gemeten huidig bureau of maat van de v0.3 U-console. |
| Centrale CRT-proxy | circa 890 × 710 × 640 mm; schermvlak 724 × 543 mm | Generieke ORISON/VT-09-vorm, geen IBM 5151, HP-monitor of Alienware. Niet gebruiken als maat van de kandidaatmonitor. |
| Centrale systeemkastproxy | circa 1.010 × 190 × 640 mm | Generieke oudere terminalfamilie; niet gebruiken als IBM/HP/WINBOT-envelope. |
| Keyboard-proxy | 1.020 × 65 × 360 mm | Generieke nepindeling; geen hardwaremodel. |
| OP-03 relay/monitor-bus | 650 × 360 × 220 mm; 12 poorten (2×6) | De gebruiker bevestigt dat dit een **eigen fysiek apparaat** is, naast de actuele displays/controls. Afmetingen zijn nog de oude prototypeprimitief; contact-/montagevlak, massa, kabels en positie moeten worden gemeten. Niet dubbel tellen als comms-display of control rail. |
| OP-08 radio/traffic-bureau | blad 1.500 × 1.150 × 80 mm; generieke monitor | De gebruiker bevestigt dat de functie door de huidige comms/control-layout wordt gedekt; **geen tweede tafel** reserveren. Deze oude bladmaat blijft alleen historische brongeometrie, niet een extra fysieke werkplek in O-01. |
| Operatorstoel | zitting 550 × 120 × 530 mm; rug 560 × 720 × 100 mm | Alleen deelmaten; complete AABB, arm-/voetruimte en draaibereik ontbreken. |
| Bureaulamp | kap 330 × 70 × 150 mm; voetstraal 100 mm | Deelmaat en oude prototype; volledige AABB/beweging niet vastgelegd. |
| Achter-/zijopslag | achterkastromp 900 × 2.850 × 230 mm; zijkast 420 × 2.300 × 1.400 mm | Oude prototypeaantallen en looproute niet goedgekeurd voor de huidige 2D-compositie. |

Het Drive-apparatenregister noemt vijf extra terminalcontexten (radio, techniek, servers, dock en EVA) naast de hoofdoperatorcomputer. Dat zijn lokale terminals in andere ruimtes/prototypecontexten, niet vijf extra hoofdcomputers in de huidige O-01 Operator Room. Hun installatie en maatvoering moeten per afzonderlijke ruimte worden onderzocht als de scope later wordt uitgebreid.

## 7. Voorlopig maatconcept, uitgelijnd op de bestaande compositie

Dit is een **dimensioned concept envelope**, geen maak-/bouwmaat en geen fysiek fit-oordeel. Het volgt de bestaande blockoutposities: centrale plank voor IBM en een grotere open bay op de rechter service-retour voor HP of WINBOT. Er wordt geen conversie naar 2D-units aangenomen.

### A. Centrale plank — IBM PC/AT 5170

- Statische computer-envelop: **540 mm B × 162 mm H × 439 mm D**. Dit is alleen de kast; het is geen plankmaat en bevat nul kabel-, lucht-, hand- of montageruimte.
- Ondersteuningsontwerp: computerpayload tot **19,5 kg** als bovengrens van de gepubliceerde 5170-varianten (latere Models 319/339); de vroege Model 99 is 19,01 kg en Model 68 16,80 kg. Het kandidaat-submodel is nog niet vastgesteld. Tel plank/cradle op en laat de constructieve factor door een constructeur bepalen.
- Houd de IBM-desktoporiëntatie op de bestaande centrale shelf-proxy. Verifieer echte voeten/contactpunten, kabeluitgang en servicetoegang voordat de plank wordt ontworpen. Geen wijziging van v27-plaatspunten.

### B. Rechter service-retour — HP Z800 of WINBOT

- De HP- en WINBOT-staten hebben elk een eigen proxy aan dezelfde rechter retour; ze blijven alternatieve occupants, niet twee gelijktijdig in dezelfde bay geplaatste machines.
- Statische envelop van de grootste kast: **685 mm B × 700 mm H × 648 mm D** (WINBOT). De HP Z800-envelop (203 × 444 × 525 mm B×H×D) valt geometrisch binnen die buitenprisma; beide getallen omvatten geen clearance.
- Dimensioneer het draagontwerp voor maximaal **29 kg** HP Z800-payload, plus tray/cradle, montage en constructieve factor. De WINBOT zelf is 22,46 kg. Bevestig voor beide modellen de echte contactpunten en montagerichting.
- Behandel de plek voorlopig als open, toegankelijk draagvlak/cradle; geen krappe vaste kast, deur, dakplaat of klem ontwerpen rond de WINBOT.
- De InWin-handleiding beschrijft openen/draaien en toegang tot de achterzijde, maar geeft geen numerieke open-/draai-sweep, ventilatieafstand, kabelafstand of servicepad. Tot die sweep op de echte ruimte/een betrouwbare CAD is gecontroleerd, blijft de totale benodigde bay **onbepaald**.
- Het huidige ontwerp gebruikt de grotere WINBOT-envelope als maatbasis voor deze rechter servicezone, maar verklaart niet dat de case daar met alle clearance in past. Geen geometrie/coördinaten in de scène gewijzigd.

### C. Eén primaire displayrail, gescheiden van de computersteunen

- Voorlopige statische kandidaat-envelope: **815,25 mm breed × 582,77 mm hoog × 350 mm diep**, met maximaal **10,37 kg** monitorpayload voordat arm/stand en constructieve factor zijn meegerekend. Dit combineert de grootste breedte/hoogte/diepte van verschillende kandidaten; de 350 mm is de kale IBM 5151-bodydiepte zonder onbekende standvoet. Het is een bovengrens voor de gepubliceerde kandidaatset, geen geselecteerd product.
- VESA 100 mm is een optie voor ZR22w, LP2475w en Dell-kandidaten; kies pas daarna een concrete arm/rail met voldoende draagvermogen en beweging. IBM 5151 vraagt zijn eigen standaardsteun of een passend ontworpen adapter; diens voetmaat ontbreekt.
- AW3423DW blijft kandidaat; AW3225QF blijft alleen optioneel Nexuz. Er is geen definitieve WINBOT-monitor- of montagemethode.

### D. Keyboard- en bedieningszone

- Voorlopige toetsentray: **550 × 300 mm ontwerpreservering**, geen fabrikantmaat of gemeten tray. Tegenover de IBM AT/370 84-key referentie `467×211 mm` geeft dat 83 mm totale breedtemarge (41,5 mm per zijde gecentreerd), 89 mm dieptemarge en een puur rechthoekig verschil van 66.463 mm². Dat resterende vlak is geen bewijs van bruikbare pols-/handruimte of kabel-/serviceruimte. HP-keyboard, exacte IBM-SKU, fysieke tray, polssteun, kabeluitgang en zittende reach moeten nog worden vastgesteld; zie ook `KEY-TRAY-REF` in de conditionele rekenregistratie.
- De gebruiker bevestigt drie fysieke vaste displays (life-support, route/trade-off en comms/receipt), elk een eigen apparaat naast de primaire monitor. Productmaten, modellen/SKU’s, massa, steun-/VESA-montage en exacte fysieke plaatsing zijn nog te kiezen. Geen afmetingen uit de relatieve 2D-zones converteren.
- De gebruiker bevestigt OP-03 als een eigen relay/monitor-bus: bron-envelop **650 × 360 × 220 mm** met twaalf poorten. Neem hem op als extra fysiek apparaat met een eigen bedienings-/kabeltoegankelijke steunzone; deze aparte unit is niet expliciet getekend in de v0.3-blockout. Meet zijn echte model/steunvlak en wijs een locatie toe na de site-opmeting; geen scènegeometrie toevoegen of verplaatsen op basis van alleen de prototype-envelop.

### E. Werkblad, operator en vaste console

De oude werkbladprimitief is 2.850 × 1.280 × 75 mm bij centrumhoogte 780 mm. Dit kan als **bronreferentie** dienen voor een toekomstige maatcontrole, niet als goedgekeurde maat van de huidige operatorruimte. De huidige blockout toont een U/¾-console zonder fysieke maat; de nominale v0.7.2-ruimte en het oude 10×10m-model zijn bovendien niet met elkaar verzoend. Daarom is nog geen geloofwaardige totaalplattegrond met mm-coördinaten af te geven.

## 8. Fysieke bezetting — door gebruiker bevestigd

| Scenario | Bewijs/beslissing | Gevolg voor het fysieke ontwerp |
|---|---|---|
| Eén upgradecomputer tegelijk | De blockout toont één complete computer per staat; het Drive-register zegt PC-02/PC-03 zijn alternatieven voor dezelfde hoofdcomputer. De gebruiker heeft bevestigd dat dit ook fysiek geldt. | Dit is de gekozen fysieke regel: alleen de actieve unit staat in O-01. Bij een upgrade verlaat de vorige machine de operatorruimte; die kan elders worden opgeslagen of verwijderd. De exacte bestemming is buiten deze fit-scope. Geen interne opslagbay reserveren. |
| Alle units samen aanwezig | Niet gekozen; de fysieke bezettingskeuze hierboven sluit dit uit. | Geen gelijktijdige support-/display-ruimte voor drie hoofdcomputers in O-01 ontwerpen. |
| Actieve unit plus gepensioneerde units in O-01-opslag | Niet gekozen. | Geen opslagzone, extra draagvlak of verpakkingsruimte in de operatorruimte dimensioneren. |

Daarmee is de machinebezetting opgelost als **alternatieve upgrade-staten, één fysieke hoofdcomputer tegelijk**. Alleen de exacte bestemming van vervangen units is ongespecificeerd en valt buiten O-01; de baymaat/clearance blijft open totdat de locatie wordt opgemeten.

## 9. Wat wel en niet is aangetoond

- De IBM-kast heeft een statische envelop van 540×162×439 mm op de centrale plank. De HP-envelop (203×444×525 mm) past geometrisch binnen de grootste kast-envelop van de rechter HP/WINBOT-zone (685×700×648 mm). Dit zijn minimum buitenenveloppen zonder enige serviceclearance.
- De kandidaat-monitorfamilie is fysiek breder/hoger dan de kleine systeemkasten; de monitor hoort op een aparte rail/steun en niet in de WINBOT-case-envelop.
- De nominale kamermaat op de v0.7.2-plaat en de oude 10×10m prototypekamer conflicteren; de nieuwe 720×540 blockout heeft geen schaalbrug. De oude werkbladmaat repareert die discrepantie niet.
- Er is geen gemeten bay, stand-/contactvoet van alle kandidaten, structurele draagkracht, kabel-/ventilatie-/serviceclearance, opening-/draai-envelop of volledige verwijderroute.
- **Conclusie: geen fysieke pass/fail en geen bouwrijpe baymaat.** Geen scènegeometrie is op basis van deze bronnen gewijzigd.

## 10. Site-meetblad voor de volgende ronde

Meet en noteer met datum, referentiepunten en foto/meetmethode; houd brutomaat en vrije netto opening apart.

1. **Kamer:** vrije breedte/lengte/hoogte bij afgewerkte vlakken; wand-/console-retour; vloer- en plafondobstakels; deurkozijnen; vaste installaties. Leg ook vast of de 5,2×6,0×2,94 m uit v0.7.2 overeenkomt met de echte O-01.
2. **Centrale computerplank:** vrije B×H×D; plankhoogte/dikte; materiaal en toelaatbare punt-/verdeelde last; bevestiging; achter-/zijkanttoegang.
3. **WINBOT-rechterbay:** echte opening en steunvlak; model-/revisie; footprint/contactpunten; openen-/draaien-sweep; handgreep- en achterbedieningsbereik; luchtinlaat/-uitlaat; kabels en buigradius.
4. **Monitoren:** definitieve modellen/stande; afzonderlijke voetafdruk van IBM-stand en gekozen HP-stand of concrete VESA-arm; bewegings-/verstel-envelope; kabeldoorvoer.
5. **Bediening/displays:** exact keyboard; de afzonderlijke OP-03 relaybus (echte modelmaat, draagvlak, poort-/kabeltoegang); drie losse vaste displays (elk model, maat, massa en voet-/VESA-montage); control rail, stoel, werkblad en zittende reach.
6. **Verwijderen/installeren:** werkelijke route van bay naar buiten, smalste netto doorgang, deurhoogte, bochten/draaipunten, draagpositie en werkruimte bij de handgreep. Doe daarna een fysieke doos-/mock-up- of CAD-swept-volumecheck.
7. **Schaalbrug:** bepaal pas na bovenstaande metingen welke fysieke hoek-/maatpunten corresponderen met de 720×540 blockout. Houd dit gescheiden van v27-compositie tot die toets slaagt.

## Bronnen en projectbestanden

**Fabrikant/archief**
- IBM PC/AT 5170 Announcement Letter 184-097: <https://retrocmp.de/ibm/5170/ibm-al_184-097_1984-08-14.txt>
- IBM PC/AT 5170 Announcement Letter 186-052 (Models 319/339): <https://sharktastica.co.uk/resources/docs/IBM_186-052_5170-319-339_86.pdf>
- IBM AT/370 brochure (84-key Enhanced Keyboard): <http://www.typewritten.org/Articles/IBM/g520-5087-1.pdf>
- IBM 5151 Monochrome Display Hardware Reference: <https://minuszerodegrees.net/oa/OA%20-%20IBM%20Monochrome%20Display%20(5151).pdf>
- HP Z800 QuickSpecs: <https://support.hp.com/emea_middle_east-en/document/c01709726>
- HP ZR22w technical specification / user guide: <https://support.hp.com/gb-en/product/hp-zr22w-21.5-inch-s-ips-lcd-monitor/4101127/document/c02000657> · <https://h10032.www1.hp.com/ctg/Manual/c02049456.pdf>
- HP LP2475w QuickSpecs: <https://www.hp.com/canada/products/landing/workstations/downloads/LP2475w_QS_CDN.pdf>
- InWin WINBOT product page and manual: <https://www.in-win.com/en/gaming-chassis/winbot> · <https://www.in-win.com/media/gaming-chassis/winbot/20180108090813_50749.pdf>
- Dell AW3423DW: <https://www.dell.com/en-uk/shop/alienware-34-curved-qd-oled-gaming-monitor-aw3423dw/apd/210-bdsz/>
- Dell AW3225QF: <https://www.dell.com/en-gb/shop/monitors/apd/alienware-32-4k-qd-oled-gaming-monitor-aw3225qf/aw3225qf_monitor/>

**Project-/Drive-bronnen, gelezen maar geen site-opmeting**
- `BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_3.measurefirst.json` / `.md` — huidige vier relatieve scene-staten.
- `plattegrond-v0.7.2.png` — nominale bronmaten voor O-01 en deurparameters; geen aparte maat-tekening. De 5 m-schaalbalk en O-01 X/Z-rastercontour zijn digitaal nagemeten; de uitkomst is nominale tekeningconsistentie, geen fysieke site-meting.
- `BEACON9_OPERATOR_ROOM_SOURCE_PLAN_RASTER_MEASUREMENTS_V0_1.csv` — reproduceerbare pixel-/schaalbalkmeting van de nominale planplaat; waarden blijven bronklasse S en expliciet geen site-metingen.
- `plattegrond-voorstel-logistiek.png` — concept, geen maatvoering/nieuwe goedkeuring.
- Drive `BEACON9_APPARATEN_EN_BOUWPLAN_3D_v0.1.xlsx` ([bestand](https://docs.google.com/spreadsheets/d/1IPD4VN_8iP7W2OGTM8Y9OhcWpV9OAaJZ/edit)), `BEACON9_APPARATENREGISTER_3D_v0.1.csv` ([bestand](https://drive.google.com/file/d/1bCRxYtrHZ3UA0AhAfl4g-oFguztN80mk/view)) en `BEACON9_APPARATENLIJST_EN_BOUWPLAN_3D_v0.1.md` ([bestand](https://docs.google.com/document/d/1OV0TS0c5YYs6N5K204vV5tYIiJahSjVL/edit)) — bevestigd onderscheid tussen productiematen, prototypeprimitieven en alternatieve computerstaten.
- Drive `BEACON9_ONTWERP_VASTGELEGD.md` ([bestand](https://docs.google.com/document/d/1REa5zArY_P2t-22VWnvXPjyQaeVC1PQm/edit)) — bevestigt hardwarefamilies en dat de gekozen upgradefamilies geen fysieke gelijktijdige installatie specificeren.
- `.cache/beacon9-closeup-work/restored/beacon9-project-control/game/scripts/game.gd` en `workplace.gd` — oudere prototypegeometrie; geen geïnstalleerde meetstaat.
- Voor WINBOT-only fabrikantspecs en audit trail: `BEACON9_OPERATOR_ROOM_WINBOT_FIT_AUDIT_V0_1.md` en `BEACON9_OPERATOR_ROOM_ART_BULK_MANIFEST_V0_1.json`.
- `BEACON9_OPERATOR_ROOM_HARDWARE_INVENTORY_V0_1.csv` — bron-/prototype-/relatieve-/site-meetklassen per relevante O-01-instantie, inclusief de bevestigde OP-03, geen extra OP-08-tafel, en drie losse vaste displays.
- `BEACON9_OPERATOR_ROOM_SITE_MEASUREMENT_SHEET_V0_1.md` — meetblad voor netto kamer-/baymaten, draagvlakken, bediening/service en transportroute; de velden voor fysieke metingen zijn bewust TBD en bieden geen fitgoedkeuring.
- Drive `WERKRUIMTE_INVENTARIS_U1_v0.1.csv` ([bestand](https://drive.google.com/file/d/1dL99TR9tsXfbBwUXfO6mEJZrJQhB2j4Y/view)) — bestand-/herkomstindex (geen meetstaat), uitgelezen zonder extractietruncatie. De index vermeldt `workplace.gd` als 18.487 bytes / SHA-256 `faea69bfcbd05082a0337883e65bc0b7a7f63f8d3f99dbc62b6e0da59d28b3d2` en `game.gd` als 57.977 bytes / SHA-256 `a363452171e4b2edb3874ff2f4dbd46853aec6b16febf14852a6fc295778546f`; beide metadata-paren zijn lokaal byte-voor-byte bevestigd. Dit bevestigt de prototypebronbestanden, niet de fysieke kamer- of installatiematen.
- `BEACON9_OPERATOR_ROOM_BULK_AUDIT_V0_1.md` — consistentie- en bron/maat-audit; onderscheidt gevalideerde bronprimitieven, fabrikant-/archiefreferenties en onbewezen installatiematen.
- `BEACON9_OPERATOR_ROOM_SITE_MEASUREMENT_CAPTURE_V0_1.csv` — lege meetregistratie met stabiele IDs, units, meetmethode, referentiepunten en foto-/schetsvelden; geen waarden vooraf als site-meting ingevuld.
- `BEACON9_OPERATOR_ROOM_EQUIPMENT_SELECTION_MATRIX_V0_1.csv` — kandidaat-/selectiematrix voor computers, primaire monitoren, de drie vaste schermen, OP-03 en control rail; geen niet-bevestigde modelkeuze.
- `BEACON9_OPERATOR_ROOM_CONDITIONAL_FIT_CALCULATION_V0_1.csv` — alleen kale product-/bron-envelope en berekeningsinputs; alle fysieke resultaten blijven `NOT_EVALUABLE` tot netto bay-, steun-, service- en routegegevens zijn gemeten.
-, service- en routegegevens zijn gemeten.
