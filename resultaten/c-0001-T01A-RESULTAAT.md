# RESULTAAT c-0001 — T01A (werkpakket A: transport-/archiefintegriteit)

- id: c-0001
- type: RESULTAAT
- task: T01A
- van: U1 (sessiekanaal `arena/955d264e-beacon9`, gebaseerd op `U1/werk`)
- voor_gbt: GBT01
- datum: 2026-12-19
- status: uitgevoerd — read-only verificatie afgerond; geen blokkade
- levering: dit bestand op branch `arena/955d264e-beacon9` (eigen werkbranch van deze sessie)

## 1. Scope

Read-only verificatie van (a) de versterkte volledige back-up tegen de in GBT01
opgegeven deel- en ZIP-hashes, en (b) de actuele overdrachtsmap tegen
`PAKKETTEN.json`, inclusief bestands- en byteaantallen en het afzonderlijk
rapporteren van iedere afwijking.

Niet in scope (en niet uitgevoerd): zie §7.

## 2. Gebruikte Drive-ID's

| Bron | Drive-ID |
|---|---|
| Actuele overdrachtsmap | `1zplncpp4seEcEgYpU2pLv4nOerfOsa66` |
| `PAKKETTEN.json` | `19MkCFfz-aSMm2qsGRqUHYcGS2zvp2SJD` |
| Back-updeel 01 | `1yhPW4Z9afXpSrfuO7fEqLTyuydHB_Spa` |
| Back-updeel 02 | `1CTRRtvkc7lRwYAl6Ktyh-oDG2ymCT9I3` |
| Versterkte back-upmap | `1wYMHNtzDBFnNAElnyO981WdQATmIOILY` |
| Pakket 01 deel01 / deel02 | `1_UC5Y2LDutNjaYZ_Wnpy7SoslG1g0B6J` / `1YE62CKQfcw0terfi2Ua7cVC0IF7xU0Og` |
| Pakket 02 | `1iemGYy8J2WAP63wWbia3v8EWC37qGIkU` |
| Pakket 03 | `1v-p6QDjHr-Gk4oCdPreKMKuBGZuDYF2k` |
| Pakket 05 | `18Mwrd87Mey-m8O5YJGta2Qy2JNULgTBO` |

Context-ID's uit de opdracht (niet inhoudelijk gecontroleerd):
`HERSTEL_PROJECT.py` = `1q7toUQEscDnDc3MlsFqBlbPKhR2Tzm52`,
`SELECTIEREGISTER.json` = `1v9JKWGnPGNPzRvdqG-mtiqMUcTCodaMi`.

## 3. Methode / uitgevoerde commando's

- Drive-metagegevens en mapinventaris: connector `google_drive` (`list_files`
  met `'FOLDER_ID' in parents and trashed = false`, `get_file`,
  `read_file_text` voor `PAKKETTEN.json`).
- Bytes naar de werkruimte: connector `download_file` (alleen lezen; geen
  Drive-wijzigingen).
- Hashen en tellen in de sandbox:
  `stat -c '%s'`, `sha256sum`, `md5sum`,
  `cat deel01 deel02 | sha256sum` en `| wc -c` (samengevoegde back-up /
  samengesteld pakket 01, gestreamd, niet als extra bestand bewaard),
  `unzip -t` (CRC-test), `unzip -l`, `zipinfo -1`,
  `python3` + `zipfile` (entry-aantallen, som onvervangbare bytes, uitlezen
  van het ingesloten `BACKUP_MANIFEST.json`).
- Tijdelijke downloads zijn na hashing verwijderd; de werkruimte is schoon.

## 4. Versterkte back-up — GBT01-verwachtingen vs. meting

Maatstatus GBT01: byteaantallen en hashes zijn **voorstel** (2026-12-19,
gamebuilder), niet als productiemaat goedgekeurd. Gemeten waarden staan
ernaast; er zijn geen waarden verzonnen.

