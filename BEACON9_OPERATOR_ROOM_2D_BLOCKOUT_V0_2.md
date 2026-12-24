# BEACON 9 — Operator / Main Control Room
## 2D blockoutvoorstel v0.2 — concept-aligned vóór art

**Status:** kwalitatief op de gekozen IBM-startcompositie uitgelijnd voorstel, afgeleid van v0.1; nog niet gemeten of goedgekeurd. Dit is een 2D-ruimtelijke blockout en object-/mappingplan; geen geschilderde art, geen 3D-model en geen game-integratie. De 720×540-posities zijn relatieve beeldankers, geen fysieke maten. De v0.1-baseline blijft als aparte revisie bewaard.

> **Latere art-/settingcorrectie:** de gebruiker bevestigde daarna de bestaande BEACON 9-pixelartstijl, een groot versterkt ruimtestationraam, meestal lege space en soms een docking ship. De aardse berg-/toren-view in de v0.2-review is alleen een layoutplaceholder. Zie `BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_3.md` voor de actuele art- en animatierichting.

## 1. Vastgelegde ontwerpeisen

- De Operator Room en Main Control Room zijn dezelfde ruimte.
- De kamer en alle mapping zijn **2D**; de presentatie gebruikt een ¾-compositie die in één beeld leesbaar blijft.
- Een brede raamwand staat achter de centrale displayzone.
- Het display-/consolegebied, de operator en de stoel staan op één centrale as.
- Het bureau wikkelt om drie zijden en blijft open aan de toegangszijde.
- De ruimte voelt warm en bewoond, maar de werkvlakken blijven vrij van decoratieve rommel.
- Relay-/routekeuze en communicatie zijn de primaire taken. Routes zijn voorstellen die de speler kan aanpassen op snelheid, betrouwbaarheid, capaciteit, privacy/traceerbaarheid en context.
- Lucht, energie en life-support hebben een afzonderlijke, goed zichtbare statusweergave.
- Herkenbare fysieke bediening is gewenst; een toetsenbord is niet nodig voor normaal spel.
- Computerupgrades vervangen de **complete computerunit**. Apparatuur in deze kamer is niet door de speler te repareren.
- De achterzijde blijft onderdeel van dezelfde console en kan optioneel in een 2D-inspectieweergave worden bekeken.
- Mapping, occlusion en collision gelden voor de ruimte, de complete computerbehuizingen én de onderdelenindeling.

## 2. Voorgestelde compositie

```text
ACHTERWAND / BREED RAAM
┌──────────────────────────────────────────────────────────────┐
│  LIFE-SUPPORT*      ROUTE       HOOFDVERBINDING    COMMUNICATIE│
│  apart display       scherm          scherm           scherm   │
│                                                              │
│  ┌──────────── DESK WRAPT DRIE ZIJDEN ────────────────────┐   │
│  │ fysieke controls       centrale console       controls │   │
│  └───────┐                                          ┌─────┘   │
│          │              OPERATOR + STOEL            │         │
│          └──────── OPEN TOEGANGSZIJDE ──────────────┘         │
│                    hoofdaanloop / spawn                       │
└──────────────────────────────────────────────────────────────┘

* De aparte life-supportweergave blijft op de linker terugloop zichtbaar.
  De exacte zijde kan nog worden gespiegeld als de occlusion-map dat vraagt.
```

Dit schema geeft **functionele zones**, geen definitieve pixeltekening. De uiteindelijke ¾-art mag perspectief en overlap gebruiken, zolang de middenas, open toegangszijde, schermleesbaarheid en vrije loopruimte behouden blijven.

### Schermrollen — voorstel

1. **Centrale hoofdmonitor:** huidige eindpunten, verbindingsstatus en de voorgestelde route; dit is het scherm dat bij de computer-generatie past.
2. **Linker hulpscherm:** routevergelijking en trade-offs, met de speler als laatste beslisser.
3. **Rechter hulpscherm:** communicatie, betrokken partijen en relevante ontvangst-/traceerstatus.
4. **Apart life-supportscherm:** lucht, energie en levensondersteuning; permanent herkenbaar en niet verstopt in een communicatiemenu.

De precieze schermtelling en monitorparen zijn voorstellen. De hoofdschermen blijven rond het centrum gegroepeerd; er komt geen extra scherm zonder duidelijke functie.

### Controls — voorstel

- Een fysieke route-/kanaalselector met herkenbare draaibeweging.
- Een kleine groep route-aanpassingen voor de relevante afwegingen; geen grote rij dubbel uitgevoerde knoppen.
- Duidelijk onderscheid tussen **bevestigen/verbinden** en **afbreken/loskoppelen**.
- Statuslampjes/labels ondersteunen de scherminformatie; belangrijke feedback steunt niet alleen op kleur.
- Geen standaardtoetsenbord. Een verborgen of later ontgrendelde diepe invoerfunctie blijft optioneel.

