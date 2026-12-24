# BEACON 9 — O-01 bulk-consistentie- en bron/maataudit v0.1

**Auditdatum: 2026-12-19. Peildatum hoofd-fitplan: 2026-12-21 (op verzoek).** Scope: documenten en bronclaims voor de O-01-hoofdcomputerreeks en vaste operatorapparatuur. Dit is geen site-opmeting en geen goedkeuring van fysieke fit. De huidige relatieve scène is byte-identiek gebleven.

## Resultaat in het kort

- De gebruikersbesluiten zijn consistent in het fitplan, manifest, operatorinventaris en site-meetblad: één actieve hoofdcomputer; OP-03 is een zelfstandig fysiek apparaat; OP-08 levert geen tweede huidige radio-/traffic-tafel op; er zijn drie losse vaste functionele displays naast één primaire computer-monitor.
- De 3D-art-/promptteksten bevatten een oude algemene waarschuwing tegen “extra screens”. Die formulering is verduidelijkt naar **geen niet-toegewezen schermen buiten de bevestigde set van één primaire monitor plus drie vaste displays**. P09–P11 zijn kandidaten voor de vaste schermbehuizingen; P06 is de bestaande control rail, niet OP-03.
- De lokale oude apparatuurlijst/register blijven historische bronnen. Hun OP-03- en OP-08-rijen zijn niet gewist of herschreven; de gebruikersbesluiten zijn als actuele O-01-scopebesluiten erboven vastgelegd.
- De Drive-inventaris `WERKRUIMTE_INVENTARIS_U1_v0.1.csv` is een bestand-/herkomstindex, geen meetstaat. De eerder uitgelezen index gaf 17.951 bytes en geen truncatie. De lokale herstelde `workplace.gd` en `game.gd` komen qua byteaantal en SHA-256 overeen met de index. Dit bevestigt de prototypebestanden, niet de fysieke installatie.
- De maatclaims zijn naar bronklasse, assen en meetstatus gecontroleerd. De fabrikant-/archiefmaten blijven **P**, ontwerp-/codeprimitieven **S**, de blockout **R**; er is nog geen **M**-maat. De fysieke pass/fail blijft daarom **NOT EVALUABLE**.
- De nominale plattegrond is digitaal nagemeten aan de ingebedde 5 m-schaalbalk: 217,5 px per 5 m = **43,5 px/m**. De O-01-contour levert als ruwe rasterrekenuitkomst **5,195 m horizontaal (X) × 6,000 m verticaal (Z)**, dus op tekeningniveau ongeveer **5,2 × 6,0 m**. De raster/strookprecisie rechtvaardigt geen millimeternauwkeurigheid. Dit is een meting van de nominale projectplaat (S), geen as-built/site-M.

## 1. Consistentie-audit

| Onderwerp | Actuele beslissing / consistente status | Oud materiaal dat behouden blijft | Gevolg |
|---|---|---|---|
| Hoofdcomputer | Eén actieve computer tegelijk; vervangen unit verlaat O-01. IBM, HP en WINBOT zijn alternatieve toestanden, geen simultane bays. | Oude ontwerp-/registerbeschrijvingen van upgradefamilies. | Geen interne opslagbay of gecombineerde drie-computerset dimensioneren. |
| OP-03 relay/monitor-bus | Zelfstandig fysiek apparaat, naast control rail en comms/receipt-display; 12 poorten. | `650×360×220 mm` is de oude `workplace.gd`/register-primitief, niet een gekozen SKU of gemeten installatiemaat. Niet apart weergegeven in de v0.3-blockout of huidige art-batch. | Eigen device-/support-/poorttoegangsrij in inventaris en selectiematrix; model, massa, mount en plaatsing open. Geen scène-object uit de bronmaat afleiden. |
| OP-08 radio/traffic | Huidige comms/control-opzet dekt de functie; geen extra tafel of tweede O-01-werkplek. | Oude tafelprimitief `1500×1150×80 mm` en antenne-interface blijven historische context. | Geen extra werkblad/bay toevoegen. Veranderde toekomstige scope moet expliciet worden bevestigd. |
| Displays | Drie afzonderlijke fysieke schermen: life-support, route/trade-off en comms/receipt; plus één primaire monitor per computerstaat. Dus vier displays in de betreffende fysieke opstelling. | De drie zonegroottes zijn relatieve blockout-units, geen paneel- of montagematen. Art-bezels zijn kandidaten, geen geselecteerde producten. | SKU, buitenmaat, massa, mount en exacte fysieke positie/hoogte blijven open. Geen relatieve units naar mm converteren. |
| Control rail | Bestaande selector/adjuster/connect/disconnect-opzet blijft een afzonderlijk controlsysteem. | `292×26` is R, geen productmaat. | Niet samenvoegen met OP-03; fysiek railmodel en reach nog meten. |
| Kunst-/prompttaal | “Geen extra schermen” is vervangen door “geen ongemapte extra schermen buiten de bevestigde 1+3-set”. De UI-facelijst wordt niet als vijfde display geteld. | Bestaande P01–P24-prompt- en assetledger blijft intact. | Geen art-generatie, beeldbestand, scene-element of prompt-count gewijzigd. |
| Datums in metadata | Fitplan-peildatum staat op de door de gebruiker gewenste `2026-12-21`; `manifest.preparedAt=2026-12-19` blijft de oorspronkelijke artworkvoorbereidingsdatum. | WINBOT-auditheader blijft `2026-12-19` als audit-/bronreviewdatum. | Verschillende datavelden hebben verschillende betekenis; geen datum ervan bewijst een locatie-opmeting. |