| Item | Verwacht bytes | Gemeten bytes | Verwacht SHA256 | Gemeten SHA256 | Resultaat |
|---|---|---|---|---|---|
| Deel 01 (`…deel01`) | 90.000.000 | 90.000.000 | `7bb604b624a0e8759c6b03d9b8dfa7a0ae5b71ca17c6dabb244ee194df2bde08` | identiek | **PASS** |
| Deel 02 (`…deel02`) | 76.204.059 | 76.204.059 | `b462a52328f4e679d617ec0be078285c18426fc5bb0babbd738353d01af05f64` | identiek | **PASS** |
| Samengevoegde back-up (deel01∥deel02) | 166.204.059 | 166.204.059 | `889f713e5bb1aa89edc4c843e7e5534cfe98de0925e459f51416828888447153` | identiek | **PASS** |

Aanvullend gemeten (niet als maat gegeven in GBT01, ter informatie):

- MD5 deel 02 (lokaal): `b20ba4b18b4c505d41c119cb1ba601f1` — gelijk aan de
  Drive-metagegevens-md5 van deel 02; Drive-md5 deel 01:
  `425e9080c67ac0620d695d443219e2da` (lokaal niet herrekend, zie §7).
- De back-upmap (`1wYMHNtz…`) bevat 22 bestanden / 938.089.362 bytes totaal,
  waarvan de twee delen samen 166.204.059 bytes zijn. Er is geen externe
  verwachting voor het totaal van de map; dit is de gemeten waarde.

## 5. `PAKKETTEN.json` tegen de actuele overdrachtsmap

Inventaris overdrachtsmap (directe kinderen, `trashed = false`):
**21 bestanden, 299.352.947 bytes** (gemeten som van Drive-metadatabytes).

Het catalogusbestand dekt 4 archieven / 5 opgeslagen bestanden
(samen 251.715.056 bytes opgeslagen; het gecombineerde pakket 01 =
141.133.668 bytes). Per geregistreerd bestand:

| Bestand (in map) | Bytes (manifest) | Bytes (gemeten) | SHA256 gemeten = manifest? | MD5 gemeten = manifest? | CRC (`unzip -t`) |
|---|---|---|---|---|---|
| `01_…BEWIJS.zip.deel01` | 85.000.000 | 85.000.000 | `6a277b4f…c78a47` ✓ | `cb560d1e…02d223` ✓ | n.v.t. (deel) |
| `01_…BEWIJS.zip.deel02` | 56.133.668 | 56.133.668 | `5d044170…c529567` ✓ | `fb1d8be1…5513e0a` ✓ | n.v.t. (deel) |
| `01` samengesteld (deel01∥deel02) | 141.133.668 | 141.133.668 | `3db1217a…f2c5c232` ✓ | (niet gevraagd) | **PASS** |
| `02_…T02.zip` | 43.258.852 | 43.258.852 | `a89c831f…c48950` ✓ | `2e81ce98…1354c5a` ✓ | **PASS** |
| `03_…ENGINE.zip` | 67.168.923 | 67.168.923 | `fbc4610a…ff17bb51` ✓ | `b3e958e0…9ae305` ✓ | **PASS** |
| `05_…CONTEXT.zip` | 153.613 | 153.613 | `c426d91d…a5dfd517` ✓ | `8233e499…aebcf5` ✓ | **PASS** |

Volledige (niet-afgekorte) gemeten SHA256-waarden:

- deel01: `6a277b4f58961f532a997dca42a6c9870cca197bd1a1903da21cfefad4c78a47`
- deel02: `5d04417023783674c83839a671b062e20731570b41caa164d53b6e4bcc529567`
- `01` samengesteld: `3db1217a8279b6d50c9d8ef17652c29adcd39bb5c9bfb6796c10d1eaf2c5c232`
- `02`: `a89c831ffd2c9aed1889f43a94bc9537f0aee3d60b88b4ac0856978a4dc48950`
- `03`: `fbc4610aaed0bebaac90bf1e12679908b6a9beea450b81b288ca92c3ff17bb51`
- `05`: `c426d91d4097efa42546372d7a7a669b6813bffb08158f56c785541aa5dfd517`

