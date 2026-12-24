# BEACON 9 — Operator / Main Control Room
## 2D blockoutvoorstel v0.1 — vóór art

**Status:** eerste ontwerpvoorstel, nog niet gemeten of goedgekeurd. Dit is een 2D-ruimtelijke blockout en object-/mappingplan; geen geschilderde art, geen 3D-model en geen game-integratie. Posities zijn relatieve ankers. De schaal wordt pas vastgezet na meting van de gekozen referentiemodellen.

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

**Voorlopige montagekeuze:** een uitneembare drager aan de servicezijde van de console lijkt de eenvoudigste manier om een compleet systeem te wisselen. Dat is uitsluitend een voorstel. De echte rails, connectorvormen, kabels en benodigde uittrekruimte blijven OPEN totdat de fysieke referenties en 2D-route zijn gecontroleerd.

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

## 8. Gekozen IBM-startconcept en 2D-mappingreview

`BEACON9_OPERATOR_ROOM_CONCEPT_IBM_START.png` is de gekozen **conceptcompositie**. De afbeelding ondersteunt de brede raamwand, centrale displayzone, drie-zijdige desk, gecentreerde stoel en open toegang. De centrale IBM-achtige CRT, twee compacte hulpschermen, aparte life-supportmonitor links, fysieke control-rail en geïntegreerde servicezijde aan rechts geven een bruikbare eerste visuele basis.

Dit is een conceptbeeld, geen maatvaste spelasset: de buitenwereld in het raam is een onbesliste sfeerplaceholder; het model van de IBM-computer en de monitor zijn niet op schaal geverifieerd; scherminhoud en poortdetails blijven decoratieve vormen, geen echte tekst of functionele binding. De HP-, WINBOT- en AW3225QF-configuraties zijn alternatieve toestanden en horen niet tegelijk in deze IBM-startillustratie.

`BEACON9_OPERATOR_ROOM_MAPPING_REVIEW_V0_1.png` is de leesbare preview; `BEACON9_OPERATOR_ROOM_MAPPING_REVIEW_V0_1.svg` is de vectorbron. Beide tonen **ongewijzigde geometrie uit de IBM-scene van het v0.1-JSON** over de gekozen afbeelding. De 720×540-layout en de afbeelding 1448×1086 hebben hetzelfde 4:3-formaat; de coördinaten zijn daarom alleen uniform in dat frame gelegd. Dit is een visuele vergelijking, geen schaalmeting, artintegratie, goedgekeurde collisionmap of runtimescene.

### Bevindingen uit de vergelijking

- De brede raamwand, centrale schermgroep en globale driezijdige consolecompositie zijn bruikbare overeenkomsten.
- De huidige life-supportzone ligt in de blockout duidelijk verder naar binnen en is breder dan de aparte linker monitor in de gekozen illustratie. De linker-ankerpositie en het zicht-/interactiegebied moeten in een volgende **voorstel** worden verlegd, niet op grond van de illustratie worden ingemeten.
- De belangrijkste afwijking is de IBM-unit: het JSON plaatst de complete 5170-behuizing in de rechter servicezone, terwijl de conceptillustratie de desktopunit direct onder de centrale CRT toont. Mijn voorstel voor de volgende revisie is de IBM-unit daar als complete vervangbare computer te mappen en het grote rechterpaneel als de servicezijde van **dezelfde console** te behandelen. Dat is een kwalitatieve interpretatie, geen goedgekeurde montagekeuze.
- De huidige stoelproxy dekt vooral de lagere stoelzone en niet het volledige zichtbare silhouet. Zichtbaar silhouet, voet-/collisionvlak en occlusion moeten afzonderlijke 2D-mappings worden; één rechthoek mag niet voor alle drie blijven doorgaan.
- De schermen en control-rail komen globaal overeen, maar de bestaande control-/route-ankers liggen lager dan de getoonde bediening. De huidige inspectieroute eindigt bovendien hoog aan de buitenzijde van het rechterpaneel. Een volgende revisie moet een bereikbare benadering langs die console-return voorstellen en de routes daarna opnieuw samplen.

### Voorgestelde wijzigingsbundel voor de volgende revisie — nog niet goedgekeurd

1. Verplaats/versmal de life-supportweergave naar de linkerconsole-return; lijn de centrale schermrollen en fysieke control-rail kwalitatief op de gekozen compositie uit.
2. Map de complete IBM 5170-unit als kandidaat onder de centrale IBM 5151-monitor; map het grote rechterpaneel apart als servicezijde van dezelfde console.
3. Splits voor stoel, computerbehuizing en servicezijde `visible`, `collision` en `occlusion` op basis van hun verschillende 2D-functies.
4. Leg een voorstel voor de service-approach vast en controleer die, de operator-approach en alle vier computerstates opnieuw met route-/clearance-samples.
5. Houd HP Z800-, WINBOT- en AW3225QF-vorm, monitor, montage en onderdelenkaarten state-specifiek en open; de IBM-illustratie bewijst hun maat of plaatsing niet.

Deze preview verandert het v0.1-MeasureFirst-JSON niet. Op basis van de vergelijking is daarna een **afzonderlijk, nog steeds ongekeurd v0.2-voorstel** gemaakt: `BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_2.md` en `.measurefirst.json`, met een eigen reviewoverlay. v0.1 blijft de historische baseline; de 216 open meet-/verificatiepunten en oude route-uitkomst gelden alleen voor dat v0.1-JSON.

## 9. Huidige blockoutbestanden en controle

- `BEACON9_OPERATOR_ROOM_2D_BLOCKOUT_V0_1.measurefirst.json` — draagbaar 2D-MeasureFirst-concept met vier onderling uitsluitende kamerstanden: IBM 5170, HP Z800, normale WINBOT en WINBOT met de optionele AW3225QF. Het bevat de kamerobjecten, voorlopige collision-/occlusion-/interactievlakken en twee routevoorstellen per toestand.
- `BEACON9_OPERATOR_ROOM_MAPPING_REVIEW_V0_1.png` / `.svg` — transparante visuele vergelijking van de huidige IBM-startmapping met de gekozen conceptcompositie; deze bestanden zijn geen wijzigingen aan het JSON of aan de gekozen afbeelding.
- De MeasureFirst-statische geometriecontrole vond geen technische geometriefouten; alle acht eenvoudige spelersradius-routeproeven passeerden met de huidige **voorlopige** geometrie.
- De mapping-/meetstatus is bewust **niet goedgekeurd** en blijft open. De validator meldt 216 open meet-/bewijspunten; de routeproeven zijn geen gameplaytest, volledige bereikbaarheidsgarantie of occlusion-validatie. Die uitkomsten gelden niet voor de voorgestelde, nog niet doorgevoerde v0.2-wijzigingsbundel.
- Behuizingssilhouetten, zichtbare poort-/ventzones en monitorverhoudingen zijn nog proxies. De model-specifieke interne indelingen, exacte schaal, occlusionreview en eindcollision moeten nog met betrouwbare referenties en de gekozen artvorm worden gecontroleerd.
