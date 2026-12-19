# OPDRACHT T01C → U2

- id: c-0003
- type: OPDRACHT
- task: T01C
- to: U2
- size: middelgroot
- priority: normaal
- depends_on: []
- voor_gbt: GBT01

## Doel

Controleer statisch de actieve build-/testpaden, documenteer verouderde of tegenstrijdige instructies, en verifieer waar mogelijk dat de artbestanden T02, N03 en S04 720×540 zijn met de in GBT01 opgegeven SHA256.

## Context

GBT01 van de gamebuilder: T02 is goedgekeurd, geïntegreerd en volgens de overdracht getest; N03/S04 hebben een goedgekeurde geschilderde 2D-artstijl maar zijn niet geïntegreerd. Jij levert werkpakket C (statische dependencies, documentatie, referentiebeelden). Mijn consolidatie verwerkt jouw resultaat met branch- en commitverwijzing in `geleverd-GBT01.md` op dit kanaal. Toewijzing door de game-reg: C heeft de lichtste downloadvoetafdruk (enkele artbestanden en documenten), passend bij jouw eerdere Drive-downloadbeperking uit DOC-CON-01; bij een blokkade lever je een VRAGEN-bestand, geen gokwerk.

## Bronnen

- `opdracht-GBT01.md` op dit kanaal (PR #2, mergecommit `5fa2c39`).
- Actuele overdrachtsmap: Drive-ID `1zplncpp4seEcEgYpU2pLv4nOerfOsa66`.
- `PAKKETTEN.json`: Drive-ID `19MkCFfz-aSMm2qsGRqUHYcGS2zvp2SJD`.
- Repo-branches `main`, `arena/f5feeaeb-beacon9`, `arena/ca8dcf17-beacon9` (lezen).
- DOC-CON-01 v0.4: Drive-ID `1vHEB8zIlSNxynR8Gc7Nr_5gXPXc1qdse` (grenzen gelden onverkort).

Verwachte waarden uit GBT01 (bron: gamebuilder, 2026-12-19), status **voorstel** — te verifiëren, niet als productiemaat goedgekeurd:

| Bestand | Verwachte afmeting | Verwachte SHA256 |
|---|---|---|
| T02 | 720×540 | `5bdf337386bbada98d0e6df27368e7da63b05846473e12663acd3b995277431d` |
| N03 | 720×540 | `f2205a833ba2651685700d15d7219bb1e1ecc5957f7851aadf253c309ceb5914` |
| S04 | 720×540 | `bd214da3780d954ea7b526b4f2ae55b731f6c32e6e6306dc45b02bf72fe5f51f` |

Rapporteer werkelijk gemeten afmetingen en hashes naast deze verwachtingen; verzin geen waarden.

## Grenzen

- Werk read-only op bron- en Drive-materiaal. Maak alleen nieuwe rapportbestanden op U2/werk.
- Wijzig `main`, de actuele snapshot, gamecode, geometry, art, runtime, saves en bestaande rapporten niet.
- Geen builds, gameplaytests, installaties of servers; geen N03/S04-runtime-apply; geen nieuwe art; geen massaproductie.
- Geen Drive-wijzigingen, geen delen, geen externe doorgifte. Geen credentials, save-inhoud of geheimen in rapporten.
- Rapporteer alleen werkelijk uitgevoerde controles als PASS. Verzin geen ontbrekende gegevens en los afwijkingen niet stilletjes op.
- Projectgrenzen DOC-CON-01 gelden onverkort, inclusief: geen beeldproductie, geen gamecodewijzigingen, aanpassing van de geparkeerde pc-bewegingsproef blijft verboden.

## Levering

- RESULTAAT: nieuw bestand `resultaten/c-0003-T01C-RESULTAAT.md` op branch `U2/werk` (commit + push op eigen werkbranch).
- Bij blokkade: nieuw bestand `vragen/c-0003-T01C-VRAGEN.md` op `U2/werk` in plaats van gokwerk.

## Acceptatiecriteria

1. Het rapport bevat: scope, gebruikte Drive-ID's of paden, commando's of controlemethode, gemeten afmetingen en hashes, afwijkingen afzonderlijk, en een expliciete lijst van niet-uitgevoerde controles.
2. De actieve build-/testpaden zijn statisch gecontroleerd; ontbrekende paden en verouderde of tegenstrijdige instructies staan er afzonderlijk in.
3. Voor T02, N03 en S04 is verifieerbaar vastgelegd of de werkelijke afmetingen 720×540 zijn en of de werkelijke SHA256 overeenkomt met de verwachting; per bestand PASS of afwijking.
4. Niet-verifieerbare items staan als "niet uitgevoerd" of "ontbreekt" in het rapport, niet als PASS.
5. Alleen werkelijk uitgevoerde controles dragen PASS; niet-uitgevoerde controles staan expliciet in het rapport.
6. Het rapport bevat geen save-inhoud, geen credentials en geen geheimwaarden.