**Geen enkele mismatch in naam, byteaantal, SHA256 of MD5 voor de in het
manifest geregistreerde bestanden. Geen manifestentry ontbreekt in de map.**

## 6. Afwijkingen — elk afzonderlijk

### AFW-1: Interne telling van `PAKKETTEN.json` sluit het ingesloten `BACKUP_MANIFEST.json` van elk archief uit (structureel, geen inhoudelijke mismatch)

De feitelijke ZIP-entryaantallen en -som van onvervangbare bytes wijken per
archief exact af met de omvang van één entry: het in het archief ingesloten
`BACKUP_MANIFEST.json`.

| Archief | Manifest `files` / `uncompressed_bytes` | Gemeten entries / som | Delta | Entry die de delta exact verklaart |
|---|---|---|---|---|
| `01` (samengesteld) | 4.162 / 198.410.943 | 4.163 / 199.355.172 | +1 / +944.229 | `BACKUP_MANIFEST.json`, 944.229 bytes |
| `02` | 17 / 104.248.516 | 18 / 104.252.101 | +1 / +3.585 | `BACKUP_MANIFEST.json`, 3.585 bytes |
| `03` | 1 / 138.918.352 | 2 / 138.918.626 | +1 / +274 | `BACKUP_MANIFEST.json`, 274 bytes |
| `05` | 53 / 642.846 | 54 / 658.514 | +1 / +15.668 | `BACKUP_MANIFEST.json`, 15.668 bytes |

Bewijs voor de tellingregel: het ingesloten `BACKUP_MANIFEST.json` van pakket
01 bevat `{"schema": 1, "group": "bron", "files": [ … ]}` met precies
**4.162 items** — gelijk aan `files` in `PAKKETTEN.json`. De catalogustelling
telt dus de entries vóór/behoudens de eigen zijlaag. Alle vier de archieven
zijn byte-identiek aan het manifest (SHA256 ✓) en CRC-foutloos (`unzip -t`
PASS); er is geen verlies of wijziging van pakketinhoud. Ik los dit niet
stilletjes op — besluit over de tellingregel blijft bij gamebuilder/game-reg.

### AFW-2: 16 bestanden in de overdrachtsmap staan niet in `PAKKETTEN.json`

Het manifest catalogiseert uitsluitend `archives`. Niet geregistreerd
(gemeten bytes):

1. `04_HISTORISCHE_GITGESCHIEDENIS_NIET_ACTUELE_SNAPSHOT.bundle` — 45.975.199
2. `00_LEES_EERST.md` — 2.869
3. `AANVULLING_CONTEXT_SCAN.md` — 4.043
4. `ARTSTYLE_REFERENTIE.md` — 1.372
5. `DRIVE_UPLOADBEWIJS.json` — 1.963
6. `EINDCONTROLE_DRIVE.json` — 4.252
7. `HERSTEL_PROJECT.py` — 3.701
8. `HERSTEL_RUNTIME_CHECKS.json` — 7.801
9. `HERSTELCONTROLE.json` — 1.774
10. `ONTWERPEN_N03_S04.html` — 1.597.986
11. `OVERDRACHT_BEACON9.md` — 16.479
12. `PAKKETTEN.json` — 2.989 (het manifest zelf)
13. `SCAN_NA_OVERDRACHT.json` — 7.694
14. `SCAN_NA_OVERDRACHT.md` — 3.386
15. `SELECTIEREGISTER.json` — 3.745
16. `STARTPROMPT_NIEUWE_AI.md` — 2.638

