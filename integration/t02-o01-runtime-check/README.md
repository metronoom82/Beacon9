# Isolated T-02 / O-01 Gate 3 QA workspace

This is a disposable copy of the documented Godot 4.8 T-02/N-03/S-04 pilot, extended with an O-01 runtime blockout for QA. It is not the original 3D game or the authoritative project. The original T-02/N-03/S-04 source was copied from the restored workspace; O-01 changes are confined to this copy. The protected source workspace and production save bases were not modified.

## Verification

- `O01_GATE3_TEST_REPORT.json` records the disposable Godot 4.8 headless suite (106/106).
- `O01_WEB_RUNTIME_REPORT.json` records the actual WebGL browser walkthrough (49/49) using keyboard and mouse input.
- `t02-2d-proef/herstart_t02/nieuw_ontwerp/RUNTIME_CHECKS.json` records the T-02 browser regression suite (25/25).
- The supporting Godot fixtures are in `t02-2d-proef/project/tests/`; the real-input O-01 browser harness is `tests/o01_browser.mjs`.

O-01 is available only from an explicitly labelled QA menu entry and exits directly to T-02. It has no player-facing door or route. Geometry, scale, physical fit, art approval, and native performance are not approved by these tests. Preview output, runtime links, browser dependencies, and Godot caches stay under ignored `build/` and `.cache/` paths.