## 2. Bron- en maatclaims

Externe productpagina’s/manuallinks hieronder waren al in het fitplan vastgelegd. In deze batch zijn die externe pagina’s **niet opnieuw gedownload**; de audit controleert de bestaande bronverwijzingen, datarepresentatie en beschikbare lokale bronbestanden. Waar een fabrikant-/archiefwaarde of SKU niet onafhankelijk in de lokale bronkopie kon worden herhaald, blijft dat expliciet open.

| Item / claim | Bronklasse en bronverwijzing | Controle / resterende caveat |
|---|---|---|
| IBM PC/AT 5170: `540×162×439 mm B×H×D`; massa verschilt per Model 68/99/319/339 | P — historische aankondigingsbrieven 184-097 en 186-052; links staan in het hoofd-fitplan. | De bronfamilie is bevestigd, maar de actuele 5170-subconfiguratie niet. Voor draagontwerp is `19,5 kg` de genoemde hoge kale-computermassa, geen plank-/cradlerating. |
| HP Z800: `203×444×525 mm B×H×D`; `19,5/21/29 kg` minimum/typisch/max | P — HP Support / QuickSpecs. | Configuratie bepaalt massa; `29 kg` is een voorlopige payloadreferentie, geen gemeten unit of draagvermogen. De inventaris vermeldt nu bij elk massagetal expliciet kg. |
| InWin WINBOT: `685×700×648 mm B×H×D`; `22,46 kg`; doos `720×920×720 mm W×H×D` | P — InWin-productspecificatie en handleiding. | De doos is geen geïnstalleerde kastmaat. Voeten/contactpunten, projectcradle, opening-/draaisweep, service-/ventilatieclearance en route ontbreken. De inventarisclassificatie is fabrikantbron; geen gebruikersmaat. |
| IBM 5151 primaire-monitorreferentie: `380×280×350 mm` behuizing; `7,9 kg` | P — archiefkopie van IBM 5151 Hardware Reference, link in fitplan. | De exacte body-envelope is niet in een lokale bronkopie herhaald en de standvoet ontbreekt. Het herstelde Blender-model zegt zelf dat het geen exacte CAD-/engineeringreconstructie is. Behandel dit als kandidaat-/archiefreferentie; meet het gekozen scherm en de stand vóór support- of fitontwerp. |
| HP ZR22w: `507,4×366,2–456,2×229,6 mm` met basis; `7,0 kg` handleiding versus `7,24 kg` HP-vermelding | P — HP handleiding/supportpagina. | Beide massa’s zijn behouden; `7,24 kg` is alleen een conservatievere kandidaat-bovengrens voor een vroege steunvergelijking. Geen SKU/voet/arm gekozen. Inventaris heeft de eenheid kg expliciet gemaakt. |
| HP LP2475w: `556,4×421,6–521,6×253 mm` met stand; `9,1 kg` QuickSpecs versus `9,3 kg` manual max | P — HP QuickSpecs/handleiding. | Beide waarden blijven staan; gebruik zo nodig de hogere kandidaatwaarde uitsluitend als voorlopige payloadreferentie. Geen selectiebesluit of fysieke mount. |
| Dell AW3423DW / AW3225QF | P — Dell-specificaties; fabrieksstandmaten en standmassa zijn afzonderlijk in het fitplan en selectiematrix vastgelegd. | Maten gelden voor de genoemde fabrieksstand; een VESA-arm vereist eigen maat, massa en sweep. AW3225QF blijft alleen optionele Nexuz-staat. |
| IBM AT/370 Enhanced 84-key: circa `467×38×211 mm`; `2,72 kg` | P/archiefreferentie — IBM AT/370 Facts Folder. | Referentiemodel, niet geverifieerd als exact 5170-keyboard-SKU. HP-keyboard nog onbekend. |
| OP-03: `650×360×220 mm`, 12 poorten, twee rijen van zes | S — lokale `workplace.gd` en herstelregister; Drive-inventaris-CSV noemt dezelfde bronfamilie. | Code gebruikt `0,65×0,36×0,22 m`; register vermeldt `0,65×0,36×0,22 m`; de 2×6-loop volgt uit de bron. De gehashte lokale kopie is identiek aan de geïnventariseerde bron. Dit blijft een prototypeprimitief, geen product-/site-maat. |
| OP-08-tafel: `1500×1150×80 mm` | S — lokale `workplace.gd` (`1,5×0,08×1,15 m`) en herstelregister. | Omgezet naar B×D×dikte; alleen oude prototypegeometrie. Niet reserveren als huidige extra tafel. |
| Oud hoofdwerkblad: `2850×1280×75 mm`, centrumhoogte `780 mm` | S — lokale `workplace.gd`-operatorfunctie. | De U-console uit de v0.3-blockout is hiermee niet bemaat; geen actuele meubel- of locatie-opmeting. |
| O-01 / deuren: label `5,2×6,0×2,94 m`; werkmodule `1,50 m`; dock/EVA `1,60 m`; deurhoogteparameter `2,15 m` | S — `plattegrond-v0.7.2.png`, niet een goedgekeurde maatstaat. De PNG-rastering is met de ingebedde schaalbalk geijkt; zie `BEACON9_OPERATOR_ROOM_SOURCE_PLAN_RASTER_MEASUREMENTS_V0_1.csv`. | Ruwe rastercontour: X `226 px / 43,5 px·m⁻¹ = 5,195 m` (afgerond tekeningniveau ≈`5,2 m`); Z `261 px / 43,5 = 6,000 m` (≈`6,0 m`). Dit controleert de nominale labelvolgorde X×Z, niet mm-nauwkeurig. De hoogte `2,94 m` staat alleen als tekstlabel in het bovenaanzicht. Netto binnenmaten/openingen, kozijnen, drempels, route en bochten ontbreken. Oude `game.gd`-kamer `10×10 m` met circa `3,2 m` wanden is niet verzoend; geen fysieke schaalbrug. |
| Blockout | R — vier canvassen van `720×540` relatieve units. | De manifesthash van `BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_3.measurefirst.json` blijft gelijk aan het bestand. | Geen mm-transform, metrische fit of scèneaanpassing. |

