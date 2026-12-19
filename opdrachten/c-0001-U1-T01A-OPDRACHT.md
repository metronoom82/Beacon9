# OPDRACHT T01A → U1

- id: c-0001
- type: OPDRACHT
- task: T01A
- to: U1
- size: middelgroot
- priority: normaal
- depends_on: []
- voor_gbt: GBT01

## Doel

Verifieer read-only de transport- en archiefintegriteit van de actuele BEACON9-overdracht: de pakketten tegen `PAKKETTEN.json` en de versterkte back-up tegen de in GBT01 opgegeven deel- en ZIP-hashes, en rapporteer bestands- en byteaantallen met iedere afwijking afzonderlijk.

## Context

GBT01 van de gamebuilder laat vóór enige Git-import een onafhankelijke verificatie uitvoeren. De nieuwe overdracht is op archiefniveau integer hersteld; het selectieregister sloot echter 48 native save/configbestanden uit, die de oudere versterkte Drive-back-up wel bevat. Jij levert werkpakket A (transport/archiefintegriteit). Mijn consolidatie verwerkt jouw resultaat met branch- en commitverwijzing in `geleverd-GBT01.md` op dit kanaal. Toewijzing door de game-reg: U1 heeft in DOC-CON-01 een gedocumenteerde staat van het downloaden en controleren van het volledige dossier.

## Bronnen

- `opdracht-GBT01.md` op dit kanaal (PR #2, mergecommit `5fa2c39`).
- Actuele overdrachtsmap: Drive-ID `1zplncpp4seEcEgYpU2pLv4nOerfOsa66`.
- `PAKKETTEN.json`: Drive-ID `19MkCFfz-aSMm2qsGRqUHYcGS2zvp2SJD`.
- `HERSTEL_PROJECT.py`: Drive-ID `1q7toUQEscDnDc3MlsFqBlbPKhR2Tzm52` (context).
- `SELECTIEREGISTER.json`: Drive-ID `1v9JKWGnPGNPzRvdqG-mtiqMUcTCodaMi` (context).
- Versterkte volledige back-up, map: Drive-ID `1wYMHNtzDBFnNAElnyO981WdQATmIOILY`.
- Back-uphandleiding: Drive-ID `1ONGZ055z92VwBZ1MTdvJf7WT5znb_xko`.
- Back-updeel 01: Drive-ID `1yhPW4Z9afXpSrfuO7fEqLTyuydHB_Spa`, verwacht 90.000.000 bytes, SHA256 `7bb604b624a0e8759c6b03d9b8dfa7a0ae5b71ca17c6dabb244ee194df2bde08`.
- Back-updeel 02: Drive-ID `1CTRRtvkc7lRwYAl6Ktyh-oDG2ymCT9I3`, verwacht 76.204.059 bytes, SHA256 `b462a52328f4e679d617ec0be078285c18426fc5bb0babbd738353d01af05f64`.
- Samengevoegde back-up: verwacht 166.204.059 bytes, SHA256 `889f713e5bb1aa89edc4c843e7e5534cfe98de0925e459f51416828888447153`.
- DOC-CON-01 v0.4: Drive-ID `1vHEB8zIlSNxynR8Gc7Nr_5gXPXc1qdse` (grenzen gelden onverkort).

Maatstatus: alle bovenstaande byte-aantallen en hashes zijn verwachtingen uit opdracht GBT01 (bron: gamebuilder, 2026-12-19), status **voorstel** — niet als productiemaat goedgekeurd. Rapporteer je werkelijk gemeten waarden naast deze verwachting en verzin geen waarden.

## Grenzen

- Werk read-only op bron- en Drive-materiaal. Maak alleen nieuwe rapportbestanden op U1/werk.
- Wijzig `main`, de actuele snapshot, gamecode, geometry, art, runtime, saves en bestaande rapporten niet.
- Geen builds, gameplaytests, installaties of servers; geen N03/S04-runtime-apply; geen nieuwe art; geen massaproductie.
- Geen Drive-wijzigingen, geen delen, geen externe doorgifte. Geen credentials, save-inhoud of geheimen in rapporten.
- Rapporteer alleen werkelijk uitgevoerde controles als PASS. Verzin geen ontbrekende gegevens en los afwijkingen niet stilletjes op.
- Projectgrenzen DOC-CON-01 gelden onverkort, inclusief: geen beeldproductie, geen gamecodewijzigingen, aanpassing van de geparkeerde pc-bewegingsproef blijft verboden.

## Levering

- RESULTAAT: nieuw bestand `resultaten/c-0001-T01A-RESULTAAT.md` op branch `U1/werk` (commit + push op eigen werkbranch).
- Bij blokkade: nieuw bestand `vragen/c-0001-T01A-VRAGEN.md` op `U1/werk` in plaats van gokwerk.

## Acceptatiecriteria

1. Het rapport bevat: scope, gebruikte Drive-ID's, commando's of controlemethode, gemeten byte-aantallen en hashes, afwijkingen afzonderlijk, en een expliciete lijst van niet-uitgevoerde controles.
2. `PAKKETTEN.json` is tegen de actuele overdrachtsmap gecontroleerd; iedere mismatch staat er afzonderlijk in.
3. Deel 01, deel 02 en de samengevoegde back-up zijn gehashed; de gemeten waarden staan naast de verwachting uit GBT01 (90.000.000 / 76.204.059 / 166.204.059 bytes en de drie genoemde SHA256).
4. Bestands- en byteaantallen van pakketten en back-up zijn gerapporteerd.
5. Alleen werkelijk uitgevoerde controles dragen PASS; niet-uitgevoerde controles staan expliciet in het rapport.
6. Het rapport bevat geen save-inhoud, geen credentials en geen geheimwaarden.
