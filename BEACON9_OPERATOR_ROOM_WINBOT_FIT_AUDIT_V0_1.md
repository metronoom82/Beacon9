# BEACON 9 — WINBOT fysieke pasvormaudit v0.1

**Peildatum: 2026-12-19. Status: OPEN — fabrikantmaten gevonden, maar fysieke bay-fit niet aantoonbaar.** De huidige v27-afbeeldingsplaatsing blijft scene-relatief. Geen scenegeometrie of coördinaten aangepast.

## 1. Geverifieerde productmaten

InWin publiceert voor de WINBOT-behuizing **700 × 685 × 648 mm (H × B × D)** en een nettogewicht van **22,46 kg**. De gepubliceerde verpakkingsmaat is **920 × 720 × 720 mm (H × B × D)**. Dit zijn fabrikantmaten; er is geen afzonderlijke maat voor een externe stand, plankbeugel of montageplaat opgegeven. De gekozen projectmontage en het exacte contactvlak/voetenprofiel zijn dus nog niet vastgesteld.

De WINBOT is alleen de pc-behuizing; de monitor is een afzonderlijk onderdeel. Het definitieve scherm blijft open. Twee **kandidaten ter vergelijking, geen modelkeuze**:

| Monitor-kandidaat | Met fabrieksstand (B × D × H) | Standvoet (B × D) | Monitorgewicht met stand | Status |
|---|---:|---:|---:|---|
| Alienware AW3423DW | 815,25 × 305,71 × 415,57–525,57 mm | 430,72 × 305,71 mm | 10,37 kg | Voorlopige normale monitor-kandidaat; definitieve keuze/montage open. |
| Alienware AW3225QF | 715,56 × 305,72 × 472,77–582,77 mm | 430,72 × 305,72 mm | 9,35 kg | Optionele Nexuz-kandidaat; front- en ¾-art blijven alleen ter inspectie behouden. |

Met de case zouden dit respectievelijk circa **32,83 kg** (AW3423DW-set) en **31,81 kg** (AW3225QF-set) aan nominale hardware zijn, vóór kabels/montage en alleen als beide op dezelfde drager rusten. De Dell-maten zijn voor de fabrieksstand; een VESA-arm of eigen consolebeugel vraagt een afzonderlijke, nog niet gekozen maat-/montagecontrole.

## 2. Vergelijking met wat in het project staat

| Onderdeel | Gegeven | Bron/status |
|---|---|---|
| WINBOT-modelenvelop | 700 × 685 × 648 mm H×B×D; 22,46 kg | Officiële InWin-productspecificatie. Niet afgeleid uit AI-art. |
| Verzonden productdoos | 920 × 720 × 720 mm H×B×D | Officiële InWin-specificatie. Dit is verpakkingsmaat, geen maat van de geïnstalleerde behuizing of gegarandeerde verwijderroute. |
| Voorgesteld WINBOT-servicebay | 720 × 540 **relatieve, ongemeten** 2D-units; polygon x=564–656, y=238–358 | `BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_3.measurefirst.json`, `MCR-WINBOT`. Geen conversie naar mm/m vastgelegd. De zichtbare maat 92 × 120 blokout-units kan dus niet eerlijk als een fysieke opening worden vergeleken met 685 × 648 mm. |
| Bestaand 3D-prototypebureau | Blad 2,85 × 1,28 m, dikte 0,075 m; centrumhoogte 0,78 m | `game/scripts/workplace.gd`, functie `operator()` in de herstelde prototypebron. Dit is een oude prototype-primitief, geen opmeting of goedgekeurde maat van de nieuwe 2D-kamer. |
| WINBOT-kandidaatbeeld | PNG 1024 × 1024; alpha-bounds 613 × 704 px vanaf (206,185) | `BEACON9_OPERATOR_ROOM_ART_BULK_MANIFEST_V0_1.json`. Afbeeldingspixels zijn geen productmaten. |
| Huidige v27-compositie | Bij QA op viewport 1440 px: zichtbare kandidaat 208 × 238,84 px; alpha-center x=84,74% van stage, basis y=75,268% | Bestaande v27-browser-QA/manifest. Centreert relatief op de blockout-bay (x=84,72%) en raakt de getekende bureaulip. Dit is alleen scene-uitlijning. |

