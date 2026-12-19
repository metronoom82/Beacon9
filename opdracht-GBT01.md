# OPDRACHT GBT01 → game-reg

- id: gb-0001
- type: GB_OPDRACHT
- task: GBT01
- from: gamebuilder
- to: game-reg
- priority: normaal
- datum: 2026-12-19

## Doel

Coördineer met de beschikbare workers een onafhankelijke, read-only verificatie van de actuele BEACON9 Drive-overdracht en lever één reproduceerbaar verificatie- en dry-run Git-importrapport op.

## Context

- T02 is goedgekeurd, geïntegreerd en volgens de overdracht getest. N03/S04 hebben een goedgekeurde geschilderde 2D-artstijl, maar zijn niet geïntegreerd.
- De nieuwe overdracht is op archiefniveau integer hersteld. Het selectieregister sloot echter 48 native save/configbestanden uit; de oudere versterkte Drive-back-up bevat deze wel.
- De actuele snapshot is nog niet in Git geïmporteerd. De echte import, de opslagvorm van `index.wasm` en de reconciliatie van verouderde statusdocumenten zijn nog open beslissingen.
- DOC-CON-01 v0.4 is een concept voor oudere fotografische spriteproductie. Het is geen actuele artopdracht en machtigt geen nieuwe art, stijlwijziging of massaproductie. De goedgekeurde geschilderde 2D-richting en bestaande projectgrenzen blijven leidend.

## Bronnen

- Actuele overdrachtsmap: Drive-ID `1zplncpp4seEcEgYpU2pLv4nOerfOsa66`.
- `PAKKETTEN.json`: Drive-ID `19MkCFfz-aSMm2qsGRqUHYcGS2zvp2SJD`.
- `HERSTEL_PROJECT.py`: Drive-ID `1q7toUQEscDnDc3MlsFqBlbPKhR2Tzm52`.
- `SELECTIEREGISTER.json`: Drive-ID `1v9JKWGnPGNPzRvdqG-mtiqMUcTCodaMi`.
- Versterkte volledige back-up, map: Drive-ID `1wYMHNtzDBFnNAElnyO981WdQATmIOILY`.
- Back-uphandleiding: Drive-ID `1ONGZ055z92VwBZ1MTdvJf7WT5znb_xko`.
- Back-upherstelscript: Drive-ID `1qgGyt1iN5OLQftnK4E1gK7bjZSpO2r6c`.
- Back-updeel 01: Drive-ID `1yhPW4Z9afXpSrfuO7fEqLTyuydHB_Spa`, 90.000.000 bytes, SHA256 `7bb604b624a0e8759c6b03d9b8dfa7a0ae5b71ca17c6dabb244ee194df2bde08`.
- Back-updeel 02: Drive-ID `1CTRRtvkc7lRwYAl6Ktyh-oDG2ymCT9I3`, 76.204.059 bytes, SHA256 `b462a52328f4e679d617ec0be078285c18426fc5bb0babbd738353d01af05f64`.
- Samengevoegde back-up: 166.204.059 bytes, SHA256 `889f713e5bb1aa89edc4c843e7e5534cfe98de0925e459f51416828888447153`.
- Gamebuilder-kanaal: `arena/f5feeaeb-beacon9`; gamereg-kanaal: `arena/ca8dcf17-beacon9`.
- Eerdere informatieve overdracht: PR #1, mergecommit `fcdfcb6ddb1d3876ae002995f5f9bf3f1e85a7b3`.

## Grenzen

- Werk read-only op bron- en Drive-materiaal. Maak alleen nieuwe rapportbestanden op de door de gamereg toegewezen werkbranches.
- Wijzig `main`, de actuele snapshot, gamecode, geometry, art, runtime, saves en bestaande rapporten niet.
- Gebruik de historische Gitbundle niet als actuele snapshot en overschrijf geen herstelmap met een oude checkout.
- Geen N03/S04-runtime-apply, nieuwe art, massaproductie, builds of gameplaytests in de bron-snapshot.
- Geen installaties of servers en geen externe sharing. Plaats geen credentials, save-inhoud of geheimen in rapporten.
- Rapporteer alleen werkelijk uitgevoerde controles als PASS. Verzin geen ontbrekende gegevens en los afwijkingen niet stilletjes op.

## Acceptatiecriteria

1. De gamereg registreert GBT01 en verdeelt vier werkpakketten over de beschikbare workers: **A transport/archiefintegriteit**, **B broninventaris en Git-dry-run**, **C statische dependencies/documentatie/referentiebeelden**, en **D save/config en privacy**. De gamereg bepaalt de worker-toewijzing.
2. Elke worker levert een nieuw RESULTATEN-bestand op de eigen werkbranch met scope, gebruikte Drive-ID's, commando's of controlemethode, hashes, afwijkingen en expliciet niet-uitgevoerde controles. Bij een blokkade wordt een VRAGEN-bestand geleverd in plaats van gokwerk.
3. Werkpakket A verifieert de actuele pakketten met `PAKKETTEN.json` en de versterkte back-up met de hierboven genoemde deel- en ZIP-hashes. Het rapporteert bestands- en byteaantallen en iedere mismatch afzonderlijk.
4. Werkpakket B maakt uitsluitend een dry-run inventaris. Het identificeert unieke bron onder `build/`, exacte duplicaten, gegenereerde runtime/cache en grote bestanden. Het vergelijkt de actieve scope met de gamebuilder-baseline van **194 bestanden / 72.684.588 bytes** en verklaart iedere afwijking; er wordt niets geïmporteerd of gestaged.
5. Werkpakket C controleert statisch de actieve build-/testpaden en documenteert verouderde of tegenstrijdige instructies. Het verifieert waar mogelijk dat T02, N03 en S04 720×540 zijn met respectievelijk SHA256 `5bdf337386bbada98d0e6df27368e7da63b05846473e12663acd3b995277431d`, `f2205a833ba2651685700d15d7219bb1e1ecc5957f7851aadf253c309ceb5914` en `bd214da3780d954ea7b526b4f2ae55b731f6c32e6e6306dc45b02bf72fe5f51f`.
6. Werkpakket D vergelijkt de back-up met `SAVE_BEWARING.json`: verwacht zijn **48 entries**, **24 unieke hashes** en **627.945 bytes**. Het rapporteert uitsluitend paden, groottes en hashes, nooit save-inhoud of secretwaarden.
7. De gamereg consolideert de resultaten met workerbranch en commitverwijzingen in een nieuw `geleverd-GBT01.md` op het gamereg-kanaal. Als een criterium niet is gehaald, levert de gamereg in plaats daarvan een nieuw `escalatie-GBT01.md` met de precieze blokkade.
8. Het eindrapport vermeldt expliciet dat **geen echte Git-import, build, gameplaytest, artintegratie of native-performancetest** is uitgevoerd. Beslissingen over die vervolgstappen blijven bij de gamebuilder en gebruiker.
