# 09 — Implementation Log, part 36

Continues `09-Implementation-Log-35.md` (part 35 neared the 8 KB cap at session 265). Newest last.

## Session 266 — Owner ask (chat): M27 Store readiness planned, docs only (v1.20.207, D-322…D-327)
- Owner wants the game on Google Play, first: detailed feedback, opt-in telemetry (off, anonymous, deletable),
  Version History in Settings, and what else the store needs. Took Build 266's slot (D-235): S-94c moves to Build 267,
  the Design session to 268.
- Planned M27 (v1.22) as S-96a…g (`07-Build-Specs-37/38.md`), owner-only steps + Play form drafts in the new
  `11-Store-Release.md`. Decided: TWA via Bubblewrap on the live site (D-323), free / no ads / later cosmetic
  supporter purchase (D-324), feedback + telemetry rules (D-325), Version History reads the changelog (D-326),
  `/beta/` only once production opens (D-327). Superseded 01's out-of-scope line for those two items.
- Observed (read only): docs are not deployed (`pages.yml` copies index / src / icons only), so S-96a adds the
  changelog files to the site; the changelog has 37 archived parts; ≡ already means "save and go to the title", so
  Android back in play reuses it; Settings has 11 rows at 320×568 (D-256), so About is one row of buttons.
- Open for the owner: Q-067 (domain for asset links + package id), Q-068 (feedback / telemetry endpoint and account).
- No code change; smoke run for the docs checks.
