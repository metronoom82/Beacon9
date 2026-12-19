# OPDRACHT T01B → U3

- id: c-0002
- type: OPDRACHT
- task: T01B
- to: U3
- size: middelgroot
- priority: normaal
- depends_on: []
- voor_gbt: GBT01

## Doel

Maak uitsluitend een dry-run inventaris van de actuele BEACON9-snapshot: unieke bron onder `build/`, exacte duplicaten, gegenereerde runtime/cache en grote bestanden, en vergelijk de actieve scope met de gamebuilder-baseline van 194 bestanden / 72.684.588 bytes met een verklaring voor iedere afwijking. Er wordt niets geïmporteerd of gestaged.

## Context

GBT01 van de gamebuilder: de actuele snapshot is nog niet in Git geïmporteerd; de echte import is een open beslissing bij gamebuilder en gebruiker. Jij levert werkpakket B (broninventaris en Git-dry-run) als onderbouwing vóór die beslissing. Er geldt een expliciete baseline uit GBT01: 194 bestanden / 72.684.588 bytes. Mijn consolidatie verwerkt jouw resultaat met branch- en commitverwijzing in `geleverd-GBT01.md` op dit kanaal. Toewijzing door de game-reg: U3 heeft in DOC-CON-01 een gedocumenteerde staat van het downloaden en controleren van het volledige dossier; pakket B vraagt toegang tot de volledige snapshot.

## Bronnen

- `opdracht-GBT01.md` op dit kanaal (PR #2, mergecommit `5fa2c39`).
- Actuele overdrachtsmap: Drive-ID `1zplncpp4seEcEgYpU2pLv4nOerfOsa66`.
- `PAKKETTEN.json`: Drive-ID `19MkCFfz-aSMm2qsGRqUHYcGS2zvp2SJD` (scope-omschrijving).
- `SELECTIEREGISTER.json`: Drive-ID `1v9JKWGnPGNPzRvdqG-mtiqMUcTCodaMi` (context bij afwijkingen).
- DOC-CON-01 v0.4: Drive-ID `1vHEB8zIlSNxynR8Gc7Nr_5gXPXc1qdse` (grenzen gelden onverkort).

Maatstatus: de baseline **194 bestanden / 72.684.588 bytes** is een verwachting uit opdracht GBT01 (bron: gamebuilder, 2026-12-19), status **voorstel** — niet als productiemaat goedgekeurd. Rapporteer werkelijk getelde waarden naast deze verwachting en verzin geen waarden.

## Grenzen

- Werk read-only op bron- en Drive-materiaal. Maak alleen nieuwe rapportbestanden op U3/werk.
- Dry-run alleen: niets importeren, niets stagen, geen commits buiten je eigen nieuwe rapportbestanden, geen `main` wijzigen.
- Wijzig de actuele snapshot, gamecode, geometry, art, runtime, saves en bestaande rapporten niet.
- Geen builds, gameplaytests, installaties of servers; geen N03/S04-runtime-apply; geen nieuwe art; geen massaproductie.
- Geen Drive-wijzigingen, geen delen, geen externe doorgifte. Geen credentials, save-inhoud of geheimen in rapporten.
- Rapporteer alleen werkelijk uitgevoerde controles als PASS. Verzin geen ontbrekende gegevens en los afwijkingen niet stilletjes op.
- Projectgrenzen DOC-CON-01 gelden onverkort, inclusief: geen beeldproductie, geen gamecodewijzigingen, aanpassing van de geparkeerde pc-bewegingsproef blijft verboden.

## Levering

- RESULTAAT: nieuw bestand `resultaten/c-0002-T01B-RESULTAAT.md` op branch `U3/werk` (commit + push op eigen werkbranch).
- Bij blokkade: nieuw bestand `vragen/c-0002-T01B-VRAGEN.md` op `U3/werk` in plaats van gokwerk.

## Acceptatiecriteria

1. Het rapport bevat: scope, gebruikte Drive-ID's of paden, commando's of controlemethode, tellingen en byte-aantallen, afwijkingen afzonderlijk, en een expliciete lijst van niet-uitgevoerde controles.
2. De inventaris identificeert unieke bron onder `build/`, exacte duplicaten, gegenereerde runtime/cache en grote bestanden, elk met telling en totale bytes.
3. De actieve scope is vergeleken met de baseline 194 bestanden / 72.684.588 bytes; elke afwijking is verklaard met werkelijke tellingen.
4. Er is niets geïmporteerd, gestaged of gewijzigd buiten het nieuwe rapportbestand — dat staat expliciet in het rapport.
5. Alleen werkelijk uitgevoerde controles dragen PASS; niet-uitgevoerde controles staan expliciet in het rapport.
6. Het rapport bevat geen save-inhoud, geen credentials en geen geheimwaarden.