### Bron-/maatcorrecties aangebracht

- HP-, WINBOT- en HP-monitor-massa’s in de hardware-inventaris hebben nu expliciete `kg`-eenheden; de twee HP-monitorbronafwijkingen worden zichtbaar naast elkaar gehouden.
- De WINBOT-bronclassificatie is verduidelijkt naar fabrikantpagina/-handleiding; geen herkomst wordt als “door gebruiker geleverd” gepresenteerd.
- De huidige 5151-referentie blijft staan maar is als archief-/kandidaatbron gemarkeerd; de lokale visuele reconstructie wordt niet gebruikt om die maat te bewijzen.
- De historische registerregels blijven intact en worden niet als actuele fysieke metingen behandeld.

## 3. Meetpakket en selectie

- `BEACON9_OPERATOR_ROOM_SITE_MEASUREMENT_SHEET_V0_1.md` blijft de leesbare veldinstructie.
- `BEACON9_OPERATOR_ROOM_SITE_MEASUREMENT_CAPTURE_V0_1.csv` heeft 47 stabiele meet-ID’s voor netto kamer-/deur-/route-, draagvlak-, service-, OP-03-, display-, toetsenbord-, control- en schaalbruggegevens. Alle meetwaardecellen zijn leeg; geselecteerde apparaten en metingen zijn expliciet `NOT_SELECTED`, `NOT_MEASURED`, `NOT_ESTABLISHED` of `NEEDS_STRUCTURAL_EVIDENCE`.
- `BEACON9_OPERATOR_ROOM_EQUIPMENT_SELECTION_MATRIX_V0_1.csv` heeft 18 selectierijen. Hij onderscheidt drie computerstaten, één primaire monitor per staat, de drie afzonderlijke vaste schermen, OP-03, de control rail, historische OP-08 en onbesliste stoel-/lamp-proxies. Geen model is stilzwijgend gekozen.
- `BEACON9_OPERATOR_ROOM_SOURCE_PLAN_RASTER_MEASUREMENTS_V0_1.csv` bevat 7 bronplaatmetingen op basis van de `1875×1545 px` PNG-pixelcoördinaten en de getekende 5 m-schaalbalk. Klasse blijft **S**; elke rij is expliciet géén site-opmeting. De O-01-vloercontour komt als ruwe rasteruitkomst uit op `5,195×6,000 m` (op tekeningniveau circa `5,2×6,0 m`) en `31,172 m²`; de genoemde `2,94 m` hoogte is tekst, geen rastermaat.