De controls hierboven zijn functionele voorstellen, geen nieuwe vastgelegde spelacties. De uiteindelijke actie-ID's moeten aansluiten op bestaande BEACON 9-systemen.

## 3. Objectenlijst voor de eerste kamer

| Groep | Objecten in de blockout | Ontwerpnotitie |
|---|---|---|
| Ruimteschil | vloer-/wandvlak, brede raamopening, raamkader, beperkte wandafwerking | Het raam blijft achter de hoofdschermen; geen tweede kamer of los scene-paneel. |
| Console | één doorlopende ¾/U-vormige desk, centraal werkblad, twee teruglopen, open toegangsopening | Collision volgt de werkelijke 2D-silhouet; het frontvlak kan de voorgrond-occlusion vormen. |
| Operatorplek | centrale stoel, zittende operator-anker, veilige approach | Stoel en desk blokkeren de speler niet op de route van de ingang naar de bedieningsplek. |
| Hoofdinterface | route-, hoofdverbinding- en communicatiedisplay | Schermvlakken blijven leesbaar vanaf de operator-ankerpositie. |
| Veiligheidsinterface | afzonderlijk lucht-/energie-/life-supportdisplay | Blijft zichtbaar vanuit de bedieningszone zonder de hoofdinterface te domineren. |
| Controls | route-selector, compacte instelcontrols, bevestig-/verbreekbediening, statuslabels | Acties en state-bindings blijven OPEN totdat ze aan bestaande gameplay zijn gekoppeld. |
| Computerbay | één actieve complete computerunit per speltoestand, geïntegreerd in dezelfde console | Geen interne module-upgrades en geen spelerreparatie. |
| Achterzijde console | connector-/labelzone, kabelgeleiding, toegang tot de complete unit | Onderdeel van dezelfde console; de inspectie is een alternatieve 2D-weergave van datzelfde object. Connectoren worden niet verzonnen. |
| Sfeerdetails | één taaklamp, bescheiden persoonlijke opbergruimte en hoogstens één klein persoonlijk object | Warm/domestiek, buiten de interactie- en zichtlijnen. Geen stapels props op het consoleblad. |

## 4. Computerprogressie en 2D-behuizingsmappen

Elke toestand gebruikt dezelfde kamerindeling, maar krijgt een **eigen 2D-computermap**. De collision-/occlusion-geometrie wordt dus niet hergebruikt alsof alle behuizingen even groot of even gevormd zijn.

| Toestand | Computer | Schermvoorstel | Mapping die nodig is |
|---|---|---|---|
| Start | IBM PC/AT 5170 | IBM 5151-monochrome CRT; Hercules is de adapter, niet het scherm | Buitencontour, CRT-silhouet, zichtbare bediening, ventilatie/openingen en rear I/O volgens referentie. |
| Midden | HP Z800 | HP ZR22w als bescheiden stap omhoog; LP2475w blijft alternatief | Z800-behuizingscontour, monitor/stand, zichtbare front-/rear-zones en vrije vervangroute. |
| Eind, normaal | InWin WINBOT | Futuristisch standaardscherm nog niet definitief; AW3423DW is eerder voorgesteld, maar tijdperk/fit moet worden nagekeken | Sferische WINBOT-contour en stand als eigen 2D-silhouet; grotere exclusion-/occlusion-zone waar nodig. |
| Eind, optionele Easter egg | WINBOT + witte Alienware AW3225QF | Alleen via Nexuz; geen reguliere voorraad of verplichte upgrade | Zelfde kamerstate met eigen monitorcontour, zichtbare Alienware-logozone en afzonderlijk gevalideerde occlusion. |

**Behuizing-/onderdelenkaart per generatie:** een 2D-buitenaanzicht voor plaatsing en collision, plus een aparte 2D-referentie-indeling voor de relevante interne onderdelen, frontbediening en aansluitzijde. De interne indeling is visuele/ontwerpdocumentatie; onderdelen worden geen repareerbare interacties tenzij de bestaande game dit al ondersteunt.

**Montage/plaatsing — voorstel, niet besloten:** in de IBM-startstate plaatst v0.2 de complete 5170-unit kwalitatief onder de IBM 5151-kandidaat, zoals de gekozen compositie die leest. Het grote rechterpaneel is apart gemapt als servicezijde van dezelfde console, niet als de IBM-behuizing. Dit bewijst geen fysieke montage of verwijderroute; een uitneembare drager blijft slechts één optie. Rails, connectoren, kabels, verwijderruimte en de plaatsing van HP/WINBOT blijven OPEN en kunnen per complete computerunit verschillen.