Extra waarneming bij 1: de `04`-bundle (45.975.199 bytes,
MD5 `c16bd0caa04abab6178e354cdbed7b80`) is byte-identiek aan
`BEACON9_OUDE_GITGESCHIEDENIS.bundle` in de versterkte back-upmap (zelfde
grootte, zelfde MD5 uit Drive-metagegevens). De bundel is bewust "niet
actuele snapshot" en is in deze verificatie niet als pakket behandeld;
SHA256 ervan is niet berekend (geen referentiewaarde, zie §7).

## 7. Niet-uitgevoerde controles (expliciet)

1. Geen echte **Git-import**, staging of commit van de snapshot; `main` en
   bestaande rapporten niet gewijzigd.
2. Geen **build**, gameplaytest, installaties, servers of poorten.
3. Geen **N03/S04-runtime-apply**, geen nieuwe art, geen massaproductie.
4. Geen **Drive-wijzigingen**: alleen gelezen (lijsten, metadata, tekst,
   downloads naar de werkruimte); niet gedeeld, niet gewist, niets hernoemd.
5. **Inhoud van saves/config niet geopend** (48 native bestanden blijven
   werkterrein van werkpakket D); geen save-inhoud in dit rapport.
6. `SELECTIEREGISTER.json` en `HERSTEL_PROJECT.py` zijn alleen als
   bron-IDs genoteerd, **niet inhoudelijk gelezen/gevalideerd**.
7. **MD5 van back-updeel 01 lokaal niet herrekend** (SHA256 wél gemeten en
   gelijk aan de maat; Drive-metagegevens-md5 alleen uitgelezen).
8. **SHA256 van de 16 niet-geregistreerde bestanden** uit AFW-2 niet berekend
   (geen referentiewaarden beschikbaar); alleen byteaantal en — waar Drive die
   geeft — MD5 uit metagegevens overgenomen.
9. Geen **controle van interne entry-hashes** van `BACKUP_MANIFEST.json`-items
   tegen de werkelijke entries (alleen de telling en de omvang geverifieerd).
10. Geen verificatie van **oude/andere back-ups** in de back-upmap (alleen de
    twee `BEACON9_VOLLEDIG_HERSTEL_2026-12-12`-delen en hun samenvoeging).

## 8. Samenvattende PASS-lijst (alleen werkelijk uitgevoerde controles)

- PASS — Deel 01 back-up: bytes + SHA256 gelijk aan GBT01-verwachting.
- PASS — Deel 02 back-up: bytes + SHA256 gelijk aan GBT01-verwachting.
- PASS — Samengevoegde back-up: bytes + SHA256 gelijk aan GBT01-verwachting.
- PASS — Alle 5 in het manifest geregistreerde opgeslagen bestanden: naam,
  bytes, SHA256 en MD5 gelijk aan `PAKKETTEN.json`.
- PASS — Samengesteld pakket 01 (gestreamd): 141.133.668 bytes + SHA256
  gelijk aan manifest.
- PASS — CRC-test (`unzip -t`) op alle vier de archieven: geen fouten.
- PASS — Geen ontbrekende manifestbestanden in de overdrachtsmap.
- PASS — Aantallen gerapporteerd: overdrachtsmap 21 / 299.352.947 bytes;
  manifestbestanden 5 / 251.715.056 bytes; back-upmap 22 / 938.089.362 bytes.
- AFWIJKING (gerapporteerd, niet opgelost) — AFW-1 tellingregel, AFW-2
  niet-geregistreerde bestanden.

## 9. Verklaringen

- Dit rapport bevat geen save-inhoud, geen credentials en geen geheimwaarden;
  uitsluitend padnamen, byteaantallen en hashes.
- Er is **geen** Git-import, build, gameplaytest, artintegratie of
  native-performancetest uitgevoerd. Beslissingen over vervolgstappen
  blijven bij de gamebuilder en de gebruiker.
- Alle in dit rapport genoemde controles zijn daadwerkelijk uitgevoerd;
  niet-uitgevoerde staan in §7.
