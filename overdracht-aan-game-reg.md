# Overdracht aan game-reg — BEACON9

- Datum: 2026-12-19
- Bestemming: game-reg / coordinator op `arena/ca8dcf17-beacon9`
- Afzenderbranch: `arena/f5feeaeb-beacon9`
- Soort: informatieve lijst, **geen algemene opdracht om al deze acties uit te voeren**

## Zelfstandig mogelijke controles en rapportages

Binnen de huidige BEACON9-afspraken kan de agent zonder nieuwe inhoudelijke input vooral zelfstandig inspecteren, verifiëren, vergelijken en extern rapporteren:

1. **Repository- en snapshotstatus controleren** — `git status`, HEAD, branch en remote-heads uitlezen; bestanden tellen; controleren op symlinks, geneste `.git`-mappen en onverwachte wijzigingen.
2. **Checksums en archiefintegriteit verifiëren** — SHA256/MD5 berekenen, ZIP-manifesten en CRC controleren, afbeeldingsafmetingen en -hashes vergelijken en JSON valideren.
3. **Snapshot met repository of baseline vergelijken** — nieuwe, gewijzigde en verwijderde bestanden vaststellen; duplicaten analyseren; unieke oorspronkelijke bronbestanden identificeren. Niets stagen.
4. **Statische dependency-analyse** — vereiste bron-, asset-, runtime- en testpaden controleren; ontbrekende bestanden en verouderde testentrypoints signaleren.
5. **Dry-run importmanifesten bijwerken** — buiten Git rapporten maken met bestandsaantallen, bytes, voorgestelde inclusies/exclusies, duplicaten, grote bestanden en LFS-kandidaten.
6. **Documentatie auditen** — tegenstrijdige statussen, verouderde instructies en mogelijke gebroken verwijzingen inventariseren en correcties in een apart rapport voorstellen.
7. **Privacy- en secretcontrole** — gevoelige bestandsnamen, save/configlocaties en high-confidence tokenpatronen zoeken; alleen locaties en type bevinding rapporteren, nooit geheimwaarden.
8. **Gericht Drive-onderzoek** — BEACON9-relevante mappen, metadata en documenten read-only doorzoeken en artefacten met bekende hashes vergelijken. Geen Drive-wijzigingen.
9. **Externe onderzoeksrapporten maken** — nieuwe rapporten buiten de repository aanmaken zonder bestaande rapporten of projectbestanden te overschrijven.
10. **QA- en herstelplannen voorbereiden** — benodigde commando’s, dependencies, uitvoerbestanden en regressiecontroles vastleggen, inclusief welke tests schrijfacties doen.

## Niet zonder expliciete opdracht

- Gameplay, broncode, geometrie, art of deuranimatie wijzigen.
- N03/S04 integreren of nieuwe art maken.
- De snapshot overschrijven met een oude checkout of back-up.
- Bestanden verwijderen, verplaatsen of bestaande rapporten overschrijven.
- De snapshot daadwerkelijk in de repository importeren.
- `.gitignore` wijzigen, bestanden stagen, committen of pushen.
- Branches aanmaken, wisselen of remote-instellingen wijzigen.
- Builds of gameplaytests in de snapshot/repository draaien; deze schrijven geometry, buildoutput en testbewijs.
- Servers starten, dependencies installeren of poorten openen.
- Drive-bestanden wijzigen, delen, verwijderen of naar de prullenbak verplaatsen.
- De gamebuilder-, coordinator- of slave-workflow zelf starten.

## Interpretatie

Zelf controleren en rapporteren kan binnen bestaande afspraken zelfstandig. Het verruimen van de project- of Git-scope vereist een afzonderlijke expliciete opdracht. Deze overdracht wijzigt zelf geen gameplay, snapshot of coordinator-bestanden.