## 5. 2D-mapping: lagen en controles

| Laag | Wat wordt ingetekend | Controle vóór art |
|---|---|---|
| `visible` | raam, desk-/consolecontouren, monitoren, behuizingen, stoel, bediening en sfeerdetails | Blijft de functionele hiërarchie op één ¾-beeld leesbaar? |
| `walk` | ingang, centrale approach en route langs een consolezijde naar de inspectie-/servicekant | Is de route door de open zijde vrij, ook met stoel en elke hardwarevariant? |
| `collision` | deskbody, stoel, complete computerbehuizing/stand en vaste obstakels | Geen ongewenste overlap; clearance rond de speler en rond de vervangroute controleren. |
| `occlusion` | desk-front, stoel/operator, monitorranden, computerbehuizingen en kabel-/randvormen | Handmatig controleren vanuit de relevante 2D-views: geen scherm, control of label onbedoeld afgedekt. |
| `interaction` | hoofdschermen, fysieke controls, life-supportstatus en rear-inspection-/vervangpunt | Approach en bereik passen bij de bestaande spelacties; onbesliste acties blijven OPEN. |
| `device` / `parts` | console, computerunit, monitoren en per computer de gemapte visuele onderdelen | Elk onderdeel heeft een bron of expliciete OPEN-status; niets wordt stilzwijgend als gemeten gemarkeerd. |

De bestaande MeasureFirst-workbench kan deze geometrie als 2D-concept bewaren en eenvoudige route-/spelersradiuscontroles doen. Occlusion blijft een handmatige visuele beoordeling; de workbench genereert geen art en past de mapping niet toe in de game.

## 6. Werkvolgorde vóór art

1. Dit voorstel gebruiken als complete object-/functiebasis.
2. Per echt hardwaremodel betrouwbare 2D-referenties en afmetingen verzamelen; alle voorgestelde monitorparen blijven voorlopig.
3. De basisruimte en de IBM-, Z800-, WINBOT- en AW3225QF-states als aparte 2D-lagen/mappen uitwerken.
4. Collision, loopruimte, servicebenadering, zichtlijnen en occlusion per state nalopen.
5. Eén gebundelde review van de complete blockout; wijzigingen verwerken.
6. Pas daarna painted 2D-art produceren.

## 7. Open punten die ik niet als feiten vastleg

- Exacte kamermaat/pixelschaal en de uiteindelijke projectie binnen de ¾-beeldtaal.
- Definitieve monitormodellen, vooral de gewone WINBOT-monitor.
- De exacte montage, connectoren en volledige uittrek-/vervangroute van de computerunit.
- Model-specifieke interne indelingen totdat ze aan betrouwbare referenties zijn gecontroleerd.
- De exacte plaatsing van controls en hun actie-ID's na toetsing aan de bestaande game-mechanics.

Deze punten blokkeren een **eerste blockoutvoorstel** niet; ze moeten wel worden opgelost of expliciet als voorlopige keuze gemarkeerd vóór finale geometrie en art.

## 8. Gekozen concept en v0.2-mappingreview

`BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START.png` blijft de gekozen **conceptcompositie**; de afbeelding is niet opnieuw gegenereerd of bewerkt. `BEACON9_OPERATOR_ROOM_MAPPING_REVIEW_V0_2.png` is de reviewpreview en `.svg` de schaalbare vectoroverlay. De overlay gebruikt de geometrie uit `BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_2.measurefirst.json` en toont zichtbare zones, collision, occlusion, interactie en routevoorstellen.

De scene gebruikt een 720×540 relatief canvas en de illustratie is 1448×1086; hun identieke 4:3-verhouding maakt een uniforme visuele fit mogelijk. Dit is uitsluitend een compositorische vergelijking, **geen schaalmeting**. Er is geen maatvaste asset, goedgekeurde geometrie, gameplaytest, artproductie of runtime-integratie ontstaan.

### Wat in v0.2 is veranderd ten opzichte van v0.1