### Aanvullende broncontrole: kamer en volledige apparatuurinventaris

- De projectplaat `plattegrond-v0.7.2.png` vermeldt voor O-01 Operator een nominale vloermaat **5,2 × 6,0 m** en hoogte **2,94 m**. De plaat zegt expliciet dat dit maten uit de huidige bron zijn, geen aparte goedgekeurde maat-tekening; netto vrije maat en inrichting zijn dus niet vastgesteld.
- De herstelde oudere `game.gd` bouwt O-01 als `Vector2(10,10)` met bronwanden van circa 3,2 m hoog. Dat is een andere prototypegeometrie, geen fysieke opmeting en niet gekalibreerd met de v0.7.2-plaat of 720×540-relatieve blockout.
- De v0.7.2-plaat vermeldt daarnaast nominale werkmoduledeuren van 1,50 m en drukdeuren dock/EVA van 1,60 m breed, met bronparameter 2,15 m hoogte. Netto opening, kozijn, route, bochten en verwijderruimte zijn niet vastgelegd; dit is geen transport-goedkeuring.
- De geraadpleegde Drive-apparatenlijst/-register bevestigt de projectreeks als één hoofdcomputer met HP- en WINBOT-upgrades, maar room-/apparaatmaten daarin zijn prototype- of bronmaten, geen gemeten installatie. De gebruiker heeft nu expliciet vastgelegd dat OP-03 een eigen fysiek relay/monitor-bus-device is (de prototypebron noemt 650×360×220 mm en 12 poorten); die bronmaat is geen bevestigde actuele SKU-/montagemaat. De oude OP-08 radio/traffic-tafel wordt niet als tweede O-01-werkplek opgenomen, omdat de huidige comms/control-opzet die functie dekt. Life-support-, route/trade-off- en comms/receipt-zones zijn drie afzonderlijke fysieke schermen naast de primaire monitor; hun model/SKU, maten, massa, montage en exacte fysieke plaatsing blijven open.
- De gebruiker heeft bevestigd dat O-01 één actieve hoofdcomputer tegelijk bevat; bij een upgrade verlaat de vervangen unit de operatorruimte. Een eventuele opslagbestemming elders is niet gespecificeerd.
- Drive `WERKRUIMTE_INVENTARIS_U1_v0.1.csv` ([bestand](https://drive.google.com/file/d/1dL99TR9tsXfbBwUXfO6mEJZrJQhB2j4Y/view)) is een bestand-/herkomstindex met paden, bytes, SHA-256 en Drive-bron-ID’s, geen fysieke meetstaat. De index geeft voor de herstelde `workplace.gd` 18.487 bytes / SHA-256 `faea69bfcbd05082a0337883e65bc0b7a7f63f8d3f99dbc62b6e0da59d28b3d2` en `game.gd` 57.977 bytes / SHA-256 `a363452171e4b2edb3874ff2f4dbd46853aec6b16febf14852a6fc295778546f`; beide waarden zijn byte-for-byte gelijk aan de lokale herstelde kopieën. Dit bevestigt hun herkomst als prototypebron, niet als site-opmeting.
- Het volledige computer-, monitor-, toetsenbord- en operatorapparatuurregister plus het voorlopige **computerzone**-maatconcept staat in `BEACON9_OPERATOR_ROOM_ALL_HARDWARE_FIT_PLAN_V0_1.md`; de aparte OP-03- en drieweg-displaybesluiten staan in het hardware-inventaris-CSV. De vervolgaudit, machineleesbare meetcapture, selectiematrix en conditionele (niet-goedkeurende) fitberekening worden daar ook vermeld.

### Beperkte statische sanity-check (geen bay-goedkeuring)

Als de WINBOT **alleen als rechthoekige buitenenvelop** op het oude prototype-bureaublad zou staan, is de footprint 685 × 648 mm tegenover 2.850 × 1.280 mm bladmaat. Dat laat rekenkundig 2.165 mm over in de breedte en 632 mm in de diepte. Dit laat uitsluitend zien dat de behuizing niet groter is dan dat brede prototypeblad. Het bewijst **niet** dat de voorgestelde servicebay past: andere consoleonderdelen, een monitor, voeten-/contactvlak, bevestiging, vrije luchtstroom, bedieningsruimte, draagvermogen en de werkelijke ruimte-indeling zijn niet meegenomen.

## 3. Service, openen en uitnemen

De officiële InWin-pagina en handleiding beschrijven een behuizing die links/rechts kan draaien en open-/dichtgaat; de handleiding toont ook een handgreep en bedieningen aan de achterkant. InWin geeft in de geraadpleegde specificatie/handleiding **geen numerieke vrije ruimte voor de draai-/openbeweging, geen projectbeugel/standmaat en geen servicebay- of verwijderpadmaat**.

De handleiding waarschuwt bovendien de voeding/onderdelen uit de behuizing te halen vóór transport/verplaatsing, en noemt het hanteren via de handgreep (van onderen) met handschoenen. Dit maakt een statische collision-box onvoldoende voor een volledige service-/verwijdercheck. De benodigde vrije bewegingsenvelop, achterbedieningsruimte, kabelbochten en route tot buiten de console moeten nog worden ingemeten of uit betrouwbare CAD/handleidingstekeningen worden afgeleid.

## 4. Conclusie en beslissing

- **Geverifieerd:** InWin-modelenvelop en nettogewicht; de monitor-kandidaten hebben ook officiële fabrieksstandmaten.
- **Niet verifieerbaar:** de bruikbare fysieke WINBOT-bay, consoleopening, montage-/draagvlak en draagvermogen; de ruimte rond het openen/draaien; de vrije kabel-/ventilatieruimte; de uitneemroute; de daadwerkelijke koppeling tussen 2D- en 3D-schaal.
- **Uitkomst:** geen geldige fysieke pass/fail. De fabrikantmaat kan nog niet met de voorgestelde baymaat worden vergeleken, omdat de bay alleen relatieve 2D-units heeft. De oude 3D-bureaumaat is geen vervangende meting.
- **Actie:** geen schaling, montage of plaatsing aangepast. Behoud de geaccepteerde v27-relatieve uitlijning, hoofdscène-frontweergaven, alternatieve inspector-aanzichten, HP/IBM-plaatsing en beide AW3225QF-inspectiekandidaten.

## 5. Benodigd voor een echte fitcheck

1. Werkelijke WINBOT-installatie: exacte kleur/revisie, gemeten of fabrikant-CAD-buitenmaat inclusief voeten/basis, contactvlakken en eventuele beugel/plank; bevestig ook het draagvermogen.
2. Bruikbare baymaat **B × H × D** aan de smalste punten, plus consoleopening, front-/achtertoegang, aangrenzende obstakels, ventilatie- en kabelruimte.
3. De vrije bewegingsenvelop voor openen/draaien en een bemeten verwijder-/transportpad (inclusief doorgang, bochten en handgreep-toegang).
4. Definitieve monitor of expliciete kandidaatselectie en de daadwerkelijke fabrieksstand/VESA-montage; daarna de gezamenlijke plaatsing van case, scherm en stand controleren.
5. Goedgekeurde schaaltransformatie/maatketen tussen fysieke 3D-werkplek en 720 × 540 2D-blockout.

## Bronnen

- InWin, WINBOT productspecificaties: <https://www.in-win.com/en/gaming-chassis/winbot>
- InWin, WINBOT gebruikershandleiding (PDF): <https://www.in-win.com/media/gaming-chassis/winbot/20180108090813_50749.pdf>
- InWin, productaankondiging — bediening kan de behuizing draaien en openen/sluiten: <https://www.in-win.com/en/news/Hi-WINBOT-In-Win%E2%80%99s-Seventh-Signature-PC-Chassis-is-Now-Available>
- Dell, AW3423DW-productmaten: <https://www.dell.com/en-uk/shop/alienware-34-curved-qd-oled-gaming-monitor-aw3423dw/apd/210-bdsz/>
- Dell, AW3225QF-productmaten: <https://www.dell.com/en-gb/shop/monitors/apd/alienware-32-4k-qd-oled-gaming-monitor-aw3225qf/aw3225qf_monitor/>
- Lokale relatieve blockout en scènecompositie: `BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_3.measurefirst.json`, `BEACON9_OPERATOR_ROOM_ART_BULK_MANIFEST_V0_1.json`.