## 4. Voorwaardelijke fitberekening — geen pass/fail

`BEACON9_OPERATOR_ROOM_CONDITIONAL_FIT_CALCULATION_V0_1.csv` heeft nu 18 rijen; **alle 18 fysieke uitkomsten zijn `NOT_EVALUABLE`**. De tabel registreert product-/bron-enveloppen, aanvullende statische rekenvergelijkingen en de benodigde fitformules, maar vult geen clearance of gemeten bay in.

Toegepaste relatie (alle clearance-termen zijn nog onbekend):

- `bruikbare baybreedte ≥ apparaatbreedte + zijdelingse/connectorclearance`;
- `bruikbare bayhoogte ≥ apparaathoogte + steun-/cradlehoogte + boven-/onderclearance`;
- `bruikbare baydiepte ≥ apparaatdiepte + connector-/lucht-/serviceclearance`;
- `toelaatbare steunlast ≥ gekozen apparaat + stand/cradle/montage`, met constructieve factor door bevoegde beoordeling;
- voor transport: elke netto opening en elke bocht moet de gekozen oriëntatie én veilige handling/swept volume doorlaten.

De uitgevoerde statische rekenvoorbeelden zijn nadrukkelijk **geen ruimtelijke goedkeuring**:

- HP Z800-kast minus WINBOT-kast-envelope: `482 mm` smaller, `256 mm` lager en `123 mm` minder diep. Dit is alleen een model-tot-model prismavergelijking, geen beschikbare vrije ruimte in de bay.
- WINBOT-doos `720×920×720 mm` tegenover nominale deurparameters `1500×2150 mm` zou in dezelfde oriëntatie ruwe bronverschillen van `780 mm` breedte en `1230 mm` hoogte geven. Dit zijn geen netto openingen, bocht-/draagruimte of een goedgekeurde verwijderroute.
- De eerdere gecombineerde monitor-envelop `815,25×582,77×350 mm` haalt breedte, hoogte en diepte uit verschillende kandidaten; er bestaat geen bewijs dat dit één gekozen model/standcombinatie is.
- De 550×300 mm tray-reservering tegenover de IBM AT/370 84-key referentie `467×211 mm` levert alleen rechthoekrekenmarges van 83 mm totale breedte (41,5 mm per zijde gecentreerd) en 89 mm diepte. Dit bevestigt geen pols-/handruimte, exacte keyboard-SKU, fysieke tray of reach.
- De rekenregisterrij `HP-WINBOT-PRISM` bevat nu ook case-omtrekgebieden (IBM 0,237060 m²; HP 0,106575 m²; WINBOT 0,443880 m²). Dit zijn B×D-enveloprechthoeken, nadrukkelijk geen voeten/contactvlak of beschikbare bayvloer.

Fysieke fit kan pas na gekozen SKUs, daadwerkelijke netto maatvoering, ondersteuning/draagbewijs, servicebeweging, kabel/luchtclearance, verwijderroute en gecontroleerde schaalbrug worden herberekend. De nominale kamer-/deurbronnen en relatieve units worden niet als vervangende meetwaarden gebruikt.

## Validatie

- Manifest parseert als geldige JSON; selectiebesluiten en open fitstatus zijn gecontroleerd.
- Hardware-inventaris, meetregistratie, selectiematrix, fitberekening en de nieuwe bron-rastermeting parseerden als CSV zonder dubbele IDs; de 47 site-meetwaarden blijven leeg, alle 18 fysieke fituitkomsten zijn `NOT_EVALUABLE` en alle 7 rasterregels blijven bronklasse S.
- De PNG-bronhash in de rastermeting is gecontroleerd; 217,5 px / 5 m = 43,5 px/m en de O-01-contourberekening reproduceert de nominale X×Z-labels binnen rasterprecisie.
- Lokale bronhash-/bytecontroles voor prototype `workplace.gd` en `game.gd` kwamen overeen met de Drive-bestandsindex die eerder volledig is uitgelezen.
- `git diff --check` slaagt; de relatieve v0.3-blockout heeft geen diff en behoudt de manifestbronhash.
- Geen scènegeometrie, schaal of productkeuze is gewijzigd; er is geen fysieke pass/fail afgegeven.