| Onderdeel | v0.2-voorstel in 720×540-relatieve coördinaten | Status / grens |
|---|---|---|
| Life-supportscherm | `rect(36,220,56,68)` op de linker console-return | Kwalitatief naar links verplaatst; werkelijke maat, leesbaarheid en bereik OPEN. |
| Route-/communicatieschermen | `rect(250,183,50,43)` en `rect(435,183,50,43)` | Functies blijven voorstellen; posities zijn niet model- of kijkhoekgemeten. |
| IBM 5151-kandidaat | `rect(319,150,91,68)` | Past globaal in het centrale beeldvlak; monitor en stand niet goedgekeurd. |
| Fysieke bediening | Rail `rect(210,236,292,26)`; selectors/knoppen rond `y=248` | Interaction-proxies zonder nieuwe actie-ID of bereikgoedkeuring. |
| Stoel | zichtbaar `rect(295,255,130,180)`; collision-contactproxy `rect(298,407,124,30)`; aparte occlusion-silhouetzone | Bewust verschillende 2D-functies; exacte collision/depth blijft OPEN. |
| IBM PC/AT 5170 | complete unit `rect(315,216,99,22)`, direct onder de centrale CRT | Conceptuele locatie; fysieke afmetingen, bevestiging, connectorzijde en uittrekroute OPEN. Onderdeelzones zijn placeholders. |
| Rechter console-return | servicevlak `x=650…720`, met aparte zicht-/occlusionmapping | Zelfde console, optioneel te inspecteren; geen computerkast of connectorinventaris aangenomen. |
| Service-approach | route eindigt bij `[615,410]`, inspectieanker `[645,390]` | Voorstel dat alle vier states statisch passeert; niet als runtime-toegang gevalideerd. |

Alle waarden zijn genormaliseerde **relatieve beeldposities**, geen pixel- of modelmetingen. De overlay maakt zichtbaar hoe de mapping de gekozen compositie interpreteert; hij certificeert geen zichtlijn, fysieke clearance, montage, collisiongedrag of exacte objectcontour.

### Computerprogressie blijft state-specifiek

De v0.2 IBM-unit staat centraal onder de kandidaatmonitor. De HP Z800-toren en WINBOT-behuizing blijven elk eigen voorlopige 2D-silhouetten in de rechter hardwarezone; de gekozen IBM-afbeelding levert voor die latere toestanden geen bewijs. De normale WINBOT-monitor blijft onbeslist. De witte AW3225QF blijft uitsluitend de optionele, late Nexuz-Easter-eggstate. Geen monitor, montage of statebinding is door deze mapping goedgekeurd.

### Gebundelde reviewpunten

Mijn aanbevolen interpretatie is: **IBM 5170 onder het hoofdscherm; rechterkast/paneel is de servicezijde van dezelfde console; zichtbare stoel, floor-contact/collision en occlusion krijgen verschillende geometrieën.** Als die lezing klopt, is de volgende beslisronde één gebundelde controle van de vier computerstates: monitorparen, bevestiging/vervangruimte, service-approach, stoel-clearance en de scherm-/control-hiërarchie. Zo niet, kan de hele mappingbundel worden aangepast; elk object hoeft niet afzonderlijk vooraf te worden goedgekeurd.

Wat nog onafhankelijk voorbereid kan worden vóór die review: modelreferenties en betrouwbare afmetingen verzamelen, de zichtbare/interne 2D-onderdelenkaarten als OPEN annoteren, action-ID's tegen bestaande BEACON 9-mechanics zoeken, en per state de collision-/occlusion-/routeproxies nalopen. Er is nog geen verplichte art-input nodig; voor een geometrisch besluit is vooral één gebundelde keuze nodig over de computerplaatsing/servicezijde en daarna bronmaten voor hardware en monitoren.

## 9. Bestanden en statische controle

- `BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_2.measurefirst.json` — vier alternatieve toestanden van dezelfde ruimte; 124 2D-elementen, device-/parts-mappings, collision-/occlusion-/interaction-proxies en twee routes per state. v0.1 blijft als baseline behouden.
- `BEACON9_OPERATOR_ROOM_MAPPING_REVIEW_V0_2.png` / `.svg` — visuele reviewoverlay van het v0.2-voorstel op de gekozen IBM-compositie.
- De lokale MeasureFirst-`core.validate_document`-controle vond **0 technische fouten** (`technicalPassed=true`). De JSON blijft desondanks `passed=false` en ongoedgekeurd: **224 meet-/verificatiepunten** zijn open; er zijn geen metingen of art-/runtimegoedkeuring geregistreerd.
- Alle **8/8** eenvoudige spelersradius-routeproeven passeerden met de huidige conceptgeometrie. Dit zijn samplechecks, geen volledige bereikbaarheidsgarantie, occlusionreview, Godot-validatie, runtime-apply of playtest.
- Behuizingssilhouetten, monitorparen, scherm-/control-interacties, de rechter servicezijde, bevestiging/verwijderruimte en interne onderdelenkaarten blijven voorstellen. Verifieer ze met betrouwbare bronnen voordat finale 2D-art wordt gemaakt.

---

**Niet goedgekeurd:** v0.2 is een zelfstandige, reference-aligned MeasureFirst-kandidaat. De status is bewust OPEN; een statische check maakt het geen gemeten of goedgekeurde mapping.
