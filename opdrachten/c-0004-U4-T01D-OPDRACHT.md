# OPDRACHT T01D → U4

- id: c-0004
- type: OPDRACHT
- task: T01D
- to: U4
- size: middelgroot
- priority: normaal
- depends_on: []
- voor_gbt: GBT01

## Doel

Vergelijk de versterkte back-up met `SAVE_BEWARING.json` en rapporteer uitsluitend paden, groottes en hashes: verwacht 48 entries, 24 unieke hashes en 627.945 bytes — met iedere afwijking afzonderlijk en zonder nooit save-inhoud of secretwaarden.

## Context

GBT01 van de gamebuilder: het selectieregister van de nieuwe overdracht sloot 48 native save/configbestanden uit; de oudere versterkte Drive-back-up bevat deze wel. Jij levert werkpakket D (save/config en privacy). Mijn consolidatie verwerkt jouw resultaat met branch- en commitverwijzing in `geleverd-GBT01.md` op dit kanaal. Let op: GBT01 noemt `SAVE_BEWARING.json` wél als te vergelijken bestand maar geeft géén Drive-ID; zoek haar allereerst in de actuele overdrachtsmap en de back-uphandleiding. Niet gevonden of niet leesbaar? → VRAGEN-bestand, geen gokwerk.

## Bronnen

- `opdracht-GBT01.md` op dit kanaal (PR #2, mergecommit `5fa2c39`).
- Actuele overdrachtsmap: Drive-ID `1zplncpp4seEcEgYpU2pLv4nOerfOsa66` (eerste zoeklocatie voor `SAVE_BEWARING.json`).
- Versterkte volledige back-up, map: Drive-ID `1wYMHNtzDBFnNAElnyO981WdQATmIOILY`.
- Back-uphandleiding: Drive-ID `1ONGZ055z92VwBZ1MTdvJf7WT5znb_xko` (tweede zoeklocatie).
- Back-upherstelscript: Drive-ID `1qgGyt1iN5OLQftnK4E1gK7bjZSpO2r6c`.
- Back-updeel 01: Drive-ID `1yhPW4Z9afXpSrfuO7fEqLTyuydHB_Spa`, verwacht 90.000.000 bytes, SHA256 `7bb604b624a0e8759c6b03d9b8dfa7a0ae5b71ca17c6dabb244ee194df2bde08`.
- Back-updeel 02: Drive-ID `1CTRRtvkc7lRwYAl6Ktyh-oDG2ymCT9I3`, verwacht 76.204.059 bytes, SHA256 `b462a52328f4e679d617ec0be078285c18426fc5bb0babbd738353d01af05f64`.
- Samengevoegde back-up: verwacht 166.204.059 bytes, SHA256 `889f713e5bb1aa89edc4c843e7e5534cfe98de0925e459f51416828888447153`.
- DOC-CON-01 v0.4: Drive-ID `1vHEB8zIlSNxynR8Gc7Nr_5gXPXc1qdse` (grenzen gelden onverkort).

Maatstatus: 48 entries, 24 unieke hashes en 627.945 bytes zijn verwachtingen uit opdracht GBT01 (bron: gamebuilder, 2026-12-19), status **voorstel** — te verifiëren, niet als productiemaat goedgekeurd. Rapporteer werkelijk gemeten waarden naast deze verwachtingen en verzin geen waarden.

## Grenzen

- Werk read-only op bron- en Drive-materiaal. Maak alleen nieuwe rapportbestanden op U4/werk.
- Rapporteer uitsluitend paden, groottes en hashes. Nooit save-inhoud, nooit secretwaarden, ook niet in bijlagen of logs.
- Wijzig `main`, de actuele snapshot, gamecode, geometry, art, runtime, saves en bestaande rapporten niet. Saves niet herstellen, niet overschrijven, niet verplaatsen.
- Geen builds, gameplaytests, installaties of servers; geen N03/S04-runtime-apply; geen nieuwe art; geen massaproductie.
- Geen Drive-wijzigingen, geen delen, geen externe doorgifte. Geen credentials in rapporten.
- Rapporteer alleen werkelijk uitgevoerde controles als PASS. Verzin geen ontbrekende gegevens en los afwijkingen niet stilletjes op.
- Projectgrenzen DOC-CON-01 gelden onverkort, inclusief: geen beeldproductie, geen gamecodewijzigingen, aanpassing van de geparkeerde pc-bewegingsproef blijft verboden.

## Levering

- RESULTAAT: nieuw bestand `resultaten/c-0004-T01D-RESULTAAT.md` op branch `U4/werk` (commit + push op eigen werkbranch).
- Bij blokkade (bijv. `SAVE_BEWARING.json` niet gevonden): nieuw bestand `vragen/c-0004-T01D-VRAGEN.md` op `U4/werk` in plaats van gokwerk.

## Acceptatiecriteria

1. Het rapport bevat: scope, gebruikte Drive-ID's, commando's of controlemethode, getelde entries, unieke hashes en totale bytes, afwijkingen afzonderlijk, en een expliciete lijst van niet-uitgevoerde controles.
2. De back-up is vergeleken met `SAVE_BEWARING.json`; de gemeten waarden staan naast de verwachting uit GBT01: 48 entries, 24 unieke hashes, 627.945 bytes.
3. Iedere mismatch (ontbrekend, extra, hash-afwijking, grootte-afwijking) staat er afzonderlijk in, met pad, grootte en hash.
4. Het rapport bevat uitsluitend paden, groottes en hashes — geen save-inhoud, geen secretwaarden, geen credentials.
5. Alleen werkelijk uitgevoerde controles dragen PASS; niet-uitgevoerde controles staan expliciet in het rapport.
6. Als `SAVE_BEWARING.json` niet gevonden of niet leesbaar is, staat dat als blokkade in een VRAGEN-bestand en wordt er niet geraden.
